import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *

# ---------- P24 콘덴서 마이크 겉과 속 ----------
p=[]
p.append(floor(280,96,230))
p.append(pencil_mic(520,70,0,2.6))
p.append(f'<rect x="200" y="58" width="60" height="24" fill="none"/>')
p.append(f'<text x="20" y="28" class="c">겉모습 · 연필처럼 가는 콘덴서 마이크</text>')
# 단면 확대
X=40; Y=150
p.append(gpanel(X-20,Y-14,540,190))
p.append(f'<text x="{X}" y="{Y+10}" class="c">반으로 잘라 본 속 (머리 쪽 확대)</text>')
# 진동판(금박) + 고정판(구멍 뚫린 금속)
p.append(f'<rect x="{X+400}" y="{Y+40}" width="5" height="110" rx="2" fill="url(#g2-gold)"/>')
p.append(f'<rect x="{X+380}" y="{Y+46}" width="12" height="98" rx="2" fill="url(#g2-metal-h)"/>')
for k in range(7): p.append(f'<rect x="{X+383}" y="{Y+52+k*13}" width="6" height="4" rx="2" fill="#1b1d20"/>')
p.append(f'<path d="M{X+392} {Y+48} V{Y+142}" stroke="#ffffff" stroke-width="0.8" opacity=".6"/>')
p.append(arrow(X+470,Y+95,X+412,Y+95,ACT,2)); p.append(f'<text x="{X+474}" y="{Y+100}" class="c" style="fill:{ACT}">소리</text>')
# 회로 기판
p.append(f'<rect x="{X+170}" y="{Y+62}" width="170" height="66" rx="4" fill="#1f6b45" filter="url(#g2-sh2)"/>')
for k,(xx,ww) in enumerate([(184,22),(218,34),(264,18),(294,30)]):
    p.append(f'<rect x="{X+xx}" y="{Y+78+(k%2)*14}" width="{ww}" height="14" rx="2" fill="url(#g2-plastic)"/>')
p.append(f'<path d="M{X+340} {Y+80} H{X+380} M{X+340} {Y+110} C{X+360} {Y+110} {X+370} {Y+150} {X+402} {Y+146}" stroke="url(#g2-gold)" stroke-width="2" fill="none"/>')
# XLR 핀
for k in range(3): p.append(f'<rect x="{X+20}" y="{Y+70+k*20}" width="44" height="6" rx="3" fill="url(#g2-gold)"/>')
p.append(f'<path d="M{X+64} {Y+73} H{X+170} M{X+64} {Y+93} H{X+170} M{X+64} {Y+113} H{X+170}" stroke="#b08a3c" stroke-width="1.6"/>')
p.append(f'<text x="{X+120}" y="{Y+152}" class="c" style="fill:{RED}">← 48V도 이 선으로 들어온다</text>')
for (bx,by,n,t) in [(X+402,Y+28,1,"진동판"),(X+372,Y+168,2,"고정판"),(X+254,Y+48,3,"회로"),(X+42,Y+150,4,"출력 단자")]:
    p.append(badge3(bx,by,n)); p.append(f'<text x="{bx+16}" y="{by+5}" class="l b">{t}</text>')
s24=svg(560,350,"위: 은색 연필형 콘덴서 마이크 옆모습. 아래: 머리 쪽 단면 확대. 1 금색 얇은 진동판과 2 구멍 뚫린 고정판이 아주 가까이 마주 있고, 3 초록 회로 기판, 4 출력 단자 금색 핀. 48V가 출력 단자 선으로 들어온다",p)

# ---------- P71 마이크 종류별 쓰는 곳 ----------
p=[]
def tile(x, title, kind):
    p.append(gpanel(x,16,166,260))
    p.append(f'<text x="{x+83}" y="246" text-anchor="middle" class="l b">{title}</text><text x="{x+83}" y="264" text-anchor="middle" class="c" style="fill:{ACT if kind=="콘덴서" else MUT}">{kind}</text>')
# 1 기타 앰프 + 다이내믹
x=14; p.append(tile(x,"기타 앰프·드럼","다이내믹") or "")
p.append(floor(x+83,212,62))
p.append(f'<rect x="{x+28}" y="96" width="110" height="114" rx="5" fill="url(#g2-cab)"/>')
p.append(f'<rect x="{x+36}" y="112" width="94" height="90" rx="3" fill="#1c1e21"/><rect x="{x+36}" y="112" width="94" height="90" rx="3" fill="url(#g2-perf)" opacity=".6"/>')
p.append(f'<rect x="{x+28}" y="96" width="110" height="14" rx="4" fill="url(#g2-plastic)"/>')
for k in range(4): p.append(knob(x+46+k*20,103,4,-30+k*20))
p.append(mic57(x+90,150,0,0.6))
p.append(f'<path d="M{x+20} 150 L{x+20} 210" stroke="url(#g2-metald-h)" stroke-width="4"/>')
# 2 성가대 위 매단 콘덴서
x=194; tile(x,"성가대","콘덴서")
for r in range(3):
    yy=170+r*14; p.append(f'<rect x="{x+20-r*0}" y="{yy}" width="126" height="14" fill="url(#g2-wood)"/>')
    for k in range(5):
        cx=x+34+k*24+(r%2)*6; p.append(f'<circle cx="{cx}" cy="{yy-14+r*0}" r="8" fill="url(#g2-ball)" opacity=".85"/><path d="M{cx-10} {yy} Q{cx} {yy-12} {cx+10} {yy}" fill="#8b95a1"/>')
p.append(f'<path d="M{x+83} 20 V92" stroke="#2b2f33" stroke-width="1.5"/>')
p.append(pencil_mic(x+83,130,90,0.42))
p.append(f'<text x="{x+92}" y="60" class="c">천장에서</text>')
# 3 피아노
x=374; tile(x,"피아노","콘덴서")
p.append(floor(x+83,214,64))
p.append(f'<path d="M{x+20} 150 H{x+146} V176 H{x+20} Z" fill="url(#g2-plastic)"/>')
p.append(f'<path d="M{x+20} 150 L{x+130} 86 L{x+136} 92 L{x+30} 150 Z" fill="url(#g2-plastic)"/>')
p.append(f'<path d="M{x+30} 150 L{x+132} 90" stroke="#fff" stroke-opacity=".25"/>')
p.append(f'<path d="M{x+30} 176 V212 M{x+136} 176 V212" stroke="#1b1d20" stroke-width="5"/>')
p.append(pencil_mic(x+70,140,62,0.42))
p.append(f'<path d="M{x+52} 107 L{x+20} 70" stroke="url(#g2-metald-h)" stroke-width="3"/>')
s71=svg(560,290,"카드 셋. 기타 앰프 앞 다이내믹 마이크, 성가대 위에 천장에서 매단 콘덴서 마이크, 뚜껑을 연 그랜드 피아노 안을 향한 콘덴서 마이크",p)

# ---------- P72 감도 차이 ----------
p=[]
def scene(x, title, R, mic, sens_lab, ok):
    p.append(gpanel(x,16,256,300))
    p.append(f'<text x="{x+20}" y="44" class="l b">{title}</text>')
    mx,my=x+128,170
    p.append(f'<circle cx="{mx}" cy="{my}" r="{R}" fill="{ACT}" opacity=".08" stroke="{ACT}" stroke-dasharray="4 4"/>')
    # 목소리(입)
    p.append(f'<circle cx="{mx-60}" cy="{my}" r="14" fill="url(#g2-skin)" stroke="#c9917a"/><text x="{mx-60}" y="{my+34}" text-anchor="middle" class="c">목소리</text>')
    p.append(arrow(mx-44,my,mx-22,my,ACT,3.2))
    p.append(mic)
    # 모니터
    p.append(wedge(mx+56,my-82,52,30,-1))
    p.append(f'<text x="{mx+82}" y="{my-92}" text-anchor="middle" class="c">무대 모니터</text>')
    if ok: p.append(arrow(mx+66,my-44,mx+26,my-14,DEC,1.6,"4 3")); p.append(f'<text x="{mx+128-8}" y="{my+120}" text-anchor="end" class="c">모니터 소리는 조금</text>')
    else: p.append(arrow(mx+66,my-44,mx+20,my-10,RED,3)); p.append(f'<text x="{mx+128-8}" y="{my+120}" text-anchor="end" class="c" style="fill:{RED}">모니터 소리까지 크게 → 하울링이 쉽다</text>')
    p.append(f'<text x="{x+20}" y="64" class="c" style="fill:{ACT}">{sens_lab}</text>')
scene(16,"다이내믹",58,mic58(144+0,170,180,0.5),"파란 점선: 잘 받는 거리",True)
scene(288,"콘덴서",112,pencil_mic(416-14,170,180,0.55),"작은 소리도, 먼 소리도 잘 받는다",False)
s72=svg(560,330,"두 카드. 왼쪽 다이내믹 마이크는 잘 받는 범위 원이 작아 앞의 목소리만 크게 받고 뒤 모니터 소리는 조금 받는다. 오른쪽 콘덴서 마이크는 범위 원이 커서 모니터 소리까지 크게 받아 하울링이 쉽다",p)

# ---------- P73 화살표 지향성 ----------
p=[]
def polar(cx, cy, covered):
    if not covered:
        pts=[]
        for d in range(0,361,5):
            a=math.radians(d); r=70*(0.5+0.5*math.cos(a))+6
            pts.append((cx+r*math.cos(a), cy+r*math.sin(a)))
        p.append('<path d="M'+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)+f' Z" fill="{ACT}" opacity=".08" stroke="{ACT}" stroke-opacity=".4"/>')
        for d,L,c,w in [(0,60,ACT,3.4),(40,46,ACT,2.4),(-40,46,ACT,2.4),(90,30,MUT,1.8),(-90,30,MUT,1.8),(150,30,RED,1.6)]:
            a=math.radians(d); sx=cx+(L+40)*math.cos(a); sy=cy+(L+40)*math.sin(a)
            p.append(arrow(sx,sy,cx+34*math.cos(a),cy+34*math.sin(a),c,w,"5 4" if c==RED else None))
        p.append(mic58(cx,cy,0,0.45))
        p.append(f'<text x="{cx+80}" y="{cy-56}" class="l b" style="fill:{ACT}">앞: 잘 받는다</text><text x="{cx-120}" y="{cy+64}" class="l b" style="fill:{RED}">뒤: 흘려보낸다</text>')
    else:
        for d in range(0,360,45):
            a=math.radians(d); sx=cx+86*math.cos(a); sy=cy+86*math.sin(a)
            p.append(arrow(sx,sy,cx+36*math.cos(a),cy+36*math.sin(a),RED,2.6))
        p.append(mic58(cx,cy,0,0.45))
        p.append(f'<path d="M{cx-18} {cy-20} C{cx+4} {cy-30} {cx+24} {cy-18} {cx+24} {cy} C{cx+24} {cy+18} {cx+4} {cy+30} {cx-18} {cy+20} C{cx-30} {cy+12} {cx-30} {cy-12} {cx-18} {cy-20} Z" fill="url(#g2-skin)" stroke="#c9917a" stroke-width="1.5" filter="url(#g2-sh2)"/>')
        for k in range(3): p.append(f'<path d="M{cx-14+k*10} {cy-22} Q{cx-10+k*10} {cy} {cx-14+k*10} {cy+22}" stroke="#c9917a" stroke-width="1" fill="none"/>')
        p.append(f'<text x="{cx}" y="{cy+118}" text-anchor="middle" class="l b" style="fill:{RED}">손으로 감싸면 사방에서 받는다</text>')
p.append(gpanel(10,16,270,300)); p.append(gpanel(290,16,260,300))
polar(150,160,False); polar(420,160,True)
p.append(f'<text x="30" y="300" class="c">위에서 본 모습 · 화살표 굵기 = 받는 정도</text>')
s73=svg(560,330,"위에서 본 마이크 두 장면. 왼쪽: 마이크 앞에서 오는 굵은 파란 화살표, 옆은 가는 회색, 뒤는 가는 빨간 점선으로 거의 받지 않는다. 오른쪽: 손이 마이크 머리를 감싸 여덟 방향 모두에서 빨간 화살표가 들어온다",p)

body=('<div class="fg-row">'+
 cell(s24,"콘덴서는 전기로 떨림을 잡는다","콘덴서 마이크(condenser microphone)의 겉과 속","아주 얇은 진동판이 고정판 가까이에서 떨면 둘 사이 전기가 바뀐다. 이 방식은 회로가 있어야 해서 48V 팬텀 전원이 필요하다(다이내믹 마이크의 속은 그림 D1).")+
 cell(s71,"자리마다 맞는 마이크가 있다","마이크 종류별 쓰는 곳","시끄럽고 가까운 소리는 튼튼한 다이내믹, 멀리서 섬세하게 받을 소리(성가대, 피아노)는 콘덴서가 맡는다.")+
 '</div><div class="fg-row">'+
 cell(s72,"콘덴서는 멀리까지 듣는다","감도(sensitivity) 차이","콘덴서는 작은 소리도 잘 받는 대신 무대 모니터 소리까지 받아 하울링이 쉽다. 시끄러운 무대의 보컬에는 다이내믹이 편하다.")+
 cell(s73,"마이크는 앞을 듣는다","지향성(polar pattern)과 잡는 손","보통 보컬 마이크는 앞을 잘 받고 뒤를 흘린다. 머리를 손으로 감싸면 뒤 구멍이 막혀 사방을 받게 되고 하울링이 난다.")+
 '</div>')
html=page("G08","그림 G08 · 마이크 고르기","그림 G08 · 마이크 고르기 · 레슨 2-2","마이크는 속이 다르면 듣는 법도 다르다","콘덴서 마이크의 속, 자리별 쓰임, 감도 차이, 앞을 듣는 성질을 보여 준다.",body,"근거 게시글: A9, A10, A11, B20. 실물 층 + 흐름 층. 마이크는 대표 기종 생김새를 따르되 로고와 모델명은 넣지 않았다.",1280)
save("Fig2-G08-Mics.dc.html", html)
