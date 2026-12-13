import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {INK, RED, YELLOW} from './Art';
import './episode.css';
import {A_EAR, A_PLOT, type AS, B_PLOT, type BS, D_HX, D_ROWS, type DS, EQ_G, EQ_K, eqKnob, MAP0, type MapS, type P, PicA, PicB, PicD, type Rect} from './Pics';
import {BAND_BOX, type Cam, CONSOLE_AT, CONSOLE_SIZE, faderPt, project, projectBox, SINGER_EAR, SINGER_MOUTH, Stage3D, WEDGE} from './Stage3D';

// 11 “더 주세요”, 올리면 될까요?(고침 2: 주파수 대역 마스킹) 기획서·스토리보드: video/episodes/11-masking-turn-down/
// 흰 판은 끝 화면 전까지 그대로 있고, 판 안의 그림이 넷(A 무대, B 주파수 지도, C 귀 속 칸, D 지도 + 믹서) 사이를 오간다(Pics.tsx).
// A는 고침 4에서 3D 무대가 됐다(Stage3D.tsx): 무대 앞 가까이에서 보컬이 「더 주세요」를 청하고, 카메라가 방송실 믹서 뒤로 물러난다.
// 그 뒤로 A는 늘 방송실 카메라이고, 귀 칸(작은 지도)·말풍선·고리 같은 2D를 project()로 3D 자리에 붙인다.
// 넘어가기 = A에서 그 자리가 커지며 다음 그림이 되고(A는 커지며 흐려지고 다음 그림은 그 자리에서 커지며 나타난다), 돌아오기 = 거꾸로.
// B ↔ C는 같은 가로축 위에서 언덕이 한 옥타브씩 칸으로 잘리고 다시 붙는다(값 하나 cut).
// 「보컬 귀에 들리는 소리」 상태(언덕 높이·채움·EQ 파임·AUX 크기)는 하나이고 A·B·D의 지도가 모두 같은 값을 그린다.
// 그래서 EQ 점을 내리면 같은 순간 지도에서 악기 언덕의 띠 안만 꺼지고, AUX 샌드를 줄이면 언덕이 통째로 낮아진다.
// 모든 값은 시각 t의 식이다. 타임라인은 끝 화면에서 판째로 가라앉는 움직임만 맡는다. 장면 안 시각은 나레이션의 쉼(silencedetect)에 맞췄다.

const A = 'episodes/11-masking-turn-down/assets/';
// 예시 소리(시험음)는 넣지 않는다(2026-12-13 사용자: 예쁜 소리가 나지 않아 필요 없다).
// s6·s7은 나레이션 뒤 딱지를 읽을 틈을 length로 둔다(0.25 + 나레이션 + 0.35에 더한 초)
export const SCRIPT: SceneSpec[] = [
  {id: 's1', voice: A + 'voice/s1.mp3'},
  {id: 's2', voice: A + 'voice/s2.mp3'},
  {id: 's3', voice: A + 'voice/s3.mp3'},
  {id: 's4', voice: A + 'voice/s4.mp3'},
  {id: 's5', voice: A + 'voice/s5.mp3'},
  {id: 's6', voice: A + 'voice/s6.mp3', length: 7.9},
  {id: 's7', voice: A + 'voice/s7.mp3', length: 7.2},
  {id: 's8', voice: A + 'voice/s8.mp3'},
  {id: 's9', voice: A + 'voice/s9.mp3', length: 3.3},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]
const SFX: [string, number, number][] = [
  ['pop', 0, 0.95],
  ['whoosh', 1, 2.0],
  ['pop', 3, 7.2],
  ['whoosh', 5, 1.2],
  ['click', 5, 4.4],
  ['click', 5, 5.2],
  ['ding', 5, 5.9],
  ['click', 6, 3.4],
  ['click', 6, 4.1],
  ['ding', 7, 4.6],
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

/** 넘어가기 한 번: A의 자리(중심 cs)가 다음 그림의 자리(중심 ct)로 s배 커진다 */
type Zoom = {cs: [number, number]; ct: [number, number]; s: number};
// 무대 카메라 둘: 무대 앞 가까이(s1 앞부분) → 방송실 믹서 뒤(그 뒤 A는 늘 이것)
const CLOSE: Cam = {pos: [0.55, 1.4, 3.1], at: [0.35, 1.1, -0.6], fov: 38};
const BOOTH: Cam = {pos: [0.95, 1.3, 5.1], at: [0.35, 0.3, -0.5], fov: 40};
const mixCam = (a: Cam, b: Cam, u: number): Cam => ({
  pos: a.pos.map((x, i) => x + (b.pos[i] - x) * u) as Cam['pos'],
  at: a.at.map((x, i) => x + (b.at[i] - x) * u) as Cam['at'],
  fov: a.fov + (b.fov - a.fov) * u,
});
// 방송실 카메라에서 본 자리(움직이지 않는다)
const EAR = project(BOOTH, SINGER_EAR);
const WEDGE_AT = project(BOOTH, [WEDGE[0], 0.2, WEDGE[2]]);
const FADER_V = project(BOOTH, faderPt(0));
const A_MIX: Rect = (() => {
  const {w, d} = CONSOLE_SIZE;
  const r = projectBox(BOOTH, [CONSOLE_AT[0] - w / 2, CONSOLE_AT[0] + w / 2], [CONSOLE_AT[1] - 0.02, CONSOLE_AT[1] + 0.12], [CONSOLE_AT[2] - d / 2, CONSOLE_AT[2] + d / 2 + 0.06]);
  return [r[0] - 14, r[1] - 14, r[2] + 28, r[3] + 28];
})();
const A_BAND: Rect = (() => {
  const r = projectBox(BOOTH, ...BAND_BOX);
  return [r[0] - 10, r[1] - 10, r[2] + 20, r[3] + 20];
})();
const ZOOM: Record<'b' | 'd', Zoom> = {
  // 작은 지도 칸이 큰 지도 칸과 같은 비율이라 언덕이 그대로 커진다
  b: {cs: [(A_PLOT.x0 + A_PLOT.x1) / 2, (A_PLOT.top + A_PLOT.base) / 2], ct: [(B_PLOT.x0 + B_PLOT.x1) / 2, (B_PLOT.top + B_PLOT.base) / 2], s: (B_PLOT.x1 - B_PLOT.x0) / (A_PLOT.x1 - A_PLOT.x0)},
  // 믹서 자리가 커지며 D(믹서 안: 채널 EQ, AUX 샌드)가 된다
  d: {cs: [A_MIX[0] + A_MIX[2] / 2, A_MIX[1] + A_MIX[3] / 2], ct: [540, 840], s: 900 / A_MIX[2]},
};
/** z(0 = A, 1 = 다음 그림)일 때 A와 다음 그림을 놓는 transform(화면 좌표: q = a + m·p) */
function zoomXf(zm: Zoom, z: number) {
  const k = Math.pow(zm.s, z);
  const c = [zm.cs[0] + (zm.ct[0] - zm.cs[0]) * z, zm.cs[1] + (zm.ct[1] - zm.cs[1]) * z];
  const a1: [number, number] = [c[0] - k * zm.cs[0], c[1] - k * zm.cs[1]];
  const m = k / zm.s;
  const ad: [number, number] = [c[0] - m * zm.ct[0], c[1] - m * zm.ct[1]];
  return {
    p1: `translate(${a1[0].toFixed(2)}px, ${a1[1].toFixed(2)}px) scale(${k.toFixed(4)})`,
    det: `translate(${ad[0].toFixed(2)}px, ${ad[1].toFixed(2)}px) scale(${m.toFixed(4)})`,
    a1,
    k,
  };
}

type TagItem = [text: React.ReactNode, kind: '' | 'red' | 'green' | 'off', at: number, w: number];
const tagW = (n: number) => Math.round(n * 29 + 48);

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const S = scenes.map((s) => s.from / fps);
  const ready = scenes.length === SCRIPT.length;
  const scope = useGsapTimeline<HTMLDivElement>(
    ({timeline: tl}) => {
      if (!ready) return;
      // 끝 화면: 제목과 판이 판째로 가라앉으며 걷힌다
      tl.fromTo('#rig', {y: 0, opacity: 1}, {y: 260, opacity: 0, duration: 0.5, ease: 'power2.in', immediateRender: false}, S[8]);
    },
    {dependencies: [scenes]},
  );
  if (!ready) return <div className="ep aa e11" ref={scope} />;
  const [S0, S1, S2, S3, S4, S5, S6, S7, S8] = S;

  // ---------------------------------------------------------------- 확대 정도(0 = A, 1 = 다음 그림)
  const zB = kf(t, 0, [[S1 + 2.0, 0.6, 1], [S5, 0.5, 0]]);
  const zD = kf(t, 0, [[S5 + 1.2, 0.6, 1], [S7, 0.5, 0]]);
  const [detail, z] = zB > 0 ? (['b', zB] as const) : zD > 0 ? (['d', zD] as const) : ([null, 0] as const);
  const xf = detail ? zoomXf(ZOOM[detail], z) : null;
  // 두 그림이 같이 보이는 구간을 z 0.4~0.6으로 좁힌다(「11편에서 배운 것」)
  const aOp = detail ? tween(z, 0.35, 0.25, 1, 0) : 1;
  const detOp = detail ? tween(z, 0.4, 0.25, 0, 1) : 0;
  const still = z === 0 || z === 1;
  // 카메라: 무대 앞 가까이 → 「목소리부터 올리고 싶죠」에서 방송실 믹서 뒤로 물러난다(1초)
  const cam = mixCam(CLOSE, BOOTH, tween(t, S0 + 2.85, 1.0, 0, 1, 'power2.inOut'));
  // 보컬이 말하는 동안(말풍선)만 입이 움직이고 눈을 깜빡인다. 그 밖에는 멈춘 시각에 머문다
  const talkW: [number, number][] = [[S0 + 1.1, S0 + 3.1], [S7 + 0.45, S7 + 1.6]];
  const tv = 0.4 + talkW.reduce((a, [w0, w1]) => a + Math.min(Math.max(t - w0, 0), w1 - w0), 0);
  const talking = inAny(t, talkW);
  const gesture = kf(t, 0, [[S0 + 0.3, 0.5, 1], [S0 + 3.0, 0.5, 0]]);
  const bp = (tv + 1.2) % 3.3;

  // ---------------------------------------------------------------- 보컬 귀에 들리는 소리(지도 셋이 같이 그린다)
  // 한 순간에 움직이는 것은 나레이션이 말하는 것 하나다: 언덕은 하나씩 차례로 솟고, 「악기에 묻혀요」에서 악기 언덕이 한 번 부푼다
  const swell = bump(t, S1 + 3.9, 0.9);
  const instFill = kf(t, 1, [[S2 + 2.7, 0.5, 0]]);
  const gFill = t < S3 ? instFill : kf(t, 0, [[S3 + 0.8, 0.5, 1]]);
  const kFill = t < S3 ? instFill : kf(t, 0, [[S3 + 1.8, 0.5, 1]]);
  const gdn = kf(t, 0, [[S5 + 4.4, 0.6, 1], [S6, 0.4, 0], [S7, 0.4, 1]]);
  const kdn = kf(t, 0, [[S5 + 5.2, 0.6, 1], [S6, 0.4, 0], [S7, 0.4, 1]]);
  const aG = kf(t, 1, [[S6 + 3.4, 0.5, 0]]);
  const aK = kf(t, 1, [[S6 + 4.1, 0.5, 0]]);
  const vk = kf(t, 1, [[S4 + 0.5, 0.5, 1.6], [S4 + 3.0, 0.5, 1]]);
  const map: MapS = {
    ...MAP0,
    vk,
    g: {h: 1 + 0.15 * bump(t, S3 + 0.8, 0.7) + 0.07 * swell, fill: gFill, dn: gdn, vol: 0.6 + 0.4 * aG},
    k: {h: 1 + 0.15 * bump(t, S3 + 1.8, 0.7) + 0.07 * swell, fill: kFill, dn: kdn, vol: 0.6 + 0.4 * aK},
    band: kf(t, 0, [[S2 + 4.4, 0.5, 1, 'power2.out']]),
    red: inAny(t, [[S3 + 3.0, S4]]) ? 1 : 0,
    glow: win(t, [[S2 + 5.3, S3 + 0.8], [S5 + 5.9, S6], [S6 + 4.6, S8]]),
    ghostV: bump(t, S3 + 7.8, 0.9),
    cut: kf(t, 0, [[S3 + 8.85, 0.6, 1], [S4, 0.4, 0]]),
    lit: t >= S3 + 12.0 && t < S4 + 0.4 ? [{i: 6, o: pop(t, S3 + 12.0)}, {i: 2, o: pop(t, S3 + 13.0)}, {i: 3, o: pop(t, S3 + 13.1)}] : [],
    dimBand: t < S4 + 0.4 ? tween(t, S3 + 12.0, 0.3, 0, 1) : 0,
  };

  // ---------------------------------------------------------------- A 상태(3D 무대와 그 위의 2D)
  const stage = {
    gesture,
    bob: talking && t < S1 ? 28 * Math.sin(2 * Math.PI * 1.6 * (t - S0 - 1.1)) : 0,
    mouth: talking ? 0.15 + 0.6 * Math.abs(Math.sin(2 * Math.PI * 3.1 * tv)) : 0.08,
    blink: bp < 0.16 ? Math.sin((Math.PI * bp) / 0.16) : 0,
  };
  const card = t < S1 + 0.6 ? 0 : tween(t, S1 + 0.6, 0.4, 0, 1, 'back.out(2)');
  const voiceChip = win(t, [[S0 + 3.85, S1]], 0.25, 0.25);
  const aS: AS = {
    map,
    card,
    ear: EAR,
    mouth: project(cam, SINGER_MOUTH) as P,
    balloon: Math.max(
      t < S1 + 0.3 ? Math.min(pop(t, S0 + 0.95), tween(t, S1, 0.3, 1, 0, 'power2.in')) : 0,
      t >= S7 + 0.4 ? Math.min(pop(t, S7 + 0.4), tween(t, S7 + 1.75, 0.3, 1, 0, 'power2.in')) : 0,
    ),
    balloonRot: wob(t, S0 + 1.15, 0.9, 5) + wob(t, S7 + 0.6, 0.8, 4),
    wedge: win(t, [[S1 + 0.15, S1 + 1.45]]),
    wedgeAt: WEDGE_AT,
    chips: [
      {p: [WEDGE_AT[0] + 14, WEDGE_AT[1] + 74], text: '보컬 모니터', o: win(t, [[S1 + 0.15, S1 + 1.45]]) > 0 ? Math.min(pop(t, S1 + 0.2), win(t, [[S1 + 0.15, S1 + 1.45]])) : 0},
      {p: [FADER_V[0], FADER_V[1] - 70], text: '목소리', o: voiceChip > 0 ? Math.min(pop(t, S0 + 3.85), voiceChip) : 0},
      {p: [A_BAND[0] + A_BAND[2] / 2, A_BAND[1] - 32], text: '기타·건반', o: t >= S7 + 2.6 ? pop(t, S7 + 2.6) : 0},
    ],
    target: inAny(t, [[S1 + 1.45, S1 + 2.6]])
      ? {r: A_EAR, o: tween(t, S1 + 1.45, 0.2, 0, 1)}
      : inAny(t, [[S5 + 0.6, S5 + 1.8]])
        ? {r: A_MIX, o: tween(t, S5 + 0.6, 0.2, 0, 1)}
        : t >= S7 + 2.6
          ? {r: A_BAND, o: tween(t, S7 + 2.6, 0.2, 0, 1)}
          : undefined,
  };

  // ---------------------------------------------------------------- B 상태
  const bS: BS = {
    map,
    nums: t < S2 ? 0 : tween(t, S2 + 0.3, 1.0, 0, 5, 'none'),
    bandLabel: pop(t, S2 + 5.3),
    names: t < S4 ? [pop(t, S1 + 2.9), pop(t, S1 + 3.3), pop(t, S1 + 3.7)] : [0, 0, 0],
    meter: win(t, [[S4 + 0.9, S5 + 0.2]]),
    meterN: 5 + (3 * (vk - 1)) / 0.6,
    meterBlink: inAny(t, [[S4 + 1.4, S4 + 3.0]]) ? 0.5 + 0.5 * Math.cos(2 * Math.PI * 2.5 * (t - S4 - 1.4)) : 0,
    hole: t >= S4 + 3.6 ? 0.55 + 0.45 * Math.cos(2 * Math.PI * 1.5 * (t - S4 - 3.6)) * (t < S4 + 5.0 ? 1 : 0) : 0,
    notes: t < S4 + 0.4 ? [pop(t, S3 + 12.0), pop(t, S3 + 13.0)] : [0, 0],
  };
  if (t >= S4 + 5.0) bS.hole = 1;

  // ---------------------------------------------------------------- D 상태
  const eqOn = t < S6 ? 1 : tween(t, S6 + 0.4, 0.3, 1, 0, 'power2.in');
  const auxOn = t < S6 ? 0 : tween(t, S6 + 0.7, 0.3, 0, 1, 'power2.out');
  const dS: DS = {
    map,
    title: '보컬 귀에 들리는 소리',
    eq: eqOn,
    gdn,
    kdn,
    press: inAny(t, [[S5 + 4.3, S5 + 5.1]]) ? 'g' : inAny(t, [[S5 + 5.1, S5 + 5.9]]) ? 'k' : null,
    aux: auxOn,
    hx: {v: D_HX.v, g: D_HX.low + (D_HX.g - D_HX.low) * aG, k: D_HX.low + (D_HX.k - D_HX.low) * aK},
    auxPress: inAny(t, [[S6 + 3.3, S6 + 4.0]]) ? 'g' : inAny(t, [[S6 + 4.0, S6 + 4.7]]) ? 'k' : null,
    keep: pop(t, S6 + 1.1),
  };

  // ---------------------------------------------------------------- 손가락
  let finger: [number, number] | null = null;
  let fingerOn = 0;
  const fOn = (ws: [number, number][]) => win(t, ws, 0.25, 0.25);
  if (t < S1) (fingerOn = fOn([[S0 + 3.95, S0 + 5.0]])), (finger = [FADER_V[0] + 4, FADER_V[1] + 4]);
  else if (t >= S5 && t < S6) {
    fingerOn = fOn([[S5 + 4.0, S5 + 5.95]]);
    finger = t < S5 + 5.05 ? eqKnob(EQ_G, gdn) : eqKnob(EQ_K, kdn);
    if (t >= S5 + 5.05 && t < S5 + 5.2) {
      const a = eqKnob(EQ_G, gdn);
      const b = eqKnob(EQ_K, kdn);
      const u = tween(t, S5 + 5.05, 0.15, 0, 1);
      finger = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    }
  } else if (t >= S6 && t < S7) {
    fingerOn = fOn([[S6 + 3.0, S6 + 4.8]]);
    const gx: [number, number] = [dS.hx.g + 22, D_ROWS.g + 8];
    const kx: [number, number] = [dS.hx.k + 22, D_ROWS.k + 8];
    finger = t < S6 + 3.9 ? gx : t < S6 + 4.1 ? [gx[0] + (kx[0] - gx[0]) * tween(t, S6 + 3.9, 0.2, 0, 1), gx[1] + (kx[1] - gx[1]) * tween(t, S6 + 3.9, 0.2, 0, 1)] : kx;
  }
  if (!still) fingerOn = 0;

  // ---------------------------------------------------------------- 딱지 줄(판 안 맨 아래 y 1228~1278). 한 번에 한 줄, 자막과 같은 말은 두지 않는다
  const term = (w: string, rest: string) => (
    <>
      <b>{w}</b>
      {rest}
    </>
  );
  const tagSets: [number, TagItem[]][] = [
    [0, []],
    [S2, []],
    [S2 + 1.9, [[term('대역', ': 소리 높이의 한 구간'), '', S2 + 1.9, tagW(15)]]],
    [S2 + 4.9, []],
    [S3 + 7.2, [[term('마스킹', ': 같은 대역의 큰 소리가 작은 소리를 덮는 것'), 'red', S3 + 7.2, tagW(29)]]],
    [S3 + 8.85, []],
    [S5 + 2.2, [[term('EQ', ': 높이별로 크기를 바꾸는 손잡이'), '', S5 + 2.2, tagW(19)]]],
    [S5 + 6.0, [['채널 EQ는 메인 스피커에도 같이 걸려요', '', S5 + 6.0, tagW(20)]]],
    [S6, [['이번엔 EQ는 평평하게 두고', '', S6, tagW(15)]]],
    [S6 + 1.4, [[term('AUX 샌드', ': 그 모니터로 따로 보내는 양'), '', S6 + 1.4, tagW(22)]]],
    [S6 + 4.5, [['메인 스피커로 가는 양은 그대로', '', S6 + 4.5, tagW(17)]]],
    [S7, []],
  ];
  const [, tags] = pick<TagItem[]>(t, tagSets);
  let tx = 54;
  const tagEls = (tags ?? []).map(([text, kind, at, w], i) => {
    const el = (
      <div key={i} className={'tag ' + kind} style={{left: tx, top: 1228, width: w, transform: `scale(${at > 0 ? pop(t, at) : 1})`}}>
        {text}
      </div>
    );
    tx += w + 16;
    return el;
  });

  // ---------------------------------------------------------------- 자막(나레이션의 요지 두 줄)
  const [capAt, capNode] = pick<React.ReactNode>(t, [
    [0, cap('“제 소리 좀 더 주세요”', <><mark>목소리</mark>부터 올리고 싶죠</>)],
    [S0 + 5.0, cap(<>정말 <mark>올리면</mark></>, '될까요?')],
    [S1, cap('지금 보컬 모니터 소리', <>목소리가 <mark>묻혀요</mark></>)],
    [S2, cap('목소리를 또렷하게 하는 대역', <mark>2~4 kHz</mark>)],
    [S3, cap('기타·건반도 이 대역에서', <><mark>더 크게</mark> 울려요</>)],
    [S3 + 4.33, cap('큰 소리가 같은 대역의 작은 소리를', <>덮어요: <mark>마스킹</mark></>)],
    [S3 + 8.85, cap(<>귀는 <mark>높이별 칸</mark>으로 나눠 듣고</>, '한 칸에선 큰 소리만 들려요')],
    [S4, cap('목소리를 올리면', <><mark>하울링</mark>이 나기 쉬워요</>)],
    [S4 + 3.08, cap('그 전에 악기가', <>자리를 <mark>양보</mark>해요</>)],
    [S5, cap('① 기타·건반 EQ에서', <><mark>2~4 kHz</mark>를 조금 깎아요</>)],
    [S6, cap('② 그 모니터로 보내는', <>기타·건반 <mark>AUX 샌드</mark>를 줄여요</>)],
    [S6 + 5.2, cap('크기로 양보해도', <>목소리가 <mark>또렷해요</mark></>)],
    [S7, cap('“더 주세요”를 받으면', <mark>올리기 전에</mark>)],
    [S7 + 3.0, cap('같은 대역의 악기부터', <><mark>양보</mark>하게 해요</>)],
    [S8, null],
    [S8 + 0.25, cap('궁금한 주제가 있으면', <><mark>댓글</mark>로 남겨 주세요</>)],
  ]);

  const problem = inAny(t, [[S1 + 3.9, S2], [S3 + 3.0, S4 + 3.0]]);
  const qm = t >= S0 + 5.6 && t < S1 + 0.3 ? Math.min(pop(t, S0 + 5.6), tween(t, S1, 0.3, 1, 0)) : 0;
  const QM: P = [FADER_V[0] + 96, FADER_V[1] - 92];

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
            <span className="ok" style={{transform: `scale(${pop(t, S7 + 4.6)})`}}>
              ✓
            </span>
          </div>
        </div>

        {/* 흰 판(그대로 있다)과 그 안에서 오가는 그림 */}
        <div className="panel abs" style={{left: 30, top: 390, width: 1020, height: 900}} />
        <div className="view">
          {/* A: 3D 무대 → 그 위의 2D. 3D는 CSS로 키우지 않고 같은 변환을 카메라(setViewOffset)로 넘긴다. 두 층을 한 묶음으로 옅게 한다 */}
          {aOp > 0 ? (
            <div className="grp" style={{opacity: aOp}}>
              <div className="abs" style={{left: 0, top: 0}}>
                <Stage3D cam={cam} s={stage} zoom={xf ? {a: xf.a1, k: xf.k} : null} />
              </div>
              <div className="pic" style={{transform: xf ? xf.p1 : undefined}}>
                <PicA s={aS} />
              </div>
            </div>
          ) : null}
          {detail === 'b' && detOp > 0 ? (
            <div className="pic" style={{transform: xf?.det, opacity: detOp}}>
              <PicB s={bS} />
            </div>
          ) : null}
          {detail === 'd' && detOp > 0 ? (
            <div className="pic" style={{transform: xf?.det, opacity: detOp}}>
              <PicD s={dS} />
            </div>
          ) : null}
        </div>

        {tagEls}
        {qm > 0 ? (
          <div className="qm" style={{left: QM[0], top: QM[1], transform: `scale(${qm})`}}>
            ?
          </div>
        ) : null}
        {finger && fingerOn > 0 ? <Finger x={finger[0]} y={finger[1]} on={fingerOn} /> : null}
      </div>

      {/* 끝 화면: 계정 이름(사이트 주소 없음). 댓글을 청하는 말은 자막 자리 */}
      {t >= S8 + 0.3 ? (
        <div className="end" style={{opacity: tween(t, S8 + 0.3, 0.3, 0, 1), transform: `translateY(${tween(t, S8 + 0.3, 0.4, 30, 0, 'power2.out')}px)`}}>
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
