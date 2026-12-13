#!/bin/bash
# 3D 구간 전부를 차례로 렌더한다. 저장소 루트에서: bash video/episodes/08-snare-polarity-v2/tools/render-all.sh [표본]
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
S="${1:-64}"
T0=$(date +%s)
for seg in R0 R1 R2 R3 R6 R7 R8; do
  bash "$HERE/render.sh" seg "$seg" "$S" 2>&1 | grep -E "FRAME|SEG-SECONDS|Error|Traceback" || true
done
echo "ALL-SECONDS $(( $(date +%s) - T0 ))"
