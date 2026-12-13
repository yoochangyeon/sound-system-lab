import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {lerp, lerpRect, Mesh, type Rect} from './Draw';
import {PANEL, PicA, PicB, PicC, PicD, ZB, ZM, ZS} from './Pics';
import './episode.css';

// 15 팬텀파워, 48V 버튼이 뭘까요? 기획서·스토리보드: video/episodes/15-phantom-power-48v/ (고침 2, 2026-12-14)
// 그림 넷: A 전체(마이크 → 선 → 믹서 채널 → 스피커) ↔ B 마이크 선 속(s3) ↔ C 마이크 속 → 다른 마이크 → DI 줄(s4~s6) ↔ D 채널 줄(s8).
// A ↔ B·C는 10편 「창」(자리 사각형이 판 크기로 커진다), A ↔ D는 12편 방법(같은 채널 줄이 같은 점·같은 배율로 커진다).
// 모든 값은 시각 t의 식이다. 단추 불빛·페이더 높이는 Pics.tsx의 lampAt·faderAt 하나를 A와 D가 같이 그린다.
// 장면 안 시각은 나레이션의 낱말 시각(일레븐랩스 받아쓰기)에 맞췄다. 시험음·예시 소리는 없다(「퍽」도 들려주지 않는다).

const AS = 'episodes/15-phantom-power-48v/assets/';
export const SCRIPT: SceneSpec[] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({id: `s${n}`, voice: `${AS}voice/s${n}.mp3`})),
  {id: 's11', voice: `${AS}voice/s11.mp3`, length: 3.8},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]. 기획서 「소리」의 10개(시각은 실제 녹음의 낱말에 맞춤)
const SFX: [string, number, number][] = [
  ['pop', 0, 0.0],
  ['click', 1, 0.6],
  ['whoosh', 2, 0.1],
  ['whoosh', 3, 0.5],
  ['pop', 4, 5.85],
  ['whoosh', 6, 0.1],
  ['click', 6, 4.4],
  ['whoosh', 7, 0.1],
  ['click', 7, 3.7],
  ['ding', 9, 3.4],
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

type Zoom = {pic: 'B' | 'C' | 'D'; a: number; b: number; din: number; dout: number; zin?: Rect; zout?: Rect; lead?: number; outBox?: boolean};

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ready = scenes.length === SCRIPT.length;
  // 타임라인은 비워 둔다: 모든 움직임을 t의 식으로 계산한다(12·16편과 같다)
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e15" ref={scope} />;
  const S = scenes.map((s) => s.from / fps);
  const [, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11] = S;

  const zooms: Zoom[] = [
    {pic: 'B', a: S3 + 0.1, b: S4, din: 0.6, dout: 0.5, zin: ZB, zout: ZB, lead: S2 + 6.6},
    {pic: 'C', a: S4 + 0.6, b: S7 + 0.1, din: 0.6, dout: 0.6, zin: ZM, zout: ZS, lead: S4 + 0.5, outBox: true},
    {pic: 'D', a: S8 + 0.1, b: S9 + 0.1, din: 0.6, dout: 0.6},
  ];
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

  const red = (t >= S4 + 6.4 && t < S5) || (t >= S7 + 0.8 && t < S8 + 0.7);
  const done = t >= S10 + 3.4 ? tween(t, S10 + 3.4, 0.35, 0.4, 1, 'back.out(2.5)') : 0;

  const [capAt, capNode] = pick<React.ReactNode>(t, [
    [0, cap(<>믹서의 <Y>48V</Y> 버튼</>, '무엇을 켜는 버튼일까요?')],
    [S2, cap('이 버튼은', <><Y>팬텀 파워</Y>를 켜요</>)],
    [S2 + 2.7, cap('믹서가 마이크 선으로', <>마이크에 보내는 <Y>전기</Y></>)],
    [S3, cap(<>전원 선이 <Y>따로 없어요</Y></>, '마이크 선 하나뿐이에요')],
    [S3 + 3.7, cap('보이지 않게 가는 전기라서', <>이름이 <Y>팬텀</Y></>)],
    [S4, cap('합창·피아노에 많이 쓰는', <><Y>콘덴서</Y> 마이크</>)],
    [S4 + 3.45, cap(<>안의 <Y>회로</Y>가</>, '이 전기로 돌아요')],
    [S4 + 6.0, cap('48V를 안 켜면', <>소리가 <Y>작거나 안 나요</Y></>)],
    [S5, cap(<>보컬용 <Y>다이내믹</Y> 마이크는</>, '전원이 필요 없어요')],
    [S5 + 3.0, cap('48V가 켜져 있어도', <Y>대부분 괜찮아요</Y>)],
    [S5 + 5.8, cap(<><Y>리본 마이크</Y>는</>, '얇은 금속 띠로 받아요')],
    [S5 + 8.3, cap('리본 마이크는', <><Y>설명서</Y>를 먼저 확인</>)],
    [S6, cap('기타·건반 소리를 마이크 선에 싣는', <Y>DI 박스</Y>)],
    [S6 + 4.5, cap(<>전원이 필요한 <Y>액티브 DI</Y>도</>, '이 전기로 돌아요')],
    [S6 + 8.35, cap(<><Y>패시브 DI</Y>는</>, '전원이 필요 없어요')],
    [S7, cap('조심할 것은', <>켜고 <Y>끄는 순간</Y></>)],
    [S7 + 3.25, cap('페이더를 올려 둔 채 누르면', <><Y>퍽</Y> 소리가 나갈 수 있어요</>)],
    [S8, cap(<><N n={1} />먼저 <Y>페이더를 내려요</Y></>, '(또는 MUTE)')],
    [S8 + 3.5, cap(<><N n={2} /><Y>48V</Y>를 켜요</>)],
    [S8 + 4.95, cap(<><N n={3} /><Y>페이더를 올려요</Y></>)],
    [S8 + 6.6, cap('끌 때도', <><Y>페이더부터</Y> 내려요</>)],
    [S9, cap('마이크 선을 꽂고 뺄 때도', <><Y>48V를 먼저</Y> 꺼 두세요</>)],
    [S9 + 4.5, cap('스피커와 헤드폰을', <Y>지킬 수 있어요</Y>)],
    [S10, cap(<>콘덴서 마이크 채널에 <Y>48V</Y></>, <>켜고 끌 땐 <Y>페이더부터</Y></>)],
    [S11, cap('궁금한 주제가 있으면', <><Y>댓글</Y>로 남겨 주세요</>)],
  ]);

  const panelOut = tween(t, S11 + 0.1, 0.35, 0, 1, 'power2.in');
  const endIn = tween(t, S11 + 0.3, 0.35, 0, 1);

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
          팬텀파워, <span className="u">48V</span> 버튼이 뭘까요?
          {done > 0 ? (
            <span className="done" style={{transform: `scale(${done})`}}>
              <svg viewBox="0 0 54 54" width={54} height={54}>
                <circle cx={27} cy={27} r={27} fill="#fff" />
                <path d="M15 28 L24 37 L40 19" fill="none" stroke="#0a7548" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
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
              {aOp > 0 ? (
                <svg className="layer zl" width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: aT, opacity: aOp}}>
                  <Mesh />
                  <PicA t={t} S={S} />
                </svg>
              ) : null}
              {inner}
              {box && box.op > 0 ? <div className="zbox" style={{left: box.r[0] - 10, top: box.r[1] - 10, width: box.r[2] + 20, height: box.r[3] + 20, opacity: box.op}} /> : null}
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
