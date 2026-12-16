import React from 'react';
import {biquadResponseDb} from '../../../../../src/audio/dsp/biquad';
import {Floor, INK, GRN, RED, YEL, LBL} from '../15-phantom-power-48v/Draw';

// 24 2D 그림 다섯. 좌표는 1080×1920 화면 좌표(흰 판 x 60~1020, y 400~1280, 오른쪽 버튼 기둥 x 960~ 에는 글자를 두지 않는다).
//  S 디에서 조작부(보컬 마이크 → 먹색 콘솔 칸: ON · FREQUENCY · THRESHOLD · GR 미터)
//  B 목소리 지도(먹색 화면, 칸 둘: 2~4k 노랑 · 6~9k 빨강) · B2 높은 쪽 확대(목소리 둘)
//  C 노래 한 줄(아 · 스 · 아 · 츠 · 아, 노란 층, 빨간 끝, GR 띠) · E 보컬 채널 EQ(먹색 콘솔 칸, EQ 화면, LOW · MID · HIGH)
// 콘솔 조작부는 특정 기종이 아닌 일반 그림이다(기획서 「확인할 것」 1). 빛은 왼쪽 위 하나(스킬 video-screen-rules 5절).
export {INK, GRN, RED, YEL, LBL};

export const ICONS = `
<linearGradient id="e24-slab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#40464d"/><stop offset="0.1" stop-color="#33383e"/><stop offset="1" stop-color="#24282c"/></linearGradient>
<linearGradient id="e24-knob" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a616a"/><stop offset="0.5" stop-color="#5a616a"/><stop offset="0.5" stop-color="#1c1f23"/><stop offset="1" stop-color="#1c1f23"/></linearGradient>
<linearGradient id="e24-cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a828c"/><stop offset="1" stop-color="#2a2e33"/></linearGradient>
<linearGradient id="e24-on" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fe0a0"/><stop offset="1" stop-color="#10a862"/></linearGradient>
<linearGradient id="e24-off" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6169"/><stop offset="1" stop-color="#3a3f45"/></linearGradient>
<filter id="e24-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="e24-blur" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="3.2"/></filter>`;

const pol = (cx: number, cy: number, r: number, deg: number): [number, number] => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)];
/** 손잡이 값 0~100 → 각도(−135°~+135°) */
export const kDeg = (v: number) => -135 + 2.7 * v;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 딱지(떠 있는 것). 글자 수로 폭을 정한다. (x, y) = 왼쪽 위 */
export const Tag: React.FC<{x: number; y: number; s: string; kind?: 'ink' | 'red' | 'yellow' | 'white' | 'gray' | 'green'; size?: number; sc?: number; op?: number}> = ({x, y, s, kind = 'ink', size = 36, sc = 1, op = 1}) => {
  if (sc <= 0 || op <= 0) return null;
  const w = tagW(s, size);
  const h = size + 28;
  const [bg, fg, edge] = {ink: [INK, '#fff', null], red: [RED, '#fff', null], yellow: [YEL, INK, null], white: ['#fff', INK, INK], gray: ['#f1f2f4', '#8a9099', '#c3c8ce'], green: ['#0a7548', '#fff', null]}[kind];
  return (
    <g filter="url(#sh-lift)" opacity={op} transform={`translate(${x + w / 2} ${y + h / 2}) scale(${sc})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg as string} stroke={edge ?? undefined} strokeWidth={edge ? 4 : 0} />
      <text y={size * 0.36} fontSize={size} fontWeight={800} fill={fg as string} textAnchor="middle">
        {s}
      </text>
    </g>
  );
};
export const tagW = (s: string, size: number) => [...s].reduce((a, ch) => a + (ch === ' ' ? size * 0.3 : ch.charCodeAt(0) > 255 ? size * 0.98 : size * 0.6), 0) + 48;

/** 말풍선 딱지(꼬리가 왼쪽 아래). (x, y) = 몸통 왼쪽 위 */
export const Burst: React.FC<{x: number; y: number; s: string; color?: string; fg?: string; size?: number; sc?: number; edge?: string}> = ({x, y, s, color = RED, fg = '#fff', size = 52, sc = 1, edge = INK}) => {
  if (sc <= 0) return null;
  const w = tagW(s, size) - 8;
  const h = size + 30;
  return (
    <g filter="url(#sh-lift)" transform={`translate(${x} ${y + h}) scale(${sc}) translate(${-x} ${-(y + h)})`}>
      <path d={`M${x + 20} ${y} h${w - 40} a20 20 0 0 1 20 20 v${h - 40} a20 20 0 0 1 -20 20 h${-(w - 76)} l-30 30 l4 -30 h-14 a20 20 0 0 1 -20 -20 v${-(h - 40)} a20 20 0 0 1 20 -20z`} fill={color} stroke={edge} strokeWidth={4} strokeLinejoin="round" />
      <text x={x + w / 2} y={y + h / 2 + size * 0.36} fontSize={size} fontWeight={900} fill={fg} textAnchor="middle">
        {s}
      </text>
    </g>
  );
};

/** 번호(노란 원) */
export const Badge: React.FC<{x: number; y: number; n: number; sc?: number}> = ({x, y, n, sc = 1}) =>
  sc <= 0 ? null : (
    <g filter="url(#sh-lift)" transform={`translate(${x} ${y}) scale(${sc})`}>
      <circle r={34} fill={YEL} stroke={INK} strokeWidth={4} />
      <text y={14} fontSize={40} fontWeight={900} fill={INK} textAnchor="middle">
        {n}
      </text>
    </g>
  );

/** 초록 체크 */
export const Check: React.FC<{x: number; y: number; sc?: number}> = ({x, y, sc = 1}) =>
  sc <= 0 ? null : (
    <g filter="url(#sh-lift)" transform={`translate(${x} ${y}) scale(${sc})`}>
      <circle r={36} fill="#0a7548" stroke="#fff" strokeWidth={4} />
      <path d="M-16 0 L-4 13 L18 -12" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

// ════════ 먹색 콘솔 칸(S · E가 같이 쓴다) ════════

/** 먹색 콘솔 윗면 한 칸: 면 밝기 셋(윗 테 밝게 · 판 · 아래 테 어둡게) + 바닥 그늘. 머리 줄에 채널 이름과 칸 이름 */
const Slab: React.FC<{x: number; y: number; w: number; h: number; ch: string; name: string}> = ({x, y, w, h, ch, name}) => (
  <g>
    <Floor x={x + w / 2} y={y + h - 4} w={w} h={16} />
    <rect x={x} y={y} width={w} height={h} rx={30} fill="url(#e24-slab)" stroke={INK} strokeWidth={4} />
    <path d={`M${x + 30} ${y + 3} H${x + w - 30}`} stroke="#6b737c" strokeWidth={4} strokeLinecap="round" />
    <path d={`M${x + 24} ${y + h - 4} H${x + w - 24}`} stroke="#16191c" strokeWidth={5} strokeLinecap="round" />
    <text x={x + 34} y={y + 53} fontSize={32} fontWeight={900} fill="#eef1f4" letterSpacing="0.05em">
      {ch}
    </text>
    <text x={x + w - 34} y={y + 52} fontSize={32} fontWeight={900} fill="#eef1f4" textAnchor="end" letterSpacing="0.05em">
      {name}
    </text>
    <line x1={x + 24} y1={y + 76} x2={x + w - 24} y2={y + 76} stroke="#4a5058" strokeWidth={3} />
  </g>
);

/** 먹색 판 위 손잡이: 판에 인쇄한 밝은 눈금 + 떠 있는 검은 손잡이(두 톤, 왼쪽 위 빛 맺힘) + 흰 표시줄. ring = 노란 점선 */
export const DKnob: React.FC<{cx: number; cy: number; r: number; v: number; label: string; sub?: string; op?: number; ring?: number; press?: boolean; size?: number}> = ({cx, cy, r, v, label, sub, op = 1, ring = 0, press, size = 30}) => {
  const deg = kDeg(v);
  const [a0, b0] = pol(cx, cy, r * 0.2, deg);
  const [a1, b1] = pol(cx, cy, r * 0.84, deg);
  return (
    <g opacity={op}>
      {[...Array(11)].map((_, i) => {
        const a = -135 + 27 * i;
        const [x0, y0] = pol(cx, cy, r * 1.14, a);
        const [x1, y1] = pol(cx, cy, r * (i % 5 === 0 ? 1.34 : 1.26), a);
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#aab1b9" strokeWidth={Math.max(3, r * 0.05)} strokeLinecap="round" />;
      })}
      <g filter={press ? 'url(#sh-press)' : 'url(#sh-lift)'}>
        <circle cx={cx} cy={cy} r={r} fill="url(#e24-knob)" stroke={INK} strokeWidth={4} />
        <circle cx={cx} cy={cy} r={r * 0.74} fill="url(#e24-cap)" stroke={INK} strokeWidth={3} />
        <ellipse cx={cx - r * 0.36} cy={cy - r * 0.42} rx={r * 0.2} ry={r * 0.1} fill="#fff" opacity={0.5} transform={`rotate(-38 ${cx - r * 0.36} ${cy - r * 0.42})`} />
        <line x1={a0} y1={b0} x2={a1} y2={b1} stroke="#fff" strokeWidth={Math.max(5, r * 0.11)} strokeLinecap="round" />
      </g>
      <text x={cx} y={cy + r * 1.34 + size + 10} fontSize={size} fontWeight={900} fill="#eef1f4" textAnchor="middle" letterSpacing="0.04em">
        {label}
      </text>
      {sub ? (
        <text x={cx} y={cy + r * 1.34 + size * 2 + 16} fontSize={size * 0.8} fontWeight={700} fill="#9aa1a9" textAnchor="middle">
          {sub}
        </text>
      ) : null}
      {ring > 0 ? <circle cx={cx} cy={cy} r={r * 1.55} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={ring} /> : null}
    </g>
  );
};


/** 보컬 마이크(공 모양 그물 머리 + 가늘어지는 손잡이 + 끝의 은색 단자, 로고 없음). (x, y) = 그물 가운데, r = 그물 반지름.
 *  손잡이는 a°(화면 기준, 오른쪽 아래)로 뻗고 그물은 반대쪽(왼쪽 위)을 본다. 빛은 왼쪽 위: 그물 왼쪽 위에 빛 맺힘, 손잡이 위 모서리에 빛줄 */
export const BigMic: React.FC<{x: number; y: number; r: number; a?: number; id: string}> = ({x, y, r, a = 50, id}) => {
  const L = r * 4.3;
  const b0 = r * 0.84;
  const w0 = r * 0.6;
  const w1 = r * 0.36;
  const mesh: React.ReactNode[] = [];
  for (let i = -16; i <= 16; i++) {
    const o = i * r * 0.13;
    mesh.push(<line key={'a' + i} x1={o - r * 1.2} y1={-r * 1.2} x2={o + r * 1.2} y2={r * 1.2} />);
    mesh.push(<line key={'b' + i} x1={o + r * 1.2} y1={-r * 1.2} x2={o - r * 1.2} y2={r * 1.2} />);
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <defs>
        <clipPath id={`${id}-ball`}>
          <circle r={r} />
        </clipPath>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b737c" />
          <stop offset="0.22" stopColor="#3c4249" />
          <stop offset="0.75" stopColor="#23272b" />
          <stop offset="1" stopColor="#16191c" />
        </linearGradient>
        <linearGradient id={`${id}-steel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f1f3f5" />
          <stop offset="0.5" stopColor="#aeb5bd" />
          <stop offset="1" stopColor="#6f7780" />
        </linearGradient>
        <radialGradient id={`${id}-grill`} cx="0.36" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#eef1f4" />
          <stop offset="0.6" stopColor="#b9c0c8" />
          <stop offset="1" stopColor="#7d858f" />
        </radialGradient>
      </defs>
      {/* 손잡이: 그물 밑에서 끝으로 가늘어진다 */}
      <path d={`M${b0} ${-w0} L${L - r * 0.34} ${-w1} Q${L - r * 0.26} 0 ${L - r * 0.34} ${w1} L${b0} ${w0} Z`} fill={`url(#${id}-body)`} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <path d={`M${b0 + r * 0.2} ${-w0 + r * 0.12} L${L - r * 0.5} ${-w1 + r * 0.08}`} stroke="#a7aeb6" strokeWidth={r * 0.06} strokeLinecap="round" opacity={0.8} />
      {/* 끝 단자(은색) */}
      <rect x={L - r * 0.36} y={-w1 * 1.02} width={r * 0.42} height={w1 * 2.04} rx={r * 0.08} fill={`url(#${id}-steel)`} stroke={INK} strokeWidth={3} />
      <line x1={L - r * 0.22} y1={-w1 * 0.95} x2={L - r * 0.22} y2={w1 * 0.95} stroke="#5d656e" strokeWidth={2} />
      {/* 그물 머리 */}
      <circle r={r} fill={`url(#${id}-grill)`} stroke={INK} strokeWidth={3.5} />
      <g clipPath={`url(#${id}-ball)`} stroke="#59616a" strokeWidth={Math.max(1.4, r * 0.028)} opacity={0.75}>
        {mesh}
      </g>
      {/* 그물 밑 테(은색 띠): 그물 안으로 잘라 둔다(밖으로 삐져나온 끝 조각이 보였다) */}
      <path d={`M${r * 0.5} ${-r * 0.86} Q${r * 0.98} 0 ${r * 0.5} ${r * 0.86}`} fill="none" stroke={`url(#${id}-steel)`} strokeWidth={r * 0.22} clipPath={`url(#${id}-ball)`} />
      <path d={`M${r * 0.46} ${-r * 0.88} Q${r * 0.9} 0 ${r * 0.46} ${r * 0.88}`} fill="none" stroke="#4c535b" strokeWidth={r * 0.07} />
      <path d={`M${r * 0.72} ${-r * 0.62} A${r} ${r} 0 0 1 ${-r * 0.2} ${r * 0.98} A${r * 1.25} ${r * 1.25} 0 0 0 ${r * 0.72} ${-r * 0.62} Z`} fill={INK} opacity={0.22} />
      <ellipse cx={-r * 0.38} cy={-r * 0.42} rx={r * 0.3} ry={r * 0.15} fill="#fff" opacity={0.7} transform={`rotate(-38 ${-r * 0.38} ${-r * 0.42})`} />
      <circle r={r} fill="none" stroke={INK} strokeWidth={3.5} />
    </g>
  );
};

// ════════ S 디에서 조작부 ════════

export const S_MIC: [number, number] = [190, 640]; // 마이크 그물 가운데(3D 가로 이어지는 자리)
export const S_MIC_R = 60;
export const S_KNOB: [number, number] = [590, 965]; // THRESHOLD
export const S_KNOB_R = 108;
export const S_GR = {x: 818, y0: 640, w: 74, cell: 56, gap: 8, n: 8};
export const S_RING: [number, number] = [668, 845]; // 3D 다의 고리가 이 자리에서 S로 커진다(칸 가운데)
const S_SLAB = {x: 396, y: 452, w: 548, h: 788};

export type SState = {
  on: number; // ON 불(0~1)
  gr: number; // GR 미터 켜진 칸(0~8, 소수는 맨 아래 칸이 흐리게)
  thr: number; // THRESHOLD 값(0~100)
  syl: {s: string; kind: 'red' | 'gray'; sc: number} | null; // 마이크 옆 말풍선
  top: number; // 빨간 딱지 「스 · 츠가 귀를 찔러요」(크기)
  tag: {s: string; kind: 'yellow' | 'ink' | 'red'; sc: number} | null; // 판 아래쪽 딱지
  finger: {press: boolean; op: number} | null;
  grRing: number;
  badges: {n: number; x: number; y: number; sc: number}[];
  check: number;
  labOp?: number; // 「보컬 마이크」(카메라가 당기면 숨긴다)
};

/** GR 미터: 세로 8칸, 위에서부터 켜진다(누르는 양). 켜진 칸은 노란 불(빛 번짐), 꺼진 칸은 판에 파인 칸 */
export const GRMeter: React.FC<{x: number; y0: number; w: number; cell: number; gap: number; n: number; v: number; ring?: number}> = ({x, y0, w, cell, gap, n, v, ring = 0}) => (
  <g>
    <rect x={x - 14} y={y0 - 14} width={w + 28} height={n * (cell + gap) - gap + 28} rx={18} fill="#16191c" stroke="#0e1012" strokeWidth={3} />
    {[...Array(n)].map((_, i) => {
      const lit = clamp01(v - i);
      const y = y0 + i * (cell + gap);
      return (
        <g key={i}>
          <rect x={x} y={y} width={w} height={cell} rx={8} fill="#2c3136" />
          <rect x={x + 3} y={y + 3} width={w - 6} height={8} rx={4} fill="#000" opacity={0.35} />
          {lit > 0 ? (
            <g opacity={lit}>
              <rect x={x - 6} y={y - 6} width={w + 12} height={cell + 12} rx={12} fill={YEL} opacity={0.55} filter="url(#e24-glow)" />
              <rect x={x} y={y} width={w} height={cell} rx={8} fill={YEL} />
              <rect x={x + 8} y={y + 6} width={w - 16} height={10} rx={5} fill="#fff" opacity={0.55} />
            </g>
          ) : null}
        </g>
      );
    })}
    {ring > 0 ? <rect x={x - 30} y={y0 - 30} width={w + 60} height={n * (cell + gap) - gap + 60} rx={26} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={ring} /> : null}
  </g>
);

export const PicS: React.FC<{s: SState; cover?: boolean}> = ({s, cover}) => {
  const {x, y, w, h} = S_SLAB;
  const g = S_GR;
  const [kx, ky] = S_KNOB;
  const fd = kDeg(s.thr);
  const [fx, fy] = pol(kx, ky, S_KNOB_R * 0.62, fd);
  return (
    <g>
      {/* 마이크와 줄 */}
      <path d={`M${S_MIC[0] + 160} ${S_MIC[1] + 196} C${S_MIC[0] + 200} ${S_MIC[1] + 300}, ${x - 70} ${y + 520}, ${x} ${y + 540}`} fill="none" stroke="#3a3f45" strokeWidth={14} strokeLinecap="round" />
      <rect x={x - 16} y={y + 520} width={22} height={40} rx={6} fill="#8d959f" stroke={INK} strokeWidth={3} />
      {cover ? null : <Floor x={S_MIC[0] + 150} y={S_MIC[1] + 250} w={200} h={10} />}
      <g filter={cover ? undefined : 'url(#sh-lift)'}>
        <BigMic x={S_MIC[0]} y={S_MIC[1]} r={S_MIC_R} id={cover ? 'e24cvmic' : 'e24smic'} />
      </g>
      {cover ? null : (
        <text x={S_MIC[0] + 40} y={S_MIC[1] + 330} fontSize={30} fontWeight={800} fill={LBL} textAnchor="middle" opacity={s.labOp ?? 1}>
          보컬 마이크
        </text>
      )}
      {/* 콘솔 칸 */}
      <Slab x={x} y={y} w={w} h={h} ch="VOCAL 1" name="DE-ESSER" />
      {/* ON 단추: 켜지면 단추 면이 초록 불 */}
      <g filter="url(#sh-lift)">
        <rect x={x + 34} y={y + 112} width={156} height={96} rx={18} fill={s.on > 0.5 ? 'url(#e24-on)' : 'url(#e24-off)'} stroke={INK} strokeWidth={4} />
        {s.on > 0 ? <rect x={x + 26} y={y + 104} width={172} height={112} rx={24} fill={GRN} opacity={0.35 * s.on} filter="url(#e24-glow)" /> : null}
        <rect x={x + 46} y={y + 120} width={132} height={14} rx={7} fill="#fff" opacity={0.3} />
        <text x={x + 112} y={y + 174} fontSize={40} fontWeight={900} fill={s.on > 0.5 ? INK : '#c9ced5'} textAnchor="middle">
          ON
        </text>
      </g>
      {/* FREQUENCY: 이 편에서는 만지지 않아 옅게 둔다 */}
      <DKnob cx={x + 300} cy={y + 156} r={40} v={62} label="FREQUENCY" sub="6~9k" op={0.42} size={22} />
      {/* THRESHOLD */}
      <DKnob cx={kx} cy={ky} r={S_KNOB_R} v={s.thr} label="THRESHOLD" press={!!s.finger?.press} />
      {/* GR 미터 */}
      <text x={g.x + g.w / 2} y={g.y0 - 30} fontSize={32} fontWeight={900} fill="#eef1f4" textAnchor="middle">
        GR
      </text>
      <GRMeter x={g.x} y0={g.y0 + 6} w={g.w} cell={g.cell} gap={g.gap} n={g.n} v={s.gr} ring={s.grRing} />
      {/* 손가락: THRESHOLD 표시줄 끝을 눌러 돌린다 */}
      {s.finger ? <Hand x={fx} y={fy} ang={-118} press={s.finger.press} op={s.finger.op} /> : null}
      {/* 마이크 옆 말풍선 */}
      {s.syl ? <Burst x={S_MIC[0] + 24} y={S_MIC[1] - 172} s={s.syl.s} color={s.syl.kind === 'red' ? RED : '#f1f2f4'} fg={s.syl.kind === 'red' ? '#fff' : '#7d858f'} edge={s.syl.kind === 'red' ? INK : '#b8bec5'} sc={s.syl.sc} /> : null}
      {s.badges.map((b) => (
        <Badge key={b.n} x={b.x} y={b.y} n={b.n} sc={b.sc} />
      ))}
      <Check x={g.x - 60} y={y + h - 60} sc={s.check} />
      <Tag x={96} y={1168} s="스 · 츠가 귀를 찔러요" kind="red" size={36} sc={s.top} />
      {s.tag ? <Tag x={96} y={1168} s={s.tag.s} kind={s.tag.kind} size={36} sc={s.tag.sc} /> : null}
    </g>
  );
};

// ── 손가락(15편 Finger를 0.62배로) ──
const SK = {base: '#f5c9ad', shade: '#dc9f82', line: '#7a4636'};
export const Hand: React.FC<{x: number; y: number; ang?: number; press?: boolean; op?: number; k?: number}> = ({x, y, ang = -90, press, op = 1, k = 0.62}) =>
  op <= 0 ? null : (
    <g opacity={op} filter={press ? 'url(#sh-press)' : 'url(#sh-lift)'}>
      <g transform={`translate(${x} ${y}) scale(${k}) rotate(${ang + 90})`}>
        <path d="M-26 0 Q-26 -30 0 -30 Q26 -30 26 0 L26 150 L-26 150 Z" fill={SK.base} stroke={SK.line} strokeWidth={4} />
        <path d="M-14 -18 Q0 -26 14 -18" fill="none" stroke={SK.shade} strokeWidth={4} />
        <path d="M-40 150 L-40 240 Q-40 270 -10 270 L40 270 Q60 270 60 240 L60 160 Q60 140 40 140 L26 140" fill={SK.base} stroke={SK.line} strokeWidth={4} />
      </g>
    </g>
  );

// ════════ B 목소리 지도 · B2 높은 쪽 확대 ════════

const gauss = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));
/** 목소리 덩어리 높이(px): 낮은 쪽 몸통 + 2~4k 언덕 + 스 · 츠 봉우리(16편 hill과 같은 꼴, 설명용) */
const voiceH = (f: number, ss: number) => {
  const lf = Math.log10(f);
  let v = 230 * gauss(lf, 2.5, 0.42) + 120 * gauss(lf, 3.42, 0.25) + ss * 95 * gauss(lf, 3.88, 0.1);
  if (f < 90) v *= Math.max(0, (f - 60) / 30);
  return v;
};

export type MapState = {
  lo: number;
  hi: number;
  yel: number; // 2~4k 칸 불
  red: number; // 6~9k 칸 불
  dot: number; // S에서 이어받은 작은 빨간 점(지도 오른쪽 끝)
  eq: {g: number; q: number} | null; // 좁은 깎기(dB, Q)
  knobs: {q: number; g: number; ring: number; op: number} | null;
  tags: {s: string; kind: 'yellow' | 'red' | 'ink'; x: number; y: number; sc: number; size?: number; cx?: number}[]; // cx가 있으면 그 칸 가운데 아래에 두고 짧은 선으로 칸에 잇는다
  head: string;
  edge?: number; // B2: 「언저리」에서 빨간 칸 둘레로 퍼지는 점선(0~1)
  headOp?: number; // 카메라가 당기면 판 끝에 걸리는 머리 글자를 숨긴다
  // B2 전용: 목소리 둘
  voices?: {f: number; m: number; over: number};
  redLab?: number;
};

const SCR = {x: 100, y: 452, w: 840, h: 560};
const PX0 = 150;
const PX1 = 900;
const BASE = 950;
const ZERO = 640; // EQ 곡선 0 dB
export const PIC_LOG = (f: number, lo: number, hi: number) => PX0 + ((PX1 - PX0) * Math.log10(f / lo)) / Math.log10(hi / lo);

export const PicMap: React.FC<{s: MapState; id: string}> = ({s, id}) => {
  const fx = (f: number) => PIC_LOG(f, s.lo, s.hi);
  const N = 180;
  const fs = [...Array(N + 1)].map((_, i) => s.lo * (s.hi / s.lo) ** (i / N));
  const line = (p: number[][]) => 'M' + p.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(' L');
  const area = (p: number[][]) => line(p) + ` L${p[p.length - 1][0].toFixed(1)} ${BASE} L${p[0][0].toFixed(1)} ${BASE} Z`;
  const two = !!s.voices;
  const vp = fs.map((f) => [fx(f), BASE - voiceH(f, 1) * (two ? 0.55 : 1)]);
  const hump = (c: number, amp: number) => fs.map((f) => [fx(f), BASE - amp * gauss(Math.log10(f), Math.log10(c), 0.1)]);
  const cell = (a: number, b: number, col: string, fill: string, op: number, lab: string) => {
    const x0 = Math.max(fx(a), PX0 - 30);
    const x1 = Math.min(fx(b), PX1 + 30);
    if (x1 <= x0) return null;
    return (
      <g>
        <rect x={x0} y={540} width={x1 - x0} height={BASE - 540} fill="rgba(255,255,255,0.05)" stroke="#3a3f46" strokeWidth={2} />
        {op > 0 ? <rect x={x0} y={540} width={x1 - x0} height={BASE - 540} fill={fill} stroke={col} strokeWidth={5} opacity={op} /> : null}
        <text x={(x0 + x1) / 2} y={528} fontSize={32} fontWeight={900} fill={op > 0.5 ? '#fff' : '#8d959f'} textAnchor="middle">
          {lab}
        </text>
      </g>
    );
  };
  const eqY = (f: number) => (s.eq ? ZERO - 9 * biquadResponseDb({type: 'peaking', freq: 7500, gainDb: s.eq.g, q: s.eq.q}, f) : ZERO);
  const ticks = [100, 1000, 10000].filter((f) => f >= s.lo && f <= s.hi);
  return (
    <g>
      <defs>
        <clipPath id={`${id}-scr`}>
          <rect x={SCR.x} y={SCR.y} width={SCR.w} height={SCR.h} rx={26} />
        </clipPath>
      </defs>
      <Floor x={SCR.x + SCR.w / 2} y={SCR.y + SCR.h - 2} w={SCR.w} h={14} />
      <rect x={SCR.x - 8} y={SCR.y - 8} width={SCR.w + 16} height={SCR.h + 16} rx={32} fill="#3a3f45" stroke={INK} strokeWidth={4} />
      <rect x={SCR.x} y={SCR.y} width={SCR.w} height={SCR.h} rx={26} fill="#1b1e22" />
      <g clipPath={`url(#${id}-scr)`}>
        <text x={SCR.x + 30} y={SCR.y + 44} fontSize={28} fontWeight={700} fill="#8d959f" opacity={s.headOp ?? 1}>
          {s.head}
        </text>
        {cell(2000, 4000, YEL, 'rgba(255,190,26,0.26)', s.yel, '2~4k')}
        {cell(6000, 9000, RED, 'rgba(240,68,60,0.30)', s.red, two ? '' : '6~9k')}
        {two && s.voices ? (
          <g>
            <path d={area(vp)} fill="rgba(20,196,118,0.16)" stroke={GRN} strokeWidth={4} opacity={0.6} />
            {s.voices.m > 0 ? <path d={area(hump(4300, 250 * s.voices.m))} fill="rgba(238,241,244,0.22)" stroke="#eef1f4" strokeWidth={6} /> : null}
            {s.voices.f > 0 ? <path d={area(hump(7600, 300 * s.voices.f))} fill="rgba(240,68,60,0.30)" stroke={RED} strokeWidth={7} /> : null}
            {s.voices.over > 0 ? <rect x={fx(3300)} y={560} width={fx(4000) - fx(3300)} height={BASE - 560} fill="none" stroke={YEL} strokeWidth={7} strokeDasharray="16 10" opacity={s.voices.over} /> : null}
          </g>
        ) : (
          <path d={area(vp)} fill="rgba(20,196,118,0.30)" stroke={GRN} strokeWidth={6} />
        )}
        {s.eq ? <path d={line(fs.map((f) => [fx(f), eqY(f)]))} fill="none" stroke={YEL} strokeWidth={7} strokeLinejoin="round" /> : null}
        {s.dot > 0 ? <circle cx={fx(7350)} cy={BASE - 26} r={16 * s.dot} fill={RED} stroke="#fff" strokeWidth={3} /> : null}
        <line x1={PX0 - 30} y1={BASE} x2={PX1 + 30} y2={BASE} stroke="#cfd3d8" strokeWidth={3} />
        {ticks.map((f) => (
          <text key={f} x={fx(f)} y={BASE + 42} fontSize={28} fontWeight={700} fill="#cfd3d8" textAnchor="middle">
            {f === 100 ? '100' : f === 1000 ? '1k' : '10k'}
          </text>
        ))}
        {two ? (
          <text x={fx(7350)} y={528} fontSize={32} fontWeight={900} fill="#fff" textAnchor="middle">
            6~9k<tspan opacity={s.redLab ?? 1}> 언저리</tspan>
          </text>
        ) : null}
        {s.edge ? <rect x={lerp(fx(6000), fx(5200), s.edge)} y={lerp(540, 556, s.edge)} width={lerp(fx(9000), fx(10500), s.edge) - lerp(fx(6000), fx(5200), s.edge)} height={BASE - lerp(540, 556, s.edge)} rx={14} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="14 10" opacity={0.9 * Math.min(1, s.edge * 2)} /> : null}
      </g>
      {two && s.voices ? (
        <g>
          <Tag x={fx(7600) - 110} y={1040} s="여자 목소리" kind="red" size={32} sc={s.voices.f > 0.05 ? Math.min(1, s.voices.f * 1.4) : 0} />
          <Tag x={fx(4300) - 150} y={1130} s="남자 목소리" kind="ink" size={32} sc={s.voices.m > 0.05 ? Math.min(1, s.voices.m * 1.4) : 0} />
        </g>
      ) : null}
      {s.knobs ? (
        <g opacity={s.knobs.op}>
          <rect x={110} y={1046} width={420} height={212} rx={26} fill="url(#e24-slab)" stroke={INK} strokeWidth={4} />
          <DKnob cx={220} cy={1124} r={46} v={s.knobs.q} label="폭" size={28} />
          <DKnob cx={420} cy={1124} r={46} v={s.knobs.g} label="깎는 양" size={28} ring={s.knobs.ring} />
        </g>
      ) : null}
      {s.tags.map((tg, i) => {
        const size = tg.size ?? 34;
        const x = tg.cx === undefined ? tg.x : tg.cx - tagW(tg.s, size) / 2;
        return (
          <g key={i}>
            {tg.cx !== undefined && tg.sc > 0 ? <line x1={tg.cx} y1={SCR.y + SCR.h + 10} x2={tg.cx} y2={tg.y + 4} stroke={tg.kind === 'red' ? RED : YEL} strokeWidth={6} strokeLinecap="round" opacity={Math.min(1, tg.sc)} /> : null}
            <Tag x={x} y={tg.y} s={tg.s} kind={tg.kind} size={size} sc={tg.sc} />
          </g>
        );
      })}
    </g>
  );
};

// ════════ C 노래 한 줄 ════════

export const SYL = ['아', '스', '아', '츠', '아'];
const BW = 132;
export const BX = (i: number) => 152 + i * 160; // 덩어리 왼쪽
const BH = [300, 150, 320, 140, 290];
const CB = 990; // 덩어리 바닥
export const C_GR_Y = 1120;

export type CState = {
  drop: number[]; // 덩어리가 위에서 내려앉는 양(0 = 제자리, 1 = 300px 위)
  layer: number; // 노란 층이 깔린 양(0~1, 왼쪽부터)
  spike: number[]; // 스 · 츠 빨간 끝 높이(0~1)
  press: number[]; // 눌린 양(0~1)
  gr: number[]; // GR 띠 칸 불(0~1)
  grOn: number; // GR 띠 보이기
  head: number | null; // 재생 선 x
  tags: {s: string; kind: 'yellow' | 'red' | 'ink'; x: number; y: number; sc: number}[];
  dim: number; // 가사가 묻힌 정도(0~1): 덩어리 글자가 흐려진다
  labOp: number; // 「노래 한 줄」(카메라가 당기면 숨긴다)
};

export const PicC: React.FC<{s: CState}> = ({s}) => (
  <g>
    <text x={110} y={478} fontSize={30} fontWeight={800} fill={LBL} opacity={s.labOp}>
      노래 한 줄
    </text>
    <line x1={110} y1={CB} x2={930} y2={CB} stroke="#c9ced4" strokeWidth={4} strokeLinecap="round" />
    {SYL.map((ch, i) => {
      const x = BX(i);
      const dy = -300 * s.drop[i];
      const hgt = BH[i];
      const top = CB - hgt + dy;
      const sp = s.spike[i] ?? 0;
      const pr = s.press[i] ?? 0;
      const spH = 250 * sp * (1 - 0.68 * pr);
      return (
        <g key={i} opacity={1 - 0.8 * Math.max(0, s.drop[i] - 0.6) / 0.4}>
          <Floor x={x + BW / 2} y={CB + dy} w={BW} h={8} />
          {spH > 2 ? (
            <g>
              <path d={`M${x + 34} ${top + 8} L${x + BW / 2} ${top - spH} L${x + BW - 34} ${top + 8} Z`} fill={RED} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              {pr > 0 ? <path d={`M${x + 14} ${top - spH - 14} H${x + BW - 14}`} stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={pr} /> : null}
            </g>
          ) : null}
          <rect x={x} y={top} width={BW} height={hgt} rx={20} fill="#dff3e8" stroke="#0a7548" strokeWidth={5} />
          <rect x={x + 12} y={top + 10} width={BW - 24} height={12} rx={6} fill="#fff" opacity={0.7} />
          <text x={x + BW / 2} y={CB + 66 + dy} fontSize={52} fontWeight={900} fill={i === 1 || i === 3 ? RED : INK} textAnchor="middle" opacity={1 - 0.65 * s.dim}>
            {ch}
          </text>
        </g>
      );
    })}
    {/* 노란 층: 노래 내내 깔린 날카로운 소리(덩어리 다섯 밑동에 같이) */}
    {s.layer > 0 ? (
      <g>
        {SYL.map((_, i) => {
          const x = BX(i);
          const w = clamp01((s.layer * 820 - (x - 110)) / BW) * BW;
          return w > 0 ? <rect key={i} x={x + 4} y={CB - 60} width={Math.max(0, w - 8)} height={54} rx={10} fill={YEL} opacity={0.85} /> : null;
        })}
      </g>
    ) : null}
    {/* GR 띠 */}
    {s.grOn > 0 ? (
      <g opacity={s.grOn}>
        <text x={100} y={C_GR_Y + 40} fontSize={30} fontWeight={900} fill={INK}>
          GR
        </text>
        {SYL.map((_, i) => (
          <g key={i}>
            <rect x={BX(i)} y={C_GR_Y} width={BW} height={52} rx={10} fill="#2c3136" stroke={INK} strokeWidth={3} />
            {s.gr[i] > 0 ? (
              <g opacity={s.gr[i]}>
                <rect x={BX(i) - 6} y={C_GR_Y - 6} width={BW + 12} height={64} rx={14} fill={YEL} opacity={0.5} filter="url(#e24-glow)" />
                <rect x={BX(i)} y={C_GR_Y} width={BW} height={52} rx={10} fill={YEL} stroke={INK} strokeWidth={3} />
              </g>
            ) : null}
          </g>
        ))}
      </g>
    ) : null}
    {s.head !== null ? (
      <g>
        <line x1={s.head} y1={560} x2={s.head} y2={C_GR_Y + 70} stroke={YEL} strokeWidth={8} strokeLinecap="round" />
        <path d={`M${s.head - 18} 548 L${s.head + 18} 548 L${s.head} 574 Z`} fill={YEL} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      </g>
    ) : null}
    {s.tags.map((tg, i) => (
      <Tag key={i} x={tg.x} y={tg.y} s={tg.s} kind={tg.kind} size={34} sc={tg.sc} />
    ))}
  </g>
);

// ════════ E 보컬 채널 EQ ════════

export const E_HIGH: [number, number] = [780, 1060];
export type EState = {high: number; band: number; finger: {press: boolean; op: number} | null; ring: number; tag: number};
const ESCR = {x: 150, y: 560, w: 740, h: 330};
export const PicE: React.FC<{s: EState}> = ({s}) => {
  const lo = 50;
  const hi = 15000;
  const fx = (f: number) => ESCR.x + 30 + ((ESCR.w - 60) * Math.log10(f / lo)) / Math.log10(hi / lo);
  const zero = ESCR.y + 120;
  const g = -12 * (1 - s.high / 50); // HIGH 50 = 0 dB, 0 = −12 dB
  const N = 120;
  const pts = [...Array(N + 1)].map((_, i) => {
    const f = lo * (hi / lo) ** (i / N);
    return [fx(f), zero - 11 * biquadResponseDb({type: 'highshelf', freq: 2000, gainDb: g, q: 0.7}, f)];
  });
  const d = 'M' + pts.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(' L');
  const deg = kDeg(s.high);
  const [hx, hy] = pol(E_HIGH[0], E_HIGH[1], 80 * 0.62, deg);
  return (
    <g>
      <Slab x={100} y={452} w={844} h={800} ch="VOCAL 1" name="EQ" />
      <rect x={ESCR.x} y={ESCR.y} width={ESCR.w} height={ESCR.h} rx={18} fill="#121417" stroke="#0b0c0e" strokeWidth={4} />
      {s.band > 0 ? (
        <g opacity={s.band}>
          <rect x={fx(2000)} y={ESCR.y + 14} width={fx(4000) - fx(2000)} height={ESCR.h - 28} fill="rgba(255,190,26,0.28)" stroke={YEL} strokeWidth={4} />
          <text x={(fx(2000) + fx(4000)) / 2} y={ESCR.y + 54} fontSize={30} fontWeight={900} fill="#fff" textAnchor="middle">
            2~4k
          </text>
        </g>
      ) : null}
      <line x1={ESCR.x + 20} y1={zero} x2={ESCR.x + ESCR.w - 20} y2={zero} stroke="#3a3f46" strokeWidth={3} strokeDasharray="10 8" />
      <path d={d} fill="none" stroke={YEL} strokeWidth={7} strokeLinejoin="round" />
      {[100, 1000, 10000].map((f) => (
        <text key={f} x={fx(f)} y={ESCR.y + ESCR.h - 18} fontSize={24} fontWeight={700} fill="#8d959f" textAnchor="middle">
          {f === 100 ? '100' : f === 1000 ? '1k' : '10k'}
        </text>
      ))}
      <DKnob cx={260} cy={E_HIGH[1]} r={72} v={50} label="LOW" op={0.45} />
      <DKnob cx={520} cy={E_HIGH[1]} r={72} v={50} label="MID" op={0.45} />
      <DKnob cx={E_HIGH[0]} cy={E_HIGH[1]} r={80} v={s.high} label="HIGH" ring={s.ring} press={!!s.finger?.press} />
      {s.finger ? <Hand x={hx} y={hy} ang={-118} press={s.finger.press} op={s.finger.op} /> : null}
      <Tag x={270} y={ESCR.y + 200} s="2~4k까지 같이 깎임" kind="red" size={32} sc={s.tag} />
    </g>
  );
};
