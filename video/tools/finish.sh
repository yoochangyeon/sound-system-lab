#!/usr/bin/env bash
# 렌더한 영상을 업로드용으로 마무리한다: 음량 -14 LUFS(트루피크 -1 dB) 2패스 맞춤, 검수용 컨택트 시트.
# 사용: video/tools/finish.sh video/out/<에피소드>.raw.mp4 [배경음악.mp3]
#   → video/out/<에피소드>.mp4, video/out/<에피소드>.sheet.png
# 배경음악을 주면 렌더 소리(나레이션·시험음·효과음)보다 MUSIC_DB(기본 16) dB 작게 맞추고,
# 렌더 소리가 날 때마다 자동으로 더 줄인다(사이드체인 덕킹). 영상 길이에 맞춰 자르고 끝을 1.5초 페이드한다.
set -euo pipefail
in="$1"
music="${2:-}"
out="${in%.raw.mp4}.mp4"
sheet="${in%.raw.mp4}.sheet.png"

if [[ -n "$music" ]]; then
  lufs() { ffmpeg -hide_banner -nostats -i "$1" -af ebur128 -f null - 2>&1 | awk '/Summary/{s=1} s&&/ I:/{print $2; exit}'; }
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$in")
  g=$(python3 -c "print(round(($(lufs "$in")) - ${MUSIC_DB:-16} - ($(lufs "$music")), 2))")
  mixed="${in%.raw.mp4}.music.mov"
  ffmpeg -hide_banner -loglevel error -y -i "$in" -i "$music" -filter_complex \
    "[0:a]asplit=2[vo][sc];[1:a]volume=${g}dB,atrim=0:${dur},afade=t=in:d=0.4,afade=t=out:st=$(python3 -c "print($dur-1.5)"):d=1.5[m];[m][sc]sidechaincompress=threshold=0.015:ratio=5:attack=30:release=450[md];[vo][md]amix=inputs=2:normalize=0:duration=first[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a pcm_s16le -f mov "$mixed"
  in="$mixed"
fi

read -r I TP LRA TH OFF < <(ffmpeg -hide_banner -i "$in" -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 \
  | sed -n '/{/,/}/p' \
  | python3 -c "import json,sys;d=json.load(sys.stdin);print(d['input_i'],d['input_tp'],d['input_lra'],d['input_thresh'],d['target_offset'])")

ffmpeg -hide_banner -loglevel error -y -i "$in" -c:v copy \
  -af "loudnorm=I=-14:TP=-1:LRA=11:measured_I=$I:measured_TP=$TP:measured_LRA=$LRA:measured_thresh=$TH:offset=$OFF:linear=true,aresample=48000" \
  -c:a aac -b:a 192k -movflags +faststart "$out"

# 1초에 한 장, 9열
ffmpeg -hide_banner -loglevel error -y -i "$out" -vf "fps=1,scale=180:-1,tile=9x6" -frames:v 1 "$sheet"

# 배경음악을 섞은 중간 파일(.music.mov, 약 50MB)은 다시 만들 수 있으므로 지운다
[[ -n "$music" ]] && rm -f "$in"

echo "입력 음량 ${I} LUFS → 결과:"
ffmpeg -hide_banner -i "$out" -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary | grep -E "I:|Peak:"
echo "$out"
echo "$sheet"
