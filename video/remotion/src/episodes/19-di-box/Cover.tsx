import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {Defs} from '../../shared/parts';
import {Di3D, VIEW_IN, silhouettePath} from './Di3D';
import {ICONS} from './Draw';
import './episode.css';

/*
 * 19편 커버(기초 음향): 영상 첫 화면과 같은 3D DI 박스(입력 끝이 보이는 3/4 시점, 진한 초록 ProDI 계열 상자, 끝 테 안에 파인 끝판, 기획서 「아는 그 상자」).
 * INPUT 잭에 55 플러그가 축을 맞춰 끝까지 꽂히고(고침 4), 먼 끝에서 XLR 선이 나간다. 노란 테두리 · 딱지는 넣지 않는다(상자가 주인공). 로고 · 모델명은 그리지 않는다.
 * 고침 5: 몸통이 진한 초록(대표 기종 ProDI 계열)이라 바탕 초록(#0b5e40)에 옆면이 묻혔다. 그래서 상자 겉모양 둘레에 밝은 면(var(--face)) 테두리(약 9px)를
 * 둘러 바탕과 가른다. 판을 깔면 「판 없이 바탕 위」 규칙을 벗어나고, 윗면만 밝히면 옆면 · 끝판이 여전히 묻혀서다.
 * 바탕 위라 그늘을 뺀다(스킬 video-thumbnail). 그림 칸은 (0,0) = 화면 (60, 640), 960×1020. S1 좌표를 K배로 옮겨 그린다.
 */
const K = 1.15;
const VC = {...VIEW_IN, box: [-120, 400, 1300, 1700] as [number, number, number, number]}; // 두 선이 화면 끝 밖으로 나가게 캔버스를 키운다(그림 칸 밖으로 넘친다)
export const Cover: React.FC = () => (
  <CoverFrame series="basic" keyword="DI 박스" question="55라인을 길게 끌고 있었다면" className="e19-cover">
    <Defs icons={ICONS} />
    <svg width={960} height={1020} fontFamily="Pretendard, sans-serif" style={{overflow: 'visible'}}>
      <g transform={`translate(${480 - 554 * K} ${480 - 900 * K}) scale(${K})`}>
        <path d={silhouettePath(VC)} fill="var(--face)" stroke="var(--face)" strokeWidth={16} strokeLinejoin="round" />
        <Di3D v={VC} ins={1} xlr res={1.8} shadow={false} />
      </g>
    </svg>
  </CoverFrame>
);
