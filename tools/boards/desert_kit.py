"""Things that the desert boards share: light of another hour, a market stall, a clay pot, sandstone. Used by scenes_desert.py and b_desert.py."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random
import b3d as B, scene as S
from mathutils import Vector
PI = math.pi

def hour(sun='#fff0d2', power=2.7, sky='#eaf2ff', fill=.55, turn=(.62, .72, -1), soft=.16):
    """Another light than the usual one of S.scene (night, evening, torch light): set just before the picture is taken."""
    def go(sc, *a):
        for o in sc.objects:
            if o.type == 'LIGHT' and o.data.type == 'SUN': o.data.color = B.lin(sun)[:3]; o.data.energy = power; o.data.angle = soft; o.rotation_euler = Vector(turn).to_track_quat('-Z', 'Y').to_euler()
        g = sc.world.node_tree.nodes['Background']; g.inputs[0].default_value = B.lin(sky); g.inputs[1].default_value = fill
    bpy.app.handlers.render_init.clear(); bpy.app.handlers.render_init.append(go)

def glow(x, y, z, col='#ffb860', power=1., r=6):
    """A warm lamp in the scene. power 1: lights things about 80 units round it."""
    l = bpy.data.lights.new('p', 'POINT'); l.energy = power * 90000; l.color = B.lin(col)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); o.location = (x, y, z); bpy.context.scene.collection.objects.link(o); return o

def seen(x, line, z, far):
    """The height for something `far` away that shall be seen `z` units over the lower edge."""
    a = math.radians(S.T['pitch']); return (z - far * math.sin(a)) / math.cos(a)

def star_field(n, x0, x1, z0, z1, seed=1, far=3000):
    r = random.Random(seed); m = B.mat('#fff3cf', .5, glow=1.4)
    for i in range(n): x, z = r.uniform(x0, x1), r.uniform(z0, z1); B.ball(x, far, seen(x, 0, z, far), .7 + r.random() ** 3 * 1.3, m)

def moon(x, z, r, far=2900):
    m = B.mat('#ffeec0', .8, glow=.75); Z = seen(x, 0, z, far); B.ball(x, far, Z, r, m); d = B.mat('#f0d79c', .8, glow=.6)
    for a, b, q in ((-.35, .25, .2), (.3, -.3, .26), (.32, .4, .13), (-.2, -.5, .12)): B.ball(x + a * r, far - r * .9, Z + b * r, q * r, d, 1, .12, 1)

def pot(x, line, h, col='#c8683a', band='#f4e2b4'):
    y, H = S.y_of(line), S.up(h); B.lathe([(0, 0), (h * .2, 0), (h * .38, h * .32), (h * .3, h * .7), (h * .17, h * .84), (h * .24, h * .97), (h * .2, h * .98), (h * .14, h * .86)], B.mat(col, .6, bump=.2), x, y, 0)
    B.lathe([(h * .385, h * .34), (h * .392, h * .4), (h * .38, h * .47)], B.mat(band, .7), x, y, .2, curve=False)

def rug(x, line, w, d, col='#b5343a', edge='#e8b04a', mid='#2f6f86'):
    y = S.y_of(line)
    for k, (c, h) in enumerate(((col, 1.6), (edge, 2.2), (mid, 2.8), (col, 3.4))): q = 1 - k * .16; B.box(x, y, h / 2, w * q, d * q * (1 - k * .06), h, B.mat(c, .95, bump=.5, bump_size=40), .5)
    for i in range(max(3, int(w // 16))):
        n = max(3, int(w // 16)); B.box(x - w * .22 + i * w * .44 / (n - 1), y, 2.2, 5, 9, 3, B.mat('#f6dca0', .9), .4, rot=(0, 0, PI / 4))

GOODS = {'orange': ('#f2912a', 4.4), 'lemon': ('#f5d23c', 4.), 'apple': ('#d93b34', 4.3), 'fig': ('#7a4a86', 3.8), 'lime': ('#7ab648', 4.), 'date': ('#8a4a24', 3.2)}
def stall(x, line, w=80, h=76, a='#d8483a', b='#fff0d2', goods=('orange', 'lemon', 'apple'), seed=0):
    """A market stall: a counter with sloping boxes of fruit under a striped cloth."""
    y, H = S.y_of(line), S.up(h); wood, dark = B.mat('#b27a44', .7, bump=.2), B.mat('#7c4e2a', .75); D = 34; r = random.Random(seed)
    for i in range(4): B.box(x, y + 2 + i * .2, 5 + i * 6.6, w * .92, D * .8, 6, wood if i % 2 else B.mat('#a66e3c', .7, bump=.2), 1)
    for k in (-1, 1):
        for d in (0, D): B.cyl(x + k * w * .47, y - 4 + d, H * (.42 if d == 0 else .47), 1.9, H * (.84 if d == 0 else .94), dark)
    n = len(goods); q = w * .88 / n
    for i, g in enumerate(goods):
        c, z = GOODS[g]; X = x - w * .44 + q * (i + .5); B.box(X, y - 1, H * .42, q - 2, D * .8, 5, wood, .8, rot=(.5, 0, 0)); m = B.mat(c, .35, coat=.4)
        for u in range(int(q // (z * 1.75))):
            for v in range(4): B.ball(X - q * .5 + z * 1.3 + u * z * 1.8 + (v % 2) * z * .7, y - 13 + v * 6.4, H * .42 - 3 + v * 3.5 + r.random(), z, m)
    k = max(6, round(w / 11)); s = (w + 12) / k
    for i in range(k):
        m = B.mat(a if i % 2 == 0 else b, .8); X = x - (w + 12) / 2 + s * (i + .5); B.box(X, y + 10, H * .95, s, D * 1.3, 2.4, m, .8, rot=(.38, 0, 0)); B.cyl(X, y - 11.4, H * .95 - 9.4, s / 2, 2.2, m, rot=(PI / 2, 0, 0), bevel=.4)

def lantern(x, y, z, s=1., col='#ffc864', chain=0, light=1.):
    """A lantern of brass and coloured glass that hangs at (x, y, z)."""
    br = B.mat('#d99c35', .3, metal=.7)
    def go():
        B.lathe([(0, 0), (7, 1), (10, 5), (10, 6)], br, 0, 0, -14, curve=False); B.lathe([(8.4, 0), (11.4, 9), (8, 19)], B.mat(col, .3, glow=1.5), 0, 0, -8); B.lathe([(10.4, 0), (10.6, 2), (6, 8), (2, 12), (0, 15)], br, 0, 0, 10); B.ring(0, 0, 28, 3.2, .9, br, rot=(PI / 2, 0, 0))
        for i in range(6): a = i * PI / 3 + .3; B.tube([(math.cos(a) * 9, math.sin(a) * 9, -8), (math.cos(a) * 12, math.sin(a) * 12, 1), (math.cos(a) * 8.6, math.sin(a) * 8.6, 11)], .9, br)
    B.group(go, x, y, z, s)
    if chain: B.cyl(x, y, z + 30 * s + chain / 2, .8 * s, chain, br, bevel=0)
    if light: glow(x, y - 16 * s, z, '#ffbe6a', light)

_n = [0]
def soft(fn, *a, **k):
    """Clouds, bushes and trees are metaballs; all metaballs of one name melt together and take one colour. This gives each its own name: soft(S.bush, …)."""
    had = set(bpy.data.objects); fn(*a, **k); _n[0] += 1
    for o in bpy.data.objects:
        if o not in had and o.type == 'META': o.name = 'soft%dx' % _n[0]

def stage(**k):
    """S.stage with a flat shaded ground: the smooth normals of the huge box turned the sand grey towards the front."""
    S.stage(**k); o = bpy.data.objects.get('ground')
    if o:
        for p in o.data.polygons: p.use_smooth = False

def house(x, line, w, h, col='#eec58e', dome=None, door=None, d=60, windows=3, seed=0, lit=0, trim=None):
    """A house of the desert town (x: its middle). Like S.mudhouse, but the openings lie before their frames (in the same plane they came out black), with wooden shutters and a planked door. lit: the windows shine."""
    y, H = S.y_of(line) + d / 2, S.up(h); m = B.mat(col, .9, bump=.3, bump_size=3, second=B.darker(col, .06)); rim = B.mat(B.lighter(col, .45), .8); wood = B.mat('#a06a3c', .7, bump=.2); dark = B.mat('#7a4a2a', .8)
    glass = B.mat('#ffc45c', .5, glow=lit) if lit else B.mat('#74503c', .8); tr = B.mat(trim or '#4c98a0', .65); f = y - d / 2
    B.box(x, y, H / 2, w, d, H, m, 2.5); B.box(x, y, H, w + 3, d + 3, 5, rim, 2); n = max(2, round(w / 13))
    for i in range(n): B.box(x - w / 2 + (i + .5) * w / n, f, H + 4.6, 6, 5, 6, rim, 1.6)
    n = max(2, round(w / 14))
    for i in range(n): B.cyl(x - w / 2 + (i + .5) * w / n, f - 2, H - 8, 1.4, 5, wood, rot=(PI / 2, 0, 0), bevel=.4)
    if dome: B.cyl(x, y, H + 3, w * .37, 5, rim, bevel=1); B.lathe([(w * .36, 0), (w * .4, w * .12), (w * .35, w * .3), (w * .15, w * .46), (0, w * .58)], B.mat(dome, .35, coat=.4), x, y, H + 3); B.ball(x, y, H + w * .63, w * .05, B.mat('#f3c34c', .3, metal=.6))
    def arch(ax, az, aw, ah, mm, dy, dp=2): B.flat([(-aw / 2, 0), (-aw / 2, ah - aw / 2)] + [(math.cos(PI - PI * k / 8) * aw / 2, ah - aw / 2 + math.sin(PI * k / 8) * aw * .62) for k in range(1, 8)] + [(aw / 2, ah - aw / 2), (aw / 2, 0)], dp, mm, y=f - dy, bevel=.4, x=ax, z=az)
    keep = None if door is None else x + door * w
    for i in range(windows):
        q = x - w * .3 + i * w * .6 / max(1, windows - 1); z = H * .54
        if keep is not None and abs(q - keep) < 14 and z < 38: continue
        arch(q, z, 10, 16, rim, .4); arch(q, z + 1.6, 6.6, 12.4, glass, 1.6); B.box(q, f - 3, z + 6.6, 1, 1, 11, dark, .3); B.box(q, f - 3, z + 7, 6.4, 1, 1, dark, .3); B.box(q, f - 2.6, z, 12, 4, 2.2, rim, .8)
        for k in (-1, 1): B.box(q + k * 7.4, f - 1.4, z + 7, 4.2, 1.6, 12.4, tr, .7)
    if door is not None:
        arch(keep, 0, 22, 34, rim, .4); arch(keep, 0, 16, 30, B.mat('#a8683a', .65, coat=.15), 1.7)
        for k in (-4, 0, 4): B.box(keep + k, f - 3.2, 13, .9, .8, 25, dark, .2)
        for z in (7, 20): B.box(keep, f - 3.4, z, 14.6, 1, 2, dark, .4)
        B.ball(keep + 5, f - 4.4, 14, 1.3, B.mat('#f3c34c', .3, metal=.6)); B.box(keep, f - 6, 1.2, 25, 9, 2.4, rim, .9)
        if lit: B.cyl(keep, f - 3.2, 25.5, 3, 1, glass, rot=(PI / 2, 0, 0), bevel=.2)

def flags(x0, z0, x1, z1, y, n=9, dip=10, cols=('#d8483a', '#f0b444', '#3f9a94', '#fff0d2', '#7a5ab0')):
    """A string of little flags between two places, z as heights over the ground."""
    at = lambda t: (x0 + (x1 - x0) * t, z0 + (z1 - z0) * t - dip * 4 * t * (1 - t)); B.tube([(at(i / 12)[0], y, at(i / 12)[1]) for i in range(13)], .7, B.mat('#7c4e2a', .8))
    for i in range(n): a, b = at((i + .7) / (n + .4)); s = 4.2; B.flat([(-s, 0), (s, 0), (0, -9)], 1.2, B.mat(cols[i % len(cols)], .8), y=y - .6, bevel=.3, x=a, z=b)

def low_sun(x, z, r, far=2900):
    """A low friendly sun."""
    B.ball(x, far, seen(x, 0, z, far), r, B.mat('#ffe88e', .9, glow=.8), 1, .1, 1)
