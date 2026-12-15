import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {Defs} from '../../shared/parts';
import {Lead, MgStrip, STRIP_H, Zoom, type StripState} from '../04-gain-before-fader/Cover';
import {Finger} from '../15-phantom-power-48v/Draw';
import {ICONS, INK, Wedge, YEL} from './Draw';
import './episode.css';

/*
 * 21편 커버(실전 음향): 04 · 07편 커버와 같은 MG 계열 모노 채널 줄(04편 Cover.tsx의 MgStrip, 본 자료는 그 머리 주석:
 * Yamaha MG 계열 Owner's Manual 16쪽 채널 그림, 17쪽 GAIN, 18쪽 AUX1 PRE)에서 GAIN 노브를 노란 틀로 끌어내고, 손가락이 그 노브를 돌린다(↻).
 * 노브 뒤에서 노란 길 둘이 갈라져 「메인 ↑」과 바닥 모니터(웨지, 07편 커버와 같은 모양)로 간다. 07편 커버(페이더 ↓ → 모니터도 ↓)의 짝이다.
 * 메인 스피커 통은 그리지 않는다(기획서 「커버」). 로고 · 모델명은 그리지 않는다. 바탕 위라 그늘을 뺀다(스킬 video-thumbnail).
 * 그림 칸은 (0,0) = 화면 (60, 640), 960×1020.
 */
const pol = (cx: number, cy: number, r: number, deg: number) => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)] as const;

export const Cover: React.FC = () => {
  const s: StripState = {gain: 30, fader: 1537};
  const k = 1000 / STRIP_H;
  const sx = 20;
  const sy = 10;
  const g = {ux: 0, uy: 372, uw: 100, uh: 100};
  const gBox = {x: 140, y: 20, w: 340};
  const gk = gBox.w / g.uw;
  const gH = g.uh * gk;
  const kc = [gBox.x + 50 * gk, gBox.y + (412 - g.uy) * gk]; // 끌어낸 GAIN 노브 가운데
  // 돌림 화살표(시계 방향): 노브 둘레 위쪽 호 + 끝의 화살촉
  const R = 118;
  const [a0x, a0y] = pol(kc[0], kc[1], R, -40);
  const [a1x, a1y] = pol(kc[0], kc[1], R, 35);
  const tip = pol(kc[0], kc[1], R, 50);
  const sp = [600, gBox.y + gH / 2];
  return (
    <CoverFrame series="live" keyword="Gain은 리허설에서만" question="왜 모니터 소리까지 바뀔까요?" keySize={98} className="e21-cover">
      <Defs icons={ICONS} />
      <svg width={960} height={1020} fontFamily="Pretendard, sans-serif">
        <Lead sx={sx} sy={sy} k={k} uy={g.uy} uh={g.uh} bx={gBox.x} by={gBox.y} bh={gH} side="right" />
        <svg x={sx} y={sy} width={100 * k} height={STRIP_H * k} viewBox={`0 0 100 ${STRIP_H}`}>
          <MgStrip k={k} s={s} />
        </svg>
        {/* 노브 뒤에서 갈라지는 두 길(노랑) */}
        <g stroke={YEL} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${gBox.x + gBox.w} ${sp[1]} H${sp[0]} H900`} />
          <path d={`M${sp[0]} ${sp[1]} V590`} />
        </g>
        <path d={`M900 ${sp[1] - 22} L936 ${sp[1]} L900 ${sp[1] + 22} Z`} fill={YEL} />
        <path d={`M${sp[0] - 22} 584 L${sp[0]} 620 L${sp[0] + 22} 584 Z`} fill={YEL} />
        <circle cx={sp[0]} cy={sp[1]} r={18} fill={INK} stroke={YEL} strokeWidth={6} />
        <Zoom x={gBox.x} y={gBox.y} w={gBox.w} {...g} s={s} />
        <path d={`M${a0x} ${a0y} A${R} ${R} 0 0 1 ${a1x} ${a1y}`} stroke={YEL} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d={`M${tip[0]} ${tip[1]} L${pol(kc[0], kc[1], R + 30, 28).join(' ')} L${pol(kc[0], kc[1], R - 30, 28).join(' ')} Z`} fill={YEL} stroke={YEL} strokeWidth={4} strokeLinejoin="round" />
        <Finger x={kc[0] - 18} y={kc[1] + 76} ang={-90} />
        <Wedge x={480} y={700} s={0.75} sh={false} side="var(--face)" top="var(--face)" front="#c9ced4" sw={4} />
        {/* 바탕 위 풀이 */}
        <text x={936} y={sp[1] + 84} textAnchor="end" fontSize={56} fontWeight={800} fill="#fff">
          메인 ↑
        </text>
        <text x={936} y={1000} textAnchor="end" fontSize={56} fontWeight={800} fill="#fff">
          모니터 ↑
        </text>
        <text x={gBox.x} y={1000} fontSize={56} fontWeight={800} fill="#fff">
          게인을 돌리면
        </text>
      </svg>
    </CoverFrame>
  );
};
