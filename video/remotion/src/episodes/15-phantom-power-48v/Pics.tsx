import React from 'react';
import {tween} from '../../shared/motion';
import {
  Badge, Booklet, CABLE, Check, DI, DI_XLR, DiBox, DynMic, Finger, INK, inAny, kf, life, MixerStub, Name, PencilMic, Piano, pop, type Rect,
  RibbonMic, ride, Ring, Speaker, Stand, Strip, stripGeom, Tag, track, TsPlug, Txt, XlrFemale, XlrMale, YEL, GRN, fade, lerp,
} from './Draw';

// 15 판 안의 그림 넷(A 전체, B 마이크 선 속, C 마이크 속 → 다른 마이크 → DI 줄, D 채널 줄). 좌표는 gen.py 그대로다.
// 모든 상태(단추 불빛, 페이더 높이, 구슬 자리)는 시각 t와 장면 시작 S의 식이다. A와 D는 같은 lampAt·faderAt을 그려 넘어가도 끊기지 않는다.

export const PANEL: Rect = [60, 400, 960, 880];
export const ZB: Rect = [410, 1150, 220, 100]; // A의 바닥 마이크 선 토막 → B
export const ZM: Rect = [120, 450, 290, 430]; // A의 마이크 → C
export const ZS: Rect = [630, 430, 260, 810]; // A의 믹서 채널 → D(그리고 C의 DI 줄 → A)
export const FU = 0.8; // 페이더를 올려 둔 자리

/** +48V 불빛(0~1). A·C(DI)·D가 같이 쓴다 */
export function lampAt(t: number, S: number[]) {
  const [s1, , , , , , s7, s8, , s10] = S;
  // 고침 3: s1에서 실제 패널의 48V 단추를 누를 때(X_PRESS) 켜져 그림 A로 넘어온다
  if (t < s1 + X_PRESS[0] + 0.05) return 0;
  if (t < s7) return tween(t, s1 + X_PRESS[0] + 0.05, 0.15, 0, 1);
  if (t < s7 + 4.45) return 0;
  // s7: 퍽을 보인 뒤 처음(꺼짐)으로 되돌린다. s8의 ②가 다시 켜는 자리라서
  if (t < s8) return Math.min(tween(t, s7 + 4.45, 0.15, 0, 1), tween(t, s7 + 6.85, 0.3, 1, 0));
  if (t < s8 + 3.75) return 0;
  if (t < s8 + 7.9) return tween(t, s8 + 3.75, 0.15, 0, 1);
  if (t < s10 + 0.1) return tween(t, s8 + 7.9, 0.2, 1, 0);
  return tween(t, s10 + 0.1, 0.15, 0, 1);
}
/** 페이더 높이(0 = 바닥, 1 = 맨 위) */
export function faderAt(t: number, S: number[]) {
  const [, , , , , , , s8, s9, s10] = S;
  if (t < s8) return FU;
  if (t < s9) return kf(t, FU, [[s8 + 1.2, 0.8, 0], [s8 + 5.2, 0.8, FU], [s8 + 7.0, 0.5, 0]]);
  if (t < s10) return 0;
  return tween(t, s10 + 0.6, 0.45, 0, FU, 'power2.inOut'); // 48V(s10 0.1)를 켠 다음 올린다
}
/** s1 실제 패널의 48V 단추를 누르는 동안(장면 시작부터 초) */
export const X_PRESS: [number, number] = [3.2, 3.55];
/** 단추가 눌린 정도 */
function pressAt(t: number, S: number[]) {
  const [, , , , , , s7, s8] = S;
  const w: [number, number][] = [[s7 + 4.35, s7 + 4.9], [s8 + 3.65, s8 + 4.1]];
  const hit = w.find(([a, b]) => t >= a - 0.08 && t < b + 0.08);
  if (!hit) return 0;
  return Math.min(tween(t, hit[0] - 0.08, 0.08, 0, 1), tween(t, hit[1], 0.08, 1, 0));
}
/** 손가락 하나: a초에 들어와(0.3초) press초에 닿고 b초에 빠진다(0.3초). 몸 쪽(손등 방향)에서 들어온다 */
export function finger(t: number, a: number, b: number, x: number, y: number, ang: number, press: [number, number]) {
  if (t < a || t > b + 0.3) return null;
  const u = Math.min(tween(t, a, 0.3, 0, 1, 'power2.out'), tween(t, b, 0.3, 1, 0, 'power2.in'));
  const th = ((ang + 90) * Math.PI) / 180;
  const off = (1 - u) * 240;
  return <Finger x={x - Math.sin(th) * off} y={y + Math.cos(th) * off} ang={ang} press={t >= press[0] && t < press[1]} op={Math.min(1, u * 2)} />;
}

// ---------- 그림 A: 전체 ----------
const A_CABLE = 'M362 838 C380 960 410 1120 450 1200 L620 1200';
const TR_A = track('M620 1200 L450 1200 C410 1120 380 960 362 838');
const A_STRIP = stripGeom(640, 440, 240, 790);

export const PicA: React.FC<{t: number; S: number[]}> = ({t, S}) => {
  const [, s2, , s4, , , s7, s8, s9, s10] = S;
  const on = lampAt(t, S);
  const fader = faderAt(t, S);
  const down = pressAt(t, S);
  const [bx, by, bw, bh] = A_STRIP.btn;
  const ky = A_STRIP.knobY(fader);
  const btnRing: Rect = [bx - 14, by - 14, bw + 28, bh + 28];
  const faderRing: Rect = [A_STRIP.fx - A_STRIP.kw / 2 - 16, ky - A_STRIP.kh / 2 - 16, A_STRIP.kw + 32, A_STRIP.kh + 32];
  const tailRing: Rect = [300, 790, 200, 170];
  const plug = kf(t, 0, [[s9 + 2.9, 0.4, 70, 'power2.out'], [s9 + 4.0, 0.3, 0, 'power2.in']]);
  const micPower = t >= s10 ? tween(t, s10 + 0.1, 0.2, 0, 1) : fade(t, s2 + 5.2, s4, 0.2);
  // 퍽: 진동판이 한 번 튀고(0.3초) 빨간 톱니가 0.8초 남는다
  const bump = t >= s7 + 5.5 && t < s7 + 5.8 ? Math.sin((Math.PI * (t - s7 - 5.5)) / 0.3) : 0;
  const jag = fade(t, s7 + 5.5, s7 + 7.0, 0.3);
  // s9: 꺼진 단추에 테두리 → 마이크 꼬리로 옮겨 간다
  const s9u = tween(t, s9 + 2.5, 0.35, 0, 1, 'power2.inOut');
  const s9ring: Rect = btnRing.map((v, i) => lerp(v, tailRing[i], s9u)) as Rect;
  // s10: 정리 번호
  const sumOn = t >= s10;
  return (
    <g>
      <Name x={96} y={446} s="무대" />
      <Stand x={300} top={760} bot={1176} />
      <path d={A_CABLE} fill="none" stroke={CABLE} strokeWidth={14} strokeLinecap="round" />
      <PencilMic tr="translate(300 720) rotate(-30)" power={micPower} />
      <XlrFemale x={362 + plug * 0.5} y={838 + plug * 0.87} ang={-120} sc={0.75} />
      <XlrMale x={560} y={1200} sc={0.62} />
      <path d="M640 520 L560 520" stroke={CABLE} strokeWidth={10} />
      <Speaker x={400} y={450} bump={bump} jag={jag} />
      <Strip x={640} y={440} w={240} h={790} on={on} fader={fader} down={down} />
      <Name x={404} y={736} s="메인 스피커" size={26} />
      <Name x={96} y={1262} s="콘덴서 마이크" size={26} />

      {/* s2 단추 테두리(s1의 실제 패널에서 넘어온 것. s2 전까지는 Episode가 화면 층에 그린다) */}
      <Ring r={btnRing} op={t < s2 ? 0 : t < s2 + 0.4 ? 1 : tween(t, s2 + 0.4, 0.2, 1, 0)} />
      {/* s2 전기가 마이크 선을 거꾸로 */}
      {t < s4 ? ride(t, TR_A, s2 + 2.8, 2.4, 0, 'power', '전기', s4) : null}
      {/* s7 퍽 */}
      <Ring r={faderRing} op={fade(t, s7 + 3.3, s7 + 4.2)} />
      {finger(t, s7 + 4.05, s7 + 5.0, bx + bw / 2, by + bh / 2 + 10, -60, [s7 + 4.35, s7 + 4.9])}
      {t >= s7 + 5.5 && t < s7 + 7.0 ? (
        <g transform={`translate(330 560) scale(${pop(t, s7 + 5.5)})`} opacity={fade(t, s7 + 5.5, s7 + 7.0, 0.3)}>
          <Txt x={0} y={22} s="퍽!" size={64} w={900} fill="#f0443c" anchor="middle" />
        </g>
      ) : null}
      <Ring r={ZS} dash op={fade(t, s8 - 0.45, s8 + 0.5, 0.15)} />
      {/* s9 선을 꽂고 뺄 때 */}
      <Ring r={s9ring} op={fade(t, s9 + 0.8, s9 + 4.7)} />
      <Check x={560} y={470} sc={life(t, s9 + 5.0, s10 + 0.2)} />
      {/* s10 정리 */}
      {sumOn ? (
        <>
          <path d={`M${A_STRIP.fx - 100} 1090 L${A_STRIP.fx - 100} ${A_STRIP.knobY(FU) + 44}`} stroke={YEL} strokeWidth={6} strokeDasharray="4 12" strokeLinecap="round" opacity={tween(t, s10 + 1.0, 0.3, 0, 1)} />
          <Badge x={A_STRIP.fx - 100} y={1130} n={1} r={34} sc={pop(t, s10 + 0.3)} />
          <Badge x={bx - 30} y={by + bh / 2} n={2} r={34} sc={pop(t, s10 + 0.6)} />
          <Badge x={A_STRIP.fx - 100} y={A_STRIP.knobY(FU)} n={3} r={34} sc={pop(t, s10 + 0.9)} />
          <Tag x={96} y={1170} s="콘덴서 → 48V" kind="yellow" size={30} sc={pop(t, s10 + 1.4)} />
        </>
      ) : null}
    </g>
  );
};

// ---------- 그림 B: 마이크 선 속 ----------
const TR_BP = track('M760 920 L250 920');
const TR_BS = track('M250 920 L760 920');

export const PicB: React.FC<{t: number; S: number[]}> = ({t, S}) => {
  const [, , s3] = S;
  const ghostIn = tween(t, s3 + 0.9, 0.3, 0, 1);
  const ghost = ghostIn * kf(t, 1, [[s3 + 2.6, 0.4, 0.35], [s3 + 5.2, 0.6, 0]]);
  return (
    <g>
      <Name x={96} y={446} s="마이크 선 하나를 크게" />
      <g opacity={ghost}>
        <path d="M250 720 L780 720" stroke="#8d959f" strokeWidth={12} strokeDasharray="26 18" strokeLinecap="round" />
        <rect x={790} y={694} width={64} height={52} rx={8} fill="none" stroke="#8d959f" strokeWidth={5} strokeDasharray="10 8" />
        <Txt x={250} y={676} s="따로 잇는 전원 선" size={30} fill="#8d959f" />
      </g>
      {/* 빨간 X는 점선이 옅어진 뒤에도 진하게 남았다가 점선과 같이 걷힌다 */}
      {t >= s3 + 2.6 && t < s3 + 5.8 ? (
        <g transform={`translate(520 720) scale(${pop(t, s3 + 2.6)})`} opacity={1 - tween(t, s3 + 5.2, 0.6, 0, 1)}>
          <path d="M-60 -50 L60 50 M60 -50 L-60 50" stroke="#f0443c" strokeWidth={10} strokeLinecap="round" />
        </g>
      ) : null}
      <path d="M250 920 L760 920" stroke={CABLE} strokeWidth={30} strokeLinecap="round" />
      <path d="M250 912 L760 912" stroke="#5b626b" strokeWidth={6} />
      {ride(t, TR_BP, s3 + 3.0, 2.2, 0.0, 'power', '전기 +48V', s3 + 5.6)}
      {ride(t, TR_BS, s3 + 5.2, 2.0, 9, 'sound', '소리', s3 + 20)}
      <XlrFemale x={250} y={920} ang={180} sc={1.2} />
      <XlrMale x={760} y={920} sc={1.2} />
      <Name x={96} y={1030} s="마이크 쪽" size={30} />
      <Name x={800} y={1030} s="믹서 쪽" size={30} />
      <Tag x={96} y={1170} s="팬텀(phantom) = 유령" size={34} sc={pop(t, s3 + 6.5)} />
    </g>
  );
};

// ---------- 그림 C: 마이크 속 → 다른 마이크 → DI 줄 ----------
const CX = 330, CY = 968, CS = 1.9;
const at = (lx: number, ly: number): [number, number] => [CX + lx * CS, CY + ly * CS];
const TR_CP = track(`M${at(15, 112).join(' ')} L${at(15, 14).join(' ')}`);
const TR_CS = track(`M${at(24, 14).join(' ')} L${at(24, 112).join(' ')}`);
const C_LABELS: [number, number, string][] = [
  [33, -236, '진동판'],
  [33, -222, '고정판'],
  [30, -25, '회로'],
  [28, 118, '출력 단자'],
];
const TR_DYN_S = track('M545 660 L545 1200');
const TR_DYN_P = track('M605 1222 L605 1150'); // 커넥터 밑으로 들어와 그대로 머문다
const TR_ES = track(`M130 860 L800 860 ${DI_XLR.slice(DI_XLR.indexOf('L870'))}`);
const TR_EP = track('M820 1112 L820 1100 Q820 1080 840 1080 L870 1080 Q900 1080 900 1050 L900 890 Q900 860 870 860 L700 860');

/** 그릴 위에서 내려와 진동판에 닿는 초록 물결 둘(0.6초) */
function waves(t: number, a: number) {
  return [0, 1].map((k) => {
    const u = (t - a - k * 0.15) / 0.6;
    if (u < 0 || u > 1) return null;
    const cy = lerp(402, 462, u);
    const rr = 40 + k * 30;
    return <path key={k} d={`M${CX - rr * 1.2} ${cy + 10} Q${CX} ${cy - rr * 0.35} ${CX + rr * 1.2} ${cy + 10}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={Math.min(1, (1 - u) * 3)} />;
  });
}
const vibAt = (t: number, a: number) => (t < a || t > a + 0.8 ? 0 : 4 * Math.sin(2 * Math.PI * 3 * ((t - a) / 0.8)) * (1 - (t - a) / 0.8));

export const PicC: React.FC<{t: number; S: number[]}> = ({t, S}) => {
  const [, , , s4, s5, s6] = S;
  const m = tween(t, s5, 0.5, 0, 1, 'power2.inOut'); // C → 다른 마이크
  const e = tween(t, s6, 0.5, 0, 1, 'power2.inOut'); // 다른 마이크 → DI 줄
  const fail = t >= s4 + 6.4;
  const lampC = t >= s5 ? 1 : fail ? tween(t, s4 + 6.4, 0.2, 1, 0) : tween(t, s4 + 4.3, 0.15, 0, 1);
  const vib = vibAt(t, s4 + 4.85) + vibAt(t, s4 + 6.95);
  // 콘덴서: C 자리(330, 968, 1.9배) → 왼쪽 칸(200, 860, 1.45배)
  const mx = lerp(CX, 200, m), my = lerp(CY, 860, m), ms = lerp(CS, 1.45, m);
  const r = tween(t, s5 + 5.85, 0.5, 0, 1, 'power2.inOut'); // 다이내믹 → 리본
  const out = e * 720;
  return (
    <g>
      {/* C와 다른 마이크(s4·s5). s6에 오른쪽으로 밀려 나간다 */}
      {e < 1 ? (
        <g transform={`translate(${out} 0)`} opacity={1 - Math.min(1, e * 2)}>
          <Name x={560} y={446} s="콘덴서 마이크 속" op={1 - m} />
          <Name x={96} y={446} s="마이크마다 다르다" op={m} />
          {m < 1 ? (
            <g opacity={1 - m}>
              {C_LABELS.map(([lx, ly, s], i) => {
                const [x0, y0] = at(lx, ly);
                const ty = y0 + (s === '진동판' ? -8 : s === '고정판' ? 44 : 12);
                const op = tween(t, s4 + 1.2 + i * 0.15, 0.2, 0, 1);
                return (
                  <g key={s} opacity={op}>
                    <path d={`M${x0 + 6} ${y0} L620 ${ty - 10}`} stroke={INK} strokeWidth={2.5} />
                    <circle cx={x0 + 6} cy={y0} r={5} fill={INK} />
                    <Txt x={632} y={ty} s={s} />
                  </g>
                );
              })}
              <Piano x={96} y={1040} />
              <Name x={96} y={1262} s="합창 · 피아노" size={26} />
              {waves(t, s4 + 4.6)}
              {waves(t, s4 + 6.7)}
            </g>
          ) : null}
          <PencilMic tr={`translate(${mx} ${my})`} sc={ms} cut lamp={lampC > 0.5} vib={vib} />
          {t < s5 ? (
            <>
              {ride(t, TR_CP, s4 + 3.2, 1.1, 0.1, 'power', undefined, s4 + 6.4)}
              {ride(t, TR_CS, s4 + 5.3, 1.0, 0.3, 'sound', undefined, s4 + 6.4)}
              <Tag x={560} y={1160} s="소리가 작거나 없음" kind="red" size={30} sc={pop(t, s4 + 8.0)} />
            </>
          ) : null}
          {m > 0 ? (
            <g opacity={m}>
              <Name x={110} y={1262} s="콘덴서" size={26} />
              <line x1={330} y1={470} x2={330} y2={1230} stroke="#e0e0e0" strokeWidth={3} />
            </g>
          ) : null}
          {m > 0 && r < 1 ? (
            <g transform={`translate(${(1 - m) * 640} 0)`} opacity={Math.min(m, 1 - Math.min(1, r * 2))}>
              <DynMic cx={560} top={480} sc={1.12} />
              <Name x={500} y={1262} s="보컬용 다이내믹" size={26} />
              {ride(t, TR_DYN_S, s5 + 1.2, 0.8, 30, 'sound', undefined, s5 + 30)}
              <Check x={700} y={500} sc={pop(t, s5 + 2.2)} />
              {ride(t, TR_DYN_P, s5 + 3.5, 0.6, 30, 'power', undefined, s5 + 30)}
            </g>
          ) : null}
          {r > 0 ? (
            <g transform={`translate(${(1 - r) * 640} 0)`} opacity={r}>
              <RibbonMic cx={520} top={480} label={tween(t, s5 + 6.4, 0.3, 0, 1)} />
              <Name x={470} y={1262} s="리본 마이크" size={26} />
              {t >= s5 + 8.35 ? (
                <g transform={`translate(810 961) scale(${pop(t, s5 + 8.35)}) translate(-810 -961)`}>
                  <Booklet x={740} y={900} />
                  <Ring r={[720, 880, 180, 162]} />
                  <Txt x={810} y={1100} s="설명서" size={32} anchor="middle" />
                </g>
              ) : null}
            </g>
          ) : null}
        </g>
      ) : null}
      {/* DI 줄(s6). 왼쪽에서 들어온다 */}
      {e > 0 ? <PicE t={t} S={S} shift={(1 - e) * -720} op={tween(e, 0.3, 0.7, 0, 1)} /> : null}
    </g>
  );
};

/** s6: 기타·건반 → 55 선 → DI 박스 → XLR 선 → 믹서 채널(+48V). 판을 채우게 1.1배(상자 가운데 (540, 860) → (530, 770). 1.15배는 믹서 칸 불빛(x 954)이 버튼 기둥 밑에 들어갔다) */
export const PicE: React.FC<{t: number; S: number[]; shift?: number; op?: number}> = ({t, S, shift = 0, op = 1}) => {
  const [, , , , , s6, s7] = S;
  const passive = tween(t, s6 + 8.41, 0.4, 0, 1);
  const lit = t >= s6 + 8.41 ? 1 - passive : tween(t, s6 + 6.85, 0.15, 0, 1);
  const mix = t >= s7 ? lampAt(t, S) : 1 - tween(t, s6 + 8.41, 0.2, 0, 1);
  const name = t < s6 + 4.57 ? 'DI 박스' : t < s6 + 8.41 ? '액티브 DI 박스' : '패시브 DI 박스';
  return (
    <g transform={`translate(${shift} 0)`} opacity={op}>
      <Name x={96} y={446} s="마이크 말고도" />
      <g transform="translate(530 770) scale(1.1) translate(-540 -860)">
        <path d={DI_XLR} fill="none" stroke={CABLE} strokeWidth={14} strokeLinecap="round" />
        {ride(t, TR_ES, s6 + 0.9, 1.8, 0, 'sound', undefined, s6 + 4.57)}
        {ride(t, TR_EP, s6 + 5.0, 1.8, 0, 'power', undefined, s6 + 8.41)}
        {ride(t, TR_ES, s6 + 9.0, 1.4, 5, 'sound', undefined, s6 + 20)}
        <TsPlug />
        <MixerStub on={mix} />
        <DiBox active={1 - passive} lit={lit} />
        <XlrFemale x={800} y={860} ang={180} sc={0.9} />
        <Name x={150} y={820} s="기타·건반에서" size={26} />
        <Name x={330} y={1010} s="입력 55" size={24} />
        <Name x={590} y={1010} s="출력 XLR" size={24} />
        <Txt x={(DI.x0 + DI.x1) / 2} y={1080} s={name} size={34} w={800} anchor="middle" />
        <Name x={556} y={1180} s="믹서 채널" size={26} />
        <Check x={DI.x1 - 70} y={DI.y0 - 10} sc={pop(t, s6 + 10.5)} />
      </g>
    </g>
  );
};

// ---------- 그림 D: 채널 줄 크게 ----------
const D_STRIP = stripGeom(170, 470, 360, 780, true);
const TR_DP = track('M168 1150 L70 1150');
const BADGE: Record<number, [number, number]> = {1: [590, 1110], 2: [590, D_STRIP.btn[1] + D_STRIP.btn[3] / 2], 3: [590, 840]};

export const PicD: React.FC<{t: number; S: number[]}> = ({t, S}) => {
  const [, , , , , , , s8] = S;
  const on = lampAt(t, S);
  const fader = faderAt(t, S);
  const down = pressAt(t, S);
  const {fx} = D_STRIP;
  const [bx, by, bw, bh] = D_STRIP.btn;
  const ky = D_STRIP.knobY(fader);
  const downOp = fade(t, s8 + 1.1, s8 + 2.1, 0.1) + fade(t, s8 + 6.9, s8 + 7.6, 0.1);
  const upOp = fade(t, s8 + 5.1, s8 + 6.1, 0.1);
  const grab = inAny(t, [[s8 + 1.1, s8 + 2.1], [s8 + 5.1, s8 + 6.1]]);
  // 번호: 지금 차례는 크게, 지난 것은 작게 제자리에
  const big = (n: number) => {
    const now = t < s8 + 3.5 ? 1 : t < s8 + 4.9 ? 2 : t < s8 + 6.65 ? 3 : 1;
    return now === n ? 1 : 0.77;
  };
  const show = (n: number) => pop(t, s8 + [0.7, 3.5, 4.9][n - 1]);
  return (
    <g>
      <Name x={96} y={446} s="믹서 채널 1을 크게" />
      <path d="M170 1150 L76 1150" stroke={CABLE} strokeWidth={14} strokeLinecap="round" />
      <Name x={76} y={1116} s="마이크로" size={24} />
      <path d="M530 700 L640 700" stroke={CABLE} strokeWidth={12} />
      <Speaker x={640} y={480} w={240} h={330} />
      {[0, 1].map((k) => {
        const rr = 70 + k * 40;
        const op = fade(t, s8 + 6.1 + k * 0.2, s8 + 7.1, 0.15);
        return op > 0 ? <path key={k} d={`M${900 + k * 30} ${700 - rr * 0.7} A${rr} ${rr} 0 0 1 ${900 + k * 30} ${700 + rr * 0.7}`} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" opacity={op} /> : null;
      })}
      <Strip x={170} y={470} w={360} h={780} on={on} fader={fader} big down={down} grab={grab} />
      {ride(t, TR_DP, s8 + 4.0, 0.8, 0.1, 'power')}
      {downOp > 0 ? (
        <g opacity={downOp} stroke={YEL} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={`M${fx + 110} ${ky - 170} L${fx + 110} ${ky - 20}`} />
          <path d={`M${fx + 88} ${ky - 46} L${fx + 110} ${ky - 14} L${fx + 132} ${ky - 46}`} />
        </g>
      ) : null}
      {upOp > 0 ? (
        <g opacity={upOp} stroke={YEL} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={`M${fx + 110} ${ky + 170} L${fx + 110} ${ky + 20}`} />
          <path d={`M${fx + 88} ${ky + 46} L${fx + 110} ${ky + 14} L${fx + 132} ${ky + 46}`} />
        </g>
      ) : null}
      {[1, 2, 3].map((n) => (
        <Badge key={n} x={BADGE[n][0]} y={BADGE[n][1]} n={n} r={44} sc={show(n) * big(n)} />
      ))}
      {finger(t, s8 + 0.8, s8 + 2.2, fx + 10, ky + 30, -110, [s8 + 1.1, s8 + 2.1])}
      {finger(t, s8 + 3.3, s8 + 4.2, bx + bw / 2 + 30, by + bh / 2 + 20, -60, [s8 + 3.65, s8 + 4.1])}
      {finger(t, s8 + 4.8, s8 + 6.2, fx + 10, ky + 30, -110, [s8 + 5.1, s8 + 6.1])}
    </g>
  );
};
