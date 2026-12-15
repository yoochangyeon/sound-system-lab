import React from 'react';
import {tween} from '../../shared/motion';

// 15 물건 그림과 그림 도구. 좌표는 모두 1080×1920 화면 좌표이고, 기획자의 생성기(video/episodes/15-phantom-power-48v/tools/gen.py)의
// 함수(pencil_mic·stand·xlr_*·speaker·strip·dyn_mic·ribbon_mic·di_box …)를 그대로 옮겼다.
// 물건은 금속 세 톤 + 먹색 윤곽 3px + 그림자 2단(.s2), 손으로 움직이는 것·딱지는 3단(.s3)이다(스킬 video-screen-rules).

export const INK = '#15171a';
export const GRN = '#14c476';
export const RED = '#f0443c';
export const YEL = '#ffbe1a';
export const LBL = '#555b64';
export const CABLE = '#3a3f45';
const M1 = '#eef1f4';
const M2 = '#c3c9d0';
const M3 = '#8d959f';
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
    <g className={press ? 's3 down' : 's3'} opacity={op}>
      <g transform={`translate(${x} ${y}) rotate(${ang + 90})`}>
        <path d="M-26 0 Q-26 -30 0 -30 Q26 -30 26 0 L26 150 L-26 150 Z" fill={SK.base} stroke={SK.line} strokeWidth={4} />
        <path d="M-14 -18 Q0 -26 14 -18" fill="none" stroke={SK.shade} strokeWidth={4} />
        <path d="M-40 150 L-40 240 Q-40 270 -10 270 L40 270 Q60 270 60 240 L60 160 Q60 140 40 140 L26 140" fill={SK.base} stroke={SK.line} strokeWidth={4} />
      </g>
    </g>
  );

// ---- 물건 ----

/** 연필처럼 가는 콘덴서 마이크(끝이 위). 지역 좌표: 그릴 끝 y −260, 커넥터 끝 y +130, 몸통 폭 64.
 *  cut이면 오른쪽 반을 잘라 속(진동판·고정판·회로·출력 단자)을 보인다. vib = 진동판이 떠는 양(지역 px) */
export const PencilMic: React.FC<{tr: string; sc?: number; lamp?: boolean; cut?: boolean; power?: number; vib?: number}> = ({tr, sc = 1, lamp, cut, power = 0, vib = 0}) => (
  <g>
  {/* 그림자는 돌리기 전 층에 건다(돌린 층에 걸면 그늘 방향도 돈다) */}
  <g className="s2">
    <g transform={`${tr} scale(${sc})`}>
      <rect x={-36} y={-260} width={72} height={104} rx={18} fill={M2} stroke={INK} strokeWidth={3} />
      <rect x={-26} y={-256} width={14} height={96} fill={M1} />
      <rect x={16} y={-256} width={14} height={96} fill={M3} />
      <rect x={-22} y={-254} width={5} height={92} fill="#fff" opacity={0.8} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line key={i} x1={-30} y1={-246 + i * 13} x2={30} y2={-246 + i * 13} stroke={INK} strokeWidth={2} opacity={0.55} />
      ))}
      <rect x={-36} y={-260} width={72} height={104} rx={18} fill="none" stroke={INK} strokeWidth={3} />
      <rect x={-34} y={-158} width={68} height={14} fill={M3} stroke={INK} strokeWidth={3} />
      {/* 원통 몸통: 밝은 쪽 · 본그늘 · 되비친 빛 세 띠 + 세로 빛줄기(빛은 왼쪽 위) */}
      <rect x={-32} y={-144} width={64} height={234} fill={M2} stroke={INK} strokeWidth={3} />
      <rect x={-24} y={-142} width={12} height={230} fill={M1} />
      <rect x={10} y={-142} width={20} height={230} fill={M3} />
      <rect x={24} y={-142} width={5} height={230} fill="#b4bac2" />
      <rect x={-20} y={-142} width={5} height={230} fill="#fff" opacity={0.85} />
      <rect x={-28} y={90} width={56} height={40} rx={6} fill={M3} stroke={INK} strokeWidth={3} />
      <rect x={-24} y={93} width={10} height={34} fill={M1} opacity={0.8} />
    </g>
  </g>
  <g transform={`${tr} scale(${sc})`}>
    {cut ? (
      <g>
        <path d="M0 -256 L32 -256 Q36 -256 36 -250 L36 -158 L32 -158 L32 90 L28 90 L28 128 L0 128 Z" fill="#fbfcfd" stroke={INK} strokeWidth={2.5} />
        <path d={`M0 ${-236 + vib} Q16 ${-236 + vib * 1.8} 33 ${-236 + vib}`} fill="none" stroke={INK} strokeWidth={2.5} />
        <rect x={0} y={-226} width={33} height={9} fill={M3} stroke={INK} strokeWidth={1.5} />
        {[6, 14, 22].map((hx) => (
          <rect key={hx} x={hx} y={-226} width={3} height={9} fill="#fbfcfd" />
        ))}
        <path d="M16 -217 L16 -60" stroke={INK} strokeWidth={1.6} />
        <rect x={3} y={-60} width={27} height={70} rx={3} fill="#dfe3e8" stroke={INK} strokeWidth={2} />
        <rect x={8} y={-48} width={10} height={8} fill={INK} />
        <rect x={8} y={-30} width={16} height={8} fill={INK} />
        <rect x={8} y={-12} width={10} height={8} fill={INK} />
        <path d="M10 10 L10 112 M17 10 L17 112 M24 10 L24 112" stroke={INK} strokeWidth={1.4} />
        {[8, 15, 22].map((px) => (
          <rect key={px} x={px} y={108} width={5} height={20} fill={M1} stroke={INK} strokeWidth={1.2} />
        ))}
        <circle cx={24} cy={-64} r={5} fill={lamp ? YEL : M2} stroke={INK} strokeWidth={1.4} />
        {lamp ? <circle cx={24} cy={-64} r={10} fill="none" stroke={YEL} strokeWidth={2.5} /> : null}
      </g>
    ) : null}
    {power > 0 && !cut ? <rect x={-40} y={-150} width={80} height={250} rx={12} fill="none" stroke={YEL} strokeWidth={6} opacity={0.9 * power} /> : null}
  </g>
  </g>
);

/** 바닥 그늘 두 겹(스킬 video-screen-rules 5절 3): 빛이 왼쪽 위라 닿는 곳 (x, y)에서 오른쪽 아래로. 짙고 좁은 그늘 + 옅고 넓은 그늘 */
export const Floor: React.FC<{x: number; y: number; w: number; h?: number}> = ({x, y, w, h = 14}) => (
  <g fill={INK}>
    <ellipse cx={x + w * 0.08} cy={y + h * 0.9} rx={w * 0.62} ry={h * 1.6} opacity={0.17} filter="url(#sh-soft)" />
    <ellipse cx={x + w * 0.04} cy={y + h * 0.3} rx={w * 0.52} ry={h * 0.7} opacity={0.36} filter="url(#sh-contact)" />
  </g>
);

/** 마이크 스탠드: 기둥 + 다리 셋 */
export const Stand: React.FC<{x: number; top: number; bot: number}> = ({x, top, bot}) => (
  <g>
  <Floor x={x + 10} y={bot + 34} w={200} h={10} />
  <g className="s2">
    <rect x={x - 9} y={top} width={18} height={bot - top} rx={6} fill={M3} stroke={INK} strokeWidth={3} />
    <rect x={x - 5} y={top + 4} width={4} height={bot - top - 8} rx={2} fill="#fff" opacity={0.7} />
    <rect x={x - 14} y={top + (bot - top) * 0.45} width={28} height={22} rx={4} fill={INK} />
    <path d={`M${x} ${bot - 6} L${x - 90} ${bot + 34} M${x} ${bot - 6} L${x + 90} ${bot + 34} M${x} ${bot - 6} L${x + 16} ${bot + 40}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <path d={`M${x - 26} ${top} L${x + 26} ${top - 24}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
  </g>
  </g>
);

/** XLR 수 플러그(핀 셋). (x, y)는 선이 들어오는 쪽, ang 방향으로 핀이 나온다 */
export const XlrMale: React.FC<{x: number; y: number; ang?: number; sc?: number}> = ({x, y, ang = 0, sc = 1}) => (
  <g className="s2">
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${sc})`}>
      <rect x={0} y={-22} width={70} height={44} rx={10} fill={INK} />
      <rect x={6} y={-18} width={56} height={6} rx={3} fill="#5b626b" />
      {/* 원통 끝: 밝은 띠 · 본그늘 · 빛줄기 */}
      <rect x={58} y={-26} width={54} height={52} rx={6} fill={M2} stroke={INK} strokeWidth={3} />
      <rect x={60} y={-22} width={50} height={14} fill={M1} />
      <rect x={60} y={10} width={50} height={13} fill={M3} />
      <rect x={60} y={-18} width={50} height={4} fill="#fff" opacity={0.85} />
      <path d="M112 -12 h18 M112 0 h18 M112 12 h18" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    </g>
  </g>
);

/** XLR 암 플러그(구멍 셋 + 걸쇠 단추). ang 방향이 구멍 쪽 */
export const XlrFemale: React.FC<{x: number; y: number; ang?: number; sc?: number}> = ({x, y, ang = 0, sc = 1}) => (
  <g className="s2">
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${sc})`}>
      <rect x={0} y={-22} width={64} height={44} rx={10} fill={INK} />
      <rect x={6} y={-18} width={50} height={6} rx={3} fill="#5b626b" />
      <rect x={52} y={-28} width={70} height={56} rx={8} fill={M2} stroke={INK} strokeWidth={3} />
      {/* 원통 끝: 밝은 띠 · 본그늘 · 빛줄기(돌린 뒤에도 원통의 명암으로 읽힌다) */}
      <rect x={54} y={-24} width={66} height={15} fill={M1} />
      <rect x={54} y={11} width={66} height={14} fill={M3} />
      <rect x={54} y={-20} width={66} height={4} fill="#fff" opacity={0.85} />
      <rect x={84} y={-38} width={22} height={12} rx={3} fill={M3} stroke={INK} strokeWidth={2.5} />
      <circle cx={122} cy={-10} r={4} fill={INK} />
      <circle cx={122} cy={10} r={4} fill={INK} />
      <circle cx={122} cy={0} r={4} fill={INK} />
    </g>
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
      <Floor x={cx} y={y + h} w={w} />
      <g className="s2">
        {/* 상자: 윗면 밝게 · 앞면 · 아랫단 어둡게(셀 그늘) + 윗 테두리 안쪽 흰 빛줄 */}
        <rect x={x} y={y} width={w} height={h} rx={16} fill="#e4e8ec" />
        <rect x={x + 3} y={y + 3} width={w - 6} height={h * 0.14} rx={13} fill="#f6f8fa" />
        <rect x={x + 3} y={y + h * 0.86} width={w - 6} height={h * 0.14 - 3} rx={13} fill="#c3cad1" />
        <rect x={x + w - 14} y={y + 12} width={11} height={h - 24} fill="#cfd5db" />
        <rect x={x + 10} y={y + 6} width={w - 20} height={5} rx={2.5} fill="#fff" />
        <rect x={x} y={y} width={w} height={h} rx={16} fill="none" stroke={INK} strokeWidth={3} />
        {/* 작은 진동판: 파인 원(안쪽 위가 어둡고 아래 테두리가 밝다) */}
        <circle cx={cx} cy={y + h * 0.27} r={w * 0.15} fill={M3} stroke={INK} strokeWidth={3} />
        <path d={`M${cx - w * 0.11} ${y + h * 0.25} A${w * 0.11} ${w * 0.11} 0 0 1 ${cx + w * 0.11} ${y + h * 0.25}`} fill="none" stroke="#5e656e" strokeWidth={5} />
        {/* 큰 진동판: 두 톤 + 빛 맺힘 */}
        <circle cx={cx} cy={y + h * 0.68} r={r} fill={M3} stroke={INK} strokeWidth={3} />
        <circle cx={cx - r * 0.12} cy={y + h * 0.68 - r * 0.12} r={r * 0.86} fill={M2} />
        <circle cx={cx} cy={y + h * 0.68} r={r * 0.35} fill={M3} stroke={INK} strokeWidth={2.5} />
        <ellipse cx={cx - r * 0.5} cy={y + h * 0.68 - r * 0.52} rx={r * 0.22} ry={r * 0.12} fill="#fff" opacity={0.5} transform={`rotate(-35 ${cx - r * 0.5} ${y + h * 0.68 - r * 0.52})`} />
        <circle cx={cx} cy={y + h * 0.68} r={r} fill="none" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};

/** 믹서 채널 한 줄(먹색 몸통). fader: 0 = 바닥, 1 = 맨 위. 맨 위에 +48V 단추. down = 단추가 눌린 정도(0~1) */
export function stripGeom(x: number, y: number, w: number, h: number, big = false) {
  const k = big ? 1.6 : 1;
  const bw = 160 * k, bh = 92 * k;
  const bx = x + (w - bw) / 2, by = y + 40 * k;
  const fx = x + w * 0.58;
  const f0 = y + h - 90 * k, f1 = y + 230 * k;
  return {k, btn: [bx, by, bw, bh] as Rect, fx, f0, f1, kw: 96 * k, kh: 46 * k, lamp: [bx + bw - 22 * k, by + 22 * k] as P, knobY: (f: number) => f0 - (f0 - f1) * f};
}
export const Strip: React.FC<{x: number; y: number; w: number; h: number; on: number; fader: number; big?: boolean; down?: number; grab?: boolean}> = ({x, y, w, h, on, fader, big, down = 0, grab}) => {
  const g = stripGeom(x, y, w, h, big);
  const {k, fx, f0, f1, kw, kh} = g;
  const [bx, by, bw, bh] = g.btn;
  const dy = 4 * down;
  const ky = g.knobY(fader);
  return (
    <g>
      <Floor x={x + w / 2} y={y + h} w={w} />
      <g className="s2">
        <rect x={x} y={y} width={w} height={h} rx={26 * k} fill={INK} />
        {/* 먹색 몸통도 빛을 받는다: 윗 테두리 안쪽 빛줄 + 오른쪽 면 더 어둡게 */}
        <rect x={x + 14 * k} y={y + 5 * k} width={w - 28 * k} height={4 * k} rx={2 * k} fill="#fff" opacity={0.22} />
        <rect x={x + w - 12 * k} y={y + 26 * k} width={8 * k} height={h - 52 * k} rx={4 * k} fill="#000" opacity={0.35} />
      </g>
      {/* +48V 단추: 떠 있는 것(두 겹 그림자). 윗면 밝은 띠 + 아랫단 어두운 띠로 두께가 보이게. 누르면 아랫단이 얇아진다 */}
      <g className={down > 0.5 ? 's3 down' : 's3'} transform={`translate(0 ${dy})`}>
        <rect x={bx} y={by} width={bw} height={bh} rx={14 * k} fill="#c4cad1" />
        <rect x={bx} y={by} width={bw} height={bh * (0.78 + 0.1 * down)} rx={14 * k} fill="#e4e8ec" />
        <rect x={bx + 12 * k} y={by + 4 * k} width={bw - 24 * k} height={5 * k} rx={2.5 * k} fill="#fff" />
        <rect x={bx} y={by} width={bw} height={bh} rx={14 * k} fill="none" stroke="#4b5058" strokeWidth={3} />
      </g>
      <g transform={`translate(0 ${dy})`}>
        <Txt x={bx + bw * 0.42} y={by + bh * 0.66} s="+48V" size={36 * k} w={900} anchor="middle" />
        <circle cx={g.lamp[0]} cy={g.lamp[1]} r={10 * k} fill={on > 0.5 ? YEL : '#4b5058'} stroke={INK} strokeWidth={2} />
        {on > 0 ? <circle cx={g.lamp[0]} cy={g.lamp[1]} r={18 * k} fill="none" stroke={YEL} strokeWidth={4 * k} opacity={on} /> : null}
      </g>
      {/* 페이더 홈: 파인 것(안쪽 위·왼쪽이 어둡고 오른쪽 테두리가 밝다) */}
      <rect x={fx - 6 * k} y={f1} width={12 * k} height={f0 - f1} rx={6 * k} fill="#4b5058" />
      <rect x={fx - 6 * k} y={f1} width={5 * k} height={f0 - f1} rx={2.5 * k} fill="#000" opacity={0.45} />
      <rect x={fx + 3 * k} y={f1 + 6 * k} width={2 * k} height={f0 - f1 - 12 * k} fill="#fff" opacity={0.3} />
      {Array.from({length: 9}, (_, i) => {
        const ty = f1 + ((f0 - f1) * i) / 8;
        return <line key={i} x1={x + w * 0.2} y1={ty} x2={x + w * 0.34} y2={ty} stroke="#4b5058" strokeWidth={3 * k} />;
      })}
      {/* 페이더 캡: 위 밝고 아래 어두운 두 톤 + 가운데 빛줄 */}
      <g className={grab ? 's3 down' : 's3'}>
        <rect x={fx - kw / 2} y={ky - kh / 2} width={kw} height={kh} rx={8 * k} fill="#bfc6cd" />
        <rect x={fx - kw / 2} y={ky - kh / 2} width={kw} height={kh * 0.5} rx={8 * k} fill="#eef1f4" />
        <rect x={fx - kw / 2 + 6 * k} y={ky - kh / 2 + 3 * k} width={kw - 12 * k} height={3.5 * k} rx={1.5 * k} fill="#fff" />
        <rect x={fx - kw / 2} y={ky - kh / 2} width={kw} height={kh} rx={8 * k} fill="none" stroke="#4b5058" strokeWidth={3} />
        <line x1={fx - kw / 2 + 8} y1={ky} x2={fx + kw / 2 - 8} y2={ky} stroke={INK} strokeWidth={3 * k} />
      </g>
      <Txt x={x + w / 2} y={y + h - 26 * k} s="채널 1" size={26 * k} fill="#cfeadd" anchor="middle" />
    </g>
  );
};

export const Piano: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g>
  <Floor x={x + 85} y={y + 170} w={170} h={8} />
  <g className="s2">
    <rect x={x} y={y} width={170} height={130} rx={10} fill="#3a3f45" stroke={INK} strokeWidth={3} />
    <rect x={x + 8} y={y + 5} width={154} height={5} rx={2.5} fill="#fff" opacity={0.3} />
    <rect x={x + 150} y={y + 14} width={14} height={50} fill="#000" opacity={0.3} />
    <rect x={x + 10} y={y + 70} width={150} height={40} fill="#fff" stroke={INK} strokeWidth={2} />
    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
      <line key={i} x1={x + 10 + i * 15} y1={y + 70} x2={x + 10 + i * 15} y2={y + 110} stroke={INK} strokeWidth={1.5} />
    ))}
    {[1, 2, 4, 5, 6, 8, 9].map((i) => (
      <rect key={i} x={x + 6 + i * 15} y={y + 70} width={8} height={24} fill={INK} />
    ))}
    <rect x={x + 6} y={y + 130} width={12} height={40} fill={INK} />
    <rect x={x + 152} y={y + 130} width={12} height={40} fill={INK} />
  </g>
  </g>
);

/** 보컬용 다이내믹 마이크(공 모양 망), 오른쪽 반을 잘라 속(스펀지·진동판·코일·자석)을 보인다. 이름표는 x 790 */
export const DynMic: React.FC<{cx: number; top: number; sc?: number}> = ({cx, top, sc = 1}) => {
  const P = (x: number, y: number): P => [cx + x * sc, top + y * sc];
  const labels: [number, number, string, number][] = [
    [60, 116, '진동판', 560],
    [42, 140, '코일', 660],
    [56, 182, '자석', 760],
  ];
  return (
    <g>
      <g transform={`translate(${cx} ${top}) scale(${sc})`}>
        <g className="s2">
          <path d="M-62 210 L-40 540 L40 540 L62 210 Z" fill={M2} stroke={INK} strokeWidth={3} />
          <path d="M-50 220 L-34 536 L-20 536 L-34 220 Z" fill={M1} />
          <path d="M34 220 L22 536 L34 536 L50 220 Z" fill={M3} />
          <path d="M-40 222 L-28 534 L-22 534 L-33 222 Z" fill="#fff" opacity={0.85} />
          <path d="M46 222 L32 534 L36 534 L52 222 Z" fill="#b4bac2" />
          <rect x={-36} y={540} width={72} height={50} rx={8} fill={M3} stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={110} r={110} fill="url(#e15-mesh)" stroke={INK} strokeWidth={3} />
          {/* 공 모양 망: 오른쪽 아래 본그늘 + 왼쪽 위 빛 맺힘 */}
          <path d="M78 32 A110 110 0 0 1 -78 188 A170 170 0 0 0 78 32 Z" fill={INK} opacity={0.22} />
          <ellipse cx={-52} cy={46} rx={30} ry={15} fill="#fff" opacity={0.5} transform="rotate(-38 -52 46)" />
          <rect x={-74} y={196} width={148} height={26} rx={6} fill={M3} stroke={INK} strokeWidth={3} />
          <rect x={-70} y={199} width={140} height={4} fill="#fff" opacity={0.6} />
        </g>
        <path d="M0 6 A104 104 0 0 1 104 110 L104 120 L70 196 L0 196 Z" fill="#fbfcfd" stroke={INK} strokeWidth={2.5} />
        <path d="M0 40 A70 70 0 0 1 70 110" fill="none" stroke="#c9ced5" strokeWidth={16} />
        <path d="M0 118 Q36 104 72 120" fill="none" stroke={INK} strokeWidth={3} />
        <rect x={20} y={122} width={22} height={34} fill="#fbfcfd" stroke={INK} strokeWidth={2.5} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={20} y1={128 + i * 8} x2={42} y2={128 + i * 8} stroke={INK} strokeWidth={1.5} />
        ))}
        <rect x={4} y={150} width={58} height={42} rx={4} fill="#3a3f45" stroke={INK} strokeWidth={2} />
      </g>
      {labels.map(([lx, ly, s, ty]) => {
        const [x0, y0] = P(lx, ly);
        return (
          <g key={s}>
            <path d={`M${x0} ${y0} L780 ${ty - 10}`} stroke={INK} strokeWidth={2.5} />
            <circle cx={x0} cy={y0} r={5} fill={INK} />
            <Txt x={790} y={ty} s={s} size={32} />
          </g>
        );
      })}
    </g>
  );
};

/** 리본 마이크: 길쭉한 망, 창으로 본 자석 둘 사이의 주름진 띠 */
export const RibbonMic: React.FC<{cx: number; top: number; label?: number}> = ({cx, top, label = 1}) => {
  const zz = Array.from({length: 20}, (_, i) => `${cx + (i % 2 ? 6 : -6)},${top + 64 + i * 9}`).join(' ');
  return (
    <g>
      <g className="s2">
        <rect x={cx - 80} y={top} width={160} height={300} rx={70} fill="url(#e15-mesh)" stroke={INK} strokeWidth={3} />
        <rect x={cx - 44} y={top + 300} width={88} height={280} rx={10} fill={M2} stroke={INK} strokeWidth={3} />
        <rect x={cx - 34} y={top + 300} width={14} height={280} fill={M1} />
        <rect x={cx + 18} y={top + 300} width={16} height={280} fill={M3} />
        <rect x={cx - 30} y={top + 302} width={5} height={276} fill="#fff" opacity={0.85} />
        <rect x={cx + 30} y={top + 302} width={5} height={276} fill="#b4bac2" />
        <ellipse cx={cx - 46} cy={top + 46} rx={24} ry={12} fill="#fff" opacity={0.5} transform={`rotate(-38 ${cx - 46} ${top + 46})`} />
        <rect x={cx - 36} y={top + 580} width={72} height={50} rx={8} fill={M3} stroke={INK} strokeWidth={3} />
      </g>
      <rect x={cx - 52} y={top + 50} width={104} height={200} rx={12} fill="#fbfcfd" stroke={INK} strokeWidth={2.5} />
      <rect x={cx - 46} y={top + 60} width={24} height={180} fill="#3a3f45" />
      <rect x={cx + 22} y={top + 60} width={24} height={180} fill="#3a3f45" />
      <polyline points={zz} fill="none" stroke={M3} strokeWidth={5} />
      <g opacity={label}>
        <path d={`M${cx + 8} ${top + 150} L${cx + 150} ${top + 120}`} stroke={INK} strokeWidth={2.5} />
        <Txt x={cx + 160} y={top + 112} s="얇은 금속 띠" size={32} />
      </g>
    </g>
  );
};

/** 설명서(펼친 책자) */
export const Booklet: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g className="s3">
    <path d={`M${x} ${y} L${x + 70} ${y + 12} L${x + 70} ${y + 122} L${x} ${y + 110} Z`} fill="#fff" stroke={INK} strokeWidth={4} />
    <path d={`M${x + 140} ${y} L${x + 70} ${y + 12} L${x + 70} ${y + 122} L${x + 140} ${y + 110} Z`} fill="#fff" stroke={INK} strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <line x1={x + 12} y1={y + 30 + i * 18} x2={x + 58} y2={y + 38 + i * 18} stroke={M3} strokeWidth={4} />
        <line x1={x + 82} y1={y + 38 + i * 18} x2={x + 128} y2={y + 30 + i * 18} stroke={M3} strokeWidth={4} />
      </g>
    ))}
  </g>
);

/** 그림 정의: 다이내믹·리본 마이크 망의 그물 무늬 */
export const Mesh: React.FC = () => (
  <defs>
    <pattern id="e15-mesh" width={12} height={12} patternUnits="userSpaceOnUse">
      <rect width={12} height={12} fill={M2} />
      <path d="M0 6H12M6 0V12" stroke={M3} strokeWidth={2} />
    </pattern>
  </defs>
);
