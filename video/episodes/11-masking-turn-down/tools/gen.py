# 11편 스토리보드 생성기(고침 1, 2026-12-12). 틀(storyboard-template.html)의 <style>을 그대로 두고 컷을 채운다.
# 그림 넷: P1 전체(무대와 방송실), P2 귀에 들리는 소리, P3 모니터와 마이크 사이(고리), P4 믹서의 보컬 모니터 AUX 샌드.
# 돌리기: python3 video/episodes/11-masking-turn-down/tools/gen.py
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[4]
TPL = (ROOT / '.claude/skills/video-storyboard/storyboard-template.html').read_text()
OUT = ROOT / 'video/episodes/11-masking-turn-down/storyboard.html'

INK, GREEN, GRAY, YEL, RED, MUTED = '#15171a', '#14c476', '#6b7079', '#ffbe1a', '#f0443c', '#555b64'
COL = {'v': GREEN, 'd': INK, 'g': GRAY}
NAME = {'v': '목소리', 'd': '드럼', 'g': '기타'}
MIX = f'repeating-linear-gradient(90deg, {GREEN} 0 12px, {INK} 12px 24px, {GRAY} 24px 36px)'
MIXV = f'repeating-linear-gradient(180deg, {GREEN} 0 12px, {INK} 12px 24px, {GRAY} 24px 36px)'


def d(cls='', txt='', **st):
    style = '; '.join(f"{k.replace('_', '-')}: {v}" for k, v in st.items())
    c = f' class="{cls}"' if cls else ''
    return f'      <div{c} style="{style}">{txt}</div>'


def box(x, y, w, h, cls='', txt='', **st):
    return d(cls, txt, left=f'{x}px', top=f'{y}px', width=f'{w}px', height=f'{h}px', **st)


def text(x, y, w, h, t, fs=28, fw=700, color=MUTED, align='left'):
    return box(x, y, w, h, '', t, font_size=f'{fs}px', font_weight=str(fw), color=color, text_align=align, line_height=f'{h}px', white_space='nowrap')


def flow(x, y, w, h, color, vertical=False):
    g = f'repeating-linear-gradient({180 if vertical else 90}deg, {color} 0 26px, transparent 26px 44px)'
    return box(x, y, w, h, '', '', border_radius='12px', background=g)


def blob(x, y, w, h, color, t, fs, fg='#fff', dashed=False, top_label=False):
    if dashed:
        return box(x, y, w, h, '', f'<span style="font-size: {fs}px; font-weight: 900; color: {color}; opacity: 0.55">{t}</span>',
                   border=f'4px dashed {color}', border_radius=f'{min(w, h) // 2}px', display='flex', align_items='center', justify_content='center')
    return box(x, y, w, h, '', f'<span style="font-size: {fs}px; font-weight: 900; color: {fg}">{t}</span>', background=color,
               border_radius=f'{min(w, h) // 2}px', display='flex', align_items='flex-start' if top_label else 'center',
               justify_content='center', padding_top=f'{int(fs * 0.35)}px' if top_label else '0')


def blobs(state, geo, pulse=False):
    """geo: {'v': (x,y,w,h,fs), 'd': ..., 'g': ..., 'd_s': ..., 'g_s': ...}. state: buried/revealed/raised/clear"""
    e = []
    vx, vy, vw, vh, vfs = geo['v']
    if state == 'raised':
        vx, vy, vw, vh = vx - vw // 5, vy - vh // 3, int(vw * 1.4), int(vh * 1.4)
    if state in ('buried', 'raised'):
        e.append(blob(vx, vy, vw, vh, GREEN, '목소리', int(vfs * 0.7), INK, top_label=True))
    elif state == 'clear':
        e.append(blob(vx, vy, vw, vh, GREEN, '목소리', vfs, INK))
    for k, t in (('d', '쿵 쿵'), ('g', '지잉')):
        if state == 'clear':
            x, y, w, h, fs = geo[k + '_s']
            e.append(blob(x, y, w, h, COL[k], t.split()[0] if k == 'd' else t, fs))
        else:
            x, y, w, h, fs = geo[k]
            if pulse:
                x, y, w, h = x - 8, y - 8, w + 16, h + 16
            e.append(blob(x, y, w, h, COL[k], t, fs, dashed=(state == 'revealed')))
    if state == 'revealed':
        e.append(blob(vx, vy, vw, vh, GREEN, '목소리', vfs, INK))
    return e


def meter(x, y_bottom, n, cell=14, step=18):
    e = []
    for i in range(8):
        c = '#d5d8dd'
        if i < n:
            c = GREEN if i < 5 else (YEL if i == 5 else RED)
        e.append(box(x, y_bottom - i * step, 26, cell, '', '', background=c, border_radius='4px'))
    return e


def tags(items):
    e, x = [], 54
    for t in items:
        txt, kind = t if isinstance(t, tuple) else (t, '')
        w = int(len(txt) * 29 + 48)
        bg = {'red': RED, 'green': '#0a7548', 'off': '#d5d8dd', '': INK}[kind]
        fg = INK if kind == 'off' else '#fff'
        sh = 'none' if kind == 'off' else '0 6px 10px rgba(21, 23, 26, 0.35)'
        e.append(box(x, 1228, w, 50, 'tag', txt, background=bg, color=fg, box_shadow=sh))
        x += w + 16
    return e


def ptr(r, dashed=False):
    x, y, w, h = r
    return box(x, y, w, h, '', '', border=f'6px {"dashed" if dashed else "solid"} {YEL}', border_radius='20px')


# ---------------------------------------------------------------- P1 전체 그림: 무대와 방송실
P1_EAR = (54, 440, 310, 240)        # 귀에 들리는 소리(작게) -> P2로 커지는 자리
P1_LOOP = (380, 436, 270, 520)      # 모니터와 마이크 사이 -> P3로 커지는 자리
P1_MIX = (670, 632, 290, 440)       # 믹서의 보컬 모니터 칸 -> P4로 커지는 자리
P1_GEO = {'v': (120, 500, 150, 90, 40), 'd': (64, 560, 150, 104, 34), 'g': (204, 566, 150, 98, 34),
          'd_s': (70, 630, 90, 40, 26), 'g_s': (264, 632, 90, 38, 26)}
P1_ROWS = {'v': 820, 'd': 900, 'g': 980}
P1_HX = {'v': 820, 'd': 890, 'g': 880}
P1_HX_DOWN = {'d': 760, 'g': 760}
P1_BALLOON = (684, 434, 272, 108)
P1_DG_ROWS = (690, 870, 256, 140)


def p1(s):
    e = []
    st = s.get('p1', 'buried')
    e.append(text(70, 400, 200, 34, '무대', 28, 800))
    e.append(text(700, 400, 200, 34, '방송실', 28, 800))
    e.append(box(54, 960, 600, 4, '', '', background='#d5d8dd'))
    e.append(box(664, 420, 6, 840, '', '', background='#eef0f2'))
    # 귀에 들리는 소리(작게)
    e.append(box(*P1_EAR, 'box', '', border='2px solid #d5d8dd'))
    e.append(text(72, 448, 280, 34, '귀에 들리는 소리', 28, 800, INK))
    e += blobs('clear' if st == 'clear' else 'buried', P1_GEO, s.get('pulse'))
    if s.get('notes'):
        e.append(text(140, 470, 120, 30, '♪ ♪', 28, 900, GREEN, 'center'))
    # 보컬(오른쪽을 본다), 마이크 스탠드
    e.append(box(400, 440, 190, 300, 'obj part', ''))
    e.append(box(436, 462, 100, 100, '', '', border='3px solid #15171a', border_radius='50%', background='#fff'))
    e.append(box(452, 496, 22, 32, '', '', border='3px solid #15171a', border_radius='50%'))
    e.append(box(420, 590, 160, 100, '', '', border='3px solid #15171a', border_bottom='0', border_radius='80px 80px 0 0'))
    e.append(text(404, 694, 182, 34, '보컬', 28, 700, MUTED, 'center'))
    e.append(box(588, 514, 30, 30, '', '', background=INK, border_radius='50%'))
    e.append(box(600, 540, 8, 460, '', '', background='#8a8f97', border_radius='4px'))
    e.append(box(364, 510, 80, 0, '', '', border_top=f'5px dashed {YEL}'))
    e.append(box(444, 488, 38, 48, '', '', border=f'4px solid {YEL}', border_radius='50%'))
    # 모니터(바닥)와 호
    aw = {'thin': 4, 'normal': 6, 'thick': 11}[s.get('arcs', 'normal')]
    for (x, y, w, h) in [(470, 806, 50, 22), (452, 780, 86, 32), (434, 752, 122, 42)]:
        e.append(box(x, y, w, h, '', '', border_top=f'{aw}px solid {INK}', border_radius='50% 50% 0 0 / 100% 100% 0 0'))
    e.append(box(400, 834, 190, 110, 'obj part', '모니터', font_size='30px', align_items='center', border_radius='50px 50px 12px 12px'))
    # 드럼, 기타 앰프와 생소리 호
    e.append(box(64, 736, 150, 170, 'obj part', '드럼', font_size='30px', align_items='center'))
    e.append(box(230, 736, 150, 170, 'obj part', '기타<br>앰프', font_size='30px', align_items='center'))
    if s.get('stage_loud'):
        for x in (100, 266):
            e.append(box(x, 698, 80, 28, '', '', border_top=f'5px solid {INK}', border_radius='50% 50% 0 0 / 100% 100% 0 0'))
    # 무대 → 방송실 케이블(세 소리를 한 줄에), 방송실 → 모니터
    e.append(box(128, 906, 24, 134, 'gut'))
    e.append(box(294, 906, 24, 134, 'gut'))
    e.append(box(592, 1000, 24, 40, 'gut'))
    e.append(box(128, 1028, 552, 24, 'gut'))
    e.append(box(134, 1032, 540, 16, '', '', border_radius='8px', background=MIX))
    e.append(box(788, 1072, 24, 92, 'gut'))
    e.append(box(484, 1140, 328, 24, 'gut'))
    e.append(box(484, 944, 24, 220, 'gut'))
    rh = 8 if s.get('p1') == 'clear' else 16  # 고친 뒤에는 모니터로 가는 양이 준다
    e.append(box(490, 1152 - rh // 2, 316, rh, '', '', border_radius='8px', background=MIX))
    e.append(text(520, 1172, 300, 34, '보컬 모니터로', 28, 700, MUTED, 'left'))
    # 믹서와 그 안의 보컬 모니터 칸
    e.append(box(680, 640, 270, 424, 'obj part', ''))
    e.append(text(700, 652, 230, 36, '믹서', 30, 800, INK))
    e.append(text(700, 700, 240, 32, '보컬 모니터로', 28, 700, MUTED))
    e.append(text(700, 734, 240, 32, '보내는 양', 28, 700, MUTED))
    flows = s.get('p1_flows', {'v': 10, 'd': 14, 'g': 12})
    for k, cy in P1_ROWS.items():
        e.append(box(700, cy - 10, 20, 20, 'dot', '', background=COL[k]))
        e.append(box(730, cy - 8, 200, 16, 'gut'))
        if flows[k]:
            e.append(box(734, cy - flows[k] // 2, 192, flows[k], '', '', border_radius='8px',
                         background=f'repeating-linear-gradient(90deg, {COL[k]} 0 16px, transparent 16px 26px)'))
    for k, x in s.get('p1_ghost', {}).items():
        e.append(box(x, P1_ROWS[k] - 22, 24, 44, '', '', border='3px dashed #8a8f97', border_radius='6px'))
    for k, x in s.get('p1_handles', {}).items():
        e.append(box(x, P1_ROWS[k] - 22, 24, 44, 'cap'))
    if s.get('balloon'):
        e.append(box(690, 440, 260, 96, 'tag', '<div style="line-height: 1.2">제 소리 좀<br>더 주세요!</div>', background='#fff', color=INK, border='3px solid #15171a', font_size='30px', border_radius='22px'))
        e.append(box(618, 486, 74, 0, '', '', border_top='3px solid #15171a'))
    for r in s.get('targets', []):
        e.append(ptr(r, dashed=True))
    return e


# ---------------------------------------------------------------- P2 귀에 들리는 소리(크게)
P2_GEO = {'v': (230, 650, 380, 230, 60), 'd': (74, 740, 380, 330, 72), 'g': (404, 750, 380, 320, 72),
          'd_s': (74, 1030, 200, 90, 40), 'g_s': (584, 1035, 200, 85, 40)}


def p2(s):
    e = []
    bc = RED if s.get('bubble_red') else '#d5d8dd'
    e.append(box(54, 414, 750, 790, 'box', '', border=f'2px solid {bc}'))
    e.append(text(84, 434, 600, 44, s.get('btitle', '보컬 귀에 들리는 소리'), 38, 800, INK))
    e += blobs(s.get('p2', 'buried'), P2_GEO, s.get('pulse'))
    # 오른쪽: 보컬의 머리와 귀(이 칸이 이 귀에 들리는 소리다)
    e.append(box(826, 610, 190, 190, '', '', border='4px solid #15171a', border_radius='50%', background='#fff', box_shadow='0 8px 16px rgba(21, 23, 26, 0.22)'))
    e.append(box(858, 680, 34, 48, '', '', border='4px solid #15171a', border_radius='50%'))
    e.append(box(846, 668, 58, 72, '', '', border=f'5px solid {YEL}', border_radius='50%'))
    e.append(box(804, 702, 44, 0, '', '', border_top=f'5px dashed {YEL}'))
    e.append(text(836, 810, 124, 34, '보컬의 귀', 28, 700, MUTED, 'left'))
    if s.get('stage_in'):
        # 무대에서 바로 들어오는 생소리(드럼·기타)
        e.append(text(830, 890, 120, 34, '무대 소리', 28, 700, MUTED, 'left'))
        for y in (940, 990):
            e.append(box(820, y, 120, 0, '', '', border_top=f'6px dashed {INK}'))
    return e


# ---------------------------------------------------------------- P3 모니터와 마이크 사이(고리)
P3_HX = {'v': 200, 'up': 380}


def p3(s):
    e = []
    hot = s.get('hot')
    loopc = RED if s.get('feedback') else GREEN
    fw = 24 if hot else 14
    # 고리: 마이크 -> (왼쪽 위 홈) -> 믹서 -> (아래 홈) -> 모니터 -> (호) -> 마이크
    e.append(box(238, 503, 340, 24, 'gut'))
    e.append(box(238, 503, 24, 230, 'gut'))
    e.append(box(238, 860, 24, 210, 'gut'))
    e.append(box(238, 1046, 330, 24, 'gut'))
    e.append(flow(244, 515 - fw // 2, 330, fw, loopc))
    e.append(flow(250 - fw // 2 + 0, 509, fw, 220, loopc, vertical=True))
    e.append(flow(250 - fw // 2, 864, fw, 200, loopc, vertical=True))
    e.append(flow(244, 1058 - fw // 2, 320, fw, loopc))
    # 보컬 마이크
    e.append(box(578, 440, 300, 150, 'obj part', '보컬 마이크', font_size='32px', align_items='center'))
    # 모니터
    e.append(box(568, 990, 320, 150, 'obj part', '모니터', font_size='34px', align_items='center', border_radius='60px 60px 16px 16px'))
    aw = 14 if hot else 7
    ac = RED if s.get('feedback') else INK
    for (x, y, w, h) in [(668, 900, 120, 50), (628, 820, 200, 72), (588, 730, 280, 96)]:
        e.append(box(x, y, w, h, '', '', border_top=f'{aw}px solid {ac}', border_radius='50% 50% 0 0 / 100% 100% 0 0'))
    e.append(text(570, 640, 320, 34, '모니터 소리가 마이크로', 28, 700, MUTED, 'center'))
    # 믹서 조각: 목소리 -> 보컬 모니터 손잡이
    e.append(box(54, 730, 420, 134, 'obj part', ''))
    e.append(text(70, 740, 400, 34, '믹서 · 목소리 → 보컬 모니터', 28, 800, INK))
    e.append(box(84, 800, 360, 24, 'gut'))
    e.append(flow(90, 812 - fw // 2, 348, fw, GREEN))
    if s.get('ghost') is not None:
        e.append(box(s['ghost'], 780, 40, 66, '', '', border='3px dashed #8a8f97', border_radius='8px'))
    if s.get('handle') is not None:
        e.append(box(s['handle'], 780, 40, 66, 'cap' + (' pressed' if s.get('press') else '')))
    if s.get('meter') is not None:
        e += meter(904, 1122, s['meter'])
    if s.get('feedback'):
        e.append(box(150, 470, 760, 640, '', '', border=f'6px dashed {RED}', border_radius='60px'))
    return e


# ---------------------------------------------------------------- P4 믹서: 보컬 모니터로 보내는 양
P4_GEO = {'v': (330, 500, 300, 170, 50), 'd': (150, 560, 320, 230, 60), 'g': (470, 570, 320, 220, 60),
          'd_s': (90, 715, 190, 80, 34), 'g_s': (690, 720, 190, 75, 34)}
P4_ROWS = {'v': 925, 'd': 1040, 'g': 1155}
P4_HX = {'v': 520, 'd': 800, 'g': 780}
P4_DOWN = {'d': 340, 'g': 340}


def p4(s):
    e = []
    e.append(box(54, 414, 900, 390, 'box', '', border='2px solid #d5d8dd'))
    e.append(text(84, 428, 700, 40, s.get('btitle', '보컬 귀에 들리는 소리'), 32, 800, INK))
    e += blobs(s.get('p4', 'buried'), P4_GEO, s.get('pulse'))
    if s.get('notes'):
        e.append(text(400, 452, 160, 40, '♪ ♪ ♪', 36, 900, GREEN, 'center'))
    if s.get('meter') is not None:
        e += meter(912, 780, s['meter'])
    e.append(text(64, 822, 900, 40, '믹서 · 보컬 모니터로 보내는 양 (AUX 샌드)', 30, 800, INK))
    flows = s.get('flows', {'v': 18, 'd': 28, 'g': 26})
    for k, cy in P4_ROWS.items():
        e.append(box(54, cy - 42, 190, 84, 'obj part', NAME[k], font_size='32px', align_items='center'))
        e.append(box(210, cy - 36, 22, 22, 'dot', '', background=COL[k]))
        e.append(box(244, cy - 14, 636, 28, 'gut'))
        if flows[k]:
            e.append(flow(250, cy - flows[k] // 2, 624, flows[k], COL[k]))
    e.append(box(880, 911, 26, 258, 'gut'))
    e.append(box(906, 1026, 110, 28, 'gut'))
    e.append(box(908, 1030, 104, 20, '', '', border_radius='10px', background=MIX))
    for k, x in s.get('ghost', {}).items():
        e.append(box(x, P4_ROWS[k] - 38, 44, 76, '', '', border='3px dashed #8a8f97', border_radius='8px'))
    for k, x in s.get('handles', {}).items():
        e.append(box(x, P4_ROWS[k] - 38, 44, 76, 'cap' + (' pressed' if s.get('press') == k else '')))
    for k, txt, dx in s.get('htags', []):
        e.append(box(s['handles'][k] + dx, P4_ROWS[k] - 22, 120, 44, 'tag', txt, font_size='28px'))
    return e


def frame(s):
    e = []
    if s.get('end'):
        e.append(box(140, 760, 800, 220, 'note', '<div>뮤트 좀 풀어주세요<br><span style="font-size: 40px; color: #cfeadd">unmute_please_</span></div>', font_size='60px', border='0', font_weight='800'))
        return e
    e.append(f'      <div class="t-label{" problem" if s.get("problem") else ""}">모니터 믹스 · 제 소리 좀 더 주세요</div>')
    chk = ' <span style="display: inline-flex; width: 56px; height: 56px; border-radius: 50%; background: #ffbe1a; color: #15171a; font-size: 38px; align-items: center; justify-content: center; vertical-align: 6px">✓</span>' if s.get('check') else ''
    e.append(f'      <div class="t-q">“더 주세요”, <mark>올리면</mark> 될까요?{chk}</div>')
    e.append(box(30, 390, 1020, 900, 'panel', ''))
    e += {'P1': p1, 'P2': p2, 'P3': p3, 'P4': p4}[s['pic']](s)
    e += tags(s.get('tags', []))
    if s.get('qmark'):
        e.append(box(*s['qmark'], 70, 70, 'arr', '?', font_size='48px'))
    if s.get('pointer'):
        e.append(ptr(s['pointer']))
    if s.get('hand'):
        e.append(box(*s['hand'], 70, 70, 'hand', '손'))
    return e


def sub(lines):
    return f'      <div class="sub"><span>{lines[0]}</span><span>{lines[1]}</span></div>'


CUTS = []


def cut(scene, t0, t1, abs0, pic_name, st, subs, narr, move, sound, src):
    CUTS.append(dict(scene=scene, t0=t0, t1=t1, abs0=abs0, pic_name=pic_name, st=st, subs=subs, narr=narr, move=move, sound=sound, src=src))


W402 = '<code>src/content/lessons/w4/02-monitors.mdx</code>'
W403 = '<code>src/content/lessons/w4/03-feedback.mdx</code>'
W602 = '<code>src/content/lessons/w6/02-rehearsal.mdx</code>'
W401 = '<code>src/content/lessons/w4/01-aux-bus.mdx</code>'
W502 = '<code>src/content/lessons/w5/02-eq-controls.mdx</code>'

N1 = '보컬이 제 소리 좀 더 주세요라고 하면, 모니터로 가는 목소리부터 올리고 싶어져요. 정말 올리면 될까요?'
N2 = '보컬 모니터에서는 그 사람을 위해 따로 섞은 소리가 나와요. 목소리와 드럼, 기타가 섞인 소리를 들어 볼게요.'
N3 = '무대는 원래 시끄러워요. 목소리가 작아서가 아니라, 더 큰 드럼과 기타 소리에 묻혀서 잘 안 들리는 거예요.'
N4 = '여기서 목소리를 더 올리면 모니터 소리 전체가 커지고, 하울링이 나기 쉬워져요.'
N5 = '그래서 목소리는 그대로 두고, 그 모니터로 보내는 드럼과 기타의 억스 샌드를 줄여 보세요.'
N6 = '줄이기 전과 줄인 뒤를 이어서 들어 보세요.'
N7 = '목소리는 올리지 않았는데 더 또렷해졌어요. 더 주세요를 받으면, 올리기 전에 그 모니터에서 가리는 소리부터 줄여 보세요.'
N8 = '궁금한 주제가 있으면 댓글로 남겨 주세요.'
CONT = '앞 컷에서 이어짐'

S1a = ['“제 소리 좀 더 주세요”', '<mark>목소리</mark>부터 올리고 싶어요']
S1b = ['정말 <mark>올리면</mark>', '될까요?']
S2a = ['<mark>모니터 믹스</mark>: 그 사람을 위해', '따로 섞은 소리']
S2b = ['목소리·드럼·기타가 섞인', '<mark>지금 들리는 소리</mark>']
S3a = ['무대는 원래', '<mark>시끄러워요</mark>']
S3b = ['목소리가 작아서가 아니라', '다른 소리에 <mark>묻혀서</mark>예요']
S4a = ['목소리를 더 <mark>올리면</mark>', '모니터 전체가 커져요']
S4b = ['<mark>하울링</mark>이', '나기 쉬워져요']
S5a = ['목소리는 <mark>그대로</mark> 두고', '드럼·기타를 <mark>줄여요</mark>']
S5b = ['그 모니터로 보내는', '<mark>AUX 샌드</mark>를 줄여요']
S6a = ['줄이기 전과 <mark>줄인 뒤</mark>', '이어서 들어 보세요']
S6b = ['줄이기 전', '목소리가 <mark>묻혀요</mark>']
S6c = ['줄인 뒤', '목소리가 <mark>또렷해요</mark>']
S7a = ['목소리는 안 올렸는데', '더 <mark>또렷해졌어요</mark>']
S7b = ['“더 주세요”를 받으면', '<mark>올리기 전에</mark>']
S7c = ['<mark>가리는 소리</mark>부터', '줄여 보세요']
S8 = ['궁금한 주제가 있으면', '<mark>댓글</mark>로 남겨 주세요']

P4_ALL = dict(P4_HX)
P4_LOW = {'v': P4_HX['v'], 'd': P4_DOWN['d'], 'g': P4_DOWN['g']}
P4_F_LOW = {'v': 18, 'd': 8, 'g': 8}
GRAEDO = [('v', '그대로', 60)]

# s1 ------------------------------------------------------------------ P1
cut('s1', 0, 2.6, 0.0, 'P1 전체', dict(pic='P1', balloon=True),
    S1a, N1,
    '0.0 질문과 <b>전체 그림(무대와 방송실)</b>이 이미 보인다(썸네일). 왼쪽 위 작은 「귀에 들리는 소리」 칸에서 초록 목소리 덩어리가 드럼·기타 덩어리 뒤에 깔려 「목소리」 글자만 빼꼼 보인다. 무대의 드럼·기타 앰프·보컬 마이크에서 세 색 알갱이가 한 케이블로 방송실 믹서까지 흐르고, 믹서에서 다시 「보컬 모니터로」 가는 케이블을 따라 무대의 모니터로 돌아와 호가 보컬 쪽으로 퍼진다 → 0.3 <b>보컬 말풍선</b> 「제 소리 좀 더 주세요!」가 톡 튀어나와 두 번 흔들린다 → 1.4 보컬 귀의 노란 고리에서 작은 칸까지 노란 점선이 깜빡인다. 조작부는 아직 없다',
    '효과음 톡(0.0). 배경음악 시작', f'{W402} 첫 카드(인용 「제 소리 좀 더 주세요!」)')
cut('s1', 2.6, 5.4, 2.6, 'P1 전체', dict(pic='P1', balloon=True, p1_handles={'v': P1_HX['v']}, p1_ghost={'v': 900}, pointer=P1_MIX, hand=(800, 840)),
    S1a, CONT,
    '2.6 노란 테두리(포인터)가 말풍선에서 방송실 <b>믹서의 「보컬 모니터로 보내는 양」 칸</b>으로 미끄러져 옮겨 간다 → 2.9 그 칸의 목소리 줄에서 작은 손잡이가 솟아오르고 오른쪽에 「올린 자리」 점선 네모가 깜빡인다 → 3.6 손가락이 다가와 손잡이에 닿는다(아직 움직이지 않는다: 올리고 싶은 마음)',
    '나레이션', f'{W402} 「“제 소리 좀 더 주세요”를 받으면」(그 채널에서 그 AUX로 가는 센드를 올린다)')
cut('s1', 5.4, 8.3, 5.4, 'P1 전체', dict(pic='P1', balloon=True, p1_handles={'v': P1_HX['v']}, p1_ghost={'v': 900}, qmark=(870, 740)),
    S1b, CONT,
    '5.4 손가락이 떨어진다 → 5.8 <b>노란 물음표</b>가 점선 네모 위로 튀어 오른다 → 6.6 왼쪽 위 작은 칸의 목소리 덩어리가 드럼·기타 뒤에서 한 번 들썩인다(아직 묻혀 있다)',
    '나레이션(효과음 없음)', W402)
# s2 ------------------------------------------------------------------ P1 -> P2
cut('s2', 0, 2.8, 8.3, 'P1 전체', dict(pic='P1', pointer=P1_MIX, tags=['모니터 믹스: 그 사람을 위해 따로 섞은 소리']),
    S2a, N2,
    '0.0 손잡이·점선 네모·물음표·말풍선이 접힌다 → 0.3 믹서 칸이 노랗게 한 번 빛나고, <b>세 줄의 알갱이가 하나로 섞여 「보컬 모니터로」 케이블을 따라 모니터까지 흘러간다</b>(케이블이 따라 빛난다) → 1.2 딱지 「모니터 믹스: 그 사람을 위해 따로 섞은 소리」',
    '나레이션', f'{W402} 「모니터는 사람마다 따로 섞는다」(용어 모니터 믹스)')
cut('s2', 2.8, 5.6, 11.1, 'P1 전체', dict(pic='P1', pulse=True, pointer=(54, 724, 340, 194), tags=['모니터 믹스: 그 사람을 위해 따로 섞은 소리']),
    S2a, CONT,
    '2.8 <b>소리가 하나씩 켜진다</b>: 보컬 마이크(2.8) → 드럼(3.6) → 기타 앰프(4.4). 켜진 물건이 까딱이고 그 색 알갱이 한 묶음이 케이블 → 믹서 칸의 그 줄 → 모니터 → 호 → 귀로 간다. 같은 순간 작은 칸의 같은 색 덩어리가 한 번 부푼다. 목소리 덩어리는 부풀어도 깔려 있고 드럼·기타 덩어리는 크게 부푼다(그림은 드럼이 켜진 때)',
    '나레이션', f'{W402} 「모니터는 사람마다 따로 섞는다」(채널마다 보내는 양을 따로 정한다)')
cut('s2', 5.6, 8.4, 13.9, 'P1 → P2', dict(pic='P1', targets=[P1_EAR], tags=['목소리·드럼·기타를 본떠 만든 소리']),
    S2b, CONT,
    '5.6 작은 「귀에 들리는 소리」 칸 둘레에 노란 점선 테두리가 그려진다(이 자리로 들어간다) → <b>6.0 그 칸이 제자리에서 커지며 판 전체를 채운다(0.6초)</b>. 나머지 무대·방송실 그림은 칸 뒤로 흐려져 사라진다. 다 커지면 그림 P2(귀에 들리는 소리)가 되고, 오른쪽에 보컬의 머리와 귀가 함께 커져 붙어 있다(어느 귀인지 이어진다). 칸 이름이 「지금 들리는 소리」로 바뀐다 → 6.8 딱지 「목소리·드럼·기타를 본떠 만든 소리」',
    '효과음 휙(6.0, 커지기). 배경음악이 8.2부터 줄어든다', '시험음 설명(레슨 밖 소리 설계, script.md 「소리」)')
cut('s2', 8.4, 10.7, 16.7, 'P2 귀', dict(pic='P2', btitle='지금 들리는 소리', pulse=True, problem=True, tags=['목소리·드럼·기타를 본떠 만든 소리']),
    S2b, '(시험음 A)',
    '8.5 <b>시험음 A</b>(1.8초): 큰 드럼 덩어리가 0.45초마다 부풀었다 줄고 기타 덩어리는 쉬지 않고 떨린다. 초록 목소리 덩어리는 음 셋(0.5초마다)에 맞춰 위로 들썩이지만 끝내 뒤에 깔려 있다. 보컬 귀의 노란 고리가 소리를 따라 뛴다. 제목 라벨 점이 빨강',
    '<b>시험음 A</b>(8.5~10.3, 줄이기 전). 배경음악 끔', '시험음(script.md 「소리」)')
# s3 ------------------------------------------------------------------ P2
cut('s3', 0, 2.4, 19.0, 'P2 귀', dict(pic='P2', pulse=True, problem=True, stage_in=True, pointer=(60, 730, 736, 350)),
    S3a, N3,
    '0.0 배경음악이 돌아온다. 포인터가 <b>드럼·기타 덩어리</b>를 함께 감싼다 → 0.3 보컬 귀 쪽에 「무대 소리」 먹색 점선 둘이 들어오며(무대에서 바로 들리는 생소리) 드럼·기타 덩어리가 한 번 더 부푼다 → 1.4 두 덩어리가 좌우로 흔들린다(시끄럽다)',
    '나레이션', f'{W402} 「무대는 원래 시끄럽다」(드럼, 기타 앰프, 성가대, 웨지 소리가 무대를 채운다)')
cut('s3', 2.4, 5.2, 21.4, 'P2 귀', dict(pic='P2', p2='revealed', problem=True, pointer=(214, 634, 412, 262), tags=['목소리는 작지 않아요']),
    S3b, CONT,
    '2.4 포인터가 <b>목소리 덩어리</b>로 → 2.7 드럼·기타 덩어리가 점선 테두리만 남고 비쳐 보이게 된다: <b>뒤에 깔려 있던 초록 목소리 덩어리가 처음으로 다 보인다</b>(크기는 그대로, 「목소리」 글자가 크게 읽힌다) → 3.4 딱지 「목소리는 작지 않아요」',
    '나레이션', f'{W402} 「무대는 원래 시끄럽다」, {W602} 「말이 먼저, 악기는 받침」(목소리가 묻히지 않을 만큼)')
cut('s3', 5.2, 8.3, 24.2, 'P2 귀', dict(pic='P2', problem=True, pointer=(214, 634, 412, 262), tags=[('묻혔어요', 'red')]),
    S3b, CONT,
    '5.2 드럼·기타 덩어리가 다시 채워지며 양옆에서 목소리 덩어리 위로 미끄러져 덮는다(0.6초). 「목소리」 글자가 가려지고 윗부분만 남는다 → 5.4 딱지가 빨간 「묻혔어요」로 → 6.5 목소리 덩어리가 덮인 채 한 번 들썩인다',
    '나레이션(효과음 없음)', f'{W602} 「말이 먼저, 악기는 받침」(목소리가 묻히지 않을 만큼)')
# s4 ------------------------------------------------------------------ P2 -> P1 -> P3
cut('s4', 0, 1.2, 27.3, 'P2 → P1 → P3', dict(pic='P1', problem=True, targets=[P1_LOOP]),
    S4a, N4,
    '<b>0.0 P2가 왼쪽 위 작은 칸 자리로 줄어들며(0.4초) 전체 그림이 다시 나타난다</b>(돌아온다). 작은 칸 안의 목소리는 여전히 깔려 있다 → 0.5 보컬 마이크와 발밑 모니터를 묶는 자리에 노란 점선 테두리가 그려지고, 마이크 → 케이블 → 믹서 → 「보컬 모니터로」 케이블 → 모니터 → 호 → 마이크로 노란 빛이 한 바퀴 돈다(이 고리를 크게 본다) → <b>0.8 그 자리가 커지며 그림 P3(모니터와 마이크 사이)로 넘어간다(0.4초)</b>',
    '효과음 휙(0.8, 커지기)', f'{W403} 용어 「피드백」(소리가 스피커와 마이크 사이를 도는 고리)')
cut('s4', 1.2, 2.6, 28.5, 'P3 고리', dict(pic='P3', problem=True, handle=P3_HX['v'], meter=5, hand=(220, 860), press=True),
    S4a, CONT,
    '1.2 P3: 오른쪽 위 <b>보컬 마이크</b>, 오른쪽 아래 <b>모니터</b>, 왼쪽에 <b>믹서 조각 「목소리 → 보컬 모니터」 손잡이</b> 하나. 마이크 → 믹서 → 모니터로 초록 알갱이가 홈을 따라 돌고, 모니터에서 큰 호가 마이크 쪽으로 퍼진다(「모니터 소리가 마이크로」). 모니터 옆에 <b>크기 막대</b>가 솟아 다섯 칸(초록) → 1.8 손가락이 올라와 손잡이를 잡는다(손잡이가 눌려 그림자가 짧아진다)',
    '나레이션', f'{W402} 「회중석 소리는 그대로다」(AUX 센드를 올리면 그 모니터만 커진다)')
cut('s4', 2.6, 4.4, 29.9, 'P3 고리', dict(pic='P3', problem=True, hot=True, handle=P3_HX['up'], ghost=P3_HX['v'], meter=8, hand=(400, 860), press=True),
    S4a, CONT,
    '2.8 <b>손가락이 손잡이를 오른쪽으로 180px 민다</b>(0.6초, 처음 자리는 점선 네모). 손잡이 자리에 묶여 같이 바뀐다: <b>고리를 도는 알갱이가 굵어지고(14 → 24px), 모니터의 호가 두꺼워지고, 크기 막대가 여덟 칸까지 차 맨 위 두 칸이 노랑·빨강</b>',
    '효과음 딸깍(2.8, 손잡이를 민다)', f'{W402} 「회중석 소리는 그대로다」(그 모니터만 커진다)')
cut('s4', 4.4, 6.6, 31.7, 'P3 고리', dict(pic='P3', problem=True, hot=True, feedback=True, handle=P3_HX['up'], ghost=P3_HX['v'], meter=8, tags=[('하울링이 나기 쉬워요', 'red')]),
    S4b, CONT,
    '4.4 손가락이 떨어진다. <b>고리 전체가 빨간 점선 테두리로 묶이고 알갱이와 호가 빨갛게 바뀐다</b>(모니터 소리가 마이크로 되돌아가 다시 커지는 고리) → 4.7 딱지 빨간 「하울링이 나기 쉬워요」, 크기 막대 맨 위 칸이 깜빡인다(하울링 소리는 내지 않는다) → 5.8 <b>손잡이가 점선 네모 자리로 되돌아간다</b>(0.4초, 효과음 없음). 알갱이·호·크기 막대(다섯 칸)가 초록으로 돌아오고 빨간 테두리가 걷힌다(그림은 되돌아가기 전)',
    '나레이션(효과음 없음)', f'{W403} 첫 카드(보내는 양을 조금 올리자 「삐-」), 용어 「하울링」「피드백」(스피커 소리가 마이크로 되돌아가 도는 고리), 「모니터를 올려 달라면 자리와 거리부터 본다」, {W502} 「깎기가 먼저다」(올리면 하울링이 나기 쉬워지고 여유가 준다)')
# s5 ------------------------------------------------------------------ P3 -> P1 -> P4
cut('s5', 0, 1.4, 33.9, 'P3 → P1 → P4', dict(pic='P1', targets=[P1_MIX]),
    S5a, N5,
    '<b>0.0 P3가 모니터·마이크 자리로 줄어들며(0.4초) 전체 그림으로 돌아온다.</b> 제목 라벨 점이 노랑으로 → 0.5 방송실 <b>믹서의 「보컬 모니터로 보내는 양」 칸</b> 둘레에 노란 점선 테두리 → <b>0.9 그 칸이 커지며 그림 P4(믹서: 보컬 모니터로 보내는 양)로 넘어간다(0.5초)</b>. 작은 칸의 세 줄이 그대로 굵은 세 줄이 되고, 왼쪽 위 작은 「귀에 들리는 소리」 칸은 P4의 위쪽 칸으로 옮겨 붙는다(조작과 결과를 한 화면에)',
    '효과음 휙(0.9, 커지기)', f'{W402} 「무대는 원래 시끄럽다」(모니터를 키우기 전에 그 모니터에서 다른 소리를 줄여 본다)')
cut('s5', 1.4, 3.0, 35.3, 'P4 믹서', dict(pic='P4', handles=P4_ALL, htags=GRAEDO, meter=5, pointer=(44, 995, 980, 210)),
    S5a, CONT,
    '1.4 P4: 위쪽 「보컬 귀에 들리는 소리」 칸(목소리가 깔려 있다, 오른쪽 끝에 크기 막대 다섯 칸), 아래쪽 <b>믹서 · 보컬 모니터로 보내는 양(AUX 샌드)</b> 세 줄. 세 줄의 홈에서 손잡이가 솟아오른다 → 1.8 목소리 손잡이에 딱지 「그대로」가 붙는다 → 2.2 포인터가 드럼·기타 줄을 감싼다',
    '나레이션', f'{W401} 「AUX 센드: 따로 보내는 양」, {W402} 「무대는 원래 시끄럽다」')
cut('s5', 3.0, 5.0, 36.9, 'P4 믹서', dict(pic='P4', handles={'v': P4_HX['v'], 'd': P4_DOWN['d'], 'g': P4_HX['g']}, ghost={'d': P4_HX['d']}, htags=GRAEDO, meter=4, flows={'v': 18, 'd': 8, 'g': 26}, hand=(340, 1080), press='d', pointer=(44, 995, 980, 90)),
    S5a, CONT,
    '3.2 손가락이 드럼 손잡이를 잡고 <b>왼쪽으로 460px 끌어내린다</b>(0.6초). 손잡이 자리에 묶여 드럼 줄 알갱이가 가늘어지고(28 → 8px), 위쪽 칸의 드럼 덩어리가 줄어 왼쪽 아래 구석으로 물러난다. 크기 막대가 한 칸 준다(그림은 이때) → 4.0 포인터가 기타 줄로, 손가락이 기타 손잡이를 같은 만큼 끌어내린다. 기타 덩어리가 오른쪽 아래로 물러난다',
    '효과음 딸깍(3.2, 드럼), 딸깍(4.0, 기타)', f'{W402} 「무대는 원래 시끄럽다」, {W401} 「AUX 센드: 따로 보내는 양」')
cut('s5', 5.0, 7.3, 38.9, 'P4 믹서', dict(pic='P4', p4='clear', handles=P4_LOW, ghost={'d': P4_HX['d'], 'g': P4_HX['g']}, htags=GRAEDO, meter=3, flows=P4_F_LOW, pointer=(316, 486, 328, 198), tags=[('목소리가 또렷해요', 'green'), '메인 스피커로 가는 양은 그대로']),
    S5b, CONT,
    '5.0 손가락이 내려간다. 위쪽 칸에서 <b>초록 목소리 덩어리가 크기는 그대로인 채 다 드러나고</b> 「목소리」 글자가 읽힌다. 포인터가 목소리 덩어리로 → 5.2 덩어리 테두리에 초록 빛이 한 바퀴 돈다, 딱지 「목소리가 또렷해요」 → 5.6 크기 막대 세 칸(초록, 모니터 전체는 오히려 작아졌다) → 6.2 둘째 딱지 「메인 스피커로 가는 양은 그대로」',
    '효과음 딩(5.2)', f'{W402} 「무대는 원래 시끄럽다」(다른 소리를 줄여 보면 자기 목소리가 또렷해진다), 「회중석 소리는 그대로다」')
# s6 ------------------------------------------------------------------ P4
cut('s6', 0, 3.6, 41.2, 'P4 믹서', dict(pic='P4', btitle='지금 들리는 소리', handles=P4_ALL, ghost={'d': P4_DOWN['d'], 'g': P4_DOWN['g']}, htags=GRAEDO, meter=5, hand=(780, 1080), tags=[('줄이기 전', 'off'), ('줄인 뒤', 'off')]),
    S6a, N6,
    '0.0 딱지 줄이 「줄이기 전」「줄인 뒤」 두 칸(꺼진 회색)으로 바뀐다 → 1.6 <b>손가락이 드럼·기타 손잡이를 한꺼번에 처음 자리(오른쪽)로 되돌린다</b>(0.4초, 줄인 자리는 점선 네모로 남는다). 드럼·기타 덩어리가 다시 커져 목소리를 덮고 크기 막대가 다섯 칸으로(그림은 이때) → 2.4 칸 이름이 「지금 들리는 소리」로',
    '효과음 딸깍(1.6, 되돌림). 배경음악이 3.3부터 줄어든다', W402)
cut('s6', 3.6, 5.4, 44.8, 'P4 믹서', dict(pic='P4', btitle='지금 들리는 소리', problem=True, handles=P4_ALL, ghost={'d': P4_DOWN['d'], 'g': P4_DOWN['g']}, htags=GRAEDO, meter=5, pulse=True, tags=[('줄이기 전', 'red'), ('줄인 뒤', 'off')]),
    S6b, '(시험음 C 앞쪽: 줄이기 전)',
    '3.6 「줄이기 전」 칸이 빨갛게. <b>시험음 C 앞쪽</b>(1.8초): 드럼·기타 덩어리가 소리를 따라 부풀고 목소리 덩어리는 깔린 채 들썩인다. 크기 막대가 다섯 칸 언저리에서 뛴다',
    '<b>시험음 C</b>(3.6~7.55: 줄이기 전 1.8초 + 쉼 0.35초 + 줄인 뒤 1.8초). 배경음악 끔', '시험음(script.md 「소리」)')
cut('s6', 5.4, 7.9, 46.6, 'P4 믹서', dict(pic='P4', btitle='지금 들리는 소리', p4='clear', notes=True, handles=P4_LOW, ghost={'d': P4_HX['d'], 'g': P4_HX['g']}, htags=GRAEDO, meter=3, flows=P4_F_LOW, tags=[('줄이기 전', 'off'), ('줄인 뒤', 'green')]),
    S6c, '(시험음 C 뒤쪽: 줄인 뒤)',
    '5.4 쉼 0.35초 동안 <b>드럼·기타 손잡이가 줄인 자리로 미끄러져 내려간다</b>(손가락 없이, 효과음 없이). 두 덩어리가 구석으로 물러난다 → 5.75 「줄인 뒤」 칸이 초록. 시험음 C 뒤쪽(1.8초): <b>목소리 덩어리가 음마다 뛰고 음표(♪)가 하나씩 떠오른다</b>. 크기 막대 세 칸 언저리',
    '시험음 C 뒤쪽. 시험음 안의 손잡이 움직임에는 효과음을 넣지 않는다', '시험음(script.md 「소리」)')
# s7 ------------------------------------------------------------------ P4 -> P1
cut('s7', 0, 3.2, 49.1, 'P4 → P1', dict(pic='P1', p1='clear', notes=True, arcs='thin', p1_flows={'v': 10, 'd': 4, 'g': 4}, p1_handles={'v': P1_HX['v'], 'd': P1_HX_DOWN['d'], 'g': P1_HX_DOWN['g']}, pointer=P1_EAR),
    S7a, N7,
    '<b>0.0 P4가 믹서 칸 자리로 줄어들며(0.5초) 전체 그림으로 돌아온다.</b> 이번에는 고친 상태다: 믹서 칸의 드럼·기타 손잡이는 왼쪽(줄인 자리), 그 줄의 알갱이는 가늘고, 「보컬 모니터로」 케이블의 알갱이도 가늘어졌다. 모니터 호가 가늘다 → 0.8 포인터가 왼쪽 위 작은 「귀에 들리는 소리」 칸으로: <b>목소리 덩어리가 다 드러나 있고 음표가 떠오른다</b>(처음 0초 화면과 같은 자리, 다른 상태) → 1.8 목소리 손잡이에 올렸던 자리가 점선으로 잠깐 나타났다가 빗금이 그어지며 사라진다(올리지 않았다)',
    '나레이션. 배경음악이 돌아온다', f'{W402} 「무대는 원래 시끄럽다」')
cut('s7', 3.2, 6.4, 52.3, 'P1 전체', dict(pic='P1', p1='clear', arcs='thin', balloon=True, p1_flows={'v': 10, 'd': 4, 'g': 4}, p1_handles={'v': P1_HX['v'], 'd': P1_HX_DOWN['d'], 'g': P1_HX_DOWN['g']}, pointer=P1_BALLOON),
    S7b, CONT,
    '3.2 <b>보컬 말풍선</b> 「제 소리 좀 더 주세요!」가 다시 튀어나온다. 포인터가 말풍선으로 → 4.4 말풍선에서 노란 점선 화살표가 믹서 칸으로 내려와 <b>드럼·기타 줄을 가리킨다</b>(목소리 줄은 건너뛴다)',
    '나레이션', f'{W402} 첫 카드, 「무대는 원래 시끄럽다」')
cut('s7', 6.4, 9.7, 55.5, 'P1 전체', dict(pic='P1', p1='clear', arcs='thin', check=True, p1_flows={'v': 10, 'd': 4, 'g': 4}, p1_handles={'v': P1_HX['v'], 'd': P1_HX_DOWN['d'], 'g': P1_HX_DOWN['g']}, pointer=P1_DG_ROWS, hand=(800, 866)),
    S7c, CONT,
    '6.4 말풍선이 접힌다. 포인터가 믹서 칸의 드럼·기타 줄을 감싼다 → 6.8 손가락이 <b>드럼 손잡이를 한 번 더 살짝 왼쪽으로 밀었다 놓는다</b>(줄이는 쪽을 다시 짚는다) → 8.4 <b>제목 질문 끝에 노란 체크</b>. 작은 칸의 목소리 덩어리에 초록 빛이 돈다',
    '효과음 딩(8.4, 체크)', f'{W402} 「무대는 원래 시끄럽다」(모니터를 키우기 전에 그 모니터에서 다른 소리를 줄여 보면 자기 목소리가 또렷해진다)')
# s8 ------------------------------------------------------------------ 끝 화면
cut('s8', 0, 3.8, 58.8, '끝 화면', dict(end=True), S8, N8,
    '0.0 제목과 전체 그림이 판째로 아래로 가라앉으며 걷히고, 가운데에 계정 이름 「뮤트 좀 풀어주세요 / unmute_please_」가 뜬다(뮤는 넣지 않는다. 기본값) → 0.25 나레이션과 함께 자막 자리에 댓글 한 줄 → 3.3 그대로 선다. 사이트 주소는 넣지 않는다',
    '배경음악이 마지막 0.5초에 줄어든다', '없음(2026-12-12 사용자 결정: 끝에 댓글을 청하는 한 줄)')

EXTRA_STYLE = '''<style>
/* 11편 부품 그림(고침 1, 2026-12-12). 틀의 <style>은 그대로 두고 이 편에서 쓰는 부품만 더했다.
   그림자 세 단은 video/CLAUDE.md 「화면 규칙」의 표와 같다(script.md 「그림자 규칙」). 생성기: tools/gen.py */
.canvas .panel { box-shadow: 0 14px 30px rgba(3, 40, 24, 0.4); }
.canvas .part { background: #fff; border: 3px solid #15171a; border-radius: 24px; padding: 6px; box-shadow: 0 8px 16px rgba(21, 23, 26, 0.22); }
.canvas .box { background: #f1f2f4; border-radius: 30px; }
.canvas .gut { background: #dde1e6; border-radius: 12px; }
.canvas .cap { background: #f1f2f4; border: 3px solid #15171a; border-radius: 8px; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .cap.pressed { box-shadow: 0 2px 4px rgba(21, 23, 26, 0.35); }
.canvas .tag { display: flex; align-items: center; justify-content: center; background: #15171a; color: #fff; border-radius: 24px; font-size: 28px; font-weight: 700; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); white-space: nowrap; }
.canvas .arr { display: flex; align-items: center; justify-content: center; border-radius: 50%; font-weight: 900; background: #ffbe1a; color: #15171a; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .hand { display: flex; align-items: center; justify-content: center; background: #ffe2c2; border: 3px solid #15171a; border-radius: 50%; color: #15171a; font-size: 24px; font-weight: 700; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.cut > header em { font-style: normal; font-weight: 800; color: #0a7548; }
</style>'''

HEAD = '''<header class="doc">
  <h1>11 “더 주세요”, 올리면 될까요? (모니터 믹스 · 가리는 소리 줄이기)</h1>
  <p>스토리보드 · 예상 길이 약 63초 · 컷 25개 · 기획서 <code>script.md</code> · 작성 2026-12-12 · 고침 1 2026-12-12(한 판을 끝까지 두지 않고 설명마다 그림 넷을 오간다)</p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간</th><th>그림</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>
      <tr><td>1 질문</td><td>s1</td><td>0~8.3초</td><td>P1 전체</td><td>「제 소리 좀 더 주세요」를 받으면 목소리부터 올리고 싶다. 정말 올리면 될까?</td></tr>
      <tr><td>2 들리는 소리</td><td>s2</td><td>8.3~19.0초</td><td>P1 → P2</td><td>보컬 모니터는 그 사람을 위해 따로 섞은 소리(모니터 믹스)다. 귀로 들어가 지금 들리는 소리를 들려준다(A)</td></tr>
      <tr><td>3 까닭</td><td>s3</td><td>19.0~27.3초</td><td>P2 귀</td><td>목소리가 작아서가 아니라 더 큰 드럼·기타 소리에 묻혀서 안 들린다</td></tr>
      <tr><td>4 흔한 조작</td><td>s4</td><td>27.3~33.9초</td><td>P2 → P1 → P3</td><td>모니터와 마이크 사이로 가서, 목소리를 더 올리면 고리 전체가 커지고 하울링이 나기 쉬운 것을 본다</td></tr>
      <tr><td>5 할 일</td><td>s5</td><td>33.9~41.2초</td><td>P3 → P1 → P4</td><td>믹서의 보컬 모니터 칸으로 가서, 목소리는 그대로 두고 드럼·기타의 AUX 샌드를 줄인다</td></tr>
      <tr><td>6 들어 보기</td><td>s6</td><td>41.2~49.1초</td><td>P4 믹서</td><td>줄이기 전과 줄인 뒤를 이어서 들려준다(C)</td></tr>
      <tr><td>7 정리</td><td>s7</td><td>49.1~58.8초</td><td>P4 → P1</td><td>전체 그림으로 돌아와 고친 상태를 본다. 「더 주세요」를 받으면 올리기 전에 가리는 소리부터 줄인다</td></tr>
      <tr><td>8 끝 화면</td><td>s8</td><td>58.8~62.6초</td><td>끝 화면</td><td>계정 이름. 「궁금한 주제가 있으면 댓글로 남겨 주세요」 나레이션과 자막</td></tr>
    </tbody>
  </table>
  <p><b>그림 넷.</b> P1 전체(무대와 방송실): 왼쪽 무대에 보컬과 마이크 스탠드, 발밑 모니터, 드럼, 기타 앰프, 왼쪽 위에 작은 「귀에 들리는 소리」 칸. 오른쪽 방송실에 믹서와 그 안의 「보컬 모니터로 보내는 양」 칸(세 줄). 무대의 소리가 한 케이블로 믹서에 가고, 믹서에서 「보컬 모니터로」 케이블이 무대의 모니터로 돌아온다. P1의 세 자리(작은 칸, 모니터·마이크, 믹서 칸)가 각각 아래 세 그림으로 <b>그 자리에서 커진다</b>. P2 귀에 들리는 소리(작은 칸이 판 전체로 커진 것, 오른쪽에 보컬의 귀). P3 모니터와 마이크 사이(마이크 → 믹서의 목소리 손잡이 → 모니터 → 마이크로 도는 고리, 크기 막대). P4 믹서: 보컬 모니터로 보내는 양(AUX 샌드 손잡이 세 줄, 위쪽에 결과인 귀에 들리는 소리 칸과 크기 막대). <b>넘어가기</b>: P1에서 갈 자리에 노란 점선 테두리 → 그 자리가 커지며 다음 그림(0.4~0.6초, 휙). <b>돌아오기</b>: 확대 그림이 제자리로 줄어들며 P1이 다시 나타난다. 덩어리·알갱이 색(초록 목소리, 먹색 드럼, 회색 기타)과 부품 생김새는 네 그림에서 같다. 조작부(밝은 손잡이)는 움직이거나 상태를 알릴 때만 솟아오른다. 판 밖에는 조작부가 없고 판 안에 뮤를 두지 않는다. 딱지는 판 안 맨 아래 한 줄(y 1228~1278). 컷 머리의 초록 글자가 그 컷의 그림이다.</p>
  <ul class="key">
    <li><i style="background: repeating-linear-gradient(135deg, #0a5a38 0 3px, #0a7548 3px 6px)"></i>빗금: 데드존. 비운다</li>
    <li><i style="background: #0a7548; border-right: 2px dashed #fff"></i>점선 오른쪽: 버튼 기둥. 글자를 두지 않는다</li>
    <li><i style="background: #fff; border: 1px solid #cecece; box-shadow: 0 4px 8px rgba(3,40,24,.4)"></i>흰 판: 바탕에서 뜨게 지는 그림자</li>
    <li><i style="background: #fff; border: 2px solid #15171a; box-shadow: 0 3px 5px rgba(21,23,26,.22)"></i>먹색 테두리 상자: 물건 그림(보컬, 마이크, 모니터, 드럼, 기타 앰프, 믹서, 소리 이름 칸)</li>
    <li><i style="background: #f1f2f4; border: 1px solid #15171a; box-shadow: 0 2px 4px rgba(21,23,26,.35)"></i>밝은 손잡이: AUX 샌드(오른쪽일수록 많이 보낸다)</li>
    <li><i style="background: repeating-linear-gradient(90deg, #14c476 0 5px, #dde1e6 5px 8px)"></i>알갱이: 흐르는 소리(초록 목소리, 먹색 드럼, 회색 기타). 굵기 = 보내는 양</li>
    <li><i style="background: #14c476; border-radius: 50%"></i>덩어리: 귀에 들리는 소리 하나(크기 = 크기, 뒤에 깔리면 묻힌 것)</li>
    <li><i style="border: 2px dashed #ffbe1a"></i>노란 점선 테두리: 다음에 커질 자리</li>
    <li><i style="border: 3px solid #ffbe1a; border-radius: 4px"></i>노란 테두리: 포인터(지금 말하는 곳 하나)</li>
    <li><i style="border: 2px dashed #8a8f97"></i>회색 점선 네모: 움직이기 전이나 뒤의 손잡이 자리</li>
    <li><i style="background: #ffe2c2; border: 1px solid #15171a; border-radius: 50%"></i>손: 손가락</li>
  </ul>
</header>'''


def render_cut(i, c):
    body = '\n'.join(frame(c['st']) + [sub(c['subs'])])
    return f'''  <section class="cut">
    <header><b>컷 {i} · <em>{c['pic_name']}</em></b><span>{c['scene']} · {c['t0']}~{c['t1']}초 (전체 {c['abs0']}초~)</span></header>
    <div class="frame"><div class="canvas">
{body}
    </div></div>
    <dl>
      <dt>나레이션</dt><dd>{c['narr']}</dd>
      <dt>움직임</dt><dd>{c['move']}</dd>
      <dt>소리</dt><dd>{c['sound']}</dd>
      <dt>근거</dt><dd>{c['src']}</dd>
    </dl>
  </section>'''


out = TPL.replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 11 모니터 믹스 · 가리는 소리 줄이기</title>')
out = out.replace('</style>\n</head>', '</style>\n' + EXTRA_STYLE + '\n</head>', 1)
start, end = out.index('<header class="doc">'), out.index('</body>')
out = out[:start] + HEAD + '\n\n<main>\n' + '\n'.join(render_cut(i + 1, c) for i, c in enumerate(CUTS)) + '\n</main>\n\n' + out[end:]
OUT.write_text(out)
print('cuts', len(CUTS), 'bytes', len(out))
