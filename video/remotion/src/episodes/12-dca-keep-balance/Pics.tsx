import React from 'react';
import {Cabinet, Drums, Guitar, Hand, INK, MicStand, Note} from './Art';

// 12 그림 넷. 좌표는 스토리보드 생성 스크립트(video/episodes/12-dca-keep-balance/tools/gen.py)의 값 그대로다.
//  A 무대와 방송실 = <Stage>
//  B 콘솔, C 높낮이 모양, D 소리가 가는 길 = <Console> 하나. zc(0 = B, 1 = C)와 fd(0 = B, 1 = D)로 같은 부품이 자리·크기를 바꾼다.
//    채널 미터는 B와 C에서 같은 막대가 늘어나고(눈금 10px/dB → 25px/dB), D에서는 칸이 위로 접혀 작은 상자가 되며 아래 홈이 늘어난다.
// 모든 값(손잡이 높이, DCA, 미터, 알갱이 굵기, 스피커 고리)은 Episode.tsx가 시각 t의 식으로 계산해 넘긴다.

export const YEL = '#ffbe1a';
export const GRN = '#14c476';
export const RED = '#f0443c';
const GROOVE = '#dde1e6';

export const INSTR: [string, number][] = [
  ['킥', 0],
  ['스네어', -3],
  ['탐', -6],
  ['베이스', -2],
  ['기타1', -5],
  ['기타2', -8],
];
export const L0 = INSTR.map((i) => i[1]);
export const XSN = [...Array(6)].map((_, i) => 48 + i * 106).concat([700]); // DCA가 나온 뒤(폭 96)
export const XSW = [...Array(7)].map((_, i) => 48 + i * 128); // DCA가 나오기 전(폭 112)
export const DX = 836;
export const CX = [...Array(6)].map((_, i) => 80 + i * 124);
export const ydb = (db: number) => 650 - 10 * db; // B: 0 dB = y 650
export const ybig = (db: number) => 560 - 25 * db; // C: 0 dB = y 560

type Rect = [number, number, number, number];
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lr = (a: Rect, b: Rect, u: number): Rect => a.map((v, i) => lerp(v, b[i], u)) as Rect;
const box = (r: Rect, extra?: React.CSSProperties): React.CSSProperties => ({left: r[0], top: r[1], width: r[2], height: r[3], ...extra});
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** 미터 막대에 쓰는 크기(-30 dB 아래는 꺼짐) */
const live = (lv: number) => clamp01((lv + 30) / 30);
export const dbText = (d: number) => (d > -0.5 ? '0 dB' : `−${Math.round(-d)} dB`);

/** 흐르는 알갱이: 점선 획의 dashoffset을 t로 민다(무한 반복 트윈 대신) */
const Flow: React.FC<{d: string; w: number; t: number; speed?: number; op?: number; color?: string}> = ({d, w, t, speed = 120, op = 1, color = GRN}) =>
  w <= 0.5 ? null : <path d={d} fill="none" stroke={color} strokeWidth={w} strokeDasharray="26 18" strokeDashoffset={-t * speed} opacity={op} />;

/** 소리 크기만큼 퍼지는 고리(왼쪽을 본다). (x, y) = 고리의 중심 */
const Waves: React.FC<{x: number; y: number; amp: number; t: number; dir?: 1 | -1}> = ({x, y, amp, t, dir = -1}) => (
  <g>
    {[0, 1, 2].map((k) => {
      const u = (t * 1.1 + k / 3) % 1;
      const r = 18 + u * 56 * (0.35 + 0.65 * amp);
      const a = 0.8;
      const pts = [Math.cos(Math.PI - a), Math.sin(Math.PI - a), Math.cos(Math.PI + a), Math.sin(Math.PI + a)];
      const sx = dir === -1 ? 1 : -1;
      return (
        <path
          key={k}
          d={`M${x + sx * pts[0] * r} ${y - pts[1] * r} A${r} ${r} 0 0 ${dir === -1 ? 0 : 1} ${x + sx * pts[2] * r} ${y - pts[3] * r}`}
          fill="none"
          stroke={INK}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={(1 - u) * Math.min(1, amp * 1.4) * 0.7}
        />
      );
    })}
  </g>
);

// ───────────────────────────── A 무대와 방송실 ─────────────────────────────
export type StageS = {
  t: number;
  talk: number; // 0~1 마이크 켜짐(말 시작)
  bubble: number; // 말풍선 크기(0 = 없음, 1 = 보통, 1.25 = 크게)
  preview: number; // 바라는 모습(점선) 0~1
  small: number; // 0 = 큰 음표, 1 = 작은 음표(DCA를 내린 뒤)
  micKnob: number; // 작은 콘솔 마이크 손잡이(dB)
  dca: number | null; // 작은 콘솔의 노란 DCA 손잡이(dB), 없으면 null
  ring: number; // 노란 테두리가 작은 콘솔에 앉는다
  micFill: number; // 마이크 스탠드 초록 테두리가 한 번 차오른다
  amp: number; // 전체 소리 크기(알갱이 굵기)
};

const Card: React.FC<{r: Rect; on?: number; label?: string; children: React.ReactNode; fill?: number}> = ({r, on = 0, label, children, fill = 0}) => (
  <div className="part" style={box(r, {boxShadow: `0 0 0 ${on * (5 + 3 * fill)}px ${GRN}, var(--face), var(--ground)`})}>
    <svg width={r[2]} height={r[3]} style={{position: 'absolute', left: -3, top: -3}}>
      {children}
    </svg>
    {label ? <div className="clab">{label}</div> : null}
  </div>
);

export const Stage: React.FC<{s: StageS}> = ({s}) => {
  const {t} = s;
  const beat = 0.5 + 0.5 * Math.cos(2 * Math.PI * (t * 100) / 60);
  const noteS = lerp(1.35, 0.72, s.small);
  // 음표: 스피커 앞에서 둥실 떠오르며 되풀이(2.4초 주기, 넷이 어긋난다)
  const notes = ([[200, 520], [250, 610], [680, 520], [740, 610]] as [number, number][]).map(([x, y], k) => {
    const u = (t / 2.4 + k * 0.27) % 1;
    return {x: x + 40 + 10 * Math.sin(2 * Math.PI * (u + k * 0.3)), y: y + 50 - 60 * u, op: Math.sin(Math.PI * u)};
  });
  const minis = [...L0, s.micKnob];
  return (
    <>
      <div className="zone" style={box([50, 410, 980, 450])} />
      <div className="zlabel" style={{left: 74, top: 420}}>무대</div>
      <div className="zone booth" style={box([50, 890, 980, 380])} />
      <div className="zlabel" style={{left: 74, top: 900}}>방송실</div>

      {/* 소리 길: 무대 → 방송실 콘솔 → 오른쪽 메인 스피커 */}
      <svg className="layer" width={1080} height={1920}>
        <path d="M510 846 L510 950" stroke={GROOVE} strokeWidth={28} strokeLinecap="round" fill="none" />
        <path d="M900 1094 L930 1094 L930 650" stroke={GROOVE} strokeWidth={28} strokeLinejoin="round" fill="none" />
        <Flow d="M510 846 L510 950" w={8 + 12 * s.amp} t={t} />
        <Flow d="M900 1094 L930 1094 L930 650" w={8 + 12 * s.amp} t={t} />
      </svg>

      {/* 메인 스피커 둘 */}
      {[60, 830].map((x) => (
        <div key={x} className="spk" style={box([x, 470, 120, 170])}>
          <svg width={120} height={170}>
            <Cabinet w={120} h={170} bump={beat * s.amp} />
          </svg>
          <div className="spklab">
            메인
            <br />
            스피커
          </div>
        </div>
      ))}

      {/* 악기와 마이크 스탠드. 소리가 나는 것은 초록 테두리(박자에 맞춰 조금 굵어진다) */}
      <Card r={[220, 688, 190, 152]} on={1} fill={beat} label="드럼">
        <g transform="translate(3 6)">
          <Drums />
        </g>
      </Card>
      <Card r={[430, 688, 120, 152]} on={1} fill={beat} label="베이스">
        <g transform="translate(13 6)">
          <Guitar bass />
        </g>
      </Card>
      <Card r={[570, 688, 120, 152]} on={1} fill={beat} label="기타">
        <g transform="translate(13 6)">
          <Guitar />
        </g>
      </Card>
      <Card r={[720, 670, 90, 170]} on={s.talk} fill={s.micFill} label="마이크">
        <g transform="translate(16 26) scale(0.85)">
          <MicStand on={s.talk} />
        </g>
      </Card>

      {/* 음표(반주)와 말풍선(목소리) */}
      <svg className="layer" width={1080} height={1920}>
        {notes.map((n, k) => (
          <Note key={k} x={n.x} y={n.y} s={noteS} op={n.op} />
        ))}
        {s.preview > 0
          ? ([[360, 640], [590, 640]] as [number, number][]).map(([x, y], k) => <Note key={'g' + k} x={x} y={y - 8 * Math.sin(2 * Math.PI * (t / 2 + k / 2))} s={0.8} op={s.preview} ghost />)
          : null}
      </svg>
      {s.preview > 0 ? <div className="bubble dash" style={box([350, 455, 340, 130], {opacity: s.preview})} /> : null}
      {s.bubble > 0 ? (
        <div className="bubble" style={box([370, 470, 300, 100], {transform: `scale(${s.bubble})`, fontSize: 40 + 12 * clamp01((s.bubble - 1) * 4)})}>
          말
        </div>
      ) : null}

      {/* 방송실의 작은 콘솔: 페이더 일곱(악기 여섯 + 마이크), DCA를 묶은 뒤에는 노란 손잡이 하나가 더 있다 */}
      <div className="part" style={box([420, 950, 480, 290])} />
      {minis.map((lv, i) => {
        const x = 446 + i * 54;
        return (
          <React.Fragment key={i}>
            <div className="mgroove" style={box([x + 10, 980, 8, 220])} />
            <div className="mcap" style={box([x, 1090 - Math.max(-27, lv) * 4 - 8, 28, 16])} />
          </React.Fragment>
        );
      })}
      {s.dca !== null ? (
        <>
          <div className="mgroove" style={box([446 + 7 * 54 + 10, 980, 8, 220])} />
          <div className="mcap y" style={box([446 + 7 * 54, 1090 - s.dca * 4 - 8, 28, 16])} />
        </>
      ) : null}
      {s.ring > 0 ? <div className="ring7" style={box([406, 936, 508, 318], {opacity: s.ring})} /> : null}
    </>
  );
};

// ───────────────────────────── B·C·D 콘솔 ─────────────────────────────
export type ConsoleS = {
  t: number;
  nar: number; // 0 = 넓은 칸(폭 112), 1 = 좁은 칸(폭 96, DCA 자리)
  zc: number; // 0 = B, 1 = C(미터만 크게)
  fd: number; // 0 = B, 1 = D(칸이 접히고 소리 길이 늘어남)
  knobs: number[]; // 채널 손잡이 일곱(dB, 마이크는 6번)
  levels: number[]; // 미터 일곱(dB) = 손잡이 + DCA(+ 출렁임)
  d: number; // DCA(dB)
  dcaRise: number; // DCA 칸이 솟는 정도 0~1
  ctl: number; // 조종선이 그려진 정도 0~1(오른쪽에서 왼쪽으로)
  chips: number[]; // 「DCA 1」 딱지 크기 0~1(악기 여섯)
  nameOn: number[]; // 이름표 초록 테두리 0~1
  nameBounce: number[];
  targets: number; // 점선 눈금(바라는 높이)
  checks: number[]; // 점선 눈금의 노란 체크(크기)
  red: boolean[]; // 빨간 미터
  minus: number; // 「−8」 딱지
  arrows: number; // 같은 길이 화살표가 그어진 정도
  shapeGhost: number;
  shapeYellow: number;
  yellowD: number; // 노란 모양 선이 처음 모양에서 내려온 dB
  shapeFlash: number;
  sweep: number; // 빛이 노란 선을 훑는 자리(0~1, 밖이면 없음)
  waves: number[]; // 조종선을 달리는 노란 점 묶음의 출발 시각
  emptyGroove: number; // D: DCA 아래 빈 점선 홈
  cross: number; // D: 빨간 ✕
  routeLit: number[]; // D: 채널마다 길이 밝게 켜진 정도
  spkBump: number;
  amp: number; // 전체 소리 크기
  hands: {x: number; y: number; on: number; down: boolean}[];
  nums: {n: string; r: Rect; s: number}[];
};

export const Console: React.FC<{s: ConsoleS}> = ({s}) => {
  const {t, nar, zc, fd} = s;
  const w = lerp(112, 96, nar);
  const o = (w - 96) / 2;
  const xs = XSW.map((v, i) => lerp(v, XSN[i], nar));
  const bOnly = (1 - zc) * (1 - fd);
  const fadeFold = (1 - zc) * (1 - clamp01(fd * 2));
  const dIn = clamp01(fd * 2 - 1);
  // 미터 막대: B 자리와 C 자리를 같은 레벨로 계산해 zc로 섞는다
  const meterRect = (i: number, lv: number): Rect => {
    const x = xs[i];
    const b: Rect = [x + o + 62, ydb(lv), 22, 990 - ydb(lv)];
    if (i > 5) return b;
    const c: Rect = [CX[i] + 14, ybig(lv), 56, 1100 - ybig(lv)];
    return lr(b, c, zc);
  };
  const trackRect = (i: number): Rect => {
    const b: Rect = [xs[i] + o + 62, 590, 22, 400];
    return i > 5 ? b : lr(b, [CX[i] + 14, 480, 56, 620], zc);
  };
  const shapeX = (i: number) => lerp(xs[i] + o + 73, CX[i] + 42, zc);
  const shapeY = (db: number) => lerp(ydb(db), ybig(db), zc);
  const ctlY = lerp(lerp(500, 466, zc), 452, fd);
  const ctlEnd = lerp(888, 836, zc);
  const ctlLeft = ctlEnd - (ctlEnd - 70) * s.ctl;
  const dcaR = lr(lr([DX, 508, 110, 532], [DX, 410, 110, 700], zc), [DX, 470, 110, 130], fd);
  const capY = fd > 0 ? lerp(ydb(s.d) - 14, 526 - 3 * s.d, fd) : lerp(ydb(s.d) - 14, ybig(s.d) - 14, zc);
  const bx = lerp(950, 870, nar);
  const busB: Rect = [60, 1100, bx - 60, 28];
  const busD: Rect = [60, 980, 814, 34];
  const bus = lr(busB, busD, fd);
  const busY = bus[1] + bus[3] / 2;
  const dropX = lerp(bx - 14, 800, fd);
  const spk = lr([760, 1150, 190, 128], [660, 1094, 280, 180], fd);
  const busTh = 8 + 16 * Math.min(1.3, s.amp);
  // 손이 누르고 있는 손잡이는 그림자가 짧아진다(#sh-press와 같은 값, episode.css .press). 손 0은 킥, 1은 베이스, 2는 DCA
  const held = (h?: {on: number; down: boolean}) => (h && h.on > 0.5 && h.down ? ' press' : '');

  return (
    <>
      {/* 아래 홈(채널 → 메인 버스 → 메인 스피커)과 알갱이. C에서는 흐려져 빠진다 */}
      <svg className="layer" width={1080} height={1920} style={{opacity: 1 - zc}}>
        <path d={`M${bus[0] + 14} ${busY} L${dropX} ${busY} L${dropX} ${spk[1] + 4}`} stroke={GROOVE} strokeWidth={bus[3]} strokeLinejoin="round" strokeLinecap="round" fill="none" />
        {xs.map((x, i) => {
          const gx = x + w / 2;
          const y0 = lerp(1040, 600, fd);
          const y1 = busY;
          const lv = s.levels[i];
          const th = live(lv) > 0 ? lerp(Math.max(4, 18 * live(lv)), Math.max(6, 26 * live(lv)), fd) : 0;
          return (
            <g key={i}>
              <path d={`M${gx} ${y0} L${gx} ${y1}`} stroke={GROOVE} strokeWidth={lerp(24, 32, fd)} strokeLinecap="round" />
              <Flow d={`M${gx} ${y0 + 6} L${gx} ${y1 - 6}`} w={th} t={t} />
              {s.routeLit[i] > 0 ? <path d={`M${gx} ${y0} L${gx} ${y1}`} stroke={YEL} strokeWidth={th + 14} strokeLinecap="round" opacity={0.45 * s.routeLit[i]} /> : null}
            </g>
          );
        })}
        <Flow d={`M${bus[0] + 8} ${busY} L${dropX} ${busY} L${dropX} ${spk[1] + 4}`} w={busTh} t={t} speed={150} />
        {Math.max(...s.routeLit) > 0 ? (
          <path d={`M${bus[0] + 14} ${busY} L${dropX} ${busY} L${dropX} ${spk[1] + 4}`} stroke={YEL} strokeWidth={busTh + 14} strokeLinejoin="round" fill="none" opacity={0.35 * Math.max(...s.routeLit)} />
        ) : null}
        <Waves x={spk[0] - 12} y={spk[1] + spk[3] / 2} amp={s.amp} t={t} />
      </svg>
      <div className="part spkcard" style={box(spk, {transform: `scale(${1 + 0.06 * s.spkBump})`, opacity: 1 - zc})}>
        <svg width={spk[3] * 0.62} height={spk[3] * 0.8} style={{position: 'absolute', left: 12, top: spk[3] * 0.1 - 3}}>
          <Cabinet w={spk[3] * 0.62} h={spk[3] * 0.8} label={false} bump={0.6 * s.amp * (0.5 + 0.5 * Math.cos(2 * Math.PI * t * 1.66))} />
        </svg>
        <div className="spklab2" style={{left: spk[3] * 0.62 + 18, fontSize: lerp(30, 36, fd)}}>
          메인
          <br />
          스피커
        </div>
      </div>

      {/* 이름표(B), 채널 칸, 접힌 상자(D) */}
      {xs.map((x, i) => (
        <React.Fragment key={'n' + i}>
          {bOnly > 0 ? (
            <div
              className="ico"
              style={box([x, 410, w, 80], {
                opacity: bOnly,
                transform: `translateY(${-14 * s.nameBounce[i]}px)`,
                boxShadow: `0 0 0 ${6 * s.nameOn[i]}px ${GRN}, var(--face), var(--ground)`,
              })}
            >
              {i < 6 ? INSTR[i][0] : '마이크'}
            </div>
          ) : null}
          {zc < 1 ? (
            <div className="part strip" style={box(lr([x, 508, w, 532], [x, 470, w, 130], fd), {opacity: 1 - zc})}>
              {dIn > 0 ? (
                <div className="dname" style={{opacity: dIn}}>
                  {i < 6 ? INSTR[i][0] : '마이크'}
                </div>
              ) : null}
            </div>
          ) : null}
        </React.Fragment>
      ))}

      {/* 채널 페이더(홈 + 손잡이)와 미터 */}
      {xs.map((x, i) => {
        const lv = s.levels[i];
        const mr = meterRect(i, Math.max(-30, lv));
        const tr = trackRect(i);
        const mOp = (i > 5 ? 1 - zc : 1) * (1 - clamp01(fd * 2));
        const isRed = s.red[i];
        return (
          <React.Fragment key={'f' + i}>
            {fadeFold > 0 ? (
              <>
                <div className="groove" style={box([x + o + 24, 590, 12, 400], {opacity: fadeFold})} />
                {s.targets > 0 && i < 6 ? <div className="ghost" style={box([x + o + 54, ydb(L0[i] - 8) - 6, 38, 12], {opacity: s.targets * fadeFold})} /> : null}
                {s.checks[i] > 0 ? (
                  <div className="okchk" style={box([x + o + 66, ydb(L0[i] - 8) - 50, 34, 34], {transform: `scale(${s.checks[i]})`, opacity: fadeFold})}>
                    ✓
                  </div>
                ) : null}
                <div className={'cap' + (i === 0 ? held(s.hands[0]) : i === 3 ? held(s.hands[1]) : '')} style={box([x + o + 6, ydb(s.knobs[i]) - 14, 48, 28], {opacity: fadeFold})} />
              </>
            ) : null}
            {mOp > 0 ? (
              <>
                <div className="trk" style={box(tr, {opacity: mOp})} />
                {live(lv) > 0 ? <div className={'mtr' + (isRed ? ' red' : '')} style={box(mr, {opacity: mOp})} /> : null}
                {live(lv) > 0 ? <div className="gtick" style={box([mr[0] - 8, mr[1] - 3, mr[2] + 16, 6], {opacity: mOp})} /> : null}
              </>
            ) : null}
            {dIn > 0 ? (
              <>
                <div className="trk" style={box([x + 12, 560, 72, 18], {opacity: dIn})} />
                <div className="mtr" style={box([x + 12, 560, 72 * live(lv), 18], {opacity: dIn})} />
              </>
            ) : null}
            {zc > 0 && i < 6 ? (
              <div className="mlabel" style={box([CX[i] - 10, 1104, 104, 44], {opacity: zc})}>
                {INSTR[i][0]}
              </div>
            ) : null}
            {s.minus > 0 && i < 6 ? (
              <div className="chip" style={box([x + o + 50, 996, 44, 40], {transform: `scale(${s.minus})`, opacity: 1 - zc})}>
                −8
              </div>
            ) : null}
          </React.Fragment>
        );
      })}

      {/* 같은 길이 화살표(처음 꼭대기 → 지금 꼭대기), 높낮이 모양 선, 조종선과 노란 점 */}
      <svg className="layer" width={1080} height={1920} style={{zIndex: 3}}>
        {s.arrows > 0
          ? L0.map((l, i) => {
              const x = xs[i] + o + 94;
              const y0 = ydb(l);
              const y1 = y0 + 80 * s.arrows;
              return (
                <g key={i} opacity={1 - zc}>
                  <line x1={x} y1={y0} x2={x} y2={y1 - 4} stroke={YEL} strokeWidth={6} strokeLinecap="round" />
                  <path d={`M${x - 9} ${y1 - 12} L${x} ${y1} L${x + 9} ${y1 - 12}`} fill="none" stroke={YEL} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
                  <line x1={x - 10} y1={y0} x2={x + 10} y2={y0} stroke={YEL} strokeWidth={4} strokeLinecap="round" />
                </g>
              );
            })
          : null}
        {s.shapeGhost > 0 ? (
          <polyline points={L0.map((l, i) => `${shapeX(i)},${shapeY(l)}`).join(' ')} fill="none" stroke="#8a8a8a" strokeWidth={lerp(6, 8, zc)} strokeDasharray="14 10" opacity={s.shapeGhost} />
        ) : null}
        {s.shapeYellow > 0 ? (
          <>
            {s.shapeFlash > 0 ? (
              <polyline points={L0.map((l, i) => `${shapeX(i)},${shapeY(l + s.yellowD)}`).join(' ')} fill="none" stroke="#fff3c4" strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" opacity={s.shapeFlash} />
            ) : null}
            <polyline points={L0.map((l, i) => `${shapeX(i)},${shapeY(l + s.yellowD)}`).join(' ')} fill="none" stroke={YEL} strokeWidth={lerp(6, 8, zc)} strokeLinejoin="round" strokeLinecap="round" opacity={s.shapeYellow} />
            {L0.map((l, i) => (
              <circle key={i} cx={shapeX(i)} cy={shapeY(l + s.yellowD)} r={lerp(6, 8, zc)} fill={YEL} stroke={INK} strokeWidth={2.5} opacity={s.shapeYellow} />
            ))}
          </>
        ) : null}
        {s.sweep >= 0 && s.sweep <= 1 && s.shapeYellow > 0
          ? (() => {
              const f = s.sweep * 5;
              const k = Math.min(4, Math.floor(f));
              const u = f - k;
              const x = lerp(shapeX(k), shapeX(k + 1), u);
              const y = lerp(shapeY(L0[k] + s.yellowD), shapeY(L0[k + 1] + s.yellowD), u);
              return <circle cx={x} cy={y} r={20} fill="#fff8d6" stroke={YEL} strokeWidth={6} />;
            })()
          : null}
        {s.ctl > 0 ? (
          <path
            d={`M${ctlLeft} ${ctlY} L${ctlEnd} ${ctlY}${dcaR[1] > ctlY ? ` L${ctlEnd} ${dcaR[1]}` : ''}`}
            fill="none"
            stroke={YEL}
            strokeWidth={6}
            strokeDasharray="14 9"
            opacity={s.dcaRise}
          />
        ) : null}
        {s.waves.map((w0) => {
          const dist = (t - w0) * 1300;
          if (dist < 0) return null;
          const x = ctlEnd - dist;
          const targets = xs.slice(0, 6).map((v) => v + w / 2);
          const out: React.ReactNode[] = [];
          if (x > targets[0] - 4) out.push(<circle key="d" cx={x} cy={ctlY} r={13} fill={YEL} stroke={INK} strokeWidth={3} />);
          targets.forEach((tx, i) => {
            const since = (tx - x) / 1300;
            if (since >= 0 && since < 0.25) out.push(<circle key={i} cx={tx} cy={ctlY} r={10 + 50 * since} fill="none" stroke={YEL} strokeWidth={5} opacity={1 - since / 0.25} />);
          });
          return <g key={w0}>{out}</g>;
        })}
      </svg>

      {/* 「DCA 1」 딱지: B 칸 위 → C 미터 위 → D 상자 안 */}
      {s.chips.map((c, i) =>
        c > 0 ? (
          <div
            key={'c' + i}
            className="chip"
            style={box(lr(lr([xs[i] + 8, 516, w - 16, 44], [CX[i] - 4, 410, 92, 44], zc), [xs[i] + 8, 512, 80, 36], fd), {
              transform: `scale(${c})`,
              fontSize: lerp(28, 26, fd),
            })}
          >
            DCA 1
          </div>
        ) : null,
      )}

      {/* DCA 칸: 연노랑, 아래로 가는 홈이 없다. 솟을 때 아래에서 위로 펼쳐진다 */}
      {s.dcaRise > 0 ? (
        <div className="dcawrap" style={{transform: `translateY(${(1 - s.dcaRise) * 60}px)`, opacity: Math.min(1, s.dcaRise * 2)}}>
          <div className="part dca" style={box(dcaR)} />
          <div className="read" style={box(lr(lr([842, 516, 98, 44], [842, 418, 98, 44], zc), [842, 478, 98, 40], fd), {color: '#fff'})}>
            DCA 1
          </div>
          {fd < 1 ? <div className="groove" style={box(lr([885, 590, 12, 400], [885, 490, 12, 500], zc), {opacity: 1 - clamp01(fd * 2)})} /> : null}
          <div className={'cap y' + held(s.hands[2])} style={box([861, capY, 60, lerp(28, 26, fd)])} />
          <div className="read" style={box(lr(lr([842, 996, 98, 40], [842, 1052, 98, 44], zc), [842, 562, 98, 30], fd), {fontSize: lerp(30, 26, fd)})}>
            {dbText(s.d)}
          </div>
        </div>
      ) : null}

      {/* D: DCA 아래 빈 점선 홈과 빨간 ✕ */}
      {s.emptyGroove > 0 ? (
        <svg className="layer" width={1080} height={1920}>
          <rect x={DX + 39} y={600} width={32} height={200 * s.emptyGroove} rx={14} fill="none" stroke="#b9bdc4" strokeWidth={4} strokeDasharray="12 8" />
        </svg>
      ) : null}
      {s.cross > 0 ? (
        <div className="via" style={box([DX + 31, 810, 48, 48], {transform: `scale(${s.cross})`})}>
          ✕
        </div>
      ) : null}

      {s.nums.map((nm) =>
        nm.s > 0 ? (
          <div key={nm.n} className="num" style={box(nm.r, {transform: `scale(${nm.s})`, fontSize: nm.r[2] * 0.85})}>
            {nm.n}
          </div>
        ) : null,
      )}
      {s.hands.map((h, i) => (
        <Hand key={i} x={h.x} y={h.y} on={h.on} down={h.down} />
      ))}
    </>
  );
};
