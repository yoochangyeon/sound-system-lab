import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {Defs} from '../../shared/parts';
import {PicS, type SState} from './Pics';
import './cover.css';
import './episode.css';

/**
 * 14편 커버(기초 음향): 영상 첫 화면의 그림 S(콘솔의 컴프 화면)를 멈춘 값으로, 판 없이 크게. 곡선 위 점이 꺾이는 곳(문턱) 위에 있고 GR 미터가 약 3 dB 눌린 순간.
 * 2026-12-14 사용자(웹 고쳐 달라): 「썸네일만 변경. 실제 컴프레서 화면이 썸네일이어야해」. 같은 날 새 커버 틀(시리즈·160px·뮤 없음)로 옮겼다
 */
export const Cover: React.FC = () => {
  const dot = 0.85;
  const s: SState = {dot, gr: (dot - 0.6) * 0.75 * 16, tab: 1, tags: []};
  return (
    <CoverFrame series="basic" keyword="컴프레서" question="방송실 봉사자를 위한 가이드" className="e14-cover">
      <Defs />
      <div className="cv-screen">
        <div className="layer">
          <PicS s={s} />
        </div>
      </div>
    </CoverFrame>
  );
};
