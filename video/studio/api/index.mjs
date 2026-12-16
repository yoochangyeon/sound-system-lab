// 릴스 상황판 API(Lambda studio-api, 경로 /studio-api/*). 인프라: course 저장소 infra/studio.yaml. 계획: docs/reels-board-plan.md.
// 사용자 혼자 비밀번호로 쓴다. 데이터는 course-live 테이블의 studio#… 항목(역할이 다른 항목에 닿지 못한다).
//
// 항목(pk / sk):
//   studio#episode / <편 id>          data = episodes.json 의 편 하나 그대로, rev(바뀔 때마다 +1), files(S3 에 올린 파일 목록)·sums(원본마다 해시·크기·올린 때). 둘은 board.mjs push 가 적음
//   studio#topic   / <주제 id>        data = topics.json 의 주제 하나 그대로, rev
//   JSON 두 파일은 에이전트가 고치는 작업본이다. video/tools/board.mjs pull·push 가 rev 를 보고 이 항목들과 맞춘다
//   studio#history / <ISO 시각>#<난수> 누가·무엇을·언제(kind, id, action, from, to, note, by)
//                    kind request = 웹에서 보낸 자유 명령(by web), kind reply = 에이전트의 답(by agent, re = 명령의 sk, state working|done). board.mjs say 가 쓴다
//   studio#comment / <platform>#<댓글 id> 릴스·쇼츠에 달린 댓글(episode, platform, author, text, at, foundAt, seenAt). board.mjs comments 가 처음 보는 것만 넣는다
//   studio#review  / metrics | hypotheses   data = video/metrics.json·hypotheses.json 그대로(성과 회고). 웹은 읽기만, board.mjs push 가 통째로 쓴다
//   studio#report  / <YYYY-MM-DD>     text = video/reviews/<날짜>.md 그대로. board.mjs push 가 쓴다
//   studio#session / sha256(토큰)     로그인 쿠키, expires_at(TTL) 30일
//   studio#rate    / login#<누구>#<10분 창> 로그인 시도 횟수, expires_at
//
// 주소(모두 /studio-api/ 아래):
//   POST login {password} · POST logout · GET session
//   GET board?v=<지난 응답의 v>        편·주제·최근 이력 100개·아직 확인하지 않은 댓글·회고(review: snapshots, hypotheses, reports 최근 10개)·썸네일 서명 주소(thumbs, 1시간).
//                                      v 가 지금과 같으면 { v, same: true } 만 준다(20초마다 묻는다)
//   POST requests {text, about?}       Claude 에게 보내는 자유 명령(감시 중인 세션이 board.mjs watch 로 받는다). about: 'review' 면 회고에 대한 글(이력의 id 가 review)
//   POST comments/seen {key}           댓글을 확인함으로 적는다(「새 댓글」 칸에서 사라진다)
//   POST episodes/<id>/<동작> {from, note}   approve(기획·영상 승인) · revise(고쳐 달라, note 필수) · allow-post(게시 승인) · note(메모)
//        approve 에 video(보던 영상을 올린 때)를 실으면 지금 영상과 다를 때 412 로 거절한다(옛 영상을 보고 승인하지 않게)
//        schedule {at: ISO 시각}(예약 게시: postAt 을 적고 게시 승인도 같이 적는다. 5분 뒤 ~ 60일 안) · unschedule(예약 취소: postAt·postApprovedAt 을 비운다)
//        예약 시각이 되면 board.mjs watch 가 postFiredAt 을 적고(한 세션만) 메인 세션에 알린다
//        pilot(사용자가 앱으로 파일럿 릴스를 올렸다: ready → pilot, pilotAt 을 적고 예약·게시 승인을 비운다) · pilot-release(파일럿을 해제했다: 상태는 그대로, pilotReleasedAt 을 적는다. posted 는 메인 세션이 주소를 확인하고 바꾼다)
//   POST topics/<id>/<동작> {from, note}     drop(만들지 않음, note 필수) · restore(후보로) · note
//   GET file?key=<studio/reels/ 아래 경로>    서명 주소(원본·문서 5분, 웹용 축소본 1시간)
//
// POST 는 머리글 두 개가 있어야 한다: x-studio: 1(다른 사이트 요청 막기), x-amz-content-sha256: 본문 SHA-256(CloudFront OAC 가 함수 주소로 서명해 넘길 때 필요. 빈 본문도 해시를 보낸다)
import { createHash, randomBytes, scryptSync, timingSafeEqual, createHmac } from 'node:crypto';
import { gzipSync } from 'node:zlib';

const ORIGIN = 'https://reels.changyeon.dev';
const SESSION_DAYS = 30;
const LOGIN_LIMIT = { ip: 5, all: 20 }; // 10분 창마다 로그인 시도 횟수(맞는 것도 센다). 넘으면 그 창이 끝날 때까지 로그인을 받지 않는다
const PK = { episode: 'studio#episode', topic: 'studio#topic', history: 'studio#history', comment: 'studio#comment', session: 'studio#session', review: 'studio#review', report: 'studio#report', rate: 'studio#rate' };

// 웹에서 할 수 있는 상태 이동. 나머지 이동(기획 중·편집 중·게시됨 등)은 에이전트가 board.mjs 로 한다(video/CLAUDE.md 「상황판」)
export const MOVES = {
  episode: {
    approve: { drafted: 'scripted', rendered: 'ready' },
    revise: { drafted: 'planning', rendered: 'editing', ready: 'editing' },
    'allow-post': { ready: 'ready' }, // 상태는 그대로, postApprovedAt 만 적는다
    schedule: { ready: 'ready' }, // 상태는 그대로, postAt(예약 시각)과 postApprovedAt 을 적는다
    unschedule: { ready: 'ready' },
    pilot: { ready: 'pilot' }, // 파일럿 릴스(팔로워가 아닌 사람에게 먼저 보임)는 사용자가 휴대폰 앱으로 올리고 직접 해제한다
    'pilot-release': { pilot: 'pilot' },
    note: null,
  },
  topic: {
    drop: { candidate: 'dropped' },
    restore: { dropped: 'candidate' },
    note: null,
  },
};
const SCHEDULE = { min: 5 * 60e3, max: 60 * 86400e3 }; // 예약 게시를 받을 수 있는 시각: 지금부터 5분 뒤 ~ 60일
const NEEDS_NOTE = new Set(['revise', 'drop', 'note']);
export const FILE_KEY = /^(episodes\/\d{2}-[a-z0-9-]+\/(script\.md|storyboard\.html)|out\/\d{2}-[a-z0-9-]+\.(mp4|cover\.png|cover\.grid\.png|caption\.txt)|out\/(\d{2}-[a-z0-9-]+)\/web\/\4\.[0-9a-f]{12}\.(mp4|cover\.jpg|thumb\.jpg))$/;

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

const TYPES = { md: 'text/plain; charset=utf-8', txt: 'text/plain; charset=utf-8', html: 'text/html; charset=utf-8', mp4: 'video/mp4', png: 'image/png', jpg: 'image/jpeg' };

export function createHandler(deps) {
  const { db, getPasswordHash, now = () => Date.now(), env } = deps;
  // 웹용 축소본(out/<편>/web/)은 내용이 바뀌면 이름이 바뀌므로 오래 캐시하고, 이름이 그대로인 원본은 캐시하지 않는다. 로컬 서버(dev.mjs)는 signUrl 을 바꿔 넣는다
  const signUrl = deps.signUrl || ((key) => {
    const web = key.includes('/web/');
    return presign({
      bucket: env.BUCKET, region: env.AWS_REGION, key: env.MEDIA_PREFIX + key, now: now(), expires: web ? 3600 : 300,
      creds: { accessKeyId: env.AWS_ACCESS_KEY_ID, secretAccessKey: env.AWS_SECRET_ACCESS_KEY, sessionToken: env.AWS_SESSION_TOKEN },
      query: { 'response-content-type': TYPES[key.split('.').pop()], 'response-cache-control': web ? 'private, max-age=31536000, immutable' : 'no-store' },
    });
  });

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
    // 먼저 세고 나서 확인한다(올린 뒤의 값으로 판단). 확인한 뒤에 세면 한꺼번에 보낸 요청이 모두 한도 아래로 보여 통과한다
    // 한 곳이 막힌 뒤 계속 두드려도 전체 횟수는 늘지 않게, 곳별 한도를 넘으면 전체는 세지 않는다
    for (const [k, who] of [['ip', viewer(event)], ['all', 'all']]) {
      if ((await db.bump(PK.rate, `login#${who}#${win}`, ttl)) > LOGIN_LIMIT[k]) fail(429, '로그인을 너무 많이 시도했습니다. 10분 뒤에 다시 시도하세요.');
    }
    const stored = await getPasswordHash();
    if (!stored) fail(503, '비밀번호가 아직 정해지지 않았습니다. node video/studio/set-password.mjs 로 정하세요.');
    if (!verifyPassword(body.password || '', stored)) fail(401, '비밀번호가 맞지 않습니다.');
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

  async function board(event) {
    const [eps, tps, hist, cms, rev, reps] = await Promise.all([db.query(PK.episode), db.query(PK.topic), db.query(PK.history, { desc: true, limit: 100 }), db.query(PK.comment),
      db.query(PK.review), db.query(PK.report, { desc: true, limit: 10 })]);
    const doc = (sk) => rev.find((i) => i.sk === sk)?.data || {};
    const data = { episodes: eps.map((i) => { const { at, size } = i.sums?.[`out/${i.sk}.mp4`] || {}; return { ...i.data, files: i.files || [], video: at ? { at, size } : null }; }), topics: tps.map((i) => i.data), history: hist.map(({ pk, ...rest }) => rest), // sk 는 남긴다: 답(reply)의 re 가 명령의 sk 를 가리킨다
      comments: cms.filter((c) => !c.seenAt).map(({ pk, sk, ...rest }) => ({ key: sk, ...rest })),
      review: { snapshots: doc('metrics').snapshots || [], hypotheses: doc('hypotheses').hypotheses || [], reports: reps.map((i) => ({ date: i.sk, text: i.text || '' })) } };
    const v = sha(JSON.stringify(data)).slice(0, 16);
    if (event.queryStringParameters?.v === v) return json(200, { v, same: true });
    // 썸네일 주소를 여기서 한꺼번에 준다. 편마다 file 을 부르면 동시에 스무 번이 넘어 계정의 Lambda 동시 실행 한도(10)에 걸린다
    const thumbs = Object.fromEntries(eps.flatMap((i) => (i.files || []).filter((f) => f.endsWith('.thumb.jpg')).map((f) => [f, signUrl(f)])));
    const res = json(200, { v, ...data, thumbs });
    if (!/\bgzip\b/.test(event.headers?.['accept-encoding'] || '')) return res;
    return { ...res, headers: { ...res.headers, 'content-encoding': 'gzip' }, isBase64Encoded: true, body: gzipSync(res.body).toString('base64') };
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
    const item = { pk: PK.history, sk: `${t}#${randomBytes(3).toString('hex')}`, at: t, kind: 'request', id: body.about === 'review' ? 'review' : 'board', action: 'request', from: null, to: null, note: text, by: 'web' };
    await db.put(item);
    return json(200, { ok: true, sk: item.sk });
  }

  async function act(kind, id, action, body) {
    if (!(action in MOVES[kind])) fail(404, '없는 동작입니다.');
    let note = typeof body.note === 'string' ? body.note.trim().slice(0, 2000) : '';
    if (NEEDS_NOTE.has(action) && !note) fail(400, '메모를 적어 주세요.');
    const item = await db.get(PK[kind], id);
    if (!item) fail(404, kind === 'episode' ? '없는 편입니다.' : '없는 주제입니다.');
    const from = item.data.status;
    if (body.from && body.from !== from) fail(409, `그사이 상태가 바뀌었습니다(지금: ${from}). 새로 고친 뒤 다시 하세요.`);
    if (action === 'approve' && from === 'rendered' && 'video' in body && body.video !== (item.sums?.[`out/${id}.mp4`]?.at ?? null)) fail(412, '그사이 새 영상이 올라왔습니다. 새 영상을 보고 승인해 주세요.');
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
    // 올리기 시작한 편의 예약을 바꾸면 두 번 올라갈 수 있다
    if (['schedule', 'unschedule', 'pilot'].includes(action) && item.data.postAt && item.data.postFiredAt === item.data.postAt) fail(409, '예약 시각이 지나 이미 올리는 중입니다.');
    if (action === 'schedule') {
      const at = typeof body.at === 'string' ? Date.parse(body.at) : NaN;
      if (!Number.isFinite(at)) fail(400, '예약 시각을 정해 주세요.');
      if (at < t + SCHEDULE.min) fail(400, '예약은 지금부터 5분 뒤부터 할 수 있습니다.');
      if (at > t + SCHEDULE.max) fail(400, '예약은 60일 안으로 정해 주세요.');
      Object.assign(set, { postAt: new Date(at).toISOString(), postApprovedAt: seoulDate(t), postFiredAt: null });
      note = set.postAt;
    }
    // 파일럿으로 올린 편은 예약이 남으면 두 번 올라간다
    if (action === 'pilot') Object.assign(set, { pilotAt: seoulDate(t), pilotReleasedAt: null, postAt: null, postApprovedAt: null, postFiredAt: null });
    if (action === 'pilot-release') {
      if (item.data.pilotReleasedAt) fail(409, '이미 해제했다고 알렸습니다.');
      set.pilotReleasedAt = seoulDate(t);
    }
    if (action === 'unschedule') {
      if (!item.data.postAt) fail(409, '예약이 없습니다.');
      Object.assign(set, { postAt: null, postApprovedAt: null, postFiredAt: null });
    }
    const history = { pk: PK.history, sk: `${new Date(t).toISOString()}#${randomBytes(3).toString('hex')}`, at: new Date(t).toISOString(), kind, id, action, from, to, note: note || null, by: 'web' };
    await db.change({ pk: PK[kind], sk: id, expect: from, set, history });
    return json(200, { ok: true, id, from, to });
  }

  async function file(event) {
    const key = event.queryStringParameters?.key || '';
    if (!FILE_KEY.test(key)) fail(400, '받을 수 없는 파일입니다.');
    return json(200, { url: signUrl(key) });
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
      if (path === 'board' && method === 'GET') return await board(event);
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
  return {
    env: process.env,
    // 캐시하지 않는다: 비밀번호를 바꾼 뒤에도 옛 비밀번호가 잠깐 통하면 안 된다. 로그인 시도는 10분에 20번이 한도라 읽는 횟수도 그만큼이다
    getPasswordHash: async () => {
      try { return (await ssm.send(new GetParameterCommand({ Name: process.env.PASSWORD_PARAM }))).Parameter.Value; }
      catch (e) { if (e.name !== 'ParameterNotFound') throw e; return null; }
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
      bump: async (pk, sk, ttl) => (await doc.send(new UpdateCommand({ TableName, Key: { pk, sk }, UpdateExpression: 'ADD n :one SET expires_at = :t', ExpressionAttributeValues: { ':one': 1, ':t': ttl }, ReturnValues: 'UPDATED_NEW' }))).Attributes.n, // 올린 뒤의 횟수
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
