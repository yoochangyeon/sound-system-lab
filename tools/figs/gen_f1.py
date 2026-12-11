import math
INK="#191f28"; MUT="#6b7684"; ACT="#1b64da"; DEC="#b0b8c1"
def path(fn, x0, x1, n=400):
    pts=[]
    for i in range(n+1):
        t=i/n; x=x0+(x1-x0)*t; pts.append((x, fn(t)))
    return "M"+" L".join(f"{x:.1f} {y:.1f}" for x,y in pts)
def wave(x0,x1,yc,amp,cycles,shape=lambda p: math.sin(p)):
    return path(lambda t: yc-amp*shape(2*math.pi*cycles*t), x0, x1)

# ---- cell 1: longitudinal wave ----
W=1168
X0,X1=170,1130; k=2*math.pi/240; A=24
parts=[]
# speaker cone (side, schematic)
parts.append(f'<rect x="28" y="70" width="40" height="64" rx="4" fill="#33373c"/>')
parts.append(f'<polygon points="68,84 120,40 128,40 128,164 120,164 68,120" fill="#4e5968"/>')
parts.append(f'<rect x="124" y="40" width="8" height="124" rx="3" fill="#191f28"/>')
parts.append(f'<text x="80" y="190" text-anchor="middle" class="c">스피커 판(진동판)</text>')
parts.append(f'<path d="M138 102 h14 M144 96 l-6 6 6 6 M146 96 l6 6 -6 6" stroke="{INK}" stroke-width="1.6" fill="none"/>')
# particles
import random
random.seed(7)
u=X0-30
rows=[52+ i*14 for i in range(8)]
while u<X1+20:
    for j,y in enumerate(rows):
        uu=u+random.uniform(-2.5,2.5)
        x=uu+A*math.sin(k*(uu-X0))
        if X0-6<=x<=X1:
            parts.append(f'<circle cx="{x:.1f}" cy="{y+random.uniform(-3,3):.1f}" r="2.6" fill="{INK}"/>')
    u+=9
# pressure curve under, parametric
pts=[]
for i in range(801):
    uu=X0-30+(X1-X0+60)*i/800
    x=uu+A*math.sin(k*(uu-X0))
    if X0<=x<=X1:
        pts.append((x, 238+30*math.cos(k*(uu-X0))))
parts.append(f'<line x1="{X0}" y1="238" x2="{X1}" y2="238" stroke="{DEC}" stroke-width="1" stroke-dasharray="4 4"/>')
parts.append('<path d="M'+" L".join(f"{x:.1f} {y:.1f}" for x,y in pts)+f'" stroke="{ACT}" stroke-width="2.5" fill="none"/>')
parts.append(f'<text x="{X0-8}" y="214" text-anchor="end" class="c">압력 높음</text>')
parts.append(f'<text x="{X0-8}" y="272" text-anchor="end" class="c">압력 낮음</text>')
# compression at k(u-X0)=pi -> u=X0+120 ; x approx same
for n,(lab,uoff) in enumerate([("빽빽하다",120),("성기다",240),("빽빽하다",360),("성기다",480)]):
    if n>1: break
for uc in (X0+120, X0+360):
    parts.append(f'<rect x="{uc-34}" y="40" width="68" height="120" rx="6" fill="none" stroke="{ACT}" stroke-width="1.5" stroke-dasharray="5 4"/>')
parts.append(f'<text x="{X0+120}" y="28" text-anchor="middle" class="l b">빽빽하다 (압축)</text>')
parts.append(f'<text x="{X0+240}" y="28" text-anchor="middle" class="l">성기다 (팽창)</text>')
# direction arrow
parts.append(f'<path d="M{X0} 300 H{X1-10}" stroke="{INK}" stroke-width="1.6"/><path d="M{X1-16} 294 L{X1-4} 300 L{X1-16} 306" stroke="{INK}" stroke-width="1.6" fill="none"/>')
parts.append(f'<text x="{(X0+X1)/2}" y="324" text-anchor="middle" class="l b">떨림이 전해지는 방향 · 공기 속에서 1초에 약 340m</text>')
# one particle back and forth note
px=X0+600
parts.append(f'<circle cx="{px}" cy="180" r="4" fill="{ACT}"/><path d="M{px-22} 180 h-8 M{px+22} 180 h8 M{px-26} 176 l-4 4 4 4 M{px+26} 176 l4 4 -4 4" stroke="{ACT}" stroke-width="1.6" fill="none"/>')
parts.append(f'<text x="{px+40}" y="185" text-anchor="start" class="c">공기 알갱이는 제자리에서 앞뒤로만 떤다</text>')
cell1=f'<svg viewBox="0 0 {W} 336" role="img" aria-label="스피커 판이 앞뒤로 떨면 공기가 빽빽한 곳과 성긴 곳이 번갈아 생기고, 그 아래 압력 곡선이 빽빽한 곳에서 높고 성긴 곳에서 낮다">'+"".join(parts)+'</svg>'

# ---- small cells ----
SW,SH=360,240
def axis(yc): return f'<line x1="70" y1="{yc}" x2="{SW-8}" y2="{yc}" stroke="{DEC}" stroke-width="1"/>'
# cell 2: amplitude
c2=[axis(70),axis(176)]
c2.append(f'<path d="{wave(70,SW-8,70,14,3)}" stroke="{INK}" stroke-width="2.5" fill="none"/>')
c2.append(f'<path d="{wave(70,SW-8,176,44,3)}" stroke="{INK}" stroke-width="2.5" fill="none"/>')
c2.append(f'<text x="0" y="75" class="l">작은 소리</text><text x="0" y="181" class="l b">큰 소리</text>')
# amplitude arrow at first peak of big wave: t=1/12 -> x
xp=70+(SW-78)/12
c2.append(f'<path d="M{xp:.1f} 172 V136 M{xp-4:.1f} 140 L{xp:.1f} 134 L{xp+4:.1f} 140 M{xp:.1f} 180 V172" stroke="{ACT}" stroke-width="1.6" fill="none"/>')
c2.append(f'<text x="{xp+10:.1f}" y="124" class="l" style="fill:{ACT}">진폭 (떨림의 폭)</text>')
c2.append(f'<text x="70" y="234" class="c">빠르기는 같고 폭만 다르다</text>')
cell2=f'<svg viewBox="0 0 {SW} {SH}" role="img" aria-label="빠르기가 같은 두 파형. 폭이 작은 것은 작은 소리, 폭이 큰 것은 큰 소리다">'+"".join(c2)+'</svg>'
# cell 3: frequency
c3=[axis(72),axis(172)]
c3.append(f'<path d="{wave(70,SW-8,72,30,2)}" stroke="{INK}" stroke-width="2.5" fill="none"/>')
c3.append(f'<path d="{wave(70,SW-8,172,30,6)}" stroke="{INK}" stroke-width="2.5" fill="none"/>')
c3.append(f'<text x="0" y="77" class="l">낮은 소리</text><text x="0" y="177" class="l b">높은 소리</text>')
xe=70+(SW-78)/2
c3.append(f'<path d="M70 118 V126 M{xe:.1f} 118 V126 M70 122 H{xe:.1f}" stroke="{ACT}" stroke-width="1.6" fill="none"/>')
c3.append(f'<text x="{(70+xe)/2:.1f}" y="140" text-anchor="middle" class="l" style="fill:{ACT}">한 번 떠는 시간 (주기)</text>')
c3.append(f'<text x="70" y="234" class="c">폭은 같고 떠는 횟수만 다르다</text>')
cell3=f'<svg viewBox="0 0 {SW} {SH}" role="img" aria-label="폭이 같은 두 파형. 같은 시간에 두 번 떠는 것은 낮은 소리, 여섯 번 떠는 것은 높은 소리다. 한 번 떠는 시간을 주기라고 표시했다">'+"".join(c3)+'</svg>'
# cell 4: timbre
cx=lambda p: (math.sin(p)+0.55*math.sin(2*p+0.6)+0.4*math.sin(3*p)+0.22*math.sin(5*p+1.1))/1.6
c4=[axis(72),axis(172)]
c4.append(f'<path d="{wave(70,SW-8,72,30,2)}" stroke="{INK}" stroke-width="2.5" fill="none"/>')
c4.append(f'<path d="{wave(70,SW-8,172,30,2,cx)}" stroke="{INK}" stroke-width="2.5" fill="none"/>')
c4.append(f'<text x="0" y="66" class="l">매끈한</text><text x="0" y="84" class="l">떨림</text><text x="0" y="166" class="l b">겹친</text><text x="0" y="184" class="l b">떨림</text>')
for yy in (114,214):
    c4.append(f'<path d="M70 {yy-4} V{yy+4} M{xe:.1f} {yy-4} V{yy+4} M70 {yy} H{xe:.1f}" stroke="{ACT}" stroke-width="1.6" fill="none"/>')
c4.append(f'<text x="{xe+10:.1f}" y="{118}" class="c" style="fill:{ACT}">주기가 같다</text><text x="{xe+10:.1f}" y="{218}" class="c" style="fill:{ACT}">주기가 같다</text>')
cell4=f'<svg viewBox="0 0 {SW} {SH}" role="img" aria-label="주기가 같은 두 파형. 위는 매끈한 떨림, 아래는 여러 떨림이 겹친 울퉁불퉁한 모양이다">'+"".join(c4)+'</svg>'

html=f'''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>그림 F1 · 소리의 크기와 높이</title>
<script src="./support.js"></script>
<link rel="stylesheet" href="unmute-v2.css">
</head>
<body>
<x-dc>
<helmet>
<style>
@font-face{{font-family:'Pretendard Variable';font-weight:45 920;font-style:normal;font-display:swap;src:url(/_blob/bd35442e554b681c7d7c59f69b170532) format('woff2-variations')}}
body{{margin:0}}
.fg{{width:1280px;min-height:1240px;padding:56px;display:flex;flex-direction:column;gap:36px}}.fg-row{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:36px 40px}}.fg-cell{{border-top:1px solid var(--line);padding-top:20px}}.fg-cell svg{{display:block;width:100%;height:auto;margin-bottom:12px}}.fg-use{{margin-top:8px;font-size:15px;line-height:24px;color:var(--text);max-width:620px}}.fg-foot{{font-size:13px;line-height:20px;color:var(--muted)}}svg text{{font-family:inherit}}.fg svg .c{{font-size:12px;font-weight:600;fill:#6b7684}}.fg svg .l{{font-size:13px;font-weight:600;fill:#4e5968}}.fg svg .b{{font-weight:800;fill:#191f28}}
</style>
</helmet>
<div class="u fg">
<header>
<p class="eyebrow">그림 F1 · 소리의 크기와 높이 · 레슨 1-1</p>
<h1 class="t-display">소리는 공기의 떨림이다</h1>
<p class="t-body" style="margin-top: 8px; max-width: 760px">위는 공기 속에서 떨림이 전해지는 모습이고, 아래 셋은 그 떨림을 곡선으로 옮겨 크기, 높이, 음색을 비교한 것이다.</p>
</header>
<article class="fg-cell">{cell1}<h2 class="t-heading">떨림이 전해진다</h2><p class="t-cap">빽빽한 곳과 성긴 곳이 번갈아 생긴다 · 파란 곡선은 그 자리의 압력</p><p class="fg-use">스피커 판이 앞뒤로 떨면 앞의 공기가 눌렸다 풀렸다 한다. 공기가 날아가는 것이 아니라 떨림이 옆으로 옮겨 간다. 그래서 공기가 없으면 소리도 없다.</p></article>
<div class="fg-row">
<article class="fg-cell">{cell2}<h2 class="t-heading">크기: 떨림의 폭</h2><p class="t-cap">단위 dB(데시벨)</p><p class="fg-use">폭이 크면 큰 소리다. 폭이 2배가 되면 약 6dB 커진다.</p></article>
<article class="fg-cell">{cell3}<h2 class="t-heading">높이: 1초에 떠는 횟수</h2><p class="t-cap">단위 Hz(헤르츠) · 사람은 약 20Hz~20,000Hz를 듣는다</p><p class="fg-use">많이 떨수록 높은 소리다. 1초에 100번 떨면 100Hz이고, 한 번 떠는 데 0.01초(10ms)가 걸린다.</p></article>
<article class="fg-cell">{cell4}<h2 class="t-heading">음색: 떨림의 모양</h2><p class="t-cap">같은 높이인데 악기마다 다르게 들리는 까닭</p><p class="fg-use">주기가 같으면 높이가 같다. 목소리와 악기는 여러 떨림이 겹쳐 모양이 울퉁불퉁하고, 그 모양이 음색이 된다.</p></article>
</div>
<p class="fg-foot">흐름 층(도식)만 있는 그림이다. 곡선은 비교를 위해 그린 것으로 실제 비율이 아니다.</p>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1280,"height":1240}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
'''
open(""+OUT+"/Fig2-F1-Sound.dc.html","w").write(html)
print(len(html))
