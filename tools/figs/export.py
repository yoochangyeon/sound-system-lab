"""캔버스 그림 보드(tools/figs/out/Fig*.dc.html)를 사이트용 데이터로 내보낸다.

    python3 tools/figs/export.py

- 칸이 여럿인 보드(F1·F6·F30·F31·G01~G25)는 칸마다 `<보드>-<번호>`(예: G13-2), 한 장짜리(F3·D1~D5)는 `<보드>`로 낸다.
- 결과: src/figures/figures.json(그림 SVG·제목·캡션·설명·이름표), src/figures/defs.svg(보드들이 함께 쓰는 그라디언트·그림자).
- 디자인 시스템 「불빛」에는 파란 강조가 없어서 그림의 파랑(#1b64da 계열)을 먹색으로 바꾼다.
- 캔버스 보드가 정본이다. 캔버스에서 고친 보드는 read_file로 tools/figs/out/에 받은 뒤 다시 돌린다.
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / 'tools/figs/out'
OUT = ROOT / 'src/figures'

# 파랑 → 먹색(불빛 디자인 시스템). 밝은 파랑 면은 옅은 회색으로.
# 캔버스 그림의 색은 그대로 둔다(캡션·대체 글이 '파란 선'처럼 색을 말한다). 바꿀 색이 생기면 여기에 적는다.
RECOLOR: dict[str, str] = {}


def recolor(s: str) -> str:
    return re.sub(r'#[0-9a-fA-F]{6}\b', lambda m: RECOLOR.get(m.group(0).lower(), m.group(0)), s)


def text(html: str) -> str:
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', html)).strip()


def clean_svg(svg: str) -> str:
    svg = re.sub(r'\s(?:class|style|aria-\w+|onClick)="\{\{[^}]*\}\}"', '', svg)  # 캔버스 템플릿 속성
    svg = re.sub(r'\{\{[^}]*\}\}', '', svg)
    return recolor(svg)


def board_id(name: str) -> str:
    return re.match(r'Fig2?-([A-Z]\d+)-', name).group(1)


def main():
    figures, defs = {}, {}
    for f in sorted(SRC.glob('Fig*.dc.html')):
        t = f.read_text()
        bid = board_id(f.name)
        # 보드가 함께 쓰는 숨은 defs
        hidden = re.search(r'<svg width="0" height="0"[^>]*><defs>(.*?)</defs></svg>', t, re.S)
        if hidden:
            for m in re.finditer(r'<(linearGradient|radialGradient|filter|pattern|clipPath|marker|symbol)\b[^>]*\bid="([^"]+)".*?</\1>', hidden.group(1), re.S):
                defs.setdefault(m.group(2), m.group(0))
            t = t.replace(hidden.group(0), '')
        # 칸 안 svg의 defs도 모은다(F6처럼 첫 칸의 defs를 다른 칸이 빌려 쓰는 보드가 있다)
        for block in re.findall(r'<defs>(.*?)</defs>', t, re.S):
            for m in re.finditer(r'<(linearGradient|radialGradient|filter|pattern|clipPath|marker|symbol)\b[^>]*\bid="([^"]+)".*?</\1>', block, re.S):
                defs.setdefault(m.group(2), m.group(0))
        body = t[t.find('<div class="u'):]
        title = text(re.search(r'<h1[^>]*>(.*?)</h1>', body, re.S).group(1))
        cells = re.findall(r'<article class="fg-cell">(.*?)</article>', body, re.S)
        if cells:
            for i, c in enumerate([c for c in cells if '<svg' in c], 1):  # 글만 있는 칸은 뺀다
                svg = re.search(r'<svg\b.*?</svg>', c, re.S).group(0)
                h = re.search(r'<h2[^>]*>(.*?)</h2>', c, re.S)
                cap = re.search(r'<p class="t-cap">(.*?)</p>', c, re.S)
                use = re.search(r'<p class="fg-use">(.*?)</p>', c, re.S)
                alt = re.search(r'aria-label="([^"]*)"', svg)
                figures[f'{bid}-{i}'] = {
                    'board': bid, 'boardTitle': title,
                    'title': text(h.group(1)) if h else '', 'cap': text(cap.group(1)) if cap else '',
                    'use': text(use.group(1)) if use else '', 'alt': alt.group(1) if alt else '',
                    'svg': clean_svg(svg),
                }
        else:
            svg = re.search(r'<svg\b(?! width="0").*?</svg>', body, re.S).group(0)
            legend = [
                {'name': text(n), 'en': text(e or ''), 'desc': text(d)}
                for n, e, d in re.findall(
                    r'<li><b>\d+</b><div><p class="t-ui">(.*?)(?:<span class="en">(.*?)</span>)?</p><p class="t-cap">(.*?)</p>', body, re.S)
            ]
            lead = re.search(r'<p class="t-body"[^>]*>(.*?)</p>', body, re.S)
            alt = re.search(r'aria-label="([^"]*)"', svg)
            figures[bid] = {
                'board': bid, 'boardTitle': title, 'title': title, 'cap': '',
                'use': text(lead.group(1)) if lead else '', 'alt': alt.group(1) if alt else title,
                'svg': clean_svg(svg), 'legend': legend,
            }
    OUT.mkdir(exist_ok=True)
    (OUT / 'figures.json').write_text(json.dumps(figures, ensure_ascii=False, indent=0))
    (OUT / 'defs.svg').write_text(
        '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'
        + recolor(''.join(defs.values())) + '</defs></svg>\n')
    # 그림 목록(원고 쓸 때 고르는 용도)
    lines = ['# 그림 목록 (tools/figs/export.py가 만든다. 고치지 않는다)', '',
             '원고에서 `<Fig id="G13-2" />`로 부른다. 칸 번호는 보드 안에서 왼쪽 위부터 차례다.', '',
             '| id | 보드 | 제목 | 캡션 | 설명 |', '|---|---|---|---|---|']
    for k, v in figures.items():
        lines.append(f"| {k} | {v['boardTitle']} | {v['title']} | {v['cap']} | {v['use']} |".replace('\n', ' '))
    (OUT / 'README.md').write_text('\n'.join(lines) + '\n')
    print(len(figures), 'figures,', len(defs), 'defs,', round(len(json.dumps(figures)) / 1024), 'KB')


if __name__ == '__main__':
    main()
