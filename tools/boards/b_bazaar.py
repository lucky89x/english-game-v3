"""Figures and furniture of Bazaar Bargain (atlas b_bazaar). Names start with bz_.   tools/boards/blend.sh tools/boards/b_bazaar.py <folder> [name,…]"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math, b3d as B, desert_kit as D
PI = math.pi; P = {}
def pic(box=(-70, -70, 70, 70), px=2.4, pitch=12, **k):
    def go(f): P['bz_' + f.__name__.replace('__', '~')] = (f, box, px, pitch, k); return f
    return go
gold = lambda: B.mat('#efb93f', .3, metal=.5, coat=.3)
wood = lambda c='#c98f52': B.mat(c, .6, coat=.15, bump=.25, bump_size=4, second=B.darker(c, .12))

# ---- the baskets and crates of the counter: the front edge stands on z = 0, the rim is 21 high, 82 wide
def weave(half):
    """A woven basket: rods round upright sticks. half: only the side that is near."""
    a, b = B.mat('#dba560', .75, bump=.4, bump_size=30), B.mat('#bd8340', .75, bump=.4, bump_size=30); n = 30; lo, hi = (PI, 2 * PI) if half else (0, 2 * PI)
    for j in range(5):
        z = 2.2 + j * 3.9; R = 32 + z * .34
        for k in range(n):
            t = 2 * PI * k / n
            if not lo - .01 <= t < hi: continue
            u = t + PI / n; q = R + (1.3 if (k + j) % 2 else -.5); o = B.box(math.cos(u) * q, math.sin(u) * q, z, 2 * PI * R / n + 1.4, 3, 4.3, a if (k + j) % 2 else b, 1.6, rot=(0, 0, u + PI / 2))
    pts = [(math.cos(lo + (hi - lo) * i / 24) * 40, math.sin(lo + (hi - lo) * i / 24) * 40, 21) for i in range(25)]; B.tube(pts[:-1] if not half else pts, 2.6, B.mat('#f0c37c', .6, bump=.5, bump_size=30), closed=not half)
@pic((-48, -12, 48, 40), 2.6, 16)
def basket(): weave(False); B.cyl(0, 0, 2, 33, 3, B.mat('#8a5426', .9))
@pic((-48, -12, 48, 40), 2.6, 16)
def basket__front(): weave(True)
@pic((-48, -12, 48, 30), 2.6, 16)
def crate():
    for i in range(3): B.box(0, -12, 3 + i * 6, 74, 5, 5.4, wood(), 1)
    B.box(0, 4, 8, 72, 28, 16, wood('#a8713c'), 1); cl = B.tint('col', '#3f9a94', .85, bump=.4, bump_size=40); B.box(0, 1, 18, 80, 36, 2.6, cl, 1.2)
    for i in range(5): B.cyl(-32 + i * 16, -17, 16, 8, 2.6, cl, rot=(PI / 2, 0, 0), bevel=.8)
    for i in range(5): B.ball(-32 + i * 16, -18.6, 11.4, 1.5, gold())
    B.box(0, -17.6, 18, 78, 1.4, 1.6, B.mat('#fff0cf', .8), .5)

# ---- the tray, the mat for the money, the cart, the table: flat things that lie before the child
def rounded(w, h, r, n=7): return [(sx * (w / 2 - r) + math.cos(a) * r, sz * (h / 2 - r) + math.sin(a) * r) for sx, sz, a0 in ((1, 1, 0), (-1, 1, PI / 2), (-1, -1, PI), (1, -1, 1.5 * PI)) for a in (a0 + PI / 2 * i / n for i in range(n + 1))]
@pic((-280, -73, 280, 73), 2., 14)
def tray():
    """Brass, 544 x 124, the inside 522 x 104: things are laid on it."""
    B.flat(rounded(544, 126, 24), 12, gold(), y=0, bevel=4, holes=[rounded(520, 102, 15)[::-1]]); B.flat(rounded(530, 112, 18), 4, B.mat('#eec47c', .75, bump=.12, bump_size=3), y=3, bevel=1)
    m = B.mat('#b87c22', .4, metal=.4)
    for i in range(27): B.ball(-260 + i * 20, -5.4, 57, 1.7, m); B.ball(-260 + i * 20, -5.4, -57, 1.7, m)
    B.flat(rounded(506, 88, 10), 1, B.mat('#d09a44', .6), y=.8, bevel=.3, holes=[rounded(501, 83, 8)[::-1]])
@pic((-160, -96, 160, 96), 2., 14)
def mat():
    """A cloth for the coins, 304 x 176."""
    B.flat(rounded(304, 176, 14), 7, B.mat('#2c7c78', .95, bump=.5, bump_size=40, second='#328680'), y=0, bevel=2.4); g = B.mat('#f2d48a', .7)
    for w, h in ((288, 160),):
        q = rounded(w, h, 9)
        for (a, b), (c, d) in zip(q, q[1:] + q[:1]):
            L = math.hypot(c - a, d - b); n = max(1, round(L / 8))
            for i in range(n): t = (i + .5) / n; B.box(a + (c - a) * t, -4, b + (d - b) * t, min(5, L / n), 1.6, 1.5, g, .5, rot=(0, -math.atan2(d - b, c - a), 0))
    for sx in (-1, 1):
        for sz in (-1, 1): B.star(sx * 134, -4, sz * 70, 6, g, 2, .4, 4, .5)
def cart(w, slots, wheels, top, base):
    a = wood('#b67c3c'); B.box(0, 0, -base - 8, w, 26, 16, a, 3); B.box(0, -14, -base - 8, w - 8, 2, 3, gold(), 1)
    for x, y, r in wheels:
        B.ring(x, -17, -y, r - 2, 2.6, wood('#8a5426'), rot=(PI / 2, 0, 0)); B.cyl(x, -17, -y, 4, 7, gold(), rot=(PI / 2, 0, 0))
        for i in range(4): B.box(x, -17, -y, 2 * r - 5, 2, 2.4, wood('#a56a34'), .6, rot=(0, i * PI / 4, 0))
    for x, sw in slots:
        h = base - top; z = -(top + base) / 2; B.box(x, 8, z, sw - 2, 3, h - 2, B.mat('#ebcd96', .85, bump=.15), 1); m = wood('#a8703a')
        for k in (-1, 1): B.box(x + k * (sw / 2 - 2), 0, z, 4, 20, h, m, 1.4); B.box(x, 0, z + k * (h / 2 - 2), sw, 20, 4, m, 1.4)
@pic((-194, -60, 194, 34), 2., 12)
def cart4():
    """The cart of the feast, 372 x 46: the picture is seen from its middle; four boxes."""
    cart(372, [(-186 + 48 + i * 92, 88) for i in range(4)], [(-146, 40, 14), (144, 40, 14)], -26, 20)
@pic((-220, -56, 220, 56), 2., 12)
def cart3(): cart(424, [(-216 + 69 + i * 137, 128) for i in range(3)], [(-146, 36, 14), (134, 36, 14)], -50, 24)
@pic((-280, -60, 280, 60), 2., 12)
def table():
    """The long table: its top from 452 to 476, the cloth down to 552 (the middle of the picture is 502)."""
    B.box(0, 0, 38, 548, 60, 8, B.mat('#efe3cc', .75), 3); B.box(0, -27, -8, 532, 6, 84, B.mat('#e6d9bf', .85, bump=.3, bump_size=8), 2.4)
    for i in range(27): B.cyl(-260 + i * 20, -28.4, -10, 8, 80, B.mat('#e9dcc3', .85), bevel=2)
    for i in range(13): x = -244 + i * 40.6; B.flat([(x - 19, 32), (x + 19, 32), (x, 6)], 3, B.mat('#c8385a' if i % 2 else '#efbb4c', .8), y=-38, bevel=1); B.ball(x, -39, 4, 2.6, gold())
    B.box(0, -38, 33, 534, 3, 3, gold(), 1)

# ---- things to sell, 100 units, standing on z = -45 when they stand
@pic()
def carpet():
    c = lambda h: B.mat(h, .95, bump=.7, bump_size=50)
    for w, h, col, d in ((94, 62, '#b5343a', 5), (80, 48, '#eab552', 6), (72, 40, '#2f6f86', 7)): B.box(0, 0, 0, w, d, h, c(col), 1.6)
    B.flat([(-25, 0), (0, 18), (25, 0), (0, -18)], 8, c('#ecdcae'), bevel=.8); B.flat([(-16, 0), (0, 12), (16, 0), (0, -12)], 9, c('#b5343a'), bevel=.8); B.star(0, -5, 0, 7, c('#f6d56a'), 2, .4, 4, .5)
    for x in (-29, 29):
        for z in (-13, 13): B.star(x, -4, z, 5.4, c('#f6d56a'), 2, .4, 4, .5)
    for i in range(10):
        for k in (-1, 1): B.tube([(k * 46, 0, -27 + i * 6), (k * 54, 0, -28 + i * 6)], 1.2, B.mat('#f3e2b8', .9))
@pic()
def drum():
    B.lathe([(26, -36), (24, -10), (32, 22)], wood('#c0592e'), curve=True); r = B.mat('#f6e2b6', .8)
    for i in range(12): a = i * PI / 6; b = a + PI / 12; e = a + PI / 6; B.tube([(math.cos(a) * 32, math.sin(a) * 32, 20), (math.cos(b) * 27, math.sin(b) * 27, -32), (math.cos(e) * 32, math.sin(e) * 32, 20)], 1.1, r, smooth=False)
    B.ring(0, 0, -34, 26, 3, gold()); B.ring(0, 0, 22, 32.4, 3.2, B.mat('#8a3d1e', .6)); B.lathe([(0, 26), (28, 26), (32, 23)], B.mat('#fff0d4', .6, coat=.2)); B.lathe([(0, 26.6), (17, 26.4)], B.mat('#f0d3a0', .7), curve=False)
@pic((-72, -70, 76, 70))
def lamp():
    g = gold(); B.lathe([(0, 26), (22, 26), (26, 20)][::-1], g, -4, 0, -60, curve=False); B.lathe([(23, -42), (20, -36), (8, -30), (9, -24), (30, -14), (39, 2), (26, 13), (10, 17)], g, -4)
    B.tube([(26, 0, -4), (44, 0, 4), (56, 0, 21), (62, 0, 25)], [13, 8, 5, 6], g); B.ring(63, 0, 26, 5, 1.5, B.mat('#fbd668', .3, metal=.5), rot=(0, .5, 0)); B.tube([(-34, 0, -8), (-58, 0, 2), (-60, 0, 20), (-42, 0, 22), (-32, 0, 10)], [4, 4, 4, 3.6, 3], g)
    B.lathe([(16, 14), (17, 18), (9, 25), (4, 28), (0, 29)], B.mat('#e0a236', .3, metal=.5), -4); B.ball(-4, 0, 33, 5.6, B.mat('#d8485a', .15, coat=1)); 
    for i in range(7): a = PI + (i + .5) * PI / 7; B.ball(-4 + math.cos(a) * 38.6, math.sin(a) * 38.6, 1, 3.2, B.mat('#d8485a' if i % 2 else '#3fa6a0', .15, coat=1))
@pic((-45, -45, 45, 45), 2.4, 10)
def cloth():
    """A cloth thrown over something, 62 wide and 62 high round (0, 0)."""
    m = B.tint('col', '#7a5ab0', .85, bump=.35, bump_size=30); n = 132; prof = [(4, 36), (12, 35), (18, 31.6), (20.6, 22), (22.6, 6), (25.4, -14), (28, -31)]; vs, fs = [], []
    for j, (r, z) in enumerate(prof):
        for k in range(n): a = 2 * PI * k / n; f = max(0, (j - 2) / 4); q = r * (1 + (.04 + .19 * f) * min(1, f * 3) * math.sin(a * 11 + .9)); vs.append((q * math.cos(a), q * math.sin(a) * .9, z + 2.4 * f * math.sin(a * 11 + 1.6)))
    vs.append((0, 0, 36.4)); 
    for j in range(len(prof) - 1): fs += [(j * n + k, (j + 1) * n + k, (j + 1) * n + (k + 1) % n, j * n + (k + 1) % n) for k in range(n)]
    fs += [(len(vs) - 1, k, (k + 1) % n) for k in range(n)]
    import bpy, bmesh; me = bpy.data.meshes.new('c'); me.from_pydata(vs, [], fs); me.update(); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = B._add(me, m); s = o.modifiers.new('u', 'SUBSURF'); s.levels = s.render_levels = 2
    B.star(0, -26, 9, 7.6, B.mat('#f6d56a', .7), 2, .4, 4, .6)
@pic((-92, -52, 92, 82), 2.2, 14)
def gift():
    """The present for the Sultan, 144 wide; the lid lies beside: something can stand in it (its rim is z = 44)."""
    b, l, g = B.mat('#7a5ab0', .5, coat=.3, spots=('#a48ad4', 15)), B.mat('#9a74cc', .5, coat=.3), B.mat('#f6cf5c', .4, coat=.5); B.box(0, 0, 0, 140, 60, 80, b, 4); B.box(0, 0, 44, 158, 72, 22, l, 5)
    B.box(0, -.5, 0, 20, 63, 82, g, 2); B.box(0, -.5, 44, 21, 75, 24, g, 3)
    for k in (-1, 1): B.ring(k * 17, -34, 58, 13, 4.4, g, rot=(PI / 2, k * -.4, 0), sx=1.1, sz=1); B.tube([(0, -38, 56), (k * 14, -40, 40), (k * 20, -40, 24)], [4, 5, 4], g)
    B.ball(0, -38, 56, 7, g)
@pic((-56, -56, 56, 56), 1.7, 6)
def coin():
    """A toy coin, radius 50; the number is written by the game."""
    m = B.tint('col', '#f3cd5c', .32, coat=.6); f = PI / 2; B.cyl(0, 3, 0, 49, 9, m, rot=(f, 0, 0), bevel=3); B.ring(0, -2.4, 0, 43, 4.6, m, rot=(f, 0, 0)); B.cyl(0, -1, 0, 36, 4, m, rot=(f, 0, 0), bevel=1.4)

# ---- the roof of the old stall, the jar for the gold, the tag with the price
@pic((-280, -40, 280, 40), 2., 8, outline=.8)
def awning():
    """Fourteen rolls of cloth, 560 wide: hangs from z = 20 to z = -20 (scallops)."""
    B.box(0, 4, 17, 559, 9, 8, B.mat('#c2402e', .85), 3)
    for i in range(14):
        m, n = (B.mat('#e2503a', .85, bump=.15, bump_size=30), B.mat('#ffc88a', .8)) if i % 2 == 0 else (B.mat('#fbe6c6', .9, bump=.15, bump_size=30), B.mat('#e0785e', .8)); x = -260 + i * 40
        B.flat([(-19.7, 20), (-19.7, -4)] + [(math.cos(PI + a * PI / 14) * 19.7, -4 + math.sin(PI + a * PI / 14) * 16) for a in range(1, 14)] + [(19.7, -4), (19.7, 20)], 4, m, y=-2 - (i % 2) * .8, bevel=1.8, x=x, rot=(-.16, 0, 0))
        B.tube([(x + math.cos(PI + a * PI / 12) * 15.8, -6.6, -4 + math.sin(PI + a * PI / 12) * 12.4) for a in range(13)], .8, n, smooth=False)
@pic((-290, -20, 290, 20), 2., 8, outline=.8)
def beam():
    B.box(0, 0, 0, 576, 14, 30, wood('#b0713c'), 4); B.box(0, -7, 12, 570, 2, 2.4, gold(), .8); B.box(0, -7, -12, 570, 2, 2.4, gold(), .8)
@pic((-10, -170, 10, 170), 2., 4, outline=.8)
def post():
    B.cyl(0, 0, 0, 6, 330, wood('#a86a38'), bevel=1)
    for z in (-120, 0, 120): B.cyl(0, 0, z, 7, 6, gold(), bevel=1.4)
JAR = [(0, -36), (22, -36), (31, -30), (35, -14), (34, 4), (28, 16), (23, 23), (23, 28)]
@pic((-46, -42, 46, 44), 2.6, 12)
def jar():
    B.lathe(JAR, B.mat('#a9d6e0', .15, coat=1, glow=.06)); B.ring(0, 0, 26, 23.6, 2.4, B.mat('#d8f0f2', .1, coat=1)); B.cyl(0, 0, 32, 21, 11, wood('#d49a58'), r2=25, bevel=2.4); B.tube([(math.cos(a * PI / 12) * 24.6, math.sin(a * PI / 12) * 24.6, 21) for a in range(24)], 1.5, B.mat('#c8484a', .8), closed=True); B.tube([(0, -25, 21), (6, -29, 13), (9, -31, 5)], 1.4, B.mat('#c8484a', .8)); B.tube([(0, -25, 21), (-5, -29, 14), (-6, -31, 7)], 1.4, B.mat('#c8484a', .8)); B.ball(0, -26, 21, 3, B.mat('#c8484a', .8))
@pic((-46, -42, 46, 44), 2.6, 12, outline=0)
def jar__front():
    """The light on the glass, over the coins."""
    w = B.mat('#ffffff', .4, glow=.8, alpha=.5); B.tube([(-24, -26, 9), (-29, -20, -4), (-28, -20, -18)], [1.4, 2.6, 1.2], w); B.tube([(26, -22, 0), (27, -21, -10)], [.9, 1.2], w)
@pic((-66, -34, 70, 34), 2.6, 8)
def tag():
    """A tag of strong paper, 112 x 52, its hole on the right."""
    q = [(-54, -26), (-54, 26), (38, 26), (58, 5), (58, -5), (38, -26)]; hole = [(46 + math.cos(-a * PI / 8) * 4.6, math.sin(-a * PI / 8) * 4.6) for a in range(16)]; B.flat(q, 6, B.mat('#ffe08a', .75, bump=.12, bump_size=20), y=0, bevel=1.6, holes=[hole]); B.ring(46, -3, 0, 5.4, 1.3, gold(), rot=(PI / 2, 0, 0))
    B.tube([(46, -2, 0), (54, -6, 9), (64, -4, 16)], 1., B.mat('#c8484a', .9)); B.tube([(46, -2, 0), (56, -5, 2), (66, -3, -6)], 1., B.mat('#c8484a', .9))

if __name__ == '__main__':
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else P): f, box, px, pitch, k = P[n]; B.render(n, f, sys.argv[1], box=box, px=px * float(os.environ.get('PXK', 1)), pitch=pitch, **k); print(n, flush=True)
