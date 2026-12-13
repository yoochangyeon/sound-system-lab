import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import {BASE, type BState, PicB, ZK, fxOf, hill, zoneMid} from './Pics';
import './cover.css';
import './episode.css';

/** 16편 커버: 컷 21의 보컬 채널 EQ(전체 지도, 칸 넷 켜짐, 번호 ①~④, 세 칸이 불어난 모양과 잡음, ④에 「디에서」) */
export const Cover: React.FC = () => {
  const lo = 50;
  const hi = 15000;
  const bumps = {body: 1.4, clear: 1.3, sss: 1.2};
  const zc = (z: (typeof ZK)[number]) => fxOf(zoneMid(z), lo, hi);
  const s: BState = {
    lo,
    hi,
    vscale: 1,
    hillsIn: 1,
    labelOn: [1, 1, 1, 1],
    lit: {noise: 1, body: 1, clear: 1, sss: 1},
    sssNarrow: 0,
    bumps,
    hpf: 0,
    freqDeg: 15,
    gainDeg: 0,
    pointOn: 0,
    tags: [],
    nums: ZK.map((z, i) => ({n: i + 1, cx: zc(z), s: 1})),
    arrows: [],
    deesser: {cx: zc('sss'), y: BASE - hill(zoneMid('sss'), bumps, 0) - 66, s: 1},
    hand: null,
    box: 0,
  };
  return (
    <div className="ep e16-cover">
      <Defs />
      <div className="abs cv-key">보컬 EQ</div>
      <div className="abs cv-sub">대역별 가이드</div>
      <div className="abs cv-board">
        <div className="panel" />
        <div className="pclip">
          <div className="pin">
            <div className="layer">
              <PicB s={s} />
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
