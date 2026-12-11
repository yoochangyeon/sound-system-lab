import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *
from gen_g14 import lx, axis

def spectrum(x0, x1, base, howl_f, howl_h, scale=1.0, cut=0, col=ACT):
    """RTA 막대들. howl_f 위치 막대만 솟는다."""
    o=[]; n=31; w=(x1-x0)/n
    for i in range(n):
        f=20*10**(3*(i+0.5)/n)
        h=(40+22*math.sin(i*0.9)+14*math.cos(i*0.37))*scale
        if f>8000: h*=0.7
        near=abs(math.log10(f/howl_f))<0.05
        if near: h=howl_h*scale-cut
        c = RED if (near and cut==0) else col
        o.append(f'<rect x="{x0+i*w+1:.1f}" y="{base-h:.1f}" width="{w-2:.1f}" height="{h:.1f}" rx="1.5" fill="{c}" opacity="{1 if near else .75}"/>')
    return "".join(o)

# ---------- P91 전체 내리기 vs 한 높이만 깎기 ----------
p=[]
def scene(y, title, scale, cut, ok, note):
    p.append(gpanel(10,y,540,150,12))
    p.append(f'<text x="28" y="{y+28}" class="l b" style="fill:{INK if ok else RED}">{title}</text>')
    p.append(f'<text x="532" y="{y+28}" text-anchor="end" class="c" style="fill:{INK if ok else RED}">{note}</text>')
    p.append(f'<rect x="28" y="{y+40}" width="504" height="96" rx="6" fill="#0f1621"/>')
    p.append(f'<path d="M28 {y+60} H532" stroke="{RED}" stroke-dasharray="4 3" opacity=".7"/>')
    p.append(spectrum(34,526,y+132,1000,110,scale,cut,"#5aa0ff"))
scene(10,"전체 볼륨을 내리면",0.62,0,False,"모든 소리가 작아지고, 우는 높이는 여전히 제일 높다")
scene(176,"우는 높이 하나만 깎으면",1.0,58,True,"나머지는 그대로, 우는 막대만 내려간다")
p.append(f'<text x="40" y="66" class="c" style="fill:{RED}">하울링이 나는 높이</text>' if False else "")
s91=svg(560,336,"두 화면. 위: 전체 볼륨을 내리면 모든 막대가 작아지지만 1kHz 근처 빨간 막대가 여전히 가장 높다. 아래: 그 한 높이만 깎으면 나머지 막대는 그대로이고 우는 막대만 내려간다",p)

# ---------- P92 좁은 벨을 쓸어 찾기 ----------
p=[]; X0,X1=40,520
p.append(gpanel(10,10,540,316))
axis(p,X0,X1,280,(100,200,500,1000,2000,5000,10000))
def bell(fc,gain,q,col,w=2.4,dash=None):
    pts=[]
    for k in range(0,241):
        f=20*10**(3*k/240); u=math.log10(f/fc)*q*3
        pts.append((lx(f,X0,X1), 170-gain*math.exp(-u*u)))
    return '<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f'" stroke="{col}" stroke-width="{w}" fill="none"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>'
p.append(f'<path d="M{X0} 170 H{X1}" stroke="#d1d6db"/>')
for fc in (250,500):
    p.append(bell(fc,60,4,DEC,1.6,"4 3"))
p.append(bell(1000,60,4,RED,3))
p.append(bell(1000,-40,4,ACT,3))
p.append(arrow(lx(260,X0,X1),94,lx(800,X0,X1),94,MUT,1.6))
p.append(badge3(lx(250,X0,X1),70,1)); p.append(f'<text x="{lx(250,X0,X1)+16:.1f}" y="75" class="c">좁게(Q 크게) 키운 채로 옆으로 쓴다</text>')
p.append(badge3(lx(1000,X0,X1)+40,110,2)); p.append(f'<text x="{lx(1000,X0,X1)+56:.1f}" y="115" class="c" style="fill:{RED}">여기서 확 운다 = 찾았다</text>')
p.append(badge3(lx(1000,X0,X1)+40,226,3)); p.append(f'<text x="{lx(1000,X0,X1)+56:.1f}" y="231" class="c" style="fill:{ACT}">그 자리에서 내려 깎는다</text>')
p.append(f'<text x="30" y="40" class="c" style="fill:{RED}">키울 때는 페이더를 낮춰 두고 짧게 듣는다</text>')
s92=svg(560,336,"주파수 그래프 위 좁은 종 모양. 1 좁게 키운 종을 250Hz에서 오른쪽으로 쓸어 간다(회색 점선). 2 1kHz에서 빨간 종이 확 운다, 찾았다. 3 같은 자리에서 파란 종처럼 내려 깎는다",p)

# ---------- P66 그래픽 EQ 실물과 화면 ----------
p=[]
# 랙 장비
p.append(floor(280,128,250))
p.append(f'<rect x="20" y="20" width="520" height="100" rx="4" fill="url(#g2-panel)" filter="url(#g2-sh)"/>')
p.append(f'<rect x="20" y="20" width="520" height="3" fill="#fff" opacity=".18"/>')
for yy in (38,102):
    for xx in (30,530): p.append(f'<circle cx="{xx}" cy="{yy}" r="4" fill="url(#g2-pin)"/>')
for i in range(31):
    x=58+i*14.6
    p.append(f'<rect x="{x-1}" y="36" width="2" height="62" fill="#0a0b0c"/>')
    pos=0.5 if i not in (12,13,17) else (0.3 if i==17 else 0.42)
    p.append(f'<rect x="{x-5}" y="{36+62*pos-4:.1f}" width="10" height="8" rx="1.5" fill="url(#g2-metal)"/>')
    if i%5==0: p.append(f'<text x="{x}" y="112" text-anchor="middle" class="c w" style="font-size:8px">{["20","63","200","630","2k","6.3k","20k"][i//5]}</text>')
p.append(f'<path d="M50 67 H520" stroke="#ffffff" stroke-opacity=".12"/>')
p.append(f'<text x="280" y="150" text-anchor="middle" class="c">랙 장비 · 슬라이더 31개, 가운데 줄이 0 dB</text>')
# 디지털 화면
p.append(f'<rect x="60" y="170" width="440" height="140" rx="10" fill="url(#g2-plastic)" filter="url(#g2-sh)"/><rect x="70" y="180" width="420" height="120" rx="6" fill="#0f1621"/>')
p.append(spectrum(80,480,290,1000,80,0.85,0,"#2a4a7a"))
for i in range(31):
    x=86+i*12.9; pos=0.5 if i not in (12,13,17) else (0.3 if i==17 else 0.42)
    p.append(f'<rect x="{x-1}" y="196" width="2" height="88" fill="#3a4556"/><rect x="{x-4}" y="{196+88*(1-pos)-3:.1f}" width="8" height="6" rx="1.5" fill="#5aa0ff"/>')
p.append(f'<path d="M80 240 H480" stroke="#ffffff" stroke-opacity=".2"/>')
p.append(f'<text x="280" y="328" text-anchor="middle" class="c">디지털 믹서 화면 · 같은 31개, 뒤에 RTA 막대가 보인다</text>')
s66=svg(560,336,"위: 랙에 끼우는 그래픽 EQ 장비. 금속 슬라이더 31개가 가운데 0 dB 줄에 있고 몇 개만 내려가 있다. 아래: 디지털 믹서 화면의 같은 31개 슬라이더, 뒤에 RTA 막대가 함께 보인다",p)

# ---------- P100 대역별 하울링 소리 ----------
p=[]; X0,X1=30,530
p.append(gpanel(10,10,540,316))
axis(p,X0,X1,270,(100,200,500,1000,2000,5000,10000))
zones=[(250,500,"\"우웅\"","낮은 울림","250~500Hz","#3d7cf0",3),(900,1100,"\"삐-\"","노래하듯","1kHz 근처","#2fb36b",7),(2000,8000,"\"끼익\"","날카롭게","2kHz 위","#e9443a",14)]
for i,(a,b,word,desc,rng,c,cyc) in enumerate(zones):
    cx=20+i*176
    p.append(f'<rect x="{cx}" y="26" width="164" height="168" rx="10" fill="#fff" stroke="#e5e8eb" filter="url(#g2-sh2)"/>')
    p.append(f'<text x="{cx+82}" y="58" text-anchor="middle" class="l b" style="fill:{c};font-size:20px">{word}</text><text x="{cx+82}" y="78" text-anchor="middle" class="c">{desc}</text>')
    pts=[(cx+16+t, 118-24*math.sin(2*math.pi*t/132*cyc)) for t in range(0,133)]
    p.append('<path d="M'+" L".join(f"{u:.1f} {v:.1f}" for u,v in pts)+f'" stroke="{c}" stroke-width="1.6" fill="none"/>')
    p.append(f'<rect x="{cx+32}" y="156" width="100" height="26" rx="13" fill="{c}"/><text x="{cx+82}" y="174" text-anchor="middle" class="c b w">{rng}</text>')
    xa,xb=lx(a,X0,X1),lx(b,X0,X1)
    p.append(f'<rect x="{xa:.1f}" y="250" width="{max(10,xb-xa):.1f}" height="14" rx="4" fill="{c}"/>')
    p.append(f'<path d="M{cx+82} 194 L{(xa+xb)/2:.1f} 248" stroke="{c}" stroke-dasharray="3 3"/>')
p.append(f'<text x="280" y="306" text-anchor="middle" class="c">소리로 대략 짐작하고, 정확한 높이는 RTA로 확인한다</text>')
s100=svg(560,336,"주파수 축 위 세 구역. 우웅 낮은 울림은 250~500Hz, 파형이 느리다. 삐- 노래하듯은 1kHz 근처. 끼익 날카롭게는 2kHz 위, 파형이 촘촘하다. 소리로 짐작하고 RTA로 확인한다",p)

body=('<div class="fg-row">'+
 cell(s91,"전체를 내리지 말고 한 곳만","전체 볼륨과 한 높이 깎기","전체를 내리면 멈추긴 해도 모니터 소리 자체가 작아진다. 유독 잘 도는 한 주파수만 찾아 깎는다(레슨 2-4).")+
 cell(s92,"좁은 종으로 찾는다","좁은 벨 쓸기(sweep)","Q를 크게(좁게) 하고 살짝 키운 채 옆으로 옮기면 우는 높이에서 소리가 확 커진다. 찾으면 그 자리를 깎는다.")+
 '</div><div class="fg-row">'+
 cell(s66,"모양만 다를 뿐 같은 장비다","그래픽 EQ(GEQ) 실물과 화면","높이마다 슬라이더가 하나씩, 31밴드면 31개다. 보통 모니터나 메인 출력에 건다. 링아웃 때는 우는 밴드를 3dB쯤 깎는다.")+
 cell(s100,"우는 소리로 높이를 짐작한다","대역별 하울링 소리","'우웅'은 250~500Hz, '삐-'는 1kHz 근처, '끼익'은 2kHz 위인 경우가 많다. 짐작한 뒤 RTA로 정확한 밴드를 찾는다.")+
 '</div>')
html=page("G15","그림 G15 · 하울링 잡기","그림 G15 · 하울링 잡기 · 레슨 2-2, 2-4","우는 높이 하나만 찾아 깎는다","전체 볼륨과 한 높이 깎기, 좁은 벨로 찾기, 그래픽 EQ, 소리로 높이 짐작하기를 보여 준다.",body,"근거 게시글: A4, A32, B17, B20. 대역별 소리와 3dB는 레슨 2-4 원고(Shure 자료)를 따랐다. 스펙트럼 막대는 원리를 보이려고 그렸다.",1280)
save("Fig2-G15-Howl.dc.html", html)
