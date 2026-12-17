import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {camAt, camXf, tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {BOOTHC, OVER, SEAT} from '../10-livestream-headphone-check/Pics';
import {Church3D, HEAD_Y, MIXER, MIXER_CORNERS, SPK_L, SPK_R, VIEW, project, type Cam as Cam3, type Sitter, type V3} from './Church28';
import {
  ICONS,
  INK,
  PicC,
  PicD,
  PicM,
  PicR,
  R_GAIN,
  R_HIGH,
  R_RTN_X,
  SPK_MOUTH,
  Tag,
  YEL,
  beadAt,
  headOf,
  hitsAt,
  tagW,
  type CState,
  type DState,
  type Hop,
  type MState,
  type RState,
  type TagSpec,
} from './Pics28';
import './episode.css';

// 28 사람이 앉으면 바뀌는 소리(흡음). 기획서 · 스토리보드: video/episodes/28-audience-absorption/
// 그림: 3D 넷(A 본당 뒤 위 · E 장의자 가까이 · B 방송실 · S 회중 자리, 모두 Church28 = 26편 본당의 복사본에 회중 줄 수 rows와 앉는 움직임을 더한 것)과
// 2D 다섯(D 옆에서 자른 본당 빈 · F 같은 단면 찬 · M 낮은 소리 · 높은 소리 · C 의자 둘 · R 믹서 · D2 단면 둘). 그림을 바꿀 때마다 앞 그림의 물건 · 색 · 자리 하나를 이어받는다.
// 모든 값은 시각 t의 식이다. 장면 안 시각은 일레븐랩스 낱말 시각(+0.25초 앞 여백)에 맞췄다(아래 주석).

const A = 'episodes/28-audience-absorption/assets/';
// 낱말 시각(장면 시작부터):
// s1 사람이 0.25 · 앉으면 0.85 · 소리가 1.61 · 왜 2.01 · 달라질까요 2.25~3.02(말소리 끝)
// s2 리허설 0.25 · 때 0.81 · 본당은 1.29 · 비어 1.77 · 있어요 2.05 · 빈 3.05 · 본당에서는 3.29 · 소리가 4.17 · 벽과 4.81 · 바닥 5.45 · 빈 6.17 · 의자에 6.25 · 여러 6.97 · 번 7.21 · 튕겨 7.53 · 오래 8.09 · 남아요 8.41~8.97
// s3 소리가 0.25 · 멈춘 0.81 · 뒤에도 1.21 · 이렇게 1.85 · 남는 2.25 · 울림을 2.69 · 잔향이라고 3.45 · 해요 4.01~4.57
// s4 사람이 0.25 · 앉으면 0.73 · 몸과 1.61 · 옷이 2.13 · 소리를 2.57 · 먹어요 2.97 · 소리를 3.85 · 먹는 4.25 · 것을 4.61 · 흡음이라고 5.21 · 해요 5.77 · 흡음이 6.65 · 늘면 6.97 · 잔향이 7.69 · 빨리 8.21 · 사라져요 8.49~9.21
// s5 사람은 0.25 · 낮은 1.09 · 소리보다 1.37 · 높은 2.17 · 소리를 2.49 · 더 2.89 · 많이 3.17 · 먹어요 3.37 · 그래서 4.37 · 빈 4.97 · 본당에서 5.21 · 쨍하던 6.13 · 소리가 6.65 · 조금 7.37 · 부드러워질 7.77 · 수 있어요 8.41~9.13
// s6 의자에 0.25 · 따라서도 0.81 · 달라요 1.29 · 나무 2.33 · 장의자는 2.57 · 비어 3.21 · 있을 때 3.49 · 소리를 4.17 · 거의 4.57 · 먹지 4.89 · 않아서 5.21 · 사람이 5.93 · 앉기 6.33 · 전과 6.73 · 뒤가 7.41 · 크게 7.93 · 달라요 8.17~8.81
// s7 천을 0.25 · 씌운 0.73 · 의자는 0.97 · 비어 1.61 · 있어도 1.89 · 소리를 2.41 · 먹어서 2.81 · 그 3.45 · 차이가 3.69 · 작아요 4.01~4.81
// s8 그러니 0.25 · 흡음을 0.97 · 이용해 1.29 · 보세요 1.61 · 빈 2.57 · 본당이 2.81 · 쨍하게 3.45 · 들려도 3.85 · 리허설 4.65 · 때 5.13 · 고음 5.45 · 이큐를 5.85 · 많이 6.49 · 깎아 6.81 · 두지 6.97 · 않아도 7.29 · 돼요 7.61 · 높은 8.49 · 소리는 8.73 · 사람이 9.37 · 먹어 9.85 · 줘요 10.09~10.65
// s9 리허설 0.25 · 때 맞춘 0.77 · 리버브도 1.29 · 사람이 2.17 · 앉으면 2.61 · 덜 3.21 · 울리게 3.45 · 들릴 3.81 · 수 있어요 4.09~4.89
// s10 첫 0.25 · 찬양 0.57 · 첫 1.21 · 절에 1.45 · 한 번 더 1.85 · 들어 보세요 2.41 · 그래도 3.45 · 쨍하면 4.17 · 고음 4.97 · 이큐를 5.37 · 조금 5.89 · 깎고 6.33 · 울림이 7.05 · 모자라면 7.45 · 리버브 8.33 · 소리를 8.73 · 돌려받는 9.05 · 리턴을 9.77 · 조금 10.41 · 올려요 10.73 · 게인은 11.61 · 그대로 12.13 · 둬요 12.49~12.97
// s11 빈 0.25 · 본당에서 0.61 · 맞춘 1.13 · 값은 1.53 · 출발점이에요 2.01 · 마지막 3.29 · 손질은 3.69 · 사람이 4.41 · 앉은 4.97 · 뒤에 5.37 · 해요 5.69~6.25
// s12 궁금한 0.25 · 주제가 0.73 · 있으면 1.09 · 댓글로 1.73 · 남겨 주세요 2.17~3.13
export const SCRIPT: SceneSpec[] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => ({id: `s${i}`, voice: A + `voice/s${i}.mp3`})),
  {id: 's12', voice: A + 'voice/s12.mp3', length: 6.2}, // 끝 화면(계정 이름)을 3초쯤 보인다
];
// 효과음: [파일, 장면 id, 장면 시작부터 초, 크기]
const SFX: [string, string, number, number?][] = [
  ['pop', 's1', 0.0], // 제목
  ['pop', 's1', 0.6, 0.45], // 뒤 줄에 사람이 앉음(작은 톡 셋)
  ['pop', 's1', 1.03, 0.45],
  ['pop', 's1', 1.46, 0.45],
  ['whoosh', 's2', 4.25, 0.7], // 3D → 단면
  ['pop', 's4', 1.35, 0.7], // 장의자에 앉음
  ['ding', 's4', 8.4], // 짧은 막대
  ['whoosh', 's8', 0.0], // 먹색 띠 → 방송실
  ['click', 's8', 6.0], // 고음 손잡이
  ['click', 's10', 6.33], // 고음 손잡이 조금
  ['click', 's10', 10.4], // 리턴 페이더
  ['ding', 's11', 5.69], // 정리
];

// ── 도움 함수 ──
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const pop = (t: number, at: number) => (t < at ? 0 : tween(t, at, 0.35, 0.4, 1, 'back.out(2.5)'));
const life = (t: number, at: number, end: number) => (t < at || t >= end ? 0 : Math.min(pop(t, at), tween(t, end - 0.2, 0.2, 1, 0)));
const fade = (t: number, at: number, end: number, d = 0.25) => (t < at || t >= end ? 0 : Math.min(tween(t, at, d, 0, 1), tween(t, end - d, d, 1, 0)));
const ease = (t: number, at: number, d: number, e = 'power2.inOut') => tween(t, at, d, 0, 1, e);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
type Step = [at: number, dur: number, to: number, ease?: string];
const kf = (t: number, v0: number, steps: Step[]) => steps.reduce((v, [at, dur, to, e = 'power2.inOut']) => (t < at ? v : lerp(v, to, tween(t, at, dur, 0, 1, e))), v0);
function pick<T>(t: number, list: [number, T][]): [number, T | null] {
  let cur: [number, T | null] = [0, null];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}
const cap = (a: React.ReactNode, b?: React.ReactNode) => (
  <>
    <span>{a}</span>
    {b ? <span>{b}</span> : null}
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
/** 자리마다 조금씩 늦게 앉는 정도(0~1): u0 시작, d 길이, n자리 중 i번째 */
const seatOf = (t: number, at: number, i: number, gap = 0.18, d = 0.45) => clamp01((t - at - i * gap) / d);

// ── 3D ──
const rad = (d: number) => (d * Math.PI) / 180;
const fovK = (fov: number, k: number) => (2 * Math.atan(Math.tan(rad(fov / 2)) / k) * 180) / Math.PI;
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const camLerp = (a: Cam3, b: Cam3, u: number, arc = 0): Cam3 => {
  const pos = lerp3(a.pos, b.pos, u);
  pos[1] += arc * Math.sin(Math.PI * u);
  return {pos, at: lerp3(a.at, b.at, u), fov: lerp(a.fov, b.fov, u)};
};
// 카메라 값(2026-12-17 정지 화면으로 맞춘 값)
/** 3D-A 빈 장의자 쪽으로 1.15배 */
const OVER_P: Cam3 = {pos: OVER.pos, at: [0.3, 0.3, 14.6], fov: fovK(56, 1.15)};
/** 3D-E 장의자 가까이: 빈 오른쪽 덩이의 장의자 사이(무대 쪽)에서 뒤 줄을 본다(기획서 3D-E 값) */
const NEAR: Cam3 = {pos: [3.2, 1.8, 8.45], at: [1.3, 0.68, 10.1], fov: 46}; // 기획서 값보다 조금 높여 앞 줄 등받이 너머로 몸통이 보이게
/** 3D-E에서 혼자 내려앉는 사람(z 10 줄 오른쪽 덩이, 통로 쪽 둘째 자리) */
const SIT_P: V3 = [1.62, HEAD_Y, 10.0];
/** 방송실 믹서 윗면으로 1.3배 */
const BOOTH13: Cam3 = {pos: BOOTHC.pos, at: lerp3(BOOTHC.at, MIXER, 0.5), fov: fovK(42, 1.3)};
/** 믹서 윗면의 화면 가운데와 폭 */
const mixZone = (cam: Cam3) => {
  const q = MIXER_CORNERS.map((p) => project(cam, p));
  const xs = q.map((p) => p[0]);
  const ys = q.map((p) => p[1]);
  return {c: [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2] as [number, number], w: Math.max(...xs) - Math.min(...xs)};
};
/** 바닥과 나란한 원(3D) → 화면 점 목록 */
const ring3 = (cam: Cam3, c: V3, r: number) => {
  const out: string[] = [];
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const q = project(cam, [c[0] + r * Math.cos(a), c[1], c[2] + r * Math.sin(a)]);
    out.push(`${q[0].toFixed(1)},${q[1].toFixed(1)}`);
  }
  return out.join(' ');
};
const SVG: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
    {children}
  </svg>
);
const three = (cam: Cam3, rows: number, sitter: Sitter | null = null, hole: V3 | null = null) => (
  <div className="three" style={{left: VIEW.x, top: VIEW.y, width: VIEW.w, height: VIEW.h}}>
    <Church3D cam={cam} rows={rows} sitter={sitter} hole={hole} />
  </div>
);

type Pic = 'A' | 'D' | 'E' | 'F' | 'M' | 'C' | 'B' | 'R' | 'S' | 'D2';
type Kind = 'fade' | 'grow' | 'wipe';
type Seg = [number, Pic, Kind, number, ([number, number] | null)?, ([number, number] | null)?, number?];

// ── 단면 구슬 길(빈 본당: 벽 · 바닥 · 빈 의자에 차례로, 찬 본당: 사람에 닿을 때마다 크게 작아진다) ──
const HOPS_EMPTY: Hop[] = [
  [0.1, SPK_MOUTH[0], SPK_MOUTH[1], 1],
  [0.62, 982, 770, 0.95], // 벽
  [1.2, 952, 1062, 0.95], // 바닥
  [1.98, 740, 920, 0.95], // 빈 의자
  [2.62, 560, 490, 0.95],
  [3.3, 322, 1062, 0.95],
  [4.0, 690, 490, 0.95],
  [4.5, 982, 700, 0.95],
  [5.05, 838, 920, 0.95],
  [5.85, 455, 490, 0.95],
  [6.5, 446, 920, 0.95],
  [7.1, 100, 760, 0.95],
  [7.6, 330, 490, 0.95],
  [8.3, 642, 920, 0.95],
  [9.0, 900, 490, 0.95],
  [9.7, 982, 640, 0.95],
];
const HOP_NAMES = ['벽', '바닥', '빈 의자'];
const HOPS_FULL: Hop[] = [
  [0.1, SPK_MOUTH[0], SPK_MOUTH[1], 1],
  [0.62, headOf(2)[0] + 4, headOf(2)[1] - 24, 0.58], // 사람
  [1.12, 760, 490, 0.95],
  [1.62, headOf(5)[0] + 4, headOf(5)[1] - 24, 0.55], // 사람
  [2.08, 610, 490, 0.95],
  [2.5, headOf(1)[0] + 4, headOf(1)[1] - 24, 0.0], // 사람: 사라짐
];

export const Episode: React.FC<TimedProps> = ({scenes, script}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const list = script ?? SCRIPT;
  const ready = scenes.length === list.length && scenes.length > 0;
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e28" ref={scope} />;
  const sec = (id: string) => scenes.find((x) => x.id === id)!.from / fps;
  const [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => sec(`s${i}`));

  // ── 그림 차례(script.md 「화면 전환 표」의 실제 초) ──
  const D_AT = S2 + 4.25; // 「소리가 벽과」 앞
  const F_AT = S4 + 4.2; // 「먹는 것을」: 장의자 가까이(4.2초) → 찬 단면
  const R1_AT = S8 + 4.3; // 「리허설 때」 앞: 믹서 윗면에서 R
  const R2_AT = S10 + 4.0; // 「쨍하면」 앞
  const mixB = mixZone(BOOTH13);
  const mix0 = mixZone(BOOTHC);
  const SEG: Seg[] = [
    [S1, 'A', 'fade', 0],
    [D_AT, 'D', 'fade', 0.5],
    [S4, 'E', 'fade', 0.5],
    [F_AT, 'F', 'fade', 0.5],
    [S5, 'M', 'fade', 0.5],
    [S6, 'C', 'fade', 0.5],
    [S8, 'B', 'wipe', 0.7],
    [R1_AT, 'R', 'grow', 0.6, mixB.c, [540, 860], mixB.w / 880],
    [S9, 'A', 'fade', 0.5],
    [S10, 'S', 'fade', 0.5],
    [R2_AT, 'R', 'grow', 0.6, mix0.c, [540, 860], mix0.w / 880],
    [S11, 'D2', 'fade', 0.5],
  ];

  // ── 2D 카메라(판 안 그림을 2~3초마다 지금 말하는 곳으로). 그림이 바뀌는 순간에는 늘 1배 ──
  const cam = camAt(t, [
    [D_AT + 0.55, 0.7, 1.1, 760, 860], // 벽 · 바닥 · 빈 의자
    [D_AT + 2.7, 3.0, 1.04, 520, 760], // 천장 쪽으로 느리게
    [S3 + 0.3, 0.6, 1, 540, 840], // 막대(소리가 멈춘 뒤)
    [S3 + 2.9, 0.6, 1.12, 420, 1150], // 막대 이름 「잔향」
    [S4 - 0.55, 0.5, 1, 540, 840],
    [F_AT + 0.55, 0.6, 1.08, 640, 860], // 사람에 닿는 구슬
    [F_AT + 2.7, 0.6, 1.08, 420, 1150], // 짧은 막대
    [S5 - 0.55, 0.5, 1, 540, 840],
    [S5 + 0.9, 0.6, 1.08, 300, 960], // 낮은 소리 막대
    [S5 + 2.0, 0.6, 1.08, 770, 960], // 높은 소리 막대
    [S5 + 4.0, 0.6, 1, 540, 840],
    [S5 + 5.9, 0.6, 1.06, 700, 720], // 심벌 위 결 줄
    [S6 - 0.55, 0.5, 1, 540, 840],
    [S6 + 2.2, 0.7, 1.08, 480, 900], // 빈 나무 장의자
    [S6 + 5.6, 0.6, 1.08, 760, 900], // 사람이 앉고 막대가 오른다
    [S7 - 0.6, 0.5, 1, 540, 840],
    [S7 + 1.2, 0.6, 1.04, 300, 950], // 천을 씌운 의자(왼쪽 장의자 옆판이 판 밖으로 나가지 않는 배율)
    [S8 - 0.55, 0.5, 1, 540, 840],
    [R1_AT + 0.9, 0.6, 1.1, 300, 860], // HIGH 손잡이
    [S8 + 8.2, 0.6, 1.06, 420, 960], // 작은 사람 + 흡음 점
    [S9 - 0.55, 0.5, 1, 540, 840],
    [R2_AT + 0.7, 0.6, 1.1, 300, 860], // HIGH 손잡이 조금
    [S10 + 6.9, 0.6, 1.1, 760, 880], // 리턴 페이더
    [S10 + 11.2, 0.5, 1.1, 300, 560], // 게인 자물쇠
    [S11 - 0.55, 0.45, 1, 540, 840],
    [S11 + 1.6, 0.6, 1.06, 540, 640], // 위 단면(출발점)
    [S11 + 3.9, 0.6, 1.06, 540, 1000], // 아래 단면(마지막 손질). 단면 둘을 위로 올려 바닥 띠 끝(y 1240)이 당겨도 1254로 판 안에 남는다
    [S12 - 0.4, 0.4, 1, 540, 840],
  ]);

  // ════════ 3D 카메라 · 회중 ════════
  const rowsA = t < S2 ? 6 + 3 * clamp01((t - S1 - 0.35) / 1.3) : t < S9 ? 9 * (1 - clamp01((t - S2 - 0.1) / 0.7)) : 12;
  const aCam = t < S9 ? camLerp(OVER, OVER_P, ease(t, S2 + 1.9, 0.9)) : camLerp(OVER, OVER_P, 0.35 * ease(t, S9 + 0.2, 4.6, 'sine.inOut'));
  // 장의자 가까이: 장의자 사이를 허리를 숙인 채 옆걸음으로 들어와(0~0.85초) 무릎을 마저 굽히며 앉는다(0.85~1.35초).
  // 다 선 키는 화면 위로 잘려서 반쯤 굽힌 자세(sit 0.5)로 걷는다. 발은 바닥에 두고 머리만 옮긴다(몸 1 mm = 0.00085 m)
  const KM = 0.00085;
  const walkU = tween(t, S4, 0.85, 0, 1, 'power1.out');
  const sitE = 0.5 + 0.5 * tween(t, S4 + 0.85, 0.5, 0, 1, 'power2.inOut');
  const footX = lerp(-20, 400, sitE);
  const footY = lerp(-1800, -1180, sitE);
  const sitter: Sitter = {
    p: [lerp(0.5, SIT_P[0], walkU), HEAD_Y - 1180 * KM - footY * KM, SIT_P[2] - 400 * KM + footX * KM],
    drop: 0,
    sit: sitE,
    step: t < S4 + 0.85 ? (t - S4) * Math.PI * 2 * 2.3 : 0,
  };
  const eCam = camLerp(NEAR, {...NEAR, fov: fovK(46, 1.08)}, ease(t, S4 + 0.3, 3.6, 'sine.inOut'));
  const bCam = camLerp(BOOTHC, BOOTH13, ease(t, S8 + 1.7, 1.3));
  const sCam = camLerp(SEAT, BOOTHC, ease(t, S10 + 2.2, 1.6), 0.7);

  // ── 3D 덧그림 ──
  const aOverlay = (() => {
    const F: V3 = [0, 2.3, 9.4];
    const B: V3 = [0, 2.3, 14.6];
    const backOuter = t < S2 ? 1 - ease(t, S1 + 1.6, 1.2) : 0;
    const ringOp = t < S2 ? 1 : 1 - ease(t, S2, 0.35);
    const q = project(aCam, [B[0], B[1] + 0.8, B[2]]);
    const rev = (at: number) => {
      const u = (t - at) / 1.5;
      return u < 0 || u > 1 ? null : u;
    };
    const pulses = t >= S9 ? [rev(S9 + 0.5), rev(S9 + 2.1)] : [];
    const spk = project(aCam, SPK_R);
    return (
      <SVG>
        {t < S2 + 0.4 ? (
          <g fill="none" stroke={YEL} strokeLinejoin="round" opacity={ringOp}>
            <polyline points={ring3(aCam, F, 1.7)} strokeWidth={8} />
            <polyline points={ring3(aCam, B, 1.2)} strokeWidth={8} />
            <polyline points={ring3(aCam, B, 2.1)} strokeWidth={7} opacity={backOuter} />
            <polyline points={ring3(aCam, B, 3.0)} strokeWidth={6} opacity={backOuter} />
          </g>
        ) : null}
        {t < S2 ? <Tag x={q[0] - 38} y={q[1] - 90} s="?" kind="yellow" size={56} sc={pop(t, S1 + 2.6)} /> : null}
        {t >= S2 && t < S9 ? (
          <>
            <Tag x={96} y={432} s="리허설: 빈 본당" kind="yellow" size={38} sc={pop(t, S2 + 1.29)} />
            <Tag x={540 - tagW('빈 장의자', 34) / 2} y={760} s="빈 장의자" kind="white" size={34} sc={life(t, S2 + 2.7, D_AT)} />
          </>
        ) : null}
        {t >= S9 ? (
          <>
            {pulses.map((u, i) =>
              u === null ? null : (
                <polyline key={i} points={ring3(aCam, [0, 2.0, 11.5], 1.0 + 5.0 * u)} fill="none" stroke={YEL} strokeWidth={11} opacity={(1 - u) ** 1.6} />
              ),
            )}
            <Tag x={spk[0] - tagW('리버브', 34) - 30} y={spk[1] + 40} s="리버브" kind="yellow" size={34} sc={pop(t, S9 + 1.29)} />
            <Tag x={96} y={432} s="덜 울리게 들릴 수 있어요" kind="white" size={38} sc={pop(t, S9 + 3.21)} />
          </>
        ) : null}
      </SVG>
    );
  })();
  const eOverlay = (() => {
        const sh = project(eCam, [SIT_P[0] + 0.14, HEAD_Y - 0.3, SIT_P[2] + 0.04]);
    const lap = project(eCam, [SIT_P[0] - 0.15, HEAD_Y - 0.42, SIT_P[2] + 0.02]);
    return (
      <SVG>
        {[
          [sh, pop(t, S4 + 1.61)],
          [lap, pop(t, S4 + 2.13)],
        ].map(([p, sc], i) =>
          (sc as number) > 0 ? (
            <g key={i} filter="url(#sh-lift)" transform={`translate(${(p as number[])[0]} ${(p as number[])[1]}) scale(${sc})`}>
              <circle r={16} fill={YEL} stroke={INK} strokeWidth={4} />
            </g>
          ) : null,
        )}
        <Tag x={96} y={432} s="몸과 옷이 소리를 먹어요" kind="yellow" size={38} sc={pop(t, S4 + 2.97)} />
      </SVG>
    );
  })();
  const bOverlay = (() => {
    const q = [0, 1, 3, 2].map((i) => project(bCam, MIXER_CORNERS[i]));
    const z = mixZone(bCam);
    return (
      <SVG>
        <polygon points={q.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" strokeLinejoin="round" opacity={ease(t, S8 + 1.0, 0.35)} />
        <Tag x={96} y={432} s="리허설: 빈 본당" kind="yellow" size={38} sc={pop(t, S8 + 0.5)} />
        <Tag x={z.c[0] - tagW('방송실 믹서', 34) / 2} y={z.c[1] - 240} s="방송실 믹서" kind="white" size={34} sc={life(t, S8 + 2.6, R1_AT)} />
      </SVG>
    );
  })();
  const sOverlay = (() => {
    const z = mixZone(sCam);
    return (
      <SVG>
        <Tag x={96} y={432} s="첫 찬양 첫 절" kind="yellow" size={40} sc={pop(t, S10 + 0.57)} />
        <polygon
          points={[0, 1, 3, 2]
            .map((i) => project(sCam, MIXER_CORNERS[i]))
            .map((p) => p.map((v) => v.toFixed(1)).join(','))
            .join(' ')}
          fill="none"
          stroke={YEL}
          strokeWidth={8}
          strokeDasharray="18 12"
          strokeLinejoin="round"
          opacity={ease(t, S10 + 3.4, 0.3)}
        />
        <Tag x={z.c[0] - tagW('방송실 믹서', 34) / 2} y={z.c[1] - 240} s="방송실 믹서" kind="white" size={34} sc={life(t, S10 + 3.5, R2_AT)} />
      </SVG>
    );
  })();

  // ════════ D 단면(빈) · F 단면(찬) ════════
  const tauE = t - D_AT;
  const fadeE = S3 + 3.0 - D_AT;
  const dState: DState = {
    seat: [0, 0, 0, 0, 0, 0],
    dots: [0, 0, 0, 0, 0, 0],
    bead: beadAt(HOPS_EMPTY, tauE, 24, fadeE, 0.7),
    hits: hitsAt(HOPS_EMPTY, tauE),
    emit: t < S3 + 0.75 ? 1 : 1 - ease(t, S3 + 0.75, 0.3),
    bar: 0.7 * ease(t, S3 + 0.85, 2.0, 'power1.inOut'),
    ghost: 0,
    tags: [
      ...HOP_NAMES.map((s, i) => {
        const [th, x, y] = HOPS_EMPTY[i + 1];
        const w = tagW(s, 30);
        const tx = Math.min(880 - w, Math.max(110, x - w / 2)); // 오른쪽 끝 880: 카메라가 당겨도 버튼 기둥(x 939~) 밖
        const ty = i === 2 ? y - 96 : i === 1 ? y - 92 : y - 30;
        return {s, kind: 'white', x: tx, y: ty, sc: life(t, D_AT + th, S3), size: 30} as TagSpec;
      }),
      {s: '소리 멈춤', kind: 'ink', x: 130, y: 700, sc: life(t, S3 + 0.81, S4), size: 30},
      {s: '잔향', kind: 'yellow', x: 130 + 820 * 0.7 + 16, y: 1124, sc: pop(t, S3 + 3.45), size: 40},
    ],
  };
  const tauF = t - (F_AT + 0.35);
  const hitAtF = (k: number) => F_AT + 0.35 + HOPS_FULL[k][0];
  const fState: DState = {
    seat: [1, 1, 1, 1, 1, 1].map((_, i) => seatOf(t, F_AT - 0.1, i, 0.04, 0.35)),
    dots: [0, pop(t, hitAtF(5)), pop(t, hitAtF(1)), 0, 0, pop(t, hitAtF(3))],
    bead: beadAt(HOPS_FULL, tauF, 26),
    hits: hitsAt(HOPS_FULL, tauF),
    emit: 1 - ease(t, F_AT + 0.9, 0.3),
    bar: 0.35 * ease(t, S4 + 7.6, 0.8, 'power1.inOut'),
    ghost: ease(t, F_AT + 0.4, 0.4),
    tags: [
      {s: '흡음 = 소리를 먹는 것', kind: 'yellow', x: 380, y: 560, sc: life(t, S4 + 5.21, S5), size: 36},
      {s: '빈 본당', kind: 'white', x: 130 + 820 * 0.7 + 16, y: 1128, sc: life(t, F_AT + 0.6, S5), size: 28},
    ],
  };
  // D2: 위 빈 · 아래 찬(작게, 막대 대신 옆에 글)
  const d2Empty: DState = {seat: [0, 0, 0, 0, 0, 0], dots: [0, 0, 0, 0, 0, 0], bead: null, hits: [], emit: 0, bar: 0, ghost: 0};
  const d2Full: DState = {seat: [1, 1, 1, 1, 1, 1], dots: [0, 1, 1, 0, 0, 1], bead: null, hits: [], emit: 0, bar: 0, ghost: 0};

  // ════════ M ════════
  const mState: MState = {
    low: 0.22 * ease(t, S5 + 1.1, 0.6, 'power2.out'),
    high: 0.86 * ease(t, S5 + 2.2, 0.8, 'power2.out'),
    smooth: ease(t, S5 + 7.5, 0.8),
    lineOp: ease(t, S5 + 5.9, 0.35),
    tags: [
      {s: '쨍', kind: 'white', x: 640, y: 432, sc: life(t, S5 + 6.13, S5 + 7.6), size: 36},
      {s: '부드러워질 수 있어요', kind: 'yellow', x: 520, y: 432, sc: pop(t, S5 + 7.77), size: 36},
    ],
  };

  // ════════ C ════════
  const two = ease(t, S7 + 0.05, 0.6);
  const pewSeat = [0, 1, 2].map((i) => seatOf(t, S6 + 5.9, i, 0.22, 0.45));
  const chairSeat = [0, 1, 2].map((i) => seatOf(t, S7 + 2.9, i, 0.12, 0.4));
  const cState: CState = {
    two,
    pewSeat,
    pewDots: pewSeat.map((u) => (u >= 1 ? 1 : 0)),
    pewBar: lerp(0.07 * ease(t, S6 + 2.5, 0.5), 0.86, ease(t, S6 + 6.6, 0.8)),
    pewGhost: t >= S6 + 7.4 ? 0.07 : 0,
    pewArrow: ease(t, S6 + 7.7, 0.3),
    chairOp: ease(t, S7 + 0.35, 0.5),
    chairBar: lerp(0.5 * ease(t, S7 + 1.6, 0.6), 0.64, ease(t, S7 + 3.3, 0.6)),
    chairSeat,
    chairGhost: t >= S7 + 3.6 ? 0.5 : 0,
    chairArrow: ease(t, S7 + 3.9, 0.3),
    tags: [
      {s: '거의 안 먹어요', kind: 'white', x: 300, y: 560, sc: life(t, S6 + 4.57, S6 + 7.6), size: 36},
      {s: '차이 큼', kind: 'yellow', x: 520, y: 560, sc: life(t, S6 + 7.93, S7), size: 40},
      {s: '비어 있어도 먹어요', kind: 'white', x: 520, y: 560, sc: life(t, S7 + 1.89, S7 + 3.75), size: 34},
      {s: '차이 작음', kind: 'yellow', x: 640, y: 560, sc: pop(t, S7 + 4.01), size: 40},
      {s: '차이 큼', kind: 'yellow', x: 150, y: 560, sc: life(t, S7 + 0.3, 1e9) * (t >= S7 ? 1 : 0), size: 36},
    ],
  };

  // ════════ R ════════
  let rState: RState;
  if (t < S9) {
    rState = {
      high: kf(t, 0, [
        [S8 + 6.0, 0.8, -0.78],
        [S8 + 7.3, 0.6, -0.12],
      ]),
      highRing: fade(t, S8 + 5.4, S8 + 8.1, 0.3),
      gainOp: 0,
      lock: 0,
      rtnOp: 0,
      rtn: 0.45,
      rtnHot: 0,
      person: ease(t, S8 + 8.4, 0.4),
      rtnNote: 0,
      tags: [
        {s: '크게 깎기', kind: 'white', x: 420, y: 800, sc: life(t, S8 + 6.3, S8 + 7.29), size: 36},
        {s: '많이 깎지 않아도 돼요', kind: 'yellow', x: 420, y: 800, sc: life(t, S8 + 7.29, S9), size: 36},
        {s: '사람이 조금 먹어 줘요', kind: 'yellow', x: 560, y: 1074, sc: pop(t, S8 + 9.37), size: 36},
      ],
    };
  } else {
    rState = {
      high: kf(t, -0.12, [[S10 + 6.2, 0.45, -0.32]]),
      highRing: fade(t, S10 + 4.8, S10 + 7.0, 0.3),
      gainOp: ease(t, S10 + 11.2, 0.4),
      lock: pop(t, S10 + 12.13),
      rtnOp: ease(t, S10 + 7.0, 0.4),
      rtn: kf(t, 0.45, [[S10 + 10.4, 0.5, 0.6]]),
      rtnHot: fade(t, S10 + 9.7, S10 + 11.3, 0.3),
      person: 0,
      rtnNote: ease(t, S10 + 9.05, 0.35),
      tags: [
        {s: '조금 깎기', kind: 'yellow', x: 420, y: 800, sc: life(t, S10 + 6.33, S10 + 9.0), size: 36},
        {s: '리턴', kind: 'yellow', x: 600, y: 770, sc: pop(t, S10 + 9.77), size: 40},
        {s: '조금 올리기', kind: 'yellow', x: 506, y: 990, sc: pop(t, S10 + 10.73), size: 36},
        {s: '그대로', kind: 'green', x: R_GAIN[0] + 120, y: R_GAIN[1] - 78, sc: pop(t, S10 + 12.13), size: 34},
      ],
    };
  }

  // ── 그림 하나를 그린다 ──
  const draw2d = (body: React.ReactNode) => (
    <div className="cam" style={{transform: camXf(cam)}}>
      <SVG>{body}</SVG>
    </div>
  );
  const picOf = (p: Pic) => {
    switch (p) {
      case 'D':
        return draw2d(<PicD s={dState} />);
      case 'F':
        return draw2d(<PicD s={fState} />);
      case 'D2':
        return draw2d(
          <>
            <g transform="translate(70 220) scale(0.56)">
              <PicD s={d2Empty} small />
            </g>
            <g transform="translate(70 630) scale(0.56)">
              <PicD s={d2Full} small />
            </g>
            <Tag x={640} y={540} s="출발점" kind="yellow" size={44} sc={pop(t, S11 + 2.01)} />
            <g opacity={ease(t, S11 + 1.2, 0.4)} fontSize={34} fontWeight={800} fill={INK}>
              <text x={644} y={668}>빈 본당에서</text>
              <text x={644} y={712}>맞춘 값</text>
            </g>
            <Tag x={640} y={960} s="마지막 손질" kind="yellow" size={44} sc={pop(t, S11 + 3.29)} />
            <g opacity={ease(t, S11 + 4.41, 0.4)} fontSize={34} fontWeight={800} fill={INK}>
              <text x={644} y={1088}>사람이</text>
              <text x={644} y={1132}>앉은 뒤에</text>
            </g>
          </>,
        );
      case 'M':
        return draw2d(<PicM s={mState} />);
      case 'C':
        return draw2d(<PicC s={cState} />);
      case 'R':
        return draw2d(<PicR s={rState} />);
      case 'A':
        return (
          <>
            {three(aCam, rowsA)}
            {aOverlay}
          </>
        );
      case 'E':
        return (
          <>
            {three(eCam, 0, sitter)}
            {eOverlay}
          </>
        );
      case 'B':
        return (
          <>
            {three(bCam, 0)}
            {bOverlay}
          </>
        );
      case 'S':
        return (
          <>
            {three(sCam, 12, null, SEAT.pos)}
            {sOverlay}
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
  let band: number | null = null;
  if (u < 1 && prev) {
    const e = tween(u, 0, 1, 0, 1, 'power2.inOut');
    if (kind === 'grow' && pa && pb && kk) {
      L(prev, true, {opacity: 1 - tween(u, 0, 0.3, 0, 1)});
      L(cur, false, {transform: lay(pb, pa, kk, 1 - e), opacity: tween(u, 0.05, 0.3, 0, 1)});
    } else if (kind === 'wipe') {
      band = -1300 + 2600 * e;
      L(e < 0.46 ? prev : cur, e < 0.46, {});
    } else {
      L(prev, true, {opacity: 1 - e});
      L(cur, false, {opacity: e});
    }
  } else L(cur, false, {});

  // ── 끝 화면 ──
  const panelOut = tween(t, S12 + 0.25, 0.5, 0, 1, 'power2.in');
  const pillOp = fade(t, S12 + 0.8, S12 + 3.0, 0.3);
  const endIn = tween(t, S12 + 3.0, 0.4, 0, 1, 'power2.out');

  // ── 자막(기획서 장면표 자막, 나레이션 낱말 시각에 맞춤) ──
  const caps: [number, React.ReactNode][] = [
    [S1, cap('사람이 앉으면', <>소리가 <M>왜</M> 달라질까요?</>)],
    [S2, cap('리허설 때 본당은', <><M>비어</M> 있어요</>)],
    [S2 + 2.95, cap('소리가 여러 번 튕겨', <><M>오래</M> 남아요</>)],
    [S3, cap('소리가 멈춘 뒤에도 남는 울림', <>= <M>잔향</M></>)],
    [S4, cap('몸과 옷이 소리를 먹어요', <>= <M>흡음</M></>)],
    [S4 + 6.55, cap('흡음이 늘면', <>잔향이 <M>빨리</M> 사라져요</>)],
    [S5, cap(<>사람은 <M>높은 소리</M>를</>, '더 많이 먹어요')],
    [S5 + 4.27, cap('빈 본당에서 쨍하던 소리가', <>조금 <M>부드러워질</M> 수 있어요</>)],
    [S6, cap(<><M>의자</M>에 따라서도 달라요</>)],
    [S6 + 2.23, cap('나무 장의자는 비어 있으면', <>소리를 <M>거의 안 먹어요</M></>)],
    [S6 + 5.83, cap('그래서 앉기 전과 뒤가', <><M>크게</M> 달라요</>)],
    [S7, cap('천을 씌운 의자는', '비어 있어도 소리를 먹어요')],
    [S7 + 3.35, cap(<>그래서 차이가 <M>작아요</M></>)],
    [S8, cap(<>흡음을 <M>이용</M>해 보세요</>)],
    [S8 + 2.47, cap('리허설 때 고음 EQ를', <><M>많이 깎지 않아도</M> 돼요</>)],
    [S8 + 8.39, cap('높은 소리는', <><M>사람이</M> 먹어 줘요</>)],
    [S9, cap('리허설 때 맞춘 리버브도', <><M>덜 울리게</M> 들릴 수 있어요</>)],
    [S10, cap(<><M>첫 찬양 첫 절</M>에</>, '한 번 더 들어 보세요')],
    [S10 + 3.35, cap(<><M>그래도</M> 쨍하면 고음 EQ 조금 깎고</>, <>울림이 모자라면 리턴 조금 올려요</>)],
    [S10 + 11.5, cap(<><M>게인</M>은</>, '그대로 둬요')],
    [S11, cap('빈 본당에서 맞춘 값은', <><M>출발점</M></>)],
    [S11 + 3.19, cap('마지막 손질은', <><M>사람이 앉은 뒤</M></>)],
    [S12, cap('궁금한 주제는', <><M>댓글</M>로 남겨 주세요</>)],
  ];
  const [capAt, capNode] = pick(t, caps);

  return (
    <div className="ep aa e28" ref={scope}>
      <Defs icons={ICONS} />

      <div id="title" style={{opacity: 1 - endIn}}>
        <div className="lab">
          <span id="tdot" />
          실전 음향 · 리허설과 예배
        </div>
        <div className="q">
          사람이 앉으면&nbsp;<span className="u">바뀌는 소리</span>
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
          댓글로 남겨 주세요
        </div>
      ) : null}

      {/* 끝 화면: 뮤와 계정 이름(사이트 주소 없음) */}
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

// 쓰지 않는 값 경고를 막는다(스피커 자리는 덧그림에서 쓸 수 있다)
void SPK_L;
void R_HIGH;
void R_RTN_X;
