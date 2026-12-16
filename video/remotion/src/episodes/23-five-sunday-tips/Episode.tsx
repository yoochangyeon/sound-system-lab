import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {camAt, camXf, tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {Check, Finger, Speaker, Tag, fade, kf, life, pop} from '../15-phantom-power-48v/Draw';
import {VocalMic} from '../20-reverb-pre-delay/Draw';
import {Bar, Bead, Burst, Fader, Knob, Label, Mixer, walk} from '../21-rehearsal-gain/Draw';
import {Bubble, Btn, Cover, GRN, Head, Headphone, HMeter, ICONS, INK, LBL, Leader, Num, Person, RED, YEL, Zone, type R4} from './Draw';
import './episode.css';

// 23 예배에 당장 적용해볼 팁 5가지. 기획서 · 스토리보드: video/episodes/23-five-sunday-tips/
// 그림 넷: G 다섯 칸 격자(목차) · M 위에서 본 예배당(첫째~셋째) · K 방송실 믹서(넷째) · K1 보컬 채널 한 줄(다섯째).
// 칸 키는 그대로 5(걷기) · 4(PAN) · 3(선) · 2(솔로) · 1(뮤트)이고, 화면 번호는 나오는 순서대로 D(n) = 6 − n(1 → 5)이다(고침 2).
// 팁마다 격자의 그 칸이 제자리에서 커져 그림이 되고(grow), 끝나면 그 칸 자리로 줄어 격자로 돌아온다. 첫째 → 둘째는 같은 지도라 그대로 잇는다.
// 모든 값은 시각 t의 식이다. 장면 안 시각은 일레븐랩스 낱말 시각(+0.25초 앞 여백)에 맞췄다(아래 SCRIPT 주석).
// 같은 조작은 같게: s9 SOLO 누르기와 s11 MUTE 누르기는 같은 손(0.7배), 누름 0.15초.

const A = 'episodes/23-five-sunday-tips/assets/';
// 낱말 시각(장면 시작부터, 2026-12-16 고침 2에서 s9만 두고 다시 받았다):
// s1 이번 주 0.25 · 다섯 가지를 2.17 · 가져왔어요 2.89 · 마지막은 4.01 · 중요한데 4.57 · 잘 안 5.37 · 지키는 5.77 · 끝까지 6.85 · 봐 주세요 7.17~7.93
// s2 첫 번째 0.25 · 방송실에서는 1.37 · 딱 좋은데 2.85 · 뒷자리는 3.89 · 들린대요 4.73~5.53 / s3 자리마다 0.25 · 그래요 1.81 · 리허설 때 2.65 · 다 같이 연주하면 3.37 · 앞 4.81 · 가운데 5.37 · 뒤를 6.17 · 걸으며 6.97 · 페이더로 8.33 · 채널마다 9.05 · 다시 10.33 · 맞춰 보세요 10.65~11.45
// s4 두 번째 0.25 · 오른쪽에 1.29 · 노래가 2.81 · 안 들린대요 3.37~4.49 / s5 소리를 0.25 · 왼쪽과 1.05 · 오른쪽으로 1.69 · 나누는 2.41 · 왼쪽으로 3.33 · 오른쪽 4.73 · 스피커엔 5.13 · 적게 6.45 · 목소리 7.53 · 가운데에 8.89 · 있는지 9.37 · 봐 주세요 10.25~11.05
// s6 세 번째 0.25 · 인도자가 1.37 · 앞으로 2.93 · 자꾸 4.05 · 삐 4.61 · 난대요 5.21~6.09 / s7 메인 스피커 0.25 · 받아서 3.69 · 하울링이 4.33 · 리허설 6.01 · 인도자와 6.89 · 함께 7.45 · 넘지 8.09 · 선을 8.81 · 정해 두면 좋아요 9.13~10.33
// s8 네 번째 0.25 · 예배 중에 1.45 · 지지직 2.89 · 어느 4.73 · 모를 5.61 · 있죠 6.13~6.81 / s9(고침 1 그대로) 예배 전에 0.25 · 솔로 방식이 1.21 · 피에프엘인지 2.09 · 두고 3.61~4.25 · 헤드폰을 4.33 · 솔로 7.05 · 버튼을 7.37 · 하나씩 7.85 · 찾고 9.45 · 모두 10.81 · 두세요 11.37~12.01
// s10 마지막 0.25 · 다섯 번째 0.81 · 노래가 2.01 · 마이크 3.37 · 뮤트를 3.69 · 풀었어요 4.41~5.29 / s11 이때 0.25 · 뮤트부터 0.81 · 풀면 1.57 · 확 3.17 · 급해도 4.41 · 페이더를 4.97 · 내리고 5.85 · 뮤트를 6.61 · 푼 다음 7.05 · 페이더를 7.93 · 천천히 8.61 · 올려 보세요 9.13~10.01
// s12 이번 주일엔 0.25 · 다섯 가지 1.21 · 하나만 2.33 · 해 보세요 3.21 · 궁금한 4.25 · 댓글로 5.61 · 주세요 6.53~6.97
export const SCRIPT: SceneSpec[] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => ({id: `s${i}`, voice: A + `voice/s${i}.mp3`})),
  {id: 's12', voice: A + 'voice/s12.mp3', length: 7.8}, // 끝 화면에 계정 이름을 0.8초 더 보인다
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초, 크기]
const SFX: [string, number, number, number?][] = [
  ['pop', 0, 0.0], // 번호 1
  ['pop', 0, 0.24, 0.7],
  ['pop', 0, 0.48, 0.7],
  ['pop', 0, 0.72, 0.7],
  ['pop', 0, 0.96], // 번호 5(덮개가 튄다)
  ['click', 0, 5.37], // 「잘 안」: MUTE가 빨갛게 번쩍
  ['whoosh', 1, 0.0],
  ['whoosh', 5, 0.0],
  ['whoosh', 7, 0.0],
  ['click', 8, 10.75], // 첫 SOLO
  ['whoosh', 9, 0.8], // 다섯째 덮개가 걷힌다
  ['click', 10, 8.3], // MUTE를 푼다
  ['ding', 10, 10.9],
  ['ding', 11, 1.0],
];

// ── 판과 격자 ──
const P: R4 = [60, 400, 960, 880];
const PC: [number, number] = [540, 840];
const CELL: Record<number, R4> = {5: [80, 425, 290, 335], 4: [395, 425, 290, 335], 3: [710, 425, 290, 335], 2: [80, 780, 370, 350], 1: [470, 780, 530, 350]};
const NAME: Record<number, string> = {5: '걷기', 4: 'PAN', 3: '선', 2: '솔로', 1: '뮤트'};
const D = (n: number) => 6 - n; // 칸 키 → 화면 번호(나오는 순서 1 → 5)
// ── 예배당 지도 ──
const ROWS = [735, 865, 995]; // 앞 · 가운데 · 뒤
const LX = [150, 230, 310, 390, 470], RX = [610, 690, 770, 850, 930];
const WALK0: [number, number] = [560, 1140];
// ── 믹서 ──
const SX = (i: number) => 90 + i * 140; // 채널 칸 왼쪽
const CH = ['보컬', '기타', '건반', '드럼'];
// ── 채널 한 줄 ──
const F_HI = 760, F_LO = 1150;

const lay = (cs: [number, number], cd: [number, number], k: number, u: number) => {
  const kk = 1 + (k - 1) * u;
  const cx = cs[0] + (cd[0] - cs[0]) * u, cy = cs[1] + (cd[1] - cs[1]) * u;
  return `translate(${(cx - cs[0] * kk).toFixed(2)} ${(cy - cs[1] * kk).toFixed(2)}) scale(${kk.toFixed(4)})`;
};
const ctr = (r: R4): [number, number] => [r[0] + r[2] / 2, r[1] + r[3] / 2];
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
const inW = (t: number, a: number, b: number) => t >= a && t < b;
const bump = (t: number, at: number, dur = 0.5) => (t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur));
/** 손가락을 끝점 둘레로 줄여 그린다(15편 Finger는 길이 270의 큰 손) */
const Hand: React.FC<{x: number; y: number; ang?: number; press?: boolean; op?: number; k?: number}> = ({x, y, ang = -90, press, op = 1, k = 0.7}) =>
  op <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`}>
      <Finger x={x} y={y} ang={ang} press={press} op={op} />
    </g>
  );

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ready = scenes.length === SCRIPT.length;
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e23" ref={scope} />;
  const [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12] = scenes.map((s) => s.from / fps);

  // ── 카메라: 축마다 이름표 · 딱지가 다 들어오거나 다 나가는지 보고 골랐다 ──
  const cam = camAt(t, [
    [S1 + 3.95, 0.6, 1.15, 1020, 1280], // 「마지막은」: 덮인 다섯째 칸으로
    [S1 + 4.55, 2.2, 1.24, 1020, 1280], // 「중요한데 잘 안 지키는」: 천천히 더 당긴다
    [S1 + 6.8, 0.6, 1, 540, 840], // 「끝까지」: 다섯 칸 전체로
    [S2 + 0.9, 2.5, 1.05, 540, 1000], // 말풍선을 보는 동안 천천히 다가간다(멈춤 2.3초를 푼다)
    [S2 + 3.45, 0.6, 1.15, 540, 1280], // 뒷줄 + 방송실
    [S2 + 4.1, 1.8, 1.2, 540, 1280], // 미터를 보는 동안 천천히 더(멈춤을 푼다)
    [S3, 0.5, 1, 540, 840],
    [S3 + 0.6, 2.7, 1.05, 540, 900], // 「자리마다 달라서」: 천천히 다가간다(멈춤을 푼다)
    [S3 + 3.4, 0.6, 1.12, 540, 840], // 통로
    [S3 + 7.5, 0.6, 1.15, 540, 1280], // 방송실 + 세 줄 미터 + 큰 페이더
    [S3 + 11.2, 0.4, 1, 540, 840],
    [S4 + 2.6, 0.6, 1.2, 1000, 840], // 오른쪽 객석
    [S5, 0.6, 1.2, 860, 1280], // 방송실 · 목소리 PAN(손잡이 · 이름이 버튼 기둥 밖에 남는 축)
    [S5 + 0.6, 3.7, 1.27, 860, 1280], // 손잡이를 보는 동안 천천히 더 다가간다(고침 1의 3.7초 멈춤)
    [S5 + 4.3, 0.6, 1.1, 700, 400], // 메인 L · R(「메인 R」 이름이 버튼 기둥 밖에 남는 축)
    [S5 + 4.9, 2.4, 1.1, 730, 420], // 「적게 가요」: R 쪽으로 천천히 민다(멈춤을 푼다)
    [S5 + 7.4, 0.6, 1, 540, 840],
    [S6 + 1.8, 0.6, 1.22, 540, 400], // 무대
    [S7, 0.5, 1.18, 540, 400], // 무대 앞
    [S7 + 9.6, 0.6, 1, 540, 840],
    [S9 + 0.3, 0.6, 1.1, 540, 400], // 「솔로는 헤드폰으로 … 버튼이에요」: SOLO 줄 + 헤드폰
    [S9 + 0.9, 3.3, 1.13, 420, 400], // 천천히 더(멈춤을 푼다. 보컬 SOLO와 「헤드폰」 이름이 다 남는 축)
    [S9 + 4.3, 0.6, 1, 540, 840], // 「예배 전에」: 「먼저 확인」 딱지
    [S9 + 4.9, 4.0, 1.05, 540, 620], // 딱지를 보는 동안 천천히 다가간다(멈춤을 푼다)
    [S9 + 10.3, 0.6, 1.1, 540, 400], // 「하나씩 눌러 보세요」: SOLO 줄 + 헤드폰
    [S9 + 12.9, 0.6, 1, 540, 840],
    [S11 + 0.2, 0.6, 1.15, 990, 760], // 나가는 소리(이름표가 배지 밑으로 들어가지 않는 높이)
    [S11 + 5.9, 0.6, 1.18, 60, 650], // 채널 줄(페이더 바닥까지 보이는 높이)
    [S11 + 9.2, 0.6, 1, 540, 840],
  ]);
  const nameOp = Math.max(0, Math.min(1, (1.06 - cam.k) / 0.05));

  // ── 그림 차례: [시작, 길이, 앞 그림, 다음 그림, 칸] ──
  type Pic = 'G' | 'M' | 'K' | 'K1';
  const TR: [number, number, Pic, Pic, number][] = [
    [S2, 0.5, 'G', 'M', 5],
    [S6, 0.4, 'M', 'G', 4],
    [S6 + 1.2, 0.5, 'G', 'M', 3],
    [S8, 0.4, 'M', 'G', 3],
    [S8 + 1.0, 0.5, 'G', 'K', 2],
    [S10, 0.35, 'K', 'G', 2],
    [S10 + 1.7, 0.5, 'G', 'K1', 1],
    [S12, 0.5, 'K1', 'G', 1],
  ];

  // ════════ G 격자 ════════
  const done = (n: number) => (n === 5 || n === 4 ? t >= S6 : n === 3 ? t >= S8 : n === 2 ? t >= S10 : t >= S12 + 1.0);
  const nextOp = (n: number) =>
    n === 5 ? fade(t, S1 + 7.4, S2 + 0.1, 0.15) : n === 3 ? fade(t, S6 + 0.5, S6 + 1.3, 0.15) : n === 2 ? fade(t, S8 + 0.5, S8 + 1.1, 0.15) : n === 1 ? fade(t, S10 + 0.2, S10 + 1.8, 0.15) : 0;
  // s1 훅: 0초부터 번호 1 → 5가 0.24초 간격으로 톡 나오고(칸이 노랗게 번쩍), 「다섯 가지를」에 다섯 칸이 한 번 더 차례로 번쩍인다
  const popAt = (n: number) => S1 + (5 - n) * 0.24;
  const numSc = (n: number) => (t < S1 + 1.6 ? pop(t, popAt(n)) : 1);
  const flash = (n: number) => Math.max(bump(t, popAt(n), 0.45), bump(t, S1 + 2.17 + (5 - n) * 0.1, 0.4), bump(t, S12 + 1.2 + (5 - n) * 0.12, 0.45));
  const live = t < S2; // s1 동안 칸마다 작은 움직임이 돈다(멈춘 화면 없음)
  const lt = t - S1;
  const coverOn = t < S10 + 1.2;
  const coverFly = tween(t, S10 + 0.8, 0.4, 0, 1, 'power2.in');
  const peek = t < S1 + 6.9 ? tween(t, S1 + 4.5, 0.5, 0, 1, 'power2.inOut') : 1 - tween(t, S1 + 6.9, 0.5, 0, 1, 'power2.inOut'); // 「중요한데」 덮개가 오른쪽으로 줄어 빨간 MUTE가 드러나고 「끝까지」에 다시 덮인다
  const lift = kf(t, 0, [
    [popAt(1), 0.12, -26, 'power2.out'], // 번호 5가 나올 때 덮개가 튄다
    [popAt(1) + 0.12, 0.3, 0, 'bounce.out'],
    [S1 + 4.0, 0.12, -22, 'power2.out'], // 「마지막은」
    [S1 + 4.12, 0.3, 0, 'bounce.out'],
  ]);
  const muteHit = bump(t, S1 + 5.37, 0.6); // 「잘 안 지키는」
  const glowOp = t < S1 + 7.2 ? 0.5 + 0.3 * Math.sin(lt * 4) + 0.2 * Math.max(bump(t, popAt(1), 0.5), muteHit) : 0;
  const qTilt = kf(t, 0, [
    [S1 + 4.0, 0.15, -14],
    [S1 + 4.15, 0.4, 0, 'back.out(3)'],
  ]);
  const muteOnG = t < S12; // 격자의 다섯째 칸 MUTE 불: 고친 뒤(s12) 꺼진다
  const Cell: React.FC<{n: number}> = ({n}) => {
    const [x, y, w, h] = CELL[n];
    const d = done(n);
    const hidden = n === 1 && coverOn;
    const ring = Math.max(nextOp(n), flash(n));
    const ns = numSc(n);
    return (
      <g>
        <Zone r={CELL[n]} fill={d ? '#e6f6ee' : '#eef0f2'} ring={d ? '#0a7548' : undefined} ringOp={d ? 0.8 : 0} />
        {ring > 0 ? <rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} rx={22} fill="none" stroke={YEL} strokeWidth={9} opacity={ring} /> : null}
        {n === 5 ? (
          <g>
            {[0, 1, 2].map((i) => [0, 1, 2, 3].map((j) => <Head key={`${i}${j}`} x={x + 70 + j * 52} y={y + 148 + i * 54} c={d || (live && Math.floor(lt * 1.6) % 3 === i) ? 'lit' : 'base'} />))}
            <Person x={x + w - 44} y={y + h - 46 - (live ? 110 * (0.5 - 0.5 * Math.cos(lt * 2.2)) : 0)} r={20} />
          </g>
        ) : n === 4 ? (
          <g>
            <g transform={`translate(${x + 28} ${y + 104}) scale(0.42) translate(${-(x + 28)} ${-(y + 104)})`}>
              <Speaker x={x + 28} y={y + 104} w={150} h={230} />
            </g>
            <g transform={`translate(${x + w - 91} ${y + 104}) scale(0.42) translate(${-(x + w - 91)} ${-(y + 104)})`}>
              <Speaker x={x + w - 91} y={y + 104} w={150} h={230} />
            </g>
            <text x={x + 59} y={y + 236} fontSize={28} fontWeight={800} fill={LBL} textAnchor="middle">L</text>
            <text x={x + w - 59} y={y + 236} fontSize={28} fontWeight={800} fill={LBL} textAnchor="middle">R</text>
            <Knob cx={x + w / 2} cy={y + 180} r={36} v={live ? 50 + 22 * Math.sin(lt * 3.2) : 50} />
          </g>
        ) : n === 3 ? (
          <g>
            <Zone r={[x + 28, y + 100, w - 56, 96]} fill="#e1e4e8" rx={18} />
            <Leader x={x + w / 2 - 10 + (live ? 34 * Math.sin(lt * 2.6) : 0)} y={y + 150} />
            <line x1={x + 36} y1={y + 250} x2={x + w - 36} y2={y + 250} stroke={YEL} strokeWidth={10} strokeDasharray="22 14" strokeDashoffset={live ? -lt * 70 : 0} strokeLinecap="round" />
            <line x1={x + 36} y1={y + 250} x2={x + w - 36} y2={y + 250} stroke={INK} strokeWidth={2} strokeDasharray="22 14" strokeDashoffset={live ? -lt * 70 : 0} opacity={0.3} />
          </g>
        ) : n === 2 ? (
          <g>
            <Headphone cx={x + 110} cy={y + 210} w={110} sc={1} />
            <Btn x={x + 222} y={y + 128} w={112} h={58} s="SOLO" on={d ? null : !live || Math.floor(lt * 2) % 2 === 0 ? 'yel' : null} />
            <Btn x={x + 222} y={y + 210} w={112} h={58} s="SOLO" on={!d && live && Math.floor(lt * 2) % 2 === 1 ? 'yel' : null} />
          </g>
        ) : (
          <g>
            <VocalMic x={x + 82} y={y + 178} sc={0.62} />
            <Btn x={x + 175} y={y + 150} w={170} h={78} s="MUTE" on={muteOnG ? 'red' : null} size={30} />
            <Fader x={x + 430} top={y + 70} bot={y + 310} y={y + 112} />
          </g>
        )}
        {ns > 0 ? (
          <g transform={`translate(${x + 46} ${y + 46}) scale(${ns}) translate(${-(x + 46)} ${-(y + 46)})`}>
            <Num x={x + 46} y={y + 46} n={D(n)} done={d ? 1 : 0} />
          </g>
        ) : null}
        {!hidden && ns > 0 ? (
          <text x={x + 92} y={y + 60} fontSize={38} fontWeight={800} fill={INK} opacity={nameOp * Math.min(1, ns)}>
            {NAME[n]}
          </text>
        ) : null}
        {hidden ? (
          <g>
            {t < S1 + 7.2 ? <ellipse cx={805} cy={y + h - 24} rx={200} ry={46} fill="url(#e23-glow)" opacity={glowOp} /> : null}
            <g transform={`translate(${coverFly * 120} ${lift - coverFly * 360}) rotate(${coverFly * 18} 800 955)`} opacity={1 - coverFly}>
              <Cover r={[620 + peek * 210, y + 20, 360 - peek * 210, h - 40]} q={peek > 0.5 ? 90 : 130} tilt={qTilt} qc={YEL} />
            </g>
          </g>
        ) : null}
      </g>
    );
  };
  const Gpic = (
    <g>
      {[5, 4, 3, 2, 1].map((n) => (
        <Cell key={n} n={n} />
      ))}
      {muteHit > 0 ? <rect x={633} y={918} width={194} height={102} rx={20} fill="none" stroke={RED} strokeWidth={8} opacity={muteHit} /> : null}
      <Burst cx={730} cy={966} u={(t - (S1 + 5.37)) / 0.6} r={70} color={RED} n={10} />
    </g>
  );

  // ════════ M 예배당 지도 ════════
  const mapB = t >= S6; // s6부터(3번): 객석은 회색, 미터 · PAN 없음
  const rowLv0 = [0.85, 0.6, 0.25], rowLv1 = [0.95, 0.75, 0.5];
  const rowV = (i: number) => {
    const a = tween(t, S2 + 3.15 + i * 0.2, 0.5, 0, rowLv0[i], 'power2.out');
    // 「잘 안 들린대요」 ~ 「자리마다 달라서」: 앞 → 가운데 → 뒤 차례로 한 번씩 출렁인다(멈춤을 푼다)
    const sway = bump(t, S2 + 4.1 + i * 0.66, 0.6) + bump(t, S3 + 0.3 + i * 0.66, 0.6) + bump(t, S3 + 1.6 + i * 0.4, 0.5);
    if (t < S3 + 9.0) return a * (1 - 0.35 * sway);
    return tween(t, S3 + 9.0, 1.0, rowLv0[i], rowLv1[i], 'power2.inOut');
  };
  const meterOp = mapB ? 0 : t < S4 ? 1 : 1 - tween(t, S4, 0.4, 0, 1);
  const boothV = t < S3 + 9.0 ? 0.8 : tween(t, S3 + 9.0, 1.0, 0.8, 0.9);
  const boothOp = mapB ? 0 : t < S2 + 1.35 ? 0 : t < S4 ? pop(t, S2 + 1.35) : 1 - tween(t, S4, 0.4, 0, 1);
  const rowBlink = (i: number) => Math.max(bump(t, S3 + [4.81, 5.37, 6.17][i], 0.5), bump(t, S2 + 4.1 + i * 0.66, 0.6), bump(t, S3 + 0.3 + i * 0.66, 0.6), bump(t, S3 + 1.6 + i * 0.4, 0.5));
  // 걷는 사람
  const wk = kf(t, 0, [
    [S3 + 3.6, 1.2, 1, 'power1.inOut'], // 방송실 → 앞
    [S3 + 5.0, 0.35, 2, 'power1.inOut'], // → 가운데
    [S3 + 5.75, 0.4, 3, 'power1.inOut'], // → 뒤
    [S3 + 6.9, 0.7, 4, 'power1.inOut'], // → 방송실
  ]);
  const WP: [number, number][][] = [
    [[540, ROWS[0] - 30]],
    [WALK0, [540, 1090], [540, ROWS[0] - 30]],
    [[540, ROWS[0] - 30], [540, ROWS[1] - 30]],
    [[540, ROWS[1] - 30], [540, ROWS[2] - 30]],
    [[540, ROWS[2] - 30], [540, 1090], WALK0],
  ];
  const seg = Math.min(4, Math.ceil(wk));
  const wPos: [number, number] = wk <= 0 ? WALK0 : walk(WP[seg], wk - (seg - 1)).p;
  const walkerOp = mapB ? 0 : t < S3 + 0.6 ? 0 : t < S4 ? pop(t, S3 + 0.6) : 1 - tween(t, S4, 0.3, 0, 1);
  const bigF = fade(t, S3 + 8.0, S3 + 11.3, 0.3); // 큰 페이더 하나(보컬): 손과 같이 올라간다
  const bigFy = kf(t, 960, [[S3 + 9.0, 1.0, 860, 'power2.inOut']]);
  // 좌우(4번)
  // 「나누는」에 좌우로 한 번 흔들리고 「왼쪽으로 가 있으면」에 왼쪽(25)으로 간다 → 「가운데에」 50으로 돌린다
  const knobV = kf(t, 50, [
    [S5 + 2.4, 0.35, 36, 'sine.inOut'],
    [S5 + 2.75, 0.4, 64, 'sine.inOut'],
    [S5 + 3.15, 0.2, 50, 'sine.inOut'],
    [S5 + 3.35, 0.55, 25, 'power2.inOut'],
    [S5 + 8.6, 0.9, 50, 'power2.inOut'],
  ]);
  const lrBlink = [bump(t, S5 + 1.05, 0.5), bump(t, S5 + 1.69, 0.5)];
  const panOp = mapB ? 0 : t < S5 + 0.5 ? 0 : pop(t, S5 + 0.5);
  const sendOp = mapB ? 0 : t < S5 + 4.6 ? 0 : pop(t, S5 + 4.6);
  const sendL = 1 - 0.3 * ((knobV - 25) / 25);
  const sendR = (0.3 + 0.4 * ((knobV - 25) / 25)) * (1 - 0.7 * Math.max(bump(t, S5 + 5.7, 0.7), bump(t, S5 + 6.5, 0.7))); // 「적게 가요」: R 막대가 두 번 크게 내려앉는다
  const rBlink = Math.max(bump(t, S5 + 5.15, 0.5), bump(t, S5 + 5.7, 0.7), bump(t, S5 + 6.5, 0.7));
  const headL = (i: number): 'lit' | 'dim' | 'base' => (!mapB && t >= S4 + 0.6 ? 'lit' : 'base');
  const headR = (i: number): 'lit' | 'dim' | 'base' => (mapB || t < S4 + 0.6 ? 'base' : t >= S5 + 9.3 + i * 0.25 ? 'lit' : 'dim');
  const knobHand = fade(t, S5 + 8.2, S5 + 10.2, 0.2);
  // 무대(3번)
  const ldY = kf(t, 500, [
    [S6 + 2.95, 0.5, 530],
    [S7 + 1.0, 1.0, 690, 'power1.inOut'],
    [S7 + 5.5, 0.6, 540, 'power1.inOut'],
  ]);
  const ldOp = !mapB ? 0 : t < S6 + 1.7 ? 0 : pop(t, S6 + 1.7);
  const piU = (t - (S6 + 4.6)) / 0.6; // 「삐」: 마이크에서 빨갛게 번쩍
  const areaOp = t < S7 ? 0 : tween(t, S7 + 0.2, 0.6, 0, 1);
  const fbBead = (t - (S7 + 2.45)) / 0.7; // 스피커 → 마이크(두 번)
  const fbBead2 = (t - (S7 + 3.25)) / 0.7;
  const ringOn = inW(t, S7 + 3.95, S7 + 5.4);
  const ringPulse = ringOn ? 0.75 + 0.25 * Math.sin((t - S7) * 14) : 0;
  const lineU = tween(t, S7 + 8.1, 0.8, 0, 1, 'power1.inOut');
  const Mpic = (
    <g>
      {/* 무대 */}
      <Zone r={[280, 425, 520, 150]} fill="#e1e4e8" />
      <Label x={370} y={465} s="무대" cam={cam} size={30} fill={LBL} />
      {/* 메인 스피커 L · R */}
      <Speaker x={120} y={490} w={100} h={150} bump={bump(t, S7 + 4.35, 0.4)} />
      <Speaker x={860} y={490} w={100} h={150} />
      <Label x={170} y={676} s="메인 L" cam={cam} size={26} fill={LBL} />
      <Label x={880} y={676} s="메인 R" cam={cam} size={26} fill={LBL} />
      {sendOp > 0 ? (
        <g opacity={sendOp}>
          <Bar x={232} top={490} bot={640} h={142 * sendL} color={GRN} mark={0} markOp={0} />
          <Bar x={812} top={490} bot={640} h={142 * sendR} color={sendR < 0.45 ? YEL : GRN} mark={0} markOp={0} />
          {rBlink > 0 ? <rect x={800} y={478} width={60} height={174} rx={14} fill="none" stroke={YEL} strokeWidth={7} opacity={rBlink} /> : null}
        </g>
      ) : null}
      {/* 스피커가 덮는 곳(3번) */}
      {areaOp > 0 ? (
        <g opacity={areaOp}>
          <path d="M110 655 L970 655 L1000 1085 L80 1085 Z" fill={YEL} opacity={0.24} />
          <path d="M110 655 L970 655 L1000 1085 L80 1085 Z" fill="none" stroke="#c98f00" strokeWidth={4} strokeDasharray="16 10" opacity={0.7} />
          <Label x={300} y={1070} s="스피커가 덮는 곳" cam={cam} size={28} fill="#8a6400" />
        </g>
      ) : null}
      {/* 객석 */}
      {ROWS.map((ry, i) => (
        <g key={ry}>
          {LX.map((x) => (
            <Head key={x} x={x} y={ry} c={headL(i)} />
          ))}
          {RX.map((x) => (
            <Head key={x} x={x} y={ry} c={headR(i)} />
          ))}
          <Label x={540} y={ry - 6} s={['앞', '가운데', '뒤'][i]} cam={cam} size={24} fill={LBL} />
          {meterOp > 0 && t >= S2 + 3.0 ? (
            <g opacity={meterOp}>
              <HMeter x={502} y={ry + 6} w={76} v={rowV(i)} blink={rowBlink(i)} />
            </g>
          ) : null}
        </g>
      ))}
      {/* 방송실 */}
      <Zone r={[370, 1110, 340, 155]} fill="#e1e4e8" />
      <Label x={440} y={1148} s="방송실" cam={cam} size={28} fill={LBL} />
      <Mixer x={400} y={1170} w={210} h={68} />
      {boothOp > 0 ? (
        <g opacity={Math.min(1, boothOp)}>
          <Bar x={640} top={1130} bot={1250} h={112 * boothV} color={GRN} mark={0} markOp={0} />
        </g>
      ) : null}
      {panOp > 0 ? (
        <g opacity={Math.min(1, panOp)}>
          <Zone r={[730, 1110, 260, 155]} fill="#e1e4e8" />
          <Label x={860} y={1144} s="목소리 PAN" cam={cam} size={28} fill={INK} />
          <Knob cx={860} cy={1214} r={32} v={knobV} ring={fade(t, S5 + 2.8, S5 + 4.0, 0.2)} />
          {lrBlink.map((b, i) => (b > 0 ? <circle key={i} cx={808 + i * 104} cy={1254} r={22} fill={YEL} opacity={b} /> : null))}
          <text x={808} y={1262} fontSize={22} fontWeight={800} fill={LBL} textAnchor="middle">L</text>
          <text x={912} y={1262} fontSize={22} fontWeight={800} fill={LBL} textAnchor="middle">R</text>
        </g>
      ) : null}
      {/* 넘지 않을 선 */}
      {lineU > 0 && mapB ? (
        <g>
          <line x1={250} y1={640} x2={250 + 580 * lineU} y2={640} stroke={INK} strokeWidth={16} strokeDasharray="26 14" strokeLinecap="round" opacity={0.8} />
          <line x1={250} y1={640} x2={250 + 580 * lineU} y2={640} stroke={YEL} strokeWidth={10} strokeDasharray="26 14" strokeLinecap="round" />
        </g>
      ) : null}
      {/* 하울링 고리: 스피커 소리가 마이크로 다시 들어간다 */}
      {mapB && fbBead > 0 && fbBead < 1 ? <Bead x={200 + 380 * fbBead} y={560 + (ldY - 30 - 560) * fbBead} r={18} c={RED} /> : null}
      {mapB && fbBead2 > 0 && fbBead2 < 1 ? <Bead x={200 + 380 * fbBead2} y={560 + (ldY - 30 - 560) * fbBead2} r={18} c={RED} /> : null}
      {ringOn ? (
        <g opacity={ringPulse}>
          <circle cx={562} cy={ldY - 12} r={70} fill="none" stroke={INK} strokeWidth={14} />
          <circle cx={562} cy={ldY - 12} r={70} fill="none" stroke={RED} strokeWidth={9} />
        </g>
      ) : null}
      <Burst cx={170} cy={590} u={(t - (S7 + 4.35)) / 0.6} r={44} color={RED} n={8} />
      {mapB && t < S7 ? <Burst cx={562} cy={ldY - 12} u={piU} r={60} color={RED} n={8} /> : null}
      {ldOp > 0 ? (
        <g opacity={Math.min(1, ldOp)}>
          <Leader x={540} y={ldY} />
        </g>
      ) : null}
      {/* 걷는 사람과 손 */}
      {walkerOp > 0 ? <Person x={wPos[0]} y={wPos[1]} r={24} op={Math.min(1, walkerOp)} /> : null}
      {bigF > 0 ? (
        <g opacity={bigF}>
          <g filter="url(#e23-lift)">
            <rect x={600} y={690} width={180} height={400} rx={24} fill="#f4f6f8" stroke={INK} strokeWidth={3} />
          </g>
          <text x={690} y={730} fontSize={28} fontWeight={800} fill={INK} textAnchor="middle">
            보컬 페이더
          </text>
          <Fader x={690} top={760} bot={1060} y={bigFy} />
          <Hand x={726} y={bigFy} ang={180} op={1} k={0.6} />
        </g>
      ) : null}
      <Tag x={556} y={634} s="앞자리도 같이 커져요" kind="yellow" size={28} sc={life(t, S3 + 9.6, S4)} />
      {knobHand > 0 ? <Hand x={860 + 40 * Math.sin(((knobV - 50) * 2.7 * Math.PI) / 180 + Math.PI / 2)} y={1214 + 6} ang={0} op={knobHand} k={0.55} /> : null}
      {/* 딱지 · 말풍선 */}
      <Tag x={420} y={588} s="리허설 · 다 같이 연주할 때" kind="ink" size={30} sc={life(t, S3 + 2.6, S3 + 7.4)} />
      <Tag x={786} y={1048} s="가운데" kind="green" size={30} sc={life(t, S5 + 9.6, S6)} />
      <Tag x={650} y={586} s="여기까지" kind="ink" size={30} sc={mapB ? life(t, S7 + 8.85, S8) : 0} />
      <Tag x={600} y={474} s="인도자와 함께" kind="green" size={30} sc={mapB ? life(t, S7 + 6.9, S8) : 0} />
      <Bubble x={540} y={926} s="방송실에선 좋은데 뒷자리는 잘 안 들려요" size={36} tail="down" tx={-150} sc={life(t, S2 + 0.7, S2 + 3.3)} />
      <Bubble x={720} y={930} s="오른쪽은 노래가 잘 안 들려요" size={34} tail="down" tx={60} sc={life(t, S4 + 1.4, S4 + 2.75)} />
      <Bubble x={540} y={650} s="앞으로 나오면 자꾸 삐- 해요" size={38} tail="up" tx={0} sc={mapB ? life(t, S6 + 3.2, S7) : 0} />
    </g>
  );

  // ════════ K 방송실 믹서 ════════
  const soloV = inW(t, S9 + 10.8, S9 + 11.6);
  const soloG = inW(t, S9 + 12.1, S9 + 14.5);
  const soloIdx = soloV ? 0 : soloG ? 1 : -1;
  const zzOn = t >= S8 + 2.8;
  const mainV = 0.55 + (zzOn ? 0.06 * Math.sin(t * 47) * Math.sin(t * 13) : 0);
  // 손: 보컬 SOLO(2.6~3.05 다가가 3.05 누름) → 기타 SOLO(3.9~4.2 옮김, 4.2 누름) → 7.15 기타 SOLO를 다시 눌러 끈다
  const hx = kf(t, SX(0) + 60, [[S9 + 11.7, 0.3, SX(1) + 60]]);
  const handK = fade(t, S9 + 10.1, S9 + 15.1, 0.25);
  const pressK = inW(t, S9 + 10.75, S9 + 10.9) || inW(t, S9 + 11.55, S9 + 11.7) || inW(t, S9 + 12.05, S9 + 12.2) || inW(t, S9 + 14.45, S9 + 14.6); // 보컬 켬 → 보컬 끔 → 기타 켬 → 기타 끔
  const lineK = soloIdx >= 0;
  const beadK = soloIdx >= 0 ? ((t - (soloIdx === 0 ? S9 + 10.85 : S9 + 12.15)) % 0.9) / 0.9 : -1;
  const Kpic = (
    <g>
      {CH.map((nm, i) => {
        const x = SX(i);
        return (
          <g key={nm}>
            <Zone r={[x, 500, 120, 750]} fill="#e9ebee" rx={22} />
            <Label x={x + 60} y={542} s={nm} cam={cam} size={28} />
            <Btn x={x + 14} y={566} w={92} h={56} s="SOLO" on={soloIdx === i ? 'yel' : null} press={pressK && (i === 0 ? hx < SX(0) + 100 : i === 1 && hx > SX(1) + 20)} />
            <Btn x={x + 14} y={644} w={92} h={56} s="MUTE" />
            <Fader x={x + 60} top={760} bot={1220} y={900 + i * 18} />
          </g>
        );
      })}
      {/* 찾은 채널 */}
      {t >= S9 + 13.1 && t < S10 ? <rect x={SX(1) - 8} y={492} width={136} height={766} rx={28} fill="none" stroke={YEL} strokeWidth={9} opacity={tween(t, S9 + 13.1, 0.25, 0, 1)} /> : null}
      {/* 메인 미터 */}
      <Label x={698} y={760} s="메인" cam={cam} size={28} />
      <Bar x={680} top={780} bot={1220} h={432 * mainV} color={GRN} mark={0} markOp={0} />
      {/* 헤드폰 */}
      <Headphone cx={850} cy={610} w={120} sc={1.1} />
      <Label x={850} y={720} s="헤드폰" cam={cam} size={28} />
      {fade(t, S9 + 1.1, S9 + 2.6, 0.2) > 0 ? <circle cx={850} cy={590} r={112} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={fade(t, S9 + 1.1, S9 + 2.6, 0.2)} /> : null}
      {/* SOLO 길: 그 채널 → 헤드폰만 */}
      {lineK ? (
        <g>
          <line x1={SX(soloIdx) + 106} y1={594} x2={765} y2={594} stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <line x1={SX(soloIdx) + 106} y1={594} x2={765} y2={594} stroke={YEL} strokeWidth={8} strokeLinecap="round" />
          {beadK >= 0 ? <Bead x={SX(soloIdx) + 106 + (765 - SX(soloIdx) - 106) * beadK} y={594} r={14} c={YEL} /> : null}
        </g>
      ) : null}
      <Tag x={730} y={880} s="지지직" kind="red" size={30} sc={life(t, S8 + 2.9, S10)} />
      <Tag x={790} y={744} s="지지직" kind="red" size={30} sc={life(t, S9 + 12.4, S9 + 14.5)} />
      <Tag x={110} y={1124} s="메인 소리는 그대로" kind="green" size={30} sc={life(t, S9 + 11.0, S9 + 13.0)} />
      <Tag x={128} y={790} s="먼저 확인: 솔로 방식이 PFL인지" kind="yellow" size={46} sc={life(t, S9 + 4.4, S9 + 10.3)} />
      <Tag x={180} y={1120} s="기타 채널" kind="red" size={30} sc={life(t, S9 + 13.2, S10)} />
      {handK > 0 ? <Hand x={hx} y={600} ang={-90} press={pressK} op={handK} /> : null}
      <Bubble x={540} y={1170} s="어디서 지지직 소리가 나요" size={40} tail="up" tx={150} sc={life(t, S8 + 3.6, S9 + 0.3)} />
      {/* 「어느 채널인지」: 채널마다 물음표가 차례로 톡 나와 까딱인다 */}
      {CH.map((nm, i) => {
        const q = life(t, S8 + 4.75 + i * 0.22, S9 + 0.3);
        return q > 0 ? (
          <g key={nm} transform={`translate(${SX(i) + 60} ${732 + 8 * Math.sin((t - S8) * 5 + i)}) scale(${q})`}>
            <circle r={30} fill={YEL} stroke={INK} strokeWidth={4} />
            <text y={14} fontSize={40} fontWeight={900} fill={INK} textAnchor="middle">?</text>
          </g>
        ) : null;
      })}
    </g>
  );

  // ════════ K1 보컬 채널 한 줄 ════════
  const muteK1 = !(inW(t, S11 + 2.2, S11 + 6.0) || t >= S11 + 8.3);
  const fY = (τ: number) =>
    kf(τ, F_HI, [
      [S11 + 6.75, 1.0, F_LO, 'power2.inOut'],
      [S11 + 9.4, 1.5, F_HI, 'sine.inOut'],
    ]);
  const muteAt = (τ: number) => !(inW(τ, S11 + 2.2, S11 + 6.0) || τ >= S11 + 8.3);
  const lev = (τ: number) => (muteAt(τ) ? 0 : (F_LO - fY(τ)) / (F_LO - F_HI));
  const WIN: [number, number, string][] = [
    [S11 + 1.6, 3.5, RED],
    [S11 + 6.4, 5.4, GRN],
  ];
  const plotX = 470, plotW = 480, base = 1180, NB = 30;
  const wallOut = tween(t, S11 + 6.0, 0.3, 0, 1);
  const bars = (a: number, D: number, color: string, op: number) =>
    op <= 0
      ? null
      : [...Array(NB)].map((_, i) => {
          const τ = a + ((i + 0.5) / NB) * D;
          if (τ > t) return null;
          const v = lev(τ);
          if (v <= 0.01) return null;
          const hh = v * 470 * (0.78 + 0.22 * Math.abs(Math.sin(i * 1.9)));
          return <rect key={i} x={plotX + (i * plotW) / NB + 2} y={base - hh} width={plotW / NB - 5} height={hh} rx={4} fill={color} opacity={op} />;
        });
  const ghostHand = fade(t, S11 + 1.75, S11 + 2.6, 0.15);
  const k1Hand = t >= S11 + 6.2 && t < S12 ? fade(t, S11 + 6.2, S11 + 11.4, 0.25) : 0;
  const k1HandAt: [number, number, number] = inW(t, S11 + 7.65, S11 + 8.75) ? [240, 650, -90] : [276, fY(t), 180]; // [x, y, 방향]
  const k1Press = inW(t, S11 + 8.25, S11 + 8.4);
  const okK1 = t >= S11 + 10.9 ? pop(t, S11 + 10.9) : 0;
  const shake = bump(t, S11 + 4.97, 0.35) * 8 * Math.sin((t - S11) * 60);
  const K1pic = (
    <g>
      <Zone r={[90, 480, 300, 780]} fill="#e9ebee" rx={26} />
      <Label x={240} y={528} s="보컬 마이크" cam={cam} size={32} />
      <Btn x={140} y={560} w={200} h={84} s="MUTE" on={muteK1 ? 'red' : null} size={34} press={k1Press} glow={muteK1 && t >= S10 + 3.3 && t < S11 ? 0.5 + 0.5 * bump(t, S10 + 3.4, 0.6) : 0} />
      <Fader x={240} top={700} bot={1190} y={fY(t)} ghost={t >= S11 + 6.2 && t < S12 + 0.5 ? F_HI : undefined} />
      <Zone r={[430, 480, 560, 780]} fill="#f4f6f8" rx={26} />
      <Label x={540} y={528} s="나가는 소리" cam={cam} size={30} fill={LBL} />
      <line x1={plotX} y1={base} x2={plotX + plotW} y2={base} stroke="#9aa0a8" strokeWidth={6} strokeLinecap="round" />
      <g transform={`translate(${shake} 0)`}>{bars(WIN[0][0], WIN[0][1], WIN[0][2], 1 - wallOut)}</g>
      {bars(WIN[1][0], WIN[1][1], WIN[1][2], 1)}
      <Tag x={600} y={548} s="뮤트부터 풀면" kind="red" size={30} sc={life(t, S11 + 2.2, S11 + 6.0)} />
      <Tag x={440} y={548} s="노래 중일 땐 이렇게" kind="green" size={30} sc={t >= S11 + 6.1 && t < S12 ? pop(t, S11 + 6.1) : 0} />
      {ghostHand > 0 ? <Hand x={240} y={650} ang={-90} op={ghostHand * 0.45} press={inW(t, S11 + 2.1, S11 + 2.25)} /> : null}
      {k1Hand > 0 ? <Hand x={k1HandAt[0]} y={k1HandAt[1]} ang={k1HandAt[2]} op={k1Hand} press={k1Press} /> : null}
      {okK1 > 0 && t < S12 + 0.5 ? <Check x={340} y={F_HI} r={34} sc={okK1} /> : null}
      <Tag x={300} y={F_HI - 70} s="원래 자리까지" kind="ink" size={28} sc={life(t, S11 + 9.4, S12)} />
      <Bubble x={700} y={1060} s="뮤트 좀 풀어주세요!" size={42} tail="up" tx={-140} sc={life(t, S10 + 3.0, S11 + 0.3)} />
    </g>
  );

  // ── 그림 층 ──
  const picOf = (p: Pic) => (p === 'G' ? Gpic : p === 'M' ? Mpic : p === 'K' ? Kpic : K1pic);
  let cur: Pic = 'G';
  let layers: React.ReactNode = null;
  for (const [a, d, from, to, n] of TR) {
    if (t < a) break;
    cur = to;
    if (t < a + d) {
      const pr = tween(t, a, d, 0, 1, 'power2.inOut');
      const toG = to === 'G';
      const u = toG ? 1 - pr : pr; // u = 1이면 그 칸이 판을 다 채운 상태
      const big = toG ? from : to;
      const c = ctr(CELL[n]);
      const kc = CELL[n][2] / P[2];
      layers = (
        <>
          <g opacity={1 - u} transform={lay(c, PC, 1 / kc, u)}>
            {Gpic}
          </g>
          <g opacity={Math.min(1, u * 1.6)} transform={lay(PC, c, kc, 1 - u)}>
            {picOf(big)}
          </g>
        </>
      );
    }
  }
  if (!layers) layers = picOf(cur);

  // ── 판 이름(배지): 그림이 격자가 아닐 때 판 왼쪽 위 ──
  const tip = t < S6 + 1.2 ? (t < S4 ? 5 : 4) : t < S8 + 1.0 ? 3 : t < S10 + 1.7 ? 2 : 1;
  const inPic = (() => {
    for (const [a, d, , to] of TR) if (t >= a && t < a + d) return to === 'G' ? 1 - (t - a) / d : (t - a) / d;
    return cur === 'G' ? 0 : 1;
  })();
  const badgeOp = Math.max(0, Math.min(1, (inPic - 0.5) * 2)) * nameOp; // 당기는 동안은 숨긴다(제목 줄에 같은 이름이 있다, 당긴 그림의 이름표와 겹치지 않게)

  // ── 제목 줄 ──
  const LABELS: [number, string, boolean][] = [
    [0, '실전 음향 · 리허설에서 라이브까지', false],
    [S2, '1 · 객석 걷기', true],
    [S3, '1 · 객석 걷기', false],
    [S4, '2 · PAN 가운데', true],
    [S5, '2 · PAN 가운데', false],
    [S6, '3 · 인도자 선', true],
    [S7, '3 · 인도자 선', false],
    [S8, '4 · 솔로로 찾기', true],
    [S9, '4 · 솔로로 찾기', false],
    [S10, '5 · 늦게 푼 뮤트', true],
    [S11, '5 · 늦게 푼 뮤트', false],
    [S12, '실전 음향 · 팁 5가지', false],
  ];
  const [, lab] = pick(t, LABELS.map(([a, s, r]) => [a, [s, r]] as [number, [string, boolean]]));
  const panelOut = tween(t, S12 + 3.85, 0.4, 0, 1, 'power2.in');
  const endIn = tween(t, S12 + 4.15, 0.4, 0, 1, 'power2.out');
  const lastTag = life(t, S1 + 4.0, S1 + 7.0); // 「마지막은」 덮인 다섯째 칸 위

  // ── 자막 ──
  const caps: [number, React.ReactNode][] = [
    [S1, cap('이번 주 예배 때 신경 써 볼', <><M>다섯 가지</M>를 가져왔어요</>)],
    [S1 + 3.9, cap(<><M>마지막</M>은 중요한데</>, '잘 안 지키는 거니까')],
    [S1 + 6.75, cap(<><M>끝까지</M></>, '봐 주세요')],
    [S2, cap(<>첫 번째, <M>방송실</M>에서는</>, '소리가 딱 좋은데')],
    [S2 + 3.75, cap(<><M>뒷자리</M>는</>, '잘 안 들린대요')],
    [S3, cap('자리마다', <><M>소리</M>가 달라서 그래요</>)],
    [S3 + 2.55, cap('리허설 때 다 같이 연주하면', <>앞, 가운데, 뒤를 <M>걸으며</M> 들어 보고</>)],
    [S3 + 8.2, cap(<><M>페이더</M>로 채널마다</>, '소리 크기를 다시 맞춰 보세요')],
    [S4, cap(<>두 번째, <M>오른쪽</M>에</>, '앉은 분들이')],
    [S4 + 2.7, cap('노래가', <>잘 <M>안</M> 들린대요</>)],
    [S5, cap(<>소리를 좌우로 나누는 <M>팬</M>이</>, '왼쪽으로 가 있으면')],
    [S5 + 4.6, cap(<>오른쪽 <M>스피커</M>엔</>, '목소리가 적게 가요')],
    [S5 + 7.4, cap('목소리 마이크의 팬이', <><M>가운데</M>에 있는지 봐 주세요</>)],
    [S6, cap('세 번째, 인도자가', <><M>마이크</M>를 들고</>)],
    [S6 + 2.85, cap(<><M>앞</M>으로 나오면</>, '자꾸 삐- 소리가 난대요')],
    [S7, cap('메인 스피커 앞에 들어간 마이크가', <>소리를 다시 받아 <M>하울링</M>이 나요</>)],
    [S7 + 5.9, cap('리허설 때', <><M>인도자</M>와 함께</>)],
    [S7 + 7.95, cap(<>넘지 않을 <M>선</M>을</>, '정해 두면 좋아요')],
    [S8, cap('네 번째, 예배 중에', <>어디선가 <M>지지직</M> 소리가 나는데</>)],
    [S8 + 4.6, cap('어느 채널인지', <><M>모를</M> 때가 있죠</>)],
    [S9, cap('솔로는 헤드폰으로', <>한 채널만 골라 듣는 <M>버튼</M>이에요</>)],
    [S9 + 4.35, cap('예배 전에 솔로를 눌러도', <><M>메인 소리</M>가 그대로인지</>)],
    [S9 + 7.95, cap(<>그러니까 <M>PFL</M> 방식인지</>, '확인해 두고')],
    [S9 + 10.85, cap(<><M>하나씩</M></>, '눌러 보세요')],
    [S9 + 12.35, cap('찾고 나면 솔로를', <><M>모두</M> 풀어 두면 좋아요</>)],
    [S10, cap('마지막 다섯 번째,', <>노래가 <M>시작</M>됐는데</>)],
    [S10 + 3.3, cap(<>마이크 <M>뮤트</M>를</>, '안 풀었어요')],
    [S11, cap('이때 급하면', <><M>뮤트부터</M> 풀기 쉬운데</>)],
    [S11 + 3.25, cap('그러면 노래가', <>한꺼번에 <M>확</M> 들어와요</>)],
    [S11 + 6.1, cap(<><M>페이더</M>를</>, '먼저 내리고')],
    [S11 + 7.7, cap(<><M>뮤트</M>를</>, '푼 다음')],
    [S11 + 9.0, cap('페이더를', <><M>천천히</M> 올려 보세요</>)],
    [S12, cap('이번 주일엔 다섯 가지 중에', <><M>하나</M>만 골라서 해 보세요</>)],
    [S12 + 4.15, cap('궁금한 주제가 있으면', <><M>댓글</M>로 남겨 주세요</>)],
  ];
  const [capAt, capNode] = pick(t, caps);

  return (
    <div className="ep aa e23" ref={scope}>
      <Defs icons={ICONS} />

      <div id="title" style={{opacity: 1 - endIn}}>
        <div className="lab">
          <span id="tdot" style={{background: lab && lab[1] ? '#f0443c' : '#ffbe1a'}} />
          {lab ? lab[0] : ''}
        </div>
        <div className="q">
          예배에 당장 적용해볼 <span className="u">팁 5가지</span>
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
              {/* 판에 붙은 것(카메라 밖): 배지 · 「마지막」 딱지 */}
              <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
                {badgeOp > 0 ? (
                  <g opacity={badgeOp} filter="url(#sh-lift)">
                    <rect x={78} y={418} width={84 + NAME[tip].length * 36 + (NAME[tip] === 'PAN' ? -30 : 0)} height={64} rx={32} fill={INK} />
                    <circle cx={110} cy={450} r={26} fill={YEL} />
                    <text x={110} y={463} fontSize={36} fontWeight={900} fill={INK} textAnchor="middle">
                      {D(tip)}
                    </text>
                    <text x={148} y={463} fontSize={34} fontWeight={800} fill="#fff">
                      {NAME[tip]}
                    </text>
                  </g>
                ) : null}
                <Tag x={330} y={568} s="마지막 · 잘 안 지키는 것" kind="yellow" size={40} sc={lastTag} />
              </svg>
            </div>
          </div>
        </div>
      ) : null}

      {/* 끝 화면: 계정 이름만(뮤 없음, 사이트 주소 없음). 맺음말은 다른 편과 같은 자막 한 줄 */}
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
      {SFX.map(([nm, sc0, at, vol], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${nm}.mp3`)} from={scenes[sc0].from + Math.round(at * fps)} volume={vol} />
      ))}
    </div>
  );
};
