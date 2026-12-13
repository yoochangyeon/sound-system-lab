import React from 'react';
import {BUTTERWORTH_Q_DB, biquadResponseDb} from '../../../../../src/audio/dsp/biquad';
import {Hand, INK, MicStand, Speaker} from './Art';

// 16 그림 둘. 좌표는 기획자의 생성기(video/episodes/16-voice-eq-bands/tools/gen.py) 그대로다(1080×1920).
//  A 전체: 마이크 스탠드 → 믹서(보컬 채널) → 메인 스피커
//  B 보컬 채널 EQ: 위 먹색 EQ 화면(가로축 로그, 칸 넷, 회색 잡음·초록 목소리 덩어리, 노란 EQ 곡선), 아래 HPF 스위치·주파수·게인 손잡이
// EQ 곡선은 사이트의 biquadResponseDb(HPF 100 Hz 버터워스, 피킹 Q 1.4)로 그린다. 덩어리 모양은 설명용(gen.py의 hill)이지 잰 스펙트럼이 아니다.

export const YEL = '#ffbe1a';
export const RED = '#f0443c';
export const GRN = '#14c476';
export const DGRN = '#0a7548';

export type Zone = 'noise' | 'body' | 'clear' | 'sss';
export const ZONES: Record<Zone, [number, number, string, string]> = {
  noise: [50, 100, '잡음', '100 아래'],
  body: [200, 500, '몸통', '200~500'],
  clear: [2000, 4000, '또렷함', '2~4k'],
  sss: [6000, 9000, '치찰음', '6~9k'],
};
export const ZK: Zone[] = ['noise', 'body', 'clear', 'sss'];
export const VIEWS = {full: [50, 15000], low: [40, 1300], high: [900, 15000]} as const;

const SX0 = 130;
const SX1 = 950;
export const BASE = 850;
const DB0 = 600; // EQ 곡선의 0 dB 선
const PXDB = 12; // 곡선 1 dB = 12px(게인 −6 dB가 72px 파임)

export const fxOf = (f: number, lo: number, hi: number) => SX0 + ((SX1 - SX0) * Math.log10(f / lo)) / Math.log10(hi / lo);
export const zoneMid = (z: Zone) => Math.sqrt(ZONES[z][0] * ZONES[z][1]);
const gauss = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));

/** 주파수 손잡이 각도(도) → 주파수. 15°에서 약 1.2 kHz, −60°에서 320 Hz(몸통 칸 가운데) */
export const knobFreq = (deg: number) => 320 * 10 ** ((deg + 60) * 0.00745);
/** 게인 손잡이 각도 → dB. −45°에서 −6 dB(숫자는 화면에 쓰지 않는다) */
export const knobGain = (deg: number) => deg / 7.5;

export type Bumps = {body: number; clear: number; sss: number};

/** 목소리 덩어리 높이(px). gen.py hill과 같은 모양, HPF 값 h(0~1)만큼 100 Hz 아래가 깎인다 */
export function hill(f: number, b: Bumps, h: number) {
  const lf = Math.log10(f);
  let v = 200 * gauss(lf, 2.55, 0.5) + 90 * gauss(lf, 3.45, 0.35) + 45 * gauss(lf, 3.88, 0.12);
  if (f < 100) v *= Math.max(0, (f - 70) / 30);
  for (const z of ['body', 'clear', 'sss'] as const) {
    const lo = Math.log10(ZONES[z][0]);
    const hi = Math.log10(ZONES[z][1]);
    v += b[z] * 70 * gauss(lf, (lo + hi) / 2, ((hi - lo) / 2) * 0.9);
  }
  v *= 1 - h + h / (1 + (100 / f) ** 6);
  return Math.max(0, v);
}
const noiseH = (f: number, h: number) => (1 - h) * 120 * gauss(Math.log10(f), 1.82, 0.12);

/** EQ 곡선(dB): HPF(값 h만큼) + 피킹 하나 */
export function eqDb(f: number, h: number, ef: number, eg: number) {
  let d = 0;
  if (h > 0) d += h * biquadResponseDb({type: 'highpass', freq: 100, gainDb: 0, q: BUTTERWORTH_Q_DB}, f);
  if (eg !== 0) d += biquadResponseDb({type: 'peaking', freq: ef, gainDb: eg, q: 1.4}, f);
  return d;
}
export const eqY = (db: number) => Math.min(DB0 + 236, DB0 - db * PXDB);

export type Tag = {text: string; color: string; fg?: string; cx: number; y: number; s: number};
export type BState = {
  lo: number;
  hi: number;
  vscale: number;
  hillsIn: number;
  labelOn: number[];
  lit: Record<Zone, number>;
  sssNarrow: number;
  bumps: Bumps;
  hpf: number;
  freqDeg: number;
  gainDeg: number;
  pointOn: number;
  tags: Tag[];
  nums: {n: number; cx: number; s: number}[];
  arrows: {cx: number; y: number; op: number}[];
  deesser: {cx: number; y: number; s: number} | null;
  hand: {x: number; y: number; on: number; down: boolean} | null;
  box: number;
};

const N = 160;

/** 글자 폭 어림(딱지 가운데 맞추기용): 한글·숫자 한 칸 = 글자 크기, 빈칸 0.3 */
export const textW = (s: string, size: number) => [...s].reduce((w, c) => w + (c === ' ' ? 0.3 : /[0-9a-zA-Z·~]/.test(c) ? 0.6 : 1) * size, 0);

export const Pill: React.FC<{tg: Tag; size?: number}> = ({tg, size = 36}) => {
  const w = textW(tg.text, size) + 48;
  const x = Math.min(Math.max(tg.cx - w / 2, 108), 972 - w);
  return (
    <div className="pill" style={{left: x, top: tg.y, width: w, height: size + 30, fontSize: size, background: tg.color, color: tg.fg ?? '#fff', transform: `scale(${tg.s})`}}>
      {tg.text}
    </div>
  );
};

export const PicB: React.FC<{s: BState}> = ({s}) => {
  const {lo, hi} = s;
  const fx = (f: number) => fxOf(f, lo, hi);
  const fs = [...Array(N + 1)].map((_, i) => lo * (hi / lo) ** (i / N));
  const ef = knobFreq(s.freqDeg);
  const eg = knobGain(s.gainDeg);
  const k = s.vscale * s.hillsIn;
  const vp = fs.map((f) => [fx(f), BASE - k * hill(f, s.bumps, s.hpf)]);
  const np = fs.map((f) => [fx(f), BASE - k * noiseH(f, s.hpf)]);
  const cp = fs.map((f) => [fx(f), eqY(eqDb(f, s.hpf, ef, eg))]);
  const line = (p: number[][]) => 'M' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
  const area = (p: number[][]) => line(p) + ` L${p[p.length - 1][0].toFixed(1)} ${BASE} L${p[0][0].toFixed(1)} ${BASE} Z`;
  const kx = 188 + 74 * s.hpf;
  const knob = (cx: number, deg: number, lab: string, sub: string) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return (
      <g>
        {[...Array(11)].map((_, i) => {
          const b = ((-135 + 27 * i - 90) * Math.PI) / 180;
          return <line key={i} x1={cx + 100 * Math.cos(b)} y1={1040 + 100 * Math.sin(b)} x2={cx + 112 * Math.cos(b)} y2={1040 + 112 * Math.sin(b)} stroke="#9aa0a8" strokeWidth={5} strokeLinecap="round" />;
        })}
        <circle cx={cx} cy={1040} r={84} fill="#fff" stroke={INK} strokeWidth={6} style={{filter: 'drop-shadow(0 6px 10px rgba(21,23,26,0.35))'}} />
        <circle cx={cx} cy={1040} r={64} fill="none" stroke="#e3e6ea" strokeWidth={4} />
        <line x1={cx} y1={1040} x2={cx + 70 * Math.cos(a)} y2={1040 + 70 * Math.sin(a)} stroke={INK} strokeWidth={12} strokeLinecap="round" />
        <text x={cx} y={1190} fontSize={40} fontWeight={900} fill={INK} textAnchor="middle">
          {lab}
        </text>
        <text x={cx} y={1230} fontSize={28} fontWeight={700} fill="#555b64" textAnchor="middle">
          {sub}
        </text>
      </g>
    );
  };

  return (
    <>
      <div className="screen" />
      <svg className="layer" viewBox="0 0 1080 1920" width={1080} height={1920}>
        <defs>
          <clipPath id="e16scr">
            <rect x={100} y={450} width={880} height={460} rx={24} />
          </clipPath>
        </defs>
        <g clipPath="url(#e16scr)">
          {/* 칸 넷: 바닥 칸과 켜진 칸(노랑) */}
          {ZK.map((z, i) => {
            const a = fx(ZONES[z][0]);
            const b = fx(ZONES[z][1]);
            const op = s.labelOn[i];
            let la = a;
            let lb = b;
            if (z === 'sss' && s.sssNarrow > 0) {
              la = a + (fx(7000) - a) * s.sssNarrow;
              lb = b + (fx(7700) - b) * s.sssNarrow;
            }
            return (
              <g key={z}>
                <rect x={a} y={540} width={b - a} height={BASE - 540} fill="rgba(255,255,255,0.05)" stroke="#3a3f46" strokeWidth={2} opacity={op} />
                {s.lit[z] > 0 ? <rect x={la} y={540} width={Math.max(4, lb - la)} height={BASE - 540} fill="rgba(255,190,26,0.28)" stroke={YEL} strokeWidth={4} opacity={s.lit[z]} /> : null}
              </g>
            );
          })}
          {/* 잡음과 목소리 덩어리 */}
          {s.hpf < 1 ? <path d={area(np)} fill="rgba(154,160,168,0.45)" stroke="#9aa0a8" strokeWidth={4} opacity={1 - s.hpf} /> : null}
          <path d={area(vp)} fill="rgba(20,196,118,0.30)" stroke={GRN} strokeWidth={6} />
          {/* EQ 곡선 */}
          <path d={line(cp)} fill="none" stroke={YEL} strokeWidth={7} strokeLinejoin="round" />
          {s.pointOn > 0 ? <circle cx={fx(ef)} cy={eqY(eqDb(ef, s.hpf, ef, eg))} r={15 * s.pointOn} fill={YEL} stroke="#fff" strokeWidth={4} /> : null}
          {/* 축과 눈금 */}
          <line x1={SX0} y1={BASE} x2={SX1} y2={BASE} stroke="#cfd3d8" strokeWidth={3} />
          {[100, 1000, 10000].map((f) => (
            <g key={f}>
              <line x1={fx(f)} y1={BASE} x2={fx(f)} y2={BASE + 10} stroke="#cfd3d8" strokeWidth={3} />
              <text x={fx(f)} y={BASE + 42} fontSize={28} fontWeight={700} fill="#cfd3d8" textAnchor="middle">
                {f === 100 ? '100' : f === 1000 ? '1k' : '10k'}
              </text>
            </g>
          ))}
          {/* 칸 이름 */}
          {ZK.map((z, i) => {
            const c = fx(zoneMid(z));
            const on = s.lit[z];
            const col = on > 0.5 ? '#ffffff' : '#9aa0a8';
            const rcol = z === 'sss' && s.sssNarrow > 0.5 ? '#6b7179' : col;
            return (
              <g key={z} opacity={s.labelOn[i] * (0.75 + 0.25 * on)}>
                <text x={c} y={492} fontSize={34} fontWeight={900} fill={col} textAnchor="middle">
                  {ZONES[z][2]}
                </text>
                <text x={c} y={526} fontSize={26} fontWeight={700} fill={rcol} textAnchor="middle">
                  {ZONES[z][3]}
                </text>
              </g>
            );
          })}
        </g>
        {/* 아래 조작부: HPF 스위치, 주파수, 게인 */}
        <rect x={150} y={990} width={150} height={76} rx={38} fill={s.hpf > 0.5 ? GRN : '#c9ced4'} stroke={INK} strokeWidth={5} />
        <circle cx={kx} cy={1028} r={30} fill="#fff" stroke={INK} strokeWidth={5} style={{filter: 'drop-shadow(0 6px 10px rgba(21,23,26,0.35))'}} />
        <text x={225} y={1130} fontSize={40} fontWeight={900} fill={INK} textAnchor="middle">
          HPF
        </text>
        <text x={225} y={1170} fontSize={28} fontWeight={700} fill="#555b64" textAnchor="middle">
          아래를 자름
        </text>
        {knob(520, s.freqDeg, '주파수', '어디를')}
        {knob(800, s.gainDeg, '게인', '얼마나')}
      </svg>
      {s.tags.map((tg, i) => (tg.s > 0 ? <Pill key={i} tg={tg} /> : null))}
      {s.arrows.map((a, i) =>
        a.op > 0 ? (
          <svg key={'a' + i} className="arw" width={1} height={1} style={{left: a.cx, top: a.y, opacity: a.op}}>
            <path d="M-26 -30 L26 -30 L0 6 Z" fill={RED} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
          </svg>
        ) : null,
      )}
      {s.nums.map((n) =>
        n.s > 0 ? (
          <div key={n.n} className="num" style={{left: n.cx - 38, top: 556, transform: `scale(${n.s})`}}>
            {n.n}
          </div>
        ) : null,
      )}
      {s.deesser && s.deesser.s > 0 ? <Pill tg={{text: '디에서', color: '#fff', fg: INK, cx: s.deesser.cx, y: s.deesser.y, s: s.deesser.s}} size={34} /> : null}
      {s.box > 0 ? <div className="zbox" style={{left: 80, top: 428, width: 920, height: 504, opacity: s.box}} /> : null}
      {s.hand ? <Hand x={s.hand.x} y={s.hand.y} on={s.hand.on} down={s.hand.down} scale={1.1} /> : null}
    </>
  );
};

/** 아래 데드존 쪽으로 흐르는 소리 길(A). 구슬은 마이크 밑 → 보컬 채널 */
export const PATH_MIC: [number, number][] = [
  [205, 1190],
  [205, 1215],
  [430, 1215],
  [430, 1150],
];
export const alongPath = (p: [number, number][], u: number): [number, number] => {
  const segs = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
  let d = u * segs.reduce((a, b) => a + b, 0);
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) {
      const r = Math.min(1, d / segs[i]);
      return [p[i][0] + (p[i + 1][0] - p[i][0]) * r, p[i][1] + (p[i + 1][1] - p[i][1]) * r];
    }
    d -= segs[i];
  }
  return p[p.length - 1];
};

export type AState = {bead: [number, number] | null; clean: number; bubble: number};

export const PicA: React.FC<{s: AState}> = ({s}) => {
  const col = s.clean > 0.5 ? GRN : '#c9ced4';
  const wc = s.clean > 0.5 ? GRN : '#8a9098';
  return (
    <>
      <svg className="layer" viewBox="0 0 1080 1920" width={1080} height={1920}>
        <path d="M205 1190 L205 1215 L430 1215 L430 1150" fill="none" stroke={col} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M650 1150 L650 1215 L870 1215 L870 880" fill="none" stroke={col} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <MicStand cx={205} by={1192} hy={556} />
        {/* 메인 스피커에서 나가는 물결(멈춘 그림) */}
        {[20, 70, 120].map((r) => (
          <path key={r} d={`M${740 - r} ${600 - r * 0.6} Q${700 - r * 1.4} 680 ${740 - r} ${760 + r * 0.6}`} fill="none" stroke={wc} strokeWidth={8} strokeLinecap="round" />
        ))}
        <Speaker x={760} y={480} w={230} h={400} />
        {/* 믹서 */}
        <g style={{filter: 'drop-shadow(0 8px 16px rgba(21,23,26,0.22))'}}>
          <rect x={380} y={860} width={300} height={300} rx={20} fill="#25282d" stroke={INK} strokeWidth={3} />
        </g>
        <text x={530} y={906} fontSize={30} fontWeight={800} fill="#cfd3d8" textAnchor="middle">
          믹서
        </text>
        {[440, 500, 560, 620].map((cx, i) => (
          <g key={cx}>
            <circle cx={cx} cy={928} r={9} fill={i === 0 ? '#8a9098' : '#4b5058'} />
            <rect x={cx - 5} y={946} width={10} height={176} rx={5} fill={i === 0 ? '#8a9098' : '#4b5058'} />
            {i === 0 ? (
              <rect x={cx - 30} y={1020} width={60} height={36} rx={8} fill="#fff" style={{filter: 'drop-shadow(0 6px 10px rgba(21,23,26,0.35))'}} />
            ) : (
              <rect x={cx - 22} y={1040 + (i % 2) * 18} width={44} height={28} rx={6} fill="#5c626a" />
            )}
          </g>
        ))}
        <text x={444} y={1150} fontSize={24} fontWeight={800} fill={YEL} textAnchor="middle">
          보컬
        </text>
        {s.bead ? <circle cx={s.bead[0]} cy={s.bead[1]} r={18} fill={YEL} stroke={INK} strokeWidth={4} style={{filter: 'drop-shadow(0 6px 10px rgba(21,23,26,0.35))'}} /> : null}
      </svg>
      <div className="vpill">목소리</div>
      {s.bubble > 0 ? <Pill tg={{text: '댓글로 알려 주세요', color: DGRN, cx: 590, y: 440, s: s.bubble}} size={34} /> : null}
    </>
  );
};
