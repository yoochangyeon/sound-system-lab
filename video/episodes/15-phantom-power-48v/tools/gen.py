#!/usr/bin/env python3
"""15편 스토리보드 생성기. 저장소 루트에서:

    python3 video/episodes/15-phantom-power-48v/tools/gen.py

틀(.claude/skills/video-storyboard/storyboard-template.html)의 <style>을 그대로 가져와
video/episodes/15-phantom-power-48v/storyboard.html을 쓴다. 그림 좌표는 영상과 같은 1080×1920이다.
편집자는 이 파일의 좌표(그림 A·B·C·D)를 그대로 옮겨 쓴다.
"""
import math
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[4]
TEMPLATE = ROOT / '.claude/skills/video-storyboard/storyboard-template.html'
OUT = ROOT / 'video/episodes/15-phantom-power-48v/storyboard.html'

INK = '#15171a'
GREEN = '#14c476'
RED = '#f0443c'
YEL = '#ffbe1a'
M1, M2, M3 = '#eef1f4', '#c3c9d0', '#8d959f'  # 금속 세 톤(밝은 면, 기본, 그늘)
SH2 = 'filter="url(#sh2)"'
SH3 = 'filter="url(#sh3)"'

DEFS = f'''<defs>
<filter id="sh2" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#15171a" flood-opacity="0.22"/></filter>
<filter id="sh3" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#15171a" flood-opacity="0.35"/></filter>
<pattern id="mesh" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="{M2}"/><path d="M0 6H12M6 0V12" stroke="{M3}" stroke-width="2"/></pattern>
</defs>'''


def T(x, y, s, size=34, w=700, fill=INK, anchor='start', extra=''):
    return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{w}" fill="{fill}" text-anchor="{anchor}" {extra}>{s}</text>'


def tag(x, y, s, kind='ink', size=32):
    """딱지(떠 있는 것, 그림자 3단). kind: ink(먹색 면), green, red, yellow(노란 면 + 먹색 글자), white"""
    w = int(len(s) * size * 0.92) + 40
    fill, col = {'ink': (INK, '#fff'), 'green': ('#0a7548', '#fff'), 'red': (RED, '#fff'),
                 'yellow': (YEL, INK), 'white': ('#fff', INK)}[kind]
    stroke = f'stroke="{INK}" stroke-width="3"' if kind == 'white' else ''
    return (f'<g {SH3}><rect x="{x}" y="{y}" width="{w}" height="{size + 26}" rx="{(size + 26) // 2}" fill="{fill}" {stroke}/>'
            + T(x + w / 2, y + size + 4, s, size, 700, col, 'middle') + '</g>')


def name(x, y, s, size=28):
    """판 안의 이름표(바닥에 붙은 글자, 그림자 없음)"""
    return T(x, y, s, size, 700, '#555b64')


def badge(x, y, n, r=40):
    """번호(노란 원 + 먹색 숫자, 그림자 3단)"""
    return (f'<g {SH3}><circle cx="{x}" cy="{y}" r="{r}" fill="{YEL}" stroke="{INK}" stroke-width="4"/>'
            + T(x, y + r * 0.42, str(n), int(r * 1.2), 900, INK, 'middle') + '</g>')


def ring(x, y, w, h, dash=False):
    """노란 테두리(포인터). 점선이면 다음에 커질 자리"""
    d = 'stroke-dasharray="18 12"' if dash else ''
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="22" fill="none" stroke="{YEL}" stroke-width="9" {d}/>'


def marble(x, y, kind, label=None, dir_=None, trail=None):
    """구슬 하나 = 지금 흐르는 것 하나. kind: power(노랑, 전기) / sound(초록, 소리).
    dir_: 화살 끝 방향(라디안, 0 = 오른쪽). trail: 지나온 길(점선) path d"""
    c = YEL if kind == 'power' else GREEN
    out = ''
    if trail:
        out += f'<path d="{trail}" fill="none" stroke="{c}" stroke-width="8" stroke-linecap="round" stroke-dasharray="2 16" opacity="0.9"/>'
    if dir_ is not None:
        ax, ay = x + 40 * math.cos(dir_), y + 40 * math.sin(dir_)
        px, py = -math.sin(dir_), math.cos(dir_)
        bx, by = x + 22 * math.cos(dir_), y + 22 * math.sin(dir_)
        out += (f'<path d="M{ax:.0f} {ay:.0f} L{bx + 14 * px:.0f} {by + 14 * py:.0f} L{bx - 14 * px:.0f} {by - 14 * py:.0f}Z" '
                f'fill="{c}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>')
    out += f'<circle cx="{x}" cy="{y}" r="20" fill="{c}" stroke="{INK}" stroke-width="4"/>'
    if label:
        out += tag(x - 60, y - 92, label, 'yellow' if kind == 'power' else 'green', 28)
    return out


def finger(x, y, ang=-90, press=False):
    """손가락 끝이 (x, y). ang = 손가락이 뻗은 방향(도). 누르는 동안 그림자가 짧다"""
    f = 'filter="url(#sh3)"' if not press else ''
    return (f'<g transform="translate({x} {y}) rotate({ang + 90})" {f}>'
            '<path d="M-26 0 Q-26 -30 0 -30 Q26 -30 26 0 L26 150 L-26 150 Z" fill="#f5c9ad" stroke="#7a4636" stroke-width="4"/>'
            '<path d="M-14 -18 Q0 -26 14 -18" fill="none" stroke="#dc9f82" stroke-width="4"/>'
            '<path d="M-40 150 L-40 240 Q-40 270 -10 270 L40 270 Q60 270 60 240 L60 160 Q60 140 40 140 L26 140" fill="#f5c9ad" stroke="#7a4636" stroke-width="4"/>'
            '</g>')


# ---------- 물건 ----------

def pencil_mic(tr, sc=1.0, lamp=None, cut=False, power=False):
    """연필처럼 가는 콘덴서 마이크(끝이 위). 지역 좌표: 그릴 끝 y −260, 커넥터 끝 y +130, 몸통 폭 64.
    cut이면 오른쪽 반을 잘라 속(진동판·고정판·회로·출력 단자)을 보인다(그림 C)."""
    g = f'<g transform="{tr} scale({sc})">'
    # 그릴(머리): 금속 세 톤 띠 + 가로 홈
    g += f'<g {SH2}>'
    g += f'<rect x="-36" y="-260" width="72" height="104" rx="18" fill="{M2}" stroke="{INK}" stroke-width="3"/>'
    g += f'<rect x="-26" y="-256" width="14" height="96" fill="{M1}"/><rect x="16" y="-256" width="14" height="96" fill="{M3}"/>'
    for i in range(7):
        yy = -246 + i * 13
        g += f'<line x1="-30" y1="{yy}" x2="30" y2="{yy}" stroke="{INK}" stroke-width="2" opacity="0.55"/>'
    g += f'<rect x="-36" y="-260" width="72" height="104" rx="18" fill="none" stroke="{INK}" stroke-width="3"/>'
    # 고리
    g += f'<rect x="-34" y="-158" width="68" height="14" fill="{M3}" stroke="{INK}" stroke-width="3"/>'
    # 몸통
    g += f'<rect x="-32" y="-144" width="64" height="234" fill="{M2}" stroke="{INK}" stroke-width="3"/>'
    g += f'<rect x="-24" y="-142" width="12" height="230" fill="{M1}"/><rect x="14" y="-142" width="14" height="230" fill="{M3}"/>'
    # 커넥터(아래 끝, 조금 가늘다)
    g += f'<rect x="-28" y="90" width="56" height="40" rx="6" fill="{M3}" stroke="{INK}" stroke-width="3"/>'
    g += '</g>'
    if cut:
        # 오른쪽 반을 잘라 낸 속. 흰 면 위에 부품을 그린다
        g += f'<path d="M0 -256 L32 -256 Q36 -256 36 -250 L36 -158 L32 -158 L32 90 L28 90 L28 128 L0 128 Z" fill="#fbfcfd" stroke="{INK}" stroke-width="2.5"/>'
        g += f'<line x1="0" y1="-236" x2="33" y2="-236" stroke="{INK}" stroke-width="2.5"/>'  # 진동판
        g += f'<rect x="0" y="-226" width="33" height="9" fill="{M3}" stroke="{INK}" stroke-width="1.5"/>'  # 고정판
        for hx in (6, 14, 22):
            g += f'<rect x="{hx}" y="-226" width="3" height="9" fill="#fbfcfd"/>'
        g += f'<path d="M16 -217 L16 -60" stroke="{INK}" stroke-width="1.6"/>'
        g += f'<rect x="3" y="-60" width="27" height="70" rx="3" fill="#dfe3e8" stroke="{INK}" stroke-width="2"/>'  # 회로
        g += f'<rect x="8" y="-48" width="10" height="8" fill="{INK}"/><rect x="8" y="-30" width="16" height="8" fill="{INK}"/><rect x="8" y="-12" width="10" height="8" fill="{INK}"/>'
        g += f'<path d="M10 10 L10 112 M17 10 L17 112 M24 10 L24 112" stroke="{INK}" stroke-width="1.4"/>'
        for px in (8, 15, 22):  # 출력 단자 핀
            g += f'<rect x="{px}" y="108" width="5" height="20" fill="{M1}" stroke="{INK}" stroke-width="1.2"/>'
    if lamp is not None:
        lx, ly = (24, -30) if cut else (0, 0)
        if cut:
            col = YEL if lamp else M2
            g += f'<circle cx="{lx}" cy="{ly - 34}" r="5" fill="{col}" stroke="{INK}" stroke-width="1.4"/>'
            if lamp:
                g += f'<circle cx="{lx}" cy="{ly - 34}" r="10" fill="none" stroke="{YEL}" stroke-width="2.5"/>'
    if power and not cut:
        g += f'<rect x="-40" y="-150" width="80" height="250" rx="12" fill="none" stroke="{YEL}" stroke-width="6" opacity="0.9"/>'
    g += '</g>'
    return g


def stand(x, top, bot):
    """마이크 스탠드: 기둥 + 다리 셋(바닥에 붙어 있어 그림자 없이 먹색 선)"""
    return (f'<g {SH2}><rect x="{x - 9}" y="{top}" width="18" height="{bot - top}" rx="6" fill="{M3}" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x - 14}" y="{top + (bot - top) * 0.45:.0f}" width="28" height="22" rx="4" fill="{INK}"/>'
            f'<path d="M{x} {bot - 6} L{x - 90} {bot + 34} M{x} {bot - 6} L{x + 90} {bot + 34} M{x} {bot - 6} L{x + 16} {bot + 40}" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
            f'<path d="M{x - 26} {top} L{x + 26} {top - 24}" stroke="{INK}" stroke-width="12" stroke-linecap="round"/></g>')


def xlr_male(x, y, ang=0, sc=1.0):
    """XLR 수 플러그(핀 셋이 나온 끝). (x, y)는 선이 들어오는 쪽, ang 방향으로 핀이 나온다"""
    return (f'<g transform="translate({x} {y}) rotate({ang}) scale({sc})" {SH2}>'
            f'<rect x="0" y="-22" width="70" height="44" rx="10" fill="{INK}"/>'
            f'<rect x="58" y="-26" width="54" height="52" rx="6" fill="{M2}" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="64" y="-22" width="12" height="44" fill="{M1}"/>'
            f'<path d="M112 -12 h18 M112 0 h18 M112 12 h18" stroke="{INK}" stroke-width="5" stroke-linecap="round"/></g>')


def xlr_female(x, y, ang=0, sc=1.0):
    """XLR 암 플러그(구멍 셋 + 걸쇠 단추). (x, y)는 선이 들어오는 쪽, ang 방향이 구멍 쪽"""
    return (f'<g transform="translate({x} {y}) rotate({ang}) scale({sc})" {SH2}>'
            f'<rect x="0" y="-22" width="64" height="44" rx="10" fill="{INK}"/>'
            f'<rect x="52" y="-28" width="70" height="56" rx="8" fill="{M2}" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="60" y="-24" width="12" height="48" fill="{M1}"/>'
            f'<rect x="84" y="-38" width="22" height="12" rx="3" fill="{M3}" stroke="{INK}" stroke-width="2.5"/>'
            f'<circle cx="122" cy="-10" r="4" fill="{INK}"/><circle cx="122" cy="10" r="4" fill="{INK}"/><circle cx="122" cy="0" r="4" fill="{INK}"/></g>')


def speaker(x, y, w=160, h=250, punch=False, out=False):
    g = f'<g {SH2}><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="16" fill="#e4e8ec" stroke="{INK}" stroke-width="3"/>'
    cx = x + w / 2
    g += f'<circle cx="{cx}" cy="{y + h * 0.27}" r="{w * 0.15}" fill="{M3}" stroke="{INK}" stroke-width="3"/>'
    r = w * 0.33 * (1.12 if punch else 1)
    g += f'<circle cx="{cx}" cy="{y + h * 0.68}" r="{r:.0f}" fill="{M2}" stroke="{INK}" stroke-width="3"/>'
    g += f'<circle cx="{cx}" cy="{y + h * 0.68}" r="{r * 0.35:.0f}" fill="{M3}" stroke="{INK}" stroke-width="2.5"/></g>'
    if punch:
        pts = []
        for i in range(16):
            a = i * math.pi / 8
            rr = (w * 0.9) if i % 2 == 0 else (w * 0.62)
            pts.append(f'{cx + rr * math.cos(a):.0f},{y + h * 0.55 + rr * math.sin(a) * 0.95:.0f}')
        g = f'<polygon points="{" ".join(pts)}" fill="none" stroke="{RED}" stroke-width="8" stroke-linejoin="round"/>' + g
    if out:
        for k, rr in enumerate((60, 95)):
            g += (f'<path d="M{x - 18 - k * 34} {y + h * 0.68 - rr * 0.8:.0f} A{rr} {rr} 0 0 0 {x - 18 - k * 34} {y + h * 0.68 + rr * 0.8:.0f}" '
                  f'fill="none" stroke="{GREEN}" stroke-width="8" stroke-linecap="round"/>')
    return g


def strip(x, y, w, h, on=False, fader=0.8, big=False):
    """믹서 채널 한 줄(먹색 몸통). fader: 0 = 바닥, 1 = 맨 위. 맨 위에 +48V 단추"""
    k = 1.6 if big else 1.0
    g = f'<g {SH2}><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{26 * k:.0f}" fill="{INK}"/></g>'
    # +48V 단추(손으로 누르는 것, 그림자 3단)
    bw, bh = 160 * k, 92 * k
    bx, by = x + (w - bw) / 2, y + 40 * k
    g += f'<g {SH3}><rect x="{bx:.0f}" y="{by:.0f}" width="{bw:.0f}" height="{bh:.0f}" rx="{14 * k:.0f}" fill="#e4e8ec" stroke="#4b5058" stroke-width="3"/></g>'
    g += T(bx + bw * 0.42, by + bh * 0.66, '+48V', int(36 * k), 900, INK, 'middle')
    lc = YEL if on else '#4b5058'
    g += f'<circle cx="{bx + bw - 22 * k:.0f}" cy="{by + 22 * k:.0f}" r="{10 * k:.0f}" fill="{lc}" stroke="{INK}" stroke-width="2"/>'
    if on:
        g += f'<circle cx="{bx + bw - 22 * k:.0f}" cy="{by + 22 * k:.0f}" r="{18 * k:.0f}" fill="none" stroke="{YEL}" stroke-width="{4 * k:.0f}"/>'
    # 채널 줄 생김새(움직이지 않는 칸, 몸통보다 조금 밝게)
    # 페이더 홈과 눈금
    fx = x + w * 0.58
    f0, f1 = y + h - 90 * k, y + 230 * k
    g += f'<rect x="{fx - 6 * k:.0f}" y="{f1:.0f}" width="{12 * k:.0f}" height="{f0 - f1:.0f}" rx="{6 * k:.0f}" fill="#4b5058"/>'
    for i in range(9):
        ty = f1 + (f0 - f1) * i / 8
        g += f'<line x1="{x + w * 0.2:.0f}" y1="{ty:.0f}" x2="{x + w * 0.34:.0f}" y2="{ty:.0f}" stroke="#4b5058" stroke-width="{3 * k:.0f}"/>'
    ky = f0 - (f0 - f1) * fader
    kw, kh = 96 * k, 46 * k
    g += (f'<g {SH3}><rect x="{fx - kw / 2:.0f}" y="{ky - kh / 2:.0f}" width="{kw:.0f}" height="{kh:.0f}" rx="{8 * k:.0f}" fill="#e4e8ec" stroke="#4b5058" stroke-width="3"/>'
          f'<line x1="{fx - kw / 2 + 8:.0f}" y1="{ky:.0f}" x2="{fx + kw / 2 - 8:.0f}" y2="{ky:.0f}" stroke="{INK}" stroke-width="{3 * k:.0f}"/></g>')
    g += T(x + w / 2, y + h - 26 * k, '채널 1', int(26 * k), 700, '#cfeadd', 'middle')
    return g, (bx, by, bw, bh), (fx, ky, kw, kh)


# ---------- 그림 A: 전체 ----------
A_MIC = 'translate(300 720) rotate(-30)'
A_CABLE = 'M362 838 C380 960 410 1120 450 1200 L620 1200'


def pic_a(on=False, fader=0.8, mic_power=False, punch=False, out=False, plug_out=False):
    g = name(96, 446, '무대')
    g += stand(300, 760, 1176)
    g += f'<path d="{A_CABLE}" fill="none" stroke="#3a3f45" stroke-width="14" stroke-linecap="round"/>'
    g += pencil_mic(A_MIC, 1.0, power=mic_power)
    # 마이크 끝의 암 플러그(선에 달린 것). 빼면 아래로 34px 떨어진다
    d = 70 if plug_out else 0
    g += xlr_female(362 + d * 0.5, 838 + d * 0.87, -120, 0.75)
    g += xlr_male(560, 1200, 0, 0.62)
    g += f'<path d="M640 520 L560 520" stroke="#3a3f45" stroke-width="10"/>'
    g += speaker(400, 450, 160, 250, punch=punch, out=out)
    s, btn, fad = strip(640, 440, 240, 790, on=on, fader=fader)
    g += s
    g += name(404, 736, '메인 스피커', 26)
    g += name(96, 1262, '콘덴서 마이크', 26)
    return g, btn, fad


# ---------- 그림 B: 마이크 선 속 ----------

def pic_b(ghost=1.0, power=None, sound=None, term=False):
    g = name(96, 446, '마이크 선 하나를 크게')
    # 따로 잇는 전원 선(유령): 점선, 옅어진다
    g += f'<g opacity="{ghost}"><path d="M250 720 L780 720" stroke="{M3}" stroke-width="12" stroke-dasharray="26 18" stroke-linecap="round"/>'
    g += f'<rect x="790" y="694" width="64" height="52" rx="8" fill="none" stroke="{M3}" stroke-width="5" stroke-dasharray="10 8"/>'
    g += T(250, 676, '따로 잇는 전원 선', 30, 700, M3)
    if ghost < 1:
        g += f'<path d="M460 670 L580 770 M580 670 L460 770" stroke="{RED}" stroke-width="10" stroke-linecap="round"/>'
    g += '</g>'
    # 마이크 선(먹색 굵은 선) + 양 끝 플러그
    g += f'<path d="M250 920 L760 920" stroke="#3a3f45" stroke-width="30" stroke-linecap="round"/>'
    g += f'<path d="M250 912 L760 912" stroke="#5b626b" stroke-width="6"/>'
    g += xlr_female(250, 920, 180, 1.2)
    g += xlr_male(760, 920, 0, 1.2)
    g += name(96, 1030, '마이크 쪽', 30) + name(800, 1030, '믹서 쪽', 30)
    if power is not None:
        x = 760 - 510 * power
        g += marble(x, 920, 'power', '전기 +48V', math.pi, f'M750 920 L{x + 30:.0f} 920')
    if sound is not None:
        x = 250 + 510 * sound
        g += marble(x, 920, 'sound', '소리', 0, f'M260 920 L{x - 30:.0f} 920')
    if term:
        g += tag(96, 1170, '팬텀(phantom) = 유령', 'ink', 34)
    return g


# ---------- 그림 C: 마이크 속 ----------

def piano(x, y):
    g = f'<g {SH2}><rect x="{x}" y="{y}" width="170" height="130" rx="10" fill="#3a3f45" stroke="{INK}" stroke-width="3"/>'
    g += f'<rect x="{x + 10}" y="{y + 70}" width="150" height="40" fill="#fff" stroke="{INK}" stroke-width="2"/>'
    for i in range(1, 10):
        g += f'<line x1="{x + 10 + i * 15}" y1="{y + 70}" x2="{x + 10 + i * 15}" y2="{y + 110}" stroke="{INK}" stroke-width="1.5"/>'
    for i in (1, 2, 4, 5, 6, 8, 9):
        g += f'<rect x="{x + 6 + i * 15}" y="{y + 70}" width="8" height="24" fill="{INK}"/>'
    g += f'<rect x="{x + 6}" y="{y + 130}" width="12" height="40" fill="{INK}"/><rect x="{x + 152}" y="{y + 130}" width="12" height="40" fill="{INK}"/></g>'
    return g


CX, CY, CS = 330, 968, 1.9


def pic_c(lamp=False, power=None, sound=None, waves=False, fail=False):
    g = name(560, 446, '콘덴서 마이크 속')
    g += pencil_mic(f'translate({CX} {CY})', CS, lamp=lamp, cut=True)
    # 지역 좌표 × 2.6 + (390, 790): 진동판 y −236 → 176? 너무 위 → 아래 식으로 자리를 적는다
    def at(lx, ly):
        return CX + lx * CS, CY + ly * CS
    # 이름표와 지시선
    for (lx, ly, s) in ((33, -236, '진동판'), (33, -222, '고정판'), (30, -25, '회로'), (28, 118, '출력 단자')):
        x0, y0 = at(lx, ly)
        ty = y0 + (-8 if s == '진동판' else 44 if s == '고정판' else 12)
        g += f'<path d="M{x0 + 6:.0f} {y0:.0f} L620 {ty - 10:.0f}" stroke="{INK}" stroke-width="2.5"/>'
        g += f'<circle cx="{x0 + 6:.0f}" cy="{y0:.0f}" r="5" fill="{INK}"/>'
        g += T(632, ty, s, 34, 700)
    if waves:
        for k, rr in enumerate((40, 80)):
            cx, cy = CX, 455 - k * 26
            g += f'<path d="M{cx - rr * 1.2} {cy + 10} Q{cx} {cy - rr * 0.35} {cx + rr * 1.2} {cy + 10}" fill="none" stroke="{GREEN}" stroke-width="8" stroke-linecap="round"/>'
    if power is not None:
        x0, yb = at(15, 112)
        _, yt = at(15, 14)
        y = yb - (yb - yt) * power
        g += marble(x0, y, 'power', None, -math.pi / 2, f'M{x0:.0f} {yb:.0f} L{x0:.0f} {y + 30:.0f}')
    if sound is not None:
        x0, yt = at(24, 14)
        _, yb = at(24, 112)
        y = yt + (yb - yt) * sound
        g += marble(x0, y, 'sound', None, math.pi / 2, f'M{x0:.0f} {yt:.0f} L{x0:.0f} {y - 30:.0f}')
    if fail:
        g += tag(560, 1160, '소리가 작거나 없음', 'red', 30)
    g += piano(96, 1040)
    g += name(96, 1262, '합창 · 피아노', 26)
    return g


def dyn_mic(cx, top, sc=1.0, power=None, sound=None):
    """보컬용 다이내믹 마이크(공 모양 망), 오른쪽 반을 잘라 속(진동판·코일·자석)을 보인다"""
    def P(x, y):
        return cx + x * sc, top + y * sc
    g = f'<g transform="translate({cx} {top}) scale({sc})"><g {SH2}>'
    g += f'<path d="M-62 210 L-40 540 L40 540 L62 210 Z" fill="{M2}" stroke="{INK}" stroke-width="3"/>'
    g += f'<path d="M-50 220 L-34 536 L-20 536 L-34 220 Z" fill="{M1}"/><path d="M34 220 L22 536 L34 536 L50 220 Z" fill="{M3}"/>'
    g += f'<rect x="-36" y="540" width="72" height="50" rx="8" fill="{M3}" stroke="{INK}" stroke-width="3"/>'
    g += f'<circle cx="0" cy="110" r="110" fill="url(#mesh)" stroke="{INK}" stroke-width="3"/>'
    g += f'<rect x="-74" y="196" width="148" height="26" rx="6" fill="{M3}" stroke="{INK}" stroke-width="3"/></g>'
    # 잘라 본 속(오른쪽 반)
    g += f'<path d="M0 6 A104 104 0 0 1 104 110 L104 120 L70 196 L0 196 Z" fill="#fbfcfd" stroke="{INK}" stroke-width="2.5"/>'
    g += f'<path d="M0 40 A70 70 0 0 1 70 110" fill="none" stroke="#c9ced5" stroke-width="16"/>'  # 스펀지
    g += f'<path d="M0 118 Q36 104 72 120" fill="none" stroke="{INK}" stroke-width="3"/>'  # 진동판
    g += f'<rect x="20" y="122" width="22" height="34" fill="#fbfcfd" stroke="{INK}" stroke-width="2.5"/>'  # 코일
    for i in range(4):
        g += f'<line x1="20" y1="{128 + i * 8}" x2="42" y2="{128 + i * 8}" stroke="{INK}" stroke-width="1.5"/>'
    g += f'<rect x="4" y="150" width="58" height="42" rx="4" fill="#3a3f45" stroke="{INK}" stroke-width="2"/>'  # 자석
    g += '</g>'
    labels = ((60, 116, '진동판', 560), (42, 140, '코일', 660), (56, 182, '자석', 760))
    for lx, ly, s, ty in labels:
        x0, y0 = P(lx, ly)
        g += f'<path d="M{x0:.0f} {y0:.0f} L780 {ty - 10}" stroke="{INK}" stroke-width="2.5"/><circle cx="{x0:.0f}" cy="{y0:.0f}" r="5" fill="{INK}"/>'
        g += T(790, ty, s, 32)
    return g


def ribbon_mic(cx, top):
    g = f'<g {SH2}><rect x="{cx - 80}" y="{top}" width="160" height="300" rx="70" fill="url(#mesh)" stroke="{INK}" stroke-width="3"/>'
    g += f'<rect x="{cx - 44}" y="{top + 300}" width="88" height="280" rx="10" fill="{M2}" stroke="{INK}" stroke-width="3"/>'
    g += f'<rect x="{cx - 34}" y="{top + 300}" width="14" height="280" fill="{M1}"/><rect x="{cx + 18}" y="{top + 300}" width="16" height="280" fill="{M3}"/>'
    g += f'<rect x="{cx - 36}" y="{top + 580}" width="72" height="50" rx="8" fill="{M3}" stroke="{INK}" stroke-width="3"/></g>'
    # 창으로 본 속: 자석 둘 사이의 주름진 띠
    g += f'<rect x="{cx - 52}" y="{top + 50}" width="104" height="200" rx="12" fill="#fbfcfd" stroke="{INK}" stroke-width="2.5"/>'
    g += f'<rect x="{cx - 46}" y="{top + 60}" width="24" height="180" fill="#3a3f45"/><rect x="{cx + 22}" y="{top + 60}" width="24" height="180" fill="#3a3f45"/>'
    zz = ' '.join(f'{cx + (6 if i % 2 else -6)},{top + 64 + i * 9}' for i in range(20))
    g += f'<polyline points="{zz}" fill="none" stroke="{M3}" stroke-width="5"/>'
    g += f'<path d="M{cx + 8} {top + 150} L{cx + 150} {top + 120}" stroke="{INK}" stroke-width="2.5"/>'
    g += T(cx + 160, top + 112, '얇은 금속 띠', 32)
    return g


def booklet(x, y):
    return (f'<g {SH3}><path d="M{x} {y} L{x + 70} {y + 12} L{x + 70} {y + 122} L{x} {y + 110} Z" fill="#fff" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M{x + 140} {y} L{x + 70} {y + 12} L{x + 70} {y + 122} L{x + 140} {y + 110} Z" fill="#fff" stroke="{INK}" stroke-width="4"/>'
            + ''.join(f'<line x1="{x + 12}" y1="{y + 30 + i * 18}" x2="{x + 58}" y2="{y + 38 + i * 18}" stroke="{M3}" stroke-width="4"/>' for i in range(4))
            + ''.join(f'<line x1="{x + 82}" y1="{y + 38 + i * 18}" x2="{x + 128}" y2="{y + 30 + i * 18}" stroke="{M3}" stroke-width="4"/>' for i in range(4))
            + '</g>')


def check(x, y, r=34, col='#0a7548'):
    return (f'<g {SH3}><circle cx="{x}" cy="{y}" r="{r}" fill="{col}" stroke="#fff" stroke-width="4"/>'
            f'<path d="M{x - r * 0.45:.0f} {y:.0f} L{x - r * 0.1:.0f} {y + r * 0.35:.0f} L{x + r * 0.5:.0f} {y - r * 0.35:.0f}" fill="none" stroke="#fff" stroke-width="{r * 0.22:.0f}" stroke-linecap="round" stroke-linejoin="round"/></g>')


def pic_c2(stage):
    """s5: 왼쪽에 작아진 콘덴서, 오른쪽에 다이내믹(stage 0·1) 또는 리본(stage 2·3)"""
    g = name(96, 446, '마이크마다 다르다')
    g += pencil_mic('translate(200 860)', 1.45, lamp=True, cut=True)
    g += name(110, 1262, '콘덴서', 26)
    g += f'<line x1="330" y1="470" x2="330" y2="1230" stroke="#e0e0e0" stroke-width="3"/>'
    if stage <= 1:
        g += dyn_mic(560, 480, 1.12)
        g += name(500, 1262, '보컬용 다이내믹', 26)
        g += marble(560, 1196, 'sound', None, math.pi / 2, 'M560 1150 L560 1166')
        g += check(700, 500)
        if stage == 1:
            g += marble(620, 1200, 'power', None, -math.pi / 2, 'M620 1240 L620 1225')
    else:
        g += ribbon_mic(520, 480)
        g += name(470, 1262, '리본 마이크', 26)
        if stage == 3:
            g += booklet(740, 900)
            g += ring(720, 880, 180, 162)
            g += T(810, 1100, '설명서', 32, 700, INK, 'middle')
    return g


# ---------- 그림 C 안의 모양 바꾸기: DI 줄 (고침 2) ----------
DI_X0, DI_X1, DI_Y0, DI_Y1 = 330, 680, 760, 960  # 상자 앞면
DI_XLR = 'M800 860 L870 860 Q900 860 900 890 L900 1050 Q900 1080 870 1080 L840 1080 Q820 1080 820 1100 L820 1112'


def di_box(active=True, lit=False):
    """DI 박스(로고 없음): 금속 몸통 세 톤 + 양쪽 끝 마개(나사 넷). 왼쪽 끝이 입력(55), 오른쪽 끝이 출력(XLR).
    active면 앞면에 전원 불빛 자리가 있다(lit이면 노랗게 켜짐)."""
    x0, x1, y0, y1 = DI_X0, DI_X1, DI_Y0, DI_Y1
    g = f'<g {SH2}><rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" rx="18" fill="{M2}" stroke="{INK}" stroke-width="3"/>'
    g += f'<rect x="{x0 + 48}" y="{y0 + 6}" width="{x1 - x0 - 96}" height="34" fill="{M1}"/>'
    g += f'<rect x="{x0 + 48}" y="{y1 - 40}" width="{x1 - x0 - 96}" height="34" fill="{M3}"/>'
    for ex in (x0, x1 - 44):  # 끝 마개
        g += f'<rect x="{ex}" y="{y0}" width="44" height="{y1 - y0}" rx="14" fill="{M3}" stroke="{INK}" stroke-width="3"/>'
        for sy in (y0 + 22, y1 - 22):
            g += f'<circle cx="{ex + 22}" cy="{sy}" r="6" fill="{M1}" stroke="{INK}" stroke-width="2"/>'
    g += f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" rx="18" fill="none" stroke="{INK}" stroke-width="3"/></g>'
    if active:
        lc = YEL if lit else M3
        g += f'<circle cx="{x1 - 90}" cy="{y0 + 70}" r="13" fill="{lc}" stroke="{INK}" stroke-width="2.5"/>'
        if lit:
            g += f'<circle cx="{x1 - 90}" cy="{y0 + 70}" r="24" fill="none" stroke="{YEL}" stroke-width="5"/>'
    return g


def ts_plug():
    """기타·건반 쪽 55(TS) 선과 플러그. 상자 왼쪽 끝(입력)에 꽂혀 있다"""
    return (f'<path d="M130 860 L240 860" stroke="#3a3f45" stroke-width="14" stroke-linecap="round"/>'
            f'<g {SH2}><rect x="230" y="838" width="72" height="44" rx="10" fill="{INK}"/>'
            f'<rect x="300" y="846" width="30" height="28" fill="{M2}" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="304" y="850" width="8" height="20" fill="{M1}"/></g>')


def mixer_stub(on=True):
    """믹서 채널 한 칸(먹색, +48V 단추와 불빛). XLR 선이 위로 들어온다"""
    g = f'<g {SH2}><rect x="690" y="1112" width="250" height="118" rx="20" fill="{INK}"/></g>'
    g += f'<g {SH3}><rect x="710" y="1132" width="150" height="78" rx="12" fill="#e4e8ec" stroke="#4b5058" stroke-width="3"/></g>'
    g += T(785, 1185, '+48V', 36, 900, INK, 'middle')
    lc = YEL if on else '#4b5058'
    g += f'<circle cx="900" cy="1171" r="11" fill="{lc}" stroke="{INK}" stroke-width="2"/>'
    if on:
        g += f'<circle cx="900" cy="1171" r="20" fill="none" stroke="{YEL}" stroke-width="4"/>'
    return g


def pic_e(stage):
    """s6: 기타·건반 → 55 선 → DI 박스 → XLR 선 → 믹서 채널(+48V).
    stage 0 상자 등장, 1 소리(초록 구슬)가 지나감, 2 전기(노란 구슬)가 믹서에서 올라옴, 3 상자에 닿아 불빛, 4 패시브로 바뀜"""
    g = ts_plug()
    g += f'<path d="{DI_XLR}" fill="none" stroke="#3a3f45" stroke-width="14" stroke-linecap="round"/>'
    g += mixer_stub(on=stage < 4)
    g += di_box(active=stage < 4, lit=stage == 3)
    g += xlr_female(800, 860, 180, 0.9)
    g += name(150, 820, '기타·건반에서', 26)
    g += name(330, 1010, '입력 55', 24) + name(590, 1010, '출력 XLR', 24)
    g += T((DI_X0 + DI_X1) / 2, 1080, {0: 'DI 박스', 1: 'DI 박스', 4: '패시브 DI 박스'}.get(stage, '액티브 DI 박스'), 34, 800, INK, 'middle')
    g += name(556, 1180, '믹서 채널', 26)
    if stage in (1, 4):
        g += marble(900, 990, 'sound', None, math.pi / 2, 'M140 860 L220 860 M700 860 L870 860 Q900 860 900 890 L900 960')
    if stage == 2:
        g += marble(900, 960, 'power', None, -math.pi / 2, 'M820 1112 L820 1100 Q820 1080 840 1080 L870 1080 Q900 1080 900 1050 L900 1000')
    if stage == 3:
        g += marble(740, 860, 'power', None, math.pi, 'M820 1112 L820 1100 Q820 1080 840 1080 L870 1080 Q900 1080 900 1050 L900 890 Q900 860 870 860 L780 860')
    if stage == 4:
        g += check(DI_X1 - 70, DI_Y0 - 10)
    # 판을 채우게 1.15배(가운데 x 540, 상자 가운데 y 860 → 770)
    return name(96, 446, '마이크 말고도') + f'<g transform="translate(540 770) scale(1.15) translate(-540 -860)">{g}</g>'


# ---------- 그림 D: 채널 줄 크게 ----------

def pic_d(on=False, fader=0.85, n=None, all_n=False, out=False, punch=False, power_out=False, down_arrow=False, up_arrow=False):
    g = name(96, 446, '믹서 채널 1을 크게')
    g += f'<path d="M170 1150 L76 1150" stroke="#3a3f45" stroke-width="14" stroke-linecap="round"/>'
    g += name(76, 1116, '마이크로', 24)
    g += f'<path d="M530 700 L640 700" stroke="#3a3f45" stroke-width="12"/>'
    g += speaker(640, 480, 240, 330, punch=punch, out=False)
    if out:
        for k, rr in enumerate((70, 110)):
            g += (f'<path d="M{900 + k * 30} {700 - rr * 0.7:.0f} A{rr} {rr} 0 0 1 {900 + k * 30} {700 + rr * 0.7:.0f}" '
                  f'fill="none" stroke="{GREEN}" stroke-width="9" stroke-linecap="round"/>')
    s, (bx, by, bw, bh), (fx, ky, kw, kh) = strip(170, 470, 360, 780, on=on, fader=fader, big=True)
    g += s
    if power_out:
        g += marble(120, 1150, 'power', None, math.pi, 'M160 1150 L150 1150')
    if down_arrow:
        g += f'<path d="M{fx + 110:.0f} {ky - 170:.0f} L{fx + 110:.0f} {ky - 20:.0f}" stroke="{YEL}" stroke-width="12" stroke-linecap="round"/>'
        g += f'<path d="M{fx + 88:.0f} {ky - 46:.0f} L{fx + 110:.0f} {ky - 14:.0f} L{fx + 132:.0f} {ky - 46:.0f}" fill="none" stroke="{YEL}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'
    if up_arrow:
        g += f'<path d="M{fx + 110:.0f} {ky + 170:.0f} L{fx + 110:.0f} {ky + 20:.0f}" stroke="{YEL}" stroke-width="12" stroke-linecap="round"/>'
        g += f'<path d="M{fx + 88:.0f} {ky + 46:.0f} L{fx + 110:.0f} {ky + 14:.0f} L{fx + 132:.0f} {ky + 46:.0f}" fill="none" stroke="{YEL}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'
    pos = {1: (590, 1110), 2: (590, by + bh / 2), 3: (590, 840)}
    if all_n:
        for k in (1, 2, 3):
            g += badge(pos[k][0], pos[k][1], k, 34)
    elif n:
        g += badge(pos[n][0], pos[n][1], n, 44)
    return g, (bx, by, bw, bh), (fx, ky, kw, kh)


# ---------- 컷 ----------
LABEL = '역할과 조심할 것'
Q = '팬텀파워, <mark>48V</mark> 버튼이 뭘까요?'
Q_DONE = Q + ' <span style="display:inline-block;width:54px;height:54px;border-radius:50%;background:#fff;color:#0a7548;text-align:center;line-height:54px;font-size:40px;vertical-align:6px">✓</span>'

CUTS = []


def cut(no, scene, t0, t1, svg, sub, narr, move, sound, src, problem=False, q=Q, end=False, panel=True):
    CUTS.append(dict(no=no, scene=scene, t0=t0, t1=t1, svg=svg, sub=sub, narr=narr, move=move, sound=sound, src=src,
                     problem=problem, q=q, end=end, panel=panel))


L1 = '<code>w2/02-microphones.mdx</code>'
L1a = L1 + ' 「팬텀 파워: 마이크 선으로 보내는 전기」'
L1b = L1 + ' 「팬텀 파워 다룰 때」'
SHURE = 'Shure 「What is Phantom Power & Why Do I Need It?」(레슨 출처 주석의 주소, 2026-12-13 다시 확인) · <b>확인 필요</b>'

# s1 질문 (0~5.0)
g, btn, fad = pic_a(fader=0.8)
bx, by, bw, bh = btn
cut(1, 's1', 0.0, 2.4, g + ring(bx - 14, by - 14, bw + 28, bh + 28),
    ('믹서의 <mark>48V</mark> 버튼', '무엇을 켜는 버튼일까요?'),
    '믹서에 있는 사십팔 볼트 버튼, 이건 무엇을 켜는 버튼일까요?',
    '0.0 그림 A(무대의 콘덴서 마이크 → 마이크 선 → 믹서 채널 → 메인 스피커)와 제목, +48V 단추의 노란 테두리가 이미 있다(첫 프레임 = 썸네일). 움직이는 것 없음',
    '톡(0.0, 질문 등장)', L1, )
cut(2, 's1', 2.4, 5.0, g + ring(bx - 14, by - 14, bw + 28, bh + 28) + tag(bx - 120, by + bh + 40, '?', 'yellow', 52),
    ('믹서의 <mark>48V</mark> 버튼', '무엇을 켜는 버튼일까요?'),
    '앞 컷에서 이어짐',
    '2.4 단추 아래에 노란 물음표 딱지가 톡 튀어나온다(움직이는 것 하나)',
    '없음', L1)

# s2 버튼 = 팬텀 파워 (5.0~12.3, 7.3초)
g, btn, fad = pic_a(on=True, fader=0.8)
bx, by, bw, bh = btn
cut(3, 's2', 0.0, 2.6, g + finger(bx + bw / 2, by + bh / 2 + 10, -60, press=True),
    ('이 버튼은', '<mark>팬텀 파워</mark>를 켜요'),
    '이 버튼은 팬텀 파워를 켜요.',
    '0.4 손가락이 오른쪽 아래에서 들어와 단추를 누른다: 단추가 4px 눌리고 손가락 그림자가 짧아진다 → 0.6 단추 오른쪽 위 불빛이 노랗게 켜진다(노랑 = 전기) → 1.6 손가락이 빠진다',
    '딸깍(0.6, 단추)', L1a)
cut(4, 's2', 2.6, 5.0,
    g + marble(560, 1200, 'power', '전기', math.pi, 'M620 1200 L590 1200'),
    ('믹서가 마이크 선으로', '마이크에 보내는 <mark>전기</mark>'),
    '팬텀 파워는 믹서가 마이크 선으로 마이크에 보내는 전기예요.',
    '2.6 노란 구슬 하나가 채널 아래 입력에서 나와 마이크 선을 거꾸로(믹서 → 마이크) 따라간다(2.4초, 움직이는 것 하나). 지나온 길은 노란 점선으로 남는다. 「전기」 딱지가 구슬을 따라간다',
    '없음', L1a)
cut(5, 's2', 5.0, 7.3,
    pic_a(on=True, fader=0.8, mic_power=True)[0]
    + f'<path d="M620 1200 L450 1200 C410 1120 380 960 362 838" fill="none" stroke="{YEL}" stroke-width="8" stroke-dasharray="2 16" stroke-linecap="round"/>'
    + ring(410, 1150, 220, 100, dash=True),
    ('믹서가 마이크 선으로', '마이크에 보내는 <mark>전기</mark>'),
    '앞 컷에서 이어짐',
    '5.0 구슬이 마이크 꼬리에 닿아 사라지고 마이크 몸통에 노란 테두리가 한 번 켜진다 → 6.8 바닥의 마이크 선 한 토막에 노란 점선 테두리(다음에 커질 자리)',
    '없음', L1a)

# s3 선 속 (12.3~20.3, 8.0초)
cut(6, 's3', 0.0, 2.6, pic_b(ghost=1.0),
    ('전원 선이 <mark>따로 없어요</mark>', '마이크 선 하나뿐이에요'),
    '전원 선이 따로 없이 소리가 오는 그 선을 타고 보이지 않게 가서, 유령이라는 뜻의 팬텀이라고 불러요.',
    '0.0 창 넘어가기(0.6초): 바닥의 마이크 선 토막이 판 크기로 커져 그림 B가 된다(10편 「창」 방법, 같은 먹색 선이 그대로 굵어진다) → 0.9 위에 「따로 잇는 전원 선」 점선이 그어진다(먹색 선과 나란히)',
    '휙(0.1, A → B)', L1a + ', 그림 G11-2 「전기를 위한 선이 따로 없다」')
cut(7, 's3', 2.6, 5.2, pic_b(ghost=0.35, power=0.55),
    ('전원 선이 <mark>따로 없어요</mark>', '마이크 선 하나뿐이에요'),
    '앞 컷에서 이어짐',
    '2.6 점선 전원 선에 빨간 X가 그어지고 옅어진다(0.4초) → 3.0 노란 구슬이 믹서 쪽에서 마이크 쪽으로 간다(2.2초). 지금 움직이는 것은 구슬 하나',
    '없음', L1a)
cut(8, 's3', 5.2, 8.0, pic_b(ghost=0.0, sound=0.55, term=True),
    ('보이지 않게 가는 전기라서', '이름이 <mark>팬텀</mark>'),
    '앞 컷에서 이어짐',
    '5.2 노란 구슬은 마이크 쪽에서 멈춘 채 옅어지고, 초록 구슬(소리)이 마이크 쪽에서 믹서 쪽으로 같은 선을 반대로 간다(2.0초). 전원 선 점선은 다 사라진다(보이지 않는 전원) → 6.6 용어 딱지 「팬텀(phantom) = 유령」 톡',
    '없음', L1a + '. 「유령이라는 뜻, 보이지 않게 가는 전원」: ' + SHURE)

# s4 콘덴서 (20.3~30.4, 10.1초)
cut(9, 's4', 0.0, 2.5, pic_c(lamp=False),
    ('합창·피아노에 많이 쓰는', '<mark>콘덴서</mark> 마이크'),
    '합창이나 피아노에 많이 쓰는 콘덴서 마이크는 이 전기로 안의 회로가 돌아요.',
    '0.0 B → A로 물러난다(0.5초) → 0.5 마이크 머리에 노란 점선 테두리 → 0.6 창 넘어가기(0.6초)로 마이크가 커지며 오른쪽 반이 잘린 속(진동판·고정판·회로·출력 단자)이 보인다. 회로의 불빛은 회색. 이름표는 1.2부터 위에서 아래로 차례로(0.15초 간격)',
    '휙(0.5, 마이크로 다가감)', L1 + ' 「콘덴서 마이크는 전기가 있어야 돈다」, 「자리마다 맞는 마이크」(성가대·피아노·어쿠스틱 악기). 부품 이름: 그림 G08-1')
cut(10, 's4', 2.5, 5.0, pic_c(lamp=True, power=0.9),
    ('안의 <mark>회로</mark>가', '이 전기로 돌아요'),
    '앞 컷에서 이어짐',
    '2.5 노란 구슬이 출력 단자 핀에서 선을 타고 회로로 올라간다(1.2초) → 3.7 회로의 불빛이 노랗게 켜진다. 움직이는 것은 구슬, 그다음 불빛',
    '없음', L1 + ' 「콘덴서 마이크는 전기가 있어야 돈다」')
cut(11, 's4', 5.0, 7.4, pic_c(lamp=True, waves=True, sound=0.6),
    ('안의 <mark>회로</mark>가', '이 전기로 돌아요'),
    '그래서 켜지 않으면 소리가 아주 작거나 아예 안 나요.(앞 문장 끝 ~ 이 문장 앞)',
    '5.0 그릴 위에서 초록 물결 둘이 내려와 진동판에 닿고, 진동판 선이 위아래로 3번 떤다(0.8초) 뒤 멈춘다 → 5.9 초록 구슬(소리 신호)이 회로에서 출력 단자로 내려간다(1.2초)',
    '없음', L1 + ' 「콘덴서 마이크는 전기가 있어야 돈다」(얇은 진동판이 고정판 가까이에서 떨면 둘 사이 전기가 바뀐다)')
cut(12, 's4', 7.4, 10.1, pic_c(lamp=False, fail=True),
    ('48V를 안 켜면', '소리가 <mark>작거나 안 나요</mark>'),
    '앞 컷에서 이어짐',
    '7.4 라벨 점이 빨강 → 노란 선이 걷히고 회로 불빛이 회색으로 꺼진다. 진동판은 같이 떨지만(물결 한 번) 초록 구슬이 나오지 않는다 → 8.4 빨간 딱지 「소리가 작거나 없음」 톡',
    '없음', L1 + ' 처음 장면(「소리가 아주 작거나 아예 안 난다」), 「처음 장면의 답」', problem=True)

# s5 다이내믹·리본 (30.4~41.2, 10.8초)
cut(13, 's5', 0.0, 2.8, pic_c2(0),
    ('보컬용 <mark>다이내믹</mark> 마이크는', '전원이 필요 없어요'),
    '보컬용 다이내믹 마이크는 전원이 필요 없어서 켜져 있어도 대부분 괜찮아요.',
    '0.0 그림 C 안의 모양 바꾸기(0.5초): 콘덴서가 줄어 왼쪽으로 비키고(불빛은 켜진 채) 오른쪽에 공 모양 망의 다이내믹 마이크가 반으로 잘린 채 들어온다(진동판·코일·자석) → 1.2 초록 구슬이 노란 구슬 없이 바로 꼬리로 내려간다 → 2.2 초록 체크 톡',
    '없음(한 그림 안의 모양 바꾸기)', L1 + ' 「다이내믹 마이크는 전원 없이 돈다」(자석과 코일), 「자리마다 맞는 마이크」(보컬)')
cut(14, 's5', 2.8, 5.4, pic_c2(1),
    ('48V가 켜져 있어도', '<mark>대부분 괜찮아요</mark>'),
    '앞 컷에서 이어짐',
    '2.8 노란 구슬 하나가 다이내믹 꼬리로 들어왔다 그대로 멈춘다(0.8초). 초록 구슬과 초록 체크는 그대로다(전기가 와도 달라지지 않는다)',
    '없음', L1b + ' 「다이내믹 마이크는 켜져 있어도 대부분 문제없다」')
cut(15, 's5', 5.4, 8.0, pic_c2(2),
    ('<mark>리본 마이크</mark>는', '얇은 금속 띠로 받아요'),
    '얇은 금속 띠로 받는 리본 마이크는 설명서를 먼저 확인하세요.',
    '5.4 다이내믹이 오른쪽으로 밀려 나가고 같은 자리에 리본 마이크가 들어온다(0.5초). 망 안의 창으로 자석 둘 사이 주름진 띠가 보인다 → 6.2 이름표 「얇은 금속 띠」',
    '톡(5.4, 리본 마이크 등장)', L1b + ' 「리본 마이크(얇은 금속 띠로 받는 마이크)는 설명서를 먼저 확인한다」')
cut(16, 's5', 8.0, 10.8, pic_c2(3),
    ('리본 마이크는', '<mark>설명서</mark>를 먼저 확인'),
    '앞 컷에서 이어짐',
    '8.0 설명서 그림이 튀어나오고 노란 테두리가 두른다(움직이는 것 하나)',
    '없음', L1b)

# s6 DI 박스 (41.2~52.9, 11.7초) 고침 2
RADIAL = ('Radial Engineering 「Direct Boxes – A Brief Overview」 https://www.radialeng.com/blog/direct-boxes-a-brief-overview (2026-12-14 확인: '
          '패시브 DI는 다이내믹 마이크처럼 전원이 없어도 돌고, 액티브 DI는 콘덴서 마이크처럼 48V나 전지가 있어야 돌며 대부분 48V 팬텀 파워를 쓴다) · <b>확인 필요</b>')
L3 = '<code>w2/03-wireless-instruments.mdx</code> 「DI 박스: 악기 소리를 마이크 선에 싣는다」'
cut(17, 's6', 0.0, 2.3, pic_e(0),
    ('기타·건반 소리를 마이크 선에 싣는', '<mark>DI 박스</mark>'),
    '기타나 건반 소리를 마이크 선에 싣는 디아이 박스 가운데, 전원이 필요한 액티브 디아이도 대개 이 전기로 돌아요.',
    '0.0 그림 C 안의 모양 바꾸기(0.5초): 리본 마이크와 설명서가 오른쪽으로 밀려 나가고, 왼쪽에서 55 선 → DI 박스 → XLR 선 → 믹서 채널 한 칸이 들어온다. 믹서의 +48V는 켜진 채(불빛 노랑). 상자는 금속 몸통에 양쪽 끝 마개, 왼쪽 끝이 입력(55), 오른쪽 끝이 출력(XLR). 그 밖에는 멈춰 있다',
    '없음(한 그림 안의 모양 바꾸기. 효과음은 10개 그대로 둔다)', L3 + ', <code>w2/03</code> 「무엇을 어디에 꽂나」(기타·건반: 55 선 → DI 박스 → XLR 선)')
cut(18, 's6', 2.3, 4.5, pic_e(1),
    ('기타·건반 소리를 마이크 선에 싣는', '<mark>DI 박스</mark>'),
    '앞 컷에서 이어짐',
    '2.3 초록 구슬 하나가 55 선을 따라 상자로 들어갔다가 XLR 선으로 나와 믹서 쪽으로 내려간다(1.4초, 움직이는 것 하나). 지나간 길은 초록 점선으로 남는다',
    '없음', L3 + '(「기타·건반의 55 선(TS) 소리를 마이크 크기의 밸런스 신호로 바꾼다. 그래서 무대 박스까지 XLR 선으로 길게 보낼 수 있다」)')
cut(19, 's6', 4.5, 6.6, pic_e(2),
    ('전원이 필요한 <mark>액티브 DI</mark>도', '이 전기로 돌아요'),
    '앞 컷에서 이어짐',
    '4.5 초록 점선이 걷히고 상자 이름이 「액티브 DI 박스」로 바뀐다 → 4.8 노란 구슬 하나가 믹서의 +48V에서 나와 XLR 선을 거꾸로 타고 올라간다(움직이는 것 하나, s2에서 마이크로 가던 것과 같은 구슬)',
    '없음', RADIAL)
cut(20, 's6', 6.6, 8.7, pic_e(3),
    ('전원이 필요한 <mark>액티브 DI</mark>도', '이 전기로 돌아요'),
    '앞 컷에서 이어짐',
    '6.6 노란 구슬이 상자 오른쪽 끝(출력 XLR)으로 들어가고 → 7.0 상자 앞면의 불빛이 노랗게 켜진다(콘덴서 마이크 회로 불빛과 같은 표시). 불빛은 「안의 회로가 돈다」를 보이는 이 편의 표시이고, 실제 상자에 불빛이 꼭 있는 것은 아니다',
    '없음', RADIAL)
cut(21, 's6', 8.7, 11.7, pic_e(4),
    ('<mark>패시브 DI</mark>는', '전원이 필요 없어요'),
    '패시브 디아이는 전원이 필요 없어요.',
    '8.7 노란 구슬이 걷히고 상자가 제자리에서 패시브 DI로 바뀐다(0.4초: 불빛 자리가 없는 상자, 이름 「패시브 DI 박스」), 믹서 +48V 불빛도 꺼진다 → 9.4 초록 구슬이 다시 55 선 → 상자 → XLR로 지나간다(전기 없이 소리가 간다) → 10.6 상자 위에 초록 체크 톡',
    '없음', RADIAL)

# s7 조심 1: 퍽 (52.9~60.7, 7.8초)
g, btn, fad = pic_a(on=False, fader=0.8)
bx, by, bw, bh = btn
fx, ky, kw, kh = fad
cut(22, 's7', 0.0, 2.6, g + ring(fx - kw / 2 - 16, ky - kh / 2 - 16, kw + 32, kh + 32),
    ('조심할 것은', '켜고 <mark>끄는 순간</mark>'),
    '조심할 것은 켜고 끄는 순간이에요. 페이더를 올려 둔 채 누르면 스피커로 퍽 소리가 나갈 수 있어요.',
    '0.0 그림 C(DI 줄) → A로 물러난다(0.6초, 믹서 채널 자리로 줄어든다). 48V는 꺼져 있고 페이더는 위에 있다 → 0.8 라벨 점이 빨강 → 1.0 페이더 손잡이에 노란 테두리(「올려 둔 채」)',
    '휙(0.1, C → A)', L1b, problem=True)
cut(23, 's7', 2.6, 5.0, pic_a(on=True, fader=0.8)[0] + finger(bx + bw / 2, by + bh / 2 + 10, -60, press=True),
    ('페이더를 올려 둔 채 누르면', '<mark>퍽</mark> 소리가 나갈 수 있어요'),
    '앞 컷에서 이어짐',
    '2.6 노란 테두리가 걷히고 손가락이 단추를 누른다, 불빛이 노랗게 켜진다(움직이는 것 하나)',
    '딸깍(2.8, 단추)', L1b, problem=True)
g2, _, _ = pic_a(on=True, fader=0.8, punch=True)
cut(24, 's7', 5.0, 7.8, g2 + T(330, 560, '퍽!', 64, 900, RED, 'middle'),
    ('페이더를 올려 둔 채 누르면', '<mark>퍽</mark> 소리가 나갈 수 있어요'),
    '앞 컷에서 이어짐',
    '5.0 메인 스피커의 큰 진동판이 한 번 튀어나왔다 들어가고(0.3초) 빨간 톱니 테두리 + 「퍽!」이 스피커 왼쪽에 톡. 0.8초 뒤 테두리만 걷힌다. 퍽 소리 자체는 들려주지 않는다(기획서 「정할 것」 1)',
    '없음(퍽 소리를 들려줄지는 「정할 것」 1)', L1b + ' 「순간 "퍽" 소리가 나갈 수 있다」', problem=True)

# s8 할 일 (60.7~69.5, 8.8초)
g, btn, fad = pic_d(on=False, fader=0.85, n=1, down_arrow=True)
fx, ky, kw, kh = fad
cut(25, 's8', 0.0, 2.5, g + finger(fx + 10, ky + 30, -110, press=True),
    ('① 먼저 <mark>페이더를 내려요</mark>', '(또는 MUTE)'),
    '그래서 먼저 페이더를 내리거나 뮤트하고, 사십팔 볼트를 켠 다음 페이더를 올려요.',
    '0.0 창 넘어가기(0.6초): 그림 A의 믹서 채널이 커져 그림 D(채널 줄 + 메인 스피커)가 된다. 라벨 점이 노랑으로 → 0.7 번호 ① 톡 → 0.9 손가락이 페이더 손잡이를 잡고(그림자 짧게) 바닥까지 내린다(0.8초). 노란 아래 화살표는 내리는 동안만',
    '휙(0.1, A → D)', L1b + ' 「켜고 끄기 전에 그 채널의 페이더를 내리거나 뮤트한다」')
g, btn, fad = pic_d(on=True, fader=0.0, n=2, power_out=True)
bx, by, bw, bh = btn
cut(26, 's8', 2.5, 4.8, g + finger(bx + bw / 2 + 30, by + bh / 2 + 20, -60, press=True),
    ('② <mark>48V</mark>를 켜요', ''),
    '앞 컷에서 이어짐',
    '2.5 ①이 작아져 제자리에 남고 ② 톡 → 2.7 손가락이 +48V 단추를 누른다, 불빛 노랑 → 3.2 노란 구슬이 채널 왼쪽 「마이크로」 선으로 나간다(0.8초). 스피커는 조용하다(퍽 없음)',
    '딸깍(2.7, 단추)', L1b)
g, btn, fad = pic_d(on=True, fader=0.85, n=3, out=True, up_arrow=True)
fx, ky, kw, kh = fad
cut(27, 's8', 4.8, 6.9, g + finger(fx + 10, ky + 30, -110, press=True),
    ('③ <mark>페이더를 올려요</mark>', ''),
    '앞 컷에서 이어짐',
    '4.8 ③ 톡 → 5.0 손가락이 페이더를 쓰던 자리까지 올린다(0.8초) → 5.9 메인 스피커 앞에 초록 물결 둘(소리가 나간다). 1초 뒤 물결은 멈춘다',
    '없음', L1b)
g, btn, fad = pic_d(on=False, fader=0.0, all_n=True, down_arrow=False)
cut(28, 's8', 6.9, 8.8, g,
    ('끌 때도', '<mark>페이더부터</mark> 내려요'),
    '끌 때도 페이더부터 내려요.',
    '6.9 ①이 다시 커지며 페이더가 바닥으로 내려간다(0.5초) → 7.6 +48V 불빛이 꺼진다(회색). 번호 ①②③은 작게 제자리에 남는다',
    '없음', L1b)

# s9 선 꽂고 뺄 때 (69.5~76.8, 7.3초)
g, btn, fad = pic_a(on=False, fader=0.0)
bx, by, bw, bh = btn
cut(29, 's9', 0.0, 2.5, g + ring(bx - 14, by - 14, bw + 28, bh + 28),
    ('마이크 선을 꽂고 뺄 때도', '<mark>48V를 먼저</mark> 꺼 두세요'),
    '마이크 선을 꽂거나 뺄 때도 사십팔 볼트를 먼저 꺼 두면, 스피커와 헤드폰을 지킬 수 있어요.',
    '0.0 그림 D → A로 물러난다(0.6초). 페이더는 바닥, 48V는 꺼진 채(s7 끝 상태 그대로) → 0.8 꺼진 +48V 단추에 노란 테두리',
    '휙(0.1, D → A)', SHURE + ' (「마이크를 꽂고 뺄 때는 팬텀 파워를 꺼 두면 순간 전류와 퍽 소리를 막고, 스피커·헤드폰이 상하지 않는다」)')
g, btn, fad = pic_a(on=False, fader=0.0, plug_out=True)
cut(30, 's9', 2.5, 5.0, g + ring(300, 790, 200, 170),
    ('마이크 선을 꽂고 뺄 때도', '<mark>48V를 먼저</mark> 꺼 두세요'),
    '앞 컷에서 이어짐',
    '2.5 노란 테두리가 마이크 꼬리로 옮겨 간다 → 2.9 선 끝의 암 플러그가 마이크에서 빠져 70px 내려온다(0.4초) → 4.0 다시 올라가 꽂힌다(걸쇠가 잠기는 0.1초 멈춤)',
    '톡(2.9, 플러그)', SHURE + '. 걸쇠: <code>w2/01-cables.mdx</code> 「XLR: 마이크 선」(꽂으면 걸쇠가 딸깍 잠긴다)')
g, btn, fad = pic_a(on=False, fader=0.0)
cut(31, 's9', 5.0, 7.3, g + check(560, 470, 34),
    ('스피커와 헤드폰을', '<mark>지킬 수 있어요</mark>'),
    '앞 컷에서 이어짐',
    '5.0 메인 스피커 위에 초록 체크 톡(움직이는 것 하나). 퍽 테두리는 나오지 않는다',
    '없음', SHURE)

# s10 정리 (76.8~82.8, 6.0초)
g, btn, fad = pic_a(on=True, fader=0.8, mic_power=True)
bx, by, bw, bh = btn
fx, ky, kw, kh = fad
summary = (g + badge(fx - 100, 1130, 1, 34) + badge(bx - 30, by + bh / 2, 2, 34) + badge(fx - 100, ky, 3, 34)
           + f'<path d="M{fx - 100} 1090 L{fx - 100} {ky + 44}" stroke="{YEL}" stroke-width="6" stroke-dasharray="4 12" stroke-linecap="round"/>'
           + tag(96, 1170, '콘덴서 → 48V', 'yellow', 30))
cut(32, 's10', 0.0, 3.0, summary,
    ('콘덴서 마이크 채널에 <mark>48V</mark>', '켜고 끌 땐 <mark>페이더부터</mark>'),
    '정리하면, 콘덴서 마이크 채널에 켜고, 켜고 끌 때는 페이더부터 내려요.',
    '0.0 그림 A 그대로(48V 켜짐, 페이더 위, 마이크 몸통에 노란 테두리). 번호 ①(페이더 아래 자리) ②(+48V) ③(페이더 위 자리)이 0.3초 간격으로 차례로 톡 → 1.4 마이크 아래 딱지 「콘덴서 → 48V」',
    '없음', L1 + ' 「정리」(콘덴서는 +48V), ' + L1b)
cut(33, 's10', 3.0, 6.0, summary, ('콘덴서 마이크 채널에 <mark>48V</mark>', '켜고 끌 땐 <mark>페이더부터</mark>'),
    '앞 컷에서 이어짐',
    '3.4 제목 끝에 흰 원 체크 톡(움직이는 것 하나). 그 밖에는 멈춰 있다',
    '딩(3.4, 정리)', L1, q=Q_DONE)

# s11 끝 화면 (82.8~86.6, 3.8초)
cut(34, 's11', 0.0, 3.8, '', ('궁금한 주제가 있으면', '<mark>댓글</mark>로 남겨 주세요'),
    '궁금한 주제가 있으면 댓글로 남겨 주세요.',
    '0.0 제목과 판이 걷히고 가운데에 뮤(기본, 초록 불)와 계정 이름 unmute_please_. 사이트 주소 없음. 3.3 배경음악이 줄어든다',
    '배경음악 끝(마지막 0.5초에 줄어듦)', '없음(2026-12-12 사용자 결정: 댓글을 청하는 말)', end=True, panel=False)


def render_cut(c):
    sub = ''.join(f'<span>{s}</span>' for s in c['sub'] if s)
    if c['end']:
        inner = ('<img class="mue" src="../../shared/character/mue-base.svg" alt="뮤(기본)" style="left: 390px; top: 640px; width: 300px; height: 283px">'
                 '<div class="note" style="left: 290px; top: 960px; width: 500px; height: 110px; border: none; font-size: 54px; font-weight: 800">unmute_please_</div>'
                 f'<div class="sub">{sub}</div>')
    else:
        lab = f'<div class="t-label{" problem" if c["problem"] else ""}">{LABEL}</div>'
        inner = (lab + f'<div class="t-q">{c["q"]}</div>'
                 + '<div class="panel" style="left: 60px; top: 400px; width: 960px; height: 880px; box-shadow: 0 14px 30px rgba(3, 40, 24, 0.4)"></div>'
                 + f'<svg style="left: 0; top: 0; width: 1080px; height: 1920px" viewBox="0 0 1080 1920" font-family="Pretendard Variable, Pretendard, sans-serif">{DEFS}{c["svg"]}</svg>'
                 + f'<div class="sub">{sub}</div>')
    return f'''
  <section class="cut">
    <header><b>컷 {c["no"]}</b><span>{c["scene"]} · {c["t0"]:.1f}~{c["t1"]:.1f}초</span></header>
    <div class="frame"><div class="canvas">{inner}</div></div>
    <dl>
      <dt>나레이션</dt><dd>{c["narr"]}</dd>
      <dt>움직임</dt><dd>{c["move"]}</dd>
      <dt>소리</dt><dd>{c["sound"]}</dd>
      <dt>근거</dt><dd>{c["src"]}</dd>
    </dl>
  </section>'''


PLAN = [
    ('1 질문', 's1', '0~5.0초', 'A 전체', '무대의 콘덴서 마이크 → 마이크 선 → 믹서 채널 → 메인 스피커. +48V 단추를 짚고 묻는다'),
    ('2 역할', 's2', '5.0~12.3초', 'A 전체', '단추를 누르면 팬텀 파워가 켜진다. 노란 구슬(전기)이 믹서에서 마이크 선을 거꾸로 타고 마이크로 간다'),
    ('3 이름', 's3', '12.3~20.3초', 'B 마이크 선 속', '따로 잇는 전원 선이 없다(점선이 지워진다). 같은 선으로 전기는 마이크 쪽, 소리는 믹서 쪽. 보이지 않게 가서 팬텀(유령)'),
    ('4 언제 켜나', 's4', '20.3~30.4초', 'C 콘덴서 속', '진동판·고정판·회로. 전기가 와야 회로가 돌고 소리 신호가 나온다. 안 켜면 소리가 작거나 없다'),
    ('5 다른 마이크', 's5', '30.4~41.2초', 'C 안의 모양 바꾸기', '다이내믹은 전원 없이 돌고 켜져 있어도 대부분 괜찮다. 리본은 설명서 먼저'),
    ('6 DI 박스', 's6', '41.2~52.9초', 'C 안의 모양 바꾸기(DI 줄)', '<b>고침 2.</b> 기타·건반 소리를 마이크 선에 싣는 DI 박스. 전원이 필요한 액티브 DI는 대개 48V로 돌고, 패시브 DI는 전원이 필요 없다'),
    ('7 조심 1', 's7', '52.9~60.7초', 'A 전체', '페이더를 올려 둔 채 누르면 메인 스피커로 퍽'),
    ('8 할 일', 's8', '60.7~69.5초', 'D 채널 줄', '① 페이더 내림 → ② 48V 켬 → ③ 페이더 올림. 끌 때도 ①부터'),
    ('9 조심 2', 's9', '69.5~76.8초', 'A 전체', '마이크 선을 꽂고 뺄 때도 48V를 먼저 꺼 둔다(스피커·헤드폰을 지킨다)'),
    ('10 정리', 's10', '76.8~82.8초', 'A 전체 + 번호', '번호 ①②③을 그림 A 위에 한꺼번에. 제목 끝 체크'),
    ('11 끝 화면', 's11', '82.8~86.6초', '끝 화면', '「궁금한 주제가 있으면 댓글로 남겨 주세요」, 계정 이름'),
]


def main():
    tpl = TEMPLATE.read_text(encoding='utf-8')
    head = tpl.split('<body>')[0].replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 15 팬텀 파워 48V</title>')
    rows = ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td><td>{e}</td></tr>' for a, b, c, d, e in PLAN)
    doc = f'''<body>

<header class="doc">
  <h1>15 팬텀파워, 48V 버튼이 뭘까요?</h1>
  <p>스토리보드 · 예상 길이 약 87초 · 컷 {len(CUTS)}개 · 그림 넷(A 전체, B 마이크 선 속, C 마이크 속, D 채널 줄) · 기획서 <code>script.md</code> · 작성 2026-12-13, 고침 1·2 2026-12-14 · 생성기 <code>tools/gen.py</code></p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간</th><th>그림</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>{rows}</tbody>
  </table>
  <ul class="key">
    <li><i style="background: repeating-linear-gradient(135deg, #0a5a38 0 3px, #0a7548 3px 6px)"></i>빗금: 데드존. 비운다</li>
    <li><i style="background: #0a7548; border-right: 2px dashed #fff"></i>점선 오른쪽: 버튼 기둥. 글자와 뮤 얼굴을 두지 않는다</li>
    <li><i style="background: #fff; border: 1px solid #cecece"></i>흰 판: 그림을 그리는 판</li>
    <li><i style="background: #ffbe1a"></i>노랑: 전기(+48V 구슬·불빛)와 짚는 것(테두리·번호). 글자로는 바탕 위 핵심 단어만</li>
    <li><i style="background: #14c476"></i>초록: 소리(구슬·물결)</li>
    <li><i style="background: #f0443c"></i>빨강: 문제(퍽, 소리 없음)</li>
  </ul>
</header>

<main>{''.join(render_cut(c) for c in CUTS)}
</main>

</body>
</html>
'''
    OUT.write_text(head + doc, encoding='utf-8')
    print(OUT, len(CUTS), 'cuts')


if __name__ == '__main__':
    main()
