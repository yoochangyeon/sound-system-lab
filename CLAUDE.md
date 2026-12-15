# CLAUDE.md

음향 시스템 학습 사이트. 6주 과정(주마다 15분 레슨 3편 + 주간 퀴즈 10문제, 마지막에 종합 퀴즈)으로, 그림 위주의 카드로 배우고 퀴즈로 확인한다(2026-12-11 개편, 과정 정본은 `docs/curriculum.md`). 실습실(쉬운 믹서)과 미션은 사이트에서 뺐다. 과정 밖의 처리기는 「심화(선택)」 레슨으로 남는다.

완전 무료 학습 사이트다. 로그인·결제·서버 저장은 만들지 않는다. 진도와 퀴즈 점수는 이 브라우저의 `localStorage`에만 남긴다(`src/lib/progress.ts`).

## 대상과 문체

- 대상은 교회 방송실 봉사자처럼 음향을 전공하지 않고 현장에서 일하는 사람이다. 이론보다 "주일 예배에서 이 소리가 나면 무엇을 만지나"처럼 현장 상황에서 출발한다.
- 용어는 처음 나올 때 한 줄로 풀어 쓴다.
- 문서와 레슨 본문(개념 설명·그림 설명·용어 풀이·퀴즈 문항과 해설)은 '~한다' 체로 쓴다. 수강생에게 말을 거는 안내(홈 소개, 주차 설명, 레슨 목표, 퀴즈 안내·정답 알림·결과)는 '~합니다' 체로 쓰고, 조작을 시킬 때는 '~하세요'를 쓴다. '~요' 체는 등장인물 대사와 릴스 나레이션(스킬 `video-narration`)에만 쓴다(2026-12-12).
- 레슨과 퀴즈는 휴대폰에서 먼저 읽히게 만든다.
- 화면은 밝고 깔끔하게 만들되 토스를 닮지 않게 한다(5차 「불빛」: 회백 바탕 #f9f9f9, Pretendard, 먹색 글자와 버튼, 색은 초록·빨강·노랑 불빛으로만, 파란 강조 없음). 규칙은 `docs/prd.md` 10장, 토큰은 `src/styles/tokens.css`.
- 레슨은 카드형이다. 원고의 `---`(앞뒤 빈 줄)로 카드를 나누고, 카드 하나에 개념 하나, 글은 2~3줄 안쪽으로 쓴다. 설명은 `src/components/lesson/`의 그림 컴포넌트(신호 흐름도, 주파수 지도, 비교 카드, O/X 퀴즈 등)를 먼저 쓴다.

## 스택

| 계층 | 선택 | 비고 |
|---|---|---|
| 사이트 | Astro 7 정적 빌드 + MDX | 서버 없음. Node 22.22 이상 |
| 인터랙티브 UI | React 아일랜드 | 조작은 가로 슬라이더·스위치(노브 없음), 채널 페이더는 SVG, 매 프레임 바뀌는 RTA·미터는 Canvas |
| 믹서 상태 | Zustand | 채널×파라미터를 React 밖 저장소 하나에 두고 UI와 오디오 엔진이 같이 구독한다 |
| 신호 처리 | Web Audio API + AudioWorklet(TS) | 성능이 모자라다고 측정되면 그 처리기만 WASM으로 옮긴다 |
| 테스트 | Vitest + 브라우저 모드(Playwright Chromium·WebKit) | unit(Node): DSP 순수 함수·믹서 상태·문항 데이터. browser: OfflineAudioContext로 실제 그래프·워클릿 |

사용자별로 남길 값이 더 생겨도 `localStorage`로만 처리한다.

## 폴더

| 경로 | 내용 |
|---|---|
| `docs/prd.md` | 서비스 기획서(대상, 범위, 화면, 디자인 가이드). 과정 구성은 `docs/curriculum.md`가 정본이다. 기획이 바뀌면 이 문서를 먼저 고치고 개발 스펙(GitHub 이슈)을 맞춘다. 3·5~8장의 실습실·미션 설명은 기록이다(만들지 않는다) |
| `docs/curriculum.md` | 6주 과정 정본: 주차별 목표·개념·그림·퀴즈 형식·수료 기준 |
| `docs/agents/` | supermatt 스킬 설정(이슈 트래커, 라벨, 외부 피어) |
| `src/content/lessons/<주>/` | 강의 원고(MDX). 폴더: `w1`~`w6`(주마다 3편), `advanced`(심화). 스키마는 `src/content.config.ts`, 주 목록은 `src/lib/lessons.ts`. 옛 주소는 `astro.config.mjs`의 redirects |
| `src/pages/` | 주소: `lessons/[...id]`(레슨), `quiz/[week]`(주간 `w1`~`w6`·종합 `final`), `credits`(음원 출처), `llms.txt` |
| `src/audio/` | 오디오 엔진(프레임워크 무관 TS). UI 코드를 넣지 않는다 |
| `src/audio/dsp/` | 샘플 단위 처리 순수 함수(검출기, 게인 계산 등). Web Audio에 의존하지 않아 Vitest로 바로 검사한다 |
| `src/audio/worklets/` | `dsp/` 함수를 감싼 `AudioWorkletProcessor` |
| `src/audio/fx/` | 이펙트(리버브·딜레이·코러스). FX 버스(Send/Return)와 채널 인서트가 같이 쓴다 |
| `src/stores/` | Zustand 저장소 |
| `src/components/lesson/` | 레슨 카드용 컴포넌트(Situation·Key·Term·Compare·StepList 등)와 옛 그림·클리핑 체험 |
| `src/components/fig/` | `<Fig id>`: 캔버스 그림을 레슨에 넣는다. 그림 데이터 `src/figures/`는 `tools/figs/export.py`가 캔버스 보드에서 만든다(직접 고치지 않는다, 목록은 `src/figures/README.md`) |
| `src/quiz/`, `src/components/quiz/` | 6주 과정 문항(주마다 `wN.ts`: 레슨별 확인 3문제 + 주간 10문제)과 퀴즈 화면(고르기·O/X·순서·짝짓기·듣고 고르기). 사실·수치는 레슨 원고를 벗어나지 않는다 |
| `src/components/sim/` | 처리기 하나씩 만지는 React 위젯(PEQ, GEQ, Comp, Gate…). MDX에서 `client:only="react"`로 불러 쓴다 |
| `src/components/ui/` | 위젯이 같이 쓰는 조작·표시 부품(슬라이더·스위치 `controls.tsx`, Fader, Meter, Rta, 곡선 그래프)과 재생 훅 `usePlayback` |
| `src/quizzes/` | 옛 실전 시나리오 퀴즈(쉬움·보통·어려움 방탈출형). 지금은 심화 레슨이 `<CaseQuiz client:load id="..." />`로 부른다 |
| `public/audio/songs/<곡 id>/` | 「보고 듣기」·듣고 고르기에 쓰는 곡의 소스(역할별 m4a)와 정답 믹스(`reference.m4a`) |
| `src/audio/library/` | 음원 라이브러리: 곡 매니페스트(소스·역할·구간·출처·믹서 배치). 곡 추가는 `docs/audio-pipeline.md` |
| `tools/make-song.py`, `tools/songs/` | 멀티트랙에서 곡 소스를 만드는 도구와 곡별 설정(구간·묶음) |
| `tools/make-brand.py` | 로고 「뮤」로 파비콘·홈 화면 아이콘·OG 이미지를 만드는 도구. 헤더 마크(`BaseLayout.astro`)는 같은 도형을 직접 적어 둔다 |
| `tools/make-og.py` | 레슨·퀴즈마다 공유 미리보기(OG) 이미지를 만든다(`public/og/`). 사이트 전체용 `og/default.png`는 `make-brand.py`가 만든다 |
| `infra/` | 인프라 그림(`architecture.svg`·`.png`)과 설명. 자원 정의는 `course` 저장소 `infra/`에 있다(「배포」) |
| `video/` | 인스타그램 릴스 영상(Remotion + 일레븐랩스 나레이션. 화면 코드는 `video/remotion/`, 01·01-v2는 HyperFrames로 만든 기록). 사이트 빌드와 따로 돈다. 작업 규칙은 `video/CLAUDE.md`. 상황판(`video/episodes.json`·`topics.json`)은 `npm run board`로 본다 |
| `.claude/agents/`, `.claude/skills/` | 서브에이전트(QA 셋, 릴스 여섯)와 프로젝트 스킬(릴스용 열넷 + 밖에서 들인 영상·대본 스킬) |

파일·폴더 이름은 영문 소문자와 하이픈(kebab-case)으로 짓는다. 한글 파일명은 쓰지 않는다. 내용(본문·제목)은 한국어로 쓴다.

## 오디오 엔진 원칙

- 엔진(`MixerEngine`)과 믹서 저장소는 실습실이 빠진 뒤 심화 레슨 위젯(`src/components/sim/`)만 쓴다.
- AudioContext는 `src/audio/context.ts`의 `getAudioContext()` 하나만 쓰고, 사용자 클릭 뒤에 처음 만든다(자동재생 정책).
- 파라미터 변경은 `setTargetAtTime` 등으로 램프해 지퍼 노이즈를 막는다.
- PEQ·GEQ는 `BiquadFilterNode`(GEQ는 31밴드 peaking)로 만든다.
- 다이내믹스(컴프레서·게이트·익스팬더·리미터·디에서)는 `DynamicsCompressorNode`를 쓰지 않고 AudioWorklet으로 직접 만든다. 내장 노드로는 사이드체인, Peak/RMS 검출, 홀드 같은 콘솔 기본 기능을 보여줄 수 없다. 워클릿 입력 1이 키(사이드체인)다.
- 리버브 잔향(IR)은 파일 없이 `dsp/reverb.ts`가 코드로 만든다. 외부 IR 파일을 넣지 않는다.
- DCA·뮤트 그룹은 엔진에 소리 경로가 없다. `stores/derived.ts`의 `effectiveChannel`이 실효 페이더·뮤트를 계산한다.
- 그래프(주파수 응답, GR 미터)는 엔진이 숫자를 내주고 UI가 그린다.

## 실제 기기 표기 규칙

- 위젯은 실제 기종을 재현하지 않는다(2차 개편, 2026-10-20). 실제 기기 UI·제조사 스크린샷·로고를 쓰지 않는다. 그림은 대표 기종(SM58, X32 계열 등)의 생김새를 참고하되 로고·모델명·화면 UI는 그리지 않는다(2026-12-11).
- 레슨에서 실제 콘솔 이야기를 할 때 기기명은 "X32 계열"처럼 설명 목적으로만 쓰고, 확인한 매뉴얼·날짜를 원고 주석에 남긴다(조사 기록은 `docs/research/console-params.md`).

## 음원

- 저작권과 이용 조건이 확인된 음원만 `public/audio/`에 넣고, 출처와 조건을 곡 매니페스트와 `public/audio/SOURCES.md`에 적는다.
- 음원은 곡 단위다. 위젯·퀴즈는 곡이 아니라 소스의 **역할**(리드 보컬, 스네어 등)로 소스를 찾으므로, 곡을 추가해도 코드를 고치지 않는다.
- 지금 곡은 Cambridge-MT의 Actions "Devil's Words"(무료·교육용·비상업, FAQ상 비영리 수업·시연 가능, 2026-10-20 확인). 그래서 사이트에 광고나 유료 기능을 넣지 않는다. 링크는 ZIP이 아니라 라이브러리 항목으로 건다.

## 명령

```bash
npm run dev      # http://localhost:4321
npm run build    # dist/ 정적 빌드
npx astro check  # 타입 검사
npm test         # Vitest 전체(unit + browser)
npm run test:unit     # Node 테스트만(*.test.ts)
npm run test:browser  # Chromium·WebKit 엔진 테스트만(*.browser.test.ts). 처음 한 번 npx playwright install chromium webkit
npm run board    # 릴스 상황판 http://localhost:4330 (video/ 폴더를 127.0.0.1에만 내준다. 사이트와 상관없다)
```

개발 서버는 `npx astro dev --background`로 띄우고 `npx astro dev stop`으로 끈다. `.claude/launch.json`에는 이름으로 띄우는 서버 셋이 있다: `site-preview`(4329, QA용 미리보기), `video-board`(4330), `studio-dev`(4331). 화면 확인은 Aside에서 `http://localhost:4321`을 바로 연다(휴대폰 폭 확인도 Aside로 한다, 아래 「브라우저」).

레슨 파일을 새로 만들었는데 퀴즈 테스트가 레슨 수를 하나 적게 세면 Vitest 변환 캐시(`node_modules/.vitest-cache`)를 지우고 다시 돌린다.

Astro 문서: https://docs.astro.build

## 브라우저

- 모든 브라우저 작업(웹 조사, 로컬·공개 사이트 화면 확인, 휴대폰 폭 확인, 인스타그램·유튜브 읽기·올리기)은 Aside로 한다(2026-12-14 사용자 결정). 내장 브라우저(`mcp__Claude_Browser__*`)와 Claude in Chrome(`mcp__claude-in-chrome__*`)은 쓰지 않는다. 쓰는 법은 스킬 `aside-browser`와 `aside guide`.
- 사람이 보는 브라우저가 아닌 스크립트는 예외다: Vitest 브라우저 모드, `tools/qa/`의 Playwright, 스토리보드·인프라 그림을 찍는 Chrome 헤드리스.

## QA

점검 서브에이전트 셋(`.claude/agents/`). 모두 코드·원고를 고치지 않는다. 증거(화면·조작 기록·측정값)는 `qa-reports/<실행 ID>[-종류]/`에 남기고, 보고서 전문은 마지막 답으로 돌려준다. 서브에이전트는 보고서 파일을 쓰지 못하므로 **호출한 쪽이 답의 첫 줄 `RUN:` 폴더에 `report.md`로 저장한다**. `qa-reports/`는 Git·배포에서 뺀다.

| 에이전트 | 관점 | 보는 것 |
|---|---|---|
| `qa-engineer` | QA 엔지니어 | 모든 조작 요소를 눌러 보고, 레슨 확인·주간·종합 퀴즈를 다 풀어 화면 깨짐·오류·소리 동작·기획서 대조 |
| `curriculum-reviewer` | 교수·교수설계자 | 기준표 C1~C11: 개념 순서와 첫 설명, 용어 표기(개념은 한국어+영어 원어, 실습·퀴즈의 조작 라벨은 영어), 사실·수치 일관성, 퀴즈 설계 |
| `student-reviewer` | 수강생(비전공 봉사자 페르소나) | 코드·정답을 보지 않고 직접 수강하며 막힌 곳·모르는 말·불편을 증거와 함께 |

- 도구는 `tools/qa/`에 있다. 미리보기 서버(`npx astro preview --port 4329 --host 127.0.0.1`)를 대상으로 돈다. 사용법은 각 파일 맨 위 주석.
  - `lib.mjs`: 공용(브라우저, 오류 수집, 출력 소리 측정, 화면 깨짐 검사, 조작 요소 누르기)
  - `crawl.mjs`: 전체 순회 · `quizzes.mjs`: 심화 레슨의 옛 퀴즈(`<Quiz>`·`<CaseQuiz>`)만 풀기(6주 과정 퀴즈는 `play.mjs`나 시나리오로) · `quiz-stats.mjs`: 정답 위치·길이 쏠림 통계
  - `walk.mjs`: 레슨을 카드 순서대로 화면·글로 저장 · `play.mjs`: 조작 목록을 재생하며 화면·글·소리 기록
- 조작 요소의 접근성 이름(`aria-label` 또는 글자)이 없으면 QA가 결함으로 잡는다. 새 버튼·스위치에는 이름을 붙인다.

## 릴스 영상

- 레슨 내용을 1분 안팎의 세로 영상으로 만들어 인스타그램에 올린다(주 1~2편). 영상 작업을 할 때는 **먼저 `video/CLAUDE.md`를 읽고 그 규칙을 따른다**(단계, 승인 셋, 공통 금지, 폴더, 상황판). 편집 규칙은 2026-12-14부터 스킬에 있다: 화면 `video-screen-rules`(기획자와 같이 본다), 코드 `video-remotion`, 나레이션·소리 `video-narration`, 렌더·검수·파일 `video-render`. 기획 규칙은 `.claude/agents/video-planner.md`(구성 틀, 후킹, 이론 검토, 승인 전 확인표), 레퍼런스 기록과 캐릭터 「뮤」는 `video/planning.md`, 편마다 제작 회고는 `video/retros/`.
- 서브에이전트 여섯이 일을 나눠 한다(2026-12-12, 회고와 검수자는 2026-12-14): `video-scout`(인스타그램·유튜브를 Aside로 조사해 주제 후보와 레퍼런스를 `video/topics.json`에 쌓음) → `video-planner`(구성안 → 기획서 `script.md`와 스토리보드 `storyboard.html`, 논문 위주 이론 검토) → `video-editor`(승인된 기획으로 나레이션·장면·렌더·자체 검수·썸네일까지 끝까지 만듦. 배치는 더 나은 쪽으로 바꿀 수 있음, 기술 요령을 스킬에 올림) → `video-reviewer`(렌더 뒤 나레이션·자막 한국어, 사실·수치, 기획 의도를 따로 검수. 고치지 않음) → `video-uploader`(Aside로 인스타그램에 올림) → `video-analyst`(게시한 편의 수치를 읽어 가설을 세우고 다음 주제를 제안. `video/metrics.json`·`hypotheses.json`·`reviews/`) → 다시 `video-scout`. 여섯 다 커밋하지 않는다.
- 스킬 열넷(`.claude/skills/`): `video-board`(상황판 고치기), `video-topic-research`(주제 조사), `video-storyboard`(기획서·스토리보드), `video-screen-rules`(화면 규칙), `video-remotion`(화면 코드·애니메이션), `video-narration`(나레이션·소리), `video-render`(렌더·자체 검수·파일), `video-thumbnail`(커버), `video-edit-rules`(편집 규칙 관리), `instagram-upload`(Aside로 올리기), `youtube-upload`(같은 영상을 유튜브 채널 @unmute_please에 쇼츠로 올리기), `video-performance-review`(성과 회고: 수집·비교·가설·다음 편 제안·판정), `naver-clip-upload`(네이버 클립에 올리기), `account-warmup`(계정 알고리즘 작업: 비슷한 키워드 영상을 보고 맞는 영상에만 좋아요, 20분. 2시간마다 데스크톱 앱 예약 작업 `account-warmup-2h`가 돌린다). 에이전트 파일의 `skills:`에 붙여 두었고 메인 세션도 쓴다.
- 밖에서 들인 스킬(2026-12-14, `npx skills add`로 설치, 출처·커밋은 `skills-lock.json`): Remotion 공식 14개(`remotion-*`. `remotion-video`만 iart-ai 것), `ffmpeg-skill`, 일레븐랩스 공식 넷(`text-to-speech`·`sound-effects`·`music`·`speech-to-text`), 모션 열(iart-ai: `animation-principles`·`motion-art-direction`·`explainer-video` 등), 대본·후킹(`social`·`video`·`copywriting`·`copy-editing`·`marketing-psychology`). 영어권 기준이라 참고로만 쓰고, 이 문서와 `video/CLAUDE.md`의 규칙이 먼저다. `ffmpeg-skill`은 시연·사이트·테스트 폴더를 지운 판이다(갱신하면 다시 지운다). Blender MCP는 `.mcp.json`의 `blender`(Blender 5.3에 애드온 설치, Blender가 켜져 있어야 붙는다).
- 상황판: 편마다 지금 상태(기획 중·편집 중·검수 대기 등)를 `video/episodes.json`에, 주제 후보를 `video/topics.json`에 적는다. 사용자는 웹 상황판 https://reels.changyeon.dev (비밀번호, 승인·메모 가능)로 보고, 에이전트는 JSON을 고치기 전후에 `node video/tools/board.mjs pull`·`push`로 맞춘다. 밖에서는 웹 입력창으로 Claude에게 시키고, Mac의 메인 세션이 `board.mjs watch`로 받아 처리한다(스킬 `video-board`). 로컬은 `npm run board`(`http://localhost:4330`). 칸과 상태는 `video/CLAUDE.md` 「상황판」.
- 사용자 승인이 네 번 있다: 구성안 고르기(상태는 `planning` 그대로, 채팅이나 웹 「대화」), 기획 승인(`scripted`), 영상 승인(`ready`), 게시 승인(「이 편 올려」라는 사용자의 말. 보통 업로더가 돌려준 게시 확인서를 보고 한다). 상태는 사용자가 승인한 뒤 메인 세션이 바꾸고, 게시는 `video-uploader`만, 그 편의 게시 승인을 받은 뒤에만 한다.
- 영상의 사실·수치는 레슨 원고를 벗어나지 않는다. 사이트처럼 무료·비상업이므로 광고·협찬을 넣지 않는다.
- 렌더 결과(`video/out/`)는 Git·배포에 넣지 않는다.

## Git

- 브랜치를 만들지 않는다. `main`에 바로 커밋하며 작업한다(2026-12-12). PR도 만들지 않는다.
- 작업이 끝나면 묻지 않고 커밋하고 `origin main`에 푸시한다(2026-12-12 사용자 결정). 이번 작업에서 고친 파일만 담고, 다른 작업이 남긴 변경은 건드리지 않는다. 강제 푸시와 이력 고치기는 하지 않는다. 릴스 서브에이전트 여섯은 지금처럼 커밋하지 않고, 메인 세션이 한다.

## 배포

- 공개 주소: https://sound.changyeon.dev (2026-12-11 Vercel `unmute-please.vercel.app`에서 옮겼다. 옛 주소는 넘겨 주지 않고 Vercel 프로젝트째 지웠다). 주소를 바꾸면 `astro.config.mjs`의 `SITE`와 `public/robots.txt`도 같이 고친다.
- 인프라는 `course` 저장소 `infra/`의 공용 구성(CloudFront 정액 Free 플랜 + 비공개 S3 `sites/sound/`)이다. 새 자원은 없다. 강의 사이트와 달리 검색에 열어 두므로 응답 함수(`infra/web.yaml`)가 `sound.` 호스트에는 `noindex`를 붙이지 않는다.
- 배포 명령(저장소 루트에서, AWS 프로필 `claude-admin`):

  ```bash
  npm run build
  aws s3 sync dist/_astro/ s3://changyeon-sites-179686849380/sites/sound/_astro/ --delete --cache-control "public, max-age=31536000, immutable" --profile claude-admin
  aws s3 sync dist/ s3://changyeon-sites-179686849380/sites/sound/ --delete --exclude "_astro/*" --cache-control "public, max-age=300" --profile claude-admin
  ```

- `_astro/`(이름에 해시가 붙은 JS·CSS·글꼴)는 1년 캐시, 나머지는 5분 캐시다(2026-12-12). 다시 오는 방문자의 재확인 요청을 줄여 정액 플랜의 요청 한도를 아낀다. `_astro/`를 먼저 올려야 새 HTML이 아직 없는 파일을 가리키지 않는다.

- 고친 내용은 캐시 때문에 최대 5분 뒤에 보인다. 급하면 `aws cloudfront create-invalidation --distribution-id E2YN5JNNKFNNG3 --paths "/*" --profile claude-admin`(월 1,000경로 무료, 다른 사이트와 나눠 쓴다).
- 정액 Free 플랜의 월 요청 100만·전송 100GB를 다른 `changyeon.dev` 사이트와 나눠 쓴다. 넘어도 요금은 없고 속도가 조정된다.
- 배포 뒤 공개 주소에서 페이지가 200으로 열리는지, `/.env.local`·`/CLAUDE.md`가 404인지 확인한다.

## Agent skills

### Issue tracker

GitHub Issues(`yoochangyeon/sound-system-lab`)에 둔다. `docs/agents/issue-tracker.md` 참고.

### Triage labels

기본 라벨 7개를 이름 그대로 쓴다. `docs/agents/triage-labels.md` 참고.

### Domain docs

single-context: 루트 `GLOSSARY.md` 하나(아직 없음, 첫 용어 정리 때 만든다), ADR은 첫 결정이 생기면 `docs/adr/`에 둔다. `docs/agents/domain.md` 참고.

### External peers

host-only: code-review·jury가 외부 CLI(Claude·Codex 등)를 부르지 않는다. `docs/agents/cross-model.json` 참고.
