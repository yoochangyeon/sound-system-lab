---
name: video-edit-rules
description: 릴스 편집 규칙을 관리하는 법. 사용자가 영상에 대해 정한 것(좋다·별로다·이렇게 바꾸자)과 만들면서 배운 것(제작 회고, 스킬에 올리는 기술 요령, 화면 규칙 제안)을 어디에 어떤 형식으로 적는지, 옛 규칙과 부딪칠 때 어떻게 고치는지, 규칙끼리 어긋난 곳을 어떻게 찾는지를 담는다. "이 규칙 적어 둬", "앞으로 영상은 이렇게 해", "편집 규칙 정리해 줘", "규칙 어긋난 데 없는지 봐 줘"에 쓴다.
---

# 릴스 편집 규칙 관리

다음 편을 만드는 에이전트는 문서만 읽고 일한다. 그래서 정해진 것은 **같은 작업 안에서** 문서에 적는다. 적지 않은 결정은 다음 편에서 사라진다.

## 규칙이 사는 곳

| 무엇 | 정본 |
|---|---|
| 릴스 전체(단계, 승인 셋, 공통 금지, 폴더), 상황판 | `video/CLAUDE.md` |
| 화면(구도·영역·색·글자·그림자·움직임·실물·3D) | 스킬 `video-screen-rules`(기획자와 편집자가 같이 본다) |
| 커버 | 스킬 `video-thumbnail` |
| Remotion 코드·애니메이션 규칙 | 스킬 `video-remotion` |
| 나레이션·소리·크레딧 | 스킬 `video-narration` |
| 렌더·자체 검수·전후 비교·파일과 용량 | 스킬 `video-render` |
| 렌더 뒤 검수(한국어·사실·기획 의도) | `.claude/agents/video-reviewer.md` |
| 기획(목표, 구성, 후킹, 제목, 화면·소리 기획, 커버, 캡션, 이론 검토, 확인표) | `.claude/agents/video-planner.md` 「기획 규칙」(2026-12-14부터 정본. 따로 「사용자가 정한 것」을 두지 않는다) |
| 레퍼런스 비교 기록, 캐릭터 「뮤」 | `video/planning.md` |
| 편마다 만들며 배운 것 | `video/retros/<편 id>.md` |
| 에이전트가 먼저 지킬 것(한 줄 요약) | `.claude/agents/video-scout.md`·`video-editor.md`·`video-uploader.md`·`video-analyst.md`의 「사용자가 정한 것」(편집자는 편집자에게만 걸리는 결정만) |
| 하는 법(순서, 명령, 틀) | `.claude/skills/`의 `video-board`·`video-topic-research`·`video-storyboard`·`video-remotion`·`video-narration`·`video-render`·`video-thumbnail`·`video-edit-rules`·`instagram-upload`·`youtube-upload` |
| 규칙을 구현한 코드 | `video/remotion/src/shared/`(`base.css`·`motion.ts`·`timing.ts`), `video/tools/` |

수치의 정본은 위 표의 스킬이다(2026-12-14: `video/CLAUDE.md`의 화면·애니메이션·나레이션·소리·렌더 절을 스킬로 옮겼다). 다른 문서는 요지 한 줄과 「수치는 스킬 `video-screen-rules`」처럼 가리키기만 한다. 같은 수치를 두 곳에 적으면 한쪽만 고쳐져 어긋난다. 예외는 일하면서 바로 봐야 해서 수치를 옮겨 적어 둔 `video-storyboard`(영역 표와 스토리보드 틀의 CSS)다. `video-screen-rules`의 영역 수치를 고치면 이것도 같은 작업 안에서 고친다.

## 규칙의 세 종류

| 종류 | 언제 | 어떻게 |
|---|---|---|
| 사용자 결정 | 사용자가 좋다·별로다·이렇게 바꾸자고 했다 | 바로 적는다. 날짜 + 「사용자 결정」 + 까닭 한 줄 |
| 만들며 배운 것 | 렌더·검사·게시 결과에서 알게 됐다 | 그 편의 제작 회고에 적는다. 다음 편에도 쓸 기술 요령이면 해당 스킬에 한 줄 올리고 보고한다(아래) |
| 제안 | 에이전트가 더 낫다고 생각한다. 화면에 보이는 규칙(색·구도·움직임·글자)은 배운 것이라도 여기다 | **규칙을 고치지 않는다.** 마지막 답에 「규칙 제안」으로 보고하고 사용자가 정하면 그때 적는다 |

## 사용자 결정을 적는 순서

1. 주인 문서를 고른다: 위 「규칙이 사는 곳」 표에서 고른다(화면이면 `video-screen-rules`, 커버면 `video-thumbnail`, 나레이션·소리면 `video-narration`, 코드면 `video-remotion`, 렌더·파일이면 `video-render`, 기획이면 `.claude/agents/video-planner.md` 「기획 규칙」의 맞는 절, 릴스 전체·상황판이면 `video/CLAUDE.md`)
2. 그 문서의 맞는 절에 규칙을 적는다. 형식:

   ```
   - **<규칙 한 문장>**(YYYY-MM-DD 사용자 결정: 「<사용자가 한 말>」. <까닭 한 줄>)
   ```

   언제부터인지 적는다(「02편부터」). 게시한 편은 고치지 않으므로 「게시한 01·01-v2는 그대로 둔다」처럼 예외도 적는다
3. **옛 규칙과 부딪치면 옛 규칙을 고쳐 쓴다.** 아래에 덧붙이지 않는다. 게시한 편이 옛 규칙을 따랐을 때만 「그 전 01-v2는 …였다」를 괄호로 남긴다
4. 다른 쪽 문서에 요지 한 줄을 맞춘다(없으면 더하고, 다르게 적혀 있으면 고친다)
5. 그 결정에 영향받는 에이전트 파일의 「사용자가 정한 것」에 한 줄을 더한다: `- <요지> (YYYY-MM-DD)`. 그 일을 하는 에이전트만 고른다(편집자만 하는 일이면 `video-editor`, 게시 규칙이면 `video-uploader`). 화면 규칙은 기획자·편집자가 미리 불러 두는 `video-screen-rules`가 정본이므로, 에이전트 파일에는 요지 한 줄만 두고 수치는 적지 않는다. 기획 결정은 1에서 이미 `video-planner.md`에 적었으므로 다시 적지 않는다
6. 하는 법이 바뀌면 해당 스킬을 고친다. 코드로 구현된 규칙이면 코드도 같이 고친다(`base.css`의 뼈대, `timing.ts`의 앞뒤 여유, `finish.sh`의 음량)
7. 남은 옛 표현을 찾는다:

   ```bash
   grep -rn "<옛 규칙의 핵심어>" video/CLAUDE.md .claude/agents/video-*.md .claude/skills/
   ```

## 만들며 배운 것을 적는 순서

(2026-12-14 사용자 결정: 배운 것은 편마다 회고에 적고 `video/CLAUDE.md`에는 적지 않는다. 기술 요령은 편집자가 스킬에 올리고, 화면에 보이는 규칙은 사용자가 정한다)

1. 그 편의 제작 회고 `video/retros/<편 id>.md`에 적는다(없으면 만든다. 꼴은 `video/retros/README.md`). 형식: `- **<교훈 한 문장>** <무슨 일이 있었는지, 수치>`
2. 다음 편에도 쓸 **기술 요령**(렌더 옵션·코드 함정·도구 사용법)이면 아래 「기술 요령 올리기」대로 스킬에 한 줄 올리고 마지막 답에 보고한다
3. **화면에 보이는 규칙**(색·구도·움직임·글자)이 될 만하면 고치지 않고 마지막 답에 「규칙 제안」으로 적는다. 사용자가 정하면 「사용자 결정을 적는 순서」대로 `video-screen-rules`에 적는다
4. 기획 쪽 교훈(구성, 문장, 길이)은 기획자 몫이다. 규칙이 될 만하면 「규칙 제안」으로 적는다(사용자가 정하면 `.claude/agents/video-planner.md`에 적는다)

## 기술 요령 올리기

| 요령 | 스킬 |
|---|---|
| Remotion·GSAP·three.js 코드, 정지 화면, 타입 검사 | `video-remotion` |
| 일레븐랩스, 나레이션 표기, 시험음·효과음·음악 ffmpeg | `video-narration` |
| 렌더 옵션, `finish.sh`, `phone-overlay.py`, 컨택트 시트, 전후 비교, `out/` 정리 | `video-render` |

- 그 스킬의 「기술 요령」 절 맨 아래에 한 줄을 더한다: `- <요령 한 문장> (YYYY-MM-DD, NN편)`. 회고에는 「`video-remotion` 기술 요령으로 올렸다」만 남긴다
- 이미 있는 규칙·요령과 부딪치면 새 줄을 더하지 않고 그 줄을 고쳐 쓴다. 사용자 결정이 붙은 줄은 고치지 않고 「규칙 제안」으로 보고한다
- 마지막 답에 올린 스킬과 줄을 적는다(메인 세션이 커밋한다)

## 좋은 규칙의 조건

- **확인할 수 있다.** 「글자는 크게」가 아니라 「글자는 28px 이상, 본문은 50px 안팎」. 무엇으로 확인하는지도 적는다(`remotion still` 정지 화면, `phone-overlay.py`, `ffprobe`, `npm run check`)
- **까닭이 붙어 있다.** 까닭이 없으면 다음 사람이 예외인지 판단하지 못한다
- **한 문장에 규칙 하나.** 「~하고 ~하며 ~한다」로 묶지 않는다
- '~한다' 체로 쓴다. 이모지와 꾸밈말을 쓰지 않는다

## 규칙 점검 (어긋난 곳 찾기)

규칙을 크게 고쳤거나 「규칙 정리해 줘」를 받으면 아래를 본다. 찾은 것은 고치지 말고 표로 보고한다. 사용자 결정이 분명한 쪽으로 맞추는 것만 바로 고친다.

1. 에이전트 파일의 「사용자가 정한 것」 줄마다 정본(위 「규칙이 사는 곳」의 스킬, `video-planner.md`)에 같은 규칙이 있는지, 내용이 같은지
2. 같은 수치가 두 문서에 다르게 적힌 곳(영역 y값, 글자 크기, 음량 dB·LUFS, 길이 초)
3. 문서의 규칙과 코드가 다른 곳: `video/remotion/src/shared/`의 뼈대·시간 여유와 그 편 `episode.css`의 색, `video/tools/finish.sh`의 음량, 스토리보드 틀(`.claude/skills/video-storyboard/storyboard-template.html`)의 영역과 자막 폭, 스킬 `video-storyboard`에 옮겨 적은 영역 표와 `video-screen-rules`의 표
4. 없는 파일을 가리키는 곳. 문서에 백틱으로 적힌 저장소 경로가 실제로 있는지 본다(`<편>` 같은 자리표는 건너뛴다):

   ```bash
   grep -rhoE '`(video|\.claude|docs|src)/[A-Za-z0-9_./-]+`' video/CLAUDE.md video/planning.md video/retros/*.md .claude/agents/video-*.md .claude/skills/*/SKILL.md .claude/skills/video-screen-rules/special.md | tr -d '`' | sort -u | while read -r p; do [ -e "$p" ] || echo "없음: $p"; done
   ```

5. 문서에 「할 일」로 남아 있는 것(`grep -n "할 일" video/CLAUDE.md .claude/skills/video-*/SKILL.md`). 끝난 것은 지우고, 남은 것은 보고한다

## 하지 않는 것

- 사용자 결정 없이 규칙을 바꾸거나 지우지 않는다
- 게시한 편의 폴더를 새 규칙에 맞춰 고치지 않는다
- 사이트 쪽 규칙(루트 `CLAUDE.md`, `docs/prd.md`)을 고치지 않는다. 영상 규칙이 사이트 규칙과 부딪치면 보고한다
