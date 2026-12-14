import React from 'react';
import {CoverFrame} from '../../shared/cover';
import './cover.css';

/*
 * 08-v2 커버(기초 음향): 위에서 비스듬히 본 스네어 드럼과 위·아래 악기용 다이내믹 마이크 둘. 아래에 파형 두 묶음(바탕 위 흰색 = 위 마이크, 노랑 = 아래 마이크):
 * 「그대로」는 두 파형이 서로 반대라 섞은 줄이 거의 납작하고(얇아짐), 「아래 Ø」는 아래 파형이 뒤집혀 같은 쪽으로 움직여 섞은 줄이 두 배로 커진다(두꺼워짐).
 * 근거: adv/07 「아래 마이크의 극성을 뒤집는다」, 사이트 그림 G06-3(위 마이크는 처음에 아래로, 아래 마이크는 처음에 위로)·G06-4(아래 마이크 채널의 Ø를 누른다).
 * 본 자료(2026-12-14 확인):
 * - 마이크: Shure SM57 Specification Sheet(2002, 2쪽 「DIMENSIONS」 그림: 길이 157 mm, 망 지름 32 mm, 끝 23 mm)에 격자를 대고 재서 옮겼다(아래 SM57).
 *   망은 같은 쪽 「Case」(폴리카보네이트 망 + 스테인리스 철망)대로 세로 살 사이로 철망이 보이게 그렸다
 * - 스네어: Yamaha Stage Custom Birch 14″×5.5″ 스네어 사양(제조사 사양 페이지 검색 결과: 튜닝 볼트 10, 원피스 러그, 1.6 mm 트리플 플랜지 후프 10구멍,
 *   B형 스트레이너·DC형 버트, 스내피 20가닥). 셸 색은 검은 도장으로 골랐다
 * Ø 버튼은 그리지 않았다: 레슨 adv/07 출처 주석대로 X32 계열의 극성 단추 모양이 확인되지 않았다(기획서 「확인할 것」). 로고·모델명은 그리지 않는다.
 */

const INK = '#15171a';
const DARK = '#2b2e33';
const MET = '#c9ced4';
const Y = '#ffbe1a';
const SW = 4;
const ns = {vectorEffect: 'non-scaling-stroke' as const};
const P = (pts: number[][]) => pts.map(([x, y]) => `${x},${y}`).join(' ');
const sym = (half: number[][]) => [...half, ...[...half].reverse().map(([x, y]) => [x, -y])];

/*
 * SM57 옆모습(단위 mm, 망 앞끝이 x 0). 사양서 그림(가로 9.4 px/mm)에서 잰 자리:
 * 살 망 0~21.5(반지름 15) · 망 테 21.5~28.2(16) · 목 28.2~33(14.5) · 몸통 윗마디 33~65(16) · 가늘어지는 손잡이 65~138(16 → 11.5) · 끝 138~157(11.5, 둥근 끝)
 */
const Sm57: React.FC<{x: number; y: number; deg: number; s: number}> = ({x, y, deg, s}) => {
  const body = sym([
    [33, 16],
    [65, 16],
    [138, 11.5],
    [155, 11.5],
    [157, 9],
  ]);
  return (
    <g transform={`translate(${x},${y}) rotate(${deg}) scale(${s})`} strokeLinejoin="round">
      <polygon points={P(body)} fill={DARK} stroke={INK} strokeWidth={SW} {...ns} />
      <polyline points={P([[34, -11], [65, -11], [137, -7.6], [154, -7.6]])} fill="none" stroke="#5c6168" strokeWidth={2.5} {...ns} />
      <line x1={65} y1={-16} x2={65} y2={16} stroke={INK} strokeWidth={2.5} {...ns} />
      {/* 목 */}
      <rect x={28.2} y={-14.5} width={4.8} height={29} fill={DARK} stroke={INK} strokeWidth={3} {...ns} />
      {/* 망 테 */}
      <rect x={21.5} y={-16} width={6.7} height={32} rx={1.5} fill={DARK} stroke={INK} strokeWidth={3} {...ns} />
      {/* 살 망: 철망 바탕 위에 세로(축 방향) 살, 앞면은 납작하고 모서리가 둥글다 */}
      <path d="M21.5,-15 L4,-15 Q0,-15 0,-11 L0,11 Q0,15 4,15 L21.5,15 Z" fill={MET} stroke={INK} strokeWidth={SW} {...ns} />
      {[-11, -6.5, -2, 2.5, 7, 11.5].map((yy) => (
        <line key={yy} x1={2.5} y1={yy} x2={21} y2={yy} stroke={DARK} strokeWidth={4} strokeLinecap="round" {...ns} />
      ))}
      <line x1={1} y1={-12} x2={1} y2={12} stroke="#8a9096" strokeWidth={2} {...ns} />
    </g>
  );
};

/** 스네어 드럼(위에서 비스듬히). 윗가죽 가운데 (cx, cy), 가로 반지름 rx, 세로 반지름 ry, 셸 높이 H */
const Snare: React.FC<{cx: number; cy: number; rx: number; ry: number; H: number}> = ({cx, cy, rx, ry, H}) => {
  const hoop = 22;
  const arc = (y: number, r = 1) => `M${cx - rx * r},${y} A${rx * r},${ry * r} 0 0 0 ${cx + rx * r},${y}`;
  // 러그 10개 중 앞쪽 반에 보이는 다섯(18° + 36°k)
  const lugs = [18, 54, 90, 126, 162].map((d) => (d * Math.PI) / 180);
  const yb = cy + H; // 아래 후프 높이
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* 스내피(아랫가죽 밑 철사 다발): 아래 후프 밑으로 조금 비친다 */}
      <g stroke={MET} strokeWidth={2.5}>
        {Array.from({length: 9}, (_, i) => (
          <path key={i} d={`M${cx - rx * 0.55},${yb + ry * 0.78 + hoop + 4 + i * 0.6} Q${cx},${yb + ry + hoop + 14 + i * 1.6} ${cx + rx * 0.55},${yb + ry * 0.78 + hoop + 4 + i * 0.6}`} fill="none" />
        ))}
      </g>
      <path d={`M${cx - rx * 0.55},${yb + ry * 0.78 + hoop + 4} Q${cx},${yb + ry + hoop + 14} ${cx + rx * 0.55},${yb + ry * 0.78 + hoop + 4}`} fill="none" stroke={INK} strokeWidth={2} />
      {/* 셸(앞쪽 반) */}
      <path d={`M${cx - rx},${cy} L${cx - rx},${yb} A${rx},${ry} 0 0 0 ${cx + rx},${yb} L${cx + rx},${cy} Z`} fill={DARK} stroke={INK} strokeWidth={SW} />
      {/* 아래 후프 */}
      <path d={`${arc(yb)} L${cx + rx},${yb + hoop} A${rx},${ry} 0 0 1 ${cx - rx},${yb + hoop} Z`} fill={MET} stroke={INK} strokeWidth={SW} />
      {/* 러그 + 위·아래 텐션 로드 */}
      {lugs.map((a, i) => {
        const lx = cx + rx * Math.cos(a);
        const k = Math.sin(a);
        const ly = ry * k;
        const w = 12 + 14 * k;
        return (
          <g key={i}>
            <line x1={lx} y1={cy + ly + hoop} x2={lx} y2={cy + ly + 0.24 * H} stroke={INK} strokeWidth={9} />
            <line x1={lx} y1={cy + ly + hoop} x2={lx} y2={cy + ly + 0.24 * H} stroke={MET} strokeWidth={4} />
            <line x1={lx} y1={yb + ly} x2={lx} y2={cy + ly + 0.76 * H} stroke={INK} strokeWidth={9} />
            <line x1={lx} y1={yb + ly} x2={lx} y2={cy + ly + 0.76 * H} stroke={MET} strokeWidth={4} />
            <rect x={lx - w / 2} y={cy + ly + 0.22 * H} width={w} height={0.56 * H} rx={w / 2} fill={MET} stroke={INK} strokeWidth={SW} />
            {/* 후프 귀(볼트 자리) */}
            <rect x={lx - 9} y={cy + ly + hoop - 6} width={18} height={12} rx={3} fill={MET} stroke={INK} strokeWidth={3} />
            <rect x={lx - 9} y={yb + ly - 6} width={18} height={12} rx={3} fill={MET} stroke={INK} strokeWidth={3} />
          </g>
        );
      })}
      {/* 스트레이너(러그 18°와 54° 사이, 젖히는 손잡이) */}
      {(() => {
        const a = (36 * Math.PI) / 180;
        const sx = cx + rx * Math.cos(a);
        const sy = cy + ry * Math.sin(a);
        return (
          <g>
            <rect x={sx - 14} y={sy + 0.3 * H} width={28} height={0.5 * H} rx={5} fill={MET} stroke={INK} strokeWidth={SW} />
            <path d={`M${sx + 10},${sy + 0.36 * H} l26,-14 l6,10 l-24,18 Z`} fill={INK} stroke={INK} strokeWidth={3} />
            <line x1={sx} y1={sy + 0.8 * H} x2={sx} y2={yb + ry * Math.sin(a) + hoop + 10} stroke={INK} strokeWidth={4} />
          </g>
        );
      })()}
      {/* 위 후프 + 윗가죽(코팅 흰 가죽) */}
      <path d={`M${cx - rx},${cy} A${rx},${ry} 0 0 0 ${cx + rx},${cy} L${cx + rx},${cy + hoop} A${rx},${ry} 0 0 1 ${cx - rx},${cy + hoop} Z`} fill={MET} stroke={INK} strokeWidth={SW} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={MET} stroke={INK} strokeWidth={SW} />
      <ellipse cx={cx} cy={cy + 3} rx={rx - 14} ry={ry - 9} fill="var(--face)" stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** 친 소리 파형(감쇠하는 떨림). sign +1 = 처음에 아래로(화면 y가 커지는 쪽) */
const wave = (x0: number, x1: number, y: number, A: number, sign: number) =>
  Array.from({length: 161}, (_, i) => {
    const u = i / 160;
    const v = sign * A * Math.exp(-2.2 * u) * Math.sin(2 * Math.PI * 3.2 * u);
    return `${i ? 'L' : 'M'}${(x0 + (x1 - x0) * u).toFixed(1)},${(y + v).toFixed(1)}`;
  }).join(' ');

const Block: React.FC<{x: number; head: string; flip: boolean}> = ({x, head, flip}) => {
  const A = 28;
  const x0 = x + 96;
  const x1 = x + 430;
  const rows = [796, 870, 962];
  const sum = flip ? 2 : 0.08; // 섞은 크기: 반대면 거의 0, 같은 쪽이면 두 배
  return (
    <g>
      <text x={x} y={730} fontSize={44} fontWeight={800} fill="#fff">
        {head}
      </text>
      {['위', '아래', '섞음'].map((t, i) => (
        <text key={t} x={x} y={rows[i] + 12} fontSize={34} fontWeight={700} fill="rgba(255,255,255,0.78)">
          {t}
        </text>
      ))}
      {rows.map((y) => (
        <line key={y} x1={x0} y1={y} x2={x1} y2={y} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
      ))}
      <path d={wave(x0, x1, rows[0], A, 1)} fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
      <path d={wave(x0, x1, rows[1], A, flip ? 1 : -1)} fill="none" stroke={Y} strokeWidth={6} strokeLinejoin="round" />
      <path d={wave(x0, x1, rows[2], A * sum, 1)} fill="none" stroke="#fff" strokeWidth={flip ? 9 : 6} strokeLinejoin="round" />
    </g>
  );
};

const Pill: React.FC<{x: number; y: number; w: number; t: string}> = ({x, y, w, t}) => (
  <g>
    <rect x={x} y={y} width={w} height={60} rx={30} fill="var(--face)" stroke={INK} strokeWidth={SW} />
    <text x={x + w / 2} y={y + 42} textAnchor="middle" fontSize={34} fontWeight={800} fill={INK}>
      {t}
    </text>
  </g>
);

export const Cover: React.FC = () => {
  const s = 2.0;
  return (
    <CoverFrame series="basic" keyword="극성 반전" question="마이크 둘인데 왜 얇아질까요?" className="e08v2-cv">
      <svg width={960} height={1020} fontFamily="Pretendard, sans-serif">
        <Snare cx={560} cy={150} rx={300} ry={76} H={210} />
        {/* 위 마이크: 위에서 윗가죽 앞 가장자리 쪽을 내려다본다(손잡이는 왼쪽 위) */}
        <Sm57 x={330} y={168} deg={200} s={s} />
        {/* 아래 마이크: 통 밑에서 아랫가죽(스내피)을 올려다본다(손잡이는 왼쪽 아래) */}
        <Sm57 x={480} y={484} deg={150} s={s} />
        <Pill x={30} y={236} w={190} t="위 마이크" />
        <Pill x={560} y={520} w={220} t="아래 마이크" />
        <Block x={0} head="그대로: 얇아짐" flip={false} />
        <Block x={500} head="아래 Ø: 두꺼워짐" flip />
      </svg>
    </CoverFrame>
  );
};
