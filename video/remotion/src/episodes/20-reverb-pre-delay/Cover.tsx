import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {Defs} from '../../shared/parts';
import {Bracket, ICONS, Knob, Readout, Syl, Tail} from './Draw';
import './cover.css';

/**
 * 20편 커버(기초 음향): 영상의 답 화면(s6~s8)을 판 없이 크게. PRE-DELAY 손잡이와 눈금창 「25 ms」, 음절 「하」와 뒤로 밀린 노란 울림 꼬리,
 * 둘 사이 노란 괄호 「틈」. 그림 칸은 (0,0) = 화면 (60, 640), 960×1020. 바탕 위에 바로 그리므로 그늘을 뺀다(sh=false, 스킬 video-thumbnail)
 */
const G = 130; // 커버의 틈(px)
export const Cover: React.FC = () => (
  <CoverFrame series="basic" keyword="프리딜레이" question="리버브의 무엇을 늦출까" className="e20-cover">
    <Defs icons={ICONS} />
    <svg width={960} height={1020} viewBox="0 0 960 1020">
      <Knob cx={220} cy={230} r={135} ms={25} arc={1} label={false} sh={false} tick="#ffffff" />
      <text x={700} y={128} fontSize={48} fontWeight={800} fill="rgba(255,255,255,0.78)" textAnchor="middle" letterSpacing="0.02em">
        PRE-DELAY
      </text>
      <Readout x={460} y={160} w={480} h={170} ms={25} size={96} />
      {/* 시간 줄(흰 띠): 노란 꼬리가 영상처럼 흰 바탕 위에서 옅어지게 */}
      <rect x={0} y={640} width={960} height={290} rx={40} fill="#ffffff" />
      <Syl x={40} y={560} w={300} h={420} ch="" sh={false} />
      <Tail x={40 + G} y={640} w={790} h={290} />
      <text x={190} y={560 + 210 + 70} fontSize={196} fontWeight={900} fill="#15171a" textAnchor="middle">
        하
      </text>
      <line x1={40} y1={520} x2={40} y2={1010} stroke="#14c476" strokeWidth={10} strokeLinecap="round" />
      <line x1={40 + G} y1={520} x2={40 + G} y2={1010} stroke="#ffbe1a" strokeWidth={10} strokeLinecap="round" />
      <Bracket x0={40} x1={40 + G} y={490} color="#ffbe1a" textFill="#ffffff" size={64} />
    </svg>
  </CoverFrame>
);
