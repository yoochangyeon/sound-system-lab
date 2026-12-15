import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {camAt, camXf, tween} from '../../shared/motion';
import {Di3D, JACK, OUT, PANEL_OUT as VIEW_OUT_PANEL, VIEW_IN, VIEW_OUT, W as DIW, alongXlr, along55, faceM, inPt, outPt, plug55, xlrPlug} from './Di3D';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {Badge, Check, Finger, Speaker, Tag, Txt, fade, kf, life, pop} from '../15-phantom-power-48v/Draw';
import {Bead, Burst, Label, walk} from '../21-rehearsal-gain/Draw';
import {
  DI,
  DiBox,
  DiGhost,
  Flip,
  GRN,
  ICONS,
  INK,
  Keyboard,
  LBL,
  NoiseBit,
  OpenCable,
  RED,
  S2,
  StageBox,
  TsPlug,
  Wave,
  YEL,
  clipped,
  diPt,
  diXf,
  wave,
} from './Draw';
import './episode.css';

// 19 55라인을 길게 끌고 있었다면(DI 박스). 기획서 · 스토리보드: video/episodes/19-di-box/
// 그림 일곱: S1 DI 입력 끝(3/4) · A 무대(건반 → 무대 박스) · P 55 플러그 옆모습 + 확대 원 · B 선 속(55 줄 하나 → DI → XLR 줄 둘)
// · C 받는 쪽(뒤집힌 줄을 세워 합침) · D 소리의 크기(건반 신호 → 마이크 입력) · S2 DI 출력 끝 정면(GROUND LIFT) + 스피커.
// S1 ↔ A ↔ S2는 같은 DI가 그 자리에서 커지고 작아지며 잇는다. 나머지 넘김은 옛 그림이 먼저 빠지고 새 그림이 들어온다(0.5초 안에 겹치지 않게).
// 모든 값은 시각 t의 식이다. 장면 안 시각은 나레이션 받아쓰기의 낱말 시각(+0.25초 앞 여백)에 맞췄다.
// 물결 · 잡음은 저절로 바뀌지 않는다: 잡음은 선이 길어진 뒤에만 붙고, 선이 짧아지거나 받는 쪽이 합칠 때만 사라진다.

const AS = 'episodes/19-di-box/assets/';
export const SCRIPT: SceneSpec[] = [
  {id: 's1', voice: AS + 'voice/s1.mp3'},
  {id: 's2', voice: AS + 'voice/s2.mp3'},
  {id: 's3', voice: AS + 'voice/s3.mp3'},
  {id: 's4', voice: AS + 'voice/s4.mp3'},
  {id: 's5', voice: AS + 'voice/s5.mp3'},
  {id: 's6', voice: AS + 'voice/s6.mp3'},
  {id: 's7', voice: AS + 'voice/s7.mp3'},
  {id: 's8', voice: AS + 'voice/s8.mp3'},
  {id: 's9', voice: AS + 'voice/s9.mp3'},
  {id: 's10', voice: AS + 'voice/s10.mp3', length: 5.0},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초, 크기]
const SFX: [string, number, number, number?][] = [
  ['pop', 0, 0.0],
  ['whoosh', 0, 1.0],
  ['click', 1, 2.85], // 55 플러그가 INPUT에
  ['whoosh', 2, 0.1],
  ['whoosh', 4, 0.1],
  ['whoosh', 5, 0.1],
  ['click', 6, 4.35], // 55 선을 DI에 「꽂고」
  ['click', 6, 6.15], // XLR이 무대 박스에
  ['click', 7, 7.95], // GROUND LIFT 「눌러」
  ['ding', 8, 4.75],
];

// ── 그림 A 좌표 ──
const FLOOR = 1170;
const KB = {x: 90, y: 900};
const KJ: [number, number] = [385, 962]; // 건반 출력
const SB_X = 790;
const SB = {x: SB_X, y: 960, w: 160, h: 210};
const AK = 150 / (DI.x1 - DI.x0); // 작은 DI 배율(폭 150)
const ADX = 430; // 작은 DI 왼쪽
const V1 = VIEW_IN;
const J_IN = inPt(V1, JACK.input[2], JACK.input[1], 16); // INPUT 잭 너트 앞(그림 S1 좌표)
const AX = plug55(V1, 1).axis; // 55 플러그 축의 화면 방향(팁 쪽)
const AXU: [number, number] = [AX[0] / Math.hypot(...AX), AX[1] / Math.hypot(...AX)];
const AX_DEG = (Math.atan2(AX[1], AX[0]) * 180) / Math.PI;
const A_IN = diPt(J_IN, ADX, FLOOR, AK);
const A_XO = diPt(xlrPlug(V1).tail, ADX, FLOOR, AK); // XLR 플러그 꼬리 끝
const XU = (() => {
  const a = xlrPlug(V1).axis;
  return [a[0] / Math.hypot(...a), a[1] / Math.hypot(...a)] as [number, number];
})();
const SBJ: [number, number] = [SB_X + 160 * 0.3, 960 + 210 * 0.74]; // 무대 박스 왼쪽 아래 구멍(정면)
const A_DC: [number, number] = [ADX + 75, FLOOR - ((DI.bot - DI.top) * AK) / 2]; // 작은 DI 가운데
// 긴 55 선: 무대 박스에 꽂지 않고 그 왼쪽으로 올라가 박스 위를 지나 「믹서로 →」(판 밖)로 나간다
const LONG55 = `M${KJ[0]} ${KJ[1]} C${KJ[0]} 1060, 400 1158, 460 1158 L700 1158 C740 1158, 750 1130, 750 1090 L750 880 C750 852, 768 845, 796 845 L1060 845`;
// XLR: DI 꼬리에서 축 방향으로 나와 바닥으로 내려 무대 박스 앞 구멍(정면)까지. 구멍 앞에서는 선이 아래에서 올라와 플러그 뒤에 들어간다
const XLR_A = `M${A_XO[0]} ${A_XO[1]} C${A_XO[0] + XU[0] * 30} ${A_XO[1] + XU[1] * 30}, ${A_XO[0] + 40} 1158, ${A_XO[0] + 70} 1158 L${SBJ[0] - 40} 1158 C${SBJ[0]} 1158, ${SBJ[0]} 1150, ${SBJ[0]} ${SBJ[1]}`;
/** 짧은 55: 건반 출력에서 내려와 플러그 꼬리 끝(tail)으로 축을 따라 들어간다 */
const short55 = (tail: [number, number]) => `M${KJ[0]} ${KJ[1]} C${KJ[0]} 1060, ${tail[0] - AXU[0] * 40} ${tail[1] - AXU[1] * 40}, ${tail[0]} ${tail[1]}`;
// ── S1 · P ──
const S1C: [number, number] = [(DI.x0 + DI.x1) / 2, (DI.top + DI.bot) / 2];
// 구슬 길: 55 선(바닥) → 플러그 꼬리 → INPUT 잭, XLR 꼬리 → 선
const B1P: [number, number][] = [...[0.5, 0.62, 0.74, 0.86, 1].map((u) => along55(V1, 1, u)), plug55(V1, 1).body, J_IN];
const B2P: [number, number][] = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7].map((u) => alongXlr(V1, u));
const DTOP: [number, number] = [(DI.x0 + DI.x1) / 2, DI.top];
const L55: [number, number] = [plug55(V1, 1).body[0] - 105, plug55(V1, 1).body[1] - 62]; // 「55라인」 이름
const LXLR: [number, number] = [790, 1150]; // 「XLR 선 = 마이크 선」: 상자 아래, 선 왼쪽
const P_TIP: [number, number] = [700, 900];
const P_SCALE = 1.6;
const LP = {x: 835, y: 690, r: 125}; // 확대 원
// ── B · C · D ──
const B55 = {y0: 830, y1: 940, w: 885};
const BX = {x0: 610, y0: 825, y1: 945, top: 858, bot: 912, x1: 1110}; // 55 선과 거의 같은 굵기, 오른쪽 판 밖까지 길게
const BDI = {x: 440, yb: 935, k: 155 / (DI.x1 - DI.x0)};
const CX = {x1: 690, y0: 690, y1: 1030, top: 760, bot: 960, box: [700, 640, 240, 440] as const, mid: 860};
const DL = {x0: 100, x1: 460, kb: 700, mic: 1060};
const DB = {x: 620, y: 600, w: 320, h: 400, cy: 800, lim: 110};
const DDI = {x: 475, yb: 800, k: 136 / (DI.x1 - DI.x0)};
const S2C = S2.c;
const V2 = VIEW_OUT;
const LIFT = outPt(V2, OUT.lift[2], OUT.lift[1], 10); // 땅 끊기 단추 머리

/** 점 cs를 cd로 옮기며 k배(그림이 그 자리에서 커지거나 줄며 다음 그림으로 넘어갈 때) */
const lay = (cs: [number, number], cd: [number, number], k: number, u: number) => {
  const kk = 1 + (k - 1) * u;
  const cx = cs[0] + (cd[0] - cs[0]) * u, cy = cs[1] + (cd[1] - cs[1]) * u;
  return `translate(${(cx - cs[0] * kk).toFixed(2)} ${(cy - cs[1] * kk).toFixed(2)}) scale(${kk.toFixed(4)})`;
};
const at = (c: [number, number], k: number) => `translate(${c[0] * (1 - k)} ${c[1] * (1 - k)}) scale(${k})`;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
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
const uOp = (u: number) => (u > 0 && u < 1 ? 1 : 0);
/** 선(먹색 테 + 검은 고무). draw = 그려진 양(0~1) */
const Cord: React.FC<{d: string; w?: number; draw?: number; op?: number}> = ({d, w = 12, draw = 1, op = 1}) =>
  op <= 0 || draw <= 0 ? null : (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={op}>
      <path d={d} stroke={INK} strokeWidth={w + 5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
      <path d={d} stroke="#2a2e33" strokeWidth={w} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
    </g>
  );

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ready = scenes.length === SCRIPT.length;
  // 타임라인은 비워 둔다: 이 편은 모든 움직임을 t의 식으로 계산한다
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e19" ref={scope} />;
  const [S1, S2s, S3, S4, S5, S6, S7, S8, S9, S10] = scenes.map((s) => s.from / fps);

  // ── 카메라: [시작, 길이, 배율, 축 x, 축 y]. 오른쪽을 당길 때는 축 x를 940 가까이 두어 글자 오른쪽 끝이 958을 넘지 않게 한다 ──
  const cam = camAt(t, [
    [S1 + 3.4, 0.5, 1.15, 700, 1080], // 긴 55 선 · 잡음
    [S1 + 5.9, 0.5, 1],
    [S2s + 0.95, 0.5, 1.1, 480, 880], // 「디아이 박스」(낱말 시각 1.45)
    [S2s + 2.1, 0.5, 1.18, 250, 860], // INPUT 잭에 꽂힘(「기타나 건반 소리를」 2.65~4.1)
    [S2s + 3.8, 0.5, 1],
    [S3 + 2.0, 0.5, 1.2, 820, 840], // 플러그 끝 · 확대 원
    [S3 + 3.0, 0.4, 1],
    [S3 + 5.0, 0.5, 1.15, 300, 885], // 줄 하나
    [S3 + 7.0, 0.5, 1],
    [S3 + 10.2, 0.5, 1.15, 640, 860], // 잡음이 붙는다
    [S3 + 12.1, 0.5, 1],
    [S4 + 4.4, 0.5, 1.15, 940, 885], // XLR 속 두 줄
    [S4 + 6.3, 0.5, 1],
    [S4 + 7.3, 0.5, 1.15, 940, 940], // 아래 줄 뒤집힘
    [S5, 0.4, 1],
    [S5 + 1.7, 0.5, 1.12, 380, 860], // 두 줄에 같은 잡음
    [S5 + 3.3, 0.5, 1.2, 940, 860], // 받는 쪽 = 믹서 마이크 입력(「믹서의 마이크 입력에서」 4.45)
    [S5 + 5.4, 0.4, 1], // 5.9~12.6 두 줄 견주기 칸(1배)
    [S5 + 12.65, 0.5, 1.2, 940, 860], // 합침(「합치면」 13.13)
    [S5 + 16.2, 0.45, 1],
    [S6 + 1.0, 0.5, 1.12, 280, 860], // 두 물결
    [S6 + 2.9, 0.4, 1],
    [S6 + 3.9, 0.5, 1.15, 940, 800], // 마이크 입력 칸
    [S6 + 6.7, 0.5, 1],
    [S6 + 8.0, 0.5, 1.12, 700, 800], // DI가 끼어든다
    [S6 + 10.6, 0.5, 1],
    [S7 + 1.3, 0.5, 1.12, 260, 1060], // 건반 · DI
    [S7 + 3.3, 0.5, 1.2, 300, 1090], // 꽂는 손
    [S7 + 4.8, 0.5, 1],
    [S7 + 5.4, 0.5, 1.12, 940, 1060], // 무대 박스
    [S7 + 7.4, 0.5, 1],
    [S8 + 0.75, 0.5, 1.2, 380, 840], // GROUND LIFT(「그라운드 리프트는」 0.25)
    [S8 + 3.2, 0.5, 1],
    [S8 + 4.9, 0.5, 1.12, 940, 780], // 스피커 웅(「웅」 5.53)
    [S8 + 6.9, 0.5, 1.15, 600, 840], // 누르기(「눌러」 7.85)
    [S9, 0.5, 1],
    [S9 + 1.9, 0.5, 1.1, 540, 1060], // 정리 번호
    [S9 + 4.1, 0.5, 1],
  ]);
  const nameOp = clamp((1.06 - cam.k) / 0.05);
  // 판 이름: 그림 넘김에 같이 커지거나 줄지 않게 그림 층 밖에 한 번만 그린다
  const names: [number, string][] = [
    [0, '무대 위 DI 박스'],
    [S1 + 1.25, '건반에서 믹서까지'],
    [S2s + 0.65, '무대 위 DI 박스'],
    [S3 + 0.85, '55라인은 이렇게 생겼어요'],
    [S3 + 4.55, '선 속을 열어 보면'],
    [S5 + 0.25, '받는 쪽에서 합치면'],
    [S6 + 0.25, '소리의 크기'],
    [S7 + 0.25, '건반에서 무대 박스까지'],
    [S8 + 0.4, 'DI 박스의 땅 끊기 단추'],
    [S9 + 0.35, '건반에서 무대 박스까지'],
  ];
  const inW = (a: number, b: number) => t >= a && t < b;

  // ══ 그림 S1: DI 입력 끝(3/4) ══
  const s1Ins = t < S2s ? 1 : tween(t, S2s + 2.7, 0.15, 0, 1, 'power2.in'); // s1에는 꽂혀 있고 s2에 다시 꽂는다
  const pullU = tween(t, S3, 0.25, 0, 1, 'power2.out');
  const s1In = t < S3 ? s1Ins : 1 - pullU; // 꽂힌 정도
  const plugGrow = t >= S3 + 0.25;
  const xlrLbl = t >= S2s + 4.25 ? Math.min(1, tween(t, S2s + 4.25, 0.3, 0, 1)) : 0;
  const b1 = tween(t, S2s + 3.15, 0.5, 0, 1, 'power1.in');
  const b2 = tween(t, S2s + 4.45, 0.7, 0, 1, 'power1.out');
  const b1W = walk(B1P, b1);
  const b2W = walk(B2P, b2);
  const S1p = (bare = false) => (
    <g>
      {/* DI(3D): 55 플러그는 INPUT 잭에 축을 맞춰 꽂히고, XLR는 먼 끝에서 나와 바닥으로 */}
      <DiBox ins={plugGrow ? null : s1In} xlr res={1.7} />
      {uOp(b1) ? <Bead x={b1W.p[0]} y={b1W.p[1]} r={18} /> : null}
      {uOp(b2) ? <Bead x={b2W.p[0]} y={b2W.p[1]} r={18} /> : null}
      {bare ? null : <Label x={L55[0]} y={L55[1]} s="55라인" size={26} cam={cam} op={t < S1 + 0.3 ? 0 : Math.min(1, tween(t, S1 + 0.3, 0.25, 0, 1))} />}
      {xlrLbl > 0 && !bare ? <Label x={LXLR[0]} y={LXLR[1]} size={28} s="XLR 선 = 마이크 선" cam={cam} op={xlrLbl} /> : null}
      {t < S3 && !bare ? <Tag x={DTOP[0] - 70} y={DTOP[1] - 34} s="DI 박스" kind="yellow" sc={t < S2s + 1.5 ? 0 : pop(t, S2s + 1.5)} /> : null}
    </g>
  );

  // ══ 그림 A: 무대(건반 → 무대 박스) ══
  const liftU = tween(t, S1 + 1.85, 0.4, 0, 1, 'power2.in');
  const landU = tween(t, S2s, 0.3, 0, 1, 'power2.out');
  const s7In = t >= S7 + 0.3 ? Math.min(1, pop(t, S7 + 0.3)) : 0;
  const diA = t < S2s ? 1 - liftU : t < S7 ? landU : s7In;
  const diY = t < S2s ? -90 * liftU : t < S7 ? -90 * (1 - landU) : -40 * (1 - s7In);
  const ghostOp = inW(S1 + 1.85, S2s + 0.3) ? Math.min(tween(t, S1 + 1.9, 0.3, 0, 1), 1 - landU) : 0;
  const long55 = t < S2s ? tween(t, S1 + 2.2, 0.7, 0, 1, 'power1.inOut') : 0;
  const long55Op = t < S2s ? 1 : 1 - landU;
  const longOp = t < S2s ? 1 : t < S2s + 0.3 ? 1 - landU : 0;
  // 55 플러그(짧은 선): s1에는 꽂혀 있고, s7에 다시 꽂는다
  const aIns = t < S7 ? 1 : tween(t, S7 + 4.2, 0.15, 0, 1, 'power2.in');
  const aTail = diPt(plug55(V1, aIns).tail, ADX, FLOOR, AK); // 55 플러그 꼬리 끝(그림 A 좌표)
  const xlrDraw = t < S7 ? 1 : tween(t, S7 + 5.0, 0.9, 0, 1, 'power1.inOut');
  const sbIns = t < S7 ? 1 : tween(t, S7 + 6.0, 0.15, 0, 1, 'power2.in');
  const shortOp = t < S2s ? 1 - liftU : t < S7 ? 0 : s7In;
  const aFinger = fade(t, S7 + 3.7, S7 + 4.9, 0.25);
  const aBeadU = tween(t, S7 + 6.9, 1.2, 0, 1, 'power1.inOut');
  const aBead = walk([KJ, [KJ[0], 1050], [aTail[0] - AXU[0] * 40, aTail[1] - AXU[1] * 40], aTail, A_IN, A_XO, [A_XO[0] + 70, 1158], [SBJ[0] - 40, 1158], SBJ], aBeadU);
  const noiseA = [470, 505, 545, 580, 620, 655];
  const nA = tween(t, S1 + 2.95, 0.35, 0, 1);
  const q = life(t, S1 + 6.0, S2s);
  const aBadges: [number, number, number, number, number][] = [
    [1, 330, 1035, S7 + 4.5, S8],
    [2, 505, 990, S7 + 4.9, S8],
    [3, 660, 1100, S7 + 6.5, S8],
    [1, 330, 1035, S9 + 2.1, 99],
    [2, 505, 990, S9 + 3.7, 99],
    [3, 660, 1100, S9 + 4.4, 99],
  ];
  const Apic = (hideDi = false, bare = false) => (
    <g>
      {/* 바닥 */}
      <rect x={80} y={FLOOR} width={920} height={4} rx={2} fill="#dde1e5" />
      <Keyboard x={KB.x} y={KB.y} floor={FLOOR} />
      {bare ? null : <Label x={240} y={880} s="건반" cam={cam} />}
      {/* 무대 박스 + 믹서로 가는 굵은 선 */}
      <path d={`M935 ${SB.y + 4} V905 H1030`} fill="none" stroke={INK} strokeWidth={22} strokeLinejoin="round" />
      <path d={`M935 ${SB.y + 4} V905 H1030`} fill="none" stroke="#2a2e33" strokeWidth={16} strokeLinejoin="round" />
      <StageBox {...SB} />
      {bare ? null : <Label x={862} y={940} s="무대 박스" cam={cam} size={28} />}
      {bare ? null : <Label x={845} y={820} s="믹서로 →" cam={cam} size={26} fill={LBL} />}
      {/* 긴 55 선(상자 없이) */}
      {long55 > 0 ? <Cord d={LONG55} draw={long55} op={long55Op} /> : null}
      {long55 > 0.85 && t < S2s ? (
        <g>
          {noiseA.map((x, i) => (
            <NoiseBit key={x} x={x} y={1158} u={tween(t, S1 + 2.85 + i * 0.05, 0.3, 0, 1)} />
          ))}
          {nA > 0 ? <path d={wave(470, 670, 1158, 0, {nz: 1})} fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" opacity={nA} /> : null}
          {bare ? null : <Tag x={570} y={1045} s="잡음" kind="red" size={26} sc={life(t, S1 + 3.0, S2s)} />}
        </g>
      ) : null}
      {/* DI 자리(뺀 뒤 점선) */}
      <DiGhost xf={diXf(ADX, FLOOR, AK)} k={AK} op={ghostOp} />
      {/* 짧은 55 선 · DI · XLR */}
      {shortOp > 0 ? <Cord d={short55(aTail)} w={8} op={shortOp} /> : null}
      {!hideDi && diA > 0 ? (
        <g opacity={Math.min(1, diA)} transform={`translate(0 ${diY})`}>
          {/* 무대 박스 앞 구멍에 꽂힌 XLR(정면이라 플러그 뒤 끝이 보이고 선이 아래로 처진다) */}
          {(t < S2s || xlrDraw >= 1) && (t < S2s || t >= S7) ? (
            <g transform={at(SBJ, 1 + 0.25 * (1 - sbIns))}>
              <circle cx={SBJ[0]} cy={SBJ[1]} r={17} fill="#c3c9d0" stroke={INK} strokeWidth={2.5} />
              <circle cx={SBJ[0] - 1.5} cy={SBJ[1] - 1.5} r={12} fill="#eef1f4" opacity={0.7} />
              <circle cx={SBJ[0]} cy={SBJ[1]} r={10} fill="#2a2e33" stroke={INK} strokeWidth={2} />
            </g>
          ) : null}
          {t >= S7 ? <Cord d={XLR_A} w={9} draw={xlrDraw} /> : t < S2s ? <Cord d={XLR_A} w={9} /> : null}
          <g transform={diXf(ADX, FLOOR, AK)}>
            <DiBox ins={shortOp > 0 ? aIns : null} xlr cables={false} res={0.7} />
          </g>
        </g>
      ) : null}
      {t >= S7 && !bare ? <Label x={A_DC[0]} y={FLOOR - (DI.bot - DI.top) * AK - 18} s="DI 박스" cam={cam} op={s7In} /> : null}
      {/* 손가락(55 플러그를 민다) */}
      {aFinger > 0 ? <g transform={at(aTail, 0.4)}><Finger x={aTail[0] - AXU[0] * 4} y={aTail[1] - AXU[1] * 4} ang={AX_DEG} press={inW(S7 + 4.2, S7 + 4.5)} op={aFinger} /></g> : null}
      {uOp(aBeadU) ? <Bead x={aBead.p[0]} y={aBead.p[1]} r={16} /> : null}
      {bare ? null : aBadges.map(([n, x, y, a, b]) => (t >= a && t < b ? <Badge key={`${n}${a}`} x={x} y={y} n={n} r={28} sc={pop(t, a)} /> : null))}
      {!bare && t >= S9 ? <Tag x={470} y={760} s="웅 하면 땅 끊기" kind="yellow" size={30} sc={life(t, S9 + 3.0, S10)} /> : null}
      {t >= S7 + 8.2 && t < S8 && !bare ? <Check x={870} y={1000} r={30} sc={pop(t, S7 + 8.2)} /> : null}
      {q > 0 && !bare ? (
        <g className="s3" transform={`translate(600 720) scale(${q})`}>
          <circle r={46} fill={RED} stroke={INK} strokeWidth={4} />
          <text y={21} fontSize={60} fontWeight={900} fill="#fff" textAnchor="middle">
            ?
          </text>
        </g>
      ) : null}
    </g>
  );

  // ══ 그림 P: 55 플러그 옆모습 + 확대 원 ══
  const gu = tween(t, S3 + 0.25, 0.6, 0, 1, 'power2.inOut');
  // 뺀 3D 플러그(축이 비스듬하고 길이가 줄어 보인다)에서 옆모습 2D 플러그로: 자리 · 각 · 길이 배율을 같이 옮긴다
  const P0 = plug55(V1, 0);
  const plugX = P0.tip[0] + (P_TIP[0] - P0.tip[0]) * gu;
  const plugY = P0.tip[1] + (P_TIP[1] - P0.tip[1]) * gu;
  const plugSc = V1.S + (P_SCALE - V1.S) * gu;
  const plugSx = (Math.hypot(...AX) + (P_SCALE - Math.hypot(...AX)) * gu) / plugSc;
  const plugAng = AX_DEG * (1 - gu);
  const loupe = t < S3 + 4.1 ? (t < S3 + 2.45 ? 0 : tween(t, S3 + 2.45, 0.35, 0, 1, 'back.out(1.6)')) : tween(t, S3 + 4.1, 0.2, 1, 0);
  const bandRing = fade(t, S3 + 2.75, S3 + 4.1, 0.2);
  const ringX = P_TIP[0] - 28 * P_SCALE;
  const Ppic = (
    <g>
      <g transform={`translate(${plugX.toFixed(2)} ${plugY.toFixed(2)}) rotate(${plugAng.toFixed(3)}) scale(${plugSx.toFixed(4)} 1)`}>
        <TsPlug x={0} y={0} sc={plugSc} cable={160 / plugSc} />
      </g>
      {loupe > 0 ? (
        <g opacity={Math.min(1, loupe * 1.5)}>
          <path d={`M${ringX} ${P_TIP[1] - 18} L${LP.x - LP.r * 0.78} ${LP.y + LP.r * 0.62} M${ringX + 6} ${P_TIP[1] - 18} L${LP.x + LP.r * 0.2} ${LP.y + LP.r * 0.98}`} stroke={LBL} strokeWidth={3} strokeDasharray="8 7" />
          <g transform={at([LP.x, LP.y], loupe)}>
            <g filter="url(#sh-lift)">
              <circle cx={LP.x} cy={LP.y} r={LP.r + 8} fill="#fff" stroke={INK} strokeWidth={4} />
            </g>
            <clipPath id="e19-lp">
              <circle cx={LP.x} cy={LP.y} r={LP.r} />
            </clipPath>
            <g clipPath="url(#e19-lp)">
              <rect x={LP.x - LP.r} y={LP.y - LP.r} width={LP.r * 2} height={LP.r * 2} fill="#f6f7f8" />
              <TsPlug x={LP.x + 30 * 3.6} y={LP.y - 14} sc={3.6} />
              {bandRing > 0 ? <rect x={LP.x + (30 - 32) * 3.6 - 12} y={LP.y - 14 - 50} width={7 * 3.6 + 24} height={100} rx={16} fill="none" stroke={YEL} strokeWidth={8} opacity={bandRing} /> : null}
              {bandRing > 0 ? (
                <text x={LP.x} y={LP.y + 82} fontSize={28} fontWeight={800} fill={INK} textAnchor="middle" opacity={bandRing}>
                  검은 줄 1개
                </text>
              ) : null}
            </g>
          </g>
        </g>
      ) : null}
      {t >= S3 + 3.45 ? <Txt x={100} y={560} s="55라인(TS) = 악기 선" size={42} w={800} op={Math.min(1, tween(t, S3 + 3.45, 0.3, 0, 1)) * nameOp} /> : null}
      {t >= S3 + 3.8 ? <Txt x={100} y={625} s="55 = 지름 6.35mm 잭" size={34} fill={LBL} op={Math.min(1, tween(t, S3 + 3.8, 0.3, 0, 1)) * nameOp} /> : null}
    </g>
  );

  // ══ 그림 B: 선 속(55 줄 하나 → DI → XLR 줄 둘) ══
  const flow = 110 * t;
  const b55x1 = kf(t, 610, [
    [S3 + 8.3, 0.9, 930],
    [S4 + 0.05, 0.5, 430], // 먼저 55 선을 짧게(붙은 잡음도 같이 걷힌다) → 0.5초 쉬고 DI
  ]);
  const oneRing = fade(t, S3 + 5.9, S3 + 7.2, 0.25);
  const nB = [650, 700, 750, 800, 850, 890];
  const nBu = tween(t, S3 + 10.65, 0.4, 0, 1);
  const bDi = t >= S4 + 1.05 ? Math.min(1, pop(t, S4 + 1.05)) : 0;
  const bx = tween(t, S4 + 3.85, 0.5, 0, 1, 'power2.out');
  const twoRing = fade(t, S4 + 4.9, S4 + 6.0, 0.25);
  const bothW = tween(t, S4 + 5.6, 0.6, 0, 1); // 같은 소리를 두 줄에
  const botFlip = tween(t, S4 + 7.6, 0.45, 0, 1, 'power2.inOut'); // 한 줄은 뒤집는다
  const bxX1 = BX.x0 + (BX.x1 - BX.x0) * bx;
  const Bpic = (
    <g>
      <OpenCable x0={30} x1={b55x1} y0={B55.y0} y1={B55.y1} wires={[B55.w]} ring={oneRing} />
      <Wave d={wave(60, b55x1 - 26, B55.w, 26, {flow})} />
      {/* 길게 끈 곳에만 잡음이 붙는다 */}
      {b55x1 > 640 && t < S4 + 0.6
        ? nB.map((x, i) => (x < b55x1 - 30 ? <NoiseBit key={x} x={x} y={B55.w - 30} u={tween(t, S3 + 10.45 + i * 0.06, 0.32, 0, 1)} /> : null))
        : null}
      {nBu > 0 && b55x1 > 650 ? <path d={wave(630, b55x1 - 26, B55.w, 26, {flow, nz: 1})} fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" opacity={nBu} /> : null}
      <Label x={260} y={805} s="55라인 속: 줄 하나" cam={cam} />
      {bDi > 0 ? (
        <g opacity={Math.min(1, bDi)} transform={`translate(0 ${-50 * (1 - Math.min(1, bDi))})`}>
          <g transform={diXf(BDI.x, BDI.yb, BDI.k)}>
            <DiBox res={0.6} />
          </g>
        </g>
      ) : null}
      {bx > 0 ? (
        <g>
          <OpenCable x0={BX.x0} x1={bxX1} y0={BX.y0} y1={BX.y1} wires={bx > 0.3 ? [BX.top, BX.bot] : []} ring={twoRing} />
          {bothW > 0 ? <Wave d={wave(BX.x0 + 24, BX.x0 + 24 + (bxX1 - BX.x0 - 50) * bothW, BX.top, 17, {flow})} /> : null}
          {bothW > 0 ? <Wave d={wave(BX.x0 + 24, BX.x0 + 24 + (bxX1 - BX.x0 - 50) * bothW, BX.bot, 17, {flow, sign: 1 - 2 * botFlip})} /> : null}
          <Label x={745} y={790} s="XLR(마이크 선) 속: 줄 둘" cam={cam} op={Math.min(1, tween(t, S4 + 3.95, 0.3, 0, 1))} />
          {botFlip > 0.3 ? <Txt x={632} y={1000} s="아래 줄만 뒤집혀요" size={26} fill={LBL} op={Math.min(1, tween(t, S4 + 7.8, 0.3, 0, 1))} /> : null}
        </g>
      ) : null}
      {t >= S4 + 7.6 ? <Flip x={575} y={990} sc={pop(t, S4 + 7.6)} rot={tween(t, S4 + 7.6, 0.5, -90, 0)} /> : null}
      <Tag x={560} y={735} s="잡음이 붙어요" kind="red" sc={life(t, S3 + 11.6, S4 + 0.05)} />
      <Tag x={300} y={690} s="55라인은 짧게 둬요" kind="green" sc={life(t, S4 + 0.2, S4 + 1.6)} />
      <Tag x={330} y={700} s="밸런스 신호로 바꿔요" kind="yellow" sc={life(t, S4 + 2.05, S4 + 3.75)} />
    </g>
  );

  // ══ 그림 C: 받는 쪽에서 합치면 ══
  const nC = [170, 240, 310, 380, 450, 520, 580];
  const nCu = tween(t, S5 + 2.0, 0.4, 0, 1);
  // 고침 6 낱말 시각(장면 시작 기준, 앞 여백 0.25 포함): 믹서의 마이크 입력에서 4.45 · 뒤집힌 줄을 6.09 · 다시 뒤집으면 6.89 · 소리는 8.65 · 잡음만 10.25 · 합치면 13.13 · 잡음끼리 15.13
  const flipU = tween(t, S5 + 7.0, 0.5, 0, 1, 'power2.inOut');
  const mergeU = tween(t, S5 + 13.25, 0.6, 0, 1, 'power1.inOut');
  const cancelU = tween(t, S5 + 15.15, 0.5, 0, 1, 'power2.in');
  const cardOp = Math.min(tween(t, S5 + 5.9, 0.35, 0, 1), tween(t, S5 + 12.3, 0.3, 1, 0));
  const [bxL, byT, bw, bh] = CX.box;
  const inX0 = bxL + 4, inX1 = bxL + 60;
  const mX0 = bxL + 100, mX1 = bxL + 100 + 125 * mergeU;
  // 두 줄 견주기 칸: 위 줄 · 아래 줄을 위아래로 나란히, 소리(초록 물결)와 잡음(빨간 톱니, 위로 솟은 모양)을 따로 그어 방향을 맞대 본다
  const CD = {x: 90, y: 600, w: 590, h: 500, wx0: 250, wx1: 650};
  const rows = [
    {name: '위 줄', sy: 690, ny: 772, sSign: 1, nDir: 1},
    {name: '아래 줄', sy: 900, ny: 982, sSign: -1 + 2 * flipU, nDir: 1 - 2 * flipU},
  ];
  const teeth = (x0: number, x1: number, cy: number, h: number) => {
    let d = `M${x0} ${cy}`;
    for (let x = x0; x + 24 <= x1; x += 24) d += ` L${x + 8} ${cy - h} L${x + 16} ${cy} L${x + 24} ${cy}`;
    return d;
  };
  const Card =
    cardOp > 0 ? (
      <g opacity={cardOp}>
        <rect className="s2" x={CD.x} y={CD.y} width={CD.w} height={CD.h} rx={26} fill="#fff" stroke="#c3c9d0" strokeWidth={3} />
        <line x1={CD.x + 24} y1={846} x2={CD.x + CD.w - 24} y2={846} stroke="#e0e3e6" strokeWidth={3} />
        {/* 두 줄의 같은 자리를 잇는 점선: 위 줄 물결 꼭대기 자리 */}
        <line x1={CD.wx0 + 100} y1={630} x2={CD.wx0 + 100} y2={1010} stroke="#b9bfc6" strokeWidth={3} strokeDasharray="10 9" />
        {rows.map((r) => (
          <g key={r.name}>
            <Txt x={CD.x + 30} y={r.sy + 40} s={r.name} size={30} fill={LBL} />
            <line x1={CD.wx0} y1={r.sy} x2={CD.wx1} y2={r.sy} stroke="#e0e3e6" strokeWidth={2} />
            <Wave d={wave(CD.wx0, CD.wx1, r.sy, 44, {len: CD.wx1 - CD.wx0, flow: CD.wx0, sign: r.sSign})} />
            <line x1={CD.wx0} y1={r.ny} x2={CD.wx1} y2={r.ny} stroke="#e0e3e6" strokeWidth={2} />
            <path d={teeth(CD.wx0, CD.wx1, r.ny, 26 * r.nDir)} fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
        <Flip x={CD.x + 80} y={1030} sc={life(t, S5 + 6.9, S5 + 8.5)} rot={tween(t, S5 + 6.9, 0.5, -90, 0)} />
      </g>
    ) : null;
  const Cpic = (
    <g>
      <OpenCable x0={30} x1={CX.x1} y0={CX.y0} y1={CX.y1} wires={[CX.top, CX.bot]} />
      <Label x={360} y={672} s="XLR(마이크 선)" cam={cam} />
      <Wave d={wave(60, CX.x1 - 26, CX.top, 30, {flow})} />
      <Wave d={wave(60, CX.x1 - 26, CX.bot, 30, {flow, sign: -1})} />
      {t < S5 + 2.4
        ? nC.map((x, i) => (
            <g key={x}>
              <NoiseBit x={x} y={CX.top - 34} u={tween(t, S5 + 1.75 + i * 0.04, 0.3, 0, 1)} />
              <NoiseBit x={x} y={CX.bot - 34} u={tween(t, S5 + 1.75 + i * 0.04, 0.3, 0, 1)} />
            </g>
          ))
        : null}
      {nCu > 0 ? (
        <g fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" opacity={nCu}>
          <path d={wave(150, CX.x1 - 26, CX.top, 30, {flow, nz: 1})} />
          <path d={wave(150, CX.x1 - 26, CX.bot, 30, {flow, sign: -1, nz: 1})} />
        </g>
      ) : null}
      {/* 받는 쪽 */}
      <rect x={bxL} y={byT} width={bw} height={bh} rx={26} fill="#eef0f2" stroke="#c3c9d0" strokeWidth={3} />
      <Label x={820} y={584} s="받는 쪽" cam={cam} size={26} fill={LBL} />
      <Label x={820} y={622} s="믹서 마이크 입력" cam={cam} size={28} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {[CX.top, CX.bot].map((y) => (
          <path key={y} d={`M${bxL - 30} ${y} H${inX1} C${inX1 + 25} ${y}, ${mX0 - 20} ${CX.mid}, ${mX0} ${CX.mid} H${bxL + bw - 16}`} stroke="#a3a9b0" strokeWidth={8} />
        ))}
      </g>
      {/* 받는 쪽 안의 줄 끝: 위는 그대로, 아래는 세운다(소리는 바로 서고 잡음은 거꾸로 선다) */}
      <Wave d={wave(inX0, inX1, CX.top, 30, {flow})} />
      {nCu > 0 ? <path d={wave(inX0, inX1, CX.top, 30, {flow, nz: 1})} fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" opacity={nCu} /> : null}
      <Wave d={wave(inX0, inX1, CX.bot, 30, {flow, sign: -1 + 2 * flipU})} />
      {nCu > 0 ? (
        <path d={wave(inX0, inX1, CX.bot, 30, {flow, sign: -1 + 2 * flipU, nz: 1, nsign: 1 - 2 * flipU})} fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" opacity={nCu} />
      ) : null}
      {mergeU > 0 ? (
        <g>
          <Wave d={wave(mX0, mX1, CX.mid, 60, {flow})} w={11} />
          {cancelU < 1 ? (
            <g fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" opacity={1 - cancelU}>
              <path d={wave(mX0, mX1, CX.mid, 60, {flow, nz: 1 - cancelU})} />
              <path d={wave(mX0, mX1, CX.mid, 60, {flow, nz: 1 - cancelU, nsign: -1})} />
            </g>
          ) : null}
        </g>
      ) : null}
      {Card}
      <Tag x={96} y={1124} s="소리: 같은 방향" kind="green" sc={life(t, S5 + 8.6, S5 + 12.6)} />
      <Tag x={412} y={1124} s="잡음: 반대 방향" kind="red" sc={life(t, S5 + 10.25, S5 + 12.6)} />
      {t >= S5 + 15.9 ? <Check x={880} y={700} r={30} sc={pop(t, S5 + 15.9)} /> : null}
      <Tag x={610} y={1105} s="잡음은 지워져요" kind="green" sc={life(t, S5 + 15.3, S6)} />
    </g>
  );

  // ══ 그림 D: 소리의 크기 ══
  const kbRev = tween(t, S6 + 0.4, 0.6, 0, 1);
  const micRev = tween(t, S6 + 1.4, 0.6, 0, 1);
  const conn = tween(t, S6 + 4.0, 0.5, 0, 1, 'power1.inOut');
  const boxRev = tween(t, S6 + 4.4, 0.45, 0, 1);
  const boxAmp = kf(t, 150, [[S6 + 9.6, 0.7, 50]]);
  const tear = t >= S6 + 5.4 && boxAmp > DB.lim ? Math.min(1, tween(t, S6 + 5.4, 0.2, 0, 1)) : 0;
  const dDi = t >= S6 + 8.1 ? Math.min(1, pop(t, S6 + 8.1)) : 0;
  const bx1 = DB.x + 20 + (DB.w - 40) * boxRev;
  const Dpic = (
    <g>
      <Label x={280} y={522} s="건반 신호" cam={cam} />
      {kbRev > 0 ? <Wave d={wave(DL.x0, DL.x0 + (DL.x1 - DL.x0) * kbRev, DL.kb, 150, {flow, len: 180})} /> : null}
      <Label x={280} y={960} s="마이크 신호" cam={cam} />
      {micRev > 0 ? <Wave d={wave(DL.x0, DL.x0 + (DL.x1 - DL.x0) * micRev, DL.mic, 50, {flow, len: 180})} /> : null}
      {/* 마이크 입력 칸: 점선 = 받을 수 있는 크기 */}
      <rect x={DB.x} y={DB.y} width={DB.w} height={DB.h} rx={26} fill="#eef0f2" stroke="#c3c9d0" strokeWidth={3} />
      <path d={`M${DB.x + 16} ${DB.cy - DB.lim} H${DB.x + DB.w - 16} M${DB.x + 16} ${DB.cy + DB.lim} H${DB.x + DB.w - 16}`} stroke="#8d959f" strokeWidth={4} strokeDasharray="14 10" />
      <Label x={780} y={580} s="마이크 입력" cam={cam} />
      {conn > 0 ? <Cord d={`M${DL.x1} ${DL.kb} C${DL.x1 + 90} ${DL.kb}, ${DB.x - 90} ${DB.cy}, ${DB.x + 4} ${DB.cy}`} draw={conn} w={10} /> : null}
      {boxRev > 0 ? <Wave d={wave(DB.x + 20, bx1, DB.cy, boxAmp, {flow, len: 180, lim: DB.lim})} /> : null}
      {tear > 0 ? <path d={clipped(DB.x + 20, bx1, DB.cy, boxAmp, DB.lim, flow, 180)} fill="none" stroke={RED} strokeWidth={13} strokeLinecap="round" opacity={tear} /> : null}
      {dDi > 0 ? (
        <g opacity={Math.min(1, dDi)} transform={`translate(0 ${-60 * (1 - Math.min(1, dDi))})`}>
          <g transform={diXf(DDI.x, DDI.yb, DDI.k)}>
            <DiBox res={0.6} />
          </g>
        </g>
      ) : null}
      <Tag x={640} y={1020} s="소리가 찢어져요" kind="red" sc={life(t, S6 + 6.3, S6 + 8.1)} />
      <Tag x={600} y={1020} s="마이크 크기로 줄여 줘요" kind="green" sc={life(t, S6 + 10.35, S7)} />
      {t >= S6 + 10.8 ? <Check x={900} y={640} r={30} sc={pop(t, S6 + 10.8)} /> : null}
    </g>
  );

  // ══ 그림 S2: 출력 끝 정면 + 스피커 ══
  const ring2 = fade(t, S8 + 0.75, S8 + 3.2, 0.25);
  const down = tween(t, S8 + 7.85, 0.15, 0, 1);
  const spkIn = t >= S8 + 4.5 ? Math.min(1, pop(t, S8 + 4.5)) : 0;
  const hum = inW(S8 + 5.45, S8 + 8.05);
  const humU = hum ? ((t - (S8 + 5.45)) % 0.6) / 0.6 : 0;
  const finger2 = fade(t, S8 + 7.3, S8 + 8.75, 0.25);
  const press2 = tween(t, S8 + 7.8, 0.2, 0, 1);
  const S2pic = (
    <g>
      <Di3D v={V2} xlr lift={down} res={1.6} />
      {ring2 > 0 ? (
        <g transform={faceM(V2, [VIEW_OUT_PANEL, 0, DIW], [0, 0, -1], [0, -1, 0])}>
          <circle cx={DIW - OUT.lift[2]} cy={-OUT.lift[1]} r={44} fill="none" stroke={YEL} strokeWidth={6} strokeDasharray="12 8" opacity={ring2} />
        </g>
      ) : null}
      <Tag x={300} y={505} s="DI 박스" kind="yellow" size={30} sc={life(t, S8 + 0.45, S8 + 3.4)} />
      <Tag x={470} y={700} s="땅 끊기 단추예요" kind="yellow" sc={life(t, S8 + 1.6, S8 + 3.4)} />
      {spkIn > 0 ? (
        <g opacity={Math.min(1, spkIn)} transform={at([830, 890], Math.min(1, spkIn))}>
          <Speaker x={720} y={560} w={220} h={330} bump={hum ? 0.5 + 0.5 * Math.sin(2 * Math.PI * 6 * t) : 0} />
          <Burst cx={830} cy={784} u={humU} r={70} color={RED} />
          {hum ? (
            <g fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round">
              {[925, 955, 985].map((y, i) => (
                <path key={y} d={wave(745, 915, y, 7, {flow: flow + i * 13, len: 42})} />
              ))}
            </g>
          ) : null}
        </g>
      ) : null}
      {spkIn > 0 ? <Label x={830} y={540} s="스피커" cam={cam} op={Math.min(1, spkIn)} /> : null}
      <Tag x={830} y={1050} s="웅~" kind="red" sc={life(t, S8 + 5.6, S8 + 8.05)} />
      {finger2 > 0 ? <Finger x={LIFT[0]} y={LIFT[1] + 64 - 22 * press2} ang={-90} press={press2 > 0 && t < S8 + 8.2} op={finger2} /> : null}
      {t >= S8 + 8.35 && t < S9 + 0.6 ? <Check x={900} y={610} r={32} sc={pop(t, S8 + 8.35)} /> : null}
    </g>
  );

  // ── 그림 층 ──
  const swap = (oldP: React.ReactNode, newP: React.ReactNode, a: number, f: [number, number] = [540, 840]) => {
    const u = tween(t, a, 0.5, 0, 1);
    const oOp = clamp(1 - u / 0.45), nOp = clamp((u - 0.4) / 0.6);
    return (
      <>
        {oOp > 0 ? <g opacity={oOp} transform={at(f, 1 - 0.05 * u)}>{oldP}</g> : null}
        {nOp > 0 ? <g opacity={nOp} transform={at(f, 1.05 - 0.05 * u)}>{newP}</g> : null}
      </>
    );
  };
  const KA = 150 / (DI.x1 - DI.x0); // S1 → A의 작은 DI
  const KS2 = S2.w / 150; // A의 작은 DI → S2(3D 출력 끝)
  let layers: React.ReactNode;
  if (t < S1 + 1.0) layers = S1p();
  else if (t < S1 + 1.45) {
    const u = tween(t, S1 + 1.0, 0.45, 0, 1, 'power2.inOut');
    layers = (
      <>
        <g opacity={clamp((u - 0.45) / 0.55)}>{Apic(true)}</g>
        <g opacity={u < 0.85 ? 1 : (1 - u) / 0.15} transform={lay(S1C, A_DC, KA, u)}>
          {S1p(true)}
        </g>
      </>
    );
  } else if (t < S2s + 0.3) layers = Apic();
  else if (t < S2s + 0.9) {
    const u = tween(t, S2s + 0.3, 0.6, 0, 1, 'power2.inOut');
    layers = (
      <>
        {u < 1 ? <g opacity={clamp(1 - u / 0.6)} transform={lay(A_DC, S1C, 1 / KA, u)}>{Apic(false, true)}</g> : null}
        <g opacity={clamp((u - 0.25) / 0.6)}>{S1p()}</g>
      </>
    );
  } else if (t < S3 + 0.25) layers = S1p();
  else if (t < S3 + 0.85) {
    const fo = 1 - tween(t, S3 + 0.2, 0.35, 0, 1);
    layers = (
      <>
        {fo > 0 ? <g opacity={fo}>{S1p()}</g> : null}
        {Ppic}
      </>
    );
  } else if (t < S3 + 4.3) layers = Ppic;
  else if (t < S3 + 4.8) layers = swap(Ppic, Bpic, S3 + 4.3, [300, 885]);
  else if (t < S5) layers = Bpic;
  else if (t < S5 + 0.5) layers = swap(Bpic, Cpic, S5);
  else if (t < S6) layers = Cpic;
  else if (t < S6 + 0.5) layers = swap(Cpic, Dpic, S6);
  else if (t < S7) layers = Dpic;
  else if (t < S7 + 0.5) layers = swap(Dpic, Apic(), S7, A_DC);
  else if (t < S8) layers = Apic();
  else if (t < S8 + 0.7) {
    const u = tween(t, S8, 0.7, 0, 1, 'power2.inOut');
    layers = (
      <>
        <g opacity={clamp((u - 0.45) / 0.55)}>{S2pic}</g>
        {u < 0.75 ? <g opacity={clamp(1 - (u - 0.3) / 0.45)} transform={lay(A_DC, S2C, KS2, u)}>{Apic(false, true)}</g> : null}
      </>
    );
  } else if (t < S9) layers = S2pic;
  else if (t < S9 + 0.6) {
    const u = tween(t, S9, 0.6, 0, 1, 'power2.inOut');
    layers = (
      <>
        <g opacity={clamp((u - 0.35) / 0.65)}>{Apic()}</g>
        {u < 0.7 ? <g opacity={clamp(1 - u / 0.7)} transform={lay(S2C, A_DC, 1 / KS2, u)}>{S2pic}</g> : null}
      </>
    );
  } else layers = Apic();

  // ── 판 · 제목 · 끝 ──
  const panelOut = tween(t, S10, 0.4, 0, 1, 'power2.in');
  const endIn = tween(t, S10 + 2.9, 0.5, 0, 1, 'power2.out');
  const titleOp = 1 - endIn;
  const red = inW(S1 + 2.95, S2s) || inW(S3 + 10.65, S4 + 0.5) || inW(S6 + 5.4, S6 + 10.0) || inW(S8 + 5.45, S8 + 8.05);
  const done = t >= S9 + 4.75 ? pop(t, S9 + 4.75) : 0;
  const chip = life(t, S10 + 0.3, S10 + 3.0);

  // ── 자막: 기획서 그대로. 벌을 바꾸는 시각은 낱말 시각에 맞췄다 ──
  const caps: [number, React.ReactNode][] = [
    [S1, cap('건반 55라인을 DI 박스 없이', <>믹서까지 <M>길게</M> 끌어서 꽂으면?</>)],
    [S1 + 5.65, cap('소리가', <><M>어떻게</M> 될까요?</>)],
    [S2s, cap('무대 위에 놓인', <>이 <M>DI 박스</M>는</>)],
    [S2s + 2.6, cap('기타나 건반 소리를', <><M>마이크 선</M>에 실어 보내요</>)],
    [S3, cap('55라인은 플러그 끝이', <><M>이렇게</M> 생긴</>)],
    [S3 + 3.05, cap('55라인은 플러그 끝이 이렇게 생긴', <><M>악기 선</M>이에요</>)],
    [S3 + 4.4, cap('이 선 안의 소리 줄은', <><M>하나뿐</M>이에요</>)],
    [S3 + 7.15, cap('55라인을', <><M>길게</M> 끌수록</>)],
    [S3 + 9.5, cap(<>오는 길에 탄 <M>잡음</M>이</>, '소리에 그대로 붙어요')],
    [S4, cap('DI 박스는 이 소리를', <><M>밸런스</M> 신호로 바꿔요</>)],
    [S4 + 3.8, cap('같은 소리를', <>마이크 선의 <M>두 줄</M>에 싣고</>)],
    [S4 + 6.6, cap('한 줄의 소리는', <><M>뒤집어</M> 보내요</>)],
    [S5, cap('오는 길에 탄 잡음은', <>두 줄에 <M>똑같이</M> 묻어요</>)],
    [S5 + 3.5, cap('받는 쪽 믹서 마이크 입력에서', <>뒤집힌 줄을 <M>다시 뒤집으면</M></>)],
    [S5 + 8.4, cap(<>그 줄의 <M>소리</M>는 바로 서고</>, <><M>잡음</M>만 거꾸로 뒤집혀요</>)],
    [S5 + 12.0, cap('그래서 두 줄을 합치면', <>소리는 남고 <M>잡음</M>끼리 지워져요</>)],
    [S6, cap('건반 신호는', <>마이크 신호보다 <M>훨씬 커요</M></>)],
    [S6 + 3.2, cap('건반 선을 마이크 입력에', <><M>바로</M> 꽂으면</>)],
    [S6 + 5.1, cap('소리가 지글지글', <><M>찢어지기</M> 쉬워요</>)],
    [S6 + 7.5, cap('그래서 DI 박스가 건반 신호를', <><M>마이크 크기</M>로 줄여 줘요</>)],
    [S7, cap('기타·건반 55라인은', <>DI 박스에 <M>짧게</M> 꽂고</>)],
    [S7 + 5.05, cap('DI 박스에서 무대 박스까지는', <><M>XLR</M> 선으로 길게 보내요</>)],
    [S8, cap('GROUND LIFT는', <><M>땅 끊기</M> 단추예요</>)],
    [S8 + 3.25, cap('DI 박스를 써도 스피커에서', <><M>웅</M> 하는 잡음이 나면</>)],
    [S8 + 7.25, cap('이 단추를', <><M>눌러</M> 보세요</>)],
    [S9, cap('멀리 보낼 기타·건반 소리는', <><M>DI 박스</M>를 거쳐요</>)],
    [S10, cap('궁금한 주제가 있으면', <><M>댓글</M>로 남겨 주세요</>)],
  ];
  const [capAt, capNode] = t < S10 + 3.4 ? pick(t, caps) : [0, null];

  return (
    <div className="ep aa e19" ref={scope}>
      <Defs icons={ICONS} />

      <div id="title" style={{opacity: titleOp}}>
        <div className="lab">
          <span id="tdot" style={{background: red ? '#f0443c' : '#ffbe1a'}} />
          기타·건반 선 · DI 박스
        </div>
        <div className="q">
          55라인을 <span className="u">길게</span> 끌고 있었다면
          {done > 0 ? (
            <svg className="done" viewBox="-30 -30 60 60" style={{transform: `scale(${done})`}}>
              <circle r={26} fill="#fff" />
              <path d="M-12 0 L-3 9 L13 -9" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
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
                  {(() => {
                    const [na, ns] = pick(t, names);
                    const o = nameOp * (na > 0 ? tween(t, na, 0.25, 0, 1) : 1);
                    return ns && o > 0 && t < S10 ? (
                      <text x={96} y={446} fontSize={28} fontWeight={700} fill={LBL} opacity={o}>
                        {ns}
                      </text>
                    ) : null;
                  })()}
                </svg>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* 댓글 청하기: 판이 걷힌 바탕 위 */}
      {chip > 0 ? (
        <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
          <g transform={`translate(540 800) scale(${chip}) translate(-540 -800)`}>
            <g filter="url(#sh-lift)">
              <rect x={190} y={730} width={700} height={140} rx={70} fill="#fff" />
            </g>
            <path d="M262 770 h64 a14 14 0 0 1 14 14 v34 a14 14 0 0 1 -14 14 h-30 l-18 16 v-16 h-16 a14 14 0 0 1 -14 -14 v-34 a14 14 0 0 1 14 -14 z" fill={YEL} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <text x={370} y={818} fontSize={50} fontWeight={800} fill={INK}>
              댓글로 남겨 주세요
            </text>
          </g>
        </svg>
      ) : null}

      {/* 끝 화면: 계정 이름만(뮤 없음, 사이트 주소 없음) */}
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
      {SFX.map(([nm, sc0, a, vol], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${nm}.mp3`)} from={scenes[sc0].from + Math.round(a * fps)} volume={vol} />
      ))}
    </div>
  );
};
