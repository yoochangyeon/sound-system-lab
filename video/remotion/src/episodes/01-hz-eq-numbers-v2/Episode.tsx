import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import gsap from 'gsap';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {rings, tween, wavePath, wipe} from '../../shared/motion';
import {Clip, Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import './episode.css';
import {ICONS} from './icons';

// 본보기 편: 옛 HyperFrames 영상(video/episodes/01-hz-eq-numbers-v2/index.html)을 그대로 옮겼다.
// 요소는 늘 DOM에 두고 타임라인 하나가 움직인다. 매 프레임 새로 그리는 파형·곡선만 시각 t의 식으로 계산한다

const A = 'episodes/01-hz-eq-numbers-v2/assets/';
export const SCRIPT: SceneSpec[] = [
  {id: 's1', voice: A + 'voice/v3/s1.mp3'},
  {id: 's2', voice: A + 'voice/v3/s2.mp3'},
  {id: 's3', voice: A + 'voice/v3/s3.mp3', tone: A + 'tone/100hz.mp3', toneVolume: 0.45},
  {id: 's4', voice: A + 'voice/v3/s4.mp3', tone: A + 'tone/1khz.mp3', toneVolume: 0.3},
  {id: 's5', voice: A + 'voice/v3/s5.mp3', tone: A + 'tone/10khz.mp3', toneVolume: 0.55},
  {id: 's6', voice: A + 'voice/v3/s6.mp3'},
  {id: 's7', voice: A + 'voice/v3/s7.mp3'},
  {id: 's8', voice: A + 'voice/v3/s8.mp3'},
  {id: 's9', length: 1.5},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]. 시험음 앞뒤 0.3초에는 두지 않는다
const SFX: [string, number, number][] = [
  ['pop', 0, 3.0],
  ['whoosh', 1, -0.4],
  ['pop', 1, 0.9],
  ['pop', 1, 3.85],
  ['whoosh', 5, -0.15],
  ['click', 6, 1.0],
  ['click', 6, 2.2],
  ['whoosh', 7, -0.4],
  ['ding', 7, 4.8],
];

const INK = '#15171a';
const GREEN = '#0a7548';
const GREEN_HI = '#14c476';
const RED = '#f0443c';
const YELLOW = '#ffbe1a';
const FONT = 'Pretendard Variable,sans-serif';

const BANDS = [
  {b: 'low', f: 100, label: '100', cycles: 3, fill: INK, txt: '#fff', lamp: '#fff', sw: 8, hz: '100 Hz', per: '1초에 100번', pill: '이어폰으로 들어 보세요', pillLeft: 540, ring: {left: 320, top: 860, color: INK}},
  {b: 'mid', f: 1000, label: '1k', cycles: 9, fill: GREEN, txt: '#fff', lamp: GREEN_HI, sw: 5, hz: '1k Hz', per: '1초에 1,000번', pill: '들어 보세요', pillLeft: 740, ring: {left: 295, top: 800, color: GREEN}},
  {b: 'high', f: 10000, label: '10k', cycles: 30, fill: YELLOW, txt: INK, lamp: YELLOW, sw: 3, hz: '10k Hz', per: '1초에 10,000번', pill: '들어 보세요', pillLeft: 740, ring: {left: 330, top: 790, color: YELLOW}},
];
// 3~5 장면의 물건 그림: [그림, left, top, width, height, 기울기]
const OBJS: [string, number, number, number, number, number?][][] = [
  [
    ['ico-kick', 110, 650, 420, 441],
    ['ico-bass', 580, 680, 160, 366, 16],
  ],
  [
    ['ico-mic', 110, 650, 370, 444],
    ['ico-bubble', 480, 660, 280, 210],
  ],
  [['ico-cymbal', 120, 660, 420, 504]],
];
const CHIPS = [
  {label: '100', left: 50, ico: 'ico-kick', icoLeft: 60},
  {label: '1k', left: 310, ico: 'ico-mic', icoLeft: 320},
  {label: '10k', left: 570, ico: 'ico-cymbal', icoLeft: 580},
];
const CAPTIONS: React.ReactNode[] = [
  <>EQ에 적힌 <mark>100 · 1k · 10k</mark><br />무슨 숫자일까요?</>,
  <><mark>Hz</mark>: 1초에 떠는 횟수<br /><mark>k</mark>: 천(1k = 1,000 Hz)</>,
  <><mark>100</mark> = 1초에 100번<br />킥 드럼·베이스의 <mark>낮은 소리</mark></>,
  <><mark>1k</mark> = 1,000 Hz<br />말이 또렷해지는 <mark>중음역대</mark></>,
  <><mark>10k</mark> = 10,000 Hz<br />심벌이 반짝이는 <mark>고음역대</mark></>,
  <>목소리가 <mark>웅웅</mark>거리면<br /><mark>100 Hz 아래</mark>가 너무 많은 것</>,
  <><mark>HPF</mark> 켜고 100 아래 깎기<br />HPF: 아래를 통째로 깎는 스위치</>,
  <>숫자가 작으면 <mark>낮은 소리</mark><br />크면 <mark>높은 소리</mark></>,
  <>뮤트 좀 풀어주세요<br />unmute_please_</>,
];

// 주파수 띠와 EQ 판: 20 Hz ~ 20 kHz를 로그로 편다
const sx = (f: number) => 40 + (760 * Math.log10(f / 20)) / 3;
const eqx = (f: number) => 30 + (740 * Math.log10(f / 20)) / 3;
const FREQS = Array.from({length: 121}, (_, i) => 20 * Math.pow(1000, i / 120));

const Mue: React.FC<{id: string; face: string; box?: [number, number, number, number]}> = ({id, face, box}) => (
  <div id={id} className="mue" style={box && {left: box[0], top: box[1], width: box[2], height: box[3]}}>
    <svg viewBox="-6 0 212 200">
      <use href={`#mue-${face}`} />
    </svg>
  </div>
);
const Ico: React.FC<{name: string; box: [number, number, number, number]; id?: string; className?: string; rotate?: number}> = ({name, box, id, className = 'ico abs', rotate}) => (
  <svg id={id} className={className} style={{left: box[0], top: box[1], width: box[2], height: box[3], transform: rotate ? `rotate(${rotate}deg)` : undefined}}>
    <use href={`#${name}`} />
  </svg>
);
const Rings: React.FC<{left: number; top: number; color: string}> = (style) => (
  <div className="rings" style={style}>
    <div className="ring" />
    <div className="ring" />
    <div className="ring" />
  </div>
);

/** EQ 곡선(개념도): p = 0이면 100 아래가 솟아 있고(웅웅), p = 1이면 HPF로 꺾여 내려간다. zone은 100 Hz 아래 칸 표시 */
const EqPanel: React.FC<{h: number; fs: number; p: number; zone: {id: string; color: string; label?: string}}> = ({h, fs, p, zone}) => {
  const mid = (h - fs - 20) / 2 + 10;
  const top = 30;
  const bottom = h - fs - 34;
  const d = FREQS.map((f, i) => (i ? 'L' : 'M') + eqx(f).toFixed(1) + ' ' + (mid + (-(mid - top) * (1 - p) + (bottom - mid) * p) * (1 / (1 + Math.pow(f / 110, 3)))).toFixed(1)).join('');
  return (
    <>
      <line x1={30} y1={mid} x2={770} y2={mid} stroke="#e0e0e0" strokeWidth={3} />
      {BANDS.map((B) => (
        <React.Fragment key={B.b}>
          <line x1={eqx(B.f)} y1={20} x2={eqx(B.f)} y2={h - fs - 24} stroke="#efefed" strokeWidth={3} />
          <text x={eqx(B.f)} y={h - 16} textAnchor="middle" fontSize={fs} fontWeight={800} fill="#55595f" fontFamily={FONT}>
            {B.label}
          </text>
        </React.Fragment>
      ))}
      <path d={d} fill="none" stroke={gsap.utils.interpolate(RED, GREEN, p)} strokeWidth={9} strokeLinecap="round" />
      <g id={zone.id} opacity={0}>
        <rect x={30} y={20} width={eqx(100) - 30} height={h - fs - 44} rx={14} fill={zone.color} fillOpacity={0.14} />
        {zone.label ? (
          <text x={(30 + eqx(100)) / 2} y={70} textAnchor="middle" fontSize={36} fontWeight={800} fill={zone.color} fontFamily={FONT}>
            {zone.label}
          </text>
        ) : null}
      </g>
    </>
  );
};

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const S = scenes.map((s) => s.from / fps);
  const D = scenes.map((s) => s.frames / fps);
  const TONE = scenes.map((s) => s.toneFrom / fps);

  const scope = useGsapTimeline<HTMLDivElement>(
    ({timeline: tl}) => {
      const [, t2, t3, , , t6, t7, t8, t9] = S;
      const pop = {opacity: 0, y: 40, duration: 0.4, ease: 'power3.out'};

      // 주제가 바뀌는 곳만 먹색 띠가 쓸고, 같은 흐름은 옆으로 밀린다
      wipe(tl, '#wipe', t2, INK);
      wipe(tl, '#wipe', t6, INK);
      wipe(tl, '#wipe', t8, INK);

      gsap.set(['#strip', '#mueR', '#mue7j'], {autoAlpha: 0});

      // 장면 사이 밀기: 나가는 장면은 왼쪽으로, 들어오는 장면은 오른쪽에서 반쯤 보인 채 들어온다
      const slideIn = (id: string, at: number) => tl.fromTo(id + ' .pan', {x: 260, opacity: 0.35}, {x: 0, opacity: 1, duration: 0.4, ease: 'power3.out', immediateRender: false}, at);
      const slideOut = (id: string, at: number) => tl.to(id + ' .pan', {x: -260, opacity: 0.35, duration: 0.3, ease: 'power2.in'}, at - 0.3);

      // 1: 0초부터 제목·칩·실루엣·뮤(갸웃)가 보인다(썸네일) → 칩 통통 → 물음표 → 뮤 깡충
      tl.to('#mue1', {rotation: -6, transformOrigin: '50% 95%', duration: 0.5, yoyo: true, repeat: 3, ease: 'sine.inOut'}, 0.3);
      tl.to('#s1 .chip', {y: -30, duration: 0.22, yoyo: true, repeat: 1, stagger: 0.28, ease: 'power2.out'}, 1.5);
      tl.to('#s1 .sil', {opacity: 0.6, duration: 0.3, stagger: 0.28}, 1.6);
      tl.fromTo('#s1 .qm', {scale: 0, opacity: 0}, {scale: 1, opacity: 1, duration: 0.4, stagger: 0.12, ease: 'back.out(3)', immediateRender: true}, 3.0);
      tl.to('#mue1', {y: -36, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.out'}, 4.4);

      // 2: 1초 칸 안에서 파형이 떤다 → Hz 카드 → 1k 카드(「케이는」에 맞춤) → 주파수 띠
      tl.from('#k-hz', {...pop, x: -60}, t2 + 0.9);
      tl.to('#mueR', {y: -20, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out'}, t2 + 2.4);
      tl.from('#k-k', {...pop, x: 60, scale: 0.8}, t2 + 3.85);
      tl.set('#mueR', {left: 848, top: 830, width: 160, height: 151}, t2);
      tl.to('#mueR', {autoAlpha: 1, duration: 0.01}, t2);
      tl.fromTo('#strip', {autoAlpha: 0, y: 30}, {autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out', immediateRender: false}, t2 + 5.0);
      slideOut('#s2', t3);

      // 3~5: 점이 칸으로 → 물건 그림 → 「1초에 N번」 → 시험음 동안 파형이 커지고 동심원
      tl.set('#mueR', {left: 770, top: 930, width: 200, height: 189}, t3);
      BANDS.forEach((B, k) => {
        const id = '#s' + (k + 3);
        const t0 = S[k + 2];
        const tone = TONE[k + 2];
        slideIn(id, t0);
        tl.to('#sdot', {attr: {cx: sx(B.f)}, duration: 0.6, ease: 'power3.inOut'}, t0);
        tl.to('#cell-' + B.b, {attr: {fill: B.fill}, duration: 0.3}, t0 + 0.3);
        tl.to('#ct-' + B.b, {attr: {fill: B.txt}, duration: 0.3}, t0 + 0.3);
        tl.from(id + ' .obj', {opacity: 0, y: 50, scale: 0.8, duration: 0.45, stagger: 0.2, ease: 'back.out(1.8)'}, t0 + 0.6);
        tl.from(id + ' .per', {opacity: 0, x: -30, duration: 0.35, ease: 'power2.out'}, t0 + 1.9);
        tl.to('#mueR', {y: -20, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out'}, t0 + 2.0);
        tl.to(id + ' .obj', {y: -24, duration: 0.2, yoyo: true, repeat: 1, stagger: 0.15, ease: 'power2.out'}, t0 + 3.5);
        tl.from(id + ' .pill', {opacity: 0, scale: 0.6, duration: 0.35, ease: 'back.out(2)'}, tone - 0.6);
        tl.to(id + ' .obj', {scale: 1.05, duration: 0.25, yoyo: true, repeat: 3, ease: 'sine.inOut'}, tone);
        rings(tl, id + ' .ring', tone);
        if (k < 2) slideOut(id, t0 + D[k + 2]);
      });

      // 6: 먹색 띠가 쓸고 → 마이크·스피커·뮤(갸웃) → 웅웅 구름이 부풀고 스피커가 떤다 → 솟은 곡선 → 100 아래 칸이 빨갛게
      tl.set(['#strip', '#mueR'], {autoAlpha: 0}, t6);
      tl.from('#cloud6', {opacity: 0, scale: 0.3, transformOrigin: '50% 80%', duration: 0.5, ease: 'back.out(2)'}, t6 + 0.5);
      tl.to('#cloud6', {scale: 1.1, x: 8, duration: 0.15, yoyo: true, repeat: 7, ease: 'sine.inOut'}, t6 + 1.1);
      tl.to('#spk6', {scale: 1.05, duration: 0.15, yoyo: true, repeat: 7, ease: 'sine.inOut'}, t6 + 1.1);
      rings(tl, '#s6 .ring', t6 + 1.1);
      tl.from('#eq6', {opacity: 0, x: 80, duration: 0.4, ease: 'power3.out'}, t6 + 2.4);
      tl.to('#zone6', {opacity: 1, duration: 0.3, yoyo: true, repeat: 3, ease: 'sine.inOut'}, t6 + 3.6);
      tl.to('#mue6', {rotation: 5, transformOrigin: '50% 95%', duration: 0.2, yoyo: true, repeat: 5, ease: 'sine.inOut'}, t6 + 4.2);
      slideOut('#s6', t7);

      // 7: 밀려 들어와 → 1.0 HPF 켜기 → 2.2 슬라이더와 곡선 꺾임 → 3.4 100 Hz → 4.6 구름 사라짐 → 5.8 뮤 기쁨 → 7.0 「깎임」 칸
      slideIn('#s7', t7);
      tl.to('#tog', {backgroundColor: GREEN_HI, duration: 0.25}, t7 + 1.0);
      tl.to('#tog i', {x: 54, duration: 0.25, ease: 'power2.out'}, t7 + 1.0);
      tl.to('#thumb', {x: 215, duration: 1.2, ease: 'power2.inOut'}, t7 + 2.2);
      tl.to('#fill', {width: 215, duration: 1.2, ease: 'power2.inOut'}, t7 + 2.2);
      tl.from('#readout', {scale: 0.6, duration: 0.3, ease: 'back.out(3)', immediateRender: false}, t7 + 3.4);
      tl.to('#cloud7', {scale: 0, opacity: 0, duration: 0.5, ease: 'back.in(2)'}, t7 + 4.6);
      tl.to('#mue7q', {autoAlpha: 0, duration: 0.15}, t7 + 5.8);
      tl.fromTo('#mue7j', {autoAlpha: 0, scale: 0.7}, {autoAlpha: 1, scale: 1, transformOrigin: '50% 95%', duration: 0.4, ease: 'back.out(2.5)', immediateRender: false}, t7 + 5.8);
      rings(tl, '#s7 .ring', t7 + 5.8);
      tl.to('#zone7', {opacity: 1, duration: 0.4, ease: 'power2.out'}, t7 + 7.0);

      // 8: 먹색 띠가 쓸고 → 주파수 띠가 가운데로, 칸 위에 물건 → 화살표·「낮은 소리」 → 물건 통통 → 「높은 소리」 → 제목 불빛 초록(딩)
      tl.set('#strip', {autoAlpha: 1, y: -310}, t8);
      tl.set('#mueR', {autoAlpha: 1, left: 741, top: 1088, width: 200, height: 189}, t8);
      tl.fromTo('#arrowLine', {attr: {'stroke-dasharray': 800, 'stroke-dashoffset': 800}}, {attr: {'stroke-dashoffset': 0}, duration: 1.4, ease: 'power2.inOut', immediateRender: true}, t8 + 1.2);
      tl.from('#arrowHead', {opacity: 0, x: -30, duration: 0.3, immediateRender: true}, t8 + 2.5);
      tl.from('#s8 .lohi', {opacity: 0, y: 20, duration: 0.3, stagger: 2.5, immediateRender: true}, t8 + 1.2);
      tl.to('#s8 .ico', {y: -24, duration: 0.2, yoyo: true, repeat: 1, stagger: 0.2, ease: 'power2.out'}, t8 + 2.6);
      tl.to('#tdot', {backgroundColor: GREEN_HI, boxShadow: '0 0 0 5px rgba(20,196,118,0.22)', duration: 0.25}, t8 + 4.8);
      tl.fromTo('#tdot', {scale: 1}, {scale: 1.8, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false}, t8 + 4.8);
      tl.to('#mueR', {y: -24, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.out'}, t8 + 4.8);

      // 9: 제목을 걷고, 뮤가 가운데
      tl.to('#title', {y: -40, autoAlpha: 0, duration: 0.3, ease: 'power2.in'}, t9);
      tl.set(['#strip', '#mueR'], {autoAlpha: 0}, t9);
      tl.from('#mue9', {scale: 0.8, y: 30, transformOrigin: '50% 95%', duration: 0.45, ease: 'back.out(2.5)', immediateRender: false}, t9);

      // 자막: 살짝 올라오고 형광펜이 왼쪽에서 칠해진다. 첫 자막은 썸네일이므로 0초에 다 칠해져 있다
      S.slice(1).forEach((at, i) => {
        const c = '#c' + (i + 2);
        tl.from(c, {opacity: 0, y: 24, duration: 0.3, ease: 'power2.out', immediateRender: false}, at);
        if (i < 7) tl.fromTo(c + ' mark', {backgroundSize: '0% 100%'}, {backgroundSize: '100% 100%', duration: 0.35, stagger: 0.3, ease: 'power2.out', immediateRender: false}, at + 0.35);
      });
    },
    {dependencies: [scenes]},
  );

  // 옛 onUpdate 트윈을 시각 t의 식으로 바꾼 것 셋: 2장면 파형, 3~5장면 파형(시험음 동안 커진다), 7장면 곡선
  const w2 = wavePath(8, tween(t, S[1], D[1], 0, -Math.PI * 14), 75, 880, 190);
  const bandWave = (k: number) => {
    const tone = TONE[k + 2];
    const amp = t < tone + 0.95 ? tween(t, tone, 0.25, 42, 68, 'power2.out') : tween(t, tone + 0.95, 0.3, 68, 42, 'power2.in');
    return wavePath(BANDS[k].cycles, tween(t, S[k + 2], D[k + 2], 0, -Math.PI * 10), amp, 480, 150);
  };
  const p7 = tween(t, S[6] + 2.2, 1.2, 0, 1, 'power2.inOut');
  const t7 = t - S[6];

  return (
    <div className="ep aa e01v2" ref={scope}>
      <Defs icons={ICONS} />

      {/* 제목(A안): 불빛 점은 빨강으로 시작해 8장면 정리 끝에 초록 */}
      <div id="title">
        <div className="lab">
          <span id="tdot" />
          EQ 숫자 읽기
        </div>
        <div className="q">
          EQ의 <span className="u">100 · 1k · 10k</span>, 무슨 숫자?
        </div>
      </div>

      {/* 주파수 띠: 20 Hz ~ 20 kHz, 점이 지금 다루는 칸으로 옮겨 간다 */}
      <svg id="strip" viewBox="0 0 840 110">
        <rect x={10} y={30} width={820} height={60} rx={30} fill="#fff" stroke="#e0e0e0" strokeWidth={1} />
        <g id="cells">
          {BANDS.map((B) => (
            <React.Fragment key={B.b}>
              <rect id={'cell-' + B.b} x={sx(B.f) - 92} y={34} width={184} height={52} rx={26} fill="#f1f1ef" />
              <text id={'ct-' + B.b} x={sx(B.f)} y={72} textAnchor="middle" fontSize={36} fontWeight={800} fill={INK} fontFamily={FONT}>
                {B.label}
              </text>
            </React.Fragment>
          ))}
          <text x={14} y={108} fontSize={28} fontWeight={700} fill="#55595f" fontFamily={FONT}>
            20
          </text>
          <text x={826} y={108} textAnchor="end" fontSize={28} fontWeight={700} fill="#55595f" fontFamily={FONT}>
            20k
          </text>
        </g>
        <circle id="sdot" cx={217} cy={12} r={12} fill={INK} />
      </svg>

      {/* 뮤(2~5·8 장면) */}
      <Mue id="mueR" face="base" />

      {/* 1. 질문 */}
      <Clip scene={scenes[0]}>
        <section id="s1" className="sc">
          <div id="eqboard" className="abs panel">
            {CHIPS.map((c) => (
              <div key={c.label} className="chip" style={{left: c.left}}>
                {c.label}
                <div className="qm">?</div>
              </div>
            ))}
            {CHIPS.map((c) => (
              <svg key={c.ico} className="sil ico" style={{left: c.icoLeft}}>
                <use href={`#${c.ico}`} />
              </svg>
            ))}
          </div>
          <Mue id="mue1" face="question" box={[640, 930, 318, 300]} />
        </section>
      </Clip>

      {/* 2. Hz와 k */}
      <Clip scene={scenes[1]}>
        <section id="s2" className="sc">
          <div className="pan">
            <div id="wv2" className="abs panel">
              <svg width={880} height={190} viewBox="0 0 880 190" style={{position: 'absolute', left: 40, top: 26, overflow: 'visible'}}>
                <line x1={0} y1={95} x2={880} y2={95} stroke="#e0e0e0" strokeWidth={3} />
                <path d={w2} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
              </svg>
              <svg width={880} height={50} viewBox="0 0 880 50" style={{position: 'absolute', left: 40, top: 236, overflow: 'visible'}}>
                <path d="M2 4 V36 M878 4 V36 M2 20 H350 M530 20 H878" stroke="#55595f" strokeWidth={4} />
                <text x={440} y={36} textAnchor="middle" fontFamily={FONT} fontSize={44} fontWeight={800} fill={INK}>
                  1초
                </text>
              </svg>
            </div>
            <div id="k-hz" className="card panel" style={{left: 60, width: 500}}>
              <div className="big">Hz</div>
              <div className="sub">1초에 떠는 횟수</div>
            </div>
            <div id="k-k" className="card panel" style={{left: 590, width: 250}}>
              <div className="big">1k</div>
              <div className="sub">= 1,000</div>
            </div>
          </div>
        </section>
      </Clip>

      {/* 3~5. 대역마다 물건 그림 */}
      {BANDS.map((B, k) => (
        <Clip key={B.b} scene={scenes[k + 2]}>
          <section id={'s' + (k + 3)} className="sc band">
            <div className="pan">
              <div className="wv abs ink">
                <div className="lamp" style={{background: B.lamp}} />
                <div className="hz">{B.hz}</div>
                <div className="per">{B.per}</div>
                <svg width={480} height={150} viewBox="0 0 480 150">
                  <path d={bandWave(k)} fill="none" stroke="#fff" strokeWidth={B.sw} strokeLinecap="round" />
                </svg>
              </div>
              <div className="pill" style={{left: B.pillLeft, top: 378}}>
                {B.pill}
              </div>
              {OBJS[k].map(([name, ...box]) => (
                <Ico key={name} name={name} className="ico obj abs" box={[box[0], box[1], box[2], box[3]]} rotate={box[4]} />
              ))}
              <Rings {...B.ring} />
            </div>
          </section>
        </Clip>
      ))}

      {/* 6. 현장: 말씀이 웅웅 */}
      <Clip scene={scenes[5]}>
        <section id="s6" className="sc">
          <div className="pan">
            <Ico id="cloud6" name="ico-cloud" box={[70, 420, 420, 252]} />
            <div id="eq6" className="eqp abs panel" style={{left: 520, top: 430, width: 480, height: 250}}>
              <svg className="eqsvg" width={480} height={250} viewBox="0 0 800 417">
                <EqPanel h={417} fs={50} p={0} zone={{id: 'zone6', color: RED}} />
              </svg>
            </div>
            <Ico name="ico-mic" box={[80, 720, 340, 408]} />
            <Ico id="spk6" name="ico-speaker" box={[430, 800, 230, 316]} />
            <Rings left={545} top={960} color={RED} />
            <Mue id="mue6" face="question" box={[660, 830, 300, 283]} />
          </div>
        </section>
      </Clip>

      {/* 7. 현장: HPF로 100 아래를 깎는다 */}
      <Clip scene={scenes[6]}>
        <section id="s7" className="sc">
          <div className="pan">
            <div id="eq7" className="eqp abs panel" style={{left: 60, top: 420, width: 960, height: 420}}>
              <svg className="eqsvg" width={960} height={420} viewBox="0 0 800 350">
                <EqPanel h={350} fs={40} p={p7} zone={{id: 'zone7', color: GREEN, label: '깎임'}} />
              </svg>
            </div>
            <Ico id="cloud7" name="ico-cloud" box={[110, 440, 240, 144]} />
            <div id="ctl" className="abs panel">
              <Ico name="ico-mic" box={[36, 40, 170, 204]} />
              <div className="lab">HPF</div>
              <div id="tog">
                <i />
              </div>
              <div id="readout">{t7 < 1.0 ? '꺼짐' : t7 < 3.4 ? '켜짐' : '100 Hz'}</div>
              <div id="track">
                <div id="fill" />
                <div id="thumb" />
              </div>
            </div>
            <Rings left={181} top={1022} color={GREEN} />
            <Mue id="mue7q" face="question" box={[710, 940, 230, 217]} />
            <Mue id="mue7j" face="joy" box={[710, 940, 230, 217]} />
          </div>
        </section>
      </Clip>

      {/* 8. 정리: 주파수 띠가 가운데로 올라오고 칸 위에 물건 */}
      <Clip scene={scenes[7]}>
        <section id="s8" className="sc">
          <Ico name="ico-kick" box={[237, 600, 200, 210]} />
          <Ico name="ico-mic" box={[497, 580, 186, 223]} />
          <Ico name="ico-cymbal" box={[744, 570, 200, 240]} />
          <svg id="arrow8" className="abs" style={{left: 120, top: 950}} width={840} height={50} viewBox="0 0 840 50">
            <path id="arrowLine" d="M20 25 H800" stroke={INK} strokeWidth={10} strokeLinecap="round" fill="none" />
            <path id="arrowHead" d="M780 5 L815 25 L780 45" stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
          <div className="lohi" style={{left: 130}}>
            낮은 소리
          </div>
          <div className="lohi" style={{right: 130}}>
            높은 소리
          </div>
        </section>
      </Clip>

      {/* 9. 끝 화면: 뮤와 계정 이름만(사이트 주소 없음) */}
      <Clip scene={scenes[8]}>
        <section id="s9" className="sc">
          <Mue id="mue9" face="base" box={[290, 560, 500, 472]} />
        </section>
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

      {/* 소리 */}
      <Voices scenes={scenes} />
      {SFX.map(([name, scene, at], i) => (
        <Audio key={i} src={staticFile(A + `sfx/${name}.mp3`)} from={scenes[scene].from + Math.round(at * fps)} />
      ))}
    </div>
  );
};
