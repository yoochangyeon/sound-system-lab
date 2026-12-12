#!/usr/bin/env bash
# 유튜브 채널 그림을 찍는다: 프로필 사진(800×800)과 배너(2560×1440).
# 사용: video/tools/channel-art.sh  → video/out/channel-avatar.png, video/out/channel-banner.png
# 로고 도형은 tools/make-brand.py의 glyph()와 같다. 도형을 고치면 같이 고친다.
# 배너의 글과 로고는 모든 기기에 보이는 가운데 1546×423(x 507~2053, y 508~931) 안에 둔다.
set -euo pipefail
root="$(cd "$(dirname "$0")/../.." && pwd)"
out="$root/video/out"
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
[[ -x "$chrome" ]] || { echo "Chrome이 없다: $chrome (CHROME=<경로>로 넘긴다)" >&2; exit 1; }
mkdir -p "$out"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

glyph='<rect x="20.5" y="11.5" width="23" height="19" rx="4.5" fill="none" stroke="#fff" stroke-width="7"/><rect x="10" y="39" width="44" height="7" rx="2" fill="#fff"/><rect x="21" y="42" width="7" height="16" rx="2" fill="#fff"/><rect x="36" y="42" width="7" height="16" rx="2" fill="#fff"/><circle cx="32" cy="21" r="3.8" fill="#14c476"/>'
font="font-family=\"Pretendard, 'Apple SD Gothic Neo', sans-serif\""
page() { printf '<!doctype html><meta charset="utf-8"><style>html,body{margin:0}svg{display:block}</style>%s' "$1"; }

# 프로필 사진은 동그랗게 잘리므로 로고를 가운데 60%에 둔다
page "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='800' viewBox='0 0 64 64'><rect width='64' height='64' fill='#15171a'/><g transform='translate(32 32) scale(.6) translate(-32 -33)'>$glyph</g></svg>" > "$tmp/avatar.html"

page "<svg xmlns='http://www.w3.org/2000/svg' width='2560' height='1440' viewBox='0 0 2560 1440'><rect width='2560' height='1440' fill='#f9f9f9'/>
<g transform='translate(540 600) scale(3.75)'><rect width='64' height='64' rx='15' fill='#15171a'/><g transform='translate(32 32) scale(.78) translate(-32 -33)'>$glyph</g></g>
<text x='836' y='700' $font font-size='124' font-weight='800' letter-spacing='-3' fill='#15171a'>뮤트 좀 풀어주세요</text>
<text x='842' y='790' $font font-size='52' font-weight='600' fill='#555b64'>교회 방송실 음향, 1분 영상으로 기초부터</text>
<circle cx='854' cy='858' r='11' fill='#14c476'/>
<text x='882' y='872' $font font-size='40' font-weight='700' fill='#15171a'>무료 6주 과정 sound.changyeon.dev</text></svg>" > "$tmp/banner.html"

shot() { # 이름 너비 높이
  "$chrome" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size="$2,$3" \
    --virtual-time-budget=3000 --screenshot="$tmp/$1.png" "file://$tmp/$1.html" >/dev/null 2>&1 || true
  size="$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$tmp/$1.png")"
  [[ "$size" == "$2x$3" ]] || { echo "크기가 $2x$3이 아니다: $size" >&2; exit 1; }
  mv "$tmp/$1.png" "$out/channel-$1.png"
  echo "$out/channel-$1.png"
}
shot avatar 800 800
shot banner 2560 1440
