"""Toy-like pictures for the mini game boards, modelled and rendered in Blender (bpy 4.2, Cycles on the CPU).

Units are the units of src/ui/art/kit.js: a thing lives in a box of about 100 x 100 round (0, 0), x to the right, z UP (in the kit y goes down: z = -y),
y goes away from the child (negative y is nearer). So the numbers of the old drawing can be used as they are.

  import b3d as B
  def apple():
      B.ball(0, 0, -4, 30, B.mat('#e23b34', coat=1)); B.tube([(0,0,22),(3,0,34)], 2.4, B.mat('#6a4022'))
  B.render('apple', apple, 'out/apple.png')

Colours that the game chooses (the shirt of a person, the roof of a house): use B.tint('roof', '#c8604a') as the material. The render then makes one more picture, grey,
with only that part of the thing, and the game paints it in the colour it wants (K.item(c, 'house', x, y, size, { roof: '#c8604a' })).

Every shape returns its object; move, turn or squeeze it afterwards (o.location, o.rotation_euler, o.scale).
"""
import bpy, bmesh, math, os
from mathutils import Vector, Matrix, noise

PX = float(os.environ.get('PX', '2.6'))        # pixels for one unit
SAMPLES = int(os.environ.get('SAMPLES', '40'))
_mats = {}


def lin(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c] + [1]


def mix(a, b, k):
    A, C = [int(a.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)], [int(b.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
    return '#%02x%02x%02x' % tuple(round(x + (y - x) * k) for x, y in zip(A, C))


def darker(c, k=.2): return mix(c, '#40180c', k)
def lighter(c, k=.35): return mix(c, '#ffffff', k)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()


def mat(col, rough=.5, coat=0., metal=0., glow=0., glass=0., soft=0., bump=0., bump_size=6., second=None, stripes=None, spots=None, alpha=1.):
    """col '#rrggbb'. coat: a shiny layer (fruit, sweets, china). metal 0-1. glow: light of its own. glass 0-1. soft: skin, wax, petals (light goes in).
    bump: roughness of the surface (bump_size: bigger = finer). second: a colour mixed in clouds. stripes=(colour, how many per unit, 'X'|'Y'|'Z'). spots=(colour, size)."""
    key = (col, rough, coat, metal, glow, glass, soft, bump, bump_size, second, stripes, spots, alpha)
    if key in _mats: return _mats[key]
    m = bpy.data.materials.new('m%d' % len(_mats)); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = lin(col); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .12
    if glow: I['Emission Color'].default_value = lin(col); I['Emission Strength'].default_value = glow
    if glass: I['Transmission Weight'].default_value = glass; I['IOR'].default_value = 1.2
    if soft: I['Subsurface Weight'].default_value = soft; I['Subsurface Radius'].default_value = (6, 2.4, 1.4); I['Subsurface Scale'].default_value = 1.
    if alpha < 1: I['Alpha'].default_value = alpha
    co = None
    if second or stripes or spots or bump: co = nt.nodes.new('ShaderNodeTexCoord')
    def ramp(fac, lo, hi, other):
        r = nt.nodes.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = lo; r.inputs['From Max'].default_value = hi; nt.links.new(fac, r.inputs['Value'])
        x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value = lin(col); x.inputs[7].default_value = lin(other)
        src = I['Base Color'].links[0].from_socket if I['Base Color'].links else None
        if src: nt.links.new(src, x.inputs[6])
        nt.links.new(r.outputs[0], x.inputs[0]); nt.links.new(x.outputs[2], I['Base Color'])
    if second:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .05; nt.links.new(co.outputs['Object'], n.inputs['Vector']); ramp(n.outputs['Fac'], .38, .66, second)
    if stripes:
        s = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(co.outputs['Object'], s.inputs[0]); q = nt.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = stripes[1] * 2 * math.pi
        nt.links.new(s.outputs[stripes[2]], q.inputs[0]); w = nt.nodes.new('ShaderNodeMath'); w.operation = 'SINE'; nt.links.new(q.outputs[0], w.inputs[0]); ramp(w.outputs[0], -.06, .06, stripes[0])
    if spots:
        v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 1 / spots[1]; nt.links.new(co.outputs['Object'], v.inputs['Vector']); ramp(v.outputs['Distance'], .3, .26, spots[0])
    if bump:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bump_size * .04; n.inputs['Detail'].default_value = 4; nt.links.new(co.outputs['Object'], n.inputs['Vector'])
        k = nt.nodes.new('ShaderNodeBump'); k.inputs['Strength'].default_value = bump; k.inputs['Distance'].default_value = 2.; nt.links.new(n.outputs['Fac'], k.inputs['Height']); nt.links.new(k.outputs[0], I['Normal'])
    _mats[key] = m; return m


def tint(zone, default, rough=.5, coat=0., soft=0., bump=0., bump_size=6.):
    """A part whose colour is chosen by the game: zone is the name of the option (col, col2, wall, roof, top, hair…),
    default the colour when the game asks for none."""
    key = ('tint', zone, default, rough, coat, soft, bump)
    if key in _mats: return _mats[key]
    n = len(_mats); m = mat('#f1f1f1', rough=rough, coat=coat, soft=soft, bump=bump, bump_size=bump_size + n * 1e-6); m['zone'] = zone; m['default'] = default; _mats[key] = m; return m


def _add(me, material, smooth=True, name='o'):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.append(material)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return o


def _bevel(o, r, seg=4, angle=math.radians(35)):
    if r > 0: b = o.modifiers.new('b', 'BEVEL'); b.width = r; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = angle; b.harden_normals = False
    return o


def ball(x, y, z, r, m, sx=1, sy=1, sz=1, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=r); me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free()
    o = _add(me, m); o.location = (x, y, z); o.scale = (sx, sy, sz); o.rotation_euler = rot; return o


def box(x, y, z, w, d, h, m, r=2., rot=(0, 0, 0)):
    """Middle (x, y, z), width, depth, height, rounded by r."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts); me = bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free()
    o = _add(me, m); o.location = (x, y, z); o.rotation_euler = rot; return _bevel(o, min(r, w / 2.05, d / 2.05, h / 2.05))


def lathe(profile, m, x=0, y=0, z=0, rot=(0, 0, 0), smooth=True, n=48, curve=True):
    """Turned on the wheel round the z axis: profile [(radius, z), …] from the bottom to the top. curve: a smooth line through the points."""
    pts = [Vector((max(0.001, a), 0, b)) for a, b in profile]
    if curve and len(pts) > 2:
        out = []
        for i in range(len(pts) - 1):
            p0, p1, p2, p3 = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]
            for k in range(6):
                t = k / 6; out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
        pts = out + [pts[-1]]
        for p in pts: p.x = max(.001, p.x)
    vs, fs = [], []
    for p in pts:
        for k in range(n): a = 2 * math.pi * k / n; vs.append((p.x * math.cos(a), p.x * math.sin(a), p.z))
    for i in range(len(pts) - 1):
        for k in range(n): q = (k + 1) % n; fs.append((i * n + k, i * n + q, (i + 1) * n + q, (i + 1) * n + k))
    me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], fs); me.update(); o = _add(me, m, smooth); o.location = (x, y, z); o.rotation_euler = rot; return o


def cyl(x, y, z, r, h, m, r2=None, bevel=1.2, rot=(0, 0, 0), n=48):
    """A cylinder (or a cone with r2 at the top); (x, y, z) is its middle."""
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h); me = bpy.data.meshes.new('y'); bm.to_mesh(me); bm.free()
    o = _add(me, m); o.location = (x, y, z); o.rotation_euler = rot; return _bevel(o, bevel, 3)


def tube(pts, r, m, r2=None, closed=False, smooth=True):
    """A round rope, stalk, handle or limb through the points; r2: the radius at the far end; or r as a list with one radius for each point."""
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 8; cu.use_fill_caps = True; cu.resolution_u = 14
    s = cu.splines.new('BEZIER' if smooth else 'POLY'); n = len(pts)
    P = s.bezier_points if smooth else s.points; P.add(n - 1)
    for i, p in enumerate(pts):
        rr = r[i] if isinstance(r, (list, tuple)) else r + ((r2 if r2 is not None else r) - r) * i / max(1, n - 1)
        if smooth: P[i].co = p; P[i].handle_left_type = P[i].handle_right_type = 'AUTO'; P[i].radius = rr
        else: P[i].co = (*p, 1); P[i].radius = rr
    s.use_cyclic_u = closed; o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m)
    if not closed:
        for p, q in ((pts[0], r[0] if isinstance(r, (list, tuple)) else r), (pts[-1], r[-1] if isinstance(r, (list, tuple)) else (r if r2 is None else r2))): ball(*p, q, m)
    return o


def ring(x, y, z, R, r, m, rot=(0, 0, 0), sx=1, sz=1):
    """A torus lying flat (its hole looks up); rot=(pi/2, 0, 0) makes it look at the child."""
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, minor_segments=18, location=(x, y, z), rotation=rot); o = bpy.context.object; o.data.materials.append(m); o.scale = (sx, 1, sz)
    for p in o.data.polygons: p.use_smooth = True
    return o


def flat(pts, depth, m, y=0, bevel=1.6, curve=False, holes=(), x=0, z=0, rot=(0, 0, 0)):
    """A shape cut out of a thick board and looking at the child: pts [(x, z), …]; depth: how thick; holes: lists of points. curve: rounded through the points."""
    cu = bpy.data.curves.new('f', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = max(.01, depth / 2 - bevel); cu.bevel_depth = bevel; cu.bevel_resolution = 4; cu.offset = -bevel; cu.resolution_u = 12
    for ps in (pts, *holes):
        s = cu.splines.new('BEZIER' if curve else 'POLY'); P = s.bezier_points if curve else s.points; P.add(len(ps) - 1)
        for i, (a, b) in enumerate(ps):
            if curve: P[i].co = (a, b, 0); P[i].handle_left_type = P[i].handle_right_type = 'AUTO'
            else: P[i].co = (a, b, 0, 1)
        s.use_cyclic_u = True
    o = bpy.data.objects.new('f', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m); o.rotation_euler = (math.pi / 2 + rot[0], rot[1], rot[2]); o.location = (x, y, z); return o


def blob(balls, m, res=1.6, stiff=1.6):
    """Balls melted together: hair, clouds, dough, leaves, fur. balls: [(x, y, z, r), …]. res: smaller = finer (slower)."""
    mb = bpy.data.metaballs.new('mb'); mb.resolution = mb.render_resolution = res; mb.threshold = .12
    for x, y, z, r in balls: e = mb.elements.new(); e.co = (x, y, z); e.radius = r * 1.32; e.stiffness = stiff
    o = bpy.data.objects.new('mb', mb); bpy.context.scene.collection.objects.link(o); mb.materials.append(m); return o


def star(x, y, z, r, m, depth=8, dip=.5, n=5, bevel=2, rot=(0, 0, 0)):
    return flat([(math.sin(math.pi * i / n) * r * (dip if i % 2 else 1), math.cos(math.pi * i / n) * r * (dip if i % 2 else 1)) for i in range(2 * n)], depth, m, y=y, bevel=bevel, x=x, z=z, rot=rot)


def rough(o, amount=3., size=.05, seed=0, level=3):
    """Makes a shape uneven, like a rock or bread: moves the points of its mesh."""
    if o.type == 'MESH':
        s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = level; t = bpy.data.textures.new('n%d' % seed, 'CLOUDS'); t.noise_scale = 1 / max(.001, size)
        d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = amount * 2; d.texture_coords = 'OBJECT'; e = bpy.data.objects.new('e', None); e.location = (seed * 31.7, seed * 17.3, 0); bpy.context.scene.collection.objects.link(e); d.texture_coords_object = e
    return o


def group(fn, x=0, y=0, z=0, s=1., rot=(0, 0, 0)):
    """Everything fn() makes, moved, turned and scaled together."""
    before = set(bpy.data.objects); fn(); e = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(e)
    for o in [o for o in bpy.data.objects if o not in before and o is not e and not o.parent]: o.parent = e
    e.location = (x, y, z); e.scale = (s, s, s) if isinstance(s, (int, float)) else s; e.rotation_euler = rot; return e


def lights(k=1., warm=True, w=140):
    """The studio: a big soft lamp from the top left, a weak one from the right, one from behind for the bright edge. The same for every picture. w: the width of the picture."""
    sc = bpy.context.scene; W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; g = W.node_tree.nodes['Background']; g.inputs[0].default_value = lin('#fff4e6' if warm else '#e8f0ff'); g.inputs[1].default_value = .44 * k
    q = w / 140
    for loc, size, power, col in [((-90, -150, 170), 120, 1.2, '#fff3df'), ((150, -120, 40), 140, .34, '#ffe2c8'), ((40, 160, 120), 110, 1.1, '#fff6ea')]:
        l = bpy.data.lights.new('l', 'AREA'); l.size = size * q; l.color = lin(col)[:3]; v = Vector(loc) * q; l.energy = power * k * 4 * math.pi * v.length_squared * 1.05; o = bpy.data.objects.new('l', l); o.location = v; o.rotation_euler = (-v).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)


def shoot(path, box=(-70, -70, 70, 70), pitch=10, px=None, samples=None, transparent=True, light=1., warm=True, focus=None):
    """Photograph what stands in the scene. box: x0, z0, x1, z1 in units; pitch: how much the camera looks down (degrees)."""
    sc = bpy.context.scene; px = px or PX; x0, z0, x1, z1 = box; w, h = x1 - x0, z1 - z0; lights(light, warm, max(140, w))
    r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples or SAMPLES; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .03
    r.resolution_x, r.resolution_y = round(w * px), round(h * px); r.film_transparent = transparent; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA' if transparent else 'RGB'; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('THREADS', '2'))
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = max(w, h); cam.clip_end = 6000; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    a = math.radians(pitch); mid = Vector(((x0 + x1) / 2, 0, (z0 + z1) / 2)); co.location = mid + Vector((0, -math.cos(a), math.sin(a))) * 1500; co.rotation_euler = (math.pi / 2 - a, 0, 0)
    r.filepath = path; bpy.ops.render.render(write_still=True)


def _zones():
    """{zone or None: [objects]}: an object belongs to the zone of its first material (one material for each object)."""
    out = {}
    for o in bpy.context.scene.objects:
        ms = getattr(o.data, 'materials', None)
        if ms and len(ms): out.setdefault(ms[0].get('zone'), []).append(o)
    return out


def edge_of(alpha, width=1.2, strength=.95, px=None):
    """The thin soft brown line round a picture (only what is outside of it): an L image."""
    from PIL import ImageFilter, ImageChops
    w = max(1, round(width * (px or PX))); big = alpha.filter(ImageFilter.MaxFilter(w * 2 + 1)).filter(ImageFilter.GaussianBlur(w * .32)).point(lambda v: min(255, int(v * strength)))
    return ImageChops.multiply(big, ImageChops.invert(alpha))


def render(name, fn, folder, outline=1.2, box=(-70, -70, 70, 70), px=None, **k):
    """Makes folder/<name>.png and folder/<name>@<zone>.png (grey) for every tint zone, and folder/<name>.json (box, px). Names may have a state: 'chest~open'.
    k goes to shoot: pitch, samples, light. unseen objects: give an object o['ghost'] = 1 and it only throws its shadow."""
    import json
    from PIL import Image, ImageChops
    reset(); fn(); os.makedirs(folder, exist_ok=True); zones = _zones(); px = px or PX
    for o in zones.pop('#hold', []): o.is_holdout = True      # hides what is behind it and is not in the picture (the skull under the hair)
    for o in bpy.context.scene.objects:
        if o.get('ghost'): o.visible_camera = False
    names = [z for z in zones if z]; col = {z: next(m['default'] for m in zones[z][0].data.materials) for z in names}; base = os.path.join(folder, name + '.png'); files = {}
    for z in [None] + names:
        if z is None and None not in zones: continue
        for q, os_ in zones.items():
            for o in os_: o.is_holdout = q != z
        p = base if z is None else os.path.join(folder, f'{name}@{z}.png'); shoot(p, box=box, px=px, **k); files[z] = p
        for o in [o for o in bpy.context.scene.objects if o.type in ('LIGHT', 'CAMERA')]: bpy.data.objects.remove(o)
    ims = {z: Image.open(p).convert('RGBA') for z, p in files.items()}; al = None
    for im in ims.values(): al = im.getchannel('A') if al is None else ImageChops.add(al, im.getchannel('A'))
    if None not in ims: ims[None] = Image.new('RGBA', al.size, (0, 0, 0, 0))
    for z, im in ims.items():
        if z: g = im.convert('RGB').convert('L'); im = Image.merge('RGBA', (g.point(lambda v: round(255 * (v / 255) ** .86)), g, g.point(lambda v: round(255 * (v / 255) ** 1.12)), im.getchannel('A')))      # the shade is a little warm; im.save(files[z])
    if outline:
        e = edge_of(al, outline, px=px); im = ims[None]; a = im.getchannel('A'); tot = ImageChops.add(a, e)      # the line and the picture never lie on each other: mix by weight
        import numpy as np
        A, E, C = np.asarray(a, float)[..., None], np.asarray(e, float)[..., None], np.asarray(im.convert('RGB'), float); T = np.maximum(A + E, 1e-6); C = (C * A + np.array([[[74, 42, 22]]]) * E) / T
        im = Image.fromarray(np.dstack([C, np.minimum(A + E, 255)]).round().astype('uint8'), 'RGBA'); ims[None] = im
    ims[None].save(base); json.dump({'box': box, 'px': px, 'zones': names, 'tints': col}, open(os.path.join(folder, name + '.json'), 'w')); return base


def look(folder, names, out, cols=6, cell=220, tints=None):
    """A contact sheet of finished pictures at a big, a small and a tiny size, on light and dark, for looking at. tints: {zone: '#rrggbb'}."""
    import json
    from PIL import Image, ImageChops
    import numpy as np
    rows = -(-len(names) // cols); S = Image.new('RGB', (cols * cell, rows * (cell + cell // 3)), (253, 240, 208))
    for i, n in enumerate(names):
        j = json.load(open(os.path.join(folder, n + '.json'))); acc = None
        for z in [None] + j['zones']:
            q = np.asarray(Image.open(os.path.join(folder, n + ('@' + z if z else '') + '.png')).convert('RGBA'), float) / 255; rgb = q[..., :3]
            if z: h = ((tints or {}).get(z) or j['tints'][z]).lstrip('#'); rgb = rgb * np.array([int(h[a:a + 2], 16) / 255 for a in (0, 2, 4)])
            p = np.dstack([rgb * q[..., 3:], q[..., 3:]]); acc = p if acc is None else acc + p
        a = np.clip(acc[..., 3:], 1e-6, 1); im = Image.fromarray((np.clip(np.dstack([acc[..., :3] / a, a]), 0, 1) * 255).astype('uint8'), 'RGBA'); x, y = i % cols * cell, i // cols * (cell + cell // 3)
        b = im.copy(); b.thumbnail((cell, cell), Image.LANCZOS); S.paste(b, (x, y), b); S.paste(Image.new('RGB', (cell, cell // 3), (138, 86, 50)), (x, y + cell))
        for w, dx in ((cell // 3, 6), (cell // 5, cell // 2)): b = im.copy(); b.thumbnail((w, w), Image.LANCZOS); S.paste(b, (x + dx, y + cell + 4), b)
    S.save(out, quality=92)
