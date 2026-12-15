import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {Defs} from '../../shared/parts';
import {ICONS, NameChip, Plug55, XlrMale} from './Draw';
import './episode.css';

/*
 * 22편 커버(기초 음향): 0초 그림과 같은 두 플러그를 크게 세운다. 왼쪽 TS 55 플러그(끝이 위), 오른쪽 XLR 수 플러그(끝면 3/4).
 * 이름표만 단다(「vs」와 정답이 될 말은 쓰지 않는다). 로고 · 모델명 없음. 바탕 위라 그늘을 뺀다(스킬 video-thumbnail).
 * 그림 칸은 (0,0) = 화면 (60, 640), 960×1020.
 */
export const Cover: React.FC = () => (
  <CoverFrame series="basic" keyword="55·캐논" question="두 선, 뭐가 달라요?" className="e22-cover">
    <Defs icons={ICONS} />
    <svg width={960} height={1020} fontFamily="Pretendard, sans-serif">
      <Plug55 x={250} y={40} sc={2.05} ang={-90} cable={80} />
      <XlrMale x={690} y={130} sc={1.85} ang={-90} cable={80} face={0.5} />
      <NameChip cx={250} cy={968} s="55라인" size={52} />
      <NameChip cx={690} cy={968} s="캐논라인" size={52} />
    </svg>
  </CoverFrame>
);
