import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import './cover.css';
import {Fader, Knob} from './Episode';

/** 04편 커버: s1 컷 1의 채널 판(게인 손잡이 + 페이더)과 물음표 딱지 둘 */
export const Cover: React.FC = () => (
  <div className="ep e04-cover">
    <Defs />
    <div className="abs cv-lab">
      <span className="cv-dot" />
      소리 크기 맞추기
    </div>
    <div className="abs cv-q">
      게인과 페이더,
      <br />
      <span className="cv-u">무엇부터</span>?
    </div>
    <div className="abs cv-board">
      <svg width={520} height={880}>
        <text x={260} y={78} textAnchor="middle" fontSize={40} fontWeight={700} fill="#4b4e53">게인</text>
        <Knob cx={260} cy={250} r={125} g={0.18} />
        <text x={260} y={480} textAnchor="middle" fontSize={40} fontWeight={700} fill="#4b4e53">페이더</text>
        <Fader cx={245} top={530} bottom={820} p={0} capW={230} />
      </svg>
      <div className="cv-qm" style={{top: 90}}>?</div>
      <div className="cv-qm" style={{top: 660}}>?</div>
    </div>
    <div className="abs cv-mue">
      <svg viewBox="-6 0 212 200">
        <use href="#mue-question" />
      </svg>
    </div>
  </div>
);
