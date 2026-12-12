# Claude Code로 JavaScript 기반 영상 만들기: 도구와 팁 조사

2026-12-11 조사. 인스타그램 릴스용 음향 이론 영상(주 1~2편)을 Claude Code로 만들기 위해, 다른 사람들이 쓰는 경로와 팁을 모았다. 그때의 결론: **HyperFrames**(HTML 장면 → MP4)를 쓰고, 나레이션은 일레븐랩스로 장면마다 하나씩 만든다. 작업 규칙은 `video/CLAUDE.md`.

**2026-12-12에 바꿨다: 02편부터 Remotion을 쓴다.** 두 도구로 같은 장면을 만들어 견준 값과 까닭은 맨 아래 「2026-12-12 HyperFrames와 Remotion 비교」에 있다.

## 내 환경 (2026-12-11)

- Mac M4, 메모리 16GB, 남은 디스크 약 24GB
- Node 22.24.0(nvm 기본값, 22.16에서 올림), ffmpeg 8.1.2, Playwright Chromium(프로젝트), Python 3.11 + uv
- 일레븐랩스 유료 구독, Claude Code 세션에 일레븐랩스 커넥터 연결됨(음성 생성 → 다운로드 링크)
- 영상 편집 앱은 없다. 편집 앱 없이 코드로만 만든다

## 경로 비교

| 경로 | 무엇인가 | 판단 |
|---|---|---|
| 직접 엔진 | Claude가 `index.html`(`seek(t)`로 t초 화면)과 `render.mjs`(Playwright 캡처 → ffmpeg)를 쓴다. 참고 구현: MIT Claude Code 플러그인 `cth9191/animate` | 설치 없이 된다. HyperFrames가 막히면 돌아갈 길 |
| **HyperFrames** (HeyGen, Apache-2.0) | HTML·CSS·GSAP·three.js 장면을 결정적으로 MP4 렌더. Claude Code 스킬·블록 약 450개, `<audio>` 믹스, 결정성 lint | **채택.** Node 22.19+, FFmpeg 필요 |
| Remotion | React 기반, 공식 스킬 `remotion-best-practices` | 라이선스 조건 확인 필요, React로 새로 짜야 한다 |
| AI 영상 생성(Higgsfield, HeyGen 아바타, 일레븐랩스 영상) | 텍스트 → 실사풍 영상 | 정확한 그래프·신호 흐름을 못 그린다. 쓰지 않는다 |

## 공통 팁

### 화면 규칙

- 모든 프레임은 시각 t의 순수 함수다. `Date.now`, `requestAnimationFrame`, `setTimeout`, 시드 없는 `Math.random`, 렌더 중 `fetch`를 쓰지 않는다.
- GSAP 타임라인은 `paused`로 만들고 seek만 한다. 무한 반복(`repeat: -1`)을 쓰지 않는다.
- 폰트는 미리 불러오거나 인라인한다. 첫 프레임 빈 화면이 가장 흔한 실패다.
- fps·크기는 첫 프레임 전에 고정한다. 기기마다 폰트·Chrome 차이를 없애려면 Docker 렌더(`--docker`).
- 미리보기는 실시간이라 끊겨도 렌더 결과는 정상이다.

### 작업 순서

- 스토리보드와 대표 프레임을 먼저 승인받고 전체를 렌더한다.
- "MP4는 아직 만들지 마"로 HTML 미리보기 단계에서 한 번 끊는다.
- 장면 하나를 먼저 렌더해 보고 나머지를 한다.

### 검수

- 컨택트 시트: `ffmpeg -i out.mp4 -vf "fps=2,scale=270:-1,tile=6x5" -frames:v 1 sheet.png`. Claude가 이미지를 읽고 고친다.
- 컨택트 시트는 한 프레임 깜빡임·오디오 팝을 놓친다. 전환 구간 프레임 스트립과 실시간 재생을 같이 본다.
- 항목별 10점 채점 → 가장 낮은 3개만 고치기를 반복한다.
- 다시 렌더해 `-f md5`가 같으면 결정적이다.

### 소리

- 음량은 `loudnorm=I=-14:TP=-1:LRA=11`(릴스 기준 -14 LUFS).
- 시작 전에 타이밍 기준(나레이션인지 음악인지)을 정한다.

## 나레이션과 화면 맞추기

| 방법 | 출처 | 판단 |
|---|---|---|
| 장면마다 mp3 하나, 장면 길이 = 음성 길이 + 여유 | MindStudio | **채택.** 커넥터만으로 된다 |
| 일레븐랩스 `with-timestamps` API의 글자 단위 시각으로 자막·강조 | 일레븐랩스 문서 | API 키를 `.env`에 둬야 한다. 단어 강조가 필요해지면 |
| 만든 음성을 Whisper로 받아써 단어 시각 얻기 | JQ VISIONS | 설치가 하나 더 든다 |

## 한국어 사례

- GPTers 후기(2026-06-06): HyperFrames 스킬로 30초 9:16 6장면 쇼츠를 약 1시간에 만들었다. 정지 화면 150장을 AI가 검사해 결함 1건을 고쳤다. 나레이션 없이 BGM만 썼다.
- 뉴런 정리: HyperFrames 렌더 시간은 6초 영상 약 1분, 10초 영상 약 2분.

## 확인 못 한 것

- dev.to seek 관련 글은 404였다. HyperFrames GitHub와 DesignLayer 글은 뒷부분을 요약으로만 읽었다.
- 대부분 업체 블로그라 렌더 시간·비용 수치는 직접 재 본 값이 아니다.

## 2026-12-12 HyperFrames와 Remotion 비교

01-v2를 두 도구로 만들어 견줬다(Apple M4 10코어·16GB, Node v24.14.0, HyperFrames 0.10.34, Remotion 4.0.549, 둘 다 1440×2560·16 Mbps 지정·작업자 5개). 사용자가 02편부터 Remotion으로 바꾸기로 정했다.

| 항목 | HyperFrames | Remotion |
|---|---|---|
| 01-v2 전체 렌더 | 56.7초 영상에 40.3초, 38.0MB | 56.9초 영상에 36.0초, 29.5MB |
| 같은 시각 정지 화면(무손실 1080×1920) | 기준 | SSIM 0.9996~0.9997, 평균 화소 차 0.05~0.07/255(글자 보정을 끈 뒤) |
| 전체 영상 프레임별 SSIM(1440p, 장면 9개) | 기준 | 장면별 중앙값 0.988~0.997. 0.97 아래는 장면이 바뀌는 앞뒤 몇 프레임뿐(장면 길이가 1프레임씩 다르다) |
| 인코딩 손실(자기 무손실 프레임 대비 PSNR) | 43.4 dB | 42.5 dB |
| 다시 렌더하면 | 파일이 달라진다(SSIM 0.99999) | 바이트까지 같다 |
| 커버 | `cover.html` + 설치된 Chrome 1.8초 | `remotion still` 1.9초, 화소 차 0 |
| 설치 | 약 350MB, 저장소 밖 | 약 1GB, `video/remotion/node_modules/` |
| 자동 검사 | `check --safe-zone reels`(안전 영역·대비·읽는 시간·소리) 5초 | 없음. 타입 검사와 정지 화면 |
| 라이선스 | Apache-2.0 | 자체 라이선스(개인·3인 이하·비영리 무료) |

바꾼 까닭:

1. 화면·인코딩 품질·렌더 시간이 같은 수준이라 결과물이 나빠지지 않는다.
2. 사이트의 DSP 함수(`src/audio/dsp/`)를 그대로 import해 실제 응답 곡선과 소리에 반응하는 미터를 그릴 수 있다. 시간표를 HTML에 고쳐 써 넣던 `timing.py`와 커버용 Chrome이 필요 없어진다.
3. 02~06편이 모두 기획 대기라 옮길 진행 중 작업이 없었다.

잃은 것은 `check` 자동 검사와 디스크 0.65GB다.

옮기며 확인한 것:

- GSAP 타임라인은 `@remotion/gsap`의 `useGsapTimeline`으로 거의 그대로 옮겨진다(01-v2: 트윈 61줄 가운데 `onUpdate`를 쓰던 8곳만 시각 t의 식으로 다시 썼다). 콜백·숫자 객체 트윈·`timeline.call()`·타임라인 밖 트윈은 오류로 막힌다.
- macOS에서 글자가 약 8% 굵게 나온다. HyperFrames가 브라우저를 `--disable-lcd-text`로 띄우기 때문이고, `-webkit-font-smoothing: antialiased` 한 줄로 맞는다.
- `--scale=1.3333333`은 높이가 2559.999936이 되어 렌더가 멈춘다. `1.3333333333333333`으로 준다.
- 색 공간 표기가 기본으로 빠진다. `bt709`로 적어 주면 렌더가 28초에서 36초로 늘어난다.
- 한 번들에 모든 편의 CSS가 같이 실린다. 편마다 뿌리 클래스 안에 규칙을 둔다.
- `@remotion/gsap`은 4.0.517에 처음 나온 새 패키지다.

확인하지 못한 것: Remotion 영상을 인스타그램에 올린 뒤의 화질(02편 게시 때 본다), Remotion Studio 미리 보기, Node 22.24.0(`video/.nvmrc`)에서의 동작, HyperFrames에서 사이트 DSP를 쓰는 길(해 보지 않았다).

## 출처

- [JQ VISIONS: Claude JavaScript Video With Canvas and FFmpeg (2026-10-06)](https://visions.joaoqueiros.com/blog/claude-javascript-video-canvas-playwright-ffmpeg-animate-skill/)
- [DesignLayer: How to Make Videos with Claude Code (2026-10-15)](https://design-layer.com/en/articles/claude-code-video-guide)
- [AgentSignal: Claude video generation, seven workflows compared (2026-09-28)](https://agent-signal.ai/en/blog/claude-video-generation-workflows)
- [MindStudio: Claude Code + HyperFrames + ElevenLabs (2026-05-17)](https://www.mindstudio.ai/blog/ai-video-generation-claude-code-hyperframes-elevenlabs)
- [GitHub: heygen-com/hyperframes](https://github.com/heygen-com/hyperframes)
- [HyperFrames: Deterministic Rendering](https://hyperframes.heygen.com/concepts/determinism)
- [GPTers: HyperFrames 스킬로 30초 쇼츠 후기](https://www.gpters.org/nocode/post/made-30second-motion-graphics-hDm8TvYhGuFCjqZ)
- [뉴런: 클로드 모션그래픽 AI 도구 6가지](https://newrun.ai.kr/prompts/skill-20261021-reels-motion-graphics-tools)
- [Remotion Agent Skills 사용법 (Orshot)](https://orshot.com/blog/remotion-claude-code)
- [ElevenLabs: Convert with timestamps](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps/llms.txt)
