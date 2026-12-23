"""The sweets of Mimi's shop, big and glossy, each with its own outline: bonbon, ring, star, jelly cube, drop, heart. Also the striped ones, the wrapper, the ice, the rainbow ball, the jar."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, b3d as B, harbour_kit as H
from mathutils import Vector
PI = math.pi
COL = ['#f01f38', '#ff7d0a', '#ffc90f', '#2fc443', '#2273ff', '#a63cf0']
LOW = ['#c80f2c', '#f05c00', '#ffb000', '#149a34', '#0f4fe0', '#8420d8']


def sugar(k, mark='', turned=False):
    """The shiny candy of colour k. turned: the shape was turned to look at the child, so its own up is Y."""
    if mark: return B.mat(COL[k], .22, coat=1., soft=.12, stripes=('#fffaf4', .052, {'row': 'Y' if turned else 'Z', 'col': 'X'}[mark]))
    return B.mat(COL[k], .2, coat=1., soft=.2, second=LOW[k])


def bonbon(m, k=0):
    B.ball(0, 0, 0, 29, m, sx=1.06, sy=.85)
    for s in (-1, 1):      # the pleated paper ends
        n, vs, fs, R = 72, [], [], [(26, 7), (30, 6), (36, 12), (43, 19), (46.5, 21)]
        for x, r in R:
            for i in range(n): a = 2 * PI * i / n; q = r * (1 + .13 * math.cos(9 * a) * min(1, r / 14)); vs.append((s * (x + (1.6 * math.cos(9 * a) if r > 15 else 0)), math.cos(a) * q * .8, math.sin(a) * q))
        for j in range(len(R) - 1):
            for i in range(n): u = (i + 1) % n; fs.append((j * n + i, j * n + u, (j + 1) * n + u, (j + 1) * n + i))
        me = bpy.data.meshes.new('w'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, m); o.modifiers.new('s', 'SOLIDIFY').thickness = 1.4; B.ring(s * 28, 0, 0, 6.6, 2.4, B.mat('#fff3e0', .3, coat=1), rot=(0, PI / 2, 0))


def shape(k, mark=''):
    if k == 0: bonbon(sugar(0, mark))
    elif k == 1: o = B.ring(0, 0, 0, 25, 14.5, sugar(1, mark, True), rot=(PI / 2, 0, 0))
    elif k == 2: H.puff(H.round_off(H.star_pts(47, .56), 4, .22), 17, sugar(2, mark), z=-3)
    elif k == 3: B.box(0, 0, 0, 65, 46, 65, sugar(3, mark), 17, rot=(0, .0, 0)); B.box(0, -20, 0, 37, 14, 37, sugar(3, mark), 8)
    elif k == 4: H.puff([(math.sin(a) * 41 * math.sin(a / 2) ** 1.2, 46 * math.cos(a) - 0) for a in [2 * PI * i / 90 for i in range(90)]], 25, sugar(4, mark), mid=(0, -14), z=0)
    elif k == 5: H.puff(H.heart_pts(42), 20, sugar(5, mark), mid=(0, 2), z=3)


def rainbow():
    """A ball of six colours in a white swirl; the board turns it."""
    for i in range(6):
        a = i * PI / 3; pts = [(0, 0)] + [(math.cos(a + PI / 3 * j / 10 + .02) * 36, math.sin(a + PI / 3 * j / 10) * 36) for j in range(11)]; o = H.puff(H.round_off(pts, 2, .12), 15, B.mat(COL[i], .15, coat=1), mid=(math.cos(a + PI / 6) * 22, math.sin(a + PI / 6) * 22))
    B.ball(0, 3, 0, 36, B.mat('#fff8ee', .3, coat=1), sy=.34); B.ring(0, 0, 0, 37, 4.6, B.mat('#fffaf0', .25, coat=1), rot=(PI / 2, 0, 0)); H.puff(H.round_off(H.star_pts(15, .55), 3, .2), 6, B.mat('#ffd23a', .2, coat=1), y=-15)


def wrapper():
    """Gold foil round a sweet: a frame with four twisted corners; the sweet is seen in the middle."""
    g = B.mat('#ffc43a', .22, metal=.55, coat=.6); q = lambda r, c: H.round_off([(-r, -r), (r, -r), (r, r), (-r, r)], 4, c)
    B.flat(q(41, .22), 9, g, bevel=3.4, holes=[q(31.5, .25)[::-1]])
    for a in range(4):
        t = PI / 4 + a * PI / 2; c, s = math.cos(t), math.sin(t); o = B.lathe([(3, 0), (4.5, 5), (10, 13), (12, 15), (0, 13)], g, c * 46, 0, s * 46, rot=(0, PI / 2 - t, 0)); B.ring(c * 48, 0, s * 48, 4, 1.6, B.mat('#fff0b0', .3, metal=.4), rot=(0, PI / 2 - t, 0))
    f = B.box(0, -14, 0, 70, 1, 70, B.mat('#fff2b4', .05, coat=1, alpha=.2), .4)


def ice():
    m = B.mat('#bfe8ff', .06, coat=1, alpha=.36); B.box(0, 0, 0, 90, 60, 90, m, 13)
    e = B.mat('#f4fcff', .2, coat=1, alpha=.7); q = lambda r, c: H.round_off([(-r, -r), (r, -r), (r, r), (-r, r)], 4, c)
    B.flat(q(45, .18), 5, e, y=-28, bevel=2.2, holes=[q(39.5, .2)[::-1]]); w = B.mat('#ffffff', .5, soft=.1)
    B.blob([(-34, -22, 42, 7), (-20, -24, 45, 9), (-4, -22, 44, 7.5), (12, -24, 45, 9), (28, -22, 43, 7.5), (38, -20, 40, 5.5), (-25, -28, 36, 5), (20, -28, 37, 5)], w, res=1.3)
    for x, z, l in ((-22, 14, 26), (-12, 6, 34)): B.box(x, -33, z, l, .8, 3.4, B.mat('#ffffff', .2, alpha=.75), 1.6, rot=(0, -PI / 4, 0))


def jar():
    """A glass jar 100 wide and 110 high, its bottom on -50."""
    g = B.mat('#dff4fc', .05, coat=1, alpha=.2); e = B.mat('#a9d3e4', .12, coat=1, alpha=.8)
    q = lambda w, h, c: H.round_off([(-w, 0), (w, 0), (w, h), (-w, h)], 4, c)
    B.flat(q(49, 104, .17), 44, g, bevel=12, z=-50); B.flat(q(50, 105, .17), 6, e, y=-20, bevel=1.7, holes=[[(a, b + 3.4) for a, b in q(46.4, 98.4, .16)][::-1]], z=-50)
    B.box(0, -2, 55, 100, 44, 11, B.mat('#cfeaf4', .1, coat=1, alpha=.85), 5); B.box(0, -4, 50, 90, 40, 3, B.mat('#8fbfd2', .2, alpha=.7), 1.4)
    w = B.mat('#ffffff', .2, alpha=.8); B.box(-37, -25, 4, 6, 1, 58, w, .4 + 2.4); B.box(-37, -25, -34, 6, 1, 8, w, 2.6); B.box(37, -25, 16, 3.4, 1, 34, B.mat('#ffffff', .2, alpha=.6), 1.6)


def lid():
    m = B.tint('col', '#e5402f', .35, coat=.6); B.cyl(0, 0, 0, 54, 15, m, bevel=5); B.ring(0, 0, -6, 53.6, 2.6, B.mat('#fff2dc', .3, coat=.6)); B.lathe([(54, 0), (44, 6), (20, 10), (0, 11)], m, 0, 0, 5); B.lathe([(5, 0), (4.6, 5), (9, 10), (9, 15), (0, 19)], B.mat('#ffd35a', .25, coat=.8), 0, 0, 14)


def telephone():
    """The old red telephone of the shop, its foot on -42; the receiver is a picture of its own."""
    r = B.mat('#e4402f', .22, coat=1); q = B.mat('#fff4dc', .4, coat=.4); k = B.mat('#3a2418', .4)
    H.puff(H.round_off([(-40, -42), (40, -42), (34, 0), (18, 30), (-18, 30), (-34, 0)], 3, .2), 20, r, mid=(0, -10), flat=.62); B.cyl(0, -20, -8, 23, 6, q, rot=(PI / 2, 0, 0), bevel=2)
    for i in range(9): a = i * PI / 5 - .6; B.cyl(math.cos(a) * 15.5, -23.6, -8 + math.sin(a) * 15.5, 3.5, 2, k, rot=(PI / 2, 0, 0), bevel=.6)
    B.cyl(0, -24, -8, 7, 3, r, rot=(PI / 2, 0, 0)); B.box(-15, 0, 32, 7, 16, 14, r, 3); B.box(15, 0, 32, 7, 16, 14, r, 3)


def receiver():
    r = B.mat('#e4402f', .22, coat=1); B.tube([(-38, -4, -2), (-22, -4, 7), (0, -4, 9), (22, -4, 7), (38, -4, -2)], 7, r)
    for s in (-1, 1): B.cyl(s * 39, -4, -6, 14, 14, r, bevel=5); B.cyl(s * 39, -4, -13, 12, 3, B.mat('#3a2418', .5))


def garland():
    """A string of little flags, 260 wide, hung up at both ends."""
    f = lambda u: -math.sin(u * PI) * 14; B.tube([(-130 + 260 * i / 10, 0, f(i / 10)) for i in range(11)], .9, B.mat('#fff6e6', .6))
    for i in range(8): u = (i + .5) / 8; H.puff(H.round_off([(-11, 0), (11, 0), (0, -23)], 2, .14), 1.6, B.mat(['#f01f38', '#ff8a14', '#ffd11a', '#36c94a', '#2f7dff', '#b048f0'][i % 6], .45, coat=.4), mid=(0, -8), flat=.7, x=-130 + 260 * u, y=-1, z=f(u), rot=(0, .06 * (i % 3 - 1), 0))


def balloon():
    m = B.tint('col', '#f03a4a', .14, coat=1); B.lathe([(0, -26), (4, -24), (14, -10), (20, 6), (17, 20), (8, 27), (0, 28)], m); B.lathe([(0, -25), (4.5, -30), (0, -29)], m); B.ball(-8, -16, 13, 4.4, B.mat('#ffffff', .3, glow=.8), sy=.3, sz=1.4, rot=(0, .4, 0))


PICS = {**{f'cy_{k}': (lambda k=k: shape(k)) for k in range(6)}, **{f'cy_{k}~{m}': (lambda k=k, m=m: shape(k, m)) for k in range(6) for m in ('row', 'col')},
        'cy_bow': rainbow, 'cy_wrap': wrapper, 'cy_ice': ice, 'cy_jar': jar, 'cy_lid': lid, 'cy_phone': telephone, 'cy_receiver': receiver, 'cy_flags': garland, 'cy_balloon': balloon}
if __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2].split(',') if len(sys.argv) > 2 else list(PICS)
    for n in names: B.render(n, PICS[n], out, outline=0 if n in ('cy_ice', 'cy_jar', 'cy_wrap') else 1.1, **({'box': (-140, -40, 140, 40)} if n == 'cy_flags' else {}), pitch=8 if n.startswith('cy_l') else 4 if n in ('cy_jar', 'cy_ice', 'cy_wrap') else 6); print(n, flush=True)
    if len(sys.argv) > 3: B.look(out, names, sys.argv[3], cols=6, cell=200)
