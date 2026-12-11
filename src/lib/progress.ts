// 진도와 퀴즈 점수. 로그인 없이 이 브라우저(localStorage)에만 남긴다. 저장소를 못 쓰면 조용히 넘어간다.
const KEY = 'unmute:progress:v1';

export interface Progress {
  /** 레슨 id → 본 카드 수와 전체, 끝까지 봤는지 */
  lessons: Record<string, { card: number; total: number; done?: boolean }>;
  /** 퀴즈 키(w1~w6, final) → 가장 좋은 점수 */
  quizzes: Record<string, { best: number; total: number; passed: boolean }>;
  /** 마지막으로 연 레슨 */
  last?: { id: string; href: string; code: string; title: string; goal?: string };
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { lessons: {}, quizzes: {}, ...JSON.parse(raw) };
  } catch {}
  return { lessons: {}, quizzes: {} };
}

function save(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {}
}

export function markLesson(id: string, card: number, total: number, last: Progress['last']) {
  const p = loadProgress();
  const prev = p.lessons[id];
  p.lessons[id] = { card: Math.max(card, prev?.card ?? 0), total, done: prev?.done || card >= total };
  p.last = last;
  save(p);
}

export function markQuiz(key: string, score: number, total: number, passed: boolean) {
  const p = loadProgress();
  const prev = p.quizzes[key];
  if (!prev || score > prev.best) p.quizzes[key] = { best: score, total, passed: passed || !!prev?.passed };
  save(p);
}
