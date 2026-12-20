# (20/12, turn 134) the prize of Dream Weaver: the dream painting on an easel, for the home. ~1.1 m tall, one mesh, vertex colours.
# Run: /workspace/.bpyenv/bin/python tools/lands/build_dream_painting.py -- assets/models/home_gm_dreampainting_v01.glb
import bpy, math, sys
out = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
parts = []
def add(obj, col):
    ly = obj.data.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    for d in ly.data: d.color = (*col, 1.0)
    parts.append(obj)
def box(sx, sy, sz, x, y, z, col, rx=0, rz=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=(rx, 0, rz)); o = bpy.context.object; o.scale = (sx, sy, sz); bpy.ops.object.transform_apply(scale=True, rotation=True); add(o, col); return o
wood, frame, night, dusk, pink, moon, star = (0.55, 0.36, 0.2), (0.85, 0.66, 0.25), (0.12, 0.12, 0.35), (0.38, 0.25, 0.6), (0.9, 0.55, 0.75), (1.0, 0.95, 0.7), (1.0, 1.0, 0.85)
tilt = math.radians(-12)
for s in (-1, 1): box(0.05, 0.05, 1.15, s * 0.3, -0.05, 0.56, wood, rx=tilt, rz=s * 0.0)      # the two front legs
box(0.05, 0.05, 1.05, 0, 0.32, 0.5, wood, rx=math.radians(22))                                  # the back leg
box(0.7, 0.06, 0.05, 0, -0.02, 0.34, wood, rx=tilt)                                             # the shelf the painting stands on
# the painting: a gilt frame and a canvas in three bands of the night (dark, purple, pink), a moon and stars
cz, cy = 0.72, -0.05
def at(dy, dz):      # an offset on the painting, turned with the painting's tilt round the middle of the frame
    return cy + dy * math.cos(tilt) - dz * math.sin(tilt), cz + dy * math.sin(tilt) + dz * math.cos(tilt)
y, z = at(0.01, 0); box(0.66, 0.04, 0.6, 0, y, z, frame, rx=tilt)
for i, col in enumerate((night, dusk, pink)): y, z = at(-0.015, 0.17 - i * 0.17); box(0.58, 0.02, 0.17, 0, y, z, col, rx=tilt)
y, z = at(-0.035, 0.17); bpy.ops.mesh.primitive_cylinder_add(radius=0.07, depth=0.02, location=(0.15, y, z), rotation=(math.pi / 2 + tilt, 0, 0), vertices=12); add(bpy.context.object, moon)
for (x, dz) in ((-0.2, 0.2), (-0.08, 0.13), (-0.22, 0.05), (0.02, 0.22), (0.24, 0.02)): y, z = at(-0.03, dz); box(0.025, 0.015, 0.025, x, y, z, star, rx=tilt, rz=0.78)
bpy.ops.object.select_all(action='DESELECT')
for p in parts: p.select_set(True)
bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = 'home_gm_dreampainting'
mat = bpy.data.materials.new('painting'); mat.use_nodes = True; bsdf = mat.node_tree.nodes['Principled BSDF']; bsdf.inputs['Metallic'].default_value = 0.0; bsdf.inputs['Roughness'].default_value = 0.75
vc = mat.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; mat.node_tree.links.new(vc.outputs['Color'], bsdf.inputs['Base Color'])
o.data.materials.clear(); o.data.materials.append(mat); bpy.ops.object.shade_flat()
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True, export_apply=True)
print('tris', sum(len(p.vertices) - 2 for p in o.data.polygons))
