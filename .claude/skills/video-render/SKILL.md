---
name: video-render
description: 릴스를 렌더하고 마무리하고 자체 검수하는 법. 1440p 렌더(scale·비트레이트), finish.sh(배경음악 덕킹, -14 LUFS), phone-overlay.py로 휴대폰 UI 겹쳐 보기, 컨택트 시트, 자체 검수 항목, 「고쳐 달라」 뒤 전·후 비교 이미지, 파일 둘 곳과 용량(Git에 넣는 것, out/ 정리, 게시한 편 폴더). 「새 편 만들기」 7~8단계다. "렌더해 줘", "다시 렌더", "컨택트 시트", "음량 맞춰", "전후 비교", "out 폴더 정리", "파일 어디 둬"에 쓴다.
---

# 릴스 렌더와 자체 검수

「새 편 만들기」 7~8단계와 파일 규칙이다(2026-12-14: `video/CLAUDE.md`의 7~8단계와 「파일과 용량」을 이 스킬로 옮겼다). 9단계 커버는 스킬 `video-thumbnail`. 자체 검수 뒤 나레이션·사실·기획 의도는 검수자 `video-reviewer`가 따로 본다(아래 「검수자에게 넘기기」).

## 7단계: 렌더와 마무리

7. 렌더하고 마무리한다(저장소 루트에서):
   ```bash
   (cd video/remotion && npm run render -- <편> ../out/<편>.raw.mp4)
   video/tools/finish.sh video/out/<편>.raw.mp4
   ```
   1440×2560, 16 Mbps 지정으로 크게 그려 올린다. 1080p 기본 품질(약 1.5 Mbps)은 인스타그램이 다시 압축하면 휴대폰에서도 흐려진다(2026-12-11 01편). `npm run render`가 `--scale=1.3333333333333333`으로 1080×1920 화면을 4/3배로 그리고, 비트레이트와 색 공간 표기(bt709)는 `remotion.config.ts`에 있다. `--scale`을 `1.3333333`처럼 짧게 적으면 높이가 정수가 안 돼 렌더가 멈춘다. 01-v2(57초)가 36초에 렌더되고 약 30MB가 나온다(그림이 단순해 실제 비트레이트는 4 Mbps쯤이다). Remotion으로 만든 영상을 인스타그램에 올린 뒤의 화질은 아직 확인하지 못했다(02편 게시 때 01-v2와 견줘 본다)
   - 배경음악은 둘째 인자로 준다: `video/tools/finish.sh video/out/<편>.raw.mp4 video/shared/audio/music/bed.mp3`(스킬 `video-narration` 「소리」)
   - 렌더 뒤 `/opt/homebrew/opt/python@3.14/bin/python3.14 video/tools/phone-overlay.py <mp4> <초,초,...> <png>`로 휴대폰 인스타 UI 자리를 겹쳐 본다

## 8단계: 자체 검수

8. 컨택트 시트(`out/<편>.sheet.png`)를 보고, 장면이 넘어가는 순간이 비거나 깜빡이는지 확인한다. 그다음 검수자가 보고(아래 「검수자에게 넘기기」), 사용자가 영상을 직접 보고 듣고 검수한다

편집자가 컨택트 시트·정지 화면·`phone-overlay.py` 이미지로 보는 것(화면 규칙 검사는 편집자 몫이다, 2026-12-14 사용자 결정):

- 장면 전환 순간 빈 화면·깜빡임
- 2~3초마다 화면이 바뀌는지
- 스킬 `video-screen-rules`의 영역 표·글자 크기·색·그림자·한 화면에 움직이는 것의 수
- 자막이 나레이션 요지와 맞는지
- `ffprobe`로 길이와 오디오 스트림

## 검수자에게 넘기기

(2026-12-14 사용자 결정: 렌더 뒤 편집자가 아니라 따로 둔 검수자가 본다)

1. 편집자가 자체 검수를 끝내고 마지막 답을 돌려준다. 상황판은 `editing` 그대로 둔다
2. 메인 세션이 `video-reviewer`를 편 id로 부른다. 검수자는 나레이션·자막 한국어, 사실·수치(근거 레슨), 기획 의도(바꾼 배치, 첫 1~3초 후킹)를 보고 걸린 것을 시각·근거와 함께 돌려준다
3. 걸린 것이 있으면 메인 세션이 편집자에게 넘기고 편집자가 고친다. 고친 뒤 다시 렌더했으면 아래 전·후 비교를 만든다
4. 걸린 것을 다 고쳤으면 편집자가 상황판을 `rendered`로 고친다. 걸린 것이 없으면 메인 세션이 편집자를 다시 부르지 않고 `rendered`로 고친다

## 고쳐 달라 뒤 전·후 비교

- **「고쳐 달라」로 다시 렌더하면 고친 곳마다 전·후 정지 화면을 나란히 붙인 이미지와 그 시각을 만들어 마지막 답에 준다**(2026-12-14 사용자 결정. 메인 세션이 웹 상황판에 올린다)
- 파일 이름은 `video/out/<편>.fix-<n>.png`(`n`은 1부터, 고친 곳 하나에 하나)다. 고치기 전 영상(`out/<편>.mp4`)을 지우기 전에 그 시각의 프레임을 뽑아 둔다:

  ```bash
  ffmpeg -y -ss <초> -i video/out/<편>.mp4 -frames:v 1 <스크래치>/before-<n>.png
  # 다시 렌더한 뒤
  ffmpeg -y -ss <초> -i video/out/<편>.mp4 -frames:v 1 <스크래치>/after-<n>.png
  ffmpeg -y -i <스크래치>/before-<n>.png -i <스크래치>/after-<n>.png -filter_complex hstack video/out/<편>.fix-<n>.png
  ```

- 장면 길이가 바뀌어 시각이 밀렸으면 전·후 시각을 따로 적는다

## 파일과 용량

2026-12-12에 정리한 규칙이다. 사이트(`src/`·`public/` → `dist/` → S3)와 영상(`video/`)은 같은 저장소에 있지만 서로 섞이지 않는다. 사이트 빌드·배포는 `dist/`만 올리고, `tsconfig.json`은 `video/`를 검사에서 뺀다.

| 무엇 | Git | 크기(한 편) | 까닭 |
|---|---|---|---|
| 기획서·스토리보드(`script.md`, `storyboard.html`)와 화면 코드(`remotion/src/episodes/<편>/`) | 넣는다 | 100KB 안팎 | 영상을 다시 만드는 정본 |
| 나레이션 `assets/voice/` | 넣는다 | 약 1MB | 다시 만들면 크레딧이 들고 같은 소리가 안 나온다 |
| 시험음 `assets/tone/`(옛 편은 효과음 복사본 `assets/sfx/`도) | 넣는다 | 0.5MB 안팎 | 렌더에 필요하다 |
| 공용 소리 `shared/audio/` | 넣는다(한 벌) | 배경음악 1.4MB | 편마다 복사하지 않는다. 배경음악은 렌더 뒤에 넣으므로 편 폴더에 둘 필요가 없다 |
| 쓰지 않는 파일 `assets/_unused/` | 넣지 않는다 | | 버린 녹음·음악. 지울지 망설여지면 여기로 옮긴다 |
| `out/`, `remotion/node_modules/`, `.hyperframes/` | 넣지 않는다 | `out/` 약 60MB, `node_modules/` 약 1GB(한 벌) | 정본으로 다시 만들 수 있다 |

- 한 편이 Git에 남기는 것은 2MB 안팎이다. 100편이어도 저장소가 200MB를 넘지 않으므로 Git LFS는 쓰지 않는다. 한 파일이 5MB를 넘으면(긴 음악, 영상 소스) 넣기 전에 사용자에게 묻는다
- `out/`은 한 편에 약 60MB(렌더 원본 약 30MB + 올릴 파일 약 30MB, 2026-12-12 Remotion으로 옮긴 01-v2 기준. HyperFrames 렌더 원본은 38MB였다)다. `finish.sh`는 배경음악을 섞은 중간 파일(`.music.mov`)을 지운다. 게시한 편(`posted`)은 `<편>.mp4`, `<편>.cover.png`, `<편>.cover.grid.png`(웹 상황판 목록 썸네일)만 남기고 나머지(`raw.mp4`·`bed.wav`·`sheet*.png`·`storyboard.png`·`compare*.png`·`caption.txt`)는 지운다(2026-12-14 사용자 결정). S3(`studio/reels/`)도 같다: `board.mjs push`는 게시한 편의 기획서·스토리보드·캡션을 올리지 않고, 이미 올라간 것은 메인 세션이 `aws s3 rm …/studio/reels/<경로> --profile claude-admin`으로 지운다(기획서·스토리보드·캡션 원문은 Git에 있다). 올릴 영상 파일 이름은 늘 `<편>.mp4`로 둔다(다른 이름이면 push가 찾지 못한다)
- **게시한 편의 폴더는 고치지 않는다.** 올린 영상은 바꿀 수 없으므로 폴더가 그 영상의 기록이다. 커버(`Cover.tsx`, 옛 편은 `cover.html`)만 고칠 수 있다. 화면 코드 `remotion/src/episodes/<편>/`도 편 폴더와 같이 다룬다(01-v2의 것은 게시한 영상을 Remotion으로 옮긴 본보기다. 원본 렌더와 장면별 SSIM 중앙값 0.988~0.997). 다시 만들 때는 `<번호>-<주제>-v2`처럼 새 폴더를 만든다. 게시한 편은 `episodes.json`에서 `status`가 `posted`인 편이다
- 같은 편 안에서 녹음을 다시 받으면 쓰는 것만 `assets/voice/`에 두고 버린 것은 `assets/_unused/`로 옮긴다(01-v2는 다시 받은 녹음이 `assets/voice/v3/`에 있다. 게시한 편이라 경로를 그대로 둔다)
- 편 폴더 이름은 `<두 자리 번호>-<kebab-case 주제>`다. 한글 파일명은 쓰지 않는다
- Remotion은 `video/remotion/node_modules/`에 설치한다(약 1GB: 패키지 250MB + 렌더용 브라우저 460MB + 번들 캐시 300MB 안팎. 캐시가 불면 `node_modules/.cache`를 지운다). 옛 편을 다시 렌더할 때만 쓰는 HyperFrames CLI는 npx 캐시(`~/.npm/_npx`)와 `~/.cache/hyperframes`(약 230MB)에 받아진다. 둘 다 저장소 용량과는 상관없다

## 기술 요령

편을 만들며 알게 된, 다음 편에도 쓸 렌더·ffmpeg·검수 도구 사용법을 편집자가 한 줄씩 더한다(2026-12-14 사용자 결정. 스킬 `video-edit-rules` 「기술 요령 올리기」). 형식: `- <요령 한 문장> (YYYY-MM-DD, NN편)`.
