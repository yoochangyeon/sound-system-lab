#!/usr/bin/env bash
# 11편 문제 소리 둘을 ffmpeg로 만든다(2026-12-14 벤치마킹 시험 적용: 문제를 보일 때 1초 안쪽 소리. 외부 음원 없음, 크레딧 0).
#   mask.wav: 2~4 kHz 둘레 띠 잡음 0.55초(「묻혀요」·마스킹이 일어나는 순간). 목소리 대역을 덮는 소리라 짧고 작게
#   buzz.wav: 낮은 「부부」 두 번(틀린 법: 목소리를 올리면 하울링). 삐 소리(약 3.5 kHz)는 하울링처럼 들려 쓰지 않는다
# 음량은 공용 효과음처럼 나레이션(약 −18 LUFS) 기준으로 미리 맞춘다(mask −26, buzz −24 LUFS. 처음 −32·−30은 나레이션 밑에 묻혀 2~4 kHz 에너지가 0.2 dB만 늘었다). 장면에서는 volume을 주지 않는다.
# 사용: bash video/episodes/11-masking-turn-down/tools/make-sfx.sh video/episodes/11-masking-turn-down/assets/sfx
set -euo pipefail
out="$1"
mkdir -p "$out"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

timeout 20 ffmpeg -hide_banner -loglevel error -y -f lavfi -i 'anoisesrc=color=pink:seed=11:d=0.55:r=48000' \
  -af 'highpass=f=1600,highpass=f=1600,lowpass=f=5000,lowpass=f=5000,afade=t=in:d=0.05,afade=t=out:st=0.2:d=0.35' \
  -ac 1 "$tmp/mask.wav" </dev/null

timeout 20 ffmpeg -hide_banner -loglevel error -y -f lavfi \
  -i 'aevalsrc=0.5*(sgn(sin(2*PI*150*t))+sgn(sin(2*PI*157*t)))*(lt(mod(t\,0.22)\,0.15)):s=48000:d=0.42' \
  -af 'lowpass=f=2200,lowpass=f=2200,afade=t=in:d=0.01,afade=t=out:st=0.32:d=0.1' \
  -ac 1 "$tmp/buzz.wav" </dev/null

lufs() { ffmpeg -hide_banner -nostats -i "$1" -af ebur128 -f null - 2>&1 | awk '/Summary/{s=1} s&&/ I:/{print $2; exit}'; }
for p in "mask -26" "buzz -24"; do
  n="${p% *}"; target="${p#* }"
  g=$(python3 -c "print(round(${target} - ($(lufs "$tmp/$n.wav")), 2))")
  timeout 20 ffmpeg -hide_banner -loglevel error -y -i "$tmp/$n.wav" -af "volume=${g}dB" -c:a pcm_s16le "$out/$n.wav" </dev/null
  echo "$n: $(lufs "$out/$n.wav") LUFS (목표 $target)"
done
