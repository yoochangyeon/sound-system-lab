import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *

C1,C2,C3="#1b64da","#1b8a4b","#7b61ff"

def beltpack(x, y, s=1.0, col=ACT):
    return (f'<g transform="translate({x},{y}) scale({s})" filter="url(#g2-sh2)">'
      f'<rect x="-3" y="-34" width="4" height="22" rx="2" fill="url(#g2-rubber)"/>'
      f'<rect x="-22" y="-14" width="44" height="64" rx="7" fill="url(#g2-plastic)"/>'
      f'<rect x="-16" y="-6" width="32" height="18" rx="2" fill="#121c2b"/><rect x="-12" y="0" width="{18}" height="5" rx="1" fill="{col}"/>'
      f'<circle cx="0" cy="30" r="8" fill="url(#g2-knob)"/><path d="M0 30 L4 24" stroke="#fff" stroke-width="1.6"/>'
      f'<rect x="-20" y="-12" width="40" height="2" rx="1" fill="#fff" opacity=".2"/></g>')
def earbud(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})" filter="url(#g2-sh2)">'
      f'<path d="M-10 -12 C6 -16 14 -4 12 6 C10 14 -2 16 -8 10 C-14 4 -16 -8 -10 -12 Z" fill="url(#g2-plastic)"/>'
      f'<ellipse cx="-12" cy="-2" rx="5" ry="7" fill="#5f6a76"/><path d="M-6 -10 C2 -12 8 -6 8 0" stroke="#fff" stroke-opacity=".3" fill="none"/></g>')
def wedge_s(x, y, w=70, h=40, col=None):
    o=wedge(x,y,w,h,1)
    if col: o+=f'<rect x="{x+w*0.4}" y="{y+h*0.5}" width="{w*0.5}" height="4" rx="2" fill="{col}"/>'
    return o

# ---------- P51 AUX 격자 ----------
p=[]
p.append(gpanel(10,10,540,316))
chans=["보컬","건반","기타","드럼","베이스"]
mons=[("모니터 1","보컬 웨지",C1),("모니터 2","밴드 웨지",C2),("인이어 3","드러머",C3)]
lv=[[0.9,0.4,0.6],[0.4,0.8,0.5],[0.2,0.7,0.4],[0.1,0.5,0.9],[0.2,0.6,0.8]]
GX,GY,CW,CH=110,70,84,40
for j,(m,sub,c) in enumerate(mons):
    x=GX+j*CW
    p.append(f'<rect x="{x+4}" y="30" width="{CW-8}" height="34" rx="8" fill="{c}" filter="url(#g2-sh2)"/><text x="{x+CW/2}" y="52" text-anchor="middle" class="c b w">{m}</text>')
for i,ch in enumerate(chans):
    y=GY+i*CH
    p.append(f'<text x="{GX-12}" y="{y+25}" text-anchor="end" class="l b">{ch}</text>')
    for j,(m,sub,c) in enumerate(mons):
        x=GX+j*CW
        p.append(f'<rect x="{x+4}" y="{y+4}" width="{CW-8}" height="{CH-8}" rx="6" fill="#fff" stroke="#e5e8eb"/>')
        p.append(f'<rect x="{x+12}" y="{y+17}" width="{CW-24}" height="6" rx="3" fill="#e5e8eb"/><rect x="{x+12}" y="{y+17}" width="{(CW-24)*lv[i][j]:.1f}" height="6" rx="3" fill="{c}"/>')
for j,(m,sub,c) in enumerate(mons):
    x=GX+j*CW+CW/2
    p.append(f'<path d="M{x} {GY+5*CH} V{GY+5*CH+10} C{x} 300 {380} {100+j*80} 404 {100+j*80}" stroke="{c}" stroke-width="2" fill="none" opacity=".75"/>' if False else "")
# 오른쪽 출력
for j,(m,sub,c) in enumerate(mons):
    yy=58+j*86
    if j<2: p.append(wedge_s(400,yy,80,44,c))
    else:
        p.append(beltpack(430,yy+20,0.7,c)); p.append(earbud(480,yy+20,0.9))
    p.append(f'<text x="440" y="{yy+66}" text-anchor="middle" class="c b" style="fill:{c}">{sub}</text>')
    p.append(f'<path d="M{GX+3*CW+2} {GY+20+j*0} " />' if False else "")
    p.append(f'<path d="M{GX+j*CW+CW/2} 64 V66" />' if False else "")
for j,(m,sub,c) in enumerate(mons):
    xc=GX+j*CW+CW/2; yb=GY+5*CH+6+j*8
    p.append(f'<path d="M{xc} {GY+5*CH-4} V{yb} H{376+j*6} V{82+j*86} H396" stroke="{c}" stroke-width="2" fill="none" stroke-dasharray="5 4"/>')
p.append(f'<text x="30" y="318" class="c">세로줄 하나가 모니터 하나다. 칸마다 그 채널을 얼마나 보낼지 정한다</text>')
s51=svg(560,336,"격자. 왼쪽에 보컬, 건반, 기타, 드럼, 베이스 채널, 위에 모니터 1(파랑), 모니터 2(초록), 인이어 3(보라). 칸마다 보내는 양 막대. 각 세로줄이 같은 색 점선으로 오른쪽 보컬 웨지, 밴드 웨지, 드러머 인이어로 이어진다. 보컬 웨지에는 보컬이, 드러머 인이어에는 드럼과 베이스가 많다",p)

# ---------- P33 인이어와 벨트팩 ----------
p=[]
p.append(gpanel(10,10,540,316))
p.append(floor(170,270,90))
p.append(beltpack(170,150,2.4,ACT))
p.append(f'<path d="M170 266 C170 296 300 296 360 262" stroke="#1b1d20" stroke-width="3" fill="none"/>')
p.append(f'<path d="M360 262 C380 250 400 236 420 232 M360 262 C390 262 430 268 470 262" stroke="#1b1d20" stroke-width="2.4" fill="none"/>')
p.append(earbud(432,228,1.8)); p.append(earbud(482,258,1.8))
for (bx,by,n) in [(170,60,1),(250,124,2),(250,184,3),(390,200,4)]:
    p.append(badge3(bx,by,n))
p.append(f'<text x="186" y="65" class="c">안테나 · 무선으로 모니터 믹스를 받는다</text>')
p.append(f'<text x="266" y="129" class="c">화면 · 받는 채널과 전파 세기</text>')
p.append(f'<text x="266" y="189" class="c">볼륨 · 내 귀의 크기는 내가 정한다</text>')
p.append(f'<text x="406" y="205" class="c">이어폰 · 귀를 막고 듣는다</text>')
p.append(f'<text x="30" y="308" class="c">허리띠에 차는 수신기(벨트팩)와 귀에 꽂는 이어폰이 한 벌이다</text>')
s33=svg(560,336,"벨트팩 수신기와 인이어 이어폰. 1 안테나로 무선 모니터 믹스를 받는다. 2 화면에 받는 채널과 전파 세기. 3 볼륨 노브로 내 귀 크기를 정한다. 4 선으로 이어진 이어폰을 귀에 꽂아 듣는다",p)

# ---------- P93 송신기에서 사람별 벨트팩으로 ----------
p=[]
p.append(gpanel(10,10,540,316))
p.append(f'<rect x="30" y="60" width="150" height="70" rx="6" fill="url(#g2-panel)" filter="url(#g2-sh)"/>')
for k,(lab,c) in enumerate([("1",C1),("2",C2),("3",C3)]):
    p.append(f'<rect x="40" y="{70+k*18}" width="80" height="14" rx="2" fill="#121c2b"/><rect x="44" y="{74+k*18}" width="{30+k*10}" height="6" rx="1" fill="{c}"/>')
p.append(f'<rect x="150" y="30" width="4" height="32" rx="2" fill="url(#g2-rubber)"/><rect x="164" y="30" width="4" height="32" rx="2" fill="url(#g2-rubber)"/>')
p.append(f'<text x="105" y="150" text-anchor="middle" class="c">송신기 · 방송실 랙</text><text x="105" y="166" text-anchor="middle" class="c">믹서의 모니터 출력을 받는다</text>')
people=[("보컬","내 목소리 많이",C1,90),("건반","건반·클릭 많이",C2,180),("드럼","베이스·클릭 많이",C3,270)]
for n,sub,c,y in people:
    for r in (18,32,46):
        p.append(f'<path d="M{200+r*0.5} {95-r*0.4} Q{200+r} 95 {200+r*0.5} {95+r*0.4}" stroke="{DEC}" stroke-width="1.4" fill="none"/>')
    p.append(f'<path d="M226 95 C300 95 320 {y-10} 380 {y-10}" stroke="{c}" stroke-width="2" stroke-dasharray="6 5" fill="none"/>')
    p.append(beltpack(400,y-14,0.62,c))
    p.append(f'<text x="430" y="{y-14}" class="l b" style="fill:{c}">{n}</text><text x="430" y="{y+4}" class="c">{sub}</text>')
p.append(f'<text x="30" y="230" class="c">사람마다 자기 믹스를 받는다</text><text x="30" y="250" class="c">같은 노래라도 듣고 싶은 소리가 다르다</text>')
s93=svg(560,336,"왼쪽 방송실 랙의 무선 송신기에서 전파가 나가 오른쪽 세 사람의 벨트팩으로 간다. 보컬(파랑)은 내 목소리 많이, 건반(초록)은 건반과 클릭 많이, 드럼(보라)은 베이스와 클릭 많이. 사람마다 자기 믹스를 받는다",p)

# ---------- P94 무대 위 소음원 ----------
p=[]
p.append(f'<rect x="10" y="10" width="540" height="316" rx="12" fill="url(#g2-floor)" stroke="#e5e8eb"/>')
p.append(f'<rect x="10" y="10" width="540" height="200" rx="12" fill="url(#g2-wood-h)" opacity=".28"/>')
p.append(f'<text x="28" y="34" class="c">무대(위에서 본 모습)</text><text x="28" y="312" class="c">회중석 쪽</text>')
# 드럼
p.append(f'<circle cx="120" cy="90" r="34" fill="url(#g2-white)" stroke="#9aa0a7" filter="url(#g2-sh2)"/><circle cx="80" cy="60" r="16" fill="url(#g2-metal)"/><circle cx="160" cy="58" r="18" fill="url(#g2-metal)"/><circle cx="150" cy="118" r="14" fill="url(#g2-white)" stroke="#9aa0a7"/>')
p.append(f'<text x="120" y="146" text-anchor="middle" class="c b">드럼</text>')
# 앰프
p.append(f'<rect x="300" y="50" width="56" height="44" rx="4" fill="url(#g2-cab)" filter="url(#g2-sh2)"/><rect x="306" y="58" width="44" height="30" fill="url(#g2-perf)" opacity=".5"/>')
p.append(f'<text x="328" y="110" text-anchor="middle" class="c b">기타 앰프</text>')
# 합창
for r in range(2):
    for c in range(6):
        p.append(f'<circle cx="{392+c*24+r*12}" cy="{56+r*24}" r="8" fill="url(#g2-skin)" stroke="#c9917a" stroke-width=".8"/>')
p.append(f'<text x="460" y="110" text-anchor="middle" class="c b">성가대</text>')
# 웨지
p.append(f'<g transform="translate(250,170) rotate(180)"><rect x="-26" y="-12" width="52" height="24" rx="4" fill="url(#g2-plastic)"/></g><text x="250" y="200" text-anchor="middle" class="c b">웨지 모니터</text>')
# 보컬 마이크
p.append(f'<circle cx="250" cy="134" r="10" fill="url(#g2-skin)" stroke="#c9917a"/>'); p.append(mic58(250,150,90,0.24))
p.append(f'<text x="276" y="140" class="c">보컬 마이크</text>')
for (sx,sy) in [(120,90),(328,72),(440,68),(250,170)]:
    for r in (30,46):
        p.append(f'<circle cx="{sx}" cy="{sy}" r="{r}" fill="none" stroke="{RED}" stroke-width="1.4" opacity="{.5 if r==30 else .25}"/>')
for (sx,sy) in [(150,104),(318,92),(420,88)]:
    p.append(arrow(sx,sy,244,134,RED,1.6,"5 4"))
p.append(f'<rect x="40" y="224" width="480" height="62" rx="10" fill="#fff" stroke="#e5e8eb"/>')
p.append(f'<text x="56" y="250" class="l b" style="fill:{RED}">무대 소리도 보컬 마이크에 들어간다</text>')
p.append(f'<text x="56" y="272" class="c">웨지를 키울수록 무대가 더 시끄러워진다. 인이어는 웨지가 없어 그 고리가 사라진다</text>')
s94=svg(560,336,"위에서 본 무대. 드럼, 기타 앰프, 성가대, 웨지 모니터에서 빨간 원으로 소리가 퍼지고 가운데 보컬 마이크로 빨간 점선 화살표가 들어온다. 무대 소리도 보컬 마이크에 들어가며, 인이어는 웨지가 없어 그 고리가 사라진다",p)

body=('<div class="fg-row">'+
 cell(s51,"모니터마다 따로 섞는다","모니터(Aux) 믹스 격자","채널마다 각 모니터로 보내는 양을 따로 정한다. 보컬 웨지에는 보컬을, 드러머 인이어에는 베이스를 많이 보내는 식이다(레슨 3-1).")+
 cell(s33,"귀에 꽂는 모니터","인이어 모니터(IEM)","허리에 찬 수신기가 무선으로 모니터 믹스를 받고, 연주자는 이어폰으로 듣는다. 크기는 수신기의 볼륨으로 스스로 맞춘다.")+
 '</div><div class="fg-row">'+
 cell(s93,"사람마다 자기 믹스","무선 송신기와 벨트팩","방송실 송신기가 믹스마다 전파를 보낸다. 사람마다 다른 채널을 맞춰 두면 각자 듣고 싶은 소리를 받는다.")+
 cell(s94,"무대는 원래 시끄럽다","무대 위 소음원","드럼, 앰프, 성가대, 웨지 소리는 보컬 마이크에도 들어간다. 인이어를 쓰면 모니터 스피커가 없어 하울링 고리 자체가 사라진다(레슨 1-5).")+
 '</div>')
html=page("G19","그림 G19 · 모니터","그림 G19 · 모니터 · 레슨 1-5, 3-1","무대 위 사람마다 듣는 소리가 다르다","모니터 믹스 격자, 인이어와 벨트팩, 사람별 무선 믹스, 무대 위 소음원을 보여 준다.",body,"근거 게시글: A25, A34. 모니터 믹스와 페이더 앞 센드는 레슨 3-1, 인이어와 하울링 고리는 레슨 1-5 원고를 따랐다. 장비는 일반형이다.",1280)
save("Fig2-G19-Monitor.dc.html", html)
