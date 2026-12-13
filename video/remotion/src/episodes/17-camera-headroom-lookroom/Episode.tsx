import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {
  type AState,
  Arrow,
  Badge,
  CAM_B,
  CY,
  Camera,
  Check,
  Cross,
  EyeRing,
  FRAMES,
  Grid,
  Person,
  PicA,
  type Rect,
  Ruler,
  Shade,
  Tag,
  VH,
  VW,
  VX,
  VY,
  Y1,
  placePerson,
} from './Pics';
import './episode.css';

// 17 특별 편 · 미디어팀을 위한 카메라 구도 가이드. 기획서·스토리보드: video/episodes/17-camera-headroom-lookroom/
// 그림 넷: A 무대 전체 → 노란 틀이 커져 뷰파인더 B(목사님) → A로 줄어 C(싱어) → A로 줄어 D(인도자).
// 사람은 Blender EEVEE 툰 그림(tools/people.py)을 벌마다 프레임으로 바꿔 끼운다(입·눈 깜빡임·고개 돌림·걸음).
// 카메라 조작(팬 바·T/W 단추)과 뷰파인더 속 사람의 자리·크기가 같은 시각 값에 묶여 같이 움직인다.
// 장면 안 시각은 나레이션 낱말 시각(creative_get_flow_run_status) + 0.25초에 맞췄다.

const A = 'episodes/17-camera-headroom-lookroom/assets/';
export const SCRIPT: SceneSpec[] = [
  {id: 's1', voice: A + 'voice/s1.mp3'},
  {id: 's2', voice: A + 'voice/s2.mp3'},
  {id: 's3', voice: A + 'voice/s3.mp3'},
  {id: 's4', voice: A + 'voice/s4.mp3'},
  {id: 's5', voice: A + 'voice/s5.mp3'},
  {id: 's6', voice: A + 'voice/s6.mp3'},
  {id: 's7', voice: A + 'voice/s7.mp3'},
  {id: 's8', voice: A + 'voice/s8.mp3', length: 3.8},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]. 기획서 「소리」의 9개를 말에 맞춰 옮겼다
const SFX: [string, number, number][] = [
  ['pop', 0, 0.05],
  ['whoosh', 1, 0.1],
  ['click', 1, 7.6],
  ['click', 3, 4.5],
  ['whoosh', 4, 2.3],
  ['click', 4, 4.6],
  ['whoosh', 5, 2.1],
  ['click', 5, 3.8],
  ['ding', 6, 7.8],
];

type Step = [at: number, dur: number, to: number, ease?: string];
const kf = (t: number, v0: number, steps: Step[]) => steps.reduce((v, [at, dur, to, ease = 'power2.inOut']) => (t < at ? v : tween(t, at, dur, v, to, ease)), v0);
const pop = (t: number, at: number) => (t < at ? 0 : tween(t, at, 0.4, 0.5, 1, 'back.out(2.5)'));
const popWin = (t: number, a: number, b: number) => (t < a || t >= b + 0.2 ? 0 : Math.min(pop(t, a), tween(t, b, 0.2, 1, 0)));
const fade = (t: number, a: number, b: number, up = 0.3) => (t < a || t >= b + 0.25 ? 0 : Math.min(tween(t, a, up, 0, 1), tween(t, b, 0.25, 1, 0)));
const inW = (t: number, a: number, b: number) => t >= a && t < b;
const bump = (t: number, at: number, dur: number) => (t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerpR = (a: Rect, b: Rect, u: number): Rect => [0, 1, 2, 3].map((i) => lerp(a[i], b[i], u)) as Rect;
function pick<T>(t: number, list: [number, T][]): [number, T | null] {
  let cur: [number, T | null] = [0, null];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}
const END = 1e9;
const VFR: Rect = [VX, VY, VW, VH];

const cap = (a: React.ReactNode, b: React.ReactNode) => (
  <>
    <span>{a}</span>
    {b ? <span>{b}</span> : null}
  </>
);
const Y: React.FC<{children: React.ReactNode}> = ({children}) => <mark>{children}</mark>;

// 말하는 입: 시각으로 정해지는 입 모양 줄(같은 t면 늘 같은 그림)
const MOUTH = ['m1', 'm2', 'm1', 'm0', 'm2', 'm1', 'm2', 'm0', 'm1', 'm2', 'm0', 'm1'];
const talk = (t: number, on: boolean) => {
  if (Math.abs((t % 3.3) - 1.6) < 0.06) return 'bl';
  if (!on) return 'm0';
  return MOUTH[Math.floor(t * 9) % MOUTH.length];
};

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ready = scenes.length === SCRIPT.length;
  // 타임라인은 비워 둔다: 모든 움직임을 t의 식으로 계산한다(12·16편과 같다)
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e17" ref={scope} />;
  const [S1, S2, S3, S4, S5, S6, S7, S8] = scenes.map((s) => s.from / fps);
  const voiceOn = (s: number, a: number, b: number) => t >= s + a && t < s + b;

  // ── A ↔ 뷰파인더 창 ──
  // u: 0 = A(노란 틀), 1 = 뷰파인더. from: 창이 커져 나오는 틀
  const uB = kf(t, 0, [[S2, 0.6, 1], [S5, 0.6, 0]]);
  const uC = kf(t, 0, [[S5 + 2.2, 0.6, 1], [S6, 0.6, 0]]);
  const uD = kf(t, 0, [[S6 + 2.0, 0.6, 1]]);
  const mode: 'A' | 'B' | 'C' | 'D' = t < S2 ? 'A' : t < S5 + 0.6 ? 'B' : t < S5 + 2.2 ? 'A' : t < S6 + 0.6 ? 'C' : t < S6 + 2.0 ? 'A' : 'D';
  const u = mode === 'B' ? uB : mode === 'C' ? uC : mode === 'D' ? uD : 0;
  const from = mode === 'B' ? FRAMES.pastor : mode === 'C' ? FRAMES.singer : FRAMES.leader;
  const W = lerpR(from, VFR, u);
  const k = W[2] / VW;
  const aOp = 1 - tween(u, 0.25, 0.6, 0, 1);
  const bOrn = tween(u, 0.55, 0.45, 0, 1);

  // A의 노란 틀: 목사님 → (s5) 싱어 → (s6) 인도자
  const aimU1 = kf(t, 0, [[S5 + 0.7, 0.5, 1]]);
  const aimU2 = kf(t, 0, [[S6 + 0.7, 0.5, 1]]);
  const aim = t < S6 ? lerpR(FRAMES.pastor, FRAMES.singer, aimU1) : lerpR(FRAMES.singer, FRAMES.leader, aimU2);
  const aS: AState = {
    aim,
    aimDash: inW(t, S1 + 5.8, S2) || inW(t, S5 + 1.4, S5 + 2.2) || inW(t, S6 + 1.4, S6 + 2.0),
    aimOp: u > 0.02 ? 0 : 1,
    hop: t < S6 ? FRAMES.pastor : FRAMES.singer,
    hopOp: inW(t, S5 + 0.6, S5 + 2.2) || inW(t, S6 + 0.6, S6 + 2.0) ? Math.min(tween(t, t < S6 ? S5 + 0.7 : S6 + 0.7, 0.3, 0, 1), 1) : 0,
    leaderFrame: inW(t, S6, S6 + 2.0) ? `w${String(Math.floor((t - S6) * 15) % 16).padStart(2, '0')}` : 'w04',
    names: [pop(t, S1 + 2.73), pop(t, S1 + 3.57), pop(t, S1 + 4.41)].map((v) => (t < S2 ? v : 0)),
    namesPulse: bump(t, S1 + 5.2, 0.4),
  };

  // ── B: 목사님 ──
  const H1 = kf(t, 120, [[S4 + 1.85, 1.0, 230], [S4 + 7.4, 0.8, 330]]);
  const eye0 = kf(t, CY, [[S2 + 7.6, 0.9, Y1]]);
  const tiltUp = kf(t, 0, [[S4 + 4.5, 0.8, 1]]);
  const eyeB = t < S4 + 4.5 ? CY + (eye0 - CY) * (H1 / 120) : lerp(CY + (Y1 - CY) * (230 / 120), Y1, tiltUp);
  const setB = H1 < 175 ? 'pA' : H1 < 280 ? 'pB' : 'pC';
  const pB = placePerson(setB, H1, 540, eyeB);
  const talking = voiceOn(S2, 0.25, 12.6) || voiceOn(S3, 0.25, 9.4) || voiceOn(S4, 0.25, 11.3);
  const barDyB = kf(t, 0, [[S2 + 7.6, 0.9, -34], [S4 + 4.5, 0.8, -4], [S4 + 7.4, 0.8, 10]]);
  const camB = {
    ...CAM_B,
    barDy: barDyB,
    zoom: inW(t, S4 + 0.25, S4 + 3.0) || inW(t, S4 + 7.4, S4 + 8.4) ? ('T' as const) : null,
    move: t < S4 ? ('down' as const) : ('up' as const),
    moveOp: fade(t, S2 + 7.6, S2 + 8.9, 0.15) + fade(t, S4 + 4.5, S4 + 5.6, 0.15),
  };
  const bProblem = inW(t, S2, S2 + 6.6) || inW(t, S4 + 2.85, S4 + 4.5);

  // ── C: 싱어 ──
  const exC = kf(t, 227, [[S5 + 4.6, 0.8, 697], [S5 + 9.4, 0.5, 740]]);
  const turnI = t < S5 + 8.6 ? 0 : Math.min(5, Math.floor(((t - (S5 + 8.6)) / 0.5) * 5) + 1);
  const singOpen = Math.floor(t / 0.3) % 2 === 0;
  const frameC = turnI === 0 ? (singOpen ? 't0' : 't0b') : turnI < 5 ? `t${turnI}` : singOpen ? 't5' : 't5b';
  const camC = {
    ...CAM_B,
    pan: kf(t, 0, [[S5 + 4.6, 0.8, -0.6], [S5 + 9.4, 0.5, -0.8]]),
    barDx: kf(t, 0, [[S5 + 4.6, 0.8, 40], [S5 + 9.4, 0.5, 56]]),
    move: 'left' as const,
    moveOp: fade(t, S5 + 4.6, S5 + 5.6, 0.15),
  };
  const cProblem = inW(t, S5 + 2.2, S5 + 4.6);

  // ── D: 인도자 ──
  const exD = kf(t, 900, [[S6 + 3.8, 0.8, 400], [S6 + 9.4, 0.8, 377]]);
  const HD = kf(t, 110, [[S6 + 9.4, 0.8, 42]]);
  const walking = t < S7;
  const frameD = walking ? `w${String(Math.floor((t - S6) * 15) % 16).padStart(2, '0')}` : 'st';
  const setD = HD > 75 ? 'lD' : 'lW';
  const pD = placePerson(setD, HD, exD, Y1);
  const camD = {
    ...CAM_B,
    pan: kf(t, 0, [[S6 + 3.8, 0.8, 0.6]]),
    barDx: kf(t, 0, [[S6 + 3.8, 0.8, -40]]),
    zoom: inW(t, S6 + 9.4, S6 + 10.4) ? ('W' as const) : null,
    move: 'right' as const,
    moveOp: fade(t, S6 + 3.8, S6 + 4.8, 0.15),
  };
  const dProblem = inW(t, S6 + 2.0, S6 + 3.8);
  const problem = (mode === 'B' && bProblem) || (mode === 'C' && cProblem) || (mode === 'D' && dProblem);

  // ── 뷰파인더 안 ──
  let vfPerson: React.ReactNode = null;
  let vfOver: React.ReactNode = null;
  let floorY: number | null = null;
  if (mode === 'B') {
    vfPerson = <Person set={setB} frame={talk(t, talking)} H={H1} ex={540} ey={eyeB} />;
    const crown = pB.crownY;
    const hrOp = t < S4 ? fade(t, S3 + 0.1, END) : fade(t, S4 + 5.3, S4 + 7.4);
    const ringRed = inW(t, S4 + 2.85, S4 + 4.5);
    vfOver = (
      <>
        <Shade x={VX} y={VY} w={VW} h={crown - VY} red op={fade(t, S2 + 1.2, S2 + 6.6, 0.4)} />
        <Shade x={VX} y={VY} w={VW} h={crown - VY} op={hrOp} />
        <Grid h={tween(t, S2 + 6.7, 0.3, 0, 1)} v={0} line1={tween(t, S2 + 6.7, 0.3, 0, 1)} />
        <EyeRing x={540} y={eyeB} red={ringRed} op={t < S4 ? tween(t, S2 + 9.4, 0.3, 0, 1) : Math.max(fade(t, S4 + 2.85, END), t < S4 + 1.85 ? 1 : 0)} s={1 + 0.5 * bump(t, S3 + 6.2, 0.4)} />
        <Arrow x1={470} y1={640 + 30 * tween(t, S2 + 5.4, 0.4, 0, 1, 'power2.out')} x2={470} y2={700 + 30 * tween(t, S2 + 5.4, 0.4, 0, 1, 'power2.out')} col="#f0443c" w={8} op={fade(t, S2 + 5.4, S2 + 6.6, 0.15)} />
        <Ruler top={crown} op={fade(t, S3 + 3.45, S3 + 6.1)} />
      </>
    );
  } else if (mode === 'C') {
    vfPerson = <Person set="sC" frame={frameC} H={120} ex={exC} ey={Y1} />;
    vfOver = (
      <>
        <Shade x={VX} y={VY + 60} w={60} h={360} red op={fade(t, S5 + 2.9, S5 + 4.6)} />
        <Shade x={VX} y={VY} w={kf(t, 500, [[S5 + 9.4, 0.5, 560]])} h={VH} op={fade(t, S5 + 5.2, END)} />
        <Grid h={1} v={1} line1={0} />
        <EyeRing x={exC} y={Y1} op={fade(t, S5 + 5.4, END)} />
      </>
    );
  } else if (mode === 'D') {
    vfPerson = <Person set={setD} frame={frameD} H={HD} ex={exD} ey={Y1} />;
    floorY = HD < 100 ? pD.groundY - 22 * (HD / 42) : null;
    vfOver = (
      <>
        <Shade x={930} y={VY + 40} w={60} h={420} red op={fade(t, S6 + 2.5, S6 + 3.8)} />
        <Shade x={470} y={VY} w={520} h={VH} op={fade(t, S6 + 4.2, END)} />
        <Arrow x1={520} y1={830} x2={760} y2={830} op={fade(t, S6 + 4.2, S6 + 9.4)} />
        <Grid h={1} v={1} line1={tween(t, S7 + 1.3, 0.3, 0, 1)} bold={tween(t, S7 + 1.3, 0.3, 0, 1)} flash={bump(t, S7 + 6.0, 0.5)} />
        <EyeRing x={exD} y={Y1} op={fade(t, S6 + 4.6, END)} s={HD < 75 ? 0.55 : 1} />
        <Badge x={150} y={Y1} n={1} s={pop(t, S7 + 1.3)} />
        <Badge x={800} y={820} n={2} s={pop(t, S7 + 2.9)} />
      </>
    );
  }

  // 뷰파인더 밖(판 위): 그림 이름 알약·딱지·카메라
  let orn: React.ReactNode = null;
  let ornSvg: React.ReactNode = null;
  if (mode === 'B') {
    ornSvg = (
      <>
        <Camera c={camB} />
        <Check x={900} y={550} s={t < S3 ? pop(t, S2 + 11.8) : 0} />
        <Cross x={905} y={610} r={26} s={popWin(t, S3 + 5.3, S3 + 6.1)} />
        <Check x={880} y={625} r={30} s={t < S4 ? pop(t, S3 + 7.5) : 0} />
        <Check x={900} y={640} r={30} s={pop(t, S4 + 9.5)} />
      </>
    );
    orn = (
      <>
        <Tag x={560} y={470} text="위가 너무 비어요" kind="red" size={32} s={popWin(t, S2 + 5.0, S2 + 6.6)} />
        <Tag x={110} y={520} text="위에서 1/3" kind="yellow" size={30} s={popWin(t, S2 + 10.6, S3)} />
        <Tag x={600} y={1186} text="카메라를 숙인다" kind="yellow" size={32} s={popWin(t, S2 + 7.6, S3)} />
        <Tag x={600} y={446} text="헤드룸" kind="yellow" size={34} s={popWin(t, S3 + 1.85, S3 + 3.45) + popWin(t, S3 + 6.1, S4)} />
        <Tag x={640} y={540} text="몇 분의 몇?" kind="white" size={30} s={popWin(t, S3 + 3.45, S3 + 6.1)} />
        <Tag x={600} y={1186} text="줌 T: 당긴다" kind="yellow" size={32} s={popWin(t, S4 + 0.25, S4 + 4.5)} />
        <Tag x={600} y={1186} text="카메라를 든다" kind="yellow" size={32} s={popWin(t, S4 + 4.5, S4 + 7.4)} />
        <Tag x={560} y={446} text="정수리 조금 잘림" kind="white" size={28} s={popWin(t, S4 + 9.0, S5)} />
      </>
    );
  } else if (mode === 'C') {
    ornSvg = <Camera c={camC} />;
    orn = (
      <>
        <Tag x={470} y={470} text="앞이 막혀요" kind="red" size={30} s={popWin(t, S5 + 3.0, S5 + 4.6)} />
        <Tag x={120} y={860} text="루킹룸" kind="yellow" size={34} s={popWin(t, S5 + 6.8, S5 + 8.6)} />
        <Tag x={120} y={860} text="옆으로 돌수록 더 넓게" kind="yellow" size={30} s={popWin(t, S5 + 8.6, S6)} />
        <Tag x={600} y={1186} text="왼쪽으로 돌린다" kind="yellow" size={32} s={popWin(t, S5 + 4.6, S5 + 8.6)} />
      </>
    );
  } else if (mode === 'D') {
    ornSvg = <Camera c={camD} />;
    orn = (
      <>
        <Tag x={420} y={470} text="가는 쪽이 막혀요" kind="red" size={30} s={popWin(t, S6 + 2.5, S6 + 3.8)} />
        <Tag x={560} y={446} text="리드룸" kind="yellow" size={34} s={popWin(t, S6 + 6.4, S6 + 9.4)} />
        <Tag x={560} y={446} text="한 단계 넓게" kind="yellow" size={32} s={popWin(t, S6 + 9.4, S7)} />
        <Tag x={600} y={1186} text="앞질러 따라간다" kind="yellow" size={32} s={popWin(t, S6 + 3.8, S6 + 9.4)} />
        <Tag x={600} y={1186} text="줌 W: 넓게" kind="yellow" size={32} s={popWin(t, S6 + 9.4, S7)} />
        <Tag x={600} y={1186} text="격자 표시 켜기" kind="yellow" size={32} s={pop(t, S7 + 6.0)} />
      </>
    );
  }

  const [capAt, capNode] = pick<React.ReactNode>(t, [
    [0, cap('미디어팀에서', <><Y>카메라</Y>를 맡았다면</>)],
    [S1 + 2.6, cap(<><Y>헤드룸 · 루킹룸 · 리드룸</Y></>, null)],
    [S1 + 5.1, cap(<>이 <Y>세 가지</Y>만</>, '기억하세요')],
    [S2, cap(<>목사님 머리가 <Y>가운데</Y> 있으면</>, '머리 위가 너무 비어 보여요')],
    [S2 + 6.6, cap(<>카메라를 조금 <Y>숙여서</Y></>, '눈을 선에 맞춰요')],
    [S2 + 9.4, cap('눈을 화면 위에서', <><Y>1/3</Y> 되는 선에</>)],
    [S3, cap('머리 위 빈 곳 =', <Y>헤드룸</Y>)],
    [S3 + 3.4, cap(<>헤드룸을 <Y>몇 분의 몇</Y>으로</>, '재지 않아도')],
    [S3 + 6.05, cap('눈을 이 선에 두면', <>헤드룸은 <Y>저절로</Y> 맞아요</>)],
    [S4, cap(<>얼굴을 <Y>가깝게</Y> 당기면</>, '헤드룸은 더 좁아져요')],
    [S4 + 4.45, cap('당기는 만큼', <>카메라를 살짝 <Y>들어요</Y></>)],
    [S4 + 7.3, cap('아주 가깝게 잡으면', <>정수리가 <Y>조금 잘려도</Y> OK</>)],
    [S5, cap('옆을 보며', <>노래하는 <Y>싱어</Y></>)],
    [S5 + 2.2, cap('싱어가 바라보는 쪽이', <><Y>막혀</Y> 있으면 답답해요</>)],
    [S5 + 4.6, cap('바라보는 쪽 빈 곳 =', <Y>루킹룸</Y>)],
    [S5 + 8.5, cap('얼굴이 옆으로 돌수록', <Y>더 넓게</Y>)],
    [S6, cap('걸어 다니는', <><Y>인도자</Y>를 잡을 때는</>)],
    [S6 + 2.0, cap('인도자가 가는 쪽이', <><Y>막혀</Y> 있으면</>)],
    [S6 + 3.8, cap('가는 쪽 빈 곳 =', <Y>리드룸</Y>)],
    [S6 + 7.6, cap('인도자가 많이 움직이면', <>한 단계 <Y>넓게</Y></>)],
    [S7, cap('① 눈은', <><Y>위쪽 선</Y>에</>)],
    [S7 + 2.8, cap('② 빈 곳은 사람이', <><Y>보거나 가는 쪽</Y>에</>)],
    [S7 + 5.9, cap(<>카메라에 <Y>격자 표시</Y>가 있으면</>, '켜 두고 샷마다 확인')],
    [S8, cap('궁금한 주제가 있으면', <><Y>댓글</Y>로 남겨 주세요</>)],
  ]);

  const panelOut = tween(t, S8, 0.35, 0, 1, 'power2.in');
  const endIn = tween(t, S8 + 0.15, 0.35, 0, 1);
  const done = pop(t, S7 + 7.8);
  const winT = `translate(${W[0] - VX * k}px, ${W[1] - VY * k}px) scale(${k})`;

  return (
    <div className="ep aa e17" ref={scope}>
      <Defs />

      {/* 제목(A안): 불빛 점 + 연초록 라벨 + 흰 질문, 핵심 단어 노랑. 잘못 잡은 화면에서는 점이 빨갛다 */}
      <div id="title" style={{opacity: 1 - panelOut}}>
        <div className="lab">
          <span id="tdot" style={{background: problem ? '#f0443c' : '#ffbe1a'}} />
          미디어팀을 위한
        </div>
        <div className="q">
          카메라 <span className="u">구도</span> 가이드
          {done > 0 ? (
            <span className="done" style={{transform: `scale(${done})`}}>
              <svg viewBox="0 0 56 56" width="56" height="56">
                <circle cx="28" cy="28" r="28" fill="#fff" />
                <path d="M15 29 L24 38 L41 19" fill="none" stroke="#0a7548" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          ) : null}
        </div>
      </div>

      {panelOut < 1 ? (
        <div className="fold" style={{transform: `scaleY(${1 - panelOut})`, opacity: 1 - panelOut * 0.6}}>
          <div className="panel" />
          <div className="pclip">
            <div className="pin">
              {mode === 'A' || aOp > 0 ? (
                <div className="layer" style={{opacity: mode === 'A' ? 1 : aOp}}>
                  <PicA s={aS} />
                </div>
              ) : null}
              {mode !== 'A' ? (
                <>
                  {/* 뷰파인더 틀(부품 2단). 창이 커지는 동안 같이 커진다 */}
                  <div className="vframe" style={{left: W[0] - 14 * k, top: W[1] - 14 * k, width: W[2] + 28 * k, height: W[3] + 28 * k, borderRadius: 22 * k}} />
                  <div className="layer zl" style={{transform: winT}}>
                    <div className="vf">
                      {floorY !== null ? <div className="floor" style={{top: floorY - VY}} /> : null}
                      <div className="vin">{vfPerson}</div>
                      <svg className="vsvg" viewBox="0 0 1080 1920">
                        {vfOver}
                      </svg>
                    </div>
                  </div>
                  {bOrn > 0 ? (
                    <div className="layer" style={{opacity: bOrn}}>
                      <svg className="layer" viewBox="0 0 1080 1920" fontFamily="Pretendard Variable, sans-serif">
                        {ornSvg}
                      </svg>
                      <Tag x={110} y={446} text="카메라 화면" kind={problem ? 'red' : 'ink'} size={26} />
                      {orn}
                    </div>
                  ) : null}
                </>
              ) : null}
            </div>
          </div>
        </div>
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
      {SFX.map(([nm, sc0, at], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${nm}.mp3`)} from={scenes[sc0].from + Math.round(at * fps)} />
      ))}
    </div>
  );
};
