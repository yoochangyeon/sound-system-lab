import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *
from retex import svg

def poly(pts, color=INK, w=2.5, extra=""):
    return '<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f'" stroke="{color}" stroke-width="{w}" fill="none" {extra}/>'
def lx(f, x0=40, x1=520): return x0+(x1-x0)*math.log10(f/20)/3
def fl(f): return f"{f//1000}k" if f>=1000 else str(f)

# ---------- P06 로그 주파수 축 ----------
p=[]
p.append('<defs><linearGradient id="g03band" x1="0" x2="1"><stop offset="0" stop-color="#1b3f8f"/><stop offset="0.5" stop-color="#3182f6"/><stop offset="1" stop-color="#b9dcff"/></linearGradient></defs>')
p.append(f'<rect x="{lx(20)}" y="70" width="{lx(20000)-lx(20)}" height="22" rx="4" fill="url(#g03band)"/>')
for f in (20,50,100,200,500,1000,2000,5000,10000,20000):
    big=f in (20,100,1000,10000,20000)
    p.append(f'<path d="M{lx(f):.1f} 92 V{104 if big else 99}" stroke="{INK}" stroke-width="1.3"/>')
    p.append(f'<text x="{lx(f):.1f}" y="{120}" text-anchor="middle" class="{"l b" if big else "c"}">{fl(f)}</text>')
p.append(f'<text x="{lx(20)}" y="56" class="c">낮은 소리</text><text x="{lx(20000)}" y="56" text-anchor="end" class="c">높은 소리 (Hz)</text>')
for a,b in [(100,1000),(1000,10000)]:
    p.append(f'<path d="M{lx(a)+4:.1f} 140 Q{(lx(a)+lx(b))/2:.1f} 160 {lx(b)-4:.1f} 140" stroke="{ACT}" stroke-width="1.6" fill="none"/>')
    p.append(f'<text x="{(lx(a)+lx(b))/2:.1f}" y="172" text-anchor="middle" class="c" style="fill:{ACT}">같은 간격 = 10배</text>')
rows=[(20,100,"웅웅·둔탁",MUT),(90,255,"목소리 기본음",'#0a9f5c'),(200,500,"따뜻함·몸통",'#fe8c00'),(2000,4000,"또렷함",ACT),(6000,9000,"치찰음(스·츠)",'#7b61ff')]
for i,(a,b,t,c) in enumerate(rows):
    y=200+i*28
    p.append(f'<rect x="{lx(a):.1f}" y="{y}" width="{max(6,lx(b)-lx(a)):.1f}" height="12" rx="3" fill="{c}"/>')
    tx=lx(b)+8; anc="start"
    if tx>430: tx=lx(a)-8; anc="end"
    p.append(f'<text x="{tx:.1f}" y="{y+11}" text-anchor="{anc}" class="l">{t}</text>')
s06=svg(560,350,"20Hz에서 20kHz까지 파랑에서 연한 하늘색으로 변하는 띠와 눈금. 100에서 1k, 1k에서 10k가 같은 간격이라는 표시. 아래에 웅웅 20~100Hz, 목소리 기본음 90~255Hz, 따뜻함 200~500Hz, 또렷함 2~4kHz, 치찰음 6~9kHz 막대",p)

# ---------- P63 가청 범위 ----------
p=[]; X0,X1=110,450
def lx2(f): return X0+(X1-X0)*math.log10(f/20)/3
p.append(f'<rect x="20" y="110" width="520" height="34" rx="6" fill="#f2f4f6"/>')
p.append(f'<rect x="{X0}" y="110" width="{X1-X0}" height="34" fill="{ACT}"/>')
p.append(f'<text x="{(X0+X1)/2}" y="132" text-anchor="middle" class="l w b">사람이 듣는 범위</text>')
p.append(f'<text x="{X0}" y="166" text-anchor="middle" class="l b">20Hz</text><text x="{X1}" y="166" text-anchor="middle" class="l b">20kHz</text>')
p.append(f'<text x="58" y="100" text-anchor="middle" class="c">초저음</text><text x="500" y="100" text-anchor="middle" class="c">초음파</text>')
# 왼쪽: 서브우퍼 (몸으로 느끼는 떨림)
sx,sy=58,230
p.append(f'<rect x="{sx-40}" y="{sy-44}" width="80" height="88" rx="4" fill="#2b2f33"/><circle cx="{sx}" cy="{sy}" r="32" fill="#1a1c1e" stroke="#4e5968" stroke-width="3"/><circle cx="{sx}" cy="{sy}" r="12" fill="#33373c"/>')
for k in (1,2): p.append(f'<path d="M{sx+44+k*8} {sy-20} Q{sx+50+k*8} {sy} {sx+44+k*8} {sy+20}" stroke="{MUT}" stroke-width="1.4" fill="none"/>')
p.append(f'<text x="{sx}" y="{sy+66}" text-anchor="middle" class="c">귀보다 몸으로 느낀다</text>')
# 오른쪽: 호루라기
hx,hy=500,226
p.append(f'<path d="M{hx-36} {hy-10} H{hx+4} Q{hx+30} {hy-10} {hx+30} {hy+12} Q{hx+30} {hy+34} {hx+4} {hy+34} Q{hx-14} {hy+34} {hx-14} {hy+14} H{hx-36} Z" fill="#c0c6cc" stroke="#6b7684" stroke-width="2"/>')
p.append(f'<rect x="{hx-20}" y="{hy-10}" width="8" height="8" fill="#6b7684"/><circle cx="{hx+30}" cy="{hy-10}" r="4" fill="none" stroke="#6b7684" stroke-width="2"/>')
p.append(f'<text x="{hx-4}" y="{hy+66}" text-anchor="middle" class="c">개 호루라기</text>')
# 나이
p.append(arrow(X1,190,X1-60,190,RED,2))
p.append(f'<text x="{X1-70}" y="195" text-anchor="end" class="c" style="fill:{RED}">나이 들수록 위쪽 끝이 낮아진다</text>')
p.append(f'<text x="280" y="290" text-anchor="middle" class="c">눈금은 로그(10배마다 같은 간격)</text>')
for f in (100,1000): p.append(f'<path d="M{lx2(f):.1f} 144 V152" stroke="#ffffff" stroke-width="1.5"/><text x="{lx2(f):.1f}" y="166" text-anchor="middle" class="c">{fl(f)}</text>')
s63=svg(560,310,"가운데 파란 막대가 20Hz에서 20kHz까지 사람이 듣는 범위. 왼쪽 밖은 초저음으로 서브우퍼 그림과 몸으로 느낀다는 말, 오른쪽 밖은 초음파로 개 호루라기. 빨간 화살표는 나이 들수록 위쪽 끝이 낮아진다는 뜻",p)

# ---------- P12 파장 비교 ----------
p=[]
def lane(y, length_px, cycles, label, scale_lab, extra):
    p.append(f'<text x="20" y="{y-38}" class="l b">{label}</text>')
    X0=40; pts=[(X0+t, y-18*math.sin(2*math.pi*cycles*t/length_px)) for t in range(0,int(length_px)+1,2)]
    p.append(poly(pts, ACT, 2.4))
    p.append(f'<path d="M{X0} {y+30} V{y+38} M{X0+length_px} {y+30} V{y+38} M{X0} {y+34} H{X0+length_px}" stroke="{INK}" stroke-width="1.4"/>')
    p.append(f'<text x="{X0+length_px/2}" y="{y+54}" text-anchor="middle" class="l">{scale_lab}</text>')
    p.append(extra)
# 50Hz: 6.8m, 1px = 6.8/400
door=f'<rect x="300" y="4" width="118" height="6" fill="{MUT}"/><text x="426" y="11" class="c">문 높이 2m</text>'
lane(48, 400, 1, "50Hz (낮은 베이스)", "파장 약 6.8m", door)
ruler=f'<rect x="440" y="164" width="96" height="14" fill="#f4e7c5" stroke="#b08a3c"/>'+"".join(f'<path d="M{440+k*9.6:.1f} 164 V{170 if k%5 else 173}" stroke="#b08a3c"/>' for k in range(11))+'<text x="488" y="196" text-anchor="middle" class="c">자 30cm</text>'
lane(160, 110, 1, "1kHz (말소리 근처)", "약 34cm", ruler)
coin=f'<circle cx="470" cy="272" r="24" fill="#d9d9d9" stroke="#8b95a1" stroke-width="2"/><text x="470" y="314" text-anchor="middle" class="c">동전 약 2.7cm</text>'
lane(272, 60, 1, "10kHz (치찰음 위)", "약 3.4cm", coin)
p.append(f'<text x="540" y="340" text-anchor="end" class="l b" style="fill:{ACT}">파장 = 음속 340m/s ÷ 주파수</text>')
p.append('<text x="20" y="364" class="c">줄마다 축척이 다르다 · 옆 물건과 견준다</text>')
s12=svg(560,376,"세 줄에 한 주기씩 그린 파형. 50Hz는 약 6.8m로 옆의 2m 문 높이의 세 배가 넘고, 1kHz는 약 34cm로 30cm 자와 비슷하고, 10kHz는 약 3.4cm로 동전보다 조금 크다. 크기 비교용으로 각 줄의 축척이 다르다",p)

# ---------- P96 소리 세기 ----------
p=[]
def spk(cx, cy, push, label, amp):
    # 옆에서 본 스피커 단면: 자석, 콘(앞으로 밀린 정도), 주변 테두리
    p.append(f'<rect x="{cx-70}" y="{cy-22}" width="30" height="44" fill="#4e5968"/>')
    p.append(f'<path d="M{cx-40} {cy-14} L{cx+20+push} {cy-66} M{cx-40} {cy+14} L{cx+20+push} {cy+66}" stroke="{INK}" stroke-width="3"/>')
    p.append(f'<path d="M{cx+20+push} {cy-66} Q{cx+28+push} {cy-70} {cx+30} {cy-74} M{cx+20+push} {cy+66} Q{cx+28+push} {cy+70} {cx+30} {cy+74}" stroke="{MUT}" stroke-width="2" fill="none"/>')
    p.append(f'<path d="M{cx+30} {cy-80} V{cy+80}" stroke="{DEC}" stroke-width="2" stroke-dasharray="3 3"/>')
    p.append(arrow(cx+40, cy, cx+40+push*3+8, cy, ACT, 2)); p.append(arrow(cx+40+push*3+8, cy, cx+40, cy, ACT, 2))
    X0=cx-70; pts=[(X0+t, cy+120-amp*math.sin(2*math.pi*2*t/170)) for t in range(0,171,2)]
    p.append(poly(pts, INK, 2.4)); p.append(f'<path d="M{X0} {cy+120} H{X0+170}" stroke="{DEC}"/>')
    p.append(f'<text x="{cx+15}" y="{cy+176}" text-anchor="middle" class="l b">{label}</text>')
spk(140,100,10,"크게 · 콘이 많이 움직인다",34)
spk(410,100,3,"작게 · 콘이 조금 움직인다",10)
p.append(f'<text x="280" y="20" text-anchor="middle" class="c">옆에서 본 스피커 · 점선은 멈춰 있을 때 콘 자리</text>')
s96=svg(560,300,"옆에서 본 스피커 단면 둘. 왼쪽은 콘이 앞으로 많이 밀리고 아래 파형의 진폭이 크다. 오른쪽은 콘이 조금 밀리고 파형 진폭이 작다. 두 파형의 오르내림 횟수는 같다",p)

body=('<div class="fg-row">'+
 cell(s06,"주파수는 10배씩 같은 간격으로 그린다","로그 주파수 축(20Hz~20kHz)","100에서 1k까지와 1k에서 10k까지가 같은 간격이다. 귀도 이렇게 듣기 때문에 EQ 화면과 RTA는 모두 이 축을 쓴다.")+
 cell(s63,"사람은 20Hz~20kHz를 듣는다","가청 범위(audible range)","이보다 낮으면 몸으로 느끼는 떨림, 높으면 들리지 않는 초음파다. 위쪽 끝은 나이가 들수록 낮아진다.")+
 '</div><div class="fg-row">'+
 cell(s12,"낮은 소리는 파장이 길다","파장(wavelength) 비교","50Hz 소리의 한 물결은 문 세 개 높이만큼 길고, 10kHz는 동전만 하다. 저음이 벽을 넘고 고음이 쉽게 막히는 까닭이다(그림 G23).")+
 cell(s96,"크기는 진폭이 정한다","같은 높이, 다른 크기","스피커 콘이 많이 움직이면 공기를 세게 밀어 큰 소리가 난다. 떠는 횟수(높이)는 그대로이고 폭(진폭)만 다르다.")+
 '</div>')
html=page("G03","그림 G03 · 주파수와 파장","그림 G03 · 주파수와 파장 · 레슨 1-1","높이는 떠는 횟수, 크기는 떠는 폭이다","주파수를 그리는 축, 듣는 범위, 파장의 실제 길이, 크기와 진폭의 관계를 보여 준다.",body,"근거 게시글: A2, A3, A6, B5, B6, B7. 대역 값은 그림 FrequencyMap과 레슨 3·5장 원고를 따랐다. 파장은 음속 340m/s로 셈했다.",1320)
save("Fig2-G03-Frequency.dc.html", html)
