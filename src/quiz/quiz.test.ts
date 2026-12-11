// 6주 과정 문항 검사: 형식, 레슨마다 확인 3문제, 주마다 주간 퀴즈 10문제, 그림·레슨 번호가 실제로 있는지.
import { describe, expect, it } from 'vitest';
import figures from '../figures/figures.json';
import { WEEK_QUIZ } from '.';
import type { Question } from './types';

const files = import.meta.glob<string>('../content/lessons/w*/*.mdx', { query: '?raw', import: 'default', eager: true });
const codes = Object.entries(files).map(([path, text]) => `${path.match(/lessons\/w(\d)\//)![1]}-${text.match(/^order:\s*(\d+)/m)![1]}`);
const figIds = new Set(Object.keys(figures));

function checkQuestion(q: Question) {
  expect(q.q.length).toBeGreaterThan(5);
  expect(q.explain.length).toBeGreaterThan(5);
  if (q.fig) expect(figIds.has(q.fig), q.fig).toBe(true);
  if (q.lesson) expect(codes, q.lesson).toContain(q.lesson);
  if (q.kind === 'choice') {
    expect(q.options.filter((o) => o.correct).length, q.q).toBe(1);
    expect(q.options.length).toBeGreaterThanOrEqual(3);
  }
  if (q.kind === 'order') expect(new Set(q.items).size).toBe(q.items.length);
  if (q.kind === 'match') expect(new Set(q.pairs.map((p) => p[1])).size).toBe(q.pairs.length);
  if (q.kind === 'listen') expect(q.a).not.toBe(q.b);
}

describe.each(Object.entries(WEEK_QUIZ).filter(([, w]) => w.weekly.length > 0))('%s 문항', (week, w) => {
  const mine = codes.filter((c) => c.startsWith(`${week.slice(1)}-`));
  it('주간 퀴즈는 10문제이고 듣고 고르기가 하나 있다', () => {
    expect(w.weekly.length).toBe(10);
    expect(w.weekly.filter((q) => q.kind === 'listen').length).toBe(1);
  });
  it('그 주 레슨마다 확인 3문제가 있다', () => {
    expect(mine.length).toBe(3);
    for (const c of mine) expect(w.checks[c]?.length, c).toBe(3);
  });
  it('문항 형식이 맞다', () => {
    for (const q of [...w.weekly, ...Object.values(w.checks).flat()]) checkQuestion(q);
  });
});
