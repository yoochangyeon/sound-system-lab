import React from 'react';
import type {Cam} from './motion';

/*
 * 두 줄 견주기 판(22편에서 만들고 19편이 같이 쓴다). 밸런스 연결을 「보내는 쪽 → 위 줄 · 아래 줄 → 받는 쪽」으로 그린다.
 * 모든 값은 장면이 시각 t로 계산해 넘긴다(이 부품은 그리기만 한다). 좌표는 1080×1920 화면 좌표, 기본 자리는 흰 판(y 400~1280) 안.
 *
 * - 물결: 소리(초록). 위 줄은 amp, 아래 줄은 amp × loSign(−1이면 위아래 뒤집혀 보낸 것). flow로 흐른다
 * - 잡음: spikes. 줄 위의 빨간 톱니. up · lo = 위 줄 · 아래 줄에서의 방향(+1 위, −1 아래, 0 없음). 선 구간(x < 받는 쪽)이면 그대로,
 *   받는 쪽 안(x ≥ recv.x)이면 받는 쪽이 아래 줄을 다시 뒤집는 정도(recvFlip)와 합치기(merge)를 따른다
 * - 받는 쪽 안: 두 줄이 이어 들어와 recvFlip(0→1)으로 아래 줄을 위아래로 다시 뒤집고, merge(0→1)로 가운데 한 줄로 합친다.
 *   합친 줄 = 위 줄 + 아래 줄(물결 높이도, 톱니도 더한다). 똑같이 묻은 잡음이 뒤집혀 더해지면 0이 되고 resid만큼 작은 점이 남는다
 * 쓰는 법: <TwoLine {...값} /> 를 판 svg 안에 둔다. 19편처럼 잡음이 보내기 전부터 섞였으면 spikes에 {up: 1, lo: -1}(소리와 같이 뒤집힘)을 준다.
 */

const INK = '#15171a';
const GRN = '#14c476';
const RED = '#f0443c';
const YEL = '#ffbe1a';
const LBL = '#555b64';

export type TwoLineGeo = {
  send: {x: number; y: number; w: number; h: number};
  lane: {x0: number; x1: number; up: number; lo: number; h: number};
  recv: {x: number; y: number; w: number; h: number};
  mid: number;
};
export const TWO_LINE: TwoLineGeo = {
  send: {x: 90, y: 540, w: 150, h: 400},
  lane: {x0: 262, x1: 628, up: 640, lo: 840, h: 124},
  recv: {x: 650, y: 540, w: 300, h: 400},
  mid: 740,
};

export type Spike = {x: number; up: number; lo: number; drop?: number; h?: number};
export type TwoLineProps = {
  g?: TwoLineGeo;
  amp?: number;
  len?: number;
  flow?: number;
  /** 선 구간에서 물결이 보내는 쪽부터 어디까지 왔나(0~1) */
  reach?: number;
  /** 아래 줄 소리의 방향(1 → −1로 바뀌는 동안 납작해졌다가 뒤집힌다) */
  loSign?: number;
  /** 받는 쪽이 켜진 정도(0 회색 「?」 → 1 흰색) */
  recvOn?: number;
  /** 받는 쪽 안의 두 줄이 보이는 정도 */
  recvShow?: number;
  recvFlip?: number;
  merge?: number;
  spikes?: Spike[];
  resid?: number;
  /** 꼬임 표시: [보이는 정도, 돈 정도(0~1 = 한 바퀴)] */
  twist?: [number, number];
  /** 두 줄을 같이 지나가는 초록 구슬(0~1), 없으면 null */
  bead?: number | null;
  recvRing?: number;
  ringColor?: string;
  laneRing?: {up?: number; lo?: number};
  labels?: {send?: string; recv?: string; recvSub?: string; up?: string; lo?: string};
  sendIcon?: React.ReactNode;
  cam?: Cam;
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, u: number) => {
  const x = clamp01((u - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const mix = (a: string, b: string, u: number) => {
  const p = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * u).toString(16).padStart(2, '0')).join('');
};

/** 물결 높이(위로 +). 줄 가운데 cy에서 뺀다 */
const sinAt = (x: number, amp: number, len: number, flow: number) => amp * Math.sin((2 * Math.PI * (x - flow)) / len);
const wavePath = (x0: number, x1: number, cy: number, amp: number, len: number, flow: number) => {
  let d = '';
  for (let x = x0; x <= x1 + 0.1; x += 4) d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + (cy - sinAt(x, amp, len, flow)).toFixed(1);
  return d;
};
/** 톱니(빨강): x 가운데, 바닥 y, 방향 d(+1 위 · −1 아래, 사이 값이면 그만큼 납작) */
const SPK: [number, number][] = [
  [-30, 0],
  [-20, 0.45],
  [-11, 0.1],
  [-3, 1],
  [6, 0.15],
  [15, 0.62],
  [24, 0.05],
  [30, 0],
];
export const SpikeMark: React.FC<{x: number; y: number; d: number; h?: number; op?: number}> = ({x, y, d, h = 56, op = 1}) => {
  if (op <= 0 || Math.abs(d) < 0.02) return null;
  const pts = SPK.map(([dx, k]) => `${(x + dx).toFixed(1)},${(y - k * h * d).toFixed(1)}`).join(' ');
  return (
    <g opacity={op} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <polyline points={pts} stroke={INK} strokeWidth={13} />
      <polyline points={pts} stroke={RED} strokeWidth={8} />
    </g>
  );
};
export const WaveLine: React.FC<{d: string; op?: number; w?: number}> = ({d, op = 1, w = 9}) =>
  op <= 0 ? null : (
    <g opacity={op} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + 5} />
      <path d={d} stroke={GRN} strokeWidth={w} />
    </g>
  );

/** 판에 놓인 상자(보내는 쪽 · 받는 쪽): 면 밝기 셋 + 바닥 그늘 두 겹 */
const Floor: React.FC<{x: number; y: number; w: number; h?: number}> = ({x, y, w, h = 14}) => (
  <g fill={INK}>
    <ellipse cx={x + w * 0.08} cy={y + h * 0.9} rx={w * 0.62} ry={h * 1.6} opacity={0.17} filter="url(#sh-soft)" />
    <ellipse cx={x + w * 0.04} cy={y + h * 0.3} rx={w * 0.52} ry={h * 0.7} opacity={0.36} filter="url(#sh-contact)" />
  </g>
);
export const PanelBox: React.FC<{x: number; y: number; w: number; h: number; fill?: string; edge?: string; dash?: boolean}> = ({x, y, w, h, fill = '#f4f6f8', edge = INK, dash}) => (
  <g>
    <Floor x={x + w / 2} y={y + h} w={w} h={12} />
    <rect x={x} y={y} width={w} height={h} rx={24} fill={fill} />
    <rect x={x + 3} y={y + 3} width={w - 6} height={26} rx={21} fill="#fff" opacity={0.85} />
    <rect x={x + w - 15} y={y + 18} width={12} height={h - 36} fill="#000" opacity={0.05} />
    <rect x={x + 3} y={y + h - 22} width={w - 6} height={19} rx={16} fill="#000" opacity={0.07} />
    <rect x={x + 14} y={y + 7} width={w - 28} height={5} rx={2.5} fill="#fff" />
    <rect x={x} y={y} width={w} height={h} rx={24} fill="none" stroke={edge} strokeWidth={4} strokeDasharray={dash ? '14 10' : undefined} />
  </g>
);

// ── 카메라를 아는 이름표: 판 밖이나 버튼 기둥(x 960~)에 걸치면 사라진다(반쯤 잘린 글자를 두지 않는다) ──
const textW = (s: string, size: number) => [...s].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? size * 0.98 : size * 0.58), 0);
export const CamLabel: React.FC<{x: number; y: number; s: string; cam?: Cam; size?: number; fill?: string; op?: number; anchor?: 'start' | 'middle'; w?: number}> = ({
  x,
  y,
  s,
  cam = {k: 1, x: 540, y: 840},
  size = 30,
  fill = INK,
  op = 1,
  anchor = 'middle',
  w = 800,
}) => {
  const tw = textW(s, size);
  const l = anchor === 'middle' ? x - tw / 2 : x;
  const r = l + tw;
  const v = {x0: cam.x - (cam.x - 60) / cam.k, x1: cam.x + (1020 - cam.x) / cam.k, y0: cam.y - (cam.y - 400) / cam.k, y1: cam.y + (1280 - cam.y) / cam.k};
  const sr = cam.x + (r - cam.x) * cam.k;
  const m = Math.min(l - v.x0, v.x1 - r, y - size - v.y0, v.y1 - (y + 6), 958 - sr);
  const o = op * clamp01(m / 6);
  return o <= 0 ? null : (
    <text x={x} y={y} fontSize={size} fontWeight={w} fill={fill} textAnchor={anchor} opacity={o}>
      {s}
    </text>
  );
};

export const TwoLine: React.FC<TwoLineProps> = ({
  g = TWO_LINE,
  amp = 34,
  len = 150,
  flow = 0,
  reach = 1,
  loSign = 1,
  recvOn = 1,
  recvShow = 0,
  recvFlip = 0,
  merge = 0,
  spikes = [],
  resid = 0,
  twist = [0, 0],
  bead = null,
  recvRing = 0,
  ringColor = GRN,
  laneRing = {},
  labels = {},
  sendIcon,
  cam,
}) => {
  const {send, lane, recv, mid} = g;
  const L = {send: '보내는 쪽', recv: '받는 쪽', recvSub: '마이크 입력', up: '위 줄', lo: '아래 줄', ...labels};
  const hh = lane.h / 2;
  const xr = lane.x0 + (lane.x1 - lane.x0) * clamp01(reach);
  const rx0 = recv.x + 22;
  const rx1 = recv.x + recv.w - 22;
  const flip = Math.cos(Math.PI * clamp01(recvFlip));
  const loEff = loSign * flip;
  const cyU = lane.up + (mid - lane.up) * smooth(0, 1, merge);
  const cyL = lane.lo + (mid - lane.lo) * smooth(0, 1, merge);
  const sepOp = recvShow * (1 - smooth(0.78, 1, merge));
  const sumOp = recvShow * smooth(0.78, 1, merge);
  const inRecv = (s: Spike) => s.x >= recv.x;
  const rOn = clamp01(recvOn);
  return (
    <g>
      {/* 줄 자리(판에 그려진 것이라 그늘 없음) */}
      {[lane.up, lane.lo].map((cy, i) => (
        <g key={cy}>
          <rect x={lane.x0 - 6} y={cy - hh} width={lane.x1 - lane.x0 + 12} height={lane.h} rx={22} fill="#eceef1" />
          <line x1={send.x + send.w} y1={cy} x2={recv.x} y2={cy} stroke="#b9bfc6" strokeWidth={5} />
          {(i === 0 ? laneRing.up : laneRing.lo) ? (
            <rect x={lane.x0 - 16} y={cy - hh - 10} width={lane.x1 - lane.x0 + 32} height={lane.h + 20} rx={30} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={i === 0 ? laneRing.up : laneRing.lo} />
          ) : null}
        </g>
      ))}
      <CamLabel x={lane.x0 + 4} y={lane.up - hh - 14} s={L.up} cam={cam} size={28} fill={LBL} anchor="start" w={700} />
      <CamLabel x={lane.x0 + 4} y={lane.lo - hh - 14} s={L.lo} cam={cam} size={28} fill={LBL} anchor="start" w={700} />
      {/* 선 구간의 물결과 톱니 */}
      {reach > 0 ? (
        <>
          <WaveLine d={wavePath(lane.x0, xr, lane.up, amp, len, flow)} />
          <WaveLine d={wavePath(lane.x0, xr, lane.lo, amp * loSign, len, flow)} />
        </>
      ) : null}
      {spikes
        .filter((s) => !inRecv(s))
        .map((s, i) => {
          const dr = s.drop ?? 1;
          const off = -150 * (1 - dr);
          return (
            <g key={'c' + i} opacity={clamp01(dr * 3)}>
              <SpikeMark x={s.x} y={lane.up - sinAt(s.x, amp, len, flow) + off} d={s.up} h={s.h} />
              <SpikeMark x={s.x} y={lane.lo - sinAt(s.x, amp * loSign, len, flow) + off} d={s.lo} h={s.h} />
            </g>
          );
        })}
      {/* 꼬임 표시 */}
      {twist[0] > 0 ? (
        // 꼬인 두 줄(흰 줄 · 회색 줄이 엇갈린다). twist[1]만큼 꼬임이 옆으로 흐른다
        <g opacity={twist[0]} fill="none" strokeLinecap="round">
          {[0, 1].map((k) => {
            const cx = (lane.x0 + lane.x1) / 2 + 30; // 「아래 줄」 이름표를 비켜 간다
            let d = '';
            for (let x = -110; x <= 110; x += 4) d += (d ? "L" : "M") + (cx + x) + ' ' + (mid + (k ? -1 : 1) * 15 * Math.sin((2 * Math.PI * x) / 70 + 2 * Math.PI * twist[1])).toFixed(1);
            return (
              <g key={k}>
                <path d={d} stroke={INK} strokeWidth={13} />
                <path d={d} stroke={k ? '#b8bec6' : '#fff'} strokeWidth={7} />
              </g>
            );
          })}
        </g>
      ) : null}
      {/* 보내는 쪽 */}
      <PanelBox x={send.x} y={send.y} w={send.w} h={send.h} />
      {sendIcon}
      <CamLabel x={send.x + send.w / 2} y={send.y - 18} s={L.send} cam={cam} size={30} />
      {/* 받는 쪽 */}
      <PanelBox x={recv.x} y={recv.y} w={recv.w} h={recv.h} fill={mix('#d5d9de', '#f4f6f8', rOn)} edge={mix('#9aa1a9', INK, rOn)} dash={rOn < 1} />
      {rOn < 1 ? (
        <text x={recv.x + recv.w / 2} y={mid + 34} fontSize={96} fontWeight={900} fill="#9aa1a9" textAnchor="middle" opacity={1 - rOn}>
          ?
        </text>
      ) : null}
      {sepOp > 0 ? (
        <>
          <WaveLine d={wavePath(rx0, rx1, cyU, amp, len, flow)} op={sepOp} />
          <WaveLine d={wavePath(rx0, rx1, cyL, amp * loEff, len, flow)} op={sepOp} />
        </>
      ) : null}
      {sumOp > 0 ? <WaveLine d={wavePath(rx0, rx1, mid, amp * (1 + loEff), len, flow)} op={sumOp} w={11} /> : null}
      {spikes.filter(inRecv).map((s, i) => {
        const dU = s.up;
        const dL = s.lo * flip;
        return (
          <g key={'r' + i}>
            {sepOp > 0 ? (
              <>
                <SpikeMark x={s.x} y={cyU - sinAt(s.x, amp, len, flow)} d={dU} h={s.h} op={sepOp} />
                <SpikeMark x={s.x} y={cyL - sinAt(s.x, amp * loEff, len, flow)} d={dL} h={s.h} op={sepOp} />
              </>
            ) : null}
            {sumOp > 0 ? <SpikeMark x={s.x} y={mid - sinAt(s.x, amp * (1 + loEff), len, flow)} d={(dU + dL) / 2} h={(s.h ?? 56) * 1.6} op={sumOp} /> : null}
            {resid > 0 && sumOp > 0 ? <circle cx={s.x} cy={mid - sinAt(s.x, amp * (1 + loEff), len, flow) - 4} r={7} fill={RED} stroke={INK} strokeWidth={3} opacity={resid * sumOp} /> : null}
          </g>
        );
      })}
      <CamLabel x={recv.x + recv.w / 2} y={recv.y - 18} s={L.recv} cam={cam} size={30} op={0.4 + 0.6 * rOn} />
      <CamLabel x={recv.x + recv.w / 2} y={recv.y + recv.h - 26} s={L.recvSub} cam={cam} size={26} fill={LBL} op={rOn} w={700} />
      {recvRing > 0 ? <rect x={recv.x - 14} y={recv.y - 14} width={recv.w + 28} height={recv.h + 28} rx={34} fill="none" stroke={ringColor} strokeWidth={9} opacity={recvRing} /> : null}
      {/* 같이 지나가는 구슬 */}
      {bead !== null && bead > 0 && bead < 1
        ? (() => {
            const x = send.x + send.w + (recv.x - send.x - send.w) * bead;
            return (
              <g filter="url(#sh-lift)">
                <line x1={x} y1={lane.up} x2={x} y2={lane.lo} stroke={GRN} strokeWidth={8} strokeDasharray="10 8" />
                {[lane.up, lane.lo].map((cy) => (
                  <g key={cy}>
                    <circle cx={x} cy={cy} r={20} fill={GRN} stroke={INK} strokeWidth={4} />
                    <ellipse cx={x - 6} cy={cy - 7} rx={6} ry={3} fill="#fff" opacity={0.7} />
                  </g>
                ))}
              </g>
            );
          })()
        : null}
    </g>
  );
};
