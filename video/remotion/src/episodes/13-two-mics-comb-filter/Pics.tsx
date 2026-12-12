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

// ── C 파형 겹치기: 줄 셋(마이크 1, 마이크 2, 섞은 소리). 늦음 = 170px로 같고 떨림 한 번(P)만 바뀐다
export const ROWS = [540, 720, 950];
const WX0 = 270;
const WX1 = 940;
export const SHIFT = 170;
const AMP = 60;
export type WaveS = {P: number; w1: number; w2: number; w3: number; mark: number; arrow: number; label: number; op: number; tf: string};

function wavePts(row: number, P: number, start: number, frac: number, sum: boolean): [string, number, number] {
  const xe = start + (WX1 - start) * frac;
  let d = '';
  let x = start;
  let y = ROWS[row];
  for (; x <= xe + 0.01; x += 3) {
    const a = (2 * Math.PI * (x - WX0)) / P;
    const val = sum ? AMP * (Math.sin(a) + Math.sin(a - (2 * Math.PI * SHIFT) / P)) : AMP * Math.sin((2 * Math.PI * (x - start)) / P);
    y = ROWS[row] - val;
    d += (d ? 'L' : 'M') + f1(x) + ' ' + f1(y);
  }
  return [d, x - 3, y];
}

export const Waves: React.FC<{s: WaveS}> = ({s}) => {
  const sumAmp = Math.abs(2 * Math.cos((Math.PI * SHIFT) / s.P)); // 섞은 소리의 크기(1 = 한 마이크)
  const sumCol = sumAmp > 1 ? GRN : RED;
  const xc = WX0 + SHIFT + s.P / 4;
  const y1 = ROWS[0] - AMP * Math.sin((2 * Math.PI * (xc - WX0)) / s.P);
  const crest = y1 < ROWS[0];
  const pen = (d: [string, number, number], frac: number) => (frac > 0 && frac < 1 ? <circle cx={d[1]} cy={d[2]} r={13} fill={YEL} stroke={INK} strokeWidth={3} /> : null);
  const p1 = wavePts(0, s.P, WX0, s.w1, false);
  const p2 = wavePts(1, s.P, WX0 + SHIFT, s.w2, false);
  const p3 = wavePts(2, s.P, WX0 + SHIFT, s.w3, true);
  return (
    <div className="layer zl" style={{opacity: s.op, transform: s.tf}}>
      <div className="ftitle" style={{left: 70, top: 408}}>
        두 마이크가 받은 소리 · 음 <Num n={s.label} size={32} />
      </div>
      <svg className="layer" width={1080} height={1920}>
        {ROWS.map((r) => (
          <line key={r} x1={WX0} y1={r} x2={WX1} y2={r} stroke="#e3e6ea" strokeWidth={3} />
        ))}
        {s.w1 > 0 ? <path d={p1[0]} stroke={GRN} strokeWidth={7} fill="none" strokeLinejoin="round" /> : null}
        {s.w2 > 0 ? (
          <>
            <path d={p2[0]} stroke={GRN} strokeWidth={7} fill="none" strokeLinejoin="round" />
            <path d={`M${WX0} ${ROWS[1] - 96} L${WX0} ${ROWS[1] - 80} L${WX0 + SHIFT} ${ROWS[1] - 80} L${WX0 + SHIFT} ${ROWS[1] - 96}`} stroke={YEL} strokeWidth={6} fill="none" />
          </>
        ) : null}
        {s.w3 > 0 ? <path d={p3[0]} stroke={sumCol} strokeWidth={8} fill="none" strokeLinejoin="round" /> : null}
        {s.mark > 0 ? (
          <g opacity={s.mark}>
            <line x1={xc} y1={ROWS[0] - 90} x2={xc} y2={ROWS[1] + 80} stroke={YEL} strokeWidth={5} strokeDasharray="10 8" />
            <circle cx={xc} cy={y1} r={13} fill={YEL} stroke={INK} strokeWidth={3} />
            <circle cx={xc} cy={ROWS[1] - AMP} r={13} fill={YEL} stroke={INK} strokeWidth={3} />
          </g>
        ) : null}
        {pen(p1, s.w1)}
        {pen(p2, s.w2)}
        {pen(p3, s.w3)}
      </svg>
      {s.w2 > 0 ? (
        <div className="flab" style={{left: WX0 + 36, top: ROWS[1] - 136}}>
          늦음
        </div>
      ) : null}
      {s.mark > 0 ? (
        <>
          <div className="flab" style={{left: xc - 82, top: crest ? y1 - 40 : y1 - 4, opacity: s.mark}}>
            {crest ? '마루' : '골'}
          </div>
          <div className="flab" style={{left: xc + 22, top: ROWS[1] - AMP - 40, opacity: s.mark}}>
            마루
          </div>
        </>
      ) : null}
      {s.arrow > 0 ? (
        <div className="flab" style={{left: xc - 14, top: ROWS[1] + 90, opacity: s.arrow, fontSize: 34}}>
          ▼
        </div>
      ) : null}
      <div className="mtag" style={{left: 54, top: ROWS[2] - 27}}>
        섞은 소리
      </div>
    </div>
  );
};

// ── D 빗살 곡선: 가로 0~4,000 Hz 고른 간격(x 90~700), 0 dB = y 600, +6 dB = y 500, 바닥 −24 dB = y 1000
export const GX0 = 90;
export const GX1 = 700;
export const Y0 = 600;
export const PXDB = 16.7;
export const fx = (f: number) => GX0 + ((GX1 - GX0) * f) / 4000;
export type CombS = {tau: number; g: number; draw: number; dots: number; teeth: number; callout: number; op: number; tf: string};

export const Comb: React.FC<{s: CombS}> = ({s}) => {
  const col = combCol(s.g);
  const xp = GX0 + (GX1 - GX0) * s.draw;
  const yp = Y0 - Math.max(-24, combResponseDb(4000 * s.draw, s.tau, false, s.g)) * PXDB;
  const notches: number[] = [];
  for (let f = 1000 / (2 * s.tau); f < 4000; f += 1000 / s.tau) notches.push(f);
  return (
    <div className="layer zl" style={{opacity: s.op, transform: s.tf}}>
      <div className="dbox" />
      <div className="ftitle" style={{left: 74, top: 426}}>
        섞은 소리 · 음높이마다 크기
      </div>
      <svg className="layer" width={1080} height={1920}>
        <line x1={GX0} y1={Y0} x2={GX1} y2={Y0} stroke="#9aa0a8" strokeWidth={4} strokeDasharray="12 10" />
        <line x1={GX0} y1={1012} x2={GX1} y2={1012} stroke={INK} strokeWidth={3} />
        {s.draw > 0 ? <path d={combPath(GX0, GX1, Y0, PXDB, s.tau, s.g, s.draw)} stroke={col} strokeWidth={7} fill="none" strokeLinejoin="round" /> : null}
        {s.draw > 0 && s.draw < 1 ? <circle cx={xp} cy={yp} r={14} fill={YEL} stroke={INK} strokeWidth={3} /> : null}
        {s.dots > 0 ? (
          <g opacity={s.dots}>
            <circle cx={fx(1000)} cy={Y0 - 6.02 * PXDB - 60 * (1 - s.dots)} r={18} fill={GRN} stroke={INK} strokeWidth={3} />
            <circle cx={fx(500)} cy={Y0 + 24 * PXDB - 60 * (1 - s.dots)} r={18} fill={RED} stroke={INK} strokeWidth={3} />
          </g>
        ) : null}
        {notches.map((f, i) =>
          s.teeth > i && s.g > 0.03 ? (
            <circle key={i} cx={fx(f)} cy={Y0 - Math.max(-24, combResponseDb(f, s.tau, false, s.g)) * PXDB} r={12} fill={RED} stroke="#fff" strokeWidth={3} opacity={Math.max(0, Math.min(1, (s.g - 0.55) / 0.35))} />
          ) : null,
        )}
        {s.callout > 0 ? <line x1={fx(500)} y1={1012} x2={fx(500)} y2={1122} stroke={YEL} strokeWidth={5} opacity={s.callout} /> : null}
      </svg>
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
      <div className="flab muted" style={{left: GX0, top: 1024}}>
        낮은 음
      </div>
      <div className="flab muted" style={{left: GX1 - 100, top: 1024}}>
        높은 음
      </div>
      <div className="flab muted" style={{left: GX0, top: 1072}}>
        - - 하나일 때 &nbsp;━ 둘을 섞었을 때
      </div>
      {s.callout > 0 ? (
        <div className="tag" style={{left: 124, top: 1118, transform: `scale(${s.callout})`}}>
          1 ms 늦으면 500 Hz부터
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
