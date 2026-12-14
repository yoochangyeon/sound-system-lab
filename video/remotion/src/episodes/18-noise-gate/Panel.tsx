import React from 'react';
import {tween} from '../../shared/motion';
import {lerp, YEL, type P, type Rect} from './Draw';

// 18 첫 화면·정리 화면의 실제 믹서 윗면(대표 기종 X32 계열). 15편 Panel.tsx를 옮겨 와 GATE 단추·GATE THRESHOLD LED 고리를 값으로 받게 고쳤다.
// 배치는 15편이 제조사 Quick Start Guide에서, 18편 기획자가 X32 COMPACT User Manual 12쪽 그림 ②·6쪽에서 확인했다(기획서 「확인할 것」 3):
//  - 콘솔 전체: 다섯 구역(위 왼쪽 채널 스트립, 위 가운데 화면, 위 오른쪽 모니터, 아래 왼쪽 입력 페이더 16, 아래 가운데 그룹·버스 8 + 메인, 아래 오른쪽 장면·할당)
//  - CONFIG / PREAMP: 위 줄 GAIN 손잡이(LED 고리) · LEVEL/dB 미터(8칸, CLIP~SIG) · FREQUENCY 손잡이, 아래 줄 48V · Ø 단추, LOW CUT 단추, VIEW 단추
//  - 그 아래 GATE · DYNAMICS, 오른쪽 EQUALIZER · BUS SENDS · MAIN BUS, 그 위 USB RECORDER
// 로고·모델명·화면 UI는 그리지 않는다(화면은 빈 유리). 채널 LCD도 비워 둔다.
// 좌표 단위 D는 그 그림을 가로 1698로 키운 자리다. 콘솔 전체는 개요 그림의 비율을 같은 단위로 옮겼다.

const FACE = '#3a3d41';
const EDGE = '#26282b';
const SEC = '#2c3034';
const SEC_LINE = '#4b5056';
const FRAME = '#55595f';
const BTN = '#b4b9be';
const BTN_LINE = '#8a9096';
const PRINT = '#e6e9ec';
const DARK = '#1b1d20';
const LED_OFF = '#4a4642';

const Lbl: React.FC<{x: number; y: number; s: string; size?: number; w?: number}> = ({x, y, s, size = 11, w = 700}) => (
  <text x={x} y={y} fontSize={size} fontWeight={w} fill={PRINT} textAnchor="middle" letterSpacing="0.04em">
    {s}
  </text>
);

/** 손잡이(그림 B의 THRESHOLD·레인지 손잡이도 같이 쓴다): 검은 머리 + 둘레의 LED 고리 15칸(아래가 빈 300°). lit칸까지 켜진다 */
export const Knob: React.FC<{x: number; y: number; r?: number; lit?: number}> = ({x, y, r = 47, lit = 0}) => (
  <g>
    {Array.from({length: 15}, (_, i) => {
      const a = ((120 + (300 * i) / 14) * Math.PI) / 180;
      const c = Math.cos(a), s = Math.sin(a);
      return <line key={i} x1={x + c * r * 0.74} y1={y + s * r * 0.74} x2={x + c * r * 0.96} y2={y + s * r * 0.96} stroke={i < lit ? YEL : LED_OFF} strokeWidth={r * 0.09} strokeLinecap="round" />;
    })}
    <circle cx={x} cy={y} r={r * 0.58} fill={DARK} stroke="#000" strokeWidth={1.5} />
    <circle cx={x} cy={y} r={r * 0.46} fill="#242629" />
    {(() => {
      const a = ((120 + (300 * Math.max(0, lit - 1)) / 14) * Math.PI) / 180;
      return <line x1={x + Math.cos(a) * r * 0.2} y1={y + Math.sin(a) * r * 0.2} x2={x + Math.cos(a) * r * 0.5} y2={y + Math.sin(a) * r * 0.5} stroke="#9aa0a6" strokeWidth={r * 0.06} strokeLinecap="round" />;
    })()}
  </g>
);

/** 네모 단추(반투명 고무, 켜지면 노랑) */
const Btn: React.FC<{x: number; y: number; w?: number; h?: number; on?: number}> = ({x, y, w = 50, h = 43, on = 0}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={5} fill={BTN} stroke={BTN_LINE} strokeWidth={1.5} />
    {on > 0 ? <rect x={x} y={y} width={w} height={h} rx={5} fill={YEL} opacity={on} /> : null}
  </g>
);
const View: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g>
    <rect x={x + 1} y={y - 18} width={32} height={12} rx={3} fill="#5b6067" />
    <text x={x + 17} y={y - 9} fontSize={8} fontWeight={800} fill={PRINT} textAnchor="middle">
      VIEW
    </text>
    <Btn x={x} y={y} w={34} h={31} />
  </g>
);
const Sec: React.FC<{r: Rect; name?: string}> = ({r, name}) => (
  <g>
    <rect x={r[0]} y={r[1]} width={r[2]} height={r[3]} rx={16} fill={SEC} stroke={SEC_LINE} strokeWidth={2} />
    {name ? <Lbl x={r[0] + r[2] / 2} y={r[1] + 17} s={name} size={14} w={800} /> : null}
  </g>
);

// GATE 단추 자리(D 단위). 손가락·테두리·넘어가기가 이 자리를 쓴다
export const X_BTN: Rect = [346, 673, 50, 43];
// GATE THRESHOLD 손잡이 가운데(D 단위)
export const X_KNOB: P = [371, 595];

// 페이더 손잡이 높이(정지, 0~1). 입력 16 + 그룹 8 + 메인
const CAPS = [0.62, 0.7, 0.55, 0.66, 0.6, 0.72, 0.5, 0.58, 0.64, 0.45, 0.4, 0.52, 0.3, 0.3, 0.35, 0.25, 0.7, 0.62, 0.66, 0.58, 0.4, 0.5, 0.35, 0.3, 0.75];

const Strip: React.FC<{cx: number; i: number; cap: number}> = ({cx, i, cap}) => {
  const cy = 1640 - cap * 360;
  return (
    <g>
      <rect x={cx - 38} y={785} width={76} height={960} rx={10} fill={i % 2 ? '#34383c' : '#303337'} />
      <rect x={cx - 20} y={798} width={40} height={30} rx={4} fill={BTN} stroke={BTN_LINE} strokeWidth={1.5} />
      <rect x={cx - 24} y={842} width={10} height={100} rx={2} fill={DARK} />
      <rect x={cx - 20} y={990} width={40} height={30} rx={4} fill={BTN} stroke={BTN_LINE} strokeWidth={1.5} />
      <rect x={cx - 34} y={1060} width={68} height={50} rx={4} fill="#1c1f23" stroke={SEC_LINE} strokeWidth={2} />
      <rect x={cx - 20} y={1160} width={40} height={30} rx={4} fill={BTN} stroke={BTN_LINE} strokeWidth={1.5} />
      <rect x={cx - 4} y={1262} width={8} height={420} rx={4} fill="#141517" />
      <rect x={cx - 24} y={cy} width={48} height={34} rx={5} fill="#c9cdd2" stroke={BTN_LINE} strokeWidth={1.5} />
      <line x1={cx - 18} y1={cy + 17} x2={cx + 18} y2={cy + 17} stroke={DARK} strokeWidth={3} />
    </g>
  );
};

/** 콘솔 윗면 전체(D 단위). on = GATE 단추 불빛, lit = GATE THRESHOLD LED 고리 칸 수, down = GATE 단추가 눌린 정도 */
export const Console: React.FC<{on: number; lit: number; down: number}> = ({on, lit, down}) => (
  <g>
    <defs>
      <pattern id="e18-grill" width={14} height={14} patternUnits="userSpaceOnUse">
        <circle cx={7} cy={7} r={3.2} fill="#1d1f22" />
      </pattern>
    </defs>
    {/* 몸통: 옆 볼, 윗면, 앞 턱 */}
    <g className="s2">
      <rect x={131} y={46} width={3091} height={1946} rx={70} fill={EDGE} />
    </g>
    <rect x={200} y={52} width={2953} height={1716} rx={30} fill={FACE} />
    <rect x={200} y={1768} width={2953} height={200} rx={30} fill="#313437" />
    <rect x={368} y={62} width={1105} height={46} fill="url(#e18-grill)" />
    <rect x={1789} y={62} width={1105} height={46} fill="url(#e18-grill)" />
    <line x1={210} y1={124} x2={3143} y2={124} stroke={EDGE} strokeWidth={4} />

    {/* 구역 틀(개요 그림의 다섯 구역) */}
    {([[237, 138, 1446, 605], [1709, 138, 999, 605], [2722, 138, 382, 605], [237, 769, 1446, 986], [1709, 769, 881, 986], [2617, 769, 487, 986]] as Rect[]).map((r, i) => (
      <rect key={i} x={r[0]} y={r[1]} width={r[2]} height={r[3]} rx={18} fill="none" stroke={FRAME} strokeWidth={3} />
    ))}

    {/* 채널 스트립: CONFIG / PREAMP */}
    <Sec r={[263, 277, 442, 223]} name="CONFIG / PREAMP" />
    <Knob x={370} y={358} lit={10} />
    <Lbl x={370} y={421} s="GAIN" />
    <rect x={474} y={300} width={20} height={112} rx={3} fill={DARK} />
    {['CLIP', '-3', '-6', '-9', '-12', '-18', '-30', 'SIG'].map((s, i) => (
      <g key={s}>
        <rect x={478} y={305 + i * 13.4} width={12} height={6} rx={1.5} fill="#3a3d41" />
        <text x={500} y={311 + i * 13.4} fontSize={8} fontWeight={700} fill={PRINT}>
          {s}
        </text>
      </g>
    ))}
    <Lbl x={484} y={432} s="LEVEL / dB" size={9.5} />
    <Knob x={596} y={358} lit={3} />
    <Lbl x={596} y={421} s="FREQUENCY" />
    <Btn x={303} y={437} />
    <Lbl x={328} y={496} s="48V" size={13} w={800} />
    <Btn x={389} y={437} />
    <Lbl x={414} y={497} s="Ø" size={15} w={800} />
    <Btn x={571} y={437} />
    <Lbl x={596} y={496} s="LOW CUT" />
    <View x={658} y={461} />

    {/* GATE · DYNAMICS(사이에 GR 미터) */}
    <Sec r={[263, 512, 215, 223]} name="GATE" />
    <Sec r={[490, 512, 215, 223]} name="DYNAMICS" />
    <Knob x={371} y={595} lit={lit} />
    <Lbl x={371} y={658} s="THRESHOLD" />
    <g className={down > 0.5 ? 's3 down' : 's3'} transform={`translate(0 ${3 * down})`}>
      <Btn x={X_BTN[0]} y={X_BTN[1]} on={on} />
    </g>
    <Lbl x={371} y={731} s="GATE / DUCKER" size={9.5} />
    <View x={433} y={697} />
    <Knob x={597} y={595} lit={8} />
    <Lbl x={597} y={658} s="THRESHOLD" />
    <Btn x={571} y={673} />
    <Lbl x={596} y={731} s="COMP / EXP" size={9.5} />
    <View x={659} y={697} />
    <rect x={474} y={535} width={20} height={112} rx={3} fill={DARK} />
    <Lbl x={484} y={665} s="GR / dB" size={9.5} />

    {/* EQUALIZER · BUS SENDS · MAIN BUS · USB RECORDER */}
    <Sec r={[715, 277, 513, 458]} name="EQUALIZER" />
    <rect x={755} y={378} width={28} height={160} rx={4} fill={DARK} />
    <path d="M720 360 H810 V450 M810 470 V520 H860 M925 400 V360 H1010 V450 M960 595 H1010 V545 M1095 400 V478 M1095 557 V636" fill="none" stroke="#15171a" strokeWidth={4} />
    <Btn x={800} y={437} />
    <Knob x={925} y={358} lit={7} />
    <Knob x={1010} y={500} lit={9} />
    <Knob x={867} y={595} lit={8} />
    <Btn x={842} y={673} />
    {[400, 478, 557, 636].map((y) => (
      <Btn key={y} x={1110} y={y - 22} />
    ))}
    <View x={1182} y={697} />
    <Sec r={[1240, 277, 242, 458]} name="BUS SENDS" />
    {[358, 463, 570, 676].map((y, i) => (
      <g key={y}>
        <Knob x={1302} y={y} lit={[11, 9, 6, 4][i]} />
        <Btn x={1386} y={[400, 478, 557, 636][i] - 22} />
      </g>
    ))}
    <View x={1436} y={697} />
    <Sec r={[1493, 277, 167, 458]} name="MAIN BUS" />
    <Knob x={1576} y={358} lit={11} />
    <Btn x={1551} y={437} />
    <Knob x={1576} y={570} lit={8} />
    <Btn x={1551} y={650} />
    <View x={1612} y={697} />
    <Sec r={[1493, 145, 167, 120]} name="USB RECORDER" />
    <rect x={1505} y={178} width={48} height={16} rx={2} fill={DARK} />
    <View x={1612} y={221} />

    {/* 화면(빈 유리) · 오른쪽 단추 8 · 아래 손잡이 6 */}
    <rect x={1770} y={160} width={760} height={380} rx={14} fill="#232629" />
    <rect x={1790} y={178} width={720} height={344} rx={6} fill="#121417" />
    {Array.from({length: 8}, (_, i) => (
      <rect key={i} x={2552} y={168 + i * 46} width={70} height={34} rx={6} fill={BTN} stroke={BTN_LINE} strokeWidth={1.5} />
    ))}
    {Array.from({length: 6}, (_, i) => (
      <circle key={i} cx={1841 + i * 92} cy={608} r={28} fill={DARK} stroke="#000" strokeWidth={1.5} />
    ))}
    {/* 모니터·토크백 */}
    <Knob x={2800} y={300} r={40} lit={8} />
    <Knob x={2800} y={470} r={40} lit={6} />
    <circle cx={3010} cy={220} r={34} fill={DARK} stroke={BTN_LINE} strokeWidth={3} />
    <circle cx={3010} cy={360} r={34} fill={DARK} stroke={BTN_LINE} strokeWidth={3} />
    <Knob x={3010} y={510} r={40} lit={7} />
    {[[2778, 610], [2778, 680], [2988, 610], [2988, 680]].map(([x, y]) => (
      <Btn key={`${x}${y}`} x={x} y={y} w={44} h={30} />
    ))}

    {/* 입력 페이더 16 · 그룹/버스 8 + 메인 */}
    {Array.from({length: 16}, (_, i) => (
      <Strip key={i} cx={384 + 84 * i} i={i} cap={CAPS[i]} />
    ))}
    {Array.from({length: 8}, (_, i) => (
      <Strip key={`g${i}`} cx={1844 + 85 * i} i={i} cap={CAPS[16 + i]} />
    ))}
    <Strip cx={2551} i={1} cap={CAPS[24]} />
    {[800, 1190, 1270, 1350, 1430].map((y) => (
      <g key={y}>
        <rect x={268} y={y} width={50} height={30} rx={4} fill={BTN} stroke={BTN_LINE} strokeWidth={1.5} />
        <rect x={1722} y={y} width={50} height={30} rx={4} fill={BTN} stroke={BTN_LINE} strokeWidth={1.5} />
      </g>
    ))}
    {/* 오른쪽 아래: 할당 손잡이 4, 단추, 뮤트 그룹 6, 손 받침(로고 없음) */}
    {[2670, 2779, 2888, 2998].map((x, i) => (
      <g key={x}>
        <Knob x={x} y={979} r={40} lit={[5, 9, 7, 11][i]} />
        <Btn x={x - 22} y={1130} w={44} h={30} />
        <Btn x={x - 22} y={1220} w={44} h={30} />
      </g>
    ))}
    {[1490, 1570, 1650].map((y) => (
      <g key={y}>
        <Btn x={2650} y={y} w={44} h={34} />
        <Btn x={2729} y={y} w={44} h={34} />
      </g>
    ))}
    <rect x={2827} y={1453} width={237} height={276} rx={24} fill="#2e3135" />
  </g>
);

// ---- 카메라: 채널 스트립 윗부분(입력 페이더 머리까지) → GATE · DYNAMICS 칸(1.95배).
// 초점 F(GATE · DYNAMICS 칸 가운데)가 화면에서 곧게 옮겨 가고 배율은 곱으로 바뀐다(15편 방법) ----
export const XCLIP: Rect = [84, 424, 912, 832]; // 흰 판 안쪽 24px
const K0 = 912 / 1446;
const K1 = 1.95;
const F: P = [484, 623];
const S0: P = [84 + (F[0] - 237) * K0, 424 + (F[1] - 100) * K0];
const S1: P = [540, 830];
export const xCam = (u: number) => {
  const k = K0 ** (1 - u) * K1 ** u;
  return {k, s: [lerp(S0[0], S1[0], u), lerp(S0[1], S1[1], u)] as P};
};
/** D 단위 자리를 카메라 u에서 화면 자리로 */
export const xToScreen = (u: number, d: P): P => {
  const {k, s} = xCam(u);
  return [s[0] + (d[0] - F[0]) * k, s[1] + (d[1] - F[1]) * k];
};
const bc = xToScreen(1, [X_BTN[0] + X_BTN[2] / 2, X_BTN[1] + X_BTN[3] / 2]);
/** 다 들어간 뒤(u = 1) GATE 단추의 화면 사각형 */
export const X_BTN_SCREEN: Rect = [bc[0] - (X_BTN[2] / 2) * K1, bc[1] - (X_BTN[3] / 2) * K1, X_BTN[2] * K1, X_BTN[3] * K1];
export const X_KNOB_SCREEN: P = xToScreen(1, X_KNOB);

/** 첫 화면 그림. u = 카메라(0 채널 스트립 → 1 GATE · DYNAMICS), here = 「여기」 점선 테두리 불투명도 */
export const PanelX: React.FC<{u: number; on: number; lit: number; down: number; here?: number}> = ({u, on, lit, down, here = 0}) => {
  const {k, s} = xCam(u);
  return (
    <g>
      <defs>
        <clipPath id="e18-xclip">
          <rect x={XCLIP[0]} y={XCLIP[1]} width={XCLIP[2]} height={XCLIP[3]} rx={28} />
        </clipPath>
      </defs>
      <g clipPath="url(#e18-xclip)">
        <g transform={`translate(${s[0]} ${s[1]}) scale(${k}) translate(${-F[0]} ${-F[1]})`}>
          <Console on={on} lit={lit} down={down} />
          {here > 0 ? <rect x={252} y={500} width={464} height={247} rx={22} fill="none" stroke={YEL} strokeWidth={6 / k} strokeDasharray={`${18 / k} ${12 / k}`} opacity={here} /> : null}
        </g>
      </g>
    </g>
  );
};
