---
name: video-remotion
description: 릴스 화면 코드를 Remotion으로 짜는 법. 버전 고정과 명령(list·check·studio·render·still), 화면 코드 폴더(Episode.tsx·episode.css·Root.tsx), 애니메이션 규칙(프레임만으로 정해지는 화면, useGsapTimeline 하나, Clip, 막히는 GSAP 기능, 시각 t의 식, staticFile), 「새 편 만들기」 4~6단계(폴더 만들기, 장면 짜고 검사, 정지 화면 보기)와 편집자가 올린 기술 요령을 담는다. "장면 짜 줘", "Episode.tsx 고쳐 줘", "remotion still 찍어 줘", "타입 오류", "GSAP이 막혀"에 쓴다.
---

# 릴스 Remotion 화면 코드

`video/remotion/`의 Remotion 프로젝트로 장면을 짜는 법이다(2026-12-14: `video/CLAUDE.md`의 「환경」 Remotion 부분, 「애니메이션 규칙」, 「새 편 만들기」 4~6단계를 이 스킬로 옮겼다). 화면에 무엇을 어디에 둘지는 스킬 `video-screen-rules`, 나레이션과 시간표는 `video-narration`, 렌더는 `video-render`에 있다.

## 환경

- Remotion은 `video/remotion/package.json`에 4.0.549로 고정한다. `remotion`과 `@remotion/*`는 모두 같은 버전이어야 한다. 처음 한 번 `cd video/remotion && npm ci`. 렌더용 브라우저(Chrome Headless Shell)는 첫 렌더 때 `node_modules/.remotion/`에 받아진다
- 명령은 `video/remotion/`에서 돌린다: `npm run list`(편 목록과 길이), `npm run check`(타입 검사), `npm run studio`(브라우저 미리 보기), `npm run render -- <편> ../out/<편>/<편>.raw.mp4`, `npx remotion still <편> <파일.png> --frame=<프레임>`

Node 버전, Remotion 라이선스, HyperFrames(옛 편) 규칙은 `video/CLAUDE.md` 「환경」.

## 4~6단계: 폴더, 장면, 정지 화면

4. 화면 코드 폴더를 만든다: `video/remotion/src/episodes/<번호>-<주제>/`에 `Episode.tsx`(장면·타임라인·소리)와 `episode.css`를 쓰고, `src/Root.tsx`에 `<Composition id="<번호>-<주제>" ...>` 한 줄을 건다. `01-hz-eq-numbers-v2`를 본으로 삼는다. 편 폴더(`video/episodes/<번호>-<주제>/`)에는 기획자가 둔 `script.md`·`storyboard.html`과 나레이션이 있다. **편 폴더를 비우거나 지우지 않는다.** 기획서와 스토리보드는 커밋 전이라 거기에만 있다. 스토리보드의 HTML은 그대로 붙이지 못하고 JSX로 옮겨 쓴다(`class` → `className`, `style`은 객체)
   - `video/remotion/node_modules/`가 없으면 `cd video/remotion && npm ci`. 폴더가 이미 있으면 그대로 쓴다
   - 스토리보드의 컷마다 배치(1080×1920 좌표)와 움직임을 JSX로 옮긴다. 위쪽 제목(A안), 2~3초마다 바뀌는 요소, 자막 핵심 단어 노란 글자, 효과음 `<Audio>`를 넣는다. 배치·움직임은 더 나은 쪽으로 바꿔도 된다(`.claude/agents/video-editor.md` 「지킬 것」, 2026-12-14)
   - `Episode.tsx`의 `SCRIPT`에 장면마다 나레이션·시험음 파일을 적는다(시간표는 `timeScenes`가 정한다. 스킬 `video-narration` 「시간표」)
5. 장면을 짜고 검사한다(`video/remotion/`에서): `npm run check`(타입 오류 0), `npm run list`(편이 목록에 뜨고 길이가 기획과 맞는지). 안전 영역·색 대비·자막 읽는 시간을 재 주는 자동 검사는 없다(HyperFrames의 `check --safe-zone reels`에 해당하는 것이 Remotion에 없다). 6단계 정지 화면과 8단계 컨택트 시트(스킬 `video-render`)에서 스킬 `video-screen-rules`의 영역 표로 직접 확인한다
6. 정지 화면을 보고 고친다: `npx remotion still <편> <스크래치 폴더>/<이름>.png --frame=<초 × 30>`(한 장에 약 2초). 렌더 전에 Claude가 이미지를 직접 읽는다. 장면마다 움직임 앞·가운데·뒤를 찍는다
   - 장면마다 시작 직후와 가운데의 정지 화면을 스토리보드의 같은 컷과 나란히 보고, 빈 화면, 잘린 글자, 영역표 밖 글자, 위쪽에 몰린 그림을 고친다. 한 화면에서 움직이는 것을 센다(스킬 `video-screen-rules` 6절)

## 애니메이션 규칙

- 모든 화면은 프레임 번호만으로 정해져야 한다. Remotion은 프레임을 여러 탭에서 순서 없이 그린다. `Date.now`, `requestAnimationFrame`, `setTimeout`, 시드 없는 `Math.random`, 렌더 중 `fetch`, CSS `transition`·`animation`을 쓰지 않는다
- 편 하나는 컴포넌트 하나(`Episode.tsx`)이고, `useGsapTimeline`(`@remotion/gsap`)으로 만든 타임라인 하나가 모든 장면을 움직인다. 시각은 초로 적고 장면 시작(`scenes[i].from / fps`)에서 잰다. 무한 반복(`repeat: -1`)을 쓰지 않는다
- 장면 요소는 `<Clip scene={scenes[i]}>`(`shared/parts.tsx`)로 감싼다. 그 장면 시간에만 보이고 DOM에는 늘 있어서 타임라인이 처음부터 모든 요소를 잡는다. `<Sequence>`로 감싸면 요소가 떼였다 붙어 타임라인이 다시 만들어진다
- `@remotion/gsap`은 프레임마다 값이 달라질 수 있는 것을 오류로 막는다(2026-12-12 시험). 막히는 것: 콜백(`onUpdate`·`onStart`·`onComplete`), 숫자 객체 트윈(`tl.to({v: 0}, ...)`), `timeline.call()`, 타임라인 밖 트윈(0초 `gsap.set`은 된다), `random()`. 되는 것: 선택자 대상의 `to`·`from`·`fromTo`·`set`, `stagger`, `yoyo`·`repeat`, `attr`, `snap`, `modifiers`
- 파형·곡선·세는 숫자처럼 매 프레임 새로 그리는 것은 `onUpdate` 대신 컴포넌트에서 시각 `t = useCurrentFrame() / fps`의 식으로 계산해 JSX에 넣는다. `shared/motion.ts`의 `tween(t, 시작, 길이, from, to, ease)`가 GSAP ease 이름 그대로 값을 준다. 글자를 바꾸는 것도 `t`의 조건식으로 쓴다(01-v2의 파형·EQ 곡선·`#readout`)
- React가 프레임마다 값을 바꾸는 속성(`d`, 글자, `style`의 값)을 GSAP으로 같이 움직이지 않는다. 한 속성은 한쪽만 맡는다
- 소리는 `<Audio src={staticFile(...)} from={프레임} volume={...}>`(`@remotion/media`)로 깐다. 나레이션과 시험음은 `<Voices scenes={scenes}>`가 시간표대로 깐다
- 파일은 `staticFile()`로 부른다(`public/` 기준: `episodes/<편>/assets/...`, `shared/...`). 사이트의 순수 함수(`src/audio/dsp/`)는 상대 경로로 바로 import해 실제 값으로 그릴 수 있다(2026-12-12 시험: `biquadResponseDb`로 HPF 응답 곡선, `@remotion/media-utils`의 `visualizeAudio`와 `binsToThirdOctave`로 소리에 반응하는 미터). 사이트의 React 컴포넌트(`ResponseGraph`)는 돌기는 하지만 크기·색이 사이트용이라 영상에 그대로 쓰지 않는다
- 영상 뿌리는 `className="ep aa <편 클래스>"`다. `aa`는 macOS에서 글자가 굵게 보정되는 것을 끈다(`-webkit-font-smoothing: antialiased`, 옛 영상과 같은 굵기). 커버는 `aa` 없이 쓴다

## 기술 요령

편을 만들며 알게 된, 다음 편에도 쓸 렌더 옵션·코드 함정·도구 사용법을 편집자가 한 줄씩 더한다(2026-12-14 사용자 결정. 스킬 `video-edit-rules` 「기술 요령 올리기」). 형식: `- <요령 한 문장> (YYYY-MM-DD, NN편)`. 화면에 보이는 규칙(색·구도·움직임·글자)은 여기에 적지 않는다.

- 카메라 밀고 당기기는 `shared/motion.ts`의 `camAt(t, [[시각, 초, 배율, x, y], …])`로 시각 t의 {k, x, y}를 얻고, 판 안 그림 전체를 감싼 층(`position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; transform-origin: 0 0`)에 `transform: camXf(cam, 판left, 판top)`을 준다. 판(`.view`)은 `overflow: hidden`으로 자르고, 판 밖에 있어야 하는 손가락·딱지는 같은 cam으로 `camXf(cam)`을 건 위층에 둔다. 키우는 동안 흐려지는 PNG는 2배 크기로 그린 장을 쓴다 (2026-12-15, 11편에서 옮김)
- 카메라 축 c와 배율 k로 판 안에 보이는 범위는 `c + (판끝 − c)/k`다. 글자 상자 [a, b]가 반쯤 잘리지 않으려면 왼쪽 경계 `c − (c − 판왼끝)/k`가 a 이하(통째로 안)거나 b 초과(통째로 밖)가 되게 c를 고르고, 위아래도 같다. 당기는 동안 판 끝은 처음 자리와 끝 자리 사이의 글자를 반드시 한 번 지나가므로, 끝 자리에서 밖에 둔 글자도 도중 프레임에서는 반쯤 걸린다. 그런 글자는 끝 자리에서도 안에 들어오게 고른다. 고른 뒤 그 장면을 정지 화면으로 한 장 찍는다 (2026-12-15, 12편)
- 그림자 필터 `SHADE`(`#sh-lift` 등)는 SVG 안에서만 쓴다. HTML 부품(칸·딱지·손잡이)은 같은 값을 CSS 변수(`--ground: 3px 5px 4px rgba(21,23,26,.34), 12px 20px 26px rgba(21,23,26,.17)`, `--lift: 6px 10px 5px …, 10px 22px 24px …`, `--press: 2px 3px 3px …`)로 `box-shadow`에 건다. 인라인 `boxShadow`가 있는 부품은 `var(--ground)`를 거기에 이어 붙여야 덮이지 않는다 (2026-12-15, 12편)
- 한 번들에 모든 편의 CSS가 같이 실리므로, 편의 `episode.css`가 `.eNN-cover svg { overflow: visible }`을 걸어 두었으면 새 커버의 뿌리 이름을 `eNN-cv`처럼 바꾸고, 확대 칸으로 쓰는 안쪽 `<svg viewBox>`에는 `style={{overflow: 'hidden'}}`을 직접 준다(안 주면 확대 칸 밖으로 그림이 넘친다) (2026-12-14, 07편 커버)
- 실물 치수(mm)로 그린 기기를 `scale(px/mm)`로 키울 때는 테두리 선에 `vectorEffect: 'non-scaling-stroke'`를 주어 4px 그대로 두고, 여러 번 쓰는 그림의 `clipPath` id는 인스턴스마다 다르게 받는다(06편 `Sm58`은 `id` 속성으로 받는다) (2026-12-14, 06·09편 커버)
- 제조사 설명서 PDF가 JS 페이지에 막히면 도서관·판매처 사본을 브라우저 User-Agent로 curl 받아 치수도를 보고, 제품 사진은 Aside로 제품 페이지를 연 뒤 이미지 주소를 받아 본다 (2026-12-14, 06·10편 커버)
- 제조사 PDF·제품 페이지가 WebFetch에 403이면 Aside REPL에서 `openTab` 뒤 `fetch`로 받아 base64로 내보내 로컬에서 풀고, `pdftoppm`으로 그림 쪽을 찍어 격자를 대고 부품 자리를 잰다(Pillow는 `/opt/homebrew/opt/python@3.14/bin/python3.14`에만 있다) (2026-12-14, 04편 커버)
- 그림 사이 넘어가기를 한 함수 `focal(pa, pb, K, u)`로 묶었다: 앞 그림의 점 pa가 다음 그림의 같은 뜻의 점 pb로 곧게 옮겨 가고 앞 그림은 `K ** u`, 다음 그림은 `K ** (u - 1)`배라 두 그림이 한 카메라처럼 움직인다. 넘어가기가 장면 경계를 걸치면(경계 0.1~0.15초 전 시작) 나가는 그림의 컴포넌트가 다음 장면 상태로 바뀌지 않게 「이 그림이 마지막으로 보이는 장면」 기준으로 상태를 가른다(18편 PicB는 `t < s4 - 0.5`까지 s2 모습) (2026-12-14, 18편)
- `remotion still`을 여러 장 찍어 볼 때는 `--scale=0.5 --log=error`로 한 장에 약 3초, 그 뒤 `ffmpeg … -filter_complex "[0:v]scale=300:-1[v0];…hstack=inputs=N"`로 가로로 이어 한 번에 읽는다(이 Mac의 ffmpeg에는 `drawtext`가 없다) (2026-12-14, 18편)
- 제조사 페이지 이미지가 확장자는 `.png`·`.jpg`인데 실제로는 AVIF로 오는 일이 있다(pro.sony). `file`로 확인하고 `ffmpeg -i x.png x.v.png`로 풀어 본다. 크기를 재려면 Pillow로 20px 격자와 100px 눈금 글자를 얹어 2배로 키워 읽는다 (2026-12-14, 17편 커버)
- CSS `filter: drop-shadow(x y …)`를 `rotate()`가 걸린 SVG `<g>`에 걸면 그림자도 같이 돌아 빛 방향이 틀어진다. 그림자 클래스는 변환 없는 바깥 `<g>`에 걸고 돌리기·옮기기는 안쪽 `<g>`에 둔다(15편 `Draw.tsx`의 `PencilMic`·`XlrMale`·`Finger`) (2026-12-15, 15편)
- SVG 초승달(바깥 호 + 안쪽 호)의 안쪽 호 반지름이 두 끝점 거리의 절반보다 작으면 브라우저가 반지름을 키워 반원으로 만들어 넓이 0이 된다. 안쪽 호 반지름은 현의 절반보다 넉넉히 크게 준다(15편 `DynMic` 망 그늘 96 → 170) (2026-12-15, 15편)
- 정지 화면을 여러 시각에 볼 때는 `remotion still`을 장마다 부르는 대신 `npx remotion render <편> <scratch>/draft.mp4 --scale=0.5 --log=error`로 반 크기 초안을 한 번 뽑고(62초 영상 약 28초) `ffmpeg -ss <초> -i draft.mp4 -frames:v 1`로 뽑아 `hstack`한다. 이 Mac의 ffmpeg에는 `drawtext`가 없고, zsh에서 맞는 파일이 없는 `rm f_*.png`는 오류로 `&&` 줄을 끊는다(`rm -f`도 같다) (2026-12-15, 20편)
- 판 구석에 늘 떠 있는 작은 글(「틈은 크게 늘려 그렸어요」 같은 그림 풀이)은 `.cam` 층 밖, `.pin` 안의 따로 된 SVG에 둔다. 카메라 층 안이면 1.15배에서 판 아래 끝 글자가 반쯤 잘린다 (2026-12-15, 20편)
- 둥근 사각의 한 변에만 빛줄을 그릴 때 `strokeDasharray`로 둘레를 자르면 모서리 호에 토막이 남는다. 그 변만 `path`(M … L …)로 긋는다 (2026-12-15, 20편)
- 카메라를 민 장면에서 판 좌표 x의 화면 자리는 `c.x + (x − c.x)·k`다. 1배에서 x 952에 끝나는 글자도 축이 그보다 왼쪽이면 버튼 기둥(960~)으로 밀려 나간다. 판 안에 다 드는지(`c + (끝 − c)/k`)와 함께 화면 오른쪽 끝 ≤ 958도 본다. 21편 `Draw.tsx`의 `Label`은 두 조건을 다 보고 6px 안에서 사라지고, 숨지 않는 딱지는 축마다 따로 잰다 (2026-12-15, 21편)
- 장면 시작 시각(효과음 · 배경음악 이음매 · 검수 시각)은 `npx remotion compositions --log=verbose 2>&1 | grep 시간표`로 읽는다. 편마다 한 줄씩 나오므로 장면 수와 끝 시각으로 그 편의 줄을 고른다. 나레이션 길이로 어림한 값과 0.2초까지 다르다 (2026-12-15, 21편)
- 같은 물건이 그 자리에서 커지거나 줄며 다음 그림으로 넘어가는 넘김(`lay`)에서는 옛 그림 안의 판 이름·이름표·딱지도 같이 커지거나 줄어 큰 글씨나 깨알 글씨가 0.5초쯤 남는다. 판 이름은 그림 층 밖에서 시각표(`[시각, 이름]`)로 한 번만 그리고, 크기가 바뀌는 그림은 이름표를 뺀 판(`Apic(false, true)`처럼 `bare` 인자)으로 그린다 (2026-12-15, 19편)
- 15편 `Draw.tsx`의 `Finger`는 길이 270의 큰 손이라 물건을 0.2배쯤으로 줄여 그린 그림에서는 건반을 덮는다. 손끝 점을 축으로 `at([x, y], 0.4)`처럼 줄여 감싼다 (2026-12-15, 19편)
- 21편 `Label`은 글자 오른쪽 끝이 화면 958을 넘으면 경고 없이 사라진다. 이름표 글자를 늘렸으면(「= 마이크 선」 → 「XLR 선 = 마이크 선」) `textW(s, size)`로 너비를 다시 재서 x를 옮기고 정지 화면에서 떴는지 본다 (2026-12-15, 19편)
- 옆모습 부품(플러그 등)을 반대쪽으로 돌릴 때 `rotate(180)`을 쓰면 위아래도 뒤집혀 위에 있어야 할 걸쇠·단추가 아래로 간다. 좌우만 바꾸려면 `scale(-k, k)`를 쓴다 (2026-12-15, 19편)
- 플러그를 잭에 꽂힌 꼴로 그릴 때 팁을 잭 가운데에 두고 플러그를 통째로 그리면 금속 축이 끝판 위에 그대로 보인다. 플러그를 잭 가운데에서 끊는 `clipPath`(userSpaceOnUse, x < 잭 x)로 감싸 그리고 잭을 그 위에 다시 그린 뒤 구멍을 금속으로 채운다. 꽂힌 정도(0~1)로 팁 x를 내는 함수 하나를 큰 그림·작은 그림이 같이 쓴다(19편 `Draw.tsx` `tsTip`·`DiBox plug`) (2026-12-15, 19편) 다만 이 방법으로는 끝판이 비스듬한 그림에서 「얹은 꼴」을 못 고쳤다(19편 고침 4). 비스듬한 면의 잭에 꽂는 그림은 아래 3D로 그린다
- 비스듬히 보이는 물건의 잭에 플러그를 꽂는 그림은 three.js 직교 카메라 3D로 그리고, `<ThreeCanvas>`를 SVG `<foreignObject>` 안에 넣어 그 SVG 그룹(카메라 확대·장면 바꿈·작은 그림 배율)에 그대로 끼운다. Remotion still·render(`--gl=angle`)에서 SVG 변환을 같이 받아 그려진다. 겹쳐 그릴 이름·구슬·손가락 자리는 같은 직교 식(`project(view, 3D 점)`)으로 내고, 끝판 글자는 면의 두 축을 투영한 SVG `matrix()`로 붙인다(`19-di-box/Di3D.tsx`) (2026-12-15, 19편)
- three.js `RoundedBoxGeometry`를 `MeshToonMaterial`로 칠하면 평평한 면에 대각선 그늘 띠가 생긴다. 채움은 `toNonIndexed()` + `computeVertexNormals()`로 면 법선을 하나로 만든 모양을 쓰고, 외곽선(뒷면 밀기)은 매끈한 원래 모양으로 그린다 (2026-12-15, 19편)
- three.js로 단면(z, y)을 상자 길이(x) 방향으로 미는 판(날개 · 홈통)은 `THREE.Shape`(x = 폭 z, y = 높이)를 `ExtrudeGeometry`로 민 뒤 `rotation={[0, -Math.PI / 2, 0]}`로 둔다. 모양의 x는 세계 z로 가고 민 방향은 −x라 `position`의 x는 먼 끝(L − 여유)으로 준다(19편 `Di3D.tsx` `wing`). 진한 색 몸통은 툰 3단만으로 윗면과 옆면이 거의 같아 보이니 윗면에 한 단 밝은 얇은 판을 얹는다 (2026-12-16, 19편)
- 공용 `sh-lift`(필터 칸 가로 160%)를 지름 60px 안쪽의 작은 물건에 걸면 둘째 그늘(dx 10 · 흐림 12)이 칸 밖에서 잘려 네모 자국이 남는다(커버 크기에서 잘 보인다). 편 Draw의 ICONS에 같은 두 그늘로 칸만 넓힌 필터(`x="-60%" y="-60%" width="240%" height="260%"`, 23편 `e23-lift`)를 두고 그쪽을 건다 (2026-12-16, 23편)
- `camAt` 단계 사이에 빈 틈(앞 단계 끝 3.2초 → 다음 단계 3.5초)이 있으면 power2.inOut 끝의 느린 구간과 합쳐 `freezedetect`가 0.6초 넘는 멈춤으로 잡는다. 첫 3초처럼 멈춤이 없어야 하는 곳은 다음 단계를 앞 단계 끝 시각에 바로 이어 붙이고(22편 s1: 0→2.6 · 2.6→5.0 · 5.0→7.3초), 당기는 동안 반쯤 잘리는 판 이름은 `CamLabel`의 `op`로 당기기 직전에 지운다 (2026-12-16, 22편)
- `<ThreeCanvas>`의 width·height는 정수여야 한다(소수면 still·render가 `must be an integer`로 멈춘다). 배율로 칸을 정하는 작은 3D(19편 `mini()`)는 `Math.round`로 감싼다. 같은 3D 물건을 시점을 바꿔 돌릴 때는 모든 시점의 `box`(캔버스 칸)를 같은 값으로 두고 az · el · S · T · C만 보간한다(칸이 바뀌면 캔버스 크기가 바뀐다). 면 글자는 `v === 시점` 대신 `az`로 가르고 도는 동안은 끈다 (2026-12-16, 19편)
- 정지 화면을 여러 장 볼 때는 `npx remotion bundle --out-dir <스크래치>/bundle`로 한 번 묶고 `npx remotion still <스크래치>/bundle <편> out.png --frame=N --scale=0.5`를 프레임마다 돌린 뒤 ffmpeg `hstack`으로 이어 본다(번들을 매번 다시 하지 않아 한 장에 몇 초) (2026-12-16, 19편)
- 공용 `CamLabel`(`shared/twoline.tsx`)은 카메라 시야(`cam.x − (cam.x − 60)/k` ~ `cam.x + (1020 − cam.x)/k`)나 x 958에 조금이라도 걸치면 통째로 사라진다. 선을 비키려고 글자를 판 가장자리로 옮기면 정지 화면에서 글자가 없어지므로, 옮긴 뒤 카메라가 가장 당긴 프레임에서 다시 본다 (2026-12-16, 19편)
- `icons.ts`처럼 `dangerouslySetInnerHTML`로 넣는 SVG 문자열 안은 `stop-color`, JSX 안은 `stopColor`다. 파일 전체에 `sed 's/stop-color/stopColor/'`를 돌리면 문자열 쪽 그라데이션이 까맣게 그려진다 (2026-12-17, 24편)
- `<ThreeCanvas>`가 든 그림은 render 안에서 컴포넌트(`const Singer = () => …`)로 만들지 말고 요소를 돌려주는 함수(`singer(map)`)로 부른다. 컴포넌트로 만들면 매 프레임 새 타입이라 캔버스가 다시 붙는다. 그림 층의 `key`도 `${그림}${구간 번호}`로 두어 전환 중에 같은 3D 층이 이어지게 한다 (2026-12-17, 24편)
- 09편 `Singer3D`의 `map{ox,oy,k}`(화면 = o + k·세계)를 2D 마이크 그림의 자리 · 크기에서 시작해 tween하면 2D → 3D 전환이 「같은 마이크가 커진다」로 이어진다. `at(k, 화면점, 세계점)`으로 세계점(입 (300,700), 마이크 머리)을 화면점에 맞춘다 (2026-12-17, 24편)
- `camAt`으로 판 안 그림을 k배 당길 때 축을 그림 가운데로 잡으면 가장자리가 판 밖으로 잘린다. 당긴 뒤 보일 그림 가운데 m에 맞추려면 축 c = (540 − m·k) / (1 − k)(y도 같은 꼴, 기준 840)로 잡고, 판(x 60~1020) 안에 드는지 정지 화면으로 본다. 18편 `Tag`의 x는 왼쪽 끝이다 (2026-12-17, 25편)
- 3D 판 아래(또는 위)에 앞 그림의 파형 칸을 흰 띠로 줄여 두면 2D → 3D → 2D가 「같은 파형」으로 이어진다. `lerpRect`로 칸 → 띠를 0.6초에 옮기고, 띠 안 파형은 옮김이 끝난 뒤부터 그려 두 번 겹쳐 보이지 않게 한다 (2026-12-17, 25편)
- 그림 사이를 「앞 그림의 한 칸 → 새 그림」으로 이을 때 SEG에 `[시작, 그림, 'grow'|'shrink', 길이, 앞 그림의 칸 가운데, 새 그림의 맞는 점, 칸 폭 / 새 그림 폭]`을 두고 24편 `lay(cs, cd, k, u)`로 층 하나만 움직이면, 3D 믹서 윗면(`MIXER_CORNERS` 투영의 가운데 · 폭)이나 작은 창에서 다음 그림이 커져 나온다. 3D 층 이름은 `${그림}${순번}`이라 넘어가는 동안 캔버스가 다시 생기지 않는다 (2026-12-17, 26편)
- 10편 `People3D`의 사람을 마이크 앞 가수로 쓸 때는 편 폴더로 복사해 손 · 입만 더한다: 오른손 `grip` 좌표에 주먹(스킨 구 + 손가락 마디 넷), 왼팔은 곧게 내린 긴 소매 + 스킨 구 손, 입은 어두운 타원 + 입술 밝은 띠, 몸통과 다리 사이 골반 구 하나. 10편 본당 마이크는 그물이 회중 쪽이라 복사본에서 캡 회전 −1.1 rad · 그물 z −0.14로 뒤집는다 (2026-12-17, 26편)
- 3D 카메라를 무대 위(내려다봄)에서 본당 위(반대쪽에서 내려다봄)로 pos · at을 곧게 섞으면, 도중에 at이 pos 바로 아래를 지나 0.4초 만에 화면이 뒤집혀 보인다. 같은 3D를 그림 둘(`'C'`·`'D'`, 층 이름이 달라 캔버스 둘)로 나눠 0.4~0.45초 겹쳐 바꾸고, 움직임은 뒤집힘이 없는 구간만 남긴다 (2026-12-17, 26편)
- 3D 본당에 회중이 줄줄이 앉는 움직임은 `28-audience-absorption/Church28.tsx`처럼 `rows`(앉은 줄 수, 소수면 그 줄이 자리마다 0.35만큼 늦게 앉는다)를 t의 식으로 넘기고, 사람마다 `<group position={[0, dropOf(u), 0]} scale={0.7 + 0.3·u}>`로 감싼다. 먼 회중은 0.3 m 내려앉기가 자연스럽지만 가까이 찍은 한 사람(lap 자세)은 앉기 전부터 그리면 다리를 굽힌 채 떠 보이므로, 앉기 시작할 때까지 그리지 않고 0.15 m를 0.4초에 내려앉힌다. 장의자 뒤(등받이 쪽)에서 찍으면 등받이가 몸통을 가리니 무대 쪽 앞 줄 사이에서 1.8 m 높이로 뒤 줄을 내려다본다. `useMemo` 키에 rows · 내려앉은 높이를 넣는다 (2026-12-17, 28편)
- 판 안 그림의 맨 위 「그림 이름」 글자(y 452)는 카메라가 1.06배 이상 판 아래쪽으로 당기면 판 위 가장자리에서 잘린다. 카메라 축 y가 700을 넘는 걸음을 둘 그림이면 그림 이름을 두지 않거나, 축 y·배율로 `축 − (축 − 425) × 배율 ≥ 400`을 맞춘다 (2026-12-17, 28편)
- 3D 사람(People 계열)의 손을 3D 물건(패드 · 손잡이)에 닿게 할 때는 세계 좌표를 몸 좌표(mm)로 바꾸는 함수 하나(`27-edrum-module-outputs/Church27.tsx`의 `toBody`: 몸 x = 앞, y = 위, z = 오른쪽, 사람이 +z를 보면 몸 z = 세계 −x)로 목표점을 내고 `ik`에 넘긴다. 팔 길이(280 + 290 mm × K 0.00085 ≈ 0.48 m) 밖이면 팔이 다 펴진 채 손이 못 닿으니 물건을 어깨에서 0.5 m 안에 둔다. 스틱은 손 자리에서 방향 벡터로 `Seg` 하나를 그린다(People27 `sticks`) (2026-12-17, 27편)
- freezedetect가 2초 넘게 잡는 자리를 작은 구슬 하나로 움직여도 `n=0.001` 문턱 아래면 계속 잡힌다(27편 D, 반지름 24 구슬). 정지 화면으로 움직임을 보고 넘기거나, 판 안 카메라 걸음(`camAt`)을 하나 더 둔다 (2026-12-17, 27편)
- 3D 사람이 쥔 스틱 · 막대는 카메라 쪽(몸 좌표로 바꾼 시선 방향)과 내적이 0.6을 넘으면 점으로 줄어 「빈 주먹」으로 보인다. 들어 올린 자세까지 시선과 거의 직각(내적 0.2~0.5)이 되게 방향을 고르고, 뒤에서 찍는 장면에서는 스틱 끝을 패드에 얹어 얼굴 앞을 지나지 않게 한다(27편 `Church27.tsx` `Drummer`). 사람 손을 화면에 두기 어려운 3D 클로즈업은 카메라 `at` · `fov`를 좁혀 손을 화면 밖으로 뺀다 (2026-12-17, 27편)
- 정지 화면 여러 장은 `npx remotion bundle --out-dir <스크래치>/bundle` 한 번 뒤 `npx remotion still <번들> <편> _N.png --frame=F --scale=0.5 --gl=angle &`를 시각마다 띄우고 `wait`한 다음 `hstack`으로 잇는다. 7장이 약 5초(차례로 찍으면 장마다 몇 초) (2026-12-17, 25편)
