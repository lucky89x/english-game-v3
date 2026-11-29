"""(29/11, turn 77) A monster or boss rigged by Tripo (tripo_rig_model) and moved by Tripo's preset motions (tripo_retarget_model):
every retarget gives one GLB with the same mesh and skeleton and ONE clip. This joins the clips into one game model.
Run: blender -b --python tools/tripo/anim_mob.py -- <out.glb> <tris> <height_m> <tex> <turn_deg> Name=clip.glb [Name=clip.glb ...] [Idle=~Walk]
  Name=path   the clip in that file is called Name in the game (combat.js reads Idle, Walk, Attack, Cast, Hit, Death)
  Idle=~Walk  no idle preset for this skeleton (quadruped, hexapod...): a calm copy of Walk (30 % of the motion, half speed)
  turn        degrees about the vertical axis: Tripo models face Blender +X, -90 makes them face +Z in glTF like the game
Result: the mesh (decimated, weights kept) stands on z=0, `height` metres tall at rest, base colour only (metallic 0)."""
import bpy, sys, os, math
from mathutils import Matrix, Vector
a = sys.argv[sys.argv.index('--') + 1:]
OUT, TRIS, H, TEX, TURN = a[0], int(a[1]), float(a[2]), int(a[3]), float(a[4])
CLIPS = [x.split('=', 1) for x in a[5:]]
bpy.ops.wm.read_factory_settings(use_empty=True)

def fcurves(act):
    try: return list(act.fcurves)
    except AttributeError: pass
    out = []
    for L in act.layers:
        for s in L.strips:
            for cb in s.channelbags: out += list(cb.fcurves)
    return out

rig, acts = None, {}
for name, path in CLIPS:
    if path.startswith('~'): continue
    objs0, acts0 = set(bpy.data.objects), set(bpy.data.actions)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in objs0]; na = [x for x in bpy.data.actions if x not in acts0]
    if rig is None: rig = next(o for o in new if o.type == 'ARMATURE')
    else:
        for o in new: bpy.data.objects.remove(o, do_unlink=True)
    if not na: print('NO CLIP in', path); continue
    act = na[0]; act.name = name; act.use_fake_user = True; acts[name] = act
    for extra in na[1:]: bpy.data.actions.remove(extra)
for name, path in CLIPS:      # made-up clips: a calm copy of another one
    if not path.startswith('~') or path[1:] not in acts: continue
    act = acts[path[1:]].copy(); act.name = name; act.use_fake_user = True; acts[name] = act
    for fc in fcurves(act):
        p = fc.data_path; rest = 1.0 if (p.endswith('rotation_quaternion') and fc.array_index == 0) or p.endswith('scale') else 0.0
        for k in fc.keyframe_points:
            for pt in (k.co, k.handle_left, k.handle_right): pt.x *= 2.0; pt.y = rest + (pt.y - rest) * 0.3
        fc.update()
for o in [o for o in bpy.data.objects if o.name.startswith('Icosphere')]: bpy.data.objects.remove(o, do_unlink=True)
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
# mesh budget (rig_girl.py does the same: the Decimate modifier keeps the vertex groups)
tri = lambda o: sum(len(p.vertices) - 2 for p in o.data.polygons)
total = sum(tri(o) for o in meshes)
if total > TRIS:
    for o in meshes:
        bpy.context.view_layer.objects.active = o
        d = o.modifiers.new('dec', 'DECIMATE'); d.ratio = TRIS / total
        bpy.ops.object.modifier_move_to_index(modifier='dec', index=0); bpy.ops.object.modifier_apply(modifier='dec')
for m in bpy.data.materials:
    if not m.use_nodes: continue
    nt = m.node_tree; pb = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if not pb: continue
    for nm in ('Normal', 'Metallic', 'Roughness'):
        for l in list(pb.inputs[nm].links): nt.links.remove(l)
    pb.inputs['Metallic'].default_value = 0.0; pb.inputs['Roughness'].default_value = 0.85
    for n in list(nt.nodes):
        if n.type == 'NORMAL_MAP': nt.nodes.remove(n)
for im in bpy.data.images:
    if im.size[0] > TEX or im.size[1] > TEX:
        s = TEX / max(im.size); im.scale(max(1, int(im.size[0] * s)), max(1, int(im.size[1] * s)))
# size, turn and stand on the ground, measured in the rest pose
rig.animation_data_create(); rig.animation_data.action = None
rig.data.pose_position = 'REST'; bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get(); lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
for o in meshes:
    e = o.evaluated_get(dg); me = e.to_mesh()
    for v in me.vertices: w = e.matrix_world @ v.co; lo = Vector(map(min, lo, w)); hi = Vector(map(max, hi, w))
    e.to_mesh_clear()
k = H / (hi.z - lo.z); c = (lo + hi) / 2
rig.matrix_world = Matrix.Rotation(math.radians(TURN), 4, 'Z') @ Matrix.Translation((0, 0, -lo.z * k)) @ Matrix.Scale(k, 4) @ Matrix.Translation((-c.x, -c.y, 0)) @ rig.matrix_world
rig.data.pose_position = 'POSE'; bpy.context.view_layer.update()
for name, act in acts.items():
    tr = rig.animation_data.nla_tracks.new(); tr.name = name; st = tr.strips.new(name, int(act.frame_range[0]), act); st.action = act
    if hasattr(st, 'action_slot') and act.slots: st.action_slot = act.slots[0]
for i, o in enumerate(meshes): o.name = f'Body{i}'
print('CLIPS', {n: [round(x) for x in a.frame_range] for n, a in acts.items()}, 'tris', sum(tri(o) for o in meshes), 'scale', round(k, 3))
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS', export_skins=True, export_apply=False, export_image_format='JPEG', export_jpeg_quality=85)
print('RESULT', os.path.basename(OUT), os.path.getsize(OUT) // 1024, 'KB')
