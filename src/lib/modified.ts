// 페이지가 마지막으로 바뀐 날. 빌드 때 git 커밋 날짜로 정한다(JSON-LD dateModified, sitemap lastmod).
import { execFileSync } from 'node:child_process';

/** 경로(파일·폴더)가 마지막으로 커밋된 시각(ISO 8601). git이 없거나 커밋 전이면 undefined */
export function lastModified(path: string): string | undefined {
  try {
    return execFileSync('git', ['log', '-1', '--format=%cI', '--', path], { encoding: 'utf8' }).trim() || undefined;
  } catch {
    return undefined;
  }
}

/** 사이트 주소의 경로 → 그 페이지 내용을 담은 원본. 레슨은 원고, 주간 퀴즈는 문항 파일, 종합 퀴즈는 문항 폴더 */
export function sourceOf(pathname: string): string | undefined {
  const lesson = pathname.match(/^\/lessons\/(.+?)\/?$/);
  if (lesson) return `src/content/lessons/${lesson[1]}.mdx`;
  const quiz = pathname.match(/^\/quiz\/(w[1-6]|final)\/?$/);
  if (quiz) return quiz[1] === 'final' ? 'src/quiz' : `src/quiz/${quiz[1]}.ts`;
  return undefined;
}
