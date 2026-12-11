import sys, os, math, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *

def wv(x0, y0, w, amp, per=36, clip=None, noise=0, seed=1, col=INK, sw=2):
    random.seed(seed); pts=[]
    for k in range(0, w+1, 1):
        v=amp*math.sin(2*math.pi*k/per)
        if clip is not None: v=max(-clip,min(clip,v))
        v+=random.uniform(-noise,noise)
        pts.append((x0+k, y0-v))
    return '<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f'" stroke="{col}" stroke-width="{sw}" fill="none" stroke-linejoin="round"/>'

# ---------- P82a 게인이 작으면 잡음도 커진다 ----------
p=[]
def row(y, title, gain_amp, fader_mult, ok):
    p.append(gpanel(10,y,540,150,12))
    p.append(f'<text x="28" y="{y+28}" class="l b" style="fill:{INK if ok else RED}">{title}</text>')
    # 게인 뒤
    p.append(f'<rect x="28" y="{y+42}" width="200" height="92" rx="8" fill="#fff" stroke="#e5e8eb"/>')
    p.append(f'<text x="38" y="{y+58}" class="c">게인 뒤</text>')
    p.append(wv(40,y+94,176,gain_amp,noise=2.5,seed=3,col=INK,sw=1.6))
    p.append(arrow(240,y+88,304,y+88,MUT if ok else RED,3 if not ok else 1.6))
    p.append(f'<text x="272" y="{y+74}" text-anchor="middle" class="c">페이더</text><text x="272" y="{y+110}" text-anchor="middle" class="c" style="fill:{INK if ok else RED}">{"크게 올림" if not ok else "보통"}</text>')
    p.append(f'<rect x="316" y="{y+42}" width="220" height="92" rx="8" fill="#fff" stroke="#e5e8eb"/>')
    p.append(f'<text x="326" y="{y+58}" class="c">나가는 소리</text>')
    p.append(wv(330,y+94,190,min(34,gain_amp*fader_mult),noise=2.5*fader_mult,seed=3,col=ACT if ok else RED,sw=1.8))
    p.append(f'<text x="526" y="{y+28}" text-anchor="end" class="c" style="fill:{INK if ok else RED}">{"잡음은 그대로 작다" if ok else "잡음도 같이 커진다 · 쉬익"}</text>')
row(10,"게인이 작다",8,4.0,False)
row(176,"게인을 알맞게",30,1.0,True)
s82a=svg(560,336,"위: 게인이 작으면 소리가 작고 잡음이 상대적으로 크다. 페이더를 크게 올리면 소리와 함께 잡음도 커져 쉬익 소리가 난다. 아래: 게인을 알맞게 잡으면 페이더는 보통이고 잡음은 작게 남는다",p)

# ---------- P82b 잘린 파형은 못 되돌린다 ----------
p=[]
p.append(gpanel(10,10,540,316))
cols=[(24,"1 게인을 너무 올렸다",44,26,RED),(200,"2 0 dBFS에서 잘렸다",44,26,RED),(376,"3 페이더를 내려도",20,12,RED)]
for i,(x,t,amp,clp,c) in enumerate(cols):
    p.append(f'<text x="{x+80}" y="42" text-anchor="middle" class="l b">{t}</text>')
    p.append(f'<rect x="{x}" y="60" width="160" height="150" rx="8" fill="#fff" stroke="#e5e8eb"/>')
    if i==0:
        p.append(f'<path d="M{x} 109 H{x+160} M{x} 161 H{x+160}" stroke="{RED}" stroke-dasharray="4 3"/>')
        p.append(f'<text x="{x}" y="226" class="c" style="fill:{RED}">빨간 점선 = 천장 0 dBFS</text>')
        p.append(wv(x+8,135,144,amp,per=48,col=INK,sw=2))
    elif i==1:
        p.append(f'<path d="M{x} 109 H{x+160} M{x} 161 H{x+160}" stroke="{RED}" stroke-dasharray="4 3"/>')
        p.append(wv(x+8,135,144,amp,per=48,clip=clp,col=RED,sw=2.4))
        p.append(f'<text x="{x+80}" y="200" text-anchor="middle" class="c" style="fill:{RED}">꼭대기가 평평하다 · 지직</text>')
    else:
        p.append(wv(x+8,135,144,amp,per=48,clip=clp,col=RED,sw=2.4))
        p.append(f'<text x="{x+80}" y="200" text-anchor="middle" class="c" style="fill:{RED}">작아졌을 뿐 여전히 평평</text>')
    if i<2: p.append(arrow(x+164,135,x+196,135,MUT,1.6))
# 페이더 그림
p.append(f'<rect x="420" y="222" width="72" height="92" rx="6" fill="url(#g2-panel)" filter="url(#g2-sh)"/>')
p.append(fader(456,232,72,0.25,30)); p.append(arrow(476,246,476,286,ACT,1.8))
p.append(f'<text x="30" y="250" class="l b">한 번 잘린 소리는 뒤에서 되살아나지 않는다</text>')
p.append(f'<text x="30" y="272" class="c">찢어진 채로 작아질 뿐이다. 고칠 곳은 페이더가 아니라 게인이다</text>')
p.append(f'<text x="30" y="294" class="c">예배 때 가장 큰 소리로 맞춘다</text>')
s82b=svg(560,336,"세 칸. 1 게인을 너무 올려 파형이 빨간 점선 천장 0 dBFS를 넘는다. 2 천장에서 꼭대기가 평평하게 잘려 지직 소리가 난다. 3 페이더를 내리면 작아졌을 뿐 꼭대기는 여전히 평평하다. 한 번 잘린 소리는 되살아나지 않는다",p)

# ---------- P22 입력 미터 목표선 ----------
p=[]
p.append(gpanel(10,10,540,316))
MX,MY,MH=150,36,270
p.append(f'<rect x="{MX-26}" y="{MY-14}" width="52" height="{MH+28}" rx="8" fill="url(#g2-panel)" filter="url(#g2-sh)"/>')
def ydb(d): return MY+MH*(-d)/48  # 0 ~ -48
n=24
for k in range(n):
    d0=-48+48*k/n; y=ydb(d0)-MH/n+2
    col = "#ff4d4f" if d0>=-6 else ("#ffc53d" if d0>=-14 else "#52c41a")
    lit = d0 < -10
    p.append(f'<rect x="{MX-14}" y="{y:.1f}" width="28" height="{MH/n-3:.1f}" rx="2" fill="{col}" opacity="{1 if lit else .18}"/>')
    if lit: p.append(f'<rect x="{MX-14}" y="{y:.1f}" width="28" height="2" rx="1" fill="#fff" opacity=".45"/>')
for d in (0,-6,-12,-18,-24,-36,-48):
    p.append(f'<text x="{MX-34}" y="{ydb(d)+4:.1f}" text-anchor="end" class="c">{d}</text>')
# 목표 띠
p.append(f'<rect x="{MX+30}" y="{ydb(-12):.1f}" width="10" height="{ydb(-24)-ydb(-12):.1f}" rx="3" fill="{ACT}"/>')
p.append(f'<path d="M{MX-20} {ydb(-18):.1f} H{MX+40}" stroke="{ACT}" stroke-width="2"/>')
p.append(f'<text x="{MX+50}" y="{ydb(-18)+5:.1f}" class="l b" style="fill:{ACT}">평소 소리는 −18 근처</text>')
p.append(f'<text x="{MX+50}" y="{ydb(-6)+5:.1f}" class="l b" style="fill:#d48806">가장 큰 순간도 빨간 칸 아래</text>')
p.append(f'<text x="{MX+50}" y="{ydb(0)+5:.1f}" class="l b" style="fill:{RED}">0 dBFS · 천장, 넘으면 잘린다</text>')
p.append(f'<path d="M{MX+44} {ydb(-6):.1f} L{MX+20} {ydb(-7):.1f}" stroke="#d48806"/>')
p.append(f'<text x="{MX+50}" y="{ydb(-12)+20:.1f}" class="c">↕ 천장까지의 여유 = 헤드룸</text>')
p.append(f'<text x="{MX+50}" y="{ydb(-36)+5:.1f}" class="c">너무 낮으면 페이더를 올릴 때 잡음도 커진다</text>')
s22=svg(560,336,"입력 미터 그림. 아래 초록, 위로 노랑, 맨 위 빨강 칸. 눈금 0, −6, −12, −18, −24, −36, −48. 평소 소리는 −18 근처 파란 목표선, 가장 큰 순간도 빨간 칸 아래, 0 dBFS는 천장으로 넘으면 잘린다. 천장까지 여유가 헤드룸",p)

# ---------- P21 디지털 샘플링 ----------
p=[]
def samp(x, y, w, h, nsteps, nlev, title, sub):
    p.append(gpanel(x,y,262,150,10))
    p.append(f'<text x="{x+14}" y="{y+24}" class="l b">{title}</text><text x="{x+14}" y="{y+42}" class="c">{sub}</text>')
    bx,by,bw,bh=x+14,y+56,234,80
    p.append(f'<path d="M{bx} {by+bh/2} H{bx+bw}" stroke="#e5e8eb"/>')
    cur=[]
    for t in range(0,bw+1,2): cur.append((bx+t, by+bh/2-34*math.sin(2*math.pi*t/bw)))
    p.append('<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in cur)+f'" stroke="{DEC}" stroke-width="1.6" fill="none"/>')
    st=[]; dx=bw/nsteps
    for i in range(nsteps):
        v=math.sin(2*math.pi*(i*dx)/bw); q=round(v*(nlev/2))/(nlev/2)
        yy=by+bh/2-34*q
        st.append(f"{'M' if i==0 else 'L'}{bx+i*dx:.1f} {yy:.1f} L{bx+(i+1)*dx:.1f} {yy:.1f}")
        p.append(f'<circle cx="{bx+i*dx:.1f}" cy="{yy:.1f}" r="2.2" fill="{ACT}"/>')
    p.append(f'<path d="{" ".join(st)}" stroke="{ACT}" stroke-width="2" fill="none"/>')
samp(10,10,0,0,8,4,"듬성듬성 · 거칠게","적게 재고, 칸도 굵다")
samp(288,10,0,0,32,16,"촘촘하게 · 곱게","자주 재고, 칸도 잘다")
p.append(gpanel(10,176,540,150,10))
for i,(t,s,c) in enumerate([("샘플레이트","1초에 몇 번 재나 → 가로 간격","예: 48,000번(48kHz)"),("비트 깊이","한 번에 몇 칸으로 재나 → 세로 칸","예: 24비트"),("비트레이트","1초에 보내는 숫자의 양","예: 48,000 × 24 × 2채널 ≈ 2,304kbps")]):
    yy=206+i*38
    p.append(badge3(36,yy-5,i+1)); p.append(f'<text x="56" y="{yy}" class="l b">{t}</text><text x="160" y="{yy}" class="c">{s}</text><text x="160" y="{yy+16}" class="c" style="fill:{ACT}">{c}</text>')
s21=svg(560,336,"위 두 칸: 같은 파형을 디지털로 잴 때, 왼쪽은 듬성듬성 재고 칸도 굵어 계단이 거칠다. 오른쪽은 촘촘하게 재고 칸도 잘아 원래 곡선에 가깝다. 아래 설명: 샘플레이트는 1초에 몇 번 재나, 비트 깊이는 몇 칸으로 재나, 비트레이트는 1초에 보내는 숫자의 양",p)

body=('<div class="fg-row">'+
 cell(s82a,"게인이 작으면 잡음이 따라 커진다","게인 먼저, 페이더는 나중에","작게 받은 소리를 페이더로 키우면 잡음도 같이 커진다. 처음 장면에서 건반이 '쉬익' 하던 이유다(레슨 2-1).")+
 cell(s82b,"잘린 소리는 돌아오지 않는다","클리핑(clipping)","0 dBFS를 넘어 잘린 꼭대기는 페이더를 내려도 되살아나지 않는다. 찢어진 채로 작아질 뿐이다(레슨 1-2).")+
 '</div><div class="fg-row">'+
 cell(s22,"미터는 목표선을 보고 맞춘다","입력 미터와 헤드룸(headroom)","평소 소리는 −18 dBFS 근처, 가장 큰 순간에도 빨간 칸에 닿지 않게 둔다. 권장치는 출처마다 다르다.")+
 cell(s21,"디지털은 소리를 잘게 재서 숫자로 바꾼다","샘플레이트·비트 깊이·비트레이트","자주 잴수록(샘플레이트), 잘게 잴수록(비트 깊이) 원래 소리에 가깝다. 둘을 곱한 숫자의 양이 비트레이트다.")+
 '</div>')
html=page("G13","그림 G13 · 게인과 디지털","그림 G13 · 게인과 디지털 · 레슨 1-2, 2-1, 심화","크기는 맨 앞에서 정한다","게인과 잡음, 클리핑, 미터 목표선, 디지털로 재는 방법을 보여 준다.",body,"근거 게시글: A19, B15. −18 dBFS와 클리핑은 레슨 1-2, 2-1 원고를 따랐다. 샘플링 계단은 원리를 보이려고 칸을 크게 그렸다.",1280)
save("Fig2-G13-Gain.dc.html", html)
