import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *

def head(x, y, s=1.0):
    """옆에서 본 머리 실루엣(오른쪽을 본다). (x,y)=입 위치. 얼굴 생김새는 넣지 않는다."""
    return (f'<g transform="translate({x},{y}) scale({s})" filter="url(#g2-sh2)">'
      f'<path d="M2 -6 C4 -14 2 -22 6 -28 C2 -46 -10 -62 -34 -64 C-60 -66 -78 -46 -78 -22 C-78 0 -68 14 -62 24 L-60 46 L-24 46 L-22 30 C-12 30 -4 26 -2 18 C2 16 4 12 0 8 C4 6 4 2 2 -2 Z" fill="url(#g2-skin)" stroke="#c9917a" stroke-width="1"/>'
      f'<path d="M-34 -64 C-60 -66 -80 -46 -78 -18 C-70 -30 -56 -40 -40 -44 C-26 -46 -12 -44 2 -30 C-2 -48 -14 -62 -34 -64 Z" fill="#3a3e44"/>'
      f'</g>')

def mark(x, y, ok):
    c = "#1b8a4b" if ok else RED
    sym = f'<path d="M{x-6} {y} L{x-1.5} {y+5} L{x+7} {y-6}" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' if ok else \
          f'<path d="M{x-5} {y-5} L{x+5} {y+5} M{x+5} {y-5} L{x-5} {y+5}" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'
    return f'<circle cx="{x}" cy="{y}" r="12" fill="{c}" filter="url(#g2-sh2)"/>' + sym

def hand_grip(x, y, w=34):
    """마이크 몸통을 쥔 손(옆모습)."""
    return (f'<path d="M{x-w/2} {y-12} Q{x} {y-18} {x+w/2} {y-12} L{x+w/2+2} {y+14} Q{x} {y+22} {x-w/2-2} {y+14} Z" fill="url(#g2-skin)" stroke="#c9917a"/>'
      + "".join(f'<path d="M{x-w/2+6+k*8} {y-13} V{y+15}" stroke="#c9917a" stroke-width=".8"/>' for k in range(3)))

# ---------- P25 잡는 손과 방향 ----------
p=[]
scenes=[("몸통을 잡고, 머리가 입을 향하게",True,"grip"),("머리를 손으로 감싼다",False,"cup"),("옆구리에 대고 말한다",False,"side")]
for i,(lab,ok,kind) in enumerate(scenes):
    x=14+i*182
    p.append(gpanel(x,14,170,300))
    p.append(head(x+92,150,0.95))
    if kind=="grip":
        p.append(mic58(x+106,150,180,0.42)); p.append(hand_grip(x+146,152,24))
    elif kind=="cup":
        p.append(mic58(x+106,150,180,0.42))
        p.append(f'<path d="M{x+92} 134 C{x+106} 126 {x+122} 132 {x+122} 150 C{x+122} 168 {x+106} 174 {x+92} 166 Z" fill="url(#g2-skin)" stroke="#c9917a" filter="url(#g2-sh2)"/>')
        for k in range(3): p.append(f'<path d="M{x+98+k*7} 131 Q{x+102+k*7} 150 {x+98+k*7} 169" stroke="#c9917a" stroke-width=".8" fill="none"/>')
    else:
        p.append(mic58(x+108,176,-90,0.42)); p.append(hand_grip(x+108,212,24))
        p.append(f'<path d="M{x+102} 158 L{x+108} 166" stroke="{MUT}" stroke-dasharray="3 3"/>')
    p.append(mark(x+150,40,ok))
    lines=lab.split(", ") if "," in lab else [lab]
    for j,t in enumerate(lines): p.append(f'<text x="{x+85}" y="{262+j*18}" text-anchor="middle" class="l b" style="fill:{INK if ok else RED}">{t}</text>')
p.append(f'<text x="281" y="284" text-anchor="middle" class="c">뒤 구멍이 막혀</text><text x="281" y="300" text-anchor="middle" class="c">하울링이 쉽다</text><text x="463" y="284" text-anchor="middle" class="c">작고 탁해진다</text>')
s25=svg(560,330,"세 장면. 왼쪽: 손이 마이크 몸통을 잡고 머리가 입을 향한다, 초록 체크. 가운데: 손이 마이크 머리를 감싼다, 빨간 X, 뒤 구멍이 막혀 하울링이 쉽다. 오른쪽: 마이크를 세워 입 옆에 댄다, 빨간 X, 작고 탁해진다",p)

# ---------- P17 근접 효과 ----------
p=[]
dist=[("너무 가까이",4,"웅웅거린다",RED),("주먹 하나",40,"알맞다","#1b8a4b"),("너무 멀리",80,"작아진다",MUT)]
p.append(gpanel(10,10,540,130))
for i,(lab,gap,res,c) in enumerate(dist):
    x=24+i*176
    p.append(head(x+70,84,0.62))
    p.append(mic58(x+70+gap*0.5+18,84,180,0.36))
    if gap>10:
        p.append(f'<path d="M{x+72} 112 H{x+72+gap*0.5}" stroke="{c}" stroke-width="1.5"/><path d="M{x+72} 108 V116 M{x+72+gap*0.5} 108 V116" stroke="{c}" stroke-width="1.5"/>')
    p.append(f'<text x="{x+80}" y="132" text-anchor="middle" class="l b" style="fill:{c}">{lab} · {res}</text>')
# 그래프
GX,GY,GW,GH=60,170,470,130
p.append(gpanel(10,154,540,176))
p.append(f'<path d="M{GX} {GY} V{GY+GH} H{GX+GW}" stroke="{INK}" stroke-width="1.2" fill="none"/>')
def fx(f): return GX+GW*math.log10(f/20)/3
for f,t in [(50,"50"),(100,"100"),(1000,"1k"),(10000,"10k")]:
    p.append(f'<text x="{fx(f):.1f}" y="{GY+GH+16}" text-anchor="middle" class="c">{t}</text>')
p.append(f'<text x="{GX-8}" y="{GY+8}" text-anchor="end" class="c">크게</text><text x="{GX-8}" y="{GY+GH}" text-anchor="end" class="c">작게</text>')
for boost,off,c,w in [(46,0,RED,3),(14,0,"#1b8a4b",3),(0,38,MUT,2.2)]:
    pts=[]
    for k in range(0,101):
        f=20*10**(3*k/100); base=GY+66+off
        y=base-boost/(1+(f/150)**2)
        pts.append((fx(f),y))
    p.append('<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f'" stroke="{c}" stroke-width="{w}" fill="none"/>')
p.append(f'<rect x="{fx(20):.1f}" y="{GY+4}" width="{fx(200)-fx(20):.1f}" height="{GH-8}" fill="{RED}" opacity=".06"/>')
p.append(f'<text x="{fx(28):.1f}" y="{GY+14}" class="c" style="fill:{RED}">낮은 소리가 불어난다</text>')
s17=svg(560,340,"위: 사람과 마이크 간격 세 가지. 너무 가까이는 웅웅거리고, 주먹 하나 거리는 알맞고, 너무 멀면 작아진다. 아래: 주파수 그래프. 가까울수록 빨간 곡선처럼 낮은 쪽(200Hz 아래)이 크게 솟고, 주먹 하나 거리는 조금, 멀면 전체가 작다",p)

# ---------- P40 마이크와 스피커 방향 ----------
def top_mic(cx, cy, ang):
    a=math.radians(ang)
    pts=[]
    for d in range(0,361,6):
        t=math.radians(d); r=34*(0.5+0.5*math.cos(t))+3
        pts.append((cx+r*math.cos(t+a), cy+r*math.sin(t+a)))
    out='<path d="M'+" L".join(f"{u:.1f} {v:.1f}" for u,v in pts)+f' Z" fill="{ACT}" opacity=".1" stroke="{ACT}" stroke-opacity=".35"/>'
    return out+mic58(cx,cy,ang,0.3)
def top_spk(cx, cy, ang, lab, col=None):
    return (f'<g transform="translate({cx},{cy}) rotate({ang})" filter="url(#g2-sh2)"><rect x="-10" y="-18" width="20" height="36" rx="3" fill="url(#g2-cab)"/><rect x="8" y="-14" width="3" height="28" fill="#5f6a76"/></g>'
            f'<text x="{cx}" y="{cy+34}" text-anchor="middle" class="c">{lab}</text>')
p=[]
pairs=[("메인 스피커",
        [(top_mic(100,96,0),), (top_spk(46,96,0,"마이크 뒤 메인"),)], False,
        [(top_mic(100+0,96,0),), (top_spk(176,104,0,"앞쪽 메인"),)], True),
       ("무대 모니터",
        [(top_mic(100,96,0),), (top_spk(150,96,180,"앞에 모니터"),)], False,
        [(top_mic(100,96,0),), (top_spk(52,96,0,"널(뒤)에 모니터"),)], True),
       ("사람이 돌 때",
        [(top_mic(100,96,180),), (top_spk(52,96,0,"모니터"),)], False,
        [(top_mic(100,96,0),), (top_spk(52,96,0,"모니터"),)], True)]
for r,(title,bad,_,good,__) in enumerate(pairs):
    y0=r*110
    p.append(f'<text x="14" y="{y0+30}" class="l b">{title}</text>')
    if r==0: p.append(f'<text x="14" y="{y0+50}" class="c">회중석은 오른쪽</text>')
    for j,(items,ok) in enumerate([(bad,False),(good,True)]):
        x0=110+j*225
        p.append(gpanel(x0,y0+8,210,96,10))
        p.append(f'<g transform="translate({x0-10},{y0-38})">'+"".join(t[0] for t in items)+'</g>')
        p.append(mark(x0+190,y0+26,ok))
        if not ok: p.append(f'<g transform="translate({x0-10},{y0-38})">'+arrow(68 if r!=1 else 136,96,118 if r!=1 else 124,96,RED,2)+'</g>' if r==1 else "")
s40=svg(560,340,"위에서 본 세 쌍. 메인 스피커: 마이크 뒤에 있으면 X, 마이크보다 앞쪽(회중석 쪽)에 있으면 체크. 무대 모니터: 마이크 앞에 있으면 X, 마이크의 널인 뒤쪽에 있으면 체크. 사람이 돌 때: 마이크 머리가 모니터를 향하면 X, 입을 향하고 모니터가 뒤에 있으면 체크",p)

# ---------- P98 스피커가 덮는 각도 ----------
p=[]
p.append('<defs><clipPath id="g9clip"><rect x="10" y="10" width="540" height="320" rx="12"/></clipPath></defs>')
p.append(f'<rect x="10" y="10" width="540" height="320" rx="12" fill="url(#g2-floor)" stroke="#e5e8eb"/>')
p.append('<g clip-path="url(#g9clip)">')
p.append(f'<rect x="10" y="10" width="540" height="96" rx="12" fill="url(#g2-wood-h)" opacity=".35"/>')
p.append(f'<text x="24" y="32" class="c">무대</text><text x="24" y="318" class="c">회중석</text>')
for (sx,ang) in [(70,30),(490,150)]:
    a=math.radians(ang); L=320
    for side in (-1,1):
        pass
    a1=math.radians(ang-30); a2=math.radians(ang+30)
    p.append(f'<path d="M{sx} 108 L{sx+L*math.cos(a1):.1f} {108+L*math.sin(a1):.1f} A{L} {L} 0 0 1 {sx+L*math.cos(a2):.1f} {108+L*math.sin(a2):.1f} Z" fill="{ACT}" opacity=".09"/>')
    p.append(f'<path d="M{sx} 108 L{sx+L*math.cos(a1):.1f} {108+L*math.sin(a1):.1f} M{sx} 108 L{sx+L*math.cos(a2):.1f} {108+L*math.sin(a2):.1f}" stroke="{ACT}" stroke-dasharray="5 4" opacity=".6"/>')
    p.append(f'<g transform="translate({sx},108) rotate({ang})" filter="url(#g2-sh2)"><rect x="-12" y="-20" width="24" height="40" rx="3" fill="url(#g2-cab)"/><rect x="10" y="-16" width="3" height="32" fill="#5f6a76"/></g>')
p.append('</g>')
p.append(f'<text x="70" y="140" text-anchor="middle" class="c">메인 L</text><text x="490" y="140" text-anchor="middle" class="c">메인 R</text>')
for c in range(6):
    for rr in range(3):
        p.append(f'<rect x="{110+c*58}" y="{240+rr*22}" width="46" height="12" rx="3" fill="url(#g2-wood-h)" opacity=".7"/>')
# 선
p.append(f'<path d="M110 120 H450" stroke="{RED}" stroke-width="2" stroke-dasharray="7 5"/><text x="280" y="114" text-anchor="middle" class="c b" style="fill:{RED}">여기보다 앞으로 나가지 않는다</text>')
p.append(head(0,0,0) if False else "")
p.append(f'<g>{top_mic(230,70,90)}</g>'); p.append(mark(262,52,True)); p.append(f'<text x="230" y="98" text-anchor="middle" class="c" style="display:none"> </text>')
p.append(f'<g>{top_mic(330,190,90)}</g>'); p.append(mark(362,172,False))
p.append(f'<text x="330" y="222" text-anchor="middle" class="c" style="fill:{RED}">덮는 각도 안 → 하울링</text>')
p.append(f'<text x="180" y="60" text-anchor="end" class="c">각도 밖 · 무대 안</text>')
s98=svg(560,340,"위에서 내려다본 본당. 양쪽 메인 스피커가 회중석을 향해 파란 부채꼴 각도로 소리를 덮는다. 무대 쪽에 여기보다 앞으로 나가지 않는다는 빨간 점선. 선 뒤 무대 안의 마이크는 체크, 선을 넘어 부채꼴 안에 들어간 마이크는 X, 하울링",p)

body=('<div class="fg-row">'+
 cell(s25,"마이크는 몸통을 잡는다","잡는 법과 방향","머리(그릴)가 입을 향하게 몸통을 잡는다. 머리를 손으로 감싸면 뒤쪽 구멍이 막혀 지향성이 무너지고 하울링이 쉬워진다.")+
 cell(s17,"가까이 대면 저음이 커진다","근접 효과(proximity effect)","지향성 마이크에 입을 가까이 댈수록 낮은 소리가 불어난다. 주먹 하나 거리가 알맞고, 더 붙이면 HPF로 저음을 줄인다.")+
 '</div><div class="fg-row">'+
 cell(s40,"메인은 앞에, 모니터는 널에","마이크와 스피커 방향","메인은 마이크보다 회중석 쪽에 둔다. 모니터는 마이크가 가장 덜 받는 방향(널)에 둔다. 사람이 돌아 마이크 머리가 모니터를 향하면 바로 하울링이 난다.")+
 cell(s98,"스피커가 덮는 곳에 마이크를 넣지 않는다","덮는 각도(coverage) 안과 밖","메인 스피커는 회중석을 부채꼴로 덮는다. 인도자가 마이크를 들고 그 안으로 걸어 나가면 하울링이 난다. 리허설 때 '여기보다 앞으로 나가지 마세요' 선을 정한다.")+
 '</div>')
html=page("G09","그림 G09 · 마이크 잡기와 놓기","그림 G09 · 마이크 잡기와 놓기 · 레슨 1-4, 1-5","잡는 손과 놓는 자리가 하울링을 정한다","잡는 법, 근접 효과, 마이크와 스피커의 방향, 스피커가 덮는 각도를 보여 준다.",body,"근거 게시글: A11, A13, B6, B21. 사실은 레슨 1-4(마이크)와 1-5(스피커와 모니터) 원고를 따랐다. 위에서 본 그림의 파란 모양은 마이크가 잘 받는 방향이다.",1320)
save("Fig2-G09-MicPlace.dc.html", html)
