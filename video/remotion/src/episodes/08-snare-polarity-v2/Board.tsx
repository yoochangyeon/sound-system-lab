import React from 'react';
import {Img, staticFile} from 'remotion';
import type {Frame3D} from './coords';

// 08-v2 판(흰 판 x 30~1050, y 390~1290). 좌표는 화면(1080×1920) 그대로다.
// 왼쪽: Blender로 그린 3D 한 장(스네어·두 마이크, 판 크기 PNG). 그 위에 2D: 신호 선 둘, 마이크 이름 딱지, 파형 칸 셋, 크기 막대, 조작부 칸.
// 3D 물건에 붙는 2D(선의 시작, 딱지의 지시선)는 그 구간·그 프레임의 좌표(coords.ts)를 받는다. 모든 값은 Episode가 시각 t의 식으로 정해 넘긴다.
// 08편 Board.tsx의 파형 칸·조작부 칸 생김새를 옮겨 왔다(08편 파일은 고치지 않는다).

export const INK = '#15171a';
export const GREEN = '#14c476';
export const RED = '#f0443c';
export const YELLOW = '#ffbe1a';
export const GRAY = '#b9bdc4';
const LINE_OFF = '#c9ced4';
export const FONT = 'Pretendard Variable,sans-serif';

/** 파형 칸 셋: [x, y, w, h], 가운데 선 y, 이름 y(위 칸·섞은 칸은 칸 위쪽, 아래 칸은 칸 아래쪽) */
export const CARD = {
  top: {r: [724, 455, 310, 160], cy: 545, ly: 489},
  mix: {r: [724, 705, 310, 180], cy: 840, ly: 739},
  bot: {r: [724, 970, 310, 160], cy: 1040, ly: 1118},
} as const;
export const CY = {top: CARD.top.cy, mix: CARD.mix.cy, bot: CARD.bot.cy};
export const BUMP_X = [752, 836, 920];
export const BH = 44; // 마이크 하나의 덩어리 높이
/** 신호 선의 끝(파형 칸 왼쪽, 가운데 선 높이) */
export const LINE_END = {top: [724, CY.top] as [number, number], bot: [724, CY.bot] as [number, number]};
/** 조작부 칸 자리 */
export const TILE = {top: [488, 425], bot: [488, 940], pol: [596, 940]} as const;

/** 섞은 소리의 크기를 칸에 그릴 높이로. 두 배(88)는 칸 이름에 닿지 않게 64로 줄여 그린다 */
export const disp = (m: number) => Math.sign(m) * (Math.abs(m) <= BH ? Math.abs(m) : BH + ((Math.abs(m) - BH) * 20) / BH);

export const bumpPath = (x: number, cy: number, h: number) =>
  Math.abs(h) < 0.8 ? '' : `M${x} ${cy}A35 ${Math.abs(h).toFixed(1)} 0 0 ${h > 0 ? 1 : 0} ${x + 70} ${cy}Z`;

export type Copy = {cy: number; h: number; color?: string; dashed?: boolean};

export type BoardState = {
  /** 3D 층: 구간과 프레임 번호, 그 프레임의 화면 좌표 */
  seg: string;
  frame: number;
  c: Frame3D;
  topF: number;
  botF: number;
  pol: number;
  visT: number[];
  visB: number[];
  visM: number[];
  m: number;
  red: boolean;
  mixLabel: string;
  lit: number;
  barOn: number;
  okDot: boolean;
  bumpYellow?: boolean;
  /** 신호 선을 따라 가는 구슬: [어느 선, 진행 0~1] */
  bead?: ['top' | 'bot', number] | null;
  lampFlash?: [number, number];
  arrows?: number;
  copies?: Copy[];
  /** 2D 층 전체의 보이는 정도(카드·선·딱지). 3D 층은 늘 보인다 */
  over?: number;
  tileTop?: number;
  tileBot?: number;
  tilePol?: number;
  join?: number;
  capDownTop?: boolean;
  capDownBot?: boolean;
  btnOn?: boolean;
  btnDown?: boolean;
  btnBounce?: number;
  stateFlip?: number;
  name?: string;
  nameFlip?: number;
  nameYellow?: boolean;
  btnRing?: number;
};

const pad4 = (n: number) => String(n).padStart(4, '0');
export const frameSrc = (seg: string, f: number) => staticFile(`episodes/08-snare-polarity-v2/assets/3d/${seg}/f_${pad4(f)}.png`);

/** 판 자리를 채우는 3D 한 장 */
export const Layer3D: React.FC<{seg: string; frame: number}> = ({seg, frame}) => (
  <div className="p3d">
    <Img src={frameSrc(seg, frame)} />
  </div>
);

const Bumps: React.FC<{cy: number; h: number; vis: number[]; color: string}> = ({cy, h, vis, color}) => (
  <>
    {BUMP_X.map((x, k) => (
      <path key={k} d={bumpPath(x, cy, h * vis[k])} fill={color} />
    ))}
  </>
);

/** 마이크 이름 딱지: 먹색 알약 + 불(페이더가 올라가 있으면 초록, 내려가 있으면 빈 고리) + 마이크 몸통까지 지시선 */
const MicTag: React.FC<{box: [number, number, number, number]; label: string; f: number; flash: number; anchor: [number, number]; to: [number, number]}> = ({box, label, f, flash, anchor, to}) => {
  const [x, y, w, h] = box;
  return (
    <>
      <svg className="layer" width={1080} height={1920}>
        <line x1={anchor[0]} y1={anchor[1]} x2={to[0]} y2={to[1]} stroke={INK} strokeWidth={2.5} />
        <circle cx={to[0]} cy={to[1]} r={6} fill={INK} stroke="#fff" strokeWidth={2.5} />
      </svg>
      <div className="mtag" style={{left: x, top: y, width: w, height: h}}>
        <span className="mlamp" style={{transform: `scale(${1 + 0.45 * flash})`}}>
          <i style={{transform: `scale(${f})`, opacity: f > 0.02 ? 1 : 0}} />
        </span>
        {label}
      </div>
    </>
  );
};

const Fader: React.FC<{f: number; down?: boolean}> = ({f, down}) => (
  <>
    <div className="tlab" style={{left: 0, top: 14, width: 104}}>
      페이더
    </div>
    <div className="slot" style={{left: 45, top: 60}} />
    <div className={'cap' + (down ? ' down' : '')} style={{left: 13, top: 146 - 82 * f + (down ? 3 : 0)}} />
    <div className="tstate" style={{left: 13, top: 180, width: 78, fontSize: 28}}>
      {f > 0.5 ? '올림' : '내림'}
    </div>
  </>
);

/** 3D 층 위의 2D: 신호 선, 구슬, 이름 딱지, 파형 칸, 크기 막대, 조작부 칸 */
export const Board: React.FC<{s: BoardState; children?: React.ReactNode}> = ({s, children}) => {
  const P = s.c.pts;
  const yel = s.bumpYellow ? YELLOW : INK;
  const hm = disp(s.m);
  const tilePol = s.tilePol ?? 0;
  const join = s.join ?? 0;
  const over = s.over ?? 1;
  const tileT = (sc: number): React.CSSProperties => ({transform: `scaleY(${sc})`, opacity: Math.min(1, sc * 3)});
  const lines: ['top' | 'bot', number][] = [
    ['top', s.topF],
    ['bot', s.botF],
  ];
  const tail = (k: 'top' | 'bot') => P[k + 'MicTail'];
  let bead: [number, number] | null = null;
  if (s.bead) {
    const [k, u] = s.bead;
    const a = tail(k);
    const b = LINE_END[k];
    bead = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  }
  const tagTop: [number, number, number, number] = [250, 398, 196, 50];
  const tagBot: [number, number, number, number] = [290, 1072, 190, 52];
  return (
    <div className="board">
      <div className="panel" style={{left: 30, top: 390, width: 1020, height: 900}} />
      <Layer3D seg={s.seg} frame={s.frame} />

      <div className="over" style={{opacity: over}}>
        <svg className="layer" width={1080} height={1920}>
          {/* 신호 선: 마이크 커넥터 끝 → 파형 칸. 그 채널이 올라가 있으면 초록, 내려가 있으면 회색 */}
          {lines.map(([k, f]) => {
            const a = tail(k);
            const b = LINE_END[k];
            return <line key={k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={f > 0.5 ? GREEN : LINE_OFF} strokeWidth={12} strokeLinecap="round" />;
          })}
          {bead ? <circle cx={bead[0]} cy={bead[1]} r={13} fill={GREEN} stroke="#fff" strokeWidth={3} /> : null}

          {/* 파형 칸 셋. 그림자 없음(바닥에 붙은 것) */}
          {Object.values(CARD).map(({r}) => (
            <rect key={r[1]} x={r[0]} y={r[1]} width={r[2]} height={r[3]} rx={22} fill="#f1f2f4" stroke="#d5d8dd" strokeWidth={2} />
          ))}
          {[CY.top, CY.mix, CY.bot].map((y) => (
            <rect key={y} x={744} y={y - 2} width={270} height={4} fill={GRAY} />
          ))}
          <text x={740} y={CARD.top.ly} fontSize={28} fontWeight={700} fill={INK} fontFamily={FONT}>
            위 마이크 파형
          </text>
          <text x={740} y={CARD.mix.ly} fontSize={28} fontWeight={700} fill={INK} fontFamily={FONT}>
            {s.mixLabel}
          </text>
          <text x={740} y={CARD.bot.ly} fontSize={28} fontWeight={700} fill={INK} fontFamily={FONT}>
            아래 마이크 파형
          </text>
          <Bumps cy={CY.top} h={BH * s.topF} vis={s.visT} color={yel} />
          <Bumps cy={CY.bot} h={BH * s.botF * s.pol} vis={s.visB} color={yel} />
          <Bumps cy={CY.mix} h={hm} vis={s.visM} color={INK} />
          {s.red
            ? BUMP_X.map((x, k) => (s.visM[k] > 0.05 ? <rect key={k} x={x} y={CY.mix - 5} width={70} height={10} rx={5} fill={RED} opacity={Math.min(1, s.visM[k] * 1.5)} /> : null))
            : null}
          {(s.copies ?? []).map((c, i) =>
            BUMP_X.map((x, k) => (
              <path
                key={i + ':' + k}
                d={bumpPath(x, c.cy, c.h)}
                fill={c.dashed ? 'none' : c.color ?? INK}
                stroke={c.dashed ? c.color ?? '#8a8f97' : 'none'}
                strokeWidth={5}
                strokeDasharray={c.dashed ? '10 8' : undefined}
              />
            )),
          )}

          {/* 크기 막대 여덟 칸: 섞은 소리 칸 안 아래(버튼 기둥 왼쪽). 그 소리의 크기에 서 있고 타마다 튀지 않는다 */}
          <g opacity={s.barOn}>
            {Array.from({length: 8}, (_, i) => (
              <rect key={i} x={744 + 25 * i} y={860} width={22} height={18} rx={4} fill={i < Math.round(s.lit) ? (s.red ? RED : INK) : '#e3e6ea'} />
            ))}
          </g>
        </svg>

        <MicTag box={tagTop} label="위 마이크" f={s.topF} flash={s.lampFlash?.[0] ?? 0} anchor={[tagTop[0] + tagTop[2] * 0.75, tagTop[1] + tagTop[3]]} to={P.topMicBody} />
        <MicTag box={tagBot} label="아래 마이크" f={s.botF} flash={s.lampFlash?.[1] ?? 0} anchor={[tagBot[0] + tagBot[2] * 0.4, tagBot[1]]} to={P.botMicBody} />
        <div className="okdot" style={{opacity: s.okDot ? 1 : 0}} />

        {/* 섞는 화살표: 두 파형이 가운데 칸으로 섞일 때만 노랗게 */}
        {s.arrows ? (
          <>
            <div className="mrg" style={{left: 784, top: 643, opacity: s.arrows}}>
              ▼
            </div>
            <div className="mrg" style={{left: 784, top: 910, opacity: s.arrows}}>
              ▲
            </div>
          </>
        ) : null}

        {/* 조작부 칸: 그 마이크의 신호 선 위에서 솟아올랐다가 접혀 들어간다 */}
        {s.tileTop ? (
          <div className="tile" style={{left: TILE.top[0], top: TILE.top[1], width: 104, ...tileT(s.tileTop)}}>
            <Fader f={s.topF} down={s.capDownTop} />
          </div>
        ) : null}
        {s.tileBot && !tilePol ? (
          <div className="tile" style={{left: TILE.bot[0], top: TILE.bot[1], width: 104, ...tileT(s.tileBot)}}>
            <Fader f={s.botF} down={s.capDownBot} />
          </div>
        ) : null}
        {tilePol ? (
          <div className="tile" style={{left: TILE.pol[0] - 108 * join, top: TILE.pol[1], width: 116 + 108 * join, ...tileT(tilePol)}}>
            {join > 0 ? (
              <div style={{opacity: join, width: 104, height: 220}}>
                <Fader f={s.botF} down={s.capDownBot} />
              </div>
            ) : null}
            <div style={{position: 'absolute', left: 108 * join, top: 0, width: 116, height: 220}}>
              <PolButton s={s} />
            </div>
          </div>
        ) : null}
      </div>
      {children}
    </div>
  );
};

/** 극성 반전 칸의 속(이름표, 단추, 끔/켬). 파형 그림(Waves.tsx)의 같은 칸도 이것을 쓴다 */
export const PolButton: React.FC<{s: Pick<BoardState, 'name' | 'nameFlip' | 'nameYellow' | 'btnOn' | 'btnDown' | 'btnBounce' | 'btnRing' | 'stateFlip'>}> = ({s}) => (
  <>
    <div className="tlab" style={{left: 0, top: 14, width: 116, color: s.nameYellow ? YELLOW : '#fff', transform: `scaleY(${s.nameFlip ?? 1})`}}>
      {s.name ?? '극성 반전'}
    </div>
    <div className={'btn' + (s.btnOn ? ' on' : '') + (s.btnDown ? ' down' : '')} style={{left: 6, top: 72 + (s.btnDown ? 4 : 0), transform: `scale(${1 + 0.12 * (s.btnBounce ?? 0)})`}}>
      <i />
    </div>
    {s.btnRing ? <div className="bring" style={{opacity: s.btnRing}} /> : null}
    <div className="tstate" style={{left: 0, top: 150, width: 116, color: s.btnOn ? YELLOW : '#fff', transform: `scaleY(${s.stateFlip ?? 1})`}}>
      {s.btnOn ? '켬' : '끔'}
    </div>
  </>
);
