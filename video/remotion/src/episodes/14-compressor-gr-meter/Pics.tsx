import React from 'react';
import {Hand, INK, Note, SK} from '../12-dca-keep-balance/Art';

// 14 그림 여섯. 좌표와 그림값은 기획자의 생성기(video/episodes/14-compressor-gr-meter/tools/gen.py) 그대로다(1080×1920).
//  S 콘솔의 컴프 화면 → B 채널 한 줄 ↔ A 노래 크기와 페이더(한 그림, fold 값으로 접힌다) → C 컴프레서 안 → D 레이시오 확대 → E 컴프 조작부
// 파형 높이는 데시벨 눈금이다(봉우리 반높이 = dB × k). 실제 파형의 진폭(선형)과 달라 그림은 어림이다(기획서 「파형 그리는 법」).
// 모든 그림은 받은 값만으로 그린다. 값은 Episode.tsx가 시각 t의 식으로 정한다.

export {Hand};
export const YEL = '#ffbe1a';
export const RED = '#f0443c';
export const GREEN = '#14c476';
export const GRAY = '#9aa0a8';
export const DGRN = '#0a7548';
const SHADOW3 = 'drop-shadow(0 6px 10px rgba(21, 23, 26, 0.35))';
const SHADOW3D = 'drop-shadow(0 2px 4px rgba(21, 23, 26, 0.35))';
const SHADOW2 = 'drop-shadow(0 8px 16px rgba(21, 23, 26, 0.22))';

// ── 그림값(dB). gen.py 상수 ──
export const VERSE = [12, 13, 12, 13, 12];
export const CHORUS = [22, 24, 23, 25, 23, 22];
export const SONG = [...VERSE, ...CHORUS];
export const BIG = 8;
export const T0 = 21;
export const T1 = 19;
export const T_OVER = 14;
export const T_TOP = 28;
export const MAKEUP = 4.5;
export const BAND: [number, number] = [13.5, 22.5];
export const comp = (v: number, thr: number, r = 4) => (v <= thr ? v : thr + (v - thr) / r);
export const gr = (v: number, thr: number, r = 4) => v - comp(v, thr, r);
export const syl = (u: number) => 0.5 + 0.5 * Math.max(0, Math.sin(Math.PI * u)) ** 0.7;
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const f1 = (n: number) => n.toFixed(1);
const pts = (a: number[][]) => a.map(([x, y]) => `${f1(x)},${f1(y)}`).join(' ');

// ── 파형 ──
export type WaveP = {
  id: string;
  levels: number[];
  x0: number;
  sw: number;
  mid: number;
  k: number;
  thr?: number | null;
  ratio?: number;
  /** 대목마다 누름 정도(0~1): 문턱 위가 ratio:1로 눌린다 */
  press?: number[];
  add?: number;
  colors?: string[];
  /** 대목마다 문턱 밖 노란 칠의 진하기(0~1) */
  yellow?: number[];
  /** 눌린 곳에 원래 윤곽(회색 점선)과 빠진 만큼(노란 칠)을 남긴다 */
  ghost?: boolean;
  upto?: number;
  op?: number;
};

export const Wave: React.FC<WaveP> = ({id, levels, x0, sw, mid, k, thr = null, ratio = 4, press = [], add = 0, colors, yellow = [], ghost = true, upto = 1e9, op = 1}) => {
  const segs: React.ReactNode[] = [];
  const P = 14;
  for (let i = 0; i < levels.length; i++) {
    const xa = x0 + i * sw;
    if (xa >= upto) break;
    const pi = press[i] ?? 0;
    const line: number[][] = [];
    const up: number[][] = [];
    const lo: number[][] = [];
    const gu: number[][] = [];
    const gl: number[][] = [];
    const cu: number[][] = [];
    const cl: number[][] = [];
    for (let x = xa; x <= Math.min(xa + sw + 0.01, upto); x += 2.5) {
      const d0 = levels[i] * syl((x - xa) / sw);
      const d = thr != null && pi > 0 ? lerp(d0, comp(d0, thr, ratio), pi) : d0;
      const h = Math.max(0, d + add) * k;
      line.push([x, mid - h * Math.sin((2 * Math.PI * (x - x0)) / P)]);
      up.push([x, mid - h]);
      lo.push([x, mid + h]);
      if (ghost && thr != null && pi > 0 && d0 > thr) {
        const g = (d0 + add) * k;
        gu.push([x, mid - g]);
        gl.push([x, mid + g]);
        cu.push([x, mid - h]);
        cl.push([x, mid + h]);
      }
    }
    const col = colors ? colors[i] : GREEN;
    const env = pts([...up, ...lo.reverse()]);
    const ln = pts(line);
    const yi = yellow[i] ?? 0;
    segs.push(
      <g key={i}>
        <polygon points={env} fill={col} fillOpacity={0.2} />
        {gu.length > 1 ? (
          <g opacity={pi}>
            {/* 눌려 빠진 만큼: 원래 윤곽과 지금 윤곽 사이를 노랗게 */}
            <polygon points={pts([...gu, ...cu.slice().reverse()])} fill={YEL} fillOpacity={0.85} />
            <polygon points={pts([...gl, ...cl.slice().reverse()])} fill={YEL} fillOpacity={0.85} />
          </g>
        ) : null}
        <polyline points={ln} fill="none" stroke={col} strokeWidth={3} strokeLinejoin="round" />
        {yi > 0 && thr != null ? (
          <g clipPath={`url(#${id}-c)`} opacity={yi}>
            <polygon points={env} fill={YEL} fillOpacity={0.5} />
            <polyline points={ln} fill="none" stroke="#e0a000" strokeWidth={4} />
          </g>
        ) : null}
        {gu.length > 1 ? (
          <g opacity={pi}>
            <polyline points={pts(gu)} fill="none" stroke="#3d4248" strokeWidth={6} strokeDasharray="12 7" strokeLinecap="round" />
            <polyline points={pts(gl)} fill="none" stroke="#3d4248" strokeWidth={6} strokeDasharray="12 7" strokeLinecap="round" />
          </g>
        ) : null}
        {gu.length > 1 && pi > 0.02 && pi < 0.98 ? (
          // 누르는 동안만: 봉우리 위에서 아래로 누르는 화살표(손이 없는 그림에서 「눌린다」를 보이게)
          <path
            transform={`translate(${f1(xa + sw / 2)} ${f1(mid - (levels[i] + add) * k - 14 - 18 * (1 - pi))})`}
            d="M-15 -26 L15 -26 L15 -8 L26 -8 L0 18 L-26 -8 L-15 -8 Z"
            fill={YEL}
            stroke={'#15171a'}
            strokeWidth={3}
            strokeLinejoin="round"
            opacity={Math.sin(Math.PI * pi)}
          />
        ) : null}
      </g>,
    );
  }
  const a = thr != null ? mid - thr * k : 0;
  const b = thr != null ? mid + thr * k : 0;
  return (
    <g opacity={op}>
      {thr != null ? (
        <clipPath id={`${id}-c`}>
          <rect x={0} y={0} width={1080} height={a} />
          <rect x={0} y={b} width={1080} height={1920 - b} />
        </clipPath>
      ) : null}
      {segs}
    </g>
  );
};

/** 파형 윤곽만 회색 점선으로(누르기 전 파형과 견줄 때) */
export const Outline: React.FC<{levels: number[]; x0: number; sw: number; mid: number; k: number; add: number; op: number}> = ({levels, x0, sw, mid, k, add, op}) => {
  if (op <= 0) return null;
  const up: number[][] = [];
  const lo: number[][] = [];
  const n = levels.length;
  for (let j = 0; j <= n * sw; j += 3) {
    const i = Math.min(n - 1, Math.floor(j / sw));
    const h = (levels[i] * syl((j - i * sw) / sw) + add) * k;
    up.push([x0 + j, mid - h]);
    lo.push([x0 + j, mid + h]);
  }
  return (
    <g opacity={op}>
      <polyline points={pts(up)} fill="none" stroke="#5c626a" strokeWidth={5} strokeDasharray="12 8" />
      <polyline points={pts(lo)} fill="none" stroke="#5c626a" strokeWidth={5} strokeDasharray="12 8" />
    </g>
  );
};

/** 문턱(스레시홀드): 파형 위아래의 빨간 점선 한 쌍. draw(0~1)만큼 왼쪽부터 그어진다 */
const ThrPair: React.FC<{x: number; w: number; mid: number; h: number; draw?: number; op?: number; color?: string}> = ({x, w, mid, h, draw = 1, op = 1, color = RED}) =>
  draw <= 0 || op <= 0 ? null : (
    <g opacity={op}>
      {[mid - h, mid + h].map((y, i) => (
        <line key={i} x1={x} y1={y} x2={x + w * draw} y2={y} stroke={color} strokeWidth={7} strokeDasharray="20 12" />
      ))}
    </g>
  );

/** 문 그림: 문틀(먹색 선)과 문턱(문턱 점선과 같은 높이) */
const Door: React.FC<{x: number; sill: number; h?: number; w?: number; op: number}> = ({x, sill, h = 110, w = 70, op}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <path d={`M${x} ${sill} V${sill - h} H${x + w} V${sill}`} fill="#f4f5f7" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={x + w - 14} cy={sill - h / 2} r={5} fill={INK} />
      <rect x={x - 10} y={sill - 4} width={w + 20} height={12} rx={3} fill={INK} />
    </g>
  );

/** 노란 재생 선 */
const Play: React.FC<{x: number; y0: number; y1: number; op: number}> = ({x, y0, y1, op}) =>
  op <= 0 ? null : <rect x={x - 3} y={y0} width={6} height={y1 - y0} rx={3} fill={YEL} stroke="rgba(21,23,26,0.25)" strokeWidth={3} opacity={op} />;

/** 세로 두 머리 화살표(작은 소리 ↔ 큰 소리 차이) */
const Arrow2: React.FC<{x: number; y0: number; y1: number; op: number}> = ({x, y0, y1, op}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <line x1={x} y1={y0 + 14} x2={x} y2={y1 - 14} stroke={INK} strokeWidth={6} />
      <path d={`M${x - 14} ${y0 + 18} L${x} ${y0} L${x + 14} ${y0 + 18}Z M${x - 14} ${y1 - 18} L${x} ${y1} L${x + 14} ${y1 - 18}Z`} fill={INK} />
    </g>
  );

// ── 딱지 ──
export type TagKind = '' | 'red' | 'green' | 'yel';
export type Tag = {text: string; x: number; y: number; w?: number; kind?: TagKind; s: number; fs?: number};
const TAGC: Record<TagKind, [string, string]> = {'': [INK, '#fff'], red: [RED, '#fff'], green: [DGRN, '#fff'], yel: [YEL, INK]};
export const Tags: React.FC<{tags: Tag[]}> = ({tags}) => (
  <>
    {tags.map((g, i) => {
      if (g.s <= 0) return null;
      const w = g.w ?? g.text.length * 30 + 44;
      const cx = g.x + w / 2;
      const cy = g.y + 29;
      const [bg, fg] = TAGC[g.kind ?? ''];
      return (
        <g key={i} transform={`translate(${f1(cx)} ${f1(cy)}) scale(${g.s.toFixed(3)}) translate(${f1(-cx)} ${f1(-cy)})`} style={{filter: SHADOW3}} opacity={Math.min(1, g.s * 1.5)}>
          <rect x={g.x} y={g.y} width={w} height={58} rx={29} fill={bg} />
          <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="central" fill={fg} fontSize={g.fs ?? 30} fontWeight={700}>
            {g.text}
          </text>
        </g>
      );
    })}
  </>
);

// ── 누르는 손: 손바닥을 아래로 편 오른손을 옆에서 본 모습. (x, y) = 손바닥 밑면 가운데. 손가락은 왼쪽, 팔은 오른쪽 위로 빠진다 ──
export type PressHandS = {x: number; y: number; on: number; down: boolean};
function limb(a: number[], b: number[], wa: number, wb: number) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
  const p = (c: number[], w: number, s: number) => `${f1(c[0] + (n[0] * w * s) / 2)} ${f1(c[1] + (n[1] * w * s) / 2)}`;
  return `M${p(a, wa, 1)} L${p(b, wb, 1)} L${p(b, wb, -1)} L${p(a, wa, -1)}Z`;
}
export const PressHand: React.FC<{h: PressHandS | null}> = ({h}) => {
  if (!h || h.on <= 0) return null;
  const spread = h.down ? 3 : 0; // 누르면 손가락이 조금 펴진다
  return (
    <g transform={`translate(${f1(h.x)} ${f1(h.y - (1 - h.on) * 220)})`} opacity={Math.min(1, h.on * 1.6)} style={{filter: h.down ? SHADOW3D : SHADOW3}}>
      {/* 소매와 아래팔 */}
      <path d={limb([92, -150], [190, -620], 104, 120)} fill="#e4e8ec" stroke={INK} strokeWidth={3} />
      <path d={limb([112, -190], [210, -620], 22, 26)} fill="#c3cad1" />
      <path d={limb([46, -36], [100, -168], 62, 76)} fill={SK.base} stroke={SK.line} strokeWidth={3} strokeLinejoin="round" />
      <path d={limb([62, -40], [112, -164], 18, 24)} fill={SK.shade} opacity={0.8} />
      {/* 뒤쪽 손가락 셋(그늘) */}
      {[0, 1, 2].map((j) => (
        <rect key={j} x={-112 + j * 8 - spread * (2 - j)} y={-40 + j * 7} width={130} height={20} rx={10} fill={SK.shade} stroke={SK.line} strokeWidth={2.4} />
      ))}
      {/* 손등 */}
      <path d="M-14 -56 C14 -70 52 -66 70 -44 L74 -10 C70 -1 52 0 30 0 L-14 0 Z" fill={SK.base} stroke={SK.line} strokeWidth={3} strokeLinejoin="round" />
      <path d="M-8 -50 C16 -60 44 -58 58 -46" fill="none" stroke={SK.light} strokeWidth={6} strokeLinecap="round" />
      {/* 앞 손가락(검지): 밑면이 손바닥과 같은 높이 */}
      <rect x={-124 - spread} y={-20} width={136} height={20} rx={10} fill={SK.base} stroke={SK.line} strokeWidth={2.6} />
      <path d={`M${-118 - spread} -14 Q${-112 - spread} -18 ${-104 - spread} -16`} fill="none" stroke={SK.light} strokeWidth={2.5} strokeLinecap="round" />
      {[-78, -36].map((kx) => (
        <path key={kx} d={`M${kx} -18 Q${kx + 3} -10 ${kx} -3`} fill="none" stroke={SK.line} strokeWidth={1.6} opacity={0.7} />
      ))}
      {/* 엄지: 보는 쪽으로 */}
      <path d={limb([18, -18], [-30, -6], 22, 18)} fill={SK.base} stroke={SK.line} strokeWidth={2.6} strokeLinejoin="round" />
      <ellipse cx={-28} cy={-7} rx={8} ry={7} fill={SK.base} stroke={SK.line} strokeWidth={2.2} />
    </g>
  );
};

// ── 마이크 스탠드(보컬용 다이내믹 마이크, 붐 없음). 물건 자리 x 70~220, y 560~1250 ──
const BigMicStand: React.FC = () => (
  <g style={{filter: SHADOW2}}>
    <path d="M145 750 L145 1236" stroke="#3a3d42" strokeWidth={12} strokeLinecap="round" />
    <path d="M145 800 L145 1000" stroke="#6b7179" strokeWidth={3} />
    <rect x={133} y={930} width={24} height={30} rx={5} fill="#555b64" stroke={INK} strokeWidth={3} />
    <path d="M145 1210 L80 1250 M145 1210 L210 1250 M145 1210 L145 1252" stroke="#3a3d42" strokeWidth={10} strokeLinecap="round" />
    {/* 마이크 클립과 마이크(비스듬히 위로) */}
    <g transform="translate(0 110) rotate(-24 145 640)">
      <rect x={133} y={612} width={24} height={36} rx={6} fill="#2b2f35" stroke={INK} strokeWidth={3} />
      <path d="M131 616 L136 520 L154 520 L159 616 Z" fill="#2b2f35" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <rect x={130} y={508} width={30} height={16} rx={4} fill="#8d959f" stroke={INK} strokeWidth={3} />
      <path d="M118 506 C118 450 172 450 172 506 Z" fill="#b9bdc4" stroke={INK} strokeWidth={3} />
      <path d="M124 494 L166 494 M122 482 L168 482 M126 470 L164 470 M134 460 L156 460 M136 506 L132 458 M145 506 L145 452 M154 506 L158 458" stroke="#6b7179" strokeWidth={1.8} />
      <path d="M128 484 C130 470 138 462 146 460" fill="none" stroke="#eef1f4" strokeWidth={4} strokeLinecap="round" />
    </g>
  </g>
);

// ── GR 미터: 위가 0, 아래로 갈수록 많이 누른다(0~10 dB) ──
export const GRMeter: React.FC<{x: number; y0: number; y1: number; val: number; zones?: boolean; red?: boolean; op?: number; dy?: number; dark?: boolean; label?: boolean}> = ({
  x,
  y0,
  y1,
  val,
  zones,
  red,
  op = 1,
  dy = 0,
  dark,
  label = true,
}) => {
  if (op <= 0) return null;
  const k = (y1 - y0) / 10;
  const w = 56;
  return (
    <g opacity={op} transform={`translate(0 ${f1(dy)})`}>
      {label ? (
        <text x={x + w / 2} y={y0 - 34} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={800} fill={dark ? '#fff' : INK}>
          GR
        </text>
      ) : null}
      <rect x={x} y={y0} width={w} height={y1 - y0} rx={10} fill={dark ? '#3a3f46' : '#e7e9ec'} stroke={dark ? '#6b7179' : INK} strokeWidth={3} style={dark ? undefined : {filter: SHADOW2}} />
      {zones ? (
        <>
          <rect x={x + 3} y={y0 + 4 * k} width={w - 6} height={k} rx={4} fill="rgba(20,196,118,0.55)" />
          <rect x={x + 3} y={y0 + 8 * k} width={w - 6} height={2 * k - 3} rx={4} fill="rgba(240,68,60,0.55)" />
        </>
      ) : null}
      {[0, 4, 8].map((v) => (
        <text key={v} x={x - 14} y={y0 + v * k} textAnchor="end" dominantBaseline="central" fontSize={28} fontWeight={800} fill={dark ? '#b9bdc4' : '#555b64'}>
          {v}
        </text>
      ))}
      {val > 0.02 ? <rect x={x + 6} y={y0 + 3} width={w - 12} height={Math.min(10, val) * k} rx={6} fill={red ? RED : YEL} /> : null}
    </g>
  );
};

// ══ 그림 S: 콘솔의 컴프 화면 ══
// 여러 디지털 콘솔에 공통인 배치만 그린다. 특정 기종의 화면·로고·모델명·글꼴·색을 옮기지 않는다.
const SG = [80, 510, 560, 990];
const SKNEE = 0.6;
export const sOut = (u: number) => (u <= SKNEE ? u : SKNEE + (u - SKNEE) / 4);
const sXY = (u: number) => [SG[0] + u * (SG[2] - SG[0]), SG[3] - sOut(u) * (SG[3] - SG[1])];
export type SState = {dot: number; gr: number; tab: number; tags: Tag[]};
export const PicS: React.FC<{s: SState}> = ({s}) => {
  const [x0, y0, x1, y1] = SG;
  const [kx, ky] = sXY(SKNEE);
  const [ex, ey] = sXY(1);
  const [dx, dy] = sXY(s.dot);
  const my0 = 560;
  const my1 = 990;
  const lvIn = s.dot * 0.9 * (my1 - my0);
  const lvOut = sOut(s.dot) * 0.9 * (my1 - my0);
  const knobs: [string, number, string][] = [
    ['Threshold', -30, ''],
    ['Ratio', 40, '4:1'],
    ['Attack', -60, ''],
    ['Release', 0, ''],
    ['Gain', -90, ''],
  ];
  const tabs: [string, number, number][] = [
    ['Gate', 380, 120],
    ['EQ', 514, 96],
    ['Comp', 624, 134],
  ];
  const tabS = 1 + 0.12 * Math.sin(Math.PI * Math.min(1, s.tab * 1.6)) * (s.tab < 1 ? 1 : 0);
  return (
    <svg className="layer" viewBox="0 0 1080 1920">
      <rect x={50} y={404} width={980} height={872} rx={22} fill="#25282d" stroke={INK} strokeWidth={3} style={{filter: SHADOW2}} />
      <text x={80} y={446} dominantBaseline="central" fontSize={32} fontWeight={800} fill="#fff">
        Ch 1 · 보컬
      </text>
      {tabs.map(([nm, x, w]) => {
        const on = nm === 'Comp';
        return (
          <g key={nm}>
            <rect x={x} y={418} width={w} height={52} rx={26} fill={on ? INK : '#2f343a'} stroke={on ? YEL : '#4b5058'} strokeWidth={3} />
            <text x={x + w / 2} y={445} textAnchor="middle" dominantBaseline="central" fontSize={28} fontWeight={700} fill={on ? YEL : '#b9bdc4'}>
              {nm}
            </text>
          </g>
        );
      })}
      {s.tab > 0 ? (
        <rect
          x={614}
          y={408}
          width={154}
          height={72}
          rx={36}
          fill="none"
          stroke={YEL}
          strokeWidth={6}
          opacity={Math.min(1, s.tab * 2)}
          transform={`translate(691 444) scale(${tabS.toFixed(3)}) translate(-691 -444)`}
        />
      ) : null}
      {/* 곡선 칸 */}
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={10} fill="#2f343a" />
      {[1, 2, 3].map((i) => {
        const gx = x0 + (i * (x1 - x0)) / 4;
        const gy = y0 + (i * (y1 - y0)) / 4;
        return (
          <g key={i}>
            <line x1={gx} y1={y0} x2={gx} y2={y1} stroke="#4b5058" strokeWidth={2} />
            <line x1={x0} y1={gy} x2={x1} y2={gy} stroke="#4b5058" strokeWidth={2} />
          </g>
        );
      })}
      <line x1={x0} y1={y1} x2={x1} y2={y0} stroke="#8d959f" strokeWidth={3} strokeDasharray="10 8" />
      <polyline points={`${x0},${y1} ${kx},${ky} ${ex},${ey}`} fill="none" stroke={GREEN} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={dx} cy={dy} r={16} fill={YEL} stroke={INK} strokeWidth={4} />
      <text x={x0 + 14} y={y0 + 27} dominantBaseline="central" fontSize={28} fontWeight={700} fill="#b9bdc4">
        Out
      </text>
      <text x={x1 - 14} y={y1 - 27} textAnchor="end" dominantBaseline="central" fontSize={28} fontWeight={700} fill="#b9bdc4">
        In
      </text>
      {/* 미터 셋: In · GR · Out */}
      {(
        [
          ['In', 616],
          ['GR', 736],
          ['Out', 856],
        ] as [string, number][]
      ).map(([nm, x]) => (
        <g key={nm}>
          <text x={x + 25} y={526} textAnchor="middle" dominantBaseline="central" fontSize={30} fontWeight={800} fill="#fff">
            {nm}
          </text>
          <rect x={x} y={my0} width={50} height={my1 - my0} rx={10} fill="#e7e9ec" stroke={INK} strokeWidth={3} />
          {nm === 'GR' ? (
            <>
              {[0, 4, 8].map((v) => (
                <text key={v} x={x - 12} y={my0 + (v * (my1 - my0)) / 10} textAnchor="end" dominantBaseline="central" fontSize={28} fontWeight={800} fill="#b9bdc4">
                  {v}
                </text>
              ))}
              {s.gr > 0.05 ? <rect x={x + 5} y={my0 + 3} width={40} height={(s.gr * (my1 - my0)) / 10} rx={6} fill={YEL} /> : null}
            </>
          ) : (
            (() => {
              const h = nm === 'In' ? lvIn : lvOut;
              return h > 1 ? <rect x={x + 5} y={my1 - 3 - h} width={40} height={h} rx={6} fill={GREEN} /> : null;
            })()
          )}
        </g>
      ))}
      {/* 손잡이 다섯(화면 속 그림). 스레시홀드는 빨간 테, 레이시오는 「4:1」 */}
      {knobs.map(([nm, ang, val], i) => {
        const cx = 150 + i * 180;
        const cy = 1110;
        const a = ((ang - 90) * Math.PI) / 180;
        return (
          <g key={nm}>
            <circle cx={cx} cy={cy} r={52} fill="#4b5058" stroke={nm === 'Threshold' ? RED : '#8d959f'} strokeWidth={7} />
            <line x1={cx} y1={cy} x2={cx + 40 * Math.cos(a)} y2={cy + 40 * Math.sin(a)} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
            <text x={cx} y={1194} textAnchor="middle" dominantBaseline="central" fontSize={28} fontWeight={700} fill="#cfd3d8">
              {nm}
            </text>
            {val ? (
              <g>
                <rect x={cx - 50} y={1220} width={100} height={44} rx={10} fill={INK} stroke="#4b5058" strokeWidth={2} />
                <text x={cx} y={1243} textAnchor="middle" dominantBaseline="central" fontSize={28} fontWeight={800} fill={YEL}>
                  {val}
                </text>
              </g>
            ) : null}
          </g>
        );
      })}
      <Tags tags={s.tags} />
    </svg>
  );
};

// ══ 그림 A ↔ B: 노래 크기와 페이더 / 채널 한 줄 (fold 0 = B, 1 = A) ══
const AX0 = 262;
const ASW = 47;
const AMID = 830;
const AK = 13;
export const ay = (db: number) => AMID - AK * db;
export type ABState = {
  fold: number;
  fader: number;
  aOp: number;
  band: number;
  colorsOn: boolean;
  thr: number;
  press: number[];
  makeup: number;
  ghost: boolean;
  outline: number;
  play: number | null;
  playOp: number;
  note: number;
  arrow: {y0: number; y1: number; op: number} | null;
  hl: {gain: number; eq: number; comp: number};
  ring: number;
  compTag: number;
  handDown: boolean;
  tags: Tag[];
};
export const lvlColor = (v: number) => (v > BAND[1] + 0.01 ? RED : v < BAND[0] - 0.01 ? GRAY : GREEN);
/** A에서 대목 i의 봉우리 크기(페이더·누름·메이크업을 다 더한 값) */
export const abPeak = (s: Pick<ABState, 'thr' | 'press' | 'makeup' | 'fader'>, i: number) => lerp(SONG[i], comp(SONG[i], s.thr), s.press[i] ?? 0) + s.makeup + s.fader;
export const PicAB: React.FC<{s: ABState}> = ({s}) => {
  const u = s.fold;
  const ch = [lerp(700, 820, u), lerp(410, 700, u), lerp(250, 130, u), lerp(860, 560, u)];
  const cellOp = Math.max(0, 1 - u * 2.2);
  const grooveX = lerp(818, 878, u);
  const grooveY = lerp(930, 790, u);
  const grooveH = lerp(320, 420, u);
  const capY = lerp(1090 - s.fader * 24, 1000 - s.fader * 30, u);
  const capX = grooveX + 7;
  const clipX = lerp(650, 1080, u);
  const colors = SONG.map((_, i) => (s.colorsOn ? lvlColor(abPeak(s, i)) : GREEN));
  const [lo, hi] = BAND;
  const cells: [string, number, number][] = [
    ['게인', 480, s.hl.gain],
    ['EQ', 610, s.hl.eq],
    ['컴프', 740, s.hl.comp],
  ];
  return (
    <svg className="layer" viewBox="0 0 1080 1920">
      <clipPath id="ab-clip">
        <rect x={0} y={0} width={clipX} height={1920} />
      </clipPath>
      <g opacity={s.aOp}>
        <BigMicStand />
        <Note x={112} y={488} s={s.note} />
        <rect x={240} y={410} width={560} height={860} rx={22} fill="#f4f5f7" />
        <text x={262} y={442} dominantBaseline="central" fontSize={30} fontWeight={800} fill="#555b64">
          노래 크기(파형)
        </text>
        {s.band > 0 ? (
          <g opacity={s.band}>
            {[
              [ay(hi), ay(lo)],
              [2 * AMID - ay(lo), 2 * AMID - ay(hi)],
            ].map(([a, b], i) => (
              <g key={i}>
                <rect x={244} y={a} width={552} height={b - a} fill="rgba(20,196,118,0.14)" />
                <line x1={244} y1={a} x2={796} y2={a} stroke={DGRN} strokeWidth={4} strokeDasharray="14 9" />
                <line x1={244} y1={b} x2={796} y2={b} stroke={DGRN} strokeWidth={4} strokeDasharray="14 9" />
              </g>
            ))}
            <text x={262} y={ay(hi) - 22} dominantBaseline="central" fontSize={28} fontWeight={800} fill={DGRN}>
              알맞은 크기
            </text>
          </g>
        ) : null}
        <line x1={250} y1={AMID} x2={790} y2={AMID} stroke="#c3c9d0" strokeWidth={2} />
        <g clipPath="url(#ab-clip)">
          <Wave id="wa" levels={SONG} x0={AX0} sw={ASW} mid={AMID} k={AK} add={s.makeup + s.fader} colors={colors} thr={s.thr} press={s.press} ghost={s.ghost} />
          <Outline levels={SONG} x0={AX0} sw={ASW} mid={AMID} k={AK} add={s.fader} op={s.outline} />
        </g>
        <text x={330} y={1232} dominantBaseline="central" fontSize={30} fontWeight={800} fill="#555b64">
          첫 절
        </text>
        <text x={620} y={1232} dominantBaseline="central" fontSize={30} fontWeight={800} fill="#555b64">
          후렴
        </text>
        {s.play != null ? <Play x={AX0 + s.play * ASW} y0={470} y1={1200} op={s.playOp} /> : null}
        {s.arrow ? <Arrow2 x={252} y0={s.arrow.y0} y1={s.arrow.y1} op={s.arrow.op} /> : null}
      </g>
      {/* 채널 한 줄 / 페이더 조각 */}
      <rect x={ch[0]} y={ch[1]} width={ch[2]} height={ch[3]} rx={18} fill="#25282d" stroke={INK} strokeWidth={3} style={{filter: SHADOW2}} />
      <g opacity={cellOp}>
        <text x={724} y={444} dominantBaseline="central" fontSize={30} fontWeight={800} fill="#fff">
          보컬 채널
        </text>
        {cells.map(([nm, y, h]) => (
          <g key={nm}>
            <rect x={724} y={y} width={202} height={110} rx={18} fill="#fff" stroke={INK} strokeWidth={3} />
            {h > 0 ? <rect x={724} y={y} width={202} height={110} rx={18} fill={YEL} opacity={0.35 * h} /> : null}
            {h > 0 ? <rect x={714} y={y - 10} width={222} height={130} rx={26} fill="none" stroke={YEL} strokeWidth={8} opacity={Math.min(1, h)} /> : null}
            <text x={825} y={y + 56} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={800} fill={INK}>
              {nm}
            </text>
          </g>
        ))}
        {s.ring > 0 ? <rect x={712} y={728} width={226} height={134} rx={22} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="20 12" opacity={s.ring} /> : null}
      </g>
      <text x={lerp(826, 885, u)} y={lerp(896, 732, u)} textAnchor="middle" dominantBaseline="central" fontSize={28} fontWeight={800} fill="#fff">
        페이더
      </text>
      <rect x={grooveX} y={grooveY} width={14} height={grooveH} rx={6} fill="#4b5058" />
      <rect x={capX - 33} y={capY - 18} width={66} height={36} rx={8} fill="#f4f5f7" stroke={INK} strokeWidth={3} style={{filter: s.handDown ? SHADOW3D : SHADOW3}} />
      <line x1={capX - 24} y1={capY} x2={capX + 24} y2={capY} stroke={INK} strokeWidth={3} />
      {s.compTag > 0 ? <Tags tags={[{text: '컴프 켜짐', x: 800, y: 630, w: 160, kind: 'yel', s: s.compTag, fs: 26}]} /> : null}
      <Tags tags={s.tags} />
    </svg>
  );
};
/** 페이더 손잡이 가운데(손이 쥐는 곳) */
export const faderCap = (fold: number, fader: number) => [lerp(818, 878, fold) + 7, lerp(1090 - fader * 24, 1000 - fader * 30, fold)];
// ══ 그림 C: 컴프레서 안 ══
export const CMID = 830;
export const CK = 12;
export const cy = (db: number) => CMID - CK * db;
export const cGeom = (narrow: number) => {
  const x0 = lerp(120, 110, narrow);
  const sw = lerp(66, 56, narrow);
  return {x0, sw, x1: x0 + 11 * sw};
};
export type CState = {
  narrow: number;
  press: number[];
  yellow: number[];
  thrDraw: number;
  door: number;
  play: number | null;
  playOp: number;
  hand: PressHandS | null;
  gr: number;
  grOn: number;
  chunks: {x: number; y: number; h: number; op: number}[];
  tags: Tag[];
};
export const PicC: React.FC<{s: CState}> = ({s}) => {
  const {x0, sw, x1} = cGeom(s.narrow);
  return (
    <svg className="layer" viewBox="0 0 1080 1920">
      <text x={60} y={424} dominantBaseline="central" fontSize={30} fontWeight={800} fill="#555b64">
        컴프레서 안: 노래 파형
      </text>
      <line x1={90} y1={CMID} x2={x1 + 20} y2={CMID} stroke="#c3c9d0" strokeWidth={2} />
      <Wave id="wc" levels={SONG} x0={x0} sw={sw} mid={CMID} k={CK} thr={T0} press={s.press} yellow={s.yellow} />
      <text x={x0 + 70} y={1232} dominantBaseline="central" fontSize={30} fontWeight={800} fill="#555b64">
        첫 절
      </text>
      <text x={x0 + 5 * sw + 120} y={1232} dominantBaseline="central" fontSize={30} fontWeight={800} fill="#555b64">
        후렴
      </text>
      <ThrPair x={90} w={x1 - 70} mid={CMID} h={T0 * CK} draw={s.thrDraw} />
      <Door x={130} sill={cy(T0)} op={s.door} />
      {s.play != null ? <Play x={x0 + s.play * sw} y0={450} y1={1210} op={s.playOp} /> : null}
      {s.chunks.map((c, i) => (c.op > 0 ? <rect key={i} x={c.x - 20} y={c.y} width={40} height={c.h} rx={4} fill={YEL} stroke="#e0a000" strokeWidth={2} opacity={c.op} /> : null))}
      <GRMeter x={850} y0={470} y1={1010} val={s.gr} op={s.grOn} dy={(1 - s.grOn) * 60} />
      <PressHand h={s.hand} />
      <Tags tags={s.tags} />
    </svg>
  );
};

// ══ 그림 D: 레이시오 확대(가장 큰 봉우리 하나의 위 끝) ══
const DTY = 960;
const DK = 90;
const DCX = 520;
const DHW = 200;
export const dTop = (over: number) => DTY - DK * over;
export type DState = {over: number; ghost: number; blocks: number[]; ring: number; plate: number; hand: PressHandS | null; tags: Tag[]};
export const PicD: React.FC<{s: DState}> = ({s}) => {
  const C = 1560;
  const top = (x: number, od: number) => {
    const b = Math.max(0, 1 - ((x - DCX) / DHW) ** 2);
    return DTY - DK * (od * b - 3 * (1 - b));
  };
  const line: number[][] = [];
  const env: number[][] = [];
  for (let x = 230; x <= 820; x += 2) {
    const tp = top(x, s.over);
    line.push([x, C - (C - tp) * Math.sin((2 * Math.PI * (x - 230)) / 46)]);
    env.push([x, tp]);
  }
  const gh: number[][] = [];
  for (let x = 230; x <= 820; x += 4) if (top(x, 4) < DTY) gh.push([x, top(x, 4)]);
  const cur: number[][] = gh.map(([x]) => [x, Math.min(DTY, top(x, s.over))]);
  return (
    <svg className="layer" viewBox="0 0 1080 1920">
      <text x={60} y={424} dominantBaseline="central" fontSize={30} fontWeight={800} fill="#555b64">
        가장 큰 봉우리 하나를 크게
      </text>
      <clipPath id="dclip">
        <rect x={30} y={390} width={1020} height={900} rx={40} />
      </clipPath>
      <g clipPath="url(#dclip)">
        <polygon points={pts([[230, 1300], ...env, [820, 1300]])} fill={GREEN} fillOpacity={0.2} />
        {s.ghost > 0 ? <polygon points={pts([...gh, ...cur.slice().reverse()])} fill={YEL} fillOpacity={0.55 * s.ghost} /> : null}
        <polyline points={pts(line)} fill="none" stroke={GREEN} strokeWidth={5} />
        {s.ghost > 0 ? <polyline points={pts(gh)} fill="none" stroke="#5c626a" strokeWidth={6} strokeDasharray="14 9" opacity={s.ghost} /> : null}
      </g>
      <line x1={60} y1={DTY} x2={960} y2={DTY} stroke={RED} strokeWidth={7} strokeDasharray="20 12" />
      <Door x={90} sill={DTY} h={150} w={96} op={1} />
      {/* 데시벨 자: 문턱 위 1 dB 칸 넷 */}
      {[0, 1, 2, 3].map((k) => {
        const inn = s.blocks[k];
        const lit = s.over > k + 0.5;
        const y = DTY - (k + 1) * DK;
        return (
          <g key={k} opacity={inn}>
            <rect x={210} y={y} width={90} height={DK} fill={lit ? YEL : 'none'} stroke={lit ? INK : '#8a8a8a'} strokeWidth={4} strokeDasharray={lit ? undefined : '10 7'} />
            {lit ? (
              <text x={255} y={y + DK / 2} textAnchor="middle" dominantBaseline="central" fontSize={30} fontWeight={800} fill={INK}>
                {k + 1}
              </text>
            ) : null}
          </g>
        );
      })}
      <text x={196} y={DTY + 34} dominantBaseline="central" fontSize={28} fontWeight={800} fill={INK} opacity={s.blocks[0]}>
        1 dB 칸
      </text>
      {s.ring > 0 ? <rect x={196} y={dTop(4) - 14} width={360} height={4 * DK + 28} rx={20} fill="none" stroke={YEL} strokeWidth={8} opacity={s.ring} /> : null}
      <PressHand h={s.hand} />
      {s.plate > 0 ? (
        <g transform={`translate(795 485) scale(${s.plate.toFixed(3)}) translate(-795 -485)`} style={{filter: SHADOW3}} opacity={Math.min(1, s.plate * 1.5)}>
          <rect x={650} y={420} width={290} height={130} rx={24} fill={INK} />
          <text x={795} y={487} textAnchor="middle" dominantBaseline="central" fontSize={76} fontWeight={900} fill={YEL}>
            4 : 1
          </text>
        </g>
      ) : null}
      <Tags tags={s.tags} />
    </svg>
  );
};

// ══ 그림 E: 컴프 조작부(위: 파형과 GR 미터) ══
const EX0 = 110;
const ESW = 54;
export const EMID = 670;
export const EK = 8;
export const ey = (db: number) => EMID - EK * db;
export const ratioPos = (r: number) => 380 + (Math.log2(r) / 3) * 380;
export const thrPos = (t: number) => 380 + ((t - 10) / 18) * 380;
export const mkPos = (m: number) => 380 + (m / 10) * 380;
export const E_ROWS = [1000, 1086, 1172];
export type EState = {
  on: number;
  ratio: number;
  thr: number;
  makeup: number;
  play: number | null;
  playOp: number;
  gr: number;
  grRed: boolean;
  nums: {n: number; s: number; dim: number}[];
  peak: number;
  thrDim: number;
  hand: {x: number; y: number; on: number; down: boolean} | null;
  tags: Tag[];
};
export const PicE: React.FC<{s: EState}> = ({s}) => {
  const x1 = EX0 + 11 * ESW;
  const pressed = s.on > 0.5 ? 1 : 0;
  const rows: [string, string, number, number, string][] = [
    ['레이시오', 'Ratio', E_ROWS[0], ratioPos(s.ratio), `${Math.round(s.ratio * 2) / 2}:1`.replace('.0', '')],
    ['스레시홀드', 'Threshold', E_ROWS[1], thrPos(s.thr), ''],
    ['메이크업', 'Makeup', E_ROWS[2], mkPos(s.makeup), s.makeup > 0.05 ? `+${(Math.round(s.makeup * 2) / 2).toString()}` : '0'],
  ];
  return (
    <svg className="layer" viewBox="0 0 1080 1920">
      <text x={60} y={424} dominantBaseline="central" fontSize={30} fontWeight={800} fill="#555b64">
        노래 파형
      </text>
      <line x1={90} y1={EMID} x2={x1 + 20} y2={EMID} stroke="#c3c9d0" strokeWidth={2} />
      <Wave id="we" levels={SONG} x0={EX0} sw={ESW} mid={EMID} k={EK} thr={s.thr} ratio={s.ratio} press={SONG.map(() => pressed)} add={s.makeup} ghost={s.makeup < 0.05} />
      {s.peak > 0 ? (
        <g opacity={s.peak}>
          {[ey(25), 2 * EMID - ey(25)].map((y, i) => (
            <line key={i} x1={90} y1={y} x2={x1 + 20} y2={y} stroke={INK} strokeWidth={5} strokeDasharray="14 9" />
          ))}
        </g>
      ) : null}
      <ThrPair x={90} w={x1 - 70} mid={EMID} h={s.thr * EK} op={s.on > 0.5 ? 1 - 0.65 * s.thrDim : 0.5} />
      {s.play != null ? <Play x={EX0 + s.play * ESW} y0={440} y1={900} op={s.playOp} /> : null}
      <GRMeter x={860} y0={470} y1={880} val={s.gr} zones red={s.grRed} />
      {/* 먹색 조작부 */}
      <rect x={54} y={910} width={920} height={360} rx={22} fill="#25282d" stroke={INK} strokeWidth={3} style={{filter: SHADOW2}} />
      <text x={80} y={953} dominantBaseline="central" fontSize={34} fontWeight={800} fill="#fff">
        컴프
      </text>
      <rect x={220} y={926} width={108} height={54} rx={27} fill={s.on > 0.5 ? GREEN : '#4b5058'} />
      <circle cx={250 + 54 * s.on} cy={953} r={22} fill="#fff" style={{filter: SHADOW3}} />
      <text x={346} y={955} dominantBaseline="central" fontSize={30} fontWeight={800} fill="#fff">
        {s.on > 0.5 ? '켜짐' : '꺼짐'}
      </text>
      {rows.map(([ko, en, y, hx, rd], idx) => (
        <g key={ko}>
          <text x={140} y={y + 20} dominantBaseline="central" fontSize={32} fontWeight={800} fill="#fff">
            {ko}
          </text>
          <text x={140} y={y + 52} dominantBaseline="central" fontSize={26} fontWeight={600} fill="#b9bdc4">
            {en}
          </text>
          <rect x={360} y={y + 26} width={420} height={14} rx={6} fill="#4b5058" />
          {idx === 0 ? <rect x={ratioPos(2)} y={y + 22} width={ratioPos(4) - ratioPos(2)} height={22} rx={6} fill="rgba(20,196,118,0.55)" /> : null}
          {idx === 1 ? <rect x={360} y={y + 26} width={hx - 360} height={14} rx={6} fill={RED} opacity={0.55} /> : null}
          <rect x={hx - 22} y={y + 8} width={44} height={50} rx={8} fill={s.nums.find((n) => n.n === idx + 1 && n.s > 0 && n.dim < 0.5) ? YEL : '#f4f5f7'} stroke={INK} strokeWidth={3} style={{filter: SHADOW3}} />
          {rd ? (
            <g>
              <rect x={800} y={y + 6} width={140} height={54} rx={10} fill={INK} stroke="#4b5058" strokeWidth={2} />
              <text x={870} y={y + 34} textAnchor="middle" dominantBaseline="central" fontSize={32} fontWeight={800} fill={YEL}>
                {rd}
              </text>
            </g>
          ) : null}
        </g>
      ))}
      {s.nums.map(({n, s: sc, dim}) =>
        sc > 0 ? (
          <g key={n} transform={`translate(99 ${E_ROWS[n - 1] + 35}) scale(${sc.toFixed(3)})`} style={{filter: SHADOW3}}>
            <circle r={29} fill={dim > 0.5 ? '#8d959f' : INK} />
            <text y={2} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={800} fill={dim > 0.5 ? '#fff' : YEL}>
              {n}
            </text>
          </g>
        ) : null,
      )}
      <Tags tags={s.tags} />
    </svg>
  );
};
