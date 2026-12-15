import React from 'react';
import {CABLE, Floor, GRN, INK, LBL, RED, YEL} from '../15-phantom-power-48v/Draw';

// 22 물건 그림. 좌표는 1080×1920 화면 좌표. 빛은 왼쪽 위 하나(스킬 video-screen-rules 5절):
// 금속 원통은 위 밝은 띠 · 빛줄기 · 본그늘 · 아래 되비친 빛, 상자는 면 밝기 셋, 바닥 그늘 두 겹(Floor), 떠 있는 것은 #sh-lift.
// 55 플러그는 19편 TsPlug(사이트 그림 F6-3을 실물 6.35mm TS 비율로 다듬은 것)를 옮겨 TRS(링 하나 더)를 더했다.
// XLR은 흔한 금속 무대용 선 플러그(수: 핀 셋이 금속 껍데기 안쪽에 들어가 있다, 걸쇠 홈 하나)의 생김새만 그렸다. 로고 · 모델명은 없다.
// 19편 · 20편 파일은 다른 세션이 고치는 중이라 가져다 쓰지 않고 필요한 것만 옮겨 왔다(건반 · 손 마이크).
export {CABLE, GRN, INK, LBL, RED, YEL};
const M1 = '#eef1f4';
const M2 = '#c3c9d0';
const M3 = '#8d959f';

/** 원통 금속 토막(옆모습) */
const Cyl: React.FC<{x0: number; x1: number; h: number; w: number; c?: [string, string, string]}> = ({x0, x1, h, w, c = [M1, M2, M3]}) => {
  const y = -h / 2, W = x1 - x0;
  return (
    <g>
      <rect x={x0} y={y} width={W} height={h} fill={c[1]} />
      <rect x={x0} y={y} width={W} height={h * 0.3} fill={c[0]} />
      <rect x={x0} y={y + h * 0.14} width={W} height={Math.max(1, h * 0.09)} fill="#fff" opacity={0.9} />
      <rect x={x0} y={y + h * 0.6} width={W} height={h * 0.26} fill={c[2]} />
      <rect x={x0} y={y + h * 0.86} width={W} height={h * 0.08} fill={c[1]} />
      <rect x={x0} y={y} width={W} height={h} fill="none" stroke={INK} strokeWidth={w} />
    </g>
  );
};

// ── 55 플러그(6.35mm) 옆모습: 팁 끝이 (x, y), ang 0이면 오른쪽을 본다. 지역 1mm ≈ 3.15(금속 축 굵기 20 = 6.35mm) ──
// TS: 팁 0~−25 · 검은 띠 −32~−25 · 슬리브 −104~−32. TRS: 팁 0~−25 · 띠 −32~−25 · 링 −56~−32 · 띠 −63~−56 · 슬리브 −104~−63
export const PLUG = {tip: [0, -25], band1: [-32, -25], ring: [-56, -32], band2: [-63, -56], sleeve: [-104, -32], body: [-236, -122], tail: -310};
export const Plug55: React.FC<{x: number; y: number; sc: number; ang?: number; cable?: number; trs?: boolean; bandRing?: number; ringC?: string}> = ({x, y, sc, ang = 0, cable = 0, trs = false, bandRing = 0, ringC = YEL}) => {
  const w = Math.min(3 / sc, 4);
  const c0 = -374 - cable;
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${sc})`}>
      <rect x={c0} y={-9} width={-306 - c0} height={18} fill="#2a2e33" stroke={INK} strokeWidth={w} />
      <rect x={c0} y={-6} width={-306 - c0} height={3} fill="#fff" opacity={0.25} />
      <path d="M-310 -12 L-236 -18 L-236 18 L-310 12 Z" fill="#2a2e33" stroke={INK} strokeWidth={w} strokeLinejoin="round" />
      <path d="M-304 -10 L-240 -15" stroke="#fff" strokeWidth={w * 0.8} opacity={0.22} />
      {[...Array(6)].map((_, i) => {
        const xx = -300 + i * 11;
        const hh = 12 + ((xx + 310) / 74) * 6;
        return <line key={i} x1={xx} y1={-hh + 2} x2={xx} y2={hh - 2} stroke="#4c535b" strokeWidth={w * 0.8} />;
      })}
      <Cyl x0={-236} x1={-122} h={40} w={w} />
      {[...Array(13)].map((_, i) => (
        <line key={i} x1={-212 + i * 5} y1={-19} x2={-212 + i * 5} y2={19} stroke={M3} strokeWidth={w * 0.45} />
      ))}
      <line x1={-224} y1={-20} x2={-224} y2={20} stroke={INK} strokeWidth={w * 0.6} />
      <line x1={-138} y1={-20} x2={-138} y2={20} stroke={INK} strokeWidth={w * 0.6} />
      <path d="M-122 -20 L-110 -14 L-110 14 L-122 20 Z" fill={M2} stroke={INK} strokeWidth={w} strokeLinejoin="round" />
      <path d="M-122 -20 L-110 -14 L-110 -9 L-122 -12 Z" fill={M1} />
      <Cyl x0={-110} x1={-104} h={26} w={w * 0.8} />
      {trs ? (
        <>
          <Cyl x0={-104} x1={-63} h={20} w={w} />
          <rect x={-63} y={-10} width={7} height={20} fill={INK} />
          <Cyl x0={-56} x1={-32} h={20} w={w} />
        </>
      ) : (
        <Cyl x0={-104} x1={-32} h={20} w={w} />
      )}
      <rect x={-32} y={-10} width={7} height={20} fill={INK} />
      <rect x={-32} y={-8} width={7} height={2} fill="#fff" opacity={0.25} />
      <Cyl x0={-25} x1={-16} h={20} w={w * 0.8} />
      <Cyl x0={-16} x1={-11} h={13} w={w * 0.7} />
      <path d="M-11 -10 C-4 -10 0 -5 0 0 C0 5 -4 10 -11 10 Z" fill={M2} stroke={INK} strokeWidth={w * 0.8} strokeLinejoin="round" />
      <path d="M-11 -10 C-6 -10 -2.5 -7.5 -1.2 -4 L-11 -4 Z" fill={M1} />
      <ellipse cx={-7} cy={-5.5} rx={3} ry={1.4} fill="#fff" opacity={0.85} />
      {bandRing > 0 ? (
        <g fill="none" stroke={ringC} strokeWidth={5 / sc * 1.6} opacity={bandRing}>
          <rect x={-38} y={-19} width={19} height={38} rx={6} />
          {trs ? <rect x={-69} y={-19} width={19} height={38} rx={6} /> : null}
        </g>
      ) : null}
    </g>
  );
};

// ── XLR 수 플러그: 앞 테두리 가운데가 (x, y), ang 0이면 핀 쪽이 오른쪽. 지역: 금속 껍데기 −200~0(굵기 70) · 고무 꼬리 −300~−200 · 선 ──
// face = 앞면이 보이는 정도(0 옆모습 ~ 1 비스듬히 3/4): 껍데기 안쪽 먹색 판과 핀 셋이 보인다. latch = 걸쇠 홈 하이라이트
export const XlrMale: React.FC<{x: number; y: number; sc: number; ang?: number; cable?: number; face?: number}> = ({x, y, sc, ang = 0, cable = 0, face = 0.45}) => {
  const w = Math.min(3 / sc, 4);
  const ry = 35, rx = 35 * face;
  // 핀 자리 [앞면 가로(껍데기 축 방향, rx로 눌림), 앞면 세로(걸쇠 홈 쪽이 −)]: 정면 그림(XlrFace)처럼 홈 쪽에 둘, 반대쪽에 하나
  const pins: [number, number][] = [
    [-0.42, -0.3],
    [0.42, -0.3],
    [0, 0.42],
  ];
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${sc})`}>
      <rect x={-372 - cable} y={-10} width={80 + cable} height={20} fill="#2a2e33" stroke={INK} strokeWidth={w} />
      <rect x={-372 - cable} y={-7} width={80 + cable} height={3} fill="#fff" opacity={0.25} />
      <path d="M-300 -16 L-212 -30 L-212 30 L-300 16 Z" fill="#2a2e33" stroke={INK} strokeWidth={w} strokeLinejoin="round" />
      <path d="M-294 -13 L-216 -25" stroke="#fff" strokeWidth={w} opacity={0.22} />
      {[...Array(5)].map((_, i) => {
        const xx = -290 + i * 16;
        const hh = 16 + ((xx + 300) / 88) * 14;
        return <line key={i} x1={xx} y1={-hh + 2} x2={xx} y2={hh - 2} stroke="#4c535b" strokeWidth={w * 0.8} />;
      })}
      <Cyl x0={-212} x1={-150} h={66} w={w} />
      <line x1={-196} y1={-33} x2={-196} y2={33} stroke={INK} strokeWidth={w * 0.6} />
      <Cyl x0={-150} x1={0} h={70} w={w} />
      {/* 걸쇠 홈(껍데기 앞쪽 위) */}
      <rect x={-44} y={-35} width={26} height={9} rx={2} fill="#5e656e" stroke={INK} strokeWidth={w * 0.6} />
      {face > 0 ? (
        <g>
          <ellipse cx={0} cy={0} rx={rx + 2} ry={ry + 2} fill={M2} stroke={INK} strokeWidth={w} />
          <ellipse cx={0} cy={0} rx={rx * 0.78} ry={ry * 0.8} fill="#2a2e33" />
          {pins.map(([a, b], i) => (
            <ellipse key={i} cx={a * rx * 0.9} cy={b * ry * 0.85} rx={Math.max(1.5, 5 * face)} ry={5} fill={M1} stroke={INK} strokeWidth={w * 0.5} />
          ))}
        </g>
      ) : (
        <rect x={-3} y={-35} width={6} height={70} fill={M3} stroke={INK} strokeWidth={w * 0.6} />
      )}
    </g>
  );
};

/** XLR 수 끝면(정면): 금속 테 · 먹색 판 · 핀 셋(glow = 핀마다 반짝 0~1) · 걸쇠 홈 */
export const XlrFace: React.FC<{cx: number; cy: number; r: number; glow?: number[]}> = ({cx, cy, r, glow = []}) => {
  const pins: [number, number][] = [
    [-0.42, -0.26],
    [0.42, -0.26],
    [0, 0.4],
  ];
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={M2} stroke={INK} strokeWidth={4} />
      <path d={`M${cx - r * 0.7} ${cy - r * 0.7} A${r} ${r} 0 0 1 ${cx + r * 0.7} ${cy - r * 0.7}`} fill="none" stroke={M1} strokeWidth={r * 0.12} />
      <circle cx={cx} cy={cy} r={r * 0.8} fill="#2a2e33" stroke={INK} strokeWidth={3} />
      <rect x={cx - r * 0.13} y={cy - r - 2} width={r * 0.26} height={r * 0.2} fill="#2a2e33" stroke={INK} strokeWidth={3} />
      {pins.map(([a, b], i) => {
        const px = cx + a * r, py = cy + b * r;
        const g = glow[i] ?? 0;
        return (
          <g key={i}>
            {g > 0 ? <circle cx={px} cy={py} r={r * 0.24} fill={YEL} opacity={g} /> : null}
            <circle cx={px} cy={py} r={r * 0.12} fill={M2} stroke={INK} strokeWidth={3} />
            <circle cx={px - r * 0.035} cy={py - r * 0.035} r={r * 0.05} fill="#fff" />
          </g>
        );
      })}
    </g>
  );
};

/** 받는 쪽 상자 옆모습(무대 박스): 앞면 x = fx(왼쪽을 본다), 구멍 가운데 y. 꽂힌 플러그 앞부분은 이 상자에 가려진다(상자를 플러그 뒤에 그린다).
 *  latch = 걸쇠 단추가 눌린 정도(0~1) */
export const JackBox: React.FC<{fx: number; y: number; w?: number; h?: number; latch?: number; xlr?: number}> = ({fx, y, w = 220, h = 260, latch = 0, xlr = 1}) => {
  const top = y - h * 0.45;
  return (
    <g>
      <Floor x={fx + w / 2} y={top + h} w={w} h={12} />
      <rect x={fx} y={top} width={w} height={h} rx={16} fill="#3a3f46" />
      <rect x={fx + 3} y={top + 3} width={w - 6} height={h * 0.12} rx={13} fill="#555c64" />
      <rect x={fx + 3} y={top + h * 0.88} width={w - 6} height={h * 0.12 - 3} rx={13} fill="#22262b" />
      <rect x={fx + 12} y={top + 7} width={w - 24} height={4} rx={2} fill="#fff" opacity={0.4} />
      <rect x={fx} y={top} width={w} height={h} rx={16} fill="none" stroke={INK} strokeWidth={4} />
      {xlr > 0 ? (
        <g opacity={xlr}>
          {/* 캐논(XLR) 구멍 테(앞면에 붙은 금속 판) */}
          <rect x={fx - 10} y={y - 52} width={14} height={104} rx={4} fill={M2} stroke={INK} strokeWidth={3} />
          <rect x={fx - 8} y={y - 48} width={10} height={20} fill={M1} />
          {/* 걸쇠 단추 */}
          <rect x={fx - 18} y={y - 82 + 8 * latch} width={22} height={22} rx={5} fill={M3} stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      {xlr < 1 ? (
        <g opacity={1 - xlr}>
          {/* 55(6.35mm) 구멍: 둥근 금속 너트 옆모습, 걸쇠 없음 */}
          <rect x={fx - 4} y={y - 26} width={8} height={52} rx={2} fill={M2} stroke={INK} strokeWidth={3} />
          <rect x={fx - 16} y={y - 20} width={14} height={40} rx={3} fill={M2} stroke={INK} strokeWidth={3} />
          <rect x={fx - 14} y={y - 17} width={10} height={9} fill={M1} />
          <line x1={fx - 16} y1={y} x2={fx - 2} y2={y} stroke={INK} strokeWidth={2} />
        </g>
      ) : null}
    </g>
  );
};

/** 건반(스탠드 위, 19편 Keyboard). 몸통 x~x+300, y~y+70, 다리는 floor까지. 오른쪽 끝 (x+300, y+35)이 출력 */
export const Keyboard: React.FC<{x: number; y: number; floor: number}> = ({x, y, floor}) => (
  <g>
    <Floor x={x + 150} y={floor} w={300} h={10} />
    <g className="s2">
      <path d={`M${x + 40} ${y + 70} L${x + 260} ${floor} M${x + 260} ${y + 70} L${x + 40} ${floor}`} stroke="#2a2e33" strokeWidth={12} strokeLinecap="round" />
      <path d={`M${x + 22} ${floor} H${x + 70} M${x + 230} ${floor} H${x + 278}`} stroke="#2a2e33" strokeWidth={12} strokeLinecap="round" />
      <circle cx={x + 150} cy={y + 70 + (floor - y - 70) / 2} r={9} fill={M3} stroke={INK} strokeWidth={3} />
      <rect x={x} y={y} width={300} height={70} rx={10} fill="#3a3f45" stroke={INK} strokeWidth={3} />
      <rect x={x + 8} y={y + 4} width={284} height={5} rx={2.5} fill="#fff" opacity={0.3} />
      <rect x={x + 12} y={y + 16} width={276} height={36} fill="#fff" stroke={INK} strokeWidth={2} />
      {[...Array(19)].map((_, i) => (
        <line key={i} x1={x + 12 + (i + 1) * 13.8} y1={y + 16} x2={x + 12 + (i + 1) * 13.8} y2={y + 52} stroke={INK} strokeWidth={1.5} />
      ))}
      {[0, 1, 3, 4, 5, 7, 8, 10, 11, 12, 14, 15, 17, 18].map((i) => (
        <rect key={i} x={x + 12 + (i + 1) * 13.8 - 4} y={y + 16} width={8} height={21} fill={INK} />
      ))}
      <rect x={x + 12} y={y + 52} width={276} height={6} fill="#000" opacity={0.25} />
    </g>
  </g>
);

/** 손 마이크(20편 VocalMic): (0,0) = 망 가운데, 손잡이는 오른쪽 아래로, 꼬리 끝 (84, 125)·sc */
export const HandMic: React.FC<{x: number; y: number; sc?: number}> = ({x, y, sc = 1}) => (
  <g filter="url(#sh-lift)">
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <path d="M22 30 L92 118 L76 132 L4 46 Z" fill="#2b2f34" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M18 34 L86 120 L80 125 L12 40 Z" fill="#555c64" />
      <path d="M16 38 L82 122" stroke="#9aa1a9" strokeWidth={3} strokeLinecap="round" />
      <circle cx={0} cy={0} r={48} fill={M2} stroke={INK} strokeWidth={3} />
      <clipPath id="e22-mic-ball">
        <circle cx={0} cy={0} r={46} />
      </clipPath>
      {/* 망 빗금은 공 안으로 자른다(clipPath는 이 그림의 좌표를 따르므로 마이크마다 같은 id를 써도 된다) */}
      <g clipPath="url(#e22-mic-ball)">
      {[-36, -24, -12, 0, 12, 24, 36].map((o) => (
        <g key={o} stroke="#7d858f" strokeWidth={2}>
          <line x1={o - 30} y1={-40} x2={o + 30} y2={40} />
          <line x1={o + 30} y1={-40} x2={o - 30} y2={40} />
        </g>
      ))}
      </g>
      <path d="M34 -34 A48 48 0 0 1 -34 34 A70 70 0 0 0 34 -34 Z" fill={INK} opacity={0.25} />
      <ellipse cx={-20} cy={-24} rx={14} ry={7} fill="#fff" opacity={0.6} transform="rotate(-38 -20 -24)" />
      <circle cx={0} cy={0} r={48} fill="none" stroke={INK} strokeWidth={3} />
    </g>
  </g>
);

/** DI 박스 겉모습(작은 금속 상자, 왼쪽 옆면에 55 입력 구멍 · 오른쪽 옆면에 XLR 출력 구멍). 속과 땅 끊기는 19편이 맡는다. (x, y) 왼쪽 위 */
export const DiBox: React.FC<{x: number; y: number; w?: number; h?: number}> = ({x, y, w = 150, h = 92}) => (
  <g>
    <Floor x={x + w / 2} y={y + h} w={w} h={10} />
    <rect x={x} y={y} width={w} height={h} rx={12} fill={M2} />
    <rect x={x + 3} y={y + 3} width={w - 6} height={h * 0.26} rx={9} fill={M1} />
    <rect x={x + 12} y={y + 7} width={w - 24} height={4} rx={2} fill="#fff" />
    <rect x={x + 3} y={y + h * 0.78} width={w - 6} height={h * 0.22 - 3} rx={9} fill={M3} />
    <rect x={x} y={y} width={w} height={h} rx={12} fill="none" stroke={INK} strokeWidth={3.5} />
    {/* 고무 발 */}
    <rect x={x + 10} y={y + h - 2} width={22} height={7} rx={3} fill={INK} />
    <rect x={x + w - 32} y={y + h - 2} width={22} height={7} rx={3} fill={INK} />
    {/* 옆면 구멍(납작한 테) */}
    <rect x={x - 7} y={y + h / 2 - 15} width={10} height={30} rx={3} fill={M3} stroke={INK} strokeWidth={2.5} />
    <rect x={x + w - 3} y={y + h / 2 - 22} width={10} height={44} rx={3} fill={M3} stroke={INK} strokeWidth={2.5} />
  </g>
);

/** 연 선 한 줄(그림 P): 검은 겉 + 열린 창(open 0~1) + 둘레 겉줄(차폐, 회색 그물) + 소리 줄(wires: 1 또는 2, 2면 서로 꼬였다) */
export const OpenCable: React.FC<{x0: number; x1: number; cy: number; h: number; open: number; wires: 1 | 2; phase?: number; ring?: number}> = ({x0, x1, cy, h, open, wires, phase = 0, ring = 0}) => {
  const y0 = cy - h / 2;
  const wx0 = x0 + 40, wx1 = x1 - 40;
  const tw = (x: number, s: number) => cy + s * 22 * Math.sin((2 * Math.PI * (x - wx0)) / 150 + phase);
  const path = (s: number) => {
    let d = '';
    for (let x = wx0; x <= wx1 + 0.1; x += 5) d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + tw(x, s).toFixed(1);
    return d;
  };
  // 꼬인 줄의 위 · 아래 차례: 흰 줄이 위에 오는 구간만 흰 줄을 한 번 더 그린다
  const over: string[] = [];
  if (wires === 2) {
    let d = '';
    for (let x = wx0; x <= wx1 + 0.1; x += 5) {
      const front = Math.cos((2 * Math.PI * (x - wx0)) / 150 + phase) > 0;
      if (front) d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + tw(x, 1).toFixed(1);
      else if (d) {
        over.push(d);
        d = '';
      }
    }
    if (d) over.push(d);
  }
  const Wire: React.FC<{d: string; c: string}> = ({d, c}) => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={20} />
      <path d={d} stroke={c} strokeWidth={13} />
      <path d={d} stroke="#fff" strokeWidth={3} opacity={0.6} transform="translate(0 -3)" />
    </g>
  );
  return (
    <g>
      <g className="s2">
        <rect x={x0} y={y0} width={x1 - x0} height={h} rx={h / 2.4} fill={CABLE} stroke={INK} strokeWidth={3} />
        <rect x={x0 + 20} y={y0 + 8} width={x1 - x0 - 40} height={8} rx={4} fill="#fff" opacity={0.22} />
      </g>
      {open > 0 ? (
        <g opacity={open}>
          <rect x={x0 + 22} y={y0 + 16} width={x1 - x0 - 44} height={h - 32} rx={18} fill="#f3efe6" stroke={INK} strokeWidth={2.5} />
          {/* 겉줄(차폐): 창 둘레 위 · 아래의 회색 그물 */}
          {[y0 + 22, y0 + h - 40].map((yy) => (
            <g key={yy}>
              <rect x={x0 + 30} y={yy} width={x1 - x0 - 60} height={18} rx={9} fill="#b9bfc6" />
              {[...Array(Math.floor((x1 - x0 - 60) / 14))].map((_, i) => (
                <path key={i} d={`M${x0 + 34 + i * 14} ${yy + 2} l10 14 M${x0 + 44 + i * 14} ${yy + 2} l-10 14`} stroke="#7d858f" strokeWidth={2} />
              ))}
            </g>
          ))}
          {wires === 1 ? (
            <Wire d={`M${wx0} ${cy} H${wx1}`} c="#fbfbf8" />
          ) : (
            <>
              <Wire d={path(-1)} c="#6b737c" />
              <Wire d={path(1)} c="#fbfbf8" />
              {over.map((d, i) => (
                <Wire key={i} d={d} c="#fbfbf8" />
              ))}
            </>
          )}
          {ring > 0 ? <rect x={wx0 - 14} y={cy - 46} width={wx1 - wx0 + 28} height={92} rx={30} fill="none" stroke={YEL} strokeWidth={8} strokeDasharray="18 12" opacity={ring} /> : null}
        </g>
      ) : null}
    </g>
  );
};

/** 받는 쪽 크기 미터(세로 칸). lv = 0~1 */
export const Meter: React.FC<{x: number; top: number; bot: number; lv: number}> = ({x, top, bot, lv}) => {
  const h = (bot - top - 8) * Math.min(1, Math.max(0, lv));
  return (
    <g>
      <rect x={x} y={top} width={30} height={bot - top} rx={8} fill="#22262b" stroke={INK} strokeWidth={3} />
      {h > 0 ? <rect x={x + 5} y={bot - 4 - h} width={20} height={h} rx={5} fill={lv > 0.8 ? RED : GRN} /> : null}
    </g>
  );
};

/** 이름 딱지(먹색, 흰 글자). hi = 노랗게 칠할 글자 조각(예: 「라인」), hiOp = 그 조각이 노란 정도 */
export const NameChip: React.FC<{cx: number; cy: number; s: string; hi?: string; hiOp?: number; size?: number; sc?: number}> = ({cx, cy, s, hi, hiOp = 0, size = 40, sc = 1}) => {
  if (sc <= 0) return null;
  const w = [...s].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? size * 0.98 : size * 0.58), 0) + 56;
  const h = size + 30;
  const i = hi ? s.indexOf(hi) : -1;
  const hc = `rgba(255,190,26,${hiOp})`;
  return (
    <g className="s3" transform={`translate(${cx} ${cy}) scale(${sc})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={INK} />
      <text y={size * 0.36} fontSize={size} fontWeight={800} fill="#fff" textAnchor="middle">
        {i < 0 ? (
          s
        ) : (
          <>
            {s.slice(0, i)}
            <tspan fill={hiOp > 0 ? hc : '#fff'} style={{fill: hiOp > 0.01 ? (hiOp > 0.5 ? YEL : '#fff') : '#fff'}}>
              {hi}
            </tspan>
            {s.slice(i + (hi?.length ?? 0))}
          </>
        )}
      </text>
    </g>
  );
};

/** 그림 정의: 없음(모두 단색 면으로 그린다) */
export const ICONS = '';
