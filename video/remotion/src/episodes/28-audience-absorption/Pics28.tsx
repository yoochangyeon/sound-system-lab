import React from 'react';
import {Floor, INK, LBL, YEL} from '../15-phantom-power-48v/Draw';
import {Tag, tagW, type TagSpec} from '../26-ring-out-narrow-cut/Pics';

// 28 2D 그림(좌표는 1080×1920 화면 좌표, 흰 판 x 60~1020 · y 400~1280, 버튼 기둥 x 960~ 에는 글자를 두지 않는다).
//  D 옆에서 자른 본당(빈 · 찬, 소리 구슬 하나와 「소리가 멈춘 뒤 남는 시간」 막대) · D2 단면 둘(작게)
//  M 낮은 소리(킥 드럼) · 높은 소리(심벌)와 「사람이 먹는 양」 막대 · C 의자(나무 장의자 · 천을 씌운 의자)와 「먹는 양」 막대
//  R 믹서 윗면 한 조각(채널 띠의 GAIN · HIGH, 리버브 리턴 페이더). 특정 기종이 아닌 일반 그림(로고 · 모델명 · 화면 UI 없음)
// 판 위쪽 그림 이름은 두지 않는다(카메라가 당길 때 판 위 가장자리에서 잘린다). 막대 길이는 그림의 뜻만 보이는 값이다(측정값이 아니다. 숫자 · 초를 쓰지 않는다, script.md 「화면 메모」).
export {INK, YEL};
export {Tag, tagW, type TagSpec};

export const WOOD = '#cdb89d';
export const WOOD_D = '#b9a185';
export const WOOD_L = '#e2d2bb';
const SHIRTS = ['#c9cfd6', '#8d959f', '#dcd5c8', '#5a6068', '#e4e8ec', '#3a3f46'];
const HAIR = ['#2b2420', '#3d322b', '#6f6a64', '#1f1c1a', '#4b3f38', '#2b2420'];

export const ICONS = `
<linearGradient id="e28-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0dfae"/><stop offset="0.5" stop-color="#d9c48e"/><stop offset="1" stop-color="#b59c5f"/></linearGradient>
<linearGradient id="e28-shell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#555b64"/><stop offset="1" stop-color="#25282d"/></linearGradient>
<linearGradient id="e28-mix" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#33383f"/><stop offset="1" stop-color="#22262b"/></linearGradient>
<linearGradient id="e28-cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e9ec"/><stop offset="0.5" stop-color="#e6e9ec"/><stop offset="0.5" stop-color="#a9b0b8"/><stop offset="1" stop-color="#a9b0b8"/></linearGradient>
<linearGradient id="e28-fab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa1aa"/><stop offset="1" stop-color="#7a828c"/></linearGradient>`;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const Tags: React.FC<{list?: TagSpec[]}> = ({list}) => <>{(list ?? []).map((g, i) => <Tag key={i} x={g.x} y={g.y} s={g.s} kind={g.kind} size={g.size} sc={g.sc} />)}</>;

// ════════ 소리 구슬(시각표를 따라 곧게 옮겨 가고, 닿을 때마다 줄어든다) ════════
/** [시각(초, 그 구슬의 출발부터), x, y, 닿은 뒤 크기 비율] */
export type Hop = [number, number, number, number];
export type Bead = {x: number; y: number; r: number; op: number};
export const beadAt = (hops: Hop[], tau: number, r0: number, fadeAt = 1e9, fadeLen = 0.6): Bead | null => {
  if (tau < hops[0][0]) return null;
  let r = r0;
  for (let i = 0; i < hops.length - 1; i++) {
    const [ta, xa, ya] = hops[i];
    const [tb, xb, yb, kb] = hops[i + 1];
    if (tau < tb) {
      const u = (tau - ta) / (tb - ta);
      return {x: xa + (xb - xa) * u, y: ya + (yb - ya) * u, r, op: 1 - clamp01((tau - fadeAt) / fadeLen)};
    }
    r *= kb;
  }
  return null;
};
/** 지난 닿은 자리마다 흰 고리가 잠깐 퍼졌다 사라진다 */
export const hitsAt = (hops: Hop[], tau: number) =>
  hops.slice(1).map(([th, x, y]) => {
    const u = (tau - th) / 0.6;
    return u < 0 || u > 1 ? null : {x, y, u};
  });

// ════════ D 옆에서 자른 본당 ════════
export const D_FLOOR = 1070;
export const D_CEIL = 482;
export const D_FRONT = 92;
export const D_BACK = 990;
export const PEW_X = [372, 470, 568, 666, 764, 862];
/** 앉은 사람 머리 가운데(옆모습, 무대 쪽 = 왼쪽을 본다) */
export const headOf = (i: number): [number, number] => [PEW_X[i] + 30, 893];
export const SPK_MOUTH: [number, number] = [322, 640];
export type DState = {
  /** 사람이 앉은 정도(자리마다 0~1) */
  seat: number[];
  /** 사람마다 노란 흡음 점 */
  dots: number[];
  bead: Bead | null;
  hits: ({x: number; y: number; u: number} | null)[];
  /** 스피커 앞 소리 표시(나가는 중) */
  emit: number;
  /** 아래 막대: 채운 비율(0~1, 판 폭 기준) · 빈 때 막대를 옅게 남긴 것 */
  bar: number;
  ghost: number;
  barOp?: number;
  tags?: TagSpec[];
};
const SideSeated: React.FC<{i: number; u: number; dot: number}> = ({i, u, dot}) => {
  if (u <= 0) return null;
  const a = PEW_X[i];
  const e = 1 - (1 - u) * (1 - u);
  const dy = -36 * (1 - e);
  const shirt = SHIRTS[i % SHIRTS.length];
  const hair = HAIR[i % HAIR.length];
  return (
    <g transform={`translate(0 ${dy})`} opacity={clamp01(u * 2.5)}>
      {/* 다리: 허벅지는 앉는 판 위로 앞(왼쪽)으로, 종아리는 바닥으로 */}
      <path d={`M${a + 44} 990 L${a - 2} 988 L${a - 6} ${D_FLOOR - 4}`} fill="none" stroke="#3a3f47" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
      {/* 몸통(등받이에 기댄 채 살짝 뒤로) */}
      <rect x={a + 12} y={912} width={40} height={84} rx={18} fill={shirt} stroke={INK} strokeWidth={3} transform={`rotate(6 ${a + 32} 990)`} />
      <rect x={a + 16} y={918} width={9} height={70} rx={4} fill="#fff" opacity={0.28} transform={`rotate(6 ${a + 32} 990)`} />
      <circle cx={a + 30} cy={893} r={19} fill="#f5c9ad" stroke={INK} strokeWidth={3} />
      <path d={`M${a + 12} 892 A19 19 0 0 1 ${a + 48} 886 L${a + 44} 896 Q${a + 30} 880 ${a + 14} 898 Z`} fill={hair} />
      {dot > 0 ? <circle cx={a + 40} cy={932} r={10} fill={YEL} stroke={INK} strokeWidth={3} opacity={dot} /> : null}
    </g>
  );
};
/** 장의자 옆모습(앉는 판 · 기운 등받이 · 옆판), 판에 놓인 물건이라 바닥 그늘 두 겹 */
const SidePew: React.FC<{a: number}> = ({a}) => (
  <g>
    <Floor x={a + 34} y={D_FLOOR - 4} w={78} h={6} />
    <path d={`M${a - 4} 996 L${a + 58} 996 L${a + 58} ${D_FLOOR} L${a + 46} ${D_FLOOR} L${a + 46} 1010 L${a + 6} 1010 L${a + 6} ${D_FLOOR} L${a - 4} ${D_FLOOR} Z`} fill={WOOD_D} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <rect x={a - 8} y={984} width={70} height={14} rx={3} fill={WOOD} stroke={INK} strokeWidth={3} />
    <line x1={a - 4} y1={987} x2={a + 56} y2={987} stroke="#fff" strokeWidth={3} opacity={0.5} />
    <path d={`M${a + 50} 994 L${a + 66} 910 L${a + 78} 912 L${a + 64} 996 Z`} fill={WOOD} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </g>
);
export const PicD: React.FC<{s: DState; small?: boolean}> = ({s, small}) => {
  const ceilY = D_CEIL;
  const barX = 130;
  const barW = 820;
  return (
    <g>
      {/* 방 안(옅은 벽색) */}
      <rect x={D_FRONT} y={ceilY} width={D_BACK - D_FRONT} height={D_FLOOR - ceilY} fill="#f3f0ea" />
      {/* 자른 벽 · 천장 · 바닥(먹색 띠) */}
      <rect x={D_FRONT - 16} y={ceilY - 16} width={D_BACK - D_FRONT + 32} height={16} rx={4} fill="#5a6068" stroke={INK} strokeWidth={3} />
      <rect x={D_FRONT - 16} y={D_FLOOR} width={D_BACK - D_FRONT + 32} height={20} rx={4} fill="#5a6068" stroke={INK} strokeWidth={3} />
      <rect x={D_FRONT - 16} y={ceilY - 16} width={16} height={D_FLOOR - ceilY + 36} rx={4} fill="#5a6068" stroke={INK} strokeWidth={3} />
      <rect x={D_BACK} y={ceilY - 16} width={16} height={D_FLOOR - ceilY + 36} rx={4} fill="#5a6068" stroke={INK} strokeWidth={3} />
      {/* 서까래 자리(천장 아래 작은 보) */}
      {[220, 400, 580, 760, 920].map((x) => (
        <rect key={x} x={x - 10} y={ceilY} width={20} height={16} fill={WOOD} stroke={INK} strokeWidth={2} />
      ))}
      {/* 무대 */}
      <rect x={D_FRONT} y={1000} width={180} height={D_FLOOR - 1000} fill="#ddd0bb" stroke={INK} strokeWidth={3} />
      <line x1={D_FRONT + 4} y1={1004} x2={D_FRONT + 176} y2={1004} stroke="#fff" strokeWidth={4} opacity={0.6} />
      {/* 매단 스피커 */}
      <line x1={290} y1={ceilY} x2={290} y2={590} stroke={INK} strokeWidth={4} />
      <g filter="url(#sh-lift)">
        <g transform="rotate(-18 296 630)">
          <rect x={268} y={590} width={56} height={84} rx={6} fill="#25282d" stroke={INK} strokeWidth={3} />
          <rect x={270} y={592} width={10} height={80} rx={3} fill="#555b64" />
          <circle cx={308} cy={648} r={14} fill="#3a3f46" stroke="#111" strokeWidth={2} />
          <circle cx={308} cy={610} r={6} fill="#3a3f46" />
        </g>
      </g>
      {s.emit > 0 ? (
        <g opacity={s.emit} fill="none" stroke={YEL} strokeWidth={6} strokeLinecap="round">
          <path d="M352 628 Q366 650 360 676" />
          <path d="M370 616 Q392 650 382 690" />
        </g>
      ) : null}
      {PEW_X.map((a) => (
        <SidePew key={a} a={a} />
      ))}
      {PEW_X.map((a, i) => (
        <SideSeated key={a} i={i} u={s.seat[i] ?? 0} dot={s.dots[i] ?? 0} />
      ))}
      {/* 닿은 자리 */}
      {s.hits.map((h, i) =>
        h ? <circle key={i} cx={h.x} cy={h.y} r={12 + 30 * h.u} fill="none" stroke="#fff" strokeWidth={6} opacity={1 - h.u} /> : null,
      )}
      {s.hits.map((h, i) =>
        h ? <circle key={'c' + i} cx={h.x} cy={h.y} r={12 + 30 * h.u} fill="none" stroke={YEL} strokeWidth={3} opacity={(1 - h.u) * 0.9} /> : null,
      )}
      {s.bead && s.bead.r > 0.5 && s.bead.op > 0 ? (
        <g filter="url(#sh-lift)" opacity={s.bead.op}>
          <circle cx={s.bead.x} cy={s.bead.y} r={s.bead.r} fill={YEL} stroke={INK} strokeWidth={4} />
          <ellipse cx={s.bead.x - s.bead.r * 0.35} cy={s.bead.y - s.bead.r * 0.38} rx={s.bead.r * 0.28} ry={s.bead.r * 0.16} fill="#fff" opacity={0.55} />
        </g>
      ) : null}
      {/* 막대: 소리가 멈춘 뒤 남는 시간(판에 그려진 것이라 바닥 그늘 없음) */}
      {!small ? (
        <g opacity={s.barOp ?? 1}>
          <rect x={barX} y={1132} width={barW} height={46} rx={23} fill="#e9e6e0" stroke={INK} strokeWidth={3} />
          {s.ghost > 0 ? <rect x={barX} y={1132} width={barW * 0.7} height={46} rx={23} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="14 10" opacity={s.ghost * 0.55} /> : null}
          {s.bar > 0.03 ? <rect x={barX} y={1132} width={barW * s.bar} height={46} rx={23} fill={YEL} stroke={INK} strokeWidth={4} /> : null}
          <text x={barX + 4} y={1232} fontSize={32} fontWeight={800} fill={LBL}>
            소리가 멈춘 뒤 남는 시간
          </text>
        </g>
      ) : null}
      <Tags list={s.tags} />
    </g>
  );
};

// ════════ M 낮은 소리 · 높은 소리 ════════
export type MState = {low: number; high: number; smooth: number; lineOp: number; tags?: TagSpec[]};
const BAR_BASE = 1250;
const BAR_H = 170;
const VBar: React.FC<{x: number; v: number; w?: number}> = ({x, v, w = 90}) => (
  <g>
    <rect x={x - w / 2} y={BAR_BASE - BAR_H} width={w} height={BAR_H} rx={18} fill="#e9e6e0" stroke={INK} strokeWidth={3} />
    {v > 0.02 ? <rect x={x - w / 2} y={BAR_BASE - BAR_H * v} width={w} height={BAR_H * v} rx={18} fill={YEL} stroke={INK} strokeWidth={4} /> : null}
  </g>
);
/** 결 줄: u 0 = 뾰족한 톱니(쨍), 1 = 둥근 물결(부드럽게) */
const grain = (x0: number, x1: number, y: number, amp: number, u: number) => {
  const pts: string[] = [];
  const n = 120;
  for (let i = 0; i <= n; i++) {
    const p = i / n;
    const ph = p * 7;
    const fr = ph - Math.floor(ph);
    const saw = fr < 0.5 ? -1 + 4 * fr : 3 - 4 * fr; // 삼각 톱니
    const spike = Math.sign(saw) * Math.abs(saw) ** 0.35;
    const sm = Math.sin(ph * Math.PI * 2 - Math.PI / 2) * 0.55;
    pts.push(`${(x0 + (x1 - x0) * p).toFixed(1)},${(y - amp * (spike * (1 - u) + sm * u)).toFixed(1)}`);
  }
  return pts.join(' ');
};
export const PicM: React.FC<{s: MState}> = ({s}) => (
  <g>
    {/* 킥 드럼(앞에서 본 모습): 껍데기 · 앞 가죽 · 조임쇠 · 다리 */}
    <Floor x={300} y={984} w={360} h={12} />
    <line x1={190} y1={900} x2={160} y2={984} stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <line x1={410} y1={900} x2={440} y2={984} stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <circle cx={300} cy={790} r={176} fill="url(#e28-shell)" stroke={INK} strokeWidth={4} />
    <circle cx={300} cy={790} r={150} fill="#f6f3ec" stroke={INK} strokeWidth={4} />
    <circle cx={300} cy={790} r={150} fill="none" stroke="#d9d3c6" strokeWidth={14} />
    <ellipse cx={240} cy={720} rx={46} ry={22} fill="#fff" opacity={0.7} transform="rotate(-30 240 720)" />
    {[...Array(10)].map((_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return <rect key={i} x={300 + 166 * Math.cos(a) - 7} y={790 + 166 * Math.sin(a) - 7} width={14} height={14} rx={3} fill="#c9ced4" stroke={INK} strokeWidth={2} />;
    })}
    <text x={300} y={1040} fontSize={40} fontWeight={900} fill={INK} textAnchor="middle">
      낮은 소리
    </text>
    {/* 심벌과 스탠드 */}
    <Floor x={770} y={984} w={240} h={10} />
    <line x1={770} y1={690} x2={770} y2={940} stroke="#8d959f" strokeWidth={12} />
    <line x1={770} y1={690} x2={770} y2={940} stroke={INK} strokeWidth={3} opacity={0.6} />
    <path d="M770 930 L690 984 M770 930 L850 984 M770 930 L770 984" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <g filter="url(#sh-lift)">
      <g transform="rotate(-8 770 680)">
        <ellipse cx={770} cy={680} rx={178} ry={34} fill="url(#e28-brass)" stroke={INK} strokeWidth={4} />
        <ellipse cx={770} cy={672} rx={44} ry={16} fill="#e7d29b" stroke={INK} strokeWidth={3} />
        <path d="M630 668 Q700 652 760 652" fill="none" stroke="#fff" strokeWidth={5} opacity={0.6} strokeLinecap="round" />
      </g>
    </g>
    <text x={770} y={1040} fontSize={40} fontWeight={900} fill={INK} textAnchor="middle">
      높은 소리
    </text>
    {/* 결 줄(심벌 위): 쨍 → 부드럽게 */}
    {s.lineOp > 0 ? <polyline points={grain(620, 930, 540, 34, s.smooth)} fill="none" stroke={YEL} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" opacity={s.lineOp} /> : null}
    {/* 막대: 사람이 먹는 양 */}
    <VBar x={300} v={s.low} />
    <VBar x={770} v={s.high} />
    <text x={535} y={1150} fontSize={32} fontWeight={800} fill={LBL} textAnchor="middle">
      사람이
    </text>
    <text x={535} y={1192} fontSize={32} fontWeight={800} fill={LBL} textAnchor="middle">
      먹는 양
    </text>
    <Tags list={s.tags} />
  </g>
);

// ════════ C 의자 둘 ════════
/** 뒤에서 본 앉은 사람(머리 · 어깨). 얼굴은 보이지 않는다. (cx, by) = 어깨 아래 가운데 */
const BackPerson: React.FC<{cx: number; by: number; k: number; u: number; dot: number}> = ({cx, by, k, u, dot}) => {
  if (u <= 0) return null;
  const e = 1 - (1 - u) * (1 - u);
  const shirt = SHIRTS[k % SHIRTS.length];
  const hair = HAIR[k % HAIR.length];
  return (
    <g transform={`translate(0 ${-44 * (1 - e)})`} opacity={clamp01(u * 2.5)}>
      <path d={`M${cx - 62} ${by} Q${cx - 62} ${by - 78} ${cx - 20} ${by - 84} L${cx + 20} ${by - 84} Q${cx + 62} ${by - 78} ${cx + 62} ${by} Z`} fill={shirt} stroke={INK} strokeWidth={4} />
      <path d={`M${cx - 50} ${by - 6} Q${cx - 52} ${by - 66} ${cx - 22} ${by - 74}`} fill="none" stroke="#fff" strokeWidth={6} opacity={0.35} strokeLinecap="round" />
      <rect x={cx - 14} y={by - 104} width={28} height={26} fill="#e8b897" stroke={INK} strokeWidth={3} />
      <circle cx={cx} cy={by - 132} r={36} fill={hair} stroke={INK} strokeWidth={4} />
      <ellipse cx={cx - 12} cy={by - 150} rx={12} ry={6} fill="#fff" opacity={0.25} transform={`rotate(-30 ${cx - 12} ${by - 150})`} />
      {dot > 0 ? <circle cx={cx + 30} cy={by - 120} r={12} fill={YEL} stroke={INK} strokeWidth={3} opacity={dot} /> : null}
    </g>
  );
};
/** 그룹 안 좌표: 물건 x 0~560, 막대 x 610~680, 바닥 y 420 */
const G_FLOOR = 420;
const G_BAR_X = 645;
const G_BAR_TOP = 40;
const G_BAR_H = 380;
const SideBar: React.FC<{v: number; ghost: number; arrow: number; label?: string}> = ({v, ghost, arrow}) => (
  <g>
    <rect x={G_BAR_X - 34} y={G_BAR_TOP} width={68} height={G_BAR_H} rx={18} fill="#e9e6e0" stroke={INK} strokeWidth={3} />
    {v > 0.02 ? <rect x={G_BAR_X - 34} y={G_BAR_TOP + G_BAR_H * (1 - v)} width={68} height={G_BAR_H * v} rx={18} fill={YEL} stroke={INK} strokeWidth={4} /> : null}
    {ghost > 0 ? <line x1={G_BAR_X - 50} x2={G_BAR_X + 50} y1={G_BAR_TOP + G_BAR_H * (1 - ghost)} y2={G_BAR_TOP + G_BAR_H * (1 - ghost)} stroke={INK} strokeWidth={5} strokeDasharray="10 7" /> : null}
    {arrow > 0 ? (
      <g opacity={arrow} stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none">
        <line x1={G_BAR_X - 64} x2={G_BAR_X - 64} y1={G_BAR_TOP + G_BAR_H * (1 - v) + 12} y2={G_BAR_TOP + G_BAR_H * (1 - ghost) - 12} />
        <path d={`M${G_BAR_X - 76} ${G_BAR_TOP + G_BAR_H * (1 - v) + 26} L${G_BAR_X - 64} ${G_BAR_TOP + G_BAR_H * (1 - v) + 10} L${G_BAR_X - 52} ${G_BAR_TOP + G_BAR_H * (1 - v) + 26}`} />
        <path d={`M${G_BAR_X - 76} ${G_BAR_TOP + G_BAR_H * (1 - ghost) - 26} L${G_BAR_X - 64} ${G_BAR_TOP + G_BAR_H * (1 - ghost) - 10} L${G_BAR_X - 52} ${G_BAR_TOP + G_BAR_H * (1 - ghost) - 26}`} />
      </g>
    ) : null}
  </g>
);
/** 나무 장의자(뒤에서 본 모습): 등받이 널 둘, 앉는 판 끝, 양 옆판 */
export const RearPew: React.FC<{seat: number[]; dots: number[]}> = ({seat, dots}) => (
  <g>
    <Floor x={290} y={G_FLOOR} w={600} h={12} />
    {/* 앉는 판 아래 그늘 · 다리 */}
    <rect x={40} y={300} width={480} height={18} fill={WOOD_D} stroke={INK} strokeWidth={3} />
    {[0, 1, 2].map((k) => (
      <BackPerson key={k} cx={120 + k * 160} by={250} k={k + 1} u={seat[k] ?? 0} dot={dots[k] ?? 0} />
    ))}
    {/* 등받이 */}
    <rect x={20} y={170} width={520} height={62} rx={6} fill={WOOD} stroke={INK} strokeWidth={4} />
    <line x1={28} y1={178} x2={532} y2={178} stroke="#fff" strokeWidth={5} opacity={0.5} />
    <rect x={20} y={244} width={520} height={52} rx={6} fill={WOOD} stroke={INK} strokeWidth={4} />
    <rect x={20} y={282} width={520} height={14} rx={4} fill={WOOD_D} opacity={0.7} />
    {/* 옆판 */}
    {[0, 530].map((x) => (
      <g key={x}>
        <path d={`M${x} 150 Q${x + 15} 136 ${x + 30} 150 L${x + 30} ${G_FLOOR} L${x} ${G_FLOOR} Z`} fill={WOOD_D} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <line x1={x + 7} y1={160} x2={x + 7} y2={G_FLOOR - 8} stroke="#fff" strokeWidth={4} opacity={0.4} />
      </g>
    ))}
  </g>
);
/** 천을 씌운 의자 셋(뒤에서 본 모습): 천 등받이 · 방석 끝 · 쇠다리 */
const RearChairs: React.FC<{seat: number[]; dots: number[]}> = ({seat, dots}) => (
  <g>
    <Floor x={290} y={G_FLOOR} w={600} h={12} />
    {[0, 1, 2].map((k) => {
      const x = 20 + k * 180;
      return (
        <g key={k}>
          <line x1={x + 22} y1={300} x2={x + 16} y2={G_FLOOR} stroke="#8d959f" strokeWidth={10} strokeLinecap="round" />
          <line x1={x + 138} y1={300} x2={x + 144} y2={G_FLOOR} stroke="#8d959f" strokeWidth={10} strokeLinecap="round" />
          <rect x={x + 6} y={292} width={148} height={26} rx={12} fill="#6f7780" stroke={INK} strokeWidth={3} />
        </g>
      );
    })}
    {[0, 1, 2].map((k) => (
      <BackPerson key={k} cx={100 + k * 180} by={222} k={k + 3} u={seat[k] ?? 0} dot={dots[k] ?? 0} />
    ))}
    {[0, 1, 2].map((k) => {
      const x = 20 + k * 180;
      return (
        <g key={'b' + k}>
          <rect x={x} y={150} width={160} height={150} rx={30} fill="url(#e28-fab)" stroke={INK} strokeWidth={4} />
          <rect x={x + 14} y={164} width={132} height={10} rx={5} fill="#fff" opacity={0.35} />
          {/* 천 박음질 */}
          <rect x={x + 16} y={168} width={128} height={116} rx={20} fill="none" stroke="#5a6068" strokeWidth={2} strokeDasharray="6 6" />
        </g>
      );
    })}
  </g>
);
export type CState = {
  /** 0 = C1(장의자 크게), 1 = C2(왼쪽 작게 + 오른쪽 천 의자) */
  two: number;
  pewSeat: number[];
  pewDots: number[];
  pewBar: number;
  pewGhost: number;
  pewArrow: number;
  chairOp: number;
  chairSeat: number[];
  chairBar: number;
  chairGhost: number;
  chairArrow: number;
  tags?: TagSpec[];
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const PicC: React.FC<{s: CState}> = ({s}) => {
  const e = s.two;
  // 그룹 자리: C1 (150, 690) 1.12배 → C2 (86, 800) 0.62배
  const px = lerp(150, 60, e);
  const py = lerp(690, 800, e);
  const pk = lerp(1.12, 0.62, e);
  const nameSize = lerp(44, 50, e);
  return (
    <g>
      <g transform={`translate(${px} ${py}) scale(${pk})`}>
        <RearPew seat={s.pewSeat} dots={s.pewDots} />
        <SideBar v={s.pewBar} ghost={s.pewGhost} arrow={s.pewArrow} />
        <text x={280} y={G_FLOOR + 66} fontSize={nameSize} fontWeight={900} fill={INK} textAnchor="middle">
          나무 장의자
        </text>
        <text x={G_BAR_X} y={G_BAR_TOP - 18} fontSize={nameSize * 0.72} fontWeight={800} fill={LBL} textAnchor="middle">
          먹는 양
        </text>
      </g>
      {s.chairOp > 0 ? (
        <g opacity={s.chairOp} transform={`translate(${500 + 60 * (1 - s.chairOp)} 800) scale(0.62)`}>
          <RearChairs seat={s.chairSeat} dots={[0, 0, 0]} />
          <SideBar v={s.chairBar} ghost={s.chairGhost} arrow={s.chairArrow} />
          <text x={280} y={G_FLOOR + 66} fontSize={50} fontWeight={900} fill={INK} textAnchor="middle">
            천을 씌운 의자
          </text>
          <text x={G_BAR_X} y={G_BAR_TOP - 18} fontSize={36} fontWeight={800} fill={LBL} textAnchor="middle">
            먹는 양
          </text>
        </g>
      ) : null}
      <Tags list={s.tags} />
    </g>
  );
};

// ════════ R 믹서 윗면 한 조각 ════════
const pol = (cx: number, cy: number, r: number, deg: number): [number, number] => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)];
/** 먹색 판 위 손잡이: 흰 눈금(판에 인쇄) · 은색 두 톤 캡 · 먹색 표시줄. v −1~+1 → −135°~+135° */
const MKnob: React.FC<{cx: number; cy: number; r: number; v: number; ring?: number; op?: number; marks?: boolean}> = ({cx, cy, r, v, ring = 0, op = 1, marks}) => {
  const deg = 135 * v;
  const [x0, y0] = pol(cx, cy, r * 0.15, deg);
  const [x1, y1] = pol(cx, cy, r * 0.82, deg);
  return (
    <g opacity={op}>
      {[...Array(11)].map((_, i) => {
        const a = -135 + 27 * i;
        const [ax, ay] = pol(cx, cy, r * 1.18, a);
        const [bx, by] = pol(cx, cy, r * (i % 5 === 0 ? 1.42 : 1.3), a);
        return <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke="#e6e9ec" strokeWidth={Math.max(3, r * 0.06)} strokeLinecap="round" />;
      })}
      {marks ? (
        <g fontSize={34} fontWeight={900} fill="#fff" textAnchor="middle">
          <text x={pol(cx, cy, r * 1.78, -135)[0] - 6} y={pol(cx, cy, r * 1.78, -135)[1] + 12}>
            −
          </text>
          <text x={cx} y={cy - r * 1.95}>
            0
          </text>
          <text x={pol(cx, cy, r * 1.78, 135)[0] + 6} y={pol(cx, cy, r * 1.78, 135)[1] + 12}>
            +
          </text>
        </g>
      ) : null}
      <ellipse cx={cx + r * 0.12} cy={cy + r * 0.18} rx={r * 1.02} ry={r * 0.98} fill="#0b0c0e" opacity={0.55} />
      <g filter="url(#sh-lift)">
        <circle cx={cx} cy={cy} r={r} fill="url(#e28-cap)" stroke={INK} strokeWidth={Math.max(3, r * 0.06)} />
        <circle cx={cx} cy={cy} r={r * 0.7} fill="#d4d8dd" stroke={INK} strokeWidth={2} opacity={0.9} />
        <ellipse cx={cx - r * 0.36} cy={cy - r * 0.42} rx={r * 0.2} ry={r * 0.1} fill="#fff" opacity={0.6} transform={`rotate(-38 ${cx - r * 0.36} ${cy - r * 0.42})`} />
        <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={INK} strokeWidth={r * 0.13} strokeLinecap="round" />
      </g>
      {ring > 0 ? <circle cx={cx} cy={cy} r={r * 1.62} fill="none" stroke={YEL} strokeWidth={7} strokeDasharray="18 12" opacity={ring} /> : null}
    </g>
  );
};
/** 페이더(홈 + 캡). v 0~1 */
const Fader: React.FC<{x: number; y0: number; y1: number; v: number; op?: number; hot?: number}> = ({x, y0, y1, v, op = 1, hot = 0}) => {
  const y = y1 - (y1 - y0) * v;
  return (
    <g opacity={op}>
      {[...Array(9)].map((_, i) => (
        <line key={i} x1={x - 44} x2={x - 26} y1={y0 + ((y1 - y0) * i) / 8} y2={y0 + ((y1 - y0) * i) / 8} stroke="#8d959f" strokeWidth={3} />
      ))}
      <rect x={x - 7} y={y0} width={14} height={y1 - y0} rx={7} fill="#0b0c0e" stroke="#4b5058" strokeWidth={2} />
      <line x1={x - 6} y1={y1 + 2} x2={x + 6} y2={y1 + 2} stroke="#5a6068" strokeWidth={2} />
      <g filter="url(#sh-lift)">
        <rect x={x - 34} y={y - 22} width={68} height={44} rx={8} fill="url(#e28-cap)" stroke={INK} strokeWidth={4} />
        <line x1={x - 26} y1={y} x2={x + 26} y2={y} stroke={INK} strokeWidth={4} />
      </g>
      {hot > 0 ? <rect x={x - 52} y={y - 40} width={104} height={80} rx={16} fill="none" stroke={YEL} strokeWidth={7} strokeDasharray="16 10" opacity={hot} /> : null}
    </g>
  );
};
/** 자물쇠(초록, 「그대로」) */
const Lock: React.FC<{x: number; y: number; sc: number}> = ({x, y, sc}) =>
  sc <= 0 ? null : (
    <g filter="url(#sh-lift)" transform={`translate(${x} ${y}) scale(${sc})`}>
      <path d="M-16 -6 L-16 -22 A16 16 0 0 1 16 -22 L16 -6" fill="none" stroke="#e6e9ec" strokeWidth={8} />
      <rect x={-26} y={-8} width={52} height={40} rx={8} fill="#0a7548" stroke="#fff" strokeWidth={4} />
      <circle cx={0} cy={10} r={5} fill="#fff" />
    </g>
  );
export const R_HIGH: [number, number] = [265, 875];
export const R_GAIN: [number, number] = [265, 615];
export const R_RTN_X = 830;
export type RState = {
  high: number;
  highRing: number;
  gainOp: number;
  lock: number;
  rtnOp: number;
  rtn: number;
  rtnHot: number;
  /** 작은 사람 아이콘(흡음 점) */
  person: number;
  rtnNote: number;
  tags?: TagSpec[];
};
export const PicR: React.FC<{s: RState}> = ({s}) => (
  <g>
    <rect x={100} y={476} width={880} height={770} rx={30} fill="url(#e28-mix)" stroke={INK} strokeWidth={4} />
    <line x1={130} y1={484} x2={950} y2={484} stroke="#fff" strokeWidth={4} opacity={0.18} />
    {/* 채널 띠 */}
    <rect x={150} y={500} width={230} height={720} rx={18} fill="#3a3f46" stroke="#15171a" strokeWidth={3} />
    <text x={R_GAIN[0]} y={R_GAIN[1] - 78} fontSize={30} fontWeight={900} fill="#fff" textAnchor="middle" opacity={0.55 + 0.45 * s.gainOp}>
      GAIN
    </text>
    <MKnob cx={R_GAIN[0]} cy={R_GAIN[1]} r={44} v={0.2} op={0.45 + 0.55 * s.gainOp} />
    <Lock x={R_GAIN[0] + 78} y={R_GAIN[1] - 46} sc={s.lock} />
    <text x={R_HIGH[0]} y={R_HIGH[1] - 172} fontSize={30} fontWeight={900} fill="#fff" textAnchor="middle">
      HIGH
    </text>
    <MKnob cx={R_HIGH[0]} cy={R_HIGH[1]} r={62} v={s.high} ring={s.highRing} marks />
    <Fader x={R_HIGH[0] + 18} y0={970} y1={1190} v={0.55} op={0.35} />
    {/* 리버브 리턴 띠 */}
    {s.rtnOp > 0 ? (
      <g opacity={s.rtnOp}>
        <rect x={R_RTN_X - 90} y={500} width={180} height={720} rx={18} fill="#3a3f46" stroke="#15171a" strokeWidth={3} />
        <text x={R_RTN_X} y={556} fontSize={30} fontWeight={900} fill="#fff" textAnchor="middle">
          FX RTN
        </text>
        <Fader x={R_RTN_X + 14} y0={620} y1={1160} v={s.rtn} hot={s.rtnHot} />
      </g>
    ) : null}
    {s.rtnNote > 0 ? (
      <g opacity={s.rtnNote} fontSize={32} fontWeight={800} fill="#fff" textAnchor="end">
        <text x={716} y={890}>리버브 소리를</text>
        <text x={716} y={934}>돌려받는 페이더</text>
      </g>
    ) : null}
    {s.person > 0 ? (
      <g opacity={s.person}>
        <BackPerson cx={500} by={1172} k={2} u={1} dot={s.person} />
      </g>
    ) : null}
    <Tags list={s.tags} />
  </g>
);
