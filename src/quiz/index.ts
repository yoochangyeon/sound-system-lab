// 6주 과정 문항 모음. 레슨 페이지·주간 퀴즈·종합 퀴즈가 여기서 문항과 그림을 가져간다.
import figures from '../figures/figures.json';
import type { WeekKey } from '../lib/lessons';
import type { Question, WeekQuiz } from './types';
import { W1 } from './w1';
import { W2 } from './w2';
import { W3 } from './w3';
import { W4 } from './w4';
import { W5 } from './w5';
import { W6 } from './w6';

export const WEEK_QUIZ: Record<WeekKey, WeekQuiz> = { w1: W1, w2: W2, w3: W3, w4: W4, w5: W5, w6: W6 };

/** 주간 퀴즈 통과 기준(10문제 중 8), 종합 퀴즈(30문제 중 24) */
export const WEEKLY_PASS = 8;
export const FINAL_COUNT = 30;
export const FINAL_PASS = 24;

/** 레슨 번호(예: 2-1)의 확인 3문제 */
export function checksFor(code: string): Question[] {
  const week = `w${code.split('-')[0]}` as WeekKey;
  return WEEK_QUIZ[week]?.checks[code] ?? [];
}

/** 종합 퀴즈 문제 풀: 주차별 주간 퀴즈 묶음(화면에서 주마다 5문제씩 뽑아 섞는다) */
export function finalPools(): Question[][] {
  return Object.values(WEEK_QUIZ).map((w) => w.weekly);
}

/** 문항이 쓰는 그림의 SVG만 골라 퀴즈 컴포넌트에 넘긴다 */
export function figsFor(questions: Question[]): Record<string, string> {
  const all = figures as Record<string, { svg: string }>;
  const out: Record<string, string> = {};
  for (const q of questions) if (q.fig && all[q.fig]) out[q.fig] = all[q.fig].svg;
  return out;
}
