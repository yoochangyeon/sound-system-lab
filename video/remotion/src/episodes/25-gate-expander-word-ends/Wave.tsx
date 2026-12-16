import React from 'react';
import {INK, RED, YEL, type Rect} from '../18-noise-gate/Draw';

// 25 말소리 파형 칸과 「줄이는 양」 막대. 파형은 계산한 모양이다(기획서 「화면 메모」):
// 음절 다섯(마지막이 가장 작고 꼬리가 길다) + 말이 끝난 뒤 새어 든 드럼 두 번. 크기는 dB로 계산하고 화면 높이로 바꾼다.
// 게이트: 문턱 아래로 내려가면 레인지(28 dB)만큼 짧은 시간에 줄인다(벽이 아주 짧은 비탈로 보인다, 이론 검토 #2).
// 익스팬더 1:2: 문턱 아래로 내려간 dB만큼 더 줄인다(레인지 안에서, #3·#4).

export const N = 480;
export const THR = -24;
export const RANGE = 28;
const SYL: [number, number][] = [[0.07, -8], [0.18, -7], [0.29, -9], [0.4, -8], [0.52, -11]];
/** 말끝 꼬리: 마지막 음절 뒤 0.55에서 −12 dB, 0.80에서 −44 dB(dB로 곧게) */
const TAIL: [number, number, number, number] = [0.55, -12, 0.8, -44];
// 드럼은 문턱보다 16·18 dB 작다(「훨씬 작은 드럼 소리」): 익스팬더가 말끝(문턱 바로 아래)보다 훨씬 많이 줄인다
const DRUMS: [number, number][] = [[0.86, -40], [0.95, -42]];

function inDbAt(u: number) {
  let db = -47;
  if (u > 0.02 && u < 0.56) {
    const fadeIn = Math.min(1, (u - 0.02) / 0.03);
    let s = -21.5;
    for (const [c, p] of SYL) s = Math.max(s, p - 12 * ((u - c) / 0.042) ** 2);
    db = Math.max(db, -47 + (s + 47) * fadeIn);
  }
  if (u >= TAIL[0]) db = Math.max(db, TAIL[1] + ((TAIL[3] - TAIL[1]) * (u - TAIL[0])) / (TAIL[2] - TAIL[0]));
  // 드럼 한 번: 짧게 솟고 둥글게 줄어든다(덩어리로 보이게)
  for (const [c, p] of DRUMS) {
    if (u >= c - 0.005 && u < c) db = Math.max(db, -48 + (p + 48) * ((u - c + 0.005) / 0.005));
    else if (u >= c) db = Math.max(db, p - 40 * ((u - c) / 0.05) ** 2);
  }
  return db;
}

const U = Array.from({length: N + 1}, (_, i) => i / N);
export const IN = U.map(inDbAt);
// 게이트: 문턱을 넘으면 바로 열리고, 못 넘으면 6칸(약 0.012) 동안 레인지까지 닫힌다
export const GATE_RED = (() => {
  const r: number[] = [];
  let cur = 0;
  for (const db of IN) {
    const target = db < THR ? RANGE : 0;
    cur = target > cur ? Math.min(target, cur + RANGE / 6) : target;
    r.push(cur);
  }
  return r;
})();
export const EXP_RED = IN.map((db) => (db < THR ? Math.min(RANGE, THR - db) : 0));
/** 말끝이 문턱을 지나는 자리(u) */
export const U_CROSS = U.find((u, i) => u > 0.5 && IN[i] < THR) ?? 0.64;
export const U_TAIL_END = TAIL[2];

export type Mode = 'raw' | 'gate' | 'exp';
const red = (mode: Mode, i: number) => (mode === 'gate' ? GATE_RED[i] : mode === 'exp' ? EXP_RED[i] : 0);
export const outDb = (mode: Mode, i: number) => IN[i] - red(mode, i);
export const redAt = (mode: Mode, u: number) => red(mode, Math.round(Math.min(1, Math.max(0, u)) * N));

/** dB → 칸 높이의 몫(0~1). 0 dB 가까이가 1 */
export const hOf = (db: number) => Math.min(1, Math.max(0, (db + 48) / 42));
const ripple = (i: number) => 0.9 + 0.1 * Math.sin(i * 0.83) * Math.sin(i * 0.31);

export const FILL = {raw: '#9aa0a8', gate: '#2b2e33', exp: '#18a466'} as const;

function blob(r: Rect, dbs: (i: number) => number, i0: number, i1: number) {
  const [x, y, w, h] = r;
  const mid = y + h / 2;
  const A = h / 2 - 14;
  const top: string[] = [];
  const bot: string[] = [];
  for (let i = i0; i <= i1; i++) {
    const px = (x + (i / N) * w).toFixed(1);
    const a = hOf(dbs(i)) * A * ripple(i);
    top.push(`${px},${(mid - a).toFixed(1)}`);
    bot.push(`${px},${(mid + a).toFixed(1)}`);
  }
  return top.concat(bot.reverse()).join(' ');
}
function outline(r: Rect, sign: 1 | -1) {
  const [x, y, w, h] = r;
  const mid = y + h / 2;
  const A = h / 2 - 14;
  const pts: string[] = [];
  for (let i = 0; i <= N; i += 2) pts.push(`${(x + (i / N) * w).toFixed(1)},${(mid - sign * hOf(IN[i]) * A * ripple(i)).toFixed(1)}`);
  return pts.join(' ');
}

export type WaveProps = {
  r: Rect;
  mode: Mode;
  /** 처리가 이 자리(u)까지 그려져 있다. 그 뒤는 처리 전(회색) */
  proc?: number;
  /** 문턱 선이 왼쪽부터 그어진 정도(0~1) */
  thr?: number;
  play?: number | null;
  /** 원래 꼬리(회색 점선)를 보이는 정도 */
  ghost?: number;
  /** 문턱 아래 구간의 노란 점선 상자 */
  mark?: number;
  /** 칸 바탕(옅은 회색)을 그리나 */
  bg?: boolean;
  op?: number;
};
export const Wave: React.FC<WaveProps> = ({r, mode, proc = 1, thr = 1, play = null, ghost = 1, mark = 0, bg = true, op = 1}) => {
  if (op <= 0) return null;
  const [x, y, w, h] = r;
  const mid = y + h / 2;
  const A = h / 2 - 14;
  const pi = Math.round(Math.min(1, Math.max(0, proc)) * N);
  const ty = hOf(THR) * A;
  const ic = Math.round(U_CROSS * N);
  const wall = mode === 'gate' && pi > ic;
  const wx = x + U_CROSS * w;
  const wa = hOf(IN[ic - 1]) * A;
  const mx0 = x + U_CROSS * w - 10;
  const mx1 = x + U_TAIL_END * w + 16;
  return (
    <g opacity={op}>
      {bg ? <rect x={x} y={y} width={w} height={h} rx={18} fill="#f3f4f2" stroke="#d6d8d4" strokeWidth={2} /> : null}
      {mode !== 'raw' && ghost > 0 ? (
        <g fill="none" stroke="#9aa0a8" strokeWidth={3} strokeDasharray="10 8" opacity={ghost}>
          <polyline points={outline(r, 1)} />
          <polyline points={outline(r, -1)} />
        </g>
      ) : null}
      {pi > 0 ? <polygon points={blob(r, (i) => outDb(mode, i), 0, pi)} fill={FILL[mode]} /> : null}
      {pi < N ? <polygon points={blob(r, (i) => IN[i], pi, N)} fill={FILL.raw} /> : null}
      {wall ? <rect x={wx - 5} y={mid - wa - 6} width={10} height={2 * wa + 12} rx={4} fill={RED} /> : null}
      {thr > 0 ? (
        <g stroke={RED} strokeWidth={4} strokeDasharray="14 10">
          <line x1={x + 10} y1={mid - ty} x2={x + 10 + (w - 20) * thr} y2={mid - ty} />
          <line x1={x + 10} y1={mid + ty} x2={x + 10 + (w - 20) * thr} y2={mid + ty} />
        </g>
      ) : null}
      {mark > 0 ? <rect x={mx0} y={mid - ty - 16} width={mx1 - mx0} height={2 * ty + 32} rx={14} fill="none" stroke={YEL} strokeWidth={6} strokeDasharray="14 10" opacity={mark} /> : null}
      {play !== null ? (
        <g>
          <line x1={x + play * w} y1={y + 6} x2={x + play * w} y2={y + h - 6} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <line x1={x + play * w} y1={y + 6} x2={x + play * w} y2={y + h - 6} stroke={YEL} strokeWidth={5} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

/** 「줄이는 양」 막대: 위에서 아래로 찬다(14편 GR 미터와 같은 뜻). v 0~1 */
export const Meter: React.FC<{x: number; y: number; h: number; v: number; op?: number; w?: number}> = ({x, y, h, v, op = 1, w = 52}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <rect x={x} y={y} width={w} height={h} rx={12} fill="#e9ebe8" stroke={INK} strokeWidth={3} />
      <rect x={x + 3} y={y + 3} width={w - 6} height={Math.max(0, (h - 6) * Math.min(1, v))} rx={9} fill={RED} />
      <text x={x + w / 2} y={y + h + 40} fontSize={28} fontWeight={700} fill="#555b64" textAnchor="middle">
        줄이는 양
      </text>
    </g>
  );
