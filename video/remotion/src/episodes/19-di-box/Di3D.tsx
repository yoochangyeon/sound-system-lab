import {ThreeCanvas} from '@remotion/three';
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// 19 DI 박스 · 55 플러그 · XLR 플러그: three.js 툰 3D(고침 4, 2026-12-15). 고침 5(2026-12-16): 상자는 패시브 DI 대표 기종(ProDI 계열) 생김새(진한 초록 몸통 · U자 바닥 날개 · 흰 PAD 단추), 제품 이름 · 로고 · 원산지 글자는 그리지 않는다. 외부 모델 · 텍스처 파일 없이 코드로 빚는다. 로고 · 모델명 없음.
// 사용자: 「박스 저 구멍에 라인이 제대로 들어가는것으로 되어야해 … 힘들면 three.js 같은것을 사용해서 다시만들어」.
// 그래서 플러그 축은 잭이 난 끝판에 수직(3D 축 그대로)이고, 금속 축은 잭 안(상자 속)에 들어가 깊이로 가려진다.
// 좌표(1 ≈ 0.31mm, 55 플러그 금속 축 굵기 20 = 6.35mm): x = 상자 길이(0 입력 끝 → L 출력 끝), y = 위(바닥 0), z = 폭(0 뒤 → W 앞).
// 카메라는 직교(orthographic)라 3D 점 → 화면 점이 일차식이다. project()가 SVG 위 이름 · 구슬 · 손가락 자리를 같은 식으로 낸다.
// 그림 칸은 <foreignObject>에 캔버스를 넣어 SVG 그룹 안에 그대로 둔다(카메라 확대 · 장면 바꿈 변환을 SVG와 같이 받는다).

type P3 = [number, number, number];
export const L = 460, W = 270, H = 150, PAD = 8, LIP = 14;
const YC = PAD + H / 2;
const PANEL_IN = LIP - 2.5; // 입력 끝판 겉면 x(가장자리 테보다 11.5 들어가 있다)
export const PANEL_OUT = L - PANEL_IN;
const JACK_FRONT = PANEL_IN - 16; // 잭 너트 앞면 x
export const JACK = {input: [0, 84, 80] as P3, thru: [0, 84, 190] as P3, pad: [0, 50, W / 2] as P3};
export const OUT = {xlr: [0, 80, 186] as P3, lift: [0, 80, 78] as P3};
const XLR_NOSE = PANEL_OUT + 3.5; // XLR 플러그 앞코 x(겉테 속 9)
const XLR_OUT_LEN = 120; // xlrIns 0일 때 XLR 플러그가 빠져 있는 길이

// ── 시점 ──
// az: 카메라가 +x축에서 +z 쪽으로 돈 각, el: 내려다보는 각. S: 3D 1 → 화면 px. T(3D) → C(화면). box: 캔버스 칸(화면)
export type View = {az: number; el: number; S: number; T: P3; C: [number, number]; box: [number, number, number, number]};
export const VIEW_IN: View = {az: 135, el: 22, S: 1.1, T: [0, 0, 0], C: [232, 992], box: [-40, 520, 1160, 760]};
export const VIEW_OUT: View = {az: 24, el: 16, S: 1.62, T: [L, 0, W], C: [148, 1040], box: [20, 480, 1060, 760]};

const basis = (v: View) => {
  const az = (v.az * Math.PI) / 180, el = (v.el * Math.PI) / 180;
  const b: P3 = [Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)];
  const n = Math.hypot(b[2], b[0]);
  const r: P3 = [b[2] / n, 0, -b[0] / n];
  const u: P3 = [b[1] * r[2] - b[2] * r[1], b[2] * r[0] - b[0] * r[2], b[0] * r[1] - b[1] * r[0]];
  return {b, r, u};
};
const dot = (a: P3, c: P3) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2];
const sub = (a: P3, c: P3): P3 => [a[0] - c[0], a[1] - c[1], a[2] - c[2]];
/** 3D 점 → 화면 점(그 시점의 SVG 좌표) */
export const project = (v: View, p: P3): [number, number] => {
  const {r, u} = basis(v);
  const d = sub(p, v.T);
  return [v.C[0] + v.S * dot(d, r), v.C[1] - v.S * dot(d, u)];
};
/** 3D 방향 → 화면 방향(길이 포함) */
const pdir = (v: View, d: P3): [number, number] => {
  const {r, u} = basis(v);
  return [v.S * dot(d, r), -v.S * dot(d, u)];
};
/** 면 위 글자 변환: 면 위 원점 o, 글자 오른쪽 a, 아래 c(3D 단위 벡터) → SVG matrix */
export const faceM = (v: View, o: P3, a: P3, c: P3) => {
  const [e, f] = project(v, o);
  const [aa, bb] = pdir(v, a);
  const [cc, dd] = pdir(v, c);
  return `matrix(${aa.toFixed(4)} ${bb.toFixed(4)} ${cc.toFixed(4)} ${dd.toFixed(4)} ${e.toFixed(2)} ${f.toFixed(2)})`;
};
/** 입력 끝판 위 점(z, y) · 출력 끝판 위 점 */
export const inPt = (v: View, z: number, y: number, dx = 0) => project(v, [PANEL_IN - dx, y, z]);
export const outPt = (v: View, z: number, y: number, dx = 0) => project(v, [PANEL_OUT + dx, y, z]);

// ── 55 플러그 자리: ins 1 = 끝까지 꽂힘(받침이 잭 너트에 닿는다), 0 = 팁이 너트 앞 OUT55만큼 밖 ──
const OUT55 = 150;
const tipX = (ins: number) => JACK_FRONT + 104 - OUT55 * (1 - ins);
/** 55 플러그 팁 · 꼬리 끝(고무 끝) · 축 방향(화면) */
export const plug55 = (v: View, ins: number) => {
  const tx = tipX(ins);
  const [, jy, jz] = JACK.input;
  return {tip: project(v, [tx, jy, jz]), tail: project(v, [tx - 316, jy, jz]), body: project(v, [tx - 180, jy, jz]), axis: pdir(v, [1, 0, 0])};
};
/** 55 선(긴 것): 꼬리에서 −x로 나와 바닥으로 내려 앞 왼쪽으로 */
const curve55 = (ins: number) => {
  const bx = tipX(ins) - 314;
  const [, jy, jz] = JACK.input;
  const f = 9 - jy; // 바닥에 누운 선의 높이
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(bx, jy, jz),
    new THREE.Vector3(bx - 60, jy - 2, jz + 4),
    new THREE.Vector3(bx - 125, jy + f * 0.62, jz + 30),
    new THREE.Vector3(bx - 175, jy + f, jz + 95),
    new THREE.Vector3(bx - 260, jy + f, jz + 260),
    new THREE.Vector3(bx - 400, jy + f, jz + 520),
    new THREE.Vector3(bx - 520, jy + f, jz + 1000),
    new THREE.Vector3(bx - 600, jy + f, jz + 2200),
  ]);
};
/** 55 선 위 점(화면), u 0 = 바닥 먼 끝, 1 = 플러그 꼬리 */
export const along55 = (v: View, ins: number, u: number) => {
  const p = curve55(ins).getPoint(1 - u);
  return project(v, [p.x, p.y, p.z]);
};
/** XLR 플러그 · 선 */
const xlrTail = () => XLR_NOSE + 218;
/** XLR 선: 꼬리에서 +x로 나와 바닥으로 내린다. 입력 끝 시점(in)에서는 상자 옆을 따라 앞으로 돌아와 화면 아래로, 출력 끝 시점(out)에서는 앞으로 처져 화면 아래로 */
const curveXlr = (front: boolean) => {
  const bx = xlrTail();
  const [, y, z] = OUT.xlr;
  const f = 12 - y;
  const P = (dx: number, dy: number, dz: number) => new THREE.Vector3(bx + dx, y + dy, z + dz);
  return new THREE.CatmullRomCurve3(
    front
      ? [P(0, 0, 0), P(22, -10, 2), P(32, f * 0.55, 14), P(30, f, 40), P(-80, f, 150), P(-260, f, 330), P(-540, f, 680), P(-900, f, 1300)]
      : [P(0, 0, 0), P(55, -3, 6), P(105, f * 0.6, 40), P(130, f, 120), P(150, f, 330), P(165, f, 700), P(175, f, 1100), P(185, f, 2200)],
  );
};
export const alongXlr = (v: View, u: number) => {
  const p = curveXlr(v.az > 90).getPoint(u);
  return project(v, [p.x, p.y, p.z]);
};
export const xlrPlug = (v: View) => {
  const [, y, z] = OUT.xlr;
  return {tail: project(v, [xlrTail(), y, z]), mid: project(v, [XLR_NOSE + 80, y, z]), axis: pdir(v, [1, 0, 0])};
};

// 상자 8 꼭짓점의 화면 겉모양(볼록 껍질) · 바닥 자리
const WING = 30; // 바닥 날개가 몸통 옆으로 나온 폭
const CORNERS: P3[] = [0, L].flatMap((x) => [0, H + PAD].flatMap((y) => [0, W].map((z) => [x, y, z] as P3)));
const hull = (pts: [number, number][]) => {
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [], up: [number, number][] = [];
  for (const p of s) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  for (const p of [...s].reverse()) {
    while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
    up.push(p);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};
export const hullOf = (v: View) => hull(CORNERS.map((p) => project(v, p)));
/** 상자 + 바닥 날개의 겉모양(커버의 밝은 테두리용): 몸통 껍질과 날개 사다리꼴 기둥 껍질 둘 */
const WING_PTS: P3[] = [6, L - 6].flatMap((x) => [[x, 0, -WING], [x, 4, -WING], [x, 74, -2], [x, 0, W + WING], [x, 4, W + WING], [x, 74, W + 2]] as P3[]);
const pathOf = (pts: [number, number][]) => 'M' + hull(pts).map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L') + ' Z';
export const silhouettePath = (v: View) => pathOf(CORNERS.map((p) => project(v, p))) + ' ' + pathOf(WING_PTS.map((p) => project(v, p)));
export const hullPath = (v: View) => 'M' + hullOf(v).map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L') + ' Z';
/** 상자의 화면 범위(플러그 · 선 빼고) */
export const boundsOf = (v: View) => {
  const h = hullOf(v);
  const xs = h.map((p) => p[0]), ys = h.map((p) => p[1]);
  return {x0: Math.min(...xs), x1: Math.max(...xs), top: Math.min(...ys), bot: Math.max(...ys)};
};

// ── 재질: 3단 툰 그늘 + 먹색 외곽선(13편 Speaker3D.tsx와 같은 방식) ──
const GRAD = (() => {
  const d = new Uint8Array([138, 200, 255]);
  const tex = new THREE.DataTexture(d, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
})();
const toonCache = new Map<string, THREE.MeshToonMaterial>();
const toon = (color: string) => {
  let m = toonCache.get(color);
  if (!m) {
    m = new THREE.MeshToonMaterial({color, gradientMap: GRAD});
    toonCache.set(color, m);
  }
  return m;
};
const lineCache = new Map<string, THREE.ShaderMaterial>();
const outline = (w: number) => {
  const key = String(w);
  let m = lineCache.get(key);
  if (!m) {
    m = new THREE.ShaderMaterial({
      uniforms: {color: {value: new THREE.Color('#15171a')}, thick: {value: w}},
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
};

// 색(왼쪽 위 빛을 받으면 윗면이 가장 밝고, 끝판 · 앞면 순으로 어두워진다). 고침 5: 패시브 DI 대표 기종(ProDI 계열)의 진한 초록 강철
const GREEN = '#1c6e50';
const GREEN_D = '#155c42'; // 파인 끝판 · 바닥 날개(몸통보다 한 단 어둡게)
const GREEN_TOP = '#2f8f6a'; // 빛을 받는 윗면(바탕 초록과 갈리게 한 단 밝게)
const PRINT = '#f4f6f2'; // 윗면 테두리 · 누름 단추(흰 인쇄 · 흰 단추)
const RUBBER = '#2a2e33';
const METAL = '#d3d8de';
const METAL_D = '#a9b0b8';
const HOLE = '#0d0f11';

const Part: React.FC<{
  geo: THREE.BufferGeometry;
  fill?: THREE.BufferGeometry;
  color: string;
  w?: number | null;
  position?: P3;
  rotation?: P3;
  scale?: P3;
}> = ({geo, fill, color, w = 1.8, position, rotation, scale}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh geometry={fill ?? geo} material={toon(color)} />
    {w ? <mesh geometry={geo} material={outline(w)} /> : null}
  </group>
);

// ── 모양(한 번만 만든다) ──
const rrect = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
};
const G = (() => {
  // 끝 테(가운데가 뚫린 둥근 네모를 x 방향으로 LIP만큼 민 것): 끝판이 테 안으로 11.5 들어가 보인다
  const ring = rrect(W, H, 18);
  const hole = rrect(W - 44, H - 40, 10);
  ring.holes.push(hole as unknown as THREE.Path);
  const frame = new THREE.ExtrudeGeometry(ring, {depth: LIP - 4, bevelEnabled: true, bevelThickness: 2, bevelSize: 2, bevelSegments: 3, curveSegments: 10});
  const lathe = (pts: [number, number][], seg = 44) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  return {
    frame,
    body: new RoundedBoxGeometry(L - 2 * LIP + 6, H - 8, W - 8, 4, 10),
    plate: new THREE.BoxGeometry(2, H - 40, W - 44),
    // 바닥 날개: 몸통 아래를 받쳐 옆면을 타고 오르는 U자 판, 바닥에서 바깥으로 벌어진다(단면을 x로 민다)
    wing: (() => {
      const s = new THREE.Shape();
      const o = 30, t = 5, top = 74;
      s.moveTo(-o, 0);
      s.lineTo(W + o, 0);
      s.lineTo(W + o, 3.5);
      s.quadraticCurveTo(W + t, 5, W + 2, 36);
      s.lineTo(W + 2, top);
      s.lineTo(W - 3, top);
      s.lineTo(W - 3, 30);
      s.quadraticCurveTo(W - 3, t, W - 22, t);
      s.lineTo(22, t);
      s.quadraticCurveTo(3, t, 3, 30);
      s.lineTo(3, top);
      s.lineTo(-2, top);
      s.lineTo(-2, 36);
      s.quadraticCurveTo(-t, 5, -o, 3.5);
      s.lineTo(-o, 0);
      return new THREE.ExtrudeGeometry(s, {depth: L - 12, bevelEnabled: true, bevelThickness: 1.5, bevelSize: 1.2, bevelSegments: 2, curveSegments: 12});
    })(),
    // 윗면 흰 테두리(인쇄 자리만, 글자 · 로고 없음)
    border: (() => {
      const ring = rrect(L - 2 * LIP - 40, W - 58, 12);
      ring.holes.push(rrect(L - 2 * LIP - 48, W - 66, 9) as unknown as THREE.Path);
      return new THREE.ExtrudeGeometry(ring, {depth: 0.6, bevelEnabled: false, curveSegments: 10});
    })(),
    topScrew: new THREE.CylinderGeometry(7, 7, 2.4, 20),
    topSheet: new THREE.BoxGeometry(L - 24, 1, W - 22),
    // 55 잭: 받침 와셔 · 육각 너트 · 나사 목 · 구멍
    washer: new THREE.CylinderGeometry(26, 26, 3, 40),
    nut: new THREE.CylinderGeometry(21, 21, 9, 6),
    bush: new THREE.CylinderGeometry(15, 15, 4, 32),
    hole: new THREE.CylinderGeometry(10.6, 10.6, 1, 28),
    // 55 플러그(팁이 +y, 팁 끝 y 0): 고무 꼬리 · 금속 몸통 · 받침 · 금속 축 · 검은 띠 · 팁
    boot: lathe([[0, -316], [9.5, -316], [12, -312], [18.5, -240], [19.5, -236]]),
    plugBody: lathe([[19.5, -236], [20, -233], [20, -125], [18, -121], [14, -111], [13, -110], [13, -104], [10, -104], [10, -32]]),
    band: lathe([[10.05, -32.4], [10.05, -24.6]], 32),
    tip: lathe([[10, -25], [10, -16], [6.5, -15.5], [6.5, -11.5], [10, -11], [9.3, -7], [6.8, -3.6], [3.4, -0.9], [0, 0]]),
    knurl: new THREE.TorusGeometry(20.2, 1, 6, 40),
    // XLR: 겉 네모 판 · 둥근 겉테(속 r 29.5), 플러그(앞코 y 0 → 꼬리 y 218, +y가 밖)
    flange: new RoundedBoxGeometry(3, 76, 76, 2, 6),
    shell: lathe([[29.5, 0], [33.5, 0], [34, 1], [34, 11], [33, 12], [29.5, 12]]),
    xlrBody: lathe([[0, 0], [27, 0], [29, 2], [29, 140], [27, 146], [25, 150]]),
    xlrBoot: lathe([[25, 150], [24, 152], [14.5, 214], [13, 218], [0, 218]]),
    latch: new RoundedBoxGeometry(24, 7, 13, 2, 3),
    screw: new THREE.CylinderGeometry(4.5, 4.5, 2, 16),
    // XLR OUT은 수 단자: 겉테 속 금속 핀 셋(검수 12-16: 핀이 없는 구멍으로 보였다)
    pin: new THREE.CylinderGeometry(3.2, 3.2, 11, 16),
    // 땅 끊기 단추: 테 · 누름 머리
    bezel: new THREE.CylinderGeometry(28, 28, 4, 40),
    button: new THREE.CylinderGeometry(20, 20, 12, 40),
    // PAD 누름 단추: 검은 테 · 흰 머리(끝판에서 튀어나온 짧은 기둥)
    padRing: new THREE.CylinderGeometry(12, 12, 3, 28),
    padCap: new THREE.CylinderGeometry(9, 9, 22, 28),
  };
})();
/** 평평한 면의 법선을 한 방향으로(둥근 상자 면에 대각선 그늘 띠가 생기지 않게). 외곽선은 매끈한 원래 모양으로 */
const facet = (g: THREE.BufferGeometry) => {
  const f = g.toNonIndexed();
  f.computeVertexNormals();
  return f;
};
const BODY_F = facet(G.body);
const tube = (c: THREE.Curve<THREE.Vector3>, r: number) => new THREE.TubeGeometry(c, 90, r, 16, false);

const RX: P3 = [0, 0, -Math.PI / 2]; // 기둥(y축) → x축(+y가 +x로)
const RXN: P3 = [0, 0, Math.PI / 2]; // +y가 −x로

/** 3D DI 박스. ins: 55 플러그 꽂힌 정도(null이면 없음). xlr: 출력 XLR 플러그. lift: 땅 끊기 눌린 정도. res: 캔버스 해상도 배수 */
export const Di3D: React.FC<{v: View; ins?: number | null; xlr?: boolean; xlrIns?: number; lift?: number; res?: number; cable55?: boolean; cableXlr?: boolean; labels?: boolean; shadow?: boolean}> = ({
  v,
  ins = null,
  xlr = false,
  xlrIns = 1,
  lift = 0,
  res = 1.5,
  cable55 = true,
  cableXlr = true,
  labels = true,
  shadow = true,
}) => {
  const [fx, fy, fw, fh] = v.box;
  const {b, r, u} = basis(v);
  const cam = useMemo(() => {
    const o = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 8000);
    (o as unknown as {manual: boolean}).manual = true;
    return o;
  }, []);
  const T = new THREE.Vector3(...v.T);
  cam.position.copy(T.clone().add(new THREE.Vector3(...b).multiplyScalar(3000)));
  cam.up.set(0, 1, 0);
  cam.lookAt(T);
  cam.left = (fx - v.C[0]) / v.S;
  cam.right = (fx + fw - v.C[0]) / v.S;
  cam.top = (v.C[1] - fy) / v.S;
  cam.bottom = (v.C[1] - fy - fh) / v.S;
  cam.updateProjectionMatrix();
  // 빛: 화면 왼쪽 위 앞
  const ld = new THREE.Vector3(...r).multiplyScalar(-0.55).add(new THREE.Vector3(...u).multiplyScalar(0.75)).add(new THREE.Vector3(...b).multiplyScalar(0.6)).normalize();
  const lp = T.clone().add(ld.multiplyScalar(3000));

  const geo55 = useMemo(() => (ins === null || !cable55 ? null : tube(curve55(ins), 9)), [ins, cable55]);
  const geoX = useMemo(() => (xlr && cableXlr ? tube(curveXlr(v.az > 90), 12) : null), [xlr, cableXlr, v.az]);
  const tx = ins === null ? 0 : tipX(ins);
  const [, jy, jz] = JACK.input;
  const [, oy, oz] = OUT.xlr;
  const [, ly, lz] = OUT.lift;
  const press = 6 * Math.min(1, Math.max(0, lift));
  // XLR 플러그가 빠진 만큼(축 +x로, 선도 같이 옮긴다). 1 = 끝까지 꽂혀 걸쇠가 걸린 자리
  const xOut = XLR_OUT_LEN * (1 - Math.min(1, Math.max(0, xlrIns)));
  const outEnd = v.az < 90; // 출력 끝을 보는 시점(시점을 돌리는 중에도 같은 식으로 가른다)

  const jack = (z: number, y: number, key: string) => (
    <group key={key} position={[PANEL_IN, y, z]}>
      <Part geo={G.washer} color={METAL_D} rotation={RXN} position={[-1.5, 0, 0]} w={1.4} />
      <Part geo={G.nut} color={METAL} rotation={[Math.PI / 2, 0, Math.PI / 2]} position={[-7.5, 0, 0]} w={1.6} />
      <Part geo={G.bush} color={METAL_D} rotation={RXN} position={[-14, 0, 0]} w={1.2} />
      <Part geo={G.hole} color={HOLE} rotation={RXN} position={[-16.2, 0, 0]} w={null} />
    </group>
  );

  // 끝판 글자: 흰 인쇄 글자 + 흰 네모 테(대표 기종의 끝판 인쇄 꼴)
  const box = (x: number, y: number, size: number, s: string) => {
    const w = s.length * size * 0.68 + 12;
    return (
      <g key={s}>
        <rect x={x - w / 2} y={y - size * 0.92} width={w} height={size * 1.22} rx={2} fill="none" stroke="#fff" strokeWidth={1.6} />
        <text x={x} y={y}>{s}</text>
      </g>
    );
  };
  const foot = CORNERS.filter((p) => p[1] === 0).map((p) => project(v, [p[0], 0, p[2] === 0 ? -WING : W + WING]));
  const footD = (dx: number, dy: number, g: number) => {
    const c = foot.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]);
    return 'M' + [foot[0], foot[1], foot[3], foot[2]].map((p) => `${(c[0] + (p[0] - c[0]) * g + dx).toFixed(1)} ${(c[1] + (p[1] - c[1]) * g + dy).toFixed(1)}`).join(' L') + ' Z';
  };

  return (
    <g>
      {shadow ? (
        <g fill="#15171a">
          <path d={footD(18, 12, 1.08)} opacity={0.16} filter="url(#sh-soft)" />
          <path d={footD(5, 3, 1.0)} opacity={0.34} filter="url(#sh-contact)" />
        </g>
      ) : null}
      <foreignObject x={fx} y={fy} width={fw} height={fh}>
        <ThreeCanvas width={fw} height={fh} orthographic flat camera={cam} dpr={res} gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}} style={{width: fw, height: fh}}>
          <ambientLight intensity={1.05} />
          <directionalLight position={[lp.x, lp.y, lp.z]} intensity={2.1} />
          {/* 바닥 날개(U자 판) · 몸통 · 윗면 흰 테두리와 나사 둘 */}
          <Part geo={G.wing} color={GREEN_D} position={[L - 6, 0, 0]} rotation={[0, -Math.PI / 2, 0]} w={1.6} />
          <Part geo={G.body} fill={BODY_F} color={GREEN} position={[L / 2, YC, W / 2]} w={2} />
          <Part geo={G.topSheet} color={GREEN_TOP} position={[L / 2, PAD + H - 4 + 0.3, W / 2]} w={null} />
          <Part geo={G.border} color={PRINT} position={[L / 2, PAD + H - 4 + 1.2, W / 2]} rotation={[-Math.PI / 2, 0, 0]} w={null} />
          {[0.36, 0.7].map((f) => (
            <Part key={f} geo={G.topScrew} color={HOLE} position={[L * f, PAD + H - 4 + 1.6, W - 40]} w={null} />
          ))}
          {/* 양 끝 테 + 파인 끝판 */}
          <Part geo={G.frame} color={GREEN} position={[0, YC, W / 2]} rotation={[0, Math.PI / 2, 0]} w={2} />
          <Part geo={G.frame} color={GREEN} position={[L - LIP + 4, YC, W / 2]} rotation={[0, Math.PI / 2, 0]} w={2} />
          <Part geo={G.plate} color={GREEN_D} position={[PANEL_IN + 1, YC, W / 2]} w={null} />
          <Part geo={G.plate} color={GREEN_D} position={[PANEL_OUT - 1, YC, W / 2]} w={null} />
          {/* 입력 끝: INPUT · THRU 잭, 사이 아래 PAD 흰 누름 단추 */}
          {jack(JACK.input[2], JACK.input[1], 'in')}
          {jack(JACK.thru[2], JACK.thru[1], 'thru')}
          <Part geo={G.padRing} color={RUBBER} rotation={RXN} position={[PANEL_IN - 1.5, JACK.pad[1], JACK.pad[2]]} w={1.2} />
          <Part geo={G.padCap} color={PRINT} rotation={RXN} position={[PANEL_IN - 11, JACK.pad[1], JACK.pad[2]]} w={1.4} />
          {/* 출력 끝: XLR OUT(겉 네모 판 + 둥근 겉테, 나사 둘), GROUND LIFT 누름단추 */}
          <group position={[PANEL_OUT, oy, oz]}>
            <Part geo={G.flange} color={METAL_D} position={[1.5, 0, 0]} w={1.4} />
            {[
              [-28, 28],
              [28, -28],
            ].map(([dy, dz]) => (
              <Part key={dy} geo={G.screw} color={METAL} rotation={RX} position={[3.5, dy, dz]} w={1} />
            ))}
            <Part geo={G.shell} color={METAL} rotation={RX} position={[3, 0, 0]} w={1.4} />
            {!xlr || xOut > 1 ? (
              <>
                <Part geo={G.hole} color={HOLE} rotation={RX} position={[4, 0, 0]} scale={[2.75, 1, 2.75]} w={null} />
                {[
                  [9, -11],
                  [9, 11],
                  [-12, 0],
                ].map(([dy, dz]) => (
                  <Part key={dy * 100 + dz} geo={G.pin} color={METAL} rotation={RX} position={[9.5, dy, dz]} w={0.8} />
                ))}
              </>
            ) : null}
          </group>
          <group position={[PANEL_OUT, ly, lz]}>
            <Part geo={G.bezel} color={RUBBER} rotation={RX} position={[2, 0, 0]} w={1.4} />
            <Part geo={G.button} color={lift > 0.5 ? '#d9ddd6' : PRINT} rotation={RX} position={[4 + 6 - press, 0, 0]} w={1.6} />
          </group>
          {/* 55 플러그: 팁이 +x(잭 안)로. 받침까지 꽂히면 금속 축 · 팁은 상자 속에 있어 끝판 · 너트에 가려진다 */}
          {ins !== null ? (
            <group position={[tx, jy, jz]} rotation={RX}>
              <Part geo={G.boot} color={RUBBER} w={1.8} />
              <Part geo={G.plugBody} color={METAL} w={1.8} />
              <Part geo={G.band} color={RUBBER} w={null} />
              <Part geo={G.tip} color={METAL} w={1.4} />
              {[-224, -138].map((y) => (
                <Part key={y} geo={G.knurl} color={RUBBER} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} w={null} />
              ))}
            </group>
          ) : null}
          {geo55 ? <Part geo={geo55} color={RUBBER} w={1.8} /> : null}
          {/* XLR 암 플러그: 앞코가 겉테 속으로 들어가 있다. 걸쇠 단추는 위 */}
          {xlr ? (
            <group position={[XLR_NOSE + xOut, oy, oz]} rotation={RX}>
              <Part geo={G.xlrBody} color={METAL} w={1.8} />
              <Part geo={G.xlrBoot} color={RUBBER} w={1.8} />
              <Part geo={G.latch} color={RUBBER} position={[-28.5, 46, 0]} rotation={[0, 0, Math.PI / 2]} w={1.2} />
            </group>
          ) : null}
          {geoX ? <Part geo={geoX} color={RUBBER} position={[xOut, 0, 0]} w={1.8} /> : null}
        </ThreeCanvas>
      </foreignObject>
      {labels ? (
        <g fill="#fff" fontWeight={800} textAnchor="middle" opacity={0.88}>
          {/* 입력 끝판 글자(끝판 면에 붙어 원근을 따른다) */}
          {outEnd ? null : (
            <g transform={faceM(v, [PANEL_IN - 0.5, 0, 0], [0, 0, 1], [0, -1, 0])} fontSize={17}>
              {box(JACK.input[2], -122, 17, 'INPUT')}
              {box(JACK.thru[2], -122, 17, 'THRU')}
              {box(JACK.pad[2], -69, 13, 'PAD')}
            </g>
          )}
          {outEnd ? (
            <g transform={faceM(v, [PANEL_OUT + 0.5, 0, W], [0, 0, -1], [0, -1, 0])} fontSize={15}>
              {box(W - OUT.xlr[2], -124, 15, 'XLR OUT')}
              {box(W - OUT.lift[2], -122, 15, 'GROUND LIFT')}
            </g>
          ) : null}
        </g>
      ) : null}
    </g>
  );
};
