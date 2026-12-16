import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {Defs} from '../../shared/parts';
import {Txt} from '../18-noise-gate/Draw';
import {Wave} from './Wave';
import './cover.css';
import './episode.css';

/**
 * 25편 커버(기초 음향): 판 없이 바탕 위에 0초 화면의 두 칸을 다시 그린다.
 * 위 칸(게이트)은 말끝 꼬리가 빨간 벽에 잘리고, 아래 칸(익스팬더)은 같은 꼬리가 초록 비탈로 줄어든다
 */
const Card: React.FC<{y: number; name: string; mode: 'gate' | 'exp'}> = ({y, name, mode}) => (
  <g>
    <g className="cv-shadow">
      <rect x={0} y={y} width={960} height={450} rx={40} fill="#fff" />
    </g>
    <Txt x={44} y={y + 74} s={name} size={52} w={800} />
    <Wave r={[44, y + 104, 872, 310]} mode={mode} ghost={1} />
  </g>
);
export const Cover: React.FC = () => (
  <CoverFrame series="basic" keyword="익스팬더" question="게이트와 뭐가 달라요?" className="e25-cover">
    <Defs />
    <svg width={960} height={1020} viewBox="0 0 960 1020">
      <Card y={30} name="게이트" mode="gate" />
      <Card y={540} name="익스팬더" mode="exp" />
    </svg>
  </CoverFrame>
);
