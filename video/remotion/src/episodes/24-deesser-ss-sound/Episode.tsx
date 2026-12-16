import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {camAt, camXf, tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {Singer3D} from '../09-mic-grip/Singer3D';
import {BOOTH, Church3D, MIC, VIEW, project, type Cam as Cam3, type V3} from '../10-livestream-headphone-check/Church3D';
import {BOOTHC, SEAT} from '../10-livestream-headphone-check/Pics';
import {BX, Burst, ICONS, INK, PIC_LOG, PicC, PicE, PicMap, PicS, RED, SYL, S_MIC, S_MIC_R, S_RING, Tag, YEL, type CState, type MapState, type SState} from './Pics';
import './episode.css';

// 24 스·츠만 누르는 기능, 디에서. 기획서 · 스토리보드: video/episodes/24-deesser-ss-sound/
// 그림 아홉: 2D 다섯(S 디에서 조작부 · B 목소리 지도 · B2 높은 쪽 확대 · C 노래 한 줄 · E 보컬 채널 EQ)과
// 3D 넷(가 입과 마이크 = 09편 Singer3D · 나 회중석 = 10편 Church3D SEAT · 다 방송실 = 10편 BOOTHC · 라 노래하는 사람 = Singer3D).
// 09 · 10편 파일은 고치지 않고 불러 쓴다(게시한 편). 그림을 바꿀 때마다 앞 그림의 물건 · 색 · 자리 하나를 이어받는다(script.md 「화면 전환 표」).
// 모든 값은 시각 t의 식이다. 장면 안 시각은 일레븐랩스 낱말 시각(+0.25초 앞 여백)에 맞췄다(아래 주석).

const A = 'episodes/24-deesser-ss-sound/assets/';
// 낱말 시각(장면 시작부터):
// s1 노래할 0.25 · 스 1.29 · 귀를 2.09 · 찌르면 2.49 · 이 3.33 · 디에서는 3.57 · 무엇을 4.41 · 할까요 4.73~5.53
// s2 스 0.25 · 츠처럼 1.05 · 바람이 1.93 · 치찰음이라고 3.29 · 해요 4.01~4.73 · 디에서는 4.81 · 치찰음이 5.77 · 셀 6.37 · 때만 6.57 · 눌러 7.73 · 기능이에요 8.25~9.13
// s3 소리가 0.25 · 날카롭게 0.81 · 이 2.93 · 케이에서 3.13 · 사 4.01 · 스 5.37 · 츠는 6.21 · 그보다 7.21 · 육에서 8.17 · 구 8.89 · 언저리에 9.37 · 목소리마다 10.73 · 달라서 11.29 · 두 12.01 · 겹치기도 12.57 · 해요 13.05~13.61
// s4 두 0.25 · 나는 0.97 · 달라요 1.85 · 날카롭게 2.81 · 노래 4.17 · 내내 4.49 · 깔려 4.89 · 스와 5.97 · 츠는 6.45 · 나올 7.69 · 잠깐 8.49 · 튀어요 8.89~9.53
// s5 그래서 0.25 · 스 0.97 · 이큐로 2.49 · 고음을 3.49 · 넓게 4.01 · 깎으면 4.37 · 스가 5.29 · 노래 6.65 · 깎여서 7.29 · 가사가 8.09 · 묻혀요 8.53~9.29
// s6 디에서는 0.25 · 스와 0.89 · 츠가 1.57 · 셀 1.97 · 순간을 2.89 · 눌러요 3.29 · 디에서가 4.25 · 누르는 5.21 · 지알 6.17 · 미터에 6.57 · 보여요 6.97~7.61
// s7 채널에 0.25 · 디에서가 0.89 · 있으면 1.45 · 켜고 2.05 · 스레시홀드를 2.73 · 천천히 3.77 · 내려 4.41 · 스와 5.53 · 지알 7.13 · 움직이는 7.97 · 자리에서 8.49 · 멈추면 9.09 · 돼요 9.53~10.01
// s8 채널에 0.25 · 없으면 1.65 · 이큐로 2.33 · 스가 2.97 · 칸만 3.69 · 좁게 4.21 · 깎아 4.53 · 이 5.61 · 노래 6.25 · 깎이니까 6.93 · 아주 7.69 · 조금만 8.09 · 깎아요 8.49~9.21
// s9 정리하면 0.25 · 노래 1.29 · 날카로우면 2.01 · 이큐로 3.05 · 살짝 3.61 · 깎고 4.09 · 스와 5.05 · 츠만 5.37 · 찌르면 6.17 · 디에서로 6.81 · 눌러요 7.41~8.09
// s10 궁금한 0.25 · 댓글로 1.69 · 주세요 2.53~3.05
export const SCRIPT: SceneSpec[] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => ({id: `s${i}`, voice: A + `voice/s${i}.mp3`})),
  {id: 's10', voice: A + 'voice/s10.mp3', length: 5.5}, // 끝 화면(뮤와 계정 이름)을 2.4초 보인다
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초, 크기]
const SFX: [string, number, number, number?][] = [
  ['pop', 0, 0.0], // 제목
  ['pop', 0, 1.29], // 「스!」
  ['whoosh', 1, 0.0], // S → 3D 가
  ['pop', 1, 3.29, 0.6], // 「치찰음」
  ['whoosh', 1, 4.75, 0.5], // 3D 가 → S
  ['whoosh', 2, 0.0], // S → B
  ['whoosh', 2, 7.0, 0.5], // B → B2
  ['whoosh', 3, 0.0, 0.5], // B2 → C
  ['click', 4, 3.5], // HIGH 손잡이
  ['whoosh', 4, 5.25], // E → 3D 나
  ['whoosh', 6, 0.0], // C → 3D 다
  ['click', 6, 2.05], // ON
  ['click', 6, 4.5, 0.6], // THRESHOLD
  ['ding', 6, 9.6], // 멈출 자리
  ['whoosh', 7, 0.0, 0.5], // S → B
  ['ding', 8, 7.45], // 정리
  ['pop', 9, 0.9, 0.6], // 댓글
];

// ── 도움 함수 ──
const pop = (t: number, at: number) => (t < at ? 0 : tween(t, at, 0.35, 0.4, 1, 'back.out(2.5)'));
const life = (t: number, at: number, end: number) => (t < at || t >= end ? 0 : Math.min(pop(t, at), tween(t, end - 0.2, 0.2, 1, 0)));
const fade = (t: number, at: number, end: number, d = 0.25) => (t < at || t >= end ? 0 : Math.min(tween(t, at, d, 0, 1), tween(t, end - d, d, 1, 0)));
const ease = (t: number, at: number, d: number, e = 'power2.inOut') => tween(t, at, d, 0, 1, e);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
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
/** 그림 층의 CSS transform: u = 0에서 그대로, u = 1에서 cs가 cd로 k배(23편 lay와 같은 식) */
const lay = (cs: [number, number], cd: [number, number], k: number, u: number) => {
  const kk = 1 + (k - 1) * u;
  const cx = cs[0] + (cd[0] - cs[0]) * u;
  const cy = cs[1] + (cd[1] - cs[1]) * u;
  return `translate(${(cx - cs[0] * kk).toFixed(2)}px, ${(cy - cs[1] * kk).toFixed(2)}px) scale(${kk.toFixed(4)})`;
};
/** 짧은 소리 하나의 GR(칸): 0.06초에 올라 hold 동안 머물고 0.35초에 내려온다 */
const burst = (t: number, at: number, v: number, hold = 0.45) => (t < at ? 0 : t < at + 0.06 ? (v * (t - at)) / 0.06 : t < at + 0.06 + hold ? v : Math.max(0, v * (1 - (t - at - 0.06 - hold) / 0.35)));

// ── 3D ──
type Map = {ox: number; oy: number; k: number};
const MOUTH: [number, number] = [300, 700]; // Singer3D의 입(세계 좌표, 늘 이 자리)
const MHEAD: [number, number] = [MOUTH[0] + Math.cos((27 * Math.PI) / 180) * 140, MOUTH[1] + Math.sin((27 * Math.PI) / 180) * 140]; // 마이크 망 가운데
const at = (k: number, m: [number, number], w: [number, number] = MOUTH): Map => ({k, ox: m[0] - k * w[0], oy: m[1] - k * w[1]});
const mapLerp = (a: Map, b: Map, u: number): Map => ({ox: lerp(a.ox, b.ox, u), oy: lerp(a.oy, b.oy, u), k: lerp(a.k, b.k, u)});
const scr = (m: Map, p: [number, number]): [number, number] => [m.ox + m.k * p[0], m.oy + m.k * p[1]];
// 가: S의 마이크 그림 자리(그물 반지름 S_MIC_R = 50 × k)에서 시작해 입을 판 안 (420, 930)으로(머리 꼭대기 · 뒤통수가 판 안에 든다) 1.8배 → 1.5배
const GA0 = at(S_MIC_R / 50, S_MIC, MHEAD);
const GA1 = at(1.8, [420, 930]);
const GA2 = at(1.5, [430, 900]);
// 라: 사람을 판 가운데로, 몸통이 판 아래 끝에서 잘리게(몸통 끝 세계 y 1059 → 화면 1297). 입 쪽 1.45배
const RA1 = at(1.3, [505, 830]);
const RA2 = at(1.45, [520, 850]);
const PANEL_BOX = {x: 60, y: 400, w: 960, h: 880};
const STAGE_Y = 0.7; // Church3D.tsx 안의 값(내보내지 않음)
const DESK_Y = 0.76;
const SINGER_HEAD: V3 = [MIC[0], STAGE_Y + 1.62, MIC[2] - 0.45];
// 어깨 너머로 보컬 채널(믹서 왼쪽 끝 줄)을 판 가운데에 둔다. 봉사자 머리는 이 시선의 오른쪽 0.4 m에 있어 가리지 않는다
const BOOTH_PUSH: Cam3 = {pos: BOOTHC.pos, at: [BOOTH[0] - 0.6, DESK_Y + 0.1, BOOTH[2] + 0.02], fov: 20};
const camLerp = (a: Cam3, b: Cam3, u: number): Cam3 => ({
  pos: [lerp(a.pos[0], b.pos[0], u), lerp(a.pos[1], b.pos[1], u), lerp(a.pos[2], b.pos[2], u)],
  at: [lerp(a.at[0], b.at[0], u), lerp(a.at[1], b.at[1], u), lerp(a.at[2], b.at[2], u)],
  fov: lerp(a.fov, b.fov, u),
});
/** 방송실 믹서의 보컬 채널(첫 줄) 화면 자리와 고리 모양 */
const chanRing = (cam: Cam3) => {
  const x = BOOTH[0] - 0.6;
  const z = BOOTH[2] + 0.02;
  const a = project(cam, [x, DESK_Y + 0.14, z - 0.26]);
  const b = project(cam, [x, DESK_Y + 0.1, z + 0.3]);
  const s = project(cam, [x + 0.075, DESK_Y + 0.12, z]);
  const c = project(cam, [x, DESK_Y + 0.12, z]);
  return {cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, rx: Math.max(26, Math.abs(s[0] - c[0]) * 0.9), ry: Math.abs(b[1] - a[1]) / 2 + 20, ang: (Math.atan2(b[0] - a[0], b[1] - a[1]) * -180) / Math.PI};
};

type Pic = 'S' | 'GA' | 'B' | 'B2' | 'C' | 'E' | 'NA' | 'DA' | 'RA';
type Kind = 'mic' | 'push' | 'up' | 'grow' | 'fade';

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ready = scenes.length === SCRIPT.length;
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e24" ref={scope} />;
  const [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10] = scenes.map((s) => s.from / fps);

  // ── 그림 차례: [시작, 그림, 앞 그림에서 넘어오는 방식, 길이] ──
  const GA_END = S2 + 4.75; // 「해요」 끝 · 「디에서는」 앞
  const B2_AT = S3 + 7.0; // 「그보다 높은」 앞
  const NA_AT = S5 + 5.25; // 「스가 없는 동안에도」 앞
  const DA_END = S7 + 4.05; // 「천천히」 · 「내려」 사이(3D 다가 4초는 머문다)
  const SEG: [number, Pic, Kind, number][] = [
    [S1, 'S', 'fade', 0],
    [S2, 'GA', 'mic', 0.6],
    [GA_END, 'S', 'mic', 0.5],
    [S3, 'B', 'push', 0.5],
    [B2_AT, 'B2', 'grow', 0.55],
    [S4, 'C', 'push', 0.5],
    [S5, 'E', 'up', 0.5],
    [NA_AT, 'NA', 'fade', 0.5],
    [S6, 'C', 'fade', 0.45],
    [S7, 'DA', 'fade', 0.5],
    [DA_END, 'S', 'grow', 0.5],
    [S8, 'B', 'push', 0.5],
    [S9, 'RA', 'fade', 0.5],
  ];

  // ── 2D 카메라(판 안 그림을 2~3초마다 지금 말하는 곳으로). 그림이 바뀌는 순간에는 늘 1배 ──
  const RX = PIC_LOG(7350, 50, 15000);
  const RW = PIC_LOG(9000, 50, 15000) - PIC_LOG(6000, 50, 15000); // B의 빨간 칸 폭
  const B2_LO = 1500;
  const B2_HI = 12000;
  const RX2 = (PIC_LOG(6000, B2_LO, B2_HI) + PIC_LOG(9000, B2_LO, B2_HI)) / 2;
  const RW2 = PIC_LOG(9000, B2_LO, B2_HI) - PIC_LOG(6000, B2_LO, B2_HI);
  const YX = PIC_LOG(2800, 50, 15000);
  const cam = camAt(t, [
    [S1 + 3.55, 0.6, 1.2, 855, 900], // GR 미터
    [S1 + 5.0, 0.6, 1, 540, 840],
    [S2 + 5.5, 0.8, 1.1, 560, 820], // 「셀 때만」: 마이크와 GR 미터 사이
    [S2 + 8.2, 0.6, 1, 540, 840],
    [S3 + 0.55, 2.3, 1.04, 540, 860], // 느린 당김(첫 딱지 전 2.5초가 멈춤으로 잡혔다)
    [S3 + 2.9, 0.6, 1.15, YX, 760], // 2~4k
    [S3 + 5.2, 0.6, 1.15, RX, 760], // 6~9k
    [S3 + 6.3, 0.5, 1, 540, 840],
    [S3 + 8.0, 0.8, 1.1, 640, 600], // 「6~9k 언저리」 이름
    [S3 + 10.9, 0.7, 1.15, 560, 900], // 두 목소리 · 겹침
    [S3 + 13.1, 0.5, 1, 540, 840],
    [S4 + 0.5, 2.25, 1.04, 540, 900], // 느린 당김(층이 깔리기 전 2.3초가 멈춤으로 잡혔다)
    [S4 + 2.8, 0.7, 1.12, 540, 1000], // 노란 층
    [S4 + 5.75, 0.6, 1.15, 540, 760], // 스 · 츠 끝
    [S4 + 8.9, 0.5, 1, 540, 840],
    [S5 + 0.6, 0.8, 1.08, 520, 720], // EQ 화면
    [S5 + 3.0, 0.5, 1.12, 700, 1000], // HIGH
    [S5 + 4.55, 0.45, 1, 540, 840],
    [S6 + 0.9, 2.6, 1.1, 620, 940], // 재생 선을 따라
    [S6 + 4.2, 0.6, 1.15, 350, 1180], // GR 띠(왼쪽 GR 이름표가 판 안에 남는 축)
    [S6 + 7.2, 0.5, 1, 540, 840],
    [S7 + 4.6, 0.8, 1.1, 660, 900], // THRESHOLD · GR(마이크 옆 말풍선이 판 위 끝에 걸리지 않는 높이)
    [S7 + 7.1, 0.6, 1.15, 760, 860],
    [S7 + 9.6, 0.5, 1, 540, 840],
    [S8 + 0.6, 1.95, 1.04, 540, 860], // 느린 당김(첫 당김 전 2초가 멈춤으로 잡혔다)
    [S8 + 2.6, 0.6, 1.15, RX, 1000], // 좁은 골(아래 손잡이 이름이 판 아래 끝에 걸리지 않는 높이)
    [S8 + 5.3, 0.6, 1.1, 580, 1060], // 손잡이 · 딱지(딱지 오른쪽 끝이 화면 958 안)
    [S8 + 8.6, 0.5, 1, 540, 840],
  ]);

  const lblOp = Math.max(0, Math.min(1, (1.1 - cam.k) / 0.05)); // 판 끝에 붙은 작은 글자: 카메라가 당기면 숨긴다(반쯤 잘린 글자를 두지 않는다)

  // ════════ S ════════
  const sylAt = (list: [number, string, 'red' | 'gray', number][]) => {
    const [a, it] = pick(t, list.map(([at0, s, k, end]) => [at0, {s, k, end}] as [number, {s: string; k: 'red' | 'gray'; end: number}]));
    return it && t < it.end ? {s: it.s, kind: it.k, sc: life(t, a, it.end)} : null;
  };
  const thr = t < S7 + 4.5 ? 75 : tween(t, S7 + 4.5, 4.2, 75, 42, 'power1.inOut');
  const grS7 = (at0: number) => burst(t, at0, Math.max(0, Math.min(3, (75 - tween(at0, S7 + 4.5, 4.2, 75, 42, 'power1.inOut')) / 11)));
  const sState: SState = {
    on: 1,
    gr: Math.max(burst(t, S1 + 1.29, 4, 0.8), burst(t, S1 + 3.0, 4, 0.6), burst(t, S2 + 6.37, 4, 0.7), grS7(S7 + 5.5), grS7(S7 + 7.0), grS7(S7 + 8.5)),
    thr,
    syl: sylAt([
      [S1 + 1.29, '스!', 'red', S1 + 2.4],
      [S1 + 3.0, '츠!', 'red', S1 + 4.3],
      [S2 + 6.37, '스!', 'red', S2 + 7.2],
      [S2 + 7.3, '아', 'gray', S2 + 9.4],
      [S7 + 4.4, '아', 'gray', S7 + 5.35],
      [S7 + 5.5, '스!', 'red', S7 + 6.2],
      [S7 + 6.3, '아', 'gray', S7 + 6.9],
      [S7 + 7.0, '츠!', 'red', S7 + 7.7],
      [S7 + 7.8, '아', 'gray', S7 + 8.4],
      [S7 + 8.5, '스!', 'red', S7 + 9.2],
      [S7 + 9.3, '아', 'gray', S8 + 0.2],
    ]),
    top: t < S1 + 3.5 ? 1 : 1 - tween(t, S1 + 3.5, 0.25, 0, 1), // 카메라가 GR 미터로 가기 전에 걷는다(판 왼쪽 끝에 잘리지 않게)
    labOp: lblOp,
    tag: t >= S2 + 7.73 && t < S3 ? {s: '셀 때만 누른다', kind: 'yellow', sc: pop(t, S2 + 7.73)} : null,
    finger: t >= S7 + 4.2 && t < S7 + 9.3 ? {press: t >= S7 + 4.5 && t < S7 + 8.75, op: fade(t, S7 + 4.2, S7 + 9.3, 0.2)} : null,
    grRing: fade(t, S1 + 3.6, S1 + 5.3, 0.25),
    badges: [
      {n: 1, x: 770, y: 780, sc: t >= S7 + 8.6 && t < S8 ? pop(t, S7 + 8.6) : 0},
      {n: 2, x: 345, y: 520, sc: t >= S7 + 9.35 && t < S8 ? pop(t, S7 + 9.35) : 0},
    ],
    check: t >= S7 + 9.6 && t < S8 ? pop(t, S7 + 9.6) : 0,
  };

  // ════════ B · B2 ════════
  const inS8 = t >= S8;
  const bState: MapState = inS8
    ? {
        lo: 50,
        hi: 15000,
        yel: 1,
        red: 1,
        dot: 0,
        eq: {g: lerp(-9, -3.5, ease(t, S8 + 7.7, 0.9)), q: lerp(2.2, 6, ease(t, S8 + 4.2, 0.8))},
        knobs: {q: lerp(80, 40, ease(t, S8 + 4.2, 0.8)), g: lerp(80, 30, ease(t, S8 + 7.7, 0.9)), ring: fade(t, S8 + 7.6, S9, 0.2), op: ease(t, S8 + 0.3, 0.4)},
        tags: [{s: '노래 내내 깎임 → 조금만', kind: 'yellow', x: 548, y: 1110, size: 30, sc: t >= S8 + 6.3 ? pop(t, S8 + 6.3) : 0}],
        head: '보컬 목소리를 높이별로',
        headOp: lblOp,
      }
    : {
        lo: 50,
        hi: 15000,
        yel: ease(t, S3 + 3.0, 0.3),
        red: ease(t, S3 + 5.37, 0.3),
        dot: 1 - ease(t, S3 + 5.37, 0.3),
        eq: null,
        knobs: null,
        tags: [
          {s: '날카롭게 쏜다', kind: 'yellow', x: 0, cx: YX, y: 1036, size: 30, sc: t >= S3 + 3.13 ? pop(t, S3 + 3.13) : 0},
          {s: '스 · 츠', kind: 'red', x: 0, cx: RX, y: 1112, sc: t >= S3 + 5.37 ? pop(t, S3 + 5.37) : 0},
        ],
        head: '보컬 목소리를 높이별로 펼치면',
        headOp: lblOp,
      };
  const b2State: MapState = {
    lo: B2_LO,
    hi: B2_HI,
    edge: ease(t, S3 + 8.17, 0.7, 'power2.out'), // 「언저리」: 칸 둘레로 점선이 퍼진다
    yel: 1,
    red: 1,
    dot: 0,
    eq: null,
    knobs: null,
    tags: [{s: '겹침', kind: 'yellow', x: 420, y: 590, sc: t >= S3 + 12.57 ? pop(t, S3 + 12.57) : 0}],
    head: '',
    voices: {f: ease(t, S3 + 10.73, 0.5, 'power2.out'), m: ease(t, S3 + 11.29, 0.5, 'power2.out'), over: t >= S3 + 12.57 ? 0.6 + 0.4 * Math.sin((t - S3 - 12.57) * 8) : 0},
    redLab: ease(t, S3 + 8.17, 0.3),
  };

  // ════════ C ════════
  const inS6 = t >= S6;
  const HEAD0 = S6 + 0.4;
  const HEAD_T = 3.3;
  const headX = (u: number) => 130 + 800 * u;
  const passAt = (i: number) => HEAD0 + ((BX(i) + 40 - 130) / 800) * HEAD_T;
  const cState: CState = inS6
    ? {
        drop: SYL.map((_, i) => 1 - tween(t, S6 + i * 0.07, 0.55, 0, 1, 'bounce.out')),
        layer: 1,
        spike: [0, 1, 0, 1, 0],
        press: SYL.map((_, i) => (i === 1 || i === 3 ? tween(t, passAt(i), 0.15, 0, 1, 'power2.out') : 0)),
        gr: SYL.map((_, i) => (i === 1 || i === 3 ? tween(t, passAt(i) - 0.04, 0.12, 0, 1) - tween(t, passAt(i) + 0.7, 0.5, 0, 0.65) : 0)), // 재생 선이 지나간 칸은 옅게
        grOn: ease(t, S6 + 0.25, 0.3),
        head: t >= HEAD0 - 0.1 && t < HEAD0 + HEAD_T + 0.6 ? headX(Math.min(1, Math.max(0, (t - HEAD0) / HEAD_T))) : null,
        tags: [{s: 'GR 미터 = 누르는 양', kind: 'yellow', x: 390, y: 1196, sc: t >= S6 + 6.17 ? pop(t, S6 + 6.17) : 0}],
        dim: 0,
        labOp: lblOp,
      }
    : {
        drop: [0, 0, 0, 0, 0],
        layer: tween(t, S4 + 2.81, 2.6, 0, 1, 'power1.inOut'),
        spike: [0, tween(t, S4 + 5.97, 0.35, 0, 1, 'back.out(2)'), 0, tween(t, S4 + 6.45, 0.35, 0, 1, 'back.out(2)'), 0],
        press: [0, 0, 0, 0, 0],
        gr: [0, 0, 0, 0, 0],
        grOn: 0,
        head: null,
        tags: [
          {s: '노래 내내', kind: 'yellow', x: 150, y: 1120, sc: t >= S4 + 4.3 ? pop(t, S4 + 4.3) : 0},
          {s: '그 글자에서만 잠깐', kind: 'red', x: 470, y: 1120, sc: t >= S4 + 8.49 ? pop(t, S4 + 8.49) : 0},
        ],
        dim: 0,
        labOp: lblOp,
      };

  // ════════ E ════════
  const eState = {
    high: t < S5 + 3.5 ? 50 : tween(t, S5 + 3.5, 1.1, 50, 8, 'power2.inOut'),
    band: 1,
    finger: t >= S5 + 3.2 && t < S5 + 5.0 ? {press: t >= S5 + 3.5 && t < S5 + 4.6, op: fade(t, S5 + 3.2, S5 + 5.0, 0.2)} : null,
    ring: fade(t, S5 + 2.4, S5 + 3.4, 0.2),
    tag: t >= S5 + 4.03 ? pop(t, S5 + 4.03) : 0, // 손잡이가 도는 중에
  };

  // ════════ 3D 가 · 라(Singer3D) ════════
  const gaMap = t < GA_END ? mapLerp(mapLerp(GA0, GA1, ease(t, S2, 0.7, 'power2.out')), GA2, ease(t, S2 + 1.9, 1.1)) : mapLerp(GA2, GA0, ease(t, GA_END, 0.5, 'power2.in'));
  const wind = tween(t, S2 + 0.3, 0.9, 0, 1, 'power1.out'); // 「스」 · 「츠」에 바람 줄이 한 번 흐른다
  const windOp = fade(t, S2 + 0.25, S2 + 2.0, 0.25);
  const raMap = t < S9 + 7.6 ? mapLerp(RA1, RA2, ease(t, S9 + 4.85, 0.65)) : mapLerp(RA2, RA1, ease(t, S9 + 7.6, 0.65));
  const ssSc = t >= S9 + 5.37 ? pop(t, S9 + 5.37) * lerp(1, 0.55, ease(t, S9 + 6.9, 0.35, 'power2.out')) : 0;
  const deDrop = ease(t, S9 + 6.81, 0.3, 'power2.in');
  // 컴포넌트를 렌더 안에서 새로 만들면 프레임마다 3D 캔버스가 다시 생기므로 요소를 돌려주는 함수로 둔다
  const singer = (map: Map) => <Singer3D t={t} head={MHEAD} deg={27} handS={135} squeeze={0} ventRed={false} ventFlash={0} red={RED} yel={YEL} map={map} box={PANEL_BOX} />;
  const gaOverlay = (() => {
    const m = scr(gaMap, [MOUTH[0] + 16, MOUTH[1]]);
    const h = scr(gaMap, [MHEAD[0] - 48, MHEAD[1] - 24]);
    return (
      <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
        {windOp > 0 ? (
          <g fill="none" stroke="#6f8fa6" strokeWidth={7} strokeLinecap="round" opacity={windOp}>
            {[-30, 0, 30].map((d) => (
              <path key={d} d={`M${m[0]} ${m[1] + d * 0.6} Q${(m[0] + h[0]) / 2} ${(m[1] + h[1]) / 2 + d - 30} ${h[0]} ${h[1] + d}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - wind} />
            ))}
          </g>
        ) : null}
        <Tag x={540} y={640} s="치찰음 = 스 · 츠 소리" kind="ink" size={34} sc={t >= S2 + 3.29 && t < GA_END ? pop(t, S2 + 3.29) : 0} />
      </svg>
    );
  })();
  const raOverlay = (() => {
    const m = scr(raMap, MOUTH);
    const bx = m[0] + 90; // 몸통은 얼굴과 마이크 사이 위쪽 빈 곳, 꼬리 끝(bx + 26, by + 112)이 입 오른쪽 위
    const by = m[1] - 125;
    return (
      <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
        <Burst x={bx} y={by} s="스!" sc={ssSc} />
        {t >= S9 + 6.6 ? (
          <g opacity={fade(t, S9 + 6.6, S10 + 2, 0.2)}>
            <Tag x={bx - 10} y={by - 150 + 64 * deDrop} s="디에서" kind="white" size={36} />
            <path d={`M${bx + 70} ${by - 76 + 64 * deDrop} v22 m-14 -14 l14 14 l14 -14`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ) : null}
        <Tag x={92} y={1140} s="소리가 노래 내내 날카로우면 → EQ 살짝" kind="yellow" size={32} sc={t >= S9 + 1.3 ? pop(t, S9 + 1.3) : 0} />
        <Tag x={92} y={1208} s="스 · 츠만 찌르면 → 디에서" kind="red" size={32} sc={t >= S9 + 6.81 ? pop(t, S9 + 6.81) : 0} />
      </svg>
    );
  })();

  // ════════ 3D 나 · 다(Church3D) ════════
  const naCam: Cam3 = {...SEAT, fov: lerp(62, 52, ease(t, S5 + 6.4, 1.4))};
  const daCam: Cam3 = camLerp(BOOTHC, BOOTH_PUSH, ease(t, S7 + 2.3, 1.6, 'power2.in'));
  const naOverlay = (() => {
    const [hx, hy] = project(naCam, SINGER_HEAD);
    const dim = ease(t, NA_AT + 1.9, 1.2); // 「노래 내내 깎여서」 흐려진다
    return (
      <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
        <g filter={dim > 0.3 ? 'url(#e24-blur)' : undefined} opacity={1 - 0.45 * dim}>
          {SYL.map((ch, i) => {
            const rise = tween(t, NA_AT + 0.25 + i * 0.14, 0.6, 0, 1, 'back.out(1.6)');
            if (rise <= 0) return null;
            const x = hx + (i - 2) * 132 - 52;
            const y = hy - 150 - (i % 2 === 0 ? 0 : 36) + 60 * (1 - rise);
            return (
              <g key={i} opacity={Math.min(1, rise * 1.5)}>
                <rect x={x} y={y} width={104} height={80} rx={26} fill="#fff" stroke="#b8bec5" strokeWidth={4} />
                <text x={x + 52} y={y + 56} textAnchor="middle" fontSize={46} fontWeight={900} fill={i === 1 || i === 3 ? '#d9827d' : '#8a9099'}>
                  {ch}
                </text>
              </g>
            );
          })}
        </g>
        <Tag x={130} y={1170} s="가사가 묻혀요" kind="red" size={40} sc={t >= S5 + 8.53 ? pop(t, S5 + 8.53) : 0} />
      </svg>
    );
  })();
  const ring = chanRing(daCam);
  const daOverlay = (
    <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
      <ellipse cx={ring.cx} cy={ring.cy} rx={ring.rx} ry={ring.ry} transform={`rotate(${ring.ang.toFixed(1)} ${ring.cx.toFixed(1)} ${ring.cy.toFixed(1)})`} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={ease(t, S7 + 0.1, 0.35)} />
      <Tag x={96} y={432} s="채널에 디에서가 있으면" kind="yellow" size={36} sc={t >= S7 + 0.4 && t < S7 + 2.3 ? pop(t, S7 + 0.4) : 0} op={1} />
      <Tag x={Math.min(860, Math.max(80, ring.cx + 40))} y={Math.min(1180, Math.max(420, ring.cy - 90))} s="ON" kind="green" size={34} sc={t >= S7 + 2.05 && t < DA_END ? pop(t, S7 + 2.05) : 0} />
    </svg>
  );

  // ── 그림 하나를 그린다 ──
  const draw2d = (body: React.ReactNode) => (
    <div className="cam" style={{transform: camXf(cam)}}>
      <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
        {body}
      </svg>
    </div>
  );
  const picOf = (p: Pic) => {
    switch (p) {
      case 'S':
        return draw2d(<PicS s={sState} />);
      case 'B':
        return draw2d(<PicMap s={bState} id="e24b" />);
      case 'B2':
        return draw2d(<PicMap s={b2State} id="e24b2" />);
      case 'C':
        return draw2d(<PicC s={cState} />);
      case 'E':
        return draw2d(<PicE s={eState} />);
      case 'GA':
        return (
          <>
            {singer(gaMap)}
            {gaOverlay}
          </>
        );
      case 'RA':
        return (
          <>
            {singer(raMap)}
            {raOverlay}
          </>
        );
      case 'NA':
        return (
          <>
            <div className="three" style={{left: VIEW.x, top: VIEW.y, width: VIEW.w, height: VIEW.h}}>
              <Church3D cam={naCam} />
            </div>
            {naOverlay}
          </>
        );
      case 'DA':
        return (
          <>
            <div className="three" style={{left: VIEW.x, top: VIEW.y, width: VIEW.w, height: VIEW.h}}>
              <Church3D cam={daCam} />
            </div>
            {daOverlay}
          </>
        );
    }
  };
  // ── 넘어가기: 지금 보이는 그림(들)과 그 층의 transform · 투명도 ──
  let idx = 0;
  for (let i = 0; i < SEG.length; i++) if (t >= SEG[i][0]) idx = i;
  const [a0, cur, kind, dur] = SEG[idx];
  const prev = idx > 0 ? SEG[idx - 1][1] : null;
  const u = dur > 0 ? Math.min(1, (t - a0) / dur) : 1;
  // 층 이름은 그 그림이 처음 나온 차례 번호로 둔다(넘어가는 동안과 뒤에 같은 이름이라 3D 캔버스가 다시 생기지 않는다)
  const layers: {p: Pic; key: string; style: React.CSSProperties}[] = [];
  const W = (p: Pic, key: string, style: React.CSSProperties) => layers.push({p, key: key === 'o' ? `${p}${idx - 1}` : `${p}${idx}`, style});
  if (u < 1 && prev) {
    const e = tween(u, 0, 1, 0, 1, 'power2.inOut');
    if (kind === 'push' || kind === 'up') {
      const ax = kind === 'push' ? 'X' : 'Y';
      const d = kind === 'push' ? 960 : 880;
      W(prev, 'o', {transform: `translate${ax}(${(-d * e).toFixed(1)}px)`});
      W(cur, 'n', {transform: `translate${ax}(${(d * (1 - e)).toFixed(1)}px)`});
    } else if (kind === 'mic') {
      // S ↔ 가: 3D 마이크가 S의 마이크 그림 자리에서 커지고(가 쪽 map이 움직인다), S는 그 자리에서 사라진다
      if (cur === 'GA') {
        W('S', 'o', {opacity: 1 - tween(u, 0, 0.3, 0, 1)});
        W('GA', 'n', {opacity: tween(u, 0.3, 0.35, 0, 1)});
      } else {
        W('GA', 'o', {opacity: 1 - tween(u, 0, 0.45, 0, 1)});
        W('S', 'n', {opacity: tween(u, 0.45, 0.4, 0, 1)});
      }
    } else if (kind === 'grow') {
      // 다음 그림이 앞 그림의 한 자리(빨간 칸 · 노란 고리)에서 커져 나온다
      const from: [number, number] = cur === 'B2' ? [RX, 745] : [ring.cx, ring.cy];
      const to: [number, number] = cur === 'B2' ? [RX2, 745] : S_RING;
      const k0 = cur === 'B2' ? RW / RW2 : 0.12;
      // B → B2: B도 빨간 칸으로 같이 다가가 두 그림이 한 카메라로 움직인다
      W(prev, 'o', {opacity: 1 - tween(u, 0.3, 0.7, 0, 1), ...(cur === 'B2' ? {transform: lay(from, to, RW2 / RW, e)} : {})});
      W(cur, 'n', {transform: lay(to, from, k0, 1 - e), opacity: tween(u, 0, 0.35, 0, 1)});
    } else {
      W(prev, 'o', {opacity: 1 - e});
      W(cur, 'n', {opacity: e});
    }
  } else W(cur, 'n', {});

  // ── 제목 줄 ──
  const lab = t >= S5 && t < S6 ? '보컬 채널 · 넓게 깎으면' : '보컬 채널 · 디에서';
  const dotRed = t >= S5 && t < S6;
  const panelOut = tween(t, S10 + 0.5, 0.4, 0, 1, 'power2.in');
  const pillOp = fade(t, S10 + 0.8, S10 + 2.75, 0.3);
  const endIn = tween(t, S10 + 2.75, 0.4, 0, 1, 'power2.out');

  // ── 자막(기획서 장면표 자막, 나레이션 낱말 시각에 맞춤) ──
  const caps: [number, React.ReactNode][] = [
    [S1, cap(<>노래할 때 <M>스</M> 소리가</>, '귀를 찌르면')],
    [S1 + 3.25, cap(<>이 <M>디에서</M>는</>, '무엇을 할까요?')],
    [S2, cap(<><M>스 · 츠</M>처럼</>, '바람이 새는 소리')],
    [S2 + 2.5, cap('이 소리를', <><M>치찰음</M>이라고 해요</>)],
    [S2 + 4.75, cap('디에서는 치찰음이', <><M>셀 때만</M></>)],
    [S2 + 7.0, cap('그 소리를', <><M>눌러 주는</M> 기능이에요</>)],
    [S3, cap('날카롭게 쏘는 자리는', <>흔히 <M>2~4 kHz</M></>)],
    [S3 + 5.3, cap('스 · 츠는 흔히 그보다 높은', <><M>6~9 kHz</M> 언저리</>)],
    [S3 + 10.65, cap('목소리마다', <><M>자리가 달라서</M></>)],
    [S3 + 11.95, cap('두 자리가', <><M>겹치기도</M> 해요</>)],
    [S4, cap('두 소리는', <><M>나는 때</M>도 달라요</>)],
    [S4 + 2.75, cap('날카롭게 쏘는 소리는', <><M>노래 내내</M> 깔려 있고</>)],
    [S4 + 5.9, cap('스와 츠는 그 글자에서만', <><M>잠깐</M> 튀어요</>)],
    [S5, cap('스를 줄이려고 EQ로', <>고음을 <M>넓게</M> 깎으면</>)],
    [S5 + 5.25, cap('스가 없는 동안에도', <><M>노래 내내</M> 깎여서</>)],
    [S5 + 8.0, cap('가사가', <><M>묻혀요</M></>)],
    [S6, cap(<><M>디에서</M>는</>, '스와 츠가 셀 때만')],
    [S6 + 2.8, cap(<>그 <M>순간</M>을</>, '눌러요')],
    [S6 + 4.2, cap('누르는 양은', <><M>GR 미터</M>에 보여요</>)],
    [S7, cap(<>채널에 디에서가 <M>있으면</M></>, '켜고')],
    [S7 + 2.65, cap('스레시홀드를', <><M>천천히</M> 내려 보세요</>)],
    [S7 + 5.45, cap('스와 츠가 나올 때만', <><M>GR 미터</M>가 움직이면</>)],
    [S7 + 8.4, cap('그 자리에서', <><M>멈추면</M> 돼요</>)],
    [S8, cap(<>채널에 디에서가 <M>없으면</M></>, 'EQ로 그 칸만')],
    [S8 + 2.9, cap('스가 찌르는 칸만', <><M>좁게</M> 깎아 보세요</>)],
    [S8 + 5.55, cap('이 칸도 노래 내내 깎이니까', <><M>아주 조금만</M> 깎아요</>)],
    [S9, cap('소리가 노래 내내 날카로우면', <><M>EQ</M>로 살짝 깎고</>)],
    [S9 + 5.0, cap('스와 츠만 귀를 찌르면', <><M>디에서</M>로 눌러요</>)],
    [S10, cap('궁금한 주제가 있으면', <><M>댓글</M>로 남겨 주세요</>)],
  ];
  const [capAt, capNode] = pick(t, caps);

  return (
    <div className="ep aa e24" ref={scope}>
      <Defs icons={ICONS} />

      <div id="title" style={{opacity: 1 - endIn}}>
        <div className="lab">
          <span id="tdot" style={{background: dotRed ? '#f0443c' : '#ffbe1a'}} />
          {lab}
        </div>
        <div className="q">
          스·츠만 누르는 기능, <span className="u">디에서</span>
        </div>
      </div>

      {panelOut < 1 ? (
        <div className="fold" style={{transform: `scaleY(${1 - panelOut})`, opacity: 1 - panelOut * 0.6}}>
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
      {SFX.map(([nm, sc0, at0, vol], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${nm}.mp3`)} from={scenes[sc0].from + Math.round(at0 * fps)} volume={vol} />
      ))}
    </div>
  );
};
