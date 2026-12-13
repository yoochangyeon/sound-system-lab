#!/bin/bash
# 3D 구간 전부(S1 108장, B 3장, Z 1장)를 차례로 렌더한다. 저장소 루트에서: bash video/episodes/11-masking-turn-down/tools/render-all.sh [표본]
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
S="${1:-64}"
T0=$(date +%s)
for seg in Z B S1; do
  bash "$HERE/render.sh" seg "$seg" "$S" 2>&1 | grep -E "FRAME|SEG-SECONDS|Error|Traceback" || true
done
echo "ALL-SECONDS $(( $(date +%s) - T0 ))"
