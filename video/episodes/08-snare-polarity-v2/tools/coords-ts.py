#!/usr/bin/env python3
"""assets/3d/<구간>.json(Blender가 낸 화면 좌표)을 Remotion이 import하는 coords.ts 하나로 묶는다.
저장소 루트에서: python3 video/episodes/08-snare-polarity-v2/tools/coords-ts.py"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "assets", "3d")
DST = os.path.join(HERE, "..", "..", "..", "remotion", "src", "episodes", "08-snare-polarity-v2", "coords.ts")
SEGS = ["R0", "R1", "R2", "R3", "R6", "R7", "R8"]

out = {}
for seg in SEGS:
    with open(os.path.join(SRC, seg + ".json")) as fh:
        d = json.load(fh)
    out[seg] = [{"pts": {k: [round(v[0]), round(v[1])] for k, v in fr["pts"].items()},
                 "boxes": {k: [round(x) for x in v] for k, v in fr["boxes"].items()}} for fr in d["frames"]]
    assert len(out[seg]) == len({fr["f"] for fr in d["frames"]}), seg

with open(DST, "w") as fh:
    fh.write("// 만든 파일이다. 고치지 말고 video/episodes/08-snare-polarity-v2/tools/coords-ts.py를 다시 돌린다.\n")
    fh.write("// 3D 구간마다 프레임별 화면 좌표(1080×1920): 점 [x, y], 사각형 [x, y, w, h]\n")
    fh.write("export type Frame3D = {pts: Record<string, [number, number]>; boxes: Record<string, [number, number, number, number]>};\n")
    fh.write("export const C3D: Record<string, Frame3D[]> = " + json.dumps(out, separators=(",", ":")) + ";\n")
print("wrote", os.path.normpath(DST), os.path.getsize(DST), "bytes")
