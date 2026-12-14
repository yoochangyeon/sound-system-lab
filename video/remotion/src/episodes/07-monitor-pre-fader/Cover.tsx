import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {FADER_0, INK, Lead, MgStrip, Num, STRIP_H, Zoom, type StripState} from '../04-gain-before-fader/Cover';
import './cover.css';

/*
 * 07편 커버(기초 음향): 04편 커버와 같은 MG 계열 모노 채널 줄에서 AUX2 샌드 노브 + PRE 스위치(꺼짐 = 포스트)와 내린 페이더를 끌어내고,
 * 그 AUX가 가는 바닥 모니터(웨지)를 옆에 그렸다. 모니터로 가는 노란 길이 페이더 뒤에서 갈라지므로 페이더를 내리면 모니터도 작아진다.
 * 본 자료: 채널 줄은 04편 Cover.tsx 머리 주석(MG 계열 Owner's Manual 16·18쪽, AUX1·AUX2의 PRE 스위치). 웨지는 Yamaha DHR12M 제품 사진
 * (옆모습·앞 비스듬히, 판매처에 실린 제조사 사진, 2026-12-14): 뒤가 낮게 서고 긴 경사면에 철망, 옆판 가운데 둥근 손잡이, 바닥에 발 넷. 로고·모델명은 그리지 않는다.
 */

const DARK = '#2b2e33';
const Y = '#ffbe1a';

/** 바닥 모니터(웨지) 비스듬히 본 모습. 옆판(실물 옆모습 비율) + 철망이 든 경사면 + 짧은 앞면. 원점은 옆판 왼쪽 위, s = 배율 */
const Wedge: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => {
  // 옆모습(깊이 400 · 높이 300): 뒤 아래, 뒤 위, 위 뒤 모서리, 앞 위, 앞 아래
  const P = [
    [0, 300],
    [0, 97],
    [67, 0],
    [397, 207],
    [362, 300],
  ];
  const d = [216, -125]; // 폭(가로 556 mm) 방향으로 물러나는 축
  const at = (p: number[], k = 0) => `${x + (p[0] + d[0] * k) * s},${y + (p[1] + d[1] * k) * s}`;
  const face = (a: number[], b: number[]) => `M${at(a)} L${at(b)} L${at(b, 1)} L${at(a, 1)} Z`;
  // 철망: 경사면 안쪽(가장자리 8%씩 남김)
  const lerp = (a: number[], b: number[], u: number) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const g0 = lerp(P[2], P[3], 0.06);
  const g1 = lerp(P[2], P[3], 0.94);
  const gq = (p: number[], k: number) => [p[0] + d[0] * k, p[1] + d[1] * k];
  const grill = [gq(g0, 0.06), gq(g1, 0.06), gq(g1, 0.94), gq(g0, 0.94)];
  const dots = [];
  for (let i = 1; i < 18; i++)
    for (let j = 1; j < 12; j++) {
      const p = gq(lerp(g0, g1, i / 18), 0.06 + (0.88 * j) / 12);
      dots.push(<circle key={`${i}-${j}`} cx={x + p[0] * s} cy={y + p[1] * s} r={2.2 * s} fill="#6b6f76" />);
    }
  const sw = 4;
  return (
    <g strokeLinejoin="round">
      {/* 위 뒤쪽 모서리면, 경사면, 앞면: 물러난 면부터 그리고 옆판을 맨 위에 */}
      <path d={face(P[1], P[2])} fill="var(--face)" stroke={INK} strokeWidth={sw} />
      <path d={face(P[2], P[3])} fill="var(--face)" stroke={INK} strokeWidth={sw} />
      <path d={`M${grill.map((p) => `${x + p[0] * s},${y + p[1] * s}`).join(' L')} Z`} fill={DARK} stroke={INK} strokeWidth={sw * 0.8} />
      {dots}
      <path d={face(P[3], P[4])} fill="var(--face)" stroke={INK} strokeWidth={sw} />
      <path d={`M${P.map((p) => at(p)).join(' L')} Z`} fill="var(--face)" stroke={INK} strokeWidth={sw} />
      {/* 옆판 손잡이: 테두리 고리 + 오목한 손잡이 */}
      <circle cx={x + 182 * s} cy={y + 185 * s} r={42 * s} fill="#fff" stroke={INK} strokeWidth={sw} />
      <circle cx={x + 182 * s} cy={y + 185 * s} r={27 * s} fill={DARK} stroke={INK} strokeWidth={sw * 0.7} />
      <circle cx={x + 182 * s} cy={y + 185 * s} r={13 * s} fill={INK} />
      {/* 발 */}
      <rect x={x + 22 * s} y={y + 300 * s} width={38 * s} height={13 * s} rx={3} fill={INK} />
      <rect x={x + 318 * s} y={y + 300 * s} width={38 * s} height={13 * s} rx={3} fill={INK} />
    </g>
  );
};

export const Cover: React.FC = () => {
  // AUX2를 올려 두고 PRE는 꺼짐(포스트), 페이더는 −30쯤으로 내린 모습
  const s: StripState = {gain: 20, aux2: 40, pre: false, fader: 1682};
  void FADER_0;
  const k = 1000 / STRIP_H;
  const sx = 20;
  const sy = 10;
  const a = {ux: 0, uy: 940, uw: 100, uh: 102};
  const f = {ux: 0, uy: 1428, uw: 100, uh: 308};
  const aBox = {x: 150, y: 30, w: 300};
  const fBox = {x: 150, y: 420, w: 190};
  const aH = a.uh * (aBox.w / a.uw);
  const fH = f.uh * (fBox.w / f.uw);
  const capY = fBox.y + (s.fader - f.uy) * (fBox.w / f.uw);
  const preY = aBox.y + (1030 - a.uy) * (aBox.w / a.uw);
  return (
    <CoverFrame series="basic" keyword="프리·포스트" question="모니터 소리, 왜 같이 줄까요?" className="e07-cv">
      <svg width={960} height={1020} fontFamily="Pretendard, sans-serif">
        <Lead sx={sx} sy={sy} k={k} uy={a.uy} uh={a.uh} bx={aBox.x} by={aBox.y} bh={aH} side="right" />
        <Lead sx={sx} sy={sy} k={k} uy={f.uy} uh={f.uh} bx={fBox.x} by={fBox.y} bh={fH} side="right" />
        <svg x={sx} y={sy} width={100 * k} height={STRIP_H * k} viewBox={`0 0 100 ${STRIP_H}`}>
          <MgStrip k={k} s={s} />
        </svg>
        {/* 모니터로 가는 길(노랑): 페이더 뒤 → AUX2 → 웨지. 페이더 뒤에서 갈라지니 페이더를 따라 작아진다 */}
        <g stroke={Y} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${fBox.x + fBox.w},${capY + 40} H${410} V${aBox.y + aH} `} />
          <path d={`M${aBox.x + aBox.w},${preY} H${600} V${560}`} />
        </g>
        <path d={`M582,548 l18,30 l18,-30 Z`} fill={Y} />
        <Zoom x={aBox.x} y={aBox.y} w={aBox.w} {...a} s={s} />
        <Zoom x={fBox.x} y={fBox.y} w={fBox.w} {...f} s={s} />
        <Wedge x={470} y={640} s={0.78} />
        {/* 바탕 위 풀이 */}
        <Num x={512} y={150} n="?" />
        <text x={562} y={140} fontSize={50} fontWeight={800} fill="#fff">
          PRE 꺼짐
        </text>
        <text x={562} y={192} fontSize={38} fontWeight={700} fill="rgba(255,255,255,0.78)">
          페이더 뒤에서 갈라짐
        </text>
        <text x={420} y={1000} fontSize={50} fontWeight={800} fill="#fff">
          페이더 ↓
        </text>
        <text x={940} y={1000} textAnchor="end" fontSize={50} fontWeight={800} fill="#fff">
          모니터도 ↓
        </text>
      </svg>
    </CoverFrame>
  );
};
