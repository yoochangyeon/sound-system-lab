import React from 'react';
import {Floor, INK, GRN, RED, YEL, LBL} from '../15-phantom-power-48v/Draw';

// 20 물건 그림. 좌표는 1080×1920 화면 좌표. 빛은 왼쪽 위 하나(스킬 video-screen-rules 5절):
// 면 밝기 셋(윗면 밝게 · 앞면 · 오른쪽 · 아랫단 어둡게), 둥근 손잡이는 두 톤 + 빛 맺힘, 바닥 그늘 두 겹(Floor), 떠 있는 것은 #sh-lift.
// 울림 꼬리 · 시간축 · 세로선은 판에 그려진 것이라 그늘을 주지 않는다. sh=false면 그늘을 빼고 그린다(커버, 스킬 video-thumbnail).
export {INK, GRN, RED, YEL, LBL};
export const GRN_EDGE = '#0b7a4a';

/** 그림 정의: 꼬리 띠 · 손잡이 두 톤 · 흐린 글자 */
export const ICONS = `
<linearGradient id="e20-tail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffbe1a" stop-opacity="0.88"/><stop offset="0.55" stop-color="#ffbe1a" stop-opacity="0.42"/><stop offset="1" stop-color="#ffbe1a" stop-opacity="0"/></linearGradient>
<linearGradient id="e20-knob" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c535b"/><stop offset="0.48" stop-color="#4c535b"/><stop offset="0.48" stop-color="#1f2226"/><stop offset="1" stop-color="#1f2226"/></linearGradient>
<linearGradient id="e20-cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a717a"/><stop offset="1" stop-color="#2a2e33"/></linearGradient>
<filter id="e20-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>`;

/** 손잡이 각도(도, 0 = 위): 눈금 0~100 ms를 −135°~+135°에 편다(숫자는 찍지 않는다) */
export const knobDeg = (ms: number) => -135 + 2.7 * ms;
const pol = (cx: number, cy: number, r: number, deg: number): [number, number] => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)];
const arcD = (cx: number, cy: number, r: number, a: number, b: number) => {
  const [x0, y0] = pol(cx, cy, r, a);
  const [x1, y1] = pol(cx, cy, r, b);
  return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
};

/** PRE-DELAY 손잡이: 둘레 눈금(판에 인쇄) + 20~30 ms 초록 호 + 검은 둥근 손잡이(위 밝고 아래 어두운 두 톤, 왼쪽 위 빛 맺힘) + 흰 표시줄 */
export const Knob: React.FC<{cx: number; cy: number; r: number; ms: number; arc?: number; ring?: number; press?: boolean; label?: boolean; sh?: boolean; tick?: string}> = ({cx, cy, r, ms, arc = 0, ring = 0, press, label = true, sh = true, tick = INK}) => {
  const deg = knobDeg(ms);
  const [px0, py0] = pol(cx, cy, r * 0.22, deg);
  const [px1, py1] = pol(cx, cy, r * 0.86, deg);
  const sw = Math.max(3, r * 0.045);
  return (
    <g>
      {[...Array(11)].map((_, i) => {
        const a = -135 + 27 * i;
        const [x0, y0] = pol(cx, cy, r * 1.16, a);
        const [x1, y1] = pol(cx, cy, r * (i % 5 === 0 ? 1.4 : 1.32), a);
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={tick} strokeWidth={sw * 1.1} strokeLinecap="round" />;
      })}
      {arc > 0 ? <path d={arcD(cx, cy, r * 1.26, knobDeg(20), knobDeg(30))} fill="none" stroke={GRN} strokeWidth={r * 0.2} strokeLinecap="round" opacity={arc} /> : null}
      {sh ? <Floor x={cx} y={cy + r * 0.92} w={r * 2} h={r * 0.12} /> : null}
      <g filter={sh ? (press ? 'url(#sh-press)' : 'url(#sh-lift)') : undefined}>
        <circle cx={cx} cy={cy} r={r} fill="url(#e20-knob)" stroke={INK} strokeWidth={sw} />
        <circle cx={cx} cy={cy} r={r * 0.74} fill="url(#e20-cap)" stroke={INK} strokeWidth={sw * 0.7} />
        <ellipse cx={cx - r * 0.38} cy={cy - r * 0.42} rx={r * 0.2} ry={r * 0.1} fill="#fff" opacity={0.5} transform={`rotate(-38 ${cx - r * 0.38} ${cy - r * 0.42})`} />
        <line x1={px0} y1={py0} x2={px1} y2={py1} stroke="#fff" strokeWidth={r * 0.11} strokeLinecap="round" />
      </g>
      {ring > 0 ? <circle cx={cx} cy={cy} r={r * 1.55} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={ring} /> : null}
      {label ? (
        <text x={cx} y={cy + r * 1.62 + Math.max(28, r * 0.36)} fontSize={Math.max(28, r * 0.36)} fontWeight={800} fill={INK} textAnchor="middle" letterSpacing="0.02em">
          PRE-DELAY
        </text>
      ) : null}
    </g>
  );
};

/** 눈금창(파인 칸: 안쪽 위를 어둡게, 아래 테두리를 밝게) + 노란 숫자 */
export const Readout: React.FC<{x: number; y: number; w: number; h: number; ms: number; blink?: number; size?: number}> = ({x, y, w, h, ms, blink = 0, size = 54}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={18} fill="#15171a" />
    <rect x={x + 4} y={y + 4} width={w - 8} height={10} rx={5} fill="#000" opacity={0.45} />
    <path d={`M${x + 18} ${y + h - 1.5} L${x + w - 18} ${y + h - 1.5}`} stroke="#c9ced5" strokeWidth={3} strokeLinecap="round" />
    {blink > 0 ? <rect x={x} y={y} width={w} height={h} rx={18} fill="none" stroke={YEL} strokeWidth={7} opacity={blink} /> : null}
    <text x={x + w / 2} y={y + h / 2 + size * 0.36} fontSize={size} fontWeight={800} fill={YEL} textAnchor="middle">
      {Math.round(ms)} ms
    </text>
  </g>
);

/** 가사 음절 칸(원래 목소리): 초록 테두리, 면 밝기 셋 + 윗 테두리 안쪽 빛줄. blur = 글자가 흐린 정도(0~1) */
export const Syl: React.FC<{x: number; y: number; w: number; h: number; ch: string; blur?: number; red?: number; sh?: boolean; size?: number; face?: string}> = ({x, y, w, h, ch, blur = 0, red = 0, sh = true, size = 84, face = '#f6faf7'}) => (
  <g>
    {sh ? <Floor x={x + w / 2} y={y + h} w={w} h={12} /> : null}
    <rect x={x} y={y} width={w} height={h} rx={18} fill={face} />
    <rect x={x + 3} y={y + 3} width={w - 6} height={h * 0.13} rx={15} fill="#ffffff" />
    <rect x={x + w - 14} y={y + 14} width={11} height={h - 28} fill="#dce9e1" />
    <rect x={x + 3} y={y + h * 0.88} width={w - 6} height={h * 0.12 - 3} rx={14} fill="#cfe2d6" />
    <rect x={x + 10} y={y + 7} width={w - 20} height={5} rx={2.5} fill="#fff" />
    <rect x={x} y={y} width={w} height={h} rx={18} fill="none" stroke={GRN_EDGE} strokeWidth={5} />
    {red > 0 ? <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} rx={24} fill="none" stroke={RED} strokeWidth={9} opacity={red} /> : null}
    <SylText x={x + w / 2} y={y + h / 2 + size * 0.36} ch={ch} blur={blur} size={size} />
  </g>
);
/** 음절 글자만(꼬리 위에 다시 얹는다). 흐림은 또렷한 글자와 번진 글자를 섞어서 낸다 */
export const SylText: React.FC<{x: number; y: number; ch: string; blur: number; size: number}> = ({x, y, ch, blur, size}) => (
  <g fontSize={size} fontWeight={900} textAnchor="middle">
    {blur < 1 ? (
      <text x={x} y={y} fill={INK} opacity={1 - blur}>
        {ch}
      </text>
    ) : null}
    {blur > 0 ? (
      <text x={x} y={y} fill={INK} opacity={0.5 * blur} filter="url(#e20-blur)">
        {ch}
      </text>
    ) : null}
  </g>
);

/** 울림 꼬리: 왼쪽(시작)이 짙고 오른쪽으로 옅어지는 노란 띠. 판에 그려진 것이라 그늘이 없다. grow = 자란 정도(0~1) */
export const Tail: React.FC<{x: number; y: number; w: number; h: number; grow?: number}> = ({x, y, w, h, grow = 1}) => {
  if (grow <= 0) return null;
  const ww = Math.max(h / 2 + 1, w * grow);
  return <path d={`M${x} ${y} L${x + ww - h / 2} ${y} A${h / 2} ${h / 2} 0 0 1 ${x + ww - h / 2} ${y + h} L${x} ${y + h} Z`} fill="url(#e20-tail)" opacity={Math.min(1, grow * 1.4)} />;
};

/** 보컬 마이크(공 모양 망 + 손잡이), 망이 왼쪽 위를 본다. 그늘은 돌리지 않은 바깥 층에 건다 */
export const VocalMic: React.FC<{x: number; y: number; sc?: number}> = ({x, y, sc = 1}) => (
  <g filter="url(#sh-lift)">
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      {/* 손잡이: 원통 세 띠 + 세로 빛줄기. (0,0) = 망 가운데, 손잡이는 오른쪽 아래로 */}
      <path d="M22 30 L92 118 L76 132 L4 46 Z" fill="#2b2f34" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M18 34 L86 120 L80 125 L12 40 Z" fill="#555c64" />
      <path d="M16 38 L82 122" stroke="#9aa1a9" strokeWidth={3} strokeLinecap="round" />
      <circle cx={0} cy={0} r={48} fill="#c3c9d0" stroke={INK} strokeWidth={3} />
      {[-36, -24, -12, 0, 12, 24, 36].map((o) => (
        <g key={o} stroke="#7d858f" strokeWidth={2}>
          <line x1={o - 30} y1={-40} x2={o + 30} y2={40} />
          <line x1={o + 30} y1={-40} x2={o - 30} y2={40} />
        </g>
      ))}
      <path d="M34 -34 A48 48 0 0 1 -34 34 A70 70 0 0 0 34 -34 Z" fill={INK} opacity={0.25} />
      <ellipse cx={-20} cy={-24} rx={14} ry={7} fill="#fff" opacity={0.6} transform="rotate(-38 -20 -24)" />
      <circle cx={0} cy={0} r={48} fill="none" stroke={INK} strokeWidth={3} />
    </g>
  </g>
);

/** 판 위 상자(채널 · 리버브 칸): 면 밝기 셋 + 바닥 그늘 두 겹 */
export const Box: React.FC<{x: number; y: number; w: number; h: number; fill?: string; edge?: string; glow?: number; children?: React.ReactNode}> = ({x, y, w, h, fill = '#f4f6f8', edge = INK, glow = 0, children}) => (
  <g>
    <Floor x={x + w / 2} y={y + h} w={w} h={14} />
    <rect x={x} y={y} width={w} height={h} rx={22} fill={fill} />
    <rect x={x + 3} y={y + 3} width={w - 6} height={Math.min(30, h * 0.14)} rx={19} fill="#ffffff" />
    <rect x={x + w - 15} y={y + 16} width={12} height={h - 32} fill="#000" opacity={0.06} />
    <rect x={x + 3} y={y + h - 22} width={w - 6} height={19} rx={16} fill="#000" opacity={0.08} />
    <rect x={x + 12} y={y + 7} width={w - 24} height={5} rx={2.5} fill="#fff" />
    <rect x={x} y={y} width={w} height={h} rx={22} fill="none" stroke={edge} strokeWidth={4} />
    {glow > 0 ? <rect x={x - 9} y={y - 9} width={w + 18} height={h + 18} rx={30} fill="none" stroke={YEL} strokeWidth={9} opacity={glow} /> : null}
    {children}
  </g>
);

/** 터지는 표시: 소리가 나는 물건(메인 스피커)에만 쓴다. 진동판 가운데에서 바깥으로 짧은 노란 선 */
export const Burst: React.FC<{cx: number; cy: number; u: number}> = ({cx, cy, u}) => {
  if (u <= 0 || u >= 1) return null;
  const r0 = 70 + 50 * u;
  const op = Math.sin(Math.PI * u);
  return (
    <g opacity={op}>
      {[...Array(10)].map((_, i) => {
        const a = (i * Math.PI * 2) / 10 - Math.PI / 2;
        const p0 = [cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)];
        const p1 = [cx + (r0 + 38) * Math.cos(a), cy + (r0 + 38) * Math.sin(a)];
        return (
          <g key={i}>
            <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={INK} strokeWidth={16} strokeLinecap="round" />
            <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={YEL} strokeWidth={9} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

/** 틈 괄호: 음절 시작(x0)과 울림 시작(x1) 사이, 위에 「틈」 */
export const Bracket: React.FC<{x0: number; x1: number; y: number; sc?: number; color?: string; textFill?: string; size?: number}> = ({x0, x1, y, sc = 1, color = '#e0a000', textFill = INK, size = 36}) =>
  sc <= 0 || x1 - x0 < 6 ? null : (
    <g opacity={Math.min(1, sc)}>
      <path d={`M${x0} ${y + 18} L${x0} ${y} L${x1} ${y} L${x1} ${y + 18}`} fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
      <text x={(x0 + x1) / 2} y={y - 14} fontSize={size} fontWeight={900} fill={textFill} textAnchor="middle">
        틈
      </text>
    </g>
  );
