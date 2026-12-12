// 상황판 동기화 도구(video/tools/board.mjs)의 순수 함수
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fmt, marshal, unmarshal } from '../tools/board.mjs';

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
});
