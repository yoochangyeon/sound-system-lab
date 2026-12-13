import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useMemo} from 'react';
import * as THREE from 'three';

// 11 그림 A(고침 4): 실제 무대처럼 보이는 3D. 보컬이 마이크 앞에서 방송실 쪽을 보고 「더 주세요」를 청하고, 뒤에 기타·건반, 발밑에 모니터, 앞(카메라 쪽)에 방송실 믹서.
// three.js 툰 셰이딩으로 코드에서 빚었다(외부 모델·텍스처 없음). 사람의 머리·머리카락·재질·외곽선·몸통은 13편 Speaker3D.tsx(09편 Singer3D.tsx에서 옮긴 것)와
// 10편 People3D.tsx를 이 편 폴더로 옮겨 서 있는 자세(다리·손)를 더했다(그 파일들은 고치지 않는다). 상자·원통 외곽선은 10편 Church3D.tsx처럼 뒷면 껍데기로 그린다.
// 좌표는 미터: x 오른쪽, y 위(무대 바닥 0, 객석 바닥 -0.6), z 객석 쪽(+). 카메라와 모든 값은 받은 값으로만 정한다(시계 없음).
// 판 위의 2D(말풍선·고리·딱지)는 project()로 같은 카메라의 화면 자리를 받는다. 그림을 키울 때는 캔버스를 CSS로 키우지 않고 setViewOffset으로 그 부분만 다시 그린다.

export type V3 = [number, number, number];
export type Cam = {pos: V3; at: V3; fov: number};
/** 3D가 그려지는 판(흰 판과 같은 자리, 1080×1920 좌표) */
export const VIEW = {x: 30, y: 390, w: 1020, h: 900};

type V = THREE.Vector3;
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const smooth = (e0: number, e1: number, x: number) => {
  const u = clamp((x - e0) / (e1 - e0), 0, 1);
  return u * u * (3 - 2 * u);
};

function perspective(cam: Cam) {
  const c = new THREE.PerspectiveCamera(cam.fov, VIEW.w / VIEW.h, 0.05, 200);
  c.position.set(...cam.pos);
  c.lookAt(v(...cam.at));
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  return c;
}
/** 3D 점 → 판 위 화면 자리(1080×1920 좌표) */
export function project(cam: Cam, p: V3): [number, number] {
  const q = v(...p).project(perspective(cam));
  return [VIEW.x + ((q.x + 1) / 2) * VIEW.w, VIEW.y + ((1 - q.y) / 2) * VIEW.h];
}
/** 3D 상자(가로·높이·깊이 범위)의 화면 사각형 [x, y, w, h] */
export function projectBox(cam: Cam, x: [number, number], y: [number, number], z: [number, number]): [number, number, number, number] {
  const ps = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => project(cam, [x[i & 1], y[(i >> 1) & 1], z[(i >> 2) & 1]]));
  const xs = ps.map((p) => p[0]);
  const ys = ps.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
}

// ---- 재질: 3단 툰 그늘, 외곽선 둘(둥근 것은 시점 공간에서 법선으로 민 뒷면, 상자·원통은 크게 그린 뒷면 껍데기)
const LW = 0.0024; // 외곽선 굵기 1 = 이 미터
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
function toon(color: string, side: THREE.Side = THREE.FrontSide) {
  const key = color + side;
  let m = toonCache.get(key);
  if (!m) {
    m = new THREE.MeshToonMaterial({color, gradientMap: GRAD, side});
    toonCache.set(key, m);
  }
  return m;
}
const flatCache = new Map<string, THREE.MeshBasicMaterial>();
function flat(color: string, side: THREE.Side = THREE.FrontSide) {
  const key = color + side;
  let m = flatCache.get(key);
  if (!m) {
    m = new THREE.MeshBasicMaterial({color, side});
    flatCache.set(key, m);
  }
  return m;
}
const lineCache = new Map<string, THREE.ShaderMaterial>();
function outline(color: string, w: number) {
  const key = color + w;
  let m = lineCache.get(key);
  if (!m) {
    m = new THREE.ShaderMaterial({
      uniforms: {color: {value: new THREE.Color(color)}, thick: {value: w * LW}},
      vertexShader: `
        uniform float thick;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vec3 n = normalize(normalMatrix * normal);
          mvPosition.xyz += n * thick;
          gl_Position = projectionMatrix * mvPosition;
        }`,
      fragmentShader: `
        uniform vec3 color;
        void main() {
          gl_FragColor = vec4(color, 1.0);
          #include <colorspace_fragment>
        }`,
      side: THREE.BackSide,
    });
    lineCache.set(key, m);
  }
  return m;
}
const HULL = new THREE.MeshBasicMaterial({color: '#15171a', side: THREE.BackSide});

const SPHERE = new THREE.SphereGeometry(1, 40, 28);
const SPHERE_LO = new THREE.SphereGeometry(1, 20, 14);
const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 36);
const PLANE = new THREE.PlaneGeometry(1, 1);

function capsule(len: number, r1: number, r2: number, seg = 24) {
  const pts: THREE.Vector2[] = [];
  const n = 8;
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
const TUFT = (() => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) {
    const u = i / 16;
    const r = u < 0.18 ? Math.sin((u / 0.18) * (Math.PI / 2)) : Math.pow(Math.max(0, 1 - (u - 0.18) / 0.82), 1.15);
    pts.push(new THREE.Vector2(Math.max(0.001, r), -u + 0.12));
  }
  pts[0].x = 0.001;
  return new THREE.LatheGeometry(pts.reverse(), 20);
})();

const INK = '#15171a';
type PartProps = {
  geo: THREE.BufferGeometry;
  color: string;
  line?: string | null;
  w?: number;
  side?: THREE.Side;
  position?: V | [number, number, number];
  quaternion?: THREE.Quaternion;
  rotation?: [number, number, number];
  scale?: [number, number, number] | number;
};
/** 둥근 도형 하나 + 법선으로 민 외곽선 */
const Part: React.FC<PartProps> = ({geo, color, line = INK, w = 2.4, side, position, quaternion, rotation, scale}) => (
  <group position={position} quaternion={quaternion} rotation={rotation} scale={scale}>
    <mesh geometry={geo} material={toon(color, side)} />
    {line ? <mesh geometry={geo} material={outline(line, w)} /> : null}
  </group>
);
/** 상자·원통 하나 + 껍데기 외곽선. w는 외곽선 굵기(도형과 같은 단위) */
const Solid: React.FC<{g: THREE.BufferGeometry; p?: V3; r?: V3; s: V3; c: string; w?: number; basic?: boolean}> = ({g, p = [0, 0, 0], r = [0, 0, 0], s, c, w = 0.012, basic}) => (
  <group position={p} rotation={r}>
    <mesh geometry={g} scale={s} material={basic ? flat(c) : toon(c)} />
    {w > 0 ? <mesh geometry={g} scale={[s[0] + 2 * w, s[1] + 2 * w, s[2] + 2 * w]} material={HULL} /> : null}
  </group>
);
const qFromY = (dir: V) => new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), dir.clone().normalize());
const qBasis = (x: V, y: V, z: V) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
/** 두 점을 잇는 막대(원통 + 껍데기 외곽선, 미터) */
const Rod: React.FC<{a: V3; b: V3; r: number; c: string; w?: number}> = ({a, b, r, c, w = 0.006}) => {
  const A = v(...a);
  const d = v(...b).sub(A);
  const L = d.length();
  return (
    <group position={A.clone().add(d.clone().multiplyScalar(0.5))} quaternion={qFromY(d)}>
      <mesh geometry={CYL} scale={[2 * r, L, 2 * r]} material={toon(c)} />
      {w > 0 ? <mesh geometry={CYL} scale={[2 * r + 2 * w, L + 2 * w, 2 * r + 2 * w]} material={HULL} /> : null}
    </group>
  );
};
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
/** 사람 몸 좌표(mm)의 두 점을 잇는 캡슐 */
const Seg: React.FC<{a: V; b: V; r1: number; r2: number; color: string; line?: string | null; w?: number}> = ({a, b, r1, r2, color, line, w}) => {
  const d = b.clone().sub(a);
  if (!(d.length() > 0.01)) return null;
  return <Part geo={capGeo(d.length(), r1, r2)} color={color} line={line} w={w} position={a} quaternion={qFromY(d)} />;
};

// ---- 사람: 몸 좌표는 머리 가운데가 원점, x = 얼굴 앞, y = 위, z = 그 사람의 오른쪽(관객이 보면 왼쪽). 단위 mm, K배로 줄여 놓는다
const K = 0.00095;
const HEADY = 1712; // 머리 가운데에서 발바닥까지
const SKIN = '#f8c3a0';
const SKIN_LINE = '#6e3d2e';
const HAIR_LINE = '#120c09';

const HR = {x: 108, y: 120, z: 96};
function deform(d: V): V {
  let {x, y, z} = d;
  const k = smooth(0.15, -1.0, y);
  z *= 1 - 0.3 * k * k - 0.06 * k;
  x *= x < 0 ? 1 - 0.32 * k : 1 - 0.06 * k;
  if (y < 0) y *= 1 + 0.1 * k;
  if (x > 0.6) x = 0.6 + (x - 0.6) * 0.85;
  return v(x * HR.x, y * HR.y, z * HR.z);
}
const HEAD_GEO = (() => {
  const g = new THREE.SphereGeometry(1, 64, 48);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const q = deform(v(p.getX(i), p.getY(i), p.getZ(i)));
    p.setXYZ(i, q.x, q.y, q.z);
  }
  g.computeVertexNormals();
  return g;
})();
const onHead = (az: number, el: number, out = 0) => {
  const d = v(Math.cos(rad(el)) * Math.cos(rad(az)), Math.sin(rad(el)), Math.cos(rad(el)) * Math.sin(rad(az)));
  const p = deform(d);
  const n = v(p.x / (HR.x * HR.x), p.y / (HR.y * HR.y), p.z / (HR.z * HR.z)).normalize();
  return {p: p.add(n.clone().multiplyScalar(out)), n};
};
const decalQ = (n: V, roll = 0) => {
  const x = v(0, 1, 0).cross(n).normalize();
  const y = n.clone().cross(x).normalize();
  const q = qBasis(x, y, n);
  return roll ? q.multiply(new THREE.Quaternion().setFromAxisAngle(v(0, 0, 1), rad(roll))) : q;
};

const Eye: React.FC<{az: number; blink: number}> = ({az, blink}) => {
  const {p, n} = onHead(az, 2, 0.5);
  const sy = Math.max(0.08, 1 - blink);
  return (
    <group position={p} quaternion={decalQ(n, az > 0 ? 3 : -3)}>
      <mesh geometry={SPHERE_LO} material={flat('#ffffff')} scale={[12, 17 * sy, 2.5]} position={[0, 0, 0.8]} />
      {sy > 0.3 ? (
        <>
          <mesh geometry={SPHERE_LO} material={flat('#4a2c1d')} scale={[8.5, 12.5 * sy, 2.5]} position={[0, -1, 2.2]} />
          <mesh geometry={SPHERE_LO} material={flat('#1a100b')} scale={[4.6, 7 * sy, 2.2]} position={[0, -2, 3.3]} />
          <mesh geometry={SPHERE_LO} material={flat('#ffffff')} scale={[2.6, 3.4, 1.4]} position={[-2.6, 3.5, 4.4]} />
        </>
      ) : null}
      <mesh geometry={SPHERE_LO} material={flat('#1c1410')} scale={[14.5, 3.2, 2.5]} position={[0, 15.5 * sy, 2.6]} />
    </group>
  );
};

const Tuft: React.FC<{hair: string; az: number; el: number; len: number; wid: number; th?: number; out?: number; lift?: number; twist?: number}> = ({hair, az, el, len, wid, th = 10, out = 6, lift = 0.25, twist = 0}) => {
  const {p, n} = onHead(az, el, out);
  const down = v(0, -1, 0).sub(n.clone().multiplyScalar(-n.y)).normalize();
  const yA = down.clone().multiplyScalar(-1).add(n.clone().multiplyScalar(-lift)).normalize();
  const zA = n.clone().sub(yA.clone().multiplyScalar(n.dot(yA))).normalize();
  const xA = yA.clone().cross(zA).normalize();
  const q = qBasis(xA, yA, zA);
  if (twist) q.multiply(new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), rad(twist)));
  return <Part geo={TUFT} color={hair} line={HAIR_LINE} w={2.2} position={p} quaternion={q} scale={[wid, len, th]} />;
};
const HAIR_CAP = new THREE.SphereGeometry(1, 56, 36, 0, Math.PI * 2, 0, rad(102.5));
const FRONT: number[][] = [
  [-50, 40, 64, 26, -14],
  [-30, 46, 82, 28, -8],
  [-10, 47, 90, 28, 4],
  [8, 46, 84, 27, -6],
  [26, 44, 78, 27, 8],
  [44, 40, 70, 25, 12],
  [62, 34, 64, 22, 16],
];
const BACK: number[][] = [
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
];

const Head: React.FC<{hair: string; mouth: number; blink: number}> = ({hair, mouth, blink}) => {
  const nose = onHead(0, -9, 0);
  const m = onHead(0, -27, 0.4);
  return (
    <group>
      <Part geo={HEAD_GEO} color={SKIN} line={SKIN_LINE} w={2.6} />
      <Part geo={SPHERE} color={SKIN} line={SKIN_LINE} w={1.6} position={nose.p.clone().add(nose.n.clone().multiplyScalar(2))} scale={[9, 7.5, 7]} />
      {/* 입: 말하는 동안 벌어진다 */}
      <group position={m.p} quaternion={decalQ(m.n)}>
        <mesh geometry={SPHERE_LO} material={flat('#5a1e1e')} scale={[13, 3 + 9 * mouth, 2.4]} position={[0, 0, 0.6]} />
        {mouth > 0.2 ? <mesh geometry={SPHERE_LO} material={flat('#d0676a')} scale={[8, 1.8 + 3.2 * mouth, 2]} position={[0, -2.8 * mouth, 1.6]} /> : null}
      </group>
      <Eye az={27} blink={blink} />
      <Eye az={-27} blink={blink} />
      {[27, -27].map((az) => {
        const b = onHead(az, 17, 0.6);
        return <mesh key={az} geometry={SPHERE_LO} material={flat('#2a1d17')} position={b.p} quaternion={decalQ(b.n, az > 0 ? 7 : -7)} scale={[15, 3.2, 2.5]} />;
      })}
      {[46, -46].map((az) => {
        const c = onHead(az, -16, 0.3);
        return <mesh key={az} geometry={SPHERE_LO} material={flat('#f2a796')} position={c.p} quaternion={decalQ(c.n)} scale={[10, 5, 1.6]} />;
      })}
      {/* 귀 둘: 머리카락에 묻히지 않게 조금 키운다(11편 earK와 같은 까닭) */}
      {[97, -97].map((az) => {
        const ear = onHead(az, -6, -3);
        const q = decalQ(ear.n, az > 0 ? -8 : 8);
        return (
          <group key={az}>
            <Part geo={SPHERE} color={SKIN} line={SKIN_LINE} w={1.8} position={ear.p} quaternion={q} scale={[15, 27, 8]} />
            <mesh geometry={SPHERE_LO} material={toon('#e0a283')} position={ear.p.clone().add(ear.n.clone().multiplyScalar(4.5))} quaternion={q} scale={[8, 17, 3]} />
          </group>
        );
      })}
      <group rotation={[0, 0, rad(42.5)]} position={[-4, 6, 0]}>
        <Part geo={HAIR_CAP} color={hair} line={HAIR_LINE} w={2.4} side={THREE.DoubleSide} scale={[HR.x * 1.07, HR.y * 1.06, HR.z * 1.09]} />
      </group>
      {FRONT.map(([az, el, len, wid, tw], i) => (
        <Tuft key={'f' + i} hair={hair} az={az} el={el} len={len} wid={wid} th={10} out={6} lift={0.06} twist={tw} />
      ))}
      <Tuft hair={hair} az={78} el={18} len={70} wid={16} th={9} out={8} lift={0.08} />
      <Tuft hair={hair} az={-78} el={18} len={70} wid={16} th={9} out={8} lift={0.08} />
      {BACK.map(([az, el, len, wid], i) => (
        <Tuft key={'b' + i} hair={hair} az={az} el={el} len={len} wid={wid} th={13} out={4} lift={0.12} />
      ))}
    </group>
  );
};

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
  return new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)).reverse(), 48);
})();
const COLLAR = new THREE.TorusGeometry(36, 7, 16, 48);
const NECK = v(-30, -165, 0);
const SHOULDER = 122;
const L1 = 300;
const L2 = 265;
function ik(S: V, T: V, l1: number, l2: number, pole: V): V {
  const d = T.clone().sub(S);
  const len = clamp(d.length(), Math.abs(l1 - l2) + 1, l1 + l2 - 0.5);
  const u = d.normalize();
  const a = Math.acos(clamp((l1 * l1 + len * len - l2 * l2) / (2 * l1 * len), -1, 1));
  const pv = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u))).normalize();
  return S.clone().add(u.multiplyScalar(l1 * Math.cos(a))).add(pv.multiplyScalar(l1 * Math.sin(a)));
}

type HandPose = 'relax' | 'point' | 'grip';
/** 손: y = 손가락 쪽(아래팔 방향), z = 손등 쪽, thumb = 엄지가 놓이는 x 쪽(±1) */
const Hand: React.FC<{w: V; dir: V; back: V; pose: HandPose; thumb: number}> = ({w, dir, back, pose, thumb}) => {
  const y = dir.clone().normalize();
  const z = back.clone().sub(y.clone().multiplyScalar(back.dot(y))).normalize();
  const x = y.clone().cross(z).normalize();
  const fx = [22, 7, -8, -22].map((f) => f * thumb); // 검지(엄지 쪽) → 새끼
  const fing = (a: [number, number, number], b: [number, number, number], i: number) => <Seg key={i} a={v(...a)} b={v(...b)} r1={9.5} r2={8.5} color={SKIN} line={SKIN_LINE} w={1.6} />;
  return (
    <group position={w} quaternion={qBasis(x, y, z)}>
      <Part geo={SPHERE} color={SKIN} line={SKIN_LINE} w={1.8} position={[0, 48, 0]} scale={[40, 50, 18]} />
      {pose === 'relax' ? fx.map((f, i) => fing([f, 86, -2], [f * 1.05, 132 - Math.abs(i - 1.5) * 6, -14], i)) : null}
      {pose === 'grip' ? fx.map((f, i) => fing([f, 86, -2], [f, 104, -34], i)) : null}
      {pose === 'point' ? fx.map((f, i) => (i === 0 ? fing([f, 86, 0], [f, 172, 0], i) : fing([f, 84, -4], [f, 94, -28], i))) : null}
      <Seg a={v(36 * thumb, 34, -8)} b={v((pose === 'relax' ? 48 : 18) * thumb, 80, -26)} r1={11} r2={9} color={SKIN} line={SKIN_LINE} w={1.6} />
    </group>
  );
};

type PersonProps = {
  /** 발 자리(미터) */
  feet: V3;
  /** 0 = 객석(+z)을 본다. + = 관객이 보기에 오른쪽으로 돈다 */
  yaw?: number;
  shirt: string;
  shirt2: string;
  pants: string;
  hair: string;
  /** 손목 자리(몸 좌표 mm). [오른손, 왼손] */
  wrists: [V, V];
  poses: [HandPose, HandPose];
  mouth?: number;
  blink?: number;
  children?: React.ReactNode;
};
const Person: React.FC<PersonProps> = ({feet, yaw = 0, shirt, shirt2, pants, hair, wrists, poses, mouth = 0.1, blink = 0, children}) => {
  const neckTop = onHead(170, -62, -30).p;
  return (
    <group position={[feet[0], feet[1] + HEADY * K, feet[2]]} rotation={[0, yaw - Math.PI / 2, 0]} scale={K}>
      <group position={NECK}>
        <Part geo={TORSO_GEO} color={shirt} w={2.6} position={[-6, -8, 0]} scale={[0.72, 1.45, 1.3]} />
        {[SHOULDER, -SHOULDER].map((zz) => (
          <Part key={zz} geo={SPHERE} color={shirt} w={2.4} position={[2, -48, zz]} scale={[46, 44, 48]} />
        ))}
        <Part geo={COLLAR} color={shirt2} w={2} position={[4, 2, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.82, 1, 1]} />
      </group>
      <Seg a={NECK.clone().add(v(6, 4, 0))} b={neckTop} r1={40} r2={37} color={SKIN} line={SKIN_LINE} w={2.4} />
      {/* 팔: 어깨 → 팔꿈치(바깥·아래로 굽음) → 손 */}
      {[1, -1].map((sd, i) => {
        const S = NECK.clone().add(v(4, -50, sd * SHOULDER));
        const W = wrists[i];
        const E = ik(S, W, L1, L2, v(-0.35, -1, sd * 0.9));
        const dir = W.clone().sub(E);
        return (
          <group key={sd}>
            <Seg a={S} b={E} r1={40} r2={34} color={shirt} />
            <Seg a={E} b={W} r1={34} r2={28} color={shirt} />
            <Hand w={W} dir={dir} back={poses[i] === 'point' ? v(-1, 0, 0) : v(0, 0, sd)} pose={poses[i]} thumb={poses[i] === 'point' ? sd : 1} />
          </group>
        );
      })}
      {/* 허리·다리(섬)·신발 */}
      <Part geo={SPHERE} color={pants} w={2.4} position={[-14, -650, 0]} scale={[78, 70, 118]} />
      {[1, -1].map((sd) => {
        const hip = v(-14, -670, sd * 62);
        const knee = v(-4, -1170, sd * 72);
        const ankle = v(-18, -1650, sd * 80);
        return (
          <group key={'l' + sd}>
            <Seg a={hip} b={knee} r1={64} r2={52} color={pants} />
            <Seg a={knee} b={ankle} r1={50} r2={42} color={pants} />
            <Part geo={SPHERE} color="#25282d" w={1.8} position={ankle.clone().add(v(52, -28, 0))} scale={[108, 36, 50]} />
          </group>
        );
      })}
      <Head hair={hair} mouth={mouth} blink={blink} />
      {children}
    </group>
  );
};

// ---- 무대(무대 바닥 y 0, 앞 끝 z 0.6, 뒤벽 z -3.2)
const C = {
  wall: '#dfe3e8',
  wall2: '#cfd5dc',
  stage: '#ddd0bb',
  stageFace: '#c7b79f',
  floor: '#e7e9ec',
  wood: '#c99360',
  woodLine: '#5a3a22',
  ink: '#25282d',
  ink2: '#3a3f46',
  grille: '#4b5058',
  metal: '#c9ced4',
  desk: '#b9a185',
  green: '#14c476',
};
const StageRoom: React.FC = () => (
  <group>
    <mesh geometry={PLANE} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 6]} scale={[16, 12, 1]} material={toon(C.floor)} />
    <Solid g={BOX} p={[0, -0.3, -1.3]} s={[9, 0.6, 3.8]} c={C.stage} w={0.015} />
    <mesh geometry={PLANE} position={[0, -0.3, 0.611]} scale={[9, 0.6, 1]} material={toon(C.stageFace)} />
    <mesh geometry={PLANE} position={[0, 2.4, -3.2]} scale={[16, 6, 1]} material={toon(C.wall)} />
    {/* 뒤벽의 세로 판 몇 장(빈 벽이 판판해 보이지 않게) */}
    {[-3.6, -1.2, 1.2, 3.6].map((x) => (
      <mesh key={x} geometry={PLANE} position={[x, 2.4, -3.19]} scale={[1.9, 6, 1]} material={toon(C.wall2)} />
    ))}
  </group>
);

/** 마이크 스탠드와 손으로 드는 다이내믹 마이크(로고 없음). 머리가 입 앞에 온다 */
export const MIC_HEAD: V3 = [0.0, 1.5, 0.04];
const MicStand: React.FC = () => {
  const base: V3 = [0.04, 0, 0.32];
  const top: V3 = [0.04, 1.3, 0.3];
  const tail: V3 = [0.03, 1.36, 0.2];
  return (
    <group>
      <Solid g={CYL} p={[base[0], 0.012, base[2]]} s={[0.28, 0.024, 0.28]} c={C.ink} w={0.008} />
      <Rod a={base} b={top} r={0.011} c={C.ink} />
      <Rod a={top} b={[0.04, 1.34, 0.25]} r={0.016} c={C.ink2} />
      <Rod a={tail} b={MIC_HEAD} r={0.017} c="#2b2e33" />
      <Part geo={SPHERE} color="#c3c9d0" w={1.4} position={MIC_HEAD} scale={0.03} />
    </group>
  );
};

/** 발밑 모니터(쐐기): 보컬 쪽(-z)으로 비스듬한 면에 그릴 */
export const WEDGE: V3 = [-0.45, 0, 0.36];
const WEDGE_GEO = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.25, 0);
  s.lineTo(0.22, 0);
  s.lineTo(0.22, 0.36);
  s.lineTo(-0.04, 0.36);
  s.lineTo(-0.25, 0.13);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.56, bevelEnabled: false});
  g.rotateY(-Math.PI / 2);
  g.translate(0.28, 0, 0);
  return g;
})();
const Wedge: React.FC = () => (
  <group position={WEDGE} rotation={[0, -0.73, 0]} scale={0.82}>
    <mesh geometry={WEDGE_GEO} material={toon('#4b5058')} />
    <mesh geometry={WEDGE_GEO} position={[0, -0.012, -0.0]} scale={[1.045, 1.07, 1.05]} material={HULL} />
    <mesh geometry={PLANE} position={[0, 0.245 + 0.004 * 0.658, -0.145 - 0.004 * 0.752]} rotation={[-2.4228, 0, 0]} scale={[0.5, 0.27, 1]} material={toon(C.grille, THREE.DoubleSide)} />
  </group>
);

/** 기타 앰프 */
const Amp: React.FC<{p: V3}> = ({p}) => (
  <group position={p} rotation={[0, -0.25, 0]}>
    <Solid g={BOX} p={[0, 0.29, 0]} s={[0.62, 0.58, 0.3]} c={C.ink} w={0.012} />
    <mesh geometry={PLANE} position={[0, 0.24, 0.152]} scale={[0.54, 0.4, 1]} material={toon(C.grille)} />
    <mesh geometry={PLANE} position={[0, 0.51, 0.152]} scale={[0.54, 0.07, 1]} material={toon(C.metal)} />
    {[-0.2, -0.12, -0.04, 0.04].map((x) => (
      <mesh key={x} geometry={new THREE.CircleGeometry(0.012, 16)} position={[x, 0.51, 0.156]} material={flat(C.ink)} />
    ))}
    <mesh geometry={new THREE.CircleGeometry(0.01, 16)} position={[0.22, 0.51, 0.156]} material={flat(C.green)} />
  </group>
);

/** 메는 기타(기타 치는 사람의 몸 좌표, mm): 몸통 둘, 울림 구멍, 넥, 헤드 */
const GUITAR_AT = v(150, -640, 10);
const GUITAR_U = v(0.12, 0.42, -1).normalize(); // 넥 쪽(그 사람의 왼쪽 위)
const GUITAR_F = v(1, 0, 0.1).normalize(); // 앞면
const guitarPt = (u: number, f: number) => GUITAR_AT.clone().add(GUITAR_U.clone().multiplyScalar(u)).add(GUITAR_F.clone().multiplyScalar(f));
const Guitar: React.FC = () => {
  const s = GUITAR_U.clone().cross(GUITAR_F).normalize();
  const f = s.clone().cross(GUITAR_U).normalize();
  const q = qBasis(s, GUITAR_U, f);
  return (
    <group position={GUITAR_AT} quaternion={q}>
      <Part geo={SPHERE} color={C.wood} line={C.woodLine} w={2.4} position={[0, -40, 0]} scale={[185, 165, 48]} />
      <Part geo={SPHERE} color={C.wood} line={C.woodLine} w={2.4} position={[0, 120, 0]} scale={[140, 125, 48]} />
      <mesh geometry={new THREE.CircleGeometry(42, 32)} position={[0, 70, 49]} material={flat('#2b1a10')} />
      <Solid g={BOX} p={[0, 400, 18]} s={[52, 520, 28]} c="#5a3a22" w={4} />
      <Solid g={BOX} p={[0, 700, 14]} s={[82, 120, 24]} c={C.ink2} w={4} />
    </group>
  );
};

/** 건반(건반 치는 사람의 몸 좌표, mm): 몸통, 흰 건반 줄, 검은 건반, X자 스탠드 */
const Keyboard: React.FC = () => {
  const y = -640;
  const floor = -HEADY;
  return (
    <group>
      <Solid g={BOX} p={[400, y, 0]} s={[320, 80, 1060]} c={C.ink2} w={6} />
      <Solid g={BOX} p={[440, y + 44, 0]} s={[150, 14, 980]} c="#f6f7f8" w={3} />
      {Array.from({length: 14}, (_, i) => -455 + i * 70)
        .filter((_, i) => i % 7 !== 2 && i % 7 !== 6)
        .map((z) => (
          <Solid key={z} g={BOX} p={[405, y + 58, z]} s={[90, 16, 34]} c={C.ink} w={0} />
        ))}
      {[-380, 380].map((z) => (
        <group key={z}>
          <Seg a={v(260, floor, z)} b={v(520, y - 40, z)} r1={14} r2={14} color={C.metal} />
          <Seg a={v(520, floor, z)} b={v(260, y - 40, z)} r1={14} r2={14} color={C.metal} />
        </group>
      ))}
    </group>
  );
};

// ---- 방송실 책상과 믹서(카메라 앞)
export const CONSOLE_AT: V3 = [0.75, 0.57, 3.55];
const CONSOLE_TILT = 0.12;
export const CONSOLE_SIZE = {w: 0.8, d: 0.42, h: 0.07};
/** 믹서 몸 좌표 → 세계 */
export function consolePt(x: number, y: number, z: number): V3 {
  const q = v(x, y, z).applyEuler(new THREE.Euler(CONSOLE_TILT, 0, 0)).add(v(...CONSOLE_AT));
  return [q.x, q.y, q.z];
}
/** 채널 셋(목소리·기타·건반)의 x와 페이더 값 */
export const STRIPS = [-0.3, -0.19, -0.08];
const FADER = [0.55, 0.6, 0.6];
/** 페이더 손잡이 위(믹서 몸 좌표) */
export const faderPt = (i: number): V3 => consolePt(STRIPS[i], CONSOLE_SIZE.h + 0.024, 0.19 - FADER[i] * 0.15);
const Console: React.FC = () => {
  const {w, d, h} = CONSOLE_SIZE;
  return (
    <group>
      <Solid g={BOX} p={[CONSOLE_AT[0], 0.53, CONSOLE_AT[2] + 0.06]} s={[1.4, 0.04, 0.66]} c={C.desk} w={0.012} />
      {[-0.66, 0.66].map((dx) => (
        <Solid key={dx} g={BOX} p={[CONSOLE_AT[0] + dx, -0.04, CONSOLE_AT[2] + 0.06]} s={[0.04, 1.1, 0.58]} c={C.desk} w={0.01} />
      ))}
      <group position={CONSOLE_AT} rotation={[CONSOLE_TILT, 0, 0]}>
        <Solid g={BOX} p={[0, h / 2, 0]} s={[w, h, d]} c={C.ink} w={0.01} />
        <Solid g={BOX} p={[0, h / 2 + 0.006, d / 2 + 0.02]} s={[w, h * 0.7, 0.05]} c={C.ink2} w={0.008} />
        {STRIPS.map((x, i) => (
          <group key={x} position={[x, h, 0]}>
            {[-0.17, -0.125, -0.08].map((z, j) => (
              <Solid key={j} g={CYL} p={[0, 0.008, z]} s={[0.028, 0.016, 0.028]} c={j === 0 ? '#c9ced4' : '#8d959f'} w={0.004} />
            ))}
            {/* 이름 칸(흰 띠): 무엇의 채널인지는 판 위 2D 딱지가 말한다 */}
            <mesh geometry={PLANE} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, -0.035]} scale={[0.08, 0.022, 1]} material={flat('#e9ecef')} />
            <mesh geometry={PLANE} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0.11]} scale={[0.009, 0.17, 1]} material={flat('#0b0c0e')} />
            <Solid g={BOX} p={[0, 0.012, 0.19 - FADER[i] * 0.15]} s={[0.046, 0.024, 0.03]} c="#eef0f2" w={0.004} />
          </group>
        ))}
        {/* 마스터 칸: 작은 화면, 손잡이, 빨간 마스터 페이더, 초록 불빛 */}
        <mesh geometry={PLANE} rotation={[-Math.PI / 2, 0, 0]} position={[0.22, h + 0.002, -0.12]} scale={[0.26, 0.12, 1]} material={flat('#121416')} />
        {[0.14, 0.22, 0.3].map((x) => (
          <Solid key={x} g={CYL} p={[x, h + 0.009, 0.0]} s={[0.034, 0.018, 0.034]} c="#c9ced4" w={0.004} />
        ))}
        <mesh geometry={PLANE} rotation={[-Math.PI / 2, 0, 0]} position={[0.22, h + 0.002, 0.12]} scale={[0.009, 0.16, 1]} material={flat('#0b0c0e')} />
        <Solid g={BOX} p={[0.22, h + 0.012, 0.1]} s={[0.05, 0.024, 0.03]} c="#f0443c" w={0.004} />
        <mesh geometry={new THREE.CircleGeometry(0.01, 12)} rotation={[-Math.PI / 2, 0, 0]} position={[0.34, h + 0.003, -0.17]} material={flat(C.green)} />
      </group>
    </group>
  );
};

// ---- 사람 셋의 자리
export const SINGER: V3 = [0, 0, -0.15];
const GUITARIST: V3 = [0.95, 0, -1.25];
const GUITARIST_YAW = -0.3;
const KEYS_P: V3 = [1.85, 0, -1.8];
const KEYS_YAW = -0.45;
export const AMP_AT: V3 = [1.6, 0, -2.15];
/** 보컬의 머리 가운데·입·귀(관객이 보기에 왼쪽 귀)의 세계 자리 */
const headW = (lx: number, ly: number, lz: number): V3 => [SINGER[0] - lz * K, SINGER[1] + (HEADY + ly) * K, SINGER[2] + lx * K];
export const SINGER_HEAD = headW(0, 0, 0);
export const SINGER_MOUTH = headW(onHead(0, -27, 0).p.x, onHead(0, -27, 0).p.y, 0);
export const SINGER_EAR = headW(onHead(97, -6, 6).p.x, onHead(97, -6, 6).p.y, onHead(97, -6, 6).p.z);
/** 기타·건반 자리(2D 테두리용 세계 범위) */
export const BAND_BOX: [[number, number], [number, number], [number, number]] = [
  [0.55, 2.45],
  [0.05, 1.85],
  [-2.3, -1.15],
];

/** 보컬의 손: 오른손(관객이 보기에 왼쪽)을 들어 손가락으로 위를 가리킨다(gesture 0~1, bob = 위아래 흔들림 mm) */
function singerWrists(gesture: number, bob: number): [V, V] {
  const down = v(30, -760, 172);
  const up = v(70, 10 + bob, 250);
  return [down.clone().lerp(up, gesture), v(30, -760, -172)];
}

export type StageState = {
  gesture: number;
  bob: number;
  mouth: number;
  blink: number;
};

/** 카메라를 받은 값으로 맞춘다(렌더 중에 바로 고쳐서 그 프레임에 들어간다). zoom이 있으면 그 부분만 다시 그린다 */
const Rig: React.FC<{cam: Cam; zoom?: {a: [number, number]; k: number} | null}> = ({cam, zoom}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.fov = cam.fov;
  camera.aspect = VIEW.w / VIEW.h;
  camera.near = 0.05;
  camera.far = 200;
  camera.position.set(...cam.pos);
  camera.lookAt(v(...cam.at));
  if (zoom && Math.abs(zoom.k - 1) > 1e-4) {
    // 화면 q = a + k·p이므로 판(VIEW)에 보이는 것은 원래 그림의 ((VIEW − a) / k) 부분이다
    const ox = (VIEW.x - zoom.a[0]) / zoom.k - VIEW.x;
    const oy = (VIEW.y - zoom.a[1]) / zoom.k - VIEW.y;
    camera.setViewOffset(VIEW.w, VIEW.h, ox, oy, VIEW.w / zoom.k, VIEW.h / zoom.k);
  } else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return null;
};

const Still: React.FC = () => (
  <group>
    <StageRoom />
    <MicStand />
    <Wedge />
    <Amp p={AMP_AT} />
    <Console />
    <Person feet={GUITARIST} yaw={GUITARIST_YAW} shirt="#3a3f46" shirt2="#2b2e33" pants="#25282d" hair="#1f1c1a" wrists={[guitarPt(60, 70), guitarPt(470, 40)]} poses={['grip', 'grip']} blink={0}>
      <Guitar />
    </Person>
    <Person feet={KEYS_P} yaw={KEYS_YAW} shirt="#8d959f" shirt2="#6f7780" pants="#3a3f47" hair="#3d322b" wrists={[v(330, -560, 180), v(330, -560, -200)]} poses={['grip', 'grip']} blink={0}>
      <Keyboard />
    </Person>
  </group>
);

export const Stage3D: React.FC<{cam: Cam; s: StageState; zoom?: {a: [number, number]; k: number} | null}> = ({cam, s, zoom}) => {
  const still = useMemo(() => <Still />, []);
  return (
    <ThreeCanvas width={VIEW.w} height={VIEW.h} flat camera={{fov: cam.fov, position: cam.pos, near: 0.05, far: 200}} gl={{antialias: true, alpha: false, preserveDrawingBuffer: true}} style={{width: VIEW.w, height: VIEW.h}}>
      <color attach="background" args={[C.wall]} />
      <Rig cam={cam} zoom={zoom} />
      <ambientLight intensity={1.0} />
      <directionalLight position={[-3, 6, 8]} intensity={2.4} />
      {still}
      <Person feet={SINGER} shirt="#f1ede4" shirt2="#dcd5c8" pants="#3a3f47" hair="#4a3428" wrists={singerWrists(s.gesture, s.bob)} poses={[s.gesture > 0.5 ? 'point' : 'relax', 'relax']} mouth={s.mouth} blink={s.blink} />
    </ThreeCanvas>
  );
};
