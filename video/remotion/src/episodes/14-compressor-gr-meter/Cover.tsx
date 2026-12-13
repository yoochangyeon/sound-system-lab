import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import {type ABState, PicAB, SONG, T0} from './Pics';
import './cover.css';
import './episode.css';

/** 14편 커버: 컷 3의 그림 B(보컬 채널 한 줄의 「컴프」 칸에 노란 테두리, 왼쪽 파형은 후렴 봉우리만 눌려 원래 윤곽이 회색 점선으로 남는다) */
export const Cover: React.FC = () => {
  const s: ABState = {
    fold: 0,
    fader: 0,
    aOp: 1,
    band: 0,
    colorsOn: false,
    thr: T0,
    press: SONG.map((_, i) => (i >= 5 ? 1 : 0)),
    makeup: 0,
    ghost: true,
    outline: 0,
    play: null,
    playOp: 0,
    note: 1.4,
    arrow: null,
    hl: {gain: 0, eq: 0, comp: 1},
    ring: 0,
    compTag: 0,
    handDown: false,
    tags: [],
  };
  return (
    <div className="ep e14-cover">
      <Defs />
      <div className="abs cv-key">컴프레서</div>
      <div className="abs cv-sub">방송실 봉사자를 위한 가이드</div>
      <div className="abs cv-board">
        <div className="panel" />
        <div className="pclip">
          <div className="pin">
            <div className="layer">
              <PicAB s={s} />
            </div>
          </div>
        </div>
      </div>
      <div className="abs cv-mue">
        <svg viewBox="-6 0 212 200">
          <use href="#mue-question" />
        </svg>
      </div>
    </div>
  );
};
