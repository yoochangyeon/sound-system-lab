#!/usr/bin/env python3
"""17편(특별 편, 예배 카메라 구도) 스토리보드 생성기. 저장소 루트에서:

    python3 video/episodes/17-camera-headroom-lookroom/tools/gen.py

틀(.claude/skills/video-storyboard/storyboard-template.html)의 <style>을 그대로 가져와
video/episodes/17-camera-headroom-lookroom/storyboard.html을 쓴다. 좌표는 영상과 같은 1080×1920이다.
틀의 <style>은 고치지 않고, 바탕색 후보는 .frame의 style 속성으로만 바꾼다.
편집자는 이 파일의 좌표(뷰파인더 틀, 삼분할 선, 사람의 눈 자리, 카메라 손잡이)를 그대로 옮겨 쓴다.
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[4]
TEMPLATE = ROOT / '.claude/skills/video-storyboard/storyboard-template.html'
OUT = ROOT / 'video/episodes/17-camera-headroom-lookroom/storyboard.html'

INK = '#15171a'
GREEN = '#14c476'
DGREEN = '#0a7548'
RED = '#f0443c'
YEL = '#ffbe1a'
M1, M2, M3 = '#eef1f4', '#c3c9d0', '#8d959f'      # 금속 세 톤
S1, S2, S3, SOL = '#fde4d3', '#f5c9ad', '#dc9f82', '#7a4636'  # 살갗 세 톤 + 윤곽(09편 기준)
HAIR = '#3b2a22'

# 바탕색 후보(정할 것 1). 기본값은 후보 1
BG = {1: '#15171a', 2: '#555b64', 3: '#15171a'}
BG_DEFAULT = 1

# 뷰파인더(16:9) 화면: x 90~990, y 430~936. 삼분할 선
VX, VY, VW, VH = 90, 430, 900, 506
X1, X2 = VX + VW / 3, VX + VW * 2 / 3          # 390, 690
Y1, Y2 = round(VY + VH / 3), round(VY + VH * 2 / 3)  # 599, 767
CY = VY + VH / 2                                # 683, 화면 가운데

DEFS = f'''<defs>
<filter id="sh2" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#15171a" flood-opacity="0.22"/></filter>
<filter id="sh3" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#15171a" flood-opacity="0.35"/></filter>
<clipPath id="vf"><rect x="{VX}" y="{VY}" width="{VW}" height="{VH}"/></clipPath>
<clipPath id="pn"><rect x="60" y="400" width="960" height="880" rx="40"/></clipPath>
</defs>'''


def T(x, y, s, size=34, w=700, fill=INK, anchor='start', extra=''):
    return f'<text x="{x:.0f}" y="{y:.0f}" font-size="{size}" font-weight="{w}" fill="{fill}" text-anchor="{anchor}" {extra}>{s}</text>'


def text_w(s, size):
    return sum(0.95 if ord(ch) > 0x1100 else 0.58 for ch in s) * size


def tag(x, y, s, kind='ink', size=32):
    """딱지(떠 있는 것, 그림자 3단). kind: ink, green, red, yellow(노란 면 + 먹색 글자), white"""
    w = int(text_w(s, size)) + 44
    fill, col = {'ink': (INK, '#fff'), 'green': (DGREEN, '#fff'), 'red': (RED, '#fff'),
                 'yellow': (YEL, INK), 'white': ('#fff', INK)}[kind]
    stroke = f'stroke="{INK}" stroke-width="3"' if kind == 'white' else ''
    return (f'<g filter="url(#sh3)"><rect x="{x:.0f}" y="{y:.0f}" width="{w}" height="{size + 26}" rx="{(size + 26) // 2}" fill="{fill}" {stroke}/>'
            + T(x + w / 2, y + size + 4, s, size, 700, col, 'middle') + '</g>')


def badge(x, y, n, r=38):
    return (f'<g filter="url(#sh3)"><circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" fill="{YEL}" stroke="{INK}" stroke-width="4"/>'
            + T(x, y + r * 0.42, str(n), int(r * 1.2), 900, INK, 'middle') + '</g>')


def check(x, y, r=32, col=DGREEN):
    return (f'<g filter="url(#sh3)"><circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" fill="{col}" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M{x - r * 0.45:.0f} {y:.0f} L{x - r * 0.1:.0f} {y + r * 0.35:.0f} L{x + r * 0.5:.0f} {y - r * 0.35:.0f}" fill="none" stroke="#fff" stroke-width="{r * 0.22:.0f}" stroke-linecap="round" stroke-linejoin="round"/></g>')


def cross(x, y, r=30):
    return (f'<g filter="url(#sh3)"><circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" fill="{RED}" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M{x - r * 0.38:.0f} {y - r * 0.38:.0f} L{x + r * 0.38:.0f} {y + r * 0.38:.0f} M{x + r * 0.38:.0f} {y - r * 0.38:.0f} L{x - r * 0.38:.0f} {y + r * 0.38:.0f}" stroke="#fff" stroke-width="{r * 0.22:.0f}" stroke-linecap="round"/></g>')


def arrow(x1, y1, x2, y2, col=YEL, w=10):
    """곧은 화살표 하나(움직이는 동안만 보인다)"""
    import math
    a = math.atan2(y2 - y1, x2 - x1)
    hx, hy = x2 - 30 * math.cos(a), y2 - 30 * math.sin(a)
    px, py = -math.sin(a), math.cos(a)
    return (f'<path d="M{x1:.0f} {y1:.0f} L{hx:.0f} {hy:.0f}" stroke="{INK}" stroke-width="{w + 6}" stroke-linecap="round"/>'
            f'<path d="M{x1:.0f} {y1:.0f} L{hx:.0f} {hy:.0f}" stroke="{col}" stroke-width="{w}" stroke-linecap="round"/>'
            f'<path d="M{x2:.0f} {y2:.0f} L{hx + 18 * px:.0f} {hy + 18 * py:.0f} L{hx - 18 * px:.0f} {hy - 18 * py:.0f}Z" fill="{col}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>')


def ring(x, y, w, h, dash=False, col=YEL):
    d = 'stroke-dasharray="18 12"' if dash else ''
    return f'<rect x="{x:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h:.0f}" rx="14" fill="none" stroke="{col}" stroke-width="8" {d}/>'


# ---------- 사람(그림의 기준. 영상에서는 3D로 빚는다, 기획서 「사람 그림」) ----------

def legs_front(ex, ey, H, pants='#3a3f45'):
    """서 있는 다리 둘(정면). 엉덩이 ey+3.2H, 발 ey+6.6H"""
    W = 0.78 * H
    hip, foot = ey + 3.2 * H, ey + 6.6 * H
    return (f'<path d="M{ex - 0.62 * W:.0f} {hip:.0f} L{ex - 0.55 * W:.0f} {foot:.0f} L{ex - 0.08 * W:.0f} {foot:.0f} L{ex - 0.04 * W:.0f} {hip + 0.6 * H:.0f} '
            f'L{ex + 0.04 * W:.0f} {hip + 0.6 * H:.0f} L{ex + 0.08 * W:.0f} {foot:.0f} L{ex + 0.55 * W:.0f} {foot:.0f} L{ex + 0.62 * W:.0f} {hip:.0f}Z" fill="{pants}" stroke="{INK}" stroke-width="2.5"/>'
            f'<path d="M{ex - 0.62 * W:.0f} {foot:.0f} h{0.6 * W:.0f} v{0.16 * H:.0f} h-{0.7 * W:.0f}Z M{ex + 0.02 * W:.0f} {foot:.0f} h{0.6 * W:.0f} l{0.1 * W:.0f} {0.16 * H:.0f} h-{0.7 * W:.0f}Z" fill="{INK}"/>')


def pastor(ex, ey, H, talk=True, stand=True, full=False):
    """정면으로 서서 말하는 사람(목사님). (ex, ey) = 두 눈 가운데. H = 머리 높이(정수리~턱 약 1.1H).
    정수리(머리카락 끝) = ey − 0.62H, 턱 = ey + 0.57H. 앞에 일반 마이크 스탠드"""
    W = 0.78 * H
    sy = ey + 0.8 * H  # 어깨
    g = ''
    if full:
        g += legs_front(ex, ey, H)
    bottom = ey + 3.3 * H if full else ey + 6 * H
    # 재킷
    g += (f'<path d="M{ex - 1.38 * W:.0f} {sy + 0.35 * H:.0f} Q{ex - 1.32 * W:.0f} {sy - 0.02 * H:.0f} {ex - 0.5 * W:.0f} {sy - 0.08 * H:.0f} '
          f'L{ex + 0.5 * W:.0f} {sy - 0.08 * H:.0f} Q{ex + 1.32 * W:.0f} {sy - 0.02 * H:.0f} {ex + 1.38 * W:.0f} {sy + 0.35 * H:.0f} '
          f'L{ex + 1.42 * W:.0f} {bottom:.0f} L{ex - 1.42 * W:.0f} {bottom:.0f}Z" fill="#4b5058" stroke="{INK}" stroke-width="3"/>')
    g += f'<path d="M{ex + 0.9 * W:.0f} {sy + 0.2 * H:.0f} L{ex + 1.0 * W:.0f} {bottom:.0f}" stroke="#3a3f45" stroke-width="3"/>'
    # 셔츠 V와 깃
    g += (f'<path d="M{ex - 0.34 * W:.0f} {sy - 0.08 * H:.0f} L{ex:.0f} {sy + 1.0 * H:.0f} L{ex + 0.34 * W:.0f} {sy - 0.08 * H:.0f}Z" fill="#f4f6f8" stroke="{INK}" stroke-width="2.5"/>'
          f'<path d="M{ex - 0.3 * W:.0f} {sy - 0.12 * H:.0f} L{ex - 0.04 * W:.0f} {sy + 0.18 * H:.0f} L{ex - 0.36 * W:.0f} {sy + 0.12 * H:.0f}Z M{ex + 0.3 * W:.0f} {sy - 0.12 * H:.0f} L{ex + 0.04 * W:.0f} {sy + 0.18 * H:.0f} L{ex + 0.36 * W:.0f} {sy + 0.12 * H:.0f}Z" fill="#fff" stroke="{INK}" stroke-width="2"/>')
    # 목
    g += f'<path d="M{ex - 0.2 * W:.0f} {ey + 0.38 * H:.0f} L{ex - 0.22 * W:.0f} {sy:.0f} Q{ex:.0f} {sy + 0.1 * H:.0f} {ex + 0.22 * W:.0f} {sy:.0f} L{ex + 0.2 * W:.0f} {ey + 0.38 * H:.0f}Z" fill="{S3}" stroke="{SOL}" stroke-width="2.5"/>'
    # 귀, 머리
    for sx in (-1, 1):
        g += f'<ellipse cx="{ex + sx * 0.5 * W:.0f}" cy="{ey + 0.06 * H:.0f}" rx="{0.1 * W:.0f}" ry="{0.16 * H:.0f}" fill="{S2}" stroke="{SOL}" stroke-width="2.5"/>'
    g += f'<ellipse cx="{ex:.0f}" cy="{ey + 0.02 * H:.0f}" rx="{0.5 * W:.0f}" ry="{0.55 * H:.0f}" fill="{S2}" stroke="{SOL}" stroke-width="3"/>'
    g += f'<ellipse cx="{ex - 0.16 * W:.0f}" cy="{ey - 0.12 * H:.0f}" rx="{0.22 * W:.0f}" ry="{0.24 * H:.0f}" fill="{S1}" opacity="0.8"/>'
    g += f'<path d="M{ex + 0.2 * W:.0f} {ey + 0.42 * H:.0f} Q{ex:.0f} {ey + 0.6 * H:.0f} {ex - 0.2 * W:.0f} {ey + 0.42 * H:.0f}" fill="none" stroke="{S3}" stroke-width="3"/>'
    # 머리카락(옆 가르마)
    g += (f'<path d="M{ex - 0.53 * W:.0f} {ey + 0.02 * H:.0f} Q{ex - 0.6 * W:.0f} {ey - 0.62 * H:.0f} {ex - 0.02 * W:.0f} {ey - 0.62 * H:.0f} '
          f'Q{ex + 0.6 * W:.0f} {ey - 0.62 * H:.0f} {ex + 0.53 * W:.0f} {ey - 0.04 * H:.0f} Q{ex + 0.46 * W:.0f} {ey - 0.34 * H:.0f} {ex + 0.1 * W:.0f} {ey - 0.38 * H:.0f} '
          f'Q{ex - 0.28 * W:.0f} {ey - 0.4 * H:.0f} {ex - 0.44 * W:.0f} {ey - 0.22 * H:.0f} Q{ex - 0.5 * W:.0f} {ey - 0.1 * H:.0f} {ex - 0.53 * W:.0f} {ey + 0.02 * H:.0f}Z" fill="{HAIR}" stroke="{INK}" stroke-width="2"/>')
    # 눈썹, 눈, 코, 입
    for sx in (-1, 1):
        g += f'<path d="M{ex + sx * 0.1 * W:.0f} {ey - 0.14 * H:.0f} Q{ex + sx * 0.2 * W:.0f} {ey - 0.18 * H:.0f} {ex + sx * 0.31 * W:.0f} {ey - 0.13 * H:.0f}" fill="none" stroke="{HAIR}" stroke-width="{max(2, 0.04 * H):.0f}" stroke-linecap="round"/>'
        g += f'<ellipse cx="{ex + sx * 0.2 * W:.0f}" cy="{ey:.0f}" rx="{0.06 * W:.1f}" ry="{0.05 * H:.1f}" fill="#2b211c"/>'
    g += f'<path d="M{ex + 0.01 * W:.0f} {ey + 0.06 * H:.0f} Q{ex + 0.09 * W:.0f} {ey + 0.2 * H:.0f} {ex - 0.03 * W:.0f} {ey + 0.22 * H:.0f}" fill="none" stroke="{S3}" stroke-width="{max(2, 0.03 * H):.0f}" stroke-linecap="round"/>'
    if talk:
        g += f'<ellipse cx="{ex:.0f}" cy="{ey + 0.34 * H:.0f}" rx="{0.12 * W:.0f}" ry="{0.05 * H:.0f}" fill="#8e3b33" stroke="{SOL}" stroke-width="2"/>'
    else:
        g += f'<path d="M{ex - 0.12 * W:.0f} {ey + 0.33 * H:.0f} Q{ex:.0f} {ey + 0.38 * H:.0f} {ex + 0.12 * W:.0f} {ey + 0.33 * H:.0f}" fill="none" stroke="#8e3b33" stroke-width="3"/>'
    # 마이크 스탠드(일반 스탠드, 턱 아래 앞)
    if stand:
        mx, my = ex + 0.16 * W, ey + 0.66 * H
        foot = ey + 6.6 * H if full else ey + 6 * H
        g += f'<path d="M{ex + 0.75 * W:.0f} {ey + 1.6 * H:.0f} L{ex + 0.75 * W:.0f} {foot:.0f}" stroke="{M3}" stroke-width="{max(4, 0.1 * W):.0f}"/>'
        g += f'<path d="M{ex + 0.75 * W:.0f} {ey + 1.6 * H:.0f} L{mx + 0.1 * W:.0f} {my + 0.2 * H:.0f}" stroke="{INK}" stroke-width="{max(3, 0.08 * W):.0f}" stroke-linecap="round"/>'
        g += f'<path d="M{mx:.0f} {my:.0f} L{mx + 0.2 * W:.0f} {my + 0.42 * H:.0f}" stroke="#2d3138" stroke-width="{max(4, 0.13 * W):.0f}" stroke-linecap="round"/>'
        g += f'<circle cx="{mx:.0f}" cy="{my:.0f}" r="{max(4, 0.12 * W):.0f}" fill="{M2}" stroke="{INK}" stroke-width="2.5"/>'
        if full:
            g += f'<path d="M{ex + 0.75 * W - 0.6 * H:.0f} {foot + 0.15 * H:.0f} L{ex + 0.75 * W:.0f} {foot - 0.1 * H:.0f} L{ex + 0.75 * W + 0.6 * H:.0f} {foot + 0.15 * H:.0f}" fill="none" stroke="{INK}" stroke-width="3"/>'
    return g


def singer(hx, ey, H, turn=0.6, full=False):
    """왼쪽(화면 왼쪽)을 보며 노래하는 싱어. hx = 머리 가운데, ey = 눈높이.
    turn 0 = 정면, 1 = 옆얼굴. 손에 든 마이크"""
    W = 0.78 * H
    sy = ey + 0.8 * H
    t = turn
    g = ''
    if full:
        g += legs_front(hx + 0.1 * W, ey, H, '#2d3138')
    bottom = ey + 3.3 * H if full else ey + 6 * H
    # 뒤로 내린 머리카락(몸 뒤)
    g += f'<path d="M{hx - 0.3 * W:.0f} {ey - 0.3 * H:.0f} Q{hx + 0.75 * W:.0f} {ey - 0.5 * H:.0f} {hx + 0.62 * W:.0f} {sy + 0.4 * H:.0f} L{hx + 0.1 * W:.0f} {sy + 0.3 * H:.0f}Z" fill="{HAIR}" stroke="{INK}" stroke-width="2"/>'
    # 몸(조금 돌아선 니트)
    g += (f'<path d="M{hx - 1.15 * W:.0f} {sy + 0.4 * H:.0f} Q{hx - 1.05 * W:.0f} {sy - 0.02 * H:.0f} {hx - 0.35 * W:.0f} {sy - 0.08 * H:.0f} '
          f'L{hx + 0.55 * W:.0f} {sy - 0.08 * H:.0f} Q{hx + 1.4 * W:.0f} {sy:.0f} {hx + 1.45 * W:.0f} {sy + 0.4 * H:.0f} '
          f'L{hx + 1.5 * W:.0f} {bottom:.0f} L{hx - 1.2 * W:.0f} {bottom:.0f}Z" fill="#6d4c6e" stroke="{INK}" stroke-width="3"/>')
    g += f'<path d="M{hx - 0.3 * W:.0f} {sy - 0.06 * H:.0f} Q{hx + 0.05 * W:.0f} {sy + 0.3 * H:.0f} {hx + 0.45 * W:.0f} {sy - 0.06 * H:.0f}" fill="none" stroke="{INK}" stroke-width="2.5"/>'
    # 목, 귀, 머리
    g += f'<path d="M{hx - 0.12 * W:.0f} {ey + 0.38 * H:.0f} L{hx - 0.16 * W:.0f} {sy:.0f} L{hx + 0.3 * W:.0f} {sy:.0f} L{hx + 0.26 * W:.0f} {ey + 0.38 * H:.0f}Z" fill="{S3}" stroke="{SOL}" stroke-width="2.5"/>'
    g += f'<ellipse cx="{hx:.0f}" cy="{ey + 0.02 * H:.0f}" rx="{0.5 * W:.0f}" ry="{0.55 * H:.0f}" fill="{S2}" stroke="{SOL}" stroke-width="3"/>'
    g += f'<ellipse cx="{hx - 0.1 * W:.0f}" cy="{ey - 0.1 * H:.0f}" rx="{0.24 * W:.0f}" ry="{0.24 * H:.0f}" fill="{S1}" opacity="0.8"/>'
    # 코(왼쪽으로 돌수록 머리 윤곽 밖으로)
    nx = hx - (0.28 + 0.26 * t) * W
    g += f'<path d="M{nx + 0.06 * W:.0f} {ey - 0.04 * H:.0f} L{nx - 0.06 * W:.0f} {ey + 0.2 * H:.0f} L{nx + 0.08 * W:.0f} {ey + 0.23 * H:.0f}" fill="{S2}" stroke="{SOL}" stroke-width="2.5" stroke-linejoin="round"/>'
    ear = hx + (0.12 + 0.2 * t) * W
    g += f'<ellipse cx="{ear:.0f}" cy="{ey + 0.06 * H:.0f}" rx="{0.09 * W:.0f}" ry="{0.15 * H:.0f}" fill="{S2}" stroke="{SOL}" stroke-width="2.5"/>'
    # 앞머리
    g += (f'<path d="M{hx - 0.52 * W:.0f} {ey - 0.05 * H:.0f} Q{hx - 0.55 * W:.0f} {ey - 0.62 * H:.0f} {hx:.0f} {ey - 0.62 * H:.0f} '
          f'Q{hx + 0.58 * W:.0f} {ey - 0.6 * H:.0f} {hx + 0.52 * W:.0f} {ey + 0.1 * H:.0f} Q{ear - 0.05 * W:.0f} {ey - 0.25 * H:.0f} {hx - 0.1 * W:.0f} {ey - 0.36 * H:.0f} '
          f'Q{hx - 0.4 * W:.0f} {ey - 0.3 * H:.0f} {hx - 0.52 * W:.0f} {ey - 0.05 * H:.0f}Z" fill="{HAIR}" stroke="{INK}" stroke-width="2"/>')
    # 눈(보는 쪽으로), 눈썹, 노래하는 입
    e1 = hx - (0.14 + 0.18 * t) * W
    g += f'<ellipse cx="{e1:.0f}" cy="{ey:.0f}" rx="{0.055 * W:.1f}" ry="{0.05 * H:.1f}" fill="#2b211c"/>'
    g += f'<path d="M{e1 - 0.1 * W:.0f} {ey - 0.13 * H:.0f} Q{e1:.0f} {ey - 0.18 * H:.0f} {e1 + 0.1 * W:.0f} {ey - 0.13 * H:.0f}" fill="none" stroke="{HAIR}" stroke-width="{max(2, 0.035 * H):.0f}" stroke-linecap="round"/>'
    if t < 0.85:
        e2 = hx + (0.24 - 0.2 * t) * W
        g += f'<ellipse cx="{e2:.0f}" cy="{ey:.0f}" rx="{0.045 * W:.1f}" ry="{0.05 * H:.1f}" fill="#2b211c"/>'
    mxo = hx - (0.18 + 0.22 * t) * W
    g += f'<ellipse cx="{mxo:.0f}" cy="{ey + 0.35 * H:.0f}" rx="{0.08 * W:.0f}" ry="{0.07 * H:.0f}" fill="#8e3b33" stroke="{SOL}" stroke-width="2"/>'
    # 손에 든 마이크와 손
    mhx, mhy = mxo - 0.28 * W, ey + 0.5 * H
    g += f'<path d="M{mhx:.0f} {mhy:.0f} L{mhx + 0.3 * W:.0f} {mhy + 0.75 * H:.0f}" stroke="#2d3138" stroke-width="{max(5, 0.15 * W):.0f}" stroke-linecap="round"/>'
    g += f'<circle cx="{mhx:.0f}" cy="{mhy:.0f}" r="{max(5, 0.13 * W):.0f}" fill="{M2}" stroke="{INK}" stroke-width="2.5"/>'
    g += f'<path d="M{hx - 1.1 * W:.0f} {sy + 0.5 * H:.0f} Q{hx - 0.9 * W:.0f} {mhy + 1.1 * H:.0f} {mhx + 0.22 * W:.0f} {mhy + 0.62 * H:.0f}" fill="none" stroke="#6d4c6e" stroke-width="{max(6, 0.28 * W):.0f}" stroke-linecap="round"/>'
    g += f'<ellipse cx="{mhx + 0.22 * W:.0f}" cy="{mhy + 0.6 * H:.0f}" rx="{0.13 * W:.0f}" ry="{0.11 * H:.0f}" fill="{S2}" stroke="{SOL}" stroke-width="2.5"/>'
    return g


def leader(hx, ey, H, step=0.0, legs=True):
    """화면 오른쪽으로 걸어가는 인도자(옆모습). hx = 머리 가운데, ey = 눈높이.
    step −1~1 = 걸음(앞발이 나간 정도). 한 손에 마이크"""
    W = 0.78 * H
    sy = ey + 0.8 * H
    hip, knee, foot = ey + 3.2 * H, ey + 4.9 * H, ey + 6.6 * H
    g = ''
    if legs:
        for k, col in ((-1, '#2d3138'), (1, '#3a3f45')):
            fx = hx + k * step * 0.9 * H + 0.1 * W
            kx = hx + k * step * 0.45 * H + 0.15 * W
            g += f'<path d="M{hx:.0f} {hip:.0f} L{kx:.0f} {knee:.0f} L{fx:.0f} {foot:.0f}" fill="none" stroke="{col}" stroke-width="{0.42 * W:.0f}" stroke-linecap="round" stroke-linejoin="round"/>'
            g += f'<path d="M{fx - 0.15 * W:.0f} {foot:.0f} h{0.55 * W:.0f} v{0.14 * H:.0f} h-{0.6 * W:.0f}Z" fill="{INK}"/>'
    bottom = hip + 0.3 * H if legs else ey + 6 * H
    # 뒤로 흔드는 팔
    g += f'<path d="M{hx - 0.05 * W:.0f} {sy + 0.3 * H:.0f} L{hx - 0.35 * W - step * 0.3 * H:.0f} {sy + 2.2 * H:.0f}" stroke="#4d6070" stroke-width="{0.34 * W:.0f}" stroke-linecap="round"/>'
    g += f'<circle cx="{hx - 0.35 * W - step * 0.3 * H:.0f}" cy="{sy + 2.3 * H:.0f}" r="{0.15 * W:.0f}" fill="{S2}" stroke="{SOL}" stroke-width="2"/>'
    # 몸(옆), 셔츠
    g += (f'<path d="M{hx - 0.55 * W:.0f} {sy + 0.1 * H:.0f} Q{hx - 0.5 * W:.0f} {sy - 0.08 * H:.0f} {hx:.0f} {sy - 0.08 * H:.0f} Q{hx + 0.62 * W:.0f} {sy - 0.05 * H:.0f} {hx + 0.62 * W:.0f} {sy + 0.4 * H:.0f} '
          f'L{hx + 0.55 * W:.0f} {bottom:.0f} L{hx - 0.6 * W:.0f} {bottom:.0f}Z" fill="#5a6b7a" stroke="{INK}" stroke-width="3"/>')
    # 목, 머리(오른쪽을 본다)
    g += f'<path d="M{hx - 0.12 * W:.0f} {ey + 0.38 * H:.0f} L{hx - 0.1 * W:.0f} {sy:.0f} L{hx + 0.24 * W:.0f} {sy:.0f} L{hx + 0.2 * W:.0f} {ey + 0.38 * H:.0f}Z" fill="{S3}" stroke="{SOL}" stroke-width="2.5"/>'
    g += f'<ellipse cx="{hx:.0f}" cy="{ey + 0.02 * H:.0f}" rx="{0.5 * W:.0f}" ry="{0.55 * H:.0f}" fill="{S2}" stroke="{SOL}" stroke-width="3"/>'
    nx = hx + 0.5 * W
    g += f'<path d="M{nx - 0.04 * W:.0f} {ey - 0.04 * H:.0f} L{nx + 0.1 * W:.0f} {ey + 0.2 * H:.0f} L{nx - 0.06 * W:.0f} {ey + 0.24 * H:.0f}" fill="{S2}" stroke="{SOL}" stroke-width="2.5" stroke-linejoin="round"/>'
    g += f'<ellipse cx="{hx - 0.12 * W:.0f}" cy="{ey + 0.06 * H:.0f}" rx="{0.1 * W:.0f}" ry="{0.15 * H:.0f}" fill="{S2}" stroke="{SOL}" stroke-width="2.5"/>'
    g += (f'<path d="M{hx - 0.52 * W:.0f} {ey + 0.1 * H:.0f} Q{hx - 0.58 * W:.0f} {ey - 0.62 * H:.0f} {hx + 0.05 * W:.0f} {ey - 0.6 * H:.0f} '
          f'Q{hx + 0.55 * W:.0f} {ey - 0.55 * H:.0f} {hx + 0.5 * W:.0f} {ey - 0.2 * H:.0f} Q{hx + 0.1 * W:.0f} {ey - 0.3 * H:.0f} {hx - 0.25 * W:.0f} {ey - 0.12 * H:.0f} '
          f'Q{hx - 0.4 * W:.0f} {ey:.0f} {hx - 0.52 * W:.0f} {ey + 0.1 * H:.0f}Z" fill="{HAIR}" stroke="{INK}" stroke-width="2"/>')
    g += f'<ellipse cx="{hx + 0.3 * W:.0f}" cy="{ey:.0f}" rx="{0.05 * W:.1f}" ry="{0.05 * H:.1f}" fill="#2b211c"/>'
    g += f'<path d="M{hx + 0.22 * W:.0f} {ey - 0.13 * H:.0f} L{hx + 0.4 * W:.0f} {ey - 0.14 * H:.0f}" stroke="{HAIR}" stroke-width="{max(2, 0.035 * H):.0f}" stroke-linecap="round"/>'
    g += f'<path d="M{hx + 0.3 * W:.0f} {ey + 0.34 * H:.0f} L{hx + 0.44 * W:.0f} {ey + 0.33 * H:.0f}" stroke="#8e3b33" stroke-width="3" stroke-linecap="round"/>'
    # 앞팔과 마이크(입 아래 앞)
    mhx, mhy = hx + 0.62 * W, ey + 0.55 * H
    g += f'<path d="M{hx + 0.15 * W:.0f} {sy + 0.3 * H:.0f} L{hx + 0.3 * W:.0f} {sy + 1.3 * H:.0f} L{mhx + 0.1 * W:.0f} {mhy + 0.75 * H:.0f}" fill="none" stroke="#5a6b7a" stroke-width="{0.34 * W:.0f}" stroke-linecap="round" stroke-linejoin="round"/>'
    g += f'<path d="M{mhx:.0f} {mhy:.0f} L{mhx + 0.12 * W:.0f} {mhy + 0.8 * H:.0f}" stroke="#2d3138" stroke-width="{max(5, 0.15 * W):.0f}" stroke-linecap="round"/>'
    g += f'<circle cx="{mhx:.0f}" cy="{mhy:.0f}" r="{max(5, 0.13 * W):.0f}" fill="{M2}" stroke="{INK}" stroke-width="2.5"/>'
    g += f'<ellipse cx="{mhx + 0.1 * W:.0f}" cy="{mhy + 0.72 * H:.0f}" rx="{0.14 * W:.0f}" ry="{0.11 * H:.0f}" fill="{S2}" stroke="{SOL}" stroke-width="2.5"/>'
    return g


def music_stand(x, y, s=1.0):
    """보면대: 비스듬한 악보판 + 기둥 + 다리 셋. (x, y) = 판 가운데"""
    return (f'<g filter="url(#sh2)"><path d="M{x - 70 * s:.0f} {y - 40 * s:.0f} L{x + 70 * s:.0f} {y - 52 * s:.0f} L{x + 76 * s:.0f} {y + 40 * s:.0f} L{x - 64 * s:.0f} {y + 50 * s:.0f}Z" fill="#fff" stroke="{INK}" stroke-width="3"/>'
            + ''.join(f'<path d="M{x - 50 * s:.0f} {y + (-22 + 16 * i) * s:.0f} L{x + 52 * s:.0f} {y + (-30 + 16 * i) * s:.0f}" stroke="{M3}" stroke-width="2"/>' for i in range(4))
            + f'<path d="M{x + 4 * s:.0f} {y + 46 * s:.0f} L{x + 4 * s:.0f} {y + 250 * s:.0f} M{x + 4 * s:.0f} {y + 250 * s:.0f} L{x - 50 * s:.0f} {y + 285 * s:.0f} M{x + 4 * s:.0f} {y + 250 * s:.0f} L{x + 58 * s:.0f} {y + 285 * s:.0f}" stroke="{INK}" stroke-width="{5 * s:.1f}" stroke-linecap="round"/></g>')


# ---------- 조작부: 방송 카메라(뒤에서 본 모습) ----------

def camera_rear(cx, ty, s=0.75, pan=0.0, bar_dx=0, bar_dy=0, zoom=None, move=None):
    """삼각대 위 방송 카메라를 조작하는 사람 자리에서 본 모습. 로고·모델명·화면 UI 없음.
    pan −1~1: 몸통이 돌아간 정도(옆면이 보인다). bar_dx·bar_dy: 팬 바 끝이 옮겨 간 양(px).
    zoom: 'T'(당김)·'W'(넓게) 단추가 눌림. move: 몸통 위 화살표('down' 숙이기, 'up' 들기, 'left'·'right' 팬)"""
    g = '<g clip-path="url(#pn)">'
    # 다리 셋(바닥에 붙음, 그림자 없음). 판 아래로 나가는 다리 끝은 판에서 잘린다
    hy = ty + 198 * s
    for dx, dy in ((-190, 300), (190, 300), (12, 330)):
        g += f'<path d="M{cx:.0f} {hy:.0f} L{cx + dx * s:.0f} {hy + dy * s:.0f}" stroke="#3a3f45" stroke-width="{16 * s:.0f}" stroke-linecap="round"/>'
    g += f'<g filter="url(#sh2)">'
    # 헤드(유압 헤드)
    g += f'<rect x="{cx - 72 * s:.0f}" y="{ty + 150 * s:.0f}" width="{144 * s:.0f}" height="{52 * s:.0f}" rx="{12 * s:.0f}" fill="{M2}" stroke="{INK}" stroke-width="3"/>'
    g += f'<rect x="{cx - 92 * s:.0f}" y="{ty + 132 * s:.0f}" width="{184 * s:.0f}" height="{20 * s:.0f}" fill="{M3}" stroke="{INK}" stroke-width="2.5"/>'
    # 몸통(뒷면) + 돌아간 만큼 옆면
    ox = pan * 26 * s
    if abs(pan) > 0.05:
        sx = cx + (120 * s if pan > 0 else -120 * s) + ox
        side = 46 * s * abs(pan) * (1 if pan > 0 else -1)
        g += f'<path d="M{sx:.0f} {ty + 6 * s:.0f} L{sx + side:.0f} {ty + 20 * s:.0f} L{sx + side:.0f} {ty + 120 * s:.0f} L{sx:.0f} {ty + 132 * s:.0f}Z" fill="#3a3f45" stroke="{INK}" stroke-width="2.5"/>'
    g += f'<rect x="{cx - 120 * s + ox:.0f}" y="{ty:.0f}" width="{240 * s:.0f}" height="{132 * s:.0f}" rx="{18 * s:.0f}" fill="#4b5058" stroke="{INK}" stroke-width="3"/>'
    g += f'<rect x="{cx - 98 * s + ox:.0f}" y="{ty + 20 * s:.0f}" width="{124 * s:.0f}" height="{80 * s:.0f}" rx="{8 * s:.0f}" fill="#2d3138" stroke="{INK}" stroke-width="2"/>'
    g += f'<rect x="{cx + 44 * s + ox:.0f}" y="{ty + 30 * s:.0f}" width="{56 * s:.0f}" height="{24 * s:.0f}" rx="{6 * s:.0f}" fill="#3a3f45"/>'
    # 위 손잡이
    g += f'<path d="M{cx - 80 * s + ox:.0f} {ty + 2 * s:.0f} L{cx - 80 * s + ox:.0f} {ty - 34 * s:.0f} L{cx + 70 * s + ox:.0f} {ty - 34 * s:.0f} L{cx + 70 * s + ox:.0f} {ty + 2 * s:.0f}" fill="none" stroke="#3a3f45" stroke-width="{16 * s:.0f}" stroke-linejoin="round"/>'
    g += '</g>'
    # 팬 바(손으로 움직이는 것, 그림자 3단)
    bx0, by0 = cx + 60 * s, ty + 178 * s
    ex, ey = cx + 330 * s + bar_dx, ty + 250 * s + bar_dy
    gx, gy = bx0 + (ex - bx0) * 0.72, by0 + (ey - by0) * 0.72
    g += f'<g filter="url(#sh3)"><path d="M{bx0:.0f} {by0:.0f} L{ex:.0f} {ey:.0f}" stroke="{INK}" stroke-width="{20 * s:.0f}" stroke-linecap="round"/>'
    g += f'<path d="M{gx:.0f} {gy:.0f} L{ex:.0f} {ey:.0f}" stroke="#2d3138" stroke-width="{34 * s:.0f}" stroke-linecap="round"/>'
    # 줌 단추(T·W). 실제 기기 화면이 아니라 손잡이 위 단추 두 개
    zx, zy = gx + (ex - gx) * 0.4, gy + (ey - gy) * 0.4 - 26 * s
    for i, k in enumerate(('W', 'T')):
        on = zoom == k
        g += f'<rect x="{zx - 34 * s + i * 36 * s:.0f}" y="{zy - 14 * s:.0f}" width="{32 * s:.0f}" height="{26 * s:.0f}" rx="{6 * s:.0f}" fill="{YEL if on else M2}" stroke="{INK}" stroke-width="2"/>'
        g += T(zx - 18 * s + i * 36 * s, zy + 6 * s, k, int(20 * s) + 4, 800, INK, 'middle')
    g += '</g>'
    if move:
        mx, my = cx + ox, ty + 66 * s
        d = {'down': (0, -40, 0, 60), 'up': (0, 60, 0, -40), 'left': (60, 0, -60, 0), 'right': (-60, 0, 60, 0)}[move]
        g += arrow(mx + d[0] * s, my + d[1] * s, mx + d[2] * s, my + d[3] * s, YEL, 9)
    return g + '</g>', (ex, ey)


CAM = dict(cx=330, ty=990, s=0.72)  # 뷰파인더 그림(B·C·D·E) 안 카메라 자리


def op_tag(s, kind='yellow'):
    """조작 딱지: 카메라 오른쪽(x 610~), 버튼 기둥 앞에서 끝난다"""
    return tag(600, 1186, s, kind, 32)


# ---------- 뷰파인더 ----------

def viewfinder(scene, grid=0, line1=False, floor=None, overlay=''):
    """16:9 화면 하나. scene = 화면 안 그림(뷰파인더 좌표). grid: 0 없음, 'h' 가로선 둘, 'all' 넷.
    line1: 위쪽 가로선을 노랗게. overlay: 화면 위에 얹는 빈 곳 칠·딱지"""
    g = f'<rect x="{VX - 14}" y="{VY - 14}" width="{VW + 28}" height="{VH + 28}" rx="22" fill="{INK}" filter="url(#sh2)"/>'
    g += f'<g clip-path="url(#vf)"><rect x="{VX}" y="{VY}" width="{VW}" height="{VH}" fill="#ece6dc"/>'
    g += f'<rect x="{VX}" y="{VY}" width="{VW}" height="{VH}" fill="url(#wall)" opacity="0"/>'
    if floor:
        g += f'<rect x="{VX}" y="{floor}" width="{VW}" height="{VY + VH - floor}" fill="#d6cbbb"/><path d="M{VX} {floor} H{VX + VW}" stroke="#b9ad9b" stroke-width="3"/>'
    g += scene + overlay
    if grid:
        lines = [(VX, Y1, VX + VW, Y1), (VX, Y2, VX + VW, Y2)]
        if grid == 'all':
            lines += [(X1, VY, X1, VY + VH), (X2, VY, X2, VY + VH)]
        for x1, y1, x2, y2 in lines:
            g += f'<path d="M{x1:.0f} {y1:.0f} L{x2:.0f} {y2:.0f}" stroke="#fff" stroke-width="6" opacity="0.9"/>'
            g += f'<path d="M{x1:.0f} {y1:.0f} L{x2:.0f} {y2:.0f}" stroke="{INK}" stroke-width="2.5" stroke-dasharray="16 12" opacity="0.55"/>'
    if line1:
        g += f'<path d="M{VX} {Y1} H{VX + VW}" stroke="{INK}" stroke-width="12"/><path d="M{VX} {Y1} H{VX + VW}" stroke="{YEL}" stroke-width="7"/>'
    g += '</g>'
    return g


def shade(x, y, w, h, kind='yellow'):
    """빈 곳 칠: 노랑(알맞은 빈 곳) / 빨강(너무 많거나 모자람). 바닥에 붙어 그림자 없음"""
    col = YEL if kind == 'yellow' else RED
    op = 0.32 if kind == 'yellow' else 0.24
    return (f'<rect x="{x:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h:.0f}" fill="{col}" opacity="{op}"/>'
            f'<rect x="{x + 3:.0f}" y="{y + 3:.0f}" width="{w - 6:.0f}" height="{h - 6:.0f}" fill="none" stroke="{col}" stroke-width="5" stroke-dasharray="14 10"/>')


def eye_dot(x, y, col=YEL):
    """눈 자리 표시: 얼굴을 가리지 않게 속이 빈 고리"""
    return (f'<circle cx="{x:.0f}" cy="{y:.0f}" r="20" fill="none" stroke="{INK}" stroke-width="8"/>'
            f'<circle cx="{x:.0f}" cy="{y:.0f}" r="20" fill="none" stroke="{col}" stroke-width="4.5"/>')


def vf_label(s, problem=False):
    """판 안 왼쪽 위 그림 이름(화면 틀 위, y 418 위에 겹치지 않게 틀 안 왼쪽 위에 작은 알약)"""
    return tag(110, 446, s, 'red' if problem else 'ink', 26)


# ---------- 그림 A: 무대 전체와 카메라 ----------

def pic_a(aim='pastor', dash=False, hop=None):
    """무대(벽·바닥) 위 세 사람과 앞쪽 방송 카메라. aim: 카메라가 잡는 사람(노란 16:9 틀)"""
    g = f'<g clip-path="url(#pn)"><rect x="60" y="400" width="960" height="880" fill="#ece6dc"/>'
    g += '<rect x="60" y="940" width="960" height="340" fill="#d6cbbb"/><path d="M60 940 H1020" stroke="#b9ad9b" stroke-width="4"/>'
    g += '<rect x="60" y="1010" width="960" height="270" fill="#c4b8a6"/><path d="M60 1010 H1020" stroke="#9e927f" stroke-width="4"/>'
    g += music_stand(150, 745, 0.75)
    g += singer(275, 640, 46, 0.8, full=True)
    g += pastor(545, 628, 46, full=True)
    g += leader(830, 640, 46, step=0.6)
    cam, _ = camera_rear(540, 1080, 0.62)
    g += cam + '</g>'
    frames = {'singer': (165, 560, 260, 146), 'pastor': (420, 545, 250, 141), 'leader': (720, 560, 260, 146)}
    if aim:
        x, y, w, h = frames[aim]
        g += f'<path d="M540 1086 L{x + 20:.0f} {y + h:.0f} M540 1086 L{x + w - 20:.0f} {y + h:.0f}" stroke="{YEL}" stroke-width="4" stroke-dasharray="6 10" opacity="0.9"/>'
        g += ring(x, y, w, h, dash=dash)
    if hop:
        x, y, w, h = frames[hop]
        g += ring(x, y, w, h, dash=True, col='#fff')
    g += tag(96, 1196, '방송 카메라', 'white', 28)
    return g


# ---------- 컷 ----------

LABEL = '미디어팀을 위한'  # 고침 1(2026-12-14): 「미디어팀을 위한 카메라 구도 가이드」
Q = '카메라 <mark>구도</mark> 가이드'
CHECK = ('<span style="display: inline-block; width: 56px; height: 56px; margin-left: 16px; border-radius: 50%; background: #fff; '
         'color: #0a7548; font-size: 40px; line-height: 56px; text-align: center; vertical-align: 6px">✓</span>')
Q_DONE = Q + CHECK

W_HEAD = 'https://en.wikipedia.org/wiki/Headroom_(photographic_framing)'
W_LEAD = 'https://en.wikipedia.org/wiki/Lead_room'
W_THIRD = 'https://en.wikipedia.org/wiki/Rule_of_thirds'
VM = 'https://www.videomaker.com/how-to/shooting/composition/framing-good-shots/'
LT = 'https://human.libretexts.org/Courses/City_College_of_San_Francisco/Video_Production_Handbook_I/08%3A_Video_Aesthetics/8.05%3A_Video_Composition'
MC3 = 'https://www.mediacollege.com/video/shots/rule-of-thirds.html'
NK = 'https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/video-composition-rules-establishing-medium-and-close-up-shots'
SR = 'https://sermons.io/church-tech-tips/articles/video-framing'
CCP = 'https://www.connectioncardpro.com/help/Streaming-Cameras-and-Composition/Mastering-Headroom-Applying-the-Rule-of-Thirds/'
OS = 'https://neiloseman.com/lead-room-nose-room-or-looking-space/'


def src(*pairs):
    return ' / '.join(f'<a href="{u}">{n}</a>' + (f' ({w})' if w else '') for n, u, w in pairs)


CUTS = []


def cut(no, scene, t0, t1, svg, sub, narr, move, sound, source, problem=False, q=Q, end=False, panel=True):
    CUTS.append(dict(no=no, scene=scene, t0=t0, t1=t1, svg=svg, sub=sub, narr=narr, move=move,
                     sound=sound, src=source, problem=problem, q=q, end=end, panel=panel))


# 장면 시간(예상): s1 0~6.9 / s2 6.9~17.9 / s3 17.9~26.9 / s4 26.9~36.6 / s5 36.6~46.3 / s6 46.3~55.4 / s7 55.4~64.7 / s8 64.7~68.5

N1 = '미디어팀에서 카메라를 맡았다면, 헤드룸과 루킹룸, 리드룸 이 세 가지만 기억하세요.'
N2 = '가만히 서서 말하는 목사님의 머리가 화면 가운데 있으면 위가 너무 비어 보여요. 카메라를 조금 숙여서 눈을 위에서 삼분의 일 되는 선에 맞춰요.'
N3 = '이 머리 위 빈 곳을 헤드룸이라고 해요. 헤드룸을 몇 분의 몇으로 재지 않아도, 눈을 이 선에 두면 저절로 알맞아져요.'
N4 = '얼굴을 가깝게 당기면 헤드룸은 더 좁아져요. 당기면서 카메라를 살짝 들고, 아주 가까우면 정수리가 조금 잘려도 괜찮아요.'
N5 = '옆을 보며 노래하는 싱어는 바라보는 쪽을 넓게 비워요. 이 빈 곳을 루킹룸이라고 하고, 얼굴이 옆으로 돌수록 더 넓게 비워요.'
N6 = '걸어 다니는 인도자는 가는 쪽을 비워 두고 따라가요. 이 빈 곳은 리드룸이에요. 많이 움직이면 한 단계 넓게 잡아요.'
N7 = '정리하면, 눈은 위쪽 선에, 빈 곳은 보거나 가는 쪽에 둬요. 카메라에 격자 표시가 있으면 켜 두고 샷마다 확인해 보세요.'
N8 = '궁금한 주제가 있으면 댓글로 남겨 주세요.'

# s1 질문 (0~6.9)
NAMES = tag(400, 466, '헤드룸', 'yellow', 30) + tag(120, 480, '루킹룸', 'yellow', 30) + tag(720, 480, '리드룸', 'yellow', 30)
cut(1, 's1', 0.0, 2.4, pic_a('pastor'),
    ('미디어팀에서', '<mark>카메라</mark>를 맡았다면'), N1,
    '0.0 그림 A(무대 위 싱어·목사님·인도자, 앞쪽 방송 카메라)와 제목이 이미 있다. 카메라에서 목사님까지 노란 점선 두 줄과 노란 16:9 틀(카메라가 잡는 곳)',
    '톡(0.0, 제목 등장)', '없음(여는 말)')
cut(2, 's1', 2.4, 4.6, pic_a('pastor') + NAMES,
    ('<mark>헤드룸</mark> · <mark>루킹룸</mark> · <mark>리드룸</mark>', ''), '앞 컷에서 이어짐',
    '2.6 이름 딱지 셋이 말에 맞춰 0.5초 간격으로 톡: 「헤드룸」 목사님 위 → 「루킹룸」 싱어 위 → 「리드룸」 인도자 위(뒤 장면에서 그 사람이 그 이름을 맡는다). 틀은 목사님에 그대로',
    '없음', '없음(여는 말, 이름은 s3·s5·s6에서 푼다)')
cut(3, 's1', 4.6, 6.9, pic_a('pastor', dash=True) + NAMES,
    ('이 <mark>세 가지</mark>만', '기억하세요'), '앞 컷에서 이어짐',
    '4.8 딱지 셋이 한 번 같이 커졌다 돌아온다(0.4초) → 5.4 목사님 틀이 점선으로 바뀐다(다음에 커질 자리)',
    '없음', '없음(여는 말)')

# s2 헤드룸이 너무 많음 → 숙이기 (6.9~17.9)
bad_ey = round(CY)
p_bad = pastor(540, bad_ey, 120, talk=True)
cam, _ = camera_rear(**CAM)
top_bad = bad_ey - 0.62 * 120
cut(4, 's2', 0.0, 3.0,
    viewfinder(p_bad, overlay=shade(VX, VY, VW, top_bad - VY, 'red')) + cam + vf_label('카메라 화면', True),
    ('머리가 <mark>가운데</mark> 있으면', '위가 너무 비어 보여요'), N2,
    '0.0 창 넘어가기(0.6초): 그림 A의 노란 틀이 커져 뷰파인더(x 90~990, y 430~936)가 된다. 목사님 가슴 위 샷, 눈이 화면 가운데(y 683), 머리 위가 넓다. 판 아래쪽에 카메라 뒷모습과 팬 바 → 1.2 머리 위 빈 곳이 빨갛게 칠해진다(0.4초)',
    '휙(0.1, A → 뷰파인더)', src(('Videomaker', VM, '너무 많으면 가라앉아 보인다'), ('Wikipedia Headroom', W_HEAD, '코가 화면 가운데 = 흔한 실수')), problem=True)
cut(5, 's2', 3.0, 6.4,
    viewfinder(p_bad, overlay=shade(VX, VY, VW, top_bad - VY, 'red')) + cam + vf_label('카메라 화면', True)
    + tag(560, 470, '위가 너무 비어요', 'red', 32) + arrow(470, 640, 470, 700, RED, 8),
    ('머리가 <mark>가운데</mark> 있으면', '위가 너무 비어 보여요'), '앞 컷에서 이어짐',
    '3.2 빨간 딱지 「위가 너무 비어요」 톡 → 3.8 빨간 아래 화살표가 한 번 내려간다(사람이 가라앉아 보인다, 0.4초 뒤 멈춤)',
    '없음', src(('Videomaker', VM, '')), problem=True)
cut(6, 's2', 6.4, 8.6,
    viewfinder(p_bad, grid='h', line1=True) + cam + vf_label('카메라 화면') + tag(110, 520, '위에서 1/3', 'yellow', 30),
    ('눈을 위에서', '<mark>1/3</mark> 되는 선에'), '앞 컷에서 이어짐',
    '6.4 빨간 칠과 딱지가 걷힌다 → 6.6 가로 점선 둘(y 599·767)이 그어지고 위쪽 선이 노랗게 → 7.0 「위에서 1/3」 딱지',
    '없음', src(('Wikipedia Headroom', W_HEAD, '눈을 위에서 1/3'), ('MediaCollege', MC3, '눈이 위에서 약 1/3')))
good = pastor(540, Y1, 120)
cam_dn, _ = camera_rear(**CAM, bar_dy=-34, move='down')
cut(7, 's2', 8.6, 11.0,
    viewfinder(good, grid='h', line1=True, overlay=eye_dot(540, Y1)) + cam_dn + vf_label('카메라 화면') + op_tag('카메라를 숙인다 ↓') + check(900, 550),
    ('카메라를 조금 <mark>숙여서</mark>', '눈을 선에 맞춰요'), '앞 컷에서 이어짐',
    '8.7 팬 바 끝이 34px 올라가고 몸통 위 노란 화살표가 아래를 가리킨다(카메라가 숙인다) → 같은 0.8초 동안 화면 속 목사님이 위로 올라와 눈(노란 고리)이 위쪽 선에 닿는다(조작과 결과 둘) → 9.8 초록 체크',
    '딸깍(8.7, 팬 바)', src(('Connection Card Pro', CCP, '빈 곳이 많으면 아래로 숙인다'), ('Videomaker', VM, '')))

# s3 헤드룸 이름, 몇 분의 몇 (17.9~26.9)
top_good = Y1 - 0.62 * 120
hr = shade(VX, VY, VW, top_good - VY, 'yellow')
cut(8, 's3', 0.0, 3.0,
    viewfinder(good, grid='h', line1=True, overlay=hr + eye_dot(540, Y1)) + cam + vf_label('카메라 화면') + tag(600, 446, '헤드룸', 'yellow', 34),
    ('머리 위 빈 곳 =', '<mark>헤드룸</mark>'), N3,
    '0.0 정수리 위 빈 곳(y 430~525)이 노랗게 칠해진다(0.4초) → 0.8 「헤드룸」 딱지 톡. 팬 바·사람은 멈춰 있다',
    '없음', src(('Wikipedia Headroom', W_HEAD, '정수리와 화면 위 사이'), ('LibreTexts(CCSF)', LT, '')))
ruler = (f'<g filter="url(#sh3)"><rect x="930" y="{VY}" width="38" height="{top_good - VY:.0f}" fill="#fff" stroke="{INK}" stroke-width="3"/>'
         + ''.join(f'<path d="M930 {VY + 12 * i:.0f} h{14 if i % 2 else 22}" stroke="{INK}" stroke-width="2"/>' for i in range(8)) + '</g>')
cut(9, 's3', 3.0, 6.0,
    viewfinder(good, grid='h', line1=True, overlay=hr + eye_dot(540, Y1)) + cam + vf_label('카메라 화면') + ruler + tag(640, 540, '몇 분의 몇?', 'white', 30) + cross(905, 610, 26),
    ('<mark>몇 분의 몇</mark>으로', '재지 않아도'), '앞 컷에서 이어짐',
    '3.0 헤드룸 오른쪽 끝에 작은 자가 세워지고 「몇 분의 몇?」 딱지 → 4.2 자 아래에 빨간 X 톡(재지 않는다)',
    '없음', src(('IGNOU Unit 2', 'https://www.egyankosh.ac.in/bitstream/123456789/8364/1/Unit-2.pdf', '헤드룸은 정한 비율이 없다'), ('Videomaker', VM, '눈을 위 선에 두면 헤드룸이 맞는다')))
cut(10, 's3', 6.0, 9.0,
    viewfinder(good, grid='h', line1=True, overlay=hr + eye_dot(540, Y1)) + cam + vf_label('카메라 화면') + tag(600, 446, '헤드룸', 'yellow', 34) + check(880, 625, 30),
    ('눈을 이 선에 두면', '헤드룸은 <mark>저절로</mark> 맞아요'), '앞 컷에서 이어짐',
    '6.0 자와 X가 걷힌다 → 6.4 눈의 노란 고리가 한 번 커졌다 돌아온다(0.4초) → 7.2 위쪽 선 오른쪽 끝에 초록 체크',
    '없음', src(('Videomaker', VM, '눈을 위쪽 1/3 선에 두면 알맞은 헤드룸'),))

# s4 당길 때 (26.9~36.6)
H_CU = 230
k = H_CU / 120
ey_zoom = CY + (Y1 - CY) * k          # 숙이지 않고 당기기만 하면 눈이 위로 간다
cam_t, _ = camera_rear(**CAM, zoom='T')
cut(11, 's4', 0.0, 3.2,
    viewfinder(pastor(540, ey_zoom, H_CU), grid='h', line1=True, overlay=eye_dot(540, ey_zoom, RED)) + cam_t + vf_label('카메라 화면', True) + op_tag('줌 T: 당긴다'),
    ('얼굴을 <mark>가깝게</mark> 당기면', '헤드룸은 더 좁아져요'), N4,
    f'0.2 팬 바의 T 단추가 노랗게 눌린다 → 0.3~1.3 화면이 가운데를 기준으로 커진다(가슴 위 → 얼굴 가까이). 들지 않아서 눈이 위쪽 선 위로 올라가(y {ey_zoom:.0f}) 빨간 고리가 되고 머리가 많이 잘린다',
    '없음', src(('Wikipedia Headroom', W_HEAD, '당기면 헤드룸이 줄고 같이 들어야 한다'),), problem=True)
cu_good = pastor(540, Y1, H_CU)
cam_up, _ = camera_rear(**CAM, bar_dy=30, move='up')
top_cu = Y1 - 0.62 * H_CU
cut(12, 's4', 3.2, 6.4,
    viewfinder(cu_good, grid='h', line1=True, overlay=shade(VX, VY, VW, top_cu - VY) + eye_dot(540, Y1)) + cam_up + vf_label('카메라 화면') + op_tag('카메라를 든다 ↑'),
    ('당기면서', '카메라를 살짝 <mark>들어요</mark>'), '앞 컷에서 이어짐',
    f'3.3 팬 바 끝이 30px 내려가고 몸통 위 화살표가 위를 가리킨다 → 같은 0.7초 동안 얼굴이 내려와 눈이 위쪽 선에 다시 닿는다. 남은 헤드룸(y 430~{top_cu:.0f})이 노랗게, 앞보다 얇다',
    '딸깍(3.3, 팬 바)', src(('Wikipedia Headroom', W_HEAD, '가까울수록 헤드룸이 덜 필요'), ('Connection Card Pro', CCP, '샷을 바꿀 때마다 틸트를 다시')))
H_ECU = 330
top_ecu = Y1 - 0.62 * H_ECU
cut(13, 's4', 6.4, 9.7,
    viewfinder(pastor(540, Y1, H_ECU), grid='h', line1=True, overlay=eye_dot(540, Y1)) + camera_rear(**CAM, bar_dy=44, zoom='T')[0] + vf_label('카메라 화면')
    + tag(560, 446, '정수리 조금 잘림', 'white', 28) + check(900, 640, 30),
    ('아주 가까우면', '정수리가 <mark>조금 잘려도</mark> OK'), '앞 컷에서 이어짐',
    f'6.5 T 단추가 한 번 더 눌리고 같은 시간 팬 바가 조금 더 내려간다 → 얼굴이 더 커져 정수리가 화면 위로 조금 나간다(가상의 정수리 y {top_ecu:.0f}), 눈은 그대로 선 위 → 7.6 「정수리 조금 잘림」 딱지와 초록 체크',
    '없음', src(('Videomaker', VM, '눈이 제자리면 정수리가 잘려도 이상하지 않다'), ('Nikon USA', NK, '가까운 샷은 머리 일부를 잘라도 된다')))

# s5 루킹룸 (36.6~46.3)
cut(14, 's5', 0.0, 2.2, pic_a('singer', dash=True, hop='pastor'),
    ('옆을 보며', '노래하는 <mark>싱어</mark>'), N5,
    '0.0 뷰파인더가 그림 A의 목사님 자리로 줄어든다(0.6초) → 0.7 노란 틀이 싱어로 옮겨 간다(0.5초) → 1.4 틀이 점선이 된다. 싱어는 왼쪽(보면대 쪽)을 본다',
    '없음(줄어드는 넘어가기는 소리 없이. 휙은 다음 컷 2.3에)', src(('Videomaker', VM, '루킹룸'),))
s_bad = singer(250, Y1, 120, turn=0.6)
cut(15, 's5', 2.2, 4.8,
    viewfinder(s_bad, grid='all', overlay=shade(VX, VY + 60, 60, 360, 'red')) + cam + vf_label('카메라 화면', True) + tag(470, 470, '앞이 막혀요', 'red', 30),
    ('바라보는 쪽이', '<mark>막혀</mark> 있으면 답답해요'), '앞 컷에서 이어짐',
    '2.2 창 넘어가기(0.6초)로 싱어의 화면. 왼쪽을 보는 얼굴이 왼쪽 끝 가까이(머리 가운데 x 250), 얼굴 앞 빈 곳이 좁다(빨간 칠). 뒤쪽은 넓게 비었다. 세로 점선 둘(x 390·690)도 보인다 → 3.2 「앞이 막혀요」 딱지',
    '휙(2.3, A → 뷰파인더)', src(('LibreTexts(CCSF)', LT, '노즈룸이 모자라면 기운다'), ('Videomaker', VM, '앞이 좁으면 갇혀 보인다')), problem=True)
s_good = singer(720, Y1, 120, turn=0.6)
cam_l, _ = camera_rear(**CAM, pan=-0.6, bar_dx=40, move='left')
cut(16, 's5', 4.8, 7.2,
    viewfinder(s_good, grid='all', overlay=shade(VX, VY, 500, VH) + eye_dot(697, Y1)) + cam_l + vf_label('카메라 화면') + tag(120, 860, '루킹룸', 'yellow', 34) + op_tag('왼쪽으로 돌린다 ←'),
    ('바라보는 쪽 빈 곳 =', '<mark>루킹룸</mark>'), '앞 컷에서 이어짐',
    '4.9 카메라 몸통이 왼쪽으로 돌고(옆면이 보인다) 팬 바 끝이 오른쪽으로 40px → 같은 0.8초 동안 싱어가 화면 오른쪽 1/3 선(x 690)으로 미끄러진다. 얼굴 앞(x 90~590)이 노랗게 칠해지고 「루킹룸」 딱지',
    '딸깍(4.9, 팬 바)', src(('Videomaker', VM, '왼쪽을 보면 오른쪽 1/3에'), ('Neil Oseman', OS, '1/3 또는 2/3 자리'), ('Wikipedia Rule of thirds', W_THIRD, '빈 곳은 앞쪽에')))
s_turn = singer(770, Y1, 120, turn=1.0)
cam_l2, _ = camera_rear(**CAM, pan=-0.8, bar_dx=56)
cut(17, 's5', 7.2, 9.7,
    viewfinder(s_turn, grid='all', overlay=shade(VX, VY, 560, VH) + eye_dot(740, Y1)) + cam_l2 + vf_label('카메라 화면') + tag(120, 860, '옆으로 돌수록 더 넓게', 'yellow', 30),
    ('얼굴이 옆으로 돌수록', '<mark>더 넓게</mark>'), '앞 컷에서 이어짐',
    '7.3 싱어가 고개를 더 돌려 옆얼굴이 된다(0.5초, 움직이는 것 하나) → 8.0 카메라가 조금 더 돌아 노란 빈 곳이 x 650까지 넓어진다(0.5초)',
    '없음', src(('Videomaker', VM, '정면은 덜, 옆얼굴은 더'),))

# s6 리드룸 (46.3~55.4)
cut(18, 's6', 0.0, 2.0, pic_a('leader', dash=True, hop='singer'),
    ('걸어 다니는', '<mark>인도자</mark>는'), N6,
    '0.0 뷰파인더가 싱어 자리로 줄어든다(0.6초) → 0.7 노란 틀이 인도자로 옮겨 간다(0.5초). 인도자는 오른쪽으로 걷는다',
    '없음(줄어드는 넘어가기는 소리 없이. 휙은 다음 컷 2.1에)', src(('LibreTexts(CCSF)', LT, '리드룸'),))
l_bad = leader(870, Y1, 110, step=0.5, legs=False)
cut(19, 's6', 2.0, 4.6,
    viewfinder(l_bad, grid='all', overlay=shade(930, VY + 40, 60, 420, 'red')) + cam + vf_label('카메라 화면', True) + tag(420, 470, '가는 쪽이 막혀요', 'red', 30),
    ('가는 쪽이', '<mark>막혀</mark> 있으면'), '앞 컷에서 이어짐',
    '2.0 창 넘어가기(0.6초)로 인도자의 화면(허리 위). 오른쪽으로 걷는 인도자가 오른쪽 끝에 붙어 있다(빨간 칠) → 3.0 「가는 쪽이 막혀요」 딱지. 걷는 몸이 위아래로 조금 흔들린다(걸음)',
    '휙(2.1, A → 뷰파인더)', src(('LibreTexts(CCSF)', LT, '움직이는 쪽 앞을 더 비운다')), problem=True)
l_good = leader(370, Y1, 110, step=-0.5, legs=False)
cam_r, _ = camera_rear(**CAM, pan=0.6, bar_dx=-40, move='right')
lead = shade(470, VY, 520, VH) + arrow(520, 830, 760, 830, YEL, 10)
cut(20, 's6', 4.6, 6.8,
    viewfinder(l_good, grid='all', overlay=lead + eye_dot(400, Y1)) + cam_r + vf_label('카메라 화면') + tag(560, 446, '리드룸', 'yellow', 34) + op_tag('앞질러 따라간다 →'),
    ('가는 쪽 빈 곳 =', '<mark>리드룸</mark>'), '앞 컷에서 이어짐',
    '4.7 카메라가 오른쪽으로 돌며(팬 바 끝이 왼쪽으로) 인도자보다 조금 앞서 간다 → 인도자가 왼쪽 1/3 선(x 390)에 오고 앞쪽(x 470~990)이 노랗게, 노란 화살표 하나가 가는 쪽을 가리킨다. 걸음과 팬 둘만 움직인다',
    '딸깍(4.7, 팬 바)', src(('LibreTexts(CCSF)', LT, ''), ('Wikipedia Rule of thirds', W_THIRD, '움직이면 빈 곳을 가는 쪽에'), ('Wikipedia Lead room', W_LEAD, '')))
FLOOR = 905
l_wide = leader(360, Y1, 50, step=0.7, legs=True)
cam_w, _ = camera_rear(**CAM, pan=0.6, bar_dx=-40, zoom='W')
cut(21, 's6', 6.8, 9.0,
    viewfinder(l_wide, grid='all', floor=FLOOR, overlay=shade(470, VY, 520, VH) + eye_dot(377, Y1)) + cam_w + vf_label('카메라 화면') + tag(560, 446, '한 단계 넓게', 'yellow', 32) + op_tag('줌 W: 넓게'),
    ('많이 움직이면', '한 단계 <mark>넓게</mark>'), '앞 컷에서 이어짐',
    '6.9 W 단추가 눌리고 화면이 넓어진다(0.8초): 허리 위 → 무릎 아래까지 보이는 샷, 바닥이 들어온다. 눈은 위쪽 선, 앞쪽 빈 곳은 그대로 노랗다',
    '없음', src(('Sermons.io', SR, '걸어 다니는 설교자는 미디엄 풀·풀 샷'),))

# s7 정리와 할 일 (55.4~64.7)
summ = viewfinder(l_wide, grid='all', floor=FLOOR, line1=True, overlay=shade(470, VY, 520, VH) + eye_dot(377, Y1))
cut(22, 's7', 0.0, 3.0,
    summ + cam_w + vf_label('카메라 화면') + badge(150, Y1, 1),
    ('① 눈은', '<mark>위쪽 선</mark>에'), N7,
    '0.0 그림 D 그대로(넓은 샷, 인도자 왼쪽 1/3). 움직임이 멈추고 인도자는 서 있다 → 0.3 위쪽 가로선이 노랗게 굵어지고 왼쪽 끝에 번호 ① 톡',
    '없음', src(('Wikipedia Headroom', W_HEAD, ''), ('Videomaker', VM, '')))
cut(23, 's7', 3.0, 5.6,
    summ + cam_w + vf_label('카메라 화면') + badge(150, Y1, 1) + badge(800, 820, 2),
    ('② 빈 곳은', '<mark>보거나 가는 쪽</mark>에'), '앞 컷에서 이어짐',
    '3.1 노란 빈 곳 가운데에 번호 ② 톡(움직이는 것 하나)',
    '없음', src(('Videomaker', VM, '루킹룸·리드룸'), ('LibreTexts(CCSF)', LT, '')))
cut(24, 's7', 5.6, 9.4,
    summ + cam_w + vf_label('카메라 화면') + badge(150, Y1, 1) + badge(800, 820, 2) + tag(600, 1186, '격자 표시 켜기', 'yellow', 32),
    ('카메라에 <mark>격자 표시</mark>가 있으면', '켜 두고 샷마다 확인'), '앞 컷에서 이어짐',
    '5.7 화면 위 점선 넷이 한 번 밝아지고(0.4초) 카메라 오른쪽에 「격자 표시 켜기」 딱지 → 7.4 제목 끝에 흰 원 체크 톡',
    '딩(7.4, 제목 체크)', src(('LibreTexts(CCSF)', LT, '격자는 녹화에 나오지 않는다'), ('Sermons.io', SR, '격자를 띄우는 카메라가 있다')), q=Q_DONE)

# s8 끝 화면 (64.7~68.5)
cut(25, 's8', 0.0, 3.8, '', ('궁금한 주제가 있으면', '<mark>댓글</mark>로 남겨 주세요'), N8,
    '0.0 제목과 판이 걷히고 가운데에 뮤(기본)와 계정 이름 unmute_please_. 사이트 주소 없음. 3.3 배경음악이 줄어든다',
    '배경음악 끝(마지막 0.5초에 줄어듦)', '없음(2026-12-12 사용자 결정: 댓글을 청하는 말)', end=True, panel=False)


def film_strip():
    """후보 3의 무늬: 화면 양 끝(x 0~44, 1036~1080)의 필름 구멍 줄. 판·글자와 겹치지 않는다"""
    g = ''
    for x0 in (0, 1036):
        g += f'<rect x="{x0}" y="0" width="44" height="1920" fill="#24282d"/>'
        for i in range(30):
            g += f'<rect x="{x0 + 10}" y="{14 + i * 64}" width="24" height="36" rx="6" fill="#15171a"/>'
    return f'<svg style="left: 0; top: 0; width: 1080px; height: 1920px" viewBox="0 0 1080 1920">{g}</svg>'


def frame_html(c, bg=BG_DEFAULT):
    sub = ''.join(f'<span>{s}</span>' for s in c['sub'] if s)
    pattern = film_strip() if bg == 3 else ''
    if c['end']:
        inner = (pattern + '<img class="mue" src="../../shared/character/mue-base.svg" alt="뮤(기본)" style="left: 390px; top: 640px; width: 300px; height: 283px">'
                 '<div class="note" style="left: 290px; top: 960px; width: 500px; height: 110px; border: none; font-size: 54px; font-weight: 800">unmute_please_</div>'
                 f'<div class="sub">{sub}</div>')
    else:
        lab = f'<div class="t-label{" problem" if c["problem"] else ""}">{LABEL}</div>'
        inner = (pattern + lab + f'<div class="t-q">{c["q"]}</div>'
                 + '<div class="panel" style="left: 60px; top: 400px; width: 960px; height: 880px; box-shadow: 0 14px 30px rgba(3, 40, 24, 0.4)"></div>'
                 + f'<svg style="left: 0; top: 0; width: 1080px; height: 1920px" viewBox="0 0 1080 1920" font-family="Pretendard Variable, Pretendard, sans-serif">{DEFS}{c["svg"]}</svg>'
                 + f'<div class="sub">{sub}</div>')
    return f'<div class="frame" style="background: {BG[bg]}"><div class="canvas">{inner}</div></div>'


def render_cut(c):
    return f'''
  <section class="cut">
    <header><b>컷 {c["no"]}</b><span>{c["scene"]} · {c["t0"]:.1f}~{c["t1"]:.1f}초</span></header>
    {frame_html(c)}
    <dl>
      <dt>나레이션</dt><dd>{c["narr"]}</dd>
      <dt>움직임</dt><dd>{c["move"]}</dd>
      <dt>소리</dt><dd>{c["sound"]}</dd>
      <dt>근거</dt><dd>{c["src"]}</dd>
    </dl>
  </section>'''


BG_NOTES = {
    1: ('후보 1 · 먹색 단색 <code>#15171a</code> (기본값)',
        '바탕 위 대비: 흰 글자 18.0:1, 연초록 14.1:1, 노랑 10.8:1, 빨간 라벨 점 4.8:1. 「불빛」의 먹색 면 그대로. 방송 카메라·뷰파인더 테와 같은 색이라 「카메라 특별 편」이 한눈에 갈린다. 판의 그림자(초록빛)는 거의 안 보이지만 흰 판과 바탕의 밝기 차이가 커서 판이 갈린다'),
    2: ('후보 2 · 회색 단색 <code>#555b64</code>',
        '바탕 위 대비: 흰 글자 6.8:1, 연초록 5.4:1, 노랑 4.1:1(초록 바탕 3.5:1보다 낫다), 빨간 라벨 점 1.8:1(문제 장면의 빨간 점이 묻힌다). 「불빛」의 보조 글자색. 판 그림자가 보인다. 밝기가 가운데라 프로필 격자에서 초록 편들 사이에 덜 튄다'),
    3: ('후보 3 · 먹색 + 양 끝 필름 구멍 줄(「단색이 아쉽다」에 대한 안)',
        '글자는 후보 1과 같은 먹색 위에 놓인다(대비 같음). 무늬는 화면 양 끝 44px(x 0~44, 1036~1080)에만 있고 구멍 줄 면 <code>#24282d</code>와 바탕의 대비 1.2:1로 낮다. 예전에 뺀 까닭 넷을 피했다: (1) 선·격자가 아니라 구멍 줄이라 정보인 뷰파인더 틀·삼분할 선과 모양이 다르다, (2) 편 내내 같은 색·같은 무늬이고 장면마다 바뀌지 않는다, (3) 그라데이션·흐림 없이 단색 면의 곧은 경계뿐이고 움직이지 않아 재압축 띠가 생길 곳이 없다, (4) 흰 판(x 60~1020) 밑에 깔리지 않아 깊이가 세 겹이 되지 않는다'),
}


PLAN = [
    ('1 여는 말', 's1', '0~6.9초', 'A 무대 전체', '무대의 목사님·싱어·인도자와 앞쪽 방송 카메라. 「미디어팀 카메라라면 이 세 가지」, 이름 딱지 셋이 그 이름을 맡을 사람 위에'),
    ('2 헤드룸: 가만히 선 사람', 's2', '6.9~17.9초', 'B 뷰파인더(목사님)', '머리가 가운데 → 위가 너무 빔 → 카메라를 숙여 눈을 위 1/3 선에'),
    ('3 헤드룸: 이름과 「몇 분의 몇」', 's3', '17.9~26.9초', 'B', '머리 위 빈 곳 = 헤드룸. 비율로 재지 않고 눈을 선에 두면 맞는다'),
    ('4 헤드룸: 당길 때', 's4', '26.9~36.6초', 'B', '당기면 헤드룸이 좁아진다. 당기며 카메라를 들고, 아주 가까우면 정수리가 조금 잘려도 된다'),
    ('5 루킹룸: 옆을 보는 사람', 's5', '36.6~46.3초', 'A → C 뷰파인더(싱어)', '바라보는 쪽을 비운다. 옆얼굴일수록 더 넓게'),
    ('6 리드룸: 걷는 사람', 's6', '46.3~55.4초', 'A → D 뷰파인더(인도자)', '가는 쪽을 비우고 앞질러 따라간다. 많이 움직이면 한 단계 넓게'),
    ('7 정리와 할 일', 's7', '55.4~64.7초', 'D + 번호', '① 눈은 위쪽 선 ② 빈 곳은 보거나 가는 쪽. 격자 표시를 켜고 샷마다 확인'),
    ('8 끝 화면', 's8', '64.7~68.5초', '끝 화면', '「궁금한 주제가 있으면 댓글로 남겨 주세요」, 계정 이름'),
]


def main():
    tpl = TEMPLATE.read_text(encoding='utf-8')
    head = tpl.split('<body>')[0].replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 17 미디어팀을 위한 카메라 구도 가이드</title>')
    rows = ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td><td>{e}</td></tr>' for a, b, c, d, e in PLAN)
    first = CUTS[0]
    cands = ''.join(f'''
  <section class="cut">
    <header><b>{BG_NOTES[i][0]}</b><span>컷 1과 같은 화면</span></header>
    {frame_html(first, i)}
    <dl><dt>대비</dt><dd>{BG_NOTES[i][1]}</dd></dl>
  </section>''' for i in (1, 2, 3))
    cands += f'''
  <section class="cut">
    <header><b>견주기 · 컷 7(헤드룸 고침)</b><span>후보 1 · 2 · 3</span></header>
    <div style="display: flex; gap: 6px; justify-content: center">{''.join(f'<div style="width: 90px; height: 160px; overflow: hidden; position: relative"><div style="transform: scale(0.3333); transform-origin: 0 0">{frame_html(CUTS[6], i)}</div></div>' for i in (1, 2, 3))}</div>
    <dl><dt>보는 법</dt><dd>판 안의 그림·빨강·노랑 칠은 셋 다 같다. 바뀌는 것은 판 밖 바탕뿐이다. 아래 컷 2~25는 기본값(후보 1)으로 그렸다</dd></dl>
  </section>'''
    doc = f'''<body>

<header class="doc">
  <h1>17 특별 편 · 미디어팀을 위한 카메라 구도 가이드</h1>
  <p>스토리보드 · 예상 길이 약 68.7초 · 컷 {len(CUTS)}개 · 그림 넷(A 무대 전체, B 뷰파인더 목사님, C 뷰파인더 싱어, D 뷰파인더 인도자) · 기획서 <code>script.md</code> · 작성 2026-12-14 · 생성기 <code>tools/gen.py</code></p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간</th><th>그림</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>{rows}</tbody>
  </table>
  <ul class="key">
    <li><i style="background: repeating-linear-gradient(135deg, #0d0e10 0 3px, #15171a 3px 6px)"></i>빗금: 데드존. 비운다</li>
    <li><i style="background: #15171a; border-right: 2px dashed #fff"></i>점선 오른쪽: 버튼 기둥. 글자와 뮤 얼굴을 두지 않는다</li>
    <li><i style="background: #fff; border: 1px solid #cecece"></i>흰 판: 그림을 그리는 판</li>
    <li><i style="background: #ffbe1a"></i>노랑: 알맞은 빈 곳·눈 선·짚는 것(테두리·번호·딱지)</li>
    <li><i style="background: #f0443c"></i>빨강: 잘못 잡은 빈 곳(너무 많거나 막힘)</li>
    <li><i style="background: #fff; border: 2px dashed #8a8a8a"></i>흰 점선: 뷰파인더의 삼분할 선(격자 표시)</li>
  </ul>
</header>

<h2 style="margin: 8px 0 10px; font-size: 18px">정할 것 1 · 바탕색 후보 셋(같은 컷)</h2>
<main style="margin-bottom: 28px">{cands}
</main>

<h2 style="margin: 8px 0 10px; font-size: 18px">컷(기본값 후보 1로 그림)</h2>
<main>{''.join(render_cut(c) for c in CUTS)}
</main>

</body>
</html>
'''
    OUT.write_text(head + doc, encoding='utf-8')
    print(OUT, len(CUTS), 'cuts')


if __name__ == '__main__':
    main()
