import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {camAt, camXf, tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import {AnswerSlots, QUIZ, QuizBoard} from '../../shared/quiz';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {CamLabel, SpikeMark, TwoLine, TWO_LINE, WaveLine, type Spike, type TwoLineGeo} from '../../shared/twoline';
import {Guitar} from '../12-dca-keep-balance/Art';
import {Badge, Check, Finger, Floor, Speaker, Tag, Txt, fade, life, pop} from '../15-phantom-power-48v/Draw';
import {Mixer, walk} from '../21-rehearsal-gain/Draw';
import {Di3D, H, L, OUT, PAD, VIEW_IN, VIEW_OUT, W, along55, outPt, inPt, JACK, plug55, xlrPlug, type View} from './Di3D';
import {GRN, ICONS, INK, Keyboard, LBL, RED, StageBox, YEL, clipped, wave} from './Draw';
import './episode.css';

// 19 DI 박스가 뭔가요?(다시 기획, 2026-12-16). 기획서 · 스토리보드: video/episodes/19-di-box/
// 그림: D 3D DI 박스(입력 끝 · 출력 끝, 같은 상자가 돌아간다) · C 두 줄 견주기(s3, 공용 shared/twoline.tsx) · B DI 속 두 줄(s4)
//   · K 건반 크기(s5) · G 기타 임피던스(s6) · GL 땅 고리(s7 · s8) · RT 무대 위 길(s9) · Q 퀴즈 하나(s11, 공용 shared/quiz.tsx) · 끝 화면(s12).
// 정답은 영상 어디에도 없다(2026-12-16 사용자). 두 카드는 같은 크기 · 같은 색 · 같은 움직임이고, 3초 막대가 다 줄어도 아무것도 켜지지 않는다.
// 잡음 톱니는 s3(받는 쪽이 지우는 것) · s6(긴 55라인에 끼어드는 것)에만 그린다. DI 박스를 지나며 잡음이 사라지는 그림은 두지 않는다(퀴즈 답이 그림으로 새지 않게).
// 모든 값은 시각 t의 식이다. 장면 안 시각은 나레이션 낱말 시각(tools/words.txt) + 0.25초 앞 여백에 맞췄다(s1만 + 0.067).

const AS = 'episodes/19-di-box/assets/';
// s1은 앞 여백 없이 2프레임째부터 직접 튼다(첫 3초: 「바로 꽂으면 안 될까요?」 말소리가 2.6초에 끝난다, silencedetect)
const S1_VOICE_AT = 2;
export const SCRIPT: SceneSpec[] = [
  {id: 's1', length: 6.7},
  {id: 's2', voice: AS + 'voice/s2.mp3'},
  {id: 's3', voice: AS + 'voice/s3.mp3'},
  {id: 's4', voice: AS + 'voice/s4.mp3'},
  {id: 's5', voice: AS + 'voice/s5.mp3'},
  {id: 's6', voice: AS + 'voice/s6.mp3'},
  {id: 's7', voice: AS + 'voice/s7.mp3'},
  {id: 's8', voice: AS + 'voice/s8.mp3'},
  {id: 's9', voice: AS + 'voice/s9.mp3'},
  {id: 's10', voice: AS + 'voice/s10.mp3'},
  {id: 's11', voice: AS + 'voice/s11.mp3'},
  {id: 's11q', length: 3.0}, // 3초 쉼(배경음악만)
  {id: 's12', voice: AS + 'voice/s12.mp3', length: 8.0},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초, 크기]
const SFX: [string, number, number, number?][] = [
  [AS + 'sfx/crackle.mp3', 0, 2.6], // 잡음이 믹서에 닿아 지직(검수 12-16: DI 박스는 3.1초 3D에서 처음)
  ['whoosh', 0, 3.1], // 3D DI 박스로
  ['whoosh', 1, 6], // 상자가 돌아간다
  ['click', 1, 7.55], // XLR 걸쇠
  ['whoosh', 2, 0],
  ['ding', 2, 9.25, 0.7], // 두 줄을 합쳐 톱니가 가라앉는다
  ['whoosh', 3, 0],
  ['whoosh', 3, 3.3], // DI 속으로
  ['whoosh', 4, 0],
  ['click', 4, 10.3], // DI 박스가 끼어든다
  ['whoosh', 5, 0],
  ['whoosh', 6, 0],
  ['click', 7, 1.62], // GROUND LIFT
  ['whoosh', 8, 0],
  ['click', 8, 13.05], // GROUND LIFT
  ['ding', 9, 9.38, 0.7],
  ['pop', 10, 0],
  ['click', 10, 6.4, 0.5], // 퀴즈 길: DI 박스
  ['click', 10, 7.8, 0.5], // 캐논라인
  ['click', 10, 10, 0.5], // 받는 쪽 「?」
  ['whoosh', 12, 0],
];

const bump = (t: number, at: number, dur = 0.5) => (t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur));
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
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
/** 가운데 맞춘 딱지(15편 Tag는 왼쪽 위 기준) */
const tagW = (s: string, size = 32) => [...s].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? size * 0.98 : size * 0.58), 0) + 44;
const TagC: React.FC<{cx: number; cy: number; s: string; kind?: 'ink' | 'green' | 'red' | 'yellow'; sc: number; size?: number}> = ({cx, cy, s, kind = 'ink', sc, size = 32}) =>
  sc > 0 ? <Tag x={cx - tagW(s, size) / 2} y={cy - (size + 26) / 2} s={s} kind={kind} sc={sc} size={size} /> : null;
/** 번호 딱지: 노란 원 번호 + 딱지 */
const numW = (s: string, size = 34) => tagW(s, size) + 64;
const NumTag: React.FC<{cx: number; cy: number; n: number; s: string; sc: number; size?: number}> = ({cx, cy, n, s, sc, size = 34}) => {
  if (sc <= 0) return null;
  const w = numW(s, size);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${sc}) translate(${-cx} ${-cy})`}>
      <Tag x={cx - w / 2 + 64} y={cy - (size + 26) / 2} s={s} kind="ink" size={size} />
      <Badge x={cx - w / 2 + 30} y={cy} n={n} r={30} />
    </g>
  );
};
/** 선(먹색 테 + 고무). u = 앞에서부터 그려진 양 */
const Cord: React.FC<{d: string; u?: number; w?: number; c?: string; op?: number}> = ({d, u = 1, w = 12, c = '#2a2e33', op = 1}) =>
  u <= 0 || op <= 0 ? null : (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={op}>
      <path d={d} pathLength={1} stroke={INK} strokeWidth={w + 5} strokeDasharray={`${u} 2`} />
      <path d={d} pathLength={1} stroke={c} strokeWidth={w} strokeDasharray={`${u} 2`} />
    </g>
  );
/** 정리 번호 셋: 너비대로 붙여 가운데(540)에 놓는다(「마이크 입력에 맞게」가 길어 x 60~958 안에 들게 28px) */
const Pill: React.FC<{y: number; items: [number, string, number][]}> = ({y, items}) => {
  const size = 28, gap = 20;
  const ws = items.map(([, s]) => numW(s, size));
  let x = 540 - (ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1)) / 2;
  return (
    <g>
      {items.map(([n, s, sc], i) => {
        const cx = x + ws[i] / 2;
        x += ws[i] + gap;
        return <NumTag key={n} cx={cx} cy={y} n={n} s={s} sc={sc} size={size} />;
      })}
    </g>
  );
};
/** 손에 든 마이크(보내는 쪽 그림, s3) */
const HandMic: React.FC<{cx: number; cy: number}> = ({cx, cy}) => (
  <g transform={`translate(${cx} ${cy}) rotate(28)`}>
    <Floor x={10} y={150} w={60} h={8} />
    <g className="s2">
      <path d="M-18 20 L-12 140 L12 140 L18 20 Z" fill="#3a3f45" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-8} y={30} width={5} height={100} rx={2.5} fill="#fff" opacity={0.25} />
      <circle cx={0} cy={-12} r={36} fill="#a3a9b0" stroke={INK} strokeWidth={4} />
      <circle cx={-4} cy={-16} r={29} fill="#c3c9d0" />
      {[-18, -6, 6, 18].map((x) => (
        <line key={x} x1={x} y1={-40} x2={x} y2={16} stroke="#8d959f" strokeWidth={3} />
      ))}
      <ellipse cx={-14} cy={-30} rx={9} ry={5} fill="#fff" opacity={0.7} />
      <circle cx={0} cy={-12} r={36} fill="none" stroke={INK} strokeWidth={4} />
    </g>
  </g>
);
/** 벽 콘센트(접지 구멍 있는 두 구멍) */
const Outlet: React.FC<{cx: number; cy: number}> = ({cx, cy}) => (
  <g>
    <Floor x={cx} y={cy + 52} w={110} h={8} />
    <g className="s2">
      <rect x={cx - 52} y={cy - 52} width={104} height={104} rx={18} fill="#f4f6f8" stroke={INK} strokeWidth={4} />
      <rect x={cx - 48} y={cy - 48} width={96} height={14} rx={10} fill="#fff" />
      <circle cx={cx} cy={cy} r={34} fill="#e4e8ec" stroke={INK} strokeWidth={3} />
      <circle cx={cx - 13} cy={cy} r={6} fill={INK} />
      <circle cx={cx + 13} cy={cy} r={6} fill={INK} />
      <rect x={cx - 4} y={cy - 30} width={8} height={9} rx={2} fill="#8d959f" />
      <rect x={cx - 4} y={cy + 21} width={8} height={9} rx={2} fill="#8d959f" />
    </g>
  </g>
);

// ── 3D 시점: 모든 시점의 캔버스 칸을 같게 둔다(돌아가는 동안 캔버스 크기가 바뀌지 않게) ──
const BOX: [number, number, number, number] = [-60, 440, 1200, 860];
const VI: View = {...VIEW_IN, S: 1.3, C: [224, 978], box: BOX};
const VO: View = {...VIEW_OUT, S: 1.8, C: [262, 1020], box: BOX};
const lerpView = (a: View, b: View, u: number): View => ({
  az: lerp(a.az, b.az, u),
  el: lerp(a.el, b.el, u),
  S: lerp(a.S, b.S, u),
  T: [0, 1, 2].map((i) => lerp(a.T[i], b.T[i], u)) as [number, number, number],
  C: [lerp(a.C[0], b.C[0], u), lerp(a.C[1], b.C[1], u)],
  box: BOX,
});
/** 작은 DI(선 그림 가운데): 가운데 (cx, cy), 배율 S */
const mini = (cx: number, cy: number, S: number): View => ({az: 135, el: 22, S, T: [L / 2, (H + PAD) / 2, W / 2], C: [cx, cy], box: [Math.round(cx - 560 * S), Math.round(cy - 320 * S), Math.round(1120 * S), Math.round(600 * S)]});
const MiniDi: React.FC<{v: View; op?: number}> = ({v, op = 1}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <Di3D v={v} ins={1} xlr cable55={false} cableXlr={false} labels={false} res={2} />
    </g>
  );

const J_IN = inPt(VI, JACK.input[2], JACK.input[1], 16); // INPUT 잭(그림 D 입력 끝)
const LIFT_O = outPt(VO, OUT.lift[2], OUT.lift[1], 10); // 그라운드 리프트 단추(출력 끝)
const XOUT_O = outPt(VO, OUT.xlr[2], OUT.xlr[1], 6); // XLR OUT
const BEAD55: [number, number][] = [...[0.55, 0.66, 0.77, 0.88, 1].map((u) => along55(VI, 1, u)), plug55(VI, 1).body, J_IN];

// ── 그림 B(s4) 자리: 왼쪽 55라인 한 줄 → DI 박스(보내는 쪽) → 두 줄 → XLR OUT ──
const G4: TwoLineGeo = {send: {x: 300, y: 560, w: 170, h: 360}, lane: {x0: 492, x1: 760, up: 650, lo: 830, h: 110}, recv: {x: 782, y: 560, w: 176, h: 360}, mid: 740};
const B_DI = mini(385, 760, 0.27);
// ── 그림 K(s5) ──
const K = {cy: 800, x0: 410, box: {x: 700, y: 560, w: 250, h: 440}, lim: 72, inX1: 860, mx: 888, mTop: 610, mBot: 985};
const K_DI = mini(610, 815, 0.3);
// ── 그림 G(s6) ──
const GA = {cx: 660, cy: 780, r: 190, lineY: 1040};
const G_DI = mini(520, 880, 0.3);
// ── 그림 GL(s7 · s8) ──
const GL_DI = mini(545, 690, 0.3);
const KB_OUT: [number, number] = [388, 632];
const SBX = {x: 790, y: 560, w: 160, h: 210};
// ── 그림 S1(s1): 기타 → 긴 55라인 → 믹서. DI 박스는 그리지 않는다(믹서 앞 DI가 잡음을 막는 그림으로 읽혀 퀴즈 오답 A로 이끈다, 검수 12-16) ──
const S1L = {y: 960, x0: 300, x1: 722};
// ── 그림 RT(s9) ──
const RT_DI = mini(540, 1050, 0.36);
const RTG_DI = mini(560, 770, 0.28);
const RSB = {x: 810, y: 900, w: 140, h: 200};

const tail55 = (v: View) => plug55(v, 1).tail;
const tailX = (v: View) => xlrPlug(v).tail;

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ready = scenes.length === SCRIPT.length;
  // 타임라인은 비워 둔다: 이 편은 모든 움직임을 t의 식으로 계산한다
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e19" ref={scope} />;
  const [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S11Q, S12] = scenes.map((s) => s.from / fps);
  const inW = (a: number, b: number) => t >= a && t < b;
  const flow = 60 * t;

  // ── 카메라: [시작, 길이, 배율, 축 x, 축 y]. 0초부터 INPUT 쪽으로 다가가며 연다(첫 3초 움직임) ──
  const cam = camAt(t, [
    [S1, 1.0, 1.1, 500, 920], // 0초부터: 긴 55라인에 톱니가 붙는다(믹서가 버튼 기둥 x 960 안에)
    [S1 + 1.0, 1.6, 1.12, 640, 930], // 톱니가 커지며 믹서 쪽으로
    [S1 + 2.6, 0.5, 1.15, 760, 930], // 믹서가 지직
    [S1 + 3.1, 3.5, 1.1, 560, 860], // 3D DI 박스 · 「하는 일 셋」(한 단계로 이어 멈춤 없이)
    [S2 + 0.4, 2.0, 1.06, 540, 700], // 이름표 「다이렉트 박스」
    [S2 + 3.4, 0.6, 1.15, 300, 960], // 「한쪽 끝에 55라인」
    [S2 + 5.5, 0.5, 1],
    [S2 + 7.2, 0.5, 1.12, 440, 860], // XLR OUT
    [S3, 0.5, 1],
    [S3 + 1.8, 0.5, 1.1, 300, 740], // 두 줄
    [S3 + 3.6, 0.5, 1.12, 445, 740], // 오는 길에 묻은 톱니
    [S3 + 5.6, 0.5, 1.12, 800, 740], // 받는 쪽
    [S3 + 7.9, 0.5, 1.18, 800, 740], // 합침
    [S3 + 10.0, 0.4, 1],
    [S4 + 0.8, 0.6, 1.15, 300, 950], // 55라인으로 들어온다
    [S4 + 3.2, 0.4, 1],
    [S4 + 5.4, 0.5, 1.1, 620, 740], // 두 줄에 실림
    [S4 + 8.0, 0.5, 1],
    [S4 + 10.4, 0.5, 1.15, 640, 830], // 아래 줄 뒤집힘
    [S5, 0.4, 1],
    [S5 + 0.8, 0.5, 1.1, 300, 800], // 건반
    [S5 + 2.9, 0.5, 1],
    [S5 + 4.8, 0.5, 1.15, 820, 800], // 마이크 입력
    [S5 + 7.0, 0.5, 1.2, 880, 640], // 미터 꼭대기
    [S5 + 9.0, 0.5, 1.1, 760, 800], // 잘린 꼭대기
    [S5 + 10.1, 0.4, 1],
    [S6 + 0.9, 0.5, 1.12, 300, 760], // 픽업
    [S6 + 2.2, 0.5, 1.1, 600, 700], // 눈금
    [S6 + 2.7, 2.1, 1.14, 620, 720], // 바늘이 선 동안 천천히(2.7~4.9초 멈춤)
    [S6 + 4.8, 0.5, 1],
    [S6 + 6.9, 0.5, 1.15, 560, 1020], // 긴 선 · 톱니
    [S6 + 8.9, 0.4, 1],
    [S6 + 11.0, 0.5, 1.06, 540, 900], // DI · 임피던스 낮음
    [S6 + 12.9, 0.4, 1],
    [S7 + 0.9, 3.7, 1.08, 540, 600], // ③ 딱지 동안 천천히 다가감(「기능이에요」까지 멈춤 없게)
    [S7 + 4.81, 0.6, 1.08, 560, 650], // 「그라운드는」: 겉줄이 켜진다
    [S7 + 5.06, 2.9, 1.04, 540, 640], // 천천히 물러남(freezedetect 3.1~5.1초)
    [S7 + 7.92, 0.6, 1.16, 250, 690], // 악기 쪽
    [S7 + 8.98, 0.6, 1.12, 800, 680], // 믹서 쪽
    [S7 + 10.5, 0.5, 1.12, 660, 650], // 겉줄
    [S7 + 11.18, 1.5, 1.16, 680, 660], // 천천히 더(9.5~11.1초 멈춤)
    [S7 + 12.64, 0.5, 1.1, 540, 1060], // 전원 콘센트
    [S7 + 13.14, 2.1, 1.14, 540, 1040], // 「이어질 때가 있어요」 동안 천천히(고침 4: 77.6초 1.7초 멈춤)
    [S7 + 15.34, 0.5, 1],
    [S7 + 18.24, 0.5, 1.12, 700, 900], // 스피커 웅
    [S7 + 18.76, 2.4, 1.18, 720, 880], // 웅 동안 천천히 다가감(15.7~17.5초 멈춤)
    [S8, 0.4, 1],
    [S8 + 0.26, 0.5, 1.22, 425, 876], // GROUND LIFT
    [S8 + 4.6, 0.5, 1],
    [S8 + 6.0, 0.5, 1.12, 660, 820], // 단면: 겉줄만 떨어진다
    [S8 + 7.4, 0.5, 1.1, 540, 1060], // 전원 접지 그대로
    [S8 + 9.92, 0.5, 1],
    [S9 + 1.53, 0.5, 1.1, 300, 720], // 기타 · 건반
    [S9 + 2.1, 2.5, 1.1, 300, 745], // 기타 · 건반을 말하는 동안 천천히(고침 3: 95.1초 1.8초 멈춤)
    [S9 + 4.7, 0.5, 1.1, 560, 760], // DI 박스 둘에 짧게
    [S9 + 6.81, 0.5, 1.06, 700, 800], // 무대 박스까지
    [S9 + 9.89, 0.4, 1],
    [S9 + 10.74, 0.5, 1.2, 425, 876], // 그라운드 리프트 단추
    [S10, 0.5, 1],
    [S10 + 0.51, 2.1, 1.05, 540, 880], // 정리 첫 말 동안 천천히(0.4~2.8초 멈춤)
    [S10 + 2.64, 0.6, 1.06, 540, 1150], // 정리 번호
    [S10 + 6.43, 2.4, 1.06, 540, 1100], // 그라운드 리프트까지 이어 다가감
    [S10 + 8.6, 1.9, 1.08, 540, 1100], // 끝까지 천천히(고침 3: 115.5초 2초 멈춤)
    [S11 - 0.1, 0.3, 1],
    [S11 + 13.0, 4.4, 1.04, 540, 860], // 카드가 선 동안 천천히(15.8~17.4초 멈춤)
    [S11 + 17.4, 3.8, 1.07, 540, 860], // 막대가 찬 채 기다리는 동안도
    [S11Q + 2.9, 0.3, 1],
  ]);

  // ══ 그림 S1: 0초부터 기타 → 긴 55라인 → 믹서. 0.7초에 빨간 톱니가 줄에 붙고, 1.7초부터 커지며 믹서까지 가서 2.6초에 믹서가 지직거린다 ══
  const s1Spike = tween(t, S1 + 0.2, 0.5, 0, 1, 'power2.in');
  const s1Go = tween(t, S1 + 1.7, 0.9, 0, 1, 'power1.inOut');
  const s1X = 370 + 320 * s1Go;
  const s1H = 50 + 34 * tween(t, S1 + 1.7, 1.3, 0, 1, 'power2.out');
  const s1Wy = S1L.y - 58;
  const s1Zap = t >= S1 + 2.6 ? tween(t, S1 + 2.6, 0.12, 0, 1) : 0;
  // 지직: 프레임마다 다른 깜빡임(시각의 식이라 렌더 순서와 상관없다)
  const s1Fl = (k: number) => 0.45 + 0.55 * Math.abs(Math.sin((t - S1) * (31 + 7 * k) + k));
  const bolt = (x: number, y: number, k: number) => {
    const j = 6 * Math.sin((t - S1) * (47 + 11 * k));
    return `M${x} ${y} l${10 + j} -22 l-14 6 l${12 - j} -26`;
  };
  const S1pic = (
    <g>
      <g transform="translate(55 520) scale(3.0)">
        <Guitar />
      </g>
      <CamLabel x={205} y={530} s="기타" cam={cam} size={30} />
      <Mixer x={720} y={885} w={190} h={145} />
      {s1Zap > 0 ? (
        <g opacity={s1Zap}>
          <rect x={723} y={888} width={184} height={26} rx={13} fill={RED} opacity={0.35 + 0.5 * s1Fl(0)} />
          {[0, 1, 2].map((k) => (
            <path key={k} d={bolt(752 + 62 * k, 872 - (k % 2) * 10, k)} fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={s1Fl(k + 1)} />
          ))}
        </g>
      ) : null}
      <CamLabel x={815} y={865 - 48 * s1Zap} s="믹서" cam={cam} size={30} />
      <Cord d={`M205 825 C205 930, 240 ${S1L.y}, 300 ${S1L.y} H${S1L.x1}`} w={10} />
      <WaveLine d={wave(S1L.x0, S1L.x1 - 12, s1Wy, 26, {flow, len: 150})} />
      {s1Spike > 0 ? <SpikeMark x={s1X} y={s1Wy - 26 * Math.sin((2 * Math.PI * (s1X - flow)) / 150) - 150 * (1 - s1Spike)} d={1} h={s1H} op={clamp01(s1Spike * 3)} /> : null}
      <TagC cx={420} cy={1110} s="긴 55라인" sc={life(t, S1 + 0.4, S1 + 3.1)} />
      <TagC cx={Math.min(s1X, 600)} cy={790} s="잡음" kind="red" sc={life(t, S1 + 0.7, S1 + 3.1)} />
      <TagC cx={815} cy={1105} s="지직!" kind="red" sc={life(t, S1 + 2.65, S1 + 3.1)} />
    </g>
  );

  // ══ 그림 D: 3D DI 박스(입력 끝 ↔ 출력 끝) ══
  const rotU = tween(t, S2 + 6.0, 1.0, 0, 1, 'power2.inOut');
  const dView = t < S2 + 6.0 ? VI : t < S3 ? lerpView(VI, VO, rotU) : t < S8 ? VI : t < S10 ? VO : VI;
  const ins = 1;
  const xlrIns = t < S2 + 6.0 || t >= S3 ? 1 : t < S2 + 7.2 ? 1 - clamp01(rotU * 2) : tween(t, S2 + 7.2, 0.35, 0, 1, 'power2.in');
  const lift = t < S8 ? 0 : t < S9 ? tween(t, S8 + 1.47, 0.15, 0, 1) : tween(t, S9 + 12.91, 0.15, 0, 1);
  const rotating = rotU > 0.03 && rotU < 0.97;
  const fingerD = Math.max(fade(t, S8 + 0.64, S8 + 3.3, 0.25), fade(t, S9 + 12.18, S10, 0.25));
  const pressD = t < S9 ? tween(t, S8 + 1.47, 0.15, 0, 1) : tween(t, S9 + 12.91, 0.15, 0, 1);
  const bead4 = tween(t, S4 + 1.9, 1.3, 0, 1, 'power1.inOut');
  const Dpic = (
    <g>
      <Di3D v={dView} ins={ins} xlr xlrIns={xlrIns} lift={lift} res={1.6} labels={!rotating} />
      {/* s4: 소리 구슬이 55라인을 따라 INPUT으로 */}
      {t >= S4 && t < S4 + 3.3 && bead4 > 0 && bead4 < 1 ? (() => {
        const p = walk(BEAD55, bead4).p;
        return (
          <g filter="url(#sh-lift)">
            <circle cx={p[0]} cy={p[1]} r={20} fill={GRN} stroke={INK} strokeWidth={4} />
            <ellipse cx={p[0] - 6} cy={p[1] - 7} rx={6} ry={3} fill="#fff" opacity={0.7} />
          </g>
        );
      })() : null}
      {/* s8 · s9: 손가락이 GROUND LIFT를 누른다 */}
      {fingerD > 0 ? <Finger x={LIFT_O[0] + 10} y={LIFT_O[1] + 40 - 16 * pressD} ang={-70} press={pressD > 0 && pressD < 1} op={fingerD} /> : null}
      {fade(t, S8 + 0.38, S8 + 5.0, 0.25) > 0 ? <circle cx={LIFT_O[0]} cy={LIFT_O[1]} r={46} fill="none" stroke={YEL} strokeWidth={7} strokeDasharray="12 8" opacity={fade(t, S8 + 0.38, S8 + 5.0, 0.25)} /> : null}
      {fade(t, S2 + 7.6, S3, 0.25) > 0 ? <circle cx={XOUT_O[0]} cy={XOUT_O[1]} r={70} fill="none" stroke={YEL} strokeWidth={7} strokeDasharray="12 8" opacity={fade(t, S2 + 7.6, S3, 0.25)} /> : null}
      {/* 딱지 */}
      <TagC cx={540} cy={1185} s="하는 일 셋" kind="yellow" sc={life(t, S1 + 3.8, S2 + 0.2)} />
      <TagC cx={540} cy={480} s="DI 박스 = 다이렉트 박스" kind="yellow" sc={life(t, S2 + 0.3, S2 + 3.5)} />
      <TagC cx={250} cy={1150} s="55라인 → INPUT" sc={life(t, S2 + 3.7, S2 + 6.0)} />
      <TagC cx={420} cy={1180} s="XLR OUT → 캐논라인" sc={life(t, S2 + 7.7, S3 + 0.2)} />
      <NumTag cx={540} cy={1190} n={1} s="밸런스로" sc={life(t, S4 + 0.3, S4 + 3.4)} />
      <TagC cx={560} cy={1150} s="GROUND LIFT = 그라운드 리프트" kind="yellow" sc={life(t, S8 + 1.92, S8 + 5.0)} />
      {t >= S10 ? (
        <>
          {/* 「그라운드 리프트」가 길어 한 줄이면 버튼 기둥까지 가서 두 줄로 놓는다 */}
          <Pill
            y={1150}
            items={[
              [1, '밸런스로', t >= S10 + 3.25 ? pop(t, S10 + 3.25) : 0],
              [2, '마이크 입력에 맞게', t >= S10 + 4.78 ? pop(t, S10 + 4.78) : 0],
            ]}
          />
          <Pill y={1217} items={[[3, '그라운드 리프트', t >= S10 + 6.57 ? pop(t, S10 + 6.57) : 0]]} />
        </>
      ) : null}
    </g>
  );

  // ══ 그림 C: 두 줄 견주기(s3, 공용 TwoLine) ══
  const cReach = tween(t, S3 + 0.4, 1.4, 0, 1, 'power1.inOut');
  // 「오는 길에 두 줄에 똑같이 묻은 잡음」(3.7초)에 톱니가 줄 위에 떨어지고 「받는 쪽」(5.85초)으로 간다
  const cSpX = 445 + (800 - 445) * tween(t, S3 + 5.5, 0.7, 0, 1, 'power2.inOut');
  const cSpikes: Spike[] = t >= S3 + 3.7 ? [{x: cSpX, up: 1, lo: 1, drop: tween(t, S3 + 3.7, 0.5, 0, 1, 'power2.in'), h: 50}] : [];
  const Cpic = (
    <g>
      <CamLabel x={110} y={470} s="캐논라인 두 줄" cam={cam} size={28} fill={LBL} anchor="start" w={700} />
      <TwoLine
        reach={cReach}
        flow={flow}
        loSign={-1}
        recvOn={tween(t, S3 + 5.8, 0.4, 0, 1)}
        recvShow={tween(t, S3 + 6.2, 0.4, 0, 1)}
        recvFlip={tween(t, S3 + 7.45, 0.6, 0, 1, 'power2.inOut')}
        merge={tween(t, S3 + 8.25, 0.9, 0, 1, 'power2.inOut')}
        spikes={cSpikes}
        resid={t >= S3 + 9.3 ? tween(t, S3 + 9.3, 0.3, 0, 1) : 0}
        recvRing={fade(t, S3 + 5.8, S3 + 7.4, 0.3)}
        sendIcon={<HandMic cx={165} cy={720} />}
        cam={cam}
      />
      <TagC cx={445} cy={975} s="위아래 뒤집힘" sc={life(t, S3 + 1.4, S3 + 3.5)} />
      <TagC cx={445} cy={975} s="오는 길에 두 줄에 똑같이" kind="red" sc={life(t, S3 + 3.7, S3 + 5.6)} />
      <TagC cx={800} cy={1000} s="차이를 들어요" sc={life(t, S3 + 7.5, S3 + 9.0)} />
      <TagC cx={790} cy={1000} s="거의 지워져요" kind="green" sc={life(t, S3 + 9.2, S4 + 0.2)} />
    </g>
  );

  // ══ 그림 B: DI 박스 속 두 줄(s4) ══
  const bReach = tween(t, S4 + 4.0, 1.5, 0, 1, 'power1.inOut');
  const bLo = Math.cos(Math.PI * tween(t, S4 + 10.8, 0.6, 0, 1, 'power2.inOut'));
  const Bpic = (
    <g>
      {/* 왼쪽: 55라인 한 줄 */}
      <rect x={74} y={G4.mid - 55} width={232} height={110} rx={22} fill="#eceef1" />
      <line x1={74} y1={G4.mid} x2={G4.send.x} y2={G4.mid} stroke="#b9bfc6" strokeWidth={5} />
      <WaveLine d={wave(80, G4.send.x - 6, G4.mid, 34, {flow, len: 150})} />
      <CamLabel x={84} y={G4.mid - 70} s="55라인 한 줄" cam={cam} size={28} fill={LBL} anchor="start" w={700} />
      <TwoLine
        g={G4}
        reach={bReach}
        flow={flow}
        loSign={bLo}
        recvOn={1}
        recvShow={tween(t, S4 + 5.5, 0.4, 0, 1)}
        labels={{send: 'DI 박스'}}
        sendIcon={<MiniDi v={B_DI} />}
        cam={cam}
      />
      {/* 줄 테: 공용 laneRing은 「위 줄」·「아래 줄」 글자를 가로질러 이 편에서 이름표까지 감싸 그린다(검수 12-16) */}
      {[
        [G4.lane.up, fade(t, S4 + 8.2, S4 + 9.8, 0.25)],
        [G4.lane.lo, Math.max(fade(t, S4 + 8.2, S4 + 9.8, 0.25), fade(t, S4 + 10.6, S5, 0.25))],
      ].map(([cy, u]) =>
        u > 0 ? <rect key={cy} x={G4.lane.x0 - 16} y={cy - G4.lane.h / 2 - 50} width={G4.lane.x1 - G4.lane.x0 + 32} height={G4.lane.h + 60} rx={30} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={u} /> : null,
      )}
      <CamLabel x={(G4.lane.x0 + G4.lane.x1) / 2} y={518} s="캐논라인 두 줄" cam={cam} size={28} op={bReach > 0 ? 1 : 0} />
      <CamLabel x={G4.send.x + G4.send.w - 30} y={G4.send.y + G4.send.h + 38} s="XLR OUT" cam={cam} size={26} fill={LBL} w={700} />
      <TagC cx={626} cy={985} s="두 줄에 같은 것" kind="green" sc={life(t, S4 + 8.4, S4 + 10.4)} />
      <TagC cx={626} cy={985} s="아래 줄은 위아래 뒤집힘" sc={life(t, S4 + 11.3, S5 + 0.2)} />
    </g>
  );

  // ══ 그림 K: 건반 신호 크기(s5) ══
  const kRev = tween(t, S5 + 0.5, 0.9, 0, 1, 'power1.inOut');
  const kDi = t >= S5 + 10.3 ? Math.min(1, pop(t, S5 + 10.3)) : 0;
  const kAmp = lerp(130, 44, tween(t, S5 + 10.4, 0.5, 0, 1, 'power2.out'));
  const kTear = t >= S5 + 8.9 && kDi < 0.5 ? tween(t, S5 + 8.9, 0.25, 0, 1) : 0;
  const kLv = t < S5 + 1.2 ? 0.2 : kDi > 0 ? lerp(1, 0.5, tween(t, S5 + 10.4, 0.5, 0, 1)) : lerp(0.2, 1, tween(t, S5 + 1.2, 0.6, 0, 1)) - 0.03 * Math.abs(Math.sin(6 * t));
  const kx1 = lerp(K.x0, K.inX1, kRev);
  const kColor = kLv > 0.9 ? RED : kLv > 0.75 ? YEL : GRN;
  const Kpic = (
    <g>
      <Keyboard x={90} y={700} floor={880} />
      <CamLabel x={240} y={680} s="건반" cam={cam} size={30} />
      <Cord d={`M${KB_OUT[0]} 735 C440 735, 380 ${K.cy}, ${K.x0} ${K.cy}`} w={10} />
      <line x1={K.x0} y1={K.cy} x2={K.box.x} y2={K.cy} stroke="#b9bfc6" strokeWidth={5} />
      {/* 마이크 입력 칸: 점선 = 받을 수 있는 크기 */}
      <rect x={K.box.x} y={K.box.y} width={K.box.w} height={K.box.h} rx={24} fill="#f4f6f8" stroke={INK} strokeWidth={4} />
      <path d={`M${K.box.x + 14} ${K.cy - K.lim} H${K.inX1} M${K.box.x + 14} ${K.cy + K.lim} H${K.inX1}`} stroke="#8d959f" strokeWidth={4} strokeDasharray="14 10" />
      <CamLabel x={K.box.x + K.box.w / 2} y={K.box.y - 18} s="마이크 입력" cam={cam} size={30} />
      {/* 물결: 입력 칸 밖은 그대로, 칸 안은 받을 수 있는 크기(점선)에서 잘린다. DI가 끼어들면 DI 뒤 · 칸 안은 작다 */}
      {kRev > 0 ? (
        kDi > 0 ? (
          <>
            <WaveLine d={wave(K.x0, 540, K.cy, 130, {flow, len: 150})} />
            <WaveLine d={wave(680, K.inX1, K.cy, kAmp, {flow, len: 150, lim: K.lim})} />
          </>
        ) : (
          <>
            <WaveLine d={wave(K.x0, Math.min(kx1, K.box.x), K.cy, 130, {flow, len: 150})} />
            {kx1 > K.box.x ? <WaveLine d={wave(K.box.x, kx1, K.cy, 130, {flow, len: 150, lim: K.lim})} /> : null}
          </>
        )
      ) : null}
      {kTear > 0 ? <path d={clipped(K.box.x + 4, K.inX1, K.cy, 130, K.lim, flow, 150)} fill="none" stroke={RED} strokeWidth={13} strokeLinecap="round" opacity={kTear} /> : null}
      {/* 미터 */}
      <rect x={K.mx} y={K.mTop} width={40} height={K.mBot - K.mTop} rx={10} fill="#2a2e33" stroke={INK} strokeWidth={3} />
      <rect x={K.mx + 6} y={K.mBot - 6 - (K.mBot - K.mTop - 12) * clamp01(kLv)} width={28} height={(K.mBot - K.mTop - 12) * clamp01(kLv)} rx={6} fill={kColor} />
      <circle cx={K.mx + 20} cy={K.mTop - 22} r={13} fill={kLv > 0.9 ? RED : '#5e656e'} stroke={INK} strokeWidth={3} />
      {kDi > 0 ? (
        <g opacity={Math.min(1, kDi)} transform={`translate(0 ${-50 * (1 - Math.min(1, kDi))})`}>
          <rect x={540} y={K.cy - 140} width={140} height={280} fill="#f6f7f6" />
          <MiniDi v={K_DI} />
        </g>
      ) : null}
      <NumTag cx={540} cy={480} n={2} s="마이크 입력에 맞게" sc={life(t, S5 + 0.4, S5 + 4.4)} />
      <TagC cx={825} cy={1060} s="너무 커요" kind="red" sc={life(t, S5 + 7.5, S5 + 10.3)} />
      <TagC cx={500} cy={1060} s="찢어지듯 일그러짐" kind="red" sc={life(t, S5 + 9.1, S5 + 10.3)} />
      <TagC cx={560} cy={1060} s="DI 박스가 마이크 입력에 맞게" kind="green" sc={life(t, S5 + 10.6, S6 + 0.3)} />
      {t >= S5 + 10.9 ? <Check x={K.box.x + K.box.w - 6} y={K.box.y + 4} r={30} sc={pop(t, S5 + 10.9)} /> : null}
    </g>
  );

  // ══ 그림 G: 기타 임피던스(s6) ══
  // 낱말 시각(+0.25): 픽업 1.37 · 임피던스 2.37 · 높아서 5.61 · 긴 6.49 · 잡음이 7.37 · 디아이 9.13 · 낮은 11.73
  const needle = lerp(178, 24, tween(t, S6 + 2.4, 0.8, 0, 1, 'back.out(1.4)'));
  const gSpike = t >= S6 + 7.4 ? tween(t, S6 + 7.4, 0.5, 0, 1, 'power2.in') : 0;
  const pickRing = fade(t, S6 + 1.3, S6 + 5.5, 0.3);
  const gx = (a: number, r = GA.r) => GA.cx + r * Math.cos((a * Math.PI) / 180);
  const gy = (a: number, r = GA.r) => GA.cy - r * Math.sin((a * Math.PI) / 180);
  const Gpic = (
    <g>
      <g transform="translate(80 470) scale(3.0)">
        <Guitar />
      </g>
      <CamLabel x={230} y={492} s="기타 · 베이스" cam={cam} size={28} />
      {/* 픽업: 줄 아래 검은 띠(기타 좌표 42,78 · 16×5) */}
      {pickRing > 0 ? <ellipse cx={80 + 50 * 3} cy={470 + 80.5 * 3} rx={44} ry={26} fill="none" stroke={YEL} strokeWidth={7} opacity={pickRing} /> : null}
      {/* 눈금 */}
      <path d={`M${gx(180)} ${gy(180)} A${GA.r} ${GA.r} 0 0 1 ${gx(0)} ${gy(0)}`} fill="none" stroke="#dfe2e6" strokeWidth={34} strokeLinecap="round" />
      <path d={`M${gx(60)} ${gy(60)} A${GA.r} ${GA.r} 0 0 1 ${gx(0)} ${gy(0)}`} fill="none" stroke="#f7b9b5" strokeWidth={34} strokeLinecap="round" />
      {[180, 150, 120, 90, 60, 30, 0].map((a) => (
        <line key={a} x1={gx(a, GA.r - 26)} y1={gy(a, GA.r - 26)} x2={gx(a, GA.r - 48)} y2={gy(a, GA.r - 48)} stroke={INK} strokeWidth={4} strokeLinecap="round" />
      ))}
      <CamLabel x={GA.cx} y={GA.cy - GA.r - 50} s="전기가 흐르기 어려운 정도" cam={cam} size={28} fill={LBL} />
      <CamLabel x={gx(180)} y={GA.cy + 50} s="낮음" cam={cam} size={28} />
      <CamLabel x={gx(0) - 10} y={GA.cy + 50} s="높음" cam={cam} size={28} />
      <g filter="url(#sh-lift)">
        <line x1={GA.cx} y1={GA.cy} x2={gx(needle, GA.r - 40)} y2={gy(needle, GA.r - 40)} stroke={INK} strokeWidth={12} strokeLinecap="round" />
        <line x1={GA.cx} y1={GA.cy} x2={gx(needle, GA.r - 40)} y2={gy(needle, GA.r - 40)} stroke={RED} strokeWidth={6} strokeLinecap="round" />
        <circle cx={GA.cx} cy={GA.cy} r={20} fill="#3a3f45" stroke={INK} strokeWidth={4} />
      </g>
      {/* 긴 55라인: 기타에서 판 오른쪽 밖까지 */}
      {/* 기타 잭에서 오른쪽으로 꺾어 「기타 · 베이스」 글자를 비켜 간다 */}
      <Cord d={`M240 795 C330 800, 330 ${GA.lineY}, 400 ${GA.lineY} H1060`} w={10} u={tween(t, S6 + 6.0, 0.8, 0, 1, 'power1.inOut')} />
      {t >= S6 + 6.4 ? <WaveLine d={wave(400, lerp(400, 1000, tween(t, S6 + 6.4, 0.8, 0, 1)), GA.lineY - 58, 26, {flow, len: 150})} /> : null}
      {gSpike > 0 ? <SpikeMark x={640} y={GA.lineY - 58 - 26 * Math.sin((2 * Math.PI * (640 - flow)) / 150) - 150 * (1 - gSpike)} d={1} h={50} op={clamp01(gSpike * 3)} /> : null}
      <TagC cx={400} cy={950} s="픽업 = 줄의 떨림을 전기로 바꾸는 부품" kind="yellow" size={28} sc={life(t, S6 + 1.3, S6 + 5.5)} />
      <TagC cx={GA.cx} cy={GA.cy + 110} s="임피던스 높음" kind="red" sc={life(t, S6 + 5.6, S6 + 9.0)} />
      <TagC cx={460} cy={GA.lineY + 80} s="긴 선" sc={life(t, S6 + 6.5, S6 + 9.0)} />
      <TagC cx={730} cy={GA.lineY + 80} s="잡음이 끼어들어요" kind="red" sc={life(t, S6 + 7.8, S6 + 9.0)} />
    </g>
  );
  // 그림 G2: 기타 → DI 박스 → 마이크 입력(s6 끝)
  const g2In = tween(t, S6 + 9.3, 0.5, 0, 1);
  const G2pic = (
    <g>
      <g transform="translate(40 640) scale(2.8)">
        <Guitar />
      </g>
      <CamLabel x={205} y={655} s="기타 · 베이스" cam={cam} size={28} />
      <Cord d={`M190 932 C260 935, ${tail55(G_DI)[0] - 60} ${tail55(G_DI)[1] + 10}, ${tail55(G_DI)[0]} ${tail55(G_DI)[1]}`} w={9} />
      <Cord d={`M${tailX(G_DI)[0]} ${tailX(G_DI)[1]} C${tailX(G_DI)[0] + 60} ${tailX(G_DI)[1] - 10}, 680 820, 740 820`} w={11} />
      <rect x={740} y={690} width={180} height={260} rx={24} fill="#f4f6f8" stroke={INK} strokeWidth={4} />
      <CamLabel x={830} y={672} s="믹서 쪽" cam={cam} size={28} fill={LBL} />
      <CamLabel x={830} y={830} s="마이크 입력" cam={cam} size={28} />
      <MiniDi v={G_DI} op={g2In} />
      <CamLabel x={520} y={760} s="DI 박스" cam={cam} size={28} />
      <TagC cx={235} cy={1080} s="임피던스 높음" kind="red" sc={life(t, S6 + 9.3, S7)} />
      <TagC cx={700} cy={1080} s="임피던스 낮음" kind="green" sc={life(t, S6 + 11.8, S7)} />
    </g>
  );

  // ══ 그림 GL: 땅 고리(s7 · s8) ══
  // 「땅」(2.5초)에 겉줄이 숨 쉬듯 켜지고, 「악기 쪽」(6.65) · 「믹서 쪽」(7.7)을 차례로 둘러 가리킨다(검수 12-16: 2초 넘게 멈춤 셋)
  const glTop = t < S7 + 10.87 ? tween(t, S7 + 4.81, 0.4, 0, 1) * (0.55 + 0.25 * Math.sin(2 * Math.PI * 0.8 * (t - S7 - 2.5))) / 0.8 : tween(t, S7 + 10.87, 0.4, 0.8, 1);
  const secOn = tween(t, S8 + 6.1, 0.4, 0, 1); // 단면: 스피커가 사라진 뒤
  const ringInst = fade(t, S7 + 7.92, S7 + 9.72, 0.25);
  const ringMix = fade(t, S7 + 8.93, S7 + 10.87, 0.25);
  const glPow = tween(t, S7 + 12.9, 1.0, 0, 1, 'power1.inOut');
  const liftOn = t >= S8 + 5.2 ? tween(t, S8 + 5.4, 0.5, 0, 1) : 0;
  const loop = Math.min(tween(t, S7 + 16.34, 0.4, 0, 1), 1 - liftOn);
  const hum = inW(S7 + 19.07, S8) || inW(S8 + 5.2, S8 + 5.8);
  const glXlr = `M${tailX(GL_DI)[0]} ${tailX(GL_DI)[1]} C${tailX(GL_DI)[0] + 60} ${tailX(GL_DI)[1] - 20}, ${SBX.x - 80} 640, ${SBX.x + 8} 640`;
  const gl55 = `M${KB_OUT[0]} ${KB_OUT[1]} C440 ${KB_OUT[1]}, ${tail55(GL_DI)[0] - 50} ${tail55(GL_DI)[1]}, ${tail55(GL_DI)[0]} ${tail55(GL_DI)[1]}`;
  const glPower = `M150 668 V1120 H930 V${SBX.y + SBX.h - 4}`;
  const GLpic = (
    <g>
      {/* 전원 접지 길 · 콘센트 */}
      <Cord d={glPower} w={9} u={glPow} />
      {glPow > 0.4 ? <Outlet cx={540} cy={1120} /> : null}
      {glPow > 0.5 ? <CamLabel x={540} y={1215} s="전원 콘센트" cam={cam} size={28} op={tween(t, S7 + 13.46, 0.3, 0, 1)} /> : null}
      <Keyboard x={90} y={600} floor={760} />
      <CamLabel x={240} y={815} s="악기 쪽" cam={cam} size={30} />
      {ringInst > 0 ? <rect x={72} y={570} width={336} height={210} rx={34} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={ringInst} /> : null}
      {ringMix > 0 ? <rect x={SBX.x - 18} y={SBX.y - 60} width={SBX.w + 36} height={SBX.h + 84} rx={34} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={ringMix} /> : null}
      <StageBox {...SBX} />
      <CamLabel x={SBX.x + SBX.w / 2} y={SBX.y - 18} s="믹서 쪽" cam={cam} size={30} />
      <Cord d={gl55} w={8} />
      {/* 겉줄(캐논라인): 켜지면 노란 빛. 땅 끊기 뒤에는 DI 쪽 끝이 떨어져 회색 */}
      {glTop > 0 && liftOn < 1 ? <path d={glXlr} fill="none" stroke={YEL} strokeWidth={30} strokeLinecap="round" opacity={0.55 * glTop * (1 - liftOn)} /> : null}
      <Cord d={glXlr} w={11} />
      {/* s8: 선을 뽑은 것이 아니다. 캐논라인 단면 = 겉줄(테)만 DI 쪽에서 떨어지고, 속의 신호 두 줄은 그대로 이어져 있다 */}
      {secOn > 0 ? (() => {
        const [px, py] = tailX(GL_DI);
        const cx = 630, cy = 905, gap = 14 * secOn;
        return (
          <g opacity={secOn}>
            <path d={`M${px + 10} ${py + 6} L${cx - 60} ${cy - 50}`} stroke={LBL} strokeWidth={4} strokeDasharray="8 7" />
            <circle cx={px + 10} cy={py + 6} r={9} fill="none" stroke={LBL} strokeWidth={4} />
            <g filter="url(#sh-lift)">
              <circle cx={cx} cy={cy} r={86} fill="#fff" stroke={INK} strokeWidth={4} />
            </g>
            {/* 겉줄: 회색 점선 테가 바깥으로 벌어진다 */}
            <circle cx={cx} cy={cy} r={58 + gap} fill="none" stroke="#9aa1a9" strokeWidth={10} strokeDasharray="16 10" />
            <circle cx={cx} cy={cy} r={42} fill="#eceef1" stroke="#c3c9d0" strokeWidth={3} />
            {/* 신호 두 줄: 초록, 그대로 */}
            {[-17, 17].map((dx) => (
              <circle key={dx} cx={cx + dx} cy={cy} r={13} fill={GRN} stroke={INK} strokeWidth={4} />
            ))}
            <Txt x={cx + 102} y={cy - 24} s="겉줄만 떨어짐" size={28} fill={LBL} />
            <Txt x={cx + 102} y={cy + 22} s="신호 두 줄은" size={28} fill={INK} />
            <Txt x={cx + 102} y={cy + 58} s="그대로" size={28} fill={INK} />
          </g>
        );
      })() : null}
      <MiniDi v={GL_DI} />
      <CamLabel x={545} y={600} s="DI 박스" cam={cam} size={28} />
      {/* 땅 고리: 두 길이 이어진 고리 */}
      {loop > 0 ? (
        <g fill="none" stroke={RED} strokeLinecap="round" strokeLinejoin="round" opacity={0.85 * loop}>
          <rect x={118} y={560} width={846} height={590} rx={46} strokeWidth={7} />
        </g>
      ) : null}
      {/* 스피커 · 웅 */}
      {t >= S7 + 18.24 ? (
        <g opacity={Math.min(1, tween(t, S7 + 18.24, 0.3, 0, 1)) * (1 - tween(t, S8 + 5.7, 0.4, 0, 1))}>
          <Speaker x={620} y={790} w={110} h={170} bump={hum ? 0.5 + 0.5 * Math.sin(2 * Math.PI * 6 * t) : 0} />
          {hum ? (
            <g fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round">
              {[0, 1, 2].map((i) => {
                const r = 30 + ((t * 60 + i * 22) % 66);
                return <path key={i} d={`M${745 + r * 0.5} ${880 - r * 0.8} A${r} ${r} 0 0 1 ${745 + r * 0.5} ${880 + r * 0.8}`} opacity={1 - (r - 30) / 66} />;
              })}
            </g>
          ) : null}
        </g>
      ) : null}
      <NumTag cx={540} cy={505} n={3} s="그라운드 리프트" sc={life(t, S7 + 0.19, S7 + 4.75)} />
      <TagC cx={490} cy={505} s="그라운드 = 전기의 기준이 되는 줄" kind="yellow" sc={life(t, S7 + 4.81, S7 + 7.65)} />
      <TagC cx={540} cy={520} s="캐논라인 겉줄로 한 번" sc={life(t, S7 + 10.87, S7 + 16.15)} />
      <TagC cx={540} cy={1040} s="전원 콘센트로 또 한 번" sc={life(t, S7 + 13.28, S7 + 16.15)} />
      <TagC cx={340} cy={930} s="그라운드 루프" kind="red" sc={life(t, S7 + 16.74, S8)} />
      <TagC cx={860} cy={1040} s="웅~" kind="red" sc={life(t, S7 + 19.17, S8)} />
      <TagC cx={540} cy={505} s="겉줄만 떼어요" kind="yellow" sc={life(t, S8 + 5.4, S8 + 9.38)} />
      <TagC cx={540} cy={1040} s="전원 콘센트 접지는 그대로" kind="green" sc={life(t, S8 + 7.0, S9 + 0.2)} />
    </g>
  );

  // ══ 그림 RT: 무대 위 길(s9) ══
  const rt55 = tween(t, S9 + 5.32, 0.45, 0, 1, 'power2.in');
  const rtX = tween(t, S9 + 7.54, 1.4, 0, 1, 'power1.inOut');
  const rtRing = fade(t, S9 + 4.29, S9 + 10.59, 0.3);
  const rtGtr = tween(t, S9 + 1.63, 0.4, 0, 1, 'power2.out');
  const RTpic = (
    <g transform="translate(0 -150)">
      <rect x={80} y={1118} width={920} height={5} rx={2.5} fill="#dde1e5" />
      {/* 기타(위 줄)와 건반(아래 줄): 저마다 DI 박스에 짧게 → 캐논라인으로 무대 박스(검수 12-16: 나레이션 「기타와 건반」) */}
      <g opacity={rtGtr} transform={`translate(150 ${600 + 30 * (1 - rtGtr)}) scale(2.1)`}>
        <Guitar />
      </g>
      <CamLabel x={255} y={605} s="기타" cam={cam} size={28} op={rtGtr} />
      <Keyboard x={80} y={930} floor={1118} />
      <CamLabel x={230} y={910} s="건반" cam={cam} size={28} />
      <StageBox {...RSB} />
      <CamLabel x={RSB.x + RSB.w / 2 - 10} y={RSB.y - 18} s="무대 박스" cam={cam} size={28} />
      <Cord d={`M258 812 C320 820, ${tail55(RTG_DI)[0] - 50} ${tail55(RTG_DI)[1]}, ${tail55(RTG_DI)[0]} ${tail55(RTG_DI)[1]}`} w={8} u={rt55} />
      <Cord d={`M${tailX(RTG_DI)[0]} ${tailX(RTG_DI)[1]} C${tailX(RTG_DI)[0] + 60} ${tailX(RTG_DI)[1]}, ${RSB.x - 50} ${RSB.y + 50}, ${RSB.x + 4} ${RSB.y + 50}`} w={10} u={rtX} />
      <MiniDi v={RTG_DI} op={rtGtr} />
      <Cord d={`M375 962 C430 962, ${tail55(RT_DI)[0] - 50} ${tail55(RT_DI)[1]}, ${tail55(RT_DI)[0]} ${tail55(RT_DI)[1]}`} w={8} u={rt55} />
      <Cord d={`M${tailX(RT_DI)[0]} ${tailX(RT_DI)[1]} C${tailX(RT_DI)[0] + 40} ${tailX(RT_DI)[1] + 10}, ${tailX(RT_DI)[0] + 30} 1108, ${tailX(RT_DI)[0] + 80} 1108 H${RSB.x + 20} C${RSB.x + 42} 1108, ${RSB.x + 42} 1090, ${RSB.x + 42} ${RSB.y + RSB.h * 0.74}`} w={10} u={rtX} />
      <MiniDi v={RT_DI} />
      {rtRing > 0 ? <rect x={420} y={660} width={250} height={440} rx={30} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={rtRing} /> : null}
      <CamLabel x={545} y={640} s="무대 위 DI 박스" cam={cam} size={28} op={rtRing} />
      <TagC cx={330} cy={1190} s="짧은 55라인" kind="yellow" sc={life(t, S9 + 5.58, S9 + 10.59)} />
      <TagC cx={720} cy={1190} s="캐논라인" kind="yellow" sc={life(t, S9 + 8.84, S9 + 10.59)} />
    </g>
  );

  // ══ 퀴즈 하나(s11, 공용 QuizBoard). 두 카드는 같은 모양 · 같은 움직임 ══
  const cA = QUIZ.cards[0] + QUIZ.w / 2, cB = QUIZ.cards[1] + QUIZ.w / 2;
  const qWave = (cx: number) => wave(cx - 140, cx + 140, QUIZ.artY, 40, {len: 140, flow: cx - 140});
  const timer = t < S11 + 17.4 ? null : t < S11Q ? 1 : 1 - clamp01((t - S11Q) / 3);
  // 카드 앞: 길 하나(긴 55라인 → DI 박스 → 캐논라인 → 받는 쪽 「?」)가 낱말에 맞춰 차례로 켜진다(검수 12-16: 카드가 10초 멈춤).
  // 「?」에서 멈춘다: 잡음이 DI 박스 뒤로 가는 그림 · 받는 쪽에서 어떻게 되는지는 그리지 않는다(정답은 댓글에만)
  const pOn = (at: number) => tween(t, S11 + at, 0.35, 0, 1);
  const pathOut = tween(t, S11 + 12.75, 0.35, 0, 1);
  const pY = 840;
  const pOp = 1 - pathOut;
  const on55 = pOn(1.8), onDi = pOn(6.4), onX = pOn(7.75), onQ = pOn(10.0);
  const lit = (u: number) => 0.22 + 0.78 * u;
  const Qpath =
    pOp <= 0 ? null : (
      <g opacity={pOp}>
        <g opacity={lit(on55)}>
          <line x1={110} y1={pY} x2={330} y2={pY} stroke="#2a2e33" strokeWidth={10} strokeLinecap="round" />
          <WaveLine d={wave(110, 320, pY - 50, 22, {flow, len: 120})} />
          {on55 > 0 ? <SpikeMark x={200} y={pY - 50 - 22 * Math.sin((2 * Math.PI * (200 - flow)) / 120) - 120 * (1 - tween(t, S11 + 3.7, 0.5, 0, 1, 'power2.in'))} d={1} h={44} op={clamp01(tween(t, S11 + 3.7, 0.5, 0, 1) * 3)} /> : null}
          <Txt x={220} y={pY + 80} s="긴 55라인" size={30} anchor="middle" />
        </g>
        <g opacity={lit(onDi)} transform={`translate(400 ${pY}) scale(${1 + 0.12 * bump(t, S11 + 6.4, 0.5)}) translate(-400 ${-pY})`}>
          <MiniDi v={mini(400, pY, 0.2)} />
          <Txt x={400} y={pY + 80} s="DI 박스" size={30} anchor="middle" />
        </g>
        <g opacity={lit(onX)}>
          <line x1={480} y1={pY} x2={730} y2={pY} stroke="#2a2e33" strokeWidth={13} strokeLinecap="round" />
          <line x1={480} y1={pY - 8} x2={730} y2={pY - 8} stroke="#fff" strokeWidth={2} opacity={0.35} />
          <Txt x={605} y={pY + 80} s="캐논라인" size={30} anchor="middle" />
        </g>
        <g opacity={lit(onQ)}>
          <rect x={750} y={pY - 110} width={190} height={220} rx={26} fill="#f4f6f8" stroke={INK} strokeWidth={4} />
          <Txt x={845} y={pY - 130} s="받는 쪽" size={30} anchor="middle" />
          <Txt x={845} y={pY + 90} s="마이크 입력" size={26} anchor="middle" fill={LBL} />
          <g transform={`translate(845 ${pY - 10}) rotate(${(10 * Math.sin((t - S11) * 2 * Math.PI)).toFixed(2)})`}>
            <circle r={44} fill={YEL} stroke={INK} strokeWidth={4} />
            <text y={21} fontSize={60} fontWeight={900} fill={INK} textAnchor="middle">
              ?
            </text>
          </g>
        </g>
        {[on55 * (1 - onDi), onDi * (1 - onX), onX * (1 - onQ), onQ].map((u, i) =>
          u > 0.01 ? <rect key={i} x={[90, 330, 470, 734][i]} y={pY - (i === 3 ? 182 : 150)} width={[260, 140, 270, 222][i]} height={i === 3 ? 340 : 300} rx={30} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={u} /> : null,
        )}
      </g>
    );
  const Qpic = (
    <g>
    {Qpath}
    <QuizBoard
      question={['기타의 긴 55라인에서 이미 끼어든 잡음,', '받는 쪽 마이크 입력을 지나면?']}
      opts={[
        {key: 'A', text: '지워진다', art: <WaveLine d={qWave(cA)} />},
        {
          key: 'B',
          text: '같이 남는다',
          art: (
            <g>
              <WaveLine d={qWave(cB)} />
              <SpikeMark x={cB + 35} y={QUIZ.artY - 40 * Math.sin((2 * Math.PI * 175) / 140)} d={1} h={46} />
            </g>
          ),
        },
      ]}
      read={[bump(t, S11 + 13.1, 0.8), bump(t, S11 + 15.0, 0.8)]}
      timer={timer}
      qOp={tween(t, S11 + 0.55, 0.4, 0, 1)}
      cardsIn={tween(t, S11 + 12.95, 0.45, 0, 1, 'power2.out')}
    />
    </g>
  );

  // ── 그림 사이 넘어가기: 앞 그림은 커지며 옅어지고 새 그림은 작은 데서 커지며 짙어진다(0.5초). 퀴즈로는 먹색 띠가 쓸고 간다 ──
  const figs: [number, React.ReactNode][] = [
    [S1, S1pic],
    [S1 + 3.1, Dpic],
    [S3, Cpic],
    [S4, Dpic],
    [S4 + 3.3, Bpic],
    [S5, Kpic],
    [S6, Gpic],
    [S6 + 9.0, G2pic],
    [S7, GLpic],
    [S8, Dpic],
    [S8 + 5.2, GLpic],
    [S9, RTpic],
    [S9 + 10.36, Dpic],
    [S10, Dpic],
    [S11 + 0.35, Qpic],
  ];
  const layers = figs.map(([a, node], i) => {
    const b = i + 1 < figs.length ? figs[i + 1][0] : Infinity;
    const isQ = i === figs.length - 1;
    const cut = i === figs.length - 2; // 퀴즈 앞은 띠가 덮는 동안 바로 바꾼다
    const same = i + 1 < figs.length && figs[i + 1][1] === node; // 같은 그림이 이어지면 넘김 없이
    if (t < a || t >= b + (cut || same ? 0 : 0.5)) return null;
    const prevSame = i > 0 && figs[i - 1][1] === node;
    const uin = i === 0 || isQ || prevSame ? 1 : tween(t, a, 0.5, 0, 1, 'power2.out');
    const uout = cut || same ? 0 : tween(t, b, 0.5, 0, 1, 'power2.in');
    const k = (0.94 + 0.06 * uin) * (1 + 0.06 * uout);
    return (
      <g key={i} opacity={uin * (1 - uout)} transform={`translate(${540 * (1 - k)} ${840 * (1 - k)}) scale(${k})`}>
        {node}
      </g>
    );
  });
  const band = tween(t, S11 - 0.05, 0.8, -1500, 1600, 'power1.inOut');

  // ── 제목 ──
  const lab: [number, string][] = [
    [S1, 'DI 박스 · 하는 일 셋'],
    [S3, '되짚기 · 캐논라인'],
    [S4, '하는 일 ① 밸런스로'],
    [S5, '하는 일 ② 마이크 입력에 맞게'],
    [S7, '하는 일 ③ 그라운드 리프트'],
    [S9, '주일 아침 할 일'],
    [S10, '정리'],
    [S11 + 0.35, '퀴즈'],
  ];
  const [, labNow] = pick(t, lab);
  const red = inW(S5 + 7.5, S5 + 10.3) || inW(S6 + 7.0, S6 + 8.6) || inW(S7 + 16.34, S8 + 5.4);
  const done = t >= S10 + 9.38 && t < S11 + 0.35 ? pop(t, S10 + 9.38) : 0;
  const panelOut = tween(t, S12, 0.4, 0, 1, 'power2.in');
  const titleOp = 1 - tween(t, S12 + 0.3, 0.4, 0, 1);
  const endIn = tween(t, S12 + 0.4, 0.5, 0, 1, 'power2.out');

  // ── 자막: 나레이션 요지 그대로(나레이션의 「오오 라인」은 글자로 「55라인」) ──
  const caps: [number, React.ReactNode][] = [
    [S1, cap('기타를 믹서에', <>바로 꽂으면 <M>안 될까요?</M></>)],
    [S1 + 3.1, cap('DI 박스가 하는 일', <><M>세 가지</M>로 답해 볼게요</>)],
    [S2, cap('DI 박스는', <><M>다이렉트 박스</M>라고도 불러요</>)],
    [S2 + 3.6, cap('한쪽 끝에', <><M>55라인</M>을 꽂으면</>)],
    [S2 + 6.0, cap('반대쪽 끝의', <><M>캐논라인</M>으로 소리가 나가요</>)],
    [S3, cap('먼저', <><M>되짚어</M> 볼게요</>)],
    [S3 + 2.1, cap(<>캐논라인으로 <M>오는 길에</M></>, '두 줄에 똑같이 묻은 잡음은,')],
    [S3 + 5.8, cap('받는 쪽 마이크 입력이', <>두 줄의 <M>차이</M>를 들어서 <M>거의</M> 지워요</>)],
    [S4, cap('첫째, DI 박스는', <>55라인 <M>한 줄</M>로 들어온 것을</>)],
    [S4 + 3.9, cap(<><M>밸런스</M> 신호로 바꿔</>, '캐논라인의 두 줄에 실어요')],
    [S4 + 7.5, cap(<>두 줄에는 <M>같은 것</M>이 실리고,</>, <>보통 한 줄은 <M>위아래</M>가 뒤집혀요</>)],
    [S5, cap('둘째, 악기 신호를', <><M>마이크 크기</M>로 바꿔요</>)],
    [S5 + 4.6, cap('건반 소리는 마이크 입력에', <>그대로 넣기에는 <M>너무 커서</M></>)],
    [S5 + 8.3, cap('소리가 찢어지듯', <><M>일그러지기</M> 쉬워요</>)],
    [S6, cap(<>기타나 베이스의 <M>픽업</M> 신호는</>, <><M>임피던스</M>, 곧 전기가 흐르기 어려운 정도가</>)],
    [S6 + 5.5, cap('높아서 긴 선에서', <><M>잡음</M>이 잘 끼어들어요</>)],
    [S6 + 9.0, cap('DI 박스는 이 신호를', <>임피던스가 <M>낮은</M> 신호로 바꿔요</>)],
    [S7, cap(<>셋째는 <M>그라운드 리프트</M></>, '(Ground Lift)')],
    [S7 + 2.3, cap('그라운드 연결을', <><M>떼는</M> 기능이에요</>)],
    [S7 + 4.52, cap(<><M>그라운드</M>(Ground)는</>, '전기의 기준이 되는 줄이에요')],
    [S7 + 7.74, cap('악기 쪽과 믹서 쪽 기기의 그라운드가', <>캐논라인 <M>겉줄</M>로 한 번,</>)],
    [S7 + 12.72, cap(<><M>전원 콘센트</M>로</>, '또 한 번 이어질 때가 있어요')],
    [S7 + 15.95, cap(<><M>그라운드 루프</M>(Ground Loop)라는</>, '고리가 생겨')],
    [S7 + 18.29, cap('스피커에서', <><M>웅</M> 소리가 날 수 있어요</>)],
    [S8, cap('그라운드 리프트 단추는', 'DI 박스의 캐논라인 출력에서')],
    [S8 + 4.01, cap(<><M>겉줄 연결</M>을 떼어</>, '이 고리를 끊어요')],
    [S8 + 6.9, cap(<>전원 플러그의 <M>접지</M>는</>, '감전을 막으므로 떼지 않아요')],
    [S9, cap('그래서 주일에는', '기타·건반의 55라인을')],
    [S9 + 3.78, cap(<>무대 위 DI 박스에 <M>짧게</M> 꽂고,</>)],
    [S9 + 6.38, cap('DI 박스에서 무대 박스까지는', <><M>캐논라인</M>으로 보내세요</>)],
    [S9 + 10.36, cap('웅 소리가 나면', <><M>그라운드 리프트</M> 단추를 눌러 보세요</>)],
    [S10, cap('정리하면, DI 박스는', <>악기 신호를 <M>밸런스</M> 신호로 바꾸고</>)],
    [S10 + 4.58, cap(<><M>마이크 입력</M>에 맞춰요</>)],
    [S10 + 6.43, cap(<><M>그라운드 리프트</M> 단추를 누르면</>, <><M>그라운드 루프</M>도 끊어요</>)],
    [S11, cap(<>이제 <M>퀴즈</M>예요</>)],
    [S11 + 1.8, cap('기타의 긴 55라인에서', <>이미 <M>잡음</M>이 끼어들었어요</>)],
    [S11 + 5.6, cap('이 소리가 DI 박스를 지나', '캐논라인으로 가면,')],
    [S11 + 9.1, cap('그 잡음은 받는 쪽 마이크 입력에서', <><M>어떻게</M> 될까요?</>)],
    [S11 + 13.0, cap('A 지워진다', 'B 소리와 같이 남는다')],
    [S11 + 17.4, cap('A일까요, B일까요?', <><M>3초</M> 동안 골라 보세요</>)],
    [S12, cap('퀴즈의 답을', <><M>댓글</M>로 남겨 주세요</>)],
  ];
  const [capAt, capNode] = pick(t, caps);

  return (
    <div className="ep aa e19" ref={scope}>
      <Defs icons={ICONS} />

      <div id="title" style={{opacity: titleOp}}>
        <div className="lab">
          <span id="tdot" style={{background: red ? RED : YEL}} />
          {labNow ?? ''}
        </div>
        <div className="q">
          <span className="u">DI 박스</span>가 뭔가요?
          {done > 0 ? (
            <svg className="done" viewBox="-30 -30 60 60" style={{transform: `scale(${done})`}}>
              <circle r={26} fill={YEL} />
              <path d="M-12 0 L-3 9 L13 -9" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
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
            </div>
            {band > -1500 && band < 1600 ? <div className="band" style={{transform: `translateX(${band}px) skewX(-12deg)`}} /> : null}
          </div>
        </div>
      ) : null}

      {/* 끝 화면: 답 칸 하나(어느 글자도 켜지지 않는다) + 노란 줄 + 계정 이름(뮤 없음, 사이트 주소 없음) */}
      {endIn > 0 ? (
        <div className="end" style={{opacity: endIn, transform: `translateY(${(1 - endIn) * 30}px)`}}>
          <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
            <AnswerSlots n={1} y={720} ins={[t >= S12 + 1.3 ? pop(t, S12 + 1.3) : 0]} noteOp={tween(t, S12 + 3.8, 0.3, 0, 1)} />
          </svg>
          <div className="acct2">뮤트 좀 풀어주세요</div>
          <div className="acct">unmute_please_</div>
        </div>
      ) : null}

      {capNode ? (
        <div className="caption" style={capAt > 0 ? {transform: `translateY(${tween(t, capAt, 0.3, 24, 0, 'power2.out')}px)`, opacity: tween(t, capAt, 0.3, 0, 1)} : undefined}>
          {capNode}
        </div>
      ) : null}

      <Audio src={staticFile(AS + 'voice/s1.mp3')} from={scenes[0].from + S1_VOICE_AT} />
      <Voices scenes={scenes} />
      {SFX.map(([nm, sc0, at, vol], i) => (
        <Audio key={i} src={staticFile(nm.includes('/') ? nm : `shared/audio/sfx/${nm}.mp3`)} from={scenes[sc0].from + Math.round(at * fps)} volume={vol} />
      ))}
    </div>
  );
};
