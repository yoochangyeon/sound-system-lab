import sys, os, math, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *
from retex import svg

def lx(f, x0=40, x1=520): return x0+(x1-x0)*math.log10(f/20)/3

# ---------- P08 대역별 증상 지도 ----------
p=[]; AX=176
bands=[(20,100,"100Hz 아래","웅웅·둔탁","바닥이 울리고 지저분하다","가볍고 얇다",MUT),
       (200,500,"200~500Hz","따뜻함·몸통","먹먹하고 답답하다","차갑고 얇다",'#fe8c00'),
       (2000,4000,"2~4kHz","또렷함","귀가 아프고 쏜다","말이 묻힌다",ACT),
       (6000,9000,"6~9kHz","치찰음","스·츠가 튄다","(디에서로 다룬다)",'#7b61ff')]
p.append(f'<path d="M40 {AX} H520" stroke="{INK}" stroke-width="1.5"/>')
for f in (20,100,1000,10000,20000):
    p.append(f'<path d="M{lx(f):.1f} {AX-4} V{AX+4}" stroke="{INK}"/><text x="{lx(f):.1f}" y="{AX+30}" text-anchor="middle" class="c">{"20k" if f==20000 else ("10k" if f==10000 else ("1k" if f==1000 else f))}</text>')
p.append(f'<text x="20" y="40" class="l b" style="fill:{RED}">▲ 많으면</text><text x="20" y="294" class="l b" style="fill:{ACT}">▼ 적으면</text>')
cols=[(40,"start"),(170,"start"),(330,"start"),(520,"end")]
for i,(a,b,rng,name,more,less,c) in enumerate(bands):
    p.append(f'<rect x="{lx(a):.1f}" y="{AX-12}" width="{max(8,lx(b)-lx(a)):.1f}" height="24" rx="4" fill="{c}" opacity="0.9"/>')
    tx,anc=cols[i]; mid=(lx(a)+lx(b))/2
    up=60+ (i%2)*44; dn=232+(i%2)*44
    p.append(f'<path d="M{mid:.1f} {AX-12} V{up+18}" stroke="{c}" stroke-width="1"/><path d="M{mid:.1f} {AX+28} V{dn-16}" stroke="{c}" stroke-width="1"/>') if (lx(a)+lx(b))/2>0 else None
    p.append(f'<text x="{mid:.1f}" y="{up}" text-anchor="middle" class="l b" style="fill:{c}">{name}</text><text x="{mid:.1f}" y="{up+16}" text-anchor="middle" class="c">{more}</text>')
    p.append(f'<text x="{mid:.1f}" y="{dn}" text-anchor="middle" class="c">{less}</text>')
s08=svg(560,300,"주파수 축 위에 네 대역. 100Hz 아래 웅웅·둔탁은 많으면 바닥이 울리고 적으면 가볍고 얇다. 200~500Hz 따뜻함은 많으면 먹먹하고 적으면 차갑다. 2~4kHz 또렷함은 많으면 귀가 아프고 적으면 말이 묻힌다. 6~9kHz 치찰음은 많으면 스·츠가 튄다",p)

# ---------- P75 자음의 고음 ----------
p=[]
# 위: "체크 원 투" 파형 (자음은 촘촘한 잡음, 모음은 큰 물결)
random.seed(7)
segs=[("ㅊ",40,40,"cons"),("ㅔ",80,60,"vow"),("ㅋ",150,30,"cons"),("원",200,110,"vow"),("ㅌ",330,26,"cons"),("ㅜ",356,90,"vow")]
for lab,x0,w,kind in segs:
    pts=[]
    for t in range(0,w+1,1 if kind=="cons" else 2):
        env=math.sin(math.pi*t/w)
        if kind=="cons": y=random.uniform(-1,1)*16*env
        else: y=34*env*math.sin(2*math.pi*t/14)
        pts.append((x0+t, 90-y))
    c=RED if kind=="cons" else INK
    p.append('<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f'" stroke="{c}" stroke-width="{1.2 if kind=="cons" else 2}" fill="none"/>')
    p.append(f'<text x="{x0+w/2}" y="150" text-anchor="middle" class="l b" style="fill:{c}">{lab}</text>')
p.append(f'<path d="M30 90 H470" stroke="{DEC}"/>')
p.append(f'<text x="30" y="30" class="l b">"체크, 원 투"를 말할 때</text>')
p.append(f'<text x="480" y="80" class="c" style="fill:{RED}">자음: 잘게 떤다</text><text x="480" y="100" class="c">모음: 크게 떤다</text>')
# 아래: 주파수 띠 위 위치
AX=250
p.append(f'<path d="M40 {AX} H520" stroke="{INK}" stroke-width="1.5"/>')
for f in (100,1000,10000):
    p.append(f'<path d="M{lx(f):.1f} {AX-4} V{AX+4}" stroke="{INK}"/><text x="{lx(f):.1f}" y="{AX+20}" text-anchor="middle" class="c">{"10k" if f==10000 else ("1k" if f==1000 else f)}</text>')
p.append(f'<rect x="{lx(150):.1f}" y="{AX-40}" width="{lx(2500)-lx(150):.1f}" height="22" rx="4" fill="#e5e8eb"/><text x="{(lx(150)+lx(2500))/2:.1f}" y="{AX-24}" text-anchor="middle" class="l">모음 · 원, 투</text>')
p.append(f'<rect x="{lx(3000):.1f}" y="{AX-40}" width="{lx(10000)-lx(3000):.1f}" height="22" rx="4" fill="#fde2e4"/><text x="{(lx(3000)+lx(10000))/2:.1f}" y="{AX-24}" text-anchor="middle" class="l" style="fill:{RED}">자음 · ㅊ, ㅅ, ㅋ</text>')
p.append(f'<text x="280" y="318" text-anchor="middle" class="c">"스", "체"처럼 바람 소리가 나는 말을 넣으면 고음 쪽까지 확인된다</text>')
s75=svg(560,330,"위: 체크, 원 투를 말한 파형. ㅊ, ㅋ, ㅌ 자음은 빨갛고 잘게 떨리고, 모음 ㅔ, 원, ㅜ는 크게 떤다. 아래 주파수 띠: 모음은 대략 150Hz~2.5kHz, 자음은 3kHz~10kHz 쪽",p)

# ---------- P74 같은 말을 두 마이크로 ----------
p=[]
def card(x, title, amp, hf, lab, ok):
    p.append(f'<rect x="{x}" y="20" width="250" height="230" rx="12" fill="#f9fafb" stroke="#e5e8eb"/>')
    p.append(f'<text x="{x+20}" y="50" class="l b">{title}</text>')
    random.seed(3)
    for wx,ww in [(x+30,80),(x+140,80)]:
        pts=[]
        for t in range(0,ww+1):
            env=math.sin(math.pi*t/ww)**0.8
            y=amp*env*(math.sin(2*math.pi*t/12)+hf*random.uniform(-0.6,0.6))
            pts.append((wx+t,140-y))
        p.append('<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f'" stroke="{INK}" stroke-width="1.6" fill="none"/>')
    p.append(f'<path d="M{x+20} 140 H{x+230}" stroke="{DEC}"/>')
    p.append(f'<text x="{x+70}" y="210" text-anchor="middle" class="c">"원"</text><text x="{x+180}" y="210" text-anchor="middle" class="c">"투"</text>')
    p.append(f'<text x="{x+20}" y="236" class="c" style="fill:{ACT if ok else MUT}">{lab}</text>')
card(20,"마이크 1 · 원 투",44,1.0,"크고, 잔떨림(고음)이 살아 있다",True)
card(290,"마이크 2 · 원 투",26,0.2,"작고, 매끈하다 = 고음이 덜 담겼다",False)
p.append(f'<text x="280" y="290" text-anchor="middle" class="l b">같은 사람이 같은 말, 같은 거리로 말해야 차이가 보인다</text>')
p.append(f'<text x="280" y="314" text-anchor="middle" class="c">어제와 오늘을 비교할 때도 같은 말을 쓴다</text>')
s74=svg(560,330,"카드 둘. 왼쪽 마이크 1의 원 투 파형은 크고 잔떨림이 많다. 오른쪽 마이크 2의 같은 말 파형은 작고 매끈해 고음이 덜 담겼다. 아래에 같은 말, 같은 거리로 비교해야 한다는 말",p)

body=('<div class="fg-row">'+
 cell(s08,"말로 들은 문제를 높이로 옮긴다","대역별 증상 지도","'답답하다'는 200~500Hz가 많을 때, '말이 묻힌다'는 2~4kHz가 적을 때 흔히 나오는 말이다. 증상을 듣고 어느 대역을 만질지 고른다(레슨 5-1).")+
 cell(s75,"마이크 체크에 자음을 넣는 까닭","자음은 높은 소리","'원, 투'의 모음은 낮은 쪽, '체', '스' 같은 자음은 높은 쪽에 있다. 자음이 섞인 말로 체크해야 고음까지 잘 들어오는지 알 수 있다.")+
 '</div><div class="fg-row">'+
 cell(s74,"비교는 같은 말로 한다","두 마이크 비교","말을 바꾸면 소리가 달라진 까닭이 마이크인지 말인지 알 수 없다. 같은 사람, 같은 말, 같은 거리로 비교한다.")+
 '</div>')
html=page("G07","그림 G07 · 대역별로 듣기","그림 G07 · 대역별로 듣기 · 레슨 5-1, 6-2","들리는 말을 높이로 바꿔 생각한다","증상과 대역의 짝, 자음과 고음, 같은 말로 비교하는 법을 보여 준다.",body,"근거 게시글: A3, A12, A20, B10. 증상 표현은 레슨 5-1 원고의 표를 따랐다. 모음·자음 대역은 대략이다.",1270)
save("Fig2-G07-Bands.dc.html", html)
