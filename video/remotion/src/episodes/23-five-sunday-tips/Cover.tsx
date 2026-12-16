import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {Defs} from '../../shared/parts';
import {Speaker} from '../15-phantom-power-48v/Draw';
import {VocalMic} from '../20-reverb-pre-delay/Draw';
import {Knob} from '../21-rehearsal-gain/Draw';
import {Btn, Cover as QCover, Head, Headphone, ICONS, INK, LBL, Leader, Person, YEL} from './Draw';
import './episode.css';

/*
 * 23편 커버(실전 음향): 영상 0초와 같은 다섯 칸 격자를 판 없이 바탕 위에 다시 그린다. 칸마다 물건 하나:
 * 5 객석과 걷는 사람 · 4 L/R 스피커와 PAN 손잡이 · 3 무대의 인도자와 바닥의 노란 선 · 2 헤드폰과 SOLO 단추 · 1 「?」 덮개(틈으로 빨간 MUTE 불).
 * 채널 부품(SOLO · MUTE 단추, 손잡이, 페이더)은 영상과 같은 그림이고 로고 · 모델명 · 화면은 그리지 않는다.
 * 찾는 말 위 작은 줄 「예배에 당장 적용해볼」은 틀(shared/cover.tsx)에 자리가 없어 질문 줄에 두었다(기획서 「커버」와 다름, 회고에 적음).
 * 그림 칸은 (0,0) = 화면 (60, 640), 960×1020. 바탕 위라 칸 면은 --face, 그늘은 뺀다.
 */
type R4 = [number, number, number, number];
const C: Record<number, R4> = {5: [0, 0, 306, 470], 4: [327, 0, 306, 470], 3: [654, 0, 306, 470], 2: [0, 500, 400, 500], 1: [420, 500, 540, 500]};
const NAME: Record<number, string> = {5: '걷기', 4: 'PAN', 3: '선', 2: '솔로', 1: '?'};

const Cell: React.FC<{n: number; children: React.ReactNode}> = ({n, children}) => {
  const [x, y, w, h] = C[n];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={30} fill="var(--face)" stroke={INK} strokeWidth={4} />
      {children}
      <circle cx={x + 52} cy={y + 52} r={36} fill={INK} />
      <text x={x + 52} y={y + 67} fontSize={44} fontWeight={900} fill={YEL} textAnchor="middle">
        {6 - n}
      </text>
      {n !== 1 ? (
        <text x={x + 102} y={y + 68} fontSize={46} fontWeight={800} fill={INK}>
          {NAME[n]}
        </text>
      ) : null}
    </g>
  );
};

export const Cover: React.FC = () => (
  <CoverFrame series="live" keyword="팁 5가지" question="이번 주 예배 때 하나만 해 볼까요?" className="e23-cv">
    <Defs icons={ICONS} />
    <svg width={960} height={1020} viewBox="0 0 960 1020">
      <Cell n={5}>
        {[0, 1, 2, 3].map((i) => [0, 1, 2].map((j) => <Head key={`${i}${j}`} x={66 + j * 60} y={150 + i * 62} c="base" />))}
        <Person x={250} y={410} r={26} />
        <path d="M250 380 L250 160" stroke={INK} strokeWidth={5} strokeDasharray="10 9" opacity={0.45} />
      </Cell>
      <Cell n={4}>
        <g transform="translate(355 130) scale(0.5) translate(-355 -130)">
          <Speaker x={355} y={130} w={150} h={230} />
        </g>
        <g transform="translate(530 130) scale(0.5) translate(-530 -130)">
          <Speaker x={530} y={130} w={150} h={230} />
        </g>
        <text x={392} y={276} fontSize={30} fontWeight={800} fill={LBL} textAnchor="middle">L</text>
        <text x={567} y={276} fontSize={30} fontWeight={800} fill={LBL} textAnchor="middle">R</text>
        <Knob cx={480} cy={370} r={50} v={50} sh={false} />
      </Cell>
      <Cell n={3}>
        <rect x={684} y={120} width={246} height={140} rx={20} fill="#d9dcdf" />
        <Leader x={790} y={190} />
        <line x1={684} y1={340} x2={930} y2={340} stroke={INK} strokeWidth={18} strokeDasharray="28 16" strokeLinecap="round" opacity={0.85} />
        <line x1={684} y1={340} x2={930} y2={340} stroke={YEL} strokeWidth={11} strokeDasharray="28 16" strokeLinecap="round" />
        <Head x={720} y={420} c="base" />
        <Head x={790} y={420} c="base" />
        <Head x={860} y={420} c="base" />
      </Cell>
      <Cell n={2}>
        <Headphone cx={130} cy={790} w={130} sc={1.05} />
        <Btn x={240} y={660} w={128} h={66} s="SOLO" on="yel" size={28} />
        <Btn x={240} y={760} w={128} h={66} s="SOLO" size={28} />
        <Btn x={240} y={860} w={128} h={66} s="SOLO" size={28} />
      </Cell>
      <Cell n={1}>
        <VocalMic x={510} y={720} sc={0.75} />
        <ellipse cx={760} cy={968} rx={220} ry={46} fill="url(#e23-glow)" />
        <QCover r={[580, 560, 360, 400]} q={190} />
      </Cell>
    </svg>
  </CoverFrame>
);
