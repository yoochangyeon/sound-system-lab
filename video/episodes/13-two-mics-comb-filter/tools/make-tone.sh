#!/bin/bash
# 13편 시험음(기획 단계 초안, 2026-12-13 video-planner). 진짜 목소리가 아니라 목소리를 본뜬 소리다.
#  본뜬 목소리: 140 Hz 톱니파(작은 떨림) → 모음 꼴 봉우리 700·1,200 Hz, 4 kHz 위는 줄임
#  one-two-one.wav (s1, 3.8초): 마이크 하나 1.1초 → 쉼 0.25 → 둘 같이 1.1초(같은 소리 + 1 ms 늦은 같은 소리) → 쉼 0.25 → 다시 하나 1.1초
#  sweep.wav (s6, 2.0초): 둘 같이, 늦음이 0.3 → 1.5 → 0.3 ms로 한 번 오간다(고개를 돌릴 때). τ(t) = 0.3 + 1.2·(1 − cos(2π·t/2))/2 ms
# 둘 같이는 0.5배로 섞어 낮은 소리 크기를 하나일 때와 같게 맞춘다(사이트 PolarityWidget이 곡선에서 6.02 dB를 빼는 것과 같다).
# 그래서 "커져서"가 아니라 "비어서" 다르게 들린다. 화면 곡선은 combResponseDb(f, τ, false) − 6.02로 그리면 이 소리와 맞는다.
# 돌리기: bash make-tone.sh <출력 폴더>   (기본: 편 폴더 assets/tone/. zsh에서 필터를 직접 치지 않는다, video/CLAUDE.md 「04편에서 배운 것」)
set -euo pipefail
OUT="${1:-$(cd "$(dirname "$0")/.." && pwd)/assets/tone}"
mkdir -p "$OUT"; cd "$OUT"
FF="timeout 60 ffmpeg -hide_banner -loglevel error -y"
R=48000
SAW='2*(ld(0)-floor(0.5+ld(0)))'
P='140*T+0.15*sin(2*PI*5*T)'
SHAPE="equalizer=f=700:t=q:w=1.5:g=8,equalizer=f=1200:t=q:w=1.5:g=6,lowpass=f=4000"
# 하나(1.1초)
$FF -f lavfi -i "aevalsrc='st(0,${P//T/t});0.5*${SAW}*(1+0.15*sin(2*PI*3*t))':s=${R}:d=1.1" \
  -af "${SHAPE},afade=t=in:d=0.04,afade=t=out:st=1.04:d=0.06" one.wav </dev/null
# 둘 같이(1.1초): 같은 소리 + 48샘플(1 ms) 늦은 소리, 0.5배
$FF -i one.wav -filter_complex "[0]asplit[a][b];[b]adelay=48S:all=1[c];[a][c]amix=inputs=2:normalize=0,volume=0.5,atrim=0:1.1" two.wav </dev/null
$FF -i one.wav -f lavfi -t 0.25 -i "anullsrc=r=${R}:cl=mono" -i two.wav -f lavfi -t 0.25 -i "anullsrc=r=${R}:cl=mono" -i one.wav \
  -filter_complex "[0][1][2][3][4]concat=n=5:v=0:a=1" one-two-one.wav </dev/null
# 고개를 돌릴 때(2.0초): 지금 소리 + τ(t) 늦은 소리, 0.5배씩
U='(t-(0.0003+0.0012*(1-cos(2*PI*t/2))/2))'
$FF -f lavfi -i "aevalsrc='st(0,${P//T/t});st(1,${SAW});st(0,${P//T/$U});0.5*(ld(1)+${SAW})*0.5*(1+0.15*sin(2*PI*3*t))':s=${R}:d=2.0" \
  -af "${SHAPE},afade=t=in:d=0.04,afade=t=out:st=1.94:d=0.06" sweep.wav </dev/null
# 메인·서브(s7, 2.45초, 2026-12-13 고침): 둘 같이(같은 크기) 1.1초 → 쉼 0.25 → 메인·서브(서브 0.5배 = −6 dB) 1.1초.
#  섞는 배율은 둘 같이와 같은 0.5라서 화면 곡선 combResponseDb(f, 1, false, g) − 6.02와 맞는다(g = 1 → 0.5)
$FF -i one.wav -filter_complex "[0]asplit[a][b];[b]adelay=48S:all=1,volume=0.5[c];[a][c]amix=inputs=2:normalize=0,volume=0.5,atrim=0:1.1" mainsub.wav </dev/null
$FF -i two.wav -f lavfi -t 0.25 -i "anullsrc=r=${R}:cl=mono" -i mainsub.wav \
  -filter_complex "[0][1][2]concat=n=3:v=0:a=1" two-mainsub.wav </dev/null
rm -f one.wav two.wav mainsub.wav
