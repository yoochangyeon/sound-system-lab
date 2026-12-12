// AI 답변 엔진용 레슨 전문(llmstxt.org 제안의 llms-full.txt). /llms.txt는 목록, 이 파일은 레슨 본문을 평문으로 모두 담는다.
import type { APIRoute } from 'astro';
import figures from '../figures/figures.json';
import { ADVANCED, WEEKS, lessonCode, lessonHref, sortedLessons } from '../lib/lessons';
import { mdxToPlain } from '../lib/plain';
import { SITE_NAME } from '../lib/release';
import { SITE_DESCRIPTION, SITE_TAGLINE } from '../lib/seo';

const figs = figures as Record<string, { alt?: string; cap?: string }>;
const figAlt = (id: string) => figs[id]?.alt || figs[id]?.cap;

export const GET: APIRoute = async ({ site }) => {
  const lessons = await sortedLessons();
  const abs = (path: string) => new URL(path, site).href;
  const out = [`# ${SITE_NAME}: ${SITE_TAGLINE}`, '', `> ${SITE_DESCRIPTION}`, '', `레슨 목록은 ${abs('/llms.txt')}에 있다. 아래는 레슨 본문 전체다.`, ''];

  for (const part of [...WEEKS, ADVANCED]) {
    const inPart = lessons.filter((l) => l.data.part === part.key);
    if (inPart.length === 0) continue;
    out.push(`## ${'no' in part ? `${part.no}주 · ` : ''}${part.name}`, '');
    for (const l of inPart) {
      const code = part.key === 'advanced' ? '' : `${lessonCode(l)} `;
      out.push(`### ${code}${l.data.title}`, '', `주소: ${abs(lessonHref(l))}`, '', `요약: ${l.data.summary}`, '');
      if (l.data.question && l.data.answer) out.push(`질문: ${l.data.question}`, `답: ${l.data.answer}`, '');
      if (l.data.goal) out.push(`목표: ${l.data.goal}`, '');
      out.push(mdxToPlain(l.body ?? '', figAlt), '');
    }
  }

  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
