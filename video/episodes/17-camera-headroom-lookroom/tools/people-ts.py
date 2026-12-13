# people.py가 그린 사람 그림의 좌표(assets/3d/<벌>/info.json)를 Remotion 코드가 읽는 people.ts로 옮긴다.
#   python3 video/episodes/17-camera-headroom-lookroom/tools/people-ts.py
# 그림(PNG)은 Git에 넣지 않고 people.py로 다시 만든다. 좌표는 이 파일이 만든 people.ts에 남는다.
import json, pathlib

EP = pathlib.Path(__file__).resolve().parents[1]
OUT = EP.parents[1] / 'remotion/src/episodes/17-camera-headroom-lookroom/people.ts'
sets = {}
for f in sorted((EP / 'assets/3d').glob('*/info.json')):
    d = json.loads(f.read_text())
    sets[f.parent.name] = dict(size=d['size'], frames={k: {kk: v[kk] for kk in ('eye', 'crown', 'chin', 'ground')} for k, v in d['frames'].items()})
OUT.write_text('// tools/people-ts.py가 만든다(직접 고치지 않는다). 사람 그림 벌마다 그림 크기와 프레임별 눈·정수리·턱·발 자리(px)\n'
               'export type Pt = [number, number];\n'
               'export type PFrame = {eye: Pt; crown: Pt; chin: Pt; ground: Pt};\n'
               'export const SETS: Record<string, {size: Pt; frames: Record<string, PFrame>}> = '
               + json.dumps(sets, separators=(',', ':')) + ';\n')
print(OUT, list(sets))
