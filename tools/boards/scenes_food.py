"""Backgrounds of the Seaside Cafe (six levels) and of Hana's Harvest (the map, the little orchard, the fair).

  tools/boards/blend.sh tools/boards/scenes_food.py [name,...]      (OUT=<folder> for a preview, PX=1 SAMPLES=10)

The numbers `by` in this file are those of the board: y from the TOP of the picture, as in cafe_art.js. top(by) gives the line from the bottom."""
import math, os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, random
import b3d as B, scene as S
from mathutils import Vector
sin, cos, pi = math.sin, math.cos, math.pi
M = B.mat
_blob, _count = B.blob, [0]
def blob(*a, **k):
    """Metaballs with the same first name melt together and take one colour (white trees next to white clouds): every blob gets a name of its own."""
    o = _blob(*a, **k); _count[0] += 1; o.name = 'blob_%s_' % ''.join(chr(97 + int(q)) for q in str(_count[0])); return o
B.blob = blob


# ---------------------------------------------------------------- places and small helpers
def top(by): return S.T['h'] - by
def zat(by, y): a = math.radians(S.T['pitch']); return (top(by) - y * sin(a)) / cos(a)          # how high a thing is that is seen on the line by and stands y away
def yat(by, z=0.): a = math.radians(S.T['pitch']); return (top(by) - z * cos(a)) / sin(a)       # how far away it is when it lies z high
def stage(*a, **k):
    """S.stage, but the ground is flat to the light: with smooth corners a big ground got darker and darker towards the horizon."""
    S.stage(*a, **k); o = bpy.data.objects.get('ground')
    if o:
        for p in o.data.polygons: p.use_smooth = False
def link(nt, a, b): nt.links.new(a, b)
def slab(*a):
    """A box with sharp edges and flat faces: walls, grounds."""
    o = B.box(*a, 0)
    for p in o.data.polygons: p.use_smooth = False
    return o


def grad(cols, axis, rough=.6, coat=0., bump=0., bump_size=6., glow=0.):
    """A colour that changes along a direction of the world: cols [(place, '#colour'), ...], axis 0 x, 1 y, 2 z."""
    m = bpy.data.materials.new('grad'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; I = b.inputs; I['Roughness'].default_value = rough; I['Coat Weight'].default_value = coat
    g = nt.nodes.new('ShaderNodeNewGeometry'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); link(nt, g.outputs['Position'], s.inputs[0]); lo, hi = cols[0][0], cols[-1][0]
    r = nt.nodes.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = lo; r.inputs['From Max'].default_value = hi; link(nt, s.outputs[axis], r.inputs['Value']); c = nt.nodes.new('ShaderNodeValToRGB'); link(nt, r.outputs[0], c.inputs[0]); e = c.color_ramp.elements
    while len(e) < len(cols): e.new(.5)
    for q, (p, h) in zip(e, sorted(cols)): q.position = (p - lo) / (hi - lo); q.color = B.lin(h)
    link(nt, c.outputs[0], I['Base Color'])
    if glow: link(nt, c.outputs[0], I['Emission Color']); I['Emission Strength'].default_value = glow
    if bump:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bump_size * .04; n.inputs['Detail'].default_value = 3; link(nt, g.outputs['Position'], n.inputs['Vector']); k = nt.nodes.new('ShaderNodeBump'); k.inputs['Strength'].default_value = bump; k.inputs['Distance'].default_value = 2.; link(nt, n.outputs['Fac'], k.inputs['Height']); link(nt, k.outputs[0], I['Normal'])
    return m


def gingham(a='#fffdf6', b='#f0a08c', step=40., rough=.85):
    """A cloth with checks: pale stripes both ways, darker where they cross."""
    m = bpy.data.materials.new('cloth'); m.use_nodes = True; nt = m.node_tree; I = nt.nodes['Principled BSDF'].inputs; I['Roughness'].default_value = rough
    g = nt.nodes.new('ShaderNodeUVMap'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); link(nt, g.outputs[0], s.inputs[0]); parts = []
    for ax in (0, 1):
        q = nt.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = 2 * pi / step; link(nt, s.outputs[ax], q.inputs[0]); w = nt.nodes.new('ShaderNodeMath'); w.operation = 'SINE'; link(nt, q.outputs[0], w.inputs[0])
        r = nt.nodes.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .28; r.inputs['From Max'].default_value = .36; r.inputs['To Max'].default_value = .5; link(nt, w.outputs[0], r.inputs['Value']); parts.append(r)
    t = nt.nodes.new('ShaderNodeMath'); link(nt, parts[0].outputs[0], t.inputs[0]); link(nt, parts[1].outputs[0], t.inputs[1]); x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value = B.lin(a); x.inputs[7].default_value = B.lin(b); link(nt, t.outputs[0], x.inputs[0]); link(nt, x.outputs[2], I['Base Color']); return m


def sheet(fn, m, nu=80, nv=24, thick=1.2):
    """A piece of cloth: fn(u, v) -> (x, y, z), its own length gives the checks (UV in units)."""
    vs = [Vector(fn(i / nu, j / nv)) for j in range(nv + 1) for i in range(nu + 1)]; fs = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]
    me = bpy.data.meshes.new('sheet'); me.from_pydata(vs, [], fs); uv = me.uv_layers.new(name='uv'); L = [0.]
    for j in range(nv): L.append(L[-1] + (vs[(j + 1) * (nu + 1) + nu // 2] - vs[j * (nu + 1) + nu // 2]).length)
    for lp in me.loops: j, i = divmod(lp.vertex_index, nu + 1); uv.data[lp.index].uv = (vs[lp.vertex_index].x, L[j])
    me.update(); o = B._add(me, m); q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = thick; return o


def cloth(x0, x1, yb, yf, zt, drop, m, flare=4., folds=14, deep=2., nu=240, thick=1.4):
    """A table cloth in one piece: along the top (yb is far, yf is near), round the front edge and down in folds."""
    rows = [(yb + .5, zt - 7, 0), (yb + .45, zt - .4, 0), (yb + .1, zt, 0), (yb - .7, zt, 0)] + [(yb + (yf + 3 - yb) * i / 8, zt, 0) for i in range(1, 9)] + [(yf + 3 - 3.4 * sin(a), zt - 3.4 * (1 - cos(a)), 0) for a in (.5, 1., 1.4)] + [(yf - .6 - 1.4 * i / 10, zt - 3.4 - (drop - 3.4) * i / 10, i / 10) for i in range(11)]
    w = x1 - x0
    def f(u, v): y, z, k = rows[round(v * (len(rows) - 1))]; q = sin(u * folds * 2 * pi) * .7 + sin(u * folds * 3.1 + 1) * .3; return (x0 + w * u + (u - .5) * 2 * flare * k, y - deep * k * (1.1 + q), z - 1.7 * k * q)
    return sheet(f, m, nu, len(rows) - 1, thick)


def lying(pts, z, depth, m, bevel=1.):
    """A flat shape that lies on the ground: pts [(x, y), ...]."""
    return B.flat(pts, depth, m, y=0, z=z, bevel=bevel, rot=(-pi / 2, 0, 0))


def planks(x0, x1, y0, y1, z, n, cols, along='x', gap=1.4, thick=10, rough=.55, coat=.2, seed=2):
    """Boards side by side; z is their top. along: the way they run."""
    slab((x0 + x1) / 2, (y0 + y1) / 2, z - 3 - thick / 2, x1 - x0 - 2, y1 - y0 - 2, thick, M(B.darker(cols[0], .3), .9)); rnd = random.Random(seed); d = ((y1 - y0) if along == 'x' else (x1 - x0)) / n
    for i in range(n):
        c = cols[i % len(cols)]; m = M(c, rough, coat=coat, bump=.22, bump_size=3 + i * .001, second=B.darker(c, .1))
        if along == 'y': B.box(x0 + d * (i + .5), (y0 + y1) / 2, z - thick / 2, d - gap, y1 - y0, thick, m, 1.4); continue
        cut = x0 + (x1 - x0) * (.2 + .6 * rnd.random()); y = y0 + d * (i + .5)
        for a, b in ((x0, cut), (cut, x1)): B.box((a + b) / 2, y, z - thick / 2, b - a - .5, d - gap, thick, m, 1.4)


def upright(x0, x1, z0, z1, y, n, cols, gap=1.2, thick=8, rough=.6):
    """Boards that stand side by side in front of a wall."""
    d = (x1 - x0) / n
    for i in range(n): c = cols[i % len(cols)]; B.box(x0 + d * (i + .5), y, (z0 + z1) / 2, d - gap, thick, z1 - z0, M(c, rough, coat=.15, bump=.2, bump_size=3 + i * .001, second=B.darker(c, .1)), 1.6)


# ---------------------------------------------------------------- the sea and what stands by it
SEA = {'day': ('#2b8fcb', '#46b4dc', '#8fe3df'), 'gold': ('#3d86b4', '#64b0c4', '#bfe6cf'), 'dusk': ('#5a6fb6', '#8a86c8', '#f0b4b4')}
def sea(by_far, by_shore, by_near, mood='day', x0=-40, x1=600, amp=5, far=9000):
    """Water from the horizon to the shore, foam, wet and dry sand. by_near: where the sand ends."""
    a, b, c = SEA[mood]; yh, ys, yn = yat(by_far), yat(by_shore), yat(by_near); k = 1 / sin(math.radians(S.T['pitch']))
    slab((x0 + x1) / 2, (yh + ys - 60 * k) / 2, -6, x1 - x0 + 400, yh - ys + 60 * k, 12, grad([(ys - 8 * k, c), (ys + 10 * k, b), (yh, a)], 1, rough=.4, coat=.15, bump=.3, bump_size=1.6, glow=.42))
    wave = lambda x, q=0.: ys + k * (amp * sin(x * .021 + 1. + q) + amp * .4 * sin(x * .053 + q * 2))
    def beach(d, z, m, h=5): lying([(x0 - 60, yn - 40), (x1 + 60, yn - 40)] + [(x, wave(x) + d * k) for x in range(int(x1) + 60, int(x0) - 61, -8)], z, h, m, .4)
    sand = {'day': '#f7dfab', 'gold': '#f6d39c', 'dusk': '#e8c0a4'}[mood]
    beach(2.6, .4, M(B.darker(sand, .22), .5, coat=.3)); beach(0, 2.4, M(sand, .95, bump=.35, bump_size=4, second=B.lighter(sand, .3)))
    f = M('#ffffff', .7, glow=.12)
    for q, d, r in ((0, 4.2, 5.), (.5, 9.5, 2.6)): o = B.tube([(x, wave(x, q) + d * k, 1.6) for x in range(int(x0), int(x1) + 1, 14)], r, f); o.scale = (1, 1, .34); o.location.z = 1.2


def boat(x, by, s=1., col='#e2503c'):
    y = yat(by); B.lathe([(0, 0), (9 * s, 1 * s), (13 * s, 6 * s), (13.4 * s, 8 * s), (11.6 * s, 8 * s), (0, 5 * s)], M(col, .4, coat=.6), x, y, 0).scale = (1, .42, 1)
    B.cyl(x, y, 22 * s, .8 * s, 34 * s, M('#8a5a34', .6)); w = M('#fffdf4', .8, glow=.08); B.flat([(1.5, 10), (16, 11), (1.5, 38)], 1.6, w, x=x, y=y, bevel=.5).scale = (s, s, s); B.flat([(-1.5, 12), (-11, 13), (-1.5, 33)], 1.6, M('#ffd9a0', .8), x=x, y=y, bevel=.5).scale = (s, s, s)


def lighthouse(x, by, h=60, green='#6fae78'):
    """On its green islet."""
    y = yat(by) - 60; z = 0; R = h * .75; B.ball(x, y + 8, -R * .16, R, M(green, .9, bump=.5, bump_size=4, second=B.lighter(green, .2)), 1.35, .5, .42); B.ball(x - R * .95, y - 5, 0, R * .22, M('#a7a0a4', .9, bump=.5), 1.3, 1, .8); B.ball(x + R * .95, y - 8, 0, R * .2, M('#b4adb0', .9, bump=.5), 1.5, 1, .7); B.ball(x + R * .72, y - 14, 0, R * .13, M('#a7a0a4', .9, bump=.5), 1.3, 1, .8)
    H = S.up(h); W, Q = M('#fffdf8', .6, coat=.3), M('#e2503c', .5, coat=.4); z = R * .2; r = lambda t: h * (.13 - .045 * t)
    for i in range(5): a, b = i / 5 * .74, (i + 1) / 5 * .74; B.cyl(x, y, z + H * (a + b) / 2, r(a), H * (b - a), Q if i % 2 else W, r2=r(b), bevel=.2)
    B.cyl(x, y, z + H * .75, h * .13, H * .03, M('#5a5460', .5), bevel=.4); B.cyl(x, y, z + H * .82, h * .062, H * .12, M('#ffe28a', .3, glow=.7)); B.lathe([(h * .11, 0), (h * .07, h * .07), (h * .012, h * .12), (0, h * .15)], Q, x, y, z + H * .88)


def parasol(x, by, h, r, a='#f2a03a', b='#fff6e4', lean=0., n=10, z0=0., y=None):
    """A beach umbrella; its foot on the line by."""
    y = yat(by, z0) if y is None else y; H = S.up(h); wood = M('#c98a4e', .5, coat=.3)
    def make():
        B.cyl(0, 0, H * .5, r * .028, H, wood); B.ball(0, 0, H + 1, r * .055, M(a, .4, coat=.4)); mats = (M(a, .75, bump=.1), M(b, .8, bump=.1))
        for k in range(n):
            vs, fs, w, q = [], [], 6, 8
            for j in range(q + 1):
                t = j / q; R, zz = r * sin(t * 1.35) / sin(1.35), H - r * .52 * (1 - cos(t * 1.35)) / (1 - cos(1.35))
                for i in range(w + 1): u = i / w; g = 1 - .06 * t * sin(u * pi); f = (k + u) * 2 * pi / n; vs.append((R * g * cos(f), R * g * sin(f), zz + 2.2 * t * sin(u * pi) * r / 60 - (r * .07 * sin(u * pi) if j == q else 0)))
            for j in range(q):
                for i in range(w): fs.append((j * (w + 1) + i, j * (w + 1) + i + 1, (j + 1) * (w + 1) + i + 1, (j + 1) * (w + 1) + i))
            me = bpy.data.meshes.new('gore'); me.from_pydata(vs, [], fs); o = B._add(me, mats[k % 2]); q2 = o.modifiers.new('t', 'SOLIDIFY'); q2.thickness = 1.
    return B.group(make, x, y, z0, 1., (0, lean, .2))


def awning(x0, x1, by0, by1, y, n, a='#2f97ad', b='#fffaf0', out=34, rail=True):
    """A striped roof of cloth with round ends; it comes out of the wall at y towards us, from the line by0 down to by1 (the tips)."""
    w = (x1 - x0) / n; yf = y - out; zt, zb = zat(by0, y), zat(by1, yf) + w * .36
    for i in range(n):
        m = M(a if i % 2 == 0 else b, .8, bump=.12, bump_size=8); X = x0 + w * (i + .5); L = math.hypot(out, zt - zb); an = math.atan2(zt - zb, out)
        B.box(X, (y + yf) / 2, (zt + zb) / 2, w - .3, L, 2.2, m, .8, rot=(an, 0, 0))
        B.flat([(-w / 2 + .15, 1), (w / 2 - .15, 1)] + [(cos(t / 10 * pi) * (w / 2 - .15), -w * .36 * (sin(t / 10 * pi) ** .8) - 1.5) for t in range(0, 11)], 2., m, x=X, y=yf, z=zb, bevel=.6)
    if rail: B.cyl((x0 + x1) / 2, y, zt + 1, 2.6, x1 - x0 + 6, M('#b97a44', .5, coat=.3), rot=(0, pi / 2, 0))


# ---------------------------------------------------------------- things of a kitchen and a room
def pot_plant(x, y, z, s=1., pot='#e8744e', leaf='#58b04a', flower=None):
    B.lathe([(0, 0), (6.4 * s, 0), (8.6 * s, 11 * s), (9.6 * s, 11 * s), (9.6 * s, 14 * s), (8 * s, 14 * s), (0, 12 * s)], M(pot, .6, coat=.3), x, y, z, curve=False); g = M(leaf, .55, coat=.2)
    for i in range(11):
        a, q = i * 2.4, .4 + .6 * ((i * 7) % 5) / 4; o = B.ball(0, 0, 9 * s, 1, g, 3.4 * s, 1.1 * s, 9.5 * s); e = bpy.data.objects.new('e', None); bpy.context.scene.collection.objects.link(e); o.parent = e; e.location = (x, y, z + 12 * s); e.rotation_euler = (0, q * .95, a)
    if flower:
        for i in range(5): B.ball(x + cos(i * 1.3) * 10 * s, y - 6 * s, z + (25 + 5 * sin(i * 2.2)) * s, 3.4 * s, M(flower, .5, coat=.2))


def jar(x, y, z, s, fill, lid='#d9a25e', h=1.):
    B.lathe([(0, 0), (8 * s, 0), (9 * s, 2 * s), (9 * s, 18 * s * h), (6.8 * s, 21 * s * h), (0, 21 * s * h)], M(fill, .35, coat=1), x, y, z); B.cyl(x, y, z + 23 * s * h, 7.6 * s, 4.4 * s, M(lid, .5, coat=.3)); B.box(x, y - 9 * s, z + 10 * s * h, 9 * s, 1.6, 7 * s, M('#fff8e6', .8), .6)


def mug(x, y, z, s, col): B.lathe([(0, 0), (6 * s, 0), (6.8 * s, 1.5 * s), (6.8 * s, 12 * s), (5.6 * s, 12 * s), (5.4 * s, 3 * s), (0, 2 * s)], M(col, .3, coat=1), x, y, z); B.ring(x + 7.4 * s, y, z + 6.4 * s, 3.4 * s, 1.1 * s, M(col, .3, coat=1), rot=(pi / 2, 0, 0))


def pan(x, y, z, r, col='#c9713e', rot=0.):
    """Hangs on a hook with its open side to the wall."""
    m = M(col, .28, metal=.75, coat=.3); B.group(lambda: (B.cyl(0, 0, -r * 1.5, r, r * .34, m, rot=(pi / 2, 0, 0), bevel=r * .12), B.tube([(0, 0, -r * .6), (0, -1, 0)], [r * .15, r * .12], M('#6a4a3a', .5)), B.ring(0, -1, 2, 2.4, .8, M('#d8c08a', .3, metal=.8), rot=(pi / 2, 0, 0))), x, y, z, 1., (0, rot, 0))


def bunting(x0, x1, by, sag, n, y, size=11, cols=('#ea5240', '#ffc93a', '#45a6dc', '#69c04c', '#e678b6')):
    at = lambda u: (x0 + (x1 - x0) * u, y, zat(by + sin(u * pi) * sag, y)); B.tube([at(i / 14) for i in range(15)], .9, M('#fff4dc', .8))
    for i in range(n): X, Y, Z = at((i + .5) / n); s = size; B.flat([(-s * .72, 1), (s * .72, 1), (s * .1, -s * 1.35), (-s * .1, -s * 1.35)], 1.8, M(cols[i % len(cols)], .7, bump=.1), x=X, y=Y - 1, z=Z, bevel=.6, rot=(0, (.5 - (i + .5) / n) * -.14, 0))


def tiles(x0, x1, by0, by1, y, col, other, w=44, h=22, back='#fbfbf4'):
    """A wall of glazed tiles, by0 its top line."""
    z1, z0 = zat(by0, y), zat(by1, y); slab((x0 + x1) / 2, y + 8, (z0 + z1) / 2, x1 - x0, 10, z1 - z0, M(back, .9, glow=.25)); ms = [M(col, .38, coat=.5), M(B.mix(col, other, .35), .38, coat=.5), M(other, .38, coat=.5)]; j = 0; z = z1
    while z > z0:
        x = x0 - (w / 2 if j % 2 else 0); i = 0
        while x < x1: a, b = max(x, x0), min(x + w, x1); k = (i * 7 + j * 11) % 13; (b - a > 5) and B.box((a + b) / 2, y, z - h / 2, b - a - 1.5, 5, h - 1.5, ms[2 if k == 3 else 1 if k in (6, 9) else 0], 1.5); x += w; i += 1
        z -= h; j += 1


# ================================================================ the kitchen: all levels
def kitchen(mood='day'):
    """The window to the sea (7..219, down to by 337), the counter with its top on by 337..362, the tiles and the work top (by 480)."""
    party = mood == 'dusk'; stage(sky={'day': ('#2f9fe4', '#e6f8f8', .47), 'gold': ('#f0a060', '#fff0c0', .47), 'dusk': ('#6a5cc0', '#ffc8b4', .47)}[mood], ground=None, sun={'day': 1., 'gold': .96, 'dusk': .94}[mood])
    sea(251, 297, 345, mood, -30, 300, amp=4); F = 2600
    if mood == 'day': B.ball(186, F, zat(176, F), 15, M('#ffe27a', .5, glow=1.1)); S.cloud(118, top(172), .62)
    elif mood == 'gold': B.ball(150, F, zat(226, F), 19, M('#fff0b4', .5, glow=1.2)); S.cloud(112, top(176), .6); S.cloud(202, top(170), .4)
    else: B.ball(176, F, zat(180, F), 13, M('#fff4d0', .5, glow=.9)); S.cloud(118, top(176), .6)
    lighthouse(190, 250, 50)
    S.palm(26, top(330), 150, -.05); S.palm(66, top(322), 62, .06); parasol(198, 330, 44, 27, *(('#f2963a', '#fff6e4') if mood != 'gold' else ('#e2563e', '#fff0d8'))); B.ball(168, yat(334), 5, 6, M('#ffffff', .4, coat=.6)); B.ball(168, yat(334) - 2, 5.6, 5.8, M('#e8503c', .4, coat=.6), .5, 1, 1)
    # the wall: glazed tiles on the right, a wooden frame round the window
    wall, other = {'day': ('#eef7f2', '#c3e6e2'), 'gold': ('#faf0de', '#f6dcb4'), 'dusk': ('#f9ebe6', '#f4cbc6')}[mood]; tiles(224, 570, -10, 490, 300, wall, other); tiles(-40, 224, -10, 95, 300, wall, other)
    fr = '#c98d52'; wood = M(fr, .5, coat=.35, bump=.2, bump_size=3, second=B.darker(fr, .12)); z1 = zat(337, 90)
    for x in (.5, 225.5): light(B.box, x, 90, (zat(96, 90) + z1) / 2, 13, 26, zat(96, 90) - z1 + 30, wood, 2.6)
    light(B.box, 113, 90, zat(105, 90), 244, 30, 16, wood, 3)
    # the counter with its top, boards and a rail
    zt = zat(337, 106); B.box(113, 45, zt - 5, 236, 122, 10, M('#f3d3a0', .42, coat=.5, bump=.12, bump_size=2, second='#ecc488'), 3.4); C = ('#b87642', '#c0804a', '#b27040')
    slab(113, 2, (zt - 32) / 2, 236, 8, zt + 8, M('#8a5228', .9)); upright(-6, 232, -20, zt - 12, -4, 7, C); B.box(113, -9, zat(549, -9), 240, 8, 14, M('#96592c', .6, coat=.2), 2); B.box(113, -9, zat(374, -9), 238, 7, 8, M('#d59a5e', .5, coat=.3), 2)
    # a shelf over the work: seen while a plate is checked
    ys, zs = 276, zat(156, 276); B.box(398, ys, zs - 4, 300, 40, 7, M('#c98d52', .5, coat=.3, bump=.2, second='#ba7e44'), 2)
    for x, c, h in ((262, '#f2b43c', 1.), (284, '#e2543e', .8), (305, '#7cba4a', 1.1)): jar(x, ys, zs, 1., c, h=h)
    for i, c in enumerate(('#3f9cc0', '#fff4e0', '#f29a6a')): mug(335 + i * 21, ys, zs, 1.05, c)
    pot_plant(424, ys, zs, 1.15, flower=None if mood == 'day' else '#ffb03a')
    for i in range(5): B.cyl(458, ys, zs + 2 + i * 3, 15 - i * .3, 2.4, M(('#ffffff', '#8fd0dc')[i % 2], .3, coat=1), bevel=1)
    jar(486, ys, zs, 1.1, '#f6e2b0'); jar(511, ys, zs, .95, '#8a4a2a', h=1.1); B.lathe([(0, 0), (9, 0), (11, 10), (7, 22), (6, 26), (8, 29)], M('#f4c04a', .3, coat=1), 537, ys, zs)
    # the work top
    yf, yb, z = 6, 306, None; z = zat(480, yb); planks(228, 572, yf, yb, z, 6, ('#eac692', '#e2b87e', '#eecd9c'), thick=16); B.box(400, yf - 2, z - 8, 350, 8, 22, M('#d19a5c', .5, coat=.3), 3)
    if party: bunting(8, 218, 119, 15, 8, 74, 11)


# ================================================================ level 4: the terrace with the long table
def terrace():
    stage(sky=('#2c9ae2', '#def4f8', .45), ground=None); sea(247, 296, 356, 'day', amp=3); F = 2200
    B.ball(470, F, zat(170, F), 17, M('#ffe27a', .5, glow=1.1)); S.cloud(150, top(168), .8, F); S.cloud(300, top(152), .6, F); S.cloud(386, top(200), .7, F); lighthouse(446, 246, 62); boat(196, 262, .8, '#f2b23a'); boat(330, 256, .55)
    S.palm(20, top(344), 178, .03); S.palm(545, top(346), 164, -.04); S.palm(76, top(338), 90, -.08); parasol(284, 312, 52, 30, '#f2963a')
    # the deck, a white railing with flower boxes
    y1 = yat(346); planks(-30, 590, -30, y1, 4.6, 9, ('#f0c48c', '#e9b87c', '#f4cd9a'), thick=12); W = M('#fffaf0', .5, coat=.4); yr = y1 - 8
    for i in range(15): B.box(i * 40 + 0, yr, 24, 6.4, 6.4, 48, W, 1.8); B.ball(i * 40, yr, 51, 4.4, W)
    for z in (15, 42): B.box(280, yr, z, 600, 6, 5.4, W, 1.6)
    for x in (60, 180, 380, 500):
        B.box(x, yr - 13, 36, 58, 14, 13, M('#c67c4a', .6, coat=.2), 2.4)
        for k in range(9): B.ball(x - 25 + k * 6.2, yr - 14 + (k % 3) * 2, 45 + (k * 5 % 4), 5.4, M(('#58ae4a', '#68ba52')[k % 2], .7)); k % 2 or B.ball(x - 25 + k * 6.2, yr - 20, 48 + (k % 4), 3.6, M(('#f0648a', '#ffd04a', '#ffffff')[k // 2 % 3], .5, coat=.3))
    awning(-6, 566, 84, 131, 330, 16, out=70)
    for x in (4, 556): B.cyl(x, 300, 170, 5, 360, M('#fffaf0', .5, coat=.4))
    # the table: the cloth lies on by 373 .. 462 and hangs down in front
    yf = 40; zt = zat(462, yf); yb = yat(373, zt); cl = gingham('#fbf3e6', '#f2a898', 41.6)
    cloth(14, 546, yb, yf, zt, 27, cl)
    for x in (44, 516): B.tube([(x, yf + 14, zt - 12), (x, yf + 14, 2)], [8, 5.4], M('#a8683a', .5, coat=.3)); B.tube([(x, yb - 14, zt - 12), (x, yb - 14, 2)], [8, 5.4], M('#a8683a', .5, coat=.3))


# ================================================================ level 6: the party room, and the same room with the three hiding places
def room(windows=True):
    """Warm wall with soft stripes, white panels below, a floor of boards from by 396."""
    stage(sky=('#5c66c4', '#ffc9a4', .52), ground=None, sun=.97); y = yat(396); H = lambda by: zat(by, y); holes = (92, 468) if windows else ()
    def wall(x0, x1, by0, by1):
        if x1 <= x0: return
        n = max(1, round((x1 - x0) / 28)); d = (x1 - x0) / n
        for i in range(n): slab(x0 + d * (i + .5), y + 6, (H(by0) + H(by1)) / 2, d + .1, 10, H(by0) - H(by1), M('#ffe9bc' if round((x0 + d * i) / 28) % 2 else '#fff1d0', .9))
    xs = [-14] + [q for c in holes for q in (c - 42, c + 42)] + [574]
    for a, b in zip(xs[::2], xs[1::2]): wall(a, b, -10, 332)
    for c in holes: wall(c - 42, c + 42, -10, 170); wall(c - 42, c + 42, 296, 332)
    P = M('#fffaf0', .6, coat=.25); slab(280, y + 4, (H(332) + H(396)) / 2, 600, 12, H(332) - H(396), P); B.box(280, y - 3, H(332), 600, 10, 6, P, 2.4); B.box(280, y - 4, H(391), 600, 9, 11, P, 2.4)
    for i in range(8): B.box(35 + i * 70, y - 2.6, (H(341) + H(379)) / 2, 58, 2, H(341) - H(379), M('#fff3dc', .7), .9)
    planks(-30, 590, -40, y, 0, 8, ('#cf935a', '#c78a52', '#d69c64'), thick=12)
    if windows:
        F = y + 900; lying([(-100, y + 200), (700, y + 200), (700, y + 1600), (-100, y + 1600)], zat(262, y + 1600) - 6, 8, grad([(y, '#e8a6b0'), (y + 1600, '#6f78c0')], 1, rough=.3, coat=.3, bump=.3, bump_size=1.4)); W = M('#fffaf0', .5, coat=.4); B.ball(104, F, zat(232, F), 12, M('#ffe9b0', .5, glow=1.2))
        for c in holes:
            for k in (-1, 1): B.box(c + k * 42, y - 3, (H(168) + H(298)) / 2, 8, 12, H(168) - H(298), W, 2.4)
            for by in (170, 232, 297): B.box(c, y - 3, H(by), 90 if by != 297 else 100, 10 if by == 232 else 13, 5 if by == 232 else 8, W, 2)
            B.box(c, y - 2, (H(170) + H(297)) / 2, 5, 8, H(170) - H(297), W, 1.6)
            for k in (-1, 1): curtain(c + k * 46, 20, 160, 306, y - 16, '#ea7a7a', tie=k)
            B.cyl(c, y - 18, H(159), 3, 136, M('#c98d52', .5, coat=.4), rot=(0, pi / 2, 0))
    return y


def curtain(cx, w, by0, by1, y, col, tie=0, folds=4):
    """Hangs in folds. tie: -1 or 1, held back at that side."""
    z1, z0 = zat(by0, y), zat(by1, y)
    def f(u, v): q = 1 - (.45 * math.exp(-((v - .62) / .16) ** 2) if tie else 0); x = cx + (u - .5) * 2 * w * q + (tie * w * .5 * (1 - q) if tie else 0); return (x, y + 4.4 * sin(u * folds * 2 * pi) * (.5 + .5 * v), z1 + (z0 - z1) * v)
    sheet(f, M(col, .8, bump=.1, second=B.darker(col, .1)), 60, 30, 1.6)
    if tie: B.box(cx + tie * w * .28, y - 4, z1 + (z0 - z1) * .62, w * 1.1, 7, 6, M('#ffd36a', .5, coat=.3), 2)


def gift(x, y, z, w, h, col, tape='#ffe07a'):
    B.box(x, y, z + h / 2, w, w * .8, h, M(col, .5, coat=.3), 1.6); B.box(x, y, z + h - 1.5, w + 3, w * .8 + 3, h * .22, M(B.lighter(col, .12), .5, coat=.3), 1.4); t = M(tape, .4, coat=.5); B.box(x, y - .6, z + h / 2 + .6, w * .16, w * .8 + 3.4, h + 1, t, .8)
    for k in (-1, 1): B.ring(x + k * w * .14, y - 2, z + h + w * .1, w * .12, w * .04, t, rot=(pi / 2, k * .5, 0), sx=1.3)


def light(fn, *a):
    """Things that hang in the air throw no shadow on the wall far behind them."""
    was = set(bpy.data.objects); fn(*a)
    for o in bpy.data.objects:
        if o not in was: o.visible_shadow = False


def lantern(x, by, r, col, y=430): z = zat(by, y); B.ball(x, y, z, r, M(col, .8, glow=.12), 1, 1, .86); B.cyl(x, y, z + r * .86, r * .3, r * .14, M('#fff4dc', .6)); B.cyl(x, y, z - r * .86, r * .3, r * .14, M('#fff4dc', .6)); B.cyl(x, y, z + 140, .6, 260 - r, M('#fff4dc', .8)); [B.ring(x, y, z + r * .86 * q, r * math.sqrt(1 - q * q) + .1, .7, M(B.darker(col, .12), .8)) for q in (-.6, -.2, .2, .6)]


def hall():
    y = room(True); light(bunting, -8, 568, 113, 24, 20, y - 60, 12)
    for x, by, r, c in ((186, 150, 17, '#ff9a5a'), (222, 128, 12, '#7cc6e4'), (340, 128, 12, '#f58ab4'), (374, 150, 17, '#ffd45a')): light(lantern, x, by, r, c, y - 90)
    # a sideboard with presents between the windows
    ys = y - 40; zt = zat(322, ys); B.box(280, ys, zt / 2 + 10, 150, 46, zt - 20, M('#d79a5c', .5, coat=.3, bump=.15, second='#cb8c4e'), 3); B.box(280, ys - 2, zt - 2, 160, 54, 7, M('#e8b478', .45, coat=.4), 2.4)
    for k in (-1, 1): B.box(280 + k * 36, ys - 24, zt / 2 + 4, 62, 4, zt - 46, M('#e2a868', .5, coat=.3), 2); B.ball(280 + k * 9, ys - 28, zt / 2 + 12, 3, M('#ffdf8a', .3, metal=.6)); [B.box(280 + k * 66, ys + q * 16, 10, 8, 8, 22, M('#a86c3c', .5), 2) for q in (-1, 1)]
    gift(228, ys, zt + 1, 26, 22, '#4aa6da'); gift(256, ys + 4, zt + 1, 22, 32, '#ea5a48'); gift(310, ys, zt + 1, 30, 20, '#7cc65a', '#ff8ab8'); gift(334, ys + 2, zt + 1, 20, 28, '#b884dc'); pot_plant(283, ys, zt + 1, 1.25, '#fff4e0', flower='#ff7aa8')
    # a round rug on the floor
    yr = 160; B.cyl(280, yr, 1, 240, 3, M('#f2b48a', .95, bump=.4, bump_size=20), bevel=1, n=80).scale = (1, .62, 1); B.cyl(280, yr, 2, 206, 3, M('#fbdcb4', .95, bump=.4, bump_size=20), bevel=1, n=80).scale = (1, .62, 1)
    for x, c, d in ((30, '#ea5a48', '#ffe07a'), (532, '#4aa6da', '#fff4dc')): gift(x, y - 40, 0, 46, 38, c, d)


def hide():
    y = room(False); wood = M('#a8683a', .5, coat=.35, bump=.2, second='#98592e')
    # two pictures on the wall, over the table
    for x, by, w, h, k in ((150, 194, 66, 44, 0), (74, 188, 38, 36, 1)):
        q = zat(by, y); B.box(x, y - 3, q, w, 5, h, M('#c98d52', .5, coat=.35, bump=.2, second='#b87c42'), 2.4); B.box(x, y - 5, q, w - 10, 3, h - 10, M('#9fdcf0' if k == 0 else '#ffe3ea', .8), 1)
        if k: B.flat([(0, -8), (-10, 2), (-8, 8), (-3, 8.6), (0, 5), (3, 8.6), (8, 8), (10, 2)], 2.4, M('#ea5a6e', .5, coat=.4), x=x, y=y - 7, z=q, bevel=1); continue
        B.box(x, y - 6, q - 11, w - 10, 3, 12, M('#3f9cd0', .6), .8); B.ball(x + 17, y - 6, q + 8, 5, M('#ffd84a', .6), 1, .4, 1); B.flat([(-10, 0), (10, 0), (6, -6), (-6, -6)], 2.4, M('#e2503c', .5), x=x - 6, y=y - 8, z=q - 3, bevel=.8); B.flat([(0, 0), (10, 1), (0, 18)], 2, M('#fffaf0', .7), x=x - 6, y=y - 8, z=q - 2, bevel=.6)
    # 1: a table with a long cloth; its feet on by 438, its top on by 285
    yf, yb = yat(440), yat(424); zt = zat(290, yf); x = 103
    for k in (-1, 1):
        for q in (yf + 4, yb): B.tube([(x + k * 66, q, zt - 9), (x + k * 66, q, 2)], [6.4, 4.6], wood)
    B.box(x, (yf + yb) / 2, zt - 4, 168, yb - yf + 20, 7, wood, 2); cl = gingham('#fbf3e6', '#f0a090', 24.); cloth(x - 88, x + 88, yb + 14, yf - 10, zt + 2, 56, cl, 4., 7, 3.4, 160)
    for k in (-1, 1): sheet(lambda u, v, k=k: (x + k * (88 + 3 * v), yf - 11 + (yb - yf + 24) * u, zt + 2 - 56 * v), cl, 12, 10, 1.4)
    B.lathe([(0, 0), (9, 0), (13, 10), (9, 24), (7, 28), (9, 31)], M('#3fa6b8', .25, coat=1), x - 50, yf + 20, zt + 3)
    for i in range(7): a = i * .9; B.tube([(x - 50, yf + 20, zt + 28), (x - 50 + sin(a * 1.7) * 12, yf + 14, zt + 48 + (i % 3) * 5)], .9, M('#4a9a3e', .6)); B.ball(x - 50 + sin(a * 1.7) * 12, yf + 13, zt + 50 + (i % 3) * 5, 5.6, M(('#ff7aa8', '#ffd04a', '#ffffff')[i % 3], .5, coat=.3), 1, .7, 1)
    gift(x + 42, yf + 22, zt + 3, 34, 26, '#4aa7d8')
    # 2: the fridge
    f0, f1 = zat(438, yf), zat(196, yf); ice = M('#dff1f6', .32, coat=.8); d = 74; B.box(280, yf + d / 2, (f0 + f1) / 2 + 3, 120, d, f1 - f0 - 6, ice, 9)
    for a, b in ((202, 279), (284, 430)): B.box(280, yf - 3, (zat(a, yf) + zat(b, yf)) / 2, 112, 9, zat(a, yf) - zat(b, yf), M('#f3fbfd', .3, coat=1), 5)
    for by, h in ((250, 30), (322, 36)): B.tube([(316, yf - 13, zat(by - h / 2, yf)), (316, yf - 13, zat(by + h / 2, yf))], 3.4, M('#9fb0ba', .25, metal=.8)); [B.box(316, yf - 9, zat(by + k * (h / 2 - 4), yf), 5, 8, 5, M('#9fb0ba', .3, metal=.7), 1) for k in (-1, 1)]
    for k in range(3): B.box(254, yf - 8.6, zat(238, yf), 32, 2.4, 4.4, M('#5fb8e4', .5), 1, rot=(0, k * pi / 3, 0))
    B.ball(254, yf - 9.6, zat(238, yf), 4, M('#8fd4f4', .4, coat=.6), 1, .6, 1)
    for k, (bx, by, c) in enumerate(((258, 306, '#ff8a5a'), (276, 318, '#ffd04a'), (248, 326, '#8ed06a'))): B.star(bx, yf - 9, zat(by, yf), 7, M(c, .5, coat=.4), depth=3) if k % 2 else B.ball(bx, yf - 8, zat(by, yf), 5.4, M(c, .5, coat=.4), 1, .5, 1)
    for k in (-1, 1): B.box(280 + k * 44, yf + 14, 3, 14, 14, 12, M('#8c98a4', .5), 2)
    # 3: a window, and two long curtains that leave a gap (by 168 .. 432)
    c = 457; H = lambda by: zat(by, y); W = M('#fffaf0', .5, coat=.4)
    B.box(c, y - 1, (H(176) + H(318)) / 2, 146, 3, H(176) - H(318), grad([(H(318), '#f2c0b0'), (H(262), '#7f8cc8'), (H(258), '#ffd0a8'), (H(176), '#6a72c8')], 2, rough=.6, glow=.55), .2); B.ball(c - 6, y - 2, H(236), 9, M('#fff0c0', .5, glow=1.), 1, .2, 1)
    for k in (-1, 0, 1): B.box(c + k * 74, y - 5, (H(172) + H(322)) / 2, 8 if k else 5, 12, H(172) - H(322), W, 2.4)
    for by in (174, 246, 320): B.box(c, y - 5, H(by), 156, 12 if by != 246 else 8, 8 if by != 246 else 5, W, 2.4)
    yc = yat(434, 4); B.cyl(c, yc, zat(166, yc), 4.4, 190, wood, rot=(0, pi / 2, 0)); [B.ball(c + k * 97, yc, zat(166, yc), 7, wood) for k in (-1, 1)]
    for k in (-1, 1):
        curtain(c + k * 55, 32, 168, 433, yc, '#e8647c', folds=5); B.box(c + k * 55, yc - 5, zat(420, yc), 64, 3, 7, M('#ffd36a', .6), 1.2)
        for q in range(6): B.ring(c + k * 55 - 27 + q * 11, yc, zat(166, yc), 6, 1.2, M('#ffd36a', .3, metal=.5), rot=(0, pi / 2, 0))


# ================================================================ the map of the cafe, the card of an idea
def seaside():
    """The map of levels: the stones lie on by 170 .. 290, the card covers everything from by 350."""
    stage(sky=('#2c9ae2', '#def4f8', .42), ground=None); sea(214, 286, 575, 'day', amp=5); F = 2600; B.ball(60, F, zat(128, F), 17, M('#ffe27a', .5, glow=1.1)); S.cloud(150, top(118), 1.1); S.cloud(330, top(104), .9); S.cloud(424, top(140), .6); lighthouse(392, 212, 60); boat(96, 222, .5)
    # the little cafe on the left edge, umbrellas, palms
    y = yat(330); H = S.up(118); B.box(-4, y + 34, H / 2, 92, 70, H, M('#fff1d6', .8, bump=.2, second='#f8e4bc'), 3); B.box(-4, y + 34, H + 5, 102, 80, 10, M('#2f97ad', .5, coat=.4), 4); B.box(12, y - 2, H * .36, 44, 5, H * .3, M('#6a4634', .8), 1.6); B.box(12, y - 6, H * .2, 54, 16, 6, M('#e2ab6c', .5, coat=.3), 2)
    for k in range(6): B.box(-32 + k * 15, y - 14, H * .66, 14.6, 34, 2.4, M('#2f97ad' if k % 2 else '#fffaf0', .8), .8, rot=(.5, 0, 0))
    B.box(12, y - 8, H * .87, 46, 5, 14, M('#c98d52', .6), 2); pot_plant(48, y - 14, 0, 1.4, flower='#ff7aa8')
    S.palm(70, top(318), 150, .06); S.palm(548, top(338), 176, -.05); S.palm(512, top(312), 104, .07); parasol(176, 342, 62, 38, '#e8503c'); parasol(424, 344, 62, 38, '#2f97ad')
    for x, by, c in ((140, 338, '#2f97ad'), (456, 340, '#f2b23a'), (388, 332, '#e8503c')): yy = yat(by); B.box(x, yy, 9, 34, 26, 4, M('#fffaf0', .6), 1.6); B.box(x + 16, yy + 6, 18, 4, 26, 24, M(c, .6), 1.6, rot=(0, .35, 0)); [B.box(x + q, yy - 8, 4, 3, 3, 9, M('#c98d52', .6), .8) for q in (-13, 13)]
    B.ball(292, yat(332), 9, 10, M('#ffffff', .4, coat=.6)); [B.ball(292, yat(332), 9, 10.1, M(c, .4, coat=.6), .34, 1.01, 1.01, rot=(0, .5 + k * pi / 3, .4)) for k, c in enumerate(('#e8503c', '#f2b23a', '#3f9cd0'))]
    for x, by, c in ((248, 338, '#ff9a6a'), (330, 344, '#ffb84a')): B.star(x, yat(by), 4, 9, M(c, .7), depth=5, rot=(-1.3, 0, .3))
    for x, by, w in ((226, 330, 12), (350, 326, 9)): S.rock(x, top(by), w, '#c9b8a0')


def counter():
    """The card of an idea, 420 x 168: tiles, a shelf far up at the edges, the counter from line 138."""
    stage(sky=('#ffffff', '#ffffff'), ground=None); tiles(-10, 430, -10, 150, 300, '#eef7f2', '#c3e6e2'); zt = zat(136, 140); planks(-10, 430, 20, 140, zt, 3, ('#f0cd98', '#eac48a', '#f3d3a2'), thick=12); B.box(210, 16, zt - 9, 450, 8, 24, M('#d59a5e', .5, coat=.3), 3); slab(210, 20, zt - 40, 450, 6, 60, M('#b87642', .6))


def counter_party(): counter(); light(bunting, -6, 426, 4, 15, 16, 200, 10)


# ================================================================ Hana's Harvest
def fruit_tree(x, by, h, fruit, leaf='#5db54c', seed=0):
    S.tree(x, top(by), h, leaf, fruit=None, seed=seed); y, H = yat(by), S.up(h); rnd = random.Random(seed)
    for i in range(12): a, q = rnd.random() * 2 * pi, .35 + .65 * math.sqrt(rnd.random()); X, Z = cos(a) * q * h * .33, sin(a) * q * h * .22; d = math.sqrt(max(.02, 1 - (X / (h * .4)) ** 2 - (Z / (h * .3)) ** 2)); B.ball(x + X, y - h * .27 * d - h * .03, H * .7 + Z, h * .042, M(fruit, .25, coat=1))


def fence(x0, x1, by, h=34, n=None, z=0.):
    y = yat(by); W = M('#fffaf0', .6, coat=.25); n = n or max(2, round((x1 - x0) / 24))
    for i in range(n + 1): x = x0 + (x1 - x0) * i / n; B.flat([(-4, 0), (4, 0), (4, h - 5), (0, h), (-4, h - 5)], 4, W, x=x, y=y, z=z, bevel=.9)
    for k in (.32, .7): B.box((x0 + x1) / 2, y + 3.4, z + h * k, x1 - x0, 3.4, 5, W, 1.2)


def orchard():
    """The map of levels of the harvest."""
    stage(sky=('#3fa4e6', '#eaf7ee', .42), ground='#86c65a', horizon=top(206), second='#78b84e', bump=.4); F = 2600; B.ball(480, F, zat(124, F), 21, M('#ffe27a', .5, glow=1.1)); S.cloud(96, top(116), .9); S.cloud(226, top(128), .6); S.cloud(384, top(110), .7)
    S.hill(90, top(214), 420, 44, '#a6dc80', 300); S.hill(330, top(212), 380, 32, '#b4e08c', 500); S.hill(520, top(214), 340, 52, '#98d272', 240)
    # rows of far trees, the red barn on its hill
    for i in range(9): S.tree(60 + i * 26 + (i % 2) * 6, top(210 + (i % 2) * 4), 24, ('#6cba56', '#5cae4c')[i % 2], seed=i)
    X = 280; y = yat(219); B.box(X, y, 20, 56, 40, 40, M('#dc5644', .7, bump=.2), 2); B.flat([(-34, 0), (-20, 20), (0, 30), (20, 20), (34, 0)], 48, M('#8a5a44', .7), x=X, y=y, z=39, bevel=2); B.flat([(-26, 0), (-17, 14), (0, 22), (17, 14), (26, 0)], 50, M('#e4604c', .7), x=X, y=y - 2, z=39, bevel=1); B.box(X, y - 21, 14, 22, 3, 28, M('#fff4e0', .7), 1); B.box(X, y - 23, 13, 17, 3, 25, M('#a8523e', .7), 1); B.box(X, y - 25, 50, 10, 3, 9, M('#fff4e0', .7), 1)
    B.cyl(X + 42, y + 6, 26, 10, 56, M('#e8e2d8', .6, coat=.3)); B.ball(X + 42, y + 6, 54, 10.4, M('#c8d0d8', .35, coat=.6))
    fence(-10, 570, 244, 22, 26); fruit_tree(36, 300, 140, '#e8382a', '#5fb84c', 1); fruit_tree(158, 246, 84, '#7a3fb0', '#58ae50', 2); fruit_tree(222, 226, 50, '#f29a2a', '#66bc54', 5); fruit_tree(338, 226, 46, '#e8382a', '#5cb24e', 7); fruit_tree(454, 250, 86, '#f4d23a', '#5cb24e', 3); fruit_tree(532, 306, 140, '#9ad23c', '#54aa48', 4)
    # two full baskets, a wheelbarrow, a ladder, flowers
    for x, by, c in ((176, 338, '#e8382a'), (396, 340, '#f4d23a')): basket(x, yat(by), 0, 25, c)
    # sunflowers along the fence, pumpkins, a ladder at the big tree
    for i, X in enumerate((226, 240, 254, 306, 320, 334)):
        q, h = yat(249 + i % 2 * 3), 27 + (i * 5 % 4) * 2.4; g = M('#4f9e40', .6); B.tube([(X, q, 0), (X + 1, q, h)], 1.1, g); B.cyl(X + 1, q - 2, h, 6.4, 1.6, M('#ffc62e', .55), rot=(pi / 2 - .1, 0, 0), bevel=.6)
        for k in range(10): a = k * pi / 5; B.ball(X + 1 + cos(a) * 6.4, q - 2, h + sin(a) * 6.4, 2.6, M('#ffcf3a', .5), 1.3, .4, .7, rot=(0, -a, 0))
        B.ball(X + 1, q - 3, h, 3.7, M('#7a4a26', .8, bump=.5), 1, .5, 1); [B.ball(X + 1 + k * 4, q - 1, h * .42 + k * 2, 4, g, 1, .4, .4, rot=(0, k * -.5, 0)) for k in (-1, 1)]
    for X, by, w in ((214, 341, 9), (228, 345, 6.4), (434, 344, 8)):
        q = yat(by); [B.ball(X + cos(k * pi / 4) * w * .5, q + sin(k * pi / 4) * w * .5, w * .72, w * .72, M('#f08a2a', .4, coat=.4), 1, 1, 1.05) for k in range(8)]; B.tube([(X, q, w * 1.2), (X + 1.4, q, w * 1.8)], 1.3, M('#5a8a3a', .6))
    q = yat(306); w = M('#d39a58', .6, coat=.2); [B.tube([(74 + k, q - 6, 0), (60 + k, q + 6, 92)], 2.2, w) for k in (0, 18)]; [B.tube([(74 - 14 * t, q - 6 + 12 * t, 92 * t), (92 - 14 * t, q - 6 + 12 * t, 92 * t)], 1.7, w) for t in (.14, .3, .46, .62, .78)]
    for i in range(22): X, by = (i * 83 + 20) % 560, 262 + (i * 37) % 84; q = yat(by); c = ('#ffffff', '#ffd84a', '#ff8ab4')[i % 3]; B.ball(X, q, 5, 2.6, M(c, .6), 1.2, 1.2, .6); B.cyl(X, q, 2.4, .6, 5, M('#4a9a3e', .7))


def basket(x, y, z, r, fruit=None, col='#dca25a'):
    """Woven: rings one over the other."""
    n = 7; h = r * 1.05
    for i in range(n): t = i / (n - 1); B.ring(x, y, z + r * .08 + h * t, r * (.78 + .22 * t), r * .1, M(col if i % 2 else B.darker(col, .14), .7))
    B.cyl(x, y, z + h / 2, r * .78, h, M(B.darker(col, .3), .8), r2=r * .97); B.ring(x, y, z + h + r * .1, r * 1.03, r * .11, M(B.darker(col, .2), .6))
    if fruit:
        for i in range(8): a = i * 2 * pi / 7; q = 0 if i == 7 else r * .62; B.ball(x + cos(a) * q, y + sin(a) * q, z + h + (r * .42 if i == 7 else r * .16), r * .34, M(fruit, .25, coat=1))


def field():
    """The orchard as Hana sees it from the gate, 512 x 142: the trees and the things are put on it by the game. Fence round it, gate at x 162 .. 235."""
    stage(sky=('#8fcf62', '#8fcf62'), ground='#84c458', horizon=170, second='#7aba50', bump=.4); W = M('#fffaf0', .6, coat=.25)
    def rail(x0, x1, by):
        y = yat(by); n = max(1, round((x1 - x0) / 19.5))
        for i in range(n + 1): B.box(x0 + (x1 - x0) * i / n, y, 6.6, 3.2, 3.2, 14, W, 1.)
        for z in (5, 10): B.box((x0 + x1) / 2, y + 1, z, x1 - x0, 2, 2.2, W, .6)
    for i in range(0, 14, 2): B.box(12 + (i + .5) * 34.9, (yat(134) + yat(15)) / 2, .1, 34.9, yat(15) - yat(134), .6, M('#92d066', .9, bump=.4, bump_size=5, second='#88c65c'), .2)
    for x, by, a in ((38, 46, .2), (62, 40, -.3), (478, 44, .5)): o = B.cyl(x, yat(by), 9, 9, 16, M('#e8c25a', .9, bump=.8, bump_size=16, second='#d8ac44'), rot=(pi / 2, 0, a), bevel=1.6); [B.ring(x + sin(a) * q, yat(by) - cos(a) * q, 9, 9.1, .6, M('#b8883a', .8), rot=(pi / 2, 0, a)) for q in (-4, 4)]
    for x0, n in ((26, 7), (330, 8), (440, 6)):
        for i in range(n): X, q = x0 + i * 8, yat(24 + i % 2 * 2); B.ball(X, q, 2, 4, M('#58a844', .8, bump=.4), 1, 1, .8); B.ball(X, q - 2, 5.4, 2.4, M(('#ff7aa8', '#ffd84a', '#ffffff', '#c08af0')[i % 4], .6), 1, 1, .8)
    rail(12, 500, 15); rail(12, 162, 134); rail(235, 500, 134)
    for x in (12, 500):
        y0, y1 = yat(134), yat(15)
        for i in range(1, 7): B.box(x, y0 + (y1 - y0) * i / 7, 6.6, 3.2, 3.2, 14, W, 1.)
        for z in (5, 10): B.box(x, (y0 + y1) / 2, z, 2.2, y1 - y0, 2.2, W, .6)
    for x in (162, 235): B.box(x, yat(134), 11, 7, 7, 24, M('#a5683a', .6, coat=.2), 1.8); B.ball(x, yat(134), 25, 4.4, M('#f2b23a', .4, coat=.6))
    lying([(172, yat(150)), (226, yat(150))] + [(199 + 20 * cos(a) , yat(112 - 18 * sin(a))) for a in [i * pi / 14 for i in range(15)]], .6, 1.6, M('#ecd29c', .95, bump=.5, bump_size=5, second='#e2c284'), .5)
    rnd = random.Random(4)
    for i in range(70): x, by = 22 + rnd.random() * 468, 24 + rnd.random() * 104; y = yat(by); [B.tube([(x + k * 1.6, y, 0), (x + k * 3, y, 4 + (k == 0) * 2)], [.8, .2], M(('#74b84a', '#82c456')[i % 2], .8)) for k in (-1, 0, 1)]
    for i in range(26): x, by = 22 + rnd.random() * 468, 24 + rnd.random() * 104; B.ball(x, yat(by), 1.6, 1.9, M(('#ffffff', '#ffe060', '#ff9ac0')[i % 3], .7), 1, 1, .6)


def fair():
    """The harvest fair, 512 x 142: bunting, far orchard, the long table with a checked cloth from line 101."""
    stage(sky=('#6fc2ec', '#e8f6ee', .62), ground='#86c65a', horizon=top(86), second='#78b84e'); S.hill(100, top(88), 340, 22, '#b0de8a', 200); S.hill(400, top(88), 420, 28, '#a4d87c', 260); S.cloud(84, top(40), .6); S.cloud(330, top(34), .5); S.cloud(452, top(46), .55)
    for i in range(12): S.tree(18 + i * 43, top(88 + (i % 2) * 3), 34 + (i * 5 % 3) * 4, ('#6cba56', '#5cae4c', '#78c45e')[i % 3], fruit=('#e8382a', '#f4d23a', '#7a3fb0')[i % 3], seed=i)
    fence(-6, 518, 98, 17, 24); bunting(-4, 516, 9, 20, 17, 60, 10, ('#ff5a5a', '#ffd23a', '#4ac06a', '#4aa8f0', '#ff8ad0'))
    zt = zat(114, 0); yb = yat(101, zt); cl = gingham('#fbf3e6', '#ee7062', 21.3); cloth(7, 505, yb, 0, zt, 18, cl, 2., 12, 1.6)
    for x in (14, 498): B.cyl(x, 8, zt / 2 - 4, 4, zt, M('#a8683a', .6))
    for x, c in ((30, '#e8382a'), (482, '#f4d23a')): basket(x, yat(136, 0) + 6, 0, 11, c)


ALL = {
    'cafe_kitchen': (kitchen, 560, 560, 14), 'cafe_kitchen_gold': (lambda: kitchen('gold'), 560, 560, 14), 'cafe_kitchen_party': (lambda: kitchen('dusk'), 560, 560, 14), 'cafe_terrace': (terrace, 560, 560, 24), 'cafe_hall': (hall, 560, 560, 14), 'cafe_hide': (hide, 560, 560, 14),
    'cafe_map': (seaside, 560, 560, 14), 'cafe_idea': (counter, 420, 168, 14), 'cafe_idea_party': (counter_party, 420, 168, 14), 'apple_map': (orchard, 560, 560, 16), 'apple_field': (field, 512, 142, 42), 'apple_fair': (fair, 512, 142, 14),
}
if __name__ == '__main__':
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL): f, w, h, p = ALL[n]; S.scene(n, f, w, h, p, out=os.environ.get('OUT'))
