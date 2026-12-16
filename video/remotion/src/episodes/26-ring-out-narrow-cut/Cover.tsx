import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {Defs} from '../../shared/parts';
import {Graph, ICONS, KnobCell, P_GRAPH, P_KX, P_KY, fV, gV, qV} from './Pics';
import './cover.css';
import './episode.css';

/**
 * 26편 커버(기초 음향): 영상 첫 화면의 그림 P(먹색 그래프 칸 + 손잡이 셋)를 판 없이 크게.
 * 그래프 칸에 같은 가운데 · 같은 높이의 넓은 종(흰 점선, Q 1.4)과 좁은 종(노랑, Q 8.6)을 겹치고, Q 손잡이만 노란 고리.
 * 손잡이는 디지털 믹서 채널 띠의 회전 손잡이를 참고한 일반 그림이다(기획서 「커버」, 화면 UI · 로고 · 모델명 없음)
 */
export const Cover: React.FC = () => (
  <CoverFrame series="basic" keyword="PEQ의 Q" question="무엇을 정할까요?" className="e26-cv">
    <Defs icons={ICONS} />
    {/* P의 화면 좌표 x 70~1010, y 420~1270 을 그림 칸(960×1020)에 */}
    <svg width={960} height={1020} viewBox="70 346 940 999">
      <Graph box={P_GRAPH} bells={[{f: 1000, g: 6, q: 1.4, color: '#ffffff', dash: true, w: 7}, {f: 1000, g: 6, q: 8.6, w: 10}]} />
      {/* 손잡이 줄은 영상의 흰 판 위와 같게(이름 글자가 먹색이라 초록 바탕에서 안 읽힌다) */}
      <rect x={100} y={930} width={880} height={335} rx={36} fill="#f6f6f3" />
      {[
        ['주파수', '1k', fV(1000), 0],
        ['게인', '+6 dB', gV(6), 0],
        ['Q', '8.6', qV(8.6), 1],
      ].map(([n, val, v, ring], i) => (
        <KnobCell key={i} cx={P_KX[i]} cy={P_KY} r={62} v={v as number} name={n as string} val={val as string} ring={ring as number} />
      ))}
    </svg>
  </CoverFrame>
);
