import React from 'react';
import {tween} from '../../shared/motion';
import {fade, GRN, INK, LBL, life, M2, M3, pop, RED, Ring, Tag, Txt, YEL, type Rect} from '../18-noise-gate/Draw';
import {Knob} from '../18-noise-gate/Panel';
import {DRUM, MIC, project, type Cam, type V3} from '../10-livestream-headphone-check/Church3D';
import {Meter, RANGE, redAt, U_CROSS, U_TAIL_END, Wave, type Mode} from './Wave';

// 25 그림 다섯(2D): P 두 칸(위 게이트·아래 익스팬더), W 보컬 채널, R 비율 눈금, T 비율 그래프, K 채널의 게이트 칸.
// 3D 위 덧그림: 무대(드럼 울림·새어 드는 곡선·딱지), 아래·위 띠(앞 그림의 파형이 내려와 붙는다).
// 좌표는 모두 1080×1920 화면 좌표. 흰 판은 x 60~1020, y 400~1280.

// ---- P ----
export const GW: Rect = [100, 478, 700, 320];
export const EW: Rect = [100, 892, 700, 320];
// 막대 글자 「줄이는 양」(806~926)이 카메라를 1.06배 당겨도 x 958 안에 들게 칸을 좁혔다
const MX = 840;
const MH = 250;
/** 재생 선 자리의 줄이는 양(0~1) */
export const redV = (mode: Mode, u: number | null) => (u === null || u < 0.05 ? 0 : redAt(mode, u) / RANGE); // 첫 음절 앞(말 없음)은 0

export type RowState = {r: Rect; mode: Mode; proc?: number; play?: number | null; thr?: number; ghost?: number; mark?: number; op?: number; meter?: number; label?: number};
export const Row: React.FC<RowState & {name: string}> = ({r, mode, proc = 1, play = null, thr = 1, ghost = 1, mark = 0, op = 1, meter = 1, label = 1, name}) => (
  <g opacity={op}>
    {label > 0 ? <Txt x={r[0]} y={r[1] - 20} s={name} size={34} w={800} op={label} /> : null}
    <Wave r={r} mode={mode} proc={proc} play={play} thr={thr} ghost={ghost} mark={mark} />
    <Meter x={MX} y={r[1]} h={MH} v={redV(mode, play)} op={meter} />
  </g>
);

// ---- W 보컬 채널 ----
export const WW: Rect = [100, 770, 860, 370];
/** 보컬 마이크 칸(무대의 그 마이크: 셔츠와 같은 회색 손잡이) */
export const MicBox: React.FC<{op: number}> = ({op}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <rect x={100} y={440} width={460} height={250} rx={28} fill="#f3f4f2" stroke="#d6d8d4" strokeWidth={2} />
      <g className="s2">
        <rect x={180} y={560} width={16} height={110} rx={6} fill={M3} stroke={INK} strokeWidth={3} />
        <path d="M188 664 L130 684 M188 664 L246 684" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <rect x={164} y={512} width={48} height={70} rx={14} fill="#5a6068" stroke={INK} strokeWidth={3} />
        <circle cx={188} cy={500} r={34} fill={M2} stroke={INK} strokeWidth={3} />
        <path d="M166 488 h44 M162 500 h52 M166 512 h44" stroke={M3} strokeWidth={3} />
        <circle cx={176} cy={488} r={7} fill="#fff" opacity={0.8} />
      </g>
      <Txt x={270} y={560} s="보컬 마이크" size={44} w={800} />
      <Txt x={270} y={612} s="(무대의 그 마이크)" size={30} fill={LBL} />
    </g>
  );

// ---- R 비율 눈금 ----
const RL = 220;
const RR = 600;
const RT = 560;
const RB = 1190;
export const R_THR = 712;
const TICK = 46;
export const R_LINE: [number, number, number] = [170, 910, R_THR];
const Ruler: React.FC<{x: number; name: string; lv: number}> = ({x, name, lv}) => (
  <g>
    <Txt x={x + 35} y={RT - 22} s={name} size={32} w={800} anchor="middle" />
    <rect x={x} y={RT} width={70} height={RB - RT} rx={14} fill="#f3f4f2" stroke={INK} strokeWidth={3} />
    {Array.from({length: 13}, (_, i) => {
      const y = R_THR - 3 * TICK + i * TICK;
      return y > RT + 8 && y < RB - 8 ? <line key={i} x1={x + 10} y1={y} x2={x + 34} y2={y} stroke={M3} strokeWidth={4} strokeLinecap="round" /> : null;
    })}
    <circle cx={x + 35} cy={lv} r={20} fill={GRN} stroke={INK} strokeWidth={4} className="s3" />
  </g>
);
const Down: React.FC<{x: number; y1: number; y2: number; op: number}> = ({x, y1, y2, op}) =>
  op <= 0 || y2 - y1 < 4 ? null : (
    <g opacity={op} stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none">
      <line x1={x} y1={y1} x2={x} y2={y2} />
      <path d={`M${x - 12} ${y2 - 14} L${x} ${y2} L${x + 12} ${y2 - 14}`} strokeLinejoin="round" />
    </g>
  );
/** t는 R 시작부터 잰 초가 아니라 영상 시각. at: [1:2 딱지, 왼쪽 화살표, 오른쪽 화살표] */
export const PicR: React.FC<{t: number; at: [number, number, number]; line: number}> = ({t, at, line}) => {
  const [aB, aL, aR] = at;
  // 문턱 위에서는 들어온 크기 = 나간 크기로 같이 오르내리다가, 화살표 때 문턱 아래로 내려가 멈춘다
  const bob = (end: number) => R_THR - 80 + 22 * Math.sin(2 * Math.PI * 0.7 * Math.min(t, end));
  const lvL = tween(t, aL - 0.1, 0.5, bob(aL - 0.1), R_THR + TICK, 'power2.inOut');
  // 나간 크기는 들어온 크기와 같은 때 내려간다(1칸 → 2칸). 화살표·딱지만 aR에
  const lvR = tween(t, aL - 0.1, 0.5, bob(aL - 0.1), R_THR + 2 * TICK, 'power2.inOut');
  return (
    <g>
      <Ruler x={RL} name="들어온 크기" lv={lvL} />
      <Ruler x={RR} name="나간 크기" lv={lvR} />
      {line > 0 ? (
        <g opacity={line}>
          <line x1={R_LINE[0]} y1={R_THR} x2={R_LINE[1]} y2={R_THR} stroke={RED} strokeWidth={5} strokeDasharray="16 10" />
          <Txt x={445} y={R_THR - 16} s="스레시홀드" size={30} w={800} fill={RED} anchor="middle" />
        </g>
      ) : null}
      <Down x={RL + 110} y1={R_THR} y2={lvL} op={tween(t, aL + 0.2, 0.2, 0, 1)} />
      <Tag x={RL + 136} y={R_THR + TICK - 29} s="1 dB 아래" kind="ink" size={30} sc={pop(t, aL + 0.3)} />
      <Down x={RR + 110} y1={R_THR} y2={lvR} op={tween(t, aR + 0.2, 0.2, 0, 1)} />
      <Tag x={RR + 136} y={R_THR + 2 * TICK - 29} s="2 dB 아래" kind="green" size={30} sc={pop(t, aR + 0.3)} />
      <Tag x={345} y={1080} s="1 : 2" kind="yellow" size={52} sc={pop(t, aB)} />
    </g>
  );
};

// ---- T 비율 그래프 ----
const TX0 = 180;
const TY0 = 1170;
const TS = 690;
const LO = -60;
export const T_THR = -24;
const gx = (db: number) => TX0 + ((db - LO) / -LO) * TS;
const gy = (db: number) => TY0 - ((db - LO) / -LO) * TS;
export const T_LINE_X = gx(T_THR);
/** 문턱 아래 기울기 R(1:R)의 선. R = Infinity면 게이트(세로로 떨어진다) */
function curve(R: number) {
  if (!Number.isFinite(R)) return `${gx(T_THR)},${gy(T_THR)} ${gx(T_THR)},${gy(LO)}`;
  const inAtLo = T_THR - (T_THR - LO) / R;
  return `${gx(T_THR)},${gy(T_THR)} ${gx(inAtLo)},${gy(LO)}`;
}
export const PicT: React.FC<{t: number; a: number; line: number}> = ({t, a, line}) => {
  const k1 = tween(t, a + 0.35, 0.4, 0, 1);
  const k2 = tween(t, a + 1.0, 0.4, 0, 1);
  const k3 = tween(t, a + 1.65, 0.4, 0, 1);
  return (
    <g>
      <line x1={TX0} y1={TY0} x2={TX0 + TS} y2={TY0} stroke={INK} strokeWidth={4} />
      <line x1={TX0} y1={TY0} x2={TX0} y2={TY0 - TS} stroke={INK} strokeWidth={4} />
      <Txt x={TX0 + TS} y={TY0 + 48} s="들어온 크기 →" size={30} w={700} fill={LBL} anchor="end" />
      <Txt x={TX0 - 20} y={TY0 - TS - 22} s="↑ 나간 크기" size={30} w={700} fill={LBL} />
      {line > 0 ? (
        <g opacity={line}>
          <line x1={T_LINE_X} y1={TY0 - TS} x2={T_LINE_X} y2={TY0} stroke={RED} strokeWidth={5} strokeDasharray="16 10" />
          <Txt x={T_LINE_X + 14} y={TY0 - TS + 34} s="스레시홀드" size={30} w={800} fill={RED} />
        </g>
      ) : null}
      <line x1={gx(T_THR)} y1={gy(T_THR)} x2={gx(0)} y2={gy(0)} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <polyline points={curve(2)} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={k1} strokeDasharray={`${k1 * 900} 900`} />
      <Txt x={gx(-46) - 20} y={gy(LO) - 18} s="1:2" size={32} w={800} fill="#0a7548" anchor="end" op={k1} />
      <polyline points={curve(4)} fill="none" stroke="#0a5e3a" strokeWidth={8} strokeLinecap="round" opacity={k2} strokeDasharray={`${k2 * 900} 900`} />
      <Txt x={gx(-33) + 22} y={gy(LO) - 18} s="1:4" size={32} w={800} fill="#0a5e3a" op={k2} />
      <polyline points={curve(Infinity)} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={k3} strokeDasharray={`${k3 * 900} 900`} />
      <Txt x={gx(T_THR) + 18} y={gy(LO) - 18} s="게이트" size={32} w={800} op={k3} />
      <Tag x={210} y={gy(-14)} s="비율이 클수록 → 게이트" kind="yellow" size={28} sc={pop(t, a + 2.1)} />
      <Txt x={540} y={1256} s="기기에 따라 2:1로도 적어요" size={26} fill={LBL} anchor="middle" op={tween(t, a + 2.1, 0.3, 0, 1)} />
    </g>
  );
};

// ---- K 채널의 게이트 칸 ----
export const KBOX: Rect[] = [100, 400, 700].map((x) => [x, 530, 260, 300]);
export const KPV: Rect = [100, 900, 860, 320];
const KBox: React.FC<{r: Rect; name: string; val: string; lit: number; on: boolean}> = ({r, name, val, lit, on}) => (
  <g>
    <rect x={r[0]} y={r[1]} width={r[2]} height={r[3]} rx={26} fill="#2b2e33" className="s2" />
    <Txt x={r[0] + r[2] / 2} y={r[1] + 50} s={name} size={30} w={800} fill="#fff" anchor="middle" />
    <Knob x={r[0] + r[2] / 2} y={r[1] + 145} r={62} lit={lit} />
    <rect x={r[0] + 30} y={r[1] + 222} width={r[2] - 60} height={54} rx={27} fill={on ? YEL : '#eef1f4'} />
    <Txt x={r[0] + r[2] / 2} y={r[1] + 260} s={val} size={30} w={800} anchor="middle" />
  </g>
);
/** m: 모드가 익스팬더로 넘어간 정도(0~1), ratio: 비율을 1:2로 맞췄나, ring: 노란 테두리를 둘 칸 번호 */
/** r: 비율을 맞춘 정도(0~1). 모드만 바꾸면(비율 —) 아직 줄이지 않고, 비율을 맞출 때 비탈이 된다. wave: 미리 보기 파형을 그리나 */
export const PicK: React.FC<{m: number; ratio: boolean; r: number; ring: number | null; ringOp: number; pv: Rect; pvOp: number; play: number | null; wave: boolean}> = ({m, ratio, r, ring, ringOp, pv, pvOp, play, wave}) => (
  <g>
    <g opacity={pvOp}>
      <rect x={100} y={430} width={860} height={70} rx={22} fill={INK} />
      <Txt x={530} y={477} s="보컬 채널 · 게이트 칸" size={32} w={800} fill="#fff" anchor="middle" />
      <KBox r={KBOX[0]} name="스레시홀드" val="그대로" lit={8} on={false} />
      <KBox r={KBOX[1]} name="모드" val={m < 0.5 ? '게이트' : '익스팬더'} lit={m < 0.5 ? 4 : 11} on={m >= 0.5} />
      <KBox r={KBOX[2]} name="비율" val={ratio ? '1 : 2' : '—'} lit={ratio ? 5 : 1} on={ratio} />
      {ring !== null ? <Ring r={[KBOX[ring][0] - 12, KBOX[ring][1] - 12, KBOX[ring][2] + 24, KBOX[ring][3] + 24]} op={ringOp} /> : null}
      <Txt x={pv[0]} y={pv[1] - 18} s="미리 보기" size={30} w={700} fill={LBL} />
    </g>
    {wave ? (
      <>
        <Wave r={pv} mode="gate" play={play} op={1 - m} />
        {m > 0 && r < 1 ? <Wave r={pv} mode="raw" play={play} op={m * (1 - r)} bg={m >= 1} /> : null}
        {r > 0 ? <Wave r={pv} mode="exp" play={play} op={r} bg={false} /> : null}
      </>
    ) : null}
  </g>
);

// ---- 3D 위 띠 ----
/** 3D 장면의 아래(또는 위) 띠: 흰 바탕 + 이름 + 파형. 앞 그림의 파형 칸이 이 칸으로 옮겨 온다 */
export const BAND_LO: Rect = [100, 1128, 820, 132];
export const BAND_HI: Rect = [100, 448, 820, 126];
export const BandBg: React.FC<{top: boolean; name: string; op: number}> = ({top, name, op}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <rect x={60} y={top ? 400 : 1086} width={960} height={top ? 192 : 194} fill="#fff" />
      <line x1={60} y1={top ? 592 : 1086} x2={1020} y2={top ? 592 : 1086} stroke="#d6d8d4" strokeWidth={2} />
      <Txt x={100} y={top ? 436 : 1116} s={name} size={26} w={700} fill={LBL} />
    </g>
  );

// ---- 무대 덧그림 ----
const STAGE_Y = 0.7; // Church3D.tsx 안의 값(내보내지 않는다)
export const DRUM_TOP: V3 = [DRUM[0], STAGE_Y + 0.85, DRUM[2]];
export const MIC_HEAD: V3 = [MIC[0], STAGE_Y + 1.55, MIC[2] + 0.14];
export const SINGER: V3 = [MIC[0], STAGE_Y + 1.1, MIC[2] - 0.45];
/** 3D 점 둘 사이를 위로 휘는 점선(드럼에서 마이크로). upto: 그어진 정도 */
export const Arc: React.FC<{cam: Cam; a: V3; b: V3; w: number; op: number; upto?: number}> = ({cam, a, b, w, op, upto = 1}) => {
  if (op <= 0 || upto <= 0) return null;
  const [x0, y0] = project(cam, a);
  const [x1, y1] = project(cam, b);
  const cx = (x0 + x1) / 2;
  const cy = Math.min(y0, y1) - 140;
  const pts: string[] = [];
  for (let i = 0; i <= 30; i++) {
    const u = (i / 30) * upto;
    pts.push(`${((1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x1).toFixed(1)},${((1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * y1).toFixed(1)}`);
  }
  return <polyline points={pts.join(' ')} fill="none" stroke="#6f7780" strokeWidth={w} strokeDasharray="16 12" strokeLinecap="round" opacity={op} />;
};
/** 드럼이 한 번 울린다: 심벌 둘레로 퍼지는 호 셋(at초에 시작) */
export const Hit: React.FC<{cam: Cam; t: number; at: number}> = ({cam, t, at}) => {
  if (t < at || t > at + 0.9) return null;
  const [x, y] = project(cam, DRUM_TOP);
  return (
    <g fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const u = tween(t, at + i * 0.1, 0.55, 0, 1, 'power1.out');
        const r = 40 + u * 70 + i * 22;
        return <path key={i} d={`M${x + r * 0.5} ${y - r * 0.85} A${r} ${r} 0 0 1 ${x + r * 0.5} ${y + r * 0.85}`} opacity={(1 - u) * 0.9} />;
      })}
    </g>
  );
};
export {fade, life, pop, U_CROSS, U_TAIL_END};
