// 상황판 웹앱을 로컬에서 눌러 보는 서버: node video/studio/dev.mjs → http://localhost:4331
// node video/studio/dev.mjs --review 면 회고 탭에 시험용 수치·가설·보고서를 넣는다. 실서버·DynamoDB 에 닿지 않는다. API 는 진짜 처리기(api/index.mjs)를 메모리 DB 로 돌리고, 데이터는 작업본(video/episodes.json·topics.json)에서 읽는다.
// 모든 화면을 볼 수 있게 몇 편의 상태를 바꾸고 댓글·대화를 지어 넣는다(메모리에서만. 서버를 끄면 사라진다).
// 비밀번호는 아래 PASSWORD(로컬 전용). 응답에 실서버와 같은 CSP 를 붙여 인라인 스크립트·스타일을 여기서 먼저 잡는다
import { createServer } from 'node:http';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { scryptSync } from 'node:crypto';
import { resolve, extname } from 'node:path';
import { createHandler, FILE_KEY } from './api/index.mjs';
import { localPath } from '../tools/board.mjs';

const PORT = 4331;
const PASSWORD = 'local-dev-only';
const ROOT = resolve(import.meta.dirname, '../..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.mp4': 'video/mp4' };
const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'";
// 배포(deploy.sh)가 다른 곳에서 가져와 넣는 파일
const ALIAS = { '/mue.svg': 'video/shared/character/mue-base.svg', '/fonts/PretendardVariable.woff2': 'node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2', '/version.txt': 'video/studio/web/app.js' };

// ---- 메모리 DB(api/studio.test.mjs 의 가짜 db 와 같은 모양) ----
const m = new Map();
const k = (pk, sk) => pk + '|' + sk;
const db = {
  get: async (pk, sk) => structuredClone(m.get(k(pk, sk)) ?? null),
  put: async (i) => void m.set(k(i.pk, i.sk), structuredClone(i)),
  del: async (pk, sk) => void m.delete(k(pk, sk)),
  query: async (pk, { desc, limit } = {}) => {
    const r = [...m.values()].filter((i) => i.pk === pk).sort((a, b) => a.sk.localeCompare(b.sk));
    if (desc) r.reverse();
    return structuredClone(limit ? r.slice(0, limit) : r);
  },
  bump: async (pk, sk, ttl) => { const i = m.get(k(pk, sk)) ?? { pk, sk, n: 0 }; i.n++; i.expires_at = ttl; m.set(k(pk, sk), i); return i.n; },
  change: async ({ pk, sk, expect, set, history }) => {
    const i = m.get(k(pk, sk));
    if (!i || i.data.status !== expect) throw Object.assign(new Error('x'), { name: 'TransactionCanceledException' });
    Object.assign(i.data, set);
    m.set(k(history.pk, history.sk), structuredClone(history));
  },
};
const json = (f) => JSON.parse(readFileSync(resolve(ROOT, 'video', f), 'utf8'));
const DEMO = ['rendered', 'ready', 'drafted', 'editing']; // 뒤에서부터 네 편에 차례로 입힌다
const eps = json('episodes.json').episodes;
eps.slice(-DEMO.length).forEach((e, i) => { e.status = DEMO[i]; });
for (const e of eps) {
  const files = [`episodes/${e.id}/script.md`, `episodes/${e.id}/storyboard.html`, ...['mp4', 'cover.png', 'cover.grid.png', 'caption.txt'].map((x) => `out/${e.id}.${x}`)].filter((f) => existsSync(resolve(ROOT, localPath(f))));
  const web = resolve(ROOT, 'video/out', e.id, 'web'); // 웹용 축소본은 board.mjs push 가 만든다
  if (existsSync(web)) files.push(...readdirSync(web).map((f) => `out/${e.id}/web/${f}`).filter((f) => FILE_KEY.test(f)));
  const mp4 = `out/${e.id}.mp4`;
  const st = files.includes(mp4) && statSync(resolve(ROOT, localPath(mp4)));
  db.put({ pk: 'studio#episode', sk: e.id, data: e, files, sums: st ? { [mp4]: { at: st.mtime.toISOString(), size: st.size } } : {} });
}
for (const t of json('topics.json').topics) db.put({ pk: 'studio#topic', sk: t.id, data: t });
const ago = (min) => new Date(Date.now() - min * 60e3).toISOString();
const hist = (min, o) => db.put({ pk: 'studio#history', sk: `${ago(min)}#${min}`, at: ago(min), id: 'board', from: null, to: null, note: null, ...o });
hist(50, { kind: 'request', action: 'request', by: 'web', note: '다음 편 주제 후보 세 개만 골라 줘' });
hist(48, { kind: 'reply', action: 'reply', by: 'agent', re: `${ago(50)}#50`, state: 'done', note: '후보 셋을 골랐습니다.\n1. 모니터 스피커 각도\n2. 무선 마이크 끊김\n3. 리버브 양' });
hist(6, { kind: 'request', action: 'request', by: 'web', note: '06편 자막 크기 좀 봐 줘' }); // 답이 없는 명령: 「아직 받지 않음」을 본다
hist(30, { kind: 'episode', id: eps.at(-1).id, action: 'agent', by: 'agent', from: 'scripted', to: 'editing' });
// 대화 화면 시험: 어제 날짜, 줄바꿈 없이 이어 쓴 옛 답(주소·괄호·소수점·파일 이름), 줄바꿈·목록이 있는 새 답, 사이에 낀 상태 이동
hist(1800, { kind: 'request', action: 'request', by: 'web', note: '21편 올려 줘\n캡션은 그대로 두고' });
hist(1790, { kind: 'reply', action: 'reply', by: 'agent', re: `${ago(1800)}#1800`, state: 'done', note: '21편을 올렸습니다. 인스타그램 https://www.instagram.com/reel/Dg_fNTzhuDO/ · 유튜브 https://www.youtube.com/shorts/Glw7cuYwNOs · 네이버 클립도 등록했습니다(주소는 상황판 21편). 휴대폰에서 소리와 커버를 한 번 봐 주세요.' });
for (const [i, e] of eps.slice(0, 4).entries()) hist(1700 - i, { kind: 'episode', id: e.id, action: i % 2 ? 'note' : 'agent', by: i % 2 ? 'web' : 'agent', from: 'editing', to: 'rendered' });
hist(40, { kind: 'reply', action: 'reply', by: 'agent', state: 'done', note: '19편 영상이 다 됐습니다(2분 25초). 퀴즈는 하나만 남겼습니다(채널을 지우면 A 지워진다 / B 같이 남는다). 정답은 영상·캡션·커버에 없습니다. 승인하신 기획에서 달라진 것: 첫 문장을 「기타를 믹서에 바로 꽂으면 안 될까요? 소리가 작아요.」로 바꾸고, 사실의 조건이 빠진 문장을 고쳤습니다. 음량은 1.06배로 맞췄고 script.md에 적었습니다. 「할 일」에서 승인하시면 됩니다.' });
hist(35, { kind: 'reply', action: 'reply', by: 'agent', state: 'done', note: '22편 검수를 마쳤습니다.\n\n- 나레이션: **고칠 것 없음**\n- 자막 두 곳을 줄였습니다(`cover.png`도 다시 뽑음)\n- 근거: https://sound.changyeon.dev/lessons/w2/gain-staging/\n\n승인은 「할 일」에서 하시면 됩니다.' });
// 성과 회고: 작업본(metrics.json·hypotheses.json·reviews/)을 board.mjs push 와 같은 항목으로 넣는다. --review 면 시험용 수치·가설·보고서를 지어 넣는다
const review = process.argv.includes('--review');
const posted = eps.filter((e) => e.status === 'posted');
const snap = (e, platform, d, v) => ({ episode: e.id, platform, checkedAt: e.postedAt, daysAfter: d, source: 'aside', views: v[0], reach: null, likes: null, comments: null, saves: v[1], shares: v[2], follows: v[3], avgWatchSec: null, retention3s: null, lengthSec: null });
const demoSnaps = posted.slice(0, 5).flatMap((e, i) => [
  snap(e, 'instagram', 7, [[1200, 30, 8, 3], [5400, 260, 90, 21], [900, null, 4, 1], [1500, 20, 6, null], [700, 4, 0, 0]][i]),
  snap(e, 'instagram', 1, [[400, 9, 2, 1], [1800, 70, 30, 8], [300, null, 1, 0], [500, 6, 2, null], [200, 1, 0, 0]][i]),
  ...(i < 3 ? [snap(e, 'youtube', 7, [[300, null, null, 1], [2200, null, null, 9], [150, null, null, 0]][i])] : []),
]);
const demoHyp = [
  { id: 'hands-on-control', status: 'open', addedAt: '2026-12-14', axis: 'format', claim: '손으로 조작부를 움직이는 장면이 저장을 끌어올린다', evidence: [], rivals: [], predicts: '조작 장면을 넣은 다음 편의 저장률이 기준선의 1.5배 이상이면 지지', tests: posted.slice(0, 1).map((e) => e.id), strength: 'weak', decidedAt: null, verdict: null },
  { id: 'trend-timing', status: 'rejected', addedAt: '2026-12-07', axis: 'external', claim: '주말 저녁에 올리면 조회가 는다', evidence: [], rivals: [], predicts: '같은 형식으로 토요일 저녁에 올린 편의 조회가 1.5배 이상', tests: [], strength: 'weak', decidedAt: '2026-12-14', verdict: '조회 0.9배로 차이가 없었다' },
];
db.put({ pk: 'studio#review', sk: 'metrics', data: review ? { snapshots: demoSnaps } : json('metrics.json') });
db.put({ pk: 'studio#review', sk: 'hypotheses', data: review ? { hypotheses: demoHyp } : json('hypotheses.json') });
const reviewsDir = resolve(ROOT, 'video/reviews');
if (existsSync(reviewsDir)) for (const f of readdirSync(reviewsDir).filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))) db.put({ pk: 'studio#report', sk: f.slice(0, 10), text: readFileSync(resolve(reviewsDir, f), 'utf8') });
if (review) {
  db.put({ pk: 'studio#report', sk: '2026-12-07', text: '# 주간 회고 2026-12-07\n\n지난주 편은 조회가 고르게 나왔다. 튄 지표 없음.' });
  db.put({ pk: 'studio#report', sk: '2026-12-14', text: '# 주간 회고 2026-12-14\n\n## 튄 것\n- 둘째 편 저장률이 기준선의 2.2배\n\n## 다음 편 제안\n1. hands-on-control: 조작 장면을 넣은 편' });
  const at = ago(20);
  db.put({ pk: 'studio#history', sk: `${at}#r`, at, kind: 'request', id: 'review', action: 'request', from: null, to: null, by: 'web', note: '저장이 왜 튀었는지 더 봐 줘' });
  hist(18, { kind: 'reply', action: 'reply', by: 'agent', re: `${at}#r`, state: 'done', note: '조작 장면이 있는 편이 저장이 높았습니다. 가설 hands-on-control로 적었습니다.' });
}
db.put({ pk: 'studio#comment', sk: 'instagram#demo1', episode: eps[0].id, platform: 'instagram', author: 'sound_kim', text: '저희 교회도 딱 이 문제였어요. 다음 편도 기다릴게요!', at: ago(120), foundAt: ago(90) });

const salt = Buffer.from('local-dev-salt-0');
const hash = ['scrypt', 16384, 8, 1, salt.toString('base64'), scryptSync(PASSWORD, salt, 32, { N: 16384, r: 8, p: 1 }).toString('base64')].join('$');
const handler = createHandler({ db, getPasswordHash: async () => hash, env: {}, signUrl: (key) => '/local-file/' + key }); // 파일은 S3 서명 주소 대신 이 서버가 video/ 에서 바로 내준다

function send(res, file, range) {
  if (!existsSync(file)) { res.writeHead(404).end('not found'); return; }
  const body = readFileSync(file);
  const head = { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache', 'content-security-policy': CSP, 'accept-ranges': 'bytes' };
  const m = /^bytes=(\d+)-(\d*)$/.exec(range || ''); // Safari 는 구간 요청이 되어야 영상을 튼다
  if (!m) { res.writeHead(200, head).end(body); return; }
  const end = Math.min(m[2] ? +m[2] : Infinity, body.length - 1);
  res.writeHead(206, { ...head, 'content-range': `bytes ${m[1]}-${end}/${body.length}` }).end(body.subarray(+m[1], end + 1));
}
createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname.startsWith('/studio-api/')) {
    let body = '';
    for await (const chunk of req) body += chunk;
    const { origin, ...headers } = req.headers; // 실서버는 reels.changyeon.dev 에서 온 요청만 받는다
    const r = await handler({ rawPath: url.pathname, requestContext: { http: { method: req.method, sourceIp: '127.0.0.1' } }, headers, queryStringParameters: Object.fromEntries(url.searchParams), body });
    res.writeHead(r.statusCode, { ...r.headers, ...(r.cookies ? { 'set-cookie': r.cookies } : {}) }).end(r.isBase64Encoded ? Buffer.from(r.body, 'base64') : r.body);
    return;
  }
  if (url.pathname.startsWith('/local-file/')) { const key = url.pathname.slice(12); return FILE_KEY.test(key) ? send(res, resolve(ROOT, localPath(key)), req.headers.range) : void res.writeHead(400).end(); }
  const path = url.pathname === '/' ? '/index.html' : url.pathname;
  send(res, ALIAS[path] ? resolve(ROOT, ALIAS[path]) : resolve(ROOT, 'video/studio/web', '.' + path));
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}  비밀번호: ${PASSWORD}`));
