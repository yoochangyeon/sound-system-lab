import React from 'react';
import {CoverFrame} from '../../shared/cover';
import './cover.css';

/*
 * 06편 커버(실전 음향): 붐 스탠드에 꽂은 보컬 마이크와 그 앞 바닥 모니터(웨지). 웨지 소리가 공기로 마이크에 들어가고(노란 호),
 * 마이크 선 → 믹서 → 다시 웨지로 도는 고리(노란 선)를 바탕 위에 그렸다. 「돌 때마다 커진다」는 w4/03.
 * 본 자료(2026-12-14 확인): 마이크는 Shure SM58 User Guide(2018, 5쪽 중 4쪽 「Overall Dimensions」 그림: 길이 162 mm, 망 지름 51 mm, 끝 23 mm)에
 * 격자를 대고 재서 옮겼다(아래 PROFILE). 웨지는 07편 커버와 같은 생김새(Yamaha DHR12M 제품 사진, 07편 Cover.tsx 머리 주석).
 * 붐 스탠드는 흔한 삼각 붐 스탠드 모양이고 특정 제품 자료로 확인하지 않았다(기획서 「확인할 것」). 로고·모델명은 그리지 않는다.
 */

export const INK = '#15171a';
export const DARK = '#2b2e33';
export const MET = '#c9ced4';
export const Y = '#ffbe1a';
const SW = 4;

/*
 * SM58 옆모습(단위 mm, 망 앞끝이 x 0, 축은 +x). 사용 설명서 그림(9.0 px/mm)에서 잰 반지름:
 * 망 앞쪽 공(0~23, 가장 굵은 곳 25.5) · 가운데 띠(23~26.6) · 망 뒤쪽(26.6~41, 25.5 → 19) · 망 아래 쇠 테(41~46, 19 → 17.5)
 * · 손잡이 위 띠(46~52, 17.2) · 손잡이 윗마디(52~67.7) · 홈(67.7~69.7) · 손잡이 아랫마디(69.7~162, 16.6 → 11.8, 끝이 둥글다)
 */
const P = (pts: number[][]) => pts.map(([x, y]) => `${x},${y}`).join(' ');
const sym = (half: number[][]) => [...half, ...[...half].reverse().map(([x, y]) => [x, -y])];

/** SM58 계열 보컬 마이크. (x, y) = 망 앞끝, deg = 축 방향(0이면 손잡이가 오른쪽), s = px/mm. halo는 짙은 바탕에서 손잡이 둘레에 밝은 테를 두른다 */
export const Sm58: React.FC<{x: number; y: number; deg: number; s: number; id: string; halo?: boolean}> = ({x, y, deg, s, id, halo}) => {
  const ns = {vectorEffect: 'non-scaling-stroke' as const};
  const handle = sym([
    [52, 17.2],
    [67.7, 16.8],
    [69.7, 16.6],
    [160, 11.9],
    [162, 10],
  ]);
  const grille = `M25.5,25.5 A25.5,25.5 0 0 1 25.5,-25.5 L26.6,-25.5 Q36,-25 41,-19 L41,19 Q36,25 26.6,25.5 Z`;
  return (
    <g transform={`translate(${x},${y}) rotate(${deg}) scale(${s})`} strokeLinejoin="round">
      <defs>
        <clipPath id={id}>
          <path d={grille} />
        </clipPath>
      </defs>
      {halo && <polygon points={P(handle)} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={SW + 5} {...ns} />}
      <polygon points={P(handle)} fill={DARK} stroke={INK} strokeWidth={SW} {...ns} />
      {/* 손잡이 윤: 위쪽에 밝은 줄(반무광 금속 몸통) */}
      <polyline points={P([[53, -12], [67, -12], [70, -12], [158, -8.4]])} fill="none" stroke="#5c6168" strokeWidth={3} {...ns} />
      <line x1={52} y1={-17.2} x2={52} y2={17.2} stroke={INK} strokeWidth={3} {...ns} />
      <line x1={67.7} y1={-16.8} x2={67.7} y2={16.8} stroke={INK} strokeWidth={2.5} {...ns} />
      <line x1={69.7} y1={-16.6} x2={69.7} y2={16.6} stroke={INK} strokeWidth={2.5} {...ns} />
      {/* 망 아래 쇠 테 */}
      <polygon points={P(sym([[40.5, 19], [46, 17.5]]))} fill={MET} stroke={INK} strokeWidth={SW} {...ns} />
      {/* 망(공 + 뒤쪽) + 철망 + 가운데 띠 */}
      <path d={grille} fill="#fff" stroke="none" />
      <g clipPath={`url(#${id})`} stroke="#8a9096" strokeWidth={1.6} {...ns}>
        {Array.from({length: 26}, (_, i) => -30 + i * 3.4).map((o) => (
          <React.Fragment key={o}>
            <line x1={o} y1={-30} x2={o + 60} y2={30} {...ns} />
            <line x1={o} y1={30} x2={o + 60} y2={-30} {...ns} />
          </React.Fragment>
        ))}
      </g>
      <path d={grille} fill="none" stroke={INK} strokeWidth={SW} {...ns} />
      <rect x={23} y={-26} width={3.6} height={52} rx={1} fill={MET} stroke={INK} strokeWidth={3} {...ns} />
    </g>
  );
};

/** 바닥 모니터(웨지). 07편 커버의 Wedge와 같은 좌표(옆모습 깊이 400 · 높이 300, 폭 방향 축 d). 원점은 옆판 왼쪽 위, s = 배율 */
const Wedge: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => {
  const P5 = [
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
  const g0 = lerp(P5[2], P5[3], 0.06);
  const g1 = lerp(P5[2], P5[3], 0.94);
  const gq = (p: number[], k: number) => [p[0] + d[0] * k, p[1] + d[1] * k];
  const grill = [gq(g0, 0.06), gq(g1, 0.06), gq(g1, 0.94), gq(g0, 0.94)];
  const dots = [];
  for (let i = 1; i < 18; i++)
    for (let j = 1; j < 12; j++) {
      const p = gq(lerp(g0, g1, i / 18), 0.06 + (0.88 * j) / 12);
      dots.push(<circle key={`${i}-${j}`} cx={x + p[0] * s} cy={y + p[1] * s} r={2.2 * s} fill="#6b6f76" />);
    }
  return (
    <g strokeLinejoin="round">
      <path d={face(P5[1], P5[2])} fill="var(--face)" stroke={INK} strokeWidth={SW} />
      <path d={face(P5[2], P5[3])} fill="var(--face)" stroke={INK} strokeWidth={SW} />
      <path d={`M${grill.map((p) => `${x + p[0] * s},${y + p[1] * s}`).join(' L')} Z`} fill={DARK} stroke={INK} strokeWidth={3} />
      {dots}
      <path d={face(P5[3], P5[4])} fill="var(--face)" stroke={INK} strokeWidth={SW} />
      <path d={`M${P5.map((p) => at(p)).join(' L')} Z`} fill="var(--face)" stroke={INK} strokeWidth={SW} />
      <circle cx={x + 182 * s} cy={y + 185 * s} r={42 * s} fill="#fff" stroke={INK} strokeWidth={SW} />
      <circle cx={x + 182 * s} cy={y + 185 * s} r={27 * s} fill={DARK} stroke={INK} strokeWidth={3} />
      <circle cx={x + 182 * s} cy={y + 185 * s} r={13 * s} fill={INK} />
      <rect x={x + 22 * s} y={y + 300 * s} width={38 * s} height={13 * s} rx={3} fill={INK} stroke="#fff" strokeWidth={1.5} />
      <rect x={x + 318 * s} y={y + 300 * s} width={38 * s} height={13 * s} rx={3} fill={INK} stroke="#fff" strokeWidth={1.5} />
    </g>
  );
};

/** 금속 관(밝은 쇠 + 먹색 테두리) */
const Tube: React.FC<{x1: number; y1: number; x2: number; y2: number; w: number}> = ({x1, y1, x2, y2, w}) => (
  <g strokeLinecap="round">
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={w + 2 * SW} />
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={MET} strokeWidth={w} />
  </g>
);

/** 삼각 붐 스탠드: 다리 셋 · 두 마디 기둥 · 죔쇠 · 붐 팔(끝에 마이크 클립, 반대쪽 끝에 추) */
const BoomStand: React.FC<{px: number; floor: number; pivot: number; clip: number[]; tail: number[]}> = ({px, floor, pivot, clip, tail}) => {
  const hub = floor - 120;
  const clutch = hub - 300;
  return (
    <g strokeLinejoin="round">
      {/* 다리 셋(뒤 다리는 짧게 보인다) */}
      <Tube x1={px} y1={hub} x2={px - 120} y2={floor} w={10} />
      <Tube x1={px} y1={hub} x2={px + 70} y2={floor} w={10} />
      <Tube x1={px} y1={hub} x2={px + 10} y2={floor - 34} w={8} />
      {[px - 120, px + 70].map((fx) => (
        <rect key={fx} x={fx - 14} y={floor - 6} width={28} height={14} rx={5} fill={INK} stroke="#fff" strokeWidth={1.5} />
      ))}
      {/* 기둥: 아래 관 · 죔쇠 · 위 관 */}
      <Tube x1={px} y1={hub + 30} x2={px} y2={clutch} w={16} />
      <Tube x1={px} y1={clutch} x2={px} y2={pivot} w={10} />
      <rect x={px - 17} y={hub - 16} width={34} height={36} rx={7} fill={MET} stroke={INK} strokeWidth={SW} />
      <rect x={px - 18} y={clutch - 10} width={36} height={40} rx={8} fill={DARK} stroke="#fff" strokeWidth={2} />
      {/* 붐 팔: 클립 쪽 끝 ↔ 추 쪽 끝 */}
      <Tube x1={clip[0]} y1={clip[1]} x2={tail[0]} y2={tail[1]} w={10} />
      <rect x={tail[0] - 20} y={tail[1] - 20} width={40} height={40} rx={8} fill={DARK} stroke="#fff" strokeWidth={2} />
      {/* 붐 이음(T 손잡이 죔쇠) */}
      <circle cx={px} cy={pivot} r={22} fill={DARK} stroke="#fff" strokeWidth={2} />
      <circle cx={px} cy={pivot} r={8} fill={MET} stroke={INK} strokeWidth={3} />
    </g>
  );
};

export const Cover: React.FC = () => {
  // 마이크: 망 앞끝(G)이 웨지 쪽(왼쪽 아래)을 보고, 손잡이가 오른쪽 위로 간다
  const s = 3.0;
  const deg = -24;
  const G = [262, 300];
  const ax = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
  const at = (mm: number) => [G[0] + ax[0] * mm * s, G[1] + ax[1] * mm * s];
  const clip = at(108);
  const tailMic = at(162);
  const px = 860;
  const pivot = 250;
  // 붐 팔은 클립에서 기둥 이음을 지나 추까지 곧게 70px 더 간다
  const tail = [px + 70, pivot + (pivot - clip[1]) * (70 / (px - clip[0]))];
  const wedge = {x: 100, y: 560, s: 0.86};
  const wb = wedge.y + 200 * wedge.s; // 웨지 뒤판에 선이 들어가는 높이
  const floor = 1000;
  return (
    <CoverFrame series="live" keyword="하울링" question="삐- 소리, 무엇부터 할까요?" className="e06-cv">
      <svg width={960} height={1020} fontFamily="Pretendard, sans-serif">
        {/* 고리: 마이크 선 → 믹서 → 웨지(노랑) */}
        <g stroke={Y} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${tailMic[0] + 4},${tailMic[1] + 14} C${tailMic[0] + 40},${tailMic[1] + 90} ${px - 40},${pivot + 140} ${px - 34},${pivot + 260} V${floor - 60} Q${px - 34},${floor - 20} ${px - 80},${floor - 20} H${90} Q${40},${floor - 20} ${40},${floor - 70} V${wb + 40} Q${40},${wb} ${70},${wb}`} />
        </g>
        <path d={`M${wedge.x - 4},${wb} l-30,-18 l0,36 Z`} fill={Y} />
        <Wedge {...wedge} />
        <BoomStand px={px} floor={floor} pivot={pivot} clip={clip} tail={tail} />
        {/* 마이크 클립 */}
        <g transform={`translate(${clip[0]},${clip[1]}) rotate(${deg})`}>
          <rect x={-34} y={-30} width={68} height={60} rx={14} fill="none" stroke="#fff" strokeWidth={16} />
          <rect x={-34} y={-30} width={68} height={60} rx={14} fill="none" stroke={DARK} strokeWidth={12} />
        </g>
        <Sm58 x={G[0]} y={G[1]} deg={deg} s={s} id="e06-cv-grille" halo />
        <g transform={`translate(${clip[0]},${clip[1]}) rotate(${deg})`}>
          <rect x={-34} y={-12} width={68} height={10} fill={DARK} />
        </g>
        {/* 공기로 되돌아오는 소리: 웨지 철망 → 마이크 망 */}
        <path d={`M360,610 C240,560 180,460 214,404`} fill="none" stroke={Y} strokeWidth={10} strokeLinecap="round" strokeDasharray="2 22" />
        <path d={`M194,410 L226,378 L238,424 Z`} fill={Y} />
        {/* 믹서 딱지(고리 위) */}
        <g>
          <rect x={360} y={floor - 52} width={200} height={64} rx={32} fill="var(--face)" stroke={INK} strokeWidth={SW} />
          <text x={460} y={floor - 7} textAnchor="middle" fontSize={40} fontWeight={800} fill={INK}>
            믹서
          </text>
        </g>
        {/* 바탕 위 풀이 */}
        <text x={20} y={210} fontSize={120} fontWeight={900} fill={Y} letterSpacing="-0.04em">
          삐-
        </text>
        <text x={460} y={905} textAnchor="middle" fontSize={50} fontWeight={800} fill="#fff">
          돌 때마다 더 커져요
        </text>
      </svg>
    </CoverFrame>
  );
};
