import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *
from retex import svg

def poly(pts, color=INK, w=2.5, extra=""):
    return '<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f'" stroke="{color}" stroke-width="{w}" fill="none" {extra}/>'
def dim_h(x1, x2, y, label, color=INK, above=True):
    t = y-8 if above else y+18
    return (f'<path d="M{x1} {y-6} V{y+6} M{x2} {y-6} V{y+6} M{x1} {y} H{x2}" stroke="{color}" stroke-width="1.4"/>'
            f'<text x="{(x1+x2)/2}" y="{t}" text-anchor="middle" class="l" style="fill:{color}">{label}</text>')

# ---------- P04 진자와 궤적 + 원운동 ----------
p=[]
# 받침과 진자
p.append(f'<rect x="60" y="20" width="160" height="8" rx="2" fill="#4e5968"/>')
px,py=140,28; L=110
for ang,op in [(-22,0.25),(0,0.25),(22,1)]:
    a=math.radians(ang); bx=px+L*math.sin(a); by=py+L*math.cos(a)
    p.append(f'<path d="M{px} {py} L{bx:.1f} {by:.1f}" stroke="{INK}" stroke-width="1.6" opacity="{op}"/><circle cx="{bx:.1f}" cy="{by:.1f}" r="11" fill="#8b95a1" opacity="{op}"/>')
a=math.radians(22); p.append(f'<path d="M{px+L*math.sin(-a)+6:.1f} {py+L*math.cos(a)+22:.1f} Q{px} {py+L+32} {px+L*math.sin(a)-6:.1f} {py+L*math.cos(a)+22:.1f}" stroke="{ACT}" stroke-width="1.6" fill="none"/>')
p.append(f'<text x="{px}" y="{py+L+50}" text-anchor="middle" class="c" style="fill:{ACT}">좌우로 흔들림</text>')
# 종이 띠 (아래로 흐름) + 궤적
p.append(f'<rect x="250" y="40" width="290" height="140" fill="#fafbfc" stroke="{DEC}"/>')
p.append(f'<circle cx="250" cy="110" r="0"/>')
tr=[(x, 110-46*math.sin((x-260)/22)) for x in range(260,531,3)]
p.append(poly(tr, ACT, 2.4))
p.append(arrow(540,196,260,196,MUT,1.6)); p.append(f'<text x="400" y="214" text-anchor="middle" class="c">종이가 일정한 빠르기로 지나간다</text>')
p.append(f'<text x="395" y="32" text-anchor="middle" class="l b">흔들림을 종이에 기록하면 사인파가 된다</text>')
# 아래: 원운동 3단계
for i,deg in enumerate((60,180,300)):
    ox=40+i*180; cy=290; r=34
    p.append(f'<circle cx="{ox+r}" cy="{cy}" r="{r}" fill="none" stroke="{DEC}" stroke-width="1.5"/>')
    for d in (0,90,180,270):
        aa=math.radians(d); p.append(f'<path d="M{ox+r+(r-4)*math.cos(aa):.1f} {cy-(r-4)*math.sin(aa):.1f} L{ox+r+(r+4)*math.cos(aa):.1f} {cy-(r+4)*math.sin(aa):.1f}" stroke="{MUT}" stroke-width="1.2"/>')
    aa=math.radians(deg); hx=ox+r+r*math.cos(aa); hy=cy-r*math.sin(aa)
    p.append(f'<path d="M{ox+r} {cy} L{hx:.1f} {hy:.1f}" stroke="{INK}" stroke-width="2"/><circle cx="{hx:.1f}" cy="{hy:.1f}" r="4" fill="{ACT}"/>')
    sx0=ox+2*r+10; w=74
    pts=[(sx0+w*t/360, cy-r*math.sin(math.radians(t))) for t in range(0,deg+1,5)]
    p.append(poly(pts, ACT, 2))
    p.append(f'<path d="M{hx:.1f} {hy:.1f} H{pts[-1][0]:.1f}" stroke="{ACT}" stroke-width="1" stroke-dasharray="3 3"/>')
    p.append(f'<path d="M{sx0} {cy} H{sx0+w}" stroke="{DEC}"/>')
    p.append(f'<text x="{ox+r}" y="{cy+56}" text-anchor="middle" class="c">{deg}°</text>')
s04=svg(560,356,"위: 받침에 매단 진자가 좌우로 흔들리고, 옆으로 흐르는 종이 띠에 그 궤적이 사인파로 그려진다. 아래: 원 위를 도는 점의 높이를 옆으로 옮기면 60도, 180도, 300도까지 사인파가 자라는 세 단계",p)

# ---------- P64 발음체 도감 ----------
p=[]
def tile(x, y, title, sub):
    p.append(f'<rect x="{x}" y="{y}" width="126" height="150" rx="10" fill="#f9fafb" stroke="#e5e8eb"/>')
    p.append(f'<text x="{x+63}" y="{y+176}" text-anchor="middle" class="l b">{title}</text><text x="{x+63}" y="{y+194}" text-anchor="middle" class="c">{sub}</text>')
y0=30
# 성대 (위에서 본 후두)
x=8; cx=x+63; cy=y0+75
p.append(f'<ellipse cx="{cx}" cy="{cy}" rx="44" ry="56" fill="#f3c9c0" stroke="#b0756a" stroke-width="2"/>')
p.append(f'<path d="M{cx-4} {cy-44} L{cx-20} {cy+44} M{cx+4} {cy-44} L{cx+20} {cy+44}" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>')
p.append(f'<path d="M{cx-4} {cy-44} L{cx-20} {cy+44} M{cx+4} {cy-44} L{cx+20} {cy+44}" stroke="{ACT}" stroke-width="2.4"/>')
p.append(f'<path d="M{cx-4} {cy-44} L{cx} {cy-50} L{cx+4} {cy-44}" stroke="#b0756a" stroke-width="2" fill="none"/>')
tile_titles=[("목소리","성대 두 장이 떤다"),("기타·피아노","줄이 떤다"),("클라리넷·색소폰","리드가 떤다"),("드럼","가죽이 떤다")]
# 줄 (기타 브리지 부분)
x=146; p.append(f'<rect x="{x+16}" y="{y0+20}" width="94" height="110" rx="6" fill="#c8915a"/><circle cx="{x+63}" cy="{y0+60}" r="22" fill="#3b2a1a"/><rect x="{x+28}" y="{y0+104}" width="70" height="10" fill="#2b2b2b"/>')
for k in range(6):
    xx=x+38+k*10; p.append(f'<path d="M{xx} {y0+10} V{y0+109}" stroke="#e6e6e6" stroke-width="{1+k*0.25}"/>')
xx=x+68; p.append(f'<path d="M{xx} {y0+10} Q{xx+6} {y0+60} {xx} {y0+109} M{xx} {y0+10} Q{xx-6} {y0+60} {xx} {y0+109}" stroke="{ACT}" stroke-width="1.6" fill="none"/>')
# 리드 (마우스피스 옆모습)
x=284; mx=x+20
p.append(f'<path d="M{mx} {y0+40} L{mx+70} {y0+52} L{mx+86} {y0+70} L{mx+70} {y0+88} L{mx} {y0+96} Z" fill="#2b2b2b"/>')
p.append(f'<rect x="{mx-6}" y="{y0+34}" width="12" height="68" fill="#2b2b2b"/>')
p.append(f'<path d="M{mx+10} {y0+98} L{mx+88} {y0+80}" stroke="#d9b56b" stroke-width="7" stroke-linecap="round"/>')
p.append(f'<path d="M{mx+56} {y0+92} Q{mx+74} {y0+96} {mx+90} {y0+88}" stroke="{ACT}" stroke-width="1.6" fill="none"/>')
p.append(f'<rect x="{mx+22}" y="{y0+92}" width="16" height="12" fill="#8b95a1"/>')
# 북 가죽
x=422; cx=x+63; cy=y0+80
p.append(f'<path d="M{cx-50} {cy-14} V{cy+40} Q{cx} {cy+60} {cx+50} {cy+40} V{cy-14}" fill="#c0392b" stroke="#7f241b" stroke-width="2"/>')
p.append(f'<ellipse cx="{cx}" cy="{cy-14}" rx="50" ry="16" fill="#f4f1ea" stroke="#9e9e9e" stroke-width="2"/>')
p.append(f'<ellipse cx="{cx}" cy="{cy-14}" rx="32" ry="9" fill="none" stroke="{ACT}" stroke-width="1.6"/><ellipse cx="{cx}" cy="{cy-14}" rx="16" ry="4.5" fill="none" stroke="{ACT}" stroke-width="1.6"/>')
p.append(f'<path d="M{cx+8} {cy-60} L{cx+46} {cy-24}" stroke="#d9b56b" stroke-width="5" stroke-linecap="round"/>')
for i,(t,sub) in enumerate(tile_titles):
    tile(8+i*138, y0, t, sub)
# 타일을 그림 뒤로 보내기 위해 순서를 바꾼다
tiles=[q for q in p if 'fill="#f9fafb"' in q or 'class="l b"' in q]
rest=[q for q in p if q not in tiles]
s64=svg(560,240,"발음체 네 가지. 위에서 본 성대 두 장, 기타 줄, 클라리넷 마우스피스에 붙은 리드, 위에서 보이는 드럼 가죽. 떨리는 부분에 파란 선",tiles+rest)

# ---------- P05 1초 창 ----------
p=[]
def win(y, n, lab):
    x0,x1=70,500
    p.append(f'<rect x="{x0}" y="{y-44}" width="{x1-x0}" height="88" fill="#f2f8ff" stroke="{ACT}" stroke-width="1.5" stroke-dasharray="5 4"/>')
    pts=[(x, y-34*math.sin(2*math.pi*n*(x-x0)/(x1-x0))) for x in range(x0, x1+1, 2)]
    p.append(poly(pts, INK, 2.2))
    p.append(f'<path d="M{x0} {y} H{x1}" stroke="{DEC}"/>')
    if n<=4:
        for k in range(n):
            xx=x0+(x1-x0)*(k+0.25)/n; p.append(badge(xx, y-56, k+1))
    p.append(f'<text x="{x1+14}" y="{y+5}" class="l b">{lab}</text>')
win(90,3,"3Hz")
win(240,8,"8Hz")
p.append(dim_h(70,500,330,"1초",INK,False))
p.append(f'<text x="20" y="95" class="c">느림</text><text x="20" y="245" class="c">빠름</text>')
s05=svg(560,360,"1초 길이의 파란 점선 창 두 개. 위 창에는 파형이 세 번 오르내려 번호 1, 2, 3이 붙고 3Hz. 아래 창에는 여덟 번 오르내려 8Hz",p)

# ---------- P01 보강 파형 해부도 ----------
p=[]; X0,Y0,W,A=70,150,360,80
p.append(f'<path d="M{X0-10} {Y0} H{X0+W+90}" stroke="{DEC}" stroke-width="1.4"/>')
pts=[(X0+t, Y0-A*math.sin(2*math.pi*t/W)) for t in range(0, int(W*1.25)+1, 2)]
p.append(poly(pts, INK, 3))
p.append(f'<path d="M{X0} {Y0} L{X0+W/4} {Y0-A}" stroke="none"/>')
# 진폭
p.append(f'<path d="M{X0+W/4} {Y0} V{Y0-A}" stroke="{ACT}" stroke-width="1.6" stroke-dasharray="4 3"/>')
p.append(arrow(X0+W/4,Y0-A/2,X0+W/4,Y0-A+3,ACT,1.8)); p.append(arrow(X0+W/4,Y0-A/2,X0+W/4,Y0-3,ACT,1.8))
p.append(f'<text x="{X0+W/4-8}" y="{Y0-12}" text-anchor="end" class="l" style="fill:{ACT}">진폭</text>')
# 주기
p.append(dim_h(X0, X0+W, Y0+A+30, "주기 T · 한 번 떠는 데 걸린 시간"))
p.append(f'<path d="M{X0} {Y0} V{Y0+A+36} M{X0+W} {Y0} V{Y0+A+36}" stroke="{DEC}" stroke-dasharray="3 3"/>')
p.append(dim_h(X0, X0+W, Y0+A+76, "파장 λ · 그동안 소리가 간 거리", MUT))
p.append(f'<text x="{X0+W/2}" y="{Y0+A+112}" text-anchor="middle" class="c">파장 = 주기 × 음속(약 340m/s)</text>')
# 시작점
p.append(f'<circle cx="{X0}" cy="{Y0}" r="5" fill="{RED}"/>'); p.append(arrow(X0-40,Y0-50,X0-6,Y0-6,RED,1.8))
p.append(f'<text x="{X0-48}" y="{Y0-58}" class="l" style="fill:{RED}">시작점 · 위상 0°</text>')
p.append(f'<text x="{X0+W+92}" y="{Y0+18}" text-anchor="end" class="c">조용할 때</text>')
s01=svg(560,360,"사인파 한 주기 남짓에 치수선. 가운데 선에서 꼭대기까지 진폭, 한 번 오르내리는 가로 길이에 주기 T, 같은 길이를 거리로 보면 파장, 맨 왼쪽 빨간 점이 시작점",p)

body=('<div class="fg-row">'+
 cell(s04,"흔들림을 기록하면 파형이 된다","진자의 궤적, 원 위를 도는 점","진자의 흔들림을 흐르는 종이에 기록하면 매끈한 물결, 사인파(sine wave)가 된다. 원 위를 도는 점의 높이를 옆으로 옮겨도 같은 곡선이 나온다.")+
 cell(s64,"소리를 내는 것은 모두 떤다","발음체(소리를 내는 물체) 도감","목소리는 성대, 기타는 줄, 클라리넷은 리드, 드럼은 가죽이 떤다. 무엇이 떠느냐에 따라 같은 높이도 다른 소리(음색)로 들린다.")+
 '</div><div class="fg-row">'+
 cell(s05,"1초에 몇 번 떠나 센다","주파수(frequency) = 1초에 떠는 횟수","1초에 3번 떨면 3Hz(헤르츠)다. 실제 목소리는 1초에 수백 번 떤다. 많이 떨수록 높은 소리다.")+
 cell(s01,"파형 한 장에 이름 넷","파형 해부도","높이는 진폭(크기), 한 번 오르내리는 시간은 주기, 그동안 소리가 간 거리는 파장이다. 시작점이 어긋난 정도를 위상(phase)이라 한다(그림 G06).")+
 '</div>')
html=page("G02","그림 G02 · 떨림과 파형","그림 G02 · 떨림과 파형 · 레슨 1-1","소리는 떨림이고, 떨림은 파형으로 그린다","떨림을 종이에 옮기는 법, 떠는 물체, 떨림을 세는 법, 파형의 이름을 차례로 보여 준다.",body,"근거 게시글: A2, B2, B4, B5, B7, B9. 파형 크기와 간격은 실제 비율이 아니다.",1310)
save("Fig2-G02-Vibration.dc.html", html)
