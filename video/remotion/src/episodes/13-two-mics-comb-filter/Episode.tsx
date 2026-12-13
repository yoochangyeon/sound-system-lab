import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import * as THREE from 'three';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {Hand} from '../12-dca-keep-balance/Art';
import {CH_X, Comb, type CombS, CombIcon, GRN, INK, LampTag, MiniBox, Mixer, RED, Steps, type StepS, YEL, capY} from './Pics';
import {type Cam, MIC1, MIC2, Speaker3D, mouthAt, project} from './Speaker3D';
import './episode.css';

// 13 양쪽 마이크, 왜 얇아질까요? 기획서·스토리보드: video/episodes/13-two-mics-comb-filter/
// 그림: A 정면(3D 말하는 사람·연설대·구즈넥 둘 + 믹서 조각·「들리는 소리」 칸) → B 위에서(같은 3D를 카메라만 위로 돌려 찍음)
//  → C1 떨림과 파형 → C2 더하기 → C3 박자 → D 빗살 곡선 → A(고침 3: 원리를 네 단계 거리·파형·더하기·박자로).
//  A ↔ B는 카메라의 각(phi)·배율(k)을 시각 t로 섞는다. B → C1, C3 → D는 「창」(11편 방법), C1 → C2 → C3는 한 그림 안의 모양 바꾸기(12편), D → A는 D가 「들리는 소리」 칸으로 줄어든다.
// 값 하나에 결과를 묶는다: 2번 페이더 f2 = 「들리는 소리」·D 곡선의 g(s9의 서브 0.5 = −6 dB, 골 깊이 20·log(1 − 0.5) = −6 dB), 고개 돌림 = D 곡선의 τ(입과 두 마이크 거리 차이에서 잰다).
// 모든 값은 시각 t의 식이다. 장면 안 시각은 나레이션의 쉼(silencedetect)에 맞췄고, 시험음은 시간표(toneFrom)에서 잰다.

const A = 'episodes/13-two-mics-comb-filter/assets/';
export const SCRIPT: SceneSpec[] = [
  // 시험음은 일레븐랩스로 만든 말소리에 두 마이크 식을 건 것(tools/make-tone.sh). toneVolume은 톱니파 때와 들리는 크기(약 −22 LUFS)를 맞춘 값
  {id: 's1', voice: A + 'voice/s1.mp3', tone: A + 'tone/one-two-one.wav', toneVolume: 1},
  {id: 's2', voice: A + 'voice/s2.mp3'},
  {id: 's3', voice: A + 'voice/s3.mp3'},
  // s4~s7(고침 3 새 녹음): length = 0.25 + 말 끝(silencedetect, 파일 끝의 쉼 0.17~0.34초는 다음 장면 앞 여유와 겹친다) + 0.35. 90초 안에 두려고
  {id: 's4', voice: A + 'voice/s4.mp3', length: 9.15},
  {id: 's5', voice: A + 'voice/s5.mp3', length: 8.86},
  {id: 's6', voice: A + 'voice/s6.mp3', length: 12.46},
  {id: 's7', voice: A + 'voice/s7.mp3', length: 12.35},
  // s8: 시험음 B를 뺐다(고침 3). 말 6.08초 + 머리가 한 번 더 흔들리고 멈출 시간. 기획서대로 90초를 넘어 7.4 → 6.8
  {id: 's8', voice: A + 'voice/s8.mp3', length: 6.8},
  // s9: 나레이션 → 시험음(둘 같이 → 메인·서브) → D → A와 체크. length = 0.25 + 7.28 + 0.2 + 2.45 + 1.0(기획서대로 끝 여유 1.6 → 1.0)
  {id: 's9', voice: A + 'voice/s9.mp3', tone: A + 'tone/two-mainsub.wav', toneVolume: 1, length: 11.18},
  {id: 's10', voice: A + 'voice/s10.mp3', length: 3.8},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]. 시험음 앞뒤 0.3초에는 두지 않는다
const SFX: [string, number, number][] = [
  ['pop', 0, 0],
  ['click', 1, 0.3],
  ['whoosh', 2, 0.1],
  ['whoosh', 3, 0.1],
  ['pop', 4, 2.0],
  ['whoosh', 6, 0.1],
  ['pop', 7, 0.3],
  ['click', 8, 3.35],
  ['ding', 8, 6.3],
  ['ding', 8, 10.75],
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
// s8 「위에서」 칸(기획 220×220보다 키움: 머리가 도는 것이 보이게)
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

const cap = (a: React.ReactNode, b: React.ReactNode, step = 0) => (
  <>
    <span>
      {step ? <i className="step">{step}</i> : null}
      {a}
    </span>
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
  const [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10] = scenes.map((s) => s.from / fps);
  const T1 = scenes[0].toneFrom / fps; // 하나 1.1 → 쉼 0.25 → 둘 1.1 → 쉼 0.25 → 하나 1.1
  const T9 = scenes[8].toneFrom / fps; // 둘 같이 1.1 → 쉼 0.25 → 메인·서브 1.1
  const twoOn = t >= T1 + 1.35 && t < T1 + 2.45;
  const toneA = t >= T1 && t < T1 + 3.8;
  const sameOn = t >= T9 && t < T9 + 1.1;

  // ── 값 ──
  const f2 = kf(t, 0, [
    [T1 + 1.15, 0.2, 1],
    [T1 + 2.5, 0.2, 0],
    [S2 + 0.3, 0.35, 1],
    [S9 + 3.35, 0.6, 0.5], // 「조금 낮춰」: 서브 = 메인의 절반(−6 dB)
    [T9 - 0.5, 0.3, 1], // 시험음 앞: 같은 크기로
    [T9 + 1.15, 0.2, 0.5], // 쉼 동안: 다시 서브
  ]);
  const held = inAny(t, [[T1 + 1.05, T1 + 1.4], [T1 + 2.4, T1 + 2.75], [S2 + 0.25, S2 + 0.7], [S9 + 3.3, S9 + 4.0], [T9 - 0.55, T9 - 0.15], [T9 + 1.1, T9 + 1.4]]);
  const handOn = win(t, [[S1 + 5.0, S2 + 1.0], [S9 + 2.7, S9 + 4.5], [T9 - 1.1, T9 + 1.9]]); // 서브로 내린 뒤에는 손을 빼서 「1 메인」 이름을 가리지 않는다
  // τ: s8에서 고개를 돌리면 1.0 → 0.62, 한 번 더 흔들려(→ 1.45) 1.0에서 멈춘다(시험음 B를 뺀 자리, 고침 3)
  const tau = kf(t, 1, [
    [S8 + 1.0, 1.0, 0.62],
    [S8 + 4.4, 0.8, 1.45],
    [S8 + 5.2, 0.8, 1.0],
  ]);
  const turn = t >= S8 && t < S9 + 0.7 ? turnFor(tau) : 0;
  const mouth = toneA ? 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 5.5 * t)) : 0.12;
  const life = toneA ? t : 0.2; // 숨·깜빡임은 소리 낼 때만

  // 넘어가기
  const uAB = kf(t, 0, [[S3 + 0.1, 0.9, 1]]);
  const zBC = kf(t, 0, [[S4 + 0.1, 0.6, 1]]);
  const m12 = kf(t, 0, [[S5 + 0.05, 0.5, 1]]);
  const m23 = kf(t, 0, [[S6 + 0.05, 0.6, 1]]);
  const zCD = kf(t, 0, [[S7 + 0.1, 0.6, 1]]);
  const zDA = kf(t, 0, [[T9 + 2.5, 0.6, 1]]);
  const panelOut = tween(t, S10, 0.35, 0, 1, 'power2.in');
  const inA = t < S3 + 0.1 || t >= T9 + 2.5;

  // 3D 카메라와 그 위의 2D 자리
  const camAB = lerpCam(CAM_A, CAM_B, uAB);
  const pB = (w: THREE.Vector3) => project(CAM_B, w);
  const b1 = pB(MIC1);
  const bm = pB(M0);
  // B → C1: 「입 → 마이크 1로 가는 길」이 커져 C1 위쪽의 「공기의 떨림」 줄이 된다(고침 3. 전에는 두 마이크를 둘렀다)
  const rBC: Rect = [Math.min(b1[0], bm[0]) - 70, Math.min(b1[1], bm[1]) - 60, Math.abs(b1[0] - bm[0]) + 140, Math.abs(b1[1] - bm[1]) + 120];
  const csBC: XY = [rBC[0] + rBC[2] / 2, rBC[1] + rBC[3] / 2];
  const sBC = 1020 / rBC[2];
  const ct: XY = [540, 840];
  const kBC = sBC ** zBC;
  const ccBC: XY = [lerp(csBC[0], ct[0], zBC), lerp(csBC[1], ct[1], zBC)];
  const cam = t >= S9 ? CAM_A : zBC > 0 ? zoomCam(camAB, kBC, csBC, ccBC) : camAB;
  const P = (w: THREE.Vector3) => project(cam, w);
  const mo = P(M0);
  const m1 = P(MIC1);
  const m2 = P(MIC2);
  const show3D = t < S4 + 0.1 + 0.6 * 0.6 || t >= T9 + 2.5;
  const op3D = t >= S9 ? tween(zDA, 0.3, 0.5, 0, 1) : 1 - tween(zBC, 0.35, 0.25, 0, 1);

  // A의 부품(믹서·「들리는 소리」·케이블): A → B에서 빠지고 D → A에서 돌아온다. 믹서는 s9에 D 위로 솟는다
  const opAparts = t >= S9 ? tween(zDA, 0.4, 0.5, 0, 1) : 1 - tween(uAB, 0, 0.35, 0, 1);
  const mixRise = t < S3 + 0.5 ? 1 : t >= S9 ? tween(t, S9 + 0.3, 0.35, 0, 1, 'back.out(1.4)') : 0;
  const mixOp = t < S9 ? opAparts : 1;
  const miniOp = t >= S9 ? tween(zDA, 0.5, 0.4, 0, 1) : opAparts;

  // 마이크 딱지: A·B는 마이크 머리 옆에 붙고, B → C1에서 C의 줄 이름 자리로 옮긴다(C1은 마이크 1만). C1 → C2 → C3에서 줄을 따라간다. D에서는 없다
  const off1: XY = [-236, -27];
  const off2: XY = [62, -27];
  const tagA1: XY = [m1[0] + off1[0], m1[1] + off1[1]];
  const tagA2: XY = [m2[0] + off2[0], m2[1] + off2[1]];
  const lerp2 = (a: XY, b: XY, u: number): XY => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  const tagC1 = lerp2(lerp2([54, 1033], [54, 553], m12), [54, 583], m23);
  const tagC2 = lerp2([54, 733], [54, 773], m23);
  const uT = tween(zBC, 0.1, 0.8, 0, 1, 'power2.inOut');
  const tag1: XY = t >= S9 ? tagA1 : lerp2(tagA1, tagC1, uT);
  const tag2: XY = t >= S9 ? tagA2 : lerp2(tagA2, tagC2, uT);
  const tagOp = t >= S9 ? tween(zDA, 0.5, 0.4, 0, 1) : 1 - tween(zCD, 0, 0.35, 0, 1);
  const tag2Op = t >= S9 ? tagOp : t < S5 ? tagOp * (1 - Math.min(1, uT * 2.5)) : tagOp * tween(t, S5 + 0.6, 0.3, 0, 1);

  // B: 거리 점선 둘, 물결 원 하나(입에서 200 px/s), 닿는 순서대로 딱지 불
  const bOp = Math.min(tween(uAB, 0.75, 0.25, 0, 1), 1 - tween(zBC, 0.3, 0.25, 0, 1));
  const line1 = tween(t, S3 + 1.2, 0.5, 0, 1, 'power2.out');
  const line2 = tween(t, S3 + 2.0, 0.5, 0, 1, 'power2.out');
  const W0 = S3 + 3.45;
  const b2 = pB(MIC2);
  const d1 = Math.hypot(b1[0] - bm[0], b1[1] - bm[1]);
  const d2 = Math.hypot(b2[0] - bm[0], b2[1] - bm[1]);
  const reach1 = W0 + d1 / 200;
  const reach2 = W0 + d2 / 200;
  const wr = (t - W0) * 200;
  const inB = t >= S3 + 0.6 && t < S4;
  const lamp1 = inB ? t >= reach1 : true;
  const lamp2 = inB ? t >= reach2 : f2 > 0.05;

  // C 파형 2~4단계: 시각은 새 녹음의 문장 쉼(silencedetect)에 맞췄다. s4 문장 0.25·2.45·5.11·7.38, s5 0.25·3.13·6.28, s6 0.25·2.54·5.06·7.35·9.84
  const beats = (at: number, n: number) => Array.from({length: n}, (_, k) => pop(t, at + 0.15 * k));
  const loOn = t >= S6 + 5.1;
  const ws: StepS = {
    op: Math.min(tween(zBC, 0.4, 0.25, 0, 1), 1 - tween(zCD, 0.25, 0.25, 0, 1)), // C3 → D: C가 먼저 걷히고(0.25~0.5) D가 뒤에 나온다(0.4~0.65). 같이 보이는 것은 0.1쯤(11편에서 배운 것)
    tf: '',
    m12,
    m23,
    shift: tween(t, S4 + 0.8, 1.2, 0, 40, 'power1.inOut'),
    draw1: tween(t, S4 + 2.3, 1.6, 0, 1, 'none'),
    crest: [pop(t, S4 + 5.5), pop(t, S4 + 6.0)],
    trough: [pop(t, S4 + 7.45), pop(t, S4 + 7.9)],
    w2: tween(t, S5 + 0.7, 0.9, 0, 1, 'none'),
    off: kf(t, 170, [[S5 + 6.35, 0.6, 255]]),
    w3: tween(t, S5 + 3.8, 0.9, 0, 1, 'none'),
    mark: t < S6 ? win(t, [[S5 + 3.35, S5 + 6.2], [S5 + 7.2, S6 + 0.05]]) : 0,
    plus: pop(t, S5 + 2.0),
    slide: win(t, [[S5 + 6.3, S5 + 7.05]], 0.15),
    beatHi: beats(S6 + 0.9, 4),
    legend: loOn ? 0 : pop(t, S6 + 1.6),
    labHi: pop(t, S6 + 3.9),
    lo1: tween(t, S6 + 5.1, 0.4, 0, 1, 'none'),
    lo2: tween(t, S6 + 5.5, 0.4, 0, 1, 'none'),
    braceMove: tween(t, S6 + 5.95, 0.35, 0, 1, 'power2.inOut'),
    beatLo: beats(S6 + 6.35, 2),
    labLo: pop(t, S6 + 6.45),
    sumHi: tween(t, S6 + 7.45, 0.7, 0, 1, 'none'),
    sumLo: tween(t, S6 + 9.9, 0.6, 0, 1, 'none'),
    chipHi: pop(t, S6 + 8.4),
    chipLo: pop(t, S6 + 10.7),
  };
  // C3 → D: 두 「섞은 소리」 줄 자리(노란 점선 테두리)가 커진다
  const DASH_CD: Rect = [240, 885, 730, 270];
  const cs2: XY = [DASH_CD[0] + DASH_CD[2] / 2, DASH_CD[1] + DASH_CD[3] / 2];
  const s2 = 1020 / DASH_CD[2];
  const k2 = s2 ** zCD;
  const c2: XY = [lerp(cs2[0], ct[0], zCD), lerp(cs2[1], ct[1], zCD)];
  ws.tf =
    zCD > 0
      ? `translate(${c2[0] - k2 * cs2[0]}px, ${c2[1] - k2 * cs2[1]}px) scale(${k2})`
      : `translate(${ccBC[0] - (kBC / sBC) * ct[0]}px, ${ccBC[1] - (kBC / sBC) * ct[1]}px) scale(${kBC / sBC})`;

  // D 빗살 곡선: C3의 「섞은 소리」 줄에서 커져 나온다 → s9 끝에 「들리는 소리」 칸으로 줄어든다. s7 문장 0.25·2.87·6.42·9.6
  let dTf = `translate(${c2[0] - (k2 / s2) * ct[0]}px, ${c2[1] - (k2 / s2) * ct[1]}px) scale(${k2 / s2})`;
  if (zDA > 0) {
    const e = zDA;
    // D의 0 dB 선(x 90~700, y 600)이 「들리는 소리」 칸의 선(x 790~972, y 545)에 그대로 포개진다
    const sc = lerp(1, 182 / 610, e);
    const c: XY = [lerp(395, 881, e), lerp(600, 545, e)];
    dTf = `translate(${c[0]}px, ${c[1]}px) scale(${sc}) translate(-395px, -600px)`;
  }
  const draw = tween(t, S7 + 0.9, 2.8, 0, 1, 'none');
  const teethOut = 1 - tween(t, S7 + 6.4, 0.25, 0, 1);
  const teethBack = tween(t, S7 + 9.7, 0.3, 0, 1);
  const cs: CombS = {
    tau,
    g: t >= S9 ? f2 : 1,
    draw,
    dots: t < S7 + 3.7 ? tween(t, S7 + 0.75, 0.4, 0, 1, 'power2.out') : tween(t, S7 + 3.7, 0.3, 1, 0),
    teeth: t < S7 + 9.7 ? beats(S7 + 3.8, 4).map((v) => v * teethOut) : [teethBack],
    teethLab: t < S7 + 9.7 ? teethOut : 0,
    callout: t < S7 + 6.4 ? pop(t, S7 + 5.0) * teethOut : 0,
    comb: t < S7 + 9.55 ? tween(t, S7 + 6.5, 0.5, 0, 1, 'power2.out') : tween(t, S7 + 9.55, 0.25, 1, 0),
    fill: t < S8 ? tween(t, S7 + 9.7, 0.4, 0, 1) : tween(t, S8, 0.3, 1, 0),
    lost: t < S8 ? pop(t, S7 + 10.2) : 0,
    op: Math.min(tween(zCD, 0.4, 0.25, 0, 1), 1 - tween(zDA, 0.6, 0.35, 0, 1)),
    tf: dTf,
  };

  // s8 「위에서」 작은 칸
  const inOp = t < S9 ? pop(t, S8 + 0.3) : tween(t, S9 + 0.1, 0.25, 1, 0);
  const inCam: Cam = CAM_IN;
  const iMo = project(inCam, mouthAt(turn));
  const i1 = project(inCam, MIC1);
  const i2 = project(inCam, MIC2);

  // s9 페이더 이름: 1번 메인, 2번 서브
  const roles: [number, number] = t >= S9 ? [pop(t, S9 + 1.0), pop(t, S9 + 3.9)] : [0, 0];

  // 노란 실선 테두리(지금 말하는 곳)
  const tagW = 176;
  const ptrList: [number, Rect | null][] = [
    [0, null],
    [S1 + 0.5, [tagA1[0] - 10, tagA1[1] - 10, tagW + 20, 74]],
    [S1 + 2.6, [tagA2[0] - 10, tagA2[1] - 10, tagW + 20, 74]],
    [S1 + 4.4, null],
    [S6 + 2.7, [244, 694, 132, 52]], // 왼쪽 「늦음」 꺾쇠
    [S6 + 5.85, null], // 꺾쇠가 글자 위로 넘어가는 동안은 테두리를 걷었다가
    [S6 + 6.3, [614, 694, 132, 52]], // 오른쪽 칸에 앉은 꺾쇠에 다시 두른다
    [S6 + 7.3, null],
    [S9 + 0.8, [CH_X[0] - 36, 735, 72, 450]],
    [S9 + 2.5, [CH_X[1] - 36, 735, 72, 450]],
    [T9 + 1.6, null],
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
    [DASH_CD, Math.min(tween(t, S6 + 11.4, 0.3, 0, 1), tween(t, S7 + 0.1, 0.25, 1, 0))],
    [[770, 420, 220, 220], Math.min(tween(t, T9 + 2.05, 0.3, 0, 1), tween(t, T9 + 2.55, 0.25, 1, 0))],
  ];

  // 딱지 줄(판 안 맨 아래 y 1204). C3의 두 칸 딱지는 Steps가 그린다
  type Tag = [React.ReactNode, string?];
  const [tgAt, tg] = pick<Tag | null>(t, [
    [S2 + 1.5, ['얇아져요', 'red']],
    [S3, null],
    [S3 + 5.4, ['34 cm 더 멀면 → 1 ms 늦게 닿아요']],
    [S4, null],
    [S4 + 3.4, [<><b>파형</b>: 소리의 떨림을 그린 선</>]],
    [S5, null],
    [S5 + 5.0, ['마루 + 마루 → 커져요', 'green']],
    [S5 + 6.25, null],
    [S5 + 7.7, ['마루 + 골 → 지워져요', 'red']],
    [S6, null],
    [S7 + 7.6, [<><CombIcon /><b>콤 필터</b>(Comb filter): 빗살처럼 깎임</>]],
    [S8, null],
    [S8 + 4.3, ['깎이는 자리가 움직여요', 'red']],
    [S9, null],
    [S9 + 5.5, ['작은 물결은 큰 물결을 다 못 지워요', 'green']],
    [T9 - 0.75, null],
  ]);
  const fakeOp = win(t, [[S1 + 4.6, T1 + 3.8], [T9 - 0.6, T9 + 2.45]]);
  // 시험음의 차례 칩: s1 하나 → 둘 같이 → 하나, s9 둘 같이 → 메인·서브
  const chips =
    t < S3
      ? [
          {txt: '하나', at: S1 + 1.9, on: t >= T1 && t < T1 + 1.25 ? 'on' : ''},
          {txt: '둘 같이', at: S1 + 2.5, on: twoOn ? 'red' : ''},
          {txt: '다시 하나', at: S1 + 3.2, on: t >= T1 + 2.6 && t < T1 + 3.8 ? 'on' : ''},
        ]
      : [
          {txt: '둘 같이', at: T9 - 0.6, on: sameOn ? 'red' : ''},
          {txt: '메인·서브', at: T9 - 0.4, on: t >= T9 + 1.35 && t < T9 + 2.45 ? 'on' : ''},
        ];
  const chipsOut = t < S3 ? tween(t, S2 + 0.1, 0.25, 1, 0) : t >= S9 ? tween(t, T9 + 2.5, 0.25, 1, 0) : 0;

  const [capAt, capNode] = pick<React.ReactNode>(t, [
    [0, cap('연설대 양쪽 마이크를', <><mark>하나씩, 둘 같이</mark> 들어 봐요</>)],
    [T1 - 0.2, cap(<>하나 → <mark>둘 같이</mark> → 다시 하나</>, 'AI 목소리에 늦은 소리를 섞었어요')],
    [S2, cap('둘을 같이 켜면', <>속이 빈 것처럼 <mark>얇아져요</mark></>)],
    [S2 + 3.7, cap('마이크가 둘인데', <><mark>왜</mark> 더 얇아질까요?</>)],
    [S3, cap('입에서 두 마이크까지', <><mark>거리</mark>가 조금 달라요</>, 1)],
    [S3 + 3.4, cap('먼 마이크에는', <>같은 목소리가 <mark>늦게</mark> 닿아요</>, 1)],
    [S4, cap(<>소리는 공기의 <mark>떨림</mark></>, '눌렸다 풀렸다 해요', 2)],
    [S4 + 2.45, cap('그 떨림을 그린 선이', <><mark>파형</mark>이에요</>, 2)],
    [S4 + 5.1, cap('물결처럼 솟은 곳은', <mark>마루</mark>, 2)],
    [S4 + 7.35, cap('꺼진 곳은', <mark>골</mark>, 2)],
    [S5, cap('두 마이크 소리는', <>믹서에서 <mark>더해져요</mark></>, 3)],
    [S5 + 3.1, cap('마루끼리 만나면', <mark>커져요</mark>, 3)],
    [S5 + 6.25, cap('마루와 골이 만나면', <mark>지워져요</mark>, 3)],
    [S6, cap('한 번 떨림을', <><mark>한 박</mark>으로 치면</>, 4)],
    [S6 + 2.5, cap('같은 늦음이 이 음에는', <mark>한 박</mark>, 4)],
    [S6 + 5.0, cap('더 낮은 음에는', <mark>반 박</mark>, 4)],
    [S6 + 7.3, cap('한 박이면 박자가 맞아', <mark>커져요</mark>, 4)],
    [S6 + 9.8, cap(<>반 박이면 <mark>엇박</mark>이라</>, '지워져요', 4)],
    [S7, cap('낮은 음부터 높은 음까지', <mark>늘어놓으면</mark>)],
    [S7 + 2.85, cap('엇박이 되는 음들이', <><mark>빗살</mark>처럼 깎여요</>)],
    [S7 + 6.4, cap('빗이라는 뜻의', <mark>콤 필터</mark>)],
    [S7 + 9.55, cap('이 음들이 빠져', <>목소리가 <mark>얇아져요</mark></>)],
    [S8, cap('고개를 돌리면', <><mark>거리 차이</mark>가 바뀌어요</>)],
    [S8 + 4.2, cap('깎이는 자리가 움직여', <>소리가 <mark>휙휙</mark> 바뀌어요</>)],
    [S9, cap('한쪽은', <><mark>메인</mark>으로 두고</>)],
    [S9 + 2.45, cap('다른 쪽은 조금 낮춰', <><mark>서브</mark>로 두세요</>)],
    [S9 + 5.4, cap('크기가 다르면', <>덜 <mark>지워져요</mark></>)],
    [T9 - 0.2, cap(<>둘 같이 → <mark>메인·서브</mark></>, 'AI 목소리에 늦은 소리를 섞었어요')],
    [T9 + 2.5, cap('크기가 다르면', <>덜 <mark>지워져요</mark></>)],
    [S10, null],
    [S10 + 0.4, cap('궁금한 주제가 있으면', <><mark>댓글</mark>로 남겨 주세요</>)],
  ]);

  const problem = twoOn || sameOn || (t >= S2 && t < S4) || (t >= S5 + 6.3 && t < S6) || (t >= S6 + 10.7 && t < S9 + 3.6);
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
          <span className="ok" style={{transform: `scale(${pop(t, T9 + 3.0)})`}}>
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

              {/* C1·C2·C3 파형, D 빗살 곡선 */}
              {ws.op > 0 ? <Steps s={ws} /> : null}
              {cs.op > 0 ? <Comb s={cs} /> : null}

              {/* 믹서 조각과 「들리는 소리」 칸 */}
              {mixOp > 0 && mixRise > 0 ? (
                <div className="layer" style={{opacity: mixOp}}>
                  <Mixer f={[1, f2]} held={held} rise={mixRise} roles={roles} />
                </div>
              ) : null}
              {miniOp > 0 && (inA || t < S3 + 1.0) ? <MiniBox g={f2} op={miniOp} /> : null}

              {/* s8 「위에서」 작은 칸: 같은 3D를 위에서. 고개가 돌면 같은 순간 D의 빗살이 미끄러진다 */}
              {inOp > 0 ? (
                <div className="layer" style={{opacity: Math.min(1, inOp)}}>
                  <div className="inset" style={{left: IN_R[0], top: IN_R[1], width: IN_R[2], height: IN_R[3], transform: `scale(${Math.min(1, inOp)})`}}>
                    <div className="mtitle">위에서</div>
                  </div>
                  <Speaker3D t={0.2} cam={inCam} turn={turn} mouth={mouth} box={IN_BOX} />
                  <svg className="layer" width={1080} height={1920}>
                    <line x1={iMo[0]} y1={iMo[1]} x2={i1[0]} y2={i1[1]} stroke={GRN} strokeWidth={5} strokeDasharray="10 7" />
                    <line x1={iMo[0]} y1={iMo[1]} x2={i2[0]} y2={i2[1]} stroke={RED} strokeWidth={5} strokeDasharray="10 7" />
                    <circle cx={iMo[0]} cy={iMo[1]} r={10} fill={RED} stroke="#fff" strokeWidth={3} />
                  </svg>
                </div>
              ) : null}

              {/* 마이크 딱지(불 = 그 채널이 켜졌는가) */}
              {tagOp > 0 && t < S7 + 0.4 ? (
                <>
                  <LampTag x={tag1[0]} y={tag1[1]} text="마이크 1" on={lamp1} op={tagOp} />
                  <LampTag x={tag2[0]} y={tag2[1]} text="마이크 2" on={lamp2 && (t < S5 || ws.w2 > 0)} op={tag2Op} />
                </>
              ) : null}
              {tagOp > 0 && t >= S9 ? (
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

      {t >= S10 + 0.1 ? (
        <div className="acct" style={{opacity: tween(t, S10 + 0.1, 0.3, 0, 1), transform: `translateY(${tween(t, S10 + 0.1, 0.4, 30, 0, 'power2.out')}px)`}}>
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
