// AI 답변 엔진용 사이트 안내(llmstxt.org 제안 형식). 레슨 목록은 콘텐츠 컬렉션에서 빌드 때 만든다.
import type { APIRoute } from 'astro';
import { ADVANCED, WEEKS, lessonCode, lessonHref, quizHref, sortedLessons } from '../lib/lessons';
import { SITE_NAME } from '../lib/release';
import { SITE_DESCRIPTION, SITE_TAGLINE } from '../lib/seo';

export const GET: APIRoute = async ({ site }) => {
  const lessons = await sortedLessons();
  const abs = (path: string) => new URL(path, site).href;

  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_TAGLINE}. ${SITE_DESCRIPTION}`,
    '',
    '대상은 음향을 전공하지 않은 교회 방송실 봉사자다. 6주 과정이고 주마다 15분짜리 레슨 3편과 주간 퀴즈 10문제가 있다. 레슨은 짧은 카드로 개념 하나씩 그림으로 설명하고 확인 문제로 끝난다. 무료이고 로그인이 없다.',
    '',
  ];
  for (const w of WEEKS) {
    lines.push(`## ${w.no}주 · ${w.name}`, '', w.blurb, '');
    for (const l of lessons.filter((x) => x.data.part === w.key)) lines.push(`- [${lessonCode(l)} ${l.data.title}](${abs(lessonHref(l))}): ${l.data.summary}`);
    lines.push(`- [${w.no}주 주간 퀴즈](${abs(quizHref(w.key))}): 10문제, 8문제 이상 통과`, '');
  }
  lines.push(`- [종합 퀴즈](${abs(quizHref('final'))}): 6주 전체에서 30문제, 24문제 이상 통과`, '', `## ${ADVANCED.name}`, '', ADVANCED.blurb, '');
  for (const l of lessons.filter((x) => x.data.part === 'advanced')) lines.push(`- [${l.data.title}](${abs(lessonHref(l))}): ${l.data.summary}`);
  lines.push('', '## Optional', '', `- [레슨 전문](${abs('/llms-full.txt')}): 모든 레슨 본문을 평문으로 담은 파일`, `- [음원 출처](${abs('/credits/')}): 소리 예시 음원의 출처와 라이선스`, '');

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
