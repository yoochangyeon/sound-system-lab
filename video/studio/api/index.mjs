// 릴스 상황판 API(Lambda studio-api, 경로 /studio-api/*). 인프라: course 저장소 infra/studio.yaml. 계획: docs/reels-board-plan.md.
// 사용자 혼자 비밀번호로 쓴다. 데이터는 course-live 테이블의 studio#… 항목(역할이 다른 항목에 닿지 못한다).
//
// 항목(pk / sk):
//   studio#episode / <편 id>          data = episodes.json 의 편 하나 그대로, rev(바뀔 때마다 +1), files(S3 에 올린 파일 목록, board.mjs push 가 적음)
//   studio#topic   / <주제 id>        data = topics.json 의 주제 하나 그대로, rev
//   JSON 두 파일은 에이전트가 고치는 작업본이다. video/tools/board.mjs pull·push 가 rev 를 보고 이 항목들과 맞춘다
//   studio#history / <ISO 시각>#<난수> 누가·무엇을·언제(kind, id, action, from, to, note, by)
//                    kind request = 웹에서 보낸 자유 명령(by web), kind reply = 에이전트의 답(by agent, re = 명령의 sk, state working|done). board.mjs say 가 쓴다
//   studio#comment / <platform>#<댓글 id> 릴스·쇼츠에 달린 댓글(episode, platform, author, text, at, foundAt, seenAt). board.mjs comments 가 처음 보는 것만 넣는다
//   studio#session / sha256(토큰)     로그인 쿠키, expires_at(TTL) 30일
//   studio#rate    / login#<누구>#<10분 창> 틀린 비밀번호 횟수, expires_at
//
// 주소(모두 /studio-api/ 아래):
//   POST login {password} · POST logout · GET session
//   GET board                          편·주제·최근 이력 100개·아직 확인하지 않은 댓글
//   POST requests {text}               Claude 에게 보내는 자유 명령(감시 중인 세션이 board.mjs watch 로 받는다)
//   POST comments/seen {key}           댓글을 확인함으로 적는다(「새 댓글」 칸에서 사라진다)
//   POST episodes/<id>/<동작> {from, note}   approve(기획·영상 승인) · revise(고쳐 달라, note 필수) · allow-post(게시 승인) · note(메모)
//   POST topics/<id>/<동작> {from, note}     drop(만들지 않음, note 필수) · restore(후보로) · note
//   GET file?key=<studio/reels/ 아래 경로>    5분짜리 서명 주소
//
// POST 는 머리글 두 개가 있어야 한다: x-studio: 1(다른 사이트 요청 막기), x-amz-content-sha256: 본문 SHA-256(CloudFront OAC 가 함수 주소로 서명해 넘길 때 필요. 빈 본문도 해시를 보낸다)
import { createHash, randomBytes, scryptSync, timingSafeEqual, createHmac } from 'node:crypto';

const ORIGIN = 'https://reels.changyeon.dev';
const SESSION_DAYS = 30;
const LOGIN_LIMIT = { ip: 5, all: 20 }; // 10분 창마다. 넘으면 그 창이 끝날 때까지 로그인을 받지 않는다
const PK = { episode: 'studio#episode', topic: 'studio#topic', history: 'studio#history', comment: 'studio#comment', session: 'studio#session', rate: 'studio#rate' };

// 웹에서 할 수 있는 상태 이동. 나머지 이동(기획 중·편집 중·게시됨 등)은 에이전트가 board.mjs 로 한다(video/CLAUDE.md 「상황판」)
export const MOVES = {
  episode: {
    approve: { drafted: 'scripted', rendered: 'ready' },
    revise: { drafted: 'planning', rendered: 'editing', ready: 'editing' },
    'allow-post': { ready: 'ready' }, // 상태는 그대로, postApprovedAt 만 적는다
    note: null,
  },
  topic: {
    drop: { candidate: 'dropped' },
    restore: { dropped: 'candidate' },
    note: null,
  },
};
const NEEDS_NOTE = new Set(['revise', 'drop', 'note']);
export const FILE_KEY = /^(episodes\/\d{2}-[a-z0-9-]+\/(script\.md|storyboard\.html)|out\/\d{2}-[a-z0-9-]+\.(mp4|cover\.png|cover\.grid\.png|caption\.txt))$/;

const sha = (s) => createHash('sha256').update(s).digest('hex');
const seoulDate = (ms) => new Date(ms + 9 * 3600e3).toISOString().slice(0, 10);

class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
const fail = (status, message) => { throw new HttpError(status, message); };

const json = (statusCode, body, extra = {}) => ({
  statusCode,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra.headers },
  ...(extra.cookies ? { cookies: extra.cookies } : {}),
  body: JSON.stringify(body),
});

export function verifyPassword(password, stored) {
  const [kind, N, r, p, salt, hash] = String(stored || '').split('$');
  if (kind !== 'scrypt' || !hash) return false;
  const want = Buffer.from(hash, 'base64');
  const got = scryptSync(String(password), Buffer.from(salt, 'base64'), want.length, { N: +N, r: +r, p: +p });
  return timingSafeEqual(got, want);
}

// S3 서명 주소(SigV4 쿼리 서명). SDK 의 presigner 가 런타임에 있는지에 기대지 않으려고 직접 만든다
const enc = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
export function presign({ bucket, region, key, expires = 300, now = Date.now(), creds, query = {}, host = `${bucket}.s3.${region}.amazonaws.com` }) {
  const amzDate = new Date(now).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const day = amzDate.slice(0, 8);
  const scope = `${day}/${region}/s3/aws4_request`;
  const params = {
    ...query,
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${creds.accessKeyId}/${scope}`,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(expires),
    'X-Amz-SignedHeaders': 'host',
    ...(creds.sessionToken ? { 'X-Amz-Security-Token': creds.sessionToken } : {}),
  };
  const qs = Object.keys(params).sort().map((k) => `${enc(k)}=${enc(params[k])}`).join('&');
  const path = '/' + key.split('/').map(enc).join('/');
  const canonical = ['GET', path, qs, `host:${host}`, '', 'host', 'UNSIGNED-PAYLOAD'].join('\n');
  const toSign = ['AWS4-HMAC-SHA256', amzDate, scope, sha(canonical)].join('\n');
  const hmac = (k, s) => createHmac('sha256', k).update(s).digest();
  const kSign = ['s3', 'aws4_request'].reduce(hmac, hmac(hmac('AWS4' + creds.secretAccessKey, day), region));
  return `https://${host}${path}?${qs}&X-Amz-Signature=${createHmac('sha256', kSign).update(toSign).digest('hex')}`;
}

const TYPES = { md: 'text/plain; charset=utf-8', txt: 'text/plain; charset=utf-8', html: 'text/html; charset=utf-8', mp4: 'video/mp4', png: 'image/png' };

export function createHandler(deps) {
  const { db, getPasswordHash, now = () => Date.now(), env } = deps;

  const cookieToken = (event) => {
    const all = [...(event.cookies || []), ...String(event.headers?.cookie || '').split(';')];
    for (const c of all) { const [k, v] = c.trim().split('='); if (k === 'studio' && v) return v; }
    return null;
  };
  const viewer = (event) => {
    const a = event.headers?.['cloudfront-viewer-address'] || event.requestContext?.http?.sourceIp || '';
    return sha('studio-ip:' + a.replace(/:\d+$/, '')).slice(0, 16); // "IP:포트"에서 포트를 뗀다
  };
  const authed = async (event) => {
    const t = cookieToken(event);
    if (!t) return false;
    const s = await db.get(PK.session, sha(t));
    return !!s && s.expires_at * 1000 > now();
  };

  async function login(event, body) {
    const win = Math.floor(now() / 600e3);
    const ttl = Math.floor(now() / 1000) + 1200;
    const keys = { ip: `login#${viewer(event)}#${win}`, all: `login#all#${win}` };
    for (const k of ['ip', 'all']) {
      const r = await db.get(PK.rate, keys[k]);
      if (r && r.n >= LOGIN_LIMIT[k]) fail(429, '비밀번호를 너무 많이 틀렸습니다. 10분 뒤에 다시 시도하세요.');
    }
    const stored = await getPasswordHash();
    if (!stored) fail(503, '비밀번호가 아직 정해지지 않았습니다. node video/studio/set-password.mjs 로 정하세요.');
    if (!verifyPassword(body.password || '', stored)) {
      await db.bump(PK.rate, keys.ip, ttl);
      await db.bump(PK.rate, keys.all, ttl);
      fail(401, '비밀번호가 맞지 않습니다.');
    }
    const token = randomBytes(32).toString('base64url');
    const maxAge = SESSION_DAYS * 86400;
    await db.put({ pk: PK.session, sk: sha(token), createdAt: new Date(now()).toISOString(), expires_at: Math.floor(now() / 1000) + maxAge });
    return json(200, { ok: true }, { cookies: [`studio=${token}; Path=/studio-api; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`] });
  }

  async function logout(event) {
    const t = cookieToken(event);
    if (t) await db.del(PK.session, sha(t));
    return json(200, { ok: true }, { cookies: ['studio=; Path=/studio-api; Max-Age=0; HttpOnly; Secure; SameSite=Strict'] });
  }

  async function board() {
    const [eps, tps, hist, cms] = await Promise.all([db.query(PK.episode), db.query(PK.topic), db.query(PK.history, { desc: true, limit: 100 }), db.query(PK.comment)]);
    const strip = ({ pk, sk, ...rest }) => rest;
    return json(200, { episodes: eps.map((i) => ({ ...i.data, files: i.files || [] })), topics: tps.map((i) => i.data), history: hist.map(({ pk, ...rest }) => rest), // sk 는 남긴다: 답(reply)의 re 가 명령의 sk 를 가리킨다
      comments: cms.filter((c) => !c.seenAt).map(({ pk, sk, ...rest }) => ({ key: sk, ...rest })) });
  }

  async function seen(body) {
    const item = typeof body.key === 'string' ? await db.get(PK.comment, body.key) : null;
    if (!item) fail(404, '없는 댓글입니다.');
    await db.put({ ...item, seenAt: new Date(now()).toISOString() });
    return json(200, { ok: true });
  }

  async function request(body) {
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 2000) : '';
    if (!text) fail(400, '보낼 말을 적어 주세요.');
    const t = new Date(now()).toISOString();
    const item = { pk: PK.history, sk: `${t}#${randomBytes(3).toString('hex')}`, at: t, kind: 'request', id: 'board', action: 'request', from: null, to: null, note: text, by: 'web' };
    await db.put(item);
    return json(200, { ok: true, sk: item.sk });
  }

  async function act(kind, id, action, body) {
    if (!(action in MOVES[kind])) fail(404, '없는 동작입니다.');
    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 2000) : '';
    if (NEEDS_NOTE.has(action) && !note) fail(400, '메모를 적어 주세요.');
    const item = await db.get(PK[kind], id);
    if (!item) fail(404, kind === 'episode' ? '없는 편입니다.' : '없는 주제입니다.');
    const from = item.data.status;
    if (body.from && body.from !== from) fail(409, `그사이 상태가 바뀌었습니다(지금: ${from}). 새로 고친 뒤 다시 하세요.`);
    const moves = MOVES[kind][action];
    let to = from;
    if (moves) {
      if (!(from in moves)) fail(409, `지금 상태(${from})에서는 할 수 없는 동작입니다.`);
      to = moves[from];
    }
    const t = now();
    const set = {};
    if (to !== from) { set.status = to; if (kind === 'episode') set.updatedAt = seoulDate(t); }
    if (action === 'allow-post') set.postApprovedAt = seoulDate(t);
    const history = { pk: PK.history, sk: `${new Date(t).toISOString()}#${randomBytes(3).toString('hex')}`, at: new Date(t).toISOString(), kind, id, action, from, to, note: note || null, by: 'web' };
    await db.change({ pk: PK[kind], sk: id, expect: from, set, history });
    return json(200, { ok: true, id, from, to });
  }

  async function file(event) {
    const key = event.queryStringParameters?.key || '';
    if (!FILE_KEY.test(key)) fail(400, '받을 수 없는 파일입니다.');
    const type = TYPES[key.split('.').pop()];
    const url = presign({
      bucket: env.BUCKET, region: env.AWS_REGION, key: env.MEDIA_PREFIX + key, now: now(),
      creds: { accessKeyId: env.AWS_ACCESS_KEY_ID, secretAccessKey: env.AWS_SECRET_ACCESS_KEY, sessionToken: env.AWS_SESSION_TOKEN },
      query: { 'response-content-type': type, 'response-cache-control': 'no-store' },
    });
    return json(200, { url });
  }

  return async function handler(event) {
    try {
      const method = event.requestContext?.http?.method || 'GET';
      const path = (event.rawPath || '').replace(/^\/studio-api\//, '');
      let body = {};
      if (method === 'POST') {
        // 다른 사이트가 쿠키를 실어 보내는 요청을 막는다: 직접 만든 머리글은 다른 출처에서 붙일 수 없다
        if (event.headers?.['x-studio'] !== '1') fail(403, '잘못된 요청입니다.');
        if (event.headers?.origin && event.headers.origin !== ORIGIN) fail(403, '잘못된 요청입니다.');
        const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString() : event.body || '';
        if (raw.length > 8000) fail(413, '요청이 너무 큽니다.');
        try { body = raw ? JSON.parse(raw) : {}; } catch { fail(400, '요청 형식이 틀렸습니다.'); }
        if (!body || typeof body !== 'object') fail(400, '요청 형식이 틀렸습니다.');
      }
      if (path === 'health') return json(200, { ok: true });
      if (path === 'login' && method === 'POST') return await login(event, body);
      if (path === 'logout' && method === 'POST') return await logout(event);
      if (!(await authed(event))) fail(401, '로그인이 필요합니다.');
      if (path === 'session' && method === 'GET') return json(200, { ok: true });
      if (path === 'board' && method === 'GET') return await board();
      if (path === 'file' && method === 'GET') return await file(event);
      if (path === 'comments/seen' && method === 'POST') return await seen(body);
      if (path === 'requests' && method === 'POST') return await request(body);
      const m = path.match(/^(episodes|topics)\/([a-z0-9-]{1,80})\/([a-z-]{1,20})$/);
      if (m && method === 'POST') return await act(m[1] === 'episodes' ? 'episode' : 'topic', m[2], m[3], body);
      fail(404, '없는 주소입니다.');
    } catch (e) {
      if (e instanceof HttpError) return json(e.status, { error: e.message });
      if (e?.name === 'ConditionalCheckFailedException' || e?.name === 'TransactionCanceledException') return json(409, { error: '그사이 상태가 바뀌었습니다. 새로 고친 뒤 다시 하세요.' });
      console.error(e);
      return json(500, { error: '서버 오류입니다.' });
    }
  };
}

// ---- 실제 연결(Lambda). 테스트는 createHandler 에 가짜 db 를 넣는다 ----
async function realDeps() {
  const { DynamoDBClient } = await import('@aws-sdk/client-dynamodb');
  const { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand, QueryCommand, UpdateCommand, TransactWriteCommand } = await import('@aws-sdk/lib-dynamodb');
  const { SSMClient, GetParameterCommand } = await import('@aws-sdk/client-ssm');
  const doc = DynamoDBDocumentClient.from(new DynamoDBClient({}));
  const ssm = new SSMClient({});
  const TableName = process.env.TABLE;
  let cached = { at: 0, value: null };
  return {
    env: process.env,
    getPasswordHash: async () => {
      if (Date.now() - cached.at < 60e3) return cached.value;
      try { cached = { at: Date.now(), value: (await ssm.send(new GetParameterCommand({ Name: process.env.PASSWORD_PARAM }))).Parameter.Value }; }
      catch (e) { if (e.name !== 'ParameterNotFound') throw e; cached = { at: Date.now(), value: null }; }
      return cached.value;
    },
    db: {
      get: async (pk, sk) => (await doc.send(new GetCommand({ TableName, Key: { pk, sk } }))).Item || null,
      put: (Item) => doc.send(new PutCommand({ TableName, Item })),
      del: (pk, sk) => doc.send(new DeleteCommand({ TableName, Key: { pk, sk } })),
      query: async (pk, { desc = false, limit } = {}) => {
        const out = [];
        let ExclusiveStartKey;
        do {
          const r = await doc.send(new QueryCommand({ TableName, KeyConditionExpression: 'pk = :pk', ExpressionAttributeValues: { ':pk': pk }, ScanIndexForward: !desc, Limit: limit, ExclusiveStartKey }));
          out.push(...r.Items);
          ExclusiveStartKey = limit ? undefined : r.LastEvaluatedKey;
        } while (ExclusiveStartKey);
        return out;
      },
      bump: (pk, sk, ttl) => doc.send(new UpdateCommand({ TableName, Key: { pk, sk }, UpdateExpression: 'ADD n :one SET expires_at = :t', ExpressionAttributeValues: { ':one': 1, ':t': ttl } })),
      change: ({ pk, sk, expect, set, history }) => {
        const names = { '#d': 'data', '#s': 'status' };
        const values = { ':from': expect, ':one': 1 };
        names['#rev'] = 'rev';
        const parts = Object.entries(set).map(([k, v], i) => { names[`#k${i}`] = k; values[`:v${i}`] = v; return `#d.#k${i} = :v${i}`; });
        const ops = [{ Put: { TableName, Item: history } }];
        ops.unshift(parts.length
          ? { Update: { TableName, Key: { pk, sk }, UpdateExpression: 'SET ' + parts.join(', ') + ' ADD #rev :one', ConditionExpression: '#d.#s = :from', ExpressionAttributeNames: names, ExpressionAttributeValues: values } }
          : { ConditionCheck: { TableName, Key: { pk, sk }, ConditionExpression: '#d.#s = :from', ExpressionAttributeNames: { '#d': 'data', '#s': 'status' }, ExpressionAttributeValues: { ':from': expect } } });
        return doc.send(new TransactWriteCommand({ TransactItems: ops }));
      },
    },
  };
}

let real;
export const handler = async (event) => {
  real ??= createHandler(await realDeps());
  return real(event);
};
