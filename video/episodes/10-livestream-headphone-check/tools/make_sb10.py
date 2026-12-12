#!/usr/bin/env python3
"""10편 스토리보드 생성기. 틀의 <head>(첫 <style>)를 그대로 쓰고 컷만 만든다."""
import math, re, sys, pathlib

ROOT = pathlib.Path('/Users/yoochangyeon/repository/sound-system-lab')
TPL = (ROOT / '.claude/skills/video-storyboard/storyboard-template.html').read_text()
OUT = ROOT / 'video/episodes/10-livestream-headphone-check/storyboard.html'  # 고침 1(2026-12-12): 그림 넷(A 전체, B 예배당, C 믹서와 송출 길, D 방송실)

G, INK, GREY, RED, YEL = '#14c476', '#15171a', '#8a8f97', '#f0443c', '#ffbe1a'

EXTRA_CSS = """<style>
/* 10편 부품 그림. 틀의 <style>은 그대로 두고 이 편에서 쓰는 부품만 더했다.
   그림자는 video/CLAUDE.md 「화면 규칙」의 세 단(판, 부품, 손으로 움직이는 것) 그대로다. */
.canvas .panel, .canvas .tile { box-shadow: 0 14px 30px rgba(3, 40, 24, 0.4); }
.canvas .tile { border-radius: 30px; padding: 0; }
.canvas .part { display: flex; align-items: center; justify-content: center; text-align: center; background: #fff; border: 3px solid #15171a; border-radius: 24px; color: #15171a; font-size: 30px; font-weight: 800; line-height: 1.15; box-shadow: 0 8px 16px rgba(21, 23, 26, 0.22); }
.canvas .wall { border: 8px solid #c3c8cf; border-radius: 28px; }
.canvas .gut { background: #dde1e6; border-radius: 12px; }
.canvas .flowh { border-radius: 10px; background: repeating-linear-gradient(90deg, #14c476 0 26px, transparent 26px 44px); }
.canvas .flowv { border-radius: 10px; background: repeating-linear-gradient(180deg, #14c476 0 26px, transparent 26px 44px); }
.canvas .meter { background: #f1f2f4; border: 2px solid #d5d8dd; border-radius: 10px; }
.canvas .seg { border-radius: 4px; }
.canvas .lbl { color: #15171a; font-size: 28px; font-weight: 700; line-height: 1.2; text-align: center; }
.canvas .lbl.w { color: #fff; }
.canvas .arc { border-right: 11px solid; border-radius: 50%; }
.canvas .arc.d { border-right-style: dashed; }
.canvas .slot { background: #555b64; border-radius: 7px; }
.canvas .cap { background: #f1f2f4; border-radius: 8px; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .tag { display: flex; align-items: center; justify-content: center; background: #15171a; color: #fff; border-radius: 24px; font-size: 30px; font-weight: 700; white-space: nowrap; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .tag.red { background: #f0443c; }
.canvas .tag.grn { background: #0a7548; }
.canvas .ptr { border: 7px solid #ffbe1a; border-radius: 22px; }
.canvas .hand { display: flex; align-items: center; justify-content: center; background: #ffe2c2; border: 3px solid #15171a; border-radius: 50%; color: #15171a; font-size: 26px; font-weight: 700; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .hand.press { box-shadow: 0 2px 4px rgba(21, 23, 26, 0.35); }
.canvas .qm { display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #ffbe1a; color: #15171a; font-size: 56px; font-weight: 900; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .ghost { border: 4px dashed #8a8f97; border-radius: 16px; }
.canvas .cmp { border-top: 4px dashed #15171a; }
.canvas .zone { border: 6px dashed #ffbe1a; border-radius: 26px; }
</style>"""


def box(cls, x, y, w, h, inner='', style=''):
    return f'<div class="{cls}" style="left: {x}px; top: {y}px; width: {w}px; height: {h}px; {style}">{inner}</div>'


def groove(x, y, w, h, flow=0):
    """홈과 흐르는 알갱이. flow = 알갱이 굵기(0이면 비었다)."""
    s = box('gut', x, y, w, h)
    if flow:
        if w > h:
            s += box('flowh', x + 4, y + (h - flow) / 2, w - 8, flow)
        else:
            s += box('flowv', x + (w - flow) / 2, y + 4, flow, h - 8)
    return s


def arcs(x0, y0, x1, y1, color, n=3, size=84, stop=1.0, cls='arc'):
    ang = math.degrees(math.atan2(y1 - y0, x1 - x0))
    out = ''
    for i in range(n):
        f = (0.25 + 0.6 * i / max(1, n - 1)) * stop
        cx, cy = x0 + (x1 - x0) * f, y0 + (y1 - y0) * f
        out += box(cls, cx - size * 0.35, cy - size / 2, size * 0.7, size, '',
                   f'border-color: {color}; transform: rotate({ang:.0f}deg)')
    return out


def meter(x, y, w, h, segs, rim=None):
    """세로 크기 막대. segs = [(높이, 색)] 아래부터 쌓는다."""
    s = box('meter', x, y, w, h, '', f'border-color: {rim}; border-width: 5px' if rim else '')
    yy = y + h - 6
    for hh, c in segs:
        if hh <= 0:
            continue
        yy -= hh
        s += box('seg', x + 7, yy, w - 14, hh, '', f'background: {c}')
    return s


def scene(st):
    """흰 판 위 그림 하나. st = 이 컷의 상태."""
    o = []
    o.append('<div class="panel" style="left: 30px; top: 390px; width: 1020px; height: 900px; padding: 0"></div>')
    # 현장(방) 벽
    o.append(box('wall', 50, 410, 690, 860))
    o.append(box('lbl', 448, 426, 120, 36, '현장', 'color: #555b64; text-align: left'))
    # 무대
    o.append(box('', 60, 600, 330, 12, '', 'background: #c3c8cf; border-radius: 6px'))
    o.append(box('part', 70, 450, 160, 150, '드럼'))
    o.append(box('part', 250, 470, 120, 130, '기타<br>앰프'))
    o.append(box('part', 590, 430, 130, 190, '메인<br>스피커'))
    # 홈: 무대 → 믹서, 믹서 → 메인 스피커, 믹서 → 송출(벽 밖 휴대폰)
    f = st.get('flow', {})
    o.append(groove(138, 612, 24, 448, f.get('drum', 0)))
    o.append(groove(298, 612, 24, 448, f.get('amp', 0)))
    o.append(groove(400, 520, 24, 540, f.get('spk', 0)))
    o.append(groove(400, 508, 190, 24, f.get('spk', 0)))
    o.append(groove(430, 1200, 442, 24, f.get('out', 0)))
    o.append(groove(848, 1120, 24, 104, f.get('out2', f.get('out', 0))))
    if st.get('hp'):
        o.append(groove(648, 1070, 24, 130, f.get('hp', 0)))
    if st.get('out_hi'):
        o.append(box('ptr', 740, 1186, 150, 52, '', 'border-radius: 14px; border-width: 5px'))
    # 믹서
    o.append(box('tile', 70, 1060, 360, 190, '', 'background: #15171a'))
    o.append(box('lbl w', 70, 1206, 360, 36, '방송실 믹서'))
    if st.get('faders'):
        for gx, name, pos in ((120, '드럼', st['faders'][0]), (280, '기타', st['faders'][1])):
            o.append(box('slot', gx, 1090, 12, 104))
            o.append(box('cap', gx - 24, 1090 + 80 - pos * 80, 60, 24))
            o.append(box('lbl w', gx + 44, 1124, 70, 36, name, 'text-align: left'))
    # 듣는 사람
    o.append(box('part', 470, 700, 100, 100, '', 'border-radius: 50%'))
    o.append(box('part', 560, 735, 22, 34, '', 'border-radius: 11px; box-shadow: none'))
    o.append(box('lbl', 430, 810, 180, 36, '앉은 사람'))
    o.append(meter(612, 640, 50, 200, st.get('room', [])))
    # 휴대폰(벽 밖, 온라인)
    o.append(box('lbl', 766, 590, 190, 72, '온라인으로<br>보는 사람'))
    o.append(box('part', 780, 760, 160, 360, '', 'border-radius: 30px; align-items: flex-start; padding-top: 12px; font-size: 28px'))
    o.append(box('lbl', 796, 786, 128, 34, '온라인'))
    o.append(meter(838, 840, 44, 220, st.get('phone', []), st.get('phone_rim')))
    # 방송실 자리(헤드폰 / 방송실 스피커)
    if st.get('booth') == 'speaker':
        o.append(box('part', 604, 950, 116, 120, '방송실<br>스피커', 'font-size: 28px'))
    if st.get('hp'):
        o.append(box('part', 604, 950, 116, 120, '헤드폰', 'font-size: 28px; border-radius: 60px 60px 24px 24px'))
        o.append(meter(552, 940, 40, 140, st.get('hpbar', [])))
    if st.get('send'):
        d, g2 = st['send']
        o.append(box('tile', 450, 1110, 180, 160, '', 'background: #15171a'))
        o.append(box('lbl w', 450, 1116, 180, 34, '송출 믹스'))
        for yy, name, pos in ((1170, '드럼', d), (1224, '기타', g2)):
            o.append(box('lbl w', 458, yy - 8, 60, 34, name, 'text-align: left'))
            o.append(box('slot', 522, yy + 4, 92, 10))
            o.append(box('cap', 516 + pos * 76, yy - 8, 26, 34))
    for a in st.get('arcs', []):
        o.append(a)
    for e in st.get('extra', []):
        o.append(e)
    if st.get('ptr'):
        x, y, w, h = st['ptr']
        o.append(box('ptr', x, y, w, h))
    return ''.join(o)


def zone(x, y, w, h):
    """다음 컷에서 커질 자리(노란 점선). 전체 그림의 어느 부분인지 이어 준다."""
    return box('zone', x, y, w, h)


def line(x0, y0, x1, y1, color=GREY, w=6, dash=True):
    """두 점을 잇는 선(반사가 꺾이는 길)."""
    ln = math.hypot(x1 - x0, y1 - y0)
    ang = math.degrees(math.atan2(y1 - y0, x1 - x0))
    st = 'dashed' if dash else 'solid'
    return box('', x0, y0 - w / 2, ln, w, '', f'border-top: {w}px {st} {color}; transform-origin: 0 50%; transform: rotate({ang:.1f}deg)')


def bounce(x, y):
    return box('', x - 16, y - 16, 32, 32, '', 'background: #ffbe1a; border-radius: 50%; border: 4px solid #15171a')


def picB(st):
    """그림 B: 예배당 공간만 크게(단면). 귀에 오는 세 갈래."""
    o = ['<div class="panel" style="left: 30px; top: 390px; width: 1020px; height: 900px; padding: 0"></div>']
    o.append(box('wall', 50, 420, 970, 760))
    o.append(box('lbl', 580, 444, 120, 36, '천장', 'color: #555b64'))
    o.append(box('lbl', 900, 1040, 60, 36, '벽', 'color: #555b64'))
    o.append(box('', 58, 1080, 300, 92, '', 'background: #e4e7eb; border-radius: 8px'))
    o.append(box('lbl', 70, 1124, 120, 36, '무대', 'color: #555b64; text-align: left'))
    o.append(box('part', 80, 920, 160, 160, '드럼', 'font-size: 40px'))
    o.append(box('part', 254, 950, 96, 130, '기타<br>앰프'))
    o.append(box('', 468, 428, 6, 44, '', 'background: #8a8f97'))
    o.append(box('part', 400, 470, 140, 220, '메인<br>스피커', 'font-size: 34px'))
    o.append(box('part', 660, 800, 120, 120, '', 'border-radius: 50%'))
    o.append(box('part', 646, 842, 28, 42, '', 'border-radius: 14px; box-shadow: none'))
    o.append(box('part', 650, 930, 140, 150, '', 'border-radius: 40px 40px 16px 16px'))
    o.append(box('lbl', 630, 1094, 180, 36, '앉은 사람'))
    o.append(box('lbl', 770, 448, 186, 36, '귀에 오는 소리'))
    o.append(meter(840, 492, 64, 240, st.get('ear', [])))
    for a in st.get('arcs', []):
        o.append(a)
    for e in st.get('extra', []):
        o.append(e)
    if st.get('ptr'):
        o.append(box('ptr', *st['ptr']))
    return ''.join(o)


B_SPK = arcs(540, 640, 650, 850, G, n=3, size=80)
B_RAW = arcs(240, 990, 640, 880, INK, n=4, size=90) + arcs(350, 1010, 640, 900, INK, n=2, size=70)
B_REFL = (line(540, 500, 700, 434) + line(700, 434, 735, 800) + line(540, 640, 1012, 980) + line(1012, 980, 785, 880)
          + arcs(700, 440, 735, 790, GREY, n=2, size=70, cls='arc d') + arcs(1000, 975, 790, 885, GREY, n=2, size=70, cls='arc d')
          + bounce(700, 434) + bounce(1012, 980))


def picC(st):
    """그림 C: 믹서와 송출 길만 크게. 줄 셋이 믹서에서 섞여 메인과 송출로 갈라지고, 벽 밖으로는 믹서에서 나온 소리만 간다."""
    o = ['<div class="panel" style="left: 30px; top: 390px; width: 1020px; height: 900px; padding: 0"></div>']
    f = st.get('flow', {})
    o.append(box('lbl', 640, 420, 110, 36, '현장', 'color: #555b64'))
    o.append(box('lbl', 790, 420, 150, 36, '온라인', 'color: #555b64'))
    o.append(box('', 760, 410, 12, 600, '', 'background: #c3c8cf; border-radius: 6px'))
    o.append(box('', 760, 1094, 12, 176, '', 'background: #c3c8cf; border-radius: 6px'))
    o.append(box('lbl', 60, 416, 300, 36, '무대에서 오는 줄', 'color: #555b64; text-align: left'))
    o.append(box('tile', 60, 520, 460, 660, '', 'background: #15171a'))
    xs = (140, 290, 440)
    for gx, k in zip(xs, ('drum', 'amp', 'vox')):
        o.append(groove(gx, 462, 24, 590, f.get(k, 0)))
    o.append(groove(140, 1040, 380, 24, f.get('bus', f.get('out', 0))))
    o.append(box('lbl w', 60, 1110, 460, 40, '방송실 믹서', 'font-size: 32px'))
    for gx, name in zip(xs, ('드럼', '기타', '보컬')):
        o.append(box('lbl', gx + 30, 474, 76, 40, name, 'font-size: 30px; text-align: left'))
    if st.get('strips'):
        for gx, name, pos in zip(xs, ('드럼', '기타', '보컬'), st['strips']):
            if st.get('ghost') and name != '보컬':
                o.append(box('ghost', gx - 30, 980 - 0.6 * 380, 84, 40))
            o.append(box('cap', gx - 30, 980 - pos * 380, 84, 40))
    o.append(groove(520, 1040, 280, 24, f.get('out', 0)))
    o.append(groove(604, 860, 24, 190, f.get('spk', 0)))
    o.append(box('part', 556, 680, 124, 180, '메인<br>스피커'))
    o.append(box('lbl', 640, 1000, 110, 34, '송출'))
    o.append(box('part', 800, 820, 156, 360, '', 'border-radius: 30px'))
    o.append(box('lbl', 814, 846, 128, 34, '온라인'))
    o.append(meter(854, 900, 48, 250, st.get('phone', []), st.get('phone_rim')))
    if st.get('out_hi'):
        o.append(box('ptr', 516, 1026, 290, 52, '', 'border-radius: 14px; border-width: 5px'))
    for a in st.get('arcs', []):
        o.append(a)
    for e in st.get('extra', []):
        o.append(e)
    if st.get('ptr'):
        o.append(box('ptr', *st['ptr']))
    return ''.join(o)


C_RAW = arcs(560, 480, 752, 590, INK, n=3, size=78) + box('', 736, 520, 18, 100, '', 'border-right: 8px solid #f0443c')


def picD(st):
    """그림 D: 방송실 자리만 크게. 헤드폰은 송출 줄에서 갈라져 나온 소리를 듣는다."""
    o = ['<div class="panel" style="left: 30px; top: 390px; width: 1020px; height: 900px; padding: 0"></div>']
    f = st.get('flow', {})
    o.append(box('', 50, 1170, 980, 12, '', 'background: #c3c8cf; border-radius: 6px'))
    o.append(box('lbl', 60, 1196, 220, 36, '방송실 책상', 'color: #555b64; text-align: left'))
    o.append(box('tile', 60, 820, 360, 340, '', 'background: #15171a'))
    o.append(box('lbl w', 60, 1108, 360, 40, '방송실 믹서', 'font-size: 32px'))
    o.append(box('lbl w', 330, 940, 90, 34, '송출', 'font-size: 28px'))
    if st.get('main'):
        o.append(box('lbl w', 90, 846, 90, 34, '메인', 'font-size: 28px'))
        o.append(meter(100, 886, 52, 200, st['main']))
    o.append(groove(420, 978, 620, 24, f.get('out', 0)))
    if st.get('flow2'):
        o.append(box('flowh', 724, 978 + (24 - st['flow2']) / 2, 312, st['flow2']))
    o.append(tag(800, 1040, 160, '온라인으로', 'grn'))
    if st.get('booth') == 'speaker':
        o.append(box('part', 520, 500, 150, 190, '방송실<br>스피커'))
    if st.get('hp'):
        o.append(groove(778, 660, 24, 330, f.get('hp', 0)))
        o.append(box('part', 720, 500, 140, 160, '헤드폰', 'border-radius: 70px 70px 24px 24px'))
        o.append(box('lbl', 820, 440, 140, 36, '현장 높이'))
        o.append(meter(880, 480, 56, 250, st.get('hpbar', []), st.get('hp_rim')))
        o.append(box('cmp', 830, 534, 110, 4))
    if st.get('send'):
        d, g2 = st['send']
        o.append(box('tile', 450, 890, 270, 230, '', 'background: #15171a'))
        o.append(box('lbl w', 450, 900, 270, 36, '송출 믹스', 'font-size: 32px'))
        for yy, name, pos in ((972, '드럼', d), (1050, '기타', g2)):
            o.append(box('lbl w', 462, yy - 4, 70, 36, name, 'font-size: 30px; text-align: left'))
            o.append(box('slot', 540, yy + 10, 160, 12))
            o.append(box('cap', 534 + pos * 136, yy - 6, 32, 44))
    for a in st.get('arcs', []):
        o.append(a)
    for e in st.get('extra', []):
        o.append(e)
    if st.get('ptr'):
        o.append(box('ptr', *st['ptr']))
    return ''.join(o)


D_ROOM = arcs(70, 520, 520, 580, INK, n=4, size=86) + arcs(70, 700, 520, 650, GREY, n=3, size=72, cls='arc d')
PICS = {'B': picB, 'C': picC, 'D': picD}


RAW = arcs(230, 530, 470, 750, INK) + arcs(370, 560, 470, 720, INK, n=2, size=64)
SPK = arcs(610, 600, 560, 720, G, n=2, size=64)
REFL = arcs(700, 560, 735, 690, GREY, n=2, size=64, cls='arc d') + arcs(735, 700, 600, 760, GREY, n=2, size=64, cls='arc d')
RAW_WALL = arcs(380, 570, 735, 900, INK, n=4, size=80)
BOOTH = arcs(372, 640, 600, 990, INK, n=3, size=72) + arcs(735, 760, 650, 950, GREY, n=2, size=64, cls='arc d')

ROOM = [(25, G), (110, INK), (25, GREY)]
PHONE_SMALL = [(25, G)]
FLOW = {'drum': 14, 'amp': 14, 'spk': 12, 'out': 12}


def tag(x, y, w, text, kind=''):
    return box('tag ' + kind, x, y, w, 56, text)


def hand(x, y, press=False):
    return box('hand press' if press else 'hand', x, y, 64, 64, '손')


TITLE = '<div class="t-label{p}">송출 소리 · 헤드폰으로 확인</div><div class="t-q">현장은 괜찮은데 <mark>온라인</mark>은 왜?{c}</div>'

# 컷: (장면, 시작, 끝, 상태, 자막 두 줄, 나레이션, 움직임, 소리, 근거)
L = 'src/content/lessons/w6/02-rehearsal.mdx'
N = {
 's1': '현장에서는 드럼과 기타가 잘 들리는데, 온라인으로 본 사람은 악기 소리가 작다고 해요.',
 's2': '같은 믹서에서 나간 소리인데, 왜 온라인에서만 작게 들릴까요?',
 's3': '현장에 앉은 사람의 귀에는 메인 스피커 소리에, 무대에서 바로 오는 생소리와 벽에 부딪혀 돌아온 소리가 더해져요.',
 's4': '온라인으로 보는 사람에게는 믹서에서 나온 소리만 가요. 이렇게 온라인 방송이나 녹화로 내보내는 소리를 송출이라고 해요.',
 's5': '무대에서 이미 큰 드럼과 기타는 메인에 적게 넣어요. 그래서 생소리가 없는 송출에서는 드럼과 기타가 작게 들려요.',
 's6': '송출 소리는 방송실 스피커가 아니라, 헤드폰을 쓰고 따로 들어 보세요.',
 's7': '헤드폰으로 들었을 때 드럼과 기타가 작으면, 송출 쪽에만 그만큼 채워요. 메인 스피커 소리는 그대로예요.',
 's8': '온라인 소리가 작다는 말을 들으면, 헤드폰으로 송출을 듣고 드럼과 기타가 작지 않은지 확인하세요.',
 's9': '궁금한 주제가 있으면 댓글로 남겨 주세요.',
}
CMP = box('cmp', 662, 680, 176, 4)  # 현장 막대 꼭대기 높이를 휴대폰 막대 쪽으로 잇는 점선(현장 160 = y 680)

cuts = [
 ('s1', 0.0, 2.4, dict(flow=FLOW, room=ROOM, phone=PHONE_SMALL, arcs=[RAW, SPK], ptr=(450, 684, 230, 180)),
  ('현장은 <mark>잘 들리는데</mark>', '온라인은 악기가 작대요'), N['s1'],
  '0.0 그림 전체가 이미 있다(썸네일). <b>드럼이 한 번 울리면 먹색 물결(생소리)이 드럼에서 앉은 사람에게 퍼지고, 초록 물결이 메인 스피커에서 나온다.</b> 노란 테두리가 앉은 사람에 앉고 옆 크기 막대가 세 겹(초록·먹색·회색)으로 높이 찬다',
  '효과음 톡(0.0, 질문 등장). 배경음악 시작', L + ' 「현장 소리와 송출은 다르다」'),
 ('s1', 2.4, 4.8, dict(flow=FLOW, room=ROOM, phone=PHONE_SMALL, phone_rim=RED, problem=True, ptr=(766, 746, 188, 388),
   extra=[tag(500, 1080, 340, '악기가 작아요', 'red')]),
  ('현장은 잘 들리는데', '온라인은 <mark>악기가 작대요</mark>'), '앞 컷에서 이어짐',
  '<b>초록 알갱이 묶음이 믹서에서 송출 홈을 따라 벽 밖으로 흘러 휴대폰에 닿는다.</b> 휴대폰 화면의 크기 막대는 초록 한 칸만 낮게 찬다. 노란 테두리가 휴대폰으로 미끄러져 가고, 막대 테두리가 빨강, 딱지 「악기가 작아요」(빨강)가 톡 튀어나온다. 라벨 점이 빨강',
  '나레이션', L),
 ('s1', 4.8, 7.1, dict(flow=FLOW, room=ROOM, phone=PHONE_SMALL, phone_rim=RED, problem=True, arcs=[RAW],
   extra=[CMP]),
  ('현장은 잘 들리는데', '온라인은 <mark>악기가 작대요</mark>'), '앞 컷에서 이어짐',
  '<b>드럼이 다시 울리면 앉은 사람의 막대는 높이 튀는데 휴대폰 막대는 조금만 움직인다.</b> 현장 막대 꼭대기에서 휴대폰 쪽으로 점선이 그어져 두 높이의 차이가 보인다',
  '나레이션', L),
 ('s2', 0.0, 2.6, dict(flow={'drum': 14, 'amp': 14, 'spk': 20, 'out': 20}, room=ROOM, phone=PHONE_SMALL, phone_rim=RED, problem=True,
   ptr=(60, 1050, 380, 210), extra=[tag(100, 980, 300, '같은 믹서')]),
  ('<mark>같은 믹서</mark>에서 나갔는데', '왜 온라인에서만 작을까요?'), N['s2'],
  '노란 테두리가 믹서로 옮겨 앉는다. <b>믹서에서 알갱이 묶음이 두 갈래(위로 메인 스피커, 오른쪽으로 송출)로 같은 순간에 굵게 흘러 나간다.</b> 딱지 「같은 믹서」',
  '나레이션', L),
 ('s2', 2.6, 5.3, dict(flow=FLOW, room=ROOM, phone=PHONE_SMALL, phone_rim=RED, problem=True,
   extra=[CMP, box('qm', 690, 560, 84, 84, '?'), zone(56, 416, 680, 470)]),
  ('같은 믹서에서 나갔는데', '왜 <mark>온라인</mark>에서만 작을까요?'), '앞 컷에서 이어짐',
  '<b>두 막대 사이 점선 위에 노란 물음표가 튀어 오르고, 휴대폰 막대가 점선에 닿으려다 못 닿고 내려앉는다.</b> 4.6초에 현장의 무대·스피커·앉은 사람 자리에 노란 점선 테두리가 그려진다(다음 컷에서 이 자리가 커진다)',
  '효과음 톡(2.6, 물음표)', L),
 ('s3', 0.0, 3.0, dict(pic='B', ear=[(30, G)], arcs=[B_SPK], ptr=(388, 458, 164, 244),
   extra=[tag(520, 760, 140, '스피커', 'grn')]),
  ('현장의 귀에는', '<mark>메인 스피커</mark> 소리에'), N['s3'],
  '<b>그림 A의 노란 점선 자리(현장의 위쪽)가 그 자리에서 커져 판을 채운다(0.6초).</b> 같은 드럼·기타 앰프·메인 스피커·앉은 사람이 크게 보이고 천장·벽·무대 바닥이 새로 드러난다. 「귀에 오는 소리」 막대는 비어 있다. 노란 테두리가 메인 스피커에 앉고 <b>초록 물결이 스피커에서 앉은 사람의 귀로 가며 막대에 초록 한 칸이 찬다.</b> 딱지 「스피커」(초록)',
  '효과음 휙(0.0, 확대)', L + ' 「현장 소리와 송출은 다르다」(스피커 소리)'),
 ('s3', 3.0, 6.0, dict(pic='B', ear=[(30, G), (132, INK)], arcs=[B_RAW], ptr=(66, 906, 298, 188),
   extra=[tag(380, 830, 160, '생소리')]),
  ('무대에서 바로 오는', '<mark>생소리</mark>와'), '앞 컷에서 이어짐',
  '노란 테두리가 무대로 미끄러진다. <b>드럼이 눌렸다 튀며 먹색 물결이 스피커를 거치지 않고 공기로 곧장 귀에 가고, 막대에 먹색 칸이 크게 쌓인다.</b> 딱지 「생소리」',
  '나레이션', L + ' 「현장 소리와 송출은 다르다」(무대 생소리)'),
 ('s3', 6.0, 9.0, dict(pic='B', ear=[(30, G), (132, INK), (30, GREY)], arcs=[B_REFL],
   extra=[tag(820, 1010, 120, '반사')]),
  ('벽에 부딪혀 돌아온', '<mark>반사</mark>가 더해져요'), '앞 컷에서 이어짐',
  '<b>회색 점선이 스피커에서 천장으로 가 노란 점에서 꺾여 앉은 사람에게 내려오고, 이어서 오른쪽 벽에서도 꺾여 돌아온다.</b> 꺾이는 점이 하나씩 톡 켜지고 그 길을 회색 물결이 따라간다. 막대 맨 위에 회색 칸이 얹혀 세 겹이 된다. 딱지 「반사」',
  '나레이션', L + ' 「현장 소리와 송출은 다르다」(벽 반사)'),
 ('s4', 0.0, 3.2, dict(flow=FLOW, room=ROOM, phone=PHONE_SMALL, arcs=[RAW_WALL], ptr=(766, 746, 188, 388),
   extra=[zone(56, 1040, 900, 226)]),
  ('온라인으로 보는 사람에게는', '<mark>믹서에서 나온 소리</mark>만'), N['s4'],
  '<b>그림 B가 제자리로 줄어들며 그림 A로 돌아온다(0.6초).</b> 현장 막대는 B에서 쌓은 세 겹 그대로다. 노란 테두리가 휴대폰에. <b>먹색 물결이 무대에서 오른쪽으로 퍼지다 벽에 닿아 멈춘다.</b> 2.6초에 믹서에서 휴대폰까지의 송출 길에 노란 점선 테두리가 그려진다',
  '나레이션', L + ' 「현장 소리와 송출은 다르다」(시청자에게는 믹서에서 나온 소리만)'),
 ('s4', 3.2, 6.4, dict(pic='C', flow={'drum': 14, 'amp': 14, 'vox': 14, 'bus': 22, 'spk': 14, 'out': 22}, phone=[(30, G)], phone_rim=RED, arcs=[C_RAW],
   extra=[tag(590, 606, 140, '생소리'), tag(560, 1100, 190, '믹서 소리만', 'grn')]),
  ('온라인으로 보는 사람에게는', '<mark>믹서에서 나온 소리</mark>만'), '앞 컷에서 이어짐',
  '<b>그림 A의 노란 점선 자리(믹서와 송출 길)가 커져 판을 채운다.</b> 무대에서 오는 줄 셋이 믹서로 들어가고, <b>믹서에서 나간 초록 알갱이가 송출 길로 벽을 지나 휴대폰에 들어가 막대에 초록 한 칸이 찬다.</b> 먹색 물결(생소리)은 벽 앞의 빨간 금에서 멈춘다. 딱지 「생소리」「믹서 소리만」',
  '나레이션', L),
 ('s4', 6.4, 9.7, dict(pic='C', flow={'drum': 14, 'amp': 14, 'vox': 14, 'bus': 22, 'spk': 14, 'out': 22}, phone=[(30, G)], out_hi=True,
   extra=[tag(530, 1100, 380, '송출: 온라인 방송·녹화')]),
  ('이렇게 내보내는 소리를', '<mark>송출</mark>이라고 해요'), '앞 컷에서 이어짐',
  '<b>믹서에서 휴대폰까지의 송출 길에 노란 테두리가 켜지고, 그 아래 용어 딱지 「송출: 온라인 방송·녹화」가 톡 튀어나온다.</b> 알갱이는 계속 흐른다',
  '효과음 톡(6.4, 용어 딱지)', L + ' 용어 「송출」(온라인 예배·녹화로 내보내는 소리)'),
 ('s5', 0.0, 3.0, dict(pic='C', flow={'drum': 22, 'amp': 22, 'vox': 14, 'bus': 22, 'spk': 14, 'out': 22}, phone=[(30, G)], strips=(0.6, 0.6, 0.8),
   ptr=(96, 526, 260, 540), extra=[tag(480, 1100, 250, '이미 큰 소리')]),
  ('무대에서 이미 큰', '<mark>드럼</mark>과 <mark>기타</mark>는'), N['s5'],
  '<b>믹서 칸 안에 드럼·기타·보컬 페이더가 홈에서 솟아오른다.</b> 노란 테두리가 드럼·기타 줄에 앉고, 그 두 줄의 알갱이가 굵게 들어온다. 딱지 「이미 큰 소리」',
  '나레이션', L + ' 「그래서 믹스가 두 벌이다」'),
 ('s5', 3.0, 6.0, dict(pic='C', flow={'drum': 22, 'amp': 22, 'vox': 14, 'bus': 8, 'spk': 8, 'out': 8}, phone=[(30, G)], strips=(0.25, 0.25, 0.8), ghost=True,
   ptr=(96, 700, 260, 360), extra=[tag(480, 1100, 250, '메인에 적게')]),
  ('메인에', '<mark>적게</mark> 넣어요'), '앞 컷에서 이어짐',
  '<b>드럼·기타 손잡이가 점선 자리에서 아래로 미끄러져 내려간다(보컬은 그대로).</b> 믹서에서 나가는 메인·송출 알갱이가 그만큼 가늘어진다. 휴대폰 막대는 초록 한 칸 그대로다. 딱지 「메인에 적게」',
  '효과음 딸깍(3.2, 손잡이)', L + ' 「그래서 믹스가 두 벌이다」(무대에서 이미 큰 드럼·기타는 메인에 적게 넣는다)'),
 ('s5', 6.0, 9.0, dict(flow={'drum': 14, 'amp': 14, 'spk': 8, 'out': 8}, room=ROOM, phone=PHONE_SMALL, phone_rim=RED, problem=True,
   extra=[CMP, tag(110, 960, 300, '작게 들려요', 'red'), zone(536, 920, 210, 300)]),
  ('생소리가 없는 송출에서는', '<mark>작게</mark> 들려요'), '앞 컷에서 이어짐',
  '<b>그림 C가 제자리로 줄어들며 그림 A로 돌아온다.</b> 결과가 한눈에 보인다: <b>현장 막대는 작은 초록 칸 위를 먹색 생소리가 채워 높고, 휴대폰 막대는 작은 초록 칸뿐이라 점선 아래에서 빨갛게 깜빡인다.</b> 딱지 「작게 들려요」(빨강). 8.4초에 방송실 자리에 노란 점선 테두리',
  '나레이션', L + ' 「그래서 믹스가 두 벌이다」(송출에는 생소리가 없다)'),
 ('s6', 0.0, 2.9, dict(pic='D', flow={'out': 12}, booth='speaker', arcs=[D_ROOM], ptr=(506, 486, 178, 218),
   extra=[tag(110, 730, 300, '현장 소리도 같이')]),
  ('송출 소리는', '<mark>방송실 스피커</mark>가 아니라'), N['s6'],
  '<b>그림 A의 노란 점선 자리(방송실)가 커져 판을 채운다.</b> 방송실 믹서의 모서리와 송출 길이 크게 보인다. <b>방송실 스피커가 책상 위로 솟는데, 왼쪽(현장 쪽)에서 생소리(먹색)와 반사(회색 점선) 물결이 그 자리까지 밀려 온다.</b> 노란 테두리가 방송실 스피커에. 딱지 「현장 소리도 같이」',
  '효과음 휙(0.0, 확대)', L + ' 「그래서 믹스가 두 벌이다」(송출은 방송실 스피커가 아니라 헤드폰으로 확인한다)'),
 ('s6', 2.9, 5.9, dict(pic='D', flow={'out': 12, 'hp': 12}, hp=True, hpbar=[(30, G)], ptr=(706, 486, 244, 520)),
  ('<mark>헤드폰</mark>을 쓰고', '따로 들어 보세요'), '앞 컷에서 이어짐',
  '<b>방송실 스피커가 책상 속으로 접혀 들어가고 헤드폰이 위에서 내려앉는다. 헤드폰 줄이 송출 길에 꽂히면(딸깍) 줄을 따라 초록 알갱이가 올라와 헤드폰 옆 막대에 초록 한 칸이 찬다.</b> 막대 위쪽에 「현장 높이」 점선(그림 A의 현장 막대 꼭대기와 같은 높이)이 있다',
  '효과음 딸깍(3.0, 헤드폰 줄 꽂힘)', L + ' 「그래서 믹스가 두 벌이다」(헤드폰으로 확인)'),
 ('s7', 0.0, 2.8, dict(pic='D', flow={'out': 12, 'hp': 12}, hp=True, hpbar=[(30, G)], hp_rim=RED, problem=True,
   ptr=(870, 470, 76, 270), extra=[tag(520, 760, 290, '드럼·기타 작다', 'red')]),
  ('헤드폰으로 들었을 때', '드럼·기타가 <mark>작으면</mark>'), N['s7'],
  '<b>노란 테두리가 헤드폰 막대에 앉고, 막대가 「현장 높이」 점선에 한참 못 미친 채 빨갛게 깜빡인다.</b> 헤드폰이 한 번 까딱인다. 딱지 「드럼·기타 작다」(빨강)',
  '나레이션', L),
 ('s7', 2.8, 5.6, dict(pic='D', flow={'out': 12, 'hp': 18}, flow2=18, hp=True, hpbar=[(30, G), (80, G)], send=(0.9, 0.0),
   ptr=(440, 880, 290, 250), extra=[hand(700, 950, True)]),
  ('<mark>송출</mark> 쪽에만', '그만큼 채워요'), '앞 컷에서 이어짐',
  '<b>송출 길 위에 「송출 믹스」 칸이 솟아오르고, 손가락이 드럼 손잡이를 오른쪽 끝까지 민다(딸깍).</b> 칸을 지난 알갱이가 굵어지고 헤드폰 막대가 차오른다',
  '효과음 딸깍(3.0, 송출 드럼 손잡이)', L + ' 「그래서 믹스가 두 벌이다」(송출에는 생소리가 없으니 그만큼 채운다), 용어 「매트릭스」'),
 ('s7', 5.6, 8.5, dict(pic='D', flow={'out': 12, 'hp': 24}, flow2=24, hp=True, hpbar=[(30, G), (164, G)], hp_rim=G, send=(0.9, 0.9), main=[(30, G)],
   ptr=(84, 836, 180, 260), extra=[hand(700, 1028, True), tag(170, 760, 290, '메인은 그대로', 'grn')]),
  ('메인 스피커 소리는', '<mark>그대로</mark>예요'), '앞 컷에서 이어짐',
  '<b>손가락이 기타 손잡이도 민다. 헤드폰 막대가 「현장 높이」 점선까지 차오르고 테두리가 초록으로 바뀐다(딩).</b> 믹서 모서리에 「메인」 출력 막대가 솟아올라 처음 높이 그대로 서 있고 노란 테두리가 그것을 짚는다. 딱지 「메인은 그대로」(초록)',
  '효과음 딩(6.6, 헤드폰 막대가 점선에 닿을 때)', L + ' 「그래서 믹스가 두 벌이다」, 용어 「매트릭스」(송출로 따로 내보내는 출력이라 메인과 따로 바뀐다)'),
 ('s8', 0.0, 2.7, dict(flow={'drum': 14, 'amp': 14, 'spk': 12, 'out': 12, 'hp': 12}, room=ROOM, phone=PHONE_SMALL, phone_rim=RED, problem=True, hp=True, hpbar=PHONE_SMALL,
   ptr=(766, 746, 188, 388), extra=[tag(80, 960, 300, '악기가 작아요', 'red')]),
  ('온라인 소리가', '<mark>작다</mark>는 말을 들으면'), N['s8'],
  '처음 상태로 되짚는다. <b>송출 믹스 칸이 접혀 들어가고 휴대폰 막대가 처음처럼 낮아지며 테두리가 빨갛게 깜빡인다.</b> 노란 테두리가 휴대폰으로 돌아가고 딱지 「악기가 작아요」(빨강)가 다시 톡 튀어나온다',
  '나레이션', L),
 ('s8', 2.7, 5.4, dict(flow={'drum': 14, 'amp': 14, 'spk': 12, 'out': 12, 'hp': 12}, room=ROOM, phone=PHONE_SMALL, hp=True, hpbar=PHONE_SMALL, ptr=(538, 926, 196, 290)),
  ('<mark>헤드폰</mark>으로', '송출을 듣고'), '앞 컷에서 이어짐',
  '<b>노란 테두리가 헤드폰으로 미끄러지고, 갈림 홈의 알갱이가 헤드폰으로 흘러 들어가며 헤드폰이 한 번 까딱인다.</b>',
  '나레이션', L + ' 「그래서 믹스가 두 벌이다」(헤드폰으로 확인)'),
 ('s8', 5.4, 8.0, dict(flow={'drum': 14, 'amp': 14, 'spk': 12, 'out': 12, 'out2': 24, 'hp': 24}, room=ROOM, phone=[(25, G), (135, G)], hp=True, hpbar=[(25, G), (85, G)], check=True, send=(0.85, 0.85),
   extra=[CMP, box('ptr', 600, 668, 296, 410, '', 'border-radius: 26px')]),
  ('드럼·기타가', '<mark>작지 않은지</mark> 확인하세요'), '앞 컷에서 이어짐',
  '<b>송출 믹스 칸이 다시 솟아 두 손잡이가 오른쪽으로 밀리고, 헤드폰 막대와 휴대폰 막대가 현장 막대 높이까지 찬다. 노란 테두리가 현장 막대와 휴대폰 막대를 한꺼번에 두른다.</b> 제목 질문 끝에 체크가 켜진다(딩)',
  '효과음 딩(6.0, 체크)', L),
]

END = [
 ('s9', 0.0, 2.0, 'end1', ('궁금한 주제가 있으면', '<mark>댓글</mark>로 남겨 주세요'), N['s9'],
  '제목과 그림이 걷히고 <b>가운데에 계정 이름 「뮤트 좀 풀어주세요」와 「unmute_please_」가 아래에서 올라온다.</b> 자막이 댓글을 청하는 한 줄로 바뀐다',
  '배경음악 계속', '없음(맺음말)'),
 ('s9', 2.0, 4.3, 'end2', ('궁금한 주제가 있으면', '<mark>댓글</mark>로 남겨 주세요'), '앞 컷에서 이어짐',
  '<b>계정 이름 아래 먹색 말풍선 「댓글」이 톡 튀어나와 두 번 까딱인다.</b> 배경음악이 마지막 0.5초에 줄어든다',
  '배경음악 끝맺음', '없음(맺음말)'),
]


def frame(inner):
    return f'<div class="frame"><div class="canvas">{inner}</div></div>'


def sub(a, b):
    return f'<div class="sub"><span>{a}</span><span>{b}</span></div>'


def cut_html(i, sc, t0, t1, canvas, nar, mov, snd, src):
    return f'''  <section class="cut">
    <header><b>컷 {i}</b><span>{sc} · {t0:.1f}~{t1:.1f}초</span></header>
    {frame(canvas)}
    <dl>
      <dt>나레이션</dt><dd>{nar}</dd>
      <dt>움직임</dt><dd>{mov}</dd>
      <dt>소리</dt><dd>{snd}</dd>
      <dt>근거</dt><dd>{src}</dd>
    </dl>
  </section>
'''


html_cuts = []
n = 0
for sc, t0, t1, st, (a, b), nar, mov, snd, src in cuts:
    n += 1
    title = TITLE.format(p=' problem' if st.get('problem') else '', c=' <span style="color: #14c476; background: #fff; border-radius: 50%; padding: 0 10px">✓</span>' if st.get('check') else '')
    src_html = re.sub(r'(src/[\w/.-]+)', r'<code>\1</code>', src)
    pic = PICS.get(st.get('pic'), scene)
    html_cuts.append(cut_html(n, sc, t0, t1, title + pic(st) + sub(a, b), nar, mov, snd, src_html))
for sc, t0, t1, kind, (a, b), nar, mov, snd, src in END:
    n += 1
    inner = (box('lbl w', 120, 820, 840, 90, '뮤트 좀 풀어주세요', 'font-size: 76px; font-weight: 900')
             + box('lbl w', 120, 930, 840, 60, 'unmute_please_', 'font-size: 48px; color: #cfeadd'))
    if kind == 'end2':
        inner += box('tag', 400, 1040, 280, 80, '댓글', 'font-size: 40px; border-radius: 40px')
    html_cuts.append(cut_html(n, sc, t0, t1, inner + sub(a, b), nar, mov, snd, src))

HEADER = f'''<header class="doc">
  <h1>10 현장은 괜찮은데 온라인은 왜? (송출 소리 · 헤드폰으로 확인)</h1>
  <p>스토리보드 · 예상 길이 약 67초 · 컷 {n}개 · 기획서 <code>script.md</code> · 작성 2026-12-12 · 고침 1 2026-12-12(설명마다 그 부분만 크게 그린 그림으로 넘어갔다 돌아온다)</p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>
      <tr><td>1 질문</td><td>s1~s2</td><td>0~12.4초</td><td>현장은 잘 들리는데 온라인은 악기가 작다는 말에서 출발해, 같은 믹서에서 나간 소리가 왜 다른지 묻는다</td></tr>
      <tr><td>2 까닭: 현장</td><td>s3</td><td>12.4~21.4초</td><td>현장의 귀에는 스피커 + 생소리 + 반사, 세 갈래가 쌓인다</td></tr>
      <tr><td>3 까닭: 송출</td><td>s4</td><td>21.4~31.1초</td><td>온라인에는 믹서에서 나온 한 갈래만 간다. 용어 「송출」</td></tr>
      <tr><td>4 까닭: 드럼·기타</td><td>s5</td><td>31.1~40.1초</td><td>무대에서 이미 큰 드럼·기타는 메인에 적게 넣으니 송출에서는 작다</td></tr>
      <tr><td>5 할 일</td><td>s6~s7</td><td>40.1~54.5초</td><td>헤드폰으로 송출을 따로 듣고, 작으면 송출 쪽에만 채운다(조작부가 움직인다)</td></tr>
      <tr><td>6 정리</td><td>s8</td><td>54.5~62.5초</td><td>온라인 소리가 작다는 말을 들으면 헤드폰으로 듣고 확인한다</td></tr>
      <tr><td>7 끝 화면</td><td>s9</td><td>62.5~66.8초</td><td>계정 이름과 「궁금한 주제가 있으면 댓글로 남겨 주세요」</td></tr>
    </tbody>
  </table>
  <p>그림은 넷이다. 노란 점선 테두리는 다음 컷에서 그 자리가 커진다는 표시이고, 커진 그림은 같은 부품(같은 색·같은 이름)을 크게 다시 그린 것이다. 설명이 끝나면 제자리로 줄어들어 A로 돌아온다.</p>
  <table class="plan">
    <thead><tr><th>그림</th><th>무엇을 보이나</th><th>쓰는 컷</th></tr></thead>
    <tbody>
      <tr><td>A 전체</td><td>현장(벽 안: 무대, 메인 스피커, 앉은 사람, 방송실 믹서)과 벽 밖 온라인 휴대폰. 현장 막대와 휴대폰 막대의 차이(결과)</td><td>1~5, 9, 14, 20~22</td></tr>
      <tr><td>B 예배당</td><td>현장 공간만 크게 자른 그림(천장·벽·무대). 스피커 소리, 생소리, 천장과 벽에서 꺾이는 반사가 귀에 쌓인다</td><td>6~8</td></tr>
      <tr><td>C 믹서와 송출 길</td><td>줄 셋이 믹서에서 섞여 메인과 송출로 갈라진다. 생소리는 벽에서 멈추고 송출 길만 벽 밖으로 간다. 드럼·기타 페이더가 낮다</td><td>10~13</td></tr>
      <tr><td>D 방송실 자리</td><td>방송실 스피커에는 현장 소리가 섞인다. 헤드폰은 송출 길에서 갈라진 소리를 듣고, 송출 믹스 손잡이를 밀면 헤드폰 막대만 찬다</td><td>15~19</td></tr>
    </tbody>
  </table>
  <p>읽는 법: 회색 홈 안의 초록 알갱이 = 믹서를 지나는 신호(굵기 = 보내는 양). 먹색 물결 = 무대 생소리, 회색 점선 물결 = 반사(노란 점에서 꺾인다), 초록 물결 = 스피커 소리. 크기 막대 = 그 자리에서 들리는 드럼·기타의 크기, 색 겹은 어디서 온 소리인지다.</p>
  <ul class="key">
    <li><i style="background: repeating-linear-gradient(135deg, #0a5a38 0 3px, #0a7548 3px 6px)"></i>빗금: 데드존. 비운다</li>
    <li><i style="background: #0a7548; border-right: 2px dashed #fff"></i>점선 오른쪽: 버튼 기둥. 글자를 두지 않는다</li>
    <li><i style="background: #fff; border: 1px solid #cecece; box-shadow: 0 4px 8px rgba(3,40,24,.4)"></i>흰 판(그림자 1단). 판 안 먹색 칸(믹서, 송출 믹스)도 같은 그림자</li>
    <li><i style="background: #fff; border: 2px solid #15171a; box-shadow: 0 3px 5px rgba(21,23,26,.22)"></i>먹색 테두리 상자: 물건 그림(그림자 2단)</li>
    <li><i style="background: #f1f2f4; box-shadow: 0 2px 4px rgba(21,23,26,.35)"></i>밝은 손잡이·딱지·손(그림자 3단). 누르면 짧아진다</li>
    <li><i style="background: repeating-linear-gradient(90deg, #14c476 0 5px, #dde1e6 5px 8px)"></i>초록 알갱이: 흐르는 신호. 굵기 = 보내는 양</li>
    <li><i style="border: 3px solid #ffbe1a; border-radius: 4px"></i>노란 테두리: 포인터(지금 말하는 곳 하나)</li>
    <li><i style="border-top: 2px dashed #15171a"></i>먹색 점선: 현장 막대 높이(D에서는 「현장 높이」)</li>
    <li><i style="border: 2px dashed #ffbe1a; border-radius: 4px"></i>노란 점선: 다음 컷에서 커질 자리</li>
  </ul>
</header>
'''

head = TPL.split('</style>', 1)[0] + '</style>\n' + EXTRA_CSS + '\n</head>\n<body>\n\n'
head = head.replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 10 송출 소리 헤드폰 확인</title>')
OUT.write_text(head + HEADER + '\n<main>\n' + ''.join(html_cuts) + '</main>\n\n</body>\n</html>\n')
print('cuts', n, OUT)
