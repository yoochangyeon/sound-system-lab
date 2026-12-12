// 레슨 원고(MDX)를 AI 답변 엔진이 읽을 평문 마크다운으로 바꾼다(/llms-full.txt). 화면용 위젯은 빼고, 글이 담긴 컴포넌트는 글만 남긴다.
// shortcut: 원고에 쓰는 컴포넌트 모양(한 줄 속성, items 배열)만 정규식으로 다룬다. 새 컴포넌트가 글을 속성에 담으면 여기에 더한다.

/** 그림 id → 대체 글 */
export type FigAlt = (id: string) => string | undefined;

const attr = (tag: string, name: string) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1];

/** items={[...]} 안의 문자열 배열이나 {title, text, tag} 객체 배열을 목록 줄로 바꾼다. */
function itemsToList(block: string): string[] {
  const body = block.match(/items=\{\[([\s\S]*)\]\}/)?.[1];
  if (!body) return [];
  const str = /'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g;
  const objects = body.match(/\{[^{}]*\}/g);
  if (objects) {
    return objects.map((o) => {
      const v = (k: string) => o.match(new RegExp(`${k}:\\s*(?:'((?:[^'\\\\]|\\\\.)*)'|"((?:[^"\\\\]|\\\\.)*)")`))?.slice(1).find(Boolean);
      const [title, text, tag] = [v('title'), v('text'), v('tag')];
      return `- ${[title && `**${title}**`, text].filter(Boolean).join(': ')}${tag ? ` (${tag})` : ''}`;
    });
  }
  return [...body.matchAll(str)].map((m) => `- ${m[1] ?? m[2]}`);
}

export function mdxToPlain(mdx: string, figAlt: FigAlt): string {
  let s = mdx
    .replace(/^import .*$/gm, '')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/^---$/gm, '');

  // 그림: 캡션이 있으면 캡션, 없으면 그림의 대체 글
  s = s.replace(/<Fig\b[^>]*\/>/g, (tag) => {
    const text = attr(tag, 'caption') ?? figAlt(attr(tag, 'id') ?? '');
    return text ? `[그림: ${text}]` : '';
  });
  s = s.replace(/<Term\b([^>]*)>([\s\S]*?)<\/Term>/g, (_, a: string, inner: string) => {
    const en = attr(a, 'en');
    return `**${attr(a, 'name')}**${en ? `(${en})` : ''}: ${inner.trim()}`;
  });
  s = s.replace(/<Situation\b([^>]*)>([\s\S]*?)<\/Situation>/g, (_, a: string, inner: string) => {
    const head = [attr(a, 'scene'), attr(a, 'who')].filter(Boolean).join(', ');
    const quote = attr(a, 'quote');
    return `> 상황(${head})${quote ? `: "${quote}"` : ''}\n> ${inner.trim()}`;
  });
  s = s.replace(/<Key\b([^>]*)>([\s\S]*?)<\/Key>/g, (_, a: string, inner: string) => {
    const label = attr(a, 'label');
    return `${label ? `**${label}**: ` : ''}${inner.trim()}`;
  });
  // O/X 문제: 문항, 정답, 해설
  s = s.replace(/<Quiz\b[^>]*\/>/g, (tag) => {
    const q = attr(tag, 'q');
    if (!q) return '';
    const answer = /answer=\{true\}/.test(tag) ? 'O' : 'X';
    return `O/X 문제: ${q} 정답 ${answer}. ${attr(tag, 'explain') ?? ''}`.trim();
  });
  // items 배열을 받는 컴포넌트(StepList, Compare 등)
  s = s.replace(/<([A-Z]\w*)\b[^>]*?items=\{\[[\s\S]*?\]\}[^>]*?\/>/g, (block) => {
    const title = attr(block, 'title');
    return [title && `**${title}**`, ...itemsToList(block)].filter(Boolean).join('\n');
  });
  // 남은 자기 닫힘 컴포넌트는 화면용 위젯이라 뺀다. 감싸는 컴포넌트는 글만 남긴다.
  s = s.replace(/<[A-Z]\w*\b[^>]*\/>/g, '').replace(/<\/?[A-Z]\w*\b[^>]*>/g, '');
  // 원고에 섞인 HTML(<br />, <span class="hl"> 등)과 마크다운 이스케이프(\~)
  s = s.replace(/<br\s*\/?>/g, '\n').replace(/<\/?[a-z][^>]*>/g, '').replace(/\\([~*_])/g, '$1');
  return s.replace(/\n{3,}/g, '\n\n').trim();
}
