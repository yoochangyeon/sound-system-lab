import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {camAt, camXf, tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {BOOTHC, OVER} from '../10-livestream-headphone-check/Pics';
import {Church3D, MIC, MIC_HEAD, MIXER, MIXER_CORNERS, VIEW, WEDGE, project, type Cam as Cam3, type V3} from './Church26';
import {
  Check,
  G_GRAPH,
  Graph,
  ICONS,
  INK,
  K_KNOB,
  K_WIN,
  P_GRAPH,
  P_KX,
  P_SUM,
  P_SUM_KY,
  PicG,
  PicH,
  PicK,
  PicO,
  PicP,
  PicW,
  RED,
  Tag,
  V_GRAPH,
  W_BOT,
  YEL,
  fV,
  fmtF,
  fmtQ,
  fx,
  gV,
  plotOf,
  qV,
  tagW,
  type GState,
  type KState,
  type OState,
  type PState,
  type TagSpec,
  type WState,
} from './Pics';
import './episode.css';

// 26 PEQ의 Q, 무엇을 정할까요? 기획서 · 스토리보드: video/episodes/26-ring-out-narrow-cut/
// 그림: 2D 일곱(P PEQ 화면 · G 종 그래프 · K 게인 손잡이 · W Q 비교판 · O 폭 표기 두 가지 · H 무대 2D와 높이 띠 · V 목소리판)과
// 3D 셋(A 방송실 · B 리허설 무대 · C 무대 위에서 방송실까지, 모두 Church26 = 10편 예배당의 복사본). 그림을 바꿀 때마다 앞 그림의 물건 · 색 · 자리 하나를 이어받는다(script.md 「화면 전환 표」).
// s6(옥타브)은 떼어 낼 수 있다: SCRIPT에서 s6 줄을 빼면 그림 O와 그 소리 · 자막이 빠지고 W에서 3D-B로 바로 넘어간다(장면은 번호가 아니라 id로 찾는다).
// 모든 값은 시각 t의 식이다. 장면 안 시각은 일레븐랩스 낱말 시각(+0.25초 앞 여백)에 맞췄다(아래 주석).

const A = 'episodes/26-ring-out-narrow-cut/assets/';
// 낱말 시각(장면 시작부터):
// s1 피이큐의 0.25 · 큐 1.05 · 손잡이는 1.41 · 무엇을 2.25 · 정할까요 2.65~3.15(1.05배로 빠르게 다듬은 녹음)
// s2 피이큐는 0.25 · 방송실 1.21 · 믹서에서 1.69 · 손잡이 2.61 · 세 개로 3.05 · 종 3.89 · 모양 4.09 · 하나를 4.41 · 움직여 4.85 · 원하는 5.61 · 높이만 6.13 · 다듬는 6.49 · 이큐예요 7.17~8.01
// s3 주파수 0.25 · 손잡이는 0.81 · 종의 1.61 · 가운데를 1.93 · 어느 2.73 · 높이에 3.13 · 둘지 3.49 · 정해요 3.77 · 돌리면 4.73 · 종이 5.45 · 옆으로 5.69 · 옮겨 가요 6.17~7.05
// s4 게인 0.25 · 손잡이는 0.65 · 그 높이를 1.37 · 몇 데시벨 2.21 · 올릴지 2.89 · 깎을지 3.85 · 정해요 4.41 · 게인이 5.45 · 영이면 5.93 · 소리는 6.65 · 그대로예요 7.05~7.93
// s5 큐 0.25 · 손잡이는 0.57 · 종의 폭을 1.37 · 정해요 2.09 · 큐가 3.05 · 클수록 3.45 · 종이 4.17 · 좁아져 4.45 · 한 높이만 5.21 · 콕 6.01 · 집고 6.25 · 작을수록 7.21 · 넓어져 7.85 · 소리의 색 8.65 · 전체가 9.29 · 바뀌어요 9.85~10.49
// s6 폭을 0.25 · 큐 대신 0.81 · 옥타브로 1.69 · 적는 기기도 2.17 · 있어요 2.85 · 그런 기기에서는 3.77 · 옥타브 4.97 · 숫자가 5.40 · 작을수록 5.93 · 종이 6.73 · 좁아요 7.09~7.77
// s7 좁은 종을 0.25 · 쓰는 예가 0.97 · 하울링이에요 1.69 · 스피커 2.97 · 소리가 3.37 · 마이크로 3.93 · 다시 4.49 · 들어가 4.81 · 도는 5.21 · 삐 5.69 · 소리는 5.93 · 흔히 6.69 · 같은 7.17 · 높이에서 7.45 · 나요 7.93~8.49
// s8 자리를 0.25 · 고치고 0.73 · 안 쓰는 1.45 · 마이크를 1.93 · 꺼도 2.45 · 같은 높이에서 3.05 · 울면 3.85 · 그 스피커로 4.57 · 나가는 5.29 · 출력의 5.80 · 피이큐를 6.25 · 써요 6.89~7.37
// s9 이 일은 0.25 · 회중이 0.97 · 없는 1.37 · 리허설 때 1.77 · 하고 2.33 · 그 스피커 3.05 · 소리는 3.61 · 예배 때보다 4.09 · 키우지 4.89 · 않아요 5.21 · 큐를 6.17 · 크게 6.61 · 하고 7.09 · 게인을 7.45 · 살짝 8.01 · 올린 채 8.41 · 주파수 9.25 · 손잡이를 9.61 · 천천히 10.45 · 돌려요 10.97~11.61
// s10 우는 0.25 · 높이에 0.73 · 닿으면 1.05 · 소리가 1.69 · 확 2.09 · 커져요 2.41 · 그때 3.21 · 바로 3.77 · 게인을 4.17 · 영으로 4.73 · 돌려요 5.05~5.77
// s11 그 높이에서 0.25 · 게인을 1.29 · 삼 데시벨쯤 1.89 · 깎아요 2.69 · 종이 3.61 · 좁아서 3.93 · 목소리의 4.65 · 나머지 5.05 · 높이는 5.45 · 거의 6.09 · 그대로예요 6.49~7.37
// s12 정리하면 0.25 · 주파수는 1.29 · 어디를 2.09 · 게인은 2.97 · 얼마나 3.65 · 큐는 4.49 · 얼마나 넓게를 5.01 · 정해요 6.09 · 우는 6.97 · 높이는 7.69 · 좁게 8.25 · 깎아요 8.57~9.29
// s13 피이큐에서 0.25 · 더 궁금한 것이 1.17 · 있으면 2.01 · 댓글로 2.69 · 남겨 주세요 3.21~4.17
export const SCRIPT: SceneSpec[] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => ({id: `s${i}`, voice: A + `voice/s${i}.mp3`})),
  {id: 's13', voice: A + 'voice/s13.mp3', length: 6.5}, // 끝 화면(뮤와 계정 이름)을 3.5초 보인다
];
// 효과음: [파일, 장면 id, 장면 시작부터 초, 크기]
const SFX: [string, string, number, number?][] = [
  ['pop', 's1', 0.0], // 제목
  ['click', 's1', 1.4], // Q 손잡이
  ['whoosh', 's2', 0.0, 0.7], // P → 3D 방송실
  ['click', 's3', 4.73], // 주파수 손잡이
  ['click', 's5', 3.45], // Q 손잡이
  ['whoosh', 's7', 0.0], // 먹색 띠 → 3D 무대
  ['whoosh', 's9', 2.2, 0.6], // 믹서 윗면 → P
  ['click', 's9', 6.17], // Q 크게
  ['pop', 's10', 0.9, 0.7], // 우는 높이에 닿음(높은 톡 하나, 삐 소리는 들려주지 않는다)
  ['click', 's10', 4.2], // 게인 0
  ['ding', 's11', 6.09], // 나머지는 그대로
  ['ding', 's12', 8.25], // 정리
];

// ── 도움 함수 ──
const pop = (t: number, at: number) => (t < at ? 0 : tween(t, at, 0.35, 0.4, 1, 'back.out(2.5)'));
const life = (t: number, at: number, end: number) => (t < at || t >= end ? 0 : Math.min(pop(t, at), tween(t, end - 0.2, 0.2, 1, 0)));
const fade = (t: number, at: number, end: number, d = 0.25) => (t < at || t >= end ? 0 : Math.min(tween(t, at, d, 0, 1), tween(t, end - d, d, 1, 0)));
const ease = (t: number, at: number, d: number, e = 'power2.inOut') => tween(t, at, d, 0, 1, e);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerpLog = (a: number, b: number, u: number) => a * (b / a) ** u;
type Step = [at: number, dur: number, to: number, ease?: string];
/** v0에서 시작해 걸음마다 옮겨 간다(log면 비율로 섞는다: 주파수 · Q) */
const kf = (t: number, v0: number, steps: Step[], log = false) =>
  steps.reduce((v, [at, dur, to, e = 'power2.inOut']) => (t < at ? v : (log ? lerpLog : lerp)(v, to, tween(t, at, dur, 0, 1, e))), v0);
function pick<T>(t: number, list: [number, T][]): [number, T | null] {
  let cur: [number, T | null] = [0, null];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}
const cap = (a: React.ReactNode, b: React.ReactNode) => (
  <>
    <span>{a}</span>
    <span>{b}</span>
  </>
);
const M: React.FC<{children: React.ReactNode}> = ({children}) => <mark>{children}</mark>;
/** 그림 층의 CSS transform: u = 0에서 그대로, u = 1에서 cs가 cd로 k배(24편 lay와 같은 식) */
const lay = (cs: [number, number], cd: [number, number], k: number, u: number) => {
  const kk = 1 + (k - 1) * u;
  const cx = cs[0] + (cd[0] - cs[0]) * u;
  const cy = cs[1] + (cd[1] - cs[1]) * u;
  return `translate(${(cx - cs[0] * kk).toFixed(2)}px, ${(cy - cs[1] * kk).toFixed(2)}px) scale(${kk.toFixed(4)})`;
};
const ctr = (b: {x: number; y: number; w: number; h: number}): [number, number] => [b.x + b.w / 2, b.y + b.h / 2];

// ── 3D ──
const rad = (d: number) => (d * Math.PI) / 180;
const fovK = (fov: number, k: number) => (2 * Math.atan(Math.tan(rad(fov / 2)) / k) * 180) / Math.PI;
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const camLerp = (a: Cam3, b: Cam3, u: number, arc = 0): Cam3 => {
  const pos = lerp3(a.pos, b.pos, u);
  pos[1] += arc * Math.sin(Math.PI * u);
  return {pos, at: lerp3(a.at, b.at, u), fov: lerp(a.fov, b.fov, u)};
};
// 카메라 값(2026-12-17 스토리보드 정지 화면으로 맞춘 값, script.md 「화면 메모」 「3D」)
const A13: Cam3 = {pos: BOOTHC.pos, at: lerp3(BOOTHC.at, MIXER, 0.5), fov: fovK(42, 1.3)};
const REH: Cam3 = {pos: [4.6, 1.5, 7.4], at: [1.0, 1.3, 3.9], fov: 42};
const REH11: Cam3 = {...REH, at: lerp3(REH.at, WEDGE, 0.25), fov: fovK(42, 1.1)};
const STAGE_TOP: Cam3 = {pos: [3.8, 3.6, 1.4], at: [0.9, 0.4, 7.0], fov: 52};
/** 3D-D 끝: 방송실에서 빈 장의자 너머 무대를 본다(믹서 윗면에서 P가 커져 나온다) */
const D_END: Cam3 = {...BOOTHC, fov: 39};
/** 믹서 윗면의 화면 가운데와 폭 */
const mixZone = (cam: Cam3) => {
  const q = MIXER_CORNERS.map((p) => project(cam, p));
  const xs = q.map((p) => p[0]);
  const ys = q.map((p) => p[1]);
  return {c: [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2] as [number, number], w: Math.max(...xs) - Math.min(...xs)};
};
const cubic = (a: number[], b: number[], c: number[], d: number[], u: number) => [0, 1].map((i) => (1 - u) ** 3 * a[i] + 3 * (1 - u) ** 2 * u * b[i] + 3 * (1 - u) * u * u * c[i] + u ** 3 * d[i]);
/** 쐐기 → 마이크 그물 → 쐐기 고리(화면 점 목록) */
const loopPts = (cam: Cam3) => {
  const w = project(cam, WEDGE);
  const m = project(cam, MIC_HEAD);
  const out: number[][] = [];
  for (let i = 0; i <= 40; i++) out.push(cubic(w, [w[0] - 150, w[1] - 120], [m[0] - 150, m[1] + 60], m, i / 40));
  // 돌아오는 길도 마이크 왼쪽 안쪽으로(오른쪽은 노래하는 사람 몸을 지난다)
  for (let i = 1; i <= 40; i++) out.push(cubic(m, [m[0] - 30, m[1] + 110], [w[0] - 10, w[1] - 150], w, i / 40));
  return out;
};
const polyStr = (p: number[][]) => p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
/** 쐐기 둘레 빨간 동심원(바깥으로 퍼진다) */
const Rings: React.FC<{cam: Cam3; n: number; t: number; op: number; big?: number}> = ({cam, n, t, op, big = 0}) => {
  if (op <= 0) return null;
  const w = project(cam, WEDGE);
  return (
    <g opacity={op}>
      {[...Array(n)].map((_, i) => {
        const u = (t * 1.1 + i / n) % 1;
        return <ellipse key={i} cx={w[0]} cy={w[1]} rx={(70 + 150 * u) * (1 + 0.35 * big)} ry={(46 + 100 * u) * (1 + 0.35 * big)} fill="none" stroke={RED} strokeWidth={8} opacity={(1 - u) * 0.95} />;
      })}
    </g>
  );
};
const SVG: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
    {children}
  </svg>
);
const Three: React.FC<{cam: Cam3; crowd: boolean}> = ({cam, crowd}) => (
  <div className="three" style={{left: VIEW.x, top: VIEW.y, width: VIEW.w, height: VIEW.h}}>
    <Church3D cam={cam} crowd={crowd} />
  </div>
);

type Pic = 'P' | 'A' | 'G' | 'K' | 'W' | 'O' | 'B' | 'H' | 'C' | 'D' | 'V';
type Kind = 'fade' | 'grow' | 'shrink' | 'wipe';
/** [시작, 그림, 넘어가는 방식, 길이, 기준점(grow: 새 그림이 커져 나오는 자리 · shrink: 앞 그림이 줄어 들어가는 자리), 새 그림의 맞는 점, 배율] */
type Seg = [number, Pic, Kind, number, ([number, number] | null)?, ([number, number] | null)?, number?];

export const Episode: React.FC<TimedProps> = ({scenes, script}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const list = script ?? SCRIPT;
  const ready = scenes.length === list.length && scenes.length > 0;
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e26" ref={scope} />;
  const sec = (id: string) => {
    const s = scenes.find((x) => x.id === id);
    return s ? s.from / fps : null;
  };
  const S1 = sec('s1')!;
  const S2 = sec('s2')!;
  const S3 = sec('s3')!;
  const S4 = sec('s4')!;
  const S5 = sec('s5')!;
  const S6o = sec('s6'); // 떼어 낼 수 있는 장면(옥타브)
  const S6 = S6o ?? 1e9;
  const S7 = sec('s7')!;
  const S8 = sec('s8')!;
  const S9 = sec('s9')!;
  const S10 = sec('s10')!;
  const S11 = sec('s11')!;
  const S12 = sec('s12')!;
  const S13 = sec('s13')!;

  // ── 그림 차례(script.md 「화면 전환 표」의 실제 초) ──
  const A_END = S2 + 4.0; // 「종 모양」 앞
  const W_AT = S5 + 6.75; // 「작을수록」 앞(G에 10초 넘게 머물지 않게 비교판으로)
  const H_AT = S7 + 4.8; // 「다시 들어가 도는」 앞
  const P2_AT = S9 + 2.2; // 「하고」 뒤: 빈 예배당(회중 없는 리허설)을 보인 다음 믹서 윗면에서 P
  const G2_AT = S9 + 5.9; // 「큐를 크게」 앞
  const B2_AT = S10 + 0.9; // 봉우리가 1k에 닿는 순간
  const K2_AT = S10 + 3.75; // 「바로」 앞
  const V_AT = S11 + 3.5; // 「종이 좁아서」 앞
  const mixA = mixZone(A13);
  const C1 = S8 + 3.1; // 3D-C 무대 위 → 예배당 위(겹쳐 바꾸기)
  const mixB = mixZone(D_END);
  const mix0 = mixZone(BOOTHC);
  const PC = ctr(P_GRAPH);
  const GC = ctr(G_GRAPH);
  const KWC = ctr(K_WIN);
  const wedgeScr = project(REH11, WEDGE);
  const SEG: Seg[] = [
    [S1, 'P', 'fade', 0],
    [S2, 'A', 'shrink', 0.6, mix0.c, [540, 840], mix0.w / 960],
    [A_END, 'P', 'grow', 0.6, mixA.c, [540, 840], mixA.w / 960],
    [S3, 'G', 'grow', 0.5, PC, GC, P_GRAPH.w / G_GRAPH.w],
    [S4, 'K', 'shrink', 0.55, KWC, GC, K_WIN.w / G_GRAPH.w],
    [S5, 'G', 'grow', 0.55, KWC, GC, K_WIN.w / G_GRAPH.w],
    [W_AT, 'W', 'shrink', 0.55, ctr(W_BOT), GC, W_BOT.w / G_GRAPH.w],
    ...(S6o !== null ? ([[S6, 'O', 'fade', 0.45]] as Seg[]) : []), // W의 Q 손잡이 값(1.4)이 O 왼쪽 얼굴에서 이어진다
    [S7, 'B', 'wipe', 0.7],
    [H_AT, 'H', 'fade', 0.5],
    [S8, 'C', 'fade', 0.5],
    [C1, 'D', 'fade', 0.45], // 카메라를 무대 위에서 예배당 위로 곧게 옮기면 0.4초 만에 뒤집혀 보여 겹쳐 바꾼다
    [P2_AT, 'P', 'grow', 0.6, mixB.c, [540, 840], mixB.w / 960],
    [G2_AT, 'G', 'grow', 0.5, PC, GC, P_GRAPH.w / G_GRAPH.w],
    [B2_AT, 'B', 'fade', 0.45],
    [K2_AT, 'K', 'grow', 0.5, wedgeScr, K_KNOB, 0.2],
    [V_AT, 'V', 'grow', 0.55, KWC, ctr(V_GRAPH), K_WIN.w / V_GRAPH.w],
    [S12, 'P', 'shrink', 0.55, ctr(P_SUM), ctr(V_GRAPH), P_SUM.w / V_GRAPH.w],
  ];

  // ── 2D 카메라(판 안 그림을 2~3초마다 지금 말하는 곳으로). 그림이 바뀌는 순간에는 늘 1배 ──
  const cam = camAt(t, [
    [S1 + 0.3, 2.6, 1.05, 700, 980], // Q 손잡이 쪽으로 느리게
    [S1 + 3.0, 0.5, 1, 540, 840],
    [A_END + 1.0, 0.9, 1.06, 540, 830], // 종(노란 칠 · 양옆 초록). P는 판 가득이라 1.06배까지만(손잡이 값 칸이 판 아래 끝에 잘리지 않게)
    [A_END + 3.7, 0.5, 1, 540, 840],
    [S3 + 0.7, 0.8, 1.08, 600, 640], // 가운데 1k(왼쪽 눈금 글자가 판 끝에 걸리지 않게 1.08배)
    [S3 + 4.0, 0.6, 1.08, 700, 900], // 알약 + 종
    [S3 + 6.6, 0.5, 1, 540, 840],
    [S4 + 0.6, 0.8, 1.08, 480, 760], // 게인 손잡이
    [S4 + 5.2, 0.6, 1.12, 700, 760], // 작은 창: 0이면 곧은 선
    [S4 + 7.6, 0.45, 1, 540, 840],
    [S5 + 0.7, 0.7, 1.1, 560, 1180], // 종의 폭(흰 화살표). 축을 알약 아래에 두어 알약이 판 아래 끝에 잘리지 않게
    [S5 + 4.7, 0.6, 1.14, 580, 1180], // 좁은 봉우리
    [S5 + 6.05, 0.5, 1, 540, 840],
    [W_AT + 0.75, 0.6, 1.08, 480, 600], // 위 그래프(넓게)
    [Math.min(S6, S7) - 0.7, 0.5, 1, 540, 840],
    [S6 + 0.9, 0.7, 1.08, 300, 660], // 왼쪽 얼굴
    [S6 + 3.6, 0.7, 1.1, 780, 700], // 오른쪽 얼굴(옥타브)
    [S6 + 6.5, 0.5, 1, 540, 840],
    [H_AT + 1.5, 0.6, 1.08, 553, 1120], // 높이 띠
    [S8 - 0.65, 0.5, 1, 540, 840],
    [P2_AT + 0.6, 0.7, 1.06, 860, 830], // 쐐기 표시 · 크기 막대(P는 1.06배까지)
    [S9 + 5.0, 0.5, 1, 540, 840],
    [G2_AT + 0.6, 0.6, 1.08, 540, 900], // 알약 + 봉우리(칸 이름 · 알약 글자가 판 끝에 걸리지 않는 축)
    [S10 + 0.2, 0.5, 1, 540, 840],
    [S11 + 0.6, 0.6, 1.1, 700, 760], // −3 dB 홈
    [S11 + 2.9, 0.5, 1, 540, 840],
    [V_AT + 1.0, 0.7, 1.06, 540, 760], // 목소리 덩어리
    [S12 - 0.7, 0.5, 1, 540, 840],
    [S12 + 1.1, 0.6, 1.07, 540, 1000], // 손잡이 셋 · 번호
    [S12 + 6.5, 0.6, 1.08, 571, 1200], // 좁은 홈 · 태그(축을 손잡이 값 칸 아래에 두어 값 칸이 판 끝에 잘리지 않게)
    [S12 + 9.0, 0.5, 1, 540, 840],
  ]);

  // ════════ P ════════
  const pTag = (s: string, kind: TagSpec['kind'], x: number, y: number, at: number, end = 1e9, size = 34): TagSpec => ({s, kind, x, y, size, sc: life(t, at, end)});
  let pState: PState;
  if (t < S8) {
    pState = {
      f: 1000,
      g: 6,
      q: kf(t, 1.4, [
        [S1 + 1.4, 0.5, 8.6],
        [S1 + 2.8, 0.45, 1.4],
      ], true),
      rings: [0, 0, fade(t, S1 + 0.15, S2 + 0.3, 0.3)],
      glow: t >= A_END ? fade(t, A_END + 0.3, A_END + 1.3, 0.35) : 0,
      fill: ease(t, S2 + 5.61, 0.5),
      sides: ease(t, S2 + 6.13, 0.4),
      head: 'PEQ',
      labOp: 1,
      tags: [
        pTag('종 모양', 'yellow', 610, 500, A_END + 0.3, S3), // 다음 그림으로 커지기 전에 딱지를 걷는다
        pTag('그대로', 'green', 190, 700, S2 + 6.2, S3, 30),
        pTag('그대로', 'green', 780, 700, S2 + 6.3, S3, 30),
      ],
    };
  } else if (t < S12) {
    // 출력 PEQ(s8 끝 ~ s9)
    pState = {
      f: 250,
      g: 0,
      q: 1.4,
      rings: [0, 0, 0],
      glow: 0,
      fill: 0,
      sides: 0,
      head: '모니터 출력 PEQ',
      labOp: 1,
      wedge: {op: ease(t, P2_AT + 0.4, 0.4), level: 0.55, line: t < S9 + 4.09 ? 0.35 : t < S9 + 4.89 ? 0.35 + 0.65 * Math.abs(Math.sin((t - S9 - 4.09) * Math.PI * 2.5)) : 1},
      // 「회중 없는 리허설」은 앞 3D(빈 장의자 위)에서 이어받아 처음부터 떠 있다
      tags: [pTag('회중 없는 리허설', 'yellow', 190, 690, P2_AT - 0.4, G2_AT), pTag('예배 때보다 키우지 않기', 'yellow', 190, 770, S9 + 4.89, G2_AT)],
    };
  } else {
    // 정리(s12)
    // 손잡이마다 값 칸 바로 아래에 붙인다(그래프 눈금 위에 두면 눈금 글자와 붙어 읽힌다)
    const kx = (i: number, s: string) => P_KX[i] - tagW(s, 30) / 2;
    const ky = P_SUM_KY + 62 * 1.4 + 10 + 56 + 12;
    pState = {
      f: 1000,
      g: -3,
      q: 8.6,
      rings: [0, 0, 0],
      glow: fade(t, S12 + 7.69, S13, 0.3),
      fill: 0,
      sides: 0,
      voice: 1 - ease(t, S12 + 0.2, 0.6),
      gbox: P_SUM,
      ky: P_SUM_KY,
      head: 'PEQ',
      labOp: 1,
      badges: [pop(t, S12 + 1.29), pop(t, S12 + 2.97), pop(t, S12 + 4.49)],
      tags: [
        pTag('어디를', 'yellow', kx(0, '어디를'), ky, S12 + 2.09, 1e9, 30),
        pTag('얼마나', 'yellow', kx(1, '얼마나'), ky, S12 + 3.65, 1e9, 30),
        pTag('얼마나 넓게', 'yellow', kx(2, '얼마나 넓게'), ky, S12 + 5.01, 1e9, 30),
        pTag('우는 높이 = 좁게 깎기', 'yellow', 520, 486, S12 + 7.69, 1e9, 34),
      ],
    };
  }

  // ════════ G ════════
  const pillOf = (name: string, val: string, v: number, hot = false) => ({name, val, v, op: 1, hot});
  const yLabOp = Math.min(1, Math.max(0, (1.02 - cam.k) / 0.02)); // 당긴 동안 세로 눈금 글자를 숨긴다
  let gState: GState;
  if (t < S5) {
    const f = kf(t, 1000, [
      [S3 + 4.75, 0.8, 250],
      [S3 + 5.65, 1.0, 4000],
      [S3 + 6.75, 0.55, 1000],
    ], true);
    gState = {
      bells: [{f, g: 6, q: 1.4}],
      pill: {...pillOf('주파수', fmtF(f), fV(f), t >= S3 + 4.7 && t < S3 + 7.3), op: 1 - ease(t, S4 - 0.3, 0.25)},
      vline: {f, color: '#ffffff', dash: true, label: '가운데 1k', op: fade(t, S3 + 1.6, S3 + 4.6, 0.25)},
      labOp: 1,
      yLabOp,
    };
  } else if (t < S9) {
    const q = kf(t, 1.4, [[S5 + 3.45, 0.9, 8.6]], true);
    gState = {
      bells: [{f: 1000, g: 6, q}],
      pill: {...pillOf('Q', fmtQ(q), qV(q), t >= S5 + 3.4 && t < S5 + 4.4), op: 1 - ease(t, W_AT - 0.3, 0.25)},
      yLabOp,
      arrow: ease(t, S5 + 1.77, 0.35) * (1 - ease(t, S5 + 3.45, 0.4)), // 종이 좁아지면 화살표가 점처럼 뭉치므로 걷는다
      labOp: 1,
      tags: [{s: '한 높이만 콕', kind: 'yellow', x: 640, y: 520, sc: life(t, S5 + 5.21, W_AT)}],
    };
  } else if (t < S11) {
    const q = kf(t, 1.4, [[S9 + 6.17, 0.6, 8.6]], true);
    const g = kf(t, 0, [[S9 + 7.45, 0.5, 4]]);
    const f = kf(t, 250, [[S9 + 9.25, B2_AT - S9 - 9.25, 1000, 'sine.inOut']], true);
    const ph = t < S9 + 7.3 ? 0 : t < S9 + 9.1 ? 1 : 2;
    const p0 = plotOf(G_GRAPH);
    gState = {
      bells: [{f, g, q}],
      pill: ph === 0 ? pillOf('Q', fmtQ(q), qV(q), t < S9 + 6.9) : ph === 1 ? pillOf('게인', '살짝', gV(g), t < S9 + 8.1) : pillOf('주파수', fmtF(f), fV(f), true),
      vline: {f: 1000, color: RED, op: ease(t, B2_AT - 0.2, 0.2)},
      // Q가 정하는 폭을 띠로: 게인이 0인 동안에도 Q를 크게 하면 폭이 좁아지는 것이 보인다
      band: {f, q, op: ease(t, G2_AT, 0.25)},
      head: '모니터 출력 PEQ',
      labOp: 1,
      yLabOp,
      tags: [{s: '살짝', kind: 'yellow', x: fx(p0, 250) - 20, y: 512, sc: life(t, S9 + 8.01, S9 + 9.2)}],
    };
  } else {
    // V 목소리판(s11 뒤쪽)
    gState = {
      bells: [{f: 1000, g: -3, q: 8.6}],
      pill: null,
      box: V_GRAPH,
      voice: ease(t, S11 + 4.65, 0.8, 'power2.out'),
      labOp: 1,
      yLabOp,
      tags: [
        {s: '목소리(보컬 마이크 소리)', kind: 'white', x: 120, y: 456, sc: life(t, S11 + 4.75, S12), size: 32},
        {s: '나머지는 거의 그대로', kind: 'green', x: 560, y: 560, sc: life(t, S11 + 6.09, S12), size: 36},
      ],
    };
  }

  // ════════ K ════════
  let kState: KState;
  if (t < S10) {
    const g = kf(t, 6, [
      [S4 + 3.85, 0.7, -6],
      [S4 + 5.93, 0.6, 0],
    ]);
    kState = {
      g,
      bell: {f: 1000, g, q: 1.4},
      ring: fade(t, S4 + 0.3, S4 + 2.6, 0.3),
      labOp: 1,
      tags: [
        {s: '+6 dB: 올림', kind: 'yellow', x: 590, y: 905, sc: life(t, S4 + 2.89, S4 + 3.85)},
        {s: '−6 dB: 깎음', kind: 'yellow', x: 590, y: 905, sc: life(t, S4 + 4.3, S4 + 5.93)},
        {s: '0 = 그대로', kind: 'green', x: 590, y: 905, sc: life(t, S4 + 6.65, S5)},
      ],
    };
  } else {
    const g = kf(t, 4, [
      [S10 + 4.2, 0.35, 0, 'power3.out'],
      [S11 + 1.29, 0.7, -3],
    ]);
    kState = {
      g,
      bell: {f: 1000, g, q: 8.6},
      ring: fade(t, K2_AT + 0.2, S10 + 4.8, 0.2),
      mask: t < S10 + 4.2 + 0.36, // 0이 되기 전까지 「살짝」(+4 · +3 같은 수치가 스치지 않게)
      // 찾은 높이 표시: 흰 점선, 게인이 −3으로 돌기 전에 걷는다(−3 dB 홈이 묻히지 않게)
      found: fade(t, S10 + 4.95, S11 + 1.2, 0.3),
      labOp: 1,
      tags: [
        {s: '찾은 높이 1k', kind: 'yellow', x: 590, y: 905, sc: life(t, S10 + 5.0, S11 + 1.25)},
        {s: '−3 dB쯤', kind: 'yellow', x: 590, y: 905, sc: pop(t, S11 + 1.89)},
      ],
    };
  }

  // ════════ W ════════
  const wState: WState = {
    f: 1000,
    g: 6,
    q: kf(t, 8.6, [[S5 + 7.21, 0.6, 1.4]], true),
    topOp: ease(t, W_AT + 0.35, 0.35),
    frames: [ease(t, S5 + 7.5, 0.3), t < S5 + 7.21 ? 1 : 1 - 0.65 * ease(t, S5 + 7.21, 0.3)],
    labOp: 1,
    tags: [
      {s: '한 높이만 콕', kind: 'yellow', x: 440, y: 816, sc: 1},
      {s: '소리 색 전체', kind: 'yellow', x: 440, y: 456, sc: pop(t, S5 + 8.65)},
    ],
  };

  // ════════ O ════════
  const oState: OState = {
    qL: kf(t, 1.4, [[S6 + 0.1, 0.45, 8.6]], true),
    oct: kf(t, 1, [[S6 + 5.93, 0.9, 1 / 6]], true),
    ringR: fade(t, S6 + 5.5, S6 + 7.0, 0.25),
    pill: pop(t, S6 + 6.2),
    line: pop(t, S6 + 6.5),
    labOp: 1,
  };

  // ════════ 3D 카메라 ════════
  const aCam = camLerp(BOOTHC, A13, ease(t, S2 + 2.0, 1.4));
  const bCam = t < S10 ? camLerp(REH, REH11, ease(t, S7 + 2.4, 0.8)) : REH11;
  const cCam = STAGE_TOP;
  const dCam = t < S8 + 4.7 ? camLerp(OVER, BOOTHC, ease(t, S8 + 3.6, 1.0), 0.6) : camLerp(BOOTHC, D_END, ease(t, S8 + 4.7, P2_AT - S8 - 4.9, 'sine.inOut'));

  // ── 3D 덧그림 ──
  const aOverlay = (() => {
    const q = [0, 1, 3, 2].map((i) => project(aCam, MIXER_CORNERS[i]));
    const z = mixZone(aCam);
    return (
      <SVG>
        <polygon points={q.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" strokeLinejoin="round" opacity={ease(t, S2 + 0.5, 0.35)} />
        <Tag x={z.c[0] - tagW('방송실 믹서', 34) / 2} y={z.c[1] - 150} s="방송실 믹서" kind="white" size={34} sc={life(t, S2 + 1.21, S2 + 3.9)} />
      </SVG>
    );
  })();
  const loop = loopPts(bCam);
  const bOverlay = (() => {
    const lapU = (t - S7 - 3.37) / 1.25;
    const red = t >= S7 + 4.35;
    const bead = lapU > 0 && lapU < 1 ? loop[Math.min(loop.length - 1, Math.floor(lapU * (loop.length - 1)))] : null;
    const w = project(bCam, WEDGE);
    const inS10 = t >= S10;
    return (
      <SVG>
        {!inS10 ? (
          <>
            <polyline points={polyStr(loop)} fill="none" stroke={red ? RED : YEL} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={ease(t, S7 + 3.1, 0.3)} />
            {bead ? (
              <g filter="url(#sh-lift)">
                <circle cx={bead[0]} cy={bead[1]} r={19} fill={YEL} stroke={INK} strokeWidth={4} />
              </g>
            ) : null}
            <Rings cam={bCam} n={2} t={t} op={ease(t, S7 + 4.45, 0.3)} />
            {/* 「좁은 종」은 글자 딱지 대신 작은 종 그래프로(글자만 두면 사람 이름표처럼 읽혔다) */}
            <g opacity={fade(t, S7 + 0.1, S7 + 2.9, 0.25)}>
              <Graph box={{x: 720, y: 420, w: 230, h: 150}} bells={[{f: 1000, g: 6, q: 8.6, w: 6}]} small range={8} labOp={0} />
            </g>
            <Tag x={w[0] - 60 - tagW('모니터 스피커', 32)} y={w[1] - 40} s="모니터 스피커" kind="white" size={32} sc={life(t, S7 + 2.9, S7 + 4.4)} />
            <Tag x={96} y={432} s="하울링" kind="red" size={40} sc={pop(t, S7 + 1.69)} />
          </>
        ) : (
          <>
            <Rings cam={bCam} n={3} t={t} op={ease(t, B2_AT, 0.25)} big={ease(t, S10 + 2.41, 0.4, 'power2.out')} />
            <Tag x={w[0] - 90 - tagW('여기서 확 커짐', 36)} y={w[1] - 40} s="여기서 확 커짐" kind="red" size={36} sc={pop(t, S10 + 2.09)} />
          </>
        )}
      </SVG>
    );
  })();
  const hTags: TagSpec[] = [
    {s: '삐-', kind: 'red', x: wedgeScr[0] - 90 - tagW('삐-', 44), y: wedgeScr[1] - 46, sc: pop(t, S7 + 5.69), size: 44},
    {s: '또 같은 높이', kind: 'yellow', x: 553 - tagW('또 같은 높이', 34) / 2, y: 1062, sc: pop(t, S7 + 7.6), size: 34},
  ];
  const hState = {
    cam: REH11,
    rings: 2,
    ringT: t * 1.1,
    dot: pop(t, S7 + 6.69),
    dotOn: t >= S7 + 7.0 && t < S7 + 7.45 ? 0.15 : 1,
    bar: ease(t, S7 + 6.3, 0.4),
    tags: hTags,
  };
  const cOverlay = (() => {
    const w = project(cCam, WEDGE);
    return (
      <SVG>
        <circle cx={w[0] + 70} cy={w[1] - 10} r={20} fill={RED} stroke="#fff" strokeWidth={4} />
        <Tag x={96} y={432} s="① 마이크 · 스피커 자리" kind="white" size={34} sc={pop(t, S8 + 0.6)} />
        <Check x={560} y={463} sc={pop(t, S8 + 1.1)} />
        <Tag x={96} y={512} s="② 안 쓰는 마이크 MUTE" kind="white" size={34} sc={pop(t, S8 + 1.93)} />
        <Check x={560} y={543} sc={pop(t, S8 + 2.45)} />
        {/* 나레이션 「울면」을 풀어 준다 */}
        <Tag x={w[0] + 110 - tagW('울다 = 삐- 소리가 커진다', 32)} y={w[1] - 110} s="울다 = 삐- 소리가 커진다" kind="red" size={32} sc={pop(t, S8 + 2.9)} />
      </SVG>
    );
  })();
  const dOverlay = (() => {
    const w = project(dCam, WEDGE);
    const a = project(dCam, [MIXER[0] + 0.3, MIXER[1] + 0.05, MIXER[2] - 0.1]);
    const dash = ease(t, S8 + 4.81, 0.5);
    const d = `M${a[0]} ${a[1]} C${a[0] + 40} ${(a[1] + w[1]) / 2}, ${w[0] + 60} ${w[1] + 80}, ${w[0]} ${w[1] + 10}`;
    return (
      <SVG>
        {dash > 0 ? <path d={d} fill="none" stroke={YEL} strokeWidth={12} strokeDasharray="22 14" strokeLinecap="round" opacity={dash} /> : null}
        <Tag x={96} y={432} s="그 스피커로 나가는 출력" kind="yellow" size={36} sc={pop(t, S8 + 5.29)} />
        {/* 빈 장의자 위에: 회중이 없는 리허설 때 */}
        <Tag x={540 - tagW('회중 없는 리허설', 38) / 2} y={610} s="회중 없는 리허설" kind="yellow" size={38} sc={pop(t, S9 + 0.97)} />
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
      case 'P':
        return draw2d(<PicP s={pState} />);
      case 'G':
      case 'V':
        return draw2d(<PicG s={gState} />);
      case 'K':
        return draw2d(<PicK s={kState} />);
      case 'W':
        return draw2d(<PicW s={wState} />);
      case 'O':
        return draw2d(<PicO s={oState} />);
      case 'H':
        return draw2d(<PicH s={hState} mic={MIC} micHead={MIC_HEAD} wedge={WEDGE} />);
      case 'A':
        return (
          <>
            <Three cam={aCam} crowd />
            {aOverlay}
          </>
        );
      case 'B':
        return (
          <>
            <Three cam={bCam} crowd={false} />
            {bOverlay}
          </>
        );
      case 'C':
        return (
          <>
            <Three cam={cCam} crowd={false} />
            {cOverlay}
          </>
        );
      case 'D':
        return (
          <>
            <Three cam={dCam} crowd={false} />
            {dOverlay}
          </>
        );
    }
  };
  // ── 넘어가기: 지금 보이는 그림(들)과 그 층의 transform · 투명도 ──
  let idx = 0;
  for (let i = 0; i < SEG.length; i++) if (t >= SEG[i][0]) idx = i;
  const [a0, cur, kind, dur, pa, pb, kk] = SEG[idx];
  const prev = idx > 0 ? SEG[idx - 1][1] : null;
  const u = dur > 0 ? Math.min(1, (t - a0) / dur) : 1;
  // 층 이름은 그 그림이 나온 차례 번호로 둔다(넘어가는 동안과 뒤에 같은 이름이라 3D 캔버스가 다시 생기지 않는다)
  const layers: {p: Pic; key: string; style: React.CSSProperties}[] = [];
  const L = (p: Pic, old: boolean, style: React.CSSProperties) => layers.push({p, key: `${p}${old ? idx - 1 : idx}`, style});
  let band: number | null = null;
  if (u < 1 && prev) {
    const e = tween(u, 0, 1, 0, 1, 'power2.inOut');
    if (kind === 'grow' && pa && pb && kk) {
      // 새 그림이 앞 그림의 한 자리(pa)에서 kk배로 커져 나온다(새 그림의 pb가 pa에 겹친다)
      // 두 그림이 같이 보이는 것은 0.15초쯤(곡선 · 글자가 두 겹으로 남지 않게)
      L(prev, true, {opacity: 1 - tween(u, 0, 0.3, 0, 1)});
      L(cur, false, {transform: lay(pb, pa, kk, 1 - e), opacity: tween(u, 0.05, 0.3, 0, 1)});
    } else if (kind === 'shrink' && pa && pb && kk) {
      // 앞 그림의 pb가 새 그림의 pa 자리로 kk배 줄어 들어간다. 새 그림은 그 아래에서 나타난다
      L(cur, false, {opacity: tween(u, 0.5, 0.3, 0, 1)});
      L(prev, true, {transform: lay(pb, pa, kk, e), opacity: 1 - tween(u, 0.45, 0.3, 0, 1)});
    } else if (kind === 'wipe') {
      band = -1300 + 2600 * e;
      L(e < 0.46 ? prev : cur, e < 0.46, {});
    } else {
      L(prev, true, {opacity: 1 - e});
      L(cur, false, {opacity: e});
    }
  } else L(cur, false, {});

  // ── 끝 화면 ──
  const panelOut = tween(t, S13 + 0.25, 0.5, 0, 1, 'power2.in');
  const pillOp = fade(t, S13 + 0.8, S13 + 3.0, 0.3);
  const endIn = tween(t, S13 + 3.0, 0.4, 0, 1, 'power2.out');

  // ── 자막(기획서 장면표 자막, 나레이션 낱말 시각에 맞춤) ──
  const caps: [number, React.ReactNode][] = [
    [S1, cap(<>PEQ의 <M>Q 손잡이</M>는</>, '무엇을 정할까요?')],
    [S2, cap(<><M>PEQ</M>는</>, '방송실 믹서에서')],
    [S2 + 2.55, cap('손잡이 셋으로', <><M>종 모양</M> 하나를</>)],
    [S2 + 5.55, cap(<>원하는 <M>높이만</M></>, '다듬는 EQ')],
    [S3, cap(<>① <M>주파수</M>: 종의 가운데를</>, '어느 높이에 둘지')],
    [S3 + 4.65, cap('돌리면 종이', <><M>옆으로</M> 옮겨 가요</>)],
    [S4, cap(<>② <M>게인</M>: 몇 dB</>, '올릴지, 깎을지')],
    [S4 + 5.4, cap(<>게인이 <M>0</M>이면</>, '소리는 그대로')],
    [S5, cap(<>③ <M>Q</M>: 종의 <M>폭</M>을</>, '정해요')],
    [S5 + 2.95, cap(<>Q 숫자가 크면 종이 <M>좁아</M></>, '한 높이만 콕 집어요')],
    [S5 + 7.15, cap(<>Q 숫자가 작으면 종이 <M>넓어</M></>, '소리의 색 전체가 바뀌어요')],
    ...(S6o !== null
      ? ([
          [S6, cap(<>폭을 Q 대신 <M>옥타브</M>로</>, '적는 기기도 있어요')],
          [S6 + 3.7, cap(<>옥타브 숫자는 <M>작을수록</M></>, '종이 좁아요')],
        ] as [number, React.ReactNode][])
      : []),
    [S7, cap(<><M>하울링</M>을 잡을 때</>, '좁은 종을 써요')],
    [S7 + 2.9, cap('스피커 소리가 마이크로', <>다시 들어가 도는 <M>삐-</M> 소리</>)],
    [S7 + 6.6, cap(<>흔히 <M>같은 높이</M>에서</>, '나요')],
    [S8, cap('마이크 · 스피커 자리를 고치고', <>안 쓰는 마이크를 꺼도 <M>삐-</M> 울면</>)],
    [S8 + 4.5, cap('그 스피커로 나가는', <><M>출력의 PEQ</M>를 써요</>)],
    [S9, cap('우는 높이 찾기는', <><M>회중 없는 리허설</M> 때 해요</>)],
    [S9 + 3.0, cap('그 스피커 소리는', <><M>예배 때보다</M> 키우지 않아요</>)],
    [S9 + 6.1, cap(<>Q를 <M>크게</M> 하고</>, <>게인을 <M>살짝</M> 올려요</>)],
    [S9 + 9.2, cap('주파수 손잡이를', <><M>천천히</M> 돌려요</>)],
    [S10, cap('우는 높이에 닿으면', <>소리가 <M>확</M> 커져요</>)],
    [S10 + 3.15, cap('그때 바로', <>게인을 <M>0</M>으로</>)],
    [S11, cap('그 높이에서 게인을', <><M>3 dB쯤</M> 깎아요</>)],
    [S11 + 3.55, cap('종이 좁아서 목소리의', <>나머지 높이는 <M>거의 그대로</M></>)],
    [S12, cap(<>① 주파수 <M>어디를</M></>, <>② 게인 <M>얼마나</M></>)],
    [S12 + 4.4, cap('③ Q', <><M>얼마나 넓게</M></>)],
    [S12 + 6.9, cap('우는 높이는', <><M>좁게</M> 깎아요</>)],
    [S13, cap('PEQ에서 더 궁금한 것은', <><M>댓글</M>로 남겨 주세요</>)],
  ];
  const [capAt, capNode] = pick(t, caps);

  return (
    <div className="ep aa e26" ref={scope}>
      <Defs icons={ICONS} />

      <div id="title" style={{opacity: 1 - endIn}}>
        <div className="lab">
          <span id="tdot" />
          기초 음향 · PEQ 손잡이 셋
        </div>
        <div className="q">
          PEQ의&nbsp;<span className="u">Q</span>, 무엇을 정할까요?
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
              {band !== null ? (
                <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
                  <rect x={band} y={380} width={1300} height={920} fill={INK} />
                  <rect x={band + 1300 - 26} y={380} width={26} height={920} fill={YEL} />
                </svg>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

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
      {SFX.map(([nm, id, at0, vol], i) => {
        const s = scenes.find((x) => x.id === id);
        return s ? <Audio key={i} src={staticFile(`shared/audio/sfx/${nm}.mp3`)} from={s.from + Math.round(at0 * fps)} volume={vol} /> : null;
      })}
    </div>
  );
};
