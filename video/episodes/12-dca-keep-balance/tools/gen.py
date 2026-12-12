# 12편 스토리보드 생성기. 틀의 <style>은 그대로 두고 그림용 <style>을 덧붙인다.
import re, sys
ROOT = '/Users/yoochangyeon/repository/sound-system-lab'
tpl = open(f'{ROOT}/.claude/skills/video-storyboard/storyboard-template.html').read()

EXTRA = """<style>
/* 12편 그림용 덧붙임(틀의 <style>은 그대로다). 그림자 세 단(video/CLAUDE.md 「화면 규칙」)과 페이더·미터·홈·조종선을 그린다 */
.canvas .panel, .canvas .dark { box-shadow: 0 14px 30px rgba(3, 40, 24, 0.4); }
  .canvas .part { display: block; align-items: flex-start; padding: 6px; background: #fff; border: 3px solid #15171a; border-radius: 18px; font-size: 28px; line-height: 1.15; color: #15171a; box-shadow: 0 8px 16px rgba(21, 23, 26, 0.22); }
.canvas .part.dca { border-color: #15171a; background: #fff7df; }
.canvas .ico { display: flex; align-items: center; justify-content: center; padding: 2px; background: #fff; border: 3px solid #15171a; border-radius: 16px; font-size: 28px; font-weight: 800; color: #15171a; box-shadow: 0 8px 16px rgba(21, 23, 26, 0.22); }
.canvas .ico.on { outline: 6px solid #14c476; }
.canvas .gv { background: #dde1e6; border-radius: 14px; }
.canvas .gv.empty { background: none; border: 4px dashed #b9bdc4; }
.canvas .st { background: repeating-linear-gradient(90deg, #14c476 0 26px, transparent 26px 44px); border-radius: 8px; }
.canvas .st.v { background: repeating-linear-gradient(180deg, #14c476 0 26px, transparent 26px 44px); }
.canvas .trk { background: #e7e9ec; border-radius: 6px; }
.canvas .mtr { background: #14c476; border-radius: 6px; }
.canvas .mtr.red { background: #f0443c; }
.canvas .groove { background: #cfd3d8; border-radius: 6px; }
.canvas .cap { background: #15171a; border-radius: 8px; border-top: 6px solid #555b64; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .cap.y { background: #ffbe1a; border-top-color: #c98f00; }
.canvas .ghost { border: 4px dashed #8a8a8a; border-radius: 8px; }
.canvas .gtick { border-top: 6px dashed #ffbe1a; }
.canvas .ctl { border-top: 6px dashed #ffbe1a; }
.canvas .ctl.v { border-top: none; border-left: 6px dashed #ffbe1a; }
.canvas .pulse { background: #ffbe1a; border-radius: 50%; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .chip { display: flex; align-items: center; justify-content: center; background: #ffbe1a; color: #15171a; border-radius: 10px; font-size: 28px; font-weight: 800; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .chip.ink { background: #15171a; color: #fff; }
.canvas .chip.red { background: #f0443c; color: #fff; }
.canvas .read { display: flex; align-items: center; justify-content: center; background: #15171a; color: #ffbe1a; border-radius: 10px; font-size: 30px; font-weight: 800; }
.canvas .hand { display: flex; align-items: center; justify-content: center; background: #ffe2c2; border: 3px solid #15171a; border-radius: 50%; color: #15171a; font-size: 24px; font-weight: 700; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .tag { display: flex; align-items: center; justify-content: center; padding: 4px 14px; background: #15171a; color: #fff; border-radius: 30px; font-size: 30px; font-weight: 700; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); white-space: nowrap; }
.canvas .tag.red { background: #f0443c; }
.canvas .tag.green { background: #0a7548; }
.canvas .num { display: flex; align-items: center; justify-content: center; background: #15171a; color: #ffbe1a; border-radius: 50%; font-size: 50px; font-weight: 800; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .ring7 { border: 8px solid #ffbe1a; border-radius: 24px; }
.canvas .ringc { border: 6px solid #15171a; border-radius: 50%; opacity: 0.5; }
.canvas .acct { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; font-size: 64px; font-weight: 800; line-height: 1.3; color: #fff; }
.canvas .acct small { font-size: 44px; font-weight: 600; color: #cfeadd; }
.canvas svg { overflow: visible; }
</style>
"""

def ydb(db):  # 페이더·미터 눈금: 0 dB = y 650, 1 dB = 10px
    return 650 - 10 * db

INSTR = [('킥', 0), ('스네어', -3), ('탐', -6), ('베이스', -2), ('기타1', -5), ('기타2', -8)]
XS = [48 + i * 106 for i in range(6)]
EXTRA = EXTRA.replace('</style>', """/* 고침 1: 그림 넷(무대와 방송실, 콘솔, 높낮이 모양, 소리 길) */
.canvas .zone { background: #eef0f2; border-radius: 26px; }
.canvas .zone.booth { background: #f4f5f7; border: 4px dashed #c9ced6; }
.canvas .zlabel { font-size: 30px; font-weight: 800; color: #555b64; }
.canvas .snd { display: flex; align-items: center; justify-content: center; color: #15171a; font-weight: 800; line-height: 1; }
.canvas .snd.ghost2 { color: #b9bdc4; }
.canvas .bubble { display: flex; align-items: center; justify-content: center; background: #fff; border: 4px solid #15171a; border-radius: 40px; font-size: 40px; font-weight: 800; color: #15171a; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .bubble.dash { border-style: dashed; border-color: #8a8a8a; color: #8a8a8a; box-shadow: none; }
.canvas .mlabel { display: flex; align-items: center; justify-content: center; font-size: 30px; font-weight: 800; color: #15171a; }
.canvas .via { display: flex; align-items: center; justify-content: center; background: #f0443c; color: #fff; border-radius: 50%; font-size: 34px; font-weight: 800; }
</style>""")

VX, DX = 700, 836  # 콘솔 그림의 마이크 칸, DCA 칸
W = 96
XSW = [48 + i * 128 for i in range(7)]  # DCA가 나오기 전: 일곱 칸이 판을 넓게 쓴다(폭 112)
WW = 112

def E(cls, x, y, w, h, txt='', style=''):
    return f'<div class="{cls}" style="left: {x}px; top: {y}px; width: {w}px; height: {h}px{";" + style if style else ""}">{txt}</div>'

PANEL = E('panel', 30, 390, 1020, 900, '', 'padding: 0')

# ── 그림 B: 콘솔 ──────────────────────────────────────────────
def strip(x, name, knob, meter, *, chip=False, red=False, target=None, minus=None, icon_on=False, w=W):
    o = (w - 96) // 2  # 넓은 칸이면 안쪽 부품을 가운데로
    out = [E('ico' + (' on' if icon_on else ''), x, 410, w, 80, name)]
    out.append(E('part', x, 508, w, 532))
    if chip:
        out.append(E('chip', x + 8, 516, w - 16, 44, 'DCA 1'))
    out.append(E('groove', x + o + 24, 590, 12, 400))
    out.append(E('trk', x + o + 62, 590, 22, 400))
    if meter is not None:
        my = ydb(meter)
        out.append(E('mtr' + (' red' if red else ''), x + o + 62, my, 22, 990 - my))
        out.append(E('gtick', x + o + 54, my - 3, 38, 0))
    if target is not None:
        out.append(E('ghost', x + o + 58, ydb(target) - 4, 30, 8))
    out.append(E('cap', x + o + 6, ydb(knob) - 14, 48, 28))
    if minus:
        out.append(E('chip', x + o + 50, 996, 44, 40, minus, 'font-size: 28px'))
    out.append(E('gv', x + w // 2 - 12, 1040, 24, 62))
    if meter is not None:
        th = max(4, round(18 * (meter + 30) / 30))
        out.append(E('st v', x + w // 2 - th // 2, 1040, th, 62))
    return out

def console(*, wide=False, levels=None, knobs=None, voice=None, dca=None, chips=False, red=(), targets=False, minus=False,
            voice_on=False, ctl=False, pulses=(), bus=22):
    levels = levels or [d for _, d in INSTR]
    knobs = knobs or [d for _, d in INSTR]
    xs, vx, w = (XSW[:6], XSW[6], WW) if wide else (XS, VX, W)
    out = [PANEL]
    for i, (name, d) in enumerate(INSTR):
        out += strip(xs[i], name, knobs[i], levels[i], chip=chips, red=(i in red), w=w,
                     target=(d - 8 if targets else None), minus=('−8' if minus else None))
    vk, vm = voice if voice else (-30, None)
    out += strip(vx, '마이크', vk, vm, icon_on=voice_on, w=w)
    bx = 950 if wide else 870
    out.append(E('gv', 60, 1100, bx - 60, 28))
    out.append(E('gv', bx - 28, 1100, 28, 52))
    out.append(E('st', 66, 1114 - bus // 2, bx - 72, bus))
    out.append(E('part', bx - 190 + (0 if wide else 80), 1150, 190, 128, '메인<br>스피커', 'display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 800'))
    if dca is not None:
        out.append(E('part dca', DX, 508, 110, 532))
        out.append(E('read', DX + 6, 516, 98, 44, 'DCA 1', 'color: #fff'))
        out.append(E('groove', DX + 49, 590, 12, 400))
        out.append(E('cap y', DX + 25, ydb(dca) - 14, 60, 28))
        out.append(E('read', DX + 6, 996, 98, 40, ('0 dB' if dca == 0 else f'−{-dca} dB')))
    if ctl:
        out.append(E('ctl', 70, 500, DX + 20 - 70, 0))
        out.append(E('ctl v', DX + 52, 500, 0, 10))
    for (px, py) in pulses:
        out.append(E('pulse', px, py, 22, 22))
    return out

def shape(levels, color='#ffbe1a', dashed=True, xs=None, yf=None):
    xs = xs or [x + 73 for x in XS]
    yf = yf or ydb
    pts = ' '.join(f'{xs[i]},{yf(levels[i])}' for i in range(6))
    dash = ' stroke-dasharray="14 10"' if dashed else ''
    return f'<svg style="left: 0; top: 0; width: 1080px; height: 1920px" viewBox="0 0 1080 1920"><polyline points="{pts}" fill="none" stroke="{color}" stroke-width="8"{dash}/></svg>'

# ── 그림 A: 무대와 방송실 ──────────────────────────────────────
def stage(*, talk=False, preview=False, result=False, mini_dca=None, ring_console=False):
    """talk: 말이 시작됐다. preview: 바라는 모습(점선). result: DCA를 내린 뒤의 모습."""
    out = [PANEL, E('zone', 50, 410, 980, 450), E('zlabel', 74, 420, 120, 40, '무대')]
    out.append(E('part', 60, 470, 120, 170, '메인<br>스피커', 'display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 800'))
    out.append(E('part', 830, 470, 120, 170, '메인<br>스피커', 'display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 800'))
    out.append(E('ico on', 220, 690, 190, 140, '드럼'))
    out.append(E('ico on', 430, 690, 120, 140, '베이스'))
    out.append(E('ico on', 570, 690, 120, 140, '기타'))
    out.append(E('ico' + (' on' if talk else ''), 720, 670, 90, 170, '마이크', 'font-size: 28px'))
    # 스피커에서 나오는 소리: 음표 = 반주, 말풍선 = 목소리
    big = not (result)
    for (x, y) in [(200, 470), (250, 560), (680, 470), (740, 560)]:
        out.append(E('snd', x, y, 80, 80, '♪', f'font-size: {84 if big else 46}px'))
    if preview:
        for (x, y) in [(330, 600), (560, 600)]:
            out.append(E('snd ghost2', x, y, 60, 60, '♪', 'font-size: 46px'))
    if talk:
        out.append(E('bubble' + (' dash' if preview else ''), 370, 470, 300, 100, '말'))
    if result:
        out.append(E('bubble', 360, 460, 320, 120, '말', 'font-size: 54px'))
    # 무대 → 방송실 → 스피커 길
    out.append(E('gv', 496, 840, 28, 110))
    out.append(E('st v', 500, 846, 20, 98))
    out.append(E('zone booth', 50, 890, 980, 380))
    out.append(E('zlabel', 74, 900, 160, 40, '방송실'))
    out.append(E('part', 420, 950, 480, 290, '', 'padding: 0'))
    for i in range(7):
        x = 446 + i * 54
        lv = (INSTR[i][1] if i < 6 else (0 if talk or result else -30))
        out.append(E('groove', x + 10, 980, 8, 220))
        out.append(E('cap', x, 1090 - lv * 4 - 8, 28, 16))
    if mini_dca is not None:
        out.append(E('groove', 446 + 7 * 54 + 10, 980, 8, 220))
        out.append(E('cap y', 446 + 7 * 54, 1090 - mini_dca * 4 - 8, 28, 16))
    out.append(E('gv', 900, 1080, 44, 28))
    out.append(E('gv', 916, 640, 28, 468))
    out.append(E('st v', 920, 646, 20, 456))
    if ring_console:
        out.append(E('ring7', 406, 936, 508, 318))
    return out

# ── 그림 C: 높낮이 모양(여섯 미터만 크게) ───────────────────────
CX = [80 + i * 124 for i in range(6)]
def ybig(db):  # 0 dB = y 560, 1 dB = 25px
    return 560 - 25 * db
def meters(levels, *, dca=-8, ghost0=False, overlay=False, rings=False, pulses=False):
    out = [PANEL]
    for i, (name, d) in enumerate(INSTR):
        x = CX[i]
        out.append(E('chip', x - 4, 410, 92, 44, 'DCA 1'))
        out.append(E('trk', x + 14, 480, 56, 620))
        y = ybig(levels[i])
        out.append(E('mtr', x + 14, y, 56, 1100 - y))
        out.append(E('gtick', x, y - 4, 84, 0))
        out.append(E('mlabel', x - 10, 1104, 104, 44, name))
    if ghost0:
        out.append(shape([d for _, d in INSTR], '#8a8a8a', True, [x + 42 for x in CX], ybig))
    if overlay:
        out.append(shape(levels, '#ffbe1a', False, [x + 42 for x in CX], ybig))
    # 오른쪽: 같은 DCA 칸을 좁게 남긴다(손잡이와 표시만)
    out.append(E('part dca', 836, 410, 110, 700))
    out.append(E('read', 842, 418, 98, 44, 'DCA 1', 'color: #fff'))
    out.append(E('groove', 885, 490, 12, 500))
    out.append(E('cap y', 861, 560 - dca * 25 - 14, 60, 28))
    out.append(E('read', 842, 1052, 98, 44, ('0 dB' if dca == 0 else f'−{-dca} dB')))
    if pulses:
        out.append(E('ctl', 70, 466, 790, 0))
        for i in range(6):
            out.append(E('pulse', CX[i] + 30, 455, 22, 22))
    return out

# ── 그림 D: 소리가 가는 길 ────────────────────────────────────
def flow(*, dca=0, hl_route=False, pulses=False, levels=None, ring_dca=False):
    levels = levels or [d for _, d in INSTR]
    out = [PANEL]
    out.append(E('ctl', 70, 452, DX + 20 - 70, 0))
    out.append(E('ctl v', DX + 52, 452, 0, 18))
    for i, (name, d) in enumerate(INSTR + [('마이크', 0)]):
        x = XS[i] if i < 6 else VX
        lv = levels[i] if i < 6 else 0
        out.append(E('part', x, 470, W, 130, name, 'text-align: center; font-weight: 800'))
        if i < 6:
            out.append(E('chip', x + 8, 512, W - 16, 36, 'DCA 1', 'font-size: 26px'))
        out.append(E('trk', x + 12, 560, 72, 18))
        out.append(E('mtr', x + 12, 560, round(72 * (lv + 30) / 30), 18))
        out.append(E('gv', x + W // 2 - 16, 600, 32, 380))
        th = max(6, round(26 * (lv + 30) / 30))
        out.append(E('st v' + ('' if not hl_route else ''), x + W // 2 - th // 2, 606, th, 368))
    out.append(E('part dca', DX, 470, 110, 130, '', 'padding: 0'))
    out.append(E('read', DX + 6, 478, 98, 40, 'DCA 1', 'color: #fff'))
    out.append(E('cap y', DX + 25, 526, 60, 26))
    out.append(E('read', DX + 6, 562, 98, 30, ('0 dB' if dca == 0 else f'−{-dca} dB'), 'font-size: 26px'))
    out.append(E('gv empty', DX + 39, 600, 32, 200))
    out.append(E('via', DX + 31, 810, 48, 48, '✕'))
    out.append(E('gv', 60, 980, 760 + 54, 34))
    out.append(E('st', 66, 986, 748, 22))
    out.append(E('gv', 786, 1014, 28, 80))
    out.append(E('st v', 790, 1014, 20, 80))
    out.append(E('part', 660, 1094, 280, 180, '메인 스피커', 'display: flex; align-items: center; justify-content: center; font-size: 36px; font-weight: 800'))
    if hl_route:
        out.append(E('ring7', 40, 590, 915, 694))
    if ring_dca:
        out.append(E('ring7', DX - 10, 460, 130, 420))
    if pulses:
        for i in range(6):
            out.append(E('pulse', XS[i] + 40, 441, 22, 22))
    return out

T_LABEL = 'DCA · 반주 한 번에 줄이기'
def title(problem=False, check=False):
    q = '반주만 <mark>한 번에</mark> 줄이려면요?' + (' <mark>✓</mark>' if check else '')
    return [f'<div class="t-label{" problem" if problem else ""}">{T_LABEL}</div>', f'<div class="t-q">{q}</div>']

def sub(a, b):
    f = lambda s: re.sub(r'==(.+?)==', r'<mark>\1</mark>', s)
    return f'<div class="sub"><span>{f(a)}</span><span>{f(b)}</span></div>'

def tag(t, row=0, w=None, kind=''):
    w = w or (len(t) * 30 + 40)
    return E('tag' + (' ' + kind if kind else ''), 54, 1156 if row == 0 else 1224, w, 60, t)

L0 = [d for _, d in INSTR]
L8 = [d - 8 for d in L0]
W2 = [d - 2 for d in L0]
DCA_PULSES = [(XS[i] + 40, 489) for i in range(6)]

cuts = []
def cut(no, scene, pic, rng, total, els, narr, move, sound, src):
    cuts.append((no, scene, pic, rng, total, els, narr, move, sound, src))

LES = '<code>src/content/lessons/w6/01-groups-reverb.mdx</code>'
A, B, C, D = 'A 무대와 방송실', 'B 콘솔', 'C 높낮이 모양', 'D 소리가 가는 길'

# s1 문제 0~6.7 — 그림 A
cut(1, 's1', A, '0.0~2.4', 0.0, title() + stage() + [sub('노래가 끝나고', '==말==이 시작되면')],
    '노래가 끝나고 말이 시작되면, 반주는 끄지 않고 잔잔하게 깔아 둬야 할 때가 있어요.',
    '0.0 질문과 그림 A(위 무대: 드럼·베이스·기타·마이크 스탠드와 양쪽 메인 스피커 / 아래 방송실: 작은 콘솔)가 이미 있다(썸네일). <b>신호</b>: 무대에서 방송실로, 방송실에서 오른쪽 메인 스피커로 회색 홈 속 초록 알갱이가 흐른다. <b>부품</b>: 악기 셋의 초록 테두리가 박자에 맞춰 깜빡이고, 두 스피커 앞에서 큰 음표(반주)가 둥실 떠오른다. 콘솔의 작은 손잡이 여섯은 올라가 있고 마이크 손잡이는 바닥',
    '효과음 톡(0.0). 배경음악 시작', LES + ' 첫 카드(반주를 잔잔하게 깔아 달라는 상황)')
cut(2, 's1', A, '2.4~4.6', 2.4, title() + stage(talk=True) + [tag('말 시작')] + [sub('노래가 끝나고', '==말==이 시작되면')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 마이크 스탠드에 초록 테두리가 켜지고(말 시작), 방송실 콘솔의 마이크 손잡이가 바닥에서 올라간다(0.5초). 스피커 사이에 말풍선 「말」이 톡 나오는데, 큰 음표들이 그 둘레를 그대로 덮고 있다. 딱지 「말 시작」',
    '나레이션', LES + ' 첫 카드')
cut(3, 's1', A, '4.6~6.7', 4.6, title() + stage(talk=True, preview=True, ring_console=True) + [tag('끄지 말고 잔잔하게', w=340)] + [sub('반주는 끄지 않고', '==잔잔하게== 깔아 둬요')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 바라는 모습이 점선으로 겹쳐 보인다: 음표가 작은 회색 점선 음표로 줄고(꺼지지 않는다) 말풍선이 앞으로 나온다. 2.0에 노란 테두리가 방송실의 작은 콘솔로 내려가 앉는다(다음 장면에서 그리로 다가간다는 예고). 딱지 「끄지 말고 잔잔하게」',
    '나레이션', LES + ' 첫 카드, 「고르기」(계속 들려야 하면 DCA)')

# s2 손은 둘 6.7~13.3 — A에서 B로 다가간다
k2 = list(L0); k2[0] -= 8; k2[3] -= 8
cut(4, 's2', B, '0.0~2.2', 6.7, title(True) + console(wide=True, voice=(0, 0), voice_on=True, targets=True, bus=26) + [tag('반주 6채널'), E('ring7', 38, 400, 760, 100)] + [sub('드럼·베이스·기타', '반주 채널이 ==여섯 개==')],
    '그런데 드럼, 베이스, 기타까지 반주 채널은 여섯 개인데, 손은 두 개뿐이에요.',
    '<b>넘어가기(0.0~0.6)</b>: 노란 테두리가 앉아 있던 방송실 콘솔이 그 자리에서 커져 판을 채운다. 작은 손잡이 일곱이 채널 칸 일곱(폭 112, 판 폭을 다 쓴다)이 되고, 무대는 위로 밀려 흐려지며 빠진다. 무대의 악기 그림은 칸 위 이름표(킥·스네어·탐·베이스·기타1·기타2·마이크)로 내려앉는다. 점선 눈금(가고 싶은 높이)은 A의 점선 음표에서 이어진다. 0.6 제목 라벨 점이 빨강. <b>부품</b>: 이름표 여섯이 왼쪽부터 차례로 통 튄다(칸마다 0.15초). 노란 테두리가 이름표 줄을 감싼다. 딱지 「반주 6채널」',
    '효과음 휙(0.0, 다가가기)', LES + ' 첫 카드(드럼·베이스·기타 여섯 채널)')
hx = lambda i: XSW[i] + 48
cut(5, 's2', B, '2.2~4.4', 8.9, title(True) + console(wide=True, levels=k2, knobs=k2, voice=(0, 0), voice_on=True, targets=True, bus=24) + [E('hand', hx(0), ydb(k2[0]) - 32, 64, 64, '손'), E('hand', hx(3), ydb(k2[3]) - 32, 64, 64, '손'), tag('손은 두 개')] + [sub('그런데 손은', '==두 개==뿐이에요')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 손 둘이 아래에서 올라와 킥과 베이스의 손잡이를 잡는다(눌림, 그림자 짧아짐). 두 손잡이가 점선 눈금까지 내려가고(0.6초), 두 칸의 미터와 아래 홈의 알갱이가 같이 준다. 두 칸의 점선 눈금에 노란 체크',
    '효과음 딸깍(2.2, 손이 손잡이를 잡는다)', LES + ' 첫 카드(손은 두 개뿐이다)')
cut(6, 's2', B, '4.4~6.6', 11.1, title(True) + console(wide=True, levels=k2, knobs=k2, voice=(0, 0), voice_on=True, targets=True, red=(1, 2, 4, 5), bus=24) + [E('hand', hx(0), ydb(k2[0]) - 32, 64, 64, '손'), E('hand', hx(3), ydb(k2[3]) - 32, 64, 64, '손'), tag('넷은 그대로', kind='red'), tag('손이 모자라요', 1)] + [sub('그런데 손은', '==두 개==뿐이에요')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 나머지 넷(스네어, 탐, 기타1, 기타2)의 미터가 빨갛게 깜빡이고 점선 눈금은 빈 채로 남는다. 손 둘은 손잡이를 쥔 채 좌우로 조금 떨린다(더 잡을 손이 없다). 딱지 「넷은 그대로」(빨강), 「손이 모자라요」',
    '나레이션', LES + ' 첫 카드')

# s3 DCA 13.3~22.0 — B
cut(7, 's3', B, '0.0~2.8', 13.3, title() + console(voice=(0, 0), voice_on=True, dca=0, bus=26) + [E('ring7', DX - 10, 400, 130, 650), tag('DCA')] + [sub('이럴 때 쓰는 것이', '==DCA==예요')],
    '이럴 때 쓰는 것이 디씨에이예요. 디씨에이는 묶어 둔 채널들의 페이더를 한 손으로 같이 움직이는 페이더예요.',
    '<b>부품</b>: 손 둘이 빠지고 두 손잡이가 처음 자리로 돌아간다(점선 눈금은 걷힌다). 채널 칸 일곱이 왼쪽으로 좁혀 모이고(폭 112 → 96, 0.4초), 비는 오른쪽 자리에서 <b>DCA 칸</b>이 솟아오른다(0.3초, 그림자가 생긴다). 노란 손잡이가 0 dB, 아래 표시 「0 dB」. 노란 테두리가 DCA 칸에 앉는다. 딱지 「DCA」',
    '나레이션', LES + ' 「DCA: 페이더만 같이 움직인다」')
cut(8, 's3', B, '2.8~5.6', 16.1, title() + console(voice=(0, 0), voice_on=True, dca=0, chips=True, ctl=True, bus=26) + [tag('반주 6채널을 묶음', w=420), tag('목소리는 안 묶음', 1, 380)] + [sub('==묶어 둔== 채널들의', '페이더를 한 손으로')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: DCA 칸 위에서 노란 점선(조종선)이 왼쪽으로 그려 나가며(0.8초) 악기 칸마다 내려앉고, 닿는 칸마다 「DCA 1」 노란 딱지가 톡 붙는다(기타2 → 킥 차례). 마이크 칸 위는 지나가기만 하고 딱지가 붙지 않는다. 딱지 「반주 6채널을 묶음」, 「목소리는 안 묶음」',
    '효과음 톡(3.0, 첫 「DCA 1」 딱지)', LES + ' 용어 「DCA」(묶인 채널의 페이더를 한 손으로 같이 움직이는 페이더)')
cut(9, 's3', B, '5.6~8.7', 19.1, title() + console(levels=W2, voice=(0, 0), voice_on=True, dca=-2, chips=True, ctl=True, pulses=DCA_PULSES, bus=24) + [E('hand', DX + 60, ydb(-2) - 32, 64, 64, '손'), tag('한 손으로 같이')] + [sub('한 손으로 ==같이==', '움직이는 페이더')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 손 하나가 DCA 손잡이를 잡아 조금 내렸다 올린다(2 dB만큼, 두 번). 그때마다 노란 점 여섯이 조종선을 따라 악기 칸으로 달려가고, 여섯 미터가 한꺼번에 조금 내려갔다 올라온다. 마이크 칸 미터는 그대로다. 딱지 「한 손으로 같이」',
    '나레이션', LES + ' 용어 「DCA」')

# s4 −8 dB, 균형 그대로 22.0~33.4 — B → C
cut(10, 's4', B, '0.0~2.9', 22.0, title() + console(levels=L8, voice=(0, 0), voice_on=True, dca=-8, chips=True, ctl=True, pulses=DCA_PULSES, bus=20) + [E('hand', DX + 60, ydb(-8) - 32, 64, 64, '손'), E('ghost', DX + 25, ydb(0) - 14, 60, 28), tag('DCA를 −8 dB', w=330)] + [sub('==DCA==를', '==−8 dB== 내리면')],
    '디씨에이를 팔 데시벨 내리면, 묶인 채널이 모두 팔 데시벨씩 내려가요. 그래서 채널 사이의 균형은 그대로예요.',
    '<b>부품</b>: 손이 DCA 손잡이를 잡고(눌림) 0 dB에서 −8 dB 자리까지 내린다(80px, 0.8초, 0.8초에 시작). 아래 표시 「0 dB」 → 「−8 dB」. 내려가는 동안 노란 점 여섯이 조종선을 흐르고, 여섯 미터와 아래 홈의 알갱이가 같은 시각에 같이 준다. 채널 손잡이 여섯은 제자리다(「확인할 것」 2번). 마이크 칸은 그대로',
    '효과음 딸깍(0.8, DCA 손잡이)', LES + ' 「DCA: 페이더만 같이 움직인다」(DCA를 −8 dB로 내리면)')
cut(11, 's4', B, '2.9~5.8', 24.9, title() + console(levels=L8, voice=(0, 0), voice_on=True, dca=-8, chips=True, ctl=True, minus=True, bus=20) + [E('', XS[i] + 88, ydb(L0[i]), 6, 80, '', 'background: #ffbe1a; border-radius: 3px') for i in range(6)] + [tag('모두 −8 dB씩', w=330)] + [sub('묶인 채널이 ==모두==', '8 dB씩 내려가요')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 여섯 미터 아래에 「−8」 노란 딱지가 한꺼번에 톡 붙는다. 미터 오른쪽에 처음 높이(채널 손잡이 높이)에서 지금 꼭대기까지 노란 화살표가 같은 길이로 그어진다(여섯 개 모두 80px). 딱지 「모두 −8 dB씩」',
    '나레이션', LES + ' 「DCA: 페이더만 같이 움직인다」(묶인 채널이 모두 8 dB씩 내려가고)')
cut(12, 's4', C, '5.8~8.7', 27.8, title() + meters(L8, ghost0=True, overlay=True) + [tag('모양 그대로 = 균형 그대로', w=520, kind='green')] + [sub('채널 사이의 ==균형==은', '그대로예요')],
    '앞 컷에서 이어짐',
    '<b>넘어가기(0.0~0.5)</b>: B의 여섯 미터가 그 자리에서 위아래로 길어지고 굵어지며 판을 채운다(눈금 1 dB = 10px → 25px). 채널 손잡이·홈·마이크 칸·버스·스피커는 흐려져 빠지고, 「DCA 1」 딱지는 미터 위에, DCA 칸은 오른쪽에 좁게 그대로 남는다. <b>부품</b>: 처음 여섯 꼭대기를 잇는 회색 점선(높낮이 모양)이 켜진다. 그것을 본뜬 노란 선이 200px 아래로 미끄러져 내려와 지금 꼭대기에 꼭 맞게 포개진다(0.8초). 포개지는 순간 노란 선이 한 번 빛난다. 딱지 「모양 그대로 = 균형 그대로」',
    '나레이션', LES + ' 「DCA: 페이더만 같이 움직인다」(채널 사이 균형은 그대로다)')
cut(13, 's4', C, '8.7~11.4', 30.7, title() + meters(L8, overlay=True, pulses=True) + [tag('들어 보세요: 0 → −8 dB', w=470), tag('반주를 본떠 만든 화음', 1, 470)] + [sub('0 dB → ==−8 dB==', '끄지 않고 잔잔하게')],
    '(시험음, 나레이션 없음)',
    '<b>부품</b>: DCA 손잡이와 여섯 미터가 0 dB 높이로 올라와 있다가 시험음과 함께 시작한다. 1.2초 동안 큰 미터 여섯이 화음에 맞춰 뛴다. 1.2초에 DCA 손잡이가 −8 dB로 툭 내려가고(표시도 같이), 같은 프레임에 노란 점이 조종선을 달리고 여섯 미터가 모양 그대로 200px 내려앉아 계속 뛴다(꺼지지 않는다). 딱지 「들어 보세요: 0 → −8 dB」, 「반주를 본떠 만든 화음」',
    '<b>시험음</b>(나레이션 끝 0.2초 뒤, 2.4초: 화음 1.2초 → 같은 화음 −8 dB 1.2초). 배경음악 끔. 효과음 없음', LES + ' 「DCA」(−8 dB). 화음은 레슨 밖의 소리 설계 값이다(화면·말에 내지 않는다)')

# s5 소리가 지나가지 않는다 33.4~42.6 — D
cut(14, 's5', D, '0.0~3.0', 33.4, title() + flow(ring_dca=True) + [tag('소리는 안 지나가요', w=340)] + [sub('DCA에는 ==소리==가', '지나가지 않아요')],
    '디씨에이에는 소리가 지나가지 않아요. 소리는 채널마다 따로 메인 스피커로 가고, 디씨에이는 그 크기만 조절해요.',
    '<b>넘어가기(0.0~0.8)</b>: C의 큰 미터가 줄어 채널 칸 속으로 돌아가고(0.3초), 이어서 채널 칸이 위로 접혀 작은 상자(이름·「DCA 1」 딱지·작은 미터)가 되며 아래 홈이 길게 늘어나 그림 D가 된다. 조종선과 DCA 칸은 같은 자리·같은 색으로 남는다. DCA는 0 dB로 돌아와 있다. <b>부품</b>: 노란 테두리가 DCA 상자에 앉는다. DCA 상자 아래에 빈 점선 홈이 그려지고 끝에 빨간 ✕. 옆 칸들의 긴 홈에는 굵은 알갱이가 흐르고 있어 나란히 견줘진다. 딱지 「소리는 안 지나가요」',
    '나레이션. 배경음악 다시 켬', LES + ' 「DCA: 페이더만 같이 움직인다」(DCA에는 소리가 지나가지 않는다)')
cut(15, 's5', D, '3.0~6.0', 36.4, title() + flow(hl_route=True) + [tag('채널마다 메인으로', w=330)] + [sub('소리는 ==채널마다==', '메인 스피커로 가요')],
    '앞 컷에서 이어짐',
    '<b>신호</b>: 노란 테두리가 긴 홈 일곱과 메인 버스, 메인 스피커로 넓어진다. 칸마다 알갱이가 왼쪽부터 차례로 밝게 빛나며 홈 → 메인 버스 → 메인 스피커 길이 한 번씩 켜지고(칸마다 0.3초) 스피커가 통 울린다. DCA 아래 빈 홈은 켜지지 않는다. 딱지 「채널마다 메인으로」',
    '나레이션', LES + ' 비교 카드(소리는 각자 메인으로 간다)')
cut(16, 's5', D, '6.0~9.2', 39.4, title() + flow(dca=-2, pulses=True, levels=W2) + [E('ring7', 50, 426, 910, 52), tag('DCA는 크기만', w=330)] + [sub('DCA는 그 ==크기==만', '조절해요')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 노란 테두리가 조종선으로 옮겨 간다. DCA 손잡이가 혼자 조금 내려갔다 올라오고(2 dB, 두 번), 그때 조종선에는 노란 점만 흐르고 초록 알갱이는 흐르지 않는다. 노란 점이 닿은 상자의 작은 미터와 그 아래 홈의 알갱이 굵기만 같이 바뀐다. 딱지 「DCA는 크기만」',
    '나레이션', LES + ' 「그룹」 카드의 출처 주석(VCA(DCA)는 소리가 지나가지 않고 묶인 채널의 크기만 조절한다)')

# s6 할 일 42.6~51.3 — B → A
cut(17, 's6', B, '0.0~2.9', 42.6, title() + console(dca=0, chips=True, ctl=True, bus=26) + [E('num', XS[2] + 21, 468, 54, 54, '1'), E('ring7', 38, 508, 646, 60), tag('미리 묶어 두기', w=340)] + [sub('반주 채널을 미리', '==DCA 하나==에 묶어 두세요')],
    '그러니 반주 채널을 미리 디씨에이 하나에 묶어 두세요. 말이 시작되면 그 디씨에이 페이더 하나만 내리면 돼요.',
    '<b>돌아오기(0.0~0.5)</b>: D의 상자들이 아래로 펼쳐져 다시 채널 칸이 되고 긴 홈은 짧아져 버스·스피커가 제자리로 온다(그림 B). 노래하는 때로 돌아가 마이크 손잡이는 바닥, DCA는 0 dB. <b>부품</b>: 여섯 칸의 「DCA 1」 딱지가 왼쪽부터 차례로 반짝이며 조종선이 한 번 다시 그려지고, 그 줄 위에 큰 번호 1이 톡 찍힌다. 딱지 「미리 묶어 두기」',
    '나레이션', LES + ' 「DCA」, 「고르기」(기도 중 반주처럼 계속 들려야 하면 DCA)')
cut(18, 's6', B, '2.9~5.8', 45.5, title() + console(levels=L8, voice=(0, 0), voice_on=True, dca=-8, chips=True, ctl=True, pulses=DCA_PULSES, bus=22) + [E('num', XS[2] + 21, 468, 54, 54, '1'), E('num', DX + 25, 820, 60, 60, '2'), E('hand', DX + 60, ydb(-8) - 32, 64, 64, '손'), tag('말 시작'), tag('DCA 하나만 내리기', 1, 420)] + [sub('말이 시작되면', '==DCA 페이더 하나==만')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 마이크 이름표에 초록 테두리가 켜지고 마이크 손잡이가 0 dB로 올라간다(딱지 「말 시작」). 이어서 DCA 손잡이 아래에 큰 번호 2가 톡 찍히고 손이 DCA 손잡이를 −8 dB까지 내린다(0.8초). 노란 점이 조종선을 흐르고 여섯 미터와 알갱이가 같이 준다. 딱지 「DCA 하나만 내리기」',
    '효과음 딸깍(3.2, DCA 손잡이)', LES + ' 「DCA: 페이더만 같이 움직인다」')
cut(19, 's6', A, '5.8~8.7', 48.4, title() + stage(talk=True, result=True, mini_dca=-8) + [tag('목소리는 그대로', w=340, kind='green'), tag('반주만 잔잔하게', 1, 340)] + [sub('목소리는 그대로', '반주만 ==잔잔하게==')],
    '앞 컷에서 이어짐',
    '<b>넘어가기(0.0~0.6)</b>: 판 전체가 작아지며 방송실의 콘솔 자리로 들어가고(컷 4의 거꾸로), 무대가 위에서 내려온다(그림 A). 작은 콘솔에는 노란 DCA 손잡이가 하나 늘어 −8 dB 자리에 있고, 채널 손잡이는 제자리다. <b>부품</b>: 두 스피커 앞의 음표가 작아진 채 계속 떠오르고(꺼지지 않는다), 말풍선 「말」이 크게 앞으로 나온다. 컷 3의 점선 모습이 이제 진짜가 된다. 6.0에 마이크 스탠드의 초록 테두리가 한 번 차오른다. 딱지 「목소리는 그대로」(초록), 「반주만 잔잔하게」',
    '효과음 딩(6.0, 초록 불)', LES + ' 「고르기」(계속 들려야 하면 DCA)')

# s7 정리 51.3~58.4 — B
cut(20, 's7', B, '0.0~3.5', 51.3, title() + console(levels=L8, voice=(0, 0), voice_on=True, dca=-8, chips=True, ctl=True, bus=22) + [E('num', XS[2] + 21, 468, 54, 54, '1'), E('num', DX + 25, 820, 60, 60, '2'), shape(L0, '#8a8a8a'), shape(L8, '#ffbe1a', False), tag('① 묶고 ② 하나만 내리기', w=440)] + [sub('반주만 한 번에 줄일 땐', '==DCA 하나==를 내리세요')],
    '반주만 한 번에 줄일 때는 디씨에이 하나를 내리세요. 반주끼리의 균형은 그대로 남아요.',
    '<b>다가가기(0.0~0.5)</b>: 컷 4와 같이 방송실 콘솔로 다가가 그림 B가 된다(DCA는 −8 dB 그대로). <b>부품</b>: 번호 1(묶기)과 2(DCA 하나 내리기)가 차례로 한 번씩 통 튄다. C에서 본 회색 점선 모양과 노란 모양이 B의 미터 위에 작게 다시 켜진다. 딱지 「① 묶고 ② 하나만 내리기」',
    '나레이션(효과음 없음)', LES + ' 「DCA」, 「고르기」')
cut(21, 's7', B, '3.5~7.1', 54.8, title(check=True) + console(levels=L8, voice=(0, 0), voice_on=True, dca=-8, chips=True, ctl=True, bus=22) + [E('num', XS[2] + 21, 468, 54, 54, '1'), E('num', DX + 25, 820, 60, 60, '2'), shape(L8, '#ffbe1a', False), tag('균형 그대로', w=300, kind='green')] + [sub('반주끼리의 ==균형==은', '그대로 남아요')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 노란 모양 선을 따라 빛이 왼쪽에서 오른쪽으로 한 번 훑는다(여섯 꼭대기를 차례로). 3.8에 제목 질문 끝에 노란 체크가 붙는다. 딱지 「균형 그대로」(초록)',
    '효과음 딩(3.8, 체크)', LES + ' 「DCA: 페이더만 같이 움직인다」(균형은 그대로다)')

# s8 끝 화면 + 댓글 한 줄 58.4~62.1
cut(22, 's8', '끝 화면', '0.0~3.7', 58.4, [E('acct', 120, 780, 840, 300, '뮤트 좀 풀어주세요<small>unmute_please_</small>')] + [sub('궁금한 주제가 있으면', '==댓글==로 남겨 주세요')],
    '궁금한 주제가 있으면 댓글로 남겨 주세요.',
    '0.0 제목과 콘솔 그림이 걷히고(판이 아래로 접혀 사라진다, 0.3초) 가운데에 계정 이름 「뮤트 좀 풀어주세요 / unmute_please_」가 떠오른다. 0.4 자막이 들어온다. 「뮤」는 넣지 않는다(끝 화면의 뮤는 선택, 기본은 계정 이름 중심). <b>사이트 주소는 넣지 않는다</b>',
    '효과음 톡(0.4, 자막 등장). 배경음악이 마지막 0.5초에 줄어든다', '없음')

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

HEAD = '''<header class="doc">
  <h1>12 반주만 한 번에 줄이려면요? (DCA)</h1>
  <p>스토리보드 · 예상 길이 약 62초 · 컷 22개 · 기획서 <code>script.md</code> · 작성 2026-12-12 · 고침 1 2026-12-12(그림 넷으로 넘어갔다 돌아온다. 기획서 「고침 1」)</p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간</th><th>그림</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>
      <tr><td>1 문제</td><td>s1~s2</td><td>0~13.3초</td><td>A → B</td><td>무대와 방송실: 말이 시작되면 반주를 잔잔하게 줄여야 한다. 콘솔로 다가가: 반주 채널 여섯에 손은 둘</td></tr>
      <tr><td>2 한 줄 답</td><td>s3</td><td>13.3~22.0초</td><td>B</td><td>채널 칸이 좁혀 모이고 DCA 칸이 솟는다. 조종선이 여섯 칸을 묶는다</td></tr>
      <tr><td>3 균형 그대로</td><td>s4</td><td>22.0~33.4초</td><td>B → C</td><td>DCA −8 dB → 모두 8 dB씩. 미터만 크게 키워 높낮이 모양이 그대로 내려앉는 것을 보이고, 0 → −8 dB를 들려준다</td></tr>
      <tr><td>4 소리는 안 지나간다</td><td>s5</td><td>33.4~42.6초</td><td>D</td><td>소리 길만 크게: 소리는 채널마다 메인으로 가고 DCA로는 조종(노란 점)만 간다</td></tr>
      <tr><td>5 할 일</td><td>s6</td><td>42.6~51.3초</td><td>B → A</td><td>1 미리 묶어 두고 2 말이 시작되면 DCA 하나만 내린다. 무대로 물러나 목소리는 그대로, 반주만 잔잔하게</td></tr>
      <tr><td>6 정리</td><td>s7</td><td>51.3~58.4초</td><td>B</td><td>처음 질문에 답한다: DCA 하나를 내리면 반주끼리 균형이 그대로 남는다</td></tr>
      <tr><td>7 끝 화면</td><td>s8</td><td>58.4~62.1초</td><td>끝 화면</td><td>계정 이름과 「궁금한 주제가 있으면 댓글로 남겨 주세요」</td></tr>
    </tbody>
  </table>
  <p>그림 넷: <b>A 무대와 방송실</b>(위 무대의 악기·마이크 스탠드·메인 스피커 둘, 아래 방송실의 작은 콘솔. 음표 = 반주 소리, 말풍선 = 목소리) · <b>B 콘솔</b>(A의 작은 콘솔로 다가간 그림. 흰 칸 = 채널: 회색 홈과 먹색 손잡이 = 채널 페이더, 초록 막대 = 메인으로 내보내는 크기. 칸 아래 홈 속 초록 알갱이 = 흐르는 소리, 굵기 = 크기. 노란 칸 = DCA, 노란 점선 = 조종선, 노란 점 = 조종이 가는 순간) · <b>C 높낮이 모양</b>(B의 여섯 미터만 크게 키운 그림. 회색 점선 = 처음 꼭대기 모양, 노란 선 = 지금 꼭대기 모양 = 균형) · <b>D 소리가 가는 길</b>(B의 채널 칸을 작은 상자로 접고 소리 길을 길게 늘인 그림. DCA 아래 빈 점선 홈과 ✕ = 소리가 지나가지 않는다). 넘어갈 때는 늘 같은 자리·같은 색의 부품(콘솔, 미터, DCA 칸, 조종선)이 커지거나 접히며 이어진다. 판 밖에는 제목·질문·자막만 있다.</p>
  <ul class="key">
    <li><i style="background: repeating-linear-gradient(135deg, #0a5a38 0 3px, #0a7548 3px 6px)"></i>빗금: 데드존. 비운다</li>
    <li><i style="background: #0a7548; border-right: 2px dashed #fff"></i>점선 오른쪽: 버튼 기둥. 글자와 뮤 얼굴을 두지 않는다</li>
    <li><i style="background: #fff; border: 1px solid #cecece; box-shadow: 0 3px 5px rgba(0,0,0,.3)"></i>흰 판: 바탕에서 뜨게 그림자 1단</li>
    <li><i style="background: #fff; border: 2px solid #15171a; box-shadow: 0 2px 3px rgba(0,0,0,.3)"></i>테두리 + 그림자: 부품(채널 칸, 악기 그림, 스피커) 2단</li>
    <li><i style="background: #15171a; box-shadow: 0 2px 3px rgba(0,0,0,.4)"></i>손잡이·딱지·번호·손: 3단</li>
    <li><i style="background: repeating-linear-gradient(90deg, #14c476 0 5px, #dde1e6 5px 8px)"></i>초록 알갱이: 흐르는 소리</li>
    <li><i style="background: repeating-linear-gradient(90deg, #ffbe1a 0 5px, #fff 5px 8px)"></i>노란 점선: DCA 조종선</li>
    <li><i style="background: #ffbe1a"></i>노란 글자: 핵심 단어</li>
  </ul>
</header>'''

html = tpl.replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 12 DCA 반주 한 번에 줄이기</title>')
html = html.replace('</style>\n</head>', '</style>\n' + EXTRA + '</head>')
html = re.sub(r'<header class="doc">.*?</header>', lambda m: HEAD, html, flags=re.S)
html = re.sub(r'<main>.*?</main>', lambda m: '<main>\n' + '\n'.join(section(c) for c in cuts) + '\n</main>', html, flags=re.S)
out = sys.argv[1] if len(sys.argv) > 1 else f'{ROOT}/video/episodes/12-dca-keep-balance/storyboard.html'
open(out, 'w').write(html)
print(len(cuts), 'cuts')
