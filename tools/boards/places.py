"""The places of the mini games (turn 150): each one a small round island, like the pieces of a board game. See README.md and b3d.py.
  python tools/boards/places.py <folder> [name,...]
Screen height of a point: z * cos(pitch) + y * sin(pitch). Every island hangs at a chosen screen height (sc), so the pictures sit where the flat ones sat."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import b3d as B
from mathutils import Vector, noise
from math import pi, sin, cos, radians as rad

GRASS, GRASS2, SOIL, SOIL2 = '#66ac3a', '#86c64a', '#c08450', '#94592f'
SAND, WATER, WATER2, FOAM = '#e6bf74', '#1f8fd4', '#4cb8ea', '#e8f8ff'
_n = [0]
_lin = {}


def L(h):
    if h not in _lin: _lin[h] = B.lin(h)
    return _lin[h]


def step(a, b, x): t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def blend(a, b, k): return [p + (q - p) * k for p, q in zip(L(a) if isinstance(a, str) else a, L(b) if isinstance(b, str) else b)]
def nz(x, y, z=0., s=.1): return noise.noise(Vector((x * s, y * s, z * s + 7.3)))
def up(sc, p, y=0.): return (sc - y * sin(rad(p))) / cos(rad(p))      # the z that is seen at the screen height sc


def painted(rough=.72, gloss=.12, bump=0., size=6., name='painted', metal=0., coat=1.):
    """A material that takes its colour from the points of the mesh ('Col'); alpha of the colour: 0 dull, 1 wet and shiny."""
    key = (name, rough, gloss, bump, size, metal, coat)
    if key in B._mats: return B._mats[key]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'Col'; b.inputs['Metallic'].default_value = metal
    nt.links.new(a.outputs['Color'], b.inputs['Base Color']); r = nt.nodes.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = rough; r.inputs['To Max'].default_value = gloss; nt.links.new(a.outputs['Alpha'], r.inputs['Value']); nt.links.new(r.outputs[0], b.inputs['Roughness'])
    if coat: nt.links.new(a.outputs['Alpha'], b.inputs['Coat Weight'])
    else: b.inputs['Specular IOR Level'].default_value = .1          # water and grass: a mirror would show only the white lamps
    b.inputs['Coat Roughness'].default_value = .1
    if bump:
        co = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = size * .04; n.inputs['Detail'].default_value = 3; nt.links.new(co.outputs['Object'], n.inputs['Vector'])
        k = nt.nodes.new('ShaderNodeBump'); k.inputs['Distance'].default_value = 1.5; nt.links.new(n.outputs['Fac'], k.inputs['Height']); q = nt.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = -bump; q.inputs[2].default_value = bump; nt.links.new(a.outputs['Alpha'], q.inputs[0]); nt.links.new(q.outputs[0], k.inputs['Strength']); nt.links.new(k.outputs[0], b.inputs['Normal'])
    B._mats[key] = m; return m


def mesh(vs, fs, cols, m, smooth=True, loc=(0, 0, 0)):
    me = bpy.data.meshes.new('p'); me.from_pydata(vs, [], fs); me.update()
    a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(cols): a.data[i].color = c
    o = B._add(me, m, smooth); o.location = loc; return o


def grass(x, y, base=GRASS, light=GRASS2, seed=0):
    return blend(base, light, step(-.25, .35, nz(x, y, seed, .07) + .4 * nz(x, y, seed + 5, .25)))[:3] + [0]


def land(rx, ry, top, h=None, col=None, cy=0., depth=7.5, soil=SOIL, soil2=SOIL2, lip=3.2, seed=0, N=74, M=300, m=None, wob=.02):
    """The island: a disc rx x ry with its flat top at z = top; h(x, y): hills and river beds; col(x, y): [r, g, b, wet]; the top hangs over the soil in soft drops."""
    h = h or (lambda x, y: 0); col = col or (lambda x, y: grass(x, y, seed=seed)); vs, cs, fs = [], [], []
    def rim(a): return 1 + wob * sin(3 * a + 1 + seed) + wob * .7 * sin(5 * a + 2.1 * seed)
    def at(a, k, out=0): r = rim(a) * k; return cos(a) * (rx * r + out), sin(a) * (ry * r + out)
    rings = [('t', (i / N) ** .85) for i in range(1, N + 1)] + [('s', d) for d in [.35, .9, 1.6, 2.4, 3.1, 3.7, 4.3, 5., 5.8, 6.8, 8., depth + 1.2]]
    x0, y0 = 0, 0; vs.append((x0, y0 + cy, h(x0, y0))); cs.append(col(x0, y0))
    for kind, q in rings:
        for j in range(M):
            a = 2 * pi * j / M
            if kind == 't': x, y = at(a, q); vs.append((x, y + cy, h(x, y))); cs.append(col(x, y)); continue
            ex, ey = at(a, 1); c = col(ex, ey); wet = c[3] > .5; w = depth * .95 if wet else lip + 1.1 * sin(a * 17 + seed) * sin(a * 7 + 1) + .5 * sin(a * 29)
            if q < w: o = 1.5 * math.sqrt(max(0, 1 - (1 - min(1, q / 1.6)) ** 2)) * (1 if not wet else .7); cc = blend(c, [v * .82 for v in c[:3]] + [c[3]], step(0, w, q))
            else: k = (q - w) / max(.1, depth + 1.2 - w); o = -.6 - 5.5 * k ** 3 + .5 * nz(ex, ey, q * 3, .3); cc = blend(soil, soil2, step(-.2, .4, sin(q * 1.5 + nz(ex, ey, 0, .1) * 3) * .5 + k - .4))[:3] + [0]
            x, y = at(a, 1, o); vs.append((x, y + cy, h(ex, ey) - q)); cs.append(cc)
    for j in range(M): fs.append((0, 1 + j, 1 + (j + 1) % M))
    for i in range(len(rings) - 1):
        for j in range(M): k = (j + 1) % M; a, b = 1 + i * M, 1 + (i + 1) * M; fs.append((a + j, b + j, b + k, a + k))
    e = 1 + (len(rings) - 1) * M; fs.append([e + j for j in range(M)][::-1])
    return mesh(vs, fs, cs, m or painted(bump=.35, size=9, gloss=.4, coat=0), loc=(0, 0, top))


def melted(balls, res=1.1, stiff=1.6):
    """Balls melted together, as a plain mesh (its own family: other melted things stay apart)."""
    _n[0] += 1; name = 'q' + ''.join(chr(97 + (_n[0] // 26 ** i) % 26) for i in range(3)); mb = bpy.data.metaballs.new(name); mb.resolution = mb.render_resolution = res; mb.threshold = .12
    for x, y, z, r in balls: e = mb.elements.new(); e.co = (x, y, z); e.radius = r * 1.32; e.stiffness = stiff
    o = bpy.data.objects.new(name, mb); bpy.context.scene.collection.objects.link(o); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); return me


def leaves(balls, lo='#3f8f38', hi='#7cc84c', fluff=.55, size=.42, res=None, dots=None):
    """A crown or a bush: melted balls with a leafy skin, dark below and light above."""
    big = max(b[3] for b in balls); me = melted(balls, res or max(.55, big * .09)); zs = [v.co.z for v in me.vertices]; a, b = min(zs), max(zs); me.materials.clear(); at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ns = [v.normal.copy() for v in me.vertices]
    for i, v in enumerate(me.vertices):
        k = noise.cell(v.co * 1) * 0 + noise.voronoi(v.co * size)[0][0]; v.co += ns[i] * (.5 - k) * 2 * fluff; q = (v.co.z - a) / (b - a); at.data[i].color = blend(lo, hi, max(0, min(1, q * .9 + (.42 - k) * .7 + ns[i].z * .16)))[:3] + [.12]
    o = B._add(me, painted(.62, .3)); return o


def tree(x, y, z, s=1., lo='#3a8a3a', hi='#7ccb4e', seed=1):
    """A round tree about 30 * s high."""
    r = random.Random(seed); B.tube([(x, y, z - 1), (x + .3 * s, y, z + 5 * s), (x, y, z + 13 * s)], [2.9 * s, 1.9 * s, 1.7 * s], B.mat('#8a5630', .7, second='#74431f'))
    c = [(0, 0, 21, 8.6), (-6.6, -1, 17, 6), (6.6, -1, 17.4, 6), (-3, -4, 16, 5.5), (3.4, -4.4, 20, 5.6), (0, 3, 25.4, 5.6), (-4.4, 1, 24, 5)]
    leaves([(x + (a + r.uniform(-1, 1)) * s, y + b * s, z + d * s, q * s) for a, b, d, q in c], lo, hi)


def bush(x, y, z, s=1., lo='#3f9040', hi='#86cc54'):
    leaves([(x, y, z + 3 * s, 4.6 * s), (x - 4.6 * s, y - .5, z + 2 * s, 3.4 * s), (x + 4.4 * s, y - .5, z + 2.2 * s, 3.6 * s)], lo, hi)


def pine(x, y, z, s=1., lo='#1f6a4a', hi='#4bb072', tiers=4, snow=False, seed=0):
    """A fir about 40 * s high: skirts of leaves with a wavy hem."""
    B.cyl(x, y, z + 3 * s, 2.3 * s, 8 * s, B.mat('#8a5630', .7), 1.9 * s, .4); vs, fs, cs, n, w = [], [], [], 90, 10
    for t in range(tiers):
        q = t / (tiers - 1); R = (13 - 7.4 * q) * s; z0 = z + (6 + 8.6 * t * (1 - .06 * t)) * s; H = (14 - 2.4 * q) * s; P = [(0, 0.0), (.72, .03), (.97, -.02), (1., .06), (.86, .18), (.62, .4), (.36, .66), (.13, .92), (0, 1.)]; b0 = len(vs)
        for i, (a, b) in enumerate(P):
            for j in range(n):
                g = 2 * pi * j / n; f = abs(sin(g * w / 2 + t * .8 + seed)); e = step(.3, 1, a); rr = R * a * (1 + e * .16 * (f - .5)); vs.append((x + cos(g) * rr, y + sin(g) * rr, z0 + b * H - e * (1 - f) * -1.2 * s + e * -1.6 * s * f))
                c = blend(lo, hi, max(0, min(1, (b * .9 if i > 2 else 0) + .2 * f + .1 * q))); cs.append(blend(c, '#ffffff', step(.4, .6, b)) [:3] + [.1] if snow else c[:3] + [.1])
        for i in range(len(P) - 1):
            for j in range(n): k = (j + 1) % n; fs.append((b0 + i * n + j, b0 + i * n + k, b0 + (i + 1) * n + k, b0 + (i + 1) * n + j))
    return mesh(vs, fs, cs, painted(.6, .3))


def tuft(x, y, z, s=1., c='#5aa838'):
    for a, k in ((-.5, .8), (0, 1.1), (.5, .85)): B.tube([(x, y, z - .4), (x + sin(a) * 1.6 * s, y, z + 2 * k * s), (x + sin(a) * 3.6 * s, y - .4, z + 3.6 * k * s)], [.75 * s, .6 * s, .15 * s], B.mat(c, .6))


def bloom(x, y, z, c='#ff7aa8', s=1.):
    for i in range(5): a = 2 * pi * i / 5; B.ball(x + cos(a) * 1.15 * s, y + sin(a) * 1.15 * s, z + 1.1 * s, .95 * s, B.mat(c, .5), 1, 1, .7)
    B.ball(x, y, z + 1.5 * s, .8 * s, B.mat('#ffd23e', .5))


def stone(x, y, z, r, c='#a9a6b4', seed=1, sz=.72):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r); R = random.Random(seed)
    for v in bm.verts: v.co *= 1 + .22 * noise.noise(v.co / r * 1.3 + Vector((seed * 3.1, 0, 0)))
    bmesh.ops.scale(bm, vec=(1, .9, sz), verts=bm.verts); me = bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free(); o = B._add(me, B.mat(c, .75, bump=.2), False); o.location = (x, y, z); o.rotation_euler = (0, 0, seed); return B._bevel(o, r * .12, 2, rad(10))


def blocks(w, h, y, mats, bh=6., bw=9., seed=1, holes=(), gap=.7, thick=2.4, top=None, z0=0., keep=None):
    """A wall of stones that looks at the child: x -w/2..w/2, z z0..z0+h. holes: (x0, z0, x1, z1). keep(x, z): False leaves a stone out."""
    r = random.Random(seed); n = max(1, round(h / bh)); bh = h / n
    for i in range(n):
        x = -w / 2; first = True
        while x < w / 2 - .5:
            q = bw * r.uniform(.75, 1.3) * (.55 if first and i % 2 else 1); first = False; e = min(w / 2, x + q)
            if w / 2 - e < bw * .4: e = w / 2
            z = z0 + (i + .5) * bh; mx = (x + e) / 2
            if not any(a < e - 1 and c > x + 1 and b < z + bh / 2 - 1 and d > z - bh / 2 + 1 for a, b, c, d in holes) and (keep is None or keep(mx, z)): B.box(mx, y + r.uniform(-.25, .25), z, e - x - gap, thick, bh - gap, r.choice(mats), 1.)
            x = e


def window(x, y, z, w, h, glass='#8fd6f6', frame='#fffaf0', sill=None, arch=False, bars=True, glow=.0, shutters=None):
    g = B.mat(glass, .12, coat=1, glow=glow); f = B.mat(frame, .5)
    if arch:
        P = lambda q: [(-w / 2 - q, -h / 2 - q)] + [(cos(pi - pi * i / 12) * (w / 2 + q), h / 2 - w / 2 + sin(pi * i / 12) * (w / 2 + q)) for i in range(13)] + [(w / 2 + q, -h / 2 - q)]
        B.flat(P(1.4), 2.4, f, y=y, x=x, z=z, bevel=.6); B.flat(P(0), 2.4, g, y=y - .7, x=x, z=z, bevel=.3)
    else: B.box(x, y, z, w + 3, 2.4, h + 3, f, .8); B.box(x, y - .8, z, w, 2.2, h, g, .4)
    if bars: B.box(x, y - 1.7, z, 1.2, 1.4, h, f, .3); B.box(x, y - 1.7, z, w, 1.4, 1.2, f, .3)
    if sill: B.box(x, y - 1.2, z - h / 2 - 2, w + 5, 4.4, 2., B.mat(sill, .6), .7)
    if shutters:
        for k in (-1, 1): B.box(x + k * (w / 2 + 3.6), y - .4, z, 4.2, 2, h + 2.4, B.mat(shutters, .5), .8)


def door(x, y, z, w, h, wood='#9a5c30', frame='#fffaf0', arch=True, knob=1):
    """z: the foot of the door."""
    def P(q): return [(-w / 2 - q, 0), *([(cos(pi - pi * i / 14) * (w / 2 + q), h - w / 2 + sin(pi * i / 14) * (w / 2 + q)) for i in range(15)] if arch else [(-w / 2 - q, h + q), (w / 2 + q, h + q)]), (w / 2 + q, 0)]
    B.flat(P(2), 2.6, B.mat(frame, .55), y=y, x=x, z=z, bevel=.7); B.flat(P(0), 2.6, B.mat(wood, .5, coat=.3), y=y - .9, x=x, z=z, bevel=.4)
    n = max(2, round(w / 4)); d = B.mat(B.darker(wood, .45), .7)
    for i in range(1, n): q = -w / 2 + w * i / n; hh = h - (w / 2 - math.sqrt(max(0, (w / 2) ** 2 - q * q)) if arch else 0) - 1; B.box(x + q, y - 2.1, z + hh / 2, .55, .6, hh, d, .1)
    if knob: B.ball(x + w * .3 * knob, y - 2.9, z + h * .42, 1.15, B.mat('#ffcf4a', .25, metal=.6))


def slope(length, run, rise, mats, over=0., rows=5, tile=7., thick=2.2, seed=1, side=1, round_=False):
    """One side of a roof: the ridge lies along y at (0, 0), it falls to (side * run, -rise); tiles in rows, each row lies on the one below."""
    r = random.Random(seed); a = math.atan2(rise, run); S = math.hypot(run, rise); n = max(2, round(length / tile)); q = length / n; rh = S / rows
    B.box(side * run / 2 - side * sin(a) * -.2, 0, -rise / 2 - 1.2, S, length - 1.5, 2., mats[0], .6, rot=(0, side * a, 0))
    for i in range(rows):
        s = (i + .5) * rh; off = q / 2 if i % 2 else 0
        for j in range(n + (1 if i % 2 else 0)):
            y0, y1 = max(-length / 2, -length / 2 + j * q - off), min(length / 2, -length / 2 + (j + 1) * q - off)
            if y1 - y0 < 1: continue
            up_ = thick * .55; B.box(side * (cos(a) * s + sin(a) * up_), (y0 + y1) / 2, -sin(a) * s + cos(a) * up_, rh * 1.22, y1 - y0 - .7, thick, r.choice(mats), 1.05, rot=(0, side * (a - .13), 0))


def tints(zone, col, **k):
    """Three shades of one tint."""
    m = B.tint(zone, col, **k); out = []
    for g in ('#d2d2d2', '#c2c2c2', '#dedede'): q = m.copy(); q.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = B.lin(g); q['zone'] = zone; q['default'] = col; out.append(q)
    return out[:1] + out


def shades(c, n=4, k=.14): return [B.mat(B.mix(c, '#5a3020' if i % 2 else '#ffffff', k * (i + 1) / n), .62, bump=.15) for i in range(n)] + [B.mat(c, .62, bump=.15)]


def path_to(pts, x, y):
    """The distance from (x, y) to a line of points, and the way along it (0..1)."""
    best, at = 1e9, 0
    for i in range(len(pts) - 1):
        (a, b), (c, d) = pts[i], pts[i + 1]; ux, uy = c - a, d - b; t = max(0, min(1, ((x - a) * ux + (y - b) * uy) / (ux * ux + uy * uy))); q = math.hypot(x - a - ux * t, y - b - uy * t)
        if q < best: best, at = q, (i + t) / (len(pts) - 1)
    return best, at


def smooth_line(P, k=10):
    out = []
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = [Vector(P[max(0, min(len(P) - 1, j))]) for j in (i - 1, i, i + 1, i + 2)]
        for q in range(k): t = q / k; out.append(tuple(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)))
    return out + [tuple(P[-1])]


def pole(x, y, z, h, r=1.1, top='#ffcf4a'): B.cyl(x, y, z + h / 2, r, h, B.mat('#8a5630', .6), bevel=.2, n=20); B.ball(x, y, z + h + .6, r * 1.7, B.mat(top, .3, metal=.5))


# ---------------------------------------------------------------- the places
P1 = 20          # how much the camera looks down on what stands
TOP = up(-31, P1)


def hill():
    """Broad and round like a green pudding, so that nobody takes it for a mountain."""
    path = smooth_line([(-8, -34.5), (-2, -31), (13, -27.5), (17, -23.5), (6, -20.6), (-9, -18.4), (-11, -14.8), (1, -12), (7, -8.6), (2, -4), (0, -1)])
    dome = lambda x, y: 34 * math.exp(-((x / 31) ** 2 + ((y - 3) / 23) ** 2) ** 1.55)
    def d(x, y): return path_to(path, x, y)
    def h(x, y): q = d(x, y)[0] if y < 2 else 99; return dome(x, y) - .7 * (1 - step(1.4, 2.6, q)) + .5 * nz(x, y, 0, .12)
    def col(x, y):
        q, t = d(x, y) if y < 2 else (99, 0); u = dome(x, y) / 34; g = blend(grass(x, y, '#4f9a34', '#74bc42'), '#9ad452', .55 * u + .25 * nz(x, y, 3, .1)); w = 2.5 - 1.1 * t; return blend(blend(g, '#8f8a40', .8 - .8 * step(w + .2, w + 1.1, q)), '#e2bf78', 1 - step(w - .35, w + .25, q))[:3] + [0]
    land(47, 35, TOP, h, col, seed=1, N=130, M=420); z = lambda x, y: TOP + h(x, y)
    pole(0, 1.5, z(0, 1.5) - 1, 24, 1.2)
    tree(-37.5, -10, z(-37.5, -10), .66, seed=2); tree(37, -12, z(37, -12), .6, seed=5); tree(-19, 0, z(-19, 0) - .6, .4, seed=7); bush(27, -23, z(27, -23), .7); bush(19, -5, z(19, -5) - .5, .5); bush(-26, -21, z(-26, -21), .66)
    for x, y, c in [(-18, -26, '#ff7aa8'), (22, -13, '#ffffff'), (-19, -12, '#ffd23e'), (12, -15, '#ff7aa8'), (31, -20, '#ffffff'), (6, -33, '#ffd23e')]: bloom(x, y, z(x, y), c, .95)
    for x, y in [(-14, -5), (-34, -20), (24, -18), (-3, -24)]: tuft(x, y, z(x, y))


def peak(x, y, z, R, H, seed=0, snow=.52, ridges=7, lean=0., rock='#8195c6', dark='#5a6ca4'):
    """A mountain cut out of stone (flat faces) with a thick smooth cap of snow."""
    r = random.Random(seed); amp = [r.uniform(.8, 1.2) for _ in range(ridges)]; ph = .3 + seed * .17
    def ridge(a): u = (a / (2 * pi) * ridges + ph) % ridges; return amp[int(u) % ridges] * (1 - abs(2 * (u % 1) - 1)), u
    def rad_(a, t): return R * (1 - t) ** 1.06 * (.76 + .44 * ridge(a)[0] * (1 - .35 * t))
    n, k = ridges * 4, 11; P = []
    for i in range(k + 1):
        for j in range(n): a = 2 * pi * (j / n) - ph * 2 * pi / ridges; t = min(1, i / k + (r.uniform(-.026, .026) if 0 < i < k else 0)); q = rad_(a, t) * (1 + (r.uniform(-.07, .07) if i < k else 0)); P.append((x + cos(a) * q + lean * t * t, y + sin(a) * q, z + H * t))
    vs, fs, cs = [], [], []
    for i in range(k):
        for j in range(n):
            q = (j + 1) % n; A, B_, C, D = i * n + j, i * n + q, (i + 1) * n + q, (i + 1) * n + j
            for tri in ((A, B_, C), (A, C, D)) if (i + j) % 2 else ((A, B_, D), (B_, C, D)):
                g = blend(dark, rock, max(0, min(1, r.uniform(-.05, .8) + .35 * (i / k)))); b = len(vs); vs += [P[v] for v in tri]; cs += [g[:3] + [0]] * 3; fs.append((b, b + 1, b + 2))
    mesh(vs, fs, cs, painted(.7, .3, bump=.15, size=8), False)
    N, K, vs, fs, cs = 220, 34, [], [], []
    for i in range(K + 1):
        for j in range(N):
            a = 2 * pi * j / N; c, u = ridge(a); line = snow + .1 * (abs(2 * ((u * 2 + .3) % 1) - 1) - .5) * 2 + .04 * sin(a * 3 + seed) + .06 * (1 - c); q = i / K; t = line + (1 - line) * max(0, q * 1.06 - .06); fat = (2.3 * min(1, q * 9) ** .5 if q else -.6)
            rr = rad_(a, t) + fat * (1 - .55 * q); vs.append((x + cos(a) * rr + lean * t * t, y + sin(a) * rr, z + H * t + (-1. if i == 0 else .4 + 1.2 * q))); cs.append(blend('#93acd6', '#c2d1ea', step(0, .3, q) * (.72 + .28 * c))[:3] + [0])
    for i in range(K):
        for j in range(N): q = (j + 1) % N; fs.append((i * N + j, i * N + q, (i + 1) * N + q, (i + 1) * N + j))
    fs.append([K * N + j for j in range(N)]); mesh(vs, fs, cs, painted(.6, .3))


def mountain():
    land(47, 35, TOP, seed=2, col=lambda x, y: grass(x, y, '#6cae48', '#8cc858'))
    peak(-8, 2, TOP - .5, 32, 78, seed=3); peak(24, 4, TOP - .5, 19, 45, seed=8, snow=.52, ridges=6)
    for x, y, s in [(-33, -17, .5), (-24, -23, .42), (31, -17, .46), (22, -24, .54), (-39, -7, .4)]: pine(x, y, TOP - .3, s, seed=x)
    bush(-3, -25, TOP - .5, .7); bush(12, -21, TOP - .5, .6); stone(4, -28, TOP + 1, 3.4, '#8f9cc0', 3); stone(9.5, -26, TOP + .7, 2.2, '#a2aed0', 5); stone(-12, -29, TOP + .8, 2.4, '#8f9cc0', 7)


P2 = 42          # river, field, beach, road: the picture is on the ground
TOP2 = up(-2, P2)
PB = 35
TOPB = up(-8, PB)


def shore(q, w, bank=2.6):
    """Colour of water at the distance q from the middle of a river w wide on each side: deep, shallow, white edge, sand."""
    if q < w - 1.1: return blend(WATER, WATER2, step(w * .35, w - 1.4, q))[:3] + [1]
    if q < w: return blend(WATER2, FOAM, step(w - 1.1, w - .6, q))[:3] + [.9]
    return blend(FOAM, '#e8cf92', step(w, w + .4, q))[:3] + [0]


def ripple(x, y, c, s=.5):
    """Soft light lines on the water."""
    k = nz(x * .35, y, 3, .2) + .35 * nz(x * .5, y, 9, .5); return blend(c, '#bfeafa', s * (1 - step(.02, .1, abs(k - .12))))[:3] + [c[3]]


def river():
    line = smooth_line([(-8, 60), (-6, 40), (4, 26), (13, 14), (4, 3), (-11, -7), (-12, -19), (0, -31), (6, -44), (6, -60)], 12); wid = lambda t: 6.3 + 6.6 * t
    def h(x, y): q, t = path_to(line, x, y); w = wid(t); return -2.4 * (1 - step(w - .4, w + 2.6, q)) + .9 * step(w + 2, w + 14, q) + .5 * nz(x, y, 0, .1)
    def flat_h(x, y): q, t = path_to(line, x, y); return -2.4 if q < wid(t) else h(x, y)
    def col(x, y): q, t = path_to(line, x, y); w = wid(t); return ripple(x, y, shore(q, w)) if q < w - 1 else shore(q, w) if q < w + 1 else blend('#e8cf92', grass(x, y), step(w + 1, w + 2.6, q))[:3] + [0]
    land(47, 44, TOP2, flat_h, col, seed=3, N=90, M=360, depth=11); z = lambda x, y: TOP2 + flat_h(x, y)
    for x, y, s, k in [(-31, 6, 1.02, 1), (-22, 27, .82, 4), (33, -11, .92, 6), (30, 25, .84, 3)]: tree(x, y, z(x, y), s, seed=k)
    bush(-32, -14, z(-32, -14), .9); bush(25, -26, z(25, -26), .85); bush(14, 33, z(14, 33), .8)
    for x, y, r, k in [(-2, -25, 2.6, 1), (3.5, 6, 2.2, 2), (17, 1, 2.8, 3), (-23, -21, 2.6, 4), (-17, 0, 2., 7), (20, -36, 2.2, 5)]: stone(x, y, z(x, y) + .8, r, '#b4b2c0', k)
    for x, y, c in [(-37, -7, '#ff7aa8'), (24, 8, '#ffd23e'), (38, 6, '#ffffff'), (-25, 13, '#ffd23e'), (-13, 32, '#ffffff'), (30, -29, '#ff7aa8')]: bloom(x, y, z(x, y), c, 1.15)


def cave():
    def floor(x, y): k = step(-25, -9, y) * (1 - step(15, 20, abs(x))); return blend(blend(grass(x, y, seed=4), '#7a6660', min(1, k * 2.2)), '#17101f', step(.25, .95, k))[:3] + [0]
    land(47, 34, TOP, col=floor, seed=4)
    dark = B.mat('#1a1024', .95); rock = painted(.78, .3, bump=.4, size=6)
    me = melted([(0, 6, 20, 30), (-22, 6, 6, 21), (23, 6, 7, 20), (-7, 5, 40, 17), (12, 7, 34, 17), (-29.5, 4, 3, 12.6), (30.5, 4, 3, 12.6)], 1.6); me.materials.clear(); at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ns = [v.normal.copy() for v in me.vertices]
    for i, v in enumerate(me.vertices):
        if v.co.z < -2: v.co.z = -2 + (v.co.z + 2) * .12          # flat below, so that no rock looks out under the island
        d, pts = noise.voronoi(v.co * .075); f = d[1] - d[0]; v.co += ns[i] * (2.6 * min(.5, f) * 2 - 1.8) + ns[i] * .8 * noise.noise(v.co * .2); moss = step(.66, .72, ns[i].z + .3 * noise.noise(v.co * .13)) * step(26, 29, v.co.z + 4 * noise.noise(v.co * .2))
        c = blend('#4f4b68', '#98939f', max(0, min(1, .1 + 1.7 * f + .3 * ns[i].z))); at.data[i].color = blend(c, blend('#4f9836', '#7cbc46', .5 + noise.noise(v.co * .3)), moss)[:3] + [0]
    o = B._add(me, rock); o.location = (0, 0, TOP - 2); me.materials.append(dark)
    P = [(-20, -6), (-20, 8), (-16, 22), (-7, 30), (3, 31), (13, 26), (19, 14), (20, -6)]; c = B.flat(P, 46, dark, y=-22, curve=True, bevel=1, z=TOP); bpy.context.view_layer.update(); cm = bpy.data.meshes.new_from_object(c.evaluated_get(bpy.context.evaluated_depsgraph_get())); cm.materials.clear(); cm.materials.append(dark); co = bpy.data.objects.new('cut', cm); co.matrix_world = c.matrix_world.copy(); bpy.context.scene.collection.objects.link(co); bpy.data.objects.remove(c); co.hide_render = True
    b = o.modifiers.new('cut', 'BOOLEAN'); b.operation = 'DIFFERENCE'; b.object = co; b.solver = 'EXACT'; b.material_mode = 'TRANSFER'
    B.box(0, 1, TOP + 12, 44, 2, 36, dark, 1); deep = [B.mat(c, .95) for c in ('#4b4160', '#332a48', '#241b34')]
    for i, y in enumerate((-13, -9, -5)):      # the walls go back in rings, darker and darker
        for q in range(15): a = pi * q / 14; B.ball(-.3 + cos(a) * (19.4 - i * 1.6), y, TOP + 2 + sin(a) * (28 - i * 2.4), 4.6 + (q * 7 + i * 3) % 5 * .35, deep[i], 1, .8, 1)
    # teeth of stone, pebbles, a way in
    for x, z, l, r in [(-9.5, 27, 8, 2.7), (-4.6, 29, 4.6, 1.9), (11, 27.5, 6, 2.3)]: B.lathe([(0, -l), (r * .35, -l * .7), (r * .8, -l * .2), (r * 1.25, 2.4)], B.mat('#9490ac', .7, bump=.2), x, -17, TOP + z, n=20)
    B.lathe([(3.4, -1), (2.4, 2.4), (1.2, 5.6), (0, 7.4)], B.mat('#8e8aa6', .7, bump=.2), 13.8, -15, TOP, n=20)
    for x, y, q in [(-2, -30, 3.6), (2.4, -23.6, 3.4), (-1.5, -17.6, 3.1)]: B.cyl(x, y, TOP + .3, q, 1.3, B.mat('#c4bbc8', .8), bevel=.5, n=9)
    R = random.Random(3)
    for i in range(13):          # big stones round the mouth
        a = pi * (i / 12); stone(-.5 + cos(a) * 21.4, -20 - 1.6 * sin(a), TOP + 1.5 + sin(a) * 31, R.uniform(4.8, 6), R.choice(['#8d889e', '#7b7690', '#9d98ac']), i + 2, .85)
    for x, y, r, k in [(-25, -26, 3.6, 2), (24, -26, 4.4, 4), (30, -21, 3, 6), (-12, -28, 1.7, 7), (9, -29, 1.4, 9)]: stone(x, y, TOP + r * .4, r, '#a5a1b9', k)
    bush(-37, -14, TOP, .95); bush(38, -12, TOP, .8); tuft(-19, -28, TOP, 1.2); tuft(15, -29, TOP, 1.1); bloom(-31, -20, TOP, '#ff7aa8', 1.1); bloom(34, -21, TOP, '#ffd23e', 1.1)


def shelter():
    land(47, 35, TOP, seed=5); g = shades('#a9b0bf', 4, .18); s = [B.mat(c, .5, coat=.25) for c in ('#55688c', '#4c5e80', '#61769c', '#586f98')]; W, D, H = 56, 38, 27
    def one():
        B.box(0, 0, H / 2, W - 2, D - 2, H, B.mat('#7c8292', .9), 1)
        blocks(W, H, -D / 2 + .6, g, 6.6, 10, 3, holes=[(-3, 0, 3, 17)])
        B.group(lambda: blocks(D, H, 0, g, 6.6, 10, 8, holes=[]), W / 2 - .6, 0, 0, rot=(0, 0, pi / 2))
        # the front of the round roof, then slates on an arc
        R = 34; cz = H - 14; a0 = math.acos(29.5 / R); arc = [(cos(a0 + (pi - 2 * a0) * i / 16) * R, sin(a0 + (pi - 2 * a0) * i / 16) * (R - 3)) for i in range(17)]; B.flat(arc, D - 2, B.mat('#c2a27a', .7, stripes=('#a8855c', .11, 'X')), z=cz, bevel=.5)
        n, L_ = 9, D + 9; rr = random.Random(4)
        for i in range(n):
            a = pi / 2 - (i + .5 - n / 2) * (pi - 2 * a0 + .28) / n
            m = 5; q = L_ / m
            for j in range(m + i % 2):
                y0, y1 = max(-L_ / 2, -L_ / 2 + j * q - (q / 2 if i % 2 else 0)), min(L_ / 2, -L_ / 2 + (j + 1) * q - (q / 2 if i % 2 else 0)); t = a + (.07 if a < pi / 2 else -.07) * (0 if i == n // 2 else 1)
                B.box(cos(a) * (R + 1.6), (y0 + y1) / 2, cz + sin(a) * (R - 1), 9.6, y1 - y0 - .5, 3, rr.choice(s), 1.2, rot=(0, pi / 2 - t, 0))
        door(0, -D / 2 - .6, 0, 13, 20, '#8a4f28', '#d8d4cc')
        for x in (-18.5, 18.5): window(x, -D / 2 - .4, 14.5, 9, 9, '#ffd772', '#7a4a26', glow=.35)
        B.group(lambda: window(0, 0, 14.5, 10, 9, '#ffd772', '#7a4a26', glow=.35), W / 2 + .4, 0, 0, rot=(0, 0, pi / 2)); B.ball(0, -D / 2 - .6, H + 9, 3.6, B.mat('#ffd772', .2, glow=.35), 1, .4, 1); B.ring(0, -D / 2 - 1, H + 9, 4, 1.1, B.mat('#7a4a26'), rot=(pi / 2, 0, 0))
    B.group(one, 0, 2, TOP, rot=(0, 0, -.42)); 
    for i, (x, y) in enumerate([(-13.5, -24.5), (-18, -30.4)]): B.cyl(x, y, TOP + .3, 3.7, 1.4, B.mat('#c9c5cf', .8), bevel=.5, n=9)
    bush(-37, -8, TOP, .9); bush(33, -19, TOP, .8); stone(-30, -20, TOP + 1, 2.8, '#b4b2c0', 3); bloom(8, -31, TOP, '#ffd23e', 1.1); bloom(22, -27, TOP, '#ff7aa8', 1.1)


def field():
    """Rows of ripe wheat that run away from the child, brown earth between them, a fence and a roll of hay in front."""
    n = 5; e = lambda x, y: math.hypot(x / 42, (y + 1) / 38.5); edge = lambda x, y: 1 - step(.95, .99, e(x, y)); fan = lambda y: 18.4 - 9.4 * (y + 38) / 76; u = lambda x, y: x / fan(y)          # the rows come together far away
    def h(x, y): return edge(x, y) * (2.2 * cos(2 * pi * u(x, y)) - .2) + .4 * nz(x, y, 0, .1)
    def col(x, y): k = step(-.75, .1, cos(2 * pi * u(x, y))); return blend(grass(x, y), blend('#5c2f18', '#a5682f', k), edge(x, y))[:3] + [0]
    land(47, 44, TOP2, h, col, seed=6, N=100, M=340, depth=8)
    r = random.Random(5); vs, fs, cs = [], [], []
    def grain(px, py, pz, rx, rz, c0, c1, tilt=(0, 0)):
        b = len(vs); n, k = 7, 5
        for i in range(k + 1):
            a = pi * i / k
            for j in range(n): g = 2 * pi * j / n; q = -cos(a) * rz; vs.append((px + sin(a) * cos(g) * rx + tilt[0] * q, py + sin(a) * sin(g) * rx + tilt[1] * q, pz + q)); cs.append(blend(c0, c1, i / k)[:3] + [.1])
        for i in range(k):
            for j in range(n): q = (j + 1) % n; fs.append((b + i * n + j, b + i * n + q, b + (i + 1) * n + q, b + (i + 1) * n + j))
    for row in range(-n // 2 + 1, n // 2 + 1):
        y = -37
        while y < 37:
            for side in (-1, 1):
                x = row * fan(y) + side * fan(y) * .15 + r.uniform(-.4, .4)
                if e(x, y) > .93: continue
                H = r.uniform(6.4, 8.2); lx, ly = .05 * side + r.uniform(-.05, .05), r.uniform(-.08, .04); c = r.choice(['#f6c02c', '#eeb024', '#ffd650'])
                grain(x, y, TOP2 + H * .45, .75, H * .55, '#8f6a1e', '#d8a12e', (lx, ly))
                for k in range(3):
                    for a in (0, 1, 2): g = a * 2.1 + k; grain(x + lx * (H - 1 + k * 1.8) + cos(g) * 1.25, y + ly * H + sin(g) * 1.25, TOP2 + H - .5 + k * 1.8, 1.1, 1.75, '#c07f14', c, (cos(g) * .35, sin(g) * .35))
                grain(x + lx * (H + 5.6), y + ly * H, TOP2 + H + 5.3, 1., 2.2, '#cf9420', c)
            y += r.uniform(3.5, 4.1)
    mesh(vs, fs, cs, painted(.6, .35)); w = B.mat('#b9793f', .65, second='#9a5f2e')
    F = [(a, -41.5 * math.sqrt(max(0, 1 - (a / 46) ** 2)) - 1.4) for a in (-38, -28, -16, -3)]
    for x, y in F: B.box(x, y, TOP2 + 4.5, 2.8, 2.4, 12, w, .9)
    for z in (3.6, 7.8):
        for (a, b), (c, d) in zip(F, F[1:]): B.box((a + c) / 2, (b + d) / 2 - 1.2, TOP2 + z, math.hypot(c - a, d - b) + 2, 1.3, 2.2, w, .6, rot=(0, 0, math.atan2(d - b, c - a)))
    hay = B.mat('#e8b440', .75, stripes=('#cf952c', .35, 'Z'))
    B.cyl(24, -37, TOP2 + 6.4, 6.6, 10, hay, bevel=1.6, rot=(pi / 2, 0, .5)); B.ring(24 - 2.6, -37 - 4.6, TOP2 + 6.4, 3.6, .9, B.mat('#b97a1e', .7), rot=(pi / 2, 0, .5)); B.ring(24 - 2.6, -37 - 4.6, TOP2 + 6.4, 1.4, .8, B.mat('#b97a1e', .7), rot=(pi / 2, 0, .5))
    tree(-39, 17, TOP2, .62, seed=3); bush(39, 16, TOP2, .75)


def tower():
    land(44, 33, TOP, seed=7); m = shades('#e8bd80', 4, .2); H = 54; R0, R1 = 18.5, 14; B.cyl(0, 0, TOP + H / 2, R0 - 1.2, H, B.mat('#b98f5e', .9), R1 - 1.2, .4); r = random.Random(3); n = 10; bh = H / n
    def curved(z0, z1, a0, a1, r0, r1, m_, t=2.4, bev=.9):
        vs, fs = [], []; k = 6
        for z, R in ((z0, r0), (z1, r1)):
            for q in (0, -t):
                for i in range(k + 1): a = a0 + (a1 - a0) * i / k; vs.append((cos(a) * (R + q), sin(a) * (R + q), z))
        w = k + 1
        for i in range(k): fs += [(i, i + 1, 2 * w + i + 1, 2 * w + i), (w + i + 1, w + i, 3 * w + i, 3 * w + i + 1), (2 * w + i, 2 * w + i + 1, 3 * w + i + 1, 3 * w + i), (i + 1, i, w + i, w + i + 1)]
        fs += [(0, 2 * w, 3 * w, w), (k, w + k, 3 * w + k, 2 * w + k)]; me = bpy.data.meshes.new('k'); me.from_pydata(vs, [], fs); me.update(); return B._bevel(B._add(me, m_), bev, 3, rad(40))
    for i in range(n):
        c = 11; f = .5 * (i % 2); q0, q1 = i / n, (i + 1) / n
        for j in range(c): a = 2 * pi * (j + f) / c + r.uniform(-.05, .05); curved(TOP + i * bh + .3, TOP + (i + 1) * bh - .3, a + .025, a + 2 * pi / c - .025, R0 + (R1 - R0) * q0, R0 + (R1 - R0) * q1, r.choice(m))
    top = TOP + H; t = shades('#f4d29a', 4, .16); B.lathe([(R1 - 1, -3), (R1 + 1.5, -1), (R1 + 4.4, 2), (R1 + 4.6, 5)], B.mat('#d9a866', .7), z=top, curve=False); B.cyl(0, 0, top + 4.6, R1 + 3, 1.6, B.mat('#c89a5c', .8), bevel=.3)
    for j in range(9): a = -pi / 2 + 2 * pi * j / 9; curved(top + 5, top + 8.4, a - pi / 9 + .02, a + pi / 9 - .02, R1 + 4.8, R1 + 4.8, r.choice(t), 3.4, .7); curved(top + 8.6, top + 14.6, a - .2, a + .2, R1 + 4.8, R1 + 4.8, r.choice(t), 3.4, .9)
    pole(0, 2, top + 3, 24, 1.2)
    window(0, -R1 - 1.6, TOP + 41, 6.4, 9.5, '#4a2f2c', '#fbe6be', arch=True, bars=False); window(0, -R0 + .6, TOP + 25.5, 6, 8.6, '#4a2f2c', '#fbe6be', arch=True, bars=False); door(0, -R0 - .8, TOP, 11, 16, '#8a4f28', '#fbe6be')
    for x, y in [(-.6, -24), (2, -31)]: B.cyl(x, y, TOP + .3, 3.8, 1.4, B.mat('#d6c8b2', .8), bevel=.5, n=9)
    bush(-26, -6, TOP, 1); bush(27, -8, TOP, 1.1); stone(-19, -21, TOP + 1, 3, '#d8b888', 4); bloom(17, -22, TOP, '#ff7aa8', 1.2); bloom(-28, -17, TOP, '#ffffff', 1.1); bloom(12, -26, TOP, '#ffd23e', 1.1); tuft(-12, -27, TOP)


P3 = 36
TOP3 = up(-10, P3)


def lake():
    e = lambda x, y: math.hypot(x / 35, (y + 1) / 31) * (1 + .05 * sin(3 * math.atan2(y, x) + 1) + .03 * sin(5 * math.atan2(y, x))); d = lambda x, y: (e(x, y) - 1) * 31
    def h(x, y): q = d(x, y); return -2.4 if q < 0 else -2.4 + 3.2 * step(0, 4.2, q) + .4 * nz(x, y, 0, .1)
    def col(x, y): q = d(x, y); return ripple(x, y, shore(q + 18, 18)) if q < -1 else shore(q + 18, 18) if q < 1 else blend('#e8cf92', grass(x, y), step(1, 2.8, q))[:3] + [0]
    land(47, 43, TOP3, h, col, seed=8, N=90, M=320); z = lambda x, y: TOP3 + h(x, y)
    tree(-31, 24, z(-31, 24), 1.05, seed=3); tree(29, 28, z(29, 28), .98, '#2f8050', '#66c47a', seed=6); tree(-15, 36, z(-15, 36), .72, seed=9); bush(12, 37, z(12, 37), .85); bush(-41, 2, z(-41, 2), .7)
    for x, y, k in [(28, -23, 1), (32, -19, .86), (24, -26, .74), (35, -13, .7)]:
        q = TOP3 - 2.4; B.tube([(x, y, q), (x + .6, y, q + 15 * k)], .7, B.mat('#4a9638')); B.lathe([(0, 0), (1.7, .7), (1.8, 5.6), (0, 6.6)], B.mat('#8a4f28', .7), x + .6, y, q + 13 * k, n=18); B.tube([(x + 1, y, q), (x + 3, y, q + 7 * k), (x + 6, y, q + 11 * k)], [1, .8, .2], B.mat('#5cae40'))
    for x, y, r in [(-13, -17, 5.4), (-4, -21, 4), (-19, -10, 3.4)]:
        P = [(cos(a) * r, sin(a) * r) for a in [rad(70 + 12 * i) for i in range(28)]] + [(0, 0)]; o = B.flat(P, .9, B.mat('#58b63e', .4, coat=.5), bevel=.3, x=x, y=y, z=TOP3 - 1.9); o.rotation_euler = (0, 0, .5 * r)
    for i in range(12): a = i * pi / 3 + (.5 if i > 5 else 0); q = 1.9 if i < 6 else 1.; B.ball(-13 + cos(a) * q, -17 + sin(a) * q, TOP3 - .2 + (0 if i < 6 else .9), 1.5, B.mat('#ff8ab8', .5, soft=.2), 1, 1, 1.1)
    B.ball(-13, -17, TOP3 + 1.7, 1, B.mat('#ffd23e'))
    for x, y, r, k in [(-29, -21, 2.8, 2), (36, 6, 3, 4), (4, -35, 2.4, 6), (8.4, -34.5, 1.7, 3)]: stone(x, y, z(x, y) + .5, r, '#b4b2c0', k)
    for x, y, c in [(-37, 12, '#ffd23e'), (-12, -37, '#ff7aa8'), (40, -3, '#ffffff'), (18, -36, '#ffffff')]: bloom(x, y, z(x, y), c, 1.15)


def forest():
    land(47, 35, TOP, seed=9, col=lambda x, y: grass(x, y, '#4f9a3c', '#74b84a'))
    for x, y, s, a, b in [(-15, 20, 1.3, '#1a5e4a', '#3a9a70'), (15, 21, 1.36, '#1a5e4a', '#3a9a70'), (-31, 6, 1.2, '#1f6a4a', '#46aa70'), (31, 6, 1.24, '#1f6a4a', '#46aa70'), (0, 2, 1.86, '#1f7048', '#54be74'), (-18, -11, 1.02, '#24784a', '#66c878'), (19, -12, 1.1, '#24784a', '#66c878'), (-37, -8, .68, '#24784a', '#66c878'), (38, -8, .66, '#24784a', '#66c878')]: pine(x, y, TOP - .4, s, a, b, seed=x * .3)
    m = B.mat('#e8392e', .3, coat=.8, spots=('#fff6e6', 1.6)); s = B.mat('#fff0d8', .6)
    for x, y, k in [(-3, -26, 1.2), (2.6, -28.5, .8)]: B.cyl(x, y, TOP + 1.8 * k, 1.3 * k, 4 * k, s, 1 * k, .3, n=20); B.lathe([(0, 0), (3, -.2), (3.3, .8), (2, 2.6), (0, 3.3)], m, x, y, TOP + 3.3 * k, n=30).scale = (k, k, k)
    B.cyl(8.5, -26, TOP + 1.9, 2.6, 4.4, B.mat('#8a5630', .7), 2.2, .5); B.cyl(8.5, -26, TOP + 4.3, 1.8, .6, B.mat('#e8bd80', .6), bevel=.2)
    bush(-30, -21, TOP, .85, '#357f38', '#6cb84a'); tuft(-12, -29, TOP, 1.1, '#69b444'); tuft(29, -23, TOP, 1.2, '#69b444'); bloom(-20, -26, TOP, '#ffffff', 1.05); bloom(22, -27, TOP, '#ffd23e', 1.05)


def school():
    land(49, 36, TOP, seed=10, col=lambda x, y: blend(grass(x, y), '#f2dcae', 1 - step(5.5, 6.6, abs(x + 9 + y * -.12))if y < -12 else 0)[:3] + [0])
    wall, base, red = B.mat('#f2c26c', .6), B.mat('#b8743e', .7), [B.mat(c, .45, coat=.3) for c in ('#c93a24', '#b8321e', '#d84830', '#c03622')]; W, D, H = 82, 32, 25
    def one():
        B.box(0, 0, H / 2, W, D, H, wall, 1.2); B.box(0, 0, 2, W + 1.8, D + 1.8, 4.4, base, .8); B.box(0, 0, H - .6, W + 2, D + 2, 1.8, B.mat('#fff6e2', .5), .6)
        def rf():
            for k in (-1, 1): slope(W + 9, 21.5, 17, red, side=k, rows=4, tile=8.2, seed=k + 3)
            B.tube([(0, -W / 2 - 4.5, .8), (0, W / 2 + 4.5, .8)], 2.1, red[1])
        B.group(rf, 0, 0, H + 16.6, rot=(0, 0, pi / 2)); B.group(lambda: B.flat([(-D / 2, 0), (0, 13.5), (D / 2, 0)], W - 1, wall, bevel=.4), 0, 0, H, rot=(0, 0, pi / 2))
        # the middle with the clock and the door
        B.box(0, -D / 2 - 2, 21, 29, 18, 42, B.mat('#f6e2ae', .6), 1.2); B.box(0, -D / 2 - 2, 2, 30.8, 19.8, 4.4, base, .8); B.flat([(-14.5, 0), (0, 13), (14.5, 0)], 18, B.mat('#f6e2ae', .6), y=-D / 2 - 2, z=41.6, bevel=.4)
        def r2():
            for k in (-1, 1): slope(22, 19, 16, red, side=k, rows=3, tile=5.7, seed=k + 9)
            B.tube([(0, -11, .8), (0, 11, .8)], 1.9, red[1])
        B.group(r2, 0, -D / 2 - 2.4, 57.4); y = -D / 2 - 11.2
        B.cyl(0, y - .3, 35, 8.4, 2.2, B.mat('#8a5630', .5), bevel=.7, rot=(pi / 2, 0, 0)); B.cyl(0, y - 1.1, 35, 6.8, 2.2, B.mat('#fffdf6', .35, coat=.6), bevel=.4, rot=(pi / 2, 0, 0)); d = B.mat('#3a2418', .5)
        B.tube([(0, y - 2.6, 35), (0, y - 2.6, 39.6)], .75, d); B.tube([(0, y - 2.6, 35), (3.2, y - 2.6, 33.4)], .75, d)
        for i in range(4): a = i * pi / 2; B.ball(sin(a) * 5.4, y - 2.3, 35 + cos(a) * 5.4, .6, d)
        door(0, y - .2, 0, 14.5, 22, '#a8602c', '#fffaf0'); B.box(0, y - 4, .8, 21, 7, 2, B.mat('#d8ccc0', .8), .7)
        for x in (-34, -22.5, 22.5, 34): window(x, -D / 2 - .6, 14, 7.4, 11, '#6cc4f0', sill='#d08c50')
        def side():
            for x in (-7.5, 7.5): window(x, 0, 14, 7.4, 11, '#6cc4f0', sill='#d08c50')
        B.group(side, W / 2 + .6, 0, 0, rot=(0, 0, pi / 2)); B.cyl(0, -D / 2 - 1, 67, 1.1, 20, B.mat('#8a5630', .6), bevel=.2, n=16); B.ball(0, -D / 2 - 1, 77.4, 1.8, B.mat('#ffcf4a', .3, metal=.5))
    B.group(one, 0, 3, TOP, s=.92, rot=(0, 0, -.2))
    bush(-40, -11, TOP, .72); bush(41, -13, TOP, .7)
    for x, y, c in [(-25, -25, '#ff7aa8'), (-31, -21, '#ffd23e'), (22, -27, '#ff7aa8'), (28, -24, '#ffffff'), (34, -20, '#ffd23e')]: bloom(x, y, TOP, c, 1.2)


def arrow3():          # points down at the roof
    B.flat([(-4.4, 14), (4.4, 14), (4.4, 1), (11.5, 1), (0, -13), (-11.5, 1), (-4.4, 1)], 8, B.mat('#ffc928', .3, coat=.8), bevel=2.2, rot=(0, 0, .25))


def beach():
    sea = lambda x, y: y - (5 + 5 * sin(x * .075 + 1.1) - .07 * x)          # > 0: water
    def h(x, y): q = sea(x, y); return -1.6 + .35 * sin(q * .55) * step(3, 9, q) if q > 0 else -1.6 + 3.4 * step(0, 20, -q) + .9 * nz(x, y, 0, .09)
    def col(x, y):
        q = sea(x, y); w = 2.2 + .9 * sin(x * .3)
        if q > 0: c = blend('#8fe4e6', '#28a4dc', step(1, 13, q)); c = blend(c, '#1f8ed0', step(14, 26, q)); f = (1 - step(w, w + .6, q)) + .85 * (1 - step(.5, 1., abs(q - 7.5 - 1.2 * sin(x * .22 + 1)))) * step(-.3, .2, sin(x * .19)); return blend(c, FOAM, min(1, f))[:3] + [1]
        return blend(blend(SAND, '#f2d490', step(-.3, .4, nz(x, y, 3, .1))), '#d0a45e', 1 - step(.4, 3.4, -q))[:3] + [0]
    land(47, 44, TOPB, h, col, seed=11, N=90, M=340, depth=11, soil='#dcae68', soil2='#b98444', lip=3.6); z = lambda x, y: TOPB + h(x, y)
    # the parasol
    bx, by = -13, -9; bz = z(bx, by)
    def par():
        B.tube([(0, 0, -2), (0, 0, 40)], 1.35, B.mat('#fff6e6', .4, coat=.4)); n, k, vs, cs, fs = 128, 14, [], [], []
        for i in range(k + 1):
            t = i / k
            for j in range(n): a = 2 * pi * j / n; f = abs(sin(a * 4)); R = 25 * t * (1 - .05 * (1 - f) * t); vs.append((cos(a) * R, sin(a) * R, 40 - 11.5 * t ** 2.1 + (1 - f) * -1.6 * t ** 2)); cs.append((L('#dc3226') if int(a * 4 / pi) % 2 else L('#f0e2c8'))[:3] + [.3])
        for i in range(k):
            for j in range(n): q = (j + 1) % n; fs.append((i * n + j, (i + 1) * n + j, (i + 1) * n + q, i * n + q))
        o = mesh(vs, fs, cs, painted(.5, .3)); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = 1.1; B.ball(0, 0, 41, 2, B.mat('#ffc928', .3, coat=.6))
    B.group(par, bx, by, bz, rot=(-.1, -.2, .2))
    def towel(): B.box(0, 0, 0, 13, 23, 1, B.mat('#38b6c4', .8, stripes=('#fff4e0', .11, 'Y')), .45)
    B.group(towel, -21, -25, z(-21, -25) + .7, rot=(.05, 0, -.5)); q = 7
    # a ball, a starfish, a bucket, a shell
    vs, cs, fs = [], [], []; n, k = 72, 24
    for i in range(k + 1):
        for j in range(n): a, b = 2 * pi * j / n, pi * i / k; vs.append((sin(b) * cos(a) * q, sin(b) * sin(a) * q, cos(b) * q)); cs.append((L('#ffffff') if b < .3 else L(['#2f7fe0', '#fff8ea', '#ffc928', '#fff8ea', '#ee3f34', '#fff8ea'][int(j * 6 / n)]))[:3] + [.9])
    for i in range(k):
        for j in range(n): e = (j + 1) % n; fs.append((i * n + j, (i + 1) * n + j, (i + 1) * n + e, i * n + e))
    o = mesh(vs, fs, cs, painted(.4, .2)); o.location = (19, -23, z(19, -23) + 6.4); o.rotation_euler = (.9, .35, 2.)
    s = B.star(0, 0, 0, 6.4, B.mat('#ff7f3e', .6, bump=.3, bump_size=30), depth=3, dip=.48, bevel=1.3); s.location = (2, -30, z(2, -30) + 1.2); s.rotation_euler = (.1, 0, .3)
    x, y = 35, -7; zz = z(x, y); B.lathe([(0, 0), (3.6, 0), (4.8, 8), (5.4, 8.6), (4.6, 8.8), (4.2, 7)], B.mat('#36b04e', .4, coat=.6), x, y, zz, curve=False, n=32); B.ball(x, y, zz + 7, 4.3, B.mat('#e6bf74', .9), 1, 1, .6); B.tube([(x - 5, y, zz + 8.4), (x - 3, y - 1, zz + 4), (x + 3, y - 1.8 - 3, zz + 3.6), (x + 5, y, zz + 8.4)], .55, B.mat('#fff6e6', .4))
    stone(32, -19, z(32, -19) + .4, 2.2, '#f7d9d0', 3); stone(-34, -14, z(-34, -14) + .5, 2.6, '#c8b8a8', 5)


def logs(w, d, h, r, m, y0=0.):
    """Four walls of round logs that cross in the corners."""
    n = round(h / (2 * r)); e = 4; R = random.Random(2); end = B.mat('#f0c284', .7)
    for i in range(n):
        z = r + i * 2 * r
        for k in (-1, 1):
            B.cyl(0, k * d / 2, z, r * 1.07, w + 2 * e, R.choice(m), bevel=.7, rot=(0, pi / 2, 0), n=24); B.cyl(k * w / 2, 0, z + r * .0, r * 1.07, d + 2 * e, R.choice(m), bevel=.7, rot=(pi / 2, 0, 0), n=24); B.cyl(w / 2 + e + .1, k * d / 2, z, r * .72, .5, end, bevel=.1, rot=(0, pi / 2, 0), n=20); B.cyl(k * w / 2, -d / 2 - e - .1, z, r * .72, .5, end, bevel=.1, rot=(pi / 2, 0, 0), n=20)


def hut():
    land(47, 35, TOP, seed=12); m = [B.mat(c, .62, second=B.darker(c, .16), bump=.2) for c in ('#c98648', '#bd7a3e', '#d49252')]; W, D, H = 48, 36, 26; roof = [B.mat(c, .6, bump=.2) for c in ('#7e3f28', '#8a4830', '#70361f', '#94513a')]
    def one():
        logs(W, D, H, 3.25, m); B.box(0, 0, H / 2, W - 1, D - 1, H, B.mat('#8f5a2c', .8), 1)
        for i in range(4): r = 3.1; z = H + r + i * 2 * r; w = W * (1 - (i * 2 * r + 2.4) / 29); B.cyl(0, -D / 2, z - .6, r * 1.05, w, m[i % 3], bevel=.8, rot=(0, pi / 2, 0), n=24)
        B.flat([(-W / 2, 0), (0, 27), (W / 2, 0)], D - 2, B.mat('#b87840', .7), z=H, bevel=.4)
        def rf():
            for k in (-1, 1): slope(D + 13, 33, 32, roof, side=k, rows=5, tile=7.4, seed=k + 5, thick=2.6)
            B.tube([(0, -D / 2 - 6.5, 1.2), (0, D / 2 + 6.5, 1.2)], 2.3, roof[2])
        B.group(rf, 0, 0, H + 28.6)
        for i in range(5):
            for j in range(2): B.box(18 + (i % 2) * .4, 3 + (j * 6 - 3), H + 9 + i * 4.6, 10.4 - (i % 2), 5.6, 4.2, B.mat(('#b9aeb0', '#a69a9e', '#c9c0c0')[(i + j) % 3], .8), 1)
        B.box(18, 3, H + 9 + 5 * 4.6 - .6, 13, 14, 2.6, B.mat('#8c8288', .8), .8); B.box(18, 3, H + 33, 7, 8, 1, B.mat('#2a1a1c', .9), .3)
        door(0, -D / 2 - 3.4, 0, 13.5, 20.5, '#7a4020', '#e8b878', arch=False)
        for x in (-16.5, 16.5): window(x, -D / 2 - 3.2, 14, 8.4, 8.4, '#ffd766', '#6a3a1c', glow=.35)
        B.group(lambda: window(0, 0, 14, 10, 8.6, '#ffd766', '#6a3a1c', glow=.35), W / 2 + 3.2, 0, 0, rot=(0, 0, pi / 2))
        h = B.flat([(0, -5), (-4.6, -.4), (-4.4, 3), (-2.2, 4.2), (0, 2.4), (2.2, 4.2), (4.4, 3), (4.6, -.4)], 2.6, B.mat('#e8392e', .35, coat=.7), y=-D / 2 - 3.6, z=H + 9, curve=True, bevel=.9)
    B.group(one, 0, 3, TOP, s=.96, rot=(0, 0, -.45))
    lg = B.mat('#b07038', .7); en = B.mat('#f0c284', .7)          # firewood
    for x, z in [(28, 2.2), (33, 2.2), (30.5, 6)]: B.cyl(x, -20, TOP + z, 2.4, 9, lg, bevel=.5, rot=(pi / 2, 0, -.2), n=24); B.cyl(x - 1, -24.6, TOP + z, 1.7, .5, en, bevel=.1, rot=(pi / 2, 0, -.2), n=20)
    for x, y in [(-12, -24), (-16.5, -30.4)]: B.cyl(x, y, TOP + .3, 3.7, 1.4, B.mat('#cbbfb4', .8), bevel=.5, n=9)
    bush(-37, -10, TOP, .85); tuft(6, -31, TOP, 1.1); bloom(-28, -23, TOP, '#ff7aa8', 1.1); bloom(14, -29, TOP, '#ffd23e', 1.1); pine(38, 4, TOP, .62)


P4 = 24
TOP4 = up(-24, P4)


def bridge():
    w = lambda y: 15.5 + 1.6 * sin(y * .12)
    def h(x, y): q = abs(x + 2 * sin(y * .1)); k = w(y); return -3.4 if q < k else -3.4 + 5.6 * step(k, k + 7, q) + .4 * nz(x, y, 0, .1)
    def col(x, y): q = abs(x + 2 * sin(y * .1)); k = w(y); return ripple(x, y, shore(q, k)) if q < k - 1 else shore(q, k) if q < k + 1 else blend('#e8cf92', grass(x, y), step(k + 1, k + 3, q))[:3] + [0]
    land(48, 40, TOP4, h, col, seed=13, N=90, M=340, depth=8); z = lambda x, y: TOP4 + h(x, y)
    st = shades('#cbb498', 4, .2); D = 20; deck = lambda x: 13.5 - .0068 * x * x; base = TOP4 + 1.5; R = 18.5; top0 = -2
    inner = lambda a: (cos(a) * R, base - 6 + sin(a) * 26)          # the arch
    P = [(-46, base - 4)] + [(x, deck(x) - 2) for x in range(-46, 47, 4)] + [(46, base - 4), (R, base - 4)] + [inner(pi * i / 24) for i in range(1, 24)] + [(-R, base - 4)]
    B.flat(P, D - 2, B.mat('#9c8468', .85), bevel=.4)
    for i in range(11): a0, a1 = pi * (i + .06) / 11, pi * (i + .94) / 11; q = [inner(a0), inner((a0 + a1) / 2), inner(a1)]; o = lambda a, k: (cos(a) * (R + k), base - 6 + sin(a) * (26 + k)); B.flat([o(a0, -.6), o((a0 + a1) / 2, -.6), o(a1, -.6), o(a1, 6), o((a0 + a1) / 2, 6), o(a0, 6)], D + 4, B.mat(('#e2cba8', '#d2b890')[i % 2], .65, bump=.15), bevel=.8)
    r = random.Random(4)
    for i in range(6):
        zc = base - 1.5 + i * 5.4; x = -46 + (3 if i % 2 else 0)
        while x < 46:
            e = x + r.uniform(7, 10); m = (x + e) / 2; far = math.hypot(m / (R + 9.4), (zc - base + 6) / (26 + 8.6)) if zc > base - 6 else 9
            if far > .84 and zc + 1.6 < min(deck(x), deck(e)) - 1 and e < 47: B.box(m, -D / 2 + .4, zc, e - x - .7, 2.4, 4.8, r.choice(st), 1)
            x = e
    for i in range(16): x = -46 + 92 * (i + .5) / 16; a = math.atan(-.0136 * x); B.box(x, 0, deck(x) - .8, 6.1, D + 3.4, 2.6, B.mat(('#c98a52', '#b87a44', '#d49a62')[i * 7 % 3], .6, bump=.2), .8, rot=(0, -a, 0))
    wd = B.mat('#a8602f', .5, coat=.2)
    for k in (-1, 1):
        y = k * (D / 2 - .2)
        for x in (-42, -28, -14, 0, 14, 28, 42): B.box(x, y, deck(x) + 4.8, 3, 3, 11.6, wd, .8); B.ball(x, y, deck(x) + 11.4, 2.1, B.mat('#ffc24a', .35, coat=.5))
        B.tube([(x, y, deck(x) + 8.4) for x in range(-46, 47, 6)], 1.35, wd); B.tube([(x, y, deck(x) + 4.2) for x in range(-46, 47, 6)], .9, wd)
    tree(-34, 25, z(-34, 25), .95, seed=2); tree(35, 24, z(35, 24), .88, seed=7); bush(-30, -22, z(-30, -22), .82); bush(37, -14, z(37, -14), .7)
    for x, y, r_, k in [(20, -29, 2.6, 2), (-19, -30, 2.2, 4), (6, -30, 2, 5), (-24, -17, 2.2, 8)]: stone(x, y, z(x, y) + .8, r_, '#b4b2c0', k)
    bloom(29, -22, z(29, -22), '#ff7aa8', 1.2); bloom(-37, -12, z(-37, -12), '#ffd23e', 1.2)


def road():
    line = smooth_line([(-14, 62), (-12, 42), (0, 26), (10, 12), (8, -2), (-2, -18), (-4, -34), (-2, -50), (0, -64)], 12); W = 12.5; ln = [0]
    for a, b in zip(line, line[1:]): ln.append(ln[-1] + math.dist(a, b))
    def h(x, y): q, t = path_to(line, x, y); return .9 * (1 - step(W, W + 1.4, q)) + (1.5 * step(W + 4, W + 20, q)) + .5 * nz(x, y, 0, .1) * step(W, W + 4, q)
    def col(x, y):
        q, t = path_to(line, x, y); i = t * (len(line) - 1); s = ln[int(i)] + (ln[min(len(ln) - 1, int(i) + 1)] - ln[int(i)]) * (i % 1)
        if q > W + .4: return blend('#c8b08a', grass(x, y), step(W + .6, W + 2, q))[:3] + [0]
        c = blend('#5a6076', '#666c84', step(-.3, .3, nz(x, y, 0, .3))); c = blend(c, '#fff8ea', step(W - 2.6, W - 2.2, q) * (1 - step(W - .8, W - .4, q))); d = (1 - step(1.1, 1.5, q)) * step(.0, .5, 3.6 - abs((s % 12) - 6)); return blend(c, '#ffd23e', d)[:3] + [.12]
    land(47, 44, TOP2, h, col, seed=14, N=100, M=360, depth=11); z = lambda x, y: TOP2 + h(x, y)
    tree(-31, 14, z(-31, 14), 1.08, seed=4); tree(33, 24, z(33, 24), .95, seed=2); tree(-27, 31, z(-27, 31), .74, seed=8); bush(-28, -20, z(-28, -20), 1); bush(17, 36, z(17, 36), .8); bush(39, -4, z(39, -4), .75)
    x, y = 26, -17; q = z(x, y); B.cyl(x, y, q + 11, 1.3, 23, B.mat('#c9ccd8', .35, metal=.5), bevel=.2, n=20); B.box(x, y - 1.2, q + 25, 19, 2.6, 15, B.mat('#fffdf6', .4), 1.1 * 1); B.box(x, y - 2.1, q + 25, 16.4, 2.4, 12.4, B.mat('#1f78dc', .35, coat=.5), 1); B.flat([(-1.5, -4.6), (1.5, -4.6), (1.5, .4), (4.8, .4), (0, 5), (-4.8, .4), (-1.5, .4)], 1.6, B.mat('#ffffff', .5), y=y - 3.4, x=x, z=q + 25, bevel=.3)
    for x, y, r, k in [(-22, -29, 2.8, 2), (20, -30, 2.4, 4), (-20, 2, 2.2, 5)]: stone(x, y, z(x, y) + .8, r, '#b4b2c0', k)
    for x, y, c in [(-38, -4, '#ff7aa8'), (-33, -9, '#ffd23e'), (31, 4, '#ffffff'), (30, -27, '#ff7aa8'), (-16, -31, '#ffffff'), (23, 9, '#ffd23e')]: bloom(x, y, z(x, y), c, 1.2)


def house():
    land(47, 35, TOP, seed=15); wall = tints('wall', '#ffe2ae', rough=.6)[0]; roof = tints('roof', '#dc4e38', rough=.45, coat=.3); W, D, H = 50, 38, 29; white = B.mat('#fffaf0', .5)
    def one():
        B.box(0, 0, H / 2, W, D, H, wall, 1.); B.flat([(-W / 2, 0), (0, 27.4), (W / 2, 0)], D, wall, z=H - .4, bevel=.5); B.box(0, 0, 1.8, W + 2, D + 2, 4, B.mat('#b9aeb0', .8), .8)
        def rf():
            for k in (-1, 1): slope(D + 11, 32, 34.5, roof, side=k, rows=5, tile=7, seed=k + 5, thick=2.6)
            B.tube([(0, -D / 2 - 5.5, 1.4), (0, D / 2 + 5.5, 1.4)], 2.2, roof[0])
        B.group(rf, 0, 0, H + 29.4)
        for k in (-1, 1): a = math.atan2(34.5, 32); B.box(k * 16.4, -D / 2 - 4.6, H + 10.4, 45, 2, 3.6, white, .7, rot=(0, k * a, 0))          # white boards along the gable
        B.box(18, 5, H + 20, 9, 9, 22, B.mat('#c8684a', .75, stripes=('#b45638', .28, 'Z')), 1); B.box(18, 5, H + 31, 11.4, 11.4, 3, white, .8)
        door(0, -D / 2 - .4, 0, 13, 21, '#2f8f8a', '#fffaf0'); B.box(0, -D / 2 - 4, .9, 18, 7, 2.2, B.mat('#d8ccc0', .8), .7)
        for x in (-16.8, 16.8): window(x, -D / 2 - .5, 15, 8, 9.6, '#6cc4f0'); B.box(x, -D / 2 - 2.6, 7.4, 12, 4, 3, B.mat('#9a5c30', .6), .8); [B.ball(x + i * 3.2, -D / 2 - 3, 9.6, 1.7, B.mat(('#ff6a94', '#ffd23e', '#ff6a94')[i + 1], .5)) for i in (-1, 0, 1)]
        B.group(lambda: window(0, 0, 15, 13, 10, '#6cc4f0', sill='#9a5c30'), W / 2 + .5, 0, 0, rot=(0, 0, pi / 2))
        B.cyl(0, -D / 2 - .5, H + 9, 5.8, 2.4, white, bevel=.7, rot=(pi / 2, 0, 0)); B.cyl(0, -D / 2 - 1.3, H + 9, 4.3, 2.4, B.mat('#6cc4f0', .12, coat=1), bevel=.3, rot=(pi / 2, 0, 0)); B.box(0, -D / 2 - 2.4, H + 9, 1, 1, 8.4, white, .2); B.box(0, -D / 2 - 2.4, H + 9, 8.4, 1, 1, white, .2)
    B.group(one, 0, 3, TOP, s=.94, rot=(0, 0, -.45))
    for x, y in [(-11, -24), (-15.5, -30.6)]: B.cyl(x, y, TOP + .3, 3.7, 1.4, B.mat('#e0d2c0', .8), bevel=.5, n=9)
    bush(-35, -12, TOP, .95); bush(37, -6, TOP, .85); bush(25, -21, TOP, .7); bloom(-26, -23, TOP, '#ff7aa8', 1.15); bloom(8, -31, TOP, '#ffd23e', 1.15); bloom(14, -28, TOP, '#ffffff', 1.05); tuft(-2, -31, TOP)


def castle():
    land(49, 36, TOP, seed=16); m = B.mat('#cdc3de', .6, bump=.15); lt = B.mat('#dfd8ec', .6); dk = B.mat('#a594c4', .7); pu = [B.mat(c, .4, coat=.4) for c in ('#7a4fc8', '#6c43b8', '#8a5fd8')]; r = random.Random(6)
    def bricks(R, z0, z1, n=9):          # a few stones that stand out of the wall
        for i in range(n): a = -pi / 2 + r.uniform(-1.3, 1.3); z = r.uniform(z0, z1); B.box(cos(a) * R, sin(a) * R, z, 5.4, 1.5, 2.9, dk if i % 3 else lt, .7, rot=(0, 0, a + pi / 2))
    def crown(R, z, n, w=3.4, h=5):
        B.cyl(0, 0, z - 1.6, R + 1.4, 4, lt, bevel=.8)
        for i in range(n): a = 2 * pi * (i + .5) / n - pi / 2; B.box(cos(a) * (R - .6), sin(a) * (R - .6), z + h / 2 - .4, w, 3.6, h, lt, .9, rot=(0, 0, a + pi / 2))
    def turret(x, y, R, H, C, win=True):
        def f():
            B.cyl(0, 0, H / 2, R, H, m, R * .95, .6); B.cyl(0, 0, 2, R + 1.4, 4.4, dk, bevel=.9); B.lathe([(R * .9, -4), (R + 2, 0), (R + 2.2, 3.4), (R, 4)], lt, z=H, curve=False)
            B.lathe([(0, 1), (R + 4.4, 1.2), (R + 4.6, 2.6), (R * .74, C * .36), (R * .36, C * .7), (.7, C)], pu[0], z=H + 2.4); [B.lathe([(R * q + 4.8 * (1 - t), -1.1), (R * q + 5 * (1 - t), .3), (R * q + 3.6 * (1 - t), 1.1)], pu[2], z=H + 2.4 + C * t, n=40) for t, q in ((.05, .96),)]
            B.ball(0, 0, H + C + 3, 1.9, B.mat('#ffcf4a', .3, metal=.5)); bricks(R - .1, 8, H - 8, 6)
            if win: window(0, -R + .1, H - 12, 5, 9, '#4d3a78', '#fffdf8', arch=True, bars=False)
        B.group(f, x, y, 0, rot=(0, 0, .22))
    def one():
        turret(-25, 17, 8.5, 45, 22, False); turret(25, 17, 8.5, 45, 22, False)
        def keep(): B.cyl(0, 0, 26, 12.5, 52, m, 12, .6); crown(12.6, 53, 9); bricks(12.3, 34, 46, 5); window(0, -12.4, 44, 5.4, 8, '#4d3a78', '#fffdf8', arch=True, bars=False)
        B.group(keep, 0, 12, 0, rot=(0, 0, .22)); pole(0, 12, 52, 24, 1.2)
        B.box(0, 0, 14, 50, 34, 28, m, 1); B.box(0, 0, 2, 52, 36, 4.4, dk, .9)
        for y in (-17,): 
            for i in range(7): B.box(-21 + i * 7, y + 1, 30.4, 4.4, 4, 5.6, lt, .9)
            B.box(0, y + .6, 27, 50, 4.6, 3.4, lt, .9)
        for i in range(5): B.box(25 - 1, -12 + i * 6.6, 30.4, 4, 4.2, 5.6, lt, .9)
        for x, z in [(-14, 9), (13.5, 20), (-12.5, 21), (14.5, 8.5), (16, 13)]: B.box(x, -17, z, 5.4, 1.6, 2.9, dk, .7)
        door(0, -17.6, 0, 15, 21, '#9a5c30', '#a594c4', knob=0)
        for z in (5, 13): B.box(0, -20.2, z, 13.6, .8, 1.5, B.mat('#4a4458', .4, metal=.6), .3)
        turret(-27, -15, 9.4, 36, 23); turret(27, -15, 9.4, 36, 23)
    B.group(one, 0, 4, TOP, s=.9, rot=(0, 0, -.22))
    for x, y in [(-6, -24.6), (-9, -31.6)]: B.cyl(x, y, TOP + .3, 4, 1.4, B.mat('#e6dccf', .8), bevel=.5, n=9)
    bush(-40, -10, TOP, .72); bush(41, -14, TOP, .75); bloom(-24, -27, TOP, '#ff7aa8', 1.2); bloom(18, -29, TOP, '#ffd23e', 1.2); bloom(27, -25, TOP, '#ff7aa8', 1.1); tuft(8, -32, TOP)


# ---------------------------------------------------------------- the parts that move
def cloth(phase):
    """A pennant in the wind, its pole at (0, 0): 6 pictures of one wave."""
    def f():
        m = tints('col', '#ee3f34', rough=.5, coat=.2)[0]; n, k, vs, fs = 24, 8, [], []
        for i in range(n + 1):
            t = i / n; y = -4.4 * t ** .6 * sin(t * 6.4 - phase * 2 * pi / 6); d = 2.3 * t * sin(t * 5 - phase * 2 * pi / 6 + 1)
            for j in range(k + 1): s = j / k * 2 - 1; vs.append((1 + 19 * t, y, d - 6.4 * s * (1 - t * .93) - .6 * t))
        for i in range(n):
            for j in range(k): a = i * (k + 1) + j; fs.append((a, a + 1, a + k + 2, a + k + 1))
        me = bpy.data.meshes.new('f'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, m); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = 1.3; s.offset = 0; B._bevel(o, .4, 2)
    return f


def puff():
    B.blob([(0, 0, 0, 13), (-9, -2, -3, 9), (9, -1, -3.6, 9.4), (4, -4, 6, 9), (-5, -3, 6, 8)], B.mat('#dcdce6', .9), res=1.2)


MAIN = {'hill': (hill, P1), 'mountain': (mountain, P1), 'river': (river, P2), 'cave': (cave, P1), 'shelter': (shelter, P1), 'field': (field, P2), 'tower': (tower, P1), 'lake': (lake, P3), 'forest': (forest, P1), 'school': (school, P1), 'beach': (beach, PB), 'hut': (hut, P1), 'bridge': (bridge, P4), 'road': (road, P2), 'house': (house, P1), 'castle': (castle, P1)}
PARTS = {'roof~arrow': (arrow3, 12), 'hut~puff': (puff, 10), **{f'pennant~{i}': (cloth(i), 14) for i in range(6)}}
ALL = {**MAIN, **PARTS}

if __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2].split(',') if len(sys.argv) > 2 else list(ALL)
    for n in names:
        f, p = ALL[n]; small = n in PARTS; print(n, flush=True); B.render(n, f, out, pitch=p, box=(-30, -30, 30, 30) if small else (-70, -70, 70, 70), outline=0 if n == 'hut~puff' else 1.1, light=.94)
