import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {camAt, camXf, tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {Console, type ConsoleS, DX, L0, RED, Stage, type StageS, XSN, XSW, YEL, ydb} from './Pics';
import './episode.css';

// 12 반주만 한 번에 줄이는 법(제목 고침 2026-12-14, 앞 제목 「반주만 한 번에 줄이려면요?」). 기획서·스토리보드: video/episodes/12-dca-keep-balance/
// 그림 넷(A 무대와 방송실, B 콘솔, C 높낮이 모양, D 소리가 가는 길)을 다가가기·접기·펼치기로 오간다(기획서 「고침 1」).
//  - A ↔ B: 작은 콘솔이 그 자리에서 커져 판을 채운다. 두 층이 같은 기준점(작은 콘솔의 첫 페이더 0 dB 자리 = B 킥 손잡이 0 dB 자리)을 두고
//    같은 배율로 커지므로 작은 손잡이 일곱이 채널 칸 일곱으로 겹쳐 이어진다
//  - B ↔ C, B ↔ D: <Console>의 zc·fd 값 하나로 같은 부품이 자리·크기를 바꾼다
// 모든 값은 시각 t의 식이다. 미터 = 채널 손잡이 + DCA(채널 손잡이는 DCA를 움직여도 제자리, 기획서 「확인할 것」 2번 기본값).
// 고침 2(2026-12-15): s1·s2 나레이션을 다시 받고 0초부터 그림 B(채널 여섯 칸 + 손 둘 + 빨간 미터 넷)로 연다. 그림 A는 s6 끝(결과)에만 나온다.
//  판 안 그림 전체에 카메라(shared/motion.ts의 camAt·camXf)를 걸어 2~3초마다 말하는 곳으로 밀고 돌아온다(스킬 video-screen-rules 6절).
//  밀린 뒤 글자가 반쯤 잘리지 않게 축을 골랐다: 이름표 줄(y 410~490)과 B 스피커 글자(y 1174~1254), D 스피커 글자(y 1140~1230)는 다 들어오거나 다 나간다.
// 장면 안 시각은 나레이션의 쉼(silencedetect)에 맞췄다. 시험음은 시간표(toneFrom)에서 잰다(0 dB 1.2초 → −8 dB 1.2초).

const A = 'episodes/12-dca-keep-balance/assets/';
export const SCRIPT: SceneSpec[] = [
  {id: 's1', voice: A + 'voice/s1.mp3'},
  {id: 's2', voice: A + 'voice/s2.mp3'},
  {id: 's3', voice: A + 'voice/s3.mp3'},
  {id: 's4', voice: A + 'voice/s4.mp3', tone: A + 'tone/chord-0-then-8.wav', toneVolume: 0.8},
  {id: 's5', voice: A + 'voice/s5.mp3'},
  {id: 's6', voice: A + 'voice/s6.mp3'},
  {id: 's7', voice: A + 'voice/s7.mp3'},
  {id: 's8', voice: A + 'voice/s8.mp3', length: 3.9},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]. 시험음 앞뒤 0.3초에는 두지 않는다
const SFX: [string, number, number][] = [
  ['click', 0, 0.15],
  ['pop', 0, 1.5],
  ['pop', 2, 3.0],
  ['click', 3, 1.0],
  ['click', 5, 5.7],
  ['ding', 5, 7.9],
  ['ding', 6, 5.6],
  ['pop', 7, 0.4],
];

type Step = [at: number, dur: number, to: number, ease?: string];
const kf = (t: number, v0: number, steps: Step[]) => steps.reduce((v, [at, dur, to, ease = 'power2.inOut']) => (t < at ? v : tween(t, at, dur, v, to, ease)), v0);
const bump = (t: number, at: number, dur = 0.35) => (t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur));
const pop = (t: number, at: number) => (t < at ? 0 : tween(t, at, 0.4, 0.5, 1, 'back.out(2.5)'));
const win = (t: number, ws: [number, number][], up = 0.3) => Math.max(0, ...ws.map(([a, b]) => Math.min(tween(t, a, up, 0, 1, 'power2.out'), tween(t, b, 0.25, 1, 0, 'power2.in'))));
const inAny = (t: number, ws: [number, number][]) => ws.some(([a, b]) => t >= a && t < b);
function pick<T>(t: number, list: [number, T][]): [number, T | null] {
  let cur: [number, T | null] = [0, null];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}
type Rect = [number, number, number, number];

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
  // 타임라인은 비워 둔다: 이 편은 모든 움직임을 t의 식으로 계산한다(먹색 쓸기를 쓰지 않는 편, 기획서 「고침 1」)
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e12" ref={scope} />;
  const [S1, S2, S3, S4, S5, S6, S7, S8] = scenes.map((s) => s.from / fps);
  const T0 = scenes[3].toneFrom / fps; // 시험음 시작(0 dB), T0 + 1.2에 −8 dB
  const tone = t >= T0 && t < T0 + 2.4;

  // ── 값 ──
  // DCA 움직임: [시작, 길이, 값]. 움직이는 동안 노란 점이 조종선을 달린다
  const dSteps: Step[] = [
    [S3 + 5.9, 0.35, -2],
    [S3 + 6.4, 0.35, 0],
    [S3 + 6.9, 0.35, -2],
    [S3 + 7.4, 0.35, 0],
    [S4 + 1.0, 0.8, -8],
    [S4 + 7.75, 0.3, 0],
    [T0 + 1.2, 0.06, -8, 'power1.out'],
    [S5 + 0.0, 0.8, 0],
    [S5 + 6.2, 0.35, -2],
    [S5 + 6.7, 0.35, 0],
    [S5 + 7.2, 0.35, -2],
    [S5 + 7.7, 0.35, 0],
    [S6 + 5.7, 0.8, -8],
    [S7 + 1.2, 0.4, 0],
    [S7 + 2.4, 0.8, -8],
  ];
  const d = kf(t, 0, dSteps);
  // 조종이 가는 때(노란 점): 손으로 움직일 때만. 시험음 때는 한 번, s5에서 0으로 돌아갈 때와 s7 첫 올림에는 없다
  const waveFrom: [number, number][] = [
    [S3 + 5.9, 1.85],
    [S4 + 1.0, 0.8],
    [T0 + 1.2, 0.1],
    [S5 + 6.2, 1.85],
    [S6 + 5.7, 0.8],
    [S7 + 2.4, 0.8],
  ];
  const waves = waveFrom.flatMap(([a, dur]) => [...Array(Math.max(1, Math.round(dur / 0.25)))].map((_, k) => a + k * 0.25)).filter((w0) => t >= w0 && t < w0 + 0.9);

  // 0초: 손 둘이 킥·베이스를 잡고 있고 곧바로 내린다(0.15초부터). 마이크는 「말이 시작되면」에 오른다
  const kick = kf(t, 0, [[0.15, 0.6, -8], [S3 + 0.0, 0.4, 0]]);
  const bass = kf(t, -2, [[0.15, 0.6, -10], [S3 + 0.0, 0.4, -2]]);
  const mic = kf(t, -30, [[S1 + 0.9, 0.5, 0], [S6 + 0.0, 0.5, -30], [S6 + 4.6, 0.5, 0]]);
  const knobs = [kick, L0[1], L0[2], bass, L0[4], L0[5], mic];
  // 출렁임: s1~s3는 채널마다 조금씩(노래 동안), s4부터는 모양을 보여야 하므로 여섯이 똑같이만 출렁인다(시험음 때 조금 크게)
  const own = t < S4 ? 0.5 : 0;
  const common = tone ? 0.7 * Math.sin(2 * Math.PI * 2.2 * t) : 0;
  const levels = knobs.map((k, i) => (i < 6 ? k + d + common + own * Math.sin(2 * Math.PI * (1.3 + 0.17 * i) * t + i * 1.7) : k));
  const lin = levels.map((l) => (l <= -29 ? 0 : 10 ** (l / 20)));
  const amp = lin.reduce((a, b) => a + b, 0) / 4.96;

  // 그림 사이 넘어가기
  const zAB = kf(t, 1, [[S6 + 6.9, 0.6, 0], [S7 + 0.7, 0.5, 1]]);
  const nar = kf(t, 0, [[S3 + 0.2, 0.4, 1]]);
  const zc = kf(t, 0, [[S4 + 5.3, 0.5, 1], [S5 + 0.0, 0.3, 0]]);
  const fd = kf(t, 0, [[S5 + 0.3, 0.5, 1], [S6 + 0.0, 0.5, 0]]);
  const panelOut = tween(t, S8, 0.35, 0, 1, 'power2.in');

  // A ↔ B: 기준점 P(작은 콘솔 첫 페이더의 0 dB) ↔ Q(B 킥 손잡이의 0 dB), 배율 = B 칸 간격 / 작은 페이더 간격(54)
  const spacing = 128 + (106 - 128) * nar;
  const sMax = spacing / 54;
  const P: [number, number] = [460, 1090];
  const Q: [number, number] = [XSW[0] + (XSN[0] - XSW[0]) * nar + 8 * (1 - nar) + 30, 650];
  const sc = sMax ** zAB;
  const g = (sc - 1) / (sMax - 1);
  const anchor = [P[0] + (Q[0] - P[0]) * g, P[1] + (Q[1] - P[1]) * g];
  const aOp = 1 - tween(zAB, 0.25, 0.5, 0, 1);
  const bOp = tween(zAB, 0.15, 0.5, 0, 1);
  const aT = `translate(${anchor[0]}px, ${anchor[1]}px) scale(${sc}) translate(${-P[0]}px, ${-P[1]}px)`;
  const bT = `translate(${anchor[0]}px, ${anchor[1]}px) scale(${sc / sMax}) translate(${-Q[0]}px, ${-Q[1]}px)`;

  // 그림 A는 s6 끝(할 일을 한 뒤의 결과)에만 나온다: 말풍선은 크게, 음표는 작게
  const stage: StageS = {
    t,
    talk: 1,
    bubble: 1.25,
    preview: 0,
    small: tween(t, S6 + 7.9, 0.6, 0, 1), // 음표가 크게 떴다가(전) 「반주만 잔잔하게」에 작아진다(후)
    micKnob: mic,
    dca: d,
    ring: 0,
    micFill: bump(t, S6 + 7.9, 0.6),
    amp: Math.min(1.2, amp),
  };

  // 손: 채널 둘(s2), DCA 하나(s3·s4·s6). 손잡이 가운데에 붙어 같이 움직인다
  const xsNow = XSW.map((v, i) => v + (XSN[i] - v) * nar);
  const wNow = 112 - 16 * nar;
  const oNow = (wNow - 96) / 2;
  const twoOn = t < S3 + 0.1 ? 1 : tween(t, S3 + 0.1, 0.25, 1, 0, 'power2.in');
  const shake = t > S2 + 3.45 && t < S3 ? 4 * Math.sin(2 * Math.PI * 7 * t) : 0;
  const twoDown = t < S3;
  const dcaOn = win(t, [[S3 + 5.6, S3 + 7.9], [S4 + 0.6, S4 + 2.2], [S6 + 5.3, S6 + 6.7]]);
  const dcaDown = inAny(t, [[S3 + 5.85, S3 + 7.8], [S4 + 0.95, S4 + 1.9], [S6 + 5.65, S6 + 6.55]]);
  const hands = [
    {x: xsNow[0] + oNow + 30 + shake, y: ydb(kick), on: twoOn, down: twoDown},
    {x: xsNow[3] + oNow + 30 - shake, y: ydb(bass), on: twoOn, down: twoDown},
    {x: DX + 55, y: ydb(d), on: dcaOn, down: dcaDown},
  ];

  // 빨간 미터 넷: 0초부터 켜 있고, 「손이 모자라요」에서만 깜빡인다
  const redOn = t < S3 && (t < S2 + 3.45 || Math.floor((t - S2 - 3.45) * 4) % 2 === 0);
  const routeLit = [...Array(7)].map((_, i) => bump(t, S5 + 3.1 + 0.3 * i, 0.6));
  const shapeIn = (a: number, b: number) => Math.min(tween(t, a, 0.3, 0, 1), tween(t, b, 0.25, 1, 0));
  const yellowD = t < S4 + 6.2 ? 0 : t < S4 + 7.0 ? tween(t, S4 + 6.2, 0.8, 0, -8, 'power2.inOut') : t < S5 ? d + common : d;
  const num1: Rect = [XSN[6] + 21, 511, 54, 54]; // 딱지 줄 끝(마이크 칸 위 빈 곳): 이름표·딱지 사이는 18px뿐이라 옆에 둔다
  const num2: Rect = [DX + 25, 820, 60, 60];

  const con: ConsoleS = {
    t,
    nar,
    zc,
    fd,
    knobs,
    levels,
    d,
    dcaRise: tween(t, S3 + 0.9, 0.35, 0, 1, 'back.out(1.6)'),
    ctl: t < S6 + 1.0 ? tween(t, S3 + 2.9, 0.8, 0, 1, 'power1.inOut') : tween(t, S6 + 1.0, 0.8, 0.15, 1, 'power1.inOut'),
    chips: [0, 1, 2, 3, 4, 5].map((i) => pop(t, S3 + 3.0 + (5 - i) * 0.12) * (1 + 0.25 * bump(t, S6 + 1.0 + i * 0.12, 0.4))),
    nameOn: [1, 1, 1, 1, 1, 1, tween(mic, -29, 29, 0, 1)],
    // 이름표: 「반주 채널은 여섯 개」에 차례로, s2 「드럼, 베이스, 기타」에 낱말마다 다시 튄다
    nameBounce: [0, 1, 2, 3, 4, 5, 6].map((i) => (i < 6 ? Math.max(bump(t, S1 + 1.45 + i * 0.15, 0.3), bump(t, S2 + (i < 3 ? 0.3 : i === 3 ? 0.95 : 1.85), 0.35)) : 0)),
    targets: tween(t, S3 + 0.1, 0.3, 1, 0),
    checks: [0, 1, 2, 3, 4, 5, 6].map((i) => ((i === 0 || i === 3) && t < S3 + 0.1 ? pop(t, 0.75) : 0)),
    red: [t < 0.75, redOn, redOn, t < 0.75, redOn, redOn, false], // 킥·베이스도 체크(0.75초) 전까지는 빨강
    minus: t < S4 + 2.6 || t >= S5 ? 0 : pop(t, S4 + 2.6),
    arrows: t < S5 ? tween(t, S4 + 2.6, 0.4, 0, 1, 'power2.out') : 0,
    shapeGhost: Math.max(shapeIn(S4 + 5.9, S5 + 0.1), shapeIn(S7 + 1.3, S8)),
    shapeYellow: Math.max(shapeIn(S4 + 6.2, S5 + 0.1), shapeIn(S7 + 1.4, S8)),
    yellowD,
    shapeFlash: bump(t, S4 + 6.95, 0.5),
    sweep: t >= S7 + 4.3 && t < S7 + 5.4 ? tween(t, S7 + 4.3, 1.1, 0, 1, 'power1.inOut') : -1,
    waves,
    emptyGroove: t < S6 ? tween(t, S5 + 1.35, 0.4, 0, 1, 'power2.out') : 0,
    cross: t < S6 ? pop(t, S5 + 1.75) : 0,
    routeLit,
    spkBump: bump(t, S5 + 3.1 + 0.3 * 7, 0.45),
    amp,
    hands,
    nums: [
      {n: '1', r: num1, s: pop(t, S6 + 2.0) * (1 + 0.3 * bump(t, S7 + 1.3, 0.4))},
      {n: '2', r: num2, s: pop(t, S6 + 5.6) * (1 + 0.3 * bump(t, S7 + 2.4, 0.4))},
    ],
  };

  // 노란 테두리(B·D 위): 미끄러져 옮겨 간다
  const ptrList: [number, Rect | null][] = [
    [0, null],
    [S1 + 1.5, [36, 398, 776, 654]], // 「반주 채널 여섯 개를」: 악기 여섯 칸
    [S1 + 3.5, null],
    [S3 + 1.3, [DX - 10, 498, 130, 552]],
    [S3 + 2.8, null],
    [S5 + 0.9, [DX - 10, 460, 130, 420]],
    [S5 + 3.0, [40, 590, 915, 690]],
    [S5 + 6.0, [50, 426, 910, 52]],
    [S6, null],
    [S6 + 0.9, [38, 508, 646, 60]],
    [S6 + 2.7, null],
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

  // 카메라(고침 2): 2~3초마다 지금 말하는 곳으로 밀고 돌아온다. [시각, 초, 배율, 축 x, 축 y]. 축은 화면 좌표(B와 같다)
  //  새 부품이 나오거나 그림이 바뀌기 직전에는 1배. 카메라가 옮겨 가는 동안 다른 부품을 새로 움직이지 않는다
  const cam = camAt(t, [
    [S1 + 3.7, 0.6, 1.14, 112, 300], // 「손은 두 개뿐」: 일곱 칸을 다 담은 채로 손 쪽으로(스피커 글자는 밖)
    [S2 - 0.4, 0.5, 1.1, 300, -40], // s2 「드럼, 베이스, 기타」 이름표
    [S2 + 2.6, 0.6, 1.14, 280, 1210], // 「하나씩 내리기엔 손이 모자라요」: 손과 빨간 미터(이름표 줄은 밖)
    [S3 - 0.5, 0.5, 1], // DCA 칸이 솟기 전
    [S3 + 1.3, 0.6, 1.2, 750, 480], // DCA 칸(킥 칸은 다 나간다)
    [S3 + 2.6, 0.5, 1], // 조종선과 딱지 여섯
    [S3 + 5.2, 0.5, 1.1, 184, -40], // 손이 DCA를 움직이면 여섯이 같이
    [S4 + 0.1, 0.45, 1.2, 750, 480], // DCA를 −8 dB
    [S4 + 2.0, 0.5, 1], // 「−8」 딱지 여섯
    [S4 + 3.3, 0.6, 1.1, 184, 1490], // 같은 길이 화살표와 「−8」(이름표 줄은 밖)
    [S4 + 4.7, 0.5, 1], // B → C 전
    [S4 + 7.1, 0.6, 1.1, 360, 1150], // C: 포개진 모양 선과 시험음 때 내려가는 DCA(위 「DCA 1」 딱지 줄은 밖, 아래 이름은 제자리라 딱지 줄에 가리지 않는다)
    [S5 - 0.45, 0.4, 1], // C → D 전
    [S5 + 0.8, 0.5, 1.1, 200, 1110], // 칸 줄·DCA·✕·스피커 글자가 다 들어오는 축(당기는 동안에도 판 끝이 글자를 지나가지 않는다)
    [S5 + 2.6, 0.4, 1], // 채널마다 메인으로 가는 길
    [S5 + 5.5, 0.5, 1.12, 150, 780], // 조종선과 상자 줄
    [S6 - 0.45, 0.4, 1], // D → B 전
    [S6 + 0.55, 0.45, 1.1, 184, -40], // 「DCA 1」 딱지와 번호 1
    [S6 + 4.0, 0.5, 1.2, 750, 480], // 마이크가 오르고 번호 2, DCA를 −8 dB
    [S6 + 6.45, 0.45, 1], // B → A 전
    [S7 + 1.7, 0.6, 1.2, 750, 480], // 정리: DCA 하나를 내린다
    [S7 + 3.5, 0.6, 1], // 균형 그대로(모양 선을 빛이 훑는다)
  ]);

  // 딱지 줄(판 안 아래 왼쪽, 두 줄)
  type Tag = [string, string?];
  const [t0At, t0] = pick<Tag | null>(t, [
    [-1, ['반주 6채널']],
    [S1 + 0.9, ['말 시작']],
    [S1 + 1.5, ['반주만 한 번에?']],
    [S2, null],
    [S2 + 3.45, ['넷은 그대로', 'red']],
    [S3, null],
    [S3 + 1.3, ['DCA']],
    [S3 + 3.0, ['반주 6채널을 묶음']],
    [S3 + 5.6, ['한 손으로 같이']],
    [S4, null],
    [S4 + 1.0, ['DCA를 −8 dB']],
    [S4 + 2.6, ['모두 −8 dB씩']],
    [S4 + 5.9, ['모양 그대로 = 균형 그대로', 'green']],
    [T0 - 0.3, ['들어 보세요: 0 → −8 dB']],
    [S5, null],
    [S5 + 1.0, ['소리는 안 지나가요']],
    [S5 + 3.0, ['채널마다 메인으로']],
    [S5 + 6.0, ['DCA는 크기만']],
    [S6, null],
    [S6 + 1.0, ['미리 묶어 두기']],
    [S6 + 4.6, ['말 시작']],
    [S6 + 7.9, ['목소리는 그대로', 'green']],
    [S7 + 0.7, null],
    [S7 + 1.2, ['1 묶고 → 2 하나만 내리기']],
    [S7 + 4.2, ['균형 그대로', 'green']],
    [S8, null],
  ]);
  const [t1At, t1] = pick<Tag | null>(t, [
    [-1, ['손은 두 개', 'red']],
    [S2 + 3.45, ['손이 모자라요']],
    [S3, null],
    [S3 + 3.0, ['목소리는 안 묶음']],
    [S3 + 5.6, null],
    [T0 - 0.3, ['반주를 본떠 만든 화음']],
    [S5, null],
    [S6 + 5.6, ['DCA 하나만 내리기']],
    [S6 + 7.9, ['반주만 잔잔하게']],
    [S7 + 0.7, null],
  ]);
  const tag = (at: number, v: Tag | null, row: number) =>
    v ? (
      <div className={'tag ' + (v[1] ?? '')} style={{left: 54, top: row ? 1224 : 1156, transform: `scale(${pop(t, at)})`}}>
        {v[0]}
      </div>
    ) : null;

  const [capAt, capNode] = pick<React.ReactNode>(t, [
    [0, cap('말이 시작되면 반주 6채널을', <><mark>한 번에</mark> 어떻게 줄일까요?</>)],
    [S1 + 4.6, cap('반주는 여섯 채널인데', <>손은 <mark>두 개</mark>뿐이에요</>)],
    [S2, cap('드럼·베이스·기타 채널을', <>같이 내리려면 손이 <mark>모자라요</mark></>)],
    [S3, cap('이럴 때 쓰는 것이', <><mark>DCA</mark>예요</>)],
    [S3 + 2.9, cap(<><mark>묶어 둔</mark> 채널들의</>, '페이더를 한 손으로')],
    [S3 + 5.5, cap(<>한 손으로 <mark>같이</mark></>, '움직이는 페이더')],
    [S4, cap(<><mark>DCA</mark>를</>, <><mark>−8 dB</mark> 내리면</>)],
    [S4 + 2.5, cap(<>묶인 채널이 <mark>모두</mark></>, '8 dB씩 내려가요')],
    [S4 + 5.5, cap(<>채널 사이의 <mark>균형</mark>은</>, '그대로예요')],
    [T0 - 0.2, cap(<>0 dB → <mark>−8 dB</mark></>, '끄지 않고 잔잔하게')],
    [S5, cap(<>DCA에는 <mark>소리</mark>가</>, '지나가지 않아요')],
    [S5 + 3.0, cap(<>소리는 <mark>채널마다</mark></>, '메인 스피커로 가요')],
    [S5 + 6.0, cap(<>DCA는 그 <mark>크기</mark>만</>, '조절해요')],
    [S6, cap('반주 채널을 미리', <><mark>DCA 하나</mark>에 묶어 두세요</>)],
    [S6 + 4.6, cap('말이 시작되면', <><mark>DCA 페이더 하나</mark>만 내려요</>)],
    [S6 + 7.9, cap('목소리는 그대로', <>반주만 <mark>잔잔하게</mark></>)],
    [S7, cap('반주만 한 번에 줄일 땐', <><mark>DCA 하나</mark>를 내리세요</>)],
    [S7 + 4.1, cap(<>반주끼리의 <mark>균형</mark>은</>, '그대로 남아요')],
    [S8, null],
    [S8 + 0.4, cap('궁금한 주제가 있으면', <><mark>댓글</mark>로 남겨 주세요</>)],
  ]);

  const problem = t < S3;
  const titleOp = 1 - panelOut;

  return (
    <div className="ep aa e12" ref={scope}>
      <Defs />

      {/* 제목(A안): 라벨 점은 노랑, 손이 모자란 s2만 빨강. 정리에서 끝에 체크 */}
      <div id="title" style={{opacity: titleOp}}>
        <div className="lab">
          <span id="tdot" style={{background: problem ? RED : YEL}} />
          DCA · 반주 한 번에 줄이기
        </div>
        <div className="q">
          <span>
            반주만 <span className="u">한 번에</span> 줄이는 법
          </span>
          <span className="ok" style={{transform: `scale(${pop(t, S7 + 5.6)})`}}>
            ✓
          </span>
        </div>
      </div>

      {/* 흰 판과 그 안의 그림. 판 밖으로 나간 부분은 잘린다 */}
      {panelOut < 1 ? (
        <div className="fold" style={{transform: `scaleY(${1 - panelOut})`, opacity: 1 - panelOut * 0.6}}>
          <div className="panel" />
          <div className="pclip">
            <div className="pin">
              <div className="cam" style={{transform: camXf(cam)}}>
              {aOp > 0 ? (
                <div className="layer zl" style={{transform: aT, opacity: aOp}}>
                  <Stage s={stage} />
                </div>
              ) : null}
              {bOp > 0 ? (
                <div className="layer zl" style={{transform: bT, opacity: bOp}}>
                  <Console s={con} />
                </div>
              ) : null}
              {ptr && ptrOp > 0 ? <div className="ring7" style={{left: ptr[0], top: ptr[1], width: ptr[2], height: ptr[3], opacity: ptrOp, zIndex: 20}} /> : null}
              </div>
              {tag(t0At, t0, 0)}
              {tag(t1At, t1, 1)}
            </div>
          </div>
        </div>
      ) : null}

      {/* 끝 화면: 계정 이름(사이트 주소·뮤 없음) */}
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
