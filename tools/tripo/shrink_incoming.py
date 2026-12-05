"""(05/12) Make a raw Tripo download small enough for GitHub (a file over 100 MB is refused, over 50 MB is warned about).
Run on the owner's computer by incoming/1-THU-NHO-VA-GUI-MO-HINH.bat with Blender in the background:
  blender -b --factory-startup -P tools/tripo/shrink_incoming.py -- <in.glb> <out.glb> [tris=200000] [tex=2048]
Keeps the model as it is (same size, place and turn, all its parts and materials) but cuts the triangles down to `tris`
(Decimate collapse, UVs kept) and every picture down to `tex` pixels on its longest side, written as JPEG. The result is
still a raw model: tools/tripo/optimize.py makes the game model from it later, as from any Tripo download.
Works with Blender 4.2 (bpy, used to test it) and the owner's Blender 5.x."""
import bpy, sys, os
a = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT = a[0], a[1]
TRIS = int(a[2]) if len(a) > 2 else 200000
TEX = int(a[3]) if len(a) > 3 else 2048
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
count = lambda o: sum(len(p.vertices) - 2 for p in o.data.polygons)
total = sum(count(o) for o in meshes) or 1
print(f'shrink: {os.path.basename(SRC)}: {len(meshes)} parts, {total} triangles', flush=True)
if total > TRIS:
    for o in meshes:
        if o.data.shape_keys or any(m.type == 'ARMATURE' for m in o.modifiers):      # a rigged or morphing model: leave its mesh alone
            continue
        bpy.context.view_layer.objects.active = o
        mod = o.modifiers.new('shrink', 'DECIMATE'); mod.decimate_type = 'COLLAPSE'; mod.ratio = max(0.02, TRIS / total)
        bpy.ops.object.modifier_apply(modifier=mod.name)
for img in bpy.data.images:
    if img.size[0] == 0: continue
    w, h = img.size; k = TEX / max(w, h)
    if k < 1: img.scale(max(1, int(w * k)), max(1, int(h * k)))
after = sum(count(o) for o in meshes)
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_image_format='JPEG', export_yup=True, export_apply=False)
print(f'shrink: wrote {os.path.basename(OUT)}: {after} triangles, {os.path.getsize(OUT) / 1e6:.1f} MB', flush=True)
