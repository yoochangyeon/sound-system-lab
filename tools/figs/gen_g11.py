import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *
from gen_g10 import jack, xlr, cable

def wavepath(x0, y0, w, amp, per=30, noise=0, step=2):
    pts=[]
    for k in range(0,w+1,step):
        v=math.sin(2*math.pi*k/per)*amp+noise*(math.sin(2*math.pi*k/7)*0.6+math.sin(2*math.pi*k/4.1)*0.4)
        pts.append((x0+k,y0-v))
    return "M"+" L".join(f"{a:.1f} {b:.1f}" for a,b in pts)

# ---------- P29 DI 박스 ----------
p=[]
p.append(gpanel(10,10,540,310))
# 기타(몸통 일부) → DI → 무대 박스
p.append(floor(280,206,90))
p.append(f'<rect x="210" y="120" width="140" height="84" rx="8" fill="url(#g2-blue)" filter="url(#g2-sh)"/>')
p.append(f'<rect x="214" y="124" width="132" height="6" rx="3" fill="#fff" opacity=".25"/>')
p.append(f'<rect x="222" y="150" width="116" height="40" rx="4" fill="#0f3f99" opacity=".35"/>')
p.append(f'<text x="280" y="146" text-anchor="middle" class="l b w">DI</text>')
# 스위치
for i,(lab,on) in enumerate([("GROUND LIFT",False),("PAD",False)]):
    x=236+i*56
    p.append(f'<rect x="{x}" y="160" width="32" height="14" rx="7" fill="#0b1220"/><circle cx="{x+(24 if on else 8)}" cy="167" r="6" fill="url(#g2-ball)"/>')
    p.append(f'<text x="{x+16}" y="186" text-anchor="middle" class="c w" style="font-size:11px">{lab}</text>')
# 입력 잭
p.append(jack(90,140,0.7,1)); p.append(cable(20,140,92,7))
p.append(f'<text x="40" y="124" class="c">악기에서 · 55 선</text>')
# 출력 XLR
p.append(f'<g transform="translate(470,170) scale(-1,1)">'+xlr(0,0,0.7,False)+'</g>'); p.append(cable(470,170,540,8))
p.append(f'<text x="530" y="154" text-anchor="end" class="c">무대 박스로 · XLR</text>')
# THRU
p.append(f'<g transform="translate(210,190) rotate(180)"></g>')
p.append(f'<text x="280" y="226" text-anchor="middle" class="c">옆 구멍(THRU): 악기 앰프로 그대로</text>')
# 파형 비교
p.append(f'<rect x="30" y="236" width="230" height="70" rx="8" fill="#fff" stroke="#e5e8eb"/><rect x="300" y="236" width="230" height="70" rx="8" fill="#fff" stroke="#e5e8eb"/>')
p.append(f'<path d="{wavepath(44,284,200,12,noise=4)}" stroke="#fe8c00" stroke-width="1.8" fill="none"/>')
p.append(f'<text x="40" y="254" class="c b" style="fill:#fe8c00">들어가는 소리 · 길게 끌면 잡음이 탄다</text>')
p.append(f'<path d="{wavepath(314,284,200,8)}" stroke="{ACT}" stroke-width="1.8" fill="none"/>')
p.append(f'<text x="310" y="254" class="c b" style="fill:{ACT}">나가는 소리 · 마이크 크기, 밸런스</text>')
p.append(arrow(150,170,206,165,MUT,1.4)); p.append(arrow(352,166,398,170,MUT,1.4))
p.append(badge3(240,110,1)); p.append(f'<text x="256" y="115" class="c">그라운드 리프트: "웅~" 험이 날 때 누른다</text>')
s29=svg(560,330,"파란 DI 박스. 왼쪽에서 악기 55 선이 들어오고 오른쪽으로 XLR 선이 무대 박스로 나간다. 박스에는 그라운드 리프트와 PAD 스위치. 아래 파형 비교: 들어가는 소리는 주황, 길게 끌면 잡음이 탄다. 나가는 소리는 파랑, 마이크 크기로 줄고 밸런스로 바뀐다",p)

# ---------- P59 48V 가는 길 ----------
p=[]
p.append(gpanel(10,10,540,310))
# 콘솔 채널 일부
p.append(f'<rect x="30" y="60" width="120" height="200" rx="8" fill="url(#g2-panel)" filter="url(#g2-sh)"/>')
p.append(button(50,80,80,30,"+48V",True,"url(#g2-red)"))
p.append(knob(90,150,16,-20)); p.append(f'<text x="90" y="186" text-anchor="middle" class="c w" style="font-size:11px">GAIN</text>')
p.append(fader(90,198,52,0.4,30))
p.append(f'<text x="90" y="284" text-anchor="middle" class="c">콘솔 채널</text>')
# XLR 선(굵게, 핀 3줄 표시)
y0=160
p.append(f'<path d="M150 {y0} C230 {y0} 260 {y0-40} 330 {y0-40} S400 {y0} 430 {y0}" stroke="#1b1d20" stroke-width="16" fill="none" stroke-linecap="round"/>')
for off,c,lab in [(-4,"#cc272e","2번"),(0,"#e5e8eb","3번"),(4,"#8b95a1","1번 그라운드")]:
    p.append(f'<path d="M150 {y0+off} C230 {y0+off} 260 {y0-40+off} 330 {y0-40+off} S400 {y0+off} 430 {y0+off}" stroke="{c}" stroke-width="1.6" fill="none"/>')
# 48V 흐름 화살표(콘솔 → 마이크)
for t in (0.2,0.5,0.8):
    x=150+280*t; y=y0-40*math.sin(math.pi*t)-26
    p.append(arrow(x-18,y,x+18,y,RED,2.4))
p.append(f'<text x="290" y="86" text-anchor="middle" class="l b" style="fill:{RED}">+48V 직류 → (2번·3번 줄에 같이)</text>')
# 신호 흐름(마이크 → 콘솔)
for t in (0.35,0.65):
    x=150+280*t; y=y0-40*math.sin(math.pi*t)+30
    p.append(arrow(x+18,y,x-18,y,ACT,2.4))
p.append(f'<text x="290" y="226" text-anchor="middle" class="l b" style="fill:{ACT}">← 소리 신호</text>')
p.append(pencil_mic(530,160,0,0.9))
p.append(f'<text x="480" y="196" text-anchor="middle" class="c">콘덴서 마이크</text><text x="480" y="212" text-anchor="middle" class="c">안의 회로가 이 전기로 돈다</text>')
p.append(f'<text x="280" y="270" text-anchor="middle" class="c">전기를 위한 선이 따로 없다. 소리 선이 전기도 함께 나른다</text>')
p.append(f'<text x="280" y="290" text-anchor="middle" class="c" style="fill:{RED}">켜고 끄기 전에 그 채널 페이더를 내리거나 뮤트한다</text>')
s59=svg(560,330,"왼쪽 콘솔 채널에 빨갛게 켜진 +48V 버튼. XLR 선 안의 2번과 3번 줄로 +48V 직류가 오른쪽 콘덴서 마이크까지 간다(빨간 화살표). 반대로 소리 신호는 마이크에서 콘솔로 온다(파란 화살표). 켜고 끄기 전에 페이더를 내리거나 뮤트한다",p)

# ---------- P78 전기 신호와 빛 신호 ----------
p=[]
p.append(gpanel(10,10,540,145)); p.append(gpanel(10,170,540,150))
p.append(f'<text x="30" y="38" class="l b">구리선 · 전기가 오르내린다</text>')
p.append(f'<rect x="30" y="80" width="500" height="34" rx="17" fill="url(#g2-rubber)"/><rect x="30" y="91" width="500" height="12" fill="url(#g2-gold)"/>')
p.append(f'<path d="{wavepath(40,97,480,26,per=60)}" stroke="{ACT}" stroke-width="2.4" fill="none"/>')
p.append(f'<text x="30" y="140" class="c">마이크 선·스피커 선. 소리 모양 그대로 전압이 바뀐다(아날로그)</text>')
p.append(f'<text x="30" y="198" class="l b">광섬유 · 빛이 켜졌다 꺼졌다</text>')
p.append(f'<rect x="30" y="240" width="500" height="34" rx="17" fill="url(#g2-plastic)"/><rect x="30" y="252" width="500" height="10" rx="5" fill="#2b2f33"/>')
bits="1011001110100110110010110"
for i,b in enumerate(bits):
    x=40+i*19.5
    if b=="1": p.append(f'<rect x="{x}" y="252" width="15" height="10" rx="3" fill="#ff3b3b"/><rect x="{x-3}" y="248" width="21" height="18" rx="6" fill="#ff3b3b" opacity=".2"/>')
p.append(f'<text x="30" y="300" class="c">옵티컬 선. 소리를 숫자(0과 1)로 바꿔 빛의 깜빡임으로 보낸다(디지털)</text>')
s78=svg(560,330,"위: 구리선 안에서 파란 파형처럼 전압이 소리 모양대로 오르내린다(아날로그). 아래: 광섬유 안에서 빨간 빛이 켜졌다 꺼졌다 하며 0과 1을 보낸다(디지털, 옵티컬 선)",p)

# ---------- P79 MIDI ----------
p=[]
p.append(gpanel(10,10,540,310))
# 건반
p.append(floor(130,176,110))
p.append(f'<rect x="24" y="110" width="216" height="62" rx="6" fill="url(#g2-plastic)" filter="url(#g2-sh)"/>')
for k in range(14):
    p.append(f'<rect x="{34+k*14.4:.1f}" y="128" width="13.4" height="40" rx="1.5" fill="url(#g2-white)"/>')
for k in [0,1,3,4,5,7,8,10,11,12]:
    p.append(f'<rect x="{43+k*14.4:.1f}" y="128" width="9" height="24" rx="1" fill="url(#g2-plastic)"/>')
p.append(f'<rect x="{34+7*14.4:.1f}" y="128" width="13.4" height="40" rx="1.5" fill="{ACT}" opacity=".55"/>')
p.append(f'<text x="132" y="196" text-anchor="middle" class="c">건반 · 소리를 직접 내지 않을 수 있다</text>')
# 메시지 카드
p.append(f'<rect x="262" y="46" width="160" height="108" rx="10" fill="#fff" stroke="{ACT}" stroke-width="1.5" filter="url(#g2-sh2)"/>')
for j,t in enumerate(["누른 건반: 도(C4)","세기: 90 / 127","눌렀다 · 뗐다"]):
    p.append(f'<text x="276" y="{74+j*26}" class="l" style="font-family:ui-monospace,monospace;fill:{INK}">{t}</text>')
p.append(f'<text x="342" y="174" text-anchor="middle" class="c b" style="fill:{ACT}">MIDI 선으로 가는 것 = 연주 정보</text>')
p.append(arrow(244,140,258,110,ACT,2))
# 음원 장치(컴퓨터)
p.append(f'<rect x="440" y="70" width="100" height="66" rx="6" fill="url(#g2-panel)" filter="url(#g2-sh)"/><rect x="446" y="76" width="88" height="54" rx="3" fill="#121c2b"/>')
for k in range(6): p.append(f'<rect x="{454+k*13}" y="{120-[18,30,24,36,20,28][k]}" width="8" height="{[18,30,24,36,20,28][k]}" fill="url(#g2-bar)"/>')
p.append(f'<rect x="480" y="136" width="20" height="10" fill="url(#g2-metald)"/><rect x="460" y="146" width="60" height="5" rx="2" fill="url(#g2-metald)"/>')
p.append(arrow(424,100,438,100,ACT,2))
p.append(f'<text x="490" y="170" text-anchor="middle" class="c">음원(컴퓨터·신스)</text><text x="490" y="186" text-anchor="middle" class="c">이 정보로 소리를 만든다</text>')
# 비교 막대
p.append(f'<rect x="30" y="220" width="500" height="86" rx="10" fill="#f9fafb" stroke="#e5e8eb"/>')
p.append(f'<text x="50" y="248" class="l b">MIDI 선만 꽂으면 믹서에 소리가 오지 않는다</text>')
p.append(f'<text x="50" y="272" class="c">소리는 음원 장치의 오디오 출력(55 선·USB 오디오)으로 따로 받는다</text>')
p.append(f'<text x="50" y="292" class="c">같은 연주 정보로 피아노 소리도, 오르간 소리도 낼 수 있다</text>')
s79=svg(560,330,"왼쪽 건반에서 도 건반을 누르면 MIDI 선으로 누른 건반 C4, 세기 90, 눌렀다 뗐다 같은 연주 정보 카드가 오른쪽 음원 장치로 간다. 음원 장치가 이 정보로 소리를 만든다. 아래: MIDI 선만 꽂으면 믹서에 소리가 오지 않으며 소리는 오디오 출력으로 따로 받는다",p)

body=('<div class="fg-row">'+
 cell(s29,"악기 소리를 마이크 선에 싣는다","DI 박스(direct box)","기타·건반의 55 선 소리를 마이크 크기의 밸런스 신호로 바꿔 무대 박스까지 길게 보낸다. 험이 나면 그라운드 리프트(ground lift)를 눌러 본다.")+
 cell(s59,"소리 선이 전기도 나른다","팬텀 파워(phantom power) 가는 길","+48V를 켜면 콘솔이 마이크 선으로 직류 전기를 보낸다. 콘덴서 마이크 안의 회로가 이 전기로 돈다(레슨 1-4).")+
 '</div><div class="fg-row">'+
 cell(s78,"전기로도, 빛으로도 보낸다","아날로그와 디지털 신호","구리선은 소리 모양대로 전압이 오르내린다. 옵티컬 선은 소리를 숫자로 바꿔 빛의 깜빡임으로 보낸다.")+
 cell(s79,"MIDI는 소리가 아니다","MIDI = 연주 정보","MIDI 선에는 어느 건반을 얼마나 세게 눌렀는지만 간다. 소리는 그 정보를 받은 음원 장치가 만들고, 오디오 선으로 따로 보낸다.")+
 '</div>')
html=page("G11","그림 G11 · 신호와 전원","그림 G11 · 신호와 전원 · 레슨 1-4, 심화","선 안에는 소리만 지나가지 않는다","DI 박스, 팬텀 파워가 가는 길, 전기와 빛 신호, MIDI 연주 정보를 보여 준다.",body,"근거 게시글: A10, A14, A16. 팬텀 파워 수치와 주의는 레슨 1-4 원고를 따랐다. DI 박스와 MIDI는 레슨 원고에 없는 심화 내용이라 일반 원리만 그렸다.",1270)
save("Fig2-G11-SignalPower.dc.html", html)
