# (21/12, turn 136) the prize of Fairy Games: a gold medal on a pink and lilac ribbon, hanging in a small wooden stand, for the home.
# ~0.75 m tall, faces -y in Blender (+z in the game), one mesh, vertex colours.
import bpy, bmesh, math, sys
out = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
parts = []
def add(obj, col):
    me = obj.data; ly = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    for d in ly.data: d.color = (*col, 1.0)
    parts.append(obj)
def box(sx, sy, sz, x, y, z, col, ry=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=(0, ry, 0)); o = bpy.context.object; o.scale = (sx, sy, sz); bpy.ops.object.transform_apply(scale=True, rotation=True); add(o, col); return o
wood, dark, gold, gold2, pink, lilac, white = (0.62, 0.4, 0.2), (0.4, 0.24, 0.12), (0.95, 0.72, 0.18), (1.0, 0.86, 0.38), (0.95, 0.45, 0.7), (0.62, 0.45, 0.92), (0.98, 0.96, 0.9)
box(0.46, 0.2, 0.05, 0, 0, 0.025, dark)                                  # the foot
for s in (-1, 1): box(0.04, 0.04, 0.72, s * 0.19, 0, 0.41, wood)        # two posts
box(0.46, 0.05, 0.05, 0, 0, 0.77, wood)                                  # the bar on top
for (s, col) in ((-1, pink), (1, lilac)):                                # the ribbon: two bands from the bar down to the medal
    box(0.07, 0.012, 0.3, s * 0.05, -0.01, 0.6, col, ry=s * 0.32)
bpy.ops.mesh.primitive_cylinder_add(radius=0.11, depth=0.025, location=(0, -0.01, 0.37), rotation=(math.pi / 2, 0, 0), vertices=24); add(bpy.context.object, gold)      # the medal
bpy.ops.mesh.primitive_cylinder_add(radius=0.085, depth=0.012, location=(0, -0.026, 0.37), rotation=(math.pi / 2, 0, 0), vertices=24); add(bpy.context.object, gold2)  # its raised face
bm = bmesh.new(); pts = []                                               # a white star on the face
for i in range(10):
    a = math.pi / 2 + i * math.pi / 5; r = 0.06 if i % 2 == 0 else 0.026
    pts.append((r * math.cos(a), r * math.sin(a)))
front = [bm.verts.new((x, -0.036, 0.37 + z)) for (x, z) in pts]; back = [bm.verts.new((x, -0.03, 0.37 + z)) for (x, z) in pts]
c0 = bm.verts.new((0, -0.036, 0.37)); c1 = bm.verts.new((0, -0.03, 0.37))
for i in range(10):
    j = (i + 1) % 10; bm.faces.new((c0, front[j], front[i])); bm.faces.new((front[i], front[j], back[j], back[i]))
me = bpy.data.meshes.new('star'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('star', me); bpy.context.collection.objects.link(o); add(o, white)
bpy.ops.mesh.primitive_torus_add(major_radius=0.02, minor_radius=0.006, location=(0, -0.01, 0.49), rotation=(math.pi / 2, 0, 0), major_segments=12, minor_segments=6); add(bpy.context.object, gold)  # the ring
bpy.ops.object.select_all(action='DESELECT')
for p in parts: p.select_set(True)
bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
o = bpy.context.object; o.name = 'home_gm_fairymedal'
mat = bpy.data.materials.new('medal'); mat.use_nodes = True; bsdf = mat.node_tree.nodes['Principled BSDF']; bsdf.inputs['Metallic'].default_value = 0.0; bsdf.inputs['Roughness'].default_value = 0.55
vc = mat.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; mat.node_tree.links.new(vc.outputs['Color'], bsdf.inputs['Base Color'])
o.data.materials.clear(); o.data.materials.append(mat)
bpy.ops.object.shade_flat()
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True, export_apply=True)
print('tris', sum(len(p.vertices) - 2 for p in o.data.polygons))
