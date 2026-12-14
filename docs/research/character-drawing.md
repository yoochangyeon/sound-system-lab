# 릴스의 사람 캐릭터를 더 잘 그리는 법: 조사

2026-12-14 조사. 사용자가 17편(`17-camera-headroom-lookroom`, 카메라 구도 가이드) 기획에 남긴 말(웹 상황판, 원문): 「영상 편집할 때는 사람 캐릭더를 더 잘그려. 사람 캐릭터 잘 그리는 법이나 스킬 svg혹은 블랜더 혹은 three.js든 뭐든 방법을 좀 찾아봐 유명한 방법이 있을거야.」

이 채널의 사람 그림은 세 번 퇴짜를 맞았다. 09편 SVG(「진짜 사람처럼 그려야지 너무 성의없어」) → 09편 SVG 다시 그림(「실제처럼 애니메이션 그리듯이 그려봐 코드로 three.js로 그려봐」) → 11편 three.js(「사람도 형편없어」) → 11편 Blender Cycles. 경과는 제작 회고 `video/retros/`의 09·10·11·13편 파일(옛 `video/CLAUDE.md` 「09편·10편·11편·13편에서 배운 것」).

**결론(권고)**: Blender(이미 깔림)에서 **CC0 사람 바탕 메시**로 몸을 잡고, 내장 **Rigify**로 리깅하고, **EEVEE 툰 셰이딩(Shader to RGB + ColorRamp 상수) + 인버티드 헐 외곽선**으로 그려 PNG 프레임을 Remotion에 얹는다. 바탕 메시를 받아야 하므로 「외부 모델 파일을 받지 않는다」 규칙을 사용자가 바꿔야 한다(아래 「사용자가 정할 것」). 사용자가 받지 않기로 하면 다음 후보는 **같은 Blender EEVEE 툰 길에서 사람을 코드로 빚되 정석(머리 단위 비례, 단면을 쌓은 몸, 3단 램프, 인버티드 헐)을 지키는 것**이다. 이 길로 가슴 위 정면 시안을 만들어 지금 그림과 견줬다(「시안」).

## 1. 지금 그림에서 모자란 것 (내 눈으로)

본 것: `video/out/09-mic-grip.compare.png`(SVG판 ↔ three.js판), `13-two-mics-comb-filter.cover.png`(three.js 정면), `10-livestream-headphone-check.cover.png`, 11편 Blender 프레임 `video/episodes/11-masking-turn-down/assets/3d/S1/f_0049.png`, 17편 스토리보드의 목사님(`tools/gen.py`의 `pastor()`를 따로 찍음).

| 그림 | 모자란 것 |
|---|---|
| 11편 Blender(코드로 빚은 몸) | 몸이 캡슐을 이은 마네킹이다. 팔다리가 몸통 굵기와 상관없이 가늘고 길며(다리가 키의 60%쯤), 어깨가 공 두 개로 튀어나오고 목이 없다. 손은 동그라미에 손가락 하나. 옷 주름·옷깃·소매 끝이 없어 「옷 입은 사람」이 아니라 「회색 관」으로 읽힌다. 사실적인 조명이 오히려 이 빈약한 꼴을 드러낸다 |
| 13편 three.js 툰(정면) | 머리·머리카락은 그런대로 읽힌다. 몸은 어깨에서 팔까지 한 덩어리 둥근 판이고 목과 쇄골·승모근 경사가 없다. 팔이 몸에서 갈리지 않는다. 외곽선이 세계 단위라 화면에서 굵기가 들쭉날쭉하다 |
| 17편 스토리보드 SVG | 자리·크기를 잡는 그림이라 단순한 것이 맞지만, 얼굴이 동그라미에 점 눈이고 어깨가 반원이다. 그대로 영상에 쓰면 09편 SVG의 퇴짜를 되풀이한다 |

공통 원인: **해부(비례·목·어깨·손)를 코드 도형으로 매번 새로 만들고 있다.** 도형 하나하나는 깔끔해도 머리 단위 비례표 없이 빚어 몸이 마네킹·풍선처럼 보인다. 손과 걷는 자세가 특히 약하다.

## 2. 널리 쓰는 방법들

### 2D / SVG

| 방법 | 핵심 | 출처(본 날 2026-12-14) |
|---|---|---|
| 플랫 일러스트 캐릭터의 정석 | 기본 도형(원·사각·삼각)으로 쌓고, 머리 높이를 단위로 비례를 정한다(성인 7~8머리, 스타일에 따라 머리를 키우거나 팔다리를 늘림). 그늘은 거의 없거나 1~2톤. 여러 각도에서 비례가 흐트러지지 않게 모델 시트를 만든다 | https://www.linearity.io/academy/tutorials/illustration/how-to-draw-flat-characters (검색 요약), https://app.fiveable.me/2d-animation/unit-13/anatomy-proportion-character-design/study-guide/HvJwwzU8izqaoERJ (검색 요약). Toon Boom 비례 강의 https://learn.toonboom.com/modules/characterdesign/topic/character-proportions 는 403으로 못 읽음 |
| 모션그래픽 리깅(Duik Ángela) | After Effects에서 레이어를 뼈로 쓰고 두 마디 IK·컨트롤러로 움직인다. 걷기·눈 깜빡임 자동화 | https://rxlaboratorio.org/rx-tool/duik/ , https://github.com/RxLaboratory/Duik (검색 요약: GPL v3, 무료) |
| RubberHose | 팔다리를 「고무호스」 곡선 하나로 그리고 시작·끝 두 점만 움직이면 휘는 길이가 저절로 맞는다 | https://battleaxe.co/rubberhose (검색 요약: 유료 65달러, After Effects 전용) |
| 코드로 SVG 리깅 | 위 둘의 원리(두 마디 IK, 길이 고정)를 코드로 옮긴 것. 09편 `Person.tsx`가 이미 이렇게 했다(팔꿈치 IK, 마디 path) | 이 저장소 |
| Lottie | After Effects 애니메이션을 Bodymovin으로 JSON으로 내보내 재생. `goToAndStop(프레임, true)`로 프레임 지정 가능 | https://github.com/airbnb/lottie-web (원문: MIT). 그림은 After Effects로 만들어야 한다 |
| Rive | 편집기에서 뼈·상태 머신을 만들고 런타임으로 재생 | https://rive.app/docs/runtimes (검색 요약: 런타임 MIT). 편집기 계정이 필요하다 |
| Spine | 2D 뼈 애니메이션 | https://esotericsoftware.com/spine-runtimes-license (원문: 런타임을 쓰려면 사용자마다 Spine 편집기 라이선스가 필요, 유료) |
| Blender Grease Pencil | Blender 안의 2D 선 그림·뼈 애니메이션. 이 Mac의 Blender 5.3.1에 들어 있다(`bpy.types.GreasePencil` 확인) | 선을 손으로 그리는 도구라 코드로 쓰면 SVG와 같은 문제가 남는다 |

무료 캐릭터 세트와 라이선스(원문을 읽은 것만 「원문」):

| 세트 | 라이선스 | 이 채널에서 |
|---|---|---|
| Open Peeps (Pablo Stanley) https://www.openpeeps.com/ | 원문: CC0, 상업·개인 무료, 허락 없이 고치고 퍼뜨릴 수 있다. SVG·PNG | 라이선스로는 쓸 수 있다. 다만 손그림 낙서 꼴의 전신 일러스트라 이 편의 가슴 위 얼굴·옆얼굴에 맞지 않고, 2D 그림은 이미 퇴짜를 맞았다. 쓰려면 「외부 그림 파일을 받지 않는다」를 바꿔야 한다 |
| Humaaans https://www.humaaans.com/ | 원문: CC0(Public Domain), 상업·개인 무료 | 같음. 얼굴이 거의 없는 꼴이라 눈 자리가 기준점인 17편에는 맞지 않는다 |
| unDraw https://undraw.co/license | 원문: 상업·비상업 무료, 출처 표시 불필요. 묶음으로 다시 퍼뜨리기, 비슷한 서비스 만들기, 생성형 AI 학습 데이터로 쓰기 금지 | 장면 일러스트 위주라 사람 클로즈업에 맞지 않는다 |

### three.js

| 방법 | 핵심 | 출처 |
|---|---|---|
| 툰 셰이딩 | `MeshToonMaterial` + `gradientMap`(작은 `DataTexture`, `NearestFilter`로 단 나누기). 09·13편이 이미 쓴다 | https://threejs.org/docs/#api/en/materials/MeshToonMaterial (문서 본문은 못 읽고 목차만 받음. 09편 코드로 확인) |
| 인버티드 헐 외곽선 | 같은 메시를 법선 방향으로 키운 뒷면을 먹색으로. 10·11편이 쓴다 | 이 저장소 |
| 얼굴 데칼, 림 라이트 | 눈·입을 텍스처나 따로 얹은 납작한 도형으로, 가장자리에 밝은 테두리 | 일반 기법(따로 출처 없음) |
| VRM + three-vrm + VRoid Studio | VRoid Studio(무료 앱)에서 애니메 풍 사람을 만들어 VRM(glTF 확장)으로 내보내고 `@pixiv/three-vrm`으로 three.js에 올린다. 표정·시선·머리카락 흔들림이 갖춰져 있다 | https://github.com/pixiv/three-vrm (원문: MIT). VRoid 이용 지침 https://vroid.com/en/studio/guidelines 는 403으로 못 읽음. 검색 요약: 기본 프리셋 메시·텍스처는 특별 조항이 없으면 개인·법인이 상업적으로도 쓸 수 있다 |
| Ready Player Me | 아바타 생성 API | 2025-12-19 Netflix가 인수하고 2026-01-31에 공개 서비스·API를 닫았다(https://techcrunch.com/2025/12/19/netflix-acquires-gaming-avatar-maker-ready-player-me/ , 검색 요약). **쓸 수 없다** |
| Mixamo | 사람 메시를 올리면 자동 리깅, 걷기 등 모션 라이브러리 | https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html 는 403. 검색 요약: Adobe ID가 있으면 무료, 캐릭터·애니메이션을 개인·상업·비영리 작품에 로열티 없이 쓸 수 있고, 원본 파일을 그대로 퍼뜨리거나 기계학습에 쓰는 것은 안 된다. 계정은 사용자가 만들어야 한다 |
| glTF를 Remotion에 올리기 | `<ThreeCanvas>`(`@remotion/three`) 안에서 `GLTFLoader`(three에 들어 있음, `node_modules/three/examples/jsm/loaders/GLTFLoader.js` 확인)로 불러온다. 애니메이션은 `useFrame`이 아니라 `useCurrentFrame()`으로 마크업에 바로 쓴다. 렌더는 ANGLE | https://www.remotion.dev/docs/three (원문) |
| 뼈 애니메이션을 프레임으로 정하기 | `mixer.setTime(frame / fps)`. three 0.178의 `setTime`은 모든 동작의 시각을 0으로 돌린 뒤 `update(time)`을 부르므로 같은 프레임이면 같은 자세다(`node_modules/three/src/animation/AnimationMixer.js` 716행 확인). `timeScale`은 1로 둔다 | 로컬 소스 |

### Blender

| 방법 | 핵심 | 출처 |
|---|---|---|
| 바탕 메시에서 시작 | 사람 몸을 처음부터 빚지 않고 잘 다듬어진 바탕 메시를 고쳐 쓴다. 스타일라이즈드 캐릭터의 정석 출발점 | 아래 둘 |
| Blender Studio Human Base Meshes | Blender Studio가 만든 사람 바탕 메시 묶음(.blend, 에셋 라이브러리에 넣어 씀). 스타일라이즈드 남·녀 몸·머리, 손·발·눈·턱 등 | https://www.blender.org/download/demo/asset-bundles/ (검색 요약: v1.4.1, 49MB, **CC0**, 2025-01-20 갱신). 원문 페이지(studio.blender.org, wiki.blender.org)는 403으로 못 읽음. 리깅이 들어 있는지는 **확인 못 함** |
| MakeHuman / MPFB2 | 오픈소스 사람 생성기. MPFB2는 Blender 확장(extensions.blender.org, Blender 4.2 이상)으로 키·체형·얼굴을 슬라이더로 정하고 리그(Rigify 포함)를 붙인다 | 라이선스 원문 https://static.makehumancommunity.org/about/license.html : 「MPFB 코드는 GPL, MakeHuman 코드는 AGPL」, 「All core assets are shared under Creative Commons, CC0」, 「돈·저작권 표시·출처 표시 필요 없음」. FAQ 원문 https://static.makehumancommunity.org/oldsite/faq/can_i_sell_models_created_with_makehuman.html : 「The exported models end up being licensed CC0」. 사용자들이 올린 추가 에셋은 CC-BY 등 다른 조건일 수 있다(검색 요약). MPFB2 판의 FAQ 답은 **원문 확인 못 함**. Blender 4.2+ 지원은 https://extensions.blender.org/add-ons/mpfb/ (검색 요약) |
| Skin 모디파이어·메타볼 | 점과 선(뼈대)에 반지름을 주면 몸 덩어리가 생긴다. 빠르게 덩어리를 잡는 법 | Blender 매뉴얼은 403. 이 Mac의 Blender 5.3.1에 있다(`SKIN` 확인). **시안에서 써 보니 관절이 풍선처럼 부푼다**(아래) |
| Rigify | Blender에 들어 있는 사람 리그 생성기(메타리그 → 컨트롤 리그) | 이 Mac의 Blender 5.3.1에 기본 애드온으로 들어 있다(`addon_utils`로 `rigify` 확인). 새로 깔 것 없음 |
| 툰 셰이더 | Diffuse(또는 Principled) → Shader to RGB → ColorRamp(상수) → 출력. EEVEE 전용. Cycles는 Toon BSDF나 Freestyle | https://github.com/TehMerow/Tutorials/wiki/Toon-Shading-with-Eevee , https://blog.gskinner.com/archives/2020/05/shader-rgb-node.html (검색 요약), Blender Studio 「Toon Character Workflow」 https://studio.blender.org/training/toon-character-workflow/ (검색 요약) |
| 외곽선 | 인버티드 헐(Solidify, 법선 뒤집기, 외곽선 재질은 뒷면 버림) 또는 Freestyle 선 | 시안에서 Solidify 방식을 확인했다 |
| Grease Pencil 2D 캐릭터 | Blender 안에서 2D 선 캐릭터를 뼈로 움직임 | 2D 표 참고 |

## 3. 이 채널에 맞춰 견줌

17편에 필요한 것: 가슴 위 정면 클로즈업(목사님, 눈 자리가 기준점), 3/4 → 옆얼굴(싱어), 걷는 전신 옆모습(인도자), 모두 16:9 카메라 화면 안. 무대 전체 그림에서는 키 46px 안팎으로 작게도 나온다.

| 방법 | 휴대폰에서 사람으로 읽히나 | 정면·옆·뒤·걷기 | 만드는 시간 | 렌더 시간·용량 | 프레임 결정성 | 지금 규칙과 부딪치는 곳 |
|---|---|---|---|---|---|---|
| **A. Blender + CC0 바탕 메시 + Rigify + EEVEE 툰(권고)** | 가장 좋다. 해부(목·어깨·손)가 처음부터 맞다 | 한 모델을 돌리고 자세만 바꾸면 다 된다. 걷기는 Rigify 컨트롤을 코드로 키프레임(또는 Mixamo, 계정 필요) | 첫 편 하루쯤(바탕 메시 고르기·얼굴 툰화·리깅), 다음 편은 자세만 | EEVEE 900×900 한 장 약 2초(시안 측정, Cycles 64표본 6~7초의 1/3). PNG 한 장 약 0.4MB, Git에 넣지 않음(08편 v2와 같다) | 같은 장면을 두 번 그려 픽셀 차이 0(시안 측정) | **바탕 메시(.blend) 받기**(「외부 모델·텍스처 파일을 받지 않는다」), MPFB2를 쓰면 **확장 설치**(「새 도구를 깔기 전에 묻는다」). CC0라 비상업·출처 조건은 문제없다. 상표 없음 |
| **B. Blender EEVEE 툰 + 코드로 빚기(다음 후보, 시안)** | 지금보다 낫다(어깨·옷깃·외곽선). 얼굴·머리카락은 13편 three.js와 비슷한 수준에서 멈춘다 | 정면·뒤는 된다. 손·걷는 다리·옆얼굴은 다시 빚어야 하고 11편처럼 마네킹이 될 위험이 크다 | 사람 한 명에 반나절~하루, 자세마다 더 | A와 같다 | A와 같다 | 없음 |
| C. three.js 코드 툰(지금 09·10·13편) | 머리는 읽히나 몸이 약하다. 이미 「형편없다」를 들었다 | 자세마다 손으로 | 반나절 | Remotion 안에서 바로(렌더 추가 없음) | 시각 `t`의 식이라 된다 | 없음 |
| D. VRoid + VRM + three-vrm | 잘 읽히나 애니메 풍(큰 눈, 소년·소녀 얼굴)이라 목사님·인도자 같은 어른에 어색할 수 있다 | 리그·표정 포함, 걷기는 모션을 붙여야 | VRoid로 한 사람 한두 시간 | Remotion 안에서 바로. glTF 수 MB | `setTime`으로 된다 | **앱 설치**, **모델 파일**을 저장소에 둠, `three-vrm` 의존성 추가. 프리셋 조건은 원문 확인 못 함 |
| E. Mixamo 리깅·모션 | 모델에 따라 | 걷기 모션 라이브러리가 강점 | 짧다 | | `setTime` | **Adobe 계정**(사용자가 만듦), 원본 파일 재배포 금지(공개 저장소에 FBX를 넣으면 안 될 수 있다), 원문 확인 못 함 |
| F. 2D CC0 세트(Open Peeps·Humaaans) | 낙서 풍 전신. 얼굴이 작거나 없다 | 정면 위주, 옆·걷기 그림은 세트에 있는 것만 | 짧다 | 가볍다 | 된다 | **외부 그림 받기**, 그리고 2D는 이미 두 번 퇴짜 |
| G. Lottie·Rive·Spine·Duik | 그리는 사람 손에 달렸다 | 리그로 된다 | 편집기에서 사람이 그려야 한다 | | Lottie는 `goToAndStop` | After Effects·Rive 편집기·Spine 유료 라이선스. 코드만으로 만드는 이 채널 방식과 맞지 않는다 |

Ready Player Me는 서비스가 닫혀 견주지 않았다.

## 4. 시안 (2026-12-14)

권고 A는 바탕 메시를 받아야 해서 만들지 못했다. 대신 A와 같은 렌더 길(EEVEE 툰 + 인버티드 헐)에 B(코드로 빚기)를 얹어 가슴 위 정면 목사님 한 명을 만들었다. 외부 파일 없음, 이미 깔린 Blender 5.3.1만.

- 스크립트: `/private/tmp/claude-501/s/677743777979/scratchpad/char/bust.py`(스크래치. `blender -b --factory-startup -noaudio --python bust.py -- out.png`)
- 결과: `/private/tmp/claude-501/s/677743777979/scratchpad/char/v6.png`, 지금 그림 셋과 나란히 놓은 것: `/private/tmp/claude-501/s/677743777979/scratchpad/char/compare.png`
- 만든 법: 머리는 구를 비틀어 턱을 좁히고 뒤통수를 키움(머리 높이 0.224m). 눈·코·입·눈썹·볼은 머리 표면에 광선을 쏴서 붙임. 머리카락은 머리 껍질을 키워 이마선 아래를 지우고 Solidify. **몸통은 높이별 반폭·반깊이 표에서 단면(초타원)을 쌓아 만들었다**: 목 밑 0.058m → 승모근 경사 → 어깨 0.172m. 셔츠 앞판·넥타이·옷깃 판은 Shrinkwrap으로 재킷에 붙임. 재질은 Diffuse → Shader to RGB → ColorRamp 상수 3단(살갗은 09편 세 톤), 외곽선은 Solidify 뒤집기 + 뒷면 버림(살갗 갈색 `#7a4636`, 나머지 먹색). 해는 그림자 없이 왼쪽 위 앞
- 측정: 900×900 한 장 렌더 약 1.9초(Blender 띄우기까지 약 6초). 같은 장면 두 번 렌더의 픽셀 차이 0
- 써 보며 안 것: Skin 모디파이어로 어깨를 잡으면 관절이 풍선처럼 부풀었다(v2·v3). 단면 표의 구간마다 smoothstep을 쓰면 표의 점마다 기울기가 0이 되어 어깨 선이 계단처럼 출렁였고, 선형 보간 + Subdivision으로 바꾸니 매끈했다. 평면 조각(셔츠·넥타이)에 Solidify 외곽선을 걸면 얼룩이 생겨 외곽선을 뺐다. 해가 옆에 가까우면 얼굴 가운데로 그늘 경계가 지나가 얼굴이 반으로 갈려 보였다
- 견준 결과(내 눈): 어깨·목·옷깃이 사람 옷차림으로 읽히는 것은 지금 셋보다 낫다. 얼굴과 머리카락은 13편 three.js와 비슷하고(머리카락은 13편이 더 낫다), 넥타이 끝에 Shrinkwrap 얼룩이 남았다. **코드로 빚는 길은 얼굴·머리카락·손에서 한계가 뚜렷하다.** 그래서 권고는 바탕 메시(A)다

## 5. 권고

1. **A: Blender + CC0 사람 바탕 + Rigify + EEVEE 툰 + 인버티드 헐, PNG 프레임 → Remotion.** 퇴짜의 원인이 해부(비례·목·어깨·손)였고, 바탕 메시는 그것을 사람이 이미 다듬어 둔 것이다. 리그가 있으면 한 모델로 정면·옆얼굴·걷기를 다 낸다. EEVEE는 Cycles보다 세 배쯤 빠르고 프레임이 결정적이며, 08편 v2·11편의 「움직이는 구간만 PNG로, 좌표는 Blender가 내보냄」 길을 그대로 쓴다. 바탕은 MPFB2(사람 생성 + Rigify, 확장 설치 필요)와 Human Base Meshes(.blend 한 파일, 설치 없음, 리그 여부 확인 못 함) 중 고른다
2. **다음 후보 B: 아무것도 받지 않고 같은 EEVEE 툰 길에서 코드로 빚기.** 시안 수준(어깨·옷깃은 낫고 얼굴은 비슷)까지는 바로 된다. 손·걷는 다리가 필요한 17편 인도자 장면에서 품질이 떨어질 위험이 크다

어느 쪽이든 사람이 주인공인 편은 편집 전에 사람 시안(가슴 위 정면 한 장)을 먼저 만들어 사용자에게 보인다.

## 6. 사용자가 정할 것

1. CC0 사람 바탕 메시 파일을 받아 써도 되는가(「외부 모델·텍스처 파일을 받지 않는다」를 「원문으로 CC0를 확인한 파일은 받아 쓸 수 있다」로 바꿈). 받는다면 Human Base Meshes(.blend, 49MB, 설치 없음)와 MPFB2(Blender 확장 설치 + 에셋 팩) 중 무엇. 받은 파일은 크기 때문에 Git에 넣지 않고(5MB 넘음) 받는 명령과 출처만 적는 안을 권한다
2. 걷는 모션을 Mixamo에서 받을지(Adobe 계정은 사용자가 만든다. 원본 파일 재배포 금지 조건) 아니면 Rigify 컨트롤을 코드로 움직일지(기본값)
3. 3D 사람의 스타일: 툰(외곽선·3단 그늘, 기본값) 또는 사실적 재질

## 7. 확인하지 못한 것

- Human Base Meshes의 원문 페이지(403)와 리깅·얼굴 포함 여부. CC0는 검색 결과 요약으로만 봤다
- MPFB2 FAQ의 「MPFB로 만든 모델을 팔 수 있나」 원문(MakeHuman 쪽 원문은 읽음)과 Blender 5.3.1에서 실제로 도는지
- VRoid 이용 지침(403)과 Mixamo FAQ(403) 원문. 검색 요약만 적었다
- Blender 매뉴얼(Skin 모디파이어, Shader to RGB, Freestyle) 원문(403). 기능이 있는지는 이 Mac의 Blender에서 직접 확인했다
- 시안의 옆얼굴·걷는 전신, Remotion에 얹은 모습, 휴대폰 화면 크기에서의 인상
