import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {camAt, camXf, tween, type CamStep} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {Church3D, project, type Cam, type V3} from './Church3Dnc'; // 10편 Church3D 사본: 회중을 끌 수 있다(crowd)
import {Singer3D} from './Singer3D'; // 09편 Singer3D 사본: 셔츠를 무대 보컬 색으로
import {Check, lerp, lerpRect, life, pop, RED, smooth, Tag, YEL, type Rect} from '../18-noise-gate/Draw';
import {Arc, BAND_HI, BAND_LO, BandBg, DRUM_TOP, EW, GW, Hit, KPV, MIC_HEAD, MicBox, PicK, PicR, PicT, R_LINE, R_THR, Row, SINGER, T_LINE_X, WW} from './Pics';
import {U_CROSS, U_TAIL_END, Wave} from './Wave';
import './episode.css';

// 25 게이트, 익스팬더 뭐가 달라요? 기획서·스토리보드: video/episodes/25-gate-expander-word-ends/ (고침 1, 2026-12-17 기획 승인)
// 그림 13개(같은 그림 10초 안): P 두 칸 → 3D 무대 → W 보컬 채널 → P → 3D 보컬 → P → 3D 무대 → R 비율 눈금 → T 비율 그래프 →
// K 채널의 게이트 칸 → 3D 방송실 → P → 끝 화면. 넘어갈 때 앞 그림의 파형 칸이 다음 그림의 파형 칸(3D에서는 아래·위 띠)으로 옮겨 가고,
// 무대 → R, T → K, 방송실 → P만 먹색 띠로 쓸고 지나간다. 3D는 10편 Church3D·09편 Singer3D를 고치지 않고 불러 쓴다.
// 모든 값은 시각 t의 식이다. 장면 안 시각은 나레이션의 낱말 시각(일레븐랩스 media[].words + 앞 여백 0.25초)에 맞췄다.

const AS = 'episodes/25-gate-expander-word-ends/assets/';
export const SCRIPT: SceneSpec[] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({id: `s${n}`, voice: `${AS}voice/s${n}.mp3`})),
  {id: 's9', voice: `${AS}voice/s9.mp3`, length: 5.2},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초, 음량]. 툭은 편 폴더의 tuk.mp3(공용 click을 낮추고 무디게 만든 것)
const SFX: [string, number, number, number?][] = [
  ['pop', 0, 0.0],
  ['tuk', 0, 1.5, 0.6],
  ['whoosh', 1, -0.1, 0.5],
  ['tuk', 1, 5.0, 0.6],
  ['whoosh', 2, 3.3],
  ['tuk', 3, 3.0, 0.6],
  ['tuk', 3, 9.1, 0.6],
  ['whoosh', 4, -0.1, 0.5],
  ['whoosh', 5, -0.3],
  ['pop', 5, 3.7],
  ['pop', 5, 5.7],
  ['pop', 5, 6.9],
  ['whoosh', 6, -0.3],
  ['click', 6, 4.8],
  ['click', 6, 7.0],
  ['ding', 6, 12.5],
  ['whoosh', 7, -0.3],
  ['ding', 7, 5.5],
  ['pop', 8, 0.2],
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

// ---- 3D 카메라(정지 화면으로 맞춘 값) ----
const rad = (d: number) => (d * Math.PI) / 180;
const fovK = (fov: number, k: number) => (2 * Math.atan(Math.tan(rad(fov / 2)) / k) * 180) / Math.PI;
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const camLerp = (a: Cam, b: Cam, u: number): Cam => ({pos: lerp3(a.pos, b.pos, u), at: lerp3(a.at, b.at, u), fov: lerp(a.fov, b.fov, u)});
// 뒤 벽 십자가가 판 위에서 잘리지 않게 조금 올려 보고 물렸다(고침 1)
export const STAGE_A: Cam = {pos: [2.4, 3.5, 13.2], at: [-0.6, 2.1, 2.8], fov: 34};
export const STAGE_B: Cam = {pos: [2.2, 3.3, 12.2], at: [-0.6, 2.1, 2.8], fov: 34};
export const BOOTH_STAGE: Cam = {pos: [-4.3, 1.7, 22.0], at: [1.0, 0.2, 3.4], fov: 40};
// 09편 POSES.ok: 입 (300, 700)에서 27° 140px에 마이크 머리
const M: [number, number] = [300, 700];
const HEAD: [number, number] = [M[0] + Math.cos(rad(27)) * 140, M[1] + Math.sin(rad(27)) * 140];
const B09 = {x: 30, y: 380, w: 1020, h: 720};

const PANEL: Rect = [60, 400, 960, 880];
/** 딱지 모서리 a에서 3D 물건 b로 잇는 짧은 선(끝에 점) */
const Lead: React.FC<{a: [number, number]; b: [number, number]; op: number}> = ({a, b, op}) =>
  op <= 0 ? null : (
    <g opacity={Math.min(1, op)}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#15171a" strokeWidth={5} strokeLinecap="round" />
      <circle cx={b[0]} cy={b[1]} r={9} fill="#ffbe1a" stroke="#15171a" strokeWidth={4} />
    </g>
  );
const inset = (r: Rect, rr: number) => `inset(${r[1]}px ${1080 - r[0] - r[2]}px ${1920 - r[1] - r[3]}px ${r[0]}px round ${rr}px)`;

/** 먹색 띠: T에 판을 다 덮고 오른쪽으로 빠진다(판 안에서만) */
const Wipe: React.FC<{t: number; T: number}> = ({t, T}) => {
  if (t < T - 0.35 || t > T + 0.42) return null;
  const x = t < T ? tween(t, T - 0.35, 0.35, -1700, -80, 'power2.in') : tween(t, T, 0.42, -80, 1700, 'power2.out');
  return <div className="wipe" style={{transform: `translateX(${x}px) skewX(-12deg)`}} />;
};

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ready = scenes.length === SCRIPT.length;
  // 타임라인은 비워 둔다: 모든 움직임을 t의 식으로 계산한다(18편과 같다)
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e25" ref={scope} />;
  const [S1, S2, S3, S4, S5, S6, S7, S8, S9] = scenes.map((s) => s.from / fps);

  // ---- 그림 경계(초) ----
  const W_AT = S2 + 4.3; // 무대 → W(「말끝이」)
  const SPLIT = S3 + 3.3; // W → P(「그 문턱보다」)
  const SG_AT = S4 + 6.25; // P → 3D 보컬(「그래서」)
  const ST2_AT = S5 + 5.3; // P → 3D 무대(「문턱 바로 아래의」)
  const T_AT = S6 + 8.5; // R → T(「2 dB 작게 나가요」 끝, 「비율을 키울수록」 앞. T가 4초 넘게 머물게)
  const BT_AT = S7 + 8.95; // K → 3D 방송실(「리허설」)
  const D = 0.6; // 띠 잇기 길이
  const uOf = (a: number, d = D) => tween(t, a, d, 0, 1, 'power2.inOut');

  // ---- 2D 카메라: 2~3초마다 말하는 곳으로 당겼다가 돌아온다. 넘어가기 전에는 늘 1배 ----
  const steps: CamStep[] = [
    // 축은 당긴 그림이 판(x 60~1020) 안에 다 들도록 고른 값이다: 축 c = (540 − 그림 가운데·k) / (1 − k)
    // P 두 칸은 이름(x 100)과 「줄이는 양」(~926)이 다 들게 1.06배까지만
    [1.2, 0.5, 1.06, 500, 637],
    [3.0, 0.5, 1, 540, 840],
    [S2 + 5.0, 0.5, 1.1, 430, 760],
    [S2 + 6.8, 0.5, 1, 540, 840],
    [S3 + 0.2, 3.0, 1.04, 430, 760],
    [S3 + 4.2, 2.4, 1.06, 500, 637],
    [S4 + 0.0, 0.6, 1.06, 500, 637],
    [S4 + 5.3, 0.6, 1, 540, 840],
    [S5 + 0.7, 0.6, 1.06, 500, 760],
    [S5 + 4.6, 0.6, 1, 540, 840],
    [S6 + 5.4, 0.5, 1.1, 720, 933],
    [S6 + 6.0, 1.9, 1.11, 720, 933],
    [S6 + 7.9, 0.5, 1, 540, 840],
    [S6 + 9.0, 3.4, 1.04, 540, 840],
    [S7 + 0.3, 3.6, 1.04, 430, 675],
    [S7 + 4.0, 0.5, 1.08, 430, 675],
    [S7 + 8.0, 0.6, 1, 540, 840],
    [S8 + 0.3, 6.2, 1.05, 500, 637],
  ];
  const cam2 = camAt(t, steps);

  // ---- 2D 그림 ----
  const g2: React.ReactNode[] = [];
  let three: {kind: 'stage' | 'singer' | 'booth'; op: number} | null = null;
  const fadeOut = (a: number, d = 0.35) => 1 - tween(t, a, d, 0, 1);
  const fadeIn = (a: number, d = 0.35) => tween(t, a, d, 0, 1);

  const P1_OUT = S2 - 0.15; // P1 → 3D 무대: 흰 띠가 먼저 깔리고 아래 칸이 띠로 옮겨 간다
  if (t < P1_OUT + D) {
    // P1: 같은 말소리를 두 기능에 넣었다(0초가 썸네일). 재생 선이 말끝에 닿으면 위 막대는 한 번에, 아래 막대는 조금
    const op = fadeOut(P1_OUT, 0.3);
    const u1 = uOf(P1_OUT);
    const play = t < 0.3 ? null : t < 1.5 ? tween(t, 0.3, 1.2, 0, U_CROSS) : tween(t, 1.5, 1.0, U_CROSS, 0.86, 'power1.out');
    const pl = t < 3.0 ? play : null;
    const mk = tween(t, 3.0, 0.3, 0, 1);
    g2.push(
      <g key="p1">
        <Row r={GW} name="게이트" mode="gate" play={pl} mark={mk} op={op} />
        {u1 > 0 ? <BandBg top={false} name="보컬 채널" op={1} /> : null}
        {u1 <= 0 ? (
          <Row r={EW} name="익스팬더" mode="exp" play={pl} mark={mk} />
        ) : (
          <>
            <Wave r={lerpRect(EW, BAND_LO, u1)} mode="exp" op={1 - u1} />
            <Wave r={lerpRect(EW, BAND_LO, u1)} mode="raw" thr={0} op={u1} />
          </>
        )}
        <Tag x={560} y={808} s="무엇이 다를까?" kind="yellow" size={32} sc={t < P1_OUT ? pop(t, 3.3) : 0} />
        <text x={540} y={1256} fontSize={26} fontWeight={700} fill="#555b64" textAnchor="middle" opacity={1 - tween(t, 1.0, 0.2, 0, 1)}>
          같은 말소리를 두 기능에 넣었어요
        </text>
      </g>,
    );
  }
  // 3D 무대(s2): 보컬 채널의 띠는 처음부터 아래에 있다
  if (t >= P1_OUT && t < W_AT + D) {
    three = {kind: 'stage', op: Math.min(fadeIn(P1_OUT + 0.2, 0.4), fadeOut(W_AT, 0.35))};
    const u = uOf(W_AT);
    const r = lerpRect(BAND_LO, WW, u);
    g2.push(
      <g key="st1band">
        {t >= P1_OUT + D ? (
          <>
            <BandBg top={false} name="보컬 채널" op={1 - smooth(0, 0.5, u)} />
            <Wave r={r} mode="raw" thr={0} />
          </>
        ) : null}
      </g>,
    );
  }
  // W: 보컬 채널에 들어온 말소리. 게이트를 켜면 말끝이 빨간 벽에 잘린다 → s3에서 처리 전으로 돌아오고 문턱 선이 그어진다
  if (t >= W_AT && t < SPLIT + D) {
    const inOp = fadeIn(W_AT + 0.25);
    const u = uOf(SPLIT);
    const gate = t >= S2 + 5.0 && t < S3;
    const thr = t < S3 ? 0 : tween(t, S3 + 0.6, 1.0, 0, 1, 'power1.inOut');
    const lab = Math.min(inOp, 1 - smooth(0, 0.4, u));
    g2.push(
      <g key="w">
        <MicBox op={lab} />
        <text x={100} y={745} fontSize={30} fontWeight={700} fill="#555b64" opacity={lab}>
          보컬 채널에 들어온 말소리
        </text>
        {t < SPLIT ? (
          t >= W_AT + D ? <Wave r={WW} mode={gate ? 'gate' : 'raw'} thr={thr} /> : null
        ) : (
          <>
            <Row r={lerpRect(WW, GW, u)} name="게이트" mode="raw" label={smooth(0.5, 1, u)} meter={smooth(0.5, 1, u)} />
            <Row r={lerpRect(WW, EW, u)} name="익스팬더" mode="raw" label={smooth(0.5, 1, u)} meter={smooth(0.5, 1, u)} />
          </>
        )}
        <Tag x={600} y={1162} s="말끝 잘림" kind="red" size={32} sc={life(t, S2 + 5.2, S2 + 6.8)} />
        <Tag x={150} y={1162} s="게이트 대신 무엇을? → 두 기능의 차이" kind="yellow" size={32} sc={life(t, S2 + 6.9, S3 + 0.1)} />
        <Tag x={520} y={1162} s="문턱 = 스레시홀드" kind="red" size={32} sc={life(t, S3 + 1.5, SPLIT)} />
      </g>,
    );
  }
  // P2: 둘 다 같은 문턱(s3) → 게이트(s4): 재생 선 왼쪽은 처리된 모양, 문턱을 지나는 순간 막대가 한 번에
  if (t >= SPLIT + D && t < SG_AT + D) {
    const s4 = t >= S4;
    const play = !s4 ? null : t < S4 + 3.0 ? tween(t, S4 + 0.4, 2.6, 0, U_CROSS) : tween(t, S4 + 3.0, 1.6, U_CROSS, 1);
    const u = uOf(SG_AT);
    const low = s4 ? Math.max(0.3, 1 - tween(t, S4, 0.4, 0, 0.7)) : 1;
    g2.push(
      <g key="p2">
        <Row r={EW} name="익스팬더" mode="raw" mark={s4 ? 0 : fadeIn(S3 + 3.9)} op={low * (1 - smooth(0, 0.5, u))} />
        <BandBg top={false} name="보컬 채널 · 게이트" op={smooth(0.3, 1, u)} />
        <Row
          r={lerpRect(GW, BAND_LO, u)}
          name="게이트"
          mode={s4 ? 'gate' : 'raw'}
          proc={s4 ? (play ?? 0) : 1}
          play={t < SG_AT ? play : null}
          mark={s4 ? 0 : fadeIn(S3 + 3.9)}
          label={1 - smooth(0, 0.4, u)}
          meter={1 - smooth(0, 0.4, u)}
        />
        <Tag x={530} y={545} s="레인지만큼 한 번에" kind="red" size={32} sc={life(t, S4 + 3.3, SG_AT - 0.2)} />
      </g>,
    );
  }
  // 3D 보컬(가슴 위): 띠 위 재생 선이 말끝 벽에 닿아 툭
  if (t >= SG_AT && t < S5 + D) {
    three = {kind: 'singer', op: Math.min(fadeIn(SG_AT + 0.15, 0.45), fadeOut(S5, 0.35))};
    const u = uOf(S5);
    const play = t < SG_AT + 0.6 ? null : t < S4 + 9.1 ? tween(t, SG_AT + 0.6, S4 + 9.1 - SG_AT - 0.6, 0.3, U_CROSS) : tween(t, S4 + 9.1, 0.9, U_CROSS, 0.78, 'power1.out');
    const r = lerpRect(BAND_LO, GW, u);
    g2.push(
      <g key="sg">
        {/* 띠 바탕은 P2가 옮기는 동안 그린다(여기서 먼저 그리면 내려오는 파형을 덮는다) */}
        {t >= SG_AT + D ? <BandBg top={false} name="보컬 채널 · 게이트" op={1 - smooth(0, 0.5, u)} /> : null}
        {t < SG_AT + D ? null : t < S5 ? <Wave r={r} mode="gate" play={play} /> : <Row r={r} name="게이트" mode="gate" label={smooth(0.5, 1, u)} meter={smooth(0.5, 1, u)} op={lerp(1, 0.3, u)} />}
        {t >= S5 ? <Row r={EW} name="익스팬더" mode="exp" proc={0} op={fadeIn(S5, 0.45)} /> : null}
        <Tag x={560} y={1020} s="말끝이 뚝" kind="red" size={34} sc={life(t, S4 + 9.2, S5 - 0.1)} />
      </g>,
    );
  }
  // P3: 익스팬더(s5): 재생 선이 꼬리를 따라가는 동안 막대가 조금씩 찬다
  if (t >= S5 + D && t < ST2_AT + D) {
    const play = t < S5 + 0.6 ? null : t < S5 + 3.0 ? tween(t, S5 + 0.6, 2.4, 0, U_CROSS) : tween(t, S5 + 3.0, 2.0, U_CROSS, U_TAIL_END);
    const u = uOf(ST2_AT);
    g2.push(
      <g key="p3">
        <Row r={GW} name="게이트" mode="gate" op={0.3 * (1 - smooth(0, 0.5, u))} />
        <BandBg top={false} name="보컬 채널 · 익스팬더" op={smooth(0.3, 1, u)} />
        <Row r={lerpRect(EW, BAND_LO, u)} name="익스팬더" mode="exp" proc={play ?? 0} play={t < ST2_AT ? play : null} label={1 - smooth(0, 0.4, u)} meter={1 - smooth(0, 0.4, u)} />
        <Tag x={470} y={958} s="많이 내려갈수록 더 많이" kind="yellow" size={32} sc={life(t, S5 + 3.3, ST2_AT - 0.2)} />
      </g>,
    );
  }
  // 3D 무대(s5): 띠에 익스팬더를 지난 보컬 채널. 말끝은 조금만, 드럼 소리는 많이
  if (t >= ST2_AT && t < S6 + 0.05) {
    three = {kind: 'stage', op: fadeIn(ST2_AT + 0.15, 0.45)};
    const play = t < ST2_AT + D ? null : tween(t, ST2_AT + D, S6 - 0.2 - ST2_AT - D, 0.5, 1, 'none');
    g2.push(
      <g key="st2band">
        {t >= ST2_AT + D ? (
          <>
            <BandBg top={false} name="보컬 채널 · 익스팬더" op={1} />
            <Wave r={BAND_LO} mode="exp" play={play} />
          </>
        ) : null}
      </g>,
    );
  }
  // R 비율 눈금(s6)
  if (t >= S6 && t < T_AT + D) {
    const u = uOf(T_AT);
    g2.push(
      <g key="r" opacity={1 - smooth(0, 0.5, u)}>
        <PicR t={t} at={[S6 + 3.7, S6 + 5.7, S6 + 6.6]} line={t < T_AT ? 1 : 0} />
      </g>,
    );
    if (t >= T_AT) {
      // 문턱 줄이 가로에서 세로로 서며 그래프가 된다
      const cx = lerp(540, T_LINE_X, u);
      const cy = lerp(R_THR, 825, u);
      const len = lerp(R_LINE[1] - R_LINE[0], 690, u);
      g2.push(
        <line key="rt" x1={cx - len / 2} y1={cy} x2={cx + len / 2} y2={cy} stroke={RED} strokeWidth={5} strokeDasharray="16 10" transform={`rotate(${90 * u} ${cx} ${cy})`} opacity={u < 1 ? 1 : 0} />,
      );
    }
  }
  if (t >= T_AT && t < S7 + 0.05) {
    g2.push(
      <g key="t" opacity={smooth(0.3, 1, uOf(T_AT))}>
        <PicT t={t} a={T_AT} line={t >= T_AT + D ? 1 : 0} />
      </g>,
    );
  }
  // K 채널의 게이트 칸(s7): 모드 딸깍 → 익스팬더, 비율 딸깍 → 1:2. 그다음 K가 내려가며 방송실이 되고 미리 보기 띠가 위에 남는다
  if (t >= S7 && t < BT_AT + 0.8) {
    const m = tween(t, S7 + 4.8, 0.4, 0, 1);
    const ratio = t >= S7 + 7.0;
    const rr = tween(t, S7 + 7.0, 0.4, 0, 1);
    const ring = t >= S7 + 4.1 && t < S7 + 5.6 ? 1 : t >= S7 + 6.5 && t < S7 + 7.9 ? 2 : null;
    const ringOp = ring === 1 ? life(t, S7 + 4.1, S7 + 5.6) : ring === 2 ? life(t, S7 + 6.5, S7 + 7.9) : 0;
    const u = uOf(BT_AT, 0.7);
    const pv = lerpRect(KPV, BAND_HI, u);
    const play = t < BT_AT + 0.8 ? null : 0;
    g2.push(
      <g key="k">
        <g transform={`translate(0 ${u * 260}) translate(540 840) scale(${1 - 0.4 * u}) translate(-540 -840)`} opacity={1 - smooth(0, 0.6, u)}>
          <PicK m={m} ratio={ratio} r={rr} ring={ring} ringOp={ringOp} pv={KPV} pvOp={1} play={play} wave={u <= 0} />
        </g>
        {u > 0 ? (
          <>
            <BandBg top name="보컬 채널 · 익스팬더 1:2" op={smooth(0.3, 1, u)} />
            <Wave r={pv} mode="exp" />
          </>
        ) : null}
      </g>,
    );
  }
  // 3D 방송실(s7 뒤): 재생 선이 말끝 비탈을 지나고 체크
  if (t >= BT_AT && t < S8 + 0.05) {
    three = {kind: 'booth', op: fadeIn(BT_AT + 0.2, 0.5)};
    const play = t < BT_AT + 0.8 ? null : tween(t, BT_AT + 0.8, S7 + 12.3 - BT_AT - 0.8, 0.42, U_TAIL_END, 'power1.inOut');
    if (t >= BT_AT + 0.8)
      g2.push(
        <g key="btband">
          <BandBg top name="보컬 채널 · 익스팬더 1:2" op={1} />
          <Wave r={BAND_HI} mode="exp" play={play} />
          <Check x={100 + U_TAIL_END * 820 + 60} y={512} r={34} sc={pop(t, S7 + 12.4)} />
        </g>,
      );
  }
  // P4 정리(s8)
  if (t >= S8 && t < S9 + 0.6) {
    const s8b = t >= S8 + 3.45;
    const up = s8b ? lerp(1, 0.35, tween(t, S8 + 3.45, 0.4, 0, 1)) : 1;
    const lo = s8b ? lerp(0.35, 1, tween(t, S8 + 3.45, 0.4, 0, 1)) : 0.35;
    g2.push(
      <g key="p4">
        <Row r={GW} name="게이트" mode="gate" op={up} play={t < S8 + 0.3 ? null : tween(t, S8 + 0.3, 2.0, 0.3, 0.72, 'power1.inOut')} />
        <Row r={EW} name="익스팬더" mode="exp" op={lo} play={t < S8 + 3.6 ? null : tween(t, S8 + 3.6, 2.0, 0.3, U_TAIL_END, 'power1.inOut')} />
        <Tag x={600} y={545} s="한 번에" kind="red" size={34} sc={life(t, S8 + 2.1, S9 + 0.6)} />
        <Tag x={430} y={958} s="작아진 만큼 조금씩" kind="green" size={34} sc={life(t, S8 + 5.3, S9 + 0.6)} />
      </g>,
    );
  }

  // ---- 3D ----
  const stageCam: Cam = t < W_AT + D ? camLerp(STAGE_A, STAGE_B, tween(t, S2, W_AT - S2, 0, 1, 'power1.inOut')) : STAGE_B;
  const boothK = tween(t, S7 + 10.8, 1.2, 1, 1.1, 'power2.inOut');
  const boothC = project(BOOTH_STAGE, [0.2, 1.5, 3.4]);
  const threeNode = (() => {
    if (!three || three.op <= 0) return null;
    let body: React.ReactNode = null;
    let xf = 'none';
    if (three.kind === 'stage') {
      const c = stageCam;
      if (t >= ST2_AT) {
        // s5 무대: 드럼과 보컬 사이를 가운데로 아주 느리게 당긴다(1 → 1.04, 보컬이 판 밖으로 나가지 않게)
        const k = tween(t, ST2_AT + 0.6, 6.0, 1, 1.04, 'power1.inOut');
        const m = project(c, lerp3(DRUM_TOP, MIC_HEAD, 0.5));
        xf = `translate(${(m[0] * (1 - k)).toFixed(2)}px, ${(m[1] * (1 - k)).toFixed(2)}px) scale(${k.toFixed(4)})`;
      }
      const s2 = t < W_AT + D;
      const mic = project(c, MIC_HEAD);
      const drum = project(c, DRUM_TOP);
      const sing = project(c, SINGER);
      body = (
        <>
          <div className="tc">
            <Church3D cam={c} />
          </div>
          <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
            {s2 ? (
              <>
                <Hit cam={c} t={t} at={S2 + 1.6} />
                <Arc cam={c} a={DRUM_TOP} b={MIC_HEAD} w={9} op={1} upto={tween(t, S2 + 1.7, 0.8, 0, 1, 'power1.inOut')} />
                <Lead a={[mic[0] - 50, mic[1] - 64]} b={[mic[0] - 4, mic[1] - 4]} op={life(t, S2 + 0.5, S2 + 2.3)} />
                <Tag x={mic[0] - 250} y={mic[1] - 120} s="보컬 마이크" kind="yellow" size={32} sc={life(t, S2 + 0.5, S2 + 2.3)} />
                <Tag x={(drum[0] + mic[0]) / 2 - 150} y={Math.min(drum[1], mic[1]) - 250} s="새어 든 드럼 소리" kind="ink" size={32} sc={life(t, S2 + 2.5, W_AT + 0.3)} />
              </>
            ) : (
              <>
                <Lead a={[sing[0] - 70, sing[1] - 194]} b={[sing[0] - 6, sing[1] - 40]} op={life(t, S5 + 6.6, S5 + 8.5)} />
                <Tag x={sing[0] - 300} y={sing[1] - 250} s="말끝은 조금만" kind="green" size={32} sc={life(t, S5 + 6.6, S5 + 8.5)} />
                <Hit cam={c} t={t} at={S5 + 8.6} />
                <Arc cam={c} a={DRUM_TOP} b={MIC_HEAD} w={4} op={0.45 * (1 - tween(t, S5 + 9.4, 0.5, 0, 1))} upto={tween(t, S5 + 8.7, 0.7, 0, 0.8, 'power1.inOut')} />
                <Tag x={drum[0] - 60} y={drum[1] - 230} s="드럼 소리는 많이" kind="ink" size={32} sc={life(t, S5 + 9.8, S6 + 0.3)} />
              </>
            )}
          </svg>
        </>
      );
    } else if (three.kind === 'singer') {
      const k = tween(t, SG_AT + 0.6, 1.6, 1, 1.1, 'power2.inOut');
      body = <Singer3D t={t} head={HEAD} deg={27} handS={135} squeeze={0} ventRed={false} ventFlash={0} red={RED} yel={YEL} zoom={{cx: M[0], cy: M[1], k}} box={B09} />;
    } else {
      xf = `translate(${(boothC[0] * (1 - boothK)).toFixed(2)}px, ${(boothC[1] * (1 - boothK)).toFixed(2)}px) scale(${boothK.toFixed(4)})`;
      body = (
        <div className="tc">
          <Church3D cam={BOOTH_STAGE} crowd={false} />
        </div>
      );
    }
    return (
      <div className="three" style={{clipPath: inset(PANEL, 40), opacity: three.op}}>
        <div className="three-in" style={{transform: xf}}>
          {body}
        </div>
      </div>
    );
  })();

  // ---- 제목 라벨·자막 ----
  const red = (t >= S2 + 5.0 && t < S3) || (t >= S4 + 3.0 && t < S5);
  const [, lab] = pick<string>(t, [
    [0, '같은 말끝, 두 기능'],
    [S2, '말끝이 뚝뚝'],
    [S3, '같은 점'],
    [S4, '게이트'],
    [S5, '익스팬더'],
    [S6, '비율'],
    [S7, '주일에 할 일'],
    [S8, '정리'],
    [S9, '궁금한 주제'],
  ]);
  const [capAt, capNode] = pick<React.ReactNode>(t, [
    [0, cap(<>게이트와 <Y>익스팬더</Y></>, '둘 다 작은 소리를 줄여요')],
    [S1 + 3.9, cap('두 기능은', <Y>무엇이 다를까요?</Y>)],
    [S2, cap('보컬 마이크에', <><Y>드럼 소리</Y>가 새어 들어요</>)],
    [S2 + 2.9, cap(<><Y>게이트</Y>를 걸었더니</>, <>말끝이 <Y>뚝뚝</Y> 끊겨요</>)],
    [S2 + 6.5, cap('이럴 때 알아야 할', <Y>두 기능의 차이</Y>)],
    [S3, cap(<>둘 다 <Y>스레시홀드</Y>라는</>, '문턱을 정해 둬요')],
    [S3 + 3.8, cap('그 문턱보다', <><Y>작은 소리</Y>를 줄여요</>)],
    [S4, cap(<><Y>게이트</Y>는 소리가</>, '문턱 아래로 내려가면')],
    [S4 + 3.0, cap(<><Y>레인지</Y>로 정해 둔 양만큼</>, <><Y>한 번에</Y> 줄여요</>)],
    [S4 + 6.25, cap(<>작아지는 <Y>말끝</Y>도</>, '뚝 줄어들어요')],
    [S5, cap(<><Y>익스팬더</Y>는 소리가 문턱</>, '아래로 많이 내려갈수록')],
    [S5 + 3.8, cap('그 소리를', <><Y>더 많이</Y> 줄여요</>)],
    [S5 + 5.4, cap(<>문턱 바로 아래 <Y>말끝</Y>은 조금,</>, <>훨씬 작은 <Y>드럼 소리</Y>는 많이</>)],
    [S6, cap('얼마나 더 줄일지는', <><Y>비율</Y>로 정해요</>)],
    [S6 + 4.9, cap(<>문턱보다 <Y>1 dB</Y> 작게 들어오면</>, <><Y>2 dB</Y> 작게 나가요</>)],
    [S6 + 9.6, cap(<><Y>비율</Y>을 키울수록</>, <><Y>게이트</Y>에 가까워져요</>)],
    [S7, cap(<><Y>말끝</Y>이 뚝뚝 끊기면</>, <>그 채널의 <Y>게이트 칸</Y>에서</>)],
    [S7 + 4.3, cap(<>모드를 <Y>익스팬더</Y>로</>, '바꾸고')],
    [S7 + 6.3, cap(<>비율은 <Y>1:2</Y>부터</>, '시작해 보세요')],
    [S7 + 9.0, cap('리허설 때 가장 작게 말한', <><Y>말끝</Y>이 남는지 들어 보세요</>)],
    [S8, cap('게이트는 문턱 아래 소리를', <><Y>한 번에</Y> 줄이고</>)],
    [S8 + 3.45, cap('익스팬더는 작아진 만큼', <><Y>조금씩</Y> 줄여요</>)],
    [S9, cap('궁금한 주제가 있으면', <><Y>댓글</Y>로 남겨 주세요</>)],
  ]);

  const panelOut = tween(t, S9 + 0.1, 0.35, 0, 1, 'power2.in');
  const titleOut = tween(t, S9 + 2.7, 0.3, 0, 1);
  const endIn = tween(t, S9 + 2.9, 0.35, 0, 1);
  const wipes = [S6, S7, S8];

  return (
    <div className="ep aa e25" ref={scope}>
      <Defs />

      {/* 제목: 불빛 점 + 라벨 + 흰 질문, 익스팬더 노랑. 말끝이 잘리는 동안 점이 빨강 */}
      <div id="title" style={{opacity: 1 - titleOut}}>
        <div className="lab">
          <span id="tdot" style={{background: red ? '#f0443c' : '#ffbe1a'}} />
          {lab}
        </div>
        <div className="q">
          게이트, <span className="u">익스팬더</span> 뭐가 달라요?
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
              {wipes.map((T) => (
                <Wipe key={T} t={t} T={T} />
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* s9: 판이 걷히고 바탕 위 딱지 → 끝 화면(뮤와 계정 이름, 사이트 주소 없음) */}
      <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920" style={{opacity: 1 - titleOut}}>
        <Tag x={222} y={780 + 6 * Math.sin(2 * Math.PI * 0.6 * (t - S9))} s="궁금한 주제를 댓글로 알려 주세요" kind="yellow" size={40} sc={t < S9 ? 0 : pop(t, S9 + 0.2)} />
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
