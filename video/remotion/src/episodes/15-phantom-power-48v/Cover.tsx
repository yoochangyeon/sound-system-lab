import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {YEL} from './Draw';
import {Console, X_BTN} from './Panel';
import './cover.css';

/**
 * 15편 커버(기초 음향): 영상 첫 화면의 실제 믹서 윗면(X32 계열, Panel.tsx. 본 자료는 기획서 「고침 3」의 Quick Start Guide 4·5쪽)에서
 * 채널 스트립의 CONFIG / PREAMP · GATE · DYNAMICS 칸을 판 없이 크게. 48V 단추에 불이 켜지고 단추와 인쇄 글자 「48V」에 노란 테두리.
 * 2026-12-15 새 커버 틀(시리즈·찾는 말 160px·뮤 없음·판 없음)로 옮겼다. 뿌리 이름 e15-cv: episode.css의 .e15-cover 규칙(그림자 등)을 받지 않게
 */
// 칸(D 단위): CONFIG / PREAMP 위 끝부터 GATE · DYNAMICS 아래 끝까지, 둘레 12를 더해 그림 칸 폭 960에 맞춘다
const R = [251, 265, 466, 482];
const K = 960 / R[2];
const H = R[3] * K;
const Y0 = (1020 - H) / 2;
// 48V 단추 + 아래 인쇄 글자를 두르는 테두리(D 단위)
const RING = [X_BTN[0] - 12, X_BTN[1] - 12, X_BTN[2] + 24, X_BTN[3] + 42];
export const Cover: React.FC = () => (
  <CoverFrame series="basic" keyword="팬텀파워" question="대부분 모르는 48V 버튼의 정체" className="e15-cv">
    <svg width={960} height={1020} viewBox="0 0 960 1020">
      <defs>
        <clipPath id="e15-cvclip">
          <rect x={0} y={Y0} width={960} height={H} rx={40} />
        </clipPath>
      </defs>
      <rect x={0} y={Y0} width={960} height={H} rx={40} fill="#3a3d41" />
      <g clipPath="url(#e15-cvclip)">
        <g transform={`translate(0 ${Y0}) scale(${K}) translate(${-R[0]} ${-R[1]})`}>
          <Console on={1} down={0} />
          <rect x={RING[0]} y={RING[1]} width={RING[2]} height={RING[3]} rx={10} fill="none" stroke={YEL} strokeWidth={9 / K} />
        </g>
      </g>
    </svg>
  </CoverFrame>
);
