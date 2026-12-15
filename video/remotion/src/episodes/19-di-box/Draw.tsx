import React from 'react';
import {Floor, INK, GRN, RED, YEL, LBL, CABLE} from '../15-phantom-power-48v/Draw';

// 19 물건 그림. 좌표는 1080×1920 화면 좌표. 빛은 왼쪽 위 하나(스킬 video-screen-rules 5절):
// 면 밝기 셋(윗면 밝게 · 왼쪽을 보는 끝면 · 앞면 · 아랫단 어둡게), 둥근 것은 빛 맺힘, 바닥 그늘 두 겹(Floor), 떠 있는 것은 #sh-lift.
// DI 박스는 Radial ProDI 계열 배치(기획서 「아는 그 상자」): 입력 끝 = 왼쪽 INPUT · 오른쪽 THRU · 사이 아래 PAD, 출력 끝 = 왼쪽 XLR OUT · 오른쪽 GROUND LIFT.
// 로고 · 모델명 · 변압기는 그리지 않는다. 55 플러그는 사이트 그림 F6-3(src/figures/figures.json)의 옆모습을 실물 6.35mm TS 비율로 다듬었다(고침 3).
export {INK, GRN, RED, YEL, LBL, CABLE};
const M1 = '#eef1f4';
const M2 = '#c3c9d0';
const M3 = '#8d959f';
const CU = '#c98a4b'; // 구리 줄
const CU2 = '#e8b685';
// 몸통(칠한 강철 한 색): 윗면이 가장 밝고, 왼쪽을 보는 끝 덮개 · 앞면 · 파인 끝판 순으로 어둡다. 끝마다 다른 색을 쓰지 않는다(전지처럼 읽혔다)
const BD = {top: '#b4bdc6', bevel: '#d3d9df', end: '#7b8792', side: '#8f9aa5', low: '#6f7a85', recess: '#2c3137', panel: '#3a4047', wall: '#4b525a'};
// 출력 끝 정면(S2)도 같은 몸통 색을 쓴다
const BK = {face: BD.end, top: BD.bevel, front: BD.low, panel: BD.panel};

// ── DI 박스 3/4 시점(그림 S1 좌표). Radial ProDI 계열의 납작한 강철 상자: 끝면(입력 끝)은 왼쪽, 긴 앞면과 윗면이 보인다 ──
// 끝면 u(0~290, 앞으로) · v(0~200, 아래로) → 화면 (110 + u, 746 + 0.1875u + v). 길이(앞면)는 x 400~750.
// 끝은 덮개(북엔드)가 단자보다 앞으로 나와 끝판이 안으로 파여 있다
const SH = 0.1875;
const FW = 290, FH = 200, FL = 350, FT = 746;
const FE = FW * SH; // 끝면 위 모서리가 내려가는 양
export const DI = {x0: 110, x1: 110 + FW + FL, top: FT, bot: FT + FE + FH + 10, input: [110 + 82, FT + 82 * SH + 88] as [number, number], xlrY: FT + FE / 2 + FH / 2 + 4};
const X1 = DI.x1, XF = 110 + FW, YF = FT + FE; // 앞 모서리
const HULL = `110,${FT} ${110 + FL},${FT} ${X1},${YF} ${X1},${YF + FH} ${XF},${YF + FH} 110,${FT + FH}`;
/** 작은 DI(그림 A · B · D): S1 그림을 x(왼쪽) · yBottom(바닥)에 k배로 */
export const diXf = (x: number, yBottom: number, k: number) => `translate(${(x - DI.x0 * k).toFixed(2)} ${(yBottom - DI.bot * k).toFixed(2)}) scale(${k.toFixed(4)})`;
/** S1 좌표의 점이 작은 DI에서 놓이는 자리 */
export const diPt = (p: [number, number], x: number, yBottom: number, k: number): [number, number] => [x + (p[0] - DI.x0) * k, yBottom - (DI.bot - p[1]) * k];

/** S1의 55 플러그 배율(실물 비율: 플러그 길이 ≈ 상자 길이의 3/4) */
export const TS1 = 0.8;
/** INPUT에 꽂힌 정도 ins(0~1)일 때 55 플러그 팁의 x(S1 좌표). 꽂히면 몸통 앞(−112)이 너트 가장자리에 닿고 금속 축은 잭 속으로 숨는다 */
export const tsTip = (ins: number, sc = TS1) => DI.input[0] - 30 + (112 * ins - 34 * (1 - ins)) * sc;

/** DI 박스(3/4). k = 밖에서 거는 배율(윤곽을 화면 3px로 맞춘다). plug = INPUT에 꽂을 플러그(잭 앞쪽만 보이게 잘라 그린다), plugged = 꽂혀 있는지. detail = 인쇄 글자 */
export const DiBox: React.FC<{k?: number; plug?: React.ReactNode; plugged?: boolean; detail?: boolean; sh?: boolean}> = ({k = 1, plug, plugged = false, detail = true, sh = true}) => {
  const sw = 3 / k;
  const yb = YF + FH; // 앞 아래 모서리
  return (
    <g>
      {sh ? <Floor x={(110 + X1) / 2 + 20} y={DI.bot - 6} w={X1 - 110} h={13} /> : null}
      {/* 바닥 폼 패드(바닥 전체) */}
      <path d={`M${XF} ${yb} L${X1} ${yb} L${X1} ${yb + 10} L${XF} ${yb + 10} Z M110 ${FT + FH} L${XF} ${yb} L${XF} ${yb + 10} L110 ${FT + FH + 10} Z`} fill="#1f2328" />
      {/* 긴 앞면: 칠한 강철. 윗단은 둥글게 꺾이는 곳(밝은 띠), 아랫단은 어둡게, 아래 몸통과 바닥판이 만나는 이음매 */}
      <rect x={XF} y={YF} width={FL} height={FH} fill={BD.side} />
      <rect x={XF} y={YF} width={FL} height={16} fill={BD.bevel} />
      <rect x={XF} y={YF + 3} width={FL - 6} height={4} fill="#fff" opacity={0.8} />
      <rect x={XF} y={yb - 40} width={FL} height={40} fill={BD.low} />
      <line x1={XF} y1={yb - 26} x2={X1} y2={yb - 26} stroke="#3f4750" strokeWidth={sw * 0.8} />
      {/* 윗면(가장 밝다) + 인쇄 테(로고 · 모델명은 그리지 않는다) + 나사 둘 */}
      <polygon points={`110,${FT} ${110 + FL},${FT} ${X1},${YF} ${XF},${YF}`} fill={BD.top} />
      <polygon points={`${110 + 40},${FT + 7.5} ${110 + FL - 20},${FT + 7.5} ${X1 - 50},${YF - 9} ${XF - 10},${YF - 9}`} fill="none" stroke="#fff" strokeWidth={sw * 0.8} opacity={0.6} />
      {[[300, FT + 30], [560, FT + 30]].map(([x, y]) => (
        <g key={x}>
          <ellipse cx={x} cy={y} rx={9} ry={5} fill={BD.low} stroke={INK} strokeWidth={sw * 0.6} />
          <line x1={x - 5} y1={y} x2={x + 5} y2={y} stroke={INK} strokeWidth={sw * 0.6} />
        </g>
      ))}
      {/* 끝면(입력 끝): 덮개 테 + 안으로 파인 끝판 */}
      <g transform={`matrix(1 ${SH} 0 1 110 ${FT})`}>
        <rect x={0} y={0} width={FW} height={FH} fill={BD.end} />
        <rect x={0} y={0} width={FW} height={9} fill={BD.bevel} />
        <rect x={4} y={3} width={FW - 8} height={3} fill="#fff" opacity={0.5} />
        <rect x={18} y={18} width={FW - 36} height={FH - 36} rx={12} fill={BD.panel} stroke="#1d2125" strokeWidth={sw * 0.8} />
        {/* 파인 곳: 안쪽 위 · 왼쪽은 덮개 그늘로 어둡고, 아래 테두리는 바닥판 윗면이 밝다 */}
        <rect x={19} y={19} width={FW - 38} height={14} rx={8} fill={BD.recess} />
        <rect x={19} y={19} width={12} height={FH - 38} rx={6} fill={BD.recess} />
        <rect x={30} y={FH - 26} width={FW - 50} height={6} rx={3} fill={BD.wall} />
        {/* THRU 잭 */}
        <Jack cx={208} cy={88} sw={sw} />
        {/* PAD 누름단추(두 잭 사이 아래) */}
        <circle cx={145} cy={146} r={17} fill="#23272c" stroke={INK} strokeWidth={sw} />
        <circle cx={145} cy={145} r={12} fill={M2} stroke={INK} strokeWidth={sw * 0.7} />
        <ellipse cx={141} cy={141} rx={5} ry={2.5} fill="#fff" opacity={0.6} />
        {detail ? (
          <g fill="#fff" fontWeight={800} textAnchor="middle" opacity={0.85}>
            <text x={82} y={46} fontSize={19}>INPUT</text>
            <text x={208} y={46} fontSize={19}>THRU</text>
            <text x={145} y={176} fontSize={15}>PAD</text>
          </g>
        ) : null}
      </g>
      {/* 꽂힌 플러그: 잭 앞쪽만 보인다(금속 축은 잭 속) */}
      {plug ? (
        <g>
          <clipPath id="e19-jk">
            <rect x={-3000} y={-3000} width={3000 + DI.input[0]} height={6000} />
          </clipPath>
          <g clipPath="url(#e19-jk)">{plug}</g>
        </g>
      ) : null}
      <g transform={`matrix(1 ${SH} 0 1 110 ${FT})`}>
        <Jack cx={82} cy={88} sw={sw} plugged={plugged} />
      </g>
      <polygon points={HULL} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <path d={`M${XF} ${YF} L${XF} ${yb} M${XF} ${YF} L${X1} ${YF}`} fill="none" stroke={INK} strokeWidth={sw * 0.8} />
    </g>
  );
};
/** 55 잭(끝판의 금속 너트 + 구멍). plugged면 구멍 자리에 플러그 몸통 끝이 앉아 있다 */
const Jack: React.FC<{cx: number; cy: number; sw: number; plugged?: boolean}> = ({cx, cy, sw, plugged}) => (
  <g>
    <circle cx={cx} cy={cy} r={34} fill={M3} stroke={INK} strokeWidth={sw} />
    <circle cx={cx - 2} cy={cy - 2} r={28} fill={M2} />
    <circle cx={cx} cy={cy} r={19} fill={M1} stroke={INK} strokeWidth={sw * 0.7} />
    {plugged ? <circle cx={cx} cy={cy} r={13} fill={M3} stroke={INK} strokeWidth={sw * 0.7} /> : <circle cx={cx} cy={cy} r={10} fill="#111" />}
    <ellipse cx={cx - 16} cy={cy - 18} rx={8} ry={3.5} fill="#fff" opacity={0.7} transform={`rotate(-35 ${cx - 16} ${cy - 18})`} />
  </g>
);
/** DI 자리를 비워 둔 점선(뺀 뒤 남는 자리) */
export const DiGhost: React.FC<{xf: string; k: number; op?: number}> = ({xf, k, op = 1}) =>
  op <= 0 ? null : (
    <g transform={xf} opacity={op}>
      <polygon points={HULL} fill="none" stroke="#a3a9b0" strokeWidth={4 / k} strokeDasharray={`${14 / k} ${10 / k}`} strokeLinejoin="round" />
    </g>
  );

/** 원통 금속 토막(옆모습): 위 밝은 띠 · 세로로 길게 빛줄기 · 본그늘 · 아래 되비친 빛(스킬 video-screen-rules 5절) */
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

// ── 55 플러그(6.35mm TS) 옆모습: 팁 끝이 (x, y), 오른쪽을 본다. 지역 좌표 1mm ≈ 3.15(금속 축 굵기 20 = 6.35mm) ──
// 팁 끝 0 · 둥근 머리 −11 · 홈 −16 · 팁 목 −25 · 검은 절연 띠 −32 · 금속 축(슬리브) −104 · 받침 −110 · 몸통 앞 −122 · 몸통(손잡이, 가운데 널링) −236 · 고무 꼬리 −310 · 선
export const TsPlug: React.FC<{x: number; y: number; sc: number; cable?: number; ang?: number}> = ({x, y, sc, cable = 0, ang = 0}) => {
  const w = Math.min(3 / sc, 4);
  const c0 = -374 - cable;
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${sc})`}>
      {/* 선 */}
      <rect x={c0} y={-9} width={-306 - c0} height={18} fill="#2a2e33" stroke={INK} strokeWidth={w} />
      <rect x={c0} y={-6} width={-306 - c0} height={3} fill="#fff" opacity={0.25} />
      {/* 고무 꼬리(몸통 쪽이 굵다) + 주름 */}
      <path d="M-310 -12 L-236 -18 L-236 18 L-310 12 Z" fill="#2a2e33" stroke={INK} strokeWidth={w} strokeLinejoin="round" />
      <path d="M-304 -10 L-240 -15" stroke="#fff" strokeWidth={w * 0.8} opacity={0.22} />
      {[...Array(6)].map((_, i) => {
        const xx = -300 + i * 11;
        const hh = 12 + ((xx + 310) / 74) * 6;
        return <line key={i} x1={xx} y1={-hh + 2} x2={xx} y2={hh - 2} stroke="#4c535b" strokeWidth={w * 0.8} />;
      })}
      {/* 금속 몸통(손잡이): 앞뒤 고리 홈 + 가운데 널링 */}
      <Cyl x0={-236} x1={-122} h={40} w={w} />
      {[...Array(13)].map((_, i) => (
        <line key={i} x1={-212 + i * 5} y1={-19} x2={-212 + i * 5} y2={19} stroke={M3} strokeWidth={w * 0.45} />
      ))}
      <line x1={-224} y1={-20} x2={-224} y2={20} stroke={INK} strokeWidth={w * 0.6} />
      <line x1={-138} y1={-20} x2={-138} y2={20} stroke={INK} strokeWidth={w * 0.6} />
      {/* 몸통 앞: 좁아지는 목 + 받침 */}
      <path d="M-122 -20 L-110 -14 L-110 14 L-122 20 Z" fill={M2} stroke={INK} strokeWidth={w} strokeLinejoin="round" />
      <path d="M-122 -20 L-110 -14 L-110 -9 L-122 -12 Z" fill={M1} />
      <Cyl x0={-110} x1={-104} h={26} w={w * 0.8} />
      {/* 금속 축(슬리브) */}
      <Cyl x0={-104} x1={-32} h={20} w={w} />
      {/* 검은 절연 띠 하나 */}
      <rect x={-32} y={-10} width={7} height={20} fill={INK} />
      <rect x={-32} y={-8} width={7} height={2} fill="#fff" opacity={0.25} />
      {/* 팁: 목 · 홈 · 둥근 머리 */}
      <Cyl x0={-25} x1={-16} h={20} w={w * 0.8} />
      <Cyl x0={-16} x1={-11} h={13} w={w * 0.7} />
      <path d="M-11 -10 C-4 -10 0 -5 0 0 C0 5 -4 10 -11 10 Z" fill={M2} stroke={INK} strokeWidth={w * 0.8} strokeLinejoin="round" />
      <path d="M-11 -10 C-6 -10 -2.5 -7.5 -1.2 -4 L-11 -4 Z" fill={M1} />
      <ellipse cx={-7} cy={-5.5} rx={3} ry={1.4} fill="#fff" opacity={0.85} />
    </g>
  );
};

// ── XLR 플러그 옆모습(F6-1): 앞(금속 둥근 끝)이 (x, y)이고 ang 방향을 본다. 걸쇠 자리 · 가늘어지는 고무 꼬리 ──
export const XlrSide: React.FC<{x: number; y: number; sc: number; ang?: number; cable?: number}> = ({x, y, sc, ang = 180, cable = 0}) => {
  // 사이트 그림 F6-1 옆 모양: 검은 선 → 주름진 고무 꼬리 → 검은 깃 → 둥근 금속 통(가는 홈 하나, 위에 걸쇠 단추) → 둥글게 열린 앞머리. 핀은 그리지 않는다
  const w = 3 / sc;
  return (
    <g transform={`translate(${x} ${y}) ${ang === 180 ? `scale(${-sc} ${sc})` : `rotate(${ang}) scale(${sc})`}`}>
      {/* 180도는 뒤집지 않고 좌우만 바꿔 걸쇠 단추가 늘 위에 오게 한다 */}
      {cable > 0 ? <rect x={-185 - cable} y={-11} width={cable + 4} height={22} fill="#2a2e33" stroke={INK} strokeWidth={w} /> : null}
      <path d="M-185 -12 L-146 -25 L-146 25 L-185 12 Z" fill="#2a2e33" stroke={INK} strokeWidth={w} strokeLinejoin="round" />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={-176 + i * 11} y1={-14 - i * 3.5} x2={-176 + i * 11} y2={14 + i * 3.5} stroke="#4c535b" strokeWidth={w * 0.8} />
      ))}
      <rect x={-148} y={-31} width={20} height={62} rx={4} fill="#1b1d20" stroke={INK} strokeWidth={w} />
      <rect x={-130} y={-27} width={128} height={54} fill={M2} />
      <rect x={-130} y={-27} width={128} height={15} fill={M1} />
      <rect x={-130} y={13} width={128} height={14} fill={M3} />
      <rect x={-128} y={-22} width={124} height={3} fill="#fff" opacity={0.9} />
      <line x1={-116} y1={-27} x2={-116} y2={27} stroke="#8d939a" strokeWidth={w * 0.8} />
      <path d="M-130 -27 H-2 M-130 27 H-2" stroke={INK} strokeWidth={w} />
      {/* 둥글게 열린 앞머리 */}
      <ellipse cx={-2} cy={0} rx={9} ry={27} fill={M3} stroke={INK} strokeWidth={w} />
      <ellipse cx={0} cy={0} rx={5} ry={20} fill="#1b1d20" />
      {/* 걸쇠 단추 */}
      <rect x={-64} y={-34} width={26} height={11} rx={5.5} fill="#1b1d20" stroke={INK} strokeWidth={w * 0.8} />
      <rect x={-60} y={-32.5} width={13} height={3} rx={1.5} fill="#fff" opacity={0.4} />
    </g>
  );
};

// ── 무대 위 물건 ──
/** 건반(스탠드 위). 몸통 x~x+300, y~y+70, X자 다리는 바닥 floor까지 */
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

/** 무대 박스(먹색 상자, XLR 구멍 2×3) */
export const StageBox: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g>
    <Floor x={x + w / 2} y={y + h} w={w} h={12} />
    <rect x={x} y={y} width={w} height={h} rx={14} fill="#3a3f46" />
    <rect x={x + 3} y={y + 3} width={w - 6} height={h * 0.12} rx={11} fill="#555c64" />
    <rect x={x + 3} y={y + h * 0.88} width={w - 6} height={h * 0.12 - 3} rx={11} fill="#22262b" />
    <rect x={x + 10} y={y + 6} width={w - 20} height={4} rx={2} fill="#fff" opacity={0.4} />
    {[0, 1].map((c) =>
      [0, 1, 2].map((r) => {
        const cx = x + w * (c === 0 ? 0.3 : 0.7);
        const cy = y + h * (0.3 + r * 0.22);
        return (
          <g key={`${c}${r}`}>
            <circle cx={cx} cy={cy} r={21} fill={M3} stroke={INK} strokeWidth={2.5} />
            <circle cx={cx - 1} cy={cy - 1} r={17} fill={M2} />
            <circle cx={cx} cy={cy} r={11} fill="#15171a" />
          </g>
        );
      }),
    )}
    <rect x={x} y={y} width={w} height={h} rx={14} fill="none" stroke={INK} strokeWidth={3.5} />
  </g>
);

// ── 출력 끝 정면(그림 S2) ──
export const S2 = {x: 100, y: 560, w: 560, h: 480, xlr: [270, 770] as [number, number], lift: [520, 745] as [number, number]};
/** 출력 끝 덮개 정면: 왼쪽 XLR OUT(꽂힌 암 플러그, 핀은 보이지 않는다), 오른쪽 GROUND LIFT 누름단추. down = 눌린 정도(0~1) */
export const DiOut: React.FC<{down: number; ring?: number}> = ({down, ring = 0}) => {
  const {x, y, w, h} = S2;
  const [lx, ly] = S2.lift;
  const [ox, oy] = S2.xlr;
  const br = 60 - 4 * down;
  return (
    <g>
      <Floor x={x + w / 2} y={y + h + 10} w={w} h={14} />
      {/* XLR 선(앞으로 나와 아래로 처진다) */}
      <path d={`M${ox} ${oy} C${ox + 10} ${oy + 120}, ${ox - 40} ${oy + 260}, ${ox - 40} 1300`} fill="none" stroke={INK} strokeWidth={40} strokeLinecap="round" />
      <path d={`M${ox} ${oy} C${ox + 10} ${oy + 120}, ${ox - 40} ${oy + 260}, ${ox - 40} 1300`} fill="none" stroke="#2a2e33" strokeWidth={33} strokeLinecap="round" />
      <path d={`M${ox - 8} ${oy + 20} C${ox} ${oy + 120}, ${ox - 50} ${oy + 260}, ${ox - 50} 1300`} fill="none" stroke="#fff" strokeWidth={4} opacity={0.2} />
      <g className="s2">
        <rect x={x} y={y + h} width={w} height={12} fill="#22262b" />
        <rect x={x} y={y} width={w} height={h} rx={22} fill={BK.face} stroke={INK} strokeWidth={3} />
        <rect x={x + 6} y={y + 6} width={w - 12} height={30} rx={16} fill={BK.top} />
        <rect x={x + 6} y={y + h - 34} width={w - 12} height={28} rx={14} fill={BK.front} />
        <rect x={x + 22} y={y + 46} width={w - 44} height={h - 90} rx={16} fill={BK.panel} stroke="#2a2e33" strokeWidth={2.5} />
        {/* XLR OUT: 네모 테 + 둥근 플러그 몸통(꽂힘) + 고무 꼬리 끝 */}
        <rect x={ox - 92} y={oy - 92} width={184} height={184} rx={26} fill={M2} stroke={INK} strokeWidth={3} />
        <rect x={ox - 88} y={oy - 88} width={176} height={36} rx={20} fill={M1} />
        <circle cx={ox - 66} cy={oy - 66} r={7} fill={M3} stroke={INK} strokeWidth={2} />
        <circle cx={ox + 66} cy={oy + 66} r={7} fill={M3} stroke={INK} strokeWidth={2} />
        <circle cx={ox} cy={oy} r={70} fill={M3} stroke={INK} strokeWidth={3} />
        <circle cx={ox - 4} cy={oy - 4} r={62} fill={M2} />
        <rect x={ox - 12} y={oy - 78} width={24} height={16} rx={3} fill={INK} />
        <circle cx={ox} cy={oy} r={44} fill="#2a2e33" stroke={INK} strokeWidth={3} />
        <ellipse cx={ox - 34} cy={oy - 40} rx={14} ry={6} fill="#fff" opacity={0.7} transform={`rotate(-35 ${ox - 34} ${oy - 40})`} />
        {/* GROUND LIFT 누름단추 */}
        <circle cx={lx} cy={ly} r={76} fill="#23272c" stroke={INK} strokeWidth={3} />
      </g>
      <g filter={down > 0.5 ? 'url(#sh-press)' : 'url(#sh-lift)'} transform={`translate(0 ${3 * down})`}>
        <circle cx={lx} cy={ly} r={br} fill={down > 0.5 ? M3 : M2} stroke={INK} strokeWidth={3} />
        <circle cx={lx - 4} cy={ly - 4} r={br * 0.8} fill={down > 0.5 ? M2 : M1} />
        <ellipse cx={lx - 24} cy={ly - 28} rx={14} ry={6} fill="#fff" opacity={down > 0.5 ? 0.35 : 0.8} transform={`rotate(-35 ${lx - 24} ${ly - 28})`} />
      </g>
      {ring > 0 ? <circle cx={lx} cy={ly} r={100} fill="none" stroke={YEL} strokeWidth={9} strokeDasharray="18 12" opacity={ring} /> : null}
      <g fill="#fff" fontWeight={800} textAnchor="middle" opacity={0.85}>
        <text x={ox} y={y + 85} fontSize={26}>XLR OUT</text>
        <text x={lx} y={ly + 120} fontSize={26}>GROUND LIFT</text>
      </g>
    </g>
  );
};

// ── 선 속(그림 B · C) ──
/** 연 선: 검은 겉 + 열린 창(속) + 구리 줄들. 줄 위의 물결은 따로 그린다 */
export const OpenCable: React.FC<{x0: number; x1: number; y0: number; y1: number; wires: number[]; ring?: number}> = ({x0, x1, y0, y1, wires, ring = 0}) => (
  <g>
    <g className="s2">
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={(y1 - y0) / 2.6} fill={CABLE} stroke={INK} strokeWidth={3} />
      <rect x={x0 + 14} y={y0 + 6} width={x1 - x0 - 28} height={7} rx={3.5} fill="#fff" opacity={0.25} />
    </g>
    <rect x={x0 + 22} y={y0 + 18} width={x1 - x0 - 44} height={y1 - y0 - 36} rx={14} fill="#f3efe6" stroke={INK} strokeWidth={2.5} />
    <rect x={x0 + 24} y={y0 + 20} width={x1 - x0 - 48} height={10} rx={5} fill="#000" opacity={0.08} />
    {wires.map((wy) => (
      <g key={wy}>
        <line x1={x0 + 22} y1={wy} x2={x1 - 22} y2={wy} stroke={INK} strokeWidth={13} />
        <line x1={x0 + 22} y1={wy} x2={x1 - 22} y2={wy} stroke={CU} strokeWidth={9} />
        <line x1={x0 + 22} y1={wy - 2} x2={x1 - 22} y2={wy - 2} stroke={CU2} strokeWidth={2.5} />
      </g>
    ))}
    {ring > 0
      ? wires.map((wy) => <rect key={wy} x={x0 + 10} y={wy - 22} width={x1 - x0 - 20} height={44} rx={22} fill="none" stroke={YEL} strokeWidth={7} strokeDasharray="16 10" opacity={ring} />)
      : null}
  </g>
);

/** 잡음 모양(어느 줄이든 같은 모양): x에서의 들쭉날쭉 */
export const jag = (x: number) => 13 * (Math.sin(x * 0.31) + 0.6 * Math.sin(x * 0.83 + 1.3) + 0.45 * Math.sin(x * 1.7 + 0.5)) / 1.6;
/** 물결 경로: y = cy − sign·amp·sin(2π(x − flow)/len) + nz·jag(x − flow). lim이 있으면 그 높이에서 잘린다 */
export function wave(x0: number, x1: number, cy: number, amp: number, opt: {flow?: number; len?: number; sign?: number; nz?: number; nsign?: number; lim?: number} = {}) {
  const {flow = 0, len = 140, sign = 1, nz = 0, nsign = 1, lim} = opt;
  let d = '';
  for (let x = x0; x <= x1 + 0.1; x += 4) {
    let s = sign * amp * Math.sin((2 * Math.PI * (x - flow)) / len);
    if (lim !== undefined) s = Math.max(-lim, Math.min(lim, s));
    const y = cy - s + nsign * nz * jag(x - flow);
    d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return d;
}
/** 잘린 꼭대기(lim을 넘는 곳)만 모은 경로 */
export function clipped(x0: number, x1: number, cy: number, amp: number, lim: number, flow = 0, len = 140) {
  let d = '';
  let on = false;
  for (let x = x0; x <= x1 + 0.1; x += 3) {
    const s = amp * Math.sin((2 * Math.PI * (x - flow)) / len);
    if (Math.abs(s) >= lim) {
      const y = cy - Math.sign(s) * lim;
      d += (on ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      on = true;
    } else on = false;
  }
  return d;
}
/** 소리 물결(초록, 먹색 테) */
export const Wave: React.FC<{d: string; c?: string; w?: number; op?: number}> = ({d, c = GRN, w = 9, op = 1}) =>
  op <= 0 ? null : (
    <g opacity={op} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + 5} />
      <path d={d} stroke={c} strokeWidth={w} />
    </g>
  );
/** 떨어지는 잡음 조각(빨간 짧은 지그재그): (x, y)에 u(0~1)만큼 내려와 닿는다 */
export const NoiseBit: React.FC<{x: number; y: number; u: number; drop?: number}> = ({x, y, u, drop = 170}) => {
  if (u <= 0 || u >= 1) return null;
  const yy = y - drop * (1 - u);
  return (
    <path d={`M${x - 22} ${yy} l8 -12 l8 22 l8 -22 l8 22 l8 -10`} fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={Math.min(1, u * 4)} />
  );
};
/** 위아래 뒤집기 표시(↻) */
export const Flip: React.FC<{x: number; y: number; sc?: number; rot?: number}> = ({x, y, sc = 1, rot = 0}) =>
  sc <= 0 ? null : (
    <g className="s3" transform={`translate(${x} ${y}) scale(${sc}) rotate(${rot})`}>
      <circle r={34} fill={YEL} stroke={INK} strokeWidth={4} />
      <path d="M-14 -12 A18 18 0 1 1 -16 10" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d="M-26 -14 L-12 -24 L-8 -6 Z" fill={INK} />
    </g>
  );

/** 그림 정의: 없음(모두 단색 면으로 그린다) */
export const ICONS = '';
