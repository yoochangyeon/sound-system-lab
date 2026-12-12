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
VX, DX = 700, 836  # 목소리 칸, DCA 칸
W = 96

def E(cls, x, y, w, h, txt='', style=''):
    return f'<div class="{cls}" style="left: {x}px; top: {y}px; width: {w}px; height: {h}px{";" + style if style else ""}">{txt}</div>'

def strip(x, name, knob, meter, *, chip=False, red=False, ghost_knob=None, target=None, minus=None, icon_on=False, w=W):
    out = [E('ico' + (' on' if icon_on else ''), x, 410, w, 80, name)]
    out.append(E('part', x, 508, w, 532))
    if chip:
        out.append(E('chip', x + 8, 516, w - 16, 44, 'DCA 1'))
    out.append(E('groove', x + 24, 590, 12, 400))
    out.append(E('trk', x + 62, 590, 22, 400))
    if meter is not None:
        my = ydb(meter)
        out.append(E('mtr' + (' red' if red else ''), x + 62, my, 22, 990 - my))
        out.append(E('gtick', x + 54, my - 3, 38, 0))
    if target is not None:
        out.append(E('ghost', x + 58, ydb(target) - 4, 30, 8))
    if ghost_knob is not None:
        out.append(E('ghost', x + 6, ydb(ghost_knob) - 14, 48, 28))
    out.append(E('cap', x + 6, ydb(knob) - 14, 48, 28))
    if minus:
        out.append(E('chip', x + 50, 996, 44, 40, minus, 'font-size: 28px'))
    # 아래 홈(채널 → 메인 버스)과 알갱이. 굵기 = 나가는 크기
    out.append(E('gv', x + 36, 1040, 24, 62))
    if meter is not None:
        th = max(4, round(18 * (meter + 30) / 30))
        out.append(E('st v', x + 48 - th // 2, 1040, th, 62))
    return out

def base(*, levels=None, knobs=None, voice=None, dca=None, chips=False, red=(), targets=False, ghost=(), minus=False,
         voice_on=False, ctl=False, pulses=(), dca_empty=False, bus=22):
    levels = levels or [d for _, d in INSTR]
    knobs = knobs or [d for _, d in INSTR]
    out = [E('panel', 30, 390, 1020, 900, '', 'padding: 0')]
    for i, (name, d) in enumerate(INSTR):
        out += strip(XS[i], name, knobs[i], levels[i], chip=chips, red=(i in red),
                     target=(d - 8 if targets else None), ghost_knob=(d if i in ghost else None),
                     minus=('−8' if minus else None))
    vk, vm = voice if voice else (-30, None)
    out += strip(VX, '마이크', vk, vm, icon_on=voice_on)
    # 메인 버스와 메인 스피커
    out.append(E('gv', 60, 1100, 810, 28))
    out.append(E('gv', 842, 1100, 28, 52))
    out.append(E('st', 66, 1114 - bus // 2, 798, bus))
    out.append(E('part', 760, 1150, 190, 128, '메인<br>스피커', 'display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 800'))
    if dca is not None:
        out.append(E('part dca', DX, 508, 110, 532))
        out.append(E('read', DX + 6, 516, 98, 44, 'DCA 1', 'color: #fff'))
        out.append(E('groove', DX + 49, 590, 12, 400))
        out.append(E('cap y', DX + 25, ydb(dca) - 14, 60, 28))
        out.append(E('read', DX + 6, 996, 98, 40, ('0 dB' if dca == 0 else f'−{-dca} dB')))
        if dca_empty:
            out.append(E('gv empty', DX + 43, 1040, 24, 56))
    if ctl:
        out.append(E('ctl', 70, 500, DX + 20 - 70, 0))
        out.append(E('ctl v', DX + 52, 500, 0, 10))
    for (px, py) in pulses:
        out.append(E('pulse', px, py, 22, 22))
    return out

def shape(levels, color='#ffbe1a', dashed=True, dy=0):
    pts = ' '.join(f'{XS[i] + 73},{ydb(levels[i]) + dy}' for i in range(6))
    dash = ' stroke-dasharray="14 10"' if dashed else ''
    return f'<svg style="left: 0; top: 0; width: 1080px; height: 1920px" viewBox="0 0 1080 1920"><polyline points="{pts}" fill="none" stroke="{color}" stroke-width="7"{dash}/></svg>'

T_LABEL = 'DCA · 반주 한 번에 줄이기'
def title(problem=False, check=False):
    q = '반주만 <mark>한 번에</mark> 줄이려면요?' + (' <mark>✓</mark>' if check else '')
    return [f'<div class="t-label{" problem" if problem else ""}">{T_LABEL}</div>', f'<div class="t-q">{q}</div>']

def sub(a, b):
    f = lambda s: re.sub(r'==(.+?)==', r'<mark>\1</mark>', s)
    return f'<div class="sub"><span>{f(a)}</span><span>{f(b)}</span></div>'

L0 = [d for _, d in INSTR]
L8 = [d - 8 for d in L0]
DCA_PULSES = [(XS[i] + 40, 489) for i in range(6)]

cuts = []
def cut(no, scene, rng, total, els, narr, move, sound, src):
    cuts.append((no, scene, rng, total, els, narr, move, sound, src))

LES = '<code>src/content/lessons/w6/01-groups-reverb.mdx</code>'

# s1 문제 0~6.7
cut(1, 's1', '0.0~2.4', 0.0, title() + base(bus=24) + [sub('노래가 끝나고', '==말==이 시작되면')],
    '노래가 끝나고 말이 시작되면, 반주는 끄지 않고 잔잔하게 깔아 둬야 할 때가 있어요.',
    '0.0 질문과 믹서 그림(악기 여섯 칸 + 마이크 칸, 메인 버스, 메인 스피커)이 이미 있다(썸네일). <b>신호</b>: 악기 여섯 칸의 아래 홈에서 초록 알갱이가 메인 버스로 흘러 메인 스피커로 들어간다(굵기 = 미터 높이). 마이크 칸은 손잡이가 바닥, 미터가 비어 있고 홈에 알갱이가 없다. <b>부품</b>: 미터 여섯이 노래에 맞춰 조금씩 출렁이고 스피커 앞에 먹색 고리가 퍼진다',
    '효과음 톡(0.0). 배경음악 시작', LES + ' 첫 카드(반주를 잔잔하게 깔아 달라는 상황)')
cut(2, 's1', '2.4~4.6', 2.4, title() + base(voice=(0, 0), voice_on=True, bus=26) + [E('tag', 560, 1156, 180, 60, '말 시작'), E('ring7', VX - 10, 400, W + 20, 650)] + [sub('노래가 끝나고', '==말==이 시작되면')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 노란 테두리가 마이크 칸에 앉는다. 마이크 그림에 초록 테두리가 켜지고(말 시작) 마이크 칸의 손잡이가 바닥에서 0 dB 자리까지 미끄러져 올라간다(0.6초). 손잡이를 따라 미터가 차오르고 마이크 칸 아래 홈에 알갱이가 흐르기 시작해 메인 버스가 조금 굵어진다. 딱지 「말 시작」',
    '나레이션', LES + ' 첫 카드')
cut(3, 's1', '4.6~6.7', 4.6, title() + base(voice=(0, 0), voice_on=True, targets=True, bus=26) + [E('ring7', 38, 400, 646, 650), E('tag', 54, 1156, 420, 60, '끄지 말고 잔잔하게')] + [sub('반주는 끄지 않고', '==잔잔하게== 깔아 둬요')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 노란 테두리가 마이크 칸에서 악기 여섯 칸 전체로 넓어지며 미끄러진다. 여섯 미터마다 지금보다 조금 낮은 자리에 회색 점선 눈금(가고 싶은 높이)이 하나씩 켜진다. 미터는 아직 그대로다. 딱지 「끄지 말고 잔잔하게」',
    '나레이션', LES + ' 첫 카드(인용 「기도하는 동안 반주는 잔잔하게 깔아 주세요」를 교회 말 없이 풀었다)')

# s2 손은 둘 6.7~13.3
cut(4, 's2', '0.0~2.2', 6.7, title(True) + base(voice=(0, 0), voice_on=True, targets=True, bus=26) + [E('tag', 54, 1156, 300, 60, '반주 6채널'), E('ring7', 38, 400, 646, 100)] + [sub('드럼·베이스·기타', '반주 채널이 ==여섯 개==')],
    '그런데 드럼, 베이스, 기타까지 반주 채널은 여섯 개인데, 손은 두 개뿐이에요.',
    '0.0 제목 라벨 점이 빨강. <b>부품</b>: 악기 그림 여섯이 왼쪽부터 차례로 통 튄다(칸마다 0.15초). 노란 테두리가 악기 그림 줄을 감싼다. 딱지 「반주 6채널」',
    '나레이션', LES + ' 첫 카드(드럼·베이스·기타 여섯 채널)')
k2 = list(L0); k2[0] -= 8; k2[3] -= 8
cut(5, 's2', '2.2~4.4', 8.9, title(True) + base(levels=k2, knobs=k2, voice=(0, 0), voice_on=True, targets=True, bus=24) + [E('hand', XS[0] + 40, ydb(k2[0]) - 32, 64, 64, '손'), E('hand', XS[3] + 40, ydb(k2[3]) - 32, 64, 64, '손'), E('tag', 54, 1156, 300, 60, '손은 두 개')] + [sub('그런데 손은', '==두 개==뿐이에요')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 손 둘이 아래에서 올라와 킥과 베이스의 손잡이를 잡는다(손잡이가 눌리고 그림자가 짧아진다). 두 손잡이가 점선 눈금까지 내려가고(0.6초), 그 두 칸의 미터와 아래 홈의 알갱이가 같이 줄어든다. 두 칸의 점선 눈금에 노란 체크',
    '효과음 딸깍(2.2, 손이 손잡이를 잡는다)', LES + ' 첫 카드(손은 두 개뿐이다)')
cut(6, 's2', '4.4~6.6', 11.1, title(True) + base(levels=k2, knobs=k2, voice=(0, 0), voice_on=True, targets=True, red=(1, 2, 4, 5), bus=24) + [E('hand', XS[0] + 40, ydb(k2[0]) - 32, 64, 64, '손'), E('hand', XS[3] + 40, ydb(k2[3]) - 32, 64, 64, '손'), E('tag red', 54, 1156, 300, 60, '넷은 그대로'), E('tag', 54, 1224, 360, 60, '손이 모자라요')] + [sub('그런데 손은', '==두 개==뿐이에요')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 나머지 네 칸(스네어, 탐, 기타1, 기타2)의 미터가 빨갛게 깜빡이고 점선 눈금은 빈 채로 남는다. 손 둘은 손잡이를 쥔 채 좌우로 조금 떨린다(더 잡을 손이 없다). 딱지 「넷은 그대로」(빨강), 「손이 모자라요」',
    '나레이션', LES + ' 첫 카드')

# s3 DCA 한 줄 답 13.3~22.0
cut(7, 's3', '0.0~2.8', 13.3, title() + base(voice=(0, 0), voice_on=True, dca=0, bus=26) + [E('ring7', DX - 10, 400, 130, 650), E('tag', 54, 1156, 200, 60, 'DCA')] + [sub('이럴 때 쓰는 것이', '==DCA==예요')],
    '이럴 때 쓰는 것이 디씨에이예요. 디씨에이는 묶어 둔 채널들의 페이더를 한 손으로 같이 움직이는 페이더예요.',
    '0.0 먹색 쓸기. 손 둘이 빠지고 두 손잡이가 처음 자리로 돌아간다(점선 눈금은 걷힌다). <b>부품</b>: 마이크 칸 오른쪽, 메인 버스 위에서 <b>DCA 칸</b>이 솟아오른다(0.3초, 그림자가 생긴다). 노란 손잡이가 0 dB에 있고 아래 표시 「0 dB」. 노란 테두리가 DCA 칸에 앉는다. 딱지 「DCA」',
    '효과음 휙(0.0, 먹색 쓸기)', LES + ' 「DCA: 페이더만 같이 움직인다」')
cut(8, 's3', '2.8~5.6', 16.1, title() + base(voice=(0, 0), voice_on=True, dca=0, chips=True, ctl=True, bus=26) + [E('tag', 54, 1156, 330, 60, '반주 6채널을 묶음'), E('tag', 420, 1224, 300, 60, '목소리는 안 묶음')] + [sub('==묶어 둔== 채널들의', '페이더를 한 손으로')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: DCA 칸 위에서 노란 점선(조종선)이 왼쪽으로 그려 나가며(0.8초) 악기 칸마다 내려앉고, 닿는 칸마다 「DCA 1」 노란 딱지가 톡 붙는다(기타2 → 킥 차례). 마이크 칸 위는 조종선이 지나가기만 하고 딱지가 붙지 않는다. 딱지 「반주 6채널을 묶음」, 「목소리는 안 묶음」',
    '효과음 톡(3.0, 첫 「DCA 1」 딱지)', LES + ' 용어 「DCA」(묶인 채널의 페이더를 한 손으로 같이 움직이는 페이더)')
w2 = [d - 2 for d in L0]
cut(9, 's3', '5.6~8.7', 19.1, title() + base(levels=w2, voice=(0, 0), voice_on=True, dca=-2, chips=True, ctl=True, pulses=DCA_PULSES, bus=24) + [E('hand', DX + 60, ydb(-2) - 32, 64, 64, '손'), E('tag', 54, 1156, 360, 60, '한 손으로 같이')] + [sub('한 손으로 ==같이==', '움직이는 페이더')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 손 하나가 DCA 손잡이를 잡아 조금 내렸다 올린다(2 dB만큼, 두 번). 그때마다 노란 점(조종) 여섯이 조종선을 따라 악기 칸으로 달려가고, 여섯 미터가 한꺼번에 조금 내려갔다 올라온다. 마이크 칸 미터는 그대로다. 딱지 「한 손으로 같이」',
    '나레이션', LES + ' 용어 「DCA」')

# s4 −8 dB, 균형 그대로 22.0~33.4
cut(10, 's4', '0.0~2.9', 22.0, title() + base(levels=L8, voice=(0, 0), voice_on=True, dca=-8, chips=True, ctl=True, pulses=DCA_PULSES, bus=20) + [E('hand', DX + 60, ydb(-8) - 32, 64, 64, '손'), E('ghost', DX + 25, ydb(0) - 14, 60, 28), E('tag', 54, 1156, 330, 60, 'DCA를 −8 dB')] + [sub('==DCA==를', '==−8 dB== 내리면')],
    '디씨에이를 팔 데시벨 내리면, 묶인 채널이 모두 팔 데시벨씩 내려가요. 그래서 채널 사이의 균형은 그대로예요.',
    '<b>부품</b>: 손이 DCA 손잡이를 잡고(눌림, 그림자 짧아짐) 0 dB에서 −8 dB 자리까지 내린다(80px, 0.8초, 0.8초에 시작). 아래 표시가 「0 dB」 → 「−8 dB」. 손잡이가 내려가는 동안 노란 점 여섯이 조종선을 따라 흐르고, 여섯 미터와 아래 홈의 알갱이가 같은 시각에 같이 줄어든다. 채널 손잡이 여섯은 제자리다(「확인할 것」 2번). 마이크 칸은 그대로',
    '효과음 딸깍(0.8, DCA 손잡이)', LES + ' 「DCA: 페이더만 같이 움직인다」(DCA를 −8 dB로 내리면)')
cut(11, 's4', '2.9~5.8', 24.9, title() + base(levels=L8, voice=(0, 0), voice_on=True, dca=-8, chips=True, ctl=True, minus=True, bus=20) + [E('', XS[i] + 88, ydb(L0[i]), 6, 80, '', 'background: #ffbe1a; border-radius: 3px') for i in range(6)] + [E('tag', 54, 1156, 420, 60, '모두 −8 dB씩')] + [sub('묶인 채널이 ==모두==', '8 dB씩 내려가요')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 여섯 미터 아래에 「−8」 노란 딱지가 한꺼번에 톡 붙는다. 미터 오른쪽에 처음 높이(채널 손잡이 높이)에서 지금 미터 꼭대기까지 노란 화살표가 같은 길이로 그어진다(여섯 개가 모두 80px). 딱지 「모두 −8 dB씩」',
    '나레이션', LES + ' 「DCA: 페이더만 같이 움직인다」(묶인 채널이 모두 8 dB씩 내려가고)')
cut(12, 's4', '5.8~8.7', 27.8, title() + base(levels=L8, voice=(0, 0), voice_on=True, dca=-8, chips=True, ctl=True, bus=20) + [shape(L0, '#8a8a8a'), shape(L8, '#ffbe1a', False), E('tag green', 54, 1156, 460, 60, '모양 그대로 = 균형 그대로')] + [sub('채널 사이의 ==균형==은', '그대로예요')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 처음 여섯 미터 꼭대기를 잇는 회색 점선(높낮이 모양)이 켜진다. 그 점선을 본뜬 노란 선이 80px 아래로 미끄러져 내려와 지금 여섯 꼭대기에 꼭 맞게 포개진다(0.8초). 포개지는 순간 노란 선이 한 번 빛난다. 딱지 「모양 그대로 = 균형 그대로」',
    '나레이션', LES + ' 「DCA: 페이더만 같이 움직인다」(채널 사이 균형은 그대로다)')
cut(13, 's4', '8.7~11.4', 30.7, title() + base(levels=L8, voice=(0, 0), voice_on=True, dca=-8, chips=True, ctl=True, pulses=DCA_PULSES, bus=20) + [E('ringc', 775, 1135, 160, 160), E('tag', 54, 1156, 470, 60, '들어 보세요: 0 → −8 dB'), E('tag', 54, 1224, 470, 60, '반주를 본떠 만든 화음')] + [sub('0 dB → ==−8 dB==', '끄지 않고 잔잔하게')],
    '(시험음, 나레이션 없음)',
    '<b>부품</b>: DCA 손잡이가 0 dB로 돌아가 있다가 시험음과 함께 시작한다. 1.2초 동안 여섯 미터가 화음에 맞춰 뛰고 스피커 고리가 크게 퍼진다. 1.2초에 DCA 손잡이가 −8 dB로 툭 내려가고(아래 표시도 같이), 같은 프레임에 여섯 미터와 알갱이가 줄고 스피커 고리가 작아진다. 소리는 계속 난다(꺼지지 않는다). 딱지 「들어 보세요: 0 → −8 dB」, 「반주를 본떠 만든 화음」',
    '<b>시험음</b>(나레이션 끝 0.2초 뒤, 2.4초: 화음 1.2초 → 같은 화음 −8 dB 1.2초). 배경음악 끔. 효과음 없음', LES + ' 「DCA」(−8 dB). 화음은 레슨 밖의 소리 설계 값이다(화면·말에 내지 않는다)')

# s5 소리가 지나가지 않는다 33.4~42.6
cut(14, 's5', '0.0~3.0', 33.4, title() + base(voice=(0, 0), voice_on=True, dca=0, chips=True, ctl=True, dca_empty=True, bus=26) + [E('ring7', DX - 10, 500, 130, 610), E('tag', 54, 1156, 560, 60, 'DCA에는 소리가 안 지나가요')] + [sub('DCA에는 ==소리==가', '지나가지 않아요')],
    '디씨에이에는 소리가 지나가지 않아요. 소리는 채널마다 따로 메인 스피커로 가고, 디씨에이는 그 크기만 조절해요.',
    '0.0 DCA가 0 dB로 돌아와 있다(시험음 뒤). <b>부품</b>: 노란 테두리가 DCA 칸으로 옮겨 앉는다. DCA 칸 아래에 빈 점선 홈이 그려지고 그 안은 비어 있다(알갱이가 하나도 없다). 바로 옆 악기·마이크 칸의 홈에는 알갱이가 흐르고 있어 둘이 나란히 견줘진다. 딱지 「DCA에는 소리가 안 지나가요」',
    '나레이션', LES + ' 「DCA: 페이더만 같이 움직인다」(DCA에는 소리가 지나가지 않는다)')
cut(15, 's5', '3.0~6.0', 36.4, title() + base(voice=(0, 0), voice_on=True, dca=0, chips=True, ctl=True, dca_empty=True, bus=26) + [E('ring7', 50, 1030, 830, 120), E('tag', 54, 1156, 480, 60, '소리는 채널마다 메인으로')] + [sub('소리는 ==채널마다==', '메인 스피커로 가요')],
    '앞 컷에서 이어짐',
    '<b>신호</b>: 노란 테두리가 아래 홈 줄과 메인 버스로 미끄러져 내려온다. 악기 칸 홈의 알갱이가 왼쪽부터 차례로 밝게 빛나며 메인 버스를 따라 스피커까지 가는 길이 한 번씩 켜진다(칸마다 0.3초). DCA 칸 아래 빈 홈은 켜지지 않는다. 딱지 「소리는 채널마다 메인으로」',
    '나레이션', LES + ' 비교 카드(소리는 각자 메인으로 간다)')
cut(16, 's5', '6.0~9.2', 39.4, title() + base(levels=w2, voice=(0, 0), voice_on=True, dca=-2, chips=True, ctl=True, dca_empty=True, pulses=DCA_PULSES, bus=24) + [E('ring7', 50, 470, 900, 50), E('tag', 54, 1156, 380, 60, 'DCA는 크기만')] + [sub('DCA는 그 ==크기==만', '조절해요')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 노란 테두리가 조종선으로 옮겨 간다. DCA 손잡이가 혼자 조금 내려갔다 올라오고(2 dB), 그때 조종선에는 노란 점만 흐르고 초록 알갱이는 흐르지 않는다. 노란 점이 닿은 칸의 미터만 같이 움직인다. 딱지 「DCA는 크기만」',
    '나레이션', LES + ' 「그룹」 카드의 출처 주석(VCA(DCA)는 소리가 지나가지 않고 묶인 채널의 크기만 조절한다)')

# s6 할 일 42.6~51.3
cut(17, 's6', '0.0~2.9', 42.6, title() + base(dca=0, chips=True, ctl=True, bus=26) + [E('num', XS[2] + 21, 468, 54, 54, '1'), E('ring7', 38, 508, 646, 60), E('tag', 54, 1156, 340, 60, '미리 묶어 두기')] + [sub('반주 채널을 미리', '==DCA 하나==에 묶어 두세요')],
    '그러니 반주 채널을 미리 디씨에이 하나에 묶어 두세요. 말이 시작되면 그 디씨에이 페이더 하나만 내리면 돼요.',
    '0.0 노래하는 때로 돌아간다: 마이크 칸 손잡이가 바닥으로 내려가 있고(앞 장면에서 내려간다) DCA는 0 dB. <b>부품</b>: 여섯 칸의 「DCA 1」 딱지가 왼쪽부터 차례로 반짝이며 조종선이 한 번 다시 그려지고, 그 줄 위에 큰 번호 1이 톡 찍힌다. 딱지 「미리 묶어 두기」',
    '나레이션', LES + ' 「DCA」, 「고르기」(기도 중 반주처럼 계속 들려야 하면 DCA)')
cut(18, 's6', '2.9~5.8', 45.5, title() + base(levels=L8, voice=(0, 0), voice_on=True, dca=-8, chips=True, ctl=True, pulses=DCA_PULSES, bus=22) + [E('num', XS[2] + 21, 468, 54, 54, '1'), E('num', DX + 25, 820, 60, 60, '2'), E('hand', DX + 60, ydb(-8) - 32, 64, 64, '손'), E('tag', 54, 1156, 300, 60, '말 시작'), E('tag', 54, 1224, 420, 60, 'DCA 하나만 내리기')] + [sub('말이 시작되면', '==DCA 페이더 하나==만')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 마이크 그림에 초록 테두리가 켜지고 마이크 칸 손잡이가 0 dB로 올라간다(딱지 「말 시작」). 이어서 DCA 손잡이 옆에 큰 번호 2가 톡 찍히고 손이 DCA 손잡이를 −8 dB까지 내린다(0.8초). 노란 점이 조종선을 흐르고 여섯 미터와 알갱이가 같이 준다. 딱지 「DCA 하나만 내리기」',
    '효과음 딸깍(3.2, DCA 손잡이)', LES + ' 「DCA: 페이더만 같이 움직인다」')
cut(19, 's6', '5.8~8.7', 48.4, title() + base(levels=L8, voice=(0, 0), voice_on=True, dca=-8, chips=True, ctl=True, bus=22) + [E('num', XS[2] + 21, 468, 54, 54, '1'), E('num', DX + 25, 820, 60, 60, '2'), E('ring7', VX - 10, 1030, W + 20, 120), E('tag green', 54, 1156, 470, 60, '목소리는 그대로'), E('tag', 54, 1224, 470, 60, '반주만 잔잔하게')] + [sub('목소리는 그대로', '반주만 ==잔잔하게==')],
    '앞 컷에서 이어짐',
    '<b>신호</b>: 노란 테두리가 마이크 칸 아래 홈으로 간다. 마이크 칸 홈의 알갱이는 굵은 그대로 흐르고, 악기 여섯 칸의 알갱이는 가늘게 흐른다(꺼지지 않는다). 메인 버스 위에서 굵은 알갱이와 가는 알갱이가 같이 스피커로 들어간다. 6.0에 마이크 그림 둘레 초록 불이 한 번 차오른다. 딱지 「목소리는 그대로」(초록), 「반주만 잔잔하게」',
    '효과음 딩(6.0, 초록 불)', LES + ' 「고르기」(계속 들려야 하면 DCA)')

# s7 정리 51.3~58.4
cut(20, 's7', '0.0~3.5', 51.3, title() + base(levels=L8, voice=(0, 0), voice_on=True, dca=-8, chips=True, ctl=True, bus=22) + [E('num', XS[2] + 21, 468, 54, 54, '1'), E('num', DX + 25, 820, 60, 60, '2'), shape(L0, '#8a8a8a'), shape(L8, '#ffbe1a', False), E('tag', 54, 1156, 420, 60, '① 묶고 ② 하나만 내리기')] + [sub('반주만 한 번에 줄일 땐', '==DCA 하나==를 내리세요')],
    '반주만 한 번에 줄일 때는 디씨에이 하나를 내리세요. 반주끼리의 균형은 그대로 남아요.',
    '<b>부품</b>: 번호 1(묶기)과 2(DCA 하나 내리기)가 차례로 한 번씩 통 튄다. 그 사이 DCA 손잡이가 한 번 더 0 → −8 dB로 내려가며(장면 첫머리에 0으로 올라와 있다) 여섯 미터가 같이 준다. 회색 점선 모양과 노란 모양이 다시 켜진다. 딱지 「① 묶고 ② 하나만 내리기」',
    '나레이션(DCA 손잡이에 효과음을 넣지 않는다. 3.8의 딩과 겹치지 않게)', LES + ' 「DCA」, 「고르기」')
cut(21, 's7', '3.5~7.1', 54.8, title(check=True) + base(levels=L8, voice=(0, 0), voice_on=True, dca=-8, chips=True, ctl=True, bus=22) + [E('num', XS[2] + 21, 468, 54, 54, '1'), E('num', DX + 25, 820, 60, 60, '2'), shape(L8, '#ffbe1a', False), E('tag green', 54, 1156, 340, 60, '균형 그대로')] + [sub('반주끼리의 ==균형==은', '그대로 남아요')],
    '앞 컷에서 이어짐',
    '<b>부품</b>: 노란 모양 선이 왼쪽에서 오른쪽으로 한 번 빛이 훑고 지나간다(여섯 꼭대기를 차례로). 3.8에 제목 질문 끝에 노란 체크가 붙는다. 딱지 「균형 그대로」(초록)',
    '효과음 딩(3.8, 체크)', LES + ' 「DCA: 페이더만 같이 움직인다」(균형은 그대로다)')

# s8 끝 화면 + 댓글 한 줄 58.4~62.1
cut(22, 's8', '0.0~3.7', 58.4, [E('acct', 120, 780, 840, 300, '뮤트 좀 풀어주세요<small>unmute_please_</small>')] + [sub('궁금한 주제가 있으면', '==댓글==로 남겨 주세요')],
    '궁금한 주제가 있으면 댓글로 남겨 주세요.',
    '0.0 제목과 믹서 그림이 걷히고(판이 아래로 접혀 사라진다, 0.3초) 가운데에 계정 이름 「뮤트 좀 풀어주세요 / unmute_please_」가 떠오른다. 0.4 자막이 들어온다. 「뮤」는 넣지 않는다(끝 화면의 뮤는 선택, 기본은 계정 이름 중심). <b>사이트 주소는 넣지 않는다</b>',
    '효과음 톡(0.4, 자막 등장). 배경음악이 마지막 0.5초에 줄어든다', '없음')

def section(c):
    no, scene, rng, total, els, narr, move, sound, src = c
    body = '\n      '.join(els)
    return f'''  <section class="cut">
    <header><b>컷 {no}</b><span>{scene} · {rng}초 (전체 {total:.1f}초~)</span></header>
    <div class="frame"><div class="canvas">
      {body}
    </div></div>
    <dl>
      <dt>나레이션</dt><dd>{narr}</dd>
      <dt>움직임</dt><dd>{move}</dd>
      <dt>소리</dt><dd>{sound}</dd>
      <dt>근거</dt><dd>{src}</dd>
    </dl>
  </section>'''

HEAD = '''<header class="doc">
  <h1>12 반주만 한 번에 줄이려면요? (DCA)</h1>
  <p>스토리보드 · 예상 길이 약 62초 · 컷 22개 · 기획서 <code>script.md</code> · 작성 2026-12-12</p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>
      <tr><td>1 문제</td><td>s1~s2</td><td>0~13.3초</td><td>말이 시작되면 반주를 잔잔하게 줄여야 하는데, 반주 채널 여섯에 손은 둘이다(손 둘로 두 칸만 내려간다)</td></tr>
      <tr><td>2 한 줄 답</td><td>s3</td><td>13.3~22.0초</td><td>DCA: 묶어 둔 채널의 페이더를 한 손으로 같이 움직이는 페이더. DCA 칸이 솟아오르고 조종선으로 여섯 칸을 묶는다</td></tr>
      <tr><td>3 균형 그대로</td><td>s4</td><td>22.0~33.4초</td><td>DCA −8 dB → 모두 8 dB씩, 높낮이 모양이 그대로 내려간다. 시험음으로 0 → −8 dB를 들려준다</td></tr>
      <tr><td>4 소리는 안 지나간다</td><td>s5</td><td>33.4~42.6초</td><td>소리는 채널마다 메인으로 가고 DCA로는 조종(노란 점)만 간다</td></tr>
      <tr><td>5 할 일</td><td>s6</td><td>42.6~51.3초</td><td>1 미리 묶어 두고 2 말이 시작되면 DCA 하나만 내린다. 목소리는 그대로, 반주만 잔잔하게</td></tr>
      <tr><td>6 정리</td><td>s7</td><td>51.3~58.4초</td><td>처음 질문에 답한다: DCA 하나를 내리면 반주끼리 균형이 그대로 남는다</td></tr>
      <tr><td>7 끝 화면</td><td>s8</td><td>58.4~62.1초</td><td>계정 이름과 「궁금한 주제가 있으면 댓글로 남겨 주세요」</td></tr>
    </tbody>
  </table>
  <p>믹서 그림 읽는 법: 위 줄 = 악기·마이크 그림(초록 테두리 = 지금 소리 남). 흰 칸 = 채널(왼쪽 회색 홈과 먹색 손잡이 = 채널 페이더, 오른쪽 초록 막대 = 그 채널이 메인으로 내보내는 크기). 칸 아래 회색 홈 속 초록 알갱이 = 흐르는 소리(굵기 = 크기, 영상에서는 위에서 아래로, 버스에서는 오른쪽 스피커로 흐른다). 노란 칸 = DCA(노란 손잡이). 노란 점선 = 조종선(소리가 아니라 「얼마나 줄일지」만 간다), 노란 점 = 조종이 가는 순간. 회색 점선 눈금·선 = 처음 높이, 노란 선 = 여섯 미터 꼭대기의 높낮이 모양(= 균형). 판 아래쪽 먹색 알약 = 딱지. 판 밖에는 제목·질문·자막만 있다.</p>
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
open(sys.argv[1], 'w').write(html)
print(len(cuts), 'cuts')
