"""08-v2 스네어 위·아래 마이크 장면을 코드로 빚어 Cycles로 그린다(기획서 「3D 설계」).

외부 모델·텍스처·HDRI 파일을 쓰지 않는다. 상표 글자·로고·모델명은 넣지 않는다.
도형 도구(lathe·rcyl·rbox·tube_between·cyclorama·area)와 렌더 설정은 video/tools/blender/mic-scene.py에서 가져왔다.

쓰는 법(저장소 루트에서, 다른 렌더와 겹치지 않게 tools/render.sh로 부른다):
  B=/Applications/Blender.app/Contents/MacOS/Blender
  $B -b --factory-startup -P video/episodes/08-snare-polarity-v2/tools/scene.py -- coords
      렌더 없이 세 카메라(V1·V2·V3)의 딱지 점 화면 좌표를 찍는다(몇 초)
  ... -- test <구간> <프레임> [표본] [출력 png]
      한 장만 그린다(구간 R0 R1 R2 R3 R6 R7 R8, 프레임은 0부터)
  ... -- seg <구간> [표본]
      구간을 다 그린다: assets/3d/<구간>/f_0000.png… 와 좌표 assets/3d/<구간>.json
세계 좌표: 바닥 z = 0(미터), 스네어 축이 z축, 두 마이크는 +x 쪽에서 들어온다. 스틱은 -x 쪽 위에서.
화면 좌표: 영상 1080×1920에서 판 자리(x 30~1050, y 390~1290)에 렌더 1360×1200을 3/4배로 깐다 → 화면 = 렌더 × 0.75 + (30, 390).
"""
import bpy, bmesh, math, os, sys, json, time
from mathutils import Vector, Matrix

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
JOB = ARGS[0] if ARGS else "coords"
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, "../assets/3d"))
RES = (1360, 1200)
PANEL = (30, 390)
SAMPLES = 64

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
col = scene.collection


def link(obj):
    col.objects.link(obj)
    return obj


# ---------- 재질 ----------
def mat(name, color, rough, metal=0.0, coat=0.0, coat_rough=0.1, spec=0.5):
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
    return m


def bump(m, scale, strength):
    """아주 옅은 노이즈 범프(가죽 코팅 결)."""
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = scale
    nz.inputs["Detail"].default_value = 4
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = strength
    nt.links.new(nz.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], p.inputs["Normal"])
    return m


def grille_mat():
    """앞이 납작한 원통 망: 옆면은 세로·가로 철사, 앞면은 마름모(물체 좌표의 띠 셋). 구멍은 검은 스펀지."""
    m = bpy.data.materials.new("grille")
    m.use_nodes = True
    nt = m.node_tree
    N = nt.nodes
    L = nt.links
    for n in list(N):
        N.remove(n)
    out = N.new("ShaderNodeOutputMaterial")
    tc = N.new("ShaderNodeTexCoord")
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Object"], sep.inputs[0])
    nsep = N.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Normal"], nsep.inputs[0])
    PITCH = 0.0026

    def math_node(op, a, b=None):
        n = N.new("ShaderNodeMath")
        n.operation = op
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                L.new(v, n.inputs[i])
        return n.outputs[0]

    def line(c):
        # 철사 가운데에서 1: |cos(π c / 간격)|가 0.55를 넘는 띠
        a = math_node('ABSOLUTE', math_node('COSINE', math_node('MULTIPLY', c, math.pi / PITCH)))
        return math_node('MINIMUM', math_node('MAXIMUM', math_node('MULTIPLY', math_node('SUBTRACT', a, 0.55), 1 / 0.3), 0.0), 1.0)

    x, y, z = sep.outputs[0], sep.outputs[1], sep.outputs[2]
    d1 = math_node('MULTIPLY', math_node('ADD', x, y), 0.7071)
    d2 = math_node('MULTIPLY', math_node('SUBTRACT', x, y), 0.7071)
    side = math_node('SUBTRACT', 1.0, math_node('ABSOLUTE', nsep.outputs[2]))
    wire = math_node('MAXIMUM', math_node('MAXIMUM', line(d1), line(d2)), math_node('MULTIPLY', line(z), side))
    metal = N.new("ShaderNodeBsdfPrincipled")
    metal.inputs["Base Color"].default_value = (0.78, 0.78, 0.80, 1)
    metal.inputs["Metallic"].default_value = 1.0
    metal.inputs["Roughness"].default_value = 0.3
    foam = N.new("ShaderNodeBsdfPrincipled")
    foam.inputs["Base Color"].default_value = (0.02, 0.02, 0.022, 1)
    foam.inputs["Roughness"].default_value = 0.9
    mix = N.new("ShaderNodeMixShader")
    L.new(wire, mix.inputs[0])
    L.new(foam.outputs[0], mix.inputs[1])
    L.new(metal.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], out.inputs[0])
    return m


M = {
    "chrome": mat("chrome", (0.92, 0.92, 0.93), 0.05, 1.0),
    "satin": mat("satin-metal", (0.78, 0.78, 0.80), 0.28, 1.0),
    "steel": mat("matte-steel", (0.70, 0.70, 0.72), 0.28, 1.0),
    "wood": mat("honey-wood", (0.55, 0.32, 0.15), 0.4, 0.0, coat=1.0, coat_rough=0.05),
    "head": bump(mat("coated-head", (0.93, 0.91, 0.86), 0.7), 900, 0.04),
    "head2": mat("bottom-head", (0.80, 0.80, 0.78), 0.6),
    "body": mat("semi-matte-black", (0.012, 0.012, 0.013), 0.48, spec=0.32),
    "plastic": mat("black-plastic", (0.014, 0.014, 0.015), 0.6, spec=0.3),
    "rubber": mat("rubber", (0.018, 0.018, 0.019), 0.85, spec=0.3),
    "cloth": mat("black-cloth", (0.02, 0.02, 0.02), 0.9, spec=0.2),
    "stick": mat("stick-wood", (0.72, 0.55, 0.36), 0.55),
    "studio": mat("studio", (0.8, 0.8, 0.8), 0.8),
    "grille": grille_mat(),
}


def set_mat(obj, m):
    obj.data.materials.append(m)
    return obj


# ---------- 도형 ----------
def lathe(name, prof, seg=96, knurl=None, m=None, closed=False):
    """prof: [(r, z), ...]를 z축 둘레로 돌린다. r=0인 점은 극점. closed=True면 마지막 고리를 첫 고리에 잇는다(속이 빈 고리)."""
    bm = bmesh.new()
    rmax = max(r for r, _ in prof)
    rings = []
    for r, z in prof:
        if r < 1e-7:
            rings.append([bm.verts.new((0, 0, z))])
            continue
        ring = []
        for j in range(seg):
            a = 2 * math.pi * j / seg
            rr = r
            if knurl and r > 0.85 * rmax:
                rr = r * (1 - knurl[1] * (0.5 + 0.5 * math.cos(a * knurl[0])))
            ring.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), z)))
        rings.append(ring)
    pairs = list(zip(rings, rings[1:])) + ([(rings[-1], rings[0])] if closed else [])
    for A, B in pairs:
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
    me = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    obj = link(bpy.data.objects.new(name, me))
    if m:
        set_mat(obj, m)
    return obj


def arc(cx, cz, rad, a0, a1, n=6):
    return [(cx + rad * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cz + rad * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def rcyl(r, h, b, z0=0.0):
    """둥근 모서리 원기둥 단면(아래·위 면 닫힘)."""
    return [(0, z0)] + arc(r - b, z0 + b, b, -90, 0) + arc(r - b, z0 + h - b, b, 0, 90) + [(0, z0 + h)]


def rring(r0, r1, z0, z1, b):
    """둥근 모서리 네모 단면 고리(closed lathe용): 안 반지름 r0, 바깥 r1."""
    return (arc(r1 - b, z0 + b, b, -90, 0, 4) + arc(r1 - b, z1 - b, b, 0, 90, 4) +
            arc(r0 + b, z1 - b, b, 90, 180, 4) + arc(r0 + b, z0 + b, b, 180, 270, 4))


def rbox(name, size, bevel, m, segs=3):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=segs, profile=0.5, affect='EDGES')
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    obj = link(bpy.data.objects.new(name, me))
    obj.modifiers.new("wn", 'WEIGHTED_NORMAL').keep_sharp = True
    return set_mat(obj, m)


def frame(z_axis, x_hint=Vector((1, 0, 0))):
    z = Vector(z_axis).normalized()
    xh = Vector(x_hint)
    if abs(xh.normalized().dot(z)) > 0.98:
        xh = Vector((0, 1, 0))
    x = (xh - z * xh.dot(z)).normalized()
    y = z.cross(x)
    return Matrix((x, y, z)).transposed()


def place(obj, origin, rot3):
    obj.matrix_world = Matrix.Translation(origin) @ rot3.to_4x4()
    return obj


def tube_between(name, p0, p1, r, m, b=None, seg=48):
    p0, p1 = Vector(p0), Vector(p1)
    h = (p1 - p0).length
    o = lathe(name, rcyl(r, h, b if b else r * 0.35), seg=seg, m=m)
    return place(o, p0, frame(p1 - p0))


def at_angle(r, deg, z):
    a = math.radians(deg)
    return Vector((r * math.cos(a), r * math.sin(a), z))


def curve(name, pts, r, m, order=3):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = 4
    cu.use_fill_caps = True
    sp = cu.splines.new('NURBS')
    sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts):
        p.co = (*q, 1)
    sp.order_u = order
    sp.use_endpoint_u = True
    sp.resolution_u = 24
    o = link(bpy.data.objects.new(name, cu))
    o.data.materials.append(m)
    return o


def cyclorama(az):
    prof = [(-8.0, 0.0), (1.6, 0.0)] + arc(1.6, 1.0, 1.0, -90, 0, 24)[1:] + [(2.6, 6.0)]
    bm = bmesh.new()
    vs = [[bm.verts.new((x, y, z)) for (y, z) in prof] for x in (-6.0, 6.0)]
    for i in range(len(prof) - 1):
        bm.faces.new((vs[0][i], vs[1][i], vs[1][i + 1], vs[0][i + 1]))
    me = bpy.data.meshes.new("cyc")
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    o = link(bpy.data.objects.new("cyclorama", me))
    set_mat(o, M["studio"])
    o.rotation_euler = (0, 0, az)
    return o


# 잘라 낼 무리(기획서: 셸·후프·러그·텐션 로드·가죽·스내피만. 마이크·스틱·스탠드는 자르지 않는다)
CUT = []


def cut(o):
    CUT.append(o)
    return o


# ---------- 스네어 드럼(14 × 5.5인치) ----------
R_SHELL = 0.1775  # 셸 바깥 반지름
Z_BOT, Z_TOP = 0.500, 0.640
LUG_ANG = [18 + 36 * k for k in range(10)]  # 러그 열 개. 0°(마이크 클램프)와 288°(스트레이너)는 러그 사이
STRAINER = 288

# 셸: 두께 6 mm, 위아래 끝(베어링 엣지)이 둥글다
shell_prof = (arc(R_SHELL - 0.003, Z_BOT + 0.003, 0.003, -90, 0, 4) + arc(R_SHELL - 0.003, Z_TOP - 0.003, 0.003, 0, 90, 4) +
              arc(R_SHELL - 0.006 + 0.003, Z_TOP - 0.003, 0.003, 90, 180, 4) + arc(R_SHELL - 0.006 + 0.003, Z_BOT + 0.003, 0.003, 180, 270, 4))
cut(lathe("shell", shell_prof, seg=160, m=M["wood"], closed=True))
# 숨구멍 고리
vent = at_angle(R_SHELL, 216, 0.590)
cut(place(lathe("vent", rring(0.003, 0.0065, 0.0, 0.003, 0.001), seg=32, m=M["chrome"], closed=True), vent, frame(vent - Vector((0, 0, 0.59)))))


def hoop(name, z0, flip):
    """세 번 접힌 쇠 테(높이 25 mm). flip이면 위아래를 뒤집는다(아래 후프)."""
    s = -1 if flip else 1
    prof_up = [(0.1795, 0.0), (0.1830, 0.0), (0.1830, 0.019), (0.1868, 0.021), (0.1890, 0.0235), (0.1878, 0.025),
               (0.1850, 0.0242), (0.1812, 0.0215), (0.1795, 0.020)]
    prof = [(r, z0 + s * z) for r, z in prof_up]
    if flip:
        prof = prof[::-1]
    o = cut(lathe(name, prof, seg=180, m=M["chrome"], closed=True))
    # 텐션 로드 귀: 테 아래쪽(아래 후프는 위쪽) 바깥으로 낸 판
    zear = z0 + s * 0.004
    for k, a in enumerate(LUG_ANG):
        e = rbox(f"{name}-ear{k}", (0.016, 0.024, 0.005), 0.0018, M["chrome"])
        e.matrix_world = Matrix.Translation(at_angle(0.1905, a, zear)) @ Matrix.Rotation(math.radians(a), 4, 'Z')
        cut(e)
    return o


hoop("hoop-top", 0.628, False)   # z 0.628~0.653
hoop("hoop-bot", 0.512, True)    # z 0.487~0.512

# 위 가죽: 가운데가 눌리는 원판 + 엣지를 감싸 내려오는 테두리. 눌림 = 깊이 × cos(π r / 2R)
HEAD_R = 0.170
HEAD_RINGS = 34
head_prof = [(0, 0.642)] + [(HEAD_R * i / HEAD_RINGS, 0.642) for i in range(1, HEAD_RINGS + 1)] + \
            [(0.1745, 0.6405), (0.1775, 0.637), (0.1785, 0.632), (0.1786, 0.626)]
def head_pair(name, prof, m, thick, z_cut):
    """가죽 한 장을 통째(full)와 앞쪽 반(y < 0)을 덜어 낸 것(half) 둘로 만든다. 자르는 상자가 가죽 높이를 지나는 순간 바꿔 낀다.
    가죽처럼 두께를 Solidify로 준 얇은 판은 Exact 불리언이 통째로 지우거나 남겨서(2026-12-13 시험) 불리언을 쓰지 않는다."""
    full = lathe(name, prof, seg=120, m=m)
    half = lathe(name + "-half", prof, seg=120, m=m)
    bm = bmesh.new()
    bm.from_mesh(half.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 1, 0), clear_inner=True)
    bm.to_mesh(half.data)
    bm.free()
    half.data.shade_smooth()
    for o in (full, half):
        so = o.modifiers.new("thick", 'SOLIDIFY')
        so.thickness = thick
        so.offset = -1
        so.use_rim = True
    return {"full": full, "half": half, "z": z_cut, "base": [[v.co.copy() for v in o.data.vertices] for o in (full, half)]}


HEAD_TOP = head_pair("head-top", head_prof, M["head"], 0.0012, 0.6432)


def press(depth):
    """윗가죽 가운데를 depth(m)만큼 누른다. 음수면 튕겨 오른다."""
    for o, base in zip((HEAD_TOP["full"], HEAD_TOP["half"]), HEAD_TOP["base"]):
        for v, b in zip(o.data.vertices, base):
            r = math.hypot(b.x, b.y)
            v.co = b.copy()
            if r < HEAD_R:
                v.co.z = b.z - depth * math.cos(math.pi * r / (2 * HEAD_R))
        o.data.update()


# 아랫가죽(움직이지 않는다)
bot_prof = [(0, 0.498)] + [(HEAD_R * i / 8, 0.498) for i in range(1, 9)] + [(0.1745, 0.4995), (0.1775, 0.503), (0.1785, 0.508), (0.1786, 0.514)]
HEAD_BOT = head_pair("head-bot", bot_prof, M["head2"], 0.0008, 0.4975)
HEADS = [HEAD_TOP, HEAD_BOT]

# 러그와 텐션 로드(위 열·아래 열, 네모 머리와 와셔)
R_LUG = 0.1915
for k, a in enumerate(LUG_ANG):
    c = at_angle(R_LUG, a, 0)
    lug = lathe(f"lug{k}", rcyl(0.0068, 0.072, 0.0034, z0=0.534), seg=40, m=M["chrome"])
    lug.location = c
    cut(lug)
    base = rbox(f"lug-base{k}", (0.012, 0.016, 0.060), 0.003, M["chrome"])
    base.matrix_world = Matrix.Translation(at_angle(0.184, a, 0.570)) @ Matrix.Rotation(math.radians(a), 4, 'Z')
    cut(base)
    for zr0, zr1, zh, sgn in ((0.604, 0.636, 0.6395, 1), (0.536, 0.504, 0.5005, -1)):
        cut(tube_between(f"rod{k}-{sgn}", c + Vector((0, 0, zr0)), c + Vector((0, 0, zr1)), 0.0024, M["chrome"], seg=24))
        w = lathe(f"washer{k}-{sgn}", rcyl(0.0055, 0.0012, 0.0005), seg=32, m=M["chrome"])
        w.location = c + Vector((0, 0, zh if sgn > 0 else zh - 0.0012))
        cut(w)
        h = rbox(f"rodhead{k}-{sgn}", (0.0072, 0.0072, 0.0060), 0.0012, M["chrome"])
        h.matrix_world = Matrix.Translation(c + Vector((0, 0, zh + sgn * 0.0042))) @ Matrix.Rotation(math.radians(a), 4, 'Z')
        cut(h)

# 스트레이너(젖히는 손잡이 + 조임 손잡이)와 맞은편 받침판
sa = math.radians(STRAINER)
rot_s = Matrix.Rotation(sa, 4, 'Z')
sb = rbox("strainer-body", (0.014, 0.026, 0.058), 0.003, M["chrome"])
sb.matrix_world = Matrix.Translation(at_angle(0.186, STRAINER, 0.566)) @ rot_s
cut(sb)
lever = rbox("strainer-lever", (0.010, 0.012, 0.050), 0.004, M["plastic"])
lever.matrix_world = Matrix.Translation(at_angle(0.197, STRAINER, 0.572)) @ rot_s @ Matrix.Rotation(math.radians(-8), 4, 'Y')
cut(lever)
tk = place(lathe("strainer-knob", rcyl(0.0075, 0.010, 0.0025), seg=48, knurl=(18, 0.08), m=M["plastic"]),
           at_angle(0.186, STRAINER, 0.596), Matrix.Identity(3))
cut(tk)
bp = rbox("butt-plate", (0.012, 0.022, 0.034), 0.003, M["chrome"])
bp.matrix_world = Matrix.Translation(at_angle(0.185, STRAINER - 180, 0.527)) @ Matrix.Rotation(sa + math.pi, 4, 'Z')
cut(bp)

# 스내피: 아랫가죽 밑 철사 스무 가닥(스트레이너 ↔ 받침판 방향), 양 끝 판, 끈
u_s = Vector((math.cos(sa), math.sin(sa), 0))
v_s = Vector((-math.sin(sa), math.cos(sa), 0))
ZW = 0.4955
for i in range(20):
    off = (i - 9.5) * 0.0036
    cut(tube_between(f"wire{i}", u_s * -0.150 + v_s * off + Vector((0, 0, ZW)), u_s * 0.150 + v_s * off + Vector((0, 0, ZW)),
                     0.00065, M["steel"], seg=10))
for sgn in (1, -1):
    ep = rbox(f"snare-end{sgn}", (0.014, 0.078, 0.0018), 0.0007, M["steel"])
    ep.matrix_world = Matrix.Translation(u_s * (0.157 * sgn) + Vector((0, 0, ZW))) @ Matrix.Rotation(sa, 4, 'Z')
    cut(ep)
    cut(curve(f"strap{sgn}", [u_s * (0.162 * sgn) + Vector((0, 0, ZW - 0.001)), u_s * (0.180 * sgn) + Vector((0, 0, ZW - 0.004)),
                              u_s * (0.192 * sgn) + Vector((0, 0, 0.505)), u_s * (0.190 * sgn) + Vector((0, 0, 0.535))], 0.0016, M["cloth"]))

# ---------- 스네어 스탠드(바스켓) ----------
Z_HUB = 0.448
place(lathe("basket-hub", rcyl(0.020, 0.022, 0.006, z0=Z_HUB - 0.011), seg=48, m=M["plastic"]), Vector((0, 0, 0)), Matrix.Identity(3))
for k, a in enumerate((60, 180, 300)):
    p0 = at_angle(0.016, a, Z_HUB)
    p1 = at_angle(0.150, a, 0.462)
    p2 = at_angle(0.170, a, 0.486)
    tube_between(f"arm{k}a", p0, p1, 0.0045, M["chrome"])
    tube_between(f"arm{k}b", p1, p2, 0.0045, M["chrome"])
    cup = place(lathe(f"arm{k}cup", rcyl(0.0075, 0.016, 0.003), seg=32, m=M["rubber"]), p2 - Vector((0, 0, 0.004)), Matrix.Identity(3))
tube_between("col-top", (0, 0, 0.395), (0, 0, Z_HUB - 0.01), 0.0095, M["chrome"])
tilt = place(lathe("tilt", rcyl(0.024, 0.036, 0.008), seg=48, m=M["plastic"]), Vector((0, 0, 0.372)), frame(Vector((0, 1, 0))))
tilt.location = Vector((0, -0.018, 0.392))
tube_between("tilt-screw", (0, -0.018, 0.392), (0, -0.040, 0.392), 0.004, M["satin"])
tube_between("tilt-T", (-0.022, -0.042, 0.392), (0.022, -0.042, 0.392), 0.0045, M["plastic"])
tube_between("col-low", (0, 0, 0.17), (0, 0, 0.380), 0.0115, M["chrome"])
place(lathe("leg-hub", rcyl(0.022, 0.050, 0.006, z0=0.0), seg=48, m=M["plastic"]), Vector((0, 0, 0.215)), Matrix.Identity(3))
for k, a in enumerate((90, 210, 330)):
    hub = at_angle(0.020, a, 0.235)
    foot = at_angle(0.25, a, 0.009)
    u = (foot - hub).normalized()
    tube_between(f"sleg{k}", hub, foot - u * 0.02, 0.008, M["chrome"])
    tube_between(f"sfoot{k}", foot - u * 0.03, foot, 0.012, M["rubber"], b=0.005)
    brace_a = at_angle(0.010, a, 0.175)
    tube_between(f"sbrace{k}", brace_a, hub + u * 0.13, 0.005, M["chrome"])


# ---------- 마이크(악기용 다이내믹, 앞이 납작한 원통 망. 로고 없음) ----------
def mic(tag, front, D):
    """front: 망 앞면 가운데(세계), D: 몸통 축(커넥터 → 망). 몸통 길이 160 mm. 돌려주는 값: 딱지 점과 상자용 물체."""
    D = Vector(D).normalized()
    R = frame(D, Vector((0, 0, 1)) if abs(D.z) < 0.9 else Vector((1, 0, 0)))
    M0 = Vector(front) - D * 0.160
    objs = []

    def part(name, prof, m, **kw):
        o = place(lathe(f"{tag}-{name}", prof, m=m, **kw), M0, R)
        objs.append(o)
        return o

    part("connector", [(0, 0.0), (0.0090, 0.0), (0.0105, 0.002), (0.0105, 0.009), (0.0100, 0.0095), (0.0100, 0.012), (0.0108, 0.0125),
                       (0.0108, 0.015), (0, 0.015)], M["satin"])
    part("body", [(0, 0.014)] + [(0.0110 + (0.0158 - 0.0110) * (i / 12) ** 1.15, 0.014 + 0.098 * i / 12) for i in range(13)] +
         arc(0.0158, 0.113, 0.002, -60, 0, 3)[1:] + [(0.0168, 0.115), (0, 0.115)], M["body"])
    part("collar", rcyl(0.0170, 0.006, 0.0015, z0=0.114), M["satin"])
    part("grille", [(0, 0.119), (0.0164, 0.119), (0.0164, 0.153)] + arc(0.0164 - 0.006, 0.160 - 0.006, 0.006, 0, 90, 8)[1:] + [(0, 0.160)],
         M["grille"], seg=96)
    plug = place(lathe(f"{tag}-plug", [(0, 0.0), (0.0103, 0.0), (0.0103, -0.020), (0.0096, -0.022)] +
                       [(0.0096 - 0.0050 * i / 8, -0.022 - 0.028 * i / 8) for i in range(1, 9)] + [(0, -0.050)], m=M["rubber"]),
                 M0 - D * 0.0005, R)
    objs.append(plug)
    return {"head": Vector(front), "body": M0 + D * 0.07, "tail": M0 - D * 0.050, "M0": M0, "D": D, "R": R, "objs": objs}


def clip(tag, at, D, stem_dir):
    """마이크를 무는 C자 받침과 아래 줄기. at: 몸통 위 점, stem_dir: 받침에서 거치대로 가는 방향."""
    R = frame(D, Vector((0, 0, 1)) if abs(Vector(D).normalized().z) < 0.9 else Vector((1, 0, 0)))
    bm = bmesh.new()
    prof = [(0.0172, 0.0), (0.0205, 0.0), (0.0205, 0.030), (0.0172, 0.030)]
    geom = [bm.verts.new((r, 0, z)) for r, z in prof]
    edges = [bm.edges.new((geom[i], geom[(i + 1) % 4])) for i in range(4)]
    bmesh.ops.spin(bm, geom=geom + edges, cent=(0, 0, 0), axis=(0, 0, 1), angle=math.radians(250), steps=60, dvec=(0, 0, 0))
    me = bpy.data.meshes.new(tag + "-cradle")
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    cr = link(bpy.data.objects.new(tag + "-cradle", me))
    set_mat(cr, M["plastic"])
    # 트임이 줄기 반대쪽으로 가게 돌린다
    sd = Vector(stem_dir).normalized()
    sdl = R.transposed() @ sd
    ang = math.atan2(sdl.y, sdl.x)
    cr.matrix_world = Matrix.Translation(Vector(at) - Vector(D).normalized() * 0.015) @ R.to_4x4() @ Matrix.Rotation(ang + math.radians(55), 4, 'Z')
    blk = rbox(tag + "-yoke", (0.020, 0.016, 0.026), 0.004, M["plastic"])
    blk.matrix_world = Matrix.Translation(Vector(at) + sd * 0.030) @ frame(sd, Vector(D)).to_4x4()
    knob = place(lathe(tag + "-knob", rcyl(0.011, 0.009, 0.003), seg=64, knurl=(20, 0.08), m=M["plastic"]),
                 Vector(at) + sd * 0.030 + Vector(D).normalized().cross(sd).normalized() * 0.012, frame(Vector(D).normalized().cross(sd)))
    return [cr, blk, knob]


# 위 마이크: 위 후프 +x 쪽의 테 클램프에서 짧은 팔과 클립으로 단다. 망이 테에서 4 cm쯤 안쪽 가죽을 45°로 내려다본다
DT = Vector((-math.cos(math.radians(42)), -0.08, -math.sin(math.radians(42)))).normalized()
TOPMIC = mic("topmic", (0.118, -0.006, 0.680), DT)
tclip_at = TOPMIC["M0"] + DT * 0.062
tc = clip("topmic", tclip_at, DT, Vector((0.25, 0, -1)))
TOPMIC["objs"] += tc
clamp_c = at_angle(0.195, 0, 0.646)
cb = rbox("rimclamp", (0.022, 0.030, 0.032), 0.004, M["plastic"])
cb.location = clamp_c
tube_between("rimclamp-screw", clamp_c + Vector((0.011, 0, -0.008)), clamp_c + Vector((0.026, 0, -0.008)), 0.003, M["satin"])
place(lathe("rimclamp-knob", rcyl(0.010, 0.010, 0.003), seg=64, knurl=(18, 0.08), m=M["plastic"]),
      clamp_c + Vector((0.026, 0, -0.008)), frame(Vector((1, 0, 0))))
yoke_end = tclip_at + Vector((0.25, 0, -1)).normalized() * 0.040
tube_between("rimclamp-arm", clamp_c + Vector((0, 0, 0.012)), yoke_end, 0.0055, M["satin"])
TOPMIC["objs"] += [cb]

# 아래 마이크: 짧은 바닥 붐 스탠드에서 통 밑으로 들어와 망이 아랫가죽을 올려다본다
DB = Vector((-math.cos(math.radians(48)), -0.10, math.sin(math.radians(48)))).normalized()
BOTMIC = mic("botmic", (0.095, -0.030, 0.442), DB)
bclip_at = BOTMIC["M0"] + DB * 0.058
bc = clip("botmic", bclip_at, DB, Vector((0.15, 0, -1)))
BOTMIC["objs"] += bc
boom_tip = bclip_at + Vector((0.15, 0, -1)).normalized() * 0.046
BASE = Vector((0.46, 0.05, 0))
COLTOP = BASE + Vector((0, 0, 0.36))
tube_between("boom-col-low", BASE + Vector((0, 0, 0.06)), BASE + Vector((0, 0, 0.27)), 0.011, M["chrome"])
tube_between("boom-col-up", BASE + Vector((0, 0, 0.26)), COLTOP, 0.0085, M["chrome"])
place(lathe("boom-clutch", rcyl(0.018, 0.034, 0.005), seg=48, m=M["plastic"]), BASE + Vector((0, 0, 0.255)), Matrix.Identity(3))
place(lathe("boom-hub", rcyl(0.021, 0.050, 0.006), seg=48, m=M["plastic"]), BASE + Vector((0, 0, 0.040)), Matrix.Identity(3))
for k, a in enumerate((20, 140, 260)):
    hub = BASE + at_angle(0.018, a, 0.070)
    foot = BASE + at_angle(0.20, a, 0.009)
    u = (foot - hub).normalized()
    tube_between(f"bleg{k}", hub, foot - u * 0.02, 0.007, M["chrome"])
    tube_between(f"bfoot{k}", foot - u * 0.028, foot, 0.011, M["rubber"], b=0.005)
bj = rbox("boom-joint", (0.030, 0.034, 0.040), 0.006, M["plastic"])
bj.location = COLTOP + Vector((0, 0, 0.012))
bdir = (boom_tip - (COLTOP + Vector((0, 0, 0.012)))).normalized()
tube_between("boom-arm", COLTOP + Vector((0, 0, 0.012)) - bdir * 0.09, boom_tip, 0.0075, M["chrome"])
place(lathe("boom-weight", rcyl(0.016, 0.040, 0.005), seg=48, m=M["chrome"]), COLTOP + Vector((0, 0, 0.012)) - bdir * 0.13, frame(bdir))

# 케이블: 커넥터에서 플러그를 거쳐 바닥으로 늘어지고 +x 쪽(오른쪽) 판 밖으로 나간다
for MIC, pts in ((TOPMIC, [(0.300, 0.03, 0.80), (0.315, 0.10, 0.66), (0.32, 0.20, 0.30), (0.33, 0.25, 0.06), (0.40, 0.29, 0.004),
                          (0.75, 0.33, 0.004), (1.6, 0.45, 0.004)]),
                 (BOTMIC, [(0.245, -0.06, 0.30), (0.27, -0.12, 0.14), (0.29, -0.17, 0.004), (0.60, -0.24, 0.004), (1.6, -0.36, 0.004)])):
    S = MIC["tail"]
    curve(MIC["objs"][0].name + "-cable", [S, S - MIC["D"] * 0.018] + [Vector(p) for p in pts], 0.0031, M["rubber"])


# ---------- 스틱 ----------
STICK_L = 0.406
stick_prof = ([(0, 0.0)] + arc(0.00725 - 0.003, 0.003, 0.003, -90, 0, 4)[1:] + [(0.00725, 0.25)] +
              [(0.00725 - (0.00725 - 0.0038) * ((i / 10) ** 1.6), 0.25 + 0.142 * i / 10) for i in range(1, 11)] +
              [(0.0046, 0.394), (0.0050, 0.398), (0.0048, 0.401), (0.0040, 0.4035), (0.0025, 0.4053), (0, STICK_L)])
STICK = lathe("stick", stick_prof, seg=48, m=M["stick"])
PIVOT_FROM_BUTT = 0.07
PIVOT = Vector((-0.300, 0.050, 0.905))   # 잡는 손 자리(판 위 가장자리 밖)
HIT = Vector((0.0, 0.0, 0.642))          # 치는 자리 = 윗가죽 가운데
TIP_R = 0.0050
h_dir = Vector((HIT.x - PIVOT.x, HIT.y - PIVOT.y, 0)).normalized()
LP = STICK_L - PIVOT_FROM_BUTT


def stick_to(tip_z):
    """스틱 끝(알 아래쪽)이 tip_z에 오게 잡는 점을 축으로 돌린다."""
    s = max(-1.0, min(1.0, (PIVOT.z - (tip_z + TIP_R)) / LP))
    phi = math.asin(s)
    d = h_dir * math.cos(phi) - Vector((0, 0, math.sin(phi)))
    place(STICK, PIVOT - d * PIVOT_FROM_BUTT, frame(d, Vector((0, 0, 1))))
    return PIVOT + d * LP


REST_Z = 0.642 + 0.050


# ---------- 스튜디오와 빛 ----------
cyclorama(math.radians(-25))


def area(name, loc, size, power, tgt):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.shape = 'RECTANGLE'
    ld.size, ld.size_y = size
    ld.energy = power
    o = link(bpy.data.objects.new(name, ld))
    o.location = loc
    o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


C0 = Vector((0, 0, 0.55))
area("key", (-1.15, -1.05, 1.75), (1.2, 0.9), 240, C0)          # 왼쪽 앞 위 45°
area("fill", (1.5, -1.2, 0.55), (1.6, 1.6), 30, C0)              # 오른쪽 앞 낮게
area("top", (0.1, 0.25, 2.0), (1.4, 1.0), 70, Vector((0, 0, 0.6)))  # 가죽에 넓은 하이라이트
area("rim", (1.2, 1.4, 1.3), (0.25, 1.4), 90, C0)               # 오른쪽 뒤: 크롬 테두리를 바탕에서 뗀다
area("card", (-0.2, -2.4, 1.1), (2.4, 1.2), 45, C0)            # 카메라 뒤 큰 흰 판: 카메라를 보는 크롬 면(잘린 후프 끝)이 검게 비치지 않게
world = bpy.data.worlds.new("world")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.6, 0.6, 0.61, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.08
scene.world = world

# ---------- 카메라 셋 ----------
cam_data = bpy.data.cameras.new("cam")
cam_data.sensor_fit = 'VERTICAL'
cam_data.sensor_height = 36
cam_data.clip_start = 0.02
cam = link(bpy.data.objects.new("cam", cam_data))
scene.camera = cam

# 카메라 = 보는 점, 방위각(도, 0 = +x, 270 = 앞 -y), 올려본 각(도), 거리, 렌즈, 화면 밀기
CAMS = {  # 판 그림 칸(1360×1200)에 맞춘 값(2026-12-13 coords로 맞춤). sx·sy는 렌즈 이동(판 폭 = 1)
    "V1": dict(tgt=(0.10, 0.0, 0.50), az=240, el=15, dist=1.32, lens=46, sx=0.232, sy=-0.082),
    "V2": dict(tgt=(0.10, 0.0, 0.642), az=270, el=5, dist=1.32, lens=50, sx=0.216, sy=-0.218),
    "V3": dict(tgt=(0.12, 0.0, 0.50), az=245, el=-8, dist=1.25, lens=46, sx=0.2, sy=0.0),
}
CAM_OVERRIDE = os.environ.get("CAMS_JSON")
if CAM_OVERRIDE:
    for k, v in json.loads(CAM_OVERRIDE).items():
        CAMS[k].update(v)


def smooth(u):
    u = max(0.0, min(1.0, u))
    return u * u * u * (u * (u * 6 - 15) + 10)


def cam_mix(a, b, u, dip=0.0):
    e = smooth(u)
    A, B = CAMS[a], CAMS[b]
    c = {k: (Vector(A[k]).lerp(Vector(B[k]), e) if k == "tgt" else A[k] + (B[k] - A[k]) * e) for k in A}
    c["el"] -= dip * math.sin(math.pi * e)
    return c


def apply_cam(c):
    az, el = math.radians(c["az"]), math.radians(c["el"])
    t = Vector(c["tgt"])
    pos = t + Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el))) * c["dist"]
    cam.location = pos
    cam.rotation_euler = (t - pos).to_track_quat('-Z', 'Y').to_euler()
    cam_data.lens = c["lens"]
    cam_data.shift_x = c["sx"]
    cam_data.shift_y = c["sy"]


# ---------- 자르는 상자(R6) ----------
CUTTER = rbox("cutter", (1.0, 0.6, 1.0), 0.0, M["wood"], segs=1)
CUTTER.hide_render = True
for k in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_shadow', 'visible_transmission', 'visible_volume_scatter'):
    setattr(CUTTER, k, False)
CUTTER.display_type = 'WIRE'
for o in CUT:
    if o.type == 'CURVE':
        continue
    bo = o.modifiers.new("cut", 'BOOLEAN')
    bo.operation = 'DIFFERENCE'
    bo.object = CUTTER
    bo.solver = 'EXACT'
    bo.show_viewport = False
    bo.show_render = False
CUT_CURVES = [o for o in CUT if o.type == 'CURVE']


def set_cut(p):
    """p 0 = 자르지 않음, 1 = 앞쪽 반(y < 0)이 다 잘림. 상자 밑면이 위(z 0.70)에서 아래(z 0.44)로 내려간다."""
    on = p > 0
    zb = 0.70 + (0.44 - 0.70) * p
    CUTTER.location = (0, -0.3, zb + 0.5)
    for o in CUT:
        if o.type == 'CURVE':
            continue
        m = o.modifiers["cut"]
        m.show_render = on
        m.show_viewport = on
    for H in HEADS:
        gone = on and zb < H["z"]
        H["full"].hide_render = gone
        H["half"].hide_render = not gone
    for o in CUT_CURVES:
        # 끈은 불리언을 못 하므로 상자 안에 들면 숨긴다(앞쪽 반의 끈은 가운데 높이 z 0.5)
        mid = sum((p.co.y for p in o.data.splines[0].points), 0) / len(o.data.splines[0].points)
        o.hide_render = on and mid < 0 and zb < 0.52


# ---------- 구간(기획서 「3D 구간 표」) ----------
def tw(u, ease):
    u = max(0.0, min(1.0, u))
    if ease == "in":
        return u * u
    if ease == "out":
        return 1 - (1 - u) ** 2
    if ease == "back3":
        c1 = 3.0
        c3 = c1 + 1
        return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2
    return u


def strike_state(t, down, up, depth, t_hit=None):
    """스틱이 down초에 내려와 가죽을 depth만큼 누르고 up초에 돌아간다. 돌려주는 값: (스틱 끝 z, 가죽 눌림)."""
    if t < down:
        e = tw(t / down, "in")
    else:
        e = 1 - tw((t - down) / up, "out") if up > 0 else 1.0
    travel = (REST_Z - 0.642) + depth
    tip = REST_Z - travel * e
    return tip, max(0.0, 0.642 - tip)


SEGS = {"R0": 1, "R1": 33, "R2": 10, "R3": 30, "R6": 36, "R7": 18, "R8": 12}


def state(seg, f):
    """구간 seg의 f번 프레임: 카메라, 스틱 끝 z, 가죽 눌림, 자르기."""
    t = f / 30
    if seg == "R0":
        return cam_mix("V1", "V1", 0), REST_Z, 0.0, 0.0
    if seg == "R1":
        tip, d = strike_state(t, 0.5, 0.6, 0.012)
        return cam_mix("V1", "V1", 0), tip, d, 0.0
    if seg == "R2":
        tip, d = strike_state(t, 0.06, 0.25, 0.006)
        return cam_mix("V1", "V1", 0), tip, d, 0.0
    if seg == "R3":
        return cam_mix("V1", "V3", f / 29), REST_Z, 0.0, 0.0
    if seg == "R6":
        tt = f / 35 * 1.2
        return cam_mix("V1", "V2", tt / 1.2, dip=0.0), REST_Z, 0.0, max(0.0, min(1.0, (tt - 0.6) / 0.6))
    if seg == "R7":
        tip, d = strike_state(f / 17 * 0.6, 0.6, 0.0, 0.012)
        return cam_mix("V2", "V2", 0), tip, d, 1.0
    if seg == "R8":
        u = f / 11
        d = 0.012 * (1 - tw(u, "back3"))
        tip = 0.642 - 0.012 + (REST_Z - 0.642 + 0.012) * tw(u, "out")
        tip = max(tip, 0.642 - d)
        return cam_mix("V2", "V2", 0), tip, d, 1.0
    raise SystemExit("모르는 구간 " + seg)


def set_state(seg, f):
    c, tip, d, cutp = state(seg, f)
    apply_cam(c)
    stick_tip = stick_to(tip)
    press(d)
    set_cut(cutp)
    bpy.context.view_layer.update()
    return stick_tip, d


# ---------- 화면 좌표 ----------
def to_screen(p):
    from bpy_extras.object_utils import world_to_camera_view
    v = world_to_camera_view(scene, cam, Vector(p))
    return [round(v.x * RES[0] * 0.75 + PANEL[0], 1), round((1 - v.y) * RES[1] * 0.75 + PANEL[1], 1)]


def box_of(objs):
    dg = bpy.context.evaluated_depsgraph_get()
    xs, ys = [], []
    for o in objs:
        oe = o.evaluated_get(dg)
        me = oe.to_mesh()
        mw = oe.matrix_world
        for v in list(me.vertices)[::3]:
            x, y = to_screen(mw @ v.co)
            xs.append(x)
            ys.append(y)
        oe.to_mesh_clear()
    return [round(min(xs), 1), round(min(ys), 1), round(max(xs) - min(xs), 1), round(max(ys) - min(ys), 1)]


DRUM_BOX_OBJS = [o for o in CUT if o.name.startswith(("hoop-top", "hoop-bot", "shell")) and "ear" not in o.name]
for H in HEADS:
    H["half"].hide_render = True


def points(stick_tip, d):
    pts = {}
    for k, MIC in (("top", TOPMIC), ("bot", BOTMIC)):
        pts[k + "MicHead"] = to_screen(MIC["head"])
        pts[k + "MicBody"] = to_screen(MIC["body"])
        pts[k + "MicTail"] = to_screen(MIC["tail"])
    pts["headHit"] = to_screen(Vector((0, 0, 0.642 - d)))
    pts["headRimL"] = to_screen(Vector((-HEAD_R, 0, 0.642)))
    pts["headRimR"] = to_screen(Vector((HEAD_R, 0, 0.642)))
    pts["stickTip"] = to_screen(stick_tip)
    pts["foot"] = to_screen(at_angle(0.25, 330, 0.0))
    pts["footL"] = to_screen(at_angle(0.25, 210, 0.0))
    boxes = {"topMicBox": box_of(TOPMIC["objs"]), "botMicBox": box_of(BOTMIC["objs"]), "drumBox": box_of(DRUM_BOX_OBJS)}
    return pts, boxes


# ---------- 렌더 설정 ----------
def setup_render(samples):
    r = scene.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = RES[0], RES[1], 100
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
    scene.view_settings.exposure = float(os.environ.get("EXPOSURE", "-0.4"))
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
    r.use_persistent_data = True


def render_to(path):
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


if JOB == "coords":
    scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = RES[0], RES[1], 100
    for seg, f in (("R0", 0), ("R3", 29), ("R6", 35), ("R7", 17)):
        tip, d = set_state(seg, f)
        pts, boxes = points(tip, d)
        print("COORDS", seg, f, json.dumps({"pts": pts, "boxes": boxes}, ensure_ascii=False))
elif JOB == "test":
    seg, f = ARGS[1], int(ARGS[2])
    samples = int(ARGS[3]) if len(ARGS) > 3 else 16
    path = ARGS[4] if len(ARGS) > 4 else os.path.join(OUT, f"test-{seg}-{f}.png")
    setup_render(samples)
    tip, d = set_state(seg, f)
    t0 = time.time()
    render_to(path)
    print(f"RENDER-SECONDS {time.time() - t0:.2f} {path}")
    print("COORDS", json.dumps(points(tip, d), ensure_ascii=False))
elif JOB == "seg":
    seg = ARGS[1]
    samples = int(ARGS[2]) if len(ARGS) > 2 else SAMPLES
    setup_render(samples)
    os.makedirs(os.path.join(OUT, seg), exist_ok=True)
    frames = []
    t_all = time.time()
    for f in range(SEGS[seg]):
        tip, d = set_state(seg, f)
        pts, boxes = points(tip, d)
        frames.append({"f": f, "pts": pts, "boxes": boxes})
        t0 = time.time()
        render_to(os.path.join(OUT, seg, f"f_{f:04d}.png"))
        print(f"FRAME {seg} {f} {time.time() - t0:.2f}s", flush=True)
    with open(os.path.join(OUT, seg + ".json"), "w") as fh:
        json.dump({"segment": seg, "fps": 30, "samples": samples, "frames": frames}, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"SEG-SECONDS {seg} {time.time() - t_all:.1f} FRAMES {SEGS[seg]}")
if "--save" in ARGS:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "scene.blend"))
