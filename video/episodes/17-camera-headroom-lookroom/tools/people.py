# 17편 사람 셋(목사님·싱어·인도자)을 Blender EEVEE 툰으로 그린다. 외부 모델·텍스처 파일 없음, 깔린 Blender만 쓴다.
# 바탕: docs/research/character-drawing-bust.py(단면을 쌓은 몸통, 3단 툰, 인버티드 헐)
# 시안에서 모자랐던 곳을 고친 것:
#   얼굴 그늘: 머리에 NormalEdit(RADIAL) → 얼굴 그늘이 공처럼 한 번만 갈린다(코·눈두덩 얼룩 없음)
#   옆얼굴: 코·눈썹뼈·입술·턱을 머리 메시 자체에 돋워 외곽선이 옆얼굴 윤곽을 그린다
#   머리카락: 껍질 + 끝이 가는 가닥 덩어리(관)로 가르마·앞머리 결을 낸다. 싱어는 단발 껍질
#   팔다리: 관절 자리를 IK·FK로 정하고 매끈한 관으로 잇는다(관 팔·공 어깨 대신 단면 반지름표)
#   손: 마이크를 감싼 주먹(손바닥 + 마디 셋 손가락 넷 + 엄지)
#   걷기: 다리·팔·골반 높이를 걸음 위상의 식으로(제자리 걸음, 카메라가 따라간다)
#
#   blender -b --factory-startup -noaudio --python people.py -- <job> <outdir>
#   job: probe | pastor | singer | leader | stage
import bpy, bmesh, math, sys, json, os
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

ARGS = sys.argv[sys.argv.index('--') + 1:]
JOB, OUTDIR = ARGS[0], ARGS[1]
os.makedirs(OUTDIR, exist_ok=True)

V = Vector
OL = [0.0026]          # 외곽선 굵기(m). 렌더마다 화면 px로 맞춘다


def hexc(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c] + [1]


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global SC, M
    SC = bpy.context.scene
    M = mats()


def toon(name, light, base, shade, cut=(0.0, 0.3, 0.86)):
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


def mats():
    d = dict(
        SKIN=toon('skin', '#fde4d3', '#f5c9ad', '#dc9f82', cut=(0.0, 0.14, 0.97)),
        SKIN_N=toon('skinn', '#f5c9ad', '#dc9f82', '#c98d72', cut=(0.0, 0.2, 0.9)),
        HAIR=toon('hair', '#5c4336', '#3b2a22', '#24180f'),
        HAIR_W=toon('hairw', '#4a3530', '#2b1e1a', '#170f0c'),
        JACK=toon('jacket', '#5d636b', '#4b5058', '#363a40'),
        LAP=toon('lapel', '#686e77', '#565c65', '#3f444a'),
        SHIRT=toon('shirt', '#ffffff', '#eef1f4', '#c9d0d7'),
        TIE=toon('tie', '#7f8c99', '#5a6b7a', '#404d59'),
        KNIT=toon('knit', '#86638a', '#6d4c6e', '#503651'),
        KNIT2=toon('knit2', '#755578', '#5b3e5c', '#432c44'),
        BLUE=toon('blue', '#71849a', '#5a6b7a', '#44525e'),
        PANTS=toon('pants', '#4a5058', '#3a3f45', '#2a2e33'),
        PANTS2=toon('pants2', '#3d4249', '#2d3138', '#1f2226'),
        SHOE=toon('shoe', '#3a3e44', '#25282d', '#15171a'),
        MICB=toon('micb', '#454a52', '#2d3138', '#1d2024'),
        MICH=toon('mich', '#eef1f4', '#c3c9d0', '#8d959f'),
        POLE=toon('pole', '#c3c9d0', '#8d959f', '#6b737c'),
        INKM=toon('inkm', '#3a3f45', '#25282d', '#15171a'),
        WHITE=flat('white', '#ffffff'), IRIS=flat('iris', '#5a3a2a'), PUPIL=flat('pupil', '#15171a'),
        MOUTH=flat('mouth', '#7d332e'), TONGUE=flat('tongue', '#c25a50'), BROW=flat('brow', '#2e211a'),
        LASH=flat('lash', '#24180f'), CHEEK=flat('cheek', '#f3b2a0'), NOSESH=flat('nosesh', '#e2a88c'),
        LIP=flat('lip', '#d0857a'), EARIN=flat('earin', '#e4ab90'), BTN=flat('btn', '#2f3a44'),
    )
    return d


SOL, INK = '#7a4636', '#15171a'
NO_OUTLINE = ('eyew', 'iris', 'pupil', 'spark', 'cheek', 'teeth', 'mouth', 'tongue', 'brow', 'lash', 'lid',
              'shirtF', 'tie', 'lapel', 'nosesh', 'lip', 'earin', 'btn', 'placket', 'grille')


def link(me, name, parent=None):
    ob = bpy.data.objects.new(name, me); SC.collection.objects.link(ob)
    if parent: ob.parent = parent
    return ob


def empty(name, loc, parent=None):
    ob = bpy.data.objects.new(name, None); SC.collection.objects.link(ob)
    ob.location = loc
    if parent: ob.parent = parent
    return ob


def smooth(ob):
    for p in ob.data.polygons: p.use_smooth = True


def subsurf(ob, lv=1):
    s = ob.modifiers.new('sub', 'SUBSURF'); s.levels = s.render_levels = lv


def ellipsoid(name, loc, r, mat, rot=(0, 0, 0), seg=32, parent=None):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=1)
    bm.to_mesh(me); bm.free()
    ob = link(me, name, parent); ob.scale = r; ob.location = loc; ob.rotation_euler = rot
    ob.data.materials.append(mat); smooth(ob); return ob


def oriented(name, loc, r, mat, xdir, ydir, seg=28, parent=None):
    """축을 xdir·ydir(·zdir = x×y)로 돌린 타원체"""
    ob = ellipsoid(name, (0, 0, 0), (1, 1, 1), mat, seg=seg, parent=parent)
    x = xdir.normalized(); y = (ydir - x * ydir.dot(x)).normalized(); z = x.cross(y)
    R = Matrix((x, y, z)).transposed()
    ob.matrix_basis = Matrix.Translation(loc) @ R.to_4x4() @ Matrix.Diagonal((r[0], r[1], r[2], 1))
    return ob


def catmull(pts, n=8):
    """관절 점을 지나는 매끈한 곡선(Catmull-Rom)"""
    if len(pts) < 3: return [V(p) for p in pts]
    P = [V(pts[0]) * 2 - V(pts[1])] + [V(p) for p in pts] + [V(pts[-1]) * 2 - V(pts[-2])]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(V(pts[-1]))
    return out


def tube(name, pts, rad, mat, seg=24, up=V((0, 1, 0)), caps=(True, True), parent=None, aspect=None):
    """점들(pts)을 따라 반지름 rad(점마다)인 관. aspect: 점마다 (가로 배율, 세로 배율)"""
    pts = [V(p) for p in pts]; n = len(pts)
    T = []
    for i in range(n):
        a = pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]
        T.append(a.normalized() if a.length > 1e-9 else V((0, 0, 1)))
    nrm = up - T[0] * up.dot(T[0])
    if nrm.length < 1e-6: nrm = V((1, 0, 0)) - T[0] * T[0].x
    nrm.normalize()
    N = [nrm]
    for i in range(1, n):
        b = N[-1] - T[i] * N[-1].dot(T[i]); N.append(b.normalized() if b.length > 1e-9 else N[-1])
    bm = bmesh.new(); rings = []

    def ring(c, t, nn, rx, ry):
        bb = t.cross(nn)
        return [bm.verts.new(c + nn * (math.cos(2 * math.pi * k / seg) * rx) + bb * (math.sin(2 * math.pi * k / seg) * ry)) for k in range(seg)]

    def cap(i, sgn):
        c, t, nn = pts[i], T[i] * sgn, N[i]
        r = rad[i]; ax, ay = aspect[i] if aspect else (1, 1)
        rs = []
        for th in (25, 50, 70, 84):
            a = math.radians(th)
            rs.append(ring(c + t * (r * math.sin(a) * 0.9), T[i], nn, r * math.cos(a) * ax, r * math.cos(a) * ay))
        tip = bm.verts.new(c + t * (r * 0.9))
        return rs, tip

    for i in range(n):
        ax, ay = aspect[i] if aspect else (1, 1)
        rings.append(ring(pts[i], T[i], N[i], rad[i] * ax, rad[i] * ay))

    def bridge(r1, r2, flip=False):
        for k in range(seg):
            q = (r1[k], r1[(k + 1) % seg], r2[(k + 1) % seg], r2[k])
            bm.faces.new(q[::-1] if flip else q)

    for i in range(n - 1): bridge(rings[i], rings[i + 1])
    for which, (i, sgn) in enumerate(((0, -1), (n - 1, 1))):
        if not caps[which]: continue
        rs, tip = cap(i, sgn)
        prev = rings[i]
        for r_ in rs:
            bridge(prev, r_, flip=(sgn < 0)); prev = r_
        for k in range(seg):
            f = (prev[k], prev[(k + 1) % seg], tip)
            bm.faces.new(f[::-1] if sgn < 0 else f)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = link(me, name, parent); ob.data.materials.append(mat); smooth(ob)
    return ob


def loft(name, prof, mat, k=2.6, N=96, rows=150, parent=None, yoff=0.012):
    """높이별 (z, 반폭, 반깊이, y 가운데) 표에서 초타원 단면을 쌓은 몸통"""
    def at(z):
        for a, b in zip(prof, prof[1:]):
            if a[0] <= z <= b[0]:
                u = (z - a[0]) / (b[0] - a[0])
                return [a[j] + (b[j] - a[j]) * u for j in (1, 2, 3)]
        return list(prof[-1][1:]) if z > prof[-1][0] else list(prof[0][1:])
    bm = bmesh.new(); R = []
    z0, z1 = prof[0][0], prof[-1][0]
    for j in range(rows + 1):
        z = z0 + (z1 - z0) * j / rows
        w, d, yc = at(z); ring = []
        for i in range(N):
            a_ = 2 * math.pi * i / N; c, s_ = math.cos(a_), math.sin(a_)
            x = w * math.copysign(abs(c) ** (2 / k), c); y = d * math.copysign(abs(s_) ** (2 / k), s_)
            ring.append(bm.verts.new((x, y + yc + yoff, z)))
        R.append(ring)
    for j in range(rows):
        for i in range(N):
            bm.faces.new((R[j][i], R[j][(i + 1) % N], R[j + 1][(i + 1) % N], R[j + 1][i]))
    # 아래를 막는다(밑이 비어 외곽선이 뚫리지 않게)
    c0 = bm.verts.new((0, prof[0][3] + yoff, z0))
    for i in range(N): bm.faces.new((R[0][(i + 1) % N], R[0][i], c0))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = link(me, name, parent); ob.data.materials.append(mat); smooth(ob); subsurf(ob, 1)
    return ob


def outline_all():
    cache = {}
    for ob in list(SC.collection.objects):
        if ob.type != 'MESH' or not ob.data.materials: continue
        nm = ob.name
        if nm.startswith(NO_OUTLINE): continue
        col = SOL if ob.data.materials[0].name.startswith('skin') else INK
        if col not in cache:
            m = flat('ol' + col, col); m.use_backface_culling = True; cache[col] = m
        ob.data.materials.append(cache[col])
        s = ob.modifiers.new('ol', 'SOLIDIFY')
        w = OL[0] * (0.7 if nm.startswith(('nose', 'ear', 'finger', 'thumb')) else 1.0)
        s.thickness = w; s.offset = 1
        s.use_flip_normals = True; s.use_rim = False; s.material_offset = len(ob.data.materials) - 1


# ---------------------------------------------------------------- 사람
# 몸 좌표: 바닥 가운데가 원점, 앞이 −Y, 위가 +Z, 사람의 오른쪽이 −X.
HC = V((0, 0, 1.652))            # 머리 가운데(정수리 1.764, 턱 1.54)
HW, HD, HH = 0.074, 0.088, 0.112
NECK_PIVOT = V((0, 0.012, 1.545))
EYE_Z = -0.008                   # 머리 가운데 기준 눈 높이


def head_shape(x, y, z, fem):
    if z < 0:
        u = -z
        x *= 1 - (0.30 if fem else 0.34) * u ** 1.6
        y *= 1 - 0.18 * u ** 2
        z *= 1.04
    if y > 0 and z > -0.2: y *= 1.07
    if y > -0.1 and z < -0.12:                   # 귀 밑에서 턱 쪽으로 들어가는 턱선(옆얼굴)
        y = -0.1 + (y + 0.1) * (1 - 0.6 * min(1.0, (-z - 0.12) / 0.6))
    if y < 0: y *= 0.92
    if z > 0: x *= 1 + 0.07 * z
    if y < 0:
        f = -y                                   # 앞쪽일수록 1
        cx = math.exp(-(x / 0.12) ** 2)
        if -0.47 < z < 0.02:                     # 코: 콧등에서 코끝(−0.36)까지 돋고 밑에서 들어간다
            g = ((0.02 - z) / 0.38) ** 1.5 if z > -0.36 else max(0.0, 1 - (-0.36 - z) / 0.11) ** 1.2
            y -= (0.26 if fem else 0.32) * g * cx * f ** 2
        y += 0.03 * math.exp(-((z - 0.02) / 0.06) ** 2) * cx * f ** 2                              # 콧등 오목
        y -= 0.035 * math.exp(-((z - 0.12) / 0.08) ** 2) * math.exp(-(x / 0.5) ** 2) * f ** 3   # 눈썹뼈
        y -= 0.06 * math.exp(-((z + 0.57) / 0.07) ** 2) * math.exp(-(x / 0.24) ** 2) * f ** 3  # 입술
        y += 0.03 * math.exp(-((z + 0.68) / 0.05) ** 2) * math.exp(-(x / 0.2) ** 2) * f ** 3    # 입술 밑 오목
        y -= (0.05 if fem else 0.07) * math.exp(-((z + 0.84) / 0.08) ** 2) * math.exp(-(x / 0.3) ** 2) * f ** 3  # 턱
    return x, y, z


def build_head(spec, pivot):
    fem = spec.get('fem', False)
    M_ = M
    off = HC - NECK_PIVOT                        # 머리 가운데(피벗 기준)
    me = bpy.data.meshes.new('head'); bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=64, radius=1)
    for v in bm.verts:
        x, y, z = head_shape(*v.co, fem)
        v.co = V((x * HW, y * HD, z * HH))
    bm.to_mesh(me); bm.free()
    head = link(me, 'head', pivot); head.location = off; head.data.materials.append(M_['SKIN']); smooth(head)
    subsurf(head, 1)
    ne = head.modifiers.new('rad', 'NORMAL_EDIT'); ne.mode = 'RADIAL'; ne.offset = (0, 0.25 * HD, 0.1 * HH)
    bpy.context.view_layer.update()

    def surf(x, z, nrm=False):
        ok, p, n, i = head.ray_cast(V((x, -1, z)), V((0, 1, 0)))
        return (off + p, n) if nrm else off + p

    def P(name, p, r, mat, rot=(0, 0, 0)):
        return ellipsoid(name, p, r, mat, rot=rot, parent=pivot)
    P0 = P

    # 귀
    for sx in (-1, 1):
        P('ear', off + V((sx * 0.074, 0.014, -0.016)), (0.013, 0.009, 0.024), M_['SKIN'], rot=(0, sx * 0.25, sx * -0.2))
        P('earin', off + V((sx * 0.0795, 0.008, -0.016)), (0.0055, 0.005, 0.014), M_['EARIN'], rot=(0, sx * 0.25, sx * -0.2))
    # 눈
    EX = 0.029
    for sx in (-1, 1):
        p0, nn = surf(sx * EX, EYE_Z, True)
        ge = empty('eyeg', p0, pivot); ge.rotation_euler = (0, 0, math.atan2(nn.x, -nn.y) * 0.85)   # 눈을 머리 겉면에 붙여 돌린다
        p = V((0, 0, 0))

        def P(name, q, r, mat, rot=(0, 0, 0), _ge=ge):
            return ellipsoid(name, q, r, mat, rot=rot, parent=_ge)
        P('eyew', p + V((0, 0.0035, 0)), (0.0156, 0.006, 0.0112 if fem else 0.0104), M_['WHITE'])
        if spec.get('blink'):
            P('lid', p + V((0, -0.0005, -0.001)), (0.015, 0.006, 0.0022), M_['LASH'])
        else:
            P('iris', p + V((sx * -0.0012, -0.0016, -0.0006)), (0.0088, 0.004, 0.0092), M_['IRIS'])
            P('pupil', p + V((sx * -0.0012, -0.0036, -0.0006)), (0.0043, 0.002, 0.0052), M_['PUPIL'])
            P('spark', p + V((sx * -0.0012 - 0.0032, -0.0053, 0.0036)), (0.0024, 0.001, 0.0024), M_['WHITE'])
            # 윗눈꺼풀 선(눈 위를 덮는 짙은 활): 작은 화면에서 눈을 살린다
            P('lid', p + V((0, -0.0022, 0.0108 if fem else 0.0102)), (0.0166, 0.0035, 0.0026 if fem else 0.0022), M_['LASH'],
              rot=(0, sx * 0.1, 0))
        P = P0
        pb = surf(sx * (EX + 0.002), EYE_Z + (0.026 if fem else 0.024))
        P('brow', pb + V((0, -0.0012, 0)), (0.0165, 0.003, 0.0026 if fem else 0.0034), M_['BROW'], rot=(0, sx * (0.08 if fem else 0.12), 0))
        pc = surf(sx * 0.044, EYE_Z - 0.032)
        P('cheek', pc + V((0, 0.001, 0)), (0.011, 0.002, 0.0055), M_['CHEEK'])
    # 코 그늘(빛 반대쪽 = 사람의 왼쪽 아래)
    pn = surf(0.006, EYE_Z - 0.04)
    P('nosesh', pn + V((0, -0.0005, 0)), (0.0055, 0.002, 0.0035), M_['NOSESH'], rot=(0, -0.4, 0))
    # 입: 벌림 m(0~1)
    m = spec.get('mouth', 0.0)
    pm = surf(0, EYE_Z - 0.064)
    if m < 0.08:
        P('mouth', pm + V((0, 0.0005, 0)), (0.0115, 0.002, 0.0016), M_['MOUTH'])
    else:
        hz = 0.0022 + 0.0085 * m
        P('mouth', pm + V((0, 0.0012, -0.0015 * m)), (0.0115 + 0.002 * m, 0.003, hz), M_['MOUTH'])
        if m > 0.25:
            P('teeth', pm + V((0, -0.0006, hz * 0.62 - 0.0015 * m)), (0.0088, 0.002, 0.0018), M_['WHITE'])
            P('tongue', pm + V((0, 0.0002, -hz * 0.55)), (0.0075, 0.002, 0.0028 * m + 0.001), M_['TONGUE'])
    if fem:
        P('lip', pm + V((0, 0.0015, -0.0045 - 0.009 * m)), (0.0085, 0.002, 0.0022), M_['LIP'])
    return head, off


def ray_head(head, d, extra=0.0):
    """머리 가운데에서 d쪽으로 쏜 광선이 살갗에 닿는 점(피벗 기준) + 바깥으로 extra"""
    off = HC - NECK_PIVOT
    d = V(d).normalized()
    ok, p, n, i = head.ray_cast(d * 0.0, d)
    if not ok: p = V((d.x * HW, d.y * HD, d.z * HH))
    return off + p + d * extra


def sph(az, el):
    a, e = math.radians(az), math.radians(el)
    return V((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))


def clump(name, head, path, r0, mat, pivot, lift=0.010, n=7):
    """머리 위 (방위각, 앙각) 점들을 따라가는 끝이 가는 가닥 덩어리"""
    pts = [ray_head(head, sph(az, el), lift + ex) for az, el, ex in path]
    pts = catmull(pts, n)
    m = len(pts)
    rad = [r0 * (1 - (i / (m - 1)) ** 1.4) ** 0.8 + 0.0008 for i in range(m)]
    return tube(name, pts, rad, mat, seg=12, parent=pivot, caps=(True, True))


HL = [(0, 0.46), (35, 0.42), (62, 0.30), (76, 0.02), (86, -0.16), (96, 0.10), (112, 0.08), (128, -0.16), (150, -0.42), (180, -0.48)]


def hairline_az(x, y, lift=0.0):
    """머리 둘레 방위(0 = 이마, 180 = 뒤통수)마다의 머리카락 선 높이(정규화)"""
    a = abs(math.degrees(math.atan2(x, -y)))
    for (a0, h0), (a1, h1) in zip(HL, HL[1:]):
        if a0 <= a <= a1:
            return h0 + (h1 - h0) * (a - a0) / (a1 - a0) + lift
    return HL[-1][1]


def hair_shell(head, mat, pivot, hairline, scale=(1.075, 1.07, 1.07), dz=0.004, thick=0.008):
    me = head.data.copy(); hair = link(me, 'hair', pivot); hair.location = head.location
    hair.data.materials.clear(); hair.data.materials.append(mat)
    bm = bmesh.new(); bm.from_mesh(me); kill = []
    below = {v.index: v.co.z / HH < hairline(v.co.x / HW, v.co.y / HD) for v in bm.verts}
    for v in bm.verts:
        x, y, z = v.co.x / HW, v.co.y / HD, v.co.z / HH
        if below[v.index]:
            if not any(not below[e.other_vert(v).index] for e in v.link_edges):
                kill.append(v); continue
            # 선 바로 밑 점은 선까지 끌어올려 가장자리를 매끈하게(지운 자리의 톱니를 없앤다)
            h = hairline(x, y); r0 = math.sqrt(max(1e-6, 1 - min(0.999, z * z))); r1 = math.sqrt(max(1e-6, 1 - min(0.999, h * h)))
            v.co.x *= r1 / r0; v.co.y *= r1 / r0; v.co.z = h * HH
        v.co.x *= scale[0]; v.co.y *= scale[1]; v.co.z = v.co.z * scale[2] + dz
    bmesh.ops.delete(bm, geom=kill, context='VERTS'); bm.to_mesh(me); bm.free()
    smooth(hair)
    so = hair.modifiers.new('th', 'SOLIDIFY'); so.thickness = thick; so.offset = 1
    subsurf(hair, 1)
    return hair


def hair_pastor(head, pivot):
    """옆 가르마(사람의 오른쪽), 왼쪽으로 넘긴 짧은 머리"""
    Mh = M['HAIR']
    hair_shell(head, Mh, pivot, lambda x, y: hairline_az(x, y, -0.02))
    # 윗머리: 가르마(방위 −40)에서 사람의 왼쪽으로 넘어간다
    for i, (el, az0, az1) in enumerate([(78, -40, 30), (68, -42, 40), (58, -44, 55), (47, -46, 62), (36, -40, 66),
                                        (85, -30, 60)]):
        clump('hcl', head, [(az0, el, 0.0), ((az0 + az1) / 2, el + 4, 0.004), (az1, el - 10, 0.0)], 0.018, Mh, pivot)
    # 앞머리: 이마 위를 비스듬히 덮는다
    for i, (az0, el0, az1, el1) in enumerate([(-38, 40, -6, 26), (-30, 44, 14, 27), (-20, 46, 32, 24), (-8, 48, 46, 20)]):
        clump('hfr', head, [(az0, el0, 0.0), ((az0 + az1) / 2, (el0 + el1) / 2 + 3, 0.006), (az1, el1, 0.0)], 0.017, Mh, pivot)
    # 가르마 오른쪽(짧게 내려간다)
    for i, (az, el) in enumerate([(-55, 50), (-70, 42), (-85, 34)]):
        clump('hsd', head, [(az + 6, el + 14, 0.0), (az, el, 0.002), (az - 4, el - 14, 0.0)], 0.016, Mh, pivot)
    # 귀 위 옆머리·뒷머리
    for sx in (-1, 1):
        for el in (22, 8):
            clump('hsd', head, [(sx * 95, el + 16, 0.0), (sx * 100, el, 0.0), (sx * 108, el - 10, -0.002)], 0.015, Mh, pivot)
    for az in (140, 165, 190, 215):
        clump('hbk', head, [(az, 40, 0.0), (az, 15, 0.002), (az, -10, -0.002)], 0.018, Mh, pivot)


def hair_leader(head, pivot):
    """짧고 위로 선 머리(앞머리가 조금 올라간다)"""
    Mh = M['HAIR']
    hair_shell(head, Mh, pivot, lambda x, y: hairline_az(x, y, 0.04),
               scale=(1.07, 1.065, 1.06))
    import random
    rnd = random.Random(7)
    for az in range(-60, 61, 20):
        el = 40 + rnd.uniform(-3, 3)
        clump('hfr', head, [(az, el - 2, 0.0), (az * 0.9, el + 10, 0.006), (az * 0.75, el + 22, 0.0)], 0.015, Mh, pivot)
    for az in range(-150, 181, 30):
        clump('hcl', head, [(az, 62, 0.0), (az * 1.02, 72, 0.01), (az * 1.04, 82, 0.0)], 0.016, Mh, pivot)
    for az in (135, 160, 185, 210, 235):
        clump('hbk', head, [(az, 45, 0.0), (az, 18, 0.002), (az, -8, -0.002)], 0.018, Mh, pivot)


def hair_singer(head, pivot):
    """턱선까지 오는 단발. 이마는 옆으로 넘긴 앞머리"""
    Mh = M['HAIR_W']
    off = head.location
    me = bpy.data.meshes.new('bob'); bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=72, v_segments=48, radius=1)
    kill = []
    for v in bm.verts:
        x, y, z = v.co
        front = y < -0.15
        if z < 0.40 - 0.12 * abs(x) and y < 0.02 + 0.45 * max(0.0, -0.05 - z): kill.append(v); continue
        if z < -0.05 and y < 0.2 and abs(x) < 0.55: kill.append(v); continue
        k = 1.10
        if z < 0:                                     # 아래로 늘어지며 조금 벌어진다
            fl = 1 + 0.16 * (-z) ** 1.2
            x *= fl; y = y * fl + 0.05 * (-z)
            z *= 1.65
        v.co = V((x * HW * k, y * HD * k + 0.004, z * HH * k + 0.006))
    bmesh.ops.delete(bm, geom=kill, context='VERTS'); bm.to_mesh(me); bm.free()
    bob = link(me, 'hair', pivot); bob.location = off; bob.data.materials.append(Mh); smooth(bob)
    so = bob.modifiers.new('th', 'SOLIDIFY'); so.thickness = 0.009; so.offset = 1
    subsurf(bob, 1)
    # 앞머리: 사람의 오른쪽에서 왼쪽으로 쓸어 넘긴다
    for az0, el0, az1, el1 in [(30, 50, -30, 18), (18, 52, -48, 16), (40, 46, -10, 20), (5, 54, -62, 12)]:
        clump('hfr', head, [(az0, el0, 0.0), ((az0 + az1) / 2, (el0 + el1) / 2 + 4, 0.008), (az1, el1, 0.002)], 0.019, Mh, pivot)
    for az0, el0, az1, el1 in [(-10, 60, 22, 16), (6, 58, 44, 14), (24, 56, 62, 10)]:   # 사람의 왼쪽(옆얼굴에서 보이는 쪽)으로 내려온 앞머리
        clump('hfr', head, [(az0, el0, 0.0), ((az0 + az1) / 2, (el0 + el1) / 2 + 3, 0.006), (az1, el1, 0.002)], 0.017, Mh, pivot)
    # 옆머리 끝 가닥(턱선에서 안으로 말린다)
    for sx in (-1, 1):
        for az in (112, 135, 158):
            clump('hsd', head, [(sx * az, 30, 0.006), (sx * (az + 4), -20, 0.022), (sx * (az + 2), -62, 0.03)], 0.02, Mh, pivot, n=6)


# ----- 팔·손 -----
def ik(S, W, a, b, pole):
    d = W - S; L = d.length
    L = min(L, (a + b) * 0.999); u = d.normalized()
    ca = (a * a + L * L - b * b) / (2 * a * L); sa = math.sqrt(max(0.0, 1 - ca * ca))
    v = pole - u * pole.dot(u)
    v = v.normalized() if v.length > 1e-6 else V((0, 0, -1))
    return S + (u * ca + v * sa) * a, S + u * L


def arm(name, S, E, W, mat, r=(0.05, 0.043, 0.037, 0.031), parent=None, cuff=None):
    pts = catmull([S, (S + E) / 2, E, (E + W) / 2, W], 6)
    n = len(pts)
    # 반지름: 어깨 → 팔꿈치 → 손목
    rad = []
    for i in range(n):
        u = i / (n - 1)
        rr = r[0] + (r[1] - r[0]) * (u / 0.5) if u < 0.5 else r[2] + (r[3] - r[2]) * ((u - 0.5) / 0.5)
        if u < 0.5: rr = r[0] + (r[1] - r[0]) * (u / 0.5) ** 0.8
        rad.append(rr)
    ob = tube(name, pts, rad, mat, seg=20, parent=parent)
    if cuff:
        dirw = (W - pts[-4]).normalized()
        tube('cuff', [W - dirw * 0.03, W + dirw * 0.004], [r[3] * 1.06, r[3] * 1.06], cuff, seg=20, parent=parent)
    return ob


def hand_open(W, fdir, side, parent, mat):
    """늘어뜨린 손: 손바닥 + 모은 손가락 + 엄지"""
    f = fdir.normalized()
    lat = V((side, 0, 0)); lat = (lat - f * lat.dot(f)).normalized()
    nrm = f.cross(lat)
    oriented('palm', W + f * 0.045, (0.045, 0.036, 0.017), mat, f, lat, parent=parent)
    oriented('finger', W + f * 0.105 + nrm * 0.004, (0.04, 0.032, 0.014), mat, f, lat, parent=parent)
    tube('thumb', [W + f * 0.03 - lat * 0.02 - nrm * 0.01, W + f * 0.07 - lat * 0.035 - nrm * 0.022, W + f * 0.1 - lat * 0.03 - nrm * 0.025],
         [0.012, 0.011, 0.009], mat, seg=12, parent=parent)


def mic_hand(G, axis, palm_dir, parent, mat, micmat=True):
    """손잡이 G에서 마이크를 감싸 쥔 주먹. axis: 마이크 머리 쪽, palm_dir: 손바닥이 놓인 쪽(마이크에서 손등 쪽으로)"""
    a = axis.normalized()
    p = (palm_dir - a * palm_dir.dot(a)).normalized()   # 손바닥 쪽
    q = a.cross(p)                                       # 손가락이 감아 가는 쪽
    rm = 0.0165
    # 마이크
    body = [G - a * 0.11, G + a * 0.07]
    tube('micbody', body, [0.0135, 0.018], M['MICB'], seg=20, parent=parent)
    head = G + a * 0.105
    ellipsoid('michead', head, (0.027, 0.027, 0.029), M['MICH'], parent=parent)
    tube('grille', [G + a * 0.078, G + a * 0.082], [0.0215, 0.0215], M['MICB'], seg=20, parent=parent, caps=(False, False))
    # 손바닥(손등)
    oriented('palm', G + p * (rm + 0.022) - a * 0.005, (0.046, 0.024, 0.04), mat, a, p, parent=parent)
    # 손가락 넷: 손바닥 쪽에서 시작해 마이크 둘레를 감는다
    for i in range(4):
        h = -0.026 + i * 0.0175
        rr = rm + 0.0105
        pts = []
        for th in (10, 60, 115, 170, 215):
            t = math.radians(th)
            pts.append(G + a * h + p * (math.cos(t) * rr) + q * (math.sin(t) * rr))
        pts[0] = pts[0] + p * 0.012
        tube('finger', catmull(pts, 4), [0.0105] * 2 + [0.0098] * (len(catmull(pts, 4)) - 2), mat, seg=12, parent=parent)
    # 엄지: 반대쪽에서 손가락 위로 덮는다
    th_pts = [G + p * (rm + 0.02) - q * 0.02 + a * 0.02, G - q * (rm + 0.01) + a * 0.035, G - q * (rm + 0.004) - p * 0.012 + a * 0.042]
    tube('thumb', catmull(th_pts, 4), [0.0125] + [0.0112] * (len(catmull(th_pts, 4)) - 1), mat, seg=12, parent=parent)
    return head


# ----- 다리 -----
def leg(name, H, K, A, mat, parent, r=(0.074, 0.06, 0.052)):
    pts = catmull([H, (H + K) / 2, K, (K + A) / 2, A], 6)
    n = len(pts)
    rad = [(r[0] + (r[1] - r[0]) * (i / (n - 1)) / 0.5) if i / (n - 1) < 0.5 else (r[1] + (r[2] - r[1]) * ((i / (n - 1)) - 0.5) / 0.5) for i in range(n)]
    tube(name, pts, rad, mat, seg=22, parent=parent, caps=(False, True))


def shoe(A, fwd, pitch, parent):
    """발목 A, 앞쪽 fwd(수평), pitch(라디안, +는 발끝이 들림)"""
    f = V((fwd.x, fwd.y, 0)).normalized()
    up = V((0, 0, 1))
    fr = f * math.cos(pitch) + up * math.sin(pitch)
    ur = up * math.cos(pitch) - f * math.sin(pitch)
    lat = fr.cross(ur)
    c = A + fr * 0.055 - ur * 0.04
    me = bpy.data.meshes.new('shoe'); bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=14, radius=1)
    for v in bm.verts:
        x, y, z = v.co                       # x 앞, y 옆, z 위
        if z < -0.2: z = -0.2 - (z + 0.2) * 0.15
        if x > 0: z *= 1 - 0.35 * x          # 발끝이 낮아진다
        v.co = V((x * 0.135, y * 0.05, z * 0.048))
    bm.to_mesh(me); bm.free()
    ob = link(me, 'shoe', parent); ob.data.materials.append(M['SHOE']); smooth(ob)
    R = Matrix((fr, lat, ur)).transposed()
    ob.matrix_basis = Matrix.Translation(c) @ R.to_4x4()


# ----- 몸통 표 -----
PROF_M = [(0.80, 0.162, 0.108, 0.0), (0.92, 0.158, 0.104, 0.0), (1.02, 0.150, 0.100, 0.0), (1.20, 0.156, 0.106, -0.008),
          (1.32, 0.168, 0.106, -0.005), (1.39, 0.174, 0.100, 0.0), (1.415, 0.168, 0.092, 0.003), (1.435, 0.148, 0.082, 0.006),
          (1.455, 0.114, 0.070, 0.008), (1.472, 0.080, 0.060, 0.010), (1.49, 0.058, 0.052, 0.012)]
PROF_SHIRT = [(0.94, 0.150, 0.098, 0.0), (1.02, 0.146, 0.096, 0.0), (1.20, 0.152, 0.102, -0.008)] + PROF_M[4:]
PROF_F = [(0.84, 0.150, 0.098, 0.0), (0.98, 0.128, 0.088, 0.0), (1.10, 0.130, 0.090, -0.006), (1.22, 0.142, 0.102, -0.016),
          (1.30, 0.150, 0.098, -0.008), (1.37, 0.155, 0.090, 0.0), (1.395, 0.150, 0.084, 0.003), (1.415, 0.134, 0.076, 0.006),
          (1.437, 0.104, 0.064, 0.008), (1.455, 0.074, 0.055, 0.010), (1.475, 0.052, 0.047, 0.012)]
PELVIS = [(0.74, 0.148, 0.098, 0.004), (0.86, 0.156, 0.102, 0.004), (0.98, 0.150, 0.098, 0.0)]


def front_piece(name, pts, mat, target, off, y0=-0.4):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new(); vs = [bm.verts.new((x, y0, z)) for x, z in pts]; bm.faces.new(vs)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=24, use_grid_fill=True)
    bm.to_mesh(me); bm.free(); ob = link(me, name, target.parent); ob.data.materials.append(mat)
    sw = ob.modifiers.new('sw', 'SHRINKWRAP'); sw.target = target; sw.wrap_method = 'PROJECT'
    sw.use_project_y = True; sw.use_negative_direction = True; sw.use_positive_direction = True; sw.offset = off
    return ob


def walk_legs(phase, hipz=0.9, side_sep=0.085, thigh=0.42, shin=0.41):
    """걸음 위상(라디안)에서 두 다리의 엉덩이·무릎·발목(몸 좌표, 앞 −Y)과 발 pitch. 서 있는 발이 바닥에 닿게 골반 높이를 정한다"""
    legs = []
    for sx, ph in ((-1, phase), (1, phase + math.pi)):
        hip_a = math.radians(24) * math.sin(ph)                         # +는 앞으로
        knee_a = math.radians(5 + 55 * max(0.0, math.cos(ph + 0.5)) ** 2)   # 발을 뗀 직후 가장 굽고 앞으로 뻗으며 편다
        Hh = V((sx * side_sep, 0, 0))
        Kk = Hh + V((0, -math.sin(hip_a), -math.cos(hip_a))) * thigh
        sa = hip_a - knee_a
        Aa = Kk + V((0, -math.sin(sa), -math.cos(sa))) * shin
        stance = math.cos(ph) < 0
        pitch = 0.0 if stance else 0.75 * sa                           # 정강이와 같이 돈다(뒤로 가면 발끝이 내려간다)
        if stance and math.sin(ph) < -0.5: pitch = (-math.sin(ph) - 0.5) * -0.6   # 뒤꿈치 들기
        legs.append([Hh, Kk, Aa, pitch, sx])
    low = min(l[2].z for l in legs)
    lift = 0.085 - low                                                  # 발목 높이 0.085
    for l in legs:
        for j in range(3): l[j] = l[j] + V((0, 0, lift))
    return legs, lift


def build_person(spec, pose):
    """spec: kind(pastor|singer|leader), pose: dict"""
    kind = spec['kind']; fem = kind == 'singer'
    root = empty('root', V(pose.get('loc', (0, 0, 0))))
    root.rotation_euler = (0, 0, math.radians(pose.get('yaw', 0)))
    full = pose.get('full', False)
    # 골반 높이(걷기면 걸음마다 오르내림)
    walk = pose.get('walk')
    if walk is not None:
        legs, hipz = walk_legs(walk)
    else:
        hipz = 0.905 if not fem else 0.885
        legs = []
        for sx in (-1, 1):
            Hh = V((sx * 0.085, 0, hipz)); A = V((sx * 0.105, -0.01, 0.085))
            Kk = (Hh + A) / 2 + V((0, -0.012, 0))
            legs.append([Hh, Kk, A, 0.0, sx])
    dz = hipz - 0.905 if walk is not None else hipz - 0.905   # 위몸이 골반을 따라 오르내린다
    body = empty('body', V((0, 0, dz)), root)

    # ---- 몸통 ----
    if kind == 'pastor':
        torso = loft('jacket', PROF_M, M['JACK'], parent=body)
        front_piece('shirtF', [(-0.062, 1.495), (0.062, 1.495), (0.0, 1.25)], M['SHIRT'], torso, 0.003)
        front_piece('tie', [(-0.012, 1.45), (0.012, 1.45), (0.018, 1.29), (0.0, 1.262), (-0.018, 1.29)], M['TIE'], torso, 0.007)
        front_piece('lapelL', [(-0.054, 1.48), (-0.004, 1.25), (-0.05, 1.31), (-0.092, 1.44)], M['LAP'], torso, 0.0055)
        front_piece('lapelR', [(0.054, 1.48), (0.004, 1.25), (0.05, 1.31), (0.092, 1.44)], M['LAP'], torso, 0.0055)
        col = bpy.data.meshes.new('collar'); bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=False, segments=48, radius1=0.061, radius2=0.055, depth=0.05)
        bm.to_mesh(col); bm.free(); c = link(col, 'collar', body); c.location = (0, 0.012, 1.505); c.rotation_euler = (0.3, 0, 0)
        c.data.materials.append(M['SHIRT']); smooth(c); s = c.modifiers.new('th', 'SOLIDIFY'); s.thickness = 0.004
        sleeve, skin_hand, cuff = M['JACK'], M['SKIN'], M['SHIRT']
        if full:
            loft('pelvis', PELVIS, M['PANTS'], parent=body)
        pants = M['PANTS']
    elif kind == 'leader':
        torso = loft('shirt', PROF_SHIRT, M['BLUE'], parent=body)
        front_piece('placket', [(-0.008, 1.47), (0.008, 1.47), (0.008, 0.95), (-0.008, 0.95)], M['TIE'], torso, 0.002)
        for i in range(5):
            front_piece('btn', [(-0.004, 1.42 - i * 0.1 + d_) for d_ in ()] or [(-0.004, 1.424 - i * 0.1), (0.004, 1.424 - i * 0.1), (0.004, 1.416 - i * 0.1), (-0.004, 1.416 - i * 0.1)],
                        M['BTN'], torso, 0.0035)
        col = bpy.data.meshes.new('collar'); bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=False, segments=48, radius1=0.063, radius2=0.057, depth=0.045)
        bm.to_mesh(col); bm.free(); c = link(col, 'collar', body); c.location = (0, 0.012, 1.5); c.rotation_euler = (0.32, 0, 0)
        c.data.materials.append(M['BLUE']); smooth(c); s = c.modifiers.new('th', 'SOLIDIFY'); s.thickness = 0.004
        loft('pelvis', PELVIS, M['PANTS2'], parent=body)
        tube('belt', [V((0.153 * math.cos(a), 0.10 * math.sin(a) + 0.012, 0.955)) for a in [2 * math.pi * k / 48 for k in range(49)]],
             [0.012] * 49, M['INKM'], seg=8, parent=body, caps=(False, False))
        sleeve, skin_hand, cuff = M['BLUE'], M['SKIN'], None
        pants = M['PANTS2']
    else:  # singer
        torso = loft('knit', PROF_F, M['KNIT'], parent=body)
        tube('neckrib', [V((0.058 * math.cos(a), 0.05 * math.sin(a) + 0.014, 1.465)) for a in [2 * math.pi * k / 48 for k in range(49)]],
             [0.008] * 49, M['KNIT2'], seg=10, parent=body, caps=(False, False))
        loft('pelvis', [(0.74, 0.150, 0.100, 0.004), (0.86, 0.158, 0.104, 0.004), (0.9, 0.152, 0.1, 0.0)], M['PANTS2'], parent=body)
        sleeve, skin_hand, cuff = M['KNIT'], M['SKIN'], None
        pants = M['PANTS2']

    # 목
    tube('neck', [V((0, 0.012, 1.40)), V((0, 0.006, 1.6))], [0.048 if not fem else 0.04, 0.043 if not fem else 0.036], M['SKIN_N'],
         seg=24, parent=body)

    # ---- 머리 ----
    pivot = empty('pivot', NECK_PIVOT, body)
    pivot.rotation_euler = (math.radians(pose.get('head_pitch', 0)), 0, math.radians(pose.get('head_yaw', 0)))
    head, hoff = build_head(dict(fem=fem, mouth=pose.get('mouth', 0), blink=pose.get('blink', False)), pivot)
    {'pastor': hair_pastor, 'leader': hair_leader, 'singer': hair_singer}[kind](head, pivot)

    # ---- 팔 ----
    sw_ = 0.142 if fem else 0.152
    for sx in (-1, 1):
        S = V((sx * sw_, 0.016, 1.372 if not fem else 1.352))
        a_len, b_len = (0.28, 0.25) if not fem else (0.26, 0.235)
        spec_arm = pose.get('arm_R' if sx < 0 else 'arm_L', ('down', 0))
        if spec_arm[0] == 'down':
            sw = math.radians(spec_arm[1])           # 앞뒤로 흔듦(+는 앞)
            W = S + V((sx * 0.045, -math.sin(sw) * 0.5, -math.cos(sw) * 0.5))
            pole = V((sx * 0.3, 0.6, -0.2))
            E, W = ik(S, W, a_len, b_len, pole)
            r = (0.052, 0.045, 0.038, 0.031) if not fem else (0.045, 0.039, 0.033, 0.027)
            arm('arm', S, E, W, sleeve, r=r, parent=body, cuff=cuff)
            fdir = (W - E).normalized()
            hand_open(W, fdir, sx, body, skin_hand)
        else:  # ('mic', 손잡이 자리(몸 좌표), 마이크 축, 팔꿈치 방향)
            _, G, axis, pole = spec_arm
            G, axis = V(G), V(axis).normalized()
            Wt = G - axis * 0.045 + V((sx * 0.0, 0.03, -0.01))
            E, W = ik(S, Wt, a_len, b_len, V(pole))
            r = (0.052, 0.045, 0.038, 0.031) if not fem else (0.045, 0.039, 0.033, 0.027)
            arm('arm', S, E, W, sleeve, r=r, parent=body, cuff=cuff)
            palm_dir = (W - G); palm_dir = palm_dir - axis * palm_dir.dot(axis)
            mic_hand(G, axis, palm_dir if palm_dir.length > 1e-4 else V((0, 1, 0)), body, skin_hand)
            # 손목과 주먹을 잇는다
            tube('wrist', [W, G + palm_dir.normalized() * 0.03 - axis * 0.02], [0.03, 0.028], skin_hand, seg=16, parent=body)

    # ---- 다리 ----
    if full or walk is not None:
        fwd = V((0, -1, 0))
        for Hh, Kk, A, pitch, sx in legs:
            Hb = Hh - V((0, 0, dz))
            leg('leg', Hb + V((0, 0.0, 0)), Kk - V((0, 0, dz)), A - V((0, 0, dz)), pants, body)
            shoe(A - V((0, 0, dz)), fwd, pitch, body)
    return root, pivot, head, hoff


def mic_stand(parent=None, base=V((0.2, -0.33, 0)), mic=V((0.05, -0.17, 1.47)), to=V((0, -0.08, 1.585)), top=1.25):
    """일반 마이크 스탠드: 다리 셋 + 기둥 + 붐 + 마이크(머리가 입을 향한다)"""
    for a in (0, 120, 240):
        t = math.radians(a + 30)
        tube('pole', [base + V((0, 0, 0.12)), base + V((math.cos(t) * 0.26, math.sin(t) * 0.26, 0.012))], [0.01, 0.009], M['INKM'], seg=12, parent=parent)
    tube('pole', [base, base + V((0, 0, top))], [0.012, 0.011], M['POLE'], seg=16, parent=parent)
    ax = (to - mic).normalized()
    clip = mic - ax * 0.12
    tube('boom', [base + V((0, 0, top - 0.02)), clip], [0.0095, 0.0085], M['INKM'], seg=12, parent=parent)
    tube('micbody', [mic - ax * 0.15, mic - ax * 0.02], [0.0135, 0.0175], M['MICB'], seg=18, parent=parent)
    ellipsoid('michead', mic + ax * 0.015, (0.026, 0.026, 0.028), M['MICH'], parent=parent)
    tube('grille', [mic - ax * 0.012, mic - ax * 0.008], [0.0205, 0.0205], M['MICB'], seg=18, parent=parent, caps=(False, False))


# ---------------------------------------------------------------- 카메라·렌더
def setup(center, ortho, res, film=True):
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.0; sun.use_shadow = False
    so_ = bpy.data.objects.new('sun', sun); SC.collection.objects.link(so_)
    so_.rotation_euler = (math.radians(55), math.radians(-12), math.radians(-24))   # 왼쪽 위 앞에서
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = ortho
    cam.sensor_fit = 'AUTO'
    co = bpy.data.objects.new('cam', cam); SC.collection.objects.link(co)
    co.location = (center[0], -6, center[1]); co.rotation_euler = (math.radians(90), 0, 0); SC.camera = co
    w = bpy.data.worlds.new('w'); w.color = (0, 0, 0); SC.world = w
    SC.render.engine = 'BLENDER_EEVEE'
    SC.eevee.taa_render_samples = 32
    SC.render.resolution_x, SC.render.resolution_y = res
    SC.render.film_transparent = film
    SC.view_settings.view_transform = 'Standard'
    SC.render.image_settings.color_mode = 'RGBA'
    return co


def px(co, p):
    v = world_to_camera_view(SC, SC.camera, p)
    return [round(v.x * SC.render.resolution_x, 2), round((1 - v.y) * SC.render.resolution_y, 2)]


def eyes_world(pivot, hoff):
    bpy.context.view_layer.update()
    mw = pivot.matrix_world
    l = mw @ (hoff + V((-0.029, -HD * 0.9, EYE_Z)))
    r = mw @ (hoff + V((0.029, -HD * 0.9, EYE_Z)))
    return l, r, mw


def render(path):
    SC.render.filepath = path
    bpy.ops.render.render(write_still=True)


def frame(spec, pose, center, ortho, res, ol_px, path, extra=None):
    """사람 하나를 그리고 좌표를 돌려준다. ol_px: 이 렌더에서 외곽선 굵기(px)"""
    reset()
    OL[0] = ol_px * ortho / max(res)
    root, pivot, head, hoff = build_person(spec, pose)
    if extra: extra(root)
    outline_all()
    co = setup(center, ortho, res)
    l, r, mw = eyes_world(pivot, hoff)
    crown = mw @ (hoff + V((0, 0, HH * 1.07 + 0.012)))
    chin = mw @ (hoff + V((0, -HD * 0.5, -HH * 1.04)))
    info = dict(eye=px(co, (l + r) / 2), eyeL=px(co, l), eyeR=px(co, r), crown=px(co, crown), chin=px(co, chin),
                ppm=round(max(res) / ortho, 3), size=list(res))
    render(path)
    return info


# ---------------------------------------------------------------- 일
def pastor_pose(mouth=0.3, blink=False, full=False):
    return dict(mouth=mouth, blink=blink, full=full, arm_R=('down', 2), arm_L=('down', -2))


def stand_extra(root):
    mic_stand(parent=root)


SINGER_G = V((-0.06, -0.15, 1.47))


def singer_pose(turn, mouth=0.55, full=False):
    """turn 0.6 = 3/4, 1.0 = 옆얼굴. 몸은 덜 돈다. 마이크는 사람의 오른손"""
    hy = -(turn * 90) + 30          # 몸이 −30° 돌아 있으니 머리는 그만큼 덜
    return dict(yaw=-30, head_yaw=hy, mouth=mouth, full=full,
                arm_R=('mic', (-0.03, -0.19, 1.44), (0.15, -0.45, 1.0), (-0.6, 0.3, -1.0)), arm_L=('down', -3))


def leader_pose(phase, mouth=0.35):
    sw = -18 * math.sin(phase)
    return dict(yaw=90, walk=phase, mouth=mouth, head_yaw=0, head_pitch=-3,
                arm_R=('mic', (-0.02, -0.16, 1.5), (0.05, -0.3, 1.0), (-0.4, 0.4, -1.0)), arm_L=('down', sw))


def save(name, data):
    with open(os.path.join(OUTDIR, name), 'w') as f: json.dump(data, f, indent=1)


def ground_px(root):
    bpy.context.view_layer.update()
    return px(None, root.matrix_world @ V((0, 0, 0)))


def run_set(name, items, center, ortho, res, ol, extra=None):
    """items: [(파일 이름, spec, pose)]. 같은 카메라로 그린다"""
    d = os.path.join(OUTDIR, name); os.makedirs(d, exist_ok=True)
    out = dict(center=list(center), ortho=ortho, size=list(res), frames={})
    for fn, spec, pose in items:
        gp = {}

        def ex(root, _e=extra, _g=gp):
            if _e: _e(root)
            _g['root'] = root
        info = frame(spec, pose, center, ortho, res, ol, os.path.join(d, fn + '.png'), ex)
        info['ground'] = ground_px(gp['root'])
        out['frames'][fn] = info
        print('SET', name, fn, info['eye'])
    with open(os.path.join(d, 'info.json'), 'w') as f: json.dump(out, f, indent=1)


EYEZ = (HC + V((0, 0, EYE_Z))).z
WALK_N = 16

if JOB in ('pastor', 'all'):
    P_ = dict(kind='pastor')
    mouths = [('m0', 0.0, False), ('m1', 0.35, False), ('m2', 0.7, False), ('bl', 0.0, True)]
    # 화면 머리 높이 H(스토리보드 단위)마다 한 벌. 이미지 px/m와 외곽선 px는 영상(1440 렌더)에서 약 3.4px가 되게
    for nm, (cx, cz0, cz1, w, ppm) in dict(pA=(0, EYEZ - 0.64, EYEZ + 0.46, 1.7, 820),
                                           pB=(0, EYEZ - 0.46, EYEZ + 0.34, 1.24, 1500),
                                           pC=(0, EYEZ - 0.27, EYEZ + 0.21, 0.68, 2120)).items():
        hgt = cz1 - cz0; res = (int(w * ppm), int(hgt * ppm))
        run_set(nm, [(m, P_, pastor_pose(mo, bl)) for m, mo, bl in mouths], (cx, (cz0 + cz1) / 2), max(w, hgt), res, 3.6, stand_extra)

if JOB in ('singer', 'all'):
    S_ = dict(kind='singer')
    items = [('t%d' % i, S_, singer_pose(0.6 + 0.08 * i)) for i in range(6)]
    items += [('t0b', S_, singer_pose(0.6, 0.25)), ('t5b', S_, singer_pose(1.0, 0.25))]
    w, hgt, ppm = 1.4, 1.1, 820
    run_set('sC', items, (-0.05, EYEZ - 0.15), max(w, hgt), (int(w * ppm), int(hgt * ppm)), 3.6)

if JOB in ('leader', 'all', 'lD', 'lW'):
    L_ = dict(kind='leader')
    items = [('w%02d' % i, L_, leader_pose(2 * math.pi * i / WALK_N)) for i in range(WALK_N)]
    items.append(('st', L_, dict(leader_pose(0), walk=None, full=True, arm_L=('down', -2))))   # s7: 걸음을 멈추고 선다
    for nm, ppm in (('lD', 760), ('lW', 350)):
        w, hgt = 1.2, 1.9
        run_set(nm, items, (0.0, 0.93), max(w, hgt), (int(w * ppm), int(hgt * ppm)), 3.6)

if JOB in ('stage', 'all'):
    w, hgt, ppm = 1.2, 1.9, 350
    run_set('aS', [('singer', dict(kind='singer'), dict(singer_pose(0.8), full=True))],
            (0.0, 0.93), max(w, hgt), (int(w * ppm), int(hgt * ppm)), 3.6, None)
    run_set('aP', [('pastor', dict(kind='pastor'), pastor_pose(0.3, False, True))],
            (0.0, 0.93), max(w, hgt), (int(w * ppm), int(hgt * ppm)), 3.6, stand_extra)

if JOB == 'probe':
    # 판단용 세 장: 정면 가슴 위, 옆얼굴, 걷는 전신
    a = frame(dict(kind='pastor'), pastor_pose(0.35), (0, 1.43), 0.78, (1000, 1000), 3.0, os.path.join(OUTDIR, 'p_front.png'), stand_extra)
    b = frame(dict(kind='singer'), singer_pose(1.0), (-0.02, 1.43), 0.78, (1000, 1000), 3.0, os.path.join(OUTDIR, 'p_side.png'))
    c = frame(dict(kind='leader'), leader_pose(0.9), (0, 0.9), 2.0, (800, 1000), 2.6, os.path.join(OUTDIR, 'p_walk.png'))
    save('probe.json', dict(front=a, side=b, walk=c))

elif JOB == 'singer34':
    a = frame(dict(kind='singer'), singer_pose(0.6), (-0.02, 1.43), 0.78, (1000, 1000), 3.0, os.path.join(OUTDIR, 'p_34.png'))
