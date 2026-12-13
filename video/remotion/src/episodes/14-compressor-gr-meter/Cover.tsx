import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import {PicS, type SState} from './Pics';
import './cover.css';
import './episode.css';

/**
 * 14편 커버: 영상 첫 화면의 그림 S(콘솔의 컴프 화면)를 멈춘 값으로 크게. 곡선 위 점이 꺾이는 곳(문턱) 위에 있고 GR 미터가 약 3 dB 눌린 순간.
 * 2026-12-14 사용자(웹 고쳐 달라): 「썸네일만 변경. 실제 컴프레서 화면이 썸네일이어야해」. 그 전 커버는 그림 B(채널 줄과 눌린 파형)였다
 */
export const Cover: React.FC = () => {
  const dot = 0.85;
  const s: SState = {dot, gr: (dot - 0.6) * 0.75 * 16, tab: 1, tags: []};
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
              <PicS s={s} />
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
