import React from 'react';
import {Arm, Singer} from './Person';

// 09 받는 범위 그림: 흰 판 한 장(x 30~1050, y 380~1290)의 단면도. 바닥 선(y 1064) 위는 무대, 아래는 방송실.
// 좌표와 생김새는 스토리보드(video/episodes/09-mic-grip/storyboard.html)를 그린 값 그대로다.
// 영상(Episode.tsx)은 시각 t마다 StageState를 계산해 넘기고, 커버(Cover.tsx)는 한 장면의 값을 넘긴다.
// 물결과 선 위 알갱이는 t의 식이다: 알갱이의 모양은 나온 시각의 상태(sigAt)로 정해져 마이크에서 콘솔로 흘러간다.

export const INK = '#15171a';
export const RED = '#f0443c';
export const YEL = '#ffbe1a';
export const GRN = '#14c476';
const GRY = '#9aa0a8';
const CABLE = '#3a3d42';

export type P = [number, number];
export const M: P = [300, 700]; // 입
export const C: P = [828, 978]; // 모니터 앞면 가운데
const FLOOR = 1064;
const JACK: P = [520, 1110];
const KNOB: P = [900, 1214];
// 콘솔은 판 왼쪽 끝(x 60)부터 놓는다(판 안의 뮤를 뺀 자리를 막대가 쓴다)
const BX = 250;
const BW = 380;

const rad = (d: number) => (d * Math.PI) / 180;
export const along = (p: P, deg: number, d: number): P => [p[0] + Math.cos(rad(deg)) * d, p[1] + Math.sin(rad(deg)) * d];
const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const f1 = (n: number) => n.toFixed(1);

/** 마이크 자세: x·y = 손이 몸통을 쥐는 자리(머리에서 135px), deg = 몸통이 뻗는 방향. 손을 축으로 돈다 */
export type Pose = {x: number; y: number; deg: number};
const fromHead = (h: P, deg: number): Pose => {
  const a = along(h, deg, 135);
  return {x: a[0], y: a[1], deg};
};
// 각도는 돌아가는 쪽까지 정한다: half·tilt는 머리가 앞(왼쪽 아래)으로 돌아 내려간다(스토리보드 컷 17·19의 화살표)
export const POSES = {
  ok: fromHead(along(M, 27, 140), 27),
  close: fromHead(along(M, 27, 62), 27),
  far: fromHead(along(M, 27, 220), 27),
  side: fromHead([470, 640], 90),
  half: fromHead([565, 960], -105),
  tilt: fromHead([627, 946], -160),
};
export const headOf = (p: Pose): P => along([p.x, p.y], p.deg, -135);

/** 선 위 알갱이(반지름, 색, 불투명도)를 차례로 되풀이 */
export type Sig = 'g' | 'weak' | 'dull' | 'boom' | 'mix' | 'r' | 'R';
export type Mon = 'k' | 'K' | 'r' | 'R';
const SIG: Record<Sig, [number, string, number][]> = {
  g: [[11, GRN, 1]],
  weak: [[6, GRN, 0.8]],
  dull: [[7, GRY, 0.6]],
  boom: [[9, GRN, 1], [16, RED, 1]],
  mix: [[6, GRN, 0.8], [12, RED, 1]],
  r: [[12, RED, 1]],
  R: [[16, RED, 1]],
};
const MONSIG: Record<Mon, [number, string]> = {k: [9, INK], K: [14, INK], r: [12, RED], R: [16, RED]};

export type NumState = 'none' | 'off' | 'on' | 'lit';
export type StageState = {
  t: number;
  pose: Pose;
  /** 손이 머리에서 떨어진 거리: 135 = 몸통, 20 = 머리를 감쌈 */
  handS: number;
  squeeze: number;
  ventRed: boolean;
  ventFlash: number;
  /** 받는 범위: open 0~1(펴짐), morph 0 = 앞쪽 덩어리 ~ 1 = 사방 원, red 0~1, blink 0~1(테두리 깜빡) */
  open: number;
  morph: number;
  red: number;
  blink: number;
  sigAt: (tau: number) => Sig;
  monAt: (tau: number) => Mon | null;
  voice: number;
  low: number;
  voiceRed: number;
  lowRed: number;
  faded: number;
  lowShake: number;
  knob: number;
  knobOn: number;
  note: {text: string; row: 'v' | 'l'; color: string; scale: number} | null;
  monRed: boolean;
  monDy: number;
  nums: [NumState, number][];
  showMue?: boolean;
  /** 그림 위에 얹는 것(딱지·화살표 등). 마이크 뒤에 깔 것은 under */
  under?: React.ReactNode;
  children?: React.ReactNode;
};

function mix(a: string, b: string, p: number) {
  const h = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * p).toString(16).padStart(2, '0')).join('');
}
const rgba = (hex: string, a: number) => `rgba(${[0, 1, 2].map((i) => parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16)).join(',')},${a})`;

function arc(c: P, deg: number, r: number, span = 32) {
  const a1 = along(c, deg - span, r);
  const a2 = along(c, deg + span, r);
  return `M${f1(a1[0])} ${f1(a1[1])} A${f1(r)} ${f1(r)} 0 0 1 ${f1(a2[0])} ${f1(a2[1])}`;
}
function bez(p: P[], u: number): P {
  const v = 1 - u;
  return [0, 1].map((i) => v * v * v * p[0][i] + 3 * v * v * u * p[1][i] + 3 * v * u * u * p[2][i] + u * u * u * p[3][i]) as P;
}
const bezD = (p: P[]) => `M${f1(p[0][0])} ${f1(p[0][1])} C${p.slice(1).map((q) => `${f1(q[0])} ${f1(q[1])}`).join(' ')}`;

/** 물결: 0.5초마다 하나씩 나와 1초에 300px로 퍼진다 */
const WAVE_V = 300;
function emitted(t: number, every: number, maxAge: number) {
  const out: number[] = [];
  for (let k = Math.floor((t - maxAge) / every); k <= Math.floor(t / every); k++) if (k * every <= t) out.push(k * every);
  return out;
}

export const Stage: React.FC<{s: StageState}> = ({s}) => {
  const {t, pose} = s;
  const head = headOf(pose);
  const tail = along(head, pose.deg, 245);
  const fwd = along([0, 0], pose.deg, -1);
  const dm = dist(head, M);
  const toMouth = [(M[0] - head[0]) / dm, (M[1] - head[1]) / dm];
  const facing = fwd[0] * toMouth[0] + fwd[1] * toMouth[1];
  const caught = s.open > 0.5 && (s.morph > 0.5 || facing > 0.75);

  // 입의 물결: 범위에 들면 굵은 채 머리로 빨려 들고(사라짐), 아니면 회색으로 가늘어지며 지나간다. 멀면 갈수록 가늘다
  // 입의 물결은 머리까지 가까워(약 95px) 0.25초마다 1초에 200px로 내보낸다(300px·0.5초로는 비는 순간이 반이었다)
  const voiceArcs = emitted(t, 0.25, 1.4).map((te) => {
    const r = 200 * (t - te);
    if (r < 20) return null;
    if (caught) {
      if (r > dm - 45) return null;
      const w = dm > 180 ? 9 - 6 * Math.min(1, r / dm) : 9;
      return <path key={te} d={arc(M, 27, r)} fill="none" stroke={GRN} strokeWidth={w} strokeLinecap="round" />;
    }
    if (r > 230) return null;
    const p = Math.max(0, (r - 60) / 170);
    return <path key={te} d={arc(M, 27, r)} fill="none" stroke={r < 60 ? GRN : GRY} strokeWidth={r < 60 ? 9 : 6 - 2 * p} strokeLinecap="round" opacity={1 - p} />;
  });

  // 모니터의 물결: 'k' = 범위 밖이라 옅어지며 지나감, 'r'·'R' = 범위에 들어서는 순간 빨갛게 빨려 듦, 'K' = 게인이 올라 두 배 굵기
  const monNow = s.monAt(t) ?? 'k';
  const dc = dist(head, C);
  const monArcs = emitted(t, 0.5, 1.4).map((te) => {
    if (!s.monAt(te)) return null;
    const r = WAVE_V * (t - te);
    if (r < 30) return null;
    if (monNow === 'k') {
      if (r > 320) return null;
      const p = Math.max(0, (r - 140) / 180);
      return <path key={te} d={arc(C, 223, r)} fill="none" stroke={r < 140 ? INK : GRY} strokeWidth={r < 140 ? 7 : 5 - p} strokeLinecap="round" opacity={1 - 0.9 * p} />;
    }
    if (r > dc - 45) return null;
    const thick = monNow === 'K';
    const redFrom = thick ? dc - 130 : Math.max(20, dc - 190);
    return <path key={te} d={arc(C, 223, r)} fill="none" stroke={r >= redFrom ? RED : INK} strokeWidth={thick ? 14 : r >= redFrom ? 10 : 7} strokeLinecap="round" />;
  });

  // 마이크 선: 몸통 끝 → 콘솔. 알갱이는 0.25초마다 나와 1초 만에 콘솔에 닿는다
  const cab: P[] = [tail, [tail[0], tail[1] + 130], [JACK[0], JACK[1] - 110], JACK];
  const grains = emitted(t, 0.25, 1).map((te) => {
    const u = (t - te) / 1.0;
    if (u < 0.05 || u > 0.97) return null;
    const pat = SIG[s.sigAt(te)];
    const [r, col, op] = pat[Math.round(te / 0.25) % pat.length];
    const [x, y] = bez(cab, u);
    return <circle key={te} cx={f1(x)} cy={f1(y)} r={r} fill={col} opacity={op} stroke="#fff" strokeWidth={3} />;
  });
  const mp: P[] = [[985, 1110], [1005, 1070], [1005, 1010], [952, 985]];
  const monGrains = emitted(t, 0.25, 0.6).map((te) => {
    const m = s.monAt(te);
    const u = (t - te) / 0.6;
    if (!m || u < 0.08 || u > 0.95) return null;
    const [r, col] = MONSIG[m];
    const [x, y] = bez(mp, u);
    return <circle key={te} cx={f1(x)} cy={f1(y)} r={r} fill={col} stroke="#fff" strokeWidth={3} />;
  });

  // 받는 범위: 앞쪽 덩어리(카디오이드) ↔ 사방 원(반지름 165)을 각도마다 섞는다
  const rangeD =
    'M' +
    Array.from({length: 37}, (_, i) => {
      const a = rad(i * 10);
      const r = s.open * ((1 - s.morph) * 85 * (1 + Math.cos(a)) + s.morph * 165);
      return `${f1(-r * Math.cos(a))} ${f1(r * Math.sin(a))}`;
    }).join(' L') +
    'Z';
  const rcol = mix(YEL, RED, s.red);

  const monOn = !!s.monAt(t);
  const vib = monOn ? (monNow === 'k' ? 3 : 7) * Math.abs(Math.sin(2 * Math.PI * 4 * t)) : 0;
  const ventCol = s.ventFlash > 0.3 ? YEL : s.ventRed ? RED : INK;

  const num = ([st, sc]: [NumState, number], i: number) => {
    if (st === 'none') return null;
    // 번호 1은 손 위에 붙어 간다. 마이크가 세로로 서면(side) 손 오른쪽으로 돈다
    const rot = rad(Math.max(0, pose.deg - 27));
    const [x, y] = i === 0 ? [pose.x + 43 * Math.cos(rot) + 85 * Math.sin(rot), pose.y + 43 * Math.sin(rot) - 85 * Math.cos(rot)] : i === 3 ? [905, 850 + s.monDy] : ([[0, 0], [372, 640], [340, 835]][i] as P);
    const g = (c: React.ReactNode, cls?: string) => (
      <g key={i} className={cls} transform={`translate(${f1(x)} ${f1(y)}) scale(${sc})`}>
        {c}
      </g>
    );
    if (st === 'off')
      return g(
        <>
          <circle r={28} fill="#fff" stroke="#8a8a8a" strokeWidth={4} strokeDasharray="8 6" />
          <text y={12} fontSize={34} fontWeight={800} fill="#8a8a8a" textAnchor="middle">
            {i + 1}
          </text>
        </>,
      );
    const [r, fs] = st === 'on' ? [42, 52] : [30, 36];
    return g(
      <>
        <circle r={r} fill={INK} />
        <text y={fs * 0.35} fontSize={fs} fontWeight={800} fill={YEL} textAnchor="middle">
          {i + 1}
        </text>
      </>,
      's3',
    );
  };

  const bar = (y: number, lvl: number, col: string, op: number, dx = 0) => (
    <>
      <rect x={BX} y={y} width={BW} height={26} rx={13} fill={CABLE} />
      <rect x={BX + dx} y={y} width={f1(Math.max(26, BW * lvl))} height={26} rx={13} fill={col} opacity={op} />
    </>
  );
  const [kx, ky] = KNOB;

  return (
    <div className="stage">
      <div className="panel" />
      <svg className="pic" viewBox="0 0 1080 1920" width={1080} height={1920}>
        <defs>
          <linearGradient id="e09-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5d636a" />
            <stop offset="0.3" stopColor="#33373d" />
            <stop offset="0.72" stopColor="#1c1f23" />
            <stop offset="1" stopColor="#0e1012" />
          </linearGradient>
          <linearGradient id="e09-metal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f4f6f8" />
            <stop offset="0.45" stopColor="#c6ccd2" />
            <stop offset="1" stopColor="#7c848c" />
          </linearGradient>
          <radialGradient id="e09-grille" cx="0.36" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.35" stopColor="#e2e6ea" />
            <stop offset="0.8" stopColor="#a9b0b8" />
            <stop offset="1" stopColor="#868e97" />
          </radialGradient>
          <pattern id="e09-mesh" width="0.07" height="0.07" patternContentUnits="objectBoundingBox">
            <path d="M0 0 L0.07 0.07 M0.07 0 L0 0.07" stroke="#5f666e" strokeWidth="0.011" strokeOpacity="0.55" />
          </pattern>
          <clipPath id="e09-floor">
            <rect x={30} y={380} width={1020} height={FLOOR - 380} rx={40} />
          </clipPath>
        </defs>
        <path d={`M50 ${FLOOR} H1030`} stroke="#c9ced4" strokeWidth={4} />
        <path d={bezD(cab)} fill="none" stroke={CABLE} strokeWidth={9} strokeLinecap="round" />
        {grains}
        <path d={bezD(mp)} fill="none" stroke={CABLE} strokeWidth={9} strokeLinecap="round" />
        {monGrains}
        <g clipPath="url(#e09-floor)">
          {s.open > 0.01 ? (
            <path
              d={rangeD}
              transform={`translate(${f1(head[0])} ${f1(head[1])}) rotate(${f1(pose.deg)})`}
              fill={rgba(rcol, 0.3)}
              stroke={rcol}
              strokeWidth={5 + 4 * s.blink}
              strokeOpacity={1 - 0.7 * s.blink}
            />
          ) : null}
          {voiceArcs}
          {monArcs}
        </g>

        {/* 노래하는 사람(옆모습): Person.tsx */}
        <Singer />

        {/* 모니터 스피커: 바닥에 놓인 쐐기 꼴. 소리를 낼 때 진동판이 떨린다 */}
        <g className="s2" transform={`translate(0 ${f1(s.monDy)})`}>
          <path d="M760 1050 H950 V900 H870Z" fill="#fff" stroke={s.monRed ? RED : INK} strokeWidth={s.monRed ? 5 : 3} strokeLinejoin="round" />
          <ellipse cx={834} cy={986} rx={58 + vib} ry={15 + vib / 3} fill="#2a2d32" transform="rotate(126 834 986)" />
          <ellipse cx={838} cy={989} rx={22} ry={6} fill="#8a9097" transform="rotate(126 838 989)" />
          <rect x={905} y={1050} width={30} height={8} fill={INK} />
          <rect x={775} y={1050} width={30} height={8} fill={INK} />
        </g>

        {s.under}

        {/* 마이크: 그물 머리(위 왼쪽에서 빛) + 뒤쪽 구멍 고리 + 먹색 몸통 + 꼬리 단자. 로고·모델명은 그리지 않는다 */}
        <g className="s2">
          <g transform={`translate(${f1(head[0])} ${f1(head[1])}) rotate(${f1(pose.deg)})`}>
            <path d="M86 -23 L232 -17 Q240 0 232 17 L86 23Z" fill="url(#e09-body)" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <path d="M96 -14 L226 -10" stroke="#ffffff" strokeOpacity={0.22} strokeWidth={4} strokeLinecap="round" />
            <rect x={228} y={-19} width={16} height={38} rx={5} fill="url(#e09-metal)" stroke={INK} strokeWidth={2.5} />
            <rect x={44} y={-27} width={46} height={54} rx={7} fill="url(#e09-metal)" stroke={s.ventRed ? RED : INK} strokeWidth={3} />
            {[56, 67, 78].flatMap((x) => [-13, 0, 13].map((y) => <rect key={`${x}${y}`} x={x - 3.2 - s.ventFlash} y={y - 3.2 - s.ventFlash} width={6.4 + 2 * s.ventFlash} height={6.4 + 2 * s.ventFlash} rx={2} fill={ventCol} />))}
            <path d="M14 -48 Q24 0 14 48" fill="none" stroke="#7d858e" strokeWidth={3} />
          </g>
          <g transform={`translate(${f1(head[0])} ${f1(head[1])})`}>
            <circle r={50} fill="url(#e09-grille)" stroke={INK} strokeWidth={3} />
            <circle r={46} fill="url(#e09-mesh)" />
            <g transform={`rotate(${f1(pose.deg)})`}>
              <path d="M16 -47 Q26 0 16 47" fill="none" stroke="#5f666e" strokeWidth={3.5} />
            </g>
            <ellipse cx={-17} cy={-20} rx={15} ry={9} fill="#fff" opacity={0.75} transform="rotate(-38 -17 -20)" />
          </g>
        </g>
        {/* 팔과 손: Person.tsx. 어깨에서 팔꿈치·손목이 관절로 접히고 손가락이 마이크를 감아 쥔다 */}
        <g className={s.squeeze > 0.5 ? 's3 down' : 's3'}>
          <Arm head={head} deg={pose.deg} handS={s.handS} squeeze={s.squeeze} bad={RED} />
        </g>

        {s.nums.map(num)}

        {/* 방송실 콘솔: 들어온 소리(목소리·낮은 소리 막대)와 게인 손잡이 */}
        <g className="s2">
          <rect x={60} y={1110} width={950} height={158} rx={26} fill={INK} stroke={INK} strokeWidth={3} />
        </g>
        <circle cx={JACK[0]} cy={JACK[1] + 2} r={10} fill="#8a9097" />
        <text x={90} y={1150} fontSize={28} fontWeight={700} fill="#cfeadd">
          방송실에 들어온 소리
        </text>
        <text x={90} y={1198} fontSize={28} fontWeight={700} fill="#fff">
          목소리
        </text>
        {bar(1177, s.voice, mix(GRN, RED, s.voiceRed), 1 - 0.55 * s.faded)}
        <text x={90} y={1247} fontSize={28} fontWeight={700} fill="#fff">
          낮은 소리
        </text>
        {bar(1226, s.low, mix(GRN, RED, s.lowRed), 1, s.lowShake)}
        {s.knobOn > 0.01 ? (
          <g opacity={s.knobOn}>
            <text x={kx} y={1150} fontSize={28} fontWeight={700} fill="#fff" textAnchor="middle">
              게인
            </text>
            <g className="s3" transform={`translate(${kx} ${ky}) scale(${0.6 + 0.4 * s.knobOn})`}>
              <circle r={40} fill="#2a2d32" stroke="#fff" strokeWidth={3} />
              <path d="M0 0 L0 -34" stroke={YEL} strokeWidth={9} strokeLinecap="round" transform={`rotate(${f1(s.knob)})`} />
            </g>
          </g>
        ) : null}
        {s.note ? (
          <text x={BX + BW + 14} y={s.note.row === 'v' ? 1198 : 1247} fontSize={28} fontWeight={800} fill={s.note.color} transform={`translate(${BX + BW + 14} 1190) scale(${s.note.scale}) translate(${-(BX + BW + 14)} -1190)`}>
            {s.note.text}
          </text>
        ) : null}

        {s.children}
      </svg>
    </div>
  );
};

/** 그림 위 딱지(알약). 글자 수로 폭을 정한다 */
export const Tag: React.FC<{x: number; y: number; text: string; bg?: string; fg?: string; scale?: number}> = ({x, y, text, bg = INK, fg = '#fff', scale = 1}) => {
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

/** 곡선 화살표. 0~1의 draw만큼 그려진다 */
export const Arrow: React.FC<{p: P; q: P; c?: P; color: string; w: number; draw?: number; dash?: boolean}> = ({p, q, c, color, w, draw = 1, dash}) => {
  const d = c ? `M${f1(p[0])} ${f1(p[1])} Q${f1(c[0])} ${f1(c[1])} ${f1(q[0])} ${f1(q[1])}` : `M${f1(p[0])} ${f1(p[1])} L${f1(q[0])} ${f1(q[1])}`;
  // 끝의 화살촉: 끝점에서의 방향
  const from = c ?? p;
  const ang = Math.atan2(q[1] - from[1], q[0] - from[0]);
  const hl = 14 + w * 1.4;
  const tip = (s: number) => [q[0] - hl * Math.cos(ang + s * 0.5), q[1] - hl * Math.sin(ang + s * 0.5)];
  const [a, b] = [tip(1), tip(-1)];
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={dash ? undefined : `${draw} 1`} style={dash ? {strokeDasharray: '18 14'} : undefined} />
      {draw >= 0.98 ? <path d={`M${f1(q[0])} ${f1(q[1])} L${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}Z`} fill={color} stroke={color} strokeWidth={w * 0.4} strokeLinejoin="round" /> : null}
    </g>
  );
};
