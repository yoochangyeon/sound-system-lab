import React from 'react';
import {CoverFrame} from '../../shared/cover';
import './cover.css';

/*
 * 13편 커버(실전 음향): 연설대 위 양쪽에 꽂은 구즈넥 마이크 둘. 두 마이크 소리가 믹서에서 「+」로 섞이고,
 * 위에 섞은 소리를 음높이마다 그린 빗살 곡선(노랑, 바탕 위)이 있다.
 * 본 자료(2026-12-14): 구즈넥은 Shure MX418(Microflex 18인치 구즈넥) 제품 사진(제조사·판매처): 아래 단자 관과 연설대 플랜지, 굽는 마디(위·아래) 사이의 곧은 관,
 * 끝의 캡슐에 둥근 원통 폼 바람막이(RK412WS 사진). 곡선은 adv/07 레슨의 콤 필터(첫 골 1/(2×늦음), 그 뒤 1/늦음 간격)를 같은 크기 두 소리로 계산했다. 로고·모델명은 그리지 않는다.
 */

const INK = '#15171a';
const DARK = '#2b2e33';
const Y = '#ffbe1a';
const SW = 4;

type Pt = [number, number];
const bez = (p: Pt[], t: number): Pt => {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]];
};

/** 구즈넥 마이크 하나: 플랜지 → 굽는 마디 → 곧은 관 → 굽는 마디 → 캡슐 + 폼 바람막이. p = 관의 중심선(베지어 넷) */
const Gooseneck: React.FC<{p: Pt[]}> = ({p}) => {
  const d = `M${p[0]} C${p[1]} ${p[2]} ${p[3]}`;
  const ribs = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    if (t > 0.2 && t < 0.62) continue; // 가운데는 곧은 관(마디 없음)
    const a = bez(p, Math.max(0, t - 0.01));
    const b = bez(p, Math.min(1, t + 0.01));
    const m = bez(p, t);
    const nx = -(b[1] - a[1]);
    const ny = b[0] - a[0];
    const l = Math.hypot(nx, ny) || 1;
    ribs.push(<line key={i} x1={m[0] - (nx / l) * 9} y1={m[1] - (ny / l) * 9} x2={m[0] + (nx / l) * 9} y2={m[1] + (ny / l) * 9} stroke="#5b6067" strokeWidth={2} />);
  }
  const e = p[3];
  const pre = bez(p, 0.97);
  const ang = (Math.atan2(e[1] - pre[1], e[0] - pre[0]) * 180) / Math.PI;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* 연설대 위 플랜지 */}
      <ellipse cx={p[0][0]} cy={p[0][1] + 4} rx={34} ry={10} fill={DARK} stroke={INK} strokeWidth={SW} />
      <rect x={p[0][0] - 13} y={p[0][1] - 26} width={26} height={30} rx={4} fill={DARK} stroke={INK} strokeWidth={SW} />
      <path d={d} fill="none" stroke={INK} strokeWidth={22} />
      <path d={d} fill="none" stroke={DARK} strokeWidth={14} />
      {ribs}
      {/* 캡슐 + 둥근 원통 폼 바람막이 */}
      <g transform={`translate(${e[0]},${e[1]}) rotate(${ang})`}>
        <rect x={-4} y={-11} width={18} height={22} rx={3} fill={DARK} stroke={INK} strokeWidth={SW} />
        <rect x={12} y={-21} width={58} height={42} rx={19} fill={DARK} stroke={INK} strokeWidth={SW} />
        {[22, 32, 42, 52, 60].map((x) =>
          [-11, 0, 11].map((y) => <circle key={`${x}${y}`} cx={x + (y === 0 ? 4 : 0)} cy={y} r={2} fill="#5b6067" />),
        )}
      </g>
    </g>
  );
};

/** 연설대 앞모습(위에서 조금 내려다봄): 비스듬한 위판 · 앞 모서리 · 몸통 · 앞판 홈 · 받침 */
const Lectern: React.FC<{x0: number; x1: number; top: number; floor: number}> = ({x0, x1, top, floor}) => {
  const lip = top + 46;
  return (
    <g strokeLinejoin="round">
      <polygon points={`${x0 + 34},${top} ${x1 - 34},${top} ${x1 + 14},${lip} ${x0 - 14},${lip}`} fill="var(--face)" stroke={INK} strokeWidth={SW} />
      <rect x={x0 - 14} y={lip} width={x1 - x0 + 28} height={34} rx={4} fill="var(--face)" stroke={INK} strokeWidth={SW} />
      <polygon points={`${x0 + 6},${lip + 34} ${x1 - 6},${lip + 34} ${x1 - 26},${floor - 34} ${x0 + 26},${floor - 34}`} fill="var(--face)" stroke={INK} strokeWidth={SW} />
      <polygon points={`${x0 + 50},${lip + 74} ${x1 - 50},${lip + 74} ${x1 - 64},${floor - 74} ${x0 + 64},${floor - 74}`} fill="none" stroke={INK} strokeWidth={3} />
      <rect x={x0 + 6} y={floor - 34} width={x1 - x0 - 12} height={34} rx={4} fill="var(--face)" stroke={INK} strokeWidth={SW} />
    </g>
  );
};

/** 섞은 소리의 크기(dB): 같은 크기 두 소리, 늦음 tau. |1 + e^(−j2πfτ)| = |2cos(πfτ)| */
const combDb = (f: number, tau: number) => 20 * Math.log10(Math.max(1e-3, Math.abs(2 * Math.cos(Math.PI * f * tau))));

export const Cover: React.FC = () => {
  // 빗살 곡선: 가로 = 음높이(0~4,600 Hz, 곧은 눈금), 1 ms 늦음 → 500 · 1,500 · 2,500 · 3,500 · 4,500 Hz에 골
  const gx0 = 40;
  const gx1 = 920;
  const fMax = 4600;
  const yOf = (db: number) => 120 - Math.max(-26, db) * 4.6;
  const pts: string[] = [];
  for (let i = 0; i <= 880; i += 2) {
    const f = (i / 880) * fMax;
    pts.push(`${gx0 + i},${yOf(combDb(f, 0.001)).toFixed(1)}`);
  }
  const axisY = 250;
  const m1: Pt[] = [
    [330, 660],
    [318, 520],
    [336, 446],
    [380, 410],
  ];
  const m2: Pt[] = [
    [630, 660],
    [642, 520],
    [624, 446],
    [580, 410],
  ];
  const plus: Pt = [480, 306];
  return (
    <CoverFrame series="live" keyword="콤 필터" question="양쪽 마이크, 왜 얇아질까요?" className="e13-cv">
      <svg width={960} height={1020} fontFamily="Pretendard, sans-serif">
        {/* 빗살 곡선(바탕 위 노랑) */}
        <text x={gx0} y={34} fontSize={40} fontWeight={800} fill="#fff">
          섞은 소리
        </text>
        <line x1={gx0} y1={axisY} x2={gx1} y2={axisY} stroke="rgba(255,255,255,0.78)" strokeWidth={4} />
        <line x1={gx0} y1={yOf(0)} x2={gx1} y2={yOf(0)} stroke="rgba(255,255,255,0.4)" strokeWidth={3} strokeDasharray="10 12" />
        <polyline points={pts.join(' ')} fill="none" stroke={Y} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
        <text x={gx1} y={axisY + 44} textAnchor="end" fontSize={34} fontWeight={700} fill="rgba(255,255,255,0.78)">
          낮은 음 → 높은 음
        </text>
        {/* 두 마이크 → + → 곡선 */}
        <g stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round">
          <path d={`M${m1[3][0] + 66},${m1[3][1] - 60} L${plus[0] - 24},${plus[1] + 18}`} />
          <path d={`M${m2[3][0] - 66},${m2[3][1] - 60} L${plus[0] + 24},${plus[1] + 18}`} />
        </g>
        <circle cx={plus[0]} cy={plus[1]} r={30} fill="var(--face)" stroke={INK} strokeWidth={SW} />
        <path d={`M${plus[0] - 14},${plus[1]} h28 M${plus[0]},${plus[1] - 14} v28`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        {/* 연설대 + 구즈넥 둘 */}
        <Lectern x0={240} x1={720} top={640} floor={1006} />
        <Gooseneck p={m1} />
        <Gooseneck p={m2} />
        {/* 딱지(밝은 면 + 먹색 글자) */}
        {[
          [110, 500, '마이크 1'],
          [690, 500, '마이크 2'],
        ].map(([x, y, t]) => (
          <g key={t as string}>
            <rect x={x as number} y={y as number} width={160} height={60} rx={14} fill="var(--face)" stroke={INK} strokeWidth={SW} />
            <text x={(x as number) + 80} y={(y as number) + 42} textAnchor="middle" fontSize={34} fontWeight={800} fill={INK}>
              {t}
            </text>
          </g>
        ))}
      </svg>
    </CoverFrame>
  );
};
