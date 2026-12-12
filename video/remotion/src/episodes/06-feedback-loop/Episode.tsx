import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import gsap from 'gsap';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {tween, wipe} from '../../shared/motion';
import {Clip, Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import './episode.css';
import {ICONS} from './icons';

// 06 하울링(피드백). 기획: video/episodes/06-feedback-loop/script.md · storyboard.html
// 고리 그림(#loop)은 장면 밖에 하나 두고 시각 t의 식으로 그린다(판 높이·화살표 굵기·도는 점·번호).
// 타임라인(GSAP)은 먹색 쓸기, 판·알약이 뜨는 것, 뮤 반응만 맡는다. 한 속성은 한쪽만 움직인다

const A = 'episodes/06-feedback-loop/assets/';
export const SCRIPT: SceneSpec[] = [
  {id: 's1', voice: A + 'voice/s1.mp3'},
  {id: 's2', voice: A + 'voice/s2.mp3'},
  {id: 's3', voice: A + 'voice/s3.mp3', tone: A + 'tone/howl-1k.mp3', toneVolume: 0.22},
  {id: 's4', voice: A + 'voice/s4.mp3'},
  {id: 's5', voice: A + 'voice/s5.mp3'},
  {id: 's6', voice: A + 'voice/s6.mp3'},
  {id: 's7', voice: A + 'voice/s7.mp3'},
  {id: 's8', voice: A + 'voice/s8.mp3'},
  {id: 's9', length: 2.6},
];
// 장면 안 시각(초, 장면 시작부터). 나레이션 실측(무음 구간)으로 맞췄다
const C2 = 2.6; // s2 둘째 문장 「스피커에서 나온 소리가」
const LOOP2 = 5.3; // s2 「빙빙 돌면서」
const C3 = 5.2; // s3 둘째 문장 「이렇게 한 바퀴」
const ROW2 = 2.45; // s4 「게인을」
const ROW3 = 4.25; // s4 「켜 둔 마이크가」
const SLIDE5 = 2.8; // s5 슬라이더를 민다(1.2초)
const CUT5 = 5.0; // s5 「고리를 끊어요」
const FAN6 = 3.9; // s6 둘째 문장 「보컬 마이크는」
const BAD6 = 6.1; // s6 「마이크 머리가 스피커를」
const GOOD6 = 7.6; // s6 「향하지 않게」
const MUTE7 = [1.8, 2.3, 2.8]; // s7 「뮤트로 꺼요」
const C7 = 3.45; // s7 둘째 문장
const N8 = [1.2, 2.3, 3.7, 5.5]; // s8 번호 1~4

// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]. 시험음 앞뒤 0.3초에는 두지 않는다
const SFX: [string, number, number][] = [
  ['pop', 0, 0],
  ['whoosh', 3, 0],
  ['whoosh', 4, 0],
  ['click', 4, SLIDE5],
  ['ding', 4, CUT5 + 0.2],
  ['click', 6, MUTE7[0]],
  ['click', 6, MUTE7[1]],
  ['click', 6, MUTE7[2]],
  ['ding', 7, N8[3] + 0.2],
];

const INK = '#15171a';
const GREEN = '#0a7548';
const GREEN_HI = '#14c476';
const RED = '#f0443c';
const YELLOW = '#ffbe1a';
const GRAY = '#c9c9c9';
const FONT = 'Pretendard Variable,sans-serif';

// 자막: [장면 안 시각, 글]. 한 장면 안에서 나레이션 문장에 맞춰 바뀐다
const CAPS: [number, React.ReactNode][][] = [
  [[0, <>갑자기 <mark>삐-</mark> 소리가 나면<br />무엇부터 해야 할까요?</>]],
  [
    [0, <>이 소리가 <mark>하울링</mark><br />피드백이라고도 해요</>],
    [C2, <>스피커 소리가 마이크로<br /><mark>되돌아가 도는</mark> 소리</>],
  ],
  [
    [0, <>다시 키워져 나가고<br />또 마이크로 들어가요</>],
    [C3, <>한 바퀴 돌 때마다<br />소리가 <mark>더 커져요</mark></>],
  ],
  [
    [0, <>하울링이 쉽게 나는 때<br /><i>1</i>스피커가 <mark>마이크 쪽</mark></>],
    [ROW2, <>하울링이 쉽게 나는 때<br /><i>2</i><mark>게인</mark>을 많이 올림</>],
    [ROW3, <>하울링이 쉽게 나는 때<br /><i>3</i>켜 둔 <mark>마이크가 많음</mark></>],
  ],
  [[0, <>하울링이 나면 <mark>먼저</mark><br />보내는 양부터 줄여요</>]],
  [
    [0, <>소리가 멈추면<br />손잡이보다 <mark>자리</mark> 먼저</>],
    [BAD6, <>마이크 머리가 스피커를<br /><mark>향하지 않게</mark> 해요</>],
  ],
  [
    [0, <>쓰지 않는 마이크는<br /><mark>MUTE</mark>로 꺼요</>],
    [C7, <>켜 둔 마이크마다<br />되돌아갈 <mark>길</mark>이 늘어요</>],
  ],
  [[0, <>줄이기 → 자리 → 마이크<br /><mark>EQ</mark>는 맨 마지막</>]],
  [[0, <>뮤트 좀 풀어주세요<br />unmute_please_</>]],
];

// 고리 그림의 판 배치: 판 높이 H, 물건의 위·아래(판 안 좌표, 판은 960 폭)
type Lay = {H: number; top: number; bot: number};
const LA: Lay = {H: 600, top: 130, bot: 540}; // s1~s3
const LB: Lay = {H: 520, top: 120, bot: 470}; // s5: 아래에 조작부
const LC: Lay = {H: 400, top: 70, bot: 360}; // s6~s7: 아래에 확대 판·조작부
const LD: Lay = {H: 660, top: 130, bot: 560}; // s8: 아래에 딱지 줄
const mixLay = (a: Lay, b: Lay, p: number): Lay => ({H: a.H + (b.H - a.H) * p, top: a.top + (b.top - a.top) * p, bot: a.bot + (b.bot - a.bot) * p});
const MIC_X = 150;
const SPK_X = 800;
const MIX_X = 470;
const EXTRA_X = [140, 210, 280]; // s7에서 느는 마이크 셋

type P = [number, number];
const bez = (p0: P, c1: P, c2: P, p3: P, u: number): P => {
  const v = 1 - u;
  return [v * v * v * p0[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * p3[1]];
};
/** 꺾은선 위 비율 p(0~1)의 점 */
const along = (pts: P[], p: number): P => {
  const seg = pts.slice(1).map((b, i) => Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]));
  let d = (((p % 1) + 1) % 1) * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) return [pts[i][0] + ((pts[i + 1][0] - pts[i][0]) * d) / seg[i], pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * d) / seg[i]];
    d -= seg[i];
  }
  return pts[pts.length - 1];
};
/** 키프레임 [시각, 값]을 곧게 잇는다 */
const keys = (k: [number, number][], x: number) => {
  if (x <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (x <= k[i][0]) return k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * (x - k[i - 1][0])) / (k[i][0] - k[i - 1][0]);
  return k[k.length - 1][1];
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

const Mue: React.FC<{id: string; face: string; box: [number, number, number, number]}> = ({id, face, box}) => (
  <div id={id} className="mue" style={{left: box[0], top: box[1], width: box[2], height: box[3]}}>
    <svg viewBox="-6 0 212 200">
      <use href={`#mue-${face}`} />
    </svg>
  </div>
);

/** 화살표: 선 + 끝 세모. draw(0~1)로 그어지고, dash면 끊긴 길이다 */
const Arrow: React.FC<{d: string; tip: P; dir: P; color: string; w: number; draw?: number; dash?: boolean; opacity?: number}> = ({d, tip, dir, color, w, draw = 1, dash, opacity = 1}) => {
  const n = Math.hypot(dir[0], dir[1]) || 1;
  const [ux, uy] = [dir[0] / n, dir[1] / n];
  const s = 10 + w * 1.5;
  const head = `${tip[0] + ux * s},${tip[1] + uy * s} ${tip[0] - uy * s * 0.75},${tip[1] + ux * s * 0.75} ${tip[0] + uy * s * 0.75},${tip[1] - ux * s * 0.75}`;
  if (draw <= 0 || opacity <= 0) return null;
  return (
    <g opacity={opacity}>
      {dash ? <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray="6 26" /> : <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />}
      {draw >= 1 && !dash ? <polygon points={head} fill={color} /> : null}
    </g>
  );
};

/** 고리 그림 위 번호. 먹색 동그라미에 노란 숫자. last는 노란 점선 고리(맨 마지막), ghost는 아직 안 켜진 자리 */
const Badge: React.FC<{n: number; at: P; r: number; s: number; last?: boolean; ghost?: boolean}> = ({n, at, r, s, last, ghost}) =>
  s <= 0 ? null : (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${s})`}>
      {ghost ? <circle r={r * 0.7} fill="#fff" stroke="#8a8a8a" strokeWidth={3} strokeDasharray="8 7" /> : last ? <circle r={r - 4} fill="#fff" stroke={YELLOW} strokeWidth={9} strokeDasharray="16 9" /> : <circle r={r} fill={INK} />}
      <text y={ghost ? r * 0.24 : r * 0.42} textAnchor="middle" fontFamily={FONT} fontSize={ghost ? r * 0.7 : r * 1.2} fontWeight={800} fill={ghost ? '#8a8a8a' : last ? INK : YELLOW}>
        {n}
      </text>
    </g>
  );

/** 판 안 딱지(먹색 알약, 36px) */
const Tag: React.FC<{at: P; w: number; text: string; s: number}> = ({at, w, text, s}) =>
  s <= 0 ? null : (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${s})`}>
      <rect x={-w / 2} y={-30} width={w} height={60} rx={30} fill={INK} />
      <text y={13} textAnchor="middle" fontFamily={FONT} fontSize={36} fontWeight={700} fill="#fff">
        {text}
      </text>
    </g>
  );

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const S = scenes.map((s) => s.from / fps);
  const TONE = (scenes[2]?.toneFrom ?? 0) / fps;
  const si = Math.max(0, S.filter((s) => t >= s).length - 1); // 지금 장면
  const r = t - S[si]; // 장면 안 시각
  const pop = (at: number, sc = si) => (si === sc ? tween(t, S[sc] + at, 0.35, 0, 1, 'back.out(2.2)') : si > sc ? 1 : 0);
  const fade = (at: number, sc = si, dur = 0.3) => (si === sc ? tween(t, S[sc] + at, dur, 0, 1, 'power2.out') : si > sc ? 1 : 0);

  const scope = useGsapTimeline<HTMLDivElement>(
    ({timeline: tl}) => {
      const [, t2, t3, t4, t5, t6, t7, t8, t9] = S;
      const up = {opacity: 0, y: 40, duration: 0.4, ease: 'power3.out'};
      const hop = (id: string, at: number) => tl.to(id, {y: -26, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out'}, at);
      const swap = (a: string, b: string, at: number) => {
        tl.to(a, {autoAlpha: 0, duration: 0.12}, at);
        tl.fromTo(b, {autoAlpha: 0, scale: 0.7}, {autoAlpha: 1, scale: 1, transformOrigin: '50% 95%', duration: 0.4, ease: 'back.out(2.5)', immediateRender: false}, at);
      };
      gsap.set(['#mue3q', '#mue5j', '#mue8j'], {autoAlpha: 0});

      // 주제가 바뀌는 두 곳만 먹색 띠가 쓴다: s4(쉽게 나는 때), s5(났을 때 순서)
      wipe(tl, '#wipe', t4, INK);
      wipe(tl, '#wipe', t5, INK);

      // 1: 0초에 질문·판·뮤가 이미 있다 → 2.1 동심원에 뮤 움찔 → 4.2 알약 셋 → 5.1 물음표
      tl.to('#mue1', {rotation: -6, transformOrigin: '50% 95%', duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut'}, 0.3);
      hop('#mue1', 2.1);
      tl.from('#s1 .pill', {opacity: 0, y: 30, scale: 0.7, duration: 0.35, stagger: 0.25, ease: 'back.out(2)'}, 4.2);
      tl.from('#qm1', {opacity: 0, scale: 0, duration: 0.4, ease: 'back.out(3)'}, 5.1);

      // 2: 용어 판이 올라온다
      tl.from('#term', up, t2 + 0.1);
      hop('#mue2', t2 + C2);

      // 3: 막대 판 → 시험음에 뮤가 갸웃(빨간 불)
      tl.from('#bars', {opacity: 0, duration: 0.25}, t3);
      tl.from('#tonepill', {opacity: 0, scale: 0.6, duration: 0.3, ease: 'back.out(2)'}, TONE - 0.35);
      swap('#mue3', '#mue3q', TONE - 0.1);
      tl.to('#mue3q', {rotation: 6, transformOrigin: '50% 95%', duration: 0.15, yoyo: true, repeat: 7, ease: 'sine.inOut'}, TONE + 0.3);

      // 4: 세 줄 자리는 처음부터 있고 흰 판이 하나씩 채워진다
      tl.from('#row2', {opacity: 0, y: 30, duration: 0.35, ease: 'power3.out'}, t4 + ROW2);
      tl.from('#row3', {opacity: 0, y: 30, duration: 0.35, ease: 'power3.out'}, t4 + ROW3);

      // 5: 조작부가 펼쳐지고 → 고리가 끊기면 뮤가 웃는다
      tl.from('#ctl5', up, t5 + 0.5);
      swap('#mue5q', '#mue5j', t5 + CUT5);

      // 6: 확대 판
      tl.from('#zoom', up, t6 + 0.5);
      hop('#mue6', t6 + BAD6);

      // 7: MUTE 조작부
      tl.from('#ctl7', up, t7 + 0.5);
      hop('#mue7', t7 + C7);

      // 8: 번호 넷이 다 켜지면 질문 옆 체크, 뮤 웃음
      swap('#mue8', '#mue8j', t8 + N8[3]);
      tl.from('#chk', {opacity: 0, scale: 0, duration: 0.4, ease: 'back.out(3)'}, t8 + N8[3]);

      // 9: 제목을 걷고 뮤가 가운데
      tl.to('#title', {y: -40, autoAlpha: 0, duration: 0.3, ease: 'power2.in'}, t9);
      tl.from('#mue9', {scale: 0.8, y: 30, transformOrigin: '50% 95%', duration: 0.45, ease: 'back.out(2.5)', immediateRender: false}, t9);
    },
    {dependencies: [scenes]},
  );

  // ── 고리 그림: 모두 시각 t의 식 ──
  const L = si < 4 ? LA : si === 4 ? LB : si < 7 ? mixLay(LB, LC, tween(t, S[5], 0.5, 0, 1, 'power2.inOut')) : mixLay(LC, LD, tween(t, S[7], 0.5, 0, 1, 'power2.inOut'));
  const h = L.bot - L.top;
  const loopOn = si < 3 || (si >= 4 && si < 8);
  // s7: 마이크가 넷으로 는다(n 0→1), s8에서 다시 하나
  const n = si === 6 ? tween(t, S[6] + 0.5, 0.5, 0, 1, 'power2.out') : si === 7 ? tween(t, S[7], 0.4, 1, 0, 'power2.in') : 0;
  const micH = h - (h - 225) * n;
  const micCx = MIC_X - 80 * n;
  const micBox = (cx: number, hh: number) => ({x: cx - (hh * 110) / 410, y: L.bot - hh, w: (hh * 110) / 205, h: hh});
  const head = (cx: number, hh: number): P => [cx - (hh * 110) / 410 + (73 * hh) / 205 + 12, L.bot - hh + (27 * hh) / 205 - 14];
  const mic = micBox(micCx, micH);
  const spk = micBox(SPK_X, h);
  const mh = Math.min(170, h * 0.52);
  const mix = {x: MIX_X - (mh * 120) / 170, y: L.bot - mh, w: (mh * 240) / 170, h: mh};
  const yc = L.bot - mh * 0.42; // 선이 지나는 높이
  const P0: P = [spk.x + 16, L.top + 0.2 * h]; // 되돌아오는 소리가 떠나는 곳(스피커)
  const apex = Math.max(18, L.top - 95);
  const ret = (to: P, lift = 0): [P, P, P, P] => [P0, [P0[0] - 90, apex + lift], [to[0] + 110, apex + lift], to];
  const retD = (b: [P, P, P, P]) => `M${b[0]} C${b[1]} ${b[2]} ${b[3]}`;
  const R = ret(head(micCx, micH));
  const a1x: [number, number] = [micCx + 14 + (292 - micCx - 14) * n, mix.x - 10];
  const a2x: [number, number] = [mix.x + mix.w + 8, spk.x - 6];
  // 고리를 도는 점이 가는 길: 마이크 머리 → 선 → 믹서 → 스피커 → 공기를 건너 마이크로
  const route: P[] = [R[3], [micCx + 14, yc], [a2x[1] + 20, yc], P0, ...Array.from({length: 20}, (_, i) => bez(...R, (i + 1) / 20))];

  // 장면마다의 상태
  const slide = si === 4 ? tween(t, S[4] + SLIDE5, 1.2, 0, 1, 'power2.inOut') : 0; // s5 슬라이더(0 = 많이, 1 = 줄임)
  const cut5 = si === 4 && r >= CUT5;
  const laps3 = keys([[0.2, 0], [2.4, 1], [2.6, 1], [4.4, 2], [5.2, 2], [6.4, 3], [7.4, 4], [8.5, 6]], r);
  const grow3 = Math.floor(laps3) + clamp01(((laps3 % 1) - 0.2) / 0.15);
  let dot: {p: number; r: number} | null = null;
  if (si === 1 && r >= LOOP2) dot = {p: (r - LOOP2) / 2.2, r: 16};
  if (si === 2 && r >= 0.2 && r < 8.5) dot = {p: laps3, r: Math.min(44, 14 + 7 * grow3)};
  if (si === 4 && !cut5) dot = {p: r / 1.1, r: 22 - 10 * slide};
  const dotAt = dot ? along(route, dot.p) : null;

  // 되돌아오는 화살표: 굵기·색·끊김
  let rw = 8;
  let rColor = RED;
  let rDash = false;
  let rDraw = 1;
  if (si === 0) rDraw = 0;
  if (si === 1) rDraw = tween(t, S[1] + C2, 0.8, 0, 1, 'power2.inOut');
  if (si === 2) rw = 8 + 8 * clamp01((laps3 - 1.5) / 2.5);
  if (si === 4) [rw, rColor, rDash] = cut5 ? [7, GRAY, true] : [14 - 10 * slide, RED, false];
  if (si === 5) [rw, rColor, rDash] = r >= BAD6 && r < GOOD6 ? [15, RED, false] : [7, GRAY, true];
  if (si === 6 && r < 0.5) [rw, rColor, rDash] = [7, GRAY, true];
  const looping = (si === 1 && r >= LOOP2) || si === 2 || (si === 4 && !cut5);
  const fwdDraw = si === 0 ? 0 : si === 1 ? tween(t, S[1] + 1.2, 0.8, 0, 1, 'power2.inOut') : 1;
  const fwdW2 = si === 4 ? 8 - 5 * slide : 8;
  const mixerOn = si === 0 ? 0 : fade(0.1, 1);
  const muted = si === 6 ? MUTE7.filter((m) => r >= m).length : 0;
  const problem = (si === 0 && r >= 2.1) || (si === 2 && r >= C3) || (si === 4 && !cut5) || (si === 5 && r >= BAD6 && r < GOOD6);

  // 스피커에서 퍼지는 빨간 동심원: [시작 시각, 가장 큰 반지름, 굵기]
  const ringAt: [number, number, number][] = [];
  if (si === 0) [2.1, 2.4, 2.7, 3.5, 3.8].forEach((a) => ringAt.push([S[0] + a, 300, 8]));
  if (si === 2) [0, 0.45, 0.9].forEach((a, i) => ringAt.push([TONE + a, 150 + 70 * i, 8 + 5 * i]));
  if (si === 4 && !cut5) [0.4, 1.3, 2.2, 3.1, 4.0].forEach((a) => ringAt.push([S[4] + a, 200 - 110 * slide, 8]));
  const spkC: P = [SPK_X, spk.y + spk.h * 0.55];
  const beep = si === 0 ? 1 : si === 1 ? 1 - fade(0, 1) : si === 4 && !cut5 ? 0.9 : 0;
  const beepSize = si === 0 ? tween(t, S[0] + 2.1, 0.4, 96, 132, 'back.out(2)') : si === 4 ? 64 - 26 * slide : 96;
  const labelOn = si === 1 ? fade(C2 + 0.5, 1) : si === 2 || si === 7 ? 1 : si === 5 ? fade(0.5, 5) : 0;

  // 번호 자리(판 안 좌표)
  const B1: P = [MIX_X, mix.y - 22];
  const b2 = bez(...R, 0.8);
  const B2: P = si === 5 ? [b2[0] + 6, Math.max(b2[1], 64)] : b2;
  const B3: P = si === 6 ? [68, L.bot - 44] : [70, L.bot - 70];
  const B4: P = [(a2x[0] + a2x[1]) / 2 + 2, yc];
  const big = 56;

  // s6 확대 판
  const z = si === 5 ? r : 0;
  const zSpk = z < GOOD6 ? tween(t, S[5] + BAD6, 0.4, -160, 15, 'power3.out') : tween(t, S[5] + GOOD6, 0.7, 15, 492, 'power2.inOut');
  const zArc = z >= GOOD6 ? 110 * Math.sin(Math.PI * tween(t, S[5] + GOOD6, 0.7, 0, 1, 'power2.inOut')) : 0;
  const zBad = z >= BAD6 + 0.3 && z < GOOD6;
  const zGood = z >= GOOD6 + 0.7;
  const fan = tween(t, S[5] + FAN6, 0.45, 0, 1, 'back.out(1.6)');

  // 자막
  const capK = Math.max(0, CAPS[si].filter(([at]) => r >= at).length - 1);
  const capP = si === 0 ? 1 : tween(t, S[si] + CAPS[si][capK][0], 0.3, 0, 1, 'power2.out');

  return (
    <div className="ep aa e06" ref={scope}>
      <Defs icons={ICONS} />

      {/* 제목(A안): 라벨 점은 노랑, 문제 컷에서 빨강 */}
      <div id="title">
        <div className="lab">
          <span className="tdot" style={{background: problem ? RED : YELLOW}} />
          하울링(피드백)
        </div>
        <div className="q">
          <span className="u">삐-</span> 소리, 무엇부터 할까요?
          <svg id="chk" viewBox="0 0 52 52">
            <path d="M8 28 L21 41 L45 12" fill="none" stroke={YELLOW} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {/* 고리 그림: 장면 밖에 하나. s1~s3, s5~s8 */}
      <div id="loop" className="panel" style={{height: L.H, display: loopOn ? 'block' : 'none'}}>
        <svg width={960} height={L.H} viewBox={`0 0 960 ${L.H}`}>
          {/* 도는 동안 고리 전체가 빨갛게 비친다 */}
          {looping ? (
            <g opacity={0.22} stroke={RED} strokeWidth={26} strokeLinecap="round" fill="none">
              <path d={`M${a1x[0]} ${yc} H${a2x[1]}`} />
              <path d={retD(R)} />
            </g>
          ) : null}
          {ringAt.map(([at, max, w], i) =>
            t >= at && t < at + 1 ? <circle key={i} cx={spkC[0]} cy={spkC[1]} r={tween(t, at, 1, 30, max, 'power1.out')} fill="none" stroke={RED} strokeWidth={w} opacity={tween(t, at, 1, 0.7, 0)} /> : null,
          )}

          {/* s7: 안 쓰는 마이크 셋과 저마다의 되돌아오는 길 */}
          {n > 0
            ? EXTRA_X.map((cx, i) => {
                const b = micBox(cx, 225);
                const off = muted > i;
                const show = tween(t, S[6] + 0.6 + 0.18 * i, 0.3, 0, 1, 'back.out(2)') * (si === 6 ? 1 : n);
                return (
                  <g key={cx} opacity={show}>
                    <use href="#ico-stand" x={b.x} y={b.y} width={b.w} height={b.h} opacity={off ? 0.25 : 1} />
                    <Arrow d={retD(ret(head(cx, 225), 14 * (i + 1)))} tip={head(cx, 225)} dir={[-1, 1]} color={RED} w={6} opacity={off ? 0 : 1} />
                  </g>
                );
              })
            : null}

          <use href="#ico-stand" x={mic.x} y={mic.y} width={mic.w} height={mic.h} />
          <use href="#ico-spk" x={spk.x} y={spk.y} width={spk.w} height={spk.h} />
          <use href="#ico-mixer" x={mix.x} y={mix.y} width={mix.w} height={mix.h} opacity={mixerOn} />

          {/* 원래 가는 길(먹색): 마이크 → 믹서 → 스피커 */}
          <Arrow d={`M${a1x[0]} ${yc} H${a1x[1] - 22}`} tip={[a1x[1] - 22, yc]} dir={[1, 0]} color={INK} w={8} draw={fwdDraw} />
          <Arrow d={`M${a2x[0]} ${yc} H${a2x[1] - 14 - fwdW2}`} tip={[a2x[1] - 14 - fwdW2, yc]} dir={[1, 0]} color={INK} w={fwdW2} draw={fwdDraw} />
          {/* 되돌아오는 소리(빨강): 스피커 → 공기 → 마이크 */}
          <Arrow d={retD(R)} tip={R[3]} dir={[R[3][0] - R[2][0], R[3][1] - R[2][1]]} color={rColor} w={rw} draw={rDraw} dash={rDash} />
          {labelOn > 0 ? (
            <text x={(P0[0] + R[3][0]) / 2} y={apex + (P0[1] - apex) * 0.25 + (si === 7 ? 124 : 78)} textAnchor="middle" fontFamily={FONT} fontSize={34} fontWeight={800} fill={rDash ? '#8a8a8a' : RED} opacity={labelOn}>
              {rDash ? '끊긴 길' : '되돌아오는 소리'}
            </text>
          ) : null}
          {beep > 0 ? (
            <text x={470 + (si === 0 ? Math.sin(t * 38) * 3 : 0)} y={si === 4 ? 196 : 300} textAnchor="middle" fontFamily={FONT} fontSize={beepSize} fontWeight={900} fill={RED} opacity={beep}>
              삐-
            </text>
          ) : null}
          {dotAt && dot ? <circle cx={dotAt[0]} cy={dotAt[1]} r={dot.r} fill={RED} stroke="#fff" strokeWidth={4} /> : null}

          {/* 번호: s5~s7은 지금 손대는 곳에 큰 번호 하나, s8은 넷이 차례로 */}
          {si === 4 ? <Badge n={1} at={B1} r={big} s={pop(0.6)} /> : null}
          {si === 5 ? <Badge n={2} at={B2} r={50} s={pop(0.6)} /> : null}
          {si === 6 ? <Badge n={3} at={B3} r={50} s={pop(0.9)} /> : null}
          {si === 7 ? (
            <>
              {[B2, B3, B4].map((at, i) => (r < N8[i + 1] ? <Badge key={i} n={i + 2} at={at} r={50} s={fade(0.3)} ghost /> : null))}
              <Badge n={1} at={B1} r={50} s={pop(N8[0])} />
              <Badge n={2} at={B2} r={50} s={pop(N8[1])} />
              <Badge n={3} at={B3} r={50} s={pop(N8[2])} />
              <Badge n={4} at={B4} r={50} s={pop(N8[3])} last />
              <Tag at={[MIX_X, L.bot + 46]} w={210} text="보내는 양" s={pop(N8[0] + 0.15)} />
              <Tag at={[B2[0] + 126, B2[1] + 6]} w={130} text="자리" s={pop(N8[1] + 0.15)} />
              <Tag at={[176, L.bot + 46]} w={280} text="안 쓰는 마이크" s={pop(N8[2] + 0.15)} />
              <Tag at={[776, L.bot + 46]} w={300} text="EQ · 맨 마지막" s={pop(N8[3] + 0.15)} />
            </>
          ) : null}
        </svg>
      </div>

      {/* 1. 질문 */}
      <Clip scene={scenes[0]}>
        <section id="s1" className="sc">
          <div className="pill" style={{left: 60, top: 1090}}>줄이기?</div>
          <div className="pill" style={{left: 266, top: 1090}}>자리?</div>
          <div className="pill" style={{left: 432, top: 1090}}>EQ?</div>
          <div id="qm1" className="qm" style={{left: 560, top: 1030}}>?</div>
          <Mue id="mue1" face="question" box={[660, 1010, 280, 264]} />
        </section>
      </Clip>

      {/* 2. 개념: 용어 판 */}
      <Clip scene={scenes[1]}>
        <section id="s2" className="sc">
          <div id="term" className="abs ink">{r < LOOP2 ? <>하울링<small>(피드백)</small></> : <>도는 길 = <b>고리</b></>}</div>
          <Mue id="mue2" face="base" box={[720, 1050, 220, 208]} />
        </section>
      </Clip>

      {/* 3. 왜 커지나: 바퀴마다 막대 하나, 넷째가 빨간 칸에 닿는다 */}
      <Clip scene={scenes[2]}>
        <section id="s3" className="sc">
          <div id="bars" className="abs ink">
            <svg width={620} height={210} viewBox="0 0 620 210">
              <rect x={150} y={10} width={440} height={26} rx={8} fill={RED} opacity={0.3} />
              <text x={34} y={98} fontFamily={FONT} fontSize={30} fontWeight={700} fill={GRAY}>소리</text>
              <text x={34} y={136} fontFamily={FONT} fontSize={30} fontWeight={700} fill={GRAY}>크기</text>
              {[42, 76, 114, 156].map((bh, i) => {
                const g = si === 2 ? tween(t, S[2] + [2.4, 4.4, 6.4, 7.4][i], 0.35, 0, 1, 'back.out(1.8)') : 0;
                return (
                  <g key={i}>
                    <rect x={170 + i * 108} y={168 - bh * g} width={72} height={bh * g} rx={10} fill={i === 3 ? RED : '#fff'} />
                    <text x={206 + i * 108} y={200} textAnchor="middle" fontFamily={FONT} fontSize={28} fontWeight={700} fill={g > 0 ? '#fff' : '#6b7078'}>{i + 1}바퀴</text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div id="tonepill" className="tpill">시험음 · 세 계단으로 커져요</div>
          <Mue id="mue3" face="base" box={[720, 1050, 220, 208]} />
          <Mue id="mue3q" face="question" box={[690, 1020, 250, 236]} />
        </section>
      </Clip>

      {/* 4. 쉽게 나는 때 셋: 자리는 처음부터, 흰 판이 하나씩 */}
      <Clip scene={scenes[3]}>
        <section id="s4" className="sc">
          {[410, 700, 990].map((top) => (
            <div key={top} className="slot" style={{top}} />
          ))}
          <div id="row1" className="row panel" style={{top: 410}}>
            <svg width={300} height={210} viewBox="0 0 300 210">
              <use href="#ico-stand" x={4} y={8} width={104} height={194} />
              <use href="#ico-spk" x={192} y={8} width={104} height={194} />
              <Arrow d="M186 58 H122" tip={[122, 58]} dir={[-1, 0]} color={RED} w={8} draw={si === 3 ? tween(t, S[3] + 0.8, 0.5, 0, 1, 'power2.out') : 0} />
            </svg>
            <div className="txt"><i>1</i><span>스피커가 마이크 쪽을 향한다<small>앞에 있거나 가깝다</small></span></div>
          </div>
          <div id="row2" className="row panel" style={{top: 700}}>
            <svg width={300} height={210} viewBox="0 0 300 210">
              <g transform="translate(150 0) scale(-1 1)"><use href="#ico-vmic" x={0} y={14} width={150} height={50} /></g>
              <path d="M160 39 H218" stroke="#8a8a8a" strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" />
              <circle cx={258} cy={40} r={30} fill="#f6f6f6" stroke={INK} strokeWidth={5} />
              <path d="M240 48 Q250 56 258 48" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
              <text x={6} y={128} fontFamily={FONT} fontSize={32} fontWeight={900} fill={INK}>GAIN</text>
              <circle cx={274} cy={116} r={13} fill={si === 3 && r >= ROW2 + 1.0 ? RED : '#dcdcd8'} />
              <rect x={10} y={162} width={270} height={14} rx={7} fill="#dcdcd8" />
              <rect x={10} y={162} width={si === 3 ? tween(t, S[3] + ROW2 + 0.5, 0.6, 100, 262, 'power2.inOut') : 100} height={14} rx={7} fill={INK} />
              <circle cx={si === 3 ? tween(t, S[3] + ROW2 + 0.5, 0.6, 110, 272, 'power2.inOut') : 110} cy={169} r={22} fill="#fff" stroke={INK} strokeWidth={7} />
            </svg>
            <div className="txt"><i>2</i><span>게인(들어오는 크기)을 많이 올렸다</span></div>
          </div>
          <div id="row3" className="row panel" style={{top: 990}}>
            <svg width={300} height={210} viewBox="0 0 300 210">
              {[0, 1, 2, 3].map((i) => {
                const a = si === 3 ? tween(t, S[3] + ROW3 + 0.5 + 0.22 * i, 0.3, 0, 1, 'power2.out') : 0;
                return (
                  <g key={i}>
                    <use href="#ico-stand" x={-6 + i * 72} y={46} width={86} height={160} opacity={0.35 + 0.65 * a} />
                    <Arrow d={`M${82 + i * 72} 8 L${66 + i * 72} 34`} tip={[66 + i * 72, 34]} dir={[-16, 26]} color={RED} w={6} opacity={a} />
                  </g>
                );
              })}
            </svg>
            <div className="txt"><i>3</i><span>켜 둔 마이크가 많다</span></div>
          </div>
        </section>
      </Clip>

      {/* 5. 순서 1: 모니터로 보내는 양(AUX 센드)을 줄인다 */}
      <Clip scene={scenes[4]}>
        <section id="s5" className="sc">
          <div id="ctl5" className="abs ink ctl" style={{top: 960, width: 620, height: 310}}>
            <div className="cbadge">1</div>
            <div className="ctitle">모니터로 보내는 양<small>AUX 센드</small></div>
            <div className="lamp" style={{background: cut5 ? GREEN_HI : RED}} />
            <div className="track">
              <div className="fill" style={{width: 500 - 400 * slide, background: cut5 ? GREEN_HI : RED}} />
              <div className="thumb" style={{left: 500 - 400 * slide - 30}} />
            </div>
            <div className="ends"><span>적게</span><span>많이</span></div>
            <svg className="finger" style={{left: 60 + 500 - 400 * slide - 30, top: 196, opacity: r >= SLIDE5 - 0.4 && r < SLIDE5 + 1.6 ? 1 : 0}} viewBox="0 0 60 90">
              <use href="#ico-finger" />
            </svg>
          </div>
          <Mue id="mue5q" face="question" box={[720, 1040, 220, 208]} />
          <Mue id="mue5j" face="joy" box={[720, 1040, 220, 208]} />
        </section>
      </Clip>

      {/* 6. 순서 2: 자리. 번호 2 자리를 크게 본다 */}
      <Clip scene={scenes[5]}>
        <section id="s6" className="sc">
          <div id="zoom" className="abs panel" style={{left: 60, top: 840, width: 640, height: 430}}>
            <svg width={640} height={430} viewBox="0 0 640 430">
              {/* 마이크 머리 앞으로 펼쳐지는 초록 부채꼴 = 잘 받는 쪽 */}
              <g transform={`translate(236 262) scale(${fan})`} opacity={fan > 0 ? 1 : 0}>
                <path d="M0 0 L-134 -150 A201 201 0 0 0 -134 150 Z" fill={GREEN_HI} fillOpacity={0.22} stroke={GREEN} strokeWidth={4} strokeLinejoin="round" />
              </g>
              <use href="#ico-spk" x={zSpk} y={150 - zArc} width={132} height={246} />
              <use href="#ico-vmic" x={236} y={222} width={240} height={80} />
              <Arrow d="M150 262 H206" tip={[206, 262]} dir={[1, 0]} color={RED} w={10} opacity={zBad ? 1 : 0} />
              <g transform="translate(356 158)">
                {zBad ? (
                  <>
                    <circle r={36} fill={RED} />
                    <path d="M-14 -14 L14 14 M14 -14 L-14 14" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
                  </>
                ) : zGood ? (
                  <>
                    <circle r={36} fill={GREEN_HI} />
                    <path d="M-16 0 L-5 12 L16 -11" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
                  </>
                ) : null}
              </g>
            </svg>
            <div className="zbadge">2</div>
            <div className="ztag" style={{left: 104, opacity: tween(t, S[5] + FAN6 + 0.3, 0.3, 0, 1)}}>앞: 잘 받는다</div>
            <div className="ztag" style={{left: 400, opacity: tween(t, S[5] + FAN6 + 0.8, 0.3, 0, 1)}}>뒤: 덜 받는다</div>
          </div>
          <Mue id="mue6" face="base" box={[730, 1050, 210, 198]} />
        </section>
      </Clip>

      {/* 7. 순서 3: 안 쓰는 마이크는 MUTE */}
      <Clip scene={scenes[6]}>
        <section id="s7" className="sc">
          <div id="ctl7" className="abs ink ctl" style={{top: 840, width: 640, height: 430}}>
            <div className="cbadge">3</div>
            <div className="ctitle">채널 MUTE<small>안 쓰는 마이크 2 · 3 · 4</small></div>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="ch" style={{left: 44 + i * 142}}>
                <span>{i + 1}</span>
                <div className="mute" style={{background: i > 0 && muted >= i ? RED : '#3a3d42'}}>MUTE</div>
              </div>
            ))}
            <div className="paths">{r < C7 ? <>되돌아갈 길 <b>{4 - muted}개</b></> : <>길 4개 → <b>1개</b></>}</div>
            <svg className="finger" style={{left: 44 + (r < MUTE7[1] - 0.2 ? 1 : r < MUTE7[2] - 0.2 ? 2 : 3) * 142 + 34, top: 262, opacity: r >= MUTE7[0] - 0.4 && r < MUTE7[2] + 0.4 ? 1 : 0}} viewBox="0 0 60 90">
              <use href="#ico-finger" />
            </svg>
          </div>
          <Mue id="mue7" face="base" box={[730, 1050, 210, 198]} />
        </section>
      </Clip>

      {/* 8. 정리: 번호와 딱지는 고리 그림 안에 있다 */}
      <Clip scene={scenes[7]}>
        <section id="s8" className="sc">
          <Mue id="mue8" face="base" box={[740, 1090, 190, 179]} />
          <Mue id="mue8j" face="joy" box={[740, 1090, 190, 179]} />
        </section>
      </Clip>

      {/* 9. 끝 화면: 뮤와 계정 이름만(사이트 주소 없음) */}
      <Clip scene={scenes[8]}>
        <section id="s9" className="sc">
          <Mue id="mue9" face="base" box={[340, 620, 400, 377]} />
        </section>
      </Clip>

      {/* 자막 */}
      <div className="caption" style={{opacity: capP, transform: `translateY(${24 * (1 - capP)}px)`}}>
        {CAPS[si][capK][1]}
      </div>

      <div id="wipe" className="wipe" />

      {/* 소리 */}
      <Voices scenes={scenes} />
      {SFX.map(([name, scene, at], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${name}.mp3`)} from={scenes[scene].from + Math.round(at * fps)} />
      ))}
    </div>
  );
};
