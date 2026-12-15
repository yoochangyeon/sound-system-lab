import React from 'react';
import type {Cam} from '../../shared/motion';
import {Floor, INK, GRN, RED, YEL, LBL} from '../15-phantom-power-48v/Draw';

// 21 물건 그림. 좌표는 1080×1920 화면 좌표. 빛은 왼쪽 위 하나(스킬 video-screen-rules 5절):
// 면 밝기 셋(윗면 밝게 · 앞면 · 오른쪽 · 아랫단 어둡게), 둥근 손잡이는 두 톤 + 빛 맺힘, 바닥 그늘 두 겹(Floor), 떠 있는 것은 #sh-lift.
// 신호 선 · 갈림 점 · 막대 칸은 판에 그려진 것이라 그늘을 주지 않는다.
export {INK, GRN, RED, YEL, LBL};

/** 판 안에 보이는 범위(카메라 축 c, 배율 k). 판은 x 60~1020 · y 400~1280 */
export const view = (c: Cam) => ({
  x0: c.x - (c.x - 60) / c.k,
  x1: c.x + (1020 - c.x) / c.k,
  y0: c.y - (c.y - 400) / c.k,
  y1: c.y + (1280 - c.y) / c.k,
});
/** 판 좌표 x가 화면에 찍히는 x */
const c0 = (c: Cam, x: number) => c.x + (x - c.x) * c.k;
/** 글자 폭 어림(한글 0.98 · 그 밖 0.58 × 크기) */
export const textW = (s: string, size: number) => [...s].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? size * 0.98 : size * 0.58), 0);

/** 물건 이름표(물건 위쪽). 카메라가 밀려 글자가 판 밖에 걸치면 사라진다(반쯤 잘린 글자를 두지 않는다) */
export const Label: React.FC<{x: number; y: number; s: string; cam: Cam; size?: number; fill?: string; op?: number}> = ({x, y, s, cam, size = 30, fill = INK, op = 1}) => {
  const w = textW(s, size);
  const v = view(cam);
  // 판 안에 다 들고, 화면에서는 오른쪽 버튼 기둥(960~1080)에 걸치지 않을 때만 보인다
  const sr = c0(cam, x + w / 2);
  const m = Math.min(x - w / 2 - v.x0, v.x1 - (x + w / 2), y - size - v.y0, v.y1 - (y + 6), 958 - sr);
  const o = op * Math.min(1, Math.max(0, m / 6));
  return o <= 0 ? null : (
    <text x={x} y={y} fontSize={size} fontWeight={800} fill={fill} textAnchor="middle" opacity={o}>
      {s}
    </text>
  );
};

/** 손잡이(게인 · AUX 샌드). v = 0~100을 −135°~+135°에 편다. 둘레 눈금(판에 인쇄) + 검은 둥근 손잡이(위 밝고 아래 어두운 두 톤, 왼쪽 위 빛 맺힘) + 흰 표시줄 */
export const knobDeg = (v: number) => -135 + 2.7 * v;
const pol = (cx: number, cy: number, r: number, deg: number): [number, number] => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)];
export const Knob: React.FC<{cx: number; cy: number; r: number; v: number; press?: boolean; ring?: number; sh?: boolean}> = ({cx, cy, r, v, press, ring = 0, sh = true}) => {
  const deg = knobDeg(v);
  const [px0, py0] = pol(cx, cy, r * 0.22, deg);
  const [px1, py1] = pol(cx, cy, r * 0.86, deg);
  const sw = Math.max(3, r * 0.06);
  return (
    <g>
      {[...Array(11)].map((_, i) => {
        const a = -135 + 27 * i;
        const [x0, y0] = pol(cx, cy, r * 1.16, a);
        const [x1, y1] = pol(cx, cy, r * (i % 5 === 0 ? 1.4 : 1.3), a);
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={INK} strokeWidth={sw} strokeLinecap="round" />;
      })}
      {sh ? <Floor x={cx} y={cy + r * 0.92} w={r * 2} h={r * 0.12} /> : null}
      <g filter={sh ? (press ? 'url(#sh-press)' : 'url(#sh-lift)') : undefined}>
        <circle cx={cx} cy={cy} r={r} fill="url(#e21-knob)" stroke={INK} strokeWidth={sw} />
        <circle cx={cx} cy={cy} r={r * 0.74} fill="url(#e21-cap)" stroke={INK} strokeWidth={sw * 0.7} />
        <ellipse cx={cx - r * 0.38} cy={cy - r * 0.42} rx={r * 0.2} ry={r * 0.1} fill="#fff" opacity={0.5} transform={`rotate(-38 ${cx - r * 0.38} ${cy - r * 0.42})`} />
        <line x1={px0} y1={py0} x2={px1} y2={py1} stroke="#fff" strokeWidth={r * 0.12} strokeLinecap="round" />
      </g>
      {ring > 0 ? <circle cx={cx} cy={cy} r={r * 1.62} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={ring} /> : null}
    </g>
  );
};

/** 페이더: 파인 홈(안쪽 위 어둡게, 아래 테두리 밝게) + 떠 있는 손잡이(두 톤, 윗 빛줄). y = 손잡이 가운데 */
export const Fader: React.FC<{x: number; top: number; bot: number; y: number; press?: boolean; ring?: number; ghost?: number}> = ({x, top, bot, y, press, ring = 0, ghost}) => (
  <g>
    <rect x={x - 9} y={top} width={18} height={bot - top} rx={9} fill="#2b2e31" />
    <rect x={x - 7} y={top + 3} width={14} height={14} rx={7} fill="#000" opacity={0.5} />
    <path d={`M${x - 4} ${bot - 1.5} L${x + 4} ${bot - 1.5}`} stroke="#c9ced5" strokeWidth={3} strokeLinecap="round" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <line key={i} x1={x + 18} y1={top + 18 + i * ((bot - top - 36) / 6)} x2={x + (i === 2 ? 40 : 30)} y2={top + 18 + i * ((bot - top - 36) / 6)} stroke={LBL} strokeWidth={3} strokeLinecap="round" />
    ))}
    {ghost !== undefined ? <rect x={x - 32} y={ghost - 16} width={64} height={32} rx={7} fill="none" stroke="#8a8f96" strokeWidth={4} strokeDasharray="10 7" /> : null}
    <g filter={press ? 'url(#sh-press)' : 'url(#sh-lift)'}>
      <rect x={x - 32} y={y - 16} width={64} height={32} rx={7} fill="#4c535b" stroke={INK} strokeWidth={3.5} />
      <rect x={x - 28} y={y - 13} width={56} height={11} rx={5} fill="#7d858f" />
      <rect x={x - 24} y={y - 11} width={48} height={3} rx={1.5} fill="#fff" opacity={0.7} />
      <line x1={x - 26} y1={y + 5} x2={x + 26} y2={y + 5} stroke="#fff" strokeWidth={3} />
    </g>
    {ring > 0 ? <rect x={x - 46} y={y - 30} width={92} height={60} rx={14} fill="none" stroke={YEL} strokeWidth={8} opacity={ring} /> : null}
  </g>
);

/** 크기 막대(파인 칸) + 채움 + 「리허설에서 맞춘 자리」 굵은 점선. h = 채운 높이(px) */
export const Bar: React.FC<{x: number; top: number; bot: number; h: number; color: string; mark: number; markOp: number}> = ({x, top, bot, h, color, mark, markOp}) => {
  const hh = Math.max(0, Math.min(bot - top - 8, h));
  return (
    <g>
      <rect x={x} y={top} width={36} height={bot - top} rx={9} fill="#d7dade" />
      <rect x={x + 2} y={top + 2} width={32} height={10} rx={5} fill="#000" opacity={0.16} />
      <path d={`M${x + 8} ${bot - 1.5} L${x + 28} ${bot - 1.5}`} stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      {hh > 0 ? <rect x={x + 5} y={bot - 4 - hh} width={26} height={hh} rx={6} fill={color} /> : null}
      {hh > 6 ? <rect x={x + 8} y={bot - 4 - hh + 3} width={6} height={Math.max(0, hh - 6)} rx={3} fill="#fff" opacity={0.35} /> : null}
      {markOp > 0 ? <line x1={x - 16} y1={mark} x2={x + 52} y2={mark} stroke={INK} strokeWidth={6} strokeDasharray="12 7" opacity={markOp} /> : null}
    </g>
  );
};

/** 무대 모니터(웨지) 비스듬히 본 모습. 옆판 + 철망 든 경사면(윗면, 가장 밝다) + 짧은 앞면(어둡다). 07편 커버의 웨지와 같은 비율
 *  (Yamaha DHR12M 제조사 사진을 보고 그린 옆모습, 07편 Cover.tsx 머리 주석). 원점은 옆판 왼쪽 위, s = 배율 */
export const Wedge: React.FC<{x: number; y: number; s: number; sh?: boolean; side?: string; top?: string; front?: string; sw?: number}> = ({
  x,
  y,
  s,
  sh = true,
  side = '#e4e8ec',
  top = '#f6f8fa',
  front = '#c3cad1',
  sw = 3.5,
}) => {
  const P = [
    [0, 300],
    [0, 97],
    [67, 0],
    [397, 207],
    [362, 300],
  ];
  const d = [216, -125];
  const at = (p: number[], k = 0) => `${x + (p[0] + d[0] * k) * s},${y + (p[1] + d[1] * k) * s}`;
  const face = (a: number[], b: number[]) => `M${at(a)} L${at(b)} L${at(b, 1)} L${at(a, 1)} Z`;
  const lerp = (a: number[], b: number[], u: number) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const g0 = lerp(P[2], P[3], 0.06);
  const g1 = lerp(P[2], P[3], 0.94);
  const gq = (p: number[], k: number) => [p[0] + d[0] * k, p[1] + d[1] * k];
  const grill = [gq(g0, 0.06), gq(g1, 0.06), gq(g1, 0.94), gq(g0, 0.94)];
  const dots: React.ReactNode[] = [];
  const nI = s > 0.5 ? 18 : 9;
  const nJ = s > 0.5 ? 12 : 6;
  for (let i = 1; i < nI; i++)
    for (let j = 1; j < nJ; j++) {
      const p = gq(lerp(g0, g1, i / nI), 0.06 + (0.88 * j) / nJ);
      dots.push(<circle key={`${i}-${j}`} cx={x + p[0] * s} cy={y + p[1] * s} r={Math.max(1.6, 2.4 * s * (s > 0.5 ? 1 : 1.8))} fill="#6b6f76" />);
    }
  const cx = x + (182 + 108) * s;
  return (
    <g strokeLinejoin="round">
      {sh ? <Floor x={cx} y={y + 300 * s} w={560 * s} h={10} /> : null}
      <path d={face(P[1], P[2])} fill={top} stroke={INK} strokeWidth={sw} />
      <path d={face(P[2], P[3])} fill={top} stroke={INK} strokeWidth={sw} />
      <path d={`M${grill.map((p) => `${x + p[0] * s},${y + p[1] * s}`).join(' L')} Z`} fill="#2b2e33" stroke={INK} strokeWidth={sw * 0.8} />
      {dots}
      {/* 철망 위 가장자리에 빛 한 줄(빛은 왼쪽 위) */}
      <path d={`M${x + gq(g0, 0.06)[0] * s} ${y + gq(g0, 0.06)[1] * s} L${x + gq(g0, 0.94)[0] * s} ${y + gq(g0, 0.94)[1] * s}`} stroke="#fff" strokeWidth={Math.max(2, 3 * s)} opacity={0.55} />
      <path d={face(P[3], P[4])} fill={front} stroke={INK} strokeWidth={sw} />
      <path d={`M${P.map((p) => at(p)).join(' L')} Z`} fill={side} stroke={INK} strokeWidth={sw} />
      <circle cx={x + 182 * s} cy={y + 185 * s} r={42 * s} fill="#fff" stroke={INK} strokeWidth={sw} />
      <circle cx={x + 182 * s} cy={y + 185 * s} r={27 * s} fill="#2b2e33" stroke={INK} strokeWidth={sw * 0.7} />
      <rect x={x + 22 * s} y={y + 300 * s} width={38 * s} height={13 * s} rx={3} fill={INK} />
      <rect x={x + 318 * s} y={y + 300 * s} width={38 * s} height={13 * s} rx={3} fill={INK} />
    </g>
  );
};

/** 터지는 표시: 소리가 나는 물건(스피커 · 모니터 · 노래하는 사람)에만 쓴다. 가운데에서 바깥으로 짧은 선, u = 0~1 */
export const Burst: React.FC<{cx: number; cy: number; u: number; r?: number; color?: string; n?: number; from?: number; span?: number}> = ({cx, cy, u, r = 70, color = YEL, n = 10, from = 0, span = 360}) => {
  if (u <= 0 || u >= 1) return null;
  const r0 = r + r * 0.7 * u;
  const op = Math.sin(Math.PI * u);
  return (
    <g opacity={op}>
      {[...Array(n)].map((_, i) => {
        const a = ((from + (span === 360 ? (i * span) / n : (i * span) / (n - 1)) - 90) * Math.PI) / 180;
        const p0 = [cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)];
        const p1 = [cx + (r0 + r * 0.5) * Math.cos(a), cy + (r0 + r * 0.5) * Math.sin(a)];
        return (
          <g key={i}>
            <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={INK} strokeWidth={15} strokeLinecap="round" />
            <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={color} strokeWidth={8} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

/** 구슬(소리 한 덩이): 떠 있는 것이라 두 겹 그림자 */
export const Bead: React.FC<{x: number; y: number; r?: number; c?: string; op?: number}> = ({x, y, r = 20, c = GRN, op = 1}) =>
  op <= 0 ? null : (
    <g filter="url(#sh-lift)" opacity={op}>
      <circle cx={x} cy={y} r={r} fill={c} stroke={INK} strokeWidth={3.5} />
      <ellipse cx={x - r * 0.35} cy={y - r * 0.4} rx={r * 0.3} ry={r * 0.18} fill="#fff" opacity={0.7} transform={`rotate(-35 ${x - r * 0.35} ${y - r * 0.4})`} />
    </g>
  );

/** 노래하는 사람(가슴 위): 머리 · 머리카락 · 어깨. 얼굴은 그리지 않는다(이 편은 사람이 주인공이 아니다) */
export const Singer: React.FC<{cx: number; top: number}> = ({cx, top}) => (
  <g>
    <g className="s2">
      {/* 어깨 · 몸통: 윗면 밝게 · 오른쪽 어둡게 */}
      <path d={`M${cx - 100} ${top + 260} Q${cx - 100} ${top + 150} ${cx} ${top + 140} Q${cx + 100} ${top + 150} ${cx + 100} ${top + 260} Z`} fill="#5b7fa6" stroke={INK} strokeWidth={3.5} />
      <path d={`M${cx - 86} ${top + 200} Q${cx - 70} ${top + 160} ${cx - 10} ${top + 152}`} fill="none" stroke="#9db8d4" strokeWidth={8} strokeLinecap="round" />
      <path d={`M${cx + 60} ${top + 164} Q${cx + 94} ${top + 190} ${cx + 96} ${top + 256} L${cx + 70} ${top + 256} Z`} fill="#3f5f82" />
      <rect x={cx - 22} y={top + 104} width={44} height={42} fill="#dc9f82" stroke={INK} strokeWidth={3} />
      {/* 머리 */}
      <circle cx={cx} cy={top + 62} r={56} fill="#f5c9ad" stroke={INK} strokeWidth={3.5} />
      <path d={`M${cx + 30} ${top + 20} A56 56 0 0 1 ${cx + 40} ${top + 102} A70 70 0 0 0 ${cx + 30} ${top + 20} Z`} fill="#dc9f82" />
      <path d={`M${cx - 58} ${top + 56} Q${cx - 50} ${top} ${cx} ${top + 4} Q${cx + 52} ${top + 2} ${cx + 58} ${top + 56} Q${cx + 30} ${top + 26} ${cx - 58} ${top + 56} Z`} fill="#2b2e33" stroke={INK} strokeWidth={3} />
      <ellipse cx={cx - 22} cy={top + 18} rx={14} ry={6} fill="#fff" opacity={0.35} transform={`rotate(-20 ${cx - 22} ${top + 18})`} />
    </g>
  </g>
);

/** 방송실 믹서(먹색 상자): 윗면 밝게 · 아랫단 어둡게 + 작은 손잡이 줄과 페이더 줄 */
export const Mixer: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g>
    <Floor x={x + w / 2} y={y + h} w={w} h={14} />
    <g>
      <rect x={x} y={y} width={w} height={h} rx={16} fill="#3a3f46" />
      <rect x={x + 3} y={y + 3} width={w - 6} height={h * 0.18} rx={13} fill="#555c64" />
      <rect x={x + 3} y={y + h * 0.84} width={w - 6} height={h * 0.16 - 3} rx={13} fill="#22262b" />
      <rect x={x + 12} y={y + 6} width={w - 24} height={4} rx={2} fill="#fff" opacity={0.4} />
      {[...Array(8)].map((_, i) => {
        const cx = x + 26 + i * ((w - 52) / 7);
        return (
          <g key={i}>
            <circle cx={cx} cy={y + h * 0.36} r={8} fill="#15171a" stroke="#8d959f" strokeWidth={2} />
            <rect x={cx - 3} y={y + h * 0.52} width={6} height={h * 0.26} rx={3} fill="#15171a" />
            <rect x={cx - 9} y={y + h * 0.6 + ((i * 7) % 11)} width={18} height={8} rx={2} fill="#c3c9d0" />
          </g>
        );
      })}
      <rect x={x} y={y} width={w} height={h} rx={16} fill="none" stroke={INK} strokeWidth={3.5} />
    </g>
  </g>
);

/** 앉은 사람(뒤통수): 위 밝은 두 톤 */
export const Seat: React.FC<{cx: number; cy: number; lit: number; hi?: boolean}> = ({cx, cy, lit, hi}) => (
  <g>
    <path d={`M${cx - 26} ${cy + 30} Q${cx - 26} ${cy + 8} ${cx} ${cy + 6} Q${cx + 26} ${cy + 8} ${cx + 26} ${cy + 30} Z`} fill={hi ? '#c99400' : lit > 0.5 ? '#0b7a4a' : '#8d959f'} stroke={INK} strokeWidth={2.5} />
    <circle cx={cx} cy={cy - 8} r={17} fill={hi ? YEL : lit > 0.5 ? GRN : '#c3c9d0'} stroke={INK} strokeWidth={2.5} />
    <ellipse cx={cx - 6} cy={cy - 15} rx={6} ry={3} fill="#fff" opacity={0.6} />
  </g>
);

/** 꺾은 선 위의 u(0~1) 자리와 지나온 점들 */
export function walk(pts: [number, number][], u: number) {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let L = seg.reduce((a, b) => a + b, 0) * Math.min(1, Math.max(0, u));
  const done: [number, number][] = [pts[0]];
  for (let i = 0; i < seg.length; i++) {
    if (L <= seg[i]) {
      const f = L / seg[i];
      const p: [number, number] = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
      done.push(p);
      return {p, done};
    }
    L -= seg[i];
    done.push(pts[i + 1]);
  }
  return {p: pts[pts.length - 1], done};
}
export const ptsStr = (p: [number, number][]) => p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');

/** 그림 정의: 손잡이 두 톤 */
export const ICONS = `
<linearGradient id="e21-knob" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c535b"/><stop offset="0.48" stop-color="#4c535b"/><stop offset="0.48" stop-color="#1f2226"/><stop offset="1" stop-color="#1f2226"/></linearGradient>
<linearGradient id="e21-cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a717a"/><stop offset="1" stop-color="#2a2e33"/></linearGradient>`;
