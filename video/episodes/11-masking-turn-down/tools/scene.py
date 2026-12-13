"""11 그림 A(고침 5): 무대 3D를 코드로 빚어 Blender Cycles로 그린다. 고침 4의 three.js 툰 무대(Stage3D.tsx, Git 이력)를
같은 좌표·같은 카메라로 옮기고 재질을 물리 기반으로 바꿨다. 그래서 2D(말풍선·귀 칸·고리·딱지)가 붙는 화면 자리가 고침 4와 거의 같다.

외부 모델·텍스처·HDRI 파일을 쓰지 않는다. 상표 글자·로고·모델명은 넣지 않는다. 사람은 장난감 인형처럼 단순한 생김새(캡슐 몸, 둥근 머리,
조각한 머리카락)에 물리 기반 재질을 입혀 불쾌한 골짜기를 피한다.

쓰는 법(저장소 루트에서, 다른 렌더와 겹치지 않게 tools/render.sh로 부른다):
  ... -- coords                       렌더 없이 화면 좌표만 찍는다(몇 초)
  ... -- test <구간> <장> [표본] [png]   한 장만 그린다
  ... -- seg <구간> [표본]              구간을 다 그린다: assets/3d/<구간>/f_0000.png… 와 좌표 assets/3d/<구간>.json
구간: S1(영상 프레임 9~116: 손 들기·말하기·카메라 물러나기, 108장), B(방송실 카메라에서 입 벌림 셋, s8 말풍선), Z(방송실 카메라 쉼을 2배 크기로, 확대 전환용 1장)
좌표: three.js와 같다(미터, x 오른쪽, y 위, z 객석 쪽). Blender로 넣을 때 (x, y, z) → (x, -z, y)로 바꾼다.
화면 좌표: 영상 1080×1920에서 판 자리(x 30~1050, y 390~1290)에 렌더 1360×1200을 3/4배로 깐다.
"""
import bpy, bmesh, math, os, sys, json, time
from mathutils import Vector, Matrix, Quaternion

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
JOB = ARGS[0] if ARGS else "coords"
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, "../assets/3d"))
VIEW = (30, 390, 1020, 900)
RES = (1360, 1200)
SAMPLES = 64

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
col = scene.collection

# three 좌표 → Blender 좌표(고유 회전, det +1)
C4 = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))


def tb(p):
    return Vector((p[0], -p[2], p[1]))


def V(x=0.0, y=0.0, z=0.0):
    return Vector((x, y, z))


def clamp(x, a, b):
    return min(b, max(a, x))


def T(p):
    return Matrix.Translation(Vector(p))


def S(s):
    if isinstance(s, (int, float)):
        s = (s, s, s)
    return Matrix.Diagonal((s[0], s[1], s[2], 1.0))


def Rq(q):
    return q.to_matrix().to_4x4()


def Ry(a):
    return Matrix.Rotation(a, 4, 'Y')


def Rx(a):
    return Matrix.Rotation(a, 4, 'X')


def Rz(a):
    return Matrix.Rotation(a, 4, 'Z')


def basis(x, y, z):
    return Matrix((x, y, z)).transposed().to_quaternion()


def q_from_y(d):
    return Vector((0, 1, 0)).rotation_difference(d.normalized())


def axis_q(axis, deg):
    return Quaternion(Vector(axis), math.radians(deg))


# ---------- 재질 ----------
def mat(name, color, rough, metal=0.0, coat=0.0, coat_rough=0.1, spec=0.5, sheen=0.0, emit=None, emit_k=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    p.inputs["Specular IOR Level"].default_value = spec
    if coat:
        p.inputs["Coat Weight"].default_value = coat
        p.inputs["Coat Roughness"].default_value = coat_rough
    if sheen:
        p.inputs["Sheen Weight"].default_value = sheen
    if emit:
        p.inputs["Emission Color"].default_value = (*emit, 1)
        p.inputs["Emission Strength"].default_value = emit_k
    return m


def bump(m, scale, strength, coord="Object"):
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = scale
    nz.inputs["Detail"].default_value = 6
    nt.links.new(tc.outputs[coord], nz.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = strength
    nt.links.new(nz.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], p.inputs["Normal"])
    return m


def planks(name):
    """무대 바닥 나무 널: 벽돌 무늬 텍스처로 널 줄을 낸다(세계 좌표, 널은 x 방향으로 길다)."""
    m = mat(name, (0.42, 0.27, 0.15), 0.38, coat=0.4, coat_rough=0.12)
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    br = nt.nodes.new("ShaderNodeTexBrick")
    br.inputs["Color1"].default_value = (0.46, 0.30, 0.17, 1)
    br.inputs["Color2"].default_value = (0.36, 0.22, 0.12, 1)
    br.inputs["Mortar"].default_value = (0.14, 0.08, 0.045, 1)
    br.inputs["Scale"].default_value = 1.0
    br.inputs["Mortar Size"].default_value = 0.004
    br.inputs["Brick Width"].default_value = 1.4
    br.inputs["Row Height"].default_value = 0.14
    br.offset = 0.37
    # 메시가 three 좌표(y 위)라 윗면은 (x, z)다. 벽돌 무늬는 벡터의 x·y를 쓰므로 (x, z, y)로 바꿔 넣는다
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    com = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    nt.links.new(sep.outputs[0], com.inputs[0])
    nt.links.new(sep.outputs[2], com.inputs[1])
    nt.links.new(sep.outputs[1], com.inputs[2])
    nt.links.new(com.outputs[0], br.inputs["Vector"])
    nt.links.new(br.outputs["Color"], p.inputs["Base Color"])
    return m


def hexc(h, k=1.0):
    """sRGB 16진 → 선형"""
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(k * (x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c)


M = {
    "skin": mat("skin", hexc("#e2a27e"), 0.5, spec=0.4, coat=0.08, coat_rough=0.35),
    "skin2": mat("skin-shade", hexc("#d39272"), 0.55, spec=0.35),
    "lip": mat("mouth", hexc("#5a1e1e"), 0.5),
    "tongue": mat("tongue", hexc("#c4585c"), 0.45),
    "sclera": mat("sclera", hexc("#f2efe9"), 0.25, coat=0.6, coat_rough=0.05),
    "iris": mat("iris", hexc("#4a2c1d"), 0.3, coat=1.0, coat_rough=0.03),
    "pupil": mat("pupil", hexc("#120c09"), 0.2, coat=1.0, coat_rough=0.03),
    "lash": mat("lash", hexc("#1c1410"), 0.6),
    "brow": mat("brow", hexc("#2a1d17"), 0.7),
    "shoe": mat("shoe", hexc("#202226"), 0.4, coat=0.5, coat_rough=0.2),
    "studio_floor": bump(mat("carpet", hexc("#8f949b"), 0.95, spec=0.2), 260, 0.15),
    "stage": planks("stage-wood"),
    "stage_face": mat("stage-face", hexc("#2a2c30"), 0.7, spec=0.3),
    "wall": mat("wall", hexc("#cfc9bf"), 0.9, spec=0.3),
    "wall2": mat("wall-panel", hexc("#b9b0a2"), 0.85, spec=0.3),
    "wood": mat("guitar-wood", hexc("#b8722f"), 0.35, coat=1.0, coat_rough=0.06),
    "wood_dark": mat("neck-wood", hexc("#4a2e1a"), 0.5, coat=0.5, coat_rough=0.2),
    "hole": mat("sound-hole", hexc("#1a100a"), 0.8),
    "string": mat("string", (0.8, 0.8, 0.8), 0.25, metal=1.0),
    "ink": mat("matte-black", hexc("#26282c"), 0.55, spec=0.35),
    "black_metal": mat("black-metal", hexc("#1d1f22"), 0.4, metal=0.7),
    "tolex": bump(mat("tolex", hexc("#1e1f22"), 0.75, spec=0.3), 400, 0.25),
    "grille_cloth": bump(mat("grille-cloth", hexc("#3b3a38"), 0.95, spec=0.2, sheen=0.3), 900, 0.35),
    "wedge_grille": bump(mat("wedge-grille", hexc("#33363b"), 0.45, metal=0.85), 1400, 0.5),
    "panel_metal": mat("panel-metal", (0.62, 0.62, 0.64), 0.28, metal=1.0),
    "chrome": mat("chrome", (0.9, 0.9, 0.91), 0.08, metal=1.0),
    "satin": mat("satin-metal", (0.72, 0.72, 0.74), 0.3, metal=1.0),
    "plastic": mat("black-plastic", hexc("#222428"), 0.4, spec=0.4),
    "key_white": mat("key-white", hexc("#f4f4f2"), 0.25, coat=0.4, coat_rough=0.05),
    "key_black": mat("key-black", hexc("#141518"), 0.3, coat=0.4, coat_rough=0.05),
    "desk": mat("desk-wood", hexc("#a98a6a"), 0.45, coat=0.3, coat_rough=0.2),
    "mixer": mat("mixer-body", hexc("#2b2e33"), 0.42, metal=0.55),
    "mixer2": mat("mixer-lip", hexc("#3a3e45"), 0.45, metal=0.4),
    "cap_white": mat("fader-cap", hexc("#eceef0"), 0.35, spec=0.5),
    "cap_red": mat("fader-red", hexc("#e8403a"), 0.35, spec=0.5),
    "knob_light": mat("knob-light", hexc("#c4c9cf"), 0.3, metal=0.8),
    "knob_dark": mat("knob-dark", hexc("#565c64"), 0.4, spec=0.4),
    "label": mat("label", hexc("#e9ecef"), 0.6),
    "slot": mat("slot", hexc("#0b0c0e"), 0.8),
    "screen": mat("screen", hexc("#121418"), 0.35, coat=0.3, coat_rough=0.25, emit=hexc("#1d2836"), emit_k=0.6),
    "led": mat("led-green", hexc("#14c476"), 0.3, emit=hexc("#14c476"), emit_k=6.0),
}
CLOTH = {}


def cloth(hexv, sheen=0.4):
    if hexv not in CLOTH:
        CLOTH[hexv] = mat("cloth-" + hexv, hexc(hexv), 0.85, spec=0.3, sheen=sheen)
    return CLOTH[hexv]


HAIRS = {}


def hair_mat(hexv):
    if hexv not in HAIRS:
        HAIRS[hexv] = mat("hair-" + hexv, hexc(hexv), 0.45, spec=0.45, coat=0.35, coat_rough=0.25)
    return HAIRS[hexv]


# ---------- 메시(three 좌표의 지역 꼭짓점) ----------
MESH = {}


def finish_mesh(name, bm, smooth=True):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        me.shade_smooth()
    return me


def lathe_y(name, prof, seg=32):
    """prof [(r, y)]를 y축 둘레로 돌린다(r ≈ 0이면 극점)."""
    bm = bmesh.new()
    rings = []
    for r, y in prof:
        if r < 1e-6:
            rings.append([bm.verts.new((0, y, 0))])
            continue
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * j / seg), y, r * math.sin(2 * math.pi * j / seg))) for j in range(seg)])
    for A, B in zip(rings, rings[1:]):
        if len(A) == 1 and len(B) == 1:
            continue
        if len(A) == 1:
            for j in range(seg):
                bm.faces.new((A[0], B[j], B[(j + 1) % seg]))
        elif len(B) == 1:
            for j in range(seg):
                bm.faces.new((A[(j + 1) % seg], A[j], B[0]))
        else:
            for j in range(seg):
                bm.faces.new((A[j], A[(j + 1) % seg], B[(j + 1) % seg], B[j]))
    return finish_mesh(name, bm)


def sphere_mesh(name, nu=48, nv=32, theta_len=math.pi, fn=None):
    """three SphereGeometry와 같은 꼴(극이 ±y). theta_len < π면 아래가 열린 모자. fn: 꼭짓점을 바꾸는 함수"""
    bm = bmesh.new()
    rows = []
    for iy in range(nv + 1):
        th = theta_len * iy / nv
        if iy == 0:
            rows.append([bm.verts.new((0, 1, 0) if fn is None else fn(V(0, 1, 0)))])
            continue
        if abs(th - math.pi) < 1e-9:
            rows.append([bm.verts.new((0, -1, 0) if fn is None else fn(V(0, -1, 0)))])
            continue
        row = []
        for ix in range(nu):
            ph = 2 * math.pi * ix / nu
            p = V(-math.cos(ph) * math.sin(th), math.cos(th), math.sin(ph) * math.sin(th))
            row.append(bm.verts.new(p if fn is None else fn(p)))
        rows.append(row)
    for A, B in zip(rows, rows[1:]):
        if len(A) == 1:
            for j in range(nu):
                bm.faces.new((A[0], B[(j + 1) % nu], B[j]))
        elif len(B) == 1:
            for j in range(nu):
                bm.faces.new((A[j], A[(j + 1) % nu], B[0]))
        else:
            for j in range(nu):
                bm.faces.new((A[j], A[(j + 1) % nu], B[(j + 1) % nu], B[j]))
    return finish_mesh(name, bm)


def rbox_mesh(name, size, bevel, segs=3):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=segs, profile=0.5, affect='EDGES')
    return finish_mesh(name, bm)


def rcyl_prof(r, h, b):
    """가운데가 원점인 둥근 모서리 원기둥 단면(r, y)"""
    a = []
    for i in range(5):
        t = -math.pi / 2 + (math.pi / 2) * i / 4
        a.append((r - b + b * math.cos(t), -h / 2 + b + b * math.sin(t)))
    for i in range(5):
        t = (math.pi / 2) * i / 4
        a.append((r - b + b * math.cos(t), h / 2 - b + b * math.sin(t)))
    return [(0, -h / 2)] + a + [(0, h / 2)]


def cached(key, build):
    if key not in MESH:
        MESH[key] = build()
    return MESH[key]


SPHERE = lambda: cached("sphere", lambda: sphere_mesh("sphere", 40, 28))
SPHERE_LO = lambda: cached("sphere-lo", lambda: sphere_mesh("sphere-lo", 20, 14))


def capsule_mesh(L, r1, r2):
    def build():
        pts = []
        for i in range(9):
            a = -math.pi / 2 + (math.pi / 2) * (i / 8)
            pts.append((r1 * math.cos(a), r1 * math.sin(a)))
        for i in range(9):
            a = (math.pi / 2) * (i / 8)
            pts.append((r2 * math.cos(a), L + r2 * math.sin(a)))
        pts[0] = (0, -r1)
        pts[-1] = (0, L + r2)
        return lathe_y("capsule", pts, 24)
    return cached(("cap", round(L), r1, r2), build)


# ---------- 물체 ----------
LIVE = []  # 프레임마다 다시 빚는 물체(보컬)
_live = [False]


def put(name, me, m, Mx):
    o = bpy.data.objects.new(name, me)
    col.objects.link(o)
    if len(me.materials) == 0:
        me.materials.append(None)
    o.material_slots[0].link = 'OBJECT'
    o.material_slots[0].material = m
    o.matrix_world = C4 @ Mx
    if _live[0]:
        LIVE.append(o)
    return o


def ball(G, m, pos, scale, q=None, lo=False, name="ball"):
    Mx = G @ T(pos) @ (Rq(q) if q else Matrix.Identity(4)) @ S(scale)
    return put(name, SPHERE_LO() if lo else SPHERE(), m, Mx)


def box(G, m, pos, size, bevel=0.004, rot=None, name="box"):
    me = rbox_mesh(name, size, min(bevel, 0.45 * min(size)), 3 if bevel > 0 else 1)
    return put(name, me, m, G @ T(pos) @ (rot if rot is not None else Matrix.Identity(4)))


def cyl(G, m, pos, r, h, b=None, q=None, seg=40, name="cyl"):
    b = min(b if b is not None else 0.2 * min(r, h / 2), 0.49 * min(r, h))
    me = cached(("cyl", round(r, 5), round(h, 5), round(b, 5), seg), lambda: lathe_y("cyl", rcyl_prof(r, h, b), seg))
    return put(name, me, m, G @ T(pos) @ (Rq(q) if q else Matrix.Identity(4)))


def rod(G, m, a, b, r, name="rod"):
    a, b = Vector(a), Vector(b)
    d = b - a
    return cyl(G, m, a + d * 0.5, r, d.length, b=r * 0.4, q=q_from_y(d), seg=24, name=name)


def seg(G, a, b, r1, r2, m, name="seg"):
    d = b - a
    if d.length < 0.01:
        return None
    return put(name, capsule_mesh(d.length, r1, r2), m, G @ T(a) @ Rq(q_from_y(d)))


# ---------- 사람(몸 좌표 mm: 머리 가운데 원점, x 얼굴 앞, y 위, z 그 사람의 오른쪽). three.js판의 Person을 옮겼다 ----------
K = 0.00095
HEADY = 1712
HR = (108.0, 120.0, 96.0)


def smooth_e(e0, e1, x):
    u = clamp((x - e0) / (e1 - e0), 0, 1)
    return u * u * (3 - 2 * u)


def deform(d):
    x, y, z = d
    k = smooth_e(0.15, -1.0, y)
    z *= 1 - 0.3 * k * k - 0.06 * k
    x *= (1 - 0.32 * k) if x < 0 else (1 - 0.06 * k)
    if y < 0:
        y *= 1 + 0.1 * k
    if x > 0.6:
        x = 0.6 + (x - 0.6) * 0.85
    return V(x * HR[0], y * HR[1], z * HR[2])


def on_head(az, el, out=0.0):
    d = V(math.cos(math.radians(el)) * math.cos(math.radians(az)), math.sin(math.radians(el)), math.cos(math.radians(el)) * math.sin(math.radians(az)))
    p = deform(d)
    n = V(p.x / HR[0] ** 2, p.y / HR[1] ** 2, p.z / HR[2] ** 2).normalized()
    return p + n * out, n


def decal_q(n, roll=0.0):
    x = V(0, 1, 0).cross(n).normalized()
    y = n.cross(x).normalized()
    q = basis(x, y, n)
    return q @ axis_q((0, 0, 1), roll) if roll else q


HEAD_MESH = lambda: cached("head", lambda: sphere_mesh("head", 64, 48, fn=deform))
HAIR_CAP = lambda: cached("hair-cap", lambda: sphere_mesh("hair-cap", 56, 36, theta_len=math.radians(102.5)))


def tuft_mesh():
    def build():
        pts = []
        for i in range(17):
            u = i / 16
            r = math.sin((u / 0.18) * (math.pi / 2)) if u < 0.18 else max(0.0, 1 - (u - 0.18) / 0.82) ** 1.15
            pts.append((max(0.001, r), -u + 0.12))
        pts[0] = (0.0, pts[0][1])
        pts[-1] = (0.0, pts[-1][1])
        return lathe_y("tuft", pts[::-1], 20)
    return cached("tuft", build)


FRONT = [(-50, 40, 64, 26, -14), (-30, 46, 82, 28, -8), (-10, 47, 90, 28, 4), (8, 46, 84, 27, -6), (26, 44, 78, 27, 8), (44, 40, 70, 25, 12), (62, 34, 64, 22, 16)]
BACK = [(105, 26, 66, 34), (135, 30, 72, 38), (165, 28, 74, 40), (-165, 28, 74, 40), (-135, 30, 72, 38), (-105, 26, 66, 34), (180, 2, 66, 36), (150, -4, 58, 32),
        (-150, -4, 58, 32), (125, 58, 60, 40), (-125, 58, 60, 40), (175, 60, 60, 42)]


def tuft(G, hm, az, el, ln, wid, th=10, out=6, lift=0.25, twist=0):
    p, n = on_head(az, el, out)
    down = (V(0, -1, 0) + n * n.y).normalized()
    yA = (-down - n * lift).normalized()
    zA = (n - yA * n.dot(yA)).normalized()
    xA = yA.cross(zA).normalized()
    q = basis(xA, yA, zA)
    if twist:
        q = q @ axis_q((0, 1, 0), twist)
    put("tuft", tuft_mesh(), hm, G @ T(p) @ Rq(q) @ S((wid, ln, th)))


def eye(G, az, blink):
    p, n = on_head(az, 2, 0.5)
    E = G @ T(p) @ Rq(decal_q(n, 3 if az > 0 else -3))
    sy = max(0.08, 1 - blink)
    ball(E, M["sclera"], (0, 0, 0.8), (11.5, 16 * sy, 2.8), name="eye")
    if sy > 0.3:
        ball(E, M["iris"], (0, -1, 2.3), (8, 11.5 * sy, 2.4), name="iris")
        ball(E, M["pupil"], (0, -2, 3.3), (4.4, 6.5 * sy, 2.2), name="pupil")
    ball(E, M["lash"], (0, 15 * sy, 2.6), (14, 3.0, 2.6), lo=True, name="lid")


def head(G, hair, mouth, blink):
    hm = hair_mat(hair)
    put("head", HEAD_MESH(), M["skin"], G)
    nose_p, nose_n = on_head(0, -9, 0)
    ball(G, M["skin"], nose_p + nose_n * 2, (9, 7.5, 7), name="nose")
    mp, mn = on_head(0, -27, 0.4)
    MQ = G @ T(mp) @ Rq(decal_q(mn))
    ball(MQ, M["lip"], (0, 0, 0.6), (12, 2.6 + 9 * mouth, 2.4), lo=True, name="mouth")
    if mouth > 0.2:
        ball(MQ, M["tongue"], (0, -2.8 * mouth, 1.6), (7.5, 1.6 + 3.0 * mouth, 2), lo=True, name="tongue")
    eye(G, 27, blink)
    eye(G, -27, blink)
    for az in (27, -27):
        bp, bn = on_head(az, 17, 0.6)
        ball(G, M["brow"], bp, (14, 3.2, 3.0), q=decal_q(bn, 7 if az > 0 else -7), lo=True, name="brow")
    for az in (97, -97):
        ep, en = on_head(az, -6, -3)
        q = decal_q(en, -8 if az > 0 else 8)
        ball(G, M["skin"], ep, (15, 27, 8), q=q, name="ear")
        ball(G, M["skin2"], ep + en * 4.5, (8, 17, 3), q=q, lo=True, name="ear-in")
    put("hair-cap", HAIR_CAP(), hm, G @ T((-4, 6, 0)) @ Rz(math.radians(42.5)) @ S((HR[0] * 1.07, HR[1] * 1.06, HR[2] * 1.09)))
    for az, el, ln, wid, tw in FRONT:
        tuft(G, hm, az, el, ln, wid, th=10, out=6, lift=0.06, twist=tw)
    tuft(G, hm, 78, 18, 70, 16, th=9, out=8, lift=0.08)
    tuft(G, hm, -78, 18, 70, 16, th=9, out=8, lift=0.08)
    for az, el, ln, wid in BACK:
        tuft(G, hm, az, el, ln, wid, th=13, out=4, lift=0.12)


TORSO = lambda: cached("torso", lambda: lathe_y("torso", [(r, y) for r, y in [(0.001, 10), (30, 9), (62, 2), (86, -14), (98, -40), (101, -80), (98, -140), (94, -220), (92, -320), (0, -320)]][::-1], 48))


def collar_mesh():
    def build():
        bm = bmesh.new()
        R, r, nu, nv = 36.0, 7.0, 48, 16
        rows = []
        for i in range(nu):
            a = 2 * math.pi * i / nu
            rows.append([bm.verts.new(((R + r * math.cos(b)) * math.cos(a) * 0.82, r * math.sin(b), (R + r * math.cos(b)) * math.sin(a)))
                         for b in (2 * math.pi * j / nv for j in range(nv))])
        for i in range(nu):
            A, B = rows[i], rows[(i + 1) % nu]
            for j in range(nv):
                bm.faces.new((A[j], A[(j + 1) % nv], B[(j + 1) % nv], B[j]))
        return finish_mesh("collar", bm)
    return cached("collar", build)


NECK = V(-30, -165, 0)
SHOULDER = 122
L1, L2 = 300, 265


def ik(Sv, Tv, l1, l2, pole):
    d = Tv - Sv
    ln = clamp(d.length, abs(l1 - l2) + 1, l1 + l2 - 0.5)
    u = d.normalized()
    a = math.acos(clamp((l1 * l1 + ln * ln - l2 * l2) / (2 * l1 * ln), -1, 1))
    pv = (pole - u * pole.dot(u)).normalized()
    return Sv + u * (l1 * math.cos(a)) + pv * (l1 * math.sin(a))


def hand(G, w, d, back, pose, thumb):
    y = d.normalized()
    z = (back - y * back.dot(y)).normalized()
    x = y.cross(z).normalized()
    H = G @ T(w) @ Rq(basis(x, y, z))
    ball(H, M["skin"], (0, 48, 0), (40, 50, 18), name="palm")
    fx = [f * thumb for f in (22, 7, -8, -22)]
    for i, f in enumerate(fx):
        if pose == "relax":
            a, b = V(f, 86, -2), V(f * 1.05, 132 - abs(i - 1.5) * 6, -14)
        elif pose == "grip":
            a, b = V(f, 86, -2), V(f, 104, -34)
        elif i == 0:
            a, b = V(f, 86, 0), V(f, 172, 0)
        else:
            a, b = V(f, 84, -4), V(f, 94, -28)
        seg(H, a, b, 9.5, 8.5, M["skin"], "finger")
    seg(H, V(36 * thumb, 34, -8), V((48 if pose == "relax" else 18) * thumb, 80, -26), 11, 9, M["skin"], "thumb")


def person(feet, yaw, shirt, shirt2, pants, hair, wrists, poses, mouth=0.1, blink=0.0, extra=None):
    G = T((feet[0], feet[1] + HEADY * K, feet[2])) @ Ry(yaw - math.pi / 2) @ S(K)
    ms, ms2, mp = cloth(shirt), cloth(shirt2), cloth(pants, 0.2)
    N = G @ T(NECK)
    put("torso", TORSO(), ms, N @ T((-6, -8, 0)) @ S((0.72, 1.45, 1.3)))
    for zz in (SHOULDER, -SHOULDER):
        ball(N, ms, (2, -48, zz), (46, 44, 48), name="shoulder")
    put("collar", collar_mesh(), ms2, N @ T((4, 2, 0)))
    seg(G, NECK + V(6, 4, 0), on_head(170, -62, -30)[0], 40, 37, M["skin"], "neck")
    for i, sd in enumerate((1, -1)):
        Sv = NECK + V(4, -50, sd * SHOULDER)
        W = wrists[i]
        E = ik(Sv, W, L1, L2, V(-0.35, -1, sd * 0.9))
        seg(G, Sv, E, 40, 34, ms, "upper-arm")
        seg(G, E, W, 34, 28, ms, "fore-arm")
        hand(G, W, W - E, V(-1, 0, 0) if poses[i] == "point" else V(0, 0, sd), poses[i], sd if poses[i] == "point" else 1)
    ball(G, mp, (-14, -650, 0), (78, 70, 118), name="hips")
    for sd in (1, -1):
        hip, knee, ankle = V(-14, -670, sd * 62), V(-4, -1170, sd * 72), V(-18, -1650, sd * 80)
        seg(G, hip, knee, 64, 52, mp, "thigh")
        seg(G, knee, ankle, 50, 42, mp, "shin")
        ball(G, M["shoe"], ankle + V(52, -28, 0), (108, 36, 50), name="shoe")
    head(G, hair, mouth, blink)
    if extra:
        extra(G)


# ---------- 기타(기타 치는 사람의 몸 좌표) ----------
GUITAR_AT = V(150, -640, 10)
GUITAR_U = V(0.12, 0.42, -1).normalized()
GUITAR_F = V(1, 0, 0.1).normalized()


def guitar_pt(u, f):
    return GUITAR_AT + GUITAR_U * u + GUITAR_F * f


def guitar(G):
    s = GUITAR_U.cross(GUITAR_F).normalized()
    f = s.cross(GUITAR_U).normalized()
    Q = G @ T(GUITAR_AT) @ Rq(basis(s, GUITAR_U, f))
    ball(Q, M["wood"], (0, -40, 0), (185, 165, 48), name="guitar-low")
    ball(Q, M["wood"], (0, 120, 0), (140, 125, 48), name="guitar-up")
    cyl(Q, M["hole"], (0, 70, 47), 42, 6, b=1, q=axis_q((1, 0, 0), 90), name="hole")
    cyl(Q, M["wood_dark"], (0, 70, 48.5), 47, 3, b=1, q=axis_q((1, 0, 0), 90), name="rosette")
    box(Q, M["wood_dark"], (0, -78, 50), (96, 16, 8), 3, name="bridge")
    box(Q, M["wood_dark"], (0, 400, 18), (52, 520, 28), 6, name="neck")
    box(Q, M["ink"], (0, 700, 14), (82, 120, 24), 6, name="headstock")
    for i in range(6):
        x = -12.5 + 5 * i
        rod(Q, M["string"], (x, -78, 55), (x * 0.75, 655, 33), 0.55, name="string")


def keyboard(G):
    y, floor = -640, -HEADY
    box(G, M["plastic"], (400, y, 0), (320, 80, 1060), 14, name="kb-body")
    for i in range(14):
        z = -455 + i * 70
        box(G, M["key_white"], (440, y + 44, z), (150, 14, 66), 3, name="kb-white")
    for i, z in enumerate(-455 + i * 70 + 35 for i in range(13)):
        if i % 7 in (2, 6):
            continue
        box(G, M["key_black"], (405, y + 58, z), (90, 16, 34), 3, name="kb-black")
    for z in (-380, 380):
        seg(G, V(260, floor, z), V(520, y - 40, z), 14, 14, M["satin"], "kb-stand")
        seg(G, V(520, floor, z), V(260, y - 40, z), 14, 14, M["satin"], "kb-stand")


# ---------- 무대 ----------
I4 = Matrix.Identity(4)


def stage_room():
    box(I4, M["studio_floor"], (0, -0.61, 6), (16, 0.02, 12), 0, name="floor")
    box(I4, M["stage"], (0, -0.3, -1.3), (9, 0.6, 3.8), 0.012, name="stage")
    box(I4, M["stage_face"], (0, -0.3, 0.6), (9, 0.6, 0.02), 0.004, name="stage-face")
    box(I4, M["wall"], (0, 2.4, -3.25), (16, 6, 0.1), 0, name="wall")
    for x in (-3.6, -1.2, 1.2, 3.6):
        box(I4, M["wall2"], (x, 2.4, -3.185), (1.9, 6, 0.03), 0.01, name="wall-panel")


MIC_HEAD = (0.0, 1.5, 0.04)


def mic_stand():
    base, top, tail = (0.04, 0, 0.32), (0.04, 1.3, 0.3), (0.03, 1.36, 0.2)
    cyl(I4, M["black_metal"], (base[0], 0.014, base[2]), 0.14, 0.028, b=0.008, seg=64, name="stand-base")
    rod(I4, M["black_metal"], base, top, 0.011, "stand")
    cyl(I4, M["plastic"], top, 0.02, 0.05, b=0.006, name="clutch")
    rod(I4, M["black_metal"], top, (0.04, 1.34, 0.25), 0.012, "boom")
    rod(I4, M["plastic"], (0.04, 1.34, 0.25), (0.03, 1.37, 0.19), 0.016, "clip")
    rod(I4, M["ink"], tail, MIC_HEAD, 0.016, "mic-body")
    ball(I4, M["wedge_grille"], MIC_HEAD, 0.031, name="mic-grille")


WEDGE = (-0.45, 0, 0.36)


def wedge():
    shape = [(-0.25, 0), (0.22, 0), (0.22, 0.36), (-0.04, 0.36), (-0.25, 0.13)]
    bm = bmesh.new()
    fr = [bm.verts.new((0.28 - 0.0, y, x)) for x, y in shape]
    bk = [bm.verts.new((0.28 - 0.56, y, x)) for x, y in shape]
    bm.faces.new(fr)
    bm.faces.new(bk[::-1])
    n = len(shape)
    for i in range(n):
        bm.faces.new((fr[i], fr[(i + 1) % n], bk[(i + 1) % n], bk[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.014, segments=3, profile=0.5, affect='EDGES')
    me = finish_mesh("wedge", bm)
    G = T(WEDGE) @ Ry(-0.73) @ S(0.82)
    put("wedge", me, M["tolex"], G)
    nrm = V(0, 0.21, -0.23).normalized()
    along = V(0, 0.23, 0.21).normalized()
    c = V(0, 0.245, -0.145) + nrm * 0.004
    box(G, M["wedge_grille"], c, (0.48, 0.27, 0.012), 0.004, rot=Rq(basis(V(-1, 0, 0), along, nrm)), name="wedge-grille")


def amp(p):
    G = T(p) @ Ry(-0.25)
    box(G, M["tolex"], (0, 0.29, 0), (0.62, 0.58, 0.3), 0.02, name="amp")
    box(G, M["grille_cloth"], (0, 0.24, 0.146), (0.55, 0.4, 0.02), 0.006, name="amp-grille")
    box(G, M["panel_metal"], (0, 0.51, 0.146), (0.55, 0.075, 0.02), 0.004, name="amp-panel")
    for x in (-0.2, -0.12, -0.04, 0.04):
        cyl(G, M["plastic"], (x, 0.51, 0.165), 0.013, 0.022, b=0.004, q=axis_q((1, 0, 0), 90), name="amp-knob")
    cyl(G, M["led"], (0.22, 0.51, 0.158), 0.007, 0.006, b=0.002, q=axis_q((1, 0, 0), 90), name="amp-led")
    box(G, M["ink"], (0, 0.595, 0), (0.18, 0.02, 0.04), 0.008, name="amp-handle")


CONSOLE_AT = (0.75, 0.57, 3.55)
CONSOLE_TILT = 0.12
CW, CD, CH = 0.8, 0.42, 0.07
STRIPS = [-0.3, -0.19, -0.08]
FADER = [0.55, 0.6, 0.6]


def console_pt(x, y, z):
    q = (T(CONSOLE_AT) @ Rx(CONSOLE_TILT)) @ Vector((x, y, z))
    return (q.x, q.y, q.z)


def fader_pt(i):
    return console_pt(STRIPS[i], CH + 0.024, 0.19 - FADER[i] * 0.15)


def console():
    box(I4, M["desk"], (CONSOLE_AT[0], 0.53, CONSOLE_AT[2] + 0.06), (1.4, 0.04, 0.66), 0.008, name="desk")
    for dx in (-0.66, 0.66):
        box(I4, M["desk"], (CONSOLE_AT[0] + dx, -0.04, CONSOLE_AT[2] + 0.06), (0.04, 1.1, 0.58), 0.006, name="desk-leg")
    G = T(CONSOLE_AT) @ Rx(CONSOLE_TILT)
    box(G, M["mixer"], (0, CH / 2, 0), (CW, CH, CD), 0.012, name="mixer")
    box(G, M["mixer2"], (0, CH / 2 + 0.006, CD / 2 + 0.02), (CW, CH * 0.7, 0.05), 0.01, name="mixer-lip")
    for i, x in enumerate(STRIPS):
        Gs = G @ T((x, CH, 0))
        for j, z in enumerate((-0.17, -0.125, -0.08)):
            cyl(Gs, M["knob_light"] if j == 0 else M["knob_dark"], (0, 0.008, z), 0.014, 0.016, b=0.004, name="knob")
        box(Gs, M["label"], (0, 0.0015, -0.035), (0.08, 0.003, 0.022), 0.001, name="label")
        box(Gs, M["slot"], (0, 0.0015, 0.11), (0.009, 0.003, 0.17), 0.001, name="slot")
        box(Gs, M["cap_white"], (0, 0.012, 0.19 - FADER[i] * 0.15), (0.046, 0.024, 0.03), 0.006, name="fader")
    box(G, M["screen"], (0.22, CH + 0.002, -0.12), (0.26, 0.004, 0.12), 0.002, name="screen")
    for x in (0.14, 0.22, 0.3):
        cyl(G, M["knob_light"], (x, CH + 0.009, 0.0), 0.017, 0.018, b=0.005, name="mknob")
    box(G, M["slot"], (0.22, CH + 0.0015, 0.12), (0.009, 0.003, 0.16), 0.001, name="mslot")
    box(G, M["cap_red"], (0.22, CH + 0.012, 0.1), (0.05, 0.024, 0.03), 0.006, name="master")
    cyl(G, M["led"], (0.34, CH + 0.003, -0.17), 0.01, 0.006, b=0.002, name="led")


# ---------- 사람 셋 ----------
SINGER = (0.0, 0.0, -0.15)
GUITARIST, GUITARIST_YAW = (0.95, 0, -1.25), -0.3
KEYS_P, KEYS_YAW = (1.85, 0, -1.8), -0.45
AMP_AT = (1.6, 0, -2.15)


def head_w(p):
    """보컬 몸 좌표(mm) → 세계(three 좌표). 보컬은 yaw 0이라 몸 x → 세계 z, 몸 z → 세계 −x"""
    return (SINGER[0] - p.z * K, SINGER[1] + (HEADY + p.y) * K, SINGER[2] + p.x * K)


_MP = on_head(0, -27, 0)[0]
SINGER_MOUTH = head_w(V(_MP.x, _MP.y, 0))  # three.js판처럼 입 가운데(몸 z 0)
SINGER_EAR = head_w(on_head(97, -6, 6)[0])
BAND_BOX = ((0.55, 2.45), (0.05, 1.85), (-2.3, -1.15))


def singer_wrists(g, bob):
    down = V(30, -760, 172)
    up = V(70, 10 + bob, 250)
    return [down.lerp(up, g), V(30, -760, -172)]


def build_still():
    stage_room()
    mic_stand()
    wedge()
    amp(AMP_AT)
    console()
    person(GUITARIST, GUITARIST_YAW, "#3a3f46", "#2b2e33", "#25282d", "#1f1c1a", [guitar_pt(60, 70), guitar_pt(470, 40)], ["grip", "grip"], extra=guitar)
    person(KEYS_P, KEYS_YAW, "#8d959f", "#6f7780", "#3a3f47", "#3d322b", [V(330, -560, 180), V(330, -560, -200)], ["grip", "grip"], extra=keyboard)


def build_singer(st):
    for o in LIVE:
        bpy.data.objects.remove(o, do_unlink=True)
    LIVE.clear()
    _live[0] = True
    person(SINGER, 0.0, "#f1ede4", "#dcd5c8", "#3a3f47", "#4a3428", singer_wrists(st["gesture"], st["bob"]),
           ["point" if st["gesture"] > 0.5 else "relax", "relax"], mouth=st["mouth"], blink=st["blink"])
    _live[0] = False


# ---------- 빛 ----------
def area(name, loc, size, power, tgt):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.shape = 'RECTANGLE'
    ld.size, ld.size_y = size
    ld.energy = power
    o = bpy.data.objects.new(name, ld)
    col.objects.link(o)
    o.location = tb(loc)
    o.rotation_euler = (tb(tgt) - tb(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


LIGHT = json.loads(os.environ.get("LIGHT_JSON", "{}"))
area("key", (-2.4, 4.3, 3.0), (1.6, 1.6), LIGHT.get("key", 2200), (0.4, 1.0, -0.9))
area("fill", (3.6, 2.2, 2.4), (3.0, 3.0), LIGHT.get("fill", 450), (0.6, 1.0, -1.0))
area("rim", (0.9, 4.4, -2.75), (2.6, 0.8), LIGHT.get("rim", 1300), (0.6, 1.0, -0.9))
area("booth", (0.75, 2.4, 3.3), (1.4, 0.9), LIGHT.get("booth", 160), (0.75, 0.6, 3.6))
world = bpy.data.worlds.new("world")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.62, 0.62, 0.63, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = LIGHT.get("world", 0.15)
scene.world = world

# ---------- 카메라(three PerspectiveCamera와 같은 값: 세로 화각 fov, 가로세로 1020:900) ----------
cam_data = bpy.data.cameras.new("cam")
cam_data.sensor_fit = 'VERTICAL'
cam_data.sensor_height = 36
cam_data.clip_start = 0.05
cam_data.clip_end = 200
cam = bpy.data.objects.new("cam", cam_data)
col.objects.link(cam)
scene.camera = cam
CLOSE = dict(pos=(0.55, 1.4, 3.1), at=(0.35, 1.1, -0.6), fov=38)
BOOTH = dict(pos=(0.95, 1.3, 5.1), at=(0.35, 0.3, -0.5), fov=40)


def apply_cam(c):
    pos, at = tb(c["pos"]), tb(c["at"])
    cam.location = pos
    cam.rotation_euler = (at - pos).to_track_quat('-Z', 'Y').to_euler()
    cam_data.lens = 18 / math.tan(math.radians(c["fov"]) / 2)


def mix_cam(a, b, u):
    return dict(pos=tuple(x + (y - x) * u for x, y in zip(a["pos"], b["pos"])), at=tuple(x + (y - x) * u for x, y in zip(a["at"], b["at"])), fov=a["fov"] + (b["fov"] - a["fov"]) * u)


# ---------- 상태(Episode.tsx와 같은 식. 1장면 시작 S0 = 0) ----------
def ease(u, kind):
    if kind == "power2.inOut":
        return 2 * u * u if u < 0.5 else 1 - (-2 * u + 2) ** 2 / 2
    return u


def tween(t, at, dur, a, b, kind="power2.inOut"):
    u = clamp((t - at) / dur, 0, 1)
    return a + (b - a) * ease(u, kind)


S1_FIRST, S1_N = 9, 108  # 영상 프레임 9(0.3초, 손이 오르기 시작)부터 116(3.87초, 카메라가 방송실에 닿음)까지
MOUTHS = [0.2, 0.45, 0.7]  # B: s8 말하는 동안 입 벌림을 이 셋 중 가까운 것으로 고른다(Episode.tsx pick3d)


def s1_state(f):
    t = (S1_FIRST + f) / 30
    g = 0.0 if t < 0.3 else tween(t, 0.3, 0.5, 0, 1)
    if t >= 3.0:
        g = tween(t, 3.0, 0.5, g, 0)
    talking = 1.1 <= t < 3.1
    tv = 0.4 + min(max(t - 1.1, 0), 2.0)
    bp = (tv + 1.2) % 3.3
    return dict(cam=mix_cam(CLOSE, BOOTH, tween(t, 2.85, 1.0, 0, 1)), gesture=g,
                bob=28 * math.sin(2 * math.pi * 1.6 * (t - 1.1)) if talking else 0.0,
                mouth=0.15 + 0.6 * abs(math.sin(2 * math.pi * 3.1 * tv)) if talking else 0.08,
                blink=math.sin(math.pi * bp / 0.16) if bp < 0.16 else 0.0)


def state(segname, f):
    if segname == "S1":
        return s1_state(f)
    rest = s1_state(S1_N - 1)
    if segname == "B":
        rest["mouth"] = MOUTHS[f]
    return rest


SEGS = {"S1": S1_N, "B": len(MOUTHS), "Z": 1}
SCALE = {"S1": 1, "B": 1, "Z": 2}


# ---------- 화면 좌표 ----------
def to_screen(p):
    from bpy_extras.object_utils import world_to_camera_view
    v = world_to_camera_view(scene, cam, tb(p))
    return [round(VIEW[0] + v.x * VIEW[2], 1), round(VIEW[1] + (1 - v.y) * VIEW[3], 1)]


def screen_box(xr, yr, zr):
    ps = [to_screen((xr[i & 1], yr[(i >> 1) & 1], zr[(i >> 2) & 1])) for i in range(8)]
    xs, ys = [p[0] for p in ps], [p[1] for p in ps]
    return [round(min(xs), 1), round(min(ys), 1), round(max(xs) - min(xs), 1), round(max(ys) - min(ys), 1)]


def points():
    pts = {"mouth": to_screen(SINGER_MOUTH), "ear": to_screen(SINGER_EAR), "wedge": to_screen((WEDGE[0], 0.2, WEDGE[2])), "fader": to_screen(fader_pt(0))}
    boxes = {"mix": screen_box((CONSOLE_AT[0] - CW / 2, CONSOLE_AT[0] + CW / 2), (CONSOLE_AT[1] - 0.02, CONSOLE_AT[1] + 0.12), (CONSOLE_AT[2] - CD / 2, CONSOLE_AT[2] + CD / 2 + 0.06)),
             "band": screen_box(*BAND_BOX)}
    return pts, boxes


def set_state(segname, f, singer=True):
    st = state(segname, f)
    apply_cam(st["cam"])
    if singer:
        build_singer(st)
    bpy.context.view_layer.update()
    return st


# ---------- 렌더 설정 ----------
def setup_render(samples, scale=1):
    r = scene.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = RES[0] * scale, RES[1] * scale, 100
    r.fps = 30
    r.image_settings.file_format = 'PNG'
    r.image_settings.color_mode = 'RGB'
    r.image_settings.color_depth = '8'
    r.film_transparent = False
    r.use_motion_blur = False
    scene.view_settings.view_transform = 'AgX'
    try:
        scene.view_settings.look = 'AgX - Medium High Contrast'
    except TypeError:
        pass
    scene.view_settings.exposure = float(os.environ.get("EXPOSURE", "-1.3"))
    r.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'
    prefs.get_devices()
    for dv in prefs.devices:
        dv.use = dv.type == 'METAL'
    scene.cycles.device = 'GPU'
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = 'OPENIMAGEDENOISE'
    if hasattr(scene.cycles, "denoising_use_gpu"):
        scene.cycles.denoising_use_gpu = True
    scene.cycles.seed = 0
    scene.cycles.use_animated_seed = False
    scene.cycles.max_bounces = 6
    r.use_persistent_data = True


def render_to(path):
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


build_still()
scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = RES[0], RES[1], 100

if JOB == "coords":
    for sg, f in (("S1", 0), ("S1", 60), ("S1", S1_N - 1)):
        set_state(sg, f, singer=False)
        print("COORDS", sg, f, json.dumps(points()))
elif JOB == "test":
    sg, f = ARGS[1], int(ARGS[2])
    samples = int(ARGS[3]) if len(ARGS) > 3 else 16
    path = ARGS[4] if len(ARGS) > 4 else os.path.join(OUT, f"test-{sg}-{f}.png")
    setup_render(samples, SCALE[sg])
    set_state(sg, f)
    t0 = time.time()
    render_to(path)
    print(f"RENDER-SECONDS {time.time() - t0:.2f} {path}")
    print("COORDS", json.dumps(points()))
elif JOB == "seg":
    sg = ARGS[1]
    samples = int(ARGS[2]) if len(ARGS) > 2 else SAMPLES
    setup_render(samples, SCALE[sg])
    os.makedirs(os.path.join(OUT, sg), exist_ok=True)
    frames = []
    t_all = time.time()
    for f in range(SEGS[sg]):
        set_state(sg, f)
        pts, boxes = points()
        frames.append({"f": f, "pts": pts, "boxes": boxes})
        t0 = time.time()
        render_to(os.path.join(OUT, sg, f"f_{f:04d}.png"))
        print(f"FRAME {sg} {f} {time.time() - t0:.2f}s", flush=True)
    with open(os.path.join(OUT, sg + ".json"), "w") as fh:
        json.dump({"segment": sg, "fps": 30, "samples": samples, "scale": SCALE[sg], "frames": frames}, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"SEG-SECONDS {sg} {time.time() - t_all:.1f} FRAMES {SEGS[sg]}")
if "--save" in ARGS:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "scene.blend"))
