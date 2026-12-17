import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Human, K as PK} from './People27';

// 27 본당: 26편 Church26.tsx의 복사본(26 · 10편 파일은 고치지 않는다). 27편에서 고친 것:
//  (a) 무대의 생드럼(10편 Drums)과 자리표시 드러머를 빼고, 같은 자리에 전자드럼 한 벌(EDrums: 패드 · 킥 패드와 페달 · 심벌 패드 · 거치대 · 모듈 · 모듈에서 무대 박스로 가는 선 두 줄)과
//      People27.tsx의 드러머(앉음, 스틱을 쥔 두 손)를 둔다. 움직이는 값(스틱 · 페달 · 손 · 모듈 손잡이)은 kit으로 받는다
//  (b) 방송실 믹서의 왼쪽 두 채널(드럼 L · R) 페이더 자리를 fader 값으로 받는다
// 아래는 26편 머리 주석 그대로. 26 본당: 10편 Church3D.tsx의 복사본(10편은 게시한 편이라 고치지 않는다). 고친 것 셋:
//  (1) crowd = false면 회중과 앞자리 청취자를 그리지 않는다(회중 없는 리허설)
//  (2) 마이크 머리(그물)가 노래하는 사람 쪽(-z)을 보게 돌렸다(10편은 관객 쪽을 보고 있어 사람이 마이크 뒤에 대고 노래하는 꼴이었다)
//  (4) 무대의 기타 치는 사람(자리표시 + 기타)을 뺐다. 리허설 무대를 가까이서 보면 다리가 떠 보였다
//  (3) 노래하는 사람을 자리표시(Person) 대신 People26.tsx의 Human(선 자세, 얼굴 · 입 · 마이크를 쥔 손)으로 그린다
// 아래는 10편 머리 주석 그대로:
// 10 본당: three.js로 코드에서 빚은 툰 셰이딩 3D(외부 모델·텍스처 파일 없음, 09-mic-grip/Singer3D.tsx와 같은 방식).
// 좌표는 미터: x 왼쪽(-) ~ 오른쪽(+), y 바닥 0에서 위로, z 앞벽 0에서 뒤로 25. 무대는 z 0~4.6, 장의자는 z 7~18, 방송실은 뒤 왼쪽.
// 카메라와 모든 값은 시각 t로만 정한다(useFrame·시계 없음). 판 위의 2D 그림(물결·막대)은 project()로 같은 카메라의 화면 자리를 받는다.
// 멀리 있는 회중·무대의 사람은 자리표시(Person)다. 크게 보이는 두 사람(앉아서 듣는 사람, 방송실 봉사자)은 People3D.tsx의 Human이다.

export type V3 = [number, number, number];
export type Cam = {pos: V3; at: V3; fov: number};
/** 3D가 그려지는 판(흰 판과 같은 자리, 1080×1920 좌표) */
export const VIEW = {x: 30, y: 390, w: 1020, h: 900};

const v = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);

/** 3D 점 → 판 위 화면 자리(1080×1920 좌표) */
export function project(cam: Cam, p: V3): [number, number] {
  const c = new THREE.PerspectiveCamera(cam.fov, VIEW.w / VIEW.h, 0.05, 200);
  c.position.copy(v(cam.pos));
  c.lookAt(v(cam.at));
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  const q = v(p).project(c);
  return [VIEW.x + ((q.x + 1) / 2) * VIEW.w, VIEW.y + ((1 - q.y) / 2) * VIEW.h];
}

// ---- 재질: 3단 툰 그늘과 먹색 외곽선(뒷면을 조금 크게 그리는 껍데기) ----
const GRAD = (() => {
  const d = new Uint8Array([150, 215, 255]);
  const tex = new THREE.DataTexture(d, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
})();
const toonCache = new Map<string, THREE.Material>();
function toon(color: string, side: THREE.Side = THREE.FrontSide) {
  const key = color + side;
  let m = toonCache.get(key);
  if (!m) {
    m = new THREE.MeshToonMaterial({color, gradientMap: GRAD, side});
    toonCache.set(key, m);
  }
  return m;
}
const flatCache = new Map<string, THREE.Material>();
function flat(color: string, side: THREE.Side = THREE.FrontSide) {
  const key = color + side;
  let m = flatCache.get(key);
  if (!m) {
    m = new THREE.MeshBasicMaterial({color, side});
    flatCache.set(key, m);
  }
  return m;
}
const HULL = new THREE.MeshBasicMaterial({color: '#15171a', side: THREE.BackSide});

// 단위 도형: 모두 한 변(지름·높이) 1. 크기는 scale로 준다
const BOX = new THREE.BoxGeometry(1, 1, 1);
const SPH = new THREE.SphereGeometry(0.5, 32, 20);
const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 36);
const CAP = (() => {
  const g = new THREE.CapsuleGeometry(0.5, 1, 8, 24);
  g.scale(1, 0.5, 1);
  return g;
})();
const PLANE = new THREE.PlaneGeometry(1, 1);

type SolidProps = {g: THREE.BufferGeometry; p?: V3; r?: V3; s: V3; c: string; w?: number; basic?: boolean};
/** 도형 하나 + 외곽선. w는 외곽선 굵기(미터) */
const Solid: React.FC<SolidProps> = ({g, p = [0, 0, 0], r = [0, 0, 0], s, c, w = 0.02, basic}) => (
  <group position={p} rotation={r}>
    <mesh geometry={g} scale={s} material={basic ? flat(c) : toon(c)} />
    {w > 0 ? <mesh geometry={g} scale={[s[0] + 2 * w, s[1] + 2 * w, s[2] + 2 * w]} material={HULL} /> : null}
  </group>
);

// ---- 색(회백·먹 위주, 나무는 옅은 회갈색. 불빛은 초록 하나) ----
const C = {
  wall: '#f3f0ea',
  wall2: '#e9e4db',
  ceil: '#efebe4',
  beam: '#cdbfab',
  wains: '#d6c7b2',
  floor: '#e4ddd2',
  aisle: '#c4c7cb',
  stage: '#ddd0bb',
  stageFace: '#c7b79f',
  pew: '#cdb89d',
  pewEnd: '#b9a185',
  pane: '#fdfdfb',
  frame: '#bdb4a7',
  cross: '#b49b7d',
  ink: '#25282d',
  ink2: '#3a3f46',
  grille: '#4b5058',
  metal: '#c9ced4',
  shell: '#dfe3e8',
  head: '#f6f3ec',
  brass: '#d9c48e',
  green: '#14c476',
};
const SKIN = '#f5c9ad';
const HAIRS = ['#2b2420', '#3d322b', '#1f1c1a', '#6f6a64', '#4b3f38'];
const SHIRTS = ['#e4e8ec', '#c9cfd6', '#3a3f46', '#f1ede4', '#8d959f', '#dcd5c8', '#5a6068', '#ece6da'];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---- 방 ----
const RW = 6.6; // 반폭
const RD = 25; // 깊이
const WH = 6.4; // 옆벽 높이
const RH = 9.0; // 용마루 높이

function gableShape() {
  const s = new THREE.Shape();
  s.moveTo(-RW, 0);
  s.lineTo(RW, 0);
  s.lineTo(RW, WH);
  s.lineTo(0, RH);
  s.lineTo(-RW, WH);
  s.closePath();
  return new THREE.ShapeGeometry(s);
}
function archShape(w: number, h: number) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h - w / 2);
  s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false);
  s.closePath();
  return new THREE.ShapeGeometry(s, 24);
}
const GABLE = gableShape();
const ARCH = archShape(1.3, 3.0);
const ARCH_FR = archShape(1.5, 3.15);

const SLOPE = Math.atan2(RH - WH, RW);
const SLOPE_L = Math.hypot(RW, RH - WH);

const Room: React.FC = () => (
  <group>
    {/* 바닥과 가운데 통로 */}
    <mesh geometry={PLANE} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, RD / 2]} scale={[2 * RW, RD, 1]} material={toon(C.floor)} />
    <mesh geometry={PLANE} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 13]} scale={[1.7, 17, 1]} material={toon(C.aisle)} />
    {/* 앞벽(박공), 뒷벽 */}
    <mesh geometry={GABLE} material={toon(C.wall, THREE.DoubleSide)} />
    <mesh geometry={GABLE} position={[0, 0, RD]} material={toon(C.wall, THREE.DoubleSide)} />
    {/* 옆벽 */}
    {[-1, 1].map((sd) => (
      <group key={sd}>
        <mesh geometry={PLANE} rotation={[0, -sd * (Math.PI / 2), 0]} position={[sd * RW, WH / 2, RD / 2]} scale={[RD, WH, 1]} material={toon(C.wall2, THREE.DoubleSide)} />
        {/* 징두리 판(나무)과 윗단 */}
        <mesh geometry={PLANE} rotation={[0, -sd * (Math.PI / 2), 0]} position={[sd * (RW - 0.01), 0.55, RD / 2]} scale={[RD, 1.1, 1]} material={toon(C.wains, THREE.DoubleSide)} />
        <Solid g={BOX} p={[sd * (RW - 0.04), 1.12, RD / 2]} s={[0.08, 0.06, RD]} c={C.pewEnd} w={0.012} />
        {/* 아치 창 */}
        {[6.5, 10.5, 14.5, 18.5].map((z) => (
          <group key={z} position={[sd * (RW - 0.02), 2.0, z]} rotation={[0, -sd * (Math.PI / 2), 0]}>
            <mesh geometry={ARCH_FR} material={flat(C.frame, THREE.DoubleSide)} />
            <mesh geometry={ARCH} position={[0, 0.07, 0.01 * 1]} material={flat(C.pane, THREE.DoubleSide)} />
            <mesh geometry={ARCH} position={[0, 0.07, -0.01]} material={flat(C.pane, THREE.DoubleSide)} />
            <mesh geometry={PLANE} position={[0, 1.55, 0.02]} scale={[0.05, 3.0, 1]} material={flat(C.frame, THREE.DoubleSide)} />
            <mesh geometry={PLANE} position={[0, 1.4, 0.02]} scale={[1.3, 0.05, 1]} material={flat(C.frame, THREE.DoubleSide)} />
          </group>
        ))}
        {/* 박공 천장 */}
        <group position={[(sd * RW) / 2, (WH + RH) / 2, RD / 2]} rotation={[0, 0, -sd * SLOPE]}>
          <mesh geometry={PLANE} rotation={[-Math.PI / 2, 0, 0]} scale={[SLOPE_L, RD, 1]} material={toon(C.ceil, THREE.DoubleSide)} />
        </group>
        {/* 서까래(보) */}
        {[1.5, 4.5, 7.5, 10.5, 13.5, 16.5, 19.5, 22.5].map((z) => (
          <Solid key={z} g={BOX} p={[(sd * RW) / 2, (WH + RH) / 2 - 0.16, z]} r={[0, 0, -sd * SLOPE]} s={[SLOPE_L, 0.26, 0.2]} c={C.beam} w={0.02} />
        ))}
      </group>
    ))}
    <Solid g={BOX} p={[0, RH - 0.2, RD / 2]} s={[0.26, 0.26, RD]} c={C.beam} w={0.02} />
    {/* 앞벽 가운데 판과 소박한 나무 십자가 하나 */}
    <Solid g={BOX} p={[0, 4.0, 0.04]} s={[4.4, 4.6, 0.06]} c={C.wains} w={0.02} />
    <Solid g={BOX} p={[0, 4.2, 0.1]} s={[0.16, 2.4, 0.08]} c={C.cross} w={0.018} />
    <Solid g={BOX} p={[0, 4.75, 0.1]} s={[1.2, 0.16, 0.08]} c={C.cross} w={0.018} />
  </group>
);

// ---- 무대 ----
export const STAGE_Y = 0.7;
const Stage: React.FC = () => (
  <group>
    <Solid g={BOX} p={[0, STAGE_Y / 2, 2.3]} s={[2 * RW - 0.02, STAGE_Y, 4.6]} c={C.stage} w={0.02} />
    <mesh geometry={PLANE} position={[0, STAGE_Y / 2, 4.611]} scale={[2 * RW - 0.02, STAGE_Y, 1]} material={toon(C.stageFace)} />
    <Solid g={BOX} p={[0, 0.17, 4.85]} s={[3.2, 0.34, 0.5]} c={C.stage} w={0.02} />
  </group>
);

/** 전자드럼 세트(가운데 바닥 x, z). 관객 쪽(+z)을 본다. 드러머는 z −0.62에 앉는다 */
export const DRUM: V3 = [-3.2, STAGE_Y, 2.0];
const at = (dx: number, y: number, dz: number): V3 => [DRUM[0] + dx, DRUM[1] + y, DRUM[2] + dz];
/** 드러머 머리 가운데 */
export const DRUMMER_HEAD: V3 = at(0, 1.04, -0.62);
/** 본당 좌표 → 드러머 몸 좌표(mm). 드러머는 +z를 본다: 몸 x = 세계 +z, 몸 z(오른쪽) = 세계 −x */
export const toBody = (w: V3): [number, number, number] => [(w[2] - DRUMMER_HEAD[2]) / PK, (w[1] - DRUMMER_HEAD[1]) / PK, -(w[0] - DRUMMER_HEAD[0]) / PK];
const PAD_RIM = '#2b2e33';
const PAD_HEAD = '#6b717a';
const RUBBER = '#33373d';
// 패드 자리(윗면 가운데)와 반지름 · 기울기(드러머 쪽으로)
export const SNARE: V3 = at(0.22, 0.66, -0.24);
const FLOOR_TOM: V3 = at(-0.52, 0.64, -0.08);
const PADS: {p: V3; r: number; tilt: number}[] = [
  {p: SNARE, r: 0.16, tilt: -0.22},
  {p: at(0.17, 0.88, 0.02), r: 0.12, tilt: -0.5},
  {p: at(-0.15, 0.88, 0.02), r: 0.12, tilt: -0.5},
  {p: FLOOR_TOM, r: 0.15, tilt: -0.25},
];
const CYMS: {p: V3; r: number; tilt: number; roll: number}[] = [
  {p: at(0.6, 0.93, -0.18), r: 0.15, tilt: -0.12, roll: 0}, // 하이햇 패드
  {p: at(0.66, 1.3, 0.0), r: 0.2, tilt: -0.32, roll: -0.25}, // 크래시
  {p: at(-0.78, 1.18, 0.16), r: 0.22, tilt: -0.28, roll: 0.25}, // 라이드
];
/** 모듈: 드러머 오른쪽 앞(라이드 · 플로어 탐 패드 위). 앞면이 드러머 쪽 위를 보게, 드러머 쪽(+x · −z)으로 돌렸다 */
export const MODULE: V3 = at(-0.37, 1.0, -0.3);
const MOD_YAW = Math.PI - 0.85;
const MOD_TILT = -0.8;
const MOD_W = 0.3;
const MOD_H = 0.19;
const MOD_D = 0.06;
const modPt = (x: number, y: number, z: number): V3 => {
  const q = new THREE.Vector3(x, y, z).applyAxisAngle(new THREE.Vector3(1, 0, 0), MOD_TILT).applyAxisAngle(new THREE.Vector3(0, 1, 0), MOD_YAW);
  return [MODULE[0] + q.x, MODULE[1] + q.y, MODULE[2] + q.z];
};
/** 모듈 앞면 가운데 · 돌리는 손잡이(앞면 오른쪽 위) · 앞면 법선 */
export const MOD_FACE: V3 = modPt(0, 0, MOD_D / 2);
export const MOD_KNOB: V3 = modPt(0.085, 0.035, MOD_D / 2 + 0.012);
export const MOD_N: V3 = (() => {
  const a = modPt(0, 0, 1);
  return [a[0] - MODULE[0], a[1] - MODULE[1], a[2] - MODULE[2]];
})();
/** 무대 박스(선 두 줄이 들어가는 곳) */
export const STAGEBOX: V3 = at(-0.95, 0, 0.75);

export type Kit = {
  /** 왼손 스틱: 0 = 들어 올림, 1 = 스네어 패드에 닿음 */
  hit: number;
  /** 킥 페달: 0 = 쉼, 1 = 밟음 */
  kick: number;
  /** 오른손: 0 = 스틱을 쥐고 쉼, 1 = 모듈 손잡이를 쥠(스틱 없음) */
  reach: number;
  /** 모듈 손잡이 각도(라디안) */
  knob: number;
};
export const KIT0: Kit = {hit: 0.85, kick: 0, reach: 0, knob: -0.8};

const tube = (pts: V3[], r: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v)), 40, r, 8, false);
const CABLES = [0, 1].map((i) => {
  const o = i * 0.03;
  const b = modPt(-0.06 + o, -MOD_H / 2, -0.01);
  return tube([b, [b[0] + 0.02, b[1] - 0.25, b[2] + 0.04], [DRUM[0] - 0.5 + o, STAGE_Y + 0.02, DRUM[2] + 0.1], [STAGEBOX[0] + 0.05 + o, STAGE_Y + 0.02, STAGEBOX[2] - 0.12], [STAGEBOX[0] + 0.04 + o, STAGE_Y + 0.08, STAGEBOX[2] - 0.06]], 0.011);
});
const CAB_MAT = new THREE.MeshToonMaterial({color: '#25282d', gradientMap: GRAD});

const Pad: React.FC<{p: V3; r: number; tilt: number}> = ({p, r, tilt}) => (
  <group position={p} rotation={[tilt, 0, 0]}>
    <Solid g={CYL} p={[0, -0.025, 0]} s={[2 * r + 0.03, 0.05, 2 * r + 0.03]} c={PAD_RIM} w={0.012} />
    <mesh geometry={CYL} position={[0, 0.002, 0]} scale={[2 * r, 0.008, 2 * r]} material={toon(PAD_HEAD)} />
  </group>
);
const Cym: React.FC<{p: V3; r: number; tilt: number; roll: number}> = ({p, r, tilt, roll}) => (
  <group position={p} rotation={[tilt, 0, roll]}>
    <Solid g={CYL} s={[2 * r, 0.014, 2 * r]} c={RUBBER} w={0.01} />
    <Solid g={SPH} p={[0, 0.008, 0]} s={[0.07, 0.035, 0.07]} c={RUBBER} w={0.008} />
  </group>
);
const Pole: React.FC<{a: V3; b: V3; r?: number}> = ({a, b, r = 0.014}) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <group position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q}>
      <mesh geometry={CYL} scale={[2 * r, d.length(), 2 * r]} material={toon(C.metal)} />
      <mesh geometry={CYL} scale={[2 * r + 0.01, d.length(), 2 * r + 0.01]} material={HULL} />
    </group>
  );
};
const floorY = STAGE_Y + 0.005;
/** 움직이지 않는 것: 거치대 · 패드 · 심벌 패드 · 킥 패드 몸통 · 의자 · 선 · 무대 박스 */
const KitStatic: React.FC = () => (
  <group>
    {/* 거치대: 기둥 둘 + 가로대 + 옆 팔 */}
    {[-0.55, 0.55].map((dx) => (
      <group key={dx}>
        <Pole a={at(dx, 0, 0.08)} b={at(dx, 0.95, 0.08)} r={0.018} />
        <Pole a={at(dx - 0.12, 0.01, 0.2)} b={at(dx, 0.12, 0.08)} />
        <Pole a={at(dx + 0.12, 0.01, 0.2)} b={at(dx, 0.12, 0.08)} />
        <Pole a={at(dx, 0.85, 0.08)} b={at(dx, 0.85, -0.28)} />
      </group>
    ))}
    <Pole a={at(-0.55, 0.85, 0.08)} b={at(0.55, 0.85, 0.08)} r={0.018} />
    {PADS.map((d, i) => (
      <group key={i}>
        <Pad {...d} />
        <Pole a={[d.p[0], d.p[1] - 0.04, d.p[2]]} b={i === 0 || i === 3 ? [d.p[0], floorY, d.p[2]] : [d.p[0], DRUM[1] + 0.85, DRUM[2] + 0.08]} r={0.011} />
      </group>
    ))}
    {CYMS.map((d, i) => (
      <group key={i}>
        <Cym {...d} />
        <Pole a={[d.p[0], d.p[1] - 0.02, d.p[2]]} b={[d.p[0], floorY, d.p[2]]} r={0.011} />
        {[0, 2.1, 4.2].map((a) => (
          <Pole key={a} a={[d.p[0], STAGE_Y + 0.18, d.p[2]]} b={[d.p[0] + 0.16 * Math.sin(a), floorY, d.p[2] + 0.16 * Math.cos(a)]} r={0.008} />
        ))}
      </group>
    ))}
    {/* 하이햇 페달 */}
    <Solid g={BOX} p={at(0.55, 0.03, -0.42)} r={[0.12, 0, 0]} s={[0.1, 0.025, 0.28]} c={PAD_RIM} w={0.008} />
    {/* 킥 패드 몸통(작은 탑) + 앞쪽 망 */}
    <Solid g={BOX} p={at(-0.05, 0.16, 0.06)} s={[0.24, 0.32, 0.12]} c={PAD_RIM} w={0.014} />
    <mesh geometry={new THREE.CircleGeometry(0.09, 32)} position={at(-0.05, 0.2, -0.002)} rotation={[0, Math.PI, 0]} material={toon(PAD_HEAD)} />
    {/* 모듈 팔 */}
    <Pole a={at(-0.55, 0.85, -0.1)} b={[MODULE[0], MODULE[1] - 0.06, MODULE[2]]} r={0.012} />
    {/* 의자 */}
    <Solid g={CYL} p={[DRUMMER_HEAD[0], STAGE_Y + 0.38, DRUMMER_HEAD[2] - 0.03]} s={[0.36, 0.08, 0.36]} c={RUBBER} w={0.012} />
    <Pole a={[DRUMMER_HEAD[0], STAGE_Y + 0.02, DRUMMER_HEAD[2] - 0.03]} b={[DRUMMER_HEAD[0], STAGE_Y + 0.34, DRUMMER_HEAD[2] - 0.03]} r={0.02} />
    {/* 모듈에서 무대 박스로 가는 선 두 줄(메인 출력 L · R) */}
    {CABLES.map((g, i) => (
      <mesh key={i} geometry={g} material={CAB_MAT} />
    ))}
    <Solid g={BOX} p={[STAGEBOX[0], STAGE_Y + 0.07, STAGEBOX[2]]} s={[0.26, 0.14, 0.18]} c={C.ink} w={0.012} />
    {[-0.05, 0.05].map((dx) => (
      <mesh key={dx} geometry={new THREE.CircleGeometry(0.018, 16)} position={[STAGEBOX[0] + dx, STAGE_Y + 0.08, STAGEBOX[2] - 0.091]} rotation={[0, Math.PI, 0]} material={flat('#9aa0a8')} />
    ))}
  </group>
);
/** 모듈 몸통(앞면: 작은 화면 칸 · 손잡이 · 단추. 글자 · 로고 · 실제 화면 없음) */
const Module: React.FC<{knob: number}> = ({knob}) => (
  <group position={MODULE} rotation={[0, MOD_YAW, 0]}>
    <group rotation={[MOD_TILT, 0, 0]}>
      <Solid g={BOX} s={[MOD_W, MOD_H, MOD_D]} c="#2f343a" w={0.01} />
      <mesh geometry={PLANE} position={[-0.055, 0.035, MOD_D / 2 + 0.001]} scale={[0.13, 0.065, 1]} material={flat('#121416')} />
      <mesh geometry={PLANE} position={[-0.055, 0.035, MOD_D / 2 + 0.002]} scale={[0.115, 0.05, 1]} material={flat('#2c4152')} />
      {[-0.1, -0.06, -0.02, 0.02].map((x) => (
        <mesh key={x} geometry={PLANE} position={[x, -0.05, MOD_D / 2 + 0.001]} scale={[0.024, 0.016, 1]} material={flat('#8d959f')} />
      ))}
      {[0.065, 0.105].map((x) => (
        <Solid key={x} g={CYL} p={[x, -0.045, MOD_D / 2 + 0.006]} r={[Math.PI / 2, 0, 0]} s={[0.022, 0.012, 0.022]} c="#c9ced4" w={0.004} />
      ))}
      {/* 돌리는 손잡이(크게) + 눈금 표시 */}
      <group position={[0.085, 0.035, MOD_D / 2 + 0.01]} rotation={[0, 0, -knob]}>
        <Solid g={CYL} r={[Math.PI / 2, 0, 0]} s={[0.05, 0.02, 0.05]} c="#c9ced4" w={0.005} />
        <mesh geometry={PLANE} position={[0, 0.013, 0.011]} scale={[0.005, 0.02, 1]} material={flat('#15171a')} />
      </group>
      <mesh geometry={new THREE.CircleGeometry(0.006, 12)} position={[0.12, 0.075, MOD_D / 2 + 0.001]} material={flat(C.green)} />
    </group>
  </group>
);
/** 킥 페달(밟으면 발판이 내려가고 비터가 킥 패드로 간다) */
const Pedal: React.FC<{kick: number}> = ({kick}) => (
  <group>
    <Solid g={BOX} p={at(-0.07, 0.03, -0.2)} r={[0.16 - 0.1 * kick, 0, 0]} s={[0.1, 0.025, 0.3]} c={PAD_RIM} w={0.008} />
    <group position={at(-0.05, 0.08, -0.06)} rotation={[-0.5 + 0.55 * kick, 0, 0]}>
      <Pole a={[0, 0, 0]} b={[0, 0.2, 0]} r={0.008} />
      <Solid g={SPH} p={[0, 0.2, 0]} s={[0.05, 0.05, 0.05]} c="#e9ecef" w={0.006} />
    </group>
  </group>
);
const lerpV = (a: [number, number, number], b: [number, number, number], u: number): [number, number, number] => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const nrm = (a: [number, number, number]): [number, number, number] => {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
};
/** 드러머: 왼손 스틱으로 스네어 패드를 치고, 오른손은 스틱을 쥐고 쉬다가 모듈 손잡이로 간다 */
const Drummer: React.FC<{kit: Kit}> = ({kit}) => {
  // 스틱 방향은 카메라(관객 쪽 왼편 위)와 거의 직각이 되게 앞 · 오른쪽으로 눕혔다(카메라 쪽을 보면 스틱이 점으로 줄어 안 보인다)
  const tip = toBody([SNARE[0], SNARE[1] + 0.02, SNARE[2]]);
  const dDown = nrm([0.6, -0.45, 0.66]);
  const dUp = nrm([0.7, 0.3, 0.65]);
  const dL = nrm(lerpV(dUp, dDown, kit.hit));
  const lHand: [number, number, number] = [tip[0] - dDown[0] * 330, tip[1] - dDown[1] * 330 + 60 * (1 - kit.hit), tip[2] - dDown[2] * 330];
  // 오른손: 쉬는 자리(스틱 끝이 플로어 탐 패드 위) → 손잡이 앞(앞면 법선 방향으로 4.5 cm 떨어진 곳)
  const kn = toBody([MOD_KNOB[0] + MOD_N[0] * 0.045, MOD_KNOB[1] + MOD_N[1] * 0.045, MOD_KNOB[2] + MOD_N[2] * 0.045]);
  const rDir = nrm([0.55, -0.3, 0.78]);
  const ft = toBody([FLOOR_TOM[0], FLOOR_TOM[1] + 0.03, FLOOR_TOM[2]]);
  const rest: [number, number, number] = [ft[0] - rDir[0] * 330, ft[1] - rDir[1] * 330, ft[2] - rDir[2] * 330];
  const tw = kit.reach >= 1 ? Math.sin(kit.knob * 3) * 8 : 0; // 손잡이를 돌리는 동안 손이 조금 흔들린다
  const rHand = lerpV(rest, [kn[0] + tw, kn[1], kn[2] - tw], kit.reach);
  const rStick = kit.reach < 0.5 ? rDir : null;
  return <Human p={DRUMMER_HEAD} yaw={Math.PI} shirt="#3a3f46" shirt2="#2b2f35" hair="#1f1c1a" pose="drum" hands={[rHand, lHand]} sticks={[rStick, dL]} />;
};
/** 기타 앰프(바닥 가운데) */
export const AMP: V3 = [-1.2, STAGE_Y, 2.7];
const Amp: React.FC = () => (
  <group position={AMP}>
    <Solid g={BOX} p={[0, 0.3, 0]} s={[0.66, 0.6, 0.32]} c={C.ink} w={0.016} />
    <mesh geometry={PLANE} position={[0, 0.25, 0.165]} scale={[0.56, 0.4, 1]} material={toon(C.grille)} />
    <mesh geometry={PLANE} position={[0, 0.52, 0.165]} scale={[0.56, 0.08, 1]} material={toon(C.metal)} />
    <mesh geometry={new THREE.CircleGeometry(0.018, 16)} position={[0.22, 0.52, 0.17]} material={flat(C.green)} />
  </group>
);

/** 보컬 마이크 스탠드(바닥 가운데) */
export const MIC: V3 = [1.5, STAGE_Y, 3.4];
/** 마이크 그물 가운데(노래하는 사람 쪽) */
export const MIC_HEAD: V3 = [MIC[0], STAGE_Y + 1.55, MIC[2] - 0.14];
/** 노래하는 사람 머리 가운데: 입이 그물에서 3 cm쯤 */
export const SINGER_HEAD: V3 = [MIC[0], STAGE_Y + 1.6, MIC[2] - 0.31];
/** 무대 앞 쐐기(바닥 모니터) 윗면 가운데 */
export const WEDGE: V3 = [1.5, STAGE_Y + 0.2, 4.15];
const MicStand: React.FC = () => (
  <group position={MIC}>
    <Solid g={CYL} p={[0, 0.015, 0]} s={[0.3, 0.03, 0.3]} c={C.ink} w={0.01} />
    <Solid g={CYL} p={[0, 0.75, 0]} s={[0.025, 1.5, 0.025]} c={C.ink} w={0.008} />
    <Solid g={CAP} p={[0, 1.52, -0.06]} r={[-1.1, 0, 0]} s={[0.05, 0.18, 0.05]} c={C.ink2} w={0.01} />
    <Solid g={SPH} p={[0, 1.55, -0.14]} s={[0.065, 0.065, 0.065]} c={C.metal} w={0.01} />
  </group>
);

/** 바닥 모니터(쐐기) */
const Wedge: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Solid g={BOX} p={[0, 0.16, 0]} r={[-0.55, 0, 0]} s={[0.55, 0.3, 0.38]} c={C.ink} w={0.014} />
  </group>
);

/** 메인 스피커(매달린 상자). 가운데 자리를 돌려 준다 */
export const SPK_L: V3 = [-4.0, 4.3, 4.7];
export const SPK_R: V3 = [4.0, 4.3, 4.7];
const Speaker: React.FC<{p: V3; sd: number}> = ({p, sd}) => (
  <group position={p} rotation={[0, -sd * 0.42, 0]}>
   <group rotation={[0.2, 0, 0]}>
    <Solid g={BOX} s={[0.62, 0.95, 0.5]} c={C.ink} w={0.02} />
    <mesh geometry={PLANE} position={[0, 0, 0.252]} scale={[0.54, 0.87, 1]} material={toon(C.grille)} />
    <mesh geometry={new THREE.CircleGeometry(0.2, 32)} position={[0, -0.16, 0.256]} material={toon(C.ink2)} />
    <mesh geometry={new THREE.CircleGeometry(0.08, 24)} position={[0, 0.28, 0.256]} material={toon(C.ink2)} />
    {/* 매단 줄 */}
    <Solid g={CYL} p={[-0.22, 1.25, 0]} s={[0.018, 1.6, 0.018]} c={C.ink} w={0} />
    <Solid g={CYL} p={[0.22, 1.25, 0]} s={[0.018, 1.6, 0.018]} c={C.ink} w={0} />
   </group>
  </group>
);

// ---- 사람(자리표시) ----
type PersonProps = {p: V3; face: 1 | -1; shirt: string; hair: string; stand?: boolean; w?: number; bald?: number};
/** face 1 = 무대 쪽(-z)을 봄(뒤통수가 보인다), -1 = 관객 쪽을 봄. p는 발(앉으면 엉덩이 아래 바닥) 자리 */
export const HEAD_Y = 1.2; // 앉은 사람 머리 가운데 높이
export const Person: React.FC<PersonProps> = ({p, face, shirt, hair, stand, w = 0.016}) => {
  const lift = stand ? 0.42 : 0;
  return (
    <group position={p} rotation={[0, face > 0 ? 0 : Math.PI, 0]}>
      {stand ? (
        <>
          <Solid g={CAP} p={[-0.1, 0.42, 0]} s={[0.15, 0.86, 0.15]} c={C.ink2} w={w} />
          <Solid g={CAP} p={[0.1, 0.42, 0]} s={[0.15, 0.86, 0.15]} c={C.ink2} w={w} />
        </>
      ) : null}
      {/* 몸통·팔 */}
      <Solid g={CAP} p={[0, 0.8 + lift, 0.02]} r={[stand ? 0 : 0.08, 0, 0]} s={[0.44, 0.62, 0.26]} c={shirt} w={w} />
      <Solid g={CAP} p={[-0.23, 0.8 + lift, 0.0]} r={[stand ? 0.15 : -0.25, 0, 0.05]} s={[0.11, 0.5, 0.11]} c={shirt} w={w} />
      <Solid g={CAP} p={[0.23, 0.8 + lift, 0.0]} r={[stand ? 0.15 : -0.25, 0, -0.05]} s={[0.11, 0.5, 0.11]} c={shirt} w={w} />
      {/* 목·머리·귀·머리카락 */}
      <Solid g={CYL} p={[0, 1.07 + lift, 0.02]} s={[0.1, 0.12, 0.1]} c={SKIN} w={0} />
      <Solid g={SPH} p={[0, HEAD_Y + lift, 0]} s={[0.2, 0.24, 0.22]} c={SKIN} w={w} />
      <Solid g={SPH} p={[-0.1, HEAD_Y - 0.01 + lift, 0.01]} s={[0.04, 0.07, 0.05]} c={SKIN} w={w * 0.7} />
      <Solid g={SPH} p={[0.1, HEAD_Y - 0.01 + lift, 0.01]} s={[0.04, 0.07, 0.05]} c={SKIN} w={w * 0.7} />
      <Solid g={SPH} p={[0, HEAD_Y + 0.035 + lift, 0.018]} s={[0.215, 0.215, 0.215]} c={hair} w={0} />
    </group>
  );
};

/** 기타(서 있는 사람 앞에 비스듬히 멘다). p는 그 사람의 발 자리, 사람은 관객 쪽(+z)을 본다 */
const Guitar: React.FC<{p: V3}> = ({p}) => (
  <group position={[p[0], p[1] + 1.12, p[2] + 0.17]} rotation={[0, 0, 0.55]}>
    <Solid g={SPH} p={[0, -0.12, 0]} s={[0.36, 0.3, 0.09]} c={C.cross} w={0.012} />
    <Solid g={SPH} p={[0, 0.08, 0]} s={[0.27, 0.22, 0.09]} c={C.cross} w={0.012} />
    <Solid g={CYL} p={[0, -0.06, 0.046]} r={[Math.PI / 2, 0, 0]} s={[0.07, 0.01, 0.07]} c={C.ink} w={0} />
    <Solid g={BOX} p={[0, 0.42, 0.0]} s={[0.05, 0.55, 0.03]} c={C.ink2} w={0.01} />
    <Solid g={BOX} p={[0, 0.74, 0.0]} s={[0.08, 0.13, 0.03]} c={C.ink2} w={0.01} />
  </group>
);

/** 들으러 앉은 사람(카메라 앞): 오른쪽 장의자 통로 쪽 첫 자리 */
export const LISTENER: V3 = [1.45, 0, 11.0];
export const EAR_L: V3 = [LISTENER[0] - 0.09, HEAD_Y - 0.01, LISTENER[2]];
export const EAR_R: V3 = [LISTENER[0] + 0.09, HEAD_Y - 0.01, LISTENER[2]];

// 장의자 줄: z 7~18, 왼쪽·오른쪽 두 덩이(가운데 통로 x -0.85~0.85)
const ROWS = Array.from({length: 12}, (_, i) => 7 + i);
const BLOCKS: [number, number][] = [
  [-6.1, -0.95],
  [0.95, 6.1],
];
const Pew: React.FC<{x0: number; x1: number; z: number}> = ({x0, x1, z}) => {
  const L = x1 - x0;
  const cx = (x0 + x1) / 2;
  return (
    <group>
      <Solid g={BOX} p={[cx, 0.45, z]} s={[L, 0.07, 0.44]} c={C.pew} w={0.015} />
      <Solid g={BOX} p={[cx, 0.78, z + 0.26]} r={[-0.12, 0, 0]} s={[L, 0.52, 0.05]} c={C.pew} w={0.015} />
      <Solid g={BOX} p={[x0 + 0.03, 0.47, z + 0.05]} s={[0.06, 0.94, 0.56]} c={C.pewEnd} w={0.015} />
      <Solid g={BOX} p={[x1 - 0.03, 0.47, z + 0.05]} s={[0.06, 0.94, 0.56]} c={C.pewEnd} w={0.015} />
    </group>
  );
};

// 회중: 줄마다 자리 9칸 중 일부. 들으러 앉은 사람의 시선(앞 두 줄의 통로 쪽)과 그 옆·뒤 자리는 비운다
type Seat = {p: V3; shirt: string; hair: string};
const CROWD: Seat[] = (() => {
  const out: Seat[] = [];
  let k = 0;
  for (const z of ROWS) {
    for (const [x0, x1] of BLOCKS) {
      const n = 8;
      for (let i = 0; i < n; i++) {
        k++;
        const x = x0 + 0.45 + ((x1 - x0 - 0.9) * i) / (n - 1);
        const right = x > 0;
        if (right && z >= 10 && z <= 12 && x < 3.0) continue; // 시선과 자기 줄·뒷줄
        if (rnd(k) < 0.5) continue;
        const jx = (rnd(k * 3.1) - 0.5) * 0.12;
        out.push({p: [x + jx, 0, z + 0.02], shirt: SHIRTS[Math.floor(rnd(k * 7.3) * SHIRTS.length)], hair: HAIRS[Math.floor(rnd(k * 5.7) * HAIRS.length)]});
      }
    }
  }
  return out;
})();

// ---- 방송실(뒤 왼쪽) ----
export const BOOTH: V3 = [-3.9, 0, 19.9];
export const DESK_Y = 0.76;
const MIX_TILT = 0.14;
/** 드럼 L · R 두 채널(믹서 맨 왼쪽 둘) 페이더 홈 가운데 */
export const DRUM_FADERS: V3 = [BOOTH[0] - 0.5625, DESK_Y + 0.12, BOOTH[2] + 0.13];
/** 드럼 L · R 두 페이더 손잡이 사이 가운데(페이더 값 f, Mixer3D와 같은 식) */
export const drumCaps = (f: number): V3 => {
  const y = 0.093;
  const z = 0.22 - f * 0.18;
  return [BOOTH[0] - 0.5625, DESK_Y + 0.02 + y * Math.cos(MIX_TILT) - z * Math.sin(MIX_TILT), BOOTH[2] + 0.02 + y * Math.sin(MIX_TILT) + z * Math.cos(MIX_TILT)];
};
/** 믹서 윗면 가운데(방송실 카메라에서 창이 커지는 자리)와 네 귀퉁이 */
export const MIXER: V3 = [BOOTH[0], DESK_Y + 0.09, BOOTH[2] + 0.02];
export const MIXER_CORNERS: V3[] = [
  [BOOTH[0] - 0.68, DESK_Y + 0.05, BOOTH[2] + 0.3],
  [BOOTH[0] + 0.68, DESK_Y + 0.05, BOOTH[2] + 0.3],
  [BOOTH[0] - 0.68, DESK_Y + 0.13, BOOTH[2] - 0.26],
  [BOOTH[0] + 0.68, DESK_Y + 0.13, BOOTH[2] - 0.26],
];
/** 방송실 스피커 둘(가운데) */
export const MON: V3[] = [
  [BOOTH[0] - 0.98, DESK_Y + 0.2, BOOTH[2] - 0.12],
  [BOOTH[0] + 0.98, DESK_Y + 0.2, BOOTH[2] - 0.12],
];
/** 봉사자 머리 가운데 */
export const VOL_HEAD: V3 = [BOOTH[0] + 0.02, 1.2, BOOTH[2] + 0.56];
const FADERS = [0.62, 0.5, 0.55, 0.7, 0.45, 0.6, 0.66, 0.52, 0.58, 0.4, 0.64, 0.5];

/** 방송실 믹서: 비스듬한 몸체에 채널 줄 12개(손잡이 넷 + 페이더 홈과 덮개), 오른쪽 마스터 칸(검은 작은 화면, 손잡이, 마스터 페이더, 초록 불빛). 로고·글자 없음 */
const Mixer3D: React.FC<{fader: number}> = ({fader}) => (
  <group position={[BOOTH[0], DESK_Y + 0.02, BOOTH[2] + 0.02]} rotation={[MIX_TILT, 0, 0]}>
    <Solid g={BOX} p={[0, 0.04, 0]} s={[1.36, 0.08, 0.56]} c={C.ink} w={0.012} />
    {/* 앞 모서리 손 받침 */}
    <Solid g={BOX} p={[0, 0.05, 0.3]} s={[1.36, 0.06, 0.06]} c={C.ink2} w={0.01} />
    {FADERS.map((f, i) => {
      const x = -0.6 + i * 0.075;
      return (
        <group key={i} position={[x, 0.081, 0]}>
          {[-0.22, -0.16, -0.1, -0.04].map((z, j) => (
            <Solid key={j} g={CYL} p={[0, 0.008, z]} s={[0.026, 0.016, 0.026]} c={j === 0 ? '#c9ced4' : '#8d959f'} w={0.004} />
          ))}
          <mesh geometry={PLANE} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0.13]} scale={[0.008, 0.2, 1]} material={flat('#0b0c0e')} />
          <Solid g={BOX} p={[0, 0.012, 0.22 - (i < 2 ? fader : f) * 0.18]} s={[0.04, 0.022, 0.026]} c="#e9ecef" w={0.004} />
          <mesh geometry={PLANE} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0015, 0.02]} scale={[0.06, 0.004, 1]} material={flat('#4b5058')} />
        </group>
      );
    })}
    {/* 마스터 칸 */}
    <mesh geometry={PLANE} rotation={[-Math.PI / 2, 0, 0]} position={[0.46, 0.0815, -0.13]} scale={[0.28, 0.16, 1]} material={flat('#2f343a')} />
    <mesh geometry={PLANE} rotation={[-Math.PI / 2, 0, 0]} position={[0.46, 0.082, -0.13]} scale={[0.25, 0.13, 1]} material={flat('#121416')} />
    {[0.37, 0.46, 0.55].map((x) => (
      <Solid key={x} g={CYL} p={[x, 0.09, 0.0]} s={[0.034, 0.018, 0.034]} c="#c9ced4" w={0.004} />
    ))}
    {[0.42, 0.5].map((x) => (
      <group key={x} position={[x, 0.081, 0]}>
        <mesh geometry={PLANE} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0.15]} scale={[0.008, 0.18, 1]} material={flat('#0b0c0e')} />
        <Solid g={BOX} p={[0, 0.012, 0.12]} s={[0.044, 0.022, 0.028]} c="#f0443c" w={0.004} />
      </group>
    ))}
    <mesh geometry={new THREE.CircleGeometry(0.012, 12)} rotation={[-Math.PI / 2, 0, 0]} position={[0.6, 0.083, -0.2]} material={flat(C.green)} />
  </group>
);

/** 방송실 스피커(작은 모니터): 몸통 + 우퍼·트위터. 봉사자 쪽(+z)을 조금 안으로 돌려 본다 */
const BoothMonitor: React.FC<{p: V3; sd: number}> = ({p, sd}) => (
  <group position={p} rotation={[0, -sd * 0.35, 0]}>
    <Solid g={BOX} s={[0.2, 0.32, 0.24]} c={C.ink2} w={0.01} />
    <mesh geometry={new THREE.CircleGeometry(0.07, 32)} position={[0, -0.05, 0.121]} material={toon('#555b64')} />
    <mesh geometry={new THREE.CircleGeometry(0.045, 32)} position={[0, -0.05, 0.122]} material={toon(C.ink)} />
    <mesh geometry={new THREE.CircleGeometry(0.025, 24)} position={[0, 0.095, 0.122]} material={toon(C.ink)} />
    <Solid g={BOX} p={[0, -0.19, 0]} s={[0.14, 0.06, 0.16]} c="#9aa0a8" w={0.006} />
  </group>
);

const Booth: React.FC<{hp: number | null; fader: number}> = ({hp, fader}) => {
  const [x, , z] = BOOTH;
  return (
    <group>
      {/* 낮은 칸막이 */}
      <Solid g={BOX} p={[x, 0.55, z - 0.75]} s={[3.6, 1.1, 0.1]} c={C.wains} w={0.016} />
      <Solid g={BOX} p={[x + 1.8, 0.55, z + 0.2]} s={[0.1, 1.1, 1.9]} c={C.wains} w={0.016} />
      <Solid g={BOX} p={[x, 1.12, z - 0.75]} s={[3.64, 0.05, 0.16]} c={C.pewEnd} w={0.012} />
      {/* 책상(윗판과 다리) */}
      <Solid g={BOX} p={[x, DESK_Y - 0.02, z]} s={[3.0, 0.05, 0.8]} c={C.pewEnd} w={0.014} />
      {[-1.4, 1.4].map((dx) => (
        <Solid key={dx} g={BOX} p={[x + dx, (DESK_Y - 0.04) / 2, z]} s={[0.05, DESK_Y - 0.04, 0.7]} c={C.pewEnd} w={0.01} />
      ))}
      <Mixer3D fader={fader} />
      <BoothMonitor p={MON[0]} sd={-1} />
      <BoothMonitor p={MON[1]} sd={1} />
      {/* 의자: 다리 바퀴 받침, 기둥, 앉는 판, 등받이 */}
      <group position={[x, 0, z + 0.78]}>
        <Solid g={CYL} p={[0, 0.04, 0]} s={[0.5, 0.04, 0.5]} c={C.ink} w={0.008} />
        <Solid g={CYL} p={[0, 0.25, 0]} s={[0.05, 0.42, 0.05]} c="#9aa0a8" w={0.006} />
        <Solid g={BOX} p={[0, 0.48, -0.05]} s={[0.5, 0.07, 0.48]} c={C.ink2} w={0.01} />
        {/* 등받이는 낮게(어깨 너머 카메라에서 앉은 사람의 등을 가리지 않게) */}
        <Solid g={CYL} p={[0, 0.6, 0.22]} s={[0.025, 0.2, 0.025]} c="#9aa0a8" w={0.004} />
        <Solid g={BOX} p={[0, 0.74, 0.24]} r={[-0.1, 0, 0]} s={[0.44, 0.2, 0.05]} c="#6b717a" w={0.01} />
      </group>
      <Human p={VOL_HEAD} shirt="#e4e8ec" shirt2="#c9cfd6" hair="#2b2420" pose="desk" reach={480} desk={330} hp={hp} />
    </group>
  );
};

/** 본당 전체(움직이지 않는 것). 방송실은 헤드폰이 움직여 따로 그린다 */
const Scene: React.FC<{crowd: boolean}> = ({crowd}) => (
  <group>
    <Room />
    <Stage />
    <KitStatic />
    <Amp />
    <MicStand />
    <Wedge p={[1.5, STAGE_Y, 4.15]} />
    <Wedge p={[-3.2, STAGE_Y, 3.3]} />
    <Speaker p={SPK_L} sd={-1} />
    <Speaker p={SPK_R} sd={1} />
    {/* 무대의 사람: 노래하는 사람(섬). 드러머는 움직이므로 Church3D에서 따로 그린다 */}
    <Human p={SINGER_HEAD} yaw={Math.PI} shirt="#5b7fa6" shirt2="#3f5f82" hair="#2b2420" pose="sing" grip={[355, -150, 12]} />
    {/* 기타 치는 사람은 뺐다(26편 검수: 리허설 무대 시점에서 다리가 떠 보이고 기타가 드러머 얼굴을 덮었다) */}
    {ROWS.map((z) => BLOCKS.map(([x0, x1]) => <Pew key={`${z}${x0}`} x0={x0} x1={x1} z={z} />))}
    {crowd && CROWD.map((s, i) => (
      <Person key={i} p={s.p} face={1} shirt={s.shirt} hair={s.hair} />
    ))}
    {/* 들으러 앉은 사람: 크게 보이므로 13편 방식의 사람으로 */}
    {crowd && <Human p={[LISTENER[0], HEAD_Y, LISTENER[2]]} shirt="#8d959f" shirt2="#6f7780" hair="#4b3f38" />}
  </group>
);

/** 카메라를 시각 t의 값으로 맞춘다(렌더 중에 바로 고쳐서, 그 프레임의 그림에 바로 들어간다) */
const Rig: React.FC<{cam: Cam}> = ({cam}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.fov = cam.fov;
  camera.aspect = VIEW.w / VIEW.h;
  camera.near = 0.05;
  camera.far = 200;
  camera.position.copy(v(cam.pos));
  camera.lookAt(v(cam.at));
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return null;
};

export const Church3D: React.FC<{cam: Cam; hp?: number | null; crowd?: boolean; kit?: Kit; fader?: number}> = ({cam, hp = null, crowd = true, kit = KIT0, fader = 0.3}) => {
  const scene = useMemo(() => <Scene crowd={crowd} />, [crowd]);
  const booth = useMemo(() => <Booth hp={hp} fader={fader} />, [hp, fader]);
  return (
    <ThreeCanvas width={VIEW.w} height={VIEW.h} camera={{fov: cam.fov, position: cam.pos, near: 0.05, far: 200}} gl={{antialias: true, alpha: false, preserveDrawingBuffer: true}} style={{width: VIEW.w, height: VIEW.h}}>
      <color attach="background" args={['#f3f0ea']} />
      <Rig cam={cam} />
      <ambientLight intensity={1.5} />
      <directionalLight position={[-5, 12, 22]} intensity={2.2} />
      {scene}
      {booth}
      <Module knob={kit.knob} />
      <Pedal kick={kit.kick} />
      <Drummer kit={kit} />
    </ThreeCanvas>
  );
};
