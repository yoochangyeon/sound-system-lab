import React from 'react';
import {CoverFrame} from '../../shared/cover';
import './cover.css';

/*
 * 10편 커버(실전 음향): 왼쪽 위에 비스듬히 본 밀폐형 모니터 헤드폰, 오른쪽에 온라인 예배를 보는 휴대폰.
 * 휴대폰 화면에는 영상 칸(마이크 스탠드), 소리 막대가 짧고, 빨간 「작고 밋밋해요」. 휴대폰에서 헤드폰으로 노란 점선 화살표(송출을 헤드폰으로 듣는다).
 * 근거: w6/02 「현장 소리와 송출은 다르다」(시청자에게는 믹서에서 나온 소리만 간다), 「그래서 믹스가 두 벌이다」(송출은 방송실 스피커가 아니라 헤드폰으로 확인한다).
 * 본 자료(2026-12-14 확인): Sony MDR-7506 제품 페이지(sony.com.tw, 접은 앞모습과 비스듬한 모습 사진). 쿠션 머리띠와 박음선, 검은 끝 덩이, 드러난 금속 슬라이더,
 * 접히는 마디, 귀 덮개 옆을 잡는 굽은 팔, 둥근 덮개와 큰 둥근 귀 쿠션, 왼쪽 덮개 아래로 나온 선과 꼬인 부분, 금색 3.5 mm 플러그.
 * 휴대폰과 화면은 어느 앱도 닮지 않은 흔한 모양이다. 헤드폰 선은 휴대폰에 꽂지 않았다(실제로는 믹서의 송출 출력에 물린다). 로고·모델명은 그리지 않는다.
 */

const INK = '#15171a';
const DARK = '#3a3f46'; // 짙은 바탕에서 보이게 먹색보다 밝은 숯색
const DARK2 = '#23272c';
const MET = '#c9ced4';
const GOLD = '#d9a62a';
const Y = '#ffbe1a';
const RED = '#e5484d';
const GREEN = '#1fb45a';
const SW = 4;
const HALO = 'rgba(255,255,255,0.85)';

/** 두꺼운 띠(먹색 테두리 + 속 색). 짙은 바탕에서 보이게 흰 테를 한 겹 더 두른다 */
const Band: React.FC<{d: string; w: number; fill: string}> = ({d, w, fill}) => (
  <>
    <path d={d} fill="none" stroke={HALO} strokeWidth={w + SW * 2 + 6} strokeLinecap="round" />
    <path d={d} fill="none" stroke={INK} strokeWidth={w + SW * 2} strokeLinecap="round" />
    <path d={d} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" />
  </>
);

const Headphones: React.FC = () => {
  const band = 'M150,330 C120,120 260,40 360,48 C470,56 540,150 520,300';
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* 먼 쪽 귀 덮개(안쪽 쿠션이 보인다) */}
      <ellipse cx={505} cy={430} rx={62} ry={102} fill={DARK2} stroke={HALO} strokeWidth={SW + 6} />
      <ellipse cx={505} cy={430} rx={62} ry={102} fill={DARK2} stroke={INK} strokeWidth={SW} />
      <ellipse cx={498} cy={432} rx={34} ry={64} fill="#15181c" stroke="#555b63" strokeWidth={3} />
      {/* 먼 쪽 팔과 슬라이더 */}
      <rect x={512} y={292} width={16} height={56} rx={4} fill={MET} stroke={INK} strokeWidth={SW} />
      <path d="M548,352 Q560,430 548,500" fill="none" stroke={INK} strokeWidth={18} />
      <path d="M548,352 Q560,430 548,500" fill="none" stroke={DARK} strokeWidth={10} />
      <path d="M462,352 Q450,430 462,500" fill="none" stroke={INK} strokeWidth={18} />
      <path d="M462,352 Q450,430 462,500" fill="none" stroke={DARK} strokeWidth={10} />
      <path d="M462,352 Q505,336 548,352" fill="none" stroke={INK} strokeWidth={18} />
      <path d="M462,352 Q505,336 548,352" fill="none" stroke={DARK} strokeWidth={10} />
      {/* 머리띠(쿠션 + 박음선) */}
      <Band d={band} w={44} fill={DARK} />
      <path d={band} fill="none" stroke="#7a8089" strokeWidth={2.5} strokeDasharray="7 9" transform="translate(-6,10) scale(1.0)" />
      {/* 머리띠 끝 덩이 */}
      <rect x={496} y={268} width={50} height={40} rx={10} fill={DARK} stroke={INK} strokeWidth={SW} />
      <rect x={124} y={300} width={54} height={44} rx={10} fill={DARK} stroke={HALO} strokeWidth={SW + 6} />
      <rect x={124} y={300} width={54} height={44} rx={10} fill={DARK} stroke={INK} strokeWidth={SW} />
      {/* 가까운 쪽 금속 슬라이더와 접히는 마디 */}
      <rect x={140} y={340} width={22} height={58} rx={4} fill={MET} stroke={INK} strokeWidth={SW} />
      <rect x={130} y={392} width={42} height={30} rx={8} fill={DARK} stroke={INK} strokeWidth={SW} />
      {/* 가까운 쪽 굽은 팔(덮개 양옆을 잡는다) */}
      <Band d="M70,500 Q60,420 150,412 Q240,420 232,500" w={12} fill={DARK} />
      {/* 가까운 쪽 귀 덮개: 뒤 쿠션 가장자리 + 둥근 바깥 덮개 */}
      <ellipse cx={162} cy={520} rx={104} ry={124} fill={DARK2} stroke={HALO} strokeWidth={SW + 6} />
      <ellipse cx={162} cy={520} rx={104} ry={124} fill={DARK2} stroke={INK} strokeWidth={SW} />
      <ellipse cx={148} cy={520} rx={94} ry={116} fill={DARK} stroke={INK} strokeWidth={SW} />
      <ellipse cx={144} cy={516} rx={62} ry={78} fill="none" stroke="#5c6168" strokeWidth={3} />
      <path d="M96,470 Q110,446 140,440" fill="none" stroke="#6b7178" strokeWidth={5} />
      {/* 팔 끝 축 */}
      <circle cx={62} cy={510} r={12} fill={MET} stroke={INK} strokeWidth={SW} />
      <circle cx={238} cy={510} r={12} fill={MET} stroke={INK} strokeWidth={SW} />
      {/* 선: 왼쪽 덮개 아래에서 나와 꼬인 부분을 지나 금색 플러그 */}
      <path d="M120,640 Q110,690 130,720" fill="none" stroke={HALO} strokeWidth={14} />
      <path d="M120,640 Q110,690 130,720" fill="none" stroke={INK} strokeWidth={8} />
      {Array.from({length: 9}, (_, i) => {
        const y = 724 + i * 15;
        return <ellipse key={i} cx={134 + i * 3} cy={y} rx={26} ry={9} fill="none" stroke={INK} strokeWidth={6} />;
      })}
      {Array.from({length: 9}, (_, i) => {
        const y = 724 + i * 15;
        return <ellipse key={i} cx={134 + i * 3} cy={y} rx={26} ry={9} fill="none" stroke="#9aa0a8" strokeWidth={2} />;
      })}
      <path d="M160,862 Q170,880 170,896" fill="none" stroke={INK} strokeWidth={8} />
      <rect x={156} y={892} width={28} height={36} rx={6} fill={DARK} stroke={INK} strokeWidth={SW} />
      <rect x={162} y={926} width={16} height={24} fill={GOLD} stroke={INK} strokeWidth={3} />
      <path d="M164,950 L176,950 L176,968 Q170,976 164,968 Z" fill={GOLD} stroke={INK} strokeWidth={3} />
    </g>
  );
};

const Phone: React.FC<{x: number; y: number}> = ({x, y}) => {
  const W = 330;
  const H = 640;
  const sx = x + 18;
  const sy = y + 18;
  const SWd = W - 36;
  return (
    <g strokeLinejoin="round">
      <rect x={x} y={y} width={W} height={H} rx={52} fill={INK} stroke={HALO} strokeWidth={SW + 6} />
      <rect x={x} y={y} width={W} height={H} rx={52} fill={DARK2} stroke={INK} strokeWidth={SW} />
      <rect x={sx} y={sy} width={SWd} height={H - 36} rx={38} fill="var(--face)" stroke={INK} strokeWidth={SW} />
      {/* 영상 칸: 강단의 마이크 스탠드 */}
      <rect x={sx + 18} y={sy + 50} width={SWd - 36} height={180} rx={18} fill="#d6dade" stroke={INK} strokeWidth={SW} />
      <g stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none">
        <line x1={sx + 147} y1={sy + 112} x2={sx + 147} y2={sy + 208} />
        <line x1={sx + 147} y1={sy + 208} x2={sx + 118} y2={sy + 222} />
        <line x1={sx + 147} y1={sy + 208} x2={sx + 176} y2={sy + 222} />
      </g>
      <rect x={sx + 139} y={sy + 82} width={16} height={34} rx={8} fill={INK} />
      {/* 생방송 표시 */}
      <circle cx={sx + 40} cy={sy + 268} r={10} fill={RED} />
      <text x={sx + 60} y={sy + 280} fontSize={32} fontWeight={800} fill={INK}>
        온라인 예배
      </text>
      {/* 소리 막대: 짧다 */}
      <g>
        <path d={`M${sx + 24},${sy + 322} h12 l16,-12 v40 l-16,-12 h-12 Z`} fill={INK} />
        <rect x={sx + 66} y={sy + 312} width={190} height={22} rx={11} fill="#d6dade" stroke={INK} strokeWidth={3} />
        <rect x={sx + 66} y={sy + 312} width={48} height={22} rx={11} fill={GREEN} stroke={INK} strokeWidth={3} />
      </g>
      {/* 밋밋한 파형 */}
      <path
        d={Array.from({length: 61}, (_, i) => `${i ? 'L' : 'M'}${sx + 24 + i * 4.1},${sy + 392 + 7 * Math.sin(i * 1.3) * (0.6 + 0.4 * Math.sin(i * 0.37))}`).join(' ')}
        fill="none"
        stroke="#8a9096"
        strokeWidth={4}
      />
      <text x={sx + SWd / 2} y={sy + 488} textAnchor="middle" fontSize={50} fontWeight={800} fill={RED}>
        작고
      </text>
      <text x={sx + SWd / 2} y={sy + 548} textAnchor="middle" fontSize={50} fontWeight={800} fill={RED}>
        밋밋해요
      </text>
    </g>
  );
};

export const Cover: React.FC = () => (
  <CoverFrame series="live" keyword="송출 소리" question="왜 온라인은 작고 밋밋할까요?" className="e10-cv">
    <svg width={960} height={1020} fontFamily="Pretendard, sans-serif">
      <Headphones />
      <Phone x={600} y={40} />
      {/* 송출을 헤드폰으로 듣는다 */}
      <path d="M590,560 C500,640 380,640 300,580" fill="none" stroke={Y} strokeWidth={10} strokeLinecap="round" strokeDasharray="2 22" />
      <path d="M282,566 L326,568 L306,606 Z" fill={Y} />
      <text x={600} y={842} textAnchor="middle" fontSize={50} fontWeight={800} fill="#fff">
        송출은 헤드폰으로
      </text>
      <text x={600} y={904} textAnchor="middle" fontSize={50} fontWeight={800} fill="#fff">
        따로 들어요
      </text>
    </svg>
  </CoverFrame>
);
