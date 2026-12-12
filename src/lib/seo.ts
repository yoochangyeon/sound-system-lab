// 검색·공유용 메타데이터와 구조화 데이터(JSON-LD). 값만 만들고, <head>에 넣는 일은 BaseLayout이 한다.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { SITE_NAME } from './release';

/** 이름에 '음향'이 없어서 홈 제목과 공유 문구에 붙이는 검색어 */
/** 릴스를 올리는 인스타그램 계정 */
export const INSTAGRAM_URL = 'https://www.instagram.com/unmute_please_/';
export const SITE_TAGLINE = '교회 방송실 음향 기초';
export const SITE_DESCRIPTION =
  '교회 방송실 봉사자를 위한 무료 음향 6주 과정. 소리와 방송실 장비, 연결, 믹서, 모니터와 하울링, EQ와 컴프레서, 예배 운용을 그림으로 배우고 퀴즈로 확인합니다.';
export const DEFAULT_OG_IMAGE = '/og/default.png';
export const OG_IMAGE_ALT = `${SITE_NAME} — ${SITE_TAGLINE}`;

/** 페이지 전용 공유 이미지(tools/make-og.py가 public/og/ 아래에 만든다). 아직 안 만들었으면 사이트 기본 이미지 */
export function ogImage(path: string): string {
  return existsSync(join(process.cwd(), 'public', path)) ? path : DEFAULT_OG_IMAGE;
}

type JsonLd = Record<string, unknown>;

/** 사이트 루트 주소(끝 슬래시 없음). JSON-LD의 @id를 만들 때 쓴다. */
function origin(site: URL): string {
  return site.origin;
}

export function courseId(site: URL): string {
  return `${origin(site)}/#course`;
}

export function websiteJsonLd(site: URL): JsonLd {
  return {
    '@type': 'WebSite',
    '@id': `${origin(site)}/#website`,
    url: `${origin(site)}/`,
    name: SITE_NAME,
    alternateName: SITE_TAGLINE,
    description: SITE_DESCRIPTION,
    inLanguage: 'ko-KR',
  };
}

export interface CourseLesson {
  title: string;
  url: string;
}

export function courseJsonLd(site: URL, lessons: CourseLesson[]): JsonLd {
  return {
    '@type': 'Course',
    '@id': courseId(site),
    name: `${SITE_NAME}: ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    url: `${origin(site)}/`,
    inLanguage: 'ko-KR',
    isAccessibleForFree: true,
    educationalLevel: '입문',
    audience: { '@type': 'Audience', audienceType: '교회 방송실 봉사자' },
    provider: { '@type': 'Organization', name: SITE_NAME, url: `${origin(site)}/` },
    hasPart: lessons.map((l) => ({ '@type': 'LearningResource', name: l.title, url: l.url })),
  };
}

export interface LessonMeta {
  title: string;
  summary: string;
  url: string;
  topics: string[];
  /** 원고가 마지막으로 바뀐 날(ISO). 모르면 뺀다 */
  modified?: string;
}

/** 만든 곳. 사람 이름 대신 사이트 이름을 쓴다 */
function publisher(site: URL): JsonLd {
  return { '@type': 'Organization', name: SITE_NAME, url: `${origin(site)}/` };
}

export function lessonJsonLd(site: URL, lesson: LessonMeta): JsonLd {
  return {
    '@type': 'LearningResource',
    '@id': `${lesson.url}#lesson`,
    name: lesson.title,
    description: lesson.summary,
    url: lesson.url,
    inLanguage: 'ko-KR',
    isAccessibleForFree: true,
    learningResourceType: '레슨',
    educationalLevel: '입문',
    ...(lesson.topics.length > 0 && { keywords: lesson.topics.join(', ') }),
    ...(lesson.modified && { dateModified: lesson.modified }),
    publisher: publisher(site),
    isPartOf: { '@id': courseId(site) },
  };
}

export interface QuizMeta {
  name: string;
  description: string;
  url: string;
  /** 이 퀴즈가 다루는 레슨 주소 */
  lessons: string[];
  modified?: string;
}

export function quizJsonLd(site: URL, quiz: QuizMeta): JsonLd {
  return {
    '@type': 'Quiz',
    '@id': `${quiz.url}#quiz`,
    name: quiz.name,
    description: quiz.description,
    url: quiz.url,
    inLanguage: 'ko-KR',
    isAccessibleForFree: true,
    educationalLevel: '입문',
    ...(quiz.modified && { dateModified: quiz.modified }),
    publisher: publisher(site),
    isPartOf: { '@id': courseId(site) },
    ...(quiz.lessons.length > 0 && { about: quiz.lessons.map((url) => ({ '@id': `${url}#lesson` })) }),
  };
}

/** 레슨이 답하는 현장 질문 하나. 화면에 보이는 질문·답과 같은 글을 쓴다 */
export function faqJsonLd(url: string, question: string, answer: string): JsonLd {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: [{ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } }],
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]): JsonLd {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** 여러 노드를 하나의 <script type="application/ld+json">으로 묶는다. */
export function jsonLdGraph(nodes: JsonLd[]): string {
  // </script>가 본문에 섞여도 태그가 끊기지 않게 '<'를 이스케이프한다.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
}
