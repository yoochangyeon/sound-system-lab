#!/bin/bash
# 11편 시험음: 목소리를 본뜬 음 셋 + 드럼·기타를 본뜬 소리 → 줄이기 전(A) / 줄인 뒤(C)
set -euo pipefail
cd "$(dirname "$0")"
FF="timeout 60 ffmpeg -hide_banner -loglevel error -y"
R=48000; D=1.8
# 목소리 대신: 660 → 880 → 740 Hz 음 셋(0.5초씩), 2배음 조금, 작은 떨림. 끝 0.3초는 쉼
$FF -f lavfi -i "aevalsrc='(if(lt(t,0.5),1,0)*sin(2*PI*660*t+0.8*sin(2*PI*5*t))+if(between(t,0.5,1.0),1,0)*sin(2*PI*880*t+0.8*sin(2*PI*5*t))+if(between(t,1.0,1.5),1,0)*sin(2*PI*740*t+0.8*sin(2*PI*5*t)))*(1+0.3*sin(2*PI*2*t))*min(1,mod(t,0.5)/0.02)*min(1,(0.5-mod(t,0.5))/0.03)*lt(t,1.5)':s=${R}:d=${D}" voice.wav </dev/null
# 기타 대신: 500~2,500 Hz 잡음이 쉬지 않고 깔린다
$FF -f lavfi -i "anoisesrc=d=${D}:c=pink:r=${R}:a=0.6:s=5" -af "highpass=f=500,lowpass=f=2500" guitar.wav </dev/null
# 드럼 대신: 0.45초마다 터졌다 잦아드는 300~4,000 Hz 잡음
$FF -f lavfi -i "anoisesrc=d=${D}:c=white:r=${R}:a=0.6:s=9" -af "highpass=f=300,lowpass=f=4000,volume='exp(-9*mod(t,0.45))':eval=frame" drum.wav </dev/null
# 줄이기 전(A): 목소리는 그대로, 드럼·기타가 크다 / 줄인 뒤(C): 목소리는 그대로, 드럼·기타를 -14 dB(1.75 → 0.35)
$FF -i voice.wav -i drum.wav -i guitar.wav -filter_complex "[0]volume=0.05[v];[1]volume=1.75[d];[2]volume=1.75[g];[v][d][g]amix=inputs=3:normalize=0" before.wav </dev/null
$FF -i voice.wav -i drum.wav -i guitar.wav -filter_complex "[0]volume=0.05[v];[1]volume=0.35[d];[2]volume=0.35[g];[v][d][g]amix=inputs=3:normalize=0" after.wav </dev/null
# s6: 줄이기 전 → 쉼 0.35초 → 줄인 뒤
$FF -i before.wav -f lavfi -t 0.35 -i "anullsrc=r=${R}:cl=mono" -i after.wav -filter_complex "[0][1][2]concat=n=3:v=0:a=1" before-then-after.wav </dev/null
