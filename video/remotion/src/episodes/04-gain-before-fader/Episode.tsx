import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {rings, tween, wipe} from '../../shared/motion';
import {Clip, Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import './episode.css';
import {ICONS} from './icons';

// 04 게인과 페이더, 무엇부터? 기획서·스토리보드: video/episodes/04-gain-before-fader/
// 조작부(게인 손잡이·페이더 캡·입력 미터)와 파형은 서로 물려 있어서 시각 t의 식으로 계산하고,
// 나타나고 튀는 것(딱지·카드·뮤·자막·띠)은 타임라인 하나가 움직인다

const A = 'episodes/04-gain-before-fader/assets/';
export const SCRIPT: SceneSpec[] = [
  {id: 's1', voice: A + 'voice/s1.mp3'},
  {id: 's2', voice: A + 'voice/s2.mp3'},
  {id: 's3', voice: A + 'voice/s3.mp3'},
  {id: 's4', voice: A + 'voice/s4.mp3'},
  // 시험음: 깨끗한 소리 0.8초 → 0.2초 → 찢어진 소리 0.8초(한 파일)
  {id: 's5', voice: A + 'voice/s5.mp3', tone: A + 'tone/clean-then-clipped.mp3'},
  {id: 's6', voice: A + 'voice/s6.mp3', tone: A + 'tone/clipped-low.mp3'},
  {id: 's7', voice: A + 'voice/s7.mp3'},
  {id: 's8', voice: A + 'voice/s8.mp3'},
  {id: 's9', voice: A + 'voice/s9.mp3'},
  {id: 's10', voice: A + 'voice/s10.mp3'},
  {id: 's11', length: 2},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]. 시험음 앞뒤 0.3초에는 두지 않는다(s5·s6에는 없다)
const SFX: [string, number, number][] = [
  ['pop', 0, 0],
  ['pop', 1, 0],
  ['whoosh', 3, 0],
  ['whoosh', 6, 0],
  ['click', 6, 2.4],
  ['click', 7, 1.4],
  ['click', 8, 0.8],
  ['ding', 8, 2.8],
  ['pop', 9, 2.1],
  ['ding', 9, 4.2],
];

const INK = '#15171a';
const GREEN_HI = '#14c476';
const RED = '#f0443c';
const YELLOW = '#ffbe1a';
const FONT = 'Pretendard Variable,sans-serif';

const CAPTIONS: React.ReactNode[] = [
  <><span><mark>게인</mark>과 <mark>페이더</mark></span><span>무엇부터 올릴까요?</span></>,
  <><span><mark>게인</mark>: 들어오는 크기</span><span>작은 마이크 신호를 키워요</span></>,
  <><span><mark>페이더</mark>: 내보내는 크기</span><span>0이면 들어온 그대로</span></>,
  <><span>게인이 작으면</span><span><mark>잡음</mark>도 같이 커져요</span></>,
  <><span>게인이 크면</span><span>천장을 넘어 <mark>찢어져요</mark></span></>,
  <><span>찢어진 소리는 페이더를</span><span>내려도 <mark>그대로</mark>예요</span></>,
  <><span>그래서 <mark>게인이 먼저</mark></span><span>페이더는 내려 두세요</span></>,
  <><span>평소 소리는 <mark>−18 근처</mark></span><span>빨간 칸에 닿지 않게</span></>,
  <><span>게인을 맞춘 다음</span><span><mark>페이더</mark>를 올려요</span></>,
  <><span><mark>게인 먼저</mark></span><span>페이더는 나중에</span></>,
  <><span>뮤트 좀 풀어주세요</span><span>unmute_please_</span></>,
];

type Step = [at: number, dur: number, to: number, ease?: string];
/** 값이 차례로 바뀐다: v0에서 시작해 at초에 dur초 동안 to로. 길이 0.001은 띠에 가려진 순간에 바로 바꾸는 것 */
const kf = (t: number, v0: number, steps: Step[]) => steps.reduce((v, [at, dur, to, ease = 'power2.inOut']) => (t < at ? v : tween(t, at, dur, v, to, ease)), v0);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** 프레임마다 같은 값이 나오는 잡음(0~1) */
const noise = (i: number, frame: number) => {
  const v = Math.sin(i * 12.9898 + frame * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
/** 게인 손잡이 위치(0~1) → 손잡이를 지난 소리 크기. 1이 천장이고 절반을 넘기면 빠르게 커진다(개념도라 실제 dB 비율이 아니다) */
const level = (g: number) => (g <= 0.5 ? g : 0.5 + (g - 0.5) * 2.2);

/** 사인파 경로. lim을 넘는 곳은 평평하게 잘리고, 잘린 곳만 따로(clip) 돌려준다 */
function sig(w: number, cy: number, cycles: number, phase: number, amp: number, lim: number) {
  const n = 180;
  let d = '';
  let clip = '';
  let run = false;
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * w;
    const v = amp * Math.sin((2 * Math.PI * cycles * i) / n + phase);
    const y = cy - clamp(v, -lim, lim);
    d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    if (Math.abs(v) > lim) {
      clip += (run ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      run = true;
    } else run = false;
  }
  return {d, clip};
}

const Mue: React.FC<{id: string; face: string; box: [number, number, number, number]}> = ({id, face, box}) => (
  <div id={id} className="mue" style={{left: box[0], top: box[1], width: box[2], height: box[3]}}>
    <svg viewBox="-6 0 212 200">
      <use href={`#mue-${face}`} />
    </svg>
  </div>
);
const Rings: React.FC<{id: string; left: number; top: number; color: string}> = ({id, ...style}) => (
  <div id={id} className="rings" style={style}>
    <div className="ring" />
    <div className="ring" />
    <div className="ring" />
  </div>
);
const Label: React.FC<{x: number; y: number; size?: number; fill?: string; children: React.ReactNode}> = ({x, y, size = 30, fill = '#55595f', children}) => (
  <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight={700} fill={fill} fontFamily={FONT}>
    {children}
  </text>
);

/** 게인 손잡이: 둥근 손잡이와 눈금 점. g = 0(왼쪽 끝)~1(오른쪽 끝) */
export const Knob: React.FC<{cx: number; cy: number; r: number; g: number}> = ({cx, cy, r, g}) => (
  <g>
    {Array.from({length: 11}, (_, i) => {
      const a = ((-135 + 27 * i - 90) * Math.PI) / 180;
      return <circle key={i} cx={cx + (r + 18) * Math.cos(a)} cy={cy + (r + 18) * Math.sin(a)} r={r > 80 ? 6 : 5} fill={i / 10 <= g + 0.001 ? INK : '#d4d4d0'} />;
    })}
    <circle cx={cx} cy={cy} r={r} fill={INK} />
    <circle cx={cx} cy={cy} r={r * 0.62} fill="#2b2e33" />
    <line x1={cx} y1={cy - r * 0.3} x2={cx} y2={cy - r * 0.86} stroke="#fff" strokeWidth={r > 80 ? 12 : 9} strokeLinecap="round" transform={`rotate(${-135 + 270 * g} ${cx} ${cy})`} />
  </g>
);

/** 페이더: 세로 밀대. p = 0(맨 아래)~1(맨 위), 0 눈금은 0.75 */
export const Fader: React.FC<{cx: number; top: number; bottom: number; p: number; capW: number; zeroLit?: boolean}> = ({cx, top, bottom, p, capW, zeroLit}) => {
  const y = (v: number) => bottom - v * (bottom - top);
  return (
    <g>
      <rect x={cx - 8} y={top - 14} width={16} height={bottom - top + 28} rx={8} fill="#dcdcd8" />
      {[0, 0.25, 0.5, 1].map((v) => (
        <rect key={v} x={cx - capW / 2 - 4} y={y(v) - 2} width={22} height={4} rx={2} fill="#c9c9c9" />
      ))}
      <rect x={cx - capW / 2 - 4} y={y(0.75) - 3} width={capW + 8} height={6} rx={3} fill={zeroLit ? YELLOW : '#c9c9c9'} />
      <rect x={cx - capW / 2} y={y(p) - 30} width={capW} height={60} rx={14} fill={INK} />
      <rect x={cx - capW / 2 + 14} y={y(p) - 3} width={capW - 28} height={6} rx={3} fill="#fff" />
      <text x={cx + capW / 2 + 12} y={y(0.75) + 11} fontSize={30} fontWeight={800} fill={zeroLit ? INK : '#8a8a8a'} fontFamily={FONT}>
        0
      </text>
    </g>
  );
};

/** 입력 미터: 아래 초록, 위로 노랑, 맨 위 칸이 빨강. m = 0~1 */
const Meter: React.FC<{id: string; x: number; y: number; w: number; h: number; m: number}> = ({id, x, y, w, h, m}) => {
  const ih = h - 16;
  const seg = (from: number, to: number, fill: string) => {
    const hi = Math.min(m, to);
    return hi > from ? <rect x={x + 8} y={y + 8 + ih * (1 - hi)} width={w - 16} height={ih * (hi - from)} fill={fill} /> : null;
  };
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={16} fill={INK} />
      <rect x={x + 8} y={y + 8} width={w - 16} height={ih * 0.12} rx={8} fill={RED} opacity={0.35} />
      <clipPath id={id}>
        <rect x={x + 8} y={y + 8} width={w - 16} height={ih} rx={8} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {seg(0, 0.6, GREEN_HI)}
        {seg(0.6, 0.88, YELLOW)}
        {seg(0.88, 1, RED)}
      </g>
    </g>
  );
};

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const t = frame / fps;
  const S = scenes.map((s) => s.from / fps);
  const TONE = scenes.map((s) => s.toneFrom / fps);
  const [, t2, t3, t4, t5, t6, t7, t8, t9, t10, t11] = S;
  const tone5 = TONE[4];
  const tone6 = TONE[5];
  const between = (a: number, b: number) => t >= a && t < b;

  const scope = useGsapTimeline<HTMLDivElement>(
    ({timeline: tl}) => {
      const pop = {opacity: 0, scale: 0.5, duration: 0.4, ease: 'back.out(2.5)'};
      const rise = {opacity: 0, y: 40, duration: 0.4, ease: 'power3.out'};
      const hop = (el: string, at: number) => tl.to(el, {y: -26, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.out'}, at);
      const flash = (el: string, at: number) => tl.fromTo(el, {scale: 1}, {scale: 1.12, duration: 0.2, yoyo: true, repeat: 3, ease: 'sine.inOut', immediateRender: false}, at);

      // 주제가 바뀌는 두 곳(까닭, 순서)만 먹색 띠가 쓸고 라벨 점 색이 바뀐다
      wipe(tl, '#wipe', t4, INK);
      wipe(tl, '#wipe', t7, INK);
      tl.set('#tdot', {backgroundColor: RED}, t4);
      tl.set('#tdot', {backgroundColor: YELLOW}, t7);

      // 1 질문: 0초부터 제목·채널 판·뮤가 보인다(썸네일) → 손잡이 들썩 + 물음표 → 캡 들썩 + 물음표 → 뮤 갸웃
      tl.from('#qm1', pop, 1.35);
      tl.from('#qm2', pop, 2.15);
      tl.to('#mue1', {rotation: -7, transformOrigin: '50% 95%', duration: 0.4, yoyo: true, repeat: 3, ease: 'sine.inOut'}, 2.7);

      // 2 게인: 마이크 쪽 작은 파형 → 손잡이가 돌아가며 판 안 파형이 커진다 → 카드 → 입력 미터 → 두 파형이 반짝
      tl.from('#card2', rise, t2 + 2.9);
      tl.to('#card2', {opacity: 0, y: 30, duration: 0.25, ease: 'power2.in'}, t2 + 4.3);
      flash('#inchip', t2 + 6.2);
      tl.fromTo('#scopeHi', {opacity: 0}, {opacity: 1, duration: 0.2, yoyo: true, repeat: 3, ease: 'sine.inOut', immediateRender: false}, t2 + 6.2);

      // 3 페이더: 강조가 아래로 → 캡이 오르내리며 스피커 쪽 파형만 바뀐다 → 카드 → 0 눈금
      tl.from('#card3', {...rise, y: -40}, t3 + 3.2);
      tl.to('#card3', {opacity: 0, y: -30, duration: 0.25, ease: 'power2.in'}, t3 + 4.4);
      tl.from('#zero', pop, t3 + 5.0);
      flash('#outchip', t3 + 5.8);
      tl.fromTo('#scopeHi', {opacity: 0}, {opacity: 1, duration: 0.2, yoyo: true, repeat: 3, ease: 'sine.inOut', immediateRender: false}, t3 + 5.8);

      // 4 까닭 ①: 게인이 작다 → 페이더를 끝까지 올리면 잡음도 같이 굵어진다 → 「쉬익」
      tl.from('#hiss', pop, t4 + 3.7);
      tl.to('#spk', {x: 5, duration: 0.07, yoyo: true, repeat: 15, ease: 'sine.inOut'}, t4 + 3.5);

      // 5 까닭 ②: 파형 판이 열리고 게인을 끝까지 → 천장에서 잘린다 → 「지직」 → 시험음 둘
      tl.from('#wavep', {opacity: 0, x: 120, duration: 0.45, ease: 'power3.out'}, t5 + 0.05);
      tl.from('#zzz', pop, t5 + 3.5);
      tl.to('#zzz', {opacity: 0, duration: 0.2}, tone5 - 0.5);
      rings(tl, '#ringClean .ring', tone5);
      rings(tl, '#ringClip .ring', tone5 + 1.0);

      // 6 까닭 ③: 페이더를 내려도 잘린 모양 그대로 → 빨간 점 → 뮤 찡그림 → 시험음
      tl.from('#mue6', {...pop, transformOrigin: '50% 95%'}, t6 + 2.8);
      tl.to('#mue6', {rotation: 6, transformOrigin: '50% 95%', duration: 0.15, yoyo: true, repeat: 5, ease: 'sine.inOut'}, t6 + 3.3);
      rings(tl, '#ring6 .ring', tone6);

      // 7 순서 ①: 번호 1·2 → 페이더 캡이 맨 아래로 → 마이크에 큰 소리
      tl.from('#b1', pop, t7 + 0.6);
      tl.from('#b2', pop, t7 + 1.0);
      tl.to('#b2', {autoAlpha: 0, duration: 0.2}, t7 + 4.0);
      tl.from('#loud', pop, t7 + 3.9);
      rings(tl, '#ringMic .ring', t7 + 3.9);
      rings(tl, '#ringMic .ring', t7 + 5.2);

      // 8 순서 ②: 큰 입력 미터가 밀려 들어온다 → 손잡이가 천천히 → −18 선 → 뮤 → 가장 큰 순간 노랑까지 → 「빨간 칸」
      tl.fromTo('#s8 .pan', {x: 260, opacity: 0.35}, {x: 0, opacity: 1, duration: 0.4, ease: 'power3.out', immediateRender: false}, t8);
      [0.5, 2.6, 4.6, 6.5, 8.7].forEach((at) => rings(tl, '#ringMic8 .ring', t8 + at));
      tl.from('#line18', {scaleX: 0, transformOrigin: '0 50%', duration: 0.35, ease: 'power2.out'}, t8 + 4.0);
      tl.from('#lab18', {opacity: 0, x: -30, duration: 0.3, ease: 'power2.out'}, t8 + 4.2);
      tl.from('#mue8', {...pop, transformOrigin: '50% 95%'}, t8 + 4.9);
      hop('#mue8', t8 + 6.8);
      tl.from('#redbox', {opacity: 0, duration: 0.15}, t8 + 7.4);
      tl.to('#redbox', {opacity: 0.2, duration: 0.2, yoyo: true, repeat: 3, ease: 'sine.inOut'}, t8 + 7.6);
      tl.from('#labRed', {opacity: 0, x: -30, duration: 0.3, ease: 'power2.out'}, t8 + 7.4);
      tl.to('#s8 .pan', {x: -260, opacity: 0.35, duration: 0.3, ease: 'power2.in'}, t9 - 0.3);

      // 9 순서 ③: 흐름 그림으로 돌아와 1은 체크 → 캡이 0까지 → 2도 체크 → 스피커 동심원, 뮤 웃음
      tl.set('#b2', {autoAlpha: 1}, t9);
      hop('#b2', t9 + 2.2);
      rings(tl, '#ringSpk .ring', t9 + 2.8);
      tl.from('#mue9', {...pop, transformOrigin: '50% 95%'}, t9 + 2.8);
      hop('#mue9', t9 + 3.4);

      // 10 정리: 카드 둘 → 화살표 → 「게인 먼저」 → 뮤
      tl.from('#sum1', rise, t10 + 0.05);
      tl.from('#sum2', {...rise, opacity: 0}, t10 + 0.2);
      tl.to('#sum2 .dimmer', {opacity: 0, duration: 0.3}, t10 + 2.1);
      tl.from('#sumArrow', pop, t10 + 3.0);
      tl.from('#first', pop, t10 + 4.2);
      tl.from('#mue10', {...pop, transformOrigin: '50% 95%'}, t10 + 4.7);

      // 11 끝 화면: 제목을 걷고 뮤가 가운데
      tl.to('#title', {y: -40, autoAlpha: 0, duration: 0.3, ease: 'power2.in'}, t11);
      tl.from('#mue11', {scale: 0.8, y: 30, transformOrigin: '50% 95%', duration: 0.45, ease: 'back.out(2.5)', immediateRender: false}, t11);

      // 자막: 살짝 올라온다. 첫 자막은 썸네일이므로 0초에 있다
      S.slice(1).forEach((at, i) => tl.from('#c' + (i + 2), {opacity: 0, y: 24, duration: 0.3, ease: 'power2.out', immediateRender: false}, at));
    },
    {dependencies: [scenes]},
  );

  // 조작부와 소리 크기(시각 t의 식)
  const g = kf(t, 0.04, [
    [1.1, 0.25, 0.22, 'power2.out'],
    [1.35, 0.3, 0.04],
    [t2 + 2.2, 1.1, 0.5],
    [t4, 0.001, 0.1],
    [t5 + 0.8, 2.4, 1, 'power1.in'],
    [tone5 - 0.3, 0.25, 0.6],
    [tone5 + 0.85, 0.15, 1],
    [t7, 0.001, 0.1],
    [t8 + 1.4, 2.2, 0.48],
  ]);
  const p = kf(t, 0, [
    [1.9, 0.25, 0.16, 'power2.out'],
    [2.15, 0.3, 0],
    [t3 + 2.0, 0.8, 1],
    [t3 + 3.0, 0.7, 0.3],
    [t3 + 4.5, 0.6, 0.75],
    [t4, 0.001, 0.3],
    [t4 + 2.4, 1.0, 1],
    [t5, 0.5, 0.75],
    [t6 + 0.4, 0.9, 0.25],
    [t7, 0.001, 0.6],
    [t7 + 2.4, 0.6, 0],
    [t9 + 0.8, 1.2, 0.75],
  ]);
  const a = level(g);
  // 마이크 앞에서 큰 소리를 내는 동안(7장면 뒤쪽~9장면) 미터가 출렁이고, 8장면 가장 큰 순간에 노랑까지 튄다
  const live = t >= t7 + 4.0 && t < t10 ? 0.86 + 0.14 * Math.sin(t * 9.3) * Math.sin(t * 2.7 + 1) : 1;
  const peak = kf(t, 0, [
    [t8 + 6.5, 0.25, 0.32, 'power2.out'],
    [t8 + 7.6, 0.7, 0],
    [t8 + 8.7, 0.2, 0.2, 'power2.out'],
    [t8 + 9.2, 0.6, 0],
  ]);
  const m = clamp(a * live + peak, 0, t >= t7 ? 0.86 : 1) * kf(t, 0, [[t2 + 4.7, 0.8, 1, 'power2.out']]);
  const fgain = Math.pow(p / 0.75, 3); // 스피커 쪽 파형 크기(0 눈금 = 그대로)
  const clipped = a > 1;

  // 채널 판 자리: 1장면은 넓게, 흐름 그림에서는 가운데, 5~6장면은 왼쪽에 좁게
  const mv = (v0: number, flow: number, narrow: number) =>
    kf(t, v0, [
      [t2, 0.5, flow],
      [t5, 0.5, narrow],
      [t7, 0.001, flow],
    ]);
  const L = {x: mv(90, 280, 60), y: mv(420, 420, 440), w: mv(600, 490, 330), h: mv(840, 840, 800)};
  const meterOn = kf(t, 0, [[t2 + 4.4, 0.4, 1]]);
  const ctrlW = L.w - 80 - 100 * meterOn;
  const cx = 40 + ctrlW / 2;
  const knobR = clamp((L.w - 180) * 0.27, 62, 110);
  const knobY = 98 + knobR;
  const flow = kf(t, 0, [
    [t2 + 0.1, 0.4, 1],
    [t5, 0.3, 0],
    [t7, 0.001, 1],
  ]);
  const rigX = t < t8 ? tween(t, t8 - 0.3, 0.3, 0, -260, 'power2.in') : t < t9 ? 0 : tween(t, t9, 0.4, 260, 0, 'power3.out');
  const rigOn = t < t8 ? tween(t, t8 - 0.3, 0.3, 1, 0.35) : t < t9 ? 0 : t < t10 ? tween(t, t9, 0.4, 0.35, 1) : tween(t, t10, 0.3, 1, 0);
  const knobDim = kf(t, 1, [
    [t3, 0.4, 0.3],
    [t4, 0.001, 1],
  ]);
  const faderDim = kf(t, 1, [
    [t2, 0.4, 0.3],
    [t3, 0.4, 1],
  ]);
  const micDim = kf(t, 1, [
    [t3, 0.4, 0.35],
    [t4, 0.001, 1],
    [t9 + 2.6, 0.3, 0.35],
  ]);
  const spkDim = kf(t, 0.35, [
    [t3, 0.4, 1],
    [t7 + 4.0, 0.3, 0.35],
    [t9, 0.001, 1],
  ]);
  const scopeOn = kf(t, 0, [[t2 + 1.9, 0.3, 1]]);
  const inOn = kf(t, 1, [[t7, 0.001, 0]]);
  const outOn = kf(t, 0, [[t3 + 1.0, 0.3, 1]]);
  const hissOn = kf(t, 0, [
    [t4 + 1.2, 0.3, 1],
    [t5, 0.3, 0],
  ]);

  // 파형: 마이크 쪽(늘 작다), 손잡이를 지난 뒤(판 안), 스피커 쪽(페이더를 지난 뒤)
  const ph = -t * 7;
  const wIn = sig(200, 60, 3, ph, 7, 99);
  const wScope = sig(ctrlW - 24, 45, 2.5, ph, 34 * a, 34);
  const outLim = Math.min(40, 34 * fgain);
  const wOut = sig(210, 65, 3, ph, a > 1 ? outLim * a : Math.min(40, 34 * a * fgain), outLim);
  const hissAmp = Math.min(22, 34 * 0.1 * fgain) * hissOn;
  const hiss = Array.from({length: 54}, (_, i) => (i ? 'L' : 'M') + i * 4 + ' ' + (65 + hissAmp * (noise(i, frame) * 2 - 1)).toFixed(1)).join('');

  // 5~6장면 파형 판: 천장까지 210px. 6장면에서 페이더를 내리면 잘린 모양 그대로 세로로 줄어든다
  const shrink = kf(t, 1, [[t6 + 0.4, 0.9, 0.36]]);
  const bigPh = -7 * Math.min(t, t6 + 2.0) * 0.6;
  const wBig = sig(570, 320, 2.5, bigPh, 210 * a * shrink, 210 * shrink);
  const period = 570 / 2.5;
  const crest = (((period * (Math.PI / 2 - bigPh)) / (2 * Math.PI)) % period + period) % period; // 첫 꼭대기의 x
  const dots = [0, 1, 2].map((k) => crest + period * k).filter((x) => x > 10 && x < 560);
  const toneClean = between(tone5, tone5 + 0.9);
  const toneClip = between(tone5 + 1.0, t6);

  return (
    <div className="ep aa e04" ref={scope}>
      <Defs icons={ICONS} />

      {/* 제목(A안): 라벨 점은 노랑, 까닭(4~6장면)에서만 빨강 */}
      <div id="title">
        <div className="lab">
          <span id="tdot" />
          소리 크기 맞추기
        </div>
        <div className="q">
          게인과 페이더, <span className="u">무엇부터</span>?
        </div>
      </div>

      {/* 흐름 그림: 마이크 → 채널 판 → 스피커. 8·10·11장면에서는 걷는다 */}
      <div id="rig" style={{opacity: rigOn, transform: `translateX(${rigX}px)`, display: rigOn > 0 ? 'block' : 'none'}}>
        <div style={{opacity: flow}}>
          <div id="inchip" className="ink chip" style={{left: 60, top: 480, width: 200, height: 120, opacity: inOn * micDim}}>
            <svg width={200} height={120}>
              <path d={wIn.d} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
            </svg>
          </div>
          <div className="panel obj" style={{left: 60, top: 640, width: 200, height: 460, opacity: micDim}}>
            <svg width={170} height={204}>
              <use href="#ico-mic" />
            </svg>
            마이크
          </div>
          <Rings id="ringMic" left={160} top={800} color={INK} />
          <div id="outchip" className="ink chip" style={{left: 790, top: 470, width: 210, height: 130, opacity: outOn * spkDim}}>
            <svg width={210} height={130}>
              <path d={hiss} fill="none" stroke="#9a9a9a" strokeWidth={3} opacity={hissOn} />
              <path d={wOut.d} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
              <path d={wOut.clip} fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" />
            </svg>
          </div>
          <div id="spk" className="panel obj" style={{left: 790, top: 640, width: 170, height: 460, opacity: spkDim, borderRadius: 32}}>
            <svg width={130} height={179}>
              <use href="#ico-speaker" />
            </svg>
            스피커
          </div>
          <Rings id="ringSpk" left={875} top={820} color={INK} />
        </div>

        <div id="strip" className="panel" style={{left: L.x, top: L.y, width: L.w, height: L.h}}>
          <svg width={L.w} height={L.h}>
            <g opacity={knobDim}>
              <Label x={cx} y={62}>
                게인
              </Label>
              <Knob cx={cx} cy={knobY} r={knobR} g={g} />
            </g>
            <g>
              <g opacity={scopeOn}>
                <rect x={40} y={300} width={ctrlW} height={90} rx={18} fill={INK} />
                <g transform="translate(52 300)">
                  <path d={wScope.d} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
                  <path d={wScope.clip} fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" />
                </g>
                <rect id="scopeHi" x={36} y={296} width={ctrlW + 8} height={98} rx={22} fill="none" stroke={YELLOW} strokeWidth={8} opacity={0} />
              </g>
            </g>
            <g opacity={faderDim}>
              <Label x={cx} y={446}>
                페이더
              </Label>
              <Fader cx={cx - 12} top={510} bottom={L.h - 80} p={p} capW={Math.min(ctrlW - 70, 260)} zeroLit={between(t3 + 4.9, t4)} />
            </g>
            <g opacity={meterOn}>
              <Meter id="mc-strip" x={L.w - 110} y={90} w={70} h={L.h - 140} m={m} />
            </g>
          </svg>
        </div>
        <div id="b1" className="badge" style={{left: 290, top: 432, background: t >= t9 ? GREEN_HI : YELLOW}}>
          {t >= t9 ? '✓' : '1'}
        </div>
        <div id="b2" className="badge" style={{left: 290, top: 822, background: t >= t9 + 2.2 ? GREEN_HI : YELLOW}}>
          {t >= t9 + 2.2 ? '✓' : '2'}
        </div>
      </div>

      {/* 1. 질문 */}
      <Clip scene={scenes[0]}>
        <section id="s1" className="sc">
          <div id="qm1" className="badge" style={{left: 560, top: 470}}>
            ?
          </div>
          <div id="qm2" className="badge" style={{left: 560, top: 960}}>
            ?
          </div>
          <Mue id="mue1" face="question" box={[710, 960, 230, 217]} />
        </section>
      </Clip>

      {/* 2. 게인 = 들어오는 크기 */}
      <Clip scene={scenes[1]}>
        <div id="card2" className="ink card" style={{left: 300, top: 1090, width: 450, height: 150}}>
          <span>
            <b>게인</b> = 들어오는 크기
          </span>
        </div>
      </Clip>

      {/* 3. 페이더 = 내보내는 크기, 0 = 그대로 */}
      <Clip scene={scenes[2]}>
        <div id="card3" className="ink card" style={{left: 290, top: 440, width: 470, height: 150}}>
          <span>
            <b>페이더</b> = 내보내는 크기
          </span>
        </div>
        <div id="zero" className="pill yellow" style={{left: 58, top: 1130, fontSize: 32, padding: '0 22px'}}>
          0 = 그대로
        </div>
      </Clip>

      {/* 4. 게인이 작으면 잡음도 같이 커진다 */}
      <Clip scene={scenes[3]}>
        <div id="hiss" className="pill red" style={{left: 800, top: 1125}}>
          쉬익
        </div>
      </Clip>

      {/* 5~6. 파형 판: 천장을 넘으면 잘리고, 페이더를 내려도 잘린 모양 그대로 */}
      <div style={{display: between(t5, t7) ? 'contents' : 'none'}}>
        <div id="wavep" className="panel" style={{left: 410, top: 480, width: 610, height: 640}}>
          <svg width={610} height={640}>
            <text x={30} y={92} fontSize={30} fontWeight={700} fill={clipped ? '#d92b23' : INK} fontFamily={FONT}>
              천장 0 dBFS
            </text>
            <line x1={20} y1={110} x2={590} y2={110} stroke={clipped ? RED : '#c9c9c9'} strokeWidth={6} strokeLinecap="round" />
            <line x1={20} y1={320} x2={590} y2={320} stroke="#efefed" strokeWidth={3} />
            <g transform="translate(20 0)">
              <path d={wBig.d} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
              <path d={wBig.clip} fill="none" stroke={RED} strokeWidth={11} strokeLinecap="round" />
              {dots.map((x) => (
                <circle key={x.toFixed(0)} cx={x} cy={320 - 210 * shrink - 34} r={18} fill={RED} opacity={t >= t6 + 2.2 ? 1 : 0} />
              ))}
            </g>
          </svg>
        </div>
        <Rings id="ringClean" left={715} top={800} color={INK} />
        <Rings id="ringClip" left={715} top={800} color={RED} />
        <Rings id="ring6" left={715} top={800} color={RED} />
      </div>
      <Clip scene={scenes[4]}>
        <div id="zzz" className="pill red" style={{left: 720, top: 1150}}>
          지직
        </div>
        <div className="pill" style={{left: 420, top: 1150, opacity: t < tone5 - 0.3 ? 0 : toneClean ? 1 : 0.4}}>
          깨끗한 소리
        </div>
        <div className="pill red" style={{left: 690, top: 1150, opacity: t < tone5 - 0.3 ? 0 : toneClip ? 1 : 0.4}}>
          찢어진 소리
        </div>
      </Clip>
      <Clip scene={scenes[5]}>
        <Mue id="mue6" face="question" box={[700, 1040, 220, 207]} />
      </Clip>

      {/* 7. 페이더를 내려 두고 큰 소리를 부탁한다 */}
      <Clip scene={scenes[6]}>
        <div id="loud" className="pill" style={{left: 58, top: 500, fontSize: 32, padding: '0 22px'}}>
          가장 크게!
        </div>
      </Clip>

      {/* 8. 입력 미터를 보며 게인을 천천히 */}
      <Clip scene={scenes[7]}>
        <section id="s8" className="sc">
          <div className="pan">
            <div className="panel" style={{left: 60, top: 480, width: 310, height: 400}}>
              <svg width={310} height={400}>
                <Label x={155} y={66} size={34}>
                  게인
                </Label>
                <Knob cx={155} cy={225} r={105} g={g} />
              </svg>
            </div>
            <div className="panel obj" style={{left: 60, top: 920, width: 310, height: 340}}>
              <svg width={170} height={204}>
                <use href="#ico-mic" />
              </svg>
              마이크
            </div>
            <Rings id="ringMic8" left={215} top={1050} color={INK} />
            <div className="panel" style={{left: 400, top: 420, width: 600, height: 860}}>
              <svg width={600} height={860}>
                <Label x={155} y={56} size={32}>
                  입력 미터
                </Label>
                <Meter id="mc-big" x={70} y={80} w={170} h={740} m={m} />
                <rect id="redbox" x={62} y={72} width={186} height={104} rx={18} fill="none" stroke={RED} strokeWidth={8} />
                <rect id="line18" x={50} y={457} width={210} height={7} rx={3} fill={INK} />
              </svg>
              <div id="lab18" className="mlab" style={{top: 432, fontSize: 46, color: INK}}>
                −18 근처
              </div>
              <div id="labRed" className="mlab" style={{top: 100, fontSize: 40, color: '#d92b23'}}>
                빨간 칸
              </div>
            </div>
            <Mue id="mue8" face="base" box={[700, 1040, 200, 189]} />
          </div>
        </section>
      </Clip>

      {/* 9. 게인을 맞춘 다음 페이더 */}
      <Clip scene={scenes[8]}>
        <Mue id="mue9" face="joy" box={[55, 1050, 210, 198]} />
      </Clip>

      {/* 10. 정리 */}
      <Clip scene={scenes[9]}>
        <section id="s10" className="sc">
          <div id="sum1" className="ink sum" style={{top: 470}}>
            <div className="num">1</div>
            <div className="big">게인</div>
            <div className="small">들어오는 크기 · 미터 보고 먼저</div>
            <svg width={190} height={150}>
              <circle cx={60} cy={75} r={54} fill="#f6f6f6" />
              <line x1={60} y1={58} x2={60} y2={30} stroke={INK} strokeWidth={10} strokeLinecap="round" transform="rotate(-8 60 75)" />
              <rect x={146} y={0} width={40} height={150} rx={10} fill="#3a3d42" />
              <rect x={152} y={78} width={28} height={66} rx={6} fill={GREEN_HI} />
            </svg>
          </div>
          <div id="sum2" className="ink sum" style={{top: 760}}>
            <div className="num">2</div>
            <div className="big">페이더</div>
            <div className="small">내보내는 크기 · 나중에</div>
            <svg width={190} height={150}>
              <rect x={117} y={0} width={14} height={150} rx={7} fill="#55595f" />
              <rect x={74} y={34} width={100} height={40} rx={10} fill="#f6f6f6" />
              <rect x={86} y={51} width={76} height={6} rx={3} fill={INK} />
            </svg>
            <div className="dimmer abs" style={{inset: 0, borderRadius: 40, background: 'rgba(10,117,72,0.7)'}} />
          </div>
          <div id="sumArrow" className="badge" style={{left: 485, top: 700, height: 110, borderRadius: 55}}>
            ↓
          </div>
          <div id="first" className="pill yellow" style={{left: 120, top: 1090, height: 96, fontSize: 46, padding: '0 44px'}}>
            게인 먼저 ✓
          </div>
          <Mue id="mue10" face="base" box={[690, 1050, 220, 207]} />
        </section>
      </Clip>

      {/* 11. 끝 화면: 뮤와 계정 이름만(사이트 주소 없음) */}
      <Clip scene={scenes[10]}>
        <Mue id="mue11" face="base" box={[340, 640, 400, 377]} />
      </Clip>

      {/* 자막 */}
      {CAPTIONS.map((c, i) => (
        <Clip key={i} scene={scenes[i]}>
          <div id={'c' + (i + 1)} className="caption">
            {c}
          </div>
        </Clip>
      ))}

      <div id="wipe" className="wipe" />

      {/* 소리: 효과음은 공용 파일을 바로 부른다 */}
      <Voices scenes={scenes} />
      {SFX.map(([name, scene, at], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${name}.mp3`)} from={scenes[scene].from + Math.round(at * fps)} />
      ))}
    </div>
  );
};
