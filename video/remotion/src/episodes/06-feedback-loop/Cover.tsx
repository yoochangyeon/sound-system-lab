import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import './cover.css';
import {ICONS} from './icons';

const RED = '#f0443c';

/** 06 커버: 1장면의 흰 판(마이크 스탠드·스피커·되돌아가는 빨간 화살표·「삐-」)을 크게. 그림 정의는 영상과 같다 */
export const Cover: React.FC = () => (
  <div className="ep e06-cover">
    <Defs icons={ICONS} />
    <div className="abs cv-lab">
      <span className="cv-dot" />
      하울링(피드백)
    </div>
    <div className="abs cv-q">
      <span className="cv-u">삐-</span> 소리,
      <br />
      무엇부터 할까요?
    </div>
    <div className="abs cv-board">
      <svg width={960} height={560} viewBox="0 0 960 560">
        {[150, 230, 310].map((r) => (
          <circle key={r} cx={790} cy={300} r={r} fill="none" stroke={RED} strokeWidth={8} opacity={0.5 - r / 900} />
        ))}
        <use href="#ico-stand" x={50} y={100} width={225} height={420} />
        <use href="#ico-spk" x={678} y={100} width={225} height={420} />
        <path d="M694 190 C600 20 330 20 226 150" fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round" />
        <polygon points="196,188 250,158 208,126" fill={RED} />
        <text x={462} y={330} textAnchor="middle" fontFamily="Pretendard Variable,sans-serif" fontSize={170} fontWeight={900} fill={RED}>
          삐-
        </text>
      </svg>
    </div>
    <div className="abs cv-mue">
      <svg viewBox="-6 0 212 200">
        <use href="#mue-question" />
      </svg>
    </div>
  </div>
);
