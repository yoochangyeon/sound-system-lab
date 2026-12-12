import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import {Console, L0} from './Pics';
import './cover.css';
import './episode.css';

/** 12편 커버: s4 컷 11의 콘솔(그림 B). 악기 여섯 칸에 「DCA 1」, 노란 조종선, DCA −8 dB, 여섯 미터 위에 회색 점선 처음 모양과 그것이 포개진 노란 모양 선(컷 20) */
export const Cover: React.FC = () => {
  const d = -8;
  const knobs = [...L0, 0];
  return (
    <div className="ep e12-cover">
      <Defs />
      <div className="abs cv-key">DCA</div>
      <div className="abs cv-sub">반주만 한 번에 줄이려면요?</div>
      <div className="abs cv-board">
        <div className="panel" />
        <div className="pclip">
          <div className="pin">
            <div className="layer">
              <Console
                s={{
                  t: 0.37,
                  nar: 1,
                  zc: 0,
                  fd: 0,
                  knobs,
                  levels: knobs.map((k, i) => (i < 6 ? k + d : k)),
                  d,
                  dcaRise: 1,
                  ctl: 1,
                  chips: [1, 1, 1, 1, 1, 1],
                  nameOn: [1, 1, 1, 1, 1, 1, 1],
                  nameBounce: [0, 0, 0, 0, 0, 0, 0],
                  targets: 0,
                  checks: [0, 0, 0, 0, 0, 0, 0],
                  red: [false, false, false, false, false, false, false],
                  minus: 0,
                  arrows: 0,
                  shapeGhost: 1,
                  shapeYellow: 1,
                  yellowD: d,
                  shapeFlash: 0,
                  sweep: -1,
                  waves: [],
                  emptyGroove: 0,
                  cross: 0,
                  routeLit: [0, 0, 0, 0, 0, 0, 0],
                  spkBump: 0,
                  amp: 0.6,
                  hands: [],
                  nums: [],
                }}
              />
            </div>
            <div className="tag green" style={{left: 54, top: 1170}}>
              모양 그대로 = 균형 그대로
            </div>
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
};

