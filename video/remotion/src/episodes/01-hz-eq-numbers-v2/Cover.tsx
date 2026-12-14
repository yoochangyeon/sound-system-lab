import React from 'react';
import {CoverFrame} from '../../shared/cover';
import './cover.css';

/*
 * 01-v2 커버(기초 음향): 큰 숫자 100 · 1k · 10k를 같은 간격으로 놓고(×10씩), 그 아래에 기획서가 짝지은 물건을 실물대로 그린다.
 * 100 = 킥 드럼(22×17인치 베이스 드럼, 비스듬히 본 모습), 1k = 스탠드에 꽂은 보컬 마이크, 10k = 스트레이트 스탠드의 심벌.
 * 본 자료(2026-12-14): 킥은 Yamaha Stage Custom Birch 22"×17" 베이스 드럼 제품 사진(판매처에 실린 제조사 사진: 나무 후프, 클로 후크, 다리 둘, 위 톰 받침),
 * 심벌 스탠드는 Yamaha CS3 제품 사진(세 마디 관, 죔쇠 둘, 위 틸터, 겹 다리 셋), 마이크는 사이트 그림 D1(다이내믹 마이크 비율). 로고·모델명은 그리지 않는다.
 */

const INK = '#15171a';
const DARK = '#2b2e33';
const MET = '#c9ced4';
const Y = '#ffbe1a';
const SW = 4;

const P = (pts: number[][]) => pts.map(([x, y]) => `${x},${y}`).join(' ');

/** 킥 드럼. 앞 가죽 중심 (cx, cy), 세로 반지름 R(22인치), 몸통은 왼쪽 위로 물러난다 */
const Kick: React.FC<{cx: number; cy: number; R: number}> = ({cx, cy, R}) => {
  const rx = R * 0.68;
  const d = [-R * 0.7, -R * 0.2]; // 깊이 17인치 방향
  const bx = cx + d[0];
  const by = cy + d[1];
  const hoop = 15;
  const at = (a: number, ox: number, oy: number, k = 1) => [ox + Math.cos(a) * rx * k, oy + Math.sin(a) * R * k];
  // 몸통 줄의 러그: 보이는 쪽(왼쪽 반)
  const lugA = [-2.2, -2.75, 2.75, 2.2, Math.PI].map((a) => a);
  // 몸통 방향 d에 평행한 접선이 닿는 점(바깥 후프 타원 위)
  const tt = Math.atan2(-(R + hoop) * d[0], (rx + hoop) * d[1]);
  const tA = (ox: number, oy: number) => [ox + Math.cos(tt) * (rx + hoop), oy + Math.sin(tt) * (R + hoop)];
  const tB = (ox: number, oy: number) => [ox - Math.cos(tt) * (rx + hoop), oy - Math.sin(tt) * (R + hoop)];
  const claws = Array.from({length: 10}, (_, i) => (i / 10) * Math.PI * 2 + Math.PI / 10);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* 다리(스퍼): 몸통 앞쪽 양옆에서 바닥으로 */}
      <line x1={cx + rx * 0.7} y1={cy + R * 0.35} x2={cx + rx * 1.25} y2={cy + R + 40} stroke={INK} strokeWidth={10} />
      <line x1={cx + rx * 0.7} y1={cy + R * 0.35} x2={cx + rx * 1.25} y2={cy + R + 40} stroke={MET} strokeWidth={4} />
      {/* 뒤 후프 + 몸통: 두 후프 타원을 몸통 방향의 접선으로 잇는다 */}
      <ellipse cx={bx} cy={by} rx={rx + hoop} ry={R + hoop} fill="var(--face)" stroke={INK} strokeWidth={SW} />
      <polygon points={P([tA(bx, by), tA(cx, cy), tB(cx, cy), tB(bx, by)])} fill="var(--face)" stroke="none" />
      <line x1={tA(bx, by)[0]} y1={tA(bx, by)[1]} x2={tA(cx, cy)[0]} y2={tA(cx, cy)[1]} stroke={INK} strokeWidth={SW} />
      <line x1={tB(bx, by)[0]} y1={tB(bx, by)[1]} x2={tB(cx, cy)[0]} y2={tB(cx, cy)[1]} stroke={INK} strokeWidth={SW} />
      {/* 러그와 줄(앞뒤 후프로 가는 볼트) */}
      {lugA.map((a, i) => {
        const f = at(a, cx, cy, 1.08);
        const b = at(a, bx, by, 1.08);
        const m = [(f[0] + b[0]) / 2, (f[1] + b[1]) / 2];
        return (
          <g key={i}>
            <line x1={f[0]} y1={f[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={3} />
            <rect x={m[0] - 16} y={m[1] - 9} width={32} height={18} rx={8} fill={MET} stroke={INK} strokeWidth={3} />
          </g>
        );
      })}
      {/* 위 톰 받침 */}
      <rect x={(cx + bx) / 2 - 18} y={(cy + by) / 2 - R - hoop - 26} width={36} height={28} rx={5} fill={MET} stroke={INK} strokeWidth={3} />
      <rect x={(cx + bx) / 2 - 6} y={(cy + by) / 2 - R - hoop - 46} width={12} height={22} fill={MET} stroke={INK} strokeWidth={3} />
      {/* 앞 후프(나무) + 가죽(검은 앞 가죽, 글자 없음) */}
      <ellipse cx={cx} cy={cy} rx={rx + hoop} ry={R + hoop} fill="var(--face)" stroke={INK} strokeWidth={SW} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={R} fill={DARK} stroke={INK} strokeWidth={SW} />
      {/* 클로 후크 10개 */}
      {claws.map((a, i) => {
        const p = at(a, cx, cy, 1.0);
        const q = at(a, cx, cy, 1.16);
        return (
          <g key={i}>
            <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={INK} strokeWidth={9} />
            <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={MET} strokeWidth={4} />
          </g>
        );
      })}
      {/* 뒤쪽 다리 */}
      <line x1={bx - rx * 0.6} y1={by + R * 0.5} x2={bx - rx * 1.05} y2={cy + R + 40} stroke={INK} strokeWidth={10} />
      <line x1={bx - rx * 0.6} y1={by + R * 0.5} x2={bx - rx * 1.05} y2={cy + R + 40} stroke={MET} strokeWidth={4} />
      <rect x={cx + rx * 1.25 - 10} y={cy + R + 34} width={20} height={14} rx={4} fill={INK} />
      <rect x={bx - rx * 1.05 - 10} y={cy + R + 34} width={20} height={14} rx={4} fill={INK} />
    </g>
  );
};

/** 마이크 스탠드(둥근 바닥, 두 마디 관, 죔쇠)와 클립에 꽂은 보컬 마이크. 바닥 가운데 (cx, floor), 관 꼭대기 top */
const MicStand: React.FC<{cx: number; floor: number; top: number}> = ({cx, floor, top}) => {
  const clutch = (floor + top) / 2 + 40;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* 둥근 바닥 */}
      <ellipse cx={cx} cy={floor - 6} rx={112} ry={22} fill="var(--face)" stroke={INK} strokeWidth={SW} />
      <path d={`M${cx - 60},${floor - 14} Q${cx},${floor - 46} ${cx + 60},${floor - 14}`} fill="var(--face)" stroke={INK} strokeWidth={SW} />
      {/* 아래 관 · 죔쇠 · 위 관 */}
      <rect x={cx - 11} y={clutch} width={22} height={floor - 30 - clutch} fill={MET} stroke={INK} strokeWidth={SW} />
      <rect x={cx - 7} y={top} width={14} height={clutch - top} fill={MET} stroke={INK} strokeWidth={SW} />
      <rect x={cx - 20} y={clutch - 8} width={40} height={42} rx={8} fill={DARK} stroke={INK} strokeWidth={SW} />
      {/* 클립 받침 + 마이크(머리가 왼쪽 위) */}
      <g transform={`translate(${cx},${top}) rotate(-28)`}>
        <g transform="scale(0.74)">
          <rect x={-16} y={-24} width={32} height={30} rx={5} fill={DARK} stroke={INK} strokeWidth={4} />
          <Mic x={-170} y={-62} />
          {/* 클립: 손잡이를 감싸는 고리 */}
          <rect x={-30} y={-104} width={60} height={84} rx={14} fill="none" stroke={DARK} strokeWidth={12} />
          <rect x={-30} y={-104} width={60} height={84} rx={14} fill="none" stroke={INK} strokeWidth={3} />
        </g>
      </g>
    </g>
  );
};

/** 다이내믹 보컬 마이크(사이트 그림 D1 비율: 공 모양 철망 · 고리 · 가늘어지는 손잡이 · 단자). (x, y) = 철망 중심, 손잡이는 오른쪽 */
const Mic: React.FC<{x: number; y: number}> = ({x, y}) => {
  const r = 52;
  const id = 'e01-grille';
  return (
    <g transform={`translate(${x},${y})`} strokeLinejoin="round">
      <defs>
        <clipPath id={id}>
          <circle cx={0} cy={0} r={r} />
        </clipPath>
      </defs>
      {/* 손잡이: 고리 뒤 지름 64 → 끝 44 */}
      <polygon points={P([[r - 4, -40], [300, -23], [300, 23], [r - 4, 40]])} fill={DARK} stroke={INK} strokeWidth={SW} />
      <rect x={300} y={-21} width={46} height={42} rx={4} fill={MET} stroke={INK} strokeWidth={SW} />
      {[312, 324, 336].map((gx) => (
        <line key={gx} x1={gx} y1={-21} x2={gx} y2={21} stroke={INK} strokeWidth={2} />
      ))}
      {/* 철망 + 그물 + 가운데 고리 */}
      <circle cx={0} cy={0} r={r} fill="#fff" stroke={INK} strokeWidth={SW} />
      <g clipPath={`url(#${id})`} stroke="#8a9096" strokeWidth={2}>
        {Array.from({length: 13}, (_, i) => -60 + i * 10).map((o) => (
          <React.Fragment key={o}>
            <line x1={o - 60} y1={-60} x2={o + 60} y2={60} />
            <line x1={o - 60} y1={60} x2={o + 60} y2={-60} />
          </React.Fragment>
        ))}
      </g>
      <circle cx={0} cy={0} r={r} fill="none" stroke={INK} strokeWidth={SW} />
      <rect x={-7} y={-r - 2} width={14} height={2 * r + 4} rx={5} fill={MET} stroke={INK} strokeWidth={3} />
      <rect x={r - 10} y={-42} width={16} height={84} rx={4} fill={MET} stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** 스트레이트 심벌 스탠드(겹 다리 셋, 세 마디 관, 죔쇠 둘, 틸터)와 심벌 */
const Cymbal: React.FC<{cx: number; floor: number; top: number; r: number}> = ({cx, floor, top, r}) => {
  const hub = floor - 150;
  const c1 = hub - 170;
  const c2 = c1 - 150;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* 다리: 바깥 다리 + 받침대 */}
      {[
        [cx - 120, floor],
        [cx + 120, floor],
        [cx - 20, floor - 22],
      ].map(([fx, fy], i) => (
        <g key={i}>
          <line x1={cx} y1={hub} x2={fx} y2={fy} stroke={INK} strokeWidth={12} />
          <line x1={cx} y1={hub} x2={fx} y2={fy} stroke={MET} strokeWidth={6} />
          <line x1={cx} y1={hub + 60} x2={(cx + fx) / 2 + (fx - cx) * 0.18} y2={(hub + fy) / 2 + 22} stroke={INK} strokeWidth={8} />
          <line x1={cx} y1={hub + 60} x2={(cx + fx) / 2 + (fx - cx) * 0.18} y2={(hub + fy) / 2 + 22} stroke={MET} strokeWidth={3} />
          <rect x={fx - 12} y={fy - 8} width={24} height={14} rx={5} fill={INK} />
        </g>
      ))}
      {/* 관 세 마디와 죔쇠 */}
      <rect x={cx - 11} y={c1} width={22} height={hub + 70 - c1} fill={MET} stroke={INK} strokeWidth={SW} />
      <rect x={cx - 8} y={c2} width={16} height={c1 - c2} fill={MET} stroke={INK} strokeWidth={SW} />
      <rect x={cx - 6} y={top + 20} width={12} height={c2 - top - 20} fill={MET} stroke={INK} strokeWidth={SW} />
      {[hub + 50, c1, c2].map((cy, i) => (
        <g key={i}>
          <rect x={cx - 17} y={cy - 12} width={34} height={24} rx={6} fill={MET} stroke={INK} strokeWidth={SW} />
          <path d={`M${cx + 17},${cy - 4} h14 l6,-8 v24 l-6,-8 h-14`} fill={MET} stroke={INK} strokeWidth={3} />
        </g>
      ))}
      {/* 틸터 */}
      <circle cx={cx} cy={top + 18} r={16} fill={MET} stroke={INK} strokeWidth={SW} />
      <line x1={cx - 16} y1={top + 18} x2={cx - 36} y2={top + 18} stroke={INK} strokeWidth={6} />
      {/* 심벌(살짝 기울임): 가장자리 · 깎은 결 · 종 · 펠트 · 나비 너트 */}
      <g transform={`rotate(-7 ${cx} ${top})`}>
        <ellipse cx={cx} cy={top} rx={r} ry={r * 0.2} fill="var(--face)" stroke={INK} strokeWidth={SW} />
        {[0.82, 0.64, 0.46].map((k) => (
          <ellipse key={k} cx={cx} cy={top - 2} rx={r * k} ry={r * 0.2 * k} fill="none" stroke="#9aa0a6" strokeWidth={2} />
        ))}
        <ellipse cx={cx} cy={top - 8} rx={r * 0.24} ry={r * 0.1} fill="var(--face)" stroke={INK} strokeWidth={SW} />
        <rect x={cx - 10} y={top - 26} width={20} height={12} rx={3} fill={DARK} stroke={INK} strokeWidth={2} />
        <path d={`M${cx - 18},${top - 36} q9,6 18,0 q9,-6 18,0 v6 h-36 z`} fill={MET} stroke={INK} strokeWidth={2} />
      </g>
    </g>
  );
};

const COLS = [
  {x: 160, n: '100'},
  {x: 480, n: '1k'},
  {x: 800, n: '10k'},
];

export const Cover: React.FC = () => {
  const axisY = 200;
  const floor = 1004;
  return (
    <CoverFrame series="basic" keyword="EQ 숫자" question="100 · 1k · 10k, 무슨 숫자?" className="e01-cv">
      <svg width={960} height={1020} fontFamily="Pretendard, sans-serif">
        {/* 큰 숫자 */}
        {COLS.map((c) => (
          <text key={c.n} x={c.x} y={150} textAnchor="middle" fontSize={156} fontWeight={900} fill="#fff" letterSpacing="-0.04em">
            {c.n}
          </text>
        ))}
        {/* 같은 간격 눈금(×10씩) */}
        <g stroke={Y} strokeWidth={8} strokeLinecap="round" fill="none">
          <line x1={30} y1={axisY} x2={926} y2={axisY} />
          <path d={`M914,${axisY - 14} l18,14 l-18,14`} />
          {COLS.map((c) => (
            <line key={c.n} x1={c.x} y1={axisY - 18} x2={c.x} y2={axisY + 18} />
          ))}
          <path d={`M${COLS[0].x + 24},${axisY + 34} Q320,${axisY + 92} ${COLS[1].x - 24},${axisY + 34}`} strokeWidth={6} />
          <path d={`M${COLS[1].x + 24},${axisY + 34} Q640,${axisY + 92} ${COLS[2].x - 24},${axisY + 34}`} strokeWidth={6} />
        </g>
        {[320, 640].map((x) => (
          <text key={x} x={x} y={axisY + 128} textAnchor="middle" fontSize={46} fontWeight={800} fill={Y}>
            ×10
          </text>
        ))}
        {/* 물건: 킥 드럼 · 마이크 · 심벌 */}
        <Kick cx={215} cy={floor - 190} R={150} />
        <MicStand cx={500} floor={floor} top={560} />
        <Cymbal cx={800} floor={floor} top={470} r={128} />
      </svg>
    </CoverFrame>
  );
};
