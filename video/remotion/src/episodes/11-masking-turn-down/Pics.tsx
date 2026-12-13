import React from 'react';
import {GRAY, GREEN, GROOVE, INK, MUTED, RED, YELLOW} from './Art';

// 11 그림 넷(고침 2, A는 고침 4에서 3D): A 무대 전체(3D는 Stage3D.tsx, 여기는 그 위의 2D), B 주파수 지도, C 귀 속 높이별 칸(B 안에서 언덕이 칸으로 잘린다), D 지도 + 믹서(채널 EQ → AUX 샌드).
// 좌표는 화면(1080×1920) 그대로이고 기획자의 스토리보드 생성기(video/episodes/11-masking-turn-down/tools/gen.py) 값을 옮겼다.
// 그림은 받은 값만 그린다. 값은 Episode.tsx가 시각 t의 식으로 계산한다. 커버(Cover.tsx)도 같은 그림을 멈춘 값으로 그린다.
// 언덕 모양(voiceLv·guitarLv·keysLv·notch)은 gen.py와 같은 설명용 그림값이다. 화면에 숫자로 내지 않는다.

export type P = [number, number];
export type Rect = [number, number, number, number];
export const KEYS = '#3a3f47'; // 건반 언덕: 기타(회색)와 갈리는 짙은 먹회색

export const pts = (p: P[]) => 'M' + p.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L');
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

const Groove: React.FC<{d: string; w: number}> = ({d, w}) => <path d={d} stroke={GROOVE} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
export const Txt: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'start' | 'middle' | 'end'; o?: number; children: React.ReactNode}> = ({x, y, s, w = 700, c = MUTED, a = 'start', o = 1, children}) => (
  <text x={x} y={y} fontSize={s} fontWeight={w} fill={c} textAnchor={a} opacity={o} letterSpacing="-0.02em">
    {children}
  </text>
);

/** 손잡이. 홈 높이(cy)에서 솟아오른다(rise 0~1) */
const Cap: React.FC<{x: number; cy: number; w: number; h: number; rise?: number; down?: boolean}> = ({x, cy, w, h, rise = 1, down}) =>
  rise <= 0 ? null : (
    <g className={down ? 's3 down' : 's3'} transform={`translate(0 ${cy}) scale(1 ${(0.3 + 0.7 * Math.min(1, rise)).toFixed(3)}) translate(0 ${-cy})`} opacity={Math.min(1, rise * 3)}>
      <rect x={x} y={cy - h / 2} width={w} height={h} rx={8} fill="#f1f2f4" stroke={INK} strokeWidth={3} />
      <line x1={x + 6} x2={x + w - 6} y1={cy} y2={cy} stroke={INK} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
const Ghost: React.FC<{x: number; cy: number; w: number; h: number; o: number}> = ({x, cy, w, h, o}) =>
  o <= 0 ? null : <rect x={x} y={cy - h / 2} width={w} height={h} rx={8} fill="none" stroke="#8a8f97" strokeWidth={3} strokeDasharray="8 6" opacity={o} />;
export const Dash: React.FC<{r: Rect; o: number}> = ({r, o}) =>
  o <= 0 ? null : <rect x={r[0]} y={r[1]} width={r[2]} height={r[3]} rx={20} fill="none" stroke={YELLOW} strokeWidth={6} strokeDasharray="20 12" opacity={o} />;

/* ------------------------------------------------------------------ 주파수 지도(가로 = 높이, 20 Hz~20 kHz 로그 눈금, 언덕 = 그 높이에서의 크기) */
const gauss = (f: number, fc: number, w: number) => {
  const u = Math.log2(f / fc) / w;
  return Math.exp(-u * u);
};
export const voiceLv = (f: number) => (f < 90 || f > 9000 ? 0 : 0.62 * gauss(f, 230, 1.0) + 0.42 * gauss(f, 800, 1.3) + 0.5 * gauss(f, 2900, 0.6));
export const guitarLv = (f: number) => (f < 230 || f > 7000 ? 0 : 0.55 * gauss(f, 900, 1.6) + 0.55 * gauss(f, 3000, 0.7));
export const keysLv = (f: number) => (f < 240 || f > 6000 ? 0 : 0.62 * gauss(f, 600, 1.3) + 0.45 * gauss(f, 2800, 0.8));
/** 2~4 kHz를 깎은 EQ(가운데 2.83 kHz). d = 깊이(0~1) */
export const notch = (f: number, d: number) => 1 - d * gauss(f, 2830, 0.55);

/** 그림 칸(언덕이 서는 자리): 가로 x0~x1, 바닥 base, 꼭대기 top(크기 1의 높이) */
export type Plot = {x0: number; x1: number; top: number; base: number};
export const fx = (p: Plot, f: number) => p.x0 + (Math.log10(f / 20) / 3) * (p.x1 - p.x0);
/** 악기 언덕 하나의 상태: 높이 배율 h, 채움(1 = 칠한 언덕, 0 = 점선 테두리), EQ로 판 깊이 dn(0~1), AUX 샌드 크기 vol */
export type Inst = {h: number; fill: number; dn: number; vol: number};
export type MapS = {
  vk: number; // 목소리 언덕 높이 배율(올리면 1.6)
  g: Inst;
  k: Inst;
  band: number; // 노란 띠(2~4 kHz)가 위에서 내려온 정도
  red: number; // 띠 테두리 빨강
  glow: number; // 목소리 언덕의 띠 안 테두리 노란 빛
  ghostV: number; // 덮인 목소리 윗선이 점선으로 비치는 정도
  cut: number; // 0 = 언덕, 1 = 귀 속 칸(한 옥타브씩 아홉 칸)
  lit: {i: number; o: number}[]; // 칸 위의 불
  dimBand: number; // 띠 칸의 목소리 막대가 옅어진 정도
};
export const MAP0: MapS = {vk: 1, g: {h: 1, fill: 1, dn: 0, vol: 1}, k: {h: 1, fill: 1, dn: 0, vol: 1}, band: 0, red: 0, glow: 0, ghostV: 0, cut: 0, lit: [], dimBand: 0};
const instLv = (fn: (f: number) => number, s: Inst) => (f: number) => fn(f) * s.h * s.vol * notch(f, 0.7 * s.dn);
const vLv = (s: MapS) => (f: number) => voiceLv(f) * s.vk;

function hillPath(p: Plot, lv: (f: number) => number) {
  const H = p.base - p.top;
  const q: P[] = [];
  for (let i = 0; i <= 120; i++) {
    const f = 20 * Math.pow(10, (3 * i) / 120);
    q.push([fx(p, f), p.base - lv(f) * H]);
  }
  return pts(q) + ` L${p.x1} ${p.base} L${p.x0} ${p.base} Z`;
}
// 한 옥타브씩 아홉 칸(31.25 Hz~16 kHz). 2~4 kHz가 일곱째(6)
export const SLOTS: [number, number][] = Array.from({length: 9}, (_, i) => [31.25 * 2 ** i, 62.5 * 2 ** i]);
export const BAND_SLOT = 6;

/** 칸 하나 안의 언덕 조각이 막대로 바뀌는 모양(u 0~1). side 0 = 왼쪽 절반(목소리), 1 = 오른쪽 절반(악기) */
function slicePath(p: Plot, lv: (f: number) => number, i: number, gap: number, u: number, side: 0 | 1) {
  const [f0, f1] = SLOTS[i];
  const H = p.base - p.top;
  const a0 = fx(p, f0);
  const a1 = fx(p, f1);
  const xs0 = a0 + gap;
  const xs1 = a1 - gap;
  const cw = (a1 - a0 - 8 - 12) / 2;
  const b0 = a0 + 4 + 4 + side * (cw + 4);
  const lc = lv(Math.sqrt(f0 * f1));
  const q: P[] = [];
  for (let j = 0; j <= 16; j++) {
    const f = f0 * Math.pow(f1 / f0, j / 16);
    const xr = xs0 + ((fx(p, f) - a0) / (a1 - a0)) * (xs1 - xs0);
    q.push([lerp(xr, b0 + (cw * j) / 16, u), lerp(p.base - lv(f) * H, p.base - lc * H, u)]);
  }
  return pts(q) + ` L${q[16][0].toFixed(1)} ${p.base} L${q[0][0].toFixed(1)} ${p.base} Z`;
}

export const FreqMap: React.FC<{p: Plot; s: MapS; mini?: boolean; id: string}> = ({p, s, mini, id}) => {
  const sw = mini ? 3 : 4;
  const H = p.base - p.top;
  const bx0 = fx(p, 2000);
  const bx1 = fx(p, 4000);
  const v = vLv(s);
  const g = instLv(guitarLv, s.g);
  const k = instLv(keysLv, s.k);
  const cut = s.cut;
  const u = clamp01((cut - 0.3) / 0.7);
  const gap = 4 * Math.min(1, cut * 3);
  const insts: [(f: number) => number, Inst, string][] = [
    [k, s.k, KEYS],
    [g, s.g, GRAY],
  ];
  const bandH = (H + 10) * s.band;
  return (
    <g>
      {/* 띠(뒤): 노란 면. 칸으로 잘리면 칸 테두리가 대신한다 */}
      {s.band > 0 && cut < 1 ? <rect x={bx0} y={p.top - 10} width={bx1 - bx0} height={bandH} fill={YELLOW} opacity={0.28 * (1 - cut)} /> : null}
      {[100, 1000, 10000].map((f) => (
        <line key={f} x1={fx(p, f)} y1={p.top - 10} x2={fx(p, f)} y2={p.base} stroke="#e3e6ea" strokeWidth={2} opacity={1 - cut} />
      ))}
      {cut <= 0 ? (
        <>
          <path d={hillPath(p, v)} fill={GREEN} stroke="#0a7548" strokeWidth={sw} />
          {insts.map(([lv, st, col]) => (
            <g key={col}>
              {st.fill > 0 ? <path d={hillPath(p, lv)} fill={col} fillOpacity={0.92 * st.fill} stroke={INK} strokeOpacity={st.fill} strokeWidth={sw - 1} /> : null}
              {st.fill < 1 ? <path d={hillPath(p, lv)} fill="none" stroke={col} strokeWidth={sw} strokeDasharray={mini ? '8 6' : '12 9'} opacity={1 - st.fill} /> : null}
            </g>
          ))}
        </>
      ) : (
        <>
          {SLOTS.map(([f0, f1], i) => (
            <rect key={i} x={fx(p, f0) + gap} y={p.top + 30} width={fx(p, f1) - fx(p, f0) - 2 * gap} height={H - 30} rx={10} fill="#f1f2f4"
              stroke={i === BAND_SLOT ? YELLOW : '#d5d8dd'} strokeWidth={i === BAND_SLOT ? 6 : 2} opacity={Math.min(1, cut * 2)} />
          ))}
          {SLOTS.map((_, i) => (
            <g key={i}>
              <path d={slicePath(p, v, i, gap, u, 0)} fill={GREEN} opacity={i === BAND_SLOT ? 1 - 0.7 * s.dimBand : 1} />
              {insts.map(([lv, , col]) => (
                <path key={col} d={slicePath(p, lv, i, gap, u, 1)} fill={col === KEYS && u > 0.5 ? GRAY : col} fillOpacity={0.92} />
              ))}
            </g>
          ))}
          {s.lit.map(({i, o}) => {
            const [f0, f1] = SLOTS[i];
            const lc = (fn: (f: number) => number) => fn(Math.sqrt(f0 * f1));
            const col = lc(v) > Math.max(lc(g), lc(k)) ? GREEN : GRAY;
            return o > 0 ? (
              <g key={i} className="s3" transform={`translate(${(fx(p, f0) + fx(p, f1)) / 2} ${p.top - 4}) scale(${o})`}>
                <circle r={16} fill={col} stroke={INK} strokeWidth={3} />
              </g>
            ) : null;
          })}
        </>
      )}
      {/* 띠 테두리(앞) */}
      {s.band > 0 && cut < 1 ? (
        <rect x={bx0} y={p.top - 10} width={bx1 - bx0} height={bandH} fill="none" stroke={s.red > 0.5 ? RED : YELLOW} strokeWidth={mini ? 3 : 5} opacity={1 - cut} />
      ) : null}
      {s.glow > 0 && cut <= 0 ? (
        <>
          <clipPath id={`${id}-band`}>
            <rect x={bx0} y={p.top - 60} width={bx1 - bx0} height={H + 60} />
          </clipPath>
          <path d={hillPath(p, v)} fill="none" stroke={YELLOW} strokeWidth={mini ? 5 : 8} clipPath={`url(#${id}-band)`} opacity={s.glow} strokeLinejoin="round" />
        </>
      ) : null}
      {s.ghostV > 0 && cut <= 0 ? (
        <>
          <clipPath id={`${id}-bandg`}>
            <rect x={bx0 - 40} y={p.top - 60} width={bx1 - bx0 + 80} height={H + 60} />
          </clipPath>
          <path d={hillPath(p, v)} fill="none" stroke="#0a7548" strokeWidth={sw + 1} strokeDasharray="10 8" clipPath={`url(#${id}-bandg)`} opacity={s.ghostV} />
        </>
      ) : null}
      <line x1={p.x0} y1={p.base} x2={p.x1} y2={p.base} stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** 크기 막대: 여덟 칸(아래 다섯 초록, 노랑, 빨강 둘). n = 켜진 칸 수, blink = 맨 위 켜진 칸이 깜빡이는 정도 */
const Meter: React.FC<{x: number; yb: number; n: number; blink: number}> = ({x, yb, n, blink}) => (
  <g>
    {Array.from({length: 8}, (_, i) => {
      const on = i < Math.round(n);
      const c = on ? (i < 5 ? GREEN : i === 5 ? YELLOW : RED) : '#d5d8dd';
      return <rect key={i} x={x} y={yb - i * 26} width={30} height={20} rx={4} fill={c} opacity={on && i === Math.round(n) - 1 ? 1 - 0.7 * blink : 1} />;
    })}
  </g>
);

/* ------------------------------------------------------------------ A 무대(3D, Stage3D.tsx) 위에 얹는 2D: 귀 칸(작은 지도), 말풍선, 고리·딱지·테두리 */
// 귀 칸은 판 왼쪽, 보컬 귀 높이에 둔다(기타·건반은 보컬 오른쪽 뒤라 가리지 않는다)
export const A_EAR: Rect = [54, 470, 300, 250]; // 귀에 들리는 소리(작은 지도) → B로 커지는 자리
// 작은 지도 칸: 큰 지도(B_PLOT)를 같은 비율로 줄인 것(가로 260). 그래서 A → B가 같은 언덕이 그대로 커지는 모양이 된다
export const B_PLOT: Plot = {x0: 94, x1: 946, top: 564, base: 1118};
const AK = 260 / 852;
export const A_PLOT: Plot = {x0: 74, x1: 334, top: 532, base: 532 + (1118 - 564) * AK};
export const ROW_NAME = {v: '목소리', g: '기타', k: '건반'} as const;
export type Row = keyof typeof ROW_NAME;
export const ROW_COL: Record<Row, string> = {v: GREEN, g: GRAY, k: KEYS};

export type AS = {
  map: MapS;
  card: number; // 귀 칸이 나온 정도(0~1)
  ear: P; // 보컬 귀(화면)
  mouth: P; // 보컬 입(화면, 지금 카메라)
  balloon: number;
  balloonRot: number;
  wedge: number; // 발밑 모니터 고리
  wedgeAt: P;
  chips: {p: P; text: string; o: number}[];
  target?: {r: Rect; o: number};
};

const Chip: React.FC<{p: P; text: string; o: number}> = ({p, text, o}) => {
  const w = text.length * 30 + 36;
  return o <= 0 ? null : (
    <g className="s3" transform={`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) scale(${o})`}>
      <rect x={-w / 2} y={-25} width={w} height={50} rx={24} fill={INK} />
      <Txt x={0} y={10} s={28} w={700} c="#fff" a="middle">{text}</Txt>
    </g>
  );
};

export const PicA: React.FC<{s: AS; id?: string}> = ({s, id = 'a'}) => {
  const [mx, my] = s.mouth;
  // 말풍선: 입 오른쪽 위. 판 위 끝(410)을 넘지 않는다
  const bx = mx + 74;
  const by = Math.max(410, my - 160);
  const cx = bx + 130;
  const cy = by + 48;
  return (
    <svg className="layer" width={1080} height={1920}>
      {s.card > 0 ? (
        <g opacity={Math.min(1, s.card * 1.5)} transform={`translate(${A_EAR[0] + A_EAR[2]} ${s.ear[1]}) scale(${(0.6 + 0.4 * Math.min(1, s.card)).toFixed(3)}) translate(${-(A_EAR[0] + A_EAR[2])} ${-s.ear[1]})`}>
          <g className="s2">
            <rect x={A_EAR[0]} y={A_EAR[1]} width={A_EAR[2]} height={A_EAR[3]} rx={30} fill="#fff" stroke="#d5d8dd" strokeWidth={2} />
          </g>
          <Txt x={74} y={512} s={28} w={800} c={INK}>귀에 들리는 소리</Txt>
          <FreqMap p={A_PLOT} s={s.map} mini id={`${id}-m`} />
          <line x1={A_EAR[0] + A_EAR[2] + 2} y1={s.ear[1]} x2={s.ear[0] - 19} y2={s.ear[1]} stroke={YELLOW} strokeWidth={5} strokeDasharray="12 9" />
          <circle cx={s.ear[0]} cy={s.ear[1]} r={16} fill="none" stroke={YELLOW} strokeWidth={5} />
        </g>
      ) : null}
      {s.wedge > 0 ? (
        <ellipse cx={s.wedgeAt[0]} cy={s.wedgeAt[1]} rx={74} ry={36} fill="none" stroke={YELLOW} strokeWidth={6} strokeDasharray="16 10" opacity={s.wedge} />
      ) : null}
      {s.chips.map((c) => (
        <Chip key={c.text} {...c} />
      ))}
      {s.balloon > 0 ? (
        <g className="s3" transform={`translate(${cx} ${cy}) rotate(${s.balloonRot}) scale(${s.balloon}) translate(${-cx} ${-cy})`}>
          <path d={`M${bx + 14} ${by + 58} L${mx + 16} ${my - 4} L${bx + 30} ${by + 80}Z`} fill="#fff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <rect x={bx} y={by} width={260} height={96} rx={22} fill="#fff" stroke={INK} strokeWidth={3} />
          <rect x={bx + 4} y={by + 56} width={30} height={26} fill="#fff" />
          <Txt x={cx} y={by + 40} s={30} w={800} c={INK} a="middle">제 소리 좀</Txt>
          <Txt x={cx} y={by + 78} s={30} w={800} c={INK} a="middle">더 주세요!</Txt>
        </g>
      ) : null}
      {s.target ? <Dash r={s.target.r} o={s.target.o} /> : null}
    </svg>
  );
};

/* ------------------------------------------------------------------ B 주파수 지도(C 귀 속 칸은 같은 그림의 cut) */
export const B_BOX: Rect = [54, 414, 972, 800];
const TICKS: [number, string, 'start' | 'middle' | 'end'][] = [
  [20, '20 Hz', 'start'],
  [100, '100', 'middle'],
  [1000, '1k', 'middle'],
  [10000, '10k', 'middle'],
  [20000, '20k', 'end'],
];
export type BS = {
  map: MapS;
  nums: number; // 눈금 숫자가 왼쪽부터 찍힌 개수(0~5)
  bandLabel: number; // 「또렷함 2~4 kHz」 딱지 크기
  names: [number, number, number]; // 이름 딱지(목소리·기타·건반) 크기
  meter: number; // 「모니터 전체」 막대가 보이는 정도
  meterN: number;
  meterBlink: number;
  hole: number; // 「비켜 줄 자리」 점선이 보이는 정도
  notes: [number, number]; // C의 「안 들려요」「들려요」 딱지 크기
  noNums?: boolean; // 커버: 눈금 숫자·양 끝 글자 없이
};

export const PicB: React.FC<{s: BS; id?: string}> = ({s, id = 'b'}) => {
  const p = B_PLOT;
  const cut = s.map.cut;
  const bx = (fx(p, 2000) + fx(p, 4000)) / 2;
  const NAMES: [string, number, number, string][] = [
    ['목소리', 140, 960, '#0a7548'],
    ['기타', 790, 800, GRAY],
    ['건반', 440, 680, KEYS],
  ];
  return (
    <svg className="layer" width={1080} height={1920}>
      <rect x={B_BOX[0]} y={B_BOX[1]} width={B_BOX[2]} height={B_BOX[3]} rx={30} fill="#f6f7f8" stroke="#d5d8dd" strokeWidth={2} />
      <Txt x={84} y={466} s={36} w={800} c={INK} o={1 - cut}>보컬 귀에 들리는 소리</Txt>
      <Txt x={84} y={466} s={36} w={800} c={INK} o={cut}>귀 속: 높이별 칸</Txt>
      <FreqMap p={p} s={s.map} id={`${id}-m`} />
      {!s.noNums ? (
        <>
          <Txt x={p.x0} y={p.base + 82} s={28}>← 낮은 소리</Txt>
          <Txt x={p.x1} y={p.base + 82} s={28} a="end">높은 소리 →</Txt>
          {TICKS.map(([f, label, a], i) => (
            <Txt key={f} x={fx(p, f)} y={p.base + 36} s={28} c={INK} a={a} o={clamp01(s.nums - i)}>
              {label}
            </Txt>
          ))}
        </>
      ) : null}
      {s.bandLabel > 0 && cut < 1 ? (
        <g className="s3" transform={`translate(${bx} ${p.top - 44}) scale(${s.bandLabel})`} opacity={1 - cut}>
          <rect x={-150} y={-26} width={300} height={52} rx={24} fill={YELLOW} />
          <text x={0} y={10} fontSize={30} fontWeight={700} fill={INK} textAnchor="middle">
            또렷함 <tspan fontWeight={900}>2~4 kHz</tspan>
          </text>
        </g>
      ) : null}
      {NAMES.map(([nm, x, y, col], i) =>
        s.names[i] > 0 ? (
          <g key={nm} transform={`translate(${x + (nm.length * 30 + 30) / 2} ${y + 23}) scale(${s.names[i]}) translate(${-(x + (nm.length * 30 + 30) / 2)} ${-(y + 23)})`} opacity={1 - cut}>
            <rect x={x} y={y} width={nm.length * 30 + 30} height={46} rx={23} fill="#fff" stroke={col} strokeWidth={3} />
            <Txt x={x + (nm.length * 30 + 30) / 2} y={y + 33} s={28} w={800} c={col} a="middle">{nm}</Txt>
          </g>
        ) : null,
      )}
      {s.meter > 0 ? (
        <g opacity={s.meter}>
          <Txt x={950} y={596} s={28} a="end">모니터 전체</Txt>
          <Meter x={910} yb={794} n={s.meterN} blink={s.meterBlink} />
        </g>
      ) : null}
      <Dash r={[652, 700, 106, 120]} o={s.hole} />
      {[
        ['안 들려요', 613, RED, s.notes[0]],
        ['들려요', 300, '#0a7548', s.notes[1]],
      ].map(([txt, x, col, o]) =>
        (o as number) > 0 ? (
          <g key={txt as string} className="s3" transform={`translate(${(x as number) + 110} 520) scale(${o}) translate(${-(x as number) - 110} -520)`}>
            <rect x={x as number} y={498} width={220} height={44} rx={22} fill={col as string} />
            <Txt x={(x as number) + 110} y={530} s={28} w={800} c="#fff" a="middle">{txt as string}</Txt>
          </g>
        ) : null,
      )}
    </svg>
  );
};

/* ------------------------------------------------------------------ D 지도 + 믹서(채널 EQ 칸 둘 → AUX 샌드 줄 셋) */
export const D_BOX: Rect = [54, 414, 972, 360];
export const D_PLOT: Plot = {x0: 78, x1: 946, top: 482, base: 748};
export const EQ_G: Rect = [54, 800, 450, 380];
export const EQ_K: Rect = [530, 800, 450, 380];
export const D_ROWS: Record<Row, number> = {v: 900, g: 1006, k: 1112};
export const D_HX: Record<Row | 'low', number> = {v: 560, g: 820, k: 800, low: 380};
const eqPlot = (r: Rect): Plot => ({x0: r[0] + 24, x1: r[0] + r[2] - 24, top: r[1] + 92, base: r[1] + r[3] - 44});
/** EQ 칸의 2~4k 손잡이 자리(손가락이 닿는 곳) */
export const eqKnob = (r: Rect, dn: number): P => {
  const p = eqPlot(r);
  return [fx(p, 2830), (p.top + p.base) / 2 + dn * 70];
};

const EqPanel: React.FC<{r: Rect; name: string; dn: number; press: boolean}> = ({r, name, dn, press}) => {
  const p = eqPlot(r);
  const mid = (p.top + p.base) / 2;
  const q: P[] = [];
  for (let i = 0; i <= 80; i++) {
    const f = 20 * Math.pow(10, (3 * i) / 80);
    q.push([fx(p, f), mid + dn * 70 * gauss(f, 2830, 0.55)]);
  }
  const [kx, ky] = eqKnob(r, dn);
  return (
    <g>
      <g className="s2">
        <rect x={r[0]} y={r[1]} width={r[2]} height={r[3]} rx={24} fill="#fff" stroke={INK} strokeWidth={3} />
      </g>
      <Txt x={r[0] + 22} y={r[1] + 44} s={28} w={800} c={INK}>{name} 채널 EQ</Txt>
      <rect x={fx(p, 2000)} y={p.top} width={fx(p, 4000) - fx(p, 2000)} height={p.base - p.top} fill={YELLOW} opacity={0.25} />
      <line x1={p.x0} y1={mid} x2={p.x1} y2={mid} stroke="#c9cdd3" strokeWidth={2} strokeDasharray="6 6" />
      <path d={pts(q)} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <g className={press ? 's3 down' : 's3'}>
        <circle cx={kx} cy={ky} r={20} fill="#f1f2f4" stroke={INK} strokeWidth={3} />
      </g>
      <Txt x={kx} y={p.base + 32} s={28} a="middle">2~4k</Txt>
    </g>
  );
};

export type DS = {
  map: MapS;
  title: string;
  eq: number; // EQ 칸이 보이는 정도(접히면 0)
  gdn: number;
  kdn: number;
  press: 'g' | 'k' | null;
  aux: number; // AUX 줄이 솟은 정도
  hx: Record<Row, number>;
  auxPress: Row | null;
  keep: number; // 「그대로」 딱지 크기
};

export const PicD: React.FC<{s: DS; id?: string}> = ({s, id = 'd'}) => (
  <svg className="layer" width={1080} height={1920}>
    <rect x={D_BOX[0]} y={D_BOX[1]} width={D_BOX[2]} height={D_BOX[3]} rx={30} fill="#f6f7f8" stroke="#d5d8dd" strokeWidth={2} />
    <Txt x={80} y={456} s={30} w={800} c={INK}>{s.title}</Txt>
    <FreqMap p={D_PLOT} s={s.map} mini id={`${id}-m`} />
    {s.eq > 0 ? (
      <g opacity={s.eq} transform={`translate(0 ${((1 - s.eq) * 60).toFixed(1)})`}>
        <EqPanel r={EQ_G} name="기타" dn={s.gdn} press={s.press === 'g'} />
        <EqPanel r={EQ_K} name="건반" dn={s.kdn} press={s.press === 'k'} />
      </g>
    ) : null}
    {s.aux > 0 ? (
      <g opacity={Math.min(1, s.aux * 2)}>
        <Txt x={64} y={828} s={30} w={800} c={INK}>믹서 · 보컬 모니터로 보내는 양 (AUX 샌드)</Txt>
        {(Object.keys(D_ROWS) as Row[]).map((r) => {
          const cy = D_ROWS[r];
          const orig = D_HX[r];
          const hx = s.hx[r];
          return (
            <g key={r} transform={`translate(0 ${cy}) scale(1 ${(0.3 + 0.7 * s.aux).toFixed(3)}) translate(0 ${-cy})`}>
              <g className="s2">
                <rect x={54} y={cy - 40} width={190} height={80} rx={20} fill="#fff" stroke={INK} strokeWidth={3} />
              </g>
              <circle cx={84} cy={cy} r={10} fill={ROW_COL[r]} stroke={INK} strokeWidth={2} />
              <Txt x={104} y={cy + 11} s={30} w={800} c={INK}>{ROW_NAME[r]}</Txt>
              <Groove d={pts([[262, cy], [924, cy]])} w={28} />
              <line x1={262} y1={cy} x2={Math.max(262, hx)} y2={cy} stroke={ROW_COL[r]} strokeWidth={12} strokeLinecap="round" />
              <Ghost x={orig} cy={cy} w={44} h={72} o={hx < orig - 4 ? 1 : 0} />
              <Cap x={hx} cy={cy} w={44} h={72} down={s.auxPress === r} />
            </g>
          );
        })}
        {s.keep > 0 ? (
          <g className="s3" transform={`translate(${s.hx.v + 124} ${D_ROWS.v}) scale(${s.keep}) translate(${-s.hx.v - 124} ${-D_ROWS.v})`}>
            <rect x={s.hx.v + 64} y={D_ROWS.v - 22} width={120} height={44} rx={22} fill={INK} />
            <Txt x={s.hx.v + 124} y={D_ROWS.v + 10} s={28} w={700} c="#fff" a="middle">그대로</Txt>
          </g>
        ) : null}
      </g>
    ) : null}
  </svg>
);
