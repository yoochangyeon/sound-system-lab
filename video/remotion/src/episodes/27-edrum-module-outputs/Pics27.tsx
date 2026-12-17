import React from 'react';
import {Finger, Floor, INK, LBL, RED, YEL} from '../15-phantom-power-48v/Draw';
import {Check, Tag, tagW, type TagSpec} from '../26-ring-out-narrow-cut/Pics';

// 27 2D 그림(좌표는 1080×1920 화면 좌표, 흰 판 x 60~1020 · y 400~1280, 버튼 기둥 x 960~ 에는 글자를 두지 않는다).
//  M 믹서 드럼 채널 둘 + 악기 줄 · T 모듈 속(섞는 통) · J 모듈 뒷면과 믹서 입력(D 다이렉트 아웃도 같은 그림) · V 모듈 앞면(패드 볼륨) · S 정리 한 장
// 모듈 · 믹서는 특정 기종이 아닌 일반 그림이다(로고 · 모델명 · 실제 화면 없음). 뒷면에는 이 편이 말하는 잭 이름 글자만 쓴다.
export {INK, RED, YEL, Tag, tagW, Check};
export type {TagSpec};

export const ICONS = `
<linearGradient id="e27-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d434a"/><stop offset="1" stop-color="#262a2f"/></linearGradient>
<linearGradient id="e27-knob" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset="0.5" stop-color="#eef1f4"/><stop offset="0.5" stop-color="#bfc6cd"/><stop offset="1" stop-color="#bfc6cd"/></linearGradient>`;

// ════════ 악기 넷(편 내내 같은 색 · 같은 모양. 초록 · 빨강 · 노랑은 불빛 색이라 쓰지 않는다) ════════
export type Inst = 'kick' | 'snare' | 'hihat' | 'cymbal';
export const INSTS: {id: Inst; name: string; c: string}[] = [
  {id: 'kick', name: '킥', c: '#3b7be0'},
  {id: 'snare', name: '스네어', c: '#8a5cd6'},
  {id: 'hihat', name: '하이햇', c: '#1f9fc0'},
  {id: 'cymbal', name: '심벌', c: '#e0569f'},
];
const BRASS = '#e3cf96';
const BRASS2 = '#c9b071';
/** 악기 그림(가운데 (0, 0), 폭 약 110) */
export const InstIcon: React.FC<{id: Inst}> = ({id}) => {
  switch (id) {
    case 'kick':
      return (
        <g>
          <circle r={46} fill="#2f343a" stroke={INK} strokeWidth={4} />
          <circle r={34} fill="#f1f2f3" stroke={INK} strokeWidth={3} />
          <circle r={34} fill="none" stroke="#c9ced4" strokeWidth={5} strokeDasharray="4 7" />
          <ellipse cx={-12} cy={-14} rx={10} ry={6} fill="#fff" opacity={0.9} />
          <path d="M-30 40 L-40 52 M30 40 L40 52" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    case 'snare':
      return (
        <g>
          <path d="M-50 -10 L-50 18 Q0 34 50 18 L50 -10" fill="#c9ced4" stroke={INK} strokeWidth={4} />
          <path d="M-50 4 Q0 20 50 4" fill="none" stroke="#8d959f" strokeWidth={4} />
          <ellipse cy={-10} rx={50} ry={15} fill="#f1f2f3" stroke={INK} strokeWidth={4} />
          <path d="M-20 30 L-34 54 M20 30 L34 54" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    case 'hihat':
      return (
        <g>
          <line x1={0} y1={-30} x2={0} y2={52} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <ellipse cy={-14} rx={50} ry={9} fill={BRASS} stroke={INK} strokeWidth={4} />
          <ellipse cy={-2} rx={50} ry={9} fill={BRASS2} stroke={INK} strokeWidth={4} />
          <path d="M-22 52 L22 52" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    case 'cymbal':
      return (
        <g>
          <line x1={0} y1={-8} x2={0} y2={52} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <g transform="rotate(-14)">
            <ellipse cy={-12} rx={54} ry={11} fill={BRASS} stroke={INK} strokeWidth={4} />
            <ellipse cy={-16} rx={12} ry={4} fill={BRASS2} />
          </g>
          <path d="M-24 52 L24 52" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
  }
};
/** 악기 칸(흰 카드 + 그림 + 이름 + 색 점). (cx, cy) = 가운데, lv = 크기(1이 보통) */
export const Chip: React.FC<{cx: number; cy: number; id: Inst; lv: number; op?: number; ring?: number; hot?: boolean}> = ({cx, cy, id, lv, op = 1, ring = 0, hot}) => {
  const it = INSTS.find((x) => x.id === id)!;
  if (op <= 0) return null;
  return (
    <g opacity={op}>
      <Floor x={cx} y={cy + 86 * lv} w={170 * lv} h={10} />
      <g transform={`translate(${cx} ${cy}) scale(${lv})`}>
        <g className="s2">
          <rect x={-88} y={-80} width={176} height={168} rx={26} fill="#fff" stroke={hot ? YEL : INK} strokeWidth={hot ? 7 : 4} />
          <rect x={-74} y={-74} width={148} height={6} rx={3} fill="#fff" />
        </g>
        <g transform="translate(0 -18)">
          <InstIcon id={id} />
        </g>
        <circle cx={-56} cy={60} r={10} fill={it.c} stroke={INK} strokeWidth={2.5} />
        <text x={8} y={72} fontSize={32} fontWeight={800} fill={INK} textAnchor="middle">
          {it.name}
        </text>
      </g>
      {ring > 0
        ? [0, 1].map((i) => {
            const u = (ring * 1.4 + i / 2) % 1;
            return <circle key={i} cx={cx} cy={cy} r={(95 + 90 * u) * lv} fill="none" stroke={RED} strokeWidth={8} opacity={(1 - u) * 0.9 * Math.min(1, ring * 4)} />;
          })
        : null}
    </g>
  );
};
/** 소리 구슬(색 하나 또는 섞인 넷) */
export const Bead: React.FC<{x: number; y: number; r?: number; id?: Inst; mix?: boolean; op?: number}> = ({x, y, r = 22, id, mix, op = 1}) => {
  if (op <= 0) return null;
  return (
    <g opacity={op} filter="url(#sh-lift)">
      {mix ? (
        INSTS.map((it, i) => {
          const a0 = (i * Math.PI) / 2 - Math.PI / 2;
          const a1 = a0 + Math.PI / 2;
          return <path key={i} d={`M${x} ${y} L${x + r * Math.cos(a0)} ${y + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${x + r * Math.cos(a1)} ${y + r * Math.sin(a1)} Z`} fill={it.c} />;
        })
      ) : (
        <circle cx={x} cy={y} r={r} fill={INSTS.find((q) => q.id === id)!.c} />
      )}
      <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={4} />
      <ellipse cx={x - r * 0.35} cy={y - r * 0.4} rx={r * 0.3} ry={r * 0.18} fill="#fff" opacity={0.7} />
    </g>
  );
};
const Lbl: React.FC<{x: number; y: number; s: string; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; w?: number}> = ({x, y, s, size = 30, fill = LBL, anchor = 'start', w = 800}) => (
  <text x={x} y={y} fontSize={size} fontWeight={w} fill={fill} textAnchor={anchor}>
    {s}
  </text>
);
/** 판 위 그림 이름(판 왼쪽 위) */
export const PicName: React.FC<{s: string; op?: number}> = ({s, op = 1}) => (op > 0 ? <g opacity={op}><Lbl x={104} y={456} s={s} size={30} /></g> : null);
const Tags: React.FC<{list?: TagSpec[]}> = ({list}) => <>{(list ?? []).map((g, i) => <Tag key={i} x={g.x} y={g.y} s={g.s} kind={g.kind} size={g.size} sc={g.sc} />)}</>;

// ════════ 믹서 채널(먹색 몸통 + 페이더) ════════
/** fader: 0 = 바닥, 1 = 맨 위 */
export const DrumStrip: React.FC<{x: number; y: number; w: number; h: number; fader: number; name: string; sub?: string; grab?: boolean; meter?: number}> = ({x, y, w, h, fader, name, sub, grab, meter = 0}) => {
  const fx = x + w * 0.56;
  const f1 = y + 150;
  const f0 = y + h - 60;
  const ky = f0 - (f0 - f1) * fader;
  const kw = 104;
  const kh = 50;
  const mx = x + 32;
  return (
    <g>
      <Floor x={x + w / 2} y={y + h} w={w} />
      <g className="s2">
        <rect x={x} y={y} width={w} height={h} rx={26} fill="url(#e27-body)" />
        <rect x={x + 14} y={y + 5} width={w - 28} height={4} rx={2} fill="#fff" opacity={0.22} />
        <rect x={x + w - 12} y={y + 26} width={8} height={h - 52} rx={4} fill="#000" opacity={0.35} />
      </g>
      <rect x={x + 18} y={y + 22} width={w - 36} height={sub ? 96 : 62} rx={12} fill="#f1f2f3" stroke="#4b5058" strokeWidth={3} />
      <text x={x + w / 2} y={y + 64} fontSize={34} fontWeight={900} fill={INK} textAnchor="middle">
        {name}
      </text>
      {sub ? (
        <text x={x + w / 2} y={y + 102} fontSize={28} fontWeight={800} fill={LBL} textAnchor="middle">
          {sub}
        </text>
      ) : null}
      {/* 미터(작은 칸 열 개) */}
      {Array.from({length: 10}, (_, i) => {
        const cy = f0 - 6 - i * ((f0 - f1 - 12) / 10);
        const on = i < meter * 10;
        return <rect key={i} x={mx - 9} y={cy - 18} width={18} height={((f0 - f1 - 12) / 10) - 8} rx={3} fill={on ? (i > 7 ? '#f0443c' : '#14c476') : '#3a3f46'} />;
      })}
      <rect x={fx - 6} y={f1} width={12} height={f0 - f1} rx={6} fill="#4b5058" />
      <rect x={fx - 6} y={f1} width={5} height={f0 - f1} rx={2.5} fill="#000" opacity={0.45} />
      <rect x={fx + 3} y={f1 + 6} width={2} height={f0 - f1 - 12} fill="#fff" opacity={0.3} />
      <g className={grab ? 's3 down' : 's3'}>
        <rect x={fx - kw / 2} y={ky - kh / 2} width={kw} height={kh} rx={8} fill="url(#e27-knob)" />
        <rect x={fx - kw / 2 + 6} y={ky - kh / 2 + 3} width={kw - 12} height={3.5} rx={1.5} fill="#fff" />
        <rect x={fx - kw / 2} y={ky - kh / 2} width={kw} height={kh} rx={8} fill="none" stroke="#4b5058" strokeWidth={3} />
        <line x1={fx - kw / 2 + 8} y1={ky} x2={fx + kw / 2 - 8} y2={ky} stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};
export const stripCap = (x: number, y: number, w: number, h: number, fader: number): [number, number] => [x + w * 0.56, y + h - 60 - (h - 210) * fader];

// ════════ M: 믹서 드럼 채널 둘 + 악기 줄 ════════
export const M_STRIPS = [
  {x: 300, y: 450, w: 210, h: 560},
  {x: 570, y: 450, w: 210, h: 560},
];
export const CHIP_X = [200, 420, 640, 860];
export const CHIP_Y = 1150;
export type MState = {fader: number; lv: number[]; rings: number[]; finger: number; press: boolean; meter: number; tags?: TagSpec[]; q: number};
export const PicM: React.FC<{s: MState}> = ({s}) => {
  const cap = stripCap(M_STRIPS[0].x, M_STRIPS[0].y, M_STRIPS[0].w, M_STRIPS[0].h, s.fader);
  return (
    <g>
      {/* 믹서 윗판(두 채널이 놓인 판) */}
      <rect x={250} y={430} width={580} height={600} rx={30} fill="#e9ecef" stroke="#c9ced4" strokeWidth={3} />
      {M_STRIPS.map((b, i) => (
        <DrumStrip key={i} {...b} fader={s.fader} name={i === 0 ? 'DRUM L' : 'DRUM R'} grab={i === 0 && s.press} meter={s.meter} />
      ))}
      {INSTS.map((it, i) => (
        <Chip key={it.id} cx={CHIP_X[i]} cy={CHIP_Y} id={it.id} lv={s.lv[i]} ring={s.rings[i]} />
      ))}
      <Finger x={cap[0] + 20} y={cap[1] + 14} ang={-100} press={s.press} op={s.finger} />
      {s.q > 0 ? (
        <g transform={`translate(900 600) scale(${s.q})`} filter="url(#sh-lift)">
          <circle r={56} fill={YEL} stroke={INK} strokeWidth={5} />
          <text y={26} fontSize={76} fontWeight={900} fill={INK} textAnchor="middle">
            ?
          </text>
        </g>
      ) : null}
      <Tags list={s.tags} />
    </g>
  );
};

// ════════ T: 모듈 속(섞는 통) ════════
export const T_BOX = {x: 100, y: 640, w: 620, h: 520};
export const TANK: [number, number] = [380, 900];
export const TANK_R = 150;
export const T_CHIP_X = [175, 325, 475, 625];
export const T_CHIP_Y = 545;
export const T_OUT_L: [number, number] = [T_BOX.x + T_BOX.w, 840];
export const T_OUT_R: [number, number] = [T_BOX.x + T_BOX.w, 970];
export const T_OUT_D: [number, number] = [T_BOX.x + T_BOX.w, 1090];
const SLOT: [number, number][] = [
  [-62, -40],
  [58, -46],
  [-48, 56],
  [62, 50],
];
export const slotOf = (i: number): [number, number] => [TANK[0] + SLOT[i][0], TANK[1] + SLOT[i][1]];
export type TState = {
  /** 구슬 넷: 칩 → 통 자리로(0~1) */
  drop: number[];
  /** 통 안에서 하나로 섞임(0~1) */
  mix: number;
  /** 두 줄이 그려진 정도 · 섞인 구슬이 줄을 따라 간 정도 */
  lines: number;
  ride: number;
  label: number;
  chipOp: number[];
  /** s8: 킥이 다이렉트 아웃 길로도 간다 */
  direct?: {line: number; ride: number; split: number; q: number; card: number; cardQ: number};
  tags?: TagSpec[];
};
const linePath = (a: [number, number], b: [number, number]) => `M${TANK[0] + TANK_R * 0.96} ${TANK[1] + (a[1] - TANK[1]) * 0.35} C${(TANK[0] + a[0]) / 2 + 80} ${TANK[1] + (a[1] - TANK[1]) * 0.5}, ${a[0] - 60} ${a[1]}, ${a[0]} ${a[1]} L${b[0]} ${b[1]}`;
const lerpP = (a: [number, number], b: [number, number], u: number): [number, number] => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const CARD_X = 795; // 설정 칸의 DIRECT 칸이 당긴 카메라에서도 x 939 안에 들게
const OUT_END = 840; // L · R 글자가 휴대폰 버튼 기둥(x 939~)에 걸리지 않게
export const PicT: React.FC<{s: TState}> = ({s}) => {
  const outs: [string, [number, number]][] = [
    ['L', T_OUT_L],
    ['R', T_OUT_R],
  ];
  const d = s.direct;
  return (
    <g>
      {/* 모듈 몸통: 속이 보이게 테두리만 진하게, 면은 옅게 */}
      <Floor x={T_BOX.x + T_BOX.w / 2} y={T_BOX.y + T_BOX.h} w={T_BOX.w} />
      <rect x={T_BOX.x} y={T_BOX.y} width={T_BOX.w} height={T_BOX.h} rx={36} fill="#2f343a" opacity={0.1} />
      <rect x={T_BOX.x} y={T_BOX.y} width={T_BOX.w} height={T_BOX.h} rx={36} fill="none" stroke="#2f343a" strokeWidth={14} />
      <rect x={T_BOX.x + 20} y={T_BOX.y + 12} width={T_BOX.w - 40} height={5} rx={2.5} fill="#fff" opacity={0.6} />
      <Lbl x={T_BOX.x + 100} y={T_BOX.y + 58} s="모듈" size={34} fill={INK} w={900} />
      {/* 섞는 통 */}
      <circle cx={TANK[0] + 8} cy={TANK[1] + 12} r={TANK_R} fill={INK} opacity={0.15} filter="url(#sh-soft)" />
      <circle cx={TANK[0]} cy={TANK[1]} r={TANK_R} fill="#f1f2f3" stroke={INK} strokeWidth={5} />
      <path d={`M${TANK[0] - TANK_R * 0.7} ${TANK[1] - TANK_R * 0.55} A${TANK_R * 0.9} ${TANK_R * 0.9} 0 0 1 ${TANK[0] + TANK_R * 0.2} ${TANK[1] - TANK_R * 0.88}`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
      <Lbl x={TANK[0]} y={TANK[1] - TANK_R - 16} s="섞는 곳" size={30} anchor="middle" />
      {/* 출력 두 줄 */}
      {outs.map(([nm, p]) => (
        <g key={nm} opacity={s.lines > 0 ? 1 : 0}>
          <path d={linePath(p, [OUT_END, p[1]])} fill="none" stroke="#2f343a" strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={`${s.lines} 2`} />
          <circle cx={p[0]} cy={p[1]} r={20} fill="#c9ced4" stroke={INK} strokeWidth={4} />
          <circle cx={p[0]} cy={p[1]} r={8} fill={INK} />
          <g opacity={s.label}>
            <Lbl x={OUT_END + 14} y={p[1] + 12} s={nm} size={36} fill={INK} w={900} />
          </g>
        </g>
      ))}
      {d ? (
        <g>
          <path d={linePath(T_OUT_D, [OUT_END, T_OUT_D[1]])} fill="none" stroke="#2f343a" strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={`${d.line} 2`} />
          <circle cx={T_OUT_D[0]} cy={T_OUT_D[1]} r={20} fill="#c9ced4" stroke={INK} strokeWidth={4} />
          <circle cx={T_OUT_D[0]} cy={T_OUT_D[1]} r={8} fill={INK} />
          <Lbl x={T_OUT_D[0] + 34} y={T_OUT_D[1] - 22} s="DIRECT OUT" size={26} fill={INK} w={900} />
        </g>
      ) : null}
      {/* 칩 넷과 구슬 */}
      {INSTS.map((it, i) => (
        <Chip key={it.id} cx={T_CHIP_X[i]} cy={T_CHIP_Y} id={it.id} lv={0.66} op={s.chipOp[i]} />
      ))}
      {INSTS.map((it, i) => {
        const u = s.drop[i];
        if (u <= 0) return null;
        const from: [number, number] = [T_CHIP_X[i], T_CHIP_Y + 40];
        const to = lerpP(slotOf(i), TANK, s.mix);
        const p = lerpP(from, to, u);
        // 섞이면 넷이 가운데로 모여 하나(섞인 구슬)가 된다. s8의 킥은 섞기 전에 두 길로 나뉜다
        const op = s.mix > 0.6 ? 0 : 1;
        return <Bead key={it.id} x={p[0]} y={p[1] - Math.sin(Math.PI * u) * 30} id={it.id} op={op} r={24} />;
      })}
      {s.mix > 0.5 ? <Bead x={TANK[0]} y={TANK[1]} r={20 + 30 * Math.min(1, (s.mix - 0.5) * 2)} mix /> : null}
      {s.ride > 0 && s.ride < 1
        ? outs.map(([nm, p]) => {
            const a: [number, number] = [TANK[0] + TANK_R * 0.96, TANK[1] + (p[1] - TANK[1]) * 0.35];
            const q = s.ride < 0.5 ? lerpP(a, p, s.ride * 2) : lerpP(p, [OUT_END - 20, p[1]], (s.ride - 0.5) * 2);
            return <Bead key={nm} x={q[0]} y={q[1]} r={22} mix />;
          })
        : null}
      {d && d.ride > 0 && d.ride < 1 ? (
        (() => {
          const a: [number, number] = [TANK[0] + 40, TANK[1] + TANK_R * 0.9];
          const k: [number, number] = [T_CHIP_X[0], T_CHIP_Y + 40];
          const mid: [number, number] = [TANK[0] - TANK_R - 40, T_OUT_D[1]];
          const q = d.ride < 0.5 ? lerpP(k, mid, d.ride * 2) : lerpP(mid, [OUT_END - 20, T_OUT_D[1]], (d.ride - 0.5) * 2);
          void a;
          return <Bead x={q[0]} y={q[1]} r={24} id="kick" />;
        })()
      ) : null}
      {d && d.split > 0 ? (
        <path d={`M${T_CHIP_X[0]} ${T_CHIP_Y + 60} Q${T_CHIP_X[0] - 40} ${T_OUT_D[1] - 120}, ${TANK[0] - TANK_R - 40} ${T_OUT_D[1]} L${T_OUT_D[0]} ${T_OUT_D[1]}`} fill="none" stroke={INSTS[0].c} strokeWidth={10} strokeDasharray="20 14" strokeLinecap="round" opacity={d.split} />
      ) : null}
      {d && d.q > 0 ? (
        <g transform={`translate(${(TANK[0] + TANK_R + T_OUT_L[0]) / 2 - 25} ${T_OUT_L[1] - 70}) scale(${d.q})`} filter="url(#sh-lift)">
          <circle r={40} fill={YEL} stroke={INK} strokeWidth={4} />
          <text y={18} fontSize={54} fontWeight={900} fill={INK} textAnchor="middle">
            ?
          </text>
        </g>
      ) : null}
      {d && d.card > 0 ? (
        <g transform={`translate(${CARD_X} 675) scale(${d.card})`} filter="url(#sh-lift)">
          <rect x={-125} y={-90} width={250} height={210} rx={22} fill="#fff" stroke={INK} strokeWidth={4} />
          <text y={-44} fontSize={30} fontWeight={900} fill={INK} textAnchor="middle">
            출력 지정
          </text>
          <circle cx={-80} cy={-2} r={10} fill={INSTS[0].c} stroke={INK} strokeWidth={2.5} />
          <text x={-60} y={8} fontSize={28} fontWeight={800} fill={INK}>
            KICK
          </text>
          {(['MAIN', 'DIRECT'] as const).map((nm, i) => (
            <g key={nm} transform={`translate(${i === 0 ? -60 : 62} 66)`}>
              <rect x={-56} y={-24} width={112} height={48} rx={10} fill="#f1f2f3" stroke="#8d959f" strokeWidth={3} />
              <text y={10} fontSize={28} fontWeight={900} fill={INK} textAnchor="middle">
                {nm}
              </text>
            </g>
          ))}
          {d.cardQ > 0 ? (
            <g transform={`translate(-152 66) scale(${d.cardQ})`}>
              <circle r={20} fill={YEL} stroke={INK} strokeWidth={3} />
              <text y={10} fontSize={30} fontWeight={900} fill={INK} textAnchor="middle">
                ?
              </text>
            </g>
          ) : null}
        </g>
      ) : null}
      <Tags list={s.tags} />
    </g>
  );
};

// ════════ J · D: 모듈 뒷면과 믹서 입력 ════════
export const J_BACK = {x: 100, y: 470, w: 860, h: 250};
type JackId = 'L' | 'R' | 'PH' | 'D1' | 'D2';
export const J_JACK: Record<JackId, [number, number]> = {L: [210, 640], R: [340, 640], PH: [500, 640], D1: [700, 640], D2: [840, 640]};
export const J_MIX = {x: 160, y: 880, w: 760, h: 240};
export const J_IN: [number, number][] = [
  [300, 990],
  [540, 990],
  [780, 990],
];
export type JState = {
  /** 선 셋(L/MONO → 1, R → 2, DIRECT OUT 1 → 3)이 꽂힌 정도(0~1, 0이면 없음) */
  cab: [number, number, number];
  hiL: number;
  hiD: number;
  ch3: string;
  /** 킥 구슬이 선 3을 따라 간 정도 */
  kickRide: number;
  /** 메인 두 줄을 따라 가는 섞인 구슬 */
  mixRide: number;
  name55: number;
  /** D: 소리 하나(킥 구슬)가 DIRECT OUT 1에서 나와 아래로 빠지는 정도(0~1, 되풀이) */
  puff?: number;
  tags?: TagSpec[];
};
const cabPath = (a: [number, number], b: [number, number]) => `M${a[0]} ${a[1]} C${a[0]} ${a[1] + 180}, ${b[0]} ${b[1] - 220}, ${b[0]} ${b[1]}`;
const cubicAt = (a: [number, number], b: [number, number], u: number): [number, number] => {
  const c1: [number, number] = [a[0], a[1] + 180];
  const c2: [number, number] = [b[0], b[1] - 220];
  const k = 1 - u;
  return [k ** 3 * a[0] + 3 * k * k * u * c1[0] + 3 * k * u * u * c2[0] + u ** 3 * b[0], k ** 3 * a[1] + 3 * k * k * u * c1[1] + 3 * k * u * u * c2[1] + u ** 3 * b[1]];
};
/** 잭(구멍) */
const Jack: React.FC<{p: [number, number]; r?: number}> = ({p, r = 26}) => (
  <g>
    <circle cx={p[0]} cy={p[1]} r={r + 8} fill="#1d2024" />
    <circle cx={p[0]} cy={p[1]} r={r} fill="#c9ced4" stroke={INK} strokeWidth={3} />
    <circle cx={p[0] - 3} cy={p[1] - 3} r={r * 0.46} fill="#0b0c0e" />
    <path d={`M${p[0] - r * 0.7} ${p[1] - r * 0.4} A${r * 0.8} ${r * 0.8} 0 0 1 ${p[0] + r * 0.1} ${p[1] - r * 0.8}`} fill="none" stroke="#fff" strokeWidth={3} opacity={0.7} />
  </g>
);
/** 꽂힌 플러그(구멍을 정면에서 본 꼴: 둥근 손잡이가 구멍을 덮고 선이 아래로) */
const PlugEnd: React.FC<{p: [number, number]}> = ({p}) => (
  <g className="s3">
    <circle cx={p[0]} cy={p[1]} r={34} fill="#2a2e33" stroke={INK} strokeWidth={4} />
    <circle cx={p[0]} cy={p[1]} r={22} fill="none" stroke="#4c535b" strokeWidth={4} />
    <ellipse cx={p[0] - 12} cy={p[1] - 14} rx={10} ry={5} fill="#fff" opacity={0.3} />
  </g>
);
export const PicJ: React.FC<{s: JState}> = ({s}) => {
  const ends: [JackId, number][] = [
    ['L', 0],
    ['R', 1],
    ['D1', 2],
  ];
  return (
    <g>
      {/* 모듈 뒷면 */}
      <Floor x={J_BACK.x + J_BACK.w / 2} y={J_BACK.y + J_BACK.h} w={J_BACK.w} />
      <g className="s2">
        <rect x={J_BACK.x} y={J_BACK.y} width={J_BACK.w} height={J_BACK.h} rx={26} fill="url(#e27-body)" />
        <rect x={J_BACK.x + 16} y={J_BACK.y + 6} width={J_BACK.w - 32} height={4} rx={2} fill="#fff" opacity={0.25} />
      </g>
      <text x={(J_JACK.L[0] + J_JACK.R[0]) / 2} y={J_BACK.y + 46} fontSize={28} fontWeight={900} fill="#fff" textAnchor="middle">
        MASTER OUT
      </text>
      <line x1={J_JACK.L[0] - 40} y1={J_BACK.y + 58} x2={J_JACK.R[0] + 40} y2={J_BACK.y + 58} stroke="#fff" strokeWidth={3} opacity={0.6} />
      <text x={(J_JACK.D1[0] + J_JACK.D2[0]) / 2} y={J_BACK.y + 46} fontSize={28} fontWeight={900} fill="#fff" textAnchor="middle">
        DIRECT OUT
      </text>
      <line x1={J_JACK.D1[0] - 40} y1={J_BACK.y + 58} x2={J_JACK.D2[0] + 40} y2={J_BACK.y + 58} stroke="#fff" strokeWidth={3} opacity={0.6} />
      {(Object.keys(J_JACK) as JackId[]).map((k) => (
        <g key={k}>
          <Jack p={J_JACK[k]} />
          <text x={J_JACK[k][0]} y={J_JACK[k][1] - 50} fontSize={28} fontWeight={800} fill="#fff" textAnchor="middle">
            {{L: 'L/MONO', R: 'R', PH: 'PHONES', D1: '1', D2: '2'}[k]}
          </text>
        </g>
      ))}
      {s.hiL > 0 ? <circle cx={J_JACK.L[0]} cy={J_JACK.L[1]} r={52} fill="none" stroke={YEL} strokeWidth={8} opacity={s.hiL} /> : null}
      {s.hiD > 0 ? <rect x={J_JACK.D1[0] - 64} y={J_BACK.y + 10} width={J_JACK.D2[0] - J_JACK.D1[0] + 128} height={J_BACK.h - 20} rx={20} fill="none" stroke={YEL} strokeWidth={8} opacity={s.hiD} /> : null}
      {/* 믹서 입력 */}
      <Floor x={J_MIX.x + J_MIX.w / 2} y={J_MIX.y + J_MIX.h} w={J_MIX.w} />
      <g className="s2">
        <rect x={J_MIX.x} y={J_MIX.y} width={J_MIX.w} height={J_MIX.h} rx={26} fill="#e4e8ec" stroke="#8d959f" strokeWidth={3} />
        <rect x={J_MIX.x + 16} y={J_MIX.y + 6} width={J_MIX.w - 32} height={5} rx={2.5} fill="#fff" />
      </g>
      <Lbl x={575} y={J_MIX.y + 46} s="믹서 입력" size={30} fill={INK} w={900} />
      {J_IN.map((p, i) => (
        <g key={i}>
          <Jack p={p} r={24} />
          <text x={p[0]} y={p[1] + 86} fontSize={30} fontWeight={900} fill={INK} textAnchor="middle">
            {i === 2 ? s.ch3 : `CH ${i + 1}`}
          </text>
        </g>
      ))}
      {/* 선 셋(55라인) */}
      {ends.map(([k, i]) => {
        const u = s.cab[i];
        if (u <= 0) return null;
        const a = J_JACK[k];
        const b = J_IN[i];
        return (
          <g key={k} opacity={Math.min(1, u * 3)}>
            <path d={cabPath(a, b)} fill="none" stroke="#2a2e33" strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={`${u} 2`} />
            <path d={cabPath(a, b)} fill="none" stroke="#fff" strokeWidth={3} opacity={0.22} strokeLinecap="round" pathLength={1} strokeDasharray={`${u} 2`} transform="translate(-4 -2)" />
            <PlugEnd p={a} />
            {u >= 1 ? <PlugEnd p={b} /> : null}
          </g>
        );
      })}
      {s.mixRide > 0 && s.mixRide < 1
        ? [0, 1].map((i) => {
            const q = cubicAt(J_JACK[i === 0 ? 'L' : 'R'], J_IN[i], s.mixRide);
            return s.cab[i] >= 1 ? <Bead key={i} x={q[0]} y={q[1]} r={22} mix /> : null;
          })
        : null}
      {s.kickRide > 0 && s.kickRide < 1 ? (() => {
        const q = cubicAt(J_JACK.D1, J_IN[2], s.kickRide);
        return <Bead x={q[0]} y={q[1]} r={24} id="kick" />;
      })() : null}
      {s.puff && s.puff > 0 ? <Bead x={J_JACK.D1[0]} y={J_JACK.D1[1] + 40 + 150 * s.puff} r={24} id="kick" op={Math.min(1, (1 - s.puff) * 3)} /> : null}
      {s.name55 > 0 ? <Tag x={cubicAt(J_JACK.L, J_IN[0], 0.5)[0] - tagW('55라인', 32) - 30} y={cubicAt(J_JACK.L, J_IN[0], 0.5)[1] - 32} s="55라인" kind="white" size={32} sc={s.name55} /> : null}
      <Tags list={s.tags} />
    </g>
  );
};

// ════════ V: 모듈 앞면(패드 볼륨) ════════
export const V_BOX = {x: 100, y: 470, w: 880, h: 500};
export const V_KNOB: [number, number] = [820, 650];
export type VState = {bars: number[]; knob: number; lv: number[]; hot: number; tags?: TagSpec[]};
export const PicV: React.FC<{s: VState}> = ({s}) => {
  const sx = V_BOX.x + 50;
  const sy = V_BOX.y + 50;
  const sw = 560;
  const sh = 400;
  const bw = 90;
  return (
    <g>
      <Floor x={V_BOX.x + V_BOX.w / 2} y={V_BOX.y + V_BOX.h} w={V_BOX.w} />
      <g className="s2">
        <rect x={V_BOX.x} y={V_BOX.y} width={V_BOX.w} height={V_BOX.h} rx={34} fill="url(#e27-body)" />
        <rect x={V_BOX.x + 18} y={V_BOX.y + 6} width={V_BOX.w - 36} height={5} rx={2.5} fill="#fff" opacity={0.25} />
      </g>
      {/* 패드 볼륨 칸(일반 그림: 막대 넷과 이름 글자만) */}
      <rect x={sx} y={sy} width={sw} height={sh} rx={18} fill="#14171a" stroke="#4b5058" strokeWidth={4} />
      <text x={sx + 24} y={sy + 46} fontSize={28} fontWeight={800} fill="rgba(255,255,255,0.8)">
        패드 볼륨
      </text>
      {INSTS.map((it, i) => {
        const cx = sx + 80 + i * 133;
        const top = sy + 80;
        const bot = sy + sh - 66;
        const h = (bot - top) * s.bars[i];
        const name = ['KICK', 'SNARE', 'HI-HAT', 'CYMBAL'][i];
        return (
          <g key={it.id}>
            <rect x={cx - bw / 2} y={top} width={bw} height={bot - top} rx={8} fill="#2a2e33" />
            <rect x={cx - bw / 2} y={bot - h} width={bw} height={h} rx={8} fill={it.c} />
            <rect x={cx - bw / 2 + 6} y={bot - h + 6} width={10} height={Math.max(0, h - 12)} rx={4} fill="#fff" opacity={0.3} />
            {i === 0 && s.hot > 0 ? <rect x={cx - bw / 2 - 10} y={top - 10} width={bw + 20} height={bot - top + 20} rx={14} fill="none" stroke={YEL} strokeWidth={7} opacity={s.hot} /> : null}
            <text x={cx} y={bot + 42} fontSize={26} fontWeight={900} fill="#fff" textAnchor="middle">
              {name}
            </text>
          </g>
        );
      })}
      {/* 손잡이(두 톤 + 빛 맺힘) */}
      <g>
        <circle cx={V_KNOB[0] + 8} cy={V_KNOB[1] + 12} r={96} fill="#000" opacity={0.35} filter="url(#sh-soft)" />
        <g className="s3">
          <circle cx={V_KNOB[0]} cy={V_KNOB[1]} r={92} fill="url(#e27-knob)" stroke="#4b5058" strokeWidth={4} />
        </g>
        <ellipse cx={V_KNOB[0] - 34} cy={V_KNOB[1] - 40} rx={22} ry={12} fill="#fff" opacity={0.5} />
        <line x1={V_KNOB[0]} y1={V_KNOB[1]} x2={V_KNOB[0] + 70 * Math.sin(s.knob)} y2={V_KNOB[1] - 70 * Math.cos(s.knob)} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      </g>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={V_KNOB[0] - 104 + i * 74} y={V_BOX.y + 340} width={60} height={40} rx={8} fill="#8d959f" stroke={INK} strokeWidth={3} />
      ))}
      {INSTS.map((it, i) => (
        <Chip key={it.id} cx={CHIP_X[i]} cy={CHIP_Y} id={it.id} lv={s.lv[i]} hot={i === 0 && s.hot > 0.5} />
      ))}
      <Tags list={s.tags} />
    </g>
  );
};

// ════════ S: 정리 한 장 ════════
export const S_L = {x: 80, y: 470, w: 420, h: 700};
export const S_R = {x: 530, y: 470, w: 420, h: 700};
export type SState = {bar: number; fader: number; lv: number[]; hotL: number; hotR: number; tags?: TagSpec[]};
export const PicS: React.FC<{s: SState}> = ({s}) => (
  <g>
    {[S_L, S_R].map((b, i) => (
      <g key={i}>
        <Floor x={b.x + b.w / 2} y={b.y + b.h} w={b.w} />
        <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={30} fill="#fff" stroke={(i === 0 ? s.hotL : s.hotR) > 0.5 ? YEL : INK} strokeWidth={(i === 0 ? s.hotL : s.hotR) > 0.5 ? 8 : 4} />
        <text x={b.x + b.w / 2} y={b.y + 62} fontSize={40} fontWeight={900} fill={INK} textAnchor="middle">
          {i === 0 ? '모듈' : '믹서'}
        </text>
      </g>
    ))}
    {/* 왼쪽: 섞는 곳 + 패드 볼륨 막대 넷 */}
    <circle cx={S_L.x + 210} cy={S_L.y + 520} r={92} fill="#f1f2f3" stroke={INK} strokeWidth={4} />
    <Bead x={S_L.x + 210} y={S_L.y + 520} r={40} mix />
    {INSTS.map((it, i) => {
      const cx = S_L.x + 75 + i * 90;
      const top = S_L.y + 110;
      const bot = S_L.y + 360;
      const v = i === 0 ? s.bar : [0.7, 0.62, 0.55][i - 1];
      return (
        <g key={it.id}>
          <rect x={cx - 26} y={top} width={52} height={bot - top} rx={8} fill="#2a2e33" />
          <rect x={cx - 26} y={bot - (bot - top) * v} width={52} height={(bot - top) * v} rx={8} fill={it.c} />
          <path d={`M${cx} ${bot + 8} L${S_L.x + 210 + (i - 1.5) * 26} ${S_L.y + 430}`} stroke={it.c} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    })}
    {/* 오른쪽: 드럼 채널 둘 */}
    {[0, 1].map((i) => (
      <DrumStrip key={i} x={S_R.x + 35 + i * 180} y={S_R.y + 100} w={165} h={560} fader={s.fader} name={i === 0 ? 'DRUM L' : 'DRUM R'} />
    ))}
    <Tags list={s.tags} />
  </g>
);
