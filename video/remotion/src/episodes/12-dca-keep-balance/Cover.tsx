import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {INSTR, YEL} from './Pics';
import './cover.css';

/*
 * 12편 커버(기초 음향): 실제 믹서(X32 계열)의 페이더 줄을 판 없이. 입력 채널 일곱(반주 여섯 + 마이크)과 그룹 칸의 DCA 1 페이더 하나.
 * DCA를 −8 dB 내리면 채널 페이더는 그 자리에 있고, 묶인 여섯 채널의 미터만 같은 만큼 내려간다(같은 길이 노란 화살표). 마이크는 그대로.
 * 채널 줄의 생김새는 15편 Panel.tsx의 Strip(Behringer X32 Quick Start Guide 4쪽 개요 그림: 위부터 SEL · 미터 · SOLO · LCD · MUTE · 페이더)을
 * 같은 D 단위·같은 색으로 옮겼다. 로고·모델명은 그리지 않는다. LCD에는 사용자가 붙이는 채널 이름만 적는다(제조사 화면 UI 없음).
 * 미터 칸 수(8)는 자료에서 세지 못했다(기획서 「확인할 것」)
 */

const FACE = '#3a3d41';
const EDGE = '#26282b';
const FRAME = '#55595f';
const BTN = '#b4b9be';
const BTN_LINE = '#8a9096';
const DARK = '#1b1d20';
const SEC_LINE = '#4b5056';
const GRN = '#14c476';
const LED_OFF = '#44484d';
const PRINT = '#e6e9ec';

const D = -8; // DCA 1
const capY = (db: number) => 1400 - db * 11; // 페이더 손잡이 가운데(0 dB = 1400)
const litN = (db: number) => Math.max(1, Math.round(6 + db / 4)); // 미터 8칸 중 켜진 칸

const Arrow: React.FC<{x: number; y0: number; y1: number}> = ({x, y0, y1}) => (
  <g stroke={YEL} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
    <line x1={x} y1={y0} x2={x} y2={y1 - 4} />
    <path d={`M${x - 11} ${y1 - 14} L${x} ${y1} L${x + 11} ${y1 - 14}`} />
  </g>
);

/** 채널 줄 하나(D 단위, 15편 Strip과 같은 자리). cap = 페이더 손잡이 가운데 y, lit = 미터 켜진 칸 */
const Strip: React.FC<{cx: number; i: number; name: string; cap: number; lit: number; nameColor?: string; down?: boolean}> = ({cx, i, name, cap, lit, nameColor = PRINT, down}) => (
  <g>
    <rect x={cx - 38} y={785} width={76} height={905} rx={10} fill={i % 2 ? '#34383c' : '#303337'} />
    <rect x={cx - 20} y={798} width={40} height={30} rx={4} fill={BTN} stroke={BTN_LINE} strokeWidth={1.5} />
    <rect x={cx - 24} y={842} width={10} height={100} rx={2} fill={DARK} />
    {Array.from({length: 8}, (_, k) => (
      <rect key={k} x={cx - 22.5} y={930 - k * 12} width={7} height={9} rx={1} fill={k < lit ? (k === 7 ? '#f0443c' : GRN) : LED_OFF} />
    ))}
    {down ? <Arrow x={cx + 10} y0={846} y1={938} /> : null}
    <rect x={cx - 20} y={990} width={40} height={30} rx={4} fill={BTN} stroke={BTN_LINE} strokeWidth={1.5} />
    <rect x={cx - 34} y={1060} width={68} height={50} rx={4} fill="#1c1f23" stroke={SEC_LINE} strokeWidth={2} />
    <text x={cx} y={1093} fontSize={name.length > 3 ? 17 : 21} fontWeight={800} fill={nameColor} textAnchor="middle">
      {name}
    </text>
    <rect x={cx - 20} y={1160} width={40} height={30} rx={4} fill={BTN} stroke={BTN_LINE} strokeWidth={1.5} />
    <rect x={cx - 4} y={1262} width={8} height={420} rx={4} fill="#141517" />
    <rect x={cx - 24} y={cap - 17} width={48} height={34} rx={5} fill="#c9cdd2" stroke={BTN_LINE} strokeWidth={1.5} />
    <line x1={cx - 18} y1={cap} x2={cx + 18} y2={cap} stroke={DARK} strokeWidth={3} />
  </g>
);

// 몸통(D 단위) x −8~808, y 740~1700을 그림 칸 960×1020에 맞춘다
const K = 1020 / 960;
const OX = (960 - 816 * K) / 2;
const CX = Array.from({length: 7}, (_, i) => 50 + 84 * i);
const DCX = 670;

export const Cover: React.FC = () => (
  <CoverFrame series="basic" keyword="DCA" question="반주만 한 번에 줄이는 법" className="e12-cv">
    <svg width={960} height={1020} viewBox="0 0 960 1020" fontFamily="Pretendard, sans-serif">
      <g transform={`translate(${OX} 0) scale(${K}) translate(8 -740)`}>
        <rect x={-8} y={740} width={816} height={960} rx={30} fill={FACE} stroke={EDGE} strokeWidth={6} />
        <rect x={6} y={772} width={600} height={918} rx={18} fill="none" stroke={FRAME} strokeWidth={3} />
        <rect x={622} y={772} width={176} height={918} rx={18} fill="none" stroke={FRAME} strokeWidth={3} />
        {CX.map((cx, i) =>
          i < 6 ? (
            <Strip key={i} cx={cx} i={i} name={INSTR[i][0]} cap={capY(INSTR[i][1])} lit={litN(INSTR[i][1] + D)} down />
          ) : (
            <Strip key={i} cx={cx} i={i} name="마이크" cap={capY(0)} lit={litN(0)} />
          ),
        )}
        <Strip cx={DCX} i={1} name="DCA 1" cap={capY(D)} lit={0} nameColor={YEL} />
        {/* DCA 1에 묶인 여섯 채널: 노란 조종선 */}
        <g stroke={YEL} strokeWidth={6} strokeLinecap="round" fill="none">
          <path d={`M${CX[0]} 788 V757 H${DCX} V788`} />
          {CX.slice(1, 6).map((cx) => (
            <line key={cx} x1={cx} y1={757} x2={cx} y2={788} />
          ))}
        </g>
        {/* DCA 페이더: 0 dB 자리(점선)에서 −8 dB로 */}
        <rect x={DCX - 26} y={capY(0) - 19} width={52} height={38} rx={6} fill="none" stroke={PRINT} strokeWidth={2.5} strokeDasharray="7 6" opacity={0.7} />
        <rect x={DCX - 31} y={capY(D) - 24} width={62} height={48} rx={8} fill="none" stroke={YEL} strokeWidth={6} />
        <Arrow x={DCX + 62} y0={capY(0) - 6} y1={capY(D) + 6} />
        <text x={DCX + 62} y={capY(D) + 56} fontSize={28} fontWeight={900} fill={YEL} textAnchor="middle">
          −8 dB
        </text>
      </g>
    </svg>
  </CoverFrame>
);
