import sys, os, math, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *
from retex import svg

def particles(x0, x1, yc, rows, dens, r=3.2, color=MUT, seed=1, jitter=2.0, h=60):
    """dens(x) 0..1 → 점 간격. 빽빽한 곳과 성긴 곳이 있는 공기 띠."""
    random.seed(seed); out=[]; x=x0
    while x < x1:
        for k in range(rows):
            y = yc - h/2 + (k+0.5)*h/rows + random.uniform(-jitter, jitter)
            out.append(f'<circle cx="{x+random.uniform(-1,1):.1f}" cy="{y:.1f}" r="{r}" fill="{color}"/>')
        x += 5 + 13*(1-dens(x))
    return "".join(out)

# ---------- P60 발생 · 전달 · 청취 ----------
p=[]
# 소리굽쇠
fx=70
p.append(f'<path d="M{fx-14} 70 V170 Q{fx-14} 196 {fx} 196 Q{fx+14} 196 {fx+14} 170 V70" stroke="#8b95a1" stroke-width="9" fill="none" stroke-linecap="round"/>')
p.append(f'<rect x="{fx-4}" y="196" width="8" height="70" rx="3" fill="#8b95a1"/>')
for s in (-1,1):
    for k,d in enumerate((10,20)):
        p.append(f'<path d="M{fx+s*(22+d)} 92 Q{fx+s*(28+d)} 120 {fx+s*(22+d)} 148" stroke="{ACT}" stroke-width="1.6" fill="none" opacity="{1-k*0.4}"/>')
# 공기 띠
p.append(particles(140, 400, 130, 5, lambda x: 0.5+0.5*math.cos((x-140)/26), seed=4))
p.append(arrow(150, 196, 392, 196, ACT, 2))
p.append(f'<text x="271" y="216" text-anchor="middle" class="c" style="fill:{ACT}">밀림이 전해지는 쪽</text>')
# 귀 (옆모습, 바깥귀와 귓구멍)
ex=470
p.append(f'<path d="M{ex} 70 C{ex+50} 62 {ex+70} 110 {ex+58} 150 C{ex+50} 178 {ex+30} 182 {ex+28} 205 C{ex+26} 228 {ex+4} 236 {ex-6} 222" stroke="{INK}" stroke-width="3" fill="#fbe9df"/>')
p.append(f'<path d="M{ex+12} 96 C{ex+40} 92 {ex+48} 122 {ex+38} 146 C{ex+30} 164 {ex+14} 160 {ex+14} 148" stroke="{INK}" stroke-width="2" fill="none"/>')
p.append(f'<ellipse cx="{ex+6}" cy="138" rx="9" ry="12" fill="#3d3d3d"/>')
for (x,n,t,sub) in [(70,1,"발생","떨리는 물체"),(271,2,"전달","공기가 이웃을 민다"),(486,3,"청취","고막이 같이 떤다")]:
    p.append(badge(x-24 if n!=2 else x-58, 290, n)); p.append(f'<text x="{x-8 if n!=2 else x-42}" y="295" class="l b">{t}</text>')
    p.append(f'<text x="{x}" y="318" text-anchor="middle" class="c">{sub}</text>')
s60=svg(560,340,"왼쪽 소리굽쇠가 떨리고, 가운데 공기 알갱이 띠가 빽빽한 곳과 성긴 곳을 만들며 오른쪽으로 밀림을 전하고, 오른쪽 귀에 닿는다. 아래에 1 발생, 2 전달, 3 청취",p)

# ---------- P61 진공 ----------
def jar(cx, air):
    q=[]
    q.append(f'<rect x="{cx-110}" y="252" width="220" height="14" rx="3" fill="#4e5968"/>')
    q.append(f'<path d="M{cx-90} 252 V110 Q{cx-90} 56 {cx} 56 Q{cx+90} 56 {cx+90} 110 V252" fill="#f2f8ff" stroke="#8b95a1" stroke-width="3"/>')
    q.append(f'<path d="M{cx-70} 120 Q{cx-70} 80 {cx-40} 72" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round"/>')
    if air:
        random.seed(cx)
        for _ in range(55):
            a=random.uniform(0,1); x=cx+random.uniform(-82,82); y=random.uniform(80,246)
            if (x-cx)**2/86**2 + max(0,110-y)**2/54**2 < 1: q.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.6" fill="{DEC}"/>')
    # 벨
    q.append(f'<rect x="{cx-6}" y="196" width="12" height="56" fill="#6b7684"/><path d="M{cx-34} 196 Q{cx-34} 150 {cx} 150 Q{cx+34} 150 {cx+34} 196 Z" fill="#c9a227" stroke="#8a6d10" stroke-width="2"/>')
    q.append(f'<circle cx="{cx+38}" cy="186" r="5" fill="#4e5968"/><path d="M{cx+38} 186 L{cx+54} 220" stroke="#4e5968" stroke-width="3"/>')
    # 관 (펌프로)
    q.append(f'<path d="M{cx+70} 266 V290 H{cx+110}" stroke="#4e5968" stroke-width="5" fill="none"/>')
    if air:
        for k,rr in enumerate((34,48,62)):
            q.append(f'<path d="M{cx+62+rr*0.7} {170-rr*0.7} A{rr} {rr} 0 0 1 {cx+62+rr*0.7} {170+rr*0.7}" stroke="{ACT}" stroke-width="2" fill="none" opacity="{1-k*0.3}"/>')
    return q
p=[]; p+=jar(140,True); p+=jar(420,False)
p.append(f'<text x="140" y="320" text-anchor="middle" class="l b">공기 있음 · 벨 소리가 들린다</text>')
p.append(f'<text x="420" y="320" text-anchor="middle" class="l b">공기 뺌 · 벨은 쳐도 안 들린다</text>')
p.append(f'<text x="420" y="40" text-anchor="middle" class="c">펌프로 공기를 빼낸 유리병</text>')
s61=svg(560,340,"유리병 두 개 속에 전기 벨. 왼쪽 병은 공기 알갱이가 차 있고 소리 물결이 병 밖으로 나간다. 오른쪽 병은 공기를 빼서 알갱이가 없고 물결이 없다",p)

# ---------- P62 냄새와 소리 ----------
p=[]
def row(y, lab):
    p.append(f'<text x="20" y="{y-40}" class="l b">{lab}</text>')
    for i in range(14): p.append(f'<circle cx="{40+i*36}" cy="{y}" r="7" fill="#e5e8eb" stroke="{DEC}"/>')
row(90,"냄새: 알갱이가 직접 날아온다")
p.append(f'<circle cx="40" cy="90" r="7" fill="#d4a017"/>')
p.append(f'<path d="M48 84 C140 40 260 130 360 70 S480 100 508 90" stroke="#d4a017" stroke-width="2" stroke-dasharray="5 4" fill="none"/>')
p.append(arrow(490,92,512,90,"#d4a017",2))
p.append(f'<text x="530" y="120" text-anchor="end" class="c">냄새 알갱이가 사람 코까지 간다</text>')
row(230,"소리: 알갱이는 제자리, 밀림만 간다")
for i in range(14):
    x=40+i*36
    p.append(f'<path d="M{x-10} 254 H{x+10}" stroke="{ACT}" stroke-width="1.6"/><path d="M{x-6} 250 L{x-10} 254 L{x-6} 258 M{x+6} 250 L{x+10} 254 L{x+6} 258" stroke="{ACT}" stroke-width="1.6" fill="none"/>')
p.append(f'<text x="276" y="282" text-anchor="middle" class="c" style="fill:{ACT}">파란 화살표: 알갱이는 앞뒤로 조금 흔들릴 뿐이다</text>')
p.append(arrow(40,306,512,306,INK,2.4))
p.append(f'<text x="276" y="328" text-anchor="middle" class="c">밀림이 가는 쪽 · 1초에 약 340m</text>')
s62=svg(560,340,"위 줄은 노란 냄새 알갱이 하나가 점선을 따라 끝까지 날아간다. 아래 줄은 회색 알갱이마다 짧은 양방향 화살표가 있고, 위에 긴 화살표로 밀림만 오른쪽으로 간다",p)

# ---------- P03 종파와 횡파 ----------
p=[]
# 위: 용수철 (종파)
p.append(f'<rect x="20" y="56" width="16" height="64" rx="3" fill="#4e5968"/>')
x=36; pts=[]; k=0
while x < 520:
    dens=0.5+0.5*math.cos((x-36)/34)
    step=4+9*(1-dens); pts.append((x, 66 if k%2==0 else 110)); x+=step; k+=1
p.append('<path d="M'+" L".join(f"{a:.1f} {b}" for a,b in pts)+f'" stroke="{INK}" stroke-width="1.6" fill="none"/>')
p.append(f'<text x="20" y="40" class="l b">종파 · 떠는 방향과 나아가는 방향이 같다 (소리)</text>')
p.append(arrow(60,142,110,142,ACT,2.2)); p.append(arrow(110,142,60,142,ACT,2.2))
p.append(f'<text x="85" y="162" text-anchor="middle" class="c" style="fill:{ACT}">떠는 방향</text>')
p.append(arrow(300,142,500,142,INK,2.2)); p.append(f'<text x="400" y="162" text-anchor="middle" class="c">나아가는 방향</text>')
for xx,t in [(36,"빽빽"),(143,"성김"),(250,"빽빽"),(356,"성김"),(463,"빽빽")]: p.append(f'<text x="{xx+8}" y="130" text-anchor="middle" class="c">{t}</text>')
# 아래: 줄 (횡파)
p.append(f'<text x="20" y="212" class="l b">횡파 · 떠는 방향이 나아가는 방향과 직각이다 (줄, 물결)</text>')
p.append(f'<rect x="20" y="236" width="16" height="64" rx="3" fill="#4e5968"/>')
wave=[(xx, 268-26*math.sin((xx-36)/36)) for xx in range(36,521,4)]
p.append('<path d="M'+" L".join(f"{a} {b:.1f}" for a,b in wave)+f'" stroke="{INK}" stroke-width="3" fill="none"/>')
p.append(arrow(150,262,150,226,ACT,2.2)); p.append(arrow(150,274,150,310,ACT,2.2))
p.append(f'<text x="160" y="324" class="c" style="fill:{ACT}">떠는 방향</text>')
p.append(arrow(300,326,500,326,INK,2.2)); p.append(f'<text x="400" y="346" text-anchor="middle" class="c">나아가는 방향</text>')
s03=svg(560,356,"위: 한쪽 끝을 고정한 용수철이 빽빽한 곳과 성긴 곳을 만들고, 떠는 방향과 나아가는 방향 화살표가 둘 다 가로다. 아래: 줄이 물결 모양이고 떠는 방향은 세로, 나아가는 방향은 가로다",p)

body=('<div class="fg-row">'+
 cell(s60,"소리는 세 단계로 온다","발생 → 전달 → 청취","떨리는 물체가 공기를 밀고, 공기가 그 밀림을 옆으로 전해 귀의 고막을 떨게 한다. 마이크도 귀처럼 이 떨림을 받는다.")+
 cell(s61,"공기가 없으면 소리도 없다","공기를 빼낸 병 속의 벨","소리는 공기 같은 매질(소리를 전하는 물질)이 있어야 간다. 벨은 똑같이 떨어도 전할 공기가 없으면 들리지 않는다.")+
 '</div><div class="fg-row">'+
 cell(s62,"공기가 날아오는 것이 아니다","냄새와 소리의 차이","냄새는 알갱이가 직접 오지만, 소리는 알갱이가 제자리에서 이웃을 밀 뿐이다. 그래서 소리는 바람이 없어도 1초에 약 340m를 간다.")+
 cell(s03,"소리는 앞뒤로 미는 파동이다","종파(longitudinal wave)와 횡파(transverse wave)","소리는 공기를 앞뒤로 밀고 당기는 종파다. 그래프에서 소리를 물결로 그리는 것은 빽빽함을 높이로 옮겨 그린 것이다(그림 F1).")+
 '</div>')
html=page("G01","그림 G01 · 소리는 무엇인가","그림 G01 · 소리의 정체 · 레슨 1-1","소리는 공기가 이웃을 미는 일이다","소리가 생겨 귀에 닿기까지, 공기가 하는 일을 네 장으로 나눠 보여 준다.",body,"흐름 층(도식) 그림이다. 근거 게시글: A1, B1, B3. 알갱이 크기와 간격은 실제 비율이 아니다.",1290)
save("Fig2-G01-Source.dc.html", html)
