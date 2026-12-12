import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {INK, RED, YELLOW} from './Art';
import './episode.css';
import {chain, P1_MAP, P2_MAP, VocalP1, VocalP2} from './Vocal';
import {type BlobS, type K, P1, P1_BALLOON, P1_DG, P1_EAR, P1_LOOP, P1_MIX, P1_MON, type P1S, P2, type P2S, P3, type P3S, P4, P4_HX, P4_ROW, type P4S, type Rect} from './Pics';

// 11 “더 주세요”, 올리면 될까요? 기획서·스토리보드: video/episodes/11-masking-turn-down/
// 흰 판은 끝 화면 전까지 그대로 있고, 판 안의 그림이 넷(P1 전체, P2 귀, P3 고리, P4 믹서) 사이를 오간다(Pics.tsx).
// 넘어가기 = P1에서 그 자리가 커지며 다음 그림이 되고(카메라가 다가가듯 P1은 커지며 흐려지고 다음 그림은 그 자리에서 커지며 나타난다),
// 돌아오기 = 거꾸로. 모든 상태(손잡이 자리, 알갱이 굵기, 덩어리 크기, 확대 정도)는 시각 t의 식으로 정한다.
// 타임라인은 끝 화면에서 판째로 가라앉는 움직임만 맡는다. 장면 안 시각은 나레이션의 쉼(silencedetect)에 맞췄다.

const A = 'episodes/11-masking-turn-down/assets/';
// 시험음 A·C는 같은 크기로 넣는다. 줄인 뒤가 약 10 dB 작은 것도 그대로 둔다(기획서 「소리」)
const TV = 0.5;
export const SCRIPT: SceneSpec[] = [
  {id: 's1', voice: A + 'voice/s1.mp3'},
  {id: 's2', voice: A + 'voice/s2.mp3', tone: A + 'tone/before.wav', toneVolume: TV},
  {id: 's3', voice: A + 'voice/s3.mp3'},
  {id: 's4', voice: A + 'voice/s4.mp3'},
  {id: 's5', voice: A + 'voice/s5.mp3'},
  {id: 's6', voice: A + 'voice/s6.mp3', tone: A + 'tone/before-then-after.wav', toneVolume: TV},
  {id: 's7', voice: A + 'voice/s7.mp3'},
  {id: 's8', voice: A + 'voice/s8.mp3', length: 3.7},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]. 시험음 앞뒤 0.3초에는 두지 않는다
const SFX: [string, number, number][] = [
  ['pop', 0, 0],
  ['whoosh', 1, 6.55],
  ['whoosh', 3, 0.9],
  ['click', 3, 2.3],
  ['whoosh', 4, 1.0],
  ['click', 4, 3.2],
  ['click', 4, 4.0],
  ['ding', 4, 5.2],
  ['click', 5, 1.6],
  ['ding', 6, 8.1],
];

type Step = [at: number, dur: number, to: number, ease?: string];
const kf = (t: number, v0: number, steps: Step[]) => steps.reduce((v, [at, dur, to, ease = 'power2.inOut']) => (t < at ? v : tween(t, at, dur, v, to, ease)), v0);
const bump = (t: number, at: number, dur = 0.4) => (t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur));
const pop = (t: number, at: number) => (t < at ? 0 : tween(t, at, 0.4, 0.5, 1, 'back.out(2.5)'));
function pick<T>(t: number, list: [number, T][]): [number, T | null] {
  let cur: [number, T | null] = [0, null];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}
const inAny = (t: number, ws: [number, number][]) => ws.some(([a, b]) => t >= a && t < b);
const win = (t: number, ws: [number, number][], up = 0.3, down = 0.25) => Math.max(0, ...ws.map(([a, b]) => Math.min(tween(t, a, up, 0, 1, 'power2.out'), tween(t, b, down, 1, 0, 'power2.in'))));
const wob = (t: number, at: number, dur: number, deg: number) => (t < at || t > at + dur ? 0 : deg * Math.sin((4 * Math.PI * (t - at)) / dur) * (1 - (t - at) / dur));

/** 손가락(07·08편과 같은 그림). 끝이 (x, y)에 오고 손은 오른쪽 아래로 빠진다 */
const Finger: React.FC<{x: number; y: number; on: number}> = ({x, y, on}) => (
  <svg className="hand" width={1} height={1} style={{left: x, top: y + (1 - on) * 110, opacity: Math.min(1, on * 2)}}>
    <g transform="rotate(-28)">
      <rect x={-21} y={-4} width={42} height={124} rx={21} fill="#ffe2c2" stroke={INK} strokeWidth={4} />
      <rect x={-11} y={4} width={22} height={18} rx={8} fill="#fff6ea" stroke={INK} strokeWidth={3} />
    </g>
  </svg>
);

const cap = (a: React.ReactNode, b: React.ReactNode) => (
  <>
    <span>{a}</span>
    <span>{b}</span>
  </>
);

/** 넘어가기 한 번: P1의 자리(중심 cs)가 확대 그림의 자리(중심 ct)로 s배 커진다 */
type Zoom = {cs: [number, number]; ct: [number, number]; s: number};
const ZOOM: Record<'p2' | 'p3' | 'p4', Zoom> = {
  p2: {cs: [209, 560], ct: [429, 809], s: 750 / 310},
  p3: {cs: [515, 696], ct: [560, 800], s: 1.7},
  p4: {cs: [830, 900], ct: [562, 1040], s: 2.2},
};
/** z(0 = P1, 1 = 확대 그림)일 때 P1과 확대 그림을 놓는 transform(화면 좌표: q = a + m·p) */
function zoomXf(zm: Zoom, z: number) {
  const k = Math.pow(zm.s, z);
  const c = [zm.cs[0] + (zm.ct[0] - zm.cs[0]) * z, zm.cs[1] + (zm.ct[1] - zm.cs[1]) * z];
  const p1 = `translate(${(c[0] - k * zm.cs[0]).toFixed(2)}px, ${(c[1] - k * zm.cs[1]).toFixed(2)}px) scale(${k.toFixed(4)})`;
  const m = k / zm.s;
  const det = `translate(${(c[0] - m * zm.ct[0]).toFixed(2)}px, ${(c[1] - m * zm.ct[1]).toFixed(2)}px) scale(${m.toFixed(4)})`;
  // 3D 보컬은 CSS로 키우지 않고 같은 변환을 카메라에 넘긴다(숫자)
  const a1: [number, number] = [c[0] - k * zm.cs[0], c[1] - k * zm.cs[1]];
  const ad: [number, number] = [c[0] - m * zm.ct[0], c[1] - m * zm.ct[1]];
  return {p1, det, a1, k, ad, m};
}

type TagItem = [text: string, kind: '' | 'red' | 'green' | 'off', at: number];
const tagW = (s: string) => Math.round(s.length * 29 + 48);

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const S = scenes.map((s) => s.from / fps);
  const ready = scenes.length === SCRIPT.length;
  const scope = useGsapTimeline<HTMLDivElement>(
    ({timeline: tl}) => {
      if (!ready) return;
      // 끝 화면: 제목과 판이 판째로 가라앉으며 걷힌다
      tl.fromTo('#rig', {y: 0, opacity: 1}, {y: 260, opacity: 0, duration: 0.5, ease: 'power2.in', immediateRender: false}, S[7]);
    },
    {dependencies: [scenes]},
  );
  if (!ready) return <div className="ep aa e11" ref={scope} />;
  const [S0, S1, S2, S3, S4, S5, S6, S7] = S;
  const tA = scenes[1].toneFrom / fps; // 시험음 A(1.8초)
  const tC = scenes[5].toneFrom / fps; // 시험음 C: 줄이기 전 1.8초 → 쉼 0.35초 → 줄인 뒤 1.8초
  const tC2 = tC + 2.15;

  // ---------------------------------------------------------------- 확대 정도(0 = P1, 1 = 확대 그림)
  const z2 = kf(t, 0, [[S1 + 6.55, 0.6, 1], [S3, 0.4, 0]]);
  const z3 = kf(t, 0, [[S3 + 0.9, 0.45, 1], [S4, 0.4, 0]]);
  const z4 = kf(t, 0, [[S4 + 1.0, 0.5, 1], [S6, 0.5, 0]]);
  const [detail, z] = z2 > 0 ? (['p2', z2] as const) : z3 > 0 ? (['p3', z3] as const) : z4 > 0 ? (['p4', z4] as const) : ([null, 0] as const);
  const xf = detail ? zoomXf(ZOOM[detail], z) : null;
  // 두 그림이 같이 보이는 구간을 z 0.4~0.6으로 좁힌다(글자 위로 글자가 오래 지나가지 않게, 가운데에서 판이 비지 않게)
  const p1Op = detail ? tween(z, 0.35, 0.25, 1, 0) : 1;
  const detOp = detail ? tween(z, 0.4, 0.25, 0, 1) : 0;
  const still = z === 0 || z === 1;
  const p1Map = xf ? chain(xf.a1, xf.k, P1_MAP) : P1_MAP;
  const p2Map = xf && detail === 'p2' ? chain(xf.ad, xf.m, P2_MAP) : P2_MAP;
  // 보컬의 숨·고개·입·깜빡임은 보컬이 말하는 동안(말풍선)만 간다. 그 밖에는 멈춘 시각에 머문다(시각을 그 구간에서만 센다)
  const liveW: [number, number][] = [[S0, S0 + 2.6], [S6 + 3.5, S6 + 5.3]];
  const tv = 0.4 + liveW.reduce((a, [w0, w1]) => a + Math.min(Math.max(t - w0, 0), w1 - w0), 0);

  // ---------------------------------------------------------------- 시험음에 맞춰 뛰는 덩어리
  // 한 순간에 움직이는 것은 나레이션이 말하는 것 하나(많아야 둘)다. 시험음 동안은 가리는 쪽(드럼·기타)만 타에 맞춰 뛰고 목소리·귀·미터는 멈춘다.
  // 늘 숨 쉬듯 움직이던 덩어리, 9 Hz로 떨던 기타, 함께 뛰던 미터는 뺐다(2026-12-13 사용자: 「한 화면에 소리흐름이 너무 복잡하다」)
  const hits = [tA, tC, tC2].flatMap((s0) => [0, 0.45, 0.9, 1.35].map((d) => s0 + d));
  const drumHit = Math.max(0, ...hits.map((h) => (t >= h && t < h + 0.45 ? Math.exp(-7 * (t - h)) : 0)));

  // ---------------------------------------------------------------- P1 상태
  const fixed = t >= S6; // s7: 고친 상태로 돌아온다
  // 소리 셋이 차례로 자기 길을 따라 그어진다(한 번에 하나). 0.55초에 다 그어지고 0.2초에 걷힌다
  const src: [K, number][] = [['v', S1 + 4.5], ['d', S1 + 5.2], ['g', S1 + 5.85]];
  const p1Blobs: BlobS = {
    cd: fixed ? 1 : 0,
    cg: fixed ? 1 : 0,
    fill: 1,
    pv: 6 * bump(t, S0 + 7.3, 0.4),
    pd: 0,
    pg: 0,
    glow: fixed ? tween(t, S6 + 8.1, 0.8, 0, 1.6) : 0,
  };
  const p1HandleV = win(t, [[S0 + 2.9, S1]], 0.3, 0.3);
  const p1Handles: Partial<Record<K, number>> = fixed ? {v: 820, d: 760 - 26 * bump(t, S6 + 6.5, 0.7), g: 760} : p1HandleV > 0 ? {v: 820} : {};
  const p1: P1S = {
    t,
    blobs: p1Blobs,
    flows: fixed ? {v: 10, d: 4, g: 4} : {v: 10, d: 14, g: 12},
    outW: fixed ? 8 : 16,
    arcW: fixed ? 4 : 6,
    handles: p1Handles,
    rise: fixed ? 1 : p1HandleV,
    down: t >= S0 + 3.6 && t < S0 + 5.4 ? 'v' : fixed && bump(t, S6 + 6.5, 0.7) > 0 ? 'd' : null,
    ghostV: fixed
      ? {o: win(t, [[S6 + 1.8, S6 + 2.9]], 0.2), strike: tween(t, S6 + 2.3, 0.3, 0, 1, 'power1.out')}
      : {o: p1HandleV * 0.8, strike: 0},
    balloon: Math.max(t < S1 + 0.3 ? Math.min(pop(t, S0 + 0.3), tween(t, S1, 0.3, 1, 0, 'power2.in')) : 0, t >= S6 + 3.5 ? Math.min(pop(t, S6 + 3.5), tween(t, S6 + 5.3, 0.3, 1, 0, 'power2.in')) : 0),
    balloonRot: wob(t, S0 + 0.5, 0.9, 5) + wob(t, S6 + 3.7, 0.8, 4),
    ear: t >= S0 + 1.4 && t < S0 + 2.6 ? 0.5 + 0.5 * Math.cos(2 * Math.PI * 2 * (t - S0 - 1.4)) : 0,
    mixGlow: bump(t, S1 + 0.3, 1.0),
    outOn: inAny(t, [[S1 + 0.3, S1 + 2.8]]),
    wig: {v: wob(t, S1 + 4.5, 0.5, 6), d: wob(t, S1 + 5.2, 0.5, 4), g: wob(t, S1 + 5.85, 0.5, 4)},
    trails: src.filter(([, at]) => t >= at && t < at + 0.75).map(([k, at]) => ({k, u: tween(t, at, 0.55, 0, 1, 'power1.inOut'), o: tween(t, at + 0.55, 0.2, 1, 0)})),
    notes: fixed ? tween(t, S6 + 0.8, 0.3, 0, 1) : 0,
    target: inAny(t, [[S1 + 6.25, S1 + 7.2]])
      ? {r: P1_EAR, o: tween(t, S1 + 6.25, 0.2, 0, 1)}
      : inAny(t, [[S3 + 0.45, S3 + 1.4]])
        ? {r: P1_LOOP, o: tween(t, S3 + 0.45, 0.2, 0, 1)}
        : inAny(t, [[S4 + 0.5, S4 + 1.6]])
          ? {r: P1_MIX, o: tween(t, S4 + 0.5, 0.2, 0, 1)}
          : undefined,
    lap: t >= S3 + 0.4 && t < S3 + 1.4 ? tween(t, S3 + 0.45, 0.5, 0, 1, 'power1.inOut') : -1,
  };

  // ---------------------------------------------------------------- P2 상태
  const fillP2 = kf(t, 1, [[S2 + 2.7, 0.3, 0], [S2 + 4.6, 0.6, 1]]);
  const p2: P2S = {
    t,
    title: t < S2 ? '지금 들리는 소리' : '보컬 귀에 들리는 소리',
    blobs: {
      cd: 0,
      cg: 0,
      fill: fillP2,
      pv: 12 * bump(t, S2 + 6.5, 0.45),
      pd: 22 * drumHit + 14 * bump(t, S2 + 0.3, 0.5),
      pg: 22 * drumHit + 14 * bump(t, S2 + 0.3, 0.5),
    },
    stage: win(t, [[S2 + 0.3, S2 + 2.4]]),
    wob: wob(t, S2 + 1.4, 1.0, 12),
  };

  // ---------------------------------------------------------------- P3 상태
  const p3hx = kf(t, 200, [[S3 + 2.3, 0.6, 380], [S3 + 5.5, 0.4, 200]]);
  const up = (p3hx - 200) / 180;
  const red3 = win(t, [[S3 + 3.85, S3 + 5.5]]);
  const p3: P3S = {
    t,
    hx: p3hx,
    down: t >= S3 + 1.9 && t < S3 + 3.0,
    fw: 14 + 10 * up,
    arcW: 7 + 7 * up,
    red: red3,
    meter: 5 + 3 * up,
    loopOn: inAny(t, [[S3 + 2.3, S3 + 5.5]]),
    ghost: up > 0.02 ? Math.min(1, up * 4) : 0,
    meterOn: tween(t, S3 + 1.35, 0.3, 0, 1),
  };

  // ---------------------------------------------------------------- P4 상태
  const hxD = kf(t, P4_HX.d, [[S4 + 3.2, 0.6, P4_HX.low], [S5 + 1.6, 0.4, P4_HX.d], [tC + 1.8, 0.35, P4_HX.low]]);
  const hxG = kf(t, P4_HX.g, [[S4 + 4.0, 0.6, P4_HX.low], [S5 + 1.6, 0.4, P4_HX.g], [tC + 1.8, 0.35, P4_HX.low]]);
  const aD = (hxD - P4_HX.low) / (P4_HX.d - P4_HX.low);
  const aG = (hxG - P4_HX.low) / (P4_HX.g - P4_HX.low);
  const afterC = t >= tC + 1.8;
  const p4Ghost: Partial<Record<K, number>> = {};
  if (t < S5) {
    if (aD < 0.99) p4Ghost.d = P4_HX.d;
    if (aG < 0.99) p4Ghost.g = P4_HX.g;
  } else if (!afterC) {
    if (t >= S5 + 1.6) (p4Ghost.d = P4_HX.low), (p4Ghost.g = P4_HX.low);
  } else (p4Ghost.d = P4_HX.d), (p4Ghost.g = P4_HX.g);
  const p4: P4S = {
    t,
    title: t >= S5 + 2.4 ? '지금 들리는 소리' : '보컬 귀에 들리는 소리',
    blobs: {
      cd: 1 - aD,
      cg: 1 - aG,
      fill: 1,
      pv: 0,
      pd: aD > 0.5 ? 22 * drumHit : 0,
      pg: aG > 0.5 ? 22 * drumHit : 0,
      glow: t < S5 ? tween(t, S4 + 5.2, 0.8, 0, 1.6) : 0,
    },
    hx: {v: P4_HX.v, d: hxD, g: hxG},
    rise: tween(t, S4 + 1.5, 0.3, 0, 1, 'power2.out'),
    down: inAny(t, [[S4 + 3.0, S4 + 3.9], [S5 + 1.4, S5 + 2.1]]) ? 'd' : inAny(t, [[S4 + 3.85, S4 + 4.7]]) ? 'g' : null,
    ghost: p4Ghost,
    flows: {v: 18, d: 8 + 20 * aD, g: 8 + 18 * aG},
    meter: 3 + aD + aG,
    notes: t >= tC2 && t < S6 ? tween(t, tC2, 0.3, 0, 1) : 0,
    keep: pop(t, S4 + 1.8),
  };

  // ---------------------------------------------------------------- 포인터(지금 말하는 곳 하나). 그림이 넘어가는 동안은 숨긴다
  const ptrList: [number, Rect | null][] = [
    [0, null],
    [S0 + 0.4, P1_BALLOON],
    [S0 + 2.6, P1_MIX],
    [S1 + 2.8, P1_MON],
    [S1 + 4.3, null],
    [S2, [60, 730, 736, 350]],
    [S2 + 2.4, [214, 634, 412, 262]],
    [S3, null],
    [S4 + 2.3, [44, 995, 980, 210]],
    [S4 + 3.0, [44, 995, 980, 90]],
    [S4 + 3.85, [44, 1110, 980, 90]],
    [S4 + 5.0, [316, 486, 328, 198]],
    [S5, null],
    [S6 + 0.8, P1_EAR],
    [S6 + 3.5, P1_BALLOON],
    [S6 + 5.3, P1_DG],
    [S7, null],
  ];
  let ptr: Rect | null = null;
  let ptrOp = 0;
  for (let i = 0; i < ptrList.length; i++) {
    const [at, r] = ptrList[i];
    if (t < at) break;
    const prev = i > 0 ? ptrList[i - 1][1] : null;
    if (r && prev) {
      const u = tween(t, at, 0.35, 0, 1, 'power2.inOut');
      ptr = r.map((v, j) => prev[j] + (v - prev[j]) * u) as Rect;
      ptrOp = 1;
    } else if (r) {
      ptr = r;
      ptrOp = tween(t, at, 0.2, 0, 1);
    } else if (prev) {
      ptr = prev;
      ptrOp = tween(t, at, 0.2, 1, 0);
    } else ptr = null;
  }
  if (!still) ptrOp = 0;

  // ---------------------------------------------------------------- 손가락
  let finger: [number, number] | null = null;
  let fingerOn = 0;
  const fOn = (ws: [number, number][]) => win(t, ws, 0.25, 0.25);
  if (t < S1) (fingerOn = fOn([[S0 + 3.3, S0 + 5.4]])), (finger = [834, 826]);
  else if (t < S4) (fingerOn = fOn([[S3 + 1.6, S3 + 3.3]])), (finger = [p3hx + 22, 826]);
  else if (t < S5) (fingerOn = fOn([[S4 + 2.9, S4 + 4.9]])), (finger = t < S4 + 3.85 ? [hxD + 24, P4_ROW.d + 8] : [hxG + 24 + (t < S4 + 4.0 ? (hxD - hxG) * (1 - tween(t, S4 + 3.85, 0.15, 0, 1)) : 0), P4_ROW.g + 8]);
  else if (t < S6) (fingerOn = fOn([[S5 + 1.2, S5 + 2.2]])), (finger = [hxD + 24, P4_ROW.d + 8]);
  else (fingerOn = fOn([[S6 + 6.2, S6 + 7.4]])), (finger = [(p1Handles.d ?? 760) + 14, 908]);

  // ---------------------------------------------------------------- 딱지 줄(판 안 맨 아래 y 1228~1278)
  const tagSets: [number, TagItem[]][] = [
    // 자막과 같은 말을 되풀이하던 딱지(모니터 믹스 풀이, 목소리는 작지 않아요, 하울링이 나기 쉬워요)는 뺐고, 딱지는 한 번에 하나만 둔다(줄이기 전·뒤 짝은 빼고)
    [0, []],
    [S1 + 7.3, [['목소리·드럼·기타를 본떠 만든 소리', '', S1 + 7.3]]],
    [S2, []],
    [S2 + 5.4, [['묻혔어요', 'red', S2 + 5.4]]],
    [S3, []],
    [S4 + 5.2, [['목소리가 또렷해요', 'green', S4 + 5.2]]],
    [S4 + 6.2, [['메인 스피커로 가는 양은 그대로', '', S4 + 6.2]]],
    [S5, [['줄이기 전', 'off', S5], ['줄인 뒤', 'off', S5 + 0.1]]],
    [tC, [['줄이기 전', 'red', S5], ['줄인 뒤', 'off', S5 + 0.1]]],
    [tC2, [['줄이기 전', 'off', S5], ['줄인 뒤', 'green', S5 + 0.1]]],
    [S6, []],
  ];
  const [, tags] = pick<TagItem[]>(t, tagSets);
  let tx = 54;
  const tagEls = (tags ?? []).map(([text, kind, at]) => {
    const w = Math.max(kind ? 220 : 0, tagW(text));
    const el = (
      <div key={text} className={'tag ' + kind} style={{left: tx, top: 1228, width: w, transform: `scale(${pop(t, at)})`}}>
        {text}
      </div>
    );
    tx += w + 16;
    return el;
  });

  // ---------------------------------------------------------------- 자막
  const [capAt, capNode] = pick<React.ReactNode>(t, [
    [0, cap('“제 소리 좀 더 주세요”', <><mark>목소리</mark>부터 올리고 싶어요</>)],
    [S0 + 6.55, cap(<>정말 <mark>올리면</mark></>, '될까요?')],
    [S1, cap(<><mark>모니터 믹스</mark>: 그 사람을 위해</>, '따로 섞은 소리')],
    [S1 + 4.45, cap('목소리·드럼·기타가 섞인', <mark>지금 들리는 소리</mark>)],
    [S2, cap('무대는 원래', <mark>시끄러워요</mark>)],
    [S2 + 2.29, cap('목소리가 작아서가 아니라', <>다른 소리에 <mark>묻혀서</mark>예요</>)],
    [S3, cap(<>목소리를 더 <mark>올리면</mark></>, '모니터 전체가 커져요')],
    [S3 + 3.85, cap(<><mark>하울링</mark>이</>, '나기 쉬워져요')],
    [S4, cap(<>목소리는 <mark>그대로</mark> 두고</>, <>드럼·기타를 <mark>줄여요</mark></>)],
    [S4 + 2.53, cap('그 모니터로 보내는', <><mark>AUX 샌드</mark>를 줄여요</>)],
    [S5, cap(<>줄이기 전과 <mark>줄인 뒤</mark></>, '이어서 들어 보세요')],
    [tC, cap('줄이기 전', <>목소리가 <mark>묻혀요</mark></>)],
    [tC2, cap('줄인 뒤', <>목소리가 <mark>또렷해요</mark></>)],
    [S6, cap('목소리는 안 올렸는데', <>더 <mark>또렷해졌어요</mark></>)],
    [S6 + 3.62, cap('“더 주세요”를 받으면', <mark>올리기 전에</mark>)],
    [S6 + 5.18, cap(<><mark>가리는 소리</mark>부터</>, '줄여 보세요')],
    [S7, null],
    [S7 + 0.25, cap('궁금한 주제가 있으면', <><mark>댓글</mark>로 남겨 주세요</>)],
  ]);

  const problem = inAny(t, [[tA, S4], [tC, tC + 1.8]]);
  const qm = t >= S0 + 6.6 && t < S1 + 0.3 ? Math.min(pop(t, S0 + 6.6), tween(t, S1, 0.3, 1, 0)) : 0;

  return (
    <div className="ep aa e11" ref={scope}>
      <Defs />
      <div id="rig" className="rig">
        {/* 제목(A안): 라벨 점은 노랑, 문제일 때 빨강. 끝에 체크 */}
        <div id="title">
          <div className="lab">
            <span id="tdot" style={{background: problem ? RED : YELLOW}} />
            모니터 믹스 · 제 소리 좀 더 주세요
          </div>
          <div className="q">
            <span>
              “더 주세요”, <span className="u">올리면</span> 될까요?
            </span>
            <span className="ok" style={{transform: `scale(${pop(t, S6 + 8.1)})`}}>
              ✓
            </span>
          </div>
        </div>

        {/* 흰 판(그대로 있다)과 그 안에서 오가는 그림 넷 */}
        <div className="panel abs" style={{left: 30, top: 390, width: 1020, height: 900}} />
        <div className="view">
          {/* P1: 그림 뒤 → 3D 보컬 → 그림 앞. 보컬 칸은 transform 없이 카메라로 키운다 */}
          {/* 세 층을 한 묶음으로 옅게 한다(층마다 옅게 하면 3D 보컬만 진해 보였다) */}
          {p1Op > 0 ? (
            <div className="grp" style={{opacity: p1Op}}>
              <div className="pic" style={{transform: xf ? xf.p1 : undefined}}>
                <P1 s={p1} part="back" />
              </div>
              <div className="pic">
                <VocalP1 t={tv} map={p1Map} />
              </div>
              <div className="pic" style={{transform: xf ? xf.p1 : undefined}}>
                <P1 s={p1} part="front" />
              </div>
            </div>
          ) : null}
          {detail === 'p2' && detOp > 0 ? (
            <div className="grp" style={{opacity: detOp}}>
              <div className="pic" style={{transform: xf?.det}}>
                <P2 s={p2} part="back" />
              </div>
              <div className="pic">
                <VocalP2 t={tv} map={p2Map} />
              </div>
              <div className="pic" style={{transform: xf?.det}}>
                <P2 s={p2} part="front" />
              </div>
            </div>
          ) : null}
          {detail === 'p3' ? (
            <div className="pic" style={{transform: xf?.det, opacity: detOp}}>
              <P3 s={p3} />
            </div>
          ) : null}
          {detail === 'p4' ? (
            <div className="pic" style={{transform: xf?.det, opacity: detOp}}>
              <P4 s={p4} />
            </div>
          ) : null}
        </div>

        {tagEls}
        {qm > 0 ? (
          <div className="qm" style={{left: 878, top: 716, transform: `scale(${qm})`}}>
            ?
          </div>
        ) : null}
        {ptr && ptrOp > 0 ? <div className="ptr" style={{left: ptr[0], top: ptr[1], width: ptr[2], height: ptr[3], opacity: ptrOp}} /> : null}
        {finger && fingerOn > 0 ? <Finger x={finger[0]} y={finger[1]} on={fingerOn} /> : null}
      </div>

      {/* 끝 화면: 계정 이름(사이트 주소 없음). 댓글을 청하는 말은 자막 자리 */}
      {t >= S7 + 0.3 ? (
        <div className="end" style={{opacity: tween(t, S7 + 0.3, 0.3, 0, 1), transform: `translateY(${tween(t, S7 + 0.3, 0.4, 30, 0, 'power2.out')}px)`}}>
          뮤트 좀 풀어주세요
          <small>unmute_please_</small>
        </div>
      ) : null}

      {capNode ? (
        <div className="caption" style={capAt > 0 ? {transform: `translateY(${tween(t, capAt, 0.3, 24, 0, 'power2.out')}px)`, opacity: tween(t, capAt, 0.3, 0, 1)} : undefined}>
          {capNode}
        </div>
      ) : null}

      <Voices scenes={scenes} />
      {SFX.map(([nm, sc, at], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${nm}.mp3`)} from={scenes[sc].from + Math.round(at * fps)} />
      ))}
    </div>
  );
};
