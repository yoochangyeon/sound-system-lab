import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *
from retex import svg
ORG="#e8590c"

def poly(pts, color=INK, w=2.5, extra=""):
    return '<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f'" stroke="{color}" stroke-width="{w}" fill="none" {extra}/>'
def wave(x0, yc, w, amp, cyc=2, color=INK, sw=2.4, flip=1):
    return poly([(x0+t, yc-flip*amp*math.sin(2*math.pi*cyc*t/w)) for t in range(0,int(w)+1,2)], color, sw)
def base(x0, yc, w): return f'<path d="M{x0} {yc} H{x0+w}" stroke="{DEC}"/>'
def sym(x, y, t): return f'<text x="{x}" y="{y+8}" text-anchor="middle" class="b" style="font-size:24px">{t}</text>'

def mic(x, y, ang, scale=1.0):
    """옆에서 본 SM57 계열 마이크(그릴 앞, 몸통, XLR 뒤). ang: 그릴이 향하는 각도(도)."""
    s=scale
    return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">'
            f'<rect x="-104" y="-9" width="66" height="18" rx="3" fill="#2b2f33"/>'
            f'<rect x="-40" y="-11" width="10" height="22" fill="#4e5968"/>'
            f'<path d="M-30 -11 H-6 Q0 -11 0 -5 V5 Q0 11 -6 11 H-30 Z" fill="#8b95a1"/>'
            + "".join(f'<path d="M{-26+k*5} -10 V10" stroke="#5f6a76" stroke-width="1.2"/>' for k in range(5)) +
            '</g>')

# ---------- P13 위상 합성 ----------
p=[]; W=110
def eq(y, flip, title, res_amp, res_lab):
    p.append(f'<text x="20" y="{y-50}" class="l b">{title}</text>')
    p.append(base(20,y,W)); p.append(wave(20,y,W,26,2,ACT))
    p.append(sym(150,y,"+"))
    p.append(base(180,y,W)); p.append(wave(180,y,W,26,2,ORG if flip<0 else ACT,2.4,flip))
    p.append(sym(310,y,"="))
    p.append(base(340,y,190)); p.append(wave(340,y,190,res_amp,3.45,INK,3))
    p.append(f'<text x="435" y="{y+74}" text-anchor="middle" class="l b">{res_lab}</text>')
eq(100,1,"같은 때 오르내리면 (위상이 같다)",52,"두 배로 커진다")
eq(250,-1,"정반대로 오르내리면 (180° 차이)",0,"사라진다")
s13=svg(560,346,"위 줄: 같은 모양 파형 둘을 더하면 진폭이 두 배인 파형. 아래 줄: 파란 파형과 위아래가 뒤집힌 주황 파형을 더하면 평평한 선",p)

# ---------- P81 드럼 피 위아래 공기 ----------
p=[]
cx=280; top=120; bot=230; R=150
p.append(f'<rect x="{cx-R}" y="{top}" width="{2*R}" height="{bot-top}" fill="#d9dde2" stroke="#8b95a1" stroke-width="2"/>')
p.append(f'<text x="{cx}" y="{(top+bot)/2+5}" text-anchor="middle" class="c">드럼 통 단면</text>')
# 위 가죽: 아래로 눌림
p.append(f'<path d="M{cx-R} {top} Q{cx} {top+34} {cx+R} {top}" stroke="{INK}" stroke-width="4" fill="none"/>')
p.append(f'<path d="M{cx-R} {top} H{cx+R}" stroke="{INK}" stroke-width="1" stroke-dasharray="3 3"/>')
# 아래 가죽: 같은 순간 아래로
p.append(f'<path d="M{cx-R} {bot} Q{cx} {bot+26} {cx+R} {bot}" stroke="{INK}" stroke-width="3" fill="none"/>')
p.append(f'<path d="M{cx-R} {bot} H{cx+R}" stroke="{INK}" stroke-width="1" stroke-dasharray="3 3"/>')
# 스틱
p.append(f'<path d="M{cx+60} 30 L{cx+8} {top+14}" stroke="#d9b56b" stroke-width="7" stroke-linecap="round"/>')
p.append(f'<text x="{cx+70}" y="36" class="c">스틱이 친 순간</text>')
# 위쪽 공기: 가죽을 따라 아래로 빠짐 (마이크에서 멀어짐)
for dx in (-80,0,80):
    p.append(arrow(cx+dx, top-56, cx+dx, top-24, ORG, 2.2))
p.append(f'<text x="40" y="58" class="l b" style="fill:{ORG}">위: 공기가 마이크에서 빠져나간다</text>')
for dx in (-80,0,80):
    p.append(arrow(cx+dx, bot+30, cx+dx, bot+62, ACT, 2.2))
p.append(f'<text x="40" y="320" class="l b" style="fill:{ACT}">아래: 공기가 마이크 쪽으로 밀려난다</text>')
p.append(f'<text x="540" y="{top-4}" text-anchor="end" class="c">위 가죽</text><text x="540" y="{bot-6}" text-anchor="end" class="c">아래 가죽</text>')
s81=svg(560,336,"드럼 통 단면. 스틱이 위 가죽을 치는 순간 위 가죽과 아래 가죽이 함께 아래로 휜다. 위쪽 공기는 아래로 빠져 위 마이크에서 멀어지고, 아래쪽 공기는 아래로 밀려 아래 마이크 쪽으로 간다",p)

# ---------- P35 스네어와 위·아래 마이크 ----------
p=[]
cx,cy=250,170; R=130; H=56
# 스탠드
p.append(f'<path d="M{cx} {cy+H/2+24} L{cx-56} 296 M{cx} {cy+H/2+24} L{cx+56} 296 M{cx} {cy+H/2+10} V{cy+H/2+24}" stroke="#6b7684" stroke-width="4"/>')
# 통
p.append(f'<rect x="{cx-R}" y="{cy-H/2}" width="{2*R}" height="{H}" fill="#c9ced4" stroke="#6b7684" stroke-width="2"/>')
for k in range(5):
    lx=cx-R+26+k*52; p.append(f'<rect x="{lx-6}" y="{cy-14}" width="12" height="28" rx="4" fill="#8b95a1"/>')
p.append(f'<rect x="{cx-R-6}" y="{cy-H/2-8}" width="{2*R+12}" height="10" rx="3" fill="#adb5bd"/><rect x="{cx-R-6}" y="{cy+H/2-2}" width="{2*R+12}" height="10" rx="3" fill="#adb5bd"/>')
p.append(f'<rect x="{cx-R}" y="{cy-H/2-12}" width="{2*R}" height="4" fill="#f4f1ea"/>')
# 위 마이크: 위에서 아래로 비스듬히
p.append(mic(cx-R+60, cy-H/2-30, 35))
p.append(f'<path d="M{cx-R-70} {cy-H/2-110} L{cx-R+-20} {cy-H/2-80}" stroke="#4e5968" stroke-width="3"/>')
# 아래 마이크: 아래에서 위로
p.append(mic(cx-R+70, cy+H/2+34, -35))
p.append(badge(cx-R+100, cy-H/2-70, 1)); p.append(f'<text x="{cx-R+116}" y="{cy-H/2-65}" class="l b">위 마이크 · 때리는 소리</text>')
p.append(badge(40, 324, 2)); p.append(f'<text x="56" y="329" class="l b">아래 마이크 · 스네어 줄의 찰찰 소리</text>')
# 오른쪽 작은 파형
p.append(base(420,70,110)); p.append(wave(420,70,110,18,2,ORG,2.2,-1))
p.append(base(420,280,110)); p.append(wave(420,280,110,18,2,ACT,2.2,1))
p.append(f'<text x="475" y="110" text-anchor="middle" class="c">처음에 아래로</text><text x="475" y="320" text-anchor="middle" class="c">처음에 위로</text>')
s35=svg(560,340,"옆에서 본 스네어 드럼. 1 위 마이크가 위에서 비스듬히 위 가죽을 향하고, 2 아래 마이크가 아래에서 위로 아래 가죽을 향한다. 오른쪽 작은 파형은 위 마이크가 처음에 아래로, 아래 마이크가 처음에 위로 시작한다",p)

# ---------- P30 보강 극성 버튼 ----------
p=[]
# 채널 스트립 윗부분 확대
p.append(f'<rect x="20" y="20" width="150" height="300" rx="8" fill="#2b2f33"/>')
for i,(lab,on) in enumerate([("48V",False),("Ø",True),("HPF",False)]):
    yy=50+i*78
    fill = ACT if on else "#4e5968"
    p.append(f'<rect x="50" y="{yy}" width="90" height="44" rx="6" fill="{fill}" stroke="{"#9ec5ff" if on else "#5f6a76"}" stroke-width="2"/>')
    p.append(f'<text x="95" y="{yy+29}" text-anchor="middle" class="b" style="font-size:18px;fill:#ffffff">{lab}</text>')
p.append(f'<text x="95" y="300" text-anchor="middle" class="c" style="fill:#b0b8c1">채널 2 · 스네어 아래</text>')
p.append(badge(160,72,1));
# 결과 비교
p.append(f'<text x="210" y="46" class="l b">누르기 전</text>')
p.append(base(210,100,100)); p.append(wave(210,100,100,22,2,ORG,2,-1)); p.append(sym(330,100,"+")); p.append(base(350,100,100)); p.append(wave(350,100,100,22,2,ACT,2,1))
p.append(f'<text x="470" y="106" class="l" style="fill:{RED}">→ 얇아짐</text>')
p.append(f'<text x="210" y="190" class="l b">Ø를 누른 뒤 (채널 2만 뒤집힘)</text>')
p.append(base(210,244,100)); p.append(wave(210,244,100,22,2,ORG,2,-1)); p.append(sym(330,244,"+")); p.append(base(350,244,100)); p.append(wave(350,244,100,22,2,ACT,2,-1))
p.append(f'<text x="470" y="250" class="l" style="fill:{ACT}">→ 두꺼워짐</text>')
p.append(f'<text x="210" y="304" class="c">Ø(극성 반전, polarity invert): 위아래를 뒤집는다</text>')
s30=svg(560,330,"검은 채널 스트립 윗부분 확대에 48V, Ø, HPF 버튼. Ø 버튼이 파랗게 켜져 있다. 오른쪽 위: 누르기 전에는 서로 반대인 두 파형이 더해져 얇아진다. 아래: Ø를 누르면 채널 2 파형이 뒤집혀 두 파형이 같아지고 두꺼워진다",p)

body=('<div class="fg-row">'+
 cell(s13,"두 소리가 만나면 커지거나 지워진다","위상(phase) 합성","같은 소리 두 개가 같은 때 오르내리면 두 배가 되고, 정반대로 오르내리면 서로 지워진다. 마이크 두 개가 한 소리를 잡을 때 생기는 일이다.")+
 cell(s81,"한 번 쳐도 위와 아래는 반대로 움직인다","스네어 가죽과 공기","스틱이 위 가죽을 누르는 순간 위쪽 공기는 마이크에서 빠지고, 아래쪽 공기는 마이크 쪽으로 밀린다.")+
 '</div><div class="fg-row">'+
 cell(s35,"마주 보는 마이크 두 개","스네어 위·아래 마이크","찬양팀 드럼에서 스네어를 위아래로 잡으면 두 마이크는 서로 반대 모양의 파형을 받는다. 둘을 그대로 섞으면 소리가 얇아진다.")+
 cell(s30,"아래 마이크 채널의 Ø를 누른다","극성(polarity) 버튼","Ø는 한 채널의 위아래를 뒤집는다. 아래 마이크 채널에서 누르면 두 파형이 같은 쪽으로 움직여 두꺼운 소리가 된다. 정확한 이름은 극성 반전이다.")+
 '</div>')
html=page("G06","그림 G06 · 위상과 극성","그림 G06 · 위상과 극성 · 심화(채널)","마주 본 마이크는 서로를 지운다","파형이 더해지는 규칙, 스네어 위아래에서 생기는 일, Ø 버튼으로 바로잡는 법을 보여 준다.",body,"근거 게시글: A17, B9. 마이크는 대표적인 악기용 다이내믹 마이크 생김새를 따랐다. 파형은 모양 비교용이다.",1280)
save("Fig2-G06-Phase.dc.html", html)
