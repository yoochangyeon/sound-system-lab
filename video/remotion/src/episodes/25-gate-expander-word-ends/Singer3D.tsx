// 25편 사본: 09-mic-grip/Singer3D.tsx(게시한 편)에서 셔츠 색만 무대 보컬과 같게 바꿨다. 원본은 고치지 않는다
import {ThreeCanvas} from '@remotion/three';
import React, {useMemo} from 'react';
import * as THREE from 'three';

// 09 노래하는 사람과 마이크: three.js로 코드에서 빚은 툰 셰이딩 3D(외부 모델·텍스처 파일 없음).
// 좌표: 3D의 x = 화면 x(px), y = -화면 y, z = 화면 앞쪽. 직교 카메라라 3D의 한 점이 SVG의 같은 점에 그대로 찍혀서,
// SVG로 그리는 받는 범위·선·번호(Stage.tsx)가 마이크 머리·꼬리에 그대로 붙는다.
// 모든 값은 시각 t와 자세로만 정해진다(useFrame·시계 없음). 렌더는 --gl=angle.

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
const SHIRT = '#5a6068'; // 25편: 무대 보컬(Church3D)과 같은 셔츠
const SHIRT_DARK = '#4a4f56';
const INK = '#15171a';
const METAL = '#cdd2d8';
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

// 마이크 그물: 캔버스에 빗금을 그려 만든 무늬(파일 아님)
const MESH_TEX = (() => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#e4e7ea';
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#6f7780';
  g.lineWidth = 2.2;
  for (let i = -256; i < 512 + 256; i += 12) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i + 256, 256);
    g.stroke();
    g.beginPath();
    g.moveTo(i, 256);
    g.lineTo(i + 256, 0);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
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
  z *= 1 - 0.42 * k * k - 0.08 * k;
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
    <group position={p} quaternion={decalQ(n, az > 0 ? -4 : 4)}>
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

const Head: React.FC<{t: number; mouth: number; blink: number; earK?: number}> = ({mouth, blink, earK}) => {
  const brow = (az: number) => onHead(az, 17, 0.6);
  const nose = onHead(0, -9, 0);
  const m = onHead(0, -27, 0.4);
  // earK(11편): 귀를 earK배로 키워 머리카락 위로 낸다
  const ear = onHead(97, -6, earK ? 10 : -4);
  const ek = earK ?? 1;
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
        return <mesh key={az} geometry={SPHERE_LO} material={flat('#2a1d17')} position={b.p} quaternion={decalQ(b.n, az > 0 ? -8 : 8)} scale={[15, 3.2, 2.5]} />;
      })}
      {/* 볼의 홍조 */}
      {[46, -46].map((az) => {
        const c = onHead(az, -16, 0.3);
        return <mesh key={az} geometry={SPHERE_LO} material={flat('#f2a796')} position={c.p} quaternion={decalQ(c.n)} scale={[10, 5, 1.6]} />;
      })}
      {/* 귀(화면 쪽) */}
      <Part geo={SPHERE} color={SKIN} line={SKIN_LINE} w={1.8} position={ear.p} quaternion={decalQ(ear.n, -8)} scale={[13 * ek, 24 * ek, 7 * ek]} />
      <mesh geometry={SPHERE_LO} material={toon('#e0a283')} position={ear.p.clone().add(ear.n.clone().multiplyScalar(4 * ek))} quaternion={decalQ(ear.n, -8)} scale={[7 * ek, 15 * ek, 3 * ek]} />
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

// ── 손: 마이크 축(a)을 감아 쥔 주먹. 마이크 좌표에서 손목 쪽 = eu, 손등 쪽 = ev
const FINGERS = [
  {x: -27, r: 9.6, l: [30, 20, 16]},
  {x: -9, r: 10.2, l: [32, 22, 17]},
  {x: 9, r: 9.8, l: [30, 21, 16]},
  {x: 26, r: 8.4, l: [25, 17, 14]},
];

type HandProps = {grip: V; a: V; eu: V; ev: V; rb: number; h: number; sq: number; line: string};
const Hand: React.FC<HandProps> = ({grip, a, eu, ev, rb, h, sq, line}) => {
  const spread = 1 + 0.28 * h;
  const ring = (rr: number, th: number, ax: number) =>
    grip
      .clone()
      .add(a.clone().multiplyScalar(ax))
      .add(eu.clone().multiplyScalar(rr * Math.cos(th)))
      .add(ev.clone().multiplyScalar(rr * Math.sin(th)));
  const parts: React.ReactNode[] = [];
  const reach = 64 + 22 * h;
  const W = grip.clone().add(eu.clone().multiplyScalar(reach));
  FINGERS.forEach((f, i) => {
    const R = rb + f.r * sq;
    const ax = f.x * spread;
    let th = rad(112);
    const joints = [ring(R + 2, th, ax)];
    f.l.forEach((l0) => {
      const l = l0 * (1 + 0.12 * h);
      th += 2 * Math.asin(Math.min(0.99, l / (2 * R)));
      joints.push(ring(R, th, ax));
    });
    for (let k = 0; k < 3; k++) parts.push(<Seg key={`f${i}${k}`} a={joints[k]} b={joints[k + 1]} r1={f.r * (1 - 0.06 * k)} r2={f.r * (1 - 0.06 * (k + 1))} color={SKIN} line={line} w={1.8} />);
  });
  // 손바닥·손등 덩어리: 손가락 뿌리 줄에서 손목까지
  const K = ring(rb + 10, rad(112), 0);
  const e2 = W.clone().sub(K).normalize();
  const e3 = a.clone().cross(e2).normalize();
  const e1 = e2.clone().cross(e3).normalize();
  const mid = K.clone().add(W).multiplyScalar(0.5).add(ev.clone().multiplyScalar(-6));
  const half = K.distanceTo(W) / 2;
  parts.push(<Part key="palm" geo={SPHERE} color={SKIN} line={line} w={2} position={mid} quaternion={qBasis(e1, e2, e3)} scale={[44 - 8 * h, half + 12 - 10 * h, 21]} />);
  // 너클: 손등 쪽 손가락 뿌리의 작은 혹
  FINGERS.forEach((f, i) => {
    parts.push(<Part key={`k${i}`} geo={SPHERE_LO} color={SKIN} line={null} position={ring(rb + 13, rad(108), f.x * spread)} scale={f.r * 0.9} />);
  });
  // 엄지: 손목 쪽 머리 방향에서 나와 마이크 앞쪽을 덮는다
  const B = W.clone().add(a.clone().multiplyScalar(-34 * spread)).add(ev.clone().multiplyScalar(-10)).add(eu.clone().multiplyScalar(-12));
  const J = ring(rb + 14, rad(-62), -40 * spread);
  const T = ring(rb + 9, rad(-128), -26 * spread);
  parts.push(<Seg key="t1" a={B} b={J} r1={13} r2={11} color={SKIN} line={line} w={1.8} />);
  parts.push(<Seg key="t2" a={J} b={T} r1={11} r2={9.6} color={SKIN} line={line} w={1.8} />);
  return <>{parts}</>;
};

// ── 팔: 어깨 → 팔꿈치 → 손목, 두 마디 역운동학. 팔꿈치는 아래·앞(화면 쪽)으로 굽는다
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

export type Singer3DProps = {
  t: number;
  /** 마이크 머리(그물 가운데)의 화면 좌표와 몸통 방향(°, 화면 기준) */
  head: [number, number];
  deg: number;
  handS: number;
  squeeze: number;
  ventRed: boolean;
  ventFlash: number;
  red: string;
  yel: string;
  /** 화면 확대: 가운데 (cx, cy)를 k배 */
  zoom?: {cx: number; cy: number; k: number};
  // 아래는 11편이 쓰는 선택 속성이다. 주지 않으면 09편 그대로 그린다
  /** 화면 = (ox, oy) + k·세계 좌표. 주면 zoom 대신 쓴다 */
  map?: {ox: number; oy: number; k: number};
  /** 캔버스가 덮는 화면 칸(기본: 09편 판의 그림 칸) */
  box?: {x: number; y: number; w: number; h: number};
  /** 이 세계 y 아래를 잘라 낸다(기본 1064) */
  floor?: number;
  /** 머리 방향(°, 기본 -52). 0에 가까울수록 옆얼굴이 되어 화면 쪽 귀가 정면으로 보인다 */
  headYaw?: number;
  /** 'down'이면 마이크를 쥐지 않고 팔을 옆구리로 내린다 */
  arm?: 'hold' | 'down';
  /** false면 마이크를 그리지 않는다 */
  mic?: boolean;
  /** 바지와 신발을 바닥(floor)까지 그린다 */
  legs?: boolean;
  /** 화면 쪽 귀를 이 배율로 키워 머리카락 위로 낸다 */
  earK?: number;
};

// 캔버스는 판의 그림 칸(x 30~1050, y 380~1100)만 덮는다. 바닥 선(y 1064) 아래는 잘라 낸다
const CX = 30;
const CY = 380;
const CW = 1020;
const CH = 720;
const FLOOR = 1064;
const MOUTH: [number, number] = [300, 700];
const PANTS = '#3a3f47';

/** 11편: 화면 쪽 귀의 세계 좌표(y는 화면 방향). 입은 늘 (300, 700)이다 */
export function singerEar(headYawDeg = -52): [number, number] {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rad(headYawDeg), 0, 'YXZ'));
  const hp = v(MOUTH[0], -MOUTH[1], 40).sub(MOUTH_LOCAL.clone().applyQuaternion(q));
  const e = onHead(97, -6, 0).p.applyQuaternion(q).add(hp);
  return [e.x, -e.y];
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

// 마이크 부품(축 = +x, 그물 가운데 = 0)
const along = (g: THREE.BufferGeometry, x0: number) => {
  g.rotateZ(-Math.PI / 2);
  g.translate(x0, 0, 0);
  return g;
};
const MIC_BODY = along(new THREE.CylinderGeometry(17, 23, 146, 48), 86 + 73);
const MIC_COLLAR = along(new THREE.CylinderGeometry(27, 27, 46, 48), 44 + 23);
const MIC_TAIL = along(new THREE.CylinderGeometry(19, 19, 16, 40), 236);
const MIC_BAND = (() => {
  const g = new THREE.TorusGeometry(47.4, 3.2, 12, 64);
  g.rotateY(Math.PI / 2);
  g.translate(16, 0, 0);
  return g;
})();
const RING = (() => {
  const g = new THREE.TorusGeometry(28, 3, 10, 48);
  g.rotateY(Math.PI / 2);
  return g;
})();
const BOX = new THREE.BoxGeometry(1, 1, 1);

const Mic: React.FC<{ventCol: string; ventRed: boolean; ventFlash: number; red: string}> = ({ventCol, ventRed, ventFlash, red}) => (
  <group>
    <Part geo={SPHERE} color="#ffffff" map={MESH_TEX} scale={50} line={INK} w={2.6} rotation={[0, 0, rad(90)]} />
    <Part geo={MIC_BAND} color="#7d858e" line={null} />
    <Part geo={MIC_COLLAR} color={METAL} line={ventRed ? red : INK} w={ventRed ? 3.6 : 2.4} />
    {[56, 67, 78].flatMap((x) =>
      Array.from({length: 10}, (_, k) => {
        const th = (k / 10) * Math.PI * 2;
        const s = 6.4 + 2 * ventFlash;
        return <mesh key={`${x}-${k}`} geometry={BOX} material={flat(ventCol)} position={[x, 27.4 * Math.cos(th), 27.4 * Math.sin(th)]} rotation={[th, 0, 0]} scale={[s, 1.6, s]} />;
      }),
    )}
    {ventRed ? (
      <>
        <mesh geometry={RING} material={flat(red)} position={[44, 0, 0]} />
        <mesh geometry={RING} material={flat(red)} position={[90, 0, 0]} />
      </>
    ) : null}
    <Part geo={MIC_BODY} color={BODY} line={INK} w={2.4} />
    <Part geo={MIC_TAIL} color={METAL} line={INK} w={2} />
  </group>
);

/** 사람과 마이크 전체. Stage가 판 위에 얹는다 */
export const Singer3D: React.FC<Singer3DProps> = ({t, head, deg, handS, squeeze, ventRed, ventFlash, red, yel, zoom, map, box, floor, headYaw: headYawDeg = -52, arm = 'hold', mic = true, legs = false, earK}) => {
  const z = zoom ?? {cx: 540, cy: 760, k: 1};
  const {x: BX, y: BY, w: BW, h: BH} = box ?? {x: CX, y: CY, w: CW, h: CH};
  const fl = floor ?? FLOOR;
  // 카메라: 확대할 때는 보이는 범위를 좁힌다(SVG도 같은 값으로 커진다)
  const cam = useMemo(() => {
    const c = new THREE.OrthographicCamera(0, CW, 0, -CH, 1, 4000);
    (c as unknown as {manual: boolean}).manual = true;
    c.position.set(0, 0, 1500);
    return c;
  }, []);
  const toWorldX = (sx: number) => (map ? (sx - map.ox) / map.k : z.cx + (sx - z.cx) / z.k);
  const toWorldY = (sy: number) => (map ? (sy - map.oy) / map.k : z.cy + (sy - z.cy) / z.k);
  cam.left = toWorldX(BX);
  cam.right = toWorldX(BX + BW);
  cam.top = -toWorldY(BY);
  cam.bottom = -toWorldY(BY + BH);
  cam.updateProjectionMatrix();

  // 살아 있는 작은 움직임: 숨(3.4초), 고개 까딱(박자), 입 벌림, 눈 깜빡임
  const breath = Math.sin((2 * Math.PI * t) / 3.4);
  const beat = Math.sin(2 * Math.PI * 0.9 * t);
  const mouth = 0.55 + 0.45 * Math.abs(Math.sin(2 * Math.PI * 1.9 * t));
  const bp = (t + 0.7) % 3.9;
  const blink = bp < 0.16 ? Math.sin((Math.PI * bp) / 0.16) : 0;

  // 몸: 화면 쪽으로 15° 돌아섰다. 머리는 28° 돌려 얼굴 앞쪽이 보인다
  const torsoYaw = rad(-15);
  const headYaw = rad(headYawDeg);
  const headRoll = rad(1.2 * beat);
  const neckBase = v(205, -808 + 1.6 * breath, 0);
  const torsoQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, torsoYaw, 0));
  const tl = (x: number, y: number, zz: number) => v(x, y, zz).applyQuaternion(torsoQ).add(neckBase);

  // 머리 위치: 입이 화면의 입 자리(300, 700)에 오게 놓는다
  const headQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, headYaw, headRoll, 'YXZ'));
  const mouthW = MOUTH_LOCAL.clone().applyQuaternion(headQ);
  const headPos = v(MOUTH[0], -MOUTH[1], 40).sub(mouthW);
  const micZ = headPos.z + mouthW.z;
  const neckTop = onHead(170, -62, -30).p.applyQuaternion(headQ).add(headPos);

  // 마이크
  const ax = v(Math.cos(rad(deg)), -Math.sin(rad(deg)), 0);
  const micHead = v(head[0], -head[1], micZ);
  const h = clamp((135 - handS) / 115, 0, 1);
  const rb = 21 + 29 * h;
  const grip = micHead.clone().add(ax.clone().multiplyScalar(handS));
  const sq = 1 - 0.06 * squeeze;

  // 팔: 어깨에서 주먹까지 먼저 풀어 손목 방향을 정하고, 손목까지 다시 푼다
  const S = tl(4, -44 + 1.2 * breath, 92);
  const pole = v(0.15, -1, 0.55);
  const reach = 64 + 22 * h;
  const E0 = ik(S, grip, L1, L2 + reach, pole);
  let eu = E0.clone().sub(grip);
  eu.sub(ax.clone().multiplyScalar(eu.dot(ax))).normalize();
  let ev = ax.clone().cross(eu).normalize();
  if (ev.z < 0) ev.multiplyScalar(-1);
  // 손을 축을 따라 25° 굴려 손가락이 감긴 쪽이 조금 보이게 한다
  const roll = rad(25);
  const eu2 = eu.clone().multiplyScalar(Math.cos(roll)).add(ev.clone().multiplyScalar(Math.sin(roll)));
  const ev2 = ev.clone().multiplyScalar(Math.cos(roll)).sub(eu.clone().multiplyScalar(Math.sin(roll)));
  eu = eu2;
  ev = ev2;
  const down = arm === 'down';
  const W = down ? S.clone().add(v(18, -360, 8)) : grip.clone().add(eu.clone().multiplyScalar(reach));
  const E = down ? S.clone().add(v(-10, -190, 14)) : ik(S, W, L1, L2, pole);
  const sleeveEnd = S.clone().lerp(E, 0.46);
  const handLine = h > 0.5 ? red : SKIN_LINE;

  // 반대쪽 팔: 몸 뒤로 늘어뜨림
  const S2 = tl(4, -44 + 1.2 * breath, -92);
  const E2 = S2.clone().add(v(-10, -190, -14));
  const W2 = E2.clone().add(v(28, -170, 6));

  const ventCol = ventFlash > 0.3 ? yel : ventRed ? red : INK;
  const micQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -rad(deg)));

  return (
    <div style={{position: 'absolute', left: BX, top: BY, width: BW, height: BH, filter: 'drop-shadow(0 8px 16px rgba(21, 23, 26, 0.22))'}}>
      <ThreeCanvas
        width={BW}
        height={BH}
        orthographic
        flat
        camera={cam}
        gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}}
        onCreated={({gl}) => {
          gl.localClippingEnabled = true;
          gl.clippingPlanes = [new THREE.Plane(v(0, 1, 0), fl)];
        }}
        style={{width: BW, height: BH}}
      >
        <ambientLight intensity={0.95} />
        <directionalLight position={[-900, 800, 420]} intensity={2.6} />

        {/* 몸통(셔츠)·깃·목 */}
        <group position={neckBase} quaternion={torsoQ} scale={[1, 1 + 0.006 * breath, 1]}>
          <Part geo={TORSO_GEO} color={SHIRT} line={INK} w={2.6} position={[-6, -8, 0]} scale={[0.68, 1, 1]} />
          {[92, -92].map((zz) => (
            <Part key={zz} geo={SPHERE} color={SHIRT} line={INK} w={2.4} position={[2, -44, zz * 0.98]} scale={[40, 38, 40]} />
          ))}
          <Part geo={COLLAR} color={SHIRT_DARK} line={INK} w={2} position={[4, 2, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.82, 1, 1]} />
        </group>
        <Seg a={neckBase.clone().add(v(6, 4, 0))} b={neckTop} r1={40} r2={37} color={SKIN} line={SKIN_LINE} w={2.4} />

        {/* 반대쪽 팔 */}
        <Seg a={S2} b={E2} r1={27} r2={25} color={SKIN} line={SKIN_LINE} />
        <Seg a={E2} b={W2} r1={25} r2={19} color={SKIN} line={SKIN_LINE} />
        <Seg a={S2} b={S2.clone().lerp(E2, 0.46)} r1={37} r2={34} color={SHIRT} line={INK} />

        {/* 머리 */}
        <group position={headPos} quaternion={headQ}>
          <Head t={t} mouth={mouth} blink={blink} earK={earK} />
        </group>

        {/* 다리(11편): 엉덩이에서 바닥까지 바지, 발끝이 앞(+x)을 향한 신발 */}
        {legs
          ? [-44, 44].map((zz) => {
              const hip = tl(-4, -300, zz);
              const ank = v(hip.x + 10 + (zz > 0 ? 14 : 0), -fl + 34, hip.z);
              const knee = hip.clone().lerp(ank, 0.5).add(v(6, 0, 0));
              return (
                <group key={zz}>
                  <Seg a={hip} b={knee} r1={44} r2={38} color={PANTS} line={INK} />
                  <Seg a={knee} b={ank} r1={38} r2={32} color={PANTS} line={INK} />
                  <Part geo={SPHERE} color={BODY} line={INK} w={2.2} position={[ank.x + 24, -fl + 16, ank.z]} scale={[50, 17, 27]} />
                </group>
              );
            })
          : null}

        {/* 마이크 */}
        {mic ? (
          <group position={micHead} quaternion={micQ}>
            <Mic ventCol={ventCol} ventRed={ventRed} ventFlash={ventFlash} red={red} />
          </group>
        ) : null}

        {/* 마이크를 든 팔과 손 */}
        <Seg a={S} b={E} r1={27} r2={25} color={SKIN} line={SKIN_LINE} />
        <Seg a={E} b={W} r1={25} r2={19} color={SKIN} line={SKIN_LINE} />
        <Seg a={S} b={sleeveEnd} r1={38} r2={35} color={SHIRT} line={INK} />
        {down ? (
          <Part geo={SPHERE} color={SKIN} line={SKIN_LINE} w={2} position={W.clone().add(v(4, -24, 0))} scale={[22, 30, 20]} />
        ) : (
          <Hand grip={grip} a={ax} eu={eu} ev={ev} rb={rb} h={h} sq={sq} line={handLine} />
        )}
      </ThreeCanvas>
    </div>
  );
};
