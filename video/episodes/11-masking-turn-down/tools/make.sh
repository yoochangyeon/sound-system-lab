#!/bin/bash
# 11편 시험음(고침 2): 목소리·기타·건반을 본뜬 소리로 「그대로(A) / 대역 양보(B) / 볼륨 양보(C)」를 만든다.
# 돌리기: bash tools/make.sh <내보낼 폴더>   (편집자는 assets/tone/에 내보낸다)
# 값은 레슨 밖 소리 설계 값이다. 화면과 말에 내지 않는다(기획서 「소리」).
set -euo pipefail
OUT="${1:-.}"; mkdir -p "$OUT"; cd "$OUT"
FF="timeout 60 ffmpeg -hide_banner -loglevel error -y"
R=48000; D=1.6

# 목소리 대신: 220 → 294 → 247 Hz 음 셋(0.45초씩, 끝 0.25초 쉼). 기본음 위로 14배음까지 겹치고(1/k),
# 3 kHz 둘레를 8 dB 키워 「또렷한 자리」를 만든다. 작은 떨림(5 Hz)
F="if(lt(t,0.45),220,if(lt(t,0.9),294,247))"
H=""; for k in $(seq 1 14); do H="${H}+sin(2*PI*${k}*${F}*t+0.6*sin(2*PI*5*t))/${k}"; done
ENV="min(1,mod(t,0.45)/0.02)*min(1,(0.45-mod(t,0.45))/0.04)*lt(t,1.35)"
$FF -f lavfi -i "aevalsrc='(0${H})*${ENV}':s=${R}:d=${D}" -af "equalizer=f=3000:t=o:w=1:g=8,volume=0.12" voice.wav </dev/null

# 기타 대신: 250~6,000 Hz 분홍 잡음, 3 kHz 둘레를 7 dB 키움. 0.4초마다 긁듯이(앞이 크고 잦아든다)
$FF -f lavfi -i "anoisesrc=d=${D}:c=pink:r=${R}:a=0.8:s=5" -af "highpass=f=250,lowpass=f=6000,equalizer=f=3000:t=o:w=1.2:g=7,volume='0.45+0.55*exp(-6*mod(t,0.4))':eval=frame" guitar.wav </dev/null
# 건반 대신: 262·330·392 Hz 화음, 각 음에 20배음까지(1/k). 쉬지 않고 깔린다
C=""; for f in 262 330 392; do for k in $(seq 1 20); do C="${C}+sin(2*PI*${k}*${f}*t)/${k}"; done; done
$FF -f lavfi -i "aevalsrc='(0${C})*min(1,t/0.05)':s=${R}:d=${D}" -af "volume=0.05" keys.wav </dev/null

# 악기 둘을 섞은 것(기타 + 건반). 무대처럼 목소리보다 크게(+4 dB)
$FF -i guitar.wav -i keys.wav -filter_complex "[0][1]amix=inputs=2:normalize=0,volume=1.6" band.wav </dev/null
# A 그대로 / B 악기의 2~4 kHz를 깎음(가운데 2.83 kHz, 폭 1옥타브, -12 dB) / C 악기 전체를 -10 dB
$FF -i voice.wav -i band.wav -filter_complex "[1]anull[m];[0][m]amix=inputs=2:normalize=0,volume=0.5" A.wav </dev/null
$FF -i voice.wav -i band.wav -filter_complex "[1]equalizer=f=2830:t=o:w=1:g=-12,equalizer=f=2830:t=o:w=1.4:g=-6[m];[0][m]amix=inputs=2:normalize=0,volume=0.5" B.wav </dev/null
$FF -i voice.wav -i band.wav -filter_complex "[1]volume=0.316[m];[0][m]amix=inputs=2:normalize=0,volume=0.5" C.wav </dev/null
# s6: A → 쉼 0.3초 → B (timeScenes가 장면마다 시험음을 하나만 받는다)
$FF -i A.wav -f lavfi -t 0.3 -i "anullsrc=r=${R}:cl=mono" -i B.wav -filter_complex "[0][1][2]concat=n=3:v=0:a=1" A-then-B.wav </dev/null
echo done
