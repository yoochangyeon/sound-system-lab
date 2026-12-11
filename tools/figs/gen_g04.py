import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *
from retex import svg

def poly(pts, color=INK, w=2.5, extra=""):
    return '<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f'" stroke="{color}" stroke-width="{w}" fill="none" {extra}/>'

# ---------- P11 dB 자 ----------
p=[]; X=150; Y0,Y1=330,30   # 0 dB 아래, 120 dB 위
def y(db): return Y0-(Y0-Y1)*db/120
p.append('<defs><linearGradient id="g04r" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e8f3ff"/><stop offset="0.7" stop-color="#3182f6"/><stop offset="1" stop-color="#d22030"/></linearGradient></defs>')
p.append(f'<rect x="{X-14}" y="{Y1}" width="28" height="{Y0-Y1}" rx="4" fill="url(#g04r)"/>')
for db in range(0,121,10):
    p.append(f'<path d="M{X+14} {y(db):.1f} H{X+22}" stroke="{INK}" stroke-width="1.2"/><text x="{X-22}" y="{y(db)+4:.1f}" text-anchor="end" class="c">{db}</text>')
marks=[(0,"겨우 들리는 소리 · 0 dB의 기준",INK),(30,"아주 조용한 방",MUT),(60,"마주 보고 하는 대화",MUT),(85,"오래 들으면 귀가 상할 수 있는 선",'#d97706'),(100,"아주 큰 공연 앞자리",MUT),(120,"귀가 아프다",RED)]
for db,t,c in marks:
    p.append(f'<circle cx="{X}" cy="{y(db):.1f}" r="5" fill="#ffffff" stroke="{c}" stroke-width="2.4"/>')
    p.append(f'<path d="M{X+26} {y(db):.1f} H{X+44}" stroke="{c}" stroke-width="1.5"/><text x="{X+50}" y="{y(db)+4.5:.1f}" class="l" style="fill:{c}">{db} dB · {t}</text>')
p.append(f'<text x="{X-22}" y="18" text-anchor="end" class="c">dB SPL</text>')
p.append(f'<text x="560" y="350" text-anchor="end" class="c">30·60·100은 대략 값</text>')
s11=svg(560,356,"세로 자 0~120 dB SPL. 아래 0은 겨우 들리는 소리로 기준, 30 조용한 방, 60 대화, 85 오래 들으면 귀가 상할 수 있는 선, 100 큰 공연 앞자리, 120 귀가 아프다",p)

# ---------- P97 10log와 20log ----------
p=[]
def col(x, title, formula, rows, note, c):
    p.append(f'<rect x="{x}" y="20" width="250" height="310" rx="12" fill="#f9fafb" stroke="#e5e8eb"/>')
    p.append(f'<text x="{x+20}" y="54" class="l b">{title}</text>')
    p.append(f'<text x="{x+20}" y="84" class="b" style="font-size:20px;fill:{c}">{formula}</text>')
    for i,(a,b,w) in enumerate(rows):
        yy=124+i*58
        p.append(f'<text x="{x+20}" y="{yy+15}" class="l">{a}</text>')
        p.append(f'<rect x="{x+86}" y="{yy}" width="{w}" height="22" rx="4" fill="{c}"/>')
        p.append(f'<text x="{x+92+w}" y="{yy+16}" class="l b">{b}</text>')
    p.append(f'<text x="{x+20}" y="312" class="c">{note}</text>')
col(20,"세기(전력)로 셀 때","10 × log(비교 ÷ 기준)",[("2배","+3 dB",8),("10배","+10 dB",28),("100배","+20 dB",56)],"앰프 출력(W)처럼 힘의 양",MUT)
col(290,"압력·전압으로 셀 때","20 × log(비교 ÷ 기준)",[("2배","+6 dB",17),("10배","+20 dB",56),("100배","+40 dB",112)],"dB SPL, 믹서 미터·페이더",ACT)
s97=svg(560,340,"두 칸 비교. 왼쪽 세기로 셀 때 공식 10 log, 2배는 3dB, 10배는 10dB, 100배는 20dB. 오른쪽 압력이나 전압으로 셀 때 공식 20 log, 2배는 6dB, 10배는 20dB, 100배는 40dB",p)

# ---------- P46 소리 거리 자 ----------
p=[]; X0,X1=40,520
def xm(m): return X0+(X1-X0)*m/34
p.append(f'<rect x="{X0-30}" y="40" width="26" height="54" rx="3" fill="#2b2f33"/><circle cx="{X0-17}" cy="58" r="8" fill="#4e5968"/><circle cx="{X0-17}" cy="80" r="6" fill="#4e5968"/>')
p.append(f'<text x="{X0-17}" y="30" text-anchor="middle" class="c">스피커</text>')
for k in range(4):
    p.append(f'<path d="M{X0+8+k*16} 50 Q{X0+16+k*16} 67 {X0+8+k*16} 84" stroke="{DEC}" stroke-width="1.4" fill="none"/>')
p.append(f'<path d="M{X0} 120 H{X1}" stroke="{INK}" stroke-width="2"/>')
for m in range(0,35,2):
    big=m in (0,10,20,30,34); p.append(f'<path d="M{xm(m):.1f} 120 V{132 if big else 126}" stroke="{INK}" stroke-width="1.2"/>')
for m,t in [(1,"약 3ms"),(10,"약 29ms"),(20,"약 59ms"),(34,"0.1초")]:
    p.append(f'<text x="{xm(m):.1f}" y="152" text-anchor="middle" class="l b">{m}m</text><text x="{xm(m):.1f}" y="172" text-anchor="middle" class="l" style="fill:{ACT}">{t}</text>')
    p.append(f'<path d="M{xm(m):.1f} 100 V116" stroke="{ACT}" stroke-width="1.5"/>')
p.append(f'<text x="{X1}" y="26" text-anchor="end" class="l b">시간: 1초에 약 340m · 1m에 약 3ms</text>')
# 크기 줄
p.append(f'<text x="20" y="200" class="l b">크기: 거리가 두 배가 되면 약 6 dB 줄어든다</text>')
for i,(m,db) in enumerate([(1,"0"),(2,"−6"),(4,"−12"),(8,"−18"),(16,"−24")]):
    xx=60+i*104; h=96-i*18
    p.append(f'<rect x="{xx}" y="{340-h}" width="48" height="{h}" rx="4" fill="{ACT}" opacity="{1-i*0.15}"/>')
    p.append(f'<text x="{xx+24}" y="{332-h}" text-anchor="middle" class="l b">{db} dB</text><text x="{xx+24}" y="358" text-anchor="middle" class="c">{m}m</text>')
s46=svg(560,366,"위: 왼쪽 스피커에서 오른쪽으로 거리 자. 1m 약 3ms, 10m 약 29ms, 20m 약 59ms, 34m 0.1초. 아래: 1m, 2m, 4m, 8m, 16m에서 크기 막대가 0, -6, -12, -18, -24 dB로 줄어든다",p)

# ---------- P09 등청감 곡선 ----------
p=[]; GX0,GX1,GY0,GY1=60,530,300,40
def gx(f): return GX0+(GX1-GX0)*math.log10(f/20)/3
def gy(db): return GY0-(GY0-GY1)*(db-20)/90
p.append(f'<rect x="{gx(1000)}" y="{GY1}" width="{gx(5000)-gx(1000):.1f}" height="{GY0-GY1}" fill="#e8f3ff"/>')
p.append(f'<text x="{(gx(1000)+gx(5000))/2:.1f}" y="{GY1+18}" text-anchor="middle" class="l b" style="fill:{ACT}">귀가 가장 예민한 곳</text>')
p.append(f'<path d="M{GX0} {GY1} V{GY0} H{GX1}" stroke="{INK}" stroke-width="1.5" fill="none"/>')
for f in (20,100,1000,10000,20000):
    p.append(f'<path d="M{gx(f):.1f} {GY0} V{GY0+6}" stroke="{INK}"/><text x="{gx(f):.1f}" y="{GY0+22}" text-anchor="middle" class="c">{"20k" if f==20000 else ("10k" if f==10000 else ("1k" if f==1000 else f))}</text>')
pts=[(20,99),(31,84),(50,70),(80,58),(125,50),(200,45),(315,42),(500,41),(800,40),(1000,40),(1600,39),(2500,36),(3150,35),(4000,36),(5000,38),(6300,42),(8000,46),(10000,48),(12500,54),(16000,62),(20000,75)]
# 부드럽게 잇기
xs=[(gx(f),gy(d)) for f,d in pts]
d=f"M{xs[0][0]:.1f} {xs[0][1]:.1f}"
for i in range(len(xs)-1):
    p0=xs[max(i-1,0)]; p1=xs[i]; p2=xs[i+1]; p3=xs[min(i+2,len(xs)-1)]
    c1=(p1[0]+(p2[0]-p0[0])/6, p1[1]+(p2[1]-p0[1])/6); c2=(p2[0]-(p3[0]-p1[0])/6, p2[1]-(p3[1]-p1[1])/6)
    d+=f" C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}"
p.append(f'<path d="{d}" stroke="{INK}" stroke-width="3" fill="none"/>')
p.append(f'<text x="{GX0-10}" y="{GY1-14}" class="c">같은 크기로 들리려면 필요한 소리 크기 ↑</text>')
p.append(f'<text x="{GX1}" y="{GY0+44}" text-anchor="end" class="c">주파수 (Hz)</text>')
p.append(arrow(gx(40),gy(92)+30,gx(40),gy(92)+2,RED,1.8)); p.append(f'<text x="{gx(40)+10}" y="{gy(92)+44}" class="l" style="fill:{RED}">저음은 크게 내야 같게 들린다</text>')
s09=svg(560,350,"가로는 주파수, 세로는 같은 크기로 들리려면 필요한 소리 크기. 곡선은 저음 쪽에서 높고, 1kHz에서 5kHz 사이 파란 영역에서 가장 낮고, 아주 높은 쪽에서 다시 오른다",p)

body=('<div class="fg-row">'+
 cell(s11,"소리 크기는 dB로 잰다","dB SPL(음압 레벨) 자","0 dB는 소리가 없다는 뜻이 아니라 사람이 겨우 듣는 크기다. 85 dB 넘는 소리를 오래 들으면 귀가 상할 수 있다.")+
 cell(s97,"dB는 두 가지로 센다","10 log(세기)와 20 log(압력·전압)","같은 '2배'도 세기로는 +3 dB, 압력이나 전압으로는 +6 dB다. 믹서의 미터와 페이더는 오른쪽, 전압으로 센다.")+
 '</div><div class="fg-row">'+
 cell(s46,"소리는 거리만큼 늦고, 작아진다","소리 거리 자","1m 멀어질 때마다 약 3ms 늦게 닿는다. 거리가 두 배가 되면 약 6 dB 작아진다(실제 예배당에서는 덜 줄기도 한다).")+
 cell(s09,"귀는 높이마다 다르게 듣는다","등청감 곡선(equal-loudness contour)","같은 크기라도 1~5kHz는 크게, 저음은 작게 들린다. 그래서 믹스를 아주 작게 들으면 저음이 빠져 들린다. 예배 때와 같은 크기로 확인한다.")+
 '</div>')
html=page("G04","그림 G04 · 크기와 거리의 숫자","그림 G04 · dB와 거리 · 레슨 1-1, 3-2, 심화","dB와 ms, 숫자 두 개로 크기와 거리를 읽는다","소리 크기의 자, dB를 세는 두 방법, 거리에 따른 늦음과 줄어듦, 귀가 높이마다 다르게 듣는 모양을 보여 준다.",body,"근거 게시글: A1, A4, A30, B7, B8. 거리 두 배에 약 6 dB는 레슨 2-2 원고를 따랐다. 등청감 곡선은 모양만 보인 그림이고 값은 대략이다.",1320)
save("Fig2-G04-Decibel.dc.html", html)
