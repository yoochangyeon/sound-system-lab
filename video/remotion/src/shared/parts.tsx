import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame} from 'remotion';
import './base.css';
import './fonts';
import {MUE} from './mue';
import type {SceneTime} from './timing';

/** 그림자 필터(스킬 video-screen-rules 5절, 2026-12-15). 빛은 왼쪽 위 하나라 그늘은 오른쪽 아래로 진다.
 *  sh-contact: 바닥에 닿는 곳의 짙고 좁은 그늘(타원·둥근 사각에 건다) · sh-soft: 그 둘레의 옅고 넓은 그늘
 *  sh-lift: 떠 있는 것(손잡이 캡·단추·딱지)의 두 겹 그림자 · sh-press: 손가락이 누르는 동안 */
export const SHADE = `
<filter id="sh-contact" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="sh-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="sh-lift" x="-30%" y="-30%" width="160%" height="200%"><feDropShadow dx="6" dy="10" stdDeviation="2.5" flood-color="#15171a" flood-opacity="0.32"/><feDropShadow dx="10" dy="22" stdDeviation="12" flood-color="#15171a" flood-opacity="0.18"/></filter>
<filter id="sh-press" x="-30%" y="-30%" width="160%" height="200%"><feDropShadow dx="2" dy="3" stdDeviation="1.5" flood-color="#15171a" flood-opacity="0.35"/></filter>`;

/** 그림 정의(뮤 + 그림자 필터 + 그 편의 물건 그림). 장면이 <use href="#mue-base">, filter="url(#sh-lift)"처럼 부른다 */
export const Defs: React.FC<{icons?: string}> = ({icons = ''}) => (
  <svg width="0" height="0" style={{position: 'absolute'}}>
    <defs dangerouslySetInnerHTML={{__html: MUE + SHADE + icons}} />
  </svg>
);

/** 장면 시간에만 보인다. 안의 요소는 늘 DOM에 있어서 타임라인 하나가 모든 장면의 요소를 잡는다 */
export const Clip: React.FC<{scene: SceneTime; children: React.ReactNode}> = ({scene, children}) => {
  const f = useCurrentFrame();
  return <div style={{display: f >= scene.from && f < scene.from + scene.frames ? 'contents' : 'none'}}>{children}</div>;
};

/** 장면마다 나레이션과 시험음을 시간표대로 깐다 */
export const Voices: React.FC<{scenes: SceneTime[]}> = ({scenes}) => (
  <>
    {scenes.map((s) => (
      <React.Fragment key={s.id}>
        {s.voice ? <Audio src={staticFile(s.voice)} from={s.voiceFrom} /> : null}
        {s.tone ? <Audio src={staticFile(s.tone)} from={s.toneFrom} volume={s.toneVolume ?? 1} /> : null}
      </React.Fragment>
    ))}
  </>
);
