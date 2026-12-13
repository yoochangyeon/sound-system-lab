import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import './cover.css';
import './episode.css';
import {EyeRing, Grid, Person, Shade, VX, VY, VW, Y1, placePerson} from './Pics';

/** 17 커버: 그림 B의 고친 화면(목사님 눈이 노란 위쪽 선 위, 머리 위 헤드룸 노란 칠, 점선 둘)을 흰 판에 크게. 바탕은 영상과 같은 먹색 */
export const Cover: React.FC = () => {
  const H = 150;
  const p = placePerson('pA', H, 540, Y1);
  return (
    <div className="ep e17-cover">
      <Defs />
      <div className="abs cv-key">카메라 구도</div>
      <div className="abs cv-sub">미디어팀 가이드</div>
      <div className="abs cv-board">
        <div className="abs cv-frame" />
        <div className="abs cv-vf">
          <div className="abs" style={{left: -VX, top: -VY, width: 1080, height: 1920}}>
            <Person set="pA" frame="m1" H={H} ex={540} ey={Y1} />
          </div>
          <svg className="abs" style={{left: -VX, top: -VY, width: 1080, height: 1920}} viewBox="0 0 1080 1920">
            <Shade x={VX} y={VY} w={VW} h={p.crownY - VY} />
            <Grid h={1} v={0} line1={1} />
            <EyeRing x={540} y={Y1} />
          </svg>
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
