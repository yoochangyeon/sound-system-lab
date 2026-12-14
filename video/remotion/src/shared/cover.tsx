import React from 'react';
import './base.css';
import './fonts';
import './cover.css';

/** 커버 시리즈. 색과 이름의 정본은 스킬 video-thumbnail 「시리즈」 표 */
export const SERIES = {
  basic: {name: '기초 음향', bg: '#0b5e40', face: '#eef4f0'},
  live: {name: '실전 음향', bg: '#262b31', face: '#f2f2f0'},
  light: {name: '조명', bg: '#50336a', face: '#f3eff6'},
  camera: {name: '카메라', bg: '#7a2b23', face: '#f7efec'},
} as const;
export type Series = keyof typeof SERIES;

/**
 * 커버 틀(1080×1920): 시리즈 이름 · 찾는 말 · 질문 · 그림 칸(x 60~1020 · y 640~1660, 960×1020).
 * 그림은 children으로 넣고 칸 왼쪽 위가 (0,0)이다. 밝은 면 색은 CSS 변수 --face로 쓴다.
 * keySize: 찾는 말이 가로 60~860px을 넘으면 160보다 줄인다(재생 아이콘 데드존 x 880~1080 · y 240~440)
 */
export const CoverFrame: React.FC<{
  series: Series;
  keyword: string;
  question: string;
  keySize?: number;
  className?: string;
  children: React.ReactNode;
}> = ({series, keyword, question, keySize, className = '', children}) => {
  const s = SERIES[series];
  return (
    <div className={`ep cv ${className}`} style={{background: s.bg, ['--face' as string]: s.face}}>
      <div className="cv-series">
        <i />
        {s.name}
      </div>
      <div className="cv-key" style={keySize ? {fontSize: keySize} : undefined}>
        {keyword}
      </div>
      <div className="cv-sub">{question}</div>
      <div className="cv-art">{children}</div>
    </div>
  );
};
