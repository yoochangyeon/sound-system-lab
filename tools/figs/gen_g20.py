import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *

ORG, YEL, GRN = "#e8590c", "#d48806", "#1b8a4b"
def node(x, y, w, h, title, sub="", fill="url(#g2-card)", tc=INK, stroke="#d1d6db"):
    o=[f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{fill}" stroke="{stroke}" filter="url(#g2-sh2)"/>',
       f'<text x="{x+w/2}" y="{y+h/2+(-2 if sub else 5)}" text-anchor="middle" class="l b" style="fill:{tc}">{title}</text>']
    if sub: o.append(f'<text x="{x+w/2}" y="{y+h/2+15}" text-anchor="middle" class="c" style="fill:{tc}">{sub}</text>')
    return "".join(o)
MAIN = dict(fill="url(#g2-bar)", tc="#fff", stroke="#1b64da")
def mini_fader(x, y, h, pos, cap=22):
    return f'<rect x="{x-cap/2-6}" y="{y-6}" width="{cap+12}" height="{h+12}" rx="5" fill="url(#g2-panel)"/>' + fader(x, y, h, pos, cap)

# ---------- P52 서브그룹과 DCA ----------
p=[]
names=["킥","스네어","탐","오버헤드"]
for i,(y,title,sub) in enumerate([(10,"서브그룹 · 소리를 한 통에 모은다","그룹에도 EQ·컴프를 걸 수 있다"),(176,"DCA · 페이더만 묶는 리모컨","소리는 각자 메인으로 간다. EQ·컴프는 걸 수 없다")]):
    p.append(gpanel(10,y,540,150,12))
    p.append(f'<text x="28" y="{y+26}" class="l b">{title}</text><text x="28" y="{y+44}" class="c">{sub}</text>')
    for k,n in enumerate(names):
        p.append(node(28,y+56+k*22,74,19,"",""))
        p.append(f'<text x="65" y="{y+70+k*22}" text-anchor="middle" class="c b">{n}</text>')
    if i==0:
        for k in range(4): p.append(f'<path d="M102 {y+65+k*22} C150 {y+65+k*22} 150 {y+100} 190 {y+100}" stroke="{ORG}" stroke-width="2" fill="none"/>')
        # 통
        p.append(f'<rect x="192" y="{y+66}" width="110" height="66" rx="12" fill="#fff4e6" stroke="{ORG}" stroke-width="1.6" filter="url(#g2-sh2)"/>')
        p.append(f'<text x="247" y="{y+92}" text-anchor="middle" class="l b" style="fill:{ORG}">그룹 1 드럼</text>')
        p.append(f'<rect x="212" y="{y+102}" width="34" height="18" rx="4" fill="{ORG}"/><text x="229" y="{y+115}" text-anchor="middle" class="c b w">EQ</text>')
        p.append(f'<rect x="250" y="{y+102}" width="42" height="18" rx="4" fill="{ORG}"/><text x="271" y="{y+115}" text-anchor="middle" class="c b w">컴프</text>')
        p.append(arrow(302,y+100,350,y+100,ORG,2.6)); p.append(mini_fader(372,y+70,58,0.6))
        p.append(arrow(394,y+100,440,y+100,INK,2.6)); p.append(node(442,y+78,92,44,"메인",**MAIN))
    else:
        for k in range(4): p.append(f'<path d="M102 {y+65+k*22} H440" stroke="{INK}" stroke-width="1.4" opacity=".55"/>')
        p.append(arrow(424,y+98,440,y+98,INK,1.6))
        p.append(node(442,y+78,92,44,"메인",**MAIN))
        # DCA 리모컨
        p.append(mini_fader(260,y+62,64,0.35,26))
        p.append(f'<text x="260" y="{y+150-6}" text-anchor="middle" class="c b" style="fill:{YEL}">DCA −8 dB</text>')
        for k in range(4):
            p.append(f'<path d="M280 {y+90} C320 {y+90} 320 {y+65+k*22} 350 {y+65+k*22}" stroke="{YEL}" stroke-width="1.4" stroke-dasharray="3 3" fill="none"/>')
            p.append(f'<circle cx="352" cy="{y+65+k*22}" r="7" fill="#fff8e1" stroke="{YEL}"/><text x="352" y="{y+69+k*22}" text-anchor="middle" style="font-size:9px;fill:{YEL};font-weight:700">−8</text>')
        p.append(f'<g transform="translate(180,{y+100})"><rect x="-26" y="-12" width="52" height="24" rx="12" fill="#fff" stroke="{RED}" stroke-width="1.6"/><path d="M-14 -4 L-6 4 M-6 -4 L-14 4" stroke="{RED}" stroke-width="2"/><text x="6" y="4" class="c b" style="fill:{RED};font-size:10px">EQ</text></g>')
s52=svg(560,336,"위: 서브그룹. 킥, 스네어, 탐, 오버헤드 소리가 주황 선으로 그룹 1 드럼 통에 모이고, 그룹에는 EQ와 컴프가 있다. 그룹 페이더를 지나 메인으로 간다. 아래: DCA. 네 채널 소리는 각자 메인으로 곧장 가고, DCA 페이더는 노란 점선으로 각 채널에 −8dB만 더한다. DCA에는 EQ를 걸 수 없다는 빨간 표시",p)

# ---------- P89 번호 붙은 드럼 마이크 ----------
p=[]
p.append(gpanel(10,10,540,316))
p.append(floor(280,290,190))
# 킥 (앞에서 본 모습)
p.append(f'<circle cx="280" cy="220" r="66" fill="url(#g2-white)" stroke="#8b939c" stroke-width="3" filter="url(#g2-sh)"/><circle cx="280" cy="220" r="58" fill="none" stroke="#c9ced4"/>')
p.append(f'<circle cx="280" cy="220" r="14" fill="#1b1d20" opacity=".8"/>')
# 스네어
p.append(f'<ellipse cx="160" cy="176" rx="46" ry="14" fill="url(#g2-white)" stroke="#8b939c" stroke-width="2"/><rect x="114" y="176" width="92" height="26" fill="url(#g2-metal-h)"/><ellipse cx="160" cy="202" rx="46" ry="12" fill="#9aa0a7"/>')
p.append(f'<path d="M160 214 V284 M140 284 L160 250 L180 284" stroke="#6b7684" stroke-width="2" fill="none"/>')
# 탐
p.append(f'<ellipse cx="244" cy="126" rx="34" ry="11" fill="url(#g2-white)" stroke="#8b939c" stroke-width="2"/><rect x="210" y="126" width="68" height="28" fill="url(#g2-red)"/><ellipse cx="244" cy="154" rx="34" ry="9" fill="#9b1c27"/>')
p.append(f'<ellipse cx="320" cy="126" rx="34" ry="11" fill="url(#g2-white)" stroke="#8b939c" stroke-width="2"/><rect x="286" y="126" width="68" height="28" fill="url(#g2-red)"/><ellipse cx="320" cy="154" rx="34" ry="9" fill="#9b1c27"/>')
# 심벌
p.append(f'<path d="M400 140 V284 M380 284 L400 250 L420 284" stroke="#6b7684" stroke-width="2" fill="none"/><ellipse cx="400" cy="138" rx="58" ry="9" fill="url(#g2-gold)" filter="url(#g2-sh2)"/>')
p.append(f'<path d="M110 120 V284 M90 284 L110 250 L130 284" stroke="#6b7684" stroke-width="2" fill="none"/><ellipse cx="110" cy="118" rx="40" ry="7" fill="url(#g2-gold)"/>')
# 마이크
p.append(mic57(282,250,-90,0.36))   # 킥 앞
p.append(mic57(176,150,60,0.3))     # 스네어 위
p.append(mic57(244,98,90,0.28))     # 탐
for ox in (200,370):
    p.append(f'<path d="M{ox} 34 H{ox+ (40 if ox>300 else -40)}" stroke="#6b7684" stroke-width="2"/>')
    p.append(pencil_mic(ox,70,90,0.36))  # 오버헤드: 아래를 향함
for (bx,by,n,lab,lx,anc) in [(312,276,1,"킥",330,"start"),(206,160,2,"스네어",120,"end"),(262,92,3,"탐",280,"start"),(178,62,4,"오버헤드",162,"end"),(392,62,4,"",0,"")]:
    p.append(badge3(bx,by,n))
    if lab: p.append(f'<text x="{lx}" y="{by+5}" text-anchor="{anc}" class="c b">{lab}</text>')
p.append(f'<rect x="420" y="190" width="116" height="96" rx="8" fill="#fff" stroke="#e5e8eb"/>')
for k,(n,lab) in enumerate([(1,"킥"),(2,"스네어"),(3,"탐"),(4,"오버헤드")]):
    p.append(f'<text x="434" y="{212+k*20}" class="c b" style="fill:{ACT}">ch {n}</text><text x="470" y="{212+k*20}" class="c">{lab}</text>')
s89=svg(560,336,"드럼 세트 앞모습. 킥 앞에 마이크 1, 스네어 위에 2, 탐 위에 3, 위쪽 양옆 오버헤드 4. 오른쪽 아래 표: ch1 킥, ch2 스네어, ch3 탐, ch4 오버헤드",p)

# ---------- P54 PFL·AFL ----------
p=[]
p.append(gpanel(10,10,540,316))
y=96
stages=[("입력",40),("EQ·컴프",120)]
p.append(node(28,y-20,74,40,"입력")); p.append(arrow(102,y,124,y,INK,2.2))
p.append(node(126,y-20,86,40,"EQ·컴프")); p.append(arrow(212,y,280,y,INK,2.2))
p.append(mini_fader(302,y-34,56,0.6)); p.append(f'<text x="302" y="{y-46}" text-anchor="middle" class="c">페이더·끄기</text>')
p.append(arrow(324,y,350,y,INK,2.2)); p.append(node(352,y-20,60,40,"팬")); p.append(arrow(412,y,440,y,INK,2.2))
p.append(node(442,y-20,92,40,"메인",**MAIN))
for (x,lab,sub,c) in [(246,"PFL","페이더 앞",GRN),(426,"AFL","페이더 뒤",YEL)]:
    p.append(f'<circle cx="{x}" cy="{y}" r="7" fill="{c}"/><path d="M{x} {y} V{y+70}" stroke="{c}" stroke-width="2.6"/>')
    p.append(f'<rect x="{x-48}" y="{y+70}" width="96" height="40" rx="10" fill="#fff" stroke="{c}" stroke-width="1.6"/>')
    p.append(f'<text x="{x}" y="{y+88}" text-anchor="middle" class="l b" style="fill:{c}">{lab}</text><text x="{x}" y="{y+103}" text-anchor="middle" class="c">{sub}</text>')
    p.append(f'<path d="M{x} {y+110} V{y+128} H280 V{y+140}" stroke="{c}" stroke-width="2" fill="none" stroke-dasharray="4 3"/>')
p.append(f'<rect x="210" y="{y+140}" width="140" height="34" rx="10" fill="url(#g2-panel)" filter="url(#g2-sh2)"/><text x="280" y="{y+162}" text-anchor="middle" class="c b w">방송실 헤드폰</text>')
p.append(f'<text x="40" y="{y+148}" class="c" style="fill:{GRN}">PFL · 찾기용</text><text x="40" y="{y+164}" class="c">꺼 둔 채널도 들린다</text>')
p.append(f'<text x="520" y="{y+148}" text-anchor="end" class="c" style="fill:{YEL}">AFL · 확인용</text><text x="520" y="{y+164}" text-anchor="end" class="c">메인에 나가는 모양 그대로</text>')
p.append(f'<text x="280" y="306" text-anchor="middle" class="c">어느 쪽이든 메인 스피커 소리는 바뀌지 않는다</text>')
s54=svg(560,336,"채널 흐름: 입력, EQ·컴프, 페이더·끄기, 팬, 메인. 페이더 앞 초록 점에서 PFL, 팬 뒤 노란 점에서 AFL이 갈라져 둘 다 방송실 헤드폰으로 간다. PFL은 찾기용, 꺼 둔 채널도 들린다. AFL은 확인용, 메인에 나가는 모양 그대로. 메인 스피커 소리는 바뀌지 않는다",p)

# ---------- P34 헤드폰과 솔로 버튼 ----------
p=[]
p.append(gpanel(10,10,540,316))
# 채널 스트립 3개
for k,(n,on) in enumerate([("보컬 1",False),("백킹",True),("건반",False)]):
    x=40+k*80
    p.append(f'<rect x="{x}" y="34" width="64" height="250" rx="8" fill="url(#g2-panel)" filter="url(#g2-sh)"/>')
    p.append(f'<text x="{x+32}" y="54" text-anchor="middle" class="c b w">{n}</text>')
    p.append(button(x+8,66,48,24,"SOLO",on,"#d48806"))
    p.append(button(x+8,98,48,24,"MUTE",False,RED))
    p.append(fader(x+32,132,130,0.55 if k!=1 else 0.0,30))
p.append(f'<path d="M152 66 V24 H330 C350 24 352 80 356 120" stroke="#d48806" stroke-width="2" stroke-dasharray="5 4" fill="none"/>')
p.append(f'<text x="200" y="300" text-anchor="middle" class="c">백킹 페이더를 내려 두어도 PFL이면 들린다</text>')
# 헤드폰
hx,hy=420,170
p.append(floor(hx,282,80))
p.append(f'<path d="M{hx-64} {hy+10} C{hx-64} {hy-90} {hx+64} {hy-90} {hx+64} {hy+10}" stroke="url(#g2-rubber)" stroke-width="12" fill="none" stroke-linecap="round"/>')
p.append(f'<path d="M{hx-56} {hy-40} C{hx-30} {hy-74} {hx+30} {hy-74} {hx+56} {hy-40}" stroke="#fff" stroke-opacity=".25" stroke-width="2" fill="none"/>')
for sx in (-1,1):
    p.append(f'<rect x="{hx+sx*64-20}" y="{hy-6}" width="40" height="64" rx="18" fill="url(#g2-plastic)" filter="url(#g2-sh)"/>')
    p.append(f'<rect x="{hx+sx*64-14}" y="{hy+2}" width="28" height="48" rx="13" fill="#2a2f36"/>')
p.append(f'<path d="M{hx+64} {hy+58} C{hx+80} {hy+80} {hx+96} {hy+100} {hx+110} {hy+120}" stroke="#1b1d20" stroke-width="2.4" fill="none"/>')
p.append(f'<text x="{hx}" y="{hy+96}" text-anchor="middle" class="l b">방송실 헤드폰</text>')
p.append(f'<text x="{hx}" y="{hy+114}" text-anchor="middle" class="c">솔로 누른 채널만 들린다</text>')
s34=svg(560,336,"채널 스트립 세 개(보컬 1, 백킹, 건반). 백킹의 SOLO 버튼만 노랗게 켜져 있고 페이더는 내려가 있다. 노란 점선이 오른쪽 방송실 헤드폰으로 이어진다. 솔로 누른 채널만 헤드폰으로 들리고, PFL이면 페이더를 내려 두어도 들린다",p)

body=('<div class="fg-row">'+
 cell(s52,"모으느냐, 묶느냐","서브그룹(group bus)과 DCA","서브그룹은 소리가 실제로 지나가 EQ·컴프를 걸 수 있다. DCA는 묶인 채널의 페이더 값에 DCA 값을 더할 뿐이라 소리가 지나가지 않는다(레슨 3-4).")+
 cell(s89,"드럼은 번호로 기억한다","드럼 채널 4개","킥, 스네어, 탐, 오버헤드처럼 자리마다 채널 번호를 정해 두면 그룹·DCA로 묶기 쉽다. 마이크 수와 번호는 교회마다 다르다.")+
 '</div><div class="fg-row">'+
 cell(s54,"어디서 떼어 듣나","PFL과 AFL","PFL은 페이더 앞에서 떼어 꺼 둔 채널도 들린다. AFL은 페이더와 팬을 지난 소리라 메인에 나가는 모양 그대로 듣는다(레슨 3-5).")+
 cell(s34,"메인은 그대로, 귀로만 확인","솔로(solo) 버튼과 헤드폰","솔로를 누른 채널만 방송실 헤드폰으로 듣는다. 예배 중 이상한 소리가 나면 PFL로 한 채널씩 들어 범인을 찾는다.")+
 '</div>')
html=page("G20","그림 G20 · 버스·DCA·솔로","그림 G20 · 버스·DCA·솔로 · 레슨 3-4, 3-5","여러 채널을 한 번에, 한 채널만 귀로","서브그룹과 DCA, 드럼 채널 번호, PFL과 AFL, 솔로 버튼과 헤드폰을 보여 준다.",body,"근거 게시글: A26, A28. 서브그룹·DCA(−8dB 예)는 레슨 3-4, 솔로·PFL·AFL은 레슨 3-5 원고를 따랐다. 드럼 마이크 배치는 일반적인 예다.",1280)
save("Fig2-G20-BusDCA.dc.html", html)
