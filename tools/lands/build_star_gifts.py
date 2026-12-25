# (25/12, turn 155) the three things for the house that come with the TOTAL of stars of the mini games (src/core/gamebook.js STAR_GIFTS):
# a star jar on a stool, a wind-up toy kart, a music box with a carousel. Vertex colours, about 0.6-1 m tall, made like build_prizes_234.py;
# the front looks to -y (the front of the room in the game).
#   python build_star_gifts.py -- <gm_starjar|gm_toykart|gm_musicbox> <out.glb> [--look <picture>]     writes <picture>_front.png, _left.png, _right.png
# Nodes the game looks for (world/interior.js, world/homewalk.js):
#   gm_starjar:  stars_1 .. stars_8, one more handful of stars for every step of core/gamebook.js JAR_STEPS
#   gm_musicbox: spin, the part that turns round the middle
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix, Euler
args = sys.argv[sys.argv.index('--') + 1:]; name, out = args[:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
nodes, node = {}, 'home_' + name      # node name -> its pieces; `node` is the one that new pieces go to
def paint(me, col):
    ly = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    for d in ly.data: d.color = (*col, 1.0)
def add(o, col, smooth=False):
    paint(o.data, col); nodes.setdefault(node, []).append(o)
    for p in o.data.polygons: p.use_smooth = smooth
    return o
def mesh(vs, fs, col, smooth=False):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in vs], [], fs); o = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(o); return add(o, col, smooth)
def box(size, at, col, rot=(0, 0, 0), soft=0.0, seg=2):      # soft: how round the edges are
    bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=rot); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if soft:
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=soft, segments=seg, affect='EDGES', profile=0.5); bm.to_mesh(o.data); bm.free()
    return add(o, col)
def ball(r, at, col, scale=(1, 1, 1), seg=10, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=max(4, seg // 2), location=at, rotation=rot); o = bpy.context.object; o.scale = scale; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return add(o, col, True)
def rod(a, b, r, col, seg=8, r2=None):
    a, b = Vector(a), Vector(b); d = b - a; bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r, radius2=r if r2 is None else r2, depth=d.length, location=(a + b) / 2, rotation=d.to_track_quat('Z', 'Y').to_euler())
    o = add(bpy.context.object, col)
    for p in o.data.polygons: p.use_smooth = len(p.vertices) == 4
    return o
def ring(R, r, at, col, rot=(0, 0, 0), N=18, minor=5):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=N, minor_segments=minor, location=at, rotation=rot); return add(bpy.context.object, col, True)
def lathe(prof, col, N=20, smooth=True, at=(0, 0, 0), axis=None):      # prof: [(radius, height)]
    vs = [(r * math.cos(2 * math.pi * k / N), r * math.sin(2 * math.pi * k / N), z) for r, z in prof for k in range(N)]
    fs = [(i * N + k, i * N + (k + 1) % N, (i + 1) * N + (k + 1) % N, (i + 1) * N + k) for i in range(len(prof) - 1) for k in range(N)]
    o = mesh(vs, fs, col, smooth); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5); bm.to_mesh(o.data); bm.free(); o.location = at
    if axis: o.rotation_euler = axis
    return o
def star(R, d, at, col, rot=(0, 0, 0), inner=0.56):      # a puffy star that looks along its own -y
    vs = []
    for k, (s, y) in enumerate(((1.0, 0.0), (0.62, -0.75), (0.62, 0.75))):
        for i in range(10): a = math.pi / 2 + i * math.pi / 5; q = R * s * (1.0 if i % 2 == 0 else inner); vs.append((q * math.cos(a), y * d, q * math.sin(a)))
    vs += [(0, -d, 0), (0, d, 0)]; fs = []
    for i in range(10):
        j = (i + 1) % 10; fs += [(i, j, 10 + j, 10 + i), (j, i, 20 + i, 20 + j), (10 + i, 10 + j, 30), (20 + j, 20 + i, 31)]
    o = mesh(vs, fs, col, True); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free(); o.location = at; o.rotation_euler = rot; return o
gold, wood, woodD, woodL, cream, red, redD = (1.0, 0.62, 0.08), (0.5, 0.29, 0.13), (0.33, 0.17, 0.07), (0.72, 0.47, 0.23), (0.95, 0.86, 0.68), (0.78, 0.1, 0.08), (0.5, 0.05, 0.05)

if name == 'gm_starjar':
    S = 0.3      # the top of the stool
    lathe([(0.0, S - 0.055), (0.27, S - 0.055), (0.29, S - 0.04), (0.29, S - 0.012), (0.275, S), (0.0, S)], woodL, 20); ring(0.283, 0.012, (0, 0, S - 0.028), wood, minor=4, N=20)
    for k in range(3):
        a = math.radians(-90 + 60 + k * 120); c, s = math.cos(a), math.sin(a); rod((0.27 * c, 0.27 * s, 0.0), (0.18 * c, 0.18 * s, S - 0.05), 0.022, wood, 8, 0.03)
        b = a + math.radians(120); rod((0.225 * c, 0.225 * s, 0.13), (0.225 * math.cos(b), 0.225 * math.sin(b), 0.13), 0.012, woodD, 6)
    lathe([(0.0, S), (0.235, S), (0.235, S + 0.012), (0.0, S + 0.012)], (0.2, 0.42, 0.72), 20, False)      # a blue felt mat
    B = S + 0.012
    lathe([(0.0, B), (0.19, B), (0.215, B + 0.02), (0.2, B + 0.035), (0.0, B + 0.035)], (0.62, 0.85, 0.9), 20)      # the thick bottom of the glass
    ring(0.172, 0.014, (0, 0, B + 0.555), (0.66, 0.88, 0.93), N=20, minor=5)      # the rim
    lathe([(0.0, B + 0.545), (0.158, B + 0.545), (0.158, B + 0.565), (0.185, B + 0.57), (0.19, B + 0.6), (0.175, B + 0.622), (0.0, B + 0.63)], (0.8, 0.56, 0.32), 20)      # the cork lid
    ring(0.168, 0.015, (0, 0, B + 0.525), red, N=20, minor=4)      # a red ribbon with a bow at the front
    ball(0.024, (0, -0.186, B + 0.525), redD, seg=8)
    for sx in (-1, 1):
        ball(0.045, (sx * 0.052, -0.184, B + 0.532), red, (1.15, 0.4, 0.72), 8, (0, sx * -0.35, 0)); rod((sx * 0.01, -0.186, B + 0.52), (sx * 0.055, -0.214, B + 0.43), 0.012, red, 4, 0.02)
    node = 'glass'      # see-through, one side only: the stars behind it stay bright
    prof = [(0.2, B + 0.005), (0.232, B + 0.035), (0.243, B + 0.1), (0.243, B + 0.4), (0.232, B + 0.455), (0.2, B + 0.5), (0.17, B + 0.525), (0.168, B + 0.55)]; lathe(prof, (0.7, 0.9, 1.0), 24)
    node = 'shine'      # two soft streaks of light on the glass
    for a0, a1, z0, z1 in ((-2.35, -2.12, 0.09, 0.42), (-1.99, -1.93, 0.17, 0.42), (0.75, 0.95, 0.09, 0.42)):
        cols, rows, vs, fs = 3, 5, [], []
        for i in range(rows + 1):
            for j in range(cols + 1):
                t = i / rows; edge = 0.5 + 0.5 * math.sin(math.pi * min(1, max(0, t)))**0.5; m = (a0 + a1) / 2; a = m + (a0 + (a1 - a0) * j / cols - m) * edge; vs.append((0.2455 * math.cos(a), 0.2455 * math.sin(a), B + z0 + (z1 - z0) * t))
        for i in range(rows):
            for j in range(cols): k = i * (cols + 1) + j; fs.append((k, k + 1, k + cols + 2, k + cols + 1))
        mesh(vs, fs, (1, 1, 1), True)
    # the stars, a handful for every step, from the bottom up: each looks outwards, so a child sees stars from every side
    rnd = random.Random(12); done, R = [], 0.068; steps = [5, 5, 5, 6, 6, 6, 6, 6]; shades = [(1.0, 0.56, 0.035), (1.0, 0.72, 0.09), (0.95, 0.4, 0.02)]
    for k, n in enumerate(steps):
        node = 'stars_%d' % (k + 1); low = B + 0.035 + R * 0.62; z0 = low + k * 0.052
        for i in range(n):
            best = None
            for _ in range(400):
                a, r = rnd.uniform(0, 2 * math.pi), 0.183 * math.sqrt(rnd.uniform(0.12, 1)); z = z0 + rnd.uniform(0, 0.03); d = min([1] + [math.dist((r * math.cos(a), r * math.sin(a), z), q) for q in done]); s = min(d, 0.11) + r * 0.15
                if best is None or s > best[0]: best = (s, a, r, z)
            _, a, r, z = best; at = (r * math.cos(a), r * math.sin(a), z); done.append(at)
            m = Matrix.Rotation(a + math.pi / 2, 4, 'Z') @ Matrix.Rotation(rnd.uniform(-0.7, 0.25), 4, 'X') @ Matrix.Rotation(rnd.uniform(0, 1.25), 4, 'Y'); star(R * rnd.uniform(0.9, 1.06), R * 0.42, at, shades[(i + k) % 3], m.to_euler())
    star(0.09, 0.03, (0, 0, B + 0.7), (1.0, 0.7, 0.1))      # the jar is full: a big star stands on the lid

elif name == 'gm_toykart':
    blue, tyre, steel, white, ink = (0.1, 0.34, 0.72), (0.09, 0.09, 0.11), (0.62, 0.66, 0.72), (0.96, 0.95, 0.9), (0.1, 0.1, 0.12)
    # it is built along -y (the nose to the front) and turned a little at the end, so the child sees its nose and its side
    box((0.3, 0.66, 0.05), (0, 0.0, 0.1), redD, soft=0.02)      # the floor
    box((0.24, 0.3, 0.12), (0, -0.21, 0.165), red, (0.16, 0, 0), 0.045, 2); ball(0.115, (0, -0.35, 0.135), red, (1.04, 0.85, 0.62), 12)      # the round nose
    box((0.07, 0.27, 0.012), (0, -0.215, 0.224), white, (0.16, 0, 0), 0.005, 1)      # a white stripe with a star
    box((0.36, 0.05, 0.04), (0, -0.42, 0.1), (1.0, 0.72, 0.1), soft=0.016)      # the front bumper
    for sx in (-1, 1): ball(0.03, (sx * 0.068, -0.432, 0.155), (1.0, 0.93, 0.62), (1, 0.7, 1), 8); box((0.075, 0.34, 0.1), (sx * 0.185, 0.02, 0.15), red, (0, 0, 0), 0.034, 1); box((0.02, 0.22, 0.035), (sx * 0.218, 0.02, 0.155), white)
    star(0.05, 0.016, (0, -0.2, 0.237), gold, (-math.pi / 2 + 0.16, 0, 0))
    box((0.24, 0.24, 0.05), (0, 0.09, 0.145), blue, soft=0.022); box((0.24, 0.06, 0.25), (0, 0.215, 0.255), blue, (-0.2, 0, 0), 0.028, 2)      # the seat
    box((0.28, 0.16, 0.13), (0, 0.31, 0.175), steel, soft=0.035)      # the engine with two pipes
    for sx in (-1, 1): rod((sx * 0.09, 0.36, 0.2), (sx * 0.105, 0.46, 0.27), 0.024, steel, 8, 0.03); rod((sx * 0.105, 0.459, 0.2695), (sx * 0.1055, 0.462, 0.272), 0.02, ink, 8)
    rod((0, -0.1, 0.2), (0, -0.03, 0.3), 0.012, ink, 6); ring(0.062, 0.013, (0, -0.025, 0.305), ink, (-0.62, 0, 0), 14, 5); ball(0.018, (0, -0.027, 0.303), (1.0, 0.72, 0.1), seg=6)      # the steering wheel
    for sx in (-1, 1):
        for y, r, w in ((-0.27, 0.095, 0.085), (0.25, 0.12, 0.1)):
            x = sx * (0.235 if y < 0 else 0.245); turn = (0, math.pi / 2, 0)
            lathe([(0.0, -w / 2), (r * 0.72, -w / 2), (r * 0.94, -w / 2 + 0.008), (r, -w / 4), (r, w / 4), (r * 0.94, w / 2 - 0.008), (r * 0.72, w / 2), (0.0, w / 2)], tyre, 16, True, (x, y, r), turn)
            s = sx * w / 2; ball(r * 0.6, (x + s, y, r), (1.0, 0.72, 0.1), (0.2, 1, 1), 8); ball(r * 0.2, (x + s * 1.22, y, r), red, (0.6, 1, 1), 5); rod((sx * 0.1, y, r), (x, y, r), 0.018, steel, 6)
    # the chequered flag at the back, and the key that winds the toy up
    rod((-0.1, 0.33, 0.2), (-0.1, 0.36, 0.72), 0.01, white, 6); ball(0.02, (-0.1, 0.361, 0.73), gold, seg=6)
    for i in range(4):
        for j in range(3):
            q = lambda u, v: (-0.095 + u * 0.062, 0.357 + 0.018 * math.sin(u * 1.5), 0.55 + v * 0.05 - 0.004 * u * u); c = ink if (i + j) % 2 else white
            a, b, c1, d = q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1); mesh([a, b, c1, d], [(0, 1, 2, 3)], c); mesh([Vector(p) + Vector((0, 0.004, 0)) for p in (d, c1, b, a)], [(0, 1, 2, 3)], c)
    rod((0.06, 0.3, 0.23), (0.06, 0.3, 0.31), 0.014, gold, 6)
    for sx in (-1, 1): ring(0.036, 0.012, (0.06 + sx * 0.04, 0.3, 0.335), gold, (math.pi / 2, 0, 0), 12, 5)
    for o in nodes[node]: o.matrix_world = Matrix.Rotation(0.6, 4, 'Z') @ Matrix.LocRotScale(o.location, o.rotation_euler, o.scale)

elif name == 'gm_musicbox':
    teal, tealD, pink, rose, mint, lilac, sky = (0.12, 0.44, 0.5), (0.06, 0.27, 0.33), (0.98, 0.62, 0.68), (0.85, 0.22, 0.35), (0.5, 0.82, 0.66), (0.66, 0.55, 0.88), (0.45, 0.72, 0.95)
    lathe([(0.0, 0.0), (0.33, 0.0), (0.345, 0.015), (0.335, 0.045), (0.3, 0.055), (0.3, 0.175), (0.325, 0.185), (0.335, 0.205), (0.32, 0.222), (0.0, 0.222)], teal, 24)      # the box
    for z, R in ((0.032, 0.342), (0.2, 0.334)): ring(R, 0.011, (0, 0, z), gold, N=24, minor=4)
    for k in range(8):      # golden stars round it; at the front a golden note
        a = k * math.pi / 4 - math.pi / 2
        if k: star(0.042, 0.012, (0.302 * math.cos(a), 0.302 * math.sin(a), 0.115), gold, (0, 0, a + math.pi / 2))
    box((0.17, 0.02, 0.105), (0, -0.302, 0.115), cream, soft=0.009, seg=1)
    for x in (-0.028, 0.03): ball(0.019, (x, -0.318, 0.09), rose, (1.2, 0.5, 0.85), 8); box((0.007, 0.008, 0.055), (x + 0.018, -0.317, 0.117), rose)
    box((0.065, 0.008, 0.013), (0.019, -0.317, 0.143), rose, (0, -0.12, 0))
    rod((0.3, 0, 0.115), (0.375, 0, 0.115), 0.013, gold, 8); rod((0.37, 0, 0.115), (0.37, 0, 0.185), 0.011, gold, 6); ball(0.026, (0.385, 0, 0.19), rose, seg=8)      # the crank
    node = 'spin'
    lathe([(0.0, 0.226), (0.285, 0.226), (0.285, 0.246), (0.0, 0.246)], cream, 24, False); ring(0.285, 0.008, (0, 0, 0.24), rose, N=24, minor=4)
    rod((0, 0, 0.24), (0, 0, 0.66), 0.036, cream, 10); ring(0.05, 0.012, (0, 0, 0.262), gold, N=12, minor=4); ring(0.044, 0.01, (0, 0, 0.45), gold, N=12, minor=4)
    H, n = 0.64, 12      # the roof: a striped cone with a scalloped edge
    for k in range(n):
        a, b = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n; m = (a + b) / 2; col = rose if k % 2 else cream; P = lambda r, t, z: (r * math.cos(t), r * math.sin(t), z)
        mesh([P(0.33, a, H), P(0.33, m, H), P(0.33, b, H), P(0.2, a, H + 0.085), P(0.2, m, H + 0.085), P(0.2, b, H + 0.085), P(0.03, m, H + 0.2)], [(0, 1, 4, 3), (1, 2, 5, 4), (3, 4, 6), (4, 5, 6)], col, True)
        e = [P(0.33, a, H), P(0.332, a + (m - a) * 0.4, H - 0.035), P(0.333, m, H - 0.045), P(0.332, b - (b - m) * 0.4, H - 0.035), P(0.33, b, H)]; mesh(e, [(0, 1, 2, 3, 4)], col); mesh(e, [(4, 3, 2, 1, 0)], tuple(c * 0.75 for c in col))
        ball(0.012, P(0.335, a, H - 0.004), gold, seg=5)
    lathe([(0.0, H - 0.002), (0.32, H - 0.002)], (0.55, 0.42, 0.34), 12, False, (0, 0, 0), None)
    bm = bmesh.new(); bm.from_mesh(nodes['spin'][-1].data); bmesh.ops.reverse_faces(bm, faces=bm.faces[:]); bm.to_mesh(nodes['spin'][-1].data); bm.free()      # the ceiling looks down
    ball(0.03, (0, 0, H + 0.205), gold, seg=8); star(0.055, 0.018, (0, 0, H + 0.275), gold)
    def horse(a, z, coat, mane, cloth):      # it gallops round, its head on the side where the carousel turns to
        M = Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, -0.205, z)); before = len(nodes['spin']); saddle = gold
        ball(0.048, (0, 0, 0), coat, (1.45, 0.78, 0.9), 9); rod((0.045, 0, 0.012), (0.085, 0, 0.075), 0.032, coat, 8, 0.022); ball(0.027, (0.092, 0, 0.08), coat, (1, 0.8, 1), 7); ball(0.021, (0.118, 0, 0.068), coat, (1.35, 0.8, 0.85), 6)
        for sy in (-1, 1): rod((0.086, sy * 0.012, 0.1), (0.084, sy * 0.014, 0.122), 0.008, coat, 4, 0.001); ball(0.006, (0.104, sy * 0.0205, 0.084), (0.08, 0.05, 0.05), seg=4)
        for i in range(4): ball(0.017, (0.078 - i * 0.015, 0, 0.1 - i * 0.021), mane, (0.9, 0.55, 1.1), 5)
        for i in range(3): ball(0.017 - i * 0.002, (-0.073 - i * 0.014, 0, 0.012 - i * 0.022), mane, (0.9, 0.7, 1.2), 5)
        box((0.055, 0.082, 0.012), (-0.005, 0, 0.04), cloth); ball(0.022, (-0.005, 0, 0.05), saddle, (1.1, 0.9, 0.55), 6)
        for x, kx, kz in ((0.045, 0.082, -0.045), (0.035, 0.058, -0.06), (-0.045, -0.078, -0.05), (-0.05, -0.06, -0.066)):
            sy = 1 if kz < -0.055 else -1; rod((x, sy * 0.018, -0.02), (kx, sy * 0.02, kz), 0.013, coat, 5, 0.009); rod((kx, sy * 0.02, kz), (kx - 0.02, sy * 0.02, kz - 0.028), 0.009, mane, 5, 0.011)
        rod((0.0, 0, 0.24 - z), (0.0, 0, H - z), 0.0075, gold, 6)
        for o in nodes['spin'][before:]: o.matrix_world = M @ Matrix.LocRotScale(o.location, o.rotation_euler, o.scale)
    white = (0.97, 0.95, 0.92)
    for k, (z, coat, mane, cloth) in enumerate([(0.4, white, rose, sky), (0.36, pink, white, lilac), (0.41, sky, white, rose), (0.37, (0.93, 0.76, 0.5), (0.45, 0.24, 0.12), mint)]): horse(k * math.pi / 2 - 0.35, z, coat, mane, cloth)

# ---------------------------------------------------------------- one object for each node, then the file
def shader(kind):
    m = bpy.data.materials.new(kind); m.use_nodes = True; m.use_backface_culling = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = 0.0; b.inputs['Roughness'].default_value = 0.65
    if kind in ('glass', 'shine'):
        b.inputs['Base Color'].default_value = (0.45, 0.78, 0.95, 1) if kind == 'glass' else (1, 1, 1, 1); b.inputs['Alpha'].default_value = 0.15 if kind == 'glass' else 0.42; b.inputs['Roughness'].default_value = 0.2; m.blend_method = 'BLEND'; return m
    vc = m.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; m.node_tree.links.new(vc.outputs['Color'], b.inputs['Base Color'])
    if kind == 'star': b.inputs['Emission Color'].default_value = (0.3, 0.13, 0.0, 1); b.inputs['Emission Strength'].default_value = 1.0; b.inputs['Roughness'].default_value = 0.4
    return m
mats, objs = {}, []
for key, parts in nodes.items():
    kind = key if key in ('glass', 'shine') else 'star' if key.startswith('stars_') else 'prize'
    if kind not in mats: mats[kind] = shader(kind)
    bpy.context.view_layer.update(); bpy.ops.object.select_all(action='DESELECT')
    for p in parts: p.data.transform(p.matrix_world); p.matrix_world = Matrix(); p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    if len(parts) > 1: bpy.ops.object.join()
    o = bpy.context.object; o.name = o.data.name = key; o.data.materials.clear(); o.data.materials.append(mats[kind])
    if kind in ('glass', 'shine'): o.data.color_attributes.remove(o.data.color_attributes[0])
    while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])      # no picture: a smaller file
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_area() < 1e-9], context='FACES'); bm.to_mesh(o.data); bm.free(); objs.append(o)
if name == 'gm_toykart':      # the middle of the foot print in the middle of the thing
    o = objs[0]; xs, ys = [v.co.x for v in o.data.vertices], [v.co.y for v in o.data.vertices]; o.data.transform(Matrix.Translation((-(min(xs) + max(xs)) / 2, -(min(ys) + max(ys)) / 2, 0)))
bpy.ops.object.select_all(action='DESELECT')
for o in objs: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True, export_apply=True)
vs = [v.co for o in objs for v in o.data.vertices]; mx = lambda i: max(abs(v[i]) for v in vs)
print(name, 'nodes', len(objs), 'tris', sum(len(p.vertices) - 2 for o in objs for p in o.data.polygons), 'half x %.3f half z %.3f height %.3f base %.3f' % (mx(0), mx(1), max(v[2] for v in vs), min(v[2] for v in vs)))
# pictures of the exported file, back faces hidden as in the game; --step n: only the first n handfuls of stars
if '--look' in args:
    path = args[args.index('--look') + 1]; step = int(args[args.index('--step') + 1]) if '--step' in args else 99
    for o in objs: bpy.data.objects.remove(o)
    bpy.ops.import_scene.gltf(filepath=out)
    for o in bpy.data.objects:
        if o.name.startswith('stars_') and int(o.name.split('_')[1].split('.')[0]) > step: o.hide_render = True
    for m in bpy.data.materials:
        if not (m.use_nodes and m.users): continue
        nt = m.node_tree; b = [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED']; so = [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL']
        if not b or not so: continue
        g = nt.nodes.new('ShaderNodeNewGeometry'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mix = nt.nodes.new('ShaderNodeMixShader')
        nt.links.new(g.outputs['Backfacing'], mix.inputs[0]); nt.links.new(b[0].outputs[0], mix.inputs[1]); nt.links.new(tr.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], so[0].inputs['Surface'])
    sc = bpy.context.scene; cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam
    su = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); su.data.energy = 3; su.rotation_euler = (0.8, -0.2, -0.5); sc.collection.objects.link(su); w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.6, 0.7, 0.8, 1); sc.world = w
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.transparent_max_bounces = 24; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.render.resolution_x = sc.render.resolution_y = 480; sc.view_settings.view_transform = 'Standard'
    mid = 0.3 if name == 'gm_toykart' else 0.48
    for tag, at in (('front', (-0.35, -2.0, 0.95)), ('left', (-1.7, -1.1, 1.15)), ('right', (1.6, 1.3, 0.95))):
        cam.location = at; cam.data.lens = 58; cam.rotation_euler = (Vector((0, 0, mid)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = f'{path}_{tag}.png'; bpy.ops.render.render(write_still=True)
