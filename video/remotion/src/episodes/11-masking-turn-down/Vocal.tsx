import React from 'react';
import {Singer3D, singerEar} from '../09-mic-grip/Singer3D';
import {RED, YELLOW} from './Art';

// 보컬(3D): 09편의 three.js 사람(Singer3D)을 이 편의 그림 자리에 놓는다.
// 세계 좌표는 09편 그대로(입 = (300, 700))이고, 화면 = o + k·세계로 옮긴다. 그림이 커지고 줄어들 때는 그 변환을 곱해 넘긴다
// (캔버스를 CSS로 키우면 흐려지므로, 캔버스는 그대로 두고 카메라 범위를 바꾼다).

export type Map = {ox: number; oy: number; k: number};
/** 그림(.pic)에 건 transform(화면 = a + m·p)을 그림 안 변환 뒤에 곱한다 */
export const chain = (a: [number, number], m: number, b: Map): Map => ({ox: a[0] + m * b.ox, oy: a[1] + m * b.oy, k: m * b.k});

// 판 안 그림 칸 전체(.view와 같다)
const BOX = {x: 30, y: 390, w: 1020, h: 900};

/* P1 무대: 전신, 09편 SVG 사람과 같은 자리·크기(translate(391 202) scale(0.5)). 바닥 y 960 = 세계 1516 */
export const P1_MAP: Map = {ox: 391, oy: 202, k: 0.5};
// 마이크는 스탠드에 꽂혀 있고(손은 내림) 머리가 입 앞에 온다. 꼬리가 무대·방송실 칸막이(x 664)를 넘지 않게 50°로 기울였다
export const P1_MIC = {head: [352, 762] as [number, number], deg: 50};
const along = (h: [number, number], deg: number, d: number): [number, number] => [h[0] + Math.cos((deg * Math.PI) / 180) * d, h[1] + Math.sin((deg * Math.PI) / 180) * d];
const toScreen = (m: Map, w: [number, number]): [number, number] => [m.ox + m.k * w[0], m.oy + m.k * w[1]];
export const P1_MICHEAD = toScreen(P1_MAP, P1_MIC.head);
/** 스탠드가 마이크를 무는 자리(머리에서 110) */
export const P1_CLAMP = toScreen(P1_MAP, along(P1_MIC.head, P1_MIC.deg, 110));
export const EAR1 = toScreen(P1_MAP, singerEar());

/* P2 귀: 머리를 옆얼굴 쪽으로 돌려(-20°) 화면 쪽 귀가 정면으로 보이게 하고, 귀를 1.6배로 키워 머리카락 위로 낸다(그대로는 머리카락에 덮였다). 귀가 (830, 700)에 오게 놓는다.
   판 오른쪽 칸(x 804~1050)에 옆얼굴이 들어가는 크기가 0.8배다(1.05배는 얼굴 앞이 판 밖으로 잘렸다) */
const P2_YAW = -20;
const P2_K = 0.8;
export const EAR2: [number, number] = [830, 700];
const ear2 = singerEar(P2_YAW);
export const P2_MAP: Map = {ox: EAR2[0] - P2_K * ear2[0], oy: EAR2[1] - P2_K * ear2[1], k: P2_K};
// 어깨 아래에서 자른다: 화면 y 940
const P2_FLOOR = (940 - P2_MAP.oy) / P2_K;

const common = {handS: 135, squeeze: 0, ventRed: false, ventFlash: 0, red: RED, yel: YELLOW, box: BOX, arm: 'down' as const};

export const VocalP1: React.FC<{t: number; map: Map}> = ({t, map}) => (
  <Singer3D t={t} head={P1_MIC.head} deg={P1_MIC.deg} map={map} floor={1530} legs earK={1.4} {...common} />
);

export const VocalP2: React.FC<{t: number; map: Map}> = ({t, map}) => (
  <Singer3D t={t} head={[0, 0]} deg={0} map={map} headYaw={P2_YAW} mic={false} floor={P2_FLOOR} earK={1.6} {...common} />
);
