import React from 'react';

// 16 물건 그림: 손(12편 Art.tsx의 손을 옮겨 왔다. 12편 파일은 고치지 않는다), 메인 스피커, 마이크 스탠드.
// 기준은 video/CLAUDE.md 「09편에서 배운 것」: 살갗 세 톤 + 짙은 갈색 윤곽선, 빛은 왼쪽 위, 물건은 두세 톤 + 먹색 윤곽선. 로고·모델명 없음.

export const INK = '#15171a';
const SK = {light: '#fde4d3', base: '#f5c9ad', shade: '#dc9f82', line: '#7a4636'};
const SHIRT = '#e4e8ec';
const SHIRT_SH = '#c3cad1';
const f1 = (n: number) => n.toFixed(1);
type P = [number, number];

function limb(a: P, b: P, wa: number, wm: number, wb: number) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
  const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const p = (c: P, w: number, k: number) => `${f1(c[0] + (n[0] * w * k) / 2)} ${f1(c[1] + (n[1] * w * k) / 2)}`;
  const circ = (c: P, r: number) => `M${f1(c[0] - r)} ${f1(c[1])} a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0 a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0Z`;
  return `M${p(a, wa, 1)} Q${p(m, wm * 1.08, 1)} ${p(b, wb, 1)} L${p(b, wb, -1)} Q${p(m, wm * 1.08, -1)} ${p(a, wa, -1)}Z ${circ(a, wa / 2)} ${circ(b, wb / 2)}`;
}

const Finger: React.FC<{x: number; w: number; y0: number; y1: number}> = ({x, w, y0, y1}) => {
  const r = w / 2;
  return (
    <g>
      <rect x={x - r} y={y0} width={w} height={y1 - y0} rx={r} fill={SK.shade} />
      <rect x={x - r} y={y0 + 1} width={w - 3} height={y1 - y0 - 2} rx={r - 1.5} fill={SK.base} />
      <path d={`M${f1(x - r * 0.5)} ${f1(y0 + 6)} Q${f1(x)} ${f1(y0 + 2.5)} ${f1(x + r * 0.5)} ${f1(y0 + 6)}`} fill="none" stroke={SK.light} strokeWidth={2.2} strokeLinecap="round" />
      <rect x={x - r} y={y0} width={w} height={y1 - y0} rx={r} fill="none" stroke={SK.line} strokeWidth={2.4} />
    </g>
  );
};

/** 손잡이를 쥔 오른손(좌우를 뒤집어 왼쪽 아래에서 들어온다). (x, y) = 손가락 끝 줄 가운데 */
export const Hand: React.FC<{x: number; y: number; on: number; down: boolean; scale?: number}> = ({x, y, on, down, scale = 1.3}) => {
  if (on <= 0) return null;
  const W: P = [30, 74];
  const E: P = [86, 300];
  const fx = [-21, -6, 9, 23];
  const fw = [15, 16, 15, 13];
  const tips = [3, 0, 1, 5];
  return (
    <svg className={'hand' + (down ? ' down' : '')} width={1} height={1} style={{left: x, top: y + (1 - on) * 140, opacity: Math.min(1, on * 1.6)}}>
      <g transform={`scale(${-scale} ${scale})`}>
        <path d={limb(W, E, 46, 58, 64)} fill={SK.line} stroke={SK.line} strokeWidth={5} strokeLinejoin="round" />
        <path d={limb(W, E, 46, 58, 64)} fill={SK.base} />
        <path d={`M${W[0] + 14} ${W[1] + 8} L${E[0] + 24} ${E[1] - 20}`} stroke={SK.shade} strokeWidth={14} strokeLinecap="round" />
        <path d={`M${W[0] - 12} ${W[1] + 6} L${E[0] - 26} ${E[1] - 30}`} stroke={SK.light} strokeWidth={6} strokeLinecap="round" opacity={0.8} />
        <path d={limb([66, 200], [200, 760], 74, 80, 84)} fill={INK} stroke={INK} strokeWidth={5} />
        <path d={limb([66, 200], [200, 760], 74, 80, 84)} fill={SHIRT} />
        <path d="M88 196 L220 740" stroke={SHIRT_SH} strokeWidth={16} strokeLinecap="round" />
        <path d="M-30 20 C-32 40 -18 66 6 80 L54 76 C52 56 42 30 32 16 Z" fill={SK.base} stroke={SK.line} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M14 26 C28 34 40 52 50 72 L54 76 C46 60 40 40 32 16Z" fill={SK.shade} opacity={0.7} />
        {[3, 2, 1, 0].map((i) => (
          <Finger key={i} x={fx[i]} w={fw[i]} y0={tips[i]} y1={30} />
        ))}
        <path d={limb([-26, 40], [-36, 2], 18, 17, 15)} fill={SK.base} stroke={SK.line} strokeWidth={2.4} strokeLinejoin="round" />
        <ellipse cx={-35} cy={6} rx={5} ry={4} fill={SK.light} stroke={SK.line} strokeWidth={1.3} />
      </g>
    </svg>
  );
};

/** 메인 스피커: (x, y) 왼쪽 위, 폭 w, 높이 h. 위에 이름과 고음 혼, 아래에 우퍼 */
export const Speaker: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => {
  const r = w * 0.3;
  const cy = h - r - 24;
  return (
    <g transform={`translate(${x} ${y})`} style={{filter: 'drop-shadow(0 8px 16px rgba(21,23,26,0.22))'}}>
      <rect x={0} y={0} width={w} height={h} rx={16} fill="#2b2f35" stroke={INK} strokeWidth={3} />
      <rect x={8} y={8} width={w - 16} height={h - 16} rx={11} fill="#363b42" />
      <text x={w / 2} y={52} textAnchor="middle" fontSize={30} fontWeight={800} fill="#fff">
        메인 스피커
      </text>
      {/* 고음 혼 */}
      <path d={`M${w / 2 - 62} ${110} L${w / 2 + 62} ${110} L${w / 2 + 26} ${160} L${w / 2 - 26} ${160} Z`} fill="#1c1f23" stroke="#6b7179" strokeWidth={3} strokeLinejoin="round" />
      <rect x={w / 2 - 10} y={128} width={20} height={14} rx={3} fill="#555b64" />
      {/* 우퍼 */}
      <circle cx={w / 2} cy={cy} r={r} fill="#1c1f23" stroke="#6b7179" strokeWidth={4} />
      <circle cx={w / 2} cy={cy} r={r * 0.62} fill="#2e3237" />
      <circle cx={w / 2} cy={cy} r={r * 0.24} fill="#8a9099" />
      <path d={`M${w / 2 - r * 0.7} ${cy - r * 0.55} A${r * 0.9} ${r * 0.9} 0 0 1 ${w / 2 + r * 0.1} ${cy - r * 0.85}`} fill="none" stroke="#7b818a" strokeWidth={3} strokeLinecap="round" />
    </g>
  );
};

/** 마이크 스탠드(세발 받침 + 기둥 + 클립에 꽂은 손 마이크). 기둥 x = cx, 받침 바닥 y = by, 마이크 머리 가운데 y = hy */
export const MicStand: React.FC<{cx: number; by: number; hy: number}> = ({cx, by, hy}) => {
  const top = hy + 112;
  return (
    <g style={{filter: 'drop-shadow(0 8px 16px rgba(21,23,26,0.22))'}}>
      {/* 세발 받침 */}
      <path d={`M${cx} ${by - 70} L${cx - 70} ${by} M${cx} ${by - 70} L${cx + 70} ${by} M${cx} ${by - 70} L${cx + 14} ${by - 6}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d={`M${cx} ${by - 70} L${cx - 70} ${by} M${cx} ${by - 70} L${cx + 70} ${by}`} stroke="#5c626a" strokeWidth={7} strokeLinecap="round" />
      {/* 기둥: 아래 굵은 관, 위 가는 관, 조임쇠 */}
      <rect x={cx - 11} y={(top + by) / 2} width={22} height={(by - 70 - (top + by) / 2) + 4} rx={6} fill="#3a3f46" stroke={INK} strokeWidth={3} />
      <rect x={cx - 7} y={top} width={14} height={(by - top) / 2 + 2} rx={5} fill="#6b7179" stroke={INK} strokeWidth={3} />
      <rect x={cx - 18} y={(top + by) / 2 - 16} width={36} height={22} rx={6} fill="#2b2f35" stroke={INK} strokeWidth={3} />
      {/* 마이크 줄: 기둥을 따라 내려간다 */}
      <path d={`M${cx + 10} ${hy + 96} C${cx + 30} ${hy + 160} ${cx + 22} ${by - 140} ${cx + 18} ${by - 40}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      {/* 클립 */}
      <path d={`M${cx - 16} ${top + 4} L${cx - 20} ${top - 22} L${cx + 20} ${top - 22} L${cx + 16} ${top + 4} Z`} fill="#2b2f35" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      {/* 손 마이크: 몸통(아래가 좁다) + 망 */}
      <path d={`M${cx - 13} ${hy + 102} L${cx - 22} ${hy + 30} L${cx + 22} ${hy + 30} L${cx + 13} ${hy + 102} Z`} fill="#2b2f35" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d={`M${cx - 15} ${hy + 40} L${cx - 11} ${hy + 92}`} stroke="#555b64" strokeWidth={5} strokeLinecap="round" />
      <rect x={cx - 25} y={hy + 22} width={50} height={14} rx={4} fill="#8a9099" stroke={INK} strokeWidth={3} />
      <circle cx={cx} cy={hy} r={34} fill="#9aa0a8" stroke={INK} strokeWidth={3.5} />
      <path d={`M${cx - 30} ${hy - 10} L${cx + 30} ${hy - 10} M${cx - 33} ${hy + 4} L${cx + 33} ${hy + 4} M${cx - 30} ${hy + 18} L${cx + 30} ${hy + 18} M${cx - 16} ${hy - 30} L${cx - 16} ${hy + 30} M${cx} ${hy - 34} L${cx} ${hy + 34} M${cx + 16} ${hy - 30} L${cx + 16} ${hy + 30}`} stroke="#6b7179" strokeWidth={2} />
      <path d={`M${cx - 22} ${hy - 18} A26 26 0 0 1 ${cx - 2} ${hy - 28}`} fill="none" stroke="#d8dce1" strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};
