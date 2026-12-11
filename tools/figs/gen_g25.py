import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *
from gen_g10 import jack, xlr, cable

GRN, PUR = "#1b8a4b", "#7b61ff"

# ---------- 수식 대입 카드 ----------
p=[]
p.append(gpanel(10,10,540,316))
steps=[("공식","지연 = 거리 × 약 2.9 ms/m","1 m를 가는 데 약 2.9 ms(343 m/s)",INK,"#f2f4f6"),
       ("대입","지연 = 10 m × 2.9 ms","메인에서 딜레이 스피커까지 10 m",ACT,"#e8f0fe"),
       ("답","약 29 ms","딜레이 스피커를 이만큼 늦춘다",GRN,"#e8f6ee")]
for k,(tag,formula,note,c,bg) in enumerate(steps):
    y=30+k*94
    p.append(f'<rect x="30" y="{y}" width="500" height="80" rx="12" fill="{bg}" filter="url(#g2-sh2)"/>')
    p.append(f'<rect x="46" y="{y+24}" width="56" height="32" rx="16" fill="{c}"/><text x="74" y="{y+45}" text-anchor="middle" class="c b w">{tag}</text>')
    p.append(f'<text x="122" y="{y+40}" style="font-size:22px;font-weight:700;fill:{c}">{formula}</text>')
    p.append(f'<text x="122" y="{y+62}" class="c">{note}</text>')
    if k<2: p.append(arrow(280,y+80,280,y+94,MUT,2))
s1=svg(560,336,"세 단 카드. 공식: 지연은 거리 곱하기 약 2.9ms/m. 대입: 10m 곱하기 2.9ms. 답: 약 29ms, 딜레이 스피커를 이만큼 늦춘다",p)

# ---------- 추천값 체크 카드 ----------
p=[]
p.append(gpanel(10,10,540,316))
p.append(f'<text x="30" y="42" class="l b">라이브 보컬 컴프레서 · 지금 값 점검</text>')
rows=[("레이시오","1:1","10:1",2,4,3,"3:1"),("큰 소리 GR","0 dB","12 dB",4,5,7,"7 dB"),("어택","0 ms","30 ms",1,5,3,"3 ms"),("릴리스","0 ms","300 ms",80,120,100,"100 ms")]
scale=[(1,10),(0,12),(0,30),(0,300)]
for k,(n,lo_lab,hi_lab,a,b,v,vlab) in enumerate(rows):
    y=66+k*62
    lo,hi=scale[k]
    def X(t): return 160+300*(t-lo)/(hi-lo)
    ok = a<=v<=b
    p.append(f'<text x="30" y="{y+22}" class="l b">{n}</text>')
    p.append(f'<rect x="160" y="{y+12}" width="300" height="14" rx="7" fill="#e5e8eb"/>')
    p.append(f'<rect x="{X(a):.0f}" y="{y+12}" width="{X(b)-X(a):.0f}" height="14" rx="7" fill="{GRN}" opacity=".35"/>')
    p.append(f'<text x="160" y="{y+44}" class="c" style="font-size:10px">{lo_lab}</text><text x="460" y="{y+44}" text-anchor="end" class="c" style="font-size:10px">{hi_lab}</text>')
    p.append(f'<path d="M{X(v):.0f} {y+4} V{y+34}" stroke="{GRN if ok else RED}" stroke-width="3"/><circle cx="{X(v):.0f}" cy="{y+4}" r="5" fill="{GRN if ok else RED}"/>')
    p.append(f'<text x="{X(v):.0f}" y="{y-4}" text-anchor="middle" class="c b" style="fill:{GRN if ok else RED}">{vlab}</text>')
    if ok: p.append(f'<circle cx="500" cy="{y+19}" r="13" fill="{GRN}"/><path d="M493 {y+19} l5 5 l9 -10" stroke="#fff" stroke-width="2.6" fill="none"/>')
    else: p.append(f'<circle cx="500" cy="{y+19}" r="13" fill="{RED}"/><path d="M494 {y+13} l12 12 M506 {y+13} l-12 12" stroke="#fff" stroke-width="2.6"/>')
p.append(f'<text x="30" y="318" class="c">초록 띠 = 출발점 범위(레슨 2-5). GR이 7 dB면 너무 세게 누르고 있다</text>')
s2=svg(560,336,"추천값 점검 카드. 레이시오 3:1은 초록 범위 2:1~4:1 안이라 체크. 큰 소리 GR 7dB는 범위 4~5dB를 넘어 빨간 X. 어택 3ms 체크. 릴리스 100ms 체크",p)

# ---------- 확대 원 ----------
p=[]
p.append(gpanel(10,10,540,316))
p.append(floor(150,250,110))
p.append(cable(30,190,110,12)); p.append(jack(110,190,1.6,1))
p.append(f'<circle cx="214" cy="190" r="26" fill="none" stroke="{ACT}" stroke-width="2.4"/>')
p.append(f'<path d="M236 176 L330 74 M236 204 L330 306" stroke="{ACT}" stroke-width="1.4" opacity=".6"/>')
# 확대 원
cx,cy,r=410,190,118
p.append(f'<defs><clipPath id="g25clip"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath></defs>')
p.append(f'<circle cx="{cx}" cy="{cy}" r="{r+6}" fill="#fff" filter="url(#g2-sh)"/>')
p.append(f'<g clip-path="url(#g25clip)"><rect x="{cx-r}" y="{cy-r}" width="{2*r}" height="{2*r}" fill="#f2f4f6"/>')
# 확대된 팁·링·슬리브
p.append(f'<rect x="{cx-r}" y="{cy-30}" width="{r+6}" height="60" fill="url(#g2-metal)"/>')            # 슬리브
p.append(f'<rect x="{cx+6}" y="{cy-30}" width="10" height="60" fill="#1b1d20"/>')                        # 절연
p.append(f'<rect x="{cx+16}" y="{cy-30}" width="44" height="60" fill="url(#g2-metal)"/>')                # 링
p.append(f'<rect x="{cx+60}" y="{cy-30}" width="10" height="60" fill="#1b1d20"/>')
p.append(f'<path d="M{cx+70} {cy-30} H{cx+86} Q{cx+112} {cy} {cx+86} {cy+30} H{cx+70} Z" fill="url(#g2-metal)"/>')  # 팁
p.append('</g>')
p.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{ACT}" stroke-width="3"/>')
for (x,lab) in [(cx-50,"슬리브"),(cx+38,"링"),(cx+84,"팁")]:
    p.append(f'<path d="M{x} {cy+32} V{cy+56}" stroke="{INK}" stroke-width="1.2"/><text x="{x}" y="{cy+72}" text-anchor="middle" class="c b">{lab}</text>')
p.append(f'<text x="{cx}" y="{cy-50}" text-anchor="middle" class="c">검은 띠가 칸을 나눈다</text>')
s3=svg(560,336,"확대 원 견본. 왼쪽 6.35mm 플러그 끝을 파란 작은 원으로 표시하고, 오른쪽 큰 원에 확대해 슬리브, 링, 팁과 그 사이를 나누는 검은 띠를 보여 준다",p)

# ---------- 도감 진행 표시 ----------
p=[]
p.append(gpanel(10,10,540,316))
p.append(f'<text x="30" y="42" class="l b">단자 도감</text><text x="530" y="42" text-anchor="end" class="l b" style="fill:{ACT}">4 / 8 봤다</text>')
p.append(f'<rect x="30" y="56" width="500" height="12" rx="6" fill="#e5e8eb"/><rect x="30" y="56" width="250" height="12" rx="6" fill="url(#g2-bar)"/>')
items=["XLR","6.35mm","3.5mm","RCA","BNC","옵티컬","MIDI","USB"]
for k,n in enumerate(items):
    col,row=k%4,k//4
    x,y=30+col*126,88+row*114
    seen=k<4
    extra = 'filter="url(#g2-sh2)"' if seen else 'stroke-dasharray="5 4"'
    p.append(f'<rect x="{x}" y="{y}" width="114" height="100" rx="12" fill="{"url(#g2-card)" if seen else "#f2f4f6"}" stroke="{"#d1d6db" if seen else "#e5e8eb"}" {extra}/>')
    if seen:
        if n=="XLR": p.append(xlr(x+40,y+42,0.5,True))
        else:
            p.append(cable(x+10,y+42,x+30,6)); p.append(jack(x+30,y+42,0.5 if n!="3.5mm" else 0.36,1 if n!="RCA" else 0))
        p.append(f'<circle cx="{x+100}" cy="{y+14}" r="9" fill="{GRN}"/><path d="M{x+95} {y+14} l3.5 3.5 l6 -7" stroke="#fff" stroke-width="2" fill="none"/>')
        p.append(f'<text x="{x+57}" y="{y+86}" text-anchor="middle" class="c b">{n}</text>')
    else:
        p.append(f'<text x="{x+57}" y="{y+52}" text-anchor="middle" style="font-size:22px;fill:{DEC};font-weight:700">?</text>')
        p.append(f'<text x="{x+57}" y="{y+86}" text-anchor="middle" class="c" style="fill:{DEC}">{n}</text>')
p.append(f'<text x="30" y="318" class="c">본 칸은 그림과 체크가 채워지고, 남은 칸은 점선으로 비어 있다</text>')
s4=svg(560,336,"도감 진행 표시 견본. 위 진행 막대가 절반 차 있고 4/8 봤다. 아래 여덟 칸 중 XLR, 6.35mm, 3.5mm, RCA는 그림과 초록 체크로 채워졌고, BNC, 옵티컬, MIDI, USB는 물음표가 있는 점선 칸이다",p)

body=('<div class="fg-row">'+
 cell(s1,"공식 → 대입 → 답","수식 대입 카드","계산이 나오는 카드는 세 단으로 나눠 숫자가 어디서 왔는지 보이게 한다. 예시는 딜레이 스피커 지연(레슨 3-3).")+
 cell(s2,"범위 안이면 체크","추천값 체크 카드","출발점 범위를 초록 띠로 깔고 지금 값을 바늘로 꽂는다. 범위를 벗어나면 빨간 X. 예시 값은 레슨 2-5의 출발점이다.")+
 '</div><div class="fg-row">'+
 cell(s3,"작은 부분을 크게","확대 원","부품의 작은 곳을 파란 원으로 짚고, 옆에 큰 원으로 확대해 이름을 붙인다. 예시는 6.35mm 플러그의 팁·링·슬리브.")+
 cell(s4,"얼마나 봤는지 보인다","도감 진행 표시","도감형 카드는 다 본 칸이 채워지고 진행 막대가 찬다. 남은 칸은 점선과 물음표로 둔다.")+
 '</div>')
html=page("G25","그림 G25 · 형식 부품","그림 G25 · 형식 부품 · 카드 견본","카드에서 되풀이해 쓰는 네 가지 틀","수식 대입 카드, 추천값 체크 카드, 확대 원, 도감 진행 표시의 견본이다.",body,"근거: 그림 목록의 형식 부품. 예시 수치는 레슨 2-5(컴프 출발점), 3-3(343m/s) 원고를 따랐다. 견본이므로 다른 내용에 같은 틀을 쓴다.",1280)
save("Fig2-G25-Formats.dc.html", html)
