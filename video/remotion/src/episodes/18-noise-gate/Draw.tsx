import React from 'react';
import {tween} from '../../shared/motion';

// 18 그림 도구. 15편 Draw.tsx의 시각 도구·딱지·번호·손가락·스탠드·스피커를 옮겨 왔다
// (15편은 아직 고칠 수 있는 편이라 import하지 않고 복사한다). 좌표는 모두 1080×1920 화면 좌표다.
// 물건은 금속 세 톤 + 먹색 윤곽 3px + 그림자 2단(.s2), 손으로 움직이는 것·딱지는 3단(.s3)이다(스킬 video-screen-rules).

export const INK = '#15171a';
export const GRN = '#14c476';
export const RED = '#f0443c';
export const YEL = '#ffbe1a';
export const LBL = '#555b64';
export const CABLE = '#3a3f45';
export const M1 = '#eef1f4';
export const M2 = '#c3c9d0';
export const M3 = '#8d959f';
const SK = {base: '#f5c9ad', shade: '#dc9f82', line: '#7a4636'};

export type P = [number, number];
export type Rect = [number, number, number, number];

// ---- 시각 도구 ----
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const lerpRect = (a: Rect, b: Rect, u: number): Rect => [0, 1, 2, 3].map((i) => a[i] + (b[i] - a[i]) * u) as Rect;
export const smooth = (a: number, b: number, u: number) => {
  const x = clamp01((u - a) / (b - a));
  return x * x * (3 - 2 * x);
};
/** at에 톡 튀어나온다(0 → 1) */
export const pop = (t: number, at: number) => (t < at ? 0 : tween(t, at, 0.35, 0.4, 1, 'back.out(2.5)'));
/** at에 톡 나오고 end에 0.2초 동안 걷힌다 */
export const life = (t: number, at: number, end: number) => (t < at || t >= end ? 0 : Math.min(pop(t, at), tween(t, end - 0.2, 0.2, 1, 0)));
export const fade = (t: number, at: number, end: number, d = 0.2) => (t < at || t >= end ? 0 : Math.min(tween(t, at, d, 0, 1), tween(t, end - d, d, 1, 0)));
/** 시각 t까지 [시각, 걸리는 초, 값] 단계를 차례로 밟은 값 */
type Step = [at: number, dur: number, to: number, ease?: string];
export const kf = (t: number, v0: number, steps: Step[]) => steps.reduce((v, [at, dur, to, ease = 'power2.inOut']) => (t < at ? v : tween(t, at, dur, v, to, ease)), v0);
export const inAny = (t: number, list: [number, number][]) => list.some(([a, b]) => t >= a && t < b);

// ---- 길(path) 따라가기: M·L·Q·C 절대 좌표만 읽는다 ----
export type Track = {pts: P[]; len: number[]};
export function track(d: string): Track {
  const tok = d.match(/[MLQC]|-?\d+(\.\d+)?/g) ?? [];
  const pts: P[] = [];
  let i = 0;
  let cmd = 'M';
  let cur: P = [0, 0];
  const num = () => Number(tok[i++]);
  while (i < tok.length) {
    if (/[MLQC]/.test(tok[i])) cmd = tok[i++];
    if (cmd === 'M' || cmd === 'L') {
      cur = [num(), num()];
      pts.push(cur);
    } else if (cmd === 'Q') {
      const c: P = [num(), num()];
      const e: P = [num(), num()];
      for (let k = 1; k <= 12; k++) {
        const u = k / 12;
        pts.push([(1 - u) ** 2 * cur[0] + 2 * (1 - u) * u * c[0] + u * u * e[0], (1 - u) ** 2 * cur[1] + 2 * (1 - u) * u * c[1] + u * u * e[1]]);
      }
      cur = e;
    } else if (cmd === 'C') {
      const c1: P = [num(), num()];
      const c2: P = [num(), num()];
      const e: P = [num(), num()];
      for (let k = 1; k <= 24; k++) {
        const u = k / 24;
        const a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u * u, dd = u ** 3;
        pts.push([a * cur[0] + b * c1[0] + c * c2[0] + dd * e[0], a * cur[1] + b * c1[1] + c * c2[1] + dd * e[1]]);
      }
      cur = e;
    }
  }
  const len = [0];
  for (let k = 1; k < pts.length; k++) len.push(len[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  return {pts, len};
}
/** 길의 u(0~1) 자리와 그 자리의 방향(라디안), 지나온 길(points 글자) */
export function along(tr: Track, u: number): {p: P; dir: number; done: string} {
  const L = tr.len[tr.len.length - 1] * clamp01(u);
  let k = 1;
  while (k < tr.pts.length - 1 && tr.len[k] < L) k++;
  const a = tr.pts[k - 1], b = tr.pts[k];
  const seg = tr.len[k] - tr.len[k - 1] || 1;
  const f = clamp01((L - tr.len[k - 1]) / seg);
  const p: P = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  const done = [...tr.pts.slice(0, k), p].map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
  return {p, dir: Math.atan2(b[1] - a[1], b[0] - a[0]), done};
}

// ---- 그림 도구 ----
export const Txt: React.FC<{x: number; y: number; s: string; size?: number; w?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; op?: number}> = ({x, y, s, size = 34, w = 700, fill = INK, anchor = 'start', op}) => (
  <text x={x} y={y} fontSize={size} fontWeight={w} fill={fill} textAnchor={anchor} opacity={op}>
    {s}
  </text>
);
/** 판 안의 이름표(바닥에 붙은 회색 글자) */
export const Name: React.FC<{x: number; y: number; s: string; size?: number; op?: number}> = ({x, y, s, size = 28, op}) => <Txt x={x} y={y} s={s} size={size} fill={LBL} op={op} />;

/** 딱지(떠 있는 것, 그림자 3단). 글자 수로 폭을 정한다 */
export const Tag: React.FC<{x: number; y: number; s: string; kind?: 'ink' | 'green' | 'red' | 'yellow'; size?: number; sc?: number}> = ({x, y, s, kind = 'ink', size = 32, sc = 1}) => {
  if (sc <= 0) return null;
  const w = [...s].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? size * 0.98 : size * 0.58), 0) + 44;
  const h = size + 26;
  const [bg, fg] = {ink: [INK, '#fff'], green: ['#0a7548', '#fff'], red: [RED, '#fff'], yellow: [YEL, INK]}[kind];
  return (
    <g className="s3" transform={`translate(${x + w / 2} ${y + h / 2}) scale(${sc})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg} />
      <text y={size * 0.36} fontSize={size} fontWeight={700} fill={fg} textAnchor="middle">
        {s}
      </text>
    </g>
  );
};

/** 번호(노란 원 + 먹색 숫자) */
export const Badge: React.FC<{x: number; y: number; n: number; r?: number; sc?: number}> = ({x, y, n, r = 40, sc = 1}) =>
  sc <= 0 ? null : (
    <g className="s3" transform={`translate(${x} ${y}) scale(${sc})`}>
      <circle r={r} fill={YEL} stroke={INK} strokeWidth={4} />
      <text y={r * 0.42} fontSize={r * 1.2} fontWeight={900} fill={INK} textAnchor="middle">
        {n}
      </text>
    </g>
  );

/** 노란 테두리(포인터). dash면 다음에 커질 자리 */
export const Ring: React.FC<{r: Rect; dash?: boolean; op?: number}> = ({r, dash, op = 1}) =>
  op <= 0 ? null : <rect x={r[0]} y={r[1]} width={r[2]} height={r[3]} rx={22} fill="none" stroke={YEL} strokeWidth={9} strokeDasharray={dash ? '18 12' : undefined} opacity={op} />;

/** 초록 원 체크 */
export const Check: React.FC<{x: number; y: number; r?: number; sc?: number}> = ({x, y, r = 34, sc = 1}) =>
  sc <= 0 ? null : (
    <g className="s3" transform={`translate(${x} ${y}) scale(${sc})`}>
      <circle r={r} fill="#0a7548" stroke="#fff" strokeWidth={4} />
      <path d={`M${-r * 0.45} 0 L${-r * 0.1} ${r * 0.35} L${r * 0.5} ${-r * 0.35}`} fill="none" stroke="#fff" strokeWidth={r * 0.22} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** 구슬 하나 = 지금 흐르는 것 하나. 노랑 = 전기, 초록 = 소리. 지나온 길은 같은 색 점선(trail)으로 남는다 */
export const Marble: React.FC<{p: P; kind: 'power' | 'sound'; dir?: number; trail?: string; trailOp?: number; label?: string; op?: number}> = ({p, kind, dir, trail, trailOp = 0.9, label, op = 1}) => {
  if (op <= 0) return null;
  const c = kind === 'power' ? YEL : GRN;
  const [x, y] = p;
  let arrow = null;
  if (dir !== undefined) {
    const cs = Math.cos(dir), sn = Math.sin(dir);
    const ax = x + 40 * cs, ay = y + 40 * sn, bx = x + 22 * cs, by = y + 22 * sn;
    arrow = <path d={`M${ax} ${ay} L${bx - 14 * sn} ${by + 14 * cs} L${bx + 14 * sn} ${by - 14 * cs}Z`} fill={c} stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
  }
  return (
    <g opacity={op}>
      {trail ? <polyline points={trail} fill="none" stroke={c} strokeWidth={8} strokeLinecap="round" strokeDasharray="2 16" opacity={trailOp} /> : null}
      {arrow}
      <circle cx={x} cy={y} r={20} fill={c} stroke={INK} strokeWidth={4} />
      {label ? <Tag x={x - 60} y={y - 92} s={label} kind={kind === 'power' ? 'yellow' : 'green'} size={28} /> : null}
    </g>
  );
};
/** 길(tr)을 따라 a초부터 dur초 동안 가는 구슬. 닿은 뒤 hold초 머물고 사라진다. 지나온 길은 trailEnd까지 남는다 */
export function ride(t: number, tr: Track, a: number, dur: number, hold: number, kind: 'power' | 'sound', label?: string, trailEnd?: number) {
  if (t < a) return null;
  const u = tween(t, a, dur, 0, 1, 'power1.inOut');
  const {p, dir, done} = along(tr, u);
  const ballOp = t < a + dur + hold ? Math.min(1, (t - a) / 0.15) : tween(t, a + dur + hold, 0.25, 1, 0);
  const tEnd = trailEnd ?? a + dur + hold + 0.25;
  const trailOp = t < tEnd ? 0.9 : tween(t, tEnd, 0.3, 0.9, 0);
  if (ballOp <= 0 && trailOp <= 0) return null;
  return (
    <>
      {trailOp > 0 ? <polyline points={done} fill="none" stroke={kind === 'power' ? YEL : GRN} strokeWidth={8} strokeLinecap="round" strokeDasharray="2 16" opacity={trailOp} /> : null}
      <Marble p={p} kind={kind} dir={dir} label={label} op={ballOp} />
    </>
  );
}

/** 손가락: 끝이 (x, y), ang = 뻗은 방향(도). 누르는 동안 그림자가 짧다 */
export const Finger: React.FC<{x: number; y: number; ang?: number; press?: boolean; op?: number}> = ({x, y, ang = -90, press, op = 1}) =>
  op <= 0 ? null : (
    <g className={press ? 's3 down' : 's3'} transform={`translate(${x} ${y}) rotate(${ang + 90})`} opacity={op}>
      <path d="M-26 0 Q-26 -30 0 -30 Q26 -30 26 0 L26 150 L-26 150 Z" fill={SK.base} stroke={SK.line} strokeWidth={4} />
      <path d="M-14 -18 Q0 -26 14 -18" fill="none" stroke={SK.shade} strokeWidth={4} />
      <path d="M-40 150 L-40 240 Q-40 270 -10 270 L40 270 Q60 270 60 240 L60 160 Q60 140 40 140 L26 140" fill={SK.base} stroke={SK.line} strokeWidth={4} />
    </g>
  );

// ---- 물건 ----

/** 마이크 스탠드: 기둥 + 다리 셋 */
export const Stand: React.FC<{x: number; top: number; bot: number}> = ({x, top, bot}) => (
  <g className="s2">
    <rect x={x - 9} y={top} width={18} height={bot - top} rx={6} fill={M3} stroke={INK} strokeWidth={3} />
    <rect x={x - 14} y={top + (bot - top) * 0.45} width={28} height={22} rx={4} fill={INK} />
    <path d={`M${x} ${bot - 6} L${x - 90} ${bot + 34} M${x} ${bot - 6} L${x + 90} ${bot + 34} M${x} ${bot - 6} L${x + 16} ${bot + 40}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <path d={`M${x - 26} ${top} L${x + 26} ${top - 24}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
  </g>
);

/** 메인 스피커. bump = 큰 진동판이 튀어나온 정도(0~1), jag = 빨간 톱니 테두리 옅기, waves = 초록 물결 진행(0~1, 없으면 null) */
export const Speaker: React.FC<{x: number; y: number; w?: number; h?: number; bump?: number; jag?: number}> = ({x, y, w = 160, h = 250, bump = 0, jag = 0}) => {
  const cx = x + w / 2;
  const r = w * 0.33 * (1 + 0.12 * bump);
  const pts = Array.from({length: 16}, (_, i) => {
    const a = (i * Math.PI) / 8;
    const rr = i % 2 === 0 ? w * 0.9 : w * 0.62;
    return `${(cx + rr * Math.cos(a)).toFixed(0)},${(y + h * 0.55 + rr * Math.sin(a) * 0.95).toFixed(0)}`;
  }).join(' ');
  return (
    <g>
      {jag > 0 ? <polygon points={pts} fill="none" stroke={RED} strokeWidth={8} strokeLinejoin="round" opacity={jag} /> : null}
      <g className="s2">
        <rect x={x} y={y} width={w} height={h} rx={16} fill="#e4e8ec" stroke={INK} strokeWidth={3} />
        <circle cx={cx} cy={y + h * 0.27} r={w * 0.15} fill={M3} stroke={INK} strokeWidth={3} />
        <circle cx={cx} cy={y + h * 0.68} r={r} fill={M2} stroke={INK} strokeWidth={3} />
        <circle cx={cx} cy={y + h * 0.68} r={r * 0.35} fill={M3} stroke={INK} strokeWidth={2.5} />
      </g>
    </g>
  );
};
