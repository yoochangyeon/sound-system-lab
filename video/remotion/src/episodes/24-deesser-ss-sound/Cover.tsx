import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {Defs} from '../../shared/parts';
import {ICONS, PicS, type SState} from './Pics';
import './cover.css';
import './episode.css';

/**
 * 24편 커버(기초 음향): 영상 첫 화면의 그림 S(보컬 마이크 → 디에서 조작부)를 멈춘 값으로, 판 없이 크게.
 * 마이크 옆에 빨간 「스!」, ON 불 켜짐, GR 미터 4칸 켜짐. 조작부는 특정 기종이 아닌 일반 그림이고, 실물처럼 그린 것은 보컬 마이크다(기획서 「커버」)
 */
const S: SState = {on: 1, gr: 4, thr: 62, syl: {s: '스!', kind: 'red', sc: 1}, top: 0, tag: null, finger: null, grRing: 0, badges: [], check: 0};
export const Cover: React.FC = () => (
  <CoverFrame series="basic" keyword="디에서" question="스 · 츠만 누르는 기능" className="e24-cv">
    <Defs icons={ICONS} />
    {/* S의 화면 좌표 x 70~960, y 420~1250 을 그림 칸(960×1020)에 */}
    <svg width={960} height={1020} viewBox="64 400 900 956">
      <PicS s={S} cover />
    </svg>
  </CoverFrame>
);
