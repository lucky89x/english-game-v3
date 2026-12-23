"""Figures of Balloon Ride (atlas b_balloon): the balloon, bubbles, parachutes, the Storm King and the visitors in the sky. Names start with bl_.
tools/boards/blend.sh tools/boards/b_balloon.py <folder> [name,…]   The numbers are those of the flat drawings in src/ui/deep/balloon_art.js and balloon_art2.js."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, random, b3d as B, sky_kit as Q
PI = math.pi; P = {}
def pic(box=(-70, -70, 70, 70), px=2.4, pitch=10, name=None, **k):
    def go(f): P['bl_' + (name or f.__name__.replace('__', '~'))] = (f, box, px, pitch, k); return f
    return go
gold = lambda: B.mat('#ffcb3c', .28, metal=.45, coat=.5)

@pic((-60, -108, 60, 8), 3.2, 4)
def silk():
    """The balloon: its top at (0, 0), 104 wide at z = -40, its mouth at z = -98."""
    prof = [(0, 0), (20, -1.5), (36, -8), (48, -21), (52, -38), (48, -54), (38, -69), (25, -83), (12, -98)]; line = []
    for i in range(len(prof) - 1):
        p0, p1, p2, p3 = [prof[max(0, min(len(prof) - 1, i + k))] for k in (-1, 0, 1, 2)]
        for k in range(6): t = k / 6; line.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p0, p1, p2, p3)))
    line.append(prof[-1]); G, n = 14, 8; mats = [B.mat(c, .42, coat=.45) for c in ('#e8402e', '#ffd24a', '#2f8fc4', '#256fa0')]; vs, fs, ms = [], [], []
    for r, z in line:
        for k in range(G * n): u = (k % n) / n; t = 2 * PI * k / (G * n) + PI / 2 + PI / G; q = max(.01, r) * (.955 + .06 * math.sin(PI * u) ** .7); vs.append((math.cos(t) * q, math.sin(t) * q, z))
    for i in range(len(line) - 1):
        for k in range(G * n): j = (k + 1) % (G * n); z = line[i][1]; fs.append((i * G * n + k, (i + 1) * G * n + k, (i + 1) * G * n + j, i * G * n + j)); ms.append(2 if -59 < z < -45 else k // n % 2)
    me = B.bpy.data.meshes.new('s'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, mats[0]); [me.materials.append(m) for m in mats[1:]]
    for p, m in zip(me.polygons, ms): p.material_index = m
    for k in range(-2, 3): t = -PI / 2 + k * .44; B.star(math.cos(t) * 48, math.sin(t) * 48, -52, 5.2, B.mat('#fff6d8', .5), 2.4, bevel=.7, rot=(-.28, 0, t + PI / 2))
    B.cyl(0, 0, -98.5, 13, 6, B.mat('#b3743a', .6, coat=.2), bevel=1.6)
def weave(R, z0, rows, tall, sq=.72, n=22):
    a, b = B.mat('#e2ad68', .75, bump=.4, bump_size=30), B.mat('#c08541', .75, bump=.4, bump_size=30)
    for j in range(rows):
        for k in range(n):
            t = 2 * PI * k / n
            if t < PI - .2: continue
            q = R + j * .5 + (.8 if (k + j) % 2 else -.4); B.box(math.cos(t) * q, math.sin(t) * q * sq, z0 + j * tall, 2 * PI * R / n + 1, 2.4, tall + .3, a if (k + j) % 2 else b, 1.3, rot=(0, 0, t + PI / 2))
@pic((-32, -34, 32, 8), 3.4, 12)
def basket():
    """Its rim is at (0, 0), 47 wide; 27 high."""
    weave(17, -24, 5, 5); B.tube([(math.cos(PI + PI * i / 20) * 21.6, math.sin(PI + PI * i / 20) * 15.5, 0) for i in range(21)], 3, B.mat('#f3c67e', .6, bump=.5, bump_size=30)); B.box(0, -2, -26, 34, 24, 3, B.mat('#8a5426', .7), 1.4)
    for k in (-1, 1): B.lathe([(0, -7), (4.4, -6), (5.4, -1), (3, 5), (1.4, 7), (2.4, 9)], B.mat('#b98a52', .85, bump=.4), k * 22, -6, -14); B.tube([(k * 22, -6, -6), (k * 21, -5, 0)], .8, B.mat('#6b4423', .8))
@pic((-38, -38, 38, 38), 3, 0)
def bubble():
    """A soap bubble with room for a letter; the game chooses its colour."""
    B.ball(0, 0, 0, 31.4, B.tint('col', '#e6f4fd', .18, coat=1, soft=.3))
@pic((-38, -38, 38, 38), 3, 0, outline=0)
def shine():
    """The light on a bubble."""
    w = B.mat('#ffffff', .4, glow=.9, alpha=.85); B.tube([(-22, -30, 9), (-17, -30, 17), (-9, -30, 22.5)], [1.2, 2.8, 1.4], w); B.ball(-2, -30, 25, 1.7, w)
    for a0, a1, c in ((-.2, -1.1, '#f7a8d0'), (-1.2, -1.9, '#ffd98a'), (.65, -.1, '#9fe0c8')): B.tube([(math.cos(a0 + (a1 - a0) * k / 8) * 26.6, -30, math.sin(a0 + (a1 - a0) * k / 8) * 26.6) for k in range(9)], [.5] + [1.7] * 7 + [.5], B.mat(c, .5, glow=.7, alpha=.75))
@pic((-46, -26, 46, 40), 2.8, 6)
def chute():
    """The silk of a parachute, 62 wide, its top at (0, 34), its edge at z = 0; the lines go down to z = -20."""
    G, n = 10, 6; line = [(math.sin(PI / 2 * i / 14) * 31, math.cos(PI / 2 * i / 14) * 33) for i in range(15)]; a, b = B.tint('col', '#e5583e', .5, coat=.3), B.mat('#fff6e2', .5, coat=.3)
    for g in range(G):
        vs, fs = [], []
        for r, z in line:
            for k in range(n + 1): t = 2 * PI * (g + k / n) / G - PI / 2 - PI / G; q = max(.02, r) * (.94 + .08 * math.sin(PI * k / n)); vs.append((math.cos(t) * q, math.sin(t) * q * .8, z + (math.sin(PI * k / n) * 2.4 * (r / 31) ** 4)))
        for i in range(14):
            for k in range(n): fs.append((i * (n + 1) + k, (i + 1) * (n + 1) + k, (i + 1) * (n + 1) + k + 1, i * (n + 1) + k + 1))
        me = B.bpy.data.meshes.new('c'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, b if g % 2 == 0 else a); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = 1.4
    for x, e in ((-29, -27), (-11, -10), (11, 10), (29, 27)): B.tube([(x, -8, 1), (e, -2, -21)], .8, B.mat('#6b4423', .8))
@pic((-48, -30, 48, 30), 2.8, 6)
def jig():
    """A piece of a puzzle, 82 x 48: a bay on the left."""
    arc = [(-41 + 6.4 * math.sin(PI * k / 10), 8 - 16 * k / 10) for k in range(11)]; B.flat([(-36, 24), (36, 24), (39.6, 22.6), (41, 19), (41, -19), (39.6, -22.6), (36, -24), (-36, -24), (-39.6, -22.6), (-41, -19)] + arc[::-1] + [(-41, 19), (-39.6, 22.6)], 9, B.tint('col', '#fff3cf', .6, coat=.25, bump=.08), bevel=2.6)

def king(col, dark, soft_):
    b = [(-66, -6, 40), (-22, 22, 50), (24, 22, 50), (66, -6, 38), (-42, -30, 37), (0, -32, 44), (42, -30, 37), (-96, -24, 21), (96, -24, 21), (-52, 28, 24), (56, 26, 22), (0, 52, 26)]
    B.blob([(x, (0 if abs(x) < 60 else 6), z, r * .97) for x, z, r in b], B.mat(col, .9, glow=.03, second=dark, soft=.1), res=3.6, stiff=2); [B.ball(x, -30, z, r, B.mat(soft_, .95)) for x, z, r in ()]
@pic((-128, -92, 128, 98), 1.9, 6)
def king__0(): king('#666b9c', '#565a88', '#7a80b0')
@pic((-128, -92, 128, 98), 1.9, 6)
def king__1(): king('#99a1c6', '#868eb4', '#aab2d4')
@pic((-128, -92, 128, 98), 1.9, 6)
def king__2(): king('#ffffff', '#eef5fc', '#ffffff')
@pic((-46, -24, 46, 38), 2.6, 12)
def crown():
    """80 wide; its lower edge is at z = -17."""
    g = gold(); n = 7; pts = []
    for i in range(n * 8): t = 2 * PI * i / (n * 8); u = (i % 8) / 8; h = 30 * (1 - abs(u - .5) * 2) ** 1.2; pts.append((math.cos(t - PI / 2 - PI / n), math.sin(t - PI / 2 - PI / n), h))
    vs, fs = [], []; N = len(pts)
    for x, y, h in pts: vs += [(x * 33, y * 22, -16), (x * 36, y * 24, 2), (x * (37 + h * .1), y * (25 + h * .07), 3 + h * .86)]
    for i in range(N):
        j = (i + 1) % N
        for k in (0, 1): fs.append((i * 3 + k, j * 3 + k, j * 3 + k + 1, i * 3 + k + 1))
    me = B.bpy.data.meshes.new('k'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, g); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = 4; s.offset = 0; b = o.modifiers.new('b', 'BEVEL'); b.width = .9; b.segments = 2
    for z, r in ((-15, 2.6), (-3, 2.2)): B.ring(0, 0, z, 35, r, g).scale = (1, .67, 1)
    for i in range(n):
        t = 2 * PI * i / n - PI / 2; B.ball(math.cos(t) * 40, math.sin(t) * 27, 31, 4.6, B.mat('#e5482f' if i % 2 else '#3f8fd6', .15, coat=1))
        if math.sin(t) < .1: B.ball(math.cos(t) * 36, math.sin(t) * 24 - 1, -9, 4, B.mat('#e5482f' if i % 2 == 0 else '#58c48a', .15, coat=1))

@pic((-62, -36, 62, 48), 2.6, 8)
def can():
    """A can of fuel, 110 wide; the label is drawn by the game (z -17 to 15)."""
    m = B.tint('col', '#e5533a', .35, coat=.6); B.box(0, 4, -3, 110, 34, 58, m, 8); s = B.mat('#5b6076', .4, metal=.3, coat=.3); B.cyl(-30, 2, 29, 9, 8, s, bevel=1.5); B.cyl(-30, 2, 35, 11, 7, s, bevel=2); B.tube([(-10, 4, 25), (-6, 4, 37), (34, 4, 37), (40, 4, 25)], 3.8, m); B.box(0, 3, -27, 106, 37, 6, B.mat('#8a3a2c', .5), 3)
@pic((-46, -26, 46, 26), 3, 10)
def plane():
    y, r = B.mat('#f6c63c', .35, coat=.6), B.mat('#e5482f', .35, coat=.6); B.lathe([(3, -38), (6, -30), (9.6, -10), (11.6, 8), (11, 22), (7, 32), (0, 35)], y, 0, 0, -1, rot=(0, PI / 2, 0)); B.lathe([(11.4, 21), (11.4, 27), (8, 33), (0, 36)], r, .4, 0, -1, rot=(0, PI / 2, 0)); B.cyl(37, 0, -1, 3, 6, B.mat('#fffaf0', .4), rot=(0, PI / 2, 0))
    B.box(4, -20, -3, 20, 44, 3.6, r, 1.8, rot=(.25, 0, 0)); B.box(4, 18, 6, 18, 36, 3.4, r, 1.8); B.flat([(-37, 2), (-42, 20), (-33, 20), (-23, 4)], 3, r, bevel=1.2); B.box(-33, -4, 3, 11, 22, 2.6, r, 1.2); B.ball(9, 0, 9, 7, B.mat('#bfe6f8', .1, coat=1), 1.2, .8, .8); [B.cyl(12 + 0 * k, k * 7, -14, 3.6, 3, B.mat('#3a3f56', .6), rot=(PI / 2, 0, 0)) for k in (-1, 1)]; [B.tube([(10, k * 5, -9), (12, k * 7, -14)], 1, B.mat('#7f8ca6', .4)) for k in (-1, 1)]
    B.ball(39, 0, -1, 11, B.mat('#ffffff', .3, alpha=.45), .1, 1, 1)
@pic((-70, -34, 60, 44), 2.4, 8)
def whale():
    """A whale made of cloud; it looks to the right."""
    m = B.mat('#f6faff', .85, glow=.05, soft=.2); B.blob([(18, 0, 0, 26), (0, 0, 1, 25), (30, 0, -2, 18), (-20, 0, 1, 18), (-36, 0, 4, 11), (-46, 0, 11, 8), (-53, -5, 20, 7), (-57, 5, 20, 7), (-62, -8, 24, 5), (-50, 9, 26, 5)], m, res=2.2, stiff=2); B.ball(10, -8, -9, 20, B.mat('#dbe8f6', .85), 1.5, .9, .62)
    B.ball(30, -25, 4, 3.8, B.mat('#1e3a5a', .15, coat=1), 1, .6, 1.2); B.ball(31.2, -29, 5.8, 1.2, B.mat('#ffffff', .4, glow=.5)); B.ball(23, -26.4, -4, 3.8, B.mat('#f6b8c4', .8), 1, .5, .7); B.tube([(33, -26, -4), (38, -23, -6), (43, -18, -4)], 1, B.mat('#1e3a5a', .5)); B.tube([(2, -20, -8), (-6, -30, -16), (-15, -32, -20)], [6, 6, 2], m)
    w = B.mat('#9fd0f0', .3, coat=.6); [B.tube([(9, 0, 24), (9 + k * 4, 0, 34), (9 + k * 12, 0, 35)], [2, 2.4, 3], w) for k in (-1, 1)]
def bird(up):
    w, g = B.mat('#ffffff', .75), B.mat('#8fa2c0', .7); B.ball(0, 0, 0, 5.4, w, 1.5, .9, .85); B.ball(7.6, 0, 2.6, 3.7, w); B.lathe([(1.6, 0), (0, 5)], B.mat('#f6a02c', .5), 10.6, 0, 2.2, rot=(0, PI / 2, 0), curve=False); B.ball(9, -3, 3.6, .9, B.mat('#1e3a5a', .2)); B.tube([(-7, 0, 0), (-12, 0, 1)], [3, 1.4], w)
    for k in (-1, 1): B.tube([(1, k * 3, 2), (-1 + k * 1, k * 11, 2 + up * 8), (-6 + k * 1, k * 19, 2 + up * 11)], [3, 3, 1], w if k < 0 else g).scale = (1, 1, 1); B.ball(-6 + k, k * 20, 2 + up * 11.4, 1.5, B.mat('#3a4666', .7))
for n_, u_ in (('up', 1.), ('mid', .1), ('down', -.8)): pic((-20, -20, 20, 20), 3, 22, name='gull~' + n_)(lambda u=u_: bird(u))
def cloud(seed):
    """A cloud with round heads and a flat, shady foot; the game chooses its colour."""
    r = random.Random(seed); L = [(x * (1 + r.uniform(-.1, .1)), y, z + r.uniform(-3, 3), q * r.uniform(.86, 1.08)) for x, y, z, q in ((-48, 0, 0, 16), (-26, -4, 13, 25), (4, -6, 20, 30), (31, 0, 9, 23), (51, 2, -1, 15), (-8, -16, -3, 18), (22, -14, -3, 17), (-34, -10, -3, 15))]
    for x, y, z, q in L[1:4]:
        for t in (.5, 1.25, 2., 2.75): a = t + r.uniform(-.2, .2); L.append((x + math.cos(a) * q * .8, y - 6, z + math.sin(a) * q * .72, q * r.uniform(.36, .5)))
    B.blob(L, B.tint('col', '#ffffff', .95, soft=.1), res=2.2, stiff=2)
for i_, d_ in enumerate((3, 8, 14)): pic((-72, -28, 72, 56), 2.2, 6, name='cloud%d' % (i_ + 1), outline=0, light=.62)(lambda s=d_: cloud(s))
def cool(folder, name):
    """The shade of a cloud is blue like the sky, not brown."""
    from PIL import Image
    p = os.path.join(folder, name + '@col.png'); im = Image.open(p).convert('RGBA'); g = im.getchannel('G'); im = Image.merge('RGBA', (g.point(lambda v: round(255 * min(1, v / 238) ** 1.16)), g.point(lambda v: round(255 * min(1, v / 238) ** .98)), g.point(lambda v: round(255 * min(1, v / 238) ** .72)), im.getchannel('A'))); im.save(p)
@pic((-74, -30, 74, 104), 2.6, 8, outline=.7)
def castle(): Q.castle()
@pic((-74, -30, 74, 104), 2.6, 8, name='castle~dark', outline=.7)
def castle_dark(): Q.castle('#8f8cc0', '#6a56a0', '#ffd46a', 1.4, '#8a90b8', .02)
@pic((-34, -18, 40, 18), 3, 6)
def sign():
    """An arrow of wood that points to the right, 52 wide."""
    B.flat([(-26, -13), (-26, 13), (18, 13), (33, 0), (18, -13)], 8, B.mat('#f3cb84', .7, bump=.2, second='#e8b868'), bevel=2.4); [B.ball(-21, -5, k * 7, 1.6, B.mat('#8a6a4a', .5)) for k in (-1, 1)]
@pic((-34, -34, 34, 34), 2.8, 4)
def sails():
    """The four sails of a mill; they turn round (0, 0)."""
    w, c = B.mat('#a8703e', .7), B.mat('#fff8ea', .85)
    for k in range(4):
        def one(): B.box(0, 0, 14, 2, 2, 29, w, .6); B.box(4.4, .6, 18, 8, 1.4, 19, c, .8); [B.box(4.4, -.4, 10 + i * 5.4, 8.6, 1.4, .9, w, .3) for i in range(4)]; B.box(8.6, -.4, 18, .9, 1.4, 19, w, .3)
        B.group(one, rot=(0, k * PI / 2, 0))
    B.cyl(0, -2, 0, 3.4, 5, B.mat('#d0583f', .4, coat=.4), rot=(PI / 2, 0, 0))
def lock(open_):
    B.box(0, 0, -7, 28, 13, 25, B.tint('col', '#ffd24a', .28, coat=.7), 5); s = B.mat('#7a839c', .3, metal=.5, coat=.3); B.tube([(-8, 1, 3), (-8, 1, 14), (0, 1, 22), (8, 1, 14), (8, 1, 3)] if not open_ else [(-8, 1, 3), (-8, 1, 17), (1, 1, 23), (9, 1, 17), (9, 1, 12)], 2.9, s); B.ball(0, -7, -7.6, 10, B.mat('#fff8e4', .6), 1, .12, .98)
@pic((-20, -26, 20, 30), 3, 6, name='lock')
def lock_shut(): lock(0)
@pic((-20, -26, 20, 30), 3, 6)
def lock__open(): lock(1)
@pic((-2, -2, 90, 204), 1.9, 0, outline=0)
def door():
    """One half of the gate, 86 x 200, its hinges on the left; its lower left corner is (0, 0)."""
    for i in range(4): B.box(10.8 + i * 21.5, 0, 100, 21, 8, 200, B.mat(('#b4743c', '#a86a34')[i % 2], .65, coat=.15, bump=.35, bump_size=4, second='#96602e'), 1.8)
    m = B.mat('#7b8299', .35, metal=.4, coat=.3)
    for z in (52, 132): B.box(41, -5, z, 84, 4, 10, m, 1.6); [B.ball(8 + k * 17, -8, z, 2.4, m) for k in range(5)]
    B.ring(74, -8, 92, 7, 1.7, B.mat('#f2c23a', .3, metal=.5, coat=.4), rot=(PI / 2, 0, 0))

if __name__ == '__main__':
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else P): f, box_, px, pitch, k = P[n]; B.render(n, f, sys.argv[1], box=box_, px=px * float(os.environ.get('PXK', 1)), pitch=pitch, **k); n.startswith('bl_cloud') and cool(sys.argv[1], n); print(n, flush=True)
