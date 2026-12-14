import React from 'react';
import {CoverFrame} from '../../shared/cover';
import './cover.css';

/*
 * 04편 커버(기초 음향): 아날로그 믹서의 모노 채널 줄 하나를 실물 배치대로 그리고, 게인(①)과 페이더(②) 자리를 크게 끌어내 순서를 보인다.
 * 본 자료: Yamaha MG20XU/MG16XU/MG12XU Owner's Manual(영문, mg16x_en_om_a0.pdf) 16쪽 「Input Channel Block」 MG16XU 모노 채널 그림,
 * 17~19쪽(PAD 26 dB, HPF 80 Hz, GAIN +20~+64 dB · PAD 켜면 −6~+38 dB, AUX2 PRE 스위치, PEAK, 1-2/3-4/ST, PFL), 10쪽 Quick Start Step 4. 2026-12-14 확인.
 * 07편 커버도 이 채널 줄(MgStrip)을 쓴다. 로고·모델명은 그리지 않는다.
 */

export const INK = '#15171a';
const FACE = 'var(--face)';
const DARK = '#2b2e33';
const GREEN = '#1fb45a';
/** 페이더 홈의 가로 가운데(단위) */
const FX = 30;

/*
 * 채널 줄 좌표(단위): 폭 100, 길이 1800. 16쪽 그림에 격자를 대고 재서 옮겼다(채널 폭 : 길이 ≈ 1 : 18).
 * 위에서부터 채널 번호 33, 콤보 잭 90, PAD·HPF 227, 채널 번호 352, GAIN 412, COMP 513, HIGH 627, MID 주파수 701, MID 크기 773, LOW 845,
 * AUX1(PRE) 916, AUX2 982, PRE 스위치 1030, AUX3 1079, AUX4/FX 1162, PAN 1231, ON 1322, 손목 받침 1355~1400, PEAK 1455, 페이더 홈 1450~1756
 */
export const STRIP_H = 1800;
/** 페이더 손잡이 가운데가 놓이는 자리: 0 dB 줄과 맨 아래 */
export const FADER_0 = 1537;
export const FADER_MIN = 1708;
// 눈금 줄(오른쪽)과 숫자(왼쪽). 맨 아래 줄의 숫자는 그림에서 손잡이에 가려 읽지 못해 쓰지 않는다(기획서 「확인할 것」)
const MARKS: [number, string?][] = [
  [1472, '10'], [1482], [1492], [1502], [1512, '5'], [1524.5], [1537, '0'], [1548], [1559, '5'], [1572], [1584], [1597, '10'],
  [1609], [1621, '15'], [1631], [1641, '20'], [1652], [1663, '25'], [1672.5], [1682, '30'], [1694, '40'], [1706],
];

type KnobKind = 'gain' | 'comp' | 'center' | 'aux';

const pt = (cx: number, cy: number, r: number, deg: number) => {
  const t = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(t), cy - r * Math.cos(t)] as const;
};

/** 둘레의 굵은 띠 조각(도 단위 d0→d1, 반지름 r0→r1) */
const band = (cy: number, d0: number, d1: number, r0: number, r1: number) => {
  const [a, b] = pt(50, cy, r0, d0);
  const [c, d] = pt(50, cy, r0, d1);
  const [e, f] = pt(50, cy, r1, d1);
  const [g, h] = pt(50, cy, r1, d0);
  return `M${a},${b} A${r0},${r0} 0 0 1 ${c},${d} L${e},${f} A${r1},${r1} 0 0 0 ${g},${h} Z`;
};

/** 노브 하나. a = 가리키는 각도(12시 = 0, 시계 방향 +, 범위 −150~+150). 홈이 파인 치마 + 가운데 뚜껑 + 흰 가리킴 줄, 판에 찍힌 눈금 11개 */
const Knob: React.FC<{cy: number; a: number; kind: KnobKind; sw: number; cap?: string}> = ({cy, a, kind, sw, cap = INK}) => {
  const teeth = Array.from({length: 32}, (_, i) => pt(50, cy, i % 2 === 0 ? 22 : 19.5, i * 11.25).map((v) => v.toFixed(2)).join(',')).join(' ');
  const [p0x, p0y] = pt(50, cy, 3, a);
  const [p1x, p1y] = pt(50, cy, 18, a);
  return (
    <g>
      {kind === 'comp'
        ? Array.from({length: 10}, (_, i) => <path key={i} fill={INK} d={band(cy, -150 + i * 30 + 2, -150 + (i + 1) * 30 - 2, 26, 29 + i * 0.75)} />)
        : Array.from({length: 11}, (_, i) => {
            const [x1, y1] = pt(50, cy, 26, -150 + i * 30);
            const [x2, y2] = pt(50, cy, i === 0 || i === 10 ? 33 : 31, -150 + i * 30);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={sw} strokeLinecap="round" />;
          })}
      {kind === 'gain' ? <path fill={INK} d={band(cy, -128, -100, 25, 33)} /> : null}
      {kind === 'center' ? <path d={`M46,${cy - 38} L54,${cy - 38} L50,${cy - 32} Z`} fill={INK} /> : null}
      {kind === 'aux' ? <path d={`M${50 + 30 * Math.sin(0.6) - 2},${cy - 30 * Math.cos(0.6) - 7} l7,4 l-7,4 Z`} fill={INK} /> : null}
      <polygon points={teeth} fill={DARK} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <circle cx={50} cy={cy} r={14} fill={cap} stroke={INK} strokeWidth={sw} />
      <line x1={p0x} y1={p0y} x2={p1x} y2={p1y} stroke="#fff" strokeWidth={Math.max(1.8, sw * 1.3)} strokeLinecap="round" />
    </g>
  );
};

export type StripState = {gain: number; aux2?: number; pre?: boolean; fader: number; on?: boolean};

/**
 * MG 계열 모노 채널 줄(실물 배치). k = 단위당 화소(선 굵기를 화소로 맞춘다). 판의 글자는 k ≥ 1일 때만 쓴다.
 * 실물은 짙은 판이지만 커버 규칙(밝은 면 + 먹색 테두리)대로 밝은 면에 그리고, 노브는 실물처럼 검다. EQ 뚜껑은 실물처럼 초록
 */
export const MgStrip: React.FC<{k: number; s: StripState}> = ({k, s}) => {
  const sw = Math.max(1, 2.6 / k);
  const txt = k >= 1;
  const t = (x: number, y: number, str: string, size = 10, a: 'start' | 'middle' | 'end' = 'middle', fill = INK) =>
    txt ? (
      <text x={x} y={y} textAnchor={a} fontSize={size} fontWeight={700} fill={fill} letterSpacing="-0.02em">
        {str}
      </text>
    ) : null;
  const btn = (x: number, y: number, w: number, h: number, lit?: string) => <rect x={x} y={y} width={w} height={h} rx={3} fill={lit ?? '#fff'} stroke={INK} strokeWidth={sw} />;
  const screw = (x: number, y: number) => (
    <g>
      <circle cx={x} cy={y} r={7.5} fill="#fff" stroke={INK} strokeWidth={sw * 0.8} />
      <path d={`M${x - 3.5},${y - 3.5} l7,7 M${x + 3.5},${y - 3.5} l-7,7`} stroke={INK} strokeWidth={sw * 0.7} />
    </g>
  );
  const knobRow = (labelY: number, label: string[], cy: number, a: number, kind: KnobKind, lo: string, hi: string, loY: number, cap?: string, right?: string) => (
    <g>
      {label.map((l, i) => (
        <React.Fragment key={l}>{t(5, labelY + i * 11, l, 10, 'start')}</React.Fragment>
      ))}
      {right ? t(95, labelY, right, 8.5, 'end') : null}
      <Knob cy={cy} a={a} kind={kind} sw={sw} cap={cap} />
      {t(14, loY, lo, 8.5)}
      {t(86, loY, hi, 8.5)}
    </g>
  );
  return (
    <g fontFamily="Pretendard, sans-serif">
      <rect x={1.5} y={1.5} width={97} height={STRIP_H - 3} rx={6} fill={FACE} stroke={INK} strokeWidth={Math.max(1.5, 3.5 / k)} />
      {t(50, 38, '1', 12)}
      {/* 콤보 잭: 바깥 고리 + XLR 세 핀 자리 + 가운데 표준 잭, 비스듬히 나사 둘 */}
      <circle cx={50} cy={90} r={42} fill="#fff" stroke={INK} strokeWidth={sw} />
      <circle cx={50} cy={90} r={32} fill={DARK} stroke={INK} strokeWidth={sw} />
      <circle cx={50} cy={90} r={11} fill="#fff" stroke={INK} strokeWidth={sw * 0.8} />
      <circle cx={50} cy={90} r={4.2} fill={INK} />
      <circle cx={34} cy={78} r={3.2} fill="#fff" />
      <circle cx={66} cy={78} r={3.2} fill="#fff" />
      <circle cx={50} cy={112} r={3.2} fill="#fff" />
      <rect x={46} y={60} width={8} height={8} rx={1.5} fill="#fff" />
      {screw(11, 54)}
      {screw(87, 130)}
      {t(50, 160, 'MIC / LINE', 10.5)}
      {/* PAD(검은 칸 안) · HPF */}
      <rect x={9} y={194} width={39} height={62} rx={3} fill={INK} />
      {t(28.5, 209, 'PAD', 10, 'middle', '#fff')}
      {btn(14, 214, 27, 24)}
      {t(28.5, 251, '26dB', 9.5, 'middle', '#fff')}
      {t(72, 209, 'HPF', 10)}
      {btn(58, 214, 28, 24)}
      {t(72, 251, '80Hz', 9.5)}
      {t(50, 357, '1', 12)}
      {/* GAIN: 위 숫자는 PAD 끔, 검은 칸 숫자는 PAD 켬(dB) */}
      {t(5, 392, 'GAIN', 10, 'start')}
      <Knob cy={412} a={s.gain} kind="gain" sw={sw} />
      {t(16, 445, '+20', 9)}
      {txt ? <rect x={5} y={448} width={22} height={11} rx={1.5} fill={INK} /> : null}
      {t(16, 457, '-6', 9, 'middle', '#fff')}
      {t(84, 445, '+64', 9)}
      {txt ? <rect x={72} y={448} width={24} height={11} rx={1.5} fill={INK} /> : null}
      {t(84, 457, '+38', 9, 'middle', '#fff')}
      {knobRow(479, ['COMP'], 513, -120, 'comp', '0', '10', 553)}
      {/* EQ: HIGH 10kHz, MID 250~5k 주파수 + 크기, LOW 100Hz. 뚜껑 초록 */}
      {knobRow(600, ['HIGH'], 627, 0, 'center', '-15', '+15', 658, GREEN, '10kHz')}
      {knobRow(675, ['MID  1k'], 701, -30, 'gain', '250', '5k', 733, GREEN, '2.5k')}
      <Knob cy={773} a={0} kind="center" sw={sw} cap={GREEN} />
      {t(14, 803, '-15', 8.5)}
      {t(86, 803, '+15', 8.5)}
      {knobRow(818, ['LOW'], 845, 0, 'center', '-15', '+15', 876, GREEN, '100Hz')}
      {/* AUX 1~4: AUX1은 PRE에서 떼고, AUX2는 PRE 스위치로 고른다(18쪽) */}
      {knobRow(885, ['AUX1', 'PRE'], 916, -40, 'aux', '0', '10', 940)}
      {knobRow(955, ['AUX2'], 982, s.aux2 ?? -40, 'aux', '0', '10', 1007)}
      {t(53, 1034, 'PRE', 9.5, 'end')}
      {txt ? <path d={`M55,1031 H60 M57,1031 V1012`} stroke={INK} strokeWidth={sw} fill="none" /> : null}
      {btn(58, 1020, 27, 21, s.pre ? '#ffbe1a' : undefined)}
      {knobRow(1052, ['AUX3'], 1079, -40, 'aux', '0', '10', 1104)}
      {knobRow(1118, ['AUX4/', 'FX'], 1162, -40, 'aux', '0', '10', 1186)}
      {knobRow(1204, ['PAN'], 1231, 0, 'center', 'L', 'R', 1256)}
      {t(14, 1266, '1/3', 8)}
      {t(86, 1266, '2/4', 8)}
      {/* ON: 켜면 불이 들어온다 */}
      {btn(29, 1300, 42, 44, s.on === false ? undefined : '#ffbe1a')}
      {t(50, 1326, 'ON', 11)}
      {/* 손목 받침(가로 홈) */}
      <rect x={1.5} y={1355} width={97} height={45} fill={DARK} stroke={INK} strokeWidth={sw} />
      {[1363, 1371, 1379, 1387, 1395].map((y) => (
        <line key={y} x1={5} y1={y} x2={95} y2={y} stroke="#8a8e95" strokeWidth={Math.max(0.6, 1.4 / k)} />
      ))}
      {/* PEAK 불, 페이더 홈과 눈금, 배정 1-2 · 3-4 · ST, PFL */}
      {t(72, 1443, 'PEAK', 9.5)}
      <circle cx={72} cy={1455} r={6} fill="#fff" stroke={INK} strokeWidth={sw} />
      <rect x={FX - 6} y={1450} width={12} height={306} rx={6} fill="#fff" stroke={INK} strokeWidth={sw} />
      {MARKS.map(([y, label]) => (
        <g key={y}>
          <line x1={38} y1={y} x2={label === '0' ? 60 : 57} y2={y} stroke={INK} strokeWidth={label === '0' ? Math.max(2, sw * 2.2) : sw * 0.8} />
          {label ? t(5, y + 3.5, label, 9.5, 'start') : null}
        </g>
      ))}
      {btn(62, 1489, 22, 27)}
      {t(73, 1525, '1-2', 9.5)}
      {btn(62, 1531, 22, 27)}
      {t(73, 1568, '3-4', 9.5)}
      {btn(62, 1573, 22, 31)}
      {t(73, 1613, 'ST', 9.5)}
      {t(73, 1692, 'PFL', 9.5)}
      {btn(62, 1700, 22, 27)}
      {t(30, 1788, '1', 12)}
      {/* 페이더 손잡이(폭 38, 길이 93): 가운데 검은 줄이 값을 가리킨다 */}
      <path d={`M${FX - 19},${s.fader - 46} h38 l-3,10 v72 l3,10 h-38 l3,-10 v-72 Z`} fill="#fff" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      {[-36, -28, -20, -12, 12, 20, 28, 36].map((d) => (
        <line key={d} x1={FX - 14} y1={s.fader + d} x2={FX + 14} y2={s.fader + d} stroke={INK} strokeWidth={Math.max(0.6, 1 / k)} />
      ))}
      <line x1={FX - 18} y1={s.fader} x2={FX + 18} y2={s.fader} stroke={INK} strokeWidth={Math.max(1.6, 3.6 / k)} />
    </g>
  );
};

/** 채널 줄의 한 자리(단위 영역 ux·uy·uw·uh)를 크게 끌어낸 칸. 칸 밖은 잘린다 */
export const Zoom: React.FC<{x: number; y: number; w: number; ux: number; uy: number; uw: number; uh: number; s: StripState}> = ({x, y, w, ux, uy, uw, uh, s}) => {
  const k = w / uw;
  const h = uh * k;
  return (
    <g>
      <svg x={x} y={y} width={w} height={h} viewBox={`${ux} ${uy} ${uw} ${uh}`} style={{overflow: 'hidden'}}>
        <MgStrip k={k} s={s} />
      </svg>
      <rect x={x} y={y} width={w} height={h} rx={14} fill="none" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** 노란 번호 딱지 */
export const Num: React.FC<{x: number; y: number; n: string}> = ({x, y, n}) => (
  <g>
    <circle cx={x} cy={y} r={34} fill="#ffbe1a" stroke={INK} strokeWidth={4} />
    <text x={x} y={y + 16} textAnchor="middle" fontSize={46} fontWeight={900} fill={INK}>
      {n}
    </text>
  </g>
);

/** 전체 줄의 한 자리를 노란 틀로 짚고, 끌어낸 칸의 두 모서리로 잇는다(바탕 위 선은 노랑) */
export const Lead: React.FC<{sx: number; sy: number; k: number; uy: number; uh: number; bx: number; by: number; bh: number; side: 'left' | 'right'}> = ({sx, sy, k, uy, uh, bx, by, bh, side}) => {
  const x0 = sx - 6;
  const x1 = sx + 100 * k + 6;
  const y0 = sy + uy * k - 6;
  const y1 = sy + (uy + uh) * k + 6;
  const ax = side === 'left' ? x0 : x1;
  return (
    <g stroke="#ffbe1a" strokeWidth={4} fill="none" strokeLinejoin="round">
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={8} />
      <line x1={ax} y1={y0} x2={bx} y2={by} />
      <line x1={ax} y1={y1} x2={bx} y2={by + bh} />
    </g>
  );
};

export const Cover: React.FC = () => {
  // 게인은 1시쯤, 페이더는 0 줄에 둔 모습
  const s: StripState = {gain: 30, fader: FADER_0};
  const k = 1000 / STRIP_H; // 전체 줄: 높이 1000px
  const sx = 452;
  const sy = 10;
  // 끌어낼 자리(단위)와 칸
  const g = {ux: 0, uy: 378, uw: 100, uh: 90};
  const f = {ux: 0, uy: 1428, uw: 100, uh: 308};
  const gBox = {x: 0, y: 60, w: 380};
  const fBox = {x: 660, y: 270, w: 240};
  const gH = g.uh * (gBox.w / g.uw);
  const fH = f.uh * (fBox.w / f.uw);
  return (
    <CoverFrame series="basic" keyword="게인·페이더" question="무엇부터 맞출까요?" className="e04-cover">
      <svg width={960} height={1020}>
        <Lead sx={sx} sy={sy} k={k} uy={g.uy} uh={g.uh} bx={gBox.x + gBox.w} by={gBox.y} bh={gH} side="left" />
        <Lead sx={sx} sy={sy} k={k} uy={f.uy} uh={f.uh} bx={fBox.x} by={fBox.y} bh={fH} side="right" />
        <svg x={sx} y={sy} width={100 * k} height={STRIP_H * k} viewBox={`0 0 100 ${STRIP_H}`}>
          <MgStrip k={k} s={s} />
        </svg>
        <Zoom x={gBox.x} y={gBox.y} w={gBox.w} {...g} s={s} />
        <Zoom x={fBox.x} y={fBox.y} w={fBox.w} {...f} s={s} />
        {/* 바탕 위 풀이: 번호 딱지 + 흰 글자 */}
        <Num x={gBox.x + 34} y={gBox.y + gH + 70} n="1" />
        <Num x={fBox.x - 86} y={fBox.y - 112} n="2" />
        <g fontFamily="Pretendard, sans-serif">
          <text x={gBox.x + 84} y={gBox.y + gH + 89} fontSize={54} fontWeight={800} fill="#fff">
            게인 먼저
          </text>
          <text x={gBox.x + 84} y={gBox.y + gH + 143} fontSize={40} fontWeight={700} fill="rgba(255,255,255,0.78)">
            들어오는 크기
          </text>
          <text x={fBox.x - 36} y={fBox.y - 93} fontSize={54} fontWeight={800} fill="#fff">
            페이더는 다음
          </text>
          <text x={fBox.x - 36} y={fBox.y - 39} fontSize={40} fontWeight={700} fill="rgba(255,255,255,0.78)">
            내보낼 크기
          </text>
        </g>
      </svg>
    </CoverFrame>
  );
};
