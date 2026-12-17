import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {Defs} from '../../shared/parts';
import {YEL} from '../18-noise-gate/Draw';
import type {GP} from './Gate';
import {Band, GRN, Wave} from './Pics';
import './cover.css';
import './episode.css';

/**
 * 25편 커버(기초 음향): 판 없이 바탕 위에 커버 전용 「문 시간표」 하나(기획서 「커버」).
 * 영상과 같은 탐 한 번 친 소리·같은 게이트 계산이고, 격자에서 세 구간이 읽히게 시간만 조금씩 길게 줬다
 */
const COVER_GP: GP = {att: 0.05, hold: 0.12, rel: 0.17};
export const Cover: React.FC = () => (
  <CoverFrame series="basic" keyword="게이트 시간" question="어택·홀드·릴리즈는 뭘 정할까?" className="e25-cover">
    <Defs />
    <svg width={960} height={1020} viewBox="0 0 960 1020">
      <Band r={[0, 200, 960, 110]} win={[0.02, 0.9]} g={COVER_GP} br={[1, 1, 1]} dark={{size: 56, colors: [YEL, GRN, '#fff']}} />
      <Wave r={[0, 340, 960, 660]} win={[0.02, 0.9]} g={COVER_GP} ghost={0} bg={false} ink="#fff" />
    </svg>
  </CoverFrame>
);
