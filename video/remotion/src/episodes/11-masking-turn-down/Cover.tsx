import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import './cover.css';
import './episode.css';
import {type BS, MAP0, PicB} from './Pics';

/** 11편 커버(고침 2): 찾는 말 「마스킹」과 주파수 지도(스토리보드 컷 12의 상태). 노란 띠 2~4 kHz 안에서 초록 목소리 둔덕이
 *  회색 기타·먹회색 건반 언덕에 덮여 있고 띠 테두리는 빨강. 숫자는 「2~4 kHz」 딱지만 남긴다(눈금 숫자는 격자에서 안 읽힌다) */
const S: BS = {
  map: {...MAP0, band: 1, red: 1},
  nums: 0,
  bandLabel: 1,
  names: [1, 1, 1],
  meter: 0,
  meterN: 5,
  meterBlink: 0,
  hole: 0,
  notes: [0, 0],
  noNums: true,
};

export const Cover: React.FC = () => (
  <div className="ep e11-cover">
    <Defs />
    <div className="abs cv-key">마스킹</div>
    <div className="abs cv-sub">보컬이 “제 소리 더 주세요” 할 때</div>
    <div className="abs cv-board">
      <div className="panel abs" style={{left: 30, top: 390, width: 1020, height: 900}} />
      <PicB s={S} id="cv" />
    </div>
    <div className="abs cv-mue">
      <svg viewBox="-6 0 212 200">
        <use href="#mue-question" />
      </svg>
    </div>
  </div>
);
