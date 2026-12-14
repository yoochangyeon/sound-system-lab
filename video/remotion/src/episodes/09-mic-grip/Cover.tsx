import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {INK, Sm58} from '../06-feedback-loop/Cover';
import './cover.css';

/*
 * 09편 커버(기초 음향): 손에 든 보컬 마이크 둘을 나란히 견준다. 왼쪽은 몸통을 잡고 머리(망)가 위(입 쪽)를 향한다 → 받는 범위가 앞으로 모인 하트 모양.
 * 오른쪽은 손이 망을 감싸 뒤쪽 구멍이 막힌다 → 받는 범위가 사방으로 둥글다(w2/02 「마이크는 몸통을 잡는다」, w4/03 「마이크는 앞을 듣는다」).
 * 맞고 틀림은 밝은 면 동그라미 안의 초록 ✓·빨강 ✕. 사람은 손만 그린다.
 * 본 자료: 마이크는 06편 커버의 Sm58(Shure SM58 User Guide 2018, 4쪽 「Overall Dimensions」 그림을 재서 옮김, 2026-12-14).
 * 받는 범위 모양은 같은 설명서 4쪽 「Typical Polar Pattern」(카디오이드)을 따랐고, 감싼 쪽의 둥근 모양은 레슨 문장(사방을 받게 된다)을 그린 그림이다.
 * 로고·모델명은 그리지 않는다.
 */

const SKIN = '#f3cfb0';
const GREEN = '#1fb45a';
const RED = '#e5484d';
const S = 3.0; // px/mm
const ns = {vectorEffect: 'non-scaling-stroke' as const};

/** 마이크 축 좌표(mm, 망 앞끝이 0, 아래로 갈수록 +)를 쓰는 묶음. 화면에서 마이크는 세로로 서고 망이 위다 */
const Local: React.FC<{cx: number; tip: number; children: React.ReactNode}> = ({cx, tip, children}) => (
  <g transform={`translate(${cx},${tip}) rotate(90) scale(${S})`} strokeLinejoin="round" strokeLinecap="round">
    {children}
  </g>
);

/** 손가락 하나(축 x0~x0+h, 손바닥 쪽 끝 yp ~ 손끝 yt). 축 좌표에서 +y가 화면 왼쪽이다 */
const Finger: React.FC<{x0: number; h: number; yp: number; yt: number}> = ({x0, h, yp, yt}) => (
  <rect x={x0} y={yt} width={h} height={yp - yt} rx={h / 2} fill={SKIN} stroke={INK} strokeWidth={3.5} {...ns} />
);

/** 소매 끝(손목을 끊지 않고 옷으로 받는다) */
const Cuff: React.FC<{x0: number; y0: number; y1: number}> = ({x0, y0, y1}) => (
  <rect x={x0} y={y0} width={18} height={y1 - y0} rx={3} fill="var(--face)" stroke={INK} strokeWidth={4} {...ns} />
);

/** 맞게 잡기: 몸통(축 78~128 mm)을 주먹으로 쥔다 */
const GripOk: React.FC<{cx: number; tip: number}> = ({cx, tip}) => (
  <>
    <Local cx={cx} tip={tip}>
      {/* 손바닥·손등(손잡이 뒤, 화면 왼쪽)과 손목 */}
      <path d="M74,10 Q70,36 92,44 L150,44 Q176,40 180,18 L180,-6 Q160,-8 132,-2 Z" fill={SKIN} stroke={INK} strokeWidth={3.5} {...ns} />
    </Local>
    <Sm58 x={cx} y={tip} deg={90} s={S} id="e09-cv-g1" />
    <Local cx={cx} tip={tip}>
      {[80, 92, 104, 116].map((x0, i) => (
        <Finger key={x0} x0={x0} h={12} yp={30} yt={-21 + i * 0.6} />
      ))}
      {/* 엄지: 손바닥 쪽에서 둘째 손가락 위로 넘어온다 */}
      <rect x={70} y={-6} width={11} height={42} rx={5.5} fill={SKIN} stroke={INK} strokeWidth={3.5} transform="rotate(-8 75 30)" {...ns} />
      <Cuff x0={176} y0={-12} y1={50} />
    </Local>
  </>
);

/** 틀리게 잡기: 손이 망(축 12~50 mm)을 감싸 뒤쪽 구멍(망 띠 뒤 26~41 mm)을 막는다 */
const GripBad: React.FC<{cx: number; tip: number}> = ({cx, tip}) => (
  <>
    <Local cx={cx} tip={tip}>
      <path d="M8,30 Q10,46 30,50 L124,66 Q138,66 140,52 L140,8 Q120,0 90,-2 L40,4 Z" fill={SKIN} stroke={INK} strokeWidth={3.5} {...ns} />
      <Cuff x0={136} y0={6} y1={70} />
    </Local>
    <Sm58 x={cx} y={tip} deg={90} s={S} id="e09-cv-g2" />
    <Local cx={cx} tip={tip}>
      {[12, 22, 32, 42].map((x0, i) => (
        <Finger key={x0} x0={x0} h={10.5} yp={38} yt={-31 + Math.abs(i - 1.5) * 1.2} />
      ))}
      <rect x={52} y={-4} width={11} height={44} rx={5.5} fill={SKIN} stroke={INK} strokeWidth={3.5} transform="rotate(-10 57 36)" {...ns} />
    </Local>
  </>
);

/** 앞을 듣는 받는 범위(카디오이드를 조금 좁힌 모양): 망 가운데 (cx, gy)에서 위가 앞. R = 앞쪽 끝까지 */
const heart = (cx: number, gy: number, R: number) =>
  Array.from({length: 121}, (_, i) => {
    const t = (i / 120) * Math.PI * 2;
    const r = R * ((1 + Math.cos(t)) / 2) ** 1.6; // 앞이 모이는 모양이 격자에서도 보이게 카디오이드를 조금 좁혔다
    return `${i ? 'L' : 'M'}${(cx + r * Math.sin(t)).toFixed(1)},${(gy - r * Math.cos(t)).toFixed(1)}`;
  }).join(' ') + ' Z';

const Badge: React.FC<{x: number; y: number; ok: boolean}> = ({x, y, ok}) => (
  <g>
    <circle cx={x} cy={y} r={36} fill="var(--face)" stroke={INK} strokeWidth={4} />
    {ok ? (
      <path d={`M${x - 17},${y + 1} l12,12 l22,-24`} fill="none" stroke={GREEN} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d={`M${x - 15},${y - 15} l30,30 M${x + 15},${y - 15} l-30,30`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
    )}
  </g>
);

const Label: React.FC<{cx: number; ok: boolean; title: string; sub: string}> = ({cx, ok, title, sub}) => (
  <g>
    <Badge x={cx - 150} y={56} ok={ok} />
    <text x={cx - 100} y={74} fontSize={52} fontWeight={800} fill="#fff">
      {title}
    </text>
    <text x={cx - 100} y={128} fontSize={36} fontWeight={700} fill="rgba(255,255,255,0.78)">
      {sub}
    </text>
  </g>
);

export const Cover: React.FC = () => {
  const L = 240;
  const Rt = 720;
  const gy = 470; // 망 가운데
  const tip = gy - 25.5 * S;
  return (
    <CoverFrame series="basic" keyword="마이크 잡는 법" question="싱어팀에게 보내 주세요" keySize={148} className="e09-cv">
      <svg width={960} height={1020} fontFamily="Pretendard, sans-serif">
        {/* 받는 범위(바탕 위 흰 선): 왼쪽은 앞으로 모이고, 오른쪽은 사방으로 둥글다 */}
        <path d={heart(L, gy + 40, 340)} fill="rgba(255,255,255,0.1)" stroke="#fff" strokeWidth={5} strokeDasharray="16 12" />
        <circle cx={Rt} cy={gy + 60} r={230} fill="rgba(255,255,255,0.1)" stroke="#fff" strokeWidth={5} strokeDasharray="16 12" />
        <text x={L} y={250} textAnchor="middle" fontSize={40} fontWeight={800} fill="#fff">
          앞을 듣는다
        </text>
        <text x={Rt + 140} y={640} textAnchor="middle" fontSize={40} fontWeight={800} fill="#fff">
          사방을
        </text>
        <text x={Rt + 140} y={688} textAnchor="middle" fontSize={40} fontWeight={800} fill="#fff">
          받는다
        </text>
        <GripOk cx={L} tip={tip} />
        <GripBad cx={Rt} tip={tip} />
        <Label cx={L} ok title="몸통을 잡기" sub="머리가 입을 향하게" />
        <Label cx={Rt} ok={false} title="머리 감싸기" sub="뒤 구멍이 막혀 하울링" />
      </svg>
    </CoverFrame>
  );
};
