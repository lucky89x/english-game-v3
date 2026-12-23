"""Helpers of the group "sky" (Snow Slide, Balloon Ride): a camera with depth, land made of a net of points (hills, fields, sea, snow), painted skies, houses, mountains.
A place is given in the units of the picture (px from the left, py from the TOP); at(px, py) finds the point of the ground there and how big one unit is."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random
import numpy as np
import b3d as B, scene as S
from mathutils import Vector
PI = math.pi
_blob, _count = getattr(B, 'blob0', B.blob), [0]
def blob(*a, **k):
    """Balls melted together. Blender melts everything of the same name into one thing of one colour, so each gets a name of its own."""
    o = _blob(*a, **k); _count[0] += 1; o.name = 'mb%dq' % _count[0]; return o
B.blob0, B.blob = _blob, blob
V = {}      # the camera, the light and the sky of the picture that is being made
rgb = lambda c: np.array([int(c.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)], float)
def lin(c): c = np.asarray(c, float) / 255; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)

def view(w, h, horizon=None, pitch=30, f=620, one=.68):
    """horizon: its py (may be over the picture): a camera with depth, one unit of the ground is one unit of the picture at py = one * h. None: a straight camera, py = h is y = 0."""
    if horizon is None: a = math.radians(pitch); V.update(w=w, h=h, a=a, f=None, C=None)
    else: a = math.atan((h / 2 - horizon) / f); V.update(w=w, h=h, a=a, f=f); d = f / math.sin(a) * 1.; q = one * h - h / 2; V['C'] = np.array([w / 2, 0, f * math.sin(a) + q * math.cos(a)])      # the height at which scale = 1 there
    V.update(fw=np.array([0, math.cos(V['a']), -math.sin(V['a'])]), up=np.array([0, math.sin(V['a']), math.cos(V['a'])])); S.T.update(pitch=.0001, w=w, h=h)

def ground(px, py, z=0.):
    """(x, y) of the ground z under these picture points (numbers or arrays)."""
    px, py = np.asarray(px, float), np.asarray(py, float); a = V['a']
    if V['f'] is None: return px, (V['h'] - py - z * math.cos(a)) / math.sin(a)
    u = V['h'] / 2 - py; dy = V['f'] * math.cos(a) + u * math.sin(a); dz = -V['f'] * math.sin(a) + u * math.cos(a); t = (z - V['C'][2]) / dz; return V['C'][0] + (px - V['w'] / 2) * t, t * dy

def scale(x, y, z=0.):
    """How many units of the picture one unit has there."""
    if V['f'] is None: return 1.
    return V['f'] / (y * V['fw'][1] + (z - V['C'][2]) * V['fw'][2])

def at(px, py):
    """(x, y, z, scale) of the land seen at that place."""
    z = 0.
    for _ in range(12): x, y = ground(px, py, z); z = z * .4 + .6 * float(V['hf'](np.array([x]), np.array([y]))[0]) if V.get('hf') else 0.
    return float(x), float(y), z, float(scale(x, y, z))

def put(make, px, py, h, turn=0., sink=0., **k):
    """A thing of 100 units made by make(), its foot at (px, py), h units high in the picture."""
    x, y, z, s = at(px, py); q = h / 100 / s; return B.group(lambda: make(**k), x, y, z - sink * q, q, rot=(0, 0, turn))

def behind(make, px, py, h, far, turn=0., **k):
    """The same, but standing `far` behind the ground line of a straight camera (hills, mountains, clouds): only where it is seen counts."""
    a = V['a']; z = (V['h'] - py - far * math.sin(a)) / math.cos(a); return B.group(lambda: make(**k), px, far, z, h / 100, rot=(0, 0, turn))

# ---- soft numbers
def noise(x, y, seed=0):
    """Soft noise -1..1 on a net of 1."""
    x, y = np.asarray(x, float) + seed * 17.3, np.asarray(y, float) - seed * 9.1; xi, yi = np.floor(x), np.floor(y); u, v = x - xi, y - yi; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    r = lambda a, b: (np.sin(a * 127.1 + b * 311.7 + seed * 5.3) * 43758.5453) % 1 * 2 - 1
    return (r(xi, yi) * (1 - u) + r(xi + 1, yi) * u) * (1 - v) + (r(xi, yi + 1) * (1 - u) + r(xi + 1, yi + 1) * u) * v
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mixc(a, b, k): k = np.asarray(k)[..., None]; return np.asarray(a) * (1 - k) + np.asarray(b) * k
def near(x, y, pts):
    """The distance to a line through the points."""
    d = np.full(np.shape(x), 1e9)
    for (a, b), (e, g) in zip(pts, pts[1:]): vx, vy = e - a, g - b; t = np.clip(((x - a) * vx + (y - b) * vy) / (vx * vx + vy * vy + 1e-9), 0, 1); d = np.minimum(d, np.hypot(x - a - t * vx, y - b - t * vy))
    return d
def curve(pts, n=8):
    out = []
    for i in range(len(pts) - 1):
        p0, p1, p2, p3 = [np.array(pts[max(0, min(len(pts) - 1, i + k))], float) for k in (-1, 0, 1, 2)]
        for k in range(n): t = k / n; out.append(tuple(.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3)))
    return out + [tuple(pts[-1])]

def painted(rough=.85, coat=0., bump=0., bump_size=4, name='p'):
    """A material whose colour is given for every point of the net."""
    m = B.mat('#ffffff', rough, coat=coat, bump=bump, bump_size=bump_size + len(B._mats) * 1e-5); nt = m.node_tree; a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'col'; nt.links.new(a.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color']); return m

def net(X, Y, Z, C, m, wet=None):
    """A net of points (arrays rows x columns) with their colours C (0-255). wet: a mask of the points that shine (water)."""
    r, c = X.shape; me = bpy.data.meshes.new('n'); me.vertices.add(r * c); me.vertices.foreach_set('co', np.dstack([X, Y, Z]).ravel()); i = np.arange((r - 1) * c).reshape(r - 1, c)[:, :-1].ravel(); q = np.column_stack([i, i + 1, i + 1 + c, i + c]); n = len(q)
    me.loops.add(4 * n); me.loops.foreach_set('vertex_index', q.ravel()); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(n) * 4); me.polygons.foreach_set('loop_total', np.full(n, 4)); me.update(); me.validate()
    a = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([lin(C).reshape(-1, 3), np.ones((r * c, 1))], 1).ravel())
    o = B._add(me, m); me.polygons.foreach_set('use_smooth', np.ones(n, bool))
    if wet is not None: me.materials.append(painted(.12, coat=.6)); me.polygons.foreach_set('material_index', (np.asarray(wet).ravel()[i]).astype(int))
    return o

def land(hf, cf, py0, py1, step=1.6, side=60, wet=None, m=None):
    """The ground between two lines of the picture. hf(X, Y): height; cf(X, Y, Z): colours; both get arrays."""
    V['hf'] = hf; py = np.concatenate([[py0]] + [np.arange(py0, py1 + step, step)]); px = np.arange(-side, V['w'] + side + step, step); PX_, PY = np.meshgrid(px, py[::-1]); X, Y = ground(PX_, PY); Z = hf(X, Y); return net(X, Y, Z, cf(X, Y, Z), m or painted(.9, bump=.25, bump_size=6), wet(X, Y) if wet else None)

def mountains(peaks, far, base, rock, snow, dark, line=.42, w=None, seed=1, deep=90, step=2.2, foot=None, rough=1.):
    """A range far behind a straight camera. peaks: (px, height, half width); base: py of its foot. line: how far down the snow comes (0 only the top, 1 everything)."""
    a = V['a']; z0 = (V['h'] - base - far * math.sin(a)) / math.cos(a); w = w or V['w']; X, Y = np.meshgrid(np.arange(-40, w + 40 + step, step), np.arange(-deep, deep * .5, step)); Z = np.zeros_like(X) - 20; T = np.zeros_like(X)
    for i, (x, h, r) in enumerate(peaks):
        an = np.arctan2(Y, X - x); d = np.hypot(X - x, Y * r / deep) / r; ridge = np.abs(noise(an * 2.1 + i * 3, d * .6 + i, seed)) * .75 + np.abs(noise(an * 4.6 + i, d * 1.6, seed + 1)) * .34; q = h * (1 - d ** .86 * (.86 + ridge * rough * np.minimum(1, d * 4 + .15))); T = np.where(q > Z, h, T); Z = np.maximum(Z, q)
    Z = Z + noise(X / 9, Y / 9, seed + 3) * 1.6 * rough; k = Z / np.maximum(T, 1); edge = 1 - line + noise(X / 5, Y / 9, seed + 4) * .13 + noise(X / 13, Y / 30, seed + 5) * .16; s = smooth(-.012, .012, k - edge)
    C = mixc(mixc(rgb(rock), rgb(dark), smooth(-.5, .6, noise(X / 13, Z / 8, seed + 6))), rgb(snow), s)
    if foot: C = mixc(rgb(foot), C, smooth(0, .3, k))
    o = net(X, Y + far, Z / math.cos(a) + z0, C, painted(.95)); return o

# ---- the light, the sky, the picture
def light(sun='#fff0d6', power=2.6, sky='#e4efff', fill=.6, turn=(.62, .72, -1), soft=.1): V['light'] = (sun, power, sky, fill, turn, soft)

def paint_sky(W, H, k, stops, sun=None, moon=None, stars=None, aurora=False):
    """The sky as a picture (H x W x 3, 0-255). stops: [(py, colour)]; sun, moon: (px, py, r, colour); stars: (how many, down to py, seed)."""
    Y, X = np.mgrid[0:H, 0:W] / k; out = np.dstack([np.interp(Y, [s[0] for s in stops], [rgb(s[1])[i] for s in stops]) for i in range(3)])
    if stars:
        r = random.Random(stars[2])
        for i in range(stars[0]): x, y, s = r.uniform(0, W / k), stars[1] * r.random() ** 1.3, .5 + 1.1 * r.random() ** 4; x0, x1, y0, y1 = [int(v) for v in (max(0, (x - 7) * k), min(W, (x + 7) * k), max(0, (y - 7) * k), min(H, (y + 7) * k))]; d = np.hypot(X[y0:y1, x0:x1] - x, Y[y0:y1, x0:x1] - y); a = np.clip(s - d + .5, 0, 1) + .35 * np.exp(-d / s / 1.3) * (s > 1); out[y0:y1, x0:x1] = mixc(out[y0:y1, x0:x1], rgb('#fff4d2'), np.clip(a, 0, 1) * (1 - y / stars[1] * .6))
    if aurora:
        for y0, h, col, sd, st in ((112, 96, '#58f0b0', 0, .62), (84, 80, '#6ab8ff', 2.1, .42), (138, 60, '#b47cff', 4, .42)):
            c = y0 + np.sin(X * .016 + sd) * 20 + np.sin(X * .041 + sd) * 7; ray = .55 + .45 * noise(X / 9 + np.sin(Y / 40) * .3, X * 0, int(sd) + 3); big = .35 + .65 * np.abs(np.sin(X * .011 + sd)); t = (c - Y) / h; a = np.where(t > 0, np.exp(-t * 2.4), np.exp(t * 14)) * st * ray * big; out = np.minimum(255, out + rgb(col) * a[..., None] * .8)
    for o, halo in ((sun, 1), (moon, 0)):
        if not o: continue
        x, y, r, col = o; d = np.hypot(X - x, Y - y); c = rgb(col); out = mixc(out, c, np.clip(np.exp(-np.maximum(0, d - r) / (r * (1.9 if halo else 1.2))) * (.55 if halo else .32), 0, 1)); out = mixc(out, mixc(c, rgb('#ffffff'), np.clip(.75 - d / r * .5, 0, 1)), np.clip((r - d) * k * .7 + .5, 0, 1))
        if not halo:
            for a, b, q in ((-.35, .25, .2), (.3, -.3, .26), (.32, .4, .13), (-.2, -.5, .12)): out = mixc(out, c * .93, np.clip((q * r - np.hypot(X - x - a * r, Y - y - b * r)) * k * .6, 0, 1) * .8)
    return np.clip(out, 0, 255)

def shot(name, fn, w, h, px=2., alpha=False, quality=84, out=None):
    """Builds, photographs and saves assets/ui/boards/scenes/<name>.webp. alpha: the empty part stays clear (land that moves before a sky)."""
    from PIL import Image
    B.reset(); V.clear(); V['sky'] = None; light(); fn(); sc = bpy.context.scene; r = sc.render; sun, power, sky, fill, turn, soft = V['light']
    W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; g = W.node_tree.nodes['Background']; g.inputs[0].default_value = B.lin(sky); g.inputs[1].default_value = fill
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = power; l.angle = soft; l.color = B.lin(sun)[:3]; o = bpy.data.objects.new('sun', l); o.rotation_euler = Vector(turn).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
    r.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = int(os.environ.get('SAMPLES', '40')); c.use_denoising = True; c.max_bounces = 4; c.use_adaptive_sampling = True; c.adaptive_threshold = .04
    k = float(os.environ.get('PX', px)); r.resolution_x, r.resolution_y = round(w * k), round(h * k); r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('THREADS', '2'))
    cam = bpy.data.cameras.new('c'); cam.clip_start = 5; cam.clip_end = 60000; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; co.rotation_euler = (PI / 2 - V['a'], 0, 0); cam.sensor_fit = 'HORIZONTAL'
    if V['f'] is None: cam.type = 'ORTHO'; cam.ortho_scale = w; co.location = Vector((w / 2, 0, 0)) + Vector(V['up']) * (h / 2) - Vector(V['fw']) * 6000
    else: cam.sensor_width = 36; cam.lens = V['f'] / w * 36; co.location = Vector(V['C'])
    dst = out or os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/ui/boards/scenes'); os.makedirs(dst, exist_ok=True); tmp = os.path.join(os.environ.get('TMPDIR', '/tmp'), name + '_%d.png' % os.getpid()); r.filepath = tmp; bpy.ops.render.render(write_still=True)
    im = Image.open(tmp).convert('RGBA'); os.remove(tmp)
    if V['sky']: im = Image.alpha_composite(Image.fromarray(paint_sky(im.width, im.height, k, **V['sky']).round().astype('uint8')).convert('RGBA'), im)
    f = os.path.join(dst, name + '.webp'); (im if alpha else im.convert('RGB')).save(f, quality=quality, method=6, alpha_quality=80); print(name, im.size, os.path.getsize(f) // 1024, 'KB', flush=True)

# ---- things of 100 units, standing at (0, 0, 0)
def pine(leaf='#2f7a56', snow=True): S.pine(0, 0, 100, leaf, snow)
def tree(leaf='#5cb04e', seed=0, fruit=None): S.tree(0, 0, 100, leaf, seed=seed, fruit=fruit)
def cloud(col='#ffffff', seed=0, glow=.12, flat=.62):
    """200 wide, 100 high: balls on a flat bottom."""
    r = random.Random(seed); b = [(-70, 0, 16, 23), (-38, -6, 34, 36), (6, -8, 46, 42), (44, 0, 30, 33), (74, 2, 14, 22), (-12, -18, 14, 27), (30, -16, 14, 25), (-48, -10, 12, 23)]; B.blob([(x * (1 + r.uniform(-.08, .08)), y, z * flat * 1.3 + r.uniform(-3, 3), q * r.uniform(.88, 1.1)) for x, y, z, q in b], B.mat(col, .95, glow=glow, soft=0), res=3.4, stiff=2)
def house(wall='#fbeccb', roof='#d9583c', snow=False, lit=0., wood=False, wide=1., door='#8a5430'):
    """A cottage of 100: gable to the front, a chimney, two windows and a door."""
    m = B.mat(wall, .85, bump=.15) if not wood else B.mat(wall, .75, stripes=(B.darker(wall, .28), .085, 'Z')); w = 44 * wide; win = B.mat('#ffd875' if lit else '#8fcbe6', .3, glow=lit, coat=.3); fr = B.mat('#fffaf0', .7); f = -36
    B.flat([(-w, -4), (-w, 42), (0, 80), (w, 42), (w, -4)], 72, m, bevel=2.); a = math.atan2(38, w); L = math.hypot(38, w) + 17
    for k in (-1, 1): B.box(k * (w / 2 + 4), 0, 63.4, L, 90, 7, B.mat('#8a5a38' if snow else roof, .7, bump=.2), 2.4, rot=(0, k * a, 0))
    if snow:
        for k in (-1, 1): B.box(k * (w / 2 + 3), 0, 69.5, L - 2, 86, 10, B.mat('#f3f8fd', .9), 4.6, rot=(0, k * a, 0))
        B.cyl(0, 0, 87, 7.5, 86, B.mat('#f3f8fd', .9), rot=(PI / 2, 0, 0), bevel=5)
    else: B.cyl(0, 0, 84, 5, 91, B.mat(B.darker(roof, .15), .7), rot=(PI / 2, 0, 0), bevel=2)
    B.box(w * .55, 14, 82, 13, 13, 30, B.mat('#c98a68', .8), 2); B.box(w * .55, 14, 97, 17, 17, 5, B.mat('#f3f8fd' if snow else '#a86a4c', .8), 2)
    B.box(0, f - 1, 15, 19, 4, 34, fr, 2); B.box(0, f - 2.4, 14, 14, 4, 31, B.mat(door, .6), 2)
    for k in (-1, 1): B.box(k * w * .62, f - 1, 27, 19, 4, 19, fr, 2); B.box(k * w * .62, f - 2.6, 27, 13, 4, 13, win, 1.4)
    B.cyl(0, f - 1, 54, 8.6, 4, fr, rot=(PI / 2, 0, 0)); B.cyl(0, f - 2.4, 54, 6, 4, win, rot=(PI / 2, 0, 0))
def church(wall='#fdf4e2', roof='#c8583f', snow=False, lit=0.):
    """A church, its tower 100 high."""
    m = B.mat(wall, .85); R = B.mat('#f3f8fd' if snow else roof, .7); win = B.mat('#ffd875' if lit else '#7ab6d8', .3, glow=lit); B.flat([(-6, -3), (-6, 26), (14, 44), (34, 26), (34, -3)], 60, m, bevel=1.4)
    for k in (-1, 1): B.box(14 + k * 11, 0, 37, 30, 66, 4.6, R, 2, rot=(0, k * .733, 0))
    B.box(-16, -16, 28, 22, 22, 60, m, 1.6); B.lathe([(17, 0), (10, 13), (4, 30), (.5, 44)], R, -16, -16, 57, n=4, curve=False, smooth=False, rot=(0, 0, PI / 4)); B.box(-16, -28, 47, 7, 3, 12, win, 1.4); B.box(-16, -28, 10, 9, 3, 20, B.mat('#8a5430', .6), 2); B.box(14, -31, 14, 8, 3, 15, win, 1.4); B.ball(-16, -16, 102, 2.4, B.mat('#f2c23a', .3, metal=.5))
def bush(leaf='#4f9a45', dots=None): S.bush(0, 0, 100, leaf, dots)
def pix(X, Y, z=0.):
    """Where points of the ground are seen: (px, py)."""
    a = V['a']
    if V['f'] is None: return X, V['h'] - Y * math.sin(a) - z * math.cos(a)
    d = Y * V['fw'][1] + (z - V['C'][2]) * V['fw'][2]; u = Y * V['up'][1] + (z - V['C'][2]) * V['up'][2]; return V['w'] / 2 + (X - V['C'][0]) / d * V['f'], V['h'] / 2 - u / d * V['f']
def tower(x, y, z, w, h, wall, roof, win, top=.62, rings=True):
    """A round tower with a pointed roof; x, y, z: the middle of its foot."""
    B.cyl(x, y, z + h / 2, w / 2, h, wall, r2=w * .47, bevel=1); B.cyl(x, y, z + h + w * .06, w * .58, w * .2, wall, bevel=w * .03)
    for i in range(8): a = i * PI / 4 + .2; B.box(x + math.cos(a) * w * .5, y + math.sin(a) * w * .5, z + h + w * .24, w * .2, w * .14, w * .22, wall, w * .04, rot=(0, 0, a + PI / 2))
    r = w * top; B.lathe([(r, 0), (r * .92, w * .1), (r * .46, w * .62), (r * .12, w * 1.05), (.2, w * 1.2)], roof, x, y, z + h + w * .24); B.ball(x, y, z + h + w * 1.48, w * .06, B.mat('#f6c945', .3, metal=.5, coat=.4))
    if win:
        for q in ((.72, .3) if h > w * 1.8 else (.6,)): B.box(x, y - w * .47, z + h * q, w * .24, w * .1, w * .4, win, w * .1)
def castle(wall='#efe6fb', roof='#a07ad0', lit='#ffe08a', glow=.7, cloudy='#ffffff', cglow=.12):
    """A small castle on a cloud: 120 wide, 96 high, its foot on z = 0."""
    w, r, l = B.mat(wall, .75, bump=.12), B.mat(roof, .5, coat=.35), B.mat(lit, .4, glow=glow); B.box(0, 0, 14, 82, 22, 32, w, 1.6); [B.box(-36 + i * 9, -10, 31.5, 5, 4, 5, w, 1) for i in range(9)]
    for x, y, b, h in ((-37, -4, 16, 44), (37, -4, 16, 50), (-15, 8, 18, 64), (15, 10, 19, 72)): tower(x, y, 0, b, h, w, r, l)
    B.flat([(-9, -2), (-9, 13)] + [(math.cos(PI - PI * k / 8) * 9, 13 + math.sin(PI * k / 8) * 9) for k in range(1, 8)] + [(9, 13), (9, -2)], 3, l, y=-12, bevel=1)
    B.blob([(-60, 2, -8, 15), (-40, -10, -6, 19), (-14, -18, -9, 21), (14, -18, -8, 22), (42, -10, -7, 19), (62, 2, -8, 14), (0, 0, -14, 24), (-30, 0, -14, 20), (30, 0, -14, 20)], B.mat(cloudy, .95, glow=cglow), res=2.4, stiff=2)
