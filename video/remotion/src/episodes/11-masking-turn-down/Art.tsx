import React from 'react';

// 11 물건 그림. 좌표는 화면(1080×1920) 그대로 쓰도록 놓는 자리(x, y)와 배율(s)을 받는다.
// 보컬(사람)은 09편의 three.js 모델(Singer3D)을 Vocal.tsx가 놓는다. 여기에는 물건만 있다.
// 부품은 두세 톤(밝은 면·기본·그늘)과 먹색 윤곽선으로 칠하고, 그림자는 감싸는 <g className="s2">(episode.css)가 준다.

export const INK = '#15171a';
export const GREEN = '#14c476';
export const GRAY = '#6b7079';
export const YELLOW = '#ffbe1a';
export const RED = '#f0443c';
export const GROOVE = '#dde1e6';
export const MUTED = '#555b64';
const DARK = '#2b2f35';
const DARK2 = '#454a52';
const METAL = '#c9cdd3';
const METAL_HI = '#eef0f2';
const HEAD = '#f7f6f2';

const f1 = (n: number) => n.toFixed(1);

/** 다이내믹 마이크. 머리(그릴) 가운데가 (0, 0)이고 몸통은 +x 쪽으로 뻗는다(길이 82) */
export const Mic: React.FC<{x: number; y: number; s: number; deg: number}> = ({x, y, s, deg}) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${deg}) scale(${s})`}>
    <path d="M14 -13 L82 -8 Q88 0 82 8 L14 13Z" fill={DARK} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M20 -8 L78 -5" stroke={DARK2} strokeWidth={4} strokeLinecap="round" />
    <rect x={11} y={-15} width={10} height={30} rx={3} fill={METAL} stroke={INK} strokeWidth={2.5} />
    <circle r={19} fill={METAL} stroke={INK} strokeWidth={3} />
    <clipPath id={`e11-grille-${Math.round(x)}-${Math.round(y)}`}>
      <circle r={17} />
    </clipPath>
    <g clipPath={`url(#e11-grille-${Math.round(x)}-${Math.round(y)})`} stroke="#9aa0a8" strokeWidth={1.6}>
      {[-12, -6, 0, 6, 12].map((k) => (
        <React.Fragment key={k}>
          <line x1={k} y1={-20} x2={k} y2={20} />
          <line x1={-20} y1={k} x2={20} y2={k} />
        </React.Fragment>
      ))}
    </g>
    <path d="M-12 -8 Q-6 -15 3 -15" fill="none" stroke={METAL_HI} strokeWidth={4} strokeLinecap="round" />
  </g>
);

/** 드럼 세트(앞에서 본 꼴): 베이스 드럼, 탐, 스네어, 심벌. 놓는 자리 (x, y) = 왼쪽 위, 원래 크기 160×220 */
export const DrumKit: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g className="s2">
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* 심벌 스탠드와 심벌 */}
      <line x1={140} y1={40} x2={140} y2={214} stroke="#8a8f97" strokeWidth={4} />
      <path d="M140 196 L122 218 M140 196 L158 218" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={136} cy={34} rx={34} ry={8} transform="rotate(-12 136 34)" fill={METAL} stroke={INK} strokeWidth={3} />
      <path d="M112 34 Q132 26 156 26" fill="none" stroke={METAL_HI} strokeWidth={3} strokeLinecap="round" transform="rotate(-12 136 34)" />
      {/* 스네어(왼쪽, 받침 위) */}
      <line x1={26} y1={128} x2={26} y2={214} stroke="#8a8f97" strokeWidth={4} />
      <path d="M26 196 L10 218 M26 196 L42 218" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <rect x={0} y={104} width={52} height={24} rx={3} fill={DARK2} stroke={INK} strokeWidth={3} />
      <ellipse cx={26} cy={104} rx={26} ry={7} fill={HEAD} stroke={INK} strokeWidth={3} />
      {/* 베이스 드럼: 둥근 앞가죽과 테 */}
      <circle cx={80} cy={160} r={58} fill={DARK} stroke={INK} strokeWidth={3} />
      <circle cx={80} cy={160} r={48} fill={HEAD} stroke={INK} strokeWidth={2.5} />
      <circle cx={80} cy={160} r={18} fill="none" stroke={METAL} strokeWidth={3} />
      <path d="M44 138 Q56 118 80 114" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
      <path d="M40 206 L30 220 M120 206 L130 220" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      {/* 탐(베이스 드럼 위) */}
      <rect x={58} y={74} width={46} height={30} rx={4} fill={DARK2} stroke={INK} strokeWidth={3} />
      <ellipse cx={81} cy={74} rx={23} ry={7} fill={HEAD} stroke={INK} strokeWidth={3} />
    </g>
  </g>
);

/** 기타 앰프(앞에서 본 꼴): 손잡이, 조절판, 그릴. 원래 크기 140×190 */
export const Amp: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g className="s2">
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M46 12 Q46 0 58 0 L82 0 Q94 0 94 12" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <rect x={0} y={10} width={140} height={172} rx={12} fill={DARK} stroke={INK} strokeWidth={3} />
      <rect x={8} y={18} width={124} height={26} rx={5} fill={METAL} stroke={INK} strokeWidth={2} />
      {[28, 52, 76, 100].map((cx) => (
        <circle key={cx} cx={cx} cy={31} r={6} fill={DARK} />
      ))}
      <rect x={10} y={52} width={120} height={120} rx={8} fill={MUTED} stroke={INK} strokeWidth={2} />
      <clipPath id={`e11-amp-${x}-${y}`}>
        <rect x={10} y={52} width={120} height={120} rx={8} />
      </clipPath>
      <g clipPath={`url(#e11-amp-${x}-${y})`} stroke="#666c75" strokeWidth={2}>
        {Array.from({length: 16}, (_, i) => (
          <line key={i} x1={-110 + i * 16} y1={180} x2={10 + i * 16} y2={50} />
        ))}
      </g>
      <circle cx={70} cy={112} r={40} fill="none" stroke="#7d838b" strokeWidth={3} />
      <circle cx={70} cy={112} r={14} fill="none" stroke="#7d838b" strokeWidth={3} />
      <rect x={10} y={182} width={18} height={8} fill={INK} />
      <rect x={112} y={182} width={18} height={8} fill={INK} />
    </g>
  </g>
);

/** 무대 모니터(바닥에 놓는 스피커, 앞에서 본 꼴): 아래가 넓은 사다리꼴, 우퍼와 트위터. 원래 크기 190×110 */
export const Wedge: React.FC<{x: number; y: number; s: number; red?: boolean}> = ({x, y, s, red}) => (
  <g className="s2">
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M4 110 L186 110 L170 6 Q168 0 160 0 L30 0 Q22 0 20 6Z" fill={DARK} stroke={red ? RED : INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M16 102 L174 102 L162 14 L28 14Z" fill={MUTED} />
      <clipPath id={`e11-wedge-${x}-${y}`}>
        <path d="M16 102 L174 102 L162 14 L28 14Z" />
      </clipPath>
      <g clipPath={`url(#e11-wedge-${x}-${y})`} stroke="#666c75" strokeWidth={1.6}>
        {Array.from({length: 18}, (_, i) => (
          <line key={i} x1={i * 12 - 40} y1={104} x2={i * 12 + 40} y2={10} />
        ))}
      </g>
      <circle cx={95} cy={66} r={30} fill="#3c4148" stroke="#868c94" strokeWidth={3} />
      <circle cx={95} cy={66} r={11} fill={DARK} stroke="#868c94" strokeWidth={2} />
      <rect x={78} y={20} width={34} height={12} rx={4} fill={DARK} stroke="#868c94" strokeWidth={2} />
    </g>
  </g>
);

/** 소리 호(위로 볼록). 가운데 x, 바닥 y, 폭 w, 높이 h */
export const arcPath = (cx: number, y: number, w: number, h: number) => `M${cx - w / 2} ${y} Q${cx} ${y - 2 * h} ${cx + w / 2} ${y}`;
