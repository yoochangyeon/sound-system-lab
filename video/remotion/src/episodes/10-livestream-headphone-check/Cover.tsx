import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import './cover.css';
import './episode.css';
import {PicA} from './Pics';

// 커버용 장면 시작 시각(초). 영상의 시간표(timeScenes)와 같은 값이다
const S = [0, 7.03, 12.23, 20.87, 29.83, 39.4, 44.9, 53.3, 61.03];

/** 10편 커버: s1 컷 3의 그림 A(현장 막대는 세 겹으로 높고, 벽 밖 휴대폰 막대는 한 겹뿐이라 빨갛다. 두 막대 사이 점선) */
export const Cover: React.FC = () => (
  <div className="ep e10-cover">
    <Defs />
    <div className="abs cv-key">송출 소리</div>
    <div className="abs cv-sub">현장은 괜찮은데 온라인은 왜?</div>
    <div className="abs cv-board">
      <div className="stage">
        <div className="panel" />
        <svg className="pic" width={1080} height={1920} viewBox="0 0 1080 1920">
          <PicA t={6.1} S={S} />
        </svg>
      </div>
    </div>
    <div className="abs cv-mue">
      <svg viewBox="-6 0 212 200">
        <use href="#mue-question" />
      </svg>
    </div>
  </div>
);
