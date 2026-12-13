#!/bin/bash
# 11 Blender 장면 실행기(08-v2 render.sh와 같은 틀). 다른 편집자의 Remotion 렌더·정지 화면, 다른 Blender 렌더와 겹치지 않게 기다린 뒤 부른다
# (기다리는 줄을 명령과 같은 셸 줄에 쓰면 자기 자신을 찾아 끝없이 기다린다. 그래서 이 파일 안에 둔다).
# 쓰는 법(저장소 루트에서): bash video/episodes/11-masking-turn-down/tools/render.sh <scene.py 인자...>
set -euo pipefail
B=/Applications/Blender.app/Contents/MacOS/Blender
HERE="$(cd "$(dirname "$0")" && pwd)"
while pgrep -f "remotion (render|still)" >/dev/null || pgrep -f "Blender.app/Contents/MacOS/Blender -b" >/dev/null; do sleep 5; done
exec "$B" -b --factory-startup -P "$HERE/scene.py" -- "$@"
