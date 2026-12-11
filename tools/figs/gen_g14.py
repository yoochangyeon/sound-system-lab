import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *

def lx(f, x0, x1): return x0+(x1-x0)*math.log10(f/20)/3
def axis(p, x0, x1, y, ticks=(20,50,100,200,500,1000,2000,5000,10000,20000)):
    p.append(f'<path d="M{x0} {y} H{x1}" stroke="{INK}" stroke-width="1.4"/>')
    for f in ticks:
        t = "20k" if f==20000 else ("10k" if f==10000 else (f"{f//1000}k" if f>=1000 else str(f)))
        p.append(f'<path d="M{lx(f,x0,x1):.1f} {y-3} V{y+3}" stroke="{INK}"/><text x="{lx(f,x0,x1):.1f}" y="{y+17}" text-anchor="middle" class="c">{t}</text>')

# ---------- P84 높이 축 위 소리 층 ----------
p=[]; X0,X1=30,530
p.append(gpanel(10,10,540,316))
axis(p,X0,X1,276)
def band(a,b,y,h,fill,lab,sub,tc):
    p.append(f'<rect x="{lx(a,X0,X1):.1f}" y="{y}" width="{lx(b,X0,X1)-lx(a,X0,X1):.1f}" height="{h}" rx="8" fill="{fill}" filter="url(#g2-sh2)"/>')
    p.append(f'<text x="{(lx(a,X0,X1)+lx(b,X0,X1))/2:.1f}" y="{y+h/2-2}" text-anchor="middle" class="l b" style="fill:{tc}">{lab}</text><text x="{(lx(a,X0,X1)+lx(b,X0,X1))/2:.1f}" y="{y+h/2+14}" text-anchor="middle" class="c" style="fill:{tc}">{sub}</text>')
band(20,100,196,64,"url(#g2-panel)","잡음 층","에어컨·발소리·쿵","#ffffff")
band(90,8000,104,76,"url(#g2-bar)","목소리 층","기본음은 남성 90~155Hz, 여성 165~255Hz","#ffffff")
hx=lx(120,X0,X1)
p.append(f'<path d="M{hx:.1f} 40 V262" stroke="{RED}" stroke-width="2.4" stroke-dasharray="7 5"/>')
p.append(f'<rect x="{X0}" y="40" width="{hx-X0:.1f}" height="236" fill="{RED}" opacity=".06"/>')
p.append(f'<text x="{hx+8:.1f}" y="58" class="l b" style="fill:{RED}">자르는 선 · HPF 100~150Hz</text>')
p.append(f'<text x="{hx+8:.1f}" y="76" class="c">이 아래는 거의 잡음만 산다</text>')
s84=svg(560,336,"주파수 축 위에 층 둘. 20~100Hz에 어두운 잡음 층(에어컨, 발소리, 쿵). 90Hz~8kHz에 파란 목소리 층, 기본음은 남성 90~155Hz, 여성 165~255Hz. 120Hz 근처에 빨간 점선 자르는 선(HPF 100~150Hz), 그 아래는 거의 잡음만 있다",p)

# ---------- P85 낮은 잡음을 내는 것들 ----------
p=[]
def tile(x,y,title,sub):
    p.append(gpanel(x,y,262,150,10))
    p.append(f'<text x="{x+131}" y="{y+120}" text-anchor="middle" class="l b">{title}</text><text x="{x+131}" y="{y+138}" text-anchor="middle" class="c">{sub}</text>')
tile(10,10,"에어컨·송풍기","웅~ 하는 바람과 모터 소리")
p.append(f'<rect x="60" y="34" width="162" height="50" rx="10" fill="url(#g2-white)" filter="url(#g2-sh2)"/>')
p.append(f'<rect x="72" y="70" width="138" height="8" rx="3" fill="#b2b6bc"/>')
for k in range(5): p.append(f'<path d="M{86+k*24} 82 q6 10 0 18" stroke="{ACT}" stroke-width="1.6" fill="none" opacity=".6"/>')
p.append(f'<circle cx="206" cy="46" r="3" fill="#52c41a"/>')
tile(288,10,"무대 발소리","스탠드를 타고 마이크로 전해진다")
p.append(f'<rect x="300" y="88" width="238" height="12" fill="url(#g2-wood-h)"/>')
p.append(f'<path d="M370 88 L382 60 L394 88 M382 60 V30" stroke="url(#g2-metald-h)" stroke-width="3" fill="none"/>')
p.append(mic58(440,30,0,0.32) if False else pencil_mic(420,30,0,0.33))
p.append(f'<path d="M462 86 c0 -14 10 -22 26 -22 c12 0 20 6 20 14 v8 Z" fill="url(#g2-plastic)" filter="url(#g2-sh2)"/>')
for k in range(3): p.append(f'<path d="M{440-k*8} {80-k*2} q-6 -8 0 -16" stroke="{RED}" stroke-width="1.4" fill="none"/>')
p.append(f'<text x="452" y="56" class="c b" style="fill:{RED}">쿵</text>')
tile(10,176,"손으로 만지는 소리","마이크를 쥐거나 옮길 때 덜컥")
p.append(mic58(170,226,180,0.55))
p.append(f'<path d="M204 214 Q222 206 240 214 L242 240 Q222 248 202 240 Z" fill="url(#g2-skin)" stroke="#c9917a"/>')
p.append(f'<text x="110" y="214" text-anchor="end" class="c b" style="fill:{RED}">덜컥</text>')
tile(288,176,"입김 \"퍽\"","ㅍ·ㅂ 소리의 바람이 그릴에 닿는다")
p.append(f'<path d="M330 210 c10 -10 24 -10 30 0 c-6 12 -20 14 -30 0 Z" fill="url(#g2-skin)" stroke="#c9917a"/>')
for k in range(3): p.append(f'<path d="M{370+k*14} {204+k*0} q8 6 0 12" stroke="{MUT}" stroke-width="1.6" fill="none"/>')
p.append(mic58(450,212,180,0.5))
s85=svg(560,336,"네 칸. 에어컨·송풍기는 웅 하는 바람과 모터 소리. 무대 발소리는 바닥을 굴러 스탠드를 타고 마이크로 쿵 전해진다. 손으로 마이크를 쥐거나 옮길 때 덜컥. 입김 퍽은 ㅍ·ㅂ 소리의 바람이 그릴에 닿는다",p)

# ---------- P86 로우컷 예외 ----------
p=[]; X0,X1=30,530
p.append(gpanel(10,10,540,316))
axis(p,X0,X1,258,(20,50,100,200,500,1000,5000,20000))
hx=lx(120,X0,X1)
p.append(f'<path d="M{hx:.1f} 30 V262" stroke="{RED}" stroke-width="2" stroke-dasharray="7 5"/><text x="{hx+6:.1f}" y="44" class="c" style="fill:{RED}">말소리 HPF 자리</text>')
rows=[("말소리",100,8000,"url(#g2-bar)",True),("킥 드럼",45,5000,"url(#g2-red)",False),("베이스 기타",41,3000,"url(#g2-wood-h)",False)]
for i,(n,a,b,fill,ok) in enumerate(rows):
    y=72+i*62
    p.append(f'<rect x="{lx(a,X0,X1):.1f}" y="{y}" width="{lx(b,X0,X1)-lx(a,X0,X1):.1f}" height="34" rx="8" fill="{fill}" filter="url(#g2-sh2)"/>')
    p.append(f'<text x="{lx(b,X0,X1)+10:.1f}" y="{y+22}" class="l b">{n}</text>')
    if not ok:
        p.append(f'<rect x="{lx(a,X0,X1):.1f}" y="{y}" width="{hx-lx(a,X0,X1):.1f}" height="34" rx="8" fill="none" stroke="{RED}" stroke-width="2"/>')
p.append(f'<text x="{lx(44,X0,X1):.1f}" y="66" class="c" style="fill:{RED}">↓ 여기를 자르면</text>')
p.append(f'<text x="280" y="310" text-anchor="middle" class="c">킥과 베이스는 주인공 소리가 100Hz 아래에 있다. 말소리처럼 자르면 힘이 빠진다</text>')
s86=svg(560,336,"주파수 축 위 막대 셋. 말소리는 100Hz부터. 킥 드럼은 약 45Hz부터, 베이스 기타는 약 41Hz부터 시작한다. 120Hz 말소리 HPF 선 왼쪽의 킥과 베이스 부분이 빨간 테두리로 표시되어, 여기를 자르면 힘이 빠진다",p)

# ---------- P15 보강: EQ 곡선 + 바로 아래 노브 줄 ----------
p=[]; X0,X1=40,520
p.append(f'<rect x="20" y="16" width="520" height="170" rx="10" fill="#0f1621" filter="url(#g2-sh)"/>')
for f in (100,1000,10000):
    p.append(f'<path d="M{lx(f,X0,X1):.1f} 26 V176" stroke="#2a3342"/>')
    p.append(f'<text x="{lx(f,X0,X1):.1f}" y="180" text-anchor="middle" class="c" style="fill:#8b95a1;font-size:10px">{"1k" if f==1000 else ("10k" if f==10000 else f)}</text>')
p.append(f'<path d="M30 96 H530" stroke="#2a3342"/>')
pts=[]
def gdb(f):
    return (-10*math.log10(1+(120/f)**4) - 6*math.exp(-((math.log10(f)-math.log10(320))/0.16)**2)
            + 3*math.exp(-((math.log10(f)-math.log10(3000))/0.22)**2) + 2/(1+(8000/f)**2))
for k in range(0,241):
    f=20*10**(3*k/240); pts.append((lx(f,X0,X1), 96-4*gdb(f)))
p.append('<path d="M'+" L".join(f"{a:.1f} {max(28,min(174,b)):.1f}" for a,b in pts)+f'" stroke="#5aa0ff" stroke-width="3" fill="none"/>')
p.append('<path d="M'+" L".join(f"{a:.1f} {max(28,min(174,b)):.1f}" for a,b in pts)+f' L{X1} 176 L{X0} 176 Z" fill="#5aa0ff" opacity=".12"/>')
kn=[(120,"HPF","120Hz",RED),(80,"LOW","0",MUT),(320,"MID 1","−6dB","#2fb36b"),(3000,"MID 2","+3dB","#2fb36b"),(10000,"HIGH","+2dB","#e9a23b")]
p.append(f'<rect x="20" y="196" width="520" height="130" rx="10" fill="url(#g2-panel)" filter="url(#g2-sh)"/>')
for f,n,v,c in kn:
    x=lx(f,X0,X1)
    if n=="LOW": x=lx(40,X0,X1)
    p.append(f'<path d="M{x:.1f} 176 V214" stroke="{c}" stroke-dasharray="3 3"/>')
    p.append(f'<circle cx="{x:.1f}" cy="{max(28,min(174,96-4*gdb(f))):.1f}" r="5" fill="{c}"/>' if n!="LOW" else "")
    p.append(knob(x,246,16,{"HPF":-60,"LOW":0,"MID 1":-50,"MID 2":25,"HIGH":15}[n]))
    p.append(f'<circle cx="{x:.1f}" cy="246" r="20" fill="none" stroke="{c}" stroke-width="1.8"/>')
    p.append(f'<text x="{x:.1f}" y="284" text-anchor="middle" class="c w b" style="font-size:11px">{n}</text><text x="{x:.1f}" y="302" text-anchor="middle" class="c" style="fill:#c9ced4;font-size:11px">{v}</text>')
s15=svg(560,336,"위: 어두운 화면의 EQ 곡선. 120Hz 아래는 HPF로 꺾여 내려가고, 320Hz 근처가 파이고, 3kHz가 살짝 솟고, 높은 쪽이 조금 오른다. 아래: 곡선의 각 자리 바로 밑에 HPF, LOW, MID 1, MID 2, HIGH 노브가 같은 색 점선으로 이어져 있다",p)

body=('<div class="fg-row">'+
 cell(s84,"목소리 밑에는 잡음이 깔려 있다","소리의 층과 자르는 선","말소리는 100Hz 언저리에서 시작한다. 그 아래에는 쓸모없는 낮은 잡음이 많아 HPF로 자른다(레슨 2-3).")+
 cell(s85,"낮은 잡음은 이런 데서 온다","낮은 잡음의 출처","에어컨, 무대 발소리, 마이크 만지는 소리, 입김은 대부분 낮은 소리다. 말하는 마이크에 HPF를 켜는 이유다.")+
 '</div><div class="fg-row">'+
 cell(s86,"킥과 베이스는 자르면 안 된다","로우컷 예외","말하는 마이크와 같은 자리에서 자르면 킥과 베이스의 주인공 소리가 사라진다. 악기마다 따로 정한다.")+
 cell(s15,"곡선 밑에 노브가 있다","EQ 곡선과 노브 짝","화면의 곡선 한 자리마다 노브 하나가 짝이다. 곡선이 파인 곳 아래 노브를 보면 무엇을 얼마나 깎았는지 안다.")+
 '</div>')
html=page("G14","그림 G14 · 로우컷과 EQ","그림 G14 · 로우컷과 EQ · 레슨 2-2, 2-3","목소리 밑의 잡음부터 걷어 낸다","소리의 층과 HPF 자리, 낮은 잡음의 출처, 자르면 안 되는 악기, EQ 곡선과 노브 짝을 보여 준다.",body,"근거 게시글: A3, A20, A21. HPF 범위와 남녀 기본음은 레슨 2-3 원고와 주파수 지도를 따랐다. 킥·베이스 시작 높이(약 45Hz, 41Hz)는 대략이다.",1280)
save("Fig2-G14-LowCut.dc.html", html)
