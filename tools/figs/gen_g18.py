import sys, os, math, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *

GRN, PUR = "#1b8a4b", "#7b61ff"
def node(x, y, w, h, title, sub="", fill="url(#g2-card)", tc=INK, stroke="#d1d6db"):
    o=[f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{fill}" stroke="{stroke}" filter="url(#g2-sh2)"/>',
       f'<text x="{x+w/2}" y="{y+h/2+(-2 if sub else 5)}" text-anchor="middle" class="l b" style="fill:{tc}">{title}</text>']
    if sub: o.append(f'<text x="{x+w/2}" y="{y+h/2+15}" text-anchor="middle" class="c" style="fill:{tc}">{sub}</text>')
    return "".join(o)
def fx_unit(x, y, w=110, h=44, label="리버브"):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="url(#g2-panel)" filter="url(#g2-sh2)"/>'
            f'<rect x="{x+8}" y="{y+8}" width="{w*0.45}" height="{h-16}" rx="2" fill="#121c2b"/><text x="{x+8+w*0.225}" y="{y+h/2+4}" text-anchor="middle" class="c" style="fill:#5aa0ff;font-size:10px">{label}</text>'
            + knob(x+w*0.68, y+h/2, 8, 20) + knob(x+w*0.87, y+h/2, 8, -30))

# ---------- P50 센드와 리턴 ----------
p=[]
p.append(gpanel(10,10,540,316))
for i in range(4):
    p.append(node(24,34+i*50,90,40,f"보컬 {i+1}"))
    p.append(arrow(114,54+i*50,180,54+i*50,INK,1.6))
p.append(node(180,34,96,190,"채널 페이더","원음은 그대로"))
p.append(arrow(276,90,420,90,INK,2.6)); p.append(f'<text x="348" y="82" text-anchor="middle" class="c b">원음(드라이)</text>')
for i in range(4): p.append(f'<path d="M{276} {150+i*14} C320 {150+i*14} 320 260 352 262" stroke="{PUR}" stroke-width="1.4" fill="none" opacity=".8"/>')
p.append(f'<text x="300" y="146" class="c b" style="fill:{PUR}">복사본(센드)</text>')
p.append(node(300,262,110,40,"FX 버스","넷이 모인다",fill="#f3efff",tc=PUR,stroke=PUR))
p.append(arrow(410,282,430,282,PUR,1.8)); p.append(fx_unit(432,260,110,44))
p.append(f'<path d="M488 260 C488 200 470 160 470 136" stroke="{PUR}" stroke-width="2.4" fill="none"/>'); p.append(arrow(470,140,470,128,PUR,2.4))
p.append(f'<text x="494" y="200" class="c b" style="fill:{PUR}">리턴(웨트)</text>')
p.append(node(420,64,110,64,"메인","원음 + 잔향",fill="url(#g2-bar)",tc="#fff",stroke="#1b64da"))
s50=svg(560,336,"보컬 1~4 채널이 채널 페이더를 지나 원음(드라이)은 그대로 메인으로 간다. 동시에 각 채널의 복사본(센드)이 보라색 선으로 FX 버스에 모여 리버브 장비로 가고, 리버브를 거친 소리(웨트)가 리턴으로 메인에 더해진다",p)

# ---------- P87 인서트와 센드 비교 ----------
p=[]
for i,(y,title,sub) in enumerate([(10,"Insert · 채널에 끼운다","원음까지 이펙트를 지나간다. Mix로 섞는다"),(176,"Send/Return · 복사해 보내고 돌려받는다","원음은 그대로, 잔향만 더한다")]):
    p.append(gpanel(10,y,540,150,12))
    p.append(f'<text x="28" y="{y+28}" class="l b">{title}</text><text x="28" y="{y+46}" class="c">{sub}</text>')
    cy=y+100
    p.append(node(28,cy-20,80,40,"채널"))
    if i==0:
        p.append(arrow(108,cy,150,cy,INK,2.4)); p.append(fx_unit(152,cy-22,120,44,"이펙트"))
        p.append(arrow(272,cy,330,cy,INK,2.4)); p.append(node(332,cy-20,80,40,"페이더")); p.append(arrow(412,cy,452,cy,INK,2.4))
        p.append(node(454,cy-20,80,40,"메인",fill="url(#g2-bar)",tc="#fff",stroke="#1b64da"))
        p.append(f'<text x="212" y="{cy+40}" text-anchor="middle" class="c">GEQ · 컴프 · 디에서</text>')
    else:
        p.append(arrow(108,cy,170,cy,INK,2.4)); p.append(node(172,cy-20,80,40,"페이더")); p.append(arrow(252,cy,452,cy,INK,2.4))
        p.append(node(454,cy-20,80,40,"메인",fill="url(#g2-bar)",tc="#fff",stroke="#1b64da"))
        p.append(f'<path d="M262 {cy} V{cy-36} H300" stroke="{PUR}" stroke-width="1.8" fill="none"/>'); p.append(fx_unit(302,cy-58,110,44))
        p.append(f'<path d="M412 {cy-36} H440 V{cy-6}" stroke="{PUR}" stroke-width="1.8" fill="none"/>'); p.append(arrow(440,cy-14,452,cy-4,PUR,1.8))
        p.append(f'<text x="356" y="{cy+40}" text-anchor="middle" class="c">리버브 · 딜레이 · 여러 채널이 하나를 나눠 쓴다</text>')
s87=svg(560,336,"위: Insert. 채널, 이펙트, 페이더, 메인이 한 줄로 이어져 원음까지 이펙트를 지나간다. GEQ, 컴프, 디에서. 아래: Send/Return. 채널, 페이더, 메인 줄은 그대로이고 페이더 뒤에서 보라색 선으로 떼어 리버브를 지난 소리가 메인에 더해진다. 리버브, 딜레이",p)

# ---------- P88 드라이와 웨트 꼬리 3단계 ----------
p=[]
random.seed(4)
for i,(lvl,title,note) in enumerate([(0,"드라이만","말이 또렷하지만 메마르다"),(0.45,"웨트 조금","말 뒤에 짧은 꼬리"),(1.0,"웨트 많이","꼬리가 다음 말을 덮는다")]):
    y=10+i*106
    p.append(gpanel(10,y,540,96,10))
    p.append(f'<text x="28" y="{y+26}" class="l b">{title}</text><text x="28" y="{y+44}" class="c">{note}</text>')
    cy=y+56; x0=246
    pts=[]; tail=[]
    for k in range(0,296):
        x=x0+k
        word = 1.0 if (k<60 or 150<=k<210) else 0
        a = word*20*math.sin(2*math.pi*k/6)
        pts.append((x, cy-a))
        t1 = (k-60) if 60<=k<150 else ((k-210) if k>=210 else None)
        if lvl>0 and t1 is not None:
            amp=18*lvl*math.exp(-t1/(30+70*lvl))
            tail.append((x, amp*random.uniform(-1,1)))
        else: tail.append((x,0))
    p.append('<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in tail)[0:0]+'"/>' if False else "")
    if lvl>0:
        p.append('<path d="M'+" L".join(f"{a:.1f} {cy-b:.1f}" for a,b in tail)+f'" stroke="{PUR}" stroke-width="1" fill="none" opacity=".8"/>')
    p.append('<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f'" stroke="{INK}" stroke-width="1.4" fill="none"/>')
    p.append(f'<text x="{x0+30}" y="{y+90}" text-anchor="middle" class="c" style="font-size:10px">"은혜"</text><text x="{x0+180}" y="{y+90}" text-anchor="middle" class="c" style="font-size:10px">"로운"</text>')
    # 리턴 페이더 표시
    p.append(f'<rect x="204" y="{y+16}" width="30" height="66" rx="5" fill="url(#g2-panel)"/>')
    p.append(fader(219,y+22,54,lvl if lvl>0 else 0.02,20))
p.append(f'<text x="219" y="330" text-anchor="middle" class="c">리턴 페이더</text>')
s88=svg(560,336,"세 줄. 리턴 페이더를 아래, 중간, 위로 올렸을 때. 드라이만은 말이 끝나면 바로 끊겨 또렷하지만 메마르다. 웨트 조금은 말 뒤에 짧은 보라색 꼬리. 웨트 많이는 꼬리가 길어 다음 말을 덮는다",p)

# ---------- P49 프리·포스트 분기 ----------
p=[]
p.append(gpanel(10,10,540,316))
y=80
p.append(node(24,y-22,90,44,"입력·EQ"))
p.append(arrow(114,y,178,y,INK,2.4))
p.append(f'<circle cx="150" cy="{y}" r="6" fill="{GRN}"/>')
p.append(f'<path d="M150 {y} V{y+70}" stroke="{GRN}" stroke-width="2.6"/>'); p.append(arrow(150,y+60,150,y+76,GRN,2.6))
p.append(node(100,y+78,100,40,"모니터","페이더 앞(pre)",fill="#e8f6ee",tc=GRN,stroke=GRN))
p.append(f'<rect x="180" y="{y-40}" width="60" height="80" rx="6" fill="url(#g2-panel)" filter="url(#g2-sh2)"/>'); p.append(fader(210,y-32,64,0.7,28))
p.append(f'<text x="210" y="{y-48}" text-anchor="middle" class="c">페이더</text>')
p.append(arrow(240,y,420,y,INK,2.4))
p.append(f'<circle cx="290" cy="{y}" r="6" fill="{PUR}"/>')
p.append(f'<path d="M290 {y} V{y+70}" stroke="{PUR}" stroke-width="2.6"/>'); p.append(arrow(290,y+60,290,y+76,PUR,2.6))
p.append(node(240,y+78,100,40,"리버브(FX)","페이더 뒤(post)",fill="#f3efff",tc=PUR,stroke=PUR))
p.append(node(422,y-22,110,44,"메인",fill="url(#g2-bar)",tc="#fff",stroke="#1b64da"))
# 페이더를 내리면
p.append(f'<rect x="24" y="214" width="512" height="100" rx="10" fill="#f9fafb" stroke="#e5e8eb"/>')
p.append(f'<text x="40" y="238" class="l b">페이더를 내리면</text>')
res=[(40,"메인","작아진다",ACT,0.3),(200,"모니터","그대로",GRN,1.0),(360,"리버브","같이 줄어든다",PUR,0.3)]
for x,n,r,c,lv in res:
    p.append(f'<text x="{x}" y="264" class="c b" style="fill:{c}">{n}</text>')
    p.append(f'<rect x="{x}" y="274" width="140" height="12" rx="6" fill="#e5e8eb"/><rect x="{x}" y="274" width="{140*lv:.0f}" height="12" rx="6" fill="{c}"/>')
    p.append(f'<text x="{x}" y="304" class="c">{r}</text>')
s49=svg(560,336,"채널 길: 입력·EQ, 페이더, 메인. 페이더 앞 초록 점에서 모니터로 갈래가 나가고, 페이더 뒤 보라 점에서 리버브로 갈래가 나간다. 아래: 페이더를 내리면 메인은 작아지고, 모니터는 그대로, 리버브는 같이 줄어든다",p)

body=('<div class="fg-row">'+
 cell(s50,"리버브 하나를 여럿이 나눠 쓴다","센드(send)와 리턴(return)","채널마다 복사본을 FX 버스로 보내고, 리버브를 거친 잔향(웨트)만 리턴으로 돌려받아 원음(드라이)에 더한다(레슨 2-8).")+
 cell(s87,"끼우는 길과 보내는 길","Insert와 Send/Return","Insert는 원음까지 이펙트를 지나가 채널 하나에만 걸린다. Send/Return은 원음을 그대로 두고 잔향만 더한다.")+
 '</div><div class="fg-row">'+
 cell(s88,"잔향은 꼬리의 길이다","드라이(dry)와 웨트(wet)","리턴 페이더를 올릴수록 말 뒤 꼬리가 길어진다. 너무 많으면 다음 말을 덮어 설교가 흐려진다.")+
 cell(s49,"어디서 떼느냐가 결과를 바꾼다","페이더 앞(pre)과 뒤(post)","모니터는 페이더 앞에서 떼어 메인을 바꿔도 흔들리지 않는다. 리버브는 페이더 뒤에서 떼어 원음과 비율이 유지된다(레슨 3-3).")+
 '</div>')
html=page("G18","그림 G18 · FX와 분기","그림 G18 · FX와 분기 · 레슨 2-8, 3-3","잔향은 따로 보내서 섞는다","센드와 리턴, Insert와의 차이, 드라이와 웨트, 페이더 앞과 뒤의 갈래를 보여 준다.",body,"근거 게시글: A23, A24, A25. 용어와 동작은 레슨 2-8(Insert와 Send), 3-3(센드 탭) 원고를 따랐다. 보라색은 FX, 초록은 모니터 갈래다.",1280)
save("Fig2-G18-FX.dc.html", html)
