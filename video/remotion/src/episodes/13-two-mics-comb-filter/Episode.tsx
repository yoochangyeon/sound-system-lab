import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import * as THREE from 'three';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {Hand} from '../12-dca-keep-balance/Art';
import {CH_X, Comb, type CombS, CombIcon, GRN, INK, LampTag, MiniBox, Mixer, RED, ROWS, Waves, type WaveS, YEL, capY} from './Pics';
import {type Cam, MIC1, MIC2, Speaker3D, mouthAt, project} from './Speaker3D';
import './episode.css';

// 13 양쪽 마이크, 왜 얇아질까요? 기획서·스토리보드: video/episodes/13-two-mics-comb-filter/
// 그림 넷: A 정면(3D 말하는 사람·연설대·구즈넥 둘 + 믹서 조각·「들리는 소리」 칸) → B 위에서(같은 3D를 카메라만 위로 돌려 찍음)
//  → C 파형 → D 빗살 곡선 → A. A ↔ B는 카메라의 각(phi)·배율(k)을 시각 t로 섞는다. B → C, C → D는 「창」(11편 방법), D → A는 D가 「들리는 소리」 칸으로 줄어든다.
// 값 하나에 결과를 묶는다: 2번 페이더 f2 = 「들리는 소리」·D 곡선의 g(s7의 서브 0.5 = −6 dB, 골 깊이 20·log(1 − 0.5) = −6 dB), 고개 돌림 = D 곡선의 τ(입과 두 마이크 거리 차이에서 잰다).
// 모든 값은 시각 t의 식이다. 장면 안 시각은 나레이션의 쉼(silencedetect)에 맞췄고, 시험음은 시간표(toneFrom)에서 잰다.

const A = 'episodes/13-two-mics-comb-filter/assets/';
export const SCRIPT: SceneSpec[] = [
  // 시험음은 일레븐랩스로 만든 말소리에 두 마이크 식을 건 것(tools/make-tone.sh). toneVolume은 톱니파 때와 들리는 크기(약 −22 LUFS)를 맞춘 값
  {id: 's1', voice: A + 'voice/s1.mp3', tone: A + 'tone/one-two-one.wav', toneVolume: 1},
  {id: 's2', voice: A + 'voice/s2.mp3'},
  {id: 's3', voice: A + 'voice/s3.mp3'},
  {id: 's4', voice: A + 'voice/s4.mp3'},
  {id: 's5', voice: A + 'voice/s5.mp3'},
  {id: 's6', voice: A + 'voice/s6.mp3', tone: A + 'tone/sweep.wav', toneVolume: 0.75},
  // s7: 나레이션 → 시험음(둘 같이 → 메인·서브) → D → A와 체크(1.6초). length = 0.25 + 7.28 + 0.2 + 2.45 + 1.6
  {id: 's7', voice: A + 'voice/s7.mp3', tone: A + 'tone/two-mainsub.wav', toneVolume: 1, length: 11.78},
  {id: 's8', voice: A + 'voice/s8.mp3', length: 3.8},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]. 시험음 앞뒤 0.3초에는 두지 않는다
const SFX: [string, number, number][] = [
  ['pop', 0, 0],
  ['click', 1, 0.3],
  ['whoosh', 2, 0.1],
  ['whoosh', 3, 0.1],
  ['whoosh', 4, 0.1],
  ['pop', 5, 0.3],
  ['click', 6, 3.35],
  ['ding', 6, 6.3],
  ['ding', 6, 10.95],
];

type Step = [at: number, dur: number, to: number, ease?: string];
const kf = (t: number, v0: number, steps: Step[]) => steps.reduce((v, [at, dur, to, ease = 'power2.inOut']) => (t < at ? v : tween(t, at, dur, v, to, ease)), v0);
const pop = (t: number, at: number) => (t < at ? 0 : tween(t, at, 0.4, 0.5, 1, 'back.out(2.5)'));
const win = (t: number, ws: [number, number][], up = 0.3) => Math.max(0, ...ws.map(([a, b]) => Math.min(tween(t, a, up, 0, 1, 'power2.out'), tween(t, b, 0.25, 1, 0, 'power2.in'))));
const inAny = (t: number, ws: [number, number][]) => ws.some(([a, b]) => t >= a && t < b);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
function pick<T>(t: number, list: [number, T][]): [number, T | null] {
  let cur: [number, T | null] = [0, null];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}
type Rect = [number, number, number, number];
type XY = [number, number];

// 카메라: A 정면(머리 가운데가 (400, 560)), B 위에서(입이 (530, 760))
const M0 = mouthAt(0);
const CAM_A: Cam = {phi: 18, k: 1, P: [0, 0, 0], sx: 400, sy: 560};
const CAM_B: Cam = {phi: 90, k: 1.45, P: [M0.x, M0.y, M0.z], sx: 530, sy: 760};
// s6 「위에서」 칸(기획 220×220보다 키움: 머리가 도는 것이 보이게)
const IN_R: Rect = [756, 412, 284, 340];
const IN_BOX = {x: 759, y: 452, w: 278, h: 297};
const CAM_IN: Cam = {phi: 90, k: 0.72, P: [0, 0, 90], sx: 898, sy: 600};
const lerpCam = (a: Cam, b: Cam, u: number): Cam => ({
  phi: lerp(a.phi, b.phi, u),
  k: lerp(a.k, b.k, u),
  P: [lerp(a.P[0], b.P[0], u), lerp(a.P[1], b.P[1], u), lerp(a.P[2], b.P[2], u)],
  sx: lerp(a.sx, b.sx, u),
  sy: lerp(a.sy, b.sy, u),
});
/** 화면의 한 자리 cs를 ct로 옮기며 k배(창 넘어가기). 카메라에 곱해 넘기면 3D가 다시 그려져 선이 깨끗하다 */
const zoomCam = (c: Cam, k: number, cs: XY, cc: XY): Cam => ({...c, k: c.k * k, sx: cc[0] + k * (c.sx - cs[0]), sy: cc[1] + k * (c.sy - cs[1])});

// 고개 돌림 ↔ 늦음 τ(ms): 두 마이크까지 거리 차이를 고개 0°일 때 1 ms로 잡는다(기획서 「1 ms 늦으면 500 Hz부터」)
const diff = (turn: number) => {
  const m = mouthAt(turn);
  return MIC2.distanceTo(m) - MIC1.distanceTo(m);
};
const D0 = diff(0);
const TAB = Array.from({length: 321}, (_, i) => -40 + i * 0.25).map((a) => [a, diff(a) / D0] as const);
/** τ가 되게 하는 고개 각(τ는 각이 커질수록 줄어든다) */
function turnFor(tau: number) {
  for (let i = 1; i < TAB.length; i++) {
    const [a0, t0] = TAB[i - 1];
    const [a1, t1] = TAB[i];
    if (tau <= t0 && tau >= t1) return a0 + ((t0 - tau) / (t0 - t1)) * (a1 - a0);
  }
  return tau > 1 ? -40 : 40;
}

const cap = (a: React.ReactNode, b: React.ReactNode) => (
  <>
    <span>{a}</span>
    <span>{b}</span>
  </>
);

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ready = scenes.length === SCRIPT.length;
  // 타임라인은 비워 둔다: 모든 움직임을 t의 식으로 계산한다(12편과 같다)
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e13" ref={scope} />;
  const [S1, S2, S3, S4, S5, S6, S7, S8] = scenes.map((s) => s.from / fps);
  const T1 = scenes[0].toneFrom / fps; // 하나 1.1 → 쉼 0.25 → 둘 1.1 → 쉼 0.25 → 하나 1.1
  const T6 = scenes[5].toneFrom / fps; // 2초, τ 0.3 → 1.5 → 0.3 ms
  const T7 = scenes[6].toneFrom / fps; // 둘 같이 1.1 → 쉼 0.25 → 메인·서브 1.1
  const twoOn = t >= T1 + 1.35 && t < T1 + 2.45;
  const toneA = t >= T1 && t < T1 + 3.8;
  const toneB = t >= T6 && t < T6 + 2.0;
  const sameOn = t >= T7 && t < T7 + 1.1;

  // ── 값 ──
  const f2 = kf(t, 0, [
    [T1 + 1.15, 0.2, 1],
    [T1 + 2.5, 0.2, 0],
    [S2 + 0.3, 0.35, 1],
    [S7 + 3.35, 0.6, 0.5], // 「조금 낮춰」: 서브 = 메인의 절반(−6 dB)
    [T7 - 0.5, 0.3, 1], // 시험음 앞: 같은 크기로
    [T7 + 1.15, 0.2, 0.5], // 쉼 동안: 다시 서브
  ]);
  const held = inAny(t, [[T1 + 1.05, T1 + 1.4], [T1 + 2.4, T1 + 2.75], [S2 + 0.25, S2 + 0.7], [S7 + 3.3, S7 + 4.0], [T7 - 0.55, T7 - 0.15], [T7 + 1.1, T7 + 1.4]]);
  const handOn = win(t, [[S1 + 5.0, S2 + 1.0], [S7 + 2.7, S7 + 4.5], [T7 - 1.1, T7 + 1.9]]); // 서브로 내린 뒤에는 손을 빼서 「1 메인」 이름을 가리지 않는다
  // τ: s6에서 고개를 돌리면 1.0 → 0.62, 시험음 앞에 0.3, 시험음 동안 소리와 같은 식, s7 처음에 1.0으로 돌아온다
  let tau = kf(t, 1, [
    [S6 + 1.0, 1.0, 0.62],
    [S6 + 5.85, 0.5, 0.3],
  ]);
  if (t >= T6 && t < T6 + 2) tau = 0.3 + (1.2 * (1 - Math.cos(Math.PI * (t - T6)))) / 2;
  else if (t >= T6 + 2) tau = kf(t, 0.3, [[S7 + 0.0, 0.6, 1]]);
  const turn = t >= S6 && t < S7 + 0.7 ? turnFor(tau) : 0;
  const mouth = toneA || toneB ? 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 5.5 * t)) : 0.12;
  const life = toneA || toneB ? t : 0.2; // 숨·깜빡임은 소리 낼 때만

  // 넘어가기
  const uAB = kf(t, 0, [[S3 + 0.1, 0.9, 1]]);
  const zBC = kf(t, 0, [[S4 + 0.1, 0.6, 1]]);
  const zCD = kf(t, 0, [[S5 + 0.1, 0.6, 1]]);
  const zDA = kf(t, 0, [[T7 + 2.5, 0.6, 1]]);
  const panelOut = tween(t, S8, 0.35, 0, 1, 'power2.in');
  const inA = t < S3 + 0.1 || t >= T7 + 2.5;

  // 3D 카메라와 그 위의 2D 자리
  const camAB = lerpCam(CAM_A, CAM_B, uAB);
  const pB = (w: THREE.Vector3) => project(CAM_B, w);
  const b1 = pB(MIC1);
  const b2 = pB(MIC2);
  const rBC: Rect = [b1[0] - 190, Math.min(b1[1], b2[1]) - 80, b2[0] - b1[0] + 380, Math.abs(b2[1] - b1[1]) + 160];
  const csBC: XY = [rBC[0] + rBC[2] / 2, rBC[1] + rBC[3] / 2];
  const sBC = 1020 / rBC[2];
  const ct: XY = [540, 840];
  const kBC = sBC ** zBC;
  const ccBC: XY = [lerp(csBC[0], ct[0], zBC), lerp(csBC[1], ct[1], zBC)];
  const cam = t >= S7 ? CAM_A : zBC > 0 ? zoomCam(camAB, kBC, csBC, ccBC) : camAB;
  const P = (w: THREE.Vector3) => project(cam, w);
  const mo = P(M0);
  const m1 = P(MIC1);
  const m2 = P(MIC2);
  const show3D = t < S4 + 0.1 + 0.6 * 0.6 || t >= T7 + 2.5;
  const op3D = t >= S7 ? tween(zDA, 0.3, 0.5, 0, 1) : 1 - tween(zBC, 0.35, 0.25, 0, 1);

  // A의 부품(믹서·「들리는 소리」·케이블): A → B에서 빠지고 D → A에서 돌아온다. 믹서는 s7에 D 위로 솟는다
  const opAparts = t >= S7 ? tween(zDA, 0.4, 0.5, 0, 1) : 1 - tween(uAB, 0, 0.35, 0, 1);
  const mixRise = t < S3 + 0.5 ? 1 : t >= S7 ? tween(t, S7 + 0.3, 0.35, 0, 1, 'back.out(1.4)') : 0;
  const mixOp = t < S7 ? opAparts : 1;
  const miniOp = t >= S7 ? tween(zDA, 0.5, 0.4, 0, 1) : opAparts;

  // 마이크 딱지: A·B는 마이크 머리 옆에 붙고, B → C에서 C의 줄 이름 자리로 옮긴다. D에서는 없다
  const off1: XY = [-236, -27];
  const off2: XY = [62, -27];
  const tagA1: XY = [m1[0] + off1[0], m1[1] + off1[1]];
  const tagA2: XY = [m2[0] + off2[0], m2[1] + off2[1]];
  const tagC1: XY = [54, ROWS[0] - 27];
  const tagC2: XY = [54, ROWS[1] - 27];
  const uT = tween(zBC, 0.1, 0.8, 0, 1, 'power2.inOut');
  const tag1: XY = t >= S7 ? tagA1 : [lerp(tagA1[0], tagC1[0], uT), lerp(tagA1[1], tagC1[1], uT)];
  const tag2: XY = t >= S7 ? tagA2 : [lerp(tagA2[0], tagC2[0], uT), lerp(tagA2[1], tagC2[1], uT)];
  const tagOp = t >= S7 ? tween(zDA, 0.5, 0.4, 0, 1) : 1 - tween(zCD, 0, 0.35, 0, 1);

  // B: 거리 점선 둘, 물결 원 하나(입에서 200 px/s), 닿는 순서대로 딱지 불
  const bOp = Math.min(tween(uAB, 0.75, 0.25, 0, 1), 1 - tween(zBC, 0.3, 0.25, 0, 1));
  const line1 = tween(t, S3 + 1.2, 0.5, 0, 1, 'power2.out');
  const line2 = tween(t, S3 + 2.0, 0.5, 0, 1, 'power2.out');
  const W0 = S3 + 3.45;
  const bm = pB(M0);
  const d1 = Math.hypot(b1[0] - bm[0], b1[1] - bm[1]);
  const d2 = Math.hypot(b2[0] - bm[0], b2[1] - bm[1]);
  const reach1 = W0 + d1 / 200;
  const reach2 = W0 + d2 / 200;
  const wr = (t - W0) * 200;
  const inB = t >= S3 + 0.6 && t < S4;
  const lamp1 = inB ? t >= reach1 : true;
  const lamp2 = inB ? t >= reach2 : f2 > 0.05;

  // C 파형: 음 ①(떨림 한 번 = 늦음) → 음 ②(떨림 반 번 = 늦음)
  const Pw = kf(t, 170, [[S4 + 7.6, 0.5, 340]]);
  const ws: WaveS = {
    P: Pw,
    w1: tween(t, S4 + 0.8, 1.2, 0, 1, 'none'),
    w2: tween(t, S4 + 3.6, 1.0, 0, 1, 'none'),
    w3: tween(t, S4 + 5.4, 1.0, 0, 1, 'none'),
    mark: tween(t, S4 + 4.6, 0.3, 0, 1),
    arrow: tween(t, S4 + 5.2, 0.3, 0, 1),
    label: Pw < 255 ? 1 : 2,
    op: Math.min(tween(zBC, 0.4, 0.25, 0, 1), 1 - tween(zCD, 0.35, 0.25, 0, 1)),
    tf: '',
  };
  {
    const k = kBC;
    const cc = ccBC;
    let tf = `translate(${cc[0] - (k / sBC) * ct[0]}px, ${cc[1] - (k / sBC) * ct[1]}px) scale(${k / sBC})`;
    if (zCD > 0) {
      const s2 = 1020 / 720;
      const k2 = s2 ** zCD;
      const cs2: XY = [600, 950];
      const c2: XY = [lerp(cs2[0], ct[0], zCD), lerp(cs2[1], ct[1], zCD)];
      tf = `translate(${c2[0] - k2 * cs2[0]}px, ${c2[1] - k2 * cs2[1]}px) scale(${k2})`;
    }
    ws.tf = tf;
  }

  // D 빗살 곡선: C의 「섞은 소리」 줄에서 커져 나온다 → s7 끝에 「들리는 소리」 칸으로 줄어든다
  const cs2: XY = [600, 950];
  const s2 = 1020 / 720;
  const k2 = s2 ** zCD;
  const c2: XY = [lerp(cs2[0], ct[0], zCD), lerp(cs2[1], ct[1], zCD)];
  let dTf = `translate(${c2[0] - (k2 / s2) * ct[0]}px, ${c2[1] - (k2 / s2) * ct[1]}px) scale(${k2 / s2})`;
  if (zDA > 0) {
    const e = zDA;
    // D의 0 dB 선(x 90~700, y 600)이 「들리는 소리」 칸의 선(x 790~972, y 545)에 그대로 포개진다
    const sc = lerp(1, 182 / 610, e);
    const c: XY = [lerp(395, 881, e), lerp(600, 545, e)];
    dTf = `translate(${c[0]}px, ${c[1]}px) scale(${sc}) translate(-395px, -600px)`;
  }
  const draw = tween(t, S5 + 1.2, 2.8, 0, 1, 'none');
  const cs: CombS = {
    tau,
    g: t >= S7 ? f2 : 1,
    draw,
    dots: t < S6 + 0.6 ? tween(t, S5 + 0.75, 0.4, 0, 1, 'power2.out') : tween(t, S6 + 0.6, 0.3, 1, 0),
    teeth: draw >= 1 ? 4 : [500, 1500, 2500, 3500].filter((f) => draw * 4000 >= f).length,
    callout: t < S6 + 0.6 ? pop(t, S5 + 7.0) : 0,
    op: Math.min(tween(zCD, 0.4, 0.25, 0, 1), 1 - tween(zDA, 0.6, 0.35, 0, 1)),
    tf: dTf,
  };

  // s6 「위에서」 작은 칸
  const inOp = t < S7 ? pop(t, S6 + 0.3) : tween(t, S7 + 0.1, 0.25, 1, 0);
  const inCam: Cam = CAM_IN;
  const iMo = project(inCam, mouthAt(turn));
  const i1 = project(inCam, MIC1);
  const i2 = project(inCam, MIC2);

  // s7 페이더 이름: 1번 메인, 2번 서브
  const roles: [number, number] = t >= S7 ? [pop(t, S7 + 1.0), pop(t, S7 + 3.9)] : [0, 0];

  // 노란 실선 테두리(지금 말하는 곳)
  const tagW = 176;
  const ptrList: [number, Rect | null][] = [
    [0, null],
    [S1 + 0.5, [tagA1[0] - 10, tagA1[1] - 10, tagW + 20, 74]],
    [S1 + 2.6, [tagA2[0] - 10, tagA2[1] - 10, tagW + 20, 74]],
    [S1 + 4.4, null],
    [S7 + 0.8, [CH_X[0] - 36, 735, 72, 450]],
    [S7 + 2.5, [CH_X[1] - 36, 735, 72, 450]],
    [T7 + 1.6, null],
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

  // 노란 점선 테두리(다음에 커질 자리)
  const rAB: Rect = [m1[0] - 70, mo[1] - 60, m2[0] - m1[0] + 140, Math.max(m1[1], m2[1]) - mo[1] + 120];
  const dashes: [Rect, number][] = [
    [rAB, Math.min(tween(t, S2 + 4.6, 0.3, 0, 1), tween(t, S3 + 0.1, 0.25, 1, 0))],
    [rBC, Math.min(tween(t, S3 + 6.7, 0.3, 0, 1), tween(t, S4 + 0.1, 0.25, 1, 0))],
    [[240, 810, 720, 280], Math.min(tween(t, S4 + 10.3, 0.3, 0, 1), tween(t, S5 + 0.1, 0.25, 1, 0))],
    [[770, 420, 220, 220], Math.min(tween(t, T7 + 2.05, 0.3, 0, 1), tween(t, T7 + 2.55, 0.25, 1, 0))],
  ];

  // 딱지 줄(판 안 맨 아래 y 1204)
  type Tag = [React.ReactNode, string?];
  const [tgAt, tg] = pick<Tag | null>(t, [
    [S2 + 1.5, ['얇아져요', 'red']],
    [S3, null],
    [S3 + 5.4, ['34 cm 더 멀면 → 1 ms 늦게 닿아요']],
    [S4, null],
    [S4 + 0.9, [<><b>파형</b> = 소리가 떨리는 모양을 그린 선</>]],
    [S4 + 6.6, ['커져요', 'green']],
    [S4 + 7.6, null],
    [S4 + 9.7, ['지워져요', 'red']],
    [S5, null],
    [S5 + 6.1, [<><CombIcon /><b>콤 필터</b> = 빗살처럼 파이는 소리</>]],
    [S6, null],
    [S6 + 4.3, ['깎이는 자리가 움직여요', 'red']],
    [S7, null],
    [S7 + 5.5, ['서브를 6 dB 낮추면 → 덜 지워져요', 'green']],
    [T7 - 0.75, null],
  ]);
  const fakeOp = win(t, [[S1 + 4.6, T1 + 3.8], [T6 - 0.4, T6 + 2.0], [T7 - 0.6, T7 + 2.45]]);
  // 시험음의 차례 칩: s1 하나 → 둘 같이 → 하나, s7 둘 같이 → 메인·서브
  const chips =
    t < S3
      ? [
          {txt: '하나', at: S1 + 1.9, on: t >= T1 && t < T1 + 1.25 ? 'on' : ''},
          {txt: '둘 같이', at: S1 + 2.5, on: twoOn ? 'red' : ''},
          {txt: '다시 하나', at: S1 + 3.2, on: t >= T1 + 2.6 && t < T1 + 3.8 ? 'on' : ''},
        ]
      : [
          {txt: '둘 같이', at: T7 - 0.6, on: sameOn ? 'red' : ''},
          {txt: '메인·서브', at: T7 - 0.4, on: t >= T7 + 1.35 && t < T7 + 2.45 ? 'on' : ''},
        ];
  const chipsOut = t < S3 ? tween(t, S2 + 0.1, 0.25, 1, 0) : t >= S7 ? tween(t, T7 + 2.5, 0.25, 1, 0) : 0;

  const [capAt, capNode] = pick<React.ReactNode>(t, [
    [0, cap('연설대 양쪽 마이크를', <><mark>하나씩, 둘 같이</mark> 들어 봐요</>)],
    [T1 - 0.2, cap(<>하나 → <mark>둘 같이</mark> → 다시 하나</>, 'AI 목소리에 늦은 소리를 섞었어요')],
    [S2, cap('둘을 같이 켜면', <>속이 빈 것처럼 <mark>얇아져요</mark></>)],
    [S2 + 3.7, cap('마이크가 둘인데', <><mark>왜</mark> 더 얇아질까요?</>)],
    [S3, cap('입에서 두 마이크까지', <><mark>거리</mark>가 조금 달라요</>)],
    [S3 + 3.4, cap('먼 마이크에는', <>같은 목소리가 <mark>늦게</mark> 닿아요</>)],
    [S4, cap(<><mark>파형</mark>: 소리가 떨리는</>, '모양을 그린 선')],
    [S4 + 4.5, cap('마루끼리 만나면', <><mark>커져요</mark></>)],
    [S4 + 7.55, cap('마루와 골이 만나면', <><mark>지워져요</mark></>)],
    [S5, cap('지워진 자리가', <><mark>빗살</mark>처럼 줄지어 생겨요</>)],
    [S5 + 6.1, cap('이것을', <><mark>콤 필터</mark>라고 해요</>)],
    [S6, cap('고개를 돌리면', <><mark>거리 차이</mark>가 바뀌어요</>)],
    [S6 + 4.2, cap('깎이는 자리가 움직여', <>소리가 <mark>휙휙</mark> 바뀌어요</>)],
    [S7, cap('한쪽은', <><mark>메인</mark>으로 두고</>)],
    [S7 + 2.45, cap('다른 쪽은 조금 낮춰', <><mark>서브</mark>로 두세요</>)],
    [S7 + 5.4, cap('크기가 다르면', <>덜 <mark>지워져요</mark></>)],
    [T7 - 0.2, cap(<>둘 같이 → <mark>메인·서브</mark></>, 'AI 목소리에 늦은 소리를 섞었어요')],
    [S8, null],
    [S8 + 0.4, cap('궁금한 주제가 있으면', <><mark>댓글</mark>로 남겨 주세요</>)],
  ]);

  const problem = twoOn || sameOn || (t >= S2 && t < S3) || (t >= S4 + 7.6 && t < S7 + 3.6);
  const titleOp = 1 - panelOut;

  // 시험음 동안 마이크 머리의 먹색 동심원(A). 마이크 2는 「둘 같이」 동안만
  const ring = (c: XY, a: number, b: number, key: string) => {
    if (t < a || t >= b) return null;
    const fr = ((t - a) / 0.6) % 1;
    return <circle key={key} cx={c[0]} cy={c[1]} r={28 + 90 * fr} fill="none" stroke={INK} strokeWidth={4} opacity={1 - fr} />;
  };

  return (
    <div className="ep aa e13" ref={scope}>
      <Defs />

      <div id="title" style={{opacity: titleOp}}>
        <div className="lab">
          <span id="tdot" style={{background: problem ? RED : YEL}} />
          연설대 마이크 둘 · 콤 필터
        </div>
        <div className="q">
          <span>
            <span className="u">양쪽 마이크</span>, 왜 얇아질까요?
          </span>
          <span className="ok" style={{transform: `scale(${pop(t, T7 + 3.2)})`}}>
            ✓
          </span>
        </div>
      </div>

      {panelOut < 1 ? (
        <div className="fold" style={{transform: `scaleY(${1 - panelOut})`, opacity: 1 - panelOut * 0.6}}>
          <div className="panel" />
          <div className="pclip">
            <div className="pin">
              {/* A의 케이블(연설대 → 믹서), 바닥에 붙은 것이라 그림자 없음 */}
              {opAparts > 0 ? (
                <svg className="layer" width={1080} height={1920} style={{opacity: opAparts}}>
                  {[1130, 1156].map((y, i) => (
                    <path key={y} d={`M640 ${y} C 690 ${y + 18}, 720 ${y + 18}, 772 ${y - 20 + i * 10}`} stroke="#4b5058" strokeWidth={7} fill="none" strokeLinecap="round" />
                  ))}
                </svg>
              ) : null}

              {show3D && op3D > 0 ? (
                <div className="layer" style={{opacity: op3D}}>
                  <Speaker3D t={life} cam={cam} mouth={mouth} />
                </div>
              ) : null}

              {/* A·B 위의 2D: 동심원, 거리 점선, 물결 원, 입 점 */}
              <svg className="layer" width={1080} height={1920}>
                {inA && t < S3 ? [ring(m1, T1, T1 + 3.8, 'r1'), ring(m2, T1 + 1.35, T1 + 2.45, 'r2')] : null}
                {bOp > 0 ? (
                  <g opacity={bOp}>
                    <line x1={mo[0]} y1={mo[1]} x2={lerp(mo[0], m1[0], line1)} y2={lerp(mo[1], m1[1], line1)} stroke={GRN} strokeWidth={6} strokeDasharray="14 10" />
                    <line x1={mo[0]} y1={mo[1]} x2={lerp(mo[0], m2[0], line2)} y2={lerp(mo[1], m2[1], line2)} stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
                    {wr > 0 && wr < d2 + 90 ? <circle cx={mo[0]} cy={mo[1]} r={wr} fill="none" stroke={INK} strokeWidth={5} opacity={wr < d2 ? 1 : 1 - (wr - d2) / 90} /> : null}
                    <circle cx={mo[0]} cy={mo[1]} r={13} fill={RED} stroke="#fff" strokeWidth={4} />
                  </g>
                ) : null}
              </svg>
              {bOp > 0 ? (
                <>
                  <div className="ftitle" style={{left: 70, top: 408, opacity: bOp}}>
                    위에서 본 모습
                  </div>
                  {line1 > 0.6 ? (
                    <div className="flab pill" style={{left: lerp(mo[0], m1[0], 0.5) - 190, top: lerp(mo[1], m1[1], 0.5) - 30, opacity: bOp, transform: `scale(${pop(t, S3 + 1.5)})`}}>
                      가까워요
                    </div>
                  ) : null}
                  {line2 > 0.6 ? (
                    <div className="flab pill" style={{left: lerp(mo[0], m2[0], 0.5) + 40, top: lerp(mo[1], m2[1], 0.5) - 40, opacity: bOp, transform: `scale(${pop(t, S3 + 2.3)})`}}>
                      멀어요
                    </div>
                  ) : null}
                  {t >= reach1 ? (
                    <div className="tag green" style={{left: tag1[0], top: tag1[1] + 70, opacity: bOp, transform: `scale(${pop(t, reach1)})`}}>
                      먼저
                    </div>
                  ) : null}
                  {t >= reach2 ? (
                    <div className="tag red" style={{left: tag2[0], top: tag2[1] + 70, opacity: bOp, transform: `scale(${pop(t, reach2)})`}}>
                      늦게
                    </div>
                  ) : null}
                </>
              ) : null}

              {/* C 파형, D 빗살 곡선 */}
              {ws.op > 0 ? <Waves s={ws} /> : null}
              {cs.op > 0 ? <Comb s={cs} /> : null}

              {/* 믹서 조각과 「들리는 소리」 칸 */}
              {mixOp > 0 && mixRise > 0 ? (
                <div className="layer" style={{opacity: mixOp}}>
                  <Mixer f={[1, f2]} held={held} rise={mixRise} roles={roles} />
                </div>
              ) : null}
              {miniOp > 0 && (inA || t < S3 + 1.0) ? <MiniBox g={f2} op={miniOp} /> : null}

              {/* s6 「위에서」 작은 칸: 같은 3D를 위에서. 고개가 돌면 같은 순간 D의 빗살이 미끄러진다 */}
              {inOp > 0 ? (
                <div className="layer" style={{opacity: Math.min(1, inOp)}}>
                  <div className="inset" style={{left: IN_R[0], top: IN_R[1], width: IN_R[2], height: IN_R[3], transform: `scale(${Math.min(1, inOp)})`}}>
                    <div className="mtitle">위에서</div>
                  </div>
                  <Speaker3D t={toneB ? t : 0.2} cam={inCam} turn={turn} mouth={mouth} box={IN_BOX} />
                  <svg className="layer" width={1080} height={1920}>
                    <line x1={iMo[0]} y1={iMo[1]} x2={i1[0]} y2={i1[1]} stroke={GRN} strokeWidth={5} strokeDasharray="10 7" />
                    <line x1={iMo[0]} y1={iMo[1]} x2={i2[0]} y2={i2[1]} stroke={RED} strokeWidth={5} strokeDasharray="10 7" />
                    <circle cx={iMo[0]} cy={iMo[1]} r={10} fill={RED} stroke="#fff" strokeWidth={3} />
                  </svg>
                </div>
              ) : null}

              {/* 마이크 딱지(불 = 그 채널이 켜졌는가) */}
              {tagOp > 0 && t < S5 + 0.4 ? (
                <>
                  <LampTag x={tag1[0]} y={tag1[1]} text="마이크 1" on={lamp1} op={tagOp} />
                  <LampTag x={tag2[0]} y={tag2[1]} text="마이크 2" on={lamp2} op={tagOp} />
                </>
              ) : null}
              {tagOp > 0 && t >= S7 ? (
                <>
                  <LampTag x={tag1[0]} y={tag1[1]} text="마이크 1" on={true} op={tagOp} />
                  <LampTag x={tag2[0]} y={tag2[1]} text="마이크 2" on={f2 > 0.5} op={tagOp} />
                </>
              ) : null}

              {/* 물음표(s2 질문) */}
              {t >= S2 + 3.9 && t < S3 + 0.3 ? (
                <div className="qmark" style={{left: 610, top: 440, transform: `scale(${pop(t, S2 + 3.9)})`, opacity: tween(t, S3 + 0.05, 0.25, 1, 0)}}>
                  ?
                </div>
              ) : null}

              <Hand x={CH_X[1]} y={capY(f2) + 4} on={handOn} down={held} />

              {dashes.map(([r, o], i) =>
                o > 0 ? <div key={i} className="dash7" style={{left: r[0], top: r[1], width: r[2], height: r[3], opacity: o}} /> : null,
              )}
              {ptr && ptrOp > 0 ? <div className="ring7" style={{left: ptr[0], top: ptr[1], width: ptr[2], height: ptr[3], opacity: ptrOp}} /> : null}

              {chipsOut > 0 && t >= chips[0].at ? (
                <div className="chips" style={{opacity: chipsOut}}>
                  {chips.map((c, i) =>
                    t >= c.at ? (
                      <div key={i} className={'chip ' + c.on} style={{transform: `scale(${pop(t, c.at) * (c.on ? 1.08 : 1)})`}}>
                        {c.txt}
                      </div>
                    ) : null,
                  )}
                </div>
              ) : null}
              {tg ? (
                <div className={'tag ' + (tg[1] ?? '')} style={{left: 54, top: 1204, transform: `scale(${pop(t, tgAt)})`}}>
                  {tg[0]}
                </div>
              ) : null}
              {fakeOp > 0 ? (
                <div className="tag soft" style={{left: 574, top: 1204, opacity: fakeOp}}>
                  AI로 만든 목소리
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {t >= S8 + 0.1 ? (
        <div className="acct" style={{opacity: tween(t, S8 + 0.1, 0.3, 0, 1), transform: `translateY(${tween(t, S8 + 0.1, 0.4, 30, 0, 'power2.out')}px)`}}>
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
      {SFX.map(([nm, sc0, at], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${nm}.mp3`)} from={scenes[sc0].from + Math.round(at * fps)} />
      ))}
    </div>
  );
};
