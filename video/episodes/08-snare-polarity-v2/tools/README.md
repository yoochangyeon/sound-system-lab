# 08-v2 3D 프레임 다시 만들기

판 왼쪽의 스네어·두 마이크는 Blender 5.3.1(`/Applications/Blender.app`)로 그린 PNG다. 정본은 이 폴더의 스크립트와 좌표 JSON이고, PNG는 Git에 넣지 않는다(`.gitignore`의 `video/episodes/*/assets/3d/*/`).

| 파일 | 하는 일 |
|---|---|
| `scene.py` | `bpy`로 장면을 빚는다(스네어·스탠드·두 마이크·케이블·스틱·곡면 스튜디오, 외부 모델·텍스처·HDRI 없음). 일: `coords`(카메라 넷의 화면 좌표만, 몇 초), `test <구간> <프레임> [표본] [png]`(한 장), `seg <구간> [표본]`(구간 전부 + 좌표 JSON). 환경 변수 `CAMS_JSON`(카메라 값 덮어쓰기), `EXPOSURE`(기본 -0.4) |
| `render.sh` | 다른 렌더(Remotion, Blender)가 돌고 있으면 끝날 때까지 기다렸다가 `scene.py`를 `--factory-startup -b`로 돈다. 기다리는 줄이 이 파일 안에 있으므로 같은 셸 명령에 `pgrep` 무늬를 쓰지 않는다 |
| `render-all.sh` | 구간 일곱(R0 R1 R2 R3 R6 R7 R8)을 차례로 그린다 |
| `coords-ts.py` | `assets/3d/<구간>.json`을 Remotion이 import하는 `video/remotion/src/episodes/08-snare-polarity-v2/coords.ts`로 묶는다(Remotion `tsconfig`가 JSON import를 켜지 않아서) |

## 명령(저장소 루트에서)

```bash
bash video/episodes/08-snare-polarity-v2/tools/render-all.sh 64     # PNG 140장 + 좌표 JSON 일곱
python3 video/episodes/08-snare-polarity-v2/tools/coords-ts.py      # coords.ts 다시 쓰기
bash video/episodes/08-snare-polarity-v2/tools/render.sh test R7 17 16 /tmp/r7.png   # 시험 한 장(16표본 약 5초)
bash video/episodes/08-snare-polarity-v2/tools/render.sh coords     # 카메라 값 맞출 때(렌더 없음)
```

결과: `assets/3d/<구간>/f_0000.png`…(1360×1200 = 판의 4/3배, 장당 약 1.2MB, 합계 약 170MB), `assets/3d/<구간>.json`(프레임마다 화면 좌표 1080×1920: 마이크 망·몸통·커넥터 끝, 치는 자리, 가죽 양 끝, 스틱 끝, 발, 사각형 셋).

## 구간

| 구간 | 카메라 | 움직임 | 장 |
|---|---|---|---|
| R0 | V1 | 쉼 | 1 |
| R1 | V1 | 느린 한 타(0.5초 내려옴, 0.6초 돌아감, 가죽 12 mm) | 33 |
| R2 | V1 | 짧은 타(0.06초, 0.25초, 6 mm) | 10 |
| R3 | V1 → V3 | 카메라 1.0초(돌아올 때는 거꾸로 튼다) | 30 |
| R6 | V1 → V2 | 카메라 1.2초, 0.6초부터 앞쪽 반이 잘림 | 36 |
| R7 | V2 | 스틱이 0.6초에 가죽을 12 mm 누르고 멈춤 | 18 |
| R8 | V2 | 가죽이 튕겨 돌아오고 스틱이 올라감(0.4초) | 12 |

설정: Cycles Metal GPU, 64표본, 적응 0.02, OIDN, 씨앗 0 고정, AgX Medium High Contrast, 노출 -0.4, 움직임 흐림·피사계 심도 끔.
