import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame} from 'remotion';
import './base.css';
import './fonts';
import {MUE} from './mue';
import type {SceneTime} from './timing';

/** 그림 정의(뮤 + 그 편의 물건 그림). 장면이 <use href="#mue-base">처럼 부른다 */
export const Defs: React.FC<{icons?: string}> = ({icons = ''}) => (
  <svg width="0" height="0" style={{position: 'absolute'}}>
    <defs dangerouslySetInnerHTML={{__html: MUE + icons}} />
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
