// 릴스 상황판 화면. API 는 /studio-api/*(video/studio/api/index.mjs). 글자는 모두 텍스트 노드로 넣는다(조사한 웹의 글이 데이터에 들어온다)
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
  { name: '기획', who: 'video-planner', statuses: ['drafted', 'planning', 'planned'], empty: '기획할 편이 없습니다.' },
  { name: '편집', who: 'video-editor', statuses: ['rendered', 'editing', 'scripted'], empty: '편집할 편이 없습니다.' },
  { name: '업로드', who: 'video-uploader', statuses: ['ready'], empty: '올릴 편이 없습니다.' },
  { name: '게시됨', who: '', statuses: ['posted'], empty: '아직 올린 편이 없습니다.' },
];
const MINE_TEXT = {
  drafted: '기획서와 스토리보드를 보고 승인하거나 고칠 점을 적어 주세요.',
  rendered: '영상과 커버를 보고 듣고 승인하거나 고칠 점을 적어 주세요.',
  ready: '올려도 되면 게시 승인을 누르세요. 업로더가 확인서를 거쳐 올립니다.',
};
const ACTION_LABEL = { approve: '승인', revise: '고쳐 달라', 'allow-post': '게시 승인', note: '메모', drop: '만들지 않음', restore: '후보로 되살림', agent: '에이전트가 고침' };
const FILE_LABEL = { 'script.md': '기획서', 'storyboard.html': '스토리보드', mp4: '영상', 'cover.png': '커버', 'cover.grid.png': '격자 미리보기', 'caption.txt': '캡션' };

const $ = (id) => document.getElementById(id);
let state = { episodes: [], topics: [], history: [] };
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
function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 3200); }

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

// ---- 읽기 ----
async function load(manual) {
  try {
    state = await api('board');
    lastRead = Date.now();
    $('alert').hidden = true;
    render();
    if (manual) toast('새로 읽었습니다.');
  } catch (err) {
    if ($('app').hidden) return;
    $('alert').textContent = err.message; $('alert').hidden = false;
  }
}
setInterval(() => { if (!document.hidden && !$('app').hidden && !$('detail').open) load(); }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('app').hidden && Date.now() - lastRead > 10000) load(); });

// ---- 그리기 ----
const byId = (a, b) => a.id.localeCompare(b.id);
function render() {
  const eps = [...state.episodes].sort(byId);
  const mine = eps.filter((e) => STATUS[e.status]?.mine);
  const moving = eps.filter((e) => ['planning', 'editing'].includes(e.status));
  const cands = state.topics.filter((t) => t.status === 'candidate');
  $('sync').textContent = `${new Date(lastRead).toLocaleTimeString('ko-KR')}에 읽음 · 30초마다 다시 읽습니다`;
  $('tally').replaceChildren(
    h('li', null, dot('drafted'), '내 차례 ', h('b', null, mine.length)),
    h('li', null, dot('editing'), '진행 중 ', h('b', null, moving.length)),
    h('li', null, dot('posted'), '게시됨 ', h('b', null, eps.filter((e) => e.status === 'posted').length)),
    h('li', null, dot('candidate'), '주제 후보 ', h('b', null, cands.length)),
  );

  $('mine').replaceChildren(...(mine.length ? mine.map(taskCard) : [h('p', { class: 'none' }, '지금 승인할 것이 없습니다. 에이전트가 일하는 중이거나 쉬는 중입니다.')]));

  $('stages').replaceChildren(...STAGES.map((s) => {
    const list = s.statuses.flatMap((st) => eps.filter((e) => e.status === st));
    if (s.name === '게시됨') list.sort((a, b) => String(b.postedAt).localeCompare(String(a.postedAt)));
    return h('div', { class: 'stage' },
      h('h3', null, s.name, h('small', null, s.who)),
      h('div', { class: 'cards' }, list.length ? list.map(epCard) : h('p', { class: 'empty' }, s.empty)));
  }));

  const sortTopics = (a, b) => String(b.addedAt).localeCompare(String(a.addedAt)) || byId(a, b);
  $('topics').replaceChildren(...(cands.length ? cands.sort(sortTopics).map(topicCard) : [h('p', { class: 'none' }, '주제 후보가 없습니다.')]));
  const dropped = state.topics.filter((t) => t.status !== 'candidate').sort(sortTopics);
  $('dropped-wrap').hidden = !dropped.length;
  $('dropped-sum').textContent = `만들지 않았거나 편으로 올린 주제 ${dropped.length}개`;
  $('dropped').replaceChildren(...dropped.map(topicCard));

  $('history').replaceChildren(...(state.history.length ? state.history.slice(0, 20).map(histItem) : [h('li', null, h('span', null, '아직 기록이 없습니다.'))]));
  if (openId && $('detail').open) openDetail(openId.kind, openId.id);
}

function taskCard(e) {
  const acts = [];
  const files = e.files || [];
  if (e.status === 'drafted') {
    if (files.includes(`episodes/${e.id}/script.md`)) acts.push(fileBtn(`episodes/${e.id}/script.md`, '기획서'));
    if (files.includes(`episodes/${e.id}/storyboard.html`)) acts.push(fileBtn(`episodes/${e.id}/storyboard.html`, '스토리보드'));
  }
  if (e.status === 'rendered' || e.status === 'ready') acts.push(h('button', { type: 'button', class: 'btn small', onclick: () => openDetail('episode', e.id) }, '영상 보기'));
  acts.push(h('button', { type: 'button', class: 'btn small ghost', onclick: () => openDetail('episode', e.id) }, '자세히'));
  const main = [];
  if (e.status === 'ready' && e.postApprovedAt) main.push(h('p', { class: 'ok' }, `게시 승인함(${e.postApprovedAt}). 업로더 차례입니다.`));
  else main.push(...decisionButtons('episode', e));
  return h('article', { class: 'task' },
    h('p', { class: 'label' }, dot(e.status), label(e.status), h('span', { class: 'id' }, e.id)),
    h('h3', null, e.title),
    h('p', { class: 'what' }, MINE_TEXT[e.status]),
    h('div', { class: 'acts' }, acts),
    h('div', { class: 'acts' }, main));
}

function epCard(e) {
  return h('button', { type: 'button', class: `card${STATUS[e.status]?.mine ? ' mine' : ''}`, onclick: () => openDetail('episode', e.id) },
    h('span', { class: 'st' }, dot(e.status), label(e.status)),
    h('span', { class: 't' }, e.title),
    h('span', { class: 'id' }, e.id),
    h('span', { class: 'meta' }, e.status === 'posted' ? `게시 ${e.postedAt || '-'}` : `바꾼 날 ${e.updatedAt || '-'}`));
}
function topicCard(t) {
  return h('button', { type: 'button', class: 'card', onclick: () => openDetail('topic', t.id) },
    h('span', { class: 'st' }, dot(t.status), label(t.status), h('span', { class: 'id' }, t.addedAt || '')),
    h('span', { class: 't' }, t.title),
    h('span', { class: 'meta' }, `레퍼런스 ${(t.references || []).length} · ${(t.lessons || []).join(', ') || '근거 레슨 없음'}`));
}
function histItem(x) {
  const who = x.by === 'web' ? '나' : '에이전트';
  const moved = x.from !== x.to ? ` (${label(x.from ?? '-')} → ${label(x.to)})` : '';
  return h('li', null,
    h('time', { datetime: x.at }, fmtTime(x.at)),
    h('span', null, h('span', { class: 'who' }, who), ` · ${x.id} · ${ACTION_LABEL[x.action] || x.action}${moved}`),
    x.note ? h('span', { class: 'note' }, x.note) : null);
}

// ---- 동작 ----
function decisionButtons(kind, item) {
  const out = [];
  const go = (action, text, cls, needsNote) => h('button', { type: 'button', class: `btn ${cls}`, onclick: () => (needsNote ? openDetail(kind, item.id, action) : act(kind, item, action)) }, text);
  if (kind === 'episode') {
    if (item.status === 'drafted') out.push(go('approve', '기획 승인', 'dark grow'), go('revise', '고쳐 달라', 'warn', true));
    if (item.status === 'rendered') out.push(go('approve', '영상 승인', 'dark grow'), go('revise', '고쳐 달라', 'warn', true));
    if (item.status === 'ready' && !item.postApprovedAt) out.push(go('allow-post', '게시 승인', 'dark grow'), go('revise', '다시 편집', 'warn', true));
  } else {
    if (item.status === 'candidate') out.push(go('drop', '만들지 않음', 'warn', true));
    if (item.status === 'dropped') out.push(go('restore', '후보로 되살리기', ''));
  }
  return out;
}
const CONFIRM = { approve: (i) => `「${i.title}」을(를) 승인합니다. ${label(i.status)} → ${label(i.status === 'drafted' ? 'scripted' : 'ready')}`, 'allow-post': (i) => `「${i.title}」 게시를 승인합니다. 업로더가 확인서를 거쳐 인스타그램·유튜브에 올립니다.` };
async function act(kind, item, action, note, btn) {
  if (CONFIRM[action] && !confirm(CONFIRM[action](item))) return;
  if (btn) btn.disabled = true;
  try {
    const r = await api(`${kind === 'episode' ? 'episodes' : 'topics'}/${item.id}/${action}`, { from: item.status, note });
    if ($('d-note')) $('d-note').value = '';
    toast(r.from !== r.to ? `${label(r.from)} → ${label(r.to)}` : `${ACTION_LABEL[action]}을(를) 남겼습니다.`);
    await load();
  } catch (err) { toast(err.message); await load(); }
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
  const reopening = openId && openId.kind === kind && openId.id === id && $('detail').open && !focusAction;
  openId = { kind, id };
  $('d-status').replaceChildren(dot(item.status), label(item.status), h('span', { class: 'id' }, id));
  $('d-title').textContent = item.title;
  const body = [];

  // 결정
  const panel = h('div', { class: 'panel' }, h('h3', null, '남기기'));
  const ta = h('textarea', { id: 'd-note', placeholder: kind === 'episode' ? '고칠 점이나 메모(에이전트가 읽습니다)' : '만들지 않는 까닭이나 메모', maxlength: '2000', 'aria-label': '메모' });
  const row = h('div', { class: 'row' });
  const btn = (action, text, cls, needsNote) => h('button', { type: 'button', class: `btn ${cls}`, onclick: (ev) => {
    const note = ta.value.trim();
    if (needsNote && !note) { ta.focus(); toast('메모를 적어 주세요.'); return; }
    act(kind, item, action, note || undefined, ev.currentTarget);
  } }, text);
  if (kind === 'episode') {
    if (item.status === 'drafted') row.append(btn('approve', '기획 승인', 'dark'), btn('revise', '고쳐 달라(메모 필수)', 'warn', true));
    if (item.status === 'rendered') row.append(btn('approve', '영상 승인', 'dark'), btn('revise', '고쳐 달라(메모 필수)', 'warn', true));
    if (item.status === 'ready') { if (!item.postApprovedAt) row.append(btn('allow-post', '게시 승인', 'dark')); row.append(btn('revise', '다시 편집(메모 필수)', 'warn', true)); }
  } else {
    if (item.status === 'candidate') row.append(btn('drop', '만들지 않음(메모 필수)', 'warn', true));
    if (item.status === 'dropped') row.append(btn('restore', '후보로 되살리기', ''));
  }
  row.append(btn('note', '메모만 남기기', '', true));
  panel.append(ta, row, h('p', { class: 'hint' }, '승인 말고 다른 상태 이동(기획 중·편집 중·게시됨)은 에이전트가 합니다.'));

  if (kind === 'episode') {
    const files = item.files || [];
    const media = h('div', { class: 'media' });
    const mp4 = files.find((f) => f.endsWith('.mp4'));
    const cover = files.find((f) => f.endsWith('.cover.png'));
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
    const btns = files.filter((f) => f !== mp4).map((f) => fileBtn(f, FILE_LABEL[Object.keys(FILE_LABEL).find((k) => f.endsWith(k))] || f));
    media.append(h('div', { class: 'row' }, btns.length ? btns : h('span', { class: 'empty' }, '올린 파일이 없습니다(에이전트가 push 하면 생깁니다).')));
    body.push(h('div', null, h('h3', null, '파일'), media));
    if (row.children.length) body.push(panel);
    body.push(h('div', null, h('h3', null, '내용'), h('dl', null,
      ...pair('설명', item.explains), ...pair('주일에 할 일', item.action), ...pair('근거 레슨', (item.lessons || []).join('\n')),
      ...pair('바꾼 날', item.updatedAt), ...pair('게시 승인', item.postApprovedAt), ...pair('게시일', item.postedAt),
      ...pair('인스타그램', item.instagramUrl, true), ...pair('유튜브', item.youtubeUrl, true), ...pair('다시 만든 편', item.replaces), ...pair('메모', item.notes))));
  } else {
    body.push(panel);
    body.push(h('div', null, h('h3', null, '내용'), h('dl', null,
      ...pair('왜 이 주제', item.why), ...pair('주일에 할 일', item.action), ...pair('근거 레슨', (item.lessons || []).join('\n')),
      ...pair('추가한 날', item.addedAt), ...pair('올린 편', item.episode), ...pair('메모', item.notes))));
    if ((item.references || []).length) body.push(h('div', null, h('h3', null, '레퍼런스'), h('ol', { class: 'refs' }, item.references.map((r) =>
      h('li', null, /^https:\/\//.test(r.url) ? h('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer' }, `${r.platform || ''} ${r.account || ''}`.trim() || r.url) : r.url, r.note ? ` — ${r.note}` : '')))));
  }
  const mine = state.history.filter((x) => x.id === id);
  if (mine.length) body.push(h('div', null, h('h3', null, '기록'), h('ol', { class: 'hist small' }, mine.map(histItem))));

  const keep = reopening ? $('d-note')?.value : '';
  $('d-body').replaceChildren(...body);
  if (keep) ta.value = keep;
  if (!$('detail').open) $('detail').showModal();
  if (focusAction) ta.focus();
}
function pair(k, v, link) {
  if (v == null || v === '') return [];
  return [h('dt', null, k), h('dd', null, link && /^https:\/\//.test(v) ? h('a', { href: v, target: '_blank', rel: 'noopener noreferrer' }, v) : String(v))];
}
$('d-close').addEventListener('click', () => $('detail').close());
$('detail').addEventListener('close', () => { openId = null; });
$('detail').addEventListener('click', (e) => { if (e.target === $('detail')) $('detail').close(); });

// ---- 시작 ----
api('session').then(() => { $('app').hidden = false; load(); })
  .catch((err) => { if ($('login').hidden) { showLogin(); $('login-err').textContent = `서버에 닿지 않습니다: ${err.message}`; } });
