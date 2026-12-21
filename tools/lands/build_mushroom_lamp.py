# (21/12, turn 135) the prize of Mushroom Says: a mushroom lamp for the home (a big red-capped mushroom with white spots and a small
# blue one beside it, on a mossy log slice; the underside of the caps is a warm lamp yellow). ~0.8 m tall, one mesh, vertex colours.
import bpy, bmesh, math, sys
out = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
parts = []
def add(obj, col):
    me = obj.data; ly = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    for d in ly.data: d.color = (*col, 1.0)
    parts.append(obj)
def lathe(name, prof, col, N=16, at=(0, 0, 0)):
    bm = bmesh.new(); rings = []
    for (r, z) in prof:
        rings.append([bm.verts.new((at[0] + r * math.cos(2 * math.pi * k / N), at[1] + r * math.sin(2 * math.pi * k / N), at[2] + z)) for k in range(N)])
    for a, b in zip(rings, rings[1:]):
        for k in range(N): bm.faces.new((a[k], a[(k + 1) % N], b[(k + 1) % N], b[k]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); add(o, col); return o
bark, wood, moss, stem, red, blue, glow, white = (0.36, 0.22, 0.12), (0.72, 0.52, 0.3), (0.3, 0.55, 0.22), (0.93, 0.88, 0.76), (0.82, 0.14, 0.1), (0.2, 0.4, 0.85), (1.0, 0.85, 0.42), (0.97, 0.96, 0.92)
lathe('log', [(0.0, 0.0), (0.34, 0.0), (0.34, 0.1), (0.0, 0.1)], bark, 14)                 # a log slice
lathe('top', [(0.31, 0.101), (0.0, 0.101)], wood, 14)                                     # its pale cut face
for k in range(5):                                                                        # tufts of moss round the edge
    a = k * 1.3 + 0.4
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.06, location=(0.27 * math.cos(a), 0.27 * math.sin(a), 0.11), segments=6, ring_count=4); o = bpy.context.object; o.scale = (1, 1, 0.5); bpy.ops.object.transform_apply(scale=True); add(o, moss)
# the big mushroom: stem, warm underside, cap
lathe('stem', [(0.07, 0.1), (0.085, 0.3), (0.07, 0.5), (0.065, 0.56)], stem)
lathe('gills', [(0.065, 0.55), (0.24, 0.55)], glow, 18)
lathe('cap', [(0.25, 0.545), (0.25, 0.58), (0.22, 0.66), (0.15, 0.73), (0.0, 0.76)], red, 18)
CAP = [(0.25, 0.58), (0.22, 0.66), (0.15, 0.73), (0.0, 0.76)]
def capZ(r):      # the height of the cap's top at a distance r from the middle
    for (r0, z0), (r1, z1) in zip(CAP, CAP[1:]):
        if r1 <= r <= r0: return z0 + (z1 - z0) * (r0 - r) / (r0 - r1)
    return CAP[-1][1]
for (r, a) in [(0.12, 0.3), (0.2, 1.9), (0.05, 3.6), (0.19, 4.5), (0.14, 5.5), (0.22, 3.0)]:      # white spots sitting ON the cap (the first build buried them)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.04, location=(r * math.cos(a), r * math.sin(a), capZ(r) + 0.004), segments=8, ring_count=4); o = bpy.context.object; o.scale = (1, 1, 0.4); bpy.ops.object.transform_apply(scale=True); add(o, white)
# the small one beside it
c = (0.17, -0.12, 0)
lathe('stem2', [(0.035, 0.1), (0.04, 0.2), (0.033, 0.27)], stem, 10, c)
lathe('gills2', [(0.033, 0.265), (0.11, 0.265)], glow, 12, c)
lathe('cap2', [(0.115, 0.26), (0.11, 0.3), (0.07, 0.34), (0.0, 0.355)], blue, 12, c)
bpy.ops.object.select_all(action='DESELECT')
for p in parts: p.select_set(True)
bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
o = bpy.context.object; o.name = 'home_gm_mushroomlamp'
mat = bpy.data.materials.new('lamp'); mat.use_nodes = True; bsdf = mat.node_tree.nodes['Principled BSDF']; bsdf.inputs['Metallic'].default_value = 0.0; bsdf.inputs['Roughness'].default_value = 0.65
vc = mat.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; mat.node_tree.links.new(vc.outputs['Color'], bsdf.inputs['Base Color'])
o.data.materials.clear(); o.data.materials.append(mat)
bpy.ops.object.shade_smooth()
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True, export_apply=True)
print('tris', sum(len(p.vertices) - 2 for p in o.data.polygons))
