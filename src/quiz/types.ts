// 6주 과정의 퀴즈 문항(docs/curriculum.md 8장). 레슨 확인 3문제, 주간 퀴즈 10문제, 종합 퀴즈가 같은 문항 모양을 쓴다.
import type { StemRole } from '../audio/library/types';

interface Base {
  /** 문제 글 */
  q: string;
  /** 문제 위에 보이는 그림 id(src/figures/README.md). 「그림에서 짚기」는 그림의 번호표를 보기로 삼는다 */
  fig?: string;
  /** 답하기 전에 그림 속 한글 이름표를 가린다. 기본은 「그림에서 N번」 문제만 가린다 */
  hideLabels?: boolean;
  /** 맞든 틀리든 보여 줄 까닭 한 줄 */
  explain: string;
  /** 이 문제의 개념을 배우는 레슨 번호(예: 2-1). 주간 퀴즈에서 틀리면 그 레슨으로 돌아가는 링크를 준다 */
  lesson?: string;
}

export interface ChoiceQ extends Base {
  kind: 'choice';
  /** 정답은 correct: true 하나. 보기 순서는 화면에서 섞는다 */
  options: { text: string; correct?: boolean }[];
}

export interface OxQ extends Base {
  kind: 'ox';
  answer: boolean;
}

export interface OrderQ extends Base {
  kind: 'order';
  /** 맞는 순서대로 적는다. 화면에서 섞는다 */
  items: string[];
}

export interface MatchQ extends Base {
  kind: 'match';
  /** [왼쪽, 짝이 되는 오른쪽]. 오른쪽은 화면에서 섞는다 */
  pairs: [string, string][];
}

/** 듣고 고르기: 같은 소스를 두 가지로 처리해 들려준다 */
export type SoundFx = 'none' | 'hpf' | 'boom' | 'muffle' | 'harsh' | 'clip' | 'reverb' | 'quiet';
export interface ListenQ extends Base {
  kind: 'listen';
  role: StemRole;
  a: SoundFx;
  b: SoundFx;
  /** 정답 소리 */
  answer: 'a' | 'b';
}

export type Question = ChoiceQ | OxQ | OrderQ | MatchQ | ListenQ;

/** 주차 하나의 문항: 레슨별 확인 3문제와 주간 퀴즈 10문제 */
export interface WeekQuiz {
  /** 레슨 번호(예: '1-1') → 확인 3문제. 다음 레슨의 「지난 내용 3문제」로도 쓴다 */
  checks: Record<string, Question[]>;
  /** 주간 퀴즈 10문제(헷갈리는 쌍을 섞는다) */
  weekly: Question[];
}
