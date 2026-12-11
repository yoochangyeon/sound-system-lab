import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *

PUR, ORG, GRN = "#7b61ff", "#e8590c", "#1b8a4b"
def person(cx, cy, s=1.0):
    return (f'<g transform="translate({cx},{cy}) scale({s})"><circle cx="0" cy="-22" r="8" fill="url(#g2-skin)" stroke="#c9917a" stroke-width=".6"/>'
            f'<path d="M-11 8 C-11 -10 11 -10 11 8 Z" fill="#8b939c"/></g>')
def meter_v(x, y, n_on, n=8, h=80):
    o=f'<rect x="{x}" y="{y}" width="22" height="{h+8}" rx="4" fill="url(#g2-panel)"/>'
    seg=h/n
    for k in range(n):
        c = "#2fb344" if k<5 else ("#ffb020" if k<7 else RED)
        o+=f'<rect x="{x+4}" y="{y+4+h-(k+1)*seg+1:.1f}" width="14" height="{seg-2:.1f}" rx="1" fill="{c}" opacity="{1 if k<n_on else .15}"/>'
    return o

# ---------- P44 굴절 ----------
p=[]
for i,(y,title,warm_top,note,bend,far) in enumerate([(10,"낮 · 바닥이 뜨겁다",False,"소리가 위로 휜다 → 멀리서 작게 들린다",-1,3),(176,"저녁 · 바닥이 식었다",True,"소리가 아래로 휜다 → 멀리까지 크게 들린다",1,7)]):
    p.append(gpanel(10,y,540,150,12))
    # 온도층 띠
    cols = ["#fdecee","#fff4e6","#e8f0fe"] if not warm_top else ["#e8f0fe","#fff4e6","#fdecee"]
    labs = ["차가움","","뜨거움"] if not warm_top else ["뜨거움","","차가움"]
    for k in range(3):
        p.append(f'<rect x="24" y="{y+40+k*30}" width="512" height="30" fill="{cols[2-k]}" opacity=".9"/>')
    p.append(f'<text x="80" y="{y+58}" class="c" style="font-size:10px">{"위: 차가운 공기" if not warm_top else "위: 따뜻한 공기"}</text>')
    p.append(f'<text x="80" y="{y+124}" class="c" style="font-size:10px">{"아래: 뜨거운 바닥 근처" if not warm_top else "아래: 식은 바닥 근처"}</text>')
    p.append(f'<path d="M24 {y+130} H536" stroke="#8b939c" stroke-width="3"/>')
    p.append(f'<text x="28" y="{y+28}" class="l b">{title}</text><text x="200" y="{y+28}" class="c">{note}</text>')
    # 스피커
    p.append(f'<rect x="40" y="{y+86}" width="22" height="40" rx="3" fill="url(#g2-cab)" filter="url(#g2-sh2)"/><circle cx="51" cy="{y+108}" r="6" fill="url(#g2-cone)"/>')
    for k,a in enumerate((-10,-4,2)):
        x0,y0=64,y+100
        if bend<0:
            path=f'M{x0} {y0} Q{250} {y0+a*3} {440} {y0-50-k*8+a}'
        else:
            path=f'M{x0} {y0} Q{250} {y0-60+k*10} {440} {y0+20-k*4}'
        p.append(f'<path d="{path}" stroke="{ACT}" stroke-width="2" fill="none" stroke-dasharray="6 4" opacity="{0.9-k*0.2}"/>')
    p.append(person(460,y+122,0.9))
    p.append(meter_v(490,y+40,far,8,80))
s44=svg(560,336,"옆에서 본 두 장면. 위: 낮에는 바닥 근처가 뜨겁고 위가 차가워 스피커 소리가 위로 휘어, 먼 자리 사람의 미터가 낮다. 아래: 저녁에는 바닥이 식고 위가 따뜻해 소리가 아래로 휘어, 먼 자리 미터가 높다",p)

# ---------- P45 벽을 넘는 저음 ----------
p=[]
p.append(gpanel(10,10,540,316))
p.append(f'<text x="28" y="36" class="l b">파장 = 한 번 출렁이는 길이</text>')
for k,(f,lam,c,amp,per) in enumerate([("100 Hz","약 3.4 m",ORG,28,220),("1 kHz","약 34 cm",ACT,22,44),("10 kHz","약 3.4 cm",PUR,14,9)]):
    y=80+k*76
    pts=[(x, y-amp*math.sin(2*math.pi*(x-40)/per)) for x in range(40,281,2)]
    p.append(f'<path d="M'+" L".join(f"{a:.0f} {b:.1f}" for a,b in pts)+f'" stroke="{c}" stroke-width="2.2" fill="none"/>')
    p.append(f'<text x="40" y="{y+amp+20}" class="c b" style="fill:{c}">{f} · {lam}</text>')
    # 벽 통과
    pass_amp = [0.8,0.35,0.05][k]
    pts=[(x, y-amp*pass_amp*math.sin(2*math.pi*(x-40)/per)) for x in range(330,521,2)]
    p.append(f'<path d="M'+" L".join(f"{a:.0f} {b:.1f}" for a,b in pts)+f'" stroke="{c}" stroke-width="2.2" fill="none" opacity="{0.4+pass_amp*0.6:.2f}"/>')
# 벽
p.append(f'<rect x="290" y="50" width="30" height="240" fill="url(#g2-wood)" stroke="#8b6d4a" filter="url(#g2-sh2)"/>')
p.append(f'<text x="305" y="306" text-anchor="middle" class="c b">벽</text>')
p.append(f'<text x="425" y="36" text-anchor="middle" class="c b">옆방</text>')
p.append(f'<text x="520" y="306" text-anchor="end" class="c">저음은 벽을 넘고, 고음은 막힌다</text>')
s45=svg(560,336,"세 파형. 100Hz는 파장 약 3.4m, 1kHz는 약 34cm, 10kHz는 약 3.4cm. 가운데 벽을 지나 옆방에서 100Hz는 거의 그대로, 1kHz는 줄고, 10kHz는 거의 사라진다. 저음은 벽을 넘고 고음은 막힌다",p)

# ---------- P68 악기별 벽 통과 표 ----------
p=[]
p.append(gpanel(10,10,540,316))
rows=[("킥 드럼","쿵쿵 그대로 넘어온다",0.85,ORG),("베이스","낮은 음이 웅웅 넘어온다",0.75,ORG),("보컬","말소리는 웅얼거림만",0.35,ACT),("건반","높은 음은 거의 막힌다",0.3,ACT),("심벌·하이햇","거의 들리지 않는다",0.06,PUR)]
p.append(f'<text x="30" y="40" class="c b">옆방(교육관·자모실)에서 들리는 정도</text>')
for k,(n,d,v,c) in enumerate(rows):
    y=60+k*48
    p.append(f'<rect x="24" y="{y}" width="512" height="40" rx="8" fill="#fff" stroke="#e5e8eb"/>')
    p.append(f'<text x="40" y="{y+25}" class="l b">{n}</text>')
    p.append(f'<rect x="150" y="{y+15}" width="180" height="10" rx="5" fill="#e5e8eb"/><rect x="150" y="{y+15}" width="{180*v:.0f}" height="10" rx="5" fill="{c}"/>')
    p.append(f'<text x="346" y="{y+25}" class="c">{d}</text>')
p.append(f'<text x="30" y="316" class="c">옆방 민원은 대개 킥과 베이스다. 저음을 줄이거나 벽·문을 보강한다</text>')
s68=svg(560,336,"표. 옆방에서 들리는 정도. 킥 드럼은 쿵쿵 그대로, 베이스는 웅웅, 보컬은 웅얼거림만, 건반의 높은 음은 거의 막히고, 심벌·하이햇은 거의 들리지 않는다. 옆방 민원은 대개 킥과 베이스다",p)

# ---------- P67 잔향이 틀린 음을 덮는 악보 ----------
p=[]
for i,(y,title,tail,note) in enumerate([(10,"잔향이 짧을 때",14,"틀린 음이 혼자 튄다"),(176,"잔향이 길 때",90,"앞뒤 음과 섞여 덜 튄다. 대신 가사도 흐려진다")]):
    p.append(gpanel(10,y,540,150,12))
    p.append(f'<text x="28" y="{y+28}" class="l b">{title}</text><text x="160" y="{y+28}" class="c">{note}</text>')
    sy=y+60
    for l in range(5): p.append(f'<path d="M40 {sy+l*12} H520" stroke="#9aa0a7" stroke-width="1"/>')
    p.append(f'<text x="44" y="{sy+42}" style="font-size:52px;fill:{INK}" font-family="serif">𝄞</text>' if False else f'<path d="M50 {sy-6} V{sy+54}" stroke="{INK}" stroke-width="2"/>')
    notes=[(110,2),(170,1.5),(230,1),(290,1.5,True),(350,2),(410,2.5),(470,3)]
    for nt in notes:
        x,pos=nt[0],nt[1]; wrong=len(nt)>2
        ny=sy+48-pos*12
        p.append(f'<rect x="{x+8}" y="{ny-10}" width="{min(tail,526-x-8)}" height="20" rx="10" fill="{RED if wrong else PUR}" opacity="{.25 if wrong else .14}"/>')
        p.append(f'<ellipse cx="{x}" cy="{ny}" rx="8" ry="6" transform="rotate(-20 {x} {ny})" fill="{RED if wrong else INK}"/>')
        p.append(f'<path d="M{x+7} {ny} V{ny-34}" stroke="{RED if wrong else INK}" stroke-width="1.6"/>')
        if wrong: p.append(f'<text x="{x}" y="{sy+80}" text-anchor="middle" class="c b" style="fill:{RED}">틀린 음</text>')
s67=svg(560,336,"악보 두 줄. 음표 뒤 보라색 띠가 잔향 꼬리다. 위: 잔향이 짧으면 꼬리가 짧아 빨간 틀린 음이 혼자 튄다. 아래: 잔향이 길면 꼬리가 길게 겹쳐 틀린 음이 앞뒤 음과 섞여 덜 튀지만 가사도 흐려진다",p)

body=('<div class="fg-row">'+
 cell(s44,"소리는 공기 온도를 따라 휜다","굴절(refraction)","야외 예배에서 낮에는 소리가 위로 휘어 멀리서 작게, 저녁에는 아래로 휘어 멀리까지 크게 들린다. 소리는 차가운 공기 쪽으로 휜다.")+
 cell(s45,"저음은 길어서 벽을 넘는다","파장(wavelength)","100Hz는 한 번 출렁이는 길이가 약 3.4m로 벽보다 훨씬 길다. 1ms에 약 34cm 간다는 값(레슨 3-3)으로 계산했다.")+
 '</div><div class="fg-row">'+
 cell(s68,"옆방에는 쿵쿵만 들린다","악기별 벽 통과","킥과 베이스는 벽을 넘어 옆방까지 가고, 보컬·심벌처럼 높은 소리는 대부분 막힌다.")+
 cell(s67,"잔향은 실수를 덮지만 말도 덮는다","잔향(reverb)과 명료도","잔향이 길면 틀린 음이 덜 튀지만, 같은 꼬리가 가사도 흐린다. 보내는 양은 가사가 흐려지기 직전이 한계다(레슨 2-7).")+
 '</div>')
html=page("G23","그림 G23 · 공간 심화","그림 G23 · 공간 심화 · 심화 묶음","공기와 벽이 소리를 바꾼다","온도에 따른 굴절, 벽을 넘는 저음과 파장, 악기별 벽 통과, 잔향이 덮는 음을 보여 준다.",body,"근거 게시글: A5, A6, A7. 잔향과 보내는 양 한계는 레슨 2-7, 파장 수치는 레슨 3-3의 343m/s로 계산했다. 굴절과 악기별 벽 통과는 일반적인 설명이다.",1280)
save("Fig2-G23-Space.dc.html", html)
