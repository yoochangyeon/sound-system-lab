import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *

GRN="#1b8a4b"
def sub_box(x, y, w, h):
    cx, cy, r = x+w/2, y+h/2, min(w,h)*0.36
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="url(#g2-cab)" filter="url(#g2-sh)"/>'
            f'<rect x="{x+4}" y="{y+4}" width="{w-8}" height="{h-8}" rx="3" fill="url(#g2-perf)" opacity=".35"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#g2-cone)"/><circle cx="{cx}" cy="{cy}" r="{r*0.3}" fill="url(#g2-dome)"/>'
            f'<rect x="{x}" y="{y}" width="{w}" height="3" rx="1.5" fill="#fff" opacity=".15"/>')
def la_box(x, y, w, h, ang=0):
    cx = x+w/2
    return (f'<g transform="rotate({ang} {cx} {y})"><path d="M{x} {y} H{x+w} L{x+w-10} {y+h} H{x+10} Z" fill="url(#g2-cab)" filter="url(#g2-sh2)"/>'
            f'<path d="M{x+12} {y+4} H{x+w-12} L{x+w-18} {y+h-4} H{x+18} Z" fill="url(#g2-perf)" opacity=".45"/>'
            f'<rect x="{x}" y="{y}" width="{w}" height="2" fill="#fff" opacity=".18"/></g>')
def person(cx, cy, s=1.0, c="url(#g2-skin)"):
    return (f'<g transform="translate({cx},{cy}) scale({s})"><circle cx="0" cy="-14" r="6" fill="{c}" stroke="#c9917a" stroke-width=".6"/>'
            f'<path d="M-8 6 C-8 -6 8 -6 8 6 Z" fill="#8b939c"/></g>')

# ---------- P32 스피커 3종 ----------
p=[]
for i,(x,title,who,col) in enumerate([(10,"메인 스피커","성도가 듣는다",ACT),(192,"서브우퍼","성도가 듣는다 · 낮은 소리",ACT),(374,"모니터(웨지)","찬양팀이 듣는다",GRN)]):
    p.append(gpanel(x,10,176,316,12))
    p.append(f'<text x="{x+88}" y="38" text-anchor="middle" class="l b">{title}</text>')
    p.append(f'<rect x="{x+20}" y="274" width="136" height="30" rx="15" fill="{col}" opacity=".12"/><text x="{x+88}" y="294" text-anchor="middle" class="c b" style="fill:{col}">{who}</text>')
    p.append(floor(x+88,256,60))
p.append(speaker_front(58,60,80,190))
p.append(sub_box(220,140,120,110))
p.append(wedge(402,180,120,70,1))
p.append(f'<text x="98" y="58" text-anchor="middle" class="c"></text>')
p.append(f'<text x="280" y="120" text-anchor="middle" class="c">큰 울림통 · 바닥에 둔다</text>')
p.append(f'<text x="462" y="150" text-anchor="middle" class="c">바닥에 비스듬히</text>')
p.append(f'<path d="M24 340 H536" stroke="none"/>')
s32=svg(560,336,"스피커 세 종류. 메인 스피커는 세로로 긴 상자로 성도가 듣는다. 서브우퍼는 바닥에 두는 큰 울림통으로 낮은 소리를 내며 성도가 듣는다. 모니터(웨지)는 바닥에 비스듬히 놓여 찬양팀이 듣는다",p)

# ---------- P70 매단 라인어레이 ----------
p=[]
p.append(gpanel(10,10,540,316))
p.append(f'<rect x="10" y="10" width="540" height="22" rx="10" fill="url(#g2-wood-h)" opacity=".6"/><text x="30" y="26" class="c">천장</text>')
p.append(f'<path d="M150 32 V56 M230 32 V56" stroke="#6b7684" stroke-width="2"/>')
p.append(f'<rect x="132" y="54" width="116" height="10" rx="2" fill="url(#g2-metal-h)"/>')
ang=0; y=66; xs=140
for k in range(7):
    p.append(la_box(xs,y,100,26,ang))
    y+=27; ang+=3.2
    xs+= math.sin(math.radians(ang))*-0 + 0
for k,(a,lab) in enumerate([(4,"멀리"),(14,"가운데"),(26,"앞")]):
    x0,y0=250,90+k*60
    p.append(arrow(x0,y0,x0+220*math.cos(math.radians(a)),y0+220*math.sin(math.radians(a)),ACT,2,"6 4"))
    p.append(f'<text x="{x0+230*math.cos(math.radians(a))+4:.0f}" y="{y0+230*math.sin(math.radians(a))+4:.0f}" class="c b" style="fill:{ACT}">{lab}</text>')
p.append(f'<text x="30" y="290" class="c">여러 칸을 한 줄로 매달고 아래로 갈수록 조금씩 꺾는다</text>')
p.append(f'<text x="30" y="308" class="c">위 칸은 먼 자리, 아래 칸은 앞자리를 맡는다</text>')
s70=svg(560,336,"천장에 매단 라인어레이 스피커. 일곱 칸이 한 줄로 매달려 아래로 갈수록 조금씩 꺾인다. 위 칸은 멀리, 가운데 칸은 가운데, 아래 칸은 앞자리를 향하는 파란 점선 화살표",p)

# ---------- P69 예배당 단면 ----------
p=[]
p.append(f'<rect x="10" y="10" width="540" height="316" rx="12" fill="url(#g2-floor)" stroke="#e5e8eb"/>')
# 건물 외곽: 바닥 경사, 발코니
p.append(f'<path d="M30 300 H530 M30 30 H530" stroke="#8b939c" stroke-width="3"/>')
p.append(f'<path d="M530 30 V300" stroke="#8b939c" stroke-width="6"/><text x="518" y="250" text-anchor="middle" class="c b" transform="rotate(-90 518 250)">뒷벽</text>')
p.append(f'<rect x="30" y="250" width="90" height="50" fill="url(#g2-wood-h)" opacity=".6"/><text x="75" y="280" text-anchor="middle" class="c b">강단</text>')
p.append(f'<path d="M400 150 H530 V170 H400 Z" fill="url(#g2-wood-h)" opacity=".8"/><text x="394" y="166" text-anchor="end" class="c b">발코니</text>')
for k in range(5): p.append(person(420+k*22,146,0.7))
for k in range(12): p.append(person(150+k*30,294,0.8))
# 매단 스피커
p.append(f'<path d="M110 30 V50" stroke="#6b7684" stroke-width="2"/>')
for k in range(4): p.append(la_box(90,50+k*17,40,16,6+k*5))
# 직접음
for (tx,ty) in [(200,280),(330,280),(470,140)]:
    p.append(arrow(124,90,tx,ty,ACT,2.2))
# 반사
p.append(arrow(124,80,526,200,RED,1.6,"5 4")); p.append(arrow(526,200,380,280,RED,1.6,"5 4"))
p.append(arrow(124,72,330,32,RED,1.4,"5 4")); p.append(arrow(330,32,420,140,RED,1.4,"5 4"))
p.append(f'<text x="200" y="230" class="c b" style="fill:{ACT}">직접 오는 소리</text>')
p.append(f'<text x="400" y="230" class="c b" style="fill:{RED}">벽에 맞고 늦게 오는 소리</text>')
p.append(f'<text x="250" y="60" class="c" style="fill:{RED}">천장 반사</text>')
s69=svg(560,336,"옆에서 본 예배당 단면. 왼쪽 강단 위 천장에 매단 스피커에서 파란 직접음이 회중석 앞, 가운데, 발코니로 간다. 빨간 점선은 뒷벽과 천장에 맞고 늦게 돌아오는 반사음이다",p)

# ---------- P42 자리 지도 ----------
p=[]
p.append(gpanel(10,10,540,316))
p.append(f'<rect x="40" y="30" width="480" height="40" rx="6" fill="url(#g2-wood-h)" opacity=".7"/><text x="280" y="55" text-anchor="middle" class="c b">강단</text>')
p.append(speaker_front(46,36,22,30)); p.append(speaker_front(492,36,22,30))
zones=[(80,"앞","크고 높은 소리가 또렷하다","#e8f0fe",ACT),(150,"가운데","좌우가 고르게 들린다","#e8f6ee",GRN),(220,"뒤","저음과 울림이 늘고 말이 흐려진다","#fdecee",RED)]
for y,n,d,bg,c in zones:
    p.append(f'<rect x="40" y="{y}" width="480" height="62" rx="8" fill="{bg}"/>')
    for r in range(2):
        for k in range(10):
            if k==5: continue
            p.append(f'<rect x="{60+k*32}" y="{y+12+r*22}" width="24" height="14" rx="3" fill="#fff" stroke="#d1d6db"/>')
    p.append(f'<text x="48" y="{y+20}" class="c b" style="fill:{c}">{n}</text>')
    p.append(f'<text x="384" y="{y+36}" class="c" style="fill:{c}">{d}</text>')
# 믹스 자리
p.append(f'<rect x="226" y="232" width="56" height="36" rx="6" fill="url(#g2-panel)" filter="url(#g2-sh)"/><text x="254" y="255" text-anchor="middle" class="c b w">믹스</text>')
p.append(f'<text x="280" y="304" text-anchor="middle" class="c">방송실이 뒤 끝에 있으면, 가끔 가운데 자리에 가서 들어 본다</text>')
s42=svg(560,336,"위에서 본 회중석 지도. 강단 양옆에 스피커. 앞줄은 크고 높은 소리가 또렷하고, 가운데는 좌우가 고르게 들리고, 뒤는 저음과 울림이 늘어 말이 흐려진다. 뒤쪽 가운데에 믹스 자리. 가끔 가운데 자리에 가서 들어 본다",p)

body=('<div class="fg-row">'+
 cell(s32,"누구를 위한 소리인가","메인·서브우퍼·모니터","메인과 서브우퍼는 회중석을 향하고, 모니터는 무대 위 찬양팀이 자기 소리를 듣게 한다. 바닥에 비스듬히 놓는 모니터를 웨지라고 한다(레슨 1-5).")+
 cell(s70,"한 줄로 매달아 멀리까지","라인어레이(line array)","작은 칸 여러 개를 세로로 매달고 아래로 갈수록 꺾어, 앞자리부터 먼 자리까지 고르게 닿게 한다.")+
 '</div><div class="fg-row">'+
 cell(s69,"직접 오는 소리와 늦게 오는 소리","예배당 단면과 반사","스피커 소리는 곧장 오기도 하고, 뒷벽·천장에 맞고 늦게 오기도 한다. 늦게 온 소리가 쌓인 것이 잔향이다(레슨 2-7).")+
 cell(s42,"자리마다 다르게 들린다","회중석 자리 지도","같은 믹스라도 앞·가운데·뒤에서 다르게 들린다. 믹스 자리에서만 듣지 말고 회중석을 걸어 다니며 확인한다.")+
 '</div>')
html=page("G21","그림 G21 · 스피커와 자리","그림 G21 · 스피커와 자리 · 레슨 1-5, 2-7","스피커는 누구에게, 어디로 소리를 보내나","스피커 세 종류, 매단 라인어레이, 예배당 단면의 반사, 회중석 자리 지도를 보여 준다.",body,"근거 게시글: A8, A27, A30, A33. 메인·모니터·웨지는 레슨 1-5, 반사와 잔향은 레슨 2-7 원고를 따랐다. 서브우퍼·라인어레이·자리별 차이는 일반적인 설명이다.",1280)
save("Fig2-G21-Speakers.dc.html", html)
