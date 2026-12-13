# 11 그림 A 3D 프레임 다시 만들기(고침 5)

그림 A(무대: 보컬·마이크 스탠드·발밑 모니터, 기타·앰프·건반, 방송실 책상과 믹서)는 Blender 5.3.1(`/Applications/Blender.app`) Cycles로 그린 PNG다. 정본은 이 폴더의 스크립트와 좌표 JSON이고, PNG는 Git에 넣지 않는다(`.gitignore`의 `video/episodes/*/assets/3d/*/`). 고침 4의 three.js판(`Stage3D.tsx`)은 Git 이력에 있다. 장면의 좌표·카메라·사람 몸 짜임은 그 파일을 그대로 옮겼다.

| 파일 | 하는 일 |
|---|---|
| `scene.py` | `bpy`로 장면을 빚는다(외부 모델·텍스처·HDRI 없음, 상표 없음). 일: `coords`(화면 좌표만, 몇 초), `test <구간> <장> [표본] [png]`(한 장), `seg <구간> [표본]`(구간 전부 + 좌표 JSON). 환경 변수 `EXPOSURE`(기본 -1.3), `LIGHT_JSON`(빛 세기 덮어쓰기: key·fill·rim·booth·world) |
| `render.sh` | 다른 렌더(Remotion, Blender)가 돌고 있으면 기다렸다가 `scene.py`를 돈다. 기다리는 줄이 이 파일 안에 있으므로 같은 셸 명령(히어닥 포함)에 `pgrep` 무늬 글자를 쓰지 않는다 |
| `render-all.sh` | 구간 셋(Z B S1)을 차례로 그린다 |
| `coords-ts.py` | `assets/3d/<구간>.json`을 `video/remotion/src/episodes/11-masking-turn-down/coords.ts`로 묶는다 |
| `gen.py` | 스토리보드 생성기(기획자 것, 3D와 상관없다) |

## 명령(저장소 루트에서)

```bash
bash video/episodes/11-masking-turn-down/tools/render-all.sh 64     # PNG 112장 + 좌표 JSON 셋
python3 video/episodes/11-masking-turn-down/tools/coords-ts.py      # coords.ts 다시 쓰기
bash video/episodes/11-masking-turn-down/tools/render.sh test S1 40 16 /tmp/s1.png   # 시험 한 장(16표본 약 5초)
bash video/episodes/11-masking-turn-down/tools/render.sh coords     # 카메라 값 맞출 때(렌더 없음)
```

## 구간

| 구간 | 크기 | 카메라 | 무엇 | 장 |
|---|---|---|---|---|
| S1 | 1360×1200 | 무대 앞 → 방송실(2.85초부터 1초) | 영상 프레임 9~116(0.3~3.87초): 손을 들어 위를 가리킴, 말하며 까딱임·입·깜빡임, 손 내림, 카메라가 물러남. 마지막 장이 방송실 쉼이다 | 108 |
| B | 1360×1200 | 방송실 | s8 말하는 동안의 입 벌림 셋(0.2·0.45·0.7). `Episode.tsx`가 고침 4의 입 값 식에서 가까운 장을 고른다 | 3 |
| Z | 2720×2400 | 방송실 | 쉼을 2배 크기로 한 장. A → B·D 확대와 돌아오기 동안 2D와 같은 CSS 변환으로 키운다(A가 보이는 동안 배율이 2를 넘지 않아 흐려지지 않는다) | 1 |

설정: Cycles Metal GPU, 64표본, 적응 0.02, OIDN, 씨앗 0 고정, 반사 6번, AgX Medium High Contrast, 노출 -1.3, 움직임 흐림·피사계 심도 끔. 좌표는 three.js와 같고(미터, x 오른쪽, y 위, z 객석 쪽) Blender에 넣을 때 (x, −z, y)로 바꾼다. 카메라는 세로 화각을 three.js `PerspectiveCamera`의 `fov`와 같게(센서 세로 36 mm, 렌즈 = 18 ÷ tan(fov/2)) 두어 화면 좌표가 고침 4와 소수 첫째 자리까지 같다.
