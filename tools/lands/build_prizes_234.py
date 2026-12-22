# (22/12, turn 139) the prizes of Quayside Crane, Torchlight Tag and Camels Can Read: a toy harbour crane, a jar of fireflies, a wooden
# signpost with a camel in glasses. One mesh each, vertex colours, 0.75-0.85 m tall.
#   python build_prizes_234.py -- <gm_toycrane|gm_fireflyjar|gm_camelsign> <out.glb>
import bpy, bmesh, math, sys
from mathutils import Vector
name, out = sys.argv[sys.argv.index('--') + 1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
parts = []
def add(obj, col):
    me = obj.data; ly = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    for d in ly.data: d.color = (*col, 1.0)
    parts.append(obj); return obj
def box(size, at, col, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=rot); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(scale=True); return add(o, col)
def ball(r, at, col, scale=(1, 1, 1), seg=10, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=max(5, seg // 2), location=at, rotation=rot); o = bpy.context.object; o.scale = scale; bpy.ops.object.transform_apply(scale=True)
    for p in o.data.polygons: p.use_smooth = True
    return add(o, col)
def rod(a, b, r, col, seg=8, r2=None):
    a, b = Vector(a), Vector(b); d = b - a; bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r, radius2=r if r2 is None else r2, depth=d.length, location=(a + b) / 2, rotation=d.to_track_quat('Z', 'Y').to_euler()); return add(bpy.context.object, col)
def ring(R, r, at, col, rot=(0, 0, 0), minor=5):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=14, minor_segments=minor, location=at, rotation=rot); return add(bpy.context.object, col)
def lathe(prof, col, N=16):
    bm = bmesh.new(); rings = [[bm.verts.new((r * math.cos(2 * math.pi * k / N), r * math.sin(2 * math.pi * k / N), z)) for k in range(N)] for r, z in prof]
    for a, b in zip(rings, rings[1:]):
        for k in range(N): bm.faces.new((a[k], a[(k + 1) % N], b[(k + 1) % N], b[k]))
    me = bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('l', me); bpy.context.collection.objects.link(o)
    for p in me.polygons: p.use_smooth = True
    return add(o, col)
if name == 'gm_toycrane':
    red, dark, yel, steel, wood, pale, sea = (0.8, 0.12, 0.08), (0.45, 0.05, 0.04), (0.98, 0.72, 0.12), (0.3, 0.33, 0.38), (0.62, 0.38, 0.18), (0.8, 0.56, 0.3), (0.12, 0.42, 0.66)
    box((0.62, 0.4, 0.07), (0, 0, 0.035), sea); box((0.43, 0.42, 0.1), (-0.105, 0, 0.05), (0.62, 0.6, 0.56))      # the quay and a strip of sea
    for x in (-0.2, 0.0):
        for y in (-0.11, 0.11): rod((x, y, 0.1), (x + (-0.1 - x) * 0.45, y * 0.6, 0.5), 0.02, red)
    for y in (-0.08, 0.08): rod((-0.17, y * 1.15, 0.26), (-0.03, y * 1.15, 0.26), 0.013, dark)
    box((0.2, 0.18, 0.15), (-0.1, 0, 0.56), yel); box((0.012, 0.12, 0.07), (0.004, 0, 0.575), (0.6, 0.85, 0.95)); box((0.22, 0.2, 0.025), (-0.1, 0, 0.645), red)      # the cabin with its window
    box((0.62, 0.05, 0.045), (0.07, 0, 0.68), red); box((0.1, 0.12, 0.09), (-0.24, 0, 0.67), steel)      # the arm and the counterweight
    rod((-0.1, 0, 0.65), (-0.1, 0, 0.8), 0.018, dark); rod((-0.1, 0, 0.79), (0.34, 0, 0.7), 0.008, steel, 6); rod((-0.1, 0, 0.79), (-0.24, 0, 0.7), 0.008, steel, 6)
    box((0.06, 0.07, 0.03), (0.27, 0, 0.65), steel); rod((0.27, 0, 0.64), (0.27, 0, 0.4), 0.007, steel, 6)
    box((0.13, 0.13, 0.12), (0.27, 0, 0.29), wood)
    for y in (-0.068, 0.068): box((0.135, 0.01, 0.022), (0.27, y, 0.33), pale); box((0.135, 0.01, 0.022), (0.27, y, 0.25), pale)
    for sx in (-1, 1): rod((0.27, 0, 0.4), (0.27 + sx * 0.06, 0, 0.35), 0.006, steel, 6)
elif name == 'gm_fireflyjar':
    glass, lid, wood, leaf, glow, cap = (0.5, 0.78, 0.74), (0.72, 0.5, 0.2), (0.5, 0.32, 0.18), (0.2, 0.5, 0.2), (1.0, 0.92, 0.35), (0.82, 0.16, 0.12)
    lathe([(0.0, 0.0), (0.27, 0.0), (0.29, 0.03), (0.27, 0.07), (0.0, 0.07)], wood)      # a wooden stand
    # an open cage of glass ribs, so that no see-through material is needed: rings and staves round the plants and the lights
    prof = [(0.17, 0.08), (0.225, 0.13), (0.23, 0.3), (0.225, 0.46), (0.15, 0.55)]
    for r, z in prof: ring(r, 0.009, (0, 0, z), glass, minor=4)
    for k in range(8):
        a = k * math.pi / 4
        for (r0, z0), (r1, z1) in zip(prof, prof[1:]): rod((r0 * math.cos(a), r0 * math.sin(a), z0), (r1 * math.cos(a), r1 * math.sin(a), z1), 0.006, glass, 4)
    lathe([(0.0, 0.54), (0.165, 0.54), (0.17, 0.56), (0.17, 0.61), (0.15, 0.63), (0.0, 0.635)], lid); ring(0.11, 0.012, (0, 0, 0.66), lid, (math.pi / 2, 0, 0))      # the lid and its handle
    lathe([(0.0, 0.075), (0.18, 0.075), (0.15, 0.12), (0.0, 0.135)], (0.26, 0.42, 0.16))      # moss inside
    for k in range(7):
        a = k * 0.9; r = 0.05 + 0.09 * (k % 3) / 2; h = 0.16 + 0.05 * (k % 4); rod((r * math.cos(a), r * math.sin(a), 0.1), (r * 1.4 * math.cos(a), r * 1.4 * math.sin(a), 0.1 + h), 0.014, leaf, 5, 0.002)
    rod((0.05, -0.08, 0.11), (0.05, -0.08, 0.17), 0.014, (0.93, 0.88, 0.76)); ball(0.04, (0.05, -0.08, 0.175), cap, (1, 1, 0.6), 8)
    for x, y, z in [(0.09, -0.1, 0.34), (-0.1, -0.08, 0.27), (0.0, -0.12, 0.45), (0.12, 0.05, 0.42), (-0.08, 0.1, 0.4), (-0.02, 0.02, 0.33), (0.03, -0.15, 0.25)]:
        ball(0.026, (x, y, z), glow, seg=6); ball(0.009, (x, y - 0.026, z + 0.014), (0.25, 0.18, 0.08), seg=4)
elif name == 'gm_camelsign':
    sand, wood, pale, camel, belly, dark, red, ink = (0.88, 0.7, 0.42), (0.46, 0.28, 0.14), (0.86, 0.64, 0.36), (0.78, 0.54, 0.28), (0.9, 0.72, 0.48), (0.2, 0.12, 0.08), (0.75, 0.15, 0.12), (0.35, 0.2, 0.1)
    lathe([(0.0, 0.0), (0.3, 0.0), (0.26, 0.05), (0.12, 0.085), (0.0, 0.095)], sand, 14)      # a heap of sand
    rod((0, 0, 0.03), (0, 0, 0.62), 0.032, wood)
    def board(z, sx):      # a board cut to a point at one end, with two dark lines of writing
        box((0.36, 0.035, 0.105), (sx * 0.05, -0.035, z), pale); o = box((0.075, 0.034, 0.075), (sx * 0.23, -0.035, z), pale, (0, math.pi / 4, 0))
        for dz, w in ((0.02, 0.24), (-0.02, 0.17)): box((w, 0.006, 0.014), (sx * 0.05, -0.055, z + dz), ink)
    board(0.44, 1); board(0.29, -1)
    # the camel lies on top of the post, reading
    ball(0.105, (0.03, 0, 0.66), camel, (1.35, 0.8, 0.72)); ball(0.06, (0.05, 0, 0.745), camel, (1.0, 0.8, 1.0)); box((0.1, 0.18, 0.012), (0.05, 0, 0.725), red)
    for y in (-0.055, 0.055): rod((-0.05, y, 0.605), (-0.14, y, 0.6), 0.02, camel); rod((0.09, y, 0.605), (0.0, y * 1.3, 0.595), 0.022, camel)
    rod((-0.08, 0, 0.68), (-0.15, -0.01, 0.8), 0.034, camel, 8, 0.028); ball(0.05, (-0.175, -0.015, 0.82), camel, (1.3, 0.85, 0.85)); ball(0.036, (-0.225, -0.018, 0.808), belly, (1.0, 0.9, 0.8))
    for y in (-0.04, 0.02): ball(0.016, (-0.14, y, 0.862), camel, (0.7, 0.6, 1.3), 6)
    for y in (-0.047, 0.014): ring(0.024, 0.006, (-0.205, y, 0.838), dark, (0, math.pi / 2, 0)); ball(0.012, (-0.198, y, 0.838), (0.95, 0.97, 1.0), seg=6)
    rod((0.17, 0, 0.67), (0.21, 0, 0.6), 0.009, camel, 5)
bpy.ops.object.select_all(action='DESELECT')
for p in parts: p.select_set(True)
bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
o = bpy.context.object; o.name = 'home_' + name
mat = bpy.data.materials.new('prize'); mat.use_nodes = True; bsdf = mat.node_tree.nodes['Principled BSDF']; bsdf.inputs['Metallic'].default_value = 0.0; bsdf.inputs['Roughness'].default_value = 0.65
vc = mat.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; mat.node_tree.links.new(vc.outputs['Color'], bsdf.inputs['Base Color'])
o.data.materials.clear(); o.data.materials.append(mat)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True, export_apply=True)
bb = [o.matrix_world @ Vector(c) for c in o.bound_box]; mx = lambda i: max(abs(v[i]) for v in bb)
print(name, 'tris', sum(len(p.vertices) - 2 for p in o.data.polygons), 'half x %.3f half z %.3f height %.3f base %.3f' % (mx(0), mx(1), max(v[2] for v in bb), min(v[2] for v in bb)))
# a picture beside it, to look at
if len(sys.argv) and '--look' in sys.argv:
    sc = bpy.context.scene; cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); cam.location = (-0.75, -1.9, 1.0); cam.rotation_euler = (Vector((0, 0, 0.4)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam
    su = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); su.data.energy = 3; su.rotation_euler = (0.8, -0.2, -0.5); sc.collection.objects.link(su); w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.6, 0.7, 0.8, 1); sc.world = w
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.render.resolution_x = sc.render.resolution_y = 360; sc.view_settings.view_transform = 'Standard'; sc.render.filepath = sys.argv[sys.argv.index('--look') + 1]; bpy.ops.render.render(write_still=True)
