import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {camAt, camXf, tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {Finger, Floor, Speaker, Stand, Tag, fade, kf, life, pop} from '../15-phantom-power-48v/Draw';
import {Box, Bracket, Burst, GRN, GRN_EDGE, ICONS, INK, Knob, LBL, Readout, Syl, SylText, Tail, VocalMic, YEL} from './Draw';
import './episode.css';

// 20 프리딜레이, 무엇을 늦출까. 기획서·스토리보드: video/episodes/20-reverb-pre-delay/
// 그림 셋: T 가사 시간축(주 그림: 손잡이 · 눈금창 · 음절 넷 · 울림 꼬리 넷), R 소리가 가는 길(마이크 → 채널 → 메인 스피커, 복사본 → 리버브 → 울림),
// Z 한 음절 「하」 확대. 그림 사이는 같은 물건이 그 자리에서 커지거나 줄며 넘어간다(T 손잡이 → R 리버브 칸 손잡이, R 스피커 → T, T 「하」 → Z).
// 모든 값은 시각 t의 식이다. 손잡이 값(ms) 하나가 손잡이 각도 · 눈금창 숫자 · 꼬리 자리(gap = 2px/ms, 그림에서 늘려 그림)를 같이 움직인다.
// 장면 안 시각은 나레이션 받아쓰기의 낱말 시각(+0.25초 앞 여백)에 맞췄다.
// 「확인할 것」 5 기본값: s6 둘째 컷의 「꼬리 길이 그대로」 딱지와 자를 빼고 「틈」 괄호를 둔다. s8은 대체 문장(울림의 시작만 늦춰서 …).
// 카메라(shared/motion.ts)는 판 안 그림 전체에 건다. 밀린 뒤 글자가 반쯤 잘리지 않게 축을 골랐다(편 아래 주석의 CAM).

const A = 'episodes/20-reverb-pre-delay/assets/';
// s1.mp3는 받은 녹음 앞에 0.25초 무음을 붙인 것(_unused/가 아닌 원본은 플로 lsFGrUgvos352hul1s0l). 시험음 0.45초가 먼저 나도록 이 장면만 앞 여유 0.5초
// s1 낱말 시각(장면 시작부터, 받아쓰기 + 0.5초): 이 0.50 · 손잡이를 0.74 · 돌리면 1.30~2.02 · 가사를 2.10 · 덮던 2.62 · 리버브 2.98 · 울림이 3.46 ·
// 뒤로 4.10 · 물러나요 4.34~5.38 · 프리딜레이는 5.46 · 무엇을 6.58 · 늦추는 7.06 · 걸까요 7.38~8.18
const TONE1 = A + 'tone/s1-tail.wav';
export const SCRIPT: SceneSpec[] = [
  {id: 's1', voice: A + 'voice/s1.mp3'},
  {id: 's2', voice: A + 'voice/s2.mp3'},
  {id: 's3', voice: A + 'voice/s3.mp3'},
  {id: 's4', voice: A + 'voice/s4.mp3'},
  {id: 's5', voice: A + 'voice/s5.mp3'},
  {id: 's6', voice: A + 'voice/s6.mp3'},
  {id: 's7', voice: A + 'voice/s7.mp3'},
  {id: 's8', voice: A + 'voice/s8.mp3'},
  {id: 's9', voice: A + 'voice/s9.mp3', length: 5.0},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]
// 고침 2(첫 3초): s1의 톡(제목)을 빼고 시험음 「딱 + 울림」(0.0, 아래 <Audio>) · 딸깍 0.95 · 딩 1.4. s9 톡은 뺐다(효과음 10개)
const SFX: [string, number, number][] = [
  ['click', 0, 0.95],
  ['ding', 0, 1.4],
  ['whoosh', 1, 0.0],
  ['whoosh', 2, 0.0],
  ['whoosh', 3, 0.0],
  ['pop', 3, 6.2],
  ['whoosh', 4, 0.0],
  ['pop', 4, 0.8],
  ['click', 5, 1.5],
  ['ding', 5, 4.9],
  ['click', 6, 3.9],
  ['ding', 7, 3.5],
];

const SYL = ['하', '늘', '높', '이'];
const SX = [110, 330, 550, 770];
const KN = {cx: 260, cy: 605, r: 82}; // T의 손잡이
const RD = {x: 450, y: 560, w: 270, h: 110}; // T의 눈금창
const ZB = {x: 180, y: 700, w: 330, h: 420}; // Z의 「하」
const bump = (t: number, at: number, dur = 0.5) => (t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur));
/** 점 cs를 cd로 옮기며 k배(그림이 그 자리에서 커지거나 줄며 다음 그림으로 넘어갈 때) */
const lay = (cs: [number, number], cd: [number, number], k: number, u: number) => {
  const kk = 1 + (k - 1) * u;
  const cx = cs[0] + (cd[0] - cs[0]) * u, cy = cs[1] + (cd[1] - cs[1]) * u;
  return `translate(${(cx - cs[0] * kk).toFixed(2)} ${(cy - cs[1] * kk).toFixed(2)}) scale(${kk.toFixed(4)})`;
};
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

/** 구슬(소리 한 덩이): 떠 있는 것이라 두 겹 그림자 */
const Bead: React.FC<{x: number; y: number; c: string; op?: number}> = ({x, y, c, op = 1}) =>
  op <= 0 ? null : (
    <g filter="url(#sh-lift)" opacity={op}>
      <circle cx={x} cy={y} r={20} fill={c} stroke={INK} strokeWidth={3.5} />
      <ellipse cx={x - 7} cy={y - 8} rx={6} ry={3.5} fill="#fff" opacity={0.7} transform={`rotate(-35 ${x - 7} ${y - 8})`} />
    </g>
  );
/** 꺾은 선 위의 u(0~1) 자리와 지나온 점들 */
function walk(pts: [number, number][], u: number) {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let L = seg.reduce((a, b) => a + b, 0) * Math.min(1, Math.max(0, u));
  const done: [number, number][] = [pts[0]];
  for (let i = 0; i < seg.length; i++) {
    if (L <= seg[i]) {
      const f = L / seg[i];
      const p: [number, number] = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
      done.push(p);
      return {p, done};
    }
    L -= seg[i];
    done.push(pts[i + 1]);
  }
  return {p: pts[pts.length - 1], done};
}
const ptsStr = (p: [number, number][]) => p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ready = scenes.length === SCRIPT.length;
  // 타임라인은 비워 둔다: 이 편은 모든 움직임을 t의 식으로 계산한다
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e20" ref={scope} />;
  const [S1, S2, S3, S4, S5, S6, S7, S8, S9] = scenes.map((s) => s.from / fps);

  // ── 그림 넘김: 0 → 1 ──
  const toR = tween(t, S2, 0.5, 0, 1, 'power2.inOut'); // T → R
  const toT = tween(t, S3, 0.5, 0, 1, 'power2.inOut'); // R → T
  const toZ = tween(t, S4, 0.5, 0, 1, 'power2.inOut'); // T → Z
  const backT = tween(t, S5, 0.5, 0, 1, 'power2.inOut'); // Z → T
  const pic = t < S2 ? 'T' : t < S3 ? 'TR' : t < S4 ? 'RT' : t < S5 ? 'TZ' : 'ZT';

  // ── T의 값 ──
  const top = t < S3 ? 0 : kf(t, -90, [[S5 + 0.7, 0.5, 0]]); // 손잡이 줄이 없을 때 시간축을 판 가운데로 올린다
  const knobIn = t < S3 ? 1 : tween(t, S5 + 0.7, 0.5, 0, 1, 'power2.out');
  const ms = kf(t, 0, [
    [S1 + 0.95, 0.35, 25], // 첫 3초: 손잡이를 돌리면 꼬리 넷이 밀린다
    [S1 + 5.0, 0.5, 0], // 되감기(말은 4.91초에 끝난다: s1.mp3 무음 4.656~5.171 + 앞 여백 0.25)
    [S6 + 1.5, 0.9, 25],
    [S7 + 3.9, 0.5, 20],
    [S7 + 4.6, 0.4, 30],
    [S7 + 5.1, 0.35, 25],
  ]);
  const gap = ms * 2;
  // 흐림(1) → 또렷(0): 첫머리가 울림보다 먼저 들리는 순간(s1은 손잡이를 돌린 뒤, 되감기로 다시 흐림)
  const clear = kf(t, 1, [
    [S1 + 1.4, 0.2, 0],
    [S1 + 5.0, 0.4, 1],
    [S6 + 4.8, 0.4, 0],
  ]);
  const veil = t < S2 ? clear : 0; // s1만: 꼬리가 음절 글자를 덮은 노란 막(꼬리와 같이 밀린다)
  const puff = 1 + 0.24 * Math.max(bump(t, S1 + 0.02, 0.45), 0.6 * bump(t, S1 + 2.98, 0.5)); // 시험음과 「리버브 울림이」에 꼬리 넷이 부푼다
  const grow = (i: number) => (t < S3 ? 1 : tween(t, S3 + 5.6 + i * 0.35, 0.5, 0, 1, 'power2.out'));
  const sylIn = (i: number) => (t < S3 ? 1 : pop(t, S3 + 0.4 + i * 0.15));
  const axisDraw = t < S3 ? 1 : tween(t, S3, 0.6, 0, 1, 'power2.out');
  const timeLbl = t < S3 ? 1 : fade(t, S3 + 0.4, S6 + 4.3, 0.3);
  const linesOp = Math.max(fade(t, S5 + 2.2, S6 + 4.3, 0.3), fade(t, S8 + 0.8, S9 + 0.4, 0.3));
  const brkOp = Math.max(fade(t, S6 + 2.6, S6 + 4.3, 0.3), fade(t, S8 + 0.9, S9 + 0.4, 0.3));
  const gapGlow = Math.max(bump(t, S1 + 4.1, 0.8), bump(t, S8 + 1.9, 1.0)); // s1 「뒤로 물러나요」 · s8
  const rdBlink = bump(t, S5 + 2.8, 0.6) + bump(t, S6 + 2.0, 0.6);
  const ringOp = Math.max(t < S2 ? 0.9 + 0.1 * bump(t, S1 + 6.9, 0.5) : 0, fade(t, S7 + 1.0, S7 + 5.8, 0.3));
  const ringK = 1 + 0.08 * bump(t, S1 + 6.9, 0.5);
  const qOp = life(t, S1 + 6.9, S2); // 눈금창 옆 노란 「?」
  const arcOp = fade(t, S7 + 3.4, S9 + 0.4, 0.3);
  const fingerOp = Math.max(fade(t, S1 + 0.35, S1 + 4.2, 0.25), fade(t, S6 + 1.0, S6 + 2.8, 0.25), fade(t, S7 + 1.6, S7 + 5.8, 0.25));
  const fingerY = t < S1 + 0.8 ? tween(t, S1 + 0.35, 0.4, -90, 0, 'power2.out') : 0; // 첫 3초: 위에서 내려와 쥔다
  const turning = (t > S1 + 0.75 && t < S1 + 1.4) || (t > S6 + 1.4 && t < S6 + 2.5) || (t > S7 + 3.8 && t < S7 + 5.5);
  const fx = ms * 0.8; // 손가락이 손잡이 윗가장자리를 잡고 돌리는 만큼 오른쪽으로 조금 간다
  const tTags: [string, number, number, 'ink' | 'green' | 'red', number, number][] = [
    ['울림이 가사를 덮어요', 110, 752, 'red', S1 - 1, S1 + 1.4], // 0초 화면부터
    ['울림이 뒤로 물러났어요', 110, 752, 'green', S1 + 1.6, S1 + 5.0],
    ['울림이 가사를 덮어요', 110, 752, 'red', S1 + 5.6, S1 + 7.6], // 되감기 뒤 다시(1.2배 축 300에서 판 안)
    ['원래 목소리', 110, 640, 'green', S3 + 3.9, S3 + 5.0],
    ['울림 = 꼬리', 560, 640, 'ink', S3 + 6.9, S4],
    ['PRE-DELAY = 틈', 450, 695, 'ink', S5 + 4.8, S6 + 2.5],
    ['울림 시작이 늦어져요', 180, 740, 'ink', S6 + 2.7, S6 + 4.3],
    ['첫머리가 먼저', 110, 1150, 'green', S6 + 5.3, S7],
    ['이번 주일 할 일', 450, 695, 'ink', S7 + 0.2, S7 + 5.8],
    ['1 ms = 1/1000초', 450, 695, 'ink', S7 + 6.8, S8],
    ['PRE-DELAY = 시작 틈', 450, 695, 'ink', S8 + 3.6, S9 + 0.4],
    ['가사를 지켜요', 110, 1150, 'green', S8 + 3.9, S9 + 0.4],
  ];

  // ── 카메라: [시작, 길이, 배율, 축 x, 축 y]. CAM 축마다 딱지 · 글자가 다 들어오거나 다 나가는지 보고 골랐다 ──
  const cam = camAt(t, [
    [S1 + 1.6, 0.6, 1.15, 300, 900], // 음절 줄 앞쪽(하 · 늘): 시작과 꼬리 사이 빈자리
    [S1 + 3.6, 0.5, 1],
    [S1 + 6.2, 0.6, 1.2, 300, 620], // PRE-DELAY 손잡이와 눈금창(딱지 왼끝이 화면 x 72)
    [S1 + 7.6, 0.5, 1],
    [S2 + 3.0, 0.5, 1.2, 500, 1075], // 리버브 칸
    [S2 + 4.1, 0.5, 1],
    [S3 + 3.4, 0.5, 1.15, 175, 830], // 첫 음절 「하」
    [S3 + 5.0, 0.5, 1],
    [S4 + 4.1, 0.5, 1.22, 235, 910], // 「하」 첫머리
    [S4 + 5.9, 0.5, 1],
    [S5 + 1.6, 0.5, 1.15, 110, 920], // 첫 음절 시작 자리
    [S5 + 3.6, 0.5, 1],
    [S6 + 1.1, 0.5, 1.1, 540, 800], // 손잡이와 꼬리 넷
    [S6 + 4.3, 0.5, 1.15, 300, 900], // 음절 줄 앞쪽
    [S6 + 6.6, 0.5, 1],
    [S7 + 1.0, 0.5, 1.2, 330, 620], // 손잡이
    [S7 + 3.3, 0.5, 1.28, 330, 620], // 20~30 눈금이 켜질 때 조금 더
    [S7 + 5.9, 0.5, 1],
    [S8 + 0.3, 0.5, 1.2, 135, 900], // 틈
    [S8 + 2.9, 0.5, 1],
  ]);

  const nameOp = Math.max(0, Math.min(1, (1.06 - cam.k) / 0.05)) * (t < S2 ? 1 - fingerOp : 1); // s1은 손가락이 이름 위를 지나간다
  const T = (
    <g>
      {nameOp > 0 ? (
        <text x={110} y={454} fontSize={28} fontWeight={700} fill={LBL} opacity={nameOp}>
          메인 스피커 소리 · 시간 순서
        </text>
      ) : null}
      {/* 손잡이 줄: 손잡이 + 눈금창(이름은 눈금창 위) */}
      {knobIn > 0 ? (
        <g opacity={knobIn} transform={`translate(0 ${(1 - knobIn) * -60})`}>
          <Knob cx={KN.cx} cy={KN.cy} r={KN.r} ms={ms} arc={arcOp} press={turning} label={false} />
          {ringOp > 0 ? (
            <g transform={`translate(${KN.cx} ${KN.cy}) scale(${ringK}) translate(${-KN.cx} ${-KN.cy})`}>
              <circle cx={KN.cx} cy={KN.cy} r={KN.r * 1.55} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={ringOp} />
            </g>
          ) : null}
          <text x={RD.x + RD.w / 2} y={RD.y - 22} fontSize={30} fontWeight={800} fill={LBL} textAnchor="middle" letterSpacing="0.02em">
            PRE-DELAY
          </text>
          <Readout x={RD.x} y={RD.y} w={RD.w} h={RD.h} ms={ms} blink={rdBlink} />
        </g>
      ) : null}
      {/* 시간축 */}
      <g opacity={axisDraw > 0 ? 1 : 0}>
        <line x1={950 - 850 * axisDraw} y1={1100 + top} x2={950} y2={1100 + top} stroke="#b9bdc3" strokeWidth={6} strokeLinecap="round" />
        {axisDraw > 0 ? <path d={`M950 ${1086 + top} L972 ${1100 + top} L950 ${1114 + top} Z`} fill="#b9bdc3" /> : null}
        {timeLbl > 0 ? (
          <text x={110} y={1150 + top} fontSize={30} fontWeight={700} fill={LBL} opacity={timeLbl}>
            시간 →
          </text>
        ) : null}
      </g>
      {/* 음절 넷과 꼬리 넷: 칸 → 꼬리(칸 앞쪽을 덮는다) → 글자(흐림은 꼬리에 덮인 만큼) */}
      {SX.map((x, i) => {
        const s = sylIn(i);
        if (s <= 0) return null;
        const y = 820 + top;
        return (
          <g key={i} transform={`translate(${x + 65} ${y + 100}) scale(${s}) translate(${-x - 65} ${-y - 100})`}>
            <Syl x={x} y={y} w={130} h={200} ch="" />
          </g>
        );
      })}
      {gapGlow > 0 ? (t < S2 ? SX : [SX[0]]).map((x) => <rect key={x} x={x} y={812 + top} width={gap} height={216} fill={YEL} opacity={0.55 * gapGlow} />) : null}
      <g transform={puff !== 1 ? `translate(0 ${925 + top}) scale(1 ${puff}) translate(0 ${-925 - top})` : undefined}>
        {SX.map((x, i) => (
          <Tail key={i} x={x + gap} y={860 + top} w={200} h={130} grow={grow(i)} />
        ))}
      </g>
      {SX.map((x, i) => (sylIn(i) > 0 ? <SylText key={i} x={x + 65} y={820 + top + 100 + 30} ch={SYL[i]} blur={Math.min(grow(i), clear)} size={84} /> : null))}
      {veil > 0 ? SX.map((x, i) => <rect key={i} x={x + gap + 4} y={824 + top} width={Math.max(0, 122 - gap)} height={192} fill={YEL} opacity={0.42 * veil} />) : null}
      {/* 목소리 시작(초록) · 울림 시작(노랑) 세로선과 「틈」 괄호 */}
      {linesOp > 0 ? (
        <g opacity={linesOp}>
          <line x1={SX[0]} y1={790 + top} x2={SX[0]} y2={1050 + top} stroke={GRN} strokeWidth={8} strokeLinecap="round" />
          <line x1={SX[0] + gap} y1={790 + top} x2={SX[0] + gap} y2={1050 + top} stroke="#e0a000" strokeWidth={8} strokeLinecap="round" strokeDasharray={gap < 4 ? '14 12' : undefined} />
        </g>
      ) : null}
      <Bracket x0={SX[0]} x1={SX[0] + gap} y={778 + top} sc={brkOp} size={40} />
      {fingerOp > 0 ? <Finger x={KN.cx - 40 + fx} y={KN.cy - KN.r - 2 + fingerY} ang={90} press={turning} op={fingerOp} /> : null}
      {qOp > 0 ? (
        <g transform={`translate(770 615) scale(${qOp})`} filter="url(#sh-lift)">
          <circle r={36} fill={YEL} stroke={INK} strokeWidth={4} />
          <text y={17} fontSize={50} fontWeight={900} fill={INK} textAnchor="middle">
            ?
          </text>
        </g>
      ) : null}
      {tTags.map(([s, x, y, kind, a, b]) => {
        const sc = life(t, a, b);
        return sc > 0 ? <Tag key={s + a} x={x} y={y} s={s} kind={kind} sc={sc} /> : null;
      })}
    </g>
  );

  // ── R의 값(s2) ──
  const copyU = tween(t, S2 + 1.6, 0.8, 0, 1, 'power1.inOut');
  const copyOp = t < S2 + 1.6 ? 0 : fade(t, S2 + 1.6, S2 + 2.9, 0.15);
  const boxGlow = fade(t, S2 + 3.6, S2 + 4.6, 0.25);
  const wetPts: [number, number][] = [
    [700, 1072],
    [740, 1072],
    [740, 696],
    [780, 696],
  ];
  const wetU = tween(t, S2 + 4.5, 0.8, 0, 1, 'power1.inOut');
  const wet = walk(wetPts, wetU);
  const burstU = (t - (S2 + 5.3)) / 0.6;
  const spkBump = bump(t, S2 + 5.3, 0.45);
  const rTag = life(t, S2 + 3.7, S3);
  const R = (
    <g>
      {/* 원래 목소리 길(초록) */}
      <path d="M262 696 L320 696 M520 696 L780 696" stroke={GRN} strokeWidth={10} strokeLinecap="round" />
      <text x={650} y={676} fontSize={28} fontWeight={800} fill={GRN_EDGE} textAnchor="middle">
        원래 목소리
      </text>
      {/* 복사본 길(초록 점선) → 리버브 칸 */}
      <path d="M420 800 L420 960" stroke={GRN} strokeWidth={8} strokeDasharray="14 12" strokeLinecap="round" opacity={0.4 + 0.6 * Math.min(1, copyU * 3)} />
      {/* 울림 길(노랑) */}
      {wetU > 0 ? <polyline points={ptsStr(wet.done)} fill="none" stroke="#e0a000" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /> : null}
      {wetU > 0 ? (
        <text x={756} y={1000} fontSize={30} fontWeight={800} fill="#8a6d00" opacity={Math.min(1, wetU * 3)}>
          울림
        </text>
      ) : null}
      {/* 보컬 마이크(스탠드) */}
      <Stand x={241} top={700} bot={840} />
      <VocalMic x={168} y={578} sc={0.9} />
      <text x={200} y={498} fontSize={30} fontWeight={800} fill={INK} textAnchor="middle">
        보컬 마이크
      </text>
      {/* 보컬 채널: 상자 + 페이더 */}
      <Box x={320} y={600} w={200} h={200}>
        <text x={420} y={648} fontSize={30} fontWeight={800} fill={INK} textAnchor="middle">
          보컬 채널
        </text>
        <rect x={413} y={668} width={14} height={112} rx={7} fill="#2b2e31" />
        <g filter="url(#sh-lift)">
          <rect x={390} y={700} width={60} height={28} rx={6} fill="#4c535b" stroke={INK} strokeWidth={3} />
          <rect x={394} y={703} width={52} height={9} rx={4} fill="#7d858f" />
        </g>
      </Box>
      {/* 리버브 칸: 안에 PRE-DELAY 손잡이(T의 손잡이와 같은 것) */}
      <Box x={300} y={960} w={400} h={230} glow={boxGlow}>
        <text x={330} y={1012} fontSize={36} fontWeight={900} fill={INK}>
          리버브
        </text>
        <Knob cx={400} cy={1112} r={40} ms={0} label={false} />
        <text x={470} y={1124} fontSize={28} fontWeight={800} fill={LBL}>
          PRE-DELAY
        </text>
      </Box>
      {/* 메인 스피커: 소리가 나는 물건이라 터지는 표시는 여기에만 */}
      <Speaker x={780} y={520} w={190} h={360} bump={spkBump} />
      <Burst cx={875} cy={765} u={burstU} />
      <text x={875} y={498} fontSize={30} fontWeight={800} fill={INK} textAnchor="middle">
        메인 스피커
      </text>
      {/* 구슬: 복사본(초록)이 채널에서 리버브로, 울림(노랑)이 리버브에서 스피커로 */}
      <Bead x={420} y={800 + 160 * copyU} c={GRN} op={copyOp} />
      {wetU > 0 && wetU < 1 ? <Bead x={wet.p[0]} y={wet.p[1]} c={YEL} /> : null}
      {rTag > 0 ? <Tag x={432} y={818} s="방 울림을 만들어요" kind="ink" size={30} sc={rTag} /> : null}
    </g>
  );

  // ── Z의 값(s4) ──
  const zLines = fade(t, S4 + 1.6, S5 + 0.2, 0.3);
  const zCover = tween(t, S4 + 4.6, 0.5, 0, 1, 'power2.out');
  const zBlur = 0.55 + 0.45 * zCover;
  const zRed = t < S4 + 6.2 ? 0 : tween(t, S4 + 6.2, 0.3, 0, 1);
  const zTags: [string, number, number, 'ink' | 'green' | 'red', number, number][] = [
    ['같은 순간 시작', 560, 1150, 'ink', S4 + 2.3, S4 + 4.1],
    ['첫머리', 180, 615, 'ink', S4 + 5.0, S5 + 0.3],
    ['가사가 흐려져요', 560, 1150, 'red', S4 + 6.3, S5 + 0.3],
  ];
  const Z = (
    <g>
      <Syl x={ZB.x} y={ZB.y} w={ZB.w} h={ZB.h} ch="" red={zRed} />
      <Tail x={ZB.x} y={780} w={660} h={260} />
      {zCover > 0 ? <rect x={ZB.x + 4} y={ZB.y + 4} width={106} height={ZB.h - 8} fill="#e0a000" opacity={0.5 * zCover} /> : null}
      <SylText x={ZB.x + ZB.w / 2} y={ZB.y + ZB.h / 2 + 72} ch="하" blur={zBlur} size={200} />
      {zLines > 0 ? (
        <g opacity={zLines}>
          <line x1={ZB.x} y1={680} x2={ZB.x} y2={1140} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
          <line x1={ZB.x} y1={680} x2={ZB.x} y2={1140} stroke="#e0a000" strokeWidth={9} strokeLinecap="round" strokeDasharray="16 14" />
        </g>
      ) : null}
      {zTags.map(([s, x, y, kind, a, b]) => {
        const sc = life(t, a, b);
        return sc > 0 ? <Tag key={s} x={x} y={y} s={s} kind={kind} sc={sc} /> : null;
      })}
    </g>
  );

  // ── 그림 층(넘길 때 같은 물건이 그 자리에서 커지거나 준다) ──
  const HA: [number, number] = [175, 830]; // top −90일 때 T의 「하」 가운데
  const ZC: [number, number] = [ZB.x + ZB.w / 2, ZB.y + ZB.h / 2];
  let layers: React.ReactNode;
  if (pic === 'T') layers = T;
  else if (pic === 'TR')
    layers = (
      <>
        {toR < 0.5 ? <g opacity={1 - toR * 2} transform={lay([KN.cx, KN.cy], [400, 1112], 0.49, toR)}>{T}</g> : null}
        <g opacity={toR} transform={lay([400, 1112], [400, 1112], 1, 1)}>{R}</g>
      </>
    );
  else if (pic === 'RT')
    layers = (
      <>
        {toT < 1 ? <g opacity={1 - toT} transform={lay([875, 700], [875, 700], 1.8, toT)}>{R}</g> : null}
        <g opacity={toT} transform={lay([540, 840], [540, 840], 1, 1)}>{T}</g>
      </>
    );
  else if (pic === 'TZ')
    layers = (
      <>
        {toZ < 1 ? <g opacity={1 - toZ} transform={lay(HA, ZC, 2.3, toZ)}>{T}</g> : null}
        <g opacity={Math.min(1, toZ * 1.6)}>{Z}</g>
      </>
    );
  else
    layers = (
      <>
        {backT < 1 ? <g opacity={1 - backT} transform={lay(ZC, HA, 1 / 2.3, backT)}>{Z}</g> : null}
        <g opacity={Math.min(1, backT * 1.6)}>{T}</g>
      </>
    );


  // ── 판 · 제목 · 끝 ──
  const panelOut = tween(t, S9, 0.4, 0, 1, 'power2.in');
  const endIn = tween(t, S9 + 2.9, 0.5, 0, 1, 'power2.out');
  const titleOp = 1 - endIn;
  const red = t < S1 + 1.4 || (t >= S1 + 5.0 && t < S2) || (t >= S4 + 6.2 && t < S5);
  const chip = life(t, S9 + 0.3, S9 + 3.0);
  const noteOp = Math.max(fade(t, S1 + 2.3, S1 + 5.0, 0.3), fade(t, S6 + 2.4, S9 + 0.2, 0.3)); // s1에서 늘려 그린 틈이 먼저 나온다

  // ── 자막: 나레이션 요지, 목적어를 지킨다 ──
  const caps: [number, React.ReactNode][] = [
    [S1, cap('이 손잡이를', <M>돌리면</M>)],
    [S1 + 1.3, cap('가사를 덮던 리버브 울림이', <><M>뒤로</M> 물러나요</>)],
    [S1 + 5.45, cap(<>이 손잡이, <M>프리딜레이</M>는</>, '무엇을 늦추는 걸까요?')],
    [S2, cap('리버브는 목소리의', <><M>복사본</M>을 받아서</>)],
    [S2 + 3.0, cap(<><M>방 울림</M>만</>, '만들어서')],
    [S2 + 4.3, cap('그 울림을', <><M>돌려주는</M> 이펙트예요</>)],
    [S3, cap('메인 스피커 소리를', <><M>시간 순서</M>로 펼쳐 보면</>)],
    [S3 + 3.45, cap('원래 목소리의', <><M>음절</M>마다</>)],
    [S3 + 5.2, cap(<>울림이 <M>꼬리</M>처럼</>, '붙어 길게 남아요')],
    [S4, cap(<>꼬리가 음절이 <M>시작되는</M></>, '순간부터 바로 붙으면')],
    [S4 + 4.15, cap(<>그 <M>첫머리</M>가</>, '울림에 덮여서')],
    [S4 + 6.15, cap('그래서', <M>가사가 흐려져요</M>)],
    [S5, cap(<><M>프리딜레이</M>는</>, '원래 목소리가 나오고 나서')],
    [S5 + 3.1, cap('울림이 시작되기까지의', <><M>짧은 틈</M>이에요</>)],
    [S6, cap('프리딜레이 손잡이를', <M>돌리면</M>)],
    [S6 + 2.25, cap(<>꼬리가 <M>통째로</M></>, '뒤로 밀려서')],
    [S6 + 4.3, cap(<>음절의 <M>첫머리</M>가</>, '울림보다 먼저 들려요')],
    [S7, cap('이번 주일에는', <>보컬 리버브의 <M>프리딜레이</M>를</>)],
    [S7 + 3.35, cap(<><M>20~30 ms</M>로</>, '맞춰 놓고')],
    [S7 + 5.6, cap('가사가 들리는지', <><M>들어</M> 보세요</>)],
    [S7 + 6.7, cap('ms(밀리초)는', <><M>1000분의 1초</M>예요</>)],
    [S8, cap('프리딜레이는', <>울림의 <M>시작</M>만 늦춰서</>)],
    [S8 + 3.1, cap(<>가사의 <M>첫머리</M>를</>, '지켜 줘요')],
    [S9, cap('궁금한 주제가 있으면', <><M>댓글</M>로 남겨 주세요</>)],
  ];
  const [capAt, capNode] = t < S9 + 3.4 ? pick(t, caps) : [0, null];

  return (
    <div className="ep aa e20" ref={scope}>
      <Defs icons={ICONS} />

      <div id="title" style={{opacity: titleOp}}>
        <div className="lab">
          <span id="tdot" style={{background: red ? '#f0443c' : '#ffbe1a'}} />
          보컬 리버브 · PRE-DELAY
        </div>
        <div className="q">
          프리딜레이, <span className="u">무엇을</span> 늦출까
        </div>
      </div>

      {panelOut < 1 ? (
        <div className="fold" style={{transform: `scaleY(${1 - panelOut})`, opacity: 1 - panelOut * 0.6}}>
          <div className="panel" />
          <div className="pclip">
            <div className="pin">
              <div className="cam" style={{transform: camXf(cam)}}>
                <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
                  {layers}
                </svg>
              </div>
              {/* 판 구석 작은 글(카메라 밖): 그림의 틈은 실제보다 크게 그렸다 */}
              {noteOp > 0 ? (
                <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
                  <text x={950} y={1256} fontSize={28} fontWeight={600} fill={INK} textAnchor="end" opacity={noteOp * 0.85}>
                    틈은 크게 늘려 그렸어요
                  </text>
                </svg>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {/* 댓글 청하기: 판이 걷힌 바탕 위 */}
      {chip > 0 ? (
        <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
          <g transform={`translate(540 800) scale(${chip}) translate(-540 -800)`}>
            <g filter="url(#sh-lift)">
              <rect x={190} y={730} width={700} height={140} rx={70} fill="#fff" />
            </g>
            <path d="M262 770 h64 a14 14 0 0 1 14 14 v34 a14 14 0 0 1 -14 14 h-30 l-18 16 v-16 h-16 a14 14 0 0 1 -14 -14 v-34 a14 14 0 0 1 14 -14 z" fill={YEL} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <text x={370} y={818} fontSize={50} fontWeight={800} fill={INK}>
              댓글로 알려 주세요
            </text>
          </g>
        </svg>
      ) : null}

      {/* 끝 화면: 뮤(기본)와 계정 이름. 사이트 주소 없음 */}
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
      <Audio src={staticFile(TONE1)} from={scenes[0].from} volume={0.7} />
      {SFX.map(([nm, sc0, at], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${nm}.mp3`)} from={scenes[sc0].from + Math.round(at * fps)} />
      ))}
    </div>
  );
};
