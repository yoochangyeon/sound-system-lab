import { describe, expect, it } from 'vitest';
import { mdxToPlain } from './plain';

const alt = (id: string) => (id === 'G1' ? '고리 그림' : undefined);

describe('mdxToPlain', () => {
  it('글이 담긴 컴포넌트는 글만 남기고, 위젯·import·주석은 뺀다', () => {
    const mdx = [
      "import Term from './Term.astro';",
      '<Situation scene="찬양 중" who="인도자" quote="크게요!">',
      '  삐 소리가 난다.',
      '</Situation>',
      '',
      '---',
      '',
      '## 제목',
      '<Key label="그래서">마이크를 **MUTE**한다.</Key>',
      '<Term name="널" en="null">덜 받는 방향.</Term>',
      '<Fig id="G1" />',
      '<Fig id="G2" caption="거리가 두 배면 6 dB" />',
      '<Fig id="G3" />',
      "{/* 출처: https://example.test */}",
      '<PeqWidget client:only="react" />',
      '<Quiz client:load q="게이트는 큰 소리를 누른다." answer={false} explain="작은 소리를 닫는다." />',
      '<StepList title="순서" items={[\'**하나**: 첫째\', "둘"]} />',
      "<Compare items={[{ title: '다이내믹', text: '튼튼하다', tag: '전원 없음' }]} />",
      '크기는 <span class="hl">dB</span>로 잰다.<br />FX 1\\~4.',
    ].join('\n');
    const out = mdxToPlain(mdx, alt);
    expect(out).not.toMatch(/import|출처|PeqWidget|<|^---$/m);
    expect(out).toContain('> 상황(찬양 중, 인도자): "크게요!"\n> 삐 소리가 난다.');
    expect(out).toContain('**그래서**: 마이크를 **MUTE**한다.');
    expect(out).toContain('**널**(null): 덜 받는 방향.');
    expect(out).toContain('[그림: 고리 그림]');
    expect(out).toContain('[그림: 거리가 두 배면 6 dB]');
    expect(out).toContain('O/X 문제: 게이트는 큰 소리를 누른다. 정답 X. 작은 소리를 닫는다.');
    expect(out).toContain('**순서**\n- **하나**: 첫째\n- 둘');
    expect(out).toContain('- **다이내믹**: 튼튼하다 (전원 없음)');
    expect(out).toContain('크기는 dB로 잰다.\nFX 1~4.');
  });
});
