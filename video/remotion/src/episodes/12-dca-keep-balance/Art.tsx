import React from 'react';

// 12 물건 그림: 손(페이더 손잡이를 쥔다), 무대의 악기·마이크 스탠드·메인 스피커, 음표, 말풍선.
// 기준은 09편 사람 그림(video/retros/09-mic-grip.md): 살갗 세 톤 + 짙은 갈색 윤곽선, 빛은 왼쪽 위, 물건은 두세 톤 + 먹색 윤곽선.
// 로고·모델명은 그리지 않는다.

export const INK = '#15171a';
export const SK = {light: '#fde4d3', base: '#f5c9ad', shade: '#dc9f82', line: '#7a4636'};
const SHIRT = '#e4e8ec';
const SHIRT_SH = '#c3cad1';
const f1 = (n: number) => n.toFixed(1);
type P = [number, number];

/** 굵기가 바뀌는 마디(09편 Person.tsx와 같은 방법): 옆선이 부푼 사각형 + 두 끝의 원 */
function limb(a: P, b: P, wa: number, wm: number, wb: number) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
  const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const p = (c: P, w: number, k: number) => `${f1(c[0] + (n[0] * w * k) / 2)} ${f1(c[1] + (n[1] * w * k) / 2)}`;
  const circ = (c: P, r: number) => `M${f1(c[0] - r)} ${f1(c[1])} a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0 a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0Z`;
  return `M${p(a, wa, 1)} Q${p(m, wm * 1.08, 1)} ${p(b, wb, 1)} L${p(b, wb, -1)} Q${p(m, wm * 1.08, -1)} ${p(a, wa, -1)}Z ${circ(a, wa / 2)} ${circ(b, wb / 2)}`;
}

/** 손가락 하나: 가운데 x, 폭 w, 끝 y0(위), 뿌리 y1(아래) */
const Finger: React.FC<{x: number; w: number; y0: number; y1: number}> = ({x, w, y0, y1}) => {
  const r = w / 2;
  return (
    <g>
      <rect x={x - r} y={y0} width={w} height={y1 - y0} rx={r} fill={SK.shade} />
      <rect x={x - r} y={y0 + 1} width={w - 3} height={y1 - y0 - 2} rx={r - 1.5} fill={SK.base} />
      <path d={`M${f1(x - r * 0.5)} ${f1(y0 + 6)} Q${f1(x)} ${f1(y0 + 2.5)} ${f1(x + r * 0.5)} ${f1(y0 + 6)}`} fill="none" stroke={SK.light} strokeWidth={2.2} strokeLinecap="round" />
      <path d={`M${f1(x - r * 0.6)} ${f1(y0 + (y1 - y0) * 0.42)} Q${f1(x)} ${f1(y0 + (y1 - y0) * 0.42 + 3)} ${f1(x + r * 0.6)} ${f1(y0 + (y1 - y0) * 0.42)}`} fill="none" stroke={SK.line} strokeWidth={1.6} strokeLinecap="round" opacity={0.7} />
      <rect x={x - r} y={y0} width={w} height={y1 - y0} rx={r} fill="none" stroke={SK.line} strokeWidth={2.4} />
    </g>
  );
};

/**
 * 페이더 손잡이를 쥔 오른손. (0, 0) = 손잡이 가운데. 손가락 네 개가 손잡이 아래쪽 반을 앞에서 감싸고,
 * 엄지가 왼쪽 옆을 누른다. 손목·아래팔은 오른쪽 아래로 빠진다(판 밖은 잘린다)
 */
export const Hand: React.FC<{x: number; y: number; on: number; down: boolean; scale?: number}> = ({x, y, on, down, scale = 1.3}) => {
  if (on <= 0) return null;
  const W: P = [30, 74];
  const E: P = [86, 300];
  const fx = [-21, -6, 9, 23];
  const fw = [15, 16, 15, 13];
  const tips = [3, 0, 1, 5];
  return (
    <svg
      className={'hand' + (down ? ' down' : '')}
      width={1}
      height={1}
      style={{left: x, top: y + (1 - on) * 140, opacity: Math.min(1, on * 1.6)}}
    >
      {/* 왼쪽 아래에서 들어온다(좌우를 뒤집어 미터를 가리지 않게 한다) */}
      <g transform={`scale(${-scale} ${scale})`}>
        {/* 아래팔과 소매 */}
        <path d={limb(W, E, 46, 58, 64)} fill={SK.line} stroke={SK.line} strokeWidth={5} strokeLinejoin="round" />
        <path d={limb(W, E, 46, 58, 64)} fill={SK.base} />
        <path d={`M${W[0] + 14} ${W[1] + 8} L${E[0] + 24} ${E[1] - 20}`} stroke={SK.shade} strokeWidth={14} strokeLinecap="round" />
        <path d={`M${W[0] - 12} ${W[1] + 6} L${E[0] - 26} ${E[1] - 30}`} stroke={SK.light} strokeWidth={6} strokeLinecap="round" opacity={0.8} />
        <path d={limb([66, 200], [200, 760], 74, 80, 84)} fill={INK} stroke={INK} strokeWidth={5} />
        <path d={limb([66, 200], [200, 760], 74, 80, 84)} fill={SHIRT} />
        <path d="M88 196 L220 740" stroke={SHIRT_SH} strokeWidth={16} strokeLinecap="round" />
        {/* 손등: 손가락 뿌리 줄(y 22)에서 손목까지 */}
        <path d="M-30 20 C-32 40 -18 66 6 80 L54 76 C52 56 42 30 32 16 Z" fill={SK.base} stroke={SK.line} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M14 26 C28 34 40 52 50 72 L54 76 C46 60 40 40 32 16Z" fill={SK.shade} opacity={0.7} />
        {/* 손가락: 손잡이 앞을 덮는다 */}
        {[3, 2, 1, 0].map((i) => (
          <Finger key={i} x={fx[i]} w={fw[i]} y0={tips[i]} y1={30} />
        ))}
        {fx.map((fxi, i) => (
          <path key={'k' + i} d={`M${fxi - 4} 27 Q${fxi} 30 ${fxi + 4} 27`} fill="none" stroke={SK.line} strokeWidth={1.5} opacity={0.6} strokeLinecap="round" />
        ))}
        {/* 엄지: 왼쪽 옆을 위로 누른다 */}
        <path d={limb([-26, 40], [-36, 2], 18, 17, 15)} fill={SK.base} stroke={SK.line} strokeWidth={2.4} strokeLinejoin="round" />
        <ellipse cx={-35} cy={6} rx={5} ry={4} fill={SK.light} stroke={SK.line} strokeWidth={1.3} />
      </g>
    </svg>
  );
};

/** 음표(8분음표). (x, y) = 머리 가운데, s = 크기 배율 */
export const Note: React.FC<{x: number; y: number; s: number; op?: number; ghost?: boolean}> = ({x, y, s, op = 1, ghost}) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) scale(${s.toFixed(3)})`} opacity={op}>
    <g transform="rotate(-20)">
      <ellipse cx={0} cy={0} rx={13} ry={9.5} fill={ghost ? 'none' : INK} stroke={ghost ? '#9aa0a8' : INK} strokeWidth={ghost ? 3 : 1} strokeDasharray={ghost ? '5 4' : undefined} />
    </g>
    <path d="M11 -3 L11 -50" stroke={ghost ? '#9aa0a8' : INK} strokeWidth={4} strokeLinecap="round" strokeDasharray={ghost ? '6 5' : undefined} />
    <path d="M11 -50 C20 -40 34 -36 30 -18" fill="none" stroke={ghost ? '#9aa0a8' : INK} strokeWidth={5} strokeLinecap="round" strokeDasharray={ghost ? '6 5' : undefined} />
  </g>
);

/** 메인 스피커 통(위쪽은 이름, 아래는 우퍼). 폭 w, 높이 h, (0, 0) = 왼쪽 위 */
export const Cabinet: React.FC<{w: number; h: number; label?: boolean; bump?: number}> = ({w, h, label = true, bump = 0}) => {
  const r = Math.min(w, h) * 0.27;
  const cy = label ? h - r - 14 : h / 2 + 8;
  return (
    <g>
      <rect x={0} y={0} width={w} height={h} rx={14} fill="#2b2f35" stroke={INK} strokeWidth={3} />
      <rect x={6} y={6} width={w - 12} height={h - 12} rx={10} fill="#363b42" />
      {/* 빛은 왼쪽 위: 윗단 밝게, 오른쪽·아랫단 어둡게(또렷한 경계), 윗 테두리 안쪽 빛줄 */}
      <path d={`M6 ${h - 18} L${w - 6} ${h - 18} L${w - 6} ${h - 16} Q${w - 6} ${h - 6} ${w - 16} ${h - 6} L16 ${h - 6} Q6 ${h - 6} 6 ${h - 16} Z`} fill="#25292e" />
      <rect x={w - 16} y={6} width={10} height={h - 12} rx={4} fill="#25292e" />
      <rect x={6} y={6} width={w - 22} height={Math.min(16, h * 0.1)} rx={8} fill="#4a5058" />
      <path d={`M16 7 L${w - 24} 7`} stroke="#ffffff" strokeOpacity={0.35} strokeWidth={4} strokeLinecap="round" />
      {label ? null : <circle cx={w / 2} cy={22} r={9} fill="#1c1f23" stroke="#555b64" strokeWidth={3} />}
      <circle cx={w / 2} cy={cy} r={r * (1 + 0.06 * bump)} fill="#1c1f23" stroke="#6b7179" strokeWidth={4} />
      <circle cx={w / 2} cy={cy} r={r * 0.62 * (1 + 0.1 * bump)} fill="#2e3237" />
      <circle cx={w / 2} cy={cy} r={r * 0.24} fill="#8a9099" />
      <path d={`M${w / 2 - r * 0.7} ${cy - r * 0.55} A${r * 0.9} ${r * 0.9} 0 0 1 ${w / 2 + r * 0.1} ${cy - r * 0.85}`} fill="none" stroke="#7b818a" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
};

/** 드럼 세트: 베이스 드럼(앞), 탐, 스네어, 하이햇, 심벌. 폭 190, 높이 104 */
export const Drums: React.FC = () => (
  <g>
    {/* 바닥 그늘 두 겹(빛이 왼쪽 위라 오른쪽 아래로) */}
    <ellipse cx={104} cy={106} rx={96} ry={9} fill={INK} opacity={0.16} filter="url(#sh-soft)" />
    <ellipse cx={100} cy={103} rx={46} ry={4} fill={INK} opacity={0.34} filter="url(#sh-contact)" />
    {/* 심벌·하이햇 스탠드 */}
    <path d="M160 26 L160 100 M150 100 L170 100 M28 46 L28 100 M20 100 L36 100" stroke="#555b64" strokeWidth={3} strokeLinecap="round" />
    <ellipse cx={160} cy={24} rx={27} ry={6} fill="#e3c66a" stroke={INK} strokeWidth={2.5} />
    <ellipse cx={156} cy={22} rx={10} ry={2} fill="#f6e2a2" />
    <ellipse cx={28} cy={44} rx={20} ry={5} fill="#e3c66a" stroke={INK} strokeWidth={2.5} />
    <ellipse cx={28} cy={50} rx={20} ry={5} fill="#d2b14f" stroke={INK} strokeWidth={2.5} />
    {/* 스네어 */}
    <path d="M28 70 L28 100" stroke="#555b64" strokeWidth={3} />
    <rect x={8} y={60} width={40} height={16} rx={4} fill="#dfe3e8" stroke={INK} strokeWidth={2.5} />
    <ellipse cx={28} cy={60} rx={20} ry={5} fill="#fff" stroke={INK} strokeWidth={2.5} />
    {/* 베이스 드럼 */}
    <circle cx={96} cy={66} r={37} fill="#c94f43" stroke={INK} strokeWidth={3} />
    <circle cx={96} cy={66} r={30} fill="#f4f1ea" stroke="#555b64" strokeWidth={2.5} />
    <path d="M122 54 A30 30 0 0 1 84 94 A34 34 0 0 0 122 54 Z" fill="#d9d3c6" />
    <path d="M131 62 A37 37 0 0 1 92 103" fill="none" stroke="#8e3128" strokeWidth={6} />
    <circle cx={96} cy={66} r={11} fill="#e4ded2" />
    <path d="M70 100 L62 104 M122 100 L130 104" stroke="#555b64" strokeWidth={3} strokeLinecap="round" />
    {/* 탐: 베이스 드럼 위 */}
    <rect x={80} y={14} width={34} height={18} rx={4} fill="#c94f43" stroke={INK} strokeWidth={2.5} />
    <ellipse cx={97} cy={14} rx={17} ry={5} fill="#fff" stroke={INK} strokeWidth={2.5} />
    <path d="M97 32 L97 30" stroke={INK} strokeWidth={3} />
  </g>
);

/** 기타(줄 6개, 짧은 넥) 또는 베이스(줄 4개, 긴 넥). 폭 100, 높이 104. 세워 둔 모습 */
export const Guitar: React.FC<{bass?: boolean}> = ({bass}) => {
  const body = bass ? '#3a3f47' : '#d98a3d';
  const bodyHi = bass ? '#555b64' : '#efb26a';
  const neckTop = bass ? 2 : 12;
  const pegs = bass ? 2 : 3;
  return (
    <g>
      {/* 넥과 머리 */}
      <rect x={45} y={neckTop + 14} width={10} height={64 - neckTop} fill="#b58450" stroke={INK} strokeWidth={2.2} />
      <path d={`M42 ${neckTop + 16} L42 ${neckTop + 2} Q50 ${neckTop - 4} 58 ${neckTop + 2} L58 ${neckTop + 16} Z`} fill="#2b2f35" stroke={INK} strokeWidth={2.2} />
      {Array.from({length: pegs}).map((_, i) => (
        <React.Fragment key={i}>
          <circle cx={38} cy={neckTop + 5 + i * 4.5} r={2.6} fill="#c9ced6" stroke={INK} strokeWidth={1.2} />
          <circle cx={62} cy={neckTop + 5 + i * 4.5} r={2.6} fill="#c9ced6" stroke={INK} strokeWidth={1.2} />
        </React.Fragment>
      ))}
      {/* 바닥 그늘 두 겹 */}
      <ellipse cx={56} cy={106} rx={34} ry={6} fill={INK} opacity={0.16} filter="url(#sh-soft)" />
      <ellipse cx={53} cy={104} rx={20} ry={3} fill={INK} opacity={0.34} filter="url(#sh-contact)" />
      {/* 몸통 */}
      <path
        d="M50 64 C38 60 26 62 26 74 C26 82 30 84 28 90 C24 98 30 104 50 104 C70 104 76 98 72 90 C70 84 74 82 74 74 C74 62 62 60 50 64 Z"
        fill={body}
        stroke={INK}
        strokeWidth={2.6}
      />
      <path d="M66 74 C70 84 66 92 72 96 C66 102 58 102 50 102" fill="none" stroke={bass ? '#25292e' : '#a8642a'} strokeWidth={5} strokeLinecap="round" />
      <path d="M34 72 C34 66 42 66 46 68" fill="none" stroke={bodyHi} strokeWidth={4} strokeLinecap="round" />
      {bass ? null : <path d="M52 70 C64 70 68 78 64 86 L54 92 Z" fill="#f4f1ea" stroke={INK} strokeWidth={1.6} />}
      <rect x={42} y={78} width={16} height={5} rx={1.5} fill="#1c1f23" />
      <rect x={42} y={90} width={16} height={4} rx={1.5} fill="#8a9099" />
      {/* 줄 */}
      {Array.from({length: bass ? 4 : 6}).map((_, i, a) => {
        const x = 46.5 + (7 * i) / (a.length - 1);
        return <line key={i} x1={x} y1={neckTop + 14} x2={x} y2={92} stroke="#e6e8eb" strokeWidth={0.9} />;
      })}
    </g>
  );
};

/** 마이크 스탠드: 세발 받침, 기둥, 비스듬한 마이크. 폭 70, 높이 124 */
export const MicStand: React.FC<{on: number}> = ({on}) => (
  <g>
    <ellipse cx={40} cy={126} rx={30} ry={6} fill={INK} opacity={0.16} filter="url(#sh-soft)" />
    <ellipse cx={38} cy={124} rx={22} ry={3} fill={INK} opacity={0.34} filter="url(#sh-contact)" />
    <path d="M35 40 L35 112 M35 112 L14 124 M35 112 L56 124 M35 112 L35 124" stroke="#3a3d42" strokeWidth={4} strokeLinecap="round" />
    <path d="M35 40 L35 30" stroke="#3a3d42" strokeWidth={4} />
    <circle cx={35} cy={44} r={4} fill="#555b64" />
    {/* 마이크: 손잡이 + 그물 머리 */}
    <g transform="rotate(-28 35 30)">
      <path d="M31 30 L33 4 L41 4 L43 30 Z" fill="#2b2f35" stroke={INK} strokeWidth={2.2} />
      <circle cx={37} cy={-6} r={12} fill="#9aa0a8" stroke={INK} strokeWidth={2.4} />
      <path d="M27 -10 L47 -10 M26 -4 L48 -4 M31 -15 L31 3 M37 -18 L37 6 M43 -15 L43 3" stroke="#6b7179" strokeWidth={1.4} />
      <circle cx={33} cy={-10} r={3} fill="#d8dce1" />
      <circle cx={37} cy={17} r={3.4} fill={on > 0.5 ? '#14c476' : '#555b64'} stroke={INK} strokeWidth={1.2} />
    </g>
  </g>
);
