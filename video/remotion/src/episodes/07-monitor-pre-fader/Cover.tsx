import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import {ICONS} from '../04-gain-before-fader/icons';
import './cover.css';
import './episode.css';
import {Rig} from './Rig';

/** 07편 커버: s1 컷 2의 갈림길 그림(페이더가 내려가 두 길의 알갱이가 같이 작고, 모니터 쪽이 빨강)과 갈림 자리의 물음표 */
export const Cover: React.FC = () => (
  <div className="ep e07-cover">
    <Defs icons={ICONS} />
    <div className="abs cv-key">프리·포스트</div>
    <div className="abs cv-sub">모니터 소리, 왜 같이 줄까요?</div>
    <div className="abs cv-rig">
      <Rig t={0.37} cap={115} amt={() => 8} dep={() => true} geo={0} tapPre="none" tapPost="none" qmark={1} />
    </div>
    <div className="abs cv-mue">
      <svg viewBox="-6 0 212 200">
        <use href="#mue-question" />
      </svg>
    </div>
  </div>
);
