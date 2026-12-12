#!/bin/bash
# 12편 시험음: 반주를 본뜬 화음 1.2초(0 dB) → 같은 화음 1.2초(−8 dB, 진폭 0.398)
set -euo pipefail
cd "$(dirname "$0")"
FF="timeout 60 ffmpeg -hide_banner -loglevel error -y"
R=48000; D=2.4
EXPR='0.09*(sin(2*PI*262*t)+0.5*sin(2*PI*524*t)+0.8*sin(2*PI*330*t)+0.4*sin(2*PI*660*t)+0.8*sin(2*PI*392*t)+0.4*sin(2*PI*784*t)+0.5*sin(2*PI*131*t))*(1-0.602*min(1,max(0,(t-1.2)/0.04)))*min(1,t/0.05)*min(1,(2.4-t)/0.08)'
$FF -f lavfi -i "aevalsrc='${EXPR}':s=${R}:d=${D}" chord-0-then-8.wav </dev/null
$FF -i chord-0-then-8.wav -af "atrim=0.1:1.1,volumedetect" -f null - </dev/null 2>&1 | grep mean_volume || true
