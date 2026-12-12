// 릴스 상황판 화면. API 는 /studio-api/*(video/studio/api/index.mjs). 글자는 모두 텍스트 노드로 넣는다(조사한 웹의 글이 데이터에 들어온다)
// 아래 입력창의 글은 「자유 명령」으로 DB 에 남고, Mac 에서 board.mjs watch 로 기다리는 Claude 세션이 받아 처리한다(video/CLAUDE.md 「상황판」)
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
const ACTION_LABEL = { approve: '승인', revise: '고쳐 달라', 'allow-post': '게시 승인', note: '메모', drop: '만들지 않음', restore: '후보로 되살림', agent: '고침' };
const FILE_LABEL = { 'script.md': '기획서', 'storyboard.html': '스토리보드', mp4: '영상', 'cover.png': '커버', 'cover.grid.png': '격자', 'caption.txt': '캡션' };
const PLATFORM = { instagram: ['인스타그램', 'instagramUrl'], youtube: ['유튜브', 'youtubeUrl'] };

const $ = (id) => document.getElementById(id);
let state = { episodes: [], topics: [], history: [], comments: [] };
let view = localStorage.getItem('view') in VIEWS ? localStorage.getItem('view') : 'todo';
let openId = null;
let lastRead = 0;

// ---- 그리기 도우미 ----
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}
const dot = (status) => h('span', { class: `dot ${STATUS[status]?.light || ''}`, 'aria-hidden': 'true' });
const label = (status) => STATUS[status]?.label || status;
const fmtTime = (iso) => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2800); }
const grow = (ta) => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 2, 140) + 'px'; };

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

// ---- 로그인 ----
function showLogin() { $('app').hidden = true; $('login').hidden = false; $('password').focus(); }
$('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('button');
  btn.disabled = true; $('login-err').textContent = '';
  try {
    await api('login', { password: $('password').value });
    $('password').value = '';
    $('login').hidden = true; $('app').hidden = false;
    await load();
  } catch (err) { $('login-err').textContent = err.message; }
  btn.disabled = false;
});
$('logout').addEventListener('click', async () => { try { await api('logout', {}); } catch { /* 이미 나감 */ } showLogin(); });
$('refresh').addEventListener('click', () => load(true));

// ---- 탭 ----
function show(v) {
  view = v; localStorage.setItem('view', v);
  for (const k of Object.keys(VIEWS)) $('v-' + k).hidden = k !== v;
  for (const b of document.querySelectorAll('.tabs button')) { if (b.dataset.view === v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }
  $('view-title').textContent = VIEWS[v];
  if (v === 'talk') { localStorage.setItem('talkSeen', new Date().toISOString()); renderBadges(); requestAnimationFrame(() => window.scrollTo(0, document.body.scrollHeight)); }
  else window.scrollTo(0, 0);
}
for (const b of document.querySelectorAll('.tabs button')) b.addEventListener('click', () => show(b.dataset.view));

// ---- 자유 명령 ----
$('cmd').addEventListener('input', (e) => grow(e.target));
$('cmd').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer: fine)').matches) { e.preventDefault(); $('composer').requestSubmit(); } });
$('composer').addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = $('cmd').value.trim();
  if (!text) { $('cmd').focus(); return; }
  $('send').disabled = true;
  try {
    await api('requests', { text });
    $('cmd').value = ''; grow($('cmd'));
    await load();
    show('talk');
  } catch (err) { toast(err.message); }
  $('send').disabled = false;
});

// ---- 읽기 ----
async function load(manual) {
  if (manual) $('refresh').disabled = true;
  try {
    state = await api('board');
    lastRead = Date.now();
    $('alert').hidden = true;
    render();
    if (manual) toast('새로 읽었습니다.');
  } catch (err) {
    if (!$('app').hidden) { $('alert').textContent = err.message; $('alert').hidden = false; }
  }
  $('refresh').disabled = false;
}
setInterval(() => { if (!document.hidden && !$('app').hidden && !$('detail').open) load(); }, 20000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('app').hidden && Date.now() - lastRead > 5000) load(); });

// ---- 그리기 ----
const byId = (a, b) => a.id.localeCompare(b.id);
const empty = (text) => h('p', { class: 'empty' }, text);
function renderBadges() {
  const mine = state.episodes.filter((e) => STATUS[e.status]?.mine && !(e.status === 'ready' && e.postApprovedAt)).length + (state.comments || []).length;
  const seen = localStorage.getItem('talkSeen') || '';
  const replies = view === 'talk' ? 0 : state.history.filter((x) => x.by === 'agent' && x.kind === 'reply' && x.at > seen).length;
  for (const [id, n] of [['b-todo', mine], ['b-talk', replies]]) { $(id).hidden = !n; $(id).textContent = n; }
}
function render() {
  const eps = [...state.episodes].sort(byId);
  const mine = eps.filter((e) => STATUS[e.status]?.mine);
  const cms = [...(state.comments || [])].sort((a, b) => String(b.at || b.foundAt).localeCompare(String(a.at || a.foundAt)));
  renderBadges();

  // 할 일: 새 댓글 → 내 차례. 그 아래 진행 중
  const todo = [...cms.map((c) => commentCard(c, eps.find((e) => e.id === c.episode))), ...mine.map(taskCard)];
  $('todo').replaceChildren(...(todo.length ? todo : [empty('지금 할 일이 없습니다.')]));
  const doing = eps.filter((e) => ['planning', 'editing', 'scripted'].includes(e.status));
  $('doing-h').hidden = !doing.length;
  $('doing').replaceChildren(...doing.map(epCard));

  $('stages').replaceChildren(...STAGES.map((s) => {
    const list = s.statuses.flatMap((st) => eps.filter((e) => e.status === st));
    if (s.name === '게시됨') list.sort((a, b) => String(b.postedAt).localeCompare(String(a.postedAt)));
    return h('div', { class: 'stage' }, h('h2', null, s.name, h('small', null, list.length)), h('div', { class: 'list' }, list.length ? list.map(epCard) : empty('없음')));
  }));

  const sortTopics = (a, b) => String(b.addedAt).localeCompare(String(a.addedAt)) || byId(a, b);
  const cands = state.topics.filter((t) => t.status === 'candidate').sort(sortTopics);
  $('topics').replaceChildren(...(cands.length ? cands.map(topicCard) : [empty('주제 후보가 없습니다.')]));
  const rest = state.topics.filter((t) => t.status !== 'candidate').sort(sortTopics);
  $('dropped-wrap').hidden = !rest.length;
  $('dropped-sum').textContent = `지난 주제 ${rest.length}`;
  $('dropped').replaceChildren(...rest.map(topicCard));

  renderTalk();
  if (openId && $('detail').open) openDetail(openId.kind, openId.id);
}

function taskCard(e) {
  const files = e.files || [];
  const look = [];
  if (e.status === 'drafted') {
    for (const f of ['script.md', 'storyboard.html']) if (files.includes(`episodes/${e.id}/${f}`)) look.push(fileBtn(`episodes/${e.id}/${f}`, FILE_LABEL[f]));
  } else look.push(h('button', { type: 'button', class: 'btn small', onclick: () => openDetail('episode', e.id) }, '영상 보기'));
  const decide = e.status === 'ready' && e.postApprovedAt
    ? [h('p', { class: 'ok' }, `게시 승인함 · ${e.postApprovedAt}`)]
    : decisionButtons('episode', e, (action, ev) => (NOTE_ACTIONS.has(action) ? openDetail('episode', e.id, action) : act('episode', e, action, undefined, ev.currentTarget)));
  return h('article', { class: 'task mine' },
    h('p', { class: 'label' }, dot(e.status), label(e.status), h('span', { class: 'id' }, e.id)),
    h('h3', { onclick: () => openDetail('episode', e.id) }, e.title),
    h('div', { class: 'acts' }, look),
    h('div', { class: 'acts' }, decide));
}
function commentCard(c, ep) {
  const [where, urlKey] = PLATFORM[c.platform] || [c.platform, ''];
  const url = ep?.[urlKey];
  const done = async (ev) => {
    ev.currentTarget.disabled = true;
    try { await api('comments/seen', { key: c.key }); await load(); } catch (err) { toast(err.message); await load(); }
  };
  return h('article', { class: 'task comment' },
    h('p', { class: 'label' }, h('span', { class: 'dot red', 'aria-hidden': 'true' }), `새 댓글 · ${where} · ${c.author}`),
    h('p', { class: 'text' }, c.text),
    h('p', { class: 'id' }, `${ep ? ep.title : c.episode} · ${fmtTime(c.at || c.foundAt)}`),
    h('div', { class: 'acts' },
      /^https:\/\//.test(url || '') ? h('a', { class: 'btn small', href: url, target: '_blank', rel: 'noopener noreferrer' }, '열기') : null,
      h('button', { type: 'button', class: 'btn small dark', onclick: done }, '확인')));
}
function epCard(e) {
  return h('button', { type: 'button', class: 'card', onclick: () => openDetail('episode', e.id) },
    h('span', { class: 'st' }, dot(e.status), label(e.status), h('span', { class: 'id' }, e.id.slice(0, 2))),
    h('span', { class: 't' }, e.title),
    h('span', { class: 'meta' }, e.status === 'posted' ? `게시 ${e.postedAt || '-'}` : (e.updatedAt || '')));
}
function topicCard(t) {
  return h('button', { type: 'button', class: 'card', onclick: () => openDetail('topic', t.id) },
    h('span', { class: 'st' }, dot(t.status), label(t.status), h('span', { class: 'id' }, t.addedAt || '')),
    h('span', { class: 't' }, t.title));
}

// 대화: 내 명령(오른쪽), Claude 의 답(왼쪽), 웹·에이전트의 상태 이동(가운데 작은 줄). 오래된 것이 위
function renderTalk() {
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
      return h('li', { class: 'me' }, h('div', { class: 'bubble' }, x.note), h('span', null, h('time', { datetime: x.at }, fmtTime(x.at)), ' · ', h('span', { class: `state ${st[0]}` }, st[1])));
    }
    if (x.kind === 'reply') return h('li', { class: 'ai' }, h('div', { class: 'bubble' }, x.note), h('time', { datetime: x.at }, `Claude · ${fmtTime(x.at)}`));
    const name = (x.kind === 'episode' ? state.episodes : state.topics).find((y) => y.id === x.id)?.title || x.id;
    const moved = x.from !== x.to ? ` · ${label(x.from ?? '-')} → ${label(x.to)}` : '';
    return h('li', { class: 'sys' }, `${x.by === 'web' ? '나' : 'Claude'} · ${ACTION_LABEL[x.action] || x.action} · ${name}${moved} · ${fmtTime(x.at)}`, x.note ? h('span', { class: 'note' }, `「${x.note}」`) : null);
  });
  $('talk').replaceChildren(...(items.length ? items : [h('li', { class: 'sys' }, '아래 입력창으로 무엇이든 시키세요.')]));
}

// ---- 동작 ----
const NOTE_ACTIONS = new Set(['revise', 'drop', 'note']);
function decisionButtons(kind, item, onClick) {
  const go = (action, text, cls) => h('button', { type: 'button', class: `btn ${cls}`, onclick: (ev) => onClick(action, ev) }, text);
  if (kind === 'episode') {
    if (item.status === 'drafted') return [go('approve', '기획 승인', 'dark grow'), go('revise', '고쳐 줘', 'warn')];
    if (item.status === 'rendered') return [go('approve', '영상 승인', 'dark grow'), go('revise', '고쳐 줘', 'warn')];
    if (item.status === 'ready') return [...(item.postApprovedAt ? [] : [go('allow-post', '게시 승인', 'dark grow')]), go('revise', '다시 편집', 'warn')];
  } else {
    if (item.status === 'candidate') return [go('drop', '안 만들기', 'warn')];
    if (item.status === 'dropped') return [go('restore', '후보로 되살리기', 'grow')];
  }
  return [];
}
const CONFIRM = { approve: (i) => `「${i.title}」 승인할까요?`, 'allow-post': (i) => `「${i.title}」 게시를 승인할까요? 인스타그램·유튜브에 올라갑니다.` };
async function act(kind, item, action, note, btn) {
  if (CONFIRM[action] && !confirm(CONFIRM[action](item))) return;
  if (btn) btn.disabled = true;
  try {
    const r = await api(`${kind === 'episode' ? 'episodes' : 'topics'}/${item.id}/${action}`, { from: item.status, note });
    if ($('d-note')) $('d-note').value = '';
    toast(r.from !== r.to ? `${label(r.from)} → ${label(r.to)}` : '보냈습니다.');
  } catch (err) { toast(err.message); }
  await load();
  if (btn) btn.disabled = false;
}
async function fileUrl(key) { return (await api('file?key=' + encodeURIComponent(key))).url; }
function fileBtn(key, text) {
  return h('button', { type: 'button', class: 'btn small', onclick: async () => {
    const w = window.open('', '_blank'); // 팝업 막기를 피하려고 누르는 순간 창부터 연다
    try { const url = await fileUrl(key); if (w) { w.opener = null; w.location.replace(url); } else location.href = url; }
    catch (err) { if (w) w.close(); toast(err.message); }
  } }, text);
}

// ---- 자세히 보기 ----
function openDetail(kind, id, focusAction) {
  const item = (kind === 'episode' ? state.episodes : state.topics).find((x) => x.id === id);
  if (!item) return;
  const same = openId && openId.kind === kind && openId.id === id && $('detail').open;
  const keep = same ? $('d-note')?.value : '';
  openId = { kind, id };
  $('d-status').replaceChildren(dot(item.status), label(item.status), h('span', { class: 'id' }, id));
  $('d-title').textContent = item.title;

  const body = [];
  if (kind === 'episode') {
    const files = item.files || [];
    const mp4 = files.find((f) => f.endsWith('.mp4'));
    const cover = files.find((f) => f.endsWith('.cover.png'));
    const media = h('div', { class: 'media' });
    if (!same) {
      if (mp4) {
        const v = h('video', { controls: true, playsinline: true, preload: 'metadata', 'aria-label': `${item.title} 영상` });
        fileUrl(mp4).then((u) => { v.src = u; }).catch((e) => toast(e.message));
        if (cover) fileUrl(cover).then((u) => { v.poster = u; }).catch(() => {});
        media.append(v);
      } else if (cover) {
        const img = h('img', { alt: `${item.title} 커버` });
        fileUrl(cover).then((u) => { img.src = u; }).catch(() => {});
        media.append(img);
      }
    } else { const old = $('d-body').querySelector('.media video, .media img'); if (old) media.append(old); }
    const btns = files.filter((f) => f !== mp4).map((f) => fileBtn(f, FILE_LABEL[Object.keys(FILE_LABEL).find((k) => f.endsWith(k))] || f));
    if (media.children.length || btns.length) body.push(h('div', { class: 'media' }, media, btns.length ? h('div', { class: 'row' }, btns) : null));
    body.push(h('dl', null,
      ...pair('설명', item.explains), ...pair('주일에 할 일', item.action), ...pair('근거 레슨', (item.lessons || []).map((l) => l.replace('src/content/lessons/', '')).join('\n')),
      ...pair('게시 승인', item.postApprovedAt), ...pair('게시일', item.postedAt),
      ...pair('인스타그램', item.instagramUrl, true), ...pair('유튜브', item.youtubeUrl, true), ...pair('메모', item.notes)));
  } else {
    body.push(h('dl', null, ...pair('왜 이 주제', item.why), ...pair('주일에 할 일', item.action), ...pair('근거 레슨', (item.lessons || []).map((l) => l.replace('src/content/lessons/', '')).join('\n')), ...pair('올린 편', item.episode), ...pair('메모', item.notes)));
    if ((item.references || []).length) body.push(h('div', null, h('h3', null, '레퍼런스'), h('ol', { class: 'refs' }, item.references.map((r) =>
      h('li', null, /^https:\/\//.test(r.url) ? h('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer' }, `${r.platform || ''} ${r.account || ''}`.trim() || r.url) : r.url, r.note ? ` — ${r.note}` : '')))));
  }
  const log = state.history.filter((x) => x.id === id);
  if (log.length) body.push(h('div', null, h('h3', null, '기록'), h('ol', { class: 'talk' }, log.reverse().map((x) =>
    h('li', { class: 'sys' }, `${x.by === 'web' ? '나' : 'Claude'} · ${ACTION_LABEL[x.action] || x.action}${x.from !== x.to ? ` · ${label(x.from ?? '-')} → ${label(x.to)}` : ''} · ${fmtTime(x.at)}`, x.note ? h('span', { class: 'note' }, `「${x.note}」`) : null)))));
  $('d-body').replaceChildren(...body);

  // 아래 고정: 메모 칸 + 결정 버튼. 메모만 보내도 Claude 가 받는다
  const ta = h('textarea', { id: 'd-note', rows: '1', maxlength: '2000', placeholder: '이 편에 대해 Claude에게 말하기', 'aria-label': '메모', oninput: (e) => grow(e.target) });
  ta.value = keep || '';
  const withNote = (action, ev) => {
    const note = ta.value.trim();
    if (NOTE_ACTIONS.has(action) && !note) { ta.focus(); toast('무엇을 고칠지 적어 주세요.'); return; }
    act(kind, item, action, note || undefined, ev.currentTarget);
  };
  const row = h('div', { class: 'row' }, decisionButtons(kind, item, withNote), h('button', { type: 'button', class: 'btn', onclick: (ev) => withNote('note', ev) }, '보내기'));
  $('d-foot').replaceChildren(ta, row);
  grow(ta);
  if (!$('detail').open) $('detail').showModal();
  if (focusAction) ta.focus();
}
function pair(k, v, link) {
  if (v == null || v === '') return [];
  return [h('dt', null, k), h('dd', null, link && /^https:\/\//.test(v) ? h('a', { href: v, target: '_blank', rel: 'noopener noreferrer' }, v) : String(v))];
}
$('d-close').addEventListener('click', () => $('detail').close());
$('detail').addEventListener('close', () => { openId = null; $('d-body').replaceChildren(); });

// ---- 시작 ----
show(view);
api('session').then(() => { $('app').hidden = false; load(); })
  .catch((err) => { if ($('login').hidden) { showLogin(); $('login-err').textContent = `서버에 닿지 않습니다: ${err.message}`; } });
