# 릴스 상황판 웹 이전 계획 (2026-12-12)

로컬에서만 열리던 릴스 상황판(`video/board/`, `npm run board`)을 `reels.changyeon.dev`에 올린다. 사용자만 비밀번호로 들어가고, 웹에서 승인·상태 변경까지 한다(2026-12-12 사용자 결정). 데이터는 JSON 두 파일에서 DynamoDB로 옮긴다.

## 결정한 것

| 무엇 | 결정 | 까닭 |
|---|---|---|
| 주소 | `reels.changyeon.dev` (S3 `sites/reels/`) | 공유 인프라가 `*.changyeon.dev`를 이미 받는다. DNS·인증서 작업 없음. `sound.` 아래에 두면 사이트 배포(`sync --delete`)가 상황판을 지우고, robots.txt는 숨기는 수단이 아니다 |
| API | 새 Lambda `studio-api` 하나, 경로 `/studio-api/*` | `course-api`(발표 보드·수업 도구)와 코드·권한·배포를 섞지 않는다. 고장이 나도 강의 도구에 번지지 않는다. CloudFront 캐시 동작은 4개 → 5개(정액 플랜 한도 5) |
| 데이터 | 기존 테이블 `course-live`에 `pk = studio#…` 항목으로 | 계정 무료 용량 25/25 중 남은 5를 새 테이블에 쓰지 않는다. 역할은 `dynamodb:LeadingKeys`로 `studio#*` 항목에만 닿는다 |
| 기획서·스토리보드·영상·커버 | S3 `studio/reels/` (`sites/` 밖) | `sites/` 아래는 누구나 주소만 알면 받는다. 로그인한 뒤 Lambda가 5분짜리 서명 주소를 준다 |
| 로그인 | 비밀번호 하나 → HttpOnly·Secure·SameSite=Strict 쿠키(30일) | 비밀번호는 사용자가 직접 정한다. 서버에는 scrypt 해시만 둔다. 10분에 5번 틀리면 잠근다 |
| 에이전트 | `video/tools/board.mjs`(CLI)로 DynamoDB를 직접 읽고 쓴다(AWS 프로필) | 에이전트가 비밀번호를 갖지 않는다. 바꾼 사람·시각이 이력 항목과 CloudTrail에 남는다 |
| git 기록 | 상태가 바뀔 때마다 이력 항목(누가·무엇을·언제)을 남기고, `board.mjs export`로 JSON 스냅샷을 저장소에 커밋할 수 있다 | DB로 옮기면 git diff가 사라지는 것을 메운다 |

## 구성

```
브라우저 ─ WAF ─ CloudFront ┬─ reels.changyeon.dev/*      → S3 sites/reels/ (화면만, 데이터 없음)
                            └─ /studio-api/* (캐시 안 함) → Lambda studio-api ┬─ DynamoDB course-live (studio#…)
                                                                                └─ S3 studio/reels/ (서명 주소 발급)
Mac(에이전트) ─ board.mjs ─ DynamoDB · S3 (프로필 claude-admin)
```

## 할 일

| # | 일 | 저장소 | 시간 |
|---|---|---|---|
| 1 | 인프라: `infra/studio.yaml`(Lambda·역할·함수 URL OAC), `web.yaml`에 `/studio-api/*` 동작과 `reels.` 보안 헤더(CSP·frame 금지) | course | 반나절 |
| 2 | API `studio.mjs` + 테스트: 로그인·로그아웃, 상황판 읽기, 상태 바꾸기(허용된 이동만), 승인, 메모, 파일 서명 주소 | 이 저장소 `video/studio/api/` | 반나절 |
| 3 | 옮기기: `episodes.json`·`topics.json` → DynamoDB, 개수·내용 대조 | 이 저장소 | 1시간 |
| 4 | 화면 다시 만들기: 휴대폰 먼저, 로그인 화면, 「내 차례」 승인 버튼, 기획서·스토리보드·영상 보기 | 이 저장소 `video/board/` | 하루 |
| 5 | 에이전트: `board.mjs`, 스킬 `video-board`, 에이전트 넷, `video/CLAUDE.md` 「상황판」, 형식 검사 | 이 저장소 | 반나절 |
| 6 | 구성도: 이 저장소 `infra/architecture.svg`·`.png` 새로 그림(course 그림 형식), course 구성도에 `sites/reels/`·`studio-api` 추가 | 둘 다 | 2시간 |
| 7 | 배포·검증: 로그인, 틀린 비밀번호 잠금, 로그인 없이 401, 서명 주소 만료, 휴대폰 화면, 검색 차단(noindex) | | 2시간 |

진행: 1단계 2026-12-12 완료(스택 `studio-api`, `/studio-api/*`). 2단계 2026-12-12 완료(로그인·상황판 읽기·승인·고쳐 달라·게시 승인·메모·주제 만들지 않음·파일 서명 주소, 단위 테스트 17개, 실서버에서 시험 세션으로 확인 뒤 정리). POST에는 본문 해시 머리글 `x-amz-content-sha256`이 있어야 한다(CloudFront OAC). 3~7단계 2026-12-12 완료: 항목에 `rev`·`files`를 더했고, 작업본 JSON은 그대로 두고 `video/tools/board.mjs`(pull·push·status)로 DB와 맞추기로 했다(에이전트가 고치던 방식을 바꾸지 않으려고). 첫 이전은 편 5개·주제 12개·파일 22개. 화면은 `video/studio/web/`, 배포는 `bash video/studio/deploy.sh`. 이 저장소의 인프라 그림은 `infra/architecture.svg`. 남은 일: 사용자가 비밀번호를 정하는 것(아래).

합계 약 2.5일. 1이 끝나야 2·7을 실서버에서 시험할 수 있다. 4와 5는 2의 API 모양이 정해진 뒤 따로 진행할 수 있다.

## 웹앱

2026-12-12에 화면을 설치형 웹앱(PWA)으로 다시 만들었다(사용자: 「앱을 처음 만들어 본 것 같다」). 빌드 도구 없이 HTML·CSS·JS 세 파일이고, CSP는 고치지 않았다(매니페스트와 서비스 워커는 `'self'`로 통한다).

| 파일 (`video/studio/`) | 일 |
|---|---|
| `web/index.html`·`app.js`·`app.css` | 화면. 인라인 스크립트·스타일을 쓰지 않고(CSP), 데이터의 글자는 텍스트 노드로만 넣는다 |
| `web/manifest.webmanifest`, `web/icons/` | 홈 화면에 추가하면 주소창 없이 열린다(`display: standalone`). 아이콘은 초록 바탕의 「뮤」이고 `python3 tools/make-brand.py --reels`로 만든다 |
| `web/sw.js` | 앱 껍데기(HTML·CSS·JS·글꼴·아이콘)만 캐시한다. 늘 네트워크를 먼저 쓰고 끊겼을 때만 캐시를 쓴다. `/studio-api/`·POST·다른 출처는 건드리지 않는다 |
| `deploy.sh web` | 올릴 파일 목록이 여기 있다. `version.txt`(화면 파일 해시)를 같이 올리고, 떠 있는 앱은 돌아올 때 이 값이 바뀌었으면 새로 고친다(열린 판이나 쓰던 글이 있으면 기다린다) |
| `dev.mjs` | 로컬 시험 서버(`node video/studio/dev.mjs` → `http://localhost:4331`). 진짜 API 코드를 메모리 DB로 돌리고 실서버 CSP를 그대로 붙인다. 실서버와 DynamoDB를 건드리지 않는다 |
| `web.test.mjs` | 인라인 스크립트·스타일 없음, 버튼 이름, 서비스 워커가 API를 캐시하지 않음, 껍데기 목록과 배포 목록이 맞음을 검사한다 |

디자인 규칙(화면을 고칠 때 지킨다):

- 색은 「불빛」이다. 회백 바탕, 먹색 글자와 주 버튼, 상태는 초록·노랑·빨강 점으로만. 그림자는 아래 탭 바에만 쓰고 구역은 여백과 1px 선으로 나눈다
- 글자 크기는 여섯 단계(32·22·17·15·13·11), 모서리는 4·8·12·16·24·999만 쓴다. 누르는 것은 44px 이상, 화면 아래 주 버튼은 56px
- 아래 탭 바(할 일·편·주제·대화)와 가운데 둥근 버튼(Claude에게 시키기)으로 옮겨 다닌다. 자세히 보기는 오른쪽에서 들어오는 판, 확인과 글 입력은 바텀 시트다(`confirm()`·`prompt()`를 쓰지 않는다)
- 판과 시트는 `<dialog>`이고 열 때 방문 기록을 하나 쌓는다. 닫기는 늘 뒤로 가기다(뒤로 버튼·Esc·바깥 누르기·휴대폰의 뒤로 동작이 같은 길로 닫힌다)
- 움직임은 누름 70ms, 등장 260ms, 퇴장 260ms. 「움직임 줄이기」를 켜면 끈다
- 안내 문구를 늘리지 않는다. 빈 화면에는 「뮤」와 한 줄만 둔다

확인한 것(2026-12-12): Chromium·WebKit 375px과 데스크톱 폭에서 로컬 시험 서버로 모든 버튼을 눌러 봤고, 실서버에서는 로그인 화면까지(서비스 워커 등록·캐시 10개·매니페스트·아이콘 200, CSP 오류 없음) 봤다. 실제 아이폰에 설치해 키보드·안전 영역을 보는 것은 하지 못했다.

## 비용과 공격 대비

- 늘어나는 요금 $0: Lambda·DynamoDB는 상시 무료 안, S3 저장은 정액 플랜 크레딧 5GB 안(영상 한 편 약 30MB).
- 공격 때 상한: 기존과 같다. WAF IP당 5분 3,000회, 테이블 15/15 고정(넘치면 거절), Lambda 동시 실행 계정 한도 10. 로그인은 10분 5회 잠금.
- 남는 위험: `studio-api`와 강의 도구가 테이블 용량·Lambda 동시 실행을 나눠 쓴다. 상황판 요청은 하루 수십 건이라 강의에 영향이 없다.

## 사용자가 할 것

- 비밀번호 정하기: 계획 1단계 뒤 드리는 명령을 터미널에서 직접 실행한다(비밀번호가 대화·저장소에 남지 않는다).
