import React from 'react';
import {tween} from '../../shared/motion';
import {Badge, Check, clamp01, fade, Finger, GRN, INK, kf, LBL, lerp, life, M1, M2, M3, Name, pop, RED, Ring, Speaker, Stand, Tag, Txt, YEL, type P, type Rect} from './Draw';
import {Knob} from './Panel';

// 18 판 안의 그림 셋: B 채널과 문(s2·s4~s7) · A 위에서 본 드럼 세트(s3) · C 목소리 마이크(s8, B의 입구와 파형만 바뀐다).
// 모든 상태(문, 불, 문턱 선, 손잡이, 재생 선)는 시각 t와 장면 시작 S의 식이다.
// 파형 칸은 「소리 크기」 그림이다(아래가 0, 위가 큼). 실제 파형이 아니라 크기의 겉모양(엔벨로프)을 어림으로 그린다.
// 게이트는 그 자리의 크기 L이 문턱 T를 넘으면 열고(그대로), 못 넘으면 닫는다(L × g, g = 레인지가 남기는 몫).

export const PANEL: Rect = [60, 400, 960, 880];
const GRAY = '#9aa0a8';
const RAW = '#d3d9e0';

// ---------- B 배치 ----------
export const ROW2 = 840; // s2: 파형 칸이 없어서 길 줄을 판 가운데에
export const ROW = 560; // s4~: 위 줄
export const SRC_X = 205;
export const DOOR = {x: 420, w: 180, h: 210};
const LAMP_X = 645;
const SPK = {x: 790, w: 150, h: 220};
const BOX_TOP = 735;
const BOX_X = 100;
const BOX_W = 880;
const X0 = 135;
const W = 810;
export const doorRect = (row: number): Rect => [DOOR.x, row - DOOR.h / 2, DOOR.w, DOOR.h];
export const doorCenter = (row: number): P => [DOOR.x + DOOR.w / 2, row];

// ---------- 소리 크기 모양 ----------
// 탐 봉우리 셋(셋째는 일부러 작다: s6에서 잘리고 s7에서 「가장 작게 친 탐」), 사이의 블리드 혹 다섯(왼쪽부터 조금씩 커서 s7에 하나씩 닫힌다)
const PEAKS: [number, number][] = [[0.1, 1.0], [0.42, 0.92], [0.76, 0.55]];
const BLEED: [number, number][] = [[0.22, 0.2], [0.3, 0.23], [0.55, 0.26], [0.63, 0.29], [0.9, 0.32]];
const FLOOR = 0.05;
export const T_GOOD = 0.42;
export const T_LOW = 0.04;
export const T_HIGH = 0.68;
const tomAt = (u: number) => PEAKS.reduce((m, [p, a]) => Math.max(m, u < p ? a * Math.exp(-(((p - u) / 0.008) ** 2)) : a * Math.exp(-(u - p) / 0.055)), 0);
const bleedAt = (u: number) => BLEED.reduce((m, [p, a]) => Math.max(m, a * Math.exp(-(((u - p) / 0.02) ** 2))), FLOOR + 0.012 * Math.sin(u * 140));
// 목소리: 「감 사 합 니 다」 다섯 음절, 마지막 「다」가 작다
const SYL: [number, number, number, string][] = [[0.05, 0.2, 0.82, '감'], [0.24, 0.39, 0.7, '사'], [0.43, 0.58, 0.78, '합'], [0.62, 0.77, 0.66, '니'], [0.81, 0.94, 0.34, '다']];
const speechAt = (u: number) => SYL.reduce((m, [a, b, h]) => (u > a && u < b ? Math.max(m, h * Math.sin((Math.PI * (u - a)) / (b - a)) ** 0.5) : m), 0.025);

type Mode = 'drum' | 'speech';
const levelAt = (mode: Mode, u: number) => (mode === 'drum' ? Math.max(tomAt(u), bleedAt(u)) : speechAt(u));
const mainAt = (mode: Mode, u: number) => (mode === 'drum' ? tomAt(u) > bleedAt(u) : speechAt(u) > 0.08);
/** 그 자리에서 문이 열려 있나 */
export const openAt = (mode: Mode, u: number, T: number) => levelAt(mode, u) > T;

/** THRESHOLD 손잡이 LED 칸 ↔ 문턱 T, 레인지 손잡이 LED 칸 ↔ 남기는 몫 g */
export const thrLit = (T: number) => Math.round(1 + (T / 0.75) * 13);
export const rangeG = (lit: number) => 0.45 * clamp01((15 - lit) / 10);

// ---------- 파형 칸 ----------
type WaveS = {mode: Mode; bottom: number; T: number; g: number; proc: number; reveal: number; redZone: [number, number] | null; thr: number; play: number | null; playOp: number; op: number; tagT?: React.ReactNode};
const wGeom = (bottom: number) => {
  const base = bottom - 34;
  return {base, H: base - (BOX_TOP + 42)};
};
export const thrY = (bottom: number, T: number) => {
  const {base, H} = wGeom(bottom);
  return base - T * H;
};
export const waveXY = (bottom: number, u: number, v: number): P => {
  const {base, H} = wGeom(bottom);
  return [X0 + u * W, base - v * H];
};

const Wave: React.FC<WaveS> = ({mode, bottom, T, g, proc, reveal, redZone, thr, play, playOp, op}) => {
  if (op <= 0) return null;
  const {base, H} = wGeom(bottom);
  const N = 220;
  type Smp = {x: number; y: number; ly: number; k: 'raw' | 'open' | 'closed' | 'red'};
  const smp: Smp[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    if (u > reveal) break;
    const L = levelAt(mode, u);
    let k: Smp['k'] = 'raw';
    let h = L;
    if (u <= proc) {
      const open = L > T;
      k = open ? 'open' : redZone && u >= redZone[0] && u <= redZone[1] && mainAt(mode, u) ? 'red' : 'closed';
      h = open ? L : L * g;
    }
    smp.push({x: X0 + u * W, y: base - h * H, ly: base - L * H, k});
  }
  // 같은 상태가 이어지는 토막마다 바닥에서 채운다
  const runs: Smp[][] = [];
  for (const s of smp) {
    const last = runs[runs.length - 1];
    if (last && last[0].k === s.k) last.push(s);
    else runs.push(last ? [last[last.length - 1], s].map((q, j) => (j === 0 ? {...q, k: s.k} : q)) : [s]);
  }
  const fill = {raw: RAW, open: GRN, closed: GRAY, red: RED};
  const pl = (a: Smp[], key: 'y' | 'ly') => a.map((q) => `${q.x.toFixed(1)},${q[key].toFixed(1)}`).join(' ');
  return (
    <g opacity={op}>
      <rect x={BOX_X} y={BOX_TOP} width={BOX_W} height={bottom - BOX_TOP} rx={22} fill="#f5f6f8" stroke="#dfe3e8" strokeWidth={2} />
      <Txt x={BOX_X + 22} y={BOX_TOP + 34} s="소리 크기" size={24} fill={LBL} />
      <Txt x={BOX_X + BOX_W - 22} y={bottom - 10} s="시간 →" size={22} fill={LBL} anchor="end" />
      <line x1={X0 - 10} y1={base} x2={X0 + W + 10} y2={base} stroke="#b5bcc4" strokeWidth={3} />
      {runs.map((r, i) =>
        r.length < 2 ? null : (
          <polygon key={i} points={`${r[0].x.toFixed(1)},${base} ${pl(r, 'y')} ${r[r.length - 1].x.toFixed(1)},${base}`} fill={fill[r[r.length - 1].k]} opacity={r[r.length - 1].k === 'raw' ? 1 : 0.92} />
        ),
      )}
      {/* 줄어든 곳은 원래 겉모양을 연한 점선으로 남긴다 */}
      {runs.map((r, i) =>
        (r[r.length - 1].k === 'closed' || r[r.length - 1].k === 'red') && g < 0.999 && r.length > 1 ? (
          <polyline key={`g${i}`} points={pl(r, 'ly')} fill="none" stroke="#8d959f" strokeWidth={2.5} strokeDasharray="6 7" />
        ) : null,
      )}
      {smp.length > 1 ? <polyline points={pl(smp, 'y')} fill="none" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" /> : null}
      {mode === 'speech'
        ? SYL.map(([a, b, , s]) => (a + b) / 2 <= reveal + 0.02 ? <Txt key={s} x={X0 + ((a + b) / 2) * W} y={base + 28} s={s} size={26} w={800} fill={LBL} anchor="middle" /> : null)
        : null}
      {/* 문턱 선(스레시홀드): 빨간 점선, 왼쪽부터 그어진다 */}
      {thr > 0 ? <line x1={X0 - 16} y1={base - T * H} x2={X0 - 16 + (W + 32) * thr} y2={base - T * H} stroke={RED} strokeWidth={6} strokeDasharray="20 12" strokeLinecap="round" /> : null}
      {play !== null && playOp > 0 ? <line x1={X0 + play * W} y1={BOX_TOP + 14} x2={X0 + play * W} y2={base + 6} stroke={YEL} strokeWidth={8} strokeLinecap="round" opacity={playOp} /> : null}
    </g>
  );
};

// ---------- 위 줄의 물건 ----------
/** 문(게이트): 문틀 + 두 짝. open 0~1에 두 짝이 양옆으로 접힌다 */
const Door: React.FC<{row: number; open: number}> = ({row, open}) => {
  const [x, y, w, h] = doorRect(row);
  const lw = (w / 2 - 10) * (1 - 0.82 * open);
  return (
    <g>
      <g className="s2">
        <rect x={x} y={y} width={w} height={h} rx={10} fill="#3a3f45" stroke={INK} strokeWidth={3} />
      </g>
      <rect x={x + 10} y={y + 10} width={w - 20} height={h - 10} fill={open > 0.5 ? '#e9f7ef' : '#f3f4f6'} />
      <rect x={x + 10} y={y + 10} width={lw} height={h - 10} fill={M1} stroke={INK} strokeWidth={3} />
      <rect x={x + w - 10 - lw} y={y + 10} width={lw} height={h - 10} fill={M1} stroke={INK} strokeWidth={3} />
      {lw > 30 ? (
        <>
          <rect x={x + 10 + lw - 18} y={row - 18} width={8} height={36} rx={3} fill={M3} stroke={INK} strokeWidth={2} />
          <rect x={x + w - 10 - lw + 10} y={row - 18} width={8} height={36} rx={3} fill={M3} stroke={INK} strokeWidth={2} />
        </>
      ) : null}
    </g>
  );
};
const Lamp: React.FC<{row: number; open: boolean}> = ({row, open}) => (
  <g>
    <circle cx={LAMP_X} cy={row - 78} r={34} fill={open ? GRN : RED} opacity={0.22} />
    <circle cx={LAMP_X} cy={row - 78} r={22} fill={open ? GRN : RED} stroke={INK} strokeWidth={3} />
  </g>
);
/** s2의 입구: 채널로 들어오는 소리(선 끝 + 물결 표시) */
const SrcGeneric: React.FC<{row: number; op: number}> = ({row, op}) => (
  <g opacity={op}>
    <g className="s2">
      <rect x={SRC_X - 95} y={row - 75} width={190} height={150} rx={22} fill={M1} stroke={INK} strokeWidth={3} />
    </g>
    <path d={`M${SRC_X - 62} ${row} q16 -44 32 0 t32 0 t32 0 t32 0`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);
/** s4~s7의 입구: 탐(옆에서 본 북) + 테에 단 마이크 */
const SrcTom: React.FC<{row: number; op: number}> = ({row, op}) => (
  <g opacity={op}>
    <g className="s2">
      <rect x={SRC_X - 100} y={row - 20} width={150} height={100} rx={8} fill="#e4e8ec" stroke={INK} strokeWidth={3} />
      <ellipse cx={SRC_X - 25} cy={row - 20} rx={75} ry={20} fill="#f6f2e8" stroke={INK} strokeWidth={3} />
      <rect x={SRC_X - 100} y={row + 74} width={150} height={10} rx={4} fill={M3} stroke={INK} strokeWidth={2} />
    </g>
    {/* 마이크: 테 위에서 북 가죽을 내려다본다 */}
    <g className="s2" transform={`translate(${SRC_X + 40} ${row - 70}) rotate(-35)`}>
      <rect x={-14} y={-10} width={28} height={110} rx={10} fill={M2} stroke={INK} strokeWidth={3} />
      <rect x={-20} y={-56} width={40} height={52} rx={14} fill="#5b6168" stroke={INK} strokeWidth={3} />
      <path d="M-14 -44 H14 M-14 -32 H14 M-14 -20 H14" stroke="#2a2e33" strokeWidth={3} />
    </g>
  </g>
);
/** s8의 입구: 스탠드에 꽂은 목소리 마이크 */
const SrcVoice: React.FC<{row: number; op: number}> = ({row, op}) => (
  <g opacity={op}>
    <Stand x={SRC_X} top={row - 20} bot={row + 46} />
    <g className="s2" transform={`translate(${SRC_X} ${row - 30}) rotate(-28) scale(0.75)`}>
      <path d="M-15 0 L-11 -70 L11 -70 L15 0 Z" fill={M2} stroke={INK} strokeWidth={3} />
      <circle cx={0} cy={-98} r={34} fill="#9aa0a8" stroke={INK} strokeWidth={3} />
      <path d="M-30 -98 H30 M0 -130 V-66 M-22 -120 L22 -76 M22 -120 L-22 -76" stroke="#6b7179" strokeWidth={2.5} />
    </g>
  </g>
);

/** s2의 소리 덩어리: 짧은 물결 한 묶음 */
const Packet: React.FC<{x: number; row: number; a: number; color: string; op: number}> = ({x, row, a, color, op}) => {
  if (op <= 0) return null;
  const d = Array.from({length: 49}, (_, k) => {
    const px = x - 66 + k * 2.75;
    const py = row - a * Math.sin((k / 48) * Math.PI * 6) * Math.sin((k / 48) * Math.PI);
    return `${k ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`;
  }).join(' ');
  return <path d={d} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={op} />;
};
/** 스피커에서 한 번 퍼지는 물결 */
const SpkRipple: React.FC<{row: number; u: number}> = ({row, u}) =>
  u <= 0 || u >= 1 ? null : (
    <path d={`M${SPK.x + SPK.w + 18 + 50 * u} ${row - 60 - 30 * u} q${30 + 20 * u} ${60 + 30 * u} 0 ${120 + 60 * u}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={1 - u} />
  );

// ---------- 손잡이 줄 ----------
const KNOB_C: P = [320, 1182];
/** 판 아래 손잡이 줄. kind: 레인지 손잡이(s5) / GATE 단추 + THRESHOLD 손잡이(s6·s7) */
const KnobRow: React.FC<{kind: 'range' | 'thr'; lit: number; show: number; label?: number}> = ({kind, lit, show, label = 1}) => {
  if (show <= 0) return null;
  const dy = (1 - show) * 140;
  return (
    <g opacity={Math.min(1, show * 1.5)} transform={`translate(0 ${dy})`}>
      {kind === 'thr' ? (
        <g>
          <g className="s3">
            <rect x={120} y={1150} width={92} height={64} rx={8} fill={YEL} stroke={INK} strokeWidth={3} />
          </g>
          <Txt x={166} y={1252} s="GATE" size={26} w={800} anchor="middle" />
        </g>
      ) : null}
      <g className="s3" transform={`translate(${KNOB_C[0]} ${KNOB_C[1]}) scale(1.45) translate(${-KNOB_C[0]} ${-KNOB_C[1]})`}>
        <circle cx={KNOB_C[0]} cy={KNOB_C[1]} r={50} fill="#2c3034" />
        <Knob x={KNOB_C[0]} y={KNOB_C[1]} r={47} lit={lit} />
      </g>
      {label > 0 ? (
        <g opacity={label}>
          <Txt x={420} y={1172} s={kind === 'thr' ? 'THRESHOLD' : '레인지'} size={34} w={800} />
          <Txt x={420} y={1214} s={kind === 'thr' ? '스레시홀드(문턱)' : '닫혔을 때 줄이는 양'} size={26} fill={LBL} />
        </g>
      ) : null}
    </g>
  );
};
export const KNOB_RING: Rect = [KNOB_C[0] - 82, KNOB_C[1] - 82, 164, 164];
export const BTN_RING: Rect = [106, 1136, 120, 92];

/** 손가락 하나: a초에 들어와(0.3초) b초에 빠진다. press 동안 그림자가 짧다 */
export function finger(t: number, a: number, b: number, x: number, y: number, ang: number, press: [number, number]) {
  if (t < a || t > b + 0.3) return null;
  const u = Math.min(tween(t, a, 0.3, 0, 1, 'power2.out'), tween(t, b, 0.3, 1, 0, 'power2.in'));
  const th = ((ang + 90) * Math.PI) / 180;
  const off = (1 - u) * 240;
  return <Finger x={x - Math.sin(th) * off} y={y + Math.cos(th) * off} ang={ang} press={t >= press[0] && t < press[1]} op={Math.min(1, u * 2)} />;
}

// ---------- 그림 B(그리고 C) ----------
/** 문턱 T(s4~s8). s4 처음은 T_GOOD */
export function thrAt(t: number, S: number[]) {
  const [, , , , , s6, s7] = S;
  return kf(t, T_GOOD, [
    [s6 + 1.5, 0.5, T_LOW],
    [s6 + 4.0, 0.6, T_HIGH],
    [s7 + 0.1, 0.6, 0],
    [s7 + 3.6, 3.2, T_GOOD, 'none'],
  ]);
}
/** 레인지 손잡이 LED 칸(5 = 조금만, 15 = 끝까지) */
export const rangeLitAt = (t: number, S: number[]) => kf(t, 5, [[S[4] + 5.1, 0.4, 15], [S[4] + 7.5, 0.4, 5]]);
/** 재생 선 자리(0~1) 또는 null, 옅기 */
function playAt(t: number, S: number[]): [number | null, number] {
  const [, , , s4, , , s7, s8] = S;
  const sweeps: [number, number, number, number][] = [
    [s4 + 7.7, s4 + 15.0, 0, 1],
    [s7 + 7.0, s7 + 11.6, 0, 0.9],
    [s8 + 2.4, s8 + 5.6, 0, 1],
  ];
  for (const [a, b, u0, u1] of sweeps) {
    if (t >= a && t < b + 0.4) return [lerp(u0, u1, clamp01((t - a) / (b - a))), fade(t, a, b + 0.4, 0.15)];
  }
  return [null, 0];
}

export const PicB: React.FC<{t: number; S: number[]}> = ({t, S}) => {
  const [, s2, s3, s4, s5, s6, s7, s8, s9] = S;
  const inS2 = t < s4 - 0.5; // s3(그림 A) 동안 B는 안 보이고, A로 넘어가는 동안은 s2 모습 그대로
  const row = inS2 ? ROW2 : ROW;
  const voice = t >= s8;
  const mode: Mode = voice ? 'speech' : 'drum';
  // 파형 칸 아래 끝: s4는 크게, 손잡이가 나오는 s5~s7은 줄이고, s8에서 다시 크게
  const bottom = kf(t, 1236, [[s5, 0.5, 1080], [s8 + 0.1, 0.5, 1236]]);
  const T = voice ? T_GOOD : thrAt(t, S);
  const rLit = rangeLitAt(t, S);
  const g = rangeG(rLit);
  const [play, playOp] = playAt(t, S);

  // 문이 열린 정도
  let open = 0;
  let packets: React.ReactNode = null;
  let ripple = 0;
  if (inS2) {
    const xs = kf(t, 300, [[s2 + 1.0, 2.9, 800, 'none']]);
    const xb = kf(t, 300, [[s2 + 5.4, 2.0, 800, 'none']]);
    const as = 26 * lerp(1, 0.3, clamp01((xs - DOOR.x) / DOOR.w));
    open = xb > DOOR.x - 60 && xb < DOOR.x + DOOR.w + 70 ? Math.min(tween(xb, DOOR.x - 60, 40, 0, 1), tween(xb, DOOR.x + DOOR.w + 30, 40, 1, 0)) : 0;
    packets = (
      <>
        <Packet x={xs} row={row} a={as} color="#8d959f" op={t >= s2 + 1.0 ? fade(t, s2 + 1.0, s2 + 4.1, 0.2) : 0} />
        <Packet x={xb} row={row} a={70} color={GRN} op={t >= s2 + 5.4 ? fade(t, s2 + 5.4, s2 + 7.45, 0.2) : 0} />
      </>
    );
    ripple = tween(t, s2 + 7.3, 0.8, 0, 1);
  } else if (play !== null && playOp > 0.5) {
    open = openAt(mode, play, T) ? 1 : 0;
  } else if (t >= s6 && t < s8) {
    open = T < 0.1 ? 1 : 0; // 문턱이 블리드 아래면 늘 열린 채
  }

  // 처리된 범위: s4 재생 선이 지나간 곳까지, 그 뒤는 전부. s8은 목소리 재생 선까지
  const proc = voice ? (t < s8 + 2.4 ? 0 : play ?? 1) : t < s4 + 7.7 ? 0 : t < s4 + 15.0 ? (play ?? 1) : 1;
  const reveal = voice ? tween(t, s8 + 0.6, 1.0, 0, 1) : tween(t, s4 + 0.5, 0.9, 0, 1);
  // 빨강은 「잘린 작은 소리」 한 곳에만: s6의 셋째 봉우리, s8의 마지막 음절
  const redZone: [number, number] | null = voice ? [0.8, 0.95] : t >= s6 + 4.0 && t < s7 + 0.1 ? [0.7, 0.98] : null;
  const thrDraw = voice ? 1 : tween(t, s4 + 1.2, 0.7, 0, 1);
  const waveOp = inS2 ? 0 : 1;

  // 손잡이 줄
  const rangeShow = t < s5 ? 0 : t < s6 ? tween(t, s5 + 0.1, 0.4, 0, 1, 'power2.out') : tween(t, s6, 0.3, 1, 0);
  const thrShow = t < s6 + 0.2 ? 0 : t < s8 ? tween(t, s6 + 0.2, 0.35, 0, 1, 'power2.out') : tween(t, s8, 0.3, 1, 0);
  const [sx] = [SRC_X];
  const srcRow = row;
  const fx = (u: number, v: number) => waveXY(bottom, u, v);
  const tyT = thrY(bottom, T);

  return (
    <g>
      {/* 길: 입구 → 문 → 메인 스피커 */}
      <path d={`M${sx + 95} ${row} H${DOOR.x} M${DOOR.x + DOOR.w} ${row} H${SPK.x}`} stroke="#3a3f45" strokeWidth={10} strokeLinecap="round" />
      <SrcGeneric row={srcRow} op={inS2 ? 1 : 0} />
      <SrcTom row={srcRow} op={inS2 ? 0 : voice ? 1 - tween(t, s8 + 0.1, 0.35, 0, 1) : 1} />
      <SrcVoice row={srcRow} op={voice ? tween(t, s8 + 0.2, 0.35, 0, 1) : 0} />
      <Door row={row} open={open} />
      <Lamp row={row} open={open > 0.5} />
      <Speaker x={SPK.x} y={row - SPK.h / 2} w={SPK.w} h={SPK.h} />
      <SpkRipple row={row} u={ripple} />
      {packets}
      <Name x={voice ? sx - 70 : sx} y={voice ? row + 140 : row + 122} s={inS2 ? '들어오는 소리' : voice ? '목소리 마이크' : '탐 마이크'} size={30} />
      <Name x={DOOR.x + DOOR.w / 2 - 66} y={row + 140} s="게이트(문)" size={30} />
      <Name x={SPK.x - 10} y={row + 140} s="메인 스피커" size={30} />

      <Wave mode={mode} bottom={bottom} T={T} g={g} proc={proc} reveal={reveal} redZone={redZone} thr={thrDraw} play={play} playOp={playOp} op={waveOp} />
      {/* 파형 칸 이름: 탐 봉우리, 블리드 */}
      {!inS2 && t < s5 ? (
        <g opacity={tween(t, s4 + 1.2, 0.3, 0, 1)}>
          <Txt x={fx(0.1, 1)[0] + 26} y={fx(0.1, 0.86)[1]} s="탐" size={30} w={800} />
          <Txt x={fx(0.26, 0.3)[0]} y={fx(0.26, 0.3)[1] - 14} s="블리드" size={26} w={700} fill={LBL} anchor="middle" />
        </g>
      ) : null}

      <KnobRow kind="range" lit={Math.round(rLit)} show={rangeShow} label={1 - tween(t, s5 + 3.0, 0.2, 0, 1)} />
      <KnobRow kind="thr" lit={thrLit(T)} show={thrShow} />

      {/* ---- 딱지 ---- */}
      {/* s2 */}
      <Tag x={290} y={row + 190} s="작으면 닫고 · 크면 열고" kind="ink" size={36} sc={inS2 ? life(t, s2 + 6.4, s3 + 0.3) : 0} />
      {/* s4 */}
      <Tag x={590} y={thrY(bottom, T_GOOD) - 76} s="스레시홀드 = 문턱" kind="red" size={32} sc={t < s5 ? life(t, s4 + 6.0, s5) : 0} />
      {/* s5 */}
      <Tag x={420} y={1146} s="레인지 = 얼마나 줄일지" kind="ink" size={32} sc={t >= s5 && t < s6 ? life(t, s5 + 3.2, s6) : 0} />
      <Tag x={fx(0.15, 0.5)[0]} y={fx(0.15, 0.5)[1] - 10} s="뚝 끊김" kind="red" size={30} sc={t >= s5 && t < s6 ? life(t, s5 + 6.3, s5 + 7.5) : 0} />
      <Tag x={fx(0.15, 0.5)[0]} y={fx(0.15, 0.5)[1] - 10} s="자연스러움" kind="green" size={30} sc={t >= s5 && t < s6 ? life(t, s5 + 9.2, s6) : 0} />
      {/* s6 */}
      <Tag x={fx(0.55, 0.3)[0] - 110} y={fx(0.55, 0.3)[1] - 80} s="블리드에도 열림" kind="red" size={30} sc={t >= s6 && t < s7 ? life(t, s6 + 2.3, s6 + 3.95) : 0} />
      <Tag x={fx(0.76, 0.55)[0] - 150} y={tyT - 74} s="작은 탐까지 잘림" kind="red" size={30} sc={t >= s6 && t < s7 ? life(t, s6 + 5.2, s7 + 0.2) : 0} />
      {/* s7 */}
      <Tag x={700} y={BOX_TOP + 16} s="주일 리허설" kind="ink" size={30} sc={t >= s7 && t < s8 ? life(t, s7 + 0.3, s7 + 6.9) : 0} />
      <Ring r={BTN_RING} op={t >= s7 && t < s8 ? fade(t, s7 + 1.9, s7 + 3.0, 0.15) : 0} />
      {finger(t, s7 + 2.9, s7 + 6.95, KNOB_C[0] + 40, KNOB_C[1] + 40, -50, [s7 + 3.5, s7 + 6.9])}
      {t >= s7 && t < s8 ? (
        <>
          <Badge x={fx(0.27, 0.6)[0]} y={fx(0.27, 0.6)[1]} n={1} r={34} sc={pop(t, s7 + 8.2)} />
          <Check x={fx(0.27, 0.6)[0] + 70} y={fx(0.27, 0.6)[1]} r={28} sc={pop(t, s7 + 8.45)} />
          <Badge x={fx(0.76, 0.55)[0] + 70} y={fx(0.76, 0.55)[1] - 20} n={2} r={34} sc={pop(t, s7 + 10.9)} />
          <Check x={fx(0.76, 0.55)[0] + 140} y={fx(0.76, 0.55)[1] - 20} r={28} sc={pop(t, s7 + 11.15)} />
        </>
      ) : null}
      <Ring r={KNOB_RING} op={t >= s7 && t < s8 ? fade(t, s7 + 12.2, s8, 0.15) : 0} />
      {/* s8 */}
      <Tag x={fx(0.875, 0.34)[0] - 210} y={tyT - 80} s="말끝 잘림" kind="red" size={30} sc={voice && t < s9 ? life(t, s8 + 5.2, s8 + 6.0) : 0} />
      <Tag x={fx(0.875, 0.34)[0] - 260} y={tyT - 80} s="목소리는 조심" kind="ink" size={30} sc={voice && t < s9 ? life(t, s8 + 6.0, s9 + 0.3) : 0} />
    </g>
  );
};

// ---------- 그림 A: 위에서 본 드럼 세트 ----------
export const A_MIC: P = [565, 585];
const TOM: P = [540, 700];
const SNARE: P = [295, 905];
const CYM: P = [805, 860];
const METER = {x: 112, y: 520, w: 46, h: 250};
/** 한 번 퍼지는 물결(원) */
const Rip: React.FC<{c: P; r0: number; r1: number; u: number; color: string}> = ({c, r0, r1, u, color}) =>
  u <= 0 || u >= 1 ? null : <circle cx={c[0]} cy={c[1]} r={lerp(r0, r1, u)} fill="none" stroke={color} strokeWidth={9} opacity={(1 - u) * 0.95} />;
const Head: React.FC<{c: P; r: number}> = ({c, r}) => (
  <g className="s2">
    <circle cx={c[0]} cy={c[1]} r={r} fill={M2} stroke={INK} strokeWidth={3} />
    <circle cx={c[0]} cy={c[1]} r={r - 12} fill="#f6f2e8" stroke={INK} strokeWidth={2.5} />
  </g>
);
const Label2: React.FC<{c: P; a: string; b: string; dy?: number}> = ({c, a, b, dy = 0}) => (
  <g>
    <Txt x={c[0]} y={c[1] + dy} s={a} size={32} w={800} anchor="middle" />
    <Txt x={c[0]} y={c[1] + dy + 34} s={b} size={24} fill={LBL} anchor="middle" />
  </g>
);

export const PicA: React.FC<{t: number; S: number[]}> = ({t, S}) => {
  const [, , s3, s4] = S;
  const fan = tween(t, s3 + 0.45, 0.45, 0, 1, 'back.out(1.6)');
  // 물결: [소리 나는 자리, 시작(장면 안 초), 색]. 한 번에 하나
  const hits: [P, number, boolean][] = [
    [TOM, 0.6, true],
    [SNARE, 2.15, false],
    [CYM, 2.9, false],
    [SNARE, 5.0, false],
    [CYM, 6.2, false],
  ];
  // 탐 채널 미터: 물결이 마이크에 닿는 순간 튄다(탐 = 초록, 블리드 = 회색)
  let lvl = 0;
  let tomLit = false;
  for (const [c, at, tom] of hits) {
    const arrive = s3 + at + (tom ? 0.25 : 0.45);
    if (t >= arrive) {
      const v = (tom ? 0.92 : 0.34) * Math.exp(-(t - arrive) / 0.4) * Math.min(1, (t - arrive) / 0.06);
      if (v > lvl) {
        lvl = v;
        tomLit = tom;
      }
    }
  }
  const fanPath = (() => {
    const R = 470;
    const a0 = (90 - 62) * (Math.PI / 180);
    const a1 = (90 + 62) * (Math.PI / 180);
    const [mx, my] = A_MIC;
    return `M${mx} ${my} L${mx + R * Math.cos(a0)} ${my + R * Math.sin(a0)} A${R} ${R} 0 0 1 ${mx + R * Math.cos(a1)} ${my + R * Math.sin(a1)} Z`;
  })();
  return (
    <g>
      {/* 킥(옆으로 누운 큰북, 위에서 보면 긴 네모) */}
      <g className="s2">
        <rect x={440} y={800} width={200} height={360} rx={26} fill="#e4e8ec" stroke={INK} strokeWidth={3} />
        <rect x={440} y={800} width={200} height={26} rx={10} fill={M3} stroke={INK} strokeWidth={2.5} />
        <rect x={440} y={1134} width={200} height={26} rx={10} fill={M3} stroke={INK} strokeWidth={2.5} />
      </g>
      <Label2 c={[540, 1020]} a="킥" b="발로 치는 큰북" />
      {/* 심벌(쇠 접시) */}
      <g className="s2">
        <circle cx={CYM[0]} cy={CYM[1]} r={130} fill="#d9c47e" stroke={INK} strokeWidth={3} />
        <circle cx={CYM[0]} cy={CYM[1]} r={95} fill="none" stroke="#b9a35c" strokeWidth={3} />
        <circle cx={CYM[0]} cy={CYM[1]} r={60} fill="none" stroke="#b9a35c" strokeWidth={3} />
        <circle cx={CYM[0]} cy={CYM[1]} r={24} fill="#c7b06a" stroke={INK} strokeWidth={2.5} />
      </g>
      <Label2 c={[CYM[0], CYM[1] + 168]} a="심벌" b="쇠 접시" />
      <Head c={SNARE} r={108} />
      <Label2 c={SNARE} a="스네어" b="작은북" dy={-4} />
      <Head c={TOM} r={104} />
      <Label2 c={[TOM[0] - 10, TOM[1] + 18]} a="탐" b="둥 울리는 북" />

      {/* 탐 마이크가 받는 범위(옅은 노란 부채꼴) */}
      {fan > 0 ? (
        <g transform={`translate(${A_MIC[0]} ${A_MIC[1]}) scale(${fan}) translate(${-A_MIC[0]} ${-A_MIC[1]})`}>
          <path d={fanPath} fill={YEL} opacity={0.2} />
          <path d={fanPath} fill="none" stroke={YEL} strokeWidth={5} strokeDasharray="16 10" />
        </g>
      ) : null}

      {hits.map(([c, at, tom], i) => (
        <Rip key={i} c={c} r0={tom ? 90 : 100} r1={tom ? 190 : 330} u={tween(t, s3 + at, tom ? 0.7 : 0.95, 0, 1, 'power1.out')} color={tom ? GRN : '#7d848d'} />
      ))}

      {/* 마이크(테에 물린 몸통이 북 가죽을 내려다본다)와 탐 채널로 가는 선 */}
      <path d={`M${A_MIC[0] + 40} ${A_MIC[1] - 100} C 640 430, 300 440, ${METER.x + METER.w / 2} ${METER.y - 10}`} fill="none" stroke="#3a3f45" strokeWidth={7} strokeLinecap="round" />
      <g className="s2" transform={`translate(${A_MIC[0]} ${A_MIC[1]}) rotate(-20)`}>
        <rect x={-14} y={-118} width={28} height={92} rx={10} fill={M2} stroke={INK} strokeWidth={3} />
        <rect x={-20} y={-34} width={40} height={50} rx={14} fill="#5b6168" stroke={INK} strokeWidth={3} />
        <path d="M-14 -22 H14 M-14 -10 H14 M-14 2 H14" stroke="#2a2e33" strokeWidth={3} />
      </g>
      <Txt x={A_MIC[0] + 52} y={A_MIC[1] - 70} s="탐 마이크" size={30} w={800} />

      {/* 탐 채널 미터 */}
      <Txt x={METER.x - 4} y={METER.y - 22} s="탐 채널" size={26} w={800} />
      <rect x={METER.x} y={METER.y} width={METER.w} height={METER.h} rx={8} fill="#2c3034" stroke={INK} strokeWidth={3} />
      {Array.from({length: 10}, (_, i) => {
        const on = lvl * 10 > i + 0.3;
        return (
          <rect key={i} x={METER.x + 8} y={METER.y + METER.h - 10 - (i + 1) * 23} width={METER.w - 16} height={17} rx={3} fill={on ? (tomLit ? GRN : '#c9ced5') : '#41464c'} />
        );
      })}

      {/* 딱지 */}
      <Tag x={TOM[0] + 120} y={TOM[1] - 30} s="탐은 쉬는 중" kind="ink" size={30} sc={life(t, s3 + 4.9, s3 + 7.8)} />
      <Tag x={300} y={1192} s="블리드 = 섞여 든 소리" kind="ink" size={34} sc={life(t, s3 + 7.9, s4 + 0.3)} />
    </g>
  );
};

/** S(실물 패널)로 돌아가기 전 B의 문 자리 */
export const doorRing = (row: number): Rect => {
  const [x, y, w, h] = doorRect(row);
  return [x - 14, y - 14, w + 28, h + 28];
};
