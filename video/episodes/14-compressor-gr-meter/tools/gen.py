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
T_LABEL = '컴프레서 · GR 미터'
def title(problem=False, check=False):
    q = '노래가 <mark>작았다 컸다</mark> 하면요?' + (' <mark>✓</mark>' if check else '')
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

# ── 그림 A: 노래 크기와 페이더 ─────────────────────────────────
AX0, AP, AW, ABASE, AK = 262, 48, 36, 1200, 24   # 막대 시작 x, 간격, 폭, 바닥 y, 1 dB px
def ay(db):
    return ABASE - AK * db

def picA(f=0, *, levels=None, play=None, chips=False, gap=None, gap_ghost=None, comp_on=False, finger=False, dim=False):
    levels = levels or SONG
    d = ' dim' if dim else ''
    out = [PANEL]
    # 마이크 스탠드와 음표
    out.append(E('obj' + d, 70, 560, 150, 690, '마이크<br>스탠드', 'font-size: 30px; align-items: flex-start; padding-top: 30px'))
    big = play is not None and play >= 5 and not comp_on
    out.append(E('note' + d, 90, 430, 110, 110, '♪', f'border: none; color: #15171a; font-size: {120 if big else 70}px; font-weight: 800'))
    # 노래 크기 칸
    out.append(E('zone' + d, 240, 410, 560, 860))
    out.append(E('zname' + d, 262, 422, 300, 40, '노래 크기'))
    lo, hi = BAND
    out.append(E('band' + d, 244, ay(hi), 552, ay(lo) - ay(hi)))
    out.append(E('bname' + d, 262, ay(hi) - 40, 190, 36, '알맞은 크기'))
    for i, v in enumerate(levels):
        top = v + f
        k = 'g' if lo <= top <= hi else ('r' if top > hi else 'k')
        x = AX0 + i * AP
        out.append(E('bar ' + k + d, x, ay(top), AW, ABASE - ay(top)))
    out.append(E('axis' + d, 250, ABASE, 540, 0))
    out.append(E('zname' + d, 300, 1212, 160, 40, '첫 절'))
    out.append(E('zname' + d, 590, 1212, 160, 40, '후렴'))
    if play is not None:
        out.append(E('play', AX0 + play * AP + AW / 2 - 3, 470, 6, 730))
    if gap:
        out += gap
    # 페이더 조각(채널 맨 아래)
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
def picB(f=F_DOWN, *, hl=None, gain_ok=False, ring_comp=False):
    out = picA(f, dim=True, play=None)
    # A의 페이더 조각이 위로 자라 채널 한 줄이 된다(x 700~950)
    out = [x for x in out if 'part ink' not in x and 'groove' not in x and 'cap' not in x and '페이더' not in x
           and not ('bar ' in x and int(re.search(r'left: (\d+)', x).group(1)) > 650)]
    out.append(E('part ink', 700, 410, 250, 860, '', 'padding: 0'))
    out.append(E('lbl w', 724, 424, 200, 40, '보컬 채널', 'font-size: 30px'))
    rows = [('게인', 480), ('EQ', 610), ('컴프', 740)]
    for name, y in rows:
        cls = 'part' + (' hl' if hl == name else '')
        out.append(E(cls, 724, y, 202, 110, name, 'display: flex; align-items: center; justify-content: center; font-size: 40px'))
    if gain_ok:
        out.append(E('tag green', 600, 500, 120, 58, '✓ 먼저', 'font-size: 26px'))
    out.append(E('lbl w', 736, 876, 180, 40, '페이더', 'font-size: 28px'))
    out.append(E('groove', 818, 930, 14, 320))
    out.append(E('cap', 792, 1090 - f * 24 - 18, 66, 36))
    if ring_comp:
        out.append(E('ring7 dash', 712, 728, 226, 134))
    return out

# ── 그림 C: 컴프레서 안(크기 막대, 문턱, 손, GR 미터) ───────────────
CBASE, CK = 1200, 26
def cy(db):
    return CBASE - CK * db

def picC(*, narrow=False, thr=None, press=(), play=None, hand_at=None, gr_val=None, show_gr=False, door_on=False, door_tag=True, show_thr=True,
         yellow=(), ghosts=(), r=RATIO, extra=()):
    """press: 누른 막대 번호(문턱 thr로 4:1). yellow: 넘은 부분만 노랗게 칠한 막대(아직 안 누름). ghosts: 원래 꼭대기 점선"""
    x0, p, w = (110, 56, 40) if narrow else (120, 66, 48)
    out = [PANEL]
    out.append(E('zname', 60, 404, 400, 40, '컴프레서 안: 노래 크기'))
    out.append(E('axis', 90, CBASE, (x0 + 11 * p) - 80, 0))
    for i, v in enumerate(SONG):
        x = x0 + i * p
        if i in press and thr is not None and v > thr:
            nv = comp(v, thr, r)
            out.append(E('bar', x, cy(nv), w, CBASE - cy(nv)))
            out.append(E('ghost', x, cy(v), w, cy(nv) - cy(v)))
        elif i in yellow and thr is not None and v > thr:
            out.append(E('bar', x, cy(thr), w, CBASE - cy(thr)))
            out.append(E('bar y', x, cy(v), w, cy(thr) - cy(v)))
        else:
            out.append(E('bar', x, cy(v), w, CBASE - cy(v)))
        if i in ghosts:
            out.append(E('ghost', x, cy(v), w, 20))
    out.append(E('zname', x0 + 70, 1212, 160, 40, '첫 절'))
    out.append(E('zname', x0 + 5 * p + 120, 1212, 160, 40, '후렴'))
    if thr is not None and show_thr:
        out.append(E('thr', 90, cy(thr), (x0 + 11 * p) - 80, 0))
    if door_on and thr is not None:
        out.append(door(130, cy(thr)))
        if door_tag:
            out.append(tag('스레숄드 = 문턱', 220, cy(thr) - 120, 'red'))
    if play is not None:
        out.append(E('play', x0 + play * p + w / 2 - 3, 470, 6, 730))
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

# ── 그림 D: 레이시오 확대(넷 → 하나) ─────────────────────────────
def picD(state):
    out = [PANEL, E('zname', 60, 404, 500, 40, '가장 큰 소리 하나를 크게')]
    ty = 960
    out.append(E('bar', 380, ty, 240, 1270 - ty, '', 'border-radius: 0'))
    out.append(E('thr', 60, ty, 900, 0))
    out.append(door(110, ty, 150, 96))
    if state == 'over':
        for k in range(4):
            out.append(E('blk', 380, ty - (k + 1) * 90, 240, 90, f'{k + 1} dB'))
        out.append(tag('넘친 4 dB', 650, 700, 'yel'))
    else:
        out.append(E('blk', 380, ty - 90, 240, 90, '1 dB'))
        for k in range(1, 4):
            out.append(E('blk gh', 380, ty - (k + 1) * 90, 240, 90, ''))
        out.append(E('hand', 410, ty - 90 - 150, 180, 150, '누르는 손'))
        out.append(tag('1 dB만 넘쳐요', 640, 820, 'green', 300))
    out.append(E('ratio', 650, 470, 290, 140, '4 : 1'))
    return out

# ── 그림 E: 컴프 조작부 ───────────────────────────────────────
EX0, EP, EW, EBASE, EK = 110, 54, 38, 880, 15
def ey(db):
    return EBASE - EK * db

def picE(*, on=False, ratio=1, thr=T_TOP, makeup=0, play=None, gr_val=0, gr_red=False, num=None, nums_all=False,
         peak_line=False, finger=None, extra=()):
    out = [PANEL]
    out.append(E('zname', 60, 404, 400, 40, '노래 크기'))
    out.append(E('axis', 90, EBASE, 610, 0))
    for i, v in enumerate(SONG):
        x = EX0 + i * EP
        nv = (comp(v, thr, ratio) if on else v) + (makeup if on else 0)
        out.append(E('bar', x, ey(nv), EW, EBASE - ey(nv)))
        if on and v > thr and not makeup:
            out.append(E('ghost', x, ey(v), EW, max(0, ey(nv) - ey(v))))
    if peak_line:
        out.append(E('ghost', 90, ey(25), 610, 0, '', 'border-top: 5px dashed #15171a; border-radius: 0'))
        out.append(tag('껐을 때 가장 큰 소리', 300, ey(25) - 66, '', 330))
    out.append(E('thr' + (' dim' if makeup else ''), 90, ey(thr), 610, 0))
    if play is not None:
        out.append(E('play', EX0 + play * EP + EW / 2 - 3, 450, 6, 430))
    out += grmeter(gr_val, x=860, y0=470, y1=880, zones=True, red=gr_red)
    # 먹색 조작부(판 안 아래)
    out.append(E('part ink', 54, 910, 920, 360, '', 'padding: 0'))
    out.append(E('lbl w', 80, 928, 140, 50, '컴프'))
    out.append(E('sw' + (' on' if on else ''), 220, 926, 108, 54))
    out.append(E('swk', 228 + (54 if on else 0), 931, 44, 44))
    out.append(E('lbl w', 346, 934, 140, 50, '켜짐' if on else '꺼짐', 'font-size: 30px'))
    rows = [('레이시오', 'Ratio', 1000, ratio_pos(ratio), f'{ratio}:1'),
            ('스레숄드', 'Threshold', 1086, thr_pos(thr), ''),
            ('메이크업', 'Makeup', 1172, 360 + makeup / 10 * 420, f'+{makeup:g}' if makeup else '0')]
    for idx, (ko, en, y, hx, rd) in enumerate(rows, 1):
        out.append(E('lbl w', 140, y, 190, 70, f'{ko}<small>{en}</small>', 'font-size: 32px'))
        out.append(E('groove', 360, y + 26, 420, 14))
        if idx == 1:
            out.append(E('zoneg', ratio_pos(2), y + 22, ratio_pos(4) - ratio_pos(2), 22))
        out.append(E('cap' + (' y' if num == idx else ''), hx - 22, y + 8, 44, 50))
        if rd:
            out.append(E('read', 800, y + 6, 140, 54, rd))
        show = nums_all or num == idx
        if show:
            out.append(E('num' + ('' if (num == idx or nums_all) else ' dim'), 70, y + 6, 58, 58, str(idx)))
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
cuts = []
def cut(no, scene, pic, rng, total, els, narr, move, sound, src):
    cuts.append((no, scene, pic, rng, total, els, narr, move, sound, src))

VI = range(5)
CI = range(5, 11)

# s1 0~10.25 — A
gapA = [arrow2(250, ay(25), ay(12))]
cut(1, 's1', A, '0.0~2.5', 0.0, title(True) + picA(0, play=2) + [sub('첫 절은 ==작게==', '후렴은 ==힘껏==')],
    '첫 절은 작게, 후렴은 힘껏 부르면 노래 소리가 작았다 컸다 해요.',
    '0.0 질문과 그림 A가 이미 있다(썸네일): 왼쪽 마이크 스탠드와 음표, 가운데 「노래 크기」 칸(막대 열하나, 첫 절 다섯은 띠 아래라 회색, 후렴 여섯 중 넷은 띠 위라 빨강), 초록 점선 띠 「알맞은 크기」, 오른쪽 먹색 페이더 조각(손잡이 가운데). <b>움직이는 것 하나</b>: 노란 재생 선이 왼쪽에서 오른쪽으로 막대를 훑는다(2.5초에 다섯째까지). 선이 지나는 막대만 조금 밝아진다',
    '효과음 톡(0.0, 질문). 배경음악 시작', W5 + ' 첫 카드(첫 절은 속삭이듯, 후렴은 힘껏)')
cut(2, 's1', A, '2.5~5.0', 2.5, title(True) + picA(0, play=8, gap=gapA) + [tag('작았다 컸다', 300, 470, 'red')] + [sub('노래 소리가', '==작았다 컸다== 해요')],
    '앞 컷에서 이어짐',
    '재생 선이 후렴으로 들어가면 마이크 위 음표가 크게 부푼다(0.3초, 재생 선은 계속 간다). 4.0에 칸 왼쪽에 두 머리 화살표가 첫 절 꼭대기 → 후렴 꼭대기로 그려진다(차이). 딱지 「작았다 컸다」(빨강). 재생 선은 끝에서 멈추고 사라진다',
    '나레이션', W5 + ' 첫 카드, 「작은 소리와 큰 소리의 거리」')
cut(3, 's1', A, '5.0~7.5', 5.0, title(True) + picA(F_UP, finger=True) + [tag('귀를 때려요', 520, 470, 'red')] + [sub('첫 절에 맞추면', '후렴이 ==귀를 때려요==')],
    '첫 절에 맞추면 후렴이 귀를 때리고, 후렴에 맞추면 첫 절이 묻혀요.',
    '<b>원인과 결과 둘</b>: 손이 페이더 손잡이를 잡고(그림자 짧아짐) 위로 민다(0.5초). 그만큼 막대 열하나가 <b>통째로</b> 올라간다(1 dB = 24px, +3 dB). 첫 절 다섯이 띠 안으로 들어와 초록이 되고, 후렴 여섯은 모두 띠 위라 빨강. 딱지 「귀를 때려요」(빨강)',
    '효과음 딸깍(5.0, 손잡이를 잡는다)', W5 + ' 첫 카드(첫 절에 맞추면 후렴이 귀를 때린다)')
cut(4, 's1', A, '7.5~10.25', 7.5, title(True) + picA(F_DOWN, finger=True) + [tag('묻혀요', 300, 1100, '', 140)] + [sub('후렴에 맞추면', '첫 절이 ==묻혀요==')],
    '앞 컷에서 이어짐',
    '손이 페이더를 아래로 당긴다(0.6초, +3 → −3 dB). 막대가 통째로 내려가 후렴 여섯은 띠 안(초록), 첫 절 다섯은 띠 아래(회색). 딱지 「묻혀요」(먹색). 9.4 손이 빠진다. 페이더는 −3에 남는다(s9까지 그대로)',
    '나레이션', W5 + ' 첫 카드(후렴에 맞추면 첫 절이 묻힌다)')

# s2 10.25~19.45 — A → B → C
cut(5, 's2', B, '0.0~2.6', 10.25, title() + picB(hl='컴프') + [tag('EQ처럼 채널마다', 470, 880, 'yel')] + [sub('이럴 때 쓰는 게', '==컴프레서==예요')],
    '이럴 때 쓰는 게 컴프레서예요. 정해 둔 크기를 넘는 큰 소리만 자동으로 눌러 주는, 페이더를 대신 잡아 주는 손이에요.',
    '<b>넘어가기(0.0~0.6)</b>: 페이더 조각이 그 자리에서 위로 자라 「보컬 채널」 한 줄이 된다(위에서부터 게인 · EQ · 컴프 칸, 맨 아래 같은 페이더, 손잡이 −3 그대로). 노래 크기 칸은 옅어진다. 1.0 「컴프」 칸에 노란 테두리, 딱지 「EQ처럼 채널마다」. 1.8 노란 점선 테두리가 컴프 칸 둘레에 앉는다(다음에 그리로 들어간다). 제목 라벨 점이 노랑으로',
    '나레이션(효과음 없음. 휙은 다음 컷의 창에 한 번만)', W5 + ' 「오늘의 자리」(EQ처럼 믹서 채널마다 들어 있다)')
cut(6, 's2', C, '2.6~5.4', 12.85, title() + picC(hand_at=(660, 560)) + [sub('정해 둔 크기를 넘는', '==큰 소리만== 자동으로 눌러요')],
    '앞 컷에서 이어짐',
    '<b>넘어가기(0.0~0.6, 창)</b>: 컴프 칸이 판 크기로 커지는 흰 창이 되고, 그 안에 같은 노래 크기 막대(페이더를 거치기 전이라 페이더 값이 빠진 높이, 모두 초록)가 크게 나온다. 띠는 없다. 1.0 손바닥을 아래로 편 손이 위에서 내려와 후렴 막대 위에 멈춘다(손목·소매는 판 위 가장자리에서 잘린다)',
    '효과음 휙(2.6, 창)', W5 + ' 첫 카드(정해 둔 크기를 넘는 소리만 자동으로 눌러 준다)')
cut(7, 's2', C, '5.4~7.4', 14.85, title() + picC(thr=T0, show_thr=False, press=(5, 6, 7), play=7, hand_at=(120 + 7 * 66 + 24, cy(comp(23, T0)) - 4)) + [sub('정해 둔 크기를 넘는', '==큰 소리만== 자동으로 눌러요')],
    '앞 컷에서 이어짐',
    '<b>움직이는 것 둘(원인과 결과)</b>: 노란 재생 선이 첫 절을 지나 후렴으로 간다. 손이 재생 선을 따라 옆으로 가며, 선이 닿은 후렴 막대의 윗부분을 꾹 눌러 낮춘다(원래 꼭대기는 회색 점선으로 남는다). 첫 절 막대는 손이 지나가도 그대로. (문턱 선은 아직 그리지 않는다. 손바닥 밑면 높이가 곧 다음 컷의 문턱이다)',
    '나레이션', W5 + ' 첫 카드')
cut(8, 's2', C, '7.4~9.2', 16.85, title() + picC(thr=T0, show_thr=False, press=CI, hand_at=(120 + 10 * 66 + 24, cy(comp(22, T0)) - 4)) + [tag('페이더를 대신 잡는 손', 180, 470, 'green', 380)] + [sub('페이더를 대신 잡아 주는', '==손==이에요')],
    '앞 컷에서 이어짐',
    '재생 선이 끝에 닿아 사라지고 손은 마지막 막대 위에 멈춘다. 후렴 여섯이 모두 눌려 꼭대기가 고르다. 딱지 「페이더를 대신 잡는 손」(초록)',
    '나레이션', W5 + ' 첫 카드(페이더를 대신 잡아 주는 손이다)')

# s3 19.45~27.24 — C
cut(9, 's3', C, '0.0~2.7', 19.45, title() + picC(thr=T0, door_on=True, hand_at=(660, cy(25) - 10)) + [sub('==스레숄드==는', '==문턱==이라는 뜻이에요')],
    '스레숄드는 문턱이라는 뜻이에요. 이 문턱을 넘는 소리부터 누르고, 그 아래 소리는 그대로 둬요.',
    '눌렸던 막대가 처음 높이로 돌아오고 손은 막대 위로 들려 기다린다(0.3초). 21 dB 높이에 빨간 점선이 왼쪽 → 오른쪽으로 그어진다(0.6초, 컷 8에서 눌린 막대 꼭대기가 고르던 높이 바로 아래). 점선 왼쪽 끝에 문 그림(문틀과 문턱)이 서는데, 문턱이 점선과 같은 높이다. 딱지 「스레숄드 = 문턱」(빨강)',
    '나레이션', W5 + ' 「선이 꺾이는 곳부터 누른다」(스레숄드를 넘는 소리부터 누른다). 「문턱」은 영어 낱말 뜻(레슨 밖, 확인 필요)')
cut(10, 's3', C, '2.7~5.2', 22.15, title() + picC(thr=T0, yellow=CI, door_on=True, hand_at=(660, cy(25) - 10)) + [tag('넘은 만큼', 820 - 214, 600 - 58, 'yel')] + [sub('이 문턱을 ==넘는 소리==부터', '눌러요')],
    '앞 컷에서 이어짐',
    '후렴 막대 여섯의 <b>점선 위로 넘은 부분만</b> 노랗게 칠해진다(왼쪽부터 0.15초 간격). 딱지 「넘은 만큼」(노랑). 손은 멈춰 있다',
    '나레이션', W5 + ' 「선이 꺾이는 곳부터 누른다」')
cut(11, 's3', C, '5.2~7.8', 24.65, title() + picC(thr=T0, press=CI, door_on=True, hand_at=(660, cy(comp(25, T0)) - 4)) + [tag('그 아래는 그대로', 130, 760, 'green', 320)] + [sub('문턱 아래 소리는', '==그대로== 둬요')],
    '앞 컷에서 이어짐',
    '손이 내려와 노란 부분만 누른다(0.5초, 막대마다 문턱 위 넘친 만큼의 1/4만 남는다. 4:1은 다음 장면에서 풀이한다). 첫 절 다섯 위에 딱지 「그 아래는 그대로」(초록). 첫 절 막대는 움직이지 않는다',
    '나레이션', W5 + ' 「선이 꺾이는 곳부터 누른다」(그 아래 소리는 손대지 않는다)')

# s4 27.24~35.73 — C → D → C
cut(12, 's4', D, '0.0~2.9', 27.24, title() + picD('over') + [tag('레이시오 = 누르는 세기', 60, 1180, 'green', 400)] + [sub('==레이시오==는', '얼마나 세게 누를지 정하는 ==비율==')],
    '레이시오는 얼마나 세게 누를지 정하는 비율이에요. 사 대 일이면 사 데시벨 넘친 소리가 일 데시벨만 넘쳐요.',
    '<b>넘어가기(0.0~0.6, 창)</b>: s3 끝의 눌림이 풀린 뒤(막대가 원래 높이), 가장 큰 막대(후렴 넷째, 25 dB)의 꼭대기 둘레가 노란 점선 테두리로 둘리고 그 자리가 판 크기로 커진다. 문턱 점선과 문 그림이 같이 커진다. 문턱 위로 넘친 부분이 1 dB 칸 넷(노랑, 「1 dB」~「4 dB」)으로 쌓인다(0.15초 간격). 1.4 먹색 판 「4 : 1」이 톡. 딱지 「레이시오 = 누르는 세기」',
    '효과음 휙(0.0, 창)', W5 + ' 「얼마나 세게 누를까」(레이시오: 넘친 만큼을 얼마나 줄일지)')
cut(13, 's4', D, '2.9~5.6', 30.14, title() + picD('over') + [sub('==4:1==이면', '4 dB 넘친 소리가')],
    '앞 컷에서 이어짐',
    '「문턱을 넘친 4 dB」 딱지(노랑)가 칸 넷 옆에 붙는다. 노란 테두리가 칸 넷을 한 번에 둘렀다가 걷힌다. 손은 아직 없다(나레이션 「사 데시벨 넘친 소리가」와 맞춘다)',
    '나레이션', W5 + ' 「얼마나 세게 누를까」(4:1이면 4 dB 넘친 소리가 1 dB만 넘친다)')
cut(14, 's4', D, '5.6~8.5', 32.84, title() + picD('press') + [sub('==1 dB==만', '넘치게 눌러요')],
    '앞 컷에서 이어짐',
    '<b>원인과 결과 둘</b>: 손이 위에서 내려와 칸 넷을 누른다(0.6초). 위 세 칸이 납작하게 접혀 회색 점선 칸으로 남고, 맨 아래 한 칸만 노랗게 남는다. 딱지 「1 dB만 넘쳐요」(초록). 8.0~8.5 창이 줄어 그림 C로 돌아가고, 후렴 여섯이 모두 4:1로 눌린 모습이 된다(다음 컷의 첫 모습)',
    '나레이션', W5 + ' 「얼마나 세게 누를까」')

# s5 35.73~42.29 — C(GR 미터)
grs = {i: gr(v, T0) for i, v in enumerate(SONG)}
cut(15, 's5', C, '0.0~2.2', 35.73, title() + picC(narrow=True, thr=T0, show_gr=True, gr_val=0, door_on=True, door_tag=False) + [tag('GR = Gain Reduction · 줄인 양', 100, 470, '', 520)] + [sub('==GR==, 게인 리덕션 미터는', '지금 누르는 양을 보여 줘요')],
    '지알, 게인 리덕션 미터는 컴프레서가 지금 몇 데시벨을 누르고 있는지 보여 줘요.',
    '막대 열하나가 왼쪽으로 좁혀 모이고(0.4초, 간격 66 → 56px) 비는 오른쪽에서 <b>GR 미터</b>가 솟는다(위가 0, 아래로 갈수록 많이 누름, 눈금 0 · 4 · 8). 막대는 다시 원래 높이(아직 안 누른 모습). 용어 딱지 「GR = Gain Reduction · 줄인 양」',
    '나레이션(효과음 없음)', W5 + ' 「지금 얼마나 누르나: GR」(GR: 컴프레서가 지금 줄이고 있는 양)')
cut(16, 's5', C, '2.2~4.4', 37.93, title() + picC(narrow=True, thr=T0, play=3, show_gr=True, gr_val=0, door_on=True, door_tag=False) + [tag('0: 안 눌러요', 300, 760, 'green', 240)] + [sub('지금 ==몇 dB==를', '누르고 있는지')],
    '앞 컷에서 이어짐',
    '<b>움직이는 것 둘</b>: 재생 선이 첫 절을 지난다. 첫 절은 문턱 아래라 GR 미터가 0에 머문다. 딱지 「0: 안 눌러요」(초록)',
    '나레이션', W5 + ' 「지금 얼마나 누르나: GR」, ' + ADV + ' 「이제 모두 함께」(노래가 커질 때마다 GR이 움직인다)')
cut(17, 's5', C, '4.4~6.56', 40.13, title() + picC(narrow=True, thr=T0, press=(5, 6, 7, 8), play=8, show_gr=True, gr_val=grs[8], door_on=True, door_tag=False) + [tag('눌린 3 dB', 600, 470, 'yel')] + [sub('눌린 만큼이', '==GR== 눈금이 돼요')],
    '앞 컷에서 이어짐',
    '재생 선이 후렴으로 들어가면 막대마다 문턱 위가 눌리고, <b>눌려 빠진 노란 조각이 GR 미터로 날아가 그만큼 미터가 아래로 내려온다</b>(0.75 → 2.25 → 1.5 → 3 dB, 막대마다 0.4초). 가장 큰 막대에서 3 dB(딱지 「눌린 3 dB」). 재생 선은 가장 큰 막대에서 멈추고, 미터도 3에 멈춘다',
    '나레이션', W5 + ' 「지금 얼마나 누르나: GR」. 3 dB는 4:1 계산(4 dB 넘침 − 1 dB 남음)')

# s6 42.29~50.43 — C → B → E
cut(18, 's6', B, '0.0~2.4', 42.29, title() + picB(hl='게인', gain_ok=True) + [sub('주일에는 ==게인==을', '먼저 맞추고')],
    '주일에는 게인을 먼저 맞추고, 보컬 채널의 컴프를 켜서 레이시오를 이 대 일에서 사 대 일 사이에 두세요.',
    '<b>넘어가기(0.0~0.6)</b>: 창이 줄어 채널 한 줄(B)로 돌아온다(컷 6의 거꾸로). 1.0 「게인」 칸에 노란 테두리와 딱지 「✓ 먼저」(04편에서 다룬 순서. 게인 칸 안은 그리지 않는다). 1.8 노란 점선 테두리가 컴프 칸으로 옮겨 간다',
    '나레이션(효과음 없음)', W5 + ' 「현장에서는」(컴프레서보다 게인을 먼저 맞춘다)')
cut(19, 's6', Ep, '2.4~5.0', 44.69, title() + picE(on=True, num=1) + [sub('보컬 채널의 ==컴프==를', '켜고')],
    '앞 컷에서 이어짐',
    '<b>넘어가기(0.0~0.6, 창)</b>: 컴프 칸이 판 크기로 커져 그림 E가 된다: 위는 노래 크기 막대(C와 같은 막대를 작게)와 오른쪽 GR 미터(4~5 칸 초록, 8~10 칸 빨강이 이제 보인다), 아래는 먹색 조작부(컴프 스위치, 레이시오 · 스레숄드 · 메이크업 가로 슬라이더). 문턱 점선은 맨 위(28 dB, 넘는 소리 없음). 1.2 스위치가 켜짐으로 미끄러지고 초록이 된다. 번호 1이 레이시오 줄 왼쪽에 톡',
    '효과음 딸깍(3.6, 켜기. 창 넘어가기에는 효과음을 넣지 않는다)', W5 + ' 「보고 듣기」(처리 켜짐 스위치), 「현장에서는」')
cut(20, 's6', Ep, '5.0~8.14', 47.29, title() + picE(on=True, ratio=4, num=1, finger=(ratio_pos(4), 1000)) + [tag('아직 안 눌러요', 300, 470, '', 280)] + [sub('==레이시오==는', '==2:1~4:1== 사이에 두세요')],
    '앞 컷에서 이어짐',
    '<b>움직이는 것 하나</b>: 손이 레이시오 손잡이를 1:1에서 오른쪽으로 민다(0.8초). 홈 위의 초록 칸 「2:1~4:1」 안, 4:1에서 멈추고 숫자 칸이 「4:1」. 문턱이 맨 위라 막대는 그대로이고 GR은 0. 딱지 「아직 안 눌러요」(2.0)',
    '나레이션', W5 + ' 「얼마나 세게 누를까」(라이브 보컬은 2:1~4:1에서 시작한다), ' + ADV + ' 「이제 모두 함께」(스레숄드를 0 쪽으로 올리면 GR이 거의 안 움직인다)')

# s7 50.43~60.68 — E
cut(21, 's7', Ep, '0.0~2.5', 50.43, title() + picE(on=True, ratio=4, num=2, play=BIG) + [sub('그다음 ==후렴==처럼', '큰 소리에서')],
    '그다음 후렴처럼 큰 소리에서 지알이 사에서 오 데시벨쯤 움직이게 스레숄드를 내리세요. 팔 데시벨을 넘으면 눌린 티가 나기 쉬워요.',
    '번호 1이 회색으로 물러나고 번호 2가 스레숄드 줄 왼쪽에 크게 톡. 노란 재생 선이 후렴으로 들어가 가장 큰 막대 위에 선다(그 소리가 이어지는 동안). GR은 0',
    '나레이션', W5 + ' 「현장에서는」(큰 소리에서 GR이 몇 dB만 움직이게 스레숄드를 잡는다)')
cut(22, 's7', Ep, '2.5~4.9', 52.93, title() + picE(on=True, ratio=4, thr=21, num=2, play=BIG, gr_val=gr(25, 21), finger=(thr_pos(21), 1086)) + [sub('==GR==이 4~5 dB쯤 움직이게', '==스레숄드==를 내리세요')],
    '앞 컷에서 이어짐',
    '<b>원인과 결과 둘</b>: 손이 스레숄드 손잡이를 왼쪽으로 천천히 민다. 손잡이와 막대 칸의 빨간 문턱 점선이 같은 값으로 움직여 점선이 내려오고, 가장 큰 막대의 문턱 위가 눌리며 GR 미터가 0 → 3으로 내려온다',
    '나레이션', W5 + ' 「현장에서는」')
cut(23, 's7', Ep, '4.9~6.9', 55.33, title() + picE(on=True, ratio=4, thr=T1, num=2, play=BIG, gr_val=gr(25, T1), finger=(thr_pos(T1), 1086)) + [tag('4~5 dB 출발점', 300, 470, 'green', 280)] + [sub('==GR==이 4~5 dB쯤 움직이게', '==스레숄드==를 내리세요')],
    '앞 컷에서 이어짐',
    'GR이 4.5에 닿아 미터의 초록 칸(4~5) 안에 든다. 손이 멈춘다. 딱지 「4~5 dB 출발점」(초록)',
    '효과음 딩(5.2, 초록 칸)', W5 + ' 「지금 얼마나 누르나: GR」(큰 소리에서 4~5 dB가 출발점). GR 4.5 = 6 dB 넘침 × 3/4(4:1 계산)')
cut(24, 's7', Ep, '6.9~8.7', 57.33, title(True) + picE(on=True, ratio=4, thr=T_OVER, num=2, play=BIG, gr_val=gr(25, T_OVER), gr_red=True, finger=(thr_pos(T_OVER), 1086)) + [tag('눌린 티', 300, 470, 'red', 170)] + [sub('==8 dB==를 넘으면', '눌린 티가 나기 쉬워요')],
    '앞 컷에서 이어짐',
    '손이 더 밀면(0.5초) 문턱이 많이 내려가 가장 큰 막대가 납작해지고 GR이 8을 넘어 빨간 칸에 들어간다. 미터 막대가 빨강, 딱지 「눌린 티」(빨강), 제목 라벨 점 빨강',
    '나레이션', W5 + ' 「지금 얼마나 누르나: GR」(8 dB를 넘으면 눌린 티가 나기 쉽다)')
cut(25, 's7', Ep, '8.7~10.25', 59.13, title() + picE(on=True, ratio=4, thr=T1, num=2, play=BIG, gr_val=gr(25, T1), finger=(thr_pos(T1), 1086)) + [sub('==8 dB==를 넘으면', '눌린 티가 나기 쉬워요')],
    '앞 컷에서 이어짐',
    '손이 손잡이를 4.5 자리로 되돌린다(0.5초). GR이 초록 칸으로 돌아오고 미터가 노랑, 라벨 점 노랑. 손이 빠진다. 재생 선이 사라진다',
    '나레이션', W5 + ' 「현장에서는」')

# s8 60.68~67.42 — E
cut(26, 's8', Ep, '0.0~2.4', 60.68, title() + picE(on=True, ratio=4, thr=T1, num=3, peak_line=True, gr_val=gr(25, T1)) + [tag('누른 만큼 작아져요', 96, 620, 'yel', 340)] + [sub('누른 만큼', '전체가 ==작아지니까==')],
    '누른 만큼 전체가 작아지니까, 메이크업을 올려 껐을 때와 비슷한 크기로 맞추세요.',
    '번호 2가 회색, 번호 3이 메이크업 줄 왼쪽에 톡. 막대 칸 위에 먹색 점선 「껐을 때 가장 큰 소리」(25 dB)가 그어지고, 지금 가장 큰 막대가 그보다 낮다는 것이 보인다. 딱지 「누른 만큼 작아져요」(노랑)',
    '나레이션', W5 + ' 「지금 얼마나 누르나: GR」(누른 만큼 전체가 작아지므로 메이크업으로 다시 키운다)')
cut(27, 's8', Ep, '2.4~4.6', 63.08, title() + picE(on=True, ratio=4, thr=T1, makeup=MAKEUP, num=3, peak_line=True, gr_val=gr(25, T1), finger=(360 + MAKEUP / 10 * 420, 1172)) + [sub('==메이크업==을 올려', '크기를 맞추세요')],
    '앞 컷에서 이어짐',
    '<b>원인과 결과 둘</b>: 손이 메이크업 손잡이를 오른쪽으로 민다(0.6초, 숫자 칸 0 → +4.5). 막대 열하나가 <b>통째로</b> 같이 올라간다(첫 절도). GR 미터는 그대로 4.5(메이크업은 누르는 양을 바꾸지 않는다)',
    '효과음 딸깍(2.4, 메이크업 손잡이)', W5 + ' 「지금 얼마나 누르나: GR」, ' + ADV + ' 「마지막으로 메이크업」(꺼졌을 때와 비슷한 크기로 맞춘다)')
cut(28, 's8', Ep, '4.6~6.74', 65.28, title() + picE(on=True, ratio=4, thr=T1, makeup=MAKEUP, nums_all=True, peak_line=True, gr_val=gr(25, T1)) + [tag('껐을 때와 비슷해요', 96, 556, 'green', 320)] + [sub('==껐을 때==와 비슷한 크기로', '맞추세요')],
    '앞 컷에서 이어짐',
    '가장 큰 막대 꼭대기가 먹색 점선에 닿는다. 딱지 「껐을 때와 비슷해요」(초록). 5.4 번호 셋(1 레이시오, 2 스레숄드, 3 메이크업)이 한꺼번에 노랗게 켜져 한 장으로 남는다(할 일 정리)',
    '나레이션', ADV + ' 「마지막으로 메이크업」, ' + W5 + ' 「현장에서는」')

# s9 67.42~74.51 — E → A
after = [comp(v, T1) + MAKEUP for v in SONG]
cut(29, 's9', A, '0.0~2.4', 67.42, title() + picA(F_DOWN, levels=after, comp_on=True) + [sub('정리하면, ==컴프레서==는', '큰 소리만 눌러서')],
    '정리하면, 컴프레서는 문턱을 넘는 큰 소리만 눌러서 작았다 컸다 하는 차이를 줄여 줘요.',
    '<b>넘어가기(0.0~0.8)</b>: 창이 줄어 채널 한 줄을 거쳐(0.4초) 그림 A로 돌아온다(컷 5의 거꾸로, 채널이 다시 페이더 조각으로 접힌다). 페이더 조각 위에 「컴프 켜짐」 딱지. 페이더는 s1 끝 자리(−3) 그대로. 막대는 컴프를 지난 높이라 첫 절 다섯과 후렴 여섯이 <b>모두 띠 안에서 초록</b>',
    '효과음 휙(0.0)', W5 + ' 첫 카드, 「작은 소리와 큰 소리의 거리」')
cut(30, 's9', A, '2.4~4.8', 69.82, title() + picA(F_DOWN, levels=after, comp_on=True, gap=[E('ghost', 242, ay(25), 16, ay(12) - ay(25), '', 'border: 4px dashed #8a8a8a; border-radius: 4px'), arrow2(250, ay(after[BIG] + F_DOWN), ay(after[0] + F_DOWN))]) + [tag('차이가 줄었어요', 300, 470, 'green', 300)] + [sub('문턱을 넘는 ==큰 소리만== 눌러서', '작았다 컸다 하는 ==차이==를 줄여요')],
    '앞 컷에서 이어짐',
    '칸 왼쪽에 컷 2의 두 머리 화살표가 회색 점선(처음 차이)으로 다시 나오고, 그 위에 지금 차이를 잇는 먹색 화살표가 짧게 그려진다(0.5초). 딱지 「차이가 줄었어요」(초록)',
    '나레이션', W5 + ' 「작은 소리와 큰 소리의 거리」(컴프레서는 큰 소리만 눌러 이 차이를 줄인다)')
cut(31, 's9', A, '4.8~7.09', 72.22, title(check=True) + picA(F_DOWN, levels=after, comp_on=True, play=9) + [sub('작았다 컸다 하는', '==차이==를 줄여 줘요')],
    '앞 컷에서 이어짐',
    '재생 선이 한 번 막대를 훑는 동안(1.6초) 마이크 위 음표는 크기가 거의 같다. 5.2 제목 질문 끝에 노란 체크',
    '효과음 딩(5.2, 체크)', W5 + ' 「작은 소리와 큰 소리의 거리」')

# s10 74.51~78.31 — 끝 화면
cut(32, 's10', '끝 화면', '0.0~3.8', 74.51, [E('acct', 120, 780, 840, 300, '뮤트 좀 풀어주세요<small>unmute_please_</small>')] + [sub('궁금한 주제가 있으면', '==댓글==로 남겨 주세요')],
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
  <h1>14 노래가 작았다 컸다 하면요? (컴프레서 · GR 미터)</h1>
  <p>스토리보드 · 예상 길이 약 78초 · 컷 {len(cuts)}개 · 기획서 <code>script.md</code> · 작성 2026-12-13 · 생성기 <code>tools/gen.py</code></p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간</th><th>그림</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>
      <tr><td>1 문제</td><td>s1</td><td>0~10.3초</td><td>A</td><td>첫 절은 작게, 후렴은 힘껏. 페이더를 올리면 후렴이 띠 위로(귀를 때림), 내리면 첫 절이 띠 아래로(묻힘). 막대가 통째로 움직인다</td></tr>
      <tr><td>2 한 줄 답</td><td>s2</td><td>10.3~19.5초</td><td>A → B → C</td><td>채널마다 있는 컴프레서. 그 안으로 들어가면 손이 큰 소리만 누른다(페이더를 대신 잡는 손)</td></tr>
      <tr><td>3 스레숄드</td><td>s3</td><td>19.5~27.2초</td><td>C</td><td>문턱: 이 선을 넘는 소리부터 누르고 아래는 그대로</td></tr>
      <tr><td>4 레이시오</td><td>s4</td><td>27.2~35.7초</td><td>C → D → C</td><td>가장 큰 소리 하나를 키워 4:1: 넘친 네 칸이 한 칸으로</td></tr>
      <tr><td>5 GR</td><td>s5</td><td>35.7~42.3초</td><td>C</td><td>눌려 빠진 조각이 GR 미터 눈금이 된다</td></tr>
      <tr><td>6 할 일 ①</td><td>s6</td><td>42.3~50.4초</td><td>C → B → E</td><td>게인 먼저, 컴프 켜고 레이시오 2:1~4:1</td></tr>
      <tr><td>7 할 일 ②</td><td>s7</td><td>50.4~60.7초</td><td>E</td><td>큰 소리에서 GR 4~5 dB가 되게 스레숄드를 내린다(8 dB 넘으면 눌린 티)</td></tr>
      <tr><td>8 할 일 ③</td><td>s8</td><td>60.7~67.4초</td><td>E</td><td>메이크업으로 껐을 때와 비슷한 크기로. 번호 셋 한 장</td></tr>
      <tr><td>9 정리</td><td>s9</td><td>67.4~74.5초</td><td>E → A</td><td>처음 그림으로: 같은 페이더 자리에서 첫 절도 후렴도 띠 안</td></tr>
      <tr><td>10 끝 화면</td><td>s10</td><td>74.5~78.3초</td><td>끝 화면</td><td>계정 이름과 「궁금한 주제가 있으면 댓글로 남겨 주세요」</td></tr>
    </tbody>
  </table>
  <p>그림 다섯: <b>A 노래 크기와 페이더</b>(마이크 스탠드, 「노래 크기」 막대 열하나 = 시간 순서의 크기, 초록 점선 띠 = 알맞게 들리는 크기, 오른쪽 페이더 조각. 막대 색: 띠 안 초록, 띠 위 빨강, 띠 아래 회색) · <b>B 채널 한 줄</b>(A의 페이더 조각이 위로 자란 「보컬 채널」: 게인 · EQ · 컴프 · 페이더) · <b>C 컴프레서 안</b>(B의 컴프 칸으로 들어간 그림: 같은 막대를 페이더 앞 높이로 크게, 빨간 점선 = 스레숄드(문턱), 왼쪽 문 그림, 누르는 손, s5부터 오른쪽 GR 미터) · <b>D 레이시오 확대</b>(C의 가장 큰 막대 꼭대기만 크게: 넘친 1 dB 칸 넷 → 하나) · <b>E 컴프 조작부</b>(위는 C와 같은 막대와 GR 미터, 아래는 먹색 조작부: 컴프 스위치, 레이시오 · 스레숄드 · 메이크업 슬라이더와 번호 1·2·3). 막대 높이·띠·문턱은 그림값이고 4:1 계산(넘친 만큼의 1/4만 남는다)으로 맞췄다. 판 밖에는 제목·질문·자막만 있다.</p>
  <ul class="key">
    <li><i style="background: repeating-linear-gradient(135deg, #0a5a38 0 3px, #0a7548 3px 6px)"></i>빗금: 데드존. 비운다</li>
    <li><i style="background: #0a7548; border-right: 2px dashed #fff"></i>점선 오른쪽: 버튼 기둥. 글자와 뮤 얼굴을 두지 않는다</li>
    <li><i style="background: #fff; border: 1px solid #cecece; box-shadow: 0 3px 5px rgba(0,0,0,.3)"></i>흰 판: 그림자 1단</li>
    <li><i style="background: #fff; border: 2px solid #15171a; box-shadow: 0 2px 3px rgba(0,0,0,.3)"></i>부품(채널 칸, 조작부): 2단</li>
    <li><i style="background: #f5c9ad; border: 2px solid #7a4636"></i>손(누르는 손, 손가락): 3단. 자리만 그렸다</li>
    <li><i style="background: #14c476"></i>막대: 소리 크기(초록 = 알맞음·지나감)</li>
    <li><i style="background: #ffbe1a"></i>노랑: 문턱을 넘은 만큼, 눌린 양(GR)</li>
    <li><i style="border-top: 3px dashed #f0443c; background: none"></i>빨간 점선: 스레숄드(문턱)</li>
  </ul>
</header>'''

html = tpl.replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 14 컴프레서 · GR 미터</title>')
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
