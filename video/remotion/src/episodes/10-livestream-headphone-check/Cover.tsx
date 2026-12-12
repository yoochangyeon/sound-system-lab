import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import './cover.css';
import {Board} from './Episode';
import './episode.css';

// 커버용 장면 시작 시각(초). 영상의 시간표(timeScenes)와 같은 값이다(npm run list로 확인)
const S = [218, 453, 705, 940, 1129, 1424, 1596, 1797, 1967].reduce((a, f) => [...a, f / 30], [0]);

/** 10편 커버: s1 마지막 컷. 위에서 본 3D 예배당과 「온라인으로 보는 사람」 칸(작은 막대, 빨간 테두리, 「작고 밋밋해요」) */
const T = S[1] - 0.15;
export const Cover: React.FC = () => (
  <div className="ep e10-cover">
    <Defs />
    <div className="abs cv-key">송출 소리</div>
    <div className="abs cv-sub">왜 온라인은 작고 밋밋할까요?</div>
    <div className="abs cv-board">
      <div className="stage">
        <div className="panel" />
        <Board t={T} S={S} />
      </div>
    </div>
    <div className="abs cv-mue">
      <svg viewBox="-6 0 212 200">
        <use href="#mue-question" />
      </svg>
    </div>
  </div>
);
