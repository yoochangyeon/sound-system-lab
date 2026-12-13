#!/bin/bash
# 08편 시험음: 스네어를 본뜬 한 타 → 위·아래 마이크 → 그대로 섞기 / 아래를 뒤집어 섞기
# 기획서 script.md 「소리」 절의 기본값(가: ffmpeg 합성) 그대로. bash로 돌린다(zsh에서 필터를 직접 치지 않는다)
# 남기는 것: top3.wav(A), thin3.wav(B), off-then-on.wav(C). 중간 파일은 지운다
set -euo pipefail
cd "$(dirname "$0")"
FF="timeout 60 ffmpeg -hide_banner -loglevel error -y"
R=48000; D=0.45
# 몸통(두 마이크가 같이 받는 낮은 소리): 190·330·480 Hz가 빨리 잦아든다
$FF -f lavfi -i "aevalsrc='(sin(2*PI*190*t)*exp(-22*t)+0.5*sin(2*PI*330*t)*exp(-30*t)+0.3*sin(2*PI*480*t)*exp(-34*t))*min(1,t/0.002)':s=${R}:d=${D}" body.wav </dev/null
# 통 울림(같이 받는 소리): 300~1200 Hz 잡음
$FF -f lavfi -i "anoisesrc=d=${D}:c=white:r=${R}:a=0.5:s=7" -af "highpass=f=300,lowpass=f=1200,volume='exp(-28*t)':eval=frame" shell.wav </dev/null
# 쇠줄 소리(마이크마다 따로 받는 소리): 2.5 kHz 위 잡음. 씨앗을 달리해 서로 지우지 않게 한다
$FF -f lavfi -i "anoisesrc=d=${D}:c=white:r=${R}:a=0.5:s=11" -af "highpass=f=2500,volume='exp(-18*t)':eval=frame" wa.wav </dev/null
$FF -f lavfi -i "anoisesrc=d=${D}:c=white:r=${R}:a=0.5:s=23" -af "highpass=f=2500,volume='exp(-18*t)':eval=frame" wb.wav </dev/null
# 위 마이크 = 몸통 + 통 울림 + 쇠줄 조금. 아래 마이크 = 거꾸로 된 몸통·통 울림(음수) + 쇠줄 많이
$FF -i body.wav -i shell.wav -i wa.wav -filter_complex "[0]volume=0.3[a];[1]volume=0.15[b];[2]volume=0.05[c];[a][b][c]amix=inputs=3:normalize=0" top1.wav </dev/null
$FF -i body.wav -i shell.wav -i wb.wav -filter_complex "[0]volume=-0.24[a];[1]volume=-0.12[b];[2]volume=0.18[c];[a][b][c]amix=inputs=3:normalize=0" bot1.wav </dev/null
# 그대로 섞기(얇다) / 아래를 뒤집어 섞기(두껍다)
$FF -i top1.wav -i bot1.wav -filter_complex "amix=inputs=2:normalize=0" thin1.wav </dev/null
$FF -i top1.wav -i bot1.wav -filter_complex "[1]volume=-1[b];[0][b]amix=inputs=2:normalize=0" fat1.wav </dev/null
# 세 타씩 잇기, 끔 → 쉼 0.35초 → 켬
for n in top thin fat; do $FF -stream_loop 2 -i ${n}1.wav -c copy ${n}3.wav </dev/null; done
$FF -i thin3.wav -f lavfi -t 0.35 -i "anullsrc=r=${R}:cl=mono" -i fat3.wav -filter_complex "[0][1][2]concat=n=3:v=0:a=1" off-then-on.wav </dev/null
rm -f body.wav shell.wav wa.wav wb.wav top1.wav bot1.wav thin1.wav fat1.wav fat3.wav
