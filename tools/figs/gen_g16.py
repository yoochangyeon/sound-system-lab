import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *

def mixer_box(x, y, w=90, h=50):
    o=[floor(x+w/2,y+h+5,w*0.6), f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="url(#g2-panel)" filter="url(#g2-sh2)"/>']
    for i in range(5): o.append(fader(x+12+i*16, y+12, h-22, [0.6,0.4,0.7,0.5,0.3][i], 9))
    return "".join(o)
def spk_side(x, y, s=1.0, face=1):
    """옆에서 본 스피커(앞면이 face 방향)."""
    o=[f'<g transform="translate({x},{y}) scale({s*face},{s})">', floor(0,62,30) if False else "",
       '<rect x="-22" y="-36" width="44" height="72" rx="4" fill="url(#g2-cab-h)" />' if False else '<rect x="-22" y="-36" width="44" height="72" rx="4" fill="url(#g2-cab)"/>',
       '<rect x="18" y="-32" width="5" height="64" rx="2" fill="#4a5058"/>', '</g>']
    return "".join(o)

# ---------- P56 하울링 원인 세 갈래 ----------
p=[]
p.append(gpanel(10,10,540,316))
p.append(f'<rect x="220" y="26" width="120" height="44" rx="22" fill="url(#g2-red)" filter="url(#g2-sh2)"/><text x="280" y="54" text-anchor="middle" class="l b w">하울링</text>')
cols=[(28,"1 자리","스피커 소리가 마이크 앞으로 간다"),(204,"2 반사","벽·유리·천장에서 되돌아온다"),(380,"3 게인·EQ 과다","너무 키우거나 한 높이를 올렸다")]
for i,(x,t,sub) in enumerate(cols):
    p.append(f'<path d="M280 70 C280 92 {x+76} 86 {x+76} 104" stroke="{RED}" stroke-width="2" fill="none"/>')
    p.append(f'<rect x="{x}" y="104" width="152" height="160" rx="10" fill="url(#g2-card)" stroke="#e5e8eb" filter="url(#g2-sh2)"/>')
    p.append(f'<text x="{x+76}" y="286" text-anchor="middle" class="l b">{t}</text><text x="{x+76}" y="304" text-anchor="middle" class="c">{sub}</text>')
# 1 자리: 스피커가 마이크를 향함
p.append(spk_side(60,180,0.7,1)); p.append(mic58(116,180,180,0.36))
p.append(arrow(80,180,112,180,RED,2.4))
# 2 반사: 벽
p.append(f'<rect x="336" y="116" width="12" height="136" fill="url(#g2-wood)"/>')
p.append(spk_side(232,220,0.6,1)); p.append(mic58(244,140,180,0.32))
p.append(arrow(250,214,328,170,RED,2)); p.append(arrow(330,166,262,144,RED,2))
# 3 게인·EQ: 노브 최대 + 솟은 EQ
p.append(f'<rect x="400" y="118" width="112" height="132" rx="8" fill="url(#g2-panel)"/>')
p.append(knob(430,150,14,140)); p.append(f'<text x="430" y="180" text-anchor="middle" class="c w" style="font-size:10px">GAIN</text>')
p.append(f'<rect x="452" y="134" width="52" height="40" rx="4" fill="#0f1621"/>')
p.append('<path d="M454 164 L470 164 C476 164 478 140 480 140 C482 140 484 164 490 164 L502 164" stroke="#ff6b6b" stroke-width="2" fill="none"/>')
p.append(fader(456,196,46,0.95,30))
s56=svg(560,336,"가운데 위 빨간 하울링에서 세 갈래. 1 자리: 스피커가 마이크 앞을 향해 소리가 마이크로 들어간다. 2 반사: 스피커 소리가 벽에 맞고 마이크로 되돌아온다. 3 게인·EQ 과다: 게인 노브를 끝까지, EQ 한 높이를 솟게, 페이더를 꼭대기까지 올렸다",p)

# ---------- P99 날씨와 방 ----------
p=[]
p.append(gpanel(10,10,262,264)); p.append(gpanel(288,10,262,264))
for i,(x,title,people,hum) in enumerate([(10,"리허설 · 텅 빈 예배당",0,"건조"),(288,"예배 · 사람이 가득",1,"습함")]):
    p.append(f'<text x="{x+131}" y="38" text-anchor="middle" class="l b">{title}</text>')
    p.append(f'<rect x="{x+20}" y="54" width="222" height="160" rx="6" fill="url(#g2-floor)" stroke="#d1d6db"/>')
    for r in range(4):
        for c in range(5):
            p.append(f'<rect x="{x+34+c*42}" y="{120+r*22}" width="34" height="10" rx="3" fill="url(#g2-wood-h)" opacity=".7"/>')
            if people: p.append(f'<circle cx="{x+51+c*42}" cy="{112+r*22}" r="7" fill="url(#g2-skin)" stroke="#c9917a" stroke-width=".8"/>')
    for k in range(3):
        r=24+k*20
        p.append(f'<path d="M{x+40+r} 62 A{r} {r} 0 0 1 {x+40} {62+r}" stroke="{ACT}" stroke-width="{2-k*0.5}" fill="none" opacity="{0.8 if not people else 0.8-k*0.3}"/>')
    p.append(f'<text x="{x+131}" y="240" text-anchor="middle" class="c">{"울림이 오래 남는다" if not people else "사람과 옷이 소리를 먹는다"}</text>')
    p.append(f'<text x="{x+131}" y="260" text-anchor="middle" class="c">{"온도·습도도 그날그날 다르다" if not people else "온도·습도도 올라간다"}</text>')
p.append(f'<text x="280" y="302" text-anchor="middle" class="l b" style="fill:{RED}">어제 괜찮던 설정이 오늘 울 수 있다</text>')
p.append(f'<text x="280" y="322" text-anchor="middle" class="c">예배 전 링아웃을 그날 다시 한다</text>')
s99=svg(560,336,"두 장면. 왼쪽 리허설 때 텅 빈 예배당은 울림이 오래 남는다. 오른쪽 예배 때 사람이 가득하면 사람과 옷이 소리를 먹고 온도와 습도도 올라간다. 어제 괜찮던 설정이 오늘 울 수 있으니 예배 전 링아웃을 그날 다시 한다",p)

# ---------- P55a 돌 때마다 커지는 고리와 미터 ----------
p=[]
p.append(gpanel(10,10,540,316))
CX,CY,R=200,170,110
p.append(mic58(CX-R,CY,-90,0.42)); p.append(spk_side(CX+R,CY,0.7,-1))
p.append(mixer_box(CX-45,CY-R-28,90,48))
p.append(f'<text x="{CX-R}" y="{CY+82}" text-anchor="middle" class="c">마이크</text><text x="{CX+R}" y="{CY+60}" text-anchor="middle" class="c">스피커</text><text x="{CX}" y="{CY-R+40}" text-anchor="middle" class="c">믹서</text>')
for k,(w,op) in enumerate([(1.4,.35),(2.6,.55),(4,.8),(6,1)]):
    r=R-58+k*9
    p.append(f'<circle cx="{CX}" cy="{CY}" r="{r}" fill="none" stroke="{RED}" stroke-width="{w}" opacity="{op}" stroke-dasharray="{8+k*4} 6"/>')
p.append(arrow(CX+20,CY+R-24,CX-20,CY+R-24,RED,2.4))
p.append(f'<text x="{CX}" y="{CY+6}" text-anchor="middle" class="l b" style="fill:{RED}">돌 때마다</text><text x="{CX}" y="{CY+24}" text-anchor="middle" class="l b" style="fill:{RED}">더 커진다</text>')
# 미터 4번
for i in range(4):
    mx=380+i*40; lv=[0.3,0.5,0.75,1.0][i]
    p.append(f'<rect x="{mx}" y="60" width="24" height="200" rx="4" fill="url(#g2-panel)"/>')
    for s in range(14):
        on=s/14<lv; col="#ff4d4f" if s>=11 else ("#ffc53d" if s>=8 else "#52c41a")
        p.append(f'<rect x="{mx+4}" y="{252-s*14}" width="16" height="10" rx="2" fill="{col}" opacity="{1 if on else .15}"/>')
    p.append(f'<text x="{mx+12}" y="282" text-anchor="middle" class="c">{i+1}바퀴</text>')
p.append(f'<text x="440" y="44" text-anchor="middle" class="c b" style="fill:{RED}">미터가 빨간 칸까지 오른다</text>')
s55a=svg(560,336,"왼쪽: 마이크, 믹서, 스피커를 잇는 고리. 빨간 고리 선이 바깥으로 갈수록 굵어져 돌 때마다 더 커진다. 오른쪽: 1바퀴부터 4바퀴까지 미터가 초록에서 노랑, 빨강 칸까지 차오른다",p)

# ---------- P55b 정상 흐름과 고리 ----------
p=[]
for i,(y,title,loop) in enumerate([(10,"정상 · 한 방향으로만 간다",False),(176,"하울링 · 다시 마이크로 돌아온다",True)]):
    p.append(gpanel(10,y,540,150,12))
    p.append(f'<text x="28" y="{y+28}" class="l b" style="fill:{RED if loop else INK}">{title}</text>')
    cy=y+92
    p.append(mic58(80,cy,180,0.4)); p.append(f'<circle cx="46" cy="{cy}" r="12" fill="url(#g2-skin)" stroke="#c9917a"/>')
    p.append(arrow(130,cy,190,cy,ACT,2.4)); p.append(mixer_box(196,cy-24,90,48)); p.append(arrow(292,cy,352,cy,ACT,2.4))
    p.append(spk_side(380,cy,0.6,1))
    p.append(arrow(400,cy,470,cy,ACT,2.4))
    for r in range(3): p.append(f'<circle cx="{494+r*16}" cy="{cy}" r="7" fill="url(#g2-skin)" stroke="#c9917a" stroke-width=".8"/>')
    p.append(f'<text x="510" y="{cy+26}" text-anchor="middle" class="c">회중석</text>')
    if loop:
        p.append(f'<path d="M370 {cy-30} C330 {y+24} 120 {y+24} 80 {cy-20}" stroke="{RED}" stroke-width="3" fill="none"/>')
        p.append(arrow(92,cy-34,80,cy-20,RED,3))
        p.append(f'<text x="226" y="{y+50}" text-anchor="middle" class="c b" style="fill:{RED}">스피커 소리가 마이크로 다시</text>')
s55b=svg(560,336,"위: 정상 흐름. 목소리가 마이크, 믹서, 스피커를 거쳐 회중석으로 한 방향으로만 간다. 아래: 하울링. 스피커 소리가 빨간 화살표로 마이크에 다시 들어가 고리가 생긴다",p)

body=('<div class="fg-row">'+
 cell(s56,"원인은 세 갈래다","하울링 원인","스피커와 마이크 자리, 벽·유리의 반사, 너무 높은 게인과 EQ가 흔한 원인이다. 자리부터 보고, EQ는 마지막에 쓴다(레슨 1-5, 2-4).")+
 cell(s99,"방은 날마다 다르다","사람과 날씨","같은 설정이라도 사람이 차면 소리가 먹히고, 온도와 습도도 바뀐다. 그날 리허설에서 다시 확인한다.")+
 '</div><div class="fg-row">'+
 cell(s55a,"한 바퀴 돌 때마다 커진다","피드백(feedback) 고리","스피커 소리가 마이크로 들어가 다시 키워져 나간다. 이 고리를 돌 때마다 특정 높이의 소리가 커진다(레슨 1-5).")+
 cell(s55b,"정상 길과 비교해 본다","정상 흐름과 고리","소리는 원래 마이크에서 회중석으로 한 방향으로만 간다. 스피커 소리가 마이크로 되돌아오는 순간 고리가 생긴다.")+
 '</div>')
html=page("G16","그림 G16 · 하울링이 생기는 까닭","그림 G16 · 하울링이 생기는 까닭 · 레슨 1-5, 2-4","하울링은 소리가 도는 고리다","하울링의 세 원인, 날마다 달라지는 방, 커지는 고리, 정상 흐름과의 비교를 보여 준다.",body,"근거 게시글: A31, B17, B18. 고리와 원인은 레슨 1-5, 2-4 원고를 따랐다. 사람·날씨 칸은 게시글(B18)의 내용을 일반적인 수준으로만 옮겼다.",1280)
save("Fig2-G16-HowlWhy.dc.html", html)
