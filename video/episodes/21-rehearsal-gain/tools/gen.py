# 21편 스토리보드 생성기: python3 video/episodes/21-rehearsal-gain/tools/gen.py
# 틀(.claude/skills/video-storyboard/storyboard-template.html)의 <style>은 그대로 두고 그림용 <style>을 덧붙인다.
import re, sys
ROOT = '/Users/yoochangyeon/repository/sound-system-lab'
tpl = open(f'{ROOT}/.claude/skills/video-storyboard/storyboard-template.html').read()

# 나레이션(기획서 장면표와 같은 글). 장면 시간은 글자 수 ÷ 5.7 + 0.6초로 잰 예상값이다
NARR = [
    '"제 소리가 갑자기 커졌어요!" 리허설 뒤에 게인만 살짝 올렸는데, 왜 무대 모니터까지 커졌을까요?',  # 고침 5(2026-12-16)
    '마이크 소리는 두 곳으로 가요. 사람들이 듣는 메인 스피커, 그리고 노래하는 사람이 자기 소리를 듣는 무대 모니터예요.',
    '믹서 맨 앞에는 게인이 있어요. 게인은 마이크의 작은 신호를 키우는 손잡이예요. 두 곳으로 가는 길은 그 뒤에서 나뉘어요.',
    '메인 스피커로 가는 길에는 페이더가 있어요. 모니터로 가는 길은 페이더 앞에서 갈라져 나가서, 페이더를 올려도 모니터는 그대로예요.',
    '하지만 게인은 두 길이 나뉘기 전에 있어요. 그래서 게인을 올리면 메인 스피커와 모니터가 함께 커져요.',
    '그러니 게인은 리허설 맨 처음에, 한 사람씩 예배 때 가장 큰 소리를 내 달라고 해서 맞춰 두세요.',
    '모니터까지 끝낸 뒤에 메인 스피커 소리만 작다면, 게인은 그대로 두고 페이더를 올리세요.',
    '리허설은 게인, 페이더, 모니터 순서예요. 맨 앞의 게인부터 정해 두어야 뒤에서 맞춘 소리가 흔들리지 않아요.',
    '궁금한 주제가 있으면 댓글로 남겨 주세요.',
]
DUR = [len(s.replace(' ', '')) / 5.7 + 0.6 for s in NARR]
DUR[-1] += 0.6  # 끝 화면에 계정 이름을 더 보인다
START = [sum(DUR[:i]) for i in range(len(DUR))]
TOTAL = sum(DUR)

EXTRA = """<style>
/* 21편 그림용 덧붙임. 바탕은 실전 음향 #262b31(스킬 video-thumbnail 시리즈 표).
   명암은 스킬 video-screen-rules 5절: 빛은 왼쪽 위 하나, 그늘은 오른쪽 아래 */
.frame { background: #262b31; }
.canvas .panel { background: linear-gradient(#ffffff, #f3f4f2); box-shadow: 0 3px 4px rgba(0, 0, 0, 0.45), 0 22px 40px rgba(0, 0, 0, 0.35); }
.canvas .zone { background: #eef0f2; border-radius: 30px; box-shadow: inset 0 6px 0 #ffffff; }
.canvas .zone.dash { background: #f6f7f8; border: 4px dashed #c3c8cf; box-shadow: none; }
.canvas .zl { font-size: 30px; font-weight: 800; color: #555b64; }
.canvas .lbl { display: flex; align-items: center; justify-content: center; text-align: center; font-size: 30px; font-weight: 800; line-height: 1.15; color: #15171a; }
.canvas .part { display: flex; align-items: center; justify-content: center; text-align: center; padding: 6px; border: 3px solid #15171a; border-radius: 22px; font-size: 30px; font-weight: 800; line-height: 1.15; color: #15171a;
  background: linear-gradient(160deg, #ffffff 0 45%, #e6e8eb 100%); box-shadow: inset -8px -8px 0 rgba(21, 23, 26, 0.08), 6px 8px 0 rgba(21, 23, 26, 0.16), 14px 18px 26px rgba(21, 23, 26, 0.14); }
.canvas .part.ink { background: linear-gradient(160deg, #3a3f46, #15171a); color: #fff; }
.canvas .sig { background: #14c476; border-radius: 6px; }
.canvas .sig.off { background: #cfd3d8; }
.canvas .sig.y { background: #ffbe1a; }
.canvas .bead { background: #14c476; border: 4px solid #0a7548; border-radius: 50%; box-shadow: 4px 6px 0 rgba(21, 23, 26, 0.2); }
.canvas .knob { border-radius: 50%; border: 4px solid #15171a; background: radial-gradient(circle at 34% 28%, rgba(255,255,255,0.55) 0 9%, #4a4f57 11%, #23272c 55%, #101214 100%); box-shadow: 6px 9px 0 rgba(21, 23, 26, 0.22), 16px 20px 26px rgba(21, 23, 26, 0.18); }
.canvas .knob::after { content: ''; position: absolute; left: 50%; top: 8%; width: 8px; height: 36%; margin-left: -4px; background: #fff; border-radius: 4px; }
.canvas .groove { background: linear-gradient(#9aa0a8, #cfd3d8); border-radius: 8px; }
.canvas .cap { background: linear-gradient(#5a5f66 0 30%, #15171a 30%); border: 3px solid #15171a; border-radius: 8px; box-shadow: 5px 8px 0 rgba(21, 23, 26, 0.22); }
.canvas .ghost { border: 4px dashed #8a8a8a; border-radius: 8px; }
.canvas .meter { background: linear-gradient(90deg, #c9cdd3, #e4e6e9); border-radius: 8px; box-shadow: inset 4px 4px 0 rgba(21, 23, 26, 0.12); }
.canvas .fill { background: #14c476; border-radius: 6px; }
.canvas .fill.red { background: #f0443c; }
.canvas .fill.yel { background: #ffbe1a; }
.canvas .mark { border-top: 6px dashed #15171a; }
.canvas .ring { border: 8px solid #ffbe1a; border-radius: 50%; }
.canvas .box { border: 8px solid #ffbe1a; border-radius: 26px; }
.canvas .burst { border: 6px solid #f0443c; border-radius: 50%; opacity: 0.8; }
.canvas .burst.g { border-color: #14c476; }
.canvas .wave { border: 6px solid #15171a; border-left: none; border-top-color: transparent; border-bottom-color: transparent; border-radius: 0 50% 50% 0; opacity: 0.45; }
.canvas .tag { display: flex; align-items: center; justify-content: center; padding: 4px 16px; background: #15171a; color: #fff; border-radius: 30px; font-size: 30px; font-weight: 700; white-space: nowrap; box-shadow: 5px 8px 0 rgba(21, 23, 26, 0.22); }
.canvas .tag.red { background: #f0443c; }
.canvas .tag.green { background: #0a7548; }
.canvas .num { display: flex; align-items: center; justify-content: center; background: #15171a; color: #ffbe1a; border-radius: 50%; font-size: 48px; font-weight: 800; box-shadow: 5px 8px 0 rgba(21, 23, 26, 0.25); }
.canvas .hand { display: flex; align-items: center; justify-content: center; background: #ffe2c2; border: 3px solid #15171a; border-radius: 50%; font-size: 26px; font-weight: 700; color: #15171a; box-shadow: 6px 10px 0 rgba(21, 23, 26, 0.25); }
.canvas .q { display: flex; align-items: center; justify-content: center; background: #ffbe1a; color: #15171a; border-radius: 50%; font-size: 60px; font-weight: 900; box-shadow: 5px 8px 0 rgba(21, 23, 26, 0.25); }
.canvas .seat { background: #c3c8cf; border-radius: 50%; }
.canvas .cam { border: 6px dashed #ffbe1a; border-radius: 30px; }
.canvas .camt { display: flex; align-items: center; justify-content: center; background: #ffbe1a; color: #15171a; border-radius: 12px; font-size: 28px; font-weight: 800; }
.canvas .acct { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; font-size: 64px; font-weight: 800; line-height: 1.3; color: #fff; }
.canvas .acct small { font-size: 44px; font-weight: 600; color: rgba(255, 255, 255, 0.78); }
</style>
"""

def E(cls, x, y, w, h, txt='', style=''):
    return f'<div class="{cls}" style="left: {x}px; top: {y}px; width: {w}px; height: {h}px{"; " + style if style else ""}">{txt}</div>'

def title(problem=False, check=False):
    q = 'Gain은 <mark>리허설</mark> 때만 건드려주세요' + (' <mark>✓</mark>' if check else '')
    return [f'<div class="t-label{" problem" if problem else ""}">리허설 뒤 · 게인과 페이더</div>', f'<div class="t-q">{q}</div>']

def sub(a, b):
    f = lambda s: re.sub(r'==(.+?)==', r'<mark>\1</mark>', s)
    return f'<div class="sub"><span>{f(a)}</span><span>{f(b)}</span></div>'

def tag(t, x, y, kind=''):
    return E('tag' + (' ' + kind if kind else ''), x, y, len(t) * 28 + 44, 56, t)

def cam(x, y, w, h, z):  # 카메라가 당겨 판을 채울 자리(노란 점선)
    return [E('cam', x, y, w, h), E('camt', x + 12, y + 12, 120, 44, f'{z}배')]

PANEL = E('panel', 40, 400, 1000, 880, '', 'padding: 0')

# ── 그림 A: 채널 길(믹서 안의 갈림길) ─────────────────────────────
MY, MON_Y = 600, 1110     # 위 갈래(메인), 아래 갈래(모니터)의 y
MAIN_MARK, MON_MARK = 560, 1070  # 리허설에서 맞춰 둔 자리(점선)

def bar(x, top, h, level, kind='', mark=None):
    out = [E('meter', x, top, 34, h)]
    out.append(E('fill' + (' ' + kind if kind else ''), x + 4, level, 26, top + h - 4 - level))
    if mark is not None:
        out.append(E('mark', x - 14, mark, 62, 0))
    return out

def chanA(*, main=MAIN_MARK, mon=MON_MARK, main_k='', mon_k='', marks=True, fader=True, fcap=650, fghost=None,
          aux=False, gain_ring=False, split_ring=False, beads=(), hand=None, gain_y=False, input_bead=False):
    out = [PANEL, E('zone', 250, 430, 760, 820), E('zl', 274, 444, 200, 40, '믹서 안')]
    out.append(E('part', 66, 700, 150, 300, '마이크<br>스탠드'))
    out.append(E('sig', 216, 854, 90, 12))                      # 마이크 → 게인
    out.append(E('sig', 420, 854, 92, 12))                      # 게인 → 갈림 점
    out.append(E('sig', 506, MY, 12, 266))                      # 갈림 점 → 위
    out.append(E('sig', 506, MY, 220, 12))                      # 위 갈래
    out.append(E('sig', 506, 860, 12, MON_Y - 860 + 12))        # 갈림 점 → 아래
    out.append(E('sig', 506, MON_Y, 220, 12))                   # 아래 갈래
    out.append(E('knob', 300, 800, 120, 120))
    out.append(E('lbl', 282, 928, 156, 40, '게인'))
    if gain_y:
        out.append(E('ring', 286, 786, 148, 148))
    out.append(E('bead', 496, 850, 32, 32))                     # 갈림 점
    if split_ring:
        out.append(E('ring', 476, 830, 72, 72))
    if fader:
        out.append(E('groove', 604, 470, 16, 260))
        if fghost is not None:
            out.append(E('ghost', 588, fghost - 14, 48, 28))
        out.append(E('cap', 584, fcap - 16, 56, 32))
        out.append(E('lbl', 560, 432, 110, 36, '페이더'))
    if aux:
        out.append(E('knob', 584, MON_Y - 44, 92, 92))
        out.append(E('lbl', 548, MON_Y + 54, 170, 36, 'AUX 샌드'))
    out += bar(736, 470, 270, main, main_k, MAIN_MARK if marks else None)
    out += bar(736, 980, 260, mon, mon_k, MON_MARK if marks else None)
    out.append(E('part', 790, 470, 150, 270, '메인<br>스피커'))
    out.append(E('part', 790, 1020, 150, 180, '무대<br>모니터', 'border-radius: 22px 22px 22px 60px'))
    if input_bead:
        out.append(E('bead', 236, 846, 28, 28))
    for (x, y, s) in beads:
        out.append(E('bead', x, y, s, s))
    if hand:
        out.append(E('hand', hand[0], hand[1], 70, 70, '손'))
    return out

# ── 그림 B: 무대와 방송실 ────────────────────────────────────────
def stageB(*, lit_main=False, lit_mon=False, beads=(), cam_=None, gain=False, gain_ring=False, hand=False, bubble=False, loud_mon=False, loud_main=False, q=False):
    out = [PANEL, E('zone', 70, 430, 940, 540), E('zl', 92, 444, 200, 40, '무대')]
    out.append(E('part', 90, 500, 150, 280, '메인<br>스피커'))
    out.append(E('part', 800, 500, 150, 280, '메인<br>스피커'))
    out.append(E('part', 420, 490, 200, 300, '노래하는<br>사람과<br>마이크'))
    out.append(E('part', 430, 830, 180, 110, '모니터', 'border-radius: 22px 22px 22px 54px'))
    out.append(E('zone dash', 90, 990, 870, 130))
    out.append(E('zl', 110, 1000, 260, 40, '앉은 사람들'))
    out += [E('seat', 150 + i * 70, 1056, 44, 44) for i in range(11)]
    out.append(E('part ink', 400, 1146, 250, 110, '방송실<br>믹서'))
    out.append(E('sig off', 640, 790, 10, 356))                 # 마이크 → 믹서(선)
    if lit_main:
        out += [E('burst g', 236, 560, 70, 150), E('burst g', 734, 560, 70, 150)]
        out += [E('seat', 150 + i * 70, 1056, 44, 44, '', 'background: #14c476') for i in range(11)]
    if lit_mon:
        out.append(E('burst g', 470, 780, 100, 60))
    if gain:  # 고침 5: s1에서만 방송실 믹서 위에 게인 손잡이 하나를 크게 얹는다(s2 시작에 믹서 안으로 작아진다)
        out.append(E('knob', 465, 1120, 120, 120))
        out.append(E('lbl', 660, 1120, 110, 40, '게인', 'color: #fff; background: #15171a; border-radius: 12px'))
        if gain_ring:
            out.append(E('ring', 451, 1106, 148, 148))
    if hand:
        out.append(E('hand', 540, 1190, 70, 70, '손'))
    if loud_mon:  # 크게 커진 모니터: 빨간 호 두 겹(소리가 나는 물건)
        out += [E('burst', 410, 760, 220, 90), E('burst', 380, 740, 280, 130)]
    if loud_main:
        out += [E('burst', 236, 560, 70, 150), E('burst', 734, 560, 70, 150)]
        out += [E('seat', 150 + i * 70, 1056, 44, 44, '', 'background: #ffbe1a') for i in range(11)]
    if bubble:
        out.append(E('part', 280, 412, 600, 86, '"제 소리가 갑자기 커졌어요!"', 'border-color: #f0443c; border-radius: 40px; font-size: 38px'))
    if q:
        out.append(E('q', 370, 1130, 70, 70, '?'))
    for (x, y, s) in beads:
        out.append(E('bead', x, y, s, s))
    return out

cuts = []
def cut(no, scene, pic, rng, els, narr, move, camera, sound, src):
    cuts.append((no, scene, pic, rng, els, narr, move, camera, sound, src))

W6 = '<code>src/content/lessons/w6/02-rehearsal.mdx</code>'
W4 = '<code>src/content/lessons/w4/01-aux-bus.mdx</code>'
W3 = '<code>src/content/lessons/w3/02-gain-fader.mdx</code>'
W31 = '<code>src/content/lessons/w3/01-channel-strip.mdx</code>'
W1 = '<code>src/content/lessons/w1/03-speakers-amps.mdx</code>'

# s1 질문 — B (고침 5, 2026-12-16: 무대에서 들려온 한마디로 연다. 옛 s1은 그림 A였다)
S1SUB1 = sub('노래하는 사람이', '제 소리가 ==커졌대요==')
cut(1, 's1', 'B', '0.0~1.4', title(True) + stageB(gain=True, gain_ring=True, hand=True, loud_mon=True, bubble=True, beads=[(626, 960, 36)]) + [S1SUB1],
    NARR[0],
    '<b>0.0(첫 프레임)</b>: 제목(빨간 점), 그림 B 전체(무대 위 노래하는 사람 · 바닥 모니터 · 양옆 메인 스피커 · 앉은 사람들 · 아래 방송실 믹서). 방송실 믹서 위에 게인 손잡이 하나가 크게 얹혀 있고(노란 테두리, 이름표 「게인」) 손가락이 이미 그 위에 있다. 말풍선과 호는 아직 없다. <b>0.1</b>: 딸깍, 손가락이 게인을 시계 방향으로 40° 돌린다(0.1~0.4). <b>0.35~0.6</b>: 초록 구슬 하나가 믹서에서 무대 모니터로 올라간다(길 하나에 구슬 하나). <b>0.6</b>: 무대 모니터 앞에 빨간 호가 두 겹으로 크게 퍼진다(소리가 나는 물건). <b>0.7</b>: 톡, 노래하는 사람 머리 위에 말풍선 「"제 소리가 갑자기 커졌어요!"」(빨간 테두리, 판 안 먹색 38px)가 튀어나오고, 노래하는 사람이 고개를 5° 뒤로 젖힌다(0.7~0.9)',
    '1배(첫 프레임과 조작 · 결과를 한 화면에)',
    '딸깍(0.1, 게인), 톡(0.7, 말풍선)', W6 + ' 「까닭」(게인을 나중에 바꾸면 그 뒤의 모니터가 흔들린다). 이론 검토 1 · 6')
cut(2, 's1', 'B', '1.4~2.9', title(True) + stageB(gain=True, gain_ring=True, loud_mon=True, loud_main=True, bubble=True, q=True) + cam(300, 1080, 440, 200, 1.2) + [sub('리허설 뒤에', '==게인==만 살짝 올렸는데')],
    '앞 컷에서 이어짐(「리허설 뒤에 게인만 살짝 올렸는데」)',
    '<b>1.5</b>: 양옆 메인 스피커 앞에도 호가 한 번 퍼지고 앉은 사람들 점이 노랗게 한 번 켜진다(두 번째 결과. 모니터 호는 멈춘다). 손가락이 빠진다. <b>2.0~2.6</b>: 카메라가 방송실 믹서의 게인으로 다가간다. <b>2.7</b>: 게인 왼쪽에 노란 「?」가 톡 뜬다(무엇이 둘을 같이 바꿨나)',
    '방송실 믹서와 게인 1.2배(축 가운데 아래, 2.0~2.6). 말풍선은 판 위쪽이라 밀린 동안 판 밖으로 다 나간다',
    '없음', W6 + ' 「까닭」, 이론 검토 6')
cut(3, 's1', 'B', '2.9~4.8', title(True) + stageB(gain=True, gain_ring=True, loud_mon=True, bubble=True, q=True) + cam(300, 1080, 440, 200, 1.2) + [sub('리허설 뒤에', '==게인==만 살짝 올렸는데')],
    '앞 컷에서 이어짐',
    '<b>3.2</b>: 「게인만」이 들리는 때에 게인의 노란 테두리가 한 번 깜빡인다. 나머지는 멈춰 있다. <b>4.2~4.8</b>: 카메라 1배',
    '1.2배 그대로 → 4.2~4.8 1배',
    '없음', '같음')
cut(4, 's1', 'B', '4.8~6.2', title(True) + stageB(gain=True, loud_mon=True, bubble=True) + cam(300, 412, 480, 560, 1.15) + [sub('왜 무대 ==모니터==까지', '커졌을까요?')],
    '앞 컷에서 이어짐(「왜 무대 모니터까지 커졌을까요?」)',
    '<b>4.9</b>: 「?」가 빠진다. <b>5.0~5.6</b>: 카메라가 노래하는 사람 · 말풍선 · 무대 모니터로 다가간다. <b>5.7</b>: 무대 모니터 앞 빨간 호가 한 번 더 퍼진다',
    '노래하는 사람과 무대 모니터 1.15배(축 가운데 위, 말풍선이 다 들어오게, 5.0~5.6)',
    '없음', W1 + ' 용어 「모니터」')
cut(5, 's1', 'B', f'6.2~{DUR[0]:.1f}', title(True) + stageB(gain=True, bubble=True) + [sub('왜 무대 ==모니터==까지', '커졌을까요?')],
    '앞 컷에서 이어짐',
    '<b>6.3~6.8</b>: 카메라 1배. 호가 멎는다. 다음 장면(s2)이 같은 그림 B에서 이어진다',
    '1배',
    '없음', '없음(질문)')

# s2 두 곳 — B
cut(6, 's2', 'B', '0.0~3.0', title() + stageB(beads=[(626, 960, 36)]) + [sub('마이크 소리는', '==두 곳==으로 가요')],
    NARR[1],
    '<b>0.0~0.4(고침 5)</b>: s1에서 이어진 그림 B 그대로다(물러나기 없음). 말풍선이 걷히고, 방송실 믹서 위 큰 게인 손잡이가 믹서 안으로 작아져 사라지며, 제목 라벨 점이 노랑으로 바뀐다. <b>1.0~2.4</b>: 초록 구슬 하나가 마이크에서 선을 따라 방송실 믹서로 내려간다',
    '1배(전체를 본다)',
    '없음(옛 휙 A → B는 뺐다. 그림이 바뀌지 않는다)', W1 + ' 용어 「모니터」(무대 위 사람이 자기 소리를 듣는 스피커)')
cut(7, 's2', 'B', '3.0~6.0', title() + stageB(lit_main=True, beads=[(170, 790, 36)]) + [tag('사람들이 들어요', 300, 1196, 'green')] + cam(70, 430, 940, 700, 1.12)
      + [sub('사람들이 듣는', '==메인 스피커==')],
    '앞 컷에서 이어짐',
    '<b>3.0</b>: 카메라가 위쪽(메인 스피커 둘과 앉은 사람들)으로 조금 당긴다. <b>3.6</b>: 구슬이 믹서에서 나와 왼쪽 메인 스피커로 간다(오른쪽에도 하나). 닿는 순간 두 메인 스피커 앞에 초록 호가 퍼지고 앉은 사람들 점이 초록으로 차례로 켜진다. 딱지 「사람들이 들어요」',
    '메인 스피커 둘과 앉은 사람들 1.12배(축 가운데 위) → 5.6에 1배로',
    '없음', W31 + ' 「페이더: 내보내는 크기」(회중석 쪽 메인으로 내보낸다)')
cut(8, 's2', 'B', '6.0~9.4', title() + stageB(lit_mon=True, beads=[(500, 900, 36)]) + [tag('노래하는 사람이 들어요', 300, 1196, 'green')] + cam(300, 440, 480, 520, 1.2)
      + [sub('노래하는 사람이 듣는', '무대 ==모니터==')],
    '앞 컷에서 이어짐',
    '<b>6.0</b>: 카메라가 노래하는 사람과 바닥 모니터로 당긴다(0.6초). <b>6.8</b>: 구슬이 믹서에서 나와 무대 모니터로 간다. 모니터 앞(노래하는 사람 쪽)에 초록 호가 퍼진다. 메인 스피커의 호는 멈춰 있다. 딱지 「노래하는 사람이 들어요」',
    '노래하는 사람과 무대 모니터 1.2배(축 가운데) → 8.8에 1배로(다음 장면에서 믹서로 다가간다)',
    '없음', W1 + ' 용어 「모니터」, ' + W4 + ' 「AUX」(무대 모니터로 따로 보낸다)')

# s3 게인이 맨 앞 — B → A
cut(9, 's3', 'A', '0.0~3.0', title() + chanA(marks=False, fader=False, gain_y=True, main=740, mon=1240) + [sub('믹서 ==맨 앞==에는', '게인이 있어요')],
    NARR[2],
    '<b>다가가기(0.0~0.7)</b>: B의 방송실 믹서가 그 자리에서 커져 「믹서 안」 칸이 되고, 마이크 스탠드는 왼쪽, 메인 스피커·무대 모니터는 오른쪽 제자리로 와서 그림 A가 된다. 이때 페이더는 아직 없고 막대는 비어 있다(새 부품은 나올 차례에 나온다). <b>1.0</b>: 게인 손잡이에 노란 테두리가 켜진다(톡)',
    '1배(그림이 바뀌는 장면)',
    '휙(0.0, B → A), 톡(1.0, 게인 테두리)', W3 + ' 「오늘의 자리」·「프리앰프가 맨 앞에서 키운다」')
cut(10, 's3', 'A', '3.0~6.2', title() + chanA(marks=False, fader=False, gain_y=True, main=740, mon=1240, input_bead=True, beads=[(434, 836, 50)])
      + [tag('작은 신호를 키워요', 210, 1196)] + cam(60, 700, 480, 300, 1.22) + [sub('==게인==은 마이크의', '작은 신호를 키우는 손잡이')],
    '앞 컷에서 이어짐',
    '<b>3.0</b>: 카메라가 마이크 스탠드와 게인으로 당긴다. <b>3.8</b>: 작은 초록 구슬(28px)이 마이크에서 게인으로 들어가 게인을 지나며 큰 구슬(50px)이 되어 나온다. 딱지 「작은 신호를 키워요」',
    '마이크 스탠드와 게인 1.22배(축 왼쪽 가운데, 3.0~3.6초) → 5.7에 1배로',
    '없음', W3 + ' 용어 「프리앰프」, ' + W31 + ' 용어 「게인」(마이크에서 들어온 작은 신호를 키우는 양)')
cut(11, 's3', 'A', '6.2~9.5', title() + chanA(marks=False, fader=False, split_ring=True, main=740, mon=1240, beads=[(700, 586, 40), (700, 1096, 40)])
      + [tag('게인 뒤에서 나뉘어요', 560, 820)] + [sub('두 곳으로 가는 길은', '게인 ==뒤에서== 나뉘어요')],
    '앞 컷에서 이어짐',
    '<b>6.2</b>: 1배로 돌아와 있다. <b>6.5</b>: 갈림 점에 노란 테두리. <b>7.2</b>: 큰 구슬 하나가 위 갈래로 메인 스피커까지 가고, <b>8.0</b>: 다음 구슬이 아래 갈래로 무대 모니터까지 간다(갈래는 차례로, 한 번에 하나). 딱지 「게인 뒤에서 나뉘어요」',
    '1배(두 갈래를 다 본다)',
    '없음', W31 + ' 「소리가 지나는 순서」(게인 → EQ → 페이더 앞에서 모니터로 뗀다 → 페이더)')

# s4 페이더는 메인만 — A
cut(12, 's4', 'A', '0.0~2.8', title() + chanA(gain_y=False) + cam(500, 430, 520, 400, 1.15) + [sub('메인 스피커 길에는', '==페이더==가 있어요')],
    NARR[3],
    '<b>0.2</b>: 1배인 채로 위 갈래에 페이더(홈과 손잡이)가 톡 솟고, 두 막대가 점선 자리까지 초록으로 찬다(리허설에서 맞춘 크기). <b>0.9</b>: 카메라가 위 갈래(페이더 · 메인 막대 · 메인 스피커)로 당긴다. <b>1.6</b>: 페이더 손잡이에 노란 테두리',
    '1배(0.0~0.8, 페이더가 솟는다) → 위 갈래 1.15배(축 오른쪽 위, 0.9~1.5초)',
    '톡(0.2, 페이더)', W31 + ' 「페이더: 내보내는 크기」')
cut(13, 's4', 'A', '2.8~5.8', title() + chanA() + [E('box', 492, 840, 44, 300), tag('페이더 앞에서 갈라짐', 540, 900), tag('프리 페이더', 540, 970, 'green')]
      + cam(250, 700, 600, 460, 1.2) + [sub('모니터 길은 ==페이더 앞==에서', '갈라져 나가요')],
    '앞 컷에서 이어짐',
    '<b>2.8</b>: 카메라가 갈림 점과 아래 갈래 뿌리로 옮겨 간다(0.7초). <b>3.6</b>: 갈림 점 → 아래 갈래 뿌리 구간에 노란 테두리가 그려진다. 딱지 「페이더 앞에서 갈라짐」, 이어서 작은 초록 딱지 「프리 페이더」(07편에서 푼 말, 다시 풀지 않는다)',
    '갈림 점과 아래 갈래 뿌리 1.2배(축 가운데, 2.8~3.5초) → 5.4에 1배로',
    '없음', W4 + ' 「페이더 앞에서 떼면: 프리」, 「모니터는 페이더 앞」')
cut(14, 's4', 'A', '5.8~8.4', title() + chanA(main=500, main_k='yel', fcap=560, fghost=650, hand=(630, 530)) + [E('burst', 940, 520, 60, 160)]
      + [sub('==페이더==를 올려도', '모니터는 ==그대로==예요')],
    '앞 컷에서 이어짐',
    '<b>5.8</b>: 1배. <b>6.0</b>: 손가락이 페이더 손잡이를 잡아 90px 밀어 올린다(0.7초, 처음 자리는 점선 네모로 남는다). 같은 시각에 메인 막대만 60px 올라 점선을 넘고 노랑, 메인 스피커에 호가 한 번. 모니터 막대는 꼼짝하지 않는다',
    '1배(두 막대를 같이 본다)',
    '딸깍(6.0, 페이더)', W4 + ' 「페이더 앞에서 떼면: 프리」(페이더를 움직여도 보내는 양이 그대로다)')
cut(15, 's4', 'A', '8.4~10.6', title() + chanA(main=500, main_k='yel', fcap=560, fghost=650) + [tag('그대로', 600, 1196, 'green')]
      + cam(520, 930, 500, 340, 1.2) + [sub('==페이더==를 올려도', '모니터는 ==그대로==예요')],
    '앞 컷에서 이어짐',
    '<b>8.4</b>: 카메라가 모니터 막대와 무대 모니터로 당긴다. <b>9.1</b>: 모니터 막대 점선 옆에 초록 딱지 「그대로」가 붙는다. 무대 모니터는 조용하다(호 없음)',
    '모니터 막대와 무대 모니터 1.2배(축 오른쪽 아래) → 10.2에 1배로',
    '없음', W4 + ' 비교 카드 「모니터 → 프리」(회중석 페이더를 움직여도 연주자 모니터가 흔들리지 않는다)')

# s5 게인은 둘 다 — A
cut(16, 's5', 'A', '0.0~2.6', title() + chanA(gain_y=True, split_ring=True) + [tag('나뉘기 전', 300, 1000)] + cam(250, 700, 420, 320, 1.2)
      + [sub('==게인==은 두 길이', '나뉘기 전에 있어요')],
    NARR[4],
    '<b>0.0~0.4</b>: 1배에서 페이더와 메인 막대가 처음 자리(점선)로 돌아간다. <b>0.6</b>: 카메라가 게인과 갈림 점으로 당긴다. <b>1.3</b>: 게인과 갈림 점에 노란 테두리가 차례로 켜지고, 딱지 「나뉘기 전」',
    '1배(0.0~0.5) → 게인과 갈림 점 1.2배(축 왼쪽 가운데, 0.6~1.2초) → 2.2에 1배로',
    '없음', W31 + ' 「소리가 지나는 순서」, ' + W6 + ' 「까닭」')
cut(17, 's5', 'A', '2.6~5.4', title() + chanA(main=500, mon=1010, main_k='yel', mon_k='yel', gain_y=True, hand=(390, 760), beads=[(434, 836, 50)])
      + [E('burst', 940, 520, 60, 160), E('burst', 940, 1050, 60, 120)] + [sub('게인을 올리면 메인 스피커와', '모니터가 ==함께== 커져요')],
    '앞 컷에서 이어짐',
    '<b>2.6</b>: 1배. <b>3.3</b>: 손가락이 게인을 40° 돌린다(s1과 같은 각도·같은 속도). 구슬이 커지며 갈림 점으로 가고, 같은 시각에 두 막대가 같이 60px 올라 점선을 넘는다. 메인 스피커와 무대 모니터에 호가 같이 퍼진다',
    '1배(두 막대를 같이 본다)',
    '딸깍(3.3, 게인)', W6 + ' 「까닭」(게인을 바꾸면 그 뒤의 페이더와 모니터가 모두 흔들린다)')
cut(18, 's5', 'A', '5.4~8.2', title() + chanA(main=500, mon=1010, main_k='red', mon_k='red', gain_y=True) + [tag('둘 다 바뀜', 560, 820, 'red')]
      + cam(500, 430, 520, 840, 1.1) + [sub('게인을 올리면 메인 스피커와', '모니터가 ==함께== 커져요')],
    '앞 컷에서 이어짐',
    '<b>5.4</b>: 카메라가 오른쪽(두 막대와 두 스피커)으로 조금 당긴다. <b>6.0</b>: 두 막대가 점선을 넘은 채 함께 빨강으로 바뀐다. 빨간 딱지 「둘 다 바뀜」',
    '두 막대와 두 스피커 1.1배(축 오른쪽 가운데, 세로로 다 들어오게) → 7.8에 1배로',
    '없음', W6 + ' 「까닭」')

# s6 할 일 ①: 게인은 맨 처음에 — A
cut(19, 's6', 'A', '0.0~2.4', title() + chanA(main=740, mon=1240, marks=False, gain_y=True) + [E('num', 220, 760, 64, 64, '1'), tag('리허설 맨 처음', 300, 1000)]
      + [sub('게인은 리허설', '==맨 처음==에')],
    NARR[5],
    '<b>0.0~0.4</b>: 1배에서 게인이 원래 자리로 돌아가고 두 막대가 비고 점선도 지워진다(아직 아무것도 맞추지 않은 리허설 처음). <b>0.5</b>: 게인 왼쪽 위에 번호 1이 톡 찍힌다. 딱지 「리허설 맨 처음」',
    '1배(전체가 처음 상태로 돌아가는 것을 본다)',
    '톡(0.5, 번호 1)', W6 + ' 「리허설은 세 단계다」 1')
cut(20, 's6', 'A', '2.4~4.8', title() + chanA(main=740, mon=1240, marks=False, gain_y=True, input_bead=True) + [E('num', 220, 760, 64, 64, '1'), E('burst g', 40, 740, 40, 160), tag('한 사람씩 · 가장 크게', 70, 1010)]
      + cam(60, 680, 480, 360, 1.22) + [sub('한 사람씩, 예배 때', '==가장 큰== 소리로')],
    '앞 컷에서 이어짐',
    '<b>2.4</b>: 카메라가 마이크 스탠드와 게인으로 당긴다. <b>3.1</b>: 마이크 스탠드 앞(노래하는 사람 쪽)에 초록 호가 크게 한 번 퍼지고, 구슬이 마이크에서 게인으로 들어간다. 딱지 「한 사람씩 · 가장 크게」',
    '마이크 스탠드와 게인 1.22배(축 왼쪽 가운데) — 다음 컷까지 그대로',
    '없음', W6 + ' 「1단계: 한 명씩 게인」(예배 때 가장 크게 소리를 내 달라고 한다)')
cut(21, 's6', 'A', '4.8~7.4', title() + chanA(main=740, mon=1240, marks=False, gain_y=True, hand=(390, 760)) + [E('num', 220, 760, 64, 64, '1'), E('q', 430, 940, 60, 60, '✓')]
      + cam(60, 680, 480, 360, 1.22) + [sub('그 소리에 맞춰', '==게인==을 정해 두세요')],
    '앞 컷에서 이어짐',
    '<b>4.9</b>: 손가락이 게인을 조금 돌려 멈추고(카메라는 이미 멈춰 있다), <b>5.6</b>: 게인 오른쪽 아래에 노란 체크가 톡 붙는다',
    '1.22배 그대로 → 6.9에 1배로',
    '없음(효과음 수를 지키려고 딸깍은 넣지 않는다)', W6 + ' 「1단계」, ' + W3 + ' 「게인 먼저, 페이더는 나중에」')

# s7 할 일 ②: 그 뒤 메인만 작으면 페이더 — A
cut(22, 's7', 'A', '0.0~2.4', title() + chanA() + [E('num', 220, 760, 64, 64, '1'), E('q', 430, 940, 60, 60, '✓'), tag('메인 균형 ✓', 640, 760, 'green'), tag('모니터 ✓', 640, 1196, 'green')]
      + [sub('모니터까지', '==끝낸== 뒤에')],
    NARR[6],
    '<b>0.0</b>: 1배. <b>0.3</b>: 메인 막대가 점선까지 차고 초록 딱지 「메인 균형 ✓」, <b>0.9</b>: 모니터 막대가 점선까지 차고 「모니터 ✓」(차례로)',
    '1배',
    '없음', W6 + ' 「2단계」·「3단계」')
cut(23, 's7', 'A', '2.4~4.8', title() + chanA(main=610, main_k='yel') + [tag('메인만 작아요', 520, 760)] + cam(500, 430, 520, 400, 1.15)
      + [sub('메인 스피커 소리만', '==작다면==')],
    '앞 컷에서 이어짐',
    '<b>2.4</b>: 카메라가 위 갈래로 당긴다. <b>3.1</b>: 메인 막대가 점선 아래로 50px 내려앉아 노랑(예배가 시작되어 메인만 작게 들린다). 딱지 「메인만 작아요」. 모니터 막대는 그대로',
    '위 갈래 1.15배(축 오른쪽 위) → 4.4에 1배로',
    '없음', W6 + ' 「2단계」(페이더로 채널 사이 균형)')
cut(24, 's7', 'A', '4.8~7.3', title() + chanA(fcap=600, fghost=650, hand=(630, 570)) + [tag('게인은 그대로', 230, 1000), tag('모니터 그대로', 560, 1196, 'green')]
      + [sub('게인은 두고', '==페이더==를 올리세요')],
    '앞 컷에서 이어짐',
    '<b>4.8</b>: 1배. <b>5.0</b>: 게인 손잡이 옆에 먹색 딱지 「게인은 그대로」. <b>5.4</b>: 손가락이 페이더를 50px 올린다(0.6초). 같은 시각에 메인 막대만 점선까지 올라 초록, <b>6.3</b>: 점선에 닿는 순간 딩. 모니터 막대는 꼼짝하지 않고 초록 딱지 「모니터 그대로」',
    '1배(조작과 두 결과를 한 화면에)',
    '딸깍(5.4, 페이더), 딩(6.3, 맞춘 자리)', W4 + ' 「페이더 앞에서 떼면: 프리」, ' + W3 + ' 「페이더는 내보내는 크기다」')

# s8 정리 — A + 번호
cut(25, 's8', 'A', '0.0~3.0', title() + chanA(aux=True) + [E('num', 220, 760, 64, 64, '1'), E('num', 520, 500, 64, 64, '2'), E('num', 680, 1040, 64, 64, '3'),
      tag('한 사람씩', 270, 990), tag('다 같이', 520, 760), tag('"제 소리 더 주세요"', 300, 1196)] + [sub('리허설은 게인, 페이더,', '==모니터== 순서예요')],
    NARR[7],
    '<b>0.0</b>: 1배. 체크와 딱지가 걷힌다. <b>0.2</b>: 아래 갈래에 AUX 샌드 손잡이가 톡 솟는다(이 편에서 처음이자 마지막). 번호가 소리 순서대로 하나씩 찍힌다: <b>0.6</b> 1 게인(「한 사람씩」), <b>1.3</b> 2 페이더(「다 같이」), <b>2.0</b> 3 AUX 샌드(「"제 소리 더 주세요"」)가 손잡이를 살짝 돌린다',
    '1배(정리는 전체를 본다)',
    '없음(번호마다 톡을 넣으면 11개가 되어 뺐다)', W6 + ' 「리허설은 세 단계다」, 「3단계: 모니터」')
cut(26, 's8', 'A', '3.0~6.0', title() + chanA(aux=True, gain_y=True) + [E('num', 220, 760, 64, 64, '1'), E('num', 520, 500, 64, 64, '2'), E('num', 680, 1040, 64, 64, '3'), tag('맨 앞', 300, 990)]
      + cam(60, 680, 520, 360, 1.2) + [sub('맨 앞의 ==게인==부터', '정해 두어야')],
    '앞 컷에서 이어짐',
    '<b>3.0</b>: 카메라가 번호 1과 게인으로 당긴다. <b>3.7</b>: 번호 1이 한 번 통 튀고 게인에 노란 테두리. 딱지 「맨 앞」',
    '게인과 번호 1 1.2배(축 왼쪽 가운데) → 5.6에 1배로',
    '없음', W6 + ' 「까닭」(그래서 게인을 맨 먼저 정한다)')
cut(27, 's8', 'A', '6.0~8.8', title(check=True) + chanA(aux=True) + [E('num', 220, 760, 64, 64, '1'), E('num', 520, 500, 64, 64, '2'), E('num', 680, 1040, 64, 64, '3'),
      tag('흔들리지 않아요', 560, 860, 'green'), E('sig y', 420, 854, 92, 12), E('sig y', 506, MY, 220, 12), E('sig y', 506, MON_Y, 220, 12)]
      + [sub('뒤에서 맞춘 소리가', '==흔들리지== 않아요')],
    '앞 컷에서 이어짐',
    '<b>6.0</b>: 1배. <b>6.3</b>: 노란 빛 하나가 게인에서 출발해 위 갈래(페이더 → 메인 막대)를 훑고, <b>7.0</b>: 이어서 아래 갈래(AUX 샌드 → 모니터 막대)를 훑는다(차례로). 두 막대는 점선에 맞은 초록. <b>7.8</b>: 제목 끝에 노란 체크(딩). 딱지 「흔들리지 않아요」',
    '1배',
    '딩(7.8, 체크)', W6 + ' 「까닭」')

# s9 끝 화면
cut(28, 's9', '끝 화면', f'0.0~{DUR[8]:.1f}', [E('acct', 120, 760, 840, 300, '뮤트 좀 풀어주세요<small>unmute_please_</small>')] + [sub('궁금한 주제가 있으면', '==댓글==로 남겨 주세요')],
    NARR[8],
    '<b>0.0~0.3</b>: 제목과 판이 아래로 접혀 걷히고 가운데에 계정 이름 「뮤트 좀 풀어주세요 / unmute_please_」가 떠오른다. <b>0.4</b>: 자막. 「뮤」는 넣지 않는다. <b>사이트 주소는 넣지 않는다</b>',
    '없음(판이 없다)',
    '톡(0.4, 자막). 배경음악이 마지막 0.5초에 줄어든다', '없음')

def section(c):
    no, scene, pic, rng, els, narr, move, camera, sound, src = c
    si = int(scene[1:]) - 1
    t0 = START[si] + float(rng.split('~')[0])
    body = '\n      '.join(els)
    return f'''  <section class="cut">
    <header><b>컷 {no}</b><span>{scene} · {rng}초 (전체 {t0:.1f}초~)</span></header>
    <div class="frame"><div class="canvas">
      {body}
    </div></div>
    <dl>
      <dt>그림</dt><dd>{pic}</dd>
      <dt>나레이션</dt><dd>{narr}</dd>
      <dt>움직임</dt><dd>{move}</dd>
      <dt>카메라</dt><dd>{camera}</dd>
      <dt>소리</dt><dd>{sound}</dd>
      <dt>근거</dt><dd>{src}</dd>
    </dl>
  </section>'''

ROWS = [('1 질문', 's1', 'B', '0.1초에 방송실 게인을 돌리자 무대 모니터가 커지고 노래하는 사람이 「제 소리가 갑자기 커졌어요!」, 메인 스피커도 커진다. 왜 모니터까지?(고침 5)'),
        ('2 두 곳', 's2', 'B', '그림 B 그대로: 소리가 메인 스피커(앉은 사람들)와 무대 모니터(노래하는 사람)로 간다'),
        ('3 게인이 맨 앞', 's3', 'B → A', '믹서로 다가가: 맨 앞 게인이 작은 신호를 키우고, 그 뒤에서 두 갈래로 나뉜다'),
        ('4 페이더는 메인만', 's4', 'A', '모니터 길은 페이더 앞에서 갈라진다. 페이더를 올리면 메인 막대만'),
        ('5 게인은 둘 다', 's5', 'A', '게인은 갈라지기 전. 게인을 올리면 두 막대가 같이'),
        ('6 할 일 ①', 's6', 'A', '게인은 리허설 맨 처음, 한 사람씩 가장 크게'),
        ('7 할 일 ②', 's7', 'A', '모니터까지 끝낸 뒤 메인만 작으면 게인은 두고 페이더'),
        ('8 정리', 's8', 'A', '같은 그림 위에 번호 1 게인 · 2 페이더 · 3 AUX 샌드. 맨 앞부터 정해야 흔들리지 않는다'),
        ('9 끝 화면', 's9', '끝 화면', '계정 이름과 댓글을 청하는 한 줄')]
rows = '\n'.join(f'      <tr><td>{a}</td><td>{s}</td><td>{START[int(s[1:])-1]:.1f}~{START[int(s[1:])-1]+DUR[int(s[1:])-1]:.1f}초</td><td>{p}</td><td>{d}</td></tr>' for a, s, p, d in ROWS)

HEAD = f'''<header class="doc">
  <h1>21 Gain은 리허설 때만 건드려주세요 (리허설 뒤의 게인)</h1>
  <p>스토리보드 · 예상 길이 약 {TOTAL:.0f}초(1초에 5.3자로 읽히면 약 {sum(len(s.replace(" ", "")) / 5.3 + 0.6 for s in NARR) + 0.6:.0f}초) · 컷 {len(cuts)}개 · 기획서 <code>script.md</code> · 작성 2026-12-15, 고침 5 2026-12-16(s1 첫 3초를 그림 B로) · 시리즈 실전 음향(바탕 #262b31) · 생성기 <code>tools/gen.py</code></p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간</th><th>그림</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>
{rows}
    </tbody>
  </table>
  <p>그림 둘: <b>A 채널 길</b>(왼쪽 마이크 스탠드 → 「믹서 안」 칸의 맨 앞 게인 손잡이 → 갈림 점 → 위 갈래: 페이더 · 메인 막대 · 메인 스피커 / 아래 갈래: (s8에만 AUX 샌드) · 모니터 막대 · 무대 모니터. 막대의 굵은 점선 = 리허설에서 맞춰 둔 자리, 초록 = 맞음, 노랑 = 벗어남, 빨강 = 바뀌어서 문제) · <b>B 무대와 방송실</b>(무대 위 노래하는 사람과 마이크, 바닥 모니터, 양옆 메인 스피커, 앞에 앉은 사람들, 아래 방송실 믹서). A ↔ B는 방송실 믹서와 「믹서 안」 칸이 같은 자리에서 커지고 작아지며 이어진다. 노란 점선 상자 = 그 컷에서 카메라가 당겨 판을 채울 자리(배율). 판 밖에는 제목·질문·자막만 있다.</p>
  <ul class="key">
    <li><i style="background: repeating-linear-gradient(135deg, #1c2025 0 3px, #262b31 3px 6px)"></i>빗금: 데드존. 비운다</li>
    <li><i style="background: #262b31; border-right: 2px dashed #fff"></i>점선 오른쪽: 버튼 기둥. 글자를 두지 않는다</li>
    <li><i style="background: linear-gradient(#fff, #f3f4f2); border: 1px solid #cecece"></i>흰 판(위 밝고 아래 옅게 어둡다)</li>
    <li><i style="background: linear-gradient(160deg, #fff 45%, #e6e8eb); border: 2px solid #15171a; box-shadow: 2px 2px 0 rgba(0,0,0,.25)"></i>부품: 빛은 왼쪽 위, 그늘은 오른쪽 아래</li>
    <li><i style="background: #14c476"></i>초록 선·구슬: 흐르는 소리(말하는 동안만 구슬 하나)</li>
    <li><i style="border: 2px dashed #ffbe1a"></i>노란 점선: 카메라가 당길 자리</li>
    <li><i style="border: 2px solid #f0443c; border-radius: 50%"></i>둥근 호: 소리가 나는 물건(스피커·모니터·노래하는 사람)에만</li>
  </ul>
</header>'''

html = tpl.replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 21 리허설 뒤의 게인</title>')
html = html.replace('</style>\n</head>', '</style>\n' + EXTRA + '</head>')
html = re.sub(r'<header class="doc">.*?</header>', lambda m: HEAD, html, flags=re.S)
html = re.sub(r'<main>.*?</main>', lambda m: '<main>\n' + '\n'.join(section(c) for c in cuts) + '\n</main>', html, flags=re.S)
out = sys.argv[1] if len(sys.argv) > 1 else f'{ROOT}/video/episodes/21-rehearsal-gain/storyboard.html'
open(out, 'w').write(html)
for i, s in enumerate(NARR):
    print(f's{i+1} {START[i]:.1f}~{START[i]+DUR[i]:.1f} ({len(s.replace(" ", ""))}자)')
print(len(cuts), 'cuts', f'{TOTAL:.1f}s')
