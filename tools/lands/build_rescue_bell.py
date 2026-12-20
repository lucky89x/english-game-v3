# (20/12, turn 133) the prize of Rescue Run: a rescue bell on a wooden frame, for the home. ~1.1 m tall, one mesh, vertex colours.
import bpy, bmesh, math, sys
out = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
parts = []
def add(obj, col):
    me = obj.data; ly = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    for d in ly.data: d.color = (*col, 1.0)
    parts.append(obj)
def box(sx, sy, sz, x, y, z, col, rz=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=(0, 0, rz)); o = bpy.context.object; o.scale = (sx, sy, sz); bpy.ops.object.transform_apply(scale=True, rotation=True); add(o, col); return o
wood, dark, bronze, red, stone = (0.55, 0.33, 0.16), (0.36, 0.2, 0.1), (0.78, 0.5, 0.14), (0.75, 0.12, 0.1), (0.55, 0.53, 0.5)
box(0.9, 0.42, 0.08, 0, 0, 0.04, stone)                                    # the stone base
for s in (-1, 1): box(0.08, 0.08, 1.0, s * 0.36, 0, 0.58, wood)            # two posts
box(0.92, 0.12, 0.1, 0, 0, 1.1, dark)                                       # the beam
box(0.04, 0.04, 0.14, 0, 0, 0.99, dark)                                     # the hanger
# the bell: a lathe of a bell profile
prof = [(0.0, 0.93), (0.07, 0.93), (0.1, 0.9), (0.12, 0.82), (0.14, 0.72), (0.19, 0.64), (0.2, 0.6), (0.0, 0.6)]
bm = bmesh.new(); N = 16; rings = []
for (r, z) in prof:
    ring = [bm.verts.new((r * math.cos(2 * math.pi * k / N), r * math.sin(2 * math.pi * k / N), z)) for k in range(N)]; rings.append(ring)
for a, b in zip(rings, rings[1:]):
    for k in range(N): bm.faces.new((a[k], a[(k + 1) % N], b[(k + 1) % N], b[k]))
me = bpy.data.meshes.new('bell'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('bell', me); bpy.context.collection.objects.link(o); add(o, bronze)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.045, location=(0, 0, 0.58), segments=8, ring_count=6); add(bpy.context.object, dark)   # the clapper
bpy.ops.mesh.primitive_cylinder_add(radius=0.015, depth=0.5, location=(0.24, 0, 0.62), vertices=6); add(bpy.context.object, red)        # the rope
box(0.2, 0.03, 0.12, 0, 0.18, 0.15, red)                                    # a red sign plate standing on the front of the base
bpy.ops.object.select_all(action='DESELECT')
for p in parts: p.select_set(True)
bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
o = bpy.context.object; o.name = 'home_gm_rescuebell'
mat = bpy.data.materials.new('bell'); mat.use_nodes = True; bsdf = mat.node_tree.nodes['Principled BSDF']; bsdf.inputs['Metallic'].default_value = 0.0; bsdf.inputs['Roughness'].default_value = 0.7
vc = mat.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; mat.node_tree.links.new(vc.outputs['Color'], bsdf.inputs['Base Color'])
o.data.materials.clear(); o.data.materials.append(mat)
bpy.ops.object.shade_flat()
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True, export_apply=True)
print('tris', sum(len(p.vertices) - 2 for p in o.data.polygons))
