import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from figlib import *
NAMES=["1 설교","2 인도자","3 건반","4 영상"]
def lock(x,y,c=INK):
    return f'<path d="M{x-5} {y} v-5 a5 5 0 0 1 10 0 v5" stroke="{c}" stroke-width="2" fill="none"/><rect x="{x-8}" y="{y}" width="16" height="12" rx="2" fill="{c}"/>'
def strips(gx, title, sub, st, marks=None):
    q=[f'<text x="{gx+141}" y="22" text-anchor="middle" class="l b" style="font-size:15px">{title}</text><text x="{gx+141}" y="42" text-anchor="middle" class="c">{sub}</text>']
    q.append(f'<rect x="{gx-10}" y="54" width="302" height="262" rx="12" fill="#f2f4f6"/>')
    for i,(v,m) in enumerate(st):
        x=gx+i*74
        q.append(f'<rect x="{x}" y="64" width="60" height="28" rx="6" fill="#ffffff" stroke="#d1d6db"/><text x="{x+30}" y="83" text-anchor="middle" class="l b" style="font-size:11px">{NAMES[i]}</text>')
        if m: q.append(f'<rect x="{x+6}" y="100" width="48" height="24" rx="5" fill="{RED}"/><text x="{x+30}" y="116" text-anchor="middle" class="c w" style="font-weight:800">뮤트</text>')
        else: q.append(f'<rect x="{x+6}" y="100" width="48" height="24" rx="5" fill="#ffffff" stroke="#8b95a1"/><text x="{x+30}" y="116" text-anchor="middle" class="c">뮤트</text>')
        q.append(f'<rect x="{x+28}" y="140" width="4" height="160" rx="2" fill="#c4cad2"/><line x1="{x+18}" y1="172" x2="{x+42}" y2="172" stroke="#8b95a1" stroke-width="1.5"/>')
        y=300-v*160
        q.append(f'<rect x="{x+12}" y="{y-9:.0f}" width="36" height="18" rx="4" fill="#ffffff" stroke="{INK}" stroke-width="2"/><line x1="{x+18}" y1="{y:.0f}" x2="{x+42}" y2="{y:.0f}" stroke="{INK}" stroke-width="2"/>')
        if marks:
            mk=marks[i]
            if mk=="chg": q.append(f'<circle cx="{x+16}" cy="338" r="5" fill="{ACT}"/><text x="{x+25}" y="343" class="c a" style="font-weight:800">바뀜</text>')
            if mk=="safe": q.append(lock(x+14,330)); q.append(f'<text x="{x+27}" y="343" class="c b">그대로</text>')
    return q
cur=[(0.15,True),(0.78,False),(0.6,False),(0.15,True)]
sc2=[(0.78,False),(0.15,True),(0.15,True),(0.15,True)]
aft=[(0.78,False),(0.78,False),(0.15,True),(0.15,True)]
p=[]
G=[20,443,866]
p+=strips(G[0],"지금","찬양 중",cur)
p+=strips(G[1],"씬 2 「설교」에 저장된 값","미리 저장해 둔 것",sc2)
p+=strips(G[2],"불러온 뒤","2번은 리콜 세이프",aft,["chg","safe","chg",""])
p.append(arrow(318,185,428,185,ACT,2.4,None,10)); p.append(f'<text x="373" y="174" text-anchor="middle" class="l a" style="font-weight:800">불러오기</text><text x="373" y="206" text-anchor="middle" class="c">(리콜)</text>')
p.append(arrow(741,185,851,185,ACT,2.4,None,10))
p.append(f'<text x="796" y="174" text-anchor="middle" class="l a" style="font-weight:800">한 번에</text><text x="796" y="206" text-anchor="middle" class="c">바뀐다</text>')
main=svg(1168,360,"채널 4개짜리 믹서 상태 세 개. 왼쪽 지금(찬양 중): 1 설교 뮤트, 2 인도자 올림, 3 건반 올림, 4 영상 뮤트. 가운데 씬 2 설교에 저장된 값: 1만 올리고 나머지 뮤트. 오른쪽 불러온 뒤: 1은 올라가고 3은 뮤트로 바뀌었지만, 리콜 세이프를 건 2 인도자는 지금 상태 그대로다",p)
# save diagram
s=[]
s.append(f'<rect x="20" y="96" width="160" height="108" rx="10" fill="#33373c"/>')
for i in range(6):
    x=40+i*22; s.append(f'<rect x="{x+4}" y="118" width="3" height="66" rx="1.5" fill="#6b7178"/><rect x="{x-3}" y="{150-(i%3)*14}" width="17" height="10" rx="2" fill="#e5e8eb"/>')
s.append(f'<text x="100" y="230" text-anchor="middle" class="l b">지금 믹서 상태</text>')
slots=["씬 1 · 찬양","씬 2 · 설교","씬 3 · 광고와 영상","씬 4 · 축도"]
for i,n in enumerate(slots):
    y=40+i*56; on=i==1
    s.append(f'<rect x="340" y="{y}" width="200" height="44" rx="8" fill="{"#e8f3ff" if on else "#ffffff"}" stroke="{ACT if on else "#d1d6db"}" stroke-width="{2 if on else 1}"/><text x="358" y="{y+27}" class="l{" b" if on else ""}">{n}</text>')
s.append(arrow(186,128,330,90,INK,2,None,9)); s.append(f'<text x="252" y="92" text-anchor="middle" class="l b">저장</text><text x="252" y="76" text-anchor="middle" class="c">(세이브)</text>')
s.append(arrow(330,128,186,176,ACT,2,None,9)); s.append(f'<text x="268" y="180" text-anchor="middle" class="l a" style="font-weight:800">불러오기</text><text x="268" y="196" text-anchor="middle" class="c">(리콜)</text>')
s.append(f'<text x="440" y="278" text-anchor="middle" class="c">예배 순서대로 이름을 붙여 둔다</text>')
save=svg(560,290,"왼쪽 믹서에서 오른쪽 씬 목록으로 저장 화살표, 씬 목록에서 믹서로 불러오기 화살표. 씬 목록은 씬 1 찬양, 씬 2 설교, 씬 3 광고와 영상, 씬 4 축도",s)
lst=('<article class="fg-cell"><h2 class="t-heading">씬에 담기는 것</h2><p class="t-cap">대부분의 디지털 믹서 기준 · 정확한 범위는 기종마다 다르다</p>'
 '<ul class="fg-list" style="margin-top:12px">'
 '<li><span>·</span><span><b>페이더</b> 위치와 <b>뮤트</b></span></li>'
 '<li><span>·</span><span><b>EQ·컴프레서</b> 같은 채널 처리 설정</span></li>'
 '<li><span>·</span><span>모니터로 <b>보내는 양</b>(AUX 센드)</span></li>'
 '<li><span>·</span><span>채널 <b>이름과 색</b></span></li>'
 '<li><span>·</span><span><b>리콜 세이프</b>를 건 채널은 불러와도 바뀌지 않는다</span></li>'
 '</ul><p class="fg-use" style="margin-top:12px">불러오기는 지금 상태를 덮어쓴다. 그래서 불러오기 전에 지금 상태를 먼저 저장해 두고, 우리 믹서에서 무엇이 담기는지는 설명서로 확인한다.</p></article>')
body=('<article class="fg-cell">'+main+'<h2 class="t-heading">불러오면 한 번에 바뀐다, 지켜 둔 채널만 빼고</h2><p class="t-cap">파란 점: 바뀐 채널 · 자물쇠: 리콜 세이프</p><p class="fg-use">설교 순서가 되어 씬 2를 불러오면 설교 마이크가 열리고 건반이 꺼진다. 기도를 이어 하는 인도자 마이크는 리콜 세이프를 걸어 두어서 지금 상태 그대로 남는다.</p></article>'
 '<div class="fg-row">'+cell(save,"씬은 믹서 상태를 통째로 저장한 것","저장과 불러오기","사진을 찍어 두듯 지금의 손잡이 위치를 이름 붙여 저장하고, 필요할 때 버튼 하나로 되돌린다.")+lst+'</div>')
html=page("F31","그림 F31 · 씬","그림 F31 · 씬 저장과 불러오기 · 레슨 6-3","씬은 믹서 상태를 통째로 저장한 것이다","예배 순서마다 저장해 둔 상태를 불러오는 모습과, 불러와도 지켜야 하는 채널(리콜 세이프)을 보여 준다.",body,"흐름 층(도식)만 있는 그림이다. 믹서는 특정 기종이 아니라 채널 4개짜리 일반형으로 그렸다.",1360)
open(""+OUT+"/Fig2-F31-Scene.dc.html","w").write(html); print(len(html))
