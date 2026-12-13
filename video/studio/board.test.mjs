// 상황판 동기화 도구(video/tools/board.mjs)의 순수 함수
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fmt, marshal, unmarshal, commentItems } from '../tools/board.mjs';

describe('board.mjs', () => {
  it('작업본 JSON 을 지금 파일과 한 글자도 다르지 않게 다시 쓴다', () => {
    for (const f of ['video/episodes.json', 'video/topics.json']) {
      const t = readFileSync(f, 'utf8');
      expect(fmt(JSON.parse(t)) + '\n').toBe(t);
    }
  });
  it('DynamoDB 형식으로 바꿨다 되돌리면 같다(null·빈 문자열·숫자·중첩)', () => {
    const v = { a: null, b: '', c: 3, d: [1, 'x', { e: true }], f: { g: [] } };
    expect(unmarshal(marshal(v))).toEqual(v);
  });
  it('댓글 목록에서 내 계정 글을 빼고, id 가 없으면 작성자·내용으로 키를 만들고, 없는 편은 막는다', () => {
    const eps = [{ id: '04-x' }];
    const c = (o) => ({ episode: '04-x', platform: 'instagram', author: 'kim', text: '좋아요', ...o });
    const out = commentItems([c({ id: '123' }), c({ author: '@unmute_please_' }), c({}), c({})], eps, 'T');
    expect(out.map((x) => x.sk)).toEqual(['instagram#123', out[1].sk, out[1].sk]);
    expect(out[1].sk).toMatch(/^instagram#[0-9a-f]{16}$/);
    expect(out[0]).toEqual({ pk: 'studio#comment', sk: 'instagram#123', episode: '04-x', platform: 'instagram', author: 'kim', text: '좋아요', at: null, foundAt: 'T' });
    expect(() => commentItems([c({ episode: 'nope' })], eps)).toThrow('없는 편');
  });
});

describe('watch', () => {
  it('웹에서 남긴 것 중 본 지점 뒤의 것만 시간순으로 고른다', async () => {
    const { freshFromWeb } = await import('../tools/board.mjs');
    const items = [{ sk: 'c', by: 'web' }, { sk: 'b', by: 'agent' }, { sk: 'd', by: 'web' }, { sk: 'a', by: 'web' }];
    expect(freshFromWeb(items, 'b').map((x) => x.sk)).toEqual(['c', 'd']);
  });
  it('다른 세션이 이미 가져간 것은 고르지 않는다', async () => {
    const { freshFromWeb } = await import('../tools/board.mjs');
    expect(freshFromWeb([{ sk: 'c', by: 'web', claimedAt: '2026-12-12T00:00:00Z' }, { sk: 'd', by: 'web' }], 'b').map((x) => x.sk)).toEqual(['d']);
  });
  it('예약 게시: ready 이고 시각이 지났고 아직 알리지 않은 편만 고른다', async () => {
    const { dueSchedules } = await import('../tools/board.mjs');
    const at = '2026-12-13T01:00:00.000Z';
    const items = [{ sk: 'a', data: { status: 'ready', postAt: at, postFiredAt: null } }, { sk: 'later', data: { status: 'ready', postAt: '2026-12-13T09:00:00.000Z' } },
      { sk: 'fired', data: { status: 'ready', postAt: at, postFiredAt: at } }, { sk: 'posted', data: { status: 'posted', postAt: at } }, { sk: 'none', data: { status: 'ready' } }];
    expect(dueSchedules(items, '2026-12-13T04:00:00.000Z').map((x) => x.sk)).toEqual(['a']);
  });
});
