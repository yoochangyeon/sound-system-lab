import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {lerp, lerpRect, life, pop, Ring, smooth, Tag, type P, type Rect} from './Draw';
import {PanelX, X_BTN_SCREEN, X_KNOB_SCREEN} from './Panel';
import {A_MIC, doorCenter, doorRing, finger, PicA, PicB, ROW, ROW2, SRC_X, T_GOOD, thrLit} from './Pics';
import './episode.css';

// 18 작은 소리를 닫는 문, 게이트. 기획서·스토리보드: video/episodes/18-noise-gate/ (A안, 2026-12-14 기획 승인)
// 그림 넷: S 실제 믹서 채널의 GATE · DYNAMICS 칸(Panel.tsx, 15편 패널을 이었다) · B 채널과 문(위 줄 + 소리 크기 칸) · A 위에서 본 드럼 세트 ·
// C 목소리 마이크(B의 입구만 바뀐다). 넘어가기는 모두 「초점 옮기기」: 앞 그림의 한 점이 다음 그림의 같은 뜻의 점으로 옮겨 가며
// 배율이 곱으로 바뀌고, 앞 그림이 걷히며 다음 그림이 들어온다(12·15편 방법). S의 GATE 단추 → B의 문, B의 입구 → A의 탐 마이크,
// A의 탐 마이크 → B의 탐 마이크, B의 문 → S의 GATE 단추.
// 모든 값은 시각 t의 식이다. 장면 안 시각은 나레이션의 낱말 시각(일레븐랩스 받아쓰기)에 맞췄다. 시험음·예시 소리·드럼 소리는 없다.

const AS = 'episodes/18-noise-gate/assets/';
export const SCRIPT: SceneSpec[] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({id: `s${n}`, voice: `${AS}voice/s${n}.mp3`})),
  {id: 's10', voice: `${AS}voice/s10.mp3`, length: 4.6},
];
// s1 GATE 단추를 누르는 동안(장면 시작부터 초)
const X_PRESS: [number, number] = [3.2, 3.55];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]. 기획서 「소리」의 꼭 넣을 10개 + 고른 것 몇(시각은 실제 녹음의 낱말에 맞춤)
const SFX: [string, number, number][] = [
  ['pop', 0, 0.0],
  ['click', 0, X_PRESS[0]],
  ['whoosh', 1, -0.15],
  ['whoosh', 2, -0.1],
  ['pop', 2, 7.9],
  ['whoosh', 3, -0.1],
  ['pop', 3, 6.0],
  ['pop', 4, 0.1],
  ['click', 4, 5.1],
  ['click', 4, 7.5],
  ['click', 5, 1.5],
  ['click', 5, 4.0],
  ['click', 6, 3.6],
  ['ding', 6, 11.4],
  ['whoosh', 7, 0.1],
  ['whoosh', 8, -0.15],
  ['ding', 8, 3.6],
  ['pop', 9, 0.1],
];

function pick<T>(t: number, list: [number, T][]): [number, T | null] {
  let cur: [number, T | null] = [0, null];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}
const cap = (a: React.ReactNode, b?: React.ReactNode) => (
  <>
    <span>{a}</span>
    {b ? <span>{b}</span> : null}
  </>
);
const Y: React.FC<{children: React.ReactNode}> = ({children}) => <mark>{children}</mark>;

const ctr = (r: Rect): P => [r[0] + r[2] / 2, r[1] + r[3] / 2];
/** 초점 옮기기: 앞 그림의 점 pa가 다음 그림의 점 pb로, 배율 K만큼(u 0 → 1). 앞·뒤 그림의 변환과 옅기 */
function focal(pa: P, pb: P, K: number, u: number) {
  const c = [lerp(pa[0], pb[0], u), lerp(pa[1], pb[1], u)];
  return {
    c,
    k: K ** u,
    outT: `translate(${c[0]}px, ${c[1]}px) scale(${K ** u}) translate(${-pa[0]}px, ${-pa[1]}px)`,
    inT: `translate(${c[0]}px, ${c[1]}px) scale(${K ** (u - 1)}) translate(${-pb[0]}px, ${-pb[1]}px)`,
    outOp: 1 - tween(u, 0.35, 0.25, 0, 1),
    inOp: tween(u, 0.4, 0.25, 0, 1),
  };
}
const XB = X_BTN_SCREEN;
const XB_C = ctr(XB);
const XB_RING: Rect = [XB[0] - 14, XB[1] - 14, XB[2] + 28, XB[3] + 28];
const KB = (doorRing(ROW2)[2] - 28) / XB[2]; // GATE 단추 폭 → 문 폭
const DOOR2 = doorCenter(ROW2);
const DOOR = doorCenter(ROW);
const B_SRC2: P = [SRC_X, ROW2];
const B_MIC: P = [SRC_X + 40, ROW - 70];

type Layer = 'S' | 'B' | 'A';
type Move = {a: number; d: number; from: Layer; to: Layer; pa: P; pb: P; K: number};

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ready = scenes.length === SCRIPT.length;
  // 타임라인은 비워 둔다: 모든 움직임을 t의 식으로 계산한다(12·15·16편과 같다)
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e18" ref={scope} />;
  const S = scenes.map((s) => s.from / fps);
  const [, S2, S3, S4, S5, S6, S7, S8, S9, S10] = S;

  // 넘어가기 넷
  const moves: Move[] = [
    {a: S2 - 0.15, d: 0.65, from: 'S', to: 'B', pa: XB_C, pb: DOOR2, K: KB},
    {a: S3 - 0.1, d: 0.6, from: 'B', to: 'A', pa: B_SRC2, pb: A_MIC, K: 1.4},
    {a: S4 - 0.1, d: 0.6, from: 'A', to: 'B', pa: A_MIC, pb: B_MIC, K: 1.0},
    {a: S9 - 0.15, d: 0.65, from: 'B', to: 'S', pa: DOOR, pb: XB_C, K: 1 / KB},
  ];
  const mv = moves.find((m) => t >= m.a && t < m.a + m.d) ?? null;
  const base: Layer = t < S2 ? 'S' : t < S3 ? 'B' : t < S4 ? 'A' : t < S9 ? 'B' : 'S';
  const show: Partial<Record<Layer, {T: string; op: number}>> = {};
  let ring: {r: Rect; op: number} | null = null;
  if (mv) {
    const u = tween(t, mv.a, mv.d, 0, 1, 'power2.inOut');
    const f = focal(mv.pa, mv.pb, mv.K, u);
    show[mv.from] = {T: f.outT, op: f.outOp};
    show[mv.to] = {T: f.inT, op: f.inOp};
    // S → B: 노란 테두리가 GATE 단추에서 문으로 모양을 바꾸며 옮겨 간다(같은 것이라는 표시)
    if (mv.from === 'S') {
      const m = smooth(0, 1, u);
      const a = XB_RING;
      const sc = f.k;
      const ra: Rect = [f.c[0] + (a[0] - XB_C[0]) * sc, f.c[1] + (a[1] - XB_C[1]) * sc, a[2] * sc, a[3] * sc];
      const rb0 = doorRing(ROW2);
      const sb = sc / mv.K;
      const rb: Rect = [f.c[0] + (rb0[0] - DOOR2[0]) * sb, f.c[1] + (rb0[1] - DOOR2[1]) * sb, rb0[2] * sb, rb0[3] * sb];
      ring = {r: lerpRect(ra, rb, m), op: 1};
    }
  } else show[base] = {T: 'none', op: 1};
  if (!mv && t >= S2 - 0.6 && t < S2 - 0.15) ring = {r: XB_RING, op: tween(t, S2 - 0.6, 0.15, 0, 1)};
  if (!mv && t >= S2 && t < S3) ring = {r: doorRing(ROW2), op: 1 - tween(t, S2 + 1.0, 0.3, 0, 1)};

  // S의 상태: s1은 채널 줄 → GATE · DYNAMICS 칸, 누르면 단추 불과 THRESHOLD LED 고리. s9는 다 들어간 칸, LED 고리를 맞춘 자리까지
  const s9 = t >= S3;
  const xu = s9 ? 1 : tween(t, 1.6, 0.8, 0, 1, 'power2.inOut');
  const on = s9 || t >= X_PRESS[0] ? 1 : 0;
  const setLit = thrLit(T_GOOD);
  const lit = s9 ? Math.round(tween(t, S9 + 3.0, 0.6, 1, setLit)) : on ? setLit : 0;
  const down = !s9 && t >= X_PRESS[0] && t < X_PRESS[1] ? 1 : 0;
  const here = s9 ? 0 : Math.min(tween(t, 0.3, 0.2, 0, 1), 1 - tween(xu, 0.3, 0.4, 0, 1));
  const KS = X_KNOB_SCREEN;

  const red = (t >= S6 && t < S7) || (t >= S8 && t < S9);

  const [capAt, capNode] = pick<React.ReactNode>(t, [
    [0, cap('믹서 채널마다 있는', <>이 <Y>게이트</Y> 버튼</>)],
    [3.0, cap('켜면 무엇이', <Y>달라질까요?</Y>)],
    [S2, cap(<><Y>작은 소리</Y>가 들어오면</>, '문을 닫아요')],
    [S2 + 3.5, cap('문을 닫아서', <>그 소리를 <Y>줄여요</Y></>)],
    [S2 + 5.0, cap(<><Y>큰 소리</Y>가 들어오면</>, '문을 열어요')],
    [S2 + 7.0, cap('큰 소리는', <><Y>그대로</Y> 보내요</>)],
    [S3, cap(<><Y>탐 마이크</Y>에는</>, '옆 악기 소리도 들어와요')],
    [S3 + 1.4, cap(<>옆에서 치는 <Y>스네어</Y> 소리도</>, '새어 들어와요')],
    [S3 + 2.9, cap(<><Y>심벌</Y> 소리도</>, '같이 들어와요')],
    [S3 + 4.8, cap('다른 악기 소리가 섞여 드는 것', <>= <Y>블리드</Y></>)],
    [S4, cap(<>게이트는 <Y>소리 크기의 문턱</Y> 하나로</>, '문을 열지 닫을지 정해요')],
    [S4 + 5.0, cap('이 문턱이', <><Y>스레시홀드</Y>예요</>)],
    [S4 + 7.6, cap('탐 소리는 문턱을 넘어서', <>문을 <Y>열고</Y></>)],
    [S4 + 10.6, cap('탐을 쉬는 사이의 블리드는', <>문턱보다 <Y>작아서</Y></>)],
    [S4 + 14.0, cap('블리드는', <>문을 <Y>열지 못해요</Y></>)],
    [S5, cap('문이 닫혔을 때 얼마나 줄일지', <>= <Y>레인지</Y></>)],
    [S5 + 4.6, cap('소리를 끝까지 줄이면', <><Y>뚝</Y> 끊기고</>)],
    [S5 + 7.3, cap('소리를 조금만 줄이면', <>울림이 <Y>살짝 남아요</Y></>)],
    [S5 + 9.9, cap('그래서 소리가', <Y>자연스러워요</Y>)],
    [S6, cap(<>스레시홀드가 <Y>너무 낮으면</Y></>, '블리드에도 문이 열리고')],
    [S6 + 3.7, cap(<Y>너무 높으면</Y>, '작게 친 탐까지 잘려요')],
    [S7, cap(<>리허설 때 탐 채널 <Y>게이트</Y>를 켜고</>, '스레시홀드를 맨 아래에서')],
    [S7 + 5.1, cap('스레시홀드를', <><Y>천천히</Y> 올려요</>)],
    [S7 + 6.9, cap('탐을 쉬는 동안은', <>문이 <Y>닫히고</Y></>)],
    [S7 + 9.1, cap('가장 작게 친 탐에도', <>문이 열리는 <Y>자리에서 멈춰요</Y></>)],
    [S8, cap(<><Y>목소리 마이크</Y>에</>, '게이트를 걸면')],
    [S8 + 2.5, cap('작게 말한 말끝이', <>문턱을 못 넘어 <Y>잘려요</Y></>)],
    [S8 + 5.9, cap('목소리 마이크는', <Y>조심하세요</Y>)],
    [S9, cap('게이트는 드럼을 쉬는 사이에', <Y>문을 닫아서</Y>)],
    [S9 + 3.3, cap('새어 든 소리를', <Y>줄여 줘요</Y>)],
    [S10, cap('궁금한 주제가 있으면', <><Y>댓글</Y>로 남겨 주세요</>)],
  ]);

  const panelOut = tween(t, S10 + 0.1, 0.35, 0, 1, 'power2.in');
  const endIn = tween(t, S10 + 0.3, 0.35, 0, 1);
  const layer = (k: Layer, node: React.ReactNode) => {
    const v = show[k];
    return v && v.op > 0 ? (
      <svg key={k} className="layer zl" width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: v.T, opacity: v.op}}>
        {node}
      </svg>
    ) : null;
  };

  return (
    <div className="ep aa e18" ref={scope}>
      <Defs />

      {/* 제목: 불빛 점 + 라벨 + 흰 질문, 핵심 단어 노랑. 문제(s6 너무 낮게·높게, s8 말끝 잘림)일 때 점이 빨강 */}
      <div id="title" style={{opacity: 1 - panelOut}}>
        <div className="lab">
          <span id="tdot" style={{background: red ? '#f0443c' : '#ffbe1a'}} />
          믹서 채널 · GATE
        </div>
        <div className="q">
          작은 소리를 닫는 문, <span className="u">게이트</span>
        </div>
      </div>

      {panelOut < 1 ? (
        <div className="fold" style={{transform: `scaleY(${1 - panelOut})`, opacity: 1 - panelOut * 0.6}}>
          <div className="panel" />
          <div className="pclip">
            <div className="pin">
              {layer(
                'S',
                <>
                  <PanelX u={xu} on={on} lit={lit} down={down} here={here} />
                  {!s9 ? (
                    <>
                      <Tag x={410} y={720} s="여기" kind="yellow" size={34} sc={t < 1.6 ? pop(t, 0.6) : 1 - tween(t, 1.6, 0.2, 0, 1)} />
                      {finger(t, 2.4, X_PRESS[1] + 0.3, XB_C[0] + 6, XB_C[1] + 10, -60, X_PRESS)}
                      <Tag x={XB[0] - 20} y={XB[1] + XB[3] + 70} s="켜면 무엇이?" kind="yellow" size={36} sc={life(t, 4.0, S2 - 0.5)} />
                    </>
                  ) : (
                    <>
                      <Ring r={XB_RING} op={t >= S9 + 1.6 && t < S9 + 3.0 ? 1 - tween(t, S9 + 2.8, 0.2, 0, 1) : 0} />
                      <Tag x={XB[0] + XB[2] + 40} y={XB_C[1] - 30} s="GATE = 문" kind="ink" size={36} sc={life(t, S9 + 1.6, S10 + 0.3)} />
                      <Ring r={[KS[0] - 80, KS[1] - 80, 160, 160]} op={t >= S9 + 3.0 ? tween(t, S9 + 3.0, 0.15, 0, 1) : 0} />
                      <Tag x={KS[0] + 100} y={KS[1] - 30} s="THRESHOLD = 문턱" kind="red" size={34} sc={life(t, S9 + 3.6, S10 + 0.3)} />
                    </>
                  )}
                </>,
              )}
              {layer('B', <PicB t={t} S={S} />)}
              {layer('A', <PicA t={t} S={S} />)}
              {ring ? (
                <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
                  <Ring r={ring.r} op={ring.op} />
                </svg>
              ) : null}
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
