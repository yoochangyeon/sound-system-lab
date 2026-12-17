import React from 'react';
import {INK, LBL, M1, M2, M3, RED, Txt, YEL, type Rect} from '../18-noise-gate/Draw';
import {Knob} from '../18-noise-gate/Panel';
import {project, type Cam, type V3} from './Church3Dnc';
import {gate, IN, N, THR, U_HIT, U_SNARE, type GP} from './Gate';

// 25 그림 부품: 파형 칸(Wave)과 「문 열림」 띠(Band)는 Gate.ts의 실제 계산으로 그린다. 보는 창(win: [u0, u1])을 바꾸면
// 같은 소리의 첫머리(A)·울림 끝(H)·전체(R)가 된다. 손잡이 상자(KnobBox), 게이트 칸(PicK), 문(Door), 3D 덧그림(Hit·Arc·Lead).
// 좌표는 1080×1920 화면 좌표. 흰 판은 x 60~1020, y 400~1280.

export const GRN = '#14c476';
const DARK = '#2b2e33';
export type Win = [number, number];

/** dB → 칸 높이의 몫 */
const hOf = (db: number) => Math.min(1, Math.max(0, (db + 56) / 54));
/** 탐 울림의 겹(파형이 출렁여 보이게). 소리 크기 계산과 상관없는 그림 모양이다 */
const lobe = (u: number) => (u < U_HIT ? 1 : 0.7 + 0.3 * Math.abs(Math.cos((Math.PI * (u - U_HIT)) / 0.024)));
const xOf = (r: Rect, w: Win, u: number) => r[0] + ((u - w[0]) / (w[1] - w[0])) * r[2];
const range = (w: Win, upto = 1) => {
  const i0 = Math.max(0, Math.floor(w[0] * N));
  const i1 = Math.min(N, Math.ceil(Math.min(w[1], upto) * N));
  return [i0, i1] as const;
};

export type WaveProps = {
  r: Rect;
  win: Win;
  /** 게이트 설정. null이면 처리 전 소리 */
  g: GP | null;
  /** 처리 전 겉모양(회색 점선)을 보이는 정도 */
  ghost?: number;
  /** 문턱 선을 보이는 정도 */
  thr?: number;
  play?: number | null;
  /** 이 자리(u)까지만 그린다(3D 띠의 재생 선) */
  reveal?: number;
  op?: number;
  bg?: boolean;
  /** 파형 색(커버는 흰색) */
  ink?: string;
};
export const Wave: React.FC<WaveProps> = ({r, win, g, ghost = 1, thr = 0, play = null, reveal = 1, op = 1, bg = true, ink = DARK}) => {
  if (op <= 0) return null;
  const [x, y, w, h] = r;
  const mid = y + h / 2;
  const A = h / 2 - 12;
  const out = g ? gate(g).out : IN;
  const [i0, i1] = range(win, reveal);
  const top: string[] = [];
  const bot: string[] = [];
  const gt: string[] = [];
  const gb: string[] = [];
  for (let i = i0; i <= i1; i++) {
    const u = i / N;
    const px = xOf(r, win, u).toFixed(1);
    const a = hOf(out[i]) * A * lobe(u);
    top.push(`${px},${(mid - a).toFixed(1)}`);
    bot.push(`${px},${(mid + a).toFixed(1)}`);
  }
  // 처리 전 겉모양(점선)은 재생 선과 상관없이 창 전체에
  const [j0, j1] = range(win);
  for (let i = j0; i <= j1; i++) {
    const u = i / N;
    const px = xOf(r, win, u).toFixed(1);
    const ga = hOf(IN[i]) * A * lobe(u);
    gt.push(`${px},${(mid - ga).toFixed(1)}`);
    gb.push(`${px},${(mid + ga).toFixed(1)}`);
  }
  const ty = hOf(THR) * A;
  const clipId = `wv${Math.round(x)}${Math.round(y)}${Math.round(w)}`;
  return (
    <g opacity={op}>
      {bg ? <rect x={x} y={y} width={w} height={h} rx={18} fill="#f3f4f2" stroke="#d6d8d4" strokeWidth={2} /> : null}
      <clipPath id={clipId}>
        <rect x={x} y={y} width={w} height={h} rx={18} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        {bg ? <line x1={x + 8} y1={mid} x2={x + w - 8} y2={mid} stroke="#c9ced4" strokeWidth={2} /> : null}
        {g && ghost > 0 ? (
          <g fill="none" stroke="#8d959f" strokeWidth={3} strokeDasharray="9 7" opacity={ghost}>
            <polyline points={gt.join(' ')} />
            <polyline points={gb.join(' ')} />
          </g>
        ) : null}
        {top.length > 1 ? <polygon points={top.concat(bot.reverse()).join(' ')} fill={ink} /> : null}
        {thr > 0 ? (
          <g stroke={RED} strokeWidth={4} strokeDasharray="14 10" opacity={thr}>
            <line x1={x + 8} y1={mid - ty} x2={x + w - 8} y2={mid - ty} />
            <line x1={x + 8} y1={mid + ty} x2={x + w - 8} y2={mid + ty} />
          </g>
        ) : null}
        {play !== null && play >= win[0] && play <= win[1] ? (
          <g>
            <line x1={xOf(r, win, play)} y1={y + 6} x2={xOf(r, win, play)} y2={y + h - 6} stroke={INK} strokeWidth={10} strokeLinecap="round" />
            <line x1={xOf(r, win, play)} y1={y + 6} x2={xOf(r, win, play)} y2={y + h - 6} stroke={YEL} strokeWidth={5} strokeLinecap="round" />
          </g>
        ) : null}
      </g>
    </g>
  );
};
/** 파형 칸 안에서 u 자리의 화면 x, 그 자리 처리 전 소리 윗끝 y */
export const waveAt = (r: Rect, win: Win, u: number): [number, number] => {
  const i = Math.round(Math.min(1, Math.max(0, u)) * N);
  return [xOf(r, win, u), r[1] + r[3] / 2 - hOf(IN[i]) * (r[3] / 2 - 12) * lobe(u)];
};
export const outAt = (r: Rect, win: Win, g: GP, u: number): [number, number] => {
  const i = Math.round(Math.min(1, Math.max(0, u)) * N);
  return [xOf(r, win, u), r[1] + r[3] / 2 - hOf(gate(g).out[i]) * (r[3] / 2 - 12) * lobe(u)];
};
/** 파형 칸 안 문턱 선(위쪽)의 y */
export const thrY = (r: Rect) => r[1] + r[3] / 2 - hOf(THR) * (r[3] / 2 - 12);
/** 새어 든 스네어 자리(u 0.9)에 세로 점선과 작은 이름 */
export const SnareMark: React.FC<{r: Rect; win?: Win}> = ({r, win = [0, 1]}) => {
  const x = xOf(r, win, U_SNARE);
  return (
    <g>
      <line x1={x} y1={r[1] + 8} x2={x} y2={r[1] + r[3] - 8} stroke="#6f7780" strokeWidth={3} strokeDasharray="8 7" />
      <text x={x - 8} y={r[1] + 30} fontSize={24} fontWeight={800} fill="#4b5058" textAnchor="end" stroke="#f3f4f2" strokeWidth={5} paintOrder="stroke">
        스네어
      </text>
    </g>
  );
};
export const openAt = (g: GP, u: number) => gate(g).open[Math.round(Math.min(1, Math.max(0, u)) * N)];

/** 괄호 하나: 띠 위 [u0, u1] 구간에 선과 이름. 폭이 좁으면 가운데에 최소 폭으로 */
const Bracket: React.FC<{r: Rect; win: Win; u0: number; u1: number; s: string; color: string; op: number; side?: -1 | 0 | 1; size?: number; onDark?: boolean}> = ({r, win, u0, u1, s, color, op, side = 0, size = 32, onDark}) => {
  if (op <= 0) return null;
  let a = xOf(r, win, u0);
  let b = xOf(r, win, u1);
  if (b - a < 44) {
    const c = (a + b) / 2;
    a = c - 22;
    b = c + 22;
  }
  const y = r[1] - 14;
  const tw = [...s].length * size * 0.97 + 10;
  // side: 이웃 괄호와 이름이 겹치지 않게 -1이면 가운데에서 왼쪽으로, 1이면 오른쪽으로 이름을 민다
  const tx = Math.min(Math.max((a + b) / 2 + (side * tw) / 2 + side * 4, r[0] + tw / 2), r[0] + r[2] - tw / 2);
  return (
    <g opacity={op}>
      <path d={`M${a} ${y + 10} V${y} H${b} V${y + 10}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <Txt x={tx} y={y - 14} s={s} size={size} w={800} fill={color === YEL && !onDark ? '#8a6200' : color} anchor="middle" />
    </g>
  );
};

export type BandProps = {r: Rect; win: Win; g: GP; reveal?: number; op?: number; br?: [number, number, number]; label?: string; dark?: {size: number; colors: [string, string, string]}};
/** 「문 열림」 띠: 흰 띠 안에 초록으로 문이 열린 정도(0~1). br: 어택·홀드·릴리즈 괄호를 보이는 정도 */
/** dark: 어두운 바탕(커버)용. 띠 바탕을 비우고 괄호 글자 크기·색을 준다 */
export const Band: React.FC<BandProps> = ({r, win, g, reveal = 1, op = 1, br = [0, 0, 0], label = '문 열림', dark}) => {
  if (op <= 0) return null;
  const [x, y, w, h] = r;
  const {open, marks} = gate(g);
  const [i0, i1] = range(win, reveal);
  const pts: string[] = [`${xOf(r, win, i0 / N).toFixed(1)},${y + h}`];
  for (let i = i0; i <= i1; i++) pts.push(`${xOf(r, win, i / N).toFixed(1)},${(y + h - open[i] * (h - 6)).toFixed(1)}`);
  pts.push(`${xOf(r, win, i1 / N).toFixed(1)},${y + h}`);
  const clipId = `bd${Math.round(x)}${Math.round(y)}${Math.round(w)}`;
  return (
    <g opacity={op}>
      <rect x={x} y={y} width={w} height={h} rx={12} fill={dark ? 'none' : '#f3f4f2'} stroke={dark ? 'none' : '#d6d8d4'} strokeWidth={2} />
      <clipPath id={clipId}>
        <rect x={x} y={y} width={w} height={h} rx={12} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <polygon points={pts.join(' ')} fill={GRN} />
      </g>
      {dark ? null : (
        <text x={x + 14} y={y + Math.min(h - 10, 30)} fontSize={22} fontWeight={800} fill={INK} stroke="#fff" strokeWidth={5} paintOrder="stroke" opacity={0.8}>
          {label}
        </text>
      )}
      <Bracket r={r} win={win} u0={marks.on} u1={marks.full} s="어택" color={dark ? dark.colors[0] : YEL} op={br[0]} size={dark?.size} onDark={!!dark} />
      <Bracket r={r} win={win} u0={marks.cross} u1={marks.holdEnd} s="홀드" color={dark ? dark.colors[1] : '#0a7548'} op={br[1]} side={-1} size={dark?.size} onDark={!!dark} />
      <Bracket r={r} win={win} u0={marks.holdEnd} u1={marks.shut} s="릴리즈" color={dark ? dark.colors[2] : INK} op={br[2]} side={1} size={dark?.size} onDark={!!dark} />
    </g>
  );
};

/** 손잡이 상자(먹색): 이름 + 손잡이 + 값 글자. lit = LED 칸(1~15) */
export const KnobBox: React.FC<{x: number; y: number; w?: number; name: string; lit: number; val: string; on?: boolean; dim?: number; op?: number}> = ({x, y, w = 230, name, lit, val, on, dim = 0, op = 1}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <g className="s2">
        <rect x={x} y={y} width={w} height={250} rx={26} fill={DARK} />
      </g>
      <g opacity={1 - 0.6 * dim}>
        <Txt x={x + w / 2} y={y + 46} s={name} size={32} w={800} fill="#fff" anchor="middle" />
        <g className="s3">
          <Knob x={x + w / 2} y={y + 120} r={58} lit={lit} />
        </g>
        <rect x={x + 22} y={y + 186} width={w - 44} height={48} rx={24} fill={on ? YEL : '#eef1f4'} />
        <Txt x={x + w / 2} y={y + 220} s={val} size={28} w={800} anchor="middle" />
      </g>
    </g>
  );

// ---- 그림 자리 ----
/** K 게이트 칸: 먹색 판 안에 손잡이 셋, 아래 미리 보기(띠 + 파형) */
export const K_PANEL: Rect = [100, 425, 860, 360];
export const K_BOX_X = [125, 425, 725];
export const K_BAND: Rect = [100, 838, 860, 58];
export const K_WAVE: Rect = [100, 910, 860, 320];
/** D·A·H·R 공통: 띠와 파형 */
export const BIG_BAND: Rect = [100, 650, 860, 70];
export const BIG_WAVE: Rect = [100, 734, 860, 496];
/** B: 위 줄(탐 마이크 → 문 → 메인 스피커)과 아래 파형 */
export const B_ROW = 560;
export const B_WAVE: Rect = [100, 760, 880, 470];
export const DOOR_B: Rect = [420, 455, 180, 210];
export const DOOR_D: Rect = [100, 430, 66, 92];
/** 3D 아래 띠(흰 바탕 + 띠 + 파형) */
export const LO_BAND: Rect = [100, 1066, 860, 44];
export const LO_WAVE: Rect = [100, 1118, 860, 140];
/** 3D 위 띠 */
export const HI_BAND: Rect = [100, 448, 860, 40];
export const HI_WAVE: Rect = [100, 498, 860, 136];
/** 손잡이 하나(A·H·R): 판 오른쪽 위 가로 상자. 카메라 밖(고정 층)에 둔다 */
export const ONE_BOX = {x: 610, y: 424};
export const KnobRow: React.FC<{x: number; y: number; name: string; lit: number; val: string; on?: boolean; op?: number}> = ({x, y, name, lit, val, on, op = 1}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <g className="s2">
        <rect x={x} y={y} width={360} height={140} rx={28} fill={DARK} />
      </g>
      <g className="s3">
        <Knob x={x + 72} y={y + 70} r={46} lit={lit} />
      </g>
      <Txt x={x + 140} y={y + 50} s={name} size={30} w={800} fill="#fff" />
      <rect x={x + 136} y={y + 72} width={204} height={46} rx={23} fill={on ? YEL : '#eef1f4'} />
      <Txt x={x + 238} y={y + 105} s={val} size={27} w={800} anchor="middle" />
    </g>
  );

export const PicKPanel: React.FC<{lits: [number, number, number]; vals: [string, string, string]; ring: number | null; ringOp: number; dim?: [number, number, number]; op?: number}> = ({lits, vals, ring, ringOp, dim = [0, 0, 0], op = 1}) => (
  <g opacity={op}>
    <g className="s2">
      <rect x={K_PANEL[0]} y={K_PANEL[1]} width={K_PANEL[2]} height={K_PANEL[3]} rx={30} fill="#1d2024" />
    </g>
    <Txt x={540} y={K_PANEL[1] + 52} s="탐 채널 · 게이트 칸" size={32} w={800} fill="#fff" anchor="middle" />
    {['어택', '홀드', '릴리즈'].map((nm, i) => (
      <KnobBox key={nm} x={K_BOX_X[i]} y={K_PANEL[1] + 90} name={nm} lit={lits[i]} val={vals[i]} on={ring === i && ringOp > 0.5} dim={dim[i]} />
    ))}
    {ring !== null && ringOp > 0 ? (
      <rect x={K_BOX_X[ring] - 10} y={K_PANEL[1] + 80} width={250} height={270} rx={32} fill="none" stroke={YEL} strokeWidth={9} opacity={ringOp} />
    ) : null}
    <Txt x={K_BAND[0]} y={K_BAND[1] - 16} s="미리 보기" size={28} w={700} fill={LBL} />
  </g>
);

/** 문(게이트): 문틀 + 두 짝. open 0~1에 두 짝이 양옆으로 접힌다(18편과 같은 모양) */
export const Door: React.FC<{r: Rect; open: number}> = ({r, open}) => {
  const [x, y, w, h] = r;
  const s = w / 180;
  const f = 10 * s;
  const lw = (w / 2 - f) * (1 - 0.82 * open);
  return (
    <g>
      <g className="s2">
        <rect x={x} y={y} width={w} height={h} rx={10 * s} fill="#3a3f45" stroke={INK} strokeWidth={3} />
      </g>
      <rect x={x + f} y={y + f} width={w - 2 * f} height={h - f} fill={open > 0.5 ? '#e9f7ef' : '#f3f4f6'} />
      <rect x={x + f} y={y + f} width={lw} height={h - f} fill={M1} stroke={INK} strokeWidth={3} />
      <rect x={x + w - f - lw} y={y + f} width={lw} height={h - f} fill={M1} stroke={INK} strokeWidth={3} />
      {lw > 30 * s ? (
        <>
          <rect x={x + f + lw - 18 * s} y={y + h / 2 - 18 * s} width={8 * s} height={36 * s} rx={3 * s} fill={M3} stroke={INK} strokeWidth={2} />
          <rect x={x + w - f - lw + 10 * s} y={y + h / 2 - 18 * s} width={8 * s} height={36 * s} rx={3 * s} fill={M3} stroke={INK} strokeWidth={2} />
        </>
      ) : null}
    </g>
  );
};
/** B의 입구: 탐(옆에서 본 북) + 테에 단 마이크(18편 그림 B와 같다) */
export const SrcTom: React.FC<{x: number; row: number}> = ({x, row}) => (
  <g>
    <g className="s2">
      <rect x={x - 100} y={row - 20} width={150} height={100} rx={8} fill="#e4e8ec" stroke={INK} strokeWidth={3} />
      <ellipse cx={x - 25} cy={row - 20} rx={75} ry={20} fill="#f6f2e8" stroke={INK} strokeWidth={3} />
      <rect x={x - 100} y={row + 74} width={150} height={10} rx={4} fill={M3} stroke={INK} strokeWidth={2} />
    </g>
    <g className="s2" transform={`translate(${x + 40} ${row - 70}) rotate(-35)`}>
      <rect x={-14} y={-10} width={28} height={110} rx={10} fill={M2} stroke={INK} strokeWidth={3} />
      <rect x={-20} y={-56} width={40} height={52} rx={14} fill="#5b6168" stroke={INK} strokeWidth={3} />
      <path d="M-14 -44 H14 M-14 -32 H14 M-14 -20 H14" stroke="#2a2e33" strokeWidth={3} />
    </g>
  </g>
);

// ---- 3D 덧그림 ----
/** 친 자리에서 한 번 퍼지는 호 셋(at초에 시작) */
export const Hit: React.FC<{cam: Cam; p: V3; t: number; at: number; tween: (t: number, a: number, d: number, f: number, to: number, e?: string) => number}> = ({cam, p, t, at, tween}) => {
  if (t < at || t > at + 0.9) return null;
  const [x, y] = project(cam, p);
  return (
    <g fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const u = tween(t, at + i * 0.1, 0.55, 0, 1, 'power1.out');
        const r = 50 + u * 80 + i * 24;
        return (
          <g key={i} opacity={(1 - u) * 0.9}>
            <path d={`M${x + r * 0.55} ${y - r * 0.6} A${r} ${r * 0.75} 0 0 1 ${x + r * 0.55} ${y + r * 0.35}`} />
            <path d={`M${x - r * 0.55} ${y - r * 0.6} A${r} ${r * 0.75} 0 0 0 ${x - r * 0.55} ${y + r * 0.35}`} />
          </g>
        );
      })}
    </g>
  );
};
/** 3D 점 둘 사이를 위로 휘는 점선(스네어에서 탐 마이크로). upto: 그어진 정도 */
export const Arc: React.FC<{cam: Cam; a: V3; b: V3; w: number; op: number; upto?: number}> = ({cam, a, b, w, op, upto = 1}) => {
  if (op <= 0 || upto <= 0) return null;
  const [x0, y0] = project(cam, a);
  const [x1, y1] = project(cam, b);
  const cx = (x0 + x1) / 2;
  const cy = Math.min(y0, y1) - 150;
  const pts: string[] = [];
  for (let i = 0; i <= 30; i++) {
    const u = (i / 30) * upto;
    pts.push(`${((1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x1).toFixed(1)},${((1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * y1).toFixed(1)}`);
  }
  return <polyline points={pts.join(' ')} fill="none" stroke="#6f7780" strokeWidth={w} strokeDasharray="16 12" strokeLinecap="round" opacity={op} />;
};
/** 딱지 모서리 a에서 3D 물건 b로 잇는 짧은 선(끝에 점) */
export const Lead: React.FC<{a: [number, number]; b: [number, number]; op: number}> = ({a, b, op}) =>
  op <= 0 ? null : (
    <g opacity={Math.min(1, op)}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#15171a" strokeWidth={5} strokeLinecap="round" />
      <circle cx={b[0]} cy={b[1]} r={9} fill="#ffbe1a" stroke="#15171a" strokeWidth={4} />
    </g>
  );
/** 3D 아래(또는 위) 흰 띠 바탕 */
export const BandBg: React.FC<{top: boolean; name: string; op: number}> = ({top, name, op}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <rect x={60} y={top ? 400 : 1020} width={960} height={top ? 250 : 260} fill="#fff" />
      <line x1={60} y1={top ? 650 : 1020} x2={1020} y2={top ? 650 : 1020} stroke="#d6d8d4" strokeWidth={2} />
      <Txt x={100} y={top ? 436 : 1054} s={name} size={24} w={700} fill={LBL} />
    </g>
  );
