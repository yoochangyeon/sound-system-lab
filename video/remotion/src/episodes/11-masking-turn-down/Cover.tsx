import React from 'react';
import {CoverFrame} from '../../shared/cover';
import './cover.css';

/*
 * 11편 커버(실전 음향): 마스킹을 설명하는 주파수 지도를 판 없이 바탕 위에. 가로는 소리 높이(100 Hz~10 kHz, 로그),
 * 목소리(노랑)의 또렷함 둔덕이 2~4 kHz 띠 안에서 기타·건반 언덕에 덮여 있고(덮인 모양은 노란 점선), 띠 위 흰 화살표는 「가린 쪽을 줄인다」.
 * 대역 수치(2~4 kHz)는 근거 레슨과 기획서 그대로다. 실물 기기는 없다(개념 그림)
 */

const INK = '#15171a';
const Y = '#ffbe1a';
const W = 960;
const BASE = 860;
const xf = (f: number) => (W * Math.log(f / 50)) / Math.log(16000 / 50);
const g = (x: number, c: number, s: number, h: number) => h * Math.exp(-((x - c) ** 2) / (2 * s * s));
const hill = (fn: (x: number) => number) => {
  let d = `M0 ${BASE}`;
  for (let x = 0; x <= W; x += 6) d += ` L${x} ${(BASE - fn(x)).toFixed(1)}`;
  return `${d} L${W} ${BASE} Z`;
};
const KEYS = (x: number) => g(x, xf(1100), 165, 470);
const GTR = (x: number) => g(x, xf(2800), 105, 590);
const VOICE = (x: number) => g(x, xf(300), 85, 330) + g(x, xf(3000), 70, 430);
const B0 = xf(2000);
const B1 = xf(4000);

const Down: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none">
    <line x1={x} y1={y} x2={x} y2={y + 62} />
    <path d={`M${x - 18} ${y + 46} L${x} ${y + 66} L${x + 18} ${y + 46}`} />
  </g>
);

export const Cover: React.FC = () => (
  <CoverFrame series="live" keyword="마스킹" question="보컬이 “제 소리 더 주세요” 할 때" className="e11-cv">
    <svg width={960} height={1020} viewBox="0 0 960 1020" fontFamily="Pretendard, sans-serif">
      {/* 2~4 kHz 띠 */}
      <rect x={B0} y={110} width={B1 - B0} height={BASE - 110} fill={Y} opacity={0.16} />
      <line x1={B0} y1={110} x2={B0} y2={BASE} stroke={Y} strokeWidth={4} strokeDasharray="14 10" />
      <line x1={B1} y1={110} x2={B1} y2={BASE} stroke={Y} strokeWidth={4} strokeDasharray="14 10" />
      <rect x={(B0 + B1) / 2 - 110} y={40} width={220} height={64} rx={32} fill={Y} />
      <text x={(B0 + B1) / 2} y={84} fontSize={36} fontWeight={800} fill={INK} textAnchor="middle">
        2~4 kHz
      </text>
      {/* 목소리(뒤) → 건반 → 기타(앞). 덮인 목소리는 노란 점선으로 */}
      <path d={hill(VOICE)} fill={Y} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={hill(KEYS)} fill="var(--face)" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={hill(GTR)} fill="#a9aeb4" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={hill(VOICE)} fill="none" stroke={Y} strokeWidth={6} strokeDasharray="16 12" strokeLinejoin="round" />
      <Down x={xf(2800)} y={150} />
      {/* 이름 */}
      <text x={xf(300)} y={BASE - 360} fontSize={46} fontWeight={800} fill={Y} textAnchor="middle">
        목소리
      </text>
      <text x={xf(890)} y={BASE - 260} fontSize={46} fontWeight={800} fill={INK} textAnchor="middle">
        건반
      </text>
      <text x={xf(2800)} y={BASE - 130} fontSize={46} fontWeight={800} fill={INK} textAnchor="middle">
        기타
      </text>
      {/* 높이 축 */}
      <line x1={0} y1={BASE} x2={W} y2={BASE} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      {[
        [100, '100'],
        [1000, '1k'],
        [10000, '10k Hz'],
      ].map(([f, s]) => (
        <g key={s}>
          <line x1={xf(f as number)} y1={BASE} x2={xf(f as number)} y2={BASE + 18} stroke="#fff" strokeWidth={4} />
          <text x={xf(f as number)} y={BASE + 64} fontSize={38} fontWeight={700} fill="rgba(255,255,255,0.78)" textAnchor="middle">
            {s}
          </text>
        </g>
      ))}
      <text x={0} y={BASE + 130} fontSize={36} fontWeight={700} fill="rgba(255,255,255,0.78)">
        낮은 소리
      </text>
      <text x={W} y={BASE + 130} fontSize={36} fontWeight={700} fill="rgba(255,255,255,0.78)" textAnchor="end">
        높은 소리
      </text>
    </svg>
  </CoverFrame>
);
