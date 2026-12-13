import React from 'react';
import '../../shared/base.css';
import '../../shared/fonts';
import {Defs} from '../../shared/parts';
import {Ring} from './Draw';
import {PanelX, X_BTN_SCREEN} from './Panel';
import './cover.css';
import './episode.css';

/** 15편 커버: 고침 3(2026-12-14)의 새 첫 화면. 실제 믹서 윗면(X32 계열)의 CONFIG / PREAMP에서 48V 단추가 켜지고
 *  단추와 인쇄 글자 「48V」에 노란 테두리(영상 s1의 다 들어간 모습 그대로) */
const XB = X_BTN_SCREEN;
export const Cover: React.FC = () => (
  <div className="ep e15-cover">
    <Defs />
    <div className="abs cv-key">팬텀파워</div>
    <div className="abs cv-sub">대부분 모르는 48V 버튼의 정체</div>
    <div className="abs cv-board">
      <div className="panel" />
      <div className="pclip">
        <div className="pin">
          <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
            <PanelX u={1} on={1} down={0} />
            <Ring r={[XB[0] - 15, XB[1] - 15, XB[2] + 30, XB[3] + 62]} />
          </svg>
        </div>
      </div>
    </div>
    <div className="abs cv-mue">
      <svg viewBox="-6 0 212 200">
        <use href="#mue-base" />
      </svg>
    </div>
  </div>
);
