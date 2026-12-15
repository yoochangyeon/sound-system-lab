# 23편 스토리보드 생성기: python3 video/episodes/23-five-sunday-tips/tools/gen.py
# 틀(.claude/skills/video-storyboard/storyboard-template.html)의 <style>은 그대로 두고 그림용 <style>을 덧붙인다.
# 나레이션 NARR는 기획서 script.md 장면표와 같은 글이다. 고치면 두 곳을 같이 고친다.
import re, sys
ROOT = '/Users/yoochangyeon/repository/sound-system-lab'
tpl = open(f'{ROOT}/.claude/skills/video-storyboard/storyboard-template.html').read()

NARR = [
    '노래가 시작됐는데 마이크 소리가 안 나와요. 뮤트를 안 풀었다면, 그 버튼보다 먼저 만질 곳이 있어요. 마지막 일 번에서 보여 드릴게요.',
    '오 번, 방송실에서는 소리가 딱 좋은데 뒷자리는 잘 안 들린대요.',
    '자리마다 소리가 달라요. 리허설에서 다 같이 연주할 때 앞, 가운데, 뒤를 걸으며 듣고, 페이더로 채널마다 소리 크기를 다시 맞추세요.',
    '사 번, 오른쪽에 앉은 분들이 노래가 잘 안 들린대요.',
    '소리를 왼쪽과 오른쪽으로 나누는 팬이 왼쪽으로 가 있으면 오른쪽 스피커엔 목소리가 적게 가요. 목소리 마이크의 팬은 가운데에 두세요.',
    '삼 번, 인도자가 마이크를 들고 앞으로 나오면 자꾸 삐 소리가 난대요.',
    '메인 스피커 앞에 들어간 마이크가 스피커 소리를 다시 받아서 하울링이 나요. 리허설 때 넘지 않을 선을 인도자와 함께 정하세요.',
    '이 번, 어디선가 지지직 소리가 나는데 어느 채널인지 몰라요.',
    '예배 전에 솔로 방식이 피에프엘인지 확인해 두고, 헤드폰을 쓰고 한 채널만 골라 듣는 솔로 버튼을 하나씩 눌러 보세요. 찾고 나면 솔로를 모두 풀어 두세요.',
    '일 번, 노래가 시작됐는데 마이크 뮤트를 안 풀었어요.',
    '뮤트부터 풀면 노래가 한꺼번에 확 들어와요. 뮤트 버튼보다 먼저 페이더를 내리고, 뮤트를 푼 뒤 페이더를 천천히 올리세요.',
    '이번 주일엔 다섯 가지 중 하나만 골라 해 보세요. 더 보고 싶은 번호는 댓글로 남겨 주세요.',
]
CH = [len(s.replace(' ', '')) for s in NARR]
DUR = [c / 5.7 + 0.6 for c in CH]
DUR[-1] += 0.6  # 끝 화면에 계정 이름을 더 보인다
START = [sum(DUR[:i]) for i in range(len(DUR))]
TOTAL = sum(DUR)
TOTAL53 = sum(c / 5.3 + 0.6 for c in CH) + 0.6

EXTRA = """<style>
/* 23편 그림용 덧붙임. 바탕은 실전 음향 #262b31(스킬 video-thumbnail 시리즈 표).
   명암은 스킬 video-screen-rules 5절: 빛은 왼쪽 위 하나, 그늘은 오른쪽 아래 */
.frame { background: #262b31; }
.canvas .panel { background: linear-gradient(#ffffff, #f3f4f2); box-shadow: 0 3px 4px rgba(0, 0, 0, 0.45), 0 22px 40px rgba(0, 0, 0, 0.35); }
.canvas .zone { background: #eef0f2; border-radius: 26px; box-shadow: inset 0 6px 0 #ffffff; }
.canvas .zone.dim { background: #e3e5e8; }
.canvas .zone.lit { background: #e6f6ee; box-shadow: inset 0 0 0 6px #14c476; }
.canvas .zone.done { background: #e6f6ee; box-shadow: inset 0 0 0 6px #0a7548; }
.canvas .zone.next { box-shadow: inset 0 0 0 8px #ffbe1a; }
.canvas .zl { font-size: 30px; font-weight: 800; color: #555b64; white-space: nowrap; }
.canvas .cname { font-size: 38px; font-weight: 800; color: #15171a; white-space: nowrap; }
.canvas .lbl { display: flex; align-items: center; justify-content: center; text-align: center; font-size: 30px; font-weight: 800; line-height: 1.15; color: #15171a; }
.canvas .part { display: flex; align-items: center; justify-content: center; text-align: center; padding: 6px; border: 3px solid #15171a; border-radius: 22px; font-size: 30px; font-weight: 800; line-height: 1.15; color: #15171a;
  background: linear-gradient(160deg, #ffffff 0 45%, #e6e8eb 100%); box-shadow: inset -8px -8px 0 rgba(21, 23, 26, 0.08), 6px 8px 0 rgba(21, 23, 26, 0.16), 14px 18px 26px rgba(21, 23, 26, 0.14); }
.canvas .part.ink { background: linear-gradient(160deg, #3a3f46, #15171a); color: #fff; }
.canvas .cover { display: flex; align-items: center; justify-content: center; border: 3px solid #15171a; border-radius: 22px; font-size: 120px; font-weight: 900; color: #ffbe1a;
  background: linear-gradient(160deg, #4a4f57, #15171a); box-shadow: 8px 12px 0 rgba(21, 23, 26, 0.25), 18px 24px 30px rgba(21, 23, 26, 0.2); }
.canvas .glow { background: radial-gradient(ellipse at 50% 0, rgba(240, 68, 60, 0.85), rgba(240, 68, 60, 0) 70%); }
.canvas .seats { border-radius: 18px; background: radial-gradient(circle, #b9bec6 15px, transparent 16px) 0 0 / 60px 60px, #f6f7f8; }
.canvas .seats.lit { background: radial-gradient(circle, #14c476 15px, transparent 16px) 0 0 / 60px 60px, #e6f6ee; }
.canvas .seats.dim { background: radial-gradient(circle, #d5d8dd 15px, transparent 16px) 0 0 / 60px 60px, #eceef0; }
.canvas .person { border-radius: 50%; background: radial-gradient(circle at 34% 28%, #ffffff 0 12%, #ffbe1a 14% 60%, #c98f00 100%); border: 4px solid #15171a; box-shadow: 5px 8px 0 rgba(21, 23, 26, 0.25); }
.canvas .path { border-top: 6px dashed #15171a; opacity: 0.5; }
.canvas .vpath { border-left: 6px dashed #15171a; opacity: 0.5; }
.canvas .fan { background: rgba(255, 190, 26, 0.28); border: 4px solid rgba(201, 143, 0, 0.6); }
.canvas .line { border-top: 10px dashed #ffbe1a; filter: drop-shadow(0 0 0 #15171a); }
.canvas .meter { background: linear-gradient(90deg, #c9cdd3, #e4e6e9); border-radius: 8px; box-shadow: inset 4px 4px 0 rgba(21, 23, 26, 0.12); }
.canvas .fill { background: #14c476; border-radius: 6px; }
.canvas .fill.yel { background: #ffbe1a; }
.canvas .fill.red { background: #f0443c; }
.canvas .mark { border-left: 6px dashed #15171a; }
.canvas .sig { background: #14c476; border-radius: 6px; }
.canvas .sig.y { background: #ffbe1a; }
.canvas .sig.off { background: #cfd3d8; }
.canvas .knob { border-radius: 50%; border: 4px solid #15171a; background: radial-gradient(circle at 34% 28%, rgba(255,255,255,0.55) 0 9%, #4a4f57 11%, #23272c 55%, #101214 100%); box-shadow: 6px 9px 0 rgba(21, 23, 26, 0.22), 16px 20px 26px rgba(21, 23, 26, 0.18); }
.canvas .knob::after { content: ''; position: absolute; left: 50%; top: 8%; width: 8px; height: 36%; margin-left: -4px; background: #fff; border-radius: 4px; }
.canvas .strip { background: #e9ebee; border-radius: 22px; box-shadow: inset 0 6px 0 #ffffff, 6px 8px 0 rgba(21, 23, 26, 0.12); }
.canvas .btn { display: flex; align-items: center; justify-content: center; border: 3px solid #15171a; border-radius: 12px; font-size: 22px; font-weight: 800; color: #15171a; background: linear-gradient(#ffffff, #dfe2e6); box-shadow: 4px 6px 0 rgba(21, 23, 26, 0.22); }
.canvas .btn.on { background: linear-gradient(#ffe08a, #ffbe1a); }
.canvas .btn.red { background: linear-gradient(#ff8a84, #f0443c); color: #fff; }
.canvas .groove { background: linear-gradient(#9aa0a8, #cfd3d8); border-radius: 8px; }
.canvas .cap { background: linear-gradient(#5a5f66 0 30%, #15171a 30%); border: 3px solid #15171a; border-radius: 8px; box-shadow: 5px 8px 0 rgba(21, 23, 26, 0.22); }
.canvas .ghost { border: 4px dashed #8a8a8a; border-radius: 8px; }
.canvas .wavewall { background: repeating-linear-gradient(90deg, #f0443c 0 10px, transparent 10px 18px); }
.canvas .waveramp { background: repeating-linear-gradient(90deg, #14c476 0 10px, transparent 10px 18px); clip-path: polygon(0 100%, 100% 0, 100% 100%); }
.canvas .waveflat { border-top: 6px solid #9aa0a8; }
.canvas .ring { border: 8px solid #f0443c; border-radius: 50%; }
.canvas .burst { border: 6px solid #f0443c; border-radius: 50%; opacity: 0.8; }
.canvas .tag { display: flex; align-items: center; justify-content: center; padding: 4px 16px; background: #15171a; color: #fff; border-radius: 30px; font-size: 30px; font-weight: 700; white-space: nowrap; box-shadow: 5px 8px 0 rgba(21, 23, 26, 0.22); }
.canvas .tag.red { background: #f0443c; }
.canvas .tag.green { background: #0a7548; }
.canvas .tag.soft { background: #555b64; }
.canvas .num { display: flex; align-items: center; justify-content: center; background: #15171a; color: #ffbe1a; border-radius: 50%; font-size: 44px; font-weight: 800; box-shadow: 5px 8px 0 rgba(21, 23, 26, 0.25); }
.canvas .num.done { background: #0a7548; color: #fff; }
.canvas .badge { display: flex; align-items: center; gap: 14px; padding: 6px 22px 6px 8px; background: #15171a; color: #fff; border-radius: 40px; font-size: 34px; font-weight: 800; white-space: nowrap; box-shadow: 5px 8px 0 rgba(21, 23, 26, 0.25); }
.canvas .badge b { display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: 50%; background: #ffbe1a; color: #15171a; }
.canvas .bubble { display: flex; align-items: center; justify-content: center; padding: 10px 28px; background: #ffffff; color: #15171a; border: 4px solid #15171a; border-radius: 36px; font-size: 36px; font-weight: 800; white-space: nowrap; box-shadow: 6px 10px 0 rgba(21, 23, 26, 0.25); }
.canvas .bubble::after { content: ''; position: absolute; left: 60px; bottom: -26px; border: 14px solid transparent; border-top: 16px solid #15171a; }
.canvas .bubble.up::after { bottom: auto; top: -30px; border-top: 0; border-bottom: 16px solid #15171a; }
.canvas .hand { display: flex; align-items: center; justify-content: center; background: #ffe2c2; border: 3px solid #15171a; border-radius: 50%; font-size: 26px; font-weight: 700; color: #15171a; box-shadow: 6px 10px 0 rgba(21, 23, 26, 0.25); }
.canvas .cam { border: 6px dashed #ffbe1a; border-radius: 30px; }
.canvas .camt { display: flex; align-items: center; justify-content: center; background: #ffbe1a; color: #15171a; border-radius: 12px; font-size: 28px; font-weight: 800; }
.canvas .acct { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; font-size: 64px; font-weight: 800; line-height: 1.3; color: #fff; }
.canvas .acct small { font-size: 44px; font-weight: 600; color: rgba(255, 255, 255, 0.78); }
.canvas .pick { display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #ffbe1a; color: #15171a; font-size: 48px; font-weight: 900; }
</style>
"""

def E(cls, x, y, w, h, txt='', style=''):
    return f'<div class="{cls}" style="left: {x}px; top: {y}px; width: {w}px; height: {h}px{"; " + style if style else ""}">{txt}</div>'

def title(label, problem=False):
    return [f'<div class="t-label{" problem" if problem else ""}">{label}</div>',
            '<div class="t-q">예배에 당장 적용해볼 <mark>팁 5가지</mark></div>']

def sub(a, b):
    f = lambda s: re.sub(r'==(.+?)==', r'<mark>\1</mark>', s)
    return f'<div class="sub"><span>{f(a)}</span><span>{f(b)}</span></div>'

def tag(t, x, y, kind=''):
    return E('tag' + (' ' + kind if kind else ''), x, y, len(t) * 28 + 44, 56, t)

def bubble(t, x, y, up=False, big=False):
    return E('bubble' + (' up' if up else ''), x, y, len(t) * (45 if big else 34) + 70, 104 if big else 84, t, 'font-size: 52px' if big else '')

def badge(n, name):
    return E('badge', 70, 424, len(name) * 34 + 110, 68, f'<b>{n}</b>{name}')

def cam(x, y, w, h, z):
    return [E('cam', x, y, w, h), E('camt', x + w - 132, y + h - 56, 120, 44, f'{z}배')]

PANEL = E('panel', 40, 400, 1000, 880, '', 'padding: 0')

# ── 그림 G: 다섯 칸 격자(목차) ───────────────────────────────────
CELLS = {  # 번호: (x, y, w, h, 이름)
    5: (70, 430, 300, 330, '걷기'), 4: (390, 430, 300, 330, 'PAN'), 3: (710, 430, 300, 330, '선'),
    2: (70, 780, 380, 360, '솔로'), 1: (470, 780, 540, 360, '뮤트'),
}

def cell_art(n, x, y, w, h, done=False):  # 끝낸 칸은 SOLO·MUTE 불이 꺼져 있다
    if n == 5:
        return [E('seats', x + 30, y + 110, w - 60, 130), E('person', x + w // 2 - 22, y + 250, 44, 44)]
    if n == 4:
        return [E('part', x + 24, y + 110, 70, 80, 'L'), E('part', x + w - 94, y + 110, 70, 80, 'R'), E('knob', x + w // 2 - 45, y + 200, 90, 90)]
    if n == 3:
        return [E('zone', x + 24, y + 100, w - 48, 90), E('person', x + w // 2 - 24, y + 120, 48, 48), E('line', x + 40, y + 230, w - 80, 0)]
    if n == 2:
        return [E('part', x + 30, y + 110, 150, 150, '헤드폰'), E('btn' if done else 'btn on', x + 210, y + 130, 120, 60, 'SOLO'), E('btn', x + 210, y + 210, 120, 60, 'SOLO')]
    if n == 1:
        return [E('btn' if done else 'btn red', x + 60, y + 120, 170, 80, 'MUTE'), E('groove', x + 330, y + 100, 16, 220), E('cap', x + 310, y + 120, 56, 32)]

def grid(*, done=(), nxt=None, hide1=True, leak=False, lift=False, rank=False, peek=False):
    out = [PANEL]
    for n, (x, y, w, h, name) in CELLS.items():
        cls = 'zone' + (' done' if n in done else '') + (' next' if n == nxt else '')
        out.append(E(cls, x, y, w, h))
        out.append(E('num' + (' done' if n in done else ''), x + 16, y + 16, 68, 68, '✓' if n in done else str(n)))
        if n == 1 and hide1:
            out += cell_art(1, x, y, w, h)
            if peek:  # 덮개가 오른쪽으로 밀려 MUTE 단추만 드러난다
                out.append(E('cover', x + 260, y + 10, w - 270, h - 20, '?'))
            else:
                out.append(E('cover', x + 10, y + (0 if not lift else -26) + 10, w - 20, h - 20, '?'))
            if leak:  # 덮개 아래 틈으로 새는 빨간 MUTE 불
                out.append(E('glow', x + 30, y + h - (56 if lift else 30), w - 60, 60))
            out.append(E('num', x + 16, y + 16, 68, 68, '1'))
        else:
            out.append(E('cname', x + 100, y + 26, 200, 50, name))
            out += cell_art(n, x, y, w, h, n in done)
    if rank:
        out.append(tag('번호는 순위가 아니에요', 330, 1180, 'soft'))
    return out

# ── 그림 M: 위에서 본 예배당 ─────────────────────────────────────
ROWS_Y = {'앞': 690, '가운데': 830, '뒤': 970}

def church(*, left='', right='', walker=None, path=False, meters=None, booth_meter=None, pan=None, send=None,
           fan=False, leader=(510, 470), ring=False, line=False, fader_hand=False):
    out = [PANEL, E('zone', 150, 424, 780, 150), E('zl', 520, 432, 120, 40, '무대')]
    out.append(E('part', 70, 560, 120, 100, '메인 L'))
    out.append(E('part', 840, 560, 120, 100, '메인 R'))
    if send:  # 스피커로 가는 양(좌, 우) 0~1
        out += [E('meter', 70, 672, 120, 22), E('fill', 74, 676, int(112 * send[0]), 14)]
        out += [E('meter', 840, 672, 120, 22), E('fill' + (' yel' if send[1] < 0.5 else ''), 844, 676, int(112 * send[1]), 14)]
    if fan:
        out.append(E('fan', 100, 596, 880, 470, '', 'border-radius: 40px 40px 0 0'))
        out.append(E('zl', 640, 1010, 300, 40, '스피커가 덮는 곳'))
    for name, y in ROWS_Y.items():
        out.append(E('seats' + (' ' + left if left else ''), 110, y, 380, 110))
        out.append(E('seats' + (' ' + right if right else ''), 590, y, 360, 110))
        out.append(E('lbl', 490, y + 6, 100, 40, name))
        if meters:
            lv = meters[name]
            out += [E('meter', 500, y + 60, 80, 22), E('fill' + (' yel' if lv < 0.45 else ''), 504, y + 64, int(72 * lv), 14)]
    out.append(E('zone', 360, 1100, 340, 160))
    out.append(E('zl', 384, 1108, 120, 40, '방송실'))
    out.append(E('part ink', 400, 1160, 170, 80, '믹서'))
    if booth_meter is not None:
        out += [E('meter', 590, 1190, 90, 22), E('fill', 594, 1194, int(82 * booth_meter), 14)]
    if pan is not None:
        out.append(E('zone', 720, 1100, 280, 160))
        out.append(E('zl', 740, 1108, 220, 40, '목소리 PAN'))
        out.append(E('knob', 800, 1150, 100, 100, '', f'transform: rotate({pan}deg)'))
    if path:
        out.append(E('vpath', 540, 690, 0, 400))
    if walker:
        out.append(E('person', walker[0], walker[1], 56, 56))
    if leader:
        out.append(E('person', leader[0], leader[1], 60, 60))
    if ring:
        out.append(E('ring', leader[0] - 40, leader[1] - 40, 140, 140))
        out.append(E('burst', 190, 570, 50, 80))
    if line:
        out.append(E('line', 230, 590, 600, 0))
    if fader_hand:
        out.append(E('hand', 520, 1150, 64, 64, '손'))
    return out

# ── 그림 K: 방송실 믹서 ─────────────────────────────────────────
NAMES = ['보컬', '기타', '건반', '드럼']

def console(*, solo=None, found=None, zz=False, main=0.62, hand=None, pfl=True):
    out = [PANEL]
    for i, nm in enumerate(NAMES):
        x = 80 + i * 140
        out.append(E('strip', x, 510, 120, 680))
        out.append(E('lbl', x, 522, 120, 40, nm))
        out.append(E('btn' + (' on' if solo == i else ''), x + 14, 580, 92, 56, 'SOLO'))
        out.append(E('btn', x + 14, 656, 92, 56, 'MUTE'))
        out.append(E('groove', x + 52, 750, 16, 410))
        out.append(E('cap', x + 32, 860, 56, 32))
    if found is not None:
        out.append(E('ring', 80 + found * 140 - 14, 566, 148, 84, '', 'border-radius: 30px; border-color: #ffbe1a'))
    out.append(E('lbl', 660, 760, 100, 40, '메인'))
    out += [E('meter', 680, 810, 60, 380), E('fill', 686, 810 + int(374 * (1 - main)), 48, int(374 * main))]
    out.append(E('part', 800, 520, 150, 150, '헤드폰'))
    if solo is not None:
        x = 80 + solo * 140 + 106
        out.append(E('sig y', x, 604, 800 - x, 10))
    if zz:
        out.append(tag('지지직', 790, 690, 'red'))
    if pfl:
        out.append(tag('메인 소리는 그대로', 90, 1206))
    if hand:
        out.append(E('hand', hand[0], hand[1], 70, 70, '손'))
    return out

def strip1(*, mute=True, fcap=760, fghost=None, wave='flat', hand=None, pill=None):
    out = [PANEL, E('strip', 90, 510, 300, 740), E('lbl', 90, 524, 300, 40, '보컬 마이크')]
    out.append(E('btn' + (' red' if mute else ''), 140, 580, 200, 80, 'MUTE'))
    out.append(E('groove', 232, 700, 16, 520))
    if fghost is not None:
        out.append(E('ghost', 196, fghost - 18, 88, 36))
    out.append(E('cap', 200, fcap - 18, 80, 36))
    out.append(E('zone', 430, 510, 540, 740))
    out.append(E('zl', 454, 524, 300, 40, '나가는 소리'))
    if wave == 'flat':
        out.append(E('waveflat', 470, 1000, 470, 0))
    elif wave == 'wall':
        out.append(E('waveflat', 470, 1000, 150, 0))
        out.append(E('wavewall', 620, 620, 320, 580))
    elif wave == 'ramp':
        out.append(E('waveflat', 470, 1000, 150, 0))
        out.append(E('waveramp', 620, 620, 320, 580))
    if pill:
        out.append(tag(pill[0], 700, 520, pill[1]))
    if hand:
        out.append(E('hand', hand[0], hand[1], 70, 70, '손'))
    return out

cuts = []
def cut(no, si, pic, a, b, els, narr, move, camera, sound, src):
    cuts.append((no, si, pic, a, b, els, narr, move, camera, sound, src))

def R(si, fa, fb):  # 장면 길이의 비율로 컷 범위
    return round(DUR[si] * fa, 1), round(DUR[si] * fb, 1)

C = lambda p: f'<code>src/content/lessons/{p}.mdx</code>'
W31, W63, W43, W41, W13, W62 = C('w3/01-channel-strip'), C('w6/03-scenes-check'), C('w4/03-feedback'), C('w4/01-aux-bus'), C('w1/03-speakers-amps'), C('w6/02-rehearsal')
M137 = '예배음악매거진 137호 http://www.worshipmusic.co.kr/18913 (순서, 메인 세션이 원 기사로 확인)'
LBL0 = '실전 음향 · 5부터 1까지'

# s1 여는 말 — G. 0~3초는 기획서 「첫 3초」의 안 ② (0초에 현장 말 말풍선과 새는 빨간 불, 0.5초에 덮개가 튄다)
a, b = R(0, 0, 0.36)
cut(1, 0, 'G', a, b, title(LBL0) + grid(leak=True, lift=True) + [bubble('마이크가 안 나와요!', 386, 1160, up=True, big=True)] + cam(460, 770, 560, 380, 1.15) + [sub('노래가 시작됐는데', '마이크 소리가 ==안 나와요==')],
    '노래가 시작됐는데 마이크 소리가 안 나와요.',
    '<b>0.0</b>(썸네일, 말풍선 글자 52px): 제목, 다섯 칸 격자(5 걷기 · 4 PAN · 3 선 · 2 솔로 · 1 「?」 덮개). 덮개 아래 틈으로 빨간 MUTE 불이 이미 새어 나오고, 1번 칸 아래에 현장 말 말풍선 「마이크가 안 나와요!」가 이미 떠 있다. 다른 칸은 끝까지 멈춰 있다. <b>0.5~0.8</b>: 덮개가 위로 26px 튀었다 내려앉고 그 순간 틈의 빨간 불이 밝게 번쩍인다(딸깍). <b>1.0~1.6</b>: 카메라가 1번 칸과 말풍선으로 다가간다(1.15배). <b>2.0</b>: 덮개의 「?」가 한 번 기우뚱한다. <b>2.5~3.2</b>: 빨간 불이 천천히 한 번 숨 쉬듯 밝아졌다 어두워진다',
    '1번 칸 + 말풍선 1.15배(1.0초부터)',
    '톡(0.0, 제목 · 격자), 딸깍(0.5, 덮개가 튄다)', W31 + ' 「MUTE」(MUTE가 켜져 있으면 그 채널 소리가 나가지 않는다)')
a, b = R(0, 0.36, 0.7)
cut(2, 0, 'G', a, b, title(LBL0) + grid(leak=True, peek=True) + cam(460, 770, 560, 380, 1.15) + [sub('==뮤트==를 안 풀었다면', '그 버튼보다 먼저 만질 곳이 있어요')],
    '뮤트를 안 풀었다면, 그 버튼보다 먼저 만질 곳이 있어요.',
    '<b>0.0</b>: 말풍선이 사라진다. <b>0.2~0.7</b>: 덮개가 오른쪽으로 밀려 왼쪽의 빨간 MUTE 단추만 드러난다(「뮤트를」에 맞춤). 오른쪽의 페이더 자리는 「?」 덮개 아래 그대로 가려져 있다. <b>1.6</b>: 「?」가 노랗게 한 번 깜빡인다(「먼저 손댈 곳」)',
    '1번 칸 1.15배', '없음', W31 + ' 「MUTE」')
a, b = R(0, 0.7, 1.0)
cut(3, 0, 'G', a, b, title(LBL0) + grid(nxt=5, rank=True) + [sub('==1번==은', '마지막에 보여 드릴게요')],
    '마지막 일 번에서 보여 드릴게요.',
    '<b>0.0~0.6</b>: 덮개가 다시 칸 전체를 덮고 카메라가 1배로 물러난다. 빨간 불은 꺼진다. <b>0.8</b>: 5번 칸 테두리가 노랗게 켜진다(「5부터」는 라벨 줄과 이 테두리가 맡는다). <b>1.2</b>: 격자 아래 회색 딱지 「번호는 순위가 아니에요」가 올라와 장면 끝까지 남는다',
    '1배', '없음', '없음')

# s2 오 번 상황 — G → M
L5p, L5 = '5 · 객석 걷기', '5 · 객석 걷기'
a, b = R(1, 0, 0.5)
cut(4, 1, 'G → M', a, b, title(L5p, True) + church(leader=None, booth_meter=0.8) + [badge(5, '걷기'), bubble('방송실에선 좋은데 뒷자리는 안 들려요', 130, 870)] + [sub('5번, ==방송실==에서는', '소리가 딱 좋은데')],
    '오 번, 방송실에서는 소리가 딱 좋은데 (이어짐)',
    '<b>0.0~0.5</b>: 5번 칸이 그 자리에서 커져 판 전체가 예배당 지도(위에서 본 무대 · 메인 L/R · 객석 앞 · 가운데 · 뒤 · 방송실)가 된다. 칸 번호는 판 왼쪽 위 배지 「5 걷기」로 남는다. <b>0.6</b>: 뒷줄 객석 위에서 말풍선이 올라온다. 방송실 미터는 초록으로 차 있다',
    '1배', '휙(0.0, 격자 → 지도)', W13 + ' 「자리마다 다르게 들린다」')
a, b = R(1, 0.5, 1.0)
cut(5, 1, 'M', a, b, title(L5p, True) + church(leader=None, booth_meter=0.8, meters={'앞': 0.85, '가운데': 0.6, '뒤': 0.25}) + [badge(5, '걷기')] + cam(80, 940, 920, 330, 1.15) + [sub('==뒷자리==는', '잘 안 들린대요')],
    '뒷자리는 잘 안 들린대요.',
    '<b>0.0</b>: 말풍선이 사라진다. <b>0.2~1.0</b>: 줄마다 통로에 작은 미터가 차오른다(앞 많이 · 가운데 · 뒤 적게, 뒤는 노랑). 방송실 미터는 그대로 초록',
    '뒷줄 + 방송실 1.15배', '없음', W13)

# s3 오 번 할 일 — M
a, b = R(2, 0, 0.32)
cut(6, 2, 'M', a, b, title(L5) + church(leader=None, booth_meter=0.8, meters={'앞': 0.85, '가운데': 0.6, '뒤': 0.25}, walker=(512, 1110)) + [badge(5, '걷기')] + [sub('자리마다', '==소리==가 달라요')],
    '자리마다 소리가 달라요.',
    '<b>0.0~0.5</b>: 카메라가 1배로. <b>0.5</b>: 방송실에서 사람 점(노랑) 하나가 일어선다. 미터 셋은 멈춰 있다',
    '1배', '없음', W13 + ', ' + W62 + ' 「2단계」')
a, b = R(2, 0.32, 0.68)
cut(7, 2, 'M', a, b, title(L5) + church(leader=None, booth_meter=0.8, meters={'앞': 0.85, '가운데': 0.6, '뒤': 0.25}, walker=(512, 985), path=True) + [badge(5, '걷기'), tag('리허설 · 다 같이 연주할 때', 420, 530)] + [sub('리허설 때 앞, 가운데,', '뒤를 ==걸으며== 들어요')],
    '리허설에서 다 같이 연주할 때 앞, 가운데, 뒤를 걸으며 듣고 (이어짐)',
    '<b>0.0~2.6</b>: 사람 점이 통로를 따라 앞 → 가운데 → 뒤로 걷고, 지나는 줄의 미터만 한 번 깜빡인다(한 번에 한 줄). 지나간 길에 점선이 남는다. 무대에 딱지 「다 같이 연주할 때」',
    '통로 1.12배(사람 점을 따라 위 → 아래)', '없음', W62 + ' 「2단계: 다 같이, 회중석에서」')
a, b = R(2, 0.68, 1.0)
cut(8, 2, 'M', a, b, title(L5) + church(leader=None, booth_meter=0.9, meters={'앞': 0.95, '가운데': 0.75, '뒤': 0.5}, walker=(470, 1160), fader_hand=True) + [badge(5, '걷기')] + [tag('앞자리도 같이 커져요', 150, 672)] + [sub('==페이더==로 채널마다', '소리 크기를 다시 맞춰요')],
    '페이더로 채널마다 소리 크기를 다시 맞추세요.',
    '<b>0.0~0.6</b>: 사람 점이 방송실로 돌아온다. <b>0.8</b>: 믹서 위에 손이 놓이고 위로 조금 민다. <b>1.2~1.8</b>: 세 줄 미터가 같이 조금씩 오르고, 뒷줄 미터가 노랑에서 초록으로 넘는다(페이더는 모든 자리를 같이 바꾸므로 뒷줄만 오르게 그리지 않는다). 앞줄은 빨강까지 가지 않는다',
    '방송실 1.15배 → 1배(끝 0.6초)', '없음', W62 + ' 「2단계」(페이더로 채널 사이 균형)')

# s4 사 번 상황 — M(같은 지도, 좌우)
L4p, L4 = '4 · PAN 가운데', '4 · PAN 가운데'
a, b = R(3, 0, 0.5)
cut(9, 3, 'M', a, b, title(L4p, True) + church(leader=None, left='lit', right='dim') + [badge(4, 'PAN'), bubble('오른쪽은 노래가 잘 안 들려요', 380, 1010)] + [sub('4번, ==오른쪽==에', '앉은 분들이')],
    '사 번, 오른쪽에 앉은 분들이 (이어짐)',
    '<b>0.0~0.4</b>: 같은 지도에서 미터와 사람 점이 사라지고 배지가 「5 걷기」 → 「4 PAN」으로 넘어간다(지도는 그대로 이어 쓴다). <b>0.5</b>: 왼쪽 객석 점은 초록, 오른쪽 객석 점은 흐린 회색으로 바뀐다. <b>0.8</b>: 오른쪽 객석에서 말풍선',
    '1배', '없음(지도가 바뀌지 않는다)', W41 + ' 「예배에서는」')
a, b = R(3, 0.5, 1.0)
cut(10, 3, 'M', a, b, title(L4p, True) + church(leader=None, left='lit', right='dim') + [badge(4, 'PAN')] + cam(570, 670, 420, 430, 1.2) + [sub('노래가', '잘 ==안== 들린대요')],
    '노래가 잘 안 들린대요.',
    '<b>0.0</b>: 말풍선이 사라진다. <b>0.2~0.8</b>: 카메라가 오른쪽 객석으로. 흐린 점은 멈춰 있다',
    '오른쪽 객석 1.2배', '없음', W41)

# s5 사 번 할 일
a, b = R(4, 0, 0.36)
cut(11, 4, 'M', a, b, title(L4) + church(leader=None, left='lit', right='dim', pan=-60, send=(1.0, 0.3)) + [badge(4, 'PAN')] + cam(360, 1090, 650, 180, 1.2) + [sub('소리를 좌우로 나누는 ==팬==이', '왼쪽으로 가 있으면')],
    '소리를 왼쪽과 오른쪽으로 나누는 팬이 왼쪽으로 가 있으면 (이어짐)',
    '<b>0.0~0.6</b>: 카메라가 방송실로. <b>0.6</b>: 방송실 옆에 「목소리 PAN」 손잡이가 튀어나온다(왼쪽으로 돌아가 있다). <b>1.0</b>: 메인 L · R 아래 「보내는 양」 막대가 켜진다(L 가득, R 노랑으로 조금)',
    '방송실 1.2배', '없음', W31 + ' 「팬」')
a, b = R(4, 0.36, 0.7)
cut(12, 4, 'M', a, b, title(L4) + church(leader=None, left='lit', right='dim', pan=-60, send=(1.0, 0.3)) + [badge(4, 'PAN')] + cam(40, 540, 1000, 180, 1.15) + [sub('오른쪽 ==스피커==엔', '목소리가 적게 가요')],
    '오른쪽 스피커엔 목소리가 적게 가요.',
    '<b>0.0~0.6</b>: 카메라가 메인 L · R 줄로 올라간다. <b>0.8</b>: R 아래 막대만 한 번 깜빡인다',
    '메인 L · R 줄 1.15배', '없음', W31 + ' 「팬」(가운데면 양쪽에 똑같이)')
a, b = R(4, 0.7, 1.0)
cut(13, 4, 'M', a, b, title(L4) + church(leader=None, left='lit', right='lit', pan=0, send=(0.7, 0.7)) + [badge(4, 'PAN'), tag('가운데', 790, 1048, 'green')] + [sub('목소리 마이크의 팬은', '==가운데==에 두세요')],
    '목소리 마이크의 팬은 가운데에 두세요.',
    '<b>0.0~0.6</b>: 카메라가 1배로. <b>0.6~1.4</b>: PAN 손잡이가 가운데로 돈다. 그동안 L · R 막대가 같은 길이로 맞춰지고, 오른쪽 객석 점이 줄마다 초록으로 켜진다(앞 → 뒤 차례)',
    '1배', '없음', W41 + ' 「예배에서는」(모두가 들어야 하는 목소리는 가운데)')

# s6 삼 번 상황 — G → M(무대)
L3p, L3 = '3 · 인도자 선', '3 · 인도자 선'
a, b = R(5, 0, 0.3)
cut(14, 5, 'G', a, b, title(L3p, True) + grid(done=(5, 4), nxt=3) + [sub('3번, 인도자가', '==마이크==를 들고')],
    '삼 번, 인도자가 마이크를 들고 (이어짐)',
    '<b>0.0~0.3</b>: 지도가 5번 · 4번 칸 자리로 줄어들며 격자로 돌아온다. 5 · 4 칸이 초록 ✓. <b>0.4</b>: 3번 칸 테두리가 노랗게',
    '1배', '휙(0.0, 지도 → 격자 → 무대)', '없음')
a, b = R(5, 0.3, 1.0)
cut(15, 5, 'M', a, b, title(L3p, True) + church(leader=(510, 470)) + [badge(3, '선'), bubble('앞으로 나오면 자꾸 삐- 해요', 250, 690, up=True)] + cam(40, 410, 1000, 420, 1.22) + [sub('==앞==으로 나오면', '자꾸 삐- 소리가 난대요')],
    '앞으로 나오면 자꾸 삐 소리가 난대요.',
    '<b>0.0~0.5</b>: 3번 칸이 커지며 같은 지도의 무대 쪽으로 다가간 화면이 된다. 무대 가운데에 인도자(노란 점과 마이크). <b>0.8</b>: 무대 앞에서 말풍선',
    '무대 1.22배', '없음', W43 + ' 「스피커가 덮는 곳에 들어가지 않는다」')

# s7 삼 번 할 일
a, b = R(6, 0, 0.36)
cut(16, 6, 'M', a, b, title(L3) + church(fan=True, leader=(510, 640), ring=True) + [badge(3, '선')] + cam(40, 410, 1000, 480, 1.18) + [sub('메인 스피커 앞에 들어간 마이크가', '소리를 다시 받아 ==하울링==이 나요')],
    '메인 스피커 앞에 들어간 마이크가 스피커 소리를 다시 받아서 하울링이 나요.',
    '<b>0.0</b>: 말풍선이 사라진다. <b>0.2~0.8</b>: 메인 스피커가 덮는 곳(옅은 노랑 부채꼴 면)이 무대 앞에서 객석 쪽으로 깔린다. <b>1.0~2.0</b>: 인도자가 앞으로 걸어 그 면 안에 든다. <b>2.2</b>: 마이크 둘레에 빨간 고리, 메인 L 앞에 빨간 호(소리가 나는 곳)',
    '무대 앞 1.18배', '없음(삐 소리는 들려주지 않는다)', W43 + ' 「스피커가 덮는 곳에 들어가지 않는다」, Shure 「Audio Systems Guide for Meetings and Conferences」 14쪽')
a, b = R(6, 0.36, 0.7)
cut(17, 6, 'M', a, b, title(L3) + church(fan=True, leader=(510, 500), line=True) + [badge(3, '선'), tag('여기까지', 640, 616)] + cam(40, 410, 1000, 480, 1.18) + [sub('리허설 때', '넘지 않을 ==선==을')],
    '리허설 때 넘지 않을 선을 (이어짐)',
    '<b>0.0~0.6</b>: 인도자가 뒤로 물러나고 빨간 고리가 꺼진다. <b>0.8~1.6</b>: 덮는 곳 바로 앞 바닥에 노란 점선이 왼쪽에서 오른쪽으로 그어진다. 딱지 「여기까지」',
    '무대 앞 1.18배', '없음', W43 + ' 「방송실의 일」')
a, b = R(6, 0.7, 1.0)
cut(18, 6, 'M', a, b, title(L3) + church(fan=True, leader=(510, 500), line=True) + [badge(3, '선'), tag('인도자와 함께', 600, 470, 'green')] + [sub('선은 인도자와', '==함께== 정하세요')],
    '인도자와 함께 정하세요.',
    '<b>0.0~0.6</b>: 카메라 1배. <b>0.6</b>: 인도자 옆에 초록 딱지 「인도자와 함께」. 인도자는 선 뒤에 서 있고 고리는 없다',
    '1배', '없음', W43 + ' 「방송실의 일」')

# s8 이 번 상황 — G → K
L2p, L2 = '2 · 솔로로 찾기', '2 · 솔로로 찾기'
a, b = R(7, 0, 0.3)
cut(19, 7, 'G', a, b, title(L2p, True) + grid(done=(5, 4, 3), nxt=2) + [sub('2번, 어디선가', '==지지직== 소리가 나는데')],
    '이 번, 어디선가 지지직 소리가 나는데 (이어짐)',
    '<b>0.0~0.3</b>: 지도가 격자로 돌아온다. 5 · 4 · 3 초록 ✓. <b>0.4</b>: 2번 칸 테두리가 노랗게',
    '1배', '휙(0.0, 지도 → 격자 → 믹서)', '없음')
a, b = R(7, 0.3, 1.0)
cut(20, 7, 'K', a, b, title(L2p, True) + console(pfl=False) + [badge(2, '솔로'), bubble('어디서 지지직 나요', 260, 1100), tag('지지직', 640, 740, 'red')] + [sub('어느 채널인지', '==몰라요==')],
    '어느 채널인지 몰라요.',
    '<b>0.0~0.5</b>: 2번 칸이 커져 방송실 믹서(채널 넷: 보컬 · 기타 · 건반 · 드럼, 칸마다 SOLO · MUTE · 페이더)와 메인 미터 · 헤드폰이 된다. <b>0.6</b>: 메인 미터 위에 빨간 딱지 「지지직」. <b>0.9</b>: 말풍선',
    '1배', '없음', W63 + ' 「범인 채널 찾기」')

# s9 이 번 할 일
a, b = R(8, 0, 0.34)
cut(21, 8, 'K', a, b, title(L2) + console(solo=0, hand=(120, 550)) + [badge(2, '솔로')] + cam(40, 500, 1000, 300, 1.15) + [sub('헤드폰을 쓰고 한 채널만', '골라 듣는 ==솔로== 버튼을')],
    '헤드폰을 쓰고 한 채널만 골라 듣는 솔로 버튼을 (이어짐)',
    '<b>0.0</b>: 말풍선 · 지지직 딱지가 사라진다. <b>0.3</b>: 손가락이 보컬 SOLO를 누르면(딸깍) 단추가 노랗게 켜지고 노란 선이 헤드폰으로 간다. 헤드폰은 조용하다. <b>0.8</b>: 메인 미터 아래 딱지 「메인 소리는 그대로」(누르기 전 컷 20 끝~21 머리에 큰 노란 딱지 「먼저 확인: 솔로 방식이 PFL인지」, 「예배 전에 솔로 방식이 피에프엘인지 확인해 두고」에 맞춤). 메인 미터는 꼼짝하지 않는다',
    'SOLO 줄 + 헤드폰 1.15배', '딸깍(0.3, 첫 SOLO)', W63 + ' 「솔로: 나만 듣는 길」, 「PFL과 AFL」')
a, b = R(8, 0.34, 0.68)
cut(22, 8, 'K', a, b, title(L2) + console(solo=1, zz=True) + [badge(2, '솔로')] + cam(40, 500, 1000, 300, 1.15) + [sub('솔로 버튼을', '==하나씩== 눌러 보세요')],
    '하나씩 눌러 보세요.',
    '<b>0.0~0.8</b>: 보컬 SOLO가 꺼지고 기타 SOLO가 켜진다(노란 선이 기타 칸에서 헤드폰으로). <b>1.0</b>: 헤드폰 아래 빨간 딱지 「지지직」. 메인 미터는 그대로',
    'SOLO 줄 + 헤드폰 1.15배', '없음(딸깍은 첫 번째만)', W63 + ' 「범인 채널 찾기」(하나씩, 앞 솔로를 끄고)')
a, b = R(8, 0.68, 1.0)
cut(23, 8, 'K', a, b, title(L2) + console(found=1) + [badge(2, '솔로'), tag('기타 채널', 230, 1120, 'red')] + [sub('찾고 나면 솔로를', '==모두== 풀어 두세요')],
    '찾고 나면 솔로를 모두 풀어 두세요.',
    '<b>0.0~0.5</b>: 카메라 1배. <b>0.5</b>: 기타 칸에 노란 테두리와 딱지 「기타 채널」. <b>1.0</b>: 기타 SOLO 불이 꺼지고 노란 선이 사라진다(SOLO가 하나도 켜져 있지 않다)',
    '1배', '없음', W63 + ' 「범인 채널 찾기」(솔로를 모두 푼다), 주의 Key')

# s10 일 번 상황 — G(덮개 걷힘) → K1
L1p, L1 = '1 · 늦게 푼 뮤트', '1 · 늦게 푼 뮤트'
a, b = R(9, 0, 0.42)
cut(24, 9, 'G', a, b, title(L1p, True) + grid(done=(5, 4, 3, 2), hide1=False, nxt=1) + [sub('1번, 노래가', '==시작==됐는데')],
    '일 번, 노래가 (이어짐)',
    '<b>0.0~0.3</b>: 믹서가 격자로 돌아온다. 5~2 초록 ✓. <b>0.4~0.8</b>: 1번 칸의 덮개가 위로 걷혀 날아가고(휙) 칸 이름 「뮤트」와 빨간 MUTE 단추 · 페이더가 드러난다',
    '1배', '휙(0.4, 덮개가 걷힌다)', '없음')
a, b = R(9, 0.42, 1.0)
cut(25, 9, 'K1', a, b, title(L1p, True) + strip1() + [badge(1, '뮤트'), bubble('뮤트 좀 풀어주세요!', 450, 1120)] + [sub('마이크 ==뮤트==를', '안 풀었어요')],
    '시작됐는데 마이크 뮤트를 안 풀었어요.',
    '<b>0.0~0.5</b>: 1번 칸이 커져 보컬 마이크 채널 한 줄(빨간 MUTE 불, 위에 올라가 있는 페이더)과 오른쪽 「나가는 소리」 칸이 된다. 나가는 소리는 회색 평평한 선. <b>0.8</b>: 무대 쪽에서 말풍선 「뮤트 좀 풀어주세요!」(계정 이름과 같은 말)',
    '1배', '없음', W31 + ' 「MUTE」')

# s11 일 번 할 일
a, b = R(10, 0, 0.3)
cut(26, 10, 'K1', a, b, title(L1) + strip1(mute=False, wave='wall', pill=('뮤트부터 풀면', 'red')) + [badge(1, '뮤트')] + cam(420, 500, 560, 760, 1.15) + [sub('뮤트부터 풀면 노래가', '한꺼번에 ==확== 들어와요')],
    '뮤트부터 풀면 노래가 한꺼번에 확 들어와요.',
    '<b>0.0</b>: 말풍선이 사라진다. <b>0.3</b>: 흐린 손이 MUTE를 누른 것처럼 불이 꺼지고, 나가는 소리 칸에 빨간 파형이 벽처럼 한 번에 솟는다. 빨강 딱지 「뮤트부터 풀면」(소리 없음, 그림만)',
    '나가는 소리 칸 1.15배', '없음(문제 소리는 들려주지 않는다)', W31 + ' 「MUTE」(손잡이 값을 그대로 두고 소리만 끊는다 → 풀면 페이더 자리 크기로 바로 나간다)')
a, b = R(10, 0.3, 0.62)
cut(27, 10, 'K1', a, b, title(L1) + strip1(mute=False, fcap=1180, fghost=760, wave='flat', hand=(330, 590), pill=('노래 중일 땐 이렇게', 'green')) + [badge(1, '뮤트')] + cam(60, 500, 420, 760, 1.18) + [sub('뮤트보다 먼저 ==페이더==를', '내리고 뮤트를 풀어요')],
    '뮤트 버튼보다 먼저 페이더를 내리고, 뮤트를 푼 뒤 (이어짐)',
    '<b>0.0~0.4</b>: 되감기: MUTE 불이 다시 빨갛게, 파형이 걷힌다. 딱지가 초록 「노래 중일 땐 이렇게」로. <b>0.5~1.3</b>: 손이 페이더를 맨 아래까지 내린다(올라가 있던 자리는 회색 점선 그림자로 남는다). <b>1.6</b>: 손이 MUTE를 누르면 불이 꺼진다(딸깍). 나가는 소리는 아직 평평하다',
    '채널 줄 1.18배', '딸깍(1.6, MUTE 풂)', M137 + ' (페이더를 낮추고 뮤트를 푼 뒤 부드럽게 올린다)')
a, b = R(10, 0.62, 1.0)
cut(28, 10, 'K1', a, b, title(L1) + strip1(mute=False, fcap=760, wave='ramp', hand=(300, 740), pill=('노래 중일 땐 이렇게', 'green')) + [badge(1, '뮤트')] + [sub('페이더를', '==천천히== 올리세요')],
    '페이더를 천천히 올리세요.',
    '<b>0.0~0.4</b>: 카메라 1배. <b>0.4~2.3</b>: 손이 페이더를 회색 점선 자리까지 천천히 올린다. 그만큼 초록 파형이 비스듬히 차오른다(벽이 아니라 경사). <b>2.4</b>: 점선 자리에 닿으면 페이더 옆에 초록 ✓(딩). 그 뒤 손은 멈춰 있다',
    '1배', '딩(2.4, 제자리)', M137)

# s12 정리 + 댓글 — G → 끝 화면
a, b = R(11, 0, 0.45)
cut(29, 11, 'G', a, b, title('실전 음향 · 팁 5가지') + grid(done=(5, 4, 3, 2, 1), hide1=False) + [sub('이번 주일엔', '==하나==만 골라 해 보세요')],
    '이번 주일엔 다섯 가지 중 하나만 골라 해 보세요.',
    '<b>0.0~0.6</b>: 채널 줄이 1번 칸으로 줄어들며 격자로 돌아온다. <b>1.0</b>: 1번 칸의 MUTE 불이 꺼진 채 초록 ✓(딩, 앞 딩과 약 1.9초 띄운다). 다섯 칸 이름(걷기 · PAN · 선 · 솔로 · 뮤트)이 다 보인다. 정리 한 장',
    '1배', '딩(1.0, 다섯 칸 다 켜짐)', '없음')
a, b = R(11, 0.45, 1.0)
cut(30, 11, '끝 화면', a, b, [E('acct', 120, 700, 840, 300, '뮤트 좀 풀어주세요<small>unmute_please_</small>')] + [E('pick', 170 + i * 150, 1080, 110, 110, str(5 - i)) for i in range(5)] + [E('lbl', 150 + i * 150, 1200, 150, 44, CELLS[5 - i][4], 'color: #fff; font-size: 38px') for i in range(5)] + [sub('더 보고 싶은 ==번호==는', '댓글로 남겨 주세요')],
    '더 보고 싶은 번호는 댓글로 남겨 주세요.',
    '<b>0.0~0.3</b>: 제목과 판이 접혀 걷히고 가운데에 계정 이름. <b>0.4</b>: 그 아래 노란 번호 원 5 · 4 · 3 · 2 · 1이 한 줄로 놓이고 밑에 팁 이름(걷기 · PAN · 선 · 솔로 · 뮤트)이 붙는다(고를 거리). 「뮤」와 사이트 주소는 넣지 않는다',
    '없음(판이 없다)', '없음. 배경음악이 마지막 0.5초에 줄어든다', '없음')

def section(c):
    no, si, pic, a, b, els, narr, move, camera, sound, src = c
    body = '\n      '.join(els)
    return f'''  <section class="cut">
    <header><b>컷 {no}</b><span>s{si + 1} · {a:.1f}~{b:.1f}초 (전체 {START[si] + a:.1f}초~)</span></header>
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

ROWS = [('1 여는 말', 1, 'G', '0초에 현장 말 「마이크가 안 나와요!」와 가려진 1번 칸의 빨간 불, 0.5초에 덮개가 튄다. 「버튼보다 먼저 손댈 곳」을 걸어 두고 5부터'),
        ('2 오 번 · 상황', 2, 'G → M', '격자의 5번 칸이 예배당 지도로 커진다. 「방송실에선 좋은데 뒷자리는 안 들려요」'),
        ('3 오 번 · 할 일', 3, 'M', '줄마다 미터, 사람 점이 앞 · 가운데 · 뒤를 걷고 돌아와 페이더'),
        ('4 사 번 · 상황', 4, 'M', '같은 지도, 이번엔 좌우. 오른쪽 객석이 흐리다'),
        ('5 사 번 · 할 일', 5, 'M', 'PAN 손잡이가 왼쪽 → 가운데, L · R 보내는 양이 같아지고 오른쪽이 켜진다'),
        ('6 삼 번 · 상황', 6, 'G → M', '격자로 돌아와 3번 칸 → 무대로 다가간 지도'),
        ('7 삼 번 · 할 일', 7, 'M', '덮는 곳에 들면 빨간 고리 → 물러나 바닥에 노란 선'),
        ('8 이 번 · 상황', 8, 'G → K', '격자 → 방송실 믹서, 메인에 지지직'),
        ('9 이 번 · 할 일', 9, 'K', 'SOLO를 하나씩: 헤드폰 길만 켜지고 메인은 그대로(PFL), 찾으면 다 푼다'),
        ('10 일 번 · 상황', 10, 'G → K1', '덮개가 걷히고 보컬 채널 한 줄. 「뮤트 좀 풀어주세요!」'),
        ('11 일 번 · 할 일', 11, 'K1', '뮤트부터 풀면 벽 → 되감아 페이더 내림 · 뮤트 풂 · 천천히 올림 = 경사'),
        ('12 정리 · 댓글', 12, 'G → 끝', '다섯 칸이 다 켜진 격자 한 장, 끝 화면에 번호 다섯')]
rows = '\n'.join(f'      <tr><td>{a}</td><td>s{s}</td><td>{START[s-1]:.1f}~{START[s-1]+DUR[s-1]:.1f}초</td><td>{p}</td><td>{d}</td></tr>' for a, s, p, d in ROWS)

HEAD = f'''<header class="doc">
  <h1>23 예배에 당장 적용해볼 팁 5가지 (5부터 1까지, 마지막은 뮤트)</h1>
  <p>스토리보드 · 예상 길이 약 {TOTAL:.0f}초(1초에 5.3자로 읽히면 약 {TOTAL53:.0f}초) · 컷 {len(cuts)}개 · 기획서 <code>script.md</code> · 작성 2026-12-16 · 시리즈 실전 음향(바탕 #262b31) · 생성기 <code>tools/gen.py</code> · 고른 안: C</p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간</th><th>그림</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>
{rows}
    </tbody>
  </table>
  <p>그림 넷: <b>G 다섯 칸 격자</b>(목차. 칸마다 번호 · 두세 글자 이름 · 작은 그림, 1번은 「?」 덮개로 가림) · <b>M 위에서 본 예배당</b>(무대, 메인 L/R, 객석 앞 · 가운데 · 뒤, 방송실. 5 · 4 · 3번이 같은 지도) · <b>K 방송실 믹서</b>(채널 넷, 2번) / <b>K1 그 믹서의 보컬 채널 한 줄</b>(1번). 팁마다 격자의 그 칸이 제자리에서 커져 그림이 되고, 끝나면 그 칸 자리로 줄어들어 격자로 돌아온다(5 → 4는 같은 지도라 격자로 돌아가지 않는다). <b>격자 · 말풍선 · 번호 배지는 한 화면에 셋이 같이 나오지 않는다</b>: 격자 컷에는 격자만, 그림 컷 첫 2초 안팎에만 말풍선, 번호는 판 왼쪽 위 배지 하나. 노란 점선 상자 = 그 컷에서 카메라가 당겨 판을 채울 자리(배율).</p>
  <ul class="key">
    <li><i style="background: repeating-linear-gradient(135deg, #1c2025 0 3px, #262b31 3px 6px)"></i>빗금: 데드존. 비운다</li>
    <li><i style="background: #262b31; border-right: 2px dashed #fff"></i>점선 오른쪽: 버튼 기둥. 글자를 두지 않는다</li>
    <li><i style="background: linear-gradient(#fff, #f3f4f2); border: 1px solid #cecece"></i>흰 판</li>
    <li><i style="background: #ffbe1a; border-radius: 50%"></i>노란 점: 사람(인도자 · 걷는 봉사자)</li>
    <li><i style="border: 2px dashed #ffbe1a"></i>노란 점선: 카메라가 당길 자리</li>
    <li><i style="border: 2px solid #f0443c; border-radius: 50%"></i>빨간 고리 · 호: 하울링 고리, 소리가 나는 스피커</li>
  </ul>
</header>'''

html = tpl.replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 23 예배에 당장 적용해볼 팁 5가지</title>')
html = html.replace('</style>\n</head>', '</style>\n' + EXTRA + '</head>')
html = re.sub(r'<header class="doc">.*?</header>', lambda m: HEAD, html, flags=re.S)
html = re.sub(r'<main>.*?</main>', lambda m: '<main>\n' + '\n'.join(section(c) for c in cuts) + '\n</main>', html, flags=re.S)
out = sys.argv[1] if len(sys.argv) > 1 else f'{ROOT}/video/episodes/23-five-sunday-tips/storyboard.html'
open(out, 'w').write(html)
for i, s in enumerate(NARR):
    print(f's{i+1} {START[i]:.1f}~{START[i]+DUR[i]:.1f} ({CH[i]}자)')
print(len(cuts), 'cuts', f'{TOTAL:.1f}s / {TOTAL53:.1f}s', 'chars', sum(CH))
