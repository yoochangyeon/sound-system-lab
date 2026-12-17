# 릴스 영상 작업 규칙

인스타그램 릴스용 음향 이론 영상을 만드는 폴더다(주 1~2편). 사이트 레슨의 내용을 1분 안팎의 세로 영상으로 옮긴다. 도구는 Remotion(React 컴포넌트 → MP4), 나레이션은 일레븐랩스다. 04편부터 모든 편을 Remotion으로 만들었다(02·03편은 없다). 01·01-v2는 HyperFrames로 만들었고 그 폴더는 기록으로 남긴다. 01-v2는 화면 코드를 Remotion으로도 옮겼다(`remotion/src/episodes/01-hz-eq-numbers-v2/`). 조사 배경과 두 도구를 견준 값은 `docs/research/claude-code-js-video.md`.

## 폴더

| 경로 | 내용 |
|---|---|
| `retros/` | 제작 회고: 편마다 만들며 잰 값과 막힌 곳(`<편 id>.md`). 편집자가 쓰고 기획자(길이 예측)·분석가(가설의 맞수)가 읽는다. 쓰는 법은 `retros/README.md` |
| `pipeline.svg` | 릴스 제작 흐름 그림(에이전트와 스킬) |
| `research/` | 주제·형식 조사 기록(예: `instagram-trends-2026-12-14.md`) |
| `planning.md` | 기획 기록: 레퍼런스 비교와 캐릭터 「뮤」. 기획 규칙은 `.claude/agents/video-planner.md` |
| `episodes.json` | 상황판의 편: 편마다 지금 상태(기획 중부터 게시까지, 아래 「상황판」) |
| `benchmark.md` | 다른 계정 영상에서 배울 것을 요소별로 정리한 곳(주제·구성·화면 디자인·애니메이션·말투·소리·캡션). `video-scout`가 쌓고 기획자·편집자가 읽는다 |
| `warmup-log.md` | 계정 알고리즘 작업(스킬 `account-warmup`) 기록: 한 번에 한 줄(날짜·플랫폼·검색어·본 수·좋아요 수) |
| `topics.json` | 상황판의 주제 후보: `video-scout`가 인스타그램·유튜브를 조사해 쌓는 주제와 레퍼런스 |
| `board/`, `index.html` | 상황판 화면(`npm run board` → `http://localhost:4330`). 위 두 파일을 읽어 보여 주기만 한다. `index.html`은 `board/`로 넘기는 한 줄이다 |
| `episodes/<번호>-<주제>/` | 한 편의 기획과 소리다. `script.md`(기획서: 장면표·근거·캡션), `storyboard.html`(스토리보드: 컷마다 화면 배치와 움직임), `assets/voice/`(나레이션), `assets/tone/`(시험음). 01·01-v2 폴더에는 옛 HyperFrames 프로젝트(`index.html`, `cover.html`, `timing.json`, `assets/sfx/`, `shared` 링크)가 그대로 있다(01-v2의 Remotion 코드는 `remotion/`) |
| `remotion/` | Remotion 프로젝트 하나(자체 `package.json`, 버전 고정). 모든 편의 화면 코드가 여기 있다. `src/episodes/<편>/`(`Episode.tsx` 장면·타임라인·소리, `episode.css`, 커버 `Cover.tsx`·`cover.css`, 물건 그림 `icons.ts`), `src/shared/`(시간표 `timing.ts`, 모션 `motion.ts`, 공용 부품 `parts.tsx`, 뼈대 `base.css`, 폰트 `fonts.ts`, 「뮤」 그림 `mue.ts`), `src/Root.tsx`(편 목록), `public/`(`shared`·`episodes`로 가는 링크. 소리·폰트를 `staticFile('episodes/<편>/assets/...')`로 부른다) |
| `shared/` | 모든 편이 같이 쓰는 폰트(Pretendard), 캐릭터 「뮤」 SVG(`character/`), 배경음악·효과음(`audio/`, 목록은 `audio/README.md`). `theme.css`·`motion.js`는 옛 HyperFrames 편(01·01-v2)이 쓰는 파일이라 그대로 둔다 |
| `tools/timing.py` | 옛 HyperFrames 편의 시간표를 채우던 도구. 새 편은 쓰지 않는다(`remotion/src/shared/timing.ts`가 렌더할 때 잰다) |
| `tools/blender/` | Blender 3D 시험 기록과 스크립트(편 제작에는 쓰지 않았다, `README.md`) |
| `tools/finish.sh` | 렌더 뒤 마무리: 배경음악 섞기(덕킹), 음량 맞춤, 컨택트 시트 |
| `tools/cover.sh` | 커버(썸네일)를 찍고 프로필 격자 미리보기를 만든다 |
| `tools/first-look.mjs` | 첫 화면 시안: 실제 썸네일·첫 화면·첫 문장을 스토리보드 맨 위에 넣는다 |
| `tools/channel-art.sh` | 유튜브 채널(@unmute_please)의 프로필 사진과 배너를 찍는다(`out/channel-avatar.png`, `out/channel-banner.png`) |
| `tools/phone-overlay.py` | 렌더 프레임에 휴대폰 인스타 UI 자리(머리줄·버튼 기둥·캡션)를 겹쳐 검수 이미지를 만든다 |
| `posts/<날짜>-<형식>-<주제>/` | 릴스가 아닌 게시글(인스타그램 캐러셀·스레드 글) 한 건: `post.md`(형식·근거·글·사진 목록·게시 기록), `img-NN.png`. `post-uploader`가 쓴다(스킬 `post-upload`) |
| `out/<편>/` | 렌더 결과(Git에 넣지 않는다. 완성본 원본은 S3에 있고, 게시한 편은 `tools/clean-out.mjs`로 로컬에서 지운다. 휴대폰용 주소는 `tools/board.mjs link <편>`): `<편>.raw.mp4`(렌더 원본), `<편>.mp4`(올릴 것), `<편>.sheet.png`(검수), `<편>.cover.png`(커버), `<편>.cover.grid.png`(커버의 격자 미리보기), `<편>.caption.txt`(올릴 캡션, 업로더가 기획서에서 뽑는다) |

## 상황판

릴스가 지금 어디까지 왔는지 적는 곳이다. 로컬 화면과 웹 상황판 https://reels.changyeon.dev (비밀번호로 잠김. 밖에서도 보고 승인·고쳐 달라·게시 승인·메모를 남긴다)으로 본다. 사용자는 웹을 보고, 에이전트는 JSON 두 파일(작업본)을 고친 뒤 `video/tools/board.mjs`로 웹의 DB와 맞춘다. 웹 구성과 계획은 `docs/reels-board-plan.md`, 인프라 그림은 `infra/architecture.svg`. 편 폴더의 `meta.json`은 HyperFrames가 만든 파일이라 쓰지 않는다.

| 파일 | 담는 것 |
|---|---|
| `video/topics.json` | 주제 후보(번호 없음)와 레퍼런스. `video-scout`가 조사해 쌓는다 |
| `video/episodes.json` | 편(번호 있음)과 지금 상태 |
| `video/metrics.json`, `video/hypotheses.json`, `video/reviews/` | 게시한 편의 수치 기록, 성과 가설, 회고 보고서. `video-analyst`가 쓴다(아래 「성과 회고」). `board.mjs push`가 웹 상황판 「회고」 탭으로 올린다(한쪽으로만. 웹은 읽기만 하고 회고에 대한 글은 `requests`로 온다) |
| `video/board/index.html` | 로컬 상황판 화면(작업본을 읽기만 한다). 저장소 루트에서 `npm run board` → `http://localhost:4330`. 5초마다 파일을 다시 읽는다 |
| `video/studio/` | 웹 상황판: 화면 `web/`(홈 화면에 추가해 쓰는 웹앱. 매니페스트·서비스 워커 `sw.js`·아이콘 `icons/`), API `api/index.mjs`(Lambda `studio-api`), 비밀번호 도구 `set-password.mjs`, 배포 `deploy.sh`, 로컬 시험 서버 `dev.mjs`(`http://localhost:4331`, 메모리 DB라 실서버를 건드리지 않는다), 화면 검사 `web.test.mjs` |
| `video/tools/board.mjs` | 작업본 ↔ 웹 DB 동기화: `pull`(웹에서 바뀐 것 받기), `push`(작업본과 편 파일, 성과 회고 올리기), `status`(DB 상태와 웹 메모), `comments`(읽어 온 댓글 중 처음 보는 것만 올리기), `watch`(웹에서 새로 남긴 것이 생길 때까지 기다림), `say`(웹 「대화」에 답 남기기. 회고 글에 답하면 「회고」 탭에도 뜬다), `remove`(작업본에서 뺀 항목을 DB에서도 지우기) |

편의 상태(`episodes.json`의 `status`)는 여덟 가지다. 만들기로 한 주제는 바로 `planning`인 편이 된다(「기획 대기」 상태는 없다). 화면은 주제 → 기획 → 편집 → 업로드 → 게시됨 다섯 줄로 보여 주고, 사용자 차례인 편을 맨 위에 올린다.

| status | 화면 표시 | 뜻 | 이 상태로 바꾸는 쪽 |
|---|---|---|---|
| `planning` | 기획 중 | 구성안(사용자가 고르는 안 2~3개)이나 기획서·스토리보드·첫 화면 시안을 만들거나 고치는 중 | `video-planner` |
| `drafted` | 기획 승인 대기 | 기획서·스토리보드와 첫 화면 시안(실제 썸네일·첫 화면·첫 문장)이 다 됐다. **사용자 차례** | `video-editor`(시안을 넣은 뒤) |
| `scripted` | 편집 대기 | 사용자가 기획을 승인했다 | 메인 세션(사용자 승인 뒤) |
| `editing` | 편집 중 | 나레이션·장면·렌더·커버를 만들거나 고치는 중 | `video-editor` |
| `rendered` | 검수 대기 | 영상과 커버가 다 됐다. **사용자 차례** | `video-editor` |
| `ready` | 업로드 대기 | 사용자가 영상을 보고 승인했다. 올리라는 말을 기다린다. **사용자 차례** | 메인 세션(사용자 승인 뒤) |
| `pilot` | 파일럿 중 | 사용자가 인스타그램 앱으로 파일럿 릴스(팔로워가 아닌 사람에게 먼저 보임)를 올렸다. 해제(모두에게 공유)를 기다린다. **사용자 차례** | 사용자(웹 「파일럿으로 올렸어요」) |
| `posted` | 게시됨 | 인스타그램에 올렸다 | `video-uploader`(릴스 주소를 확인한 뒤) |

주제 후보의 상태(`topics.json`의 `status`)는 `candidate`(후보), `picked`(편으로 올림. `episode`에 그 편의 id), `dropped`(만들지 않음. `notes`에 까닭)다.

편의 칸:

| 칸 | 뜻 |
|---|---|
| `id` | 편 폴더 이름과 같다(`<두 자리 번호>-<kebab-case 주제>`) |
| `status`, `updatedAt` | 위 표의 상태와, 상태를 마지막으로 바꾼 날(`YYYY-MM-DD`) |
| `title`, `explains` | 첫 화면 질문과, 이 편이 설명하는 것 한두 문장. 자세한 것은 `script.md` |
| `keyword` | 이 편이 설명한 개념을 두세 낱말로(「마스킹」「팬텀 48V」). 웹 회고 표의 편 칸에 번호 대신 뜬다. 기획할 때 기획자가 적는다 |
| `action` | 다 본 사람이 주일에 할 일 하나(`.claude/agents/video-planner.md` 「한 편의 목표」). 없으면 `null` |
| `lessons` | 근거 레슨 원고 경로(지금 있는 파일). 레슨과 상관없는 편은 빈 목록으로 둔다 |
| `folder` | 편 폴더(`video/episodes/<id>`). 늘 있다 |
| `postedAt`, `instagramUrl` | 게시일과 릴스 주소. 게시 전에는 `null` |
| `pilotAt`, `pilotReleasedAt` | 파일럿 릴스로 올린 날과 사용자가 해제했다고 알린 날(`YYYY-MM-DD`, 웹이 적는다). `pilot`이면 `pilotAt`이 있어야 하고, `posted`가 된 뒤에도 남겨 둔다. 다른 상태에서는 칸이 없다 |
| `postApprovedAt`, `postAt`, `postFiredAt` | 웹이 적는 칸: 게시 승인한 날, 예약 게시 시각(UTC ISO), 감시가 그 예약을 알린 표시(`postAt`과 같은 값). 없으면 칸이 없거나 `null` |
| `youtubeUrl` | 유튜브 쇼츠 주소(`https://www.youtube.com/shorts/<id>`). 유튜브에 올리기 전에는 `null`. `posted`인 편에만 적는다 |
| `naverClipUrl` | 네이버 클립 주소(`https://clip.naver.com/…`). 인스타그램에 올린 편만 올리고, 올리기 전에는 칸이 없거나 `null` |
| `replaces` | 다시 만든 편이면 앞 편의 `id` |
| `hypothesis` | 이 편이 시험하는 성과 가설 id(`video/hypotheses.json`, 아래 「성과 회고」). 없으면 칸을 두지 않는다 |
| `notes` | 그 밖에 적어 둘 것 |

주제 후보의 칸은 `id`(번호 없는 kebab-case), `status`, `addedAt`, `title`(현장 질문), `why`(왜 이 주제인가), `action`, `lessons`(근거 레슨. 아직 없으면 빈 목록), `references`(주소 `url`, `platform`, `account`, 무엇을 참고할지 자기 말로 적은 `note`, 본 날짜 `checkedAt`), `episode`, 선택 칸 `hypothesis`(이 주제로 시험할 성과 가설 id), `notes`다. 항목 틀과 고치는 순서는 스킬 `video-board`에 있다.

- **JSON을 고치기 전에 `node video/tools/board.mjs pull`, 고친 뒤 `push` 한다.** 렌더·커버를 다시 만들었을 때도 push 해야 웹에 새 파일이 뜬다. 다 됐다는 답(`say --done`)은 push가 끝난 뒤에 남긴다. 겹침(양쪽에서 바뀜)이 나오면 고치지 말고 보고한다. 자세한 순서는 스킬 `video-board` 「웹 상황판과 맞추기」
- `board.mjs`와 `studio/deploy.sh`는 aws CLI 프로필 `claude-admin`을 쓴다. 자격 증명이 만료되면 push·pull·배포가 실패한다. 그 오류를 그대로 보고하고 다른 방법으로 우회하지 않는다. `deploy.sh api`는 `course` 저장소가 옆 폴더(`../course/infra/studio.yaml`)에 있어야 한다
- 웹에서 사용자가 누른 「기획 승인」·「영상 승인」은 사용자의 승인이다(pull 하면 `scripted`·`ready`가 들어온다). 「고쳐 달라」는 상태를 되돌리고 메모를 이력에 남긴다(`board.mjs status`). 「게시 승인」은 그 편의 `postApprovedAt`으로 들어오고, 메인 세션은 이를 게시 승인으로 보고 업로더를 부를 때 적어 준다
- **밖에서 휴대폰으로 시키기**: 웹 아래 입력창의 자유 명령과 편마다 남긴 승인·메모를, Mac의 메인 세션이 `board.mjs watch`(백그라운드, 토큰 없이 60초마다 DB 확인)로 받아 처리하고 `board.mjs say`로 답한다. 게시는 그 편의 「게시 승인」 버튼이 있을 때만 한다. 감시는 여러 세션이 같이 띄워도 요청 하나를 한 세션만 받는다(`claimedAt` 선점). 순서와 지킬 것은 스킬 `video-board` 「밖에서 휴대폰으로 시키기」
- **예약 게시**: 웹에서 `ready`인 편의 「예약」으로 시각을 정하면 그 편에 `postAt`(UTC ISO 시각)과 `postApprovedAt`이 같이 적힌다(예약이 곧 게시 승인이다). 「예약 취소」는 둘 다 비운다. 감시(`board.mjs watch`)가 그 시각이 지난 것을 보면 `postFiredAt`을 적고 `<편> post-due`를 출력하고 끝난다(여러 세션이 감시해도 한 세션만 받는다). 메인 세션은 `schedule` 알림이 왔을 때는 올리지 않고 `post-due`가 왔을 때 업로더를 게시 모드로 부른다. Mac의 감시가 꺼져 있으면 올라가지 않고, 다시 켰을 때 지난 예약을 바로 알린다. 감시 간격(1분)과 업로드에 걸리는 시간만큼 늦게 올라간다
- **승인 상태는 사용자만 넘긴다.** `scripted`(기획 승인)와 `ready`(영상 승인)는 사용자가 승인했다고 말한 뒤 메인 세션이 바꾼다. 서브에이전트는 이 두 상태로 바꾸지 않는다. 인스타그램 게시는 `ready`와 별도로 사용자가 그 편을 올리라고 말한 뒤에만 한다. 보통 업로더가 돌려준 게시 확인서를 보고 정한다(「새 편 만들기」 10단계)
- 게시한 편의 인스타그램·유튜브 댓글은 Aside로 읽어 JSON 배열로 만든 뒤 `node video/tools/board.mjs comments <파일|->`로 올린다. 처음 보는 댓글만 DB(`studio#comment`)에 들어가 웹의 「새 댓글」 칸에 뜨고, 사용자가 「확인」을 누르면 사라진다. 내 계정(`unmute_please_`) 글은 빠진다. 읽기만 하고 답글은 사용자가 승인한 글만 단다. 인스타그램 답글은 스킬 `instagram-reply`(`video/tools/ig-reply.mjs`)로만 단다. 웹의 「답글 달기」를 그대로 쓰면 맨 바깥 댓글로 저장된다(까닭은 스킬). 원소 모양은 `board.mjs` 맨 위 주석
- 상태가 바뀌는 작업이 끝나면 같은 작업 안에서 고치고 `updatedAt`을 오늘로 적는다. 자기 단계의 상태만 바꾼다
- 고쳐 달라는 요청이 오면 되돌린다: `drafted` → `planning`, `rendered`·`ready` → `editing`
- 겹치는 주제를 만들지 않는다. 새 주제·새 편은 `action`(주일에 할 일)이 이미 있는 것과 같은지 먼저 본다
- 다음 편은 `topics.json`의 `candidate`에서 골라 편으로 올린다(주제는 `picked`가 되고 `episode`에 편 id를 적는다). 편은 기획을 시작할 때 만든다. 줄만 세워 두는 빈 편을 만들지 않는다
- 어느 편을 만들지는 사용자가 고른다(주제 없이 불린 기획자가 하는 일은 `video-planner.md` 「순서」 1)
- `npm run test:unit`이 두 파일의 형식을 검사한다(`video/episodes.test.ts`: id 형식, 상태 이름, 레슨·폴더·기획 파일이 실제로 있는지, 상태별 필수 칸, 릴스 주소가 겹치지 않는지, 레퍼런스 주소, 화면의 상태 목록이 검사와 같은지). 화면에 빨간 알림이 뜨면 JSON이 깨졌거나 상태 이름이나 값의 꼴이 틀린 것이다
- 상태를 더하거나 이름을 바꾸면 여섯 곳을 같이 고친다: 이 표, `video/board/index.html`의 `STATUS`·`STAGES`, `video/studio/web/app.js`의 `STATUS`·`STAGES`, `video/studio/api/index.mjs`의 `MOVES`, `video/episodes.test.ts`, 스킬 `video-board`. 칸을 더하면 `video/tools/board.mjs`의 `ORDER`도 고친다
- 웹 상황판 화면(`video/studio/web/`)을 고칠 때는 `docs/reels-board-plan.md` 「웹앱」의 디자인 규칙과 사용성 규칙을 따른다(버튼을 더하면 누른 뒤 반응(보내는 중·결과 알림·되돌리기나 확인)을 같이 만든다). 인라인 스크립트·스타일을 쓰지 않고(CSP), 새 파일은 `deploy.sh`의 복사 목록과 `sw.js`의 `SHELL`에 같이 적는다. 고친 뒤 `node video/studio/dev.mjs`로 휴대폰 폭에서 눌러 보고 `npx vitest run --project unit video/studio`를 돌린 다음 `bash video/studio/deploy.sh web`으로 올린다
- 화면 서버는 `127.0.0.1`에만 열리고 `video/` 폴더를 그대로 내준다. 업로더는 이 서버로 `out/`의 영상·커버·캡션을 Aside에 넘긴다(스킬 `instagram-upload`)

## 성과 회고

게시한 편의 숫자로 가설을 세우고 다음 편으로 시험한다. `video-analyst`가 맡고, 하는 법(수집·비교·가설·제안·판정, 언제 도는지, 사용자가 정한 것)은 전부 스킬 `video-performance-review`에 있다.

- 분석가는 읽기만 하고 제안까지 한다. 무엇을 만들지는 사용자가 웹 「회고」 탭에서 고른다
- 결과는 `video/metrics.json`·`hypotheses.json`(raw)과 `video/reviews/<날짜>.md`. 커밋과 `board.mjs push`는 메인 세션이 한다
- 하루 게시 편수에 제한이 없다. 같은 날 올린 편 수는 회고 보고서에 적는다

## 환경

- Node 22.24.0(`video/.nvmrc`, nvm 기본값). 셸이 옛 버전을 쓰면 `nvm use`
- Remotion은 자체 라이선스다. 개인·3인 이하 회사·비영리는 무료다(`node_modules/remotion/LICENSE.md`, 2026-12-12 확인). 이 계정은 개인·비상업이라 무료 조건에 든다. 조건이 달라지면(광고·협찬, 4인 이상 조직) 다시 확인한다
- Remotion의 에이전트 스킬을 `~/.claude/skills`에 전역 설치하지 않는다. 스킬 설치는 사용자가 정한다
- 옛 편(01·01-v2)을 다시 렌더할 일이 있으면 그 편 폴더에서 `hyperframes@0.10.34`를 `HYPERFRAMES_NO_TELEMETRY=1`과 함께 쓴다(편의 `package.json` 스크립트). `share`·`publish`(HeyGen 서버에 올림)는 쓰지 않는다. HyperFrames 파일과 도구는 01·01-v2의 기록이므로 지우지 않는다
- Remotion 명령(`npm run check|list|render|still`)은 `video/remotion/`에서 돌린다. `check`는 루트의 `node_modules/.bin/tsc`를 쓰므로 루트에서 먼저 `npm install` 한다. 버전 고정과 명령은 스킬 `video-remotion` 「환경」

## 새 편 만들기

**사용자가 영상에 대해 정한 것은 같은 작업 안에서 그 규칙의 정본(아래 「규칙이 사는 곳」)과 그 일을 하는 서브에이전트 파일(`.claude/agents/`의 `video-scout.md`·`video-planner.md`·`video-editor.md`·`video-reviewer.md`·`video-uploader.md`·`video-analyst.md`·`post-uploader.md`)에 함께 적는다**(기획 규칙은 `video-planner.md` 한 곳, 편집 규칙은 이 문서가 아니라 스킬 `video-screen-rules`·`video-remotion`·`video-narration`·`video-render`·`video-thumbnail`에 있다). 적는 순서와 형식은 스킬 `video-edit-rules`에 있고, 편집 규칙은 `video-editor`가 관리한다.

릴스 일은 여섯 서브에이전트가 나눠 한다: 주제 조사, 기획, 편집, 렌더 뒤 검수(편집자와 따로), 업로드, 성과 회고(다시 주제 조사로 이어진다). 릴스가 아닌 게시글(인스타그램 캐러셀·스레드 글)은 일곱째 서브에이전트 `post-uploader`가 맡는다. 저마다 지킬 규칙과 스킬을 붙여 두었다. 에이전트는 `.claude/agents/`, 스킬은 `.claude/skills/`에 있다. 모두 커밋하지 않고, 사용자에게 직접 묻지 못하므로 물을 것은 마지막 답으로 돌려준다.

| 단계 | 에이전트 | 붙여 둔 스킬 | 결과 | 다음으로 넘어가는 조건 |
|---|---|---|---|---|
| 주제 조사 | `video-scout` | `video-topic-research`, `video-board` | `topics.json`의 주제 후보와 레퍼런스 | 사용자가 주제를 고른다 |
| 기획(1~2단계) | `video-planner` | `video-storyboard`, `video-screen-rules`, `video-board`(후킹은 `social`·`marketing-psychology`·`copywriting`, 윤문은 `humanize-korean`) | 구성안, 기획서 `script.md`(이론 검토 포함), 스토리보드 `storyboard.html` | 사용자가 구성안을 고른다 → 첫 화면 시안 |
| 첫 화면 시안(2단계 끝) | `video-editor` | `video-thumbnail`, `video-screen-rules`, `video-remotion` | 스토리보드 맨 위의 실제 썸네일·첫 화면·첫 문장 | 사용자가 보고 기획을 승인한다(`scripted`) |
| 편집(3~9단계) | `video-editor` | `video-screen-rules`, `video-remotion`, `video-narration`, `video-render`, `video-thumbnail`, `video-edit-rules`, `video-board` | `out/<편>/<편>.mp4`, 커버, 자체 검수 결과, 바꾼 배치와 까닭 | 자체 검수를 마친다 → 검수 |
| 검수(렌더 뒤) | `video-reviewer` | 없음(읽기만) | 걸린 것 목록(시각·근거): 나레이션·자막 한국어, 사실·수치, 기획 의도 | 걸린 것을 편집자가 고치고 `rendered` → 사용자가 영상을 승인한다(`ready`) |
| 업로드(10~12단계) | `video-uploader` | `instagram-upload`, `youtube-upload`, `naver-clip-upload`, `video-board` | 게시 확인서, 릴스·쇼츠·클립 주소 | 사용자가 확인서를 보고 게시를 승인한다(인스타그램과 유튜브 따로) |
| 게시글(릴스와 따로) | `post-uploader` | `post-upload` | `posts/<폴더>/`의 글·사진, 게시글 확인서, 게시글 주소 | 사용자가 확인서를 보고 게시를 승인한다(인스타그램과 스레드 따로) |
| 성과 회고(게시 D+1·D+7, 주간) | `video-analyst` | `video-performance-review`, `video-board` | `metrics.json` 스냅샷, `hypotheses.json` 가설, `reviews/<날짜>.md`, 다음 편 제안 | 사용자가 시험할 가설과 주제를 고른다 → 주제 조사·기획으로 |

기획(1~2단계)의 규칙·순서는 `.claude/agents/video-planner.md`(정본), 두 파일 쓰는 법은 스킬 `video-storyboard`에 있다. 편집(3~9단계)은 아래 표의 스킬, 업로드(10~12단계)는 스킬 `instagram-upload`·`youtube-upload`·`naver-clip-upload`에 있다.

### 승인 셋

사용자의 승인은 세 번이다. 넘기는 법은 위 「상황판」.

| 승인 | 상황판 | 누가 받나 |
|---|---|---|
| ① 기획 승인 | `drafted` → `scripted` | 기획자가 기획서·스토리보드를 끝내고 편집자가 첫 화면 시안을 넣은 뒤 |
| ② 영상 승인 | `rendered` → `ready` | 편집자가 끝까지 만들고 검수자 검수를 고친 뒤 |
| ③ 게시 승인 | 그 편의 `postApprovedAt` 또는 「이 편 올려」. 파일럿 편은 사용자가 앱으로 직접 올리고, 웹 「파일럿 해제했어요」가 유튜브·네이버 클립 게시 승인이다(2026-12-16) | 업로더가 게시 확인서를 돌려준 뒤(인스타그램과 유튜브 따로) |

- **편집자는 끝까지 만들고 사용자의 ② 영상 승인 한 번만 받는다. 중간에 확인을 받지 않는다**. 첫 화면 시안과 사람이 주인공인 편의 사람 시안(스킬 `video-screen-rules` 8절)은 그 앞의 ① 기획 승인에 들어간다
- **편집은 두 편까지 동시에 한다**(2026-12-15 사용자 결정. 그 전에는 한 편씩). 렌더·일레븐랩스는 그래도 한 번에 한 편만 쓰고, Aside는 병렬로 쓰고(루트 `CLAUDE.md` 「브라우저」), `Root.tsx`·`episodes.json`은 자기 편 줄만 고친다

### 공통 금지

- 커밋·푸시는 메인 세션만 한다. 서브에이전트는 하지 않는다
- 게시한 편의 폴더(편 폴더와 화면 코드)는 고치지 않는다. 커버만 고칠 수 있다(까닭과 예외는 스킬 `video-render` 「파일과 용량」)
- 실제 기기 UI·제조사 로고·스크린샷을 쓰지 않고, 다른 계정의 영상은 주제와 구성만 참고한다(스킬 `video-screen-rules` 9절)
- 영상의 사실·수치는 출처를 댄다(레슨 원고든 밖의 자료든). 광고·협찬을 넣지 않는다(루트 `CLAUDE.md` 「릴스 영상」). 레슨에 없는 용어·설명도 쓸 수 있다(2026-12-16 사용자 결정)

### 순서

1. 주제를 고르고 구성안 2~3개를 쓴다. 사용자가 하나를 고른다(기획자). 웹에 구성안 버튼이 없으므로 메인 세션이 구성안 요약을 채팅과 웹 「대화」(`board.mjs say`)로 전하고, 사용자가 고른 안을 적어 기획자를 다시 부른다
2. 고른 안으로 기획서 `script.md`와 스토리보드 `storyboard.html`을 쓴다(기획자). 편집자가 실제 썸네일·첫 화면·첫 문장을 스토리보드 맨 위에 넣고(`video-editor.md` 「첫 화면 시안」, 2026-12-17 사용자 결정) 사용자 승인(`scripted`)을 받는다
3. 나레이션과 소리를 만든다(스킬 `video-narration`)
4. 화면 코드 폴더를 만든다(스킬 `video-remotion`). **편 폴더를 비우거나 지우지 않는다**
5. 장면을 짜고 `npm run check`·`npm run list`로 검사한다(스킬 `video-remotion`)
6. 정지 화면을 보고 고친다(스킬 `video-remotion`, 기준은 스킬 `video-screen-rules`)
7. 렌더하고 `finish.sh`로 마무리한다(스킬 `video-render`)
8. 컨택트 시트로 자체 검수하고(스킬 `video-render`), 메인 세션이 검수자 `video-reviewer`를 부른다. 걸린 것을 편집자가 고친 뒤 `rendered`. 그다음 사용자가 영상을 직접 보고 듣고 검수한다
9. 커버(썸네일)는 2단계에서 승인받은 것을 쓴다. 고쳤으면 다시 찍는다(스킬 `video-thumbnail`)
10. 인스타그램에 올린다: 준비(게시 확인서) → 사용자 게시 승인 → 게시 → 기록(스킬 `instagram-upload`). 캡션은 `video-planner.md` 「캡션 틀」대로다. 첫 줄(약 125자 안)은 봉사자가 검색창에 칠 낱말이 든 질문 한 문장이다(인스타그램 검색은 캡션의 낱말을 맞춰 본다). 다 쓴 캡션은 스킬 `humanize-korean:humanize-korean`(light)으로 다듬고 수치가 그대로인지 다시 본다
11. 유튜브에 쇼츠로 올린다: `posted`인 편만, 같은 파일과 같은 설명으로, 게시 승인은 인스타그램과 따로(스킬 `youtube-upload`)
12. 네이버 클립에 올린다: `posted`인 편만, 같은 파일과 캡션으로(스킬 `naver-clip-upload`, 조사 기록 `docs/research/naver-clip.md`)

## 규칙이 사는 곳

| 무엇 | 정본 |
|---|---|
| 화면(구도·영역·색·글자·그림자·움직임·실물·3D) | 스킬 `video-screen-rules`(기획자와 편집자가 같이 본다) |
| 커버(썸네일) | 스킬 `video-thumbnail` |
| Remotion 코드, 애니메이션 규칙, 정지 화면 | 스킬 `video-remotion` |
| 나레이션, 소리, 크레딧 | 스킬 `video-narration` |
| 렌더, 자체 검수, 전·후 비교, 파일과 용량 | 스킬 `video-render` |
| 기획 | `.claude/agents/video-planner.md` |
| 렌더 뒤 검수 | `.claude/agents/video-reviewer.md` |
| 상황판 | 이 문서 「상황판」, 스킬 `video-board` |
| 성과 회고 | 스킬 `video-performance-review` |
| 업로드 | 이 문서 10~12단계, 스킬 `instagram-upload`·`youtube-upload`·`naver-clip-upload` |
| 인스타그램 댓글 답글 | 스킬 `instagram-reply` |
| 게시글(캐러셀·스레드)과 릴스·글을 가르는 기준 | 스킬 `post-upload` 1절, `.claude/agents/post-uploader.md` |
| 주제 조사 | 스킬 `video-topic-research` |
| 규칙을 적고 고치는 법 | 스킬 `video-edit-rules` |
| 편마다 배운 것 | `video/retros/<편 id>.md`(쓰는 법 `retros/README.md`, 옛 「NN편에서 배운 것」도 여기). 다음 편에도 쓸 기술 요령은 편집자가 스킬 `video-remotion`·`video-narration`·`video-render`의 「기술 요령」에 올리고, 화면에 보이는 규칙은 제안만 한다(스킬 `video-edit-rules`) |
