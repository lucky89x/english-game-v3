"""Helpers of the harbour group (fishing, crane, sweet shop, word chest): puffed shapes, soft outlines, water."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, math, random, b3d as B, scene as S
from mathutils import Vector
PI, TAU = math.pi, 2 * math.pi


def round_off(pts, n=3, k=.25):
    """Cuts the corners of a closed line n times: a soft outline."""
    for _ in range(n):
        out = []
        for i, p in enumerate(pts): q = pts[(i + 1) % len(pts)]; out += [(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k), (q[0] + (p[0] - q[0]) * k, q[1] + (p[1] - q[1]) * k)]
        pts = out
    return pts


def even(pts, n=160):
    """The closed line again with n points at the same distance."""
    P = [Vector((a, b, 0)) for a, b in pts]; P.append(P[0].copy()); L = [0]
    for a, b in zip(P, P[1:]): L.append(L[-1] + (b - a).length)
    out, j = [], 0
    for i in range(n):
        s = L[-1] * i / n
        while L[j + 1] < s: j += 1
        q = (s - L[j]) / max(1e-6, L[j + 1] - L[j]); v = P[j].lerp(P[j + 1], q); out.append((v.x, v.y))
    return out


def puff(pts, depth, m, y=0, mid=(0, 0), flat=.0, power=2., rings=18, x=0, z=0, rot=(0, 0, 0), back=1., crease=0):
    """A pillow with the outline pts [(x, z), …] seen from mid: thick in the middle, round at the edge. depth: half its thickness. flat 0-0.8: a flat top.
    power: 2 is round like a ball, more is fuller. back: how thick the far side is. crease: a soft valley round the middle."""
    pts = even(pts); n = len(pts); vs, fs = [], []
    for side in (-1, 1):
        base = len(vs); vs.append((mid[0], side * depth * (1 if side < 0 else back), mid[1]))
        for r in range(1, rings + 1):
            t = math.sin(PI / 2 * r / rings); q = max(0, (t - flat) / (1 - flat)); h = (1 - q ** power) ** (1 / power) - crease * math.exp(-((t - .5) / .12) ** 2)
            for a, b in pts: vs.append((mid[0] + (a - mid[0]) * t, side * depth * h * (1 if side < 0 else back), mid[1] + (b - mid[1]) * t))
        for k in range(n): q = (k + 1) % n; fs.append((base, base + 1 + k, base + 1 + q) if side < 0 else (base, base + 1 + q, base + 1 + k))
        for r in range(rings - 1):
            for k in range(n):
                q = (k + 1) % n; a, b, c, d = base + 1 + r * n + k, base + 1 + r * n + q, base + 1 + (r + 1) * n + q, base + 1 + (r + 1) * n + k; fs.append((a, d, c, b) if side < 0 else (a, b, c, d))
    me = bpy.data.meshes.new('p'); me.from_pydata(vs, [], fs); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.01); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.update()
    o = B._add(me, m); o.location = (x, y, z); o.rotation_euler = rot; return o


def star_pts(r, dip=.5, n=5, turn=0): return [(math.sin(PI * i / n + turn) * r * (dip if i % 2 else 1), math.cos(PI * i / n + turn) * r * (dip if i % 2 else 1)) for i in range(2 * n)]
def heart_pts(r): return [(16 * math.sin(a) ** 3 * r / 16, (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)) * r / 16) for a in [TAU * i / 80 for i in range(80)]]
def drop_pts(r): return [(math.sin(a) * r * (1 - .0 * math.cos(a)) * (math.sin(a / 2) ** 1.5), -math.cos(a + PI) * -r * 1.12) for a in [TAU * i / 90 for i in range(1, 90)]]


# ---------------------------------------------------------------- bodies painted point by point (stripes, spots, a pale belly)
def painted(rough=.3, coat=.7, soft=.08):
    key = ('painted', rough, coat, soft)
    if key in B._mats: return B._mats[key]
    m = B.mat('#fefefe', rough=rough, coat=coat, soft=soft + 1e-5); nt = m.node_tree; a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'Col'; nt.links.new(a.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color']); B._mats[key] = m; return m


def smooth(a, b, v): v = max(0, min(1, (v - a) / (b - a))) if a != b else float(v > a); return v * v * (3 - 2 * v)


def paint(o, fn):
    """fn(x, y, z) in the numbers of the shape -> '#rrggbb'."""
    me = o.data; at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for v, d in zip(me.vertices, at.data): d.color = B.lin(fn(*v.co))
    return o


def loft(st, fn, m=None, nx=170, na=88, full=2.):
    """A body along x: stations (x, middle z, half height, half depth), rounded at the ends; fn paints it."""
    def cat(i, t, k):
        p = [st[max(0, min(len(st) - 1, i + d))][k] for d in (-1, 0, 1, 2)]; return .5 * (2 * p[1] + (p[2] - p[0]) * t + (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3]) * t * t + (3 * p[1] - p[0] - 3 * p[2] + p[3]) * t ** 3)
    vs, fs = [], []
    for i in range(nx):
        u = i / (nx - 1) * (len(st) - 1); j = min(len(st) - 2, int(u)); t = u - j; x, zc, rz, ry = [cat(j, t, k) for k in range(4)]; rz, ry = max(.05, rz), max(.05, ry)
        for k in range(na): a = TAU * k / na; c, s = math.cos(a), math.sin(a); vs.append((x, -abs(c) ** (2 / full) * ry * (1 if c > 0 else -1), zc + abs(s) ** (2 / full) * rz * (1 if s > 0 else -1)))
    for i in range(nx - 1):
        for k in range(na): q = (k + 1) % na; fs.append((i * na + k, i * na + q, (i + 1) * na + q, (i + 1) * na + k))
    fs += [tuple(range(na))[::-1], tuple((nx - 1) * na + k for k in range(na))]; me = bpy.data.meshes.new('f'); me.from_pydata(vs, [], fs); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = B._add(me, m or painted()); return paint(o, fn)


def fin(pts, col, mid, ribs=5, y=0, thick=2.4, tip=None, soft=2):
    """A thin fin that opens from mid; its ribs run to the edge. col fades to tip."""
    tip = tip or B.lighter(col, .22); P = round_off(pts, soft, .2); far = max(math.hypot(a - mid[0], b - mid[1]) for a, b in P); o = puff(P, thick, painted(.45, .3, .15), y=y, mid=mid, flat=.5, rings=14)
    paint(o, lambda x, yy, z: B.mix(col, tip, smooth(.25, 1, math.hypot(x - mid[0], z - mid[1]) / far))); E = even(P, 200); E.sort(key=lambda p: math.atan2(p[1] - mid[1], p[0] - mid[0])); dark = B.mat(B.darker(col, .22), .5)
    far_pts = [p for p in E if math.hypot(p[0] - mid[0], p[1] - mid[1]) > far * .45]
    for i in range(ribs):
        if not far_pts: break
        p = far_pts[int((i + .5) / ribs * len(far_pts))]; q = lambda k: (mid[0] + (p[0] - mid[0]) * k, y - thick * (1.08 - .45 * max(0, k - .5)), mid[1] + (p[1] - mid[1]) * k); B.tube([q(.22), q(.5), q(.8)], .75, dark, r2=.35)
    return o


def eye(x, y, z, r, white='#ffffff', look=(.22, -.05), iris='#5a3a1c', lid=None):
    """A big friendly eye that looks at the child."""
    B.ball(x, y, z, r, B.mat(white, .15, coat=1), sy=.62); a, b = x + r * look[0], z + r * look[1]; B.ball(a, y - r * .36, b, r * .66, B.mat(iris, .2, coat=1), sy=.45); B.ball(a, y - r * .5, b, r * .46, B.mat('#120c0a', .1, coat=1), sy=.4)
    B.ball(a + r * .2, y - r * .68, b + r * .26, r * .17, B.mat('#ffffff', .3, glow=1.2)); B.ball(a - r * .2, y - r * .66, b - r * .22, r * .08, B.mat('#ffffff', .3, glow=1.))
    if lid: B.ring(x, y, z, r * .98, r * .13, B.mat(lid, .4), rot=(PI / 2, 0, 0))


# ---------------------------------------------------------------- a whole picture with a painted background and a painted finish
def place(name, fn, w=560, h=560, pitch=14, back=None, after=None, sun=2.7, sky=.55, col='#fff0d2', world='#eaf2ff', dirn=(.62, .72, -1), px=2., quality=84, soft=.16):
    """Like S.scene, but back(w, h) paints what is far away and after(image) puts mist, rays or water over the finished picture (both work with PIL, 2 pixels a unit)."""
    from PIL import Image
    B.reset(); S.T.update(pitch=pitch, w=w, h=h, sky=None, sun=1.); fn()
    for i, o in enumerate([o for o in bpy.context.scene.objects if o.type == 'META']): o.name = 'meta%sx' % ''.join(chr(97 + int(q)) for q in str(i))      # each cloud and tree by itself, otherwise they share one colour
    sc = bpy.context.scene; r = sc.render; a = math.radians(pitch)
    W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; g = W.node_tree.nodes['Background']; g.inputs[0].default_value = B.lin(world); g.inputs[1].default_value = sky
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = sun; l.angle = soft; l.color = B.lin(col)[:3]; o = bpy.data.objects.new('sun', l); o.rotation_euler = Vector(dirn).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
    r.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = int(os.environ.get('SAMPLES', '36')); c.use_denoising = True; c.max_bounces = 5; c.use_adaptive_sampling = True; c.adaptive_threshold = .05
    px = float(os.environ.get('PX', px)); r.resolution_x, r.resolution_y = round(w * px), round(h * px); r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('THREADS', '2'))
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = max(w, h); cam.clip_end = 20000; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    d = Vector((0, -math.cos(a), math.sin(a))); u = Vector((0, math.sin(a), math.cos(a))); co.location = Vector((w / 2, 0, 0)) + u * (h / 2) + d * 6000; co.rotation_euler = (PI / 2 - a, 0, 0)
    dst = os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/ui/boards/scenes'); os.makedirs(dst, exist_ok=True); tmp = os.path.join(os.environ.get('TMPDIR', '/tmp'), name + '_%d.png' % os.getpid()); r.filepath = tmp; bpy.ops.render.render(write_still=True)
    im = Image.open(tmp).convert('RGBA'); os.remove(tmp)
    if back: im = Image.alpha_composite(back(w, h).resize(im.size, Image.LANCZOS), im)
    if after: im = after(im)
    f = os.path.join(dst, name + '.webp'); im.convert('RGB').save(f, quality=quality, method=6); print(name, im.size, os.path.getsize(f) // 1024, 'KB', flush=True); return f


def rgb(c): return tuple(int(c.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))
def grad(w, h, stops):
    """A picture that goes from colour to colour: stops [(y in units from the top, colour), …]."""
    from PIL import Image
    im = Image.new('RGBA', (1, round(h * 2)))
    for i in range(im.height):
        y = i / 2; k = next((j for j in range(len(stops) - 1) if stops[j + 1][0] >= y), len(stops) - 2); (a, A), (b, C) = stops[k], stops[k + 1]; q = max(0, min(1, (y - a) / max(1e-6, b - a))); im.putpixel((0, i), tuple(round(p + (s - p) * q) for p, s in zip(rgb(A), rgb(C))) + (255,))
    return im.resize((round(w * 2), im.height))


def glow(im, shapes, blur):
    """Light laid over a picture: shapes [(kind 'poly' | 'oval', numbers in units, '#rrggbb', strength 0-1), …], blurred."""
    from PIL import Image, ImageDraw, ImageFilter, ImageChops
    k = im.width / 560 if im.width / 560 < 3 else 2; k = im.info.get('k', k); L = Image.new('RGB', im.size); d = ImageDraw.Draw(L)
    for kind, pts, col, a in shapes: c = tuple(round(v * a) for v in rgb(col)); d.polygon([(x * k, y * k) for x, y in pts], c) if kind == 'poly' else d.ellipse([v * k for v in pts], c)
    L = L.filter(ImageFilter.GaussianBlur(blur * k)); al = im.getchannel('A'); out = ImageChops.screen(im.convert('RGB'), L).convert('RGBA'); out.putalpha(al); return out


def dome(x, y, z, w, d, h, m):
    """Half a ball that lies on something: a hill on the water."""
    o = B.lathe([(math.cos(a), math.sin(a)) for a in [i * PI / 2 / 16 for i in range(17)]], m, x, y, z); o.scale = (w, d, h); return o


def at_line(line, y):
    """The height z of a thing y away that shall be seen on the line `line`."""
    a = math.radians(S.T['pitch']); return (line - y * math.sin(a)) / math.cos(a)
