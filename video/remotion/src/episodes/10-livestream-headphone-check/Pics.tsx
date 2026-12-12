import React from 'react';
import {tween} from '../../shared/motion';
import {
  Amp,
  bump,
  Cap,
  Check,
  DrumKit,
  GRN,
  GRY,
  Hand,
  Headphones,
  hitAt,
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
export const ZONE_B: Rect = [56, 416, 680, 470];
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
  const hit = hitAt(t);
  const booth = t >= s8; // D에서 돌아온 뒤 방송실 자리에 헤드폰이 남는다
  // 알갱이 굵기
  const spk = kf(t, 12, [[s2 + 0.2, 0.3, 20], [s2 + 2.4, 0.4, 12], [s5, 0.01, 8], [s6, 0.01, 12]]);
  const outPre = spk;
  const fill = tween(t, s8 + 5.0, 0.6, 0, 1, 'power2.inOut'); // s8 송출 믹스 손잡이
  const outPost = outPre + (24 - outPre) * fill;
  const phoneG = 25 + 135 * fill + 1.5 * hit;
  const hpG = (25 + 135 * fill) * (134 / 240);
  const roomTop = 5 * hit;
  // 상태
  const phoneRed = inAny(t, [[s1 + 3.4, s3], [s4, s4 + 2.9], [s5 + 5.0, s6], [s8 + 0.4, s8 + 5.6]]);
  const phoneGreen = t >= s8 + 5.6;
  const blink = Math.max(bump(t, s5 + 5.2, 0.3), bump(t, s5 + 5.6, 0.3), bump(t, s8 + 0.6, 0.3), bump(t, s8 + 1.0, 0.3));
  const cmp = Math.max(Math.min(tween(t, s1 + 5.2, 0.4, 0, 1), tween(t, s3, 0.01, 1, 0)), t >= s5 + 5.0 && t < s6 ? tween(t, s5 + 5.0, 0.4, 0, 1) : 0, t >= s8 + 5.6 ? tween(t, s8 + 5.6, 0.4, 0, 1) : 0);
  const names = tween(t, s2 + 2.8, 0.4, 1, 0);
  const sendRise = booth ? tween(t, s8 + 4.6, 0.3, 0, 1, 'power2.out') : 0;
  const hpTilt = 10 * Math.sin(2 * Math.PI * (t - s8 - 3.0) / 0.5) * (bump(t, s8 + 3.0, 0.5) > 0 ? 1 : 0);
  // 물결: 무대·스피커·반사가 앉은 사람의 귀로 온다. s4 처음에는 생소리가 벽으로 가서 막힌다
  const toWall = t >= s4 && t < s4 + 2.9;
  const room = !toWall;
  return (
    <g>
      {/* 벽(현장)과 무대 바닥 */}
      <rect x={50} y={410} width={690} height={860} rx={28} fill="none" stroke={WALL} strokeWidth={8} />
      <Lbl x={508} y={452} text="현장" color={LBL} />
      <rect x={60} y={600} width={330} height={12} rx={6} fill={WALL} />

      {/* 홈: 드럼 → 믹서, 앰프 → 믹서, 믹서 → 메인 스피커, 믹서 → 송출 → 벽 밖 휴대폰, 송출 → 헤드폰(s8) */}
      <Line d="M150 612 V1060" t={t} amt={14} />
      <Line d="M310 612 V1060" t={t} amt={14} />
      <Line d="M412 1060 V520 H588" t={t} amt={spk} />
      <Line d="M430 1212 H540" t={t} amt={outPre} />
      <Line d="M540 1212 H860 V1010" t={t} amt={outPost} />
      {booth ? <Line d="M658 1212 V1076" t={t} amt={outPost} /> : null}

      <DrumKit x={70} y={450} hit={hit} />
      <Amp x={250} y={470} hit={hit} />
      <PA x={590} y={430} s={1} hit={hitAt(t - 0.15)} />
      <Seated cx={520} cy={752} s={0.9} />
      <Meter x={ROOM_BOX[0]} y={ROOM_BOX[1]} w={ROOM_BOX[2]} h={ROOM_BOX[3]} segs={[[25, GRN], [110, INK], [25 + roomTop, GRY]]} />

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

      {/* 물결 */}
      {room ? (
        <>
          {waves(t, {from: [232, 540], to: EAR_L, color: INK, w: 11, size: 100, on: -9}, 'r1')}
          {waves(t, {from: [372, 566], to: [EAR_L[0], EAR_L[1] + 6], color: INK, w: 11, size: 84, on: -9, phase: 0.25}, 'r2')}
          {waves(t, {from: [612, 612], to: EAR_R, color: GRN, w: 10, size: 80, on: -9, travel: 0.7, phase: 0.15}, 'sp')}
          {waves(t, {from: [736, 672], to: [EAR_R[0] + 4, EAR_R[1] - 4], color: GRY, dash: true, w: 8, size: 76, on: -9, travel: 0.8, phase: 0.35}, 'rf')}
        </>
      ) : null}
      {toWall ? (
        <>
          {waves(t, {from: [372, 580], to: [728, 820], color: INK, w: 11, size: 110, on: s4 - 1, travel: 1.0}, 'w1')}
          {waves(t, {from: [232, 560], to: [728, 900], color: INK, w: 11, size: 110, on: s4 - 1, travel: 1.2, phase: 0.25}, 'w2')}
          <path d="M744 780 V940" stroke={RED} strokeWidth={8 + 4 * hitAt(t - 0.05)} strokeLinecap="round" opacity={tween(t, s4 + 0.6, 0.3, 0, 1)} />
        </>
      ) : null}

      {/* 딱지 */}
      <Tag x={700} y={1030} text="악기가 작아요" bg={RED} scale={life(t, s1 + 3.5, s2)} />
      <Tag x={110} y={980} text="같은 믹서" scale={life(t, s2 + 0.2, s2 + 2.6)} />
      {t >= s2 + 2.4 && t < s3 ? (
        <g className="s3" transform={`translate(750 712) scale(${pop(t, s2 + 2.4)}) translate(0 ${-6 * bump(t, s2 + 3.6, 0.4)})`}>
          <circle r={40} fill={YEL} />
          <text y={20} fontSize={56} fontWeight={900} fill={INK} textAnchor="middle">
            ?
          </text>
        </g>
      ) : null}
      <Tag x={700} y={1030} text="작게 들려요" bg={RED} scale={life(t, s5 + 6.6, s6 - 0.5)} />
      <Tag x={700} y={1030} text="악기가 작아요" bg={RED} scale={life(t, s8 + 0.8, s8 + 2.5)} />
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

/** 그림 B 예배당 단면: 귀에 오는 세 갈래(스피커, 생소리, 천장·벽 반사) */
const B_EAR_L: P = [660, 867];
const B_EAR_R: P = [780, 867];
const CEIL: P = [700, 428];
const WALLP: P = [1016, 960];
export const PicB: React.FC<PicProps> = ({t, S}) => {
  const s3 = S[2];
  const hit = hitAt(t);
  const g = kf(t, 0, [[s3 + 1.2, 0.3, 30]]);
  const k = kf(t, 0, [[s3 + 4.0, 0.3, 132]]);
  const r = kf(t, 0, [[s3 + 6.6, 0.3, 30]]);
  // 반사 길: 스피커 → 천장 점 → 귀, 스피커 → 벽 점 → 귀가 차례로 그려진다
  const seg = (a: P, b: P, at: number) => {
    const p = tween(t, at, 0.3, 0, 1, 'power1.inOut');
    return p > 0 ? <path d={`M${a[0]} ${a[1]} L${a[0] + (b[0] - a[0]) * p} ${a[1] + (b[1] - a[1]) * p}`} stroke={GRY} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" /> : null;
  };
  const dot = (p: P, at: number) => (t < at ? null : <circle cx={p[0]} cy={p[1]} r={16 * (1 + 0.6 * bump(t, at, 0.35)) * pop(t, at)} fill={YEL} stroke={INK} strokeWidth={4} />);
  const R0 = s3 + 5.7;
  return (
    <g>
      <rect x={50} y={420} width={970} height={760} rx={28} fill="none" stroke={WALL} strokeWidth={8} />
      <Lbl x={640} y={472} text="천장" color={LBL} />
      <Lbl x={930} y={1070} text="벽" color={LBL} />
      <rect x={58} y={1080} width={392} height={92} rx={8} fill="#e4e7eb" />
      <Lbl x={70} y={1150} text="무대" color={LBL} anchor="start" />
      <DrumKit x={74} y={870} s={1.4} hit={hit} />
      <Amp x={310} y={938} s={1.08} hit={hit} />
      <rect x={461} y={424} width={8} height={48} fill={GRY} />
      <PA x={380} y={470} s={1.3} hit={hitAt(t - 0.15)} />
      <Lbl x={300} y={600} text="메인 스피커" anchor="end" />
      <Seated cx={720} cy={860} s={1.2} />
      <Lbl x={720} y={1112} text="앉은 사람" />
      <Lbl x={872} y={476} text="귀에 오는 소리" />
      <Meter x={840} y={492} w={64} h={240} segs={[[g, GRN], [k, INK], [r, GRY]]} />

      {/* 물결 */}
      {waves(t, {from: [480, 720], to: B_EAR_L, color: GRN, w: 11, size: 120, on: s3 + 0.6, travel: 0.9}, 'bs')}
      {waves(t, {from: [270, 960], to: [B_EAR_L[0], B_EAR_L[1] + 10], color: INK, w: 12, size: 130, on: s3 + 3.5, travel: 1.1}, 'br1')}
      {waves(t, {from: [440, 1000], to: [B_EAR_L[0], B_EAR_L[1] + 20], color: INK, w: 12, size: 100, on: s3 + 3.5, travel: 0.8, phase: 0.25}, 'br2')}
      {seg([548, 520], CEIL, R0)}
      {seg(CEIL, B_EAR_L, R0 + 0.3)}
      {seg([552, 660], WALLP, R0 + 0.6)}
      {seg(WALLP, B_EAR_R, R0 + 0.9)}
      {dot(CEIL, R0 + 0.3)}
      {dot(WALLP, R0 + 0.9)}
      {waves(t, {from: CEIL, to: B_EAR_L, color: GRY, dash: true, w: 8, size: 100, on: R0 + 0.6, travel: 0.7}, 'bf1')}
      {waves(t, {from: WALLP, to: B_EAR_R, color: GRY, dash: true, w: 8, size: 100, on: R0 + 1.2, travel: 0.6, phase: 0.2}, 'bf2')}

      <Tag x={560} y={640} text="스피커" bg="#0a7548" scale={life(t, s3 + 1.0, s3 + 3.5)} />
      <Tag x={330} y={810} text="생소리" scale={life(t, s3 + 3.9, s3 + 5.7)} />
      <Tag x={806} y={756} text="반사" scale={life(t, s3 + 6.7, S[3])} />
      {pointer(t, [
        [s3 + 0.6, [366, 456, 198, 274]],
        [s3 + 3.5, [60, 856, 384, 238]],
        [s3 + 5.7, null],
        [s3 + 7.2, [826, 478, 92, 268]],
      ])}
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
                <Line d={`M${x} 462 V${fy}`} t={t} amt={a} />
                <Line d={`M${x} ${fy} V1052`} t={t} amt={b} />
              </>
            ) : (
              <Line d={`M${x} 462 V1052`} t={t} amt={14} />
            )}
          </g>
        );
      })}
      <Line d="M152 1052 H520" t={t} amt={bus} />
      <Line d="M520 1052 H812 V1150" t={t} amt={bus} />
      <Line d="M616 1052 V862" t={t} amt={spk} />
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

      <PA x={556} y={680} s={0.95} hit={hitAt(t - 0.15)} />
      <Lbl x={692} y={1030} text="송출" />
      <Phone x={800} y={820} w={156} h={360} />
      <circle cx={846} cy={890} r={6} fill={RED} />
      <Lbl x={886} y={900} text="온라인" size={26} />
      <Meter x={854} y={918} w={48} h={226} segs={[[30 + 1.5 * hitAt(t), GRN]]} rim={phoneRed ? RED : undefined} />

      {/* 생소리: 현장 쪽에서 벽까지 오다 멈춘다 */}
      {t >= s4 + 3.2 && t < s5 ? (
        <>
          {waves(t, {from: [560, 470], to: [748, 560], color: INK, w: 12, size: 110, on: s4 + 3.0, travel: 0.9}, 'cr')}
          <path d="M752 500 V620" stroke={RED} strokeWidth={8 + 4 * hitAt(t - 0.05)} strokeLinecap="round" />
        </>
      ) : null}

      <Tag x={576} y={604} text="생소리" scale={life(t, s4 + 3.8, s4 + 7.0)} />
      <Tag x={540} y={1096} text="믹서 소리만" bg="#0a7548" scale={life(t, s4 + 4.2, s4 + 7.1)} />
      <Tag x={530} y={1096} text="송출: 온라인 방송·녹화" scale={life(t, s4 + 7.2, s5)} />
      <Tag x={540} y={1096} text="이미 큰 소리" scale={life(t, s5 + 0.6, s5 + 2.7)} />
      <Tag x={540} y={1096} text="메인에 적게" scale={life(t, s5 + 2.75, s5 + 4.4)} />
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
  const hpG = kf(t, 0, [[s6 + 3.7, 0.3, 30], [s7 + 3.6, 0.6, 110, 'power2.inOut'], [s7 + 4.6, 0.6, 194, 'power2.inOut']]) + (plugged ? 1.5 * hitAt(t) : 0);
  const hpRed = t >= s7 && t < s7 + 5.2;
  const hpGreen = t >= s7 + 5.2;
  const blink = Math.max(bump(t, s7 + 0.2, 0.3), bump(t, s7 + 0.6, 0.3), bump(t, s7 + 5.2, 0.3));
  const line = tween(t, s6 + 3.9, 0.4, 0, 1);
  const send = tween(t, s7 + 3.2, 0.3, 0, 1, 'power2.out');
  const main = tween(t, s7 + 5.9, 0.3, 0, 1, 'power2.out');
  const tilt = 8 * Math.sin((2 * Math.PI * (t - s7 - 0.5)) / 0.5) * (t >= s7 + 0.5 && t < s7 + 1.0 ? 1 : 0);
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

      <Line d="M420 990 H730" t={t} amt={12} />
      <Line d="M730 990 H1040" t={t} amt={post} />
      {hpOn ? <Line d="M770 990 V724" t={t} amt={plugged ? post : 0} draw={cable} /> : null}

      <MixerBody x={60} y={820} w={360} h={340} strips={[196, 4, 40, 846, 1080]} />
      <Lbl x={240} y={1136} text="방송실 믹서" color="#fff" size={32} />
      <Lbl x={378} y={968} text="송출" color="#fff" />
      <Tag x={730} y={1030} text="온라인으로" bg="#0a7548" />
      {main > 0 ? (
        <g transform={`translate(0 1086) scale(1 ${main}) translate(0 -1086)`}>
          <Lbl x={126} y={874} text="메인" color="#fff" />
          <Meter x={100} y={886} w={52} h={200} segs={[[118 + 2 * hitAt(t), GRN]]} />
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
          {waves(t, {from: [70, 540], to: [516, 586], color: INK, w: 12, size: 130, on: s6 + 0.3, travel: 1.0}, 'dr')}
          {waves(t, {from: [70, 700], to: [516, 640], color: GRY, dash: true, w: 9, size: 110, on: s6 + 0.3, travel: 1.0, phase: 0.25}, 'df')}
        </>
      ) : null}

      <Tag x={110} y={724} text="현장 소리도 같이" scale={life(t, s6 + 1.2, s6 + 2.9)} />
      <Tag x={430} y={770} text="드럼·기타 작다" bg={RED} scale={life(t, s7 + 0.4, s7 + 3.3)} />
      <Tag x={170} y={756} text="메인은 그대로" bg="#0a7548" scale={life(t, s7 + 6.1, s8)} />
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
