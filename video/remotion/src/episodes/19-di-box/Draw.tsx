import React from 'react';
import {Floor, INK, GRN, RED, YEL, LBL, CABLE} from '../15-phantom-power-48v/Draw';
import {Di3D, VIEW_IN, boundsOf, hullPath} from './Di3D';

// 19 물건 그림. 좌표는 1080×1920 화면 좌표. 빛은 왼쪽 위 하나(스킬 video-screen-rules 5절):
// 면 밝기 셋(윗면 밝게 · 왼쪽을 보는 끝면 · 앞면 · 아랫단 어둡게), 둥근 것은 빛 맺힘, 바닥 그늘 두 겹(Floor), 떠 있는 것은 #sh-lift.
// DI 박스는 Radial ProDI 계열 배치(기획서 「아는 그 상자」): 입력 끝 = 왼쪽 INPUT · 오른쪽 THRU · 사이 아래 PAD, 출력 끝 = 왼쪽 XLR OUT · 오른쪽 GROUND LIFT.
// 로고 · 모델명 · 변압기는 그리지 않는다. DI 박스 · 꽂힌 플러그는 3D(Di3D.tsx, 고침 4). 옆모습 55 플러그(TsPlug, s3)는 사이트 그림 F6-3을 실물 6.35mm TS 비율로 다듬었다(고침 3).
export {INK, GRN, RED, YEL, LBL, CABLE};
const M1 = '#eef1f4';
const M2 = '#c3c9d0';
const M3 = '#8d959f';
const CU = '#c98a4b'; // 구리 줄
const CU2 = '#e8b685';
// ── DI 박스: three.js 3D(Di3D.tsx, 고침 4). 그림 S1 좌표에 VIEW_IN 시점으로 놓인다 ──
const BIN = boundsOf(VIEW_IN);
/** 상자의 화면 범위(그림 S1 좌표, 플러그 · 선 빼고) */
export const DI = {x0: BIN.x0, x1: BIN.x1, top: BIN.top, bot: BIN.bot};
/** 작은 DI(그림 A · B · D): S1 그림을 x(왼쪽) · yBottom(바닥)에 k배로 */
export const diXf = (x: number, yBottom: number, k: number) => `translate(${(x - DI.x0 * k).toFixed(2)} ${(yBottom - DI.bot * k).toFixed(2)}) scale(${k.toFixed(4)})`;
/** S1 좌표의 점이 작은 DI에서 놓이는 자리 */
export const diPt = (p: [number, number], x: number, yBottom: number, k: number): [number, number] => [x + (p[0] - DI.x0) * k, yBottom - (DI.bot - p[1]) * k];

/** DI 박스(3D, 그림 S1 좌표). ins = 55 플러그 꽂힌 정도(null이면 없음), xlr = 출력 XLR 플러그, cables = 3D 선(꺼 두면 SVG 선을 꼬리에 잇는다) */
export const DiBox: React.FC<{ins?: number | null; xlr?: boolean; res?: number; cables?: boolean; shadow?: boolean}> = ({ins = null, xlr = false, res = 1.5, cables = true, shadow = true}) => (
  <Di3D v={VIEW_IN} ins={ins} xlr={xlr} res={res} cable55={cables} cableXlr={cables} shadow={shadow} />
);
/** DI 자리를 비워 둔 점선(뺀 뒤 남는 자리) */
const HULL = hullPath(VIEW_IN);
export const DiGhost: React.FC<{xf: string; k: number; op?: number}> = ({xf, k, op = 1}) =>
  op <= 0 ? null : (
    <g transform={xf} opacity={op}>
      <path d={HULL} fill="none" stroke="#a3a9b0" strokeWidth={4 / k} strokeDasharray={`${14 / k} ${10 / k}`} strokeLinejoin="round" />
    </g>
  );

/** 원통 금속 토막(옆모습): 위 밝은 띠 · 세로로 길게 빛줄기 · 본그늘 · 아래 되비친 빛(스킬 video-screen-rules 5절) */
const Cyl: React.FC<{x0: number; x1: number; h: number; w: number; c?: [string, string, string]}> = ({x0, x1, h, w, c = [M1, M2, M3]}) => {
  const y = -h / 2, W = x1 - x0;
  return (
    <g>
      <rect x={x0} y={y} width={W} height={h} fill={c[1]} />
      <rect x={x0} y={y} width={W} height={h * 0.3} fill={c[0]} />
      <rect x={x0} y={y + h * 0.14} width={W} height={Math.max(1, h * 0.09)} fill="#fff" opacity={0.9} />
      <rect x={x0} y={y + h * 0.6} width={W} height={h * 0.26} fill={c[2]} />
      <rect x={x0} y={y + h * 0.86} width={W} height={h * 0.08} fill={c[1]} />
      <rect x={x0} y={y} width={W} height={h} fill="none" stroke={INK} strokeWidth={w} />
    </g>
  );
};

// ── 55 플러그(6.35mm TS) 옆모습: 팁 끝이 (x, y), 오른쪽을 본다. 지역 좌표 1mm ≈ 3.15(금속 축 굵기 20 = 6.35mm) ──
// 팁 끝 0 · 둥근 머리 −11 · 홈 −16 · 팁 목 −25 · 검은 절연 띠 −32 · 금속 축(슬리브) −104 · 받침 −110 · 몸통 앞 −122 · 몸통(손잡이, 가운데 널링) −236 · 고무 꼬리 −310 · 선
export const TsPlug: React.FC<{x: number; y: number; sc: number; cable?: number; ang?: number}> = ({x, y, sc, cable = 0, ang = 0}) => {
  const w = Math.min(3 / sc, 4);
  const c0 = -374 - cable;
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${sc})`}>
      {/* 선 */}
      <rect x={c0} y={-9} width={-306 - c0} height={18} fill="#2a2e33" stroke={INK} strokeWidth={w} />
      <rect x={c0} y={-6} width={-306 - c0} height={3} fill="#fff" opacity={0.25} />
      {/* 고무 꼬리(몸통 쪽이 굵다) + 주름 */}
      <path d="M-310 -12 L-236 -18 L-236 18 L-310 12 Z" fill="#2a2e33" stroke={INK} strokeWidth={w} strokeLinejoin="round" />
      <path d="M-304 -10 L-240 -15" stroke="#fff" strokeWidth={w * 0.8} opacity={0.22} />
      {[...Array(6)].map((_, i) => {
        const xx = -300 + i * 11;
        const hh = 12 + ((xx + 310) / 74) * 6;
        return <line key={i} x1={xx} y1={-hh + 2} x2={xx} y2={hh - 2} stroke="#4c535b" strokeWidth={w * 0.8} />;
      })}
      {/* 금속 몸통(손잡이): 앞뒤 고리 홈 + 가운데 널링 */}
      <Cyl x0={-236} x1={-122} h={40} w={w} />
      {[...Array(13)].map((_, i) => (
        <line key={i} x1={-212 + i * 5} y1={-19} x2={-212 + i * 5} y2={19} stroke={M3} strokeWidth={w * 0.45} />
      ))}
      <line x1={-224} y1={-20} x2={-224} y2={20} stroke={INK} strokeWidth={w * 0.6} />
      <line x1={-138} y1={-20} x2={-138} y2={20} stroke={INK} strokeWidth={w * 0.6} />
      {/* 몸통 앞: 좁아지는 목 + 받침 */}
      <path d="M-122 -20 L-110 -14 L-110 14 L-122 20 Z" fill={M2} stroke={INK} strokeWidth={w} strokeLinejoin="round" />
      <path d="M-122 -20 L-110 -14 L-110 -9 L-122 -12 Z" fill={M1} />
      <Cyl x0={-110} x1={-104} h={26} w={w * 0.8} />
      {/* 금속 축(슬리브) */}
      <Cyl x0={-104} x1={-32} h={20} w={w} />
      {/* 검은 절연 띠 하나 */}
      <rect x={-32} y={-10} width={7} height={20} fill={INK} />
      <rect x={-32} y={-8} width={7} height={2} fill="#fff" opacity={0.25} />
      {/* 팁: 목 · 홈 · 둥근 머리 */}
      <Cyl x0={-25} x1={-16} h={20} w={w * 0.8} />
      <Cyl x0={-16} x1={-11} h={13} w={w * 0.7} />
      <path d="M-11 -10 C-4 -10 0 -5 0 0 C0 5 -4 10 -11 10 Z" fill={M2} stroke={INK} strokeWidth={w * 0.8} strokeLinejoin="round" />
      <path d="M-11 -10 C-6 -10 -2.5 -7.5 -1.2 -4 L-11 -4 Z" fill={M1} />
      <ellipse cx={-7} cy={-5.5} rx={3} ry={1.4} fill="#fff" opacity={0.85} />
    </g>
  );
};

// ── 무대 위 물건 ──
/** 건반(스탠드 위). 몸통 x~x+300, y~y+70, X자 다리는 바닥 floor까지 */
export const Keyboard: React.FC<{x: number; y: number; floor: number}> = ({x, y, floor}) => (
  <g>
    <Floor x={x + 150} y={floor} w={300} h={10} />
    <g className="s2">
      <path d={`M${x + 40} ${y + 70} L${x + 260} ${floor} M${x + 260} ${y + 70} L${x + 40} ${floor}`} stroke="#2a2e33" strokeWidth={12} strokeLinecap="round" />
      <path d={`M${x + 22} ${floor} H${x + 70} M${x + 230} ${floor} H${x + 278}`} stroke="#2a2e33" strokeWidth={12} strokeLinecap="round" />
      <circle cx={x + 150} cy={y + 70 + (floor - y - 70) / 2} r={9} fill={M3} stroke={INK} strokeWidth={3} />
      <rect x={x} y={y} width={300} height={70} rx={10} fill="#3a3f45" stroke={INK} strokeWidth={3} />
      <rect x={x + 8} y={y + 4} width={284} height={5} rx={2.5} fill="#fff" opacity={0.3} />
      <rect x={x + 12} y={y + 16} width={276} height={36} fill="#fff" stroke={INK} strokeWidth={2} />
      {[...Array(19)].map((_, i) => (
        <line key={i} x1={x + 12 + (i + 1) * 13.8} y1={y + 16} x2={x + 12 + (i + 1) * 13.8} y2={y + 52} stroke={INK} strokeWidth={1.5} />
      ))}
      {[0, 1, 3, 4, 5, 7, 8, 10, 11, 12, 14, 15, 17, 18].map((i) => (
        <rect key={i} x={x + 12 + (i + 1) * 13.8 - 4} y={y + 16} width={8} height={21} fill={INK} />
      ))}
      <rect x={x + 12} y={y + 52} width={276} height={6} fill="#000" opacity={0.25} />
    </g>
  </g>
);

/** 무대 박스(먹색 상자, XLR 구멍 2×3) */
export const StageBox: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g>
    <Floor x={x + w / 2} y={y + h} w={w} h={12} />
    <rect x={x} y={y} width={w} height={h} rx={14} fill="#3a3f46" />
    <rect x={x + 3} y={y + 3} width={w - 6} height={h * 0.12} rx={11} fill="#555c64" />
    <rect x={x + 3} y={y + h * 0.88} width={w - 6} height={h * 0.12 - 3} rx={11} fill="#22262b" />
    <rect x={x + 10} y={y + 6} width={w - 20} height={4} rx={2} fill="#fff" opacity={0.4} />
    {[0, 1].map((c) =>
      [0, 1, 2].map((r) => {
        const cx = x + w * (c === 0 ? 0.3 : 0.7);
        const cy = y + h * (0.3 + r * 0.22);
        return (
          <g key={`${c}${r}`}>
            <circle cx={cx} cy={cy} r={21} fill={M3} stroke={INK} strokeWidth={2.5} />
            <circle cx={cx - 1} cy={cy - 1} r={17} fill={M2} />
            <circle cx={cx} cy={cy} r={11} fill="#15171a" />
          </g>
        );
      }),
    )}
    <rect x={x} y={y} width={w} height={h} rx={14} fill="none" stroke={INK} strokeWidth={3.5} />
  </g>
);

// ── 출력 끝(그림 S2): 3D VIEW_OUT. 그림 칸 가운데 · 배율(A의 작은 DI에서 넘어갈 때) ──
export const S2 = {c: [360, 800] as [number, number], w: 520};

// ── 선 속(그림 B · C) ──
/** 연 선: 검은 겉 + 열린 창(속) + 구리 줄들. 줄 위의 물결은 따로 그린다 */
export const OpenCable: React.FC<{x0: number; x1: number; y0: number; y1: number; wires: number[]; ring?: number}> = ({x0, x1, y0, y1, wires, ring = 0}) => (
  <g>
    <g className="s2">
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={(y1 - y0) / 2.6} fill={CABLE} stroke={INK} strokeWidth={3} />
      <rect x={x0 + 14} y={y0 + 6} width={x1 - x0 - 28} height={7} rx={3.5} fill="#fff" opacity={0.25} />
    </g>
    <rect x={x0 + 22} y={y0 + 18} width={x1 - x0 - 44} height={y1 - y0 - 36} rx={14} fill="#f3efe6" stroke={INK} strokeWidth={2.5} />
    <rect x={x0 + 24} y={y0 + 20} width={x1 - x0 - 48} height={10} rx={5} fill="#000" opacity={0.08} />
    {wires.map((wy) => (
      <g key={wy}>
        <line x1={x0 + 22} y1={wy} x2={x1 - 22} y2={wy} stroke={INK} strokeWidth={13} />
        <line x1={x0 + 22} y1={wy} x2={x1 - 22} y2={wy} stroke={CU} strokeWidth={9} />
        <line x1={x0 + 22} y1={wy - 2} x2={x1 - 22} y2={wy - 2} stroke={CU2} strokeWidth={2.5} />
      </g>
    ))}
    {ring > 0
      ? wires.map((wy) => <rect key={wy} x={x0 + 10} y={wy - 22} width={x1 - x0 - 20} height={44} rx={22} fill="none" stroke={YEL} strokeWidth={7} strokeDasharray="16 10" opacity={ring} />)
      : null}
  </g>
);

/** 잡음 모양(어느 줄이든 같은 모양): x에서의 들쭉날쭉 */
export const jag = (x: number) => 13 * (Math.sin(x * 0.31) + 0.6 * Math.sin(x * 0.83 + 1.3) + 0.45 * Math.sin(x * 1.7 + 0.5)) / 1.6;
/** 물결 경로: y = cy − sign·amp·sin(2π(x − flow)/len) + nz·jag(x − flow). lim이 있으면 그 높이에서 잘린다 */
export function wave(x0: number, x1: number, cy: number, amp: number, opt: {flow?: number; len?: number; sign?: number; nz?: number; nsign?: number; lim?: number} = {}) {
  const {flow = 0, len = 140, sign = 1, nz = 0, nsign = 1, lim} = opt;
  let d = '';
  for (let x = x0; x <= x1 + 0.1; x += 4) {
    let s = sign * amp * Math.sin((2 * Math.PI * (x - flow)) / len);
    if (lim !== undefined) s = Math.max(-lim, Math.min(lim, s));
    const y = cy - s + nsign * nz * jag(x - flow);
    d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return d;
}
/** 잘린 꼭대기(lim을 넘는 곳)만 모은 경로 */
export function clipped(x0: number, x1: number, cy: number, amp: number, lim: number, flow = 0, len = 140) {
  let d = '';
  let on = false;
  for (let x = x0; x <= x1 + 0.1; x += 3) {
    const s = amp * Math.sin((2 * Math.PI * (x - flow)) / len);
    if (Math.abs(s) >= lim) {
      const y = cy - Math.sign(s) * lim;
      d += (on ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      on = true;
    } else on = false;
  }
  return d;
}
/** 소리 물결(초록, 먹색 테) */
export const Wave: React.FC<{d: string; c?: string; w?: number; op?: number}> = ({d, c = GRN, w = 9, op = 1}) =>
  op <= 0 ? null : (
    <g opacity={op} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + 5} />
      <path d={d} stroke={c} strokeWidth={w} />
    </g>
  );
/** 떨어지는 잡음 조각(빨간 짧은 지그재그): (x, y)에 u(0~1)만큼 내려와 닿는다 */
export const NoiseBit: React.FC<{x: number; y: number; u: number; drop?: number}> = ({x, y, u, drop = 170}) => {
  if (u <= 0 || u >= 1) return null;
  const yy = y - drop * (1 - u);
  return (
    <path d={`M${x - 22} ${yy} l8 -12 l8 22 l8 -22 l8 22 l8 -10`} fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={Math.min(1, u * 4)} />
  );
};
/** 위아래 뒤집기 표시(↻) */
export const Flip: React.FC<{x: number; y: number; sc?: number; rot?: number}> = ({x, y, sc = 1, rot = 0}) =>
  sc <= 0 ? null : (
    <g className="s3" transform={`translate(${x} ${y}) scale(${sc}) rotate(${rot})`}>
      <circle r={34} fill={YEL} stroke={INK} strokeWidth={4} />
      <path d="M-14 -12 A18 18 0 1 1 -16 10" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d="M-26 -14 L-12 -24 L-8 -6 Z" fill={INK} />
    </g>
  );

/** 그림 정의: 없음(모두 단색 면으로 그린다) */
export const ICONS = '';
