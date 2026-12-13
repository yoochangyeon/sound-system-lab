# 13편 스토리보드 생성기(2026-12-13 video-planner, 같은 날 고침 3: 원리를 물결·박자 비유로 네 단계로 나눔).
# 틀(storyboard-template.html)의 <style>을 그대로 두고 컷을 채운다.
# 그림: A 정면(연설대·말하는 사람·구즈넥 둘·믹서 조각), B 위에서 본 모습(거리와 도착 시간),
#       C 파형(C1 공기의 떨림과 파형 → C2 두 파형 더하기 → C3 같은 늦음, 두 음높이), D 빗살 곡선.
# 곡선 값은 src/audio/dsp/comb.ts의 combResponseDb와 같은 식(20·log10|1 + g·e^(−j2πfτ)|)으로 계산한다.
# 돌리기: python3 video/episodes/13-two-mics-comb-filter/tools/gen.py
import math
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[4]
TPL = (ROOT / '.claude/skills/video-storyboard/storyboard-template.html').read_text()
OUT = ROOT / 'video/episodes/13-two-mics-comb-filter/storyboard.html'

INK, GREEN, YEL, RED, MUTED, GRAY = '#15171a', '#14c476', '#ffbe1a', '#f0443c', '#555b64', '#d5d8dd'
ADV07 = 'src/content/lessons/advanced/07-channel-config.mdx'
W101 = 'src/content/lessons/w1/01-sound.mdx'
W602 = 'src/content/lessons/w6/02-rehearsal.mdx'
W403 = 'src/content/lessons/w4/03-feedback.mdx'
USER = '메인·서브: 레슨 근거 없음, 사용자 지시(2026-12-13). 식으로 계산함(골 20·log10(1 − g), g = 0.5 → −6.0 dB)'


def comb_db(f, tau_ms, g=1.0):
    """combResponseDb(f, tau, false, g)와 같은 식. 하나일 때 = 0 dB."""
    w = 2 * math.pi * f * tau_ms / 1000
    re, im = 1 + g * math.cos(w), -g * math.sin(w)
    m = math.hypot(re, im)
    return 20 * math.log10(m) if m > 1e-6 else -120


def st(**s):
    return '; '.join(f"{k.replace('_', '-')}: {v}" for k, v in s.items())


def box(x, y, w, h, cls='', txt='', **s):
    c = f' class="{cls}"' if cls else ''
    return f'      <div{c} style="{st(left=f"{x}px", top=f"{y}px", width=f"{w}px", height=f"{h}px", **s)}">{txt}</div>'


def text(x, y, w, h, t, fs=28, fw=700, color=MUTED, align='left'):
    return box(x, y, w, h, '', t, font_size=f'{fs}px', font_weight=str(fw), color=color, text_align=align,
               line_height=f'{h}px', white_space='nowrap')


def tag(x, y, t, kind='', w=None, h=54):
    w = w or int(len(t) * 28 + 52)
    bg = {'red': RED, 'green': '#0a7548', 'off': GRAY, '': INK}[kind]
    fg = INK if kind == 'off' else '#fff'
    return box(x, y, w, h, 'tag', t, background=bg, color=fg)


def lamp_tag(x, y, t, on):
    return box(x, y, 176, 54, 'mtag', f'<i style="background: {GREEN if on else "#c3c8cf"}"></i>{t}')


def ptr(r, dashed=False):
    x, y, w, h = r
    return box(x, y, w, h, '', '', border=f'6px {"dashed" if dashed else "solid"} {YEL}', border_radius='22px')


def svg(inner):
    return f'      <svg viewBox="0 0 1080 1920" style="left: 0; top: 0; width: 1080px; height: 1920px; overflow: visible">{inner}</svg>'


def comb_path(x0, x1, y0db, pxdb, tau, g, fmax=4000, floor=-24, frac=1.0):
    pts = []
    n = 400
    for i in range(int(n * frac) + 1):
        f = fmax * i / n
        d = max(floor, comb_db(f, tau, g)) if g > 0 else 0
        pts.append(f'{x0 + (x1 - x0) * i / n:.1f},{y0db - d * pxdb:.1f}')
    return 'M' + ' L'.join(pts)


def finger(x, y, pressing=False):
    return box(x, y, 64, 64, 'finger', '손', box_shadow='0 2px 4px rgba(21,23,26,0.35)' if pressing else '0 6px 10px rgba(21,23,26,0.35)')


# ---------------------------------------------------------------- 공용 부품: 믹서 조각과 「들리는 소리」 작은 칸
MIX = (750, 680, 220, 500)   # y 680~1180. 편집 때 20px 왼쪽으로 옮긴 자리(채널 x 810·910)
CH_X = {1: 810, 2: 910}
CAP_Y = {'up': 800, 'mid': 925, 'down': 1050}


def mixer(f2='down', lamp2=False, fing=None, ptr_ch=None, names=False):
    e = [box(*MIX, 'dark part', '', padding='0')]
    e.append(text(770, 694, 120, 36, '믹서', 28, 800, '#fff'))
    for ch in (1, 2):
        x = CH_X[ch]
        on = True if ch == 1 else lamp2
        e.append(box(x - 9, 750, 18, 18, 'dot' if on else '', '', background=GREEN if on else '#4b5058', border_radius='50%'))
        e.append(box(x - 4, 790, 8, 300, '', '', background='#4b5058', border_radius='4px'))
        y = CAP_Y['up' if ch == 1 else f2]
        e.append(box(x - 26, y, 52, 32, 'cap', ''))
        e.append(text(x - 20, 1100, 40, 40, str(ch), 30, 800, '#fff', 'center'))
        if names:
            e.append(text(x - 40, 1136, 80, 36, '메인' if ch == 1 else '서브', 26, 800, YEL if ch == 2 else '#fff', 'center'))
    if ptr_ch:
        e.append(ptr((CH_X[ptr_ch] - 42, 780, 84, 320)))
    if fing:
        ch, y, pressing = fing
        e.append(finger(CH_X[ch] - 62, y + 18, pressing))   # 손은 왼쪽에서(버튼 기둥 밖)
    return e


def mini_box(mode, title='들리는 소리', red=False):
    """mode: flat | comb | None"""
    e = [box(750, 420, 220, 220, 'box', '', border='2px solid #d5d8dd', border_radius='20px')]
    e.append(text(766, 428, 190, 36, title, 28, 800, INK))
    y0 = 545
    e.append(svg(f'<line x1="770" y1="{y0}" x2="952" y2="{y0}" stroke="#c3c8cf" stroke-width="3" stroke-dasharray="8 8"/>'))
    if mode == 'flat':
        e.append(svg(f'<path d="M770,{y0} L952,{y0}" stroke="{GREEN}" stroke-width="7" fill="none" stroke-linecap="round"/>'))
    elif mode == 'comb':
        e.append(svg(f'<path d="{comb_path(770, 952, y0, 2.9, 1.0, 1.0)}" stroke="{RED if red else INK}" stroke-width="5" fill="none"/>'))
    return e


AI = 'AI로 만든 목소리'

# ---------------------------------------------------------------- A 정면
A_TO_B = (230, 600, 360, 200)   # 입과 두 마이크 머리 -> B로 커지는 자리


def fig_a(s):
    e = []
    e.append(box(250, 440, 300, 430, 'obj', '말하는 사람<br><small>3D(지금 영상 그대로)<br>정면, 두 손은 연설대</small>', font_size='32px'))
    e.append(box(180, 850, 440, 330, 'obj wood', '연설대<br><small>나무, 비스듬한 윗판</small>', font_size='34px'))
    g = ''
    for bx, cx, cy, ex, ey in ((232, 318, 712, 306, 734), (568, 482, 712, 494, 734)):
        g += f'<path d="M{bx},876 Q{bx - 34 if bx < 400 else bx + 34},760 {cx},{cy + 10}" stroke="#2b2e33" stroke-width="12" fill="none" stroke-linecap="round"/>'
        g += f'<line x1="{ex}" y1="{ey}" x2="{cx + (cx - ex)}" y2="{cy - (ey - cy)}" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
        g += f'<ellipse cx="{bx}" cy="880" rx="26" ry="10" fill="{INK}"/>'
    g += '<path d="M620,1130 L750,1130 M620,1156 L750,1156" stroke="#6b7079" stroke-width="7" fill="none"/>'
    e.append(svg(g))
    e.append(lamp_tag(60, 690, '마이크 1', True))
    e.append(lamp_tag(584, 760, '마이크 2', s.get('l2', False)))
    if s.get('rings'):
        r = ''
        for (cx, cy) in ((318, 712), (482, 712))[:len(s['rings'])]:
            for rad in (54, 84):
                r += f'<circle cx="{cx}" cy="{cy}" r="{rad}" stroke="{INK}" stroke-width="4" fill="none" opacity="0.5"/>'
        e.append(svg(r))
    e += mini_box(s.get('mini', 'flat'), red=s.get('mini_red', False))
    e += mixer(f2=s.get('f2', 'down'), lamp2=s.get('l2', False), fing=s.get('fing'), names=s.get('names', False))
    if s.get('tagmini'):
        t, k = s['tagmini']
        e.append(tag(750, 650, t, k, w=220, h=50))
    if s.get('q'):
        e.append(box(826, 470, 70, 90, 'qm', '?'))
    if s.get('ptr'):
        e.append(ptr(s['ptr']))
    if s.get('zoom'):
        e.append(ptr(s['zoom'], dashed=True))
    if s.get('chips'):
        x = 54
        for t, k in s['chips']:
            w = int(len(t) * 28 + 52)
            e.append(tag(x, 1204, t, k, w=w, h=50))
            x += w + 12
    if s.get('fake'):
        e.append(tag(560, 1204, AI, 'off', h=50))
    return e


# ---------------------------------------------------------------- B 위에서 본 모습
MOUTH = (530, 770)
B_M1, B_M2 = (420, 930), (720, 980)
B_TO_C = (380, 740, 190, 230)   # 입 → 마이크 1로 가는 길. 이 자리가 커져 C1의 「공기의 떨림」 줄이 된다


def fig_b(s):
    e = [text(70, 408, 400, 40, '위에서 본 모습', 30, 800, INK)]
    e.append(box(330, 470, 400, 160, 'obj', '어깨(위에서)', font_size='30px', border_radius='80px'))
    e.append(box(430, 560, 200, 200, 'obj', '머리<br><small>정수리·귀·코끝</small>', font_size='30px', border_radius='50%'))
    e.append(box(150, 1060, 760, 96, 'obj wood', '연설대 윗면', font_size='30px'))
    g = f'<circle cx="{MOUTH[0]}" cy="{MOUTH[1]}" r="9" fill="{RED}"/>'
    for (bx, by), (cx, cy) in (((300, 1104), B_M1), ((770, 1104), B_M2)):
        g += f'<path d="M{bx},{by} Q{bx},{(by + cy) // 2} {cx},{cy}" stroke="#2b2e33" stroke-width="12" fill="none"/>'
        dx, dy = MOUTH[0] - cx, MOUTH[1] - cy
        L = math.hypot(dx, dy)
        g += f'<line x1="{cx - dx / L * 18:.0f}" y1="{cy - dy / L * 18:.0f}" x2="{cx + dx / L * 26:.0f}" y2="{cy + dy / L * 26:.0f}" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
    lines = s.get('lines', 0)
    for i, (cx, cy) in enumerate((B_M1, B_M2)[:lines]):
        g += f'<line x1="{MOUTH[0]}" y1="{MOUTH[1]}" x2="{cx}" y2="{cy}" stroke="{YEL if i == 0 else "#0a7548"}" stroke-width="6" stroke-dasharray="14 10"/>'
    if s.get('ring'):
        g += f'<circle cx="{MOUTH[0]}" cy="{MOUTH[1]}" r="{s["ring"]}" stroke="{INK}" stroke-width="6" fill="none"/>'
    e.append(svg(g))
    e.append(lamp_tag(200, 900, '마이크 1', s.get('hit1', False)))
    e.append(lamp_tag(764, 900, '마이크 2', s.get('hit2', False)))
    if lines >= 1:
        e.append(tag(260, 790, '가까워요', h=50))
    if lines >= 2:
        e.append(tag(650, 800, '멀어요', h=50))
    if s.get('hit1'):
        e.append(tag(200, 964, '먼저', 'green', h=50))
    if s.get('hit2'):
        e.append(tag(780, 964, '늦게', 'red', h=50))
    if s.get('chip'):
        e.append(tag(54, 1204, '34 cm 더 멀면 → 1 ms 늦게 닿아요', h=54))
    if s.get('zoom'):
        e.append(ptr(B_TO_C, dashed=True))
    return e


# ---------------------------------------------------------------- C 파형
def sine_path(x0, x1, y, amp, P, start, frac=1.0, phase=0.0, fn=None):
    """start에서 시작하는 사인 곡선. fn이 있으면 fn(x)로 값을 준다(더한 소리)."""
    pts = []
    x_end = start + (x1 - start) * frac
    x = start
    while x <= x_end + 0.1:
        v = fn(x) if fn else amp * math.sin(2 * math.pi * (x - start) / P + phase)
        pts.append(f'{x:.0f},{y - v:.1f}')
        x += 3
    return 'M' + ' L'.join(pts) if len(pts) > 1 else ''


def chips_at(items, x=54, y=1204, h=54):
    e = []
    for t, k in items:
        w = int(len(t) * 27 + 52)
        e.append(tag(x, y, t, k, w=w, h=h))
        x += w + 12
    return e


# C1: 공기의 떨림(눌림·풀림) 줄과 그 떨림을 그린 큰 파형 하나
C1 = dict(x0=120, x1=950, P=276, Y=840, A=120, strip=(480, 600))


def fig_c1(s):
    x0, x1, P, Y, A = C1['x0'], C1['x1'], C1['P'], C1['Y'], C1['A']
    sy0, sy1 = C1['strip']
    e = [text(70, 408, 700, 40, '공기의 떨림 → 파형', 30, 800, INK)]
    e.append(box(x0 - 10, sy0 - 10, x1 - x0 + 20, sy1 - sy0 + 20, 'box', '', border='2px solid #d5d8dd', border_radius='18px'))
    g = ''
    shift = s.get('shift', 0)   # 줄이 오른쪽으로 옮겨 간 정도(px)
    u = x0 - P
    while u < x1 + P:
        x = u + shift + 40 * math.sin(2 * math.pi * (u - x0) / P)   # 촘촘한 곳(눌림) = x0 + shift + P/2 + kP
        if x0 <= x <= x1:
            g += f'<line x1="{x:.0f}" y1="{sy0 + 6}" x2="{x:.0f}" y2="{sy1 - 6}" stroke="#7d848d" stroke-width="5" stroke-linecap="round"/>'
        u += 15
    g += f'<line x1="{x0}" y1="{Y}" x2="{x1}" y2="{Y}" stroke="#e3e6ea" stroke-width="3"/>'
    d = s.get('draw', 0)
    if d:
        fn = lambda x: -A * math.cos(2 * math.pi * (x - x0 - shift) / P)   # 마루 = 눌린 곳(줄이 촘촘한 곳) 아래
        g += f'<path d="{sine_path(x0, x1, Y, A, P, x0, d, fn=fn)}" stroke="{GREEN}" stroke-width="8" fill="none"/>'
        if d < 1:
            xp = x0 + (x1 - x0) * d
            g += f'<circle cx="{xp:.0f}" cy="{Y - fn(xp):.0f}" r="14" fill="{YEL}" stroke="{INK}" stroke-width="3"/>'
    crest_x, trough_x = x0 + shift + P * 1.5, x0 + shift + P * 2
    if s.get('crest'):
        g += f'<line x1="{crest_x}" y1="{sy1 + 4}" x2="{crest_x}" y2="{Y - A}" stroke="{YEL}" stroke-width="5" stroke-dasharray="10 8"/>'
        g += f'<circle cx="{crest_x}" cy="{Y - A}" r="15" fill="{YEL}" stroke="{INK}" stroke-width="3"/>'
    if s.get('trough'):
        g += f'<circle cx="{trough_x}" cy="{Y + A}" r="15" fill="{YEL}" stroke="{INK}" stroke-width="3"/>'
    e.append(svg(g))
    e.append(text(x0 + shift + P * 0.5 - 40, sy1 + 14, 80, 36, '눌림', 28, 800, INK, 'center'))
    e.append(text(x0 + shift + P - 40, sy1 + 14, 80, 36, '풀림', 28, 700, MUTED, 'center'))
    if s.get('crest'):
        e.append(tag(crest_x + 26, Y - A - 64, '마루 · 솟은 곳', 'green', h=50))
    if s.get('trough'):
        e.append(tag(trough_x - 120, Y + A + 18, '골 · 꺼진 곳', '', h=50))
    e.append(lamp_tag(54, 1060, '마이크 1', True))
    e += chips_at(s.get('chips', []))
    return e


# C2: 세 줄(마이크 1, 마이크 2, 섞은 소리). 마이크 2는 off px 늦게 시작한다(170 = 떨림 한 번 → 마루끼리, 255 = 한 번 반 → 마루와 골)
ROWS = {1: 580, 2: 760, 3: 990}
WX0, WX1, AMP, P2 = 270, 940, 60, 170


def fig_c2(s):
    off = s.get('off', 170)
    e = [text(70, 408, 640, 40, '두 마이크가 받은 소리 · 믹서에서 더하기', 30, 800, INK)]
    e.append(lamp_tag(54, ROWS[1] - 27, '마이크 1', True))
    e.append(lamp_tag(54, ROWS[2] - 27, '마이크 2', s.get('w2', 0) > 0))
    e.append(box(54, ROWS[3] - 27, 176, 54, 'mtag', '섞은 소리'))
    if s.get('plus'):
        e.append(box(54, 846, 176, 54, 'tag', '믹서에서 ＋', background=INK, color='#fff'))
    g = ''
    for r in (1, 2, 3):
        g += f'<line x1="{WX0}" y1="{ROWS[r]}" x2="{WX1}" y2="{ROWS[r]}" stroke="#e3e6ea" stroke-width="3"/>'
    g += f'<path d="{sine_path(WX0, WX1, ROWS[1], AMP, P2, WX0)}" stroke="{GREEN}" stroke-width="7" fill="none"/>'
    if s.get('w2', 0):
        g += f'<path d="{sine_path(WX0, WX1, ROWS[2], AMP, P2, WX0 + off, s["w2"])}" stroke="{GREEN}" stroke-width="7" fill="none"/>'
    if s.get('w3', 0):
        fn = lambda x: AMP * (math.sin(2 * math.pi * (x - WX0) / P2) + math.sin(2 * math.pi * (x - WX0 - off) / P2))
        col = GREEN if (off / P2) % 1 < 0.25 or (off / P2) % 1 > 0.75 else RED
        g += f'<path d="{sine_path(WX0, WX1, ROWS[3], AMP, P2, WX0 + off, s["w3"], fn=fn)}" stroke="{col}" stroke-width="8" fill="none"/>'
    if s.get('mark'):
        xc = WX0 + off + P2 / 4
        g += f'<line x1="{xc}" y1="{ROWS[1] - 90}" x2="{xc}" y2="{ROWS[2] + 80}" stroke="{YEL}" stroke-width="5" stroke-dasharray="10 8"/>'
        y1 = ROWS[1] - AMP * math.sin(2 * math.pi * (xc - WX0) / P2)
        g += f'<circle cx="{xc}" cy="{y1:.0f}" r="13" fill="{YEL}" stroke="{INK}" stroke-width="3"/><circle cx="{xc}" cy="{ROWS[2] - AMP}" r="13" fill="{YEL}" stroke="{INK}" stroke-width="3"/>'
    if s.get('slide'):
        g += f'<path d="M{WX0 + 170},{ROWS[2] - 100} L{WX0 + 255},{ROWS[2] - 100}" stroke="{INK}" stroke-width="5" marker-end="url(#ah)"/>'
        g += f'<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="{INK}"/></marker></defs>'
    e.append(svg(g))
    e += chips_at(s.get('chips', []))
    return e


# C3: 같은 늦음(자 하나, R px)을 두 음높이에 댄다. 왼쪽 높은 음(떨림 한 번 = R → 한 박), 오른쪽 낮은 음(떨림 한 번 = 2R → 반 박)
R3 = 100
COLS = {'hi': (260, 590, R3), 'lo': (630, 950, 2 * R3)}
R3Y = {1: 610, 2: 800, 3: 1020}
A3 = 55


def col_fig(key, s):
    x0, x1, P = COLS[key]
    g = ''
    for r in (1, 2, 3):
        g += f'<line x1="{x0}" y1="{R3Y[r]}" x2="{x1}" y2="{R3Y[r]}" stroke="#e3e6ea" stroke-width="3"/>'
    show = s.get(key, 0)
    if not show:
        return g
    g += f'<path d="{sine_path(x0, x1, R3Y[1], A3, P, x0)}" stroke="{GREEN}" stroke-width="6" fill="none"/>'
    g += f'<path d="{sine_path(x0, x1, R3Y[2], A3, P, x0 + R3)}" stroke="{GREEN}" stroke-width="6" fill="none"/>'
    # 박 표시: 마이크 1 줄의 마루마다 노란 짧은 막대
    if s.get(key + '_beat'):
        k, xc = 1, x0 + P / 4
        while xc < x1:
            g += f'<line x1="{xc:.0f}" y1="{R3Y[1] - A3 - 34}" x2="{xc:.0f}" y2="{R3Y[1] - A3 - 12}" stroke="{YEL}" stroke-width="8" stroke-linecap="round"/>'
            k += 1
            xc += P
    # 늦음 자(같은 길이 R3)
    g += f'<path d="M{x0},{R3Y[2] - 84} L{x0},{R3Y[2] - 70} L{x0 + R3},{R3Y[2] - 70} L{x0 + R3},{R3Y[2] - 84}" stroke="{YEL}" stroke-width="7" fill="none"/>'
    if s.get(key + '_sum'):
        fn = lambda x: A3 * (math.sin(2 * math.pi * (x - x0) / P) + math.sin(2 * math.pi * (x - x0 - R3) / P))
        g += f'<path d="{sine_path(x0, x1, R3Y[3], A3, P, x0 + R3, fn=fn)}" stroke="{GREEN if key == "hi" else RED}" stroke-width="8" fill="none"/>'
    return g


def fig_c3(s):
    e = []
    e.append(lamp_tag(54, R3Y[1] - 27, '마이크 1', True))
    e.append(lamp_tag(54, R3Y[2] - 27, '마이크 2', True))
    e.append(box(54, R3Y[3] - 27, 176, 54, 'mtag', '섞은 소리'))
    g = col_fig('hi', s) + col_fig('lo', s)
    e.append(svg(g))
    for key, head in (('hi', '높은 음 · 빠른 떨림'), ('lo', '낮은 음 · 느린 떨림')):
        x0, x1, P = COLS[key]
        if s.get(key):
            e.append(text(x0, 428, x1 - x0, 40, head, 28, 800, INK))
            if key == 'hi' and s.get('hi_beat') and not s.get('lo'):
                e.append(text(x0, 470, 300, 32, '노란 막대 = 한 박', 26, 700, MUTED))
            lab = s.get(key + '_lab')
            if lab:
                e.append(text(x0 + R3 + 12, R3Y[2] - 100, 220, 36, lab, 28, 800, INK))
    if s.get('ptr'):
        e.append(ptr(s['ptr']))
    if s.get('hi_chip'):
        e.append(tag(260, 1204, '박자 맞음 → 커져요', 'green', h=54))
    if s.get('lo_chip'):
        e.append(tag(630, 1204, '엇박 → 지워져요', 'red', w=290, h=54))
    if s.get('zoom'):
        e.append(ptr((240, R3Y[3] - 135, 730, 270), dashed=True))
    return e


# ---------------------------------------------------------------- D 빗살 곡선
GX0, GX1, Y0, PXDB = 90, 700, 600, 16.7   # 0~4,000 Hz, 0 dB = y 600, +6 dB = y 500, -24 dB = y 1000


def fx(f):
    return GX0 + (GX1 - GX0) * f / 4000


TEETH = ['반 박', '1박 반', '2박 반', '3박 반']


def fig_d(s):
    tau, gg = s.get('tau', 1.0), s.get('g', 1.0)
    e = [box(54, 414, 690, 770, 'box', '', border='2px solid #d5d8dd', border_radius='20px')]
    e.append(text(74, 426, 640, 40, '섞은 소리 · 음높이마다 크기', 30, 800, INK))
    g = f'<line x1="{GX0}" y1="{Y0}" x2="{GX1}" y2="{Y0}" stroke="#9aa0a8" stroke-width="4" stroke-dasharray="12 10"/>'
    g += f'<line x1="{GX0}" y1="1012" x2="{GX1}" y2="1012" stroke="{INK}" stroke-width="3"/>'
    frac = s.get('draw', 1.0)
    if s.get('fill'):   # 빠진 음: 0 dB 점선 아래로 −6 dB보다 더 파인 곳을 빨갛게 채운다
        n = 400
        seg = []
        for i in range(n + 1):
            f = 4000 * i / n
            d = max(-24, comb_db(f, tau, gg))
            x = GX0 + (GX1 - GX0) * i / n
            if d < -6:
                seg.append((x, Y0 - d * PXDB))
            elif seg:
                pts = ' '.join(f'{a:.0f},{b:.0f}' for a, b in seg)
                g += f'<polygon points="{seg[0][0]:.0f},{Y0 + 6 * PXDB:.0f} {pts} {seg[-1][0]:.0f},{Y0 + 6 * PXDB:.0f}" fill="{RED}" opacity="0.35"/>'
                seg = []
    if frac > 0:
        col = GREEN if gg <= 0.75 else (RED if s.get('red', True) else INK)
        g += f'<path d="{comb_path(GX0, GX1, Y0, PXDB, tau, gg, frac=frac)}" stroke="{col}" stroke-width="7" fill="none" stroke-linejoin="round"/>'
        if frac < 1:
            xp = GX0 + (GX1 - GX0) * frac
            g += f'<circle cx="{xp:.0f}" cy="{Y0 - max(-24, comb_db(4000 * frac, tau, gg)) * PXDB:.0f}" r="14" fill="{YEL}" stroke="{INK}" stroke-width="3"/>'
    if s.get('dots'):
        g += f'<circle cx="{fx(1000):.0f}" cy="{Y0 - 6.02 * PXDB:.0f}" r="18" fill="{GREEN}" stroke="{INK}" stroke-width="3"/>'
        g += f'<circle cx="{fx(500):.0f}" cy="{Y0 + 24 * PXDB:.0f}" r="18" fill="{RED}" stroke="{INK}" stroke-width="3"/>'
    if s.get('teeth'):
        n = s['teeth']
        k = 0
        f = 1000 / (2 * tau)
        while f < 4000 and k < n:
            g += f'<circle cx="{fx(f):.0f}" cy="{Y0 + 24 * PXDB + 26:.0f}" r="11" fill="{RED}"/>'
            f += 1000 / tau
            k += 1
    if s.get('comb'):   # 빗 그림: 등이 아래(y 1040~1062), 살 넷이 위로 솟아 파인 자리 넷의 끝으로 들어간다
        g += f'<rect x="{fx(300):.0f}" y="1040" width="{fx(3700) - fx(300):.0f}" height="22" rx="8" fill="{INK}"/>'
        for f in (500, 1500, 2500, 3500):
            g += f'<rect x="{fx(f) - 8:.0f}" y="930" width="16" height="116" rx="6" fill="{INK}"/>'
    e.append(svg(g))
    if s.get('teeth_lab'):
        for i, t in enumerate(TEETH[:s.get('teeth', 4)]):
            e.append(text(fx(500 + 1000 * i) - 60, 1040, 120, 32, t, 26, 800, RED, 'center'))
    ly = 1084 if (s.get('teeth_lab') or s.get('comb')) else 1024
    e.append(text(GX0, ly, 200, 36, '낮은 음', 28, 700, MUTED))
    e.append(text(GX1 - 160, ly, 160, 36, '높은 음', 28, 700, MUTED, 'right'))
    e.append(text(GX0, ly + 46, 620, 36, '- - 하나일 때 &nbsp; ━ 둘을 섞었을 때', 28, 700, MUTED))
    if s.get('dots'):
        e.append(text(fx(1000) + 22, 470, 60, 36, '①', 30, 800, INK))
        e.append(text(fx(500) + 24, 950, 60, 36, '②', 30, 800, INK))
    if s.get('callout'):
        e.append(tag(240, 900, '1 ms 늦으면 500 Hz부터', h=50))
    if s.get('lost'):
        e.append(tag(fx(1500) + 30, 860, '빠진 음', 'red', h=50))
    if s.get('inset'):
        ang = s['inset']
        e.append(box(750, 420, 220, 220, 'box', '', border='2px solid #d5d8dd', border_radius='20px'))
        e.append(text(766, 428, 190, 36, '위에서', 28, 800, INK))
        hx = 860 + {'mid': 0, 'turn': -18, 'swing': 14}[ang]
        e.append(box(hx - 34, 478, 68, 68, 'obj', '', border_radius='50%', padding='0'))
        nose = {'mid': (hx, 556), 'turn': (hx - 22, 552), 'swing': (hx + 18, 554)}[ang]
        gi = f'<circle cx="{nose[0]}" cy="{nose[1]}" r="6" fill="{RED}"/>'
        for cx, cy in ((810, 610), (922, 618)):
            gi += f'<line x1="{nose[0]}" y1="{nose[1]}" x2="{cx}" y2="{cy}" stroke="{YEL}" stroke-width="4" stroke-dasharray="8 6"/>'
            gi += f'<circle cx="{cx}" cy="{cy}" r="11" fill="{INK}"/>'
        e.append(svg(gi))
    if s.get('mixer'):
        f2, l2, fing, pch = s['mixer']
        e += mixer(f2=f2, lamp2=l2, fing=fing, ptr_ch=pch, names=s.get('names', False))
    e += chips_at(s.get('chips', []), y=1210)
    if s.get('zoom'):
        e.append(ptr(s['zoom'], dashed=True))
    return e


# ---------------------------------------------------------------- 컷
def title(problem=False, check=False):
    q = '<mark>양쪽 마이크</mark>, 왜 얇아질까요?' + (' <span style="color: #ffbe1a">✓</span>' if check else '')
    return [f'      <div class="t-label{" problem" if problem else ""}">연설대 마이크 둘 · 콤 필터</div>',
            f'      <div class="t-q">{q}</div>']


def sub(a, b):
    def m(x):
        while '==' in x:
            x = x.replace('==', '<mark>', 1).replace('==', '</mark>', 1)
        return x
    return f'      <div class="sub"><span>{m(a)}</span><span>{m(b)}</span></div>'


PANEL = '      <div class="panel" style="left: 30px; top: 390px; width: 1020px; height: 900px; padding: 0"></div>'
FIG = {'A': fig_a, 'B': fig_b, 'C1': fig_c1, 'C2': fig_c2, 'C3': fig_c3, 'D': fig_d}

N1 = '연설대 양쪽 마이크를 하나, 둘 같이, 다시 하나 순서로 켜서 들어 볼게요.'
N2 = '둘을 같이 켜면 속이 빈 것처럼 얇아져요. 마이크가 둘인데 왜 그럴까요?'
N3 = '입에서 두 마이크까지의 거리가 조금 달라서, 먼 마이크에는 같은 목소리가 조금 늦게 닿아요.'
N4 = '소리는 공기의 떨림이고, 그 떨림을 그린 선이 파형이에요. 물결처럼 솟은 곳은 마루, 꺼진 곳은 골이에요.'
N5 = '두 마이크 소리는 믹서에서 더해져요. 물결이 만나듯 마루끼리 만나면 커지고, 마루와 골이 만나면 지워져요.'
N6 = '한 번 떠는 걸 한 박으로 치면, 같은 늦음이 이 음에는 한 박, 더 낮은 음에는 반 박이에요. 한 박이면 박자가 맞아 커지고, 반 박이면 엇박이라 지워져요.'
N7 = '낮은 음부터 높은 음까지 늘어놓으면 엇박이 되는 음들이 빗살처럼 줄지어 깎여요. 그래서 빗이라는 뜻의 콤 필터라고 하고, 이 음들이 빠져 목소리가 얇아져요.'
N8 = '고개를 돌리거나 몸을 움직이면 거리 차이가 바뀌어서, 깎이는 자리도 따라 움직여요.'
N9 = '그래서 한쪽을 메인으로 두고, 다른 쪽은 조금 낮춰 서브로 두세요. 크기가 다르면 덜 지워져요.'
N10 = '궁금한 주제가 있으면 댓글로 남겨 주세요.'
CONT = '앞 컷에서 이어짐'
NEW = ' <b>(새 녹음)</b>'
KEEP = ' <small>(녹음 그대로)</small>'

# 장면 시작(초). 그대로 쓰는 녹음은 잰 길이, 새 녹음은 글자 수 ÷ 5.7로 잡은 예상값
S0 = {'s1': 0.0, 's2': 11.1, 's3': 17.57, 's4': 24.83, 's5': 33.33, 's6': 42.03, 's7': 53.53,
      's8': 65.73, 's9': 73.13, 's10': 84.93, 'end': 88.73}

CUTS = [
    # ---------------- s1 소리 먼저 (A) · 녹음 그대로
    dict(sc='s1', t=(0.0, 2.6), fig='A', st=dict(l2=False, f2='down', mini='flat', ptr=(48, 682, 200, 70)),
         sub=('연설대 양쪽 마이크를', '==하나씩, 둘 같이== 들어 봐요'), nar=N1 + KEEP,
         mv='0.0 질문, 정면 그림(3D 말하는 사람, 연설대, 구즈넥 둘), 「들리는 소리」 칸, 믹서 조각(1번 올림, 2번 내림)이 이미 있다(썸네일) → 0.4 노란 테두리가 「마이크 1」 딱지 → 1.6 「마이크 2」 딱지로 미끄러진다. 지금 영상 그대로',
         snd='효과음 톡(0.0). 배경음악 시작', src=f'{ADV07} 「현장에서는」(하나씩 듣고 그다음 같이 들어 본다)'),
    dict(sc='s1', t=(2.6, 6.93), fig='A', st=dict(l2=False, f2='down', mini='flat', fing=(2, 1050, False), fake=True),
         sub=('연설대 양쪽 마이크를', '==하나씩, 둘 같이== 들어 봐요'), nar=CONT,
         mv='2.8 손가락이 2번 페이더 손잡이 왼쪽으로 들어온다 → 5.6 딱지 「AI로 만든 목소리」. 지금 영상 그대로',
         snd='나레이션. 시험음 앞 0.3초에 배경음악을 줄인다', src=ADV07),
    dict(sc='s1', t=(6.93, 8.15), fig='A', st=dict(l2=False, f2='down', mini='flat', rings='1', chips=[('하나', 'green'), ('둘 같이', 'off'), ('다시 하나', 'off')], fake=True),
         sub=('하나 → ==둘 같이== → 다시 하나', 'AI 목소리에 늦은 소리를 섞었어요'), nar='(시험음 A: 하나 1.1초)',
         mv='시험음 동안 마이크 1 머리에 먹색 동심원. 판 아래 칸 「하나」 초록',
         snd='시험음 A 하나(1.1초). 배경음악 끔', src=f'{ADV07} 「직접 들어 보기」'),
    dict(sc='s1', t=(8.15, 9.5), fig='A', st=dict(l2=True, f2='up', mini='comb', mini_red=True, rings='12', fing=(2, 800, True), chips=[('하나', 'off'), ('둘 같이', 'red'), ('다시 하나', 'off')], fake=True),
         sub=('하나 → ==둘 같이== → 다시 하나', 'AI 목소리에 늦은 소리를 섞었어요'), nar='(시험음 A: 둘 같이 1.1초)',
         mv='쉼(0.25초) 동안 손가락이 2번을 올린다 → 두 마이크 머리에 동심원, 「들리는 소리」가 빨간 빗살로. 「둘 같이」 칸 빨강',
         snd='시험음 A 둘 같이(1 ms 늦은 같은 소리를 섞음)', src=f'{ADV07} 「늦은 소리를 섞으면 빗살 모양으로 깎인다」'),
    dict(sc='s1', t=(9.5, 11.1), fig='A', st=dict(l2=False, f2='down', mini='flat', rings='1', fing=(2, 1050, True), chips=[('하나', 'off'), ('둘 같이', 'off'), ('다시 하나', 'green')], fake=True),
         sub=('하나 → ==둘 같이== → 다시 하나', 'AI 목소리에 늦은 소리를 섞었어요'), nar='(시험음 A: 다시 하나 1.1초)',
         mv='쉼 동안 2번을 내린다 → 「들리는 소리」가 다시 초록 곧은 선, 「다시 하나」 칸 초록. 시험음이 끝나면 동심원이 멈춘다',
         snd='시험음 A 다시 하나. 끝나고 배경음악 다시', src=ADV07),
    # ---------------- s2 질문 (A) · 녹음 그대로
    dict(sc='s2', t=(0.0, 3.0), fig='A', prob=True, st=dict(l2=True, f2='up', mini='comb', mini_red=True, fing=(2, 800, True), tagmini=('얇아져요', 'red')),
         sub=('둘을 같이 켜면', '속이 빈 것처럼 ==얇아져요=='), nar=N2 + KEEP,
         mv='0.3 손가락이 2번 페이더를 다시 올린다 → 「들리는 소리」 빨간 빗살 → 1.4 딱지 「얇아져요」. 라벨 점 빨강. 지금 영상 그대로',
         snd='효과음 딸깍(0.3)', src=f'{ADV07} 콤 필터 용어(소리가 얇고 \'통 속\' 같아진다)'),
    dict(sc='s2', t=(3.0, 6.47), fig='A', prob=True, st=dict(l2=True, f2='up', mini='comb', mini_red=True, q=True, zoom=A_TO_B),
         sub=('마이크가 둘인데', '==왜== 더 얇아질까요?'), nar=CONT,
         mv='3.2 손가락이 빠지고 노란 물음표 → 5.6 입과 두 마이크 머리를 묶는 노란 점선 테두리(다음 컷에서 커진다)',
         snd='나레이션', src=ADV07),
    # ---------------- s3 까닭 1단계: 거리 (A → B) · 녹음 그대로
    dict(sc='s3', t=(0.0, 0.8), fig='B', prob=True, st=dict(lines=0),
         sub=('<span class="step">1</span> 입에서 두 마이크까지', '==거리==가 조금 달라요'), nar=N3 + KEEP,
         mv='0.0~0.9 3D 카메라가 정면 → 위로 돌아 B(위에서 본 모습). 지금 영상 그대로. 자막 앞에 단계 번호 1(원리 단계 1~4, 새로 더함)',
         snd='효과음 휙(0.1)', src=f'{ADV07} 「거리가 다르면 늦게 도착한다」'),
    dict(sc='s3', t=(0.8, 3.4), fig='B', prob=True, st=dict(lines=2),
         sub=('<span class="step">1</span> 입에서 두 마이크까지', '==거리==가 조금 달라요'), nar=CONT,
         mv='1.0 마이크 1로 노란 점선 「가까워요」 → 2.2 마이크 2로 초록 점선 「멀어요」(차례로)',
         snd='나레이션', src=ADV07),
    dict(sc='s3', t=(3.4, 5.2), fig='B', prob=True, st=dict(lines=2, ring=194, hit1=True),
         sub=('<span class="step">1</span> 먼 마이크에는', '같은 목소리가 ==늦게== 닿아요'), nar=CONT,
         mv='3.5 입에서 소리 물결 원 하나가 퍼진다 → 4.4 마이크 1에 닿아 「먼저」',
         snd='나레이션', src=ADV07),
    dict(sc='s3', t=(5.2, 7.27), fig='B', prob=True, st=dict(lines=2, ring=283, hit1=True, hit2=True, chip=True, zoom=True),
         sub=('<span class="step">1</span> 먼 마이크에는', '같은 목소리가 ==늦게== 닿아요'), nar=CONT,
         mv='5.3 원이 마이크 2에 닿아 「늦게」 → 원은 멈추고 옅어진다 → 6.0 딱지 「34 cm 더 멀면 → 1 ms 늦게 닿아요」 → <b>6.7 노란 점선 테두리가 입 → 마이크 1로 가는 길을 두른다(고침: 전에는 두 마이크를 둘렀다)</b>',
         snd='나레이션', src=f'{ADV07} 「거리가 다르면 늦게 도착한다」(1 ms에 약 34 cm)'),
    # ---------------- s4 까닭 2단계: 파형 (B → C1) · 새 녹음
    dict(sc='s4', t=(0.0, 1.2), fig='C1', prob=False, st=dict(shift=0, draw=0),
         sub=('<span class="step">2</span> 소리는 공기의 ==떨림==', '눌렸다 풀렸다 해요'), nar=N4 + NEW,
         mv='0.0~0.6 B의 「입 → 마이크 1」 길이 커져 판 전체가 된다(창 넘어가기). 그 길이 그대로 위쪽의 「공기의 떨림」 줄이 된다: 세로 짧은 선(공기)이 촘촘한 곳(눌림)과 성긴 곳(풀림)으로 줄지어 있다. 「마이크 1」 딱지는 왼쪽 아래로 옮겨 앉는다',
         snd='효과음 휙(0.1)', src=f'{W101} 「소리는 공기의 떨림이다」(공기가 눌렸다 풀렸다 하고, 떨림이 옆으로 옮겨 간다)'),
    dict(sc='s4', t=(1.2, 3.9), fig='C1', prob=False, st=dict(shift=40, draw=0.7, chips=[('파형: 소리의 떨림을 그린 선', '')]),
         sub=('<span class="step">2</span> 그 떨림을 그린 선이', '==파형==이에요'), nar=CONT,
         mv='1.2~2.4 「공기의 떨림」 줄의 촘촘한 곳이 오른쪽으로 옮겨 간다(떨림이 옆으로 간다, 그다음 멈춘다) → 2.0~3.6 노란 펜 끝이 그 아래에 초록 파형을 그린다. 촘촘한 곳 바로 아래가 솟고, 성긴 곳 아래가 꺼진다 → 3.2 용어 딱지 「파형: 소리의 떨림을 그린 선」. 움직이는 것은 줄 → 펜 차례로',
         snd='나레이션', src=f'{W101} 「소리는 공기의 떨림이다」「음색은 떨림의 모양이다」'),
    dict(sc='s4', t=(3.9, 6.2), fig='C1', prob=False, st=dict(shift=40, draw=1, crest=True, chips=[('파형: 소리의 떨림을 그린 선', '')]),
         sub=('<span class="step">2</span> 물결처럼 솟은 곳은', '==마루=='), nar=CONT,
         mv='4.1 파형의 가장 높은 곳에 노란 점이 톡 찍히고, 위의 촘촘한 줄(눌림)까지 노란 점선이 이어진다 → 4.6 딱지 「마루 · 솟은 곳」(초록)',
         snd='나레이션', src=f'{W101}(떨림). 「마루·골」은 그림 이름이다(물결의 높은 곳·낮은 곳)'),
    dict(sc='s4', t=(6.2, 8.5), fig='C1', prob=False, st=dict(shift=40, draw=1, crest=True, trough=True, chips=[('파형: 소리의 떨림을 그린 선', '')]),
         sub=('<span class="step">2</span> 꺼진 곳은', '==골=='), nar=CONT,
         mv='6.4 바로 옆 가장 낮은 곳에 노란 점 → 6.8 딱지 「골 · 꺼진 곳」(먹색). 그 뒤 움직임 없이 다음 장면으로',
         snd='나레이션', src=W101),
    # ---------------- s5 까닭 3단계: 더하기 (C1 → C2) · 새 녹음
    dict(sc='s5', t=(0.0, 2.6), fig='C2', prob=False, st=dict(off=170, w2=1, plus=True),
         sub=('<span class="step">3</span> 두 마이크 소리는', '믹서에서 ==더해져요=='), nar=N5 + NEW,
         mv='0.0~0.5 C1의 큰 파형이 줄어들어 맨 위 「마이크 1」 줄이 되고(같은 파형, 같은 초록), 「공기의 떨림」 줄은 접혀 사라진다(한 그림 안의 모양 바꾸기) → 0.7~1.6 「마이크 2」 줄에 같은 파형이 늦게 시작해 그려진다(늦은 만큼 왼쪽이 비어 있다) → 2.0 왼쪽에 먹색 딱지 「믹서에서 ＋」가 톡 나와 두 줄과 「섞은 소리」 줄 사이에 선다',
         snd='효과음 톡(2.0, 「믹서에서 ＋」)', src=f'{ADV07} 「같은 소리를 마이크 두 개로 받으면, 섞을 때 서로를 지울 수 있다」'),
    dict(sc='s5', t=(2.6, 5.0), fig='C2', prob=False, st=dict(off=170, w2=1, w3=1, mark=True, plus=True, chips=[('마루 + 마루 → 커져요', 'green')]),
         sub=('<span class="step">3</span> 마루끼리 만나면', '==커져요=='), nar=CONT,
         mv='2.8 노란 세로 점선이 위아래 줄의 마루를 잇고 두 마루에 노란 점 → 3.3~4.2 「섞은 소리」 줄에 두 배 높이의 초록 파형이 그려진다 → 4.3 딱지 「마루 + 마루 → 커져요」',
         snd='나레이션', src=f'{ADV07} 「아래 마이크의 극성을 뒤집는다」(파형 방향이 같으면 더해진다)'),
    dict(sc='s5', t=(5.0, 6.9), fig='C2', prob=True, st=dict(off=255, w2=1, w3=1, plus=True, slide=True),
         sub=('<span class="step">3</span> 마루와 골이 만나면', '==지워져요=='), nar=CONT,
         mv='5.1~5.7 「마이크 2」 파형이 오른쪽으로 반 번 떨림만큼 미끄러진다(검은 화살표). 같은 순간 「섞은 소리」 줄이 따라 낮아져 납작한 빨간 선이 된다. 움직이는 것은 이 둘(원인과 결과)',
         snd='나레이션', src=f'{ADV07} 「같은 소리를 마이크 두 개로 받으면, 섞을 때 서로를 지울 수 있다」'),
    dict(sc='s5', t=(6.9, 8.7), fig='C2', prob=True, st=dict(off=255, w2=1, w3=1, mark=True, plus=True, chips=[('마루 + 골 → 지워져요', 'red')]),
         sub=('<span class="step">3</span> 마루와 골이 만나면', '==지워져요=='), nar=CONT,
         mv='7.0 노란 점선이 위 줄의 골과 아래 줄의 마루를 잇는다 → 7.5 딱지 「마루 + 골 → 지워져요」(빨강). 제목 라벨 점 빨강',
         snd='나레이션', src=ADV07),
    # ---------------- s6 까닭 4단계: 같은 늦음, 다른 음높이 = 박자 (C2 → C3) · 새 녹음
    dict(sc='s6', t=(0.0, 2.8), fig='C3', prob=False, st=dict(hi=1, hi_beat=1),
         sub=('<span class="step">4</span> 한 번 떨림을', '==한 박==으로 치면'), nar=N6 + NEW,
         mv='0.0~0.6 C2의 세 줄이 왼쪽 칸(「높은 음 · 빠른 떨림」)으로 좁아진다. 「마이크 2」는 다시 떨림 한 번만큼 늦은 자리로 돌아오고, 「섞은 소리」 줄은 비워 둔다. 두 시작점 사이에 노란 「늦음」 꺾쇠 → 0.9~1.5 「마이크 1」 줄의 마루마다 노란 짧은 막대(박)가 왼쪽부터 하나씩 톡톡 선다',
         snd='나레이션(효과음 없음: 한 그림 안의 모양 바꾸기)', src=f'{W101} 「높이는 1초에 떠는 횟수다」(많이 떨수록 높은 소리)'),
    dict(sc='s6', t=(2.8, 5.0), fig='C3', prob=False, st=dict(hi=1, hi_beat=1, hi_lab='늦음 = 한 박', ptr=(250, 690, 140, 150)),
         sub=('<span class="step">4</span> 같은 늦음이 이 음에는', '==한 박=='), nar=CONT,
         mv='2.9 노란 실선 테두리가 왼쪽 「늦음」 꺾쇠를 두른다 → 3.4 그 옆에 「늦음 = 한 박」. 꺾쇠의 길이가 박 막대 사이 한 칸과 같다',
         snd='나레이션', src=f'{ADV07} 콤 필터 출처 주석(1 ms 늦으면 1/(2×지연) = 500 Hz에서 처음 지워진다. 한 박 = 1,000 Hz에서는 마루끼리)'),
    dict(sc='s6', t=(5.0, 7.4), fig='C3', prob=False, st=dict(hi=1, hi_beat=1, hi_lab='늦음 = 한 박', lo=1, lo_beat=1, lo_lab='늦음 = 반 박', ptr=(620, 690, 140, 150)),
         sub=('<span class="step">4</span> 더 낮은 음에는', '==반 박=='), nar=CONT,
         mv='5.1~5.9 오른쪽 칸(「낮은 음 · 느린 떨림」)에 「마이크 1」「마이크 2」 파형이 차례로 그려진다(떨림 한 번이 왼쪽의 두 배 길이) → 6.0 왼쪽 꺾쇠가 같은 길이 그대로 오른쪽 「마이크 2」 줄로 미끄러져 와 앉고 테두리가 따라온다 → 6.4 박 막대와 「늦음 = 반 박」. 같은 꺾쇠가 박 한 칸의 절반이다',
         snd='나레이션', src=f'{W101}(낮은 음은 덜 떤다), {ADV07} 출처 주석(1 ms 늦으면 500 Hz에서 처음 지워진다)'),
    dict(sc='s6', t=(7.4, 9.4), fig='C3', prob=False, st=dict(hi=1, hi_beat=1, hi_lab='늦음 = 한 박', hi_sum=1, lo=1, lo_beat=1, lo_lab='늦음 = 반 박', hi_chip=True),
         sub=('<span class="step">4</span> 한 박이면 박자가 맞아', '==커져요=='), nar=CONT,
         mv='7.5~8.2 왼쪽 「섞은 소리」 줄에 두 배 높이의 초록 파형이 그려진다 → 8.4 왼쪽 칸 아래 딱지 「박자 맞음 → 커져요」(초록)',
         snd='나레이션', src=f'{ADV07} 「아래 마이크의 극성을 뒤집는다」(방향이 같으면 더해진다)'),
    dict(sc='s6', t=(9.4, 11.5), fig='C3', prob=True, st=dict(hi=1, hi_beat=1, hi_lab='늦음 = 한 박', hi_sum=1, lo=1, lo_beat=1, lo_lab='늦음 = 반 박', lo_sum=1, hi_chip=True, lo_chip=True, zoom=True),
         sub=('<span class="step">4</span> 반 박이면 ==엇박==이라', '지워져요'), nar=CONT,
         mv='9.5~10.1 오른쪽 「섞은 소리」 줄에 납작한 빨간 선이 그려진다 → 10.2 딱지 「엇박 → 지워져요」(빨강), 라벨 점 빨강 → 10.9 두 「섞은 소리」 줄을 묶는 노란 점선 테두리(다음 컷에서 커진다)',
         snd='나레이션', src=f'{ADV07} 콤 필터 출처 주석(첫 상쇄는 늦음이 한 번 떨림의 절반일 때)'),
    # ---------------- s7 이름과 답: 빗살 = 콤 필터, 그래서 얇아진다 (C3 → D) · 새 녹음
    dict(sc='s7', t=(0.0, 1.0), fig='D', prob=True, st=dict(draw=0, dots=True),
         sub=('낮은 음부터 높은 음까지', '==늘어놓으면=='), nar=N7 + NEW,
         mv='0.0~0.6 C3의 두 「섞은 소리」 줄 자리가 커져 D로 넘어간다. 왼쪽(높은 음, 커짐)이 초록 점 ①, 오른쪽(낮은 음, 지워짐)이 빨간 점 ②로 빈 눈금에 내려앉는다(②가 ①보다 왼쪽 = 더 낮은 음)',
         snd='효과음 휙(0.1)', src=f'{W101}(많이 떨수록 높은 소리), {ADV07}'),
    dict(sc='s7', t=(1.0, 4.3), fig='D', prob=True, st=dict(draw=0.62, dots=True),
         sub=('낮은 음부터 높은 음까지', '==늘어놓으면=='), nar=CONT,
         mv='1.1~3.9 노란 펜 끝이 낮은 음부터 곡선을 그린다(2.8초, combResponseDb(f, 1 ms)). 두 점을 지나며 솟았다 파이기를 되풀이한다',
         snd='나레이션', src=f'{ADV07} 「늦은 소리를 섞으면 빗살 모양으로 깎인다」'),
    dict(sc='s7', t=(4.3, 6.6), fig='D', prob=True, st=dict(draw=1, teeth=4, teeth_lab=True, callout=True),
         sub=('엇박이 되는 음들이', '==빗살==처럼 깎여요'), nar=CONT,
         mv='4.4 파인 자리 바닥에 빨간 점이 왼쪽부터 하나씩(0.15초 간격, 넷), 점마다 아래에 「반 박」「1박 반」「2박 반」「3박 반」 → 5.6 첫 파인 자리 옆에 딱지 「1 ms 늦으면 500 Hz부터」',
         snd='나레이션', src=f'{ADV07} 「1 ms 늦으면 500 Hz 부근이 먼저 사라지고」, 출처 주석(지연 주기의 절반에서 첫 상쇄, 그 뒤 같은 간격). 「1박 반」 등은 같은 식에서 나온 자리(1,500·2,500·3,500 Hz)'),
    dict(sc='s7', t=(6.6, 9.3), fig='D', prob=True, st=dict(draw=1, comb=True, chips=[('콤 필터(Comb filter): 빗살처럼 깎임', '')]),
         sub=('빗이라는 뜻의', '==콤 필터=='), nar=CONT,
         mv='6.7~7.2 빨간 점·박 이름·500 Hz 딱지가 걷히고, 곡선 아래에서 먹색 빗 그림이 올라온다. 빗살 넷이 파인 자리 넷의 끝으로 쏙 들어간다(빗살 = 파인 자리) → 7.6 판 아래 용어 딱지 「콤 필터(Comb filter): 빗살처럼 깎임」',
         snd='나레이션', src=f'{ADV07} 콤 필터 용어. 「콤 = 빗」은 영어 낱말 뜻(레슨 밖, 「확인할 것」)'),
    dict(sc='s7', t=(9.3, 12.2), fig='D', prob=True, st=dict(draw=1, teeth=4, fill=True, lost=True, chips=[('콤 필터(Comb filter): 빗살처럼 깎임', '')]),
         sub=('이 음들이 빠져', '목소리가 ==얇아져요=='), nar=CONT,
         mv='9.4 빗 그림이 걷히고 파인 자리 안이 옅은 빨강으로 채워진다(빠진 음) → 10.0 딱지 「빠진 음」. 처음 질문 「왜 얇아질까요?」의 답',
         snd='나레이션', src=f'{ADV07} 콤 필터 용어(소리가 얇고 \'통 속\' 같아진다)'),
    # ---------------- s8 움직이면 (D + 위에서 작은 칸) · 녹음 그대로(옛 s6), 시험음 B 뺌
    dict(sc='s8', t=(0.0, 2.6), fig='D', prob=True, st=dict(draw=1, tau=1.0, inset='mid'),
         sub=('고개를 돌리면', '==거리 차이==가 바뀌어요'), nar=N8 + KEEP + ' <small>(옛 s6)</small>',
         mv='0.3 오른쪽 위에 B를 줄인 「위에서」 작은 칸(3D 머리)이 톡 나온다. 빨간 채움·딱지는 걷힌다 → 1.2 머리가 왼쪽으로 돈다(0.8초). 지금 영상 그대로',
         snd='효과음 톡(0.3)', src=f'{ADV07} 「거리가 다르면 늦게 도착한다」'),
    dict(sc='s8', t=(2.6, 5.0), fig='D', prob=True, st=dict(draw=1, tau=0.62, inset='turn', chips=[('깎이는 자리가 움직여요', 'red')]),
         sub=('깎이는 자리가 움직여', '소리가 ==휙휙== 바뀌어요'), nar=CONT,
         mv='2.7 머리가 돈 만큼 빗살이 미끄러지며 간격이 바뀐다(늦음 1.0 → 0.6 ms, 머리와 같은 값) → 4.0 딱지 「깎이는 자리가 움직여요」',
         snd='나레이션', src=f'{ADV07} 「늦음이 길수록 더 낮은 주파수부터 깎인다」, 「직접 들어 보기」 2단계'),
    dict(sc='s8', t=(5.0, 7.4), fig='D', prob=True, st=dict(draw=1, tau=1.45, inset='swing', chips=[('깎이는 자리가 움직여요', 'red')]),
         sub=('깎이는 자리가 움직여', '소리가 ==휙휙== 바뀌어요'), nar=CONT,
         mv='<b>고침: 시험음 B를 뺐다.</b> 5.0~6.8 머리가 좌우로 한 번 흔들리고 빗살이 같은 식(τ 0.6 → 1.45 → 1.0 ms)으로 오간다 → 6.8 늦음 1.0 ms 자리에서 멈춘다',
         snd='배경음악 그대로(시험음 없음)', src=f'{ADV07} 「직접 들어 보기」'),
    # ---------------- s9 할 일 (D → A) · 녹음 그대로(옛 s7)
    dict(sc='s9', t=(0.0, 3.2), fig='D', prob=True, st=dict(draw=1, tau=1.0, mixer=('up', True, None, 1), names=True),
         sub=('한쪽은', '==메인==으로 두고'), nar=N9 + KEEP + ' <small>(옛 s7)</small>',
         mv='0.2 「위에서」 칸이 접히고 믹서 조각이 솟는다(A와 같은 자리) → 0.8 노란 테두리가 1번(이름 「메인」)을 두른다 → 2.0 테두리가 2번으로. 지금 영상 그대로',
         snd='나레이션', src=USER),
    dict(sc='s9', t=(3.2, 5.6), fig='D', prob=False, st=dict(draw=1, tau=1.0, g=0.5, mixer=('mid', True, (2, 925, True), None), names=True),
         sub=('다른 쪽은 조금 낮춰', '==서브==로 두세요'), nar=CONT,
         mv='3.35 손가락이 2번을 가운데까지(−6 dB) 내린다. 같은 순간 빗살이 얕아지고 초록이 된다(페이더 값 = 곡선의 g) → 손가락이 빠진다',
         snd='효과음 딸깍(3.35)', src=USER),
    dict(sc='s9', t=(5.6, 7.73), fig='D', prob=False, st=dict(draw=1, tau=1.0, g=0.5, mixer=('mid', True, None, None), names=True, chips=[('작은 물결은 큰 물결을 다 못 지워요', 'green')]),
         sub=('크기가 다르면', '덜 ==지워져요=='), nar=CONT,
         mv='<b>고침: 딱지를 물결 비유로 바꿨다</b>(전 「서브를 6 dB 낮추면 → 덜 지워져요」). 6.3 딱지 「작은 물결은 큰 물결을 다 못 지워요」(초록). 라벨 점 노랑',
         snd='효과음 딩(6.3)', src=f'{USER}. 「작은 물결」은 s5의 물결 비유를 이어 쓴 것(크기 1 : 0.5면 마루와 골이 만나도 절반이 남는다)'),
    dict(sc='s9', t=(7.73, 10.2), fig='D', prob=False, st=dict(draw=1, tau=1.0, g=0.5, mixer=('mid', True, None, None), names=True, chips=[('둘 같이', 'off'), ('메인·서브', 'green'), (AI, 'off')]),
         sub=('둘 같이 → ==메인·서브==', 'AI 목소리에 늦은 소리를 섞었어요'), nar='(시험음 C: 둘 같이 1.1초 → 메인·서브 1.1초)',
         mv='시험음 앞에서 2번이 같은 크기로 올라가 깊은 빨간 빗살 → 쉼 동안 서브로 내려와 얕은 초록 빗살. 지금 영상 그대로',
         snd='시험음 C(둘 같이 → 메인·서브). 배경음악 끔', src=USER),
    dict(sc='s9', t=(10.2, 11.8), fig='A', check=True, st=dict(l2=True, f2='mid', mini='flat', names=True),
         sub=('크기가 다르면', '덜 ==지워져요=='), nar=CONT,
         mv='10.2~10.8 D가 「들리는 소리」 칸 자리로 줄어들며 A로 돌아온다(믹서는 제자리) → 10.95 제목 끝 노란 체크. 지금 영상 그대로',
         snd='효과음 딩(10.95)', src=ADV07),
    # ---------------- s10 끝 화면 · 녹음 그대로(옛 s8)
    dict(sc='s10', t=(0.0, 3.8), fig='END', st={},
         sub=('궁금한 주제가 있으면', '==댓글==로 남겨 주세요'), nar=N10 + KEEP + ' <small>(옛 s8)</small>',
         mv='0.0 그림과 제목이 판째로 가라앉으며 걷히고 가운데에 계정 이름 「뮤트 좀 풀어주세요 / unmute_please_」. 사이트 주소·뮤 없음',
         snd='배경음악이 마지막 0.5초에 줄어든다', src='없음(2026-12-12 사용자 결정: 끝에 댓글을 청하는 말)'),
]

EXTRA_STYLE = """<style>
/* 13편 부품 그림(2026-12-13). 틀의 <style>은 그대로 두고 이 편에서 쓰는 부품만 더했다.
   그림자 세 단은 video/CLAUDE.md 「화면 규칙」의 표와 같다(script.md 「그림자 규칙」). 생성기: tools/gen.py */
.canvas .panel { box-shadow: 0 14px 30px rgba(3, 40, 24, 0.4); }
.canvas .part { box-shadow: 0 8px 16px rgba(21, 23, 26, 0.22); }
.canvas .dark.part { border-radius: 24px; }
.canvas .obj { flex-direction: column; border-radius: 24px; padding: 6px; font-size: 32px; line-height: 1.25; }
.canvas .obj small { font-size: 26px; font-weight: 600; color: #555b64; }
.canvas .obj.wood { background: rgba(217, 168, 119, 0.55); border-color: #8a5a33; }
.canvas .box { background: #fff; }
.canvas .tag { display: flex; align-items: center; justify-content: center; border-radius: 26px; font-size: 28px; font-weight: 700; white-space: nowrap; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .mtag { display: flex; align-items: center; gap: 10px; padding: 0 16px; background: #fff; color: #15171a; border: 3px solid #15171a; border-radius: 27px; font-size: 28px; font-weight: 800; white-space: nowrap; box-shadow: 0 8px 16px rgba(21, 23, 26, 0.22); }
.canvas .mtag i { width: 18px; height: 18px; border-radius: 50%; }
.canvas .cap { background: #e9ecef; border: 3px solid #15171a; border-radius: 8px; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .finger { display: flex; align-items: center; justify-content: center; background: #fde4d3; border: 3px solid #7a4636; border-radius: 50%; color: #7a4636; font-size: 26px; font-weight: 800; }
.canvas .qm { display: flex; align-items: center; justify-content: center; background: #ffbe1a; color: #15171a; border-radius: 50%; font-size: 64px; font-weight: 900; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .end { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.canvas .sub .step { display: inline-flex; align-items: center; justify-content: center; width: 52px; height: 52px; margin-right: 12px; border-radius: 50%; background: #fff; color: #0a7548; font-size: 34px; font-weight: 900; vertical-align: 4px; }
</style>"""


def cut_html(i, c):
    a, b = c['t']
    s0 = S0[c['sc']]
    el = []
    if c['fig'] == 'END':
        el.append(box(120, 760, 840, 300, 'end', '<b style="font-size: 72px; font-weight: 800">뮤트 좀 풀어주세요</b><span style="font-size: 44px; color: #cfeadd">unmute_please_</span>'))
    else:
        el += title(c.get('prob', False), c.get('check', False))
        el.append(PANEL)
        el += [x for x in FIG[c['fig']](c['st']) if x]
    el.append(sub(*c['sub']))
    figname = {'A': 'A 정면', 'B': 'B 위에서', 'C1': 'C1 떨림과 파형', 'C2': 'C2 더하기', 'C3': 'C3 박자', 'D': 'D 빗살 곡선', 'END': '끝 화면'}[c['fig']]
    return f'''  <section class="cut">
    <header><b>컷 {i}</b><span>{c['sc']} · {a:.2f}~{b:.2f}초 (전체 {s0 + a:.1f}~{s0 + b:.1f}) · {figname}</span></header>
    <div class="frame"><div class="canvas">
{chr(10).join(el)}
    </div></div>
    <dl>
      <dt>나레이션</dt><dd>{c['nar']}</dd>
      <dt>움직임</dt><dd>{c['mv']}</dd>
      <dt>소리</dt><dd>{c['snd']}</dd>
      <dt>근거</dt><dd>{c['src']}</dd>
    </dl>
  </section>'''


PLAN_ROWS = [
    ('1 소리 먼저', 's1', '0~11.1초', 'A 정면', '하나 → 둘 같이 → 다시 하나를 들려준다(시험음 A). 녹음 그대로'),
    ('2 질문', 's2', '11.1~17.6초', 'A 정면', '둘을 같이 켜면 얇아진다. 왜? 녹음 그대로'),
    ('3 원리 1 거리', 's3', '17.6~24.8초', 'A → B 위에서', '먼 마이크에 같은 목소리가 늦게 닿는다. 녹음 그대로'),
    ('4 원리 2 파형', 's4', '24.8~33.3초', 'B → C1', '<b>새로</b> 소리 = 공기의 떨림, 그린 선 = 파형, 물결처럼 마루·골'),
    ('5 원리 3 더하기', 's5', '33.3~42.0초', 'C1 → C2', '<b>새로</b> 믹서에서 더해진다. 마루 + 마루 = 커짐, 마루 + 골 = 지워짐(물결)'),
    ('6 원리 4 박자', 's6', '42.0~53.5초', 'C2 → C3', '<b>새로</b> 한 번 떨림 = 한 박. 같은 늦음이 높은 음에는 한 박(맞음), 낮은 음에는 반 박(엇박)'),
    ('7 이름과 답', 's7', '53.5~65.7초', 'C3 → D', '<b>새로</b> 엇박인 음들이 빗살처럼 깎인다 = 콤 필터(빗), 그래서 얇아진다'),
    ('8 움직이면', 's8', '65.7~73.1초', 'D(+ 위에서)', '고개를 돌리면 빗살이 움직인다. 녹음 그대로(옛 s6), 시험음 B 뺌'),
    ('9 할 일', 's9', '73.1~84.9초', 'D → A', '메인·서브. 시험음 C. 녹음 그대로(옛 s7), 딱지만 물결 비유로'),
    ('10 끝 화면', 's10', '84.9~88.7초', '끝 화면', '계정 이름 + 댓글 한 줄. 녹음 그대로(옛 s8)'),
]


def main():
    head = TPL.split('<body>')[0].replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 13 양쪽 마이크, 왜 얇아질까요?</title>')
    head = head.replace('</head>', EXTRA_STYLE + '\n</head>')
    rows = '\n'.join(f'      <tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td><td>{e}</td></tr>' for a, b, c, d, e in PLAN_ROWS)
    doc = f'''<body>

<header class="doc">
  <h1>13 양쪽 마이크, 왜 얇아질까요? (콤 필터 · 연설대 양쪽 구즈넥)</h1>
  <p>스토리보드 · 고침 3(2026-12-13): 원리를 네 단계(거리 → 파형 → 더하기 → 박자)로 나누고 물결·박자·빗 비유로 풀었다 · 예상 길이 약 89초 · 컷 {len(CUTS)}개 · 그림 A 정면 → B 위에서 → C1 떨림과 파형 → C2 더하기 → C3 박자 → D 빗살 곡선 → A · 기획서 <code>script.md</code> · 생성기 <code>tools/gen.py</code></p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간</th><th>그림</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>
{rows}
    </tbody>
  </table>
  <ul class="key">
    <li><i style="background: repeating-linear-gradient(135deg, #0a5a38 0 3px, #0a7548 3px 6px)"></i>빗금: 데드존. 비운다</li>
    <li><i style="background: #0a7548; border-right: 2px dashed #fff"></i>점선 오른쪽: 버튼 기둥. 글자를 두지 않는다</li>
    <li><i style="background: #fff; border: 1px solid #cecece"></i>흰 판: 그림을 그리는 판</li>
    <li><i style="background: #fff; border: 2px dashed #8a8a8a"></i>점선 상자: 물건 그림 자리(사람·연설대는 지금 영상의 3D 그대로)</li>
    <li><i style="background: #ffbe1a"></i>노란 글자: 핵심 단어 · 노란 실선 테두리: 지금 짚는 곳 · 노란 점선 테두리: 다음에 커질 자리</li>
    <li>자막 앞 흰 동그라미 1~4: 원리 단계 번호(s3~s6)</li>
    <li>곡선은 <code>combResponseDb</code>와 같은 식으로 계산한 실제 모양(가로 0~4,000 Hz, 세로 +6 ~ −24 dB)</li>
  </ul>
</header>

<main>
{chr(10).join(cut_html(i + 1, c) for i, c in enumerate(CUTS))}
</main>

</body>
</html>
'''
    OUT.write_text(head + doc)
    print(OUT, len(CUTS), 'cuts')


if __name__ == '__main__':
    main()
