import React from 'react';
import {tween} from '../../shared/motion';
import {AMP, type Cam, DRUM, EAR_L, EAR_R, HEAD_Y, LISTENER, MIXER_CORNERS, MON, project, SPK_L, SPK_R, type V3, VOL_HEAD} from './Church3D';
import {bump, Cap, Check, GRN, GRY, Go, Hand, INK, kf, LBL, Lbl, life, Meter, type P, pointer, pop, type Rect, RED, Tag, waves, YEL} from './Draw';

// 10 그림(고침 3): 3D 예배당 하나를 카메라 셋(위, 앉은 자리, 방송실 어깨 너머)으로 오가고, 2D 셋(페이더, 소리 꼬리, 송출 믹스)은 3D의 그 자리에서 창으로 열린다.
// 좌표는 스토리보드(video/episodes/10-livestream-headphone-check/tools/make_sb10.py)의 값에서 왔다. 모든 모습은 시각 t와 장면 시작 S[0..9](s1~s10, 초)의 식이다.
// 장면 안 시각은 나레이션의 쉼(silencedetect)과 글자 수로 잰 말의 자리에 맞췄다(스토리보드의 컷 시각은 예상값이었다).

export type PicProps = {t: number; S: number[]};

// ---- 카메라 ----
const ease2 = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
export const OVER: Cam = {pos: [-0.4, 7.9, 24.7], at: [0.0, 0.0, 12.4], fov: 56};
export const SEAT: Cam = {pos: [1.5, 1.56, 12.35], at: [-0.08, 2.6, 2.0], fov: 62};
/** 방송실 봉사자 오른쪽 어깨 뒤(뒷벽 앞): 머리와 믹서가 판 가운데, 그 너머로 장의자·무대가 보인다. 아래 칸 둘(y 1010~)에 가리지 않게 믹서를 y 880~980에 두었다 */
export const BOOTHC: Cam = {pos: [-3.3, 2.0, 23.3], at: [-4.05, -0.4, 14.0], fov: 42};

type Move = [start: number, dur: number, from: Cam, to: Cam, arc: number];
const moves = (S: number[]): Move[] => [
  [S[1] + 0.25, 1.0, OVER, SEAT, 0],
  [S[2], 1.2, SEAT, BOOTHC, 0.7],
  [S[4] + 0.6, 1.0, BOOTHC, SEAT, 0.7],
  [S[6] + 0.6, 1.0, SEAT, BOOTHC, 0.7],
  [S[8] + 0.6, 1.2, BOOTHC, OVER, 0],
];
/** 시각 t의 카메라. 옮겨 가는 동안은 자리·보는 점·화각을 같이 섞고, 장의자 위를 지날 때는 arc만큼 높이 뜬다(카메라 움직임은 한 번에 하나) */
export function camAt(t: number, S: number[]): Cam {
  let cur = OVER;
  for (const [a, d, from, to, arc] of moves(S)) {
    if (t >= a + d) cur = to;
    else if (t >= a) {
      const u = ease2((t - a) / d);
      const l = (x: number, y: number) => x + (y - x) * u;
      const lv = (x: V3, y: V3): V3 => [l(x[0], y[0]), l(x[1], y[1]), l(x[2], y[2])];
      const pos = lv(from.pos, to.pos);
      pos[1] += arc * Math.sin(Math.PI * u);
      return {pos, at: lv(from.at, to.at), fov: l(from.fov, to.fov)};
    } else break;
  }
  return cur;
}

/** 3D 점 여럿을 덮는 사각형(창이 커지는 자리) */
const around = (cam: Cam, pts: V3[], m: number): Rect => {
  const q = pts.map((p) => project(cam, p));
  const xs = q.map((p) => p[0]);
  const ys = q.map((p) => p[1]);
  const x0 = Math.min(...xs) - m;
  const y0 = Math.min(...ys) - m;
  return [x0, y0, Math.max(...xs) + m - x0, Math.max(...ys) + m - y0];
};
export const mixerZone = (): Rect => around(BOOTHC, MIXER_CORNERS, 18);
export const earZone = (): Rect => {
  const [x, y] = project(SEAT, [LISTENER[0], HEAD_Y, LISTENER[2]]);
  return [x - 100, y - 96, 200, 192];
};

// ---- 공용 그림 ----
/** 흰 테두리를 두른 이름(3D 위에서도 읽히게) */
const Halo: React.FC<{x: number; y: number; text: string; op?: number; size?: number}> = ({x, y, text, op = 1, size = 28}) =>
  op <= 0 ? null : (
    <text x={x} y={y} fontSize={size} fontWeight={800} fill={INK} textAnchor="middle" stroke="#fff" strokeWidth={9} strokeLinejoin="round" paintOrder="stroke" opacity={op}>
      {text}
    </text>
  );
/** 줄무늬(믹서로 만든 울림) 무늬. 막대 색 'st'가 이것을 쓴다 */
export const Stripes: React.FC = () => (
  <defs>
    <pattern id="e10-st" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width={14} height={14} fill="#9be8c4" />
      <rect width={8} height={14} fill={GRN} />
    </pattern>
  </defs>
);
/** 노랑 낱말 + 흰 풀이 딱지 */
const KeyTag: React.FC<{x: number; y: number; k: string; text: string; scale: number}> = ({x, y, k, text, scale}) => {
  if (scale <= 0) return null;
  const n = (s: string) => [...s].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? 30 : 17), 0);
  const w = n(k) + n(text) + 64;
  return (
    <g className="s3" transform={`translate(${x + w / 2} ${y + 27}) scale(${scale})`}>
      <rect x={-w / 2} y={-27} width={w} height={54} rx={27} fill={INK} />
      <text x={-w / 2 + 22} y={11} fontSize={30} fontWeight={700} fill="#fff">
        <tspan fill={YEL} fontWeight={800}>
          {k}
        </tspan>
        <tspan dx={12}>{text}</tspan>
      </text>
    </g>
  );
};
const Card: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g className="s2">
    <rect x={x} y={y} width={w} height={h} rx={22} fill="#fff" stroke={INK} strokeWidth={3} />
  </g>
);

// 아래 칸 둘(3D 위): 「귀에 오는 소리」(왼쪽)와 「온라인」·「헤드폰」(오른쪽). 막대의 아래 끝이 같은 높이(y 1260)라 점선 하나로 높이를 견준다
const CARD_Y = 1010;
const CARD_H = 270;
const BAR_BOTTOM = CARD_Y + CARD_H - 20; // 막대 안쪽 바닥
const ROOM = 174; // 현장의 귀: 스피커 30 + 생소리 110 + 반사 34
const EarCard: React.FC<{segs: [number, string][]; op: number}> = ({segs, op}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <Card x={50} y={CARD_Y} w={180} h={CARD_H} />
      <Lbl x={140} y={CARD_Y + 38} text="귀에 오는 소리" size={24} />
      <Meter x={110} y={CARD_Y + 56} w={60} h={CARD_H - 70} segs={segs} />
    </g>
  );
const OutCard: React.FC<{title: string; segs: [number, string][]; rim?: string; rimW?: number; phone: boolean; op: number}> = ({title, segs, rim, rimW, phone, op}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <Card x={770} y={CARD_Y} w={180} h={CARD_H} />
      {phone ? <circle cx={806} cy={CARD_Y + 30} r={6} fill={RED} /> : null}
      <Lbl x={phone ? 872 : 860} y={CARD_Y + 38} text={title} size={26} />
      {phone ? (
        <g className="s2">
          <rect x={808} y={CARD_Y + 52} width={104} height={CARD_H - 62} rx={20} fill="#2a2e33" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      <Meter x={830} y={CARD_Y + 64} w={60} h={CARD_H - 78} segs={segs} rim={rim} rimW={rimW} />
    </g>
  );
const Cmp: React.FC<{op: number}> = ({op}) => (op <= 0 ? null : <path d={`M100 ${BAR_BOTTOM - ROOM} H900`} stroke={INK} strokeWidth={4} strokeDasharray="14 10" opacity={op} />);

// ---- 3D 위에 얹는 2D(카메라가 어디 있든 같은 컴포넌트가 시각으로 고른다) ----
export const Overlay3D: React.FC<PicProps & {cam: Cam}> = ({t, S, cam}) => {
  const [s1, s2, s3, , s5, , s7, s8, s9] = S;
  const pj = (p: V3) => project(cam, p);
  const out: React.ReactNode[] = [];

  // s1·s9 위에서 본 예배당: 앉은 사람 고리, 「온라인으로 보는 사람」 칸
  if (t < s2 + 0.25) {
    const head = pj([LISTENER[0], HEAD_Y, LISTENER[2]]);
    const ring = (1 + 0.25 * bump(t, s1 + 0.05, 0.5)) * Math.min(1, tween(t, s1, 0.01, 0, 1)) * (1 - tween(t, s2 + 0.05, 0.2, 0, 1));
    out.push(<circle key="ring" cx={head[0]} cy={head[1]} r={30 * Math.max(0.01, ring)} fill="none" stroke={YEL} strokeWidth={7} strokeDasharray="12 8" opacity={ring > 0 ? 1 : 0} />);
    out.push(<Tag key="here" x={head[0] - 140} y={head[1] - 96} text="현장에서 듣는 사람" scale={life(t, s1 + 0.3, s1 + 2.3)} />);
  }
  const phoneIn = t < s3 ? Math.min(tween(t, s1 + 2.3, 0.45, 0, 1, 'power2.out'), tween(t, s2, 0.25, 1, 0, 'power2.in')) : tween(t, s9 + 1.8, 0.45, 0, 1, 'power2.out');
  if (phoneIn > 0) {
    const full = t >= s9;
    const red = !full && t >= s1 + 4.9;
    const green = full && t >= s9 + 3.4;
    const dx = (1 - phoneIn) * 420;
    out.push(
      <g key="phone" transform={`translate(${dx} 0)`}>
        <Card x={690} y={812} w={250} h={456} />
        <Lbl x={815} y={852} text="온라인으로" size={28} />
        <Lbl x={815} y={888} text="보는 사람" size={28} />
        <g className="s2">
          <rect x={745} y={906} width={140} height={346} rx={26} fill="#2a2e33" stroke={INK} strokeWidth={3} />
        </g>
        <rect x={755} y={936} width={120} height={296} rx={12} fill="#f6f7f9" />
        <circle cx={815} cy={921} r={4} fill="#6b717a" />
        <circle cx={772} cy={954} r={7} fill={RED} />
        <Meter x={785} y={1010} w={60} h={214} segs={full ? [[30, GRN], [110, GRN], [34, 'st']] : [[30, GRN]]} rim={green ? GRN : red ? RED : undefined} rimW={5 + 4 * Math.max(bump(t, s1 + 4.9, 0.3), bump(t, s9 + 3.4, 0.35))} />
      </g>,
    );
    out.push(<Tag key="flat" x={688} y={744} text="작고 밋밋해요" bg={RED} scale={life(t, s1 + 4.9, s2 + 0.05)} />);
  }

  // 앉은 자리(s2): 무대 이름, 귀로 오는 세 갈래(스피커 → 생소리 → 천장·벽 반사)
  const spkL = pj(SPK_L);
  const spkR = pj(SPK_R);
  const earL = pj(EAR_L);
  const earR = pj(EAR_R);
  const drum = pj([DRUM[0], DRUM[1] + 0.6, DRUM[2] + 0.3]);
  const amp = pj([AMP[0], AMP[1] + 0.35, AMP[2]]);
  const ceil = pj([1.6, 8.37, 1.6]);
  const wall = pj([-6.6, 3.6, 2.2]);
  if (t >= s2 + 1.2 && t < s3 + 0.2) {
    const op = tween(t, s2 + 1.25, 0.3, 0, 1) * (1 - tween(t, s3, 0.2, 0, 1));
    out.push(
      <g key="names" opacity={op}>
        <Halo x={Math.min(880, spkR[0])} y={spkR[1] + 92} text="메인 스피커" />
        <Halo x={drum[0]} y={drum[1] - 74} text="드럼" />
        <Halo x={amp[0] + 10} y={amp[1] - 58} text="기타 앰프" />
      </g>,
    );
  }
  const seg = (k: string, a: P, b: P, at: number, end: number) => {
    if (t < at || t >= end) return null;
    const p = tween(t, at, 0.28, 0, 1, 'power1.inOut');
    const op = 1 - tween(t, end - 0.2, 0.2, 0, 1);
    return <path key={k} d={`M${a[0]} ${a[1]} L${a[0] + (b[0] - a[0]) * p} ${a[1] + (b[1] - a[1]) * p}`} stroke={GRY} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" opacity={op} />;
  };
  const dot = (k: string, p: P, at: number, end: number) => (t < at || t >= end ? null : <circle key={k} cx={p[0]} cy={p[1]} r={16 * (1 + 0.6 * bump(t, at, 0.35)) * pop(t, at)} fill={YEL} stroke={INK} strokeWidth={4} opacity={1 - tween(t, end - 0.2, 0.2, 0, 1)} />);
  const R0 = s2 + 4.75;
  // 반사 길: s2에서 처음 그려지고, s5에서 앉은 자리로 돌아와 다시 짚는다
  for (const [r, end, q] of [
    [R0, s3, 0.28],
    [s5 + 1.6, s5 + 2.6, 0.15],
  ] as [number, number, number][]) {
    out.push(seg('c1' + r, spkR, ceil, r, end), seg('c2' + r, ceil, earL, r + q, end), dot('cd' + r, ceil, r + q, end));
    const r2 = r === R0 ? r + 1.0 : r + 0.15;
    out.push(seg('w1' + r, spkL, wall, r2, end), seg('w2' + r, wall, earL, r2 + q, end), dot('wd' + r, wall, r2 + q, end));
    if (r === R0) {
      out.push(<Halo key="ct" x={ceil[0] + 70} y={ceil[1] + 10} text="천장" op={t >= r + q && t < end ? 1 : 0} />);
      out.push(<Halo key="wt" x={wall[0] + 40} y={wall[1] - 30} text="벽" op={t >= r2 + q && t < end ? 1 : 0} />);
    }
  }
  out.push(...waves(t, {from: spkR, to: earR, color: GRN, w: 11, size: 120, on: s2 + 1.4, off: s2 + 2.8, travel: 0.9}, 'sp'));
  out.push(...waves(t, {from: drum, to: earL, color: INK, w: 12, size: 140, on: s2 + 2.9, off: s2 + 4.5, travel: 1.0}, 'dr'));
  out.push(...waves(t, {from: ceil, to: earL, color: GRY, dash: true, w: 9, size: 110, on: R0 + 0.5, off: R0 + 0.95, travel: 0.6}, 'f1'));
  out.push(...waves(t, {from: wall, to: earL, color: GRY, dash: true, w: 9, size: 110, on: R0 + 1.5, off: R0 + 2.2, travel: 0.6}, 'f2'));

  // 귀 막대: 앉은 자리·방송실에서 견주는 동안만
  const earOn = (a: number, b: number) => Math.min(tween(t, a, 0.3, 0, 1), 1 - tween(t, b - 0.25, 0.25, 0, 1));
  const earOp = t < s5 ? earOn(s2 + 1.3, s4in(S) + 0.6) : t < s7 ? earOn(s5, s5 + 3.0) : earOn(s7, s9 + 0.85);
  const g = kf(t, 0, [[s2 + 2.2, 0.3, 30]]);
  const k = kf(t, 0, [[s2 + 3.8, 0.3, 110]]);
  const r = kf(t, 0, [[R0 + 1.0, 0.25, 17], [R0 + 1.95, 0.25, 34]]);
  out.push(<EarCard key="ear" segs={[[g, GRN], [k, INK], [r, GRY]]} op={earOp} />);

  // 방송실(s3): 믹서 → 휴대폰 선 하나, 높이 견주기, 용어 「송출」
  const mx = around(cam, MIXER_CORNERS, 0);
  const mixR: P = [mx[0] + mx[2], mx[1] + mx[3] * 0.55];
  const outPath = `M${mixR[0] - 6} ${mixR[1]} H860 V${CARD_Y}`;
  const onlineOp = t < s5 ? Math.min(tween(t, s3 + 1.3, 0.3, 0, 1), 1 - tween(t, s4in(S) + 0.35, 0.25, 0, 1)) : t < s7 ? 1 - tween(t, s5 + 0.6, 0.25, 0, 1) : 0;
  if (onlineOp > 0) {
    const red = t >= s3 + 2.3;
    out.push(
      <g key="outline" opacity={onlineOp}>
        <path d={outPath} fill="none" stroke="#dde1e6" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        <path d={outPath} fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      </g>,
      <OutCard key="online" title="온라인" phone segs={[[30, GRN]]} rim={red ? RED : undefined} rimW={5 + 4 * bump(t, s3 + 2.3, 0.3)} op={onlineOp} />,
    );
    out.push(<Go key="go1" d={outPath} t={t} go={[[s3 + 1.35, s3 + 2.3]]} period={0.95} />);
    out.push(<Cmp key="cmp1" op={Math.min(onlineOp, tween(t, s3 + 2.3, 0.35, 0, 1))} />);
  }
  out.push(<KeyTag key="songchul" x={170} y={430} k="송출" text="온라인 방송·녹화로 내보내는 소리" scale={life(t, s3 + 6.7, s4in(S) - 0.05)} />);

  // 방송실(s7): 방송실 스피커에는 현장 소리가 섞인다 → 헤드폰을 쓴다 → 믹서 → 헤드폰 짧은 선
  if (t >= s7 + 1.55 && t < s8) {
    const mon = MON.map((p) => around(cam, [[p[0] - 0.11, p[1] - 0.2, p[2]], [p[0] + 0.11, p[1] + 0.17, p[2]]], 14));
    const stage = pj([0, 2.4, 3.0]);
    const on = tween(t, s7 + 1.6, 0.25, 0, 1) * (1 - tween(t, s7 + 3.4, 0.25, 0, 1));
    if (on > 0) {
      out.push(
        <g key="mon" opacity={on}>
          {mon.map((m, i) => (
            <rect key={i} x={m[0]} y={m[1]} width={m[2]} height={m[3]} rx={18} fill="none" stroke={YEL} strokeWidth={7} />
          ))}
        </g>,
      );
    }
    mon.forEach((m, i) => {
      out.push(...waves(t, {from: stage, to: [m[0] + m[2] / 2, m[1] + m[3] / 2], color: GRY, dash: true, w: 10, size: 120, on: s7 + 1.65 + 0.35 * i, off: s7 + 2.55 + 0.25 * i, travel: 0.8}, 'm' + i));
    });
  }
  out.push(<Tag key="also" x={300} y={430} text="현장 소리도 같이 들려요" scale={life(t, s7 + 1.75, s7 + 3.5)} />);
  const hpOp = t >= s7 + 3.6 ? Math.min(tween(t, s7 + 3.6, 0.3, 0, 1), 1 - tween(t, s9 + 0.6, 0.25, 0, 1)) : 0;
  if (hpOp > 0) {
    const cup = pj([VOL_HEAD[0] + 0.1, VOL_HEAD[1] - 0.01, VOL_HEAD[2]]);
    const from: P = [mx[0] + mx[2] * 0.78, mx[1] + mx[3] * 0.4];
    const draw = tween(t, s7 + 3.6, 0.35, 0, 1);
    const d = `M${from[0]} ${from[1]} L${from[0] + (cup[0] - from[0]) * draw} ${from[1] + (cup[1] - from[1]) * draw}`;
    const full = t >= s8;
    out.push(
      <g key="hpline" opacity={hpOp}>
        <path d={d} fill="none" stroke="#dde1e6" strokeWidth={18} strokeLinecap="round" />
        <path d={d} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" />
      </g>,
      <OutCard key="hpcard" title="헤드폰" phone={false} segs={full ? [[140, GRN], [34, 'st']] : [[30, GRN]]} rim={full ? GRN : RED} op={hpOp} />,
      <Cmp key="cmp2" op={hpOp} />,
    );
  }
  return <g>{out}</g>;
};
/** s4 창이 열리는 시각(Episode의 ZOOMS와 같다) */
const s4in = (S: number[]) => S[3];

// ---- 2D 페이더(s4): 3D 믹서 자리에서 커진 창. 드럼·기타·보컬 페이더와 「현장」「송출」 막대 ----
const FX = [160, 320, 480];
const SLOT_TOP = 530;
const RUN = 560;
const capY = (p: number) => SLOT_TOP + 22 + RUN * (1 - p);
export const PicFader: React.FC<PicProps> = ({t, S}) => {
  const s4 = S[3];
  const drop = s4 + 2.6;
  const pos = kf(t, 0.6, [[drop, 0.35, 0.22, 'power2.in']]);
  const g = kf(t, 90, [[drop, 0.35, 54, 'power2.in']]);
  const red = t >= s4 + 6.0;
  return (
    <g>
      <g className="s1">
        <rect x={60} y={430} width={580} height={830} rx={26} fill={INK} />
      </g>
      <rect x={70} y={438} width={560} height={10} rx={5} fill="#3a3f46" />
      <Lbl x={350} y={1236} text="방송실 믹서 · 메인" color="#fff" size={30} />
      {FX.map((x, i) => {
        const p = i === 2 ? 0.6 : pos;
        return (
          <g key={x}>
            <Lbl x={x + 7} y={494} text={['드럼', '기타', '보컬'][i]} color="#fff" size={30} />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((j) => (
              <rect key={j} x={x + 30} y={SLOT_TOP + 20 + j * 75} width={j % 2 ? 10 : 18} height={3} fill="#4b5058" />
            ))}
            <rect x={x} y={SLOT_TOP} width={14} height={RUN + 44} rx={7} fill="#555b64" />
            {i < 2 && t >= drop ? <rect x={x - 38} y={capY(0.6) - 22} width={90} height={44} rx={10} fill="none" stroke={GRY} strokeWidth={4} strokeDasharray="10 8" /> : null}
            <Cap cx={x + 7} cy={capY(p)} w={90} h={44} press={i < 2 && t >= drop && t < drop + 0.4} />
          </g>
        );
      })}
      <Lbl x={740} y={500} text="현장" size={30} />
      <Lbl x={900} y={500} text="송출" size={30} />
      <Meter x={700} y={520} w={80} h={640} segs={[[g, GRN], [330, INK]]} />
      <Meter x={860} y={520} w={80} h={640} segs={[[g, GRN]]} rim={red ? RED : undefined} rimW={5 + 4 * Math.max(bump(t, s4 + 6.0, 0.3), bump(t, s4 + 6.4, 0.3))} />
      {red ? <path d={`M684 ${1154 - g - 330} H956`} stroke={INK} strokeWidth={4} strokeDasharray="14 10" opacity={tween(t, s4 + 6.0, 0.35, 0, 1)} /> : null}
      <Lbl x={700} y={1214} text="먹색 = 무대 생소리" size={24} color={LBL} anchor="start" />
      {pointer(t, [
        [s4 + 0.9, [104, 456, 300, 700]],
        [s4 + 4.4, null],
      ])}
    </g>
  );
};

// ---- 2D 소리 꼬리(s5 뒤·s6): 3D 귀 자리에서 커진 창 ----
const D = 70;
const TAIL = [112, 84, 60, 40, 24];
const STRIPE = [100, 72, 50, 32, 20];
const Blob: React.FC<{x: number; cy: number; w: number; h: number; fill: string; k?: number; op?: number}> = ({x, cy, w, h, fill, k = 1, op = 1}) =>
  k <= 0 ? null : <rect x={x} y={cy - (h * k) / 2} width={w} height={h * k} rx={Math.min(14, w / 2)} fill={fill} opacity={op} />;
export const PicTail: React.FC<PicProps> = ({t, S}) => {
  const [, , , , s5, s6] = S;
  const y1 = 470 + D; // 현장 줄 칸 위
  const y2 = 740 + D; // 송출 줄 칸 위
  const grow = (at: number) => (t < at ? 0 : tween(t, at, 0.22, 0, 1, 'power2.out'));
  const emptyOp = Math.min(tween(t, s5 + 4.2, 0.25, 0, 1), 1 - tween(t, s6 + 7.4, 0.3, 0, 1));
  const tile = tween(t, s6 + 6.9, 0.3, 0, 1, 'power2.out');
  const send = kf(t, 0.08, [[s6 + 7.3, 0.4, 0.75, 'power2.inOut']]);
  const revOn = pop(t, s6 + 0.1);
  const dlyOn = pop(t, s6 + 1.85);
  const group = tween(t, s6 + 4.8, 0.3, 0, 1);
  return (
    <g>
      <Lbl x={60} y={y1 - 22} text="현장의 귀" anchor="start" size={30} />
      <rect x={60} y={y1} width={900} height={180} rx={16} fill="#f1f2f4" />
      <Blob x={100} cy={y1 + 90} w={110} h={140} fill={INK} />
      {TAIL.map((h, i) => (
        <Blob key={i} x={240 + i * 110} cy={y1 + 90} w={80} h={h} fill={GRY} k={grow(s5 + 3.0 + 0.12 * i)} />
      ))}
      <Lbl x={510} y={y1 + 210} text="벽·천장에서 늦게 돌아온 소리(꼬리)" size={26} color={LBL} op={tween(t, s5 + 3.5, 0.3, 0, 1)} />
      <Lbl x={60} y={y2 - 22} text="송출" anchor="start" size={30} />
      <rect x={60} y={y2} width={900} height={180} rx={16} fill="#f1f2f4" />
      <Blob x={100} cy={y2 + 90} w={110} h={140} fill={GRN} k={grow(s5 + 3.5)} />
      {emptyOp > 0 ? <rect x={236} y={y2 + 16} width={520} height={148} rx={16} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="16 12" opacity={emptyOp} /> : null}
      {STRIPE.map((h, i) => (
        <Blob key={i} x={240 + i * 110} cy={y2 + 90} w={80} h={h} fill="url(#e10-st)" k={grow(s6 + 7.45 + 0.12 * i)} />
      ))}
      <Lbl x={956} y={y2 + 214} text="시간 →" size={26} color={LBL} anchor="end" />
      {tile > 0 ? (
        <g transform={`translate(0 ${y2 + 160}) scale(1 ${tile}) translate(0 ${-(y2 + 160)})`}>
          <g className="s1">
            <rect x={776} y={y2 + 20} width={172} height={140} rx={22} fill={INK} />
          </g>
          <Lbl x={862} y={y2 + 56} text="송출로" color="#fff" size={24} />
          <Lbl x={862} y={y2 + 86} text="보내는 양" color="#fff" size={24} />
          <rect x={796} y={y2 + 116} width={132} height={12} rx={6} fill="#555b64" />
          <rect x={796} y={y2 + 116} width={12 + send * 110} height={12} rx={6} fill={GRN} />
          <Cap cx={808 + send * 110} cy={y2 + 122} w={32} h={38} press={t >= s6 + 7.3 && t < s6 + 7.7} />
        </g>
      ) : null}

      {/* 리버브 = 울림: 덩어리 뒤로 촘촘히 이어지며 잦아드는 꼬리 */}
      {revOn > 0 ? (
        <g className="s2" transform={`translate(270 1175) scale(${revOn}) translate(-270 -1175)`}>
          <rect x={70} y={1090} width={400} height={170} rx={22} fill="#fff" stroke={INK} strokeWidth={3} />
          <Lbl x={270} y={1132} text="리버브 = 울림" size={30} />
          <Blob x={98} cy={1200} w={54} h={84} fill={INK} />
          {Array.from({length: 9}, (_, i) => (
            <Blob key={i} x={164 + i * 30} cy={1200} w={22} h={70 * Math.exp(-0.28 * i)} fill={GRY} k={grow(s6 + 0.4 + 0.07 * i)} />
          ))}
        </g>
      ) : null}
      {/* 딜레이 = 메아리: 같은 덩어리가 사이를 두고 옅어지며 되풀이된다 */}
      {dlyOn > 0 ? (
        <g className="s2" transform={`translate(710 1175) scale(${dlyOn}) translate(-710 -1175)`}>
          <rect x={510} y={1090} width={400} height={170} rx={22} fill="#fff" stroke={INK} strokeWidth={3} />
          <Lbl x={710} y={1132} text="딜레이 = 메아리" size={30} />
          {[1, 0.55, 0.3].map((o, i) => (
            <Blob key={i} x={540 + i * 120} cy={1200} w={54} h={84 * (1 - 0.18 * i)} fill={INK} op={o} k={i === 0 ? 1 : grow(s6 + 2.15 + 0.3 * (i - 1))} />
          ))}
        </g>
      ) : null}
      {group > 0 ? (
        <g opacity={group}>
          <rect x={56} y={1078} width={868} height={196} rx={26} fill="none" stroke={YEL} strokeWidth={6} strokeDasharray="22 14" />
        </g>
      ) : null}
      <KeyTag x={250} y={1026} k="공간계" text="공간을 만드는 이펙트" scale={t >= s6 + 4.8 ? pop(t, s6 + 4.8) : 0} />
    </g>
  );
};

// ---- 2D 송출 믹스(s8): 3D 믹서 자리에서 커진 창. 손잡이 셋(드럼, 기타, 리버브), 헤드폰 막대, 메인 미터 ----
const SEND_X0 = 232;
const SEND_RUN = 360;
export const PicSend: React.FC<PicProps> = ({t, S}) => {
  const s8 = S[7];
  const d = kf(t, 0.3, [[s8 + 1.5, 0.4, 0.8, 'power2.inOut']]);
  const gt = kf(t, 0.3, [[s8 + 2.05, 0.4, 0.8, 'power2.inOut']]);
  const rv = kf(t, 0.2, [[s8 + 2.9, 0.4, 0.7, 'power2.inOut']]);
  const hpG = 90 + 165 * ((d - 0.3) / 0.5) + 165 * ((gt - 0.3) / 0.5);
  const hpS = 102 * ((rv - 0.2) / 0.5);
  const ok = t >= s8 + 3.3;
  const rows: [string, number, number][] = [
    ['드럼', d, 640],
    ['기타', gt, 840],
    ['리버브', rv, 1040],
  ];
  // 손: 드럼 → 기타 → 리버브 손잡이를 차례로 민다
  const cx = (p: number) => SEND_X0 + 26 + p * SEND_RUN;
  const at: [number, number, number][] = [
    [s8 + 1.2, cx(0.3), 640],
    [s8 + 1.5, cx(0.3), 640],
    [s8 + 1.9, cx(0.8), 640],
    [s8 + 2.05, cx(0.3), 840],
    [s8 + 2.45, cx(0.8), 840],
    [s8 + 2.7, cx(0.2), 1040],
    [s8 + 2.9, cx(0.2), 1040],
    [s8 + 3.3, cx(0.7), 1040],
  ];
  let hx = at[0][1];
  let hy = at[0][2];
  for (let i = 1; i < at.length; i++) {
    if (t >= at[i - 1][0]) {
      const u = tween(t, at[i - 1][0], at[i][0] - at[i - 1][0], 0, 1, 'power2.inOut');
      hx = at[i - 1][1] + (at[i][1] - at[i - 1][1]) * u;
      hy = at[i - 1][2] + (at[i][2] - at[i - 1][2]) * u;
    }
  }
  const handOp = Math.min(tween(t, s8 + 1.0, 0.25, 0, 1), 1 - tween(t, s8 + 3.5, 0.25, 0, 1));
  const press = [
    [s8 + 1.5, s8 + 1.9],
    [s8 + 2.05, s8 + 2.45],
    [s8 + 2.9, s8 + 3.3],
  ].some(([a, b]) => t >= a && t < b);
  return (
    <g>
      <g className="s1">
        <rect x={60} y={450} width={600} height={800} rx={26} fill={INK} />
      </g>
      <rect x={70} y={458} width={580} height={10} rx={5} fill="#3a3f46" />
      <Lbl x={360} y={530} text="송출 믹스" color="#fff" size={34} />
      {rows.map(([n, p, y]) => (
        <g key={n}>
          <Lbl x={84} y={y + 10} text={n} color="#fff" size={30} anchor="start" />
          <rect x={SEND_X0} y={y - 7} width={SEND_RUN + 52} height={14} rx={7} fill="#555b64" />
          <rect x={SEND_X0} y={y - 7} width={26 + p * SEND_RUN} height={14} rx={7} fill={n === '리버브' ? 'url(#e10-st)' : GRN} />
          <Cap cx={cx(p)} cy={y} w={52} h={46} press={press && Math.abs(hx - cx(p)) < 6 && Math.abs(hy - y) < 6} />
        </g>
      ))}
      <Lbl x={750} y={484} text="헤드폰" size={28} />
      <Lbl x={900} y={484} text="메인" size={28} />
      <Meter x={710} y={500} w={80} h={700} segs={[[hpG, GRN], [hpS, 'st']]} rim={ok ? GRN : RED} rimW={5 + 4 * bump(t, s8 + 3.35, 0.35)} />
      <Meter x={860} y={500} w={80} h={700} segs={[[420, GRN]]} />
      <path d="M694 672 H806" stroke={INK} strokeWidth={4} strokeDasharray="14 10" />
      <Lbl x={760} y={1238} text="점선 = 현장 높이" size={24} color={LBL} />
      {handOp > 0 ? <Hand x={hx} y={hy + 6} press={press} op={handOp} /> : null}
      {pointer(t, [
        [s8 + 4.3, [846, 490, 108, 720]],
        [S[8], null],
      ])}
    </g>
  );
};

// 체크(정리, s9): 휴대폰 막대 옆
export const PhoneCheck: React.FC<PicProps> = ({t, S}) => <Check x={900} y={1040} r={26} scale={pop(t, S[8] + 3.4) * (1 - tween(t, S[9], 0.2, 0, 1))} />;
