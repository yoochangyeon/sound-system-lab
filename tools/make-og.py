#!/usr/bin/env python3
"""레슨·퀴즈마다 공유 미리보기(OG) 이미지를 만든다. 사이트 전체용 og/default.png는 make-brand.py가 만든다.

사용법(저장소 루트에서): python3 tools/make-og.py
만드는 것: public/og/lessons/<주>/<레슨>.png, public/og/quiz/<w1~w6|final>.png (1200×630)
필요한 것: Google Chrome(헤드리스로 PNG를 찍는다), 컴퓨터에 설치된 Pretendard 글꼴.
레슨 제목·질문·키워드를 고치거나 레슨을 더하면 다시 돌린다. 레슨 그림은 원고에서 신호 지도(F3) 다음에 나오는 첫 그림이다.
"""
import importlib.util
import json
import re
import subprocess
import tempfile
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
OG = ROOT / 'public' / 'og'
spec = importlib.util.spec_from_file_location('brand', ROOT / 'tools' / 'make-brand.py')
brand = importlib.util.module_from_spec(spec)
spec.loader.exec_module(brand)
INK, PAPER, LINE, FONT, glyph = brand.INK, brand.PAPER, brand.LINE, brand.FONT, brand.glyph
MUTED, FAINT = '#555b64', '#8b919a'

FIGS = json.loads((ROOT / 'src/figures/figures.json').read_text())
DEFS = re.search(r'<defs>.*</defs>', (ROOT / 'src/figures/defs.svg').read_text(), re.S).group(0)
# 그림 안 글자 규칙(src/components/fig/fig.css). rsvg는 CSS 변수를 못 읽어 글꼴을 직접 적는다
FIG_CSS = re.sub(r'font-family: var\(--font\);', "font-family: Pretendard, 'Apple SD Gothic Neo', sans-serif;",
                 '\n'.join(l for l in (ROOT / 'src/components/fig/fig.css').read_text().splitlines() if l.startswith('.fig-art svg')
                           or l.strip().startswith('font-family') or l.strip() == '}'))


def weeks():
    src = (ROOT / 'src/lib/lessons.ts').read_text()
    return {m[0]: {'no': int(m[1]), 'name': m[2], 'question': m[3]}
            for m in re.findall(r"key: '(w\d)', no: (\d), name: '([^']*)', question: '([^']*)'", src)}


def front(mdx):
    head = mdx.split('\n---', 1)[0]
    def val(k):
        m = re.search(rf'^{k}: (.*)$', head, re.M)
        if not m:
            return None
        v = m.group(1).strip()
        return json.loads(v) if v[:1] in '"[' else v.strip("'")
    return {k: val(k) for k in ('title', 'part', 'order', 'question', 'topics')}


def width(text, size):
    """글자 폭 어림. 한글 1em, 숫자·영문 0.58em, 빈칸 0.3em."""
    return size * sum(1 if ord(c) > 0x2000 else 0.3 if c == ' ' else 0.58 for c in text)


def wrap(text, size, max_w, max_lines):
    """띄어쓰기에서 줄을 나눈다. 넘치면 None."""
    lines = ['']
    for word in text.split(' '):
        cand = f'{lines[-1]} {word}'.strip()
        if width(cand, size) <= max_w:
            lines[-1] = cand
        else:
            lines.append(word)
    # 한 글자만 남은 줄(「세 / 개」)은 받지 않는다
    ok = len(lines) <= max_lines and all(width(l, size) <= max_w for l in lines) and (len(lines) == 1 or all(len(l) > 1 for l in lines))
    return lines if ok else None


def fit(text, sizes, max_w, max_lines):
    for s in sizes:
        lines = wrap(text, s, max_w, max_lines)
        if lines:
            return s, lines
    raise ValueError(f'글이 칸에 안 들어간다: {text}')


def text_block(lines, x, y, size, weight, fill, gap=1.28, spacing=0):
    out = ''
    for i, l in enumerate(lines):
        out += (f'<text x="{x}" y="{y + i * size * gap:.0f}" {FONT} font-size="{size}" font-weight="{weight}" '
                f'letter-spacing="{spacing}" fill="{fill}">{escape(l)}</text>')
    return out


def chips(labels, x, y):
    out = ''
    for label in labels:
        w = 40 + width(label, 22)
        out += (f'<rect x="{x}" y="{y}" width="{w:.0f}" height="48" rx="10" fill="#fff" stroke="{INK}" stroke-width="2"/>'
                f'<text x="{x + w / 2:.0f}" y="{y + 32}" text-anchor="middle" {FONT} font-size="22" font-weight="700" fill="{INK}">{escape(label)}</text>')
        x += w + 12
    return out


PANEL = (632, 72, 496, 486)  # 오른쪽 칸 x, y, 너비, 높이


def panel_box():
    x, y, w, h = PANEL
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="24" fill="#fff" stroke="{LINE}" stroke-width="2"/>'


def panel_fig(fig_id):
    svg = FIGS[fig_id]['svg']
    vb = re.search(r'viewBox="([^"]*)"', svg).group(1)
    inner = re.sub(r'^<svg[^>]*>', '', svg).removesuffix('</svg>')
    x, y, w, h = PANEL
    pad = 18
    return (panel_box() + f'<g class="fig-art"><svg x="{x + pad}" y="{y + pad}" width="{w - 2 * pad}" height="{h - 2 * pad}" '
            f'viewBox="{vb}">{inner}</svg></g>')


def panel_glyph():
    x, y, w, h = PANEL
    s = 4.6
    return panel_box() + f'<g transform="translate({x + w / 2 - 32 * s:.0f} {y + h / 2 - 34 * s:.0f}) scale({s})">{glyph(INK)}</g>'


def panel_quiz(big, small, items):
    x, y, w, h = PANEL
    out = panel_box()
    out += f'<text x="{x + 40}" y="{y + 132}" {FONT} font-size="112" font-weight="800" letter-spacing="-3" fill="{INK}">{escape(big)}</text>'
    out += f'<text x="{x + 44}" y="{y + 184}" {FONT} font-size="28" font-weight="600" fill="{MUTED}">{escape(small)}</text>'
    out += f'<rect x="{x + 40}" y="{y + 222}" width="{w - 80}" height="2" fill="{LINE}"/>'
    for i, item in enumerate(items):
        cy = y + 284 + i * 64
        out += f'<circle cx="{x + 52}" cy="{cy - 9}" r="8" fill="{brand.SIGNAL}"/>'
        out += f'<text x="{x + 76}" y="{cy}" {FONT} font-size="26" font-weight="700" fill="{INK}">{escape(item)}</text>'
    return out


def page(eyebrow, title, sub, chip_labels, panel):
    """왼쪽 칸: 사이트 이름, 갈래(eyebrow), 제목, 한두 줄 설명, 키워드 칩. 제목이 길면 글자를 줄여 칩 위에 들어가게 한다."""
    eyebrow_y, bottom = 204, 486  # bottom: 설명 마지막 줄이 넘지 않을 선(칩은 510부터)
    for size in [72, 64, 56, 50, 44]:
        lines = wrap(title, size, 500, 3)
        if not lines:
            continue
        title_y = eyebrow_y + 22 + size
        last = title_y + (len(lines) - 1) * size * 1.2
        sub_size, sub_lines = 0, []
        if sub:
            for ss in [32, 28, 26]:
                sub_lines = wrap(sub, ss, 500, 2)
                if sub_lines:
                    sub_size = ss
                    break
        sub_y = last + 30 + sub_size
        if not sub or sub_y + (len(sub_lines) - 1) * sub_size * 1.35 <= bottom:
            break
    else:
        raise ValueError(f'글이 칸에 안 들어간다: {title} / {sub}')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><style>{FIG_CSS}</style>{DEFS}'
            f'<rect width="1200" height="630" fill="{PAPER}"/>'
            f'<g transform="translate(80 72)"><rect width="52" height="52" rx="12" fill="{INK}"/>'
            f'<g transform="translate(26 26) scale(.64) translate(-32 -33)">{glyph("#fff")}</g></g>'
            f'<text x="148" y="108" {FONT} font-size="26" font-weight="800" fill="{INK}">뮤트 좀 풀어주세요</text>'
            f'<text x="80" y="{eyebrow_y}" {FONT} font-size="26" font-weight="700" fill="{FAINT}">{escape(eyebrow)}</text>'
            f'{text_block(lines, 76, title_y, size, 800, INK, gap=1.2, spacing=-1.5)}'
            f'{text_block(sub_lines, 80, sub_y, sub_size, 600, MUTED, gap=1.35)}'
            f'{chips(chip_labels, 80, 510)}{panel}</svg>')


CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'


def render(svg, out):
    """SVG를 1200×630 PNG로 찍는다. Chrome이 CSS·글꼴을 화면과 같게 그린다."""
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / 'og.html'
        page.write_text(f'<!doctype html><meta charset="utf-8"><style>html,body{{margin:0}}svg{{display:block}}</style>{svg}')
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
                        '--window-size=1200,630', f'--screenshot={out}', page.as_uri()], capture_output=True, check=True)


def main():
    wk = weeks()
    lessons = []
    for path in sorted((ROOT / 'src/content/lessons').glob('*/*.mdx')):
        mdx = path.read_text()
        f = front(mdx)
        figs = [i for i in re.findall(r'<Fig id="([^"]+)"', mdx) if i != 'F3']
        lid = f'{path.parent.name}/{path.stem}'
        w = wk.get(f['part'])
        eyebrow = f"{w['no']}주 · {w['no']}-{f['order']} · {w['name']}" if w else '심화(선택)'
        svg = page(eyebrow, f['title'], f['question'], [*(f['topics'] or []), '무료'], panel_fig(figs[0]) if figs else panel_glyph())
        render(svg, OG / 'lessons' / f'{lid}.png')
        lessons.append((f['part'], int(f['order']), f['title']))
    for key, w in wk.items():
        titles = [t for p, _, t in sorted(lessons) if p == key]
        svg = page(f"{w['no']}주 · 주간 퀴즈", w['name'], f"{w['question']}?", ['무료 · 로그인 없음'], panel_quiz('10문제', '8문제 이상 맞히면 통과', titles))
        render(svg, OG / 'quiz' / f'{key}.png')
    svg = page('6주 과정 · 종합 퀴즈', '종합 퀴즈', '6주 동안 배운 것을 한 번에 확인합니다.', ['무료 · 로그인 없음'],
               panel_quiz('30문제', '24문제 이상 맞히면 통과', ['1주~6주에서 주마다 5문제', '풀 때마다 바뀌는 문제']))
    render(svg, OG / 'quiz' / 'final.png')
    print(f'만들었다: 레슨 {len(lessons)}장, 퀴즈 {len(wk) + 1}장 (public/og/lessons, public/og/quiz)')


if __name__ == '__main__':
    main()
