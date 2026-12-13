import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {INK, RED, YELLOW} from './Art';
import './episode.css';
import {A_EAR, A_PLOT, type AS, B_PLOT, type BS, D_HX, D_ROWS, type DS, EQ_G, EQ_K, eqKnob, fx, MAP0, type MapS, type P, PicA, PicB, PicD, type Rect} from './Pics';
import {C3D} from './coords';

// 11 보컬이 “제 소리 더 주세요” 할 때(제목 고침 2026-12-14, 앞 제목 「“더 주세요”, 올리면 될까요?」. 고침 2: 주파수 대역 마스킹) 기획서·스토리보드: video/episodes/11-masking-turn-down/
// 흰 판은 끝 화면 전까지 그대로 있고, 판 안의 그림이 넷(A 무대, B 주파수 지도, C 귀 속 칸, D 지도 + 믹서) 사이를 오간다(Pics.tsx).
// A는 3D 무대다(고침 4 three.js → 고침 5 Blender Cycles로 그린 PNG, video/episodes/11-masking-turn-down/tools/README.md): 무대 앞 가까이에서
// 보컬이 「더 주세요」를 청하고, 카메라가 방송실 믹서 뒤로 물러난다. 그 뒤로 A는 늘 방송실 카메라이고, 귀 칸(작은 지도)·말풍선·고리 같은 2D를
// Blender가 프레임마다 내보낸 화면 좌표(coords.ts)에 붙인다. 움직이는 구간만 프레임으로 그렸고 멈춘 동안은 한 장을 잡아 둔다(pick3d).
// 넘어가기 = A에서 그 자리가 커지며 다음 그림이 되고(A는 커지며 흐려지고 다음 그림은 그 자리에서 커지며 나타난다), 돌아오기 = 거꾸로.
// B ↔ C는 같은 가로축 위에서 언덕이 한 옥타브씩 칸으로 잘리고 다시 붙는다(값 하나 cut).
// 「보컬 귀에 들리는 소리」 상태(언덕 높이·채움·EQ 파임·AUX 크기)는 하나이고 A·B·D의 지도가 모두 같은 값을 그린다.
// 그래서 EQ 점을 내리면 같은 순간 지도에서 악기 언덕의 띠 안만 꺼지고, AUX 샌드를 줄이면 언덕이 통째로 낮아진다.
// 모든 값은 시각 t의 식이다. 타임라인은 끝 화면에서 판째로 가라앉는 움직임만 맡는다. 장면 안 시각은 나레이션의 쉼(silencedetect)에 맞췄다.

const A = 'episodes/11-masking-turn-down/assets/';
// 예시 소리(시험음)는 넣지 않는다(2026-12-13 사용자: 예쁜 소리가 나지 않아 필요 없다).
// s6·s7은 나레이션 뒤 딱지를 읽을 틈을 length로 둔다(0.25 + 나레이션 + 0.35에 더한 초)
export const SCRIPT: SceneSpec[] = [
  {id: 's1', voice: A + 'voice/s1.mp3'},
  {id: 's2', voice: A + 'voice/s2.mp3'},
  {id: 's3', voice: A + 'voice/s3.mp3'},
  {id: 's4', voice: A + 'voice/s4.mp3'},
  {id: 's5', voice: A + 'voice/s5.mp3'},
  {id: 's6', voice: A + 'voice/s6.mp3', length: 7.9},
  {id: 's7', voice: A + 'voice/s7.mp3', length: 7.2},
  {id: 's8', voice: A + 'voice/s8.mp3'},
  {id: 's9', voice: A + 'voice/s9.mp3', length: 3.3},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]. 이름에 /가 없으면 공용(shared/audio/sfx/<이름>.mp3), 있으면 이 편 assets의 파일.
// 고침 6(2026-12-14 벤치마킹 시험 적용, 사용자: prodybackstage에서 가져온 것을 이 편에 바로 적용): 그림이 바뀌는 곳마다 휙,
// 초록(바른 것)이 켜지는 프레임에 딩, 문제를 보이는 순간 1초 안쪽 문제 소리(mask·buzz, tools/make-sfx.sh로 만든 소리). 10개 → 20개
const MASK = 'episodes/11-masking-turn-down/assets/sfx/mask.wav';
const BUZZ = 'episodes/11-masking-turn-down/assets/sfx/buzz.wav';
const SFX: [string, number, number][] = [
  ['pop', 0, 0.95],
  ['whoosh', 1, 2.0],
  [MASK, 1, 3.9], // 악기 언덕이 부풀어 목소리가 묻힌다
  [MASK, 3, 3.0], // 띠 테두리가 빨개진다(악기가 목소리를 덮음)
  ['pop', 3, 7.2],
  ['whoosh', 3, 8.85], // B → C(언덕이 칸으로 잘림)
  ['ding', 3, 13.0], // 낮은 칸 불이 초록(목소리 들려요)
  ['whoosh', 4, 0.0], // C → B
  [BUZZ, 4, 1.4], // 틀린 법: 목소리를 올리면 크기 막대가 빨강까지
  ['ding', 4, 3.1], // 바른 법 초록 딱지
  ['whoosh', 5, 0.0], // B → A
  ['whoosh', 5, 1.2],
  ['click', 5, 4.4],
  ['click', 5, 5.2],
  ['ding', 5, 5.9],
  ['click', 6, 3.4],
  ['click', 6, 4.1],
  ['ding', 6, 4.6], // 크기로 양보해 목소리 둔덕이 드러난다
  ['whoosh', 7, 0.0], // D → A
  ['ding', 7, 4.6],
];

/** 카메라(고침 6): 판 안 그림 전체를 점 (x, y)를 축으로 k배 밀고 당긴다. [시각, 걸리는 초, k, x, y]. x·y를 빼면 앞 축 그대로.
 *  그림이 바뀌는 순간(창 확대·B ↔ C)과 보컬이 말하는 동안(입 프레임은 1배 그림)에는 k = 1로 둔다 */
type CamStep = [at: number, dur: number, k: number, x?: number, y?: number];
type Cam = {k: number; x: number; y: number};
const camAt = (t: number, steps: CamStep[]): Cam =>
  steps.reduce<Cam>((c, [at, dur, k, x = c.x, y = c.y]) => (t < at ? c : {k: tween(t, at, dur, c.k, k, 'power2.inOut'), x: tween(t, at, dur, c.x, x, 'power2.inOut'), y: tween(t, at, dur, c.y, y, 'power2.inOut')}), {k: 1, x: 540, y: 840});
/** 화면 좌표의 카메라를 원점이 (ox, oy)인 층의 transform으로 */
const camXf = (c: Cam, ox = 0, oy = 0) => `translate(${((c.x - ox) * (1 - c.k)).toFixed(2)}px, ${((c.y - oy) * (1 - c.k)).toFixed(2)}px) scale(${c.k.toFixed(4)})`;

type Step = [at: number, dur: number, to: number, ease?: string];
const kf = (t: number, v0: number, steps: Step[]) => steps.reduce((v, [at, dur, to, ease = 'power2.inOut']) => (t < at ? v : tween(t, at, dur, v, to, ease)), v0);
const bump = (t: number, at: number, dur = 0.4) => (t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur));
const pop = (t: number, at: number) => (t < at ? 0 : tween(t, at, 0.4, 0.5, 1, 'back.out(2.5)'));
function pick<T>(t: number, list: [number, T][]): [number, T | null] {
  let cur: [number, T | null] = [0, null];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}
const inAny = (t: number, ws: [number, number][]) => ws.some(([a, b]) => t >= a && t < b);
const win = (t: number, ws: [number, number][], up = 0.3, down = 0.25) => Math.max(0, ...ws.map(([a, b]) => Math.min(tween(t, a, up, 0, 1, 'power2.out'), tween(t, b, down, 1, 0, 'power2.in'))));
const wob = (t: number, at: number, dur: number, deg: number) => (t < at || t > at + dur ? 0 : deg * Math.sin((4 * Math.PI * (t - at)) / dur) * (1 - (t - at) / dur));

/** 손가락(07·08편과 같은 그림). 끝이 (x, y)에 오고 손은 오른쪽 아래로 빠진다 */
const Finger: React.FC<{x: number; y: number; on: number}> = ({x, y, on}) => (
  <svg className="hand" width={1} height={1} style={{left: x, top: y + (1 - on) * 110, opacity: Math.min(1, on * 2)}}>
    <g transform="rotate(-28)">
      <rect x={-21} y={-4} width={42} height={124} rx={21} fill="#ffe2c2" stroke={INK} strokeWidth={4} />
      <rect x={-11} y={4} width={22} height={18} rx={8} fill="#fff6ea" stroke={INK} strokeWidth={3} />
    </g>
  </svg>
);

const cap = (a: React.ReactNode, b: React.ReactNode) => (
  <>
    <span>{a}</span>
    <span>{b}</span>
  </>
);

/** 넘어가기 한 번: A의 자리(중심 cs)가 다음 그림의 자리(중심 ct)로 s배 커진다 */
type Zoom = {cs: [number, number]; ct: [number, number]; s: number};
// 3D 구간(Blender, tools/scene.py): S1 = 영상 프레임 9~116(손 들기·말하기·카메라가 방송실로 물러남, 1360×1200),
// B = 방송실 카메라에서 입 벌림 셋(s8 말하는 동안), Z = 방송실 카메라 쉼을 2배 크기(2720×2400)로 그린 한 장(확대 전환 동안 CSS로 키운다)
const S1_FIRST = 9;
const S1_N = C3D.S1.length;
const MOUTHS = [0.2, 0.45, 0.7];
const png = (seg: string, f: number) => staticFile(`episodes/11-masking-turn-down/assets/3d/${seg}/f_${String(f).padStart(4, '0')}.png`);
// 방송실 카메라에서 본 자리(움직이지 않는다. S1 마지막 장 = 방송실 쉼)
const BOOTH = C3D.S1[S1_N - 1];
const EAR = BOOTH.pts.ear;
const WEDGE_AT = BOOTH.pts.wedge;
const FADER_V = BOOTH.pts.fader;
const A_MIX: Rect = (() => {
  const r = BOOTH.boxes.mix;
  return [r[0] - 14, r[1] - 14, r[2] + 28, r[3] + 28];
})();
const A_BAND: Rect = (() => {
  const r = BOOTH.boxes.band;
  return [r[0] - 10, r[1] - 10, r[2] + 20, r[3] + 20];
})();
const ZOOM: Record<'b' | 'd', Zoom> = {
  // 작은 지도 칸이 큰 지도 칸과 같은 비율이라 언덕이 그대로 커진다
  b: {cs: [(A_PLOT.x0 + A_PLOT.x1) / 2, (A_PLOT.top + A_PLOT.base) / 2], ct: [(B_PLOT.x0 + B_PLOT.x1) / 2, (B_PLOT.top + B_PLOT.base) / 2], s: (B_PLOT.x1 - B_PLOT.x0) / (A_PLOT.x1 - A_PLOT.x0)},
  // 믹서 자리가 커지며 D(믹서 안: 채널 EQ, AUX 샌드)가 된다
  d: {cs: [A_MIX[0] + A_MIX[2] / 2, A_MIX[1] + A_MIX[3] / 2], ct: [540, 840], s: 900 / A_MIX[2]},
};
/** z(0 = A, 1 = 다음 그림)일 때 A와 다음 그림을 놓는 transform(화면 좌표: q = a + m·p) */
function zoomXf(zm: Zoom, z: number) {
  const k = Math.pow(zm.s, z);
  const c = [zm.cs[0] + (zm.ct[0] - zm.cs[0]) * z, zm.cs[1] + (zm.ct[1] - zm.cs[1]) * z];
  const a1: [number, number] = [c[0] - k * zm.cs[0], c[1] - k * zm.cs[1]];
  const m = k / zm.s;
  const ad: [number, number] = [c[0] - m * zm.ct[0], c[1] - m * zm.ct[1]];
  return {
    p1: `translate(${a1[0].toFixed(2)}px, ${a1[1].toFixed(2)}px) scale(${k.toFixed(4)})`,
    det: `translate(${ad[0].toFixed(2)}px, ${ad[1].toFixed(2)}px) scale(${m.toFixed(4)})`,
    a1,
    k,
  };
}

type TagItem = [text: React.ReactNode, kind: '' | 'red' | 'green' | 'off', at: number, w: number];
const tagW = (n: number) => Math.round(n * 29 + 48);
const pillW = (n: number) => Math.round(n * 31 + 52); // 빨강·초록·회색 딱지는 30px 글자

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const S = scenes.map((s) => s.from / fps);
  const ready = scenes.length === SCRIPT.length;
  const scope = useGsapTimeline<HTMLDivElement>(
    ({timeline: tl}) => {
      if (!ready) return;
      // 끝 화면: 제목과 판이 판째로 가라앉으며 걷힌다
      tl.fromTo('#rig', {y: 0, opacity: 1}, {y: 260, opacity: 0, duration: 0.5, ease: 'power2.in', immediateRender: false}, S[8]);
    },
    {dependencies: [scenes]},
  );
  if (!ready) return <div className="ep aa e11" ref={scope} />;
  const [S0, S1, S2, S3, S4, S5, S6, S7, S8] = S;

  // ---------------------------------------------------------------- 카메라(고침 6): 한 그림 안에서 2~3초마다 지금 말하는 자리로 밀고 돌아온다
  const bandX = (fx(B_PLOT, 2000) + fx(B_PLOT, 4000)) / 2; // B·C의 2~4 kHz 띠 가운데(D 지도도 거의 같은 x)
  const mouth0 = C3D.S1[0].pts.mouth;
  // 판 맨 위 그림 이름(y 434~470)은 밀었을 때 다 들어오거나 다 나가게 축의 y를 골랐다(반쯤 잘린 글자가 서 있지 않게)
  const cam = camAt(t, [
    [0, 2.6, 1.06, mouth0[0], mouth0[1]], // 0초부터 보컬 쪽으로 천천히(첫 프레임은 1배 그대로)
    [S0 + 2.7, 1.0, 1], // 3D 카메라가 방송실로 물러나는 동안 같이 돌아온다
    [S0 + 3.9, 0.7, 1.18, FADER_V[0], FADER_V[1]], // 목소리 페이더
    [S1, 0.7, 1.15, WEDGE_AT[0] + 40, WEDGE_AT[1] - 40], // 발밑 모니터로 옮겨 감
    [S1 + 0.8, 0.5, 1], // 귀 칸 테두리 전에 전체
    [S1 + 3.7, 0.6, 1.18, bandX, 930], // B: 「악기에 묻혀요」
    [S2, 0.5, 1],
    [S2 + 2.4, 0.8, 1.2, bandX, 900], // 2~4 kHz 띠가 내려온다
    [S3 + 0.4, 0.8, 1.1, 640, 820], // 기타·건반 언덕이 솟는 것이 보이게 조금 물러남
    [S3 + 3.8, 0.6, 1], // 마스킹 정의는 전체로
    [S3 + 11.5, 0.5, 1.22, bandX, 860], // C: 띠 칸 위 불 「안 들려요」
    [S3 + 12.6, 0.5, 1], // 낮은 칸 불 「들려요」
    [S4 + 0.6, 0.6, 1.18, 850, 930], // 목소리를 올린다 + 크기 막대(막대가 버튼 기둥 왼쪽에 남게 축을 오른쪽에)
    [S4 + 3.1, 0.6, 1.22, 780, 860], // 비켜 줄 자리
    [S4 + 5.2, 0.6, 1], // B → A 전에 1배
    [S5 + 3.6, 0.6, 1.2, 250, 990], // D: 기타 채널 EQ
    [S5 + 4.95, 0.4, 1.2, 720, 990], // 손가락을 따라 건반 채널 EQ로
    [S5 + 5.3, 0.5, 1], // 지도에서 목소리 둔덕이 드러나는 것은 전체로
    [S5 + 6.4, 0.6, 1.2, 700, 820], // 드러난 목소리 둔덕
    [S6 + 0.1, 0.5, 1],
    [S6 + 2.6, 0.6, 1.1, 580, 1160], // AUX 샌드 줄
    [S6 + 4.2, 0.5, 1],
    [S6 + 5.3, 0.6, 1.2, 700, 820], // 크기로 양보해도 또렷한 목소리 둔덕
    [S7 - 0.7, 0.6, 1], // D → A 전에 1배
    [S7 + 2.3, 0.7, 1.15, A_BAND[0] + A_BAND[2] / 2, A_BAND[1] + A_BAND[3] / 2], // A: 기타·건반(말풍선이 걷힌 뒤)
    [S7 + 4.9, 0.6, 1],
  ]);

  // ---------------------------------------------------------------- 확대 정도(0 = A, 1 = 다음 그림)
  const zB = kf(t, 0, [[S1 + 2.0, 0.6, 1], [S5, 0.5, 0]]);
  const zD = kf(t, 0, [[S5 + 1.2, 0.6, 1], [S7, 0.5, 0]]);
  const [detail, z] = zB > 0 ? (['b', zB] as const) : zD > 0 ? (['d', zD] as const) : ([null, 0] as const);
  const xf = detail ? zoomXf(ZOOM[detail], z) : null;
  // 두 그림이 같이 보이는 구간을 z 0.4~0.6으로 좁힌다(「11편에서 배운 것」)
  const aOp = detail ? tween(z, 0.35, 0.25, 1, 0) : 1;
  const detOp = detail ? tween(z, 0.4, 0.25, 0, 1) : 0;
  const still = z === 0 || z === 1;
  // 보컬이 말하는 동안(말풍선)만 입이 움직인다. s1의 손 들기·말하기·카메라(무대 앞 → 방송실, 2.85초부터 1초)는 S1 구간 프레임에 그려져 있다.
  // s8은 방송실 카메라에서 입 벌림 셋 중 가까운 장을 고른다(입 값의 식은 고침 4와 같다)
  const talkW: [number, number][] = [[S0 + 1.1, S0 + 3.1], [S7 + 0.45, S7 + 1.6]];
  const tv = 0.4 + talkW.reduce((a, [w0, w1]) => a + Math.min(Math.max(t - w0, 0), w1 - w0), 0);
  const talking = inAny(t, talkW);
  function pick3d(): ['S1' | 'B' | 'Z', number] {
    if (xf) return ['Z', 0];
    const f = Math.round((t - S0) * 30);
    if (f < S1_FIRST + S1_N) return ['S1', Math.min(Math.max(f - S1_FIRST, 0), S1_N - 1)];
    if (talking) {
      const m = 0.15 + 0.6 * Math.abs(Math.sin(2 * Math.PI * 3.1 * tv));
      return ['B', MOUTHS.reduce((bi, v, i) => (Math.abs(v - m) < Math.abs(MOUTHS[bi] - m) ? i : bi), 0)];
    }
    // 방송실 쉼을 카메라로 밀 때는 2배로 그린 Z 장(같은 그림)을 써서 흐려지지 않는다
    return cam.k > 1.001 ? ['Z', 0] : ['S1', S1_N - 1];
  }
  const [seg3, f3] = pick3d();
  const c3 = C3D[seg3][f3];

  // ---------------------------------------------------------------- 보컬 귀에 들리는 소리(지도 셋이 같이 그린다)
  // 한 순간에 움직이는 것은 나레이션이 말하는 것 하나다: 언덕은 하나씩 차례로 솟고, 「악기에 묻혀요」에서 악기 언덕이 한 번 부푼다
  const swell = bump(t, S1 + 3.9, 0.9);
  const instFill = kf(t, 1, [[S2 + 2.7, 0.5, 0]]);
  const gFill = t < S3 ? instFill : kf(t, 0, [[S3 + 0.8, 0.5, 1]]);
  const kFill = t < S3 ? instFill : kf(t, 0, [[S3 + 1.8, 0.5, 1]]);
  const gdn = kf(t, 0, [[S5 + 4.4, 0.6, 1], [S6, 0.4, 0], [S7, 0.4, 1]]);
  const kdn = kf(t, 0, [[S5 + 5.2, 0.6, 1], [S6, 0.4, 0], [S7, 0.4, 1]]);
  const aG = kf(t, 1, [[S6 + 3.4, 0.5, 0]]);
  const aK = kf(t, 1, [[S6 + 4.1, 0.5, 0]]);
  const vk = kf(t, 1, [[S4 + 0.5, 0.5, 1.6], [S4 + 3.0, 0.5, 1]]);
  const map: MapS = {
    ...MAP0,
    vk,
    g: {h: 1 + 0.15 * bump(t, S3 + 0.8, 0.7) + 0.07 * swell, fill: gFill, dn: gdn, vol: 0.6 + 0.4 * aG},
    k: {h: 1 + 0.15 * bump(t, S3 + 1.8, 0.7) + 0.07 * swell, fill: kFill, dn: kdn, vol: 0.6 + 0.4 * aK},
    band: kf(t, 0, [[S2 + 4.4, 0.5, 1, 'power2.out']]),
    red: inAny(t, [[S3 + 3.0, S4]]) ? 1 : 0,
    glow: win(t, [[S2 + 5.3, S3 + 0.8], [S5 + 5.9, S6], [S6 + 4.6, S8]]),
    ghostV: bump(t, S3 + 7.8, 0.9),
    cut: kf(t, 0, [[S3 + 8.85, 0.6, 1], [S4, 0.4, 0]]),
    lit: t >= S3 + 12.0 && t < S4 + 0.4 ? [{i: 6, o: pop(t, S3 + 12.0)}, {i: 2, o: pop(t, S3 + 13.0)}, {i: 3, o: pop(t, S3 + 13.1)}] : [],
    dimBand: t < S4 + 0.4 ? tween(t, S3 + 12.0, 0.3, 0, 1) : 0,
  };

  // ---------------------------------------------------------------- A 상태(3D 무대 위의 2D)
  const card = t < S1 + 0.6 ? 0 : tween(t, S1 + 0.6, 0.4, 0, 1, 'back.out(2)');
  const voiceChip = win(t, [[S0 + 3.85, S1]], 0.25, 0.25);
  const aS: AS = {
    map,
    card,
    ear: EAR,
    mouth: c3.pts.mouth as P,
    balloon: Math.max(
      t < S1 + 0.3 ? Math.min(pop(t, S0 + 0.95), tween(t, S1, 0.3, 1, 0, 'power2.in')) : 0,
      t >= S7 + 0.4 ? Math.min(pop(t, S7 + 0.4), tween(t, S7 + 1.75, 0.3, 1, 0, 'power2.in')) : 0,
    ),
    balloonRot: wob(t, S0 + 1.15, 0.9, 5) + wob(t, S7 + 0.6, 0.8, 4),
    wedge: win(t, [[S1 + 0.15, S1 + 1.45]]),
    wedgeAt: WEDGE_AT,
    chips: [
      {p: [WEDGE_AT[0] + 14, WEDGE_AT[1] + 74], text: '보컬 모니터', o: win(t, [[S1 + 0.15, S1 + 1.45]]) > 0 ? Math.min(pop(t, S1 + 0.2), win(t, [[S1 + 0.15, S1 + 1.45]])) : 0},
      {p: [FADER_V[0], FADER_V[1] - 70], text: '목소리', o: voiceChip > 0 ? Math.min(pop(t, S0 + 3.85), voiceChip) : 0},
      {p: [A_BAND[0] + A_BAND[2] / 2, A_BAND[1] - 32], text: '기타·건반', o: t >= S7 + 2.6 ? pop(t, S7 + 2.6) : 0},
    ],
    target: inAny(t, [[S1 + 1.45, S1 + 2.6]])
      ? {r: A_EAR, o: tween(t, S1 + 1.45, 0.2, 0, 1)}
      : inAny(t, [[S5 + 0.6, S5 + 1.8]])
        ? {r: A_MIX, o: tween(t, S5 + 0.6, 0.2, 0, 1)}
        : t >= S7 + 2.6
          ? {r: A_BAND, o: tween(t, S7 + 2.6, 0.2, 0, 1)}
          : undefined,
  };

  // ---------------------------------------------------------------- B 상태
  const bS: BS = {
    map,
    nums: t < S2 ? 0 : tween(t, S2 + 0.3, 1.0, 0, 5, 'none'),
    bandLabel: pop(t, S2 + 5.3),
    names: t < S4 ? [pop(t, S1 + 2.9), pop(t, S1 + 3.3), pop(t, S1 + 3.7)] : [0, 0, 0],
    meter: win(t, [[S4 + 0.9, S5 + 0.2]]),
    meterN: 5 + (3 * (vk - 1)) / 0.6,
    meterBlink: inAny(t, [[S4 + 1.4, S4 + 3.0]]) ? 0.5 + 0.5 * Math.cos(2 * Math.PI * 2.5 * (t - S4 - 1.4)) : 0,
    hole: t >= S4 + 3.6 ? 0.55 + 0.45 * Math.cos(2 * Math.PI * 1.5 * (t - S4 - 3.6)) * (t < S4 + 5.0 ? 1 : 0) : 0,
    notes: t < S4 + 0.4 ? [pop(t, S3 + 12.0), pop(t, S3 + 13.0)] : [0, 0],
  };
  if (t >= S4 + 5.0) bS.hole = 1;

  // ---------------------------------------------------------------- D 상태
  const eqOn = t < S6 ? 1 : tween(t, S6 + 0.4, 0.3, 1, 0, 'power2.in');
  const auxOn = t < S6 ? 0 : tween(t, S6 + 0.7, 0.3, 0, 1, 'power2.out');
  const dS: DS = {
    map,
    title: '보컬 귀에 들리는 소리',
    eq: eqOn,
    gdn,
    kdn,
    press: inAny(t, [[S5 + 4.3, S5 + 5.1]]) ? 'g' : inAny(t, [[S5 + 5.1, S5 + 5.9]]) ? 'k' : null,
    aux: auxOn,
    hx: {v: D_HX.v, g: D_HX.low + (D_HX.g - D_HX.low) * aG, k: D_HX.low + (D_HX.k - D_HX.low) * aK},
    auxPress: inAny(t, [[S6 + 3.3, S6 + 4.0]]) ? 'g' : inAny(t, [[S6 + 4.0, S6 + 4.7]]) ? 'k' : null,
    keep: pop(t, S6 + 1.1),
  };

  // ---------------------------------------------------------------- 손가락
  let finger: [number, number] | null = null;
  let fingerOn = 0;
  const fOn = (ws: [number, number][]) => win(t, ws, 0.25, 0.25);
  if (t < S1) (fingerOn = fOn([[S0 + 3.95, S0 + 5.0]])), (finger = [FADER_V[0] + 4, FADER_V[1] + 4]);
  else if (t >= S5 && t < S6) {
    fingerOn = fOn([[S5 + 4.0, S5 + 5.95]]);
    finger = t < S5 + 5.05 ? eqKnob(EQ_G, gdn) : eqKnob(EQ_K, kdn);
    if (t >= S5 + 5.05 && t < S5 + 5.2) {
      const a = eqKnob(EQ_G, gdn);
      const b = eqKnob(EQ_K, kdn);
      const u = tween(t, S5 + 5.05, 0.15, 0, 1);
      finger = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    }
  } else if (t >= S6 && t < S7) {
    fingerOn = fOn([[S6 + 3.0, S6 + 4.8]]);
    const gx: [number, number] = [dS.hx.g + 22, D_ROWS.g + 8];
    const kx: [number, number] = [dS.hx.k + 22, D_ROWS.k + 8];
    finger = t < S6 + 3.9 ? gx : t < S6 + 4.1 ? [gx[0] + (kx[0] - gx[0]) * tween(t, S6 + 3.9, 0.2, 0, 1), gx[1] + (kx[1] - gx[1]) * tween(t, S6 + 3.9, 0.2, 0, 1)] : kx;
  }
  if (!still) fingerOn = 0;

  // ---------------------------------------------------------------- 딱지 줄(판 안 맨 아래 y 1228~1278). 한 번에 한 줄, 자막과 같은 말은 두지 않는다
  const term = (w: string, rest: string) => (
    <>
      <b>{w}</b>
      {rest}
    </>
  );
  const tagSets: [number, TagItem[]][] = [
    [0, []],
    [S2, []],
    [S2 + 1.9, [[term('대역', ': 소리 높이의 한 구간'), '', S2 + 1.9, tagW(15)]]],
    [S2 + 4.9, []],
    [S3 + 7.2, [[term('마스킹', ': 같은 대역의 큰 소리가 작은 소리를 덮는 것'), 'red', S3 + 7.2, tagW(29)]]],
    [S3 + 8.85, []],
    // 고침 6: 같은 지도 위에서 틀린 법(빨강) → 바른 법(초록). 틀린 법은 바른 법이 나오면 회색으로 물러난다
    [S4 + 0.5, [['✕ 목소리부터 올리기', 'red', S4 + 0.5, pillW(11)]]],
    [S4 + 3.1, [['✕ 목소리부터 올리기', 'off', 0, pillW(11)], ['✓ 악기가 양보', 'green', S4 + 3.1, pillW(8)]]],
    [S5, []],
    [S5 + 2.2, [[term('EQ', ': 높이별로 크기를 바꾸는 손잡이'), '', S5 + 2.2, tagW(19)]]],
    [S5 + 6.0, [['채널 EQ는 메인 스피커에도 같이 걸려요', '', S5 + 6.0, tagW(20)]]],
    [S6, [['이번엔 EQ는 평평하게 두고', '', S6, tagW(15)]]],
    [S6 + 1.4, [[term('AUX 샌드', ': 그 모니터로 따로 보내는 양'), '', S6 + 1.4, tagW(22)]]],
    [S6 + 4.5, [['메인 스피커로 가는 양은 그대로', '', S6 + 4.5, tagW(17)]]],
    [S7, []],
  ];
  const [, tags] = pick<TagItem[]>(t, tagSets);
  let tx = 54;
  const tagEls = (tags ?? []).map(([text, kind, at, w], i) => {
    const el = (
      <div key={i} className={'tag ' + kind} style={{left: tx, top: 1228, width: w, transform: `scale(${at > 0 ? pop(t, at) : 1})`}}>
        {text}
      </div>
    );
    tx += w + 16;
    return el;
  });

  // ---------------------------------------------------------------- 자막(나레이션의 요지 두 줄)
  const [capAt, capNode] = pick<React.ReactNode>(t, [
    [0, cap('“제 소리 좀 더 주세요”', <><mark>목소리</mark>부터 올리고 싶죠</>)],
    [S0 + 5.0, cap(<>정말 <mark>올리면</mark></>, '될까요?')],
    [S1, cap('지금 보컬 모니터 소리', <>목소리가 <mark>묻혀요</mark></>)],
    [S2, cap('목소리를 또렷하게 하는 대역', <mark>2~4 kHz</mark>)],
    [S3, cap('기타·건반도 이 대역에서', <><mark>더 크게</mark> 울려요</>)],
    [S3 + 4.33, cap('큰 소리가 같은 대역의 작은 소리를', <>덮어요: <mark>마스킹</mark></>)],
    [S3 + 8.85, cap(<>귀는 <mark>높이별 칸</mark>으로 나눠 듣고</>, '한 칸에선 큰 소리만 들려요')],
    [S4, cap('목소리를 올리면', <><mark>하울링</mark>이 나기 쉬워요</>)],
    [S4 + 3.08, cap('그 전에 악기가', <>자리를 <mark>양보</mark>해요</>)],
    [S5, cap('① 기타·건반 EQ에서', <><mark>2~4 kHz</mark>를 조금 깎아요</>)],
    [S6, cap('② 그 모니터로 보내는', <>기타·건반 <mark>AUX 샌드</mark>를 줄여요</>)],
    [S6 + 5.2, cap('크기로 양보해도', <>목소리가 <mark>또렷해요</mark></>)],
    [S7, cap('“더 주세요”를 받으면', <mark>올리기 전에</mark>)],
    [S7 + 3.0, cap('같은 대역의 악기부터', <><mark>양보</mark>하게 해요</>)],
    [S8, null],
    [S8 + 0.25, cap('궁금한 주제가 있으면', <><mark>댓글</mark>로 남겨 주세요</>)],
  ]);

  const problem = inAny(t, [[S1 + 3.9, S2], [S3 + 3.0, S4 + 3.0]]);
  const qm = t >= S0 + 5.6 && t < S1 + 0.3 ? Math.min(pop(t, S0 + 5.6), tween(t, S1, 0.3, 1, 0)) : 0;
  const QM: P = [FADER_V[0] + 96, FADER_V[1] - 92];

  return (
    <div className="ep aa e11" ref={scope}>
      <Defs />
      <div id="rig" className="rig">
        {/* 제목(A안): 라벨 점은 노랑, 문제일 때 빨강. 끝에 체크 */}
        <div id="title">
          <div className="lab">
            <span id="tdot" style={{background: problem ? RED : YELLOW}} />
            모니터 믹스 · 올리기 전에
          </div>
          <div className="q">
            <span>
              보컬이 “<span className="u">제 소리</span> 더 주세요” 할 때
            </span>
            <span className="ok" style={{transform: `scale(${pop(t, S7 + 4.6)})`}}>
              ✓
            </span>
          </div>
        </div>

        {/* 흰 판(그대로 있다)과 그 안에서 오가는 그림 */}
        <div className="panel abs" style={{left: 30, top: 390, width: 1020, height: 900}} />
        <div className="view">
          <div className="cam" style={{transform: camXf(cam, 30, 390)}}>
          {/* A: 3D 무대(Blender PNG)와 그 위의 2D를 한 층에 두고 같이 키운다. 키우는 동안은 2배 크기로 그린 Z 장을 써서 흐려지지 않는다 */}
          {aOp > 0 ? (
            <div className="pic" style={{transform: xf ? xf.p1 : undefined, opacity: aOp}}>
              <Img src={png(seg3, f3)} className="abs" style={{left: 30, top: 390, width: 1020, height: 900}} />
              <PicA s={aS} />
            </div>
          ) : null}
          {detail === 'b' && detOp > 0 ? (
            <div className="pic" style={{transform: xf?.det, opacity: detOp}}>
              <PicB s={bS} />
            </div>
          ) : null}
          {detail === 'd' && detOp > 0 ? (
            <div className="pic" style={{transform: xf?.det, opacity: detOp}}>
              <PicD s={dS} />
            </div>
          ) : null}
          </div>
        </div>

        {tagEls}
        {/* 물음표와 손가락은 판 밖으로 나가도 되므로 판으로 자르지 않고 같은 카메라만 건다 */}
        <div className="cam top" style={{transform: camXf(cam)}}>
          {qm > 0 ? (
            <div className="qm" style={{left: QM[0], top: QM[1], transform: `scale(${qm})`}}>
              ?
            </div>
          ) : null}
          {finger && fingerOn > 0 ? <Finger x={finger[0]} y={finger[1]} on={fingerOn} /> : null}
        </div>
      </div>

      {/* 끝 화면: 계정 이름(사이트 주소 없음). 댓글을 청하는 말은 자막 자리 */}
      {t >= S8 + 0.3 ? (
        <div className="end" style={{opacity: tween(t, S8 + 0.3, 0.3, 0, 1), transform: `translateY(${tween(t, S8 + 0.3, 0.4, 30, 0, 'power2.out')}px)`}}>
          뮤트 좀 풀어주세요
          <small>unmute_please_</small>
        </div>
      ) : null}

      {capNode ? (
        <div className="caption" style={capAt > 0 ? {transform: `translateY(${tween(t, capAt, 0.3, 24, 0, 'power2.out')}px)`, opacity: tween(t, capAt, 0.3, 0, 1)} : undefined}>
          {capNode}
        </div>
      ) : null}

      <Voices scenes={scenes} />
      {SFX.map(([nm, sc, at], i) => (
        <Audio key={i} src={staticFile(nm.includes('/') ? nm : `shared/audio/sfx/${nm}.mp3`)} from={scenes[sc].from + Math.round(at * fps)} />
      ))}
    </div>
  );
};
