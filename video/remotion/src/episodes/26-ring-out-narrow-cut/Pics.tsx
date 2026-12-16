import React from 'react';
import {biquadResponseDb} from '../../../../../src/audio/dsp/biquad';
import {Floor, GRN, INK, LBL, RED, YEL} from '../15-phantom-power-48v/Draw';
import {project, type Cam as Cam3, type V3} from './Church26';

// 26 2D 그림(좌표는 1080×1920 화면 좌표, 흰 판 x 60~1020 · y 400~1280, 버튼 기둥 x 960~ 에는 글자를 두지 않는다).
//  P PEQ 화면(먹색 그래프 칸 + 손잡이 셋) · G 종 그래프 크게(+ 지금 도는 손잡이 알약 하나) · K 게인 손잡이 크게 + 작은 창
//  W Q 비교판(넓은 종 · 좁은 종 위아래) · O 폭 표기 두 가지(Q · 옥타브) · H 무대 2D(3D-B와 같은 자리) + 높이 띠 · V 종 그래프 + 목소리
// 종 곡선은 사이트의 biquadResponseDb(W3C Audio EQ Cookbook peaking 식)로 그린다. 그래프 칸 · 손잡이는 특정 기종이 아닌 일반 그림이다(글자 · 로고 없음).
export {GRN, INK, RED, YEL};

export const ICONS = `
<linearGradient id="e26-knob" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c535b"/><stop offset="0.48" stop-color="#4c535b"/><stop offset="0.48" stop-color="#1f2226"/><stop offset="1" stop-color="#1f2226"/></linearGradient>
<linearGradient id="e26-cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a717a"/><stop offset="1" stop-color="#2a2e33"/></linearGradient>
<linearGradient id="e26-scr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262a30"/><stop offset="1" stop-color="#181b1f"/></linearGradient>
<filter id="e26-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>`;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const pol = (cx: number, cy: number, r: number, deg: number): [number, number] => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)];

// ════════ 값 ↔ 손잡이 ════════
export const fV = (f: number) => clamp01(Math.log(f / 20) / Math.log(1000)); // 20 Hz ~ 20 kHz
export const gV = (g: number) => clamp01((g + 15) / 30); // −15 ~ +15 dB
export const qV = (q: number) => clamp01(Math.log(q / 0.3) / Math.log(16 / 0.3)); // 0.3 ~ 16
export const fmtF = (f: number) => (f >= 1000 ? `${Number((f / 1000).toFixed(f >= 9950 ? 0 : 1)).toString()}k` : `${Math.round(f / 10) * 10}`);
export const fmtG = (g: number) => {
  const r = Math.round(g);
  return r === 0 ? '0 dB' : `${r > 0 ? '+' : '−'}${Math.abs(r)} dB`;
};
export const fmtQ = (q: number) => q.toFixed(1);
/** 옥타브 폭 → Q(Cookbook: 1/Q = 2 sinh(ln2/2 · BW)) */
export const qOfOct = (bw: number) => 1 / (2 * Math.sinh((Math.LN2 / 2) * bw));
const OCT_LABEL: [number, string][] = [
  [1, '1'],
  [2 / 3, '2/3'],
  [1 / 2, '1/2'],
  [1 / 3, '1/3'],
  [1 / 4, '1/4'],
  [1 / 6, '1/6'],
];
export const fmtOct = (bw: number) => OCT_LABEL.reduce((b, it) => (Math.abs(Math.log(it[0] / bw)) < Math.abs(Math.log(b[0] / bw)) ? it : b))[1] + ' oct';

// ════════ 떠 있는 것 ════════
export const tagW = (s: string, size: number) => [...s].reduce((a, ch) => a + (ch === ' ' ? size * 0.3 : ch.charCodeAt(0) > 255 ? size * 0.98 : size * 0.6), 0) + 48;
export type TagKind = 'ink' | 'red' | 'yellow' | 'white' | 'green';
/** 딱지(떠 있는 것). (x, y) = 왼쪽 위 */
export const Tag: React.FC<{x: number; y: number; s: string; kind?: TagKind; size?: number; sc?: number; op?: number}> = ({x, y, s, kind = 'ink', size = 36, sc = 1, op = 1}) => {
  if (sc <= 0 || op <= 0) return null;
  const w = tagW(s, size);
  const h = size + 28;
  const [bg, fg, edge] = {ink: [INK, '#fff', null], red: [RED, '#fff', null], yellow: [YEL, INK, null], white: ['#fff', INK, INK], green: ['#0a7548', '#fff', null]}[kind];
  return (
    <g filter="url(#sh-lift)" opacity={op} transform={`translate(${x + w / 2} ${y + h / 2}) scale(${sc})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg as string} stroke={edge ?? undefined} strokeWidth={edge ? 4 : 0} />
      <text y={size * 0.36} fontSize={size} fontWeight={800} fill={fg as string} textAnchor="middle">
        {s}
      </text>
    </g>
  );
};
export type TagSpec = {s: string; kind?: TagKind; x: number; y: number; sc: number; size?: number};
const Tags: React.FC<{list?: TagSpec[]}> = ({list}) => <>{(list ?? []).map((g, i) => <Tag key={i} x={g.x} y={g.y} s={g.s} kind={g.kind} size={g.size} sc={g.sc} />)}</>;

/** 번호(노란 원) */
export const Badge: React.FC<{x: number; y: number; n: number; sc?: number}> = ({x, y, n, sc = 1}) =>
  sc <= 0 ? null : (
    <g filter="url(#sh-lift)" transform={`translate(${x} ${y}) scale(${sc})`}>
      <circle r={30} fill={YEL} stroke={INK} strokeWidth={4} />
      <text y={13} fontSize={36} fontWeight={900} fill={INK} textAnchor="middle">
        {n}
      </text>
    </g>
  );
/** 초록 체크 */
export const Check: React.FC<{x: number; y: number; sc?: number; r?: number}> = ({x, y, sc = 1, r = 30}) =>
  sc <= 0 ? null : (
    <g filter="url(#sh-lift)" transform={`translate(${x} ${y}) scale(${(sc * r) / 36})`}>
      <circle r={36} fill="#0a7548" stroke="#fff" strokeWidth={4} />
      <path d="M-16 0 L-4 13 L18 -12" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

// ════════ 손잡이(흰 판 위) ════════
/** 둘레 눈금(판에 인쇄) + 바닥 그늘 + 떠 있는 검은 손잡이(두 톤, 왼쪽 위 빛 맺힘) + 흰 표시줄. v = 0~1 → −135°~+135° */
export const Knob: React.FC<{cx: number; cy: number; r: number; v: number; ring?: number; press?: boolean}> = ({cx, cy, r, v, ring = 0, press}) => {
  // 고리는 눈금(1.4r) 바로 밖 1.5r: 손잡이 이름(1.62r 위)과 K의 눈금 글자(1.9r) 밑을 지나지 않는다
  const deg = -135 + 270 * v;
  const [px0, py0] = pol(cx, cy, r * 0.22, deg);
  const [px1, py1] = pol(cx, cy, r * 0.86, deg);
  const sw = Math.max(3, r * 0.06);
  return (
    <g>
      {[...Array(11)].map((_, i) => {
        const a = -135 + 27 * i;
        const [x0, y0] = pol(cx, cy, r * 1.16, a);
        const [x1, y1] = pol(cx, cy, r * (i % 5 === 0 ? 1.4 : 1.3), a);
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={INK} strokeWidth={sw} strokeLinecap="round" />;
      })}
      <Floor x={cx} y={cy + r * 0.92} w={r * 2} h={r * 0.12} />
      <g filter={press ? 'url(#sh-press)' : 'url(#sh-lift)'}>
        <circle cx={cx} cy={cy} r={r} fill="url(#e26-knob)" stroke={INK} strokeWidth={sw} />
        <circle cx={cx} cy={cy} r={r * 0.74} fill="url(#e26-cap)" stroke={INK} strokeWidth={sw * 0.7} />
        <ellipse cx={cx - r * 0.38} cy={cy - r * 0.42} rx={r * 0.2} ry={r * 0.1} fill="#fff" opacity={0.5} transform={`rotate(-38 ${cx - r * 0.38} ${cy - r * 0.42})`} />
        <line x1={px0} y1={py0} x2={px1} y2={py1} stroke="#fff" strokeWidth={r * 0.12} strokeLinecap="round" />
      </g>
      {ring > 0 ? <circle cx={cx} cy={cy} r={r * 1.5} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={ring} /> : null}
    </g>
  );
};
/** 값 칸(먹색 둥근 칸, 노란 숫자). mask면 숫자 대신 「살짝」 */
const ValChip: React.FC<{cx: number; y: number; s: string; w?: number; size?: number; hot?: boolean}> = ({cx, y, s, w = 200, size = 38, hot}) => (
  <g>
    <rect x={cx - w / 2} y={y} width={w} height={size + 22} rx={14} fill={INK} stroke={hot ? YEL : INK} strokeWidth={hot ? 5 : 0} />
    <text x={cx} y={y + size * 0.36 + (size + 22) / 2} fontSize={size} fontWeight={800} fill={YEL} textAnchor="middle">
      {s}
    </text>
  </g>
);
/** 손잡이 칸 하나: 위 이름 · 손잡이 · 아래 값 칸 */
export const KnobCell: React.FC<{cx: number; cy: number; r: number; v: number; name: string; val: string; ring?: number; size?: number; hot?: boolean; chipW?: number}> = ({cx, cy, r, v, name, val, ring, size = 34, hot, chipW}) => (
  <g>
    <text x={cx} y={cy - r * 1.62 - 14} fontSize={size} fontWeight={900} fill={INK} textAnchor="middle">
      {name}
    </text>
    <Knob cx={cx} cy={cy} r={r} v={v} ring={ring} />
    <ValChip cx={cx} y={cy + r * 1.4 + 10} s={val} size={size} w={chipW ?? r * 2.9} hot={hot} />
  </g>
);

// ════════ 그래프 칸(먹색, 판에 그려진 것이라 바닥 그늘 없음) ════════
export const LO = 40;
export const HI = 20000;
export type Bell = {f: number; g: number; q: number; color?: string; dash?: boolean; w?: number; op?: number};
export type Box = {x: number; y: number; w: number; h: number};
/** 그래프 칸의 곡선 영역 */
export const plotOf = (b: Box, small = false): Box => {
  const pl = small ? 30 : 64;
  const pr = small ? 18 : 30;
  const pt = small ? 22 : 34;
  const pb = small ? 46 : 60;
  return {x: b.x + pl, y: b.y + pt, w: b.w - pl - pr, h: b.h - pt - pb};
};
export const fx = (p: Box, f: number) => p.x + (p.w * Math.log(f / LO)) / Math.log(HI / LO);
export const dby = (p: Box, db: number, range = 12) => p.y + p.h / 2 - (db * p.h) / 2 / range;
const N = 200;
const FS = [...Array(N + 1)].map((_, i) => LO * (HI / LO) ** (i / N));
export const bellDb = (b: Bell, f: number) => (b.g === 0 ? 0 : biquadResponseDb({type: 'peaking', freq: b.f, gainDb: b.g, q: b.q}, f));
const pathOf = (p: Box, b: Bell, range: number) => FS.map((f, i) => `${i ? 'L' : 'M'}${fx(p, f).toFixed(1)} ${dby(p, bellDb(b, f), range).toFixed(1)}`).join(' ');
/** 목소리 덩어리(설명용 모양, 잰 스펙트럼이 아니다): 120 Hz ~ 8 kHz에 걸친 낮은 언덕 */
const voiceH = (f: number) => {
  const l = Math.log10(f);
  const a = Math.exp(-(((l - 2.75) / 0.42) ** 2));
  const b = 0.55 * Math.exp(-(((l - 3.45) / 0.3) ** 2));
  return Math.min(1, a + b) * clamp01((l - 1.9) / 0.25);
};

export type GraphProps = {
  box: Box;
  bells: Bell[];
  small?: boolean;
  range?: number;
  /** 첫 종이 덮은 자리 노란 칠(0~1), 양옆 곧은 선 초록(0~1) */
  fill?: number;
  sides?: number;
  /** 첫 종 테두리 노란 빛(0~1) */
  glow?: number;
  /** 세로 표시 */
  vline?: {f: number; color: string; dash?: boolean; label?: string; op: number} | null;
  /** 종 폭 흰 화살표 */
  arrow?: number;
  /** 목소리 덩어리(0~1, 첫 종을 곱해 깎인 자리가 보인다) */
  voice?: number;
  /** 칸 둘레 노란 테두리 */
  frame?: number;
  /** 칸 안 왼쪽 위 작은 이름 */
  head?: string;
  headOp?: number;
  labOp?: number;
  /** 세로 눈금 글자(+6 · 0 · −6)만: 카메라가 당긴 동안 판 끝에 반쯤 잘려 −6이 6으로 읽히므로 숨긴다 */
  yLabOp?: number;
  /** Q가 정하는 폭(종 높이 절반 자리의 양 끝)을 옅은 띠로. 게인 0이어도 보인다 */
  band?: {f: number; q: number; op: number} | null;
};
export const Graph: React.FC<GraphProps> = ({box, bells, small, range = 12, fill = 0, sides = 0, glow = 0, vline, arrow = 0, voice = 0, frame = 0, head, headOp = 1, labOp = 1, yLabOp = 1, band}) => {
  const p = plotOf(box, small);
  const fs = small ? 24 : 28;
  const main = bells[0];
  const y0 = dby(p, 0, range);
  const vb = voice > 0 ? FS.map((f, i) => `${i ? 'L' : 'M'}${fx(p, f).toFixed(1)} ${(p.y + p.h - (p.h * 0.62 * voice * voiceH(f) * (main ? 10 ** (bellDb(main, f) / 20) : 1))).toFixed(1)}`).join(' ') : '';
  // 노란 칠: 종이 0 dB에서 1 dB 넘게 벗어난 자리
  const hit = main ? FS.filter((f) => Math.abs(bellDb(main, f)) > 0.8) : [];
  const fillD = main && fill > 0 && hit.length > 1 ? `M${fx(p, hit[0]).toFixed(1)} ${y0} ` + hit.map((f) => `L${fx(p, f).toFixed(1)} ${dby(p, bellDb(main, f), range).toFixed(1)}`).join(' ') + ` L${fx(p, hit[hit.length - 1]).toFixed(1)} ${y0} Z` : '';
  return (
    <g>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={small ? 18 : 26} fill="url(#e26-scr)" stroke={INK} strokeWidth={4} />
      <path d={`M${box.x + 24} ${box.y + 3} H${box.x + box.w - 24}`} stroke="#4a5058" strokeWidth={3} strokeLinecap="round" />
      {/* 눈금: 가로 100 · 1k · 10k, 세로 0 dB와 ±6 */}
      {[100, 1000, 10000].map((f) => (
        <g key={f}>
          <line x1={fx(p, f)} y1={p.y} x2={fx(p, f)} y2={p.y + p.h} stroke="#3a4048" strokeWidth={2} />
          <text x={fx(p, f)} y={p.y + p.h + fs + 6} fontSize={fs} fontWeight={700} fill="#8a929b" textAnchor="middle" opacity={labOp}>
            {f >= 1000 ? `${f / 1000}k` : f}
          </text>
        </g>
      ))}
      {[6, -6].map((d) => (
        <g key={d}>
          <line x1={p.x} y1={dby(p, d, range)} x2={p.x + p.w} y2={dby(p, d, range)} stroke="#30353c" strokeWidth={2} strokeDasharray="8 8" />
          {small ? null : (
            <text x={p.x - 12} y={dby(p, d, range) + 9} fontSize={24} fontWeight={700} fill="#8a929b" textAnchor="end" opacity={labOp * yLabOp}>
              {d > 0 ? `+${d}` : `−${-d}`}
            </text>
          )}
        </g>
      ))}
      <line x1={p.x} y1={y0} x2={p.x + p.w} y2={y0} stroke="#5a616a" strokeWidth={2.5} />
      {small ? null : (
        <text x={p.x - 12} y={y0 + 9} fontSize={24} fontWeight={700} fill="#8a929b" textAnchor="end" opacity={labOp * yLabOp}>
          0
        </text>
      )}
      {head ? (
        <text x={box.x + 28} y={box.y + 46} fontSize={28} fontWeight={800} fill="#c3c9d0" opacity={headOp * labOp} letterSpacing="0.02em">
          {head}
        </text>
      ) : null}
      {voice > 0 ? <path d={`${vb} L${p.x + p.w} ${p.y + p.h} L${p.x} ${p.y + p.h} Z`} fill={GRN} opacity={0.32 * Math.min(1, voice * 1.5)} stroke={GRN} strokeWidth={3} /> : null}
      {band && band.op > 0 ? (() => {
        // 대역폭(옥타브) BW = 2/ln2 · asinh(1/(2Q)): 가운데에서 양쪽으로 BW/2 옥타브
        const bw = (2 / Math.LN2) * Math.asinh(1 / (2 * band.q));
        const xa = fx(p, band.f * 2 ** (-bw / 2));
        const xb = fx(p, band.f * 2 ** (bw / 2));
        return (
          <g opacity={band.op}>
            <rect x={xa} y={p.y} width={xb - xa} height={p.h} fill={YEL} opacity={0.22} />
            <line x1={xa} y1={p.y} x2={xa} y2={p.y + p.h} stroke={YEL} strokeWidth={4} strokeDasharray="10 8" />
            <line x1={xb} y1={p.y} x2={xb} y2={p.y + p.h} stroke={YEL} strokeWidth={4} strokeDasharray="10 8" />
          </g>
        );
      })() : null}
      {fillD ? <path d={fillD} fill={YEL} opacity={0.28 * fill} /> : null}
      {sides > 0 && main && hit.length > 1 ? (
        <g stroke={GRN} strokeWidth={10} strokeLinecap="round" opacity={sides}>
          <line x1={p.x + 4} y1={y0} x2={fx(p, hit[0]) - 6} y2={y0} />
          <line x1={fx(p, hit[hit.length - 1]) + 6} y1={y0} x2={p.x + p.w - 4} y2={y0} />
        </g>
      ) : null}
      {vline && vline.op > 0 ? (
        <g opacity={vline.op}>
          <line x1={fx(p, vline.f)} y1={p.y + 4} x2={fx(p, vline.f)} y2={p.y + p.h} stroke={vline.color} strokeWidth={6} strokeDasharray={vline.dash ? '12 10' : undefined} />
        </g>
      ) : null}
      {glow > 0 && main ? <path d={pathOf(p, main, range)} fill="none" stroke={YEL} strokeWidth={22} opacity={0.45 * glow} filter="url(#e26-glow)" /> : null}
      {bells.map((b, i) => (
        <path key={i} d={pathOf(p, b, range)} fill="none" stroke={b.color ?? YEL} strokeWidth={b.w ?? (small ? 6 : 8)} strokeDasharray={b.dash ? '14 10' : undefined} strokeLinecap="round" strokeLinejoin="round" opacity={b.op ?? 1} />
      ))}
      {arrow > 0 && main ? (() => {
        // 종 높이의 절반 자리에서 양쪽 끝(Q가 정하는 폭)
        const half = main.g / 2;
        const xs = FS.filter((f) => Math.abs(bellDb(main, f)) >= Math.abs(half));
        if (xs.length < 2) return null;
        const xa = fx(p, xs[0]);
        const xb = fx(p, xs[xs.length - 1]);
        const yy = dby(p, half, range);
        return (
          <g opacity={arrow} stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1={xa + 4} y1={yy} x2={xb - 4} y2={yy} />
            <path d={`M${xa + 22} ${yy - 14} L${xa + 4} ${yy} L${xa + 22} ${yy + 14}`} />
            <path d={`M${xb - 22} ${yy - 14} L${xb - 4} ${yy} L${xb - 22} ${yy + 14}`} />
          </g>
        );
      })() : null}
      {vline && vline.op > 0 && vline.label ? <Tag x={Math.min(fx(p, vline.f) + 14, box.x + box.w - tagW(vline.label, 30) - 40)} y={p.y + 8} s={vline.label} kind={vline.color === RED ? 'red' : 'yellow'} size={30} op={vline.op} /> : null}
      {frame > 0 ? <rect x={box.x - 8} y={box.y - 8} width={box.w + 16} height={box.h + 16} rx={small ? 24 : 32} fill="none" stroke={YEL} strokeWidth={8} opacity={frame} /> : null}
    </g>
  );
};

// ════════ P PEQ 화면 ════════
export const P_GRAPH: Box = {x: 100, y: 450, w: 880, h: 470};
export const P_KX = [260, 540, 820];
export const P_KY = 1100;
export const P_SUM: Box = {x: 100, y: 440, w: 880, h: 360};
export const P_SUM_KY = 990;
const P_KR = 62;
export type PState = {
  f: number;
  g: number;
  q: number;
  rings: [number, number, number];
  glow: number;
  fill: number;
  sides: number;
  head: string;
  bells?: Bell[];
  voice?: number;
  hot?: [boolean, boolean, boolean];
  /** 게인 값 칸을 「살짝」으로 가린다 */
  mask?: boolean;
  badges?: [number, number, number];
  tags?: TagSpec[];
  /** 그래프 칸 오른쪽 위 쐐기 표시와 크기 막대 */
  wedge?: {op: number; level: number; line: number};
  labOp: number;
  vline?: GraphProps['vline'];
  /** 정리 화면: 그래프를 줄이고 손잡이 줄을 올린다(목소리판과 다른 그림으로) */
  gbox?: Box;
  ky?: number;
};
export const PicP: React.FC<{s: PState}> = ({s}) => {
  const bell: Bell = {f: s.f, g: s.g, q: s.q};
  const vals = [fmtF(s.f), s.mask ? '살짝' : fmtG(s.g), fmtQ(s.q)];
  const vs = [fV(s.f), gV(s.g), qV(s.q)];
  const names = ['주파수', '게인', 'Q'];
  return (
    <g>
      <Graph box={s.gbox ?? P_GRAPH} bells={s.bells ?? [bell]} fill={s.fill} sides={s.sides} glow={s.glow} head={s.head} labOp={s.labOp} voice={s.voice} vline={s.vline} />
      {s.wedge && s.wedge.op > 0 ? <WedgeMeter x={760} y={478} op={s.wedge.op} level={s.wedge.level} line={s.wedge.line} /> : null}
      {P_KX.map((cx, i) => (
        <KnobCell key={i} cx={cx} cy={s.ky ?? P_KY} r={P_KR} v={vs[i]} name={names[i]} val={vals[i]} ring={s.rings[i]} hot={s.hot?.[i]} />
      ))}
      {(s.badges ?? [0, 0, 0]).map((sc, i) => (
        <Badge key={i} x={P_KX[i] - 100} y={(s.ky ?? P_KY) - 108} n={i + 1} sc={sc} />
      ))}
      <Tags list={s.tags} />
    </g>
  );
};
/** 그래프 칸 안 작은 쐐기 표시 + 크기 막대(「예배 크기」 선). (x, y) = 왼쪽 위, 폭 180 */
const WedgeMeter: React.FC<{x: number; y: number; op: number; level: number; line: number}> = ({x, y, op, level, line}) => (
  <g opacity={op}>
    <rect x={x} y={y} width={190} height={190} rx={18} fill="#2f343b" stroke="#4a5058" strokeWidth={3} />
    {/* 쐐기 옆모습 */}
    <path d={`M${x + 22} ${y + 150} L${x + 22} ${y + 112} L${x + 44} ${y + 84} L${x + 118} ${y + 128} L${x + 110} ${y + 150} Z`} fill="#e4e8ec" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d={`M${x + 50} ${y + 96} L${x + 106} ${y + 129}`} stroke="#2b2e33" strokeWidth={14} strokeLinecap="round" />
    {/* 크기 막대 */}
    <rect x={x + 140} y={y + 30} width={30} height={130} rx={6} fill="#1c1f23" stroke="#4a5058" strokeWidth={2} />
    <rect x={x + 143} y={y + 157 - 124 * level} width={24} height={124 * level} rx={4} fill={GRN} />
    <line x1={x + 132} y1={y + 157 - 124 * 0.72} x2={x + 178} y2={y + 157 - 124 * 0.72} stroke={YEL} strokeWidth={5} opacity={line} />
    <text x={x - 14} y={y + 157 - 124 * 0.72 + 12} fontSize={34} fontWeight={900} fill={YEL} textAnchor="end" opacity={Math.max(0.55, line)}>
      예배 크기
    </text>
  </g>
);

// ════════ G 종 그래프 + 지금 돌리는 손잡이 하나 크게(P의 손잡이 셋 줄과 다른 그림으로) ════════
export const G_GRAPH: Box = {x: 80, y: 430, w: 920, h: 520};
/** V 목소리판: 손잡이 없이 그래프만 판 가득 */
export const V_GRAPH: Box = {x: 80, y: 430, w: 920, h: 800};
export const G_KNOB: [number, number] = [250, 1112];
export type GState = {
  bells: Bell[];
  /** 지금 돌리는 손잡이(이름 · 값). null이면 손잡이 줄 없음 */
  pill: {name: string; val: string; v: number; op: number; hot?: boolean} | null;
  box?: Box;
  vline?: GraphProps['vline'];
  band?: GraphProps['band'];
  arrow?: number;
  voice?: number;
  tags?: TagSpec[];
  head?: string;
  labOp: number;
  yLabOp?: number;
};
export const PicG: React.FC<{s: GState}> = ({s}) => (
  <g>
    <Graph box={s.box ?? G_GRAPH} bells={s.bells} vline={s.vline} band={s.band} arrow={s.arrow} voice={s.voice} head={s.head} labOp={s.labOp} yLabOp={s.yLabOp} />
    {s.pill && s.pill.op > 0 ? (
      <g opacity={s.pill.op}>
        <Knob cx={G_KNOB[0]} cy={G_KNOB[1]} r={78} v={s.pill.v} ring={s.pill.hot ? 1 : 0} />
        <text x={420} y={1088} fontSize={46} fontWeight={900} fill={INK}>
          {s.pill.name}
        </text>
        <rect x={420} y={1112} width={330} height={86} rx={18} fill={INK} />
        <text x={585} y={1174} fontSize={56} fontWeight={900} fill={YEL} textAnchor="middle">
          {s.pill.val}
        </text>
      </g>
    ) : null}
    <Tags list={s.tags} />
  </g>
);

// ════════ K 게인 손잡이 크게 + 작은 창 ════════
export const K_KNOB: [number, number] = [315, 760];
const K_R = 128;
export const K_WIN: Box = {x: 570, y: 520, w: 380, h: 360};
export type KState = {g: number; bell: Bell; ring?: number; tags?: TagSpec[]; found?: number; labOp: number; /** 값 칸을 「살짝」으로 가린다 */ mask?: boolean};
export const PicK: React.FC<{s: KState}> = ({s}) => {
  const [cx, cy] = K_KNOB;
  const v = gV(s.g);
  const lab = (deg: number, t: string) => {
    const [x, y] = pol(cx, cy, K_R * 1.9, deg);
    return (
      <text x={x} y={y + 14} fontSize={38} fontWeight={900} fill={LBL} textAnchor="middle">
        {t}
      </text>
    );
  };
  return (
    <g>
      <text x={cx} y={488} fontSize={40} fontWeight={900} fill={INK} textAnchor="middle">
        게인
      </text>
      {lab(-135, '−')}
      {lab(0, '0 dB')}
      {lab(135, '+')}
      <Knob cx={cx} cy={cy} r={K_R} v={v} ring={s.ring} />
      <ValChip cx={cx} y={968} s={s.mask ? '살짝' : fmtG(s.g)} w={250} size={42} />
      <Graph box={K_WIN} bells={[s.bell]} small vline={s.found ? {f: s.bell.f, color: '#ffffff', dash: true, op: s.found} : null} labOp={s.labOp} />
      <Tags list={s.tags} />
    </g>
  );
};

// ════════ W Q 비교판 ════════
export const W_TOP: Box = {x: 90, y: 440, w: 670, h: 320};
export const W_BOT: Box = {x: 90, y: 800, w: 670, h: 320};
export const W_KNOB: [number, number] = [868, 790];
export type WState = {f: number; g: number; q: number; topOp: number; frames: [number, number]; tags?: TagSpec[]; labOp: number};
export const PicW: React.FC<{s: WState}> = ({s}) => (
  <g>
    <g opacity={s.topOp}>
      <Graph box={W_TOP} bells={[{f: s.f, g: s.g, q: 1.4}]} small frame={s.frames[0]} labOp={s.labOp} />
      <text x={W_TOP.x + 26} y={W_TOP.y + 44} fontSize={28} fontWeight={800} fill="#c3c9d0">
        Q 1.4
      </text>
    </g>
    <Graph box={W_BOT} bells={[{f: s.f, g: s.g, q: 8.6}]} small frame={s.frames[1]} labOp={s.labOp} />
    <text x={W_BOT.x + 26} y={W_BOT.y + 44} fontSize={28} fontWeight={800} fill="#c3c9d0">
      Q 8.6
    </text>
    <KnobCell cx={W_KNOB[0]} cy={W_KNOB[1]} r={56} v={qV(s.q)} name="Q" val={fmtQ(s.q)} chipW={150} />
    <Tags list={s.tags} />
  </g>
);

// ════════ O 폭 표기 두 가지 ════════
export const O_KL: [number, number] = [300, 660];
export const O_KR: [number, number] = [780, 660];
const O_GRAPH: Box = {x: 130, y: 860, w: 820, h: 220};
export type OState = {qL: number; oct: number; ringR: number; tags?: TagSpec[]; labOp: number; pill: number; line: number};
export const PicO: React.FC<{s: OState}> = ({s}) => (
  <g>
    {[
      [110, 'Q로 적는 기기'],
      [590, '옥타브로 적는 기기'],
    ].map(([x, t]) => (
      <g key={t as string}>
        <rect x={x as number} y={460} width={380} height={370} rx={28} fill="none" stroke="#c3c8ce" strokeWidth={4} strokeDasharray="14 10" />
        <text x={(x as number) + 190} y={512} fontSize={32} fontWeight={900} fill={INK} textAnchor="middle">
          {t}
        </text>
      </g>
    ))}
    <Knob cx={O_KL[0]} cy={O_KL[1]} r={70} v={qV(s.qL)} />
    <ValChip cx={O_KL[0]} y={760} s={`Q ${fmtQ(s.qL)}`} w={200} size={34} />
    <Knob cx={O_KR[0]} cy={O_KR[1]} r={70} v={clamp01(1 - Math.log(s.oct / 0.11) / Math.log(1.6 / 0.11))} ring={s.ringR} />
    <ValChip cx={O_KR[0]} y={760} s={fmtOct(s.oct)} w={220} size={34} />
    <Graph box={O_GRAPH} bells={[{f: 1000, g: 6, q: qOfOct(s.oct), color: '#fff', dash: true, w: 5}, {f: 1000, g: 6, q: s.qL, w: 7}]} small range={7} labOp={s.labOp} />
    <Tag x={540 - tagW('Q 8.6 ≈ 1/6 oct', 34) / 2} y={1098} s="Q 8.6 ≈ 1/6 oct" kind="yellow" size={34} sc={s.pill} />
    <Tag x={540 - tagW('Q는 클수록 · oct는 작을수록 좁다', 30) / 2} y={1184} s="Q는 클수록 · oct는 작을수록 좁다" kind="white" size={30} sc={s.line} />
    <Tags list={s.tags} />
  </g>
);

// ════════ H 무대 2D(3D-B 카메라로 같은 자리에) + 높이 띠 ════════
type P2 = [number, number];
/** 3D 쐐기 상자 귀퉁이 여덟(Church26의 Wedge와 같은 모양: 자리 [1.5, 0.7, 4.15], 상자 0.55 × 0.3 × 0.38을 x축 −0.55 기울임) */
const wedgeCorners = (): V3[] => {
  const c = Math.cos(-0.55);
  const s = Math.sin(-0.55);
  const out: V3[] = [];
  for (const x of [-0.275, 0.275])
    for (const y of [-0.15, 0.15])
      for (const z of [-0.19, 0.19]) {
        const yy = y * c - z * s;
        const zz = y * s + z * c;
        out.push([1.5 + x, 0.7 + 0.16 + yy, 4.15 + zz]);
      }
  return out;
};
const hull = (pts: P2[]): P2[] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: P2[] = [];
  for (const q of p) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const up: P2[] = [];
  for (const q of p.reverse()) {
    while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
    up.push(q);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};
const pts = (q: P2[]) => q.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
export type HState = {cam: Cam3; rings: number; ringT: number; dot: number; dotOn: number; tags?: TagSpec[]; bar: number};
export const PicH: React.FC<{s: HState; mic: V3; micHead: V3; wedge: V3}> = ({s, mic, micHead, wedge}) => {
  const pr = (p: V3) => project(s.cam, p);
  const base = pr(mic);
  const top = pr([mic[0], mic[1] + 1.5, mic[2]]);
  const head = pr(micHead);
  const wc = wedgeCorners().map(pr);
  const topFace = [wc[2], wc[3], wc[7], wc[6]]; // y = +0.15 면(경사면, 철망)
  const w = pr(wedge);
  const x0 = 170;
  const x1 = 910;
  const fb = (f: number) => x0 + ((x1 - x0) * Math.log(f / LO)) / Math.log(HI / LO);
  const by = 1170;
  return (
    <g>
      {/* 무대 바닥 */}
      <rect x={60} y={1000} width={960} height={280} fill="#efeae1" />
      <Floor x={base[0]} y={base[1]} w={110} h={9} />
      <ellipse cx={base[0]} cy={base[1]} rx={52} ry={14} fill="#2b2e33" stroke={INK} strokeWidth={3} />
      <line x1={base[0]} y1={base[1]} x2={top[0]} y2={top[1]} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <line x1={top[0]} y1={top[1]} x2={head[0]} y2={head[1]} stroke="#2b2e33" strokeWidth={16} strokeLinecap="round" />
      <circle cx={head[0]} cy={head[1]} r={20} fill="#c9cfd6" stroke={INK} strokeWidth={4} />
      <ellipse cx={head[0] - 6} cy={head[1] - 7} rx={7} ry={4} fill="#fff" opacity={0.8} />
      <Floor x={w[0]} y={Math.max(...wc.map((p) => p[1]))} w={260} h={12} />
      <polygon points={pts(hull(wc))} fill="#2b2e33" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <polygon points={pts(topFace)} fill="#41474f" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      {/* 빨간 동심원(바깥으로 퍼진다) */}
      {[...Array(s.rings)].map((_, i) => {
        const u = (s.ringT + i / s.rings) % 1;
        return <ellipse key={i} cx={w[0]} cy={w[1]} rx={70 + 150 * u} ry={46 + 100 * u} fill="none" stroke={RED} strokeWidth={8} opacity={(1 - u) * 0.95} />;
      })}
      {/* 높이 띠 */}
      <g opacity={s.bar}>
        <line x1={x0} y1={by} x2={x1} y2={by} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        {[100, 1000, 10000].map((f) => (
          <g key={f}>
            <line x1={fb(f)} y1={by - 14} x2={fb(f)} y2={by + 14} stroke={INK} strokeWidth={4} />
            <text x={fb(f)} y={by + 64} fontSize={30} fontWeight={800} fill={LBL} textAnchor="middle">
              {f >= 1000 ? `${f / 1000}k` : f}
            </text>
          </g>
        ))}
        <text x={x0 - 14} y={by - 26} fontSize={28} fontWeight={800} fill={LBL}>
          높이
        </text>
        {s.dot > 0 ? <circle cx={fb(1000)} cy={by} r={24 * s.dot} fill={RED} stroke="#fff" strokeWidth={5} opacity={s.dotOn} filter="url(#sh-lift)" /> : null}
      </g>
      <Tags list={s.tags} />
    </g>
  );
};
export const H_BAR_DOT: [number, number] = [170 + ((910 - 170) * Math.log(1000 / LO)) / Math.log(HI / LO), 1170];
