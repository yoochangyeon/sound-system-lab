import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import {BH, Board, CY} from './Board';
import './cover.css';
import './episode.css';

/** 08편 커버: s3 컷 7의 위아래 파형 그림(두 마이크가 다 올라가 서로 거꾸로 된 두 파형, 가운데 칸의 납작한 빨간 줄)과 노란 물음표. 조작부 칸은 없다 */
export const Cover: React.FC = () => (
  <div className="ep e08-cover">
    <Defs />
    <div className="abs cv-key">극성 반전</div>
    <div className="abs cv-sub">마이크 둘인데 왜 얇아질까요?</div>
    <div className="abs cv-board">
      <Board
        s={{
          t: 0,
          topF: 1,
          botF: 1,
          pol: -1,
          visT: [1, 1, 1],
          visB: [1, 1, 1],
          visM: [1, 1, 1],
          m: 0,
          red: true,
          mixLabel: '섞은 소리',
          lit: 1,
          barOn: 1,
          okDot: false,
          thin: 0,
          bend: 0,
          stickDy: 0,
          bundles: [[], []],
          copies: [{cy: CY.mix, h: BH, color: '#8a8f97', dashed: true}],
        }}
      >
        <div className="qm" style={{left: 850, top: 720}}>
          ?
        </div>
      </Board>
    </div>
    <div className="abs cv-mue">
      <svg viewBox="-6 0 212 200">
        <use href="#mue-question" />
      </svg>
    </div>
  </div>
);
