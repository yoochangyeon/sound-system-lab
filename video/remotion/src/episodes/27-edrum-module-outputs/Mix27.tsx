import React from 'react';
import {BUTTERWORTH_Q_DB, cascadeResponseDb, type BiquadParams} from '../../../../../src/audio/dsp/biquad';
import {compGainDb} from '../../../../../src/audio/dsp/dynamics';
import {Floor} from '../15-phantom-power-48v/Draw';
import {CHIP_X, CHIP_Y, Chip, INK, INSTS, RED, Tag, YEL, type TagSpec} from './Pics27';

// 27 고침 1의 새 그림 셋(2D, 좌표는 1080×1920 화면 좌표. 글자는 x 939 안).
//  L 드럼 두 채널 + 스테레오 링크 · E 드럼 두 채널의 EQ 곡선 · K 컴프레서 GR 미터
// 곡선과 GR은 사이트의 순수 함수(src/audio/dsp)로 실제 계산한 값이다. 악기 칸 크기는 그 악기가 소리를 내는 높이 대역의 평균 변화(dB)로 정한다.

const Tags: React.FC<{list?: TagSpec[]}> = ({list}) => <>{(list ?? []).map((g, i) => <Tag key={i} x={g.x} y={g.y} s={g.s} kind={g.kind} size={g.size} sc={g.sc} />)}</>;

// ════════ 계산 ════════
/** 악기마다 소리를 주로 내는 높이(Hz). 킥은 레슨 w5/01 「40 Hz 언저리부터」, 심벌은 수 kHz(이론 검토 #16). 그림용 단순화 */
export const BANDS: [number, number][] = [
  [40, 120], // 킥
  [150, 2000], // 스네어
  [2500, 10000], // 하이햇
  [5000, 16000], // 심벌
];
export type EqSet = {low: number; high: number; hpf: number};
/** 로우 셸프 100 Hz · 하이 셸프 8 kHz · HPF(2차 버터워스) */
export const eqFilters = (e: EqSet): BiquadParams[] => [
  {type: 'highpass', freq: e.hpf, gainDb: 0, q: BUTTERWORTH_Q_DB},
  {type: 'lowshelf', freq: 100, gainDb: e.low, q: 0},
  {type: 'highshelf', freq: 8000, gainDb: e.high, q: 0},
];
export const eqDb = (e: EqSet, f: number) => cascadeResponseDb(eqFilters(e), f);
/** 대역 평균 변화(dB): 로그 간격 24점의 에너지 평균 */
export const bandDb = (e: EqSet, [a, b]: [number, number]) => {
  let s = 0;
  for (let i = 0; i < 24; i++) s += 10 ** (eqDb(e, a * (b / a) ** (i / 23)) / 10);
  return 10 * Math.log10(s / 24);
};
/** dB 변화 → 악기 칸 크기(+6 dB에서 약 1.6배). 판 안에 들게 E · K의 악기 줄은 M보다 조금 위(y 1110)에 둔다 */
export const lvOf = (db: number) => 0.82 * 10 ** (db / 30);
const KY = CHIP_Y - 40;
/** 악기 칸 왼쪽 위 모서리의 빨간 점(오른쪽 위는 심벌 칸에서 판 밖으로 나갔다) */
const RedDot: React.FC<{i: number; lv: number; sc: number}> = ({i, lv, sc}) => (sc > 0 ? <circle cx={CHIP_X[i] - 84 * lv} cy={KY - 76 * lv} r={22 * sc} fill={RED} stroke={INK} strokeWidth={4} /> : null);

/** 컴프레서 두 설정: 많이(스레숄드 −22, 4:1) · 살짝(−10, 2:1). 킥이 칠 때 드럼 두 채널의 최고 크기는 −4 dBFS로 둔다 */
export const COMP_HARD = {thresholdDb: -22, ratio: 4, kneeDb: 6};
export const COMP_SOFT = {thresholdDb: -10, ratio: 2, kneeDb: 6};
export const KICK_PEAK = -4;
/** 킥 칠 때마다 GR(dB, 0 이하): 어택 0.03초에 닿고 릴리스 0.35초(시간 상수)로 돌아온다 */
export const grAt = (t: number, hits: [at: number, soft: boolean][]) =>
  hits.reduce((g, [at, soft]) => {
    if (t < at) return g;
    const peak = compGainDb(KICK_PEAK, soft ? COMP_SOFT : COMP_HARD);
    const d = t - at;
    const v = d < 0.03 ? (peak * d) / 0.03 : peak * Math.exp(-(d - 0.03) / 0.35);
    return Math.min(g, v);
  }, 0);

// ════════ L: 드럼 두 채널 + 링크 ════════
export const L_STRIPS = [
  {x: 140, y: 470, w: 300, h: 560, name: 'DRUM L'},
  {x: 640, y: 470, w: 300, h: 560, name: 'DRUM R'},
];
export const L_EQ = (i: number): [number, number] => [L_STRIPS[i].x + L_STRIPS[i].w / 2, 700];
const Knob: React.FC<{cx: number; cy: number; r: number; ang: number; hot?: boolean}> = ({cx, cy, r, ang, hot}) => {
  const a = (ang * Math.PI) / 180;
  return (
    <g>
      <circle cx={cx + 3} cy={cy + 5} r={r} fill="#000" opacity={0.35} />
      <circle cx={cx} cy={cy} r={r} fill="url(#e27-knob)" stroke={hot ? YEL : '#4b5058'} strokeWidth={hot ? 7 : 3} />
      <ellipse cx={cx - r * 0.35} cy={cy - r * 0.45} rx={r * 0.3} ry={r * 0.16} fill="#fff" opacity={0.6} />
      <line x1={cx} y1={cy} x2={cx + Math.sin(a) * r * 0.82} y2={cy - Math.cos(a) * r * 0.82} stroke={INK} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};
export type LState = {link: number; eq: number; hot: number; tags?: TagSpec[]};
export const PicL: React.FC<{s: LState}> = ({s}) => (
  <g>
    <rect x={110} y={440} width={860} height={620} rx={30} fill="#e9ecef" stroke="#c9ced4" strokeWidth={3} />
    {/* 링크로 묶인 두 채널을 잇는 노란 띠 */}
    {s.link > 0 ? <rect x={440} y={688} width={200} height={24} rx={12} fill={YEL} stroke={INK} strokeWidth={3} opacity={s.link} /> : null}
    {L_STRIPS.map((b, i) => {
      const [kx, ky] = L_EQ(i);
      return (
        <g key={i}>
          <Floor x={b.x + b.w / 2} y={b.y + b.h} w={b.w} />
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={26} fill="url(#e27-body)" />
          <rect x={b.x + 14} y={b.y + 5} width={b.w - 28} height={4} rx={2} fill="#fff" opacity={0.22} />
          <rect x={b.x + 18} y={b.y + 22} width={b.w - 36} height={62} rx={12} fill="#f1f2f3" stroke="#4b5058" strokeWidth={3} />
          <text x={b.x + b.w / 2} y={b.y + 66} fontSize={34} fontWeight={900} fill={INK} textAnchor="middle">
            {b.name}
          </text>
          <text x={kx} y={ky - 92} fontSize={30} fontWeight={900} fill="#fff" textAnchor="middle">
            EQ
          </text>
          <Knob cx={kx} cy={ky} r={62} ang={-60 + 120 * s.eq} hot={s.hot > 0.5} />
          <text x={kx} y={890} fontSize={30} fontWeight={900} fill="#fff" textAnchor="middle">
            COMP
          </text>
          <Knob cx={kx} cy={960} r={44} ang={-30} />
        </g>
      );
    })}
    {/* LINK 단추 */}
    <g transform="translate(540 800)">
      <rect x={-78} y={-46} width={156} height={92} rx={18} fill={s.link > 0.5 ? YEL : '#f1f2f3'} stroke={INK} strokeWidth={4} />
      <rect x={-66} y={-40} width={132} height={5} rx={2.5} fill="#fff" opacity={0.8} />
      <text y={12} fontSize={34} fontWeight={900} fill={INK} textAnchor="middle">
        LINK
      </text>
    </g>
    <Tags list={s.tags} />
  </g>
);

// ════════ E: EQ 곡선 ════════
export const E_SCR = {x: 130, y: 470, w: 820, h: 440};
const GX0 = 175;
const GX1 = 905;
const GY0 = E_SCR.y + 190; // 0 dB 줄
const PX_DB = 16;
const DB_MAX = 10; // 곡선은 ±10 dB 안에서만(아래 악기 띠 · 글자 줄에 닿지 않게)
const fx = (f: number) => GX0 + ((GX1 - GX0) * Math.log10(f / 20)) / 3;
export const VOICE_HPF = 120; // 목소리 HPF 자리(레슨 w5/01: 100~150 Hz)
export type EState = {eq: EqSet; voice: number; red: number; tags?: TagSpec[]};
export const PicE: React.FC<{s: EState}> = ({s}) => {
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const f = 20 * 1000 ** (i / 120);
    const y = GY0 - Math.max(-DB_MAX, Math.min(DB_MAX, eqDb(s.eq, f))) * PX_DB;
    pts.push(`${fx(f).toFixed(1)},${y.toFixed(1)}`);
  }
  const lv = BANDS.map((b) => bandDb(s.eq, b));
  return (
    <g>
      <Floor x={540} y={E_SCR.y + E_SCR.h} w={E_SCR.w} />
      <rect x={E_SCR.x} y={E_SCR.y} width={E_SCR.w} height={E_SCR.h} rx={26} fill="url(#e27-body)" />
      <rect x={E_SCR.x + 20} y={E_SCR.y + 20} width={E_SCR.w - 40} height={E_SCR.h - 40} rx={14} fill="#15171a" />
      {[100, 1000, 10000].map((f) => (
        <line key={f} x1={fx(f)} y1={E_SCR.y + 40} x2={fx(f)} y2={GY0 + DB_MAX * PX_DB} stroke="#3a3f46" strokeWidth={2} />
      ))}
      <line x1={GX0} y1={GY0} x2={GX1} y2={GY0} stroke="#5b626b" strokeWidth={3} strokeDasharray="10 8" />
      {/* 악기마다 소리 나는 자리(색 띠) */}
      {BANDS.map(([a, b], i) => (
        <rect key={i} x={fx(a)} y={E_SCR.y + E_SCR.h - 80 + (i % 2) * 10} width={fx(b) - fx(a)} height={8} rx={4} fill={INSTS[i].c} opacity={0.9} />
      ))}
      {s.voice > 0 ? (
        <g opacity={s.voice}>
          <line x1={fx(VOICE_HPF)} y1={E_SCR.y + 40} x2={fx(VOICE_HPF)} y2={GY0 + DB_MAX * PX_DB} stroke="#fff" strokeWidth={4} strokeDasharray="6 8" />
          <text x={fx(VOICE_HPF) + 12} y={E_SCR.y + 72} fontSize={28} fontWeight={800} fill="#fff">
            목소리 로우컷 자리
          </text>
        </g>
      ) : null}
      <polyline points={pts.join(' ')} fill="none" stroke={YEL} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
      <text x={GX0} y={E_SCR.y + 76} fontSize={34} fontWeight={900} fill="#fff">
        EQ
      </text>
      <text x={GX0} y={E_SCR.y + E_SCR.h - 26} fontSize={28} fontWeight={800} fill="#c9ced4">
        ← 낮은 소리
      </text>
      <text x={880} y={E_SCR.y + E_SCR.h - 26} fontSize={28} fontWeight={800} fill="#c9ced4" textAnchor="end">
        높은 소리 →
      </text>
      {INSTS.map((it, i) => (
        <Chip key={it.id} cx={CHIP_X[i]} cy={KY} id={it.id} lv={lvOf(lv[i])} op={Math.max(0.25, Math.min(1, 1 + lv[i] / 20))} />
      ))}
      <RedDot i={0} lv={lvOf(lv[0])} sc={s.red} />
      <Tags list={s.tags} />
    </g>
  );
};
export const E_CTR: [number, number] = [E_SCR.x + E_SCR.w / 2, E_SCR.y + E_SCR.h / 2];

// ════════ K: 컴프레서 GR 미터 ════════
const GR_BOX = {x: 140, y: 470, w: 280, h: 380};
const GM = {x: 220, y: 548, w: 70, h: 270}; // 0 ~ −20 dB, 위에서 아래로 찬다
const grY = (db: number) => GM.y + (GM.h * Math.min(20, -db)) / 20;
export type KState = {gr: number; amt: number; kick: number; red: number; tags?: TagSpec[]};
export const PicK: React.FC<{s: KState}> = ({s}) => {
  const lv = lvOf(s.gr);
  const a = ((-45 + 90 * s.amt) * Math.PI) / 180; // amt 1 = 많이(오른쪽), 0 = 살짝(왼쪽)
  return (
    <g>
      {/* GR 미터 */}
      <Floor x={GR_BOX.x + GR_BOX.w / 2} y={GR_BOX.y + GR_BOX.h} w={GR_BOX.w} />
      <rect x={GR_BOX.x} y={GR_BOX.y} width={GR_BOX.w} height={GR_BOX.h} rx={26} fill="url(#e27-body)" />
      <text x={GR_BOX.x + GR_BOX.w / 2} y={GR_BOX.y + 56} fontSize={30} fontWeight={900} fill="#fff" textAnchor="middle">
        GR(누른 양)
      </text>
      <rect x={GM.x} y={GM.y} width={GM.w} height={GM.h} rx={8} fill="#15171a" />
      <rect x={GM.x} y={GM.y} width={GM.w} height={grY(s.gr) - GM.y} rx={8} fill={YEL} />
      {[0, -3, -6, -10, -20].map((d) => (
        <g key={d}>
          <line x1={GM.x + GM.w} y1={grY(d)} x2={GM.x + GM.w + 16} y2={grY(d)} stroke="#c9ced4" strokeWidth={3} />
          <text x={GM.x + GM.w + 24} y={grY(d) + 10} fontSize={28} fontWeight={800} fill="#c9ced4">
            {d}
          </text>
        </g>
      ))}
      {/* 누르는 양 손잡이 */}
      <Floor x={690} y={790} w={480} />
      <rect x={450} y={470} width={480} height={320} rx={26} fill="url(#e27-body)" />
      <rect x={468} y={492} width={444} height={62} rx={12} fill="#f1f2f3" stroke="#4b5058" strokeWidth={3} />
      <text x={690} y={536} fontSize={32} fontWeight={900} fill={INK} textAnchor="middle">
        COMP · 누르는 양
      </text>
      <circle cx={693} cy={675} r={74} fill="#000" opacity={0.35} />
      <circle cx={690} cy={670} r={74} fill="url(#e27-knob)" stroke="#4b5058" strokeWidth={3} />
      <ellipse cx={664} cy={637} rx={22} ry={12} fill="#fff" opacity={0.6} />
      <line x1={690} y1={670} x2={690 + Math.sin(a) * 60} y2={670 - Math.cos(a) * 60} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <text x={565} y={760} fontSize={30} fontWeight={900} fill={s.amt < 0.5 ? YEL : '#c9ced4'} textAnchor="middle">
        살짝
      </text>
      <text x={815} y={760} fontSize={30} fontWeight={900} fill={s.amt >= 0.5 ? '#f0443c' : '#c9ced4'} textAnchor="middle">
        많이
      </text>
      {INSTS.map((it, i) => (
        <Chip key={it.id} cx={CHIP_X[i]} cy={KY} id={it.id} lv={i === 0 ? lv * (1 + 0.12 * s.kick) : lv} />
      ))}
      <RedDot i={3} lv={lv} sc={s.red} />
      <Tags list={s.tags} />
    </g>
  );
};
