// 상황판 웹앱을 로컬에서 눌러 보는 서버: node video/studio/dev.mjs → http://localhost:4331
// 실서버·DynamoDB 에 닿지 않는다. API 는 진짜 처리기(api/index.mjs)를 메모리 DB 로 돌리고, 데이터는 작업본(video/episodes.json·topics.json)에서 읽는다.
// 모든 화면을 볼 수 있게 몇 편의 상태를 바꾸고 댓글·대화를 지어 넣는다(메모리에서만. 서버를 끄면 사라진다).
// 비밀번호는 아래 PASSWORD(로컬 전용). 응답에 실서버와 같은 CSP 를 붙여 인라인 스크립트·스타일을 여기서 먼저 잡는다
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { scryptSync } from 'node:crypto';
import { resolve, extname } from 'node:path';
import { createHandler, FILE_KEY } from './api/index.mjs';

const PORT = 4331;
const PASSWORD = 'local-dev-only';
const ROOT = resolve(import.meta.dirname, '../..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.mp4': 'video/mp4' };
const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'";
// 배포(deploy.sh)가 다른 곳에서 가져와 넣는 파일
const ALIAS = { '/icon.svg': 'public/favicon.svg', '/mue.svg': 'video/shared/character/mue-base.svg', '/fonts/PretendardVariable.woff2': 'node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2', '/version.txt': 'video/studio/web/app.js' };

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
  const files = [`episodes/${e.id}/script.md`, `episodes/${e.id}/storyboard.html`, ...['mp4', 'cover.png', 'cover.grid.png', 'caption.txt'].map((x) => `out/${e.id}.${x}`)].filter((f) => existsSync(resolve(ROOT, 'video', f)));
  db.put({ pk: 'studio#episode', sk: e.id, data: e, files });
}
for (const t of json('topics.json').topics) db.put({ pk: 'studio#topic', sk: t.id, data: t });
const ago = (min) => new Date(Date.now() - min * 60e3).toISOString();
const hist = (min, o) => db.put({ pk: 'studio#history', sk: `${ago(min)}#${min}`, at: ago(min), id: 'board', from: null, to: null, note: null, ...o });
hist(50, { kind: 'request', action: 'request', by: 'web', note: '다음 편 주제 후보 세 개만 골라 줘' });
hist(48, { kind: 'reply', action: 'reply', by: 'agent', re: `${ago(50)}#50`, state: 'done', note: '후보 셋을 골랐습니다.\n1. 모니터 스피커 각도\n2. 무선 마이크 끊김\n3. 리버브 양' });
hist(6, { kind: 'request', action: 'request', by: 'web', note: '06편 자막 크기 좀 봐 줘' }); // 답이 없는 명령: 「아직 받지 않음」을 본다
hist(30, { kind: 'episode', id: eps.at(-1).id, action: 'agent', by: 'agent', from: 'scripted', to: 'editing' });
db.put({ pk: 'studio#comment', sk: 'instagram#demo1', episode: eps[0].id, platform: 'instagram', author: 'sound_kim', text: '저희 교회도 딱 이 문제였어요. 다음 편도 기다릴게요!', at: ago(120), foundAt: ago(90) });

const salt = Buffer.from('local-dev-salt-0');
const hash = ['scrypt', 16384, 8, 1, salt.toString('base64'), scryptSync(PASSWORD, salt, 32, { N: 16384, r: 8, p: 1 }).toString('base64')].join('$');
const handler = createHandler({ db, getPasswordHash: async () => hash, env: {} });

function send(res, file) {
  if (!existsSync(file)) { res.writeHead(404).end('not found'); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache', 'content-security-policy': CSP });
  res.end(readFileSync(file));
}
createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname.startsWith('/studio-api/')) {
    // 파일은 S3 서명 주소 대신 이 서버가 video/ 에서 바로 내준다
    if (url.pathname === '/studio-api/file' && FILE_KEY.test(url.searchParams.get('key') || '')) {
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ url: '/local-file/' + url.searchParams.get('key') }));
      return;
    }
    let body = '';
    for await (const chunk of req) body += chunk;
    const { origin, ...headers } = req.headers; // 실서버는 reels.changyeon.dev 에서 온 요청만 받는다
    const r = await handler({ rawPath: url.pathname, requestContext: { http: { method: req.method, sourceIp: '127.0.0.1' } }, headers, queryStringParameters: Object.fromEntries(url.searchParams), body });
    res.writeHead(r.statusCode, { ...r.headers, ...(r.cookies ? { 'set-cookie': r.cookies } : {}) }).end(r.body);
    return;
  }
  if (url.pathname.startsWith('/local-file/')) { const key = url.pathname.slice(12); return FILE_KEY.test(key) ? send(res, resolve(ROOT, 'video', key)) : void res.writeHead(400).end(); }
  const path = url.pathname === '/' ? '/index.html' : url.pathname;
  send(res, ALIAS[path] ? resolve(ROOT, ALIAS[path]) : resolve(ROOT, 'video/studio/web', '.' + path));
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}  비밀번호: ${PASSWORD}`));
