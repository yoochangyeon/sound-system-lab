// 릴스 상황판 API(Lambda studio-api, 경로 /studio-api/*). 인프라는 course 저장소 infra/studio.yaml.
// 1단계(2026-12-12): 경로가 닿는지만 확인하는 자리. 로그인·상황판 읽기·상태 바꾸기는 2단계에서 넣는다(docs/reels-board-plan.md).
const json = (statusCode, body) => ({
  statusCode,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  body: JSON.stringify(body),
});

export const handler = async (event) => {
  const path = (event.rawPath || '').replace(/^\/studio-api\//, '');
  if (path === 'health') return json(200, { ok: true });
  return json(401, { error: '로그인이 필요합니다.' });
};
