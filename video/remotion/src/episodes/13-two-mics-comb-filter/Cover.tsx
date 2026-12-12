import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import {LampTag, MiniBox} from './Pics';
import {type Cam, MIC1, MIC2, Speaker3D, project} from './Speaker3D';
import './cover.css';
import './episode.css';

/** 13편 커버: 컷 4의 정면 그림(A). 연설대 양쪽 구즈넥, 두 마이크 딱지 불이 다 초록, 「들리는 소리」 칸(1.45배)에 빨간 빗살. 손가락·믹서는 넣지 않는다(기획서 「커버」) */
const CAM: Cam = {phi: 18, k: 1, P: [0, 0, 0], sx: 400, sy: 560};
export const Cover: React.FC = () => {
  const m1 = project(CAM, MIC1);
  const m2 = project(CAM, MIC2);
  return (
    <div className="ep e13-cover">
      <Defs />
      <div className="abs cv-key">콤 필터</div>
      <div className="abs cv-sub">양쪽 마이크, 왜 얇아질까요?</div>
      <div className="abs cv-board">
        <div className="panel" />
        <div className="pclip">
          <div className="pin">
            <Speaker3D t={0.2} cam={CAM} mouth={0.45} />
            <div className="layer cv-mini">
              <MiniBox g={1} op={1} />
            </div>
            <LampTag x={m1[0] - 236} y={m1[1] - 27} text="마이크 1" on={true} />
            <LampTag x={m2[0] + 62} y={m2[1] - 27} text="마이크 2" on={true} />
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
