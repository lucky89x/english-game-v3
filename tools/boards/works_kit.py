"""Helpers of the group "works" (robot factory, building site, clock workshop): one render of a place that is then finished in several ways (day, rain, night) with PIL."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, math, random, b3d as B, scene as S, harbour_kit as H
from mathutils import Vector
PI, TAU = math.pi, 2 * math.pi
rgb = H.rgb


def boxes(list_, m, r=0., seg=2):
    """Many boxes [(x, y, z, w, d, h), …] as one object: windows, bricks, planks."""
    bm = bmesh.new()
    for x, y, z, w, d, h in list_:
        g = bmesh.ops.create_cube(bm, size=1)['verts']; bmesh.ops.scale(bm, vec=(w, d, h), verts=g); bmesh.ops.translate(bm, vec=(x, y, z), verts=g)
    me = bpy.data.meshes.new('bx'); bm.to_mesh(me); bm.free(); o = B._add(me, m); return B._bevel(o, r, seg)


def slab(x, y, z, w, d, h, m):
    """A big flat wall or floor: its faces stay flat, so two of them side by side look like one."""
    o = B.box(x, y, z, w, d, h, m, 0)
    for p in o.data.polygons: p.use_smooth = False
    return o


def stone(x, y, w, col='#b9bdc6', seed=0):
    """A small round stone that sits a little in the ground."""
    return B.rough(B.ball(x, y, w * .16, w / 2, B.mat(col, .85, bump=.25), sx=1.05, sy=.8, sz=.68), w * .1, .1, seed, 2)


def z_at(line, y): return H.at_line(line, y)


def lamp(x, y, z, power, col='#ffd9a0', size=20):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = power; l.color = B.lin(col)[:3]; l.shadow_soft_size = size; o = bpy.data.objects.new('p', l); o.location = (x, y, z); bpy.context.scene.collection.objects.link(o)


def shot(name, fn, w=560, h=560, pitch=14, sun=2.7, sky=.55, col='#fff0d2', world='#eaf2ff', dirn=(.62, .72, -1), px=2., soft=.16, bounces=5):
    """Renders what fn builds, without a background: a PIL picture (RGBA, px pixels a unit)."""
    from PIL import Image
    B.reset(); S.T.update(pitch=pitch, w=w, h=h, sky=None, sun=1.); fn()
    for i, o in enumerate([o for o in bpy.context.scene.objects if o.type == 'META']): o.name = 'meta%sx' % ''.join(chr(97 + int(q)) for q in str(i))      # each cloud and tree by itself
    sc = bpy.context.scene; r = sc.render; a = math.radians(pitch)
    W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; g = W.node_tree.nodes['Background']; g.inputs[0].default_value = B.lin(world); g.inputs[1].default_value = sky
    if sun: l = bpy.data.lights.new('sun', 'SUN'); l.energy = sun; l.angle = soft; l.color = B.lin(col)[:3]; o = bpy.data.objects.new('sun', l); o.rotation_euler = Vector(dirn).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
    r.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = int(os.environ.get('SAMPLES', '40')); c.use_denoising = True; c.max_bounces = bounces; c.use_adaptive_sampling = True; c.adaptive_threshold = .04
    px = float(os.environ.get('PX', px)); r.resolution_x, r.resolution_y = round(w * px), round(h * px); r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('THREADS', '2'))
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = max(w, h); cam.clip_end = 20000; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    d = Vector((0, -math.cos(a), math.sin(a))); u = Vector((0, math.sin(a), math.cos(a))); co.location = Vector((w / 2, 0, 0)) + u * (h / 2) + d * 6000; co.rotation_euler = (PI / 2 - a, 0, 0)
    tmp = os.path.join(os.environ.get('TMPDIR', '/tmp'), name + '_%d.png' % os.getpid()); r.filepath = tmp; bpy.ops.render.render(write_still=True); im = Image.open(tmp).convert('RGBA'); im.load(); os.remove(tmp); return im


def save(name, im, alpha=False, quality=84):
    dst = os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/ui/boards/scenes'); os.makedirs(dst, exist_ok=True); f = os.path.join(dst, name + '.webp')
    (im if alpha else im.convert('RGB')).save(f, quality=quality, method=6, alpha_quality=90); print(name, im.size, os.path.getsize(f) // 1024, 'KB', flush=True)


def over(back, im):
    from PIL import Image
    return Image.alpha_composite(back.convert('RGBA').resize(im.size, Image.LANCZOS), im)


def disc(im, x, y, r, col, glow=0, gcol=None, a=1.):
    """A soft round light (sun, moon) in units; glow: how far it shines."""
    import numpy as np
    from PIL import Image, ImageDraw
    k = im.info.get('k', 2)
    if glow:      # as bright as the disc at its edge, then softly down to nothing
        yy, xx = np.mgrid[0:im.height, 0:im.width]; v = np.clip(1 - (np.hypot(xx / k - x, yy / k - y) - r) / (glow * 1.6), 0, 1) ** 2.6 * .62 * a; A = np.asarray(im.convert('RGBA'), float).copy(); A[..., :3] = A[..., :3] * (1 - v[..., None]) + np.array(rgb(gcol or col)) * v[..., None]; im = Image.fromarray(A.round().astype('uint8'), 'RGBA')
    s = 4; D = Image.new('L', (round(2 * r * k) * s, round(2 * r * k) * s), 0); ImageDraw.Draw(D).ellipse([2, 2, D.width - 2, D.height - 2], fill=round(255 * a)); D = D.resize((D.width // s, D.height // s), Image.LANCZOS)
    out = im.copy(); out.paste(Image.new('RGBA', D.size, rgb(col) + (255,)), (round((x - r) * k), round((y - r) * k)), D); out.info['k'] = k; return out


def sky(w, h, stops, stars=0, seed=3, far=None):
    """The sky as a picture: colours from top to bottom [(y, colour)…], stars above far."""
    from PIL import ImageDraw
    im = H.grad(w, h, stops); im.info['k'] = 2
    if stars:
        d = ImageDraw.Draw(im); q = random.Random(seed)
        for _ in range(stars): x, y, r = q.random() * w * 2, q.random() ** 1.3 * (far or h * .7) * 2, .8 + q.random() * 1.5; d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 248, 220, 255))
    return im


def grade(im, col=None, k=0., sat=1., light=1., gain=None):
    """Another weather for a finished picture: mixed with a colour (k), less colour (sat), darker (light), each channel by itself (gain)."""
    import numpy as np
    from PIL import Image
    A = np.asarray(im.convert('RGBA'), float).copy(); C = A[..., :3]; g = C @ np.array([.3, .59, .11]); C = g[..., None] + (C - g[..., None]) * sat; C = C * light
    if gain: C = C * np.array(gain)
    if col: C = C * (1 - k) + np.array(rgb(col)) * k
    A[..., :3] = np.clip(C, 0, 255); o = Image.fromarray(A.round().astype('uint8'), 'RGBA'); o.info.update(im.info); return o


def wrap(im, n):
    """Makes the left and the right edge of a strip fit on each other: the last n pixels are mixed into the first ones and cut off."""
    import numpy as np
    from PIL import Image
    A = np.asarray(im, float); w = A.shape[1] - n; k = np.linspace(0, 1, n)[None, :, None]; k = k * k * (3 - 2 * k); O = A[:, :w].copy(); O[:, :n] = A[:, :n] * k + A[:, w:] * (1 - k); return Image.fromarray(O.round().astype('uint8'), im.mode)


def cloud(x, z, s=1., far=3000, col='#ffffff', glow=.2):
    a = math.radians(S.T['pitch']); zz = (z - far * math.sin(a)) / math.cos(a); m = B.mat(col, .9, glow=glow)
    return B.blob([(x - 26 * s, far, zz + 3 * s, 11 * s), (x - 9 * s, far, zz + 9 * s, 16 * s), (x + 11 * s, far, zz + 8 * s, 15 * s), (x + 28 * s, far, zz + 2 * s, 10 * s), (x, far, zz, 14 * s)], m, res=2.2 * s + .4, stiff=2)


def house(x, line, w, h, col='#f3dcb4', roof='#cf5a40', lit=False, d=None, seed=0, y=None, pane=None):
    """A small village house with a saddle roof; its foot on the line."""
    y = S.y_of(line) if y is None else y; z0 = z_at(line, y); d = d or w * .8; W = B.mat(col, .85, bump=.15, bump_size=12); R = B.mat(roof, .6, coat=.15); T = B.mat('#fff6e4', .7); G = B.mat(pane or ('#ffd66a' if lit else '#8fd0ea'), .3, coat=.6, glow=1.6 if lit else 0); D = B.mat('#7a4a28', .7); H0 = h * .56
    B.box(x, y, z0 + H0 / 2, w, d, H0, W, 1.4); f = y - d / 2; B.flat([(-w / 2, 0), (w / 2, 0), (0, h * .42)], d - 1, W, y=y, bevel=.4, x=x, z=z0 + H0 - .4)
    for k in (-1, 1): o = B.box(x + k * w * .285, y - 1, z0 + H0 + h * .205, math.hypot(w * .62, h * .43) + 1, d + 7, 3.4, R, 1.3, rot=(0, k * math.atan2(h * .43, w * .57), 0))
    boxes([(x + k * w * .27, f - .6, z0 + H0 * .56, w * .23, 1.6, w * .25) for k in (-1, 1)], T, .4); boxes([(x + k * w * .27, f - 1.4, z0 + H0 * .56, w * .16, 1.4, w * .18) for k in (-1, 1)], G, .2); boxes([(x + k * w * .27, f - 2, z0 + H0 * .56, 1, 1.2, w * .18) for k in (-1, 1)], T); B.box(x, f - 1, z0 + H0 * .33, w * .2, 2.4, H0 * .66, D, 1.2); B.ball(x + w * .06, f - 2.6, z0 + H0 * .3, .9, B.mat('#ffd84a', .3)); B.cyl(x, f - .4, z0 + H0 + h * .13, w * .09, 2, T, rot=(PI / 2, 0, 0), bevel=.4); B.cyl(x, f - 1.2, z0 + H0 + h * .13, w * .06, 2, G, rot=(PI / 2, 0, 0), bevel=.3)
    B.box(x + w * .28, y + d * .1, z0 + h * .94, w * .13, w * .13, h * .3, B.mat('#c9704e', .8), .8); B.box(x + w * .28, y + d * .1, z0 + h * 1.1, w * .18, w * .18, h * .05, T, .6)
