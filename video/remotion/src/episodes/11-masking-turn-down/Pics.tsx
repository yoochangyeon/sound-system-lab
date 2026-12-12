import React from 'react';
import {Amp, arcPath, DrumKit, GRAY, GREEN, GROOVE, INK, Mic, MUTED, RED, Wedge, YELLOW} from './Art';
import {EAR1, EAR2, P1_CLAMP, P1_MICHEAD} from './Vocal';

// 11 그림 넷. 좌표는 화면(1080×1920) 그대로이고 기획자의 스토리보드 생성기(video/episodes/11-masking-turn-down/tools/gen.py) 값을 옮겼다.
// 그림은 받은 값만 그린다. 값은 Episode.tsx가 시각 t의 식으로 계산한다. 커버(Cover.tsx)도 P1을 멈춘 값으로 그린다.
// 소리 길은 홈 위의 굵은 선 하나와 방향 표시(삼각형) 하나다. 나레이션이 그 길을 말하는 동안(on)만 삼각형이 길을 따라 가고,
// 나머지 때는 길 가운데쯤에 멈춰 방향만 알린다(2026-12-13 사용자: 「한 화면에 소리흐름이 너무 복잡하다」).

export type P = [number, number];
export type Rect = [number, number, number, number];
export type K = 'v' | 'd' | 'g';
export const COL: Record<K, string> = {v: GREEN, d: INK, g: GRAY};
export const NAME: Record<K, string> = {v: '목소리', d: '드럼', g: '기타'};
const FLOW_V = 180; // 방향 표시가 가는 빠르기(px/초)

export const pts = (p: P[]) => 'M' + p.map((q) => `${q[0]} ${q[1]}`).join(' L');
/** 꺾은선 위에서 처음부터 d만큼 간 점 */
export function along(p: P[], d: number): P {
  let rest = d;
  for (let i = 1; i < p.length; i++) {
    const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (rest <= L) return [p[i - 1][0] + ((p[i][0] - p[i - 1][0]) * rest) / L, p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * rest) / L];
    rest -= L;
  }
  return p[p.length - 1];
}
export const plen = (p: P[]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);

const Groove: React.FC<{d: string; w: number}> = ({d, w}) => <path d={d} stroke={GROOVE} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
/** 꺾은선 위 d 자리의 방향(도) */
function heading(p: P[], d: number) {
  let rest = d;
  for (let i = 1; i < p.length; i++) {
    const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (rest <= L || i === p.length - 1) return (Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]) * 180) / Math.PI;
    rest -= L;
  }
  return 0;
}
/** 방향 표시(삼각형). 꼭짓점이 가는 쪽 */
const Head: React.FC<{p: P[]; d: number; s: number; color: string; o?: number}> = ({p, d, s, color, o = 1}) => {
  const [x, y] = along(p, d);
  return <path d={`M${s} 0 L${-s * 0.7} ${-s * 0.8} L${-s * 0.7} ${s * 0.8}Z`} fill={color} stroke="#fff" strokeWidth={3} strokeLinejoin="round" opacity={o} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${heading(p, d).toFixed(1)})`} />;
};
/** 소리 길: 굵은 선 하나 + 방향 표시 하나. on이면 표시가 길을 따라 가고, 아니면 0.55 자리에 멈춘다 */
const Flow: React.FC<{p: P[]; w: number; color: string; t: number; on?: boolean; head?: boolean}> = ({p, w, color, t, on, head = true}) => {
  if (w < 1) return null;
  const L = plen(p);
  const d = on ? (FLOW_V * t) % L : L * 0.55;
  return (
    <>
      <path d={pts(p)} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {head || on ? <Head p={p} d={d} s={Math.max(13, w * 1.25)} color={color} o={on ? Math.min(1, d / 30, (L - d) / 30) : 1} /> : null}
    </>
  );
};
/** 한 소리가 길을 처음부터 따라 그어지는 선(u 0~1)과 그 끝의 방향 표시 */
const Trail: React.FC<{p: P[]; u: number; o: number; color: string; w: number}> = ({p, u, o, color, w}) => {
  const L = plen(p);
  return (
    <g opacity={o}>
      <path d={pts(p)} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${L} ${L}`} strokeDashoffset={(L * (1 - u)).toFixed(1)} />
      <Head p={p} d={Math.max(1, u * L)} s={w * 1.3} color={color} />
    </g>
  );
};

const Txt: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'start' | 'middle' | 'end'; o?: number; children: React.ReactNode}> = ({x, y, s, w = 700, c = MUTED, a = 'start', o = 1, children}) => (
  <text x={x} y={y} fontSize={s} fontWeight={w} fill={c} textAnchor={a} opacity={o} letterSpacing="-0.02em">
    {children}
  </text>
);

/** 귀에 들리는 소리 덩어리 셋 */
export type Geo = {v: number[]; d: number[]; g: number[]; ds: number[]; gs: number[]};
export type BlobS = {
  cd: number; // 드럼이 물러난 정도(0 = 제자리, 1 = 구석)
  cg: number;
  fill: number; // 드럼·기타가 채워진 정도(0 = 비쳐 보이는 점선)
  pv: number; // 부푸는 양(px)
  pd: number;
  pg: number;
  glow?: number; // 목소리 테두리를 도는 초록 빛(0~1, 한 바퀴)
};
const lerp = (a: number[], b: number[], u: number) => a.map((v, i) => v + (b[i] - v) * u);

export const Blobs: React.FC<{geo: Geo; s: BlobS}> = ({geo, s}) => {
  const [vx, vy, vw, vh, vfs] = geo.v;
  const pv = s.pv;
  const V = [vx - pv, vy - pv, vw + 2 * pv, vh + 2 * pv];
  const rev = Math.max(1 - s.fill, Math.min(s.cd, s.cg));
  const one = (k: 'd' | 'g') => {
    const c = k === 'd' ? s.cd : s.cg;
    const p = k === 'd' ? s.pd : s.pg;
    const [x, y, w, h, fs] = lerp(geo[k], geo[k === 'd' ? 'ds' : 'gs'], c);
    return {x: x - p, y: y - p, w: w + 2 * p, h: h + 2 * p, fs, label: k === 'd' ? (c > 0.5 ? '쿵' : '쿵 쿵') : '지잉'};
  };
  const D = one('d');
  const G = one('g');
  const per = 2 * (V[2] + V[3]);
  return (
    <g>
      <rect x={V[0]} y={V[1]} width={V[2]} height={V[3]} rx={Math.min(V[2], V[3]) / 2} fill={GREEN} />
      {[D, G].map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={Math.min(b.w, b.h) / 2} fill={i ? GRAY : INK} opacity={s.fill} />
          <Txt x={b.x + b.w / 2} y={b.y + b.h / 2 + b.fs * 0.36} s={b.fs} w={900} c="#fff" a="middle" o={s.fill}>
            {b.label}
          </Txt>
          {s.fill < 1 ? (
            <g opacity={1 - s.fill}>
              <rect x={b.x + 2} y={b.y + 2} width={b.w - 4} height={b.h - 4} rx={Math.min(b.w, b.h) / 2} fill="none" stroke={i ? GRAY : INK} strokeWidth={4} strokeDasharray="14 10" />
              <Txt x={b.x + b.w / 2} y={b.y + b.h / 2 + b.fs * 0.36} s={b.fs} w={900} c={i ? GRAY : INK} a="middle" o={0.55}>
                {b.label}
              </Txt>
            </g>
          ) : null}
        </g>
      ))}
      {/* 목소리 이름은 하나: 덮여 있을 때는 작게 위쪽, 드러나면 크게 가운데로 옮겨 간다 */}
      <Txt x={V[0] + V[2] / 2} y={V[1] + (vfs * 0.91) * (1 - rev) + (V[3] / 2 + vfs * 0.36) * rev} s={vfs * (0.7 + 0.3 * rev)} w={900} c={INK} a="middle">
        목소리
      </Txt>
      {s.glow && s.glow > 0 && s.glow < 1.6 ? (
        <rect x={V[0] - 8} y={V[1] - 8} width={V[2] + 16} height={V[3] + 16} rx={(Math.min(V[2], V[3]) + 16) / 2} fill="none" stroke={GREEN} strokeWidth={8}
          strokeDasharray={`${per * 1.1} ${per * 1.2}`} strokeDashoffset={(per * 1.1 * (1 - Math.min(1, s.glow))).toFixed(1)} opacity={s.glow > 1 ? 2 - s.glow * 1.25 : 1} />
      ) : null}
    </g>
  );
};

/** 크기 막대: 여덟 칸(아래 다섯 초록, 노랑, 빨강 둘). n = 켜진 칸 수 */
export const Meter: React.FC<{x: number; yb: number; n: number}> = ({x, yb, n}) => (
  <g>
    {Array.from({length: 8}, (_, i) => {
      const on = i < Math.round(n);
      const c = on ? (i < 5 ? GREEN : i === 5 ? YELLOW : RED) : '#d5d8dd';
      return <rect key={i} x={x} y={yb - i * 18} width={26} height={14} rx={4} fill={c} />;
    })}
  </g>
);

/** 손잡이(AUX 샌드). 홈 높이(cy)에서 솟아오른다(rise 0~1) */
const Cap: React.FC<{x: number; cy: number; w: number; h: number; rise: number; down?: boolean}> = ({x, cy, w, h, rise, down}) =>
  rise <= 0 ? null : (
    <g className={down ? 's3 down' : 's3'} transform={`translate(0 ${cy}) scale(1 ${(0.3 + 0.7 * Math.min(1, rise)).toFixed(3)}) translate(0 ${-cy})`} opacity={Math.min(1, rise * 3)}>
      <rect x={x} y={cy - h / 2} width={w} height={h} rx={8} fill="#f1f2f4" stroke={INK} strokeWidth={3} />
      <line x1={x + 6} x2={x + w - 6} y1={cy} y2={cy} stroke={INK} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
const Ghost: React.FC<{x: number; cy: number; w: number; h: number; o: number; strike?: number}> = ({x, cy, w, h, o, strike = 0}) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x} y={cy - h / 2} width={w} height={h} rx={8} fill="none" stroke="#8a8f97" strokeWidth={3} strokeDasharray="8 6" />
      {strike > 0 ? <line x1={x - 8} y1={cy + h / 2 + 6} x2={x - 8 + (w + 16) * strike} y2={cy + h / 2 + 6 - (h + 12) * strike} stroke={RED} strokeWidth={6} strokeLinecap="round" /> : null}
    </g>
  );

const Notes: React.FC<{x: number; y: number; s: number; o: number; n: number}> = ({x, y, s, o, n}) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {Array.from({length: n}, (_, i) => (
        <Txt key={i} x={x + i * s * 1.3} y={y - (i % 2) * 10} s={s} w={900} c={GREEN} a="middle">
          ♪
        </Txt>
      ))}
    </g>
  );

const Dash: React.FC<{r: Rect; o: number}> = ({r, o}) =>
  o <= 0 ? null : <rect x={r[0]} y={r[1]} width={r[2]} height={r[3]} rx={20} fill="none" stroke={YELLOW} strokeWidth={6} strokeDasharray="20 12" opacity={o} />;

/* ------------------------------------------------------------------ P1 전체(무대와 방송실) */
export const P1_EAR: Rect = [54, 440, 310, 240];
export const P1_LOOP: Rect = [380, 436, 270, 520];
export const P1_MIX: Rect = [670, 632, 290, 440];
export const P1_BALLOON: Rect = [684, 434, 272, 108];
export const P1_DG: Rect = [690, 870, 256, 140];
export const P1_MON: Rect = [388, 742, 214, 214];
export const P1_GEO: Geo = {v: [120, 500, 150, 90, 40], d: [64, 560, 150, 104, 34], g: [204, 566, 150, 98, 34], ds: [70, 630, 90, 40, 26], gs: [264, 632, 90, 38, 26]};
export const P1_ROW: Record<K, number> = {v: 820, d: 900, g: 980};
// 한 소리가 지나는 길(s2에서 차례로 그어진다): 무대 → 믹서로 가는 케이블(y 1040) → 믹서 칸의 그 줄 끝까지.
// 믹서 → 보컬 모니터 길은 s2 첫머리에 따로 보였으므로 여기서는 잇지 않는다(선이 믹서 칸을 비스듬히 가로지르지 않게)
const IN = (row: number): P[] => [[696, 1040], [696, row], [930, row]];
export const ROUTE: Record<K, P[]> = {
  v: [[604, P1_CLAMP[1]], [604, 1040], ...IN(820)],
  d: [[140, 950], [140, 1040], ...IN(900)],
  g: [[306, 950], [306, 1040], ...IN(980)],
};
// s4 첫머리에 노란 빛이 한 바퀴 도는 고리: 마이크 → 스탠드 → 믹서 → 「보컬 모니터로」 → 모니터 → 호 → 마이크
export const LOOP1: P[] = [P1_MICHEAD, [604, P1_CLAMP[1]], [604, 1040], [690, 1040], [800, 1064], [800, 1152], [560, 1152], [560, 944], [495, 860], [495, 760], [540, 640], P1_MICHEAD];

export type P1S = {
  t: number;
  blobs: BlobS;
  flows: Record<K, number>;
  outW: number;
  arcW: number;
  handles: Partial<Record<K, number>>;
  rise: number;
  down?: K | null;
  ghostV?: {o: number; strike: number};
  balloon: number; // 말풍선 크기(0 = 없음)
  balloonRot: number;
  ear: number; // 귀 → 칸 점선이 보이는 정도
  mixGlow: number;
  outOn: boolean; // 「보컬 모니터로」 길의 방향 표시가 가는 중
  wig: Record<K, number>; // 까딱임(도)
  trails: {k: K; u: number; o: number}[]; // 한 소리가 자기 길을 따라 그어진 정도(0~1)
  notes: number;
  target?: {r: Rect; o: number};
  lap: number; // 고리 위 노란 빛(0~1, 음수면 없음)
};

/** part: 3D 보컬(Vocal.tsx)의 뒤에 깔 것(back)과 앞에 얹을 것(front). 주지 않으면 둘 다 */
export const P1: React.FC<{s: P1S; part?: 'back' | 'front'}> = ({s, part}) => {
  const {t} = s;
  const lapLen = plen(LOOP1);
  return (
    <svg className="layer" width={1080} height={1920}>
      {part !== 'front' ? (
      <>
      <Txt x={70} y={428} s={28} w={800}>무대</Txt>
      <Txt x={700} y={428} s={28} w={800}>방송실</Txt>
      <rect x={664} y={420} width={6} height={840} rx={3} fill="#eef0f2" />
      <rect x={54} y={960} width={600} height={4} rx={2} fill="#d5d8dd" />

      {/* 귀에 들리는 소리(작게) */}
      <rect x={54} y={440} width={310} height={240} rx={30} fill="#f1f2f4" stroke="#d5d8dd" strokeWidth={2} />
      <Txt x={72} y={474} s={28} w={800} c={INK}>귀에 들리는 소리</Txt>
      <Blobs geo={P1_GEO} s={s.blobs} />
      <Notes x={170} y={500} s={30} o={s.notes} n={2} />

      {/* 케이블: 무대 → 믹서, 믹서 → 보컬 모니터 */}
      <Groove d={pts([[140, 950], [140, 1040]])} w={22} />
      <Groove d={pts([[306, 950], [306, 1040]])} w={22} />
      <Groove d={pts([[604, 960], [604, 1040]])} w={22} />
      <Groove d={pts([[140, 1040], [680, 1040]])} w={22} />
      <Flow p={[[140, 950], [140, 1040]]} w={10} color={INK} t={t} head={false} />
      <Flow p={[[306, 950], [306, 1040]]} w={10} color={GRAY} t={t} head={false} />
      <Flow p={[[604, 960], [604, 1040]]} w={10} color={GREEN} t={t} head={false} />
      <Flow p={[[140, 1040], [680, 1040]]} w={12} color={INK} t={t} />
      <Groove d={pts([[800, 1064], [800, 1152], [560, 1152], [560, 944]])} w={24} />
      <Flow p={[[800, 1064], [800, 1152], [560, 1152], [560, 944]]} w={s.outW} color={INK} t={t} on={s.outOn} />
      <Txt x={584} y={1202} s={28}>보컬 모니터로</Txt>

      {/* 무대: 드럼, 기타 앰프, 보컬과 마이크 스탠드, 모니터와 호 */}
      <Txt x={139} y={742} s={28} a="middle">드럼</Txt>
      <Txt x={306} y={742} s={28} a="middle">기타 앰프</Txt>
      <g transform={`rotate(${s.wig.d} 140 950)`}>
        <DrumKit x={60} y={730} s={1} />
      </g>
      <g transform={`rotate(${s.wig.g} 306 950)`}>
        <Amp x={236} y={758} s={1} />
      </g>
      {/* 마이크 스탠드(기둥과 받침). 마이크는 3D로 보컬과 같이 그린다 */}
      <line x1={604} y1={P1_CLAMP[1]} x2={604} y2={954} stroke="#8a8f97" strokeWidth={8} strokeLinecap="round" />
      <path d="M604 934 L570 960 M604 934 L638 960 M604 934 L604 960" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </>
      ) : null}
      {part !== 'back' ? (
      <>
      <Txt x={436} y={700} s={28} a="end">보컬</Txt>
      {[[828, 50, 22], [812, 86, 32], [794, 122, 42]].map(([y, w, h]) => (
        <path key={y} d={arcPath(495, y, w, h)} fill="none" stroke={INK} strokeWidth={s.arcW} strokeLinecap="round" />
      ))}
      <Wedge x={400} y={834} s={1} />
      <Txt x={470} y={1000} s={28} a="middle">모니터</Txt>
      {/* 귀의 노란 고리와 칸까지 점선 */}
      <circle cx={EAR1[0]} cy={EAR1[1]} r={21} fill="none" stroke={YELLOW} strokeWidth={5} />
      <line x1={366} y1={EAR1[1]} x2={EAR1[0] - 23} y2={EAR1[1]} stroke={YELLOW} strokeWidth={5} strokeDasharray="12 9" opacity={s.ear} />

      {/* 방송실: 믹서와 그 안의 「보컬 모니터로 보내는 양」 칸 */}
      <g className="s2">
        <rect x={680} y={640} width={270} height={424} rx={24} fill="#fff" stroke={INK} strokeWidth={3} />
      </g>
      <Txt x={700} y={683} s={30} w={800} c={INK}>믹서</Txt>
      <Txt x={700} y={726} s={28}>보컬 모니터로</Txt>
      <Txt x={700} y={760} s={28}>보내는 양</Txt>
      <rect x={692} y={786} width={246} height={230} rx={14} fill="#f6f7f8" stroke="#e3e6ea" strokeWidth={2} />
      {s.mixGlow > 0 ? <rect x={688} y={782} width={254} height={238} rx={16} fill="none" stroke={YELLOW} strokeWidth={8} opacity={s.mixGlow} /> : null}
      {(['v', 'd', 'g'] as K[]).map((k) => (
        <g key={k}>
          <circle cx={710} cy={P1_ROW[k]} r={10} fill={COL[k]} stroke={INK} strokeWidth={2} />
          <Groove d={pts([[738, P1_ROW[k]], [922, P1_ROW[k]]])} w={16} />
          <Flow p={[[738, P1_ROW[k]], [922, P1_ROW[k]]]} w={s.flows[k]} color={COL[k]} t={t} head={false} />
        </g>
      ))}
      {s.ghostV ? <Ghost x={900} cy={P1_ROW.v} w={24} h={44} o={s.ghostV.o} strike={s.ghostV.strike} /> : null}
      {(Object.keys(s.handles) as K[]).map((k) => (
        <Cap key={k} x={s.handles[k] as number} cy={P1_ROW[k]} w={24} h={44} rise={s.rise} down={s.down === k} />
      ))}

      {/* 지나가는 알갱이 묶음(s2) */}
      {/* 한 소리씩 차례로 자기 길을 따라 그어진다(s2) */}
      {s.trails.map(({k, u, o}) => (
        <Trail key={k} p={ROUTE[k]} u={u} o={o} color={COL[k]} w={12} />
      ))}

      {/* 고리 위 노란 빛(s4) */}
      {s.lap >= 0 ? (
        <>
          <path d={pts(LOOP1)} fill="none" stroke={YELLOW} strokeWidth={6} opacity={0.35} strokeLinejoin="round" />
          <path d={pts(LOOP1)} fill="none" stroke={YELLOW} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`170 ${lapLen + 200}`} strokeDashoffset={(-(s.lap * (lapLen + 170)) + 170).toFixed(1)} />
        </>
      ) : null}

      {/* 말풍선 */}
      {s.balloon > 0 ? (
        <g className="s3" transform={`translate(820 488) rotate(${s.balloonRot}) scale(${s.balloon}) translate(-820 -488)`}>
          <path d="M700 500 L586 532 L706 516Z" fill="#fff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <rect x={690} y={440} width={260} height={96} rx={22} fill="#fff" stroke={INK} strokeWidth={3} />
          <rect x={693} y={496} width={20} height={20} fill="#fff" />
          <Txt x={820} y={480} s={30} w={800} c={INK} a="middle">제 소리 좀</Txt>
          <Txt x={820} y={518} s={30} w={800} c={INK} a="middle">더 주세요!</Txt>
        </g>
      ) : null}
      {s.target ? <Dash r={s.target.r} o={s.target.o} /> : null}
      </>
      ) : null}
    </svg>
  );
};

/* ------------------------------------------------------------------ P2 귀에 들리는 소리(크게) */
export const P2_GEO: Geo = {v: [230, 650, 380, 230, 60], d: [74, 740, 380, 330, 72], g: [404, 750, 380, 320, 72], ds: [74, 1030, 200, 90, 40], gs: [584, 1035, 200, 85, 40]};
export type P2S = {t: number; title: string; blobs: BlobS; stage: number; wob: number};
// 보컬의 머리와 어깨는 3D(Vocal.tsx의 VocalP2)가 back과 front 사이에 그린다. 가슴 아래 자른 곳은 front의 선이 맺는다
export const P2: React.FC<{s: P2S; part?: 'back' | 'front'}> = ({s, part}) => (
  <svg className="layer" width={1080} height={1920}>
    {part !== 'front' ? (
      <>
        <rect x={54} y={414} width={750} height={790} rx={30} fill="#f1f2f4" stroke="#d5d8dd" strokeWidth={2} />
        <Txt x={84} y={470} s={38} w={800} c={INK}>{s.title}</Txt>
        <g transform={`translate(${s.wob} 0)`}>
          <Blobs geo={P2_GEO} s={s.blobs} />
        </g>
      </>
    ) : null}
    {part !== 'back' ? (
    <>
    <Txt x={818} y={560} s={28}>보컬의 귀</Txt>
    <circle cx={EAR2[0]} cy={EAR2[1]} r={34} fill="none" stroke={YELLOW} strokeWidth={6} />
    {s.stage > 0 ? (
      <g opacity={s.stage}>
        <Txt x={820} y={1010} s={28}>무대 소리</Txt>
        <Flow p={[[822, 1056], [926, 1056]]} w={8} color={INK} t={s.t} on />
      </g>
    ) : null}
    </>
    ) : null}
  </svg>
);

/* ------------------------------------------------------------------ P3 모니터와 마이크 사이(고리) */
export const P3_ARM_A: P[] = [[598, 515], [250, 515], [250, 733]];
export const P3_ARM_B: P[] = [[250, 862], [250, 1058], [576, 1058]];
export type P3S = {t: number; hx: number; down: boolean; fw: number; arcW: number; red: number; meter: number; ghost: number; meterOn: number; loopOn: boolean};
// 고리 한 바퀴(줄로 이어진 쪽): 마이크 꼬리 → 믹서 조각 → 모니터. 방향 표시 하나가 이 길을 돈다
const P3_LOOP: P[] = [...P3_ARM_A, ...P3_ARM_B];
export const P3: React.FC<{s: P3S}> = ({s}) => {
  const loopC = s.red > 0.5 ? RED : GREEN;
  return (
    <svg className="layer" width={1080} height={1920}>
      <Groove d={pts(P3_ARM_A)} w={26} />
      <Groove d={pts(P3_ARM_B)} w={26} />
      <Flow p={P3_ARM_A} w={s.fw} color={loopC} t={s.t} head={false} />
      <Flow p={P3_ARM_B} w={s.fw} color={loopC} t={s.t} head={false} />
      {/* 보컬 마이크(머리가 오른쪽, 꼬리에서 고리 홈이 나간다) */}
      <g className="s2">
        <Mic x={860} y={515} s={3.2} deg={180} />
      </g>
      <Txt x={760} y={614} s={28} w={800} c={INK} a="middle">보컬 마이크</Txt>
      <Txt x={728} y={668} s={28} a="middle">모니터 소리가 마이크로</Txt>
      {[[950, 120, 50], [892, 200, 72], [826, 280, 96]].map(([y, w, h]) => (
        <path key={y} d={arcPath(728, y, w, h)} fill="none" stroke={s.red > 0.5 ? RED : INK} strokeWidth={s.arcW} strokeLinecap="round" />
      ))}
      <Wedge x={576} y={968} s={1.6} red={s.red > 0.5} />
      <Txt x={728} y={1182} s={28} a="middle">모니터</Txt>
      {/* 믹서 조각: 목소리 → 보컬 모니터 */}
      <g className="s2">
        <rect x={54} y={730} width={420} height={134} rx={24} fill="#fff" stroke={INK} strokeWidth={3} />
      </g>
      <Txt x={72} y={770} s={28} w={800} c={INK}>믹서 · 목소리 → 보컬 모니터</Txt>
      <Groove d={pts([[96, 818], [432, 818]])} w={24} />
      <Flow p={[[96, 818], [432, 818]]} w={s.fw} color={GREEN} t={s.t} head={false} />
      <Ghost x={200} cy={818} w={40} h={66} o={s.ghost} />
      <Cap x={s.hx} cy={818} w={40} h={66} rise={1} down={s.down} />
      {s.meterOn > 0 ? (
        <g opacity={s.meterOn}>
          <Meter x={904} yb={1122} n={s.meter} />
        </g>
      ) : null}
      {/* 방향 표시 하나: 올리는 동안부터 고리를 돈다(믹서 조각 아래로 지나간다) */}
      <Head p={P3_LOOP} d={s.loopOn ? (FLOW_V * 1.4 * s.t) % plen(P3_LOOP) : plen(P3_LOOP) * 0.2} s={20} color={loopC} />
      {s.red > 0 ? <rect x={150} y={470} width={760} height={640} rx={60} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="22 14" opacity={s.red} /> : null}
    </svg>
  );
};

/* ------------------------------------------------------------------ P4 믹서: 보컬 모니터로 보내는 양 */
export const P4_GEO: Geo = {v: [330, 500, 300, 170, 50], d: [150, 560, 320, 230, 60], g: [470, 570, 320, 220, 60], ds: [90, 715, 190, 80, 34], gs: [690, 720, 190, 75, 34]};
export const P4_ROW: Record<K, number> = {v: 925, d: 1040, g: 1155};
export const P4_HX = {v: 520, d: 800, g: 780, low: 340};
export type P4S = {
  t: number;
  title: string;
  blobs: BlobS;
  hx: Record<K, number>;
  rise: number;
  down: K | null;
  ghost: Partial<Record<K, number>>;
  flows: Record<K, number>;
  meter: number;
  notes: number;
  keep: number; // 「그대로」 딱지 크기
};
const NameIcon: React.FC<{k: K; cy: number}> = ({k, cy}) =>
  k === 'v' ? <Mic x={106} y={cy - 18} s={0.72} deg={120} /> : k === 'd' ? <DrumKit x={66} y={cy - 38} s={0.34} /> : <Amp x={72} y={cy - 34} s={0.36} />;

export const P4: React.FC<{s: P4S}> = ({s}) => (
  <svg className="layer" width={1080} height={1920}>
    <rect x={54} y={414} width={900} height={390} rx={30} fill="#f1f2f4" stroke="#d5d8dd" strokeWidth={2} />
    <Txt x={84} y={460} s={32} w={800} c={INK}>{s.title}</Txt>
    <Blobs geo={P4_GEO} s={s.blobs} />
    <Notes x={440} y={490} s={36} o={s.notes} n={3} />
    <Meter x={912} yb={780} n={s.meter} />
    <Txt x={64} y={854} s={30} w={800} c={INK}>믹서 · 보컬 모니터로 보내는 양 (AUX 샌드)</Txt>
    <Groove d={pts([[893, 925], [893, 1155]])} w={26} />
    <Groove d={pts([[893, 1040], [1012, 1040]])} w={28} />
    <Flow p={[[893, 1040], [1012, 1040]]} w={18} color={INK} t={s.t} />
    {(['v', 'd', 'g'] as K[]).map((k) => {
      const cy = P4_ROW[k];
      return (
        <g key={k}>
          <g className="s2">
            <rect x={54} y={cy - 42} width={190} height={84} rx={20} fill="#fff" stroke={INK} strokeWidth={3} />
          </g>
          <NameIcon k={k} cy={cy} />
          <Txt x={134} y={cy + 12} s={32} w={800} c={INK}>{NAME[k]}</Txt>
          <circle cx={226} cy={cy - 24} r={10} fill={COL[k]} stroke={INK} strokeWidth={2} />
          <Groove d={pts([[258, cy], [880, cy]])} w={28} />
          <Flow p={[[258, cy], [880, cy]]} w={s.flows[k]} color={COL[k]} t={s.t} head={false} />
          {s.ghost[k] !== undefined ? <Ghost x={s.ghost[k] as number} cy={cy} w={44} h={76} o={1} /> : null}
          <Cap x={s.hx[k]} cy={cy} w={44} h={76} rise={s.rise} down={s.down === k} />
        </g>
      );
    })}
    {s.keep > 0 ? (
      <g className="s3" transform={`translate(${s.hx.v + 120} ${P4_ROW.v}) scale(${s.keep}) translate(${-s.hx.v - 120} ${-P4_ROW.v})`}>
        <rect x={s.hx.v + 60} y={P4_ROW.v - 22} width={120} height={44} rx={22} fill={INK} />
        <Txt x={s.hx.v + 120} y={P4_ROW.v + 10} s={28} w={700} c="#fff" a="middle">그대로</Txt>
      </g>
    ) : null}
  </svg>
);
