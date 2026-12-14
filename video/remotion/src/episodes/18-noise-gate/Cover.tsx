import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {Defs} from '../../shared/parts';
import {Console} from './Panel';
import {T_GOOD, thrLit} from './Pics';
import './cover.css';
import './episode.css';

/**
 * 18편 커버(기초 음향): 영상 s1이 다 들어간 화면, 실제 믹서 채널의 GATE · DYNAMICS 칸을 판 없이 크게.
 * GATE 단추에 불, THRESHOLD LED 고리는 s7에서 맞춘 자리까지(15칸 중 8칸), GR 미터는 꺼짐
 */
// 칸(D 단위 [252, 500, 464, 247])에 옆 둘레 12·위 2(윗줄 인쇄 글자를 자르지 않게)·아래 12를 더해 그림 칸 폭 960에 맞춘다
const R = [240, 498, 488, 261];
const K = 960 / R[2];
const H = R[3] * K;
const Y0 = 150;
export const Cover: React.FC = () => (
  <CoverFrame series="basic" keyword="게이트" question="작은 소리를 닫는 문" className="e18-cover">
    <Defs />
    <svg width={960} height={1020} viewBox="0 0 960 1020">
      <defs>
        <clipPath id="e18-cvclip">
          <rect x={0} y={Y0} width={960} height={H} rx={40} />
        </clipPath>
      </defs>
      <g className="cv-shadow">
        <rect x={0} y={Y0} width={960} height={H} rx={40} fill="#2b2e31" />
      </g>
      <g clipPath="url(#e18-cvclip)">
        <g transform={`translate(0 ${Y0}) scale(${K}) translate(${-R[0]} ${-R[1]})`}>
          <Console on={1} lit={thrLit(T_GOOD)} down={0} />
        </g>
      </g>
    </svg>
  </CoverFrame>
);
