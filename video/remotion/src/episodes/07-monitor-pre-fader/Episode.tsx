import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {tween, wipe} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
// 마이크 스탠드·스피커 그림은 04편 것을 그대로 부른다(04편 폴더는 게시한 편이라 바뀌지 않는다)
import {ICONS} from '../04-gain-before-fader/icons';
import './episode.css';
import {GREEN, INK, RED, Rig, type TapState, thick, V, YELLOW} from './Rig';

// 07 모니터 소리, 왜 같이 줄까요? 기획서·스토리보드: video/episodes/07-monitor-pre-fader/
// 갈림길 그림(Rig.tsx)은 편 내내 하나다. 페이더·손잡이·떼는 자리·딱지·자막은 모두 시각 t의 식으로 정하고,
// 타임라인은 5장면 첫머리의 먹색 쓸기만 맡는다. 장면 안 시각은 나레이션의 쉼(silencedetect)에 맞췄다

const A = 'episodes/07-monitor-pre-fader/assets/';
export const SCRIPT: SceneSpec[] = [
  {id: 's1', voice: A + 'voice/s1.mp3'},
  {id: 's2', voice: A + 'voice/s2.mp3'},
  {id: 's3', voice: A + 'voice/s3.mp3'},
  {id: 's4', voice: A + 'voice/s4.mp3'},
  {id: 's5', voice: A + 'voice/s5.mp3'},
  {id: 's6', voice: A + 'voice/s6.mp3'},
  {id: 's7', length: 2.6},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]
const SFX: [string, number, number][] = [
  ['pop', 0, 0],
  ['click', 0, 2.6],
  ['click', 2, 3.3],
  ['click', 3, 2.7],
  ['whoosh', 4, 0],
  ['click', 4, 2.5],
  ['click', 4, 6.6],
  ['ding', 4, 8.6],
  ['ding', 5, 8.3],
];

type Step = [at: number, dur: number, to: number, ease?: string];
/** 값이 차례로 바뀐다: v0에서 시작해 at초에 dur초 동안 to로 */
const kf = (t: number, v0: number, steps: Step[]) => steps.reduce((v, [at, dur, to, ease = 'power2.inOut']) => (t < at ? v : tween(t, at, dur, v, to, ease)), v0);
/** at초에 한 번 부풀었다 돌아온다(0 → 1 → 0) */
const bump = (t: number, at: number, dur = 0.35) => (t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur));
/** 톡 튀어나온다 */
const pop = (t: number, at: number) => (t < at ? 0 : tween(t, at, 0.4, 0.5, 1, 'back.out(2.5)'));
/** [시각, 값] 목록에서 지금 값과 그 값이 된 시각 */
function pick<T>(t: number, list: [number, T][]): [number, T | null] {
  let cur: [number, T | null] = [0, null];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}

/** side: 왼쪽에서 가로로 들어온다(아래 글자를 가리지 않게) */
const Finger: React.FC<{x: number; y: number; on: number; side?: boolean}> = ({x, y, on, side}) => (
  <svg className="hand" width={1} height={1} style={{left: x - (side ? (1 - on) * 110 : 0), top: y + (side ? 0 : (1 - on) * 110), opacity: Math.min(1, on * 2)}}>
    <g transform={`rotate(${side ? 90 : -28})`}>
      <rect x={-21} y={-4} width={42} height={124} rx={21} fill="#ffe2c2" stroke={INK} strokeWidth={4} />
      <rect x={-11} y={4} width={22} height={18} rx={8} fill="#fff6ea" stroke={INK} strokeWidth={3} />
    </g>
  </svg>
);

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const S = scenes.map((s) => s.from / fps);
  const [, t2, t3, t4, t5, t6, t7] = S;
  const between = (a: number, b: number) => t >= a && t < b;

  const scope = useGsapTimeline<HTMLDivElement>(({timeline: tl}) => wipe(tl, '#wipe', t5, INK), {dependencies: [scenes]});

  // 페이더 손잡이가 내려간 거리(px). 「내려감」은 1·3·4장면 모두 115px을 0.7초에 간다
  const capSteps: Step[] = [
    [2.6, 0.7, 115],
    [t2, 0.4, 0],
    [t2 + 4.2, 0.5, 50],
    [t2 + 4.8, 0.5, 0],
    [t3 + 3.3, 0.7, 115],
    [t3 + 7.8, 0.5, 144],
    [t4, 0.4, 0],
    [t4 + 2.7, 0.7, 115],
    [t4 + 4.0, 0.5, 0],
    ...[0, 1, 2].flatMap((k): Step[] => [
      [t4 + 4.8 + 1.2 * k, 0.6, 115],
      [t4 + 5.4 + 1.2 * k, 0.6, 0],
    ]),
    [t5, 0.001, 0],
    [t5 + 2.5, 0.5, 50],
    [t5 + 8.2, 0.5, 115],
    [t5 + 8.75, 0.5, 0],
    [t6 + 5.2, 0.7, 130],
    [t6 + 5.9, 0.7, 0],
    [t6 + 6.6, 0.7, 130],
    [t6 + 7.3, 0.7, 0],
  ];
  const capAt = (tau: number) => kf(tau, 0, capSteps);
  const knobAt = (tau: number) => kf(tau, 0, [[t2 + 7.5, 0.6, -60], [t2 + 8.3, 0.6, 0]]);
  // 길을 새로 그리는 세 곳(2·4장면 첫머리에 손잡이가 돌아온 뒤, 5장면 쓸기)에서는 그 전에 나간 알갱이를 잊는다
  const reset = t >= t5 ? t5 + 0.01 : t >= t4 + 0.4 ? t4 + 0.4 : t >= t2 + 0.4 ? t2 + 0.4 : -1;
  const amt = (tau: number) => thick(capAt(Math.max(tau, reset)));
  // 모니터 길이 페이더를 따르는 때(포스트): 1장면, 3장면~4장면 뿌리가 옮겨 갈 때까지, 5장면 스위치를 누를 때까지
  const dep = (tau: number) => {
    const x = Math.max(tau, reset);
    return x < t2 || (x >= t3 && x < t4 + 1.0) || (x >= t5 && x < t5 + 6.8);
  };
  const geo = kf(t, 0, [[t4 + 0.6, 0.8, 1], [t5, 0.001, 0], [t5 + 6.6, 0.8, 1]]);
  const cand = between(t2 + 9.0, t3) || between(t5, t5 + 3.0);
  const alt = between(t2 + 9.2, t2 + 9.7) ? 1 : between(t2 + 9.7, t3) ? 2 : 0;

  const [, tapPre] = pick<TapState>(t, [[0, 'none'], [t2 + 9.2, 'cand'], [t3, 'off'], [t4 + 1.0, 'on'], [t5, 'cand'], [t5 + 3.0, 'off'], [t5 + 7.0, 'on']]);
  const [, tapPost] = pick<TapState>(t, [[0, 'none'], [t2 + 9.2, 'cand'], [t3, 'on'], [t3 + 3.6, 'red'], [t4, 'on'], [t4 + 1.0, 'off'], [t5, 'cand'], [t5 + 3.0, 'red'], [t5 + 7.0, 'off']]);
  const tapScale = 1 + 0.3 * Math.max(...[t2 + 9.2, t3, t3 + 3.6, t4 + 1.0, t5 + 3.0, t5 + 7.0].map((at) => bump(t, at)));

  // 손가락이 페이더를 잡고 있는 구간
  const hand = Math.max(
    ...[[1.5, 6.6], [t3 + 2.8, t3 + 9.5], [t4 + 2.2, t4 + 8.5], [t5 + 2.0, t5 + 4.4], [t5 + 7.9, t5 + 9.3], [t6 + 4.8, t6 + 8.2]].map(([a, b]) =>
      Math.min(tween(t, a, 0.3, 0, 1, 'power2.out'), tween(t, b, 0.25, 1, 0, 'power2.in')),
    ),
  );
  const cap = capAt(t);
  const capX = between(t5 + 0.9, t5 + 1.5) ? 7 * Math.sin((2 * Math.PI * (t - t5 - 0.9)) / 0.3) : 0;
  const press = Math.min(tween(t, t5 + 6.2, 0.3, 0, 1, 'power2.out'), tween(t, t5 + 7.1, 0.25, 1, 0, 'power2.in'));

  const problem = between(2.9, t2) || between(t3 + 3.6, t4) || between(t5 + 3.0, t5 + 6.8);
  const [tagAt, tag] = pick<string | null>(t, [
    [4.7, '모니터도 ↓'],
    [t2, null],
    [t3 + 1.4, '뒤에서 떼요'],
    [t3 + 5.4, '같이 줄어요'],
    [t3 + 6.7, '뒤 = 포스트'],
    [t4, null],
    [t4 + 1.4, '앞에서 떼요'],
    [t4 + 3.6, '그대로예요'],
    [t4 + 5.7, '앞 = 프리'],
    [t5, null],
    [t5 + 4.6, '따라 줄어요'],
    [t5 + 6.8, '프리로 바꿔요'],
    [t5 + 8.4, '그대로예요'],
    [t6, '앞 = 프리'],
    [t6 + 5.9, '메인 = 페이더'],
  ]);
  const term = (name: string, text: string) => (
    <>
      <b>{name}</b>
      <small>{text}</small>
    </>
  );
  const swOn = tween(t, t5 + 6.6, 0.25, 1, 0, 'power2.inOut'); // 1 = POST, 0 = PRE
  const [darkAt, dark] = pick<React.ReactNode>(t, [
    [t2, '소리의 길 = 둘'],
    [t2 + 3.5, '메인 스피커 길 = 페이더'],
    [t2 + 6.1, '모니터 길 = AUX 샌드'],
    [t2 + 9.0, '어디서 떼어 보낼까?'],
    [t3, <span>페이더 <b>뒤</b></span>],
    [t3 + 6.7, term('포스트 페이더', '페이더를 지난 뒤에 떼어 보낸다')],
    [t4, <span>페이더 <b>앞</b></span>],
    [t4 + 5.7, term('프리 페이더', '페이더를 지나기 전에 떼어 보낸다')],
    [t5, '리허설 때 확인'],
    [
      t5 + 5.2,
      <>
        <span className="tiny">그 모니터 AUX 샌드의 스위치</span>
        <div className="sw" style={{transform: `scale(${1 - 0.05 * bump(t, t5 + 6.55, 0.3)})`}}>
          <div className="alu" style={{left: 7 + 200 * swOn}} />
          <span style={{color: swOn < 0.5 ? INK : '#9aa0a8'}}>PRE</span>
          <span style={{color: swOn < 0.5 ? '#9aa0a8' : INK}}>POST</span>
        </div>
        <span className="tiny">바꾸는 자리는 기종마다 달라요</span>
      </>,
    ],
    [t6, <span>모니터 = <b>프리 페이더</b></span>],
    [t6 + 4.7, <span>두 길은 <b>따로</b> 움직인다</span>],
  ]);
  const [capAtT, caption] = pick<React.ReactNode>(t, [
    [0, <><span>페이더를 내렸더니</span><span><mark>모니터</mark>도 같이 줄었대요</span></>],
    [6.6, <><span>모니터 소리는</span><span>왜 <mark>같이</mark> 줄었을까요?</span></>],
    [t2, <><span>채널 소리는 믹서 안에서</span><span><mark>두 길</mark>로 갈라져요</span></>],
    [t2 + 3.5, <><span>메인 스피커로 가는 길은</span><span><mark>페이더</mark>가 정해요</span></>],
    [t2 + 6.1, <><span>모니터로 보내는 길은</span><span><mark>AUX 샌드</mark>가 정해요</span></>],
    [t3, <><span>페이더 <mark>뒤</mark>에서 떼면</span><span>모니터도 같이 줄어요</span></>],
    [t3 + 6.7, <><span>뒤에서 떼는 것이</span><span><mark>포스트 페이더</mark></span></>],
    [t4, <><span>페이더 <mark>앞</mark>에서 떼면</span><span>모니터는 그대로예요</span></>],
    [t4 + 5.7, <><span>앞에서 떼는 것이</span><span><mark>프리 페이더</mark></span></>],
    [t5, <><span>리허설 때 페이더를</span><span><mark>조금 내려</mark> 보세요</span></>],
    [t5 + 4.2, <><span>모니터가 따라 줄면</span><span><mark>프리</mark>로 바꿔요</span></>],
    [t6, <><span>모니터는 <mark>프리 페이더</mark></span><span>메인 소리를 만져도 그대로</span></>],
    [t7, null],
  ]);
  // 뮤: 갸웃(문제) → 기본 → 웃음. 표정이 바뀔 때 한 번 튄다
  const [mueAt, face] = pick<string>(t, [[0, 'question'], [t2, 'base'], [t3 + 3.6, 'question'], [t4, 'base'], [t5 + 3.0, 'question'], [t5 + 8.6, 'joy'], [t6, 'base'], [t6 + 8.3, 'joy']]);
  const mueBox = t < t2 ? [690, 1070, 240, 226] : face === 'base' ? [730, 1085, 200, 189] : [700, 1075, 220, 207];
  const mueRot = between(2.9, 3.9) ? -7 * Math.sin((2 * Math.PI * (t - 2.9)) / 0.5) : 0;
  const rigOn = tween(t, t7, 0.3, 1, 0);
  // 강조 테두리: 페이더 → AUX 샌드로 미끄러진다
  const ringGo = tween(t, t2 + 6.1, 0.4, 0, 1, 'power2.inOut');
  const ringOn = Math.min(tween(t, t2 + 3.5, 0.2, 0, 1), tween(t, t2 + 9.0, 0.2, 1, 0));
  const pulses: [number, number][] = [[t3 + 6.7, 645], [t4 + 5.7, 320], [t6 + 0.2, 320]];

  return (
    <div className="ep aa e07" ref={scope}>
      <Defs icons={ICONS} />

      {/* 제목(A안): 라벨 점은 노랑, 뜻하지 않게 줄었을 때만 빨강. 끝에 체크 */}
      <div id="title" style={{opacity: rigOn, transform: `translateY(${-40 * (1 - rigOn)}px)`}}>
        <div className="lab">
          <span id="tdot" style={{background: problem ? RED : YELLOW}} />
          프리 페이더 · 포스트 페이더
        </div>
        <div className="q">
          <span>
            모니터 소리, 왜 <span className="u">같이</span> 줄까요?
          </span>
          <span className="ok" style={{transform: `scale(${pop(t, t6 + 8.3)})`}}>
            ✓
          </span>
        </div>
      </div>

      <div style={{opacity: rigOn, display: rigOn > 0 ? 'block' : 'none'}}>
        <Rig
          t={t}
          cap={cap}
          capX={capX}
          pressed={hand > 0.95}
          amt={amt}
          dep={dep}
          aux={(tau) => 1 + (0.4 * knobAt(tau)) / 60}
          knob={knobAt(t)}
          geo={geo}
          cand={cand}
          alt={alt}
          altHead={(t - (alt === 1 ? t2 + 9.2 : t2 + 9.7)) * V}
          head={between(t2, t3) ? (t - t2 - 0.6) * V : Infinity}
          sig={between(t2, t2 + 0.6) ? tween(t, t2, 0.25, 1, 0) : 1}
          tapPre={tapPre ?? 'none'}
          tapPost={tapPost ?? 'none'}
          tapScale={tapScale}
          dimMain={1 - Math.min(tween(t, t2 + 6.1, 0.3, 0, 1), tween(t, t2 + 9.0, 0.3, 1, 0))}
          dimMon={1 - Math.min(tween(t, t2 + 3.5, 0.3, 0, 1), tween(t, t2 + 6.1, 0.3, 1, 0))}
          qmark={between(6.6, t2) ? pop(t, 6.6) + 0.15 * (bump(t, 7.2) + bump(t, 7.7)) : 0}
          okDot={between(t4 + 3.6, t5) || between(t5 + 8.2, t7)}
          flash={bump(t, t2 + 0.65, 0.6)}
          trace={between(t6 + 1.6, t6 + 4.2) ? ((t - t6 - 1.6) % 1.3) * 520 : undefined}
        >
          {ringOn > 0 ? <div className="ring7" style={{left: 376 - 120 * ringGo, top: 476 + 350 * ringGo, width: 228, height: 288 - 70 * ringGo, opacity: ringOn}} /> : null}
          {pulses.map(([at, x]) =>
            between(at, at + 0.6) ? <div key={at} className="pulse" style={{left: x - 32, top: 578, transform: `scale(${1 + 1.4 * ((t - at) / 0.6)})`, opacity: 1 - (t - at) / 0.6}} /> : null,
          )}
          {tag ? (
            <div className="tag" style={{left: 712, top: 745, width: 240, transform: `scaleY(${tween(t, tagAt, 0.25, 0, 1, 'back.out(2)')})`}}>
              {tag}
            </div>
          ) : null}
          {between(t6 + 6.9, t7) ? (
            <div className="tag" style={{left: 482, top: 962, width: 236, height: 64, fontSize: 28, transform: `scale(${pop(t, t6 + 6.9)})`}}>
              무대 = AUX 샌드
            </div>
          ) : null}
          {between(t5 + 0.8, t6 + 0.3) ? (
            <div className="num" style={{left: 345, top: 680, transform: `scale(${Math.min(pop(t, t5 + 0.8), tween(t, t6, 0.25, 1, 0))})`}}>
              1
            </div>
          ) : null}
          {between(t5 + 5.2, t6 + 0.3) ? (
            <div className="num" style={{left: 258, top: 488, transform: `scale(${Math.min(pop(t, t5 + 5.2), tween(t, t6, 0.25, 1, 0))})`}}>
              2
            </div>
          ) : null}
          {hand > 0 ? <Finger x={532} y={540 + cap + 30} on={hand} /> : null}
        </Rig>

        {/* 판 아래 칸: 1장면은 무대 쪽 말풍선, 2장면부터 먹색 판(용어 → 조작부) */}
        {between(4.9, t2) ? (
          <div className="bubble" style={{transform: `scale(${pop(t, 4.9)})`}}>
            소리가 줄었어요
          </div>
        ) : null}
        {t >= t2 ? (
          <div className="dark" style={{transform: `translateX(${tween(t, t2, 0.4, -80, 0, 'power3.out')}px)`, opacity: tween(t, t2, 0.25, 0, 1)}}>
            <div className="it" style={{transform: `translateY(${tween(t, darkAt, 0.3, 40, 0, 'power3.out')}px)`, opacity: tween(t, darkAt, 0.2, 0, 1)}}>
              {dark}
            </div>
          </div>
        ) : null}
        {press > 0 ? <Finger side x={215 + 6 * bump(t, t5 + 6.55, 0.3)} y={1180} on={press} /> : null}
        <div className="mue" style={{left: mueBox[0], top: mueBox[1], width: mueBox[2], height: mueBox[3], transform: `rotate(${mueRot}deg) scale(${1 + 0.12 * bump(t, mueAt)})`}}>
          <svg viewBox="-6 0 212 200">
            <use href={`#mue-${face}`} />
          </svg>
        </div>
      </div>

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

      {/* 자막: 바뀔 때 살짝 올라온다. 첫 자막은 썸네일이므로 0초에 있다 */}
      {caption ? (
        <div className="caption" style={capAtT > 0 ? {transform: `translateY(${tween(t, capAtT, 0.3, 24, 0, 'power2.out')}px)`, opacity: tween(t, capAtT, 0.3, 0, 1)} : undefined}>
          {caption}
        </div>
      ) : null}

      <div id="wipe" className="wipe" />

      {/* 소리: 효과음은 공용 파일을 바로 부른다 */}
      <Voices scenes={scenes} />
      {SFX.map(([name, scene, at], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${name}.mp3`)} from={scenes[scene].from + Math.round(at * fps)} />
      ))}
    </div>
  );
};
