# 릴스 스튜디오 분리 확정안

2026-12-17 작성. 릴스·쇼츠 제작을 이 저장소에서 떼어, 채널 10개까지 늘릴 수 있는 새 저장소로 옮기는 설계다. 아직 옮긴 것은 없다. 파일별 근거와 자세한 이동표는 [감사 기록](research/reels-studio-audit.md)에 있다.

## 1. 결론

- 저장소는 둘이다. `sound-system-lab`은 학습 사이트만, 새 비공개 저장소 `reels-studio`는 모든 채널의 릴스·쇼츠와 상황판 웹앱을 맡는다.
- 채널마다 저장소를 만들지 않는다. 공통 엔진 하나에 `channels/<채널>/` 폴더를 더한다.
- 채널을 하나 더할 때 `engine/`과 `.claude/`를 고치지 않아도 되면 성공이다.
- 실제 전환은 이미 예약한 7편이 모두 올라간 뒤, 2026-12-19 22:30(한국 시각) 이후에 한다. 복사와 시험은 그 전에 할 수 있다.
- 게시, 댓글, 성과 수치는 공식 API로 한다. 네이버 클립과 남의 게시물 조사만 브라우저로 남긴다(2026-12-17 사용자 결정, 6절).
- 한 번에 작업하는 편은 모든 채널을 합쳐 최대 2편이다(2026-12-17 사용자 결정, 5절).
- 유료 도구는 새로 구독하기 전에 지금 쓰는 일레븐랩스 안에서 먼저 시험한다(8절).

## 2. 확정한 폴더

```
reels-studio/                     비공개
├─ CLAUDE.md                      100줄 안. 채널 고르는 법, 폴더 지도, 승인 셋, 공통 금지
├─ package.json                   node_modules는 루트에 하나
├─ .claude/
│  ├─ agents/                     7개. 채널 이름·계정·말투를 적지 않는다
│  ├─ skills/                     공통 작업법 11개 + platform-{instagram,youtube,naver,threads}
│  └─ settings.json               공통 설정
├─ engine/
│  ├─ remotion/                   영상 프로젝트. 편을 자동으로 찾는다
│  ├─ kit/                        공용 화면 부품. 채널 색·캐릭터 없음
│  ├─ tools/                      동기화, 렌더 마무리, 새 편 만들기, 게시 준비
│  ├─ publish/                    예약 게시, 댓글, 성과 수치. 플랫폼마다 파일 하나
│  ├─ studio/                     상황판 웹앱(reels.changyeon.dev)
│  └─ tests/                      모든 채널 폴더를 돌며 검사
├─ channels/
│  └─ unmute/
│     ├─ channel.json             도구가 읽는 값
│     ├─ CHANNEL.md               에이전트가 읽는 글
│     ├─ decisions.md             사용자가 정한 것과 날짜
│     ├─ episodes.json  topics.json  metrics.json  hypotheses.json
│     ├─ kit/  brand/  research/  reviews/  posts/
│     └─ episodes/<편>/           기획서, 스토리보드, 화면 코드, 커버, 소리, 회고
└─ out/<채널>/<편>/               렌더 결과. Git에 넣지 않는다
```

### 채널 파일 셋

| 파일 | 담는 것 | 읽는 쪽 |
|---|---|---|
| `channel.json` | 계정 이름과 고유 번호, 나레이션 음성, 시리즈 색, 해시태그, 쓰지 않는 낱말, 게시할 곳, Aside 프로필 번호, 비밀값의 이름 | 도구 |
| `CHANNEL.md` | 대상, 말투, 그림체, 커버 기준, 캡션 틀, 조사할 곳, 믿을 근거 | 에이전트 |
| `decisions.md` | 사용자 말 그대로, 날짜, 바뀐 규칙 | 규칙이 부딪칠 때 |

비밀번호와 토큰은 적지 않는다. AWS Secrets Manager에 두고 `channel.json`에는 그 이름만 적는다.

## 3. 왜 이렇게 정했나

널리 쓰이는 저장소와 운영 사례에서 가져온 것과 가져오지 않은 것이다.

| 본 것 | 가져온 것 | 가져오지 않은 것 |
|---|---|---|
| [OpenMontage](https://github.com/OpenMontageInc/OpenMontage) | 자체 스킬과 외부 스킬 나누기, 승인 없으면 멈추기, 경로 기준을 한곳에 두기 | 단계별 YAML과 체크포인트 파일. 지금 편 상태표로 충분하다 |
| [YoutubeAutomation](https://github.com/hasandolmaci/YoutubeAutomation) | `channels/<id>/` 설정 폴더, 올리기 전 계정 확인 | 첫 채널만 루트에 두기. 그 저장소가 겪은 경로 문제다. 우리는 첫 채널도 `channels/`에 넣는다 |
| [claude-faceless-shorts-creator](https://github.com/hassancs91/claude-faceless-shorts-creator) | 채널 스타일 문서 하나, 편 목록 자동 생성, 휴대폰 크기 화면 검사 | 채널 하나를 전제한 구조 |
| [claude-shorts-pipeline](https://github.com/CarlosA49/claude-shorts-pipeline) | 만드는 쪽과 검수하는 쪽 나누기. 우리도 이미 이렇게 한다 | 제작 단계마다 따로 두는 설정 파일 |
| [MoneyPrinterTurbo](https://github.com/harry0703/MoneyPrinterTurbo) | 없음 | 대본에서 영상까지 한 번에 찍어 내는 방식. 채널 개념이 없다 |

- 채널 10개를 오래 운영한 1차 기록은 찾지 못했다. 그래서 둘째 채널로 구조를 먼저 시험한다.
- 유튜브는 틀로 찍어 낸 반복 콘텐츠를 수익화 대상에서 뺀다. 채널마다 색만 바꾸지 않고 구성과 연출, 말투까지 다르게 둔다. 그래서 `CHANNEL.md`에 이 셋을 모두 적는다.
- Claude Code 문서에는 하위 폴더의 `CLAUDE.md`를 서브에이전트가 자동으로 읽는지 나와 있지 않다. 그래서 `CHANNEL.md`라는 이름으로 두고 에이전트가 직접 읽게 한다.

## 4. 에이전트와 스킬의 흐름

큰 흐름은 지금과 같다. 호출할 때마다 첫 줄에 채널과 편을 적는 것이 달라진다.

```
조사 → [주제 고르기] → 기획 → [기획 승인] → 편집 ⇄ 검수 → [영상 승인]
     → 게시 준비 → [게시 승인·예약] → 게시 프로그램(인스타그램·유튜브·스레드)
     → 네이버 클립(브라우저) → 수치 수집(프로그램) → 성과 분석 → 조사
```

대괄호는 사용자가 정하는 곳이다. 모든 단계는 메인 세션을 거치고, 서브에이전트끼리 직접 넘기지 않는다.

| 에이전트 | 지금 먼저 싣는 양 | 바꿀 것 |
|---|---|---|
| 편집자 | 138 KB | 커버와 기술 요령은 필요할 때만 읽는다. 약 83 KB(계산값) |
| 기획자 | 91 KB | 기획 규칙을 에이전트 파일에서 스킬 `plan`으로 옮긴다 |
| 업로더 | 85 KB | 게시 준비와 네이버만 맡는다. 네이버는 약 28 KB(계산값) |
| 분석가·조사자 | 49·41 KB | 메인 세션만 쓰는 감시 규칙 12 KB를 뺀다. 분석가는 모아 둔 수치를 해석만 한다 |
| 게시글 담당 | 20 KB | 스레드·캐러셀 규칙을 플랫폼 스킬로 옮긴다 |
| 검수자 | 6 KB | 그대로 둔다 |

공통 스킬은 `board`, `orchestrate`, `plan`, `narration`, `remotion`, `screen`, `cover`, `render`, `learn`, `research`, `performance` 11개다. 플랫폼 스킬에는 글자 수 같은 제한과 캡션·답글 규칙만 둔다. 화면을 누르는 순서는 네이버에만 남는다. 밖에서 들인 스킬은 실제로 부르는 것만 옮긴다.

## 5. 이번에 같이 고칠 것

| 지금 | 새 구조 |
|---|---|
| 한 편이 여섯 곳에 흩어져 있다 | 사람이 쓴 것은 편 폴더 하나에 모은다 |
| 편을 만들 때마다 `Root.tsx`를 손으로 고친다 | 폴더에서 편을 자동으로 찾는다. 임시 폴더 실험에서 영상 25개와 커버 25개를 모두 찾았다 |
| 채널 B의 동기화가 채널 A의 웹 영상을 지운다(`board.mjs:301-304`) | DB 키와 S3 폴더를 채널별로 동시에 나눈다 |
| 같은 번호의 편끼리 화면 색이 섞인다 | 렌더할 때 그 편만 불러온다 |
| 편 상태 목록이 여섯 곳에 적혀 있다 | 파일 하나를 화면·API·시험이 같이 읽는다 |
| 게시 전 확인을 글로만 시킨다 | 게시 프로그램이 계정, 승인, 승인한 파일과 같은지, 중복 게시를 검사한다. 하나라도 어긋나면 올리지 않는다 |
| Mac에서 감시가 꺼지면 예약 게시가 멈춘다 | 예약을 AWS에서 실행한다. Mac이 꺼져 있어도 올라간다 |
| 네이버 프로필 원본이 Git에서 빠져 있다 | 옮기기 전에 `brand/`로 먼저 복사한다 |

채널을 나누는 데는 새 AWS 자원이 필요 없다(템플릿 코드 기준). 게시 프로그램에는 새 자원이 든다(6절). 배포된 권한이 템플릿과 같은지는 전환 전에 확인한다.

### 메모리와 렌더

이 Mac(M4, 코어 10개, 메모리 16GB)에서 쟀다(2026-12-17, 1440×2560 전체 렌더). 시간에는 묶기(약 3초)와 음량 마무리(약 9초)가 들어 있지 않다.

| 방식 | 메모리 최고 | 시간 |
|---|---|---|
| 28편, 탭 5개(지금 기본값) | 3.2GB | 50초 |
| 28편, 탭 3개 | 2.3GB | 63초 |
| 24편과 28편을 차례로, 탭 5개 | 3.2GB | 99초 |
| 24편과 28편을 같이, 탭 3개씩 | 합쳐 4.6GB 이하 | 83초 |

- 렌더는 탭 3개로 고정한다(`Config.setConcurrency(3)`). 두 편이 겹쳐도 메모리가 남는다.
- 렌더 도구에 자리를 둘만 둔다. 셋째 렌더는 앞의 것이 끝날 때까지 기다린다. 일레븐랩스는 지금처럼 한 번에 한 편만 쓴다.
- 작업 중인 편은 에이전트가 붙어 있는 편을 센다. 승인을 기다리거나 예약만 된 편은 세지 않는다. 넘치는 요청은 온 순서대로 기다린다.
- Aside가 메모리를 약 2GB 쓴다. 게시와 수치를 API로 옮기면 네이버와 조사 때만 켜면 된다.
- Blender MCP는 세션마다 60~80MB를 쓴다. 3D를 만드는 채널에서만 켠다.
- `video/remotion/node_modules/.cache`(831MB)는 옮기지 않는다. 다시 만들어진다.

**Rust로 다시 짜지 않는다.** 렌더 메모리 3.2GB 가운데 2.7GB를 화면을 그리는 Chrome이 쓴다. Remotion의 합성기와 코드를 묶는 rspack은 이미 Rust다. 상황판 API는 메모리 약 150MB에 평균 0.11초라 바꿔도 체감할 차이가 없다. 10채널이 주 3편씩 올려도 렌더는 한 주에 30분쯤이다.

### 상황판 서버와 감시

DB는 초당 15까지 읽을 수 있고 강의 도구와 나눠 쓴다. 지금 구조에 채널 10개를 그대로 얹으면 웹 화면 하나가 초당 약 20, 감시가 약 8을 읽어 한도를 넘는다(지금 값에 10을 곱한 계산).

| 지금(실측) | 새 방식 |
|---|---|
| 감시가 1분마다 50.5를 읽는다. 최근 이력 40건만 쓰는데 762건을 다 읽는다(`board.mjs`의 `--max-items`) | 채널마다 바뀐 횟수만 적은 작은 표를 먼저 본다. 바뀐 채널만 읽고, 이력은 `--limit`로 자른다. 바뀐 것이 없으면 1 이하다 |
| 웹이 20초마다 약 41을 읽는다. 바뀐 것이 없어도 다 읽은 뒤에 판단한다 | 같은 표를 먼저 본다. 첫 화면은 모든 채널의 「내 차례」만 받고, 채널과 회고는 열 때 받는다 |
| 감시가 Claude 세션과 같이 꺼지고, 꺼진 것을 바로 알 수 없다 | 감시가 5분마다 살아 있다고 적고, 웹에 「감시 켜짐·꺼짐」을 늘 보여 준다 |
| 감시 세션을 사람이 켠다 | 매일 아침 예약 작업이 새 세션을 열어 감시를 켠다. 새 감시가 뜨면 옛 감시는 스스로 끝난다 |
| 성과 수치 80건이 DB 항목 하나에 들어 있다. 항목 하나는 400KB까지라, 하루 25건쯤 쌓이는 지금 속도면 3주 안팎에 저장이 막힌다 | 잰 것 하나를 항목 하나로 나눈다 |
| 댓글 확인에 하루 두 번 Claude와 Aside를 쓴다 | 프로그램이 API로 모은다. 새 댓글이 있을 때만 Claude가 읽는다 |
| Lambda 동시 실행이 계정 전체에 10이다. 닷새 동안 661번 거절됐다(12-16 배포 뒤 하루는 9번) | 한도를 1,000으로 올려 달라고 신청하고, 함수마다 상한을 둔다. 상황판 10, 게시 1 |

- 감시는 모든 채널에 하나만 켠다. 간격은 1분 그대로 둔다.
- 작은 표는 DB에 쓰는 공용 함수 한 곳에서만 올린다. 빠뜨리면 웹이 옛 화면을 보여 주므로 시험으로 막는다.
- 동시 실행 10은 공격을 받았을 때 요금을 막는 상한이기도 하다. 그래서 한도를 올릴 때 강의 도구 함수에도 상한 10을 같이 건다. 함수별 상한은 [요금이 없고](https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html), 계정 한도에서 [100을 남겨야](https://docs.aws.amazon.com/lambda/latest/dg/configuration-concurrency.html) 걸 수 있어 지금 한도로는 걸 수 없다.
- 매일 아침 예약 작업이 연 세션이 감시가 끝날 때 다시 깨어나는지는 시험하지 않았다.

## 6. 공식 API로 바꾸기

지금은 게시 18편, 댓글, 성과 수치를 모두 브라우저로 한다.

| 하는 일 | 새 방식 |
|---|---|
| 인스타그램 게시 | 공식 API. 커버, 캡션, AI 표시를 같이 넣는다 |
| 유튜브 쇼츠 게시 | 공식 API. AI 표시를 같이 넣는다 |
| 스레드 글 | 공식 API |
| 댓글 모으기, 기본 댓글, 승인한 답글 | 공식 API. 답글은 지금처럼 사용자가 승인한 글만 단다 |
| 성과 수치 | 공식 API. 인스타그램 평균 시청 시간과 3초 안에 넘긴 비율이 새로 들어온다 |
| 네이버 클립 | Aside. 공식 업로드 API를 찾지 못했다 |
| 남의 게시물 조사 | Aside |

### 인스타그램 연결 방식: Unified Login

Meta의 [공식 문서](https://developers.facebook.com/documentation/instagram-platform/overview)에 있는 연결 방식 셋 가운데 [Unified Login](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login)을 쓴다.

| 기준 | Unified Login | Instagram Login | Facebook Login |
|---|---|---|---|
| Meta의 권장 | 새로 만드는 앱. 새 기능도 여기에만 나온다 | 이미 쓰던 앱 | 이미 쓰던 앱 |
| 게시·댓글·수치 | 모두 된다 | 모두 되지만 일부 수치가 빠진다 | 모두 된다 |
| 계정 10개 | 같은 비즈니스 포트폴리오에 있으면 토큰 하나 | 계정마다 토큰 하나 | 계정마다 Facebook 페이지 |
| 토큰 기한 | 설정에서 정한다. 기본은 만료 없음 | 60일마다 갱신 | 토큰 종류에 따라 다르다 |
| 따로 필요한 것 | 비즈니스 포트폴리오 | 없음 | Facebook 페이지 |

- 본인이 소유하거나 관리하는 계정만 쓰면 [앱 심사가 필요 없다](https://developers.facebook.com/documentation/instagram-platform/app-review).
- 권한은 `instagram_basic`, `instagram_content_publish`, `instagram_manage_comments`, `instagram_manage_insights` 넷만 남긴다. 기본 구성에 들어 있는 광고 권한은 뺀다. 메시지 권한은 필수로 묶여 있다고 적혀 있어, 뺄 수 있는지 앱 화면에서 본다.
- 해시태그 검색은 심사가 따로 필요하다. 조사는 Aside로 계속한다.
- 토큰 하나가 모든 채널을 움직이므로, 새면 모든 채널이 위험하다. 게시 함수 밖에서는 읽지 못하게 한다.

### 인스타그램 파일 규격

지금 파일을 [릴스 규격](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media)과 맞춰 봤다(28편).

| 항목 | 규격 | 지금 | 할 일 |
|---|---|---|---|
| 영상 | H.264, 가로 1920 이하, 23~60fps, 25Mbps 이하 | H.264, 1440×2560, 30fps, 6.8Mbps | 없음 |
| 길이·크기 | 3초~15분, 300MB 이하 | 93초, 81MB | 없음 |
| 소리 | AAC 128kbps | AAC 195kbps | 128kbps로 바꾼다 |
| 파일 구조 | 편집 목록(edit list) 없음 | 있음 | 없앤다 |
| 커버 | JPEG, 8MB 이하 | PNG | JPEG로 바꾼다 |

세 가지는 게시 준비 도구가 한 번에 바꾼다. 28편으로 시험하니 영상을 다시 압축하지 않고 1초 걸렸고, 평균 음량은 -14.0 LUFS 그대로였다. 변환한 파일에는 승인한 원본의 해시를 같이 적는다.

### 게시 프로그램

```
웹에서 예약(= 게시 승인) → DB → AWS가 1분마다 확인 → 검사 넷 → 게시 → 주소 기록 → 기본 댓글
```

- 검사 넷은 계정, 승인, 승인한 파일과 같은지, 이미 올렸는지다.
- 1분마다 편 전체를 읽지 않는다. 예약만 모은 목록을 따로 두고 그것만 본다.
- 게시가 됐는지 알 수 없으면 다시 올리지 않는다. 실제 게시물을 먼저 찾아보고, 그래도 모르면 상황판에 알린다.
- 상황판 API와 함수·권한을 나눈다. 토큰은 게시 함수만 읽는다.
- 새로 만들 AWS 자원은 함수 하나, 1분 예약 하나, 비밀 몇 개다. 인스타그램은 모든 채널에 하나, 유튜브는 채널마다 하나로 잡는다. 예약 실행은 한 달 약 43,000번이라 [무료 한도](https://aws.amazon.com/eventbridge/pricing/) 안이다. 비밀은 개수만큼 월 요금이 붙으므로 만들기 전에 금액을 확인한다.
- 영상은 시간이 지나면 닫히는 S3 서명 주소로 넘긴다. 파일을 공개로 열어 두지 않는다.
- 인스타그램 수치는 최대 48시간 늦을 수 있다. 첫 수치는 잰 시각과 함께 적고 이틀 뒤에 한 번 더 읽는다.
- 자원은 `course` 저장소의 `infra/studio.yaml`에 더한다.

### 사용자가 직접 할 일

1. 휴대폰 앱에서 인스타그램 계정이 프로 계정(비즈니스·크리에이터)인지 본다. API는 프로 계정만 된다.
2. Meta 비즈니스 포트폴리오를 만들고 인스타그램 계정을 넣는다. 그 포트폴리오 소유로 개발자 앱을 만들고, 사용 사례 「Manage messaging & content on Instagram」의 「API setup with Unified login」에서 계정을 연결한다.
3. Google Cloud에서 YouTube Data API와 YouTube Analytics API를 켜고 채널을 연결한다. 앱 상태는 「프로덕션」으로 둔다. 「테스트」에 두면 연결이 7일마다 끊긴다.
4. 받은 토큰은 AWS Secrets Manager에 직접 넣는다. 채팅이나 저장소에는 붙이지 않는다.

Google 문서는 사용자 100명 미만인 개인용 앱은 심사 대상이 아니라고 한다. 연결할 때 경고 화면은 나온다.

## 7. 옮기는 순서

| 단계 | 할 일 | 끝난 기준 |
|---|---|---|
| 1. 복사 | 비공개 저장소를 만들고 지금 채널을 `channels/unmute/`로 복사한다. Git 이력은 옮기지 않는다 | 편 25개가 잡히고, 28편 화면이 지금과 같고, 한 편이 끝까지 렌더된다 |
| 2. API 읽기 | 사용자가 앱을 연결하면 수치와 댓글 읽기부터 붙인다. 게시 기능은 꺼 둔다 | 이미 올린 18편의 시청 시간이 들어오고, 조회수가 화면 값과 맞는다 |
| 3. 채널 분리 | 에이전트·스킬·도구에서 채널 고유의 말을 뺀다 | `engine`과 `.claude`에서 `unmute`, `뮤트`, `교회`, `X32`를 찾으면 0줄 |
| 4. 전환 | 12-19 22:30 이후 DB·S3를 채널별로 복사하고, 읽는 방식을 바꾼(5절) 웹앱과 감시를 배포한다. 데스크톱 예약 작업 둘도 바꾼다 | 편·주제·댓글 수가 앞뒤로 같다. 바뀐 것이 없을 때 감시와 웹이 한 번에 1 이하로 읽는다 |
| 5. API 게시 | 그다음 승인된 편부터 API로 올린다. 브라우저 방식은 세 편이 잘 올라갈 때까지 남겨 둔다 | 커버, 캡션, AI 표시, 계정이 맞고 같은 편이 두 번 올라가지 않는다 |
| 6. 정리 | 이 저장소에서 릴스 파일을 지운다 | 사이트 빌드와 시험이 통과한다 |
| 7. 둘째 채널 | 새 채널로 한 편을 끝까지 만든다 | `engine`을 고치지 않았다. 고쳤다면 그 자리를 다시 나눈다 |

- 7단계를 마친 뒤 셋째 채널부터 늘린다.
- 1·3단계와 2단계는 서로 기다리지 않는다.
- 새 채널에서는 자동 좋아요를 켜지 않는다. 지금 방식은 한 번에 20분이라 10채널이면 200분이 걸려 6시간 주기의 절반을 넘고, 계정 제한 위험도 채널 수만큼 는다.
- 이 저장소는 공개다. 6단계에서 파일을 지워도 기획서와 성과 자료는 Git 이력에 남는다.

### 남는 브라우저 일: Aside

네이버 클립과 조사에 쓴다. Ego lite와 견줘 골랐다(2026-12-17).

| 기준 | Aside | Ego lite |
|---|---|---|
| 인스타그램 | 지금 릴스를 올리고 있다 | 로그인이 막혀 되풀이된다는 [신고](https://github.com/citrolabs/ego-lite/issues/376)가 열려 있다 |
| 채널별 계정 | 명령마다 `--profile`로 고른다. 프로필마다 쿠키와 저장소가 [따로다](https://docs.aside.com/help/developers) | 프로필은 있지만 하나로 묶어 두는 설정이 [아직 없다](https://github.com/citrolabs/ego-lite/issues/712) |
| Claude 한도 | 지금 기본 모델은 Claude Opus 5.5다. 작업마다 Aside 자체 모델(`normal`·`instant`)로 바꿀 수 있다 | Claude Code가 직접 조작하므로 Claude 사용량이 든다 |
| 값 | 무료 한도가 있고 Pro는 월 $20 | 개인은 무료 |
| 바꾸는 일 | 없음 | 에이전트·스킬·도구 등 20개 파일을 고친다 |

- 네이버 클립을 올리는 채널만 Aside 프로필을 따로 만들고, 번호를 `channel.json`에 적는다. 로그인은 사용자가 한 번씩 한다. 프로필을 나눠 올리는 것은 아직 시험하지 않았다.
- 업로더는 화면의 계정 이름이 `channel.json`과 같은지 확인하고, 다르면 멈춘다.
- 읽기만 하는 조사는 Aside 자체 모델로 돌려 품질을 견줘 본다. 괜찮으면 Claude 한도를 아낀다.
- Ego lite는 로그인이 필요 없는 대량 조사에서 Aside가 느리거나 한도에 걸릴 때 다시 본다.

## 8. 유료 도구 후보

### 먼저 알아 둘 것

지금 쓰는 일레븐랩스 스타터에 나노바나나, Kling, Seedance, Veo가 이미 들어 있다. 같은 모델을 쓰려고 다른 서비스를 또 구독할 필요가 없다.

| 부족한 점 | 근거 | 맞는 도구 |
|---|---|---|
| 사람 그림 | 세 번 퇴짜를 맞았다 | 나노바나나로 사람 원화를 만들고 Remotion에서 움직인다 |
| 배경과 그림자가 평평함 | 「너무 플랫하게 느껴져」 | 나노바나나로 배경 원화를 만든다 |
| 실사 장면이 없음 | 지금은 모션그래픽만 만든다 | Seedance·Kling의 짧은 장면. 실사 채널을 열 때만 |
| 인스타그램 시청 시간 | 수집한 40건 모두 비어 있다 | 공식 API. 구독료 없음 |
| 10개 계정에 올리기 | 브라우저 프로필 하나만 쓴다 | 공식 API. 구독료 없음 |

그래프, 신호 흐름, 믹서 조작부는 계속 코드로 그린다. 생성 모델은 손잡이 수와 글자를 틀릴 수 있다.

### 추천 순서

| 순위 | 후보 | 값 | 판단 |
|---|---|---|---|
| 1 | 지금 일레븐랩스로 시험 | 추가 구독 없음 | **바로 한다.** 나노바나나 3은 1K 한 장에 약 204크레딧($0.04), Seedance 2.5는 720p 5초에 5,780크레딧($1.16)이다. 이미지 50장과 영상 10개까지는 반값이다 |
| 2 | 일레븐랩스 Creator | 월 $22, 121,000크레딧 | **시험이 통과하고 크레딧이 모자랄 때 올린다.** 나레이션과 그림을 한곳에서 쓴다 |
| 3 | Higgsfield Starter | 월 $19, 270크레딧 | **실사·시네마틱 채널을 열 때 한 달만 써 본다.** Claude Code에서 쓰는 공식 CLI가 있다. 모델은 일레븐랩스와 많이 겹친다 |
| 보류 | Gemini API | 나노바나나 2.1 한 장 1K 약 $0.034 | 일레븐랩스와 값 차이가 작다. 이미지를 한꺼번에 많이 만들 때 다시 본다 |
| 보류 | Splice | 월 $12.99 | 예시 소리에 쓸 수 있지만, 소리만 따로 들려주는 사용이 허용되는지 확인하지 못했다 |

예약 게시 서비스와 자동 영상 제작 서비스는 사지 않는다. 앞의 것은 공식 API와 상황판으로 되고, 뒤의 것은 채널이 서로 비슷해진다.

채널 10개가 주 3편씩 올리면 한 달 약 130편이다. 나레이션을 편당 200크레딧, 그림을 편당 2장으로 잡으면 약 79,000크레딧이라 Creator 안에 든다. 나레이션 값은 지금 반값 할인이 들어간 것이라, 할인이 끝나면 약 105,000크레딧이 된다.

### 시험 방법

1. 이미 만든 편에서 사람 장면 하나, 배경 하나, 커버 하나를 고른다.
2. 이미지 10장과 5초 영상 2개를 만든다. 반값 기준 약 6,800크레딧이다.
3. 지금 그림과 나란히 놓고 사용자가 고른다.
4. 고른 것만 채널 규칙에 넣는다. 「AI 영상 생성은 쓰지 않는다」는 앞선 조사 결론을 사람·배경에 한해 바꾸는 일이라 사용자 승인이 필요하다.

생성한 그림을 쓴 편은 올릴 때 플랫폼마다 AI 표시 대상인지 확인한다.

### 도구보다 먼저 닿는 한도

2026-12-17 오후 현재 Claude 주간 한도를 46% 썼고, 한 주는 38%쯤 지났다. 이 속도면 주말 전후로 한도에 닿는다. 이번 조사에 쓴 몫도 들어 있다. 채널 10개는 지금 하루 편 수를 그대로 곱하지 않고, 채널마다 주 2~3편으로 나눠야 한다. 4절에서 읽는 양을 줄이는 일이 그림 도구보다 급하다.

## 9. 확인하지 못한 것

- 인스타그램 계정이 프로 계정인지. 웹에서 수치가 보이므로 그럴 것으로 본다.
- 규격에 맞춘 파일을 인스타그램 API가 실제로 받는지와, S3 서명 주소를 읽어 가는지. 5단계 첫 게시에서 본다.
- 앱 화면에서 바로 만든 토큰도 만료가 없는지. 만료가 있으면 연결 화면을 한 번 거쳐 받는다.
- 포트폴리오 하나에 인스타그램 계정을 10개까지 넣을 수 있는지.
- 유튜브 채널이 여럿일 때 연결 화면에서 채널을 고르는 방식과, 스레드 토큰의 유효 기간.
- 새 폴더 깊이 그대로의 전체 렌더와 음량 마무리. 실험은 정지 화면과 길이까지만 봤다.
- 배포된 AWS 권한과 DB·S3의 실제 내용.
- 생성 그림의 품질. 비용만 조회했고 아무것도 만들지 않았다.
- Higgsfield와 Splice의 결제 화면. 값은 검색 결과로 확인했으니 결제 전에 공식 화면을 다시 본다.
- Reddit, X, 스레드, 유튜브 영상 속 경험담. 접근이 막혀 공개 웹 문서만 봤다.

## 출처

2026-12-17에 봤다.

- 게시와 수치: [Instagram Platform 개요](https://developers.facebook.com/documentation/instagram-platform/overview), [Unified Login 시작](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started), [Unified Login 토큰](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/authentication), [비즈니스용 로그인과 토큰 기한](https://developers.facebook.com/documentation/facebook-login/facebook-login-for-business), [Instagram 게시](https://developers.facebook.com/documentation/instagram-platform/content-publishing), [Instagram 수치](https://developers.facebook.com/documentation/instagram-platform/reference/instagram-media/insights), [Instagram 댓글](https://developers.facebook.com/documentation/instagram-platform/comment-moderation.md), [YouTube 업로드](https://developers.google.com/youtube/v3/docs/videos/insert), [YouTube 변경 기록](https://developers.google.com/youtube/data/revision_history), [YouTube 시청 수치](https://developers.google.com/youtube/analytics/metrics), [Google 앱 심사 예외](https://support.google.com/cloud/answer/13464323), [Google 앱 상태와 7일 만료](https://support.google.com/cloud/answer/15549945?hl=en), [Threads 게시](https://developers.facebook.com/docs/threads/posts)
- 가격: [일레븐랩스](https://elevenlabs.io/pricing), [Higgsfield](https://higgsfield.ai/blog/higgsfield-pricing-explained), [Gemini API](https://ai.google.dev/gemini-api/docs/pricing), [Splice](https://splice.com/plans)
- 연결: [Higgsfield와 Claude](https://higgsfield.ai/creator-hub/help-center/integrations/how-do-i-connect-higgsfield-to-ai-agent)
