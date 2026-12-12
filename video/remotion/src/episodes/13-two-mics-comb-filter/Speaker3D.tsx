import {ThreeCanvas} from '@remotion/three';
import React, {useMemo} from 'react';
import * as THREE from 'three';


// 13 말하는 사람·연설대·구즈넥 마이크 둘: three.js 툰 셰이딩 3D(외부 모델·텍스처 파일 없음).
// 머리·머리카락·재질·외곽선·몸통은 09편 Singer3D.tsx(2026-12-13)에서 그대로 옮겨 왔다(그 파일은 09·11편 편집 중이라 고치지 않았다). 귀는 정면이라 둘을 그린다.
// 자세(정면, 두 손을 연설대에)와 연설대·구즈넥·핀 마이크, 카메라(정면 ↔ 위에서)는 이 편에서 새로 놓았다.
// 좌표: x = 오른쪽, y = 위, z = 앞(청중 쪽). 머리 가운데가 원점. 모든 값은 시각 t와 받은 값으로만 정해진다. 렌더는 --gl=angle.
type V = THREE.Vector3;
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const smooth = (e0: number, e1: number, x: number) => {
  const u = clamp((x - e0) / (e1 - e0), 0, 1);
  return u * u * (3 - 2 * u);
};

// 색: 살갗·머리·셔츠·마이크. 판 안의 불빛 색(빨강·노랑)은 Stage에서 받는다
const SKIN = '#f8c3a0';
const SKIN_LINE = '#6e3d2e';
const HAIR = '#4a3428';
const HAIR_LINE = '#120c09';
const SHIRT = '#dde3ea';
const SHIRT_DARK = '#c9cfd6';
const INK = '#15171a';
const BODY = '#2b2e33';

// 3단 툰 그늘(코드로 만든 3픽셀 띠)
const GRAD = (() => {
  const d = new Uint8Array([150, 212, 255]);
  const tex = new THREE.DataTexture(d, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
})();

const toonCache = new Map<string, THREE.MeshToonMaterial>();
function toon(color: string, map?: THREE.Texture | null, side: THREE.Side = THREE.FrontSide) {
  const key = color + (map ? 'm' : '') + side;
  let m = toonCache.get(key);
  if (!m) {
    m = new THREE.MeshToonMaterial({color, gradientMap: GRAD, map: map ?? null, side});
    toonCache.set(key, m);
  }
  return m;
}
const flatCache = new Map<string, THREE.MeshBasicMaterial>();
function flat(color: string) {
  let m = flatCache.get(color);
  if (!m) {
    m = new THREE.MeshBasicMaterial({color});
    flatCache.set(color, m);
  }
  return m;
}

// 외곽선: 뒷면을 시점 공간에서 법선 방향으로 w px 밀어 그린다(비등방 크기에도 굵기가 같다)
const lineCache = new Map<string, THREE.ShaderMaterial>();
function outline(color: string, w: number) {
  const key = color + w;
  let m = lineCache.get(key);
  if (!m) {
    m = new THREE.ShaderMaterial({
      uniforms: {color: {value: new THREE.Color(color)}, thick: {value: w}},
      vertexShader: `
        #include <common>
        #include <clipping_planes_pars_vertex>
        uniform float thick;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vec3 n = normalize(normalMatrix * normal);
          mvPosition.xyz += n * thick;
          gl_Position = projectionMatrix * mvPosition;
          #include <clipping_planes_vertex>
        }`,
      fragmentShader: `
        #include <common>
        #include <clipping_planes_pars_fragment>
        uniform vec3 color;
        void main() {
          #include <clipping_planes_fragment>
          gl_FragColor = vec4(color, 1.0);
          #include <colorspace_fragment>
        }`,
      side: THREE.BackSide,
      clipping: true,
    });
    lineCache.set(key, m);
  }
  return m;
}

const SPHERE = new THREE.SphereGeometry(1, 48, 32);
const SPHERE_LO = new THREE.SphereGeometry(1, 24, 16);

/** y축(0 → len)을 따라 반지름 r1 → r2로 가늘어지는 캡슐 */
function capsule(len: number, r1: number, r2: number, seg = 28) {
  const pts: THREE.Vector2[] = [];
  const n = 10;
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + (Math.PI / 2) * (i / n);
    pts.push(new THREE.Vector2(r1 * Math.cos(a), r1 * Math.sin(a)));
  }
  for (let i = 0; i <= n; i++) {
    const a = (Math.PI / 2) * (i / n);
    pts.push(new THREE.Vector2(r2 * Math.cos(a), len + r2 * Math.sin(a)));
  }
  return new THREE.LatheGeometry(pts, seg);
}
/** 뿌리(y 0)에서 넓고 끝(y -1)에서 뾰족한 머리카락 한 가닥 */
const TUFT = (() => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) {
    const u = i / 16;
    const r = u < 0.18 ? Math.sin((u / 0.18) * (Math.PI / 2)) : Math.pow(Math.max(0, 1 - (u - 0.18) / 0.82), 1.15);
    pts.push(new THREE.Vector2(Math.max(0.001, r), -u + 0.12));
  }
  pts[0].x = 0.001;
  return new THREE.LatheGeometry(pts.reverse(), 24);
})();

/** 툰 면 + 외곽선 한 벌 */
const Part: React.FC<{
  geo: THREE.BufferGeometry;
  color: string;
  line?: string | null;
  w?: number;
  map?: THREE.Texture | null;
  side?: THREE.Side;
  position?: V | [number, number, number];
  quaternion?: THREE.Quaternion;
  rotation?: [number, number, number];
  scale?: [number, number, number] | number;
}> = ({geo, color, line = INK, w = 2.4, map, side, position, quaternion, rotation, scale}) => (
  <group position={position} quaternion={quaternion} rotation={rotation} scale={scale}>
    <mesh geometry={geo} material={toon(color, map, side)} />
    {line ? <mesh geometry={geo} material={outline(line, w)} /> : null}
  </group>
);

/** +y를 dir로 돌리는 회전 */
const qFromY = (dir: V) => new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), dir.clone().normalize());
/** 세 축으로 회전 만들기(열 = x·y·z 축) */
const qBasis = (x: V, y: V, z: V) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));

/** a → b 사이 캡슐(반지름 r1 → r2). 길이가 바뀌는 곳에만 쓴다(geometry를 매번 만들지 않게 길이는 반올림) */
const capCache = new Map<string, THREE.LatheGeometry>();
function capGeo(len: number, r1: number, r2: number) {
  const key = `${Math.round(len)}|${r1}|${r2}`;
  let g = capCache.get(key);
  if (!g) {
    g = capsule(Math.round(len), r1, r2);
    capCache.set(key, g);
  }
  return g;
}
const Seg: React.FC<{a: V; b: V; r1: number; r2: number; color: string; line?: string | null; w?: number}> = ({a, b, r1, r2, color, line, w}) => {
  const d = b.clone().sub(a);
  if (!(d.length() > 0.01)) return null;
  return <Part geo={capGeo(d.length(), r1, r2)} color={color} line={line} w={w} position={a} quaternion={qFromY(d)} />;
};

// ── 머리: 단위 구를 비틀어 턱·뒤통수를 만든다. x = 얼굴 앞, y = 위, z = 오른쪽(화면 앞)
const HR = {x: 108, y: 120, z: 96};
function deform(d: V): V {
  let {x, y, z} = d;
  const k = smooth(0.15, -1.0, y); // 0 = 위, 1 = 턱 끝
  z *= 1 - 0.3 * k * k - 0.06 * k; // 정면이라 09편(0.42)보다 턱을 덜 좁힌다
  x *= x < 0 ? 1 - 0.32 * k : 1 - 0.06 * k;
  if (y < 0) y *= 1 + 0.1 * k;
  // 얼굴 앞면을 조금 납작하게, 광대 아래를 살짝 앞으로
  if (x > 0.6) x = 0.6 + (x - 0.6) * 0.85;
  return v(x * HR.x, y * HR.y, z * HR.z);
}
const HEAD_GEO = (() => {
  const g = new THREE.SphereGeometry(1, 72, 56);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const q = deform(v(p.getX(i), p.getY(i), p.getZ(i)));
    p.setXYZ(i, q.x, q.y, q.z);
  }
  g.computeVertexNormals();
  return g;
})();
/** 머리 겉면의 한 점: 앞(+x)에서 az°만큼 오른쪽(+z)으로, el°만큼 위로 */
const onHead = (az: number, el: number, out = 0) => {
  const d = v(Math.cos(rad(el)) * Math.cos(rad(az)), Math.sin(rad(el)), Math.cos(rad(el)) * Math.sin(rad(az)));
  const p = deform(d);
  const n = v(p.x / (HR.x * HR.x), p.y / (HR.y * HR.y), p.z / (HR.z * HR.z)).normalize();
  return {p: p.add(n.clone().multiplyScalar(out)), n};
};
/** 겉면에 붙는 얇은 것(눈·입·눈썹)의 회전: z = 법선, y = 위쪽 */
const decalQ = (n: V, roll = 0) => {
  const x = v(0, 1, 0).cross(n).normalize();
  const y = n.clone().cross(x).normalize();
  const q = qBasis(x, y, n);
  return roll ? q.multiply(new THREE.Quaternion().setFromAxisAngle(v(0, 0, 1), rad(roll))) : q;
};
export const MOUTH_LOCAL = onHead(0, -27, 1).p;

const Eye: React.FC<{az: number; blink: number; look: [number, number]}> = ({az, blink, look}) => {
  const {p, n} = onHead(az, 2, 0.5);
  const sy = Math.max(0.08, 1 - blink);
  const [lx, ly] = look;
  return (
    <group position={p} quaternion={decalQ(n, az > 0 ? 3 : -3)}>
      <mesh geometry={SPHERE_LO} material={flat('#ffffff')} scale={[12, 17 * sy, 2.5]} position={[0, 0, 0.8]} />
      {sy > 0.3 ? (
        <>
          <mesh geometry={SPHERE_LO} material={flat('#4a2c1d')} scale={[8.5, 12.5 * sy, 2.5]} position={[lx, ly, 2.2]} />
          <mesh geometry={SPHERE_LO} material={flat('#1a100b')} scale={[4.6, 7 * sy, 2.2]} position={[lx, ly - 1, 3.3]} />
          <mesh geometry={SPHERE_LO} material={flat('#ffffff')} scale={[2.6, 3.4, 1.4]} position={[lx - 2.6, ly + 4.5, 4.4]} />
        </>
      ) : null}
      {/* 윗눈꺼풀 선과 속눈썹 끝 */}
      <mesh geometry={SPHERE_LO} material={flat('#1c1410')} scale={[14.5, 3.2, 2.5]} position={[0, 15.5 * sy, 2.6]} />
      <mesh geometry={SPHERE_LO} material={flat('#1c1410')} scale={[4.5, 2.2, 2.2]} position={[13, 13 * sy, 2.6]} rotation={[0, 0, -0.5]} />
    </group>
  );
};

const Head: React.FC<{mouth: number; blink: number}> = ({mouth, blink}) => {
  const brow = (az: number) => onHead(az, 17, 0.6);
  const nose = onHead(0, -9, 0);
  const m = onHead(0, -27, 0.4);
  return (
    <group>
      <Part geo={HEAD_GEO} color={SKIN} line={SKIN_LINE} w={2.6} />
      {/* 코: 작게 솟은 끝 */}
      <Part geo={SPHERE} color={SKIN} line={SKIN_LINE} w={1.6} position={nose.p.clone().add(nose.n.clone().multiplyScalar(2))} scale={[9, 7.5, 7]} />
      {/* 입: 노래하느라 벌린 입 + 혀 */}
      <group position={m.p} quaternion={decalQ(m.n)}>
        <mesh geometry={SPHERE_LO} material={flat('#5a1e1e')} scale={[13, 4 + 8 * mouth, 2.4]} position={[0, 0, 0.6]} />
        <mesh geometry={SPHERE_LO} material={flat('#d0676a')} scale={[8, 1.8 + 3.2 * mouth, 2]} position={[0, -2.8 * mouth, 1.6]} />
      </group>
      <Eye az={27} blink={blink} look={[2.5, -1.5]} />
      <Eye az={-27} blink={blink} look={[2.5, -1.5]} />
      {[27, -27].map((az) => {
        const b = brow(az);
        return <mesh key={az} geometry={SPHERE_LO} material={flat('#2a1d17')} position={b.p} quaternion={decalQ(b.n, az > 0 ? 7 : -7)} scale={[15, 3.2, 2.5]} />;
      })}
      {/* 볼의 홍조 */}
      {[46, -46].map((az) => {
        const c = onHead(az, -16, 0.3);
        return <mesh key={az} geometry={SPHERE_LO} material={flat('#f2a796')} position={c.p} quaternion={decalQ(c.n)} scale={[10, 5, 1.6]} />;
      })}
      {/* 귀 둘(정면이라 둘 다 보인다) */}
      {[97, -97].map((az) => {
        const ear = onHead(az, -6, -4);
        const q = decalQ(ear.n, az > 0 ? -8 : 8);
        return (
          <group key={az}>
            <Part geo={SPHERE} color={SKIN} line={SKIN_LINE} w={1.8} position={ear.p} quaternion={q} scale={[13, 24, 7]} />
            <mesh geometry={SPHERE_LO} material={toon('#e0a283')} position={ear.p.clone().add(ear.n.clone().multiplyScalar(4))} quaternion={q} scale={[7, 15, 3]} />
          </group>
        );
      })}
      <Hair />
    </group>
  );
};

/** 머리카락 한 가닥: 머리 겉면의 (az, el)에 뿌리, 아래쪽 겉면을 따라 len만큼 내려간다 */
const Tuft: React.FC<{az: number; el: number; len: number; wid: number; th?: number; out?: number; lift?: number; twist?: number}> = ({az, el, len, wid, th = 10, out = 6, lift = 0.25, twist = 0}) => {
  const {p, n} = onHead(az, el, out);
  const down = v(0, -1, 0).sub(n.clone().multiplyScalar(-n.y)).normalize();
  // 끝이 겉면에서 lift만큼 들린다
  const yA = down.clone().multiplyScalar(-1).add(n.clone().multiplyScalar(-lift)).normalize();
  const zA = n.clone().sub(yA.clone().multiplyScalar(n.dot(yA))).normalize();
  const xA = yA.clone().cross(zA).normalize();
  const q = qBasis(xA, yA, zA);
  if (twist) q.multiply(new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), rad(twist)));
  return <Part geo={TUFT} color={HAIR} line={HAIR_LINE} w={2.2} position={p} quaternion={q} scale={[wid, len, th]} />;
};

const HAIR_CAP = (() => {
  // 정수리에서 102.5°까지의 구 껍질. 극을 뒤로 42.5° 기울여 앞은 이마 위, 뒤는 목덜미까지 덮는다
  const g = new THREE.SphereGeometry(1, 64, 40, 0, Math.PI * 2, 0, rad(102.5));
  return g;
})();

const Hair: React.FC = () => (
  <group>
    <group rotation={[0, 0, rad(42.5)]} position={[-4, 6, 0]}>
      <Part geo={HAIR_CAP} color={HAIR} line={HAIR_LINE} w={2.4} side={THREE.DoubleSide} scale={[HR.x * 1.07, HR.y * 1.06, HR.z * 1.09]} />
    </group>
    {/* 앞머리: 넓은 가닥을 겹쳐 이마에 눕힌다 */}
    {[
      [-50, 40, 64, 26, -14],
      [-30, 46, 82, 28, -8],
      [-10, 47, 90, 28, 4],
      [8, 46, 84, 27, -6],
      [26, 44, 78, 27, 8],
      [44, 40, 70, 25, 12],
      [62, 34, 64, 22, 16],
    ].map(([az, el, len, wid, tw], i) => (
      <Tuft key={'f' + i} az={az} el={el} len={len} wid={wid} th={10} out={6} lift={0.06} twist={tw} />
    ))}
    {/* 옆머리(귀 앞) */}
    <Tuft az={78} el={18} len={70} wid={16} th={9} out={8} lift={0.08} />
    <Tuft az={-78} el={18} len={70} wid={16} th={9} out={8} lift={0.08} />
    {/* 뒤·위: 굵고 짧은 덩어리를 겉면에 붙여 둥근 머리 모양을 지킨다 */}
    {[
      [105, 26, 66, 34],
      [135, 30, 72, 38],
      [165, 28, 74, 40],
      [-165, 28, 74, 40],
      [-135, 30, 72, 38],
      [-105, 26, 66, 34],
      [180, 2, 66, 36],
      [150, -4, 58, 32],
      [-150, -4, 58, 32],
      [125, 58, 60, 40],
      [-125, 58, 60, 40],
      [175, 60, 60, 42],
    ].map(([az, el, len, wid], i) => (
      <Tuft key={'b' + i} az={az} el={el} len={len} wid={wid} th={13} out={4} lift={0.12} />
    ))}
  </group>
);

// ── 팔: 어깨 → 팔꿈치 → 손목, 두 마디 역운동학
const L1 = 196;
const L2 = 200;
function ik(S: V, T: V, l1: number, l2: number, pole: V): V {
  const d = T.clone().sub(S);
  const len = clamp(d.length(), Math.abs(l1 - l2) + 1, l1 + l2 - 0.5);
  const u = d.normalize();
  const a = Math.acos(clamp((l1 * l1 + len * len - l2 * l2) / (2 * l1 * len), -1, 1));
  const pv = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u))).normalize();
  return S.clone().add(u.multiplyScalar(l1 * Math.cos(a))).add(pv.multiplyScalar(l1 * Math.sin(a)));
}

const TORSO_GEO = (() => {
  const prof: [number, number][] = [
    [0.001, 10],
    [30, 9],
    [62, 2],
    [86, -14],
    [98, -40],
    [101, -80],
    [98, -140],
    [94, -220],
    [92, -320],
  ];
  return new THREE.LatheGeometry(
    prof.map(([r, y]) => new THREE.Vector2(r, y)).reverse(),
    48,
  );
})();
const COLLAR = new THREE.TorusGeometry(36, 7, 16, 48);

// ── 이 편의 자리(세계 좌표). 머리 가운데 = 원점, 단위는 정면 k = 1일 때 화면 px
const NECK = v(0, -165, -40); // 목 밑(09편 옆모습의 자리를 정면으로 돌린 것)
const WOOD = '#c99360';
const WOOD_LINE = '#5a3a22';
const GOOSE = '#2b2e33';
const FOAM = '#1f2124';
// 연설대: 윗판은 말하는 사람 쪽(뒤, z 120)이 낮고 청중 쪽(앞, z 330)이 높다
const LZ0 = 120;
const LZ1 = 330;
const LW = 235;
const topY = (z: number) => -345 + ((z - LZ0) / (LZ1 - LZ0)) * 42;
const SLOPE = Math.atan2(42, LZ1 - LZ0);
/** 마이크 머리(바람막이 가운데). 2번이 입에서 더 멀다 */
export const MIC1 = v(-95, -125, 215);
export const MIC2 = v(110, -130, 290);
const BASES = [v(-178, topY(300), 300), v(178, topY(300), 300)];
export const PIN = v(-44, -232, 40);

const headQ = (turn: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rad(-90 + turn), 0, 'YXZ'));
/** 입의 세계 좌표. turn(°) > 0이면 2번 마이크 쪽(오른쪽)으로 고개를 돌린다 */
export const mouthAt = (turn = 0) => MOUTH_LOCAL.clone().applyQuaternion(headQ(turn));

/** 카메라: phi = 위로 든 각(0 정면, 90 위에서), k = 배율, P = 화면 (sx, sy)에 찍히는 세계 점 */
export type Cam = {phi: number; k: number; P: [number, number, number]; sx: number; sy: number};
/** 세계 점 → 화면(1080×1920) 좌표. 직교 카메라라 식 하나다 */
export function project(c: Cam, w: V): [number, number] {
  const f = rad(c.phi);
  const dx = w.x - c.P[0];
  const dy = w.y - c.P[1];
  const dz = w.z - c.P[2];
  return [c.sx + c.k * dx, c.sy - c.k * (dy * Math.cos(f) - dz * Math.sin(f))];
}

/** 3차 베지어 위의 점들 */
function bezier(p0: V, p1: V, p2: V, p3: V, n: number) {
  const pts: V[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const a = (1 - u) ** 3;
    const b = 3 * u * (1 - u) ** 2;
    const c = 3 * u * u * (1 - u);
    const d = u ** 3;
    pts.push(v(a * p0.x + b * p1.x + c * p2.x + d * p3.x, a * p0.y + b * p1.y + c * p2.y + d * p3.y, a * p0.z + b * p1.z + c * p2.z + d * p3.z));
  }
  return pts;
}

const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 40);

/** 구즈넥 마이크 하나: 둥근 받침 → 짧은 커넥터 몸통 → 마디가 보이는 휘는 목 → 원통 마이크 머리 → 검은 스펀지 바람막이 */
const Gooseneck: React.FC<{base: V; head: V; aim: V}> = ({base, head, aim}) => {
  const ax = aim.clone().sub(head).normalize();
  const tail = head.clone().sub(ax.clone().multiplyScalar(52));
  const c0 = base.clone().add(v(0, 44, 0));
  const L = c0.distanceTo(tail);
  const pts = bezier(c0, c0.clone().add(v(0, L * 0.45, 0)), tail.clone().sub(ax.clone().multiplyScalar(L * 0.4)), tail, Math.round(L / 9));
  return (
    <group>
      <Part geo={CYL} color={GOOSE} position={base.clone().add(v(0, 9, 0))} scale={[30, 12, 30]} w={2} />
      <Part geo={CYL} color="#5b6068" position={base.clone().add(v(0, 26, 0))} scale={[13, 36, 13]} w={2} />
      {pts.slice(1).map((p, i) => (
        <Seg key={i} a={pts[i]} b={p} r1={i % 2 ? 5.4 : 6.6} r2={i % 2 ? 6.6 : 5.4} color={GOOSE} w={1.6} />
      ))}
      <Seg a={tail} b={head.clone().sub(ax.clone().multiplyScalar(14))} r1={9} r2={10} color="#7d838c" w={2} />
      <Part geo={SPHERE} color={FOAM} position={head} quaternion={qFromY(ax)} scale={[14, 24, 14]} w={2.2} />
    </group>
  );
};

/** 나무 연설대: 비스듬한 윗판과 뒤쪽 턱, 앞판과 액자 모양 테두리, 옆판, 윗판 위 종이 한 장 */
const Lectern: React.FC = () => {
  const zc = (LZ0 + LZ1) / 2;
  const front = LZ1 + 8;
  return (
    <group>
      <Part geo={BOX} color={WOOD} line={WOOD_LINE} w={2.4} position={[0, topY(zc) + 4, zc]} rotation={[-SLOPE, 0, 0]} scale={[2 * LW + 20, 14, LZ1 - LZ0 + 24]} />
      <Part geo={BOX} color={WOOD} line={WOOD_LINE} w={2} position={[0, topY(LZ0) + 14, LZ0 - 4]} scale={[2 * LW, 20, 12]} />
      <Part geo={BOX} color={WOOD} line={WOOD_LINE} w={2.4} position={[0, -640, front]} scale={[2 * LW, 670, 16]} />
      {[-1, 1].map((sd) => (
        <Part key={sd} geo={BOX} color={WOOD} line={WOOD_LINE} w={2.4} position={[sd * (LW - 8), -640, zc + 4]} scale={[16, 670, LZ1 - LZ0 + 8]} />
      ))}
      {/* 앞판의 액자 모양 테두리 */}
      <Part geo={BOX} color="#d9a877" line={WOOD_LINE} w={1.8} position={[0, -372, front + 10]} scale={[2 * LW - 70, 18, 8]} />
      <Part geo={BOX} color="#d9a877" line={WOOD_LINE} w={1.8} position={[0, -900, front + 10]} scale={[2 * LW - 70, 18, 8]} />
      {[-1, 1].map((sd) => (
        <Part key={sd} geo={BOX} color="#d9a877" line={WOOD_LINE} w={1.8} position={[sd * (LW - 44), -636, front + 10]} scale={[18, 546, 8]} />
      ))}
      <Part geo={BOX} color="#8a5a33" line={null} position={[0, -636, front + 3]} scale={[2 * LW - 106, 510, 4]} />
      {/* 종이 */}
      <Part geo={BOX} color="#fbfbf8" line="#9aa0a8" w={1.4} position={[-10, topY(200) + 13, 200]} rotation={[-SLOPE, rad(4), 0]} scale={[150, 2, 110]} />
    </group>
  );
};

/** 연설대에 얹은 손(손바닥이 윗판에 닿고 손가락이 앞으로 뻗는다). sd = -1 왼손, 1 오른손 */
const RestHand: React.FC<{p: V; sd: number}> = ({p, sd}) => {
  const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(-SLOPE, 0, 0));
  const at = (x: number, y: number, z: number) => v(x, y, z).applyQuaternion(tilt).add(p);
  return (
    <group>
      <Part geo={SPHERE} color={SKIN} line={SKIN_LINE} w={1.8} position={at(0, 6, 0)} quaternion={tilt} scale={[34, 13, 40]} />
      {[-21, -7, 7, 20].map((x, i) => (
        <Seg key={i} a={at(x * sd, 6, 22)} b={at(x * sd * 1.05, 3, 52 - Math.abs(i - 1.5) * 5)} r1={8} r2={7} color={SKIN} line={SKIN_LINE} w={1.6} />
      ))}
      <Seg a={at(-26 * sd, 8, -8)} b={at(-36 * sd, 4, 22)} r1={10} r2={8.5} color={SKIN} line={SKIN_LINE} w={1.6} />
    </group>
  );
};

export type Speaker3DProps = {
  t: number;
  cam: Cam;
  /** 고개 돌림(°) */
  turn?: number;
  /** 입 벌림 0~1 */
  mouth?: number;
  /** 핀 마이크 크기 0~1 */
  pin?: number;
  /** 캔버스가 덮는 화면 칸 */
  box?: {x: number; y: number; w: number; h: number};
};

export const Speaker3D: React.FC<Speaker3DProps> = ({t, cam: c, turn = 0, mouth = 0.15, pin = 0, box}) => {
  const {x: BX, y: BY, w: BW, h: BH} = box ?? {x: 30, y: 390, w: 1020, h: 900};
  const cam = useMemo(() => {
    const o = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 6000);
    (o as unknown as {manual: boolean}).manual = true;
    return o;
  }, []);
  const f = rad(c.phi);
  const P = v(...c.P);
  cam.position.copy(P).add(v(0, Math.sin(f), Math.cos(f)).multiplyScalar(2500));
  cam.up.set(0, Math.cos(f), -Math.sin(f));
  cam.lookAt(P);
  cam.left = (BX - c.sx) / c.k;
  cam.right = (BX + BW - c.sx) / c.k;
  cam.top = (c.sy - BY) / c.k;
  cam.bottom = (c.sy - BY - BH) / c.k;
  cam.updateProjectionMatrix();

  const breath = Math.sin((2 * Math.PI * t) / 3.6);
  const bp = (t + 0.4) % 4.1;
  const blink = bp < 0.16 ? Math.sin((Math.PI * bp) / 0.16) : 0;
  const hq = headQ(turn);
  const torsoQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rad(-90), 0));
  const neck = NECK.clone().add(v(0, 1.4 * breath, 0));
  const tl = (x: number, y: number, z: number) => v(x, y, z).applyQuaternion(torsoQ).add(neck);
  const neckTop = onHead(170, -62, -30).p.applyQuaternion(hq);
  const aim = mouthAt(0);

  return (
    <div style={{position: 'absolute', left: BX, top: BY, width: BW, height: BH, filter: 'drop-shadow(0 8px 16px rgba(21, 23, 26, 0.22))'}}>
      <ThreeCanvas width={BW} height={BH} orthographic flat camera={cam} gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}} style={{width: BW, height: BH}}>
        <ambientLight intensity={0.95} />
        <directionalLight position={[-900, 900, 900]} intensity={2.6} />

        {/* 몸통(셔츠)·깃·목 */}
        <group position={neck} quaternion={torsoQ} scale={[1, 1 + 0.006 * breath, 1]}>
          <Part geo={TORSO_GEO} color={SHIRT} line={INK} w={2.6} position={[-6, -8, 0]} scale={[0.68, 1, 1]} />
          {[92, -92].map((zz) => (
            <Part key={zz} geo={SPHERE} color={SHIRT} line={INK} w={2.4} position={[2, -44, zz * 0.98]} scale={[40, 38, 40]} />
          ))}
          <Part geo={COLLAR} color={SHIRT_DARK} line={INK} w={2} position={[4, 2, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.82, 1, 1]} />
        </group>
        <Seg a={neck.clone().add(v(0, 4, 6))} b={neckTop} r1={40} r2={37} color={SKIN} line={SKIN_LINE} w={2.4} />

        {/* 두 팔: 어깨 → 팔꿈치(바깥·뒤로 굽음) → 연설대 위의 손 */}
        {[-1, 1].map((sd) => {
          const S = tl(4, -44 + 1.2 * breath, -92 * sd);
          const hand = v(150 * sd, topY(185) + 2, 185);
          const W = hand.clone().add(v(0, 10, -44));
          const E = ik(S, W, L1, L2, v(sd * 0.55, -1, -0.15));
          return (
            <group key={sd}>
              <Seg a={S} b={E} r1={36} r2={32} color={SHIRT} line={INK} />
              <Seg a={E} b={W} r1={32} r2={26} color={SHIRT} line={INK} />
              <Seg a={W.clone().add(v(0, 0, -4))} b={W.clone().add(v(0, 0, 8))} r1={27} r2={27} color={SHIRT_DARK} line={INK} w={2} />
              <RestHand p={hand} sd={sd} />
            </group>
          );
        })}

        {/* 머리 */}
        <group quaternion={hq}>
          <Head mouth={mouth} blink={blink} />
        </group>

        {/* 핀 마이크: 옷깃에 물린 작은 검은 원통과 집게, 셔츠 안으로 들어가는 선 */}
        {pin > 0.01 ? (
          <group position={PIN} scale={pin}>
            <Part geo={CYL} color={FOAM} position={[0, 4, 4]} scale={[8, 26, 8]} w={1.8} />
            <Part geo={BOX} color="#9aa0a8" position={[0, -10, 1]} scale={[12, 10, 6]} w={1.4} />
            <Seg a={v(0, -14, 0)} b={v(6, -60, -6)} r1={2} r2={2} color={FOAM} line={null} />
          </group>
        ) : null}

        <Lectern />
        <Gooseneck base={BASES[0]} head={MIC1} aim={aim} />
        <Gooseneck base={BASES[1]} head={MIC2} aim={aim} />
      </ThreeCanvas>
    </div>
  );
};
