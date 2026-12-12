import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import './cover.css';
import './episode.css';
import {POSES, Stage, YEL} from './Stage';

/** 09편 커버: s1 컷 1의 받는 범위 그림(손이 머리를 감싸 받는 범위가 사방으로 둥글고, 모니터 물결이 빨갛게 들어간다)과 물음표 */
export const Cover: React.FC = () => (
  <div className="ep e09-cover">
    <Defs />
    <div className="abs cv-key">마이크 잡는 법</div>
    <div className="abs cv-sub">싱어팀에게 보내 주세요</div>
    <div className="abs cv-stage">
      <Stage
        s={{
          t: 1.37,
          pose: POSES.ok,
          handS: 20,
          squeeze: 0,
          ventRed: true,
          ventFlash: 0,
          open: 1,
          morph: 1,
          red: 1,
          blink: 0,
          sigAt: () => 'r',
          monAt: () => 'r',
          voice: 0.75,
          low: 0.4,
          voiceRed: 1,
          lowRed: 0,
          faded: 0,
          lowShake: 0,
          knob: -30,
          knobOn: 0,
          note: null,
          monRed: true,
          monDy: 0,
          nums: [],
          children: (
            <text x={760} y={650} fontSize={130} fontWeight={900} fill={YEL} stroke="#15171a" strokeWidth={3} textAnchor="middle">
              ?
            </text>
          ),
        }}
      />
    </div>
    <div className="abs cv-mue">
      <svg viewBox="-6 0 212 200">
        <use href="#mue-question" />
      </svg>
    </div>
  </div>
);
