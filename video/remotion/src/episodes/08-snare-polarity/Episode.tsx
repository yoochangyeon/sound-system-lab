import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {tween, wipe} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {BH, Board, CY, type Copy, INK, RED, YELLOW} from './Board';
import {BTN_Z, PTR_Z, WA, WCY, Waves, type Line} from './Waves';
import './episode.css';

// 08 마이크 둘인데 왜 얇아질까요? 기획서·스토리보드: video/episodes/08-snare-polarity/
// 위아래 파형 그림(Board.tsx)은 편 내내 하나이고 밀려 나가지 않는다. 페이더 양·극성·덩어리·알갱이·조작부·딱지·자막은
// 모두 시각 t의 식으로 정하고, 타임라인은 4장면 첫머리의 먹색 쓸기만 맡는다. 장면 안 시각은 나레이션의 쉼(silencedetect)에 맞췄다.
// 시험음의 타 시각은 시간표(toneFrom)에서 잰다: 타 간격 0.45초, C는 끔 세 타 → 쉼 0.35초 → 켬 세 타(assets/tone/make.sh)

const A = 'episodes/08-snare-polarity/assets/';
// 세 시험음에 같은 크기를 준다. 얇은 소리가 작은 것 자체가 들려줄 것이라 파일마다 맞추지 않는다(기획서 「소리」)
const TV = 1;
export const SCRIPT: SceneSpec[] = [
  {id: 's1', voice: A + 'voice/s1.mp3', tone: A + 'tone/top3.wav', toneVolume: TV},
  {id: 's2', voice: A + 'voice/s2.mp3', tone: A + 'tone/thin3.wav', toneVolume: TV},
  {id: 's3', voice: A + 'voice/s3.mp3'},
  {id: 's4', voice: A + 'voice/s4.mp3'},
  {id: 's5', voice: A + 'voice/s5.mp3'},
  {id: 's6', voice: A + 'voice/s6.mp3'},
  {id: 's7', voice: A + 'voice/s7.mp3'},
  {id: 's8', voice: A + 'voice/s8.mp3', tone: A + 'tone/off-then-on.wav', toneVolume: TV},
  {id: 's9', voice: A + 'voice/s9.mp3'},
  {id: 's10', voice: A + 'voice/s10.mp3'},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]. 시험음 앞뒤 0.3초에는 두지 않는다
const SFX: [string, number, number][] = [
  ['pop', 0, 0],
  ['click', 1, 1.6],
  ['whoosh', 3, 0],
  ['pop', 5, 0.5],
  ['click', 6, 2.2],
  ['ding', 6, 5.8],
  ['click', 7, 3.4],
  ['click', 8, 4.8],
  ['ding', 8, 7.6],
];

type Step = [at: number, dur: number, to: number, ease?: string];
/** 값이 차례로 바뀐다: v0에서 시작해 at초에 dur초 동안 to로(steps는 시각 순) */
const kf = (t: number, v0: number, steps: Step[]) => steps.reduce((v, [at, dur, to, ease = 'power2.inOut']) => (t < at ? v : tween(t, at, dur, v, to, ease)), v0);
/** at초에 한 번 부풀었다 돌아온다(0 → 1 → 0) */
const bump = (t: number, at: number, dur = 0.35) => (t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur));
/** 톡 튀어나온다 */
const pop = (t: number, at: number) => (t < at ? 0 : tween(t, at, 0.4, 0.5, 1, 'back.out(2.5)'));
/** [시각, 값] 목록에서 지금 값과 그 값이 된 시각 */
function pick<T>(t: number, list: [number, T][]): [number, T | null] {
  let cur: [number, T | null] = [0, null];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}
const inAny = (t: number, ws: [number, number][]) => ws.some(([a, b]) => t >= a && t < b);
/** 구간 [a, b]에 들어오며 0.3초에 켜지고 나가며 0.25초에 꺼진다 */
const win = (t: number, ws: [number, number][], up = 0.3) => Math.max(0, ...ws.map(([a, b]) => Math.min(tween(t, a, up, 0, 1, 'power2.out'), tween(t, b, 0.25, 1, 0, 'power2.in'))));

type Rect = [number, number, number, number];
const R: Record<string, Rect> = {
  topMic: [52, 458, 224, 134],
  botMic: [52, 1008, 224, 134],
  snare: [36, 616, 600, 400],
  mix: [650, 700, 394, 200],
  botWave: [650, 970, 394, 180],
  faderTile: [376, 932, 126, 236],
  polTile: [486, 932, 136, 236],
};

/** 손가락(07편과 같은 그림). 끝이 (x, y)에 오고 손은 오른쪽 아래로 빠진다 */
const Finger: React.FC<{x: number; y: number; on: number}> = ({x, y, on}) => (
  <svg className="hand" width={1} height={1} style={{left: x, top: y + (1 - on) * 110, opacity: Math.min(1, on * 2), zIndex: 11}}>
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

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const S = scenes.map((s) => s.from / fps);
  const ready = scenes.length === SCRIPT.length;
  const scope = useGsapTimeline<HTMLDivElement>(({timeline: tl}) => (ready ? wipe(tl, '#wipe', S[3], INK) : undefined), {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e08" ref={scope} />;
  const [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9] = S;
  // 시험음 시작: A(위만), B(그대로 섞기), C(끔 → 켬). 타 시각 = 시작 + 0, 0.45, 0.9(C의 켬은 + 1.7부터)
  const tA = scenes[0].toneFrom / fps;
  const tB = scenes[1].toneFrom / fps;
  const tC = scenes[7].toneFrom / fps;
  const three = (s: number) => [s, s + 0.45, s + 0.9];
  const hitsA = three(tA);
  const hitsB = three(tB);
  const hitsOff = three(tC);
  const hitsOn = three(tC + 1.7);
  const slow = [S0 + 0.6, S0 + 1.8, S2 + 5.0, S8 + 8.2];
  // 파형 그림(Waves.tsx): s5 첫머리에 판의 파형 칸 기둥이 판 크기로 커지고, s8 첫머리에 돌아온다. s5~s7은 그 안에서 설명한다
  const Z_IN = S4 + 0.35;
  const Z_OUT = S7;
  const ZB = Z_OUT + 0.6;
  const tones = [...hitsA, ...hitsB, ...hitsOff, ...hitsOn];

  // 페이더 양, 아래 마이크 방향, 섞은 소리의 크기. 극성 반전 단추를 누르는 순간 아래 파형이 뒤집히기 시작한다(0.5초, 가운데 선이 축)
  const topF = kf(t, 1, [[S8 + 0.3, 0.3, 0], [S8 + 0.8, 0.6, 1]]);
  const botF = kf(t, 0, [[S1 + 1.6, 0.6, 1], [S8 + 0.3, 0.3, 0], [S8 + 1.9, 0.6, 1]]);
  const flips: [number, number, number][] = [[S6 + 2.2, 0.5, 1], [S7 + 3.4, 0.5, -1], [tC + 1.45, 0.2, 1], [S8 + 0.3, 0.3, -1], [S8 + 4.8, 0.5, 1], [S8 + 5.8, 0.5, -1], [S8 + 6.6, 0.5, 1]];
  const pol = kf(t, -1, flips);
  const m = kf(t, BH, [
    [S1 + 1.6, 0.6, 0],
    [S6 + 5.8, 0.3, 2 * BH],
    [S7 + 0.7, 0.01, 0],
    [tC + 1.7, 0.01, 2 * BH],
    [S8 + 0.3, 0.3, 0],
    [S8 + 0.8, 0.6, BH],
    [S8 + 1.9, 0.6, 0],
    [S8 + 4.8, 0.5, 2 * BH],
    [S8 + 5.8, 0.5, 0],
    [S8 + 6.6, 0.5, 2 * BH],
  ]);
  const red = topF > 0.5 && botF > 0.5 && Math.abs(m) < 12;

  // 덩어리마다 그려진 정도. clr = 가라앉아 빈다, sweep = 펜이 왼쪽에서 오른쪽으로 그린다, hit = 타 하나에 덩어리 하나
  const ev: Record<'T' | 'B' | 'M', Step[][]> = {T: [[], [], []], B: [[], [], []], M: [[], [], []]};
  const clr = (b: 'T' | 'B' | 'M', at: number, d = 0.2) => ev[b].forEach((s) => s.push([at, d, 0]));
  const sweep = (b: 'T' | 'B' | 'M', at: number, d = 0.6) => ev[b].forEach((s, k) => s.push([at + (d * (17 + 79 * k)) / 250, 0.18, 1, 'power1.out']));
  const hit = (b: 'T' | 'B' | 'M', at: number, k: number) => ev[b][k].push([at, 0.12, 1, 'power2.out']);
  const repop = (b: 'T' | 'B' | 'M', at: number, k: number) => ev[b][k].push([at, 0.04, 0.35], [at + 0.05, 0.14, 1, 'power2.out']);
  for (const h of [S0 + 0.6, S0 + 1.8, S2 + 5.0, S8 + 8.2]) {
    clr('T', h + 0.3, 0.08);
    sweep('T', h + 0.4, 0.5);
    if (h > S2) clr('B', h + 0.3, 0.08), sweep('B', h + 0.4, 0.5);
    clr('M', h + 0.65, 0.08);
    sweep('M', h + 0.75, 0.5);
  }
  for (const [hs, boxes] of [[hitsA, ['T', 'M']], [hitsB, ['T', 'B', 'M']]] as const) {
    for (const b of boxes) clr(b, hs[0] - 0.2, 0.12);
    hs.forEach((h, k) => {
      hit('T', h + 0.3, k);
      if (boxes.length === 3) hit('B', h + 0.3, k);
      hit('M', h + 0.45, k);
    });
  }
  clr('T', S3 + 0.1, 0.3);
  clr('B', S3 + 0.1, 0.3);
  clr('M', S3 + 0.1, 0.3);
  sweep('T', S3 + 3.0);
  sweep('B', S3 + 4.9);
  // s5~s7의 판(파형 그림에 덮여 있다): 커지기 전에 위·아래 칸을 비우고, 돌아올 때는 극성 반전을 켠 모양(둘 다 같은 쪽, 섞은 소리 두 배)으로 서 있다
  clr('T', S4, 0.25);
  clr('B', S4, 0.25);
  ev.M.forEach((s) => s.push([S4 + 5.9, 0.01, 1]));
  clr('M', S6 + 4.85, 0.15);
  ev.M.forEach((s) => s.push([S6 + 5.8, 0.01, 1]));
  ev.T.forEach((s) => s.push([S6 + 6.0, 0.01, 1]));
  ev.B.forEach((s) => s.push([S6 + 6.0, 0.01, 1]));
  clr('M', S7 + 0.7, 0.3);
  hitsOff.forEach((h, k) => {
    repop('T', h + 0.3, k);
    repop('B', h + 0.3, k);
    hit('M', h + 0.45, k);
  });
  clr('M', tC + 1.5, 0.15);
  hitsOn.forEach((h, k) => {
    repop('T', h + 0.3, k);
    repop('B', h + 0.3, k);
    hit('M', h + 0.45, k);
  });
  const vis = (b: 'T' | 'B' | 'M') => ev[b].map((s) => kf(t, 1, [...s].sort((x, y) => x[0] - y[0])));
  const visT = vis('T');
  const visB = vis('B');
  const visM = vis('M');

  // 스틱과 가죽: 느린 한 타는 0.5초에 내려와 0.6초에 돌아가고, 시험음의 타는 짧게 친다. s4는 휜 채 멈춘다
  const strike = (h: number, d0: number, d1: number) => (t < h - d0 || t > h + d1 ? 0 : t < h ? tween(t, h - d0, d0, 0, 1, 'power2.in') : tween(t, h, d1, 1, 0, 'power2.out'));
  const env = Math.max(0, ...slow.map((h) => strike(h, 0.5, 0.6)), ...tones.map((h) => strike(h, 0.06, 0.25)), Math.min(tween(t, S3 + 1.0, 0.6, 0, 1, 'power2.in'), tween(t, S3 + 5.9, 0.3, 1, 0, 'back.out(3)')));
  const bend = 30 * env;
  const bundles: [number[], number[]] = [
    [...slow, ...tones, S3 + 2.6],
    [...slow.filter((h) => h > S1), ...tones.filter((h) => h > S1), S3 + 4.5],
  ];
  const ringOf = (h: number) => (hitsA.includes(h) ? 0.75 : hitsOn.includes(h) ? 1 : 0.4);
  const rings: [number, number][] = [];
  for (const h of tones) {
    const n = hitsA.includes(h) ? 2 : hitsOn.includes(h) ? 3 : 1;
    for (let i = 0; i < n; i++) {
      const u = (t - h - 0.12 * i) / 0.9;
      if (u >= 0 && u < 1) rings.push([u, ringOf(h)]);
    }
  }

  // 크기 막대: 위만 5칸, 그대로 섞으면 1칸(빨강), 뒤집어 섞으면 7칸. 시험음에서는 타마다 튀었다 준다
  const up = topF > 0.5 || botF > 0.5;
  const visMean = (visM[0] + visM[1] + visM[2]) / 3;
  const level = !up ? 0 : m < BH ? 1 + (4 * m) / BH : 5 + (2 * (m - BH)) / BH;
  const tonePulse = Math.max(0, ...tones.map((h) => (t >= h && t < h + 0.45 ? Math.exp(-6 * (t - h)) : 0)));
  const inTone = inAny(t, [[tA, tA + 1.4], [tB, tB + 1.4], [tC, tC + 3.1]]);
  const lit = visMean * level * (inTone ? 0.5 + 0.5 * tonePulse : 1);
  const barOn = Math.min(tween(t, S3, 0.2, 1, 0), tween(t, S4 + 0.1, 0.3, 0, 1)) + (t < S3 ? 1 : 0);
  const thin = kf(t, 0, [[S4 + 6.6, 0.4, 1], [S6 + 5.8, 0.4, 0], [tC, 0.2, 1], [tC + 1.6, 0.2, 0], [S8 + 2.5, 0.4, 1], [S8 + 4.8, 0.3, 0], [S8 + 5.8, 0.3, 1], [S8 + 6.6, 0.3, 0]]);
  const problem = inAny(t, [[tB, S3], [S4 + 5.9, S6 + 5.8], [tC, tC + 1.5], [S8 + 2.5, S8 + 4.8], [S8 + 5.8, S8 + 6.6]]);

  // 조작부 칸: 아래 페이더(s2), 극성 반전(s6~s9), s9에는 위 페이더와 아래 칸이 붙는다
  const tileBot = kf(t, 0, [[S1 + 0.6, 0.3, 1, 'power2.out'], [S1 + 3.0, 0.3, 0, 'power2.in']]);
  // 극성 반전 칸은 s6에 파형 그림 안에서 솟아오르고, 돌아올 때 판 자리로 미끄러져 들어간다(그동안 판의 칸은 숨긴다)
  const tilePol = t >= ZB ? 1 : 0;
  const tileTop = t >= S8 ? tween(t, S8, 0.3, 0, 1, 'power2.out') : 0;
  const join = t >= S8 ? tween(t, S8, 0.3, 0, 1, 'power2.out') : 0;
  const [, btnOn] = pick<boolean>(t, [[0, false], [S6 + 2.2, true], [S7 + 3.4, false], [tC + 1.45, true], [S8 + 0.3, false], [S8 + 4.8, true], [S8 + 5.8, false], [S8 + 6.6, true]]);
  const presses = [S6 + 2.2, S7 + 3.4, tC + 1.45, S8 + 4.8, S8 + 5.8, S8 + 6.6];
  const pressed = presses.some((p) => t >= p - 0.05 && t < p + 0.3);
  const stateFlip = Math.min(1, ...[...presses, S8 + 0.3].map((c) => (Math.abs(t - c) < 0.15 ? Math.abs(Math.cos((Math.PI * (t - c + 0.15)) / 0.3)) : 1)));
  const [, name] = pick<string>(t, [[0, '극성 반전'], [S5 + 7.5, '위상 반전'], [S5 + 9.3, '극성 반전']]);
  const nameFlip = Math.min(1, ...[S5 + 7.5, S5 + 9.3].map((c) => (Math.abs(t - c) < 0.15 ? Math.abs(Math.cos((Math.PI * (t - c + 0.15)) / 0.3)) : 1)));
  // s6 미리 보기: 아래 파형의 노란 점선 본이 같은 축·같은 속도(0.5초)로 한 번 뒤집혔다 돌아온다(되풀이하지 않는다)
  const pv = kf(t, -1, [[S5 + 4.0, 0.5, 1], [S5 + 5.6, 0.5, -1]]);
  const previewOn = t >= S5 + 3.8 && t < S5 + 6.3;
  const btnRing = previewOn ? tween(pv, -1, 0.4, 0, 1) : 0;

  // 손가락
  const fingerOn = win(t, [[S1 + 1.0, S1 + 2.5], [S6 + 1.4, S6 + 3.0], [S7 + 2.6, tC + 1.8], [S8 + 0.5, S8 + 7.2]]);
  const BTN: [number, number] = [592, 1043];
  const capY = (f: number, top: boolean) => (top ? 601 : 1101) - 82 * f;
  let fp: [number, number] = BTN;
  if (t >= S5 && t < Z_OUT) fp = BTN_Z;
  else if (t < S6) fp = [439, capY(botF, false)];
  else if (t >= S8) {
    const a: [number, number] = [439, capY(topF, true)];
    const b: [number, number] = [439, capY(botF, false)];
    const lerp = (p: [number, number], q: [number, number], u: number): [number, number] => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
    fp = t < S8 + 1.5 ? a : t < S8 + 2.7 ? lerp(a, b, tween(t, S8 + 1.5, 0.3, 0, 1, 'power2.inOut')) : lerp(b, BTN, tween(t, S8 + 2.7, 0.4, 0, 1, 'power2.inOut'));
  }
  const pressDy = 6 * Math.max(0, ...presses.map((p) => bump(t, p - 0.05, 0.4)));
  const capDownBot = inAny(t, [[S1 + 1.3, S1 + 2.3], [S8 + 1.8, S8 + 2.6]]);
  const capDownTop = inAny(t, [[S8 + 0.7, S8 + 1.5]]);

  // 노란 테두리(포인터): 사라졌다 나타나지 않고 미끄러져 옮겨 간다
  const ptrList: [number, Rect | null][] = [
    [0, null],
    [S1, R.botMic],
    [S1 + 0.6, R.faderTile],
    [S1 + 3.0, null],
    [S2 + 4.4, R.mix],
    [S3, null],
    [S3 + 0.3, R.snare],
    [S3 + 2.0, R.topMic],
    [S3 + 3.9, R.botMic],
    [S4, null],
    [S8 + 4.3, R.polTile],
    [S8 + 7.0, null],
  ];
  const ptrAt = (list: [number, Rect | null][]): [Rect | null, number] => {
    let ptr: Rect | null = null;
    let ptrOp = 0;
    for (let i = 0; i < list.length; i++) {
      const [at, r] = list[i];
      if (t < at) break;
      const prev = i > 0 ? list[i - 1][1] : null;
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
    return [ptr, ptrOp];
  };
  const [ptr, ptrOp] = ptrAt(ptrList);

  // 판 위에 얹는 것들
  const copies: Copy[] = [];
  if (t >= S2 && t < S3) copies.push({cy: CY.mix, h: BH * tween(t, S2, 0.3, 0, 1), color: '#8a8f97', dashed: true});

  const arrows = win(t, [[S0 + 1.2, S0 + 1.9], [S0 + 2.4, S0 + 3.0], [tA, tA + 1.5], [tB, tB + 1.5], [tC, tC + 3.15]], 0.2);
  const mixLabel = inAny(t, [[tA - 0.2, S1], [tB - 0.2, S2], [S7, S8]]) ? '지금 들리는 소리' : '섞은 소리';
  const okDot = !red && m > 80 && visMean > 0.5;

  const [lAt, lTag] = pick<string>(t, [
    [S0 + 1.0, '이어폰이면 더 잘 들려요'],
    [tA - 0.1, '스네어를 본떠 만든 소리'],
    [S1, ''],
    [S1 + 2.6, '이어폰이면 더 잘 들려요'],
    [tB - 0.1, '스네어를 본떠 만든 소리'],
    [S2, ''],
    [S3 + 0.3, '느린 동작'],
    [S4, ''],
    [S7 + 1.0, '이어폰이면 더 잘 들려요'],
    [tC - 0.1, '스네어를 본떠 만든 소리'],
    [S8, ''],
  ]);
  const [rAt, rTag] = pick<string>(t, [
    [S2 + 2.2, '마이크 1개 → 2개, 소리는 ↓'],
    [S3, ''],
    [S8 + 7.6, '더 두꺼운 쪽 = 켬'],
    [S9, ''],
  ]);
  const offOn = t >= S7 + 1.0 && t < S8;
  const offRed = t >= tC && t < tC + 1.5;
  const onGreen = t >= tC + 1.7 && t < S8;

  const [capAtT, capNode] = pick<React.ReactNode>(t, [
    [0, cap(<>스네어 <mark>위 마이크</mark>만</>, '올린 소리예요')],
    [S1, cap(<><mark>아래 마이크</mark>도</>, '같이 올려 볼게요')],
    [tB - 0.2, cap('위와 아래를', <><mark>같이</mark> 올린 소리</>)],
    [S2, cap('하나 더 올렸는데', <>오히려 <mark>얇아졌어요</mark></>)],
    [S2 + 4.4, cap('소리가 왜', <><mark>얇아졌을까요</mark>?</>)],
    [S3, cap('스네어를 치면', <><mark>가죽</mark>이 움직여요</>)],
    [S3 + 1.4, cap(<>위 마이크에서는 <mark>멀어지고</mark></>, <>아래 마이크로는 <mark>다가와요</mark></>)],
    [S4, cap('두 마이크의 파형이', <>서로 <mark>거꾸로</mark>예요</>)],
    [S4 + 3.5, cap('그대로 섞으면', <>낮은 소리가 <mark>지워져요</mark></>)],
    [S5, cap(<mark>극성 반전</mark>, '파형을 위아래로 뒤집어요')],
    [S5 + 7.2, cap(<><mark>위상 반전</mark>이라고</>, '부르는 믹서도 있어요')],
    [S6, cap('아래 마이크의', <><mark>극성 반전</mark>을 켜면</>)],
    [S6 + 3.2, cap('방향이 같아져', <>소리가 <mark>더해져요</mark></>)],
    [S7, cap(<>극성 반전 <mark>끔</mark>과 <mark>켬</mark></>, '이어서 들어 보세요')],
    [tC, cap(<>극성 반전 <mark>끔</mark></>, '얇은 소리')],
    [tC + 1.6, cap(<>극성 반전 <mark>켬</mark></>, '두꺼운 소리')],
    [S8, cap('같이 올렸는데', <>소리가 <mark>얇아지면</mark></>)],
    [S8 + 4.45, cap(<><mark>극성 반전</mark>을 눌러 보고</>, <>더 <mark>두꺼운 쪽</mark>을 고르세요</>)],
    [S9, null],
    [S9 + 0.25, cap('궁금한 주제가 있으면', <><mark>댓글</mark>로 남겨 주세요</>)],
  ]);
  const capAnimAt = capAtT;

  // 파형 그림의 값. 한 순간에 움직이는 것은 지금 말하는 것 하나(창, 펜, 미끄러지는 본, 뒤집힘, 포인터 가운데 하나)
  function wavesAt(): React.ComponentProps<typeof Waves>['s'] {
    const zu = t < Z_OUT ? tween(t, Z_IN, 0.6, 0, 1, 'power2.inOut') : tween(t, Z_OUT, 0.6, 1, 0, 'power2.inOut');
    const frame = t < Z_OUT ? Math.min(tween(t, S4, 0.2, 0, 1), tween(zu, 0.6, 0.4, 1, 0)) : Math.min(tween(1 - zu, 0, 0.4, 0, 1), tween(t, ZB, 0.3, 1, 0));
    // s5: 펜 끝을 묶은 세로 점선 하나가 지나가며 위·아래 파형을 같은 순간에 반대쪽으로 그린다
    const drawn = tween(t, S4 + 1.15, 1.2, 0, 1, 'power1.inOut');
    const pen = t >= S4 + 1.15 && t < S4 + 2.4 ? 420 + 565 * drawn : null;
    const lines: Line[] = [];
    // s5: 두 파형의 본이 가운데 칸으로 모여 맞붙고, 서로 깎여 납작해진다
    if (t >= S4 + 4.0 && t < S4 + 5.8) {
      const u = tween(t, S4 + 4.0, 0.8, 0, 1, 'power2.inOut');
      const c = tween(t, S4 + 5.0, 0.8, 1, 0, 'power2.inOut');
      lines.push({cy: WCY.top + (WCY.mix - WCY.top) * u, a: WA * c}, {cy: WCY.bot + (WCY.mix - WCY.bot) * u, a: -WA * c});
    }
    if (previewOn) lines.push({cy: WCY.bot, a: WA * pv, color: YELLOW, dashed: true, width: 6});
    if (t >= S6 + 2.2 && t < S6 + 3.2) lines.push({cy: WCY.bot, a: -WA, color: '#8a8f97', dashed: true});
    // s7: 같은 쪽이 된 두 본이 가운데 칸으로 모여 포개지고, 두 배 높이가 된다
    if (t >= S6 + 4.9 && t < S6 + 5.5) {
      const u = tween(t, S6 + 4.9, 0.6, 0, 1, 'power2.inOut');
      lines.push({cy: WCY.top + (WCY.mix - WCY.top) * u, a: WA}, {cy: WCY.bot + (WCY.mix - WCY.bot) * u, a: WA * pol});
    }
    const [zp, zpOp] = ptrAt([
      [0, null],
      [S5 + 0.2, PTR_Z.tile],
      [S5 + 3.6, PTR_Z.bot],
      [S5 + 6.9, PTR_Z.tile],
      [S6 + 4.6, PTR_Z.mix],
      [Z_OUT - 0.3, null],
    ]);
    const [tagAt, tag] = pick<React.ReactNode>(t, [
      [0, null],
      [S4 + 0.95, (<><b>파형</b>마이크가 받은 떨림을 그린 모양</>)],
      [S5 + 0.5, (<><b>극성</b>신호의 +와 − 방향</>)],
      [S5 + 7.3, (<><b>위상 반전</b>믹서 매뉴얼에 적힌 이 단추의 이름</>)],
      [S6, null],
    ]);
    return {
      zu,
      frame,
      top: WA * topF,
      bot: WA * botF * pol,
      drawn,
      yellow: t >= S6 + 3.3 && t < S6 + 3.9,
      mix: WA * (1 + tween(t, S6 + 5.5, 0.3, 0, 1, 'power2.out')),
      mixOn: t >= S6 + 5.5 ? 1 : 0,
      red: t >= S4 + 5.7 ? Math.min(tween(t, S4 + 5.7, 0.2, 0, 1), tween(t, S6 + 4.85, 0.15, 1, 0)) : 0,
      lines,
      pen,
      tile: t >= S5 && t < ZB ? tween(t, S5, 0.3, 0, 1, 'power2.out') : 0,
      tileBack: t >= Z_OUT ? 1 - zu : 0,
      btn: {
        name: name ?? '극성 반전',
        nameFlip,
        nameYellow: inAny(t, [[S5 + 0.5, S5 + 2.7], [S5 + 6.9, S6]]),
        btnOn: btnOn ?? false,
        btnDown: pressed,
        btnBounce: bump(t, S5 + 0.5, 0.3),
        btnRing,
        stateFlip,
      },
      ptr: zp,
      ptrOp: zpOp,
      tag,
      tagScale: pop(t, tagAt),
    };
  }

  const rigOn = tween(t, S9, 0.3, 1, 0);
  const waves = wavesAt();
  const tag = (at: number, text: string, left: number, width: number, cls = '') =>
    text ? (
      <div className={'tag ' + cls} style={{left, top: 1172, width, transform: `scale(${pop(t, at)})`}}>
        {text}
      </div>
    ) : null;
  // s4 간격 자: 위 마이크 아래(582) ~ 가죽 가운데, 가죽 가운데 ~ 아래 마이크 위(1018). 가죽이 휘는 만큼 위는 늘고 아래는 준다
  const rulerOn = t >= S3 + 0.3 && t < S4 ? Math.min(tween(t, S3 + 0.3, 0.3, 0, 1), tween(t, S4 - 0.3, 0.3, 1, 0)) : 0;
  const headC = 685 + bend;

  return (
    <div className="ep aa e08" ref={scope}>
      <Defs />

      {/* 제목(A안): 라벨 점은 노랑, 얇아진 소리일 때 빨강. 끝에 체크 */}
      <div id="title" style={{opacity: rigOn, transform: `translateY(${-40 * (1 - rigOn)}px)`}}>
        <div className="lab">
          <span id="tdot" style={{background: problem ? RED : YELLOW}} />
          극성 반전 · 스네어 위아래 마이크
        </div>
        <div className="q">
          <span>
            마이크 둘인데 왜 <span className="u">얇아질까요</span>?
          </span>
          <span className="ok" style={{transform: `scale(${pop(t, S8 + 7.6)})`}}>
            ✓
          </span>
        </div>
      </div>

      <div style={{opacity: rigOn, display: rigOn > 0 ? 'block' : 'none'}}>
        <Board
          s={{
            t,
            topF,
            botF,
            pol,
            visT,
            visB,
            visM,
            m,
            red,
            mixLabel,
            lit,
            barOn,
            okDot,
            thin,
            bend,
            stickDy: 18 * env + bend,
            headYellow: t >= S3 + 0.3 && t < S4,
            bumpYellow: (t >= S3 && t < S4) || (t >= S6 + 3.3 && t < S6 + 3.9),
            bundles,
            lampFlash: [bump(t, S2 + 1.8), bump(t, S2 + 2.2)],
            wiggle: [t >= S3 + 2.0 && t < S3 + 2.5 ? (t - S3 - 2.0) / 0.5 : 0, [S1, S3 + 3.9, S6].map((a) => (t >= a && t < a + 0.5 ? (t - a) / 0.5 : 0)).reduce((x, y) => x + y)],
            arrows,
            rings,
            copies,
            tileTop,
            tileBot,
            tilePol,
            join,
            capDownTop,
            capDownBot,
            btnOn: btnOn ?? false,
            btnDown: pressed,
            btnBounce: bump(t, S5 + 0.5, 0.3),
            stateFlip,
            name: name ?? '극성 반전',
            nameFlip,
            nameYellow: inAny(t, [[S5 + 0.5, S5 + 2.7], [S5 + 6.9, S6]]),
            btnRing,
          }}
        >
          {/* s3: 위만일 때 덩어리(점선)에서 빨간 줄까지 내려 긋는 화살표, 노란 물음표 */}
          {t >= S2 + 0.6 && t < S3 ? (
            <svg className="layer" width={1080} height={1920} style={{zIndex: 2}}>
              <line x1={815} y1={770} x2={815} y2={770 + 24 * tween(t, S2 + 0.6, 0.4, 0, 1)} stroke={RED} strokeWidth={6} strokeLinecap="round" />
              <path d={`M805 ${786 + 0} L815 798 L825 786`} fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={tween(t, S2 + 0.9, 0.1, 0, 1)} />
            </svg>
          ) : null}
          {t >= S2 + 4.4 && t < S3 ? (
            <div className="qm" style={{left: 850, top: 720, transform: `scale(${pop(t, S2 + 4.4)}) rotate(${8 * Math.sin(Math.PI * 4 * Math.min(1, Math.max(0, (t - S2 - 5.3) / 0.6)))}deg)`}}>
              ?
            </div>
          ) : null}

          {/* s4: 간격 자 둘과 딱지 「멀어짐」「다가옴」 */}
          {rulerOn > 0 ? (
            <>
              <div className="ruler" style={{left: 86, top: 584, height: headC - 6 - 584, opacity: rulerOn}} />
              <div className="ruler" style={{left: 86, top: headC + 6, height: 1016 - headC - 6, opacity: rulerOn}} />
              {t >= S3 + 2.1 ? (
                <div className="tag sm" style={{left: 106, top: 596, width: 124, transform: `scale(${pop(t, S3 + 2.1)})`}}>
                  멀어짐
                </div>
              ) : null}
              {t >= S3 + 4.0 ? (
                <div className="tag sm" style={{left: 106, top: 944, width: 124, transform: `scale(${pop(t, S3 + 4.0)})`}}>
                  다가옴
                </div>
              ) : null}
            </>
          ) : null}

          {/* 딱지 줄(판 안 맨 아래 y 1172~1232) */}
          {t < S9 ? tag(lAt, lTag ?? '', 54, 380) : null}
          {t < S9 ? tag(rAt, rTag ?? '', 460, 470) : null}
          {offOn ? (
            <>
              <div className={'tag ' + (offRed ? 'red' : 'off')} style={{left: 460, top: 1172, width: 225, transform: `scale(${pop(t, S7 + 1.0)})`}}>
                끔
              </div>
              <div className={'tag ' + (onGreen ? 'green' : 'off')} style={{left: 705, top: 1172, width: 225, transform: `scale(${pop(t, S7 + 1.15)})`}}>
                켬
              </div>
            </>
          ) : null}

          {ptr && ptrOp > 0 ? <div className="ptr" style={{left: ptr[0], top: ptr[1], width: ptr[2], height: ptr[3], opacity: ptrOp}} /> : null}
          {t >= S4 && t < ZB + 0.3 ? <Waves s={waves} /> : null}
          {fingerOn > 0 ? <Finger x={fp[0]} y={fp[1] + pressDy} on={fingerOn} /> : null}
        </Board>
      </div>

      {/* 10. 끝 화면: 뮤와 계정 이름(사이트 주소 없음) + 댓글을 청하는 자막 */}
      {t >= S9 + 0.25 ? (
        <>
          <div className="mue" style={{left: 350, top: 620, width: 380, height: 358, opacity: tween(t, S9 + 0.25, 0.15, 0, 1), transform: `translateY(${tween(t, S9 + 0.25, 0.45, 30, 0, 'power2.out')}px) scale(${tween(t, S9 + 0.25, 0.45, 0.8, 1, 'back.out(2.5)')})`}}>
            <svg viewBox="-6 0 212 200">
              <use href="#mue-base" />
            </svg>
          </div>
          <div className="end" style={{opacity: tween(t, S9 + 0.6, 0.3, 0, 1), transform: `translateY(${tween(t, S9 + 0.6, 0.3, 24, 0, 'power2.out')}px)`}}>
            뮤트 좀 풀어주세요
            <small>unmute_please_</small>
          </div>
        </>
      ) : null}

      {/* 자막: 바뀔 때 살짝 올라온다. 첫 자막은 썸네일이므로 0초에 있다 */}
      {capNode ? (
        <div className="caption" style={capAnimAt > 0 ? {transform: `translateY(${tween(t, capAnimAt, 0.3, 24, 0, 'power2.out')}px)`, opacity: tween(t, capAnimAt, 0.3, 0, 1)} : undefined}>
          {capNode}
        </div>
      ) : null}

      <div id="wipe" className="wipe" />

      <Voices scenes={scenes} />
      {SFX.map(([nm, sc, at], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${nm}.mp3`)} from={scenes[sc].from + Math.round(at * fps)} />
      ))}
    </div>
  );
};

