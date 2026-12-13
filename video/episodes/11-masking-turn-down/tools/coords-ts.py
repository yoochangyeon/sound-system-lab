#!/usr/bin/env python3
"""assets/3d/<구간>.json(Blender가 낸 화면 좌표)을 Remotion이 import하는 coords.ts 하나로 묶는다(08-v2와 같은 틀).
저장소 루트에서: python3 video/episodes/11-masking-turn-down/tools/coords-ts.py"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "assets", "3d")
DST = os.path.join(HERE, "..", "..", "..", "remotion", "src", "episodes", "11-masking-turn-down", "coords.ts")
SEGS = ["S1", "B", "Z"]

out = {}
for seg in SEGS:
    with open(os.path.join(SRC, seg + ".json")) as fh:
        d = json.load(fh)
    out[seg] = [{"pts": {k: [round(v[0], 1), round(v[1], 1)] for k, v in fr["pts"].items()},
                 "boxes": {k: [round(x, 1) for x in v] for k, v in fr["boxes"].items()}} for fr in d["frames"]]
    assert len(out[seg]) == len({fr["f"] for fr in d["frames"]}), seg

with open(DST, "w") as fh:
    fh.write("// 만든 파일이다. 고치지 말고 video/episodes/11-masking-turn-down/tools/coords-ts.py를 다시 돌린다.\n")
    fh.write("// 3D 구간마다 프레임별 화면 좌표(1080×1920): 점 [x, y](입·귀·발밑 모니터·목소리 페이더), 사각형 [x, y, w, h](믹서·기타와 건반)\n")
    fh.write("export type Frame3D = {pts: Record<'mouth' | 'ear' | 'wedge' | 'fader', [number, number]>; boxes: Record<'mix' | 'band', [number, number, number, number]>};\n")
    fh.write("export const C3D: Record<'S1' | 'B' | 'Z', Frame3D[]> = " + json.dumps(out, separators=(",", ":")) + ";\n")
print("wrote", os.path.normpath(DST), os.path.getsize(DST), "bytes")
