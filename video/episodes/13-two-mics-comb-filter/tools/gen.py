# 13편 스토리보드 생성기(2026-12-13 video-planner). 틀(storyboard-template.html)의 <style>을 그대로 두고 컷을 채운다.
# 그림 넷: A 정면(연설대·말하는 사람·구즈넥 둘·믹서 조각), B 위에서 본 모습(거리와 도착 시간), C 파형 겹치기, D 빗살 곡선.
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
MIX = (770, 680, 220, 500)   # y 680~1180. 판 아래 딱지 줄(y 1204~)을 비워 둔다
CH_X = {1: 830, 2: 930}
CAP_Y = {'up': 800, 'down': 1050}


def mixer(f1='up', f2='down', lamp1=True, lamp2=False, fing=None, ptr2=False):
    e = [box(*MIX, 'dark part', '', padding='0')]
    e.append(text(790, 694, 120, 36, '믹서', 28, 800, '#fff'))
    for ch in (1, 2):
        x = CH_X[ch]
        on = lamp1 if ch == 1 else lamp2
        e.append(box(x - 9, 750, 18, 18, 'dot' if on else '', '', background=GREEN if on else '#4b5058', border_radius='50%'))
        e.append(box(x - 4, 790, 8, 300, '', '', background='#4b5058', border_radius='4px'))
        y = CAP_Y[f1 if ch == 1 else f2]
        e.append(box(x - 26, y, 52, 32, 'cap', ''))
        e.append(text(x - 20, 1110, 40, 40, str(ch), 30, 800, '#fff', 'center'))
    if ptr2:
        e.append(ptr((CH_X[2] - 42, 780, 84, 320)))
    if fing:
        ch, y, pressing = fing
        e.append(finger(CH_X[ch] + 18, y + 10, pressing))
    return e


def mini_box(mode, title='들리는 소리', red=False):
    """mode: flat | comb | None"""
    e = [box(770, 420, 220, 220, 'box', '', border='2px solid #d5d8dd', border_radius='20px')]
    e.append(text(786, 428, 190, 36, title, 28, 800, INK))
    y0 = 545
    e.append(svg(f'<line x1="790" y1="{y0}" x2="972" y2="{y0}" stroke="#c3c8cf" stroke-width="3" stroke-dasharray="8 8"/>'))
    if mode == 'flat':
        e.append(svg(f'<path d="M790,{y0} L972,{y0}" stroke="{GREEN}" stroke-width="7" fill="none" stroke-linecap="round"/>'))
    elif mode == 'comb':
        e.append(svg(f'<path d="{comb_path(790, 972, y0, 2.9, 1.0, 1.0)}" stroke="{RED if red else INK}" stroke-width="5" fill="none"/>'))
    return e


# ---------------------------------------------------------------- A 정면
A_TO_B = (230, 600, 360, 200)   # 입과 두 마이크 머리 -> B로 커지는 자리


def fig_a(s):
    e = []
    # 말하는 사람(3D 모델 자리)과 연설대
    e.append(box(250, 440, 300, 430, 'obj', '말하는 사람<br><small>3D(09편 모델)<br>정면, 두 손은 연설대</small>', font_size='32px'))
    e.append(box(180, 850, 440, 330, 'obj wood', '연설대<br><small>나무, 비스듬한 윗판</small>', font_size='34px'))
    # 구즈넥 둘: 받침 → 휘는 목 → 마이크 머리(입 쪽을 본다)
    g = ''
    for bx, cx, cy, ex, ey in ((232, 318, 712, 306, 734), (568, 482, 712, 494, 734)):
        g += f'<path d="M{bx},876 Q{bx - 34 if bx < 400 else bx + 34},760 {cx},{cy + 10}" stroke="#2b2e33" stroke-width="12" fill="none" stroke-linecap="round"/>'
        g += f'<line x1="{ex}" y1="{ey}" x2="{cx + (cx - ex)}" y2="{cy - (ey - cy)}" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
        g += f'<ellipse cx="{bx}" cy="880" rx="26" ry="10" fill="{INK}"/>'
    # 케이블: 연설대 뒤에서 나와 믹서로(바닥에 붙은 선, 그림자 없음)
    g += '<path d="M620,1130 L770,1130 M620,1156 L770,1156" stroke="#6b7079" stroke-width="7" fill="none"/>'
    e.append(svg(g))
    if s.get('pin'):
        e.append(box(372, 700, 30, 30, '', '', background=INK, border_radius='8px', box_shadow='0 6px 10px rgba(21,23,26,0.35)'))
        e.append(tag(60, 600, '핀 마이크', 'green' if s.get('pin_on') else ''))
        e.append(svg(f'<line x1="250" y1="628" x2="372" y2="712" stroke="{YEL}" stroke-width="5" stroke-dasharray="10 8"/>'))
    e.append(lamp_tag(60, 690, '마이크 1', s.get('l1', True)))
    e.append(lamp_tag(584, 760, '마이크 2', s.get('l2', False)))
    if s.get('rings'):
        r = ''
        for (cx, cy) in ((318, 712), (482, 712))[:len(s['rings'])]:
            for rad in (54, 84):
                r += f'<circle cx="{cx}" cy="{cy}" r="{rad}" stroke="{INK}" stroke-width="4" fill="none" opacity="0.5"/>'
        e.append(svg(r))
    e += mini_box(s.get('mini', 'flat'), red=s.get('mini_red', False))
    if s.get('mixer', True):
        e += mixer(f2=s.get('f2', 'down'), lamp2=s.get('l2', False), fing=s.get('fing'), ptr2=s.get('ptr2', False))
    if s.get('tagmini'):
        t, k = s['tagmini']
        e.append(tag(770, 650, t, k, w=220, h=50))
    if s.get('q'):
        e.append(box(846, 470, 70, 90, 'qm', '?'))
    if s.get('ptr'):
        e.append(ptr(s['ptr']))
    if s.get('zoom'):
        e.append(ptr(s['zoom'], dashed=True))
    if s.get('chips'):
        x = 54
        for t, k in s['chips']:
            w = int(len(t) * 28 + 52)
            e.append(tag(x, 1270 - 66, t, k, w=w, h=50))
            x += w + 12
    if s.get('fake'):
        e.append(tag(574, 1204, '목소리를 본떠 만든 소리', 'off', h=50))
    return e


# ---------------------------------------------------------------- B 위에서 본 모습
MOUTH = (530, 770)
B_M1, B_M2 = (420, 930), (720, 980)
B_TO_C = (200, 880, 740, 160)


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


# ---------------------------------------------------------------- C 파형 겹치기
ROWS = {1: 540, 2: 720, 3: 950}
WX0, WX1, SHIFT, AMP = 270, 940, 170, 60


def wave(row, P, start, frac=1.0, kind=None):
    pts = []
    x_end = start + (WX1 - start) * frac
    x = start
    while x <= x_end:
        if kind == 'sum':
            v = AMP * (math.sin(2 * math.pi * (x - WX0) / P) + math.sin(2 * math.pi * (x - WX0 - SHIFT) / P))
        else:
            v = AMP * math.sin(2 * math.pi * (x - start) / P)
        pts.append(f'{x:.0f},{ROWS[row] - v:.1f}')
        x += 3
    return 'M' + ' L'.join(pts) if len(pts) > 1 else ''


def fig_c(s):
    ex = s.get('ex', 1)
    P = 170 if ex == 1 else 340
    e = [text(70, 408, 640, 40, f'두 마이크가 받은 소리 · 음 {"①" if ex == 1 else "②"}', 30, 800, INK)]
    e.append(lamp_tag(54, ROWS[1] - 27, '마이크 1', True))
    e.append(lamp_tag(54, ROWS[2] - 27, '마이크 2', True))
    e.append(box(54, ROWS[3] - 27, 176, 54, 'mtag', '섞은 소리'))
    g = ''
    for r in (1, 2, 3):
        g += f'<line x1="{WX0}" y1="{ROWS[r]}" x2="{WX1}" y2="{ROWS[r]}" stroke="#e3e6ea" stroke-width="3"/>'
    d1, d2, d3 = s.get('w1', 1), s.get('w2', 1), s.get('w3', 0)
    if d1:
        g += f'<path d="{wave(1, P, WX0, d1)}" stroke="{GREEN}" stroke-width="7" fill="none"/>'
    if d2:
        g += f'<path d="{wave(2, P, WX0 + SHIFT, d2)}" stroke="{GREEN}" stroke-width="7" fill="none"/>'
        g += f'<path d="M{WX0},{ROWS[2] - 92} L{WX0},{ROWS[2] - 76} L{WX0 + SHIFT},{ROWS[2] - 76} L{WX0 + SHIFT},{ROWS[2] - 92}" stroke="{YEL}" stroke-width="6" fill="none"/>'
    if d3:
        col = GREEN if ex == 1 else RED
        g += f'<path d="{wave(3, P, WX0 + SHIFT, d3, "sum")}" stroke="{col}" stroke-width="8" fill="none"/>'
    if s.get('mark'):
        xc = WX0 + SHIFT + P / 4
        g += f'<line x1="{xc}" y1="{ROWS[1] - 90}" x2="{xc}" y2="{ROWS[2] + 80}" stroke="{YEL}" stroke-width="5" stroke-dasharray="10 8"/>'
        y1 = ROWS[1] - AMP if ex == 1 else ROWS[1] + AMP
        g += f'<circle cx="{xc}" cy="{y1}" r="13" fill="{YEL}" stroke="{INK}" stroke-width="3"/><circle cx="{xc}" cy="{ROWS[2] - AMP}" r="13" fill="{YEL}" stroke="{INK}" stroke-width="3"/>'
    e.append(svg(g))
    if d2:
        e.append(text(WX0 + 40, ROWS[2] - 132, 120, 36, '늦음', 28, 800, INK))
    if s.get('mark'):
        xc = WX0 + SHIFT + P / 4
        e.append(text(xc + 20, (ROWS[1] - AMP - 30) if ex == 1 else (ROWS[1] + AMP - 10), 90, 36, '마루' if ex == 1 else '골', 28, 800, INK))
        e.append(text(xc + 20, ROWS[2] - AMP - 30, 90, 36, '마루', 28, 800, INK))
    if s.get('arrow'):
        e.append(text(560, ROWS[3] - 150, 80, 40, '▼', 34, 800, INK, 'center'))
    x = 54
    for t, k in s.get('chips', []):
        w = int(len(t) * 27 + 52)
        e.append(tag(x, 1204, t, k, w=w, h=54))
        x += w + 12
    if s.get('zoom'):
        e.append(ptr((240, ROWS[3] - 140, 720, 280), dashed=True))
    return e


# ---------------------------------------------------------------- D 빗살 곡선
GX0, GX1, Y0, PXDB = 90, 700, 600, 16.7   # 0~4,000 Hz, 0 dB = y 600, +6 dB = y 500, -24 dB = y 1000


def fx(f):
    return GX0 + (GX1 - GX0) * f / 4000


def fig_d(s):
    tau, gg = s.get('tau', 1.0), s.get('g', 1.0)
    e = [box(54, 414, 690, 770, 'box', '', border='2px solid #d5d8dd', border_radius='20px')]
    e.append(text(74, 426, 640, 40, '섞은 소리 · 음높이마다 크기', 30, 800, INK))
    g = f'<line x1="{GX0}" y1="{Y0}" x2="{GX1}" y2="{Y0}" stroke="#9aa0a8" stroke-width="4" stroke-dasharray="12 10"/>'
    g += f'<line x1="{GX0}" y1="1012" x2="{GX1}" y2="1012" stroke="{INK}" stroke-width="3"/>'
    frac = s.get('draw', 1.0)
    if frac > 0:
        col = GREEN if gg == 0 else (RED if s.get('red', True) else INK)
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
    e.append(svg(g))
    e.append(text(GX0, 1024, 200, 36, '낮은 음', 28, 700, MUTED))
    e.append(text(GX1 - 160, 1024, 160, 36, '높은 음', 28, 700, MUTED, 'right'))
    e.append(text(GX0, 1074, 620, 36, '- - 하나일 때 &nbsp; ━ 둘을 섞었을 때', 28, 700, MUTED))
    if s.get('dots'):
        e.append(text(fx(1000) + 22, 470, 60, 36, '①', 30, 800, INK))
        e.append(text(fx(500) + 24, 950, 60, 36, '②', 30, 800, INK))
    if s.get('callout'):
        e.append(tag(240, 930, '1 ms 늦으면 500 Hz부터', h=50))
    if s.get('inset'):
        ang = s['inset']
        e.append(box(770, 420, 220, 220, 'box', '', border='2px solid #d5d8dd', border_radius='20px'))
        e.append(text(786, 428, 190, 36, '위에서', 28, 800, INK))
        hx = 880 + {'mid': 0, 'turn': -18, 'swing': 14}[ang]
        e.append(box(hx - 34, 478, 68, 68, 'obj', '', border_radius='50%', padding='0'))
        nose = {'mid': (hx, 556), 'turn': (hx - 22, 552), 'swing': (hx + 18, 554)}[ang]
        gi = f'<circle cx="{nose[0]}" cy="{nose[1]}" r="6" fill="{RED}"/>'
        for cx, cy in ((830, 610), (942, 618)):
            gi += f'<line x1="{nose[0]}" y1="{nose[1]}" x2="{cx}" y2="{cy}" stroke="{YEL}" stroke-width="4" stroke-dasharray="8 6"/>'
            gi += f'<circle cx="{cx}" cy="{cy}" r="11" fill="{INK}"/>'
        e.append(svg(gi))
    if s.get('mixer'):
        f2, l2, fing, p2 = s['mixer']
        e += mixer(f2=f2, lamp2=l2, fing=fing, ptr2=p2)
    if s.get('chips'):
        x = 54
        for t, k in s['chips']:
            w = int(len(t) * 27 + 52)
            e.append(tag(x, 1210, t, k, w=w, h=54))
            x += w + 12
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
FIG = {'A': fig_a, 'B': fig_b, 'C': fig_c, 'D': fig_d}

N1 = '연설대 양쪽 마이크를 하나, 둘 같이, 다시 하나 순서로 켜서 들어 볼게요.'
N2 = '둘을 같이 켜면 속이 빈 것처럼 얇아져요. 마이크가 둘인데 왜 그럴까요?'
N3 = '입에서 두 마이크까지의 거리가 조금 달라서, 먼 마이크에는 같은 목소리가 조금 늦게 닿아요.'
N4 = '파형은 소리가 떨리는 모양을 그린 선이에요. 늦은 소리와 섞으면 마루끼리 만나는 음높이는 커지고, 마루와 골이 만나는 음높이는 지워져요.'
N5 = '낮은 음부터 높은 음까지 늘어놓으면 지워진 자리가 빗살처럼 줄지어 생겨요. 이것을 콤 필터라고 해요.'
N6 = '고개를 돌리거나 몸을 움직이면 거리 차이가 바뀌어서, 깎이는 자리도 따라 움직여요.'
N7 = '그래서 같은 목소리를 받는 마이크는 하나만 올리고, 다른 하나는 페이더를 내려 두세요. 핀 마이크와 연설대 마이크를 같이 켤 때도 같아요.'
N8 = '궁금한 주제가 있으면 댓글로 남겨 주세요.'
CONT = '앞 컷에서 이어짐'

S0 = {'s1': 0.0, 's2': 10.0, 's3': 15.9, 's4': 23.3, 's5': 34.3, 's6': 42.4, 's7': 51.6, 's8': 62.3, 'end': 66.7}

CUTS = [
    # ---------------- s1 소리 먼저 (A)
    dict(sc='s1', t=(0.0, 2.6), fig='A', st=dict(l2=False, f2='down', mini='flat', ptr=(48, 682, 200, 70)),
         sub=('연설대 양쪽 마이크를', '==하나씩, 둘 같이== 들어 봐요'), nar=N1,
         mv='0.0 질문, 정면 그림(말하는 사람, 연설대, 구즈넥 둘), 「들리는 소리」 칸, 믹서 조각(1번 페이더 올림, 2번 내림)이 이미 있다(썸네일) → 0.4 노란 테두리가 「마이크 1」 딱지를 두른다(1번 불 초록) → 1.6 테두리가 「마이크 2」 딱지로 미끄러져 간다(2번 불은 꺼진 회색)',
         snd='효과음 톡(0.0). 배경음악 시작', src=f'{ADV07} 「현장에서는」(하나씩 듣고 그다음 같이 들어 본다)'),
    dict(sc='s1', t=(2.6, 5.85), fig='A', st=dict(l2=False, f2='down', mini='flat', fing=(2, 1050, False), fake=True),
         sub=('연설대 양쪽 마이크를', '==하나씩, 둘 같이== 들어 봐요'), nar=CONT,
         mv='2.8 손가락이 믹서 조각의 2번 페이더 손잡이 옆으로 들어온다(아직 밀지 않는다) → 4.6 딱지 「목소리를 본떠 만든 소리」가 톡 나온다. 테두리는 걷힌다',
         snd='나레이션. 4.9쯤 배경음악이 줄어든다(시험음 앞)', src=ADV07),
    dict(sc='s1', t=(5.85, 7.1), fig='A', st=dict(l2=False, f2='down', mini='flat', rings='1', chips=[('하나', 'green'), ('둘 같이', 'off'), ('다시 하나', 'off')], fake=True),
         sub=('하나 → ==둘 같이== → 다시 하나', '본떠 만든 목소리예요'), nar='(시험음 A: 하나 1.1초)',
         mv='5.85 시험음이 시작되면 마이크 1 머리에 먹색 동심원이 퍼진다. 「들리는 소리」의 초록 곧은 선이 소리에 맞춰 살짝 굵어진다. 판 아래 칸 「하나」가 초록으로 켜진다',
         snd='시험음 A 앞 1.1초(마이크 하나). 배경음악 끔', src=f'{ADV07} 「직접 들어 보기」'),
    dict(sc='s1', t=(7.1, 8.45), fig='A', st=dict(l2=True, f2='up', mini='comb', mini_red=True, rings='12', fing=(2, 800, True), chips=[('하나', 'off'), ('둘 같이', 'red'), ('다시 하나', 'off')], fake=True),
         sub=('하나 → ==둘 같이== → 다시 하나', '본떠 만든 목소리예요'), nar='(시험음 A: 둘 같이 1.1초)',
         mv='6.95 쉼(0.25초) 동안 손가락이 2번 페이더를 위로 민다(0.25초, 그림자 짧아짐) → 2번 불 초록, 「마이크 2」 딱지 불 초록 → 7.2 두 마이크 머리에 동심원. 「들리는 소리」의 선이 빨간 빗살 곡선으로 바뀐다(이빨이 파인다). 「둘 같이」 칸 빨강',
         snd='시험음 A 가운데 1.1초(둘 같이, 1 ms 늦은 같은 소리를 섞음). 효과음 없음(시험음 안)', src=f'{ADV07} 「늦은 소리를 섞으면 빗살 모양으로 깎인다」'),
    dict(sc='s1', t=(8.45, 10.0), fig='A', st=dict(l2=False, f2='down', mini='flat', rings='1', fing=(2, 1050, True), chips=[('하나', 'off'), ('둘 같이', 'off'), ('다시 하나', 'green')], fake=True),
         sub=('하나 → ==둘 같이== → 다시 하나', '본떠 만든 목소리예요'), nar='(시험음 A: 다시 하나 1.1초)',
         mv='8.3 쉼 동안 손가락이 2번 페이더를 끌어내린다 → 2번 불 꺼짐 → 8.55 「들리는 소리」가 다시 초록 곧은 선. 「다시 하나」 칸 초록. 9.7 시험음이 끝나면 동심원이 멈춘다',
         snd='시험음 A 끝 1.1초(다시 하나). 9.95 배경음악 다시 켬', src=ADV07),
    # ---------------- s2 질문 (A)
    dict(sc='s2', t=(0.0, 2.9), fig='A', prob=True, st=dict(l2=True, f2='up', mini='comb', mini_red=True, fing=(2, 800, True), tagmini=('얇아져요', 'red')),
         sub=('둘을 같이 켜면', '속이 빈 것처럼 ==얇아져요=='), nar=N2,
         mv='0.3 손가락이 2번 페이더를 다시 올린다(딸깍) → 2번 불 초록 → 0.6 「들리는 소리」가 빨간 빗살 곡선으로 → 1.4 그 칸 아래에 빨간 딱지 「얇아져요」. 제목 라벨 점이 빨강. 시험음 칸 셋과 「본떠 만든 소리」 딱지는 걷힌다',
         snd='효과음 딸깍(0.3)', src=f'{ADV07} 콤 필터 용어(소리가 얇고 \'통 속\' 같아진다)'),
    dict(sc='s2', t=(2.9, 5.9), fig='A', prob=True, st=dict(l2=True, f2='up', mini='comb', mini_red=True, q=True, zoom=A_TO_B),
         sub=('마이크가 둘인데', '==왜== 더 얇아질까요?'), nar=CONT,
         mv='3.2 손가락이 빠지고 「들리는 소리」 칸 위에 노란 물음표가 튀어 오른다 → 5.2 입과 두 마이크 머리를 묶는 노란 점선 테두리가 그려진다(0.3초, 다음 컷에서 이 자리가 커진다)',
         snd='나레이션', src=ADV07),
    # ---------------- s3 까닭 1: 거리 (A → B)
    dict(sc='s3', t=(0.0, 0.8), fig='B', prob=True, st=dict(lines=0),
         sub=('입에서 두 마이크까지', '==거리==가 조금 달라요'), nar=N3,
         mv='0.0~0.6 A의 점선 테두리 자리가 판 전체로 커지며 B로 넘어간다. 커지는 동안 그 자리의 그림이 「위에서 본 모습」으로 돌아눕는다(머리 정수리, 어깨, 연설대 윗면, 구즈넥 둘). 같은 마이크 딱지 「마이크 1」「마이크 2」가 같은 자리 순서로 이어진다',
         snd='효과음 휙(0.1)', src=f'{ADV07} 「거리가 다르면 늦게 도착한다」'),
    dict(sc='s3', t=(0.8, 3.4), fig='B', prob=True, st=dict(lines=2),
         sub=('입에서 두 마이크까지', '==거리==가 조금 달라요'), nar=CONT,
         mv='1.0 입(빨간 점)에서 마이크 1로 노란 점선이 그어지고 「가까워요」 → 2.2 마이크 2로 초록 점선이 그어지고 「멀어요」(차례로, 한 번에 선 하나)',
         snd='나레이션', src=f'{ADV07} 「거리가 다르면 늦게 도착한다」(같은 기타를 30 cm·1 m 마이크로 받으면 먼 마이크에 늦게 닿는다)'),
    dict(sc='s3', t=(3.4, 5.2), fig='B', prob=True, st=dict(lines=2, ring=194, hit1=True),
         sub=('먼 마이크에는', '같은 목소리가 ==늦게== 닿아요'), nar=CONT,
         mv='3.5 입에서 먹색 원 하나(소리 물결)가 퍼진다(반지름이 지나온 거리) → 4.4 원이 마이크 1에 닿는 순간 1번 불이 켜지고 「먼저」(초록)',
         snd='나레이션', src=ADV07),
    dict(sc='s3', t=(5.2, 7.4), fig='B', prob=True, st=dict(lines=2, ring=283, hit1=True, hit2=True, chip=True, zoom=True),
         sub=('먼 마이크에는', '같은 목소리가 ==늦게== 닿아요'), nar=CONT,
         mv='5.3 원이 더 퍼져 마이크 2에 닿고 2번 불과 「늦게」(빨강) → 원은 멈추고 옅어진다 → 6.0 딱지 「34 cm 더 멀면 → 1 ms 늦게 닿아요」 → 7.0 두 마이크를 묶는 노란 점선 테두리(다음 컷에서 커진다)',
         snd='나레이션', src=f'{ADV07} 「거리가 다르면 늦게 도착한다」(1 ms에 약 34 cm, 출처 주석: 20 °C 공기 343 m/s)'),
    # ---------------- s4 까닭 2: 파형 (B → C)
    dict(sc='s4', t=(0.0, 0.8), fig='C', prob=True, st=dict(ex=1, w1=0.0, w2=0.0),
         sub=('==파형==: 소리가 떨리는', '모양을 그린 선'), nar=N4,
         mv='0.0~0.6 B의 점선 테두리(두 마이크) 자리가 커져 C로 넘어간다. 「마이크 1」「마이크 2」 딱지가 그대로 왼쪽 줄 이름이 된다(같은 딱지, 같은 순서). 세 줄의 가는 바닥선이 깔린다',
         snd='효과음 휙(0.1)', src=W101 + ' 「소리는 공기의 떨림이다」「음색은 떨림의 모양이다」'),
    dict(sc='s4', t=(0.8, 3.7), fig='C', prob=True, st=dict(ex=1, w1=1, w2=1, chips=[('파형: 소리가 떨리는 모양을 그린 선', '')]),
         sub=('==파형==: 소리가 떨리는', '모양을 그린 선'), nar=CONT,
         mv='0.9 마이크 1 줄에 초록 파형이 펜 끝(노란 점)을 따라 왼쪽에서 그려진다(1.0초) → 1.6 용어 딱지 → 2.2 마이크 2 줄에 같은 파형이 늦음만큼 오른쪽에서 시작해 그려진다. 두 시작점 사이에 노란 「늦음」 꺾쇠',
         snd='나레이션', src=f'{W101}(떨림), {ADV07} 「거리가 다르면 늦게 도착한다」'),
    dict(sc='s4', t=(3.7, 7.2), fig='C', prob=False, st=dict(ex=1, w1=1, w2=1, w3=1, mark=True, arrow=True, chips=[('파형: 소리가 떨리는 모양을 그린 선', ''), ('마루 + 마루 → 커져요', 'green')]),
         sub=('마루끼리 만나면', '==커져요=='), nar=CONT,
         mv='3.9 노란 세로 점선이 위아래 줄의 마루(가장 높은 곳)를 잇고 두 마루에 노란 점 → 5.0 「섞은 소리」 줄에 두 배 높이의 초록 파형이 그려진다 → 6.0 딱지 「마루 + 마루 → 커져요」(초록). 제목 옆 「음 ①」',
         snd='나레이션', src=f'{ADV07} 「아래 마이크의 극성을 뒤집는다」(파형 방향이 같으면 더해진다)'),
    dict(sc='s4', t=(7.2, 11.0), fig='C', prob=True, st=dict(ex=2, w1=1, w2=1, w3=1, mark=True, arrow=True, zoom=True, chips=[('파형: 소리가 떨리는 모양을 그린 선', ''), ('마루 + 골 → 지워져요', 'red')]),
         sub=('마루와 골이 만나면', '==지워져요=='), nar=CONT,
         mv='7.3 위아래 파형이 더 느린 떨림(음 ②, 낮은 음)으로 늘어난다(0.5초, 늦음 꺾쇠는 그대로 같은 길이) → 8.0 노란 점선이 위 줄의 골(가장 낮은 곳)과 아래 줄의 마루를 잇는다 → 8.8 「섞은 소리」 줄의 선이 납작한 빨간 줄이 된다 → 9.4 딱지 「마루 + 골 → 지워져요」(빨강) → 10.4 「섞은 소리」 줄을 묶는 노란 점선 테두리',
         snd='나레이션', src=f'{ADV07} 콤 필터 출처 주석(첫 상쇄는 늦음이 한 번 떨림의 절반일 때, 1/(2×지연))'),
    # ---------------- s5 이름: 콤 필터 (C → D)
    dict(sc='s5', t=(0.0, 1.0), fig='D', prob=True, st=dict(draw=0, dots=True),
         sub=('지워진 자리가', '==빗살==처럼 줄지어 생겨요'), nar=N5,
         mv='0.0~0.6 C의 「섞은 소리」 줄이 커져 D(빗살 곡선)로 넘어간다. 음 ①의 결과가 초록 점(위, 커짐), 음 ②의 결과가 빨간 점(아래, 지워짐)으로 빈 눈금 위에 내려앉는다. 가로는 낮은 음 → 높은 음, 점선은 「하나일 때」 크기',
         snd='효과음 휙(0.1)', src=f'{W101}(빠를수록 높은 소리), {ADV07}'),
    dict(sc='s5', t=(1.0, 4.2), fig='D', prob=True, st=dict(draw=0.62, dots=True),
         sub=('지워진 자리가', '==빗살==처럼 줄지어 생겨요'), nar=CONT,
         mv='1.1 노란 펜 끝이 낮은 음부터 오른쪽으로 달리며 곡선을 그린다(2.8초): 두 점을 지나고, 위로 솟았다 바닥까지 파이기를 되풀이한다(곡선은 combResponseDb(f, 1 ms) 값)',
         snd='나레이션', src=f'{ADV07} 「늦은 소리를 섞으면 빗살 모양으로 깎인다」'),
    dict(sc='s5', t=(4.2, 5.8), fig='D', prob=True, st=dict(draw=1, teeth=4),
         sub=('지워진 자리가', '==빗살==처럼 줄지어 생겨요'), nar=CONT,
         mv='4.3 곡선이 끝까지 그려지고 두 점은 곡선에 녹아든다 → 4.6 파인 자리 바닥에 빨간 점이 왼쪽부터 하나씩 찍힌다(0.15초 간격, 넷)',
         snd='나레이션', src=ADV07),
    dict(sc='s5', t=(5.8, 8.1), fig='D', prob=True, st=dict(draw=1, teeth=4, callout=True, chips=[('콤 필터: 늦은 같은 소리가 섞여 빗살처럼 깎임', '')]),
         sub=('이것을', '==콤 필터==라고 해요'), nar=CONT,
         mv='5.9 판 아래 용어 딱지 「콤 필터: 늦은 같은 소리가 섞여 빗살처럼 깎임」(옆에 작은 빗 그림) → 7.0 첫 파인 자리 옆에 딱지 「1 ms 늦으면 500 Hz부터」',
         snd='나레이션', src=f'{ADV07} 콤 필터 용어, 「1 ms 늦으면 500 Hz 부근이 먼저 사라지고」'),
    # ---------------- s6 움직이면 (D + 위에서 작은 그림)
    dict(sc='s6', t=(0.0, 2.6), fig='D', prob=True, st=dict(draw=1, tau=1.0, inset='mid'),
         sub=('고개를 돌리면', '==거리 차이==가 바뀌어요'), nar=N6,
         mv='0.3 오른쪽 위에 B를 줄인 「위에서」 작은 칸이 톡 나온다(머리, 입, 두 마이크, 점선 둘). 용어 딱지·500 Hz 딱지·빨간 점은 걷힌다 → 1.2 작은 칸의 머리가 왼쪽으로 돈다(0.8초)',
         snd='효과음 톡(0.3)', src=f'{ADV07} 「거리가 다르면 늦게 도착한다」'),
    dict(sc='s6', t=(2.6, 6.75), fig='D', prob=True, st=dict(draw=1, tau=0.62, inset='turn', chips=[('깎이는 자리가 움직여요', 'red')]),
         sub=('깎이는 자리가 움직여', '소리가 ==휙휙== 바뀌어요'), nar=CONT,
         mv='2.8 머리가 돈 만큼 두 점선의 길이 차이가 줄고, 같은 순간 곡선의 빗살이 오른쪽으로 미끄러지며 간격이 넓어진다(늦음 1.0 → 0.6 ms, 1.0초) → 4.4 딱지 「깎이는 자리가 움직여요」. 움직이는 것은 머리와 곡선 둘뿐',
         snd='나레이션. 6.45쯤 배경음악이 줄어든다', src=f'{ADV07} 「늦음이 길수록 더 낮은 주파수부터 깎인다」, 「직접 들어 보기」 2단계(1 ms → 2 ms로 늘리면 파인 곳이 더 낮은 쪽으로 간다)'),
    dict(sc='s6', t=(6.75, 9.1), fig='D', prob=True, st=dict(draw=1, tau=1.45, inset='swing', chips=[('목소리를 본떠 만든 소리 · 고개를 돌릴 때', 'off')]),
         sub=('깎이는 자리가 움직여', '소리가 ==휙휙== 바뀌어요'), nar='(시험음 B: 고개를 돌릴 때 2.0초)',
         mv='6.75 시험음 B 동안 작은 칸의 머리가 좌우로 한 번 흔들리고, 곡선의 늦음이 시험음과 같은 식으로 0.3 → 1.5 → 0.3 ms를 오간다(빗살이 촘촘해졌다 넓어졌다 한다). 딱지가 「본떠 만든 소리 · 고개를 돌릴 때」로 바뀐다 → 8.75 끝나면 늦음 1.0 ms 자리에서 멈춘다',
         snd='시험음 B(6.75~8.75). 배경음악 끔', src=f'{ADV07} 「직접 들어 보기」'),
    # ---------------- s7 할 일 (D → A)
    dict(sc='s7', t=(0.0, 2.6), fig='D', prob=True, st=dict(draw=1, tau=1.0, mixer=('up', True, None, True)),
         sub=('같은 목소리는', '마이크 ==하나만== 올려요'), nar=N7,
         mv='0.2 「위에서」 작은 칸이 접혀 들어가고, 그 아래 자리에 믹서 조각이 홈에서 솟아오른다(0.3초, A와 같은 자리·같은 생김새). 두 페이더 모두 올림, 불 둘 다 초록 → 1.4 노란 테두리가 2번 페이더를 두른다',
         snd='배경음악 다시 켬(0.0)', src=f'{W602} 「설교와 찬양은 다르게」(설교 마이크 하나가 또렷하게)'),
    dict(sc='s7', t=(2.6, 5.3), fig='D', prob=False, st=dict(draw=1, tau=1.0, g=0, mixer=('down', False, (2, 1050, True), False), chips=[('마이크 2 페이더 내림', ''), ('다시 두꺼워져요', 'green')]),
         sub=('다른 하나는', '==페이더==를 내려 두세요'), nar=CONT,
         mv='2.8 손가락이 2번 페이더를 잡고(그림자 짧아짐) 3.0~3.8 끝까지 끌어내린다. 같은 순간 곡선의 파인 자리가 차올라 점선(하나일 때) 위로 곧게 펴지고 초록이 된다(페이더 값이 g에 묶인다) → 2번 불 꺼짐 → 4.0 딱지 「다시 두꺼워져요」(초록), 제목 라벨 점 노랑으로',
         snd='효과음 딸깍(3.0), 딩(4.0)', src=f'{ADV07} 콤 필터 용어(같은 소리를 늦은 것과 섞을 때 생긴다 → 섞지 않으면 없다), {W403} 「하울링이 커지는 조건」(쓰지 않는 마이크는 MUTE한다)'),
    dict(sc='s7', t=(5.3, 7.6), fig='A', st=dict(l2=False, f2='down', mini='flat'),
         sub=('다른 하나는', '==페이더==를 내려 두세요'), nar=CONT,
         mv='5.3~5.8 D가 「들리는 소리」 작은 칸 자리로 줄어들며 A(정면)로 돌아온다. 믹서 조각은 제자리에 그대로 있다(2번 내림). 「들리는 소리」는 초록 곧은 선, 마이크 2 딱지 불은 꺼짐',
         snd='돌아오기에는 효과음 없음', src=ADV07),
    dict(sc='s7', t=(7.6, 10.8), fig='A', check=True, st=dict(l2=False, f2='down', mini='flat', pin=True, pin_on=True),
         sub=('==핀 마이크==와 같이 켤 때도', '같아요'), nar=CONT,
         mv='7.7 말하는 사람의 옷깃에 핀 마이크가 톡 나타나고 딱지 「핀 마이크」와 노란 점선이 잇는다 → 9.9 제목 질문 끝에 노란 체크',
         snd='효과음 딩(9.9)', src=f'{ADV07} 「현장에서는」(한 소리를 마이크 두 개로 받으면)'),
    # ---------------- s8 끝 화면
    dict(sc='s8', t=(0.0, 4.4), fig='END', st={},
         sub=('궁금한 주제가 있으면', '==댓글==로 남겨 주세요'), nar=N8,
         mv='0.0 그림과 제목이 판째로 가라앉으며 걷히고 가운데에 계정 이름 「뮤트 좀 풀어주세요 / unmute_please_」. 사이트 주소는 넣지 않는다. 뮤는 넣지 않는다(기본값)',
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
        el += FIG[c['fig']](c['st'])
    el.append(sub(*c['sub']))
    figname = {'A': 'A 정면', 'B': 'B 위에서', 'C': 'C 파형', 'D': 'D 빗살 곡선', 'END': '끝 화면'}[c['fig']]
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
    ('1 소리 먼저', 's1', '0~10.0초', 'A 정면', '마이크 하나 → 둘 같이 → 다시 하나를 들려준다(시험음 A). 페이더가 실제로 오르내리고 「들리는 소리」 칸이 곧은 선 ↔ 빗살로 바뀐다'),
    ('2 질문', 's2', '10.0~15.9초', 'A 정면', '둘을 같이 켜면 속이 빈 것처럼 얇아진다. 마이크가 둘인데 왜?'),
    ('3 까닭 ① 거리', 's3', '15.9~23.3초', 'A → B 위에서', '입에서 두 마이크까지 거리가 달라 먼 마이크에 같은 목소리가 늦게 닿는다'),
    ('4 까닭 ② 파형', 's4', '23.3~34.3초', 'B → C 파형', '파형 풀이. 늦은 소리와 섞으면 마루끼리면 커지고, 마루와 골이면 지워진다'),
    ('5 이름', 's5', '34.3~42.4초', 'C → D 빗살 곡선', '음높이마다 늘어놓으면 지워진 자리가 빗살처럼 줄지어 생긴다 = 콤 필터'),
    ('6 움직이면', 's6', '42.4~51.6초', 'D(+ 위에서 작은 칸)', '고개를 돌리면 거리 차이가 바뀌고 빗살이 움직인다(시험음 B)'),
    ('7 할 일 · 정리', 's7', '51.6~62.3초', 'D → A 정면', '같은 목소리를 받는 마이크는 하나만 올리고 다른 하나는 페이더를 내린다(손가락이 내린다, 빗살이 펴진다). 핀 마이크도 같다'),
    ('8 끝 화면', 's8', '62.3~66.7초', '끝 화면', '계정 이름 + 「궁금한 주제가 있으면 댓글로 남겨 주세요」'),
]


def main():
    head = TPL.split('<body>')[0].replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 13 양쪽 마이크, 왜 얇아질까요?</title>')
    head = head.replace('</head>', EXTRA_STYLE + '\n</head>')
    rows = '\n'.join(f'      <tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td><td>{e}</td></tr>' for a, b, c, d, e in PLAN_ROWS)
    doc = f'''<body>

<header class="doc">
  <h1>13 양쪽 마이크, 왜 얇아질까요? (콤 필터 · 연설대 양쪽 구즈넥)</h1>
  <p>스토리보드 · 예상 길이 약 67초 · 컷 {len(CUTS)}개 · 그림 넷(A 정면 → B 위에서 → C 파형 → D 빗살 곡선 → A) · 기획서 <code>script.md</code> · 작성 2026-12-13 · 생성기 <code>tools/gen.py</code></p>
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
    <li><i style="background: #fff; border: 2px dashed #8a8a8a"></i>점선 상자: 물건 그림 자리(사람·연설대는 기획서 「물건 그림 기준」대로 실물처럼)</li>
    <li><i style="background: #ffbe1a"></i>노란 글자: 핵심 단어 · 노란 실선 테두리: 지금 짚는 곳 · 노란 점선 테두리: 다음에 커질 자리</li>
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
