import React from 'react';
import {tween} from '../../shared/motion';

// 10 물건 그림과 그림 도구. 모든 좌표는 1080×1920 화면 좌표다(그림 A~D가 같은 좌표를 쓰고, 확대·축소는 Episode가 transform으로 한다).
// 물건은 두세 톤 + 먹색 윤곽선 + 그림자 2단(.s2), 손으로 움직이는 것·딱지는 3단(.s3)이다(video/CLAUDE.md 「화면 규칙」).
// 사람의 살갗 세 톤과 갈색 윤곽선은 09편 Person.tsx의 기준을 옮겼다.

export const INK = '#15171a';
export const GRN = '#14c476';
export const RED = '#f0443c';
export const YEL = '#ffbe1a';
export const GRY = '#8a8f97';
export const WALL = '#c3c8cf';
export const LBL = '#555b64';
const GUT = '#dde1e6';
const BODY = '#3a3f46';
const BODY2 = '#2a2e33';
const LIGHT = '#e9ecef';
export const SK = {light: '#fde4d3', base: '#f5c9ad', shade: '#dc9f82', line: '#7a4636'};
const HAIR = '#2b2420';
const HAIR_HI = '#4b3f38';
const SHIRT = '#e4e8ec';
const SHIRT_SH = '#c3cad1';

export type P = [number, number];
export type Rect = [number, number, number, number];
const f1 = (n: number) => n.toFixed(1);

// ---- 시각 도구 ----
type Step = [at: number, dur: number, to: number, ease?: string];
export const kf = (t: number, v0: number, steps: Step[]) => steps.reduce((v, [at, dur, to, ease = 'power2.out']) => (t < at ? v : tween(t, at, dur, v, to, ease)), v0);
export const bump = (t: number, at: number, dur = 0.35) => (t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur));
export const pop = (t: number, at: number) => (t < at ? 0 : tween(t, at, 0.35, 0.4, 1, 'back.out(2.5)'));
/** at에 톡 나오고 end에 0.2초 동안 줄어든다 */
export const life = (t: number, at: number, end: number) => (t < at || t >= end ? 0 : Math.min(pop(t, at), tween(t, end - 0.2, 0.2, 1, 0)));
export const inAny = (t: number, list: [number, number][]) => list.some(([a, b]) => t >= a && t < b);
/** 드럼 박자: BEAT초마다 한 번 울린다. 울린 직후 0.14초 동안 1까지 솟았다 돌아온다 */
export const BEAT = 0.5;
export const hitAt = (t: number) => {
  const ph = ((t % BEAT) + BEAT) % BEAT;
  return ph < 0.14 ? Math.sin((Math.PI * ph) / 0.14) : 0;
};
export const lerpRect = (a: Rect, b: Rect, u: number): Rect => [0, 1, 2, 3].map((i) => a[i] + (b[i] - a[i]) * u) as Rect;

/** 노란 테두리(포인터). [시각, 자리 또는 null]. 자리를 옮길 때는 0.35초에 미끄러져 간다 */
export function pointer(t: number, list: [number, Rect | null][]) {
  let i = -1;
  for (let k = 0; k < list.length; k++) if (t >= list[k][0]) i = k;
  if (i < 0) return null;
  const [at, cur] = list[i];
  const prev = i > 0 ? list[i - 1][1] : null;
  if (cur && prev) return <Ptr r={lerpRect(prev, cur, tween(t, at, 0.35, 0, 1, 'power2.inOut'))} op={1} />;
  if (cur) return <Ptr r={cur} op={tween(t, at, 0.2, 0, 1)} />;
  if (prev && t < at + 0.2) return <Ptr r={prev} op={tween(t, at, 0.2, 1, 0)} />;
  return null;
}
const Ptr: React.FC<{r: Rect; op: number}> = ({r, op}) => <rect x={r[0]} y={r[1]} width={r[2]} height={r[3]} rx={22} fill="none" stroke={YEL} strokeWidth={7} opacity={op} />;

// ---- 그림 도구 ----
export const Lbl: React.FC<{x: number; y: number; text: string; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; op?: number}> = ({x, y, text, size = 28, color = INK, anchor = 'middle', weight = 700, op = 1}) => (
  <text x={x} y={y} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} opacity={op}>
    {text}
  </text>
);

/** 딱지(알약). 글자 수로 폭을 정한다 */
export const Tag: React.FC<{x: number; y: number; text: string; bg?: string; fg?: string; scale?: number}> = ({x, y, text, bg = INK, fg = '#fff', scale = 1}) => {
  if (scale <= 0) return null;
  const w = [...text].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? 30 : 17), 0) + 40;
  return (
    <g className="s3" transform={`translate(${x + w / 2} ${y + 27}) scale(${scale})`}>
      <rect x={-w / 2} y={-27} width={w} height={54} rx={27} fill={bg} />
      <text y={11} fontSize={30} fontWeight={700} fill={fg} textAnchor="middle">
        {text}
      </text>
    </g>
  );
};

/** 홈(신호 길)과 그 안의 초록 신호(멈춰 있다). amt = 신호 굵기(보내는 양), draw = 홈이 그려진 정도 */
export const Line: React.FC<{d: string; amt: number; draw?: number}> = ({d, amt, draw = 1}) => (
  <g>
    <path d={d} fill="none" stroke={GUT} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" pathLength={draw < 1 ? 1 : undefined} strokeDasharray={draw < 1 ? `${Math.max(0, draw)} 1` : undefined} />
    {amt > 0.5 && draw >= 1 ? <path d={d} fill="none" stroke={GRN} strokeWidth={amt} strokeLinecap="round" strokeLinejoin="round" /> : null}
  </g>
);

/** 소리가 가는 방향 표시: 길(d)을 따라 구슬 하나가 period초에 한 번 처음부터 끝까지 간다. go 구간에만 움직이고 나머지는 그리지 않는다
 *  (2026-12-13 사용자 결정: 한 화면에서 움직이는 것은 지금 말하는 것 하나, 소리 흐름은 길 하나에 표시 하나) */
export function Go({d, t, go, period = 1.2}: {d: string; t: number; go: [number, number][]; period?: number}) {
  const w = go.find(([a, b]) => t >= a && t < b);
  if (!w) return null;
  const f = ((t - w[0]) / period) % 1;
  const op = Math.min(1, f / 0.08, (1 - f) / 0.08, (t - w[0]) / 0.15, (w[1] - t) / 0.15);
  const dash = {pathLength: 1, strokeDasharray: '0.0001 2', strokeDashoffset: -f, strokeLinecap: 'round' as const, fill: 'none'};
  return (
    <g opacity={Math.max(0, op)}>
      <path d={d} stroke="#0a7548" strokeWidth={42} {...dash} />
      <path d={d} stroke="#fff" strokeWidth={18} {...dash} />
    </g>
  );
}

/** 세로 크기 막대. segs = [높이, 색] 아래부터 쌓는다. 색 'st' = 줄무늬(믹서로 만든 울림, Pics.tsx의 Stripes 무늬) */
export const Meter: React.FC<{x: number; y: number; w: number; h: number; segs: [number, string][]; rim?: string; rimW?: number}> = ({x, y, w, h, segs, rim, rimW = 5}) => {
  let yy = y + h - 6;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill="#f1f2f4" stroke={rim ?? '#d5d8dd'} strokeWidth={rim ? rimW : 2} />
      {segs.map(([hh, c], i) => {
        if (hh <= 0.5) return null;
        yy -= hh;
        return <rect key={i} x={x + 7} y={yy} width={w - 14} height={hh} rx={4} fill={c === 'st' ? 'url(#e10-st)' : c} />;
      })}
    </g>
  );
};

/** 소리 물결: from에서 to로 period초마다 호 하나가 travel초 동안 간다(on~off 사이에 나온 것만) */
export type WaveSpec = {from: P; to: P; color: string; dash?: boolean; w?: number; size?: number; on: number; off?: number; travel?: number; period?: number; phase?: number};
export function waves(t: number, sp: WaveSpec, key: string) {
  const {from, to, color, dash, w = 10, size = 70, on, off = 1e9, travel = 1.1, period = BEAT, phase = 0} = sp;
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const L = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / L, dy / L];
  const k0 = Math.ceil((Math.max(on, t - travel) - phase) / period);
  const k1 = Math.floor((Math.min(off, t) - phase) / period);
  const out: React.ReactNode[] = [];
  const th = Math.atan2(uy, ux);
  for (let k = k0; k <= k1; k++) {
    const f = (t - (phase + k * period)) / travel;
    if (f < 0.04 || f > 1) continue;
    // 물결은 소리가 나온 곳을 가운데로 한 원의 한 조각이다(퍼져 나가며 조금씩 길어진다)
    const r = f * L;
    const half = Math.min(0.75, (size * (0.6 + 0.4 * f)) / 2 / r);
    const a: P = [from[0] + r * Math.cos(th - half), from[1] + r * Math.sin(th - half)];
    const b: P = [from[0] + r * Math.cos(th + half), from[1] + r * Math.sin(th + half)];
    const op = Math.min(1, f / 0.15) * Math.min(1, (1 - f) / 0.15);
    out.push(<path key={`${key}${k}`} d={`M${f1(a[0])} ${f1(a[1])} A${f1(r)} ${f1(r)} 0 0 1 ${f1(b[0])} ${f1(b[1])}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '9 11' : undefined} opacity={op} />);
  }
  return out;
}

// ---- 물건 ----

/** 드럼 세트(상자 160×150 기준, 왼쪽 위 x·y). hit 0~1: 울릴 때 6px 눌렸다 튄다 */
export const DrumKit: React.FC<{x: number; y: number; s?: number; hit: number}> = ({x, y, s = 1, hit}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="s2">
      {/* 심벌 스탠드와 심벌 */}
      <path d="M24 30 V148 M24 146 L8 150 M24 146 L40 150" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
      <g transform={`rotate(${-8 + 7 * hit} 24 28)`}>
        <ellipse cx={24} cy={28} rx={28} ry={6.5} fill="#e3c26b" stroke={INK} strokeWidth={3} />
        <ellipse cx={18} cy={26.5} rx={12} ry={2} fill="#f3dc95" />
        <circle cx={24} cy={25} r={3} fill={INK} />
      </g>
      <g transform={`translate(0 ${6 * hit})`}>
        {/* 플로어 탐(오른쪽) */}
        <path d="M120 86 V138 M154 86 V138" stroke={INK} strokeWidth={3} />
        <rect x={118} y={84} width={38} height={52} rx={5} fill={LIGHT} stroke={INK} strokeWidth={3} />
        <rect x={118} y={84} width={12} height={52} rx={4} fill="#fff" />
        <ellipse cx={137} cy={84} rx={19} ry={6} fill="#fff" stroke={INK} strokeWidth={3} />
        {/* 베이스 드럼: 앞면 둥근 판, 테, 줄조임 */}
        <circle cx={76} cy={104} r={45} fill="#c9ced5" stroke={INK} strokeWidth={3} />
        <circle cx={76} cy={104} r={37} fill="#fff" stroke={INK} strokeWidth={2} />
        <circle cx={76} cy={104} r={18} fill="#f1f2f4" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <rect key={a} x={74} y={57} width={4} height={9} rx={2} fill={INK} transform={`rotate(${a} 76 104)`} />
        ))}
        <path d="M44 146 L36 150 M108 146 L116 150" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        {/* 탐(위) */}
        <rect x={52} y={44} width={46} height={26} rx={5} fill={LIGHT} stroke={INK} strokeWidth={3} />
        <rect x={52} y={44} width={14} height={26} rx={4} fill="#fff" />
        <ellipse cx={75} cy={44} rx={23} ry={7} fill="#fff" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  </g>
);

/** 기타 앰프(상자 120×130 기준) */
export const Amp: React.FC<{x: number; y: number; s?: number; hit: number}> = ({x, y, s = 1, hit}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="s2">
      <path d="M40 12 Q60 -4 80 12" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <rect x={0} y={10} width={120} height={120} rx={12} fill={BODY} stroke={INK} strokeWidth={3} />
      <rect x={8} y={18} width={104} height={22} rx={5} fill={LIGHT} />
      {[24, 42, 60, 78].map((cx) => (
        <circle key={cx} cx={cx} cy={29} r={5} fill={INK} />
      ))}
      <rect x={10} y={48} width={100} height={74} rx={8} fill="#555b64" />
      <g transform={`translate(60 85) scale(${1 + 0.06 * hit})`}>
        <circle r={30} fill="#4b5058" stroke={BODY2} strokeWidth={2} />
        <circle r={20} fill={BODY2} />
        <circle r={8} fill="#6b717a" />
      </g>
    </g>
  </g>
);

/** 메인 스피커(상자 130×190 기준). 알갱이가 닿으면 우퍼가 부푼다 */
export const PA: React.FC<{x: number; y: number; s?: number; hit: number}> = ({x, y, s = 1, hit}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="s2">
      <path d="M6 2 H124 L116 188 H14 Z" fill={BODY} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M10 6 H30 L26 184 H18Z" fill="#4b5058" />
      <rect x={30} y={16} width={70} height={42} rx={10} fill={BODY2} stroke={INK} strokeWidth={2} />
      <ellipse cx={65} cy={37} rx={20} ry={9} fill={INK} />
      <g transform={`translate(65 124) scale(${1 + 0.05 * hit})`}>
        <circle r={47} fill="#555b64" stroke={INK} strokeWidth={3} />
        <circle r={40} fill="none" stroke="#6b717a" strokeWidth={3} />
        <circle r={34} fill={BODY2} />
        <circle r={12} fill={GRY} />
      </g>
    </g>
  </g>
);

/** 방송실 스피커(상자 150×190) + 책상까지 내려가는 받침대. fold 1 → 0: 책상 쪽으로 접혀 들어간다 */
export const Monitor: React.FC<{x: number; y: number; desk: number; fold: number}> = ({x, y, desk, fold}) =>
  fold <= 0.01 ? null : (
    <g transform={`translate(0 ${desk}) scale(1 ${fold}) translate(0 ${-desk})`}>
      <rect x={x + 68} y={y + 186} width={14} height={desk - y - 186} fill="#9aa0a8" stroke={INK} strokeWidth={2} />
      <rect x={x + 40} y={desk - 12} width={70} height={12} rx={4} fill="#9aa0a8" stroke={INK} strokeWidth={2} />
      <g className="s2">
        <rect x={x} y={y} width={150} height={190} rx={18} fill="#f1f2f4" stroke={INK} strokeWidth={3} />
        <rect x={x + 4} y={y + 4} width={24} height={182} rx={12} fill="#fff" />
        <circle cx={x + 75} cy={y + 44} r={19} fill={BODY2} stroke={INK} strokeWidth={2} />
        <circle cx={x + 75} cy={y + 44} r={7} fill={GRY} />
        <circle cx={x + 75} cy={y + 125} r={46} fill="#555b64" stroke={INK} strokeWidth={3} />
        <circle cx={x + 75} cy={y + 125} r={36} fill={BODY2} />
        <circle cx={x + 75} cy={y + 125} r={12} fill={GRY} />
      </g>
    </g>
  );

/** 휴대폰(몸체·화면·카메라·홈 막대). 화면 안 글자와 막대는 부르는 쪽이 그린다 */
export const Phone: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g className="s2">
    <rect x={x} y={y} width={w} height={h} rx={30} fill={BODY2} stroke={INK} strokeWidth={3} />
    <rect x={x + 10} y={y + 36} width={w - 20} height={h - 70} rx={14} fill="#f6f7f9" />
    <circle cx={x + w / 2} cy={y + 19} r={5} fill="#6b717a" />
    <rect x={x + w / 2 - 26} y={y + h - 22} width={52} height={6} rx={3} fill={GRY} />
  </g>
);

/** 헤드폰(상자 140×178 × s, 왼쪽 위 x·y. 줄 끝이 (x + 70s, y + 178s)). tilt = 까딱이는 각도 */
export const Headphones: React.FC<{x: number; y: number; s?: number; tilt?: number}> = ({x, y, s = 1, tilt = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${tilt} 70 120)`}>
    <g className="s2">
      <path d="M20 104 C18 26 122 26 120 104" fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
      <path d="M20 104 C18 26 122 26 120 104" fill="none" stroke={BODY} strokeWidth={14} strokeLinecap="round" />
      <path d="M30 70 C40 42 100 42 110 70" fill="none" stroke="#6b717a" strokeWidth={4} strokeLinecap="round" />
      <rect x={0} y={86} width={36} height={74} rx={15} fill={BODY} stroke={INK} strokeWidth={3} />
      <rect x={28} y={92} width={14} height={62} rx={7} fill={GRY} stroke={INK} strokeWidth={2} />
      <rect x={104} y={86} width={36} height={74} rx={15} fill={BODY} stroke={INK} strokeWidth={3} />
      <rect x={98} y={92} width={14} height={62} rx={7} fill={GRY} stroke={INK} strokeWidth={2} />
      <rect x={6} y={96} width={8} height={54} rx={4} fill="#4b5058" />
      <path d="M18 160 C18 176 70 168 70 178" fill="none" stroke={BODY} strokeWidth={5} strokeLinecap="round" />
    </g>
  </g>
);

/** 앉은 사람(뒷모습: 뒤통수·두 귀·목·어깨, 앞에 장의자 등받이). 머리 가운데 cx·cy, 반지름 50 × s */
export const Seated: React.FC<{cx: number; cy: number; s?: number}> = ({cx, cy, s = 1}) => (
  <g transform={`translate(${cx} ${cy}) scale(${s})`}>
    <g className="s2">
      {/* 몸통: 셔츠, 오른쪽(빛 반대쪽)에 그늘 */}
      <path d="M-80 150 C-82 100 -64 70 -30 62 L30 62 C64 70 82 100 80 150 Z" fill={SHIRT} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M30 62 C64 70 82 100 80 150 L52 150 C54 110 46 82 24 66Z" fill={SHIRT_SH} />
      <path d="M-4 70 C-6 100 -4 126 0 150" fill="none" stroke={SHIRT_SH} strokeWidth={3} />
      {/* 목 */}
      <path d="M-20 28 L-22 66 C-8 74 8 74 22 66 L20 28Z" fill={SK.shade} stroke={SK.line} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M-30 62 C-14 76 14 76 30 62" fill="none" stroke={SHIRT_SH} strokeWidth={7} strokeLinecap="round" />
      {/* 귀 */}
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(${k * 49} 6) scale(${k} 1)`}>
          <ellipse cx={0} cy={0} rx={11} ry={18} fill={SK.base} stroke={SK.line} strokeWidth={2.5} />
          <path d="M3 -12 C10 -6 10 8 3 12" fill="none" stroke={SK.line} strokeWidth={2} strokeLinecap="round" />
        </g>
      ))}
      {/* 머리: 살갗(목덜미)과 머리카락 */}
      <circle r={50} fill={SK.base} stroke={SK.line} strokeWidth={3} />
      <path d="M-14 38 C-6 46 6 46 14 38 L18 47 C6 52 -6 52 -18 47Z" fill={SK.shade} />
      <path d="M-51 6 C-54 -40 -28 -57 0 -57 C28 -57 54 -40 51 6 C47 24 30 36 0 38 C-30 36 -47 24 -51 6Z" fill={HAIR} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M-34 -36 C-14 -50 16 -50 34 -36 C14 -42 -12 -42 -34 -30Z" fill={HAIR_HI} />
      <path d="M-24 26 C-16 32 -8 34 0 34 M24 26 C16 32 8 34 0 34" fill="none" stroke={HAIR_HI} strokeWidth={2} />
      {/* 장의자 등받이 */}
      <rect x={-100} y={112} width={200} height={34} rx={8} fill="#b98256" stroke="#5a3a22" strokeWidth={3} />
      <rect x={-97} y={133} width={194} height={11} rx={4} fill="#95633d" />
      <path d="M-90 122 H90" stroke="#d29c6e" strokeWidth={3} strokeLinecap="round" />
    </g>
  </g>
);

/** 손(검지로 손잡이를 민다). 손가락 끝이 (x, y). press면 그림자가 짧아진다 */
export const Hand: React.FC<{x: number; y: number; press: boolean; op?: number}> = ({x, y, press, op = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(-24)`} opacity={op}>
    <g className={press ? 's3 down' : 's3'}>
      <path d="M-6 132 L-10 176 L54 176 L50 130Z" fill={SHIRT} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M-18 58 C-32 64 -36 100 -28 126 C-18 146 34 148 46 128 C56 108 54 74 40 62 C26 54 2 54 -18 58Z" fill={SK.base} stroke={SK.line} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M30 64 C46 74 50 104 42 128 C36 138 26 142 20 142 C34 120 36 90 30 64Z" fill={SK.shade} />
      <rect x={-12} y={0} width={24} height={80} rx={12} fill={SK.base} stroke={SK.line} strokeWidth={2.5} />
      <rect x={-7} y={4} width={14} height={14} rx={6} fill={SK.light} stroke={SK.line} strokeWidth={1.4} />
      <path d="M-8 44 Q0 48 8 44" fill="none" stroke={SK.line} strokeWidth={1.6} strokeLinecap="round" />
      <path d="M14 74 Q24 70 36 76 M14 96 Q26 92 40 98" fill="none" stroke={SK.line} strokeWidth={1.8} strokeLinecap="round" opacity={0.7} />
      <path d="M-26 86 C-44 92 -44 114 -28 118 C-16 120 -4 108 -6 96Z" fill={SK.base} stroke={SK.line} strokeWidth={2.5} strokeLinejoin="round" />
    </g>
  </g>
);

/** 손잡이(밝은 덮개, 가운데 금). 가로 w × 세로 h, 가운데가 (cx, cy) */
export const Cap: React.FC<{cx: number; cy: number; w: number; h: number; scale?: number; press?: boolean}> = ({cx, cy, w, h, scale = 1, press}) =>
  scale <= 0 ? null : (
    <g className={press ? 's3 down' : 's3'} transform={`translate(${cx} ${cy}) scale(${scale})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill="#f1f2f4" stroke={INK} strokeWidth={3} />
      {w > h ? <rect x={-w / 2 + 8} y={-2} width={w - 16} height={4} rx={2} fill={INK} /> : <rect x={-2} y={-h / 2 + 8} width={4} height={h - 16} rx={2} fill={INK} />}
    </g>
  );

/** 믹서 몸체: 먹색 칸 + 위 모서리의 밝은 띠(두 톤). strips = [첫 줄 x, 줄 수, 간격, 위 y, 아래 y]: 채널 줄의 생김새(낮은 대비의 손잡이 점과 페이더 홈)를 그린다. 움직이지 않는 몸체의 결이라 밝게 그리지 않는다 */
export const MixerBody: React.FC<{x: number; y: number; w: number; h: number; strips?: [number, number, number, number, number]}> = ({x, y, w, h, strips}) => (
  <g>
    <g className="s1">
      <rect x={x} y={y} width={w} height={h} rx={26} fill={INK} />
    </g>
    <rect x={x + 10} y={y + 8} width={w - 20} height={10} rx={5} fill="#3a3f46" />
    {strips
      ? Array.from({length: strips[1]}, (_, i) => {
          const cx = strips[0] + i * strips[2];
          const [y0, y1] = [strips[3], strips[4]];
          return (
            <g key={i}>
              <circle cx={cx} cy={y0 + 8} r={8} fill="#2f343a" />
              <circle cx={cx} cy={y0 + 34} r={8} fill="#2f343a" />
              <rect x={cx - 3} y={y0 + 56} width={6} height={y1 - y0 - 56} rx={3} fill="#2f343a" />
              <rect x={cx - 12} y={y0 + 56 + (y1 - y0 - 56) * (0.35 + 0.1 * (i % 3))} width={24} height={12} rx={3} fill="#4b5058" />
            </g>
          );
        })
      : null}
  </g>
);

/** 다음에 커질 자리(노란 점선) */
export const Zone: React.FC<{r: Rect; op?: number}> = ({r, op = 1}) =>
  op <= 0 ? null : <rect x={r[0]} y={r[1]} width={r[2]} height={r[3]} rx={26} fill="none" stroke={YEL} strokeWidth={6} strokeDasharray="22 14" opacity={op} />;

/** 체크 표시(초록 원 + 흰 체크) */
export const Check: React.FC<{x: number; y: number; r?: number; scale?: number}> = ({x, y, r = 28, scale = 1}) =>
  scale <= 0 ? null : (
    <g className="s3" transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle r={r} fill={GRN} />
      <path d={`M${-r * 0.5} 0 L${-r * 0.12} ${r * 0.38} L${r * 0.55} ${-r * 0.4}`} fill="none" stroke="#fff" strokeWidth={r * 0.26} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
