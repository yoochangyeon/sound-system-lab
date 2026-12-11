import math, random
INK="#191f28"; MUT="#6b7684"; ACT="#1b64da"; DEC="#b0b8c1"; RED="#d22030"
def page(fid, title, eyebrow, h1, lead, body, foot, h):
    return f'''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
<link rel="stylesheet" href="unmute-v2.css">
</head>
<body>
<x-dc>
{DEFS}
<helmet>
<style>
@font-face{{font-family:'Pretendard Variable';font-weight:45 920;font-style:normal;font-display:swap;src:url(/_blob/bd35442e554b681c7d7c59f69b170532) format('woff2-variations')}}
body{{margin:0}}
.fg{{width:1280px;min-height:{h}px;padding:56px;display:flex;flex-direction:column;gap:36px}}.fg-row{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:36px 48px}}.fg-cell{{border-top:1px solid var(--line);padding-top:20px}}.fg-cell svg{{display:block;width:100%;height:auto;margin-bottom:12px}}.fg-use{{margin-top:8px;font-size:15px;line-height:24px;color:var(--text);max-width:620px}}.fg-foot{{font-size:13px;line-height:20px;color:var(--muted)}}.fg-list li{{display:grid;grid-template-columns:20px minmax(0,1fr);gap:8px;padding:10px 0;border-top:1px solid var(--line);font-size:15px;line-height:22px;color:var(--text)}}.fg-list li:last-child{{border-bottom:1px solid var(--line)}}.fg-list b{{color:var(--ink)}}svg text{{font-family:inherit}}.fg svg .c{{font-size:12px;font-weight:600;fill:#6b7684}}.fg svg .l{{font-size:13px;font-weight:600;fill:#4e5968}}.fg svg .b{{font-weight:800;fill:#191f28}}.fg svg .a{{fill:{ACT}}}.fg svg .w{{fill:#ffffff}}
</style>
</helmet>
<div class="u fg">
<header>
<p class="eyebrow">{eyebrow}</p>
<h1 class="t-display">{h1}</h1>
<p class="t-body" style="margin-top: 8px; max-width: 760px">{lead}</p>
</header>
{body}
<p class="fg-foot">{foot}</p>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1280,"height":{h}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
'''
def svg(w,h,label,parts): return f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{label}">'+"".join(parts)+'</svg>'
def cell(svgs, h2, cap, use): return f'<article class="fg-cell">{svgs}<h2 class="t-heading">{h2}</h2><p class="t-cap">{cap}</p><p class="fg-use">{use}</p></article>'
def arrow(x1,y1,x2,y2,color=INK,w=1.8,dash=None,head=8):
    a=math.atan2(y2-y1,x2-x1); d=f' stroke-dasharray="{dash}"' if dash else ''
    hx1=x2-head*math.cos(a-0.45); hy1=y2-head*math.sin(a-0.45); hx2=x2-head*math.cos(a+0.45); hy2=y2-head*math.sin(a+0.45)
    return f'<path d="M{x1:.1f} {y1:.1f} L{x2:.1f} {y2:.1f}" stroke="{color}" stroke-width="{w}" fill="none"{d}/><path d="M{hx1:.1f} {hy1:.1f} L{x2:.1f} {y2:.1f} L{hx2:.1f} {hy2:.1f}" stroke="{color}" stroke-width="{w}" fill="none" stroke-linejoin="round"/>'
def badge(x,y,n,fill=ACT): return f'<circle cx="{x}" cy="{y}" r="11" fill="{fill}"/><text x="{x}" y="{y+4.5}" text-anchor="middle" class="l w" style="font-weight:800">{n}</text>'
import os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),"out")
def save(name, html):
    p=os.path.join(OUT,name); open(p,"w").write(html); print(name, len(html))

# ===== 3D 질감 (2026-12-11 사용자 요청: F6 단자 도감처럼 살짝 입체) =====
# 그라데이션·그림자는 문서 전체에 한 번 넣고(page가 자동으로 넣음) id로 쓴다. 접두사 g2-.
def _lg(id, stops, horiz=False):
    d='x1="0" y1="0" x2="1" y2="0"' if horiz else 'x1="0" y1="0" x2="0" y2="1"'
    return f'<linearGradient id="{id}" {d}>'+"".join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in stops)+'</linearGradient>'
def _rg(id, stops, cx=".38", cy=".32", r=".75"):
    return f'<radialGradient id="{id}" cx="{cx}" cy="{cy}" r="{r}">'+"".join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in stops)+'</radialGradient>'
_M=[(0,"#7b8188"),(.14,"#f7f8fa"),(.32,"#d2d6db"),(.6,"#a0a6ad"),(.85,"#6b7178"),(1,"#4c5157")]
_MD=[(0,"#565b62"),(.16,"#b9bec4"),(.36,"#8d939a"),(.7,"#5d6269"),(1,"#33373c")]
_RB=[(0,"#474b51"),(.18,"#34373c"),(.55,"#1b1d20"),(1,"#0a0b0c")]
_PL=[(0,"#5e636a"),(.18,"#44484e"),(.58,"#27292d"),(1,"#111214")]
_GD=[(0,"#8a681a"),(.2,"#fff1ba"),(.45,"#e3b84d"),(.75,"#a87e21"),(1,"#6c5010")]
_RD=[(0,"#8b1218"),(.2,"#f2646a"),(.5,"#cc272e"),(1,"#680b10")]
_WH=[(0,"#b2b6bc"),(.2,"#ffffff"),(.55,"#e6e8eb"),(1,"#989ea5")]
_BL=[(0,"#0f3f99"),(.2,"#6aa5ff"),(.55,"#2f7bf0"),(1,"#123f8f")]
_WD=[(0,"#8a5a2b"),(.2,"#e0aa6e"),(.55,"#c48a4f"),(1,"#7a4c22")]
_SK=[(0,"#e9b9a2"),(.25,"#fbe3d6"),(.6,"#f3cdb9"),(1,"#d9a48b")]
DEFS=('<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+
  _lg("g2-metal",_M)+_lg("g2-metal-h",_M,True)+_lg("g2-metald",_MD)+_lg("g2-metald-h",_MD,True)+
  _lg("g2-rubber",_RB)+_lg("g2-rubber-h",_RB,True)+_lg("g2-plastic",_PL)+_lg("g2-plastic-h",_PL,True)+
  _lg("g2-gold",_GD)+_lg("g2-red",_RD)+_lg("g2-white",_WH)+_lg("g2-white-h",_WH,True)+_lg("g2-blue",_BL)+
  _lg("g2-wood",_WD)+_lg("g2-wood-h",_WD,True)+_lg("g2-skin",_SK,True)+
  _lg("g2-panel",[(0,"#43474d"),(1,"#24262a")])+_lg("g2-cab",[(0,"#0f1011"),(.1,"#2e3136"),(.5,"#25282c"),(.9,"#2a2d31"),(1,"#0f1011")],True)+
  _lg("g2-glass",[(0,"#ffffff"),(.5,"#eaf3fb"),(1,"#cfe0ee")],True)+
  _lg("g2-card",[(0,"#ffffff"),(1,"#f4f6f8")])+_lg("g2-bar",[(0,"#5a9bff"),(1,"#1b64da")])+
  _lg("g2-floor",[(0,"#eef1f4"),(1,"#dfe4ea")])+
  _rg("g2-knob",[(0,"#70757c"),(.55,"#34373c"),(1,"#131416")])+_rg("g2-ball",[(0,"#fbfcfd"),(.4,"#bcc1c7"),(1,"#5c6168")],".35",".3",".8")+
  _rg("g2-pin",[(0,"#ffffff"),(.45,"#c3c8ce"),(1,"#6a7077")])+_rg("g2-cone",[(0,"#5a5f66"),(.35,"#2b2e33"),(.8,"#16181b"),(1,"#2c2f34")],".5",".45",".6")+
  _rg("g2-dome",[(0,"#9aa0a7"),(.5,"#3a3e44"),(1,"#121315")],".4",".35",".7")+_rg("g2-led",[(0,"#ffffff"),(.4,"#7fb2ff"),(1,"#1b64da")],".5",".5",".6")+
  '<pattern id="g2-mesh" width="3.6" height="3.6" patternUnits="userSpaceOnUse"><path d="M0 0L3.6 3.6M3.6 0L0 3.6" stroke="#22252a" stroke-width=".9"/></pattern>'+
  '<pattern id="g2-perf" width="4.4" height="4.4" patternUnits="userSpaceOnUse"><circle cx="1.1" cy="1.1" r=".95" fill="#040405"/><circle cx="3.3" cy="3.3" r=".95" fill="#040405"/></pattern>'+
  '<filter id="g2-sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#0b1220" flood-opacity=".18"/></filter>'+
  '<filter id="g2-sh2" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#0b1220" flood-opacity=".22"/></filter>'+
  '<filter id="g2-soft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="5"/></filter>'+
  '</defs></svg>')

def floor(cx, y, rx, op=.2): return f'<ellipse cx="{cx}" cy="{y}" rx="{rx}" ry="5" fill="#0b1220" opacity="{op}" filter="url(#g2-soft)"/>'
def hl(x1,y1,x2,y2,op=.5,w=1.4): return f'<path d="M{x1} {y1} L{x2} {y2}" stroke="#fff" stroke-width="{w}" opacity="{op}"/>'
def gpanel(x,y,w,h,r=12): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="url(#g2-card)" stroke="#e5e8eb" filter="url(#g2-sh)"/>'
def badge3(x,y,n,fill="url(#g2-blue)"): return f'<circle cx="{x}" cy="{y}" r="11" fill="{fill}" filter="url(#g2-sh2)"/><text x="{x}" y="{y+4.5}" text-anchor="middle" class="l w" style="font-weight:800">{n}</text>'

def mic57(x, y, ang=0, s=1.0):
    """악기용 다이내믹 마이크(옆모습). (x,y)=그릴 끝, ang=그릴이 향하는 방향."""
    return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})" filter="url(#g2-sh2)">'
      f'<rect x="-118" y="-8" width="16" height="16" rx="2" fill="url(#g2-metald)"/>'
      f'<path d="M-104 -9 H-44 L-36 -12 V12 L-44 9 H-104 Z" fill="url(#g2-plastic)"/>'
      f'<rect x="-100" y="-7" width="56" height="1.4" fill="#fff" opacity=".18"/>'
      f'<rect x="-38" y="-12.5" width="8" height="25" rx="1.5" fill="url(#g2-metal)"/>'
      f'<path d="M-30 -12.5 H-5 Q0 -12.5 0 -6 V6 Q0 12.5 -5 12.5 H-30 Z" fill="url(#g2-metald)"/>'
      f'<path d="M-30 -12.5 H-5 Q0 -12.5 0 -6 V6 Q0 12.5 -5 12.5 H-30 Z" fill="url(#g2-mesh)" opacity=".8"/>'
      f'<rect x="-29" y="-9" width="26" height="2" fill="#fff" opacity=".35"/></g>')

def mic58(x, y, ang=0, s=1.0):
    """보컬 다이내믹 마이크(공 모양 그릴). (x,y)=그릴 중심."""
    return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})" filter="url(#g2-sh2)">'
      f'<path d="M-130 -7 L-30 -13 L-30 13 L-130 7 Z" fill="url(#g2-plastic)"/>'
      f'<rect x="-128" y="-5" width="96" height="1.2" fill="#fff" opacity=".18"/>'
      f'<rect x="-140" y="-7" width="12" height="14" rx="2" fill="url(#g2-metald)"/>'
      f'<rect x="-32" y="-15" width="10" height="30" rx="2" fill="url(#g2-metal)"/>'
      f'<circle cx="0" cy="0" r="24" fill="url(#g2-ball)"/><circle cx="0" cy="0" r="24" fill="url(#g2-mesh)" opacity=".75"/>'
      f'<ellipse cx="-7" cy="-9" rx="9" ry="5" fill="#fff" opacity=".45"/></g>')

def pencil_mic(x, y, ang=0, s=1.0):
    """작은 진동판 콘덴서(연필형). (x,y)=머리 끝."""
    return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})" filter="url(#g2-sh2)">'
      f'<rect x="-120" y="-9" width="104" height="18" rx="3" fill="url(#g2-metal)"/>'
      f'<rect x="-110" y="-9" width="1.2" height="18" fill="#000" opacity=".25"/>'
      f'<rect x="-18" y="-10" width="18" height="20" rx="3" fill="url(#g2-metald)"/>'
      f'<rect x="-16" y="-10" width="14" height="20" fill="url(#g2-mesh)" opacity=".7"/></g>')

def knob(cx, cy, r=14, ang=-40):
    a=math.radians(ang-90)
    return (f'<circle cx="{cx}" cy="{cy+2}" r="{r}" fill="#000" opacity=".25" filter="url(#g2-sh2)"/>'
      f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#g2-knob)"/><circle cx="{cx}" cy="{cy}" r="{r*0.72:.1f}" fill="none" stroke="#fff" stroke-opacity=".12"/>'
      f'<path d="M{cx} {cy} L{cx+r*0.85*math.cos(a):.1f} {cy+r*0.85*math.sin(a):.1f}" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>')

def button(x, y, w, h, label, on=False, col="url(#g2-blue)"):
    f = col if on else "url(#g2-panel)"
    t = "#ffffff" if on else "#c9ced4"
    return (f'<rect x="{x}" y="{y+2}" width="{w}" height="{h}" rx="5" fill="#000" opacity=".35"/>'
      f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="{f}" stroke="{"#9ec5ff" if on else "#5f6a76"}" stroke-width="1"/>'
      f'<rect x="{x+3}" y="{y+2}" width="{w-6}" height="2" rx="1" fill="#fff" opacity=".25"/>'
      f'<text x="{x+w/2}" y="{y+h/2+5}" text-anchor="middle" class="b" style="font-size:{min(16,h*0.45):.0f}px;fill:{t}">{label}</text>')

def fader(x, y, h, pos=0.7, cap_w=26):
    """세로 페이더 홈과 손잡이. pos 0(아래)~1(위)."""
    cy=y+h*(1-pos)
    return (f'<rect x="{x-2.5}" y="{y}" width="5" height="{h}" rx="2.5" fill="#0a0b0c"/>'
      f'<rect x="{x-cap_w/2}" y="{cy-9}" width="{cap_w}" height="18" rx="3" fill="url(#g2-metal)" filter="url(#g2-sh2)"/>'
      f'<rect x="{x-cap_w/2}" y="{cy-1}" width="{cap_w}" height="2" fill="#2b2f33"/>')

def speaker_front(x, y, w, h):
    """정면 스피커: 상자, 우퍼, 트위터."""
    r=w*0.36; cx=x+w/2; wy=y+h*0.62; ty=y+h*0.2
    return (floor(cx, y+h+6, w*0.55) +
      f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="url(#g2-cab)"/>'
      f'<rect x="{x+2}" y="{y+2}" width="{w-4}" height="2" fill="#fff" opacity=".12"/>'
      f'<circle cx="{cx}" cy="{wy}" r="{r+3:.1f}" fill="#0a0b0c"/><circle cx="{cx}" cy="{wy}" r="{r:.1f}" fill="url(#g2-cone)"/>'
      f'<circle cx="{cx}" cy="{wy}" r="{r*0.3:.1f}" fill="url(#g2-dome)"/>'
      f'<circle cx="{cx}" cy="{ty}" r="{w*0.12:.1f}" fill="#0a0b0c"/><circle cx="{cx}" cy="{ty}" r="{w*0.08:.1f}" fill="url(#g2-dome)"/>')

def wedge(x, y, w, h, facing=1):
    """옆에서 본 무대 모니터(쐐기). facing=1이면 오른쪽 위를 향한다."""
    if facing==1: pts=f"{x},{y+h} {x+w},{y+h} {x+w},{y+h*0.35} {x+w*0.35},{y}"
    else: pts=f"{x},{y+h} {x+w},{y+h} {x+w*0.65},{y} {x},{y+h*0.35}"
    return floor(x+w/2, y+h+5, w*0.6)+f'<polygon points="{pts}" fill="url(#g2-plastic)"/><polygon points="{pts}" fill="url(#g2-perf)" opacity=".25"/>'
