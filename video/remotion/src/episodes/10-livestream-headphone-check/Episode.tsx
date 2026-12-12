import {Audio} from '@remotion/media';
import gsap from 'gsap';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {Church3D} from './Church3D';
import {inAny, lerpRect, pop, RED, type Rect, YEL, Zone} from './Draw';
import './episode.css';
import {camAt, earZone, mixerZone, Overlay3D, PhoneCheck, PicFader, PicSend, PicTail, Stripes} from './Pics';

// 10 왜 온라인은 작고 밋밋할까요? 기획서·스토리보드: video/episodes/10-livestream-headphone-check/ (고침 3, 2026-12-13)
// 흰 판 안은 3D 예배당 하나(Church3D.tsx)와 2D 그림 셋(Pics.tsx)이다. 3D끼리는 카메라가 옮겨 가고(camAt), 2D는 3D의 그 자리(믹서, 귀)가
// 노란 점선으로 둘린 뒤 0.6초에 판 크기의 창으로 커졌다가 그 자리로 줄어든다. 창 밖의 3D(와 그 위 2D)는 같은 비율로 커지며 옅어진다.
// 3D는 SVG 안에 못 넣으므로 판 자리의 HTML 층으로 두고, 창이 열리는 동안 위 SVG와 같은 변환(CSS transform)을 준다.
// 층 순서: 흰 판 → 3D → SVG(3D 위 2D, 창, 노란 테두리). 모든 모습은 시각 t의 식이다(타임라인을 쓰지 않는다)

const A = 'episodes/10-livestream-headphone-check/assets/';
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
  // 끝 화면 + 댓글을 청하는 말. 말이 끝난 뒤 0.8초쯤 더 계정 이름을 보여 준다
  {id: 's10', voice: A + 'voice/s10.mp3', length: 3.8},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]. 기획서 「효과음 10개」
const SFX: [string, number, number][] = [
  ['pop', 0, 0],
  ['whoosh', 1, 0],
  ['pop', 2, 6.7],
  ['click', 3, 2.6],
  ['whoosh', 4, 0],
  ['click', 5, 7.3],
  ['whoosh', 6, 0],
  ['click', 6, 3.6],
  ['click', 7, 1.5],
  ['ding', 8, 3.4],
];

const PANEL: Rect = [30, 390, 1020, 900];
const ZOOM = 0.6;
const ease = gsap.parseEase('power2.inOut');
const smooth = (a: number, b: number, u: number) => {
  const x = Math.min(1, Math.max(0, (u - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
type Pic2 = 'fader' | 'tail' | 'send';
function pick<T>(t: number, list: [number, T][]): [number, T] {
  let cur = list[0];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}
const inset = (r: Rect, rad: number) => `inset(${r[1]}px ${1080 - r[0] - r[2]}px ${1920 - r[1] - r[3]}px ${r[0]}px round ${rad}px)`;

/** 판 안 그림(3D + 2D 창). 커버도 쓴다 */
export const Board: React.FC<{t: number; S: number[]}> = ({t, S}) => {
  const [, , , s4, s5, , s7, s8, s9] = S;
  const MZ = mixerZone();
  const EZ = earZone();
  const ZOOMS: {at: number; pic: Pic2; zone: Rect; dir: 1 | -1}[] = [
    {at: s4, pic: 'fader', zone: MZ, dir: 1},
    {at: s5, pic: 'fader', zone: MZ, dir: -1},
    {at: s5 + 2.4, pic: 'tail', zone: EZ, dir: 1},
    {at: s7, pic: 'tail', zone: EZ, dir: -1},
    {at: s8, pic: 'send', zone: MZ, dir: 1},
    {at: s9, pic: 'send', zone: MZ, dir: -1},
  ];
  let cur: Pic2 | null = null;
  let zoom: (typeof ZOOMS)[number] | null = null;
  for (const z of ZOOMS) {
    if (t >= z.at + ZOOM) cur = z.dir > 0 ? z.pic : null;
    else if (t >= z.at) zoom = z;
  }
  // 커질 자리를 0.45초 먼저 두르고, 줄어든 뒤 0.35초에 걷는다
  const lead = ZOOMS.find((z) => z.dir > 0 && t >= z.at - 0.45 && t < z.at);
  const tail = ZOOMS.find((z) => z.dir < 0 && t >= z.at + ZOOM && t < z.at + ZOOM + 0.35);
  const draw = (p: Pic2) => (p === 'fader' ? <PicFader t={t} S={S} /> : p === 'tail' ? <PicTail t={t} S={S} /> : <PicSend t={t} S={S} />);

  const cam = camAt(t, S);
  const hp = t < s7 + 2.55 ? null : tween(t, s7 + 2.55, 0.5, 450, 0, 'bounce.out');
  const three = (style: React.CSSProperties, op: number) => (
    <div className="three" style={{clipPath: inset(PANEL, 40), opacity: op}}>
      <div className="three-in" style={style}>
        <Church3D cam={cam} hp={hp} />
      </div>
    </div>
  );
  const svg = (body: React.ReactNode) => (
    <svg className="pic" width={1080} height={1920} viewBox="0 0 1080 1920">
      <Stripes />
      <clipPath id="e10-panel">
        <rect x={PANEL[0]} y={PANEL[1]} width={PANEL[2]} height={PANEL[3]} rx={40} />
      </clipPath>
      <g clipPath="url(#e10-panel)">{body}</g>
    </svg>
  );

  if (zoom) {
    const p = ease(Math.min(1, (t - zoom.at) / ZOOM));
    const u = zoom.dir > 0 ? p : 1 - p;
    const z = zoom.zone;
    const R = lerpRect(z, PANEL, u);
    const rc = [R[0] + R[2] / 2, R[1] + R[3] / 2];
    const zc = [z[0] + z[2] / 2, z[1] + z[3] / 2];
    const pc = [PANEL[0] + PANEL[2] / 2, PANEL[1] + PANEL[3] / 2];
    const k = Math.sqrt((R[2] / z[2]) * (R[3] / z[3]));
    const kx = Math.max(R[2] / PANEL[2], R[3] / PANEL[3]);
    const aOp = 1 - smooth(0.1, 0.7, u);
    const xOp = smooth(0.1, 0.4, u);
    const outer = `translate(${rc[0]} ${rc[1]}) scale(${k}) translate(${-zc[0]} ${-zc[1]})`;
    return (
      <>
        {aOp > 0 ? three({transform: `translate(${rc[0]}px, ${rc[1]}px) scale(${k}) translate(${-zc[0]}px, ${-zc[1]}px)`}, aOp) : null}
        {svg(
          <>
            {aOp > 0 ? (
              <g opacity={aOp} transform={outer}>
                <Overlay3D t={t} S={S} cam={cam} />
              </g>
            ) : null}
            <clipPath id="e10-portal">
              <rect x={R[0]} y={R[1]} width={R[2]} height={R[3]} rx={26} />
            </clipPath>
            <g clipPath="url(#e10-portal)">
              <rect x={R[0]} y={R[1]} width={R[2]} height={R[3]} fill="#fff" opacity={smooth(0, 0.3, u)} />
              <g opacity={xOp} transform={`translate(${rc[0]} ${rc[1]}) scale(${kx}) translate(${-pc[0]} ${-pc[1]})`}>
                {draw(zoom.pic)}
              </g>
            </g>
            <Zone r={R} op={u > 0.85 ? (1 - u) / 0.15 : 1} />
          </>,
        )}
      </>
    );
  }
  if (cur) return svg(draw(cur));
  return (
    <>
      {three({}, 1)}
      {svg(
        <>
          <Overlay3D t={t} S={S} cam={cam} />
          <PhoneCheck t={t} S={S} />
          {lead ? <Zone r={lead.zone} op={tween(t, lead.at - 0.45, 0.2, 0, 1)} /> : null}
          {tail ? <Zone r={tail.zone} op={tween(t, tail.at + ZOOM, 0.35, 1, 0)} /> : null}
        </>,
      )}
    </>
  );
};

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const S = scenes.map((s) => s.from / fps);
  const [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10] = S;

  const problem = inAny(t, [[s1 + 4.9, s2], [s4 + 6.0, s5], [s5 + 4.2, s6 + 7.4]]);
  const end = t >= s10;
  const panelOp = tween(t, s10, 0.3, 1, 0);

  const [captionAt, caption] = pick<React.ReactNode>(t, [
    [0, <><span>현장은 <mark>꽉 차게</mark> 들리는데</span><span>온라인은 왜 작고 밋밋할까요?</span></>],
    [s1 + 4.9, <><span>현장은 꽉 차게 들리는데</span><span>온라인은 왜 <mark>작고 밋밋</mark>할까요?</span></>],
    [s2, <><span>현장의 귀에는</span><span><mark>메인 스피커</mark> 소리에</span></>],
    [s2 + 2.9, <><span>무대에서 바로 오는</span><span><mark>생소리</mark>와</span></>],
    [s2 + 4.75, <><span>벽에 부딪혀 돌아온</span><span><mark>반사</mark>가 더해져요</span></>],
    [s3, <><span>온라인에는</span><span><mark>믹서에서 나온 소리</mark>만</span></>],
    [s3 + 3.2, <><span>이렇게 내보내는 소리를</span><span><mark>송출</mark>이라고 해요</span></>],
    [s4, <><span>무대에서 이미 큰</span><span><mark>드럼</mark>과 <mark>기타</mark>는</span></>],
    [s4 + 2.3, <><span>메인에</span><span><mark>적게</mark> 넣어요</span></>],
    [s4 + 4.45, <><span>생소리가 없는 송출에서는</span><span><mark>작게</mark> 들려요</span></>],
    [s5, <><span>벽에 부딪혀 돌아오는</span><span><mark>울림</mark>도</span></>],
    [s5 + 1.9, <><span>송출에는</span><span>울림이 <mark>없어요</mark></span></>],
    [s5 + 3.7, <><span>같은 노래도</span><span><mark>밋밋</mark>하게 들려요</span></>],
    [s6, <><span><mark>리버브</mark>는</span><span>울림을 더하는 이펙트</span></>],
    [s6 + 1.85, <><span><mark>딜레이</mark>는</span><span>메아리를 더하는 이펙트</span></>],
    [s6 + 4.8, <><span>공간을 만들어 주는</span><span><mark>공간계</mark> 이펙트</span></>],
    [s6 + 6.7, <><span>쓰고 있다면 송출 쪽은</span><span><mark>더 높여야</mark> 할 수 있어요</span></>],
    [s7, <><span>송출은</span><span><mark>방송실 스피커</mark>가 아니라</span></>],
    [s7 + 2.8, <><span><mark>헤드폰</mark>으로</span><span>따로 들어 보세요</span></>],
    [s8, <><span>작거나 밋밋하면</span><span><mark>송출 쪽에만</mark> 채워요</span></>],
    [s8 + 4.2, <><span>메인 스피커 소리는</span><span><mark>그대로</mark>예요</span></>],
    [s9, <><span>작고 밋밋하다면</span><span><mark>헤드폰</mark>으로 송출을 듣고</span></>],
    [s9 + 3.3, <><span>모자란 만큼</span><span><mark>송출 쪽에만</mark> 채우세요</span></>],
    [s10, <><span>궁금한 주제가 있으면</span><span><mark>댓글</mark>로 남겨 주세요</span></>],
  ]);

  const check = pop(t, s9 + 3.4);
  const bubble = pop(t, s10 + 2.0);
  const wob = 6 * Math.sin(2 * Math.PI * ((t - s10 - 2.4) / 0.4)) * (t >= s10 + 2.4 && t < s10 + 3.2 ? 1 : 0);

  return (
    <div className="ep aa e10">
      <Defs />

      <div id="title" style={{opacity: panelOp}}>
        <div className="lab">
          <span id="tdot" style={{background: problem ? RED : YEL}} />
          송출 소리 · 헤드폰으로 확인
        </div>
        <div className="q">
          왜 온라인은 <span className="u">작고 밋밋</span>할까요?
          {check > 0 ? <span className="ok" style={{transform: `scale(${check})`}}>✓</span> : null}
        </div>
      </div>

      {panelOp > 0 ? (
        <div className="stage" style={{opacity: panelOp, transform: end ? `scale(${tween(t, s10, 0.3, 1, 0.96)})` : undefined}}>
          <div className="panel" />
          <Board t={t} S={S} />
        </div>
      ) : null}

      {/* 끝 화면: 계정 이름과 댓글 말풍선(사이트 주소 없음) */}
      {end ? (
        <>
          <div className="end" style={{opacity: tween(t, s10 + 0.2, 0.35, 0, 1), transform: `translateY(${tween(t, s10 + 0.2, 0.35, 40, 0, 'power2.out')}px)`}}>
            뮤트 좀 풀어주세요
            <small>unmute_please_</small>
          </div>
          {bubble > 0 ? (
            <div className="bubble" style={{transform: `scale(${bubble}) rotate(${wob}deg)`}}>
              댓글
            </div>
          ) : null}
        </>
      ) : null}

      {caption ? (
        <div className="caption" key={captionAt} style={captionAt > 0 ? {transform: `translateY(${tween(t, captionAt, 0.3, 24, 0, 'power2.out')}px)`, opacity: tween(t, captionAt, 0.3, 0, 1)} : undefined}>
          {caption}
        </div>
      ) : null}

      <Voices scenes={scenes} />
      {SFX.map(([name, scene, at], i) => (
        <Audio key={i} src={staticFile(`shared/audio/sfx/${name}.mp3`)} from={Math.max(0, scenes[scene].from + Math.round(at * fps))} />
      ))}
    </div>
  );
};
