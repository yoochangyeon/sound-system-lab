import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {INK, YEL} from './Pics27';
import './cover.css';

/**
 * 27편 커버(실전 음향): 앞에서 본 전자드럼 세트 전체(랙 · 고무 패드 · 심벌 패드 · 하이햇 · 킥 패드와 페달 · 모듈).
 * 다른 패드는 회색으로 두고 킥 패드만 노란 테두리와 커지는 소리 호. 생김새는 롤랜드 TD-07KV 제품 사진을 보고 옮겼다(기획서 「커버」).
 * 로고 · 모델명 · 실제 화면 없음
 */
const FACE = 'var(--face)';
const RIM = FACE; // 패드 테두리(고무): 커버 규칙대로 밝은 면
const SIDE = '#c4c8c6'; // 옆면 · 아랫면(한 단계 어둡게)
const HEAD = '#d9dcda'; // 메시 헤드
const METAL = '#c9ced4';
const CYM = FACE;

/** 위에서 비스듬히 본 둥근 패드: 옆 띠 + 테두리 + 헤드 */
const Pad: React.FC<{cx: number; cy: number; rx: number; ry: number; kick?: boolean}> = ({cx, cy, rx, ry}) => (
  <g>
    <path d={`M${cx - rx} ${cy} L${cx - rx} ${cy + 26} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy + 26} L${cx + rx} ${cy} Z`} fill={SIDE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={RIM} stroke={INK} strokeWidth={5} />
    <ellipse cx={cx} cy={cy - 2} rx={rx - 16} ry={ry - 8} fill={HEAD} stroke={INK} strokeWidth={3} />
    <ellipse cx={cx - rx * 0.35} cy={cy - ry * 0.35} rx={rx * 0.3} ry={ry * 0.22} fill="#fff" opacity={0.6} />
  </g>
);
const Cymbal: React.FC<{cx: number; cy: number; rx: number; ry: number}> = ({cx, cy, rx, ry}) => (
  <g>
    <ellipse cx={cx} cy={cy + 6} rx={rx} ry={ry} fill={SIDE} stroke={INK} strokeWidth={5} />
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={CYM} stroke={INK} strokeWidth={5} />
    <ellipse cx={cx} cy={cy - 2} rx={rx * 0.16} ry={ry * 0.3} fill={SIDE} stroke={INK} strokeWidth={3} />
    <path d={`M${cx - rx * 0.75} ${cy - ry * 0.25} A${rx * 0.8} ${ry * 0.7} 0 0 1 ${cx - rx * 0.1} ${cy - ry * 0.8}`} fill="none" stroke="#fff" strokeWidth={6} opacity={0.9} strokeLinecap="round" />
  </g>
);
const Pole: React.FC<{x1: number; y1: number; x2: number; y2: number; w?: number}> = ({x1, y1, x2, y2, w = 16}) => (
  <g>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={w + 8} strokeLinecap="round" />
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={METAL} strokeWidth={w} strokeLinecap="round" />
  </g>
);

/** 세트 전체, 킥 패드만 노랑 */
const KitA: React.FC = () => {
  const K: [number, number] = [480, 720]; // 킥 패드 헤드 가운데
  return (
    <svg width={960} height={1020} viewBox="0 0 960 1020">
      {/* 하이햇 스탠드 · 심벌 스탠드 · 랙 기둥 */}
      <Pole x1={120} y1={330} x2={120} y2={940} w={12} />
      <Pole x1={120} y1={940} x2={60} y2={985} w={10} />
      <Pole x1={120} y1={940} x2={185} y2={985} w={10} />
      <Pole x1={210} y1={390} x2={290} y2={200} w={12} />
      <Pole x1={830} y1={440} x2={760} y2={260} w={12} />
      <Pole x1={210} y1={380} x2={210} y2={900} />
      <Pole x1={830} y1={380} x2={830} y2={900} />
      <Pole x1={210} y1={900} x2={150} y2={960} />
      <Pole x1={210} y1={900} x2={270} y2={960} />
      <Pole x1={830} y1={900} x2={770} y2={960} />
      <Pole x1={830} y1={900} x2={890} y2={960} />
      <Pole x1={210} y1={500} x2={830} y2={500} w={18} />
      {/* 하이햇 페달 */}
      <path d="M78 960 L162 960 L170 1000 L70 1000 Z" fill={SIDE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* 심벌 패드 셋(크래시 · 라이드 · 하이햇) */}
      <Cymbal cx={300} cy={190} rx={150} ry={36} />
      <Cymbal cx={760} cy={250} rx={160} ry={38} />
      <Cymbal cx={120} cy={330} rx={110} ry={26} />
      {/* 탐 패드 둘(랙 위) */}
      <Pole x1={390} y1={500} x2={400} y2={400} w={10} />
      <Pole x1={580} y1={500} x2={570} y2={400} w={10} />
      <Pad cx={395} cy={390} rx={100} ry={40} />
      <Pad cx={575} cy={390} rx={100} ry={40} />
      {/* 스네어 · 플로어 탐 패드 */}
      <Pad cx={300} cy={560} rx={125} ry={48} />
      <Pad cx={680} cy={565} rx={125} ry={48} />
      {/* 모듈(오른쪽 기둥에 단 작은 상자): 화면 칸 · 손잡이 · 단추, 글자 없음 */}
      <g transform="rotate(-8 880 430)">
        <rect x={810} y={380} width={140} height={98} rx={12} fill={FACE} stroke={INK} strokeWidth={5} />
        <rect x={822} y={392} width={60} height={36} rx={5} fill="#2a2e33" />
        <circle cx={896} cy={400} r={6} fill="#2fbf5b" />
        <circle cx={920} cy={410} r={17} fill={METAL} stroke={INK} strokeWidth={4} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={824 + i * 24} y={444} width={18} height={14} rx={3} fill={METAL} stroke={INK} strokeWidth={2.5} />
        ))}
      </g>
      {/* 킥 패드: 탑 몸통 · 받침 다리 · 둥근 헤드(노란 테두리) · 페달과 비터 */}
      <path d={`M${K[0] - 70} ${K[1]} L${K[0] - 90} 930 L${K[0] + 90} 930 L${K[0] + 70} ${K[1]} Z`} fill={SIDE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <Pole x1={K[0] - 80} y1={920} x2={K[0] - 150} y2={970} w={12} />
      <Pole x1={K[0] + 80} y1={920} x2={K[0] + 150} y2={970} w={12} />
      <circle cx={K[0]} cy={K[1]} r={150} fill={YEL} stroke={INK} strokeWidth={6} />
      <circle cx={K[0]} cy={K[1]} r={118} fill={HEAD} stroke={INK} strokeWidth={4} />
      <circle cx={K[0] - 40} cy={K[1] - 45} r={34} fill="#fff" opacity={0.7} />
      {/* 페달(앞으로 나온 발판)과 비터 */}
      <path d={`M${K[0] - 48} 905 L${K[0] + 48} 905 L${K[0] + 66} 1010 L${K[0] - 66} 1010 Z`} fill={METAL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <Pole x1={K[0]} y1={905} x2={K[0]} y2={K[1] + 20} w={10} />
      <ellipse cx={K[0]} cy={K[1] + 18} rx={30} ry={22} fill={FACE} stroke={INK} strokeWidth={5} />
      {/* 커지는 소리: 킥 양옆으로 퍼지는 노란 호 셋 */}
      {[0, 1, 2].map((i) =>
        [-1, 1].map((sd) => {
          const r = 185 + i * 42;
          const a = 0.62 - i * 0.04;
          const x1 = K[0] + sd * r * Math.cos(a);
          const y1 = K[1] - r * Math.sin(a);
          const y2 = K[1] + r * Math.sin(a);
          return <path key={`${i}${sd}`} d={`M${x1} ${y1} A${r} ${r} 0 0 ${sd > 0 ? 1 : 0} ${x1} ${y2}`} fill="none" stroke={YEL} strokeWidth={16 - i * 2} strokeLinecap="round" opacity={1 - i * 0.18} />;
        }),
      )}
    </svg>
  );
};

export const Cover: React.FC = () => (
  <CoverFrame series="live" keyword="전자드럼" question="킥만 키우려면 어디를 만질까?" className="e27-cv">
    <KitA />
  </CoverFrame>
);
