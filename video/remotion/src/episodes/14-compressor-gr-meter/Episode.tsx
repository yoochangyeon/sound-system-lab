import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {
  type ABState,
  type CState,
  type DState,
  type EState,
  type PressHandS,
  type SState,
  type Tag,
  BIG,
  CK,
  CMID,
  E_ROWS,
  Hand,
  MAKEUP,
  PicAB,
  PicC,
  PicD,
  PicE,
  PicS,
  SONG,
  T0,
  T1,
  T_OVER,
  T_TOP,
  ay,
  cGeom,
  comp,
  dTop,
  faderCap,
  gr,
  lerp,
  mkPos,
  ratioPos,
  syl,
  thrPos,
} from './Pics';
import './episode.css';

// 14 방송실 봉사자를 위한 컴프레서 가이드(제목 고침 2026-12-14, 앞 제목 「컴프레서가 뭔가요?」). 화면 제목은 60px 한 줄이 x 967까지 나가 버튼 기둥에 걸려 「봉사자를 위한 컴프레서 가이드」로 줄였다. 기획서·스토리보드: video/episodes/14-compressor-gr-meter/ (고침 4, 2026-12-14 승인)
// 그림 다섯: S 콘솔의 컴프 화면 → B 보컬 채널 한 줄(↔ A 노래 크기와 페이더, 한 그림을 접고 편다) → C 컴프레서 안 → D 봉우리 확대 → E 컴프 조작부.
// 그림이 바뀌는 것은 창 하나(작은 칸이 판만큼 커지거나 판이 작은 칸으로 줄어든다, 16편 방법)와 B ↔ A 접기뿐이다.
// 모든 값은 시각 t의 식이다(12편 방법). 파형·GR 미터·손잡이는 같은 값(문턱 thr, 누름 press, 메이크업)에서 나온다.
// 장면 안 시각은 나레이션의 쉼(silencedetect −32 dB, 0.06초)에 맞췄다. 녹음 시작은 장면 시작 + 0.25초다.

const A = 'episodes/14-compressor-gr-meter/assets/';
export const SCRIPT: SceneSpec[] = [
  ...Array.from({length: 10}, (_, i) => ({id: `s${i + 1}`, voice: A + `voice/s${i + 1}.mp3`})),
  {id: 's11', voice: A + 'voice/s11.mp3', length: 3.8},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]. 기획서 「소리」의 아홉
const SFX: [string, number, number][] = [
  ['pop', 0, 0.0],
  ['click', 1, 6.75],
  ['whoosh', 2, 1.8],
  ['whoosh', 4, 0.0],
  ['click', 6, 3.8],
  ['ding', 7, 5.25],
  ['click', 8, 2.9],
  ['whoosh', 9, 0.0],
  ['ding', 9, 5.6],
];

type Step = [at: number, dur: number, to: number, ease?: string];
const kf = (t: number, v0: number, steps: Step[]) => steps.reduce((v, [at, dur, to, ease = 'power2.inOut']) => (t < at ? v : tween(t, at, dur, v, to, ease)), v0);
const pop = (t: number, at: number) => (t < at ? 0 : tween(t, at, 0.4, 0.5, 1, 'back.out(2.5)'));
const win = (t: number, ws: [number, number][], up = 0.3) => Math.max(0, ...ws.map(([a, b]) => Math.min(tween(t, a, up, 0, 1, 'power2.out'), tween(t, b, 0.25, 1, 0, 'power2.in'))));
const inAny = (t: number, ws: [number, number][]) => ws.some(([a, b]) => t >= a && t < b);
const popWin = (t: number, a: number, b: number) => (t < a ? 0 : Math.min(pop(t, a), tween(t, b, 0.2, 1, 0)));
function pick<T>(t: number, list: [number, T][]): [number, T | null] {
  let cur: [number, T | null] = [0, null];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}
/** 꺾은선 보간: pts = [[시각, 값], ...] */
const path = (t: number, pts: [number, number][]) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
  return pts[pts.length - 1][1];
};
/** 재생 위치 p(대목 단위)의 봉우리 높이(dB, 누르기 전) */
const levelAt = (p: number) => {
  const i = Math.max(0, Math.min(SONG.length - 1, Math.floor(p)));
  return SONG[i] * syl(Math.max(0, Math.min(1, p - i)));
};
const CHORUS_I = [5, 6, 7, 8, 9, 10];
const zeros = () => SONG.map(() => 0);
const ones = (from = 5) => SONG.map((_, i) => (i >= from ? 1 : 0));

const cap = (a: React.ReactNode, b: React.ReactNode) => (
  <>
    <span>{a}</span>
    <span>{b}</span>
  </>
);
const Y: React.FC<{children: React.ReactNode}> = ({children}) => <mark>{children}</mark>;

// 판과 창이 시작하는 칸
type Box = [number, number, number, number];
const PANEL: Box = [30, 390, 1020, 900];
const CELL: Box = [724, 740, 202, 110]; // B의 컴프 칸
const PEAK: Box = [615.7, 502, 136, 120]; // C의 가장 큰 봉우리 위 끝(D와 같은 비율, 7.5배)
const TAGB: Box = [800, 630, 160, 58]; // A의 「컴프 켜짐」 딱지
type PicId = 'S' | 'AB' | 'C' | 'D' | 'E';

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ready = scenes.length === SCRIPT.length;
  // 타임라인은 비워 둔다: 모든 움직임을 t의 식으로 계산한다(12편과 같다)
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e14" ref={scope} />;
  const [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11] = scenes.map((s) => s.from / fps);

  // ── 창: 바깥 그림(outer)과 창 안 그림(inner), 창이 판만큼 커진 정도 u ──
  type Win = {outer?: PicId; inner?: PicId | null; box?: Box; u?: number};
  const wv: Win =
    t < S2
      ? {inner: 'S', u: 1 - tween(t, S1 + 3.9, 0.6, 0, 1, 'power2.inOut')}
      : t < S3 + 1.8
        ? {}
        : t < S5
          ? {inner: 'C', u: tween(t, S3 + 1.8, 0.6, 0, 1, 'power2.inOut')}
          : t < S6
            ? {outer: 'C', inner: 'D', box: PEAK, u: kf(t, 0, [[S5, 0.6, 1], [S5 + 7.85, 0.6, 0]])}
            : t < S7
              ? {outer: 'C'}
              : t < S7 + 2.6
                ? {inner: 'C', u: 1 - tween(t, S7, 0.6, 0, 1, 'power2.inOut')}
                : t < S10
                  ? {inner: 'E', u: tween(t, S7 + 2.6, 0.6, 0, 1, 'power2.inOut')}
                  : {inner: 'E', box: TAGB, u: 1 - tween(t, S10, 0.6, 0, 1, 'power2.inOut')};
  const outer: PicId = wv.outer ?? 'AB';
  const inner: PicId | null = wv.inner ?? null;
  const box: Box = wv.box ?? CELL;
  const u = wv.u ?? 0;
  const W = box.map((v, i) => lerp(v, PANEL[i], u));
  const KA = Math.sqrt((PANEL[2] / box[2]) * (PANEL[3] / box[3]));
  const k = KA ** u;
  const BC = [box[0] + box[2] / 2, box[1] + box[3] / 2];
  const PC = [PANEL[0] + PANEL[2] / 2, PANEL[1] + PANEL[3] / 2];
  const c = [lerp(BC[0], PC[0], u), lerp(BC[1], PC[1], u)];
  const aT = `translate(${c[0]}px, ${c[1]}px) scale(${k}) translate(${-BC[0]}px, ${-BC[1]}px)`;
  const bT = `translate(${c[0] - W[0]}px, ${c[1] - W[1]}px) scale(${k / KA}) translate(${-PC[0]}px, ${-PC[1]}px)`;
  const aOp = 1 - tween(u, 0.1, 0.5, 0, 1);
  const coverOp = tween(u, 0, 0.3, 0, 1);
  const bOp = tween(u, 0.1, 0.3, 0, 1);

  // ── S: 콘솔의 컴프 화면. 0.3~1.8초에 곡선 위 점이 꺾이는 곳(0.6)을 넘었다 돌아오고 GR 미터가 같이 움직인다 ──
  const dot = t < S1 + 0.3 ? 0.4 : t < S1 + 1.8 ? 0.4 + 0.45 * Math.sin((Math.PI * (t - S1 - 0.3)) / 1.5) : 0.4;
  const sGr = Math.max(0, dot - 0.6) * (3 / 4) * (10 / 0.25) * 0.4; // 점이 0.85일 때 약 3 dB
  const sS: SState = {
    dot,
    gr: sGr,
    tab: t < S1 + 2.95 ? 0 : tween(t, S1 + 2.95, 0.5, 0, 1),
    tags: [{text: '컴프 = 컴프레서', x: 130, y: 572, w: 300, kind: 'yel', s: pop(t, S1 + 3.1)}],
  };

  // ── A ↔ B ──
  const fold = t < S2 ? 0 : t < S3 ? tween(t, S2, 0.6, 0, 1) : t < S10 ? 1 - tween(t, S3, 0.6, 0, 1) : 1;
  const fader = t < S10 ? kf(t, 0, [[S2 + 7.0, 0.6, 3], [S2 + 10.0, 0.7, -3]]) : -3;
  let abPress = zeros();
  if (t < S2) abPress = SONG.map((_, i) => (i >= 5 ? tween(t, S1 + 6.6 + 0.08 * (i - 5), 0.5, 0, 1) : 0));
  else if (t < S2 + 0.5) abPress = SONG.map((_, i) => (i >= 5 ? 1 - tween(t, S2, 0.4, 0, 1) : 0));
  else if (t >= S10) abPress = SONG.map(() => 1);
  const abPlay = t >= S2 && t < S3 ? path(t, [[S2 + 2.4, 0], [S2 + 5.8, 11]]) : t >= S10 ? path(t, [[S10 + 2.0, 0], [S10 + 5.0, 11]]) : null;
  const abPlayOp = t < S3 ? win(t, [[S2 + 2.3, S2 + 6.0]], 0.2) : win(t, [[S10 + 1.9, S10 + 5.2]], 0.2);
  const s10 = t >= S10;
  const abThr = s10 ? T1 : T0;
  const abMk = s10 ? MAKEUP : 0;
  const peakNow = abPlay != null && abPlayOp > 0 ? lerp(SONG[Math.min(10, Math.floor(abPlay))], comp(SONG[Math.min(10, Math.floor(abPlay))], abThr), abPress[Math.min(10, Math.floor(abPlay))]) + abMk : 12;
  const capXY = faderCap(fold, fader);
  const abHand = t >= S2 + 6.4 && t < S3 ? {x: capXY[0], y: capXY[1], on: win(t, [[S2 + 6.5, S2 + 11.4]]), down: inAny(t, [[S2 + 6.75, S2 + 10.8]])} : null;
  const abS: ABState = {
    fold,
    fader,
    aOp: t < S2 ? lerp(0.35, 1, tween(t, S1 + 6.4, 0.4, 0, 1)) : t < S3 ? 1 : t < S10 ? lerp(1, 0.35, tween(t, S3, 0.6, 0, 1)) : 1,
    band: t >= S2 && t < S3 + 0.5 ? Math.min(tween(t, S2 + 0.5, 0.3, 0, 1), 1 - tween(t, S3, 0.4, 0, 1)) : s10 ? 1 : 0,
    colorsOn: (t >= S2 + 0.5 && t < S3) || s10,
    thr: abThr,
    press: abPress,
    makeup: abMk,
    ghost: !s10,
    outline: s10 ? tween(t, S10 + 1.4, 0.4, 0, 1) : 0,
    play: abPlay,
    playOp: abPlayOp,
    note: 0.6 + (peakNow / 25) * 1.4,
    arrow:
      t >= S2 && t < S3
        ? {y0: ay(25), y1: ay(12), op: win(t, [[S2 + 5.4, S2 + 6.6]], 0.25)}
        : s10
          ? {y0: ay(comp(25, T1) + MAKEUP - 3), y1: ay(12 + MAKEUP - 3), op: tween(t, S10 + 4.5, 0.3, 0, 1)}
          : null,
    hl: {
      gain: t >= S7 && t < S7 + 2.6 ? tween(t, S7 + 0.9, 0.3, 0, 1) : 0,
      eq: t < S2 ? win(t, [[S1 + 4.55, S1 + 6.35]]) : 0,
      comp: t < S2 ? win(t, [[S1 + 6.4, S2]], 0.15) * (0.75 + 0.25 * Math.cos(Math.PI * 4 * Math.max(0, Math.min(0.5, t - S1 - 6.4)))) : t >= S3 && t < S3 + 2.4 ? tween(t, S3 + 0.6, 0.3, 0, 1) : 0,
    },
    ring: t >= S3 && t < S3 + 2.4 ? tween(t, S3 + 0.6, 0.3, 0, 1) : t >= S7 + 1.9 && t < S7 + 3.2 ? tween(t, S7 + 1.9, 0.3, 0, 1) : 0,
    compTag: s10 ? pop(t, S10 + 0.5) : 0,
    handDown: !!abHand?.down,
    tags: [
      {text: 'EQ처럼 채널마다', x: 380, y: 640, w: 314, kind: 'yel', s: popWin(t, S1 + 4.6, S1 + 6.35)},
      {text: '큰 소리만 눌러요', x: 236, y: 1040, w: 270, kind: 'yel', s: t < S2 ? pop(t, S1 + 6.9) : 0},
      {text: '작았다 컸다', x: 300, y: 470, kind: 'red', s: t < S3 ? popWin(t, S2 + 5.5, S2 + 6.7) : 0},
      {text: '귀를 때려요', x: 520, y: 400, kind: 'red', s: t < S3 ? popWin(t, S2 + 8.2, S2 + 9.95) : 0},
      {text: '묻혀요', x: 300, y: 1100, w: 140, s: t < S3 ? pop(t, S2 + 11.0) * (1 - tween(t, S3, 0.2, 0, 1)) : 0},
      {text: '✓ 먼저', x: 600, y: 500, w: 130, kind: 'green', fs: 28, s: t >= S7 && t < S7 + 2.6 ? pop(t, S7 + 1.0) : 0},
      {text: '차이가 줄었어요', x: 300, y: 1140, w: 300, kind: 'green', s: s10 ? pop(t, S10 + 4.7) : 0},
    ],
  };
  // 문제 장면은 라벨 점이 빨강: s2 전체, s8의 8 dB 넘는 동안
  const red = (t >= S2 && t < S3) || (t >= S8 + 7.7 && t < S8 + 10.1);
  const check = t >= S10 + 5.6 && t < S11 ? pop(t, S10 + 5.6) : 0;

  // ── C: 컴프레서 안 ──
  const narrow = t >= S6 && t < S7 ? tween(t, S6, 0.6, 0, 1) : t >= S7 ? 1 : 0;
  const g = cGeom(narrow);
  let cPress = zeros();
  let cPlay: number | null = null;
  let cPlayOp = 0;
  let cHand: PressHandS | null = null;
  let cYellow = zeros();
  let thrDraw = 0;
  let door = 0;
  let cGr = 0;
  let grOn = 0;
  const chunks: CState['chunks'] = [];
  if (t < S4) {
    // s3: 손이 재생 선을 따라가며 문턱 위(후렴)만 누른다. 문턱 선은 아직 그리지 않는다
    cPlay = path(t, [[S3 + 2.6, 0], [S3 + 4.05, 5], [S3 + 5.9, 11]]);
    cPlayOp = win(t, [[S3 + 2.5, S3 + 6.1]], 0.2);
    cPress = SONG.map((_, i) => (i >= 5 ? Math.max(0, Math.min(1, (cPlay! - i) / 0.4)) : 0));
    const p = Math.min(10.99, cPlay);
    const i = Math.floor(p);
    const d0 = levelAt(p);
    const d = lerp(d0, comp(d0, T0), cPress[i]);
    cHand = {x: g.x0 + p * g.sw + 40, y: CMID - Math.max(d, T0) * CK - 3, on: tween(t, S3 + 2.4, 0.4, 0, 1), down: d0 > T0};
  } else if (t < S5) {
    // s4: 봉우리가 원래대로 → 문턱 한 쌍과 문 → 넘은 부분이 노랗게 → 손이 노란 부분만 누른다
    const pr = tween(t, S4 + 4.6, 0.7, 0, 1, 'power2.inOut');
    cPress = ones().map((v) => v * (t < S4 + 0.5 ? 1 - tween(t, S4, 0.45, 0, 1) : pr));
    thrDraw = tween(t, S4 + 0.5, 0.8, 0, 1, 'power2.out');
    door = tween(t, S4 + 1.0, 0.4, 0, 1);
    cYellow = ones().map((v) => v * tween(t, S4 + 3.3, 0.4, 0, 1));
    const top = lerp(25, comp(25, T0), pr);
    cHand = {x: lerp(g.x0 + 10.99 * g.sw + 40, g.x0 + 8.5 * g.sw + 40, tween(t, S4, 0.6, 0, 1)), y: CMID - top * CK - 3 - (1 - tween(t, S4 + 4.0, 0.6, 0, 1)) * 60, on: 1, down: t >= S4 + 4.6};
  } else if (t < S6) {
    cPress = ones();
    thrDraw = 1;
    door = 1;
    cYellow = ones();
  } else {
    // s6: 좁혀 모이고 GR 미터. 재생 선이 첫 절(0) → 후렴에서 눌린 만큼 미터가 내려오고 가장 큰 봉우리(3 dB)에서 선다
    cPress = ones();
    thrDraw = 1;
    door = 1;
    cYellow = ones().map((v) => v * (1 - tween(t, S6, 0.4, 0, 1)) + 0.0);
    grOn = tween(t, S6 + 0.3, 0.6, 0, 1, 'power2.out');
    cPlay = path(t, [[S6 + 2.4, 0], [S6 + 3.9, 5], [S6 + 5.3, 8.5]]);
    cPlayOp = win(t, [[S6 + 2.3, S7 + 0.3]], 0.2);
    cGr = t >= S6 + 2.4 ? gr(levelAt(cPlay), T0) : 0;
    for (const i of [5, 6, 7, 8]) {
      const at = S6 + 3.9 + (i + 0.5 - 5) * (1.4 / 3.5);
      if (t < at || t > at + 0.55) continue;
      const q = tween(t, at, 0.45, 0, 1, 'power2.in');
      const x0 = g.x0 + (i + 0.5) * g.sw;
      const h = gr(SONG[i], T0) * CK;
      chunks.push({x: lerp(x0, 878, q), y: lerp(CMID - SONG[i] * CK, 470, q), h: h * (1 - 0.3 * q), op: 1 - tween(t, at + 0.4, 0.15, 0, 1)});
    }
  }
  const cS: CState = {
    narrow,
    press: cPress,
    yellow: cYellow,
    thrDraw,
    door,
    play: cPlay,
    playOp: cPlayOp,
    hand: cHand,
    gr: cGr,
    grOn,
    chunks,
    tags: [
      {text: '페이더를 대신 잡는 손', x: 180, y: 470, w: 380, kind: 'green', s: t < S4 ? pop(t, S3 + 3.0) : 0},
      {text: '스레시홀드 = 문턱', x: 220, y: 578 - 120, w: 330, kind: 'red', s: t >= S4 && t < S5 ? pop(t, S4 + 1.5) : 0},
      {text: '넘은 만큼', x: 780, y: 455, kind: 'yel', s: t >= S4 && t < S5 ? popWin(t, S4 + 3.8, S4 + 5.6) : 0},
      {text: '그 아래는 그대로', x: 130, y: 760, w: 320, kind: 'green', s: t >= S4 && t < S5 ? pop(t, S4 + 5.8) : 0},
      {text: 'GR = Gain Reduction · 줄인 양', x: 100, y: 1140, w: 520, s: t >= S6 ? pop(t, S6 + 1.0) : 0},
      {text: '0: 안 눌러요', x: 300, y: 760, w: 240, kind: 'green', s: t >= S6 ? popWin(t, S6 + 2.8, S6 + 3.9) : 0},
      {text: '눌린 3 dB', x: 600, y: 470, w: 200, kind: 'yel', s: t >= S6 ? pop(t, S6 + 5.3) : 0},
    ],
  };

  // ── D: 봉우리 확대. 4 dB 넘친 끝을 손이 1 dB로 누른다 ──
  const dPr = tween(t, S5 + 6.5, 0.7, 0, 1, 'power2.inOut');
  const dOver = lerp(4, 1, dPr);
  const dS: DState = {
    over: dOver,
    ghost: dPr,
    blocks: [0, 1, 2, 3].map((j) => tween(t, S5 + 0.7 + 0.15 * j, 0.3, 0, 1)),
    ring: win(t, [[S5 + 5.1, S5 + 6.4]], 0.2),
    plate: pop(t, S5 + 3.9),
    hand: t >= S5 + 5.6 ? {x: 520, y: dTop(dOver) - 2 - (1 - tween(t, S5 + 5.7, 0.6, 0, 1, 'power2.out')) * 80, on: tween(t, S5 + 5.6, 0.4, 0, 1), down: t >= S5 + 6.5} : null,
    tags: [
      {text: '레이시오 = 누르는 세기', x: 60, y: 1180, w: 400, kind: 'green', s: pop(t, S5 + 1.6)},
      {text: '넘친 4 dB', x: 640, y: 600, kind: 'yel', s: popWin(t, S5 + 5.2, S5 + 6.5)},
      {text: '1 dB만 넘쳐요', x: 640, y: 820, w: 300, kind: 'green', s: pop(t, S5 + 7.2)},
    ],
  };

  // ── E: 컴프 조작부 ──
  const on = t < S7 + 3.8 ? 0 : tween(t, S7 + 3.8, 0.25, 0, 1, 'power2.out');
  const ratio = t < S8 ? 2 ** kf(t, 0, [[S7 + 5.3, 1.3, 2]]) : 4;
  const thr = t < S8 ? T_TOP : t < S9 ? kf(t, T_TOP, [[S8 + 3.3, 1.0, T0, 'power1.inOut'], [S8 + 4.4, 0.7, T1], [S8 + 7.6, 0.8, T_OVER], [S8 + 9.9, 0.6, T1]]) : T1;
  const makeup = t < S9 ? 0 : kf(t, 0, [[S9 + 3.0, 1.2, MAKEUP, 'power1.inOut']]);
  const ePlay = t >= S8 ? path(t, [[S8 + 0.6, 0], [S8 + 1.6, BIG + 0.5]]) : null;
  const eGr = ePlay != null && on > 0.5 ? gr(levelAt(ePlay), thr, ratio) : 0;
  let eHand: EState['hand'] = null;
  if (t >= S7 + 4.6 && t < S8) eHand = {x: ratioPos(ratio), y: E_ROWS[0] + 33, on: win(t, [[S7 + 4.7, S7 + 7.0]]), down: inAny(t, [[S7 + 5.2, S7 + 6.7]])};
  if (t >= S8 + 2.1 && t < S9) eHand = {x: thrPos(thr), y: E_ROWS[1] + 33, on: win(t, [[S8 + 2.2, S8 + 10.8]]), down: inAny(t, [[S8 + 3.1, S8 + 10.6]])};
  if (t >= S9 + 2.3 && t < S10) eHand = {x: mkPos(makeup), y: E_ROWS[2] + 33, on: win(t, [[S9 + 2.4, S9 + 4.6]]), down: inAny(t, [[S9 + 2.9, S9 + 4.3]])};
  const nOn = (n: number) => (n === 1 ? (t >= S7 ? pop(t, S7 + 4.4) : 0) : n === 2 ? (t >= S8 ? pop(t, S8 + 0.3) : 0) : t >= S9 ? pop(t, S9 + 0.3) : 0);
  const allOn = t >= S9 + 5.0;
  const eS: EState = {
    on,
    ratio,
    thr,
    makeup,
    play: ePlay,
    playOp: ePlay != null ? Math.min(tween(t, S8 + 0.5, 0.2, 0, 1), 1 - tween(t, S9, 0.3, 0, 1)) : 0,
    gr: eGr,
    grRed: eGr > 8,
    nums: [1, 2, 3].map((n) => ({n, s: nOn(n), dim: allOn ? 0 : n === 1 && t >= S8 ? 1 : n === 2 && t >= S9 ? 1 : 0})),
    peak: t >= S9 ? tween(t, S9 + 0.8, 0.4, 0, 1) : 0,
    thrDim: tween(makeup, 0.5, 2, 0, 1),
    hand: eHand,
    tags: [
      {text: '아직 안 눌러요', x: 300, y: 398, w: 280, s: t < S8 ? pop(t, S7 + 6.8) : 0},
      {text: '4~5 dB 출발점', x: 300, y: 398, w: 280, kind: 'green', s: t >= S8 && t < S9 ? popWin(t, S8 + 5.4, S8 + 7.6) : 0},
      {text: '눌린 티', x: 300, y: 398, w: 170, kind: 'red', s: t >= S8 && t < S9 ? popWin(t, S8 + 8.5, S8 + 9.9) : 0},
      {text: '껐을 때 가장 큰 소리', x: 300, y: 670 - 25 * 8 - 66, w: 330, s: t >= S9 ? pop(t, S9 + 1.0) : 0},
      {text: '누른 만큼 작아져요', x: 96, y: 620, w: 340, kind: 'yel', s: t >= S9 ? popWin(t, S9 + 1.6, S9 + 3.0) : 0},
      {text: '껐을 때와 비슷해요', x: 96, y: 556, w: 320, kind: 'green', s: t >= S9 ? pop(t, S9 + 5.0) : 0},
    ],
  };

  const render = (p: PicId) =>
    p === 'S' ? <PicS s={sS} /> : p === 'AB' ? <PicAB s={abS} /> : p === 'C' ? <PicC s={cS} /> : p === 'D' ? <PicD s={dS} /> : <PicE s={eS} />;
  // 손(페이더·밀대를 쥐는 손)은 그림 밖 HTML 층이라 그 그림의 층 안에 같이 둔다
  const handFor = (p: PicId) => {
    const h = p === 'AB' ? abHand : p === 'E' ? eHand : null;
    return h ? <Hand x={h.x} y={h.y} on={h.on} down={h.down} /> : null;
  };

  const [capAt, capNode] = pick<React.ReactNode>(t, [
    [0, cap(<>믹서에서 <Y>이 화면</Y></>, '많이 보셨죠?')],
    [S1 + 2.95, cap(<>이게 <Y>컴프레서</Y></>, '화면이에요')],
    [S1 + 4.3, cap(<><Y>EQ</Y>처럼</>, <><Y>채널마다</Y> 들어 있어요</>)],
    [S1 + 6.4, cap(<><Y>큰 소리만</Y></>, '자동으로 눌러 줘요')],
    [S2, cap(<>예를 들어 첫 절은 <Y>작게</Y></>, <>후렴은 <Y>힘껏</Y> 부르면</>)],
    [S2 + 3.9, cap('노래 소리가', <><Y>작았다 컸다</Y> 해요</>)],
    [S2 + 6.6, cap('페이더를 첫 절에 맞추면', <>후렴이 <Y>귀를 때려요</Y></>)],
    [S2 + 9.85, cap('후렴에 맞추면', <>첫 절이 <Y>묻혀요</Y></>)],
    [S3, cap(<>이럴 때 <Y>컴프레서</Y>가</>, <>페이더를 대신 잡아 주는 <Y>손</Y>처럼</>)],
    [S3 + 4.25, cap(<>후렴의 <Y>큰 소리만</Y></>, '눌러 줘요')],
    [S4, cap(<><Y>스레시홀드</Y>는</>, <><Y>문턱</Y>이라는 뜻이에요</>)],
    [S4 + 3.2, cap(<>이 문턱을 <Y>넘는 소리</Y>부터</>, '눌러요')],
    [S4 + 5.65, cap('문턱 아래 소리는', <><Y>그대로</Y> 둬요</>)],
    [S5, cap(<><Y>레이시오</Y>는</>, <>얼마나 세게 누를지 정하는 <Y>비율</Y></>)],
    [S5 + 3.9, cap(<><Y>4:1</Y>이면</>, '4 dB 넘친 소리가')],
    [S5 + 6.75, cap(<><Y>1 dB</Y>만</>, '넘치게 눌러요')],
    [S6, cap(<><Y>GR</Y>, 게인 리덕션 미터는</>, '지금 누르는 양을 보여 줘요')],
    [S6 + 2.6, cap(<>지금 <Y>몇 dB</Y>를</>, '누르고 있는지')],
    [S6 + 4.9, cap('눌린 만큼이', <><Y>GR</Y> 눈금이 돼요</>)],
    [S7, cap(<>주일에는 <Y>게인</Y>을</>, '먼저 맞추고')],
    [S7 + 2.55, cap(<>보컬 채널의 <Y>컴프</Y>를</>, '켜고')],
    [S7 + 4.35, cap(<><Y>레이시오</Y>는</>, <><Y>2:1~4:1</Y> 사이에 두세요</>)],
    [S8, cap(<>그다음 <Y>후렴</Y>처럼</>, '큰 소리에서')],
    [S8 + 3.4, cap(<><Y>GR</Y>이 4~5 dB쯤 움직이게</>, <><Y>스레시홀드</Y>를 내리세요</>)],
    [S8 + 7.4, cap(<>GR이 <Y>8 dB</Y>를 넘으면</>, '눌린 티가 나기 쉬워요')],
    [S9, cap('누른 만큼', <>전체가 <Y>작아지니까</Y></>)],
    [S9 + 2.65, cap(<><Y>메이크업</Y>을 올려</>, '크기를 맞추세요')],
    [S9 + 4.55, cap(<>컴프를 <Y>껐을 때</Y>와</>, '비슷한 크기로 맞추세요')],
    [S10, cap(<>정리하면, <Y>컴프레서</Y>는</>, '큰 소리만 눌러서')],
    [S10 + 2.4, cap(<>문턱을 넘는 <Y>큰 소리만</Y> 눌러서</>, <>작았다 컸다 하는 <Y>차이</Y>를 줄여요</>)],
    [S10 + 4.55, cap('작았다 컸다 하는', <><Y>차이</Y>를 줄여 줘요</>)],
    [S11, cap('궁금한 주제가 있으면', <><Y>댓글</Y>로 남겨 주세요</>)],
  ]);

  const panelOut = tween(t, S11, 0.4, 0, 1, 'power2.in');
  const endIn = tween(t, S11 + 0.2, 0.4, 0, 1);

  return (
    <div className="ep aa e14" ref={scope}>
      <Defs />

      {/* 제목(A안): 불빛 점 + 연초록 라벨 + 흰 질문, 핵심 단어 노랑. 문제 장면은 점이 빨강 */}
      <div id="title" style={{opacity: 1 - panelOut}}>
        <div className="lab">
          <span id="tdot" style={red ? {background: '#f0443c'} : undefined} />
          믹서 채널 · GR 미터
        </div>
        <div className="q">
          봉사자를 위한 <span className="u">컴프레서</span> 가이드
          {check > 0 ? (
            <span className="chk" style={{transform: `scale(${check})`}}>
              ✓
            </span>
          ) : null}
        </div>
      </div>

      {panelOut < 1 ? (
        <div className="fold" style={{transform: `scaleY(${1 - panelOut})`, opacity: 1 - panelOut * 0.6}}>
          <div className="panel" />
          <div className="pclip">
            <div className="pin">
              {aOp > 0 ? (
                <div className="layer zl" style={{transform: inner && u > 0 ? aT : undefined, opacity: inner && u > 0 ? aOp : 1}}>
                  {render(outer)}
                  {handFor(outer)}
                </div>
              ) : null}
              {inner && u > 0 ? (
                <div className="win" style={{left: W[0], top: W[1], width: W[2], height: W[3], borderRadius: lerp(18, 40, u)}}>
                  <div className="cover" style={{opacity: coverOp}} />
                  <div className="layer zl" style={{left: 0, top: 0, transform: bT, opacity: bOp}}>
                    {render(inner)}
                    {handFor(inner)}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {/* 끝 화면: 계정 이름. 사이트 주소·뮤 없음(기획서 s11) */}
      {endIn > 0 ? (
        <div className="end" style={{opacity: endIn, transform: `translateY(${(1 - endIn) * 30}px)`}}>
          <div className="acct2">뮤트 좀 풀어주세요</div>
          <div className="acct">unmute_please_</div>
        </div>
      ) : null}

      {capNode ? (
        <div className="caption" style={capAt > 0 ? {transform: `translateY(${tween(t, capAt, 0.3, 24, 0, 'power2.out')}px)`, opacity: tween(t, capAt, 0.3, 0, 1)} : undefined}>
          {capNode}
        </div>
      ) : null}

      <Voices scenes={scenes} />
      {SFX.map(([nm, sc0, at], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${nm}.mp3`)} from={scenes[sc0].from + Math.round(at * fps)} />
      ))}
    </div>
  );
};
