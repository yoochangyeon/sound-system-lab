import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *

GRN, PUR, ORG = "#1b8a4b", "#7b61ff", "#e8590c"
def node(x, y, w, h, title, sub="", fill="url(#g2-card)", tc=INK, stroke="#d1d6db"):
    o=[f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{fill}" stroke="{stroke}" filter="url(#g2-sh2)"/>',
       f'<text x="{x+w/2}" y="{y+h/2+(-2 if sub else 5)}" text-anchor="middle" class="l b" style="fill:{tc}">{title}</text>']
    if sub: o.append(f'<text x="{x+w/2}" y="{y+h/2+15}" text-anchor="middle" class="c" style="fill:{tc}">{sub}</text>')
    return "".join(o)
MAIN=dict(fill="url(#g2-bar)", tc="#fff", stroke="#1b64da")

# ---------- P53 매트릭스 ----------
p=[]
p.append(gpanel(10,10,540,316))
ins=[("메인",ACT),("그룹 1 드럼",ORG),("그룹 2 보컬",ORG)]
outs=["로비 스피커","방송·녹화","뒤쪽 딜레이"]
lv=[[0.7,0.8,0.9],[0,0.6,0],[0,0.7,0]]
GX,GY,CW,CH=150,64,82,44
p.append(f'<text x="85" y="56" text-anchor="middle" class="c">받는 소리</text>')
for j,o in enumerate(outs):
    p.append(f'<rect x="{GX+j*CW+4}" y="{GY-34}" width="{CW-8}" height="28" rx="8" fill="url(#g2-panel)" filter="url(#g2-sh2)"/><text x="{GX+j*CW+CW/2}" y="{GY-15}" text-anchor="middle" class="c b w">{o}</text>')
for i,(n,c) in enumerate(ins):
    y=GY+i*CH
    p.append(f'<rect x="30" y="{y+6}" width="110" height="{CH-12}" rx="8" fill="#fff" stroke="{c}"/><text x="85" y="{y+27}" text-anchor="middle" class="c b" style="fill:{c}">{n}</text>')
    for j in range(3):
        x=GX+j*CW; v=lv[i][j]
        p.append(f'<rect x="{x+4}" y="{y+6}" width="{CW-8}" height="{CH-12}" rx="6" fill="#fff" stroke="#e5e8eb"/>')
        if v: p.append(f'<rect x="{x+12}" y="{y+19}" width="{CW-24}" height="6" rx="3" fill="#e5e8eb"/><rect x="{x+12}" y="{y+19}" width="{(CW-24)*v:.0f}" height="6" rx="3" fill="{c}"/>')
        else: p.append(f'<text x="{x+CW/2}" y="{y+27}" text-anchor="middle" class="c" style="fill:{DEC}">—</text>')
# 값 표
ty=212
p.append(f'<rect x="30" y="{ty}" width="500" height="100" rx="10" fill="#f9fafb" stroke="#e5e8eb"/>')
p.append(f'<text x="46" y="{ty+24}" class="c b">출력마다 따로 정하는 값(예)</text>')
for j,(o,lvl,dl) in enumerate([("로비 스피커","−6 dB","0 ms"),("방송·녹화","0 dB","0 ms"),("뒤쪽 딜레이","−3 dB","29 ms")]):
    x=46+j*160
    p.append(f'<text x="{x}" y="{ty+52}" class="c b">{o}</text>')
    p.append(f'<text x="{x}" y="{ty+74}" class="c">크기 <tspan class="b" style="fill:{ACT}">{lvl}</tspan></text><text x="{x}" y="{ty+92}" class="c">지연 <tspan class="b" style="fill:{PUR}">{dl}</tspan></text>')
s53=svg(560,336,"격자. 받는 소리는 메인, 그룹 1 드럼, 그룹 2 보컬. 내보내는 곳은 로비 스피커, 방송·녹화, 뒤쪽 딜레이. 로비와 딜레이는 메인만 받고, 방송·녹화는 메인과 두 그룹을 섞어 받는다. 아래 표: 출력마다 크기와 지연을 따로 정한다. 예: 로비 −6dB 0ms, 방송 0dB 0ms, 뒤쪽 딜레이 −3dB 29ms",p)

# ---------- P43 딜레이 스피커 배치 ----------
p=[]
p.append(gpanel(10,10,540,316))
p.append(f'<rect x="30" y="40" width="500" height="44" rx="6" fill="url(#g2-wood-h)" opacity=".7"/><text x="280" y="67" text-anchor="middle" class="c b">강단</text>')
p.append(speaker_front(40,46,22,32)); p.append(speaker_front(498,46,22,32))
for r in range(6):
    for k in range(12):
        p.append(f'<rect x="{60+k*38}" y="{100+r*28}" width="28" height="14" rx="3" fill="#fff" stroke="#d1d6db"/>')
# 딜레이 스피커 (기둥)
for sx in (40,500):
    p.append(f'<rect x="{sx}" y="196" width="20" height="30" rx="3" fill="url(#g2-cab)" filter="url(#g2-sh2)"/><circle cx="{sx+10}" cy="211" r="6" fill="url(#g2-cone)"/>')
p.append(f'<path d="M51 82 V194" stroke="{ACT}" stroke-width="2" stroke-dasharray="6 4"/>')
p.append(f'<text x="70" y="148" class="c b" style="fill:{ACT}">10 m</text>')
p.append(f'<text x="70" y="244" class="c b" style="fill:{PUR}">딜레이 스피커</text>')
p.append(f'<rect x="200" y="262" width="300" height="50" rx="10" fill="#f3efff" stroke="{PUR}"/>')
p.append(f'<text x="350" y="282" text-anchor="middle" class="c b" style="fill:{PUR}">10 m × 약 3 ms = 약 29 ms 늦춘다</text>')
p.append(f'<text x="350" y="300" text-anchor="middle" class="c">소리는 1초에 약 343 m, 1 ms에 약 34 cm</text>')
s43=svg(560,336,"위에서 내려다본 본당. 강단 양옆 메인 스피커에서 10m 뒤 양쪽 벽에 딜레이 스피커가 있다. 10m 곱하기 약 3ms로 약 29ms 늦춘다. 소리는 1초에 약 343m, 1ms에 약 34cm 간다",p)

# ---------- P43 보강 두 번 도착 vs 한 번 ----------
p=[]
for i,(y,title,d,ok) in enumerate([(10,"늦추지 않으면 · 두 번 들린다",0,False),(176,"29 ms 늦추면 · 한 번에 들린다",29,True)]):
    p.append(gpanel(10,y,540,150,12))
    p.append(f'<text x="28" y="{y+28}" class="l b" style="fill:{GRN if ok else RED}">{title}</text>')
    ax0,ax1,ay=60,520,y+120
    p.append(f'<path d="M{ax0} {ay} H{ax1}" stroke="#d1d6db"/>')
    for t in (0,10,20,30,40,50):
        x=ax0+t*8.4
        p.append(f'<path d="M{x} {ay} V{ay+4}" stroke="{MUT}"/><text x="{x}" y="{ay+16}" text-anchor="middle" class="c" style="font-size:10px">{t} ms</text>')
    near_t = 0 + d   # 딜레이 스피커 도착
    main_t = 29      # 메인 소리 도착
    def spike(t, h, c, lab, n):
        x=ax0+t*8.4
        p.append(f'<rect x="{x-5}" y="{ay-h}" width="10" height="{h}" rx="2" fill="{c}"/>')
        p.append(badge3(x, ay-h-16, n))
        p.append(f'<text x="{x+14}" y="{ay-h-11}" class="c">{lab}</text>')
    if not ok:
        spike(near_t,60,PUR,"딜레이 스피커",1); spike(main_t,48,ACT,"메인",2)
        p.append(f'<text x="520" y="{y+28}" text-anchor="end" class="c">뒷자리: 메아리처럼 흐려진다</text>')
    else:
        x=ax0+29*8.4
        p.append(f'<rect x="{x-6}" y="{ay-80}" width="12" height="80" rx="2" fill="url(#g2-bar)"/>')
        p.append(badge3(x, ay-96, 1)); p.append(f'<text x="{x+14}" y="{ay-91}" class="c">메인 + 딜레이 스피커가 함께 도착</text><text x="{x+14}" y="{ay-74}" class="c">더 크고 또렷하다</text>')
s43b=svg(560,336,"두 시간 그래프. 위: 늦추지 않으면 뒷자리에 딜레이 스피커 소리가 0ms에 1번, 메인 소리가 29ms에 2번으로 두 번 도착해 메아리처럼 흐려진다. 아래: 딜레이 스피커를 29ms 늦추면 두 소리가 29ms에 한 번에 도착해 더 크고 또렷하다",p)

# ---------- P90 장면별 마이크 켜짐 표 ----------
p=[]
p.append(gpanel(10,10,540,316))
scenes=["찬양","대표 기도","설교","광고"]
chs=["보컬 1~4","건반","드럼·베이스","기도 마이크","설교 마이크","무선 핸드"]
on=[[1,1,1,0,0,0],[0,1,0,1,0,0],[0,0,0,0,1,0],[0,0,0,0,0,1]]
GX,GY,CW,CH=160,60,92,36
for j,s in enumerate(scenes):
    p.append(f'<rect x="{GX+j*CW+4}" y="{GY-34}" width="{CW-8}" height="28" rx="8" fill="url(#g2-panel)" filter="url(#g2-sh2)"/><text x="{GX+j*CW+CW/2}" y="{GY-15}" text-anchor="middle" class="c b w">씬 {j+1} {s}</text>')
for i,c in enumerate(chs):
    y=GY+i*CH
    p.append(f'<text x="{GX-12}" y="{y+23}" text-anchor="end" class="c b">{c}</text>')
    for j in range(4):
        x=GX+j*CW
        v=on[j][i]
        p.append(f'<rect x="{x+4}" y="{y+4}" width="{CW-8}" height="{CH-8}" rx="6" fill="{"#e8f6ee" if v else "#f2f4f6"}" stroke="{"#bfe3cc" if v else "#e5e8eb"}"/>')
        p.append(f'<circle cx="{x+CW/2}" cy="{y+18}" r="7" fill="{"url(#g2-led)" if v else "#d1d6db"}"/>' if v else f'<circle cx="{x+CW/2}" cy="{y+18}" r="6" fill="#d1d6db"/>')
p.append(f'<text x="30" y="300" class="c">씬(scene): 이 켜짐·끄기와 페이더 상태를 저장해 두고, 순서가 바뀔 때 한 번에 불러온다</text>')
s90=svg(560,336,"표. 가로는 씬 1 찬양, 씬 2 대표 기도, 씬 3 설교, 씬 4 광고. 세로는 보컬 1~4, 건반, 드럼·베이스, 기도 마이크, 설교 마이크, 무선 핸드. 찬양에는 보컬·건반·드럼베이스, 대표 기도에는 건반 반주와 기도 마이크, 설교에는 설교 마이크, 광고에는 무선 핸드만 켜진다",p)

body=('<div class="fg-row">'+
 cell(s53,"메인을 다시 섞어 다른 곳으로","매트릭스(matrix)","메인과 그룹을 다시 섞어 로비 스피커, 방송·녹화처럼 회중석과 다른 곳으로 보낸다. 출력마다 크기와 지연을 따로 정한다(레슨 3-4).")+
 cell(s43,"먼 스피커는 늦춘다","딜레이 스피커(delay speaker)","소리는 1ms에 약 34cm 간다. 메인에서 10m 떨어진 보조 스피커는 약 29ms 늦춰야 메인 소리와 같이 도착한다(레슨 3-3).")+
 '</div><div class="fg-row">'+
 cell(s43b,"두 번 들리면 흐려진다","도착 시간 맞추기","가까운 보조 스피커 소리가 먼저, 메인 소리가 나중에 오면 말이 겹쳐 흐려진다. 늦춰서 맞추면 한 번에 도착해 또렷하다.")+
 cell(s90,"순서마다 켜질 마이크가 다르다","씬(scene)과 마이크 켜짐 표","예배 순서별로 켜질 채널을 표로 정리해 두면, 씬으로 저장해 한 번에 불러오기 쉽다. 설교가 시작되면 밴드 채널을 모두 끄는 식이다.")+
 '</div>')
html=page("G22","그림 G22 · 출력 심화","그림 G22 · 출력 심화 · 레슨 3-3, 3-4","소리를 어디로, 언제 보낼까","매트릭스, 딜레이 스피커의 거리와 지연, 도착 시간 맞추기, 씬별 마이크 켜짐 표를 보여 준다.",body,"근거 게시글: A27, A29, A30. 343m/s와 1ms≈34cm는 레슨 3-3, 매트릭스·뮤트 그룹은 레슨 3-4 원고를 따랐다. 출력별 크기·지연 값과 씬 표는 예시다.",1280)
save("Fig2-G22-Output.dc.html", html)
