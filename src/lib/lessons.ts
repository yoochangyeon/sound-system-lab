import { getCollection, type CollectionEntry } from 'astro:content';

export type Lesson = CollectionEntry<'lessons'>;
export type WeekKey = 'w1' | 'w2' | 'w3' | 'w4' | 'w5' | 'w6';

// 6주 과정(docs/curriculum.md 3장). 주마다 레슨 3편과 주간 퀴즈 1회.
export const WEEKS = [
  { key: 'w1', no: 1, name: '소리와 방송실', question: '소리는 무엇이고, 방송실에는 무엇이 있을까요', blurb: '소리가 무엇인지, 방송실 장비가 어떤 순서로 이어지는지 봅니다.' },
  { key: 'w2', no: 2, name: '연결', question: '무엇을 어떤 선으로 어디에 꽂을까요', blurb: '선과 단자, 마이크, 무선 마이크와 악기·컴퓨터를 연결합니다.' },
  { key: 'w3', no: 3, name: '믹서의 구조', question: '믹서의 손잡이와 화면은 무엇을 할까요', blurb: '채널 한 줄과 게인, 디지털 믹서의 화면과 버튼을 읽습니다.' },
  { key: 'w4', no: 4, name: '보내기', question: '소리는 어디로, 어떻게 보낼까요', blurb: '모니터로 따로 보내는 길과 하울링이 생기는 까닭을 알아봅니다.' },
  { key: 'w5', no: 5, name: '소리의 모양', question: '음색과 크기 변화는 무엇으로 다듬을까요', blurb: 'EQ와 컴프레서로 소리를 다듬는 원리를 그림으로 봅니다.' },
  { key: 'w6', no: 6, name: '예배 운용', question: '예배 한 번을 어떻게 준비하고 치를까요', blurb: '리허설 순서, 씬, 예배 전 점검으로 과정을 마무리합니다.' },
] as const satisfies readonly { key: WeekKey; no: number; name: string; question: string; blurb: string }[];

export const ADVANCED = { key: 'advanced', name: '심화(선택)', blurb: '기초 운영에는 없어도 되는 처리기와 기능입니다. 6주를 마친 뒤 필요한 것만 보면 됩니다.' } as const;

export function weekOf(lesson: Lesson) {
  return WEEKS.find((w) => w.key === lesson.data.part) ?? null;
}

/** 레슨 번호 「주-순서」(예: 2-3). 심화는 「심화」 */
export function lessonCode(lesson: Lesson): string {
  const w = weekOf(lesson);
  return w ? `${w.no}-${lesson.data.order}` : '심화';
}

const PART_ORDER = ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'advanced'];

/** 주차 → 순서로 정렬한 전체 레슨(심화가 맨 뒤). 초안은 뺀다 */
export async function sortedLessons(): Promise<Lesson[]> {
  const all = await getCollection('lessons', (l) => !l.data.draft);
  return all.sort((a, b) => PART_ORDER.indexOf(a.data.part) - PART_ORDER.indexOf(b.data.part) || a.data.order - b.data.order);
}

/** 6주 과정의 필수 레슨 18편(심화 제외) */
export async function courseLessons(): Promise<Lesson[]> {
  return (await sortedLessons()).filter((l) => l.data.part !== 'advanced');
}

export function lessonHref(lesson: Lesson): string {
  return `/lessons/${lesson.id}/`;
}

export function quizHref(week: WeekKey | 'final'): string {
  return `/quiz/${week}/`;
}
