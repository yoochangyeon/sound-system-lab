import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import './cover.css';
import {ICONS} from './icons';

const CHIPS = [
  {label: '100', left: 45, ico: 'ico-kick'},
  {label: '1k', left: 350, ico: 'ico-mic'},
  {label: '10k', left: 655, ico: 'ico-cymbal'},
];

/** 01-v2 커버(옛 cover.html과 같은 값). 그림 정의는 영상과 같은 것을 쓴다 */
export const Cover: React.FC = () => (
  <div className="ep e01v2-cover">
    <Defs icons={ICONS} />
    <div className="abs cv-lab">
      <span className="cv-dot" />
      EQ 숫자 읽기
    </div>
    <div className="abs cv-q">
      EQ의 <span className="cv-u">100·1k·10k</span>
      <br />
      무슨 숫자?
    </div>
    <div className="abs cv-board">
      {CHIPS.map((c) => (
        <React.Fragment key={c.label}>
          <div className="cv-chip" style={{left: c.left}}>
            {c.label}
            <div className="cv-qm">?</div>
          </div>
          <svg className="cv-ico" style={{left: c.left + 25}}>
            <use href={`#${c.ico}`} />
          </svg>
        </React.Fragment>
      ))}
    </div>
    <div className="abs cv-mue">
      <svg viewBox="-6 0 212 200">
        <use href="#mue-question" />
      </svg>
    </div>
  </div>
);
