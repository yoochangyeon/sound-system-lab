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

## 비용과 공격 대비

- 늘어나는 요금 $0: Lambda·DynamoDB는 상시 무료 안, S3 저장은 정액 플랜 크레딧 5GB 안(영상 한 편 약 30MB).
- 공격 때 상한: 기존과 같다. WAF IP당 5분 3,000회, 테이블 15/15 고정(넘치면 거절), Lambda 동시 실행 계정 한도 10. 로그인은 10분 5회 잠금.
- 남는 위험: `studio-api`와 강의 도구가 테이블 용량·Lambda 동시 실행을 나눠 쓴다. 상황판 요청은 하루 수십 건이라 강의에 영향이 없다.

## 사용자가 할 것

- 비밀번호 정하기: 계획 1단계 뒤 드리는 명령을 터미널에서 직접 실행한다(비밀번호가 대화·저장소에 남지 않는다).
