import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {
  type AState,
  type BState,
  BASE,
  DGRN,
  PATH_MIC,
  PicA,
  PicB,
  RED,
  type Tag,
  ZK,
  type Zone,
  alongPath,
  fxOf,
  hill,
  zoneMid,
} from './Pics';
import './episode.css';

// 16 보컬 EQ 가이드. 기획서·스토리보드: video/episodes/16-voice-eq-bands/ (고침 1, 2026-12-14)
// 그림 둘: A 전체(마이크 스탠드 → 믹서 → 메인 스피커) → 보컬 채널이 창으로 커져 B 보컬 채널 EQ → 끝에 A로 줄어든다.
// B 안에서는 지도(가로축 범위)만 전체 → 낮은 쪽 → 높은 쪽 → 전체로 움직이고, 손잡이 줄은 그대로 서 있다.
// 모든 값은 시각 t의 식이다(12편 방법). 손잡이 각도가 곧 EQ 곡선의 주파수·게인이고(Pics.tsx knobFreq·knobGain),
// 몸통 덩어리의 불어남도 게인 손잡이 값에서 나온다(s4: 손잡이를 내리는 만큼 그 칸만 가라앉는다).
// 장면 안 시각은 나레이션의 쉼(silencedetect −32 dB, 0.05초)에 맞췄다. 시험음·예시 소리는 없다(사용자 메모).
// 고침 2(2026-12-14): 나레이션 일곱 줄을 다시 받았다. 장면 길이는 0.25 + 말 끝 + 0.35초 안팎을 프레임에 맞춘 `length`다(녹음 끝 무음을 덜어 75초 안에 둔다).

const A = 'episodes/16-voice-eq-bands/assets/';
export const SCRIPT: SceneSpec[] = [
  {id: 's1', voice: A + 'voice/s1.mp3', length: 7.1},
  {id: 's2', voice: A + 'voice/s2.mp3', length: 9.5},
  {id: 's3', voice: A + 'voice/s3.mp3', length: 9.5},
  {id: 's4', voice: A + 'voice/s4.mp3', length: 6.9},
  {id: 's5', voice: A + 'voice/s5.mp3', length: 10.8},
  {id: 's6', voice: A + 'voice/s6.mp3', length: 10.0},
  {id: 's7', voice: A + 'voice/s7.mp3', length: 15.2},
  {id: 's8', voice: A + 'voice/s8.mp3', length: 4.2},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]. 기획서 「소리」의 꼭 넣을 10개
const SFX: [string, number, number][] = [
  ['pop', 0, 0.2],
  ['whoosh', 0, 4.35],
  ['click', 1, 7.6],
  ['click', 3, 1.8],
  ['click', 3, 4.55],
  ['ding', 3, 5.55],
  ['whoosh', 4, 0],
  ['whoosh', 6, 0],
  ['ding', 6, 13.7],
  ['whoosh', 7, 0],
];

type Step = [at: number, dur: number, to: number, ease?: string];
const kf = (t: number, v0: number, steps: Step[]) => steps.reduce((v, [at, dur, to, ease = 'power2.inOut']) => (t < at ? v : tween(t, at, dur, v, to, ease)), v0);
const bump = (t: number, at: number, dur: number) => (t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur));
const pop = (t: number, at: number) => (t < at ? 0 : tween(t, at, 0.4, 0.5, 1, 'back.out(2.5)'));
const win = (t: number, ws: [number, number][], up = 0.3) => Math.max(0, ...ws.map(([a, b]) => Math.min(tween(t, a, up, 0, 1, 'power2.out'), tween(t, b, 0.25, 1, 0, 'power2.in'))));
const inAny = (t: number, ws: [number, number][]) => ws.some(([a, b]) => t >= a && t < b);
const popWin = (t: number, a: number, b: number) => (t < a ? 0 : Math.min(pop(t, a), tween(t, b, 0.2, 1, 0)));
function pick<T>(t: number, list: [number, T][]): [number, T | null] {
  let cur: [number, T | null] = [0, null];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const L = Math.log10;
const END = 1e9;

const cap = (a: React.ReactNode, b: React.ReactNode) => (
  <>
    <span>{a}</span>
    <span>{b}</span>
  </>
);
const Y: React.FC<{children: React.ReactNode}> = ({children}) => <mark>{children}</mark>;

// A의 보컬 채널(확대할 자리)과 판
const BOX = [392, 870, 120, 290];
const PANEL = [60, 420, 960, 840];
const BOXC = [BOX[0] + BOX[2] / 2, BOX[1] + BOX[3] / 2];
const PANC = [PANEL[0] + PANEL[2] / 2, PANEL[1] + PANEL[3] / 2];
const KA = Math.sqrt((PANEL[2] / BOX[2]) * (PANEL[3] / BOX[3]));

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ready = scenes.length === SCRIPT.length;
  // 타임라인은 비워 둔다: 모든 움직임을 t의 식으로 계산한다(12편과 같다)
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e16" ref={scope} />;
  const [S1, S2, S3, S4, S5, S6, S7, S8] = scenes.map((s) => s.from / fps);

  // ── 그림 A ↔ B 창 ──
  const u = kf(t, 0, [[S1 + 4.35, 0.6, 1], [S8 + 0.0, 0.6, 0]]);
  const W = BOX.map((v, i) => lerp(v, PANEL[i], u));
  const k = KA ** u;
  const c = [lerp(BOXC[0], PANC[0], u), lerp(BOXC[1], PANC[1], u)];
  const aT = `translate(${c[0]}px, ${c[1]}px) scale(${k}) translate(${-BOXC[0]}px, ${-BOXC[1]}px)`;
  const bT = `translate(${c[0] - W[0]}px, ${c[1] - W[1]}px) scale(${k / KA}) translate(${-PANC[0]}px, ${-PANC[1]}px)`;
  const aOp = 1 - tween(u, 0.1, 0.5, 0, 1);
  const coverOp = tween(u, 0, 0.3, 0, 1);
  const bOp = tween(u, 0.1, 0.3, 0, 1);
  const boxOp = t < S8 ? Math.min(tween(t, S1 + 2.4, 0.25, 0, 1), 1 - tween(u, 0.6, 0.35, 0, 1)) : Math.min(tween(t, S8, 0.15, 0, 1), 1 - tween(t, S8 + 0.75, 0.3, 0, 1));

  const aS: AState = {
    bead: t < S1 + 4.35 ? alongPath(PATH_MIC, tween(t, S1 + 0.3, 1.2, 0, 1, 'power1.inOut')) : null,
    clean: t >= S8 ? 1 : 0,
    bubble: t >= S8 + 0.7 ? pop(t, S8 + 0.7) : 0,
  };

  // ── 그림 B 값 ──
  const lo = 10 ** kf(t, L(50), [[S2, 0.6, L(40)], [S5, 0.6, L(900)], [S7, 0.6, L(50)]]);
  const hi = 10 ** kf(t, L(15000), [[S2, 0.6, L(1300)], [S5, 0.6, L(15000)], [S7, 0.6, L(15000)]]);
  // 높은 쪽 지도는 덩어리가 낮게 깔려서 세로 배율을 키운다(기획자 의견, 정지 화면으로 정함)
  const vscale = kf(t, 1, [[S5, 0.6, 1.5], [S7, 0.6, 1]]);
  const zc = (z: Zone) => fxOf(zoneMid(z), lo, hi);

  const hpf = kf(t, 0, [[S2 + 7.6, 0.4, 1], [S7 + 0.05, 0.45, 0], [S7 + 12.4, 0.4, 1]]);
  const freqDeg = kf(t, 15, [[S4 + 1.8, 0.8, -60], [S7 + 0.05, 0.5, 15]]);
  const gainDeg = kf(t, 0, [[S4 + 4.55, 0.8, -45], [S7 + 0.05, 0.5, 0]]);
  const gainFrac = gainDeg / -45;
  const body = t < S4 ? kf(t, 0, [[S3 + 6.0, 0.8, 1.4]]) + 0.3 * bump(t, S3 + 4.0, 0.7) : t < S7 + 12.7 ? 1.4 * (1 - gainFrac) : tween(t, S7 + 12.7, 0.4, 1.4, 0);
  const clear = kf(t, 0, [[S5 + 4.6, 0.5, 1.0], [S5 + 8.3, 0.6, -0.8], [S6 + 0.0, 0.4, 0], [S7 + 0.05, 0.5, 1.3], [S7 + 13.0, 0.4, 0]]);
  const sss = kf(t, 0, [[S6 + 5.8, 0.4, 1.2], [S6 + 8.2, 0.4, 0.3], [S7 + 0.05, 0.5, 1.2], [S7 + 13.3, 0.4, 0.3]]);
  const bumps = {body, clear, sss};
  const peakTop = (z: Zone) => BASE - vscale * hill(zoneMid(z), bumps, hpf);

  const lit: Record<Zone, number> = {
    noise: win(t, [[S2 + 0.4, S3], [S7 + 1.3, END]]),
    body: win(t, [[S3 + 0.3, S5 + 0.3], [S7 + 3.7, END]]),
    clear: win(t, [[S5 + 0.5, S6], [S7 + 6.3, END]]),
    sss: win(t, [[S6 + 0.3, S7], [S7 + 9.2, END]]),
  };
  const sssNarrow = t >= S6 && t < S6 + 3.6 ? tween(t, S6 + 2.9, 0.6, 1, 0) : 0;

  const tags: Tag[] = [
    {text: '에어컨 · 발소리', color: '#5c626a', cx: zc('noise'), y: 570, s: popWin(t, S2 + 2.3, S2 + 4.55)},
    {text: '웅웅 울림', color: RED, cx: zc('noise'), y: 570, s: popWin(t, S2 + 5.0, S2 + 7.9)},
    {text: '따뜻함', color: DGRN, cx: 820, y: 690, s: popWin(t, S3 + 4.0, S3 + 6.4)},
    {text: '답답 · 먹먹', color: RED, cx: 820, y: 690, s: popWin(t, S3 + 6.4, S4 + 4.6)},
    {text: '날카롭게 쏜다', color: RED, cx: 280, y: 600, s: popWin(t, S5 + 5.8, S5 + 8.3)},
    {text: '말이 묻힌다', color: '#5c626a', cx: 280, y: 600, s: popWin(t, S5 + 8.9, S6 + 0.3)},
    {text: '스 · 츠', color: '#5c626a', cx: zc('sss'), y: 560, s: popWin(t, S6 + 0.4, S6 + 5.8)},
    {text: '귀를 찌른다', color: RED, cx: zc('sss') - 230, y: 600, s: popWin(t, S6 + 5.8, S7)},
  ];
  const arrows = [
    {cx: zc('clear'), y: peakTop('clear') - 16, op: win(t, [[S5 + 7.2, S5 + 8.3]], 0.2)},
    ...(['noise', 'body', 'clear'] as Zone[]).map((z, i) => ({cx: zc(z), y: 676 + 22 * tween(t, S7 + 12.4 + 0.3 * i, 0.25, 0, 1, 'power2.out'), op: t < S7 ? 0 : tween(t, S7 + 12.4 + 0.3 * i, 0.25, 0, 1)})),
  ];
  const nums = ZK.map((z, i) => ({n: i + 1, cx: zc(z), s: t < S7 ? 0 : pop(t, S7 + [1.3, 3.7, 6.3, 9.2][i])}));
  const deS = t < S7 ? popWin(t, S6 + 7.9, S7) : pop(t, S7 + 9.2);
  const deesser = deS > 0 ? {cx: zc('sss'), y: peakTop('sss') - 14 - 52, s: deS} : null;

  // 손: s2 HPF 스위치, s4 주파수 → 게인 손잡이. 손가락 끝이 손잡이 왼쪽 테에 붙는다
  let hand: BState['hand'] = null;
  if (t >= S2 + 6.3 && t < S3) hand = {x: 188 + 74 * hpf, y: 1040, on: win(t, [[S2 + 6.4, S2 + 8.9]]), down: inAny(t, [[S2 + 7.4, S2 + 8.0]])};
  if (t >= S4 + 0.9 && t < S5) hand = {x: lerp(450, 730, tween(t, S4 + 3.75, 0.45, 0, 1, 'power2.inOut')), y: 1050, on: win(t, [[S4 + 1.0, S4 + 6.2]]), down: inAny(t, [[S4 + 1.75, S4 + 2.65], [S4 + 4.5, S4 + 5.4]])};

  const bS: BState = {
    lo,
    hi,
    vscale,
    hillsIn: tween(t, S1 + 5.05, 0.8, 0, 1, 'power2.out'),
    labelOn: ZK.map((_, i) => tween(t, S1 + 5.7 + 0.25 * i, 0.3, 0, 1)),
    lit,
    sssNarrow,
    bumps,
    hpf,
    freqDeg,
    gainDeg,
    pointOn: t < S4 + 1.5 ? 0 : t < S7 ? tween(t, S4 + 1.5, 0.3, 0, 1, 'back.out(2)') : tween(t, S7, 0.3, 1, 0),
    tags,
    nums,
    arrows,
    deesser,
    hand,
    box: win(t, [[S6 + 9.1, S7 + 0.3]], 0.2),
  };

  const [capAt, capNode] = pick<React.ReactNode>(t, [
    [0, cap(<>보컬 <Y>EQ 가이드</Y></>, '칸마다 하나씩 짚어요')],
    [S1 + 2.4, cap(<><Y>EQ</Y> 화면에</>, '목소리를 펼쳐 놓고')],
    [S1 + 5.45, cap('낮은 칸부터', <><Y>차례로</Y> 볼게요</>)],
    [S2, cap('100 Hz 아래는', <>에어컨·발소리 같은 <Y>잡음</Y> 자리</>)],
    [S2 + 4.55, cap('잡음이 웅웅 울리면', <><Y>HPF</Y>를 켜서</>)],
    [S2 + 8.1, cap('100 Hz 아래를', <Y>잘라요</Y>)],
    [S3, cap('200~500 Hz는', <>목소리의 <Y>몸통</Y></>)],
    [S3 + 3.95, cap('몸통은 목소리를', <><Y>따뜻하게</Y> 해요</>)],
    [S3 + 5.85, cap('이 칸이 크면', <><Y>이불 덮은 듯</Y> 먹먹해요</>)],
    [S4, cap(<><Y>주파수</Y> 손잡이로</>, '이 칸을 고르고')],
    [S4 + 4.25, cap(<><Y>게인</Y> 손잡이를</>, '조금 내려 깎아요')],
    [S5, cap('2~4 kHz는', <>말을 <Y>알아듣게</Y> 하는 칸</>)],
    [S5 + 4.35, cap('이 칸이 커서 날카로우면', <Y>살짝 깎고</Y>)],
    [S5 + 8.3, cap('이 칸이 모자라면', <>말이 <Y>묻혀요</Y></>)],
    [S6, cap('스 · 츠 같은', <><Y>치찰음</Y>은</>)],
    [S6 + 2.5, cap('흔히', <><Y>6~9 kHz</Y> 언저리</>)],
    [S6 + 5.15, cap('치찰음이 귀를 찌르면', <>셀 때만 누르는 <Y>디에서</Y></>)],
    [S7, cap('웅웅 울리면', <Y>HPF</Y>)],
    [S7 + 3.6, cap('먹먹하면', <Y>200~500 Hz</Y>)],
    [S7 + 6.2, cap('날카로우면', <Y>2~4 kHz</Y>)],
    [S7 + 9.1, cap('스 소리가 세면', <Y>디에서</Y>)],
    [S7 + 11.85, cap('그 칸을 올리기보다', <>먼저 조금 <Y>깎아요</Y></>)],
    [S8, cap('궁금한 주제가 있으면', <><Y>댓글</Y>로 남겨 주세요</>)],
  ]);

  const panelOut = tween(t, S8 + 2.2, 0.35, 0, 1, 'power2.in');
  const endIn = tween(t, S8 + 2.3, 0.35, 0, 1);

  return (
    <div className="ep aa e16" ref={scope}>
      <Defs />

      {/* 제목(A안): 노랑 점 + 연초록 라벨 + 흰 질문, 핵심 단어 노랑. 가이드라 빨간 점은 쓰지 않는다 */}
      <div id="title" style={{opacity: 1 - panelOut}}>
        <div className="lab">
          <span id="tdot" />
          목소리 높이별로 보기
        </div>
        <div className="q">
          보컬 <span className="u">EQ 가이드</span>
        </div>
      </div>

      {panelOut < 1 ? (
        <div className="fold" style={{transform: `scaleY(${1 - panelOut})`, opacity: 1 - panelOut * 0.6}}>
          <div className="panel" />
          <div className="pclip">
            <div className="pin">
              {aOp > 0 ? (
                <div className="layer zl" style={{transform: aT, opacity: aOp}}>
                  <PicA s={aS} />
                </div>
              ) : null}
              {u > 0 ? (
                <div className="win" style={{left: W[0], top: W[1], width: W[2], height: W[3], borderRadius: lerp(18, 40, u)}}>
                  <div className="cover" style={{opacity: coverOp}} />
                  <div className="layer zl" style={{left: 0, top: 0, transform: bT, opacity: bOp}}>
                    <PicB s={bS} />
                  </div>
                </div>
              ) : null}
              {boxOp > 0 ? <div className="zbox" style={{left: W[0] - 10, top: W[1] - 10, width: W[2] + 20, height: W[3] + 20, opacity: boxOp}} /> : null}
            </div>
          </div>
        </div>
      ) : null}

      {/* 끝 화면: 뮤(기본)와 계정 이름. 사이트 주소 없음 */}
      {endIn > 0 ? (
        <div className="end" style={{opacity: endIn, transform: `translateY(${(1 - endIn) * 30}px)`}}>
          <svg className="mue" viewBox="-6 0 212 200">
            <use href="#mue-base" />
          </svg>
          <div className="acct">unmute_please_</div>
          <div className="acct2">뮤트 좀 풀어주세요</div>
        </div>
      ) : null}

      {capNode ? (
        <div className="caption" style={capAt > 0 ? {transform: `translateY(${tween(t, capAt, 0.3, 24, 0, 'power2.out')}px)`, opacity: tween(t, capAt, 0.3, 0, 1)} : undefined}>
          {capNode}
        </div>
      ) : null}

      <Voices scenes={scenes} />
      {SFX.map(([nm, sc0, at], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${nm}.mp3`)} from={scenes[sc0].from + Math.round(at * fps)} />
      ))}
    </div>
  );
};
