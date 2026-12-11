import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *

# ---------- P18 입출력 곡선 ----------
p=[]
p.append(gpanel(10,10,540,316))
GX,GY,GS=70,30,250   # -60..0 dB → GS px
def px(d): return GX+GS*(d+60)/60
def py(d): return GY+GS-GS*(d+60)/60
p.append(f'<rect x="{GX}" y="{GY}" width="{GS}" height="{GS}" fill="#0f1621" rx="6"/>')
for d in (-60,-45,-30,-15,0):
    p.append(f'<path d="M{px(d):.1f} {GY} V{GY+GS}" stroke="#223" /><path d="M{GX} {py(d):.1f} H{GX+GS}" stroke="#223"/>')
    p.append(f'<text x="{px(d):.1f}" y="{GY+GS+16}" text-anchor="middle" class="c">{d}</text><text x="{GX-8}" y="{py(d)+4:.1f}" text-anchor="end" class="c">{d}</text>')
p.append(f'<text x="{GX+GS/2}" y="{GY+GS+34}" text-anchor="middle" class="c">들어오는 크기(dB)</text>')
p.append(f'<text x="22" y="{GY+GS/2}" class="c" transform="rotate(-90 22 {GY+GS/2})" text-anchor="middle">나가는 크기(dB)</text>')
T=-30
p.append(f'<path d="M{px(T):.1f} {GY} V{GY+GS}" stroke="{RED}" stroke-dasharray="5 4" stroke-width="1.6"/>')
for r,c,w in [(1,"#5f6a76",1.6),(2,"#7fb2ff",2),(4,"#5aa0ff",3.2),(8,"#c3d9ff",2)]:
    out0=T+(0-T)/r
    p.append(f'<path d="M{px(-60)} {py(-60)} L{px(T):.1f} {py(T):.1f} L{px(0)} {py(out0):.1f}" stroke="{c}" stroke-width="{w}" fill="none"/>')
    p.append(f'<text x="{px(0)+6}" y="{py(out0)+4:.1f}" class="c b" style="fill:{ACT if r==4 else MUT}">{r}:1</text>')
p.append(f'<text x="{px(T)+6:.1f}" y="{GY+GS-10}" class="c b" style="fill:{RED}">스레숄드 −30</text>')
p.append(f'<text x="362" y="60" class="l b">꺾이는 곳 = 스레숄드</text><text x="362" y="78" class="c">이 아래는 그대로 나간다</text>')
p.append(f'<text x="362" y="112" class="l b">꺾인 기울기 = 레이시오</text><text x="362" y="130" class="c">클수록 위가 평평해진다</text><text x="362" y="148" class="c">= 더 세게 누른다, 답답해진다</text>')
p.append(f'<text x="362" y="190" class="c" style="fill:{ACT}">라이브 보컬 출발점 2:1~4:1</text>')
s18=svg(560,336,"어두운 그래프. 가로는 들어오는 크기, 세로는 나가는 크기, −60~0dB. −30dB 빨간 점선 스레숄드에서 선이 꺾인다. 꺾인 뒤 기울기가 1:1, 2:1, 4:1, 8:1로 갈수록 평평해진다. 라이브 보컬 출발점은 2:1~4:1",p)

# ---------- P18 보강 4칸이 1칸으로 ----------
p=[]
p.append(gpanel(10,10,540,316))
def column(x, title, base, over, col, lab):
    p.append(f'<text x="{x+40}" y="44" text-anchor="middle" class="l b">{title}</text>')
    for i in range(base):
        p.append(f'<rect x="{x}" y="{270-(i+1)*20}" width="80" height="17" rx="3" fill="url(#g2-bar)" opacity=".45"/>')
    for i in range(over):
        p.append(f'<rect x="{x}" y="{270-(base+i+1)*20}" width="80" height="17" rx="3" fill="{col}" filter="url(#g2-sh2)"/>')
        p.append(f'<text x="{x+40}" y="{270-(base+i+1)*20+13}" text-anchor="middle" class="c b w">1 dB</text>')
    p.append(f'<text x="{x+40}" y="292" text-anchor="middle" class="c">{lab}</text>')
column(70,"들어온 소리",6,4,"url(#g2-red)","스레숄드를 4 dB 넘었다")
column(390,"나간 소리",6,1,"url(#g2-red)","1 dB만 넘는다")
p.append(f'<path d="M40 150 H520" stroke="{RED}" stroke-dasharray="6 4" stroke-width="1.6"/><text x="280" y="144" text-anchor="middle" class="c b" style="fill:{RED}">스레숄드</text>')
p.append(arrow(170,110,370,110,ACT,2.6)); p.append(f'<text x="270" y="100" text-anchor="middle" class="l b" style="fill:{ACT}">레이시오 4:1</text>')
p.append(f'<text x="270" y="190" text-anchor="middle" class="c">스레숄드 아래 6칸은 손대지 않는다</text>')
p.append(f'<text x="270" y="316" text-anchor="middle" class="c">줄어든 3 dB가 GR(게인 리덕션)이다</text>')
s18b=svg(560,336,"막대 두 개. 들어온 소리는 스레숄드 아래 6칸 위로 빨간 칸 4개(4dB)가 넘친다. 레이시오 4:1을 거친 나간 소리는 빨간 칸 1개(1dB)만 넘는다. 아래 6칸은 그대로이고, 줄어든 3dB가 GR이다",p)

# ---------- P19 컴프 전후 파형과 GR 미터 ----------
p=[]
def burst(x0, y0, w, env_fn, comp=False, col=INK):
    pts=[]
    for k in range(0,w+1):
        e=env_fn(k/w)
        if comp and e>0.5: e=0.5+(e-0.5)/4
        pts.append((x0+k, y0-e*60*math.sin(2*math.pi*k/7)))
    return '<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f'" stroke="{col}" stroke-width="1.2" fill="none"/>'
env=lambda t: 0.35+0.6*math.exp(-((t-0.3)/0.06)**2)+0.45*math.exp(-((t-0.72)/0.05)**2)
for i,(y,title,comp,col) in enumerate([(10,"컴프 전",False,INK),(176,"컴프 후 + 메이크업",True,ACT)]):
    p.append(gpanel(10,y,430,150,12))
    p.append(f'<text x="28" y="{y+28}" class="l b">{title}</text>')
    cy=y+88
    p.append(f'<path d="M24 {cy-30} H424 M24 {cy+30} H424" stroke="{RED}" stroke-dasharray="4 3" opacity=".7"/>')
    if comp:
        p.append(f'<g transform="translate(0,{cy}) scale(1,1.25) translate(0,{-cy})">'+burst(30,cy,388,env,True,col)+'</g>')
    else:
        p.append(burst(30,cy,388,env,False,col))
p.append(f'<text x="420" y="{10+28}" text-anchor="end" class="c" style="fill:{RED}">큰 소리만 튄다</text>')
p.append(f'<text x="420" y="{176+28}" text-anchor="end" class="c" style="fill:{ACT}">고르게, 비슷한 크기로</text>')
# GR 미터
p.append(f'<rect x="458" y="20" width="84" height="296" rx="10" fill="url(#g2-panel)" filter="url(#g2-sh)"/>')
p.append(f'<text x="500" y="44" text-anchor="middle" class="c w b">GR</text>')
for k in range(12):
    on=k<5
    p.append(f'<rect x="484" y="{56+k*18}" width="32" height="14" rx="2" fill="#ffb020" opacity="{1 if on else .15}"/>')
    if k%2==1: p.append(f'<text x="478" y="{68+k*18}" text-anchor="end" class="c" style="fill:#c9ced4;font-size:10px">{-(k+1)}</text>')
p.append(f'<text x="500" y="292" text-anchor="middle" class="c w">−4~5 dB</text><text x="500" y="308" text-anchor="middle" class="c" style="fill:#c9ced4;font-size:11px">큰 소리에서</text>')
s19=svg(560,336,"왼쪽 위: 컴프 전 파형, 큰 소리 두 군데가 빨간 점선 위로 튄다. 왼쪽 아래: 컴프 후 메이크업으로 키운 파형은 고르고 비슷한 크기다. 오른쪽: 위에서 아래로 차는 노란 GR 미터가 −4~5 dB를 가리킨다",p)

# ---------- P20 어택·릴리스 ----------
p=[]
p.append(gpanel(10,10,540,316))
X0,X1=40,520
on0,on1=150,330   # 큰 소리 구간
def envin(x): return 0.95 if on0<=x<=on1 else 0.35
pts=[]
for x in range(X0,X1+1):
    e=envin(x); pts.append((x, 100-e*46*math.sin(2*math.pi*(x-X0)/6)))
p.append('<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f'" stroke="{INK}" stroke-width="1" fill="none"/>')
p.append(f'<text x="{X0}" y="40" class="l b">들어오는 소리</text>')
p.append(f'<path d="M{X0} 70 H{X1}" stroke="{RED}" stroke-dasharray="4 3" opacity=".7"/>')
# GR 곡선
GY0=200
p.append(f'<text x="{X0}" y="{GY0-10}" class="l b">누르는 양(GR)</text>')
gr=[]
A,R=24,110
for x in range(X0,X1+1):
    if x<on0: g=0
    elif x<=on1: g=1-math.exp(-(x-on0)/(A/3))
    else:
        g_end=1-math.exp(-(on1-on0)/(A/3)); g=g_end*math.exp(-(x-on1)/(R/3))
    gr.append((x, GY0+10+g*70))
p.append('<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in gr)+f' L{X1} {GY0+10} L{X0} {GY0+10} Z" fill="#ffb020" opacity=".25"/>')
p.append('<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in gr)+f'" stroke="#d48806" stroke-width="2.6" fill="none"/>')
p.append(f'<path d="M{X0} {GY0+10} H{X1}" stroke="#d1d6db"/>')
def bracket(x1,x2,y,lab,sub,c):
    p.append(f'<path d="M{x1} {y-8} V{y} H{x2} V{y-8}" stroke="{c}" stroke-width="2" fill="none"/>')
    p.append(f'<text x="{x1}" y="{y+18}" class="c b" style="fill:{c}">{lab} · {sub}</text>')
bracket(on0,on0+A,160,"어택","누르기 시작까지",ACT)
bracket(on1,on1+R,160,"릴리스","다 풀릴 때까지",ACT)
for x in (on0,on1): p.append(f'<path d="M{x} 30 V{GY0+86}" stroke="{MUT}" stroke-dasharray="2 4"/>')
p.append(f'<text x="280" y="300" text-anchor="middle" class="c">출발점: 짧은 어택(약 3ms), 릴리스 100ms 안팎에서 귀로 맞춘다</text>')
p.append(f'<text x="280" y="318" text-anchor="middle" class="c">릴리스가 너무 짧으면 울렁거리고, 너무 길면 다음 소절까지 눌린다</text>')
s20=svg(560,336,"위: 들어오는 소리, 가운데 구간만 크다. 아래: 누르는 양 GR 곡선. 큰 소리가 시작되면 어택 시간 동안 누르는 양이 올라가고, 큰 소리가 끝나면 릴리스 시간 동안 천천히 풀린다. 두 구간에 꺾쇠 표시. 출발점은 짧은 어택(약 3ms), 릴리스 100ms 안팎",p)

body=('<div class="fg-row">'+
 cell(s18,"선이 꺾이는 곳부터 누른다","스레숄드(threshold)와 레이시오(ratio)","스레숄드를 넘는 소리부터 누른다. 레이시오가 클수록 꺾인 위쪽이 평평해져 더 세게 누른다(레슨 2-5).")+
 cell(s18b,"4칸이 1칸이 된다","레이시오 4:1","4:1이면 스레숄드를 4dB 넘친 소리가 1dB만 넘친다. 스레숄드 아래는 손대지 않는다.")+
 '</div><div class="fg-row">'+
 cell(s19,"큰 소리만 눌러 고르게 한다","컴프 전후와 GR 미터","GR은 지금 몇 dB를 누르는지다. 큰 소리에서 4~5dB가 출발점이고, 누른 만큼 메이크업으로 다시 키운다.")+
 cell(s20,"언제 누르고 언제 풀지","어택(attack)과 릴리스(release)","어택이 길면 첫머리가 눌리지 않고 지나가 또렷하다. 릴리스는 큰 소리가 끝난 뒤 다 풀리기까지 걸리는 시간이다.")+
 '</div>')
html=page("G17","그림 G17 · 컴프레서","그림 G17 · 컴프레서 · 레슨 2-5","큰 소리만 눌러 고르게 만든다","입출력 곡선, 4칸이 1칸이 되는 레이시오, 컴프 전후와 GR, 어택과 릴리스를 보여 준다.",body,"근거 게시글: A22. 용어 표기와 수치(−30dB, 2:1~4:1, GR 4~5dB, 어택 약 3ms, 릴리스 100ms)는 레슨 2-5 원고를 따랐다.",1280)
save("Fig2-G17-Comp.dc.html", html)
