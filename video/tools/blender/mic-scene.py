"""보컬 마이크 + 스탠드 + 클립 + 케이블을 코드로 빚어 화면 없이 렌더한다(방법 시험).

외부 모델·텍스처·HDRI 파일을 쓰지 않는다. 상표 글자·로고·모델명은 넣지 않는다.

쓰는 법(저장소 루트에서):
  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P video/tools/blender/mic-scene.py -- <일> [엔진] [표본]
  일:   a      3/4 전체 정지 화면
        b      그릴 접사 정지 화면(피사계 심도)
        move   a → b 카메라 이동 45프레임(30fps). 그릴 중심의 화면 좌표 JSON도 낸다
        coords 렌더 없이 그릴 중심 좌표 JSON만
  엔진: cycles(기본) | eevee
  표본: Cycles 표본 수 / Eevee 표본 수(기본 정지 256, 이동 64)
결과는 video/out/blender-test/ 에 둔다.
"""
import bpy, bmesh, math, os, sys, json, time
from mathutils import Vector, Matrix

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
JOB = ARGS[0] if ARGS else "a"
ENGINE = ARGS[1] if len(ARGS) > 1 else "cycles"
SAMPLES = int(ARGS[2]) if len(ARGS) > 2 else (64 if JOB == "move" else 256)
FRAMES = int(ARGS[3]) if len(ARGS) > 3 else 45
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../out/blender-test"))
os.makedirs(OUT, exist_ok=True)

# ---------- 장면 비우기 ----------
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


M = {
    "chrome": mat("chrome", (0.92, 0.92, 0.93), 0.04, 1.0),
    "satin": mat("satin-metal", (0.78, 0.78, 0.80), 0.28, 1.0),
    "wire": mat("grille-wire", (0.82, 0.82, 0.84), 0.22, 1.0),
    "body": mat("semi-matte-black", (0.012, 0.012, 0.013), 0.48, 0.0, spec=0.32),
    "plastic": mat("black-plastic", (0.014, 0.014, 0.015), 0.6, spec=0.3),
    "rubber": mat("rubber", (0.018, 0.018, 0.019), 0.85, spec=0.3),
    "foam": mat("inner-foam", (0.012, 0.012, 0.012), 1.0),
    "studio": mat("studio-gray", (0.5, 0.5, 0.51), 0.75),
}


def set_mat(obj, m):
    obj.data.materials.append(m)
    return obj


# ---------- 도형 만들기 ----------
def lathe(name, prof, seg=96, knurl=None, m=None):
    """prof: [(r, z), ...]를 z축 둘레로 돌린다. r=0인 점은 극점 하나. knurl=(수, 깊이)는 바깥 테 홈."""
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
    return ([(0, z0)] + arc(r - b, z0 + b, b, -90, 0) + arc(r - b, z0 + h - b, b, 0, 90) + [(0, z0 + h)])


def rtube(r, h, b, z0=0.0):
    """끝이 둥근 관(끝 마감 포함)."""
    return rcyl(r, h, b, z0)


def rbox(name, size, bevel, m, segs=4):
    """모서리를 둥글린 상자(가운데 원점)."""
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
    x = (Vector(x_hint) - z * Vector(x_hint).dot(z)).normalized()
    y = z.cross(x)
    return Matrix((x, y, z)).transposed()  # 열이 축


def place(obj, origin, rot3):
    obj.matrix_world = Matrix.Translation(origin) @ rot3.to_4x4()
    return obj


def tube_between(name, p0, p1, r, m, b=None):
    p0, p1 = Vector(p0), Vector(p1)
    h = (p1 - p0).length
    o = lathe(name, rtube(r, h, b if b else r * 0.35), seg=64, m=m)
    return place(o, p0, frame(p1 - p0))


# ---------- 스튜디오 바닥과 벽(이어진 배경) ----------
def cyclorama(az):
    prof = [(-8.0, 0.0), (1.4, 0.0)] + arc(1.4, 1.0, 1.0, -90, 0, 24)[1:] + [(2.4, 6.0)]
    bm = bmesh.new()
    xs = [-6.0, 6.0]
    vs = [[bm.verts.new((x, y, z)) for (y, z) in prof] for x in xs]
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


# ---------- 스탠드(삼각 다리, 붐 없음) ----------
TOP = 1.45
tube_between("lower-tube", (0, 0, 0.30), (0, 0, 1.02), 0.0125, M["chrome"])
tube_between("upper-tube", (0, 0, 0.98), (0, 0, TOP), 0.0095, M["chrome"])
# 높이 조절 죔쇠와 손잡이
clutch = place(lathe("clutch", rcyl(0.0205, 0.048, 0.006), m=M["plastic"]), Vector((0, 0, 0.985)), Matrix.Identity(3))
kdir = Vector((-0.6, -0.8, 0)).normalized()
tube_between("clutch-screw", Vector((0, 0, 1.009)) + kdir * 0.015, Vector((0, 0, 1.009)) + kdir * 0.035, 0.004, M["satin"])
place(lathe("clutch-knob", rcyl(0.0155, 0.014, 0.004), seg=96, knurl=(24, 0.06), m=M["plastic"]),
      Vector((0, 0, 1.009)) + kdir * 0.033, frame(kdir))
# 다리 이음(허브)
place(lathe("leg-hub", rcyl(0.025, 0.075, 0.007), m=M["plastic"]), Vector((0, 0, 0.36)), Matrix.Identity(3))
hdir = Vector((0.6, -0.8, 0)).normalized()
place(lathe("hub-knob", rcyl(0.012, 0.012, 0.003), seg=64, knurl=(18, 0.07), m=M["plastic"]),
      Vector((0, 0, 0.415)) + hdir * 0.024, frame(hdir))
# 다리 셋과 고무발
for k, ang in enumerate((30, 150, 270)):
    a = math.radians(ang)
    foot_end = Vector((0.34 * math.cos(a), 0.34 * math.sin(a), 0.0088))
    hub = Vector((0.024 * math.cos(a), 0.024 * math.sin(a), 0.40))
    u = (foot_end - hub).normalized()
    tube_between(f"leg{k}", hub, foot_end - u * 0.028, 0.0085, M["chrome"])
    tube_between(f"foot{k}", foot_end - u * 0.036, foot_end, 0.0125, M["rubber"], b=0.005)

# ---------- 클립과 경첩 ----------
TILT = math.radians(35)
D = Vector((0, -math.cos(TILT), math.sin(TILT)))      # 마이크 축(그릴 쪽)
X = Vector((1, 0, 0))
Y = D.cross(X)                                         # 마이크에서 위쪽 수직
R_MIC = frame(D, X)
H = Vector((0, 0, TOP + 0.045))                        # 경첩 축 중심
C = H + Y * 0.034                                      # 클립이 잡는 손잡이 축 위 점
MIC0 = C - D * 0.07                                    # 마이크 커넥터 끝(로컬 z=0)

place(lathe("thread-adapter", rcyl(0.0105, 0.026, 0.003), seg=64, m=M["satin"]), Vector((0, 0, TOP - 0.004)), Matrix.Identity(3))
yoke = rbox("yoke", (0.026, 0.02, 0.03), 0.004, M["plastic"])
yoke.location = (0, 0, TOP + 0.03)
place(lathe("hinge", rcyl(0.0085, 0.032, 0.003), seg=64, m=M["plastic"]), H - X * 0.016, frame(X))
place(lathe("thumb-shaft", rcyl(0.003, 0.012, 0.001), seg=32, m=M["satin"]), H + X * 0.015, frame(X))
place(lathe("thumb-knob", rcyl(0.0125, 0.009, 0.003), seg=96, knurl=(20, 0.08), m=M["plastic"]), H + X * 0.025, frame(X))
arm = rbox("clip-arm", (0.022, 0.017, 0.03), 0.004, M["plastic"])
arm.matrix_world = Matrix.Translation(C - Y * 0.024) @ R_MIC.to_4x4()
# 손잡이를 감싸는 C자 받침(위쪽이 트임)
bm = bmesh.new()
prof = [(0.0158, 0.0), (0.0195, 0.0), (0.0195, 0.036), (0.0158, 0.036)]
geom = [bm.verts.new((r, 0, z)) for r, z in prof]
edges = [bm.edges.new((geom[i], geom[(i + 1) % 4])) for i in range(4)]
bmesh.ops.spin(bm, geom=geom + edges, cent=(0, 0, 0), axis=(0, 0, 1), angle=math.radians(250), steps=60,
               dvec=(0, 0, 0))
bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(145), 3, 'Z'))
bmesh.ops.bevel(bm, geom=[e for e in bm.edges if e.calc_face_angle(0) > 1.2], offset=0.0012, segments=3, affect='EDGES')
me = bpy.data.meshes.new("cradle")
bm.to_mesh(me)
bm.free()
me.shade_smooth()
cradle = link(bpy.data.objects.new("clip-cradle", me))
set_mat(cradle, M["plastic"])
cradle.modifiers.new("wn", 'WEIGHTED_NORMAL').keep_sharp = True
cradle.matrix_world = Matrix.Translation(C - D * 0.018) @ R_MIC.to_4x4()

# ---------- 마이크 ----------
def mic(name, prof, m, **kw):
    return place(lathe(name, prof, m=m, **kw), MIC0, R_MIC)


mic("connector", [(0, 0.0), (0.0085, 0.0)] + arc(0.0085, 0.002, 0.002, -90, 0, 3)[1:] +
    [(0.0112, 0.002), (0.0112, 0.0075), (0.0104, 0.0082), (0.0104, 0.0092), (0.0114, 0.0099), (0.0114, 0.013), (0, 0.013)],
    M["satin"])
mic("handle", [(0, 0.012)] + [(0.0116 + (0.0196 - 0.0116) * (i / 10) ** 1.3, 0.012 + 0.093 * i / 10) for i in range(11)] +
    arc(0.0196, 0.108, 0.003, -70, 0, 4)[1:] + [(0.0222, 0.113), (0, 0.113)], M["body"])
mic("ring", rcyl(0.0245, 0.011, 0.0025, z0=0.112), M["satin"])

# 그릴: 몸통 축과 나란한 두 무리의 평면이 돔과 만나는 선(눌러 편 철망처럼 위에서는 마름모)
GR, GPHI0 = 0.0255, math.radians(-25)
GZ0 = 0.122 - GR * math.sin(GPHI0)


def gprof(phi):
    return GR * math.cos(phi), GZ0 + GR * math.sin(phi)


FR = GR - 0.0011
mic("inner-foam", [(0, 0.118)] + [(FR * math.cos(GPHI0 + (math.pi / 2 - GPHI0) * i / 24),
                                   GZ0 + FR * math.sin(GPHI0 + (math.pi / 2 - GPHI0) * i / 24)) for i in range(25)],
    M["foam"])

cu = bpy.data.curves.new("grille", 'CURVE')
cu.dimensions = '3D'
cu.bevel_depth = 0.00026
cu.bevel_resolution = 1
cu.use_fill_caps = True
SPACING = 0.0017
NPHI = 260
for alpha in (math.radians(45), math.radians(-45)):
    n = Vector((math.cos(alpha), math.sin(alpha), 0))
    c = -GR + SPACING / 2
    while c < GR:
        branch = []
        for i in range(NPHI + 1):
            phi = GPHI0 + (math.pi / 2 - GPHI0) * i / NPHI
            r, z = gprof(phi)
            if r + 1e-9 >= abs(c):
                t = math.acos(max(-1.0, min(1.0, c / max(r, 1e-9))))
                branch.append((r, z, t))
            elif branch:
                # 경계: r = |c|가 되는 곳에서 두 갈래를 잇는다
                rr, zz = abs(c), z
                branch.append((rr, zz, 0.0 if c > 0 else math.pi))
                break
        if len(branch) > 2:
            pts = [(r * math.cos(alpha + t), r * math.sin(alpha + t), z) for r, z, t in branch]
            pts += [(r * math.cos(alpha - t), r * math.sin(alpha - t), z) for r, z, t in reversed(branch[:-1])]
            # 바닥 테 근처에서 시작하지 않는 갈래(옆 볼록 부분의 작은 고리)도 그대로 둔다
            sp = cu.splines.new('POLY')
            sp.points.add(len(pts) - 1)
            for p, q in zip(sp.points, pts):
                p.co = (*q, 1)
        c += SPACING
grille = link(bpy.data.objects.new("grille", cu))
grille.data.materials.append(M["wire"])
place(grille, MIC0, R_MIC)
# 그릴 아래 끝을 잡는 얇은 고리
mic("grille-collar", [(0.0228, 0.1205), (0.0236, 0.1205), (0.0236, 0.1245), (0.0228, 0.1245)] , M["satin"])

# XLR 플러그와 케이블
plug = place(lathe("xlr-plug", [(0, 0.0), (0.0106, 0.0), (0.0106, -0.02), (0.0098, -0.022)] +
                   [(0.0098 - 0.0052 * i / 8, -0.022 - 0.03 * i / 8) for i in range(1, 9)] + [(0, -0.052)],
                   m=M["rubber"]), MIC0 - D * 0.0005, R_MIC)
S = MIC0 - D * 0.052
cable_pts = [S, S - D * 0.05, S - D * 0.09 + Vector((0, 0.02, -0.06)), Vector((0.02, 0.17, 1.15)),
             Vector((0.05, 0.16, 0.6)), Vector((0.09, 0.22, 0.12)), Vector((0.08, 0.30, 0.003)),
             Vector((-0.10, 0.48, 0.003)), Vector((-0.42, 0.44, 0.003)), Vector((-0.62, 0.12, 0.003)),
             Vector((-0.70, -0.30, 0.003)), Vector((-0.95, -0.75, 0.003)), Vector((-1.5, -1.05, 0.003))]
cc = bpy.data.curves.new("cable", 'CURVE')
cc.dimensions = '3D'
cc.bevel_depth = 0.0032
cc.bevel_resolution = 4
cc.use_fill_caps = True
sp = cc.splines.new('NURBS')
sp.points.add(len(cable_pts) - 1)
for p, q in zip(sp.points, cable_pts):
    p.co = (*q, 1)
sp.order_u = 3
sp.use_endpoint_u = True
sp.resolution_u = 24
cable = link(bpy.data.objects.new("cable", cc))
cable.data.materials.append(M["rubber"])

GRILLE_C = MIC0 + D * GZ0  # 그릴 돔의 중심(마이크 축 위)

# ---------- 카메라 ----------
TGT_A = Vector((0, 0.03, 0.80))
CAM_A = TGT_A + Vector((-0.58, -0.76, 0.30)).normalized() * 3.0
TGT_B = GRILLE_C - D * 0.022 - Vector((0, 0, 0.012))
CAM_B = GRILLE_C + Vector((-0.55, -0.72, 0.25)).normalized() * 0.36
cyclorama(math.atan2(-(CAM_A - TGT_A).x, -(CAM_A - TGT_A).y) * -1)

cam_data = bpy.data.cameras.new("cam")
cam_data.sensor_fit = 'VERTICAL'
cam_data.sensor_height = 36
cam_data.clip_start = 0.01
cam = link(bpy.data.objects.new("cam", cam_data))
scene.camera = cam


def smooth(u):
    return u * u * u * (u * (u * 6 - 15) + 10)


def cam_at(u):
    """u 0 = (가) 전체, 1 = (나) 접사."""
    e = smooth(u)
    pos = CAM_A.lerp(CAM_B, e)
    tgt = TGT_A.lerp(TGT_B, 1 - (1 - e) ** 2)  # 보는 점을 먼저 옮겨 이동 중에도 그릴이 화면 위로 나가지 않게
    lens = 50 + (85 - 50) * e
    fstop = math.exp(math.log(22) + (math.log(8) - math.log(22)) * e)
    return pos, tgt, lens, fstop


def apply_cam(u, key=None):
    pos, tgt, lens, fstop = cam_at(u)
    cam.location = pos
    cam.rotation_euler = (tgt - pos).to_track_quat('-Z', 'Y').to_euler()
    cam_data.lens = lens
    cam_data.dof.use_dof = u > 0
    cam_data.dof.aperture_fstop = fstop
    cam_data.dof.focus_distance = (GRILLE_C - pos).length - GR * 0.6
    if key is not None:
        cam.keyframe_insert("location", frame=key)
        cam.keyframe_insert("rotation_euler", frame=key)
        cam_data.keyframe_insert("lens", frame=key)
        cam_data.dof.keyframe_insert("aperture_fstop", frame=key)
        cam_data.dof.keyframe_insert("focus_distance", frame=key)


# ---------- 조명 ----------
def area(name, loc, size, power, tgt=Vector((0, 0, 0.8))):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.shape = 'RECTANGLE'
    ld.size, ld.size_y = size
    ld.energy = power
    o = link(bpy.data.objects.new(name, ld))
    o.location = loc
    o.rotation_euler = (tgt - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


area("key", (1.1, -0.5, 2.9), (1.1, 0.8), 260)
area("fill", (-2.0, -1.2, 1.5), (2.6, 2.6), 18)
area("top", (0.2, 0.6, 3.2), (1.6, 1.6), 70, tgt=Vector((0, 0, 1.2)))
world = bpy.data.worlds.new("world")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.55, 0.55, 0.56, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.06
scene.world = world

# ---------- 렌더 설정 ----------
r = scene.render
r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, 100
r.fps = 30
r.image_settings.file_format = 'PNG'
r.image_settings.color_mode = 'RGB'
r.film_transparent = False
scene.view_settings.view_transform = 'AgX'
try:
    scene.view_settings.look = 'AgX - Medium High Contrast'
except TypeError:
    pass

if ENGINE == "cycles":
    r.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = d.type == 'METAL'
    print("CYCLES-DEVICES", [(d.name, d.type, d.use) for d in prefs.devices])
    scene.cycles.device = 'GPU'
    scene.cycles.samples = SAMPLES
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = 'OPENIMAGEDENOISE'
    if hasattr(scene.cycles, "denoising_use_gpu"):
        scene.cycles.denoising_use_gpu = True
    r.use_persistent_data = True
else:
    for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try:
            r.engine = eng
            break
        except TypeError:
            continue
    ee = scene.eevee
    ee.taa_render_samples = SAMPLES if len(ARGS) > 2 else 64
    for k, v in (("use_raytracing", True), ("use_shadows", True), ("shadow_ray_count", 3), ("shadow_step_count", 12),
                 ("use_gtao", True), ("fast_gi_method", 'GLOBAL_ILLUMINATION')):
        if hasattr(ee, k):
            try:
                setattr(ee, k, v)
            except Exception as ex:
                print("EEVEE-SKIP", k, ex)
    if hasattr(ee, "ray_tracing_options"):
        ee.ray_tracing_options.resolution_scale = '1'
print("ENGINE", r.engine, "SAMPLES", SAMPLES)


def screen_xy(f):
    from bpy_extras.object_utils import world_to_camera_view
    scene.frame_set(f)
    v = world_to_camera_view(scene, cam, GRILLE_C)
    return {"frame": f, "x": round(v.x * r.resolution_x, 1), "y": round((1 - v.y) * r.resolution_y, 1),
            "depth": round(v.z, 4)}


tag = "" if ENGINE == "cycles" else "-eevee"
if JOB in ("a", "b"):
    apply_cam(0.0 if JOB == "a" else 1.0)
    r.filepath = os.path.join(OUT, f"still-{JOB}{tag}.png")
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    print(f"RENDER-SECONDS {time.time() - t0:.2f}")
elif JOB in ("move", "coords"):
    scene.frame_start, scene.frame_end = 1, FRAMES
    for f in range(1, FRAMES + 1):
        apply_cam((f - 1) / (FRAMES - 1), key=f)
    pts = [screen_xy(f) for f in range(1, FRAMES + 1)]
    with open(os.path.join(OUT, "grille-screen.json"), "w") as fh:
        json.dump({"point": "grille-center", "width": r.resolution_x, "height": r.resolution_y, "fps": 30,
                   "frames": pts}, fh, indent=1)
    print("COORDS", pts[0], pts[-1])
    if JOB == "move":
        r.filepath = os.path.join(OUT, f"move{tag}/f_")
        t0 = time.time()
        bpy.ops.render.render(animation=True)
        print(f"RENDER-SECONDS {time.time() - t0:.2f} FRAMES {FRAMES}")
if "--save" in ARGS:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "mic-scene.blend"))
