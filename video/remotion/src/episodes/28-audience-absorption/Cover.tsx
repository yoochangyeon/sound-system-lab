import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {Defs} from '../../shared/parts';
import {ICONS, INK, RearPew, YEL} from './Pics28';
import './cover.css';
import './episode.css';

/**
 * 28편 커버(실전 음향): 영상 C의 나무 장의자(뒤에서 본 모습)를 둘 나란히, 판 없이 크게.
 * 왼쪽은 비어 있고 노란 울림 고리 셋, 오른쪽은 사람 셋이 앉아 흡음 점이 켜지고 고리 하나(기획서 「커버」)
 */
const Rings: React.FC<{cx: number; cy: number; n: number}> = ({cx, cy, n}) => (
  <g fill="none" strokeLinecap="round">
    {[...Array(n)].map((_, i) => {
      const d = `M${cx - 80 - i * 62} ${cy} A${90 + i * 62} ${60 + i * 40} 0 0 1 ${cx + 80 + i * 62} ${cy}`;
      return (
        <g key={i}>
          <path d={d} stroke={INK} strokeWidth={22 - i * 2} />
          <path d={d} stroke={YEL} strokeWidth={14 - i * 2} />
        </g>
      );
    })}
  </g>
);
export const Cover: React.FC = () => (
  <CoverFrame series="live" keyword="흡음" question="사람이 앉으면 소리가 왜 달라질까요?" className="e28-cv">
    <Defs icons={ICONS} />
    <svg width={960} height={1020} viewBox="0 0 960 1020">
      <rect x={0} y={200} width={960} height={800} rx={36} fill="#f6f6f3" />
      <g transform="translate(14 520) scale(0.82)">
        <RearPew seat={[0, 0, 0]} dots={[0, 0, 0]} />
      </g>
      <g transform="translate(486 520) scale(0.82)">
        <RearPew seat={[1, 1, 1]} dots={[1, 1, 1]} />
      </g>
      <Rings cx={244} cy={560} n={3} />
      <Rings cx={716} cy={520} n={1} />
      <text x={244} y={960} fontSize={52} fontWeight={900} fill={INK} textAnchor="middle">
        빈 자리
      </text>
      <text x={714} y={960} fontSize={52} fontWeight={900} fill={INK} textAnchor="middle">
        사람이 앉음
      </text>
    </svg>
  </CoverFrame>
);
