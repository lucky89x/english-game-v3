# (22/12, turn 141) the prize of Pyramid Doors (the Golden Desert): a night lamp in the shape of a golden pyramid, a shy mummy peeping out of its
# door. One mesh, vertex colours, about 0.8 m tall, made like build_prizes_234.py; the door looks to -y (the front of the room in the game).
#   python build_prize_pyramid.py -- <out.glb> [--look <picture>]      writes <picture>_front.png, <picture>_left.png, <picture>_right.png
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix
args = sys.argv[sys.argv.index('--') + 1:]; name, out = 'gm_pyramidlamp', args[0]
bpy.ops.wm.read_factory_settings(use_empty=True)
parts = []
def paint(me, cols):
    ly = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    for p, col in zip(me.polygons, cols):
        for i in p.loop_indices: ly.data[i].color = (*col, 1.0)
def add(obj, col): paint(obj.data, [col] * len(obj.data.polygons)); parts.append(obj); return obj
def faces(quads, smooth=False):      # [(corners, colour)] as one mesh
    me = bpy.data.meshes.new('m'); vs, fs = [], []
    for q, _ in quads: fs.append(tuple(range(len(vs), len(vs) + len(q)))); vs += [tuple(v) for v in q]
    me.from_pydata(vs, [], fs); o = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(o); paint(me, [c for _, c in quads])
    for p in me.polygons: p.use_smooth = smooth
    parts.append(o); return o
def box(size, at, col, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=rot); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(scale=True); return add(o, col)
def ball(r, at, col, scale=(1, 1, 1), seg=8, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=max(4, seg // 2), location=at, rotation=rot); o = bpy.context.object; o.scale = scale; bpy.ops.object.transform_apply(scale=True)
    for p in o.data.polygons: p.use_smooth = True
    return add(o, col)
def disc(r, at, n, col, N=10, sx=1.0):      # a flat round thing that looks along n
    n = Vector(n).normalized(); u = Vector((0, 0, 1)).cross(n).normalized(); v = n.cross(u); at = Vector(at)
    return faces([([at + u * (r * sx * math.cos(2 * math.pi * k / N)) + v * (r * math.sin(2 * math.pi * k / N)) for k in range(N)], col)])

stone, stoneD = (0.6, 0.38, 0.17), (0.4, 0.23, 0.09)
gold = [(0.86, 0.42, 0.035), (0.95, 0.5, 0.06), (0.74, 0.34, 0.025), (0.9, 0.46, 0.045)]; edge = (0.4, 0.17, 0.015)
glow, warm, dark = (1.0, 0.86, 0.3), (0.95, 0.55, 0.1), (0.07, 0.03, 0.015)
wrap, wrapD, wrapL = (0.8, 0.69, 0.48), (0.5, 0.38, 0.22), (0.88, 0.78, 0.58)

# a stone foot in two steps
box((0.62, 0.62, 0.05), (0, 0, 0.025), stoneD); box((0.56, 0.56, 0.04), (0, 0, 0.07), stone)
# the courses of gold bricks: each course is a sloping band with a thin dark joint above it; every brick has its own shade of gold
B, Z0, H = 0.25, 0.09, 0.64; COURSES = 6; top = 0.80      # half width at the foot, height of the foot, height of the whole pyramid, where the shining tip begins
half = lambda t: B * (1 - t)
quads = []; seed = 3
def side(k, u, w, z):      # the point u (-1..1) along side k of a square with half width w
    x, y = [(u * w, -w), (w, u * w), (-u * w, w), (-w, -u * w)][k]; return (x, y, z)
for c in range(COURSES):
    t0, t1 = top * c / COURSES, top * (c + 1) / COURSES; tj = t1 - 0.018; n = max(2, 5 - c // 2)
    for k in range(4):
        cut = [-1.0] + [-1 + 2 * (i + (0.5 if c % 2 else 0)) / n for i in range(0 if c % 2 else 1, n)] + [1.0]
        for i in range(len(cut) - 1):
            seed = (seed * 37 + 11) % 101
            quads.append(([side(k, cut[i], half(t0) + 0.004, Z0 + H * t0), side(k, cut[i + 1], half(t0) + 0.004, Z0 + H * t0), side(k, cut[i + 1], half(tj) + 0.004, Z0 + H * tj), side(k, cut[i], half(tj) + 0.004, Z0 + H * tj)], gold[seed % 4]))
        quads.append(([side(k, -1, half(tj) + 0.004, Z0 + H * tj), side(k, 1, half(tj) + 0.004, Z0 + H * tj), side(k, 1, half(t1), Z0 + H * t1), side(k, -1, half(t1), Z0 + H * t1)], edge))
# the tip: a collar and the shining stone, a little bigger than the pyramid is there
zt = Z0 + H * top; w = half(top)
for a, b, za, zb, col in ((w + 0.022, w + 0.022, zt - 0.008, zt + 0.022, edge), (w + 0.022, w + 0.012, zt + 0.022, zt + 0.026, gold[1])):
    for k in range(4): quads.append(([side(k, -1, a, za), side(k, 1, a, za), side(k, 1, b, zb), side(k, -1, b, zb)], col))
for k in range(4): quads.append(([side(k, -1, w + 0.012, zt + 0.026), side(k, 1, w + 0.012, zt + 0.026), (0, 0, zt + 0.165)], glow))
faces(quads)

# little lights in the walls: a sun on each side and at the back, two small windows high on the front
def onwall(k, u, t, off): return Vector(side(k, u, half(t) + off, Z0 + H * t))
N = {0: (0, -H, B), 1: (H, 0, B), 2: (0, H, B), 3: (-H, 0, B)}
for k in (1, 2, 3):
    disc(0.058, onwall(k, 0, 0.36, 0.006), N[k], edge, 12); disc(0.044, onwall(k, 0, 0.36, 0.012), N[k], glow, 10)
    for i in range(8):      # its rays
        a = i * math.pi / 4; n = Vector(N[k]).normalized(); u = Vector((0, 0, 1)).cross(n).normalized(); v = n.cross(u); at = onwall(k, 0, 0.36, 0.012); d = u * math.cos(a) + v * math.sin(a); s = n.cross(d)
        faces([([at + d * 0.064 + s * 0.012, at + d * 0.064 - s * 0.012, at + d * 0.098], glow)])
for u in (-0.36, 0.36): disc(0.026, onwall(0, u, 0.645, 0.006), N[0], edge, 8); disc(0.018, onwall(0, u, 0.645, 0.011), N[0], glow, 8)

# the door: posts, a beam with a winged sun, warm light inside
yf = -0.255      # the front of the door frame
box((0.05, 0.12, 0.225), (-0.105, yf + 0.06, Z0 + 0.1125), stone); box((0.05, 0.12, 0.225), (0.105, yf + 0.06, Z0 + 0.1125), stone)
box((0.29, 0.15, 0.045), (0, yf + 0.068, Z0 + 0.247), stone); box((0.32, 0.165, 0.018), (0, yf + 0.07, Z0 + 0.278), stoneD)
disc(0.022, (0, yf - 0.009, Z0 + 0.247), (0, -1, 0), glow, 10)
for s in (-1, 1): faces([([(s * 0.026, yf - 0.009, Z0 + 0.262), (s * 0.115, yf - 0.009, Z0 + 0.258), (s * 0.095, yf - 0.009, Z0 + 0.243), (s * 0.026, yf - 0.009, Z0 + 0.236)][::-s], gold[1])])
dy = lambda z: -half(z / H) - 0.012      # the dark room lies just in front of the sloping wall, with a stripe of warm light on its left
faces([([(-0.082, dy(0), Z0), (0.082, dy(0), Z0), (0.082, dy(0.226), Z0 + 0.226), (-0.082, dy(0.226), Z0 + 0.226)], dark), ([(-0.082, dy(0) - 0.004, Z0), (-0.03, dy(0) - 0.004, Z0), (-0.052, dy(0.226) - 0.004, Z0 + 0.226), (-0.082, dy(0.226) - 0.004, Z0 + 0.226)], warm)])
box((0.2, 0.06, 0.022), (0, yf - 0.02, Z0 + 0.011), stoneD)

# the mummy: a head of wound bands, leaning out from the right, two hands on the post, a loose end of bandage on the step
def wound(prof, m, cols, seg=11):      # rings of a lathe, one colour for each band, then moved by the matrix
    qs = [];
    for i, ((r0, z0), (r1, z1)) in enumerate(zip(prof, prof[1:])):
        for k in range(seg):
            a, b = 2 * math.pi * k / seg, 2 * math.pi * (k + 1) / seg
            qs.append(([m @ Vector((r0 * math.cos(a), r0 * math.sin(a), z0)), m @ Vector((r0 * math.cos(b), r0 * math.sin(b), z0)), m @ Vector((r1 * math.cos(b), r1 * math.sin(b), z1)), m @ Vector((r1 * math.cos(a), r1 * math.sin(a), z1))], cols[i % len(cols)]))
    faces(qs)
R = 0.082; prof = []; bands = 5
for i in range(bands):      # each band stands out a little over the one below it
    for f, k in ((i / bands, 1.0), ((i + 0.72) / bands, 1.05)):
        a = math.pi * (0.05 + 0.9 * f); prof.append((R * math.sin(a) * k + 0.002, -R * math.cos(a) * 0.95))
prof += [(0.0, R * 0.96)]
head = Matrix.Translation((0.012, yf - 0.03, Z0 + 0.128)) @ Matrix.Rotation(math.radians(-14), 4, 'Y') @ Matrix.Rotation(math.radians(8), 4, 'X')
wound(prof, head, [wrap, wrapD], 11)
face = lambda x, z, d=0.0: head @ Vector((x, -math.sqrt(max(0, (R * 1.03) ** 2 - x * x - z * z)) - d, z))
nrm = lambda x, z: (head.to_3x3() @ Vector((x, -math.sqrt(max(0, R * R - x * x - z * z)), z))).normalized()
for x in (-0.031, 0.031):      # big shy eyes that look up a little
    p = face(x, 0.008); n = nrm(x, 0.008); ball(0.0245, p, (0.99, 0.99, 0.97), (1, 0.55, 1.12), 8, head.to_euler()); q = p + n * 0.0168 + Vector((-0.004, 0, 0.002)); disc(0.0135, q, n, (0.03, 0.015, 0.01), 10); disc(0.0052, q + n * 0.0015 + Vector((-0.004, 0, 0.005)), n, (1, 1, 1), 6)
for x in (-0.054, 0.054): disc(0.0105, face(x, -0.021, 0.003), nrm(x, -0.021), (0.98, 0.55, 0.45), 7)
m0 = [(-0.016, -0.03), (-0.008, -0.0355), (0, -0.0372), (0.008, -0.0355), (0.016, -0.03)]      # the smile
for (xa, za), (xb, zb) in zip(m0, m0[1:]): faces([([face(xa, za, 0.003), face(xb, zb, 0.003), face(xb, zb + 0.0055, 0.003), face(xa, za + 0.0055, 0.003)], (0.35, 0.12, 0.08))])
body = Matrix.Translation((0.03, yf + 0.012, Z0 + 0.0)); wound([(0.05, 0.0), (0.054, 0.028), (0.05, 0.03), (0.05, 0.056), (0.044, 0.058), (0.04, 0.08)], body, [wrap, wrapD, wrapL, wrapD, wrap], 8)
def arm(a, b, r):      # a short wound arm from the body to a hand
    a, b = Vector(a), Vector(b); d = b - a; wound([(r, 0), (r * 1.12, d.length * 0.45), (r, d.length * 0.5), (r * 1.1, d.length)], Matrix.Translation(a) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(), [wrap, wrapD, wrapL], 6)
arm((-0.01, yf - 0.012, Z0 + 0.05), (-0.072, yf - 0.03, Z0 + 0.082), 0.016); ball(0.026, (-0.09, yf - 0.016, Z0 + 0.09), wrapL, (1.25, 0.85, 1.0), 6)      # one hand holds the left post
for k in range(3): ball(0.0105, (-0.113, yf - 0.012, Z0 + 0.074 + k * 0.0165), wrapL, (1.3, 0.9, 0.8), 5)      # its fingers
arm((0.07, yf + 0.0, Z0 + 0.04), (0.1, yf - 0.03, Z0 + 0.052), 0.015); ball(0.024, (0.108, yf - 0.02, Z0 + 0.062), wrapL, (1.1, 0.85, 1.0), 6)      # the other one leans on the right post
def strip(pts, wide, col):      # a ribbon
    for i, (a, b) in enumerate(zip(pts, pts[1:])): a, b, s = Vector(a), Vector(b), Vector(wide); faces([([a - s, b - s, b + s, a + s], col if i % 2 else wrapL), ([a + s, b + s, b - s, a - s], wrapD)])
strip([(0.05, yf - 0.02, Z0 + 0.03), (0.075, yf - 0.052, Z0 + 0.024), (0.105, yf - 0.057, Z0 - 0.008), (0.135, yf - 0.05, Z0 + 0.006), (0.165, yf - 0.02, Z0 + 0.003)], (0, 0.012, 0.004), wrap)
p = head @ Vector((0.03, 0.0, R * 0.9)); strip([p, p + Vector((0.03, -0.004, 0.024)), p + Vector((0.055, -0.01, 0.012))], (0, 0.011, 0.002), wrap)      # and one that sticks up from the head

bpy.ops.object.select_all(action='DESELECT')
for p in parts: p.select_set(True)
bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
o = bpy.context.object; o.name = 'home_' + name
for v in o.data.vertices: v.co = o.matrix_world @ v.co + Vector((0, 0.03, 0))      # the middle of the foot print in the middle of the thing
o.matrix_world = Matrix()
bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_area() < 1e-9], context='FACES'); bm.to_mesh(o.data); bm.free()
mat = bpy.data.materials.new('prize'); mat.use_nodes = True; bsdf = mat.node_tree.nodes['Principled BSDF']; bsdf.inputs['Metallic'].default_value = 0.0; bsdf.inputs['Roughness'].default_value = 0.65
mat.use_backface_culling = True
vc = mat.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; mat.node_tree.links.new(vc.outputs['Color'], bsdf.inputs['Base Color'])
o.data.materials.clear(); o.data.materials.append(mat)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True, export_apply=True)
bb = [o.matrix_world @ Vector(c) for c in o.bound_box]; mx = lambda i: max(abs(v[i]) for v in bb)
print(name, 'tris', sum(len(p.vertices) - 2 for p in o.data.polygons), 'half x %.3f half z %.3f height %.3f base %.3f' % (mx(0), mx(1), max(v[2] for v in bb), min(v[2] for v in bb)))
# pictures of the exported file, back faces hidden as in the game
if '--look' in args:
    path = args[args.index('--look') + 1]; bpy.data.objects.remove(o); bpy.ops.import_scene.gltf(filepath=out)
    for m in bpy.data.materials:
        if m.use_nodes and m.users and m.name.startswith('prize'):
            nt = m.node_tree; g = nt.nodes.new('ShaderNodeNewGeometry'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mix = nt.nodes.new('ShaderNodeMixShader'); so = [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'][0]; b = [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'][0]
            nt.links.new(g.outputs['Backfacing'], mix.inputs[0]); nt.links.new(b.outputs[0], mix.inputs[1]); nt.links.new(tr.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], so.inputs['Surface'])
    sc = bpy.context.scene; cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam
    su = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); su.data.energy = 3; su.rotation_euler = (0.8, -0.2, -0.5); sc.collection.objects.link(su); w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.6, 0.7, 0.8, 1); sc.world = w
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.render.resolution_x = sc.render.resolution_y = 480; sc.view_settings.view_transform = 'Standard'
    for tag, at, to, lens in (('front', (-0.35, -1.9, 0.85), (0, 0, 0.38), 60), ('left', (-1.6, -1.1, 1.0), (0, 0, 0.36), 60), ('right', (1.5, 1.2, 0.9), (0, 0, 0.36), 60), ('near', (-0.12, -1.2, 0.42), (0, -0.25, 0.24), 95)):
        cam.location = at; cam.data.lens = lens; cam.rotation_euler = (Vector(to) - cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = f'{path}_{tag}.png'; bpy.ops.render.render(write_still=True)
