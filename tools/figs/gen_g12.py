import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *

# 아날로그식 채널 한 줄(위→아래). 각 칸: (이름, 높이, 그리기 함수)
def strip(x, y, w=86, hi=None, s=1.0, labels=True):
    """채널 스트립. hi=밝힐 칸 번호(0~3). 반환: svg 조각, 칸별 (y0,y1)."""
    o=[f'<rect x="{x}" y="{y}" width="{w}" height="{300*s}" rx="6" fill="url(#g2-panel)" filter="url(#g2-sh)"/>']
    cx=x+w/2
    secs=[(y, y+70*s),(y+70*s, y+150*s),(y+150*s, y+200*s),(y+200*s, y+300*s)]
    # 0 입력: 게인 노브 + 48V·Ø·HPF 버튼
    o.append(knob(cx, y+22*s, 11*s, -10))
    for i,lab in enumerate(["48V","Ø","HPF"]):
        bw=(w-16)/3
        o.append(button(x+6+i*(bw+2), y+44*s, bw, 16*s, lab, False))
    # 1 EQ: 노브 넷
    for i,c in enumerate(["#e9a23b","#2fb36b","#2fb36b","#3d7cf0"]):
        ky=y+(82+i*18)*s
        o.append(f'<circle cx="{cx}" cy="{ky}" r="{7*s}" fill="url(#g2-knob)"/><circle cx="{cx}" cy="{ky}" r="{7*s}" fill="none" stroke="{c}" stroke-width="1.6"/>')
    # 2 보내기·팬
    o.append(knob(x+w*0.3, y+170*s, 8*s, 20)); o.append(knob(x+w*0.7, y+170*s, 8*s, -30)); o.append(knob(cx, y+188*s, 7*s, 0))
    # 3 뮤트·페이더
    o.append(button(x+10, y+206*s, w-20, 15*s, "MUTE", False))
    o.append(fader(cx, y+228*s, 64*s, 0.65, w*0.42))
    if hi is not None:
        a,b=secs[hi]
        o.append(f'<rect x="{x-4}" y="{a-1}" width="{w+8}" height="{b-a+2}" rx="6" fill="none" stroke="{ACT}" stroke-width="3"/>')
        o.append(f'<rect x="{x}" y="{y}" width="{w}" height="{a-y}" fill="#ffffff" opacity=".55"/>' if a>y else "")
        o.append(f'<rect x="{x}" y="{b}" width="{w}" height="{y+300*s-b}" rx="0" fill="#ffffff" opacity=".55"/>' if b<y+300*s else "")
    return "".join(o), secs

# ---------- P30 채널 스트립, 지금 칸 강조 ----------
p=[]
names=[("입력","게인·48V·Ø·HPF"),("EQ","높이별 크기"),("보내기·팬","모니터·좌우"),("끄기·페이더","메인으로 보낼 크기")]
for i,(n,sub) in enumerate(names):
    x=20+i*136
    sv,secs=strip(x,24,86,hi=i,s=0.86)
    p.append(sv)
    p.append(badge3(x+43,12+4,i+1))
    p.append(f'<text x="{x+43}" y="306" text-anchor="middle" class="l b" style="fill:{ACT}">{n}</text><text x="{x+43}" y="324" text-anchor="middle" class="c">{sub}</text>')
    if i<3: p.append(arrow(x+96,150,x+126,150,DEC,1.6))
s30=svg(560,334,"같은 채널 한 줄을 네 번 그렸다. 위에서 아래로 칸 하나씩 파랗게 밝힌다. 1 입력: 게인 노브와 48V, 극성, HPF 버튼. 2 EQ 노브 넷. 3 보내기와 팬 노브. 4 끄기 버튼과 페이더",p)

# ---------- P48 놓인 순서와 소리 순서 ----------
p=[]
p.append(gpanel(10,10,200,316))
sv,_=strip(62,26,96,None,0.9); p.append(sv)
p.append(f'<text x="110" y="318" text-anchor="middle" class="c">놓인 순서(위 → 아래)</text>')
for j,(lab,yy) in enumerate([("게인",46),("EQ",112),("보내기",180),("팬",196),("페이더",262)]):
    p.append(f'<text x="56" y="{yy}" text-anchor="end" class="c">{lab}</text>')
p.append(gpanel(226,10,324,316))
p.append(f'<text x="246" y="38" class="l b">소리가 지나는 순서</text>')
nodes=[("입력 · 게인","극성도 여기",False),("EQ · 컴프","채널 처리",False),("페이더 앞","모니터를 여기서 뗀다",True),("페이더","메인으로 보낼 크기",False),("페이더 뒤","리버브(FX)를 여기서 뗀다",True)]
for k,(a,b,tap) in enumerate(nodes):
    yy=56+k*52
    if tap:
        p.append(f'<rect x="262" y="{yy}" width="180" height="40" rx="20" fill="#eef4ff" stroke="{ACT}" stroke-dasharray="4 3"/>')
        p.append(arrow(442,yy+20,476,yy+20,ACT,2)); p.append(f'<text x="480" y="{yy+25}" class="c b" style="fill:{ACT}">{"모니터" if k==2 else "FX"}</text>')
    else:
        p.append(f'<rect x="262" y="{yy}" width="180" height="40" rx="8" fill="url(#g2-card)" stroke="#d1d6db" filter="url(#g2-sh2)"/>')
    p.append(f'<text x="276" y="{yy+18}" class="l b">{a}</text><text x="276" y="{yy+33}" class="c">{b}</text>')
    if k<4: p.append(arrow(352,yy+40,352,yy+52,INK,1.6))
p.append(f'<text x="246" y="318" class="c">보내기 노브는 위에 있어도 소리는 따로 뗀다</text>')
s48=svg(560,336,"왼쪽: 채널 한 줄에 위에서 아래로 게인, EQ, 보내기, 팬, 페이더가 놓여 있다. 오른쪽: 소리는 입력·게인, EQ·컴프, 페이더 앞(모니터를 뗀다), 페이더, 페이더 뒤(FX를 뗀다) 순서로 지난다. 노브가 놓인 자리와 소리가 지나는 순서는 다르다",p)

# ---------- P31 EQ 노브 묶음 ----------
p=[]
p.append(f'<rect x="20" y="20" width="150" height="300" rx="8" fill="url(#g2-panel)" filter="url(#g2-sh)"/>')
rows=[("HIGH",[("GAIN",20)],"#e9a23b"),("MID 1",[("FREQ",-40),("GAIN",0)],"#2fb36b"),("MID 2",[("FREQ",30),("GAIN",-30)],"#2fb36b"),("LOW",[("GAIN",-10)],"#3d7cf0")]
for i,(n,ks,c) in enumerate(rows):
    yy=58+i*70
    p.append(f'<text x="34" y="{yy-24}" class="c b" style="fill:{c}">{n}</text>')
    for j,(kl,ang) in enumerate(ks):
        kx=70+j*56 if len(ks)>1 else 95
        p.append(knob(kx,yy,15,ang)); p.append(f'<circle cx="{kx}" cy="{yy}" r="18" fill="none" stroke="{c}" stroke-width="1.5"/>')
        p.append(f'<text x="{kx}" y="{yy+32}" text-anchor="middle" class="c w" style="font-size:10px">{kl}</text>')
p.append(f'<rect x="24" y="90" width="142" height="136" rx="8" fill="none" stroke="{ACT}" stroke-width="2.5"/>')
def mini(x,y,title,shift,gain):
    p.append(gpanel(x,y,350,140,10))
    p.append(f'<text x="{x+16}" y="{y+24}" class="l b">{title}</text>')
    bx,by,bw,bh=x+20,y+40,310,80
    p.append(f'<path d="M{bx} {by+bh/2} H{bx+bw}" stroke="#d1d6db"/>')
    for k,(sh,g,col,dash) in enumerate([(0,30,DEC,"4 3"),(shift,gain,ACT,None)]):
        pts=[]
        for t in range(0,bw+1,3):
            u=(t-bw/2-sh)/34; pts.append((bx+t, by+bh/2-g*math.exp(-u*u)))
        p.append('<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f'" stroke="{col}" stroke-width="{2.6 if dash is None else 1.6}" fill="none"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>')
mini(196,20,"FREQ를 돌리면 종이 옆으로 간다",80,30)
p.append(arrow(390,120,460,120,ACT,2))
mini(196,180,"GAIN을 돌리면 종이 위아래로",0,-30)
p.append(arrow(371,232,371,262,ACT,2))
p.append(f'<text x="180" y="318" class="c">하이·로우는 노브 하나(크기), 미드는 둘(높이와 크기)</text>' if False else "")
s31=svg(560,334,"왼쪽: EQ 노브 묶음. HIGH 노브 하나, MID 1과 MID 2는 FREQ와 GAIN 두 개씩, LOW 노브 하나. 미드 칸이 파랗게 묶여 있다. 오른쪽 위: FREQ를 돌리면 종 모양이 옆으로 옮겨 간다. 오른쪽 아래: GAIN을 돌리면 종이 위로 솟거나 아래로 파인다",p)

# ---------- P83 휴대폰 EQ에서 콘솔 노브로 ----------
p=[]
p.append(floor(110,318,80))
p.append(f'<rect x="40" y="20" width="150" height="294" rx="24" fill="url(#g2-plastic)" filter="url(#g2-sh)"/><rect x="48" y="30" width="134" height="274" rx="18" fill="#f9fafb"/>')
p.append(f'<rect x="96" y="36" width="38" height="8" rx="4" fill="#1b1d20"/>')
p.append(f'<text x="115" y="70" text-anchor="middle" class="l b">이퀄라이저</text>')
bands=[("저음",0.72,"#3d7cf0"),("중음",0.45,"#2fb36b"),("고음",0.62,"#e9a23b")]
for i,(n,v,c) in enumerate(bands):
    sx=72+i*43
    p.append(f'<rect x="{sx-2}" y="90" width="4" height="170" rx="2" fill="#d1d6db"/><rect x="{sx-2}" y="{90+170*(1-v)}" width="4" height="{170*v}" rx="2" fill="{c}"/>')
    p.append(f'<circle cx="{sx}" cy="{90+170*(1-v)}" r="9" fill="#fff" stroke="{c}" stroke-width="2" filter="url(#g2-sh2)"/>')
    p.append(f'<text x="{sx}" y="282" text-anchor="middle" class="c">{n}</text>')
p.append(f'<rect x="350" y="40" width="140" height="250" rx="8" fill="url(#g2-panel)" filter="url(#g2-sh)"/>')
for i,(n,ang,c) in enumerate([("HIGH",15,"#e9a23b"),("MID",-15,"#2fb36b"),("LOW",30,"#3d7cf0")]):
    yy=88+i*76
    p.append(knob(420,yy,20,ang)); p.append(f'<circle cx="420" cy="{yy}" r="24" fill="none" stroke="{c}" stroke-width="2"/>')
    p.append(f'<text x="420" y="{yy+40}" text-anchor="middle" class="c w" style="font-size:11px">{n}</text>')
for (a,b,c) in [(160,240,"#3d7cf0"),(118,164,"#2fb36b"),(76,88,"#e9a23b")]:
    p.append(f'<path d="M{a+90-a+a*0+ (0)} 0" />' if False else "")
p.append(arrow(206,180,330,96,"#e9a23b",1.6,"5 4")); p.append(arrow(206,180,330,164,"#2fb36b",1.6,"5 4")); p.append(arrow(206,180,330,240,"#3d7cf0",1.6,"5 4"))
p.append(f'<text x="268" y="332" text-anchor="middle" class="c">휴대폰 막대를 올리면 → 콘솔 노브를 오른쪽으로 돌린 것과 같다</text>')
s83=svg(560,340,"왼쪽 휴대폰 이퀄라이저 화면에 저음, 중음, 고음 막대 셋. 오른쪽 콘솔 EQ의 HIGH, MID, LOW 노브. 같은 색끼리 점선으로 이어진다. 막대를 올리는 것은 노브를 오른쪽으로 돌리는 것과 같다",p)

body=('<div class="fg-row">'+
 cell(s30,"채널 한 줄은 위에서 아래로 읽는다","채널 스트립(channel strip)","입력에서 시작해 EQ, 보내기, 페이더로 내려온다. 처음 보는 콘솔도 이 네 칸만 찾으면 된다(레슨 3-1).")+
 cell(s48,"놓인 자리와 소리 길은 다르다","놓인 순서와 소리 순서","모니터 보내기는 페이더 앞에서, 리버브는 페이더 뒤에서 뗀다. 그래서 회중석 페이더를 움직여도 연주자 모니터는 흔들리지 않는다(레슨 3-3).")+
 '</div><div class="fg-row">'+
 cell(s31,"미드는 노브가 두 개다","EQ 노브 묶음","미드는 어느 높이(FREQ)를 얼마나(GAIN) 바꿀지 두 노브로 정한다. 하이·로우는 셸프라 크기 노브 하나다.")+
 cell(s83,"휴대폰 EQ와 같은 일을 한다","휴대폰 EQ에서 콘솔 노브로","휴대폰의 저음·중음·고음 막대가 콘솔의 LOW·MID·HIGH 노브다. 모양만 막대에서 노브로 바뀌었다.")+
 '</div>')
html=page("G12","그림 G12 · 채널 스트립","그림 G12 · 채널 스트립 · 레슨 3-1, 3-3, 2-2","채널 한 줄에 소리의 길이 들어 있다","채널 스트립의 네 칸, 놓인 순서와 소리 순서, EQ 노브, 휴대폰 EQ와의 짝을 보여 준다.",body,"근거 게시글: A17, A18, A20, A21. 탭 위치는 레슨 3-3, Q와 셸프는 레슨 2-2 원고를 따랐다. 콘솔은 특정 기종이 아닌 일반형이다.",1280)
save("Fig2-G12-Strip.dc.html", html)
