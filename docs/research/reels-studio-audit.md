# 릴스 제작 시스템 감사 (저장소 나누기 전)

- 대상: `/Users/yoochangyeon/repository/sound-system-lab` (커밋 `ea204c0`, 2026-12-17). 읽기만 했다. 저장소·AWS·Git은 건드리지 않았다
- 크기는 `wc -c` 실측이다. ENGINE/CHANNEL/PLATFORM 비율은 절마다 눈으로 매긴 **어림값**이다(±5%p쯤으로 본다)
- 실험은 스크래치 폴더에서만 했다(부록 A)

## 0. 먼저 볼 것

1. **지금 옮기면 안 되는 것이 있다.** 승인된 예약 게시 7편이 걸려 있다: 23편 오늘 18:00, 20편 12-18 06:30, 24편 12-18 12:00, 26편 12-18 19:00, 25편 12-19 10:00, 27편 12-19 18:00, 28편 12-19 22:30(모두 KST, `video/episodes.json`의 `postAt`). 예약은 이 저장소에서 도는 `board.mjs watch`가 알린다. DB 키·S3 경로·감시를 바꾸는 일은 **12-19 22:30 게시와 뒤따르는 유튜브·네이버 게시가 끝난 뒤**에 한다. 문서·코드를 새 저장소에 준비하는 일은 그 전에 해도 된다
2. **규칙 문서 360 KB 가운데 63%(227 KB)가 공통, 20%(71 KB)가 채널, 17%(61 KB)가 플랫폼이다.** 채널 내용은 한곳에 모여 있지 않고 26개 파일 전부에 섞여 있다. 진하게 섞인 것은 `video-thumbnail`(채널 57%), `video-screen-rules`(47%), `video-scout`(35%), `video-planner`(32%), `video-editor`(25%)다
3. **지금 구조로 둘째 채널을 켜면 첫 채널의 파일이 지워진다.** `video/tools/board.mjs:301-304`는 `studio/reels/out/` 아래 `/web/` 파일 가운데 자기 편 목록에 없는 것을 모두 지운다. DB 칸만 나누고 S3 경로를 그대로 두면 채널 B의 `push`가 채널 A의 웹 영상을 지운다
4. **「편 = 폴더 하나」는 기술적으로 된다.** 실제 25편을 `channels/unmute/episodes/<편>/`에 모으고 `Root.tsx`를 110줄 → 17줄(`require.context`)로 바꿔 돌렸다. 영상 25개·커버 25개가 모두 잡혔고 길이도 맞았다. 조건은 `node_modules`를 저장소 루트에 두는 것 하나다
5. **편집자는 일을 시작하기 전에 약 402 KB를 읽게 되어 있다**(28편 기준), 기획자는 약 534 KB다. 이 가운데 다시 볼 일이 거의 없는 것(끝난 주제 77 KB, 게시한 편 50 KB, 메인 세션 전용 감시 규칙 12 KB)이 크다

## 1. 분류: 파일별 · 절별

분류 뜻: **ENGINE** 어느 채널이나 같은 것 · **CHANNEL** 음향 채널의 주제·말투·색·계정·음성 · **PLATFORM** 인스타그램·유튜브·네이버·스레드의 화면과 제한. 한쪽이 85% 이상이면 그 이름, 아니면 MIXED다.

### 1.1 파일별 합계

| 파일 | B | E % | C % | P % |
|---|---|---|---|---|
| `video/CLAUDE.md` | 27,577 | 83 | 8 | 9 |
| `video-analyst.md` | 7,258 | 82 | 9 | 9 |
| `video-editor.md` | 13,848 | 73 | 25 | 2 |
| `video-planner.md` | 35,460 | 63 | 32 | 4 |
| `video-reviewer.md` | 5,640 | 83 | 17 | 0 |
| `video-scout.md` | 7,454 | 61 | 35 | 4 |
| `video-uploader.md` | 12,902 | 47 | 18 | 36 |
| `post-uploader.md` | 5,963 | 62 | 19 | 19 |
| `video-board` | 22,708 | 92 | 4 | 4 |
| `video-edit-rules` | 10,020 | 97 | 3 | 0 |
| `video-narration` | 13,648 | 76 | 24 | 0 |
| `video-performance-review` | 19,305 | 61 | 9 | 30 |
| `video-remotion` | 25,003 | 85 | 15 | 0 |
| `video-render` | 15,305 | 95 | 4 | 1 |
| `video-screen-rules` | 22,738 | 49 | 47 | 4 |
| `video-screen-rules/special.md` | 3,966 | 53 | 47 | 0 |
| `video-storyboard` | 10,378 | 85 | 10 | 4 |
| `video-thumbnail` | 14,483 | 26 | 57 | 17 |
| `video-topic-research` | 10,603 | 61 | 28 | 11 |
| `instagram-upload` | 25,022 | 36 | 10 | 54 |
| `youtube-upload` | 19,620 | 21 | 15 | 64 |
| `naver-clip-upload` | 4,339 | 5 | 17 | 77 |
| `post-upload` | 13,564 | 49 | 17 | 34 |
| `instagram-reply` | 4,015 | 34 | 10 | 56 |
| `account-warmup` | 7,298 | 41 | 23 | 35 |
| `video/retros/README.md` | 1,868 | 97 | 3 | 0 |
| **합계** | **359,985** | **63** (227 KB) | **20** (71 KB) | **17** (61 KB) |
읽는 법:

- ENGINE 227 KB 가운데 약 60 KB(어림)는 「사람이 안 나오는 모션그래픽 해설」이라는 **형식**에 묶인 것이다(`video-remotion`, `video-narration`, `video-storyboard`, `video-screen-rules` 2·4·6절, 기획자 「화면 기획 규칙」). 10개 채널이 모두 이 형식이면 공통이고, 실사·토킹헤드 채널이 생기면 갈라진다. 지금은 층을 따로 만들지 말고 스킬 이름에 형식이 드러나게만 둔다
- 채널 내용의 상당수는 「날짜 + 사용자 말 인용」 꼴의 결정 기록이다. 날짜가 적힌 곳을 세면 `video-remotion` 49, `video-planner` 48, `video-thumbnail` 28, `video-render`·`video-narration` 25, `video-screen-rules` 24곳이다. 규칙과 그 까닭의 역사가 한 문장에 붙어 있어 채널을 떼어 내기 어렵다

### 1.2 코드·자료

| 파일 | B | 분류 | 나눌 것 |
|---|---|---|---|
| `tools/board.mjs` | 31,944 | ENGINE | 29~38행 상수(표·버킷·접두사·파일), 414행 내 계정 |
| `tools/ig-reply.mjs` | 17,112 | PLATFORM | 17행 `ACCOUNT`, 279행 기본 댓글 경로 |
| `tools/yt-base-comment.mjs` | 5,085 | PLATFORM | 35행 채널 주소, 65행 기본 댓글, 69행 채널 이름 |
| `tools/finish.sh`, `cover.sh`, `clean-out.mjs` | 8,073 | ENGINE | `cover.sh` 11~13행·`clean-out.mjs` 27행 경로 |
| `tools/phone-overlay.py` | 1,493 | PLATFORM | 그대로 |
| `tools/channel-art.sh` | 2,964 | CHANNEL | 15·22~27행 로고·채널 이름·주소 |
| `tools/timing.py`, `shared/theme.css`, `shared/motion.js` | 11,160 | 기록 | HyperFrames 01편 전용. 옮기지 않는다 |
| `tools/blender/` | 23,772 | 기록 | 08·11·17편 도구 |
| `studio/api/index.mjs` | 22,844 | ENGINE | 34행 `ORIGIN`, 37행 `PK`, 59행 `FILE_KEY`, 46행 파일럿(PLATFORM) |
| `studio/web/app.js` | 83,144 | ENGINE | 86행 `src/content/lessons/`, 1119·1124행 「주일에 할 일」「근거 레슨」 |
| `studio/{dev.mjs,deploy.sh,set-password.mjs}`, 시험 | 54,519 | ENGINE | `deploy.sh` 16행 `../course/infra/studio.yaml`, 26행 뮤 그림 |
| `episodes.test.ts` | 9,411 | ENGINE | 17·46~50·93~94행 레슨 경로, 98행 음향 사이트 예외 주소 |
| `remotion/src/shared/{timing,motion,fonts,parts}.ts(x)`, `base.css` | 9,327 | ENGINE | `parts.tsx` 7·24행이 뮤를 무조건 싣는다 |
| `remotion/src/shared/cover.tsx`, `cover.css` | 2,601 | MIXED | 틀은 공통, 7~12행 `SERIES`(색 넷)는 채널 |
| `remotion/src/shared/{mue.ts,quiz.tsx,twoline.tsx}` | 24,724 | CHANNEL | 뮤, 퀴즈 판(색 상수), 밸런스 연결 그림 |
| `episodes/`, `topics.json`, `episodes.json`, `metrics.json`, `hypotheses.json`, `benchmark.md`, `reviews/`, `retros/`, `posts/`, `planning.md`, `warmup-log.md` | 427 MB / 317 KB | CHANNEL | 통째로 채널 폴더 |

### 1.3 절별 분류

**`video/CLAUDE.md`** (27,577 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-4 | (머리) | 617 | MIXED | 80/20/0 | 3행 01편 HyperFrames 기록은 채널 기록 |
| 5-29 | 폴더 | 4,131 | MIXED | 80/20/0 | 12·19·20·22행(뮤, channel-art, 01편, blender)만 채널·기록 |
| 30-96 | 상황판 | 12,193 | MIXED | 78/7/15 | 53·69~73·84행 플랫폼 칸, 67·78행 `lessons`·86행 내 계정은 채널 |
| 97-104 | 성과 회고 | 646 | ENGINE | 100/0/0 |  |
| 105-112 | 환경 | 1,102 | ENGINE | 95/5/0 | 108행 Blender |
| 113-130 | 새 편 만들기 | 3,514 | ENGINE | 95/0/5 |  |
| 131-143 | 승인 셋 | 1,236 | ENGINE | 90/0/10 | 139행 파일럿 |
| 144-150 | 공통 금지 | 678 | MIXED | 65/35/0 | 149행 광고·협찬 금지, 레슨 = 채널 |
| 151-165 | 순서 | 1,989 | MIXED | 80/5/15 | 162~164행 캡션·검색말·게시 순서 |
| 166-185 | 규칙이 사는 곳 | 1,471 | ENGINE | 95/5/0 |  |

**`.claude/agents/video-analyst.md`** (7,258 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-13 | (머리) | 1,509 | MIXED | 70/20/10 | 3·10행 채널 이름·계정 |
| 14-22 | 먼저 읽는 것 | 784 | ENGINE | 85/15/0 |  |
| 23-38 | 지킬 것 | 2,593 | MIXED | 80/5/15 |  |
| 39-43 | 사용자가 정한 것 (먼저 지킨다) | 1,252 | MIXED | 80/10/10 | 41·42행 |
| 44-53 | 순서 | 727 | ENGINE | 100/0/0 |  |
| 54-61 | 마지막 답 | 393 | ENGINE | 100/0/0 |  |

**`.claude/agents/video-editor.md`** (13,848 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-23 | (머리) | 2,028 | MIXED | 80/20/0 | 3·14행 |
| 24-31 | 먼저 읽는 것 | 1,708 | ENGINE | 90/10/0 | 30행 본보기 편 지정 |
| 32-49 | 지킬 것 | 4,348 | MIXED | 80/18/2 | 37·40·42행 |
| 50-64 | 사용자가 정한 것 (먼저 지킨다) | 3,519 | MIXED | 40/55/5 | 채널 결정 기록. 53~63행을 채널 결정 파일로 |
| 65-77 | 순서 | 1,428 | ENGINE | 90/10/0 |  |
| 78-88 | 마지막 답 | 817 | ENGINE | 95/5/0 |  |

**`.claude/agents/video-planner.md`** (35,460 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-14 | (머리) | 2,040 | MIXED | 70/30/0 | 3·11·13행 |
| 15-26 | 두 단계로 기획한다 | 1,055 | ENGINE | 100/0/0 |  |
| 27-37 | 먼저 읽는 것 | 1,270 | MIXED | 80/20/0 | 33행 레슨, 35행 벤치마크 |
| 38-50 | 지킬 것 | 2,209 | MIXED | 80/15/5 | 40·42행 |
| 51-52 | 기획 규칙 | 18 | ENGINE | 100/0/0 |  |
| 53-59 | 한 편의 목표 | 1,405 | MIXED | 30/70/0 | 57행 길이만 공통(기본값은 채널) |
| 60-84 | 구성 | 2,337 | MIXED | 55/40/5 | 67·71·72행 퀴즈·댓글·끝 화면과 78·80·81행 보기는 채널 |
| 85-96 | 후킹과 첫 3초 | 1,864 | ENGINE | 90/5/5 |  |
| 97-103 | 제목 | 1,180 | MIXED | 60/40/0 | 99행 A안은 채널 화면, 100행 다섯 방향은 공통 |
| 104-122 | 화면 기획 규칙 | 5,166 | MIXED | 50/50/0 | 108·113·114·117·119·120행 채널 |
| 123-134 | 소리·나레이션 기획 규칙 | 2,283 | MIXED | 60/40/0 | 125·127·131·133행 |
| 135-143 | 벤치마킹에서 온 가이드 (규칙이 아니다) | 1,021 | ENGINE | 90/10/0 |  |
| 144-147 | 커버 | 1,263 | MIXED | 10/75/15 | 시리즈 색·찾는 말 |
| 148-185 | 캡션(게시글 글) 틀 | 2,388 | MIXED | 10/55/35 | 150행 글자 수·해시태그 수는 플랫폼, 153~184행 틀은 채널 |
| 186-187 | 순서 | 11 | ENGINE | 100/0/0 |  |
| 188-206 | 1단계: 구성안 | 1,942 | ENGINE | 90/10/0 |  |
| 207-223 | 2단계: 상세 기획 | 2,191 | ENGINE | 90/8/2 |  |
| 224-245 | 이론 검토 | 2,641 | MIXED | 65/35/0 | 230·232·242행 출처 목록(AES·JASA·교과서)은 채널 |
| 246-253 | 자기 검토 | 819 | MIXED | 70/30/0 | 250·251행 |
| 254-273 | 승인 전 확인표 | 1,454 | MIXED | 70/22/8 | 263·264·270행 |
| 274-292 | 마지막 답 | 903 | ENGINE | 92/8/0 |  |

**`.claude/agents/video-reviewer.md`** (5,640 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-10 | (머리) | 1,396 | MIXED | 70/30/0 | 3·7행 |
| 11-14 | 입력 | 183 | ENGINE | 100/0/0 |  |
| 15-23 | 읽는 것 | 1,103 | ENGINE | 85/15/0 | 21행 레슨 |
| 24-25 | 보는 것 셋 | 19 | ENGINE | 100/0/0 |  |
| 26-33 | ① 나레이션·자막 한국어 | 819 | MIXED | 75/25/0 | 28·32행 낱말 금지 |
| 34-39 | ② 사실·수치 | 457 | MIXED | 75/25/0 | 36행 |
| 40-45 | ③ 기획 의도 | 504 | ENGINE | 100/0/0 |  |
| 46-53 | 하지 않는 것 | 658 | ENGINE | 95/5/0 |  |
| 54-60 | 마지막 답 | 501 | ENGINE | 90/10/0 |  |

**`.claude/agents/video-scout.md`** (7,454 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-15 | (머리) | 1,487 | MIXED | 65/35/0 | 3·10행 |
| 16-23 | 먼저 읽는 것 | 876 | MIXED | 40/60/0 | 18~22행 교육과정·조사 문서 |
| 24-37 | 지킬 것 | 2,033 | MIXED | 75/15/10 |  |
| 38-48 | 사용자가 정한 것 (먼저 지킨다) | 1,874 | MIXED | 40/55/5 | 42~46행 조사 범위·교회 계정 |
| 49-57 | 순서 | 821 | MIXED | 80/20/0 | 52행 |
| 58-65 | 마지막 답 | 363 | MIXED | 80/20/0 |  |

**`.claude/agents/video-uploader.md`** (12,902 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-17 | (머리) | 1,696 | MIXED | 45/30/25 | 계정 이름 3·6~8행 |
| 18-31 | 두 가지 호출 | 1,601 | MIXED | 80/5/15 |  |
| 32-43 | 유튜브 (쇼츠) | 1,740 | MIXED | 20/20/60 | 37행 채널 이름 |
| 44-53 | 네이버 클립 | 1,267 | MIXED | 15/20/65 | 50행 프로필 |
| 54-60 | 먼저 읽는 것 | 327 | MIXED | 70/10/20 |  |
| 61-76 | 지킬 것 | 2,445 | MIXED | 45/20/35 | 64·67행 |
| 77-87 | 사용자가 정한 것 (먼저 지킨다) | 1,438 | MIXED | 30/30/40 | 결정 기록 |
| 88-108 | 순서 | 1,961 | MIXED | 70/5/25 |  |
| 109-115 | 마지막 답 | 427 | MIXED | 70/5/25 |  |

**`.claude/agents/post-uploader.md`** (5,963 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-12 | (머리) | 1,455 | MIXED | 55/30/15 | 3·9행 |
| 13-25 | 네 가지 호출 | 1,338 | MIXED | 70/10/20 |  |
| 26-32 | 먼저 읽는 것 | 443 | MIXED | 60/30/10 | 28행 레슨 |
| 33-45 | 지킬 것 | 1,869 | MIXED | 60/10/30 |  |
| 46-53 | 사용자가 정한 것 (먼저 지킨다) | 462 | MIXED | 45/45/10 | 50~52행 |
| 54-60 | 마지막 답 | 396 | ENGINE | 90/5/5 |  |

**`.claude/skills/video-board/SKILL.md`** (22,708 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-5 | (머리) | 523 | ENGINE | 100/0/0 |  |
| 6-16 | 릴스 상황판 | 913 | ENGINE | 98/2/0 |  |
| 17-31 | 편의 상태 (`episodes.json`의 `status`) | 1,425 | ENGINE | 90/0/10 | 27·28행 |
| 32-39 | 주제 후보의 상태 (`topics.json`의 `status`) | 322 | ENGINE | 100/0/0 |  |
| 40-53 | 웹 상황판과 맞추기 (pull → 고치기 → push) | 2,700 | ENGINE | 92/4/4 | 50행 내 계정 |
| 54-65 | 밖에서 휴대폰으로 시키기 (watch → 처리 → say) | 2,293 | ENGINE | 100/0/0 |  |
| 66-98 | 감시는 오케스트레이터 세션 하나만 한다 (2026-12-12 사용자 결정) | 10,126 | ENGINE | 93/3/4 | 82행 업로드 순서 |
| 99-112 | 지킬 것 | 1,401 | ENGINE | 85/3/12 | 102·106행 |
| 113-158 | 항목 틀 | 1,892 | MIXED | 70/20/10 | 보기 값 125·126·145·146·157행 |
| 159-165 | 주제 후보를 편으로 올리기 | 655 | ENGINE | 100/0/0 |  |
| 166-175 | 화면 띄우기 | 458 | ENGINE | 100/0/0 |  |

**`.claude/skills/video-edit-rules/SKILL.md`** (10,020 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-5 | (머리) | 572 | ENGINE | 100/0/0 |  |
| 6-9 | 릴스 편집 규칙 관리 | 231 | ENGINE | 100/0/0 |  |
| 10-29 | 규칙이 사는 곳 | 2,197 | ENGINE | 90/10/0 | 표의 경로가 채널 폴더로 바뀐다 |
| 30-37 | 규칙의 세 종류 | 723 | ENGINE | 100/0/0 |  |
| 38-57 | 사용자 결정을 적는 순서 | 1,965 | ENGINE | 100/0/0 |  |
| 58-66 | 만들며 배운 것을 적는 순서 | 1,112 | ENGINE | 100/0/0 |  |
| 67-78 | 기술 요령 올리기 | 834 | ENGINE | 100/0/0 |  |
| 79-85 | 좋은 규칙의 조건 | 526 | ENGINE | 100/0/0 |  |
| 86-100 | 규칙 점검 (어긋난 곳 찾기) | 1,554 | ENGINE | 95/5/0 | 91행 |
| 101-106 | 하지 않는 것 | 306 | ENGINE | 100/0/0 |  |

**`.claude/skills/video-narration/SKILL.md`** (13,648 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-5 | (머리) | 589 | ENGINE | 90/10/0 |  |
| 6-9 | 릴스 나레이션과 소리 | 324 | ENGINE | 100/0/0 |  |
| 10-16 | 3단계: 순서 | 687 | ENGINE | 100/0/0 |  |
| 17-22 | 크레딧 | 612 | ENGINE | 100/0/0 |  |
| 23-31 | 나레이션 | 871 | MIXED | 35/65/0 | 25~29행 플로 이름·음성 둘 |
| 32-40 | 문장 | 2,925 | MIXED | 50/50/0 | 35~38행 표기·금지 낱말 |
| 41-46 | 받은 파일과 시간표 | 981 | ENGINE | 95/5/0 |  |
| 47-58 | 소리 | 1,830 | MIXED | 70/30/0 | 50·51·53행 시험음·음악 분위기 |
| 59-75 | 기술 요령 | 4,829 | ENGINE | 88/12/0 | 보기가 채널 편 번호 |

**`.claude/skills/video-performance-review/SKILL.md`** (19,305 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-5 | (머리) | 573 | MIXED | 80/10/10 |  |
| 6-21 | 릴스 성과 회고 | 1,101 | ENGINE | 95/5/0 |  |
| 22-30 | 사용자가 정한 것 (2026-12-14) | 904 | MIXED | 60/30/10 | 24~29행 결정 |
| 31-44 | 언제 하나 | 1,179 | ENGINE | 100/0/0 |  |
| 45-52 | ① 수집 | 924 | MIXED | 60/0/40 |  |
| 53-110 | 수집 방법(확인함) | 6,627 | MIXED | 15/10/75 | 57~110행 인스타그램·유튜브 화면 읽는 법 |
| 111-130 | ② 비교 | 1,795 | ENGINE | 90/5/5 |  |
| 131-161 | ③ 가설 | 2,919 | MIXED | 80/15/5 | 137행 `content` 축 값(예배 응용·기초 믹서) |
| 162-169 | ④ 다음 편 제안 | 1,023 | MIXED | 80/20/0 | 166·167행 보기 |
| 170-177 | ⑤ 판정 | 996 | ENGINE | 100/0/0 |  |
| 178-188 | 보고서 `video/reviews/<YYYY-MM-DD>.md` | 737 | ENGINE | 95/0/5 |  |
| 189-197 | 하지 않는 것 | 527 | ENGINE | 95/0/5 |  |

**`.claude/skills/video-remotion/SKILL.md`** (25,003 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-5 | (머리) | 624 | ENGINE | 100/0/0 |  |
| 6-9 | 릴스 Remotion 화면 코드 | 416 | ENGINE | 100/0/0 |  |
| 10-16 | 환경 | 682 | ENGINE | 100/0/0 |  |
| 17-26 | 4~6단계: 폴더, 장면, 정지 화면 | 2,355 | ENGINE | 85/15/0 | 19·21행 본보기 편·A안 |
| 27-38 | 애니메이션 규칙 | 2,791 | ENGINE | 94/6/0 | 36행 `src/audio/dsp` |
| 39-87 | 기술 요령 | 18,135 | MIXED | 82/18/0 | 61·62·64·70·75·79·81·83·85행은 채널 부품(사람·본당·플러그) |

**`.claude/skills/video-render/SKILL.md`** (15,305 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-5 | (머리) | 582 | ENGINE | 100/0/0 |  |
| 6-9 | 릴스 렌더와 자체 검수 | 376 | ENGINE | 100/0/0 |  |
| 10-21 | 7단계: 렌더와 마무리 | 1,771 | ENGINE | 90/5/5 |  |
| 22-33 | 8단계: 자체 검수 | 742 | ENGINE | 100/0/0 |  |
| 34-42 | 검수자에게 넘기기 | 833 | ENGINE | 100/0/0 |  |
| 43-56 | 고쳐 달라 뒤 전·후 비교 | 943 | ENGINE | 100/0/0 |  |
| 57-83 | 파일과 용량 | 4,892 | ENGINE | 97/3/0 |  |
| 84-102 | 기술 요령 | 5,166 | ENGINE | 92/8/0 | 91~93·101행 보기 |

**`.claude/skills/video-screen-rules/SKILL.md`** (22,738 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-5 | (머리) | 661 | ENGINE | 90/10/0 |  |
| 6-23 | 릴스 화면 규칙 | 1,520 | MIXED | 80/20/0 |  |
| 24-37 | 1. 구도와 영역 | 1,350 | MIXED | 40/10/50 | 28~36행 영역 표 = 플랫폼 UI |
| 38-45 | 2. 그림과 부품 | 3,845 | MIXED | 60/40/0 | 42행 뮤, 나머지는 형식(모션그래픽) 규칙 |
| 46-60 | 3. 바탕과 색 | 3,407 | MIXED | 20/75/5 | 48~58행 시리즈 색·흰 판 |
| 61-71 | 4. 글자와 제목 | 1,627 | MIXED | 45/55/0 | 63~66행 공통, 67~70행 A안·55라인 채널 |
| 72-96 | 5. 그림자 | 3,886 | MIXED | 40/60/0 | 74~81행 그림체, 83~95행 옛 값 |
| 97-105 | 6. 움직임과 전환 | 3,652 | MIXED | 70/30/0 | 99~101행 형식, 102·104행 채널 띠 색 |
| 106-109 | 7. 끝맺음 | 368 | MIXED | 20/80/0 | 댓글 문구 |
| 110-117 | 8. 실물·3D·사람 | 2,165 | MIXED | 35/65/0 | 112~116행 |
| 118-122 | 9. 하지 않는 것 | 257 | MIXED | 80/20/0 |  |

**`.claude/skills/video-screen-rules/special.md`** (3,966 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-4 | (머리) | 122 | ENGINE | 100/0/0 |  |
| 5-13 | 실물 패널 첫 화면 | 1,783 | MIXED | 30/70/0 | X32 패널 |
| 14-23 | 3D | 2,061 | MIXED | 70/30/0 |  |

**`.claude/skills/video-storyboard/SKILL.md`** (10,378 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-5 | (머리) | 431 | ENGINE | 100/0/0 |  |
| 6-16 | 릴스 기획서와 스토리보드 | 720 | ENGINE | 95/5/0 |  |
| 17-49 | 1. 구성을 정한다 | 2,562 | ENGINE | 85/15/0 | 44~48행 글자 속도 5.3~5.7은 채널 음성 값 |
| 50-71 | 2. 기획서 `script.md` | 2,511 | ENGINE | 85/15/0 | 52행 본보기, 57·59·70행 |
| 72-111 | 3. 스토리보드 `storyboard.html` | 2,580 | MIXED | 75/10/15 | 102~108행 영역 표 사본 |
| 112-130 | 4. 눈으로 확인한다 | 1,259 | ENGINE | 95/0/5 |  |
| 131-134 | 5. 상황판 | 315 | ENGINE | 100/0/0 |  |

**`.claude/skills/video-thumbnail/SKILL.md`** (14,483 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-5 | (머리) | 384 | MIXED | 70/30/0 |  |
| 6-33 | 릴스 썸네일(커버) | 5,015 | MIXED | 15/70/15 | 19~24행 시리즈 표 |
| 34-50 | 1. 무엇을 넣는가 | 3,070 | MIXED | 25/70/5 | 38~49행 |
| 51-70 | 2. `Cover.tsx`를 쓴다 | 3,147 | MIXED | 20/60/20 | 62행 격자·재생 아이콘 |
| 71-82 | 3. 찍는다 | 674 | ENGINE | 95/5/0 |  |
| 83-102 | 4. 눈으로 확인한다 | 1,134 | MIXED | 50/30/20 |  |
| 103-109 | 5. 알아 둘 것 | 1,059 | MIXED | 20/20/60 |  |

**`.claude/skills/video-topic-research/SKILL.md`** (10,603 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-5 | (머리) | 398 | MIXED | 75/25/0 |  |
| 6-11 | 릴스 주제 조사 | 495 | MIXED | 60/40/0 | 10행 |
| 12-23 | 1. 먼저 읽는다 (브라우저를 열기 전에) | 1,350 | MIXED | 40/60/0 | 17~21행 레슨·조사 문서 |
| 24-59 | 2. Aside로 조사한다 | 3,412 | MIXED | 45/25/30 | 검색말 54·58행 채널 |
| 60-80 | 3. 후보를 고른다 | 1,562 | MIXED | 55/45/0 | 66~69·79행 |
| 81-88 | 4. 베끼지 않는다 | 711 | ENGINE | 90/5/5 |  |
| 89-94 | 5. 적고 검사한다 | 495 | ENGINE | 95/0/5 |  |
| 95-107 | 6. 벤치마킹 요소를 같이 적는다 | 1,907 | ENGINE | 85/10/5 |  |
| 108-114 | 마지막 답에 넣을 것 | 273 | MIXED | 80/20/0 |  |

**`.claude/skills/instagram-upload/SKILL.md`** (25,022 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-5 | (머리) | 477 | MIXED | 40/30/30 |  |
| 6-28 | 인스타그램에 릴스 올리기 | 2,328 | MIXED | 65/10/25 |  |
| 29-41 | 지킬 것 | 1,809 | MIXED | 45/30/25 | 32·34행 계정·프로필 링크 |
| 42-47 | 사용자가 정한 것 | 1,005 | MIXED | 40/30/30 |  |
| 48-91 | 준비 | 4,019 | MIXED | 75/5/20 | ffprobe·해시·캡션 추출은 공통 스크립트감 |
| 92-112 | 게시 확인서 틀 | 1,205 | MIXED | 60/15/25 |  |
| 113-120 | 게시 | 453 | MIXED | 60/0/40 |  |
| 121-175 | 1단계: 채우기 (공유하기 전에서 멈춘다) | 4,589 | PLATFORM | 5/8/87 | 138·141·162행 계정 이름 |
| 176-190 | 2단계: 공유하기 | 1,890 | PLATFORM | 5/3/92 |  |
| 191-199 | 게시 뒤 기록 | 1,230 | MIXED | 70/5/25 |  |
| 200-212 | 기본 댓글 | 998 | MIXED | 30/25/45 |  |
| 213-219 | 마지막 답 | 529 | MIXED | 60/10/30 |  |
| 220-229 | Aside에서 확인한 것 (2026-12-12) | 1,144 | PLATFORM | 10/0/90 |  |
| 230-239 | 실제로 본 화면 (2026-12-12, 06편·04편 첫 게시) | 1,521 | PLATFORM | 0/5/95 |  |
| 240-246 | 올린 뒤 캡션 고치기 (2026-12-15, 11편으로 확인) | 906 | PLATFORM | 5/5/90 |  |
| 247-251 | 아직 확인하지 못한 것 | 919 | PLATFORM | 10/5/85 |  |

**`.claude/skills/youtube-upload/SKILL.md`** (19,620 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-5 | (머리) | 500 | MIXED | 30/30/40 |  |
| 6-15 | 유튜브에 쇼츠 올리기 | 781 | MIXED | 40/25/35 |  |
| 16-22 | 사용자가 정한 것 | 1,366 | MIXED | 20/40/40 | 결정 기록 |
| 23-30 | 지킬 것 (인스타그램과 다른 것만) | 1,270 | MIXED | 20/45/35 | 26·27행 채널 id·이름 |
| 31-43 | 올리는 값 | 1,464 | MIXED | 15/25/60 |  |
| 44-77 | 준비 | 2,660 | MIXED | 65/10/25 |  |
| 78-81 | 게시 | 176 | MIXED | 40/0/60 |  |
| 82-114 | 1단계: 채우기 (「게시」 전에서 멈춘다) | 3,867 | PLATFORM | 5/8/87 | 97행 |
| 115-128 | 2단계: 게시 | 1,196 | PLATFORM | 5/0/95 |  |
| 129-135 | 게시 뒤 기록 | 410 | MIXED | 70/5/25 |  |
| 136-148 | 기본 댓글 | 1,012 | MIXED | 30/25/45 | 145행 |
| 149-160 | 실제로 본 화면 (2026-12-12, 04편·06편 첫 게시) | 2,676 | PLATFORM | 0/5/95 |  |
| 161-165 | 아직 확인하지 못한 것 | 387 | PLATFORM | 10/0/90 |  |
| 166-172 | 마지막 답 | 371 | MIXED | 60/10/30 |  |
| 173-185 | 썸네일 바꾸기(게시한 뒤) | 1,484 | PLATFORM | 0/10/90 | 안 쓰는 절차 |

**`.claude/skills/naver-clip-upload/SKILL.md`** (4,339 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-5 | (머리) | 366 | MIXED | 10/30/60 |  |
| 6-9 | 네이버 클립 올리기 | 428 | MIXED | 10/25/65 |  |
| 10-17 | 지킬 것 | 1,193 | MIXED | 5/35/60 | 12~15행 계정·프로필 사진 |
| 18-28 | 순서 (편마다 3분 안팎) | 1,449 | PLATFORM | 5/5/90 |  |
| 29-33 | 주소 | 407 | PLATFORM | 5/5/90 |  |
| 34-40 | 실제로 본 화면 (2026-12-15) | 496 | PLATFORM | 0/5/95 |  |

**`.claude/skills/post-upload/SKILL.md`** (13,564 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-5 | (머리) | 654 | MIXED | 50/25/25 |  |
| 6-9 | 게시글(인스타그램 캐러셀·스레드) 정하고 올리기 | 317 | MIXED | 80/10/10 |  |
| 10-27 | 1. 무엇으로 풀까: 세 질문 | 1,421 | MIXED | 70/20/10 | 22·25행 |
| 28-35 | 형식마다 살릴 장점 | 716 | MIXED | 60/10/30 |  |
| 36-44 | 2. 지킬 것 (세 형식 같음) | 1,070 | MIXED | 40/50/10 | 38~41행 말투·금지 |
| 45-55 | 3. 게시글 폴더 | 726 | MIXED | 80/15/5 |  |
| 56-63 | 4. 인스타그램 게시글(캐러셀) 쓰는 법 | 836 | MIXED | 45/30/25 |  |
| 64-71 | 5. 스레드 글 쓰는 법 | 747 | MIXED | 45/25/30 |  |
| 72-81 | 6. 사진 만드는 곳 | 429 | MIXED | 80/20/0 |  |
| 82-85 | 7. 게시: 준비 → 승인 → 게시 → 기록 | 506 | MIXED | 70/0/30 |  |
| 86-113 | 준비 | 2,403 | MIXED | 70/10/20 |  |
| 114-128 | 게시 | 2,384 | PLATFORM | 10/5/85 |  |
| 129-132 | 게시 뒤 기록 | 247 | MIXED | 80/0/20 |  |
| 133-137 | 8. 사용자가 정한 것 | 397 | MIXED | 20/50/30 |  |
| 138-146 | 9. 아직 확인하지 못한 것 | 711 | PLATFORM | 10/0/90 |  |

**`.claude/skills/instagram-reply/SKILL.md`** (4,015 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-5 | (머리) | 477 | MIXED | 30/30/40 |  |
| 6-11 | 인스타그램 답글 달기 | 634 | MIXED | 20/10/70 |  |
| 12-25 | 순서 | 1,574 | MIXED | 50/10/40 |  |
| 26-38 | 실패했을 때 | 1,023 | PLATFORM | 10/0/90 |  |
| 39-45 | 하지 않는 것 | 307 | MIXED | 70/10/20 | 42행 「공개 저장소」 |

**`.claude/skills/account-warmup/SKILL.md`** (7,298 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-5 | (머리) | 513 | MIXED | 40/30/30 |  |
| 6-9 | 계정 알고리즘 작업(예열) | 241 | MIXED | 50/45/5 |  |
| 10-16 | 기대할 것과 아닌 것 | 857 | MIXED | 40/10/50 |  |
| 17-22 | 누가, 언제 | 914 | MIXED | 60/20/20 |  |
| 23-30 | 1. 먼저 정한다 | 537 | MIXED | 50/45/5 | 27행 검색말 |
| 31-61 | 2. Aside로 돈다 | 3,415 | MIXED | 25/25/50 | 42·46·58행 맞는 영상 기준 |
| 62-67 | 3. 적는다 | 604 | MIXED | 80/10/10 |  |
| 68-73 | 마지막 답에 넣을 것 | 217 | ENGINE | 90/5/5 |  |

**`video/retros/README.md`** (1,868 B)

| 줄 | 절 | B | 분류 | E/C/P % | 나눌 줄·까닭 |
|---|---|---|---|---|---|
| 1-23 | (머리) | 1,868 | ENGINE | 97/3/0 |  |

## 2. 실제 흐름

```
조사(scout) → [사용자: 고름] → 기획 1단계(planner) → [사용자: 안 고름] → 기획 2단계(planner)
 → [사용자: 기획 승인] → 편집(editor) ⇄ 검수(reviewer) → [사용자: 영상 승인]
 → 게시 준비(uploader) → [사용자: 게시 승인·예약] → 인스타그램 → 유튜브 + 네이버 → 정리·커밋
 → D+1·D+7 수집, 월요일 분석(analyst) → [사용자: 고름] → 조사·기획
모든 화살표는 메인 세션(오케스트레이터)을 지난다. 서브에이전트끼리는 직접 넘기지 않는다.
```

| 단계 | 누가 | 스킬 | 읽는 것 | 쓰는 것 | 다음 |
|---|---|---|---|---|---|
| 주제 | `video-scout` | topic-research, board | topics·episodes·hypotheses.json, `docs/curriculum.md`, `docs/research/` 5개 | topics.json, benchmark.md, `docs/research/` | 사용자 |
| 기획 1 | `video-planner` | storyboard, screen-rules, board | benchmark, 최근 script.md, topics·episodes·metrics·hypotheses.json, 레슨, retros 2~3개 | `episodes/<편>/script.md` 「구성안」, episodes.json `planning` | 메인이 `say`로 물음 |
| 기획 2 | `video-planner` | 같음 + social 등 후킹 스킬 | 위 + 논문 | script.md, storyboard.html, `drafted` | 사용자 |
| 승인 | 사용자(웹·채팅) | board | 웹 | `scripted` | 메인이 편집자 호출 |
| 나레이션 | `video-editor` | narration | script.md | `episodes/<편>/assets/voice/` (일레븐랩스 크레딧) | 같은 편집자 |
| 장면 | `video-editor` | remotion, screen-rules | storyboard.html, 본보기 편, 앞 편 부품 | `remotion/src/episodes/<편>/`, `Root.tsx` 2줄 + import 2줄 | 같은 편집자 |
| 렌더·자체 검수·커버 | `video-editor` | render, thumbnail, edit-rules | 컨택트 시트, 정지 화면 | `out/<편>/`, `Cover.tsx`, `retros/<편>.md`, 스킬 「기술 요령」 | 메인 |
| 검수 | `video-reviewer` | 없음 | script, storyboard, `SCRIPT`, 시트, 레슨 | 없음(답으로) | 메인 → 편집자 → `rendered` |
| 영상 승인 | 사용자(웹) | | 웹용 축소본 | `ready` | 메인이 업로더 준비 호출 |
| 게시 준비 | `video-uploader` | instagram-upload | out 파일, 캡션 | 확인서(답으로) | 사용자 |
| 인스타그램 | `video-uploader` | instagram-upload | 4330 서버로 파일 전달 | `posted`, `instagramUrl`, 기본 댓글(`ig-reply.mjs base`) | 메인 |
| 유튜브·네이버 | `video-uploader` 둘(병렬) | youtube-, naver-clip-upload | 같음 | `youtubeUrl` + 기본 댓글, `naverClipUrl` | 메인이 커밋·`clean-out.mjs` |
| 게시글·스레드 | `post-uploader` | post-upload(+instagram-upload를 글로 가리킴) | benchmark, 레슨 | `posts/<날짜-형식-주제>/` | 사용자 |
| 답글 | 담당 에이전트 없음(메인) | instagram-reply | `ig-reply.mjs list` | 답글(승인한 글만) | |
| 댓글 모으기 | 예약 작업 `reels-comment-check` | 없음(지시문이 작업 파일 안에 있음) | episodes.json | DB `studio#comment` | 웹 「새 댓글」 |
| 예열 | 예약 작업 `account-warmup-2h` | account-warmup | warmup-log | warmup-log, topics.json, **main에 직접 커밋·푸시** | |
| 성과 | `video-analyst` | performance-review, board | episodes·topics·metrics.json | metrics·hypotheses.json, `reviews/<날짜>.md` | 사용자 |
| 배운 것 | `video-editor`, 메인 | edit-rules | | 기술 요령(스킬), retros, 사용자 결정(화면 규칙) | |

### 2.1 읽는 양

에이전트를 띄우면 `skills:`에 적힌 스킬이 통째로 먼저 실린다.

| 에이전트 | 먼저 실리는 B | 덜 쓰는 것 |
|---|---|---|
| editor | 137,753 | 감시 규칙 12,419, 커버 14,483(끝에만), 기술 요령 셋 28,133 |
| planner | 91,284 | 감시 규칙 12,419 |
| uploader | 84,591 | 「한 번 호출에 한 곳만」(`video-uploader.md:42`)인데 세 곳 스킬 49 KB를 다 싣는다. 네이버만 올려도 같다 |
| analyst | 49,271 | 감시 규칙 12,419 |
| scout | 40,765 | 감시 규칙 12,419 |
| post-uploader | 19,527 | `instagram-upload` 25 KB는 글로만 가리켜 따로 읽어야 한다 |
| reviewer | 5,640 | 없음. 가장 잘 나뉜 에이전트다 |

- 감시 규칙 = `video-board/SKILL.md:54-98`(12,419 B, 파일의 55%). 「오케스트레이터 세션 하나만」 하는 일인데 서브에이전트 5종이 싣는다
- 「먼저 읽는 것」까지 더하면(문서가 시키는 대로 전체를 읽는다고 보고 더한 값. 실제로 다 읽는지는 확인하지 않았다):
  - 편집자 402 KB = 스킬 138 + `video/CLAUDE.md` 28 + 루트·상위·전역 `CLAUDE.md` 37 + 기획자 두 절 7 + benchmark 74 + 28편 script 66 + storyboard 53
  - 기획자 534 KB = 스킬 91 + CLAUDE.md 64 + narration 두 절 7 + 본보기 script 66 + benchmark 74 + topics 93 + episodes 70 + metrics 64 + hypotheses 5
- `topics.json` 93 KB 가운데 후보는 15 KB뿐이고 77 KB는 이미 올렸거나 버린 주제다. `episodes.json`은 게시한 편이 50 KB, 진행 중이 18 KB다
- 기획서가 커지고 있다: 04편 23 KB → 19편 179 KB, 22편 115 KB, 28편 66 KB. 편집자·검수자가 매번 읽는다

고칠 때의 효과(계산값): 감시 규칙을 떼고 기술 요령·커버를 필요할 때 읽게 하면 편집자는 137.8 → 82.7 KB(−40%). 업로더가 올릴 곳의 스킬만 읽으면 인스타그램 84.6 → 48.2 KB(−43%), 네이버 27.5 KB(−67%).

### 2.2 같은 규칙이 여러 곳에 있다

| 규칙 | 있는 곳 |
|---|---|
| 편 상태 표 | `video/CLAUDE.md:45-54`, `video-board:19-28`, `board/index.html`, `studio/web/app.js:6-18`, `studio/api/index.mjs:40-56`, `episodes.test.ts:12-15`. 문서가 스스로 「여섯 곳을 같이 고친다」고 적는다(`video/CLAUDE.md:93`). 시험은 옛 로컬 화면 `board/index.html`만 맞춰 보고(`episodes.test.ts:177-192`) **실제로 쓰는 `web/app.js`의 상태 목록은 검사하지 않는다** |
| 규칙이 사는 곳 | `video/CLAUDE.md:166-184`, `video-edit-rules:10-26` |
| 영역 표(y값) | `video-screen-rules:28-34`, `video-storyboard:102-108`, 스토리보드 틀 CSS |
| 승인 셋 | `video/CLAUDE.md:82-85`·`131-139`, `video-board:47-48`·`92-94`, `video-uploader:18-30`, `instagram-upload:16-27`, `video-editor:46` |
| 하루 게시 수 제한 없음 | `video/CLAUDE.md:103`, `video-uploader:82`, `instagram-upload:45`, `video-performance-review:27` |
| AI 표시 | `video-uploader:83,86`, `video-board:92`, `instagram-upload:46,105,155,165`, `youtube-upload:20`, `post-upload:108,120` |
| 쓰지 않는 낱말(본당의 다른 이름) | 루트 `CLAUDE.md`, `video-planner:133`, `video-narration:38`, `video-reviewer:32`, `post-uploader:52` |
| 주어·목적어를 빼지 않기 | `video-planner:132`, `video-narration:34`, `video-editor:56`, `video-reviewer:28` |
| 카메라 2~3초 | `video-planner:112`, `video-screen-rules:101`, `video-editor:59`, `video-remotion:43` |
| 명암·그림자 | `video-planner:118`, `video-screen-rules:74-81`, `video-editor:58` |
| pull·push 알림 | `video/CLAUDE.md` 13줄, 에이전트 5개, 스킬 5개(모두 41줄) |

### 2.3 돌고 도는 참조 · 낡은 참조

- **에이전트 파일이 규칙의 정본이다.** 기획 규칙이 `video-planner.md`에 있어서 편집자·검수자·조사자·분석가와 스킬이 에이전트 파일을 읽는다(`video-editor.md:29`, `planning.md:3`). 기획자는 다시 `video-storyboard`·`video-screen-rules`를 읽고, 그 스킬들은 기획자 파일을 가리킨다
- **본보기가 서로 다르다.** `video-editor.md:30`과 `video-remotion:19`는 01-v2편을 본보기로 주고, `video-screen-rules:59`는 그 편의 `episode.css`를 베끼지 말라 하고, `video-storyboard:52`는 가장 최근 편을 쓰라 한다
- **`aside repl`은 늘 시크릿 창**(`instagram-upload:225`, `post-uploader.md:41`)이라 적혀 있는데, `yt-base-comment.mjs:69`는 로그인된 채널로 `aside repl`을 써서 댓글을 달고 `video-performance-review:60`도 `repl`로 인사이트를 읽는다. 앞의 두 줄이 낡았다
- `special.md` 마지막 줄의 「기획자 파일 끝 3D 항목」은 끝에 없다(지금 `video-planner.md:120`)
- 스토리보드 틀 82~83행 범례는 옛 초록(`#0a7548`, `#0a5a38`)이고 18행 바탕은 새 초록(`#0b5e40`)이다
- `video-screen-rules:83-95`는 「새 편은 쓰지 않는」 옛 그림자 표, `youtube-upload:173-185`는 「쓰지 않는」 썸네일 절차 1,485 B다. 매번 실린다
- `instagram-reply:42` 「공개 저장소다」는 비공개 저장소로 가면 틀린 말이 된다
- 경로를 기계로 맞춰 본 결과 깨진 경로는 없다. 다만 `video/CLAUDE.md:19-28`은 `video/`를 뺀 상대 경로라 루트에서 열면 안 열린다

### 2.4 글 대신 스크립트로 할 수 있는 것

| 지금 글로 시키는 것 | 스크립트 | 줄어드는 것 |
|---|---|---|
| 새 편 만들기: 폴더 둘, episodes.json 줄, topics.json `picked`, `Root.tsx` 4줄, CSS 이름 | `new-episode.mjs <채널> <주제 id>` | `video-board:159-165`, `video-remotion:19`, `video-thumbnail:67` |
| 게시 준비: ffprobe, 캡션 뽑기(awk), 글자·해시태그 수, sha256, 서버 확인, 확인서 | `publish-prep.mjs <채널> <편> <곳>` | `instagram-upload:48-112`, `youtube-upload:44-77`, `post-upload:86-113`(합 약 10 KB) |
| 게시 결과 적기: 주소·상태·날짜를 손으로 Edit | `board.mjs posted <편> <곳> <주소>` | 게시 뒤 기록 절 셋 |
| 60초 넘는 편의 배경음악 잇기, 54초 넘는 편의 둘째 시트, 최고점 확인, 멈춤 찾기 | `finish.sh`에 넣는다 | `video-render:88-101`의 요령 대부분 |
| 정지 화면 여러 장 + 가로 잇기 | `stills.sh <편> <초…>` | 같은 요령 6곳(`video-remotion:51,55,71,86`, `video-render:52,94`) |
| 글자 수로 길이 어림 | `length.mjs <script.md>` | 기획자 9단계, `video-storyboard:44-48` |
| D+1·D+7에 잴 편 고르기, 기준선(중앙값·1.5배) | `metrics.mjs due`·`baseline` | `video-performance-review:111-129`, `video-board:76` |
| 쓰지 않는 낱말·표기 검사 | `lint-words.mjs`(낱말은 `channel.json`) | 위 2.2의 낱말 줄 다섯 곳 |

## 3. 채널이 둘이 되면 부딪치는 것

| 무엇 | 지금 | 일어나는 일 | 고침 |
|---|---|---|---|
| **S3 웹 파일 지우기** | `board.mjs:301-304` | 채널 B의 push가 채널 A의 `/web/` 파일을 지운다 | 접두사를 `studio/reels/<채널>/`로. DB 키와 **같이** 바꾼다 |
| S3 완성본 | `out/<편>.mp4`(평평함, `board.mjs:209`) | 두 채널의 01편 이름이 같으면 덮어쓴다 | 같은 접두사로 풀린다 |
| DB 편·주제 | `studio#episode`, `studio#topic` / `<id>` | 같은 id면 덮어쓰고, 다르면 채널 A의 `pull`에 채널 B가 섞인다 | `studio#<채널>#episode` |
| DB 회고 | `studio#review`/`metrics`, `studio#report`/`<날짜>`(`board.mjs:309-320`) | 반드시 덮어쓴다(키가 고정) | `studio#<채널>#review` |
| DB 이력·명령 | `studio#history`, `recent(40)` | 어느 채널에 시킨 말인지 모른다. 40개 창을 10채널이 나눠 쓴다 | 채널별 이력, 감시는 채널 목록을 돈다 |
| DB 댓글 | `studio#comment` / `<곳>#<번호>` | 키는 안 부딪치지만 `episode`가 어느 채널인지 없다 | 채널별 |
| 파일 주소 검사 | `api/index.mjs:59` `FILE_KEY`가 `episodes/\d{2}-…` | 채널이 낀 경로는 400. 100편째부터도 막힌다 | `<채널>/` 칸과 `\d{2,3}` |
| 편 번호 두 글자 | `web/app.js:562,582,750,895,944`의 `id.slice(0,2)` | 100편째부터 잘린다. 채널 표시 없음 | 키워드를 쓰고 채널 딱지를 붙인다 |
| 작업본 기록·잠금 | `.board-sync.json`, `.board-push.lock` 하나 | 채널마다 `rev`·`watchSince`가 섞인다 | 채널 폴더마다 |
| Remotion id | `<편>`과 `<편>-cover` | 같은 id면 안 된다. 쓸 수 있는 글자는 영문·숫자·`-`·한자뿐이라 `/`·`_`로 나눌 수 없다 | `<채널>-<편>` |
| **CSS** | 한 번들에 모든 편의 CSS. `.e28`처럼 번호로만 피한다 | 두 채널의 28편이 서로 덮는다. **실험에서 빨간 바탕 채널이 초록으로 찍혔다** | 렌더할 때 그 편만 부르기 또는 `*.module.css`(부록 A-3) |
| `Root.tsx` | 110줄, 편마다 손으로 4줄 | 채널마다 같은 파일을 고쳐 부딪친다(지금까지 21번 커밋) | `require.context` |
| 공용 부품 | `parts.tsx:24`가 뮤를 늘 싣고, `cover.tsx:7-12`가 색 넷 고정 | 다른 채널에 뮤와 음향 시리즈 색이 들어간다 | 채널 `kit/`·`channel.json`에서 받는다 |
| 기본 댓글·배경음악 | `shared/base-comment.txt`, `bed.mp3` 하나 | 다른 채널에 예배 질문 댓글이 달린다 | 채널 폴더 |
| 계정 이름 | 15개 파일 57곳(`unmute_please…`). 코드에는 `ig-reply.mjs:17`, `yt-base-comment.mjs:35,69`, `board.mjs:414` | 확인에 걸려 멈추거나(좋은 쪽), 내 댓글을 새 댓글로 올린다 | `channel.json` |
| 4330 서버 | `video/` 전체를 내주고 주소가 올리는 지시문에 박혀 있다 | 경로에 채널이 없다 | 주소를 `publish-prep`이 만든다 |
| 로그인된 브라우저 | 「계정을 바꾸거나 로그아웃하지 않는다」 | 인스타그램은 지금 계정 하나뿐이다. 10개 계정을 어떻게 바꿀지 규칙이 없다 | **먼저 정해야 할 것.** 계정 전환을 자동으로 할지, 공식 API로 갈지 |
| 예약 작업 | `account-warmup-2h`(2시간마다 두 곳 20분), `reels-comment-check`. 저장소 경로가 박혀 있다 | 10채널이면 한 번에 200분 × 2곳이라 2시간 안에 못 돈다 | 채널별 주기, 지시문은 저장소 스킬로 |
| 감시·렌더 | 오케스트레이터 하나, 렌더·일레븐랩스 한 번에 하나, 편집 최대 둘 | 10채널이면 편집이 병목이다 | 줄 세우기를 파일로 남긴다. 규모는 게시 횟수를 정한 뒤 |
| 시험 | `episodes.test.ts`가 파일 하나만 읽고 레슨 파일이 실제로 있는지 본다 | 다른 채널·새 저장소에서 바로 실패한다(레슨을 적은 편 24/25, 주제 38/40) | 채널 폴더를 돌며 검사, 근거는 주소로 |

**안 고쳐도 되는 것**: Lambda 권한이 이미 `studio#*`(StringLike)와 `studio/reels/*`를 허락한다(`../course/infra/studio.yaml:47,50`). 위 키 모양을 쓰면 **`course` 저장소 인프라는 바꿀 것이 없다.** 주소도 `/studio-api/*` 하나를 그대로 쓴다. 새 CloudFront 동작은 만들지 않는다(문서상 정액 플랜 한도 5에 닿아 있다, `docs/reels-board-plan.md`).

## 4. 채널이 하나여도 옮기며 고칠 것

| # | 문제 | 근거 | 가장 작은 고침 |
|---|---|---|---|
| 1 | 한 편이 여섯 곳에 흩어져 있다 | `video/episodes/<편>/`, `video/remotion/src/episodes/<편>/`, `video/out/<편>/`, `video/retros/<편>.md`, `episodes.json`, `Root.tsx` | 사람이 쓴 것은 한 폴더로: `channels/<채널>/episodes/<편>/`. 만든 결과만 `out/<채널>/<편>/` |
| 2 | 편이 부품 창고로 쓰인다 | 25편 가운데 14편이 다른 편의 코드를 import한다(42줄). `15-phantom-power-48v/Draw.tsx` 하나를 9편이 쓴다 | 열 파일(아래)을 `channels/unmute/kit/`로 올린다 |
| 3 | 3D 본당·사람을 복사해 쓴다 | `Church3D` 5벌·`People3D` 4벌, 합 219 KB. 바로 앞 판과 줄을 견주면 93~98% 같다(27편 본당만 80%). 파일: `10/Church3D`→`25/Church3Dnc`→`26/Church26`→`27/Church27`→`28/Church28`, `10/People3D`→`26/People26`→`27/People27`→`28/People28` | 다음에 쓸 때 `kit/Church3D.tsx` 하나로 합치고 다른 점은 인자로. 게시한 편은 그대로 둔다 |
| 4 | 사이트 코드에 기댄다 | 13·16·24·26·27편이 `src/audio/dsp/{biquad,comb,dynamics}`를 import | 세 파일을 `channels/unmute/kit/dsp/`로 복사 |
| 5 | `Root.tsx`를 손으로 고친다 | 18편 import가 24편 뒤에, 20편이 19편 앞에 있다(44·32행) | 부록 A의 17줄짜리로 바꾼다 |
| 6 | 규칙과 결정 기록이 한 문장에 있다 | `video-editor.md:50-63`, `video-planner` 날짜 48곳 | 스킬에는 지금 규칙만, 「언제·누가·왜」는 `channels/<채널>/decisions.md`에 한 줄씩 |
| 7 | 기획 규칙의 정본이 에이전트 파일이다 | `planning.md:3` | 스킬 `plan`으로 옮긴다. 에이전트 파일은 누가·언제·무엇을 돌려주나만(3~5 KB) |
| 8 | 메인 세션 규칙이 공용 스킬에 있다 | `video-board:54-98` | 스킬 `orchestrate`로 뗀다 |
| 9 | 플랫폼 화면 읽는 법이 세 군데로 나뉜다 | `video-performance-review:53-110`(6.6 KB), `instagram-upload:220-251`, `youtube-upload:149-165` | 플랫폼 스킬 하나에 「올리기·읽기·답글」을 같이 둔다 |
| 10 | 브랜드 원본이 Git에 없다 | 네이버 프로필 사진 원본 `video/out/brand-draft/mue-xmas-3ra.png`(`naver-clip-upload:14`)는 `.gitignore`된 폴더에만 있다 | `channels/unmute/brand/`에 넣는다. **옮길 때 빠뜨리면 사라진다** |
| 11 | 끝난 것이 작업 파일에 남는다 | topics.json의 83%, episodes.json의 74% | `board.mjs list`로 필요한 것만 보여 준다. 파일은 나누지 않아도 된다 |
| 12 | 로컬 상황판이 둘이다 | `video/board/index.html`과 `studio/web/`. 상태 목록을 두 번 적는다 | 옛 화면을 버리고 `studio/dev.mjs`만 쓴다. 상태는 `engine/studio/status.json` 하나를 화면·API·시험이 같이 읽는다 |
| 13 | 사이트와 릴스 커밋이 섞인다 | 435커밋 가운데 릴스만 321, 사이트만 78, 둘 다 36 | 나누면 풀린다. `tools/make-brand.py:33,62,118`이 `video/shared/character`를 읽고 웹앱 아이콘을 쓰므로 뮤 그림을 양쪽에 복사하고 `--reels` 부분은 새 저장소로 |
| 14 | 예약 작업이 저장소 밖에 있다 | `~/.claude/scheduled-tasks/{account-warmup-2h,reels-comment-check}/SKILL.md`에 절대 경로와 계정 | 지시문은 저장소 스킬에 두고 예약 작업은 「이 스킬을 채널 X로」 한 줄만 |
| 15 | `node_modules` 1.5 GB 가운데 831 MB가 번들 캐시, 459 MB가 크롬이다 | `du` | 새 저장소는 `npm ci`로 새로 깐다. 옮기지 않는다 |

2번의 파일: `15/Draw`, `10/Pics`, `10/Church3D`, `10/People3D`, `12/Art`, `18/Draw`, `18/Panel`, `20/Draw`, `21/Draw`, `26/Pics`, `09/Singer3D`, `04/icons`. `04/Cover`·`06/Cover`를 가져다 쓰는 3편은 게시가 끝났으므로 그대로 둔다. 같은 채널 안의 `../<편>/` import는 새 구조에서도 그대로 돌아가므로 **옮기는 날 고칠 필요는 없다**(실험에서 확인).

## 5. 새 구조

```
<새 비공개 저장소>/
├─ CLAUDE.md                  # 100줄 안: 채널 고르는 법, 지도, 승인 셋, 공통 금지
├─ package.json, node_modules/  # 루트에 하나(부록 A-2). Remotion + vitest + typescript + @types/node
├─ .claude/
│  ├─ agents/                 # 일곱. 채널 이름·계정·말투 없음. 첫 줄에 「채널 id를 받는다」
│  └─ skills/
│     ├─ board/  orchestrate/  plan/  narration/  remotion/  screen/  cover/  render/  learn/
│     ├─ research/  performance/
│     └─ platform-instagram/  platform-youtube/  platform-naver/  platform-threads/   # 올리기·읽기·답글·제한
├─ engine/
│  ├─ remotion/               # src/{index.ts,Root.tsx}, remotion.config.ts, public/channels → ../../../channels
│  ├─ kit/                    # timing, motion, parts, cover 틀, base.css, fonts (채널 색·캐릭터 없음)
│  ├─ tools/                  # board.mjs finish.sh cover.sh clean-out.mjs new-episode.mjs publish-prep.mjs …
│  ├─ studio/                 # api, web, dev.mjs, deploy.sh, status.json
│  └─ tests/                  # channels/*/ 를 돌며 검사
├─ channels/
│  └─ unmute/
│     ├─ channel.json         # 기계가 읽는 값: 계정, 채널 id, 음성, 시리즈 색, 해시태그, 쓰지 않는 낱말, 링크
│     ├─ CHANNEL.md           # 사람·에이전트가 읽는 글: 대상, 말투, 그림체, 커버, 캡션 틀, 조사처 (15 KB 안)
│     ├─ decisions.md         # 날짜 · 사용자 말 · 어느 규칙을 바꿨나
│     ├─ episodes.json topics.json metrics.json hypotheses.json
│     ├─ kit/  brand/  research/  reviews/  posts/
│     └─ episodes/<편>/       # script.md storyboard.html retro.md Episode.tsx Cover.tsx *.css assets/
└─ out/<채널>/<편>/           # Git에 넣지 않는다
```

정한 까닭:

- **채널 하나 = 폴더 하나.** 채널을 더하는 일은 `channels/<id>/`를 만드는 것뿐이고 `engine/`과 `.claude/`는 고치지 않는다. 이것이 되는지가 구조의 시험이다: `grep -rE 'unmute|뮤트|교회|X32' engine .claude`가 0줄
- **값은 `channel.json`, 글은 `CHANNEL.md`.** 도구는 JSON만 읽고, 에이전트는 스킬(공통) + `CHANNEL.md`(채널) 둘만 읽는다
- **`out/`은 채널 폴더 밖에 둔다.** `public/` 아래에 렌더 결과를 쓰게 되면 Studio가 다시 읽을 수 있다(확인하지 않았다). 지우기·`.gitignore`도 한 줄이다
- **형식 층(`formats/`)은 만들지 않는다.** 둘째 형식이 실제로 생길 때 `screen`·`remotion`·`narration`에서 뗀다
- 채널마다 스킬을 복사하지 않는다. 플랫폼 규칙 61 KB가 열 벌이 된다

### 5.1 지금 → 새 자리

| 지금 | 새 자리 |
|---|---|
| `video/CLAUDE.md` 5-28·113-184 | 루트 `CLAUDE.md`(지도·승인·금지)와 각 스킬. 같은 내용은 지운다 |
| `video/CLAUDE.md` 30-95 | 스킬 `board` |
| `video/CLAUDE.md:3`, HyperFrames·01편 줄 | 옮기지 않는다(옛 저장소에 남는 기록) |
| 루트 `CLAUDE.md`의 「대상과 문체」「실제 기기 표기」 | `channels/unmute/CHANNEL.md`(사이트 저장소에도 남긴다) |
| 루트 `CLAUDE.md`의 「브라우저」「Git」 | 새 루트 `CLAUDE.md` |
| `agents/video-planner.md` 51-147·224-271 | 공통 → 스킬 `plan`, 채널(목표·커버·캡션 틀·출처 목록) → `CHANNEL.md` |
| `agents/video-*.md`, `post-uploader.md`의 나머지 | `.claude/agents/`(역할·입력·마지막 답만) |
| 에이전트·스킬의 「사용자가 정한 것」 절 | 채널 것 → `decisions.md`, 공통인 것 → 해당 스킬 한 줄 |
| `video-board` 6-53·99-175 / 54-98 | `board` / `orchestrate` |
| `video-storyboard` + 틀 | `plan`(틀의 색은 `channel.json`에서) |
| `video-screen-rules` 1절 영역 표 | `platform-instagram`(제한), `screen`은 가리키기만 |
| `video-screen-rules` 2·4·6·9절 / 3·5·7·8절, `special.md`, `shading.*` | `screen` / `CHANNEL.md` 「그림체」와 `channels/unmute/research/` |
| `video-thumbnail` 6-70 / 71-109 | `CHANNEL.md` 「커버」 + `channel.json` `series` / `cover` |
| `video-narration` 25-29·35-38 / 나머지 | `channel.json` `voices`·`words` / `narration` |
| `video-remotion`, `video-render`의 「기술 요령」 | 같은 스킬의 `tips.md`(필요할 때 읽는다). 채널 부품 요령은 `kit/README.md` |
| `video-edit-rules` + `retros/README.md` | `learn` |
| `video-topic-research`, `video-performance-review`(53-110 빼고) | `research`, `performance` |
| `instagram-upload` + `instagram-reply` + 성과 읽기(인스타그램) | `platform-instagram/{SKILL,publish,insights,reply}.md` |
| `youtube-upload`, `naver-clip-upload`, `post-upload` 64-71·114-128 | `platform-youtube`, `platform-naver`, `platform-threads` |
| `post-upload` 10-63 | `plan/posts.md`와 `CHANNEL.md` |
| `account-warmup` | `research/warmup.md`(검색말은 `channel.json`) |
| 밖에서 들인 스킬 34개(`skills-lock.json`) | 릴스가 실제로 쓰는 것만(`social`, `marketing-psychology`, `copywriting`, `video`, `remotion-*` 몇 개, `ffmpeg-skill`). 나머지는 들이지 않는다 |
| `video/episodes/<편>/` + `remotion/src/episodes/<편>/` + `retros/<편>.md` | `channels/unmute/episodes/<편>/`(회고는 `retro.md`) |
| `video/out/<편>/` | `out/unmute/<편>/`(옮기는 날 `ready`인 편만. 나머지는 S3에 있다) |
| `video/out/brand-draft/`, `channel-*.png`, `shared/character/`, `channel-art.sh` | `channels/unmute/brand/` |
| `video/shared/audio/`, `base-comment.txt` | `channels/unmute/brand/audio/`, `brand/base-comment.txt` |
| `video/shared/fonts/` | `engine/kit/fonts/` |
| `video/shared/{theme.css,motion.js}`, `tools/timing.py`, `episodes/01-hz-eq-numbers/` | 옮기지 않는다 |
| `tools/blender/` | `channels/unmute/kit/blender/` |
| `remotion/src/shared/{timing,motion,parts,fonts}`, `base.css`, `cover.*` | `engine/kit/`(뮤·시리즈 색은 뺀다) |
| `remotion/src/shared/{mue.ts,twoline.tsx,quiz.tsx}`, `src/audio/dsp/{biquad,comb,dynamics}.ts` | `channels/unmute/kit/` |
| `video/{episodes,topics,metrics,hypotheses}.json`, `reviews/`, `posts/` | `channels/unmute/` |
| `benchmark.md`, `research/`, `warmup-log.md`, `docs/research/`의 릴스 문서(reels-design-reference, reference-*, flod-*, worshipmusic-*, character-drawing, claude-code-js-video, naver-clip) | `channels/unmute/research/`. `naver-clip.md`·`claude-code-js-video.md`는 공통이므로 스킬 쪽 |
| `planning.md` | 「캐릭터 뮤」 절 → `brand/README.md`, 나머지는 버린다 |
| `video/tools/`, `video/studio/`, 시험 셋 | `engine/tools/`, `engine/studio/`, `engine/tests/` |
| `video/board/`, `index.html`, `pipeline.svg` | 버린다 |
| `docs/reels-board-plan.md` | `engine/studio/README.md`(디자인·사용성 규칙만) |
| `lessons` 칸의 `src/content/lessons/…` | 공개 주소 `https://sound.changyeon.dev/lessons/…`. 칸 이름은 `sources` |

### 5.2 옮기는 순서

1. 새 저장소에 `engine/`, `channels/unmute/`, `.claude/`를 만든다. 감시·게시는 옛 저장소에서 계속 돈다. 이력이 필요하면 `git filter-repo`로 `video/`와 릴스 에이전트·스킬만 떼어 온다(옛 저장소는 공개, 새 저장소는 비공개다)
2. 시험으로 확인한다: 편 25개·커버 25개가 잡히는지, 28편 정지 화면이 지금과 같은지, `grep` 시험이 0줄인지
3. **12-19 예약 7편이 모두 끝난 뒤** 감시를 끄고 `pull`, DB·S3를 채널 키로 복사, API·웹 배포, 개수 대조, 새 저장소에서 감시 시작
4. 예약 작업 둘의 경로를 바꾼다. 이날 바꾸지 않으면 2시간마다 옛 저장소에 커밋이 쌓인다
5. 하루 지나 문제가 없으면 옛 저장소에서 `video/`와 릴스 에이전트·스킬을 지운다. 사이트가 쓰는 `video/shared/character/` 그림은 먼저 사이트 쪽으로 복사한다. 지워도 옛 저장소는 공개라 Git 이력에는 기획서·성과 자료가 그대로 남는다. 이력까지 지우는 것은 강제 푸시라서 사용자가 정할 일이다
6. 둘째 채널은 빈 `channels/<id>/`로 한 편을 끝까지 만들어 본다. 그때 `engine/`을 고쳐야 했던 곳이 남은 섞임이다

## 부록 A. 실험: `require.context`와 `staticFile`

스크래치에 `video/remotion/node_modules`(APFS 복제), 편 25개, `src/shared`, dsp 세 파일을 복사해 새 폴더 모양으로 돌렸다. 저장소의 캐시에는 쓰지 않았다.

| # | 물음 | 결과 |
|---|---|---|
| 1 | Remotion 4.0.549(webpack 5.105.0)에서 `src/` 밖 폴더를 `require.context`로 모을 수 있나 | **된다.** `../../channels`에서 영상 25 + 커버 25 = 50개. 번들 3.8초, `remotion compositions` 전체 6.4초(캐시 끔). 길이도 완성본과 맞다(19편 150.10/150.10초, 25편 81.47/81.50초, 27편 84.40/84.42초, 28편 93.30/93.31초). 20초 화면 SSIM 0.977~0.984(완성본은 압축본) |
| 2 | 밖에 있는 편이 `gsap`·`@remotion/gsap`을 찾나 | `node_modules`가 **저장소 루트**면 webpack·tsc 모두 된다(tsc 오류는 `@types/node` 없음 1줄). `engine/` 안에만 있으면 `Can't resolve '@remotion/gsap'`으로 실패한다. webpack은 `resolve.modules`로 풀리지만 tsc 출력이 9,915줄 남는다. → 루트에 둔다 |
| 3 | 편 CSS가 부딪치나 | **부딪친다.** 두 채널이 같은 `.ep`를 쓰면 빨강(`7a2b23`) 채널이 초록(`0b5e40`)으로 찍혔다. 고치는 법 둘을 확인했다: ① `REMOTION_EP=<편>`으로 그 편만 `ctx(k)` 호출(CSS도 그 편만 들어온다) ② `*.module.css`(설정 없이 된다). 지금 25편은 ①을 켜고 끈 20초 화면이 25편 모두 같았다. 즉 지금은 번호 이름(`.e28`)이 잘 막고 있다 |
| 4 | `public/` 안 링크는 어떻게 되나 | 링크는 **복사하지 않고 실제 경로의 링크로 넘긴다**(`copy-dir.js`). `channels/`를 `public/`으로 바로 지정하면 통째로 복사한다: 200 MB 파일 하나를 넣자 번들이 43 → 251 MB가 됐다. → `engine/remotion/public/`은 진짜 폴더로 두고 그 안에 `channels` 링크 하나. `public/` 자체가 링크면 거절된다(`validate-public-dir.js`가 `lstat`로 본다) |
| 5 | 편 소리·그림이 편 폴더에 있어도 되나 | 된다. `staticFile('channels/unmute/episodes/<편>/assets/…')`로 부른다. 번들마다 `public/`은 하나이고, 링크 방식은 이 Mac에서 렌더할 때만 통한다(클라우드 렌더로 가면 복사해야 한다). 파일 목록은 10,000개까지 읽는데 지금 924개다 |
| 6 | 개발 화면에서 밖의 파일을 고치면 바로 바뀌나 | 된다. 고친 편 271 ms, 새 채널에 만든 편도 218 ms 만에 다시 켜지 않고 잡혔다 |
| 7 | id에 쓸 수 있는 글자 | `^([a-zA-Z0-9-一-鿿])+$`(`validate-composition-id.js`). `/`와 `_`는 안 된다. → `<채널>-<편>` |

돌아간 `Root.tsx`:

```tsx
import React from 'react';
import {Composition, Still} from 'remotion';
import {FPS, timeScenes} from './shared/timing';
declare const require: {context(dir: string, deep: boolean, re: RegExp): {keys(): string[]; (k: string): any}};
const ctx = require.context('../../channels', true, /^\.\/[a-z0-9-]+\/episodes\/\d{2}-[a-z0-9-]+\/(Episode|Cover)\.tsx$/);
const only = process.env.REMOTION_EP;
export const Root: React.FC = () => (
  <>
    {ctx.keys().filter((k) => !only || k.includes(`/${only}/`)).map((k) => {
      const [, ch, , ep, file] = k.split('/');
      const m = ctx(k);
      return file === 'Cover.tsx'
        ? <Still key={k} id={`${ch}-${ep}-cover`} component={m.Cover} width={1080} height={1920} />
        : <Composition key={k} id={`${ch}-${ep}`} component={m.Episode} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: m.SCRIPT, scenes: []}} calculateMetadata={timeScenes} />;
    })}
  </>
);
```

두 채널에 같은 편 이름이 있으면 `REMOTION_EP`는 `unmute/episodes/01-…`처럼 채널까지 적어야 한다(위 거르기는 편 이름만 본다).

## 부록 B. 확인하지 못한 것

- 5절 나무 그대로의 깊이. 실험은 `engine/src/`에서 `../../channels`로 했다. 제안은 `engine/remotion/src/`라 `../../../channels`가 된다(한 단계 차이, 같은 방식)
- 배포된 Lambda 권한이 `../course/infra/studio.yaml`과 같은지. 3절의 「인프라는 바꿀 것이 없다」는 이 파일만 보고 쓴 것이다
- DB·S3의 실제 내용(AWS를 부르지 말라는 조건). 키 모양은 코드로만 확인했다
- Aside가 한 브라우저에서 인스타그램 계정 여러 개를 어떻게 다루는지. 10채널에서 가장 큰 미지수다
- 에이전트가 「먼저 읽는 것」을 실제로 끝까지 읽는지. 2.1의 402·534 KB는 문서가 시키는 양이다
- 새 구조에서 전체 렌더(`remotion render`)와 `finish.sh`. 정지 화면과 길이까지만 봤다
- `out/`을 `public/` 아래에 두었을 때 Studio가 다시 읽는지
- 실험 중 Remotion이 크롬 헤드리스(133.7 MB, `remotion.media`)를 스크래치에 스스로 내려받았다. 실험 폴더와 함께 지웠다
