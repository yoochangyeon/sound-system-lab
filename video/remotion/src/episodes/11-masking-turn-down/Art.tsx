import React from 'react';

// 11 물건 그림. 좌표는 화면(1080×1920) 그대로 쓰도록 놓는 자리(x, y)와 배율(s)을 받는다.
// 사람(Singer)은 09편 Person.tsx의 옆얼굴·몸통을 복사해 왔다(09편 파일은 고치지 않는다). 팔·다리는 이 편에서 더했다.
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

type P = [number, number];
const f1 = (n: number) => n.toFixed(1);

export const SK = {light: '#fde4d3', base: '#f5c9ad', shade: '#dc9f82', deep: '#c4826a', line: '#7a4636', lip: '#d27c70'};
const HAIR = '#2b2420';
const HAIR_HI = '#4b3f38';
const SHIRT = '#e4e8ec';
const SHIRT_SH = '#c3cad1';
const PANTS = '#3a3f46';
const PANTS_SH = '#2b2f35';

/** 09편의 옆얼굴(오른쪽을 본다)과 몸통. 원래 좌표: 정수리 (205, 506), 입 (300, 700), 귀 (188, 652), 어깨 (205, 862), 몸통 아래 y 1064 */
export const SingerBody: React.FC = () => (
  <g>
    <path d="M146 806 C126 818 106 850 102 902 L100 1064 L312 1064 C314 990 314 920 300 880 C290 852 274 838 258 830 C238 840 196 834 176 820 C166 812 156 806 146 806Z" fill={SHIRT} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M146 806 C126 818 106 850 102 902 L100 1064 L132 1064 L134 920 C136 870 150 836 170 818Z" fill={SHIRT_SH} />
    <path d="M300 880 C312 930 314 1000 312 1064 L296 1064 C298 1000 298 930 288 890Z" fill={SHIRT_SH} opacity={0.6} />
    <path
      d="M205 506 C262 504 288 540 288 590 C289 604 296 612 293 622 C291 628 289 632 292 640 C302 652 322 664 328 674 C331 681 322 687 304 686 C307 689 311 692 309 696 C306 699 301 700 299 702 C300 705 307 707 307 711 C306 716 300 718 297 721 C303 730 308 742 302 754 C296 764 282 768 268 769 C258 770 252 772 250 778 L254 840 L146 840 L140 762 C132 738 106 714 96 682 C84 642 86 590 108 552 C130 518 165 506 205 506Z"
      fill={SK.base}
      stroke={SK.line}
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <path d="M198 690 C206 732 230 758 264 768 C256 771 251 773 250 778 L253 836 L148 836 L142 762 C160 742 180 716 198 690Z" fill={SK.shade} />
    <path d="M198 690 C206 732 230 758 264 768" fill="none" stroke={SK.line} strokeWidth={2} opacity={0.55} />
    <path d="M268 548 C282 566 286 590 284 606 C276 600 270 584 268 548Z" fill={SK.light} />
    <path d="M296 646 C306 654 316 662 322 670 C312 668 302 660 296 646Z" fill={SK.light} />
    <ellipse cx={262} cy={676} rx={18} ry={11} fill={SK.lip} opacity={0.35} />
    <path d="M306 677 Q312 670 319 679" fill="none" stroke={SK.line} strokeWidth={2.2} strokeLinecap="round" />
    <path d="M300 700 L288 703 L299 708Z" fill="#5a2422" />
    <path d="M304 689 C308 691 311 693 309 696 C306 699 302 700 299 701 C300 697 302 692 304 689Z" fill={SK.lip} />
    <path d="M299 703 C302 704 307 707 307 711 C306 714 302 716 299 716 C300 712 300 707 299 703Z" fill={SK.lip} />
    <path d="M255 627 Q266 620 280 627 Q270 636 258 633Z" fill="#fff" />
    <circle cx={272} cy={628.5} r={4.6} fill={INK} />
    <path d="M253 627 Q266 618 281 626" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    <path d="M259 634 Q269 637 278 630" fill="none" stroke={SK.line} strokeWidth={1.6} strokeLinecap="round" />
    <path d="M247 609 Q266 599 289 606" fill="none" stroke={HAIR} strokeWidth={6} strokeLinecap="round" />
    <path
      d="M285 578 C286 540 258 503 205 500 C150 498 102 526 89 580 C81 620 87 664 106 700 C116 714 128 718 138 712 C140 690 150 668 166 656 C172 640 180 622 198 614 C206 628 210 640 212 652 L220 652 C220 632 222 612 232 600 C248 588 266 586 285 578Z"
      fill={HAIR}
      stroke={INK}
      strokeWidth={2}
      strokeLinejoin="round"
    />
    <path d="M150 520 C190 506 236 512 262 536 C230 526 192 522 150 536Z" fill={HAIR_HI} />
    <g transform="rotate(-8 188 652)">
      <ellipse cx={188} cy={652} rx={19} ry={31} fill={SK.base} stroke={SK.line} strokeWidth={2.5} />
      <path d="M193 630 C178 634 176 664 190 674" fill="none" stroke={SK.line} strokeWidth={2} strokeLinecap="round" />
      <path d="M190 642 C184 648 185 660 191 664" fill="none" stroke={SK.deep} strokeWidth={4} strokeLinecap="round" />
    </g>
    <path d="M150 806 C176 830 230 846 260 828 L264 840 C232 862 172 848 142 818Z" fill={SHIRT_SH} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
  </g>
);

/** 굵기가 바뀌는 팔·다리 마디(09편과 같은 꼴): a에서 b로, 굵기 wa → wm → wb */
function limb(a: P, b: P, wa: number, wm: number, wb: number) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
  const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const p = (c: P, w: number, k: number) => `${f1(c[0] + (n[0] * w * k) / 2)} ${f1(c[1] + (n[1] * w * k) / 2)}`;
  const circ = (c: P, r: number) => `M${f1(c[0] - r)} ${f1(c[1])} a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0 a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0Z`;
  return `M${p(a, wa, 1)} Q${p(m, wm * 1.08, 1)} ${p(b, wb, 1)} L${p(b, wb, -1)} Q${p(m, wm * 1.08, -1)} ${p(a, wa, -1)}Z ${circ(a, wa / 2)} ${circ(b, wb / 2)}`;
}

/** 무대에 선 보컬(전신, 오른쪽을 본다). 원래 좌표(09편)로 그리고 transform으로 줄여 놓는다. 팔은 옆구리로 내리고, 다리는 바닥(원래 좌표 y 1516)까지 */
export const SingerFull: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => {
  const sh: P = [205, 862];
  const el: P = [232, 1030];
  const wr: P = [262, 1170];
  return (
    <g className="s2">
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {/* 다리: 뒷다리(그늘) → 앞다리, 신발 */}
        <path d="M120 1040 L196 1040 L190 1500 L134 1500Z" fill={PANTS_SH} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M176 1040 L300 1040 L270 1500 L206 1500Z" fill={PANTS} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M262 1060 L292 1060 L266 1490 L248 1490Z" fill="#4a5058" />
        <path d="M128 1496 L196 1496 L214 1520 L120 1520Z" fill={INK} />
        <path d="M204 1496 L270 1496 L318 1514 L318 1524 L200 1524Z" fill={INK} />
        <SingerBody />
        {/* 팔: 소매 → 아래팔 → 손. 윤곽을 먼저 굵게 깔고 면을 덮는다 */}
        <path d={limb(el, wr, 58, 60, 50)} fill={SK.line} stroke={SK.line} strokeWidth={6} />
        <path d={limb(el, wr, 58, 60, 50)} fill={SK.base} />
        <path d={`M${el[0] + 20} ${el[1] + 10} L${wr[0] + 16} ${wr[1]}`} stroke={SK.shade} strokeWidth={14} strokeLinecap="round" />
        <ellipse cx={268} cy={1196} rx={30} ry={36} fill={SK.base} stroke={SK.line} strokeWidth={5} />
        <path d="M252 1200 Q266 1214 284 1204" fill="none" stroke={SK.line} strokeWidth={3} strokeLinecap="round" />
        <path d={limb(sh, el, 78, 74, 66)} fill={INK} stroke={INK} strokeWidth={6} />
        <path d={limb(sh, el, 78, 74, 66)} fill={SHIRT} />
        <path d={`M${sh[0] + 28} ${sh[1] + 10} L${el[0] + 26} ${el[1] - 6}`} stroke={SHIRT_SH} strokeWidth={14} strokeLinecap="round" />
      </g>
    </g>
  );
};

/** 크게 그린 보컬의 머리와 어깨(P2). 어깨 아래는 잘라 둥글게 맺는다 */
export const SingerBust: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g className="s2">
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id="e11-bust">
          <path d="M0 0 L420 0 L420 880 Q210 960 0 880Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#e11-bust)">
        <SingerBody />
      </g>
      <path d="M100 880 Q206 930 312 880" fill="none" stroke={INK} strokeWidth={4} />
    </g>
  </g>
);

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

/** 마이크 스탠드: 마이크 머리(hx, hy), 받침 위 고정점(px, py), 바닥 y */
export const MicStand: React.FC<{hx: number; hy: number; px: number; py: number; floor: number; wiggle: number}> = ({hx, hy, px, py, floor, wiggle}) => {
  const deg = (Math.atan2(py - hy, px - hx) * 180) / Math.PI;
  return (
    <g>
      <line x1={px} y1={py} x2={px} y2={floor - 6} stroke="#8a8f97" strokeWidth={8} strokeLinecap="round" />
      <path d={`M${px} ${floor - 26} L${px - 34} ${floor} M${px} ${floor - 26} L${px + 34} ${floor} M${px} ${floor - 26} L${px} ${floor}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <g className="s2" transform={`rotate(${wiggle} ${px} ${py})`}>
        <Mic x={hx} y={hy} s={1} deg={deg} />
        <circle cx={px} cy={py} r={6} fill={METAL} stroke={INK} strokeWidth={2.5} />
      </g>
    </g>
  );
};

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
