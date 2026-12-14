#!/usr/bin/env node
// 릴스 상황판 동기화: 작업본 JSON(video/episodes.json·topics.json) ↔ 웹 상황판 DB(course-live 의 studio#… 항목) · S3 파일.
// 웹(reels.changyeon.dev)에서 사용자가 승인·고쳐 달라·메모를 남기면 DB 가 먼저 바뀐다. 에이전트는 JSON 을 고치기 전에 pull, 고친 뒤 push 한다.
// 규칙은 video/CLAUDE.md 「상황판」. AWS 프로필 claude-admin(aws CLI)을 쓴다. 비밀번호는 쓰지 않는다.
//
//   node video/tools/board.mjs pull     DB → JSON. 웹에서 바뀐 것을 받는다(내가 고치고 아직 안 올린 항목은 건드리지 않는다)
//   node video/tools/board.mjs push     JSON → DB, 편의 기획서·스토리보드·영상·커버·캡션 → S3, 성과 회고(metrics.json·hypotheses.json·reviews/*.md) → DB(웹 「회고」 탭). 끝나면 pull 한다
//   node video/tools/board.mjs status   DB 의 편·주제 상태와 최근 이력(웹에서 남긴 메모 포함)
//   node video/tools/board.mjs comments <파일|->   읽어 온 댓글 목록(JSON 배열)에서 처음 보는 것만 DB 에 올린다. 웹의 「새 댓글」 칸에 뜬다
//   node video/tools/board.mjs remove <episode|topic> <id>   작업본에서 이미 뺀 항목을 DB 에서도 지운다(rev 가 그대로일 때만)
//   node video/tools/board.mjs watch [초]   웹에서 사용자가 새로 남긴 것(승인·고쳐 달라·메모·자유 명령)이 생길 때까지 기다렸다가 출력하고 끝난다.
//       기본 60초마다 DB 를 본다(토큰을 쓰지 않는다). 어디까지 봤는지는 .board-sync.json 의 watchSince 에 남아, 다시 켜도 놓친 것을 받는다.
//       여러 세션이 같이 띄워도 된다: 이력 항목에 claimedAt 을 먼저 쓴(조건부 쓰기) 세션 하나만 그 요청을 받는다
//       예약 게시(웹에서 정한 postAt)의 시각이 된 편도 알린다(「<편> post-due」). 그 편에 postFiredAt 을 먼저 쓴 세션 하나만 받는다
//   node video/tools/board.mjs say "<답>" [--re <명령 sk>] [--done] [--review]   웹 「대화」에 에이전트의 답을 남긴다(--done 이면 그 명령을 끝남으로 표시).
//       회고 글(watch 가 「회고 명령」이라고 알린 것)에 --re 로 답하면 「회고」 탭에도 뜬다. 명령 없이 회고 탭에 남길 때는 --review
//       [{ "episode": "04-gain-before-fader", "platform": "instagram"|"youtube", "id": "<댓글 id>", "author": "…", "text": "…", "at": "<ISO 시각 또는 null>" }]
//
// 겹침 막기: 항목마다 rev(바뀔 때마다 +1)가 있고, 마지막 pull 때의 rev 와 내용 해시를 video/.board-sync.json(Git 밖)에 둔다.
// push 는 DB 의 rev 가 그때와 같을 때만 쓴다. 그사이 웹에서 바뀌었으면 그 항목은 쓰지 않고 「pull 먼저」라고 알린다.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const AWS = ['--profile', 'claude-admin', '--region', 'ap-northeast-2', '--output', 'json'];
const TABLE = 'course-live';
const BUCKET = 'changyeon-sites-179686849380';
const PREFIX = 'studio/reels/';
const SNAP = join(ROOT, 'video/.board-sync.json');
const KINDS = {
  episode: { file: 'video/episodes.json', key: 'episodes', pk: 'studio#episode' },
  topic: { file: 'video/topics.json', key: 'topics', pk: 'studio#topic' },
};

// ---- JSON 작업본: 지금 파일과 같은 모양으로 쓴다(짧은 배열·평평한 객체는 한 줄) ----
const prim = (x) => x === null || typeof x !== 'object';
export function fmt(v, ind = '') {
  const n = ind + '  ';
  if (Array.isArray(v)) {
    if (!v.length) return '[]';
    if (v.every(prim)) return '[' + v.map((x) => JSON.stringify(x)).join(', ') + ']';
    const one = (x) => (x && !Array.isArray(x) && typeof x === 'object' && Object.values(x).every(prim)
      ? '{ ' + Object.entries(x).map(([a, b]) => JSON.stringify(a) + ': ' + JSON.stringify(b)).join(', ') + ' }'
      : fmt(x, n));
    return '[\n' + v.map((x) => n + one(x)).join(',\n') + '\n' + ind + ']';
  }
  if (v && typeof v === 'object') {
    const k = Object.keys(v);
    if (!k.length) return '{}';
    return '{\n' + k.map((x) => n + JSON.stringify(x) + ': ' + fmt(v[x], n)).join(',\n') + '\n' + ind + '}';
  }
  return JSON.stringify(v);
}
const readDoc = (kind) => JSON.parse(readFileSync(join(ROOT, KINDS[kind].file), 'utf8'));
const writeDoc = (kind, doc) => writeFileSync(join(ROOT, KINDS[kind].file), fmt(doc) + '\n');
// DynamoDB 는 객체의 칸 순서를 지키지 않는다. 해시는 칸 이름 순으로 재고, 받아 쓸 때는 정해 둔 순서(video/CLAUDE.md 「상황판」의 칸 표)로 되돌린다
const ORDER = {
  episode: ['id', 'status', 'updatedAt', 'title', 'keyword', 'explains', 'action', 'lessons', 'folder', 'postedAt', 'instagramUrl', 'youtubeUrl', 'naverClipUrl', 'replaces', 'hypothesis', 'notes'],
  topic: ['id', 'status', 'addedAt', 'title', 'why', 'action', 'lessons', 'references', 'episode', 'hypothesis', 'notes'],
  reference: ['url', 'platform', 'account', 'note', 'checkedAt'],
};
const ordered = (o, keys) => Object.fromEntries([...keys.filter((k) => k in o), ...Object.keys(o).filter((k) => !keys.includes(k))].map((k) => [k, o[k]]));
export const tidy = (kind, x) => {
  const o = ordered(x, ORDER[kind]);
  if (Array.isArray(o.references)) o.references = o.references.map((r) => (r && typeof r === 'object' ? ordered(r, ORDER.reference) : r));
  return o;
};
const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
const hash = (o) => createHash('sha256').update(JSON.stringify(sorted(o))).digest('hex').slice(0, 16);

// ---- DynamoDB 값 바꾸기(aws CLI 는 형식 붙은 JSON 을 쓴다) ----
export const marshal = (v) => {
  if (v === null || v === undefined) return { NULL: true };
  if (typeof v === 'string') return { S: v };
  if (typeof v === 'number') return { N: String(v) };
  if (typeof v === 'boolean') return { BOOL: v };
  if (Array.isArray(v)) return { L: v.map(marshal) };
  return { M: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, marshal(x)])) };
};
export const unmarshal = (a) => {
  const [t, v] = Object.entries(a)[0];
  if (t === 'NULL') return null;
  if (t === 'S' || t === 'BOOL') return v;
  if (t === 'N') return Number(v);
  if (t === 'L') return v.map(unmarshal);
  if (t === 'M') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, unmarshal(x)]));
  throw new Error('모르는 DynamoDB 형식: ' + t);
};
const aws = (args, { quiet = false } = {}) => {
  const out = execFileSync('aws', [...args, ...AWS], { encoding: 'utf8', stdio: ['ignore', 'pipe', quiet ? 'pipe' : 'inherit'], maxBuffer: 64 << 20 });
  return out.trim() ? JSON.parse(out) : {};
};
const query = (pk, extra = []) => (aws(['dynamodb', 'query', '--table-name', TABLE, '--key-condition-expression', 'pk = :p',
  '--expression-attribute-values', JSON.stringify({ ':p': { S: pk } }), ...extra]).Items || [])
  .map((i) => Object.fromEntries(Object.entries(i).map(([k, x]) => [k, unmarshal(x)])));
const dbItems = (kind) => new Map(query(KINDS[kind].pk).map((i) => [i.sk, i]));

const loadSnap = () => (existsSync(SNAP) ? JSON.parse(readFileSync(SNAP, 'utf8')) : { episode: {}, topic: {} });
const saveSnap = (s) => writeFileSync(SNAP, JSON.stringify(s, null, 2) + '\n');

// ---- pull ----
function pull() {
  const snap = loadSnap();
  const report = [];
  for (const kind of Object.keys(KINDS)) {
    const doc = readDoc(kind);
    const list = doc[KINDS[kind].key];
    const db = dbItems(kind);
    const local = new Map(list.map((x) => [x.id, x]));
    const next = [];
    const seen = new Set();
    const keep = (x) => { next.push(x); seen.add(x.id); };
    for (const x of list) {
      const s = snap[kind][x.id];
      const d = db.get(x.id);
      const edited = !s || hash(x) !== s.hash;
      if (!d) { keep(x); if (s) report.push(`! ${x.id}: DB에 없는데 작업본에는 있다(그대로 둠)`); continue; }
      if (edited && s && d.rev !== s.rev) { keep(x); report.push(`! ${x.id}: 작업본과 웹 양쪽에서 바뀌었다. 작업본을 그대로 뒀다. 웹 쪽(status ${d.data.status})을 보고 손으로 맞춘 뒤 push 하라`); continue; }
      if (edited && s) { keep(x); report.push(`· ${x.id}: 아직 push 하지 않은 고침이 있어 그대로 뒀다`); continue; }
      if (edited && !s && hash(x) !== hash(d.data)) { keep(x); report.push(`! ${x.id}: 처음 맞추는데 작업본과 DB가 다르다. 작업본을 그대로 뒀다(push 하면 DB가 바뀌지 않는다: pull 기록이 없음)`); continue; }
      if (hash(x) !== hash(d.data)) report.push(`↓ ${x.id}: 웹에서 바뀐 것을 받았다(status ${x.status} → ${d.data.status})`);
      keep(tidy(kind, d.data));
      snap[kind][x.id] = { rev: d.rev, hash: hash(d.data) };
    }
    for (const [id, d] of db) if (!seen.has(id) && !local.has(id)) { keep(tidy(kind, d.data)); snap[kind][id] = { rev: d.rev, hash: hash(d.data) }; report.push(`↓ ${id}: DB에만 있던 항목을 받았다`); }
    doc[KINDS[kind].key] = next;
    writeDoc(kind, doc);
  }
  saveSnap(snap);
  console.log(report.length ? report.join('\n') : '받을 것 없음: 작업본이 DB와 같다');
  return report.filter((r) => r.startsWith('!')).length;
}

// ---- push ----
const now = () => new Date().toISOString();
const rand = () => Math.random().toString(16).slice(2, 8);
function putHistory(kind, id, from, to, note) {
  const item = { pk: 'studio#history', sk: `${now()}#${rand()}`, at: now(), kind, id, action: 'agent', from, to, note, by: 'agent' };
  aws(['dynamodb', 'put-item', '--table-name', TABLE, '--item', JSON.stringify(marshal(item).M)]);
}

function push() {
  const snap = loadSnap();
  let conflicts = 0;
  for (const kind of Object.keys(KINDS)) {
    const db = dbItems(kind);
    for (const x of readDoc(kind)[KINDS[kind].key]) {
      const s = snap[kind][x.id];
      const d = db.get(x.id);
      if (s && hash(x) === s.hash) continue; // 고친 것 없음
      const rev = d ? d.rev : 0;
      if (d && (!s || s.rev !== d.rev)) {
        if (hash(x) === hash(d.data)) { snap[kind][x.id] = { rev: d.rev, hash: hash(x) }; continue; }
        conflicts++;
        console.log(`! ${x.id}: 마지막 pull 뒤에 웹에서 바뀌었다(rev ${s?.rev ?? '없음'} → ${d.rev}). 쓰지 않았다. pull 하고 다시 고친 뒤 push 하라`);
        continue;
      }
      const item = { pk: KINDS[kind].pk, sk: x.id, data: x, rev: rev + 1, ...(d?.files ? { files: d.files } : {}) };
      const cond = d ? ['--condition-expression', 'rev = :r', '--expression-attribute-values', JSON.stringify({ ':r': { N: String(rev) } })]
        : ['--condition-expression', 'attribute_not_exists(sk)'];
      try {
        aws(['dynamodb', 'put-item', '--table-name', TABLE, '--item', JSON.stringify(marshal(item).M), ...cond], { quiet: true });
      } catch (e) {
        conflicts++;
        console.log(`! ${x.id}: 쓰는 사이 웹에서 바뀌었다. pull 하라 (${String(e.stderr || e.message).trim().split('\n').pop()})`);
        continue;
      }
      const from = d?.data.status ?? null;
      if (from !== x.status) putHistory(kind, x.id, from, x.status, null);
      snap[kind][x.id] = { rev: rev + 1, hash: hash(x) };
      console.log(`↑ ${x.id}: ${d ? `올렸다(status ${from}${from !== x.status ? ` → ${x.status}` : ''})` : `새로 올렸다(status ${x.status})`}`);
    }
  }
  saveSnap(snap);
  pushFiles();
  pushReview();
  if (conflicts) { console.log(`\n겹친 항목 ${conflicts}개는 쓰지 않았다. 나머지는 올렸다.`); process.exitCode = 1; return; }
  console.log('');
  pull();
}

// 편 파일: 기획서·스토리보드(편 폴더), 영상·커버·캡션(video/out). 내용이 바뀐 것만 올리고(메타데이터 sha256 로 비교) 편 항목의 files 를 고친다
function pushFiles() {
  const db = new Map(query(KINDS.episode.pk, ['--consistent-read']).map((i) => [i.sk, i]));
  for (const ep of readDoc('episode').episodes) {
    const cands = [];
    // 게시한 편은 최종 영상과 커버만 둔다(2026-12-14 사용자 결정). 기획서·스토리보드는 Git에 있다
    const posted = ep.status === 'posted';
    if (ep.folder && !posted) for (const f of ['script.md', 'storyboard.html']) cands.push([join(ep.folder, f), `episodes/${ep.id}/${f}`]);
    for (const ext of posted ? ['mp4', 'cover.png', 'cover.grid.png'] : ['mp4', 'cover.png', 'cover.grid.png', 'caption.txt']) cands.push([`video/out/${ep.id}.${ext}`, `out/${ep.id}.${ext}`]);
    const files = [];
    for (const [local, key] of cands) {
      const path = join(ROOT, local);
      if (!existsSync(path)) continue;
      files.push(key);
      const sum = createHash('sha256').update(readFileSync(path)).digest('hex');
      let remote = null;
      try { remote = aws(['s3api', 'head-object', '--bucket', BUCKET, '--key', PREFIX + key], { quiet: true }).Metadata?.sha256; } catch { /* 아직 없음 */ }
      if (remote === sum) continue;
      execFileSync('aws', ['s3', 'cp', path, `s3://${BUCKET}/${PREFIX}${key}`, '--metadata', `sha256=${sum}`, '--only-show-errors', ...AWS.slice(0, 4)], { stdio: 'inherit' });
      console.log(`↑ 파일 ${key}`);
    }
    const d = db.get(ep.id);
    if (d && JSON.stringify(d.files || []) !== JSON.stringify(files)) {
      aws(['dynamodb', 'update-item', '--table-name', TABLE, '--key', JSON.stringify({ pk: { S: KINDS.episode.pk }, sk: { S: ep.id } }),
        '--update-expression', 'SET files = :f', '--expression-attribute-values', JSON.stringify({ ':f': marshal(files) })]);
    }
  }
}

// 성과 회고: metrics.json·hypotheses.json(통째로 studio#review 항목 하나씩)과 reviews/<날짜>.md(studio#report 날짜마다).
// 웹은 읽기만 하므로 겹침이 없다. 내용이 다른 것만 덮어쓴다. 작업본에서 지운 보고서는 DB 에 남는다(지우지 않는다)
export function pushReview() {
  const db = new Map([...query('studio#review'), ...query('studio#report')].map((i) => [i.pk + '|' + i.sk, i]));
  const items = ['metrics', 'hypotheses'].map((sk) => ({ pk: 'studio#review', sk, data: JSON.parse(readFileSync(join(ROOT, `video/${sk}.json`), 'utf8')) }));
  const dir = join(ROOT, 'video/reviews');
  if (existsSync(dir)) for (const f of readdirSync(dir).filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))) items.push({ pk: 'studio#report', sk: f.slice(0, 10), text: readFileSync(join(dir, f), 'utf8') });
  for (const item of items) {
    const d = db.get(item.pk + '|' + item.sk);
    if (d && hash(d.data ?? d.text) === hash(item.data ?? item.text)) continue;
    aws(['dynamodb', 'put-item', '--table-name', TABLE, '--item', JSON.stringify(marshal(item).M)]);
    console.log(`↑ 회고 ${item.sk}`);
  }
}

// ---- status ----
function status() {
  for (const kind of Object.keys(KINDS)) {
    console.log(kind === 'episode' ? '편' : '주제 후보');
    for (const [id, d] of dbItems(kind)) console.log(`  ${id.padEnd(28)} ${d.data.status.padEnd(10)} rev ${d.rev}${d.data.postApprovedAt ? `  게시 승인 ${d.data.postApprovedAt}` : ''}${d.data.postAt ? `  예약 ${d.data.postAt}` : ''}`);
  }
  console.log('최근 이력');
  for (const h of query('studio#history', ['--no-scan-index-forward', '--max-items', '15'])) {
    console.log(`  ${h.at.slice(0, 16)} ${h.by.padEnd(5)} ${h.id} ${h.action} ${h.from ?? '-'} → ${h.to ?? '-'}${h.note ? `  「${h.note}」` : ''}`);
  }
}

// ---- watch · say ----
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const recent = (n) => query('studio#history', ['--no-scan-index-forward', '--max-items', String(n)]);
export const freshFromWeb = (items, since) => items.filter((x) => x.by === 'web' && x.sk > since && !x.claimedAt).sort((a, b) => a.sk.localeCompare(b.sk));
// 감시를 여러 세션이 띄워도 한 요청은 한 세션만 받는다: 이력 항목에 claimedAt 을 먼저 쓴 쪽이 가져간다
export const claim = (sk) => {
  try {
    aws(['dynamodb', 'update-item', '--table-name', TABLE, '--key', JSON.stringify({ pk: { S: 'studio#history' }, sk: { S: sk } }),
      '--update-expression', 'SET claimedAt = :t', '--condition-expression', 'attribute_exists(pk) AND attribute_not_exists(claimedAt)',
      '--expression-attribute-values', JSON.stringify({ ':t': { S: now() } })], { quiet: true });
    return true;
  } catch (e) { if (String(e.stderr).includes('ConditionalCheckFailed')) return false; throw e; }
};
// 예약 시각이 된 편: ready 이고 postAt 이 지났고 아직 알리지 않은(postFiredAt 이 postAt 과 다른) 것
export const dueSchedules = (items, at) => items.filter((d) => d.data.status === 'ready' && d.data.postAt && d.data.postAt <= at && d.data.postFiredAt !== d.data.postAt);
const fire = (d) => {
  try {
    aws(['dynamodb', 'update-item', '--table-name', TABLE, '--key', JSON.stringify({ pk: { S: 'studio#episode' }, sk: { S: d.sk } }),
      '--update-expression', 'SET #d.postFiredAt = :at ADD rev :one',
      '--condition-expression', '#d.postAt = :at AND #d.#s = :ready AND (attribute_not_exists(#d.postFiredAt) OR #d.postFiredAt <> :at)',
      '--expression-attribute-names', JSON.stringify({ '#d': 'data', '#s': 'status' }),
      '--expression-attribute-values', JSON.stringify({ ':at': { S: d.data.postAt }, ':ready': { S: 'ready' }, ':one': { N: '1' } })], { quiet: true });
    return true;
  } catch (e) { if (String(e.stderr).includes('ConditionalCheckFailed')) return false; throw e; }
};
function watch(sec = 60) {
  let since = loadSnap().watchSince;
  if (!since) {
    since = recent(1)[0]?.sk || '';
    const s = loadSnap(); s.watchSince = since; saveSnap(s);
  }
  for (let wait = sec * 1000; ; ) {
    const fresh = [];
    const due = [];
    try {
      for (const x of freshFromWeb(recent(40), since)) if (claim(x.sk)) fresh.push(x);
      for (const d of dueSchedules([...dbItems('episode').values()], now())) if (fire(d)) due.push(d);
      wait = sec * 1000;
    }
    catch (e) {
      console.error(`DB를 읽지 못했다. ${Math.round(wait / 1000)}초 뒤 다시 본다: ${String(e.stderr || e.message).trim().split('\n').pop()}`);
      if (!fresh.length && !due.length) { sleep(wait); wait = Math.min(wait * 2, 900e3); continue; }
    }
    for (const d of due) console.log(`${now()}  ${d.sk} post-due  「예약 게시 시각이 됐다: ${d.data.postAt}」`);
    if (fresh.length || due.length) {
      for (const x of fresh) {
        const what = x.kind === 'request' ? (x.id === 'review' ? '회고 명령' : '명령') : `${x.id} ${x.action}${x.from !== x.to ? ` (${x.from} → ${x.to})` : ''}`;
        console.log(`${x.at}  ${what}${x.note ? `  「${x.note}」` : ''}  [sk ${x.sk}]`);
      }
      if (fresh.length) { const s = loadSnap(); s.watchSince = fresh[fresh.length - 1].sk; saveSnap(s); }
      return;
    }
    sleep(wait);
  }
}
function say(args) {
  const text = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--re').join(' ').trim();
  if (!text) { console.log('사용: node video/tools/board.mjs say "<답>" [--re <명령 sk>] [--done] [--review]'); process.exitCode = 2; return; }
  const i = args.indexOf('--re');
  const at = now();
  const item = { pk: 'studio#history', sk: `${at}#${rand()}`, at, kind: 'reply', id: args.includes('--review') ? 'review' : 'board', action: 'reply', from: null, to: null,
    note: text.slice(0, 2000), by: 'agent', re: i >= 0 ? args[i + 1] : null, state: args.includes('--done') ? 'done' : 'working' };
  aws(['dynamodb', 'put-item', '--table-name', TABLE, '--item', JSON.stringify(marshal(item).M)]);
  console.log(`남겼다: ${item.state === 'done' ? '끝남' : '하는 중'} 「${item.note.slice(0, 60)}」`);
}

// ---- comments ----
// 내 계정이 단 댓글·답글은 알리지 않는다
const OWN = new Set(['unmute_please_', 'unmute_please']);
export function commentItems(list, episodes, at = now()) {
  if (!Array.isArray(list)) throw new Error('댓글 목록은 JSON 배열이어야 한다');
  const ids = new Set(episodes.map((e) => e.id));
  const out = [];
  for (const c of list) {
    const author = String(c.author || '').trim().replace(/^@/, '');
    const text = String(c.text || '').trim();
    if (!ids.has(c.episode)) throw new Error(`없는 편: ${c.episode}`);
    if (!['instagram', 'youtube'].includes(c.platform)) throw new Error(`모르는 platform: ${c.platform}`);
    if (!author || !text) throw new Error(`작성자나 내용이 빈 댓글: ${JSON.stringify(c)}`);
    if (OWN.has(author)) continue;
    // id 를 못 읽었으면 작성자와 내용으로 만든다(같은 사람이 같은 글을 두 번 달면 한 번만 알린다)
    const id = String(c.id || '').replace(/[^A-Za-z0-9_.-]/g, '') || hash({ author, text });
    out.push({ pk: 'studio#comment', sk: `${c.platform}#${id}`, episode: c.episode, platform: c.platform, author, text: text.slice(0, 2000), at: c.at || null, foundAt: at });
  }
  return out;
}
function comments(file) {
  const raw = readFileSync(!file || file === '-' ? 0 : file, 'utf8');
  const items = commentItems(JSON.parse(raw), readDoc('episode').episodes);
  let fresh = 0;
  for (const item of items) {
    try {
      aws(['dynamodb', 'put-item', '--table-name', TABLE, '--item', JSON.stringify(marshal(item).M), '--condition-expression', 'attribute_not_exists(sk)'], { quiet: true });
    } catch (e) {
      if (String(e.stderr || '').includes('ConditionalCheckFailed')) continue; // 이미 아는 댓글
      throw e;
    }
    fresh++;
    console.log(`＋ ${item.episode} ${item.platform} ${item.author}: ${item.text.slice(0, 60)}`);
  }
  console.log(`새 댓글 ${fresh}개 (읽은 것 ${items.length}개, 내 계정 글은 뺐다)`);
}

// ---- remove: 작업본에서 이미 뺀 항목을 DB 에서도 지운다(push 는 지우지 않고, 그대로 두면 pull 이 되살린다) ----
function remove(kind, id) {
  if (!KINDS[kind] || !id) throw new Error('사용: remove <episode|topic> <id>');
  if (readDoc(kind)[KINDS[kind].key].some((x) => x.id === id)) throw new Error(`${id}: 작업본에 아직 있다. 작업본에서 먼저 뺀다`);
  const d = dbItems(kind).get(id);
  if (!d) { console.log(`${id}: DB에 없다`); return; }
  aws(['dynamodb', 'delete-item', '--table-name', TABLE, '--key', JSON.stringify({ pk: { S: KINDS[kind].pk }, sk: { S: id } }),
    '--condition-expression', 'rev = :r', '--expression-attribute-values', JSON.stringify({ ':r': { N: String(d.rev) } })]);
  putHistory(kind, id, d.data.status, null, '작업본에서 뺀 항목을 지웠다');
  const snap = loadSnap();
  delete snap[kind][id];
  saveSnap(snap);
  console.log(`× ${id}: DB에서 지웠다(status ${d.data.status})`);
}

const cmd = process.argv[2];
if (import.meta.url === `file://${process.argv[1]}`) {
  if (cmd === 'pull') process.exitCode = pull() ? 1 : 0;
  else if (cmd === 'push') push();
  else if (cmd === 'status') status();
  else if (cmd === 'comments') comments(process.argv[3]);
  else if (cmd === 'watch') watch(Number(process.argv[3]) || 60);
  else if (cmd === 'say') say(process.argv.slice(3));
  else if (cmd === 'remove') remove(process.argv[3], process.argv[4]);
  else { console.log('사용: node video/tools/board.mjs pull | push | status | comments <파일|-> | watch [초] | say "<답>" [--re <sk>] [--done] | remove <episode|topic> <id>'); process.exitCode = 2; }
}
