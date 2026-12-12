import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import './cover.css';
import './episode.css';
import {Church3D} from './Church3D';
import {camB, PicB} from './Pics';

// 커버용 장면 시작 시각(초). 영상의 시간표(timeScenes)와 같은 값이다
const S = [0, 7.03, 12.23, 20.87, 29.83, 39.4, 44.9, 53.3, 61.03];

/** 10편 커버: s3 끝의 예배당 3D(앉은 자리 눈높이). 천장·벽 반사 길이 남아 있고, 「귀에 오는 소리」는 세 겹, 온라인 휴대폰은 한 겹이다 */
const T = S[2] + 8.55;
export const Cover: React.FC = () => (
  <div className="ep e10-cover">
    <Defs />
    <div className="abs cv-key">송출 소리</div>
    <div className="abs cv-sub">현장은 괜찮은데 온라인은 왜?</div>
    <div className="abs cv-board">
      <div className="stage">
        <div className="panel" />
        <div className="three" style={{clipPath: 'inset(390px 30px 630px 30px round 40px)'}}>
          <div className="three-in">
            <Church3D cam={camB(T, S)} />
          </div>
        </div>
        <svg className="pic" width={1080} height={1920} viewBox="0 0 1080 1920">
          <PicB t={T} S={S} />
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
