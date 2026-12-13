# 시안: 외부 파일 없이 Blender 기본 기능만으로 가슴 위 정면 사람(목사님) 한 명.
# 방법: Skin 모디파이어 + Subdivision으로 몸(목·어깨 경사·가슴)을 잡고, 머리는 구를 비틀어 턱을 만들고,
# 툰 셰이딩(Diffuse → Shader to RGB → ColorRamp 상수 3단), 인버티드 헐 외곽선(Solidify 뒤집기 + 뒷면 버림), EEVEE.
# blender -b --factory-startup -noaudio --python bust.py -- out.png
import bpy, bmesh, math, sys
from mathutils import Vector

out = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def hexc(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c] + [1]

def toon(name, light, base, shade, cut=(0.0, 0.32, 0.9)):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; n = nt.nodes; n.clear()
    d = n.new('ShaderNodeBsdfDiffuse'); s2r = n.new('ShaderNodeShaderToRGB'); bw = n.new('ShaderNodeRGBToBW')
    r = n.new('ShaderNodeValToRGB'); e = n.new('ShaderNodeEmission'); o = n.new('ShaderNodeOutputMaterial')
    r.color_ramp.interpolation = 'CONSTANT'
    els = r.color_ramp.elements
    els[0].position = cut[0]; els[0].color = hexc(shade)
    els[1].position = cut[2]; els[1].color = hexc(light)
    mid = els.new(cut[1]); mid.color = hexc(base)
    nt.links.new(d.outputs[0], s2r.inputs[0]); nt.links.new(s2r.outputs[0], bw.inputs[0])
    nt.links.new(bw.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], e.inputs[0])
    nt.links.new(e.outputs[0], o.inputs[0])
    return m

def flat(name, col):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n = m.node_tree.nodes; n.clear()
    e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = hexc(col)
    o = n.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs[0], o.inputs[0])
    return m

def outline_mat(col):
    m = flat('ol' + col, col); m.use_backface_culling = True
    return m

def outline(ob, col, w):
    ob.data.materials.append(outline_mat(col))
    s = ob.modifiers.new('ol', 'SOLIDIFY'); s.thickness = w; s.offset = 1
    s.use_flip_normals = True; s.use_rim = False; s.material_offset = len(ob.data.materials) - 1

def link(me, name):
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); return ob

def smooth(ob):
    for p in ob.data.polygons: p.use_smooth = True

def ellipsoid(name, loc, r, mat, rot=(0, 0, 0), seg=32):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=1)
    bm.to_mesh(me); bm.free()
    ob = link(me, name); ob.scale = r; ob.location = loc; ob.rotation_euler = rot
    ob.data.materials.append(mat); smooth(ob); return ob

SKIN = toon('skin', '#fde4d3', '#f5c9ad', '#dc9f82', cut=(0.0, 0.2, 0.92))
HAIR = toon('hair', '#5a4034', '#3b2a22', '#24180f')
JACK = toon('jacket', '#5b6169', '#4b5058', '#363a40')
LAP = toon('lapel', '#6a7079', '#575d66', '#3f444a')
SHIRT = toon('shirt', '#ffffff', '#eef1f4', '#c9d0d7')
TIE = toon('tie', '#7f8c99', '#5a6b7a', '#404d59')
WHITE = flat('white', '#ffffff'); IRIS = flat('iris', '#4a3226'); PUPIL = flat('pupil', '#15171a')
MOUTH = flat('mouth', '#8a3b34'); BROW = flat('brow', '#2e211a'); CHEEK = flat('cheek', '#f3b7a0')
SOL, INK = '#7a4636', '#15171a'

# ---------- 머리: 구를 비틀어 두개·광대·턱 ----------
HC = Vector((0, 0, 1.652)); HW, HD, HH = 0.074, 0.088, 0.112   # 반폭·반깊이·반높이 (머리 높이 0.224 m)
me = bpy.data.meshes.new('head'); bm = bmesh.new()
bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=40, radius=1)
for v in bm.verts:
    x, y, z = v.co
    if z < 0:                       # 아래쪽: 턱으로 좁아진다
        u = (-z)
        x *= 1 - 0.34 * u ** 1.6
        y *= 1 - 0.18 * u ** 2
        z *= 1.04
    if y > 0 and z > -0.2: y *= 1.07   # 뒤통수
    if y < 0: y *= 0.92                # 얼굴 앞을 조금 평평하게
    if z > 0: x *= 1 + 0.07 * z        # 두개 위를 넓게(달걀 꼴 막기)
    v.co = Vector((x * HW, y * HD, z * HH))
bm.to_mesh(me); bm.free()
head = link(me, 'head'); head.location = HC; head.data.materials.append(SKIN); smooth(head)
sub = head.modifiers.new('sub', 'SUBSURF'); sub.levels = sub.render_levels = 1

def surf(x, z):
    """얼굴 앞면 위의 점(세계 좌표). 머리 로컬에서 앞(-Y)으로 광선."""
    ok, p, n, i = head.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)))
    return HC + p, n

# 귀(머리카락보다 먼저 붙인다)
for sx in (-1, 1):
    ellipsoid('ear', HC + Vector((sx * 0.072, 0.012, -0.012)), (0.012, 0.007, 0.022), SKIN, rot=(0, sx * 0.25, 0))

# 눈: 흰자·홍채·눈동자·빛 점. 눈 높이 = 머리 가운데보다 조금 아래(스타일 비례)
EZ, EX = -0.008, 0.029
for sx in (-1, 1):
    p, n = surf(sx * EX, EZ)
    ellipsoid('eyew', p + Vector((0, 0.004, 0)), (0.0145, 0.006, 0.0105), WHITE)
    ellipsoid('iris', p + Vector((sx * -0.001, -0.0015, -0.0005)), (0.0085, 0.004, 0.0095), IRIS)
    ellipsoid('pupil', p + Vector((sx * -0.001, -0.0035, -0.0005)), (0.0042, 0.002, 0.005), PUPIL)
    ellipsoid('spark', p + Vector((sx * -0.001 - 0.003, -0.0052, 0.0035)), (0.0022, 0.001, 0.0022), WHITE)
    pb, _ = surf(sx * (EX + 0.002), EZ + 0.024)
    ellipsoid('brow', pb + Vector((0, -0.001, 0)), (0.016, 0.003, 0.0032), BROW, rot=(0, sx * 0.12, 0))
    pc, _ = surf(sx * 0.043, EZ - 0.03)
    ellipsoid('cheek', pc + Vector((0, 0.001, 0)), (0.011, 0.002, 0.006), CHEEK)

# 코: 작은 덩어리(윤곽은 외곽선이 그린다)
pn, _ = surf(0, EZ - 0.032)
nose = ellipsoid('nose', pn + Vector((0, 0.002, 0)), (0.0085, 0.009, 0.012), SKIN)
# 입: 말하는 입(조금 벌림)
pm, _ = surf(0, EZ - 0.062)
ellipsoid('mouth', pm + Vector((0, 0.001, 0)), (0.013, 0.003, 0.0055), MOUTH)
ellipsoid('teeth', pm + Vector((0, -0.0008, 0.0028)), (0.0095, 0.002, 0.0018), WHITE)

# ---------- 머리카락: 두개 껍질 + 앞머리 덩어리 ----------
me = head.data.copy(); hair = link(me, 'hair'); hair.location = HC
hair.data.materials.clear(); hair.data.materials.append(HAIR)
bm = bmesh.new(); bm.from_mesh(me)
kill = []
for v in bm.verts:
    x, y, z = v.co.x / HW, v.co.y / HD, v.co.z / HH
    front = y < -0.2
    line = 0.48 - 0.12 * abs(x) if front else (-0.05 if y < 0.5 else -0.5)
    if z < line: kill.append(v)
    else:
        v.co.x *= 1.075; v.co.y *= 1.07; v.co.z = v.co.z * 1.07 + 0.004
bmesh.ops.delete(bm, geom=kill, context='VERTS'); bm.to_mesh(me); bm.free()
smooth(hair)
so = hair.modifiers.new('th', 'SOLIDIFY'); so.thickness = 0.008; so.offset = 1
s2 = hair.modifiers.new('sub', 'SUBSURF'); s2.levels = s2.render_levels = 1
# 앞머리: 왼쪽에서 오른쪽으로 넘긴 덩어리 다섯
for i, (x, z, rx, rz, ang) in enumerate([(-0.05, 0.075, 0.03, 0.016, -0.5), (-0.022, 0.085, 0.032, 0.016, -0.35),
                                         (0.008, 0.088, 0.032, 0.015, -0.25), (0.036, 0.08, 0.028, 0.015, -0.15),
                                         (0.058, 0.06, 0.02, 0.018, 0.3)]):
    p, n = surf(x, z)
    ellipsoid('fringe', p + Vector((0, -0.004, 0.004)), (rx, 0.012, rz), HAIR, rot=(0, ang, 0))
# 옆머리(귀 위)
for sx in (-1, 1):
    ellipsoid('side', HC + Vector((sx * 0.07, 0.01, 0.03)), (0.014, 0.05, 0.04), HAIR, rot=(0.2, 0, 0))

# ---------- 몸: Skin 모디파이어로 목·어깨 경사·가슴 ----------
def skin_body(name, verts, edges, radii, mat, levels=2):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, edges, []); ob = link(me, name)
    ob.modifiers.new('skin', 'SKIN')
    for i, r in enumerate(radii): ob.data.skin_vertices[0].data[i].radius = r
    ob.data.skin_vertices[0].data[0].use_root = True
    s = ob.modifiers.new('sub', 'SUBSURF'); s.levels = s.render_levels = levels
    ob.data.materials.append(mat); return ob

# 재킷: 허리 → 가슴 → 목 밑 → 양 어깨 → 위팔
V = [(0, 0.01, 1.05), (0, 0.0, 1.30), (0, 0.012, 1.46), (-0.13, 0.015, 1.415), (0.13, 0.015, 1.415),
     (-0.175, 0.02, 1.34), (0.175, 0.02, 1.34), (-0.19, 0.03, 1.10), (0.19, 0.03, 1.10)]
E = [(0, 1), (1, 2), (2, 3), (2, 4), (3, 5), (4, 6), (5, 7), (6, 8)]
R = [(0.13, 0.095), (0.145, 0.105), (0.07, 0.065), (0.058, 0.068), (0.058, 0.068), (0.052, 0.06), (0.052, 0.06), (0.045, 0.052), (0.045, 0.052)]
# 몸통은 단면을 쌓아(loft) 만든다: 높이별 반폭·반깊이 표. 승모근 경사(목 → 어깨)가 여기서 나온다
PROF = [(1.00, 0.140, 0.095), (1.20, 0.150, 0.100), (1.32, 0.165, 0.105), (1.39, 0.172, 0.100),
        (1.415, 0.166, 0.092), (1.435, 0.146, 0.082), (1.455, 0.112, 0.070), (1.472, 0.078, 0.060), (1.49, 0.058, 0.052)]
def lerp_prof(z):
    for (z0, w0, d0), (z1, w1, d1) in zip(PROF, PROF[1:]):
        if z0 <= z <= z1:
            u = (z - z0) / (z1 - z0)
            return w0 + (w1 - w0) * u, d0 + (d1 - d0) * u
    return PROF[-1][1:]
N, ROWS = 96, 160
me = bpy.data.meshes.new('jacket'); bm = bmesh.new(); rows = []
for j in range(ROWS + 1):
    z = PROF[0][0] + (PROF[-1][0] - PROF[0][0]) * j / ROWS
    w, d = lerp_prof(z); ring = []
    for i in range(N):
        a_ = 2 * math.pi * i / N; c, s_ = math.cos(a_), math.sin(a_)
        k = 2.6   # 초타원: 재킷의 각진 어깨
        x = w * math.copysign(abs(c) ** (2 / k), c); y = d * math.copysign(abs(s_) ** (2 / k), s_)
        ring.append(bm.verts.new((x, y + 0.012, z)))
    rows.append(ring)
for j in range(ROWS):
    for i in range(N):
        bm.faces.new((rows[j][i], rows[j][(i + 1) % N], rows[j + 1][(i + 1) % N], rows[j + 1][i]))
bm.to_mesh(me); bm.free(); jacket = link(me, 'jacket'); jacket.data.materials.append(JACK); smooth(jacket)
sj = jacket.modifiers.new('sub', 'SUBSURF'); sj.levels = sj.render_levels = 1
# 팔(소매): 어깨에서 내려오는 관. 몸통과 외곽선으로 갈린다
for sx in (-1, 1):
    skin_body('sleeve', [(sx * 0.128, 0.02, 1.38), (sx * 0.172, 0.03, 1.22), (sx * 0.18, 0.04, 1.02)], [(0, 1), (1, 2)],
              [(0.052, 0.058), (0.047, 0.052), (0.043, 0.048)], JACK)
for p in jacket.data.polygons: p.use_smooth = True
# 목: 머리 밑에서 재킷 안으로
neck = skin_body('neck', [(0, 0.012, 1.40), (0, 0.008, 1.585)], [(0, 1)], [(0.05, 0.047), (0.044, 0.042)], SKIN)
# 셔츠 깃(목 둘레) + 앞판(V) + 넥타이: 재킷 앞면에 Shrinkwrap으로 붙인다
def front_piece(name, pts, mat, off):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new(); vs = [bm.verts.new((x, -0.3, z)) for x, z in pts]; bm.faces.new(vs)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=24, use_grid_fill=True)
    bm.to_mesh(me); bm.free(); ob = link(me, name); ob.data.materials.append(mat)
    sw = ob.modifiers.new('sw', 'SHRINKWRAP'); sw.target = jacket; sw.wrap_method = 'PROJECT'
    sw.use_project_y = True; sw.use_negative_direction = True; sw.use_positive_direction = True; sw.offset = off
    return ob
front_piece('shirt', [(-0.06, 1.49), (0.06, 1.49), (0.0, 1.27)], SHIRT, 0.002)
front_piece('tie', [(-0.011, 1.445), (0.011, 1.445), (0.017, 1.30), (0.0, 1.275), (-0.017, 1.30)], TIE, 0.0055)
front_piece('lapelL', [(-0.052, 1.475), (-0.002, 1.27), (-0.045, 1.33), (-0.085, 1.44)], LAP, 0.004)
front_piece('lapelR', [(0.052, 1.475), (0.002, 1.27), (0.045, 1.33), (0.085, 1.44)], LAP, 0.004)
collar = bpy.data.meshes.new('collar'); bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=False, segments=48, radius1=0.06, radius2=0.054, depth=0.05)
bm.to_mesh(collar); bm.free(); col = link(collar, 'collar'); col.location = (0, 0.012, 1.50); col.rotation_euler = (0.32, 0, 0)
col.data.materials.append(SHIRT); smooth(col)
c2 = col.modifiers.new('th', 'SOLIDIFY'); c2.thickness = 0.004

# 외곽선: 살갗은 갈색, 나머지 먹색. 굵기(m): 화면에서 약 3px
for ob in list(sc.collection.objects):
    if ob.type != 'MESH': continue
    nm = ob.name
    if nm.startswith(('eyew', 'iris', 'pupil', 'spark', 'cheek', 'teeth', 'mouth', 'brow', 'shirt', 'tie', 'lapel')): continue
    c = SOL if ob.data.materials[0] == SKIN else INK
    outline(ob, c, 0.0018 if nm.startswith(('nose', 'ear')) else 0.0026)

# ---------- 빛·카메라·렌더 ----------
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.0; sun.use_shadow = False
so_ = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so_)
so_.rotation_euler = (math.radians(52), math.radians(-10), math.radians(-14))   # 왼쪽 위 앞에서
cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = 0.62
co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co)
co.location = (0, -3, 1.53); co.rotation_euler = (math.radians(90), 0, 0); sc.camera = co
w = bpy.data.worlds.new('w'); w.color = (0, 0, 0); sc.world = w
sc.render.engine = 'BLENDER_EEVEE'
sc.render.resolution_x = sc.render.resolution_y = 900
sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
