"""16편 스토리보드 생성기. 틀(storyboard-template.html)의 <style>은 그대로 두고 컷만 채운다.
쓰는 법: python3 -I gen.py <틀 경로> <결과 경로>"""
import math, sys, re, html

TPL, OUT = sys.argv[1], sys.argv[2]

INK = '#15171a'; RED = '#f0443c'; YEL = '#ffbe1a'; GRN = '#14c476'; DGRN = '#0a7548'; GREY = '#9aa0a8'
SH_PANEL = '0 14px 30px rgba(3,40,24,0.4)'
SH_PART = '0 8px 16px rgba(21,23,26,0.22)'
SH_HAND = '0 6px 10px rgba(21,23,26,0.35)'

# 주파수 지도의 가로축: 50 Hz~15 kHz를 x 90~950에 로그로(10배마다 같은 간격)
def fx(f, x0=90, x1=950):
    return x0 + (x1 - x0) * math.log10(f / 50) / math.log10(15000 / 50)

ZONES = {  # 이름, 낮은 쪽, 높은 쪽, 맡은 일
    'body': (200, 500, '몸통'),
    'clear': (2000, 4000, '또렷함'),
    'sss': (6000, 9000, '치찰음'),
}

def esc(s):
    return s

def div(cls, x, y, w, h, text='', style=''):
    st = f'left: {x}px; top: {y}px; width: {w}px; height: {h}px;' + (' ' + style if style else '')
    c = f' class="{cls}"' if cls else ''
    return f'<div{c} style="{st}">{text}</div>'

def tag(x, y, text, color=RED, w=None, fg='#fff', size=36):
    w = w or (len(text) * size + 40)
    return div('', x, y, w, size + 30, text,
               f'display:flex;align-items:center;justify-content:center;background:{color};color:{fg};'
               f'font-size:{size}px;font-weight:800;border-radius:999px;box-shadow:{SH_HAND};')

def num(x, y, n, color=YEL):
    return div('', x, y, 76, 76, str(n),
               f'display:flex;align-items:center;justify-content:center;background:{color};color:{INK};'
               f'font-size:46px;font-weight:900;border-radius:50%;border:4px solid {INK};box-shadow:{SH_HAND};')

def title(problem=False):
    p = ' problem' if problem else ''
    return (f'<div class="t-label{p}">목소리 EQ</div>'
            '<div class="t-q"><mark>먹먹한</mark> 목소리, EQ 어디를?</div>')

def sub(a, b):
    return f'<div class="sub"><span>{a}</span><span>{b}</span></div>'

def mark(s):
    return re.sub(r'==(.+?)==', r'<mark>\1</mark>', s)

def zoombox(x, y, w, h):
    return div('', x, y, w, h, '', f'border:6px dashed {YEL};border-radius:24px;')

# ---------- 그림 A: 마이크 → 믹서 → 스피커 ----------
def picA(fader=0.45, cloud=1.0, bead=None, clean=False, box=None, faderhand=False):
    out = [div('panel', 60, 420, 960, 840, '', f'box-shadow:{SH_PANEL};')]
    # 소리 길(바닥에 붙은 선, 그림자 없음): 마이크 밑 → 믹서 → 스피커
    col = GRN if clean else '#c9ced4'
    out.append(f'<svg style="left:0;top:0;width:1080px;height:1920px" viewBox="0 0 1080 1920">'
               f'<path d="M205 1190 L205 1215 L430 1215 L430 1150" fill="none" stroke="{col}" stroke-width="12" stroke-linecap="round"/>'
               f'<path d="M650 1150 L650 1215 L870 1215 L870 880" fill="none" stroke="{col}" stroke-width="12" stroke-linecap="round"/>'
               '</svg>')
    # 마이크 스탠드(물건)
    out.append(div('obj', 120, 520, 170, 680, '마이크<br>스탠드',
                   f'box-shadow:{SH_PART};'))
    # 목소리(말풍선)
    out.append(div('', 120, 440, 240, 66, '목소리', f'display:flex;align-items:center;justify-content:center;'
                   f'background:#fff;border:4px solid {INK};border-radius:999px;font-size:34px;font-weight:800;color:{INK};box-shadow:{SH_PART};'))
    # 믹서(먹색 판), 보컬 채널 하나만 밝게
    out.append(div('dark', 380, 860, 300, 300, '', f'box-shadow:{SH_PART};padding:0;'))
    out.append(div('', 400, 876, 260, 40, '믹서', 'color:#cfd3d8;font-size:30px;font-weight:700;text-align:center;'))
    for i, cx in enumerate([440, 500, 560, 620]):
        on = i == 0
        out.append(div('', cx - 5, 940, 10, 190, '', f'background:{"#4b5058" if not on else "#8a9098"};border-radius:5px;'))
        if on:
            fy = 1110 - fader * 160
            out.append(div('', cx - 30, fy - 18, 60, 36, '', f'background:#fff;border-radius:8px;box-shadow:{SH_HAND};'))
        else:
            out.append(div('', cx - 22, 1040, 44, 28, '', 'background:#5c626a;border-radius:6px;'))
    out.append(div('', 404, 1132, 80, 26, '보컬', f'color:{YEL};font-size:24px;font-weight:800;text-align:center;'))
    if faderhand:
        out.append(div('', 400, 980, 90, 90, '손가락', f'display:flex;align-items:center;justify-content:center;background:#f5c9ad;'
                       f'border:3px solid #7a4636;border-radius:30px;font-size:22px;color:#7a4636;box-shadow:{SH_HAND};'))
    # 스피커(물건)
    out.append(div('obj', 760, 480, 230, 400, '메인<br>스피커', f'box-shadow:{SH_PART};'))
    # 스피커 소리(물결 셋) + 먹먹 구름
    wc = GRN if clean else '#8a9098'
    arcs = ''.join(f'<path d="M{740 - r} {600 - r * 0.6} Q{700 - r * 1.4} 680 {740 - r} {760 + r * 0.6}" fill="none" stroke="{wc}" stroke-width="8" stroke-linecap="round"/>'
                   for r in (20, 70, 120))
    out.append(f'<svg style="left:0;top:0;width:1080px;height:1920px" viewBox="0 0 1080 1920">{arcs}</svg>')
    if cloud > 0:
        s = cloud
        w, h = int(300 * s), int(170 * s)
        out.append(div('', 560 - w // 2 + 40, 690 - h // 2, w, h, '먹먹', f'display:flex;align-items:center;justify-content:center;'
                       f'background:rgba(240,68,60,0.16);border:5px solid {RED};border-radius:999px;color:{RED};'
                       f'font-size:{int(54 * s)}px;font-weight:900;box-shadow:{SH_HAND};'))
    if clean:
        out.append(tag(470, 610, '또렷', '#fff', fg=DGRN, size=40))
        out.append(div('dot', 446, 632, 26, 26))
    if bead:
        bx, by = bead
        out.append(div('', bx - 18, by - 18, 36, 36, '', f'background:{YEL};border:4px solid {INK};border-radius:50%;box-shadow:{SH_HAND};'))
    if box:
        out.append(zoombox(*box))
    return out

# ---------- 그림 B: 목소리 주파수 지도 ----------
def hill_points(bumps, x0=90, x1=950, base_y=1120, scale=1.0, xs=None):
    pts = []
    for i in range(0, 87):
        f = 50 * (15000 / 50) ** (i / 86)
        x = fx(f, x0, x1)
        lf = math.log10(f)
        # 목소리 덩어리: 100 Hz 언저리에서 시작해 고역으로 갈수록 낮아진다
        h = 300 * math.exp(-((lf - 2.55) / 0.55) ** 2) + 120 * math.exp(-((lf - 3.45) / 0.35) ** 2) + 50 * math.exp(-((lf - 3.88) / 0.12) ** 2)
        if f < 100:
            h *= max(0, (f - 60) / 40)
        for z, k in bumps.items():
            lo, hi, _ = ZONES[z]
            c = (math.log10(lo) + math.log10(hi)) / 2
            wd = (math.log10(hi) - math.log10(lo)) / 2
            h += k * 140 * math.exp(-((lf - c) / (wd * 0.9)) ** 2)
        h = max(0, h)
        pts.append((x, base_y - h * scale))
    return pts

def picB(lit=(), bumps=None, tags=(), nums=(), arrows=(), axis=True, labels=True, box=None, dim=False, narrow=False):
    bumps = bumps or {}
    out = [div('panel', 60, 420, 960, 840, '', f'box-shadow:{SH_PANEL};')]
    svg = ['<svg style="left:0;top:0;width:1080px;height:1920px" viewBox="0 0 1080 1920">']
    # 대역 칸
    for z, (lo, hi, name) in ZONES.items():
        x0, x1 = fx(lo), fx(hi)
        on = z in lit
        if z == 'sss' and narrow and on:
            x0, x1 = fx(7000), fx(7700)
        fill = 'rgba(255,190,26,0.30)' if on else 'rgba(21,23,26,0.04)'
        svg.append(f'<rect x="{x0:.0f}" y="560" width="{x1 - x0:.0f}" height="560" fill="{fill}" stroke="{YEL if on else "#e0e0e0"}" stroke-width="{4 if on else 2}"/>')
    # 덩어리
    pts = hill_points(bumps)
    d = 'M' + ' L'.join(f'{x:.0f} {y:.0f}' for x, y in pts) + f' L{pts[-1][0]:.0f} 1120 L{pts[0][0]:.0f} 1120 Z'
    svg.append(f'<path d="{d}" fill="rgba(10,117,72,{0.18 if dim else 0.32})" stroke="{DGRN}" stroke-width="6"/>')
    if axis:
        svg.append(f'<line x1="90" y1="1120" x2="950" y2="1120" stroke="{INK}" stroke-width="4"/>')
        for f, t in ((100, '100'), (1000, '1k'), (10000, '10k')):
            x = fx(f)
            svg.append(f'<line x1="{x:.0f}" y1="1112" x2="{x:.0f}" y2="1132" stroke="{INK}" stroke-width="4"/>')
            svg.append(f'<text x="{x:.0f}" y="1180" font-size="34" font-weight="700" fill="#555b64" text-anchor="middle">{t}</text>')
        svg.append(f'<text x="520" y="1232" font-size="30" font-weight="600" fill="#666c75" text-anchor="middle">낮은 소리 ← 높이(Hz) → 높은 소리</text>')
    svg.append('</svg>')
    out.append(''.join(svg))
    if labels:
        for z, (lo, hi, name) in ZONES.items():
            cx = (fx(lo) + fx(hi)) / 2
            on = z in lit
            rng = {'body': '200~500', 'clear': '2~4k', 'sss': '6~9k'}[z]
            col = INK if on else '#9aa0a8'
            rcol = '#9aa0a8' if (z == 'sss' and narrow) else col
            w = 210
            out.append(div('', int(cx - w / 2), 446, w, 100, f'{name}<br><span style="font-size:28px;font-weight:700;color:{rcol}">{rng}</span>',
                           f'text-align:center;font-size:38px;font-weight:900;line-height:1.15;color:{col};'))
    for (x, y, t, c) in tags:
        out.append(tag(x, y, t, c))
    for (x, y, n) in nums:
        out.append(num(x, y, n))
    for (x, y) in arrows:
        out.append(div('', x, y, 60, 80, '▼', f'font-size:60px;color:{RED};text-align:center;line-height:80px;'))
    if box:
        out.append(zoombox(*box))
    return out

# ---------- 그림 C: 보컬 채널 EQ(화면 + 손잡이 둘) ----------
def picC(freq_deg=-110, gain_deg=0, center=1000, depth=0.0, band=False, tags=(), hand=None, box=None, hill_cut=0.0):
    out = [div('panel', 60, 420, 960, 840, '', f'box-shadow:{SH_PANEL};')]
    # EQ 화면(먹색), 같은 가로축
    out.append(div('dark', 90, 450, 900, 400, '', f'box-shadow:{SH_PART};padding:0;'))
    X0, X1 = 130, 950
    svg = ['<svg style="left:0;top:0;width:1080px;height:1920px" viewBox="0 0 1080 1920">']
    if band:
        a, b = fx(200, X0, X1), fx(500, X0, X1)
        svg.append(f'<rect x="{a:.0f}" y="470" width="{b - a:.0f}" height="360" fill="rgba(255,190,26,0.22)" stroke="{YEL}" stroke-width="4" stroke-dasharray="14 10"/>')
    pts = hill_points({'body': -hill_cut}, X0, X1, base_y=820, scale=0.85)
    d = 'M' + ' L'.join(f'{x:.0f} {y:.0f}' for x, y in pts)
    svg.append(f'<path d="{d}" fill="none" stroke="#5c8f78" stroke-width="5"/>')
    # EQ 곡선(0 dB 선 y 640, 종 모양)
    cpts = []
    for i in range(0, 87):
        f = 50 * (15000 / 50) ** (i / 86)
        g = depth * math.exp(-((math.log10(f) - math.log10(center)) / 0.22) ** 2)
        cpts.append((fx(f, X0, X1), 640 + g * 90))
    svg.append('<path d="M' + ' L'.join(f'{x:.0f} {y:.0f}' for x, y in cpts) + f'" fill="none" stroke="{YEL}" stroke-width="8"/>')
    cx = fx(center, X0, X1)
    svg.append(f'<circle cx="{cx:.0f}" cy="{640 + depth * 90:.0f}" r="16" fill="{YEL}" stroke="#fff" stroke-width="4"/>')
    for f, t in ((100, '100'), (1000, '1k'), (10000, '10k')):
        svg.append(f'<text x="{fx(f, X0, X1):.0f}" y="838" font-size="28" fill="#cfd3d8" text-anchor="middle">{t}</text>')
    # 손잡이 둘(눈금 판)
    def knob(kx, deg, lab, sublab, arc=False):
        s = []
        if arc:  # 200~500 자리: 눈금 판 위 노란 호
            a0, a1 = math.radians(-20 - 90), math.radians(15 - 90)
            r = 128
            s.append(f'<path d="M{kx + r * math.cos(a0):.0f} {1050 + r * math.sin(a0):.0f} A{r} {r} 0 0 1 {kx + r * math.cos(a1):.0f} {1050 + r * math.sin(a1):.0f}" fill="none" stroke="{YEL}" stroke-width="16"/>')
        for t in range(-135, 136, 27):
            a = math.radians(t - 90)
            s.append(f'<line x1="{kx + 108 * math.cos(a):.0f}" y1="{1050 + 108 * math.sin(a):.0f}" x2="{kx + 118 * math.cos(a):.0f}" y2="{1050 + 118 * math.sin(a):.0f}" stroke="#9aa0a8" stroke-width="5"/>')
        a = math.radians(deg - 90)
        s.append(f'<circle cx="{kx}" cy="1050" r="92" fill="#fff" stroke="{INK}" stroke-width="6" style="filter:drop-shadow({SH_HAND.replace(" rgba", " rgba")})"/>')
        s.append(f'<line x1="{kx}" y1="1050" x2="{kx + 78 * math.cos(a):.0f}" y2="{1050 + 78 * math.sin(a):.0f}" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>')
        s.append(f'<text x="{kx}" y="1206" font-size="40" font-weight="900" fill="{INK}" text-anchor="middle">{lab}</text>')
        s.append(f'<text x="{kx}" y="1246" font-size="30" font-weight="700" fill="#555b64" text-anchor="middle">{sublab}</text>')
        return ''.join(s)
    svg.append(knob(330, freq_deg, '주파수', '어디를', arc=True))
    svg.append(knob(700, gain_deg, '게인', '얼마나'))
    svg.append(f'<text x="515" y="1060" font-size="34" font-weight="800" fill="{DGRN}" text-anchor="middle">보컬</text>')
    svg.append('</svg>')
    out.append(''.join(svg))
    for (x, y, t, c) in tags:
        out.append(tag(x, y, t, c))
    if hand:
        hx, hy = hand
        out.append(div('', hx, hy, 110, 110, '손가락', f'display:flex;align-items:center;justify-content:center;background:#f5c9ad;'
                       f'border:3px solid #7a4636;border-radius:36px;font-size:24px;color:#7a4636;box-shadow:{SH_HAND};'))
    if box:
        out.append(zoombox(*box))
    return out

def endscreen(sub_on=True):
    out = [div('', 340, 640, 400, 377, '<img src="../../shared/character/mue-base.svg" alt="뮤(기본)" style="width:100%;height:100%;object-fit:contain">')]
    out.append(div('', 120, 1060, 840, 80, 'unmute_please_', 'text-align:center;font-size:60px;font-weight:800;color:#fff;'))
    out.append(div('', 120, 1150, 840, 60, '뮤트 좀 풀어주세요', 'text-align:center;font-size:40px;font-weight:700;color:#cfeadd;'))
    return out

# ---------- 컷 ----------
L = {
    'w51': 'src/content/lessons/w5/01-eq.mdx',
    'w52': 'src/content/lessons/w5/02-eq-controls.mdx',
    'a05': 'src/content/lessons/advanced/05-sidechain-deesser.mdx',
}
def code(k):
    return ' · '.join(f'<code>{L[x]}</code>' for x in k.split())

N = {
    1: '목소리가 답답하고 먹먹할 때 페이더를 올리면, 먹먹함도 같이 커져요. 이큐에서 어디를 만져야 할까요?',
    2: '먹먹함은 크기가 아니라 높이의 문제예요. 목소리를 높이별로 펼쳐 볼게요.',
    3: '이백에서 오백 헤르츠는 목소리의 몸통이에요. 따뜻하게 채워 주지만, 많으면 이불을 덮은 듯 먹먹해져요.',
    4: '이 케이에서 사 케이는 말을 알아듣게 하는 자리예요. 많으면 소리가 쏘고, 모자라면 말이 묻혀요.',
    5: '스, 츠 소리를 치찰음이라고 해요. 흔히 육에서 구 케이 언저리에 있고, 많으면 귀를 찔러요.',
    6: '먹먹하면 보컬 채널 이큐에서, 어디를 고르는 주파수 손잡이를 이백에서 오백 헤르츠로 돌려요.',
    7: '그리고 얼마나를 정하는 게인 손잡이를 조금 내려요. 곡선이 그 자리만 파이고 먹먹함이 걷혀요.',
    8: '정리하면, 먹먹하면 이백에서 오백, 쏘면 이 케이에서 사 케이, 스 소리가 찌르면 육에서 구 케이예요. 올리기 전에 먼저 조금 깎아 보세요.',
    9: '궁금한 주제가 있으면 댓글로 남겨 주세요.',
}
S = {1: 0.0, 2: 8.3, 3: 14.5, 4: 23.0, 5: 30.8, 6: 38.2, 7: 45.8, 8: 53.4, 9: 64.2, 10: 68.6}

cuts = []
def cut(sc, t0, t1, els, s1, s2, move, sound, basis, problem=False, narr=None, notitle=False):
    cuts.append(dict(sc=sc, t0=t0, t1=t1, els=els, s1=s1, s2=s2, move=move, sound=sound, basis=basis,
                     problem=problem, narr=narr, notitle=notitle))

body = {'body': 1.0}
# s1 질문 — 그림 A
cut(1, 0.0, 2.8, picA(fader=0.45, cloud=0.8, bead=(330, 1215)),
    '목소리가 ==답답하고 먹먹==해요', '페이더를 올려 볼까요?',
    '0.0 판·마이크·믹서·스피커·「먹먹」 구름이 이미 보인다(썸네일). 0.3 노란 구슬 하나가 마이크 밑에서 소리 길을 따라 믹서로 간다(1.2초). 움직이는 것은 구슬 하나',
    '톡(0.2, 제목)', 'w51', problem=True)
cut(1, 2.8, 5.4, picA(fader=0.85, cloud=1.25, faderhand=True),
    '페이더를 올리면', '==먹먹함==도 같이 커져요',
    '2.8 손가락이 보컬 페이더를 위로 민다(0.8초) → 3.6 손을 뗀다. 같은 값에 묶여 「먹먹」 구름이 1.25배로 부푼다(페이더가 멈추면 구름도 멈춘다)',
    '딸깍(2.8, 페이더)', 'w51', problem=True, narr='앞 컷에서 이어짐(「…먹먹함도 같이 커져요.」)')
cut(1, 5.4, 8.3, picA(fader=0.85, cloud=1.25, box=(540, 560, 220, 260)) + [tag(640, 560, '?', YEL, w=80, fg=INK, size=48)],
    '이큐에서', '==어디==를 만져야 할까요?',
    '5.4 「먹먹」 구름 위에 물음표 딱지가 톡 붙는다 → 7.6 스피커 앞 소리 자리에 노란 점선 테두리가 둘린다(다음 확대 자리, 0.45초 먼저)',
    '톡(5.5)', 'w51', problem=True, narr='「이큐에서 어디를 만져야 할까요?」')

# s2 한 줄 답 — A → B
cut(2, 8.3, 11.6, picB(dim=True, labels=False),
    '먹먹함은 크기가 아니라', '==높이==의 문제예요',
    '8.3 컷 3의 노란 점선 자리가 0.6초(power2.inOut)에 판 크기로 커진다. 창 밖의 A는 같이 커지며 옅어진다(10·11편 창 방법) → 9.0 창이 판을 다 덮으면 흰 바탕 위에 가로축(100·1k·10k)이 왼쪽에서 오른쪽으로 그어진다(0.6초) → 9.8 목소리 덩어리(초록)가 축 위로 차오른다(0.8초). A의 「먹먹」 구름 색(빨강)은 덩어리의 200~500 자리 테두리로 넘어온다',
    '휙(8.3, 그림 전환)', 'w51', narr='「먹먹함은 크기가 아니라 높이의 문제예요.」')
cut(2, 11.6, 14.5, picB(labels=True, bumps={'body': 0.6}),
    '목소리를 ==높이별==로', '펼쳐 볼게요',
    '11.6 덩어리 위에 대역 이름 셋(몸통·또렷함·치찰음)이 왼쪽부터 차례로 흐리게 놓인다(0.25초 간격). 칸 셋은 아직 회색',
    '톡(11.7)', 'w51 a05', narr='「목소리를 높이별로 펼쳐 볼게요.」')

# s3 몸통
cut(3, 14.5, 17.2, picB(lit=('body',), bumps={'body': 0.6}),
    '200~500 Hz는', '목소리의 ==몸통==',
    '14.5 몸통 칸만 노랗게 켜지고 이름이 진해진다. 움직이는 것은 칸 하나(숫자는 이름 아래에 이미 있어 딱지를 따로 달지 않는다)',
    '톡(14.6)', 'w51', narr='「이백에서 오백 헤르츠는 목소리의 몸통이에요.」')
cut(3, 17.2, 19.6, picB(lit=('body',), bumps={'body': 0.6}, tags=((250, 590, '따뜻하게 채움', DGRN),)),
    '목소리를 ==따뜻하게==', '채워 주는 자리',
    '17.2 몸통 칸 안 덩어리가 한 번 숨 쉬듯 부풀었다 돌아온다(0.6초). 딱지가 「따뜻하게 채움」(초록)으로 바뀐다',
    '없음', 'w51', narr='「따뜻하게 채워 주지만,」')
cut(3, 19.6, 23.0, picB(lit=('body',), bumps={'body': 1.6}, tags=((262, 590, '답답 · 먹먹', RED),)),
    '많으면 ==이불 덮은 듯==', '먹먹해져요',
    '19.6 몸통 칸의 덩어리가 위로 불어난다(0.8초) → 20.4 빨간 딱지 「답답 · 먹먹」. 칸 테두리가 빨강으로. 불어난 뒤 멈춘다',
    '없음', 'w51', problem=True, narr='「많으면 이불을 덮은 듯 먹먹해져요.」')

# s4 또렷함
cut(4, 23.0, 25.6, picB(lit=('clear',), bumps={'body': 0.6}),
    '2~4 kHz는', '말을 ==알아듣게== 하는 자리',
    '23.0 몸통 칸의 불어난 봉우리가 제 높이로 가라앉고 딱지가 걷히며 칸이 회색으로(0.4초) → 23.4 또렷함 칸이 켜진다. 한 번에 하나씩',
    '톡(23.1)', 'w51', narr='「이 케이에서 사 케이는 말을 알아듣게 하는 자리예요.」')
cut(4, 25.6, 28.0, picB(lit=('clear',), bumps={'body': 0.6, 'clear': 1.3}, tags=((620, 590, '쏜다', RED),)),
    '많으면', '소리가 ==쏘고==',
    '25.6 또렷함 칸의 덩어리가 뾰족하게 솟는다(0.5초) → 26.1 빨간 딱지 「쏜다」',
    '없음', 'w51', problem=True, narr='「많으면 소리가 쏘고,」')
cut(4, 28.0, 30.8, picB(lit=('clear',), bumps={'body': 0.6, 'clear': -0.9}, tags=((585, 590, '말이 묻힌다', GREY),)),
    '모자라면', '말이 ==묻혀요==',
    '28.0 솟았던 자리가 거꾸로 꺼져 내려간다(0.6초) → 28.6 회색 딱지 「말이 묻힌다」. 멈춘다',
    '없음', 'w51', problem=True, narr='「모자라면 말이 묻혀요.」')

# s5 치찰음
cut(5, 30.8, 33.4, picB(lit=('sss',), bumps={'body': 0.6}, narrow=True, tags=((640, 590, '스 · 츠', INK),)),
    '스 · 츠 소리 =', '==치찰음==',
    '30.8 또렷함 칸이 제 모양으로 돌아가고(0.4초) → 31.2 치찰음 칸 가운데에 가는 노란 줄 하나가 켜지고 딱지 「스 · 츠」. 칸 이름 아래 숫자는 아직 회색',
    '톡(30.9)', 'a05', narr='「스, 츠 소리를 치찰음이라고 해요.」')
cut(5, 33.4, 35.8, picB(lit=('sss',), bumps={'body': 0.6}, tags=((640, 590, '스 · 츠', INK),)),
    '흔히', '==6~9 kHz== 언저리',
    '33.4 가는 줄이 양옆으로 벌어져 6~9 kHz 칸을 채운다(0.6초). 「언저리」라서 칸 테두리는 점선이 아니라 옅게 번진 노랑. 칸 이름 아래 숫자 「6~9k」가 진해진다',
    '없음', 'a05', narr='「흔히 육에서 구 케이 언저리에 있고,」')
cut(5, 35.8, 38.2, picB(lit=('sss',), bumps={'body': 0.6, 'sss': 1.2}, tags=((640, 590, '귀를 찌른다', RED),), box=(80, 440, 920, 700)),
    '많으면', '귀를 ==찔러요==',
    '35.8 치찰음 칸에 좁고 뾰족한 봉우리 → 36.2 빨간 딱지 「귀를 찌른다」 → 37.7 판 전체에 노란 점선 테두리(다음: 이 화면이 EQ 화면으로 줄어든다)',
    '없음', 'a05', problem=True, narr='「많으면 귀를 찔러요.」')

# s6 주파수 — B → C
cut(6, 38.2, 40.6, picC(freq_deg=40, center=1500, depth=0.0, band=False),
    '먹먹하면', '보컬 채널 ==EQ==에서',
    '38.2 지도가 0.6초에 줄어들어 EQ 화면(먹색) 자리에 들어간다. 같은 가로축이라 덩어리가 그대로 화면 속 흐린 선이 된다. 화면 아래로 보컬 채널의 손잡이 둘(주파수·게인)과 이름이 올라온다. 노란 EQ 곡선은 평평하다(0 dB)',
    '휙(38.2, 그림 전환)', 'w51 w52', narr='「먹먹하면 보컬 채널 이큐에서,」')
cut(6, 40.6, 43.2, picC(freq_deg=40, center=1500, depth=0.0, band=True, hand=(420, 1090)),
    '==주파수== 손잡이 =', '어디를 만질지',
    '40.6 손가락이 주파수 손잡이에 닿는다. 화면의 200~500 자리에 노란 점선 칸, 손잡이 눈금 판의 같은 자리에 노란 호가 켜진다',
    '없음', 'w52', narr='「어디를 고르는 주파수 손잡이를」')
cut(6, 43.2, 45.8, picC(freq_deg=-2, center=320, depth=0.0, band=True, hand=(420, 1090)),
    '==200~500 Hz==로', '돌려요',
    '43.2 주파수 손잡이가 왼쪽으로 돌아 노란 호 안에 멈춘다(0.8초). 같은 값에 묶여 화면의 곡선 점(노랑)이 1.5k에서 200~500 칸 안으로 미끄러진다. 손잡이가 멈추면 점도 멈춘다',
    '딸깍(43.3, 손잡이)', 'w51 w52', narr='「이백에서 오백 헤르츠로 돌려요.」')

# s7 게인
cut(7, 45.8, 48.6, picC(freq_deg=-2, center=320, depth=0.0, band=True, hand=(790, 1090)),
    '==게인== 손잡이 =', '얼마나 바꿀지',
    '45.8 손가락이 게인 손잡이로 옮겨 간다(0.5초). 주파수 손잡이는 그대로',
    '없음', 'w52', narr='「그리고 얼마나를 정하는 게인 손잡이를」')
cut(7, 48.6, 51.4, picC(freq_deg=-2, gain_deg=-50, center=320, depth=1.0, band=True, hand=(790, 1090), hill_cut=1.0,
                        tags=((300, 480, '먹먹', RED),)),
    '조금 내려서', '그 자리만 ==깎아요==',
    '48.6 게인 손잡이가 왼쪽으로 조금 돈다(0.8초, 숫자 없음). 같은 값에 묶여 노란 곡선이 200~500 칸에서만 아래로 파이고, 흐린 덩어리 선도 그 자리만 낮아진다. 빨간 「먹먹」 딱지가 옅어지며 사라진다(0.4초 뒤)',
    '딸깍(48.7, 손잡이)', 'w51 w52', narr='「조금 내려요. 곡선이 그 자리만 파이고」')
cut(7, 51.4, 53.4, picA(fader=0.85, cloud=0.0, clean=True),
    '먹먹함이 ==걷혀요==', '',
    '51.4 그림 C가 0.6초에 줄어들며 A의 믹서 보컬 채널 자리로 들어가고 A 전체가 돌아온다. 소리 길과 스피커 물결이 초록으로 바뀐다. 「먹먹」 구름은 없고 흰 딱지 「또렷」 + 초록 불빛',
    '휙(51.4) → 딩(52.2)', 'w51', narr='「먹먹함이 걷혀요.」')

# s8 정리 — A → B, 번호 셋
nb = {'body': 1.6, 'clear': 1.3, 'sss': 1.2}
cut(8, 53.4, 56.2, picB(lit=('body',), bumps=nb, nums=((330, 600, 1),), tags=((416, 610, '먹먹', RED),)),
    '먹먹하면', '==200~500==',
    '53.4 스피커 소리 자리가 다시 창으로 커져 지도가 된다(0.6초). 이번에는 세 칸 모두 불어난 모양으로 서 있다(움직이지 않는다) → 54.1 몸통 칸에 큰 번호 ① + 「먹먹」',
    '휙(53.4) → 톡(54.1)', 'w51', narr='「정리하면, 먹먹하면 이백에서 오백,」')
cut(8, 56.2, 58.4, picB(lit=('body', 'clear'), bumps=nb, nums=((330, 600, 1), (660, 600, 2)), tags=((736, 610, '쏜다', RED),)),
    '쏘면', '==2~4k==',
    '56.2 또렷함 칸에 번호 ② + 「쏜다」. ①은 켜진 채 그대로',
    '톡(56.3)', 'w51', narr='「쏘면 이 케이에서 사 케이,」')
cut(8, 58.4, 61.2, picB(lit=('body', 'clear', 'sss'), bumps=nb, nums=((330, 600, 1), (660, 600, 2), (804, 600, 3)), tags=((700, 700, '스 · 츠', RED),)),
    '스 소리가 찌르면', '==6~9k==',
    '58.4 치찰음 칸에 번호 ③ + 「스 · 츠」',
    '톡(58.5)', 'a05', narr='「스 소리가 찌르면 육에서 구 케이예요.」')
cut(8, 61.2, 64.2, picB(lit=('body', 'clear', 'sss'), bumps={'body': 0.2, 'clear': 0.1, 'sss': 0.1},
                        nums=((330, 600, 1), (660, 600, 2), (804, 600, 3)), arrows=((338, 690), (668, 690), (812, 690))),
    '올리기 전에', '먼저 조금 ==깎기==',
    '61.2 번호 아래에 빨간 아래 화살표 셋이 ①②③ 순서로 0.3초 간격으로 내려온다. 화살표가 닿은 칸의 봉우리가 차례로 가라앉는다(한 번에 하나). 다 가라앉으면 멈춘다',
    '딩(63.2)', 'w51 w52', narr='「올리기 전에 먼저 조금 깎아 보세요.」')

# s9 댓글 + 끝 화면
cut(9, 64.2, 66.4, picB(lit=('body', 'clear', 'sss'), bumps={'body': 0.2, 'clear': 0.1, 'sss': 0.1},
                        nums=((330, 600, 1), (660, 600, 2), (804, 600, 3))),
    '궁금한 주제가 있으면', '==댓글==로 남겨 주세요',
    '64.2 지도는 멈춘 채 그대로, 자막만이 아니라 판 오른쪽 아래에 말풍선 딱지 「댓글로 알려 주세요」가 톡 튀어 오른다',
    '톡(64.3)', '없음', narr=N[9])
cut(9, 66.4, 68.6, endscreen(),
    '궁금한 주제가 있으면', '==댓글==로 남겨 주세요',
    '66.4 제목과 판이 걷히고 뮤(기본)와 계정 이름이 가운데에 나온다. 사이트 주소는 넣지 않는다',
    '없음(나레이션 끝음이 자연히 끝나게 0.6초 여유)', '없음', narr='앞 컷에서 이어짐', notitle=True)

# 댓글 말풍선을 컷 26에 더한다
cuts[-2]['els'] = cuts[-2]['els'] + [tag(540, 960, '댓글로 알려 주세요', DGRN, w=400, size=34)]

# ---------- 출력 ----------
sec = []
for i, c in enumerate(cuts, 1):
    els = ([] if c['notitle'] else [title(c['problem'])]) + c['els'] + [sub(mark(c['s1']), mark(c['s2']))]
    narr = c['narr'] or N[c['sc']]
    basis = '없음' if c['basis'] == '없음' else code(c['basis'])
    sec.append(f'''  <section class="cut">
    <header><b>컷 {i}</b><span>s{c['sc']} · {c['t0']:.1f}~{c['t1']:.1f}초</span></header>
    <div class="frame"><div class="canvas">
      {''.join(els)}
    </div></div>
    <dl>
      <dt>나레이션</dt><dd>{narr}</dd>
      <dt>움직임</dt><dd>{c['move']}</dd>
      <dt>소리</dt><dd>{c['sound']}</dd>
      <dt>근거</dt><dd>{basis}</dd>
    </dl>
  </section>''')

plan = [
    ('1 질문', 's1', '0~8.3초', '틀린 조작(페이더 올리기)을 그대로 보이고 묻는다. 그림 A'),
    ('2 한 줄 답', 's2', '8.3~14.5초', '크기가 아니라 높이. 스피커 소리를 창으로 키워 목소리 지도(그림 B)로'),
    ('3 대역 셋', 's3~s5', '14.5~38.2초', '지도 위 칸 하나씩: 맡은 일 → 많거나 모자라면 들리는 말'),
    ('4 현장 조작', 's6~s7', '38.2~53.4초', '지도가 보컬 채널 EQ 화면이 된다(그림 C). 주파수 → 게인. 끝에 A로 돌아와 고친 소리'),
    ('5 정리', 's8', '53.4~64.2초', '지도 위 번호 ①②③(증상 → 대역)과 깎기 화살표'),
    ('6 끝 화면', 's9', '64.2~68.6초', '댓글을 청하는 말, 뮤와 계정 이름'),
]
rows = '\n'.join(f'      <tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d in plan)

t = open(TPL, encoding='utf-8').read()
t = t.replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 16 목소리 EQ 대역</title>')
t = t.replace('<h1>NN 편 제목(첫 화면 질문)</h1>', '<h1>16 먹먹한 목소리, EQ 어디를?</h1>')
t = t.replace('<p>스토리보드 · 예상 길이 00초 · 컷 00개 · 기획서 <code>script.md</code> · 작성 YYYY-MM-DD</p>',
              f'<p>스토리보드 · 예상 길이 약 69초 · 컷 {len(cuts)}개 · 그림 셋(A 전체 → B 목소리 지도 → C 보컬 채널 EQ → A → B) · 기획서 <code>script.md</code> · 작성 2026-12-13</p>')
t = re.sub(r'<tbody>.*?</tbody>', '<tbody>\n' + rows + '\n    </tbody>', t, flags=re.S)
t = re.sub(r'<main>.*?</main>', '<main>\n' + '\n'.join(sec) + '\n</main>', t, flags=re.S)
open(OUT, 'w', encoding='utf-8').write(t)
print(len(cuts), 'cuts')
