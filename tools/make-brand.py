#!/usr/bin/env python3
"""로고 「뮤」로 파비콘·홈 화면 아이콘·OG 이미지를 만든다(기획서 10장 '로고').

사용법(저장소 루트에서): python3 tools/make-brand.py
필요한 것: rsvg-convert(brew install librsvg), 컴퓨터에 설치된 Pretendard 글꼴(OG 이미지 글자).
레슨·퀴즈마다 따로 쓰는 OG 이미지는 tools/make-og.py가 만든다(이 파일의 glyph·색을 가져다 쓴다).
헤더의 마크(src/layouts/BaseLayout.astro)는 같은 도형을 직접 적어 두었으니 도형을 고치면 같이 고친다.
"""
import struct
import subprocess
from pathlib import Path

PUBLIC = Path(__file__).resolve().parent.parent / 'public'
INK, PAPER, LINE, SIGNAL = '#15171a', '#f9f9f9', '#e0e0e0', '#14c476'
FONT = "font-family=\"Pretendard, 'Apple SD Gothic Neo', sans-serif\""


def glyph(fg, led=SIGNAL):
    """「뮤」: ㅁ은 MUTE 키, 가운데 점은 불빛, 아래는 ㅠ. 64 눈금."""
    return (f'<rect x="20.5" y="11.5" width="23" height="19" rx="4.5" fill="none" stroke="{fg}" stroke-width="7"/>'
            f'<rect x="10" y="39" width="44" height="7" rx="2" fill="{fg}"/>'
            f'<rect x="21" y="42" width="7" height="16" rx="2" fill="{fg}"/>'
            f'<rect x="36" y="42" width="7" height="16" rx="2" fill="{fg}"/>'
            f'<circle cx="32" cy="21" r="3.8" fill="{led}"/>')


def tile(rx, scale):
    """먹색 타일 위 흰 글자. rx=0이면 꽉 찬 사각형(홈 화면 아이콘은 기기가 모서리를 깎는다)."""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="{rx}" fill="{INK}"/>'
            f'<g transform="translate(32 32) scale({scale}) translate(-32 -33)">{glyph("#fff")}</g></svg>\n')


def png(svg, size, out=None):
    data = subprocess.run(['rsvg-convert', '-w', str(size), '-h', str(size)], input=svg.encode(), capture_output=True, check=True).stdout
    if out:
        (PUBLIC / out).write_bytes(data)
    return data


def og():
    chips, x = '', 80
    for label in ['EQ', '컴프레서', '게이트', '8채널 믹서', '무료 · 로그인 없음']:
        w = 44 + 24 * sum(1 if ord(c) > 0x2000 else 0.3 if c == ' ' else 0.56 for c in label)
        chips += (f'<rect x="{x}" y="504" width="{w:.0f}" height="54" rx="10" fill="#fff" stroke="{INK}" stroke-width="2"/>'
                  f'<text x="{x + w / 2:.0f}" y="540" text-anchor="middle" {FONT} font-size="24" font-weight="700" fill="{INK}">{label}</text>')
        x += w + 14
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="{PAPER}"/>'
            f'<g transform="translate(80 72) scale(1.5)"><rect width="64" height="64" rx="15" fill="{INK}"/>'
            f'<g transform="translate(32 32) scale(.78) translate(-32 -33)">{glyph("#fff")}</g></g>'
            f'<text x="76" y="296" {FONT} font-size="92" font-weight="800" letter-spacing="-2" fill="{INK}">뮤트 좀 풀어주세요</text>'
            f'<text x="80" y="374" {FONT} font-size="38" font-weight="600" fill="#555b64">교회 방송실 음향, 직접 만지고 들으며 배운다</text>'
            f'<rect x="841" y="73" width="278" height="278" rx="24" fill="#fff" stroke="{LINE}" stroke-width="2"/>'
            f'<g transform="translate(868 100) scale(3.5)">{glyph(INK)}</g>'
            f'{chips}</svg>')


if __name__ == '__main__':
    (PUBLIC / 'favicon.svg').write_text(tile(15, 0.78))
    for size, name in [(180, 'apple-touch-icon.png'), (192, 'icon-192.png'), (512, 'icon-512.png')]:
        png(tile(0, 0.7), size, name)  # 0.7: 마스크 아이콘의 안전 구역(가운데 80%) 안에 든다
    # favicon.ico: 16·32·48 PNG를 그대로 묶는다
    imgs = [(s, png(tile(15, 0.78), s)) for s in (16, 32, 48)]
    head, body, offset = struct.pack('<HHH', 0, 1, len(imgs)), b'', 6 + 16 * len(imgs)
    for s, data in imgs:
        head += struct.pack('<BBBBHHII', s, s, 0, 0, 1, 32, len(data), offset)
        body += data
        offset += len(data)
    (PUBLIC / 'favicon.ico').write_bytes(head + body)
    out = PUBLIC / 'og' / 'default.png'
    out.write_bytes(subprocess.run(['rsvg-convert', '-w', '1200', '-h', '630'], input=og().encode(), capture_output=True, check=True).stdout)
    print('만들었다: favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png, og/default.png')
