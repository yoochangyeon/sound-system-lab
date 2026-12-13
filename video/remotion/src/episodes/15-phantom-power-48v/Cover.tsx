import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import {Mesh, Ring, YEL} from './Draw';
import {PicA} from './Pics';
import './cover.css';
import './episode.css';

/** 15편 커버: 그림 A(기획서 「커버」). +48V 불빛 켜짐·노란 테두리, 마이크 선 위의 노란 구슬(전기가 마이크로 가는 중), 마이크 몸통 노란 테두리.
 *  PicA를 s2의 한 순간(단추를 누른 뒤 3.4초, 구슬이 선 가운데)으로 그리고, 테두리 둘만 더 얹는다 */
const S = [0, 0, 1e3, 2e3, 3e3, 4e3, 5e3, 6e3, 7e3, 8e3, 9e3];
export const Cover: React.FC = () => (
  <div className="ep e15-cover">
    <Defs />
    <div className="abs cv-key">팬텀파워</div>
    <div className="abs cv-sub">48V 버튼이 뭘까요?</div>
    <div className="abs cv-board">
      <div className="panel" />
      <div className="pclip">
        <div className="pin">
          <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
            <Mesh />
            <PicA t={4.0} S={S} />
            <Ring r={[666, 466, 188, 120]} />
            <g transform="translate(300 720) rotate(-30)">
              <rect x={-40} y={-150} width={80} height={250} rx={12} fill="none" stroke={YEL} strokeWidth={6} />
            </g>
          </svg>
        </div>
      </div>
    </div>
    <div className="abs cv-mue">
      <svg viewBox="-6 0 212 200">
        <use href="#mue-base" />
      </svg>
    </div>
  </div>
);
