import React from 'react';
import {Floor, INK, GRN, RED, YEL, LBL} from '../15-phantom-power-48v/Draw';

// 23 물건 그림. 좌표는 1080×1920 화면 좌표. 빛은 왼쪽 위 하나(스킬 video-screen-rules 5절):
// 면 밝기 셋, 둥근 것은 두 톤 + 빛 맺힘, 바닥 그늘 두 겹(Floor), 떠 있는 것(딱지 · 말풍선 · 덮개 · 단추)은 #e23-lift(공용 sh-lift와 같은 두 겹, 작은 물건에서 둘째 그늘이 잘려 네모 자국이 남지 않게 필터 칸만 넓혔다).
// 판에 그려진 것(칸 · 홈 · 미터 칸 · 덮는 곳 면)에는 그늘을 주지 않는다.
export {INK, GRN, RED, YEL, LBL};
export type R4 = [number, number, number, number];

/** 판 안의 칸(목차 칸 · 예배당 구역): 옅은 회색 면 + 윗 테두리 안쪽 흰 빛줄. ring: 노랑(다음) · 초록(끝냄) */
export const Zone: React.FC<{r: R4; fill?: string; ring?: string; ringOp?: number; rx?: number}> = ({r, fill = '#eef0f2', ring, ringOp = 1, rx = 26}) => (
  <g>
    <rect x={r[0]} y={r[1]} width={r[2]} height={r[3]} rx={rx} fill={fill} />
    <path d={`M${r[0] + rx} ${r[1] + 4} L${r[0] + r[2] - rx} ${r[1] + 4}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    {ring && ringOp > 0 ? <rect x={r[0] + 4} y={r[1] + 4} width={r[2] - 8} height={r[3] - 8} rx={rx - 4} fill="none" stroke={ring} strokeWidth={8} opacity={ringOp} /> : null}
  </g>
);

/** 칸 번호(먹색 원 + 노란 숫자). done이면 초록 원 + 흰 숫자(정리 화면에도 번호가 남는다) */
export const Num: React.FC<{x: number; y: number; n: number; done?: number; r?: number}> = ({x, y, n, done = 0, r = 32}) => (
  <g filter="url(#e23-lift)">
    <circle cx={x} cy={y} r={r} fill={done > 0.5 ? '#0a7548' : INK} />
    <text x={x} y={y + r * 0.42} fontSize={r * 1.25} fontWeight={900} fill={done > 0.5 ? '#fff' : YEL} textAnchor="middle">
      {n}
    </text>
  </g>
);

/** 사람 점(위에서 본 사람): 노란 원, 두 톤 + 빛 맺힘 */
export const Person: React.FC<{x: number; y: number; r?: number; op?: number}> = ({x, y, r = 26, op = 1}) =>
  op <= 0 ? null : (
    <g filter="url(#e23-lift)" opacity={op}>
      <circle cx={x} cy={y} r={r} fill="#c98f00" stroke={INK} strokeWidth={4} />
      <circle cx={x - r * 0.08} cy={y - r * 0.08} r={r * 0.78} fill={YEL} />
      <ellipse cx={x - r * 0.35} cy={y - r * 0.4} rx={r * 0.26} ry={r * 0.14} fill="#fff" opacity={0.6} transform={`rotate(-35 ${x - r * 0.35} ${y - r * 0.4})`} />
    </g>
  );

/** 인도자: 사람 점 + 오른쪽 위로 든 작은 마이크 */
export const Leader: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g>
    <g filter="url(#e23-lift)">
      <path d={`M${x + 18} ${y - 6} L${x + 40} ${y - 30}`} stroke="#2b2f34" strokeWidth={9} strokeLinecap="round" />
      <circle cx={x + 44} cy={y - 34} r={11} fill="#c3c9d0" stroke={INK} strokeWidth={3} />
    </g>
    <Person x={x} y={y} r={28} />
  </g>
);

/** 위에서 본 앉은 사람 머리(작게). lit: 초록 = 잘 들림, dim: 흐림 */
export const Head: React.FC<{x: number; y: number; c: 'lit' | 'dim' | 'base'}> = ({x, y, c}) => {
  const [f, s] = c === 'lit' ? [GRN, '#0b7a4a'] : c === 'dim' ? ['#e3e6ea', '#c3c9d0'] : ['#c3c9d0', '#8d959f'];
  return (
    <g>
      <path d={`M${x - 24} ${y + 26} Q${x - 24} ${y + 6} ${x} ${y + 4} Q${x + 24} ${y + 6} ${x + 24} ${y + 26} Z`} fill={s} stroke={INK} strokeWidth={2.5} opacity={c === 'dim' ? 0.6 : 1} />
      <circle cx={x} cy={y - 8} r={16} fill={f} stroke={INK} strokeWidth={2.5} opacity={c === 'dim' ? 0.6 : 1} />
      <ellipse cx={x - 6} cy={y - 14} rx={5} ry={2.6} fill="#fff" opacity={0.6} />
    </g>
  );
};

/** 가로 미터(파인 칸 + 채움). v = 0~1. 0.45 아래는 노랑 */
export const HMeter: React.FC<{x: number; y: number; w: number; v: number; blink?: number}> = ({x, y, w, v, blink = 0}) => {
  const ww = Math.max(0, Math.min(1, v)) * (w - 8);
  return (
    <g>
      <rect x={x} y={y} width={w} height={22} rx={8} fill="#d7dade" />
      <rect x={x + 2} y={y + 2} width={w - 4} height={6} rx={3} fill="#000" opacity={0.14} />
      {ww > 0 ? <rect x={x + 4} y={y + 4} width={ww} height={14} rx={6} fill={v < 0.45 ? YEL : GRN} /> : null}
      {blink > 0 ? <rect x={x - 6} y={y - 6} width={w + 12} height={34} rx={14} fill="none" stroke={YEL} strokeWidth={6} opacity={blink} /> : null}
    </g>
  );
};

/** 단추(SOLO · MUTE). on: 노랑(SOLO) · 빨강(MUTE) 불. 떠 있는 것이라 sh-lift, 누르는 동안 sh-press */
export const Btn: React.FC<{x: number; y: number; w: number; h: number; s: string; on?: 'yel' | 'red' | null; press?: boolean; size?: number; glow?: number}> = ({x, y, w, h, s, on, press, size = 24, glow = 0}) => {
  const [top, bot, fg] = on === 'yel' ? ['#ffe08a', YEL, INK] : on === 'red' ? ['#ff8a84', RED, '#fff'] : ['#ffffff', '#dfe2e6', INK];
  return (
    <g>
      {glow > 0 ? <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx={20} fill={on === 'red' ? RED : YEL} opacity={0.35 * glow} filter="url(#sh-soft)" /> : null}
      <g filter={press ? 'url(#sh-press)' : 'url(#e23-lift)'} transform={press ? 'translate(2 3)' : undefined}>
        <rect x={x} y={y} width={w} height={h} rx={12} fill={bot} stroke={INK} strokeWidth={3} />
        <rect x={x + 3} y={y + 3} width={w - 6} height={h * 0.45} rx={9} fill={top} />
        <path d={`M${x + 12} ${y + 5} L${x + w - 12} ${y + 5}`} stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
        <text x={x + w / 2} y={y + h / 2 + size * 0.36} fontSize={size} fontWeight={800} fill={fg} textAnchor="middle">
          {s}
        </text>
      </g>
    </g>
  );
};

/** 헤드폰(앞에서 본 밀폐형): 머리띠 + 귀 덮개 둘. (cx, cy) = 귀 덮개 가운데 높이, w = 두 덮개 사이 */
export const Headphone: React.FC<{cx: number; cy: number; w?: number; sc?: number}> = ({cx, cy, w = 120, sc = 1}) => (
  <g transform={`translate(${cx} ${cy}) scale(${sc})`}>
    <g filter="url(#e23-lift)">
      <path d={`M${-w / 2} 0 L${-w / 2} -30 A${w / 2} ${w / 2 + 14} 0 0 1 ${w / 2} -30 L${w / 2} 0`} fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
      <path d={`M${-w / 2} 0 L${-w / 2} -30 A${w / 2} ${w / 2 + 14} 0 0 1 ${w / 2} -30 L${w / 2} 0`} fill="none" stroke="#4c535b" strokeWidth={10} strokeLinecap="round" />
      <path d={`M${-w / 2 + 12} -54 A${w / 2 - 6} ${w / 2} 0 0 1 ${-6} ${-w / 2 - 12}`} fill="none" stroke="#9aa1a9" strokeWidth={4} strokeLinecap="round" />
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <rect x={sd * (w / 2) - 26} y={-30} width={52} height={78} rx={24} fill="#2b2f34" stroke={INK} strokeWidth={3.5} />
          <rect x={sd * (w / 2) - 20} y={-24} width={22} height={66} rx={11} fill="#555c64" />
          <ellipse cx={sd * (w / 2) - 10} cy={-14} rx={6} ry={4} fill="#fff" opacity={0.5} />
        </g>
      ))}
    </g>
  </g>
);

/** 「?」 덮개(먹색 판, 노란 물음표). 떠 있는 것 */
export const Cover: React.FC<{r: R4; q?: number; tilt?: number; qc?: string}> = ({r, q = 120, tilt = 0, qc = YEL}) => (
  <g filter="url(#e23-lift)">
    <rect x={r[0]} y={r[1]} width={r[2]} height={r[3]} rx={22} fill="#2b2f34" stroke={INK} strokeWidth={3} />
    <rect x={r[0] + 3} y={r[1] + 3} width={r[2] - 6} height={r[3] * 0.32} rx={19} fill="#4a4f57" />
    <path d={`M${r[0] + 22} ${r[1] + 7} L${r[0] + r[2] - 22} ${r[1] + 7}`} stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.45} />
    <text x={r[0] + r[2] / 2} y={r[1] + r[3] / 2 + q * 0.36} fontSize={q} fontWeight={900} fill={qc} textAnchor="middle" transform={tilt ? `rotate(${tilt} ${r[0] + r[2] / 2} ${r[1] + r[3] / 2})` : undefined}>
      ?
    </text>
  </g>
);

/** 말풍선(떠 있는 것). (x, y) = 가운데, tail: 꼬리 방향 */
export const Bubble: React.FC<{x: number; y: number; s: string; size?: number; sc?: number; tail?: 'up' | 'down'; tx?: number; rot?: number}> = ({x, y, s, size = 40, sc = 1, tail = 'up', tx = -120, rot = 0}) => {
  if (sc <= 0) return null;
  const w = [...s].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? size * 0.98 : size * 0.5), 0) + 64;
  const h = size + 40;
  const tl = tail === 'up' ? `M${tx - 18} ${-h / 2 + 2} L${tx + 4} ${-h / 2 - 30} L${tx + 22} ${-h / 2 + 2} Z` : `M${tx - 18} ${h / 2 - 2} L${tx + 4} ${h / 2 + 30} L${tx + 22} ${h / 2 - 2} Z`;
  return (
    <g filter="url(#e23-lift)" transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
      <path d={tl} fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="#fff" stroke={INK} strokeWidth={4} />
      <path d={tl} fill="#fff" stroke="none" transform={tail === 'up' ? 'translate(0 5)' : 'translate(0 -5)'} />
      <text y={size * 0.36} fontSize={size} fontWeight={800} fill={INK} textAnchor="middle">
        {s}
      </text>
    </g>
  );
};

/** 그림 정의: 손잡이 두 톤(21편과 같은 값), 덮개 틈의 빨간 불 */
export const ICONS = `
<linearGradient id="e21-knob" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c535b"/><stop offset="0.48" stop-color="#4c535b"/><stop offset="0.48" stop-color="#1f2226"/><stop offset="1" stop-color="#1f2226"/></linearGradient>
<linearGradient id="e21-cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a717a"/><stop offset="1" stop-color="#2a2e33"/></linearGradient>
<filter id="e23-lift" x="-60%" y="-60%" width="240%" height="260%"><feDropShadow dx="6" dy="10" stdDeviation="2.5" flood-color="#15171a" flood-opacity="0.32"/><feDropShadow dx="10" dy="22" stdDeviation="12" flood-color="#15171a" flood-opacity="0.18"/></filter>
<radialGradient id="e23-glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff5a50" stop-opacity="0.95"/><stop offset="0.55" stop-color="#f0443c" stop-opacity="0.5"/><stop offset="1" stop-color="#f0443c" stop-opacity="0"/></radialGradient>`;
