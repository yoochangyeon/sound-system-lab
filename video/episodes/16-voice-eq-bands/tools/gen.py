"""16편 「보컬 EQ 가이드」 스토리보드 생성기(고침 1, 2026-12-14).
틀(.claude/skills/video-storyboard/storyboard-template.html)의 <style>은 그대로 두고 머리 표와 컷만 채운다.
쓰는 법(저장소 루트에서):
  python3 -I video/episodes/16-voice-eq-bands/tools/gen.py .claude/skills/video-storyboard/storyboard-template.html video/episodes/16-voice-eq-bands/storyboard.html
좌표는 영상과 같은 1080×1920이다. 편집자는 picA·picB의 좌표와 hill()의 덩어리 모양을 그대로 옮겨 쓸 수 있다."""
import math, re, sys

TPL, OUT = sys.argv[1], sys.argv[2]

INK = '#15171a'; RED = '#f0443c'; YEL = '#ffbe1a'; GRN = '#14c476'; DGRN = '#0a7548'; GREY = '#9aa0a8'
SH_PANEL = '0 14px 30px rgba(3,40,24,0.4)'
SH_PART = '0 8px 16px rgba(21,23,26,0.22)'
SH_HAND = '0 6px 10px rgba(21,23,26,0.35)'

# 대역 넷(낮은 쪽부터). 숫자는 레슨 기준(script.md 「장면」 근거 칸)
ZONES = {
    'noise': (50, 100, '잡음', '100 아래'),
    'body': (200, 500, '몸통', '200~500'),
    'clear': (2000, 4000, '또렷함', '2~4k'),
    'sss': (6000, 9000, '치찰음', '6~9k'),
}
VIEWS = {'full': (50, 15000), 'low': (40, 1300), 'high': (900, 15000)}

# EQ 화면(먹색) 안의 지도 자리
SX0, SX1 = 130, 950      # 가로
BASE = 850               # 축(덩어리 바닥)


def fx(f, view):
    lo, hi = VIEWS[view]
    return SX0 + (SX1 - SX0) * math.log10(f / lo) / math.log10(hi / lo)


def div(cls, x, y, w, h, text='', style=''):
    st = f'left: {x:.0f}px; top: {y:.0f}px; width: {w:.0f}px; height: {h:.0f}px;' + (' ' + style if style else '')
    c = f' class="{cls}"' if cls else ''
    return f'<div{c} style="{st}">{text}</div>'


def tag(x, y, text, color=RED, w=None, fg='#fff', size=36):
    w = w or (len(text) * size + 40)
    return div('', x, y, w, size + 30, text,
               f'display:flex;align-items:center;justify-content:center;background:{color};color:{fg};'
               f'font-size:{size}px;font-weight:800;border-radius:999px;box-shadow:{SH_HAND};white-space:nowrap;')


def num(x, y, n):
    return div('', x, y, 76, 76, str(n),
               f'display:flex;align-items:center;justify-content:center;background:{YEL};color:{INK};'
               f'font-size:46px;font-weight:900;border-radius:50%;border:4px solid {INK};box-shadow:{SH_HAND};')


def arrow(x, y, color=RED):
    return div('', x, y, 60, 70, '▼', f'font-size:56px;color:{color};text-align:center;line-height:70px;')


def title():
    return ('<div class="t-label">목소리 높이별로 보기</div>'
            '<div class="t-q">보컬 <mark>EQ 가이드</mark></div>')


def sub(a, b):
    return f'<div class="sub"><span>{a}</span><span>{b}</span></div>'


def mark(s):
    return re.sub(r'==(.+?)==', r'<mark>\1</mark>', s)


def zoombox(x, y, w, h):
    return div('', x, y, w, h, '', f'border:6px dashed {YEL};border-radius:24px;')


# ---------- 그림 A: 마이크 → 믹서 → 스피커(전체) ----------
def picA(bead=None, box=None, clean=False):
    out = [div('panel', 60, 420, 960, 840, '', f'box-shadow:{SH_PANEL};')]
    col = GRN if clean else '#c9ced4'
    out.append(f'<svg style="left:0;top:0;width:1080px;height:1920px" viewBox="0 0 1080 1920">'
               f'<path d="M205 1190 L205 1215 L430 1215 L430 1150" fill="none" stroke="{col}" stroke-width="12" stroke-linecap="round"/>'
               f'<path d="M650 1150 L650 1215 L870 1215 L870 880" fill="none" stroke="{col}" stroke-width="12" stroke-linecap="round"/>'
               '</svg>')
    out.append(div('obj', 120, 520, 170, 680, '마이크<br>스탠드', f'box-shadow:{SH_PART};'))
    out.append(div('', 120, 440, 240, 66, '목소리', f'display:flex;align-items:center;justify-content:center;'
                   f'background:#fff;border:4px solid {INK};border-radius:999px;font-size:34px;font-weight:800;color:{INK};box-shadow:{SH_PART};'))
    out.append(div('dark', 380, 860, 300, 300, '', f'box-shadow:{SH_PART};padding:0;'))
    out.append(div('', 400, 876, 260, 40, '믹서', 'color:#cfd3d8;font-size:30px;font-weight:700;text-align:center;'))
    for i, cx in enumerate([440, 500, 560, 620]):
        on = i == 0
        out.append(div('', cx - 5, 940, 10, 190, '', f'background:{"#8a9098" if on else "#4b5058"};border-radius:5px;'))
        if on:
            out.append(div('', cx - 30, 1020, 60, 36, '', f'background:#fff;border-radius:8px;box-shadow:{SH_HAND};'))
        else:
            out.append(div('', cx - 22, 1040, 44, 28, '', 'background:#5c626a;border-radius:6px;'))
    out.append(div('', 404, 1132, 80, 26, '보컬', f'color:{YEL};font-size:24px;font-weight:800;text-align:center;'))
    out.append(div('obj', 760, 480, 230, 400, '메인<br>스피커', f'box-shadow:{SH_PART};'))
    wc = GRN if clean else '#8a9098'
    arcs = ''.join(f'<path d="M{740 - r} {600 - r * 0.6} Q{700 - r * 1.4} 680 {740 - r} {760 + r * 0.6}" fill="none" stroke="{wc}" stroke-width="8" stroke-linecap="round"/>'
                   for r in (20, 70, 120))
    out.append(f'<svg style="left:0;top:0;width:1080px;height:1920px" viewBox="0 0 1080 1920">{arcs}</svg>')
    if bead:
        out.append(div('', bead[0] - 18, bead[1] - 18, 36, 36, '', f'background:{YEL};border:4px solid {INK};border-radius:50%;box-shadow:{SH_HAND};'))
    if box:
        out.append(zoombox(*box))
    return out


# ---------- 그림 B: 보컬 채널 EQ(화면 + HPF 스위치 + 손잡이 둘) ----------
def hill(f, bumps, hpf):
    """목소리 덩어리 높이(px). 설명용 모양이지 잰 스펙트럼이 아니다."""
    lf = math.log10(f)
    h = 200 * math.exp(-((lf - 2.55) / 0.5) ** 2) + 90 * math.exp(-((lf - 3.45) / 0.35) ** 2) + 45 * math.exp(-((lf - 3.88) / 0.12) ** 2)
    if f < 100:
        h *= max(0, (f - 70) / 30)
    for z, k in bumps.items():
        lo, hi = ZONES[z][0], ZONES[z][1]
        c = (math.log10(lo) + math.log10(hi)) / 2
        wd = (math.log10(hi) - math.log10(lo)) / 2
        h += k * 70 * math.exp(-((lf - c) / (wd * 0.9)) ** 2)
    if hpf:
        h *= 1 / (1 + (100 / f) ** 6)
    return max(0, h)


def noise(f, hpf):
    """100 Hz 아래 잡음(회색 덩어리)."""
    if hpf:
        return 0
    lf = math.log10(f)
    return 120 * math.exp(-((lf - 1.82) / 0.12) ** 2)


def picB(view='full', lit=(), bumps=None, hpf=False, center=None, depth=0.0, tags=(), nums=(), arrows=(),
         hand=None, freq_deg=60, gain_deg=0, labels=True, box=None, deesser=None, narrow=False, dim_labels=False):
    bumps = bumps or {}
    out = [div('panel', 60, 420, 960, 840, '', f'box-shadow:{SH_PANEL};')]
    out.append(div('dark', 90, 440, 900, 480, '', f'box-shadow:{SH_PART};padding:0;'))
    lo, hi = VIEWS[view]
    svg = ['<svg style="left:0;top:0;width:1080px;height:1920px" viewBox="0 0 1080 1920">',
           f'<clipPath id="scr"><rect x="100" y="450" width="880" height="460" rx="28"/></clipPath><g clip-path="url(#scr)">']
    # 대역 칸
    for z, (zlo, zhi, name, rng) in ZONES.items():
        a, b = fx(zlo, view), fx(zhi, view)
        if z == 'sss' and narrow:
            a, b = fx(7000, view), fx(7700, view)
        on = z in lit
        fill = 'rgba(255,190,26,0.28)' if on else 'rgba(255,255,255,0.05)'
        svg.append(f'<rect x="{a:.0f}" y="540" width="{b - a:.0f}" height="{BASE - 540}" fill="{fill}" stroke="{YEL if on else "#3a3f46"}" stroke-width="{4 if on else 2}"/>')
    # 잡음과 목소리 덩어리
    fs = [lo * (hi / lo) ** (i / 120) for i in range(121)]
    npts = [(fx(f, view), BASE - noise(f, hpf)) for f in fs]
    if not hpf:
        svg.append('<path d="M' + ' L'.join(f'{x:.0f} {y:.0f}' for x, y in npts) + f' L{npts[-1][0]:.0f} {BASE} L{npts[0][0]:.0f} {BASE} Z" fill="rgba(154,160,168,0.45)" stroke="#9aa0a8" stroke-width="4"/>')
    pts = [(fx(f, view), BASE - hill(f, bumps, hpf)) for f in fs]
    svg.append('<path d="M' + ' L'.join(f'{x:.0f} {y:.0f}' for x, y in pts) + f' L{pts[-1][0]:.0f} {BASE} L{pts[0][0]:.0f} {BASE} Z" fill="rgba(20,196,118,0.30)" stroke="{GRN}" stroke-width="6"/>')
    # EQ 곡선(노랑): 0 dB 선 y 600, HPF 꺾임, 종 모양 한 개
    cpts = []
    for f in fs:
        g = 0.0
        if hpf:
            g += 3.0 * (1 - 1 / (1 + (100 / f) ** 10))
        if center:
            g += depth * math.exp(-((math.log10(f) - math.log10(center)) / 0.13) ** 2)
        cpts.append((fx(f, view), 600 + min(g, 3.2) * 70))
    svg.append('<path d="M' + ' L'.join(f'{x:.0f} {y:.0f}' for x, y in cpts) + f'" fill="none" stroke="{YEL}" stroke-width="7"/>')
    if center:
        svg.append(f'<circle cx="{fx(center, view):.0f}" cy="{600 + depth * 70:.0f}" r="15" fill="{YEL}" stroke="#fff" stroke-width="4"/>')
    # 축과 눈금
    svg.append(f'<line x1="{SX0}" y1="{BASE}" x2="{SX1}" y2="{BASE}" stroke="#cfd3d8" stroke-width="3"/>')
    for f, t in ((100, '100'), (1000, '1k'), (10000, '10k')):
        if lo <= f <= hi:
            x = fx(f, view)
            svg.append(f'<text x="{x:.0f}" y="{BASE + 36}" font-size="28" fill="#cfd3d8" text-anchor="middle">{t}</text>')
    svg.append('</g>')
    # 아래 조작부: HPF 스위치, 주파수, 게인
    on_col = GRN if hpf else '#c9ced4'
    svg.append(f'<rect x="150" y="990" width="150" height="76" rx="38" fill="{on_col}" stroke="{INK}" stroke-width="5"/>')
    kx = 262 if hpf else 188
    svg.append(f'<circle cx="{kx}" cy="1028" r="30" fill="#fff" stroke="{INK}" stroke-width="5" style="filter:drop-shadow({SH_HAND})"/>')
    svg.append(f'<text x="225" y="1130" font-size="40" font-weight="900" fill="{INK}" text-anchor="middle">HPF</text>')
    svg.append(f'<text x="225" y="1170" font-size="28" font-weight="700" fill="#555b64" text-anchor="middle">아래를 자름</text>')

    def knob(cx, deg, lab, sublab):
        s = []
        for t in range(-135, 136, 27):
            a = math.radians(t - 90)
            s.append(f'<line x1="{cx + 100 * math.cos(a):.0f}" y1="{1040 + 100 * math.sin(a):.0f}" x2="{cx + 110 * math.cos(a):.0f}" y2="{1040 + 110 * math.sin(a):.0f}" stroke="#9aa0a8" stroke-width="5"/>')
        a = math.radians(deg - 90)
        s.append(f'<circle cx="{cx}" cy="1040" r="84" fill="#fff" stroke="{INK}" stroke-width="6" style="filter:drop-shadow({SH_HAND})"/>')
        s.append(f'<line x1="{cx}" y1="1040" x2="{cx + 70 * math.cos(a):.0f}" y2="{1040 + 70 * math.sin(a):.0f}" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>')
        s.append(f'<text x="{cx}" y="1190" font-size="40" font-weight="900" fill="{INK}" text-anchor="middle">{lab}</text>')
        s.append(f'<text x="{cx}" y="1230" font-size="28" font-weight="700" fill="#555b64" text-anchor="middle">{sublab}</text>')
        return ''.join(s)
    svg.append(knob(520, freq_deg, '주파수', '어디를'))
    svg.append(knob(800, gain_deg, '게인', '얼마나'))
    svg.append('</svg>')
    out.append(''.join(svg))
    # 칸 이름(화면 안 위쪽)
    if labels:
        for z, (zlo, zhi, name, rng) in ZONES.items():
            a, b = fx(zlo, view), fx(zhi, view)
            cx = (a + b) / 2
            if cx < 120 or cx > 960:
                continue
            on = z in lit
            col = '#ffffff' if on else ('#6b7178' if dim_labels else '#9aa0a8')
            rcol = '#6b7178' if (z == 'sss' and narrow) else col
            out.append(div('', cx - 95, 456, 190, 84, f'{name}<br><span style="font-size:26px;font-weight:700;color:{rcol}">{rng}</span>',
                           f'text-align:center;font-size:34px;font-weight:900;line-height:1.15;color:{col};'))
    for (x, y, t, c) in tags:
        out.append(tag(x, y, t, c))
    for (x, y, n) in nums:
        out.append(num(x, y, n))
    for (x, y) in arrows:
        out.append(arrow(x, y))
    if deesser:
        out.append(tag(deesser[0], deesser[1], '디에서', '#fff', fg=INK, size=34))
    if hand:
        out.append(div('', hand[0], hand[1], 100, 100, '손가락', f'display:flex;align-items:center;justify-content:center;background:#f5c9ad;'
                       f'border:3px solid #7a4636;border-radius:34px;font-size:22px;color:#7a4636;box-shadow:{SH_HAND};'))
    if box:
        out.append(zoombox(*box))
    return out


def endscreen():
    return [div('', 340, 640, 400, 377, '<img src="../../shared/character/mue-base.svg" alt="뮤(기본)" style="width:100%;height:100%;object-fit:contain">'),
            div('', 120, 1060, 840, 80, 'unmute_please_', 'text-align:center;font-size:60px;font-weight:800;color:#fff;'),
            div('', 120, 1150, 840, 60, '뮤트 좀 풀어주세요', 'text-align:center;font-size:40px;font-weight:700;color:#cfeadd;')]


# ---------- 나레이션·근거 ----------
L = {'w51': 'src/content/lessons/w5/01-eq.mdx', 'w52': 'src/content/lessons/w5/02-eq-controls.mdx',
     'a05': 'src/content/lessons/advanced/05-sidechain-deesser.mdx', 'w11': 'src/content/lessons/w1/01-sound.mdx'}


def code(k):
    return ' · '.join(f'<code>{L[x]}</code>' for x in k.split())


N = {
    1: '보컬 이큐 가이드예요. 이큐 화면에 목소리를 높이별로 펼쳐 놓고 낮은 칸부터 볼게요.',
    2: '백 헤르츠 아래는 에어컨, 발소리 같은 잡음 자리예요. 잡음이 웅웅 울리면 에이치피에프를 켜서 그 아래를 잘라요.',
    3: '이백에서 오백 헤르츠는 목소리의 몸통이에요. 목소리를 따뜻하게 하지만, 이 칸이 크면 이불을 덮은 듯 먹먹해져요.',
    4: '소리가 먹먹하면 주파수 손잡이로 이 칸을 고르고 게인 손잡이를 조금 내려 깎아요.',
    5: '이 케이에서 사 케이는 말을 알아듣게 하는 칸이에요. 이 칸이 커서 소리가 날카롭게 쏘면 살짝 깎고, 이 칸이 모자라면 말이 묻혀요.',
    6: '스, 츠 같은 치찰음은 흔히 육에서 구 케이 언저리예요. 이 소리가 귀를 찌르면, 치찰음이 셀 때만 눌러 주는 디에서를 써요.',
    7: '정리하면, 웅웅 울리면 에이치피에프, 먹먹하면 이백에서 오백, 날카로우면 이 케이에서 사 케이, 스 소리가 세면 디에서예요. 그 칸을 올리기보다 먼저 조금 깎아 보세요.',
    8: '궁금한 주제가 있으면 댓글로 남겨 주세요.',
}

cuts = []


def cut(sc, t0, t1, els, s1, s2, move, sound, basis, narr=None, notitle=False):
    cuts.append(dict(sc=sc, t0=t0, t1=t1, els=els, s1=s1, s2=s2, move=move, sound=sound, basis=basis, narr=narr, notitle=notitle))


# s1 여는 장면(가이드) — 그림 A → B
cut(1, 0.0, 3.0, picA(bead=(330, 1215)),
    '보컬 ==EQ 가이드==', '칸마다 하나씩 짚어요',
    '0.0 제목과 판·마이크 스탠드·믹서·메인 스피커가 이미 보인다(썸네일 후보는 컷 3·커버). 0.3 노란 구슬 하나가 마이크 밑에서 소리 길을 따라 믹서의 보컬 채널로 간다(1.2초). 움직이는 것은 구슬 하나',
    '톡(0.2, 제목)', 'w51', narr='「보컬 이큐 가이드예요.」')
cut(1, 3.0, 6.0, picA(box=(392, 870, 120, 290)),
    '==EQ== 화면에', '목소리를 펼쳐 놓고',
    '3.0 구슬이 보컬 채널에 닿아 멈추고, 그 채널에 노란 점선 테두리(확대할 자리) → 5.4 테두리 자리가 0.6초(power2.inOut)에 판 크기로 커지기 시작한다(10·11편 창 방법)',
    '휙(5.4, 그림 전환)', 'w51', narr='「이큐 화면에 목소리를 높이별로 펼쳐 놓고」')
cut(1, 6.0, 9.0, picB(view='full', labels=True, dim_labels=True, freq_deg=60),
    '낮은 칸부터', '==차례로== 볼게요',
    '6.0 창이 판을 덮으면 그림 B: 위는 EQ 화면(먹색), 아래는 HPF 스위치·주파수·게인 손잡이. 화면에 가로축(100·1k·10k, 로그) → 회색 잡음 덩어리와 초록 목소리 덩어리가 차오르고(0.8초) → 칸 이름 넷(잡음·몸통·또렷함·치찰음)이 왼쪽부터 흐리게 놓인다(0.25초 간격)',
    '톡(7.4, 칸 이름)', 'w51 a05', narr='「낮은 칸부터 볼게요.」')

# s2 100 아래 + HPF — 화면이 낮은 쪽으로 다가감
cut(2, 9.0, 11.8, picB(view='low', lit=('noise',), tags=((150, 560, '에어컨 · 발소리', '#5c626a'),)),
    '100 Hz 아래는', '에어컨·발소리 같은 ==잡음== 자리',
    '9.0 화면 안 지도만 0.6초에 낮은 쪽(40 Hz~1.3 kHz)으로 다가간다(손잡이 줄은 그대로). 잡음 칸이 켜지고 회색 딱지 「에어컨 · 발소리」',
    '없음', 'w51', narr='「백 헤르츠 아래는 에어컨, 발소리 같은 잡음 자리예요.」')
cut(2, 11.8, 14.6, picB(view='low', lit=('noise',), tags=((180, 560, '웅웅 울림', RED),), hand=(300, 1060)),
    '잡음이 웅웅 울리면', '==HPF==를 켜서',
    '11.8 딱지가 빨간 「웅웅 울림」으로 바뀐다 → 12.6 손가락이 HPF 스위치 옆에 닿는다',
    '없음', 'w51', narr='「잡음이 웅웅 울리면 에이치피에프를 켜서」')
cut(2, 14.6, 17.5, picB(view='low', lit=('noise',), hpf=True, hand=(300, 1060)),
    '100 Hz 아래를', '==잘라요==',
    '14.6 HPF 스위치가 딸깍 켜진다(손잡이가 오른쪽으로, 초록). 같은 순간 노란 곡선의 왼쪽 끝이 100 Hz 아래에서 꺾여 내려가고 회색 잡음 덩어리가 꺼진다(0.5초). 그다음 멈춘다',
    '딸깍(14.6, 스위치)', 'w51', narr='「그 아래를 잘라요.」')

# s3 몸통
cut(3, 17.5, 20.0, picB(view='low', lit=('body',), hpf=True),
    '200~500 Hz는', '목소리의 ==몸통==',
    '17.5 잡음 칸이 꺼지고(HPF는 켜진 채) 몸통 칸이 켜진다. 움직이는 것은 칸 하나',
    '톡(17.6)', 'w51', narr='「이백에서 오백 헤르츠는 목소리의 몸통이에요.」')
cut(3, 20.0, 22.6, picB(view='low', lit=('body',), hpf=True, bumps={'body': 0.3}, tags=((330, 560, '따뜻함', DGRN),)),
    '몸통은 목소리를', '==따뜻하게== 해요',
    '20.0 몸통 칸 안 덩어리가 숨 쉬듯 한 번 부풀었다 돌아온다(0.6초), 초록 딱지 「따뜻함」',
    '없음', 'w51', narr='「목소리를 따뜻하게 하지만,」')
cut(3, 22.6, 25.3, picB(view='low', lit=('body',), hpf=True, bumps={'body': 1.4}, tags=((300, 560, '답답 · 먹먹', RED),)),
    '이 칸이 크면', '==이불 덮은 듯== 먹먹해요',
    '22.6 몸통 칸의 덩어리가 위로 불어난다(0.8초) → 23.4 빨간 딱지 「답답 · 먹먹」. 불어난 뒤 멈춘다',
    '없음', 'w51', narr='「이 칸이 크면 이불을 덮은 듯 먹먹해져요.」')

# s4 조작(할 일)
cut(4, 25.3, 28.3, picB(view='low', lit=('body',), hpf=True, bumps={'body': 1.4}, center=320, depth=0.0, freq_deg=-60,
                        hand=(560, 1080), tags=((300, 560, '답답 · 먹먹', RED),)),
    '==주파수== 손잡이로', '이 칸을 고르고',
    '25.3 손가락이 주파수 손잡이에 닿아 왼쪽으로 돌린다(0.8초). 같은 값에 묶여 노란 곡선 위 점이 몸통 칸 가운데로 미끄러진다. 손잡이가 멈추면 점도 멈춘다',
    '딸깍(25.4, 손잡이)', 'w51 w52', narr='「소리가 먹먹하면 주파수 손잡이로 이 칸을 고르고」')
cut(4, 28.3, 31.7, picB(view='low', lit=('body',), hpf=True, bumps={'body': 0.0}, center=320, depth=1.0, freq_deg=-60, gain_deg=-45,
                        hand=(840, 1080)),
    '==게인== 손잡이를', '조금 내려 깎아요',
    '28.3 손가락이 게인 손잡이로 옮겨 조금 내린다(0.8초, 숫자 없음). 같은 값에 묶여 노란 곡선이 몸통 칸에서만 파이고, 불어났던 덩어리가 제 높이로 가라앉는다. 빨간 딱지가 옅어지며 사라진다',
    '딸깍(28.4) → 딩(29.6, 고친 뒤)', 'w51 w52', narr='「게인 손잡이를 조금 내려 깎아요.」')

# s5 또렷함 — 화면이 높은 쪽으로
cut(5, 31.7, 34.4, picB(view='high', lit=('clear',), hpf=True, center=320, depth=1.0, freq_deg=-60, gain_deg=-45),
    '2~4 kHz는', '말을 ==알아듣게== 하는 칸',
    '31.7 화면 안 지도가 0.6초에 높은 쪽(900 Hz~15 kHz)으로 미끄러진다(낮은 쪽 칸은 왼쪽 밖으로). 또렷함 칸이 켜진다',
    '휙(31.7, 지도 이동)', 'w51', narr='「이 케이에서 사 케이는 말을 알아듣게 하는 칸이에요.」')
cut(5, 34.4, 37.0, picB(view='high', lit=('clear',), hpf=True, bumps={'clear': 1.3}, tags=((420, 560, '날카롭게 쏜다', RED),), arrows=((520, 640),),
                        freq_deg=-60, gain_deg=-45),
    '이 칸이 커서 날카로우면', '==살짝 깎고==',
    '34.4 또렷함 칸의 덩어리가 뾰족이 솟는다(0.5초) → 34.9 빨간 딱지 「날카롭게 쏜다」 → 35.6 그 위에 작은 빨간 아래 화살표 하나(깎는 자리 표시. 손잡이는 움직이지 않는다)',
    '없음', 'w51 w52', narr='「이 칸이 커서 소리가 날카롭게 쏘면 살짝 깎고,」')
cut(5, 37.0, 39.7, picB(view='high', lit=('clear',), hpf=True, bumps={'clear': -0.8}, tags=((380, 560, '말이 묻힌다', '#5c626a'),),
                        freq_deg=-60, gain_deg=-45),
    '이 칸이 모자라면', '말이 ==묻혀요==',
    '37.0 화살표가 걷히고 솟았던 자리가 거꾸로 꺼진다(0.6초) → 37.6 회색 딱지 「말이 묻힌다」. 멈춘다',
    '없음', 'w51', narr='「이 칸이 모자라면 말이 묻혀요.」')

# s6 치찰음
cut(6, 39.7, 42.5, picB(view='high', lit=('sss',), hpf=True, narrow=True, tags=((640, 560, '스 · 츠', '#5c626a'),), freq_deg=-60, gain_deg=-45),
    '스 · 츠 같은', '==치찰음==은',
    '39.7 또렷함 칸이 제 모양으로 돌아간 뒤(0.4초) 치찰음 칸 가운데에 가는 노란 줄 하나와 딱지 「스 · 츠」',
    '톡(40.1)', 'a05', narr='「스, 츠 같은 치찰음은」')
cut(6, 42.5, 45.3, picB(view='high', lit=('sss',), hpf=True, tags=((640, 560, '스 · 츠', '#5c626a'),), freq_deg=-60, gain_deg=-45),
    '흔히', '==6~9 kHz== 언저리',
    '42.5 가는 줄이 양옆으로 벌어져 6~9 kHz 칸을 채운다(0.6초). 칸 이름 아래 숫자가 진해진다',
    '없음', 'a05', narr='「흔히 육에서 구 케이 언저리예요.」')
cut(6, 45.3, 48.2, picB(view='high', lit=('sss',), hpf=True, bumps={'sss': 1.2}, tags=((560, 560, '귀를 찌른다', RED),), deesser=(780, 650),
                        freq_deg=-60, gain_deg=-45, box=(80, 430, 920, 500)),
    '치찰음이 귀를 찌르면', '셀 때만 누르는 ==디에서==',
    '45.3 치찰음 칸에 좁은 봉우리, 빨간 딱지 「귀를 찌른다」 → 46.3 흰 딱지 「디에서」가 봉우리 위에 내려앉으며 봉우리만 눌러 낮춘다(0.4초, EQ 곡선과 손잡이는 그대로) → 47.7 화면에 노란 점선(다음: 화면 전체로 물러난다)',
    '없음', 'a05', narr='「이 소리가 귀를 찌르면, 치찰음이 셀 때만 눌러 주는 디에서를 써요.」')

# s7 정리 — 화면 전체로, 번호 넷
nb = {'body': 1.4, 'clear': 1.3, 'sss': 1.2}
c1, c2, c3, c4 = 120, 300, 610, 760
cut(7, 48.2, 50.6, picB(view='full', lit=('noise',), bumps=nb, nums=((c1, 560, 1),), freq_deg=60),
    '웅웅 울리면', '==HPF==',
    '48.2 지도가 0.6초에 전체(50 Hz~15 kHz)로 물러난다. 정리용으로 HPF는 꺼지고 곡선은 평평, 세 칸이 불어난 모양과 잡음 덩어리가 서 있다(움직이지 않는다) → 48.9 잡음 칸에 큰 번호 ①',
    '휙(48.2) → 톡(48.9)', 'w51', narr='「정리하면, 웅웅 울리면 에이치피에프,」')
cut(7, 50.6, 53.0, picB(view='full', lit=('noise', 'body'), bumps=nb, nums=((c1, 560, 1), (c2, 560, 2)), freq_deg=60),
    '먹먹하면', '==200~500 Hz==',
    '50.6 몸통 칸에 번호 ②. ①은 켜진 채 그대로',
    '톡(50.7)', 'w51', narr='「먹먹하면 이백에서 오백,」')
cut(7, 53.0, 55.4, picB(view='full', lit=('noise', 'body', 'clear'), bumps=nb, nums=((c1, 560, 1), (c2, 560, 2), (c3, 560, 3)), freq_deg=60),
    '날카로우면', '==2~4 kHz==',
    '53.0 또렷함 칸에 번호 ③',
    '톡(53.1)', 'w51', narr='「날카로우면 이 케이에서 사 케이,」')
cut(7, 55.4, 57.4, picB(view='full', lit=('noise', 'body', 'clear', 'sss'), bumps=nb, nums=((c1, 560, 1), (c2, 560, 2), (c3, 560, 3), (c4, 560, 4)),
                        deesser=(700, 660), freq_deg=60),
    '스 소리가 세면', '==디에서==',
    '55.4 치찰음 칸에 번호 ④와 흰 딱지 「디에서」(④만 모양이 다르다: 이큐가 아니라 다른 처리기)',
    '톡(55.5)', 'a05', narr='「스 소리가 세면 디에서예요.」')
cut(7, 57.4, 59.5, picB(view='full', lit=('noise', 'body', 'clear', 'sss'), bumps={'sss': 0.3}, hpf=True,
                        nums=((c1, 560, 1), (c2, 560, 2), (c3, 560, 3), (c4, 560, 4)), arrows=((c1 + 8, 640), (c2 + 8, 640), (c3 + 8, 640)),
                        deesser=(700, 660), freq_deg=60),
    '그 칸을 올리기보다', '먼저 조금 ==깎아요==',
    '57.4 ①②③ 아래에 빨간 아래 화살표가 0.3초 간격으로 차례로 내려오고, 닿은 칸이 차례로 가라앉는다(①은 잡음이 꺼짐, ②③은 봉우리가 내려감). 마지막으로 ④의 봉우리를 「디에서」 딱지가 눌러 낮춘다(화살표 없음, 이큐로 깎는 것이 아니라서). 한 번에 하나. 다 가라앉으면 멈춘다',
    '딩(59.0)', 'w51 w52', narr='「그 칸을 올리기보다 먼저 조금 깎아 보세요.」')

# s8 댓글 + 끝 화면 — 전체(A)로 돌아옴
cut(8, 59.5, 61.7, picA(clean=True) + [tag(380, 440, '댓글로 알려 주세요', DGRN, w=380, size=34)],
    '궁금한 주제가 있으면', '==댓글==로 남겨 주세요',
    '59.5 그림 B가 0.6초에 줄어들며 A의 믹서 보컬 채널 자리로 들어가고 A 전체가 돌아온다. 소리 길과 스피커 물결이 초록. 말풍선 딱지 「댓글로 알려 주세요」가 톡 튀어 오른다',
    '휙(59.5) → 톡(60.2)', '없음', narr=N[8])
cut(8, 61.7, 63.9, endscreen(),
    '궁금한 주제가 있으면', '==댓글==로 남겨 주세요',
    '61.7 제목과 판이 걷히고 뮤(기본)와 계정 이름이 가운데에 나온다. 사이트 주소는 넣지 않는다',
    '없음(나레이션 끝음이 자연히 끝나게 0.6초 여유)', '없음', narr='앞 컷에서 이어짐', notitle=True)

# ---------- 출력 ----------
sec = []
for i, c in enumerate(cuts, 1):
    els = ([] if c['notitle'] else [title()]) + c['els'] + [sub(mark(c['s1']), mark(c['s2']))]
    basis = '없음' if c['basis'] == '없음' else code(c['basis'])
    sec.append(f'''  <section class="cut">
    <header><b>컷 {i}</b><span>s{c['sc']} · {c['t0']:.1f}~{c['t1']:.1f}초</span></header>
    <div class="frame"><div class="canvas">
      {''.join(els)}
    </div></div>
    <dl>
      <dt>나레이션</dt><dd>{c['narr'] or N[c['sc']]}</dd>
      <dt>움직임</dt><dd>{c['move']}</dd>
      <dt>소리</dt><dd>{c['sound']}</dd>
      <dt>근거</dt><dd>{basis}</dd>
    </dl>
  </section>''')

plan = [
    ('1 여는 말', 's1', '0~9.0초', '가이드라고 밝히고, 그림 A(마이크 → 믹서 → 스피커)의 보컬 채널을 창으로 키워 그림 B(보컬 채널 EQ)로'),
    ('2 낮은 쪽부터 훑기', 's2~s6', '9.0~48.2초', 'EQ 화면 안 지도가 낮은 쪽 → 높은 쪽으로 다가가며 칸 넷: 맡은 일 → 이런 소리면 여기를'),
    ('  └ 할 일', 's4', '25.3~31.7초', '먹먹 → 주파수(어디를) → 게인(얼마나), 곡선이 그 칸만 파인다'),
    ('3 정리', 's7', '48.2~59.5초', '화면 전체로 물러나 번호 ①~④(증상 → 손댈 곳)와 깎기 화살표'),
    ('4 끝 화면', 's8', '59.5~63.9초', 'A로 돌아와 댓글을 청하는 말, 뮤와 계정 이름'),
]
rows = '\n'.join(f'      <tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d in plan)
t = open(TPL, encoding='utf-8').read()
t = t.replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 16 보컬 EQ 가이드</title>')
t = t.replace('<h1>NN 편 제목(첫 화면 질문)</h1>', '<h1>16 보컬 EQ 가이드</h1>')
t = t.replace('<p>스토리보드 · 예상 길이 00초 · 컷 00개 · 기획서 <code>script.md</code> · 작성 YYYY-MM-DD</p>',
              f'<p>스토리보드 · 예상 길이 약 64초 · 컷 {len(cuts)}개 · 그림 둘(A 전체 → B 보컬 채널 EQ: 전체 → 낮은 쪽 → 높은 쪽 → 전체 → A) · 기획서 <code>script.md</code> · 고침 1 2026-12-14</p>')
t = re.sub(r'<tbody>.*?</tbody>', '<tbody>\n' + rows + '\n    </tbody>', t, flags=re.S)
t = re.sub(r'<main>.*?</main>', '<main>\n' + '\n'.join(sec) + '\n</main>', t, flags=re.S)
open(OUT, 'w', encoding='utf-8').write(t)
print(len(cuts), 'cuts', sum(len(re.sub(r'\s', '', v)) for v in N.values()), 'chars')
