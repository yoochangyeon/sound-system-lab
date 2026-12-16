#!/usr/bin/env python3
"""파비콘·홈 화면 아이콘은 캐릭터 「뮤」(video/shared/character/mue-base.svg)로, OG 이미지는 로고 「뮤」 글자로 만든다(기획서 10장 '로고').

사용법(저장소 루트에서): python3 tools/make-brand.py          # 아이콘 전부와 og/default.png
                         python3 tools/make-brand.py --og     # og/default.png만
                         python3 tools/make-brand.py --reels  # 릴스 상황판 웹앱 아이콘만(video/studio/web/icons/, icon.svg)
필요한 것: Google Chrome(헤드리스로 찍는다), macOS sips(작은 PNG로 줄인다), 컴퓨터에 설치된 Pretendard 글꼴.
레슨·퀴즈마다 따로 쓰는 OG 이미지는 tools/make-og.py가 만든다(이 파일의 glyph·색을 가져다 쓴다).
헤더의 마크(src/layouts/BaseLayout.astro)는 같은 도형을 직접 적어 두었으니 도형을 고치면 같이 고친다.
"""
import re
import struct
import subprocess
import sys
import tempfile
from pathlib import Path

PUBLIC = Path(__file__).resolve().parent.parent / 'public'
INK, PAPER, LINE, SIGNAL = '#15171a', '#f9f9f9', '#e0e0e0', '#14c476'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
FONT = "font-family=\"Pretendard, 'Apple SD Gothic Neo', sans-serif\""


def glyph(fg, led=SIGNAL):
    """「뮤」: ㅁ은 MUTE 키, 가운데 점은 불빛, 아래는 ㅠ. 64 눈금."""
    return (f'<rect x="20.5" y="11.5" width="23" height="19" rx="4.5" fill="none" stroke="{fg}" stroke-width="7"/>'
            f'<rect x="10" y="39" width="44" height="7" rx="2" fill="{fg}"/>'
            f'<rect x="21" y="42" width="7" height="16" rx="2" fill="{fg}"/>'
            f'<rect x="36" y="42" width="7" height="16" rx="2" fill="{fg}"/>'
            f'<circle cx="32" cy="21" r="3.8" fill="{led}"/>')


MUE = (Path(__file__).resolve().parent.parent / 'video/shared/character/mue-base.svg').read_text()
MUE_BODY = MUE[MUE.index('>') + 1:MUE.rindex('</svg>')]


def mue_head():
    """파비콘: 뮤의 버튼 몸통만(팔·발·그림자·MUTE 글자를 빼야 16px에서도 얼굴이 보인다). 바탕은 투명."""
    body = MUE_BODY
    for drop in [r'<ellipse cx="100" cy="190"[^>]*/>', r'<ellipse cx="(?:25|175)"[^>]*/>', r'<rect x="(?:64|114)" y="160"[^>]*/>', r'<text[^>]*>MUTE</text>']:
        body = re.sub(drop, '', body)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="29 27 142 142">{body}</svg>\n'


def mue_tiny():
    """16·32px 파비콘: 같은 도형을 굵게. 눈과 불빛을 키우고 볼·입·눈빛을 뺀다(작으면 뭉개진다)."""
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="29 27 142 142">'
            f'<rect x="30" y="28" width="140" height="140" rx="34" fill="{INK}"/>'
            '<rect x="46" y="50" width="108" height="104" rx="20" fill="#c9c9c9"/>'
            '<rect x="46" y="44" width="108" height="100" rx="20" fill="#f6f6f6"/>'
            f'<rect x="68" y="56" width="64" height="16" rx="8" fill="{SIGNAL}"/>'
            f'<ellipse cx="80" cy="104" rx="11" ry="14" fill="{INK}"/><ellipse cx="120" cy="104" rx="11" ry="14" fill="{INK}"/>'
            '</svg>\n')


def mue_full():
    """홈 화면 아이콘: 회백 바탕 가운데 뮤 전신. 기기가 동그랗게 깎아도(마스크 안전 구역 80%) 팔·발이 남는 크기."""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="{PAPER}"/>'
            f'<g transform="translate(256 262) scale(1.75) translate(-100 -110)">{MUE_BODY}</g></svg>\n')


XMAS = (Path(__file__).resolve().parent.parent / 'video/shared/character/mue-xmas.svg').read_text()


def mue_profile(scale):
    """릴스 상황판 웹앱 아이콘: 인스타그램 unmute_please_ 프로필 사진(mue-xmas.svg)에서 뮤만 키운다.
    뮤(모자 방울~발, 눈금 192×234)의 가운데를 (256, 258)에 둔다. 1.9는 iOS 둥근 모서리 안, 1.65는 maskable 80% 원 안."""
    old = 'translate(256 268) scale(1.55) translate(-100 -78)'
    assert old in XMAS, 'mue-xmas.svg의 뮤 자리(transform)가 바뀌었다'
    svg = XMAS.replace(old, f'translate(256 258) scale({scale}) translate(-100 -65)')
    return svg.replace(' width="1024" height="1024"', '')


def png(svg, size, out=None, transparent=False):
    """SVG를 Chrome으로 512px에 찍고 sips로 size까지 줄인다."""
    with tempfile.TemporaryDirectory() as tmp:
        page, shot = Path(tmp) / 'icon.html', Path(tmp) / 'icon.png'
        page.write_text('<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block;width:512px;height:512px}</style>' + svg)
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=512,512',
                        *(['--default-background-color=00000000'] if transparent else []), f'--screenshot={shot}', page.as_uri()], capture_output=True, check=True)
        if size != 512:
            subprocess.run(['sips', '-z', str(size), str(size), str(shot)], capture_output=True, check=True)
        data = shot.read_bytes()
    if out:
        (PUBLIC / out).write_bytes(data)  # out 이 절대 경로면 그 자리에 쓴다
    return data


def og():
    chips, x = '', 80
    for label in ['6주 과정', '레슨 18편', '한 편 15분', '무료 · 로그인 없음']:
        w = 44 + 24 * sum(1 if ord(c) > 0x2000 else 0.3 if c == ' ' else 0.56 for c in label)
        chips += (f'<rect x="{x}" y="504" width="{w:.0f}" height="54" rx="10" fill="#fff" stroke="{INK}" stroke-width="2"/>'
                  f'<text x="{x + w / 2:.0f}" y="540" text-anchor="middle" {FONT} font-size="24" font-weight="700" fill="{INK}">{label}</text>')
        x += w + 14
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="{PAPER}"/>'
            f'<g transform="translate(80 72) scale(1.5)"><rect width="64" height="64" rx="15" fill="{INK}"/>'
            f'<g transform="translate(32 32) scale(.78) translate(-32 -33)">{glyph("#fff")}</g></g>'
            f'<text x="76" y="296" {FONT} font-size="92" font-weight="800" letter-spacing="-2" fill="{INK}">뮤트 좀 풀어주세요</text>'
            f'<text x="80" y="374" {FONT} font-size="38" font-weight="600" fill="#555b64">교회 방송실 음향을 그림과 퀴즈로 배운다</text>'
            f'<rect x="841" y="73" width="278" height="278" rx="24" fill="#fff" stroke="{LINE}" stroke-width="2"/>'
            f'<g transform="translate(868 100) scale(3.5)">{glyph(INK)}</g>'
            f'{chips}</svg>')


def render_og(svg, out):
    """OG 이미지(1200×630)를 Chrome으로 찍는다. 글자 폭·글꼴이 사이트 화면과 같다. make-og.py도 쓴다."""
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / 'og.html'
        page.write_text(f'<!doctype html><meta charset="utf-8"><style>html,body{{margin:0}}svg{{display:block}}</style>{svg}')
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
                        '--window-size=1200,630', f'--screenshot={out}', page.as_uri()], capture_output=True, check=True)


if __name__ == '__main__':
    if '--reels' in sys.argv:
        icons = PUBLIC.parent / 'video/studio/web/icons'
        icons.mkdir(exist_ok=True)
        for size, name in [(180, 'apple-touch-icon.png'), (192, 'icon-192.png'), (512, 'icon-512.png')]:
            png(mue_profile(1.9), size, icons / name)
        png(mue_profile(1.65), 512, icons / 'icon-maskable-512.png')
        (icons.parent / 'icon.svg').write_text(mue_profile(1.9) + '\n')
        print('만들었다: video/studio/web/icon.svg, icons/ apple-touch-icon.png, icon-192.png, icon-512.png, icon-maskable-512.png')
        sys.exit()
    if '--og' in sys.argv:
        render_og(og(), PUBLIC / 'og' / 'default.png')
        print('만들었다: og/default.png')
        sys.exit()
    (PUBLIC / 'favicon.svg').write_text(mue_tiny())  # 탭(16~32px)에 쓰인다
    for size, name in [(180, 'apple-touch-icon.png'), (192, 'icon-192.png'), (512, 'icon-512.png')]:
        png(mue_full(), size, name)
    # favicon.ico: 16·32·48 PNG를 그대로 묶는다
    imgs = [(s, png(mue_tiny() if s < 48 else mue_head(), s, transparent=True)) for s in (16, 32, 48)]
    head, body, offset = struct.pack('<HHH', 0, 1, len(imgs)), b'', 6 + 16 * len(imgs)
    for s, data in imgs:
        head += struct.pack('<BBBBHHII', s, s, 0, 0, 1, 32, len(data), offset)
        body += data
        offset += len(data)
    (PUBLIC / 'favicon.ico').write_bytes(head + body)
    render_og(og(), PUBLIC / 'og' / 'default.png')
    print('만들었다: favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png, og/default.png')
