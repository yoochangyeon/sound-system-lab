import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {camAt, camXf, tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {Badge, Check, Finger, Speaker, Stand, Tag, fade, kf, life, pop} from '../15-phantom-power-48v/Draw';
import {VocalMic} from '../20-reverb-pre-delay/Draw';
import {Bar, Bead, Burst, Fader, GRN, ICONS, INK, Knob, LBL, Label, Mixer, RED, Seat, Singer, Wedge, YEL, ptsStr, walk} from './Draw';
import './episode.css';

// 21 Gain은 리허설 때만 건드려주세요(2026-12-15 제목 고침, 옛 제목 「모니터는 두고 메인만 키우는 법」). 기획서 · 스토리보드: video/episodes/21-rehearsal-gain/
// 그림 둘: A 채널 길(마이크 → 「믹서 안」의 맨 앞 게인 → 갈림 점 → 위 갈래: 페이더 · 메인 막대 · 메인 스피커 / 아래 갈래: 모니터 막대 · 무대 모니터, s8에만 AUX 샌드),
// B 무대와 방송실(s2). A의 「믹서 안」 칸과 B의 방송실 믹서가 같은 자리에서 작아지고 커지며 잇는다.
// 막대의 굵은 점선 = 리허설에서 맞춰 둔 자리(편 내내 같은 뜻). 막대 색: 초록 = 맞음, 노랑 = 벗어남, 빨강 = 바뀌어서 문제.
// 모든 값은 시각 t의 식이다. 장면 안 시각은 나레이션 받아쓰기의 낱말 시각(+0.25초 앞 여백)에 맞췄다.
// 같은 조작은 같게: s1 · s5 게인 돌리기(+40°, 0.3초, 두 막대 60px), s4 · s7 페이더 밀기(0.65초).

const A = 'episodes/21-rehearsal-gain/assets/';
// 고침 6: s1은 질문부터 말한다. 받은 소리에서 쉼표 뒤 0.07초를 줄이고 1.06배로 당겨, 앞 여백 0.25초 대신 0.067초(2프레임)에 직접 튼다.
// s1 낱말 시각(장면 시작부터): 게인만 0.07 · 살짝 0.82 · 올렸는데 1.13~2.03 · 왜 2.12 · 무대 2.49 · 모니터까지 2.72~3.25 · 커졌을까요 3.32~4.23
const S1_VOICE_AT = 2; // 프레임
export const SCRIPT: SceneSpec[] = [
  {id: 's1', length: 4.6},
  {id: 's2', voice: A + 'voice/s2.mp3'},
  {id: 's3', voice: A + 'voice/s3.mp3'},
  {id: 's4', voice: A + 'voice/s4.mp3'},
  {id: 's5', voice: A + 'voice/s5.mp3'},
  {id: 's6', voice: A + 'voice/s6.mp3'},
  {id: 's7', voice: A + 'voice/s7.mp3'},
  {id: 's8', voice: A + 'voice/s8.mp3'},
  {id: 's9', voice: A + 'voice/s9.mp3', length: 5.0},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초, 크기]
// 고침 5(첫 3초): 톡 0.0(제목) · 딸깍 0.4 · 휙(s2 A → B)을 빼고 딸깍 0.1(게인) · 톡 0.7(말풍선)
const SFX: [string, number, number, number?][] = [
  ['click', 0, 0.1],
  ['pop', 0, 0.7],
  ['pop', 0, 3.35], // 「커졌을까요?」 노란 ?
  ['whoosh', 2, 0.0],
  ['click', 3, 6.6],
  ['click', 4, 4.3],
  ['click', 5, 6.0],
  ['click', 6, 5.45],
  ['ding', 6, 6.15, 0.6],
  ['ding', 7, 8.45], // 「흔들리지 않아요」가 끝난 뒤
  ['pop', 8, 0.3],
];

// ── 그림 A 좌표 ──
const GX = 340, GY = 860, GR = 52; // 게인
const SPX = 480; // 갈림 점 x(y = GY)
const MY = 600, MON_Y = 1160; // 위 갈래(메인) · 아래 갈래(모니터)
const FX = 590; // 페이더 홈 x
const BX = 680; // 막대 x
const MAIN = {top: 470, bot: 740, mark: 560, over: 500};
const MON = {top: 1000, bot: 1250, mark: 1090, over: 1030};
const ZONE = {x: 250, y: 430, w: 530, h: 820};
// ── 그림 B 좌표 ──
const MX = {x: 410, y: 1165, w: 260, h: 90};
const SEATS = [150, 226, 302, 378, 454, 626, 702, 778, 854, 930];

const bump = (t: number, at: number, dur = 0.5) => (t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur));
/** 점 cs를 cd로 옮기며 k배(그림이 그 자리에서 커지거나 줄며 다음 그림으로 넘어갈 때) */
const lay = (cs: [number, number], cd: [number, number], k: number, u: number) => {
  const kk = 1 + (k - 1) * u;
  const cx = cs[0] + (cd[0] - cs[0]) * u, cy = cs[1] + (cd[1] - cs[1]) * u;
  return `translate(${(cx - cs[0] * kk).toFixed(2)} ${(cy - cs[1] * kk).toFixed(2)}) scale(${kk.toFixed(4)})`;
};
function pick<T>(t: number, list: [number, T][]): [number, T | null] {
  let cur: [number, T | null] = [0, null];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}
const cap = (a: React.ReactNode, b: React.ReactNode) => (
  <>
    <span>{a}</span>
    <span>{b}</span>
  </>
);
const M: React.FC<{children: React.ReactNode}> = ({children}) => <mark>{children}</mark>;
const uOp = (u: number) => (u > 0 && u < 1 ? 1 : 0);

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ready = scenes.length === SCRIPT.length;
  // 타임라인은 비워 둔다: 이 편은 모든 움직임을 t의 식으로 계산한다
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e21" ref={scope} />;
  const [S1, S2, S3, S4, S5, S6, S7, S8, S9] = scenes.map((s) => s.from / fps);

  // ── 카메라: [시작, 길이, 배율, 축 x, 축 y]. 축마다 이름표 · 딱지가 다 들어오거나 다 나가는지 보고 골랐다 ──
  const cam = camAt(t, [
    [S1 + 2.35, 0.5, 1.15, 440, 420], // 「무대 모니터까지」: 말풍선을 1.6초 읽힌 뒤 노래하는 사람 · 무대 모니터로
    [S2, 0.5, 1],
    [S2 + 3.0, 0.5, 1.15, 200, 900], // 메인 스피커 · 앉은 사람들
    [S2 + 5.6, 0.5, 1.2, 330, 650], // 노래하는 사람 · 무대 모니터
    [S2 + 8.2, 0.45, 1],
    [S3 + 3.0, 0.5, 1.22, 150, 860], // 마이크 · 게인
    [S3 + 5.7, 0.5, 1],
    [S4 + 0.9, 0.5, 1.15, 620, 470], // 위 갈래(페이더)
    [S4 + 2.8, 0.5, 1.15, 480, 980], // 갈림 점 · 아래 갈래 뿌리
    [S4 + 5.8, 0.5, 1],
    [S4 + 8.0, 0.5, 1.2, 850, 1150], // 모니터 「그대로」
    [S5 + 0.6, 0.5, 1.2, 410, 860], // 게인 · 갈림 점
    [S5 + 3.2, 0.5, 1],
    [S5 + 5.6, 0.5, 1.1, 1000, 860], // 두 막대
    [S6, 0.5, 1],
    [S6 + 2.9, 0.5, 1.22, 150, 860], // 마이크 · 게인
    [S6 + 5.4, 0.5, 1],
    [S7 + 1.8, 0.5, 1.15, 760, 470], // 위 갈래(메인 막대)
    [S7 + 3.8, 0.5, 1],
    [S8 + 4.0, 0.5, 1.2, 300, 860], // 번호 1 · 게인
    [S8 + 5.9, 0.5, 1],
  ]);
  const nameOp = Math.max(0, Math.min(1, (1.06 - cam.k) / 0.05));

  // ── A의 값 ──
  const gainV = kf(t, 50, [
    [S1 + 0.4, 0.3, 65],
    [S2 + 0.6, 0.01, 50],
    [S5 + 4.3, 0.3, 65],
    [S6 + 0.5, 0.4, 40],
    [S6 + 6.0, 0.4, 50],
  ]);
  const mainLv = kf(t, MAIN.mark, [
    [S1 + 0.55, 0.5, MAIN.over, 'power2.out'],
    [S2 + 0.6, 0.01, MAIN.bot],
    [S4 + 0.5, 0.6, MAIN.mark, 'power2.out'],
    [S4 + 6.65, 0.6, MAIN.over, 'power2.out'],
    [S5 + 0.05, 0.5, MAIN.mark],
    [S5 + 4.45, 0.5, MAIN.over, 'power2.out'],
    [S6 + 0.5, 0.4, MAIN.bot],
    [S7 + 0.3, 0.5, MAIN.mark, 'power2.out'],
    [S7 + 5.5, 0.6, MAIN.mark - 20, 'power2.out'], // 메인 막대는 저절로 내려가지 않는다: 페이더를 올리면 점선을 조금 넘는다
  ]);
  const monLv = kf(t, MON.mark, [
    [S1 + 0.55, 0.5, MON.over, 'power2.out'],
    [S2 + 0.6, 0.01, MON.bot],
    [S4 + 0.5, 0.6, MON.mark, 'power2.out'],
    [S5 + 4.45, 0.5, MON.over, 'power2.out'],
    [S6 + 0.5, 0.4, MON.bot],
    [S7 + 0.9, 0.5, MON.mark, 'power2.out'],
  ]);
  const inW = (a: number, b: number) => t >= a && t < b;
  const mainC = inW(S5 + 5.6, S6 + 0.6) ? RED : inW(S1 + 0.8, S2) || inW(S4 + 6.9, S5 + 0.3) || inW(S5 + 4.7, S5 + 5.6) ? YEL : GRN;
  const monC = inW(S1 + 2.9, S2) || inW(S5 + 5.6, S6 + 0.6) ? RED : inW(S1 + 0.8, S1 + 2.9) || inW(S5 + 4.7, S5 + 5.6) ? YEL : GRN;
  const marksOp = t < S6 + 0.5 ? 1 : t < S7 ? tween(t, S6 + 0.5, 0.3, 1, 0) : tween(t, S7 + 0.1, 0.3, 0, 1);
  const markLbl = Math.max(t < S1 + 2.1 ? 1 : tween(t, S1 + 2.1, 0.2, 1, 0), fade(t, S3 + 0.5, S4 + 0.2, 0.3));
  const fIn = t < S4 + 0.2 ? 0 : Math.min(1, pop(t, S4 + 0.2));
  const fCap = kf(t, 650, [
    [S4 + 6.6, 0.65, 560],
    [S5 + 0.05, 0.5, 650],
    [S7 + 5.45, 0.65, 600],
  ]);
  const fGhost = inW(S4 + 7.0, S5) || inW(S7 + 5.8, S8) ? 650 : undefined;
  const aIn = t < S8 + 0.2 ? 0 : Math.min(1, pop(t, S8 + 0.2));
  const gRing = Math.max(fade(t, S3 + 1.0, S3 + 5.7, 0.25), fade(t, S5 + 1.0, S5 + 3.3, 0.25));
  const sRing = fade(t, S5 + 1.0, S5 + 3.3, 0.25);
  const rootBox = fade(t, S4 + 3.3, S4 + 5.9, 0.25);
  // 손가락: 게인은 아래에서 손잡이 아래쪽 가장자리를 잡고 돌린다(시계 방향이면 왼쪽으로 간다), 페이더는 손잡이 아래를 밀어 올린다
  const gFingerOp = Math.max(t < S1 + 1.8 ? 1 : tween(t, S1 + 1.8, 0.25, 1, 0), fade(t, S5 + 3.8, S5 + 5.5, 0.25), fade(t, S6 + 5.6, S6 + 6.9, 0.25));
  const gPress = inW(S1 + 0.35, S1 + 0.75) || inW(S5 + 4.25, S5 + 4.65) || inW(S6 + 5.95, S6 + 6.45);
  const fFingerOp = Math.max(fade(t, S4 + 6.15, S4 + 7.9, 0.25), fade(t, S7 + 5.0, S7 + 6.8, 0.25));
  const fPress = inW(S4 + 6.55, S4 + 7.3) || inW(S7 + 5.4, S7 + 6.15);
  // 구슬
  const b1 = tween(t, S3 + 3.7, 0.6, 0, 1, 'power1.inOut'); // 마이크 → 게인(작은 신호)
  const b2 = tween(t, S3 + 4.5, 0.6, 0, 1, 'power1.inOut'); // 게인 → 갈림 점(커진 신호)
  const b3 = tween(t, S3 + 6.7, 0.7, 0, 1, 'power1.inOut'); // 위 갈래
  const b4 = tween(t, S3 + 7.8, 0.7, 0, 1, 'power1.inOut'); // 아래 갈래
  const b6a = tween(t, S6 + 3.7, 0.6, 0, 1, 'power1.inOut');
  const b6b = tween(t, S6 + 4.4, 0.6, 0, 1, 'power1.inOut');
  const upW = walk([[SPX, GY], [SPX, MY], [BX, MY]], b3);
  const dnW = walk([[SPX, GY], [SPX, MON_Y], [BX, MON_Y]], b4);
  const b2Op = t >= S3 + 4.5 && t < S3 + 6.7 ? 1 : 0;
  const b4In = t >= S3 + 7.55 && t < S3 + 7.8 ? pop(t, S3 + 7.55) : uOp(b4);
  // 노란 빛(정리): 게인에서 위 갈래, 이어 아래 갈래
  const sw1 = tween(t, S8 + 6.4, 0.8, 0, 1, 'power1.inOut');
  const sw2 = tween(t, S8 + 7.2, 0.7, 0, 1, 'power1.inOut');
  const sweepOp = t < S9 ? 1 : 0;
  const swUp = walk([[GX, GY], [SPX, GY], [SPX, MY], [790, MY]], sw1);
  const swDn = walk([[SPX, GY], [SPX, MON_Y], [780, MON_Y]], sw2);
  // 터지는 곳(소리가 나는 물건만)
  const spkAt = [S1 + 1.0, S4 + 7.25, S5 + 4.95, S7 + 6.1];
  const monAt = [S1 + 1.0, S5 + 4.95];
  const burstU = (list: number[]) => list.map((a) => (t - a) / 0.6).find((u) => u > 0 && u < 1) ?? 0;
  const spkBump = Math.max(...spkAt.map((a) => bump(t, a, 0.45)));
  const checks = [life(t, S7 + 0.85, S7 + 2.3), life(t, S7 + 1.45, S7 + 2.3)];
  const aTags: [string, number, number, 'ink' | 'green' | 'red' | 'yellow', number, number][] = [
    ['작은 신호를 키워요', 110, 1095, 'ink', S3 + 4.4, S3 + 5.7],
    ['게인 뒤에서 나뉘어요', 520, 770, 'ink', S3 + 8.1, S4],
    ['페이더 앞에서 갈라져요', 498, 900, 'ink', S4 + 3.4, S4 + 5.9],
    ['프리 페이더', 250, 960, 'green', S4 + 4.6, S4 + 5.9],
    ['모니터는 그대로예요', 250, 1185, 'green', S4 + 8.4, S5 + 0.6],
    ['나뉘기 전에 있어요', 500, 905, 'ink', S5 + 1.3, S5 + 3.3],
    ['함께 커져요', 500, 905, 'red', S5 + 6.15, S6 + 0.5],
    ['리허설 맨 처음에 정해요', 500, 905, 'ink', S6 + 1.6, S6 + 2.9],
    ['한 사람씩 가장 크게 불러요', 110, 1095, 'ink', S6 + 3.4, S6 + 5.4],
    ['메인 스피커 소리만 작아요', 470, 770, 'ink', S7 + 2.2, S7 + 3.3],
    ['앉은 자리에선 작아요', 560, 770, 'yellow', S7 + 3.3, S7 + 5.6],
    ['게인은 그대로 둬요', 110, 1190, 'ink', S7 + 4.0, S7 + 6.2],
    ['모니터는 그대로예요', 250, 1185, 'green', S7 + 6.3, S8],
    ['모니터로 보내는 양이에요', 250, 1210, 'ink', S8 + 2.75, S8 + 3.95],
    ['게인부터 정해요', 110, 1120, 'ink', S8 + 4.5, S8 + 6.0],
    ['흔들리지 않아요', 500, 905, 'green', S8 + 7.5, S9 + 0.4],
  ];
  const badges = [pop(t, S6 + 1.0) * (t < S6 + 1.0 ? 0 : 1), t >= S8 + 1.2 ? pop(t, S8 + 1.2) : 0, t >= S8 + 1.95 ? pop(t, S8 + 1.95) : 0, t >= S8 + 2.65 ? pop(t, S8 + 2.65) : 0];
  const b1Show = t >= S6 + 1.0 && t < S7 ? badges[0] : t >= S8 + 1.2 ? badges[1] : 0;
  const gCheck = life(t, S6 + 6.55, S7);

  const sig = '#a3a9b0';
  const Apic = (
    <g>
      {/* 「믹서 안」 칸 */}
      <rect x={ZONE.x} y={ZONE.y} width={ZONE.w} height={ZONE.h} rx={30} fill="#eef0f2" stroke="#d3d7dc" strokeWidth={3} />
      {nameOp > 0 ? (
        <text x={ZONE.x + 26} y={ZONE.y + 40} fontSize={28} fontWeight={700} fill={LBL} opacity={nameOp}>
          믹서 안
        </text>
      ) : null}
      {/* 신호 선(판에 그려진 것이라 그늘 없음) */}
      <g stroke={sig} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M200 ${GY} H${SPX} M${SPX} ${MY} V${MON_Y} M${SPX} ${MY} H790 M${SPX} ${MON_Y} H780`} />
      </g>
      {/* 노란 빛(정리) */}
      {sw1 > 0 ? <polyline points={ptsStr(swUp.done)} fill="none" stroke={YEL} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={sweepOp} /> : null}
      {sw2 > 0 ? <polyline points={ptsStr(swDn.done)} fill="none" stroke={YEL} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={sweepOp} /> : null}
      {rootBox > 0 ? <rect x={SPX - 26} y={GY + 14} width={52} height={MON_Y - GY + 12} rx={22} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="16 10" opacity={rootBox} /> : null}
      <circle cx={SPX} cy={GY} r={15} fill={INK} />
      {sRing > 0 ? <circle cx={SPX} cy={GY} r={34} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="14 10" opacity={sRing} /> : null}
      {/* 마이크 스탠드 */}
      <Stand x={190} top={830} bot={1000} />
      <VocalMic x={125} y={720} sc={0.8} />
      <Label x={125} y={650} s="마이크" cam={cam} />
      {/* 게인 */}
      <Knob cx={GX} cy={GY} r={GR} v={gainV} press={gPress} ring={gRing} />
      <Label x={GX} y={772} s="게인" cam={cam} size={32} />
      {/* 페이더(s4부터) */}
      {fIn > 0 ? (
        <g opacity={Math.min(1, fIn)} transform={`translate(${FX} 600) scale(1 ${fIn}) translate(${-FX} -600)`}>
          <Fader x={FX} top={470} bot={730} y={fCap} press={fPress} ghost={fGhost} />
        </g>
      ) : null}
      {fIn > 0 ? <Label x={FX} y={455} s="페이더" cam={cam} op={Math.min(1, fIn)} /> : null}
      {/* AUX 샌드(s8만) */}
      {aIn > 0 ? (
        <g opacity={Math.min(1, aIn)} transform={`translate(${FX} ${MON_Y}) scale(${aIn}) translate(${-FX} ${-MON_Y})`}>
          <Knob cx={FX} cy={MON_Y} r={36} v={55} />
        </g>
      ) : null}
      {aIn > 0 ? <Label x={602} y={1090} s="AUX 샌드" cam={cam} size={28} op={Math.min(1, aIn)} /> : null}
      {/* 막대 둘 + 맞춘 자리 */}
      <Bar x={BX} top={MAIN.top} bot={MAIN.bot} h={MAIN.bot - 4 - mainLv} color={mainC} mark={MAIN.mark} markOp={marksOp} />
      <Bar x={BX} top={MON.top} bot={MON.bot} h={MON.bot - 4 - monLv} color={monC} mark={MON.mark} markOp={marksOp} />
      {markLbl > 0 ? (
        <g fontSize={26} fontWeight={700} fill={LBL} textAnchor="end" opacity={markLbl}>
          <text x={BX - 22} y={MAIN.mark + 9}>맞춘 자리</text>
          <text x={BX - 22} y={MON.mark + 9}>맞춘 자리</text>
        </g>
      ) : null}
      {checks.map((c, i) => (c > 0 ? <Check key={i} x={BX + 18} y={i === 0 ? MAIN.top - 2 + 40 : MON.top + 40} r={24} sc={c} /> : null))}
      {/* 메인 스피커 · 무대 모니터(소리가 나는 물건: 터지는 표시는 여기에만) */}
      <Speaker x={790} y={480} w={160} h={255} bump={spkBump} />
      <Burst cx={870} cy={653} u={burstU(spkAt)} r={55} />
      <Label x={862} y={462} s="메인 스피커" cam={cam} />
      <Wedge x={780} y={1100} s={0.32} />
      <Burst cx={889} cy={1113} u={burstU(monAt)} r={40} from={-100} span={100} n={5} />
      <Label x={862} y={1012} s="무대 모니터" cam={cam} />
      {/* 구슬 */}
      {uOp(b1) ? <Bead x={205 + (GX - 205) * b1} y={GY} r={12} /> : null}
      {b2Op ? <Bead x={GX + (SPX - GX) * b2} y={GY} r={12 + 10 * Math.min(1, b2 * 2)} /> : null}
      {uOp(b3) ? <Bead x={upW.p[0]} y={upW.p[1]} r={22} /> : null}
      {b4In > 0 ? <Bead x={dnW.p[0]} y={dnW.p[1]} r={22} op={Math.min(1, b4In)} /> : null}
      {uOp(b6a) ? <Bead x={205 + (GX - 205) * b6a} y={GY} r={12} /> : null}
      {uOp(b6b) ? <Bead x={GX + (SPX - GX) * b6b} y={GY} r={12 + 10 * Math.min(1, b6b * 2)} /> : null}
      {/* 번호 */}
      {b1Show > 0 ? <Badge x={265} y={785} n={1} r={30} sc={b1Show} /> : null}
      {badges[2] > 0 ? <Badge x={530} y={520} n={2} r={30} sc={badges[2]} /> : null}
      {badges[3] > 0 ? <Badge x={512} y={1122} n={3} r={30} sc={badges[3]} /> : null}
      {gCheck > 0 ? <Check x={420} y={790} r={26} sc={gCheck} /> : null}
      {/* 손가락 */}
      {gFingerOp > 0 ? <Finger x={GX - (gainV - 50) * 0.9} y={GY + GR + 2} ang={-90} press={gPress} op={gFingerOp} /> : null}
      {fFingerOp > 0 ? <Finger x={FX} y={fCap + 18} ang={-90} press={fPress} op={fFingerOp} /> : null}
      {aTags.map(([s, x, y, kind, a, b]) => {
        const sc = life(t, a, b);
        return sc > 0 ? <Tag key={s + a} x={x} y={y} s={s} kind={kind} sc={sc} /> : null;
      })}
    </g>
  );

  // ── B의 첫 3초(s1): 방송실 큰 게인 → 구슬 → 무대 모니터 호 · 말풍선 → 메인 스피커 · 앉은 사람들 ──
  const bigV = kf(t, 50, [[S1 + 0.1, 0.3, 65]]); // +40°
  const bigOut = tween(t, S2, 0.4, 0, 1, 'power2.in'); // s2 첫 0.4초: 방송실 믹서 안으로 작아져 사라진다
  const bigOp = t < S2 ? 1 : 1 - bigOut;
  const bigPress = inW(S1 + 0.05, S1 + 0.45);
  const bigFinger = t < S1 + 1.5 ? 1 : tween(t, S1 + 1.5, 0.25, 1, 0);
  const bigRing = 1;
  const sBead = tween(t, S1 + 0.35, 0.3, 0, 1, 'power1.inOut');
  const sBeadW = walk([[480, MX.y], [480, 1000], [344, 1000], [344, 990]], sBead);
  const arcAt = [S1 + 0.65, S1 + 2.95, S1 + 3.6]; // 커지는 순간, 「모니터까지」, 「커졌을까요?」(계속 커진다)
  const bubble = t < S2 ? (t < S1 + 0.7 ? 0 : pop(t, S1 + 0.7)) : 1 - tween(t, S2, 0.3, 0, 1);
  const flinch = kf(t, 0, [[S1 + 0.7, 0.2, -5, 'power2.out'], [S1 + 1.0, 0.5, 0]]);
  const s1Spk = (t - (S1 + 1.2)) / 0.6; // 「올렸는데」: 메인 스피커도 커진다(앉은 사람 켜짐은 뺐다)
  const sq = t < S1 + 3.35 ? 0 : t < S2 ? pop(t, S1 + 3.35) : 1 - tween(t, S2, 0.2, 0, 1); // 「커졌을까요?」: 무대 모니터 왼쪽 노란 「?」
  const gTag = t < S1 + 2.3 ? 1 : 0; // 1.15배(축 y 420)에서는 판 아래 끝에 반쯤 걸리므로 카메라가 가기 전에 거둔다
  const lblOp = t < S2 ? 0 : tween(t, S2 + 0.1, 0.3, 0, 1); // 첫 프레임 글자를 줄인다: 판 안 이름표는 s2에서
  const monLbl = t < S2 ? tween(t, S1 + 0.65, 0.2, 0, 1) : 1; // 무대 모니터 이름표만 호와 같이 뜬다
  const BIG = {cx: 540, cy: 1185, r: 60};
  /** 무대 모니터 앞 호 두 겹(노래하는 사람 쪽으로 퍼진다) */
  const arcs = (u0: number) =>
    [0, 0.18].map((lag) => {
      const u = u0 - lag / 0.6;
      if (u <= 0 || u >= 1) return null;
      const r = 50 + 140 * u;
      const a0 = (15 * Math.PI) / 180, a1 = (105 * Math.PI) / 180; // 위(0°)에서 시계 방향
      const p = (a: number) => `${(410 + r * Math.sin(a)).toFixed(1)} ${(865 - r * Math.cos(a)).toFixed(1)}`;
      const d = `M${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}`;
      return (
        <g key={lag} opacity={Math.sin(Math.PI * u)}>
          <path d={d} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
          <path d={d} fill="none" stroke={RED} strokeWidth={13} strokeLinecap="round" />
        </g>
      );
    });

  // ── B의 값(s2) ──
  const inU = tween(t, S2 + 0.6, 1.0, 0, 1, 'power1.inOut');
  const outU = tween(t, S2 + 2.6, 0.8, 0, 1, 'power1.inOut');
  const monU = tween(t, S2 + 5.3, 0.7, 0, 1, 'power1.inOut');
  const inP: [number, number][] = [[650, 830], [650, 1135], [640, 1165]];
  const lP: [number, number][] = [[MX.x, 1200], [195, 1200], [195, 800]];
  const rP: [number, number][] = [[MX.x + MX.w, 1230], [865, 1230], [865, 800]];
  const mP: [number, number][] = [[480, MX.y], [480, 1000], [344, 1000], [344, 990]];
  const inW2 = walk(inP, inU), lW = walk(lP, outU), rW = walk(rP, outU), mW = walk(mP, monU);
  const trail = (w: {done: [number, number][]}, u: number, k: string) =>
    u > 0 ? <polyline key={k} points={ptsStr(w.done)} fill="none" stroke={GRN} strokeWidth={7} strokeDasharray="14 10" strokeLinecap="round" strokeLinejoin="round" opacity={u < 1 ? 0.9 : 0.45} /> : null;
  const bSpk = (t - (S2 + 3.4)) / 0.6;
  const bSpkBump = bump(t, S2 + 3.4, 0.45);
  const bMon = (t - (S2 + 6.0)) / 0.6;
  const bTags: [string, number, number, 'ink' | 'green' | 'red', number, number][] = [
    ['앉은 사람들이 들어요', 430, 925, 'green', S2 + 3.7, S2 + 5.4],
    ['노래하는 사람이 들어요', 460, 900, 'green', S2 + 6.3, S3],
  ];
  const Bpic = (
    <g>
      <rect x={80} y={430} width={920} height={560} rx={30} fill="#eef0f2" stroke="#d3d7dc" strokeWidth={3} />
      {nameOp * lblOp > 0 ? (
        <text x={106} y={470} fontSize={28} fontWeight={700} fill={LBL} opacity={nameOp * lblOp}>
          무대
        </text>
      ) : null}
      <rect x={90} y={1005} width={900} height={118} rx={24} fill="none" stroke="#c3c9d0" strokeWidth={4} strokeDasharray="14 10" />
      {/* 소리가 지난 길(점선) */}
      {trail(inW2, inU, 'in')}
      {trail(lW, outU, 'l')}
      {trail(rW, outU, 'r')}
      {trail(mW, monU, 'm')}
      {/* 메인 스피커 둘 */}
      <Speaker x={120} y={530} w={150} h={250} bump={Math.max(bSpkBump, bump(t, S1 + 1.2, 0.45))} />
      <Speaker x={790} y={530} w={150} h={250} bump={Math.max(bSpkBump, bump(t, S1 + 1.2, 0.45))} />
      <Burst cx={195} cy={700} u={t < S2 ? s1Spk : bSpk} r={52} />
      <Burst cx={865} cy={700} u={t < S2 ? s1Spk : bSpk} r={52} />
      <Label x={195} y={515} s="메인 스피커" cam={cam} op={lblOp} />
      <Label x={865} y={515} s="메인 스피커" cam={cam} op={lblOp} />
      {/* 노래하는 사람과 마이크 */}
      <g transform={flinch ? `rotate(${flinch.toFixed(2)} 540 790)` : undefined}>
        <Singer cx={540} top={530} />
      </g>
      {/* 망은 입 높이(얼굴 아래 1/3), 얼굴 왼쪽 반은 드러낸다 */}
      <Stand x={668} top={745} bot={830} />
      <VocalMic x={600} y={640} sc={0.8} />
      <Label x={540} y={515} s="노래하는 사람" cam={cam} op={lblOp} />
      {/* 무대 모니터(웨지): 노래하는 사람 쪽으로 소리가 난다 */}
      <Wedge x={240} y={880} s={0.34} />
      <Burst cx={410} cy={865} u={bMon} r={44} from={30} span={70} n={5} />
      {arcAt.map((a) => arcs((t - a) / 0.6))}
      <Label x={320} y={825} s="무대 모니터" cam={cam} op={monLbl} />
      {/* 앉은 사람들: 메인 스피커 소리가 닿으면 초록 */}
      {SEATS.map((cx, i) => (
        <Seat key={cx} cx={cx} cy={1068} lit={t >= S2 + 3.5 + i * 0.05 ? 1 : 0} />
      ))}
      {/* 방송실 믹서 */}
      <Mixer x={MX.x} y={MX.y} w={MX.w} h={MX.h} />
      <Label x={540} y={1153} s="방송실 믹서" cam={cam} size={28} op={lblOp} />
      {/* 구슬 */}
      {/* s1: 큰 게인 손잡이(방송실 믹서 위), 이름표, 「?」, 손가락, 구슬, 말풍선 */}
      {bigOp > 0 ? (
        <g opacity={bigOp} transform={lay([BIG.cx, BIG.cy], [MX.x + MX.w / 2, MX.y + MX.h / 2], 0.15, bigOut)}>
          <Knob cx={BIG.cx} cy={BIG.cy} r={BIG.r} v={bigV} press={bigPress} ring={bigRing} />
        </g>
      ) : null}
      {gTag > 0 ? <Tag x={300} y={1158} s="게인" kind="ink" sc={gTag} /> : null}
      {sq > 0 ? (
        <g className="s3" transform={`translate(150 860) scale(${sq})`}>
          <circle r={34} fill={YEL} stroke={INK} strokeWidth={4} />
          <text y={16} fontSize={44} fontWeight={900} fill={INK} textAnchor="middle">
            ?
          </text>
        </g>
      ) : null}
      {bigFinger > 0 && t < S2 ? <Finger x={BIG.cx + BIG.r + 4} y={BIG.cy} ang={180} press={bigPress} op={bigFinger} /> : null}
      {uOp(sBead) ? <Bead x={sBeadW.p[0]} y={sBeadW.p[1]} r={20} /> : null}
      {bubble > 0 ? (
        <g className="s3" transform={`translate(540 466) scale(${bubble})`}>
          <path d="M-26 40 L0 72 L22 40 Z" fill="#fff" stroke={RED} strokeWidth={5} strokeLinejoin="round" />
          <rect x={-320} y={-43} width={640} height={86} rx={43} fill="#fff" stroke={RED} strokeWidth={5} />
          <rect x={-24} y={34} width={42} height={12} fill="#fff" />
          <text y={13} fontSize={38} fontWeight={800} fill={INK} textAnchor="middle">
            “제 소리가 갑자기 커졌어요!”
          </text>
        </g>
      ) : null}
      {uOp(inU) ? <Bead x={inW2.p[0]} y={inW2.p[1]} r={20} /> : null}
      {uOp(outU) ? <Bead x={lW.p[0]} y={lW.p[1]} r={20} /> : null}
      {uOp(outU) ? <Bead x={rW.p[0]} y={rW.p[1]} r={20} /> : null}
      {uOp(monU) ? <Bead x={mW.p[0]} y={mW.p[1]} r={20} /> : null}
      {bTags.map(([s, x, y, kind, a, b]) => {
        const sc = life(t, a, b);
        return sc > 0 ? <Tag key={s} x={x} y={y} s={s} kind={kind} sc={sc} /> : null;
      })}
    </g>
  );

  // ── 그림 층: A의 「믹서 안」 칸 ↔ B의 방송실 믹서 ──
  const ZC: [number, number] = [ZONE.x + ZONE.w / 2, ZONE.y + ZONE.h / 2];
  const MC: [number, number] = [MX.x + MX.w / 2, MX.y + MX.h / 2];
  const toA = tween(t, S3, 0.5, 0, 1, 'power2.inOut');
  let layers: React.ReactNode;
  // 고침 5: s1부터 그림 B로 연다(옛 s1은 A였고 s2 첫 0.5초에 A → B로 물러났다)
  if (t < S3) layers = Bpic;
  else
    layers = (
      <>
        {toA < 1 ? <g opacity={1 - toA} transform={lay(MC, ZC, ZONE.w / MX.w, toA)}>{Bpic}</g> : null}
        <g opacity={toA}>{Apic}</g>
      </>
    );

  // ── 판 · 제목 · 끝 ──
  const panelOut = tween(t, S9, 0.4, 0, 1, 'power2.in');
  const endIn = tween(t, S9 + 2.9, 0.5, 0, 1, 'power2.out');
  const titleOp = 1 - endIn;
  const red = t < S2 + 0.2;
  const done = t >= S8 + 8.4 ? pop(t, S8 + 8.4) : 0;
  const chip = life(t, S9 + 0.3, S9 + 3.0);

  // ── 자막: 기획서 그대로(목적어를 지킨다) ──
  const caps: [number, React.ReactNode][] = [
    [S1, cap('리허설 뒤에', <><M>게인</M>만 살짝 올렸는데</>)],
    [S1 + 2.05, cap(<>왜 무대 <M>모니터</M>까지</>, '커졌을까요?')],
    [S2, cap('마이크 소리는', <><M>두 곳</M>으로 가요</>)],
    [S2 + 2.5, cap('사람들이 듣는', <M>메인 스피커</M>)],
    [S2 + 4.5, cap('노래하는 사람이 자기 소리를', <>듣는 무대 <M>모니터</M></>)],
    [S3, cap(<>믹서 <M>맨 앞</M>에는</>, '게인이 있어요')],
    [S3 + 2.9, cap(<><M>게인</M>은 마이크의</>, '작은 신호를 키우는 손잡이')],
    [S3 + 6.55, cap('두 곳으로 가는 길은', <>게인 <M>뒤에서</M> 나뉘어요</>)],
    [S4, cap('메인 스피커 길에는', <><M>페이더</M>가 있어요</>)],
    [S4 + 3.2, cap(<>모니터 길은 <M>페이더 앞</M>에서</>, '갈라져 나가요')],
    [S4 + 6.5, cap(<><M>페이더</M>를 올려도</>, <>모니터는 <M>그대로</M>예요</>)],
    [S5, cap(<><M>게인</M>은 두 길이</>, '나뉘기 전에 있어요')],
    [S5 + 3.6, cap('게인을 올리면 메인 스피커와', <>모니터가 <M>함께</M> 커져요</>)],
    [S6, cap('게인은 리허설', <><M>맨 처음</M>에</>)],
    [S6 + 3.2, cap('한 사람씩 예배 때처럼', <><M>가장 크게</M> 불러 달라고 해요</>)],
    [S6 + 5.6, cap('그 소리에 맞춰', <><M>게인</M>을 정해 두세요</>)],
    [S7, cap('리허설에서 모니터까지', <><M>맞춘</M> 뒤에</>)],
    [S7 + 1.95, cap('메인 스피커 소리만', <M>작다면</M>)],
    [S7 + 3.95, cap('게인은 두고', <><M>페이더</M>를 올리세요</>)],
    [S8, cap('리허설은 게인, 페이더,', <><M>모니터</M> 순서예요</>)],
    [S8 + 4.15, cap(<>맨 앞의 <M>게인</M>부터</>, '정해 두어야')],
    [S8 + 6.25, cap('뒤에서 맞춘 소리가', <><M>흔들리지</M> 않아요</>)],
    [S9, cap('궁금한 주제가 있으면', <><M>댓글</M>로 남겨 주세요</>)],
  ];
  const [capAt, capNode] = t < S9 + 3.4 ? pick(t, caps) : [0, null];

  return (
    <div className="ep aa e21" ref={scope}>
      <Defs icons={ICONS} />

      <div id="title" style={{opacity: titleOp}}>
        <div className="lab">
          <span id="tdot" style={{background: red ? '#f0443c' : '#ffbe1a'}} />
          리허설 뒤 · 게인과 페이더
        </div>
        <div className="q">
          Gain은 <span className="u">리허설</span> 때만 건드려주세요
          {done > 0 ? (
            <svg className="done" viewBox="-30 -30 60 60" style={{transform: `scale(${done})`}}>
              <circle r={26} fill={YEL} />
              <path d="M-12 0 L-3 9 L13 -9" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
        </div>
      </div>

      {panelOut < 1 ? (
        <div className="fold" style={{transform: `scaleY(${1 - panelOut})`, opacity: 1 - panelOut * 0.6}}>
          <div className="panel" />
          <div className="pclip">
            <div className="pin">
              <div className="cam" style={{transform: camXf(cam)}}>
                <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
                  {layers}
                </svg>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* 댓글 청하기: 판이 걷힌 바탕 위 */}
      {chip > 0 ? (
        <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
          <g transform={`translate(540 800) scale(${chip}) translate(-540 -800)`}>
            <g filter="url(#sh-lift)">
              <rect x={190} y={730} width={700} height={140} rx={70} fill="#fff" />
            </g>
            <path d="M262 770 h64 a14 14 0 0 1 14 14 v34 a14 14 0 0 1 -14 14 h-30 l-18 16 v-16 h-16 a14 14 0 0 1 -14 -14 v-34 a14 14 0 0 1 14 -14 z" fill={YEL} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <text x={370} y={818} fontSize={50} fontWeight={800} fill={INK}>
              댓글로 남겨 주세요
            </text>
          </g>
        </svg>
      ) : null}

      {/* 끝 화면: 계정 이름만(뮤 없음, 사이트 주소 없음) */}
      {endIn > 0 ? (
        <div className="end" style={{opacity: endIn, transform: `translateY(${(1 - endIn) * 30}px)`}}>
          <div className="acct2">뮤트 좀 풀어주세요</div>
          <div className="acct">unmute_please_</div>
        </div>
      ) : null}

      {capNode ? (
        <div className="caption" style={capAt > 0 ? {transform: `translateY(${tween(t, capAt, 0.3, 24, 0, 'power2.out')}px)`, opacity: tween(t, capAt, 0.3, 0, 1)} : undefined}>
          {capNode}
        </div>
      ) : null}

      <Voices scenes={scenes} />
      <Audio src={staticFile(A + 'voice/s1.mp3')} from={scenes[0].from + S1_VOICE_AT} />
      {/* 고침 6: 「커졌다」를 소리로. 게인이 돌기 시작해 호가 뜨는 0.65초에 차오르는 쉬익 */}
      <Audio src={staticFile(A + 'sfx/swell.mp3')} from={scenes[0].from + Math.round(0.08 * fps)} />
      {SFX.map(([nm, sc0, at, vol], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${nm}.mp3`)} from={scenes[sc0].from + Math.round(at * fps)} volume={vol} />
      ))}
    </div>
  );
};
