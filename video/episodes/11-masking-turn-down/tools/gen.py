# 11편 스토리보드 생성기. 틀(storyboard-template.html)의 <style>을 그대로 두고 컷을 채운다.
import re, html, pathlib

ROOT = pathlib.Path('/Users/yoochangyeon/repository/sound-system-lab')
TPL = (ROOT / '.claude/skills/video-storyboard/storyboard-template.html').read_text()
OUT = ROOT / 'video/episodes/11-masking-turn-down/storyboard.html'

INK, GREEN, GRAY, YEL, RED = '#15171a', '#14c476', '#6b7079', '#ffbe1a', '#f0443c'
COL = {'v': GREEN, 'd': INK, 'g': GRAY}
ROWC = {'v': 945, 'd': 1060, 'g': 1175}          # 줄 가운데 y
NAME = {'v': '목소리', 'd': '드럼', 'g': '기타'}
HX = {'v': 400, 'd': 580, 'g': 560}               # 손잡이 평소 자리(x)
HX_UP = {'v': 560}                                 # 목소리를 올린 자리
HX_DOWN = {'d': 300, 'g': 300}                     # 드럼·기타를 줄인 자리

def d(cls='', **st):
    style = '; '.join(f"{k.replace('_', '-')}: {v}" for k, v in st.items() if k != 'txt')
    txt = st.get('txt', '')
    c = f' class="{cls}"' if cls else ''
    return f'      <div{c} style="{style}">{txt}</div>'

def px(v): return f'{v}px'

def box(x, y, w, h, cls='', txt='', **st):
    return d(cls, left=px(x), top=px(y), width=px(w), height=px(h), txt=txt, **st)

def frame(s):
    """s: 상태 dict -> 요소 목록"""
    e = []
    if s.get('end'):
        e.append(box(140, 760, 800, 220, 'note', '<div>뮤트 좀 풀어주세요<br><span style="font-size: 40px; color: #cfeadd">unmute_please_</span></div>', font_size='60px', border='0', font_weight='800'))
        return e
    e.append(f'      <div class="t-label{" problem" if s.get("problem") else ""}">모니터 믹스 · 제 소리 좀 더 주세요</div>')
    chk = ' <span style="display: inline-flex; width: 56px; height: 56px; border-radius: 50%; background: #ffbe1a; color: #15171a; font-size: 38px; align-items: center; justify-content: center; vertical-align: 6px">✓</span>' if s.get('check') else ''
    e.append(f'      <div class="t-q">“더 주세요”, <mark>올리면</mark> 될까요?{chk}</div>')
    e.append(box(30, 390, 1020, 900, 'panel', '', font_size='22px', color='#666c75'))
    # 귀에 들리는 소리 칸(바닥에 붙은 표시부, 그림자 없음)
    bc = RED if s.get('bubble_red') else '#d5d8dd'
    e.append(box(54, 414, 610, 448, 'box', '', border=f'{6 if s.get("bubble_red") else 2}px solid {bc}'))
    e.append(box(78, 426, 560, 40, '', s.get('btitle', '보컬 귀에 들리는 소리'), font_size='30px', font_weight='800', color=INK, text_align='left', line_height='40px'))
    blobs = s.get('blobs', 'buried')
    voice_txt = '<span style="font-size: 44px; font-weight: 800; color: #15171a">목소리</span>'
    if blobs == 'raised':
        e.append(box(150, 470, 420, 250, '', voice_txt, background=GREEN, border_radius='120px', display='flex', align_items='flex-start', justify_content='center', padding_top='40px'))
    elif blobs in ('buried', 'revealed_skip'):
        # 묻혀 있을 때는 덩어리 윗부분(y 540~600)만 보이므로 이름을 그 자리에 작게 둔다
        e.append(box(210, 540, 300, 180, '', '<span style="font-size: 30px; font-weight: 800; color: #15171a">목소리</span>', background=GREEN, border_radius='90px', display='flex', align_items='flex-start', justify_content='center', padding_top='12px'))
    elif blobs == 'clear':
        e.append(box(210, 540, 300, 180, '', voice_txt, background=GREEN, border_radius='90px', display='flex', align_items='center', justify_content='center'))
    big = {'d': (74, 600, 296, 258, '쿵 쿵', 54), 'g': (330, 610, 314, 248, '지잉', 54)}
    small = {'d': (74, 770, 180, 88, '쿵', 34), 'g': (464, 780, 180, 78, '지잉', 32)}
    for k in 'dg':
        x, y, w, h, t, fs = (small if blobs == 'clear' else big)[k]
        if s.get('pulse') and blobs != 'clear':
            x, y, w, h = x - 8, y - 8, w + 16, h + 16
        if blobs == 'revealed':
            e.append(box(x, y, w, h, '', f'<span style="font-size: {fs}px; font-weight: 900; color: {COL[k]}; opacity: 0.55">{t}</span>', border=f'4px dashed {COL[k]}', border_radius='100px', display='flex', align_items='center', justify_content='center'))
        else:
            e.append(box(x, y, w, h, '', f'<span style="font-size: {fs}px; font-weight: 900; color: #fff">{t}</span>', background=COL[k], border_radius='100px', display='flex', align_items='center', justify_content='center'))
    if blobs == 'revealed':
        e.append(box(210, 540, 300, 180, '', voice_txt, background=GREEN, border_radius='90px', display='flex', align_items='center', justify_content='center'))
    if s.get('notes_on_voice'):
        e.append(box(250, 488, 220, 50, '', '♪ ♪ ♪', font_size='40px', font_weight='900', color=GREEN, text_align='center'))
    # 보컬
    e.append(box(700, 510, 250, 250, 'obj part', '', align_items='flex-end'))
    e.append(box(790, 535, 110, 110, '', '', border='3px solid #15171a', border_radius='50%', background='#fff'))
    e.append(box(838, 575, 24, 34, '', '', border='3px solid #15171a', border_radius='50%'))
    e.append(box(750, 650, 180, 70, '', '', border='3px solid #15171a', border_bottom='0', border_radius='90px 90px 0 0'))
    e.append(box(712, 612, 86, 16, '', '', background='#555b64', border_radius='8px', transform='rotate(-20deg)'))
    e.append(box(700, 600, 34, 34, '', '', background=INK, border_radius='50%'))
    e.append(box(706, 722, 238, 34, '', '보컬', font_size='28px', font_weight='700', color='#555b64', text_align='center'))
    if s.get('ear'):
        e.append(box(664, 588, 164, 0, '', '', border_top=f'5px dashed {YEL}'))
        e.append(box(826, 563, 48, 58, '', '', border=f'5px solid {YEL}', border_radius='50%'))
    if s.get('balloon'):
        e.append(box(690, 404, 260, 96, 'tag', '<div style="line-height: 1.2">제 소리 좀<br>더 주세요!</div>', background='#fff', color=INK, border='3px solid #15171a', font_size='30px', border_radius='22px'))
    # 모니터와 소리 호
    aw = {'thin': 4, 'normal': 6, 'thick': 11}[s.get('arcs', 'normal')]
    for (x, y, w, h) in [(800, 905, 60, 30), (780, 865, 100, 42), (760, 820, 140, 54)]:
        e.append(box(x, y, w, h, '', '', border_top=f'{aw}px solid {INK}', border_radius='50% 50% 0 0 / 100% 100% 0 0'))
    e.append(box(700, 960, 250, 150, 'obj part', '보컬 모니터', font_size='30px', align_items='center', border_radius='60px 60px 16px 16px'))
    if s.get('meter') is not None:
        n = s['meter']
        for i in range(8):
            c = '#d5d8dd'
            if i < n:
                c = GREEN if i < 5 else (YEL if i == 5 else RED)
            e.append(box(966, 1096 - i * 18, 26, 14, '', '', background=c, border_radius='4px'))
    if s.get('feedback'):
        e.append(box(940, 640, 0, 320, '', '', border_left=f'6px dashed {RED}'))
    # 소리 줄(바닥에 붙은 홈과 알갱이)
    if s.get('header'):
        e.append(box(244, 864, 396, 34, '', '보컬 모니터로 보내는 양', font_size='28px', font_weight='700', color='#555b64', text_align='left'))
    flows = s.get('flows', {'v': 16, 'd': 24, 'g': 22})
    for k in 'vdg':
        cy = ROWC[k]
        e.append(box(54, cy - 40, 180, 80, 'obj part', NAME[k], font_size='30px', align_items='center'))
        e.append(box(200, cy - 32, 22, 22, 'dot', '', background=COL[k]))
        e.append(box(234, cy - 12, 406, 24, 'gut'))
        h = flows[k]
        if h:
            e.append(box(240, cy - h // 2, 396, h, '', '', border_radius='12px', background=f'repeating-linear-gradient(90deg, {COL[k]} 0 26px, transparent 26px 44px)'))
    e.append(box(640, 933, 24, 254, 'gut'))
    e.append(box(664, 1023, 36, 24, 'gut'))
    e.append(box(666, 1025, 34, 20, '', '', border_radius='10px', background=f'repeating-linear-gradient(90deg, {GREEN} 0 10px, {INK} 10px 20px, {GRAY} 20px 30px)'))
    for k, x in s.get('ghost', {}).items():
        e.append(box(x, ROWC[k] - 32, 36, 64, '', '', border='3px dashed #8a8f97', border_radius='8px'))
    for k, x in s.get('handles', {}).items():
        e.append(box(x, ROWC[k] - 32, 36, 64, 'cap' + (' pressed' if s.get('press') == k else '')))
    for (k, txt, dx) in s.get('htags', []):
        x = s['handles'][k] + dx
        e.append(box(x, ROWC[k] - 20, 120, 40, 'tag', txt, font_size='28px'))
    if s.get('arrow'):
        k, x1, x2 = s['arrow']
        lo, hi = min(x1, x2), max(x1, x2)
        e.append(box(lo + 18, ROWC[k] - 3, hi - lo, 0, '', '', border_top=f'6px dashed {YEL}'))
    # 딱지 줄
    x = 54
    for t in s.get('tags', []):
        txt, kind = t if isinstance(t, tuple) else (t, '')
        w = int(len(txt) * 29 + 48)
        bg = {'red': RED, 'green': '#0a7548', 'off': '#d5d8dd', '': INK}[kind]
        fg = INK if kind == 'off' else '#fff'
        sh = 'none' if kind == 'off' else '0 6px 10px rgba(21, 23, 26, 0.35)'
        e.append(box(x, 1228, w, 50, 'tag', txt, background=bg, color=fg, box_shadow=sh))
        x += w + 16
    if s.get('qmark'):
        qx, qy = s['qmark']
        e.append(box(qx, qy, 70, 70, 'arr', '?', font_size='48px'))
    if s.get('pointer'):
        x, y, w, h = s['pointer']
        e.append(box(x, y, w, h, '', '', border=f'6px solid {YEL}', border_radius='20px'))
    if s.get('hand'):
        x, y = s['hand']
        e.append(box(x, y, 70, 70, 'hand', '손'))
    return e

def sub(lines):
    return f'      <div class="sub"><span>{lines[0]}</span><span>{lines[1]}</span></div>'

CUTS = []
def cut(no, scene, t0, t1, abs0, st, subs, narr, move, sound, src):
    CUTS.append(dict(no=no, scene=scene, t0=t0, t1=t1, abs0=abs0, st=st, subs=subs, narr=narr, move=move, sound=sound, src=src))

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

VOICE_PTR = (40, 900, 610, 90)
UP = {'v': HX['v']}
ALL = dict(HX)
DOWN = {'v': HX['v'], 'd': HX_DOWN['d'], 'g': HX_DOWN['g']}
F_NORMAL = {'v': 16, 'd': 24, 'g': 22}
F_UP = {'v': 24, 'd': 24, 'g': 22}
F_DOWN = {'v': 16, 'd': 8, 'g': 8}

cut(1, 's1', 0, 2.6, 0.0, dict(balloon=True, ear=False), S1a, N1,
    '0.0 질문, 귀에 들리는 소리 칸, 소리 줄 셋, 보컬 모니터, 보컬이 이미 보인다(썸네일). 칸 안에는 <b>초록 목소리 덩어리가 먹색 드럼(쿵 쿵)·회색 기타(지잉) 덩어리 뒤에 깔려 윗부분만 조금 보인다</b>. 소리 줄 셋에서 알갱이가 왼쪽에서 오른쪽으로 쉬지 않고 흘러 세로 홈에서 모이고, 섞인 알갱이(초록·먹색·회색이 번갈아)가 보컬 모니터로 들어간다. 모니터에서 먹색 호 셋이 보컬 쪽으로 퍼진다 → 0.3 <b>보컬의 말풍선</b> 「제 소리 좀 더 주세요!」가 톡 튀어나와 두 번 흔들린다 → 1.4 보컬 귀에서 노란 점선이 칸 쪽으로 그어진다(이 칸이 이 사람 귀에 들리는 소리다). 조작부는 아직 없다',
    '효과음 톡(0.0). 배경음악 시작', f'{W402} 첫 카드(인용 「제 소리 좀 더 주세요!」)')
CUTS[-1]['st']['ear'] = False
cut(2, 's1', 2.6, 5.4, 2.6, dict(balloon=True, ear=True, handles=UP, ghost={'v': HX_UP['v']}, header=True, pointer=VOICE_PTR, hand=(450, 975)),
    S1a, CONT,
    '2.6 노란 테두리(포인터)가 <b>목소리 줄</b>에 앉는다 → 2.9 목소리 줄의 홈에서 <b>AUX 샌드 손잡이</b>가 솟아오르고(0.3초) 위에 「보컬 모니터로 보내는 양」이 뜬다 → 3.6 손가락이 아래에서 올라와 손잡이에 닿는다. 손잡이 오른쪽에 「올린 자리」 점선 네모가 깜빡이고 노란 점선이 그리로 이어진다(아직 움직이지 않는다: 올리고 싶은 마음)',
    '나레이션', f'{W402} 「“제 소리 좀 더 주세요”를 받으면」(그 채널에서 그 AUX로 가는 센드를 올린다)')
cut(3, 's1', 5.4, 8.3, 5.4, dict(balloon=True, ear=True, handles=UP, ghost={'v': HX_UP['v']}, header=True, qmark=(530, 870), arrow=('v', HX['v'], HX_UP['v'])),
    S1b, CONT,
    '5.4 손가락이 손잡이에서 떨어져 내려간다 → 5.8 <b>노란 물음표</b>가 점선 네모 위로 튀어 오른다 → 6.6 칸 안의 초록 목소리 덩어리가 드럼·기타 덩어리 뒤에서 한 번 들썩인다(아직 묻혀 있다). 뮤 대신 물음표와 제목 질문이 궁금증을 맡는다',
    '나레이션(효과음 없음)', W402)
cut(4, 's2', 0, 2.8, 8.3, dict(ear=True, pointer=(630, 920, 340, 210), tags=['모니터 믹스: 그 사람을 위해 따로 섞은 소리']),
    S2a, N2,
    '0.0 목소리 손잡이가 홈 속으로 접혀 들어가고(0.3초) 「보내는 양」 글자와 점선 네모가 걷힌다. 말풍선도 접힌다 → 0.4 포인터가 <b>세로 모으는 홈과 보컬 모니터</b>로 미끄러져 옮겨 간다. 모으는 홈이 노랗게 한 번 빛나고 섞인 알갱이가 모니터로 굵게 들어간다 → 1.2 판 아래 딱지 줄에 용어 딱지 「모니터 믹스: 그 사람을 위해 따로 섞은 소리」가 톡 뜬다',
    '나레이션', f'{W402} 「모니터는 사람마다 따로 섞는다」(용어 모니터 믹스)')
cut(5, 's2', 2.8, 5.6, 11.1, dict(ear=True, pointer=(40, 1010, 610, 100), pulse=True, tags=['모니터 믹스: 그 사람을 위해 따로 섞은 소리']),
    S2a, CONT,
    '2.8 <b>소리 줄이 하나씩 켜진다</b>: 목소리 줄(2.8) → 드럼 줄(3.6) → 기타 줄(4.4). 켜진 줄은 이름 칸이 까딱이고 그 색 알갱이 한 묶음이 홈을 따라 흘러 모으는 홈 → 모니터 → 호 → 보컬 귀로 간다. 같은 순간 귀에 들리는 소리 칸의 같은 색 덩어리가 한 번 부푼다. 목소리 덩어리는 부풀어도 뒤에 깔려 거의 안 보이고, 드럼·기타 덩어리는 크게 부푼다(그림은 드럼 줄이 켜진 때). 포인터가 켜진 줄을 따라 내려간다',
    '나레이션', f'{W402} 「모니터는 사람마다 따로 섞는다」(보컬은 자기 목소리를, 드러머는 베이스를 더 듣고 싶어 한다. 채널마다 보내는 양을 따로 정한다)')
cut(6, 's2', 5.6, 8.4, 13.9, dict(ear=True, btitle='지금 들리는 소리', tags=['목소리·드럼·기타를 본떠 만든 소리']),
    S2b, CONT,
    '5.6 포인터가 귀에 들리는 소리 칸 전체로 커지며 옮겨 간다 → 6.0 칸 이름이 「보컬 귀에 들리는 소리」에서 「지금 들리는 소리」로 뒤집혀 바뀐다 → 6.4 딱지가 「목소리·드럼·기타를 본떠 만든 소리」로 바뀐다 → 7.6 칸 안의 세 덩어리가 소리를 기다리듯 살짝 움츠러든다',
    '나레이션. 배경음악이 8.2부터 줄어든다', '시험음 설명(레슨 밖 소리 설계, script.md 「소리」)')
cut(7, 's2', 8.4, 10.7, 16.7, dict(ear=True, btitle='지금 들리는 소리', pulse=True, arcs='thick', problem=True, tags=['목소리·드럼·기타를 본떠 만든 소리']),
    S2b, '(시험음 A)',
    '8.5 <b>시험음 A</b>(1.8초)가 나는 동안: 드럼 덩어리가 0.45초마다 크게 부풀었다 줄고, 기타 덩어리는 쉬지 않고 떨린다. 초록 목소리 덩어리는 음 셋(0.5초마다)에 맞춰 위로 조금씩 들썩이지만 끝내 뒤에 깔려 있다. 세 줄의 알갱이와 모니터의 호가 소리를 따라 뛴다. 제목 라벨 점이 빨강으로 바뀐다(문제)',
    '<b>시험음 A</b>(8.5~10.3, 줄이기 전). 배경음악 끔', '시험음(script.md 「소리」)')
cut(8, 's3', 0, 2.4, 19.0, dict(ear=True, pulse=True, problem=True, pointer=(40, 1010, 610, 220)),
    S3a, N3,
    '0.0 배경음악이 돌아온다. 포인터가 <b>드럼 줄과 기타 줄</b>을 함께 감싼다 → 0.3 두 이름 칸이 좌우로 흔들리고(시끄럽다) 두 줄의 알갱이가 가장 굵게 흐른다 → 1.2 칸 안의 드럼·기타 덩어리가 한 번 더 부푼다',
    '나레이션', f'{W402} 「무대는 원래 시끄럽다」(드럼, 기타 앰프, 성가대, 웨지 소리가 무대를 채운다)')
cut(9, 's3', 2.4, 5.2, 21.4, dict(ear=True, blobs='revealed', problem=True, pointer=(196, 526, 328, 208), tags=['목소리는 작지 않아요']),
    S3b, CONT,
    '2.4 포인터가 칸 안의 <b>목소리 덩어리</b>로 옮겨 간다 → 2.7 드럼·기타 덩어리가 점선 테두리만 남고 비쳐 보이게 된다: <b>그 뒤에 깔려 있던 초록 목소리 덩어리가 처음으로 다 보인다</b>(크기는 그대로, 「목소리」 글자가 읽힌다) → 3.4 딱지 「목소리는 작지 않아요」',
    '나레이션', f'{W402} 「무대는 원래 시끄럽다」, {W602} 「말이 먼저, 악기는 받침」(악기는 목소리가 묻히지 않을 만큼)')
cut(10, 's3', 5.2, 8.3, 24.2, dict(ear=True, problem=True, pointer=(196, 526, 328, 208), tags=[('묻혔어요', 'red')]),
    S3b, CONT,
    '5.2 드럼·기타 덩어리가 다시 채워지며 양옆에서 목소리 덩어리 위로 미끄러져 덮는다(0.6초). 「목소리」 글자가 가려진다 → 5.4 딱지가 빨간 「묻혔어요」로 바뀐다 → 6.5 목소리 덩어리가 덮인 채 한 번 들썩인다',
    '효과음 톡(5.4, 「묻혔어요」 딱지)', f'{W602} 「말이 먼저, 악기는 받침」(목소리가 묻히지 않을 만큼)')
cut(11, 's4', 0, 2.2, 27.3, dict(ear=True, problem=True, handles=UP, header=True, meter=5, hand=(420, 975), press='v', pointer=VOICE_PTR),
    S4a, N4,
    '0.0 목소리 줄의 홈에서 <b>AUX 샌드 손잡이</b>가 다시 솟아오르고 「보컬 모니터로 보내는 양」이 뜬다. 같은 때 보컬 모니터 오른쪽에 <b>크기 막대</b>(여덟 칸)가 솟아 다섯 칸(초록)이 켜진다(지금 모니터 소리의 크기) → 0.8 포인터가 목소리 줄로 → 1.4 손가락이 올라와 손잡이를 잡는다(손잡이가 눌려 그림자가 짧아진다)',
    '나레이션', f'{W402} 「회중석 소리는 그대로다」(AUX 센드를 올리면 그 AUX 버스로 가는 양만 는다: 그 모니터만 커진다)')
cut(12, 's4', 2.2, 4.4, 29.5, dict(ear=True, problem=True, handles={'v': HX_UP['v']}, ghost={'v': HX['v']}, header=True, meter=8, blobs='raised', bubble_red=True, flows=F_UP, arcs='thick', hand=(580, 975), press='v'),
    S4a, CONT,
    '2.4 <b>손가락이 손잡이를 오른쪽으로 160px 민다</b>(0.6초, 처음 자리는 점선 네모). 손잡이 자리에 묶여 같이 바뀐다: 목소리 줄 알갱이가 굵어지고(16 → 24px), 칸 안의 목소리 덩어리가 커져 드럼·기타 위로 머리를 더 내민다, <b>모니터의 호가 굵어지고 크기 막대가 여덟 칸까지 차서 맨 위 두 칸이 노랑·빨강</b>, 칸 테두리가 빨갛게 두꺼워진다(모두 같이 커져 꽉 찼다)',
    '효과음 딸깍(2.4, 손잡이를 민다)', f'{W402} 「회중석 소리는 그대로다」(그 모니터만 커진다)')
cut(13, 's4', 4.4, 6.6, 31.7, dict(ear=True, problem=True, handles={'v': HX_UP['v']}, ghost={'v': HX['v']}, header=True, meter=8, blobs='raised', bubble_red=True, flows=F_UP, arcs='thick', feedback=True, tags=[('하울링이 나기 쉬워요', 'red')]),
    S4b, CONT,
    '4.4 손가락이 떨어진다. 모니터 오른쪽 위에서 보컬 마이크까지 <b>빨간 점선이 위로 그어진다</b>(모니터 소리가 마이크로 되돌아가는 길) → 4.7 딱지 빨간 「하울링이 나기 쉬워요」, 크기 막대 맨 위 칸이 깜빡인다(하울링 소리는 내지 않는다) → 5.8 <b>손잡이가 점선 네모 자리로 되돌아간다</b>(0.4초). 목소리 덩어리·호·크기 막대(다섯 칸)·칸 테두리가 처음으로 돌아가고 빨간 점선이 걷힌다(그림은 되돌아가기 전)',
    '효과음 딸깍(5.8, 손잡이를 되돌린다)', f'{W403} 첫 카드(보내는 양을 조금 올리자 「삐-」 소리), 「모니터를 올려 달라면 자리와 거리부터 본다」, {W502} 「깎기가 먼저다」(올리면 하울링이 나기 쉬워지고 여유가 준다)')
cut(14, 's5', 0, 2.4, 33.9, dict(ear=True, handles=ALL, header=True, meter=5, htags=[('v', '그대로', 50)], pointer=(40, 1010, 610, 100)),
    S5a, N5,
    '0.0 먹색 띠가 쓸고 지나간다(주제 전환: 해결). 그림은 그대로 있다 → 0.3 제목 라벨 점이 노랑으로 돌아온다. 목소리 손잡이 위에 딱지 「그대로」가 붙는다 → 0.6 <b>드럼 줄과 기타 줄의 홈에서 AUX 샌드 손잡이가 솟아오른다</b>(둘 다 오른쪽, 많이 보내는 자리) → 1.4 포인터가 드럼 줄로',
    '효과음 휙(0.0, 먹색 쓸기)', f'{W402} 「무대는 원래 시끄럽다」(모니터를 키우기 전에 그 모니터에서 다른 소리를 줄여 본다)')
cut(15, 's5', 2.4, 4.8, 36.3, dict(ear=True, handles={'v': HX['v'], 'd': HX_DOWN['d'], 'g': HX['g']}, ghost={'d': HX['d']}, header=True, meter=4, htags=[('v', '그대로', 50)], flows={'v': 16, 'd': 8, 'g': 22}, hand=(300, 1090), press='d', pointer=(40, 1010, 610, 100)),
    S5a, CONT,
    '2.6 손가락이 드럼 손잡이를 잡고 <b>왼쪽으로 280px 끌어내린다</b>(0.6초). 손잡이 자리에 묶여 드럼 줄 알갱이가 가늘어지고(24 → 8px), 칸 안의 드럼 덩어리가 줄어 왼쪽 아래 구석으로 물러난다. 크기 막대가 한 칸 준다(그림은 이때) → 3.6 포인터가 기타 줄로 옮겨 가고 손가락이 기타 손잡이를 같은 만큼 끌어내린다. 기타 알갱이가 가늘어지고 기타 덩어리가 오른쪽 아래로 물러난다',
    '효과음 딸깍(2.8, 드럼), 딸깍(3.8, 기타)', f'{W402} 「무대는 원래 시끄럽다」, {W401} 「AUX 센드: 따로 보내는 양」')
cut(16, 's5', 4.8, 7.3, 38.7, dict(ear=True, handles=DOWN, ghost={'d': HX['d'], 'g': HX['g']}, header=True, meter=3, blobs='clear', flows=F_DOWN, arcs='thin', htags=[('v', '그대로', 50)], pointer=(196, 526, 328, 208), tags=[('목소리가 또렷해요', 'green'), '메인 스피커로 가는 양은 그대로']),
    S5b, CONT,
    '4.8 손가락이 내려간다. 칸 안에서 <b>초록 목소리 덩어리가 크기는 그대로인 채 다 드러나고</b> 「목소리」 글자가 읽힌다. 포인터가 목소리 덩어리로 → 5.2 목소리 덩어리 테두리에 초록 빛이 한 번 돈다, 딱지 「목소리가 또렷해요」(초록 불) → 5.6 크기 막대는 세 칸(초록), 모니터 호가 가늘어진다(모니터 전체는 오히려 작아졌다) → 6.2 둘째 딱지 「메인 스피커로 가는 양은 그대로」',
    '효과음 딩(5.2)', f'{W402} 「무대는 원래 시끄럽다」(다른 소리를 줄여 보면 자기 목소리가 또렷해진다), 「회중석 소리는 그대로다」(AUX 센드는 메인 버스로 가는 양을 바꾸지 않는다)')
cut(17, 's6', 0, 3.6, 41.2, dict(ear=True, handles=ALL, ghost={'d': HX_DOWN['d'], 'g': HX_DOWN['g']}, header=True, meter=5, htags=[('v', '그대로', 50)], hand=(560, 1090), tags=[('줄이기 전', 'off'), ('줄인 뒤', 'off')]),
    S6a, N6,
    '0.0 딱지 줄이 「줄이기 전」「줄인 뒤」 두 칸(꺼진 회색)으로 바뀐다 → 1.6 <b>손가락이 드럼·기타 손잡이를 한꺼번에 처음 자리(오른쪽)로 되돌린다</b>(0.4초, 줄인 자리는 점선 네모로 남는다). 드럼·기타 덩어리가 다시 커져 목소리를 덮고, 크기 막대가 다섯 칸으로 돌아온다(그림은 이때) → 2.4 칸 이름이 「지금 들리는 소리」로 바뀐다',
    '효과음 딸깍(1.6, 손잡이 되돌림). 배경음악이 3.3부터 줄어든다', W402)
CUTS[-1]['st']['btitle'] = '지금 들리는 소리'
cut(18, 's6', 3.6, 5.4, 44.8, dict(ear=True, btitle='지금 들리는 소리', problem=True, handles=ALL, ghost={'d': HX_DOWN['d'], 'g': HX_DOWN['g']}, header=True, meter=5, pulse=True, arcs='thick', htags=[('v', '그대로', 50)], tags=[('줄이기 전', 'red'), ('줄인 뒤', 'off')]),
    S6b, '(시험음 C 앞쪽: 줄이기 전)',
    '3.6 「줄이기 전」 칸이 빨갛게 켜진다. <b>시험음 C 앞쪽</b>(1.8초): 시험음 A와 같이 드럼·기타 덩어리가 소리를 따라 부풀고 목소리 덩어리는 뒤에 깔린 채 들썩인다. 크기 막대가 다섯 칸 언저리에서 뛴다',
    '<b>시험음 C</b>(3.6~7.55: 줄이기 전 1.8초 + 쉼 0.35초 + 줄인 뒤 1.8초). 배경음악 끔', '시험음(script.md 「소리」)')
cut(19, 's6', 5.4, 7.9, 46.6, dict(ear=True, btitle='지금 들리는 소리', handles=DOWN, ghost={'d': HX['d'], 'g': HX['g']}, header=True, meter=3, blobs='clear', flows=F_DOWN, arcs='thin', notes_on_voice=True, htags=[('v', '그대로', 50)], tags=[('줄이기 전', 'off'), ('줄인 뒤', 'green')]),
    S6c, '(시험음 C 뒤쪽: 줄인 뒤)',
    '5.4 쉼 0.35초 동안 <b>드럼·기타 손잡이가 줄인 자리로 미끄러져 내려간다</b>(손가락 없이, 효과음 없이). 두 덩어리가 구석으로 물러난다 → 5.75 「줄인 뒤」 칸이 초록으로 켜진다. 시험음 C 뒤쪽(1.8초): 이번에는 <b>목소리 덩어리가 음마다 뛰고 그 위로 음표(♪)가 하나씩 떠오른다</b>. 드럼·기타 덩어리는 작게 뛴다. 크기 막대는 세 칸 언저리',
    '시험음 C 뒤쪽. 시험음 안의 손잡이 움직임에는 효과음을 넣지 않는다', '시험음(script.md 「소리」)')
cut(20, 's7', 0, 3.2, 49.1, dict(ear=True, handles=DOWN, ghost={'v': HX_UP['v']}, blobs='clear', flows=F_DOWN, arcs='thin', header=True, htags=[('v', '그대로', -130)], pointer=(360, 900, 120, 90)),
    S7a, N7,
    '0.0 배경음악이 돌아온다. 딱지 줄과 크기 막대가 걷힌다(이제 알릴 것이 없다) → 0.3 포인터가 <b>목소리 손잡이</b>에 앉는다. 손잡이 오른쪽에 s4에서 올렸던 자리가 점선 네모로 잠깐 나타났다가 빗금이 그어지며 사라진다(올리지 않았다) → 1.6 포인터가 칸 안의 목소리 덩어리로 옮겨 가고 덩어리가 한 번 통 튄다',
    '나레이션', f'{W402} 「무대는 원래 시끄럽다」')
cut(21, 's7', 3.2, 6.4, 52.3, dict(ear=True, balloon=True, handles=DOWN, blobs='clear', flows=F_DOWN, arcs='thin', header=True, htags=[('v', '그대로', 50)], pointer=(684, 398, 280, 112)),
    S7b, CONT,
    '3.2 <b>보컬의 말풍선</b> 「제 소리 좀 더 주세요!」가 다시 튀어나온다. 포인터가 말풍선으로 → 4.4 말풍선에서 노란 점선 화살표가 내려와 드럼·기타 손잡이 둘을 가리킨다(목소리 손잡이는 건너뛴다)',
    '나레이션', f'{W402} 첫 카드, 「무대는 원래 시끄럽다」')
cut(22, 's7', 6.4, 9.7, 55.5, dict(ear=True, check=True, handles=DOWN, blobs='clear', flows=F_DOWN, arcs='thin', header=True, htags=[('v', '그대로', 50)], hand=(300, 1090), pointer=(40, 1010, 610, 220)),
    S7c, CONT,
    '6.4 말풍선이 접힌다. 포인터가 드럼 줄과 기타 줄을 함께 감싼다 → 6.8 손가락이 <b>드럼 손잡이를 한 번 더 살짝 왼쪽으로 밀었다 놓는다</b>(줄이는 쪽을 다시 짚는다, 30px) → 8.4 <b>제목 질문 끝에 노란 체크</b>가 켜진다. 목소리 덩어리에 초록 빛이 돈다',
    '효과음 딩(8.4, 체크)', f'{W402} 「무대는 원래 시끄럽다」(모니터를 키우기 전에 그 모니터에서 다른 소리를 줄여 보면 자기 목소리가 또렷해진다)')
cut(23, 's8', 0, 3.8, 58.8, dict(end=True), S8, N8,
    '0.0 제목과 그림 전체가 판째로 아래로 가라앉으며 걷히고, 가운데에 계정 이름 「뮤트 좀 풀어주세요 / unmute_please_」가 뜬다(뮤는 넣지 않는다. 기본값) → 0.25 나레이션과 함께 자막 자리에 댓글 한 줄이 뜬다 → 3.3 그대로 선다. 사이트 주소는 넣지 않는다',
    '배경음악이 마지막 0.5초에 줄어든다', '없음(2026-12-12 사용자 결정: 끝에 댓글을 청하는 한 줄)')

EXTRA_STYLE = '''<style>
/* 11편 부품 그림(2026-12-12). 틀의 <style>은 그대로 두고 이 편에서 쓰는 부품만 더했다.
   그림자 세 단은 video/CLAUDE.md 「화면 규칙」의 표와 같다(script.md 「그림자 규칙」). */
.canvas .panel { box-shadow: 0 14px 30px rgba(3, 40, 24, 0.4); }
.canvas .part { background: #fff; border: 3px solid #15171a; border-radius: 24px; padding: 6px; box-shadow: 0 8px 16px rgba(21, 23, 26, 0.22); }
.canvas .box { background: #f1f2f4; border-radius: 30px; }
.canvas .gut { background: #dde1e6; border-radius: 12px; }
.canvas .cap { background: #f1f2f4; border: 3px solid #15171a; border-radius: 8px; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .cap.pressed { box-shadow: 0 2px 4px rgba(21, 23, 26, 0.35); }
.canvas .tag { display: flex; align-items: center; justify-content: center; background: #15171a; color: #fff; border-radius: 24px; font-size: 28px; font-weight: 700; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); white-space: nowrap; }
.canvas .arr { display: flex; align-items: center; justify-content: center; border-radius: 50%; font-weight: 900; background: #ffbe1a; color: #15171a; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
.canvas .hand { display: flex; align-items: center; justify-content: center; background: #ffe2c2; border: 3px solid #15171a; border-radius: 50%; color: #15171a; font-size: 24px; font-weight: 700; box-shadow: 0 6px 10px rgba(21, 23, 26, 0.35); }
</style>'''

HEAD = '''<header class="doc">
  <h1>11 “더 주세요”, 올리면 될까요? (모니터 믹스 · 가리는 소리 줄이기)</h1>
  <p>스토리보드 · 예상 길이 약 63초 · 컷 23개 · 기획서 <code>script.md</code> · 작성 2026-12-12</p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>
      <tr><td>1 질문</td><td>s1</td><td>0~8.3초</td><td>「제 소리 좀 더 주세요」를 받으면 목소리부터 올리고 싶다. 정말 올리면 될까?</td></tr>
      <tr><td>2 들리는 소리</td><td>s2</td><td>8.3~19.0초</td><td>보컬 모니터는 그 사람을 위해 따로 섞은 소리(모니터 믹스)다. 지금 들리는 소리를 들려준다(A)</td></tr>
      <tr><td>3 까닭</td><td>s3</td><td>19.0~27.3초</td><td>목소리가 작아서가 아니라 더 큰 드럼·기타 소리에 묻혀서 안 들린다</td></tr>
      <tr><td>4 흔한 조작</td><td>s4</td><td>27.3~33.9초</td><td>목소리를 더 올리면 모니터 전체가 커지고 하울링이 나기 쉽다</td></tr>
      <tr><td>5 할 일</td><td>s5</td><td>33.9~41.2초</td><td>목소리는 그대로 두고 그 모니터로 보내는 드럼·기타의 AUX 샌드를 줄인다(조작부가 움직인다)</td></tr>
      <tr><td>6 들어 보기</td><td>s6</td><td>41.2~49.1초</td><td>줄이기 전과 줄인 뒤를 이어서 들려준다(C)</td></tr>
      <tr><td>7 정리</td><td>s7</td><td>49.1~58.8초</td><td>올리지 않았는데 또렷해졌다. 「더 주세요」를 받으면 올리기 전에 가리는 소리부터 줄인다</td></tr>
      <tr><td>8 끝 화면</td><td>s8</td><td>58.8~62.6초</td><td>계정 이름. 그 위에 「궁금한 주제가 있으면 댓글로 남겨 주세요」 나레이션과 자막</td></tr>
    </tbody>
  </table>
  <p>그림 읽는 법: 흰 판 하나(x 30~1050, y 390~1290)에 편 내내 같은 그림이 있다. <b>왼쪽 위 「보컬 귀에 들리는 소리」 칸</b>이 이 편의 핵심 그림이다. 칸 안의 덩어리 하나가 소리 하나이고 크기가 그 소리의 크기다(초록 = 목소리, 먹색 = 드럼 「쿵 쿵」, 회색 = 기타 「지잉」). 처음에는 초록 목소리 덩어리가 드럼·기타 덩어리 <b>뒤에 깔려</b> 윗부분만 보인다(묻혀 있다). 왼쪽 아래는 보컬 모니터로 가는 소리 줄 셋(목소리·드럼·기타)이다. 홈 안을 흐르는 알갱이의 굵기가 그 모니터로 보내는 양이고, 세 줄이 세로 홈에서 모여(모니터 믹스) 오른쪽 아래 보컬 모니터로 들어간다. 모니터에서 퍼지는 먹색 호가 오른쪽 위 보컬의 귀로 가고, 귀에서 칸으로 노란 점선이 이어진다. <b>AUX 샌드 손잡이(밝은 손잡이)는 움직이거나 상태(그대로)를 알릴 때만 홈에서 솟아오른다</b>(컷 2~3, 11~22). 모니터 옆 크기 막대(여덟 칸)는 모니터 전체 크기를 알려야 하는 s4~s6에만 나온다. 판 밖에는 조작부가 없고 판 안에 뮤를 두지 않는다. 딱지는 판 안 맨 아래 한 줄(y 1228~1278)이다. 컷마다 「움직임」의 굵은 글씨가 그 컷에서 설명을 맡는 부품의 움직임이다.</p>
  <ul class="key">
    <li><i style="background: repeating-linear-gradient(135deg, #0a5a38 0 3px, #0a7548 3px 6px)"></i>빗금: 데드존. 비운다</li>
    <li><i style="background: #0a7548; border-right: 2px dashed #fff"></i>점선 오른쪽: 버튼 기둥. 글자를 두지 않는다</li>
    <li><i style="background: #fff; border: 1px solid #cecece; box-shadow: 0 4px 8px rgba(3,40,24,.4)"></i>흰 판: 바탕에서 뜨게 지는 그림자</li>
    <li><i style="background: #fff; border: 2px solid #15171a; box-shadow: 0 3px 5px rgba(21,23,26,.22)"></i>먹색 테두리 상자: 물건 그림(보컬, 모니터, 소리 이름 칸)</li>
    <li><i style="background: #f1f2f4; border: 1px solid #15171a; box-shadow: 0 2px 4px rgba(21,23,26,.35)"></i>밝은 손잡이: AUX 샌드(오른쪽일수록 많이 보낸다). 잡으면 그림자가 짧아진다</li>
    <li><i style="background: repeating-linear-gradient(90deg, #14c476 0 5px, #dde1e6 5px 8px)"></i>알갱이: 흐르는 소리(초록 목소리, 먹색 드럼, 회색 기타). 굵기 = 보내는 양</li>
    <li><i style="background: #14c476; border-radius: 50%"></i>덩어리: 귀에 들리는 소리 하나(크기 = 크기, 뒤에 깔리면 묻힌 것)</li>
    <li><i style="border: 2px dashed #8a8f97"></i>점선 네모: 움직이기 전이나 뒤의 손잡이 자리</li>
    <li><i style="border: 3px solid #ffbe1a; border-radius: 4px"></i>노란 테두리: 포인터(지금 말하는 곳 하나)</li>
    <li><i style="background: #ffe2c2; border: 1px solid #15171a; border-radius: 50%"></i>손: 손가락</li>
  </ul>
</header>'''

def render_cut(c):
    el = frame(c['st'])
    body = '\n'.join(el + [sub(c['subs'])])
    return f'''  <section class="cut">
    <header><b>컷 {c['no']}</b><span>{c['scene']} · {c['t0']}~{c['t1']}초 (전체 {c['abs0']}초~)</span></header>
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
start = out.index('<header class="doc">')
end = out.index('</body>')
out = out[:start] + HEAD + '\n\n<main>\n' + '\n'.join(render_cut(c) for c in CUTS) + '\n</main>\n\n' + out[end:]
OUT.write_text(out)
print('cuts', len(CUTS), 'bytes', len(out))
