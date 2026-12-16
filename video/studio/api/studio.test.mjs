// 상황판 API(index.mjs)를 가짜 db 로 시험한다. 실제 DynamoDB·S3 는 배포 뒤 확인(docs/reels-board-plan.md 7단계)
import { describe, it, expect, beforeEach } from 'vitest';
import { scryptSync } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { createHandler, presign, verifyPassword, FILE_KEY } from './index.mjs';

const salt = Buffer.from('0123456789abcdef');
const HASH = ['scrypt', 16384, 8, 1, salt.toString('base64'), scryptSync('correct horse battery', salt, 32, { N: 16384, r: 8, p: 1 }).toString('base64')].join('$');

function fakeDb() {
  const m = new Map();
  const k = (pk, sk) => pk + '|' + sk;
  return {
    m,
    get: async (pk, sk) => structuredClone(m.get(k(pk, sk)) ?? null),
    put: async (i) => void m.set(k(i.pk, i.sk), structuredClone(i)),
    del: async (pk, sk) => void m.delete(k(pk, sk)),
    query: async (pk, { desc, limit } = {}) => {
      let r = [...m.values()].filter((i) => i.pk === pk).sort((a, b) => a.sk.localeCompare(b.sk));
      if (desc) r.reverse();
      return structuredClone(limit ? r.slice(0, limit) : r);
    },
    bump: async (pk, sk, ttl) => { const i = m.get(k(pk, sk)) ?? { pk, sk, n: 0 }; i.n++; i.expires_at = ttl; m.set(k(pk, sk), i); return i.n; },
    change: async ({ pk, sk, expect: from, set, history }) => {
      const i = m.get(k(pk, sk));
      if (!i || i.data.status !== from) throw Object.assign(new Error('x'), { name: 'TransactionCanceledException' });
      Object.assign(i.data, set);
      if (Object.keys(set).length) i.rev = (i.rev || 0) + 1;
      m.set(k(history.pk, history.sk), structuredClone(history));
    },
  };
}

let db, clock, h, hash;
const ev = (method, path, { body, cookie, headers = {}, query } = {}) => ({
  rawPath: '/studio-api/' + path,
  requestContext: { http: { method } },
  headers: { 'x-studio': '1', 'cloudfront-viewer-address': '203.0.113.7:5555', ...(cookie ? { cookie } : {}), ...headers },
  queryStringParameters: query,
  body: body === undefined ? undefined : JSON.stringify(body),
});
const res = async (e) => { const r = await h(e); return { ...r, data: JSON.parse(r.body) }; };
async function loginCookie() {
  const r = await res(ev('POST', 'login', { body: { password: 'correct horse battery' } }));
  expect(r.statusCode).toBe(200);
  return r.cookies[0].split(';')[0];
}

beforeEach(() => {
  db = fakeDb();
  clock = Date.parse('2026-12-12T03:00:00Z');
  hash = HASH;
  h = createHandler({ db, getPasswordHash: async () => hash, now: () => clock, env: { BUCKET: 'b', AWS_REGION: 'ap-northeast-2', MEDIA_PREFIX: 'studio/reels/', AWS_ACCESS_KEY_ID: 'AK', AWS_SECRET_ACCESS_KEY: 'SK' } });
  db.put({ pk: 'studio#episode', sk: '07-x', data: { id: '07-x', status: 'drafted', updatedAt: '2026-12-01', title: 't' } });
  db.put({ pk: 'studio#episode', sk: '08-y', data: { id: '08-y', status: 'rendered', updatedAt: '2026-12-01' } });
  db.put({ pk: 'studio#topic', sk: 'some-topic', data: { id: 'some-topic', status: 'candidate' } });
});

describe('로그인', () => {
  it('맞는 비밀번호면 HttpOnly·Secure·SameSite=Strict 쿠키를 주고, 그 쿠키로 상황판을 읽는다', async () => {
    const r = await res(ev('POST', 'login', { body: { password: 'correct horse battery' } }));
    expect(r.cookies[0]).toMatch(/^studio=[\w-]{43}; Path=\/studio-api; Max-Age=2592000; HttpOnly; Secure; SameSite=Strict$/);
    const b = await res(ev('GET', 'board', { cookie: r.cookies[0].split(';')[0] }));
    expect(b.statusCode).toBe(200);
    expect(b.data.episodes.map((e) => e.id)).toEqual(['07-x', '08-y']);
    expect(b.data.topics).toHaveLength(1);
    expect(b.data.episodes[0].files).toEqual([]);
  });
  it('세션 항목에는 토큰 자체가 아니라 해시만 남는다', async () => {
    const c = await loginCookie();
    const token = c.split('=')[1];
    const keys = [...db.m.keys()].filter((k) => k.startsWith('studio#session'));
    expect(keys).toHaveLength(1);
    expect(keys[0]).not.toContain(token);
  });
  it('쿠키 없이, 틀린 쿠키로, 만료된 쿠키로는 401', async () => {
    expect((await res(ev('GET', 'board'))).statusCode).toBe(401);
    expect((await res(ev('GET', 'board', { cookie: 'studio=nope' }))).statusCode).toBe(401);
    const c = await loginCookie();
    clock += 31 * 86400e3;
    expect((await res(ev('GET', 'board', { cookie: c }))).statusCode).toBe(401);
  });
  it('로그아웃하면 그 쿠키는 더 쓰지 못한다', async () => {
    const c = await loginCookie();
    await res(ev('POST', 'logout', { cookie: c }));
    expect((await res(ev('GET', 'session', { cookie: c }))).statusCode).toBe(401);
  });
  it('같은 곳에서 5번 틀리면 10분 동안 맞는 비밀번호도 받지 않는다', async () => {
    for (let i = 0; i < 5; i++) expect((await res(ev('POST', 'login', { body: { password: 'wrong' } }))).statusCode).toBe(401);
    expect((await res(ev('POST', 'login', { body: { password: 'correct horse battery' } }))).statusCode).toBe(429);
    clock += 600e3;
    expect((await res(ev('POST', 'login', { body: { password: 'correct horse battery' } }))).statusCode).toBe(200);
  });
  it('여러 곳에서 합쳐 20번 틀리면 모든 곳을 막는다', async () => {
    for (let i = 0; i < 20; i++) await res(ev('POST', 'login', { body: { password: 'w' }, headers: { 'cloudfront-viewer-address': `198.51.100.${i}:1` } }));
    expect((await res(ev('POST', 'login', { body: { password: 'correct horse battery' }, headers: { 'cloudfront-viewer-address': '192.0.2.1:1' } }))).statusCode).toBe(429);
  });
  it('한꺼번에 보내도 5번까지만 비밀번호를 확인한다', async () => {
    const codes = (await Promise.all(Array.from({ length: 10 }, () => res(ev('POST', 'login', { body: { password: 'wrong' } }))))).map((r) => r.statusCode);
    expect(codes.filter((c) => c === 401)).toHaveLength(5);
    expect(codes.filter((c) => c === 429)).toHaveLength(5);
  });
  it('막힌 곳이 계속 두드려도 다른 곳의 로그인은 막히지 않는다', async () => {
    for (let i = 0; i < 40; i++) await res(ev('POST', 'login', { body: { password: 'w' }, headers: { 'cloudfront-viewer-address': '198.51.100.9:1' } }));
    expect((await res(ev('POST', 'login', { body: { password: 'correct horse battery' }, headers: { 'cloudfront-viewer-address': '192.0.2.1:1' } }))).statusCode).toBe(200);
  });
  it('비밀번호가 아직 없으면 503', async () => {
    hash = null;
    expect((await res(ev('POST', 'login', { body: { password: 'x' } }))).statusCode).toBe(503);
  });
  it('verifyPassword: 형식이 틀린 해시는 거절', () => {
    expect(verifyPassword('a', 'plain')).toBe(false);
    expect(verifyPassword('correct horse battery', HASH)).toBe(true);
  });
});

describe('다른 사이트에서 보낸 요청 막기', () => {
  it('x-studio 머리글이 없거나 다른 출처면 403', async () => {
    const c = await loginCookie();
    expect((await res(ev('POST', 'episodes/07-x/approve', { cookie: c, body: {}, headers: { 'x-studio': undefined } }))).statusCode).toBe(403);
    expect((await res(ev('POST', 'episodes/07-x/approve', { cookie: c, body: {}, headers: { origin: 'https://evil.example' } }))).statusCode).toBe(403);
    expect((await res(ev('POST', 'login', { body: { password: 'correct horse battery' }, headers: { 'x-studio': undefined } }))).statusCode).toBe(403);
  });
});

describe('상태 바꾸기', () => {
  it('기획 승인: drafted → scripted, updatedAt 은 서울 날짜, 이력이 남는다', async () => {
    const c = await loginCookie();
    const r = await res(ev('POST', 'episodes/07-x/approve', { cookie: c, body: { from: 'drafted' } }));
    expect(r.data).toEqual({ ok: true, id: '07-x', from: 'drafted', to: 'scripted' });
    const b = (await res(ev('GET', 'board', { cookie: c }))).data;
    expect(b.episodes[0]).toMatchObject({ status: 'scripted', updatedAt: '2026-12-12' });
    expect(b.history[0]).toMatchObject({ kind: 'episode', id: '07-x', action: 'approve', from: 'drafted', to: 'scripted', by: 'web' });
    expect(db.m.get('studio#episode|07-x').rev).toBe(1);
  });
  it('영상 승인 rendered → ready, 게시 승인은 상태를 그대로 두고 postApprovedAt 만 적는다', async () => {
    const c = await loginCookie();
    await res(ev('POST', 'episodes/08-y/approve', { cookie: c, body: {} }));
    const r = await res(ev('POST', 'episodes/08-y/allow-post', { cookie: c, body: {} }));
    expect(r.data.to).toBe('ready');
    expect(db.m.get('studio#episode|08-y').data).toMatchObject({ status: 'ready', postApprovedAt: '2026-12-12' });
  });
  it('예약 게시: ready 인 편에 postAt 과 게시 승인을 적고, 취소하면 둘 다 비운다. 지난 시각·너무 먼 시각·ready 가 아닌 편은 거절', async () => {
    const c = await loginCookie();
    const post = (id, action, body = {}) => res(ev('POST', `episodes/${id}/${action}`, { cookie: c, body }));
    const soon = (ms) => new Date(clock + ms).toISOString();
    expect((await post('08-y', 'schedule', { at: soon(3600e3) })).statusCode).toBe(409); // 아직 rendered
    await post('08-y', 'approve');
    expect((await post('08-y', 'schedule', {})).statusCode).toBe(400);
    expect((await post('08-y', 'schedule', { at: '2020-01-01T00:00:00Z' })).statusCode).toBe(400);
    expect((await post('08-y', 'schedule', { at: soon(90 * 86400e3) })).statusCode).toBe(400);
    expect((await post('08-y', 'unschedule')).statusCode).toBe(409); // 예약이 없다
    const at = soon(3600e3);
    expect((await post('08-y', 'schedule', { at })).statusCode).toBe(200);
    const d = () => db.m.get('studio#episode|08-y').data;
    expect(d()).toMatchObject({ status: 'ready', postAt: at, postFiredAt: null });
    expect(d().postApprovedAt).toBeTruthy();
    expect((await res(ev('GET', 'board', { cookie: c }))).data.history.find((x) => x.action === 'schedule')).toMatchObject({ id: '08-y', note: at, by: 'web' }); // 시계가 멈춰 있어 이력 순서는 보지 않는다
    expect((await post('08-y', 'unschedule')).statusCode).toBe(200);
    expect(d()).toMatchObject({ postAt: null, postApprovedAt: null });
    await post('08-y', 'schedule', { at });
    d().postFiredAt = at; // 감시가 예약 시각에 적는 표시
    expect((await post('08-y', 'unschedule')).statusCode).toBe(409);
    expect((await post('08-y', 'schedule', { at: soon(7200e3) })).statusCode).toBe(409); // 올리는 중에는 시각도 바꾸지 못한다
  });
  it('파일럿: ready → pilot 에 pilotAt 을 적고 예약·게시 승인을 비운다. pilot 에서는 예약·게시 승인·다시 편집을 거절하고, 해제는 한 번만 받는다', async () => {
    const c = await loginCookie();
    const post = (id, action, body = {}) => res(ev('POST', `episodes/${id}/${action}`, { cookie: c, body }));
    const d = () => db.m.get('studio#episode|08-y').data;
    expect((await post('08-y', 'pilot')).statusCode).toBe(409); // 아직 rendered
    await post('08-y', 'approve');
    const at = new Date(clock + 3600e3).toISOString();
    await post('08-y', 'schedule', { at });
    const r = await post('08-y', 'pilot', { from: 'ready' });
    expect(r.data).toMatchObject({ from: 'ready', to: 'pilot' });
    expect(d()).toMatchObject({ status: 'pilot', pilotAt: '2026-12-12', pilotReleasedAt: null, postAt: null, postApprovedAt: null, postFiredAt: null });
    for (const action of ['schedule', 'allow-post', 'revise', 'unschedule', 'approve', 'pilot']) expect((await post('08-y', action, { at, note: '메모' })).statusCode, action).toBe(409);
    expect((await post('08-y', 'pilot-release')).statusCode).toBe(200);
    expect(d()).toMatchObject({ status: 'pilot', pilotReleasedAt: '2026-12-12' });
    expect((await res(ev('GET', 'board', { cookie: c }))).data.history.find((x) => x.action === 'pilot-release')).toMatchObject({ id: '08-y', from: 'pilot', to: 'pilot', by: 'web' });
    expect((await post('08-y', 'pilot-release')).statusCode).toBe(409); // 두 번 알리지 않는다
    expect((await post('07-x', 'pilot-release')).statusCode).toBe(409); // pilot 이 아닌 편
  });
  it('예약 시각이 지나 올리는 중인 편은 파일럿으로 바꾸지 못한다', async () => {
    const c = await loginCookie();
    const post = (action, body = {}) => res(ev('POST', `episodes/08-y/${action}`, { cookie: c, body }));
    await post('approve');
    const at = new Date(clock + 3600e3).toISOString();
    await post('schedule', { at });
    db.m.get('studio#episode|08-y').data.postFiredAt = at;
    expect((await post('pilot')).statusCode).toBe(409);
  });
  it('고쳐 달라는 메모가 있어야 하고, drafted → planning 으로 되돌린다', async () => {
    const c = await loginCookie();
    expect((await res(ev('POST', 'episodes/07-x/revise', { cookie: c, body: {} }))).statusCode).toBe(400);
    const r = await res(ev('POST', 'episodes/07-x/revise', { cookie: c, body: { note: '2장면 자막을 줄여 주세요' } }));
    expect(r.data.to).toBe('planning');
    expect((await res(ev('GET', 'board', { cookie: c }))).data.history[0].note).toBe('2장면 자막을 줄여 주세요');
  });
  it('지금 상태에서 할 수 없는 동작, 본 상태와 다른 상태, 없는 편·동작은 거절', async () => {
    const c = await loginCookie();
    expect((await res(ev('POST', 'episodes/07-x/allow-post', { cookie: c, body: {} }))).statusCode).toBe(409);
    expect((await res(ev('POST', 'episodes/07-x/approve', { cookie: c, body: { from: 'planning' } }))).statusCode).toBe(409);
    expect((await res(ev('POST', 'episodes/99-none/approve', { cookie: c, body: {} }))).statusCode).toBe(404);
    expect((await res(ev('POST', 'episodes/07-x/delete', { cookie: c, body: {} }))).statusCode).toBe(404);
    expect(db.m.get('studio#episode|07-x').data.status).toBe('drafted');
  });
  it('주제: 메모와 함께 만들지 않음 → 다시 후보로', async () => {
    const c = await loginCookie();
    expect((await res(ev('POST', 'topics/some-topic/drop', { cookie: c, body: {} }))).statusCode).toBe(400);
    expect((await res(ev('POST', 'topics/some-topic/drop', { cookie: c, body: { note: '겹친다' } }))).data.to).toBe('dropped');
    expect((await res(ev('POST', 'topics/some-topic/restore', { cookie: c, body: {} }))).data.to).toBe('candidate');
  });
  it('메모는 상태를 바꾸지 않고 이력만 남긴다', async () => {
    const c = await loginCookie();
    const r = await res(ev('POST', 'episodes/07-x/note', { cookie: c, body: { note: '음악은 더 밝게' } }));
    expect(r.data).toMatchObject({ from: 'drafted', to: 'drafted' });
    expect(db.m.get('studio#episode|07-x').data.updatedAt).toBe('2026-12-01');
  });
});

describe('새 댓글', () => {
  it('확인하지 않은 댓글만 상황판에 나오고, 확인하면 사라진다', async () => {
    const cookie = await loginCookie();
    db.put({ pk: 'studio#comment', sk: 'instagram#1', episode: '07-x', platform: 'instagram', author: 'a', text: '안녕', at: null, foundAt: 'x' });
    db.put({ pk: 'studio#comment', sk: 'youtube#2', episode: '07-x', platform: 'youtube', author: 'b', text: '본 것', seenAt: 'y' });
    let r = await res(ev('GET', 'board', { cookie }));
    expect(r.data.comments).toEqual([{ key: 'instagram#1', episode: '07-x', platform: 'instagram', author: 'a', text: '안녕', at: null, foundAt: 'x' }]);
    expect((await res(ev('POST', 'comments/seen', { cookie, body: { key: 'instagram#1' } }))).statusCode).toBe(200);
    r = await res(ev('GET', 'board', { cookie }));
    expect(r.data.comments).toEqual([]);
    expect((await res(ev('POST', 'comments/seen', { cookie, body: { key: 'nope' } }))).statusCode).toBe(404);
    expect((await res(ev('POST', 'comments/seen', { body: { key: 'youtube#2' } }))).statusCode).toBe(401);
  });
});

describe('자유 명령', () => {
  it('글이 있으면 이력에 request 로 남고 상황판에 나온다. 빈 글·로그인 없음은 거절', async () => {
    const cookie = await loginCookie();
    expect((await res(ev('POST', 'requests', { cookie, body: { text: '  ' } }))).statusCode).toBe(400);
    expect((await res(ev('POST', 'requests', { body: { text: '주제 더 찾아 줘' } }))).statusCode).toBe(401);
    const r = await res(ev('POST', 'requests', { cookie, body: { text: '주제 더 찾아 줘' } }));
    expect(r.statusCode).toBe(200);
    const b = await res(ev('GET', 'board', { cookie }));
    expect(b.data.history.find((x) => x.kind === 'request')).toMatchObject({ id: 'board', action: 'request', note: '주제 더 찾아 줘', by: 'web' });
  });
  it('회고에 대한 글은 id 가 review 다', async () => {
    const cookie = await loginCookie();
    await res(ev('POST', 'requests', { cookie, body: { text: '가설 a로 가자', about: 'review' } }));
    const b = await res(ev('GET', 'board', { cookie }));
    expect(b.data.history.find((x) => x.kind === 'request')).toMatchObject({ id: 'review', note: '가설 a로 가자' });
  });
});

describe('회고', () => {
  it('비어 있으면 빈 목록, 넣으면 지표·가설·보고서(최근 것부터)를 준다', async () => {
    const cookie = await loginCookie();
    expect((await res(ev('GET', 'board', { cookie }))).data.review).toEqual({ snapshots: [], hypotheses: [], reports: [] });
    db.put({ pk: 'studio#review', sk: 'metrics', data: { snapshots: [{ episode: '07-x', views: 10 }] } });
    db.put({ pk: 'studio#review', sk: 'hypotheses', data: { hypotheses: [{ id: 'h1' }] } });
    db.put({ pk: 'studio#report', sk: '2026-12-07', text: '옛' });
    db.put({ pk: 'studio#report', sk: '2026-12-14', text: '새' });
    const r = (await res(ev('GET', 'board', { cookie }))).data.review;
    expect(r.snapshots).toEqual([{ episode: '07-x', views: 10 }]);
    expect(r.hypotheses).toEqual([{ id: 'h1' }]);
    expect(r.reports).toEqual([{ date: '2026-12-14', text: '새' }, { date: '2026-12-07', text: '옛' }]);
  });
});

describe('상황판 응답', () => {
  const SMALL = 'out/07-x/web/07-x.0123456789ab';
  beforeEach(() => db.put({ pk: 'studio#episode', sk: '07-x', data: { id: '07-x', status: 'rendered' }, files: ['out/07-x.mp4', `${SMALL}.mp4`, `${SMALL}.thumb.jpg`], sums: { 'out/07-x.mp4': { sum: 's', size: 5, at: '2026-12-12T01:00:00Z' } } }));
  it('썸네일 서명 주소와 영상을 올린 때를 같이 주고, 해시는 내보내지 않는다', async () => {
    const b = (await res(ev('GET', 'board', { cookie: await loginCookie() }))).data;
    expect(Object.keys(b.thumbs)).toEqual([`${SMALL}.thumb.jpg`]);
    expect(b.thumbs[`${SMALL}.thumb.jpg`]).toContain('X-Amz-Expires=3600');
    expect(b.episodes[0].video).toEqual({ at: '2026-12-12T01:00:00Z', size: 5 });
    expect(b.episodes[1].video).toBe(null);
  });
  it('v 가 그대로면 내용을 보내지 않고, 시간이 지나도 v 는 같고, 바뀌면 다시 보낸다', async () => {
    const cookie = await loginCookie();
    const { v } = (await res(ev('GET', 'board', { cookie }))).data;
    clock += 60e3;
    expect((await res(ev('GET', 'board', { cookie, query: { v } }))).data).toEqual({ v, same: true });
    await res(ev('POST', 'episodes/07-x/note', { cookie, body: { from: 'rendered', note: '메모' } }));
    const b = (await res(ev('GET', 'board', { cookie, query: { v } }))).data;
    expect(b.v).not.toBe(v);
    expect(b.episodes).toHaveLength(2);
  });
  it('본 영상이 지금 영상이 아니면 영상 승인을 받지 않는다', async () => {
    const cookie = await loginCookie();
    const approve = (video) => res(ev('POST', 'episodes/07-x/approve', { cookie, body: { from: 'rendered', video } }));
    expect((await approve('2026-12-11T00:00:00Z')).statusCode).toBe(412);
    expect((await approve('2026-12-12T01:00:00Z')).data.to).toBe('ready');
  });
  it('gzip 을 받는 브라우저에는 압축해서 준다', async () => {
    const r = await h(ev('GET', 'board', { cookie: await loginCookie(), headers: { 'accept-encoding': 'gzip, br' } }));
    expect(r.headers['content-encoding']).toBe('gzip');
    expect(r.headers['content-type']).toContain('application/json');
    expect(JSON.parse(gunzipSync(Buffer.from(r.body, 'base64'))).episodes).toHaveLength(2);
  });
});

describe('파일 주소', () => {
  it('내용이 바뀌면 이름이 바뀌는 축소본만 캐시하게 하고, 원본은 캐시하지 않게 한다', async () => {
    const cookie = await loginCookie();
    const url = async (key) => (await res(ev('GET', 'file', { cookie, query: { key } }))).data.url;
    expect(await url('out/07-x/web/07-x.0123456789ab.mp4')).toContain('response-cache-control=private%2C%20max-age%3D31536000%2C%20immutable');
    expect(await url('out/07-x.mp4')).toContain('response-cache-control=no-store');
    for (const key of ['out/07-x/web/08-y.0123456789ab.mp4', 'out/07-x/web/07-x.mp4', 'out/07-x/web/07-x.0123456789ab.raw.mp4']) expect(FILE_KEY.test(key), key).toBe(false);
  });
  it('허용한 경로만 서명하고 studio/reels/ 를 앞에 붙인다', async () => {
    const c = await loginCookie();
    const r = await res(ev('GET', 'file', { cookie: c, query: { key: 'out/07-x.mp4' } }));
    expect(r.data.url).toMatch(/^https:\/\/b\.s3\.ap-northeast-2\.amazonaws\.com\/studio\/reels\/out\/07-x\.mp4\?/);
    expect(r.data.url).toContain('X-Amz-Expires=300');
    for (const key of ['../sites/x', 'out/07-x.mp4/../a', 'episodes/07-x/notes.txt', '']) {
      expect((await res(ev('GET', 'file', { cookie: c, query: { key } }))).statusCode).toBe(400);
    }
    expect(FILE_KEY.test('episodes/07-x/storyboard.html')).toBe(true);
  });
  it('서명은 AWS 문서의 예(S3 presigned URL, 2013-05-24)와 같다', () => {
    const url = presign({
      host: 'examplebucket.s3.amazonaws.com', bucket: 'examplebucket', region: 'us-east-1', key: 'test.txt', expires: 86400,
      now: Date.parse('2013-05-24T00:00:00Z'), creds: { accessKeyId: 'AKIAIOSFODNN7EXAMPLE', secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY' },
    });
    expect(url).toContain('X-Amz-Signature=aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404');
  });
});
