import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {camAt, camXf, tween, type CamStep} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {Check, LBL, lerp, lerpRect, life, pop, RED, smooth, Speaker, Tag, Txt, type Rect} from '../18-noise-gate/Draw';
import {Church3D, FTOM_TOP, project, SNARE_TOP, TOM_MIC, type Cam, type V3} from './Church3Dnc'; // 10편 Church3D 사본: 회중을 끌 수 있고, 플로어 탐 가죽·탐 마이크를 더했다
import {ATT, attLit, DEF, DIAG, HOLD, holdLit, REL, relLit, U_SNARE, type GP} from './Gate';
import {
  Arc, B_ROW, B_WAVE, Band, BandBg, BIG_BAND, BIG_WAVE, Door, DOOR_B, DOOR_D, HI_BAND, HI_WAVE, Hit, K_BAND, K_BOX_X, K_PANEL, K_WAVE, KnobRow, Lead, LO_BAND, LO_WAVE,
  ONE_BOX, openAt, outAt, PicKPanel, SnareMark, SrcTom, thrY, Wave, waveAt, type Win,
} from './Pics';
import './episode.css';

// 25 어택·홀드·릴리즈는 열고 닫는 시간. 기획서·스토리보드: video/episodes/25-gate-expander-word-ends/ (게이트 시간 설정 편, 2026-12-17 기획 승인)
// 그림 11개(같은 그림 4~10초): K 게이트 칸 → D 문 시간표 → B 문과 문턱 → 3D 드럼 가까이 → A 첫머리 → H 울림 끝 → R 전체 →
// 3D 드럼 가까이 → K → 3D 방송실 → D → 끝 화면. 모든 파형과 「문 열림」 띠는 Gate.ts의 한 소리·한 계산에서 나온다.
// 넘어갈 때는 앞 그림의 띠·파형이 다음 그림의 띠·파형 자리로 옮겨 가고(보는 창도 같이 바뀐다), s8·s9 앞만 먹색 띠로 쓴다.
// 모든 값은 시각 t의 식이다. 장면 안 시각은 나레이션 낱말 시각(일레븐랩스 words + 앞 여백 0.25초)에 맞췄다.

const AS = 'episodes/25-gate-expander-word-ends/assets/';
export const SCRIPT: SceneSpec[] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({id: `s${n}`, voice: `${AS}voice/s${n}.mp3`})),
  {id: 's10', voice: `${AS}voice/s10.mp3`, length: 5.6},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초, 음량]. 툭은 편 폴더의 tuk.mp3
const SFX: [string, number, number, number?][] = [
  ['pop', 0, 0.0],
  ['click', 0, 1.13, 0.45],
  ['click', 0, 2.09, 0.45],
  ['click', 0, 2.81, 0.45],
  ['whoosh', 1, 3.4, 0.45],
  ['whoosh', 2, -0.1],
  ['whoosh', 3, -0.1, 0.45],
  ['whoosh', 4, -0.1, 0.45],
  ['click', 4, 1.0],
  ['click', 4, 6.6],
  ['whoosh', 5, -0.1, 0.45],
  ['click', 5, 1.3],
  ['whoosh', 6, -0.1, 0.45],
  ['click', 6, 1.4],
  ['tuk', 6, 2.73, 0.6],
  ['whoosh', 7, -0.3],
  ['click', 7, 2.5],
  ['click', 7, 4.3, 0.45],
  ['ding', 7, 11.6],
  ['whoosh', 8, -0.3],
  ['ding', 8, 4.65],
  ['pop', 9, 0.2],
];
const sfxSrc = (nm: string) => staticFile(nm === 'tuk' ? `${AS}sfx/tuk.mp3` : `shared/audio/sfx/${nm}.mp3`);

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
const Y: React.FC<{children: React.ReactNode}> = ({children}) => <mark>{children}</mark>;
/** 딱지 폭(Draw.Tag와 같은 식). 판 안 딱지의 오른쪽 끝을 x 880 안에 두려고 쓴다 */
const tagW = (s: string, size = 32) => [...s].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? size * 0.98 : size * 0.58), 0) + 44;
const tagX = (cx: number, s: string, size = 32) => Math.min(880 - tagW(s, size), Math.max(100, cx - tagW(s, size) / 2));

// ---- 3D 카메라(정지 화면으로 맞춘 값) ----
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
export const DRUM_CAM: Cam = {pos: [-2.3, 2.7, 6.6], at: [-3.2, 1.25, 2.0], fov: 31}; // 앞 바닥 모니터(검은 쐐기)가 아래 띠 뒤로 들어가게 올려 본다
export const BOOTH_STAGE: Cam = {pos: [-4.3, 1.7, 22.0], at: [1.0, 0.2, 3.4], fov: 40};

const PANEL: Rect = [60, 400, 960, 880];
const inset = (r: Rect, rr: number) => `inset(${r[1]}px ${1080 - r[0] - r[2]}px ${1920 - r[1] - r[3]}px ${r[0]}px round ${rr}px)`;
const lerpWin = (a: Win, b: Win, u: number): Win => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const lerpGP = (a: GP, b: GP, u: number): GP => ({att: lerp(a.att, b.att, u), hold: lerp(a.hold, b.hold, u), rel: lerp(a.rel, b.rel, u)});
const FULL: Win = [0, 1];
const A_WIN: Win = [0.02, 0.24];
const H_WIN: Win = [0.36, 0.6]; // 끝을 0.6에서 끊어 「보통」일 때 닫히는 벽(0.68)이 창에 들지 않게

/** 먹색 띠: T에 판을 다 덮고 오른쪽으로 빠진다(판 안에서만) */
const Wipe: React.FC<{t: number; T: number}> = ({t, T}) => {
  if (t < T - 0.35 || t > T + 0.42) return null;
  const x = t < T ? tween(t, T - 0.35, 0.35, -1700, -80, 'power2.in') : tween(t, T, 0.42, -80, 1700, 'power2.out');
  return <div className="wipe" style={{transform: `translateX(${x}px) skewX(-12deg)`}} />;
};
/** 손잡이를 살짝 돌렸다 돌아오는 양(at부터 0.6초) */
const nudge = (t: number, at: number) => (t < at || t > at + 0.6 ? 0 : Math.sin((Math.PI * (t - at)) / 0.6));

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ready = scenes.length === SCRIPT.length;
  // 타임라인은 비워 둔다: 모든 움직임을 t의 식으로 계산한다(18편과 같다)
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e25" ref={scope} />;
  const [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10] = scenes.map((s) => s.from / fps);

  // ---- 그림 경계(초) ----
  const D_AT = S2 + 3.5; // K → D(「정해요」)
  const R3_AT = S7 + 4.0; // R → 3D 드럼(「너무 길면」)
  const BT_AT = S8 + 8.4; // K → 3D 방송실(「울림이 자연스럽게」)
  const D = 0.6; // 띠 잇기 길이
  const uOf = (a: number, d = D) => tween(t, a, d, 0, 1, 'power2.inOut');
  const fadeOut = (a: number, d = 0.35) => 1 - tween(t, a, d, 0, 1);
  const fadeIn = (a: number, d = 0.35) => tween(t, a, d, 0, 1);

  // ---- 게이트 설정(손잡이 값). 그림마다 이 값으로 띠와 파형을 계산한다 ----
  const attA = t < S5 + 6.6 ? tween(t, S5 + 1.0, 0.8, ATT.short, ATT.long, 'power1.inOut') : tween(t, S5 + 6.6, 0.6, ATT.long, ATT.short, 'power1.inOut');
  const holdH = tween(t, S6 + 1.3, 0.6, HOLD.normal, HOLD.short, 'power1.inOut');
  const relR = t < R3_AT - 0.1 ? tween(t, S7 + 1.4, 0.4, REL.good, REL.short, 'power1.inOut') : tween(t, R3_AT - 0.1, 0.7, REL.short, REL.long, 'power1.inOut');
  const att8 = tween(t, S8 + 2.4, 0.4, ATT.short, ATT.min, 'power1.inOut');
  const rel8 = tween(t, S8 + 4.3, 3.7, REL.short, REL.good, 'power1.inOut');
  const H_GP: GP = {att: ATT.short, hold: holdH, rel: 0.012};
  const gA: GP = {...DEF, att: attA};
  const gR: GP = {...DEF, rel: relR};
  const g8: GP = {att: att8, hold: HOLD.normal, rel: rel8};

  // ---- 2D 카메라: 2~3초마다 말하는 곳으로 당겼다가 돌아온다. 넘어가기 전에는 늘 1배 ----
  // 축(x, y)은 늘이는 가운데다. 1.06배면 판 안 그림(x 100~960)이 어디를 축으로 해도 판 밖으로 나가지 않는다
  const steps: CamStep[] = [
    [0.9, 0.6, 1.05, 540, 600],
    [3.2, 0.5, 1, 540, 840],
    [S2 + 0.4, 2.4, 1.04, 540, 1000],
    [S2 + 2.9, 0.5, 1, 540, 840],
    [S2 + 4.4, 0.6, 1.07, 160, 760],
    [S2 + 6.6, 0.6, 1.07, 660, 760],
    [S2 + 8.6, 0.6, 1.07, 760, 760],
    [S2 + 10.4, 0.5, 1, 540, 840],
    [S3 + 1.4, 0.6, 1.06, 540, 1000],
    [S3 + 4.3, 0.6, 1.06, 820, 1100],
    [S3 + 6.3, 0.5, 1, 540, 840],
    [S5 + 3.0, 0.6, 1.07, 300, 900],
    [S5 + 6.0, 0.5, 1, 540, 840],
    [S6 + 2.6, 1.2, 1.06, 540, 960],
    [S6 + 7.6, 0.6, 1, 540, 840],
    [S7 + 2.0, 0.6, 1.06, 620, 900],
    [S7 + 3.4, 0.5, 1, 540, 840],
    [S8 + 1.4, 0.6, 1.05, 200, 700],
    [S8 + 3.6, 0.8, 1.05, 860, 700],
    [S8 + 7.4, 0.6, 1, 540, 840],
    [S9 + 1.9, 2.4, 1.05, 540, 800],
    [S9 + 4.6, 0.6, 1, 540, 840],
  ];
  const cam2 = camAt(t, steps);

  const g2: React.ReactNode[] = []; // 카메라 층(판 안 그림)
  const fix: React.ReactNode[] = []; // 고정 층(그림 이름·손잡이 상자: 당길 때 잘리지 않게)
  let three: {kind: 'drum' | 'booth'; op: number; k: number} | null = null;

  // ===== K 게이트 칸(s1~s2): 0초가 썸네일. 손잡이 셋이 차례로 살짝 돌고 미리 보기 재생 선이 지나간다 =====
  if (t < D_AT + D) {
    const u = uOf(D_AT);
    const play = t < 0.5 ? null : tween(t, 0.5, 4.2, 0, 0.82, 'power1.inOut');
    const ring = t >= 1.0 && t < 1.95 ? 0 : t >= 1.95 && t < 2.7 ? 1 : t >= 2.7 && t < 3.5 ? 2 : null;
    const ringOp = ring === null ? 0 : 1;
    const lits: [number, number, number] = [attLit(ATT.short) + Math.round(3 * nudge(t, 1.13)), holdLit(HOLD.normal) + Math.round(3 * nudge(t, 2.09)), relLit(REL.good) + Math.round(3 * nudge(t, 2.81))];
    const g = lerpGP(DEF, DIAG, u);
    g2.push(
      <g key="k1">
        <g transform={`translate(0 ${-60 * u})`} opacity={1 - smooth(0, 0.6, u)}>
          <PicKPanel lits={lits} vals={['짧게', '보통', '보통']} ring={ring} ringOp={ringOp} />
        </g>
        <Band r={lerpRect(K_BAND, BIG_BAND, u)} win={FULL} g={g} />
        <Wave r={lerpRect(K_WAVE, BIG_WAVE, u)} win={FULL} g={g} ghost={u} play={t < D_AT ? play : null} />
        <Tag x={tagX(620, '셋 다 = 문이 움직이는 시간', 34)} y={776} s="셋 다 = 문이 움직이는 시간" kind="yellow" size={34} sc={life(t, S2 + 2.3, D_AT + 0.1)} />
      </g>,
    );
  }

  // ===== D 문 시간표(s2 뒤, s9): 띠의 오르막·평지·내리막에 이름 =====
  const picD = (key: string, a: number, br: [number, number, number], play: number | null, extra?: React.ReactNode) => {
    const op = fadeIn(a, 0.3);
    const dOpen = play === null ? 1 : openAt(DIAG, play);
    g2.push(
      <g key={key}>
        <Band r={BIG_BAND} win={FULL} g={DIAG} br={br} />
        <Wave r={BIG_WAVE} win={FULL} g={DIAG} play={play} thr={0.35} />
        {extra}
      </g>,
    );
    fix.push(
      <g key={`${key}f`} opacity={op}>
        <Door r={DOOR_D} open={dOpen} />
        <Txt x={DOOR_D[0] + DOOR_D[2] + 22} y={DOOR_D[1] + 56} s="문(게이트)이 열린 정도 = 초록 띠" size={30} w={700} fill={LBL} />
      </g>,
    );
  };
  if (t >= D_AT && t < S3 + D) {
    // 재생 선이 띠를 따라간다: 「어택은」에 오르막, 「홀드는」에 평지, 「릴리즈는」에 내리막
    const play = t < S2 + 4.2 ? null : t < S2 + 5.2 ? tween(t, S2 + 4.2, 1.0, 0, 0.075) : t < S2 + 7.0 ? tween(t, S2 + 5.2, 1.8, 0.075, 0.62) : t < S2 + 8.9 ? tween(t, S2 + 7.0, 1.9, 0.62, 0.666) : tween(t, S2 + 8.9, 1.6, 0.666, 0.78);
    const br: [number, number, number] = [fadeIn(S2 + 4.6, 0.3), fadeIn(S2 + 6.8, 0.3), fadeIn(S2 + 8.8, 0.3)];
    if (t >= D_AT + D) picD('d1', D_AT + 0.2, br, t < S3 ? play : null);
    else {
      // 옮겨 오는 동안 이름만 먼저 나온다
      const op = smooth(0.3, 1, uOf(D_AT));
      fix.push(
        <g key="d1f0" opacity={op}>
          <Door r={DOOR_D} open={1} />
          <Txt x={DOOR_D[0] + DOOR_D[2] + 22} y={DOOR_D[1] + 56} s="문(게이트)이 열린 정도 = 초록 띠" size={30} w={700} fill={LBL} />
        </g>,
      );
    }
  }

  // ===== B 문과 문턱(s3): 탐 마이크 → 문 → 메인 스피커. 파형에 빨간 문턱 선, 닫혔을 때 줄이는 양 화살표 =====
  if (t >= S3 && t < S4 + D) {
    const uIn = uOf(S3);
    const uOut = uOf(S4);
    const play = t < S3 + 0.4 ? null : tween(t, S3 + 0.4, 5.0, 0.02, 0.88, 'power1.inOut');
    const dOpen = play === null ? 0 : openAt(DEF, play);
    const doorR = lerpRect(DOOR_D, DOOR_B, uIn);
    const rowOp = smooth(0.4, 1, uIn) * (1 - smooth(0, 0.3, uOut));
    const wr = t < S4 ? lerpRect(BIG_WAVE, B_WAVE, uIn) : lerpRect(B_WAVE, LO_WAVE, uOut);
    const [ax, ayTop] = waveAt(B_WAVE, FULL, 0.78);
    const [, ayBot] = outAt(B_WAVE, FULL, DEF, 0.78);
    g2.push(
      <g key="b">
        {t >= S4 ? <BandBg top={false} name="탐 채널 · 게이트" op={smooth(0.3, 1, uOut)} /> : null}
        {t >= S4 ? <Band r={LO_BAND} win={FULL} g={DEF} reveal={0} op={smooth(0.4, 1, uOut)} /> : null}
        <Band r={BIG_BAND} win={FULL} g={DIAG} op={1 - smooth(0, 0.5, uIn)} />
        <g opacity={rowOp}>
          <path d={`M300 ${B_ROW} H${DOOR_B[0]} M${DOOR_B[0] + DOOR_B[2]} ${B_ROW} H760`} stroke="#3a3f45" strokeWidth={10} strokeLinecap="round" />
          <SrcTom x={240} row={B_ROW} />
          <Speaker x={760} y={B_ROW - 110} w={140} h={220} />
          <Txt x={215} y={B_ROW + 148} s="탐 마이크" size={28} w={700} fill={LBL} anchor="middle" />
          <Txt x={830} y={B_ROW + 148} s="메인 스피커" size={28} w={700} fill={LBL} anchor="middle" />
        </g>
        <g opacity={1 - smooth(0, 0.5, uOut)}>
          <Door r={doorR} open={t < S3 + 0.3 ? lerp(1, 0, uIn) : dOpen} />
        </g>
        <Wave r={wr} win={FULL} g={DEF} ghost={t < S4 ? 1 : 1 - 0.4 * uOut} thr={t < S4 ? fadeIn(S3 + 1.6, 0.5) : 1 - uOut} play={t < S4 ? play : null} reveal={t < S4 ? 1 : 1 - uOut} bg={t < S4 || uOut > 0.5} />
        {t < S4 ? (
          <g opacity={fadeIn(S3 + 5.3, 0.3)}>
            <line x1={ax} y1={ayTop - 4} x2={ax} y2={ayBot - 26} stroke={RED} strokeWidth={10} strokeLinecap="round" />
            <path d={`M${ax - 22} ${ayBot - 40} L${ax} ${ayBot - 4} L${ax + 22} ${ayBot - 40} Z`} fill={RED} />
          </g>
        ) : null}
        <Tag x={120} y={782} s="스레시홀드(문턱) = 언제 열지" kind="red" size={32} sc={life(t, S3 + 1.7, S4)} />
        <Tag x={tagX(ax - 120, '레인지 = 얼마나 줄일지')} y={1160} s="레인지 = 얼마나 줄일지" kind="ink" size={32} sc={life(t, S3 + 5.5, S4)} />
      </g>,
    );
  }

  // ===== 3D 드럼 가까이(s4, s7 뒤) =====
  const drumPart = (key: string, a: number, end: number, g: GP, playAt: [number, number, number, number], full: boolean, name: string) => {
    three = {kind: 'drum', op: Math.min(fadeIn(a + 0.15, 0.45), fadeOut(end, 0.35)), k: tween(t, a + 0.5, end - a, 1, 1.04, 'power1.inOut')};
    const [p0, p1, u0, u1] = playAt;
    const play = t < p0 ? null : tween(t, p0, p1 - p0, u0, u1, 'none');
    if (t >= a + D)
      g2.push(
        <g key={key}>
          <BandBg top={false} name={name} op={1} />
          <Band r={LO_BAND} win={FULL} g={g} reveal={full ? 1 : (play ?? 0)} />
          <Wave r={LO_WAVE} win={FULL} g={g} ghost={0.6} play={t < end ? play : null} reveal={full ? 1 : (play ?? 0)} bg />
        </g>,
      );
  };
  if (t >= S4 && t < S5 + D) {
    drumPart('dr1', S4, S5, DEF, [S4 + 2.2, S4 + 6.4, 0.0, 0.82], false, '탐 채널 · 게이트');
  }
  if (t >= R3_AT && t < S8 + 0.05) {
    drumPart('dr2', R3_AT, S8, {...DEF, rel: REL.long}, [R3_AT + 0.5, S7 + 8.3, 0.5, 1.0], true, '탐 채널 · 게이트 · 릴리즈 아주 길게');
  }

  // ===== A·H·R: 같은 소리를 크게 보는 창 =====
  // 3D → A: 아래 띠가 크게 올라오며 창이 첫머리로 좁아진다
  const big = (key: string, win: Win, g: GP, opts: {thr?: number; play?: number | null; br?: [number, number, number]; ghost?: number}) =>
    g2.push(
      <g key={key}>
        <Band r={BIG_BAND} win={win} g={g} br={opts.br} />
        <Wave r={BIG_WAVE} win={win} g={g} thr={opts.thr ?? 0} play={opts.play ?? null} ghost={opts.ghost ?? 1} />
      </g>,
    );
  if (t >= S5 && t < S6) {
    const u = uOf(S5);
    if (u < 1) {
      g2.push(
        <g key="a-in">
          <BandBg top={false} name="탐 채널 · 게이트" op={1 - smooth(0, 0.5, u)} />
          <Band r={lerpRect(LO_BAND, BIG_BAND, u)} win={lerpWin(FULL, A_WIN, u)} g={gA} />
          <Wave r={lerpRect(LO_WAVE, BIG_WAVE, u)} win={lerpWin(FULL, A_WIN, u)} g={gA} ghost={u} />
        </g>,
      );
    } else {
      const play = t < S5 + 1.9 ? null : t < S5 + 3.8 ? tween(t, S5 + 1.9, 1.9, 0.03, 0.2, 'power1.inOut') : null;
      big('a', A_WIN, gA, {play, br: [fadeIn(S5 + 2.0, 0.3), 0, 0]});
      g2.push(
        <g key="a-t">
          <Tag x={tagX(720, '탁 첫소리가 깎여요')} y={1150} s="탁 첫소리가 깎여요" kind="red" size={32} sc={life(t, S5 + 4.1, S5 + 6.5)} />
          <Tag x={tagX(720, '드럼은 짧게')} y={1150} s="드럼은 짧게" kind="green" size={32} sc={life(t, S5 + 7.3, S6 + 0.1)} />
        </g>,
      );
    }
    const long = attA > 0.03 && t < S5 + 6.6; // 되돌리기 시작하면 값표는 바로 「짧게」
    fix.push(
      <g key="a-f" opacity={fadeIn(S5 + 0.2, 0.35)}>
        <Txt x={100} y={480} s="탐 첫머리 크게" size={30} w={700} fill={LBL} />
        <KnobRow x={ONE_BOX.x} y={ONE_BOX.y} name="어택" lit={attLit(attA)} val={long ? '길게' : '짧게'} on={(t > S5 + 0.9 && t < S5 + 2.2) || (t > S5 + 6.5 && t < S5 + 7.6)} />
      </g>,
    );
  }
  // A → H: 창이 첫머리에서 울림 끝으로 미끄러진다
  if (t >= S6 && t < S7) {
    const u = uOf(S6);
    const play = t < S6 + 2.0 ? null : tween(t, S6 + 2.0, 4.6, 0.38, 0.6, 'none');
    big('h', lerpWin(A_WIN, H_WIN, u), lerpGP(gA, H_GP, u), {thr: fadeIn(S6 + 0.4, 0.4), play});
    g2.push(<Tag key="h-thr" x={tagX(840, '문턱', 28)} y={thrY(BIG_WAVE) - 27} s="문턱" kind="red" size={28} sc={fadeIn(S6 + 0.6, 0.3)} />);
    g2.push(<Tag key="h-t" x={tagX(560, '덜컹 덜컹')} y={1150} s="덜컹 덜컹" kind="red" size={34} sc={life(t, S6 + 6.9, S7 + 0.1)} />);
    fix.push(
      <g key="h-f">
        <Txt x={100} y={480} s="탐 울림 끝 크게" size={30} w={700} fill={LBL} op={fadeIn(S6 + 0.2)} />
        <KnobRow x={ONE_BOX.x} y={ONE_BOX.y} name="홀드" lit={holdLit(holdH)} val={holdH < 0.03 ? '아주 짧게' : '보통'} on={t > S6 + 1.2 && t < S6 + 2.4} op={fadeIn(S6 + 0.1, 0.3)} />
        <g opacity={1 - fadeIn(S6, 0.2)}>
          <KnobRow x={ONE_BOX.x} y={ONE_BOX.y} name="어택" lit={attLit(attA)} val="짧게" />
        </g>
      </g>,
    );
  }
  // H → R: 창이 전체로 넓어진다. 릴리즈 아주 짧게 → 울림이 툭
  if (t >= S7 && t < R3_AT + D) {
    const u = uOf(S7);
    const uo = uOf(R3_AT);
    const g = lerpGP(H_GP, gR, u);
    const play = t < S7 + 1.9 ? null : t < R3_AT ? tween(t, S7 + 1.9, 1.3, 0.45, 0.72, 'none') : null;
    if (t < R3_AT) big('r', lerpWin(H_WIN, FULL, u), g, {thr: 1 - u, play, br: [0, 0, fadeIn(S7 + 1.0, 0.3)]});
    else
      g2.push(
        <g key="r-out">
          <BandBg top={false} name="탐 채널 · 게이트 · 릴리즈 아주 길게" op={smooth(0.3, 1, uo)} />
          <Band r={lerpRect(BIG_BAND, LO_BAND, uo)} win={FULL} g={gR} />
          <Wave r={lerpRect(BIG_WAVE, LO_WAVE, uo)} win={FULL} g={gR} ghost={1 - 0.4 * uo} />
        </g>,
      );
    g2.push(<Tag key="r-t" x={tagX(640, '울림이 툭')} y={1150} s="울림이 툭" kind="red" size={34} sc={life(t, S7 + 2.8, R3_AT)} />);
    fix.push(
      <g key="r-f">
        <Txt x={100} y={480} s="탐 한 번 친 전체" size={30} w={700} fill={LBL} op={fadeIn(S7 + 0.2) * (1 - smooth(0, 0.6, uo))} />
        <g opacity={1 - fadeIn(S7, 0.2)}>
          <KnobRow x={ONE_BOX.x} y={ONE_BOX.y} name="홀드" lit={holdLit(holdH)} val="아주 짧게" />
        </g>
      </g>,
    );
  }
  // 릴리즈 상자는 R과 뒤의 3D 드럼에 같이 남는다
  if (t >= S7 && t < S8) {
    fix.push(
      <KnobRow
        key="rel-box"
        x={ONE_BOX.x}
        y={ONE_BOX.y}
        name="릴리즈"
        lit={relLit(relR)}
        val={relR > 0.2 ? '아주 길게' : relR < 0.03 ? '아주 짧게' : '보통'}
        on={(t > S7 + 1.3 && t < S7 + 2.5) || (t > R3_AT - 0.1 && t < R3_AT + 1.2)}
        op={Math.min(fadeIn(S7 + 0.1, 0.3), fadeOut(S8 - 0.3, 0.3))}
      />,
    );
  }

  // ===== K 다시(s8): 어택 가장 짧게 → 릴리즈를 짧은 쪽에서 천천히 =====
  if (t >= S8 && t < BT_AT + 0.8) {
    const u = uOf(BT_AT, 0.7);
    const ring = t >= S8 + 1.8 && t < S8 + 3.4 ? 0 : t >= S8 + 3.8 && t < S8 + 8.2 ? 2 : null;
    const relVal = t < S8 + 4.3 ? '아주 짧게' : '조금씩 →'; // 「여기서 멈춤」은 나레이션 「멈추면」(S8+11.5) 뒤라 K에는 없다
    const lits: [number, number, number] = [attLit(att8), holdLit(HOLD.normal), relLit(rel8)];
    const pv = lerpRect(K_WAVE, HI_WAVE, u);
    const pb = lerpRect(K_BAND, HI_BAND, u);
    g2.push(
      <g key="k2">
        <g transform={`translate(0 ${u * 260}) translate(540 840) scale(${1 - 0.4 * u}) translate(-540 -840)`} opacity={1 - smooth(0, 0.6, u)}>
          <PicKPanel lits={lits} vals={[t < S8 + 2.5 ? '짧게' : '가장 짧게', '보통', relVal]} ring={ring} ringOp={ring === null ? 0 : 1} dim={[0, 0.7, 0]} />
        </g>
        {u > 0 ? <BandBg top name="탐 채널 · 게이트" op={smooth(0.3, 1, u)} /> : null}
        <Band r={pb} win={FULL} g={g8} />
        <Wave r={pv} win={FULL} g={g8} ghost={1 - u} />
        <SnareMark r={pv} />
      </g>,
    );
  }
  // 3D 방송실(s8 뒤): 위 띠의 재생 선이 스네어 자리를 지나고 체크
  if (t >= BT_AT && t < S9 + 0.05) {
    three = {kind: 'booth', op: fadeIn(BT_AT + 0.2, 0.5), k: tween(t, BT_AT + 0.5, 3.5, 1, 1.08, 'power2.inOut')};
    const play = t < BT_AT + 0.8 ? null : tween(t, BT_AT + 0.8, S8 + 11.2 - BT_AT - 0.8, 0.45, 0.96, 'power1.inOut');
    if (t >= BT_AT + 0.8) {
      const sx = HI_WAVE[0] + U_SNARE * HI_WAVE[2];
      g2.push(
        <g key="bt">
          <BandBg top name={t < S8 + 11.5 ? '탐 채널 · 게이트 · 릴리즈 조금씩 →' : '탐 채널 · 게이트 · 릴리즈 여기서 멈춤'} op={1} />
          <Band r={HI_BAND} win={FULL} g={{...DEF, att: ATT.min}} />
          <Wave r={HI_WAVE} win={FULL} g={{...DEF, att: ATT.min}} ghost={1} play={play} />
          <SnareMark r={HI_WAVE} />
          <Tag x={tagX(sx - 120, '스네어 전에 닫힘')} y={660} s="스네어 전에 닫힘" kind="green" size={32} sc={life(t, S8 + 10.4, S9)} />
          <Check x={Math.min(sx, 930)} y={HI_WAVE[1] + 60} r={34} sc={pop(t, S8 + 11.5)} />
        </g>,
      );
    }
  }

  // ===== D 정리(s9): 세 구간이 낱말에 맞춰 한 번씩 =====
  if (t >= S9 && t < S10 + 0.6) {
    picD(
      'd2',
      S9,
      [1, 1, 1],
      null,
      <>
        <Tag x={tagX(540, '열리고 · 열려 있고 · 닫히는 시간')} y={1160} s="열리고 · 열려 있고 · 닫히는 시간" kind="yellow" size={32} sc={t < S10 + 0.1 ? pop(t, S9 + 2.2) : 0} />
        <Check x={tagX(540, '열리고 · 열려 있고 · 닫히는 시간') + tagW('열리고 · 열려 있고 · 닫히는 시간') + 40} y={1189} r={30} sc={t < S10 + 0.1 ? pop(t, S9 + 4.65) : 0} />
      </>,
    );
  }

  // ---- 3D ----
  const threeNode = (() => {
    if (!three || three.op <= 0) return null;
    const cam = three.kind === 'drum' ? DRUM_CAM : BOOTH_STAGE;
    const fc = project(cam, three.kind === 'drum' ? lerp3(FTOM_TOP, SNARE_TOP, 0.5) : [-3.2, 1.4, 2.0]);
    const k = three.k;
    const xf = `translate(${(fc[0] * (1 - k)).toFixed(2)}px, ${(fc[1] * (1 - k)).toFixed(2)}px) scale(${k.toFixed(4)})`;
    const ov: React.ReactNode[] = [];
    if (three.kind === 'drum') {
      const tom = project(cam, FTOM_TOP);
      const sn = project(cam, SNARE_TOP);
      const mic = project(cam, TOM_MIC);
      if (t < S5 + 0.1) {
        // s4: 이름 셋 → 탐을 친다
        ov.push(
          <Lead key="l1" a={[sn[0] - 20, sn[1] + 72]} b={sn} op={life(t, S4 + 0.4, S4 + 2.2)} />,
          <Tag key="t1" x={sn[0] - 70} y={sn[1] + 70} s="스네어" kind="ink" size={30} sc={life(t, S4 + 0.4, S4 + 2.2)} />,
          <Lead key="l2" a={[mic[0] + 60, mic[1] - 80]} b={mic} op={life(t, S4 + 0.3, S4 + 4.6)} />,
          <Tag key="t2" x={mic[0] + 30} y={mic[1] - 140} s="탐 마이크" kind="yellow" size={30} sc={life(t, S4 + 0.3, S4 + 4.6)} />,
          <Lead key="l3" a={[tom[0] + 70, tom[1] + 70]} b={tom} op={life(t, S4 + 0.6, S4 + 2.2)} />,
          <Tag key="t3" x={tom[0] + 50} y={tom[1] + 70} s="탐" kind="ink" size={30} sc={life(t, S4 + 0.6, S4 + 2.2)} />,
          <Hit key="h" cam={cam} p={FTOM_TOP} t={t} at={S4 + 2.33} tween={tween} />,
          <Tag key="t4" x={tagX(540, '열림 → 닫힘')} y={880} s="열림 → 닫힘" kind="green" size={32} sc={life(t, S4 + 5.3, S5)} />,
        );
      } else {
        // s7 뒤: 스네어를 치면 회색 곡선이 탐 마이크로, 반쯤 열린 문으로 들어온다
        ov.push(
          <Lead key="l1" a={[sn[0] - 20, sn[1] + 72]} b={sn} op={life(t, R3_AT + 0.5, S7 + 6.3)} />,
          <Tag key="t1" x={sn[0] - 70} y={sn[1] + 70} s="스네어" kind="ink" size={30} sc={life(t, R3_AT + 0.5, S7 + 6.3)} />,
          <Hit key="h" cam={cam} p={SNARE_TOP} t={t} at={S7 + 6.35} tween={tween} />,
          <Arc key="a" cam={cam} a={SNARE_TOP} b={TOM_MIC} w={8} op={1 - tween(t, S8 - 0.5, 0.4, 0, 1)} upto={tween(t, S7 + 6.45, 0.8, 0, 1, 'power1.inOut')} />,
          <Tag key="t4" x={tagX(540, '닫히는 동안 들어와요')} y={880} s="닫히는 동안 들어와요" kind="red" size={32} sc={life(t, S7 + 7.3, S8)} />,
        );
      }
    }
    return (
      <div className="three" style={{clipPath: inset(PANEL, 40), opacity: three.op}}>
        <div className="three-in" style={{transform: xf}}>
          <div className="tc">
            <Church3D cam={cam} crowd={false} />
          </div>
          <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
            {ov}
          </svg>
        </div>
      </div>
    );
  })();

  // ---- 제목 라벨·자막 ----
  const red = (t >= S5 + 0.9 && t < S5 + 6.6) || (t >= S6 + 1.3 && t < S7) || (t >= S7 + 1.4 && t < R3_AT) || (t >= S7 + 6.3 && t < S8);
  const [, lab] = pick<string>(t, [
    [0, '게이트 · 시간 설정'],
    [S5, '게이트 · 어택'],
    [S6, '게이트 · 홀드'],
    [S7, '게이트 · 릴리즈'],
    [S8, '주일에 할 일'],
    [S9, '정리'],
    [S10, '궁금한 주제'],
  ]);
  const [capAt, capNode] = pick<React.ReactNode>(t, [
    [0, cap('게이트 안의', <Y>어택·홀드·릴리즈</Y>)],
    [S1 + 3.77, cap('무엇을 정하는', <><Y>손잡이</Y>일까요?</>)],
    [S2, cap('세 손잡이는 모두', <>문이 움직이는 <Y>시간</Y></>)],
    [S2 + 4.53, cap(<><Y>어택</Y>은</>, '문이 열리는 시간')],
    [S2 + 6.73, cap(<><Y>홀드</Y>는</>, '문을 열어 두는 시간')],
    [S2 + 8.73, cap(<><Y>릴리즈</Y>는</>, '문이 닫히는 시간')],
    [S3, cap('언제 열지는', <><Y>스레시홀드</Y>가</>)],
    [S3 + 3.05, cap('닫혔을 때 얼마나 줄일지는', <><Y>레인지</Y>가 정해요</>)],
    [S4, cap(<><Y>탐 마이크</Y>의</>, '게이트는')],
    [S4 + 1.97, cap('탐을 치면 열리고', <>울림이 작아지면 <Y>닫혀요</Y></>)],
    [S5, cap(<><Y>어택</Y>이 길면</>, '문이 늦게 열려서')],
    [S5 + 2.93, cap(<>탐의 <Y>탁</Y> 하는 첫소리가</>, '깎여요')],
    [S5 + 5.65, cap('그래서 드럼은', <>어택을 <Y>짧게</Y></>)],
    [S6, cap(<><Y>홀드</Y>가 너무 짧으면</>)],
    [S6 + 2.09, cap('문턱 언저리의 울림에', <>문이 <Y>여닫히기</Y>를 되풀이</>)],
    [S6 + 6.57, cap('그래서 소리가', <><Y>덜컹거려요</Y></>)],
    [S7, cap(<><Y>릴리즈</Y>가</>, '너무 짧으면')],
    [S7 + 2.01, cap('탐 울림이', <><Y>툭</Y> 끊기고</>)],
    [S7 + 3.93, cap('너무 길면 탐 마이크에', <>새어 든 <Y>스네어</Y> 소리가</>)],
    [S7 + 6.65, cap('문이 닫히는 동안', <><Y>따라 들어와요</Y></>)],
    [S8, cap('리허설 때 탐 채널의', <><Y>어택</Y>은 가장 짧게</>)],
    [S8 + 3.93, cap('릴리즈를 짧은 쪽에서', <><Y>천천히</Y> 늘려 보세요</>)],
    [S8 + 7.29, cap(<>울림이 <Y>자연스럽게</Y> 줄고</>)],
    [S8 + 9.13, cap('다음 스네어 소리 전에', <>문이 <Y>닫히면</Y></>)],
    [S8 + 11.53, cap(<>거기서 <Y>멈추면</Y> 돼요</>)],
    [S9, cap('게이트의 시간 설정은', <><Y>열고 닫는 시간</Y></>)],
    [S9 + 1.93, cap('문이 열리고, 열려 있고,', <><Y>닫히는 시간</Y>이에요</>)],
    [S10, cap('궁금한 주제가 있으면', <><Y>댓글</Y>로 남겨 주세요</>)],
  ]);

  const panelOut = tween(t, S10 + 0.1, 0.35, 0, 1, 'power2.in');
  const titleOut = tween(t, S10 + 3.2, 0.3, 0, 1);
  const endIn = tween(t, S10 + 3.4, 0.35, 0, 1);
  const wipes = [S8, S9];

  return (
    <div className="ep aa e25" ref={scope}>
      <Defs />

      {/* 제목: 불빛 점 + 라벨 + 흰 질문, 「열고 닫는 시간」 노랑. 소리가 망가지는 컷에서 점이 빨강 */}
      <div id="title" style={{opacity: 1 - titleOut}}>
        <div className="lab">
          <span id="tdot" style={{background: red ? '#f0443c' : '#ffbe1a'}} />
          {lab}
        </div>
        <div className="q">
          어택·홀드·릴리즈는 <span className="u">열고 닫는 시간</span>
        </div>
      </div>

      {panelOut < 1 ? (
        <div className="fold" style={{transform: `scaleY(${1 - panelOut})`, opacity: 1 - panelOut * 0.6}}>
          <div className="panel" />
          {threeNode}
          <div className="pclip">
            <div className="pin">
              <svg className="layer zl" width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: camXf(cam2)}}>
                {g2}
              </svg>
              <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
                {fix}
              </svg>
              {wipes.map((T) => (
                <Wipe key={T} t={t} T={T} />
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* s10: 판이 걷히고 바탕 위 딱지 → 끝 화면(뮤와 계정 이름, 사이트 주소 없음) */}
      <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920" style={{opacity: 1 - titleOut}}>
        <Tag x={222} y={780 + 6 * Math.sin(2 * Math.PI * 0.6 * (t - S10))} s="궁금한 주제를 댓글로 알려 주세요" kind="yellow" size={40} sc={t < S10 ? 0 : pop(t, S10 + 0.2)} />
      </svg>
      {endIn > 0 ? (
        <div className="end" style={{opacity: endIn, transform: `translateY(${(1 - endIn) * 30}px)`}}>
          <svg className="mue" viewBox="-6 0 212 200">
            <use href="#mue-base" />
          </svg>
          <div className="acct">unmute_please_</div>
          <div className="acct2">뮤트 좀 풀어주세요</div>
        </div>
      ) : null}

      {capNode && titleOut < 1 ? (
        <div className="caption" style={capAt > 0 ? {transform: `translateY(${tween(t, capAt, 0.3, 24, 0, 'power2.out')}px)`, opacity: tween(t, capAt, 0.3, 0, 1)} : undefined}>
          {capNode}
        </div>
      ) : null}

      <Voices scenes={scenes} />
      {SFX.map(([nm, sc0, at, vol], i) => (
        <Audio key={i} src={sfxSrc(nm)} from={scenes[sc0].from + Math.round(at * fps)} volume={vol ?? 1} />
      ))}
    </div>
  );
};
