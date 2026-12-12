import React from 'react';

// 11 물건 그림. 좌표는 화면(1080×1920) 그대로 쓰도록 놓는 자리(x, y)와 배율(s)을 받는다.
// 보컬(사람)은 09편의 three.js 모델(Singer3D)을 Vocal.tsx가 놓는다. 여기에는 물건만 있다(마이크, 건반, 기타 앰프, 발밑 모니터).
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

/** 건반(신시사이저)을 X자 스탠드에 올린 꼴. 조금 위에서 본 앞모습. 놓는 자리 (x, y) = 몸통 왼쪽 위, 원래 크기 170×206(위판이 y -14까지).
 *  08편 스네어처럼 부품을 제자리에 그린다: 위판(손잡이 넷·슬라이더 둘, 글자·화면 없음), 흰 건반 열넷과 검은 건반(2·3 묶음), 양 끝 볼, X자 다리·가운데 볼트·고무발.
 *  몸통은 밝은 면·기본·그늘 세 톤의 단색 띠(빛은 왼쪽 위), 윤곽선은 먹색 3px. 로고·모델명 없음 */
export const Keys: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => {
  const W = 11; // 흰 건반 폭(열넷 = 154)
  const kx = 8;
  const black = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12]; // 그 흰 건반 오른쪽에 검은 건반이 있다(도·레 / 파·솔·라)
  return (
    <g className="s2">
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {/* X자 스탠드: 다리 둘이 엇갈리고 가운데 볼트로 묶인다 */}
        {[[34, 56, 138, 196], [136, 56, 32, 196]].map(([x1, y1, x2, y2], i) => (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={11} strokeLinecap="round" />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={i ? '#8d959f' : METAL} strokeWidth={6} strokeLinecap="round" />
          </g>
        ))}
        <circle cx={85} cy={126} r={7} fill={METAL_HI} stroke={INK} strokeWidth={2.5} />
        {[[24, 196], [146, 196], [126, 196], [44, 196]].slice(0, 2).map(([fx, fy]) => (
          <rect key={fx} x={fx - 12} y={fy - 3} width={24} height={8} rx={4} fill={INK} />
        ))}
        {/* 위판(조금 위에서 보여 사다리꼴) */}
        <path d="M7 -14 L163 -14 L170 2 L0 2Z" fill="#3d424a" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        {[22, 38, 54, 70].map((cx) => (
          <g key={cx}>
            <ellipse cx={cx} cy={-6} rx={5.5} ry={3.6} fill={METAL} stroke={INK} strokeWidth={1.6} />
            <line x1={cx} y1={-9} x2={cx + 2} y2={-6} stroke={INK} strokeWidth={1.4} />
          </g>
        ))}
        {[104, 122].map((sx) => (
          <g key={sx}>
            <rect x={sx} y={-10} width={12} height={6} rx={3} fill={DARK} />
            <rect x={sx + 3} y={-11} width={6} height={8} rx={2} fill={METAL_HI} stroke={INK} strokeWidth={1.2} />
          </g>
        ))}
        <circle cx={150} cy={-6} r={3.2} fill={GREEN} stroke={INK} strokeWidth={1.2} />
        {/* 몸통 앞면: 기본·밝은 띠·그늘 띠 */}
        <rect x={0} y={2} width={170} height={56} rx={6} fill={DARK} stroke={INK} strokeWidth={3} />
        <rect x={3} y={4} width={164} height={5} fill="#3d424a" />
        <rect x={3} y={49} width={164} height={6} rx={3} fill="#1f2227" />
        {/* 흰 건반 열넷(밝은 면·기본·그늘) */}
        <rect x={kx} y={12} width={W * 14} height={36} fill="#eceae4" stroke={INK} strokeWidth={2} />
        <rect x={kx + 1} y={13} width={W * 14 - 2} height={4} fill="#fbfaf6" />
        <rect x={kx + 1} y={42} width={W * 14 - 2} height={5} fill="#cfcdc6" />
        {Array.from({length: 13}, (_, i) => (
          <line key={i} x1={kx + W * (i + 1)} y1={12} x2={kx + W * (i + 1)} y2={48} stroke="#8d959f" strokeWidth={1.4} />
        ))}
        {black.map((i) => (
          <rect key={i} x={kx + W * (i + 1) - 3.5} y={12} width={7} height={21} rx={1.5} fill={INK} />
        ))}
        {/* 양 끝 볼 */}
        <rect x={-2} y={0} width={9} height={58} rx={4} fill="#3d424a" stroke={INK} strokeWidth={2.5} />
        <rect x={163} y={0} width={9} height={58} rx={4} fill="#1f2227" stroke={INK} strokeWidth={2.5} />
      </g>
    </g>
  );
};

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
