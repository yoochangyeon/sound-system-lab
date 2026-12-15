import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {camAt, camXf, tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {fade, lerp, lerpRect, life, Mesh, pop, Ring, smooth, Tag, type Rect} from './Draw';
import {PanelX, X_BTN_SCREEN, X_ZOOM, xToScreen, xU} from './Panel';
import {finger, lampAt, PANEL, PicA, PicB, PicC, PicD, X_PRESS, ZB, ZM} from './Pics';
import './episode.css';

// 15 대부분 모르는 48V 버튼의 정체(제목 2026-12-14 고침, 앞 제목 「팬텀파워, 48V 버튼이 뭘까요?」) 기획서·스토리보드: video/episodes/15-phantom-power-48v/
// 고침 4(2026-12-15): 87.5초 → 70초 안. 첫 줄을 「퍽」 후킹으로 다시 받고, 다이내믹·리본을 한 줄로 줄이고(s5), DI 박스·선 꽂기 장면을 뺐다(캡션에 남김).
// 판 안 그림에 카메라 밀고 당기기(shared/motion.ts의 camAt·camXf)와 왼쪽 위 빛 하나의 명암(스킬 video-screen-rules 5·6절)을 넣었다.
// 고침 3(2026-12-14): s1은 실제 믹서 윗면(대표 기종 X32 계열, Panel.tsx). 콘솔 전체 → CONFIG / PREAMP로 다가가 48V 단추를 누르고,
// 그 단추가 그림 A의 +48V 칸 자리로 옮겨 가며(같은 노란 테두리) A로 넘어간다.
// 그림 넷: A 전체(마이크 → 선 → 믹서 채널 → 스피커) ↔ B 마이크 선 속(s3) ↔ C 마이크 속 → 다른 마이크(s4·s5) ↔ D 채널 줄(s7).
// A ↔ B·C는 10편 「창」(자리 사각형이 판 크기로 커진다), A ↔ D는 12편 방법(같은 채널 줄이 같은 점·같은 배율로 커진다).
// 모든 값은 시각 t의 식이다. 단추 불빛·페이더 높이는 Pics.tsx의 lampAt·faderAt 하나를 A와 D가 같이 그린다.
// 장면 안 시각은 나레이션의 낱말 시각(일레븐랩스 받아쓰기)에 맞췄다. 시험음·예시 소리는 없다(「퍽」도 들려주지 않는다).

const AS = 'episodes/15-phantom-power-48v/assets/';
export const SCRIPT: SceneSpec[] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({id: `s${n}`, voice: `${AS}voice/s${n}.mp3`})),
  {id: 's9', voice: `${AS}voice/s9.mp3`, length: 3.5},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]. 기획서 「소리」의 11개(시각은 실제 녹음의 낱말에 맞춤)
const SFX: [string, number, number][] = [
  ['pop', 0, 0.0],
  ['whoosh', 0, X_ZOOM],
  ['click', 0, X_PRESS[0]],
  ['whoosh', 2, 0.1],
  ['whoosh', 3, 0.5],
  ['pop', 4, 5.3],
  ['whoosh', 5, 0.1],
  ['click', 5, 6.35],
  ['whoosh', 6, 0.1],
  ['click', 6, 3.7],
  ['ding', 7, 6.5],
];

/** 「퍽!」: 빨간 톱니 테두리 + 빨간 딱지(어두운 콘솔 위에서도 읽히게 흰 글자 딱지) */
const Bang: React.FC<{x: number; y: number; rx: number; ry: number; sc: number; op: number; s?: string; jag?: boolean}> = ({x, y, rx, ry, sc, op, s = '퍽!', jag = true}) => {
  if (sc <= 0 || op <= 0) return null;
  const pts = Array.from({length: 18}, (_, i) => {
    const a = (i * Math.PI) / 9;
    const k = i % 2 === 0 ? 1 : 0.72;
    return `${(rx * k * Math.cos(a)).toFixed(1)},${(ry * k * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  return (
    <g opacity={op}>
      <g transform={`translate(${x} ${y}) scale(${sc})`}>
        {jag ? <polygon points={pts} fill="none" stroke="#f0443c" strokeWidth={8} strokeLinejoin="round" /> : null}
      </g>
      <Tag x={x + rx * 0.9} y={y - ry - 40} s={s} kind="red" size={48} sc={sc} />
    </g>
  );
};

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
const N: React.FC<{n: number}> = ({n}) => <i className="cn">{n}</i>;

const ctr = (r: Rect): [number, number] => [r[0] + r[2] / 2, r[1] + r[3] / 2];
const PC = ctr(PANEL);
/** 창 넘어가기(10편): 자리 z가 u(0~1)에 판 크기로 커진다. 바깥(A)과 창 안 그림의 변환 */
function winZoom(z: Rect, u: number) {
  const W = lerpRect(z, PANEL, u);
  const KA = Math.sqrt((PANEL[2] / z[2]) * (PANEL[3] / z[3]));
  const k = KA ** u;
  const zc = ctr(z);
  const c = [lerp(zc[0], PC[0], u), lerp(zc[1], PC[1], u)];
  return {
    W,
    aT: `translate(${c[0]}px, ${c[1]}px) scale(${k}) translate(${-zc[0]}px, ${-zc[1]}px)`,
    iT: `translate(${c[0] - W[0]}px, ${c[1] - W[1]}px) scale(${k / KA}) translate(${-PC[0]}px, ${-PC[1]}px)`,
    aOp: 1 - tween(u, 0.1, 0.6, 0, 1),
    coverOp: tween(u, 0, 0.3, 0, 1),
    iOp: tween(u, 0.1, 0.3, 0, 1),
  };
}
// A ↔ D: A의 채널 줄 가운데 P가 D의 채널 줄 가운데 Q로, 1.5배(240 → 360px 폭)
const P_A: [number, number] = [760, 835];
const Q_D: [number, number] = [350, 860];
const SD = 1.5;
// s1 실제 패널 → A: 패널의 48V 단추 가운데가 A의 +48V 칸 가운데로, 두 단추 크기의 비만큼(12편 방법)
const XB = X_BTN_SCREEN;
const X_C: [number, number] = [XB[0] + XB[2] / 2, XB[1] + XB[3] / 2];
// 패널 쪽 테두리는 단추와 그 아래 인쇄 글자 「48V」를 같이 두른다(글자를 가리지 않게). 가운데가 단추보다 dy 아래
const X_RING: [number, number] = [XB[2] + 30, XB[3] + 62];
const X_RING_DY = 16;
const A_C: [number, number] = [760, 526]; // A의 +48V 칸 가운데(Pics.tsx A_STRIP.btn)
const A_RING: [number, number] = [188, 120];
// 고침 4: 첫 「퍽!」 자리(콘솔 전체에서 CONFIG / PREAMP 가운데)와 노란 테두리가 나오는 때(다가가기가 끝날 때)
const HERE = xToScreen(0, [484, 388]);
const RING_AT = X_ZOOM + 0.8;
const SXA = Math.sqrt(((A_RING[0] - 28) / XB[2]) * ((A_RING[1] - 28) / XB[3]));

type Zoom = {pic: 'B' | 'C' | 'D'; a: number; b: number; din: number; dout: number; zin?: Rect; zout?: Rect; lead?: number; outBox?: boolean};

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ready = scenes.length === SCRIPT.length;
  // 타임라인은 비워 둔다: 모든 움직임을 t의 식으로 계산한다(12·16편과 같다)
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e15" ref={scope} />;
  const S = scenes.map((s) => s.from / fps);
  const [, S2, S3, S4, S5, S6, S7, S8, S9] = S;

  const zooms: Zoom[] = [
    {pic: 'B', a: S3 + 0.1, b: S4, din: 0.6, dout: 0.5, zin: ZB, zout: ZB, lead: S2 + 6.6},
    {pic: 'C', a: S4 + 0.6, b: S6 + 0.1, din: 0.6, dout: 0.6, zin: ZM, zout: ZM, lead: S4 + 0.5},
    {pic: 'D', a: S7 + 0.1, b: S8 + 0.1, din: 0.6, dout: 0.6},
  ];

  // 카메라(고침 4, 스킬 video-screen-rules 6절): 판 안 그림을 2~3초마다 지금 말하는 자리로 밀고 돌아온다.
  // 창 넘어가기·새 부품 직전·정리(s8)는 1배. 판 맨 위 그림 이름(y 420~446)은 밀었을 때 다 나가게 축을 골랐다(위 끝 = 0.107·y + 357 > 450, 1.12배)
  const cam = camAt(t, [
    [S2 + 0.5, 0.6, 1.15, 780, 770], // 「이 버튼은 팬텀 파워를」: 채널 줄 +48V
    [S2 + 2.1, 0.6, 1], // 전기가 선을 거꾸로 타고 마이크까지(길 전체)
    [S2 + 4.5, 0.6, 1.12, 330, 900], // 마이크 몸통의 노란 테두리(5.2)가 나오기 전에 다 옮긴다
    [S2 + 5.9, 0.5, 1], // 선 토막 점선 테두리 → B 전에
    [S3 + 1.0, 0.6, 1.12, 390, 900], // 마이크 선 하나: 따로 잇는 전원 선이 지워지고 전기·소리가 오간다
    [S3 + 7.7, 0.6, 1.12, 300, 1050], // 고침 5: 소리 구슬(5.6~7.6) 뒤, 「팬텀이라고」(8.4) 딱지 쪽
    [S3 + 9.4, 0.5, 1], // B → A 넘어가기 전
    [S4 + 2.5, 0.6, 1.12, 400, 900], // 콘덴서 속: 전기가 회로에 닿고 진동판이 떤다
    [S4 + 8.5, 0.6, 1], // 고침 5: 불빛이 꺼진 뒤(7.5), 빨간 딱지(9.2) 전
    [S5 + 0.5, 0.5, 1.12, 620, 900], // 다이내믹: 소리는 바로, 48V가 와도 그대로
    [S5 + 4.6, 0.6, 1], // 리본으로 바뀌기 전
    [S6 + 0.9, 0.6, 1.2, 800, 720], // 고침 5 「사십팔 볼트를 켜고 끄는 순간」: +48V 단추
    [S6 + 3.4, 0.5, 1],
    [S6 + 4.0, 0.45, 1.12, 700, 900], // 「페이더를 올려 둔 채」(4.6) 테두리 → 손가락 누름(6.3)
    [S6 + 7.3, 0.5, 1], // 퍽(8.1)은 스피커까지 한 화면
    [S7 + 0.75, 0.45, 1.12, 0, 1000], // D ①②: 페이더를 바닥까지(1.2) → 48V와 「마이크로」 가는 구슬(4.0~4.8, x 70까지). 왼쪽 끝 x 54가 보여 「마이크로」가 다 들어온다
    [S7 + 4.25, 0.5, 1], // ③ 손가락(4.8) 전에. ③④는 페이더 → 스피커 물결(x 960까지)과 「마이크로」(x 76)가 같이 들어와야 해서 1배(1.1배로는 폭 873px에 884px가 안 들어간다)
  ]);
  const zm = zooms.find((z) => t >= z.a && t < z.b + z.dout) ?? null;
  const u = !zm ? 0 : t < zm.b ? tween(t, zm.a, zm.din, 0, 1, 'power2.inOut') : tween(t, zm.b, zm.dout, 1, 0, 'power2.inOut');

  let aT = 'none';
  let aOp = 1;
  let inner: React.ReactNode = null;
  let box: {r: Rect; op: number} | null = null;
  const lead = zooms.find((z) => z.lead !== undefined && t >= z.lead && t < z.a);
  if (lead?.zin) box = {r: lead.zin, op: tween(t, lead.lead!, 0.2, 0, 1)};

  if (zm && zm.pic !== 'D') {
    const z = (t < zm.b ? zm.zin : zm.zout)!;
    const g = winZoom(z, u);
    aT = g.aT;
    aOp = g.aOp;
    const Pic = zm.pic === 'B' ? PicB : PicC;
    inner = (
      <div className="win" style={{left: g.W[0], top: g.W[1], width: g.W[2], height: g.W[3], borderRadius: lerp(18, 40, u)}}>
        <div className="cover" style={{opacity: g.coverOp}} />
        <svg className="layer zl" width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: g.iT, opacity: g.iOp}}>
          <Mesh />
          <Pic t={t} S={S} />
        </svg>
      </div>
    );
    const inBox = t < zm.b ? 1 - tween(u, 0.6, 0.35, 0, 1) : 0;
    const outBox = t >= zm.b && zm.outBox ? Math.min(1 - tween(u, 0.6, 0.35, 0, 1), 1 - tween(t, zm.b + zm.dout + 0.2, 0.3, 0, 1)) : 0;
    if (inBox + outBox > 0) box = {r: g.W, op: inBox + outBox};
  } else if (zm) {
    const sc = SD ** u;
    const c = [lerp(P_A[0], Q_D[0], u), lerp(P_A[1], Q_D[1], u)];
    aT = `translate(${c[0]}px, ${c[1]}px) scale(${sc}) translate(${-P_A[0]}px, ${-P_A[1]}px)`;
    aOp = 1 - tween(u, 0.35, 0.25, 0, 1);
    const dT = `translate(${c[0]}px, ${c[1]}px) scale(${sc / SD}) translate(${-Q_D[0]}px, ${-Q_D[1]}px)`;
    inner = (
      <svg className="layer zl" width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: dT, opacity: tween(u, 0.4, 0.25, 0, 1)}}>
        <Mesh />
        <PicD t={t} S={S} />
      </svg>
    );
  }

  // s1: 실제 패널(X). XA0~S2에 A로 넘어간다
  const XA0 = S2 - 1.0;
  const XA1 = S2 - 0.12;
  let xLayer: React.ReactNode = null;
  let ring: {r: Rect; op: number} | null = null;
  if (t < XA1) {
    const xu = xU(t, 0);
    const v = t < XA0 ? 0 : tween(t, XA0, XA1 - XA0, 0, 1, 'power2.inOut');
    const sc = SXA ** v;
    const c = [lerp(X_C[0], A_C[0], v), lerp(X_C[1], A_C[1], v)];
    const xOp = 1 - tween(v, 0.35, 0.25, 0, 1);
    const xT = v > 0 ? `translate(${c[0]}px, ${c[1]}px) scale(${sc}) translate(${-X_C[0]}px, ${-X_C[1]}px)` : 'none';
    const on = lampAt(t, S);
    const down = t >= X_PRESS[0] && t < X_PRESS[1] ? 1 : 0;
    if (v > 0) {
      aT = `translate(${c[0]}px, ${c[1]}px) scale(${sc / SXA}) translate(${-A_C[0]}px, ${-A_C[1]}px)`;
      aOp = tween(v, 0.4, 0.25, 0, 1);
    } else aOp = 0;
    xLayer = xOp > 0 ? (
      <svg className="layer zl" width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: xT, opacity: xOp}}>
        <PanelX u={xu} on={on} down={down} here={t < X_ZOOM ? tween(t, 0.15, 0.2, 0, 1) : 1 - tween(xu, 0.4, 0.4, 0, 1)} />
        {/* 「여기」: 콘솔 전체에서 CONFIG / PREAMP 자리 */}
        <Tag x={98} y={548} s="여기" kind="yellow" size={34} sc={t < X_ZOOM ? pop(t, 0.15) : 1 - tween(t, X_ZOOM, 0.2, 0, 1)} />
        {/* 후킹(고침 4): 1초 안에 그 자리에서 「퍽!」. 「퍽」(3.17)을 말할 때는 단추가 튀는 것으로 읽히지 않게 톱니 없이 「스피커에서 퍽!」(고침 5, 검수) */}
        <Bang x={HERE[0]} y={HERE[1]} rx={120} ry={80} sc={pop(t, 0.35)} op={fade(t, 0.35, X_ZOOM + 0.05, 0.2)} />
        <Bang x={X_C[0]} y={X_C[1] + 14} rx={118} ry={96} sc={pop(t, 3.17)} op={fade(t, 3.17, 4.7, 0.25)} s="스피커에서 퍽!" jag={false} />
        <Tag x={X_C[0] - XB[2] / 2 - 88} y={X_C[1] - 35} s="?" kind="yellow" size={44} sc={life(t, 5.93, XA0 + 0.1)} />
        {finger(t, 2.35, X_PRESS[1] + 0.2, X_C[0], X_C[1] + 8, -60, X_PRESS)}
      </svg>
    ) : null;
    // 노란 테두리: 패널의 48V 단추(다가가기가 끝날 때) → 넘어가며 A의 +48V 칸 테두리로 모양이 바뀐다
    if (t >= RING_AT) {
      const m = smooth(0, 1, v);
      const w = lerp(X_RING[0] * sc, A_RING[0] * (sc / SXA), m);
      const h = lerp(X_RING[1] * sc, A_RING[1] * (sc / SXA), m);
      const cy = c[1] + X_RING_DY * sc * (1 - m);
      ring = {r: [c[0] - w / 2, cy - h / 2, w, h], op: tween(t, RING_AT, 0.15, 0, 1)};
    }
  } else if (t < S2) {
    ring = {r: [A_C[0] - A_RING[0] / 2, A_C[1] - A_RING[1] / 2, A_RING[0], A_RING[1]], op: 1};
  }

  const red = (t >= 0.35 && t < X_ZOOM + 0.05) || (t >= 3.17 && t < 4.7) || (t >= S4 + 7.5 && t < S5) || (t >= S6 + 0.8 && t < S7 + 0.7);
  const done = t >= S8 + 6.5 ? tween(t, S8 + 6.5, 0.35, 0.4, 1, 'back.out(2.5)') : 0;

  const [capAt, capNode] = pick<React.ReactNode>(t, [
    [0, cap('이 버튼, 잘못 누르면', <>스피커에서 <Y>퍽</Y> 소리가 날 수 있어요</>)],
    [4.95, cap(<>믹서의 <Y>48V</Y> 버튼은</>, '무엇을 켜는 걸까요?')],
    [S2, cap('이 버튼은', <><Y>팬텀 파워</Y>를 켜요</>)],
    [S2 + 2.7, cap('믹서가 마이크 선으로', <>마이크에 보내는 <Y>전기</Y></>)],
    [S3, cap(<>전원 선이 <Y>따로 없어요</Y></>, '마이크 선 하나뿐이에요')],
    [S3 + 6.3, cap('보이지 않게 가는 전기라서', <>이름이 <Y>팬텀</Y></>)],
    [S4, cap('합창·피아노에 많이 쓰는', <><Y>콘덴서</Y> 마이크</>)],
    [S4 + 3.45, cap(<>안의 <Y>회로</Y>가</>, '이 전기로 돌아요')],
    [S4 + 6.2, cap('48V를 안 켜면', <>소리가 <Y>작거나 안 나요</Y></>)],
    [S5, cap(<>보컬용 <Y>다이내믹</Y> 마이크는</>, '48V가 켜져 있어도')],
    [S5 + 3.9, cap('전원이 필요 없어서', <Y>대부분 괜찮아요</Y>)],
    [S5 + 5.4, cap(<>얇은 금속 띠로 받는 <Y>리본 마이크</Y>는</>, <><Y>설명서</Y>를 먼저 확인하세요</>)],
    [S6, cap('조심할 것은 48V를', <>켜고 <Y>끄는 순간</Y></>)],
    [S6 + 4.5, cap('페이더를 올려 둔 채 48V를 누르면', <><Y>퍽</Y> 소리가 나갈 수 있어요</>)],
    [S7, cap(<><N n={1} />먼저 <Y>페이더를 내려요</Y></>, '(또는 MUTE)')],
    [S7 + 3.5, cap(<><N n={2} /><Y>48V</Y>를 켜요</>)],
    [S7 + 4.95, cap(<><N n={3} /><Y>페이더를 올려요</Y></>)],
    [S7 + 6.6, cap('끌 때도', <><Y>페이더부터</Y> 내려요</>)],
    [S8, cap(<>콘덴서 마이크 채널에 <Y>48V</Y></>, <>켜고 끌 땐 <Y>페이더부터</Y></>)],
    [S9, cap('궁금한 주제가 있으면', <><Y>댓글</Y>로 남겨 주세요</>)],
  ]);

  const panelOut = tween(t, S9 + 0.1, 0.35, 0, 1, 'power2.in');
  const endIn = tween(t, S9 + 0.3, 0.35, 0, 1);

  return (
    <div className="ep aa e15" ref={scope}>
      <Defs />

      {/* 제목(A안): 불빛 점 + 연초록 라벨 + 흰 질문, 핵심 단어 노랑. 문제(s4 끝·s7)일 때 점이 빨강 */}
      <div id="title" style={{opacity: 1 - panelOut}}>
        <div className="lab">
          <span id="tdot" style={{background: red ? '#f0443c' : '#ffbe1a'}} />
          역할과 조심할 것
        </div>
        <div className="q">
          대부분 모르는 <span className="u">48V</span> 버튼의 정체
          {done > 0 ? (
            <span className="done" style={{transform: `scale(${done})`}}>
              <svg viewBox="0 0 54 54" width={54} height={54}>
                <circle cx={27} cy={27} r={27} fill="#fff" />
                <path d="M15 28 L24 37 L40 19" fill="none" stroke="#0b5e40" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          ) : null}
        </div>
      </div>

      {panelOut < 1 ? (
        <div className="fold" style={{transform: `scaleY(${1 - panelOut})`, opacity: 1 - panelOut * 0.6}}>
          <div className="panel" />
          <div className="pclip">
            <div className="pin">
             <div className="cam" style={{transform: camXf(cam)}}>
              {aOp > 0 ? (
                <svg className="layer zl" width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: aT, opacity: aOp}}>
                  <Mesh />
                  <PicA t={t} S={S} />
                </svg>
              ) : null}
              {xLayer}
              {inner}
              {ring ? (
                <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
                  <Ring r={ring.r} op={ring.op} />
                </svg>
              ) : null}
              {box && box.op > 0 ? <div className="zbox" style={{left: box.r[0] - 10, top: box.r[1] - 10, width: box.r[2] + 20, height: box.r[3] + 20, opacity: box.op}} /> : null}
             </div>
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
