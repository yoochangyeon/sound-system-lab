# Blender 시험 (2026-12-13)

「제품 사진 같은 질감의 3D」(스킬 `video-screen-rules`의 `special.md` 「3D」)를 Blender로 낼 수 있는지와 시간을 잰 방법 시험이다. 편 제작에 쓰지 않았다. 결과는 `video/out/blender-test/`(Git 밖)에 나온다(2026-12-16에 지웠다. `mic-scene.py`로 다시 만든다).

## 설치

```bash
brew install --cask blender   # 공식 cask. Blender 5.3.1, /Applications/Blender.app 953MB
```

공증된 앱(Developer ID: Stichting Blender Foundation)이라 `-b`(화면 없이) 실행에서 확인 창 없이 돌았다. sudo도 묻지 않았다.

## 실행

저장소 루트에서:

```bash
B=/Applications/Blender.app/Contents/MacOS/Blender
$B -b --factory-startup -P video/tools/blender/mic-scene.py -- a cycles 256      # (가) 3/4 전체 → still-a.png
$B -b --factory-startup -P video/tools/blender/mic-scene.py -- b cycles 256      # (나) 그릴 접사 → still-b.png
$B -b --factory-startup -P video/tools/blender/mic-scene.py -- a eevee 64        # Eevee로 → still-a-eevee.png
$B -b --factory-startup -P video/tools/blender/mic-scene.py -- move cycles 64 45 # (가)→(나) 1.5초 → move/f_0001.png…
$B -b --factory-startup -P video/tools/blender/mic-scene.py -- coords            # 렌더 없이 grille-screen.json만(2초)
ffmpeg -framerate 30 -i video/out/blender-test/move/f_%04d.png -c:v libx264 -pix_fmt yuv420p -crf 16 video/out/blender-test/move.mp4
python3 video/tools/blender/estimate.py                                          # 65초 한 편 어림
```

`--factory-startup`으로 사용자 설정·애드온 없이 돈다. 외부 파일(모델·텍스처·HDRI)을 읽지 않고 모두 코드로 빚는다. 끝에 `--save`를 붙이면 `mic-scene.blend`도 남긴다.

## 잰 값 (Apple M4, GPU 10코어, 1080×1920)

| 무엇 | 설정 | 렌더 시간 |
|---|---|---|
| Cycles 첫 실행 | Metal 커널 컴파일 포함 | 3분 3초(한 번만. 다음부터 캐시) |
| Cycles (가) 전체 | 256표본, 적응 표본 0.02, OIDN 노이즈 제거 | 9.2~9.8초(블렌더 시작 포함 11초) |
| Cycles (나) 접사 | 같음 + 피사계 심도 f/8 | 12.4~15.6초 |
| Eevee (가) | 64표본, 레이 트레이싱 켬 | 16.8초(셰이더 컴파일 포함) |
| Eevee (나) | 같음 | 7.2초 |
| Cycles 이동 45프레임 | 64표본, persistent data | 322초·332초(두 번) = 장당 7.2~7.4초 |

- Cycles는 `CYCLES-DEVICES` 줄에서 Metal GPU만 켜졌고(CPU 꺼짐), 렌더 동안 CPU 사용이 3~12%였다
- Eevee는 크롬 관과 그릴이 어둡게 나왔다(주변을 비추지 못한다). 질감은 Cycles가 맞다
- 65초(1,950프레임)를 이 설정으로 다 그리면 1080p 64표본 약 3.9시간, 1440×2560(Remotion 렌더 크기)이면 약 6.9시간(화소 비례 어림)이다. 카메라가 멈춘 구간은 한 장만 그려 늘이면 된다

## 화면 좌표 (딱지 붙이기)

`move`·`coords`가 `bpy_extras.object_utils.world_to_camera_view`로 그릴 중심의 프레임별 화면 좌표(1080×1920 픽셀, 위가 0)를 `grille-screen.json`에 낸다. 1프레임 (577, 266), 45프레임 (673, 724)로 정지 화면의 그릴 자리와 맞는다.
