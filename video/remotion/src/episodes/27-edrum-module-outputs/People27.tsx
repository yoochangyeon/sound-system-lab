import React from 'react';
import * as THREE from 'three';

// 27 전자드럼 앞에 앉은 드러머: 26편 People26.tsx의 복사본(26편 파일은 고치지 않는다). 더한 것: pose 'drum'(앉은 다리 + 두 손 자리를 받아 쥔 주먹, 손에서 스틱).
// 26 리허설 무대에서 마이크 앞에 서서 노래하는 사람(얼굴 · 팔 · 다리가 있는 사람). 10편 People3D.tsx를 그대로 복사해 고쳤다(10편은 게시한 편이라 고치지 않는다).
// 더한 것: 선 자세 pose 'sing'(곧은 다리, 오른손은 마이크 손잡이를 쥔 주먹, 왼팔은 내려뜨림)과 입(노래하느라 조금 벌린 입). 그리는 법은 docs/research/character-drawing.md(덩어리 · 외곽선 · 얼굴은 눈 · 눈썹 · 코 · 입만).
// 아래는 10편 머리 주석 그대로:
// 10 크게 보이는 사람 둘(앉아서 듣는 사람의 뒷모습, 방송실 봉사자)과 3D 헤드폰.
// 머리·머리카락·재질·외곽선·몸통 만드는 법은 13편 Speaker3D.tsx(09편 Singer3D.tsx에서 옮긴 것)를 그대로 옮겨 왔다(두 파일은 다른 편이 편집 중이라 고치지 않는다).
// 바꾼 것: 단위가 mm라 본당(미터) 안에 K배로 줄여 놓는다. 외곽선 굵기는 시점 공간 길이라 LW(미터/px)로 바꿔 준다.
// 머리카락 색과 셔츠 색을 받는다. 어깨를 13편보다 넓혀(본당의 장의자 폭과 맞게) 앉은 자세와 책상에 손을 얹은 자세를 둔다.
// 몸 좌표: 머리 가운데가 원점, x = 얼굴 앞, y = 위, z = 오른쪽. 모든 값은 받은 값으로만 정해진다(시계 없음).
type V = THREE.Vector3;
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const smooth = (e0: number, e1: number, x: number) => {
  const u = clamp((x - e0) / (e1 - e0), 0, 1);
  return u * u * (3 - 2 * u);
};

/** mm → 미터 */
export const K = 0.00085;
/** 외곽선: 13편의 px 굵기 1 = 이 미터 */
const LW = 0.0016;

const SKIN = '#f8c3a0';
const SKIN_LINE = '#6e3d2e';
const HAIR_LINE = '#120c09';
const INK = '#15171a';
const PANTS = '#3a3f47';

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
function flat(color: string) {
  let m = flatCache.get(color);
  if (!m) {
    m = new THREE.MeshBasicMaterial({color});
    flatCache.set(color, m);
  }
  return m;
}
// 외곽선: 뒷면을 시점 공간에서 법선 방향으로 밀어 그린다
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

const SPHERE = new THREE.SphereGeometry(1, 40, 28);
const SPHERE_LO = new THREE.SphereGeometry(1, 20, 14);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 40);
const BOX = new THREE.BoxGeometry(1, 1, 1);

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
const Part: React.FC<PartProps> = ({geo, color, line = INK, w = 2.4, side, position, quaternion, rotation, scale}) => (
  <group position={position} quaternion={quaternion} rotation={rotation} scale={scale}>
    <mesh geometry={geo} material={toon(color, side)} />
    {line ? <mesh geometry={geo} material={outline(line, w)} /> : null}
  </group>
);
const qFromY = (dir: V) => new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), dir.clone().normalize());
const qBasis = (x: V, y: V, z: V) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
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

// ── 머리(13편과 같다)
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

/** 얼굴: 눈 · 눈썹 · 코(10편) + mouth면 입(노래하는 입: 어두운 속 + 아랫입술 빛) */
const Face: React.FC<{mouth?: boolean}> = ({mouth}) => {
  const nose = onHead(0, -9, 0);
  const lip = onHead(0, -33, 0.6);
  return (
    <group>
      {mouth ? (
        <group>
          <mesh geometry={SPHERE_LO} material={flat('#5a2220')} position={lip.p} quaternion={decalQ(lip.n)} scale={[17, 10, 2.4]} />
          <mesh geometry={SPHERE_LO} material={flat('#d9837a')} position={onHead(0, -38, 1.2).p} quaternion={decalQ(lip.n)} scale={[12, 3.2, 2]} />
        </group>
      ) : null}
      <Part geo={SPHERE} color={SKIN} line={SKIN_LINE} w={1.6} position={nose.p.clone().add(nose.n.clone().multiplyScalar(2))} scale={[9, 7.5, 7]} />
      {[27, -27].map((az) => {
        const e = onHead(az, 2, 0.5);
        const b = onHead(az, 17, 0.6);
        return (
          <group key={az}>
            <mesh geometry={SPHERE_LO} material={flat('#1a100b')} position={e.p} quaternion={decalQ(e.n)} scale={[6, 9, 2.4]} />
            <mesh geometry={SPHERE_LO} material={flat('#2a1d17')} position={b.p} quaternion={decalQ(b.n, az > 0 ? 7 : -7)} scale={[15, 3.2, 2.5]} />
          </group>
        );
      })}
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
// 뒤·위 덩어리(13편) + 뒷모습이 주로 보이므로 목덜미 쪽을 몇 가닥 더 둔다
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
  [160, -18, 44, 30],
  [-160, -18, 44, 30],
  [180, -16, 46, 32],
];
const Hair: React.FC<{hair: string}> = ({hair}) => (
  <group>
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

const Head: React.FC<{hair: string; mouth?: boolean}> = ({hair, mouth}) => (
  <group>
    <Part geo={HEAD_GEO} color={SKIN} line={SKIN_LINE} w={2.6} />
    <Face mouth={mouth} />
    {[97, -97].map((az) => {
      // 뒷모습에서 귀가 머리카락에 묻히지 않게 조금 키워 겉으로 낸다(11편 earK와 같은 까닭)
      const ear = onHead(az, -6, -2);
      const q = decalQ(ear.n, az > 0 ? -8 : 8);
      return (
        <group key={az}>
          <Part geo={SPHERE} color={SKIN} line={SKIN_LINE} w={1.8} position={ear.p} quaternion={q} scale={[15, 27, 8]} />
          <mesh geometry={SPHERE_LO} material={toon('#e0a283')} position={ear.p.clone().add(ear.n.clone().multiplyScalar(4.5))} quaternion={q} scale={[8, 17, 3]} />
        </group>
      );
    })}
    <Hair hair={hair} />
  </group>
);

// ── 헤드폰(머리 좌표, mm): 머리띠(반원 고리 + 안쪽 쿠션 띠), 길이 조절 막대, 귀 덮개 둘(몸통 + 쿠션 + 바깥 판)
const HP_BODY = '#2b2e33';
const HP_PAD = '#4b5058';
const HP_LITE = '#6b717a';
const BAND = new THREE.TorusGeometry(120, 9, 14, 72, Math.PI);
const BAND_IN = new THREE.TorusGeometry(110, 6, 10, 48, Math.PI * 0.62);
export const Headphones3D: React.FC<{drop?: number}> = ({drop = 0}) => (
  <group position={[2, drop, 0]}>
    <group position={[0, 32, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <Part geo={BAND} color={HP_BODY} w={2.4} />
      <group rotation={[0, 0, Math.PI * 0.19]}>
        <Part geo={BAND_IN} color={HP_PAD} w={1.6} />
      </group>
    </group>
    {[1, -1].map((sd) => (
      <group key={sd}>
        {/* 길이 조절 막대(은색) */}
        <Part geo={BOX} color={HP_LITE} w={1.4} position={[0, 50, sd * 121]} scale={[14, 46, 6]} />
        {/* 귀 덮개: 바깥 몸통, 귀에 닿는 쿠션, 바깥 판 */}
        <group position={[0, -10, sd * 118]} rotation={[Math.PI / 2, 0, 0]}>
          <Part geo={CYL} color={HP_BODY} w={2.4} position={[0, sd * 10, 0]} scale={[46, 26, 54]} />
          <Part geo={CYL} color={HP_PAD} w={1.8} position={[0, -sd * 8, 0]} scale={[44, 14, 52]} />
          <Part geo={CYL} color={HP_LITE} w={1.4} position={[0, sd * 24, 0]} scale={[30, 4, 36]} />
        </group>
      </group>
    ))}
  </group>
);

// ── 몸통·팔·다리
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
const NECK = v(-40, -165, 0);
const SHOULDER = 128;
const L1 = 280;
const L2 = 290;
function ik(S: V, T: V, l1: number, l2: number, pole: V): V {
  const d = T.clone().sub(S);
  const len = clamp(d.length(), Math.abs(l1 - l2) + 1, l1 + l2 - 0.5);
  const u = d.normalize();
  const a = Math.acos(clamp((l1 * l1 + len * len - l2 * l2) / (2 * l1 * len), -1, 1));
  const pv = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u))).normalize();
  return S.clone().add(u.multiplyScalar(l1 * Math.cos(a))).add(pv.multiplyScalar(l1 * Math.sin(a)));
}
/** 손바닥을 아래로 둔 손(손가락 넷이 앞으로). p = 손바닥 가운데 */
const FlatHand: React.FC<{p: V; sd: number}> = ({p, sd}) => (
  <group>
    <Part geo={SPHERE} color={SKIN} line={SKIN_LINE} w={1.8} position={p} scale={[42, 15, 38]} />
    {[-22, -8, 6, 20].map((z, i) => (
      <Seg key={i} a={p.clone().add(v(26, -2, z * sd))} b={p.clone().add(v(62 - Math.abs(i - 1.5) * 6, -8, z * sd * 1.08))} r1={9} r2={8} color={SKIN} line={SKIN_LINE} w={1.6} />
    ))}
    <Seg a={p.clone().add(v(4, -2, -30 * sd))} b={p.clone().add(v(34, -6, -44 * sd))} r1={11} r2={9} color={SKIN} line={SKIN_LINE} w={1.6} />
  </group>
);

/** 쥔 손(마이크 손잡이를 감싼 주먹). p = 주먹 가운데 */
const Fist: React.FC<{p: V; sd: number}> = ({p, sd}) => (
  <group>
    <Part geo={SPHERE} color={SKIN} line={SKIN_LINE} w={1.8} position={p} scale={[36, 44, 34]} />
    {[-24, -8, 8, 24].map((y, i) => (
      <Part key={i} geo={SPHERE} color={SKIN} line={SKIN_LINE} w={1.4} position={p.clone().add(v(26, y, 18 * sd))} scale={[13, 10, 12]} />
    ))}
    <Seg a={p.clone().add(v(0, 26, -20 * sd))} b={p.clone().add(v(28, 34, -6 * sd))} r1={11} r2={9} color={SKIN} line={SKIN_LINE} w={1.4} />
  </group>
);

export type HumanProps = {
  /** 머리 가운데(미터, 본당 좌표) */
  p: [number, number, number];
  /** 0 = 무대 쪽(-z)을 본다 */
  yaw?: number;
  shirt: string;
  shirt2: string;
  hair: string;
  /** 'lap' = 무릎 위에 손, 'desk' = 앞 책상(머리보다 아래 desk mm, 앞 reach mm)에 손을 얹는다 */
  pose?: 'lap' | 'desk' | 'sing' | 'drum';
  /** 'drum'에서 [오른손, 왼손] 주먹 가운데(몸 좌표 mm) */
  hands?: [[number, number, number], [number, number, number]];
  /** 'drum'에서 손마다 스틱이 뻗는 방향(몸 좌표, 길이 무관). null이면 스틱 없음 */
  sticks?: [[number, number, number] | null, [number, number, number] | null];
  /** 'sing'에서 마이크 손잡이를 쥔 오른손 자리(몸 좌표 mm) */
  grip?: [number, number, number];
  reach?: number;
  desk?: number;
  /** 헤드폰: null이면 없음, 숫자면 머리 위로 떠 있는 높이(mm, 0이면 씌워진 자리) */
  hp?: number | null;
};

const STICK = '#d8b98a';
export const Human: React.FC<HumanProps> = ({p, yaw = 0, shirt, shirt2, hair, pose = 'lap', reach = 420, desk = 300, hp = null, grip = [270, -150, 30], hands: dh, sticks}) => {
  const neck = NECK;
  const neckTop = onHead(170, -62, -30).p;
  const sing = pose === 'sing';
  const drum = pose === 'drum' && !!dh;
  const hands = [1, -1].map((sd, i) => (drum ? v(...dh![i]) : sing ? (sd > 0 ? v(...grip) : v(0, -770, -150)) : pose === 'desk' ? v(reach, -desk, sd * 150) : v(230, -560, sd * 120)));
  return (
    <group position={p} rotation={[0, yaw + Math.PI / 2, 0]} scale={K}>
      {/* 몸통(셔츠)·어깨·깃·목 */}
      <group position={neck}>
        <Part geo={TORSO_GEO} color={shirt} line={INK} w={2.6} position={[-6, -8, 0]} scale={[0.7, 1.35, 1.42]} />
        {[SHOULDER, -SHOULDER].map((zz) => (
          <Part key={zz} geo={SPHERE} color={shirt} line={INK} w={2.4} position={[2, -48, zz]} scale={[46, 44, 48]} />
        ))}
        <Part geo={COLLAR} color={shirt2} line={INK} w={2} position={[4, 2, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.82, 1, 1]} />
        {/* 등 가운데 주름 하나(뒷모습이 판판해 보이지 않게) */}
        <Part geo={BOX} color={shirt2} line={null} position={[-74, -170, 0]} scale={[4, 200, 5]} />
      </group>
      <Seg a={neck.clone().add(v(6, 4, 0))} b={neckTop} r1={40} r2={37} color={SKIN} line={SKIN_LINE} w={2.4} />
      {/* 팔: 어깨 → 팔꿈치(바깥·아래로 굽음) → 손 */}
      {[1, -1].map((sd, i) => {
        const S = neck.clone().add(v(4, -50, sd * SHOULDER));
        const W = drum ? hands[i].clone().add(v(-30, 0, 0)) : sing ? hands[i].clone().add(sd > 0 ? v(-10, -40, 0) : v(-6, 46, 0)) : hands[i].clone().add(v(-40, 6, 0));
        const E = ik(S, W, L1, L2, drum ? v(-0.3, -1, sd * 0.9) : sing ? (sd > 0 ? v(-0.2, -1, 0.9) : v(-1, 0, -0.3)) : v(-0.4, -1, sd * 0.6));
        const st = drum && sticks ? sticks[i] : null;
        return (
          <group key={sd}>
            <Seg a={S} b={E} r1={40} r2={34} color={shirt} line={INK} />
            <Seg a={E} b={W} r1={34} r2={28} color={shirt} line={INK} />
            {drum ? <Fist p={hands[i]} sd={sd} /> : sing ? (sd > 0 ? <Fist p={hands[i]} sd={sd} /> : <Part geo={SPHERE} color={SKIN} line={SKIN_LINE} w={1.8} position={hands[i]} scale={[30, 48, 26]} />) : <FlatHand p={hands[i]} sd={sd} />}
            {st ? <Seg a={hands[i].clone().sub(v(...st).normalize().multiplyScalar(60))} b={hands[i].clone().add(v(...st).normalize().multiplyScalar(440))} r1={11} r2={8} color={STICK} line={INK} w={1.8} /> : null}
          </group>
        );
      })}
      {/* 다리: 앉음(엉덩이 → 무릎 → 발) 또는 섬(곧게, 머리 가운데에서 발바닥까지 약 1.6 m) */}
      {[1, -1].map((sd) => {
        const hip = v(-30, -700, sd * 90);
        const knee = sing ? v(-6, -1260, sd * 96) : v(380, -760, sd * 100);
        const foot = sing ? v(-20, -1800, sd * 104) : v(400, -1180, sd * 110);
        return (
          <group key={'l' + sd}>
            <Seg a={hip} b={knee} r1={62} r2={52} color={PANTS} line={INK} />
            <Seg a={knee} b={foot} r1={50} r2={42} color={PANTS} line={INK} />
            <Part geo={SPHERE} color="#25282d" line={INK} w={1.8} position={foot.clone().add(v(50, -20, 0))} scale={[95, 40, 48]} />
          </group>
        );
      })}
      {sing ? <Part geo={SPHERE} color={PANTS} line={INK} w={2.4} position={[-24, -650, 0]} scale={[70, 90, 150]} /> : null}
      <Head hair={hair} mouth={sing} />
      {hp !== null ? <Headphones3D drop={hp} /> : null}
    </group>
  );
};
