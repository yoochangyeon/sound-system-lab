import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *

def cable(x1, y, x2, h=10): return f'<rect x="{x1}" y="{y-h/2}" width="{x2-x1}" height="{h}" fill="url(#g2-rubber)"/>'

def jack(x, y, s=1.0, rings=1, body="url(#g2-metal)"):
    """6.35mm/3.5mm 잭 플러그 옆모습. (x,y)=케이블이 들어오는 쪽, 오른쪽으로 뻗는다."""
    o=[f'<g transform="translate({x},{y}) scale({s})">']
    o.append('<path d="M0 -7 L22 -10 L22 10 L0 7 Z" fill="url(#g2-rubber)"/>')
    o.append(f'<rect x="22" y="-14" width="56" height="28" rx="3" fill="{body}"/>')
    o.append('<rect x="24" y="-10" width="52" height="1.4" fill="#fff" opacity=".5"/>')
    for k in range(6): o.append(f'<rect x="{30+k*4}" y="-14" width="1" height="28" fill="#000" opacity=".18"/>')
    o.append('<rect x="78" y="-7" width="40" height="14" fill="url(#g2-metal)"/>')
    if rings==2: o.append('<rect x="100" y="-7" width="3" height="14" fill="#141517"/><rect x="108" y="-7" width="3" height="14" fill="#141517"/>')
    else: o.append('<rect x="106" y="-7" width="3" height="14" fill="#141517"/>')
    o.append('<path d="M118 -7 L124 -7 Q132 0 124 7 L118 7 Z" fill="url(#g2-metal)"/>')
    o.append('<rect x="80" y="-4" width="36" height="1.2" fill="#fff" opacity=".6"/>')
    o.append('</g>')
    return "".join(o)

def xlr(x, y, s=1.0, male=True):
    o=[f'<g transform="translate({x},{y}) scale({s})">']
    o.append('<path d="M0 -8 L26 -12 L26 12 L0 8 Z" fill="url(#g2-rubber)"/>')
    o.append('<rect x="26" y="-17" width="84" height="34" rx="3" fill="url(#g2-metal)"/>')
    o.append('<rect x="28" y="-11" width="80" height="1.6" fill="#fff" opacity=".55"/>')
    o.append('<rect x="80" y="-17" width="10" height="4" rx="1" fill="#1d1f22"/>')
    if male:
        for k,yy in enumerate((-7,0,7)): o.append(f'<rect x="110" y="{yy-1.6}" width="12" height="3.2" rx="1.6" fill="url(#g2-metal)"/>')
    o.append('<ellipse cx="110" cy="0" rx="3" ry="16" fill="#17181b"/>')
    o.append('</g>')
    return "".join(o)

# ---------- P28 밸런스 선 ----------
p=[]
# 단면
p.append(gpanel(10,10,150,150))
cx,cy=85,82
p.append(f'<circle cx="{cx}" cy="{cy}" r="52" fill="url(#g2-rubber)"/><circle cx="{cx}" cy="{cy}" r="42" fill="url(#g2-metal)"/>')
for a in range(0,360,12):
    t=math.radians(a); p.append(f'<path d="M{cx+38*math.cos(t):.1f} {cy+38*math.sin(t):.1f} L{cx+43*math.cos(t+0.15):.1f} {cy+43*math.sin(t+0.15):.1f}" stroke="#6b7178" stroke-width="1"/>')
p.append(f'<circle cx="{cx}" cy="{cy}" r="36" fill="#f2f4f6"/>')
p.append(f'<circle cx="{cx-14}" cy="{cy}" r="12" fill="url(#g2-red)"/><circle cx="{cx+14}" cy="{cy}" r="12" fill="url(#g2-white)" stroke="#9aa0a7"/>')
p.append(f'<circle cx="{cx-14}" cy="{cy}" r="5" fill="url(#g2-gold)"/><circle cx="{cx+14}" cy="{cy}" r="5" fill="url(#g2-gold)"/>')
p.append(f'<text x="85" y="152" text-anchor="middle" class="c">잘라 본 선</text>')
for (bx,by,n,t,tx) in [(40,26,1,"겉 피복",""),(150,40,2,"차폐 그물",""),(55,120,3,"신호 줄 두 개","")]:
    pass
p.append(f'<text x="22" y="30" class="c">겉 피복</text><text x="100" y="30" class="c">차폐 그물</text>')
p.append(f'<path d="M126 34 L116 50" stroke="{MUT}"/>')
# 3단계 파형
def wave(x0, y0, w, amp, inv=False, noise=0, col=INK):
    pts=[]
    for k in range(0,w+1,2):
        v=math.sin(2*math.pi*k/40)*(-1 if inv else 1)*amp
        v+= noise*(math.sin(2*math.pi*k/9)*0.6+math.sin(2*math.pi*k/5.3)*0.4)
        pts.append((x0+k,y0-v))
    return '<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f'" stroke="{col}" stroke-width="1.8" fill="none"/>'
X=[180,310,440]; titles=["1 하나는 뒤집어 보낸다","2 같은 잡음이 둘에 탄다","3 다시 뒤집어 합친다"]
p.append(gpanel(170,10,380,300))
for i,(x,t) in enumerate(zip(X,titles)):
    p.append(badge3(x+50,32,t.split(" ",1)[0]))
    lines=t.split(" ",1)[1]
    p.append(f'<text x="{x+50}" y="54" text-anchor="middle" class="c">{lines}</text>')
p.append(f'<text x="180" y="96" class="c" style="fill:#cc272e">빨강(+)</text><text x="180" y="186" class="c" style="fill:{MUT}">하양(−)</text>')
p.append(wave(185,130,90,18,col="#cc272e")); p.append(wave(185,220,90,18,inv=True,col="#6b7684"))
p.append(wave(315,130,90,18,noise=7,col="#cc272e")); p.append(wave(315,220,90,18,inv=True,noise=7,col="#6b7684"))
p.append(f'<path d="M318 250 l8 -14 l8 14 Z" fill="#fe8c00"/><text x="340" y="252" class="c" style="fill:#fe8c00">잡음</text>')
p.append(wave(445,130,90,18,noise=7,col="#cc272e")); p.append(wave(445,220,90,18,inv=False,noise=-7,col="#6b7684"))

p.append(arrow(490,150,490,168,MUT,1.4)); p.append(arrow(490,240,490,258,MUT,1.4))
p.append(wave(445,286,90,26,col=ACT))
p.append(f'<text x="360" y="292" text-anchor="end" class="c b" style="fill:{ACT}">소리는 두 배, 잡음은 사라진다 →</text>')
s28=svg(560,320,"왼쪽: 밸런스 선 단면. 검은 겉 피복, 은색 차폐 그물, 그 안에 빨강과 하양 신호 줄 두 개. 오른쪽 세 단계: 1 빨강 줄에 원래 소리, 하양 줄에 뒤집은 소리를 보낸다. 2 지나는 동안 같은 잡음이 두 줄에 탄다. 3 받는 쪽이 하양을 다시 뒤집어 합치면 소리는 두 배, 잡음은 서로 지워진다",p)

# ---------- P80 선 종류 ----------
p=[]
p.append(gpanel(10,10,540,140)); p.append(gpanel(10,166,540,150))
p.append(f'<text x="30" y="38" class="l b">악기 선 · 양쪽 다 6.35mm 플러그(TS)</text><text x="30" y="56" class="c">기타·건반 → DI 또는 앰프. 언밸런스라 길게 끌지 않는다</text>')
p.append(floor(280,128,230))
p.append(f'<path d="M150 100 C230 100 240 84 280 84 C320 84 330 100 410 100" stroke="#1b1d20" stroke-width="9" fill="none"/>')
p.append(f'<g transform="translate(150,100) scale(-1,1)">'+jack(0,0,0.9,1)+'</g>'); p.append(jack(410,100,0.9,1))
p.append(f'<path d="M282 100 C310 70 330 130 360 100" stroke="#0f1011" stroke-width="9" fill="none"/>' if False else "")
p.append(f'<rect x="158" y="94" width="18" height="12" fill="#fe8c00"/><rect x="384" y="94" width="18" height="12" fill="#fe8c00"/>')
p.append(f'<text x="167" y="124" text-anchor="middle" class="c" style="fill:#fe8c00">3</text><text x="393" y="124" text-anchor="middle" class="c" style="fill:#fe8c00">3</text>')
p.append(f'<text x="30" y="194" class="l b">마이크 선 · 양쪽이 XLR 수·암</text><text x="30" y="212" class="c">마이크 → 무대 박스. 밸런스라 길어도 잡음에 강하다</text>')
p.append(floor(280,290,230))
p.append(f'<path d="M150 262 C230 262 240 246 280 246 C320 246 330 262 410 262" stroke="#1b1d20" stroke-width="10" fill="none"/>')
p.append(f'<g transform="translate(150,262) scale(-1,1)">'+xlr(0,0,0.9,False)+'</g>'); p.append(xlr(410,262,0.9,True))
p.append(f'<rect x="158" y="256" width="18" height="12" fill="{ACT}"/><rect x="384" y="256" width="18" height="12" fill="{ACT}"/>')
p.append(f'<text x="167" y="288" text-anchor="middle" class="c" style="fill:{ACT}">5</text><text x="393" y="288" text-anchor="middle" class="c" style="fill:{ACT}">5</text>')
p.append(f'<text x="60" y="236" class="c">암</text><text x="500" y="236" text-anchor="end" class="c">수</text>')
p.append(f'<text x="280" y="310" text-anchor="middle" class="c">양 끝에 같은 색 테이프와 번호 → 무대와 방송실에서 같은 선을 바로 찾는다</text>')
s80=svg(560,330,"위: 악기 선. 양쪽 다 6.35mm 잭 플러그이고 양 끝에 주황 테이프와 번호 3. 아래: 마이크 선. 한쪽은 XLR 암, 반대쪽은 XLR 수이고 양 끝에 파란 테이프와 번호 5. 같은 색 테이프와 번호로 양 끝을 짝짓는다",p)

# ---------- P76 3.5mm vs 6.35mm ----------
p=[]
p.append(gpanel(10,10,540,300))
p.append(floor(290,124,200)); p.append(floor(290,234,120))
p.append(cable(20,100,180,11)); p.append(jack(170,100,1.6,2))
p.append(cable(20,210,180,7)); p.append(jack(170,210,0.88,2))
def dimv(x,y1,y2,lab):
    return f'<path d="M{x} {y1} V{y2} M{x-5} {y1} H{x+5} M{x-5} {y2} H{x+5}" stroke="{ACT}" stroke-width="1.4"/><text x="{x+10}" y="{(y1+y2)/2+5}" class="l b" style="fill:{ACT}">{lab}</text>'
p.append(dimv(470,100-11.2,100+11.2,"6.35mm")); p.append(dimv(450,210-6.2,210+6.2,"3.5mm"))
p.append(f'<text x="30" y="50" class="l b">흔히 "55" · 악기, 헤드폰, 장비 사이</text>')
p.append(f'<text x="30" y="166" class="l b">흔히 "이어폰 단자" · 휴대폰, 노트북</text>')
p.append(f'<text x="280" y="270" text-anchor="middle" class="c">같은 비율로 그렸다. 굵기만 다르고 팁·링·슬리브 구성은 같다</text>')
p.append(f'<text x="280" y="290" text-anchor="middle" class="c">둘을 잇는 데는 변환 젠더를 쓴다</text>')
s76=svg(560,320,"같은 비율로 그린 잭 플러그 둘. 위 6.35mm 플러그는 굵고 길다, 흔히 55, 악기와 헤드폰. 아래 3.5mm 플러그는 가늘고 짧다, 휴대폰과 노트북. 둘 다 팁, 링, 슬리브 구성은 같다",p)

# ---------- P27 단자 추가 ----------
p=[]
def tile(x,y,title,sub):
    p.append(gpanel(x,y,170,148))
    p.append(f'<text x="{x+85}" y="{y+120}" text-anchor="middle" class="l b">{title}</text><text x="{x+85}" y="{y+138}" text-anchor="middle" class="c">{sub}</text>')
# 3.5mm
tile(10,10,"3.5mm","휴대폰·노트북 소리")
p.append(cable(20,62,60,6)); p.append(jack(56,62,0.72,2))
# BNC
tile(195,10,"BNC","돌려 잠그는 디지털 선")
p.append(cable(205,62,232,8))
p.append(f'<path d="M230 52 L246 50 L246 74 L230 72 Z" fill="url(#g2-rubber)"/><rect x="246" y="46" width="40" height="32" rx="4" fill="url(#g2-metal)"/>')
p.append(f'<rect x="286" y="52" width="34" height="20" fill="url(#g2-metal)"/><path d="M300 52 L310 46 L312 52 Z" fill="url(#g2-metald)"/><rect x="320" y="58" width="12" height="8" rx="2" fill="url(#g2-gold)"/>')
p.append(f'<rect x="248" y="50" width="36" height="1.4" fill="#fff" opacity=".5"/>')
# 옵티컬
tile(380,10,"옵티컬","빛으로 보내는 디지털")
p.append(cable(390,62,420,7))
p.append(f'<path d="M418 54 L432 50 L432 74 L418 70 Z" fill="url(#g2-plastic)"/><rect x="432" y="46" width="44" height="32" rx="3" fill="url(#g2-plastic)"/><path d="M476 50 H498 L502 56 V68 L498 74 H476 Z" fill="url(#g2-plastic)"/>')
p.append(f'<circle cx="503" cy="62" r="5" fill="url(#g2-led)"/><circle cx="503" cy="62" r="11" fill="#ff3b3b" opacity=".25"/>')
p.append(f'<rect x="434" y="50" width="40" height="1.4" fill="#fff" opacity=".2"/>')
# MIDI
tile(103,172,"MIDI","건반이 연주 정보를 보낸다")
mx,my=188,222
p.append(f'<circle cx="{mx}" cy="{my}" r="30" fill="url(#g2-metal)" filter="url(#g2-sh2)"/><circle cx="{mx}" cy="{my}" r="24" fill="#17181b"/>')
for k in range(5):
    a=math.radians(180+k*45); p.append(f'<circle cx="{mx+14*math.cos(a):.1f}" cy="{my-14*math.sin(a)+4:.1f}" r="2.6" fill="url(#g2-pin)"/>')
p.append(f'<rect x="{mx-3}" y="{my-29}" width="6" height="6" fill="url(#g2-metal)"/>')
# USB
tile(288,172,"USB","컴퓨터와 믹서를 잇는다")
p.append(cable(298,224,330,7))
p.append(f'<path d="M328 216 L342 212 L342 236 L328 232 Z" fill="url(#g2-plastic)"/><rect x="342" y="208" width="44" height="32" rx="4" fill="url(#g2-plastic)"/>')
p.append(f'<rect x="386" y="214" width="40" height="20" rx="1" fill="url(#g2-metal)"/><rect x="392" y="219" width="28" height="4" fill="#2b2f33"/><rect x="398" y="225" width="5" height="4" fill="#2b2f33"/><rect x="410" y="225" width="5" height="4" fill="#2b2f33"/>')
s27=svg(560,330,"단자 다섯. 3.5mm 플러그, 돌려 잠그는 BNC, 빨간 빛이 나오는 옵티컬, 둥근 머리에 핀 다섯 개인 MIDI, 납작한 USB",p)

body=('<div class="fg-row">'+
 cell(s28,"밸런스 선은 잡음을 지운다","밸런스(balanced) 연결","같은 소리를 한 줄은 그대로, 한 줄은 뒤집어 보낸다. 오는 길에 탄 잡음은 두 줄에 똑같이 타서, 받는 쪽이 다시 뒤집어 합치면 지워진다.")+
 cell(s80,"선은 끝을 보면 안다","악기 선과 마이크 선","양쪽이 잭인 악기 선은 짧게, XLR 마이크 선은 길게 써도 된다. 양 끝에 같은 색과 번호를 붙이면 선을 찾기 쉽다.")+
 '</div><div class="fg-row">'+
 cell(s76,"생김새는 같고 굵기가 다르다","6.35mm와 3.5mm","둘 다 팁·링·슬리브로 나뉜다. 큰 것은 악기·헤드폰·장비에, 작은 것은 휴대폰·노트북에 쓴다(단자 도감은 그림 F6).")+
 cell(s27,"디지털 단자도 알아 둔다","단자 더 보기","BNC와 옵티컬은 디지털 소리를, MIDI는 건반의 연주 정보를, USB는 컴퓨터와 믹서 사이 신호를 나른다.")+
 '</div>')
html=page("G10","그림 G10 · 케이블","그림 G10 · 케이블 · 레슨 1-1, 심화","선 끝을 보면 무엇이 지나가는지 안다","밸런스 연결의 원리, 선 종류 구분, 플러그 크기, 디지털 단자를 보여 준다.",body,"근거 게시글: A13, A14, A15, A16. 실물 층 + 흐름 층. 단자는 일반형으로 그렸고 특정 제조사 생김새를 따르지 않았다. 밸런스 파형은 원리를 보이려고 단순하게 그렸다.",1270)
save("Fig2-G10-Cables.dc.html", html)
