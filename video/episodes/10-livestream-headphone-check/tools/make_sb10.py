#!/usr/bin/env python3
"""10편 스토리보드 생성기(고침 3, 2026-12-13 대규모 개편).

틀의 첫 <style>은 그대로 두고 둘째 <style>에 이 편의 부품만 더한다.
3D 그림 셋(위에서 본 예배당, 앉은 자리, 방송실) 가운데 앞의 둘은 지금 영상(고침 2 렌더)에서 판 자리를 잘라
JPEG로 넣는다. 방송실 시야는 새 카메라라 도식으로 그린다.

  python3 tools/make_sb10.py [스틸 폴더]

스틸 폴더에는 over.jpg, seat.jpg, refl.jpg, stage.jpg가 있어야 한다(만드는 명령은 아래 STILLS 주석).
"""
import base64, math, pathlib, sys

ROOT = pathlib.Path('/Users/yoochangyeon/repository/sound-system-lab')
TPL = (ROOT / '.claude/skills/video-storyboard/storyboard-template.html').read_text()
OUT = ROOT / 'video/episodes/10-livestream-headphone-check/storyboard.html'
# STILLS: 판 자리(1440×2560 렌더의 x 40~1400, y 520~1720)를 510×450으로 줄인 JPEG.
#   ffmpeg -ss 12.9 -i video/out/10-livestream-headphone-check.mp4 -frames:v 1 -vf "crop=1360:1200:40:520,scale=510:450" -q:v 4 over.jpg
#   seat.jpg 14.1초, refl.jpg 19.6초. stage.jpg는 14.1초의 crop=900:500:250:700,scale=300:-1
STILLS = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/private/tmp/claude-501/s/677743777979/scratchpad/e10v3')

G, INK, GREY, RED, YEL, WOOD = '#14c476', '#15171a', '#8a8f97', '#f0443c', '#ffbe1a', '#d9c9a8'


def b64(name):
    return base64.b64encode((STILLS / name).read_bytes()).decode()


EXTRA_CSS = f"""<style>
/* 10편 부품. 그림자는 video/CLAUDE.md 「화면 규칙」 세 단 그대로다. */
.canvas .panel, .canvas .tile, .canvas .shot {{ box-shadow: 0 14px 30px rgba(3, 40, 24, 0.4); }}
.canvas .shot {{ border-radius: 30px; background-size: 100% 100%; overflow: hidden; }}
.canvas .s-over {{ background-image: url(data:image/jpeg;base64,{b64('over.jpg')}); }}
.canvas .s-seat {{ background-image: url(data:image/jpeg;base64,{b64('seat.jpg')}); }}
.canvas .s-refl {{ background-image: url(data:image/jpeg;base64,{b64('refl.jpg')}); }}
.canvas .s-stage {{ background-image: url(data:image/jpeg;base64,{b64('stage.jpg')}); background-size: cover; }}
.canvas .booth {{ border-radius: 30px; background: #f3f0ea; }}
.canvas .tile {{ border-radius: 30px; padding: 0; }}
.canvas .part {{ display: flex; align-items: center; justify-content: center; text-align: center; background: #fff; border: 3px solid #15171a; border-radius: 24px; color: #15171a; font-size: 28px; font-weight: 800; line-height: 1.15; box-shadow: 0 8px 16px rgba(21, 23, 26, 0.22); }}
.canvas .card {{ background: #fff; border: 3px solid #15171a; border-radius: 22px; box-shadow: 0 8px 16px rgba(21, 23, 26, 0.22); }}
.canvas .meter {{ background: #f1f2f4; border: 2px solid #d5d8dd; border-radius: 10px; }}
.canvas .seg {{ border-radius: 4px; }}
.canvas .seg.st {{ background: repeating-linear-gradient(135deg, #14c476 0 8px, #9be8c4 8px 14px) !important; }}
.canvas .lbl {{ color: #15171a; font-size: 28px; font-weight: 700; line-height: 1.2; text-align: center; }}
.canvas .lbl.w {{ color: #fff; }}
.canvas .lbl.g {{ color: #555b64; }}
.canvas .arc {{ border-right: 11px solid; border-radius: 50%; }}
.canvas .arc.d {{ border-right-style: dashed; }}
.canvas .slot {{ background: #555b64; border-radius: 7px; }}
.canvas .cap {{ background: #f1f2f4; border-radius: 8px; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }}
.canvas .tag {{ display: flex; align-items: center; justify-content: center; background: #15171a; color: #fff; border-radius: 24px; font-size: 30px; font-weight: 700; white-space: nowrap; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }}
.canvas .tag.red {{ background: #f0443c; }}
.canvas .tag.grn {{ background: #0a7548; }}
.canvas .tag b {{ color: #ffbe1a; margin-right: 10px; }}
.canvas .ptr {{ border: 7px solid #ffbe1a; border-radius: 22px; }}
.canvas .ring {{ border: 6px dashed #ffbe1a; border-radius: 50%; }}
.canvas .zone {{ border: 6px dashed #ffbe1a; border-radius: 26px; }}
.canvas .hand {{ display: flex; align-items: center; justify-content: center; background: #ffe2c2; border: 3px solid #15171a; border-radius: 50%; color: #15171a; font-size: 26px; font-weight: 700; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }}
.canvas .qm {{ display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #ffbe1a; color: #15171a; font-size: 56px; font-weight: 900; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }}
.canvas .ghost {{ border: 4px dashed #8a8f97; border-radius: 16px; }}
.canvas .cmp {{ border-top: 4px dashed #15171a; }}
.canvas .gline {{ background: #14c476; border-radius: 6px; }}
.canvas .bead {{ background: #fff; border: 5px solid #0a7548; border-radius: 50%; }}
.canvas .blob {{ border-radius: 14px; }}
.canvas .three {{ position: absolute; color: #555b64; font-size: 26px; font-weight: 700; background: rgba(255, 255, 255, 0.85); border-radius: 12px; padding: 4px 12px; }}
.canvas .endt {{ position: absolute; left: 120px; width: 840px; text-align: center; color: #fff; font-weight: 900; }}
</style>"""


def box(cls, x, y, w, h, inner='', style=''):
    return f'<div class="{cls}" style="left: {x}px; top: {y}px; width: {w}px; height: {h}px; {style}">{inner}</div>'


def tag(x, y, w, text, kind=''):
    return box(f'tag {kind}'.strip(), x, y, w, 52, text)


def note3d(x, y, text):
    return f'<div class="three" style="left: {x}px; top: {y}px">{text}</div>'


def arcs(x0, y0, x1, y1, color, n=3, size=84, cls='arc'):
    """소리가 나온 곳에서 퍼지는 물결 자리(편집자는 Draw.tsx의 waves로 그린다)."""
    ang = math.degrees(math.atan2(y1 - y0, x1 - x0))
    out = ''
    for i in range(n):
        f = 0.25 + 0.6 * i / max(1, n - 1)
        cx, cy = x0 + (x1 - x0) * f, y0 + (y1 - y0) * f
        out += box(cls, cx - size * 0.35, cy - size / 2, size * 0.7, size, '', f'border-color: {color}; transform: rotate({ang:.0f}deg)')
    return out


def meter(x, y, w, h, segs, rim=None, cmp=None):
    """세로 크기 막대. segs = [(높이, 색 또는 'st'(줄무늬 = 믹서로 만든 울림))] 아래부터. cmp = 견주는 점선 높이."""
    s = box('meter', x, y, w, h, '', f'border-color: {rim}; border-width: 5px' if rim else '')
    yy = y + h - 6
    for hh, c in segs:
        yy -= hh
        s += box('seg st', x + 7, yy, w - 14, hh) if c == 'st' else box('seg', x + 7, yy, w - 14, hh, '', f'background: {c}')
    if cmp:
        s += box('cmp', x - 18, y + h - 6 - cmp, w + 36, 4)
    return s


ROOM3 = [(30, G), (110, INK), (34, GREY)]  # 현장의 귀: 스피커 + 생소리 + 반사 = 174


def ear_card(x, y, segs, title='귀에 오는 소리', rim=None, cmp=None, h=262):
    return box('card', x, y, 180, h) + box('lbl', x, y + 10, 180, 34, title, 'font-size: 26px') + meter(x + 60, y + 52, 60, h - 66, segs, rim, cmp)


def phone_card(x, y, segs, rim=None, cmp=None, title='온라인', h=262, screen=False):
    o = box('card', x, y, 180, h) + box('lbl', x, y + 10, 180, 34, title, 'font-size: 26px')
    o += box('', x + 34, y + 50, 112, h - 64, '', 'background: #15171a; border-radius: 22px')
    if screen:
        o += box('s-stage', x + 44, y + 62, 92, 64, '', 'border-radius: 8px')
    o += meter(x + 60, y + (134 if screen else 62), 60, h - (150 if screen else 80), segs, rim, cmp)
    return o


# ---------------- 그림 ----------------

def p_over(st):
    """3D 위에서 본 예배당(지금 영상의 OVER 카메라). 노란 점선 고리 = 현장에서 듣는 사람."""
    o = [box('shot s-over', 30, 390, 1020, 900)]
    if st.get('label'):
        o.append(tag(660, 676, 250, '현장에서 듣는 사람'))
    if st.get('phone'):
        o.append(box('card', 690, 812, 250, 456))
        o.append(box('lbl', 690, 826, 250, 72, '온라인으로<br>보는 사람', 'font-size: 28px'))
        o.append(box('', 745, 910, 140, 340, '', 'background: #15171a; border-radius: 26px'))
        o.append(box('s-stage', 757, 926, 116, 80, '', 'border-radius: 10px'))
        o.append(meter(785, 1020, 60, 210, st['phone'], st.get('rim')))
    for e in st.get('extra', []):
        o.append(e)
    return ''.join(o)


def p_seat(st):
    """3D 앉은 자리 시야(지금 영상의 SEAT 카메라). 사진의 아래 왼쪽 두 칸은 지금 영상의 것이라 이 판에서는 칸 하나로 덮는다."""
    o = [box('shot s-refl' if st.get('refl') else 'shot s-seat', 30, 390, 1020, 900)]
    o.append(box('', 46, 990, 400, 290, '', 'background: #e4dccb; border-radius: 22px'))
    o.append(ear_card(52, 1004, st.get('ear', [])))
    for e in st.get('extra', []):
        o.append(e)
    return ''.join(o)


def p_booth(st):
    """3D 방송실 시야(새 카메라: 봉사자 어깨 뒤에서 믹서와 그 너머 예배당). 도식으로만 자리를 잡는다."""
    o = [box('booth', 30, 390, 1020, 900)]
    o.append(box('', 300, 430, 480, 150, '', f'background: #e7e1d4; border: 3px solid {INK}; border-radius: 10px'))
    o.append(box('lbl g', 300, 486, 480, 36, '무대(멀리) · 메인 스피커 둘'))
    for i, yy in enumerate((610, 660, 712, 766)):
        o.append(box('', 80 + i * 6, yy, 920 - i * 12, 26, '', f'background: {WOOD}; border: 2px solid {INK}; border-radius: 6px'))
    o.append(box('lbl g', 380, 800, 320, 34, '장의자 · 앉은 사람들'))
    o.append(box('', 60, 850, 960, 46, '', f'background: {WOOD}; border: 3px solid {INK}; border-radius: 8px'))
    o.append(box('', 90, 896, 900, 150, '', f'background: #cdbb95; border: 3px solid {INK}; border-radius: 10px'))
    o.append(box('tile', 330, 906, 420, 128, '', 'background: #15171a'))
    o.append(box('lbl w', 330, 1002, 420, 30, '방송실 믹서', 'font-size: 26px'))
    for i in range(10):
        o.append(box('', 362 + i * 36, 934, 18, 40, '', 'background: #4b5058; border-radius: 4px'))
    o.append(box('part', 170, 840, 100, 150, '', 'background: #15171a; border-color: #15171a'))
    o.append(box('part', 810, 840, 100, 150, '', 'background: #15171a; border-color: #15171a'))
    o.append(box('lbl g', 110, 804, 220, 34, '방송실 스피커', 'font-size: 26px'))
    # 봉사자(어깨 뒤): 머리와 어깨
    o.append(box('', 400, 1180, 280, 108, '', 'background: #e4e8ec; border: 3px solid #15171a; border-radius: 120px 120px 0 0'))
    o.append(box('', 470, 1062, 140, 150, '', 'background: #2b2420; border: 3px solid #15171a; border-radius: 50%'))
    if st.get('hp'):
        o.append(box('', 452, 1056, 176, 120, '', 'border: 14px solid #3a3f46; border-bottom: none; border-radius: 90px 90px 0 0'))
        o.append(box('', 440, 1120, 36, 70, '', 'background: #3a3f46; border-radius: 14px'))
        o.append(box('', 604, 1120, 36, 70, '', 'background: #3a3f46; border-radius: 14px'))
    o.append(note3d(50, 404, '3D · 방송실 시야(새 카메라)'))
    if st.get('ear') is not None:
        o.append(ear_card(50, 1022, st['ear'], h=258))
    if st.get('phone') is not None:
        o.append(phone_card(770, 1022, st['phone'], st.get('rim'), st.get('cmp'), title=st.get('ptitle', '온라인'), h=258))
    for e in st.get('extra', []):
        o.append(e)
    return ''.join(o)


FX = (160, 320, 480)


def p_mixer(st):
    """2D: 방송실 믹서의 채널 페이더만 크게(3D 믹서 자리에서 커진 창). 오른쪽은 현장·송출 크기 막대."""
    o = [box('panel', 30, 390, 1020, 900, '', 'padding: 0')]
    o.append(box('tile', 60, 430, 580, 830, '', 'background: #15171a'))
    o.append(box('lbl w', 60, 1200, 580, 40, '방송실 믹서 · 메인', 'font-size: 30px'))
    for gx, name, pos in zip(FX, ('드럼', '기타', '보컬'), st.get('faders', (0.6, 0.6, 0.6))):
        o.append(box('lbl w', gx - 50, 460, 120, 40, name, 'font-size: 30px'))
        o.append(box('slot', gx, 530, 14, 600))
        if st.get('ghost') and name != '보컬':
            o.append(box('ghost', gx - 38, 530 + 560 - 0.6 * 560, 90, 44))
        o.append(box('cap', gx - 38, 530 + 560 - pos * 560, 90, 44))
    o.append(box('lbl', 670, 470, 140, 34, '현장', 'font-size: 28px'))
    o.append(box('lbl', 840, 470, 120, 34, '송출', 'font-size: 28px'))
    k3 = lambda segs: [(h * 3, c) for h, c in segs]  # 2D 그림의 막대는 3D 칸 막대의 3배 높이
    o.append(meter(700, 520, 80, 640, k3(st.get('room', ROOM3[:2]))))
    o.append(meter(860, 520, 80, 640, k3(st.get('out', [(30, G)])), st.get('rim')))
    if st.get('cmp'):
        o.append(box('cmp', 684, 520 + 640 - 6 - st['cmp'] * 3, 272, 4))
    for e in st.get('extra', []):
        o.append(e)
    return ''.join(o)


def p_send(st):
    """2D: 송출 믹스 칸(믹서 안의 송출용 출력을 이름으로만). 손잡이 셋, 헤드폰 막대, 메인 미터."""
    o = [box('panel', 30, 390, 1020, 900, '', 'padding: 0')]
    o.append(box('tile', 60, 450, 600, 800, '', 'background: #15171a'))
    o.append(box('lbl w', 60, 490, 600, 40, '송출 믹스', 'font-size: 34px'))
    for i, (name, pos) in enumerate(zip(('드럼', '기타', '리버브'), st.get('send', (0.3, 0.3, 0.2)))):
        y = 640 + i * 200
        o.append(box('lbl w', 80, y - 6, 130, 40, name, 'font-size: 30px; text-align: left'))
        o.append(box('slot', 220, y + 10, 400, 14))
        o.append(box('cap', 220 + pos * 360 - 4, y - 6, 52, 46))
    o.append(box('lbl', 680, 450, 140, 34, '헤드폰', 'font-size: 28px'))
    o.append(box('lbl', 840, 450, 120, 34, '메인', 'font-size: 28px'))
    o.append(meter(710, 500, 80, 700, [(h * 3, c) for h, c in st.get('hp', [(30, G)])], st.get('rim'), 174 * 3))
    o.append(meter(860, 500, 80, 700, [(420, G)]))
    o.append(box('lbl g', 640, 1214, 300, 34, '점선 = 현장 높이', 'font-size: 26px'))
    for e in st.get('extra', []):
        o.append(e)
    return ''.join(o)


def p_tail(st):
    """2D: 소리 꼬리(시간 줄 둘). 한 번 친 소리 뒤에 반사가 차례로 늦게 와서 꼬리가 된다. 송출 줄은 꼬리가 없다."""
    d = 70  # 줄 둘을 판 가운데 쪽으로 내린다
    o = [box('panel', 30, 390, 1020, 900, '', 'padding: 0')]
    o.append(box('lbl', 60, 420 + d, 200, 36, '현장의 귀', 'text-align: left'))
    o.append(box('', 60, 470 + d, 900, 180, '', 'background: #f1f2f4; border-radius: 16px'))
    o.append(box('blob', 100, 490 + d, 110, 140, '', f'background: {INK}'))
    for i, h in enumerate((112, 84, 60, 40, 24)):
        o.append(box('blob', 240 + i * 110, 490 + d + (140 - h) / 2, 80, h, '', f'background: {GREY}'))
    o.append(box('lbl g', 300, 650 + d, 420, 32, '벽·천장에서 늦게 돌아온 소리(꼬리)', 'font-size: 26px'))
    o.append(box('lbl', 60, 690 + d, 200, 36, '송출', 'text-align: left'))
    o.append(box('', 60, 740 + d, 900, 180, '', 'background: #f1f2f4; border-radius: 16px'))
    o.append(box('blob', 100, 760 + d, 110, 140, '', f'background: {G}'))
    if st.get('empty'):
        o.append(box('ghost', 236, 756 + d, 520, 148, '', 'border-color: #f0443c'))
    if st.get('tail'):
        for i, h in enumerate(st['tail']):
            o.append(box('blob', 240 + i * 110, 760 + d + (140 - h) / 2, 80, h, '', 'background: repeating-linear-gradient(135deg, #14c476 0 8px, #9be8c4 8px 14px)'))
    o.append(box('lbl g', 60, 922 + d, 900, 32, '시간 →', 'font-size: 26px; text-align: right'))
    if st.get('send') is not None:
        o.append(box('tile', 776, 760 + d, 172, 140, '', 'background: #15171a'))
        o.append(box('lbl w', 776, 772 + d, 172, 60, '송출로<br>보내는 양', 'font-size: 24px'))
        o.append(box('slot', 796, 852 + d, 132, 12))
        o.append(box('cap', 796 + st['send'] * 100, 840 + d, 34, 36))
    if st.get('rev'):
        o.append(box('card', 70, 1090, 400, 170))
        o.append(box('lbl', 70, 1100, 400, 36, '리버브 = 울림', 'font-size: 30px'))
        o.append(box('blob', 100, 1150, 60, 90, '', f'background: {INK}'))
        o.append(box('', 168, 1170, 270, 50, '', 'background: linear-gradient(90deg, #8a8f97, rgba(138,143,151,0)); border-radius: 0 30px 30px 0'))
    if st.get('dly'):
        o.append(box('card', 510, 1090, 400, 170))
        o.append(box('lbl', 510, 1100, 400, 36, '딜레이 = 메아리', 'font-size: 30px'))
        for i, (op, h) in enumerate(((1, 90), (0.55, 70), (0.3, 54))):
            o.append(box('blob', 540 + i * 120, 1150 + (90 - h) / 2, 60, h, '', f'background: {INK}; opacity: {op}'))
    if st.get('group'):
        o.append(box('zone', 56, 1078, 868, 196))
        o.append(tag(300, 1032, 380, '<b>공간계</b>공간을 만드는 이펙트'))
    for e in st.get('extra', []):
        o.append(e)
    return ''.join(o)


def p_end(st):
    o = ['<div class="endt" style="top: 860px; font-size: 64px">뮤트 좀 풀어주세요</div>',
         '<div class="endt" style="top: 950px; font-size: 40px; color: #cfeadd; font-weight: 700">unmute_please_</div>']
    if st.get('bubble'):
        o.append(tag(440, 1040, 200, '댓글'))
    return ''.join(o)


PICS = {'over': p_over, 'seat': p_seat, 'booth': p_booth, 'mixer': p_mixer, 'send': p_send, 'tail': p_tail, 'end': p_end}

# ---------------- 장면 ----------------
TITLE = '왜 온라인은 <mark>작고 밋밋</mark>할까요?'
LABEL = '송출 소리 · 헤드폰으로 확인'
L1 = 'w6/02 「현장 소리와 송출은 다르다」'
L2 = 'w6/02 「그래서 믹스가 두 벌이다」'
LR = 'w6/01 「울림은 벽에 튄 소리다」, advanced/03 「리버브는 방 울림이다」 「딜레이는 메아리다」'
USR = '레슨 근거 없음, 사용자 지시(2026-12-13)'

NAR = {
    's1': '현장에서는 꽉 차게 들리는데, 온라인으로 보면 왜 소리가 더 작고 밋밋하게 들릴까요?',
    's2': '현장의 귀에는 메인 스피커 소리에, 무대에서 바로 오는 생소리와 벽에 부딪혀 돌아온 소리가 더해져요.',
    's3': '온라인에는 믹서에서 나온 소리만 가요. 이렇게 온라인 방송이나 녹화로 내보내는 소리를 송출이라고 해요.',
    's4': '무대에서 이미 큰 드럼과 기타는 메인에 적게 넣어서, 생소리가 없는 송출에서는 작게 들려요.',
    's5': '벽에 부딪혀 돌아오는 울림도 송출에는 없어서, 같은 노래가 밋밋하게 들려요.',
    's6': '리버브는 울림을, 딜레이는 메아리를 더하는 이펙트예요. 이런 공간계 이펙트를 쓴다면, 송출 쪽은 더 높여야 할 수 있어요.',
    's7': '그래서 송출은 방송실 스피커가 아니라, 헤드폰으로 따로 들어 보세요.',
    's8': '작거나 밋밋하면 송출 쪽에만 모자란 만큼 채워요. 메인 스피커 소리는 그대로예요.',
    's9': '작고 밋밋하다면, 헤드폰으로 송출을 듣고 송출 쪽에만 채우세요.',
    's10': '궁금한 주제가 있으면 댓글로 남겨 주세요.',
}
PLAN = [
    ('1 문제', 's1', '3D 위에서 본 예배당: 현장에서 듣는 사람과, 같은 순간 휴대폰으로 보는 사람. 질문만 던진다'),
    ('2 현장의 귀', 's2', '카메라가 앉은 자리로 내려와 스피커 소리 → 생소리 → 반사가 차례로 귀에 온다'),
    ('3 온라인의 귀', 's3', '카메라가 방송실로 옮겨 가 믹서에서 나온 선 하나만 휴대폰으로 간다. 용어 「송출」'),
    ('4 작은 까닭', 's4', '믹서 페이더만 크게: 드럼·기타를 메인에 적게 넣어 송출 막대가 작다'),
    ('5 밋밋한 까닭', 's5', '앉은 자리로 돌아가 반사를 짚고, 귀에서 「소리 꼬리」 그림으로: 송출에는 꼬리가 없다'),
    ('6 공간계 이펙트', 's6', '리버브(울림)·딜레이(메아리)를 풀고, 송출 쪽에 더 보내면 송출 줄에도 꼬리가 생긴다'),
    ('7 할 일: 듣기', 's7', '3D 방송실: 방송실 스피커에는 현장 소리가 섞인다. 헤드폰을 쓰고 송출을 따로 듣는다'),
    ('8 할 일: 채우기', 's8', '송출 믹스 칸: 드럼·기타, 리버브 손잡이를 올려 헤드폰 막대만 찬다. 메인은 그대로'),
    ('9 정리', 's9', '3D 위에서 본 예배당으로 돌아와 휴대폰 막대가 현장만큼 찬다'),
    ('10 끝 화면', 's10', '계정 이름과 댓글 한 줄'),
]


def dur(s):
    return len(NAR[s].replace(' ', '')) / 5.7 + 0.6 + (0.5 if s == 's10' else 0)


START, acc = {}, 0.0
for _, s, _ in PLAN:
    START[s] = acc
    acc += dur(s)
TOTAL = acc

PH = [(30, G)]
CUTS = [
    # (장면, 시작, 끝, 그림, 상태, 자막(두 줄), 움직임, 소리, 근거, 라벨 문제?)
    ('s1', 0.0, 2.3, 'over', dict(label=True), ('현장은 <mark>꽉 차게</mark> 들리는데', '온라인은 왜 작고 밋밋할까요?'),
     '0.0 위에서 본 3D 예배당이 이미 서 있다(카메라 멈춤). 들으러 앉은 사람 자리에 노란 점선 고리가 한 번 커졌다 돌아온다. 딱지 「현장에서 듣는 사람」이 톡 나온다',
     '효과음 톡(0.0, 질문). 배경음악 시작', L1, False),
    ('s1', 2.3, 4.6, 'over', dict(phone=PH), ('현장은 꽉 차게 들리는데', '온라인은 왜 작고 밋밋할까요?'),
     '2.3 오른쪽 아래에서 「온라인으로 보는 사람」 칸이 미끄러져 들어온다. 휴대폰 화면에 같은 무대(앉은 자리 시야를 작게)와 크기 막대(초록 한 겹). 움직이는 것은 이 칸 하나',
     '없음', L1, False),
    ('s1', 4.6, 6.9, 'over', dict(phone=PH, rim=RED, extra=[tag(690, 750, 250, '작고 밋밋해요', 'red')]), ('현장은 꽉 차게 들리는데', '온라인은 왜 <mark>작고 밋밋</mark>할까요?'),
     '4.6 휴대폰 막대 테두리가 빨갛게 바뀌고 빨간 딱지 「작고 밋밋해요」가 튀어나온다. 제목 위 점이 빨강이 된다. 끝 0.4초에 고리 자리(앉은 사람)가 다시 노랗게 짚힌다',
     '없음', '사용자 지시(훅 질문 「왜 소리가 더 작고, 밋밋하게 들릴까요?」)', True),
    ('s2', 0.0, 1.6, 'seat', dict(ear=[]), ('현장의 귀에는', '<mark>메인 스피커</mark> 소리에'),
     '0.0~1.0 카메라가 위에서 고리 자리로 내려와 앉은 사람 어깨 뒤 눈높이에 선다(지금 영상의 OVER → SEAT 그대로). 휴대폰 칸은 내려오기 전에 접혀 빠진다. 1.0 「귀에 오는 소리」 칸과 무대 이름(메인 스피커, 드럼, 기타 앰프)이 나온다',
     '효과음 휙(0.0, 카메라가 내려온다)', L1, False),
    ('s2', 1.6, 3.8, 'seat', dict(ear=[(30, G)], extra=[arcs(890, 700, 670, 1080, G)]), ('현장의 귀에는', '<mark>메인 스피커</mark> 소리에'),
     '1.6 오른쪽 메인 스피커에서 귀로 초록 물결 한 줄(소리 길 하나에 표시 하나). 닿으면 귀 막대에 초록 한 겹이 찬다. 왼쪽 스피커는 서 있기만 한다',
     '없음', L1, False),
    ('s2', 3.8, 5.9, 'seat', dict(ear=[(30, G), (110, INK)], extra=[arcs(340, 920, 610, 1100, INK)]), ('무대에서 바로 오는', '<mark>생소리</mark>와'),
     '3.8 앞 물결은 멈춰 사라지고, 드럼에서 귀로 먹색 물결 한 줄. 귀 막대에 먹색 큰 겹이 쌓인다',
     '없음', L1, False),
    ('s2', 5.9, 8.1, 'seat', dict(refl=True, ear=ROOM3), ('벽에 부딪혀 돌아온', '<mark>반사</mark>가 더해져요'),
     '5.9 스피커 → 천장의 노란 점 → 귀가 회색 점선으로 그려지고, 이어 스피커 → 왼쪽 벽의 노란 점 → 귀(차례로 한 갈래씩). 귀 막대에 회색 겹이 쌓여 세 겹이 된다',
     '없음', L1, False),
    ('s3', 0.0, 1.6, 'booth', dict(ear=ROOM3), ('온라인에는', '<mark>믹서에서 나온 소리</mark>만'),
     '0.0~1.2 카메라가 앉은 자리에서 뒤로 돌아 장의자 위를 지나 뒤 왼쪽 방송실로 간다. 봉사자 어깨 뒤에서 믹서를 내려다보고, 그 너머로 장의자와 무대가 멀리 보인다. 귀 막대 칸은 아래 왼쪽에 그대로 남는다',
     '없음(카메라 이동만)', L1, False),
    ('s3', 1.6, 4.0, 'booth', dict(ear=ROOM3, phone=PH, extra=[box('gline', 750, 966, 110, 12), box('gline', 848, 966, 12, 60), box('bead', 790, 958, 28, 28)]), ('온라인에는', '<mark>믹서에서 나온 소리</mark>만'),
     '1.6 「온라인」 휴대폰 칸이 오른쪽 아래에 나온다. 믹서에서 휴대폰으로 초록 선 하나가 그어지고 구슬 하나가 한 번 지나간다. 휴대폰 막대에 초록 한 겹만 찬다',
     '없음', L1, False),
    ('s3', 4.0, 6.2, 'booth', dict(ear=ROOM3, phone=PH, cmp=174, rim=RED, extra=[box('gline', 750, 966, 110, 12), box('gline', 848, 966, 12, 60), box('cmp', 232, 1100, 538, 4)]), ('온라인에는', '믹서에서 나온 소리<mark>만</mark>'),
     '4.0 귀 막대 꼭대기 높이에서 휴대폰 막대 쪽으로 먹색 점선이 그어진다. 휴대폰 막대는 점선에 한참 못 미쳐 테두리가 빨갛다. 구슬은 멈췄다',
     '없음', L1, False),
    ('s3', 6.2, 8.5, 'booth', dict(ear=ROOM3, phone=PH, rim=RED, extra=[box('gline', 750, 966, 110, 12), box('gline', 848, 966, 12, 60), tag(250, 576, 580, '<b>송출</b>온라인 방송·녹화로 내보내는 소리'), box('zone', 324, 900, 432, 140)]),
     ('이렇게 내보내는 소리를', '<mark>송출</mark>이라고 해요'),
     '6.2 용어 딱지 「송출: 온라인 방송·녹화로 내보내는 소리」가 톡 나온다. 끝 0.45초에 믹서를 노란 점선 테두리가 두른다(다음 컷에서 커질 자리)',
     '효과음 톡(6.2, 용어 딱지)', L1 + ', 용어 「송출」', False),
    ('s4', 0.0, 2.4, 'mixer', dict(faders=(0.6, 0.6, 0.6), cmp=None, out=PH, extra=[box('ptr', 104, 520, 300, 640)]), ('무대에서 이미 큰', '<mark>드럼</mark>과 <mark>기타</mark>는'),
     '0.0~0.6 3D 믹서 자리가 판 크기로 커져 2D 채널 페이더(드럼·기타·보컬)가 된다(창 확대). 오른쪽에 「현장」 막대(초록 + 먹색 생소리)와 「송출」 막대(초록 한 겹). 1.0 노란 테두리가 드럼·기타 줄을 짚는다',
     '없음', L2, False),
    ('s4', 2.4, 4.9, 'mixer', dict(faders=(0.22, 0.22, 0.6), ghost=True, room=[(14, G), (130, INK)], out=[(14, G)], extra=[box('ptr', 104, 520, 300, 640)]), ('메인에', '<mark>적게</mark> 넣어요'),
     '2.4 드럼·기타 손잡이가 같이 아래로 미끄러져 내려앉는다(딸깍). 비운 자리에 점선 손잡이가 남는다. 현장 막대는 먹색 생소리가 받쳐 높이가 그대로이고 송출 막대의 초록은 더 얇아진다',
     '효과음 딸깍(2.4)', L2, False),
    ('s4', 4.9, 7.4, 'mixer', dict(faders=(0.22, 0.22, 0.6), room=[(14, G), (130, INK)], out=[(14, G)], rim=RED, cmp=144), ('생소리가 없는 송출에서는', '<mark>작게</mark> 들려요'),
     '4.9 현장 막대 꼭대기에서 점선이 송출 막대로 그어지고 송출 막대 테두리가 빨갛게 한 번 깜빡인다. 제목 점 빨강',
     '없음', L2, True),
    ('s5', 0.0, 2.2, 'seat', dict(refl=True, ear=ROOM3, extra=[box('ring', 560, 1040, 170, 170)]), ('벽에 부딪혀 돌아오는', '<mark>울림</mark>도'),
     '0.0~0.6 2D 페이더 창이 3D 믹서 자리로 줄어든다. 0.6~1.6 카메라가 방송실에서 앉은 자리로 되돌아간다. 1.6 반사 점선 둘(천장, 벽)이 다시 그려지고 귀를 노란 점선 고리가 두른다',
     '효과음 휙(0.0, 주제가 바뀐다)', L1 + ', ' + 'w6/01 「울림은 벽에 튄 소리다」', False),
    ('s5', 2.2, 4.3, 'tail', dict(), ('송출에는', '울림이 <mark>없어요</mark>'),
     '2.2~2.8 귀 고리 자리가 판 크기로 커져 「소리 꼬리」 그림이 된다. 2.8 현장 줄: 한 번 친 소리(먹색) 뒤에 회색 덩어리가 차례로 작아지며 늦게 온다(꼬리). 3.6 송출 줄: 초록 덩어리 하나만',
     '없음', L1 + ', ' + 'w6/01 「울림은 벽에 튄 소리다」(여러 번 튄 소리가 뭉쳐 남는 것이 잔향)', False),
    ('s5', 4.3, 6.4, 'tail', dict(empty=True), ('같은 노래도', '<mark>밋밋</mark>하게 들려요'),
     '4.3 송출 줄의 비어 있는 꼬리 자리에 빨간 점선 테두리가 생긴다. 움직이는 것은 이 테두리 하나',
     '없음', '「밋밋」은 사용자 지시(울림이 없어 생기는 느낌). 「송출에 반사가 없다」는 ' + L1, True),
    ('s6', 0.0, 2.4, 'tail', dict(empty=True, rev=True), ('<mark>리버브</mark>는', '울림을 더하는 이펙트'),
     '0.0 아래에 「리버브 = 울림」 카드가 톡 나온다: 덩어리 하나 뒤로 이어지며 잦아드는 꼬리가 그려진다',
     '없음', 'w6/01 용어 「리버브」(소리 뒤에 남는 울림을 만들어 더하는 이펙트)', False),
    ('s6', 2.4, 4.6, 'tail', dict(empty=True, rev=True, dly=True), ('<mark>딜레이</mark>는', '메아리를 더하는 이펙트'),
     '2.4 옆에 「딜레이 = 메아리」 카드: 덩어리 하나 뒤에 같은 덩어리가 사이를 두고 두 번 옅어지며 되풀이된다',
     '없음', 'advanced/03 용어 「딜레이」(소리를 조금 늦춰 한 번 더 들려준다, 메아리)', False),
    ('s6', 4.6, 7.0, 'tail', dict(empty=True, rev=True, dly=True, group=True), ('공간을 만들어 주는', '<mark>공간계</mark> 이펙트'),
     '4.6 두 카드를 노란 점선 테두리가 한데 묶고 딱지 「공간계: 공간을 만드는 이펙트」가 나온다',
     '없음', '「공간계」라는 묶음 말은 레슨에 없다(사용자 지시의 말, 뜻은 화면 딱지로 푼다)', False),
    ('s6', 7.0, 9.7, 'tail', dict(tail=[100, 72, 50, 32, 20], send=0.75, rev=True, dly=True), ('쓰고 있다면 송출 쪽은', '<mark>더 높여야</mark> 할 수 있어요'),
     '7.0 송출 줄 오른쪽 아래에 「송출로 보내는 양」 손잡이가 솟고 오른쪽으로 밀린다(딸깍). 그만큼 송출 줄의 빈 꼬리 자리에 초록 줄무늬 덩어리(믹서로 만든 울림)가 차례로 들어차고 빨간 점선이 사라진다',
     '효과음 딸깍(7.0)', USR, False),
    ('s7', 0.0, 2.0, 'booth', dict(extra=[arcs(330, 640, 230, 860, GREY, cls='arc d'), arcs(750, 640, 850, 860, GREY, cls='arc d'), box('ptr', 150, 826, 780, 180), tag(330, 590, 420, '현장 소리도 같이 들려요')]),
     ('송출은', '<mark>방송실 스피커</mark>가 아니라'),
     '0.0~0.6 소리 꼬리 그림이 귀 자리로 줄어든다. 0.6~1.6 카메라가 앉은 자리에서 방송실로 간다. 1.6 노란 테두리가 방송실 스피커 둘을 짚고, 앞쪽(무대·장의자 쪽)에서 회색 점선 물결이 넘어와 그 자리를 덮는다. 딱지 「현장 소리도 같이 들려요」',
     '효과음 휙(0.0, 할 일로 넘어간다)', L2 + '(송출은 방송실 스피커가 아니라 헤드폰으로 확인한다)', False),
    ('s7', 2.0, 3.9, 'booth', dict(hp=True), ('<mark>헤드폰</mark>으로', '따로 들어 보세요'),
     '2.0 3D 봉사자 머리 위로 헤드폰이 내려와 씌워진다(새 3D 부품, 0.5초). 움직이는 것은 헤드폰 하나',
     '없음', L2, False),
    ('s7', 3.9, 5.9, 'booth', dict(hp=True, phone=PH, ptitle='헤드폰', rim=RED, cmp=174, extra=[box('gline', 700, 1034, 12, 120), box('gline', 636, 1142, 76, 12)]), ('<mark>헤드폰</mark>으로', '따로 들어 보세요'),
     '3.9 믹서에서 헤드폰으로 짧은 초록 선이 이어진다(딸깍). 오른쪽 아래 칸이 「헤드폰」으로 이름이 바뀌고 막대는 온라인과 같은 초록 한 겹, 「현장 높이」 점선에 못 미쳐 빨갛다',
     '효과음 딸깍(3.9, 헤드폰 줄)', L2, False),
    ('s8', 0.0, 1.8, 'send', dict(rim=RED), ('작거나 밋밋하면', '<mark>송출 쪽에만</mark> 채워요'),
     '0.0~0.6 3D 믹서 자리가 커져 2D 「송출 믹스」 칸이 된다. 손잡이 셋(드럼, 기타, 리버브), 오른쪽에 헤드폰 막대(빨강)와 메인 미터',
     '없음', L2 + ', 용어 「매트릭스」(송출로 따로 내보내는 출력. 화면은 「송출 믹스」라는 이름만)', False),
    ('s8', 1.8, 3.6, 'send', dict(send=(0.8, 0.8, 0.2), hp=[(140, G)], extra=[box('hand', 492, 720, 76, 76, '손', 'box-shadow: 0 2px 4px rgba(21,23,26,.35)')]), ('작거나 밋밋하면', '<mark>송출 쪽에만</mark> 채워요'),
     '1.8 손이 드럼·기타 손잡이를 같이 오른쪽으로 민다(딸깍). 헤드폰 막대의 초록이 점선 가까이 차오른다',
     '효과음 딸깍(1.8)', L2, False),
    ('s8', 3.6, 5.0, 'send', dict(send=(0.8, 0.8, 0.7), hp=[(140, G), (34, 'st')]), ('작거나 밋밋하면', '<mark>송출 쪽에만</mark> 채워요'),
     '3.6 리버브 손잡이가 오른쪽으로 밀린다. 헤드폰 막대 위에 줄무늬 초록 겹(믹서로 만든 울림)이 얹혀 점선에 닿는다. 막대 테두리가 초록으로 한 번 깜빡인다',
     '없음', USR, False),
    ('s8', 5.0, 6.7, 'send', dict(send=(0.8, 0.8, 0.7), hp=[(140, G), (34, 'st')], extra=[box('ptr', 846, 490, 108, 720)]), ('메인 스피커 소리는', '<mark>그대로</mark>예요'),
     '5.0 노란 테두리가 메인 미터로 미끄러져 간다. 메인 미터는 처음 높이 그대로(움직이지 않음을 짚는다)',
     '없음', L2 + '(매트릭스는 송출로 따로 내보내는 출력)', False),
    ('s9', 0.0, 2.7, 'over', dict(phone=ROOM3[:1] + [(110, G), (34, 'st')]), ('작고 밋밋하다면', '<mark>헤드폰</mark>으로 송출을 듣고'),
     '0.0~0.6 송출 믹스 창이 3D 믹서 자리로 줄어든다. 0.6~1.8 카메라가 방송실에서 위로 올라 처음의 위에서 본 예배당으로 돌아온다. 1.8 「온라인으로 보는 사람」 칸이 다시 들어오고, 휴대폰 막대가 꽉 차 있다(초록 + 줄무늬 울림)',
     '없음', L2, False),
    ('s9', 2.7, 5.5, 'over', dict(phone=ROOM3[:1] + [(110, G), (34, 'st')], rim=G, extra=[box('', 834, 290, 56, 56, '✓', 'background: #14c476; border-radius: 50%; border: 4px solid #fff; color: #fff; font-size: 36px; font-weight: 900; display: flex; align-items: center; justify-content: center')]), ('모자란 만큼', '<mark>송출 쪽에만</mark> 채우세요'),
     '2.7 휴대폰 막대 테두리가 초록으로 한 번 깜빡이고 제목 끝에 체크가 붙는다(딩). 제목 점은 노랑으로 돌아온다',
     '효과음 딩(2.7)', L2, False),
    ('s10', 0.0, 2.0, 'end', dict(), ('궁금한 주제가 있으면', '<mark>댓글</mark>로 남겨 주세요'),
     '0.0 판과 제목이 걷히고 가운데에 「뮤트 좀 풀어주세요」와 「unmute_please_」가 올라온다. 사이트 주소는 넣지 않는다. 뮤는 넣지 않는다(기본값)',
     '배경음악 계속', '없음(맺음말, 2026-12-12 사용자 결정)', False),
    ('s10', 2.0, TOTAL - START['s10'], 'end', dict(bubble=True), ('궁금한 주제가 있으면', '<mark>댓글</mark>로 남겨 주세요'),
     '2.0 그 아래에 먹색 말풍선 「댓글」이 튀어나와 두 번 까딱인다. 마지막 0.5초에 배경음악이 줄어든다',
     '배경음악 끝', '없음', False),
]


def cut_html(i, c):
    s, a, b, pic, st, sub, move, snd, src, problem = c
    assert b <= dur(s) + 0.05, (i, s, b, dur(s))
    canvas = []
    if pic != 'end':
        canvas.append(f'<div class="t-label{" problem" if problem else ""}">{LABEL}</div>')
        canvas.append(f'<div class="t-q">{TITLE}</div>')
    canvas.append(PICS[pic](st))
    canvas.append(f'<div class="sub"><span>{sub[0]}</span><span>{sub[1]}</span></div>')
    first = all(not (x[0] == s and x[1] < a) for x in CUTS)
    narr = NAR[s] if first else '앞 컷에서 이어짐'
    return f'''  <section class="cut">
    <header><b>컷 {i}</b><span>{s} · {a:.1f}~{b:.1f}초 · 그림 {PNAME[pic]}</span></header>
    <div class="frame"><div class="canvas">
      {chr(10).join('      ' + x for x in canvas).strip()}
    </div></div>
    <dl>
      <dt>나레이션</dt><dd>{narr}</dd>
      <dt>움직임</dt><dd>{move}</dd>
      <dt>소리</dt><dd>{snd}</dd>
      <dt>근거</dt><dd>{src}</dd>
    </dl>
  </section>'''


PNAME = {'over': '3D 위', 'seat': '3D 자리', 'booth': '3D 방송실', 'mixer': '2D 페이더', 'send': '2D 송출 믹스', 'tail': '2D 소리 꼬리', 'end': '끝 화면'}

rows = ''.join(f'<tr><td>{m}</td><td>{s}</td><td>{START[s]:.1f}~{START[s] + dur(s):.1f}초</td><td>{d}</td></tr>' for m, s, d in PLAN)
HEADER = f'''<header class="doc">
  <h1>10 왜 온라인은 작고 밋밋할까요? (송출 소리 · 헤드폰으로 확인)</h1>
  <p>스토리보드 · 예상 길이 약 {TOTAL:.0f}초(나레이션 실측 속도로는 약 67초) · 컷 {len(CUTS)}개 · 기획서 <code>script.md</code> · 고침 3(대규모 개편) 2026-12-13</p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>{rows}</tbody>
  </table>
  <p>그림은 3D 예배당 하나(카메라 셋: 위, 앉은 자리, 방송실)와 2D 셋(페이더, 소리 꼬리, 송출 믹스)이다. 3D끼리는 카메라가 미끄러져 옮겨 가고(자르지 않는다), 2D는 3D의 그 자리(믹서, 귀)가 창이 되어 커졌다 줄어든다. 「3D 위」 「3D 자리」 컷의 바탕 사진은 지금 영상(고침 2 렌더)에서 판 자리를 잘라 넣은 것이다. 사진 아래 왼쪽의 칸은 새 칸으로 덮었다. 「3D 방송실」은 새 카메라라 도식으로 그렸다.</p>
  <ul class="key">
    <li><i style="background: repeating-linear-gradient(135deg, #0a5a38 0 3px, #0a7548 3px 6px)"></i>빗금: 데드존. 비운다</li>
    <li><i style="background: #0a7548; border-right: 2px dashed #fff"></i>점선 오른쪽: 버튼 기둥. 글자를 두지 않는다</li>
    <li><i style="background: #14c476"></i>초록: 믹서에서 나온 소리(스피커·송출)</li>
    <li><i style="background: #15171a"></i>먹색: 무대 생소리</li>
    <li><i style="background: #8a8f97"></i>회색: 벽·천장 반사(울림)</li>
    <li><i style="background: repeating-linear-gradient(135deg, #14c476 0 4px, #9be8c4 4px 7px)"></i>초록 줄무늬: 믹서의 리버브로 만든 울림</li>
    <li><i style="border: 2px dashed #ffbe1a; border-radius: 4px"></i>노란 점선: 다음 컷에서 커질 자리·지금 볼 곳</li>
    <li><i style="background: #ffbe1a"></i>노란 글자: 핵심 단어</li>
  </ul>
</header>
'''

head = TPL.split('</style>', 1)[0] + '</style>\n' + EXTRA_CSS + '\n</head>\n<body>\n\n'
head = head.replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 10 송출 소리 헤드폰 확인</title>')
body = HEADER + '\n<main>\n' + '\n'.join(cut_html(i, c) for i, c in enumerate(CUTS, 1)) + '\n</main>\n\n</body>\n</html>\n'
OUT.write_text(head + body)
print('cuts', len(CUTS), 'total %.1f' % TOTAL, OUT)
