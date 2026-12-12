// 릴스 상황판 화면. API 는 /studio-api/*(video/studio/api/index.mjs). 글자는 모두 텍스트 노드로 넣는다(조사한 웹의 글이 데이터에 들어온다)
// 가운데 「시키기」 버튼으로 보낸 글은 「자유 명령」으로 DB 에 남고, Mac 에서 board.mjs watch 로 기다리는 Claude 세션이 받아 처리한다(video/CLAUDE.md 「상황판」)
// 화면 짜임과 디자인 규칙은 docs/reels-board-plan.md 「웹앱」
'use strict';

const STATUS = {
  candidate: { label: '주제 후보', light: '' },
  picked: { label: '편으로 올림', light: 'done' },
  dropped: { label: '만들지 않음', light: '' },
  planned: { label: '기획 대기', light: '' },
  planning: { label: '기획 중', light: 'green' },
  drafted: { label: '기획 승인 대기', light: 'yellow', mine: true },
  scripted: { label: '편집 대기', light: '' },
  editing: { label: '편집 중', light: 'green' },
  rendered: { label: '검수 대기', light: 'yellow', mine: true },
  ready: { label: '업로드 대기', light: 'yellow', mine: true },
  posted: { label: '게시됨', light: 'done' },
};
const STAGES = [
  { name: '기획', statuses: ['drafted', 'planning', 'planned'] },
  { name: '편집', statuses: ['rendered', 'editing', 'scripted'] },
  { name: '업로드', statuses: ['ready'] },
  { name: '게시됨', statuses: ['posted'] },
];
const VIEWS = { todo: '할 일', eps: '편', topics: '주제', talk: '대화' };
const SLOT = { todo: 0, eps: 1, topics: 3, talk: 4 }; // 탭 바 다섯 칸. 가운데(2)는 「시키기」 버튼
const ACTION_LABEL = { approve: '승인', revise: '고쳐 달라', 'allow-post': '게시 승인', note: '메모', drop: '만들지 않음', restore: '후보로 되살림', agent: '고침' };
const FILE_LABEL = { 'script.md': '기획서', 'storyboard.html': '스토리보드', mp4: '영상', 'cover.png': '커버', 'cover.grid.png': '격자', 'caption.txt': '캡션' };
const PLATFORM = { instagram: ['인스타그램', 'instagramUrl'], youtube: ['유튜브', 'youtubeUrl'] };
const NOTE_TITLE = { revise: '무엇을 고칠까요?', drop: '왜 안 만드나요?', note: '메모 남기기' };
const ICON = {
  right: 'M9 18l6-6-6-6',
  out: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3',
  pen: 'M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z',
};

const $ = (id) => document.getElementById(id);
let state = { episodes: [], topics: [], history: [], comments: [] };
let snap = '';
let view = localStorage.getItem('view') in VIEWS ? localStorage.getItem('view') : 'todo';
let openId = null;
let lastRead = 0;
let epFilter = 'all';
let topicFilter = 'candidate';

// ---- 그리기 도우미 ----
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(3)) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}
function icon(d, cls = 'ic') {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg');
  for (const [k, v] of [['class', cls], ['viewBox', '0 0 24 24'], ['aria-hidden', 'true']]) s.setAttribute(k, v);
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', d);
  s.append(p);
  return s;
}
const dot = (status) => h('span', { class: `dot ${STATUS[status]?.light || ''}`, 'aria-hidden': 'true' });
const label = (status) => STATUS[status]?.label || status;
const fmtTime = (iso) => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const empty = (text) => h('div', { class: 'empty' }, h('img', { src: 'mue.svg', alt: '', width: '96', height: '91' }), h('p', null, text));
const lessons = (item) => (item.lessons || []).map((l) => l.replace('src/content/lessons/', '')).join('\n');
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  // 열린 dialog 위에 보이도록 맨 위 층으로 다시 올린다(popover). 없는 브라우저에서는 그냥 뜬다
  if (t.showPopover) { if (t.matches(':popover-open')) t.hidePopover(); t.showPopover(); }
  t.classList.add('on');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('on'), 2600);
}

// ---- API ----
async function sha256(text) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function api(path, body) {
  const opt = { credentials: 'same-origin', cache: 'no-store' };
  if (body !== undefined) {
    const text = JSON.stringify(body);
    // x-amz-content-sha256: CloudFront OAC 가 함수 주소로 서명해 넘길 때 필요하다. x-studio: 다른 사이트 요청 막기
    Object.assign(opt, { method: 'POST', body: text, headers: { 'content-type': 'application/json', 'x-studio': '1', 'x-amz-content-sha256': await sha256(text) } });
  }
  const r = await fetch('/studio-api/' + path, opt);
  let data = {};
  try { data = await r.json(); } catch { /* 빈 응답 */ }
  if (r.status === 401 && path !== 'login') { showLogin(); throw new Error(data.error || '로그인이 필요합니다.'); }
  if (!r.ok) throw new Error(data.error || `요청이 실패했습니다(${r.status}).`);
  return data;
}
// 서명 주소는 5분짜리다. 목록의 작은 그림은 4분 동안 같은 주소를 다시 쓴다
const urls = new Map();
function fileUrl(key, reuse) {
  const c = reuse && urls.get(key);
  if (c && Date.now() - c.at < 240e3) return c.p;
  const p = api('file?key=' + encodeURIComponent(key)).then((r) => r.url);
  if (reuse) { urls.set(key, { at: Date.now(), p }); p.catch(() => urls.delete(key)); }
  return p;
}

// ---- 덮는 화면·시트: 여는 것은 history 에 한 칸 쌓고, 닫기는 늘 「뒤로」 한 번이다(휴대폰의 뒤로 가기·옆으로 밀기와 같은 길) ----
const stack = [];
let backs = 0;
function openLayer(dlg) {
  if (dlg.closing) dlg.closing();
  if (dlg.open) return;
  dlg.showModal();
  stack.push(dlg);
  history.pushState({ layer: stack.length }, '');
}
function back() { if (stack.length > backs) { backs++; history.back(); } }
function closeTop(now) {
  const dlg = stack.pop();
  if (!dlg) return;
  const done = () => { clearTimeout(timer); dlg.closing = null; dlg.classList.remove('out'); if (dlg.open) dlg.close(); };
  const timer = now ? 0 : setTimeout(done, 260); // --t-exit
  if (now) return done();
  dlg.closing = done;
  dlg.classList.add('out');
}
window.addEventListener('popstate', () => { backs = Math.max(0, backs - 1); closeTop(); });
for (const d of document.querySelectorAll('dialog')) {
  d.addEventListener('cancel', (e) => { e.preventDefault(); back(); }); // Esc
  d.addEventListener('click', (e) => { if (e.target === d) back(); }); // 바깥을 누름
}
for (const b of document.querySelectorAll('[data-back]')) b.addEventListener('click', back);

function openSheet(title, ...kids) {
  $('sheet-t').textContent = title;
  $('sheet-body').replaceChildren(...kids.filter(Boolean));
  openLayer($('sheet'));
}
function confirmSheet(title, sub, ok, onOk) {
  openSheet(title, sub ? h('p', { class: 'sheet-sub' }, sub) : null, h('div', { class: 'btns' },
    h('button', { type: 'button', class: 'bb gray press', onclick: back }, '취소'),
    h('button', { type: 'button', class: 'bb press', onclick: () => { back(); onOk(); } }, ok)));
}
// 글을 적어 보내는 시트. 닫아도 쓰던 글은 남는다. onSend 가 true 를 주면 닫는다
const drafts = new Map();
function noteSheet(title, key, onSend) {
  const ta = h('textarea', { class: 'field', maxlength: '2000', 'aria-label': title, enterkeyhint: 'send', autofocus: true });
  ta.value = drafts.get(key) || '';
  const send = h('button', { type: 'submit', class: 'bb press' }, '보내기');
  const sync = () => { if (ta.value) drafts.set(key, ta.value); else drafts.delete(key); send.disabled = !ta.value.trim(); };
  ta.addEventListener('input', sync);
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer: fine)').matches) { e.preventDefault(); form.requestSubmit(); } });
  const form = h('form', { class: 'note', onsubmit: async (e) => {
    e.preventDefault();
    const text = ta.value.trim();
    if (!text || send.disabled) return;
    send.disabled = true;
    if (await onSend(text)) { drafts.delete(key); back(); } else send.disabled = false;
  } }, ta, send);
  sync();
  openSheet(title, form);
}

// ---- 로그인 ----
function showLogin() {
  while (stack.length) closeTop(true);
  $('boot').hidden = true; $('app').hidden = true; $('login').hidden = false;
  $('password').focus();
}
$('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('button');
  btn.disabled = true; $('login-err').textContent = '';
  try {
    await api('login', { password: $('password').value });
    $('password').value = '';
    $('login').hidden = true; $('app').hidden = false;
    await load();
  } catch (err) {
    $('login-err').textContent = err.message;
    e.target.classList.remove('shake'); void e.target.offsetWidth; e.target.classList.add('shake');
  }
  btn.disabled = false;
});
$('logout').addEventListener('click', () => confirmSheet('로그아웃할까요?', null, '로그아웃', async () => {
  try { await api('logout', {}); } catch { /* 이미 나감 */ }
  showLogin();
}));

// ---- 탭 ----
function show(v) {
  const prev = view;
  view = v; localStorage.setItem('view', v);
  for (const k of Object.keys(VIEWS)) $('v-' + k).inert = k !== v;
  for (const b of document.querySelectorAll('.tab')) { if (b.dataset.view === v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }
  $('thumb').style.transform = `translateX(${SLOT[v] * 100}%)`;
  $('view-title').textContent = VIEWS[v];
  const el = $('v-' + v);
  if (prev === v) el.scrollTo({ top: 0, behavior: 'smooth' }); // 지금 탭을 다시 누르면 맨 위로
  else { el.classList.remove('a-shr', 'a-shl'); void el.offsetWidth; el.classList.add(SLOT[v] > SLOT[prev] ? 'a-shr' : 'a-shl'); }
  if (v === 'talk') { localStorage.setItem('talkSeen', new Date().toISOString()); renderBadges(); if (prev !== v) el.scrollTop = el.scrollHeight; }
}
for (const b of document.querySelectorAll('.tab')) b.addEventListener('click', () => show(b.dataset.view));

// ---- Claude에게 시키기(자유 명령) ----
$('fab').addEventListener('click', () => noteSheet('Claude에게 시키기', 'request', async (text) => {
  try {
    await api('requests', { text });
    await load();
    show('talk');
    $('v-talk').scrollTop = $('v-talk').scrollHeight;
    return true;
  } catch (err) { toast(err.message); return false; }
}));

// ---- 읽기 ----
async function load() {
  try {
    const next = await api('board');
    lastRead = Date.now();
    $('alert').hidden = true;
    const s = JSON.stringify(next);
    if (s !== snap) { snap = s; state = next; render(); } // 바뀐 것이 없으면 다시 그리지 않는다
  } catch (err) {
    if (!$('app').hidden) { $('alert').textContent = err.message; $('alert').hidden = false; }
  }
}
async function refresh(spinner) {
  if (spinner.classList.contains('go')) return;
  spinner.classList.add('go');
  await load();
  spinner.classList.remove('go');
}
$('refresh').addEventListener('click', () => refresh($('refresh')));
setInterval(() => { if (!document.hidden && !$('app').hidden) load(); }, 20000);

// 화면 파일이 새로 배포됐으면 다음에 앱으로 돌아올 때 다시 읽는다(홈 화면 앱은 며칠씩 떠 있다). 쓰던 글이 있으면 건드리지 않는다
const getVersion = () => fetch('version.txt', { cache: 'no-store' }).then((r) => (r.ok ? r.text() : null)).catch(() => null);
let version = null;
getVersion().then((v) => { version = v; });
document.addEventListener('visibilitychange', async () => {
  if (document.hidden || $('app').hidden) return;
  if (Date.now() - lastRead > 5000) load();
  const v = await getVersion();
  if (v && version && v !== version && !stack.length && !drafts.size) location.reload();
});

// 당겨서 새로 고침: 맨 위에서 손가락으로 끌어내리면 동그라미가 따라 내려오고, 64px 을 넘겨 놓으면 다시 읽는다
const ptr = $('ptr');
let pull = null;
function ptrSet(d, rest) {
  ptr.classList.toggle('rest', !!rest);
  ptr.style.transform = `translateY(${d - 48}px) rotate(${d * 4}deg)`;
  ptr.style.opacity = Math.min(1, d / 40);
}
$('views').addEventListener('touchstart', (e) => {
  pull = e.touches.length === 1 && $('v-' + view).scrollTop <= 0 && !ptr.classList.contains('go') ? { y: e.touches[0].clientY, d: 0 } : null;
}, { passive: true });
$('views').addEventListener('touchmove', (e) => {
  if (!pull) return;
  if ($('v-' + view).scrollTop > 0) { pull = null; return ptrSet(0, true); }
  pull.d = Math.min(96, Math.max(0, (e.touches[0].clientY - pull.y) * 0.5));
  ptrSet(pull.d);
}, { passive: true });
async function pullEnd() {
  if (!pull) return;
  const go = pull.d >= 64;
  pull = null;
  if (go) { ptrSet(64, true); await refresh(ptr); }
  ptrSet(0, true);
}
$('views').addEventListener('touchend', pullEnd);
$('views').addEventListener('touchcancel', pullEnd);

// 화면 키보드가 가린 높이를 --kb 로 알려 시트와 알림이 키보드 위에 오게 한다(iOS 는 키보드가 화면을 줄이지 않고 덮는다)
if (window.visualViewport) {
  const vv = window.visualViewport;
  const kb = () => document.documentElement.style.setProperty('--kb', (vv.scale === 1 ? Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) : 0) + 'px');
  vv.addEventListener('resize', kb);
  vv.addEventListener('scroll', kb);
}

// ---- 그리기 ----
const byId = (a, b) => a.id.localeCompare(b.id);
const waiting = () => state.episodes.filter((e) => STATUS[e.status]?.mine && !(e.status === 'ready' && e.postApprovedAt)).length + (state.comments || []).length;
function renderBadges() {
  const seen = localStorage.getItem('talkSeen') || '';
  const replies = view === 'talk' ? 0 : state.history.filter((x) => x.by === 'agent' && x.kind === 'reply' && x.at > seen).length;
  for (const [id, n] of [['b-todo', waiting()], ['b-talk', replies]]) { $(id).hidden = !n; $(id).textContent = n; }
}
function render() {
  const eps = [...state.episodes].sort(byId);
  renderBadges();
  renderTodo(eps);
  renderEps();
  renderTopics();
  renderTalk();
  if (openId && $('detail').open) renderDetail();
}

// 할 일: 새 댓글 → 내 차례. 그 아래 진행 중
function renderTodo(eps) {
  const cms = [...(state.comments || [])].sort((a, b) => String(b.at || b.foundAt).localeCompare(String(a.at || a.foundAt)));
  const cards = [...cms.map((c) => commentCard(c, eps.find((e) => e.id === c.episode))), ...eps.filter((e) => STATUS[e.status]?.mine).map(taskCard)];
  $('todo-hero').hidden = !cards.length;
  $('todo-count').textContent = `${waiting()}건`;
  $('todo').replaceChildren(...(cards.length ? cards : [empty('지금 할 일이 없습니다.')]));
  const doing = eps.filter((e) => ['planning', 'editing', 'scripted'].includes(e.status));
  $('doing-sec').hidden = !doing.length;
  $('doing').replaceChildren(...doing.map(epRow));
}
// 편 번호 칸. 커버가 있으면 격자 미리보기(가운데 3:4)를 보여 준다
function lead(e, cls = '') {
  const num = e.id.slice(0, 2);
  const key = (e.files || []).find((f) => f.endsWith('.cover.grid.png'));
  const box = h('span', { class: `ibox ${cls}`, 'aria-hidden': 'true' }, key ? null : num);
  if (key) {
    const plain = () => { box.classList.remove('pic'); box.replaceChildren(num); };
    const img = h('img', { alt: '', decoding: 'async', onerror: plain });
    box.classList.add('pic');
    box.append(img);
    fileUrl(key, true).then((u) => { img.src = u; }).catch(plain);
  }
  return box;
}
function taskCard(e) {
  const files = e.files || [];
  const look = e.status === 'drafted' ? ['script.md', 'storyboard.html'].filter((f) => files.includes(`episodes/${e.id}/${f}`)).map((f) => fileChip(`episodes/${e.id}/${f}`, FILE_LABEL[f])) : [];
  return h('article', { class: 'tcard' },
    h('button', { type: 'button', class: 'tcard-main press press-soft', onclick: () => openDetail('episode', e.id) },
      lead(e, 'lg'),
      h('span', { class: 'tcard-m' },
        h('span', { class: 'st' }, dot(e.status), label(e.status)),
        h('span', { class: 'tcard-t' }, e.title),
        h('span', { class: 'sub' }, `${e.id.slice(0, 2)}편 · ${e.updatedAt || ''}`))),
    look.length ? h('div', { class: 'chips' }, look) : null,
    e.status === 'ready' && e.postApprovedAt
      ? h('p', { class: 'ok' }, h('span', { class: 'dot green', 'aria-hidden': 'true' }), `게시 승인함 · ${e.postApprovedAt}`)
      : h('div', { class: 'btns' }, decisionButtons('episode', e, 'md')));
}
function commentCard(c, ep) {
  const [where, urlKey] = PLATFORM[c.platform] || [c.platform, ''];
  const url = ep?.[urlKey];
  const done = async (ev) => {
    ev.currentTarget.disabled = true;
    try { await api('comments/seen', { key: c.key }); } catch (err) { toast(err.message); }
    await load();
  };
  return h('article', { class: 'tcard' },
    h('div', { class: 'tcard-m' },
      h('p', { class: 'st' }, h('span', { class: 'dot red', 'aria-hidden': 'true' }), `새 댓글 · ${where}`),
      h('p', { class: 'tcard-x' }, c.text),
      h('p', { class: 'sub' }, `${c.author} · ${ep ? ep.title : c.episode} · ${fmtTime(c.at || c.foundAt)}`)),
    h('div', { class: 'btns' },
      /^https:\/\//.test(url || '') ? h('a', { class: 'bb md gray press', href: url, target: '_blank', rel: 'noopener noreferrer' }, '열기') : null,
      h('button', { type: 'button', class: 'bb md x2 press', onclick: done }, '확인')));
}
function epRow(e) {
  return h('button', { type: 'button', class: 'row press press-soft', onclick: () => openDetail('episode', e.id) },
    lead(e),
    h('span', { class: 'row-m' },
      h('span', { class: 'row-t' }, e.title),
      h('span', { class: 'row-s' }, dot(e.status), `${label(e.status)} · ${e.status === 'posted' ? e.postedAt || '' : e.updatedAt || ''}`)),
    icon(ICON.right, 'ic chev'));
}
function topicRow(t) {
  const refs = (t.references || []).length;
  return h('button', { type: 'button', class: 'row press press-soft', onclick: () => openDetail('topic', t.id) },
    h('span', { class: 'row-m' },
      h('span', { class: 'row-t' }, t.title),
      h('span', { class: 'row-s' }, t.status === 'candidate' ? null : dot(t.status), [t.status === 'candidate' ? null : label(t.status), t.addedAt, refs ? `레퍼런스 ${refs}` : null].filter(Boolean).join(' · '))),
    icon(ICON.right, 'ic chev'));
}
const chip = (key, name, n, on, pick) => h('button', { type: 'button', class: 'chip press', 'aria-pressed': String(on), onclick: () => pick(key) }, name, h('small', null, n));

// 편: 단계 칩으로 고른다. 「전체」는 단계마다 묶어 보여 준다
function renderEps() {
  const eps = [...state.episodes].sort(byId);
  const groups = STAGES.map((s) => {
    const list = s.statuses.flatMap((st) => eps.filter((e) => e.status === st));
    if (s.name === '게시됨') list.sort((a, b) => String(b.postedAt).localeCompare(String(a.postedAt)));
    return { name: s.name, list };
  });
  const pick = (k) => { epFilter = k; renderEps(); $('v-eps').scrollTop = 0; };
  $('ep-chips').replaceChildren(chip('all', '전체', eps.length, epFilter === 'all', pick), ...groups.map((g) => chip(g.name, g.name, g.list.length, epFilter === g.name, pick)));
  const secs = groups.filter((g) => g.list.length && (epFilter === 'all' || g.name === epFilter)).map((g) => h('div', { class: 'sec' },
    epFilter === 'all' ? h('h2', { class: 'label sec-h' }, g.name, h('span', null, g.list.length)) : null,
    h('div', { class: 'rows' }, g.list.map(epRow))));
  $('stages').replaceChildren(...(secs.length ? secs.flatMap((s, i) => (i ? [h('div', { class: 'sec-line' }), s] : [s])) : [empty('편이 없습니다.')]));
}
function renderTopics() {
  const sort = (a, b) => String(b.addedAt).localeCompare(String(a.addedAt)) || byId(a, b);
  const cands = state.topics.filter((t) => t.status === 'candidate').sort(sort);
  const rest = state.topics.filter((t) => t.status !== 'candidate').sort(sort);
  if (!rest.length) topicFilter = 'candidate';
  const pick = (k) => { topicFilter = k; renderTopics(); $('v-topics').scrollTop = 0; };
  $('topic-chips').replaceChildren(chip('candidate', '후보', cands.length, topicFilter === 'candidate', pick), rest.length ? chip('rest', '지난 주제', rest.length, topicFilter === 'rest', pick) : '');
  const list = topicFilter === 'candidate' ? cands : rest;
  $('topics').replaceChildren(...(list.length ? list.map(topicRow) : [empty('주제 후보가 없습니다.')]));
}

// 한 일을 한 줄로: 누가 · 무엇을 · (상태 이동) · 언제
function logLine(x, name) {
  const moved = x.from !== x.to ? ` · ${label(x.from ?? '-')} → ${label(x.to)}` : '';
  return [`${x.by === 'web' ? '나' : 'Claude'} · ${ACTION_LABEL[x.action] || x.action}${name ? ` · ${name}` : ''}${moved} · ${fmtTime(x.at)}`, x.note ? h('span', { class: 'note-q' }, `「${x.note}」`) : null];
}
// 대화: 내 명령(오른쪽), Claude 의 답(왼쪽), 웹·에이전트의 상태 이동(가운데 작은 줄). 오래된 것이 위
function renderTalk() {
  const scr = $('v-talk');
  const atEnd = scr.scrollHeight - scr.scrollTop - scr.clientHeight < 80;
  const list = [...state.history].reverse();
  const replies = (sk) => list.filter((x) => x.kind === 'reply' && x.re === sk);
  // 같은 쪽이 같은 동작을 잇달아 한 것(에이전트가 주제 열 개를 올린 것 등)은 한 줄로 묶는다
  const rows = [];
  for (const x of list) {
    const last = rows[rows.length - 1];
    if (!['request', 'reply'].includes(x.kind) && Array.isArray(last) && last[0].by === x.by && last[0].action === x.action && !x.note) last.push(x);
    else rows.push(['request', 'reply'].includes(x.kind) || x.note ? x : [x]);
  }
  const items = rows.map((x) => {
    if (Array.isArray(x)) {
      if (x.length === 1) x = x[0];
      else return h('li', { class: 'sys' }, `${x[0].by === 'web' ? '나' : 'Claude'} · ${ACTION_LABEL[x[0].action] || x[0].action} ${x.length}건 · ${fmtTime(x[x.length - 1].at)}`);
    }
    if (x.kind === 'request') {
      const r = replies(x.sk);
      const st = !r.length ? ['wait', '받기 전'] : r.some((y) => y.state === 'done') ? ['done', '끝남'] : ['', '하는 중'];
      return h('li', { class: 'me' }, h('div', { class: 'bubble' }, x.note), h('span', null, h('time', { datetime: x.at }, fmtTime(x.at)), h('span', { class: `state ${st[0]}` }, st[1])));
    }
    if (x.kind === 'reply') return h('li', { class: 'ai' }, h('div', { class: 'bubble' }, x.note), h('time', { datetime: x.at }, `Claude · ${fmtTime(x.at)}`));
    return h('li', { class: 'sys' }, logLine(x, (x.kind === 'episode' ? state.episodes : state.topics).find((y) => y.id === x.id)?.title || x.id));
  });
  $('talk').replaceChildren(...(items.length ? items : [empty('아직 대화가 없습니다.')]));
  if (atEnd) scr.scrollTop = scr.scrollHeight;
}

// ---- 동작 ----
function decisions(kind, item) {
  if (kind === 'episode') {
    if (item.status === 'drafted') return [['revise', '고쳐 줘', 'gray'], ['approve', '기획 승인', 'x2']];
    if (item.status === 'rendered') return [['revise', '고쳐 줘', 'gray'], ['approve', '영상 승인', 'x2']];
    if (item.status === 'ready') return [['revise', '다시 편집', 'gray'], ...(item.postApprovedAt ? [] : [['allow-post', '게시 승인', 'x2']])];
  } else {
    if (item.status === 'candidate') return [['drop', '안 만들기', 'gray danger']];
    if (item.status === 'dropped') return [['restore', '후보로 되살리기', 'x2']];
  }
  return [];
}
const decisionButtons = (kind, item, size = '') => decisions(kind, item).map(([action, text, cls]) =>
  h('button', { type: 'button', class: `bb press ${cls} ${size}`, onclick: () => decide(kind, item, action) }, text));
// 승인은 한 번 더 묻고, 고쳐 달라·안 만들기·메모는 글을 받는다
function decide(kind, item, action) {
  const go = (note) => act(kind, item, action, note);
  if (action === 'approve') return confirmSheet(item.status === 'drafted' ? '기획을 승인할까요?' : '영상을 승인할까요?', item.title, '승인', go);
  if (action === 'allow-post') return confirmSheet('게시를 승인할까요?', `「${item.title}」 인스타그램·유튜브에 올라갑니다.`, '게시 승인', go);
  if (NOTE_TITLE[action]) return noteSheet(NOTE_TITLE[action], `${action}:${item.id}`, go);
  return go();
}
async function act(kind, item, action, note) {
  let ok = true;
  try {
    const r = await api(`${kind === 'episode' ? 'episodes' : 'topics'}/${item.id}/${action}`, { from: item.status, note });
    toast(r.from !== r.to ? `${label(r.from)} → ${label(r.to)}` : '보냈습니다.');
  } catch (err) { toast(err.message); ok = false; }
  await load();
  return ok;
}
function fileChip(key, text) {
  return h('button', { type: 'button', class: 'chip press', onclick: async () => {
    const w = window.open('', '_blank'); // 팝업 막기를 피하려고 누르는 순간 창부터 연다
    try { const url = await fileUrl(key); if (w) { w.opener = null; w.location.replace(url); } else location.href = url; }
    catch (err) { if (w) w.close(); toast(err.message); }
  } }, text, icon(ICON.out, 'ic sm'));
}

// ---- 자세히 보기 ----
function openDetail(kind, id) {
  if (!(kind === 'episode' ? state.episodes : state.topics).some((x) => x.id === id)) return;
  openId = { kind, id };
  $('d-body').replaceChildren();
  renderDetail();
  openLayer($('detail'));
  $('d-body').scrollTop = 0; // 닫힌 dialog에서는 먹지 않아 연 뒤에 올린다
}
function pair(k, v, link) {
  if (v == null || v === '') return [];
  return [h('div', null, h('dt', { class: 'label' }, k), h('dd', null, link && /^https:\/\//.test(v) ? h('a', { href: v, target: '_blank', rel: 'noopener noreferrer' }, v) : String(v)))];
}
const section = (title, ...kids) => [h('div', { class: 'sec-line' }), h('div', { class: 'sec' }, title ? h('h3', { class: 'label sec-h' }, title) : null, kids)];
function renderDetail() {
  const { kind, id } = openId;
  const item = (kind === 'episode' ? state.episodes : state.topics).find((x) => x.id === id);
  if (!item) return back();
  $('d-status').replaceChildren(dot(item.status), label(item.status));
  const body = [h('div', { class: 'd-head' }, h('h2', { class: 'd-title', id: 'd-title' }, item.title), h('p', { class: 'sub' }, kind === 'episode' ? id : item.addedAt || ''))];
  if (kind === 'episode') {
    const files = item.files || [];
    const mp4 = files.find((f) => f.endsWith('.mp4'));
    const cover = files.find((f) => f.endsWith('.cover.png'));
    // 다시 그릴 때(20초마다 새로 읽는다) 보던 영상은 그대로 둔다
    let player = $('d-body').querySelector('.media video, .media img');
    if (player?.dataset.key !== (mp4 || cover)) player = null;
    if (!player && mp4) {
      player = h('video', { controls: true, playsinline: true, preload: 'metadata', 'aria-label': `${item.title} 영상`, 'data-key': mp4 });
      fileUrl(mp4).then((u) => { player.src = u; }).catch((e) => toast(e.message));
      if (cover) fileUrl(cover).then((u) => { player.poster = u; }).catch(() => {});
    } else if (!player && cover) {
      player = h('img', { alt: `${item.title} 커버`, 'data-key': cover });
      fileUrl(cover).then((u) => { player.src = u; }).catch(() => {});
    }
    const chips = files.filter((f) => f !== mp4).map((f) => fileChip(f, FILE_LABEL[Object.keys(FILE_LABEL).find((k) => f.endsWith(k))] || f));
    if (player || chips.length) body.push(h('div', { class: 'media' }, player, chips.length ? h('div', { class: 'chips' }, chips) : null));
    const info = [...pair('설명', item.explains), ...pair('주일에 할 일', item.action), ...pair('근거 레슨', lessons(item)),
      ...pair('게시 승인', item.postApprovedAt), ...pair('게시일', item.postedAt),
      ...pair('인스타그램', item.instagramUrl, true), ...pair('유튜브', item.youtubeUrl, true), ...pair('메모', item.notes)];
    if (info.length) body.push(...section(null, h('dl', { class: 'info' }, info)));
  } else {
    const info = [...pair('왜 이 주제', item.why), ...pair('주일에 할 일', item.action), ...pair('근거 레슨', lessons(item)), ...pair('올린 편', item.episode), ...pair('메모', item.notes)];
    if (info.length) body.push(...section(null, h('dl', { class: 'info' }, info)));
    if ((item.references || []).length) body.push(...section('레퍼런스', h('ol', { class: 'refs' }, item.references.map((r) =>
      h('li', null, /^https:\/\//.test(r.url) ? h('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer' }, `${r.platform || ''} ${r.account || ''}`.trim() || r.url) : r.url, r.note ? ` — ${r.note}` : '')))));
  }
  const log = state.history.filter((x) => x.id === id);
  if (log.length) body.push(...section('기록', h('ol', { class: 'log' }, log.reverse().map((x) => h('li', null, logLine(x))))));
  $('d-body').replaceChildren(...body);

  // 아래 고정: 메모 + 결정 버튼. 메모만 보내도 Claude 가 받는다
  const btns = decisionButtons(kind, item);
  const memo = h('button', { type: 'button', class: `bb gray press${btns.length ? ' sq' : ''}`, 'aria-label': '메모 남기기', onclick: () => decide(kind, item, 'note') }, btns.length ? icon(ICON.pen) : '메모 남기기');
  $('d-foot').replaceChildren(memo, ...btns);
}
$('detail').addEventListener('close', () => { openId = null; $('d-body').replaceChildren(); }); // 영상도 멈춘다

// ---- 시작 ----
show(view);
api('session').then(() => { $('boot').hidden = true; $('app').hidden = false; load(); })
  .catch((err) => { if ($('login').hidden) { showLogin(); $('login-err').textContent = `서버에 닿지 않습니다: ${err.message}`; } });
// 서비스 워커(sw.js): 앱 껍데기만 캐시한다. /studio-api/ 는 건드리지 않는다
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
