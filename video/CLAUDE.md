# 릴스 영상 작업 규칙

인스타그램 릴스용 음향 이론 영상을 만드는 폴더다(주 1~2편). 사이트 레슨의 내용을 30~60초 세로 영상으로 옮긴다. 도구는 HyperFrames(HTML 장면 → MP4, Apache-2.0), 나레이션은 일레븐랩스. 조사 배경은 `docs/research/claude-code-js-video.md`.

## 폴더

| 경로 | 내용 |
|---|---|
| `episodes.json` | 편 목록: 게시한 편, 만드는 중인 편, 계획한 편(아래 「편 목록」) |
| `episodes/<번호>-<주제>/` | 한 편이 HyperFrames 프로젝트 하나다. `index.html`(장면), `cover.html`(커버), `script.md`(원고·근거·시간표), `timing.json`, `assets/voice/`(나레이션), `assets/tone/`(시험음), `assets/sfx/`(공용 효과음 복사본), `shared`(→ `../../shared` 링크) |
| `shared/` | 모든 편이 같이 쓰는 테마(`theme.css`), 모션 함수(`motion.js`), 폰트(Pretendard), 캐릭터 「뮤」 SVG(`character/`), 배경음악·효과음(`audio/`, 목록은 `audio/README.md`) |
| `tools/timing.py` | 나레이션 길이로 장면 시간표를 채운다 |
| `tools/finish.sh` | 렌더 뒤 마무리: 배경음악 섞기(덕킹), 음량 맞춤, 컨택트 시트 |
| `tools/phone-overlay.py` | 렌더 프레임에 휴대폰 인스타 UI 자리(머리줄·버튼 기둥·캡션)를 겹쳐 검수 이미지를 만든다 |
| `out/` | 렌더 결과(Git에 넣지 않는다): `<편>.raw.mp4`(렌더 원본), `<편>.mp4`(올릴 것), `<편>.sheet.png`(검수), `<편>.cover.png`(커버) |

## 파일과 용량

2026-12-12에 정리한 규칙이다. 사이트(`src/`·`public/` → `dist/` → S3)와 영상(`video/`)은 같은 저장소에 있지만 서로 섞이지 않는다. 사이트 빌드·배포는 `dist/`만 올리고, `tsconfig.json`은 `video/`를 검사에서 뺀다.

| 무엇 | Git | 크기(한 편) | 까닭 |
|---|---|---|---|
| 장면·원고·시간표·커버 원본(`index.html`, `script.md`, `timing.json`, `cover.html`, `package.json`, `hyperframes.json`, `meta.json`) | 넣는다 | 100KB 안팎 | 영상을 다시 만드는 정본 |
| 나레이션 `assets/voice/` | 넣는다 | 약 1MB | 다시 만들면 크레딧이 들고 같은 소리가 안 나온다 |
| 시험음 `assets/tone/`, 효과음 복사본 `assets/sfx/` | 넣는다 | 0.5MB 안팎 | 렌더에 필요하다 |
| 공용 소리 `shared/audio/` | 넣는다(한 벌) | 배경음악 1.4MB | 편마다 복사하지 않는다. 배경음악은 렌더 뒤에 넣으므로 편 폴더에 둘 필요가 없다 |
| 쓰지 않는 파일 `assets/_unused/` | 넣지 않는다 | | 버린 녹음·음악. 지울지 망설여지면 여기로 옮긴다 |
| `out/`, `.hyperframes/` | 넣지 않는다 | 약 130MB | 정본으로 다시 만들 수 있다 |

- 한 편이 Git에 남기는 것은 2MB 안팎이다. 100편이어도 저장소가 200MB를 넘지 않으므로 Git LFS는 쓰지 않는다. 한 파일이 5MB를 넘으면(긴 음악, 영상 소스) 넣기 전에 사용자에게 묻는다
- `out/`은 한 편에 약 130MB(렌더 원본 90MB + 올릴 파일 40~90MB)다. `finish.sh`는 배경음악을 섞은 중간 파일(`.music.mov`)을 지운다. 게시하고 사용자 검수가 끝나면 `<편>.raw.mp4`도 지운다(`rm video/out/<편>.raw.mp4`). 올린 파일 `<편>.mp4`와 커버는 남긴다
- **게시한 편의 폴더는 고치지 않는다.** 올린 영상은 바꿀 수 없으므로 폴더가 그 영상의 기록이다. 커버(`cover.html`)만 고칠 수 있다. 다시 만들 때는 `<번호>-<주제>-v2`처럼 새 폴더를 만든다. 게시한 편은 `episodes.json`에서 `status`가 `posted`인 편이다
- 같은 편 안에서 녹음을 다시 받으면 쓰는 것만 `assets/voice/`에 두고 버린 것은 `assets/_unused/`로 옮긴다(01-v2는 다시 받은 녹음이 `assets/voice/v3/`에 있다. 게시한 편이라 경로를 그대로 둔다)
- 편 폴더 이름은 `<두 자리 번호>-<kebab-case 주제>`다. 한글 파일명은 쓰지 않는다
- HyperFrames CLI(`npx hyperframes@0.10.34`)는 npx 캐시(`~/.npm/_npx`)와 `~/.cache/hyperframes`(약 230MB, 렌더용 브라우저)에 한 번 받아 둔다. 저장소 용량과는 상관없다

## 편 목록

`video/episodes.json`이 편 목록의 정본이다(2026-12-12 사용자 결정: 무엇을 올렸고, 무엇을 설명하고, 다음에 무엇을 만들지 한곳에 남긴다). 편 폴더의 `meta.json`은 HyperFrames가 만든 파일이라 쓰지 않는다.

| 칸 | 뜻 |
|---|---|
| `id` | 편 폴더 이름과 같다(`<두 자리 번호>-<kebab-case 주제>`) |
| `status` | `planned`(계획) → `scripted`(원고 승인) → `rendered`(렌더·자체 검수 끝) → `posted`(인스타그램에 올림) |
| `title`, `explains` | 1막 질문과, 이 편이 설명하는 것 한두 문장. 자세한 것은 `script.md` |
| `action` | 다 본 사람이 주일에 할 일 하나(`planning.md` 「한 편의 목표」). 없으면 `null` |
| `lessons` | 근거 레슨 원고 경로(지금 있는 파일) |
| `folder` | 편 폴더. `planned`일 때만 `null` |
| `postedAt`, `instagramUrl` | 게시일과 릴스 주소. 게시 전에는 `null` |
| `replaces` | 다시 만든 편이면 앞 편의 `id` |

- 상태가 바뀌는 작업이 끝나면 같은 작업 안에서 고친다: 기획 승인 → `scripted`와 `folder`, 렌더 → `rendered`, 게시 → `posted`·`postedAt`·`instagramUrl`. 게시는 사용자가 하므로, 사용자가 올렸다고 알려 주면 그때 채운다
- 새 주제를 계획하면 `planned`로 더한다. 기획자는 여기서 아직 안 만든 편을 고르고, 겹치는 주제를 만들지 않는다
- `npm run test:unit`이 형식을 검사한다(`video/episodes.test.ts`: id 형식, 레슨·폴더가 실제로 있는지, 상태별 필수 칸)

## 환경

- Node 22.24.0(`video/.nvmrc`, nvm 기본값). HyperFrames는 22.19 이상이 필요하다. 셸이 옛 버전을 쓰면 `nvm use`
- HyperFrames CLI는 `hyperframes@0.10.34`로 고정한다. 모든 명령에 `HYPERFRAMES_NO_TELEMETRY=1`을 붙인다(편마다 `package.json` 스크립트에 들어 있다)
- `hyperframes init`은 `--skip-skills`로 한다. 빼면 HyperFrames 스킬을 `~/.claude/skills`에 전역 설치한다. 스킬 설치는 사용자가 정한다
- `share`·`publish`(HeyGen 서버에 올림)는 쓰지 않는다

## 새 편 만들기

**사용자가 영상에 대해 정한 것은 같은 작업 안에서 이 문서, `video/planning.md`, 두 서브에이전트 파일(`.claude/agents/video-planner.md`·`video-producer.md`)에 함께 적는다**(2026-12-12 사용자 요청, `planning.md` 「결정을 남기는 법」).

기획(1~2단계)은 `video/planning.md`를 따른다. 구성 틀, 화면·소리·캡션 규칙, 레퍼런스에서 배운 것, 승인 전 확인표가 있다. 서브에이전트로 나눠 할 때는 기획을 `video-planner`, 제작(3~8단계)을 `video-producer`에 맡긴다(`.claude/agents/`).

1. 레슨에서 주제를 고른다. 사실·수치는 레슨 원고와 그 출처 주석을 벗어나지 않는다. 새 사실이 필요하면 출처를 `script.md`에 적는다
2. `script.md`에 장면표(나레이션·화면·자막)와 캡션 초안을 쓰고 사용자 승인을 받는다
3. 나레이션을 만든다(아래 「나레이션」)
4. 프로젝트를 만든다:
   ```bash
   cd video/episodes
   HYPERFRAMES_NO_TELEMETRY=1 npx -y hyperframes@0.10.34 init <번호>-<주제> --example blank --resolution portrait --non-interactive --skip-skills
   cd <번호>-<주제> && rm CLAUDE.md AGENTS.md && ln -s ../../shared shared
   ```
   `package.json` 스크립트에 `HYPERFRAMES_NO_TELEMETRY=1`을 붙이고 `share`를 지운다. `01-hz-eq-numbers`를 본으로 삼는다
5. 장면을 짜고 검사한다: `npx hyperframes check --safe-zone reels`(오류 0이 될 때까지)
6. 정지 화면을 보고 고친다: `npx hyperframes snapshot --at <초,초,...> -o <스크래치 폴더>`. 렌더 전에 Claude가 이미지를 직접 읽는다
7. 렌더하고 마무리한다(저장소 루트에서):
   ```bash
   (cd video/episodes/<편> && HYPERFRAMES_NO_TELEMETRY=1 npx -y hyperframes@0.10.34 render --resolution portrait-1440p --video-bitrate 16M --include-outside-files -o ../../out/<편>.raw.mp4)
   video/tools/finish.sh video/out/<편>.raw.mp4
   ```
   1440×2560, 16 Mbps(약 90MB)로 크게 그려 올린다. 1080p 기본 품질(약 1.5 Mbps)은 인스타그램이 다시 압축하면 휴대폰에서도 흐려진다(2026-12-11 01편). `--include-outside-files`가 없으면 `shared/motion.js`가 렌더에서 빠진다(snapshot에서는 보여서 놓치기 쉽다)
8. 컨택트 시트(`out/<편>.sheet.png`)를 보고, 장면이 넘어가는 순간이 비거나 깜빡이는지 확인한다. 그다음 사용자가 영상을 직접 보고 듣고 검수한다
9. 커버를 만든다(「화면 규칙」의 커버 규칙):
   ```bash
   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=1080,1920 --virtual-time-budget=3000 --screenshot="$PWD/video/out/<편>.cover.png" "file://$PWD/video/episodes/<편>/cover.html"
   ```
   `hyperframes snapshot`은 단일 HTML을 가로(1920×1080)로 찍으므로 쓰지 않는다. 저장소의 Playwright 브라우저는 버전이 안 맞아 뜨지 않을 수 있으니 설치된 Chrome을 쓴다. 게시할 때 이 이미지를 커버로 올린다(올린 뒤에도 릴스 `⋯` → 수정 → 커버 수정으로 바꿀 수 있다)

## 화면 규칙

- 1080×1920, 30fps. **구도는 화면 세로 가운데가 중심이다**(2026-12-11 사용자 결정). 휴대폰에서 릴스는 위쪽에 「릴스」 머리줄, 아래쪽에 계정 이름·캡션·탭이 덮고, 오른쪽에 좋아요·댓글·공유 버튼 기둥이 세로 가운데를 지나간다. 버튼 기둥과 조금 겹치는 것은 괜찮다. 그림을 왼쪽으로 비키거나 위로 올리지 않는다

  | 영역 | 세로(px) | 둘 것 |
  |---|---|---|
  | 위 데드존 | 0~220 | 아무것도 두지 않는다(바탕만) |
  | 제목 | 240~360 | 편 내내 남는 질문 한 줄. 띠·판 없이 글자만 쓴다(아래) |
  | 주 그림 | 400~1280 | 장면의 핵심 그림. 무게중심을 y 900 언저리에 둔다. 가로는 60~1020px을 쓴다(좁게 몰지 않는다) |
  | 자막 | 1310~1450 | 두 줄 |
  | 아래 데드존 | 1480~1920 | 아무것도 두지 않는다(계정 이름·캡션 자리) |

  오른쪽 960~1080px에는 글자와 「뮤」의 얼굴을 두지 않는다(버튼 기둥). 그림의 가장자리가 걸치는 것은 된다. `hyperframes check --safe-zone reels`의 옛 기준(위 300 ~ 아래 1240)과 다르므로, 영역은 이 표로 snapshot에서 직접 확인한다
- 테마는 `shared/theme.css` 변수를 쓰고 색을 새로 만들지 않는다. 지금 theme.css는 사이트가 「불빛」(`docs/prd.md` 10장)으로 바뀌기 전의 파란 강조 테마다(대역 색: 낮음 파랑 `--low`, 가운데 초록 `--mid`, 높음 주황 `--high`). 02편을 만들기 전에 「불빛」 색과 캐릭터 「뮤」에 맞춰 고친다(할 일). 고칠 것: `.wipe`·`.end-card`의 파랑(`--accent`), 아래에서 금지한 바탕 장식 `.bg .blob`·`.bg-waves`
- 글자는 28px 이상, 본문은 50px 안팎. 색 대비 3:1 이상(check가 잰다)
- 첫 프레임이 썸네일이다. 0초에 제목과 핵심 그림이 이미 보여야 한다
- **커버(게시용 썸네일 이미지)는 초록 바탕으로 따로 만든다**(2026-12-12 사용자 결정). 프로필 격자에서 `#f9f9f9` 흰 바탕 커버가 묻혀 보이지 않았다. 영상 바탕 규칙(단색 `#f9f9f9`)은 영상에만 적용한다
  - 편 폴더의 `cover.html`(1080×1920, 01-v2가 본)을 Chrome headless로 찍어 `out/<편>.cover.png`로 둔다(아래 9단계)
  - 바탕은 「불빛」 초록 `#0a7548` 단색 한 장. 라벨은 노랑 불빛 점 + 연초록 글자(`#cfeadd`), 질문은 흰 글자 118px·800, 핵심 단어는 노란 글자(`#ffbe1a`). 노랑 형광펜 밑줄은 흰 글자와 겹쳐 읽기 어려우므로 커버에서는 쓰지 않는다
  - 그림은 1장면 그림을 흰 판(흰 면 + 1px 선)에 크게 넣고, 「뮤」를 오른쪽 아래에 둔다
  - 모든 내용을 프로필 격자에 보이는 가운데 3:4 구간(y 240~1680) 안에 둔다
- 장면이 시작되면 바로 무언가 나타난다. 빈 화면이 0.3초를 넘지 않는다
- 자막은 늘 띄운다(소리 끄고 보는 사람이 많다). 나레이션을 그대로 옮기지 말고 요지를 두 줄로 줄인다
- **바탕은 단색 하나다.** 편 내내 `#f9f9f9` 한 장, 장식을 깔지 않는다. 흐릿한 색 덩어리, 그라데이션, 흐르는 파형 줄, 장면마다 바탕색 바꾸기(`#bg`, `UP.background`)를 쓰지 않는다(2026-12-11 01-v2에서 사용자가 「배경이 진짜 별로」라고 해 뺐다). 까닭:
  - 바탕의 파형 줄이 정보인 파형(시험음 파형, EQ 곡선)과 모양이 같아서 무엇이 내용인지 흐려진다
  - 「불빛」은 색을 작은 불빛으로만 쓴다. 바탕 전체를 노랑·회색·초록·빨강으로 물들이면 색의 뜻(초록 = 지나감, 빨강 = 문제)이 깨지고, 회색 얼룩은 화면이 더러워 보인다
  - 흐릿한 덩어리와 그라데이션은 인스타그램이 다시 압축하면 띠·얼룩이 생기고, 움직이는 바탕은 시선을 뺏는다
  - 색 얼룩 위에 그림자 진 흰 카드를 띄우면 깊이가 세 겹이 되어 카드 경계가 흐려진다
- **제목은 띠 없이 글자로 둔다**(2026-12-12 사용자 결정, 「A안」). 먹색 띠는 쓰지 않는다(사용자: 별로. 조사한 11곳 중 밝은 바탕에 검은 띠를 얹은 계정이 없었다, `docs/research/reels-design-reference.md`)
  - 위 줄(y 244~276): 작은 불빛 점(16px) + 라벨 30px·700·`#555b64`. 점은 문제일 때 빨강, 풀리면 초록
  - 질문(y 288~352): 60px·800·먹색, 자간 -0.03em, 왼쪽 120px 정렬. 핵심 단어 하나에 노랑(`#ffbe1a`) 형광펜 밑줄(글자 아래 3분의 1)
- 판(패널)은 흰 면에 1px 선(`#e0e0e0`) 또는 먹색 면 둘 중 하나로 만든다. 큰 그림자를 쓰지 않는다. 장면 구분은 판 안의 내용과 작은 불빛 색으로 한다
- 장면 전환은 그냥 끊지 않는다. 주제가 바뀌는 곳은 먹색 띠 하나가 쓸고 지나가고(`UP.wipe`, 색은 먹색만), 같은 흐름이 이어지는 곳은 화면이 옆으로 밀려 넘어간다
- 계속 남는 그림(01편의 주파수 지도)은 장면 밖에 하나 두고, 점이 움직여 진도를 보여 준다
- 시험음이 나는 동안은 파형이 커지고 동심원이 퍼진다(`UP.rings`). 짧은 숫자는 바로 보여 준다(`UP.countUp`은 중간값이 스쳐 지나가므로 큰 수를 셀 때만)
- 실제 기기 UI·제조사 로고·스크린샷을 쓰지 않는다(루트 CLAUDE.md 「실제 기기 표기 규칙」)
- 다른 계정의 영상은 주제와 구성만 참고한다. 문장·그림·연출을 베끼지 않는다

## 애니메이션 규칙

- 모든 화면은 시각 t만으로 정해져야 한다. `Date.now`, `requestAnimationFrame`, `setTimeout`, 시드 없는 `Math.random`, 렌더 중 `fetch`를 쓰지 않는다
- GSAP 루트 타임라인 하나를 `paused`로 만들어 `window.__timelines['main']`에 등록한다. 무한 반복(`repeat: -1`)을 쓰지 않는다
- 파형처럼 매 프레임 바뀌는 그림은 GSAP 트윈의 `onUpdate`에서 SVG 경로를 다시 그린다(seek할 때도 불린다)
- 시간이 있는 요소에는 `class="clip"`, `data-start`, `data-duration`을 붙인다. `<audio>`에는 `id`가 꼭 있어야 한다(없으면 렌더에서 소리가 빠진다)
- 파일은 프로젝트 폴더 안에서만 부른다. `../`로 위 폴더를 부르면 렌더러가 못 찾는다. 공용 파일은 `shared` 링크로 부른다

## 나레이션

- 일레븐랩스 커넥터로 만든다. 플로 하나를 만들고(`creative_create_flow`, 이름 「unmute-please 릴스 <번호> <주제>」), 장면마다 `creative_generate_speech`를 `generations_count: 1`로 부른다. 같은 줄을 다시 부르면 크레딧이 또 나간다
- 음성은 둘 중에서 고른다(2026-12-11 사용자 결정). 모델은 `eleven_v4`. 고른 음성을 `script.md`에 적는다
  - Taehyung(`m3gJBS8OofDJfycyA2Ip`): 젊은 남성, 친근하고 또렷함
  - Jisoo(`iWLjl1zCuqXRkW6494ve`): 젊은 여성, 또렷하고 차분함
  - 01편은 이 결정 전에 Mina(`aiUUgjHa4mpHf6UenZuf`)로 만들었다
- 말투는 해요체. 한 장면에 한두 문장, 한 편 30~60초
- 숫자와 영어는 읽는 대로 한글로 적는다: `1k` → 「일 케이」, `Hz` → 「헤르츠」, `EQ` → 「이큐」. 화면 자막에는 숫자·기호를 그대로 쓴다
- 받은 파일: `creative_get_generations`의 `preview_url`을 `curl`로 `assets/voice/s<장면>.mp3`에 받는다. `ffprobe`로 길이를 재서 장면 시간을 정한다
- 장면 길이 = 0.25초(앞 여유) + 나레이션 + (시험음이 있으면 0.2초 + 시험음) + 0.35초(뒤 여유)
- 시간표는 손으로 고치지 않는다. 편 폴더의 `timing.json`(장면·나레이션·시험음 id)을 쓰고 `python3 video/tools/timing.py video/episodes/<편>`을 돌리면 `index.html`의 장면·자막·소리 시각이 채워진다. 장면 안 애니메이션은 `S('#s2') + 0.6`처럼 장면 시작에서 잰다(01편 참고)

## 소리

- 시험음은 ffmpeg로 만든다(`aevalsrc` 사인파, 앞뒤 페이드). 음원 파일을 내려받지 않는다
- 시험음 크기는 귀가 덜 예민한 낮은 소리·높은 소리를 1 kHz보다 크게 맞춘다(`data-volume`)
- 배경음악을 넣으면 출처와 이용 조건을 `script.md`와 `public/audio/SOURCES.md` 규칙대로 적는다
- **배경음악과 효과음을 넣는다**(2026-12-12 사용자: 소리가 없어 밋밋하다). 크기 기준은 나레이션(약 -18 LUFS)이다
  - 배경음악: 밝은 장조, 90~110 BPM, 노래 없음(어두운 음악은 사용자가 뺐다). 장면에 넣지 않고 렌더 뒤 `finish.sh <raw> <음악>`이 넣는다. 나레이션보다 16 dB 작게(`MUSIC_DB`) 맞추고, 렌더 소리가 날 때마다 사이드체인으로 더 줄인다
  - 효과음: 한 편에 6~10개. 질문 등장 톡, 주제 전환 휙, 스위치·슬라이더 딸깍, 고친 뒤·정리 딩. 파일은 나레이션 기준으로 미리 맞춰 둔다(딸깍 -24, 톡 -26, 딩 -27, 휙 -29 LUFS) 그래서 `data-volume`은 1로 둔다. 시험음 앞뒤 0.3초에는 넣지 않는다
  - 공용 파일: 배경음악 `shared/audio/music/bed.mp3`, 효과음 `shared/audio/sfx/`(목록·출처·음량은 `shared/audio/README.md`). 새 편은 효과음을 `cp ../../shared/audio/sfx/*.mp3 assets/sfx/`로 복사해 쓰고(렌더가 편 폴더 안 파일을 가장 확실히 찾는다), 배경음악은 `finish.sh <raw> video/shared/audio/music/bed.mp3`로 넘긴다. 새로 만들면 크레딧이 드니 공용 파일을 먼저 쓴다
  - 일레븐랩스로 만들 때 음악 한 곡(60초)이 크레딧 450, 효과음 하나가 8이다
- 최종 음량은 `finish.sh`가 -14 LUFS, 트루피크 -1 dB로 맞춘다

## 01편에서 배운 것 (2026-12-11)

01편 「Hz와 EQ 숫자」를 만들어 올리고 레퍼런스와 비교하며 찾은 것이다. 기획 쪽 교훈은 `video/planning.md` 「레퍼런스에서 배운 것」. 구도·바탕·숫자 세기·첫 프레임·렌더 품질 교훈은 「화면 규칙」과 7단계에 규칙으로 옮겼다.

- **영상 속에 사이트 주소를 넣지 않는다.** 01편 끝 화면의 `unmute-please.vercel.app`은 같은 날 주소를 `sound.changyeon.dev`로 옮기면서 열리지 않는 주소가 됐다. 올린 영상은 고칠 수 없다. 끝 화면은 캐릭터와 계정 이름만, 주소는 캡션·프로필 링크에 둔다
- **휴대폰 스피커로는 100 Hz 시험음이 거의 안 들린다.** 낮은 소리를 들려주는 장면에는 「이어폰으로 들어 보세요」를 띄운다
- **음성은 한 번에 고른다.** Mina로 만든 뒤 Taehyung으로 다시 만들어 크레딧이 두 번(123 + 123) 들었다. 첫 장면 하나만 두 음성으로 들어 보고 고른 뒤 나머지를 만든다
