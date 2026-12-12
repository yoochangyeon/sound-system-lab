import {Audio} from '@remotion/media';
import gsap from 'gsap';
import React from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {tween} from '../../shared/motion';
import {Defs, Voices} from '../../shared/parts';
import type {SceneSpec, TimedProps} from '../../shared/timing';
import {inAny, lerpRect, pop, RED, type Rect, YEL, Zone} from './Draw';
import './episode.css';
import {Church3D} from './Church3D';
import {camB, PicA, PicB, PicC, PicD, ZONE_B, ZONE_C, ZONE_D} from './Pics';

// 10 현장은 괜찮은데 온라인은 왜? 기획서·스토리보드: video/episodes/10-livestream-headphone-check/
// 흰 판 안의 그림은 넷(A 전체, B 예배당, C 믹서와 송출 길, D 방송실 자리)이다. 그림 사이는 확대·축소로 오간다:
// 노란 점선 테두리(A의 한 자리)가 0.6초에 판 크기로 커지고 그 안에 다음 그림이 보이며, 바깥의 A는 같이 커지며 옅어진다. 축소는 그 반대다.
// 그림 B(예배당)는 three.js 3D(Church3D.tsx) 위에 2D(물결·막대)를 얹는다. 3D는 SVG 안에 못 넣으므로 판 자리의 HTML 층으로 두고,
// 확대·축소 동안 SVG와 같은 변환(CSS transform)과 같은 창(clip-path)을 준다. 층 순서: 아래 SVG(A·흰 가림) → 3D → 위 SVG(B의 2D, 노란 테두리)
// 모든 모습은 시각 t의 식이다(타임라인을 쓰지 않는다). 장면 안 시각은 나레이션의 쉼(silencedetect)과 글자 수로 잰 말의 자리에 맞췄다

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
  // 끝 화면 + 댓글을 청하는 말. 말이 끝난 뒤 0.6초쯤 더 계정 이름을 보여 준다
  {id: 's9', voice: A + 'voice/s9.mp3', length: 3.8},
];
// 효과음: [파일, 장면 번호(0부터), 장면 시작부터 초]
const SFX: [string, number, number][] = [
  ['pop', 0, 0],
  ['pop', 1, 2.4],
  ['whoosh', 2, -0.2],
  ['pop', 3, 7.2],
  ['click', 4, 2.7],
  ['whoosh', 5, -0.2],
  ['click', 5, 3.4],
  ['click', 6, 3.6],
  ['ding', 6, 5.2],
  ['ding', 7, 6.6],
];

const PANEL: Rect = [30, 390, 1020, 900];
const ZOOM = 0.6;
const ease = gsap.parseEase('power2.inOut');
const smooth = (a: number, b: number, u: number) => {
  const x = Math.min(1, Math.max(0, (u - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
type Pic = 'A' | 'B' | 'C' | 'D';
function pick<T>(t: number, list: [number, T][]): [number, T] {
  let cur = list[0];
  for (const it of list) if (t >= it[0]) cur = it;
  return cur;
}

export const Episode: React.FC<TimedProps> = ({scenes}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const S = scenes.map((s) => s.from / fps);
  const [s1, s2, s3, s4, s5, s6, s7, s8, s9] = S;

  const draw = (p: Pic) => (p === 'A' ? <PicA t={t} S={S} /> : p === 'B' ? <PicB t={t} S={S} /> : p === 'C' ? <PicC t={t} S={S} /> : <PicD t={t} S={S} />);

  // 확대(dir 1: A → x)와 축소(dir -1: x → A)
  const ZOOMS: {at: number; x: Pic; zone: Rect; dir: 1 | -1}[] = [
    {at: s3, x: 'B', zone: ZONE_B, dir: 1},
    {at: s4, x: 'B', zone: ZONE_B, dir: -1},
    {at: s4 + 2.9, x: 'C', zone: ZONE_C, dir: 1},
    {at: s5 + 4.4, x: 'C', zone: ZONE_C, dir: -1},
    {at: s6, x: 'D', zone: ZONE_D, dir: 1},
    {at: s8, x: 'D', zone: ZONE_D, dir: -1},
  ];
  let cur: Pic = 'A';
  let zoom: (typeof ZOOMS)[number] | null = null;
  for (const z of ZOOMS) {
    if (t >= z.at + ZOOM) cur = z.dir > 0 ? z.x : 'A';
    else if (t >= z.at) zoom = z;
  }
  // 커질 자리를 0.45초 먼저 두르고, 줄어든 뒤 0.35초에 걷는다
  const lead = ZOOMS.find((z) => z.dir > 0 && t >= z.at - 0.45 && t < z.at);
  const tail = ZOOMS.find((z) => z.dir < 0 && t >= z.at + ZOOM && t < z.at + ZOOM + 0.35);

  let body: React.ReactNode;
  // B(3D)가 보일 때: 3D 층과 그 위 SVG 층
  let three: React.ReactNode = null;
  let top: React.ReactNode = null;
  const inset = (r: Rect, rad: number) => `inset(${r[1]}px ${1080 - r[0] - r[2]}px ${1920 - r[1] - r[3]}px ${r[0]}px round ${rad}px)`;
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
    const xf = `translate(${rc[0]} ${rc[1]}) scale(${kx}) translate(${-pc[0]} ${-pc[1]})`;
    const is3 = zoom.x === 'B';
    const portal = (
      <clipPath id="e10-portal">
        <rect x={R[0]} y={R[1]} width={R[2]} height={R[3]} rx={26} />
      </clipPath>
    );
    const zone = <Zone r={R} op={u > 0.85 ? (1 - u) / 0.15 : 1} />;
    body = (
      <>
        {aOp > 0 ? (
          <g opacity={aOp} transform={`translate(${rc[0]} ${rc[1]}) scale(${k}) translate(${-zc[0]} ${-zc[1]})`}>
            {draw('A')}
          </g>
        ) : null}
        {portal}
        <g clipPath="url(#e10-portal)">
          <rect x={R[0]} y={R[1]} width={R[2]} height={R[3]} fill="#fff" opacity={smooth(0, 0.3, u)} />
          {is3 ? null : <g opacity={xOp} transform={xf}>{draw(zoom.x)}</g>}
        </g>
        {is3 ? null : zone}
      </>
    );
    if (is3) {
      three = (
        <div className="three" style={{clipPath: inset(R, 26), opacity: xOp}}>
          <div className="three-in" style={{transform: `translate(${rc[0]}px, ${rc[1]}px) scale(${kx}) translate(${-pc[0]}px, ${-pc[1]}px)`}}>
            <Church3D cam={camB(t, S)} />
          </div>
        </div>
      );
      top = (
        <>
          <clipPath id="e10-portal3">
            <rect x={R[0]} y={R[1]} width={R[2]} height={R[3]} rx={26} />
          </clipPath>
          <g clipPath="url(#e10-portal3)" opacity={xOp}>
            <g transform={xf}>{draw('B')}</g>
          </g>
          {zone}
        </>
      );
    }
  } else {
    if (cur === 'B') {
      three = (
        <div className="three" style={{clipPath: inset(PANEL, 40)}}>
          <div className="three-in">
            <Church3D cam={camB(t, S)} />
          </div>
        </div>
      );
      top = draw('B');
    }
    body = (
      <>
        {cur === 'B' ? null : draw(cur)}
        {lead ? <Zone r={lead.zone} op={tween(t, lead.at - 0.45, 0.2, 0, 1)} /> : null}
        {tail ? <Zone r={tail.zone} op={tween(t, tail.at + ZOOM, 0.35, 1, 0)} /> : null}
      </>
    );
  }

  const problem = inAny(t, [[s1 + 3.4, s3], [s5 + 5.0, s6], [s7, s7 + 5.2], [s8 + 0.4, s8 + 6.6]]);
  const end = t >= s9;
  const panelOp = tween(t, s9, 0.3, 1, 0);

  const [captionAt, caption] = pick<React.ReactNode>(t, [
    [0, <><span>현장은 <mark>잘 들리는데</mark></span><span>온라인은 악기가 작대요</span></>],
    [s1 + 3.4, <><span>현장은 잘 들리는데</span><span>온라인은 <mark>악기가 작대요</mark></span></>],
    [s2, <><span><mark>같은 믹서</mark>에서 나갔는데</span><span>왜 온라인에서만 작을까요?</span></>],
    [s2 + 2.4, <><span>같은 믹서에서 나갔는데</span><span>왜 <mark>온라인</mark>에서만 작을까요?</span></>],
    [s3, <><span>현장의 귀에는</span><span><mark>메인 스피커</mark> 소리에</span></>],
    [s3 + 3.5, <><span>무대에서 바로 오는</span><span><mark>생소리</mark>와</span></>],
    [s3 + 5.7, <><span>벽에 부딪혀 돌아온</span><span><mark>반사</mark>가 더해져요</span></>],
    [s4, <><span>온라인으로 보는 사람에게는</span><span><mark>믹서에서 나온 소리</mark>만</span></>],
    [s4 + 4.1, <><span>이렇게 내보내는 소리를</span><span><mark>송출</mark>이라고 해요</span></>],
    [s5, <><span>무대에서 이미 큰</span><span><mark>드럼</mark>과 <mark>기타</mark>는</span></>],
    [s5 + 2.4, <><span>메인에</span><span><mark>적게</mark> 넣어요</span></>],
    [s5 + 4.5, <><span>생소리가 없는 송출에서는</span><span><mark>작게</mark> 들려요</span></>],
    [s6, <><span>송출 소리는</span><span><mark>방송실 스피커</mark>가 아니라</span></>],
    [s6 + 3.0, <><span><mark>헤드폰</mark>을 쓰고</span><span>따로 들어 보세요</span></>],
    [s7, <><span>헤드폰으로 들었을 때</span><span>드럼·기타가 <mark>작으면</mark></span></>],
    [s7 + 3.5, <><span><mark>송출</mark> 쪽에만</span><span>그만큼 채워요</span></>],
    [s7 + 5.8, <><span>메인 스피커 소리는</span><span><mark>그대로</mark>예요</span></>],
    [s8, <><span>온라인 소리가</span><span><mark>작다</mark>는 말을 들으면</span></>],
    [s8 + 2.6, <><span><mark>헤드폰</mark>으로</span><span>송출을 듣고</span></>],
    [s8 + 4.7, <><span>드럼·기타가</span><span><mark>작지 않은지</mark> 확인하세요</span></>],
    [s9, <><span>궁금한 주제가 있으면</span><span><mark>댓글</mark>로 남겨 주세요</span></>],
  ]);

  const check = pop(t, s8 + 6.6);
  const bubble = pop(t, s9 + 2.0);
  const wob = 6 * Math.sin(2 * Math.PI * ((t - s9 - 2.4) / 0.4)) * (t >= s9 + 2.4 && t < s9 + 3.2 ? 1 : 0);

  return (
    <div className="ep aa e10">
      <Defs />

      <div id="title" style={{opacity: panelOp}}>
        <div className="lab">
          <span id="tdot" style={{background: problem ? RED : YEL}} />
          송출 소리 · 헤드폰으로 확인
        </div>
        <div className="q">
          현장은 괜찮은데 <span className="u">온라인</span>은 왜?
          {check > 0 ? <span className="ok" style={{transform: `scale(${check})`}}>✓</span> : null}
        </div>
      </div>

      {panelOp > 0 ? (
        <div className="stage" style={{opacity: panelOp, transform: end ? `scale(${tween(t, s9, 0.3, 1, 0.96)})` : undefined}}>
          <div className="panel" />
          <svg className="pic" width={1080} height={1920} viewBox="0 0 1080 1920">
            <clipPath id="e10-panel">
              <rect x={PANEL[0]} y={PANEL[1]} width={PANEL[2]} height={PANEL[3]} rx={40} />
            </clipPath>
            <g clipPath="url(#e10-panel)">{body}</g>
          </svg>
          {three}
          {top ? (
            <svg className="pic" width={1080} height={1920} viewBox="0 0 1080 1920">
              <clipPath id="e10-panel2">
                <rect x={PANEL[0]} y={PANEL[1]} width={PANEL[2]} height={PANEL[3]} rx={40} />
              </clipPath>
              <g clipPath="url(#e10-panel2)">{top}</g>
            </svg>
          ) : null}
        </div>
      ) : null}

      {/* 끝 화면: 계정 이름과 댓글 말풍선(사이트 주소 없음) */}
      {end ? (
        <>
          <div className="end" style={{opacity: tween(t, s9 + 0.2, 0.35, 0, 1), transform: `translateY(${tween(t, s9 + 0.2, 0.35, 40, 0, 'power2.out')}px)`}}>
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
