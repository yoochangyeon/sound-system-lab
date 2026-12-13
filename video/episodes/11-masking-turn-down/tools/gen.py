# 11편 스토리보드 생성기(고침 2 · 내용 개편, 2026-12-13). 틀(storyboard-template.html)의 <style>을 그대로 두고 컷을 채운다.
# 그림 넷: A 무대 전체, B 주파수 지도(보컬 귀에 들리는 소리를 높이로 펼침), C 귀 속 높이별 칸, D 지도 + 믹서(채널 EQ → AUX 샌드).
# 소리 덩어리(목소리·기타·건반)는 주파수 지도 위의 언덕으로 그린다. 언덕 모양은 설명용 그림값이다(화면에 숫자로 내지 않는다).
# 돌리기: python3 video/episodes/11-masking-turn-down/tools/gen.py
import math
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[4]
TPL = (ROOT / '.claude/skills/video-storyboard/storyboard-template.html').read_text()
OUT = ROOT / 'video/episodes/11-masking-turn-down/storyboard.html'

INK, GREEN, GRAY, YEL, RED, MUTED, GROOVE = '#15171a', '#14c476', '#6b7079', '#ffbe1a', '#f0443c', '#555b64', '#dde1e6'
KEYS = '#3a3f47'  # 건반 언덕: 기타(회색)와 갈리는 짙은 먹회색


def d(cls='', txt='', **st):
    style = '; '.join(f"{k.replace('_', '-')}: {v}" for k, v in st.items())
    c = f' class="{cls}"' if cls else ''
    return f'      <div{c} style="{style}">{txt}</div>'


def box(x, y, w, h, cls='', txt='', **st):
    return d(cls, txt, left=f'{x}px', top=f'{y}px', width=f'{w}px', height=f'{h}px', **st)


def text(x, y, w, h, t, fs=28, fw=700, color=MUTED, align='left'):
    return box(x, y, w, h, '', t, font_size=f'{fs}px', font_weight=str(fw), color=color, text_align=align, line_height=f'{h}px', white_space='nowrap')


def ptr(r, dashed=False, color=YEL):
    x, y, w, h = r
    return box(x, y, w, h, '', '', border=f'6px {"dashed" if dashed else "solid"} {color}', border_radius='20px')


def tags(items, y=1228):
    e, x = [], 54
    for t in items:
        txt, kind = t if isinstance(t, tuple) else (t, '')
        w = int(len(txt.replace('<b>', '').replace('</b>', '')) * 27 + 48)
        bg = {'red': RED, 'green': '#0a7548', 'off': '#d5d8dd', '': INK}[kind]
        fg = INK if kind == 'off' else '#fff'
        txt = txt.replace('<b>', f'<b style="color: {YEL if kind != "off" else INK}">')
        sh = 'none' if kind == 'off' else '0 6px 10px rgba(21, 23, 26, 0.35)'
        e.append(box(x, y, w, 50, 'tag', txt, background=bg, color=fg, box_shadow=sh))
        x += w + 14
    return e


# ---------------------------------------------------------------- 주파수 지도(가로 = 높이, 20 Hz~20 kHz 로그 눈금)
def gauss(f, fc, oct_w):
    u = math.log2(f / fc) / oct_w
    return math.exp(-u * u)


def voice_lv(f):  # 기본음 둘레(낮은 쪽)와 2~4 kHz 둘레(또렷한 자리)에 둔덕이 있는 언덕
    if f < 90 or f > 9000:
        return 0
    return 0.62 * gauss(f, 230, 1.0) + 0.42 * gauss(f, 800, 1.3) + 0.5 * gauss(f, 2900, 0.6)


def guitar_lv(f):
    if f < 230 or f > 7000:
        return 0
    return 0.55 * gauss(f, 900, 1.6) + 0.55 * gauss(f, 3000, 0.7)


def keys_lv(f):
    if f < 240 or f > 6000:
        return 0
    return 0.62 * gauss(f, 600, 1.3) + 0.45 * gauss(f, 2800, 0.8)


def notch(f, depth):  # 2~4 kHz를 깎은 EQ(가운데 2.83 kHz)
    return 1 - depth * gauss(f, 2830, 0.55)


class Map:
    """r = (x, y, w, h): 지도 칸. 안쪽에 그림 칸(plot)을 둔다."""

    def __init__(self, r, mini=False):
        self.r = r
        x, y, w, h = r
        self.mini = mini
        pad = 24 if mini else 40
        # 큰 지도는 오른쪽을 80 비워 글자가 버튼 기둥(x 960~)에 들어가지 않게 한다
        self.px0, self.px1 = x + pad, x + w - (24 if mini else 80)
        self.base = y + h - (44 if mini else 96)
        self.top = y + (52 if mini else 150)

    def x(self, f):
        return self.px0 + math.log10(f / 20) / 3 * (self.px1 - self.px0)

    def hill(self, fn, scale=1.0, k=1.0, dn=0.0):
        hmax = self.base - self.top
        pts = []
        n = 120
        for i in range(n + 1):
            f = 20 * 10 ** (3 * i / n)
            v = fn(f) * scale * (notch(f, dn) if dn else 1)
            pts.append((self.x(f), self.base - v * hmax * k))
        return 'M' + ' L'.join(f'{a:.1f} {b:.1f}' for a, b in pts) + f' L{self.px1:.1f} {self.base} L{self.px0:.1f} {self.base} Z'


def map_svg(m, s):
    """s: dict(voice='hidden'|'shown'|'raised', inst='solid'|'outline'|'none', gk=1, kk=1, notch=0, vol=1, band=bool, nums=bool,
    glow=bool, ends=bool, red=bool, meter=None)"""
    x, y, w, h = m.r
    o = []
    hmax = m.base - m.top
    # 2~4 kHz 띠
    if s.get('band'):
        bx0, bx1 = m.x(2000), m.x(4000)
        o.append(f'<rect x="{bx0:.1f}" y="{m.top - 10}" width="{bx1 - bx0:.1f}" height="{m.base - m.top + 10}" fill="{YEL}" opacity="0.28"/>')
        o.append(f'<rect x="{bx0:.1f}" y="{m.top - 10}" width="{bx1 - bx0:.1f}" height="{m.base - m.top + 10}" fill="none" stroke="{RED if s.get("red") else YEL}" stroke-width="{3 if m.mini else 5}"/>')
    # 눈금
    for f in (100, 1000, 10000):
        o.append(f'<line x1="{m.x(f):.1f}" y1="{m.top - 10}" x2="{m.x(f):.1f}" y2="{m.base}" stroke="#e3e6ea" stroke-width="2"/>')
    vk = 1.6 if s.get('voice') == 'raised' else 1.0
    v_path = m.hill(voice_lv, 1.0, vk)
    dn = s.get('notch', 0)
    vol = s.get('vol', 1)
    inst = s.get('inst', 'solid')
    voice_mode = s.get('voice', 'hidden')
    sw = 3 if m.mini else 4
    if voice_mode in ('hidden', 'raised', 'shown'):
        o.append(f'<path d="{v_path}" fill="{GREEN}" stroke="#0a7548" stroke-width="{sw}"/>')
    if inst != 'none':
        for fn, col, kk in ((keys_lv, KEYS, s.get('kk', 1)), (guitar_lv, GRAY, s.get('gk', 1))):
            if kk <= 0:
                continue
            p = m.hill(fn, vol, kk, dn if col == GRAY or s.get('notch_k', True) else 0)
            if col == KEYS and s.get('k_notch') is not None:
                p = m.hill(fn, vol, kk, s['k_notch'])
            if col == GRAY and s.get('g_notch') is not None:
                p = m.hill(fn, vol, kk, s['g_notch'])
            if inst == 'outline':
                o.append(f'<path d="{p}" fill="none" stroke="{col}" stroke-width="{sw}" stroke-dasharray="12 9"/>')
            else:
                o.append(f'<path d="{p}" fill="{col}" fill-opacity="0.92" stroke="{INK}" stroke-width="{sw - 1}"/>')
    if voice_mode == 'shown' and inst != 'solid':
        pass
    if voice_mode == 'top':  # 목소리를 악기 위에 다시 그린다(드러난 것)
        o.append(f'<path d="{v_path}" fill="{GREEN}" stroke="#0a7548" stroke-width="{sw}"/>')
    if s.get('glow'):
        bx0, bx1 = m.x(2000), m.x(4000)
        o.append(f'<clipPath id="cb{id(s)}"><rect x="{bx0:.1f}" y="{m.top - 10}" width="{bx1 - bx0:.1f}" height="{hmax + 10}"/></clipPath>')
        o.append(f'<path d="{v_path}" fill="none" stroke="{YEL}" stroke-width="{8 if not m.mini else 5}" clip-path="url(#cb{id(s)})"/>')
    # 바닥선
    o.append(f'<line x1="{m.px0}" y1="{m.base}" x2="{m.px1}" y2="{m.base}" stroke="{INK}" stroke-width="3"/>')
    return o


def map_labels(m, s):
    e = []
    if m.mini:
        return e
    if s.get('ends', True):
        e.append(text(m.px0, m.base + 52, 300, 34, '← 낮은 소리', 28, 700, MUTED))
        e.append(text(m.px1 - 300, m.base + 52, 300, 34, '높은 소리 →', 28, 700, MUTED, 'right'))
    if s.get('nums'):
        for f, t in ((20, '20 Hz'), (100, '100'), (1000, '1k'), (10000, '10k'), (20000, '20k')):
            a = 'left' if f == 20 else ('right' if f == 20000 else 'center')
            xx = m.x(f) - (0 if a == 'left' else (160 if a == 'right' else 80))
            e.append(text(xx, m.base + 8, 160, 34, t, 28, 700, INK, a))
    if s.get('band_label'):
        bx = (m.x(2000) + m.x(4000)) / 2
        e.append(box(bx - 150, m.top - 70, 300, 52, 'tag', '또렷함&nbsp;<b style="color: #15171a">2~4 kHz</b>', background=YEL, color=INK, font_size='30px'))
    if s.get('meter') is not None:
        e += meter(910, m.top + 230, s['meter'])
        e.append(text(700, m.top + 2, 250, 34, '모니터 전체', 28, 700, MUTED, 'right'))
    return e


def meter(x, yb, n):
    e = []
    for i in range(8):
        c = '#d5d8dd'
        if i < n:
            c = GREEN if i < 5 else (YEL if i == 5 else RED)
        e.append(box(x, yb - i * 26, 30, 20, '', '', background=c, border_radius='4px'))
    return e


def svg(parts):
    return '      <svg style="position: absolute; left: 0; top: 0; overflow: visible" width="1080" height="1920" viewBox="0 0 1080 1920">' + ''.join(parts) + '</svg>'


# ---------------------------------------------------------------- A 무대 전체
A_EAR = (54, 440, 330, 250)       # 귀에 들리는 소리(작은 지도) -> B로 커지는 자리
A_MIX = (670, 632, 290, 440)      # 방송실 믹서 -> D로 커지는 자리
A_BALLOON = (684, 434, 272, 108)
A_ROWS = {'목소리': 840, '기타': 920, '건반': 1000}


def pic_a(s):
    e = []
    e.append(text(70, 400, 200, 34, '무대', 28, 800))
    e.append(text(700, 400, 200, 34, '방송실', 28, 800))
    e.append(box(54, 960, 600, 4, '', '', background='#d5d8dd'))
    e.append(box(664, 420, 6, 840, '', '', background='#eef0f2'))
    e.append(box(*A_EAR, 'box', '', border='2px solid #d5d8dd'))
    e.append(text(72, 448, 300, 34, '귀에 들리는 소리', 28, 800, INK))
    m = Map(A_EAR, mini=True)
    e.append(svg(map_svg(m, s.get('map', {}))))
    # 보컬(3D, 옆모습), 마이크 스탠드
    e.append(box(400, 440, 190, 300, 'obj part', '<div style="margin-top: 230px">보컬(3D)</div>', font_size='28px'))
    e.append(box(588, 514, 30, 30, '', '', background=INK, border_radius='50%'))
    e.append(box(600, 540, 8, 420, '', '', background='#8a8f97', border_radius='4px'))
    e.append(box(384, 520, 60, 0, '', '', border_top=f'5px dashed {YEL}'))
    e.append(box(444, 498, 38, 48, '', '', border=f'4px solid {YEL}', border_radius='50%'))
    e.append(box(400, 834, 190, 110, 'obj part', '모니터', font_size='30px', border_radius='50px 50px 12px 12px'))
    e.append(box(64, 736, 150, 170, 'obj part', '기타<br>앰프', font_size='30px'))
    e.append(box(228, 770, 160, 136, 'obj part', '건반', font_size='30px'))
    # 무대 → 방송실, 방송실 → 모니터 (선 하나씩, 멈춘 초록 선)
    e.append(box(128, 906, 24, 134, 'gut'))
    e.append(box(296, 906, 24, 134, 'gut'))
    e.append(box(592, 960, 24, 80, 'gut'))
    e.append(box(128, 1028, 552, 24, 'gut'))
    e.append(box(788, 1072, 24, 92, 'gut'))
    e.append(box(484, 1140, 328, 24, 'gut'))
    e.append(box(484, 944, 24, 220, 'gut'))
    e.append(text(520, 1172, 300, 34, '보컬 모니터로', 28, 700, MUTED))
    # 믹서
    e.append(box(680, 640, 270, 424, 'obj part', ''))
    e.append(text(700, 652, 230, 36, '믹서', 30, 800, INK))
    for name, cy in A_ROWS.items():
        e.append(text(700, cy - 50, 120, 32, name, 28, 700, MUTED))
        e.append(box(700, cy - 8, 230, 16, 'gut'))
        if s.get('fixed') and name != '목소리':
            # 「EQ에서 2~4 kHz를 깎았다」 작은 표시: 가운데가 파인 선(글자 없음)
            e.append(svg([f'<rect x="842" y="{cy - 50}" width="86" height="34" rx="8" fill="#fff" stroke="{INK}" stroke-width="2"/>',
                          f'<path d="M850 {cy - 40} L878 {cy - 40} Q885 {cy - 22} 892 {cy - 40} L920 {cy - 40}" fill="none" stroke="{INK}" stroke-width="3"/>']))
    for name, x in s.get('handles', {}).items():
        e.append(box(x, A_ROWS[name] - 22, 24, 44, 'cap'))
    for name, x in s.get('ghost', {}).items():
        e.append(box(x, A_ROWS[name] - 22, 24, 44, '', '', border='3px dashed #8a8f97', border_radius='6px'))
    if s.get('balloon'):
        e.append(box(690, 440, 260, 96, 'tag', '<div style="line-height: 1.2">제 소리 좀<br>더 주세요!</div>', background='#fff', color=INK, border='3px solid #15171a', font_size='30px', border_radius='22px'))
        e.append(box(618, 486, 74, 0, '', '', border_top='3px solid #15171a'))
    for r in s.get('targets', []):
        e.append(ptr(r, dashed=True))
    if s.get('arrow_rows'):
        e.append(box(940, 540, 0, 330, '', '', border_left=f'6px dashed {YEL}'))
    return e


# ---------------------------------------------------------------- B 주파수 지도
B_MAP = (54, 414, 972, 800)


def pic_b(s):
    e = [box(*B_MAP, 'box', '', border=f'2px solid {RED if s.get("boxred") else "#d5d8dd"}')]
    e.append(text(84, 432, 600, 44, s.get('title', '보컬 귀에 들리는 소리'), 36, 800, INK))
    m = Map(B_MAP)
    ms = s.get('map', {})
    e.append(svg(map_svg(m, ms)))
    e += map_labels(m, ms)
    for r in s.get('targets', []):
        e.append(ptr(r, dashed=True))
    for lab in s.get('names', []):
        nm, xx, yy, col = lab
        e.append(box(xx, yy, len(nm) * 30 + 30, 46, 'tag', nm, background='#fff', color=col, border=f'3px solid {col}', font_size='28px'))
    return e


# ---------------------------------------------------------------- C 귀 속 높이별 칸
SLOTS = [(31.25 * 2 ** i, 62.5 * 2 ** i) for i in range(9)]  # 한 옥타브씩. 2000~4000이 일곱째


def pic_c(s):
    e = [box(*B_MAP, 'box', '', border='2px solid #d5d8dd')]
    e.append(text(84, 432, 700, 44, '귀 속: 높이별 칸', 36, 800, INK))
    m = Map(B_MAP)
    hmax = m.base - m.top
    o = []
    lit = s.get('lit', [])
    for i, (f0, f1) in enumerate(SLOTS):
        x0, x1 = m.x(f0) + 4, m.x(f1) - 4
        fc = math.sqrt(f0 * f1)
        band = (f0 == 2000)
        o.append(f'<rect x="{x0:.1f}" y="{m.top + 30}" width="{x1 - x0:.1f}" height="{hmax - 30}" rx="10" fill="#f1f2f4" stroke="{YEL if band else "#d5d8dd"}" stroke-width="{6 if band else 2}"/>')
        v = voice_lv(fc) * hmax * s.get('vk', 1)
        g = max(guitar_lv(fc), keys_lv(fc)) * hmax * s.get('ik', 1)
        cw = (x1 - x0 - 12) / 2
        show = s.get('show', 'all')
        if show == 'all' or (show == 'band' and band) or (show == 'low' and i in (2, 3)):
            if v > 2:
                o.append(f'<rect x="{x0 + 4:.1f}" y="{m.base - v:.1f}" width="{cw:.1f}" height="{v:.1f}" fill="{GREEN}" opacity="{0.3 if (band and s.get("dim_band")) else 1}"/>')
            if g > 2:
                o.append(f'<rect x="{x0 + 8 + cw:.1f}" y="{m.base - g:.1f}" width="{cw:.1f}" height="{g:.1f}" fill="{GRAY}"/>')
        # 칸 위의 불: 그 칸에서 들리는 소리의 색
        if i in lit:
            col = GREEN if v > g else GRAY
            o.append(f'<circle cx="{(x0 + x1) / 2:.1f}" cy="{m.top - 4}" r="16" fill="{col}" stroke="{INK}" stroke-width="3"/>')
    o.append(f'<line x1="{m.px0}" y1="{m.base}" x2="{m.px1}" y2="{m.base}" stroke="{INK}" stroke-width="3"/>')
    e.append(svg(o))
    e += map_labels(m, {'nums': True})
    for t in s.get('notes', []):
        e.append(t)
    return e


# ---------------------------------------------------------------- D 지도 + 믹서
D_MAP = (54, 414, 972, 360)
EQ_G = (54, 800, 450, 380)   # 기타 EQ 칸
EQ_K = (530, 800, 450, 380)  # 건반 EQ 칸
D_ROWS = {'목소리': 880, '기타': 990, '건반': 1100}
D_HX = {'목소리': 560, '기타': 820, '건반': 800, 'low': 380}


def eq_panel(r, name, depth, finger=False):
    x, y, w, h = r
    e = [box(x, y, w, h, 'obj part', '')]
    e.append(text(x + 20, y + 10, w - 40, 36, f'{name} 채널 EQ', 28, 800, INK))
    m = Map((x, y + 40, w, h - 40), mini=True)
    o = []
    bx0, bx1 = m.x(2000), m.x(4000)
    o.append(f'<rect x="{bx0:.1f}" y="{m.top}" width="{bx1 - bx0:.1f}" height="{m.base - m.top}" fill="{YEL}" opacity="0.25"/>')
    mid = (m.top + m.base) / 2
    pts = []
    for i in range(81):
        f = 20 * 10 ** (3 * i / 80)
        pts.append((m.x(f), mid + depth * 70 * gauss(f, 2830, 0.55)))
    o.append('<path d="M' + ' L'.join(f'{a:.1f} {b:.1f}' for a, b in pts) + f'" fill="none" stroke="{INK}" stroke-width="4"/>')
    o.append(f'<line x1="{m.px0}" y1="{mid}" x2="{m.px1}" y2="{mid}" stroke="#c9cdd3" stroke-width="2" stroke-dasharray="6 6"/>')
    cx = m.x(2830)
    e.append(svg(o))
    e.append(box(cx - 20, mid + depth * 70 - 20, 40, 40, 'cap' + (' pressed' if finger else ''), '', border_radius='50%'))
    e.append(text(cx - 80, m.base + 4, 160, 30, '2~4k', 28, 700, MUTED, 'center'))
    return e


def pic_d(s):
    e = [box(*D_MAP, 'box', '', border='2px solid #d5d8dd')]
    e.append(text(80, 424, 600, 36, s.get('title', '보컬 귀에 들리는 소리'), 30, 800, INK))
    m = Map(D_MAP, mini=True)
    e.append(svg(map_svg(m, s.get('map', {}))))
    mode = s.get('mode', 'eq')
    if mode == 'eq':
        e += eq_panel(EQ_G, '기타', s.get('g_dn', 0), s.get('press') == 'g')
        e += eq_panel(EQ_K, '건반', s.get('k_dn', 0), s.get('press') == 'k')
    else:
        e.append(text(64, 790, 900, 40, '믹서 · 보컬 모니터로 보내는 양 (AUX 샌드)', 30, 800, INK))
        col = {'목소리': GREEN, '기타': GRAY, '건반': KEYS}
        for name, cy in D_ROWS.items():
            e.append(box(54, cy - 40, 190, 80, 'obj part', name, font_size='30px'))
            e.append(box(244, cy - 14, 680, 28, 'gut'))
            hx = s.get('handles', {}).get(name, D_HX[name])
            e.append(box(250, cy - 6, max(0, hx - 250), 12, '', '', background=col[name], border_radius='6px'))
            for gname, gx in s.get('ghost', {}).items():
                if gname == name:
                    e.append(box(gx, cy - 36, 44, 72, '', '', border='3px dashed #8a8f97', border_radius='8px'))
            e.append(box(hx, cy - 36, 44, 72, 'cap' + (' pressed' if s.get('press') == name else '')))
            if name == '목소리':
                e.append(box(hx + 60, cy - 22, 120, 44, 'tag', '그대로', font_size='28px'))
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
    e += {'A': pic_a, 'B': pic_b, 'C': pic_c, 'D': pic_d}[s['pic']](s)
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


def L(p):
    return f'<code>src/content/lessons/{p}.mdx</code>'


W501, W502, W301, W401, W402, W403, W602 = L('w5/01-eq'), L('w5/02-eq-controls'), L('w3/01-channel-strip'), L('w4/01-aux-bus'), L('w4/02-monitors'), L('w4/03-feedback'), L('w6/02-rehearsal')
X_MASK = '레슨 밖: Wikipedia 「Auditory masking」(https://en.wikipedia.org/wiki/Auditory_masking, 확인 2026-12-13) <b>확인 필요</b>'
X_QSC = '레슨 밖: QSC Sound Advice 「EQ tips for vocals」(https://support.qsc.com/en_US/sound-advice/sound-advice-%7C-eq-tips-for-vocals, 확인 2026-12-13. w5/01이 같은 글을 200~500 Hz 근거로 이미 쓴다) <b>확인 필요</b>'

N = {
    's1': '보컬이 제 소리 좀 더 주세요 하면, 목소리부터 올리고 싶죠. 정말 올리면 될까요?',
    's2': '지금 보컬 모니터에서 나오는 소리예요. 목소리가 악기에 묻혀요.',
    's3': '목소리를 또렷하게 만드는 대역, 그러니까 높이 구간은 이에서 사 킬로헤르츠예요.',
    's4': '그런데 기타와 건반도 이 대역에서 더 크게 울려요. 큰 소리가 같은 대역의 작은 소리를 덮는 것을 마스킹이라고 해요. 귀는 소리를 높이별 칸으로 나눠 듣는데, 한 칸에서는 큰 소리만 들리거든요.',
    's5': '목소리를 올리면 하울링이 나기 쉬워요. 그 전에 악기가 자리를 양보하게 해요.',
    's6': '첫째, 기타와 건반 채널의 이큐에서 이에서 사 킬로헤르츠를 조금 깎아요. 깎기 전과 깎은 뒤예요.',
    's7': '둘째, 그 모니터로 보내는 기타와 건반의 억스 샌드를 줄여도 돼요.',
    's8': '더 주세요를 받으면, 올리기 전에 같은 대역의 악기부터 양보하게 해 보세요.',
    's9': '궁금한 주제가 있으면 댓글로 남겨 주세요.',
}
C_ = '앞 컷에서 이어짐'

# 지도 상태 몇 가지
M_A = dict(voice='hidden', inst='solid')                       # 그대로: 목소리 언덕이 악기 뒤에 깔린다
M_SHOWV = dict(voice='hidden', inst='outline', band=True, glow=True, nums=True, band_label=True)
M_BAND = dict(voice='hidden', inst='solid', band=True, nums=True, band_label=True)
M_EQ = dict(voice='hidden', inst='solid', band=True, nums=True, band_label=True)  # 아래에서 g_notch/k_notch로 깎음
VOICE_ON_TOP = 'top'
A_MAP_A = dict(voice='hidden', inst='solid')
A_MAP_FIX = dict(voice='hidden', inst='solid', g_notch=0.7, k_notch=0.7, glow=True)


def m(**kw):
    base = dict(M_BAND)
    base.update(kw)
    return base


S = {
    's1': ['“제 소리 좀 더 주세요”', '<mark>목소리</mark>부터 올리고 싶죠'], 's1b': ['정말 <mark>올리면</mark>', '될까요?'],
    's2': ['지금 보컬 모니터 소리', '목소리가 <mark>묻혀요</mark>'],
    's3': ['목소리를 또렷하게 하는 대역', '<mark>2~4 kHz</mark>'],
    's4': ['기타·건반도 이 대역에서', '<mark>더 크게</mark> 울려요'], 's4b': ['큰 소리가 같은 대역의 작은 소리를', '덮어요: <mark>마스킹</mark>'],
    's4c': ['귀는 <mark>높이별 칸</mark>으로 나눠 듣고', '한 칸에선 큰 소리만 들려요'],
    's5': ['목소리를 올리면', '<mark>하울링</mark>이 나기 쉬워요'], 's5b': ['그 전에 악기가', '자리를 <mark>양보</mark>해요'],
    's6': ['① 기타·건반 EQ에서', '<mark>2~4 kHz</mark>를 조금 깎아요'], 's6b': ['깎기 전', '목소리가 <mark>묻혀요</mark>'], 's6c': ['깎은 뒤', '목소리가 <mark>또렷해요</mark>'],
    's7': ['② 그 모니터로 보내는', '기타·건반 <mark>AUX 샌드</mark>를 줄여요'], 's7b': ['크기로 양보해도', '목소리가 <mark>또렷해요</mark>'],
    's8': ['“더 주세요”를 받으면', '<mark>올리기 전에</mark>'], 's8b': ['같은 대역의 악기부터', '<mark>양보</mark>하게 해요'],
    's9': ['궁금한 주제가 있으면', '<mark>댓글</mark>로 남겨 주세요'],
}

# s1 ---------------------------------------------------------------- A
cut('s1', 0, 2.2, 0.0, 'A 무대', dict(pic='A', balloon=True, map=A_MAP_A), S['s1'], N['s1'],
    '0.0 질문과 <b>무대 전체</b>(3D 보컬·마이크·발밑 모니터·기타 앰프·건반, 방송실 믹서)가 이미 있다(썸네일). 왼쪽 위 「귀에 들리는 소리」 칸은 작은 주파수 지도다: 초록 목소리 언덕이 회색 기타·먹회색 건반 언덕 뒤에 깔려 낮은 쪽 끝만 보인다 → 0.3 <b>말풍선</b>이 톡 튀어나와 두 번 흔들린다(움직이는 것 하나)',
    '효과음 톡(0.0). 배경음악 시작', f'{W402} 첫 카드(인용 「제 소리 좀 더 주세요!」)')
cut('s1', 2.2, 4.4, 2.2, 'A 무대', dict(pic='A', balloon=True, map=A_MAP_A, handles={'목소리': 800}, ghost={'목소리': 900}, pointer=A_MIX, hand=(800, 852)),
    S['s1'], C_,
    '2.2 포인터가 말풍선에서 <b>믹서</b>로 옮겨 간다 → 2.5 목소리 줄에서 손잡이가 솟고 오른쪽에 「올린 자리」 점선 네모 → 3.0 손가락이 손잡이에 닿는다(움직이지 않는다: 올리고 싶은 마음)',
    '나레이션', f'{W402} 「“제 소리 좀 더 주세요”를 받으면」(그 채널에서 그 AUX로 가는 센드를 올린다)')
cut('s1', 4.4, 6.6, 4.4, 'A 무대', dict(pic='A', balloon=True, map=A_MAP_A, handles={'목소리': 800}, ghost={'목소리': 900}, qmark=(870, 760)),
    S['s1b'], C_, '4.4 손가락이 떨어지고 <b>노란 물음표</b>가 점선 네모 위로 튀어 오른다', '나레이션', W402)
# s2 ---------------------------------------------------------------- A -> B
cut('s2', 0, 2.4, 6.6, 'A 무대', dict(pic='A', map=A_MAP_A, targets=[A_EAR]),
    S['s2'], N['s2'],
    '0.0 손잡이·물음표·말풍선이 접힌다 → 0.4 「귀에 들리는 소리」 칸 둘레에 노란 점선 테두리(이 자리로 들어간다). 보컬 귀의 노란 고리에서 칸까지 노란 점선이 한 번 깜빡인다',
    '나레이션', W402)
cut('s2', 2.4, 4.6, 9.0, 'A → B', dict(pic='B', map=dict(voice='hidden', inst='solid'), title='보컬 귀에 들리는 소리'),
    S['s2'], C_,
    '<b>2.4 그 칸이 제자리에서 커져 판을 채운다(0.6초)</b>: 작은 지도가 그대로 큰 <b>주파수 지도</b>가 된다(같은 언덕, 같은 색). 무대 그림은 칸 뒤로 커지며 옅어진다. 아직 숫자는 없고 양 끝에 「← 낮은 소리」「높은 소리 →」만 있다. 3.4 언덕 이름 딱지 셋이 차례로 붙는다(목소리 → 기타 → 건반, 하나씩)',
    '효과음 휙(2.4, 커지기)', f'{W501} 「높이를 크게 세 칸으로 나눈다」(가로가 높이)')
cut('s2', 4.6, 7.3, 11.2, 'B 지도', dict(pic='B', problem=True, map=dict(voice='hidden', inst='solid'), names=[('목소리', 140, 960, '#0a7548'), ('기타', 830, 690, GRAY), ('건반', 440, 680, KEYS)], tags=['목소리·기타·건반을 본떠 만든 소리']),
    S['s2'], '(시험음 A)',
    '5.35 <b>시험음 A</b>(1.6초): 기타·건반 언덕만 소리에 맞춰 살짝 숨 쉬듯 부푼다(움직이는 것 한 무리). 목소리 언덕은 깔린 채 그대로. 제목 라벨 점이 빨강. 딱지 「목소리·기타·건반을 본떠 만든 소리」',
    '<b>시험음 A</b>(5.35~6.95, 그대로). 배경음악 끔', '시험음(script.md 「소리」)')
# s3 ---------------------------------------------------------------- B
cut('s3', 0, 2.4, 13.9, 'B 지도', dict(pic='B', map=dict(voice='hidden', inst='solid', nums=True), tags=['<b>대역</b>: 소리 높이의 한 구간']),
    S['s3'], N['s3'],
    '0.0 배경음악이 돌아온다. 가로축 아래에 숫자가 왼쪽부터 하나씩 찍힌다(20 → 100 → 1k → 10k → 20k Hz, 0.2초 간격) → 1.2 용어 딱지 「대역: 소리 높이의 한 구간」',
    '나레이션', f'{W501} 「높이를 크게 세 칸으로 나눈다」(20 Hz~20 kHz, 용어 대역)')
cut('s3', 2.4, 4.6, 16.3, 'B 지도', dict(pic='B', map=dict(voice='hidden', inst='outline', band=True, nums=True), tags=['<b>대역</b>: 소리 높이의 한 구간']),
    S['s3'], C_,
    '2.4 기타·건반 언덕이 점선 테두리만 남고 비쳐 보인다 → <b>뒤에 깔려 있던 목소리 언덕이 처음으로 다 보인다</b>(낮은 쪽 둔덕과 높은 쪽 둔덕) → 3.4 1k와 10k 사이에 <b>노란 띠(2~4 kHz)</b>가 위에서 내려와 선다',
    '나레이션', f'{W501} 「느낌을 말하는 말은 높이로 옮긴다」(2~4 kHz가 적으면 말이 묻힌다)')
cut('s3', 4.6, 6.7, 18.5, 'B 지도', dict(pic='B', map=dict(voice='hidden', inst='outline', band=True, nums=True, glow=True, band_label=True)),
    S['s3'], C_,
    '4.6 띠 위에 딱지 「또렷함 2~4 kHz」가 톡 붙고, <b>목소리 언덕의 띠 안 부분(높은 둔덕) 테두리에 노란 빛</b>이 한 번 돈다: 목소리의 또렷한 자리',
    '나레이션', f'{W501} 「느낌을 말하는 말은 높이로 옮긴다」, 주파수 지도의 「또렷함 2~4 kHz」 줄(<code>src/components/lesson/FrequencyMap.astro</code>), 출처 주석 ESTA(2 kHz 이상이 말의 명료도에 결정적)')
# s4 ---------------------------------------------------------------- B -> C
cut('s4', 0, 2.6, 20.6, 'B 지도', dict(pic='B', map=m(inst='solid', kk=0, glow=False), names=[('기타', 830, 690, GRAY)]),
    S['s4'], N['s4'],
    '0.0 점선이던 <b>기타 언덕이 다시 채워지며 솟는다</b>(0.5초). 띠 안에서 기타가 목소리의 높은 둔덕보다 높이 올라 덮는다. 기타 이름 딱지가 띠 위로',
    '나레이션', f'{X_QSC}(기타 등 악기의 4 kHz를 깎으라는 말 = 악기가 이 자리에서 목소리와 겹친다)')
cut('s4', 2.6, 4.6, 23.2, 'B 지도', dict(pic='B', map=m(inst='solid'), names=[('기타', 830, 690, GRAY), ('건반', 440, 680, KEYS)]),
    S['s4'], C_,
    '2.6 <b>건반 언덕도 채워지며 솟는다</b>(0.5초). 이제 띠 안의 목소리 둔덕이 둘 다에 덮여 안 보인다. 띠 테두리가 빨갛게 바뀐다',
    '나레이션', X_QSC)
cut('s4', 4.6, 7.4, 25.2, 'B 지도', dict(pic='B', problem=True, map=m(inst='solid', red=True), tags=[('<b>마스킹</b>: 같은 대역의 큰 소리가 작은 소리를 덮는 것', 'red')]),
    S['s4b'], C_,
    '4.6 빨간 용어 딱지 「마스킹: 같은 대역의 큰 소리가 작은 소리를 덮는 것」이 톡 → 5.4 덮인 자리에서 목소리 둔덕 윗선이 점선으로 한 번 비쳤다 사라진다(거기 있는데 안 들린다)',
    '효과음 톡(4.6, 마스킹 딱지)', X_MASK + '(동시 마스킹: 같은 주파수일 때 가장 세다)')
cut('s4', 7.4, 9.6, 28.0, 'B → C', dict(pic='C', show='all', lit=[], tags=[]),
    S['s4c'], C_,
    '<b>7.4 같은 가로축 위에서 언덕이 한 옥타브씩 칸으로 잘린다(0.6초)</b>: 연회색 칸 아홉, 칸마다 초록 막대(목소리)와 회색 막대(악기)가 그 높이에서의 크기로 선다. 2~4 kHz 칸만 노란 테두리. 제목이 「귀 속: 높이별 칸」으로 바뀐다',
    '나레이션', X_MASK + '(귀는 소리를 높이별로 나눠 듣는다. 같은 칸(청각 필터) 안의 두 소리는 하나로 들리고 작은 쪽이 큰 쪽에 가린다)')
cut('s4', 9.6, 12.2, 30.2, 'C 귀 칸', dict(pic='C', show='all', lit=[6], dim_band=True,
    notes=[box(613, 498, 240, 44, 'tag', '안 들려요', background=RED, color='#fff', font_size='28px')]),
    S['s4c'], C_,
    '9.6 <b>2~4 kHz 칸 위의 불이 회색으로 켜진다</b>(이 칸에서 들리는 것은 악기). 그 칸의 초록 막대가 옅어지고 빨간 딱지 「안 들려요」',
    '나레이션', X_MASK)
cut('s4', 12.2, 14.7, 32.8, 'C 귀 칸', dict(pic='C', show='all', lit=[6, 2, 3], dim_band=True,
    notes=[box(613, 498, 240, 44, 'tag', '안 들려요', background=RED, color='#fff', font_size='28px'), box(320, 498, 200, 44, 'tag', '들려요', background='#0a7548', color='#fff', font_size='28px')]),
    S['s4c'], C_,
    '12.2 낮은 쪽 칸 둘(125~500 Hz)의 불이 <b>초록</b>으로 켜진다(목소리가 더 큰 칸) + 딱지 「들려요」. 그래서 목소리는 들리기는 하는데 또렷하지 않다',
    '나레이션', X_MASK)
# s5 ---------------------------------------------------------------- C -> B
cut('s5', 0, 2.2, 35.3, 'C → B', dict(pic='B', map=m(voice='raised', inst='solid', red=False, meter=8), names=[]),
    S['s5'], N['s5'],
    '<b>0.0 칸이 다시 언덕으로 이어 붙는다(0.4초, 돌아오기)</b> → 0.5 <b>목소리 언덕 전체가 위로 커진다</b>(0.5초): 띠 안에서 악기 위로 머리를 내민다(그림은 이때) → 0.9 지도 오른쪽 위 「모니터 전체」 크기 막대가 여덟 칸까지 차 맨 위가 노랑·빨강',
    '나레이션', f'{W403} 첫 카드(보내는 양을 조금 올리자 「삐-」), {W501} Key 「먼저 깎기」(올리면 하울링이 나기 쉽고 여유도 준다)')
cut('s5', 2.2, 4.2, 37.5, 'B 지도', dict(pic='B', problem=True, map=m(voice='raised', inst='solid', meter=8), tags=[('하울링이 나기 쉬워요', 'red')]),
    S['s5'], C_,
    '2.2 빨간 딱지 「하울링이 나기 쉬워요」, 크기 막대 맨 위 칸이 깜빡인다(하울링 소리는 내지 않는다)',
    '나레이션', W403)
cut('s5', 4.2, 6.4, 39.5, 'B 지도', dict(pic='B', map=m(inst='solid', meter=5), targets=[(680, 690, 108, 150)], tags=['악기가 이 자리를 비켜 주면?']),
    S['s5b'], C_,
    '4.2 목소리 언덕이 제 크기로 내려앉고 크기 막대가 다섯 칸으로 → 4.8 띠 안의 악기 언덕 윗부분에 점선 「비켜 줄 자리」가 깜빡인다(움직이는 것 하나). 딱지 「악기가 이 자리를 비켜 주면?」',
    '나레이션', f'{W602} 「말이 먼저, 악기는 받침」(악기는 목소리가 묻히지 않을 만큼)')
# s6 ---------------------------------------------------------------- B -> A -> D
cut('s6', 0, 1.4, 41.6, 'B → A', dict(pic='A', map=A_MAP_A, targets=[A_MIX]),
    S['s6'], N['s6'],
    '<b>0.0 큰 지도가 무대의 「귀에 들리는 소리」 칸 자리로 줄어들며(0.5초) 무대 전체로 돌아온다</b> → 0.6 방송실 <b>믹서</b> 둘레에 노란 점선 테두리',
    '나레이션', f'{W501} 「오늘의 자리」(믹서 채널마다 EQ가 있다)')
cut('s6', 1.4, 3.0, 43.0, 'A → D', dict(pic='D', mode='eq', map=dict(voice='hidden', inst='solid', band=True), g_dn=0, k_dn=0, tags=['<b>EQ</b>: 높이별로 크기를 바꾸는 손잡이']),
    S['s6'], C_,
    '<b>1.4 믹서가 커져 판을 채운다(0.6초)</b>: 위쪽은 작은 주파수 지도(무대의 귀 칸이 옮겨 붙는다, 2~4 kHz 띠), 아래쪽은 <b>기타 채널 EQ</b>와 <b>건반 채널 EQ</b> 칸 둘(평평한 선, 2~4k 자리에 밝은 손잡이 점). 용어 딱지 「EQ: 높이별로 크기를 바꾸는 손잡이」',
    '효과음 휙(1.4, 커지기)', f'{W501} 「EQ는 높이별 음량 손잡이다」, {W502} 「손잡이 세 개」(주파수·게인·Q)')
cut('s6', 3.0, 5.0, 44.6, 'D 믹서(EQ)', dict(pic='D', mode='eq', map=dict(voice='hidden', inst='solid', band=True, g_notch=0.7), g_dn=1, k_dn=0, press='g', hand=(250, 1000), tags=['<b>EQ</b>: 높이별로 크기를 바꾸는 손잡이']),
    S['s6'], C_,
    '3.0 손가락이 <b>기타 EQ의 2~4k 점을 아래로 끌어내린다</b>(0.6초). 선이 그 자리만 파이고, 같은 순간 위쪽 지도에서 <b>기타 언덕의 띠 안 부분만 꺼진다</b>(조작과 결과가 한 화면에)',
    '효과음 딸깍(3.0)', f'{W502} 「깎기가 먼저다」, {X_QSC}')
cut('s6', 5.0, 6.8, 46.6, 'D 믹서(EQ)', dict(pic='D', mode='eq', map=dict(voice='hidden', inst='solid', band=True, g_notch=0.7, k_notch=0.7, glow=True), g_dn=1, k_dn=1, press='k', hand=(730, 1000), tags=['채널 EQ는 메인 스피커에도 같이 걸려요']),
    S['s6'], C_,
    '5.0 손가락이 <b>건반 EQ의 점</b>을 같은 만큼 내린다 → 건반 언덕의 띠 안 부분도 꺼진다 → 5.6 <b>목소리의 높은 둔덕이 띠 안에서 드러나고</b> 노란 빛이 한 바퀴 돈다 → 6.0 딱지 「채널 EQ는 메인 스피커에도 같이 걸려요」',
    '효과음 딸깍(5.0), 딩(5.6)', f'{W301} 「놓인 자리와 소리 순서는 다르다」(게인 → EQ → 모니터로 떼기 → 페이더: 채널 EQ는 모니터와 메인 둘 다에 걸린다)')
cut('s6', 6.8, 9.5, 48.4, 'D 믹서(EQ)', dict(pic='D', mode='eq', problem=True, title='지금 들리는 소리', map=dict(voice='hidden', inst='solid', band=True), g_dn=0, k_dn=0, tags=[('깎기 전', 'red'), ('깎은 뒤', 'off')]),
    S['s6b'], '(시험음 A → B 앞쪽: 깎기 전)',
    '6.8 두 EQ 점이 평평한 자리로 미끄러져 돌아간다(손가락 없이, 효과음 없이) → 7.65 <b>시험음 앞쪽</b>(깎기 전 1.6초): 「깎기 전」 칸이 빨강, 위쪽 지도는 목소리가 덮인 그대로',
    '<b>시험음 A → B</b>(7.65~11.15: 깎기 전 1.6초 + 쉼 0.3초 + 깎은 뒤 1.6초). 배경음악 끔', '시험음(script.md 「소리」)')
cut('s6', 9.5, 11.5, 51.1, 'D 믹서(EQ)', dict(pic='D', mode='eq', title='지금 들리는 소리', map=dict(voice='hidden', inst='solid', band=True, g_notch=0.7, k_notch=0.7), g_dn=1, k_dn=1, tags=[('깎기 전', 'off'), ('깎은 뒤', 'green')]),
    S['s6c'], '(시험음 A → B 뒤쪽: 깎은 뒤)',
    '9.25 쉼 0.3초 동안 두 EQ 점이 깎은 자리로 미끄러져 내려간다(효과음 없이) → 9.55 「깎은 뒤」 칸이 초록. 위쪽 지도에서 목소리 둔덕이 띠 안에 드러나 있다. 악기 언덕은 띠 밖에서는 그대로다(악기 소리는 거의 그대로 크다)',
    '시험음 뒤쪽. 시험음 안의 움직임에는 효과음을 넣지 않는다', '시험음(script.md 「소리」)')
# s7 ---------------------------------------------------------------- D (AUX)
cut('s7', 0, 2.2, 53.1, 'D 믹서(AUX)', dict(pic='D', mode='aux', map=dict(voice='hidden', inst='solid', band=True), tags=['이번엔 EQ는 평평하게 두고']),
    S['s7'], N['s7'],
    '0.0 두 EQ 점이 평평한 자리로 돌아가고(위쪽 지도의 악기 언덕이 다시 차오른다, 목소리가 덮인다) EQ 칸 둘이 아래로 접힌다 → 0.8 그 자리에 <b>「보컬 모니터로 보내는 양(AUX 샌드)」 줄 셋</b>이 솟는다: 목소리(딱지 「그대로」), 기타, 건반. 줄의 색 선 길이 = 보내는 양',
    '나레이션', f'{W401} 「AUX 센드: 따로 보내는 양」')
cut('s7', 2.2, 4.4, 55.3, 'D 믹서(AUX)', dict(pic='D', mode='aux', map=dict(voice='hidden', inst='solid', band=True, vol=0.6), handles={'기타': D_HX['low'], '건반': D_HX['low']}, ghost={'기타': D_HX['기타'], '건반': D_HX['건반']}, press='건반', hand=(330, 1110), tags=['메인 스피커로 가는 양은 그대로']),
    S['s7'], C_,
    '2.2 손가락이 <b>기타 손잡이를 왼쪽으로 끌어내린다</b>(0.5초) → 위쪽 지도에서 <b>기타 언덕 전체가 낮아진다</b> → 3.2 건반 손잡이도 같은 만큼 → 건반 언덕 전체가 낮아진다. 띠 안에서 목소리 둔덕이 위로 나온다(그림은 이때) → 3.8 딱지 「메인 스피커로 가는 양은 그대로」',
    '효과음 딸깍(2.2, 기타), 딸깍(3.2, 건반)', f'{W402} 「무대는 원래 시끄럽다」(모니터를 키우기 전에 그 모니터에서 다른 소리를 줄여 본다), 「회중석 소리는 그대로다」')
cut('s7', 4.4, 7.3, 57.5, 'D 믹서(AUX)', dict(pic='D', mode='aux', title='지금 들리는 소리', map=dict(voice='hidden', inst='solid', band=True, vol=0.6, glow=True), handles={'기타': D_HX['low'], '건반': D_HX['low']}, ghost={'기타': D_HX['기타'], '건반': D_HX['건반']}, tags=[('크기로 양보', 'green')]),
    S['s7b'], '(시험음 C: 볼륨 양보)',
    '4.4 손가락이 내려간다. 딱지 「크기로 양보」(초록) → 5.35 <b>시험음 C</b>(1.6초): 목소리 둔덕이 음마다 한 번씩 위로 뛴다(움직이는 것 하나)',
    '<b>시험음 C</b>(5.35~6.95). 배경음악 끔', '시험음(script.md 「소리」)')
# s8 ---------------------------------------------------------------- D -> A
cut('s8', 0, 2.4, 60.4, 'D → A', dict(pic='A', map=A_MAP_FIX, fixed=True, handles={'기타': 760, '건반': 760}, pointer=A_EAR),
    S['s8'], N['s8'],
    '<b>0.0 판이 믹서 자리로 줄어들며(0.5초) 무대 전체로 돌아온다.</b> 고친 상태다: 믹서의 기타·건반 줄에 「EQ 파임」 표시와 낮아진 손잡이, 왼쪽 위 작은 지도에서 목소리의 높은 둔덕이 드러나 있다(0초 화면과 같은 자리, 다른 상태) → 0.8 포인터가 작은 지도로',
    '나레이션. 배경음악이 돌아온다', W402)
cut('s8', 2.4, 4.4, 62.8, 'A 무대', dict(pic='A', map=A_MAP_FIX, fixed=True, handles={'기타': 760, '건반': 760}, balloon=True, pointer=A_BALLOON),
    S['s8'], C_,
    '2.4 <b>말풍선</b> 「제 소리 좀 더 주세요!」가 다시 튀어나온다 → 3.2 말풍선에서 노란 점선 화살표가 믹서의 <b>기타·건반 줄</b>로 내려온다(목소리 줄은 건너뛴다)',
    '나레이션', W402)
cut('s8', 4.4, 6.3, 64.8, 'A 무대', dict(pic='A', map=A_MAP_FIX, fixed=True, handles={'기타': 760, '건반': 760}, check=True, pointer=(680, 856, 276, 190)),
    S['s8b'], C_,
    '4.4 말풍선이 접히고 포인터가 기타·건반 줄을 감싼다 → 5.0 <b>제목 질문 끝에 노란 체크</b>',
    '효과음 딩(5.0, 체크)', f'{W402} 「무대는 원래 시끄럽다」')
# s9 ---------------------------------------------------------------- 끝 화면
cut('s9', 0, 3.7, 66.7, '끝 화면', dict(end=True), S['s9'], N['s9'],
    '0.0 제목과 판이 아래로 가라앉으며 걷히고, 가운데에 계정 이름 「뮤트 좀 풀어주세요 / unmute_please_」(뮤는 넣지 않는다. 기본값) → 0.25 댓글 한 줄 나레이션과 자막. 사이트 주소는 넣지 않는다',
    '배경음악이 마지막 0.5초에 줄어든다', '없음(2026-12-12 사용자 결정: 끝에 댓글을 청하는 한 줄)')

EXTRA_STYLE = '''<style>
/* 11편 부품 그림(고침 2, 2026-12-13). 틀의 <style>은 그대로 두고 이 편에서 쓰는 부품만 더했다.
   그림자 세 단은 video/CLAUDE.md 「화면 규칙」의 표와 같다. 생성기: tools/gen.py */
.canvas .panel { box-shadow: 0 14px 30px rgba(3, 40, 24, 0.4); }
.canvas .part { display: flex; align-items: center; justify-content: center; text-align: center; background: #fff; border: 3px solid #15171a; border-radius: 24px; padding: 6px; box-shadow: 0 8px 16px rgba(21, 23, 26, 0.22); font-weight: 700; color: #15171a; }
.canvas .box { background: #f6f7f8; border-radius: 30px; }
.canvas .gut { background: #dde1e6; border-radius: 12px; }
.canvas .cap { background: #f1f2f4; border: 3px solid #15171a; border-radius: 8px; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .cap.pressed { box-shadow: 0 2px 4px rgba(21, 23, 26, 0.35); }
.canvas .tag { display: flex; align-items: center; justify-content: center; background: #15171a; color: #fff; border-radius: 24px; font-size: 28px; font-weight: 700; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); white-space: nowrap; }
.canvas .arr { display: flex; align-items: center; justify-content: center; border-radius: 50%; font-weight: 900; background: #ffbe1a; color: #15171a; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .hand { display: flex; align-items: center; justify-content: center; background: #ffe2c2; border: 3px solid #15171a; border-radius: 50%; color: #15171a; font-size: 24px; font-weight: 700; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.cut > header em { font-style: normal; font-weight: 800; color: #0a7548; }
</style>'''

HEAD = '''<header class="doc">
  <h1>11 “더 주세요”, 올리면 될까요? (모니터 믹스 · 마스킹과 양보)</h1>
  <p>스토리보드 · 예상 길이 약 70초 · 컷 ''' + str(len(CUTS)) + '''개 · 기획서 <code>script.md</code> · 고침 2(내용 개편) 2026-12-13: 「크기」 설명을 「주파수 대역과 마스킹」으로 바꾸고, 고치는 법을 대역 양보(EQ)·볼륨 양보(AUX 샌드) 둘로</p>
  <p><b>고침 4(2026-12-13, 편집자):</b> 그림 A(무대 전체)는 2D 신호 흐름 그림이 아니라 three.js 3D 무대다(보컬·마이크 스탠드·발밑 모니터, 오른쪽 뒤 기타·건반, 카메라 앞 방송실 믹서, 보컬의 말풍선 「제 소리 좀 / 더 주세요!」). 아래 A가 나오는 컷의 그림은 고침 2의 기록이고, 정본은 <code>script.md</code> 「고침 4」 절이다.</p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간</th><th>그림</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>
      <tr><td>1 질문</td><td>s1</td><td>0~6.6초</td><td>A 무대</td><td>「제 소리 좀 더 주세요」를 받으면 목소리부터 올리고 싶다. 정말 올리면 될까?</td></tr>
      <tr><td>2 들어 보기</td><td>s2</td><td>6.6~13.9초</td><td>A → B</td><td>귀에 들리는 소리 칸이 주파수 지도로 커진다. 지금 소리(A)를 들려준다</td></tr>
      <tr><td>3 존재감 대역</td><td>s3</td><td>13.9~20.6초</td><td>B 지도</td><td>목소리를 또렷하게 만드는 대역은 2~4 kHz다(용어 대역)</td></tr>
      <tr><td>4 마스킹</td><td>s4</td><td>20.6~35.3초</td><td>B → C</td><td>기타·건반이 같은 대역에서 더 크게 울려 목소리를 덮는다(마스킹). 귀는 높이별 칸으로 나눠 듣고 한 칸에서는 큰 소리만 들린다</td></tr>
      <tr><td>5 올리면</td><td>s5</td><td>35.3~41.6초</td><td>C → B</td><td>목소리를 올리면 하울링이 나기 쉽다. 그 전에 악기가 양보한다</td></tr>
      <tr><td>6 대역 양보</td><td>s6</td><td>41.6~53.1초</td><td>B → A → D</td><td>기타·건반 채널 EQ에서 2~4 kHz를 조금 깎는다. 깎기 전 → 깎은 뒤(A → B)</td></tr>
      <tr><td>7 볼륨 양보</td><td>s7</td><td>53.1~60.4초</td><td>D</td><td>그 모니터로 보내는 기타·건반 AUX 샌드를 줄인다. 줄인 소리(C)</td></tr>
      <tr><td>8 정리</td><td>s8</td><td>60.4~66.7초</td><td>D → A</td><td>「더 주세요」를 받으면 올리기 전에 같은 대역의 악기부터 양보하게 한다</td></tr>
      <tr><td>9 끝 화면</td><td>s9</td><td>66.7~70.4초</td><td>끝 화면</td><td>계정 이름, 댓글을 청하는 한 줄</td></tr>
    </tbody>
  </table>
  <p><b>그림 넷.</b> A 무대 전체(3D 보컬, 마이크 스탠드, 발밑 모니터, 기타 앰프, 건반, 방송실 믹서, 왼쪽 위에 작은 주파수 지도 「귀에 들리는 소리」). B 주파수 지도(A의 작은 지도가 제자리에서 커진 것. 가로 = 높이 20 Hz~20 kHz 로그 눈금, 언덕 = 그 높이에서의 소리 크기, 초록 목소리·회색 기타·먹회색 건반, 노란 띠 = 2~4 kHz). C 귀 속 높이별 칸(B와 같은 가로축을 한 옥타브씩 아홉 칸으로 자른 것. 칸마다 목소리 막대와 악기 막대, 칸 위의 불 = 그 칸에서 들리는 소리). D 지도 + 믹서(A의 믹서가 커진 것. 위쪽은 작은 지도, 아래쪽은 기타·건반 채널 EQ 칸 둘 → 나중에 AUX 샌드 줄 셋). <b>넘어가기</b>: A의 갈 자리에 노란 점선 테두리 → 그 자리가 커지며 다음 그림(0.6초, 휙). B ↔ C는 같은 가로축 위에서 언덕이 칸으로 잘리고 다시 붙는다. <b>돌아오기</b>: 제자리로 줄어든다(효과음 없음). 컷 머리의 초록 글자가 그 컷의 그림이다. 언덕 모양·높이는 설명용 그림값이고 숫자로 내지 않는다.</p>
  <ul class="key">
    <li><i style="background: repeating-linear-gradient(135deg, #0a5a38 0 3px, #0a7548 3px 6px)"></i>빗금: 데드존. 비운다</li>
    <li><i style="background: #0a7548; border-right: 2px dashed #fff"></i>점선 오른쪽: 버튼 기둥. 글자를 두지 않는다</li>
    <li><i style="background: #14c476"></i>초록 언덕·막대: 목소리</li>
    <li><i style="background: #6b7079"></i>회색 언덕: 기타 · <span style="display: inline-block; width: 12px; height: 12px; background: #3a3f47; vertical-align: -1px"></span> 먹회색: 건반</li>
    <li><i style="background: rgba(255, 190, 26, 0.35); border: 2px solid #ffbe1a"></i>노란 띠: 2~4 kHz(목소리를 또렷하게 만드는 대역)</li>
    <li><i style="background: #f1f2f4; border: 1px solid #15171a; box-shadow: 0 2px 4px rgba(21,23,26,.35)"></i>밝은 손잡이: EQ 점, AUX 샌드 손잡이</li>
    <li><i style="border: 2px dashed #ffbe1a"></i>노란 점선 테두리: 다음에 커질 자리</li>
    <li><i style="border: 3px solid #ffbe1a; border-radius: 4px"></i>노란 테두리: 포인터(지금 말하는 곳 하나)</li>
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


out = TPL.replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 11 모니터 믹스 · 마스킹과 양보</title>')
out = out.replace('</style>\n</head>', '</style>\n' + EXTRA_STYLE + '\n</head>', 1)
start, end = out.index('<header class="doc">'), out.index('</body>')
out = out[:start] + HEAD + '\n\n<main>\n' + '\n'.join(render_cut(i + 1, c) for i, c in enumerate(CUTS)) + '\n</main>\n\n' + out[end:]
OUT.write_text(out)
# 자기 검사: 컷 시각이 이어지고 3.0초를 넘는 컷이 끝 화면·시험음 컷뿐인지
for a, b in zip(CUTS, CUTS[1:]):
    assert a['scene'] != b['scene'] or abs(a['t1'] - b['t0']) < 1e-6, (a['scene'], a['t1'], b['t0'])
long = [(c['scene'], c['t0']) for c in CUTS if c['t1'] - c['t0'] > 3.0]
print('cuts', len(CUTS), 'bytes', len(out), 'long', long)
