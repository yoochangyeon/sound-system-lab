import React from 'react';
import {combResponseDb} from '../../../../../src/audio/dsp/comb';

// 13 판 위의 2D 부품: 믹서 조각, 「들리는 소리」 작은 칸, 마이크 이름 딱지, C 파형 겹치기, D 빗살 곡선.
// 좌표는 1080×1920 화면 그대로(판 x 30~1050, y 390~1290). 모든 값은 Episode가 시각 t로 계산해 넘긴다.
// 곡선은 사이트의 combResponseDb(src/audio/dsp/comb.ts)를 바로 쓴다(하나일 때 = 0 dB, 섞으면 마루 +6 dB).

export const INK = '#15171a';
export const GRN = '#14c476';
export const RED = '#f0443c';
export const YEL = '#ffbe1a';
const f1 = (n: number) => n.toFixed(1);

/** 0~4,000 Hz를 x0~x1에 고르게 펴고 0 dB = y0, dB당 pxdb, 바닥 floor dB. frac만큼만 그린다 */
export function combPath(x0: number, x1: number, y0: number, pxdb: number, tau: number, g: number, frac = 1, floor = -24) {
  const n = 320;
  let d = '';
  for (let i = 0; i <= Math.round(n * frac); i++) {
    const db = g > 0.001 ? Math.max(floor, combResponseDb((4000 * i) / n, tau, false, g)) : 0;
    d += (i ? 'L' : 'M') + f1(x0 + ((x1 - x0) * i) / n) + ' ' + f1(y0 - db * pxdb);
  }
  return d;
}

// ── 믹서 조각(A, D의 s7): 먹색 몸통에 채널 1·2. 홈은 몸통보다 밝은 회색, 손잡이는 밝은 회색에 가로 홈 한 줄
export const CH_X = [810, 910]; // 2026-12-13 고침: 오른쪽 버튼 기둥(x 940~)에 2번 손잡이·손가락이 가리지 않게 20px 왼쪽으로
export const capY = (f: number) => 1050 - 250 * f; // 손잡이 위끝: 올림 800, 내림 1050
const ROLE = ['메인', '서브'];
export const Mixer: React.FC<{f: [number, number]; held: boolean; rise: number; roles?: [number, number]}> = ({f, held, rise, roles = [0, 0]}) => (
  <div className="mixer" style={{transform: `scaleY(${rise})`, opacity: Math.min(1, rise * 2)}}>
    <div className="mbody" />
    <div className="mname">믹서</div>
    {CH_X.map((x, i) => (
      <React.Fragment key={i}>
        <div className="mlamp" style={{left: x - 10, background: f[i] > 0.05 ? GRN : '#4b5058'}} />
        <div className="mgroove" style={{left: x - 5}} />
        <div className={'mcap' + (held && i === 1 ? ' held' : '')} style={{left: x - 28, top: capY(f[i])}} />
        <div className="mnum" style={{left: x - 22}}>
          {i + 1}
        </div>
        {roles[i] > 0 ? (
          <div className="mrole" style={{left: x - 50, transform: `scale(${roles[i]})`}}>
            {ROLE[i]}
          </div>
        ) : null}
      </React.Fragment>
    ))}
  </div>
);

// ── 「들리는 소리」 작은 칸(A): 점선 = 하나일 때, g = 2번 페이더(0이면 초록 곧은 선, 같은 크기면 빨간 빗살, 서브(0.5)면 얕은 초록 빗살)
const combCol = (g: number) => (g > 0.75 ? RED : GRN);
export const MiniBox: React.FC<{g: number; op: number}> = ({g, op}) => (
  <div className="minibox" style={{opacity: op}}>
    <div className="mtitle">들리는 소리</div>
    <svg className="layer" width={1080} height={1920} style={{left: -770, top: -420}}>
      <line x1={790} y1={545} x2={972} y2={545} stroke="#c3c8cf" strokeWidth={3} strokeDasharray="8 8" />
      <path d={combPath(790, 972, 545, 2.9, 1, g)} stroke={combCol(g)} strokeWidth={g > 0.75 ? 5 : 6} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  </div>
);

/** 마이크 이름 딱지(불 = 그 채널이 켜졌는가) */
export const LampTag: React.FC<{x: number; y: number; text: string; on: boolean; op?: number}> = ({x, y, text, on, op = 1}) =>
  op > 0 ? (
    <div className="mtag" style={{left: x, top: y, opacity: op}}>
      <i style={{background: on ? GRN : '#c3c8cf'}} />
      {text}
    </div>
  ) : null;

// ── C 파형(고침 3: 네 단계 중 2~4단계). 한 그림 안에서 모양을 바꾼다(12편 방법): 부품마다 C1·C2·C3 자리를 두고 m12(C1 → C2)·m23(C2 → C3) 값 하나로 섞는다.
// C1 떨림과 파형: 「공기의 떨림」 줄(세로 짧은 선, 촘촘한 곳 = 눌림) 아래에 큰 파형 하나. 마루가 눌린 곳 바로 아래에 온다
// C2 더하기: 줄 셋(마이크 1, 마이크 2, 섞은 소리). 마이크 2는 off px 늦게 시작한다(170 = 떨림 한 번 → 마루끼리, 255 = 한 번 반 → 마루와 골)
// C3 박자: 같은 늦음(꺾쇠 100px)을 두 음높이에 댄다. 왼쪽 높은 음(떨림 한 번 100px → 한 박), 오른쪽 낮은 음(200px → 반 박)
type Wv = {xa: number; xb: number; Y: number; A: number; P: number; xs: number; ph: number};
const C1W: Wv = {xa: 120, xb: 950, Y: 840, A: 120, P: 276, xs: 160, ph: -Math.PI / 2}; // y = 840 + 120·cos(2π(x − 160)/276): 마루가 x 298·574·850
const C2W: Wv = {xa: 270, xb: 940, Y: 580, A: 60, P: 170, xs: 270, ph: 0};
const C3W: Wv = {xa: 260, xb: 590, Y: 610, A: 55, P: 100, xs: 260, ph: 0};
const mixW = (a: Wv, b: Wv, u: number): Wv => ({
  xa: a.xa + (b.xa - a.xa) * u,
  xb: a.xb + (b.xb - a.xb) * u,
  Y: a.Y + (b.Y - a.Y) * u,
  A: a.A + (b.A - a.A) * u,
  P: a.P + (b.P - a.P) * u,
  xs: a.xs + (b.xs - a.xs) * u,
  ph: a.ph + (b.ph - a.ph) * u,
});
const wv = (w: Wv, x: number) => w.A * Math.sin((2 * Math.PI * (x - w.xs)) / w.P + w.ph);
/** w를 xa부터 frac만큼 그린다. off가 있으면 off만큼 늦은 같은 파형을 더한 소리(섞은 소리)다 */
function wPath(w: Wv, frac: number, off = -1): [string, number, number] {
  const xe = w.xa + (w.xb - w.xa) * frac;
  let d = '';
  let x = w.xa;
  let y = w.Y;
  for (; x <= xe + 0.01; x += 3) {
    y = w.Y - (off < 0 ? wv(w, x) : wv(w, x) + wv(w, x - off));
    d += (d ? 'L' : 'M') + f1(x) + ' ' + f1(y);
  }
  return [d, x - 3, y];
}
const STRIP = {x0: 120, x1: 950, y0: 480, y1: 600};
const R3Y = [610, 800, 1020];
const LO = {x0: 630, x1: 950, P: 200};
const R3 = 100; // 늦음 꺾쇠(두 칸 모두 같은 길이)

export type StepS = {
  op: number;
  tf: string;
  m12: number;
  m23: number;
  // C1
  shift: number;
  draw1: number;
  crest: [number, number]; // [점, 딱지] 크기
  trough: [number, number];
  // C2
  w2: number;
  off: number;
  w3: number;
  mark: number;
  plus: number;
  slide: number;
  // C3
  beatHi: number[];
  legend: number;
  labHi: number;
  lo1: number;
  lo2: number;
  braceMove: number;
  beatLo: number[];
  labLo: number;
  sumHi: number;
  sumLo: number;
  chipHi: number;
  chipLo: number;
};

const pen = (p: [string, number, number], frac: number) => (frac > 0 && frac < 1 ? <circle cx={p[1]} cy={p[2]} r={13} fill={YEL} stroke={INK} strokeWidth={3} /> : null);
const brace = (x: number, op: number, dy = 0) => (
  <path d={`M${x} ${R3Y[1] - 84 + dy} L${x} ${R3Y[1] - 70 + dy} L${x + R3} ${R3Y[1] - 70 + dy} L${x + R3} ${R3Y[1] - 84 + dy}`} stroke={YEL} strokeWidth={7} fill="none" opacity={op} />
);
const beat = (x: number, sc: number, key: number) =>
  sc > 0 ? (
    <line key={key} x1={x} y1={R3Y[0] - 55 - 34 + 11 * (1 - sc)} x2={x} y2={R3Y[0] - 55 - 12 - 11 * (1 - sc)} stroke={YEL} strokeWidth={8} strokeLinecap="round" />
  ) : null;

export const Steps: React.FC<{s: StepS}> = ({s}) => {
  const {m12, m23} = s;
  // 마이크 1 파형: C1 → C2 → C3
  const w1 = mixW(mixW(C1W, C2W, m12), C3W, m23);
  const p1 = wPath(w1, m12 > 0 ? 1 : s.draw1);
  // 마이크 2: C2에서 off만큼 늦게, C3에서 떨림 한 번(100px) 늦게
  const w2 = {...mixW(C2W, C3W, m23)};
  w2.Y = 760 + (R3Y[1] - 760) * m23;
  w2.xa = w2.xs + (s.off + (R3 - s.off) * m23);
  const p2 = wPath(w2, s.w2);
  // 섞은 소리(C2 줄 셋째)
  const w3 = {...C2W, Y: 990, xa: C2W.xs + s.off};
  const p3 = wPath(w3, s.w3, s.off);
  const sumAmp = Math.abs(2 * Math.cos((Math.PI * s.off) / C2W.P));
  const sumCol = sumAmp > 1 ? GRN : RED;
  // C2 노란 점선: 마이크 2의 첫 마루 자리
  const xc = C2W.xs + s.off + C2W.P / 4;
  const yc1 = C2W.Y - wv(C2W, xc);
  const crestTop = yc1 < C2W.Y;
  // C1 「공기의 떨림」 줄
  const air: number[] = [];
  for (let u = STRIP.x0 - C1W.P; u < STRIP.x1 + C1W.P; u += 15) {
    const x = u + s.shift + 40 * Math.sin((2 * Math.PI * (u - STRIP.x0)) / C1W.P);
    if (x >= STRIP.x0 && x <= STRIP.x1) air.push(x);
  }
  const c1op = 1 - Math.min(1, m12 * 1.6);
  const crX = STRIP.x0 + 40 + C1W.P * 1.5;
  const trX = STRIP.x0 + 40 + C1W.P * 2;
  // C3 오른쪽 칸(낮은 음)
  const lw1: Wv = {xa: LO.x0, xb: LO.x1, Y: R3Y[0], A: 55, P: LO.P, xs: LO.x0, ph: 0};
  const lw2: Wv = {...lw1, Y: R3Y[1], xa: LO.x0 + R3};
  const lp1 = wPath(lw1, s.lo1);
  const lp2 = wPath(lw2, s.lo2);
  const hs = wPath({...C3W, Y: R3Y[2], xa: C3W.xs + R3}, s.sumHi, R3);
  const ls = wPath({...lw1, Y: R3Y[2], xa: LO.x0 + R3}, s.sumLo, R3);
  const rowY = [C2W.Y + (R3Y[0] - C2W.Y) * m23, 760 + (R3Y[1] - 760) * m23, 990 + (R3Y[2] - 990) * m23];
  const rx0 = C2W.xa + (C3W.xa - C2W.xa) * m23;
  const rx1 = C2W.xb + (C3W.xb - C2W.xb) * m23;
  return (
    <div className="layer zl" style={{opacity: s.op, transform: s.tf}}>
      {c1op > 0 ? (
        <>
          <div className="ftitle" style={{left: 70, top: 408, opacity: c1op}}>
            공기의 떨림 → 파형
          </div>
          <div className="strip" style={{left: 110, top: 470, opacity: c1op, transform: `scaleY(${1 - m12})`}} />
        </>
      ) : null}
      {m12 > 0 && m23 < 1 ? (
        <div className="ftitle" style={{left: 70, top: 408, opacity: Math.min(1, m12 * 2) * (1 - Math.min(1, m23 * 2))}}>
          두 마이크가 받은 소리 · 믹서에서 더하기
        </div>
      ) : null}
      <svg className="layer" width={1080} height={1920}>
        {/* 바닥선: C1은 하나, C2·C3는 셋 */}
        {m12 < 1 ? <line x1={w1.xa} y1={w1.Y} x2={w1.xb} y2={w1.Y} stroke="#e3e6ea" strokeWidth={3} opacity={1 - m12} /> : null}
        {m12 > 0
          ? rowY.map((y, i) => <line key={i} x1={rx0} y1={y} x2={rx1} y2={y} stroke="#e3e6ea" strokeWidth={3} opacity={m12} />)
          : null}
        {m23 > 0 ? R3Y.map((y) => <line key={'lo' + y} x1={LO.x0} y1={y} x2={LO.x1} y2={y} stroke="#e3e6ea" strokeWidth={3} opacity={m23} />) : null}
        {/* C1 공기 줄 */}
        {c1op > 0 ? (
          <g opacity={c1op} transform={`translate(0 ${470 * m12}) scale(1 ${1 - m12})`}>
            {air.map((x, i) => (
              <line key={i} x1={x} y1={STRIP.y0 + 6} x2={x} y2={STRIP.y1 - 6} stroke="#7d848d" strokeWidth={5} strokeLinecap="round" />
            ))}
          </g>
        ) : null}
        {/* 파형 */}
        {m12 > 0 || s.draw1 > 0 ? <path d={p1[0]} stroke={GRN} strokeWidth={m12 > 0.5 ? 7 : 8} fill="none" strokeLinejoin="round" /> : null}
        {s.w2 > 0 ? <path d={p2[0]} stroke={GRN} strokeWidth={7} fill="none" strokeLinejoin="round" /> : null}
        {s.w3 > 0 && m23 < 1 ? <path d={p3[0]} stroke={sumCol} strokeWidth={8} fill="none" strokeLinejoin="round" opacity={1 - Math.min(1, m23 * 2)} /> : null}
        {/* C1 마루·골 */}
        {s.crest[0] > 0 && c1op > 0 ? (
          <g opacity={c1op}>
            <line x1={crX} y1={STRIP.y1 + 4} x2={crX} y2={C1W.Y - C1W.A} stroke={YEL} strokeWidth={5} strokeDasharray="10 8" />
            <circle cx={crX} cy={C1W.Y - C1W.A} r={15 * s.crest[0]} fill={YEL} stroke={INK} strokeWidth={3} />
          </g>
        ) : null}
        {s.trough[0] > 0 && c1op > 0 ? <circle cx={trX} cy={C1W.Y + C1W.A} r={15 * s.trough[0]} fill={YEL} stroke={INK} strokeWidth={3} opacity={c1op} /> : null}
        {/* C2 노란 점선과 점 */}
        {s.mark > 0 ? (
          <g opacity={s.mark}>
            <line x1={xc} y1={C2W.Y - 90} x2={xc} y2={760 + 80} stroke={YEL} strokeWidth={5} strokeDasharray="10 8" />
            <circle cx={xc} cy={yc1} r={13} fill={YEL} stroke={INK} strokeWidth={3} />
            <circle cx={xc} cy={760 - 60} r={13} fill={YEL} stroke={INK} strokeWidth={3} />
          </g>
        ) : null}
        {s.slide > 0 ? (
          <g opacity={s.slide}>
            <path d={`M${C2W.xs + 170} ${760 - 100} L${C2W.xs + 240} ${760 - 100}`} stroke={INK} strokeWidth={5} />
            <path d={`M${C2W.xs + 236} ${760 - 112} L${C2W.xs + 258} ${760 - 100} L${C2W.xs + 236} ${760 - 88} Z`} fill={INK} />
          </g>
        ) : null}
        {/* C3 박 막대·꺾쇠·오른쪽 칸 */}
        {m23 > 0 ? brace(C3W.xs, Math.min(1, Math.max(0, (m23 - 0.6) / 0.4))) : null}
        {/* 같은 꺾쇠가 오른쪽 칸으로 옮겨 간다. 「늦음 = 한 박」 글자 위로 넘어가게 살짝 들어 올린다 */}
        {s.braceMove > 0 ? brace(C3W.xs + (LO.x0 - C3W.xs) * s.braceMove, 1, -48 * Math.sin(Math.PI * s.braceMove)) : null}
        {s.beatHi.map((sc, k) => beat(C3W.xs + C3W.P / 4 + k * C3W.P, sc, k))}
        {s.beatLo.map((sc, k) => beat(LO.x0 + LO.P / 4 + k * LO.P, sc, 10 + k))}
        {s.lo1 > 0 ? <path d={lp1[0]} stroke={GRN} strokeWidth={6} fill="none" strokeLinejoin="round" /> : null}
        {s.lo2 > 0 ? <path d={lp2[0]} stroke={GRN} strokeWidth={6} fill="none" strokeLinejoin="round" /> : null}
        {s.sumHi > 0 ? <path d={hs[0]} stroke={GRN} strokeWidth={8} fill="none" strokeLinejoin="round" /> : null}
        {s.sumLo > 0 ? <path d={ls[0]} stroke={RED} strokeWidth={8} fill="none" strokeLinejoin="round" /> : null}
        {m12 === 0 ? pen(p1, s.draw1) : null}
        {pen(p2, s.w2)}
        {m23 === 0 ? pen(p3, s.w3) : null}
        {pen(lp1, s.lo1)}
        {pen(lp2, s.lo2)}
        {pen(hs, s.sumHi)}
        {pen(ls, s.sumLo)}
      </svg>
      {/* C1 글자 */}
      {c1op > 0 ? (
        <>
          <div className="flab" style={{left: STRIP.x0 + s.shift + C1W.P * 0.5 - 40, top: 614, width: 80, textAlign: 'center', opacity: c1op, fontSize: 28}}>
            눌림
          </div>
          <div className="flab muted" style={{left: STRIP.x0 + s.shift + C1W.P - 40, top: 614, width: 80, textAlign: 'center', opacity: c1op}}>
            풀림
          </div>
          {s.crest[1] > 0 ? (
            <div className="tag green" style={{left: crX + 26, top: C1W.Y - C1W.A - 64, height: 50, opacity: c1op, transform: `scale(${s.crest[1]})`}}>
              마루 · 솟은 곳
            </div>
          ) : null}
          {s.trough[1] > 0 ? (
            <div className="tag" style={{left: trX - 120, top: C1W.Y + C1W.A + 18, height: 50, opacity: c1op, transform: `scale(${s.trough[1]})`}}>
              골 · 꺼진 곳
            </div>
          ) : null}
        </>
      ) : null}
      {/* C2 글자 */}
      {s.mark > 0 ? (
        <>
          <div className="flab" style={{left: xc - 82, top: crestTop ? yc1 - 40 : yc1 - 4, opacity: s.mark}}>
            {crestTop ? '마루' : '골'}
          </div>
          <div className="flab" style={{left: xc + 22, top: 760 - 60 - 40, opacity: s.mark}}>
            마루
          </div>
        </>
      ) : null}
      {s.plus > 0 ? (
        <div className="tag" style={{left: 54, top: 846, height: 54, opacity: 1 - Math.min(1, m23 * 2), transform: `scale(${s.plus})`}}>
          믹서에서 ＋
        </div>
      ) : null}
      {m12 > 0 ? (
        <div className="mtag" style={{left: 54, top: 990 - 27 + (R3Y[2] - 990) * m23, opacity: m12}}>
          섞은 소리
        </div>
      ) : null}
      {/* C3 글자 */}
      {m23 > 0 ? (
        <div className="ftitle ink" style={{left: C3W.xa, top: 428, opacity: m23}}>
          높은 음 · 빠른 떨림 <Num n={1} size={32} />
        </div>
      ) : null}
      {s.lo1 > 0 ? (
        <div className="ftitle ink" style={{left: LO.x0, top: 428, opacity: Math.min(1, s.lo1 * 3)}}>
          낮은 음 · 느린 떨림 <Num n={2} size={32} />
        </div>
      ) : null}
      {s.legend > 0 ? (
        <div className="flab muted" style={{left: C3W.xa, top: 470, fontSize: 26, opacity: s.legend}}>
          노란 막대 = 한 박
        </div>
      ) : null}
      {s.labHi > 0 ? (
        <div className="flab" style={{left: C3W.xs + R3 + 26, top: R3Y[1] - 100, fontSize: 28, transform: `scale(${s.labHi})`, transformOrigin: '0 50%'}}>
          늦음 = 한 박
        </div>
      ) : null}
      {s.labLo > 0 ? (
        <div className="flab" style={{left: LO.x0 + R3 + 26, top: R3Y[1] - 100, fontSize: 28, transform: `scale(${s.labLo})`, transformOrigin: '0 50%'}}>
          늦음 = 반 박
        </div>
      ) : null}
      {s.chipHi > 0 ? (
        <div className="tag green" style={{left: 260, top: 1204, height: 54, transform: `scale(${s.chipHi})`}}>
          박자 맞음 → 커져요
        </div>
      ) : null}
      {s.chipLo > 0 ? (
        <div className="tag red" style={{left: 630, top: 1204, height: 54, transform: `scale(${s.chipLo})`}}>
          엇박 → 지워져요
        </div>
      ) : null}
    </div>
  );
};

// ── D 빗살 곡선: 가로 0~4,000 Hz 고른 간격(x 90~700), 0 dB = y 600, +6 dB = y 500, 바닥 −24 dB = y 1000
export const GX0 = 90;
export const GX1 = 700;
export const Y0 = 600;
export const PXDB = 16.7;
export const fx = (f: number) => GX0 + ((GX1 - GX0) * f) / 4000;
export type CombS = {
  tau: number;
  g: number;
  draw: number;
  dots: number;
  /** 바닥 빨간 점의 크기. 다섯째부터는 넷째 값을 쓴다 */
  teeth: number[];
  teethLab: number;
  callout: number;
  comb: number;
  fill: number;
  lost: number;
  op: number;
  tf: string;
};
const TEETH = ['반 박', '1박 반', '2박 반', '3박 반'];

/** 빠진 음: −6 dB보다 더 파인 곳을 −6 dB 선과 곡선 사이로 채운다 */
function fillPaths(tau: number, g: number) {
  const out: string[] = [];
  const n = 400;
  let seg: string[] = [];
  let xa = 0;
  let xb = 0;
  const yb = f1(Y0 + 6 * PXDB);
  for (let i = 0; i <= n; i++) {
    const db = Math.max(-24, combResponseDb((4000 * i) / n, tau, false, g));
    const x = GX0 + ((GX1 - GX0) * i) / n;
    if (db < -6) {
      if (!seg.length) xa = x;
      xb = x;
      seg.push(f1(x) + ' ' + f1(Y0 - db * PXDB));
    } else if (seg.length) {
      out.push(`M${f1(xa)} ${yb} L${seg.join(' L')} L${f1(xb)} ${yb} Z`);
      seg = [];
    }
  }
  return out;
}

export const Comb: React.FC<{s: CombS}> = ({s}) => {
  const col = combCol(s.g);
  const xp = GX0 + (GX1 - GX0) * s.draw;
  const yp = Y0 - Math.max(-24, combResponseDb(4000 * s.draw, s.tau, false, s.g)) * PXDB;
  const notches: number[] = [];
  for (let f = 1000 / (2 * s.tau); f < 4000; f += 1000 / s.tau) notches.push(f);
  const ly = 1084; // 박 이름 줄 아래로 내린 범례(고침 3)
  return (
    <div className="layer zl" style={{opacity: s.op, transform: s.tf}}>
      <div className="dbox" />
      <div className="ftitle" style={{left: 74, top: 426}}>
        섞은 소리 · 음높이마다 크기
      </div>
      <svg className="layer" width={1080} height={1920}>
        <line x1={GX0} y1={Y0} x2={GX1} y2={Y0} stroke="#9aa0a8" strokeWidth={4} strokeDasharray="12 10" />
        <line x1={GX0} y1={1012} x2={GX1} y2={1012} stroke={INK} strokeWidth={3} />
        {s.fill > 0 ? fillPaths(s.tau, s.g).map((d, i) => <path key={i} d={d} fill={RED} opacity={0.35 * s.fill} />) : null}
        {s.draw > 0 ? <path d={combPath(GX0, GX1, Y0, PXDB, s.tau, s.g, s.draw)} stroke={col} strokeWidth={7} fill="none" strokeLinejoin="round" /> : null}
        {s.draw > 0 && s.draw < 1 ? <circle cx={xp} cy={yp} r={14} fill={YEL} stroke={INK} strokeWidth={3} /> : null}
        {s.dots > 0 ? (
          <g opacity={s.dots}>
            <circle cx={fx(1000)} cy={Y0 - 6.02 * PXDB - 60 * (1 - s.dots)} r={18} fill={GRN} stroke={INK} strokeWidth={3} />
            <circle cx={fx(500)} cy={Y0 + 24 * PXDB - 60 * (1 - s.dots)} r={18} fill={RED} stroke={INK} strokeWidth={3} />
          </g>
        ) : null}
        {notches.map((f, i) => {
          const sc = s.teeth[Math.min(i, s.teeth.length - 1)];
          return sc > 0 && s.g > 0.03 ? (
            <circle key={i} cx={fx(f)} cy={Y0 - Math.max(-24, combResponseDb(f, s.tau, false, s.g)) * PXDB} r={12 * sc} fill={RED} stroke="#fff" strokeWidth={3} opacity={Math.max(0, Math.min(1, (s.g - 0.55) / 0.35))} />
          ) : null;
        })}
        {s.comb > 0 ? (
          // 빗 그림: 등(아래)과 살 넷이 아래에서 올라와 파인 자리 넷의 끝으로 들어간다
          <g opacity={Math.min(1, s.comb * 2)} transform={`translate(0 ${170 * (1 - s.comb)})`}>
            <rect x={fx(300)} y={1040} width={fx(3700) - fx(300)} height={22} rx={8} fill={INK} />
            {[500, 1500, 2500, 3500].map((f) => (
              <rect key={f} x={fx(f) - 8} y={930} width={16} height={116} rx={6} fill={INK} />
            ))}
          </g>
        ) : null}
      </svg>
      {s.teethLab > 0
        ? TEETH.map((nm, i) =>
            s.teeth[i] > 0 ? (
              <div key={nm} className="flab" style={{left: fx(500 + 1000 * i) - 60, top: 1040, width: 120, textAlign: 'center', color: RED, fontSize: 26, opacity: s.teethLab, transform: `scale(${s.teeth[i]})`}}>
                {nm}
              </div>
            ) : null,
          )
        : null}
      {s.dots > 0 ? (
        <>
          <div className="flab" style={{left: fx(1000) + 26, top: 474, opacity: s.dots}}>
            <Num n={1} />
          </div>
          <div className="flab" style={{left: fx(500) + 28, top: 950, opacity: s.dots}}>
            <Num n={2} />
          </div>
        </>
      ) : null}
      <div className="flab muted" style={{left: GX0, top: ly}}>
        낮은 음
      </div>
      <div className="flab muted" style={{left: GX1 - 100, top: ly}}>
        높은 음
      </div>
      <div className="flab muted" style={{left: GX0, top: ly + 46}}>
        - - 하나일 때 &nbsp;━ 둘을 섞었을 때
      </div>
      {s.callout > 0 ? (
        <div className="tag" style={{left: 240, top: 900, height: 50, transform: `scale(${s.callout})`}}>
          1 ms 늦으면 500 Hz부터
        </div>
      ) : null}
      {s.lost > 0 ? (
        <div className="tag red" style={{left: fx(1500) + 30, top: 860, height: 50, transform: `scale(${s.lost})`}}>
          빠진 음
        </div>
      ) : null}
    </div>
  );
};

/** 동그라미 번호(Pretendard의 ①②는 작게 찍혀 따로 그린다, 06편에서 배운 것) */
export const Num: React.FC<{n: number; size?: number}> = ({n, size = 34}) => (
  <span className="num" style={{width: size, height: size, fontSize: size * 0.68}}>
    {n}
  </span>
);

/** 콤 필터 딱지 옆의 작은 빗 그림 */
export const CombIcon: React.FC = () => (
  <svg width={44} height={30} style={{position: 'relative', marginRight: 10}}>
    <rect x={2} y={2} width={40} height={8} rx={3} fill="#fff" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x={4 + i * 7} y={9} width={3.5} height={18} rx={1.5} fill="#fff" />
    ))}
  </svg>
);
