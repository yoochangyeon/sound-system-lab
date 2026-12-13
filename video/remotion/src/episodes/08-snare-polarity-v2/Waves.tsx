import React from 'react';
import {FONT, GRAY, INK, PolButton, RED, YELLOW, type BoardState} from './Board';

// 08-v2 파형 그림. 08편 Waves.tsx를 옮겨 왔고 큰 그림의 자리·시각은 그대로다(08편 파일은 고치지 않는다).
// 바뀐 것은 커지기 전 자리뿐이다: v2의 파형 칸 셋(x 724~1034)이 그 자리에서 판 크기로 커지는 창이 되고, 그 안에 한 타의 파형을 크게 그린다.
// 칸마다 판 자리 → 큰 자리 사각형을 두고 창의 진행 zu(0~1) 하나로 섞는다(12편 방법). 좌표는 화면(1080×1920) 그대로다.

type Rect = [number, number, number, number];
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerpR = (a: Rect, b: Rect, u: number) => a.map((v, i) => lerp(v, b[i], u)) as Rect;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** 창: 판의 파형 칸 기둥 → 흰 판 */
export const SRC: Rect = [714, 445, 330, 695];
export const DST: Rect = [30, 390, 1020, 900];
/** 칸: [판 자리, 큰 자리]와 가운데 선 y(판, 큰 그림) */
const ROWS = {
  top: {box: [[724, 455, 310, 160], [70, 410, 940, 190]] as Rect[], cy: [545, 505]},
  mix: {box: [[724, 705, 310, 180], [70, 620, 940, 340]] as Rect[], cy: [840, 790]},
  bot: {box: [[724, 970, 310, 160], [230, 980, 780, 190]] as Rect[], cy: [1040, 1075]},
};
export const WCY = {top: 505, mix: 790, bot: 1075};
/** 한 마이크 파형의 높이(px). 섞은 칸은 두 배(124)까지 들어간다 */
export const WA = 62;
const X0 = 420;
const X1 = 985;
/** 극성 반전 칸: 파형 그림 자리와 판 자리(Board.tsx의 polTile) */
export const TILE_Z: [number, number] = [80, 965];
export const TILE_B: [number, number] = [596, 940];
/** 손가락 끝이 단추에 닿는 점(파형 그림) */
export const BTN_Z: [number, number] = [178, 1068];
/** 포인터 자리(파형 그림) */
export const PTR_Z: Record<'tile' | 'bot' | 'mix', Rect> = {
  tile: [72, 957, 132, 236],
  bot: [222, 972, 796, 206],
  mix: [62, 612, 956, 356],
};

/** 스네어 한 타의 파형: 처음에 크게 흔들리고 점점 잦아든다. a > 0이면 처음 흔들림이 위로. p = 펜이 그린 데까지(0~1) */
export const hitPath = (cy: number, a: number, p = 1, x0 = X0, x1 = X1) => {
  const n = Math.round(120 * clamp01(p));
  if (n < 2) return '';
  let d = '';
  for (let i = 0; i <= n; i++) {
    const u = i / 120;
    const y = cy - a * Math.min(1, u / 0.04) * Math.exp(-3.2 * u) * Math.sin(2 * Math.PI * 4.5 * u);
    d += (i ? 'L' : 'M') + lerp(x0, x1, u).toFixed(1) + ' ' + y.toFixed(1);
  }
  return d;
};

export type Line = {cy: number; a: number; p?: number; color?: string; dashed?: boolean; width?: number};

export type WavesState = {
  /** 창의 진행(0 = 판의 파형 칸 기둥, 1 = 흰 판 전체)과 창 테두리(노란 점선)의 보이는 정도 */
  zu: number;
  frame: number;
  /** 위·아래 마이크 파형(높이는 부호 있음), 펜이 그린 데까지, 노랗게 */
  top: number;
  bot: number;
  drawn: number;
  yellow: boolean;
  /** 섞은 소리: 높이(부호 있음, 0이면 빨간 줄로 지워진 것), 보이는 정도 */
  mix: number;
  mixOn: number;
  red: number;
  /** 미끄러지는 본, 점선 본(미리 보기·뒤집히기 전 모양) */
  lines: Line[];
  /** 펜 끝을 묶는 세로 점선의 x(없으면 null) */
  pen: number | null;
  /** 극성 반전 칸: 보이는 정도(솟아오름), 판 자리로 돌아간 정도, 단추 상태 */
  tile: number;
  tileBack: number;
  btn: Pick<BoardState, 'name' | 'nameFlip' | 'nameYellow' | 'btnOn' | 'btnDown' | 'btnBounce' | 'btnRing' | 'stateFlip'>;
  /** 포인터 */
  ptr: Rect | null;
  ptrOp: number;
  /** 용어 풀이 딱지 한 줄(판 안 맨 아래)과 튀어나오는 크기 */
  tag: React.ReactNode;
  tagScale: number;
};

const Row: React.FC<{r: (typeof ROWS)['top']; u: number; label: [string, string]; lx: number; labOp: number}> = ({r, u, label, lx, labOp}) => {
  const [x, y, w, h] = lerpR(r.box[0], r.box[1], u);
  const cy = lerp(r.cy[0], r.cy[1], u);
  const x0 = lerp(740, lx, u); // 판의 칸 이름 자리에서 커진 자리로 같이 간다
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx={lerp(22, 30, u)} fill="#f1f2f4" stroke="#d5d8dd" strokeWidth={2} />
      <rect x={lerp(744, X0, u)} y={cy - 2} width={lerp(270, X1 - X0, u)} height={4} fill={GRAY} />
      <text x={x0} y={cy - 6} fontSize={30} fontWeight={700} fill={INK} fontFamily={FONT} opacity={labOp}>
        {label[0]}
      </text>
      <text x={x0} y={cy + 32} fontSize={30} fontWeight={700} fill={INK} fontFamily={FONT} opacity={labOp}>
        {label[1]}
      </text>
    </>
  );
};

export const Waves: React.FC<{s: WavesState}> = ({s}) => {
  const {zu} = s;
  const win = lerpR(SRC, DST, zu);
  const bg = clamp01(zu / 0.25);
  const lineOp = clamp01((zu - 0.15) / 0.35);
  const labOp = clamp01((zu - 0.7) / 0.3);
  const k = clamp01(s.tileBack);
  const tx = lerp(TILE_Z[0], TILE_B[0], k);
  const ty = lerp(TILE_Z[1], TILE_B[1], k);
  return (
    <>
      {zu > 0 ? (
        <div className="zwin" style={{left: win[0], top: win[1], width: win[2], height: win[3], borderRadius: lerp(24, 40, zu), background: `rgba(255,255,255,${bg})`}}>
          <svg className="abs" width={1080} height={1920} style={{left: -win[0], top: -win[1]}}>
            <Row r={ROWS.top} u={zu} label={['위 마이크', '파형']} lx={96} labOp={labOp} />
            <Row r={ROWS.mix} u={zu} label={['섞은', '소리']} lx={96} labOp={labOp} />
            <Row r={ROWS.bot} u={zu} label={['아래 마이크', '파형']} lx={254} labOp={labOp} />
            <g opacity={lineOp} fill="none" strokeLinecap="round" strokeLinejoin="round">
              {s.lines.map((l, i) => (
                <path key={i} d={hitPath(l.cy, l.a, l.p ?? 1)} stroke={l.color ?? INK} strokeWidth={l.width ?? 5} strokeDasharray={l.dashed ? '12 10' : undefined} />
              ))}
              <path d={hitPath(WCY.top, s.top, s.drawn)} stroke={s.yellow ? YELLOW : INK} strokeWidth={s.yellow ? 9 : 6} />
              <path d={hitPath(WCY.bot, s.bot, s.drawn)} stroke={s.yellow ? YELLOW : INK} strokeWidth={s.yellow ? 9 : 6} />
              {s.mixOn > 0 ? <path d={hitPath(WCY.mix, s.mix)} stroke={INK} strokeWidth={7} opacity={s.mixOn} /> : null}
              {s.red > 0 ? <rect x={X0} y={WCY.mix - 6} width={X1 - X0} height={12} rx={6} fill={RED} stroke="none" opacity={s.red} /> : null}
            </g>
            {s.pen !== null ? <line x1={s.pen} y1={420} x2={s.pen} y2={1160} stroke={YELLOW} strokeWidth={6} strokeDasharray="14 10" /> : null}
          </svg>
          {s.tag ? (
            <div className="ztag" style={{left: 525 - win[0], top: 1196 - win[1], transform: `translateX(-50%) scale(${s.tagScale})`}}>
              {s.tag}
            </div>
          ) : null}
        </div>
      ) : null}
      {s.frame > 0 ? <div className="zframe" style={{left: win[0] - 8, top: win[1] - 8, width: win[2] + 16, height: win[3] + 16, borderRadius: lerp(30, 46, zu), opacity: s.frame}} /> : null}
      {s.tile > 0 ? (
        <div className="tile" style={{left: tx, top: ty, width: 116, zIndex: 11, transform: `scaleY(${s.tile})`, opacity: Math.min(1, s.tile * 3)}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 116, height: 220}}>
            <PolButton s={s.btn} />
          </div>
        </div>
      ) : null}
      {s.ptr && s.ptrOp > 0 ? <div className="ptr" style={{left: s.ptr[0], top: s.ptr[1], width: s.ptr[2], height: s.ptr[3], opacity: s.ptrOp, zIndex: 12}} /> : null}
    </>
  );
};
