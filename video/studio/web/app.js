// 릴스 상황판 화면. API 는 /studio-api/*(video/studio/api/index.mjs). 글자는 모두 텍스트 노드로 넣는다(조사한 웹의 글이 데이터에 들어온다)
// 「대화」·「회고」 아래 입력창으로 보낸 글은 「자유 명령」으로 DB 에 남고(회고 탭에서 보낸 것은 id 가 review), Mac 에서 board.mjs watch 로 기다리는 Claude 세션이 받아 처리한다(video/CLAUDE.md 「상황판」)
// 화면 짜임과 디자인 규칙은 docs/reels-board-plan.md 「웹앱」
'use strict';

const STATUS = {
  candidate: { label: '주제 후보', light: '' },
  picked: { label: '영상으로 올림', light: 'done' },
  dropped: { label: '만들지 않음', light: '' },
  planning: { label: '기획 중', light: 'green' },
  drafted: { label: '기획 승인 대기', light: 'yellow', mine: true },
  scripted: { label: '편집 대기', light: '' },
  editing: { label: '편집 중', light: 'green' },
  rendered: { label: '검수 대기', light: 'yellow', mine: true },
  ready: { label: '업로드 대기', light: 'yellow', mine: true },
  pilot: { label: '파일럿 중', light: 'yellow', mine: true }, // 사용자가 앱으로 올린 파일럿 릴스. 해제도 사용자가 한다
  posted: { label: '게시됨', light: 'done' },
};
const STAGES = [
  { name: '기획', statuses: ['drafted', 'planning'] },
  { name: '편집', statuses: ['rendered', 'editing', 'scripted'] },
  { name: '업로드', statuses: ['ready', 'pilot'] },
  { name: '게시됨', statuses: ['posted'] },
];
const VIEWS = { todo: '할 일', eps: '영상', review: '회고', topics: '주제', talk: '대화' };
const SLOT = { todo: 0, eps: 1, review: 2, topics: 3, talk: 4 }; // 탭 바 다섯 칸
const ACTION_LABEL = { approve: '승인', revise: '고쳐 달라', 'allow-post': '게시 승인', schedule: '게시 예약', unschedule: '예약 취소', pilot: '파일럿으로 올림', 'pilot-release': '파일럿 해제', note: '메모', drop: '만들지 않음', restore: '후보로 되살림', agent: '고침' };
const FILE_LABEL = { 'script.md': '기획서', 'storyboard.html': '스토리보드', mp4: '영상', 'cover.png': '커버 원본', 'cover.grid.png': '격자', 'caption.txt': '캡션' };
const PLATFORM = { instagram: ['인스타그램', 'instagramUrl', '인스타'], youtube: ['유튜브', 'youtubeUrl', '유튜브'] };
const NOTE_TITLE = { revise: '무엇을 고칠까요?', drop: '왜 안 만드나요?', note: '메모 남기기' };
const NOTE_HINT = { revise: '고칠 곳을 적어 주세요', drop: '까닭을 적어 주세요', note: 'Claude가 읽습니다' };
const ICON = {
  right: 'M9 18l6-6-6-6',
  out: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3',
  pen: 'M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z',
};

const $ = (id) => document.getElementById(id);
let state = { episodes: [], topics: [], history: [], comments: [], review: { snapshots: [], hypotheses: [], reports: [] } };
let snap = ''; // 마지막으로 받은 상황판의 v. 같으면 서버가 내용을 보내지 않는다
let thumbs = { at: 0, urls: {} }; // 썸네일 서명 주소(1시간짜리). 50분 동안 같은 주소를 써서 다시 그려도 새로 받지 않는다
let view = localStorage.getItem('view') in VIEWS ? localStorage.getItem('view') : 'todo';
let openId = null;
let lastRead = 0;
let entered = false; // 상황판을 한 번이라도 받아 앱 화면에 들어왔는가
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
// 파일럿 중인 편은 며칠째인지(한국 날짜, 올린 날이 1일째)와 해제를 알렸는지 붙인다
const pilotDay = (at) => Math.round((Date.parse(new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10)) - Date.parse(at)) / 86400e3) + 1;
const epLabel = (e) => e.status === 'pilot' && e.pilotAt ? `파일럿 중 · ${pilotDay(e.pilotAt)}일째${e.pilotReleasedAt ? ' · 해제 확인 중' : ''}` : label(e.status);
const fmtTime = (iso) => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const fmtClock = (ms) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
// 알림은 맨 위에 열린 dialog 안에 둔다. 모달 dialog 는 바깥을 못 누르게 막아서, 밖에 두면 「되돌리기」가 눌리지 않는다.
// 그 위에 보이도록 popover 로 다시 올린다(없는 브라우저에서는 그냥 뜬다)
function homeToast(show) {
  const t = $('toast');
  const home = stack.at(-1) || document.body;
  if (t.parentNode !== home) home.append(t);
  if (t.showPopover && (show || t.classList.contains('on'))) { if (t.matches(':popover-open')) t.hidePopover(); t.showPopover(); }
}
const empty = (text) => h('div', { class: 'empty' }, h('img', { src: 'mue.svg', alt: '', width: '96', height: '91' }), h('p', null, text));
const lessons = (item) => (item.lessons || []).map((l) => l.replace('src/content/lessons/', '')).join('\n');
// 알림 한 줄. doText 를 주면 버튼이 붙고(되돌리기·보기) 5초 동안 떠 있다
function toast(msg, doText, fn) {
  const t = $('toast');
  const hide = () => { clearTimeout(toast.t); t.classList.remove('on', 'act'); };
  t.replaceChildren(h('span', null, msg));
  if (doText) t.append(h('button', { type: 'button', class: 'toast-a', onclick: () => { hide(); fn(); } }, doText));
  homeToast(true);
  t.classList.add('on');
  t.classList.toggle('act', !!doText);
  clearTimeout(toast.t);
  toast.t = setTimeout(hide, doText ? 5000 : 2600);
}

// ---- API ----
async function sha256(text) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
// 응답이 멈추면 이만큼 뒤에 끊는다(본문 읽기까지). 안 그러면 보내는 중·새로 고침·자동 읽기가 영영 풀리지 않는다
const TIMEOUT_MS = 15e3;
async function api(path, body) {
  const opt = { credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout?.(TIMEOUT_MS) };
  const fail = (msg, status) => Object.assign(new Error(msg), { status });
  const cut = (e) => /^(Timeout|Abort)Error$/.test(e?.name); // 시한으로 끊김(옛 WebKit 은 AbortError 로 준다)
  // 보낸 것(POST)은 서버에 이미 들어갔을 수 있어 다시 보내지 않고, 실패했다고 단정하지 않는다
  const late = () => fail(body === undefined ? '응답이 늦어 끊었습니다.' : '응답이 없습니다. 들어갔을 수 있으니 다시 읽어 확인해 주세요.', 0);
  if (body !== undefined) {
    const text = JSON.stringify(body);
    // x-amz-content-sha256: CloudFront OAC 가 함수 주소로 서명해 넘길 때 필요하다. x-studio: 다른 사이트 요청 막기
    // keepalive: 앱을 닫는 순간에 보낸 것도 끝까지 간다
    Object.assign(opt, { method: 'POST', body: text, keepalive: true, headers: { 'content-type': 'application/json', 'x-studio': '1', 'x-amz-content-sha256': await sha256(text) } });
  }
  let r;
  try { r = await fetch('/studio-api/' + path, opt); } catch (e) { throw cut(e) ? late() : fail('연결이 끊겼습니다.', 0); }
  let data = {};
  try { data = await r.json(); } catch (e) { if (cut(e)) throw late(); /* 빈 응답 */ }
  if (r.status === 401 && path !== 'login') { showLogin(entered ? '로그인이 풀렸습니다. 다시 들어와 주세요.' : ''); throw fail(data.error || '로그인이 필요합니다.', 401); }
  if (!r.ok) throw fail(data.error || `요청이 실패했습니다(${r.status}).`, r.status);
  return data;
}
const fileUrl = (key) => api('file?key=' + encodeURIComponent(key)).then((r) => r.url);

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
// 이미 닫기로 한 층 안에서 또 누른 것은 무시한다(빠르게 두 번 누르면 밑의 층까지 닫혔다)
function back(e) {
  const d = e?.currentTarget?.closest?.('dialog');
  if (d && d !== stack[stack.length - 1 - backs]) return;
  if (stack.length > backs) { backs++; history.back(); }
}
// 닫기 시작하는 순간 모달을 푼다(모달 dialog 는 바깥을 inert 로 막아 그동안의 탭이 버려졌다).
// 사라지는 움직임은 탭을 받지 않는(inert) popover 로 맨 위에 남겨 보여 준다. popover 가 없는 브라우저에서는 바로 사라진다
function closeTop(now) {
  const dlg = stack.pop();
  if (!dlg) return;
  for (const v of dlg.querySelectorAll('video')) v.pause(); // 닫히는 동안 소리가 나지 않게
  dlg.close(); // 초점도 연 곳으로 바로 돌아간다
  const f = document.activeElement;
  let fade = !now && !!dlg.showPopover;
  if (fade) {
    try { dlg.inert = true; dlg.classList.add('out'); dlg.popover = 'manual'; dlg.showPopover(); } catch { fade = false; }
    // popover 를 띄우면 Chromium 이 그 안으로 초점을 옮기고, WebKit 은 close 뒤에도 초점을 안에 둔다. 닫히는 층에 남기지 않는다
    if (dlg.contains(document.activeElement)) { if (f && !dlg.contains(f)) f.focus({ preventScroll: true }); else document.activeElement.blur(); }
  }
  homeToast(); // 닫히는 층에 있던 알림을 남는 층으로 옮긴다(닫히는 판보다 위에 뜬다)
  const done = () => {
    clearTimeout(timer); dlg.closing = null;
    if (dlg.matches(':popover-open')) dlg.hidePopover();
    dlg.removeAttribute('popover'); dlg.inert = false; dlg.classList.remove('out');
    dlg.dispatchEvent(new Event('close')); // 다 닫혔다(closed 가 받는다)
  };
  const timer = fade ? setTimeout(done, 260) : 0; // --t-exit
  if (!fade) return done();
  dlg.closing = done;
}
// 다 닫힌 뒤에 한 번 치운다. 브라우저의 close 이벤트는 움직이는 중이나 다시 연 뒤에 늦게 오므로 그때는 거른다
const closed = (dlg, fn) => dlg.addEventListener('close', () => { if (!dlg.open && !dlg.classList.contains('out')) fn(); });
window.addEventListener('popstate', () => { backs = Math.max(0, backs - 1); closeTop(); });
for (const d of document.querySelectorAll('dialog')) {
  d.addEventListener('cancel', (e) => { e.preventDefault(); back(); }); // Esc
  d.addEventListener('click', (e) => { if (e.target === d) back(e); }); // 바깥을 누름
}
for (const b of document.querySelectorAll('[data-back]')) b.addEventListener('click', back);

function openSheet(title, ...kids) {
  $('sheet-t').textContent = title;
  $('sheet-body').replaceChildren(...kids.filter(Boolean));
  openLayer($('sheet'));
}
function confirmSheet(title, sub, ok, onOk, cancel = '취소') {
  let done = false;
  openSheet(title, sub ? h('p', { class: 'sheet-sub' }, sub) : null, h('div', { class: 'btns' },
    h('button', { type: 'button', class: 'bb gray press', onclick: back }, cancel),
    ok ? h('button', { type: 'button', class: 'bb x2 press', onclick: () => { if (done) return; done = true; back(); onOk(); } }, ok) : null));
}
// 글을 적어 보내는 시트. 닫아도 쓰던 글은 남는다. onSend 가 true 를 주면 닫는다
let drafts = new Map();
try { drafts = new Map(Object.entries(JSON.parse(localStorage.getItem('drafts') || '{}'))); } catch { /* 깨진 값은 버린다 */ }
const saveDrafts = () => localStorage.setItem('drafts', JSON.stringify(Object.fromEntries(drafts)));
// 글 칸 + 보내기 버튼. 시트(note)와 화면 아래 입력창(composer)이 같이 쓴다. onSend 가 true 를 주면 글을 비운다
function writer(key, name, hint, onSend, cls = 'note') {
  // 마우스·키보드에서는 Enter 로 보내고, 휴대폰 키보드의 Enter 는 줄 바꿈이다(보내기는 버튼으로)
  const desk = matchMedia('(pointer: fine)').matches;
  const inline = cls !== 'note';
  const ta = h('textarea', { class: 'field', maxlength: '2000', 'aria-label': name, placeholder: hint, enterkeyhint: desk ? 'send' : null, autofocus: !inline, rows: inline ? '1' : null });
  ta.value = drafts.get(key) || '';
  const send = h('button', { type: 'submit', class: 'bb press' }, '보내기');
  const fit = () => { if (inline) { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; } }; // 입력창은 글만큼 자란다(CSS 의 max-height 까지)
  const sync = () => { if (ta.value) drafts.set(key, ta.value); else drafts.delete(key); saveDrafts(); send.disabled = !ta.value.trim(); fit(); };
  ta.fit = fit; // 보이지 않을 때(시작 화면·다른 탭)는 높이를 잴 수 없어, 보일 때 다시 맞춘다(screen·show)
  ta.addEventListener('input', sync);
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && desk) { e.preventDefault(); form.requestSubmit(); } });
  const form = h('form', { class: cls, onsubmit: async (e) => {
    e.preventDefault();
    const text = ta.value.trim();
    if (!text || send.disabled) return;
    send.disabled = true; send.textContent = '보내는 중…';
    const ok = await onSend(text);
    send.textContent = '보내기';
    if (ok) { drafts.delete(key); ta.value = ''; }
    sync();
  } }, ta, send);
  sync();
  requestAnimationFrame(fit); // 붙은 뒤에야 높이를 잰다
  return form;
}
function noteSheet(title, key, onSend, hint) {
  openSheet(title, writer(key, title, hint, async (text) => { const ok = await onSend(text); if (ok) back(); return ok; }));
}

// ---- 예약 시각: DOM 을 쓰지 않는다(web.test.mjs 가 이 묶음만 꺼내 검사한다) ----
// 서버는 5분 뒤 ~ 60일 안을 받는다. 화면은 10분 뒤부터 5분 단위로 고르게 한다(보내는 사이에 5분이 지나지 않게)
const PICK = { min: 10 * 60e3, max: 60 * 86400e3, step: 5 };
const addDay = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); x.setHours(0, 0, 0, 0); return x; }; // 그날 0시. 달·해가 바뀌어도 맞다
const atOf = (day, hh, mm) => { const x = new Date(day); x.setHours(hh, mm, 0, 0); return x; };
const slotOk = (at, now) => at - now >= PICK.min && at - now <= PICK.max;
const sameDay = (a, b) => a.toDateString() === b.toDateString();
// 그날 고를 수 있는 가장 이른 시각(5분 단위). 없으면 null(밤 11시 50분 뒤의 오늘 등)
function firstOk(day, now) {
  for (let m = 0; m < 1440; m += PICK.step) { const at = atOf(day, Math.floor(m / 60), m % 60); if (slotOk(at, now)) return at; }
  return null;
}
// 고를 수 있는 날(오늘부터 60일, 고를 시각이 하나라도 있는 날만)
const pickDays = (now) => Array.from({ length: 61 }, (_, i) => addDay(now, i)).filter((d) => firstOk(d, now));
// 처음 값: 예약이 있으면 그 시각, 없으면 다가오는 저녁 7시(한 시간 안이면 다음 날)
function startPick(now, postAt) {
  const p = postAt ? new Date(postAt) : null;
  if (p && slotOk(p, now)) return p;
  const at = atOf(now, 19, 0);
  return at - now < 3600e3 ? atOf(addDay(now, 1), 19, 0) : at;
}
// 날을 바꾸면 시각은 그대로 두고, 그 시각이 안 되면 그날 가장 이른 시각으로
const moveDay = (at, day, now) => { const x = atOf(day, at.getHours(), at.getMinutes()); return slotOk(x, now) ? x : firstOk(day, now); };
// ---- 예약 시각 끝 ----

// 게시 예약 시트: 날짜는 옆으로 미는 버튼(2주) + 「다른 날짜」, 시각은 자주 쓰는 버튼 + 시·분 고르기. 시각은 이 기기의 시간대로 고르고 서버에는 UTC 로 보낸다
// postAt: 이미 예약한 편이면 그 값에서 시작한다(「시각 바꾸기」. 서버의 schedule 은 덮어쓴다)
const when = (iso) => new Date(iso).toLocaleString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' });
const PRESETS = [[12, 0], [18, 0], [19, 0], [21, 30]];
const hm = (hh, mm) => `${hh < 12 ? '오전' : '오후'} ${hh % 12 || 12}:${String(mm).padStart(2, '0')}`;
const epNo = (id) => `${parseInt(id, 10)}편`;
function scheduleSheet(name, onSend, item) {
  const now = new Date();
  const postAt = item?.postAt;
  let at = startPick(now, postAt);
  const days = pickDays(now);
  const near = days.slice(0, 14);
  const far = days.slice(14);
  const dayName = (d) => { const n = Math.round((d - addDay(now, 0)) / 86400e3); return n === 0 ? '오늘' : n === 1 ? '내일' : d.toLocaleDateString('ko-KR', { weekday: 'short' }); };
  const show = () => row.querySelector('[aria-pressed="true"]')?.scrollIntoView({ inline: 'nearest', block: 'nearest' }); // 고른 날이 줄 안에 보이게
  const pick = (x) => { if (x) { at = x; paint(); show(); } };
  const dayBtns = near.map((d) => h('button', { type: 'button', class: 'dpick press', 'aria-label': `${dayName(d)} ${d.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}`, onclick: () => pick(moveDay(at, d, now)) },
    h('span', null, dayName(d)), h('b', null, `${d.getMonth() + 1}.${d.getDate()}`)));
  const farSel = far.length ? h('select', { class: 'chip dfar', 'aria-label': '다른 날짜', onchange: (e) => e.target.value && pick(moveDay(at, far[+e.target.value], now)) },
    h('option', { value: '' }, '다른 날짜'), far.map((d, i) => h('option', { value: i }, d.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })))) : null;
  const presetBtns = PRESETS.map(([hh, mm]) => h('button', { type: 'button', class: 'chip press', 'aria-label': hm(hh, mm), onclick: () => pick(atOf(at, hh, mm)) }, `${hh}:${String(mm).padStart(2, '0')}`));
  const hourSel = h('select', { class: 'field', 'aria-label': '시', onchange: () => { const hh = +hourSel.value; pick(slotOk(atOf(at, hh, at.getMinutes()), now) ? atOf(at, hh, at.getMinutes()) : mins(hh).map((m) => atOf(at, hh, m)).find((x) => slotOk(x, now))); } },
    Array.from({ length: 24 }, (_, hh) => h('option', { value: hh }, `${hh < 12 ? '오전' : '오후'} ${hh % 12 || 12}시`)));
  const minSel = h('select', { class: 'field', 'aria-label': '분', onchange: () => pick(atOf(at, at.getHours(), +minSel.value)) });
  const mins = (hh) => { const l = Array.from({ length: 60 / PICK.step }, (_, i) => i * PICK.step); if (hh === at.getHours() && !l.includes(at.getMinutes())) l.push(at.getMinutes()); return l.sort((a, b) => a - b); };
  const others = h('p', { class: 'sched-note' });
  const send = h('button', { type: 'submit', class: 'bb press' });
  const row = h('div', { class: 'dpicks' }, dayBtns, farSel);
  function paint() {
    for (const [i, b] of dayBtns.entries()) b.setAttribute('aria-pressed', String(sameDay(near[i], at)));
    if (farSel) { const i = far.findIndex((d) => sameDay(d, at)); farSel.value = i < 0 ? '' : String(i); farSel.setAttribute('aria-pressed', String(i >= 0)); }
    for (const [i, b] of presetBtns.entries()) { const [hh, mm] = PRESETS[i]; b.disabled = !slotOk(atOf(at, hh, mm), now); b.setAttribute('aria-pressed', String(at.getHours() === hh && at.getMinutes() === mm)); }
    for (const o of hourSel.options) o.disabled = !mins(+o.value).some((m) => slotOk(atOf(at, +o.value, m), now));
    hourSel.value = String(at.getHours());
    minSel.replaceChildren(...mins(at.getHours()).map((m) => h('option', { value: m, disabled: !slotOk(atOf(at, at.getHours(), m), now) }, `${String(m).padStart(2, '0')}분`)));
    minSel.value = String(at.getMinutes());
    const same = state.episodes.filter((e) => e.id !== item?.id && e.postAt && e.postFiredAt !== e.postAt && sameDay(new Date(e.postAt), at));
    others.textContent = same.length ? `이날 ${same.map((e) => `${epNo(e.id)}이 ${hm(new Date(e.postAt).getHours(), new Date(e.postAt).getMinutes())}`).join(', ')}에 올라갑니다.` : '';
    others.hidden = !same.length;
    send.textContent = `${when(at.toISOString())}에 예약`;
  }
  const form = h('form', { class: 'sched', onsubmit: async (e) => {
    e.preventDefault();
    if (send.disabled) return;
    if (!slotOk(at, new Date())) { toast('지금부터 10분 뒤부터 고를 수 있습니다. 다시 골라 주세요.'); return; }
    send.disabled = true; send.textContent = '보내는 중…';
    if (await onSend(at.toISOString())) back(); else { send.disabled = false; paint(); }
  } },
  h('div', { class: 'sched-g' }, h('p', { class: 'label' }, '날짜'), row),
  h('div', { class: 'sched-g' }, h('p', { class: 'label' }, '시각'), h('div', { class: 'chips' }, presetBtns), h('div', { class: 'tsel' }, hourSel, minSel)),
  others, h('div', { class: 'sched-go' }, send));
  paint();
  openSheet(postAt ? '예약 시각 바꾸기' : '언제 올릴까요?', h('p', { class: 'sheet-sub' }, `${name} 인스타그램·유튜브·네이버 클립에 올라갑니다. 게시 승인도 같이 되고, 올린 영상은 바꿀 수 없습니다.`), form);
  requestAnimationFrame(show);
}

// ---- 들어오기: 시작 화면 → 상황판을 받으면 앱, 로그인이 없으면 로그인, 끊겼으면 다시 시도 화면 ----
const refit = (el) => { for (const t of el.querySelectorAll('.composer textarea')) t.fit(); };
function screen(id) { for (const k of ['boot', 'login', 'down', 'app']) $(k).hidden = k !== id; if (id === 'app') refit($('app')); }
function showLogin(msg) {
  if (!$('login').hidden) return;
  while (stack.length) closeTop(true);
  entered = false; snap = '';
  screen('login');
  $('login-err').textContent = msg || '';
  $('password').focus();
}
function showDown(msg) { $('down-t').textContent = msg; screen('down'); }
function enter() {
  entered = true;
  screen('app');
  if (waiting() && view !== 'todo') show('todo'); // 내 차례가 있으면 그것부터 보여 준다
  // 앱이 다시 읽히기 전에 보던 편·주제로 돌아간다
  try { const o = JSON.parse(sessionStorage.getItem('open')); if (o) openDetail(o.kind, o.id); } catch { /* 없음 */ }
  installHint();
}
const pw = $('password');
pw.addEventListener('input', () => { $('login-err').textContent = ''; }); // 다시 치기 시작하면 오류 글을 지운다
$('pw-eye').addEventListener('click', (e) => {
  const show = pw.type === 'password';
  pw.type = show ? 'text' : 'password';
  e.currentTarget.textContent = show ? '숨기기' : '보기';
  e.currentTarget.setAttribute('aria-pressed', String(show));
  pw.focus();
});
$('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('login-go');
  if (btn.disabled) return;
  btn.disabled = true; btn.textContent = '들어가는 중…'; $('login-err').textContent = '';
  try {
    await api('login', { password: pw.value });
    pw.value = ''; pw.type = 'password'; $('pw-eye').textContent = '보기'; $('pw-eye').setAttribute('aria-pressed', 'false');
    await load();
  } catch (err) {
    $('login-err').textContent = err.message;
    e.target.classList.remove('shake'); void e.target.offsetWidth; e.target.classList.add('shake');
    if (err.status === 401) pw.select(); // 틀린 비밀번호는 바로 덮어 칠 수 있게 고른다
  }
  btn.disabled = false; btn.textContent = '들어가기';
});
$('retry').addEventListener('click', async (e) => {
  const b = e.currentTarget;
  b.disabled = true; b.textContent = '다시 시도하는 중…';
  await Promise.all([load(), new Promise((r) => setTimeout(r, 400))]);
  b.disabled = false; b.textContent = '다시 시도';
});
$('logout').addEventListener('click', () => confirmSheet('로그아웃할까요?', '다시 들어오려면 비밀번호가 필요합니다. 쓰던 글은 지워집니다.', '로그아웃', async () => {
  try { await api('logout', {}); } catch { /* 이미 나감 */ }
  drafts.clear(); saveDrafts(); sessionStorage.removeItem('open');
  for (const t of document.querySelectorAll('.composer textarea')) { t.value = ''; t.dispatchEvent(new Event('input')); }
  navigator.clearAppBadge?.().catch(() => {});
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
  refit(el);
  // 지금 탭을 다시 누르면 맨 위로. 대화는 맨 아래가 최신이라 그대로 둔다(회고의 「대화」도)
  if (prev === v) { if (v !== 'talk' && !(v === 'review' && reviewTab === 'talk')) el.scrollTo({ top: 0, behavior: 'smooth' }); }
  else { el.classList.remove('a-shr', 'a-shl'); void el.offsetWidth; el.classList.add(SLOT[v] > SLOT[prev] ? 'a-shr' : 'a-shl'); }
  if (v === 'talk') { localStorage.setItem('talkSeen', new Date().toISOString()); renderBadges(); if (prev !== v) el.scrollTop = el.scrollHeight; }
  if (v === 'review') { localStorage.setItem('reviewSeen', new Date().toISOString()); renderBadges(); }
}
for (const b of document.querySelectorAll('.tab')) b.addEventListener('click', () => show(b.dataset.view));

// ---- Claude에게 시키기(자유 명령): 「대화」·「회고」 아래 입력창 ----
// about: 'review' 면 회고에 대한 글이다(회고 탭의 대화에 모인다)
async function request(text, about) {
  try {
    await api('requests', about ? { text, about } : { text });
    await load(true);
    return true;
  } catch (err) { toast(err.message); return false; }
}
// 보낸 말과 「받기 전 → 하는 중 → 끝남」이 입력창 바로 위에 보인다
const toEnd = (v) => { const el = $('v-' + v); el.scrollTop = el.scrollHeight; };
const talkBox = writer('request', 'Claude에게 시키기', '예: 주제 후보 골라 줘', async (text) => (await request(text)) && (toEnd('talk'), true), 'composer');
// 위를 읽는 동안 새 답이 오면 끌어 내리지 않고 이 버튼을 띄운다(입력창 바로 위)
const talkNew = h('button', { type: 'button', class: 'to-end press', hidden: true, onclick: () => toEnd('talk') }, '새 답 보기');
talkBox.append(talkNew);
$('v-talk').append(talkBox);
const nearEnd = (el) => el.scrollHeight - el.scrollTop - el.clientHeight < 80;
$('v-talk').addEventListener('scroll', (e) => { if (nearEnd(e.target)) talkNew.hidden = true; }, { passive: true });
$('v-review').append(writer('review', '회고에 대해 Claude에게', '예: 다음 편 가설 골라 줘', async (text) => (await request(text, 'review')) && (reviewTalk(), true), 'composer'));

// ---- 읽기 ----
// 자동 읽기의 다시 그리기는 손가락이 닿은 동안 미룬다. iOS WebKit 은 닿은 노드가 그사이 바뀌면 그 탭을 버린다.
// 떼고 click 이 처리된 뒤에 그린다(click 이 안 오면 500ms 뒤, 스크롤하면 바로, touchend 를 못 받아도 5초 뒤)
let holdT = 0;
const later = new Set();
function hold(ms) {
  clearTimeout(holdT);
  holdT = setTimeout(() => { holdT = 0; const fns = [...later]; later.clear(); for (const f of fns) f(); }, ms);
}
const drawSoon = (...fns) => { for (const f of fns) if (holdT) later.add(f); else f(); };
addEventListener('touchstart', () => hold(5000), { capture: true, passive: true });
for (const k of ['touchend', 'touchcancel']) addEventListener(k, (e) => { if (!e.touches.length) hold(500); }, { capture: true, passive: true });
addEventListener('click', () => { if (holdT) hold(0); }, true); // 0ms 타이머라 click 처리기가 다 돈 뒤에 그린다
addEventListener('scroll', () => { if (holdT) hold(0); }, { capture: true, passive: true }); // 스크롤이면 탭이 아니다
// own: 내가 방금 한 일 때문에 다시 읽는 것(알림을 띄우지 않는다)
async function load(own) {
  try {
    const stale = Date.now() - thumbs.at > 50 * 60e3;
    const { v, same, thumbs: urls, ...next } = await api(snap && !stale ? 'board?v=' + snap : 'board');
    lastRead = Date.now();
    $('alert').hidden = true;
    if (!same) { // 바뀐 것이 없으면 다시 그리지 않는다
      const prev = state;
      thumbs = stale ? { at: Date.now(), urls } : { at: thumbs.at, urls: { ...urls, ...thumbs.urls } };
      snap = v; state = next;
      if (entered && !own) drawSoon(render, () => notice(prev, next)); // 자동 읽기: 손가락을 뗀 뒤에
      else render();
    }
    if (!entered) enter();
    return true;
  } catch (err) {
    if (err.status === 401) return false; // 로그인 화면으로 갔다
    if (!entered) showDown(err.status ? err.message : '서버에 닿지 않습니다.');
    else down(err.status ? err.message : '연결이 끊겼습니다');
    return false;
  }
}
// 끊긴 동안에는 마지막으로 받은 화면을 그대로 두고, 언제 것인지 알린다. 다시 이어지면 스스로 읽는다
function down(msg) { $('alert').textContent = `${msg} · ${fmtClock(lastRead)}에 받은 화면입니다`; $('alert').hidden = false; }
$('alert').addEventListener('click', () => refresh($('refresh')));
window.addEventListener('offline', () => { if (entered) down('연결이 끊겼습니다'); });
window.addEventListener('online', () => { if (entered || !$('down').hidden) load(); });

// 보고 있는 동안 남이 바꾼 것을 한 줄로 알린다: 내 차례가 된 편 → Claude 의 답 → 새 댓글
function notice(prev, next) {
  const was = new Map(prev.episodes.map((e) => [e.id, e.status]));
  const mine = next.episodes.find((e) => STATUS[e.status]?.mine && was.get(e.id) !== e.status);
  const had = new Set(prev.history.map((x) => x.sk));
  const reply = next.history.find((x) => x.kind === 'reply' && x.by === 'agent' && !had.has(x.sk));
  const old = new Set((prev.comments || []).map((c) => c.key));
  const cms = (next.comments || []).filter((c) => !old.has(c.key)).length;
  const go = (fn) => (stack.length ? [] : ['보기', fn]); // 다른 것을 열어 둔 동안에는 알리기만 한다
  if (mine) toast(`내 차례: ${label(mine.status)} · ${mine.title}`, ...go(() => openDetail('episode', mine.id)));
  else if (reply && view !== (isReview(reply) ? 'review' : 'talk')) toast('Claude가 답했습니다.', ...go(() => show(isReview(reply) ? 'review' : 'talk')));
  else if (cms) toast(`새 댓글 ${cms}건`, ...(view === 'todo' ? [] : go(() => show('todo'))));
}
async function refresh(spinner) {
  if (spinner.classList.contains('go')) return;
  spinner.classList.add('go');
  await Promise.all([load(), new Promise((r) => setTimeout(r, 600))]); // 너무 빨리 끝나면 눌린 줄 모른다
  spinner.classList.remove('go');
}
$('refresh').addEventListener('click', () => refresh($('refresh')));
// 20초마다 다시 읽는다. 보낸 명령의 답을 기다리는 동안(10분까지)은 8초마다
const WAIT_MS = 180e3; // 이만큼 지나도 받지 않으면 Mac 쪽이 꺼져 있을 수 있다고 알린다
const answered = (x) => state.history.some((y) => y.kind === 'reply' && y.re === x.sk);
const finished = (x) => state.history.some((y) => y.kind === 'reply' && y.re === x.sk && y.state === 'done');
const openReq = () => state.history.some((x) => x.kind === 'request' && Date.now() - new Date(x.at) < 600e3 && !finished(x));
(function tick() {
  setTimeout(async () => {
    if (!document.hidden && entered) { await load(); if (openReq()) drawSoon(renderTalk, renderReview); }
    tick();
  }, entered && openReq() ? 8000 : 20000);
})();

// 화면 파일이 새로 배포됐으면 다음에 앱으로 돌아올 때 다시 읽는다(홈 화면 앱은 며칠씩 떠 있다). 쓰던 글은 기기에 남아 있어 잃지 않는다
const getVersion = () => fetch('version.txt', { cache: 'no-store', signal: AbortSignal.timeout?.(TIMEOUT_MS) }).then((r) => (r.ok ? r.text() : null)).catch(() => null);
let version = null;
getVersion().then((v) => { version = v; });
document.addEventListener('visibilitychange', async () => {
  if (document.hidden) return flushSeen(); // 앱을 내리면 미뤄 둔 「확인」을 바로 보낸다
  if (!entered) return;
  if (Date.now() - lastRead > 5000) load();
  const v = await getVersion();
  if (v && version && v !== version && !stack.length) location.reload();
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
const comments = () => (state.comments || []).filter((c) => !seenSoon.has(c.key));
const waiting = () => state.episodes.filter((e) => STATUS[e.status]?.mine && !(e.status === 'ready' && e.postApprovedAt) && !(e.status === 'pilot' && e.pilotReleasedAt)).length + comments().length;
function renderBadges() {
  const seen = localStorage.getItem('talkSeen') || '';
  const replies = view === 'talk' ? 0 : state.history.filter((x) => x.by === 'agent' && x.kind === 'reply' && x.at > seen).length;
  const rseen = localStorage.getItem('reviewSeen') || '';
  const rreplies = view === 'review' ? 0 : state.history.filter((x) => x.by === 'agent' && x.kind === 'reply' && isReview(x) && x.at > rseen).length;
  for (const [id, n] of [['b-todo', waiting()], ['b-talk', replies], ['b-review', rreplies]]) { $(id).hidden = !n; $(id).textContent = n; }
  // 홈 화면 아이콘의 숫자(되는 기기에서만). 앱을 열어 본 때의 값이다
  if (entered && navigator.setAppBadge) (waiting() ? navigator.setAppBadge(waiting()) : navigator.clearAppBadge()).catch(() => {});
}
function render() {
  const eps = [...state.episodes].sort(byId);
  renderBadges();
  renderTodo(eps);
  renderEps();
  renderTopics();
  renderTalk();
  renderReview();
  if (openId && $('detail').open) renderDetail();
}

// 할 일: 새 댓글 → 내 차례. 그 아래 진행 중
function renderTodo(eps) {
  const cms = comments().sort((a, b) => String(b.at || b.foundAt).localeCompare(String(a.at || a.foundAt)));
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
  const src = thumbs.urls[(e.files || []).find((f) => f.endsWith('.thumb.jpg'))];
  const box = h('span', { class: `ibox ${cls}`, 'aria-hidden': 'true' }, src ? null : num);
  if (src) {
    // 못 받으면 번호를 보여 주고, 다음에 읽을 때(20초) 새 주소를 받아 다시 그린다(계속 안 되는 그림 때문에 자꾸 받지 않게 5분에 한 번만)
    const plain = () => { box.classList.remove('pic'); box.replaceChildren(num); if (Date.now() - thumbs.at > 300e3) thumbs.at = 0; };
    box.classList.add('pic');
    box.append(h('img', { src, alt: '', decoding: 'async', onerror: plain }));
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
        h('span', { class: 'st' }, dot(e.status), epLabel(e)),
        h('span', { class: 'tcard-t' }, e.title),
        h('span', { class: 'sub' }, `${e.id.slice(0, 2)}편 · ${e.updatedAt || ''}`))),
    look.length ? h('div', { class: 'chips' }, look) : null,
    e.status === 'ready' && e.postApprovedAt
      ? h('p', { class: 'ok' }, h('span', { class: 'dot green', 'aria-hidden': 'true' }), e.postAt ? `게시 예약 · ${when(e.postAt)}` : `게시 승인함 · ${e.postApprovedAt}`)
      : null,
    decisions('episode', e).length && !(e.status === 'ready' && e.postApprovedAt && !e.postAt) ? h('div', { class: 'btns' }, decisionButtons('episode', e, 'md')) : null);
}
function commentCard(c, ep) {
  const [where, urlKey] = PLATFORM[c.platform] || [c.platform, ''];
  const url = ep?.[urlKey];
  return h('article', { class: 'tcard' },
    h('div', { class: 'tcard-m' },
      h('p', { class: 'st' }, h('span', { class: 'dot red', 'aria-hidden': 'true' }), `새 댓글 · ${where}`),
      h('p', { class: 'tcard-x' }, c.text),
      h('p', { class: 'sub' }, `${c.author} · ${ep ? ep.title : c.episode} · ${fmtTime(c.at || c.foundAt)}`)),
    h('div', { class: 'btns' },
      /^https:\/\//.test(url || '') ? h('a', { class: 'bb md gray press', href: url, target: '_blank', rel: 'noopener noreferrer' }, '열기') : null,
      h('button', { type: 'button', class: 'bb md x2 press', onclick: () => seeComment(c) }, '확인')));
}
// 올라간 곳 뱃지: 게시한 편에, 주소가 적힌 곳만
const postedOn = (e) => e.status !== 'posted' ? [] : Object.values(PLATFORM).filter(([, key]) => /^https:\/\//.test(e[key] || '')).map(([, , short]) => h('span', { class: 'pf' }, short));
function epRow(e) {
  return h('button', { type: 'button', class: 'row press press-soft', onclick: () => openDetail('episode', e.id) },
    lead(e),
    h('span', { class: 'row-m' },
      h('span', { class: 'row-t' }, e.title),
      h('span', { class: 'row-s' }, dot(e.status), `${epLabel(e)} · ${e.status === 'posted' ? e.postedAt || '' : e.updatedAt || ''}`, postedOn(e))),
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
  $('stages').replaceChildren(...(secs.length ? secs.flatMap((s, i) => (i ? [h('div', { class: 'sec-line' }), s] : [s])) : [empty('영상이 없습니다.')]));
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
  const atEnd = nearEnd(scr);
  const list = [...state.history].reverse();
  // 같은 쪽이 같은 동작을 잇달아 한 것(에이전트가 주제 열 개를 올린 것 등)은 한 줄로 묶는다
  const rows = [];
  for (const x of list) {
    const last = rows[rows.length - 1];
    if (!['request', 'reply'].includes(x.kind) && Array.isArray(last) && last[0].by === x.by && last[0].action === x.action && !x.note) last.push(x);
    else rows.push(['request', 'reply'].includes(x.kind) || x.note ? x : [x]);
  }
  const items = talkList($('talk'), rows.map((x) => {
    if (Array.isArray(x)) {
      if (x.length === 1) x = x[0];
      else return [x[x.length - 1].at, h('li', { class: 'sys' }, `${x[0].by === 'web' ? '나' : 'Claude'} · ${ACTION_LABEL[x[0].action] || x[0].action} ${x.length}건 · ${fmtTime(x[x.length - 1].at)}`)];
    }
    return [x.at, talkItem(x, true)];
  }));
  $('talk').replaceChildren(...(items.length ? items : [empty('아직 대화가 없습니다.')]));
  const replies = state.history.filter((x) => x.kind === 'reply').length;
  if (atEnd) scr.scrollTop = scr.scrollHeight;
  else if (talkReplies && replies > talkReplies) talkNew.hidden = false;
  talkReplies = replies;
}
let talkReplies = 0;
// 대화 목록: 날짜가 바뀌는 곳에 날짜 줄을 넣고, 상태 이동 줄이 셋 이상 이어지면 한 줄로 접는다(펼친 것은 다시 그려도 그대로)
const fmtDay = (iso) => new Date(iso).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' });
function talkList(box, rows) {
  const opened = new Set([...box.querySelectorAll('details[open]')].map((d) => d.dataset.k));
  const out = [];
  let day = '';
  let run = [];
  const flush = () => {
    if (run.length < 3) out.push(...run.map((r) => r[1]));
    else out.push(h('li', { class: 'sys fold' }, h('details', { 'data-k': run[0][0], open: opened.has(run[0][0]) || null },
      h('summary', { class: 'press press-soft' }, `상태 이동 ${run.length}건`, icon(ICON.right, 'ic chev')), h('ul', null, run.map((r) => r[1])))));
    run = [];
  };
  for (const r of rows) {
    const d = new Date(r[0]).toDateString();
    if (d !== day) { flush(); day = d; out.push(h('li', { class: 'day' }, h('time', { datetime: r[0] }, fmtDay(r[0])))); }
    if (r[1].classList.contains('sys')) run.push(r); else { flush(); out.push(r[1]); }
  }
  flush();
  return out;
}
// 대화 한 줄. mark: 「대화」 탭에서 회고 글에 「회고」 표시를 붙인다
function talkItem(x, mark) {
  const tag = mark && isReview(x) ? h('span', { class: 'pf' }, '회고') : null;
  if (x.kind === 'request') {
    const late = !answered(x) && Date.now() - new Date(x.at) > WAIT_MS;
    const st = finished(x) ? ['done', '끝남'] : answered(x) ? ['', '하는 중'] : late ? ['late', '아직 받지 않음'] : ['wait', '받기 전'];
    return h('li', { class: 'me' }, h('div', { class: 'bubble' }, x.note), h('span', { class: 'meta' }, tag, h('time', { datetime: x.at }, fmtTime(x.at)), h('span', { class: `state ${st[0]}` }, st[1])),
      late ? h('span', { class: 'hint' }, 'Mac에서 Claude가 기다리고 있어야 받습니다.') : null);
  }
  if (x.kind === 'reply') return h('li', { class: 'ai' }, h('div', { class: 'bubble md' }, replyBody(x.note || '')), h('span', { class: 'meta' }, tag, h('time', { datetime: x.at }, `Claude · ${fmtTime(x.at)}`)));
  return h('li', { class: 'sys' }, logLine(x, (x.kind === 'episode' ? state.episodes : state.topics).find((y) => y.id === x.id)?.title || x.id));
}
// 회고 글: 회고 탭에서 보낸 명령(id review)과 그 답(re 가 그 명령, 또는 say --review 로 남긴 것)
const isReview = (x) => x.id === 'review' || (x.kind === 'reply' && !!x.re && state.history.some((y) => y.sk === x.re && y.id === 'review'));

// ---- 회고: 편별 지표 표 → 가설 → 보고서 → 회고 대화. 규칙은 스킬 video-performance-review ----
// 조회는 그 값, 저장·공유·팔로우는 조회로 나눈 비율을 같은 플랫폼·같은 D+N 묶음의 중앙값과 견준다. 1.5배 이상·0.67배 이하만 불빛을 켠다
const METRIC_COLS = [['views', '조회'], ['saves', '저장'], ['shares', '공유'], ['follows', '팔로우']];
const H_STATUS = { open: ['열림', 'yellow'], supported: ['지지', 'green'], rejected: ['기각', 'red'], dropped: ['버림', ''] };
const H_AXIS = { topic: '주제', content: '내용', format: '형식', hook: '후킹', external: '바깥 사정' };
const H_STRENGTH = { weak: '근거 약함', ok: '근거 보통' };
let dayFilter = null;
function median(xs) {
  const v = xs.filter((x) => typeof x === 'number' && Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const m = v.length >> 1;
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}
// 한 묶음(같은 플랫폼·같은 daysAfter)의 지표별 배수. 값이 없거나(null) 기준선이 0이면 배수도 없다
function ratios(group) {
  const basis = (s, k) => (k === 'views' ? s.views : s[k] == null || !s.views ? null : s[k] / s.views);
  const base = Object.fromEntries(METRIC_COLS.map(([k]) => [k, median(group.map((s) => basis(s, k)))]));
  return new Map(group.map((s) => [s, Object.fromEntries(METRIC_COLS.map(([k]) => { const b = basis(s, k); return [k, b == null || !base[k] ? null : b / base[k]]; }))]));
}
function cell(value, ratio) {
  if (value == null) return h('td', { class: 'mv none' }, '못 봄');
  const hi = ratio != null && ratio >= 1.5, lo = ratio != null && ratio <= 0.67;
  return h('td', { class: 'mv' }, h('span', null, value.toLocaleString('ko-KR')),
    ratio == null ? null : h('small', { class: hi || lo ? 'hit' : null }, hi || lo ? h('span', { class: `dot ${hi ? 'green' : 'red'}`, 'aria-hidden': 'true' }) : null, `×${ratio.toFixed(ratio >= 10 ? 0 : 1)}`));
}
function metricsTable(snaps) {
  const days = [...new Set(snaps.map((s) => s.daysAfter))].sort((a, b) => a - b);
  if (!days.includes(dayFilter)) dayFilter = days.includes(7) ? 7 : days.at(-1); // D+7 이 대표값이다
  const pick = (d) => { dayFilter = d; renderReview(); };
  const chips = days.length > 1 ? h('div', { class: 'chips', role: 'group', 'aria-label': '게시 뒤 날 수' }, days.map((d) => chip(d, `D+${d}`, snaps.filter((s) => s.daysAfter === d).length, d === dayFilter, pick))) : null;
  const group = (p) => snaps.filter((s) => s.platform === p && s.daysAfter === dayFilter);
  const ig = group('instagram'), yt = group('youtube');
  const igR = ratios(ig), ytR = ratios(yt);
  const ids = [...new Set([...ig, ...yt].map((s) => s.episode))].sort();
  const title = (id) => state.episodes.find((e) => e.id === id)?.title || id;
  // 편 칸에는 번호 대신 그 편이 설명한 키워드(episodes.json 의 keyword). 없으면 번호
  const name = (id) => state.episodes.find((e) => e.id === id)?.keyword || `${id.slice(0, 2)}편`;
  const rows = ids.map((id) => {
    const a = ig.find((s) => s.episode === id), y = yt.find((s) => s.episode === id);
    return h('tr', null, h('th', { scope: 'row', title: title(id) }, name(id)),
      ...METRIC_COLS.map(([k]) => (a ? cell(a[k], igR.get(a)[k]) : h('td', { class: 'mv none' }, '-'))),
      y ? cell(y.views, ytR.get(y).views) : h('td', { class: 'mv none ref' }, '-'));
  });
  return h('div', { class: 'sec' }, h('h2', { class: 'label sec-h' }, `편별 지표 · D+${dayFilter}`), chips,
    h('div', { class: 'tbl' }, h('table', { class: 'metrics' },
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, '편'), ...METRIC_COLS.map(([, n]) => h('th', { scope: 'col' }, n)), h('th', { scope: 'col', class: 'ref' }, '유튜브'))),
      h('tbody', null, rows))),
    h('p', { class: 'sub' }, '인스타그램 · 배수는 같은 날 중앙값 대비(저장·공유·팔로우는 조회 대비 비율). 유튜브는 조회만'));
}
function hypothesisCard(x) {
  const [st, light] = H_STATUS[x.status] || [x.status, ''];
  const tests = (x.tests || []).map((t) => state.episodes.find((e) => e.id === t)?.title || state.topics.find((e) => e.id === t)?.title || t);
  const busyNow = busy.get(x.id);
  return h('article', { class: 'tcard' },
    h('div', { class: 'tcard-m' },
      h('p', { class: 'st' }, h('span', { class: `dot ${light}`, 'aria-hidden': 'true' }), [st, H_AXIS[x.axis] || x.axis, H_STRENGTH[x.strength] || x.strength].filter(Boolean).join(' · ')),
      h('p', { class: 'tcard-x' }, x.claim),
      h('dl', { class: 'info' }, pair('판정 기준', x.predicts), pair('시험 편', tests.join('\n')), pair('판정', x.verdict)),
      h('p', { class: 'sub' }, x.id)),
    x.status === 'open' ? h('div', { class: 'btns' }, h('button', { type: 'button', class: 'bb md x2 press', disabled: !!busyNow, onclick: () => pickHypothesis(x) }, busyNow ? '보내는 중…' : '이 가설로 다음 편')) : null);
}
// 시험할 가설 고르기: 새 API 가 아니라 회고 글을 보내는 지름길이다(보낼 글을 시트에서 먼저 보여 준다)
function pickHypothesis(x) {
  const text = `가설 ${x.id}(「${x.claim}」)를 시험할 다음 편으로 가자`;
  confirmSheet('이 가설로 다음 편을 만들까요?', `Claude에게 이렇게 보냅니다: ${text}`, '보내기', async () => {
    busy.set(x.id, 'pick'); renderReview();
    const ok = await request(text, 'review');
    busy.delete(x.id); renderReview();
    if (ok) { toast('Claude에게 보냈습니다. 답은 회고 「대화」에 옵니다.'); reviewTalk(); }
  });
}
// 회고 안의 하위 탭: 한 번에 한 묶음만 보여 준다. 고른 탭은 기억한다
const REVIEW_TABS = [['home', '한눈에'], ['metrics', '지표'], ['hyp', '가설'], ['reports', '보고서'], ['talk', '대화']];
let reviewTab = REVIEW_TABS.some(([k]) => k === localStorage.getItem('reviewTab')) ? localStorage.getItem('reviewTab') : 'home';
function pickReviewTab(k) {
  if (k === 'talk') { if (reviewTab !== 'talk') reviewTalk(); return; } // 대화는 맨 아래(최신)부터. 다시 눌러도 그대로
  reviewTab = k; localStorage.setItem('reviewTab', k); $('v-review').scrollTop = 0; renderReview(); }
// 회고에 글을 보낸 뒤: 대화 탭으로 가서 맨 아래를 본다
function reviewTalk() { reviewTab = 'talk'; localStorage.setItem('reviewTab', 'talk'); renderReview(); toEnd('review'); }

// ---- 대화 글: 문장 나누기·주소. DOM 을 쓰지 않는다(web.test.mjs 가 이 묶음만 꺼내 검사한다) ----
// 줄바꿈 없이 이어 쓴 글을 문장마다 끊는다. 괄호·「」 안, 숫자 뒤 점(1. 목록), 뒤에 빈칸이 없는 점(1.06배·script.md·주소)에서는 끊지 않는다. 글자는 빈칸만 빼고 그대로다
function sentences(text) {
  const out = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if ('(「『[“‘'.includes(c)) depth++;
    else if (')」』]”’'.includes(c)) depth = Math.max(0, depth - 1);
    else if (!depth && '.?!'.includes(c) && /\s/.test(text[i + 1] || '') && !/\d/.test(text[i - 1] || '')) { out.push(text.slice(from, i + 1).trim()); from = i + 1; }
  }
  if (text.slice(from).trim()) out.push(text.slice(from).trim());
  return out;
}
// 주소는 빈칸·괄호·따옴표·한글 앞에서 끝난다(「…/abc에서」의 조사가 딸려 가지 않게). 끝의 문장부호는 떼어 낸다
const URL_RE = /https?:\/\/[^\s<>()[\]{}「」『』"'`\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]+/;
const splitUrl = (s) => { const m = /[.,;:!?…·]+$/.exec(s); return m ? [s.slice(0, m.index), m[0]] : [s, '']; };
// 보이는 글은 짧게(www·https 빼고 36자까지), 누르면 전체 주소로 간다
function shortUrl(u) {
  try { const x = new URL(u); const s = x.host.replace(/^www\./, '') + x.pathname.replace(/\/$/, '') + x.search; return s.length > 36 ? s.slice(0, 35) + '…' : s; } catch { return u; }
}
// ---- 대화 글 끝 ----
// 에이전트 답: 마크다운으로 그리되 줄바꿈은 그대로 둔다. 줄바꿈이 하나도 없는 옛 글은 문장마다 문단으로 나눈다
const replyBody = (t) => md(t.includes('\n') ? t : sentences(t).join('\n\n'), true);

// ---- 보고서 마크다운: 에이전트가 쓰는 만큼만(제목·문단·목록·표·인용·코드·굵게·링크·주소). innerHTML 없이 노드로 만든다 ----
const MD_SPLIT = new RegExp(`(\`[^\`]+\`|\\*\\*[^*]+\\*\\*|\\[[^\\]]+\\]\\([^)\\s]+\\)|${URL_RE.source})`);
function mdInline(text) {
  return text.split(MD_SPLIT).filter(Boolean).flatMap((t) => {
    if (t.startsWith('`') && t.endsWith('`') && t.length > 1) return h('code', null, t.slice(1, -1));
    if (t.startsWith('**') && t.endsWith('**') && t.length > 4) return h('strong', null, mdInline(t.slice(2, -2)));
    const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(t);
    if (m) return /^https?:\/\//.test(m[2]) ? h('a', { href: m[2], target: '_blank', rel: 'noopener' }, m[1]) : m[1];
    if (/^https?:\/\//.test(t)) { const [u, tail] = splitUrl(t); return [h('a', { href: u, target: '_blank', rel: 'noopener', title: u }, shortUrl(u)), tail]; }
    return t;
  });
}
const MD_LI = /^(\s*)([-*]|\d+\.)\s+(.*)$/;
const mdCells = (l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
function mdList(lines, i, ind) {
  const first = MD_LI.exec(lines[i]);
  const ordered = /\d/.test(first[2]);
  const list = h(ordered ? 'ol' : 'ul', ordered ? { start: parseInt(first[2], 10) } : null);
  let li = null;
  while (i < lines.length) {
    const m = MD_LI.exec(lines[i]);
    if (!m) {
      if (li && /^\s+\S/.test(lines[i])) { li.append(' ', ...mdInline(lines[i].trim())); i++; continue; } // 목록 안에서 이어지는 줄
      break;
    }
    const d = m[1].length;
    if (d < ind) break;
    if (d > ind && li) { const [sub, j] = mdList(lines, i, d); li.append(sub); i = j; continue; }
    li = h('li', null, mdInline(m[3])); list.append(li); i++;
  }
  return [list, i];
}
// br: 문단 안의 줄바꿈을 살린다(대화). 보고서는 이어 붙인다
function md(text, br) {
  const lines = String(text || '').replace(/\r/g, '').split('\n');
  const out = [];
  const isTable = (j) => lines[j]?.trim().startsWith('|') && /^\s*\|?\s*:?-{3,}/.test(lines[j + 1] || '');
  const starts = (j) => /^(#{1,6}\s|```|>|\s*([-*]|\d+\.)\s|-{3,}\s*$)/.test(lines[j]) || isTable(j);
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    let m;
    if (!l.trim()) { i++; continue; }
    if (l.startsWith('```')) {
      const buf = [];
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) buf.push(lines[i]);
      out.push(h('pre', null, buf.join('\n'))); i++; continue;
    }
    if ((m = /^(#{1,6})\s+(.*)$/.exec(l))) { out.push(h(`h${Math.min(m[1].length + 2, 6)}`, null, mdInline(m[2]))); i++; continue; }
    if (/^-{3,}\s*$/.test(l)) { out.push(h('hr')); i++; continue; }
    if (isTable(i)) {
      const head = mdCells(l);
      const body = [];
      for (i += 2; i < lines.length && lines[i].trim().startsWith('|'); i++) body.push(mdCells(lines[i]));
      out.push(h('div', { class: 'tbl' }, h('table', { class: 'md-t' },
        h('thead', null, h('tr', null, head.map((c) => h('th', { scope: 'col' }, mdInline(c))))),
        h('tbody', null, body.map((r) => h('tr', null, r.map((c) => h('td', null, mdInline(c)))))))));
      continue;
    }
    if (MD_LI.test(l)) { const [list, j] = mdList(lines, i, MD_LI.exec(l)[1].length); out.push(list); i = j; continue; }
    if (l.startsWith('>')) {
      const buf = [];
      for (; i < lines.length && lines[i].startsWith('>'); i++) buf.push(lines[i].replace(/^>\s?/, ''));
      out.push(h('blockquote', null, md(buf.join('\n')))); continue;
    }
    const buf = [l.trim()];
    for (i++; i < lines.length && lines[i].trim() && !starts(i); i++) buf.push(lines[i].trim());
    out.push(h('p', null, br ? buf.map((x, k) => [k ? h('br') : null, mdInline(x)]) : mdInline(buf.join(' '))));
  }
  return out;
}

// ---- 회고 「한눈에」: 사용자의 대시보드. 핵심 수치 → 중요 가설 → 튄 지표 → 다음 수집 → 최근 보고서 ----
const addDays = (d, n) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const pct = (x) => (x == null ? '-' : `${(x * 100).toFixed(x < 0.01 ? 2 : 1)}%`);
const kw = (id) => state.episodes.find((e) => e.id === id)?.keyword || `${id.slice(0, 2)}편`;
const METRIC_KO = { views: '조회', saves: '저장률', shares: '공유율', follows: '팔로우율', 'saves/views': '저장률', 'shares/views': '공유율', 'follows/views': '팔로우율' };
// 편마다 가장 늦게 잰 스냅샷(플랫폼별)
function latestSnaps(snaps, platform) {
  const by = new Map();
  for (const s of snaps) if (s.platform === platform) { const o = by.get(s.episode); if (!o || s.daysAfter > o.daysAfter || (s.daysAfter === o.daysAfter && String(s.checkedAt) > String(o.checkedAt))) by.set(s.episode, s); }
  return [...by.values()];
}
function overview(r) {
  const ig = latestSnaps(r.snapshots, 'instagram'), yt = latestSnaps(r.snapshots, 'youtube');
  const sum = (xs, k) => xs.reduce((a, s) => a + (s[k] || 0), 0);
  const counted = ig.filter((s) => s.views != null); // 조회가 빈 편(반올림만 보인 편)은 비율에서 뺀다
  const views = sum(counted, 'views');
  const posted = state.episodes.filter((e) => e.status === 'posted');
  const tile = (label, value, sub) => h('div', { class: 'kpi' }, h('p', { class: 'kpi-l' }, label), h('p', { class: 'kpi-v' }, value), sub ? h('p', { class: 'kpi-s' }, sub) : null);
  const kpis = h('div', { class: 'kpis' },
    tile('게시한 편', `${posted.length}편`, `수치 있는 편 ${ig.length}`),
    tile('인스타 조회', views.toLocaleString('ko-KR'), `유튜브 ${sum(yt, 'views').toLocaleString('ko-KR')}`),
    tile('저장률', pct(views ? sum(counted, 'saves') / views : null), `저장 ${sum(ig, 'saves').toLocaleString('ko-KR')}`),
    tile('팔로우', `+${sum(ig, 'follows').toLocaleString('ko-KR')}`, `조회 1천당 ${views ? ((sum(counted, 'follows') / views) * 1000).toFixed(1) : '-'}`));
  // 중요 가설: 열린 것만, 근거 편과 판정 날을 붙여 짧게
  const open = r.hypotheses.filter((x) => x.status === 'open');
  const hypCard = (x) => {
    const due = /\d{4}-\d{2}-\d{2}/.exec(x.predicts || '')?.[0];
    const ev = (x.evidence || []).slice(0, 4).map((e) => {
      const ratio = e.baseline ? e.value / e.baseline : null;
      const v = e.metric === 'views' ? Number(e.value).toLocaleString('ko-KR') : pct(e.value);
      return h('span', { class: `ev ${ratio == null ? '' : ratio >= 1.5 ? 'up' : ratio <= 0.67 ? 'down' : ''}` }, `${kw(e.episode)} ${METRIC_KO[e.metric] || e.metric} ${v}`, ratio == null ? null : h('b', null, ` ×${ratio.toFixed(1)}`));
    });
    return h('article', { class: 'hcard press press-soft', role: 'button', tabindex: '0', onclick: () => pickReviewTab('hyp'), onkeydown: (ev) => ev.key === 'Enter' && pickReviewTab('hyp') },
      h('p', { class: 'st' }, h('span', { class: 'dot yellow', 'aria-hidden': 'true' }), [H_AXIS[x.axis] || x.axis, H_STRENGTH[x.strength] || x.strength].filter(Boolean).join(' · '), due ? h('span', { class: 'due' }, `판정 ${due.slice(5).replace('-', '/')}`) : null),
      h('p', { class: 'hcard-x' }, x.claim),
      ev.length ? h('div', { class: 'evs' }, ev) : null);
  };
  // 튄 지표: 편마다 마지막 스냅샷을 같은 D+N 묶음의 중앙값과 견준 배수 중 1.5배 이상·0.67배 이하
  const hits = [];
  for (const d of new Set(ig.map((s) => s.daysAfter))) {
    const grp = r.snapshots.filter((s) => s.platform === 'instagram' && s.daysAfter === d);
    const rr = ratios(grp);
    for (const s of ig.filter((x) => x.daysAfter === d)) for (const [k] of METRIC_COLS) {
      const x = rr.get(s)?.[k];
      if (x != null && (x >= 1.5 || x <= 0.67)) hits.push({ id: s.episode, k, x, d });
    }
  }
  hits.sort((a, b) => Math.abs(Math.log(b.x)) - Math.abs(Math.log(a.x)));
  const hitRow = (x) => h('li', null, h('span', { class: `dot ${x.x >= 1.5 ? 'green' : 'red'}`, 'aria-hidden': 'true' }), h('b', null, kw(x.id)), h('span', null, METRIC_KO[x.k]), h('span', { class: 'sub' }, `D+${x.d}`), h('strong', null, `×${x.x.toFixed(1)}`));
  // 다음 수집: D+7 이 아직 없는 편의 D+7 날짜
  const has7 = new Set(r.snapshots.filter((s) => s.platform === 'instagram' && s.daysAfter >= 6).map((s) => s.episode));
  const nexts = new Map();
  for (const e of posted) if (e.postedAt && !has7.has(e.id)) { const d = addDays(e.postedAt, 7); nexts.set(d, [...(nexts.get(d) || []), e.keyword || e.id.slice(0, 2)]); }
  const upcoming = [...nexts].sort(([a], [b]) => a.localeCompare(b)).slice(0, 3);
  // 최근 보고서: 첫 문단만
  const rep0 = r.reports[0];
  const lead = rep0 ? String(rep0.text).split('\n').find((l) => l.trim() && !/^[#|>`-]/.test(l.trim())) : null;
  const sec = (title, n, body, more) => h('div', { class: 'sec dsec' }, h('div', { class: 'dsec-h' }, h('h2', { class: 'label sec-h' }, title, n == null ? null : h('span', null, n)), more ? h('button', { type: 'button', class: 'more press', onclick: () => pickReviewTab(more) }, '전체 보기', icon(ICON.right, 'ic chev')) : null), body);
  return [
    sec('지금까지', null, kpis),
    open.length ? sec('중요 가설', open.length, h('div', { class: 'hcards' }, open.map(hypCard)), 'hyp') : null,
    hits.length ? sec('튄 지표', hits.length, h('ol', { class: 'hits' }, hits.slice(0, 5).map(hitRow)), 'metrics') : null,
    upcoming.length ? sec('다음 수집', null, h('ul', { class: 'nexts' }, upcoming.map(([d, ks]) => h('li', null, h('b', null, `${d.slice(5).replace('-', '/')} D+7`), h('span', null, ks.join(' · ')))))) : null,
    rep0 ? sec('최근 보고서', null, h('button', { type: 'button', class: 'rep0 press press-soft', onclick: () => pickReviewTab('reports') }, h('b', null, rep0.date), lead ? h('span', null, mdInline(lead.replace(/^\s*\d+\.\s*/, ''))) : null)) : null,
  ].filter(Boolean).flatMap((s, i) => (i ? [h('div', { class: 'sec-line' }), s] : [s]));
}

function renderReview() {
  const r = state.review || { snapshots: [], hypotheses: [], reports: [] };
  const box = $('review');
  const scr = $('v-review');
  const atEnd = scr.scrollHeight - scr.scrollTop - scr.clientHeight < 80;
  const open = new Set([...box.querySelectorAll('details[open]')].map((d) => d.dataset.date)); // 다시 그려도 펼친 보고서는 그대로
  const first = !box.querySelector('.reports');
  const hs = [...r.hypotheses].sort((a, b) => (a.status === 'open' ? 0 : 1) - (b.status === 'open' ? 0 : 1) || String(b.addedAt).localeCompare(String(a.addedAt)));
  const talk = talkList(box, state.history.filter((x) => ['request', 'reply'].includes(x.kind) && isReview(x)).reverse().map((x) => [x.at, talkItem(x)]));
  const count = { talk: talk.filter((li) => !li.classList.contains('day')).length };
  const tabs = h('div', { class: 'rtabs' }, h('div', { class: 'seg', role: 'group', 'aria-label': '회고 묶음' },
    REVIEW_TABS.map(([k, n]) => chip(k, n, count[k] || null, k === reviewTab, pickReviewTab))));
  let pane;
  if (reviewTab === 'home') pane = r.snapshots.length || r.hypotheses.length ? h('div', null, overview(r)) : empty('아직 회고가 없습니다.');
  else if (reviewTab === 'metrics') pane = r.snapshots.length ? metricsTable(r.snapshots) : empty('아직 모은 수치가 없습니다.');
  else if (reviewTab === 'hyp') pane = hs.length ? h('div', { class: 'sec' }, h('p', { class: 'sub rlead' }, '열린 가설이 위에 옵니다. 고르면 그 가설을 시험할 다음 편을 Claude에게 부탁합니다.'), h('div', { class: 'cards flat' }, hs.map(hypothesisCard))) : empty('아직 세운 가설이 없습니다.');
  else if (reviewTab === 'reports') pane = r.reports.length ? h('div', { class: 'sec' }, h('div', { class: 'reports' }, r.reports.map((p, i) => h('details', { 'data-date': p.date, open: (first ? i === 0 : open.has(p.date)) || null },
    h('summary', { class: 'press press-soft' }, p.date, icon(ICON.right, 'ic chev')), h('div', { class: 'report md' }, md(p.text)))))) : empty('아직 회고 보고서가 없습니다.');
  else pane = talk.length ? h('div', { class: 'sec' }, h('ol', { class: 'talk' }, talk)) : empty('아래 칸에 회고에 대해 물어보세요.');
  box.replaceChildren(tabs, pane);
  if (reviewTab === 'talk' && atEnd && talk.length) scr.scrollTop = scr.scrollHeight;
}

// ---- 동작 ----
// 되돌릴 수 없는 일(승인·게시 승인)은 무슨 일이 생기는지 적어 한 번 묻고, 글이 필요한 일은 글을 받고, 되돌릴 수 있는 일은 바로 하고 「되돌리기」를 준다
function decisions(kind, item) {
  if (kind === 'episode') {
    if (item.status === 'drafted') return [['revise', '고쳐 줘', 'gray'], ['approve', '기획 승인', 'x2']];
    if (item.status === 'rendered') return [['revise', '고쳐 줘', 'gray'], ['approve', '영상 승인', 'x2']];
    if (item.status === 'ready' && item.postAt) return item.postFiredAt === item.postAt ? [] : [['unschedule', '예약 취소', 'gray'], ['schedule', '시각 바꾸기', 'gray']];
    if (item.status === 'ready') return [['revise', '다시 편집', 'gray'], ...(item.postApprovedAt ? [] : [['schedule', '예약', 'gray'], ['allow-post', '게시 승인', 'x2'], ['pilot', '파일럿으로 올렸어요', 'gray wide']])];
    if (item.status === 'pilot') return item.pilotReleasedAt ? [] : [['pilot-release', '파일럿 해제했어요', 'x2']];
  } else {
    if (item.status === 'candidate') return [['drop', '안 만들기', 'gray danger'], ['make', '이 주제로 만들기', 'x2']];
    if (item.status === 'dropped') return [['restore', '후보로 되살리기', 'x2']];
  }
  return [];
}
const busy = new Map(); // 보내는 중인 것: id → 동작. 그동안 그 편·주제의 버튼을 잠근다
const decisionButtons = (kind, item, size = '') => decisions(kind, item).map(([action, text, cls]) =>
  h('button', { type: 'button', class: `bb press ${cls} ${size}`, disabled: busy.has(item.id), onclick: () => decide(kind, item, action) }, busy.get(item.id) === action ? '보내는 중…' : text));
function decide(kind, item, action) {
  const go = (note) => act(kind, item, action, note);
  const name = `「${item.title}」`;
  if (action === 'approve') return item.status === 'drafted'
    ? confirmSheet('기획을 승인할까요?', `${name} 편집 대기로 넘어갑니다.`, '기획 승인', go)
    : confirmSheet('영상을 승인할까요?', `${name} 업로드 대기로 넘어갑니다. 게시는 따로 승인합니다.`, '영상 승인', go);
  if (action === 'allow-post') return confirmSheet('게시를 승인할까요?', `${name} 인스타그램·유튜브에 올라갑니다. 올린 영상은 바꿀 수 없습니다.`, '게시 승인', go);
  if (action === 'schedule') return scheduleSheet(name, (at) => act(kind, item, action, undefined, { at }), item);
  if (action === 'pilot') return confirmSheet('파일럿으로 올렸나요?', `${name} 인스타그램 앱으로 파일럿 릴스를 올렸다고 적습니다. 예약과 게시 승인은 지웁니다. 해제하면 「파일럿 해제했어요」를 눌러 주세요.`, '파일럿으로 올렸어요', go);
  if (action === 'pilot-release') return confirmSheet('파일럿을 해제했나요?', `${name} 모두에게 공유했다고 Claude에게 알립니다. Claude가 주소를 확인해 게시됨으로 바꾸고 유튜브·네이버 클립에 올립니다.`, '해제했어요', go);
  if (action === 'unschedule') return confirmSheet('예약을 취소할까요?', `${name} ${when(item.postAt)} 예약과 게시 승인을 지웁니다.`, '예약 취소', go, '닫기');
  if (action === 'make') {
    const text = `주제 ${name}(${item.id})를 다음 영상으로 올려 기획해 줘`;
    return confirmSheet('이 주제로 만들까요?', `Claude에게 이렇게 보냅니다: ${text}`, '보내기', async () => {
      busy.set(item.id, action); render();
      const ok = await request(text);
      busy.delete(item.id); render();
      if (ok) toast('Claude에게 보냈습니다. 답은 「대화」에 옵니다.');
    });
  }
  if (NOTE_TITLE[action]) return noteSheet(NOTE_TITLE[action], `${action}:${item.id}`, go, NOTE_HINT[action]);
  return go();
}
const DONE = { 'allow-post': '게시를 승인했습니다.', schedule: '게시를 예약했습니다.', unschedule: '예약을 취소했습니다.', pilot: '파일럿 중으로 적었습니다.', 'pilot-release': '해제했다고 알렸습니다. Claude가 확인합니다.', revise: '고쳐 달라고 보냈습니다.', note: '메모를 남겼습니다.', drop: '후보에서 뺐습니다.', restore: '후보로 되살렸습니다.' };
async function act(kind, item, action, note, more = {}) {
  if (busy.has(item.id)) return false;
  busy.set(item.id, action); render();
  let ok = true;
  try {
    const r = await api(`${kind === 'episode' ? 'episodes' : 'topics'}/${item.id}/${action}`, { from: item.status, note, ...(action === 'approve' ? { video: item.video?.at ?? null } : {}), ...more });
    const msg = action === 'approve' ? (r.from === 'drafted' ? '기획을 승인했습니다.' : '영상을 승인했습니다.') : DONE[action] || '보냈습니다.';
    // 주제를 뺀 것은 바로 되돌릴 수 있다
    if (action === 'drop') toast(msg, '되돌리기', () => act(kind, { ...item, status: r.to }, 'restore'));
    else toast(msg);
  } catch (err) {
    ok = false;
    toast(err.status === 409 ? '그사이 상태가 바뀌었습니다. 다시 확인해 주세요.' : err.message);
  }
  busy.delete(item.id);
  await load(true);
  render();
  return ok;
}
// 댓글 「확인」은 바로 치우고 5초 동안 되돌릴 수 있다. 서버에는 그 뒤에(앱을 내리면 바로) 보낸다
const seenSoon = new Map(); // key → 미뤄 둔 타이머
function sendSeen(key) {
  clearTimeout(seenSoon.get(key));
  seenSoon.set(key, 0);
  return api('comments/seen', { key }).then(() => load(true), (err) => toast(err.message)).finally(() => { seenSoon.delete(key); render(); });
}
function flushSeen() { for (const [key, timer] of seenSoon) if (timer) sendSeen(key); }
function seeComment(c) {
  seenSoon.set(c.key, setTimeout(() => sendSeen(c.key), 5000));
  render();
  toast('댓글을 확인했습니다.', '되돌리기', () => { if (!seenSoon.get(c.key)) return; clearTimeout(seenSoon.get(c.key)); seenSoon.delete(c.key); render(); });
}
function fileChip(key, text) {
  return h('button', { type: 'button', class: 'chip press', onclick: async () => {
    const w = window.open('', '_blank'); // 팝업 막기를 피하려고 누르는 순간 창부터 연다
    try { const url = await fileUrl(key); if (w) { w.opener = null; w.location.replace(url); } else location.href = url; }
    catch (err) { if (w) w.close(); toast(err.message); }
  } }, text, icon(ICON.out, 'ic sm'));
}

// ---- 자세히 보기 ----
let full = false; // 영상을 원본으로 보는 중인가(편을 열 때마다 축소본부터)
function openDetail(kind, id) {
  if (!(kind === 'episode' ? state.episodes : state.topics).some((x) => x.id === id)) return;
  $('detail').closing?.(); // 닫히는 중이면 먼저 끝낸다(다 닫힐 때 치우는 것이 새로 연 내용을 지우지 않게)
  openId = { kind, id };
  full = false;
  sessionStorage.setItem('open', JSON.stringify(openId));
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
  $('d-status').replaceChildren(dot(item.status), kind === 'episode' ? epLabel(item) : label(item.status));
  const body = [h('div', { class: 'd-head' }, h('h2', { class: 'd-title', id: 'd-title' }, item.title), h('p', { class: 'sub' }, kind === 'episode' ? id : item.addedAt || ''))];
  if (kind === 'episode') {
    const files = item.files || [];
    const pick = (end) => files.find((f) => f.includes('/web/') && f.endsWith(end)); // 웹용 축소본. 없으면(아직 안 만든 편) 원본을 쓴다
    const orig = files.find((f) => f === `out/${id}.mp4`);
    const small = pick('.mp4');
    const mp4 = (full && orig) || small || orig;
    const cover = pick('.cover.jpg') || files.find((f) => f.endsWith('.cover.png'));
    const at = item.video?.at || '';
    // 다시 그릴 때(20초마다 새로 읽는다) 보던 영상은 그대로 둔다. 영상이 새로 올라왔으면 열어 둔 채로도 새것으로 바꾼다
    const old = $('d-body').querySelector('.media video, .media img');
    const key = mp4 ? `${mp4}@${at}` : cover;
    let player = old?.dataset.key === key ? old : null;
    if (!player && mp4) {
      const was = old?.tagName === 'VIDEO' ? old : null;
      player = h('video', { controls: true, playsinline: true, autoplay: was && !was.paused, preload: 'metadata', 'aria-label': `${item.title} 영상`, 'data-key': key, 'data-at': at });
      const v = player;
      let tries = 0;
      const put = (t) => fileUrl(mp4).then((u) => { v.src = u; if (t) v.currentTime = t; }).catch((e) => toast(e.message));
      // 서명 주소는 시한이 있어 오래 멈췄다 다시 틀면 끊긴다. 새 주소를 받아 보던 자리부터 잇는다
      v.addEventListener('error', () => { if (tries++ < 2) put(v.currentTime); else toast('영상을 불러오지 못했습니다.'); });
      v.addEventListener('playing', () => { tries = 0; });
      put(was?.currentTime || 0);
      if (cover) fileUrl(cover).then((u) => { v.poster = u; }).catch(() => {});
      if (was && was.dataset.at !== at) toast('새로 올라온 영상으로 바꿨습니다.');
    } else if (!player && cover) {
      player = h('img', { alt: `${item.title} 커버`, 'data-key': cover });
      fileUrl(cover).then((u) => { player.src = u; }).catch(() => {});
    }
    const chips = files.filter((f) => f !== orig && !f.includes('/web/')).map((f) => fileChip(f, FILE_LABEL[Object.keys(FILE_LABEL).find((k) => f.endsWith(k))] || f));
    if (orig && small) chips.unshift(h('button', { type: 'button', class: 'chip press', onclick: () => { full = !full; renderDetail(); } }, full ? '가벼운 영상으로 보기' : `영상 원본으로 보기${item.video ? ` · ${Math.round(item.video.size / 1e6)}MB` : ''}`));
    if (player || chips.length) body.push(h('div', { class: 'media' }, player, at ? h('p', { class: 'sub' }, `${when(at)}에 올린 영상${full ? ' · 원본' : ''}`) : null, chips.length ? h('div', { class: 'chips' }, chips) : null));
    const info = [...pair('설명', item.explains), ...pair('주일에 할 일', item.action), ...pair('근거 레슨', lessons(item)),
      ...pair('게시 승인', item.postApprovedAt), ...pair('게시 예약', item.postAt && when(item.postAt)), ...pair('파일럿', item.pilotAt && `${item.pilotAt} 올림${item.pilotReleasedAt ? ` · ${item.pilotReleasedAt} 해제` : ''}`), ...pair('게시일', item.postedAt),
      ...pair('인스타그램', item.instagramUrl, true), ...pair('유튜브', item.youtubeUrl, true), ...pair('메모', item.notes)];
    if (info.length) body.push(...section(null, h('dl', { class: 'info' }, info)));
  } else {
    const info = [...pair('왜 이 주제', item.why), ...pair('주일에 할 일', item.action), ...pair('근거 레슨', lessons(item)), ...pair('올린 영상', item.episode), ...pair('메모', item.notes)];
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
closed($('detail'), () => { openId = null; sessionStorage.removeItem('open'); $('d-body').replaceChildren(); }); // 영상도 치운다

// 시트는 머리(손잡이·제목)를 잡고 아래로 끌어 닫을 수 있다
{
  const sh = $('sheet').firstElementChild;
  let from = null;
  const move = (d, rest) => { sh.style.transition = rest ? 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none'; sh.style.transform = d ? `translateY(${d}px)` : ''; };
  $('sheet-grab').addEventListener('touchstart', (e) => { from = { y: e.touches[0].clientY, d: 0 }; }, { passive: true });
  $('sheet-grab').addEventListener('touchmove', (e) => { if (from) { from.d = Math.max(0, e.touches[0].clientY - from.y); move(from.d); } }, { passive: true });
  const end = () => { if (!from) return; const d = from.d; from = null; if (d > 80) back(); else move(0, true); };
  $('sheet-grab').addEventListener('touchend', end);
  $('sheet-grab').addEventListener('touchcancel', end);
  closed($('sheet'), () => { sh.style.transition = ''; sh.style.transform = ''; });
}

// 홈 화면에 추가 안내: 휴대폰 브라우저 탭으로 열었을 때 한 번만. 막지 않는다
let installEvent = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; });
function installHint() {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone || localStorage.getItem('installHint') || !matchMedia('(pointer: coarse)').matches || stack.length) return;
  localStorage.setItem('installHint', '1');
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  const why = '주소창 없이 앱처럼 열립니다.';
  if (installEvent) confirmSheet('홈 화면에 추가할까요?', why, '추가', () => installEvent.prompt(), '나중에');
  else confirmSheet('홈 화면에 추가해 두세요', `${why} ${ios ? '공유 버튼을 누르고 「홈 화면에 추가」를 고르세요.' : '브라우저 메뉴에서 「홈 화면에 추가」를 고르세요.'}`, null, null, '브라우저에서 계속');
}

// ---- 시작 ----
show(view);
load();
// 서비스 워커(sw.js): 앱 껍데기만 캐시한다. /studio-api/ 는 건드리지 않는다
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
