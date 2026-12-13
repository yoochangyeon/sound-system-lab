# 14편 스토리보드 생성기. 틀의 <style>은 그대로 두고 그림용 <style>을 덧붙인다.
# 돌리는 법: python3 video/episodes/14-compressor-gr-meter/tools/gen.py [출력 경로]
# 막대 높이·띠·문턱 같은 그림값은 아래 상수가 정본이다(기획서 「그림 다섯」과 같다).
import re, sys
ROOT = '/Users/yoochangyeon/repository/sound-system-lab'
tpl = open(f'{ROOT}/.claude/skills/video-storyboard/storyboard-template.html').read()

EXTRA = """<style>
/* 14편 그림용 덧붙임(틀의 <style>은 그대로다). 그림자 세 단은 video/CLAUDE.md 「화면 규칙」 */
.canvas .panel, .canvas .dark { box-shadow: 0 14px 30px rgba(3, 40, 24, 0.4); }
.canvas .part { display: block; padding: 6px; background: #fff; border: 3px solid #15171a; border-radius: 18px; font-size: 30px; font-weight: 800; line-height: 1.15; color: #15171a; box-shadow: 0 8px 16px rgba(21, 23, 26, 0.22); }
.canvas .part.ink { background: #25282d; color: #fff; }
.canvas .part.hl { outline: 8px solid #ffbe1a; }
.canvas .zone { background: #f4f5f7; border-radius: 22px; }
.canvas .zname { font-size: 30px; font-weight: 800; color: #555b64; white-space: nowrap; }
.canvas .axis { border-top: 4px solid #8d959f; }
.canvas .bar { border-radius: 8px 8px 0 0; background: #14c476; }
.canvas .bar.r { background: #f0443c; }
.canvas .bar.k { background: #b9bdc4; }
.canvas .bar.y { background: #ffbe1a; border-radius: 8px 8px 0 0; }
.canvas .ghost { border: 4px dashed #8a8a8a; border-bottom: none; border-radius: 8px 8px 0 0; }
.canvas .ghost.y { border-color: #e0a000; }
.canvas .band { background: rgba(20, 196, 118, 0.16); border-top: 5px dashed #0a7548; border-bottom: 5px dashed #0a7548; }
.canvas .bname { font-size: 28px; font-weight: 800; color: #0a7548; white-space: nowrap; }
.canvas .play { background: #ffbe1a; border-radius: 4px; box-shadow: 0 0 0 3px rgba(21, 23, 26, 0.25); }
.canvas .thr { border-top: 7px dashed #f0443c; }
.canvas .hand { display: flex; align-items: center; justify-content: center; text-align: center; background: #f5c9ad; border: 4px solid #7a4636; border-radius: 40px 40px 60px 60px; color: #7a4636; font-size: 28px; font-weight: 800; line-height: 1.2; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .finger { display: flex; align-items: center; justify-content: center; background: #f5c9ad; border: 4px solid #7a4636; border-radius: 30px; color: #7a4636; font-size: 24px; font-weight: 800; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .groove { background: #4b5058; border-radius: 6px; }
.canvas .groove.lt { background: #cfd3d8; }
.canvas .cap { background: #f4f5f7; border: 3px solid #15171a; border-radius: 8px; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .cap.y { background: #ffbe1a; }
.canvas .zoneg { background: rgba(20, 196, 118, 0.55); border-radius: 6px; }
.canvas .zoner { background: rgba(240, 68, 60, 0.55); border-radius: 6px; }
.canvas .meter { background: #e7e9ec; border: 3px solid #15171a; border-radius: 10px; }
.canvas .grbar { background: #ffbe1a; border-radius: 0 0 6px 6px; }
.canvas .grbar.r { background: #f0443c; }
.canvas .tick { font-size: 28px; font-weight: 800; color: #555b64; text-align: right; }
.canvas .lbl { font-size: 34px; font-weight: 800; color: #15171a; white-space: nowrap; line-height: 1.1; }
.canvas .lbl small { display: block; font-size: 26px; font-weight: 600; color: #8d959f; }
.canvas .lbl.w { color: #fff; }
.canvas .lbl.w small { color: #b9bdc4; }
.canvas .read { display: flex; align-items: center; justify-content: center; background: #15171a; color: #ffbe1a; border: 2px solid #4b5058; border-radius: 10px; font-size: 32px; font-weight: 800; }
.canvas .sw { background: #4b5058; border-radius: 30px; }
.canvas .sw.on { background: #14c476; }
.canvas .swk { background: #fff; border-radius: 50%; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .tag { display: flex; align-items: center; justify-content: center; padding: 4px 16px; background: #15171a; color: #fff; border-radius: 30px; font-size: 30px; font-weight: 700; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); white-space: nowrap; }
.canvas .tag.red { background: #f0443c; }
.canvas .tag.green { background: #0a7548; }
.canvas .tag.yel { background: #ffbe1a; color: #15171a; }
.canvas .num { display: flex; align-items: center; justify-content: center; background: #15171a; color: #ffbe1a; border-radius: 50%; font-size: 44px; font-weight: 800; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .num.dim { background: #8d959f; color: #fff; }
.canvas .ring7 { border: 8px solid #ffbe1a; border-radius: 22px; }
.canvas .ring7.dash { border-style: dashed; }
.canvas .blk { border: 4px solid #15171a; background: #ffbe1a; display: flex; align-items: center; justify-content: center; font-size: 30px; font-weight: 800; color: #15171a; }
.canvas .blk.gh { border: 4px dashed #8a8a8a; background: none; color: #8a8a8a; }
.canvas .ratio { display: flex; align-items: center; justify-content: center; background: #15171a; color: #ffbe1a; border-radius: 24px; font-size: 76px; font-weight: 900; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .acct { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; font-size: 64px; font-weight: 800; line-height: 1.3; color: #fff; }
.canvas .acct small { font-size: 44px; font-weight: 600; color: #cfeadd; }
.canvas .arrow { border-left: 6px solid #15171a; }
.canvas .dim { opacity: 0.35; }
.canvas .bead { background: #ffbe1a; border: 3px solid #15171a; border-radius: 50%; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas svg { overflow: visible; }
</style>
"""

def E(cls, x, y, w, h, txt='', style=''):
    return f'<div class="{cls}" style="left: {x:.0f}px; top: {y:.0f}px; width: {w:.0f}px; height: {h:.0f}px{"; " + style if style else ""}">{txt}</div>'

PANEL = E('panel', 30, 390, 1020, 900, '', 'padding: 0')

# ── 그림값(dB, 바닥에서 잰 크기) ─────────────────────────────
VERSE = [12, 13, 12, 13, 12]          # 첫 절 막대 다섯
CHORUS = [22, 24, 23, 25, 23, 22]     # 후렴 막대 여섯
SONG = VERSE + CHORUS
BIG = 8                               # 가장 큰 막대(후렴 넷째, 25 dB)의 번호
T0, T1, T_OVER, T_TOP = 21, 19, 14, 28  # 문턱: 설명용, 할 일(GR 4.5), 지나치게 내림(GR 8.25), 맨 위(안 누름)
RATIO, MAKEUP = 4, 4.5
BAND = (13.5, 22.5)                   # 알맞게 들리는 크기(그림 A, 페이더 값 더한 뒤)
F_UP, F_DOWN = 3, -3                  # 그림 A 페이더(첫 절에 맞춤, 후렴에 맞춤)

def comp(v, thr, r=RATIO):
    return v if v <= thr else thr + (v - thr) / r

def gr(v, thr, r=RATIO):
    return v - comp(v, thr, r)

# ── 공용 ──────────────────────────────────────────────────────
T_LABEL = '믹서 채널 · GR 미터'
def title(problem=False, check=False):
    q = '<mark>컴프레서</mark>가 뭔가요?' + (' <mark>✓</mark>' if check else '')
    return [f'<div class="t-label{" problem" if problem else ""}">{T_LABEL}</div>', f'<div class="t-q">{q}</div>']

def sub(a, b):
    f = lambda s: re.sub(r'==(.+?)==', r'<mark>\1</mark>', s)
    return f'<div class="sub"><span>{f(a)}</span><span>{f(b)}</span></div>'

def tag(t, x, y, kind='', w=None):
    w = w or (len(t) * 30 + 44)
    return E('tag' + (' ' + kind if kind else ''), x, y, w, 58, t)

def door(x, sill_y, h=110, w=70, dim=False):
    """문 그림: 문틀(먹색 선)과 문턱(빨간 점선과 같은 높이)"""
    op = ' opacity="0.35"' if dim else ''
    return (f'<svg style="left: 0; top: 0; width: 1080px; height: 1920px" viewBox="0 0 1080 1920"{op}>'
            f'<path d="M{x} {sill_y} V{sill_y - h} H{x + w} V{sill_y}" fill="#f4f5f7" stroke="#15171a" stroke-width="6" stroke-linejoin="round"/>'
            f'<rect x="{x - 10}" y="{sill_y - 4}" width="{w + 20}" height="12" rx="3" fill="#15171a"/></svg>')

def arrow2(x, y0, y1, color='#15171a'):
    """세로 두 머리 화살표(작은 소리 ↔ 큰 소리 차이)"""
    return (f'<svg style="left: 0; top: 0; width: 1080px; height: 1920px" viewBox="0 0 1080 1920">'
            f'<line x1="{x}" y1="{y0 + 14}" x2="{x}" y2="{y1 - 14}" stroke="{color}" stroke-width="6"/>'
            f'<path d="M{x - 14} {y0 + 18} L{x} {y0} L{x + 14} {y0 + 18}Z M{x - 14} {y1 - 18} L{x} {y1} L{x + 14} {y1 - 18}Z" fill="{color}"/></svg>')

# ── 파형 (고침 2: 막대 대신 시간에 따라 흐르는 목소리 파형) ───────────────
# 높이는 데시벨 눈금 그대로 그린다(봉우리 반높이 = dB × k). 실제 파형의 진폭(선형)과 다르다: 그림은 어림이다.
# 그래야 4:1이 「문턱 위로 넘친 높이가 4분의 1이 된다」로 눈에 보인다. 편집자는 13편 Pics.tsx(줄 위 파형)·08편 v2 Waves.tsx(hitPath)를 참고해 옮긴다.
import math
_cid = [0]
GREEN, RED, GRAY, YEL = '#14c476', '#f0443c', '#9aa0a8', '#ffbe1a'

def syl(u):
    """한 대목(첫 절 한 줄, 후렴 한 줄) 안의 크기 모양: 가운데 봉우리가 그 대목의 크기(1), 끝은 숨 쉬는 자리(0.5)"""
    return 0.5 + 0.5 * max(0.0, math.sin(math.pi * u)) ** 0.7

def wave(levels, x0, x1, mid, k, *, colors=None, thr=None, press=(), yellow=(), add=0, dim=False, upto=None, P=14, ghost=True):
    """levels: 대목마다 봉우리 크기(dB). press: thr 위를 4:1로 누른 대목(원래 봉우리는 회색 점선). yellow: thr 밖 부분만 노랗게"""
    n = len(levels); sw = (x1 - x0) / n
    _cid[0] += 1; cid = f'cl{_cid[0]}'
    op = ' opacity="0.35"' if dim else ''
    o = [f'<svg style="left: 0; top: 0; width: 1080px; height: 1920px" viewBox="0 0 1080 1920"{op}>']
    if thr is not None:
        a, b = mid - thr * k, mid + thr * k
        o.append(f'<clipPath id="{cid}"><rect x="0" y="0" width="1080" height="{a:.0f}"/><rect x="0" y="{b:.0f}" width="1080" height="{1920 - b:.0f}"/></clipPath>')
    for i in range(n):
        xa = x0 + i * sw
        if upto is not None and xa >= upto:
            break
        line, up, lo, gu, gl = [], [], [], [], []
        x = xa
        while x <= xa + sw + 0.01:
            d0 = levels[i] * syl((x - xa) / sw)
            d = comp(d0, thr) if (i in press and thr is not None) else d0
            h = max(0.0, d + add) * k
            line.append(f'{x:.0f},{mid - h * math.sin(2 * math.pi * (x - x0) / P):.0f}')
            up.append(f'{x:.0f},{mid - h:.0f}'); lo.append(f'{x:.0f},{mid + h:.0f}')
            if ghost and i in press and thr is not None and d0 > thr:
                g = (d0 + add) * k
                gu.append(f'{x:.0f},{mid - g:.0f}'); gl.append(f'{x:.0f},{mid + g:.0f}')
            x += 2.5
        col = (colors[i] if colors else GREEN)
        o.append(f'<polygon points="{" ".join(up + lo[::-1])}" fill="{col}" fill-opacity="0.2"/>')
        o.append(f'<polyline points="{" ".join(line)}" fill="none" stroke="{col}" stroke-width="3" stroke-linejoin="round"/>')
        if i in yellow and thr is not None:
            o.append(f'<g clip-path="url(#{cid})"><polygon points="{" ".join(up + lo[::-1])}" fill="{YEL}" fill-opacity="0.45"/>'
                     f'<polyline points="{" ".join(line)}" fill="none" stroke="#e0a000" stroke-width="4"/></g>')
        for g in (gu, gl):
            if len(g) > 1:
                o.append(f'<polyline points="{" ".join(g)}" fill="none" stroke="#8a8a8a" stroke-width="4" stroke-dasharray="10 8"/>')
    o.append('</svg>')
    return ''.join(o)

def outline(levels, x0, x1, mid, k, add=0):
    """파형의 윤곽만 회색 점선으로(누르기 전 파형과 견줄 때)"""
    n = len(levels); sw = (x1 - x0) / n
    up = [f'{x0 + j:.0f},{mid - (levels[min(n - 1, int(j // sw))] * syl((j % sw) / sw) + add) * k:.0f}' for j in range(0, int(x1 - x0), 3)]
    lo = [f'{x0 + j:.0f},{mid + (levels[min(n - 1, int(j // sw))] * syl((j % sw) / sw) + add) * k:.0f}' for j in range(0, int(x1 - x0), 3)]
    return ('<svg style="left: 0; top: 0; width: 1080px; height: 1920px" viewBox="0 0 1080 1920">'
            + ''.join(f'<polyline points="{" ".join(q)}" fill="none" stroke="#6b7280" stroke-width="4" stroke-dasharray="10 8"/>' for q in (up, lo)) + '</svg>')

def thr_pair(x, w, mid, h, cls='thr'):
    """문턱(스레시홀드): 파형 위아래의 가로선 한 쌍"""
    return [E(cls, x, mid - h, w, 0), E(cls, x, mid + h, w, 0)]

# ── 그림 A: 노래 크기(파형)와 페이더 ───────────────────────────
AX0, ASW, AMID, AK = 262, 47, 830, 13   # 파형 시작 x, 대목 하나의 폭, 가운데 선 y, 1 dB px
def ay(db):
    return AMID - AK * db

def picA(f=0, *, levels=None, play=None, gap=None, comp_on=False, finger=False, dim=False, plain=False, xmax=None, preview=False):
    levels = levels or SONG
    d = ' dim' if dim else ''
    out = [PANEL]
    out.append(E('obj' + d, 70, 560, 150, 690, '마이크<br>스탠드', 'font-size: 30px; align-items: flex-start; padding-top: 30px'))
    big = play is not None and play >= 5 and not comp_on
    out.append(E('note' + d, 90, 430, 110, 110, '♪', f'border: none; color: #15171a; font-size: {120 if big else 70}px; font-weight: 800'))
    out.append(E('zone' + d, 240, 410, 560, 860))
    out.append(E('zname' + d, 262, 422, 300, 40, '노래 크기(파형)'))
    lo, hi = BAND
    if not plain:  # 알맞은 크기: 가운데 선 위아래로 한 쌍(파형 끝이 이 띠 안에 오면 알맞다)
        out.append(E('band' + d, 244, ay(hi), 552, ay(lo) - ay(hi)))
        out.append(E('band' + d, 244, 2 * AMID - ay(lo), 552, ay(lo) - ay(hi)))
        out.append(E('bname' + d, 262, ay(hi) - 40, 190, 36, '알맞은 크기'))
    out.append(E('axis' + d, 250, AMID, 540, 0, '', 'border-top: 2px solid #c3c9d0'))
    cols = None if plain else [GREEN if lo <= v + f <= hi else (RED if v + f > hi else GRAY) for v in levels]
    out.append(wave(levels, AX0, AX0 + 11 * ASW, AMID, AK, colors=cols, add=f, dim=dim, upto=xmax,
                    thr=T0 if preview else None, press=CI if preview else ()))
    out.append(E('zname' + d, 300, 1212, 160, 40, '첫 절'))
    out.append(E('zname' + d, 590, 1212, 160, 40, '후렴'))
    if play is not None:
        out.append(E('play', AX0 + (play + 0.5) * ASW - 3, 470, 6, 730))
    if gap:
        out += gap
    out.append(E('part ink' + d, 820, 700, 130, 560, '', 'padding: 0'))
    out.append(E('lbl w' + d, 836, 712, 110, 40, '페이더', 'font-size: 28px'))
    out.append(E('groove' + d, 878, 790, 14, 420))
    capy = 1000 - f * 30
    out.append(E('cap' + d, 852, capy - 18, 66, 36))
    if comp_on:
        out.append(E('tag yel', 800, 640, 150, 52, '컴프 켜짐', 'font-size: 26px'))
    if finger:
        out.append(E('finger', 760, capy + 10, 90, 60, '손'))
    return out

# ── 그림 B: 채널 한 줄 ────────────────────────────────────────
def picB(f=F_DOWN, *, hl=None, gain_ok=False, ring_comp=False, flow=False, preview=False, plain=False):
    # preview: 왼쪽 파형이 진해지고 후렴 봉우리만 눌린 모습(s1, 한 줄 답의 미리 보기). 채널에 가려지는 x 650 오른쪽은 그리지 않는다
    out = picA(f, dim=not preview, plain=plain or preview, xmax=650, preview=preview)
    out = [x for x in out if 'part ink' not in x and 'groove' not in x and 'cap' not in x and '페이더' not in x]
    out.append(E('part ink', 700, 410, 250, 860, '', 'padding: 0'))
    out.append(E('lbl w', 724, 424, 200, 40, '보컬 채널', 'font-size: 30px'))
    for name, y in [('게인', 480), ('EQ', 610), ('컴프', 740)]:
        cls = 'part' + (' hl' if hl == name else '')
        out.append(E(cls, 724, y, 202, 110, name, 'display: flex; align-items: center; justify-content: center; font-size: 40px'))
    if gain_ok:
        out.append(E('tag green', 600, 500, 120, 58, '✓ 먼저', 'font-size: 26px'))
    out.append(E('lbl w', 736, 876, 180, 40, '페이더', 'font-size: 28px'))
    out.append(E('groove', 818, 930, 14, 320))
    out.append(E('cap', 792, 1090 - f * 24 - 18, 66, 36))
    if ring_comp:
        out.append(E('ring7 dash', 712, 728, 226, 134))
    if flow:  # 신호가 게인 → EQ → 컴프 → 페이더로 내려가는 길(선 하나, 구슬 하나)
        out.append(E('', 708, 470, 0, 420, '', 'border-left: 6px solid #ffbe1a'))
        out.append(E('bead', 694, 846, 34, 34))
    return out

# ── 그림 S: 콘솔의 컴프 화면(고침 4, 여는 장면) ─────────────────────
# 여러 디지털 콘솔에 공통인 배치만 그린다: 채널 이름과 처리 탭, 꺾인 입출력 곡선, In·GR·Out 미터, 손잡이 다섯.
# 특정 기종의 화면·로고·모델명·글꼴·색을 옮기지 않는다(먹색 화면에 이 채널의 초록·노랑·빨강).
SG = (80, 510, 560, 990)                 # 곡선 칸 x0, y0, x1, y1(정사각형 480)
SKNEE = 0.6                              # 꺾이는 곳: 입력 칸의 60%
def s_out(u):                            # 입력 u(0~1) → 출력(0~1): 꺾이는 곳 위는 4:1
    return u if u <= SKNEE else SKNEE + (u - SKNEE) / RATIO

def s_xy(u):
    x0, y0, x1, y1 = SG
    return x0 + u * (x1 - x0), y1 - s_out(u) * (y1 - y0)

def picS(*, dot=None, gr_db=0, tab_hl=False):
    """dot: 곡선 위 점의 입력 자리(0~1). gr_db: GR 미터 눈금(dB, 0~10). tab_hl: 「Comp」 탭 노란 테두리"""
    x0, y0, x1, y1 = SG
    out = [PANEL, E('part ink', 50, 404, 980, 872, '', 'padding: 0; border-radius: 22px')]
    out.append(E('lbl w', 80, 422, 260, 44, 'Ch 1 · 보컬', 'font-size: 32px'))
    for name, x, w in [('Gate', 380, 120), ('EQ', 514, 96), ('Comp', 624, 134)]:
        on = name == 'Comp'
        st = ('background: #15171a; color: #ffbe1a; border: 3px solid #ffbe1a' if on else 'background: #2f343a; color: #b9bdc4; border: 3px solid #4b5058')
        if on and tab_hl:
            st += '; outline: 6px solid #ffbe1a; outline-offset: 4px'
        out.append(E('tag', x, 418, w, 52, name, st + '; font-size: 28px; box-shadow: none'))
    # 곡선 칸: 옅은 격자, 1:1 점선(누르지 않을 때), 꺾인 선(초록), 점(노랑)
    g = [f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" rx="10" fill="#2f343a"/>']
    for i in range(1, 4):
        gx, gy = x0 + i * (x1 - x0) / 4, y0 + i * (y1 - y0) / 4
        g.append(f'<line x1="{gx}" y1="{y0}" x2="{gx}" y2="{y1}" stroke="#4b5058" stroke-width="2"/><line x1="{x0}" y1="{gy}" x2="{x1}" y2="{gy}" stroke="#4b5058" stroke-width="2"/>')
    g.append(f'<line x1="{x0}" y1="{y1}" x2="{x1}" y2="{y0}" stroke="#8d959f" stroke-width="3" stroke-dasharray="10 8"/>')
    kx, ky = s_xy(SKNEE)
    ex, ey_ = s_xy(1)
    g.append(f'<polyline points="{x0},{y1} {kx},{ky} {ex},{ey_}" fill="none" stroke="#14c476" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>')
    if dot is not None:
        dx, dy = s_xy(dot)
        g.append(f'<circle cx="{dx}" cy="{dy}" r="16" fill="#ffbe1a" stroke="#15171a" stroke-width="4"/>')
    out.append(f'<svg style="left: 0; top: 0; width: 1080px; height: 1920px" viewBox="0 0 1080 1920">{"".join(g)}</svg>')
    out.append(E('lbl w', x0 + 14, y0 + 10, 90, 34, 'Out', 'font-size: 28px; color: #b9bdc4'))
    out.append(E('lbl w', x1 - 70, y1 - 46, 60, 34, 'In', 'font-size: 28px; color: #b9bdc4'))
    # 미터 셋: In(초록, 아래에서 위), GR(노랑, 위에서 아래 = 그림 C·E의 GR 미터와 같은 모양·색), Out(초록)
    my0, my1 = 560, 990
    lvl = s_out(dot) if dot is not None else 0
    for name, x in [('In', 616), ('GR', 736), ('Out', 856)]:
        out.append(E('lbl w', x - 6, 506, 90, 40, name, 'font-size: 30px'))
        out.append(E('meter', x, my0, 50, my1 - my0))
        if name == 'GR':
            for t in (0, 4, 8):
                out.append(E('tick', x - 62, my0 + t * (my1 - my0) / 10 - 18, 52, 36, str(t), 'color: #b9bdc4'))
            if gr_db:
                out.append(E('grbar', x + 5, my0 + 3, 40, gr_db * (my1 - my0) / 10))
        else:
            v = (dot or 0) if name == 'In' else lvl
            if v:
                h = v * (my1 - my0) * 0.9
                out.append(E('bar', x + 5, my1 - 3 - h, 40, h, '', 'border-radius: 6px'))
    # 손잡이 다섯(화면 속 돌리는 손잡이 그림). 스레시홀드는 빨간 테, 레이시오는 「4:1」
    k = []
    for i, (name, ang, val) in enumerate([('Threshold', -30, ''), ('Ratio', 40, '4:1'), ('Attack', -60, ''), ('Release', 0, ''), ('Gain', -90, '')]):
        cx, cy_ = 150 + i * 180, 1110
        ring = '#f0443c' if name == 'Threshold' else '#8d959f'
        a = math.radians(ang - 90)
        k.append(f'<circle cx="{cx}" cy="{cy_}" r="52" fill="#4b5058" stroke="{ring}" stroke-width="7"/>'
                 f'<line x1="{cx}" y1="{cy_}" x2="{cx + 40 * math.cos(a):.0f}" y2="{cy_ + 40 * math.sin(a):.0f}" stroke="#fff" stroke-width="7" stroke-linecap="round"/>')
        out.append(E('lbl w', cx - 80, 1176, 160, 36, name, 'font-size: 28px; text-align: center; color: #cfd3d8'))
        if val:
            out.append(E('read', cx - 50, 1220, 100, 44, val, 'font-size: 28px'))
    out.insert(len(out), f'<svg style="left: 0; top: 0; width: 1080px; height: 1920px" viewBox="0 0 1080 1920">{"".join(k)}</svg>')
    return out

# ── 그림 C: 컴프레서 안(파형, 문턱 한 쌍, 손, GR 미터) ──────────────
CMID, CK = 830, 12
def cy(db):
    return CMID - CK * db

def picC(*, narrow=False, thr=None, press=(), play=None, hand_at=None, gr_val=None, show_gr=False, door_on=False, door_tag=True, show_thr=True,
         yellow=(), r=RATIO, extra=()):
    """press: 문턱 thr 위를 4:1로 누른 대목. yellow: 문턱 밖 부분만 노랗게(아직 안 누름)"""
    x0, sw = (110, 56) if narrow else (120, 66)
    x1 = x0 + 11 * sw
    out = [PANEL]
    out.append(E('zname', 60, 404, 460, 40, '컴프레서 안: 노래 파형'))
    out.append(E('axis', 90, CMID, x1 - 70, 0, '', 'border-top: 2px solid #c3c9d0'))
    out.append(wave(SONG, x0, x1, CMID, CK, thr=thr, press=press, yellow=yellow))
    out.append(E('zname', x0 + 70, 1212, 160, 40, '첫 절'))
    out.append(E('zname', x0 + 5 * sw + 120, 1212, 160, 40, '후렴'))
    if thr is not None and show_thr:
        out += thr_pair(90, x1 - 70, CMID, thr * CK)
    if door_on and thr is not None:
        out.append(door(130, cy(thr)))
        if door_tag:
            out.append(tag('스레시홀드 = 문턱', 220, cy(thr) - 120, 'red', w=330))
    if play is not None:
        out.append(E('play', x0 + (play + 0.5) * sw - 3, 450, 6, 760))
    if hand_at is not None:
        hx, hy = hand_at
        out.append(E('hand', hx - 90, hy - 150, 180, 150, '누르는 손<br>(손바닥)'))
    if show_gr:
        out += grmeter(gr_val)
    out += list(extra)
    return out

def grmeter(val, x=850, y0=470, y1=1010, zones=False, red=False):
    """GR 미터: 위가 0, 아래로 갈수록 많이 누른다(0~10 dB)"""
    k = (y1 - y0) / 10
    out = [E('lbl', x - 6, y0 - 62, 120, 50, 'GR', 'font-size: 40px')]
    out.append(E('meter', x, y0, 56, y1 - y0))
    if zones:
        out.append(E('zoneg', x + 3, y0 + 4 * k, 50, k))
        out.append(E('zoner', x + 3, y0 + 8 * k, 50, 2 * k - 3))
    for t in (0, 4, 8):
        out.append(E('tick', x - 70, y0 + t * k - 18, 56, 36, str(t)))
    if val:
        out.append(E('grbar' + (' r' if red else ''), x + 6, y0 + 3, 44, val * k))
    return out

# ── 그림 D: 레이시오 확대(가장 큰 봉우리 하나, 넘친 4 dB → 1 dB) ─────────
DTY, DK, DCX, DHW = 960, 90, 520, 200   # 문턱 y, 1 dB px, 봉우리 가운데 x, 봉우리 반폭

def peak_svg(over_db, ghost_db=None):
    """가장 큰 봉우리의 윗부분만 크게: 물결 꼭대기들이 봉우리 모양(문턱 위로 over_db 넘침)으로 늘어선다"""
    C = 1560
    def top(x, od):
        b = max(0.0, 1 - ((x - DCX) / DHW) ** 2)
        return DTY - DK * (od * b - 3 * (1 - b))   # 봉우리 밖은 문턱 아래 3 dB
    o = ['<svg style="left: 0; top: 0; width: 1080px; height: 1920px" viewBox="0 0 1080 1920">',
         '<clipPath id="dclip"><rect x="30" y="390" width="1020" height="900" rx="26"/></clipPath><g clip-path="url(#dclip)">']
    line, env = [], []
    x = 230
    while x <= 820:
        t = top(x, over_db); A = C - t
        line.append(f'{x:.0f},{C - A * math.sin(2 * math.pi * (x - 230) / 46):.0f}')
        env.append(f'{x:.0f},{t:.0f}')
        x += 2
    o.append(f'<polygon points="230,1300 {" ".join(env)} 820,1300" fill="{GREEN}" fill-opacity="0.2"/>')
    o.append(f'<polyline points="{" ".join(line)}" fill="none" stroke="{GREEN}" stroke-width="5"/>')
    if ghost_db is not None:
        g = [f'{x:.0f},{top(x, ghost_db):.0f}' for x in range(230, 821, 4) if top(x, ghost_db) < DTY]
        o.append(f'<polyline points="{" ".join(g)}" fill="none" stroke="#8a8a8a" stroke-width="5" stroke-dasharray="12 9"/>')
    o.append('</g></svg>')
    return ''.join(o)

def picD(state):
    out = [PANEL, E('zname', 60, 404, 560, 40, '가장 큰 봉우리 하나를 크게')]
    out.append(peak_svg(4 if state == 'over' else 1, None if state == 'over' else 4))
    out.append(E('thr', 60, DTY, 900, 0))
    out.append(door(90, DTY, 150, 96))
    # 데시벨 자: 문턱 위 1 dB 칸 넷(칸을 세는 풀이는 파형 옆의 자로 남긴다)
    for k in range(4):
        filled = (state == 'over') or k == 0
        out.append(E('blk' + ('' if filled else ' gh'), 210, DTY - (k + 1) * DK, 90, DK, f'{k + 1}' if filled else '', 'font-size: 30px'))
    out.append(E('lbl', 196, DTY + 14, 140, 40, '1 dB 칸', 'font-size: 28px'))
    if state == 'over':
        out.append(tag('넘친 4 dB', 640, 600, 'yel'))
    else:
        out.append(E('hand', DCX - 90, DTY - DK - 160, 180, 150, '누르는 손'))
        out.append(tag('1 dB만 넘쳐요', 640, 820, 'green', 300))
    out.append(E('ratio', 650, 420, 290, 130, '4 : 1'))
    return out

# ── 그림 E: 컴프 조작부(위: 파형과 GR 미터) ─────────────────────────
EX0, ESW, EMID, EK = 110, 54, 670, 8
def ey(db):
    return EMID - EK * db

def picE(*, on=False, ratio=1, thr=T_TOP, makeup=0, play=None, gr_val=0, gr_red=False, num=None, nums_all=False,
         peak_line=False, finger=None, extra=()):
    out = [PANEL]
    out.append(E('zname', 60, 404, 400, 40, '노래 파형'))
    x1 = EX0 + 11 * ESW
    out.append(E('axis', 90, EMID, x1 - 70, 0, '', 'border-top: 2px solid #c3c9d0'))
    out.append(wave(SONG, EX0, x1, EMID, EK, thr=thr if on else None, press=CI if (on and not makeup) else (), add=0))
    if on and makeup:  # 메이크업: 눌린 파형이 통째로 커진다(위의 그림을 덮어 그린다)
        out[-1] = wave(SONG, EX0, x1, EMID, EK, thr=thr, press=CI, add=makeup, ghost=False)
    if peak_line:
        out += [E('ghost', 90, ey(25), x1 - 70, 0, '', 'border-top: 5px dashed #15171a; border-radius: 0'),
                E('ghost', 90, 2 * EMID - ey(25), x1 - 70, 0, '', 'border-top: 5px dashed #15171a; border-radius: 0')]
        out.append(tag('껐을 때 가장 큰 소리', 300, ey(25) - 66, '', 330))
    out += thr_pair(90, x1 - 70, EMID, thr * EK, 'thr' + (' dim' if makeup else ''))
    if play is not None:
        out.append(E('play', EX0 + (play + 0.5) * ESW - 3, 440, 6, 460))
    out += grmeter(gr_val, x=860, y0=470, y1=880, zones=True, red=gr_red)
    out.append(E('part ink', 54, 910, 920, 360, '', 'padding: 0'))
    out.append(E('lbl w', 80, 928, 140, 50, '컴프'))
    out.append(E('sw' + (' on' if on else ''), 220, 926, 108, 54))
    out.append(E('swk', 228 + (54 if on else 0), 931, 44, 44))
    out.append(E('lbl w', 346, 934, 140, 50, '켜짐' if on else '꺼짐', 'font-size: 30px'))
    rows = [('레이시오', 'Ratio', 1000, ratio_pos(ratio), f'{ratio}:1'),
            ('스레시홀드', 'Threshold', 1086, thr_pos(thr), ''),
            ('메이크업', 'Makeup', 1172, 360 + makeup / 10 * 420, f'+{makeup:g}' if makeup else '0')]
    for idx, (ko, en, y, hx, rd) in enumerate(rows, 1):
        out.append(E('lbl w', 140, y, 190, 70, f'{ko}<small>{en}</small>', 'font-size: 32px'))
        out.append(E('groove', 360, y + 26, 420, 14))
        if idx == 1:
            out.append(E('zoneg', ratio_pos(2), y + 22, ratio_pos(4) - ratio_pos(2), 22))
        out.append(E('cap' + (' y' if num == idx else ''), hx - 22, y + 8, 44, 50))
        if rd:
            out.append(E('read', 800, y + 6, 140, 54, rd))
        if nums_all or num == idx:
            out.append(E('num', 70, y + 6, 58, 58, str(idx)))
    if finger:
        fx, fy = finger
        out.append(E('finger', fx - 45, fy + 30, 90, 60, '손'))
    out += list(extra)
    return out

def ratio_pos(r):  # 1:1 x 380 … 8:1 x 760, 2배마다 같은 간격
    import math
    return 380 + math.log2(r) / 3 * 380

def thr_pos(t):  # 맨 위(28) = 오른쪽 끝, 내릴수록 왼쪽
    return 380 + (t - 10) / 18 * 380

# ── 컷 ───────────────────────────────────────────────────────
W5, ADV = '<code>src/content/lessons/w5/03-compressor.mdx</code>', '<code>src/content/lessons/advanced/01-compressor.mdx</code>'
A, B, C, D, Ep = 'A 노래 크기와 페이더', 'B 채널 한 줄', 'C 컴프레서 안', 'D 레이시오 확대', 'E 컴프 조작부'
S = 'S 콘솔의 컴프 화면'
RES = '<code>docs/research/console-params.md</code>'
cuts = []
def cut(no, scene, pic, rng, total, els, narr, move, sound, src):
    cuts.append((no, scene, pic, rng, total, els, narr, move, sound, src))

VI = range(5)
CI = range(5, 11)

# s1 0~8.85 — S → B(고침 4: 콘솔의 컴프 화면으로 연다)
cut(1, 's1', S, '0.0~3.8', 0.00, title() + picS(dot=0.85, gr_db=3, tab_hl=True) + [tag('컴프 = 컴프레서', 130, 572, 'yel', 300)] + [sub('믹서에서 ==이 화면==', '많이 보셨죠?')],
    '믹서에서 이 화면, 많이 보셨죠? 컴프레서예요. 이큐처럼 채널마다 들어 있고, 큰 소리만 자동으로 눌러 줘요.',
    '0.0 커버가 걷히자마자 질문 「컴프레서가 뭔가요?」와 그림 S가 이미 있다(썸네일): 판 가득 먹색 콘솔 화면. 위 줄에 채널 이름 「Ch 1 · 보컬」과 처리 탭 「Gate · EQ · Comp」(Comp가 켜진 탭), 왼쪽 큰 칸에 꺾인 입출력 곡선(가로 In, 세로 Out, 회색 점선은 누르지 않을 때의 곧은 선, 초록 선은 칸의 60% 자리에서 꺾여 완만해진다), 오른쪽에 미터 셋 In · GR · Out(GR은 위가 0이고 노랑이 아래로 내려온다. 그림 C·E의 GR 미터와 같은 모양·색), 아래에 손잡이 다섯 Threshold(빨간 테) · Ratio(「4:1」) · Attack · Release · Gain. 곡선을 설명하지는 않는다(「이 화면이 이렇게 생겼다」). <b>원인과 결과 둘</b>: 0.3~1.8 곡선 위 노란 점 하나가 왼쪽 아래에서 곧은 길을 타고 올라와 꺾이는 곳을 넘어 완만한 쪽으로 들어갔다가 되돌아온다. 점이 꺾이는 곳을 넘어 있는 동안만 GR 미터가 3 dB쯤 내려왔다 돌아오고 In·Out 미터가 점의 자리대로 오르내린다(한 값에 묶임). 1.8 뒤 점과 미터는 멈춘다. 2.5(「컴프레서예요」) 「Comp」 탭에 노란 테두리가 한 번 커졌다 앉고 딱지 「컴프 = 컴프레서」(노랑)가 톡. 그림은 점이 꺾이는 곳 위에 있는 순간(약 1.0)에 딱지까지 겹쳐 그렸다. 자막은 2.5에 ②로 바뀐다(이게 <mark>컴프레서</mark> / 화면이에요)',
    '효과음 톡(0.0, 질문). 배경음악 시작', W5 + ' 「오늘의 자리」(EQ처럼 믹서 채널마다 들어 있는 처리 장치), 「선이 꺾이는 곳부터 누른다」(꺾인 선 그림 G17-1). ' + ADV + ' 「얼마나 누를까」(곡선의 꺾인 기울기), 어택·릴리스 카드(손잡이 이름만 보인다). 채널을 고르면 처리 탭에 컴프 화면이 있다: ' + RES + ' 「채널 선택과 화면」(X32 계열·dLive 계열 매뉴얼. 기종 이름은 화면·나레이션에 내지 않는다)')
cut(2, 's1', B, '3.8~6.0', 3.80, title() + picB(0, hl='EQ', ring_comp=True, plain=True) + [tag('EQ처럼 채널마다', 380, 640, 'yel', 314)] + [sub('==EQ==처럼', '==채널마다== 들어 있어요')],
    '앞 컷에서 이어짐',
    '<b>넘어가기(0.0~0.6, 창이 줄어든다)</b>: 컴프 화면이 판 크기에서 오른쪽 「보컬 채널」 한 줄의 「컴프」 칸 크기로 줄어들어 그 칸이 된다(10·11편의 창을 거꾸로. 「Comp」 탭의 노란 테두리가 컴프 칸의 노란 점선 테두리로 이어진다). 채널 한 줄(게인 · EQ · 컴프 칸, 맨 아래 페이더)과 왼쪽 옅은 노래 크기 칸(파형은 x 650까지, 띠 없음, 한 색)이 드러난다. <b>움직이는 것 하나</b>: 1.0 EQ 칸에 노란 테두리가 둘러지고 딱지 「EQ처럼 채널마다」(노랑). 컴프 칸의 점선 테두리는 남는다',
    '나레이션', W5 + ' 「오늘의 자리」(EQ처럼 믹서 채널마다), <code>src/components/lesson/signal-map.ts</code>(채널 칸 차례)')
cut(3, 's1', B, '6.0~8.85', 6.00, title() + picB(0, hl='컴프', preview=True) + [tag('큰 소리만 눌러요', 380, 470, 'yel', 314)] + [sub('==큰 소리만==', '자동으로 눌러 줘요')],
    '앞 컷에서 이어짐',
    '<b>원인과 결과 둘</b>: 컴프 칸이 한 번 깜빡이면(0.0) 왼쪽 노래 크기 칸이 진해지고(0.3초), 후렴 파형의 큰 봉우리만 위아래로 꾹 눌려 작아진다(0.5초, 원래 윤곽은 회색 점선으로 남는다). 작은 첫 절 파형은 그대로. 파형은 모두 초록(띠 「알맞은 크기」는 s2에서 처음 나온다). 딱지 「큰 소리만 눌러요」. EQ 칸 테두리와 딱지는 걷힌다',
    '나레이션', W5 + ' Key(정해 둔 크기를 넘는 소리만 자동으로 눌러 준다)')

# s2 8.85~19.8 — B → A(예: 노래 한 곡)
gapA = [arrow2(250, ay(25), ay(12))]
cut(4, 's2', A, '0.0~2.7', 8.85, title(True) + picA(0, play=2) + [sub('예를 들어 첫 절은 ==작게==', '후렴은 ==힘껏== 부르면')],
    '예를 들어 첫 절은 작게, 후렴은 힘껏 부르면 노래 소리가 작았다 컸다 해요.',
    '<b>넘어가기(0.0~0.6)</b>: 채널 한 줄이 아래로 접혀 다시 페이더 조각이 되고(그림 A), 옅던 노래 크기 칸이 진해진다. 눌렸던 봉우리는 원래 크기로 돌아온다(컴프는 아직 꺼진 셈이다). 그림 A: 왼쪽 마이크 스탠드와 음표, 가운데 「노래 크기(파형)」 칸(시간이 왼쪽에서 오른쪽으로 흐르는 목소리 파형. 가운데 선 위아래로 대칭이고, 대목 열하나마다 봉우리 하나. 첫 절 다섯 대목은 끝이 띠에 못 미쳐 회색, 후렴 여섯 중 넷은 띠 밖으로 나가 빨강), 가운데 선 위아래의 초록 점선 띠 한 쌍 「알맞은 크기」, 오른쪽 먹색 페이더 조각(손잡이 가운데). <b>움직이는 것 하나</b>: 노란 재생 선이 왼쪽에서 오른쪽으로 파형을 훑는다(2.7초에 다섯째 대목까지). 선이 지나는 곳만 조금 밝아진다. 파형 자체는 흐르지 않고 서 있다',
    '나레이션(효과음 없음)', W5 + ' 첫 카드(첫 절은 속삭이듯, 후렴은 힘껏)')
cut(5, 's2', A, '2.7~5.4', 11.55, title(True) + picA(0, play=8, gap=gapA) + [tag('작았다 컸다', 300, 470, 'red')] + [sub('노래 소리가', '==작았다 컸다== 해요')],
    '앞 컷에서 이어짐',
    '재생 선이 후렴으로 들어가면 마이크 위 음표가 크게 부푼다(0.3초, 재생 선은 계속 간다). 1.5에 칸 왼쪽에 두 머리 화살표가 첫 절 꼭대기 → 후렴 꼭대기로 그려진다(차이). 딱지 「작았다 컸다」(빨강). 재생 선은 끝에서 멈추고 사라진다',
    '나레이션', W5 + ' 첫 카드, 「작은 소리와 큰 소리의 거리」')
cut(6, 's2', A, '5.4~8.1', 14.25, title(True) + picA(F_UP, finger=True) + [tag('귀를 때려요', 520, 470, 'red')] + [sub('첫 절에 맞추면', '후렴이 ==귀를 때려요==')],
    '첫 절에 맞추면 후렴이 귀를 때리고, 후렴에 맞추면 첫 절이 묻혀요.',
    '<b>원인과 결과 둘</b>: 손이 페이더 손잡이를 잡고(그림자 짧아짐) 위로 민다(0.5초). 그만큼 파형 전체가 <b>통째로</b> 위아래로 커진다(봉우리 반높이 1 dB = 13px, +3 dB). 첫 절 다섯 대목의 끝이 띠 안으로 들어와 초록이 되고, 후렴 여섯은 모두 띠 밖이라 빨강. 딱지 「귀를 때려요」(빨강)',
    '효과음 딸깍(0.0, 손잡이를 잡는다)', W5 + ' 첫 카드(첫 절에 맞추면 후렴이 귀를 때린다)')
cut(7, 's2', A, '8.1~10.95', 16.95, title(True) + picA(F_DOWN, finger=True) + [tag('묻혀요', 300, 1100, '', 140)] + [sub('후렴에 맞추면', '첫 절이 ==묻혀요==')],
    '앞 컷에서 이어짐',
    '손이 페이더를 아래로 당긴다(0.6초, +3 → −3 dB). 파형이 통째로 작아져 후렴 여섯은 띠 안(초록), 첫 절 다섯은 띠에 못 미친다(회색). 딱지 「묻혀요」(먹색). 1.9 손이 빠진다. 페이더는 −3에 남는다(s10까지 그대로)',
    '나레이션', W5 + ' 첫 카드(후렴에 맞추면 첫 절이 묻힌다)')

# s3 19.8~25.66 — A → B → C(손)
cut(8, 's3', B, '0.0~1.8', 19.80, title() + picB(hl='컴프', ring_comp=True) + [sub('이럴 때 ==컴프레서==가', '페이더를 대신 잡아 주는 ==손==처럼')],
    '이럴 때 컴프레서가 페이더를 대신 잡아 주는 손처럼 큰 소리만 눌러 줘요.',
    '<b>넘어가기(0.0~0.6)</b>: 페이더 조각이 그 자리에서 위로 자라 다시 「보컬 채널」 한 줄이 된다(손잡이 −3 그대로, s1 둘째 컷의 모습). 노래 크기 칸은 옅어진다. 0.8 컴프 칸에 노란 테두리, 1.2 노란 점선 테두리가 컴프 칸 둘레에 앉는다(다음에 그리로 들어간다). 제목 라벨 점이 노랑으로',
    '나레이션', W5 + ' Key(페이더를 대신 잡아 주는 손이다)')
cut(9, 's3', C, '1.8~3.9', 21.60, title() + picC(thr=T0, show_thr=False, press=(5, 6, 7), play=7, hand_at=(120 + 7 * 66 + 24, cy(comp(23, T0)) - 4)) + [sub('후렴의 ==큰 소리만==', '눌러 줘요')],
    '앞 컷에서 이어짐',
    '<b>넘어가기(0.0~0.6, 창)</b>: 컴프 칸이 판 크기로 커지는 흰 창이 되고, 그 안에 같은 노래 파형(페이더를 거치기 전이라 페이더 값이 빠진 크기, 모두 초록)이 크게 나온다. 띠는 없다. 0.6 손바닥을 아래로 편 손이 위에서 내려온다. <b>움직이는 것 둘(원인과 결과)</b>: 0.9부터 노란 재생 선이 첫 절을 지나 후렴으로 가고, 손이 재생 선을 따라가며 선이 닿은 후렴 봉우리를 꾹 눌러 작게 한다. 위를 누르면 아래 반쪽도 같이 줄어든다(파형은 위아래 대칭, 원래 윤곽은 회색 점선). 첫 절 파형은 그대로. 문턱 선은 아직 그리지 않는다(손바닥 밑면 높이가 곧 다음 장면의 문턱이다)',
    '효과음 휙(0.0, 창)', W5 + ' 첫 카드(정해 둔 크기를 넘는 소리만 자동으로 눌러 준다)')
cut(10, 's3', C, '3.9~5.86', 23.70, title() + picC(thr=T0, show_thr=False, press=CI, hand_at=(120 + 10 * 66 + 24, cy(comp(22, T0)) - 4)) + [tag('페이더를 대신 잡는 손', 180, 470, 'green', 380)] + [sub('후렴의 ==큰 소리만==', '눌러 줘요')],
    '앞 컷에서 이어짐',
    '재생 선이 끝에 닿아 사라지고 손은 마지막 봉우리 위에 멈춘다. 후렴 여섯이 모두 눌려 봉우리 끝이 고르다. 딱지 「페이더를 대신 잡는 손」(초록)',
    '나레이션', W5 + ' 첫 카드(페이더를 대신 잡아 주는 손이다)')

# s4 25.66~33.63 — C
cut(11, 's4', C, '0.0~2.7', 25.66, title() + picC(thr=T0, door_on=True, hand_at=(660, cy(25) - 10)) + [sub('==스레시홀드==는', '==문턱==이라는 뜻이에요')],
    '스레시홀드는 문턱이라는 뜻이에요. 이 문턱을 넘는 소리부터 누르고, 그 아래 소리는 그대로 둬요.',
    '눌렸던 봉우리가 처음 크기로 돌아오고 손은 파형 위로 들려 기다린다(0.3초). 가운데 선에서 21 dB 높이에 빨간 점선이 <b>위아래 한 쌍</b>으로 왼쪽 → 오른쪽으로 그어진다(0.6초, 컷 10에서 눌린 봉우리 끝이 고르던 높이 바로 아래). 위 점선 왼쪽 끝에 문 그림(문틀과 문턱)이 서는데, 문턱이 점선과 같은 높이다. 딱지 「스레시홀드 = 문턱」(빨강)',
    '나레이션', W5 + ' 「선이 꺾이는 곳부터 누른다」(스레시홀드를 넘는 소리부터 누른다). 「문턱」은 낱말 뜻(레슨 밖. 우리말샘 「스레시홀드」 풀이 「문턱값이나 한곗값」, Wiktionary threshold로 확인함)')
cut(12, 's4', C, '2.7~5.2', 28.36, title() + picC(thr=T0, yellow=CI, door_on=True, hand_at=(660, cy(25) - 10)) + [tag('넘은 만큼', 820 - 214, 600 - 58, 'yel')] + [sub('이 문턱을 ==넘는 소리==부터', '눌러요')],
    '앞 컷에서 이어짐',
    '후렴 여섯 대목에서 <b>점선 한 쌍 밖으로 넘은 부분만</b>(위 봉우리 끝과 아래 골 끝) 노랗게 칠해진다(왼쪽부터 0.15초 간격). 딱지 「넘은 만큼」(노랑). 손은 멈춰 있다',
    '나레이션', W5 + ' 「선이 꺾이는 곳부터 누른다」')
cut(13, 's4', C, '5.2~7.97', 30.86, title() + picC(thr=T0, press=CI, door_on=True, hand_at=(660, cy(comp(25, T0)) - 4)) + [tag('그 아래는 그대로', 130, 760, 'green', 320)] + [sub('문턱 아래 소리는', '==그대로== 둬요')],
    '앞 컷에서 이어짐',
    '손이 내려와 노란 부분만 누른다(0.5초, 대목마다 문턱 밖으로 넘친 만큼의 1/4만 남고 아래 반쪽도 같이 줄어든다. 4:1은 다음 장면에서 풀이한다). 첫 절 다섯 위에 딱지 「그 아래는 그대로」(초록). 첫 절 파형은 움직이지 않는다',
    '나레이션', W5 + ' 「선이 꺾이는 곳부터 누른다」(그 아래 소리는 손대지 않는다)')

# s5 33.63~42.12 — C → D → C
cut(14, 's5', D, '0.0~2.9', 33.63, title() + picD('over') + [tag('레이시오 = 누르는 세기', 60, 1180, 'green', 400)] + [sub('==레이시오==는', '얼마나 세게 누를지 정하는 ==비율==')],
    '레이시오는 얼마나 세게 누를지 정하는 비율이에요. 사 대 일이면 사 데시벨 넘친 소리가 일 데시벨만 넘쳐요.',
    '<b>넘어가기(0.0~0.6, 창)</b>: s4 끝의 눌림이 풀린 뒤(봉우리가 원래 크기), 가장 큰 봉우리(후렴 넷째, 25 dB)의 위 끝 둘레가 노란 점선 테두리로 둘리고 그 자리가 판 크기로 커진다. 크게 보면 물결 꼭대기들이 봉우리 모양으로 늘어서 있다. 위 문턱 점선과 문 그림이 같이 커진다. 봉우리 왼쪽의 데시벨 자에 문턱 위 1 dB 칸 넷이 아래부터 노랗게 켜지며(0.15초 간격, 「1」~「4」) 봉우리 끝이 넷째 칸 높이라는 것을 보인다. 1.4 먹색 판 「4 : 1」이 톡. 딱지 「레이시오 = 누르는 세기」',
    '효과음 휙(0.0, 창)', W5 + ' 「얼마나 세게 누를까」(레이시오: 넘친 만큼을 얼마나 줄일지)')
cut(15, 's5', D, '2.9~5.6', 36.53, title() + picD('over') + [sub('==4:1==이면', '4 dB 넘친 소리가')],
    '앞 컷에서 이어짐',
    '딱지 「넘친 4 dB」(노랑)가 봉우리 오른쪽에 붙는다. 노란 테두리가 데시벨 자의 칸 넷과 문턱 위 봉우리 끝을 한 번에 둘렀다가 걷힌다. 손은 아직 없다(나레이션 「사 데시벨 넘친 소리가」와 맞춘다)',
    '나레이션', W5 + ' 「얼마나 세게 누를까」(4:1이면 4 dB 넘친 소리가 1 dB만 넘친다)')
cut(16, 's5', D, '5.6~8.49', 39.23, title() + picD('press') + [sub('==1 dB==만', '넘치게 눌러요')],
    '앞 컷에서 이어짐',
    '<b>원인과 결과 둘</b>: 손이 위에서 내려와 봉우리를 누른다(0.6초). 물결 꼭대기들이 같이 낮아져 봉우리 끝이 문턱 위 한 칸 높이에 멈추고, 원래 봉우리 윤곽은 회색 점선으로 남는다. 같은 0.6초에 데시벨 자의 위 세 칸이 회색 점선 칸으로 꺼지고 맨 아래 한 칸만 노랗게 남는다(봉우리와 자가 한 값). 딱지 「1 dB만 넘쳐요」(초록). 8.0~8.5 창이 줄어 그림 C로 돌아가고, 후렴 여섯이 모두 4:1로 눌린 모습이 된다(다음 컷의 첫 모습)',
    '나레이션', W5 + ' 「얼마나 세게 누를까」')

# s6 42.12~48.69 — C(GR 미터)
grs = {i: gr(v, T0) for i, v in enumerate(SONG)}
cut(17, 's6', C, '0.0~2.2', 42.12, title() + picC(narrow=True, thr=T0, show_gr=True, gr_val=0, door_on=True, door_tag=False) + [tag('GR = Gain Reduction · 줄인 양', 100, 1140, '', 520)] + [sub('==GR==, 게인 리덕션 미터는', '지금 누르는 양을 보여 줘요')],
    '지알, 게인 리덕션 미터는 컴프레서가 지금 몇 데시벨을 누르고 있는지 보여 줘요.',
    '파형이 왼쪽으로 좁혀 모이고(0.4초, 대목 폭 66 → 56px) 비는 오른쪽에서 <b>GR 미터</b>가 솟는다(위가 0, 아래로 갈수록 많이 누름, 눈금 0 · 4 · 8). 파형은 다시 원래 크기(아직 안 누른 모습). 용어 딱지 「GR = Gain Reduction · 줄인 양」',
    '나레이션(효과음 없음)', W5 + ' 「지금 얼마나 누르나: GR」(GR: 컴프레서가 지금 줄이고 있는 양)')
cut(18, 's6', C, '2.2~4.4', 44.32, title() + picC(narrow=True, thr=T0, play=3, show_gr=True, gr_val=0, door_on=True, door_tag=False) + [tag('0: 안 눌러요', 300, 760, 'green', 240)] + [sub('지금 ==몇 dB==를', '누르고 있는지')],
    '앞 컷에서 이어짐',
    '<b>움직이는 것 둘</b>: 재생 선이 첫 절을 지난다. 첫 절은 문턱 아래라 GR 미터가 0에 머문다. 딱지 「0: 안 눌러요」(초록)',
    '나레이션', W5 + ' 「지금 얼마나 누르나: GR」, ' + ADV + ' 「이제 모두 함께」(노래가 커질 때마다 GR이 움직인다)')
cut(19, 's6', C, '4.4~6.57', 46.52, title() + picC(narrow=True, thr=T0, press=(5, 6, 7, 8), play=8, show_gr=True, gr_val=grs[8], door_on=True, door_tag=False) + [tag('눌린 3 dB', 600, 470, 'yel')] + [sub('눌린 만큼이', '==GR== 눈금이 돼요')],
    '앞 컷에서 이어짐',
    '재생 선이 후렴으로 들어가면 대목마다 문턱 밖 봉우리가 눌리고, <b>눌려 줄어든 높이만큼의 노란 조각이 GR 미터로 날아가 그만큼 미터가 아래로 내려온다</b>(0.75 → 2.25 → 1.5 → 3 dB, 대목마다 0.4초). 파형의 줄어든 높이와 미터 눈금은 한 값이다. 가장 큰 봉우리에서 3 dB(딱지 「눌린 3 dB」). 재생 선은 가장 큰 봉우리에서 멈추고, 미터도 3에 멈춘다',
    '나레이션', W5 + ' 「지금 얼마나 누르나: GR」. 3 dB는 4:1 계산(4 dB 넘침 − 1 dB 남음)')

# s7 48.69~56.83 — C → B → E
cut(20, 's7', B, '0.0~2.4', 48.69, title() + picB(hl='게인', gain_ok=True) + [sub('주일에는 ==게인==을', '먼저 맞추고')],
    '주일에는 게인을 먼저 맞추고, 보컬 채널의 컴프를 켜서 레이시오를 이 대 일에서 사 대 일 사이에 두세요.',
    '<b>넘어가기(0.0~0.6)</b>: 창이 줄어 채널 한 줄(B)로 돌아온다(컷 9의 거꾸로). 1.0 「게인」 칸에 노란 테두리와 딱지 「✓ 먼저」(04편에서 다룬 순서. 게인 칸 안은 그리지 않는다). 1.8 노란 점선 테두리가 컴프 칸으로 옮겨 간다',
    '나레이션(효과음 없음)', W5 + ' 「현장에서는」(컴프레서보다 게인을 먼저 맞춘다)')
cut(21, 's7', Ep, '2.4~5.0', 51.09, title() + picE(on=True, num=1) + [sub('보컬 채널의 ==컴프==를', '켜고')],
    '앞 컷에서 이어짐',
    '<b>넘어가기(0.0~0.6, 창)</b>: 컴프 칸이 판 크기로 커져 그림 E가 된다: 위는 노래 파형(C와 같은 파형을 작게)과 오른쪽 GR 미터(4~5 칸 초록, 8~10 칸 빨강이 이제 보인다), 아래는 먹색 조작부(컴프 스위치, 레이시오 · 스레시홀드 · 메이크업 가로 슬라이더). 문턱 점선 한 쌍은 맨 바깥(28 dB, 넘는 소리 없음). 1.2 스위치가 켜짐으로 미끄러지고 초록이 된다. 번호 1이 레이시오 줄 왼쪽에 톡',
    '효과음 딸깍(3.6, 켜기. 창 넘어가기에는 효과음을 넣지 않는다)', W5 + ' 「보고 듣기」(처리 켜짐 스위치), 「현장에서는」')
cut(22, 's7', Ep, '5.0~8.14', 53.69, title() + picE(on=True, ratio=4, num=1, finger=(ratio_pos(4), 1000)) + [tag('아직 안 눌러요', 300, 470, '', 280)] + [sub('==레이시오==는', '==2:1~4:1== 사이에 두세요')],
    '앞 컷에서 이어짐',
    '<b>움직이는 것 하나</b>: 손이 레이시오 손잡이를 1:1에서 오른쪽으로 민다(0.8초). 홈 위의 초록 칸 「2:1~4:1」 안, 4:1에서 멈추고 숫자 칸이 「4:1」. 문턱이 맨 바깥이라 파형은 그대로이고 GR은 0. 딱지 「아직 안 눌러요」(2.0)',
    '나레이션', W5 + ' 「얼마나 세게 누를까」(라이브 보컬은 2:1~4:1에서 시작한다), ' + ADV + ' 「이제 모두 함께」(스레시홀드를 0 쪽으로 올리면 GR이 거의 안 움직인다)')

# s8 56.83~67.26 — E
cut(23, 's8', Ep, '0.0~2.5', 56.83, title() + picE(on=True, ratio=4, num=2, play=BIG) + [sub('그다음 ==후렴==처럼', '큰 소리에서')],
    '그다음 후렴처럼 큰 소리에서 지알이 사에서 오 데시벨쯤 움직이게 스레시홀드를 내리세요. 팔 데시벨을 넘으면 눌린 티가 나기 쉬워요.',
    '번호 1이 회색으로 물러나고 번호 2가 스레시홀드 줄 왼쪽에 크게 톡. 노란 재생 선이 후렴으로 들어가 가장 큰 봉우리 위에 선다(그 소리가 이어지는 동안). GR은 0',
    '나레이션', W5 + ' 「현장에서는」(큰 소리에서 GR이 몇 dB만 움직이게 스레시홀드를 잡는다)')
cut(24, 's8', Ep, '2.5~4.9', 59.33, title() + picE(on=True, ratio=4, thr=21, num=2, play=BIG, gr_val=gr(25, 21), finger=(thr_pos(21), 1086)) + [sub('==GR==이 4~5 dB쯤 움직이게', '==스레시홀드==를 내리세요')],
    '앞 컷에서 이어짐',
    '<b>원인과 결과 둘</b>: 손이 스레시홀드 손잡이를 왼쪽으로 천천히 민다. 손잡이와 파형 칸의 빨간 문턱 점선 한 쌍이 같은 값으로 움직여 점선이 가운데 선 쪽으로 좁혀 오고, 가장 큰 봉우리의 문턱 밖이 눌리며 GR 미터가 0 → 3으로 내려온다',
    '나레이션', W5 + ' 「현장에서는」')
cut(25, 's8', Ep, '4.9~6.9', 61.73, title() + picE(on=True, ratio=4, thr=T1, num=2, play=BIG, gr_val=gr(25, T1), finger=(thr_pos(T1), 1086)) + [tag('4~5 dB 출발점', 300, 470, 'green', 280)] + [sub('==GR==이 4~5 dB쯤 움직이게', '==스레시홀드==를 내리세요')],
    '앞 컷에서 이어짐',
    'GR이 4.5에 닿아 미터의 초록 칸(4~5) 안에 든다. 손이 멈춘다. 딱지 「4~5 dB 출발점」(초록)',
    '효과음 딩(5.2, 초록 칸)', W5 + ' 「지금 얼마나 누르나: GR」(큰 소리에서 4~5 dB가 출발점). GR 4.5 = 6 dB 넘침 × 3/4(4:1 계산)')
cut(26, 's8', Ep, '6.9~8.7', 63.73, title(True) + picE(on=True, ratio=4, thr=T_OVER, num=2, play=BIG, gr_val=gr(25, T_OVER), gr_red=True, finger=(thr_pos(T_OVER), 1086)) + [tag('눌린 티', 300, 470, 'red', 170)] + [sub('==8 dB==를 넘으면', '눌린 티가 나기 쉬워요')],
    '앞 컷에서 이어짐',
    '손이 더 밀면(0.5초) 문턱 한 쌍이 많이 좁혀져 후렴 파형이 납작해지고 GR이 8을 넘어 빨간 칸에 들어간다. 미터가 빨강, 딱지 「눌린 티」(빨강), 제목 라벨 점 빨강',
    '나레이션', W5 + ' 「지금 얼마나 누르나: GR」(8 dB를 넘으면 눌린 티가 나기 쉽다)')
cut(27, 's8', Ep, '8.7~10.43', 65.53, title() + picE(on=True, ratio=4, thr=T1, num=2, play=BIG, gr_val=gr(25, T1), finger=(thr_pos(T1), 1086)) + [sub('==8 dB==를 넘으면', '눌린 티가 나기 쉬워요')],
    '앞 컷에서 이어짐',
    '손이 손잡이를 4.5 자리로 되돌린다(0.5초). GR이 초록 칸으로 돌아오고 미터가 노랑, 라벨 점 노랑. 손이 빠진다. 재생 선이 사라진다',
    '나레이션', W5 + ' 「현장에서는」')

# s9 67.26~74 — E
cut(28, 's9', Ep, '0.0~2.4', 67.26, title() + picE(on=True, ratio=4, thr=T1, num=3, peak_line=True, gr_val=gr(25, T1)) + [tag('누른 만큼 작아져요', 96, 620, 'yel', 340)] + [sub('누른 만큼', '전체가 ==작아지니까==')],
    '누른 만큼 전체가 작아지니까, 메이크업을 올려 껐을 때와 비슷한 크기로 맞추세요.',
    '번호 2가 회색, 번호 3이 메이크업 줄 왼쪽에 톡. 파형 칸에 먹색 점선 한 쌍 「껐을 때 가장 큰 소리」(25 dB)가 그어지고, 지금 가장 큰 봉우리가 그보다 작다는 것이 보인다. 딱지 「누른 만큼 작아져요」(노랑)',
    '나레이션', W5 + ' 「지금 얼마나 누르나: GR」(누른 만큼 전체가 작아지므로 메이크업으로 다시 키운다)')
cut(29, 's9', Ep, '2.4~4.6', 69.66, title() + picE(on=True, ratio=4, thr=T1, makeup=MAKEUP, num=3, peak_line=True, gr_val=gr(25, T1), finger=(360 + MAKEUP / 10 * 420, 1172)) + [sub('==메이크업==을 올려', '크기를 맞추세요')],
    '앞 컷에서 이어짐',
    '<b>원인과 결과 둘</b>: 손이 메이크업 손잡이를 오른쪽으로 민다(0.6초, 숫자 칸 0 → +4.5). 파형 전체가 <b>통째로</b> 같이 커진다(첫 절도). GR 미터는 그대로 4.5(메이크업은 누르는 양을 바꾸지 않는다)',
    '효과음 딸깍(2.4, 메이크업 손잡이)', W5 + ' 「지금 얼마나 누르나: GR」, ' + ADV + ' 「마지막으로 메이크업」(꺼졌을 때와 비슷한 크기로 맞춘다)')
cut(30, 's9', Ep, '4.6~6.74', 71.86, title() + picE(on=True, ratio=4, thr=T1, makeup=MAKEUP, nums_all=True, peak_line=True, gr_val=gr(25, T1)) + [tag('껐을 때와 비슷해요', 96, 556, 'green', 320)] + [sub('==껐을 때==와 비슷한 크기로', '맞추세요')],
    '앞 컷에서 이어짐',
    '가장 큰 봉우리 끝이 먹색 점선에 닿는다. 첫 절과 후렴의 차이는 처음보다 작다(누르기 전 파형과 견주면 보인다, s10). 딱지 「껐을 때와 비슷해요」(초록). 5.4 번호 셋(1 레이시오, 2 스레시홀드, 3 메이크업)이 한꺼번에 노랗게 켜져 한 장으로 남는다(할 일 정리)',
    '나레이션', ADV + ' 「마지막으로 메이크업」, ' + W5 + ' 「현장에서는」')

# s10 74~81.09 — E → A
after = [comp(v, T1) + MAKEUP for v in SONG]
cut(31, 's10', A, '0.0~2.4', 74.00, title() + picA(F_DOWN, levels=after, comp_on=True) + [sub('정리하면, ==컴프레서==는', '큰 소리만 눌러서')],
    '정리하면, 컴프레서는 문턱을 넘는 큰 소리만 눌러서 작았다 컸다 하는 차이를 줄여 줘요.',
    '<b>넘어가기(0.0~0.8)</b>: 창이 줄어 채널 한 줄을 거쳐(0.4초) 그림 A로 돌아온다(컷 8의 거꾸로, 채널이 다시 페이더 조각으로 접힌다). 페이더 조각 위에 「컴프 켜짐」 딱지. 페이더는 s2 끝 자리(−3) 그대로. 파형은 컴프와 메이크업을 지난 크기라 첫 절 다섯과 후렴 여섯의 끝이 <b>모두 띠 안에서 초록</b>',
    '효과음 휙(0.0)', W5 + ' 첫 카드, 「작은 소리와 큰 소리의 거리」')
cut(32, 's10', A, '2.4~4.8', 76.40, title() + picA(F_DOWN, levels=after, comp_on=True, gap=[outline(SONG, AX0, AX0 + 11 * ASW, AMID, AK, F_DOWN), arrow2(250, ay(after[BIG] + F_DOWN), ay(after[0] + F_DOWN))]) + [tag('차이가 줄었어요', 300, 1140, 'green', 300)] + [sub('문턱을 넘는 ==큰 소리만== 눌러서', '작았다 컸다 하는 ==차이==를 줄여요')],
    '앞 컷에서 이어짐',
    '<b>누르기 전과 뒤를 견준다</b>: 같은 페이더 자리(−3)에서 컴프를 끈 파형의 윤곽이 회색 점선으로 겹쳐 나온다(0.4초). 첫 절은 점선보다 커졌고 후렴은 점선과 거의 같아서, 작은 대목과 큰 대목의 차이가 줄어든 것이 보인다. 칸 왼쪽에 지금 차이를 잇는 먹색 두 머리 화살표가 짧게 그려진다(0.5초, 컷 5의 화살표보다 짧다). 딱지 「차이가 줄었어요」(초록)',
    '나레이션', W5 + ' 「작은 소리와 큰 소리의 거리」(컴프레서는 큰 소리만 눌러 이 차이를 줄인다)')
cut(33, 's10', A, '4.8~7.09', 78.80, title(check=True) + picA(F_DOWN, levels=after, comp_on=True, play=9) + [sub('작았다 컸다 하는', '==차이==를 줄여 줘요')],
    '앞 컷에서 이어짐',
    '재생 선이 한 번 파형을 훑는 동안(1.6초) 마이크 위 음표는 크기가 거의 같다. 5.2 제목 질문 끝에 노란 체크',
    '효과음 딩(5.2, 체크)', W5 + ' 「작은 소리와 큰 소리의 거리」')

# s11 81.09~84.89 — 끝 화면
cut(34, 's11', '끝 화면', '0.0~3.8', 81.09, [E('acct', 120, 780, 840, 300, '뮤트 좀 풀어주세요<small>unmute_please_</small>')] + [sub('궁금한 주제가 있으면', '==댓글==로 남겨 주세요')],
    '궁금한 주제가 있으면 댓글로 남겨 주세요.',
    '0.0 제목과 판이 걷히고(판이 아래로 접혀 사라진다, 0.3초) 가운데에 계정 이름 「뮤트 좀 풀어주세요 / unmute_please_」가 떠오른다. 0.4 자막. 뮤는 넣지 않는다(기본값). <b>사이트 주소는 넣지 않는다</b>',
    '배경음악이 마지막 0.5초에 줄어든다', '없음(2026-12-12 사용자 결정)')

def section(c):
    no, scene, pic, rng, total, els, narr, move, sound, src = c
    body = '\n      '.join(els)
    return f'''  <section class="cut">
    <header><b>컷 {no}</b><span>{scene} · {rng}초 (전체 {total:.1f}초~)</span></header>
    <div class="frame"><div class="canvas">
      {body}
    </div></div>
    <dl>
      <dt>그림</dt><dd>{pic}</dd>
      <dt>나레이션</dt><dd>{narr}</dd>
      <dt>움직임</dt><dd>{move}</dd>
      <dt>소리</dt><dd>{sound}</dd>
      <dt>근거</dt><dd>{src}</dd>
    </dl>
  </section>'''

HEAD = f'''<header class="doc">
  <h1>14 컴프레서가 뭔가요? (믹서 채널 · GR 미터)</h1>
  <p>스토리보드 · 예상 길이 약 84.9초 · 컷 {len(cuts)}개 · 기획서 <code>script.md</code> · 작성 2026-12-13, 고침 1 2026-12-14(제목을 개념 질문으로, 여는 장면을 「컴프레서는 무슨 일을 하나」로), 고침 2 2026-12-14(막대 대신 파형), 고침 3 2026-12-14(스레시홀드 표기), 고침 4 2026-12-14(콘솔의 컴프 화면으로 연다) · 생성기 <code>tools/gen.py</code></p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간</th><th>그림</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>
      <tr><td>1 이 화면 본 적 있죠?</td><td>s1</td><td>0~8.8초</td><td>S → B</td><td>콘솔의 컴프 화면으로 연다(고침 4). 「컴프레서예요」, EQ처럼 채널마다 있고 큰 소리만 자동으로 누른다</td></tr>
      <tr><td>2 예</td><td>s2</td><td>8.8~19.8초</td><td>B → A</td><td>노래 한 곡: 첫 절은 작게, 후렴은 힘껏. 페이더를 올리면 후렴이 띠 위로(귀를 때림), 내리면 첫 절이 띠 아래로(묻힘)</td></tr>
      <tr><td>3 손</td><td>s3</td><td>19.8~25.7초</td><td>A → B → C</td><td>컴프레서 안으로 들어가면 손이 후렴의 큰 소리만 누른다(페이더를 대신 잡는 손)</td></tr>
      <tr><td>4 스레시홀드</td><td>s4</td><td>25.7~33.6초</td><td>C</td><td>문턱: 이 선을 넘는 소리부터 누르고 아래는 그대로</td></tr>
      <tr><td>5 레이시오</td><td>s5</td><td>33.6~42.1초</td><td>C → D → C</td><td>가장 큰 소리 하나를 키워 4:1: 넘친 네 칸이 한 칸으로</td></tr>
      <tr><td>6 GR</td><td>s6</td><td>42.1~48.7초</td><td>C</td><td>눌려 빠진 조각이 GR 미터 눈금이 된다</td></tr>
      <tr><td>7 할 일 ①</td><td>s7</td><td>48.7~56.8초</td><td>C → B → E</td><td>게인 먼저, 컴프 켜고 레이시오 2:1~4:1</td></tr>
      <tr><td>8 할 일 ②</td><td>s8</td><td>56.8~67.3초</td><td>E</td><td>큰 소리에서 GR 4~5 dB가 되게 스레시홀드를 내린다(8 dB 넘으면 눌린 티)</td></tr>
      <tr><td>9 할 일 ③</td><td>s9</td><td>67.3~74.0초</td><td>E</td><td>메이크업으로 껐을 때와 비슷한 크기로. 번호 셋 한 장</td></tr>
      <tr><td>10 정리</td><td>s10</td><td>74.0~81.1초</td><td>E → A</td><td>처음 예의 그림으로: 같은 페이더 자리에서 첫 절도 후렴도 띠 안. 제목 끝 체크</td></tr>
      <tr><td>11 끝 화면</td><td>s11</td><td>81.1~84.9초</td><td>끝 화면</td><td>계정 이름과 「궁금한 주제가 있으면 댓글로 남겨 주세요」</td></tr>
    </tbody>
  </table>
  <p>그림 여섯: <b>S 콘솔의 컴프 화면</b>(고침 4, 첫 화면. 여러 디지털 콘솔에 공통인 배치만: 채널 이름과 처리 탭, 꺾인 입출력 곡선, In · GR · Out 미터, 손잡이 Threshold · Ratio · Attack · Release · Gain. 기종의 화면·로고·모델명·글꼴·색은 옮기지 않았다. 줄어들어 B의 컴프 칸이 된다) · <b>A 노래 크기와 페이더</b>(마이크 스탠드, 「노래 크기(파형)」 = 시간에 따라 흐르는 목소리 파형(가운데 선 위아래 대칭, 대목 열하나마다 봉우리 하나), 가운데 선 위아래의 초록 점선 띠 한 쌍 = 알맞게 들리는 크기, 오른쪽 페이더 조각. 파형 색: 끝이 띠 안 초록, 띠 밖 빨강, 띠에 못 미침 회색) · <b>B 채널 한 줄</b>(「보컬 채널」: 게인 · EQ · 컴프 · 페이더. A로 갈 때는 아래로 접혀 페이더 조각이 되고, A에서 올 때는 페이더 조각이 위로 자란다) · <b>C 컴프레서 안</b>(B의 컴프 칸으로 들어간 그림: 같은 파형을 페이더 앞 크기로 크게, 빨간 점선 한 쌍 = 스레시홀드(문턱), 왼쪽 문 그림, 누르는 손, s6부터 오른쪽 GR 미터) · <b>D 레이시오 확대</b>(C의 가장 큰 봉우리 위 끝만 크게: 문턱 위로 넘친 봉우리가 4분의 1로 눌린다. 옆의 데시벨 자로 칸 넷 → 하나를 센다) · <b>E 컴프 조작부</b>(위는 C와 같은 파형과 GR 미터, 아래는 먹색 조작부: 컴프 스위치, 레이시오 · 스레시홀드 · 메이크업 슬라이더와 번호 1·2·3). 파형의 봉우리 반높이는 데시벨 눈금 그대로 그렸다(실제 파형의 진폭과 다르다. 그림은 어림이다). 그래서 4:1이 「문턱 밖으로 넘친 높이가 4분의 1이 된다」로 보인다. 봉우리 크기·띠·문턱은 그림값이고 4:1 계산으로 맞췄다. 판 밖에는 제목·질문·자막만 있다.</p>
  <ul class="key">
    <li><i style="background: repeating-linear-gradient(135deg, #0a5a38 0 3px, #0a7548 3px 6px)"></i>빗금: 데드존. 비운다</li>
    <li><i style="background: #0a7548; border-right: 2px dashed #fff"></i>점선 오른쪽: 버튼 기둥. 글자와 뮤 얼굴을 두지 않는다</li>
    <li><i style="background: #fff; border: 1px solid #cecece; box-shadow: 0 3px 5px rgba(0,0,0,.3)"></i>흰 판: 그림자 1단</li>
    <li><i style="background: #fff; border: 2px solid #15171a; box-shadow: 0 2px 3px rgba(0,0,0,.3)"></i>부품(채널 칸, 조작부): 2단</li>
    <li><i style="background: #f5c9ad; border: 2px solid #7a4636"></i>손(누르는 손, 손가락): 3단. 자리만 그렸다</li>
    <li><i style="background: #14c476"></i>파형: 목소리(초록 = 알맞음·지나감, 옅은 면 = 파형의 윤곽)</li>
    <li><i style="border-top: 3px dashed #8a8a8a; background: none"></i>회색 점선: 눌리기 전 파형 윤곽</li>
    <li><i style="background: #ffbe1a"></i>노랑: 문턱을 넘은 만큼, 눌린 양(GR)</li>
    <li><i style="border-top: 3px dashed #f0443c; background: none"></i>빨간 점선 한 쌍: 스레시홀드(문턱)</li>
  </ul>
</header>'''

html = tpl.replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 14 컴프레서가 뭔가요?</title>')
html = html.replace('</style>\n</head>', '</style>\n' + EXTRA + '</head>')
html = re.sub(r'<header class="doc">.*?</header>', lambda m: HEAD, html, flags=re.S)
html = re.sub(r'<main>.*?</main>', lambda m: '<main>\n' + '\n'.join(section(c) for c in cuts) + '\n</main>', html, flags=re.S)
out = sys.argv[1] if len(sys.argv) > 1 else f'{ROOT}/video/episodes/14-compressor-gr-meter/storyboard.html'
open(out, 'w').write(html)

# 자체 확인: 그림값이 레슨 수치·기획과 맞는가
assert gr(25, T0) == 3                      # 4 dB 넘침 → 1 dB 남음 → 3 dB 눌림
assert 4 <= gr(25, T1) <= 5                 # 할 일: 큰 소리에서 GR 4~5 dB
assert gr(25, T_OVER) > 8                   # 지나치게 내리면 8 dB 넘음
assert all(v <= T_OVER for v in VERSE)      # 지나치게 내려도 첫 절은 안 눌림(그림 설명과 맞춤)
lo, hi = BAND
assert all(not (lo <= v <= hi) for v in VERSE) and any(v > hi for v in CHORUS)          # 처음: 첫 절 아래, 후렴 일부 위
assert all(lo <= v + F_UP <= hi for v in VERSE) and all(v + F_UP > hi for v in CHORUS)  # 첫 절에 맞추면
assert all(lo <= v + F_DOWN <= hi for v in CHORUS) and all(v + F_DOWN < lo for v in VERSE)  # 후렴에 맞추면
assert all(lo <= a + F_DOWN <= hi for a in after)                                      # 컴프 + 메이크업 뒤: 모두 띠 안
assert max(after) == 25                     # 메이크업 뒤 가장 큰 소리 = 껐을 때 가장 큰 소리
print(len(cuts), 'cuts')
