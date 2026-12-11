import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from figlib import *
# --- room top view ---
p=[]
L,R,T,B=40,520,40,350
p.append(f'<rect x="{L}" y="{T}" width="{R-L}" height="{B-T}" fill="none" stroke="{INK}" stroke-width="5"/>')
p.append(f'<text x="{(L+R)/2}" y="28" text-anchor="middle" class="c">앞 (강단)</text><text x="{(L+R)/2}" y="372" text-anchor="middle" class="c">뒷벽</text>')
S=(280,78); Lp=(350,272)
def hit(img, wall):
    (x1,y1),(x2,y2)=img,Lp
    if wall[0]=='x':
        t=(wall[1]-x1)/(x2-x1); return (wall[1], y1+t*(y2-y1))
    t=(wall[1]-y1)/(y2-y1); return (x1+t*(x2-x1), wall[1])
refl=[((2*L-S[0],S[1]),('x',L)),((2*R-S[0],S[1]),('x',R)),((S[0],2*B-S[1]),('y',B))]
# faint multi-bounce (reverb)
random.seed(3)
pts=[S]; x,y=S; dx,dy=-0.62,0.78
for i in range(9):
    # travel to wall
    ts=[]
    if dx<0: ts.append(((L+3-x)/dx,'x'))
    if dx>0: ts.append(((R-3-x)/dx,'x'))
    if dy<0: ts.append(((T+3-y)/dy,'y'))
    if dy>0: ts.append(((B-3-y)/dy,'y'))
    t,wl=min(ts); x+=dx*t; y+=dy*t; pts.append((x,y))
    if wl=='x': dx=-dx
    else: dy=-dy
p.append('<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f'" stroke="{DEC}" stroke-width="1.4" fill="none"/>')
for img,wall in refl:
    h=hit(img,wall)
    p.append(f'<path d="M{S[0]} {S[1]} L{h[0]:.1f} {h[1]:.1f}" stroke="{ACT}" stroke-width="2" stroke-dasharray="6 4" fill="none"/>')
    p.append(arrow(h[0],h[1],Lp[0]+(h[0]-Lp[0])*0.06,Lp[1]+(h[1]-Lp[1])*0.06,ACT,2,"6 4"))
p.append(arrow(S[0],S[1]+16,Lp[0]-(Lp[0]-S[0])*0.07,Lp[1]-(Lp[1]-S[1])*0.07,INK,3))
# speaker (top view, schematic box) and listener seat
p.append(f'<rect x="{S[0]-24}" y="{S[1]-14}" width="48" height="28" rx="4" fill="#33373c"/><rect x="{S[0]-18}" y="{S[1]+10}" width="36" height="4" rx="2" fill="#191f28"/>')
p.append(f'<text x="{S[0]+32}" y="{S[1]-2}" class="l">스피커</text>')
p.append(f'<rect x="{Lp[0]-14}" y="{Lp[1]-6}" width="28" height="22" rx="4" fill="#ffffff" stroke="{INK}" stroke-width="2"/><circle cx="{Lp[0]}" cy="{Lp[1]}" r="5" fill="{INK}"/>')
p.append(f'<text x="{Lp[0]+22}" y="{Lp[1]+30}" class="l b">회중석 한 자리</text>')
p.append(badge(330,175,1,INK)); p.append(badge(150,240,2)); p.append(badge(445,240,2)); p.append(badge(300,330,2))
p.append(f'<text x="88" y="62" class="c">회색: 여러 번 튄 소리 (3)</text>')
room=svg(560,380,"위에서 본 예배당. 스피커에서 회중석 한 자리로 곧바로 오는 굵은 선 1, 양쪽 벽과 뒷벽에 한 번 튀어 오는 파란 점선 2, 벽 사이를 여러 번 튀는 회색 선 3",p)
# --- time graph ---
g=[]; X0,BASE=60,320
g.append(f'<line x1="{X0}" y1="{BASE}" x2="540" y2="{BASE}" stroke="{INK}" stroke-width="1.5"/><line x1="{X0}" y1="{BASE}" x2="{X0}" y2="40" stroke="{INK}" stroke-width="1.5"/>')
g.append(f'<text x="540" y="{BASE+20}" text-anchor="end" class="c">시간 →</text><text x="{X0-8}" y="52" text-anchor="end" class="c">크기</text>')
sp=[(X0+22,230,INK,4)]+[(X0+56,140,ACT,3),(X0+70,118,ACT,3),(X0+88,100,ACT,3)]
random.seed(11)
x=X0+108
while x<530:
    env=82*math.exp(-(x-(X0+108))/105)
    sp.append((x, env*random.uniform(0.35,1), DEC if True else MUT, 2)); x+=random.uniform(3.5,6)
for x,hh,c,w in sp: g.append(f'<line x1="{x:.1f}" y1="{BASE}" x2="{x:.1f}" y2="{BASE-hh:.1f}" stroke="{c}" stroke-width="{w}"/>')
env=[(xx, BASE-84*math.exp(-(xx-(X0+108))/105)) for xx in range(X0+108,531,4)]
g.append('<path d="M'+" L".join(f"{a} {b:.1f}" for a,b in env)+f'" stroke="{MUT}" stroke-width="1.5" stroke-dasharray="4 3" fill="none"/>')
for (a,b,lab,n,col) in [(X0+14,X0+30,"직접음",1,INK),(X0+48,X0+96,"초기 반사음",2,ACT),(X0+108,530,"잔향",3,MUT)]:
    g.append(f'<path d="M{a} {BASE+10} V{BASE+16} H{b} V{BASE+10}" stroke="{col}" stroke-width="1.5" fill="none"/>')
g.append(badge(X0+22,58,1,INK)); g.append(f'<text x="{X0+40}" y="63" class="l b">곧바로 온 소리가 가장 먼저, 가장 크게</text>')
g.append(badge(X0+130,150,2)); g.append(f'<text x="{X0+148}" y="155" class="l">한 번 튄 소리가 조금 늦게</text>')
g.append(badge(X0+230,236,3,MUT)); g.append(f'<text x="{X0+248}" y="241" class="l">여러 번 튄 소리가 뭉쳐 줄어든다</text>')
g.append(f'<text x="{X0+22}" y="{BASE+34}" text-anchor="middle" class="c">직접음</text><text x="{X0+72}" y="{BASE+50}" text-anchor="middle" class="c" style="fill:{ACT}">초기 반사음</text><text x="{(X0+108+530)/2}" y="{BASE+34}" text-anchor="middle" class="c">잔향</text>')
graph=svg(560,380,"한 자리에 소리가 닿는 순서를 시간 축에 그린 그래프. 맨 앞의 큰 선이 직접음, 그 뒤 파란 선 셋이 초기 반사음, 그 뒤로 촘촘한 회색 선들이 점점 낮아지는 잔향이다",g)
# --- compare ---
def decay(label,tau,cap):
    q=[]; X0,BASE=40,150
    q.append(f'<line x1="{X0}" y1="{BASE}" x2="540" y2="{BASE}" stroke="{INK}" stroke-width="1.5"/>')
    pts=[(X0,BASE),(X0,BASE-110)]+[(xx, BASE-110*math.exp(-(xx-X0-10)/tau)) for xx in range(X0+10,541,4)]+[(540,BASE)]
    q.append('<path d="M'+" L".join(f"{a} {b:.1f}" for a,b in pts)+f' Z" fill="#e8f3ff" stroke="{ACT}" stroke-width="2"/>')
    q.append(f'<text x="540" y="{BASE+20}" text-anchor="end" class="c">시간 →</text><text x="{X0}" y="{BASE+20}" class="c">소리를 멈춘 순간</text>')
    return svg(560,180,label,q)
long_=decay("소리를 멈춘 뒤 울림이 오래 남아 천천히 줄어드는 곡선",150,"")
short_=decay("소리를 멈춘 뒤 울림이 빨리 줄어드는 곡선",38,"")
body=('<div class="fg-row">'+
 cell(room,"한 자리에 세 갈래로 닿는다","위에서 본 예배당 · 번호는 오른쪽 그래프와 같다","스피커 소리는 곧바로도 오고, 벽에 튀어서도 온다. 벽에 여러 번 튄 소리가 뭉친 것이 잔향(울림)이다.")+
 cell(graph,"닿는 순서와 크기","같은 자리에서 시간에 따라 본 것","잔향은 소리를 멈춘 뒤에도 남는 울림이다. 직접음보다 늦고 작지만 많이 겹쳐서 귀에 '울린다'고 들린다.")+
 '</div><div class="fg-row">'+
 cell(long_,"단단한 벽, 빈 예배당","타일 샤워실에서 노래가 커 보이는 까닭","단단하고 매끈한 면은 소리를 잘 튕긴다. 울림이 길면 풍성하지만 말이 뭉개져 설교가 덜 또렷하다.")+
 cell(short_,"커튼, 방석, 사람이 찬 예배당","같은 예배당도 사람이 차면 울림이 짧아진다","부드러운 것은 소리를 빨아들인다. 빈 예배당에서 맞춘 소리가 예배 때 달라지는 까닭 중 하나다. 믹서의 리버브는 이런 울림을 만들어 더하는 장치다(레슨 6-1).")+
 '</div>')
html=page("F30","그림 F30 · 잔향","그림 F30 · 직접음과 잔향 · 레슨 6-1","울림은 벽에 튄 소리가 늦게 도착한 것이다","같은 자리에 소리가 어떤 길로, 어떤 순서로 닿는지 위에서 본 그림과 시간 그래프로 나란히 보여 준다.",body,"흐름 층(도식)만 있는 그림이다. 길과 시간은 비교를 위한 것으로 실제 비율이 아니다.",1300)
open(""+OUT+"/Fig2-F30-Reverb.dc.html","w").write(html); print(len(html))
