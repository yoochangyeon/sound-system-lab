import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *

GRN, PUR, ORG = "#1b8a4b", "#7b61ff", "#e8590c"
def node(x, y, w, h, title, sub="", fill="url(#g2-card)", tc=INK, stroke="#d1d6db"):
    o=[f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{fill}" stroke="{stroke}" filter="url(#g2-sh2)"/>',
       f'<text x="{x+w/2}" y="{y+h/2+(-2 if sub else 5)}" text-anchor="middle" class="l b" style="fill:{tc}">{title}</text>']
    if sub: o.append(f'<text x="{x+w/2}" y="{y+h/2+15}" text-anchor="middle" class="c" style="fill:{tc}">{sub}</text>')
    return "".join(o)
MAIN=dict(fill="url(#g2-bar)", tc="#fff", stroke="#1b64da")
def person(cx, cy, s=1.0):
    return (f'<g transform="translate({cx},{cy}) scale({s})"><circle cx="0" cy="-22" r="9" fill="url(#g2-skin)" stroke="#c9917a" stroke-width=".6"/>'
            f'<path d="M-12 8 C-12 -10 12 -10 12 8 Z" fill="#8b939c"/></g>')

# ---------- P58 현장의 여러 길 vs 송출의 한 길 ----------
p=[]
for i,(y,title) in enumerate([(10,"회중석 · 소리가 여러 길로 온다"),(176,"송출 · 믹서에서 나온 한 길뿐")]):
    p.append(gpanel(10,y,540,150,12))
    p.append(f'<text x="28" y="{y+28}" class="l b">{title}</text>')
p.append(node(28,60,100,40,"믹서")); p.append(arrow(128,80,170,80,INK,2)); p.append(speaker_front(172,52,30,56))
p.append(f'<rect x="232" y="60" width="70" height="40" rx="8" fill="#fff4e6" stroke="{ORG}"/><text x="267" y="85" text-anchor="middle" class="c b" style="fill:{ORG}">드럼 생소리</text>')
p.append(f'<rect x="232" y="108" width="70" height="40" rx="8" fill="#fff4e6" stroke="{ORG}"/><text x="267" y="133" text-anchor="middle" class="c b" style="fill:{ORG}">기타 앰프</text>')
p.append(person(470,130,1.0))
p.append(arrow(204,98,448,114,ACT,2.2)); p.append(arrow(302,80,448,112,ORG,2,"5 4")); p.append(arrow(302,128,448,118,ORG,2,"5 4"))
p.append(f'<path d="M204 70 Q330 20 520 50 Q530 90 486 104" stroke="{RED}" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/>')
p.append(f'<text x="390" y="40" class="c" style="fill:{RED}">벽 반사</text>')
# 송출
p.append(node(28,226,100,40,"믹서")); p.append(arrow(128,246,180,246,INK,2.4))
p.append(node(182,226,120,40,"방송·녹화","매트릭스 출력"))
p.append(arrow(302,246,380,246,INK,2.4))
p.append(f'<rect x="384" y="216" width="100" height="62" rx="8" fill="url(#g2-panel)" filter="url(#g2-sh2)"/><rect x="392" y="224" width="84" height="46" rx="3" fill="#121c2b"/><path d="M426 236 L446 247 L426 258 Z" fill="#fff" opacity=".8"/>')
p.append(f'<text x="434" y="296" text-anchor="middle" class="c">온라인 예배 시청자</text>')
p.append(f'<text x="182" y="296" class="c" style="fill:{RED}">생소리도 벽 반사도 없다</text>')
s58=svg(560,336,"위: 회중석 사람에게는 메인 스피커 소리, 드럼 생소리, 기타 앰프 소리, 벽 반사가 여러 길로 온다. 아래: 온라인 예배 시청자에게는 믹서에서 매트릭스 방송·녹화 출력으로 나온 한 길만 간다. 생소리도 벽 반사도 없다",p)

# ---------- P58 보강 믹스 두 벌 ----------
p=[]
p.append(gpanel(10,10,540,316))
rows=[("보컬",0.7,0.85),("건반",0.5,0.7),("기타",0.35,0.65),("드럼",0.25,0.75),("베이스",0.4,0.7)]
p.append(f'<text x="160" y="40" text-anchor="middle" class="l b" style="fill:{ACT}">회중석용 메인</text>')
p.append(f'<text x="400" y="40" text-anchor="middle" class="l b" style="fill:{PUR}">송출용 믹스</text>')
for k,(n,a,b) in enumerate(rows):
    y=62+k*42
    p.append(f'<text x="280" y="{y+16}" text-anchor="middle" class="c b">{n}</text>')
    p.append(f'<rect x="{250-200*a:.0f}" y="{y+4}" width="{200*a:.0f}" height="16" rx="4" fill="url(#g2-bar)"/>')
    p.append(f'<rect x="310" y="{y+4}" width="{200*b:.0f}" height="16" rx="4" fill="{PUR}" opacity=".85"/>')
p.append(f'<path d="M280 56 V270" stroke="#e5e8eb"/>')
p.append(f'<rect x="30" y="276" width="500" height="40" rx="8" fill="#f9fafb" stroke="#e5e8eb"/>')
p.append(f'<text x="280" y="292" text-anchor="middle" class="c">드럼·기타는 무대에서 이미 크게 들려 메인에는 조금만 넣는다</text>')
p.append(f'<text x="280" y="308" text-anchor="middle" class="c">송출에는 생소리가 없으므로 그만큼 채워 넣는다</text>')
s58b=svg(560,336,"막대 비교. 왼쪽 회중석용 메인은 드럼 0.25, 기타 0.35처럼 무대에서 크게 들리는 악기를 적게 넣었다. 오른쪽 송출용 믹스는 드럼 0.75, 기타 0.65처럼 생소리가 없는 만큼 채워 넣었다",p)

# ---------- P95 내 귀에 오는 세 갈래 ----------
p=[]
p.append(f'<rect x="10" y="10" width="540" height="316" rx="12" fill="url(#g2-floor)" stroke="#e5e8eb"/>')
p.append(f'<path d="M30 290 H530" stroke="#8b939c" stroke-width="3"/><path d="M30 40 H530" stroke="#8b939c" stroke-width="3"/><path d="M530 40 V290" stroke="#8b939c" stroke-width="6"/>')
p.append(f'<rect x="30" y="240" width="120" height="50" fill="url(#g2-wood-h)" opacity=".6"/><text x="90" y="270" text-anchor="middle" class="c b">강단</text>')
p.append(f'<circle cx="80" cy="222" r="14" fill="url(#g2-white)" stroke="#8b939c"/><text x="80" y="200" text-anchor="middle" class="c">드럼</text>')
p.append(speaker_front(230,60,26,56))
p.append(person(380,284,1.1))
p.append(arrow(258,104,370,246,ACT,2.6)); p.append(f'<text x="320" y="160" class="c b" style="fill:{ACT}">1 스피커</text>')
p.append(arrow(96,222,362,262,ORG,2.4,"6 4")); p.append(f'<text x="200" y="238" class="c b" style="fill:{ORG}">2 무대 생소리</text>')
p.append(f'<path d="M258 84 L526 150" stroke="{RED}" stroke-width="1.8" stroke-dasharray="4 3" fill="none"/>'); p.append(arrow(526,150,394,248,RED,1.8,"4 3"))
p.append(f'<text x="440" y="132" class="c b" style="fill:{RED}">3 벽 반사</text>')
p.append(f'<text x="420" y="214" class="c">내 귀</text>')
p.append(f'<text x="40" y="66" class="c">회중석에서 듣는 소리 = 1 + 2 + 3</text>')
p.append(f'<text x="40" y="84" class="c">송출에는 1만 간다</text>')
s95=svg(560,336,"본당을 옆에서 본 모습. 회중석 사람의 귀에 세 갈래가 온다. 1 메인 스피커 소리(파랑), 2 강단 드럼 같은 무대 생소리(주황 점선), 3 뒷벽에 맞고 오는 반사(빨간 점선). 회중석 소리는 셋을 합친 것이고 송출에는 1만 간다",p)

# ---------- P14 보강 직접음과 반사 쌓기 ----------
p=[]
p.append(gpanel(10,10,540,316))
lines=[("직접음",0,1.0,INK),("반사 1",30,0.6,RED),("반사 2",55,0.42,RED),("반사 3",85,0.28,RED)]
X0=110
def burst(x0, amp, n=90):
    return [(x0+k, amp*math.exp(-k/26)*math.sin(2*math.pi*k/5)) for k in range(n)]
for k,(n,dt,a,c) in enumerate(lines):
    y=44+k*44
    p.append(f'<text x="30" y="{y+5}" class="c b" style="fill:{c}">{n}</text>')
    p.append(f'<path d="M{X0} {y} H520" stroke="#e5e8eb"/>')
    pts=burst(X0+dt*3, 16*a)
    p.append(f'<path d="M{X0} {y} L'+" L".join(f"{x:.0f} {y-v:.1f}" for x,v in pts)+f' L520 {y}" stroke="{c}" stroke-width="1.4" fill="none" opacity="{0.6+a*0.4:.2f}"/>')
p.append(f'<path d="M30 220 H530" stroke="#d1d6db" stroke-dasharray="3 3"/><text x="280" y="214" text-anchor="middle" class="c">↓ 모두 더하면</text>')
y=270
tot={}
for n,dt,a,c in lines:
    for x,v in burst(X0+dt*3,16*a): tot[x]=tot.get(x,0)+v
xs=sorted(tot)
p.append(f'<text x="30" y="{y+5}" class="c b" style="fill:{ACT}">들리는 소리</text>')
p.append(f'<path d="M{X0} {y} L'+" L".join(f"{x:.0f} {y-tot[x]*1.2:.1f}" for x in xs)+f' L520 {y}" stroke="{ACT}" stroke-width="1.6" fill="none"/>')
p.append(f'<path d="M{X0} {y+24} H{xs[-1]}" stroke="{PUR}" stroke-width="2"/><text x="{X0}" y="{y+42}" class="c" style="fill:{PUR}">꼬리가 길어졌다 = 잔향</text>')
s14=svg(560,336,"네 줄 파형. 직접음이 먼저, 반사 1·2·3이 조금씩 늦고 작게 온다. 아래에서 모두 더한 들리는 소리는 꼬리가 길어져 잔향이 된다",p)

body=('<div class="fg-row">'+
 cell(s58,"현장은 여러 길, 송출은 한 길","현장 소리와 송출(broadcast)","회중석에는 스피커 소리에 무대 생소리와 벽 반사가 더해진다. 온라인 예배 시청자에게는 믹서에서 나온 소리만 간다.")+
 cell(s58b,"그래서 믹스가 두 벌 필요하다","회중석용 메인과 송출용 믹스","무대에서 이미 큰 드럼·기타는 메인에 적게 넣지만, 송출에는 그만큼 채워야 한다. 매트릭스나 따로 만든 버스로 송출용을 보낸다(레슨 3-4).")+
 '</div><div class="fg-row">'+
 cell(s95,"내 귀에 오는 세 갈래","스피커·생소리·반사","방송실에서 듣는 소리를 송출 소리로 착각하기 쉽다. 송출은 헤드폰으로 확인한다.")+
 cell(s14,"반사가 쌓여 잔향이 된다","직접음(direct)과 반사음(reflection)","벽·천장에서 늦게 돌아온 소리가 차례로 더해져 소리가 멈춘 뒤에도 꼬리가 남는다(레슨 2-7).")+
 '</div>')
html=page("G24","그림 G24 · 현장과 송출","그림 G24 · 현장과 송출 · 레슨 6-2 예정","회중석 소리와 온라인 예배 소리는 다르다","현장의 여러 길과 송출의 한 길, 믹스 두 벌, 귀에 오는 세 갈래, 반사가 쌓여 생기는 잔향을 보여 준다.",body,"근거 게시글: A5, A35. 잔향 정의는 레슨 2-7, 매트릭스로 방송·녹화를 보내는 것은 레슨 3-4 원고를 따랐다. 믹스 두 벌의 막대 길이와 세 갈래 설명은 일반적인 예다.",1280)
save("Fig2-G24-Stream.dc.html", html)
