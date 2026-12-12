import React from 'react';

// 07 갈림길 그림: 마이크 → 채널 페이더 → 객석 스피커, 아래로 갈라져 AUX 센드 → 모니터 스피커.
// 좌표는 화면(1080×1920) 그대로다. 영상(Episode.tsx)과 커버(Cover.tsx)가 같이 쓴다.
// 소리는 홈 안을 흐르는 알갱이로 그린다. 알갱이의 굵기 = 그 알갱이가 페이더를 지날 때의 양이라서
// 페이더를 내리면 작아진 알갱이가 흐르는 속도(V)로 스피커까지 간다(원인 → 결과).

export const INK = '#15171a';
export const GREEN = '#14c476';
export const RED = '#f0443c';
export const YELLOW = '#ffbe1a';
const GROOVE = '#dde1e6';
const FONT = 'Pretendard Variable,sans-serif';

/** 알갱이가 흐르는 속도(px/초)와 알갱이 사이 거리. 기획서의 300px/초로는 페이더 → 모니터가 3.4초 걸려 장면 안에 결과가 안 보였다 */
export const V = 540;
const PITCH = 56;

export type Pt = [number, number];
export type TapState = 'none' | 'cand' | 'on' | 'off' | 'red';

/** 페이더 손잡이가 내려간 거리(px) → 알갱이 굵기: 맨 위 30, 조금(50) 18, 내려감(115) 8, 바닥(144) 0 */
export const thick = (p: number) => (p <= 50 ? 30 - (12 * p) / 50 : p <= 115 ? 18 - (10 * (p - 50)) / 65 : Math.max(0, 8 - (8 * (p - 115)) / 29));

/** 모니터로 가는 홈의 윗부분. g = 0이면 「뒤」에서, 1이면 「앞」에서 뗀다. 사이 값은 뿌리가 페이더 위를 넘어가는 중이다 */
export const upperPath = (g: number): Pt[] => {
  const rx = 645 - 325 * g;
  const xk = 420 - 100 * g;
  return [[rx, 610 - 70 * Math.sin(Math.PI * g)], [rx, 790], [xk, 790], [xk, 840]];
};

/** 꺾은선의 a~b 구간(거리)을 path로 */
function sub(P: Pt[], a: number, b: number) {
  let acc = 0;
  let d = '';
  for (let i = 0; i < P.length - 1; i++) {
    const [x0, y0] = P[i];
    const [x1, y1] = P[i + 1];
    const L = Math.hypot(x1 - x0, y1 - y0);
    if (L === 0) continue;
    const s = Math.max(a, acc);
    const e = Math.min(b, acc + L);
    if (e >= s) {
      const at = (u: number) => `${(x0 + ((x1 - x0) * (u - acc)) / L).toFixed(1)} ${(y0 + ((y1 - y0) * (u - acc)) / L).toFixed(1)}`;
      d += (d ? 'L' : 'M') + at(s) + 'L' + at(e);
    }
    acc += L;
  }
  return d;
}
const line = (P: Pt[]) => P.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join('');
const plen = (P: Pt[]) => P.slice(1).reduce((s, [x, y], i) => s + Math.hypot(x - P[i][0], y - P[i][1]), 0);

/** 홈 안을 흐르는 알갱이 줄. d0 = 이 꺾은선이 길 전체에서 시작하는 거리(알갱이 자리가 이어지게) */
const Grains: React.FC<{P: Pt[]; t: number; d0?: number; w: (d: number) => number; red?: (d: number) => boolean; hot?: (d: number) => boolean}> = ({P, t, d0 = 0, w, red, hot}) => {
  const L = plen(P);
  const out: React.ReactNode[] = [];
  const first = (((V * t - d0) % PITCH) + PITCH) % PITCH;
  for (let s = first - PITCH; s < L + PITCH; s += PITCH) {
    const d = d0 + s;
    let wd = w(d);
    if (wd < 1.5) continue;
    const isHot = hot?.(d);
    if (isHot) wd += 10;
    const half = (Math.max(26, wd + 4) - wd) / 2;
    const path = sub(P, Math.max(0, s - half), Math.min(L, s + half));
    if (!path) continue;
    out.push(<path key={s.toFixed(0)} d={path} fill="none" stroke={isHot ? '#0a9c5c' : red?.(d) ? RED : GREEN} strokeWidth={wd} strokeLinecap="round" strokeLinejoin="round" />);
  }
  return <>{out}</>;
};

/** 스피커 앞 음파 호. count개만 보이고 밝기가 바깥으로 번져 간다 */
const Arcs: React.FC<{cx: number; cy: number; count: number; t: number; rot?: number}> = ({cx, cy, count, t, rot = 0}) => (
  <g transform={`rotate(${rot} ${cx} ${cy})`}>
    {[0, 1, 2].map((k) => {
      const r = 16 + 15 * k;
      const a = 0.72;
      return (
        <path
          key={k}
          d={`M${cx + r * Math.cos(a)} ${cy - r * Math.sin(a)} A${r} ${r} 0 0 1 ${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`}
          fill="none"
          stroke={INK}
          strokeWidth={6}
          strokeLinecap="round"
          opacity={k < count ? 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(2 * Math.PI * (1.7 * t - k / 3))) : 0}
        />
      );
    })}
  </g>
);

const Tap: React.FC<{x: number; state: TapState; scale: number; children: React.ReactNode}> = ({x, state, scale, children}) => (
  <div className={'tap ' + state} style={{left: x - 32, top: 578, transform: `scale(${scale})`}}>
    {children}
  </div>
);

export type RigProps = {
  t: number;
  /** 페이더 손잡이가 내려간 거리(0~144px), 좌우 까딱임, 손가락이 누르는 중인지 */
  cap: number;
  capX?: number;
  pressed?: boolean;
  /** 시각 tau에 페이더를 지난 알갱이의 굵기, 모니터 길이 페이더를 따르는지(포스트), AUX 센드가 보내는 비율 */
  amt: (tau: number) => number;
  dep: (tau: number) => boolean;
  aux?: (tau: number) => number;
  knob?: number;
  geo: number;
  /** 떼는 자리를 아직 모른다: 두 홈이 점선이고 윗부분에는 소리를 그리지 않는다. alt = 1(앞)·2(뒤) 홈에만 altHead까지 흘려 보인다 */
  cand?: boolean;
  alt?: 0 | 1 | 2;
  altHead?: number;
  /** 마이크에서 이 거리까지만 소리를 그린다(길을 처음 보여 줄 때) */
  head?: number;
  sig?: number;
  tapPre: TapState;
  tapPost: TapState;
  tapScale?: number;
  dimMain?: number;
  dimMon?: number;
  qmark?: number;
  okDot?: boolean;
  flash?: number;
  /** 「앞」에서 모니터까지 길을 짚는 자리(거리) */
  trace?: number;
  children?: React.ReactNode;
};

export const Rig: React.FC<RigProps> = (p) => {
  const {t, cap, capX = 0, amt, dep, aux = () => 1, knob = 0, geo, cand, alt = 0, altHead = 0, head = Infinity, sig = 1, tapScale = 1, dimMain = 1, dimMon = 1, trace} = p;
  const mainW = (d: number) => (d > head ? 0 : 225 + d < 490 ? 30 : amt(t - (225 + d - 490) / V));
  const upW = (d: number) => (420 + d > head ? 0 : dep(t - d / V) ? amt(t - (155 + d) / V) : 30);
  const upRed = (d: number) => dep(t - d / V) && amt(t - (155 + d) / V) < 29;
  // 아래 구간(AUX 센드 → 모니터): 손잡이(x 370)를 지난 시각으로 거슬러 올라가 그때 들어온 양을 본다
  const low = (d: number) => {
    const tk = t - (d + 100) / V;
    const post = dep(tk - 375 / V);
    const a = post ? amt(tk - 755 / V) : 30;
    return {w: 1120 + d > head ? 0 : a * aux(tk), red: post && a < 29};
  };
  const U = upperPath(geo);
  const UL = plen(U);
  const audW = mainW(545);
  const mon = low(260);
  const arcs = (w: number) => (w >= 26 ? 3 : w >= 13 ? 2 : w > 2 ? 1 : 0);
  const lit = Math.round((mon.w / 30) * 8);
  const buzz = (w: number) => 1 + 0.07 * (w / 30) * Math.sin(2 * Math.PI * 7 * t);
  const hot = trace == null ? undefined : (d: number) => Math.abs(d - trace) < 80;
  const LOW: Pt[] = [[470, 935], [730, 935]];

  return (
    <div className="rig">
      <div className="panel" style={{left: 60, top: 410, width: 960, height: 660}} />
      <div className="mixer" style={{left: 250, top: 472, width: 450, height: 578}}>
        <b>믹서 안</b>
      </div>
      <div className="mixer hi" style={{left: 250, top: 472, width: 450, height: 578, opacity: p.flash ?? 0}} />

      {/* 위쪽 길: 마이크 → 페이더 → 객석 스피커. 페이더 상자 밑으로 지나간다 */}
      <svg className="layer" width={1080} height={1920}>
        <path d="M225 610H390M590 610H770" stroke={GROOVE} strokeWidth={40} />
        <g opacity={sig * (0.25 + 0.75 * dimMain)}>
          <Grains P={[[225, 610], [390, 610]]} t={t} w={mainW} />
          <Grains P={[[590, 610], [770, 610]]} t={t} d0={365} w={mainW} />
        </g>
      </svg>
      <div style={{opacity: 0.25 + 0.75 * dimMain}}>
        <div className="part" style={{left: 85, top: 510, width: 140, height: 200}}>
          <svg width={134} height={194}>
            {[0, 1].map((k) => {
              const u = (((t / 0.8 + k / 2) % 1) + 1) % 1;
              const r = 46 - 26 * u;
              return <path key={k} d={`M${58 - r} 40 A${r} ${r} 0 0 1 58 ${40 - r}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={Math.sin(Math.PI * u)} />;
            })}
            <use href="#ico-mic" x={22} y={14} width={104} height={125} />
            <text x={67} y={180} textAnchor="middle" fontSize={28} fontWeight={700} fill={INK} fontFamily={FONT}>
              마이크
            </text>
          </svg>
        </div>
        <div className="part" style={{left: 770, top: 500, width: 180, height: 220}}>
          <svg width={174} height={214}>
            <g transform={`translate(58 88) scale(${buzz(audW)}) translate(-58 -88)`}>
              <use href="#ico-speaker" x={16} y={22} width={84} height={116} />
            </g>
            <Arcs cx={104} cy={84} count={arcs(audW)} t={t} />
            <text x={87} y={196} textAnchor="middle" fontSize={28} fontWeight={700} fill={INK} fontFamily={FONT}>
              객석 스피커
            </text>
          </svg>
        </div>
        <div className="part" style={{left: 390, top: 490, width: 200, height: 260}}>
          <svg width={194} height={254}>
            <text x={97} y={34} textAnchor="middle" fontSize={28} fontWeight={700} fill={INK} fontFamily={FONT}>
              채널 페이더
            </text>
            <rect x={91} y={44} width={12} height={200} rx={6} fill="#cfd3d8" />
            {[0, 1, 2, 3, 4].map((k) => (
              <rect key={k} x={14} y={68 + k * 36} width={k % 2 ? 14 : 22} height={4} rx={2} fill="#b9bdc4" />
            ))}
          </svg>
        </div>
        <div className={'cap' + (p.pressed ? ' down' : '')} style={{left: 430 + capX, top: 540 + cap}} />
      </div>

      {/* 모니터로 갈라진 길. 뿌리가 옮겨 갈 때 페이더 위를 넘어가므로 페이더보다 위에 그린다 */}
      <svg className="layer" width={1080} height={1920}>
        <path d="M470 935H730" stroke={GROOVE} strokeWidth={40} />
        {cand ? (
          [upperPath(1), upperPath(0)].map((P, i) => (
            <g key={i} fill="none" strokeLinejoin="round">
              <path d={line(P)} stroke="#b9bdc4" strokeWidth={40} strokeDasharray="16 12" />
              <path d={line(P)} stroke="#f1f3f5" strokeWidth={30} />
              {alt === i + 1 ? <Grains P={P} t={t} w={(d) => (d > altHead ? 0 : 30)} /> : null}
            </g>
          ))
        ) : (
          <g fill="none" strokeLinejoin="round">
            <path d={line(U)} stroke={GROOVE} strokeWidth={40} strokeLinecap={geo > 0 && geo < 1 ? 'round' : 'butt'} />
            <g opacity={sig * (0.25 + 0.75 * dimMon)}>
              <Grains P={U} t={t} w={upW} red={upRed} hot={hot} />
            </g>
            {geo > 0 && geo < 1 ? <circle cx={U[0][0]} cy={U[0][1]} r={24} fill="#fff" stroke={INK} strokeWidth={5} /> : null}
          </g>
        )}
        <g opacity={sig * (0.25 + 0.75 * dimMon)}>
          <Grains P={LOW} t={t} w={(d) => low(d).w} red={(d) => low(d).red} hot={hot ? (d) => hot(UL + 150 + d) : undefined} />
        </g>
      </svg>
      <div style={{opacity: 0.25 + 0.75 * dimMon}}>
        <div className="part" style={{left: 270, top: 840, width: 200, height: 190}}>
          <svg width={194} height={184}>
            <text x={97} y={36} textAnchor="middle" fontSize={28} fontWeight={700} fill={INK} fontFamily={FONT}>
              AUX 센드
            </text>
            {[-2, -1, 0, 1, 2].map((k) => {
              const a = ((k * 55 - 90) * Math.PI) / 180;
              return <circle key={k} cx={97 + 60 * Math.cos(a)} cy={112 + 60 * Math.sin(a)} r={4.5} fill="#b9bdc4" />;
            })}
            <circle className="knob" cx={97} cy={112} r={45} fill={INK} />
            <circle cx={97} cy={112} r={28} fill="#2b2e33" />
            <line x1={97} y1={98} x2={97} y2={74} stroke={YELLOW} strokeWidth={11} strokeLinecap="round" transform={`rotate(${knob} 97 112)`} />
          </svg>
        </div>
        <div className="part" style={{left: 730, top: 840, width: 170, height: 190}}>
          <svg width={164} height={184}>
            <g transform={`translate(62 58) scale(${buzz(mon.w)}) translate(-62 -58)`}>
              <path d="M10 92 L28 26 H96 L114 92 Z" fill={INK} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
              <circle cx={62} cy={60} r={22} fill="#3a3d42" />
              <circle cx={62} cy={60} r={9} fill="#8a8f97" />
            </g>
            <Arcs cx={104} cy={40} count={arcs(mon.w)} t={t} rot={-35} />
            <text x={82} y={128} textAnchor="middle" fontSize={28} fontWeight={700} fill={INK} fontFamily={FONT}>
              모니터
            </text>
            <text x={82} y={162} textAnchor="middle" fontSize={28} fontWeight={700} fill={INK} fontFamily={FONT}>
              스피커
            </text>
          </svg>
        </div>
        <div className="lv" style={{left: 910, top: 840, width: 40, height: 190}}>
          {Array.from({length: 8}, (_, i) => (
            <i key={i} style={{top: 9 + i * 22, background: 8 - i <= lit ? (mon.red ? RED : GREEN) : '#3a3d42'}} />
          ))}
        </div>
        <div className="okdot" style={{left: 801, top: 1036, opacity: p.okDot ? 1 : 0}} />
      </div>

      <Tap x={320} state={p.tapPre} scale={tapScale}>
        앞
      </Tap>
      <Tap x={645} state={p.tapPost} scale={tapScale}>
        뒤
      </Tap>
      {p.qmark ? (
        <div className="tap cand" style={{left: 595, top: 560, width: 100, height: 100, fontSize: 64, transform: `scale(${p.qmark})`}}>
          ?
        </div>
      ) : null}
      {p.children}
    </div>
  );
};
