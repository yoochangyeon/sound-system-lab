import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {tween, wipe} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import './episode.css';
import {Arrow, GRN, INK, M, type Mon, type NumState, type Pose, POSES, RED, type Sig, Stage, Tag, YEL, along, headOf} from './Stage';

// 09 마이크, 어떻게 잡아야 할까요? 기획서·스토리보드: video/episodes/09-mic-grip/
// 받는 범위 그림(Stage.tsx)은 s1~s6 내내 한 장이다. 손·마이크 자세, 받는 범위, 막대, 손잡이, 딱지, 자막은 모두 시각 t의 식이고,
// 타임라인은 s6·s7 첫머리의 먹색 쓸기만 맡는다. 장면 안 시각은 나레이션의 쉼(silencedetect)과 글자 수로 잰 말의 자리에 맞췄다

const A = 'episodes/09-mic-grip/assets/';
export const SCRIPT: SceneSpec[] = [
  {id: 's1', voice: A + 'voice/s1.mp3'},
  {id: 's2', voice: A + 'voice/s2.mp3', tone: A + 'tone/howl-1k.mp3', toneVolume: 0.22},
  {id: 's3', voice: A + 'voice/s3.mp3'},
  {id: 's4', voice: A + 'voice/s4.mp3'},
  {id: 's5', voice: A + 'voice/s5.mp3'},
  {id: 's6', voice: A + 'voice/s6.mp3'},
  {id: 's7', length: 2.6},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]
const SFX: [string, number, number][] = [
  ['pop', 0, 0],
  ['pop', 0, 3.0],
  ['click', 1, 4.3],
  ['click', 2, 3.9],
  ['click', 3, 9.2],
  ['click', 4, 8.9],
  ['whoosh', 5, -0.35],
  ['ding', 5, 1.8],
  ['ding', 5, 5.65],
];

type Step = [at: number, dur: number, to: number, ease?: string];
const kf = (t: number, v0: number, steps: Step[]) => steps.reduce((v, [at, dur, to, ease = 'power2.inOut']) => (t < at ? v : tween(t, at, dur, v, to, ease)), v0);
const bump = (t: number, at: number, dur = 0.35) => (t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur));
const pop = (t: number, at: number) => (t < at ? 0 : tween(t, at, 0.35, 0.4, 1, 'back.out(2.5)'));
function pick<T>(t: number, list: [number, T][]): [number, T] {
  let cur = list[0];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}
const inAny = (t: number, list: [number, number][]) => list.some(([a, b]) => t >= a && t < b);
/** 보였다 사라지는 것의 크기: at에 톡 나오고 end에 0.2초 동안 줄어든다 */
const life = (t: number, at: number, end: number) => (t < at || t >= end ? 0 : Math.min(pop(t, at), tween(t, end - 0.2, 0.2, 1, 0)));

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const S = scenes.map((s) => s.from / fps);
  const [, t2, t3, t4, t5, t6, t7] = S;
  const tone = scenes[1] ? scenes[1].toneFrom / fps : 0;

  const scope = useGsapTimeline<HTMLDivElement>(
    ({timeline: tl}) => {
      wipe(tl, '#wipe', t6, INK);
      wipe(tl, '#wipe', t7, INK);
    },
    {dependencies: [scenes]},
  );

  // 마이크 자세: [시각, 걸리는 초, 자세]. 장면 끝에는 늘 바른 자세로 돌아온다
  const poseSteps: [number, number, keyof typeof POSES][] = [
    [t3 + 3.86, 0.6, 'side'],
    [t3 + 6.6, 0.6, 'ok'],
    [t4 + 3.94, 0.6, 'close'],
    [t4 + 7.54, 0.7, 'far'],
    [t4 + 11.6, 0.6, 'ok'],
    [t5 + 3.1, 0.5, 'half'],
    [t5 + 4.3, 0.5, 'ok'],
    [t5 + 8.86, 0.7, 'tilt'],
    [t5 + 11.6, 0.7, 'ok'],
  ];
  const ax = (k: 'x' | 'y' | 'deg') => kf(t, POSES.ok[k], poseSteps.map(([at, d, p]) => [at, d, POSES[p][k]] as Step));
  // 머리가 입 쪽으로 까딱(번호 2), 주먹이 끼워질 때 6px 밀림
  const nod = 4 * bump(t, t3 + 1.7, 0.3);
  const push = 6 * bump(t, t4 + 2.0, 0.3);
  const base: Pose = {x: ax('x'), y: ax('y'), deg: ax('deg') + nod};
  const pose: Pose = {...base, x: base.x + push * Math.cos((base.deg * Math.PI) / 180), y: base.y + push * Math.sin((base.deg * Math.PI) / 180)};

  const handS = kf(t, 20, [[2.6, 0.5, 135], [t2 + 3.9, 0.5, 20], [t2 + 11.95, 0.4, 135]]);
  const open = kf(t, 1, [[2.6, 0.4, 0], [4.8, 0.6, 1]]);
  const morph = kf(t, 1, [[3.2, 0.01, 0], [t2 + 6.7, 0.6, 1], [t2 + 11.95, 0.5, 0]]);
  const redOn: [number, number][] = [[-1, 2.8], [t2 + 6.7, t2 + 11.95], [t4 + 10.4, t4 + 11.6], [t5 + 9.2, t5 + 11.8]];
  const red = Math.max(...redOn.map(([a, b]) => Math.min(tween(t, a, 0.4, 0, 1), tween(t, b, 0.4, 1, 0))));
  const blink = Math.max(...[t2 + 7.0, t2 + 7.4, t4 + 10.5, t4 + 10.9, t5 + 9.4, t5 + 9.8].map((at) => bump(t, at, 0.3)));

  const sigAt = (tau: number) =>
    pick<Sig>(tau, [
      [-9, 'r'],
      [2.6, 'g'],
      [t2 + 6.9, 'r'],
      [t2 + 9.0, 'R'],
      [t2 + 12.0, 'g'],
      [t3 + 3.86, 'dull'],
      [t3 + 6.9, 'g'],
      [t4 + 3.94, 'boom'],
      [t4 + 7.54, 'weak'],
      [t4 + 10.4, 'mix'],
      [t4 + 11.6, 'g'],
      [t5 + 3.1, 'weak'],
      [t5 + 4.4, 'g'],
      [t5 + 9.2, 'r'],
      [t5 + 10.4, 'R'],
      [t5 + 11.7, 'g'],
    ])[1];
  const monAt = (tau: number) =>
    pick<Mon | null>(tau, [
      [-9, 'r'],
      [2.6, null],
      [7.4, 'k'],
      [t2, null],
      [t2 + 6.7, 'r'],
      [t2 + 9.0, 'R'],
      [t2 + 12.0, null],
      [t4 + 9.6, 'K'],
      [t4 + 11.8, null],
      [t5 + 0.25, 'k'],
      [t5 + 9.2, 'r'],
      [t5 + 10.4, 'R'],
      [t5 + 11.9, 'k'],
      [t6 + 3.8, null],
    ])[1];

  // 방송실 콘솔: 손·마이크가 움직인 순간 막대가 0.4초에 따라간다
  const voice = kf(t, 0.55, [
    [5.0, 0.4, 0.85],
    [t2 + 9.0, 0.6, 0.98],
    [t2 + 12.0, 0.4, 0.85],
    [t3 + 3.9, 0.4, 0.35],
    [t3 + 6.7, 0.4, 0.85],
    [t4 + 7.6, 0.4, 0.3],
    [t4 + 9.25, 0.5, 0.75],
    [t4 + 11.7, 0.4, 0.85],
    [t5 + 3.2, 0.4, 0.5],
    [t5 + 4.4, 0.4, 0.85],
    [t5 + 9.0, 0.4, 0.3],
    [t5 + 10.4, 0.5, 0.98],
    [t5 + 11.8, 0.4, 0.85],
  ]);
  const voiceRedOn: [number, number][] = [[-1, 2.8], [t2 + 6.9, t2 + 12.0], [t4 + 10.4, t4 + 11.7], [t5 + 10.4, t5 + 11.8]];
  const voiceRed = Math.max(...voiceRedOn.map(([a, b]) => Math.min(tween(t, a, 0.4, 0, 1), tween(t, b, 0.4, 1, 0))));
  const faded = Math.min(tween(t, t3 + 5.4, 0.3, 0, 1), tween(t, t3 + 6.7, 0.3, 1, 0));
  const low = kf(t, 0.4, [[t4 + 4.9, 0.5, 0.92], [t4 + 7.6, 0.4, 0.4]]);
  const lowRed = Math.min(tween(t, t4 + 4.9, 0.5, 0, 1), tween(t, t4 + 7.6, 0.4, 1, 0));
  const lowShake = 6 * Math.sin(2 * Math.PI * 12 * t) * (bump(t, t4 + 6.3, 0.4) + bump(t, t4 + 6.8, 0.4));
  const knob = kf(t, -30, [[t4 + 9.2, 0.5, 45], [t4 + 11.6, 0.5, -30]]);
  // 게인 손잡이는 쓰는 장면(s4 돌림, s6 「그대로」)에만 나온다(2026-12-12 사용자 결정: 움직이지도 상태를 알리지도 않는 부품은 띄워 두지 않는다)
  const knobOn = Math.max(Math.min(tween(t, t4 + 0.3, 0.35, 0, 1), tween(t, t5, 0.3, 1, 0)), Math.min(tween(t, t6 + 0.5, 0.35, 0, 1), tween(t, t7, 0.2, 1, 0)));
  const [noteAt, note] = pick<{text: string; row: 'v' | 'l'; color: string} | null>(t, [
    [0, null],
    [t3 + 5.4, {text: '작고 탁함', row: 'v', color: '#ff8a84'}],
    [t3 + 6.7, null],
    [t4 + 6.3, {text: '웅웅', row: 'l', color: '#ff8a84'}],
    [t4 + 7.6, null],
    [t6 + 1.0, {text: '그대로', row: 'v', color: YEL}],
    [t7, null],
  ]);

  const problem = inAny(t, [[0, 2.6], [t2 + 4.2, t2 + 11.95], [t3 + 3.9, t3 + 6.6], [t4 + 3.94, t4 + 7.54], [t4 + 10.4, t4 + 11.6], [t5 + 3.1, t5 + 4.3], [t5 + 8.86, t5 + 11.6]]);
  const monDy = -10 * (bump(t, t5 + 0.25, 0.3) + bump(t, t6 + 2.7, 0.3));

  // 그림 위 번호: 빈 고리(s1) → 제 장면에서 켜짐 → 작게 켜진 채 남음 → s6에서 넷이 차례로 반짝
  const nums = [0, 1, 2, 3].map((i): [NumState, number] => {
    const on = S[i + 1];
    const spot = 3.0 + 0.25 * i;
    if (t < spot) return ['none', 1];
    if (t < on) return ['off', pop(t, spot)];
    const flash = t6 + 1.8 + 0.3 * i;
    if (t >= t6 && t >= flash) return t < flash + 1.2 ? ['on', pop(t, flash)] : ['lit', 1];
    if (t < S[i + 2] || (i === 3 && t < t6)) return ['on', pop(t, on)];
    return ['lit', 1];
  });

  const head = headOf(pose);
  const okHead = headOf(POSES.ok);
  // 거리 표시(입 ~ 머리): 입과 머리를 잇는 선 아래 65px에 양쪽 화살표
  const n: [number, number] = [-Math.sin((27 * Math.PI) / 180), Math.cos((27 * Math.PI) / 180)];
  const dLen = Math.hypot(head[0] - M[0], head[1] - M[1]) - 60;
  const distOn = Math.min(tween(t, t4 + 2.0, 0.35, 0, 1), tween(t, t5, 0.3, 1, 0));
  const loop2 = t >= t2 + 9.0 && t < t2 + 11.95;
  const loop5 = t >= t5 + 10.4 && t < t5 + 11.6;
  const ringP = (k: number) => (t - tone - 0.28 * k) / 1.1;

  const under = (
    <>
      {/* s5: 몸통 끝에서 뒤쪽으로 뻗어 모니터 앞면에 닿는 점선(가장 덜 받는 쪽) */}
      {t >= t5 + 4.9 && t < t5 + 8.86 ? <Arrow p={along(okHead, 27, 252)} q={along(okHead, 27, 252 + 148 * tween(t, t5 + 4.9, 0.6, 0.05, 1))} color={INK} w={7} dash /> : null}
    </>
  );

  const fist = Math.min(tween(t, t4 + 1.65, 0.35, 0, 1, 'power2.out'), tween(t, t4 + 3.6, 0.3, 1, 0));
  const sendOn = t >= t6 + 3.84 && t < t7;
  const sendX = tween(t, t6 + 3.84, 0.4, 40, 130, 'power2.out') + 20 * (bump(t, t6 + 4.4, 0.3) + bump(t, t6 + 4.75, 0.3));

  const overlays = (
    <>
      {/* 이름표: 부품이 처음 나올 때 */}
      {t < t2 ? (
        <>
          <text x={200} y={1096} fontSize={28} fontWeight={700} fill={INK} textAnchor="middle">
            노래하는 사람
          </text>
        </>
      ) : null}
      {t < t2 || (t >= t5 && t < t5 + 2.4) ? (
        <text x={860} y={1096} fontSize={28} fontWeight={700} fill={INK} textAnchor="middle">
          모니터 스피커
        </text>
      ) : null}
      {t >= 3.1 && t < 4.9 ? (
        <g opacity={Math.min(tween(t, 3.1, 0.3, 0, 1), tween(t, 4.6, 0.3, 1, 0))}>
          <text x={500} y={586} fontSize={28} fontWeight={700} fill={INK} textAnchor="middle">
            마이크 머리
          </text>
          <path d="M480 598 L440 712" stroke={INK} strokeWidth={3} />
          <text x={700} y={905} fontSize={28} fontWeight={700} fill={INK} textAnchor="middle">
            몸통
          </text>
          <text x={650} y={800} fontSize={28} fontWeight={700} fill={INK} textAnchor="middle">
            손
          </text>
        </g>
      ) : null}
      {t >= t2 + 0.3 && t < t2 + 3.9 ? (
        <g opacity={tween(t, t2 + 0.3, 0.3, 0, 1)}>
          <text x={320} y={925} fontSize={28} fontWeight={700} fill={INK} textAnchor="middle">
            뒤쪽 구멍
          </text>
          <path d="M385 895 L474 818" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}

      {/* s1 */}
      {t < 2.6 ? (
        <>
          <Tag x={470} y={466} text="손이 머리를 감쌈" bg={RED} scale={tween(t, 2.4, 0.2, 1, 0)} />
          <text x={430} y={575} fontSize={30} fontWeight={800} fill={RED} textAnchor="middle">
            받는 범위 = 사방
          </text>
          <text x={760} y={650} fontSize={120} fontWeight={900} fill={YEL} textAnchor="middle" transform={`translate(760 600) scale(${pop(t, 1.2)}) translate(-760 -600)`} stroke={INK} strokeWidth={3}>
            ?
          </text>
        </>
      ) : null}
      {life(t, 4.9, 7.4) > 0 ? <Tag x={320} y={490} text="받는 범위(눈에 안 보임)" bg={YEL} fg={INK} scale={life(t, 4.9, 7.4)} /> : null}
      {life(t, 7.4, t2) > 0 ? <Tag x={500} y={575} text="뒤의 소리: 옅어지며 지나감" scale={life(t, 7.4, t2)} /> : null}

      {/* s2 */}
      {life(t, t2 + 2.1, t2 + 3.9) > 0 ? (
        <g className="s3" transform={`translate(690 900) scale(${life(t, t2 + 2.1, t2 + 3.9)})`}>
          <circle r={30} fill={GRN} />
          <path d="M-15 0 L-3 12 L17 -12" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
        </g>
      ) : null}
      {life(t, t2 + 5.3, t2 + 6.7) > 0 ? <Tag x={240} y={880} text="뒤쪽 구멍이 손에 막힘" bg={RED} scale={life(t, t2 + 5.3, t2 + 6.7)} /> : null}
      {t >= t2 + 6.7 && t < t2 + 9.0 ? (
        <text x={430} y={575} fontSize={30} fontWeight={800} fill={RED} textAnchor="middle" opacity={tween(t, t2 + 6.7, 0.3, 0, 1)}>
          받는 범위 = 사방
        </text>
      ) : null}
      {loop2 ? (
        <>
          <Arrow p={[790, 950]} c={[700, 790]} q={[500, 800]} color={RED} w={t < t2 + 9.6 ? 6 : t < t2 + 10.2 ? 12 : 18} draw={tween(t, t2 + 9.0, 0.6, 0, 1)} />
          <Tag x={460} y={590} text="스피커 → 마이크 → 스피커" bg={RED} scale={pop(t, t2 + 9.0)} />
        </>
      ) : null}
      {[0, 1, 2].map((k) =>
        ringP(k) > 0 && ringP(k) < 1 ? <circle key={k} cx={okHead[0]} cy={okHead[1]} r={60 + 180 * ringP(k)} fill="none" stroke={INK} strokeWidth={6} opacity={0.7 * (1 - ringP(k))} /> : null,
      )}

      {/* s3 */}
      {t >= t3 + 1.4 && t < t3 + 3.86 ? (
        <>
          <Arrow p={along(okHead, 27, -45)} q={along(okHead, 27, -45 - (125 - 16) * tween(t, t3 + 1.4, 0.4, 0, 1))} color={INK} w={20} draw={1} />
          <Arrow p={along(okHead, 27, -45)} q={along(okHead, 27, -45 - (125 - 18) * tween(t, t3 + 1.4, 0.4, 0, 1))} color={YEL} w={12} draw={1} />
          <Tag x={410} y={550} text="머리 → 입" scale={pop(t, t3 + 1.6)} />
        </>
      ) : null}
      {life(t, t3 + 4.3, t3 + 6.6) > 0 ? <Tag x={590} y={575} text="옆구리가 입을 향함" bg={RED} scale={life(t, t3 + 4.3, t3 + 6.6)} /> : null}

      {/* s4 */}
      {fist > 0 ? (
        <g className="s3" opacity={fist} transform={`translate(340 ${720 - 110 * (1 - Math.min(1, (t - t4 - 1.65) / 0.35))})`}>
          <circle r={38} fill="#ffd9b8" stroke={INK} strokeWidth={3} />
          <path d="M-18 -20V20 M0 -24V24 M18 -20V20" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      {distOn > 0 && dLen > 12 ? (
        <g opacity={distOn}>
          <Arrow p={[M[0] + n[0] * 65 + dLen / 2 * Math.cos(0.471), M[1] + n[1] * 65 + dLen / 2 * Math.sin(0.471)]} q={[M[0] + n[0] * 65, M[1] + n[1] * 65]} color={INK} w={6} />
          <Arrow p={[M[0] + n[0] * 65 + dLen / 2 * Math.cos(0.471), M[1] + n[1] * 65 + dLen / 2 * Math.sin(0.471)]} q={[M[0] + n[0] * 65 + dLen * Math.cos(0.471), M[1] + n[1] * 65 + dLen * Math.sin(0.471)]} color={INK} w={6} />
        </g>
      ) : null}
      {life(t, t4 + 2.0, t4 + 3.94) > 0 ? <Tag x={380} y={850} text="주먹 하나" scale={life(t, t4 + 2.0, t4 + 3.94)} /> : null}
      {life(t, t4 + 8.0, t4 + 10.4) > 0 ? <Tag x={490} y={530} text="물결이 가늘어짐" scale={life(t, t4 + 8.0, t4 + 10.4)} /> : null}
      {life(t, t4 + 10.4, t4 + 11.6) > 0 ? <Tag x={490} y={550} text="키운 만큼 스피커 소리도 커짐" bg={RED} scale={life(t, t4 + 10.4, t4 + 11.6)} /> : null}

      {/* s5 */}
      {life(t, t5 + 3.7, t5 + 4.4) > 0 ? (
        <g transform={`translate(710 930) scale(${life(t, t5 + 3.7, t5 + 4.4)})`}>
          <path d="M-30 -30 L30 30 M30 -30 L-30 30" stroke={RED} strokeWidth={16} strokeLinecap="round" />
        </g>
      ) : null}
      {life(t, t5 + 6.2, t5 + 8.86) > 0 ? (
        <>
          <Tag x={600} y={790} text="가장 덜 받는 쪽" scale={life(t, t5 + 6.2, t5 + 8.86)} />
          <g className="s3" transform={`translate(925 1028) scale(${life(t, t5 + 6.2, t5 + 8.86)})`}>
            <circle r={26} fill={GRN} />
            <path d="M-13 0 L-3 10 L14 -10" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
          </g>
        </>
      ) : null}
      {life(t, t5 + 9.2, t5 + 11.6) > 0 ? <Tag x={550} y={550} text="머리가 모니터를 향함" bg={RED} scale={life(t, t5 + 9.2, t5 + 11.6)} /> : null}
      {loop5 ? <Arrow p={[800, 1000]} c={[760, 1040]} q={[700, 985]} color={RED} w={t < t5 + 10.8 ? 8 : t < t5 + 11.2 ? 14 : 20} draw={tween(t, t5 + 10.4, 0.4, 0, 1)} /> : null}

      {/* s6: 게인 손잡이 둘레의 노란 고리(「그대로」), 번호 옆 딱지, 보내기 화살표 */}
      {t >= t6 + 1.0 && t < t6 + 1.7 ? <circle cx={900} cy={1214} r={44 + 60 * ((t - t6 - 1.0) / 0.7)} fill="none" stroke={YEL} strokeWidth={7} opacity={1 - (t - t6 - 1.0) / 0.7} /> : null}
      {t >= t6 + 1.8 && t < t7
        ? (
            [
              [630, 712, '몸통'],
              [410, 584, '입으로'],
              [380, 852, '주먹 하나'],
              [655, 790, '모니터는 뒤에'],
            ] as [number, number, string][]
          ).map(([x, y, s], i) => {
            const at = t6 + 1.8 + 0.3 * i;
            return t >= at ? <Tag key={s} x={x - 30 * (1 - tween(t, at, 0.25, 0, 1, 'power2.out'))} y={y} text={s} scale={pop(t, at)} /> : null;
          })
        : null}
      {sendOn ? (
        <g className="s3" transform={`translate(${sendX} -510) translate(590 1015) scale(${pop(t, t6 + 3.84)}) translate(-590 -1015)`}>
          <path d="M510 990 H660 V965 L735 1015 L660 1065 V1040 H510Z" fill={YEL} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <text x={590} y={1027} fontSize={34} fontWeight={800} fill={INK} textAnchor="middle">
            보내기
          </text>
        </g>
      ) : null}
    </>
  );

  const ventFlash = bump(t, t2 + 4.0, 0.4) + bump(t, 2.9, 0.4);
  const squeeze = bump(t, t2 + 2.1, 0.15) + bump(t, t6 + 1.8, 0.15);

  const [captionAt, caption] = pick<React.ReactNode>(t, [
    [0, <><span>마이크 드는 분들께</span><span>방송실의 <mark>부탁 네 가지</mark></span></>],
    [4.8, <><span>마이크는 <mark>앞</mark>을 잘 받고</span><span>뒤는 흘려보내요</span></>],
    [t2, <><span>머리 말고</span><span><mark>몸통</mark>을 잡아 주세요</span></>],
    [t2 + 3.72, <><span>머리를 감싸면</span><span><mark>사방</mark>의 소리를 다 받아요</span></>],
    [t2 + 8.96, <><span>스피커 소리까지 받아</span><span><mark>삐-</mark> 소리가 나요</span></>],
    [t3, <><span>마이크 <mark>머리</mark>가</span><span>입을 향하게 해 주세요</span></>],
    [t3 + 3.86, <><span>옆구리에 대면</span><span><mark>작고 탁해져요</mark></span></>],
    [t4, <><span>입과의 거리는</span><span><mark>주먹 하나</mark></span></>],
    [t4 + 3.94, <><span>바짝 붙이면</span><span>낮은 소리가 <mark>웅웅</mark></span></>],
    [t4 + 7.54, <><span>멀어지면 더 키워야 해서</span><span><mark>삐-</mark> 소리가 나기 쉬워요</span></>],
    [t5, <><span>머리를 <mark>모니터</mark> 쪽으로</span><span>기울이지 마세요</span></>],
    [t5 + 4.89, <><span>모니터는 마이크가</span><span><mark>덜 받는 뒤쪽</mark>에 둬요</span></>],
    [t5 + 8.86, <><span>머리가 모니터를 향하면</span><span>바로 <mark>삐-</mark></span></>],
    [t6, <><span>손잡이보다</span><span><mark>잡는 법</mark>이 먼저예요</span></>],
    [t6 + 3.84, <><span>마이크 드는 분들께</span><span>이 영상을 <mark>보내 주세요</mark></span></>],
    [t7, null],
  ]);

  // 뮤: 갸웃(문제) → 기본 → 웃음. 표정이 바뀔 때 한 번 튄다
  const [mueAt, face] = pick<string>(t, [
    [0, 'question'],
    [2.6, 'base'],
    [t2 + 4.4, 'question'],
    [t2 + 11.95, 'base'],
    [t3 + 3.9, 'question'],
    [t3 + 6.6, 'base'],
    [t4 + 10.4, 'question'],
    [t4 + 11.6, 'base'],
    [t5 + 8.9, 'question'],
    [t5 + 11.7, 'base'],
    [t6 + 5.65, 'joy'],
  ]);
  const flinch = [t2 + 4.4, t5 + 10.4].some((at) => t >= at && t < at + 0.5) ? -7 * Math.sin((2 * Math.PI * (t - (t < t5 ? t2 + 4.4 : t5 + 10.4))) / 0.5) : 0;
  const shown = t < t7;
  const titleOn = tween(t, t7, 0.3, 1, 0);

  return (
    <div className="ep aa e09" ref={scope}>
      <Defs />

      <div id="title" style={{opacity: titleOn}}>
        <div className="lab">
          <span id="tdot" style={{background: problem ? RED : YEL}} />
          싱어팀에게 보내 주세요
        </div>
        <div className="q">
          마이크, 어떻게 <span className="u">잡아야</span> 할까요?
        </div>
      </div>

      {shown ? (
        <>
          <Stage
            s={{
              t,
              pose,
              handS,
              squeeze,
              ventRed: handS < 60,
              ventFlash: Math.min(1, ventFlash),
              open,
              morph,
              red,
              blink,
              sigAt,
              monAt,
              voice,
              low,
              voiceRed,
              lowRed,
              faded,
              lowShake,
              knob,
              knobOn,
              note: note ? {...note, scale: pop(t, noteAt)} : null,
              monRed: red > 0.5 && (monAt(t) === 'r' || monAt(t) === 'R' || monAt(t) === 'K'),
              monDy,
              nums,
              under,
              children: overlays,
            }}
          />
          <div className="mue" style={{left: 64, top: 1108, width: 176, height: 166, transform: `rotate(${flinch}deg) scale(${1 + 0.12 * bump(t, mueAt)})`}}>
            <svg viewBox="-6 0 212 200">
              <use href={`#mue-${face}`} />
            </svg>
          </div>
        </>
      ) : null}

      {/* 7. 끝 화면: 뮤와 계정 이름만(사이트 주소 없음) */}
      {t >= t7 ? (
        <>
          <div className="mue" style={{left: 350, top: 620, width: 380, height: 358, transform: `translateY(${tween(t, t7, 0.45, 30, 0, 'power2.out')}px) scale(${tween(t, t7, 0.45, 0.8, 1, 'back.out(2.5)')})`}}>
            <svg viewBox="-6 0 212 200">
              <use href="#mue-base" />
            </svg>
          </div>
          <div className="end" style={{opacity: tween(t, t7 + 0.5, 0.3, 0, 1), transform: `translateY(${tween(t, t7 + 0.5, 0.3, 24, 0, 'power2.out')}px)`}}>
            뮤트 좀 풀어주세요
            <small>unmute_please_</small>
          </div>
        </>
      ) : null}

      {caption ? (
        <div className="caption" style={captionAt > 0 ? {transform: `translateY(${tween(t, captionAt, 0.3, 24, 0, 'power2.out')}px)`, opacity: tween(t, captionAt, 0.3, 0, 1)} : undefined}>
          {caption}
        </div>
      ) : null}

      <div id="wipe" className="wipe" />

      <Voices scenes={scenes} />
      {SFX.map(([name, scene, at], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${name}.mp3`)} from={scenes[scene].from + Math.round(at * fps)} />
      ))}
    </div>
  );
};
