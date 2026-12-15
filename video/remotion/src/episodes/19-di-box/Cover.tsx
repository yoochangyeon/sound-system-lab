import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {Defs} from '../../shared/parts';
import {DI, DiBox, ICONS, INK, TS1, TsPlug, XlrSide, tsTip} from './Draw';
import './episode.css';

/*
 * 19편 커버(기초 음향): 영상 첫 화면과 같은 DI 박스(입력 끝이 보이는 3/4 시점, Radial ProDI 계열의 납작한 강철 상자, 끝 덮개 안에 파인 끝판, 기획서 「아는 그 상자」).
 * INPUT에 55 플러그가 꽂히고 먼 끝에서 XLR 선이 나간다. 노란 테두리 · 딱지는 넣지 않는다(상자가 주인공). 로고 · 모델명은 그리지 않는다.
 * 바탕 위라 그늘을 뺀다(스킬 video-thumbnail). 그림 칸은 (0,0) = 화면 (60, 640), 960×1020. S1 좌표를 K배로 옮겨 그린다.
 */
const K = 1.0;
const XX = DI.x1 - 25; // XLR 플러그 앞(영상 S1과 같다)
const XLR = `M${XX + 148} ${DI.xlrY} C${XX + 185} ${DI.xlrY}, ${XX + 185} 1060, ${XX + 170} 1500`;
export const Cover: React.FC = () => (
  <CoverFrame series="basic" keyword="DI 박스" question="55라인을 길게 끌고 있었다면" className="e19-cover">
    <Defs icons={ICONS} />
    <svg width={960} height={1020} fontFamily="Pretendard, sans-serif" style={{overflow: 'hidden'}}>
      <g transform={`translate(${26} ${400 - 878 * K}) scale(${K})`}>
        <path d={XLR} fill="none" stroke={INK} strokeWidth={27} strokeLinecap="round" />
        <path d={XLR} fill="none" stroke="#2a2e33" strokeWidth={21} strokeLinecap="round" />
        <XlrSide x={XX} y={DI.xlrY} sc={0.8} ang={180} />
        <DiBox k={K} sh={false} plugged plug={<TsPlug x={tsTip(1)} y={DI.input[1]} sc={TS1} cable={200} />} />
      </g>
    </svg>
  </CoverFrame>
);
