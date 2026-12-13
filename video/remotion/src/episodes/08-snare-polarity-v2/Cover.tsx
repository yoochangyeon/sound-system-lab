import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import {BH, Board, CY} from './Board';
import {C3D} from './coords';
import './cover.css';
import './episode.css';

/** 08-v2 커버: 3D V1 쉼 프레임(R0) 위에 s3의 파형 칸(위·아래 서로 반대쪽 덩어리, 가운데 빨간 납작한 줄과 위만일 때의 점선 덩어리)과 노란 물음표, 마이크 이름 딱지 둘. 조작부 칸은 없다 */
export const Cover: React.FC = () => (
  <div className="ep e08v2-cover">
    <Defs />
    <div className="abs cv-key">극성 반전</div>
    <div className="abs cv-sub">마이크 둘인데 왜 얇아질까요?</div>
    <div className="abs cv-board">
      <Board
        s={{
          seg: 'R0',
          frame: 0,
          c: C3D.R0[0],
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
          copies: [{cy: CY.mix, h: BH, color: '#8a8f97', dashed: true}],
        }}
      >
        <div className="qm" style={{left: 860, top: 716}}>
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
