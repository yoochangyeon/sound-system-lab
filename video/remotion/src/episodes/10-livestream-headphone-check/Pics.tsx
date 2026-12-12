import React from 'react';
import {tween} from '../../shared/motion';
import {AMP, type Cam, DRUM, EAR_L as EAR3_L, EAR_R as EAR3_R, HEAD_Y, LISTENER, project, SPK_L, SPK_R, type V3} from './Church3D';
import {
  Amp,
  bump,
  Cap,
  Check,
  DrumKit,
  Go,
  GRN,
  GRY,
  Hand,
  Headphones,
  inAny,
  INK,
  kf,
  LBL,
  Lbl,
  life,
  Line,
  Meter,
  MixerBody,
  Monitor,
  PA,
  type P,
  Phone,
  pointer,
  pop,
  type Rect,
  RED,
  Seated,
  Tag,
  WALL,
  waves,
  YEL,
} from './Draw';

// 10 그림 넷. 좌표는 스토리보드(video/episodes/10-livestream-headphone-check/tools/make_sb10.py)의 값에서 왔다.
// 각 그림은 시각 t와 장면 시작 시각 S[0..8](s1~s9, 초)만 받아 그 순간의 모습을 그린다. 확대·축소는 Episode.tsx가 한다.
// A에서 두 크기 막대(현장·휴대폰)는 아래 끝을 같은 높이(y 934)에 맞춰 「같은 높이까지 오는가」 점선이 수평이 되게 했다(스토리보드는 두 막대의 아래 끝이 달랐다).

export type PicProps = {t: number; S: number[]};

/** 다음에 커질 자리(그림 A 좌표). Episode가 확대·축소에 쓴다 */
export const ZONE_B: Rect = [54, 414, 682, 852]; // 현장 벽 안 전체: 3D에서 위로 본 예배당(무대 위, 장의자 가운데, 방송실 아래)과 자리가 맞는다
export const ZONE_C: Rect = [56, 990, 900, 276];
export const ZONE_D: Rect = [536, 930, 216, 300];

const ROOM_BOX: Rect = [612, 700, 50, 240]; // 현장 막대(아래 끝 안쪽 y 934)
const PHONE_BOX: Rect = [838, 700, 44, 240]; // 휴대폰 막대
const TOP160 = 934 - 160; // 막대 160 = 현장 높이(y 774)

const EAR_L: P = [476, 755];
const EAR_R: P = [564, 755];

/** 그림 A 전체: 현장(벽 안)과 벽 밖 휴대폰 */
export const PicA: React.FC<PicProps> = ({t, S}) => {
  const [s1, s2, s3, s4, s5, s6, , s8, s9] = S;
  const booth = t >= s8; // D에서 돌아온 뒤 방송실 자리에 헤드폰이 남는다
  // 알갱이 굵기
  const spk = kf(t, 12, [[s2 + 0.2, 0.3, 20], [s2 + 2.4, 0.4, 12], [s5, 0.01, 8], [s6, 0.01, 12]]);
  const outPre = spk;
  const fill = tween(t, s8 + 5.0, 0.6, 0, 1, 'power2.inOut'); // s8 송출 믹스 손잡이
  const outPost = outPre + (24 - outPre) * fill;
  const phoneG = 25 + 135 * fill;
  const hpG = (25 + 135 * fill) * (134 / 240);
  // 상태
  const phoneRed = inAny(t, [[s1 + 3.4, s3], [s4, s4 + 2.9], [s5 + 5.0, s6], [s8 + 0.4, s8 + 5.6]]);
  const phoneGreen = t >= s8 + 5.6;
  const blink = Math.max(bump(t, s5 + 5.2, 0.3), bump(t, s5 + 5.6, 0.3), bump(t, s8 + 0.6, 0.3), bump(t, s8 + 1.0, 0.3));
  const cmp = Math.max(Math.min(tween(t, s1 + 5.2, 0.4, 0, 1), tween(t, s3, 0.01, 1, 0)), t >= s5 + 5.0 && t < s6 ? tween(t, s5 + 5.0, 0.4, 0, 1) : 0, t >= s8 + 5.6 ? tween(t, s8 + 5.6, 0.4, 0, 1) : 0);
  const names = tween(t, s2 + 2.8, 0.4, 1, 0);
  const sendRise = booth ? tween(t, s8 + 4.6, 0.3, 0, 1, 'power2.out') : 0;
  const hpTilt = 10 * Math.sin((2 * Math.PI * (t - s8 - 2.7)) / 0.5) * (t >= s8 + 2.7 && t < s8 + 3.2 ? 1 : 0);
  // 움직이는 것은 지금 말하는 것 하나뿐이다: 소리 길마다 구슬 하나(Go), 물결은 한 갈래씩
  const OUT = 'M430 1212 H860 V1010';
  return (
    <g>
      {/* 벽(현장)과 무대 바닥 */}
      <rect x={50} y={410} width={690} height={860} rx={28} fill="none" stroke={WALL} strokeWidth={8} />
      <Lbl x={508} y={452} text="현장" color={LBL} />
      <rect x={60} y={600} width={330} height={12} rx={6} fill={WALL} />

      {/* 홈: 드럼 → 믹서, 앰프 → 믹서, 믹서 → 메인 스피커, 믹서 → 송출 → 벽 밖 휴대폰, 송출 → 헤드폰(s8) */}
      <Line d="M150 612 V1060" amt={14} />
      <Line d="M310 612 V1060" amt={14} />
      <Line d="M412 1060 V520 H588" amt={spk} />
      <Line d="M430 1212 H540" amt={outPre} />
      <Line d="M540 1212 H860 V1010" amt={outPost} />
      {booth ? <Line d="M658 1212 V1076" amt={outPost} /> : null}

      <DrumKit x={70} y={450} hit={0} />
      <Amp x={250} y={470} hit={0} />
      <PA x={590} y={430} s={1} hit={0} />
      <Seated cx={520} cy={752} s={0.9} />
      <Meter x={ROOM_BOX[0]} y={ROOM_BOX[1]} w={ROOM_BOX[2]} h={ROOM_BOX[3]} segs={[[25, GRN], [110, INK], [25, GRY]]} />

      {/* 방송실 믹서 */}
      <MixerBody x={70} y={1060} w={360} h={190} strips={[106, 8, 41, 1082, 1192]} />
      <Lbl x={250} y={1230} text="방송실 믹서" color="#fff" />

      {/* 벽 밖: 온라인으로 보는 사람의 휴대폰 */}
      <Lbl x={860} y={582} text="온라인으로" op={names} />
      <Lbl x={860} y={616} text="보는 사람" op={names} />
      <Phone x={780} y={650} w={160} h={360} />
      <circle cx={826} cy={724} r={6} fill={RED} />
      <Lbl x={868} y={734} text="온라인" size={26} />
      <Meter x={PHONE_BOX[0]} y={PHONE_BOX[1] + 46} w={PHONE_BOX[2]} h={PHONE_BOX[3] - 46} segs={[[phoneG, GRN]]} rim={phoneGreen ? GRN : phoneRed ? RED : undefined} rimW={5 + 4 * blink} />

      {/* 이름표(s1~s2) */}
      <Lbl x={150} y={440} text="드럼" op={names} />
      <Lbl x={310} y={460} text="기타 앰프" op={names} />
      <Lbl x={655} y={652} text="메인 스피커" op={names} />
      <Lbl x={520} y={920} text="앉은 사람" op={booth ? 0 : names} />

      {/* 같은 높이까지 오는가: 현장 막대 꼭대기에서 휴대폰 쪽으로 */}
      {cmp > 0 ? <path d={`M662 ${TOP160} H838`} stroke={INK} strokeWidth={4} strokeDasharray="14 10" opacity={cmp} /> : null}

      {/* 방송실 자리(s8): 헤드폰과 헤드폰 막대, 송출 믹스 칸 */}
      {booth ? (
        <>
          <Headphones x={602} y={934} s={0.8} tilt={hpTilt} />
          <Meter x={556} y={950} w={40} h={140} segs={[[hpG, GRN]]} rim={phoneGreen ? GRN : undefined} />
        </>
      ) : null}
      {sendRise > 0 ? (
        <g transform={`translate(0 1260) scale(1 ${sendRise}) translate(0 -1260)`}>
          <g className="s1">
            <rect x={450} y={1118} width={190} height={142} rx={18} fill={INK} />
          </g>
          <Lbl x={545} y={1150} text="송출 믹스" color="#fff" size={26} />
          {[1186, 1232].map((yy) => (
            <g key={yy}>
              <rect x={470} y={yy - 5} width={150} height={10} rx={5} fill="#555b64" />
              <Cap cx={478 + 134 * 0.85 * fill} cy={yy} w={24} h={34} press={t >= s8 + 5.0 && t < s8 + 5.6} />
            </g>
          ))}
        </g>
      ) : null}

      {/* 소리 길 표시: s1 스피커 → 사람, s1 송출 → 휴대폰, s2 같은 믹서에서 두 길로 차례로, s5·s8 송출 */}
      <Go d="M412 1060 V520 H588" t={t} go={[[s1 + 0.2, s1 + 3.4], [s2 + 0.2, s2 + 1.3]]} />
      <Go d={OUT} t={t} go={[[s1 + 3.4, s2], [s2 + 1.3, s2 + 2.4], [s5 + 4.9, s6 - 0.45], [s8 + 5.0, s8 + 6.6]]} />
      <Go d="M658 1212 V1076" t={t} go={[[s8 + 3.2, s8 + 4.6]]} />
      {waves(t, {from: [612, 612], to: EAR_R, color: GRN, w: 11, size: 90, on: s1 + 0.3, off: s1 + 3.2, travel: 0.7}, 'sp')}
      {/* s4: 생소리가 벽까지 가서 막힌다(한 갈래) */}
      {waves(t, {from: [372, 580], to: [728, 840], color: INK, w: 12, size: 120, on: s4 - 0.6, off: s4 + 2.4, travel: 1.0}, 'w1')}
      {t >= s4 && t < s4 + 2.9 ? <path d="M744 780 V940" stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={tween(t, s4 + 0.6, 0.3, 0, 1)} /> : null}

      {/* 딱지 */}
      <Tag x={700} y={1030} text="악기가 작아요" bg={RED} scale={life(t, s1 + 3.5, s2)} />
      {t >= s2 + 2.4 && t < s3 ? (
        <g className="s3" transform={`translate(750 712) scale(${pop(t, s2 + 2.4)}) translate(0 0)`}>
          <circle r={40} fill={YEL} />
          <text y={20} fontSize={56} fontWeight={900} fill={INK} textAnchor="middle">
            ?
          </text>
        </g>
      ) : null}
      <Check x={906} y={TOP160} r={26} scale={pop(t, s8 + 6.6)} />

      {pointer(t, [
        [-1, [430, 684, 186, 214]],
        [s1 + 3.4, [768, 638, 184, 384]],
        [s2, [60, 1050, 380, 210]],
        [s2 + 2.4, null],
        [s4 + 0.6, [768, 638, 184, 384]],
        [s4 + 2.4, null],
        [s8 + 0.6, [768, 638, 184, 384]],
        [s8 + 2.6, [544, 890, 214, 210]],
        [s8 + 5.6, [598, 686, 298, 262]],
        [s9, null],
      ])}
    </g>
  );
};

/** 그림 B 예배당(3D, Church3D.tsx): 위에서 본 현장 → 앉은 자리 눈높이로 내려와, 귀에 오는 세 갈래(스피커, 생소리, 천장·벽 반사)를 차례로 본다.
 * 여기서는 3D 위에 얹는 2D(물결·반사 길·막대·휴대폰)만 그린다. 3D 점은 project()로 같은 카메라의 화면 자리를 받는다 */
const ease2 = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
const OVER: Cam = {pos: [-0.4, 7.9, 24.7], at: [0.0, 0.0, 12.4], fov: 56};
const SEAT: Cam = {pos: [1.5, 1.56, 12.35], at: [-0.08, 2.6, 2.0], fov: 62};
/** B의 카메라: 확대 동안은 위에서 보고, s3 + 0.6에서 1.0초 동안 앉은 자리로 내려온다(카메라 움직임 한 번) */
export function camB(t: number, S: number[]): Cam {
  const u = ease2(Math.min(1, Math.max(0, (t - S[2] - 0.6) / 1.0)));
  const l = (a: number, b: number) => a + (b - a) * u;
  const lv = (a: V3, b: V3): V3 => [l(a[0], b[0]), l(a[1], b[1]), l(a[2], b[2])];
  return {pos: lv(OVER.pos, SEAT.pos), at: lv(OVER.at, SEAT.at), fov: l(OVER.fov, SEAT.fov)};
}
const CEIL3: V3 = [1.6, 8.37, 1.6];
const WALL3: V3 = [-6.6, 3.6, 2.2];
/** 흰 테두리를 두른 이름(3D 위에서도 읽히게) */
const Halo: React.FC<{x: number; y: number; text: string; op?: number; size?: number}> = ({x, y, text, op = 1, size = 28}) =>
  op <= 0 ? null : (
    <text x={x} y={y} fontSize={size} fontWeight={800} fill={INK} textAnchor="middle" stroke="#fff" strokeWidth={9} strokeLinejoin="round" paintOrder="stroke" opacity={op}>
      {text}
    </text>
  );
export const PicB: React.FC<PicProps> = ({t, S}) => {
  const s3 = S[2];
  const cam = camB(t, S);
  const pj = (p: V3) => project(cam, p);
  const g = kf(t, 0, [[s3 + 2.0, 0.3, 30]]);
  const k = kf(t, 0, [[s3 + 4.0, 0.3, 132]]);
  const r = kf(t, 0, [[s3 + 6.6, 0.3, 30]]);
  const seated = tween(t, s3 + 1.3, 0.3, 0, 1); // 내려온 뒤에 이름·막대가 나온다(카메라가 움직이는 동안은 숨긴다)
  const here = 1 - tween(t, s3 + 0.6, 0.4, 0, 1); // 위에서 볼 때 「이 자리」 고리(카메라가 내려가며 걷힌다)
  const head = pj([LISTENER[0], HEAD_Y, LISTENER[2]]);
  const earL = pj(EAR3_L);
  const earR = pj(EAR3_R);
  const spkL = pj(SPK_L);
  const spkR = pj(SPK_R);
  const drum = pj([DRUM[0], DRUM[1] + 0.6, DRUM[2] + 0.3]);
  const amp = pj([AMP[0], AMP[1] + 0.35, AMP[2]]);
  const ceil = pj(CEIL3);
  const wall = pj(WALL3);
  // 반사 길: 스피커 → 천장 점 → 귀, 스피커 → 벽 점 → 귀가 차례로 그려진다
  const seg = (a: P, b: P, at: number) => {
    const p = tween(t, at, 0.3, 0, 1, 'power1.inOut');
    return p > 0 ? <path d={`M${a[0]} ${a[1]} L${a[0] + (b[0] - a[0]) * p} ${a[1] + (b[1] - a[1]) * p}`} stroke={GRY} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" /> : null;
  };
  const dot = (p: P, at: number) => (t < at ? null : <circle cx={p[0]} cy={p[1]} r={16 * (1 + 0.6 * bump(t, at, 0.35)) * pop(t, at)} fill={YEL} stroke={INK} strokeWidth={4} />);
  const R0 = s3 + 5.7;
  return (
    <g>
      {here > 0 ? <circle cx={head[0]} cy={head[1]} r={26} fill="none" stroke={YEL} strokeWidth={7} strokeDasharray="12 8" opacity={here} /> : null}
      {/* 무대 위 이름(멈춘 글자) */}
      <Halo x={Math.min(880, spkR[0])} y={spkR[1] + 92} text="메인 스피커" op={seated} />
      <Halo x={drum[0]} y={drum[1] - 74} text="드럼" op={seated} />
      <Halo x={amp[0] + 10} y={amp[1] - 58} text="기타 앰프" op={seated} />

      {/* 물결: 스피커 둘 → 귀, 그다음 드럼 → 귀 */}
      {waves(t, {from: spkL, to: earL, color: GRN, w: 11, size: 120, on: s3 + 1.5, off: s3 + 3.3, travel: 1.0}, 'bsl')}
      {waves(t, {from: spkR, to: earR, color: GRN, w: 11, size: 120, on: s3 + 1.5, off: s3 + 3.3, travel: 1.0}, 'bsr')}
      {waves(t, {from: drum, to: earL, color: INK, w: 12, size: 140, on: s3 + 3.5, off: s3 + 5.5, travel: 1.1}, 'br1')}
      {seg(spkR, ceil, R0)}
      {seg(ceil, earL, R0 + 0.25)}
      {seg(spkL, wall, R0 + 1.3)}
      {seg(wall, earL, R0 + 1.55)}
      {dot(ceil, R0 + 0.25)}
      {dot(wall, R0 + 1.55)}
      <Halo x={ceil[0] + 70} y={ceil[1] + 10} text="천장" op={t >= R0 + 0.25 ? 1 : 0} />
      <Halo x={wall[0] + 36} y={wall[1] - 30} text="벽" op={t >= R0 + 1.55 ? 1 : 0} />
      {/* 반사는 천장 길 → 벽 길 차례로 한 갈래씩 */}
      {waves(t, {from: ceil, to: earL, color: GRY, dash: true, w: 9, size: 110, on: R0 + 0.5, off: R0 + 1.2, travel: 0.6}, 'bf1')}
      {waves(t, {from: wall, to: earL, color: GRY, dash: true, w: 9, size: 110, on: R0 + 1.8, off: R0 + 2.7, travel: 0.6}, 'bf2')}

      {/* 귀에 오는 소리(현장)와 온라인 휴대폰을 나란히: 아래 끝을 같은 높이에 둔다 */}
      <g opacity={seated}>
      <g className="s2">
        <rect x={56} y={996} width={200} height={266} rx={22} fill="#fff" stroke={INK} strokeWidth={3} />
        <rect x={274} y={996} width={160} height={266} rx={22} fill="#fff" stroke={INK} strokeWidth={3} />
      </g>
      <Lbl x={156} y={1036} text="귀에 오는 소리" size={26} />
      <Meter x={124} y={1048} w={64} h={192} segs={[[g * 0.8, GRN], [k * 0.8, INK], [r * 0.8, GRY]]} />
      <circle cx={318} cy={1027} r={6} fill={RED} />
      <Lbl x={364} y={1036} text="온라인" size={26} />
      <Phone x={306} y={1046} w={96} h={206} />
      <Meter x={330} y={1088} w={48} h={140} segs={[[20 * (140 / 192), GRN]]} />
      </g>
    </g>
  );
};

/** 그림 C 믹서와 송출 길: 줄 셋이 믹서 안에서 모여 메인과 송출로 갈라진다. 생소리는 가운데 벽에서 멈춘다 */
const C_X = [152, 302, 452];
const FADER_TOP = 980;
const FADER_RUN = 380;
export const PicC: React.FC<PicProps> = ({t, S}) => {
  const [, , , s4, s5] = S;
  const inAmt = kf(t, 14, [[s5 + 0.3, 0.3, 22]]);
  const pos = kf(t, 0.6, [[s5 + 2.7, 0.35, 0.25, 'power2.in']]);
  const faders = t >= s5;
  const post = faders ? (inAmt * pos) / 0.6 : 14;
  const bus = kf(t, 22, [[s5 + 2.7, 0.35, 10, 'power2.in']]);
  const spk = kf(t, 14, [[s5 + 2.7, 0.35, 8, 'power2.in']]);
  const phoneRed = t >= s4 + 3.5 && t < s4 + 7.0;
  const capY = (p: number) => FADER_TOP - p * FADER_RUN;
  return (
    <g>
      <Lbl x={695} y={448} text="현장" color={LBL} />
      <Lbl x={866} y={448} text="온라인" color={LBL} />
      <rect x={760} y={410} width={12} height={600} rx={6} fill={WALL} />
      <rect x={760} y={1094} width={12} height={176} rx={6} fill={WALL} />
      <Lbl x={60} y={442} text="무대에서 오는 줄" color={LBL} anchor="start" />

      <MixerBody x={60} y={520} w={460} h={660} />
      {C_X.map((x, i) => {
        const p = i === 2 ? 0.8 : pos;
        const fy = capY(p);
        const a = i === 2 ? 14 : inAmt;
        const b = i === 2 ? 14 : post;
        return (
          <g key={x}>
            {faders ? (
              <>
                <Line d={`M${x} 462 V${fy}`} amt={a} />
                <Line d={`M${x} ${fy} V1052`} amt={b} />
              </>
            ) : (
              <Line d={`M${x} 462 V1052`} amt={14} />
            )}
          </g>
        );
      })}
      <Line d="M152 1052 H520" amt={bus} />
      <Line d="M520 1052 H812 V1150" amt={bus} />
      <Line d="M616 1052 V862" amt={spk} />
      <Lbl x={290} y={1150} text="방송실 믹서" color="#fff" size={32} />
      {['드럼', '기타', '보컬'].map((n, i) => (
        <Lbl key={n} x={C_X[i] + 22} y={502} text={n} size={30} anchor="start" />
      ))}
      {/* 페이더 손잡이(s5): 솟아오르고, 드럼·기타만 내려앉는다 */}
      {faders
        ? C_X.map((x, i) => (
            <g key={x}>
              {i < 2 && t >= s5 + 2.7 ? <rect x={x - 42} y={capY(0.6) - 20} width={84} height={40} rx={10} fill="none" stroke={GRY} strokeWidth={4} strokeDasharray="10 8" /> : null}
              <Cap cx={x} cy={capY(i === 2 ? 0.8 : pos)} w={84} h={40} scale={pop(t, s5 + 0.1 + 0.08 * i)} press={i < 2 && t >= s5 + 2.7 && t < s5 + 3.1} />
            </g>
          ))
        : null}

      <PA x={556} y={680} s={0.95} hit={0} />
      <Lbl x={692} y={1030} text="송출" />
      <Phone x={800} y={820} w={156} h={360} />
      <circle cx={846} cy={890} r={6} fill={RED} />
      <Lbl x={886} y={900} text="온라인" size={26} />
      <Meter x={854} y={918} w={48} h={226} segs={[[30, GRN]]} rim={phoneRed ? RED : undefined} />

      {/* 생소리: 현장 쪽에서 벽까지 오다 멈춘다 */}
      {t >= s4 + 3.2 && t < s5 ? (
        <>
          {waves(t, {from: [560, 470], to: [748, 560], color: INK, w: 12, size: 110, on: s4 + 3.0, off: s4 + 4.6, travel: 0.9}, 'cr')}
          <path d="M752 500 V620" stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </>
      ) : null}

      {/* 소리 길 표시: 송출 길(s4), 드럼·기타 줄(s5 「이미 큰」) */}
      <Go d="M520 1052 H812 V1150" t={t} go={[[s4 + 3.6, s5]]} />
      <Go d="M152 462 V1052" t={t} go={[[s5 + 0.5, s5 + 2.6]]} />
      <Go d="M302 462 V1052" t={t} go={[[s5 + 0.5, s5 + 2.6]]} />
      <Tag x={576} y={604} text="생소리" scale={life(t, s4 + 3.8, s4 + 7.0)} />
      <Tag x={530} y={1096} text="송출: 온라인 방송·녹화" scale={life(t, s4 + 7.2, s5)} />
      {pointer(t, [
        [s4 + 3.5, [788, 808, 180, 384]],
        [s4 + 7.0, [512, 1024, 312, 56]],
        [s5, null],
        [s5 + 0.5, [96, 470, 260, 560]],
        [s5 + 2.7, [96, 700, 260, 360]],
        [s5 + 4.4, null],
      ])}
    </g>
  );
};

/** 그림 D 방송실 자리: 방송실 스피커에는 현장 소리가 섞이고, 헤드폰은 송출 길에서 갈라진 소리를 듣는다 */
const HP_BOX: Rect = [870, 480, 56, 250];
const HP_TOP = 730 - 6 - 194; // 헤드폰 막대 194 = 현장 높이(y 530)
export const PicD: React.FC<PicProps> = ({t, S}) => {
  const [, , , , , s6, s7, s8] = S;
  const fold = 1 - tween(t, s6 + 2.9, 0.3, 0, 1, 'power2.in');
  const hpOn = t >= s6 + 2.95;
  const drop = tween(t, s6 + 2.95, 0.45, -170, 0, 'bounce.out');
  const cable = tween(t, s6 + 3.1, 0.3, 0, 1);
  const plugged = t >= s6 + 3.4;
  const dPos = kf(t, 0, [[s7 + 3.6, 0.6, 0.9, 'power2.inOut']]);
  const gPos = kf(t, 0, [[s7 + 4.6, 0.6, 0.9, 'power2.inOut']]);
  const post = 12 + 6 * (dPos / 0.9) + 6 * (gPos / 0.9);
  const hpG = kf(t, 0, [[s6 + 3.7, 0.3, 30], [s7 + 3.6, 0.6, 110, 'power2.inOut'], [s7 + 4.6, 0.6, 194, 'power2.inOut']]);
  const hpRed = t >= s7 && t < s7 + 5.2;
  const hpGreen = t >= s7 + 5.2;
  const blink = Math.max(bump(t, s7 + 0.2, 0.3), bump(t, s7 + 0.6, 0.3));
  const line = tween(t, s6 + 3.9, 0.4, 0, 1);
  const send = tween(t, s7 + 3.2, 0.3, 0, 1, 'power2.out');
  const main = tween(t, s7 + 5.9, 0.3, 0, 1, 'power2.out');
  const tilt = 8 * Math.sin((2 * Math.PI * (t - s7 - 1.0)) / 0.5) * (t >= s7 + 1.0 && t < s7 + 1.5 ? 1 : 0);
  // 손: 드럼 손잡이 → 기타 손잡이. 손가락 끝이 손잡이 위에 있다
  const handOn = Math.min(tween(t, s7 + 3.35, 0.25, 0, 1), tween(t, s7 + 5.5, 0.25, 1, 0));
  const capX = (p: number) => 556 + p * 136;
  const toG = tween(t, s7 + 4.25, 0.3, 0, 1, 'power2.inOut');
  const hx = capX(dPos) + (capX(gPos) - capX(dPos)) * toG;
  const hy = 988 + (1066 - 988) * toG + 40 * (1 - tween(t, s7 + 3.35, 0.25, 0, 1, 'power2.out'));
  const press = inAny(t, [[s7 + 3.6, s7 + 4.2], [s7 + 4.6, s7 + 5.2]]);
  return (
    <g>
      <rect x={50} y={1170} width={980} height={12} rx={6} fill={WALL} />
      <Lbl x={60} y={1224} text="방송실 책상" color={LBL} anchor="start" />
      <Monitor x={520} y={500} desk={1170} fold={fold} />
      {/* 현장의 메인 스피커: 방송실까지 들려오는 현장 소리가 나오는 곳 */}
      <Lbl x={149} y={452} text="현장" color={LBL} />
      <PA x={100} y={470} s={0.75} hit={0} />

      <Line d="M420 990 H730" amt={12} />
      <Line d="M730 990 H1040" amt={post} />
      {hpOn ? <Line d="M770 990 V724" amt={plugged ? post : 0} draw={cable} /> : null}
      {/* 송출 길 → 헤드폰: 꽂은 뒤 「따로 들어 보세요」 동안만 */}
      <Go d="M420 990 H770 V724" t={t} go={[[s6 + 3.5, s7]]} />

      <MixerBody x={60} y={820} w={360} h={340} strips={[196, 4, 40, 846, 1080]} />
      <Lbl x={240} y={1136} text="방송실 믹서" color="#fff" size={32} />
      <Lbl x={378} y={968} text="송출" color="#fff" />
      <Tag x={730} y={1030} text="온라인으로" bg="#0a7548" />
      {main > 0 ? (
        <g transform={`translate(0 1086) scale(1 ${main}) translate(0 -1086)`}>
          <Lbl x={126} y={874} text="메인" color="#fff" />
          <Meter x={100} y={886} w={52} h={200} segs={[[118, GRN]]} />
        </g>
      ) : null}

      {hpOn ? (
        <>
          <g transform={`translate(0 ${drop})`}>
            <Headphones x={700} y={548} tilt={tilt} />
          </g>
          <Meter x={HP_BOX[0]} y={HP_BOX[1]} w={HP_BOX[2]} h={HP_BOX[3]} segs={[[hpG, GRN]]} rim={hpGreen ? GRN : hpRed ? RED : undefined} rimW={5 + 4 * blink} />
          {line > 0 ? (
            <g opacity={line}>
              <path d={`M690 ${HP_TOP} H940`} stroke={INK} strokeWidth={4} strokeDasharray="14 10" />
              <Lbl x={862} y={HP_TOP - 16} text="현장 높이" anchor="end" />
            </g>
          ) : null}
        </>
      ) : null}

      {send > 0 ? (
        <g transform={`translate(0 1120) scale(1 ${send}) translate(0 -1120)`}>
          <g className="s1">
            <rect x={450} y={890} width={270} height={230} rx={22} fill={INK} />
          </g>
          <Lbl x={585} y={934} text="송출 믹스" color="#fff" size={32} />
          {(
            [
              [988, '드럼', dPos],
              [1066, '기타', gPos],
            ] as [number, string, number][]
          ).map(([yy, n, p]) => (
            <g key={n}>
              <Lbl x={466} y={yy + 10} text={n} color="#fff" size={28} anchor="start" />
              <rect x={540} y={yy - 6} width={160} height={12} rx={6} fill="#555b64" />
              <rect x={540} y={yy - 6} width={16 + p * 136} height={12} rx={6} fill={GRN} />
              <Cap cx={capX(p)} cy={yy} w={32} h={44} press={press && Math.abs(hx - capX(p)) < 4} />
            </g>
          ))}
        </g>
      ) : null}
      {handOn > 0 ? <Hand x={hx} y={hy} press={press} op={handOn} /> : null}

      {/* 현장 소리(생소리·반사)가 왼쪽에서 방송실 스피커까지 밀려온다 */}
      {t < s6 + 3.2 ? (
        <>
          {waves(t, {from: [190, 560], to: [516, 596], color: INK, w: 12, size: 130, on: s6 + 0.3, off: s6 + 2.7, travel: 0.9}, 'dr')}
        </>
      ) : null}

      <Tag x={90} y={680} text="현장 소리도 같이" scale={life(t, s6 + 1.2, s6 + 2.9)} />

      {pointer(t, [
        [s6 + 0.7, [506, 486, 178, 218]],
        [s6 + 3.0, [686, 466, 256, 278]],
        [s7 + 0.1, [856, 466, 84, 278]],
        [s7 + 3.3, [440, 880, 290, 250]],
        [s7 + 5.9, [80, 838, 92, 262]],
        [s8, null],
      ])}
    </g>
  );
};
