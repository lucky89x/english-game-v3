"""(25/12) A small modelling kit for the merchants' stalls (build_stalls.py). Everything is written in the GAME's axes (x right, y up,
z towards the customer, metres, feet at y = 0) and turned into Blender's at the end. The solid body becomes one mesh with one material
and vertex colours (colour x baked soft shade); the shining parts become a second mesh with one material whose colours sit in a tiny
palette picture (glTF emission does not read vertex colours)."""
import bpy, bmesh, json, math, os, random, struct
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

R = random.Random(7)
SOLID, GLOW, PAL = [], [], []

def reset(seed=7):
    bpy.ops.wm.read_factory_settings(use_empty=True); SOLID.clear(); GLOW.clear(); PAL.clear(); R.seed(seed)

def lin(h):
    if isinstance(h, tuple): return h
    c = [((h >> s) & 255) / 255 for s in (16, 8, 0)]; return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)
def srgb(c): return tuple(12.92 * x if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055 for x in c)
def mix(a, b, k): a, b = lin(a), lin(b); return tuple(p + (q - p) * k for p, q in zip(a, b))

def turn(rot):
    rx, ry, rz = (math.radians(a) for a in rot)
    return Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(rz, 4, 'Z')

def put(bm, col, at=(0, 0, 0), rot=(0, 0, 0), smooth=40, jit=0.05, glow=False, M=None, two=False):
    """Takes a finished bmesh: moves it, gives every face its colour (a value, or f(centre, normal) in the part's own axes) and marks the hard edges.
    two = a bare leaf of cloth or ivy, seen from both sides (the material is double-sided)."""
    lay = bm.loops.layers.float_color.new('Col'); k = 1 + R.uniform(-jit, jit)
    if not two: bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()
    for f in bm.faces:
        c = lin(col(f.calc_center_median(), f.normal) if callable(col) else col); c = tuple(min(1, x * k) for x in c)
        for l in f.loops: l[lay] = (*c, 1)
        f.smooth = True; f.material_index = 1 if two else 0
    for e in bm.edges: e.smooth = len(e.link_faces) == 2 and math.degrees(e.calc_face_angle(3.0)) < smooth
    bm.transform(M if M else Matrix.Translation(Vector(at)) @ turn(rot))
    if (M or Matrix()).determinant() < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); (GLOW if glow else SOLID).append(me)

def box(col, size, at, rot=(0, 0, 0), bev=0.025, taper=1.0, seg=1, **k):
    """size = (width x, height y, depth z), at = its middle; taper = the top against the bottom; bev 0 = plain box (12 triangles)."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        t = taper if v.co.y > 0 else 1; v.co = Vector((v.co.x * size[0] * t, v.co.y * size[1], v.co.z * size[2] * t))
    if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bev, min(size) * 0.45), segments=seg, affect='EDGES', profile=0.6)
    put(bm, col, at, rot, k.pop('smooth', 50 if bev else 20), **k)

def rough(col, size, at, rot=(0, 0, 0), jag=0.03, bev=0.045, **k):
    """An old hewn block: a bevelled box whose corners are pushed about."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * size[0] + R.uniform(-jag, jag), v.co.y * size[1] + R.uniform(-jag, jag) * 0.6, v.co.z * size[2] + R.uniform(-jag, jag)))
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=1, affect='EDGES'); put(bm, col, at, rot, k.pop('smooth', 32), **k)

def _axis(a, b):
    a, b = Vector(a), Vector(b); d = b - a; return Matrix.Translation(a) @ Vector((0, 1, 0)).rotation_difference(d.normalized()).to_matrix().to_4x4(), d.length

def lathe(col, prof, at=(0, 0, 0), seg=10, rot=(0, 0, 0), M=None, flute=0, **k):
    """prof = [(radius, height), ...] from the bottom up, turned round the y axis; flute > 0 pushes every second line in (a fluted column)."""
    bm = bmesh.new(); rings = []
    for r, y in prof:
        if r <= 1e-4: rings.append([bm.verts.new((0, y, 0))]); continue
        rings.append([bm.verts.new((math.sin(i / seg * math.tau) * r * (1 - flute * (i % 2)), y, math.cos(i / seg * math.tau) * r * (1 - flute * (i % 2)))) for i in range(seg)])
    for A, B in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg; q = [A[i % len(A)], A[j % len(A)], B[j % len(B)], B[i % len(B)]]; q = list(dict.fromkeys(q))
            if len(q) > 2: bm.faces.new(q)
    if len(rings[0]) > 1: bm.faces.new(rings[0][::-1])
    if len(rings[-1]) > 1: bm.faces.new(rings[-1])
    put(bm, col, at, rot, k.pop('smooth', 42), M=M, **k)

def rod(col, a, b, r1, r2=None, seg=6, cap=None, **k):
    """A round bar from a to b; cap = another colour for its two cut ends (logs)."""
    M, L = _axis(a, b); r2 = r1 if r2 is None else r2; c = col if cap is None else (lambda p, n: cap if abs(n.y) > 0.9 else col)
    lathe(c, [(r1, 0), (r2, L)] if r2 > 1e-4 else [(r1, 0), (0, L)], seg=seg, M=M, smooth=k.pop('smooth', 65), **k)

def beam(col, a, b, w, h, up=(0, 1, 0), bev=0.02, **k):
    """A squared timber from a to b, w wide and h high (h along `up`)."""
    a, b, up = Vector(a), Vector(b), Vector(up); y = (b - a).normalized()
    if abs(y.dot(up)) > 0.98: up = Vector((0, 0, 1))
    x = y.cross(up).normalized(); z = x.cross(y); L = (b - a).length
    M = Matrix((x, y, z)).transposed().to_4x4(); M.translation = (a + b) / 2; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * w, v.co.y * L, v.co.z * h))
    if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bev, min(w, h) * 0.4), segments=1, affect='EDGES')
    put(bm, col, smooth=50 if bev else 20, M=M, **k)

def ball(col, r, at, scale=(1, 1, 1), sub=1, jag=0.0, rot=(0, 0, 0), **k):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    for v in bm.verts: v.co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2])) * (1 + R.uniform(-jag, jag))
    put(bm, col, at, rot, k.pop('smooth', 80), **k)

def ring(col, Rm, r, at, rot=(0, 0, 0), seg=12, side=4, **k):
    """A hoop lying flat (its axis is y)."""
    bm = bmesh.new(); V = [[bm.verts.new((math.sin(i / seg * math.tau) * (Rm + r * math.cos(j / side * math.tau)), r * math.sin(j / side * math.tau), math.cos(i / seg * math.tau) * (Rm + r * math.cos(j / side * math.tau)))) for j in range(side)] for i in range(seg)]
    for i in range(seg):
        for j in range(side): bm.faces.new([V[i][j], V[(i + 1) % seg][j], V[(i + 1) % seg][(j + 1) % side], V[i][(j + 1) % side]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); put(bm, col, at, rot, k.pop('smooth', 60), **k)

def plate(col, pts, t, at=(0, 0, 0), rot=(0, 0, 0), bev=0.0, **k):
    """A flat shape cut out of a board: pts = [(x, y), ...] counter-clockwise seen from the front (+z), t thick."""
    bm = bmesh.new(); f = [bm.verts.new((x, y, t / 2)) for x, y in pts]; b = [bm.verts.new((x, y, -t / 2)) for x, y in pts]; bm.faces.new(f); bm.faces.new(b[::-1]); n = len(pts)
    for i in range(n): bm.faces.new([f[i], b[i], b[(i + 1) % n], f[(i + 1) % n]])
    if bev: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if all(v.co.z > 0 for v in e.verts)], offset=bev, segments=1, affect='EDGES')
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); put(bm, col, at, rot, k.pop('smooth', 30), **k)

def sheet(f, nu, nv, col, t=0.02, under=None, **k):
    """A bent sheet with thickness (cloth, snow, a metal roof): f(u, v) -> point, u and v from 0 to 1; col = a colour or col(u, v) of a cell;
    t = the thickness; under(u, v) = the lower side, when it is not simply t below. The upper side is where du x dv points down (v runs towards the customer, u to the right)."""
    bm = bmesh.new(); lay = bm.loops.layers.float_color.new('Col'); P = [[Vector(f(i / nu, j / nv)) for j in range(nv + 1)] for i in range(nu + 1)]
    def nrm(i, j):
        a = P[min(i + 1, nu)][j] - P[max(i - 1, 0)][j]; b = P[i][min(j + 1, nv)] - P[i][max(j - 1, 0)]; return b.cross(a).normalized()
    A = [[bm.verts.new(P[i][j]) for j in range(nv + 1)] for i in range(nu + 1)]; B = [[bm.verts.new(Vector(under(i / nu, j / nv)) if under else P[i][j] - nrm(i, j) * t) for j in range(nv + 1)] for i in range(nu + 1)]
    cells = {}
    def face(vs, i, j): q = bm.faces.new(vs); cells[q] = (i, j)
    for i in range(nu):
        for j in range(nv):
            face([A[i][j], A[i][j + 1], A[i + 1][j + 1], A[i + 1][j]], i, j); face([B[i][j], B[i + 1][j], B[i + 1][j + 1], B[i][j + 1]], i, j)
    for i in range(nu): face([A[i][0], A[i + 1][0], B[i + 1][0], B[i][0]], i, 0); face([A[i + 1][nv], A[i][nv], B[i][nv], B[i + 1][nv]], i, nv - 1)
    for j in range(nv): face([A[0][j + 1], A[0][j], B[0][j], B[0][j + 1]], 0, j); face([A[nu][j], A[nu][j + 1], B[nu][j + 1], B[nu][j]], nu - 1, j)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update(); jit = k.pop('jit', 0.0); smooth = k.pop('smooth', 55)
    for q in bm.faces:
        i, j = cells[q]; c = lin(col((i + 0.5) / nu, (j + 0.5) / nv) if callable(col) else col); m = 1 + R.uniform(-jit, jit); q.smooth = True
        for l in q.loops: l[lay] = (*[x * m for x in c], 1)
    for e in bm.edges: e.smooth = len(e.link_faces) == 2 and math.degrees(e.calc_face_angle(3.0)) < smooth
    me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); (GLOW if k.get('glow') else SOLID).append(me)

def cloud(blobs, tris, col, voxel=0.07):
    """One soft body out of many balls [(x, y, z, r, flat), ...]: melted together, then thinned to about `tris` triangles. col = f(centre, normal)."""
    bm = bmesh.new()
    for x, y, z, r, fl in blobs:
        g = bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r)['verts']
        for v in g: v.co = Vector((v.co.x + x, v.co.y * fl + y, v.co.z + z))
    me = bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('c', me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m = o.modifiers.new('s', 'SMOOTH'); m.factor = 0.5; m.iterations = 4; bpy.context.view_layer.update()
    n = sum(len(p.vertices) - 2 for p in o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.polygons); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, tris / n)
    bm = bmesh.new(); bm.from_mesh(o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()); bpy.data.objects.remove(o); put(bm, col, smooth=88, jit=0)

def crystal(hexcol, h, r, at, lean=(0, 0, 0), seg=6, glow=True):
    """A six-sided crystal standing on `at`, its point off the middle; two tones, so the sides read."""
    a, b = mix(hexcol, 0xffffff, 0.35), lin(hexcol); f = lambda p, n: a if n.x * 0.6 + n.y * 0.5 + n.z * 0.6 > 0.35 else b
    bm = bmesh.new(); low = [bm.verts.new((math.sin(i / seg * math.tau) * r * 0.86, 0, math.cos(i / seg * math.tau) * r * 0.86)) for i in range(seg)]; up = [bm.verts.new((v.co.x / 0.86, h * (0.68 + 0.07 * (i % 2)), v.co.z / 0.86)) for i, v in enumerate(low)]; tip = bm.verts.new((r * 0.2, h, 0))
    for i in range(seg): j = (i + 1) % seg; bm.faces.new([low[i], low[j], up[j], up[i]]); bm.faces.new([up[i], up[j], tip])
    put(bm, f, at, lean, 10, jit=0, glow=glow)

def gem(hexcol, r, at, rot=(0, 0, 0), glow=True):
    a, b = mix(hexcol, 0xffffff, 0.4), lin(hexcol); lathe(lambda p, n: a if n.x + n.y > 0.5 else b, [(0, -r), (r * 0.9, 0.0), (r * 0.55, r * 0.5)], at, 6, rot, smooth=10, jit=0, glow=glow)

def sword(at, rot, L=0.8, blade=0xd8dee6, hilt=0xc9973c, grip=0x5a3a24, glow=False, w=0.035):
    """A sword with its point at `at` before turning, hilt up."""
    T = Matrix.Translation(Vector(at)) @ turn(rot)
    def P(col, pts, t, gl=False): bm_plate(col, pts, t, T, gl)
    P(blade, [(0, 0), (w, 0.1), (w, L * 0.74), (-w, L * 0.74), (-w, 0.1)], 0.02, glow)
    P(hilt, [(-0.12, L * 0.74), (0.12, L * 0.74), (0.12, L * 0.79), (-0.12, L * 0.79)], 0.05); P(grip, [(-0.02, L * 0.79), (0.02, L * 0.79), (0.02, L * 0.95), (-0.02, L * 0.95)], 0.04); P(hilt, [(-0.035, L * 0.95), (0.035, L * 0.95), (0.035, L), (-0.035, L)], 0.05)
def bm_plate(col, pts, t, T, glow=False):
    bm = bmesh.new(); f = [bm.verts.new((x, y, t / 2)) for x, y in pts]; b = [bm.verts.new((x, y, -t / 2)) for x, y in pts]; bm.faces.new(f); bm.faces.new(b[::-1]); n = len(pts)
    for i in range(n): bm.faces.new([f[i], b[i], b[(i + 1) % n], f[(i + 1) % n]])
    put(bm, col, smooth=20, M=T, glow=glow, jit=0.02)

def shield(face, rim, boss, r, at, rot, mark=None):
    """A round shield, its front along +z before turning."""
    T = Matrix.Translation(Vector(at)) @ turn(rot) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    lathe(lambda p, n: rim if math.hypot(p.x, p.z) > r * 0.84 or n.y < -0.5 else face, [(r * 0.96, 0), (r, 0.03), (r * 0.84, 0.055), (r * 0.3, 0.09)], M=T, seg=10); lathe(boss, [(r * 0.3, 0.085), (r * 0.2, 0.15), (0, 0.17)], M=T, seg=7)

def wing(col, s, size, at, rot=(0, 0, 0)):
    """A small wing of four feathers opening upwards; s = 1 to the right, -1 to the left."""
    T = Matrix.Translation(Vector(at)) @ turn(rot)
    for i, (a, L) in enumerate(((14, 1.0), (36, 0.92), (60, 0.76), (84, 0.56))): bm_plate(col, [(0, -0.09 * size), (L * 0.72 * size, -0.1 * size), (L * size, 0), (L * 0.72 * size, 0.1 * size), (0, 0.09 * size)] if s > 0 else [(0, -0.09 * size), (0, 0.09 * size), (-L * 0.72 * size, 0.1 * size), (-L * size, 0), (-L * 0.72 * size, -0.1 * size)], 0.028, T @ Matrix.Translation((0, 0, 0.012 * i)) @ Matrix.Rotation(math.radians(a * s), 4, 'Z'))

def lantern(at, frame=0x3a332e, light=0xffcf6a, s=1.0, drop=0.0):
    """A hanging lantern; `at` = the hook, the light 0.2 m lower (drop = extra chain)."""
    x, y, z = at; y -= drop
    if drop: rod(frame, (x, y + drop, z), (x, y, z), 0.008, seg=4)
    lathe(frame, [(0.02 * s, 0.03 * s), (0.02 * s, -0.02 * s), (0.1 * s, -0.1 * s), (0.1 * s, -0.13 * s)], at=(x, y, z), seg=6, smooth=20); lathe(light, [(0.075 * s, -0.31 * s), (0.085 * s, -0.12 * s)], at=(x, y, z), seg=6, glow=True, smooth=20); lathe(frame, [(0.07 * s, -0.36 * s), (0.1 * s, -0.33 * s), (0.1 * s, -0.3 * s)], at=(x, y, z), seg=6, smooth=20)

def scallops(p0, p1, y, n, drop, cols, out=0.03, bulge=0.0, rows=1):
    """A valance of n rounded tongues between two points (x, z) at height y; cols are used in turn; bulge bows it outwards."""
    (x0, z0), (x1, z1) = p0, p1; dx, dz = x1 - x0, z1 - z0; L = math.hypot(dx, dz); nx, nz = -dz / L, dx / L
    if nx * (x0 + x1) + nz * (z0 + z1) < 0: nx, nz = -nx, -nz
    for i in range(n):
        a, b = i / n, (i + 1) / n; f = lambda u, k: (x0 + dx * u + nx * (out * k + bulge * math.sin(math.pi * u)), z0 + dz * u + nz * (out * k + bulge * math.sin(math.pi * u)))
        bm = bmesh.new(); V = []
        for q, h in ((0, 0), (0, 0.55), (0.22, 0.9), (0.5, 1), (0.78, 0.9), (1, 0.55), (1, 0)): x, z = f(a + (b - a) * q, h); V.append(bm.verts.new((x, y - drop * h, z)))
        bm.faces.new(V); put(bm, cols[i % len(cols)], smooth=30, jit=0.02, two=True)

def _merge(parts, name):
    bm = bmesh.new(); bm.loops.layers.float_color.new('Col')
    for me in parts: bm.from_mesh(me)
    bm.transform(Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o

def _cull(o, others):
    """Takes away the triangles nobody can ever see: inside another part, or flat on the ground."""
    me = o.data; V, F = [], []
    for q in [o] + others: k = len(V); V += [v.co[:] for v in q.data.vertices]; F += [[k + i for i in p.vertices] for p in q.data.polygons]
    tree = BVHTree.FromPolygons(V, F); rnd = random.Random(5); D = []
    while len(D) < 70:
        d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
        if 0.1 < d.length < 1: D.append(d.normalized())
    def seen(p):
        c = p.center; vs = [me.vertices[i].co for i in p.vertices]
        look = [c] + [c.lerp(v, 0.8) for v in vs] + [c.lerp((a + b) / 2, 0.8) for a, b in zip(vs, vs[1:] + vs[:1])]
        for a, b, e in zip([vs[0]] * len(vs), vs[1:], vs[2:]):      # a long face may show only a strip of itself: points 7 cm apart all over it
            m = min(30, int(max((a - b).length, (b - e).length, (e - a).length) / 0.07))
            look += [a + (b - a) * ((i + 0.5) / m) + (e - a) * ((j + 0.5) / m) for i in range(m) for j in range(m) if i + j + 1 < m]
        for q in look:
            for n in ([p.normal, -p.normal] if p.material_index else [p.normal]):
                o = q + n * 0.003
                if o.z < 0.02: continue
                for d in D:
                    if d.dot(n) < 0: d = -d
                    if d.z < 0 and o.z / -d.z < 1.5: continue
                    if tree.ray_cast(o, d, 9)[0] is None: return True
        return False
    drop = [p.index for p in me.polygons if not seen(p)]; bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.faces[i] for i in drop], context='FACES'); bm.to_mesh(me); bm.free(); return len(drop)

def _palette_rules(f, base=0.4):
    """Two things Blender cannot say: the palette is read without mipmaps (they mix the colours of its cells from afar), and the shining
    parts take little daylight (0.4), or orange turns to pink next to the sun."""
    d = open(f, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); rest = d[20 + n:]
    for q in j.get('samplers', []): q['magFilter'] = q['minFilter'] = 9728
    for m in j['materials']:
        if m['name'].startswith('lantern_glow'): m['pbrMetallicRoughness']['baseColorFactor'] = [base, base, base, 1]
    t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4); open(f, 'wb').write(struct.pack('<4sII', b'glTF', 2, 20 + len(t) + len(rest)) + struct.pack('<I4s', len(t), b'JSON') + t + rest)

def finish(out, name, glow=1.9, shade=0.5, rays=26, reach=0.8):
    """Joins, bakes the soft shade into the colours, exports <out>/<name>.glb and prints its size."""
    body = _merge(SOLID, name); lit = _merge(GLOW, name + '_glow') if GLOW else None
    _cull(body, [lit] if lit else [])
    if lit: _cull(lit, [body])
    bpy.context.view_layer.objects.active = body; w = body.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 60; bpy.ops.object.modifier_apply(modifier='w')
    me = body.data; tree = BVHTree.FromPolygons([v.co[:] for v in me.vertices], [p.vertices[:] for p in me.polygons]); lay = me.color_attributes['Col']; rnd = random.Random(3); dirs = []
    while len(dirs) < rays:
        d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
        if 0.1 < d.length < 1: dirs.append(d.normalized())
    cache = {}; normals = [n.vector.copy() for n in me.corner_normals]
    for p in me.polygons:
        for li in p.loop_indices:
            n = normals[li]; vi = me.loops[li].vertex_index; key = (vi, round(n.x, 1), round(n.y, 1), round(n.z, 1)); s = cache.get(key)
            if s is None:
                o = me.vertices[vi].co + n * 0.02 + p.normal * 0.004; o = o + (p.center - o) * 0.06; hit = 0.0; tot = 0.0
                for d in dirs:
                    c = d.dot(n)
                    if c < 0: d = -d; c = -c
                    tot += c; loc, _, _, dist = tree.ray_cast(o, d, reach)
                    if loc is not None: hit += c * (1 - dist / reach) ** 0.7
                    elif d.z < 0 and o.z / -d.z < reach: hit += c * 0.6
                s = cache[key] = 1 - shade * hit / max(tot, 1e-6)
            c = lay.data[li].color; lay.data[li].color = (c[0] * s, c[1] * s * (0.985 + 0.015 * s), c[2] * s, 1)
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = 0; b.inputs['Roughness'].default_value = 0.82
    vc = m.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; m.node_tree.links.new(vc.outputs['Color'], b.inputs['Base Color']); me.materials.clear(); me.materials.append(m)
    if lit:      # the palette picture: 16 x 2 cells, one colour each
        lm = lit.data; la = lm.color_attributes['Col']; pal = {}; uv = lm.uv_layers.new(name='UVMap')
        for p in lm.polygons:
            c = tuple(round(x, 3) for x in la.data[p.loop_start].color[:3]); i = pal.setdefault(c, len(pal))
            for li in p.loop_indices: uv.data[li].uv = ((i % 16 + 0.5) / 16, (i // 16 + 0.5) / 2)
        assert len(pal) <= 32, f'{len(pal)} glow colours'; im = bpy.data.images.new(name + '_pal', 16, 2); px = [0.0] * (16 * 2 * 4)
        for c, i in pal.items(): px[i * 4:i * 4 + 4] = [*srgb(c), 1]
        im.pixels = px; im.file_format = 'PNG'; im.pack(); lm.color_attributes.remove(la)
        g = bpy.data.materials.new('lantern_glow'); g.use_nodes = True; b = g.node_tree.nodes['Principled BSDF']; t = g.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; t.interpolation = 'Closest'; g.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color']); g.node_tree.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = glow; b.inputs['Metallic'].default_value = 0; b.inputs['Roughness'].default_value = 0.5; lm.materials.clear(); lm.materials.append(g)
    f = os.path.join(out, name + '.glb'); bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', export_yup=True, export_apply=True, export_animations=False)
    if lit: _palette_rules(f)
    n = lambda o: sum(len(p.vertices) - 2 for p in o.data.polygons) if o else 0; P = [v.co for v in me.vertices]
    print(f'STALL {name}: {n(body)} + {n(lit)} triangles, {os.path.getsize(f) // 1024} KB, x {min(p.x for p in P):.2f}..{max(p.x for p in P):.2f}, z {min(-p.y for p in P):.2f}..{max(-p.y for p in P):.2f}, high {max(p.z for p in P):.2f} m')
