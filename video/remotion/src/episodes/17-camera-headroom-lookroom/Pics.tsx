import React from 'react';
import {Img, staticFile} from 'remotion';
import {SETS} from './people';

// 17 그림 부품. 좌표는 스토리보드 생성기(video/episodes/17-camera-headroom-lookroom/tools/gen.py)와 같은 1080×1920이다.
export const INK = '#15171a';
export const YEL = '#ffbe1a';
export const RED = '#f0443c';
export const DGRN = '#0a7548';
const M2 = '#c3c9d0';
const M3 = '#8d959f';

// 뷰파인더(16:9): x 90~990, y 430~936. 삼분할 선
export const VX = 90, VY = 430, VW = 900, VH = 506;
export const X1 = VX + VW / 3, X2 = VX + (VW * 2) / 3;
export const Y1 = Math.round(VY + VH / 3), Y2 = Math.round(VY + (VH * 2) / 3);
export const CY = VY + VH / 2;

// ── 사람(Blender EEVEE 툰 그림, tools/people.py) ──
// 벌(set)마다 카메라가 같아서 첫 프레임의 눈 자리 하나로 놓으면 프레임이 바뀌어도(입·걸음) 몸이 제자리다.
// H = 스토리보드의 머리 단위. 정수리~턱이 1.19H가 되게 줄인다.
export function placePerson(set: string, H: number, ex: number, ey: number) {
  const st = SETS[set];
  const a = Object.values(st.frames)[0];
  const k = (1.19 * H) / (a.chin[1] - a.crown[1]);
  const left = ex - k * a.eye[0];
  const top = ey - k * a.eye[1];
  return {k, left, top, w: st.size[0] * k, h: st.size[1] * k, crownY: top + k * a.crown[1], groundY: top + k * a.ground[1]};
}

export const Person: React.FC<{set: string; frame: string; H: number; ex: number; ey: number; dx?: number; dy?: number}> = ({set, frame, H, ex, ey, dx = 0, dy = 0}) => {
  const p = placePerson(set, H, ex, ey);
  return (
    <Img
      src={staticFile(`episodes/17-camera-headroom-lookroom/assets/3d/${set}/${frame}.png`)}
      style={{position: 'absolute', left: p.left + dx, top: p.top + dy, width: p.w, height: p.h, maxWidth: 'none'}}
    />
  );
};

// ── 딱지·표시 ──
const textW = (s: string, size: number) => [...s].reduce((w, ch) => w + (ch.charCodeAt(0) > 0x1100 ? 0.95 : 0.58), 0) * size;
type TagKind = 'ink' | 'red' | 'yellow' | 'white' | 'green';
const TAG: Record<TagKind, [string, string]> = {ink: [INK, '#fff'], red: [RED, '#fff'], yellow: [YEL, INK], white: ['#fff', INK], green: [DGRN, '#fff']};

/** 딱지(떠 있는 것, 그림자 3단). s = 크기 배율(0이면 안 보인다) */
export const Tag: React.FC<{x: number; y: number; text: string; kind?: TagKind; size?: number; s?: number}> = ({x, y, text, kind = 'ink', size = 32, s = 1}) => {
  if (s <= 0) return null;
  const [bg, fg] = TAG[kind];
  const w = Math.round(textW(text, size)) + 44;
  const h = size + 26;
  return (
    <div
      className="pill"
      style={{left: x, top: y, width: w, height: h, background: bg, color: fg, fontSize: size, border: kind === 'white' ? `3px solid ${INK}` : undefined,
        transform: `scale(${s})`, opacity: Math.min(1, s * 1.5)}}
    >
      {text}
    </div>
  );
};

const popT = (x: number, y: number, s: number) => `translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`;

export const Check: React.FC<{x: number; y: number; r?: number; s: number}> = ({x, y, r = 32, s}) =>
  s <= 0 ? null : (
    <g className="sh3" transform={popT(x, y, s)}>
      <circle cx={x} cy={y} r={r} fill={DGRN} stroke={INK} strokeWidth={3} />
      <path d={`M${x - r * 0.45} ${y} L${x - r * 0.1} ${y + r * 0.35} L${x + r * 0.5} ${y - r * 0.35}`} fill="none" stroke="#fff" strokeWidth={r * 0.22} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

export const Cross: React.FC<{x: number; y: number; r?: number; s: number}> = ({x, y, r = 30, s}) =>
  s <= 0 ? null : (
    <g className="sh3" transform={popT(x, y, s)}>
      <circle cx={x} cy={y} r={r} fill={RED} stroke={INK} strokeWidth={3} />
      <path d={`M${x - r * 0.38} ${y - r * 0.38} L${x + r * 0.38} ${y + r * 0.38} M${x + r * 0.38} ${y - r * 0.38} L${x - r * 0.38} ${y + r * 0.38}`} stroke="#fff" strokeWidth={r * 0.22} strokeLinecap="round" />
    </g>
  );

export const Badge: React.FC<{x: number; y: number; n: number; r?: number; s: number}> = ({x, y, n, r = 38, s}) =>
  s <= 0 ? null : (
    <g className="sh3" transform={popT(x, y, s)}>
      <circle cx={x} cy={y} r={r} fill={YEL} stroke={INK} strokeWidth={4} />
      <text x={x} y={y + r * 0.42} fontSize={r * 1.2} fontWeight={900} fill={INK} textAnchor="middle">
        {n}
      </text>
    </g>
  );

/** 곧은 화살표 하나 */
export const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; col?: string; w?: number; op?: number}> = ({x1, y1, x2, y2, col = YEL, w = 10, op = 1}) => {
  if (op <= 0) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = x2 - 30 * Math.cos(a), hy = y2 - 30 * Math.sin(a);
  const px = -Math.sin(a), py = Math.cos(a);
  return (
    <g opacity={op}>
      <path d={`M${x1} ${y1} L${hx} ${hy}`} stroke={INK} strokeWidth={w + 6} strokeLinecap="round" />
      <path d={`M${x1} ${y1} L${hx} ${hy}`} stroke={col} strokeWidth={w} strokeLinecap="round" />
      <path d={`M${x2} ${y2} L${hx + 18 * px} ${hy + 18 * py} L${hx - 18 * px} ${hy - 18 * py}Z`} fill={col} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

/** 빈 곳 칠: 노랑(알맞은 빈 곳) / 빨강(너무 많거나 막힘). 화면에 붙어 그림자 없음 */
export const Shade: React.FC<{x: number; y: number; w: number; h: number; red?: boolean; op?: number}> = ({x, y, w, h, red, op = 1}) => {
  if (op <= 0 || w <= 6 || h <= 6) return null;
  const col = red ? RED : YEL;
  return (
    <g opacity={op}>
      <rect x={x} y={y} width={w} height={h} fill={col} opacity={red ? 0.24 : 0.32} />
      <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} fill="none" stroke={col} strokeWidth={5} strokeDasharray="14 10" />
    </g>
  );
};

/** 눈 자리 고리(얼굴을 가리지 않게 속이 빈 고리) */
export const EyeRing: React.FC<{x: number; y: number; red?: boolean; op?: number; s?: number}> = ({x, y, red, op = 1, s = 1}) =>
  op <= 0 ? null : (
    <g opacity={op} transform={popT(x, y, s)}>
      <circle cx={x} cy={y} r={20} fill="none" stroke={INK} strokeWidth={8} />
      <circle cx={x} cy={y} r={20} fill="none" stroke={red ? RED : YEL} strokeWidth={4.5} />
    </g>
  );

/** 뷰파인더 격자(삼분할 점선). h = 가로선 보임, v = 세로선 보임, line1 = 위쪽 선 노랑(굵기 배율 bold) */
export const Grid: React.FC<{h: number; v: number; line1: number; bold?: number; flash?: number}> = ({h, v, line1, bold = 0, flash = 0}) => {
  const L = (x1: number, y1: number, x2: number, y2: number, op: number, key: string) =>
    op <= 0 ? null : (
      <g key={key} opacity={op}>
        <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke="#fff" strokeWidth={6} opacity={0.9} />
        <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={INK} strokeWidth={2.5} strokeDasharray="16 12" opacity={0.55 + 0.45 * flash} />
      </g>
    );
  return (
    <g>
      {L(VX, Y1, VX + VW, Y1, h, 'a')}
      {L(VX, Y2, VX + VW, Y2, h, 'b')}
      {L(X1, VY, X1, VY + VH, v, 'c')}
      {L(X2, VY, X2, VY + VH, v, 'd')}
      {line1 > 0 ? (
        <g opacity={line1}>
          <path d={`M${VX} ${Y1} H${VX + VW}`} stroke={INK} strokeWidth={10 + 4 * bold} />
          <path d={`M${VX} ${Y1} H${VX + VW}`} stroke={YEL} strokeWidth={5.5 + 3 * bold} />
        </g>
      ) : null}
    </g>
  );
};

/** 헤드룸을 재는 작은 자(s3) */
export const Ruler: React.FC<{top: number; op: number}> = ({top, op}) =>
  op <= 0 ? null : (
    <g className="sh3" opacity={op}>
      <rect x={930} y={VY} width={38} height={top - VY} fill="#fff" stroke={INK} strokeWidth={3} />
      {Array.from({length: Math.max(0, Math.floor((top - VY) / 12))}, (_, i) => (
        <path key={i} d={`M930 ${VY + 12 * i} h${i % 2 ? 14 : 22}`} stroke={INK} strokeWidth={2} />
      ))}
    </g>
  );

// ── 방송 카메라(뒤에서 본 모습). 로고·모델명·화면 UI 없음 ──
export type Cam = {cx: number; ty: number; s: number; pan?: number; barDx?: number; barDy?: number; zoom?: 'T' | 'W' | null; move?: 'down' | 'up' | 'left' | 'right' | null; moveOp?: number};

export const Camera: React.FC<{c: Cam}> = ({c}) => {
  const {cx, ty, s, pan = 0, barDx = 0, barDy = 0, zoom = null, move = null, moveOp = 0} = c;
  const hy = ty + 198 * s;
  const ox = pan * 26 * s;
  const bx0 = cx + 60 * s, by0 = ty + 178 * s;
  const ex = cx + 330 * s + barDx, ey = ty + 250 * s + barDy;
  const gx = bx0 + (ex - bx0) * 0.72, gy = by0 + (ey - by0) * 0.72;
  const zx = gx + (ex - gx) * 0.4, zy = gy + (ey - gy) * 0.4 - 26 * s;
  const sx = cx + (pan > 0 ? 120 * s : -120 * s) + ox;
  const side = 46 * s * Math.abs(pan) * (pan > 0 ? 1 : -1);
  const mx = cx + ox, my = ty + 66 * s;
  const d = move ? {down: [0, -40, 0, 60], up: [0, 60, 0, -40], left: [60, 0, -60, 0], right: [-60, 0, 60, 0]}[move] : null;
  return (
    <g>
      {[[-190, 300], [190, 300], [12, 330]].map(([dx, dy], i) => (
        <path key={i} d={`M${cx} ${hy} L${cx + dx * s} ${hy + dy * s}`} stroke="#3a3f45" strokeWidth={16 * s} strokeLinecap="round" />
      ))}
      <g className="sh2">
        <rect x={cx - 72 * s} y={ty + 150 * s} width={144 * s} height={52 * s} rx={12 * s} fill={M2} stroke={INK} strokeWidth={3} />
        <rect x={cx - 92 * s} y={ty + 132 * s} width={184 * s} height={20 * s} fill={M3} stroke={INK} strokeWidth={2.5} />
        {Math.abs(pan) > 0.05 ? (
          <path d={`M${sx} ${ty + 6 * s} L${sx + side} ${ty + 20 * s} L${sx + side} ${ty + 120 * s} L${sx} ${ty + 132 * s}Z`} fill="#3a3f45" stroke={INK} strokeWidth={2.5} />
        ) : null}
        <rect x={cx - 120 * s + ox} y={ty} width={240 * s} height={132 * s} rx={18 * s} fill="#4b5058" stroke={INK} strokeWidth={3} />
        <rect x={cx - 98 * s + ox} y={ty + 20 * s} width={124 * s} height={80 * s} rx={8 * s} fill="#2d3138" stroke={INK} strokeWidth={2} />
        <rect x={cx + 44 * s + ox} y={ty + 30 * s} width={56 * s} height={24 * s} rx={6 * s} fill="#3a3f45" />
        <path d={`M${cx - 80 * s + ox} ${ty + 2 * s} L${cx - 80 * s + ox} ${ty - 34 * s} L${cx + 70 * s + ox} ${ty - 34 * s} L${cx + 70 * s + ox} ${ty + 2 * s}`} fill="none" stroke="#3a3f45" strokeWidth={16 * s} strokeLinejoin="round" />
      </g>
      <g className="sh3">
        <path d={`M${bx0} ${by0} L${ex} ${ey}`} stroke={INK} strokeWidth={20 * s} strokeLinecap="round" />
        <path d={`M${gx} ${gy} L${ex} ${ey}`} stroke="#2d3138" strokeWidth={34 * s} strokeLinecap="round" />
        {(['W', 'T'] as const).map((k, i) => (
          <g key={k}>
            <rect x={zx - 34 * s + i * 36 * s} y={zy - 14 * s} width={32 * s} height={26 * s} rx={6 * s} fill={zoom === k ? YEL : M2} stroke={INK} strokeWidth={2} />
            <text x={zx - 18 * s + i * 36 * s} y={zy + 6 * s} fontSize={20 * s + 4} fontWeight={800} fill={INK} textAnchor="middle">
              {k}
            </text>
          </g>
        ))}
      </g>
      {d ? <Arrow x1={mx + d[0] * s} y1={my + d[1] * s} x2={mx + d[2] * s} y2={my + d[3] * s} w={9} op={moveOp} /> : null}
    </g>
  );
};

export const CAM_B = {cx: 330, ty: 990, s: 0.72};

// ── 그림 A: 무대(벽·바닥) 위 세 사람과 앞쪽 방송 카메라 ──
export const MusicStand: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g className="sh2">
    <path d={`M${x - 70 * s} ${y - 40 * s} L${x + 70 * s} ${y - 52 * s} L${x + 76 * s} ${y + 40 * s} L${x - 64 * s} ${y + 50 * s}Z`} fill="#fff" stroke={INK} strokeWidth={3} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M${x - 50 * s} ${y + (-22 + 16 * i) * s} L${x + 52 * s} ${y + (-30 + 16 * i) * s}`} stroke={M3} strokeWidth={2} />
    ))}
    <path d={`M${x + 4 * s} ${y + 46 * s} L${x + 4 * s} ${y + 250 * s} M${x + 4 * s} ${y + 250 * s} L${x - 50 * s} ${y + 285 * s} M${x + 4 * s} ${y + 250 * s} L${x + 58 * s} ${y + 285 * s}`} stroke={INK} strokeWidth={5 * s} strokeLinecap="round" />
  </g>
);

export type Rect = [number, number, number, number];
export const FRAMES: Record<'singer' | 'pastor' | 'leader', Rect> = {singer: [165, 560, 260, 146], pastor: [420, 545, 250, 141], leader: [720, 560, 260, 146]};

export type AState = {aim: Rect | null; aimDash: boolean; aimOp: number; hop: Rect | null; hopOp: number; leaderFrame: string; names: number[]; namesPulse: number};

export const PicA: React.FC<{s: AState}> = ({s}) => (
  <>
    <div className="abs" style={{left: 60, top: 400, width: 960, height: 880, background: '#ece6dc'}} />
    <div className="abs" style={{left: 60, top: 940, width: 960, height: 340, background: '#d6cbbb', borderTop: '4px solid #b9ad9b'}} />
    <div className="abs" style={{left: 60, top: 1010, width: 960, height: 270, background: '#c4b8a6', borderTop: '4px solid #9e927f'}} />
    <svg className="layer" viewBox="0 0 1080 1920">
      <MusicStand x={150} y={745} s={0.75} />
    </svg>
    <Person set="aS" frame="singer" H={46} ex={268} ey={640} />
    <Person set="aP" frame="pastor" H={46} ex={545} ey={628} />
    <Person set="lW" frame={s.leaderFrame} H={46} ex={838} ey={640} />
    <svg className="layer" viewBox="0 0 1080 1920" fontFamily="Pretendard Variable, sans-serif">
      <Camera c={{cx: 540, ty: 1080, s: 0.62}} />
      {s.aim && s.aimOp > 0 ? (
        <g opacity={s.aimOp}>
          <path d={`M540 1086 L${s.aim[0] + 20} ${s.aim[1] + s.aim[3]} M540 1086 L${s.aim[0] + s.aim[2] - 20} ${s.aim[1] + s.aim[3]}`} stroke={YEL} strokeWidth={4} strokeDasharray="6 10" opacity={0.9} />
          <rect x={s.aim[0]} y={s.aim[1]} width={s.aim[2]} height={s.aim[3]} rx={14} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray={s.aimDash ? '18 12' : undefined} />
        </g>
      ) : null}
      {s.hop && s.hopOp > 0 ? (
        <rect x={s.hop[0]} y={s.hop[1]} width={s.hop[2]} height={s.hop[3]} rx={14} fill="none" stroke="#fff" strokeWidth={8} strokeDasharray="18 12" opacity={s.hopOp} />
      ) : null}
    </svg>
    <Tag x={96} y={1196} text="방송 카메라" kind="white" size={28} />
    <Tag x={400} y={466} text="헤드룸" kind="yellow" size={30} s={s.names[0] * (1 + 0.15 * s.namesPulse)} />
    <Tag x={120} y={480} text="루킹룸" kind="yellow" size={30} s={s.names[1] * (1 + 0.15 * s.namesPulse)} />
    <Tag x={720} y={480} text="리드룸" kind="yellow" size={30} s={s.names[2] * (1 + 0.15 * s.namesPulse)} />
  </>
);
