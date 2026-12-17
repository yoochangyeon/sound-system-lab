import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {camAt, camXf, tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {Church3D, DRUMMER_HEAD, DRUM_FADERS, drumCaps, KIT0, MIXER, MODULE, MOD_FACE, MOD_KNOB, SNARE, SPK_L, SPK_R, VIEW, project, type Cam as Cam3, type Kit, type V3} from './Church27';
import {
  CHIP_X,
  CHIP_Y,
  Chip,
  ICONS,
  INK,
  INSTS,
  PicJ,
  PicM,
  PicS,
  PicT,
  PicV,
  S_L,
  T_BOX,
  Tag,
  V_BOX,
  YEL,
  tagW,
  type JState,
  type MState,
  type SState,
  type TState,
  type TagSpec,
  type VState,
} from './Pics27';
import {E_CTR, L_EQ, PicE, PicK, PicL, grAt, type EState, type KState, type LState} from './Mix27';
import './episode.css';

// 27 전자드럼, 킥만 키우는 법. 기획서 · 스토리보드: video/episodes/27-edrum-module-outputs/
// 그림: 2D 다섯(M 믹서 채널 둘 + 악기 줄 · T 모듈 속 섞는 통 · J 모듈 뒷면과 믹서 입력(D도 같은 그림) · V 모듈 앞면 패드 볼륨 · S 정리)과
// 3D 셋(A 무대의 전자드럼 · B 방송실 믹서 → 본당 스피커 · C 리허설에서 드러머가 모듈 손잡이, 모두 Church27 = 26편 본당의 복사본).
// 모든 값은 시각 t의 식이다. 장면 안 시각은 일레븐랩스 낱말 시각(+0.25초 앞 여백)에 맞췄다(아래 주석).

const A = 'episodes/27-edrum-module-outputs/assets/';
// 낱말 시각(장면 시작부터):
// s1 (2프레임부터 따로 튼다, 1.06배로 다듬은 녹음) 킥만 0.07 · 키우려고 0.52 · 드럼 1.20 · 페이더를 1.50 · 올렸는데 1.88 · 심벌까지 2.78 · 같이 3.31 · 커져요 3.61 · 왜 4.21 · 그럴까요 4.36~4.93
// s2 전자드럼은 0.25 · 패드를 1.21 · 치면 1.73 · 모듈이라는 2.49 · 기계가 3.21 · 그 3.85 · 소리를 4.09 · 만들어요 4.41~5.13
// s3 모듈은 0.25 · 킥 1.21 · 스네어 1.69 · 심벌 2.41 · 소리를 2.73 · 먼저 3.21 · 하나로 3.61 · 섞어서 4.05 · 메인 4.89 · 출력 5.24 · 두 5.53 · 줄로 5.81 · 믹서에 6.29 · 보내요 6.65~7.21
// s4 그래서 0.25 · 믹서의 0.97 · 드럼 1.45 · 페이더는 1.74 · 이미 2.49 · 섞인 2.89 · 드럼 3.21 · 전체를 3.61 · 한꺼번에 4.25 · 키워요 4.89~5.53
// s5 두 0.25 · 줄은 0.53 · 믹서 1.05 · 두 1.37 · 채널로 1.61 · 받고 2.05 · 한 2.73 · 줄만 2.97 · 쓸 3.29 · 때는 3.45 · 엘 4.01 · 모노라고 4.33 · 적힌 5.01 · 구멍에 5.37 · 꽂아요 5.81~6.33
// s6 킥만 0.25 · 키우려면 0.73 · 모듈에서 1.61 · 킥 2.33 · 패드의 2.57 · 볼륨을 3.05 · 올려요 3.45 · 리허설 4.33 · 때 4.89 · 드러머와 5.13 · 같이 5.69 · 본당 6.25 · 스피커로 6.65 · 들으면서 7.13 · 맞춰요 7.73~8.41
// s7 다이렉트 0.25 · 아웃은 0.81 · 소리 1.53 · 하나를 1.77 · 따로 2.37 · 내보내는 2.65 · 구멍이에요 3.21 · 이 4.33 · 구멍이 4.57 · 있는 4.97 · 모듈은 5.13 · 킥만 5.93 · 따로 6.57 · 믹서로 6.97 · 보낼 7.45 · 있어요 7.77~8.33
// s8 그때는 0.25 · 그 1.05 · 킥이 1.33 · 메인 1.77 · 두 2.17 · 줄에도 2.33 · 남아 2.73 · 있는지 2.89 · 모듈 3.77 · 설정에서 4.09 · 확인해요 4.73~5.45
// s9 드럼 0.25 · 안의 0.65 · 크기는 0.97 · 모듈에서 1.45 · 드럼 2.49 · 전체 2.81 · 크기는 3.21 · 믹서에서 3.89 · 맞춰요 4.45~4.97
// s11 (1.05배로 다듬은 녹음) 믹서에서 0.25 · 다듬을 0.94 · 때는 1.24 · 두 1.77 · 채널을 2.00 · 링크로 2.50 · 묶어 2.99 · 같은 3.49 · 값을 3.75 · 걸어요 4.06 · 이큐의 5.01 · 낮은 5.47 · 쪽은 5.74 · 주로 6.19 · 킥을 6.54 · 높은 7.26 · 쪽은 7.53 · 주로 7.95 · 심벌을 8.25 · 바꿔요 8.71~9.24
// s12 (1.05배) 그래서 0.25 · 로우컷을 0.94 · 높이 1.55 · 올리면 1.85 · 킥이 2.54 · 사라져요 2.76 · 컴프레서는 3.83 · 킥이 4.67 · 세게 4.90 · 칠 5.28 · 때 5.51 · 심벌까지 5.89 · 같이 6.54 · 누르니까 6.80 · 살짝만 7.72 · 걸어요 8.17~8.71
// s10 궁금한 0.25 · 주제가 0.77 · 있으면 1.05 · 댓글로 1.69 · 남겨 2.17 · 주세요 2.41~3.13
/** s2에서 왼손 스틱이 스네어 패드에 닿는 시각(장면 시작부터) */
const HITS = [0.9, 1.35, 1.8];
const S1_VOICE = A + 'voice/s1.mp3';
/** s12 K에서 킥이 치는 시각(장면 시작부터)과 살짝인지 */
const KHITS: [number, boolean][] = [
  [4.67, false],
  [5.5, false],
  [7.8, true],
];
export const SCRIPT: SceneSpec[] = [
  {id: 's1', length: 5.4}, // 나레이션은 아래에서 2프레임부터 직접 튼다(질문이 일찍 끝나게)
  // 고침 1: s11 · s12(믹서에서 두 채널 다듬기)를 s6 뒤 · s7 앞에 넣었다. 번호는 밀지 않는다
  ...[2, 3, 4, 5, 6, 11, 12, 7, 8, 9].map((i) => ({id: `s${i}`, voice: A + `voice/s${i}.mp3`})),
  {id: 's10', voice: A + 'voice/s10.mp3', length: 6.0}, // 끝 화면(뮤와 계정 이름)을 3초 보인다
];
// 효과음: [파일, 장면 id, 장면 시작부터 초, 크기]
const SFX: [string, string, number, number?][] = [
  ['pop', 's1', 0.0], // 제목
  ['click', 's1', 0.6], // 페이더 올림
  ['cymbal', 's1', 1.4, 0.8], // 악기 넷이 같이 커짐(심벌 「칙」)
  ['whoosh', 's2', 0.0, 0.7], // M → 3D 무대
  ...HITS.map((h, i): [string, string, number, number] => ['snare', 's2', h, i === 0 ? 1 : 0.7]), // 스네어 패드 「탁」
  ['pop', 's2', 2.5, 0.7], // 신호가 모듈에 닿음
  ['pop', 's3', 1.66, 0.55], // 구슬 넷이 통에
  ['pop', 's3', 2.14, 0.55],
  ['pop', 's3', 2.5, 0.55],
  ['pop', 's3', 2.86, 0.55],
  ['click', 's3', 5.5], // 두 줄이 나감
  ['whoosh', 's4', 0.0, 0.7], // T → 3D 방송실
  ['click', 's4', 1.45], // 드럼 페이더 둘
  ['pop', 's4', 3.61, 0.7], // 악기 묶음
  ['click', 's5', 1.1], // 꽂음
  ['click', 's5', 1.6],
  ['click', 's5', 2.9], // R 선 빠짐
  ['pop', 's5', 4.3, 0.7], // 한 줄이면 L/MONO
  ['whoosh', 's6', 0.0, 0.7], // J → 3D 리허설
  ['click', 's6', 1.7], // 모듈 손잡이
  ['click', 's6', 4.9], // V 킥 막대
  ['ding', 's6', 7.73],
  ['whoosh', 's11', 0.0, 0.6], // V → L
  ['click', 's11', 2.5], // LINK 단추
  ['click', 's11', 3.5], // EQ 손잡이 둘
  ['pop', 's11', 6.4, 0.7], // 낮은 쪽 → 킥
  ['pop', 's11', 8.1, 0.7], // 높은 쪽 → 심벌
  ['click', 's12', 1.0], // 로우컷 비탈이 밀림
  ['pop', 's12', 2.54, 0.7], // 킥이 사라짐
  ...KHITS.map(([h], i): [string, string, number, number] => ['kick', 's12', h, i === 2 ? 0.7 : 1]), // 킥 「둥」
  ['click', 's12', 6.8], // 누르는 양 → 살짝
  ['ding', 's12', 8.2, 0.8], // 살짝만
  ['whoosh', 's7', -0.3, 0.6], // K → D(먹색 띠)
  ['click', 's7', 5.6], // DIRECT OUT 선
  ['pop', 's7', 7.0, 0.7], // 킥이 믹서에
  ['whoosh', 's8', 0.0, 0.6], // D → T
  ['pop', 's8', 1.0, 0.7], // 킥이 두 길로
  ['click', 's8', 3.9], // 출력 지정 칸
  ['ding', 's9', 0.0], // 정리
  ['click', 's9', 1.5], // 모듈 막대
  ['click', 's9', 3.9], // 믹서 페이더
  ['pop', 's10', 0.0],
];

// ── 도움 함수 ──
const pop = (t: number, at: number) => (t < at ? 0 : tween(t, at, 0.35, 0.4, 1, 'back.out(2.5)'));
const life = (t: number, at: number, end: number) => (t < at || t >= end ? 0 : Math.min(pop(t, at), tween(t, end - 0.2, 0.2, 1, 0)));
const fade = (t: number, at: number, end: number, d = 0.25) => (t < at || t >= end ? 0 : Math.min(tween(t, at, d, 0, 1), tween(t, end - d, d, 1, 0)));
const ease = (t: number, at: number, d: number, e = 'power2.inOut') => tween(t, at, d, 0, 1, e);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
type Step = [at: number, dur: number, to: number, ease?: string];
const kf = (t: number, v0: number, steps: Step[]) => steps.reduce((v, [at, dur, to, e = 'power2.inOut']) => (t < at ? v : lerp(v, to, tween(t, at, dur, 0, 1, e))), v0);
/** 0 → 1 → 0 한 번(at에서 시작, d초) */
const span = (t: number, at: number, d: number) => (t < at || t > at + d ? 0 : (t - at) / d);
function pick<T>(t: number, list: [number, T][]): [number, T | null] {
  let cur: [number, T | null] = [0, null];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}
const cap = (a: React.ReactNode, b: React.ReactNode, size?: number) => (
  <>
    <span style={size ? {fontSize: size} : undefined}>{a}</span>
    <span style={size ? {fontSize: size} : undefined}>{b}</span>
  </>
);
const M: React.FC<{children: React.ReactNode}> = ({children}) => <mark>{children}</mark>;
/** 그림 층의 CSS transform: u = 0에서 그대로, u = 1에서 cs가 cd로 k배 */
const lay = (cs: [number, number], cd: [number, number], k: number, u: number) => {
  const kk = 1 + (k - 1) * u;
  const cx = cs[0] + (cd[0] - cs[0]) * u;
  const cy = cs[1] + (cd[1] - cs[1]) * u;
  return `translate(${(cx - cs[0] * kk).toFixed(2)}px, ${(cy - cs[1] * kk).toFixed(2)}px) scale(${kk.toFixed(4)})`;
};
const ctr = (b: {x: number; y: number; w: number; h: number}): [number, number] => [b.x + b.w / 2, b.y + b.h / 2];
const tg = (t: number, s: string, kind: TagSpec['kind'], x: number, y: number, at: number, end = 1e9, size = 34): TagSpec => ({s, kind, x, y, size, sc: life(t, at, end)});

// ── 3D ──
const rad = (d: number) => (d * Math.PI) / 180;
const fovK = (fov: number, k: number) => (2 * Math.atan(Math.tan(rad(fov / 2)) / k) * 180) / Math.PI;
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const camLerp = (a: Cam3, b: Cam3, u: number, arc = 0): Cam3 => {
  const pos = lerp3(a.pos, b.pos, u);
  pos[1] += arc * Math.sin(Math.PI * u);
  return {pos, at: lerp3(a.at, b.at, u), fov: lerp(a.fov, b.fov, u)};
};
// 카메라 값(정지 화면으로 맞춘 값)
/** 3D-A: 관객 쪽 왼편에서 드러머와 전자드럼 */
const KIT_CAM: Cam3 = {pos: [-2.3, 2.5, 3.9], at: [-3.25, 1.15, 1.7], fov: 42};
const KIT_MOD: Cam3 = {...KIT_CAM, at: lerp3(KIT_CAM.at, MODULE, 0.55), fov: fovK(40, 1.2)};
/** 3D-B: 방송실 믹서 가까이 → 본당 양쪽 스피커가 보이게 물러난다 */
const MIX_CAM: Cam3 = {pos: [-4.95, 1.7, 20.8], at: [DRUM_FADERS[0] - 0.06, DRUM_FADERS[1], DRUM_FADERS[2]], fov: 28}; // 드럼 페이더 둘만 보이게 당겼다(봉사자 손은 화면 밖);
const HALL_CAM: Cam3 = {pos: [-2.6, 2.9, 24.2], at: [0.0, 2.9, 4.6], fov: 50};
/** 3D-C: 드러머 오른쪽 앞에서 모듈 손잡이 → 왼쪽 스피커가 보이게 물러난다 */
const KNOB_CAM: Cam3 = {pos: [-4.45, 2.1, 0.4], at: lerp3([MODULE[0] + 0.12, MODULE[1] - 0.05, MODULE[2]], DRUMMER_HEAD, 0.35), fov: 42}; // 드러머 어깨 · 얼굴까지 들어오게 물렸다
const REH_CAM: Cam3 = {pos: [-2.3, 2.75, 0.2], at: [-3.75, 2.55, 4.7], fov: 62};
const SVG: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
    {children}
  </svg>
);
const Three: React.FC<{cam: Cam3; crowd: boolean; kit?: Kit; fader?: number}> = ({cam, crowd, kit, fader}) => (
  <div className="three" style={{left: VIEW.x, top: VIEW.y, width: VIEW.w, height: VIEW.h}}>
    <Church3D cam={cam} crowd={crowd} kit={kit} fader={fader} />
  </div>
);
/** 악기 넷 묶음(3D 위 덧그림). (cx, cy) 가운데 */
const Bundle: React.FC<{cx: number; cy: number; sc: number}> = ({cx, cy, sc}) =>
  sc <= 0 ? null : (
    <g transform={`translate(${cx} ${cy}) scale(${sc})`}>
      <rect x={-150} y={-112} width={300} height={224} rx={30} fill="#fff" stroke={INK} strokeWidth={4} filter="url(#sh-lift)" />
      {INSTS.map((it, i) => (
        <Chip key={it.id} cx={-68 + (i % 2) * 136} cy={-50 + Math.floor(i / 2) * 104} id={it.id} lv={0.5} />
      ))}
    </g>
  );

type Pic = 'M' | 'A' | 'T' | 'B' | 'J' | 'C' | 'V' | 'L' | 'E' | 'K' | 'D' | 'S';
type Kind = 'fade' | 'grow' | 'shrink';
/** [시작, 그림, 넘어가는 방식, 길이, 기준점(grow: 새 그림이 커져 나오는 자리 · shrink: 앞 그림이 줄어 들어가는 자리), 맞는 점, 배율] */
type Seg = [number, Pic, Kind, number, ([number, number] | null)?, ([number, number] | null)?, number?];

export const Episode: React.FC<TimedProps> = ({scenes, script}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const list = script ?? SCRIPT;
  const ready = scenes.length === list.length && scenes.length > 0;
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e27" ref={scope} />;
  const sec = (id: string) => scenes.find((x) => x.id === id)!.from / fps;
  const S1 = sec('s1');
  const S2 = sec('s2');
  const S3 = sec('s3');
  const S4 = sec('s4');
  const S5 = sec('s5');
  const S6 = sec('s6');
  const S7 = sec('s7');
  const S8 = sec('s8');
  const S9 = sec('s9');
  const S10 = sec('s10');
  const S11 = sec('s11');
  const S12 = sec('s12');
  const E_AT = S11 + 5.0; // L → E(「이큐의」)
  const K_AT = S12 + 3.83; // E → K(「컴프레서는」)

  // ── 3D 카메라와 움직이는 값 ──
  const aCam = camLerp(KIT_CAM, KIT_MOD, ease(t, S2 + 2.3, 1.3));
  const bCam = camLerp(MIX_CAM, HALL_CAM, ease(t, S4 + 2.3, 1.7, 'sine.inOut'));
  const V_AT = S6 + 4.7; // 3D-C → V(「리허설 때」 뒤)
  const cCam = camLerp(KNOB_CAM, REH_CAM, ease(t, S6 + 3.1, 1.5, 'sine.inOut'));
  // 드러머: s2에서 스틱으로 스네어 패드를 치며 킥 페달을 밟고, s6에서 오른손으로 모듈 손잡이를 돌린다
  // 왼손 스틱이 세 번(HITS) 스네어 패드를 친다. 사이사이에는 스틱 끝을 패드 바로 위(0.85)에 둔다
  const hit = kf(
    t,
    0.85,
    HITS.flatMap((h): Step[] => [
      [S2 + h - 0.22, 0.14, 0, 'power2.out'], // 들어 올림
      [S2 + h - 0.07, 0.07, 1, 'power2.in'], // 내리침(h초에 「탁」)
      [S2 + h + 0.02, 0.2, 0.85, 'power2.out'], // 튀어 오름
    ]),
  );
  const kit: Kit =
    t < S3
      ? {...KIT0, hit}
      : t >= S6 && t < V_AT + 0.6
        ? {
            ...KIT0,
            hit: 1, // 왼손 스틱 끝은 스네어 패드에 얹어 둔다(뒤에서 보면 들린 스틱이 얼굴 앞을 지난다)
            reach: kf(t, 0, [[S6 + 0.35, 0.8, 1, 'power2.inOut']]),
            knob: kf(t, -0.8, [[S6 + 1.7, 1.5, 0.9, 'sine.inOut']]),
          }
        : KIT0;
  const fader3 = kf(t, 0.3, [[S4 + 1.45, 0.8, 0.85]]);

  // ── 그림 차례 ──
  const T_C = ctr(T_BOX);
  const SEG: Seg[] = [
    [S1, 'M', 'fade', 0],
    [S2, 'A', 'fade', 0.5],
    [S3, 'T', 'grow', 0.6, project(KIT_MOD, MODULE), T_C, 0.14],
    [S4, 'B', 'fade', 0.5],
    [S5, 'J', 'fade', 0.5],
    [S6, 'C', 'fade', 0.5],
    [V_AT, 'V', 'grow', 0.6, project(REH_CAM, MOD_FACE), ctr(V_BOX), 0.1],
    [S11, 'L', 'fade', 0.5],
    [E_AT, 'E', 'grow', 0.6, L_EQ(0), E_CTR, 0.15],
    [K_AT, 'K', 'fade', 0.5],
    [S7, 'D', 'fade', 0], // 먹색 띠가 덮은 동안 바꾼다(주제 전환)
    [S8, 'T', 'fade', 0.5],
    [S9, 'S', 'shrink', 0.6, ctr(S_L), T_C, S_L.w / T_BOX.w],
  ];

  // ── 2D 카메라(판 안 그림을 2~3초마다 지금 말하는 곳으로). 그림이 바뀌는 순간에는 늘 1배 ──
  const cam = camAt(t, [
    [S1 + 1.3, 0.8, 1.06, 540, 1150], // 악기 줄(같이 커짐)
    [S1 + 4.1, 0.6, 1, 540, 840],
    [S3 + 1.0, 0.8, 1.08, 400, 900], // 섞는 통
    [S3 + 4.6, 0.7, 1.06, 640, 860], // 두 줄
    [S4 - 0.7, 0.5, 1, 540, 840],
    [S5 + 0.5, 0.7, 1.06, 400, 820], // 꽂는 선 둘
    [S5 + 3.8, 0.6, 1.1, 300, 640], // L/MONO
    [S6 - 0.7, 0.5, 1, 540, 840],
    [V_AT + 0.7, 0.6, 1.08, 400, 840], // 킥 막대
    [S11 - 0.6, 0.5, 1, 540, 840],
    [S11 + 0.45, 1.95, 1.05, 540, 780], // 두 채널을 천천히 당김(멈춤 없게)
    [S11 + 2.9, 0.5, 1.12, 540, 780], // 링크 · EQ 손잡이 둘
    [S11 + 4.3, 0.5, 1, 540, 840],
    [S11 + 6.6, 0.6, 1.05, 540, 800], // 곡선 전체를 조금 당김
    [S11 + 7.2, 2.6, 1.08, 540, 800], // 높은 쪽이 내려가는 동안 천천히 당김(멈춤 없게)
    [S12 + 0.3, 0.5, 1.1, 300, 840], // 곡선 왼쪽 · 킥
    [S12 + 3.0, 0.5, 1, 540, 840],
    [S12 + 6.1, 0.6, 1.08, 690, 840], // 누르는 양 손잡이
    [S12 + 8.1, 0.4, 1, 540, 840],
    [S7 + 0.4, 0.8, 1.2, 600, 640], // DIRECT OUT(축 x 600: 판 왼끝이 L/MONO 글자 왼쪽에 와서 반쯤 잘리지 않는다)
    [S7 + 4.0, 0.6, 1, 540, 840],
    [S7 + 5.3, 0.8, 1.06, 620, 900], // 셋째 칸으로 가는 선
    [S8 - 0.6, 0.5, 1, 540, 840],
    [S8 + 0.6, 0.7, 1.06, 300, 900], // 킥이 두 길로
    [S8 + 3.4, 0.6, 1.06, 700, 640], // 출력 지정 칸
    [S9 - 0.65, 0.5, 1, 540, 840],
    [S9 + 1.0, 0.6, 1.06, 300, 840], // 모듈 칸
    [S9 + 3.4, 0.7, 1.06, 760, 840], // 믹서 칸
    [S10 - 0.6, 0.5, 1, 540, 840],
  ]);

  // ════════ M ════════
  const grow = ease(t, S1 + 1.4, 0.45, 'back.out(2)');
  const mState: MState = {
    fader: kf(t, 0.35, [[S1 + 0.6, 0.6, 0.78]]),
    lv: [lerp(0.66, 0.86, grow), lerp(0.86, 1.08, grow), lerp(0.86, 1.08, grow), lerp(0.86, 1.08, grow)],
    rings: [0, 0, t >= S1 + 1.4 ? t - S1 - 1.4 : 0, t >= S1 + 1.4 ? t - S1 - 1.4 : 0],
    finger: 1 - ease(t, S1 + 2.2, 0.4),
    press: t >= S1 + 0.5 && t < S1 + 1.3,
    meter: kf(t, 0.4, [[S1 + 0.6, 0.6, 0.9]]),
    q: pop(t, S1 + 4.2),
    tags: [tg(t, '킥이 작아요', 'white', CHIP_X[0] - tagW('킥이 작아요', 30) / 2, CHIP_Y - 150, S1 + 0.1, S1 + 1.4, 30)],
  };

  // ════════ T(s3 · s8) ════════
  const inS8 = t >= S8 - 0.1;
  const tState: TState = inS8
    ? {
        drop: [1, 1, 1, 1],
        mix: 1,
        lines: 1,
        ride: span(t, S8 + 1.77, 1.2),
        label: 1,
        chipOp: [1, 1, 1, 1],
        direct: {
          line: 1,
          split: ease(t, S8 + 0.5, 0.4),
          ride: span(t, S8 + 1.0, 1.2),
          q: life(t, S8 + 2.73, S8 + 4.73), // MAIN 칸 옆 「?」가 뜨면 이것은 사라진다(「?」는 한 번에 하나)
          card: pop(t, S8 + 3.77),
          cardQ: pop(t, S8 + 4.73),
        },
        tags: [
          tg(t, '다이렉트 아웃 길', 'white', 110, 1180, S8 + 1.0, S8 + 2.7, 30),
          tg(t, '남아 있으면 드럼 페이더에 킥도 같이 커져요', 'yellow', 540 - tagW('남아 있으면 드럼 페이더에 킥도 같이 커져요', 30) / 2, 1180, S8 + 2.89, 1e9, 30),
        ],
      }
    : {
        drop: [0, 1, 2, 3].map((i) => ease(t, S3 + [1.21, 1.69, 2.05, 2.41][i], 0.45, 'power2.in')),
        mix: ease(t, S3 + 3.61, 0.7),
        lines: ease(t, S3 + 4.89, 0.6),
        ride: span(t, S3 + 5.3, 1.4),
        label: ease(t, S3 + 5.53, 0.3),
        chipOp: [0, 1, 2, 3].map((i) => pop(t, S3 + 0.4 + i * 0.12)),
        tags: [tg(t, 'MASTER OUT L · R (메인 출력)', 'yellow', 380, 1188, S3 + 5.24, 1e9, 30)],
      };

  // ════════ J · D ════════
  const inD = t >= S7 - 0.1;
  const jState: JState = inD
    ? {
        cab: [1, 1, ease(t, S7 + 5.0, 0.6)],
        hiL: 0,
        hiD: fade(t, S7 + 0.81, S7 + 4.2, 0.3),
        ch3: t >= S7 + 5.5 ? 'KICK' : 'CH 3',
        kickRide: span(t, S7 + 5.93, 1.1),
        mixRide: 0,
        name55: 0,
        puff: t >= S7 + 1.5 && t < S7 + 3.9 ? ((t - S7 - 1.5) / 1.2) % 1 : 0,
        tags: [tg(t, '없는 모듈도 있어요', 'yellow', 540 - tagW('없는 모듈도 있어요', 34) / 2, 1160, S7 + 4.57, 1e9, 34)],
      }
    : {
        cab: [ease(t, S5 + 0.55, 0.55), kf(t, 0, [[S5 + 1.05, 0.55, 1], [S5 + 2.85, 0.3, 0]]), 0],
        hiL: ease(t, S5 + 4.01, 0.3),
        hiD: 0,
        ch3: 'CH 3',
        kickRide: 0,
        mixRide: span(t, S5 + 1.7, 1.0),
        name55: life(t, S5 + 1.4, S5 + 2.8),
        tags: [tg(t, '한 줄이면 L/MONO(또는 L)', 'yellow', 250, 765, S5 + 4.3, 1e9, 34), tg(t, 'LINE 입력 · DI 박스로', 'white', 540 - tagW('LINE 입력 · DI 박스로', 30) / 2, 1160, S5 + 5.37, 1e9, 30)],
      };

  // ════════ V ════════
  const kv = ease(t, V_AT + 0.2, 0.7);
  const vState: VState = {
    bars: [lerp(0.42, 0.86, kv), 0.66, 0.58, 0.62],
    knob: lerp(-0.9, 1.1, kv),
    lv: [lerp(0.72, 1.0, kv), 0.86, 0.86, 0.86],
    hot: ease(t, V_AT + 0.9, 0.3),
    tags: [tg(t, '헤드폰과 본당 소리는 다를 수 있어요', 'white', 540 - tagW('헤드폰과 본당 소리는 다를 수 있어요', 30) / 2, 990, S6 + 6.25, 1e9, 30)],
  };

  // ════════ L · E · K(고침 1) ════════
  const lState: LState = {
    link: ease(t, S11 + 2.5, 0.25),
    eq: kf(t, 0.5, [[S11 + 3.5, 0.8, 0.85]]),
    hot: t >= S11 + 3.5 && t < S11 + 4.4 ? 1 : 0,
    tags: [tg(t, '스테레오 링크: 두 채널에 같은 값', 'yellow', 540 - tagW('스테레오 링크: 두 채널에 같은 값', 34) / 2, 1100, S11 + 2.99, 1e9, 34)],
  };
  const eReset = ease(t, S12 + 0.3, 0.5); // s12 앞에서 셸프를 0으로 돌리고 로우컷만 본다
  const eState: EState = {
    eq: {
      low: lerp(kf(t, 0, [[S11 + 5.6, 0.6, 3], [S11 + 6.4, 0.6, -3]]), 0, eReset), // 고침 2: 올렸다 내리기 ±3 dB(「킥을 키운다」로 읽히지 않게)
      high: lerp(kf(t, 0, [[S11 + 7.3, 0.6, -3]]), 0, eReset),
      hpf: 8 * (150 / 8) ** ease(t, S12 + 1.0, 1.0), // s11 동안 8 Hz: 곡선 칸(20 Hz~) 밖
    },
    voice: ease(t, S12 + 0.9, 0.3),
    red: pop(t, S12 + 2.54),
    tags: [
      tg(t, '킥 크기는 모듈에서, EQ는 살짝 다듬기', 'white', 540 - tagW('킥 크기는 모듈에서, EQ는 살짝 다듬기', 32) / 2, 950, S11 + 5.5, S12 + 0.6, 32),
      tg(t, '로우컷(HPF): 낮은 소리를 잘라요', 'yellow', 540 - tagW('로우컷(HPF): 낮은 소리를 잘라요', 32) / 2, 950, S12 + 1.0, 1e9, 32),
    ],
  };
  const khits = KHITS.map(([h, soft]): [number, boolean] => [S12 + h, soft]);
  const gr = grAt(t, khits);
  const kState: KState = {
    gr,
    amt: 1 - ease(t, S12 + 6.8, 0.6),
    kick: khits.reduce((v, [h]) => Math.max(v, t >= h ? Math.exp(-(t - h) / 0.12) : 0), 0),
    red: t < S12 + 6.8 ? pop(t, S12 + 5.89) : Math.max(0, 1 - (t - S12 - 6.8) / 0.3),
    tags: [
      tg(t, '컴프레서: 큰 소리를 눌러 주는 장치', 'white', 540 - tagW('컴프레서: 큰 소리를 눌러 주는 장치', 30) / 2, 890, K_AT + 0.1, S12 + 7.9, 30),
      tg(t, '누른 양(GR)이 몇 dB만', 'yellow', 540 - tagW('누른 양(GR)이 몇 dB만', 34) / 2, 886, S12 + 7.9, 1e9, 34),
    ],
  };

  // ════════ S ════════
  const sState: SState = {
    bar: kf(t, 0.45, [[S9 + 1.5, 0.6, 0.85]]),
    fader: kf(t, 0.3, [[S9 + 3.9, 0.6, 0.72]]),
    lv: [1, 1, 1, 1],
    hotL: ease(t, S9 + 1.45, 0.2),
    hotR: ease(t, S9 + 3.89, 0.2),
  };

  // ── 3D 덧그림 ──
  const aOverlay = (() => {
    const sn = project(aCam, SNARE);
    const md = project(aCam, MODULE);
    const u = span(t, S2 + 1.25, 1.2);
    const e = tween(u, 0, 1, 0, 1, 'power1.inOut');
    const bx = lerp(sn[0], md[0], e);
    const by = lerp(sn[1], md[1], e) - Math.sin(Math.PI * e) * 90;
    return (
      <SVG>
        {u > 0 ? (
          <g filter="url(#sh-lift)">
            <circle cx={bx} cy={by} r={18} fill={YEL} stroke={INK} strokeWidth={4} />
          </g>
        ) : null}
        <circle cx={md[0]} cy={md[1]} r={70} fill="none" stroke={YEL} strokeWidth={7} opacity={fade(t, S2 + 2.45, S3, 0.25)} />
        <Tag x={sn[0] + 40} y={sn[1] + 30} s="패드: 치는 판" kind="white" size={32} sc={life(t, S2 + 1.21, S2 + 3.3)} />
        <Tag x={Math.min(940 - tagW('모듈: 소리를 만드는 기계', 34), md[0] - tagW('모듈: 소리를 만드는 기계', 34) / 2)} y={md[1] - 160} s="모듈: 소리를 만드는 기계" kind="yellow" size={34} sc={pop(t, S2 + 2.49)} />
      </SVG>
    );
  })();
  const bOverlay = (() => {
    const df = project(bCam, drumCaps(fader3)); // 동그라미와 딱지가 드럼 페이더 두 손잡이를 따라 올라간다
    const l = project(bCam, SPK_L);
    const r = project(bCam, SPK_R);
    const sc = pop(t, S4 + 3.61) * (1 + 0.18 * ease(t, S4 + 4.25, 0.4, 'back.out(2)'));
    return (
      <SVG>
        <ellipse cx={df[0]} cy={df[1]} rx={70} ry={46} fill="none" stroke={YEL} strokeWidth={7} opacity={fade(t, S4 + 0.9, S4 + 2.6, 0.25)} />
        <Tag x={df[0] - tagW('드럼 L · R', 34) / 2} y={df[1] - 150} s="드럼 L · R" kind="white" size={34} sc={life(t, S4 + 1.0, S4 + 2.5)} />
        <Bundle cx={l[0] + 40} cy={l[1] + 210} sc={sc * 0.62} />
        <Bundle cx={r[0] - 40} cy={r[1] + 210} sc={sc * 0.62} />
      </SVG>
    );
  })();
  const cOverlay = (() => {
    const kn = project(cCam, MOD_KNOB);
    const l = project(cCam, SPK_L);
    return (
      <SVG>
        <circle cx={kn[0]} cy={kn[1]} r={46} fill="none" stroke={YEL} strokeWidth={7} opacity={fade(t, S6 + 1.4, S6 + 3.3, 0.25)} />
        <Tag x={Math.min(kn[0] + 60, 940 - tagW('킥 패드 볼륨', 34))} y={kn[1] - 130} s="킥 패드 볼륨" kind="yellow" size={34} sc={life(t, S6 + 2.33, S6 + 3.4)} />
        <Tag x={Math.max(96, l[0] + 70)} y={l[1] - 30} s="본당 스피커" kind="white" size={34} sc={pop(t, S6 + 4.0)} />
      </SVG>
    );
  })();

  // ── 그림 하나를 그린다 ──
  const draw2d = (body: React.ReactNode) => (
    <div className="cam" style={{transform: camXf(cam)}}>
      <SVG>{body}</SVG>
    </div>
  );
  const picOf = (p: Pic) => {
    switch (p) {
      case 'M':
        return draw2d(<PicM s={mState} />);
      case 'T':
        return draw2d(<PicT s={tState} />);
      case 'J':
      case 'D':
        return draw2d(<PicJ s={jState} />);
      case 'V':
        return draw2d(<PicV s={vState} />);
      case 'L':
        return draw2d(<PicL s={lState} />);
      case 'E':
        return draw2d(<PicE s={eState} />);
      case 'K':
        return draw2d(<PicK s={kState} />);
      case 'S':
        return draw2d(<PicS s={sState} />);
      case 'A':
        return (
          <>
            <Three cam={aCam} crowd={false} kit={kit} />
            {aOverlay}
          </>
        );
      case 'B':
        return (
          <>
            <Three cam={bCam} crowd={false} fader={fader3} />
            {bOverlay}
          </>
        );
      case 'C':
        return (
          <>
            <Three cam={cCam} crowd={false} kit={kit} />
            {cOverlay}
          </>
        );
    }
  };
  // ── 넘어가기 ──
  let idx = 0;
  for (let i = 0; i < SEG.length; i++) if (t >= SEG[i][0]) idx = i;
  const [a0, cur, kind, dur, pa, pb, kk] = SEG[idx];
  const prev = idx > 0 ? SEG[idx - 1][1] : null;
  const u = dur > 0 ? Math.min(1, (t - a0) / dur) : 1;
  const layers: {p: Pic; key: string; style: React.CSSProperties}[] = [];
  const L = (p: Pic, old: boolean, style: React.CSSProperties) => layers.push({p, key: `${p}${old ? idx - 1 : idx}`, style});
  if (u < 1 && prev) {
    const e = tween(u, 0, 1, 0, 1, 'power2.inOut');
    if (kind === 'grow' && pa && pb && kk) {
      L(prev, true, {opacity: 1 - tween(u, 0, 0.3, 0, 1)});
      L(cur, false, {transform: lay(pb, pa, kk, 1 - e), opacity: tween(u, 0.05, 0.3, 0, 1)});
    } else if (kind === 'shrink' && pa && pb && kk) {
      L(cur, false, {opacity: tween(u, 0.5, 0.3, 0, 1)});
      L(prev, true, {transform: lay(pb, pa, kk, e), opacity: 1 - tween(u, 0.45, 0.3, 0, 1)});
    } else {
      L(prev, true, {opacity: 1 - e});
      L(cur, false, {opacity: e});
    }
  } else L(cur, false, {});

  // ── 먹색 띠(K → D 주제 전환, shared/motion.ts의 wipe와 같은 움직임) ──
  const wipeX = t < S7 - 0.35 || t > S7 + 0.42 ? null : t < S7 ? tween(t, S7 - 0.35, 0.35, 0, 1640, 'power2.in') : tween(t, S7, 0.42, 1640, 3300, 'power2.out');

  // ── 끝 화면 ──
  const panelOut = tween(t, S10 + 0.25, 0.5, 0, 1, 'power2.in');
  const pillOp = fade(t, S10 + 0.8, S10 + 3.0, 0.3);
  const endIn = tween(t, S10 + 3.0, 0.4, 0, 1, 'power2.out');

  // ── 자막(기획서 장면표 자막) ──
  const caps: [number, React.ReactNode][] = [
    [S1, cap(<>킥만 키우려고 <M>페이더</M>를 올렸더니</>, '심벌까지 같이 커졌어요')],
    [S2, cap('패드를 치면', <><M>모듈</M>이 소리를 만들어요</>)],
    [S3, cap(<>모듈이 드럼 소리를 <M>먼저 섞어서</M></>, '두 줄(L·R)로 믹서에 보내요')],
    [S4, cap('드럼 페이더는', <>섞인 <M>드럼 전체</M>를 키워요</>)],
    [S5, cap(<>두 줄이면 믹서 <M>두 채널</M>로 받고</>, <>한 줄이면 <M>L/MONO</M> 구멍에 꽂아요</>)],
    [S6, cap(<>리허설 때 킥 크기는 <M>모듈</M>에서</>, <><M>본당 스피커</M>로 들으며 맞춰요</>)],
    [S11, cap(<>믹서에서는 두 채널을 <M>링크</M>로 묶어</>, '같은 값을 걸어요')],
    [S11 + 4.9, cap(<>EQ의 낮은 쪽은 주로 <M>킥</M>을</>, <>높은 쪽은 주로 <M>심벌</M>을 바꿔요</>)],
    [S12, cap('로우컷을 높이 올리면', <><M>킥</M>이 사라져요</>)],
    [S12 + 3.73, cap('컴프레서는 킥을 세게 칠 때', <><M>심벌</M>까지 같이 눌러요</>)],
    [S12 + 6.7, cap('그래서 컴프레서는', <><M>살짝만</M> 걸어요</>)],
    [S7, cap(<><M>다이렉트 아웃</M>은 소리 하나만 따로 보내요</>, '이 구멍이 있는 모듈만 킥을 따로 보내요', 44)],
    [S8, cap(<>그 킥이 <M>메인 두 줄</M>에도</>, '남아 있는지 확인해요')],
    [S9, cap(<>안의 크기는 <M>모듈</M></>, <>전체 크기는 <M>믹서</M></>)],
    [S10, cap('궁금한 주제는', <><M>댓글</M>로 남겨 주세요</>)],
  ];
  const [capAt, capNode] = pick(t, caps);

  return (
    <div className="ep aa e27" ref={scope}>
      <Defs icons={ICONS} />

      <div id="title" style={{opacity: 1 - endIn}}>
        <div className="lab">
          <span id="tdot" />
          실전 음향 · 전자드럼
        </div>
        <div className="q">
          전자드럼,&nbsp;<span className="u">킥만</span>&nbsp;키우는 법
        </div>
      </div>

      {panelOut < 1 ? (
        <div className="fold" style={{transform: `scale(${1 - 0.75 * panelOut})`, opacity: 1 - panelOut}}>
          <div className="panel" />
          <div className="pclip">
            <div className="pin">
              {layers.map((l) => (
                <div key={l.key} className="pl" style={l.style}>
                  {picOf(l.p)}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {wipeX !== null ? <div className="wipe" style={{backgroundColor: INK, transform: `translateX(${wipeX}px) skewX(-12deg)`}} /> : null}

      {pillOp > 0 ? (
        <div className="pill-end" style={{opacity: pillOp, transform: `scale(${0.9 + 0.1 * Math.min(1, pillOp * 1.5)})`}}>
          댓글로 알려 주세요
        </div>
      ) : null}

      {/* 끝 화면: 뮤와 계정 이름(사이트 주소 없음). 맺음말은 자막 한 줄 */}
      {endIn > 0 ? (
        <div className="end" style={{opacity: endIn, transform: `translateY(${(1 - endIn) * 30}px)`}}>
          <svg className="mue" viewBox="-6 0 212 200">
            <use href="#mue-base" />
          </svg>
          <div className="acct">unmute_please_</div>
          <div className="acct2">뮤트 좀 풀어주세요</div>
        </div>
      ) : null}

      {capNode ? (
        <div className="caption" style={capAt > 0 ? {transform: `translateY(${tween(t, capAt, 0.3, 24, 0, 'power2.out')}px)`, opacity: tween(t, capAt, 0.3, 0, 1)} : undefined}>
          {capNode}
        </div>
      ) : null}

      <Voices scenes={scenes} />
      <Audio src={staticFile(S1_VOICE)} from={scenes[0].from + 2} />
      {SFX.map(([nm, id, at0, vol], i) => {
        const s = scenes.find((x) => x.id === id);
        return s ? <Audio key={i} src={staticFile(`shared/audio/sfx/${nm}.mp3`)} from={s.from + Math.round(at0 * fps)} volume={vol} /> : null;
      })}
    </div>
  );
};
