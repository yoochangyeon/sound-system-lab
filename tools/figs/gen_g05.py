import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *
from retex import svg
SKIN="#f6dccd"; SKIN_D="#c9917a"; BONE="#efe6d2"; BONE_D="#b8a77f"; ORG="#e8590c"

def poly(pts, color=INK, w=2.5, extra=""):
    return '<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f'" stroke="{color}" stroke-width="{w}" fill="none" {extra}/>'

# ---------- P10 나이별 위쪽 한계 ----------
p=[]; X0,X1=150,530
def x(f): return X0+(X1-X0)*(f-8000)/(20000-8000)
rows=[("10대",18000),("20대",16000),("30대",15000),("40대",14000),("50대",12000),("60대",10000)]
for k in (8000,10000,12000,14000,16000,18000,20000):
    p.append(f'<path d="M{x(k):.1f} 30 V286" stroke="#eef0f2"/><text x="{x(k):.1f}" y="306" text-anchor="middle" class="c">{k//1000}k</text>')
for i,(a,f) in enumerate(rows):
    yy=40+i*42
    p.append(f'<text x="{X0-16}" y="{yy+17}" text-anchor="end" class="l b">{a}</text>')
    p.append(f'<rect x="{X0}" y="{yy}" width="{x(f)-X0:.1f}" height="24" rx="4" fill="{ACT}" opacity="{1-i*0.1}"/>')
    p.append(f'<text x="{x(f)+8:.1f}" y="{yy+17}" class="l">{f//1000}kHz</text>')
p.append(f'<text x="530" y="330" text-anchor="end" class="c">들리는 위쪽 끝 (Hz) · 대략 값, 사람마다 다르다</text>')
s10=svg(560,340,"나이대별 막대. 10대 약 18kHz, 20대 16kHz, 30대 15kHz, 40대 14kHz, 50대 12kHz, 60대 10kHz까지 들린다. 나이가 많을수록 막대가 짧다",p)

# ---------- P65 귓구멍 공명 ----------
p=[]
# 귓구멍 단면 (관)
p.append(f'<path d="M30 60 C70 40 110 70 120 96 L300 96 L300 150 L120 150 C110 176 70 206 30 186" fill="{SKIN}" stroke="{SKIN_D}" stroke-width="2"/>')
p.append(f'<rect x="120" y="108" width="180" height="30" fill="#ffffff" stroke="{SKIN_D}" stroke-width="1.5"/>')
p.append(f'<path d="M300 100 Q312 123 300 146" stroke="{INK}" stroke-width="4" fill="none"/>')
p.append(f'<text x="306" y="88" class="l b">고막</text>')
for k in range(3):
    p.append(f'<path d="M{150+k*40} 112 Q{170+k*40} 123 {150+k*40} 134" stroke="{ACT}" stroke-width="2" fill="none" opacity="{0.5+k*0.25}"/>')
p.append(f'<path d="M120 168 H300 M120 162 V174 M300 162 V174" stroke="{INK}" stroke-width="1.4"/><text x="210" y="190" text-anchor="middle" class="l">귓구멍 약 2.5cm</text>')
# 공명 그래프
GX0,GX1,GY=340,540,170
def gx(f): return GX0+(GX1-GX0)*math.log10(f/100)/2.3
p.append(f'<path d="M{GX0} 40 V{GY} H{GX1}" stroke="{INK}" stroke-width="1.3" fill="none"/>')
for f in (100,1000,3000,10000):
    p.append(f'<text x="{gx(f):.1f}" y="{GY+18}" text-anchor="middle" class="c">{"10k" if f==10000 else ("3k" if f==3000 else ("1k" if f==1000 else "100"))}</text>')
pts=[(gx(f), GY-8-90*math.exp(-((math.log10(f)-math.log10(3000))/0.18)**2)) for f in [100*10**(i/40) for i in range(0,93)]]
p.append(f'<path d="M{pts[0][0]:.1f} {GY} '+" ".join(f"L{a:.1f} {b:.1f}" for a,b in pts)+f' L{pts[-1][0]:.1f} {GY} Z" fill="#e8f3ff" stroke="{ACT}" stroke-width="2.4"/>')
p.append(f'<text x="{GX0}" y="30" class="c">귓구멍이 키우는 정도</text>')
p.append(f'<text x="{gx(3000):.1f}" y="62" text-anchor="middle" class="l b" style="fill:{ACT}">2~4kHz</text>')
# 아래: 칠판 긁는 소리 막대
p.append(f'<text x="30" y="240" class="l b">칠판 긁는 소리의 높이별 크기</text>')
for i in range(16):
    f=200*1.3**i; h=18+70*math.exp(-((math.log10(f)-math.log10(3000))/0.22)**2)
    xx=30+i*30; c=RED if 2000<=f<=4500 else DEC
    p.append(f'<rect x="{xx}" y="{330-h:.1f}" width="22" height="{h:.1f}" fill="{c}"/>')
p.append(f'<text x="530" y="352" text-anchor="end" class="c">빨강: 귓구멍이 키우는 곳과 겹친다</text>')
s65=svg(560,360,"왼쪽 귓구멍 단면, 끝에 고막. 오른쪽 그래프는 귓구멍이 2~4kHz를 가장 키운다. 아래 막대그래프는 칠판 긁는 소리가 같은 2~4kHz 근처에서 가장 크고 그 막대가 빨갛다",p)

# ---------- P36 귀 단면: 공기 길과 뼈 길 ----------
p=[]
# 머리뼈 일부(배경)
p.append(f'<path d="M250 20 H540 V330 H250 Q280 180 250 20 Z" fill="{BONE}" stroke="{BONE_D}" stroke-width="1.5"/>')
p.append(f'<text x="530" y="40" text-anchor="end" class="c">머리뼈</text>')
# 바깥귀
p.append(f'<path d="M150 148 C120 120 112 64 86 52 C66 44 52 66 60 98 C70 130 104 146 150 148 Z" fill="{SKIN}" stroke="{SKIN_D}" stroke-width="2"/>')
p.append(f'<path d="M150 188 C112 194 92 232 98 262 C102 282 124 282 132 262 C142 236 140 210 150 200 Z" fill="{SKIN}" stroke="{SKIN_D}" stroke-width="2"/>')
p.append(f'<text x="70" y="40" class="c">바깥귀</text>')
p.append(f'<path d="M150 150 H250 V186 H150 Z" fill="#ffffff" stroke="{SKIN_D}" stroke-width="1.5"/>')
p.append(f'<path d="M250 146 Q262 168 250 190" stroke="{INK}" stroke-width="4" fill="none"/>')
# 귓속뼈 셋
p.append(f'<path d="M256 160 L282 150 L296 170 L318 162" stroke="{BONE_D}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
# 달팽이관
cx,cy=370,170
sp=[(cx+ (4+t*3.2)*math.cos(t), cy+(4+t*3.2)*math.sin(t)*0.85) for t in [i*0.15 for i in range(0,75)]]
p.append(poly(sp, "#c2255c", 6, 'stroke-linecap="round"'))
p.append(f'<path d="M{cx+34} {cy-10} C440 150 480 120 520 110" stroke="#f59f00" stroke-width="4" fill="none"/>')
p.append(f'<text x="520" y="100" text-anchor="end" class="c">청신경 → 뇌</text>')
# 번호표
p.append(badge(250,124,1)); p.append(f'<text x="236" y="129" text-anchor="end" class="l b">고막</text>')
for (bx,by,n,lab) in [(300,136,2,"귓속뼈"),(370,214,3,"달팽이관")]:
    p.append(badge(bx,by,n)); p.append(f'<text x="{bx+16}" y="{by+5}" class="l b">{lab}</text>')
# 공기 길 (파랑)
p.append(arrow(20,168,240,168,ACT,3))
p.append(f'<text x="20" y="320" class="l b" style="fill:{ACT}">━ 공기 길: 귓구멍 → 고막 → 귓속뼈 → 달팽이관</text>')
# 뼈 길 (주황)
p.append(f'<path d="M300 300 C330 260 350 230 362 196" stroke="{ORG}" stroke-width="3" stroke-dasharray="7 5" fill="none"/>')
p.append(arrow(356,212,363,194,ORG,3))
p.append(f'<text x="20" y="344" class="l b" style="fill:{ORG}">┅ 뼈 길: 머리뼈의 떨림 → 달팽이관</text>')
s36=svg(560,356,"귀 단면. 바깥귀와 귓구멍, 1 고막, 2 귓속뼈 셋, 3 달팽이관과 청신경. 파란 화살표는 귓구멍으로 들어오는 공기 길, 주황 점선은 머리뼈를 타고 달팽이관으로 가는 뼈 길",p)

# ---------- P37 골전도 이어폰 ----------
p=[]
# 옆얼굴 윤곽 (사실적인 옆모습, 표정 없음)
head="M330 330 C330 300 320 288 300 280 C286 274 280 262 282 250 C270 248 262 240 266 230 C258 226 256 216 262 210 C250 204 246 196 252 186 C240 180 236 172 240 164 C246 150 248 130 246 110 C244 70 280 30 340 26 C420 22 480 70 486 150 C490 210 470 250 460 290 C456 306 456 320 460 330"
p.append(f'<path d="{head}" fill="{SKIN}" stroke="{SKIN_D}" stroke-width="2"/>')
# 귀
ex,ey=400,170
p.append(f'<path d="M{ex} {ey-36} C{ex+30} {ey-44} {ex+40} {ey-6} {ex+30} {ey+18} C{ex+24} {ey+34} {ex+12} {ey+42} {ex+2} {ey+36}" fill="#efc7b4" stroke="{SKIN_D}" stroke-width="2"/>')
p.append(f'<ellipse cx="{ex+8}" cy="{ey}" rx="6" ry="8" fill="#7a4a3a"/>')
# 골전도 이어폰: 귀 앞 광대뼈 위 패드 + 귀 뒤로 넘어가는 밴드
p.append(f'<path d="M{ex-14} {ey-30} C{ex+10} {ey-70} {ex+70} {ey-60} {ex+64} {ey+10} C{ex+60} {ey+40} {ex+50} {ey+60} {ex+60} {ey+70}" stroke="#2b2f33" stroke-width="6" fill="none" stroke-linecap="round"/>')
p.append(f'<rect x="{ex-34}" y="{ey-38}" width="26" height="36" rx="10" fill="#2b2f33"/>')
p.append(f'<rect x="{ex+50}" y="{ey+62}" width="22" height="34" rx="9" fill="#2b2f33"/>')
for k in range(3):
    p.append(f'<path d="M{ex-42-k*8} {ey-34} Q{ex-48-k*8} {ey-20} {ex-42-k*8} {ey-6}" stroke="{ORG}" stroke-width="1.8" fill="none"/>')
p.append(badge(ex-60,ey-60,1)); p.append(f'<text x="{ex-76}" y="{ey-55}" text-anchor="end" class="l b">광대뼈에 닿는 패드</text>')
p.append(badge(ex+20,ey+70,2)); p.append(f'<text x="{ex-110}" y="{ey+100}" class="l b">귓구멍은 열려 있다</text>')
p.append(f'<text x="20" y="40" class="l b">떨림을 뼈로 직접 보낸다</text>')
p.append(f'<text x="20" y="64" class="c">귀를 막지 않아 주변 소리도 들린다</text>')
s37=svg(560,340,"옆얼굴 윤곽. 귀 앞 광대뼈 위에 검은 패드가 닿고 밴드가 귀 위를 지나 뒤로 넘어간다. 패드에서 주황 떨림 선이 뼈로 들어간다. 귓구멍은 막혀 있지 않다",p)

body=('<div class="fg-row">'+
 cell(s10,"높은 소리는 나이와 함께 줄어든다","나이별로 들리는 위쪽 끝","20kHz까지 듣는 것은 어릴 때다. 고음 조절을 한 사람의 귀로만 판단하지 말고 RTA 같은 눈금도 함께 본다.")+
 cell(s65,"귓구멍은 2~4kHz를 키운다","외이도 공명(ear canal resonance)","길이 약 2.5cm 관인 귓구멍은 2~4kHz를 저절로 키운다. 크지 않은 칠판 긁는 소리가 괴로운 까닭이고, 하울링이 이 높이에서 나면 특히 아프다.")+
 '</div><div class="fg-row">'+
 cell(s36,"소리는 두 길로 달팽이관에 닿는다","귀 단면 · 공기 길과 뼈 길","보통 소리는 공기 길로 온다. 내 목소리는 머리뼈를 타고 오는 뼈 길도 함께 들려서, 공기 길만 담는 녹음 속 내 목소리가 낯설게 들린다.")+
 cell(s37,"골전도는 뼈 길만 쓴다","골전도 이어폰(bone conduction)","광대뼈에 떨림을 바로 보내 달팽이관을 울린다. 귓구멍을 막지 않으니 주변 소리를 들으면서 쓸 수 있다.")+
 '</div>')
html=page("G05","그림 G05 · 귀","그림 G05 · 귀 · 심화(공간과 귀)","귀도 소리를 바꿔 듣는다","나이와 귓구멍 모양이 높이별로 들리는 크기를 바꾸고, 소리는 두 길로 달팽이관에 닿는다.",body,"근거 게시글: A4, B1, B12, B13, B14. 나이별 값은 대략이며 개인차가 크다. 속 구조는 이해를 위해 단순하게 그렸다.",1320)
save("Fig2-G05-Ear.dc.html", html)
