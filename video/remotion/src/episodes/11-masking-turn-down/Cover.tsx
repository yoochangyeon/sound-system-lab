import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import './cover.css';
import './episode.css';
import {P1, type P1S} from './Pics';
import {P1_MAP, VocalP1} from './Vocal';

/** 11편 커버: s1 컷 1의 전체 그림(P1, 손잡이 없음)과 보컬의 말풍선. 목소리 덩어리는 드럼·기타 뒤에 깔려 있다 */
const S: P1S = {
  t: 0.4,
  blobs: {cd: 0, cg: 0, fill: 1, pv: 0, pd: 0, pg: 0},
  flows: {v: 10, d: 14, g: 12},
  outW: 16,
  arcW: 6,
  handles: {},
  rise: 0,
  balloon: 1,
  balloonRot: 0,
  ear: 1,
  mixGlow: 0,
  outOn: false,
  wig: {v: 0, d: 0, g: 0},
  trails: [],
  notes: 0,
  lap: -1,
};

export const Cover: React.FC = () => (
  <div className="ep e11-cover">
    <Defs />
    <div className="abs cv-key">모니터 믹스</div>
    <div className="abs cv-sub">“더 주세요”, 올리면 될까요?</div>
    <div className="abs cv-board">
      <div className="panel abs" style={{left: 30, top: 390, width: 1020, height: 900}} />
      <P1 s={S} part="back" />
      <VocalP1 t={0.4} map={P1_MAP} />
      <P1 s={S} part="front" />
    </div>
    <div className="abs cv-mue">
      <svg viewBox="-6 0 212 200">
        <use href="#mue-question" />
      </svg>
    </div>
  </div>
);
