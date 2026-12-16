import {useGsapTimeline} from '@remotion/gsap';
import {Audio} from '@remotion/media';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {camAt, camXf, tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import {AnswerSlots, QUIZ, QuizBoard} from '../../shared/quiz';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {CamLabel, SpikeMark, TwoLine, TWO_LINE, type Spike} from '../../shared/twoline';
import {Badge, Check, Tag, XlrFemale, fade, kf, life, pop} from '../15-phantom-power-48v/Draw';
import {CABLE, DiBox, GRN, HandMic, ICONS, INK, JackBox, Keyboard, LBL, Meter, NameChip, OpenCable, Plug55, RED, XlrFace, XlrMale, YEL} from './Draw';
import './episode.css';

// 22 55라인, 캐논라인 뭐가 달라요? 기획서 · 스토리보드: video/episodes/22-jack-vs-xlr/
// 그림: S 두 플러그(s1 · s2, s13은 작게) → Z 55 플러그 확대(s3) → X 캐논 플러그와 받는 쪽(s4) → P 연 두 선(s5) → L 긴 55라인(s6)
//   → C 두 줄 견주기(s7~s11, 공용 shared/twoline.tsx) → R 무대에서 받는 쪽까지(s12) → S(s13) → Q 퀴즈 하나(s14, 공용 shared/quiz.tsx) → 끝 화면(s15).
// 정답은 영상 어디에도 없다(2026-12-16 사용자). 두 카드는 같은 크기 · 같은 색 · 같은 움직임이고, 3초 막대가 다 줄어도 아무것도 켜지지 않는다.
// 모든 값은 시각 t의 식이다. 장면 안 시각은 나레이션 받아쓰기(tools/words.txt)의 낱말 시각 + 0.25초 앞 여백에 맞췄다.

const A = 'episodes/22-jack-vs-xlr/assets/';
export const SCRIPT: SceneSpec[] = [
  {id: 's1', voice: A + 'voice/s1.mp3'},
  {id: 's2', voice: A + 'voice/s2.mp3'},
  {id: 's3', voice: A + 'voice/s3.mp3'},
  {id: 's4', voice: A + 'voice/s4.mp3'},
  {id: 's5', voice: A + 'voice/s5.mp3'},
  {id: 's6', voice: A + 'voice/s6.mp3'},
  {id: 's7', voice: A + 'voice/s7.mp3'},
  {id: 's8', voice: A + 'voice/s8.mp3'},
  {id: 's9', voice: A + 'voice/s9.mp3'},
  {id: 's10', voice: A + 'voice/s10.mp3'},
  {id: 's11', voice: A + 'voice/s11.mp3'},
  {id: 's12', voice: A + 'voice/s12.mp3'},
  {id: 's13', voice: A + 'voice/s13.mp3'},
  {id: 's14', voice: A + 'voice/s14.mp3'}, // 퀴즈 하나(고침 3, 2026-12-16 사용자: 22편도 퀴즈는 하나). 고침 7: 「믹서에 닿기 전, 선 안에서 두 줄의 소리는 서로 지워질까요?」로 다시 받음
  {id: 's14q', length: 3.0}, // 3초 쉼(배경음악만)
  {id: 's15', voice: A + 'voice/s15.mp3', length: 8.3},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초, 크기]
const SFX: [string, number, number, number?][] = [
  ['click', 0, 0.25], // 55 플러그가 올라선다(고침 4)
  ['click', 0, 0.7], // 캐논 플러그가 올라선다
  ['pop', 0, 1.1], // 두 플러그 사이 「≠」
  ['pop', 0, 5.85, 0.6], // 두 선에 톱니가 내려앉는다
  ['whoosh', 2, 0.0],
  ['click', 3, 5.55], // 걸쇠
  ['whoosh', 4, 0.0],
  ['whoosh', 6, 0.0],
  ['ding', 9, 7.4, 0.7], // 두 줄이 합쳐져 톱니가 맞붙는 때
  ['whoosh', 11, 0.0],
  ['click', 11, 10.9], // 캐논 플러그가 받는 쪽에 끝까지
  ['ding', 12, 7.0, 0.7],
  ['pop', 13, 0.0],
  ['whoosh', 15, 0.0],
];

const bump = (t: number, at: number, dur = 0.5) => (t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur));
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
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
const M: React.FC<{children: React.ReactNode}> = ({children}) => <mark>{children}</mark>;
/** 가운데 맞춘 딱지(15편 Tag는 왼쪽 위 기준) */
const tagW = (s: string, size = 32) => [...s].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? size * 0.98 : size * 0.58), 0) + 44;
const TagC: React.FC<{cx: number; cy: number; s: string; kind?: 'ink' | 'green' | 'red' | 'yellow'; sc: number}> = ({cx, cy, s, kind = 'ink', sc}) =>
  sc > 0 ? <Tag x={cx - tagW(s) / 2} y={cy - 29} s={s} kind={kind} sc={sc} /> : null;
/** 길을 앞에서부터 u만큼 그린다(pathLength = 1) */
const Draw: React.FC<{d: string; u: number; c?: string; w?: number}> = ({d, u, c = CABLE, w = 14}) =>
  u <= 0 ? null : (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} pathLength={1} stroke={INK} strokeWidth={w + 6} strokeDasharray={`${u} 2`} />
      <path d={d} pathLength={1} stroke={c} strokeWidth={w} strokeDasharray={`${u} 2`} />
    </g>
  );
const Row: React.FC<{y: number; n: number; s: string; sc: number}> = ({y, n, s, sc}) =>
  sc <= 0 ? null : (
    <g transform={`translate(540 ${y}) scale(${sc}) translate(-540 ${-y})`}>
      <g filter="url(#sh-lift)">
        <rect x={110} y={y - 40} width={840} height={80} rx={40} fill="#fff" stroke={INK} strokeWidth={3} />
      </g>
      <Badge x={160} y={y} n={n} r={28} />
      <text x={212} y={y + 15} fontSize={40} fontWeight={800} fill={INK}>
        {s}
      </text>
    </g>
  );

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const ready = scenes.length === SCRIPT.length;
  // 타임라인은 비워 둔다: 이 편은 모든 움직임을 t의 식으로 계산한다
  const scope = useGsapTimeline<HTMLDivElement>(() => undefined, {dependencies: [scenes]});
  if (!ready) return <div className="ep aa e22" ref={scope} />;
  const [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S14Q, S15] = scenes.map((s) => s.from / fps);
  const inW = (a: number, b: number) => t >= a && t < b;

  // ── 카메라: [시작, 길이, 배율, 축 x, 축 y]. 0초는 1.08배에서 1배로 물러나며 연다(첫 3초 움직임) ──
  const cam = camAt(
    t,
    [
      [S1, 2.6, 1.06, 540, 760], // 첫 3초: 0초부터 천천히 다가간다
      [S1 + 2.6, 2.4, 1.1, 530, 1000], // 「길게 끌면」: 두 선 쪽으로, 쉬지 않고 이어서(멈춘 구간 없게)
      [S1 + 5.0, 2.3, 1.13, 530, 1060], // 「잡음이 크게 남아요」: 빨간 잡음 쪽으로 조금 더
      [S2, 0.5, 1],
      [S3 + 1.2, 0.5, 1.18, 720, 640], // 슬리브 지름
      [S3 + 3.4, 0.5, 1],
      [S3 + 5.3, 0.5, 1.2, 700, 640], // TS 끝(검은 줄 하나)
      [S3 + 7.3, 0.5, 1],
      [S3 + 8.1, 0.5, 1.2, 700, 980], // TRS 끝(검은 줄 둘)
      [S3 + 9.9, 0.5, 1],
      [S4 + 0.3, 0.5, 1.15, 420, 840], // 캐논 플러그
      [S4 + 3.0, 0.5, 1],
      [S4 + 4.9, 0.5, 1.15, 700, 820], // 받는 쪽에 꽂기
      [S4 + 6.8, 0.5, 1],
      [S5 + 1.2, 0.5, 1.15, 540, 610], // TS 속
      [S5 + 4.2, 0.5, 1],
      [S5 + 4.8, 0.5, 1.15, 540, 950], // 캐논라인 속
      [S5 + 7.9, 0.5, 1],
      [S5 + 8.6, 0.5, 1.1, 800, 900], // 언밸런스 · 밸런스 딱지
      [S5 + 11.9, 0.5, 1],
      [S6 + 3.8, 0.5, 1.2, 585, 830], // 잡음이 붙는 곳
      [S6 + 5.8, 0.5, 1],
      [S6 + 6.6, 0.5, 1.15, 700, 830], // 받는 쪽
      [S6 + 9.6, 0.5, 1],
      [S7 + 0.6, 0.5, 1.12, 100, 740], // 보내는 쪽 · 두 줄
      [S7 + 3.8, 0.5, 1],
      [S7 + 4.6, 0.5, 1.18, 100, 840], // 아래 줄 뒤집기
      [S7 + 6.6, 0.5, 1],
      [S8 + 0.8, 0.5, 1.18, 960, 740], // 받는 쪽
      [S8 + 3.9, 0.5, 1],
      [S8 + 5.3, 0.5, 1.15, 960, 740], // 합치기
      [S8 + 7.8, 0.5, 1],
      [S9 + 1.5, 0.5, 1.15, 100, 740], // 꼬인 두 줄 · 잡음
      [S9 + 5.0, 0.4, 1],
      [S10 + 1.4, 0.5, 1.18, 960, 740], // 받는 쪽 뒤집기
      [S10 + 5.2, 0.5, 1],
      [S10 + 6.2, 0.5, 1.15, 960, 740], // 합치기
      [S10 + 10.1, 0.5, 1],
      [S11 + 0.2, 0.5, 1.15, 960, 760], // 지우는 곳
      [S11 + 3.6, 0.5, 1],
      [S11 + 4.6, 0.5, 1.12, 100, 740], // 꼬인 두 줄에 실어 보내기
      [S11 + 7.5, 0.5, 1],
      [S12 + 9.7, 0.5, 1.15, 700, 830], // 캐논라인 뻗기
      [S12 + 12.2, 0.5, 1],
      [S12 + 13.6, 0.5, 1.2, 440, 830], // DI 박스
      [S12 + 16.9, 0.5, 1],
    ],
    {k: 1, x: 540, y: 800},
  );

  // ── 그림 S: 두 플러그 ──
  // 첫 3초(고침 4): 0초에 두 플러그가 온전히 서 있다. 0.25초 55 플러그가 톡 올라서며 검은 줄 하나가 노랗게, 0.7초 캐논 플러그가 올라서며 끝면 테가 노랗게,
  // 1.1초 둘 사이에 「≠」(결과). 카메라는 0초부터 다가간다. 「길게 끌면」(3.8초)에 두 선 쪽으로 내려가고, 「한쪽에만」(5.0초)에 「≠」가 「?」로,
  // 「잡음이」(5.8초)에 빨간 톱니가 두 선에 같이 내려앉는다(잡음은 두 선에 다 묻는다. 어느 쪽에 남는지는 s6 · s10이 보인다)
  const hop = (a: number) => -34 * bump(t, S1 + a, 0.4);
  // 「다를까요?」(2.4초)에 두 플러그가 같이 한 번 더 들썩이고 「≠」가 커졌다 돌아온다(멈춘 구간 없이)
  // 고침 5: s2 「선을」(1.73초)에 두 플러그가 살짝 들린다(s2 앞쪽의 멈춘 구간을 없앤다)
  const s2Hop = -14 * bump(t, S2 + 1.7, 0.4);
  const tsHop = hop(0.25) - 18 * bump(t, S1 + 2.4, 0.4) + s2Hop, xlHop = hop(0.7) - 18 * bump(t, S1 + 2.4, 0.4) + s2Hop;
  const tsRing = fade(t, S1 + 0.25, S1 + 2.8, 0.2);
  const xlRing = fade(t, S1 + 0.7, S1 + 2.8, 0.2);
  const chipSc0 = 1 + 0.14 * bump(t, S1 + 0.25, 0.35) + 0.12 * bump(t, S2 + 0.8, 0.4); // s2 「라인은」(0.81초)에 이름표가 톡
  const chipSc1 = 1 + 0.14 * bump(t, S1 + 0.7, 0.35) + 0.12 * bump(t, S2 + 1.0, 0.4);
  const qm = t >= S1 + 1.1 && t < S2 + 0.3 ? pop(t, S1 + 1.1) * (1 - tween(t, S2, 0.3, 0, 1)) : 0;
  const toQ = tween(t, S1 + 5.0, 0.25, 0, 1);
  const nz = tween(t, S1 + 5.6, 0.3, 0, 1, 'power2.in');
  // 고침 5: 「크게 남아요」(6.2초)에 55라인 톱니만 커진다. 고침 6: 캐논라인 톱니는 선 위에서 줄이지 않는다(선이 잡음을 지우는 것처럼 보이면 퀴즈 정답과 어긋난다. 지우는 곳은 받는 쪽, s10 · s11)
  const keepNz = tween(t, S1 + 6.1, 0.4, 0, 1, 'power2.inOut');
  const cableSpike = (x: number, h: number) =>
    nz > 0 && h > 1 && t < S2 + 0.3 ? (
      <g opacity={1 - tween(t, S2, 0.3, 0, 1)} transform={`translate(0 ${-160 * (1 - nz)})`}>
        <g transform={`rotate(-90 ${x} 1095)`}>
          <SpikeMark x={x} y={1095} d={1} h={h} />
        </g>
      </g>
    ) : null;
  const lineHi = t >= S2 + 0.2 && t < S3 ? 1 : 0;
  // 고침 5: 판 이름(왼쪽 위)은 그림이 바뀌는 0.5초 동안 앞뒤 이름이 겹치지 않게, 들어온 뒤 0.4초에 나타나고 다음 그림 0.3초 전에 사라진다
  const nameOp = (a: number, b: number) => Math.min(tween(t, a + 0.4, 0.3, 0, 1), 1 - tween(t, b - 0.3, 0.25, 0, 1));
  const Spic = (
    <g>
      <CamLabel x={110} y={460} s="무대에서 자주 보는 두 선" cam={cam} op={t < S2 ? 1 - tween(t, S1 + 2.3, 0.25, 0, 1) : Math.min(tween(t, S2 + 0.45, 0.3, 0, 1), 1 - tween(t, S3 - 0.3, 0.25, 0, 1))} size={28} fill={LBL} anchor="start" w={700} />
      <g filter="url(#sh-lift)">
        <Plug55 x={300} y={560 + tsHop} sc={1.55} ang={-90} cable={110} bandRing={tsRing} />
      </g>
      <g filter="url(#sh-lift)">
        <XlrMale x={760} y={600 + xlHop} sc={1.3} ang={-90} cable={170} face={0.5} />
      </g>
      {xlRing > 0 ? <ellipse cx={760} cy={600 + xlHop} rx={62} ry={38} fill="none" stroke={YEL} strokeWidth={7} strokeDasharray="14 9" opacity={xlRing} /> : null}
      {cableSpike(300, 42 * (1 + 1.3 * keepNz))}
      {cableSpike(760, 42)}
      <NameChip cx={300} cy={1190} s="55라인" hi="라인" hiOp={lineHi} sc={chipSc0} />
      <NameChip cx={760} cy={1190} s="캐논라인" hi="라인" hiOp={lineHi} sc={chipSc1} />
      {qm > 0 ? (
        <g transform={`translate(530 660) rotate(${(toQ > 0 ? 8 : 0) * Math.sin(2 * Math.PI * (t - S1 - 5.0) / 1.2)}) scale(${qm * (1 + 0.12 * bump(t, S1 + 5.0, 0.3) + 0.14 * bump(t, S1 + 2.4, 0.4))})`} filter="url(#sh-lift)">
          <circle r={62} fill={YEL} stroke={INK} strokeWidth={5} />
          {toQ < 1 ? (
            <g opacity={1 - toQ} stroke={INK} strokeWidth={9} strokeLinecap="round">
              <path d="M-28 -13 H28 M-28 13 H28" />
              <path d="M13 -32 L-13 32" />
            </g>
          ) : null}
          {toQ > 0 ? (
            <text y={30} fontSize={86} fontWeight={900} fill={INK} textAnchor="middle" opacity={toQ}>
              ?
            </text>
          ) : null}
        </g>
      ) : null}
      <TagC cx={530} cy={830} s="두 선, 뭐가 다를까?" kind="yellow" sc={life(t, S1 + 1.6, S1 + 5.0)} />
      <TagC cx={530} cy={830} s="잡음이 남는 쪽은?" kind="red" sc={life(t, S1 + 5.1, S2)} />
      <TagC cx={540} cy={860} s="라인 = 선(케이블)의 현장 말" sc={life(t, S2 + 0.3, S3 + 0.2)} />
      {t >= S2 + 1.6 && t < S3 + 0.2 ? (
        <g opacity={tween(t, S2 + 1.6, 0.3, 0, 1)}>
          <rect x={540 - tagW('라인 레벨(신호 크기)과는 다른 말', 28) / 2} y={928} width={tagW('라인 레벨(신호 크기)과는 다른 말', 28)} height={52} rx={26} fill="#fff" stroke="#9aa1a9" strokeWidth={3} />
          <text x={540} y={964} fontSize={28} fontWeight={700} fill={LBL} textAnchor="middle">
            라인 레벨(신호 크기)과는 다른 말
          </text>
        </g>
      ) : null}
    </g>
  );

  // ── 그림 Z: 55 플러그 확대(TS · TRS) ──
  const trsIn = tween(t, S3 + 7.4, 0.5, 0, 1, 'power2.out');
  const Zpic = (
    <g>
      <CamLabel x={110} y={460} s="55라인 = 6.35mm(¼인치) 폰 플러그 선" cam={cam} op={nameOp(S3, S4)} size={28} fill={LBL} anchor="start" w={700} />
      <g filter="url(#sh-lift)">
        <Plug55 x={880} y={640} sc={2} cable={200} bandRing={fade(t, S3 + 5.7, S3 + 7.5, 0.25)} />
      </g>
      {/* 지름 치수선(고침 4): 슬리브(축) 굵기 위아래 끝에 맞춘 세로 화살표. 길이로 읽히지 않게 가로 치수선은 쓰지 않는다 */}
      {fade(t, S3 + 1.2, S3 + 4.6, 0.25) > 0 ? (
        <g opacity={fade(t, S3 + 1.2, S3 + 4.6, 0.25)} strokeLinecap="round" strokeLinejoin="round" fill="none">
          {[INK, YEL].map((c, i) => (
            <g key={c} stroke={c}>
              <path d="M712 620 H776 M712 660 H776" strokeWidth={4 + (1 - i) * 4} />
              <path d="M744 586 V618 M744 694 V662 M733 604 L744 618 L755 604 M733 676 L744 662 L755 676" strokeWidth={6 + (1 - i) * 5} />
            </g>
          ))}
        </g>
      ) : null}
      <TagC cx={744} cy={556} s="지름 6.35mm" kind="yellow" sc={life(t, S3 + 1.4, S3 + 4.6)} />
      <TagC cx={820} cy={560} s="팁(Tip)" sc={life(t, S3 + 6.0, S4)} />
      <TagC cx={700} cy={722} s="슬리브(Sleeve)" sc={life(t, S3 + 6.3, S4)} />
      <TagC cx={300} cy={722} s="= TS" kind="yellow" sc={life(t, S3 + 6.8, S4)} />
      {trsIn > 0 ? (
        <g opacity={Math.min(1, trsIn * 2)} transform={`translate(${-700 * (1 - trsIn)} 0)`}>
          <g filter="url(#sh-lift)">
            <Plug55 x={880} y={980} sc={2} cable={200} trs bandRing={fade(t, S3 + 7.9, S3 + 9.8, 0.25)} />
          </g>
        </g>
      ) : null}
      <TagC cx={792} cy={900} s="링(Ring)" sc={life(t, S3 + 8.3, S4)} />
      <TagC cx={300} cy={1062} s="= TRS" kind="yellow" sc={life(t, S3 + 8.5, S4)} />
      <TagC cx={560} cy={1170} s="TRS: 헤드폰 · 밸런스 연결" sc={life(t, S3 + 10.5, S4)} />
    </g>
  );

  // ── 그림 X: 캐논 플러그와 받는 쪽(s4) ──
  const boxIn = tween(t, S4 + 4.2, 0.5, 0, 1, 'power2.out');
  const plugX = kf(t, 600, [[S4 + 4.9, 0.6, 776, 'power2.in']]);
  const latch = tween(t, S4 + 5.5, 0.12, 0, 1);
  const micIn = tween(t, S4 + 7.2, 0.6, 0, 1, 'power2.out');
  const mx = 150 - 330 * (1 - micIn), my = 1000;
  const tail: [number, number] = [mx + 84, my + 125];
  const uu: [number, number] = [0.558, 0.83];
  const fem: [number, number] = [tail[0] + 92 * uu[0], tail[1] + 92 * uu[1]];
  const bootX = plugX - 484;
  const inset = fade(t, S4 + 3.4, S4 + 6.8, 0.3);
  const Xpic = (
    <g>
      <CamLabel x={110} y={460} s="캐논라인 = XLR" cam={cam} op={nameOp(S4, S5)} size={28} fill={LBL} anchor="start" w={700} />
      {/* 선: 플러그 꼬리 → 마이크 꼬리의 암 플러그 */}
      <g fill="none" strokeLinecap="round">
        <path d={`M${fem[0]} ${fem[1]} C${fem[0] + 60 * uu[0]} ${fem[1] + 60 * uu[1]} ${bootX - 180} 840 ${bootX + 4} 840`} stroke={INK} strokeWidth={26} />
        <path d={`M${fem[0]} ${fem[1]} C${fem[0] + 60 * uu[0]} ${fem[1] + 60 * uu[1]} ${bootX - 180} 840 ${bootX + 4} 840`} stroke="#2a2e33" strokeWidth={20} />
      </g>
      {micIn > 0 ? (
        <>
          <XlrFemale x={fem[0]} y={fem[1]} ang={-124} sc={0.75} />
          <HandMic x={mx} y={my} sc={1} />
        </>
      ) : null}
      <g filter="url(#sh-lift)">
        <XlrMale x={plugX} y={840} sc={1.3} cable={0} face={t < S4 + 4.9 ? 0.5 : 0} />
      </g>
      {fade(t, S4 + 0.3, S4 + 3.4, 0.25) > 0 ? (
        <rect x={190} y={774} width={432} height={132} rx={30} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={fade(t, S4 + 0.3, S4 + 3.4, 0.25)} />
      ) : null}
      <TagC cx={400} cy={712} s="캐논라인 = XLR" kind="yellow" sc={life(t, S4 + 1.0, S4 + 3.4)} />
      {boxIn > 0 ? (
        <g transform={`translate(${300 * (1 - boxIn)} 0)`} opacity={Math.min(1, boxIn * 2)}>
          <JackBox fx={760} y={840} w={280} h={300} latch={latch} />
          <CamLabel x={880} y={680} s="받는 쪽" cam={cam} size={30} />
          {latch > 0 ? <circle cx={753} cy={769} r={20 + 26 * tween(t, S4 + 5.55, 0.45, 0, 1)} fill="none" stroke={YEL} strokeWidth={6} opacity={1 - tween(t, S4 + 5.55, 0.45, 0, 1)} /> : null}
        </g>
      ) : null}
      <TagC cx={640} cy={1010} s="걸쇠가 딸깍" kind="yellow" sc={life(t, S4 + 5.7, S4 + 7.2)} />
      {inset > 0 ? (
        <g opacity={inset}>
          <line x1={430} y1={660} x2={plugX - 10} y2={820} stroke={INK} strokeWidth={3} strokeDasharray="8 7" />
          <g filter="url(#sh-lift)">
            <circle cx={320} cy={600} r={125} fill="#fff" stroke={INK} strokeWidth={4} />
          </g>
          <XlrFace cx={320} cy={600} r={92} glow={[bump(t, S4 + 3.75, 0.5), bump(t, S4 + 4.0, 0.5), bump(t, S4 + 4.25, 0.5)]} />
          <CamLabel x={470} y={520} s="핀 셋" cam={cam} size={30} anchor="start" />
        </g>
      ) : null}
      <TagC cx={430} cy={1190} s="= 마이크 선" kind="yellow" sc={life(t, S4 + 7.9, S5 + 0.2)} />
    </g>
  );

  // ── 그림 P: 연 두 선(s5) ──
  const Ppic = (
    <g>
      <CamLabel x={110} y={510} s="TS 55라인" cam={cam} op={nameOp(S5, S6)} size={32} anchor="start" />
      <OpenCable x0={110} x1={950} cy={610} h={150} open={tween(t, S5 + 1.0, 0.6, 0, 1)} wires={1} ring={fade(t, S5 + 3.35, S5 + 4.8, 0.25)} />
      <CamLabel x={110} y={728} s="둘레는 겉줄(차폐)" cam={cam} size={26} fill={LBL} anchor="start" w={700} op={tween(t, S5 + 1.8, 0.3, 0, 1)} />
      <TagC cx={800} cy={728} s="언밸런스" kind="yellow" sc={life(t, S5 + 8.9, S6 + 0.2)} />
      <CamLabel x={110} y={850} s="캐논라인" cam={cam} size={32} anchor="start" />
      <OpenCable x0={110} x1={950} cy={950} h={150} open={tween(t, S5 + 4.6, 0.6, 0, 1)} wires={2} phase={2 * Math.PI * tween(t, S5 + 5.8, 1.2, 0, 1, 'power1.inOut')} ring={fade(t, S5 + 6.2, S5 + 7.9, 0.25)} />
      <CamLabel x={110} y={1068} s="둘레는 겉줄(차폐)" cam={cam} size={26} fill={LBL} anchor="start" w={700} op={tween(t, S5 + 5.3, 0.3, 0, 1)} />
      <TagC cx={800} cy={1068} s="밸런스" kind="yellow" sc={life(t, S5 + 10.8, S6 + 0.2)} />
    </g>
  );

  // ── 그림 L: 긴 55라인(s6) ──
  const lineU = tween(t, S6 + 0.4, 1.5, 0, 1, 'power1.inOut');
  const pc = 470 + 126 * tween(t, S6 + 2.5, 3.0, 0, 1, 'power1.inOut'); // 고침 5: 물결은 플러그 뒤끝(684) 앞 676에서 멈춘다(플러그를 덮지 않게)
  const nzDrop = tween(t, S6 + 4.1, 0.4, 0, 1, 'power2.in');
  const grow = 1 + 0.75 * tween(t, S6 + 7.8, 0.8, 0, 1, 'power2.out');
  const lv = t < S6 + 5.5 ? 0 : t < S6 + 7.8 ? 0.35 : 0.35 + 0.6 * tween(t, S6 + 7.8, 0.8, 0, 1, 'power2.out');
  const pktOn = t >= S6 + 2.5;
  const PKT_END = 676;
  const pktX0 = PKT_END - 160 * grow;
  const pkt = (() => {
    // 마지막 자리(플러그 뒤끝 앞 PKT_END)에 닿은 뒤 키우면 왼쪽으로 커진다
    const atEnd = t >= S6 + 5.5;
    const x0 = atEnd ? pktX0 : pc - 80;
    const x1 = atEnd ? PKT_END : pc + 80;
    const a = 22 * (atEnd ? grow : 1);
    const lenW = (x1 - x0) / 2;
    let d = '';
    for (let x = x0; x <= x1 + 0.1; x += 3) d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + (830 - a * Math.sin((2 * Math.PI * (x - x0)) / lenW)).toFixed(1);
    const cx = (x0 + x1) / 2 + lenW / 4;
    return {d, cx, cy: 830 - a, a};
  })();
  const Lpic = (
    <g>
      <CamLabel x={110} y={460} s="무대에서 받는 쪽까지 55라인(TS) 하나" cam={cam} op={nameOp(S6, S7)} size={28} fill={LBL} anchor="start" w={700} />
      <g transform="translate(90 720) scale(0.75) translate(-90 -720)">
        <Keyboard x={90} y={720} floor={900} />
      </g>
      <CamLabel x={203} y={690} s="건반" cam={cam} size={30} />
      <Draw d="M315 746 C360 746 350 830 390 830 L664 830" u={lineU} />
      {lineU > 0.97 ? <Plug55 x={792 - 30 * (1 - tween(t, S6 + 1.85, 0.25, 0, 1, 'power2.out'))} y={830} sc={0.35} cable={0} /> : null}
      <JackBox fx={780} y={830} w={190} h={240} xlr={0} />
      <Meter x={900} top={745} bot={925} lv={lv} />
      <CamLabel x={875} y={700} s="받는 쪽" cam={cam} size={30} />
      <CamLabel x={875} y={1000} s="입력" cam={cam} size={26} fill={LBL} w={700} />
      <CamLabel x={875} y={1034} s="무대 박스 · 믹서" cam={cam} size={26} fill={LBL} w={700} />
      {pktOn ? (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={pkt.d} stroke={INK} strokeWidth={14} />
          <path d={pkt.d} stroke={GRN} strokeWidth={9} />
        </g>
      ) : null}
      {nzDrop > 0 ? <SpikeMark x={t < S6 + 4.5 ? 585 : pkt.cx} y={(t < S6 + 4.5 ? 808 : pkt.cy) - 150 * (1 - nzDrop)} d={1} h={40 * (t >= S6 + 5.5 ? grow : 1)} /> : null}
      <TagC cx={600} cy={960} s="잡음도 같이 커져요" kind="red" sc={life(t, S6 + 8.7, S7 + 0.2)} />
    </g>
  );

  // ── 그림 C: 두 줄 견주기(s7~s11, 공용 TwoLine) ──
  const flow = 60 * clamp01((t - (S7 + 2.2)) / 1.8) * 1.8;
  const reach = tween(t, S7 + 2.2, 1.6, 0, 1, 'power1.inOut');
  const loSign = Math.cos(Math.PI * tween(t, S7 + 5.3, 0.6, 0, 1, 'power2.inOut'));
  const recvOn = tween(t, S8 + 0.2, 0.4, 0, 1);
  // 받는 쪽 안의 두 줄: s8에 나타나 다시 뒤집고 합친다 → s9 처음에 지웠다가 → s10에 다시 나타나 같은 순서
  const recvShow = t < S9 ? tween(t, S8 + 0.6, 0.4, 0, 1) : t < S10 ? tween(t, S9, 0.45, 1, 0) : tween(t, S10 + 0.2, 0.4, 0, 1);
  const recvFlip = t < S9 + 0.5 ? tween(t, S8 + 2.7, 0.6, 0, 1, 'power2.inOut') : tween(t, S10 + 2.2, 0.6, 0, 1, 'power2.inOut');
  const merge = t < S9 + 0.5 ? tween(t, S8 + 5.6, 1.0, 0, 1, 'power2.inOut') : tween(t, S10 + 6.6, 0.8, 0, 1, 'power2.inOut');
  const SPX1 = 705; // 고침 5: 받는 쪽 안 톱니 자리. 800이면 뒤집힌 아래 톱니가 「마이크 입력」 글자(x 730~870)를 가린다
  const spX = 445 + (SPX1 - 445) * tween(t, S10 + 0.3, 0.7, 0, 1, 'power2.inOut');
  const spikes: Spike[] = t >= S9 + 3.6 ? [{x: spX, up: 1, lo: 1, drop: tween(t, S9 + 3.6, 0.5, 0, 1, 'power2.in'), h: 50}] : [];
  const twistOp = Math.max(fade(t, S9 + 1.6, S9 + 4.8, 0.3), fade(t, S11 + 4.6, S12, 0.3));
  const twistRot = t < S11 ? tween(t, S9 + 2.0, 0.9, 0, 1, 'power1.inOut') : tween(t, S11 + 4.8, 0.9, 0, 1, 'power1.inOut');
  const bead = t >= S11 + 6.0 && t < S11 + 7.7 ? tween(t, S11 + 6.0, 1.6, 0, 1, 'power1.inOut') : null;
  const Cpic = (
    <g>
      <CamLabel x={110} y={460} s="캐논라인 두 줄" cam={cam} op={nameOp(S7, S12)} size={28} fill={LBL} anchor="start" w={700} />
      <TwoLine
        reach={reach}
        flow={flow}
        loSign={loSign}
        recvOn={recvOn}
        recvShow={recvShow}
        recvFlip={recvFlip}
        merge={merge}
        spikes={spikes}
        resid={t >= S10 + 7.4 ? tween(t, S10 + 7.4, 0.3, 0, 1) : 0}
        twist={[twistOp, twistRot]}
        bead={bead}
        recvRing={fade(t, S11 + 0.4, S11 + 3.9, 0.3)}
        laneRing={{lo: fade(t, S7 + 5.0, S7 + 6.8, 0.25)}}
        sendIcon={<g transform="rotate(34 165 650)"><HandMic x={165} y={650} sc={0.8} /></g>}
        cam={cam}
      />
      {t >= S11 + 2.3 ? <CamLabel x={800} y={884} s="무대 박스 · 믹서" cam={cam} size={24} fill={LBL} w={700} op={tween(t, S11 + 2.3, 0.3, 0, 1)} /> : null}
      {fade(t, S10 + 9.3, S11, 0.25) > 0 ? <circle cx={SPX1} cy={TWO_LINE.mid - 68 * Math.sin((2 * Math.PI * (SPX1 - flow)) / 150) - 4} r={30} fill="none" stroke={YEL} strokeWidth={6} strokeDasharray="10 7" opacity={fade(t, S10 + 9.3, S11, 0.25)} /> : null}
      <TagC cx={380} cy={975} s="위아래 뒤집힘" sc={life(t, S7 + 5.9, S8)} />
      <TagC cx={800} cy={1000} s="한 번 더 뒤집기" sc={life(t, S8 + 3.2, S8 + 5.5)} />
      <TagC cx={760} cy={1000} s="같은 방향 → 두 배로" kind="green" sc={life(t, S8 + 6.9, S9)} />
      <TagC cx={445} cy={975} s="두 줄에 똑같이" kind="red" sc={life(t, S9 + 4.3, S10)} />
      <TagC cx={760} cy={1000} s="소리도 잡음도 통째로" sc={life(t, S10 + 4.7, S10 + 6.4)} />
      <TagC cx={800} cy={1000} s="지우는 곳" kind="green" sc={life(t, S11 + 1.6, S11 + 3.9)} />
      <TagC cx={445} cy={1080} s="캐논라인: 꼬인 두 줄에 실어 보내요" sc={life(t, S11 + 4.2, S12 + 0.2)} />
    </g>
  );

  // ── 그림 R: 무대에서 받는 쪽까지(s12) ──
  const longU = tween(t, S12 + 0.5, 2.0, 0, 1, 'power1.inOut');
  const tipX = t < S12 + 8.0 ? 300 + (832 - 300) * longU : tween(t, S12 + 8.0, 0.9, 832, 395, 'power2.inOut');
  const mag = fade(t, S12 + 3.8, S12 + 7.9, 0.3);
  const slot = tween(t, S12 + 8.7, 0.3, 0, 1);
  const xOn = tween(t, S12 + 9.6, 0.3, 0, 1);
  const xf = tween(t, S12 + 9.9, 1.0, 723, 832, 'power2.in');
  const xLatch = tween(t, S12 + 10.85, 0.12, 0, 1);
  const diIn = t >= S12 + 13.9 ? pop(t, S12 + 13.9) : 0;
  const Rpic = (
    <g>
      <CamLabel x={110} y={460} s="무대에서 방송실 쪽으로 가는 선" cam={cam} op={nameOp(S12, S13)} size={28} fill={LBL} anchor="start" w={700} />
      <g transform="translate(70 690) scale(0.6) translate(-70 -690)">
        <Keyboard x={70} y={690} floor={890} />
      </g>
      <CamLabel x={160} y={670} s="건반" cam={cam} size={30} />
      {/* 55라인: 건반 → 플러그(길게 → 짧게) */}
      {longU > 0 ? (
        <>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M250 711 C280 711 250 830 280 830 L${Math.max(281, tipX - 131)} 830`} stroke={INK} strokeWidth={14} />
            <path d={`M250 711 C280 711 250 830 280 830 L${Math.max(281, tipX - 131)} 830`} stroke="#2a2e33" strokeWidth={8} />
          </g>
          <Plug55 x={tipX} y={830} sc={0.35} cable={0} />
        </>
      ) : null}
      {/* 빈 자리(무엇이 들어갈 자리) → DI 박스 */}
      {slot > 0 && diIn <= 0 ? <rect x={380} y={784} width={150} height={92} rx={12} fill="none" stroke="#9aa1a9" strokeWidth={4} strokeDasharray="12 9" opacity={slot} /> : null}
      {/* 캐논라인: 빈 자리 → 받는 쪽 */}
      {xOn > 0 ? (
        <g opacity={xOn}>
          <g fill="none" strokeLinecap="round">
            <path d={`M536 830 L${xf - 186} 830`} stroke={INK} strokeWidth={16} />
            <path d={`M536 830 L${xf - 186} 830`} stroke="#2a2e33" strokeWidth={10} />
          </g>
          <XlrMale x={xf} y={830} sc={0.5} cable={0} face={0} />
        </g>
      ) : null}
      {diIn > 0 ? (
        <g transform={`translate(455 830) scale(${diIn}) translate(-455 -830)`}>
          <DiBox x={380} y={784} />
        </g>
      ) : null}
      <JackBox fx={820} y={830} w={170} h={240} latch={xLatch} xlr={tween(t, S12 + 9.2, 0.35, 0, 1)} />
      <CamLabel x={895} y={700} s="받는 쪽" cam={cam} size={30} />
      <CamLabel x={895} y={1000} s="무대 박스 · 믹서" cam={cam} size={24} fill={LBL} w={700} />
      {t >= S12 + 14.7 ? <Check x={890} y={1060} r={30} sc={pop(t, S12 + 14.7)} /> : null}
      {mag > 0 ? (
        <g opacity={mag}>
          <line x1={800} y1={850} x2={720} y2={912} stroke={INK} strokeWidth={3} strokeDasharray="8 7" />
          <defs>
            <clipPath id="e22-mag">
              <circle cx={700} cy={1060} r={146} />
            </clipPath>
          </defs>
          <g filter="url(#sh-lift)">
            <circle cx={700} cy={1060} r={150} fill="#fff" stroke={INK} strokeWidth={4} />
          </g>
          <g clipPath="url(#e22-mag)">
            <Plug55 x={810} y={1060} sc={1.25} cable={100} bandRing={fade(t, S12 + 5.3, S12 + 7.9, 0.25)} ringC={RED} />
          </g>
          <circle cx={700} cy={1060} r={150} fill="none" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      {life(t, S12 + 5.7, S12 + 7.9) > 0 ? <Tag x={96} y={1032} s="검은 줄 1개 = TS 55라인" kind="red" size={30} sc={life(t, S12 + 5.7, S12 + 7.9)} /> : null}
      <TagC cx={455} cy={960} s="짧게" kind="yellow" sc={life(t, S12 + 8.6, S12 + 9.9)} />
      <TagC cx={680} cy={960} s="긴 길은 캐논라인" kind="green" sc={life(t, S12 + 11.0, S12 + 13.7)} />
      <TagC cx={455} cy={960} s="DI 박스" kind="yellow" sc={life(t, S12 + 14.3, S13 + 0.2)} />
    </g>
  );

  // ── 그림 S 작게(s13) + 번호 셋 ──
  const S13pic = (
    <g>
      <g transform={`translate(${540 * (1 - 0.62)} ${420 * (1 - 0.62)}) scale(0.62)`}>
        <g filter="url(#sh-lift)">
          <Plug55 x={300} y={560} sc={1.55} ang={-90} cable={110} />
        </g>
        <g filter="url(#sh-lift)">
          <XlrMale x={760} y={600} sc={1.3} ang={-90} cable={170} face={0.5} />
        </g>
        <NameChip cx={300} cy={1190} s="55라인" />
        <NameChip cx={760} cy={1190} s="캐논라인" />
      </g>
      <Row y={1000} n={1} s="TS 55라인은 짧게" sc={t >= S13 + 1.0 ? pop(t, S13 + 1.0) : 0} />
      <Row y={1100} n={2} s="길게는 캐논라인" sc={t >= S13 + 2.6 ? pop(t, S13 + 2.6) : 0} />
      <Row y={1200} n={3} s="오는 길 잡음은 받는 쪽이 거의 지워요" sc={t >= S13 + 5.9 ? pop(t, S13 + 5.9) : 0} />
    </g>
  );

  // ── 퀴즈 하나(s14, 공용 QuizBoard). 두 카드는 같은 모양 · 같은 움직임 ──
  const flat = (cx: number) => <path d={`M${cx - 140} ${QUIZ.artY + 30} H${cx + 140}`} stroke={INK} strokeWidth={10} strokeLinecap="round" fill="none" />;
  // B 카드 그림: 두 줄이 따로 간다(위는 바로, 아래는 뒤집힌 물결). A 카드 그림: 곧은 줄(서로 지워짐). 두 그림은 같은 먹색 · 같은 굵기
  const pairArt = (cx: number) => {
    const w = (sign: number, y0: number) => {
      let d = '';
      for (let x = cx - 140; x <= cx + 140.1; x += 4) d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + (y0 - sign * 26 * Math.sin((2 * Math.PI * (x - cx + 140)) / 140)).toFixed(1);
      return <path d={d} stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
    };
    return (
      <g>
        {w(1, QUIZ.artY - 6)}
        {w(-1, QUIZ.artY + 66)}
      </g>
    );
  };
  const cA = QUIZ.cards[0] + QUIZ.w / 2, cB = QUIZ.cards[1] + QUIZ.w / 2;
  // 고침 7(2026-12-16 검수): 묻는 것은 「믹서에 닿기 전, 선 안에서 두 줄의 소리가 서로 지워지나」. 정답은 영상 어디에도 없다
  // s14 낱말 시각(고침 7): 이제0 캐논1.6 라인으로1.92 같은3.68 두4.64 싣고,5.2 한5.84 위아래를6.48 뒤집어서7.12 보내요.7.68-8.4 그럼8.48 믹서에8.96 전,9.8 선10.4 안에서10.64 지워질까요?12.64-13.84 에이,13.92 비,17.04 골라20.4 보세요.20.56-21.2
  const timer = t < S14 + 20.85 ? null : t < S14Q ? 1 : 1 - clamp01((t - S14Q) / 3);
  // 앞 그림(퀴즈 판 안): 「뒤집어서 보내요」까지만 두 줄 물결을 보이고, 「그럼」부터는 선 구간을 회색 판과 「?」로 덮는다(선 안의 모습 = 답이라). 받는 쪽은 비어 있고 합치는 그림은 없다
  const qfOp = Math.min(tween(t, S14 + 1.8, 0.4, 0, 1), 1 - tween(t, S14 + 13.85, 0.35, 0, 1));
  const qCover = tween(t, S14 + 8.7, 0.35, 0, 1);
  const qRecv = fade(t, S14 + 9.15, S14 + 10.5, 0.25);
  const qLane = fade(t, S14 + 10.6, S14 + 13.9, 0.25);
  const qFig =
    qfOp > 0 ? (
      <g opacity={qfOp} transform="translate(0 90)">
        <TwoLine
          reach={tween(t, S14 + 1.8, 1.0, 0, 1, 'power1.inOut')}
          flow={150 * clamp01((t - (S14 + 1.8)) / 7.0)}
          loSign={Math.cos(Math.PI * tween(t, S14 + 7.3, 0.6, 0, 1, 'power2.inOut'))}
          recvOn={1}
          recvShow={0}
          recvFlip={0}
          merge={0}
          labels={qCover > 0 ? {recv: '받는 쪽(믹서)', up: '', lo: ''} : {recv: '받는 쪽(믹서)'}}
          sendIcon={<g transform="rotate(34 165 650)"><HandMic x={165} y={650} sc={0.8} /></g>}
        />
        {/* 줄 짚기: 공용 laneRing은 줄 이름 글자에 닿아서 칸 안쪽으로 줄여 따로 그린다(고침 7 다듬기) */}
        {[[640, fade(t, S14 + 4.6, S14 + 5.95, 0.2)], [840, fade(t, S14 + 4.6, S14 + 8.4, 0.2)]].map(([cy, op]) =>
          op > 0 ? <rect key={cy} x={246} y={cy - 58} width={398} height={116} rx={28} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={op} /> : null,
        )}
        {qCover > 0 ? (
          <g opacity={qCover}>
            <rect x={252} y={576} width={386} height={330} rx={28} fill="#e3e5e2" stroke="#c9ccc8" strokeWidth={3} />
            <text x={445} y={795} textAnchor="middle" fontSize={150} fontWeight={900} fill={INK}>?</text>
          </g>
        ) : null}
        {qRecv > 0 ? <rect x={664} y={556} width={272} height={368} rx={26} fill="none" stroke={YEL} strokeWidth={9} strokeDasharray="20 13" opacity={qRecv} /> : null}
        {qLane > 0 ? <rect x={240} y={526} width={410} height={400} rx={34} fill="none" stroke={YEL} strokeWidth={9} strokeDasharray="20 13" opacity={qLane} /> : null}
        <TagC cx={445} cy={975} s="선 안에서?" kind="yellow" sc={life(t, S14 + 10.75, S14 + 13.9)} />
      </g>
    ) : null;
  const Qpic = (
    <g>
      <QuizBoard
        question={['믹서에 닿기 전, 선 안에서', '두 줄의 소리는 서로 지워질까요?']}
        opts={[
          {key: 'A', text: '선 안에서\n서로\n지워진다', art: flat(cA)},
          {key: 'B', text: '선 안에서\n서로\n지워지지 않는다', art: pairArt(cB)},
        ]}
        read={[bump(t, S14 + 14.15, 0.7), bump(t, S14 + 17.25, 0.7)]}
        timer={timer}
        qOp={tween(t, S14 + 0.55, 0.4, 0, 1)}
        cardsIn={tween(t, S14 + 13.85, 0.45, 0, 1, 'power2.out')}
      />
      {qFig}
    </g>
  );

  // ── 그림 사이 넘어가기: 앞 그림은 커지며 옅어지고 새 그림은 작은 데서 커지며 짙어진다(0.5초). 퀴즈로는 먹색 띠가 쓸고 간다 ──
  const figs: [number, React.ReactNode][] = [
    [S1, Spic],
    [S3, Zpic],
    [S4, Xpic],
    [S5, Ppic],
    [S6, Lpic],
    [S7, Cpic],
    [S12, Rpic],
    [S13, S13pic],
    [S14 + 0.35, Qpic],
  ];
  const layers = figs.map(([a, node], i) => {
    const b = i + 1 < figs.length ? figs[i + 1][0] : Infinity;
    const isQ = i === figs.length - 1;
    const cut = i === figs.length - 2; // 퀴즈 앞은 띠가 덮는 동안 바로 바꾼다
    if (t < a - (isQ ? 0 : 0) || t >= b + (cut ? 0 : 0.5)) return null;
    const uin = i === 0 || isQ ? 1 : tween(t, a, 0.5, 0, 1, 'power2.out');
    const uout = cut ? 0 : tween(t, b, 0.5, 0, 1, 'power2.in');
    const k = (0.94 + 0.06 * uin) * (1 + 0.06 * uout);
    return (
      <g key={i} opacity={uin * (1 - uout)} transform={`translate(${540 * (1 - k)} ${840 * (1 - k)}) scale(${k})`}>
        {node}
      </g>
    );
  });
  const band = tween(t, S14 - 0.05, 0.8, -1500, 1600, 'power1.inOut');

  // ── 제목 ──
  const lab: [number, string, string][] = [
    [S1, '선 이름 · 밸런스', YEL],
    [S6, '언밸런스를 길게 끌면', RED],
    [S7, '선 이름 · 밸런스', YEL],
    [S12, '주일 아침 선 깔기', YEL],
    [S13, '정리', YEL],
    [S14 + 0.35, '퀴즈', YEL],
  ];
  const [, labNow] = pick(t, lab.map(([a, s, c]) => [a, [s, c]] as [number, [string, string]]));
  const done = t >= S13 + 7.0 && t < S14 + 0.35 ? pop(t, S13 + 7.0) : 0;
  const panelOut = tween(t, S15, 0.4, 0, 1, 'power2.in');
  const titleOp = 1 - tween(t, S15 + 0.3, 0.4, 0, 1);
  const endIn = tween(t, S15 + 0.4, 0.5, 0, 1, 'power2.out');

  // ── 자막: 기획서 그대로 ──
  const caps: [number, React.ReactNode][] = [
    [S1, cap(<><M>55라인</M>과 캐논라인,</>, <>뭐가 <M>다를까요?</M></>)],
    [S1 + 3.45, cap('선을 길게 끌면', <>한쪽에만 <M>잡음</M>이 크게 남아요</>)],
    [S2, cap(<>여기서 <M>라인</M>은</>, '선을 부르는 현장 말이에요')],
    [S3, cap(<>55라인은 지름 <M>6.35mm</M></>, '(¼인치) 플러그가 달린 선')],
    [S3 + 4.7, cap(<>검은 줄이 <M>하나</M>면 TS</>, '팁 · 슬리브 두 마디')],
    [S3 + 7.6, cap(<>검은 줄이 <M>둘</M>이면 TRS</>, '사이에 링이 하나 더')],
    [S3 + 9.6, cap(<>TRS는 <M>헤드폰</M>이나</>, '뒤에 나올 밸런스 연결에')],
    [S4, cap('캐논라인은', <><M>XLR</M> 단자가 달린 선</>)],
    [S4 + 3.6, cap(<>핀이 <M>세 개</M>,</>, '꽂으면 걸쇠가 딸깍')],
    [S4 + 7.4, cap(<><M>마이크 선</M>이</>, '바로 이 선이에요')],
    [S5, cap('두 선의 속을 열면', <>TS 55라인: 소리 줄 <M>하나</M></>)],
    [S5 + 4.6, cap(<>캐논라인: 꼬인 소리 줄 <M>둘</M></>)],
    [S5 + 8.0, cap(<>TS 55라인은 <M>언밸런스</M>,</>, <>캐논라인은 <M>밸런스</M></>)],
    [S6, cap('TS 55라인을', <><M>길게</M> 끌면</>)],
    [S6 + 2.85, cap('선을 지나는 동안 끼어든', <><M>잡음</M>이 소리에 그대로 붙어요</>)],
    [S6 + 6.8, cap('받는 쪽에서 소리를 키우면', <>잡음도 <M>같이</M> 커져요</>)],
    [S7, cap('밸런스로 보내는 쪽은', <>같은 소리를 <M>두 줄</M>에</>)],
    [S7 + 4.3, cap('보통 한 줄은 위아래를', <><M>뒤집어서</M> 보내요</>)],
    [S8, cap('받는 쪽은 뒤집힌 줄을', <>한 번 더 <M>뒤집어서</M> 더해요</>)],
    [S8 + 4.2, cap('두 줄의 소리가 같은 방향,', <M>오히려 커져요</M>)],
    [S9, cap('오는 길에 끼어든 잡음은', <>두 줄에 <M>거의 똑같이</M></>)],
    [S10, cap('받는 쪽이 아래 줄을 다시 뒤집으면', <>소리와 잡음이 <M>통째로</M> 뒤집혀요</>)],
    [S10 + 6.0, cap('받는 쪽이 더하면 소리는 커지고,', <>잡음끼리는 <M>거의</M> 지워져요</>)],
    [S11, cap('잡음을 지우는 것은', <>받는 쪽 <M>마이크 입력</M></>)],
    [S11 + 3.9, cap('캐논라인은 꼬인 두 줄에', <>소리를 실어 <M>받는 쪽까지</M> 보내요</>)],
    [S12, cap(<>방송실 쪽으로 <M>길게</M> 가는 선은</>, '끝을 보세요')],
    [S12 + 4.9, cap('검은 줄 하나인 55라인이', <>길게 가 있으면 <M>짧게</M></>)],
    [S12 + 9.2, cap('긴 길은', <><M>캐논라인</M>으로 보내요</>)],
    [S12 + 11.5, cap('건반 · 기타의 55라인은', <><M>DI 박스</M>를 거쳐 캐논라인으로</>)],
    [S13, cap('길게 보낼 소리는', <><M>캐논라인</M>에 실어요</>)],
    [S13 + 5.1, cap('오는 길의 잡음은', <>받는 쪽에서 <M>거의</M> 지워져요</>)],
    [S14, cap(<>이제 <M>퀴즈</M>예요</>)],
    [S14 + 1.75, cap('캐논라인으로 보낼 때는 보통', <>같은 소리를 <M>두 줄</M>에 싣고,</>)],
    [S14 + 5.95, cap('한 줄은 위아래를', <><M>뒤집어서</M> 보내요</>)],
    [S14 + 8.6, cap('그럼 믹서에 닿기 전, 선 안에서', <>두 줄의 소리는 서로 <M>지워질까요?</M></>)],
    [S14 + 14.05, cap('A 선 안에서 서로 지워진다', 'B 선 안에서 서로 지워지지 않는다')],
    [S14 + 20.5, cap('A일까요, B일까요?', <><M>3초</M> 동안 골라 보세요</>)],
    [S15, cap('퀴즈의 답을', <><M>댓글</M>로 남겨 주세요</>)],
  ];
  const [capAt, capNode] = pick(t, caps);

  return (
    <div className="ep aa e22" ref={scope}>
      <Defs icons={ICONS} />

      <div id="title" style={{opacity: titleOp}}>
        <div className="lab">
          <span id="tdot" style={{background: labNow ? labNow[1] : YEL}} />
          {labNow ? labNow[0] : ''}
        </div>
        <div className="q">
          55라인, 캐논라인 <span className="u">뭐가</span> 달라요?
          {done > 0 ? (
            <svg className="done" viewBox="-30 -30 60 60" style={{transform: `scale(${done})`}}>
              <circle r={26} fill={YEL} />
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
                </svg>
              </div>
            </div>
            {band > -1500 && band < 1600 ? <div className="band" style={{transform: `translateX(${band}px) skewX(-12deg)`}} /> : null}
          </div>
        </div>
      ) : null}

      {/* 끝 화면: 답 칸 하나(어느 글자도 켜지지 않는다) + 노란 줄 + 계정 이름(뮤 없음, 사이트 주소 없음) */}
      {endIn > 0 ? (
        <div className="end" style={{opacity: endIn, transform: `translateY(${(1 - endIn) * 30}px)`}}>
          <svg className="layer" width={1080} height={1920} viewBox="0 0 1080 1920">
            <AnswerSlots n={1} y={720} ins={[t >= S15 + 1.1 ? pop(t, S15 + 1.1) : 0]} noteOp={tween(t, S15 + 3.9, 0.3, 0, 1)} />
          </svg>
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
      {SFX.map(([nm, sc0, at, vol], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${nm}.mp3`)} from={scenes[sc0].from + Math.round(at * fps)} volume={vol} />
      ))}
    </div>
  );
};
