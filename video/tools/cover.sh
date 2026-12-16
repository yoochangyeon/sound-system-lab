#!/usr/bin/env bash
# 편의 커버(썸네일)를 찍는다: video/remotion/src/episodes/<편>/Cover.tsx → 1080×1920 PNG.
# Cover.tsx가 없는 옛 편은 video/episodes/<편>/cover.html을 설치된 Chrome으로 찍는다.
# 사용: video/tools/cover.sh <편 id> [출력.png]
#   → video/out/<편>/<편>.cover.png       게시할 때 커버로 올리는 이미지
#   → video/out/<편>/<편>.cover.grid.png  프로필 격자에 보이는 가운데 3:4(y 240~1680)만 잘라 휴대폰 크기쯤(360×480)으로 줄인 확인용
# (옛 편만) Chrome을 다른 곳에서 쓰려면 CHROME=<실행 파일 경로>. 규칙은 스킬 video-thumbnail(.claude/skills/video-thumbnail/SKILL.md).
set -euo pipefail
ep="${1:?사용: video/tools/cover.sh <편 id> [출력.png]}"
root="$(cd "$(dirname "$0")/../.." && pwd)"
src="$root/video/episodes/$ep/cover.html"
tsx="$root/video/remotion/src/episodes/$ep/Cover.tsx"
out="${2:-$root/video/out/$ep/$ep.cover.png}"
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"

[[ -f "$tsx" || -f "$src" ]] || { echo "커버 원본이 없다: $tsx 또는 $src" >&2; exit 1; }
mkdir -p "$(dirname "$out")"
out="$(cd "$(dirname "$out")" && pwd)/$(basename "$out")"
grid="${out%.png}.grid.png"
tmp="${out%.png}.tmp.png" # 다 찍고 크기를 확인한 뒤에 바꿔 놓는다. 실패해도 앞 커버가 남는다
rm -f "$tmp"

if [[ -f "$tsx" ]]; then
  (cd "$root/video/remotion" && npx remotion still "$ep-cover" "$tmp" >/dev/null) || true
else
  [[ -x "$chrome" ]] || { echo "Chrome이 없다: $chrome (CHROME=<경로>로 넘긴다)" >&2; exit 1; }
  "$chrome" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=1080,1920 \
    --virtual-time-budget=3000 --screenshot="$tmp" "file://$src" >/dev/null 2>&1 || true
fi
[[ -f "$tmp" ]] || { echo "찍지 못했다: $ep (앞 커버는 그대로 둔다)" >&2; exit 1; }

size="$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$tmp")"
[[ "$size" == "1080x1920" ]] || { rm -f "$tmp"; echo "크기가 1080x1920이 아니다: $size (앞 커버는 그대로 둔다)" >&2; exit 1; }
mv "$tmp" "$out"
ffmpeg -hide_banner -loglevel error -y -i "$out" -vf "crop=1080:1440:0:240,scale=360:480" "$grid"

echo "$out"
echo "$grid"
