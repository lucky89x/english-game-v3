"""Backgrounds of the harbour group: Catch of the Day (the sea under the pier, four times of the day, the pier of Fishing), Quayside Crane, Mimi's Sweet Shop, the Word Chest."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random, b3d as B, scene as S, harbour_kit as H
from mathutils import Vector
PI, TAU = math.pi, 2 * math.pi; L = H.at_line; mix = B.mix
CANDY = ['#f01f38', '#ff7d0a', '#ffc90f', '#2fc443', '#2273ff', '#a63cf0']


# ================================================================ the sweet shop
LAND = {'': dict(wall='#ffe6d2', stripe='#ffd2b8', wood='#d2954f', dark='#8f5426', sky=('#7cc8f0', '#e6f6fb'), cloth='#e8443a', low='#f3a98c'),
        'sky': dict(wall='#cfe4f8', stripe='#b2d3f1', wood='#a9c4e6', dark='#5c86c0', sky=('#4a9ce8', '#e4f3fd'), cloth='#3f86dc', low='#a6c9ee'),
        'dream': dict(wall='#eadcf8', stripe='#d9c6f0', wood='#b592d6', dark='#6b4fa8', sky=('#2f2a72', '#b083cc'), cloth='#a45ad0', low='#c3a4e4')}


def awning(x0, x1, line, h, y, a, b='#fff6e6', n=8, out=26):
    """A striped roof of cloth: from the wall down to the front, with round tongues. line: its upper edge."""
    w = (x1 - x0) / n
    for i in range(n):
        m = B.mat(a if i % 2 == 0 else b, .8, bump=.2, bump_size=30); x = x0 + w * (i + .5); z = L(line, y); t = h * .62; o = B.box(x, y - out / 2, z - t / 2, w, math.hypot(out, t), 2.4, m, .8, rot=(math.atan2(t, out), 0, 0)); B.box(x, y - out, z - t - h * .1, w, 2.4, h * .24, m, .8); B.cyl(x, y - out + .8, z - t - h * .2, w / 2 - .1, 2.6, m, rot=(PI / 2, 0, 0), bevel=.6)
    B.cyl((x0 + x1) / 2, y - 1, L(line, y) + 1, 2.4, x1 - x0 + 4, B.mat('#fff2da', .5), rot=(0, PI / 2, 0))


def sweets_in(x, y, z, w, h, k, seed=0):
    """Small sweets that fill a jar."""
    rnd = random.Random(seed); r = w * .115; m = [B.mat(CANDY[k], .2, coat=1), B.mat(B.lighter(CANDY[k], .25), .2, coat=1)]
    for j in range(int(h / (r * 1.6))):
        for i in range(4): B.ball(x - w * .33 + i * w * .22 + (j % 2) * w * .06 - w * .03, y - w * .2 + rnd.uniform(-2, 1), z + r + j * r * 1.6, r, m[rnd.randrange(2)])


def glass(x, y, line, w, h, k, lid, seed=0, full=.72):
    """A closed jar of sweets on a shelf."""
    z = L(line, y); sweets_in(x, y, z + 1, w, h * full, k, seed); B.lathe([(0, 0), (w * .42, 0), (w * .48, h * .06), (w * .48, h * .8), (w * .36, h * .92), (w * .36, h)], B.mat('#e4f6fc', .05, coat=1, alpha=.22), x, y, z); B.cyl(x, y, z + h * 1.02, w * .42, h * .14, B.mat(lid, .35, coat=.6), bevel=1.6); B.ball(x, y, z + h * 1.13, w * .09, B.mat('#ffd35a', .3, coat=.6)); B.box(x - w * .3, y - w * .46, z + h * .42, w * .07, .6, h * .5, B.mat('#ffffff', .2, alpha=.7), .3)


def lolly(x, y, z, h, r, a, b='#ffffff', lean=0):
    top = (x + lean * h, y, z + h); B.tube([(x, y, z), top], 1.3, B.mat('#fff8ec', .5)); B.cyl(top[0], y, top[2] + r * .7, r, r * .42, B.mat(a, .2, coat=1), rot=(PI / 2, 0, 0), bevel=r * .18); pts = [(top[0] + math.cos(t * .8) * r * t / 17, y - r * .23, top[2] + r * .7 + math.sin(t * .8) * r * t / 17) for t in range(2, 16)]; B.tube(pts, r * .075, B.mat(b, .3, coat=1))


def window_view(theme, x0, x1, z0, z1, y):
    """What is seen through the window."""
    m = (x0 + x1) / 2
    if theme == '':
        B.box(m, y + 260, L(z0, y + 260) - 6, 260, 100, 60, B.mat('#a6d672', .9, bump=.3, second='#94c95f'), 20); q = S.T['pitch']; g = lambda f, dx, l, h, **k: B.group(lambda: None)
        for x, h, c in ((x0 + 22, 58, '#5fb650'), (x1 - 16, 40, '#74c25a')): z = L(z0 + 16, y + 200); B.tube([(x, y + 200, z), (x, y + 200, z + h * .5)], h * .06, B.mat('#8a5a34', .8)); B.blob([(x, y + 200, z + h * .7, h * .28), (x - h * .2, y + 196, z + h * .58, h * .2), (x + h * .2, y + 196, z + h * .6, h * .2)], B.mat(c, .8, bump=.4, bump_size=9), res=1.6, stiff=2.2)
        z = L(z0 + 18, y + 230); B.box(m + 8, y + 230, z + 12, 28, 20, 24, B.mat('#fff1d8', .8), 1.4); o = B.cyl(m + 8, y + 230, z + 31, 24, 16, B.mat('#e2674a', .6), r2=3, bevel=1, n=4, rot=(0, 0, PI / 4)); B.box(m + 8, y + 219, z + 8, 7, 1, 14, B.mat('#9a6236', .7), .4); S.cloud(m + 30, z1 - 20, .55, 700); S.cloud(m - 34, z1 - 36, .4, 700)
    elif theme == 'sky': S.cloud(m - 34, z0 + 26, 1.2, 700); S.cloud(m + 34, z0 + 14, 1.3, 740); S.cloud(m + 26, z1 - 26, .7, 700); S.cloud(m - 30, z1 - 44, .5, 720)
    else:
        for i in range(16): B.ball(x0 + (i * 37 % 100) / 100 * (x1 - x0), y + 400, L(z0 + 40 + (i * 53 % 97) / 97 * (z1 - z0 - 46), y + 400), .8 + i % 3 * .4, B.mat('#fff4c8', .5, glow=3))
        B.ball(x1 - 34, y + 380, L(z1 - 32, y + 380), 14, B.mat('#fff0b4', .6, glow=1.1)); c = B.mat('#c8a4e4', .9, glow=.1)
        for x, z, s in ((x0 + 22, z0 + 14, 1.), (x1 - 26, z0 + 8, 1.2)): B.blob([(x - 24 * s, y + 200, L(z, y + 200), 12 * s), (x - 6 * s, y + 200, L(z + 7 * s, y + 200), 16 * s), (x + 14 * s, y + 200, L(z + 4 * s, y + 200), 14 * s), (x + 30 * s, y + 200, L(z - 2, y + 200), 10 * s)], c, res=2, stiff=2)


def candy_shop(theme):
    """Behind the counter (560 x 400): the window on the left (14-172, 150-298 from the top), the little shelf for the jars of the day (204), the shelves on the right (226, 306)."""
    D = LAND[theme]; Y = 60; wood = B.mat(D['wood'], .45, coat=.35, bump=.12, bump_size=3, second=B.darker(D['wood'], .08)); dark = B.mat(D['dark'], .55, coat=.2); wall = B.mat(D['wall'], .85, stripes=(D['stripe'], 1 / 44, 'X')); H0 = 400
    x0, x1, z0, z1 = 26, 160, 114, 238; B.flat([(-40, -20), (610, -20), (610, 440), (-40, 440)], 10, wall, y=Y + 5, bevel=.1, holes=[[(x0, L(z0, Y)), (x0, L(z1, Y)), (x1, L(z1, Y)), (x1, L(z0, Y))]])
    window_view(theme, x0, x1, z0, z1, Y)
    for x in (x0, x1): B.box(x, Y - 3, L((z0 + z1) / 2, Y), 10, 14, z1 - z0 + 14, wood, 3)
    B.box((x0 + x1) / 2, Y - 4, L(z0, Y) - 2, x1 - x0 + 26, 22, 9, wood, 3); B.box((x0 + x1) / 2, Y - 3, L(z1, Y), x1 - x0 + 12, 14, 10, wood, 3); B.box((x0 + x1) / 2, Y, L((z0 + z1) / 2, Y), 5, 7, z1 - z0, wood, 1.6); B.box((x0 + x1) / 2, Y, L(z0 + (z1 - z0) * .62, Y), x1 - x0, 7, 5, wood, 1.6)
    awning(12, 174, 258, 30, Y - 8, D['cloth'], n=7)
    # the low wall: painted boards and a rail
    B.box(280, Y - 1, L(34, Y), 640, 8, 70, B.mat(D['low'], .6, coat=.2), 0); B.box(280, Y - 6, L(70, Y), 640, 9, 6, B.mat('#fff6e8', .5, coat=.3), 2)
    for i in range(20): B.box(i * 30, Y - 5.4, L(34, Y), 1.8, 1, 66, B.mat(B.darker(D['low'], .16), .7), .4)
    # shelves
    def shelf(a, b, line, d=26): B.box((a + b) / 2, Y - d / 2, L(line, Y - d) - 4, b - a, d, 8, wood, 2.4); [B.box(x, Y - d * .4, L(line, Y - d) - 13, 5, d * .7, 13, dark, 2) for x in (a + 18, b - 18)]
    shelf(184, 378, 196, 24)
    for line in (174, 94): shelf(392, 566, line, 30)
    for i, (x, k) in enumerate(((410, 0), (447, 1), (501, 2), (538, 3))): glass(x, Y - 17, 178, 30, 38, k, D['cloth'], i)
    for i, (x, k) in enumerate(((410, 2), (447, 4), (501, 3), (538, 5))): glass(x, Y - 17, 98, 30, 38, k, D['cloth'], i + 9)
    # over the low wall: between window and shelf a stand of lollipops
    y = Y - 26; B.box(196, y, L(80, y), 34, 20, 15, B.mat('#fff4e2', .5, coat=.4), 4)
    for i, (dx, h, r, c, l) in enumerate(((-9, 30, 9, CANDY[0], -.14), (0, 42, 11, CANDY[4], 0), (10, 28, 9, CANDY[3], .16))): lolly(196 + dx, y, L(86, y), h, r, c, lean=l)
    B.box(372, y, L(80, y), 26, 20, 18, B.mat(CANDY[5], .4, coat=.6), 3); B.box(372, y - .6, L(80, y), 5, 20, 19, B.mat('#ffe27a', .3, coat=.6), 1); B.box(352, y + 2, L(78, y), 20, 18, 13, B.mat(CANDY[2], .4, coat=.6), 3); B.box(352, y + 1.4, L(78, y), 4, 18, 14, B.mat('#fff6ee', .3, coat=.6), 1)


def candy_counter(theme):
    """The counter, a strip of 560 x 58: its top 20, then the front."""
    D = LAND[theme]; wood = B.mat(D['wood'], .35, coat=.5, bump=.12, bump_size=3, second=B.lighter(D['wood'], .1)); dark = B.mat(D['dark'], .5, coat=.25, bump=.15, bump_size=3); B.box(280, 20, L(46, 0), 640, 100, 14, wood, 5); B.box(280, 8, L(16, 0), 640, 60, 60, dark, 0)
    for i in range(8): B.box(35 + i * 70, -23, L(12, -23), 58, 5, 36, B.mat(B.lighter(D['dark'], .12), .5, coat=.3), 3)


def tree(x, line, h, c, y=None): S.tree(x, line, h, c, seed=round(x))
def moon(x, line, r, far=2600, col='#ffe9a8'):
    """A round moon with soft hollows."""
    z = L(line, far); o = B.ball(x, far, z, r, H.painted(.8, 0, 0)); H.paint(o, lambda a, b, c: mix(col, '#e0b868', .55 * max([H.smooth(k, k * .7, math.hypot(a - p, c - q)) for p, q, k in ((-.36 * r, .3 * r, .3 * r), (.3 * r, -.1 * r, .22 * r), (-.1 * r, -.44 * r, .26 * r), (.2 * r, .5 * r, .15 * r))]))); m = o.data.materials[0].copy(); o.data.materials[0] = m; nt = m.node_tree; nt.links.new([n for n in nt.nodes if n.type == 'ATTRIBUTE'][0].outputs['Color'], nt.nodes['Principled BSDF'].inputs['Emission Color']); nt.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .62


def cloud_floor(theme, line, n=3):
    c = B.mat('#d3e2f8' if theme == 'sky' else '#cdb0ea', .9, glow=.05 if theme == 'sky' else .12)
    for r in range(n):
        for i in range(8): s = 2 + .5 * ((i * 7 + r * 3) % 4) / 3; x = -20 + i * 84 + (r % 2) * 42; l = line - r * 46 + ((i * 5 + r) % 3) * 6; y = S.y_of(l); B.blob([(x - 30 * s * .6, y, 2, 12 * s), (x - 6 * s, y, 7 * s, 15 * s), (x + 15 * s, y, 5 * s, 14 * s), (x + 34 * s * .7, y, 0, 11 * s)], c, res=3, stiff=2)


def sky_back(theme, h, moon=None):
    D = LAND[theme]
    def back(w, hh):
        im = H.grad(w, hh, [(0, D['sky'][0]), (h, D['sky'][1]), (hh, '#fff6da' if theme != 'dream' else '#e6b8d0')])
        if theme == 'dream':
            from PIL import ImageDraw
            d = ImageDraw.Draw(im)
            R = random.Random(9)
            for i in range(70): x, y, r = R.uniform(4, 556), R.uniform(4, 230), R.choice((.6, .7, .9, 1.2, 1.6)); d.ellipse([(x - r) * 2, (y - r) * 2, (x + r) * 2, (y + r) * 2], (255, 246, 214, 255))
        return im
    return back


def house(x, line, w, h, col, roof, seed=0):
    """A small toy house with a pointed roof."""
    y = S.y_of(line); z = S.up(h) * .6; d = w * .7; B.box(x, y, z / 2, w, d, z, B.mat(col, .8, bump=.1), 2); a = S.up(h) * .4
    P = [(-w * .6, 0), (0, a * 1.15), (w * .6, 0), (w * .5, -3), (0, a * .98), (-w * .5, -3)]; B.flat([(-w / 2, -1), (0, a * .98), (w / 2, -1)], d * .92, B.mat(col, .8, bump=.1), y=y, x=x, z=z, bevel=.4); B.flat(P, d + 8, B.mat(roof, .65, coat=.2), y=y, x=x, z=z, bevel=1.2); wh, gl = B.mat('#fff8ea', .6), B.mat('#7fc0de', .2, coat=.8)
    for q in (-.26, .26): B.box(x + w * q, y - d / 2 - .6, z * .62, w * .22, 2, z * .34, wh, .8); B.box(x + w * q, y - d / 2 - 1.8, z * .62, w * .15, 1, z * .26, gl, .4)
    B.box(x, y - d / 2 - .6, z * .2, w * .2, 2, z * .42, B.mat(B.darker(roof, .3), .7), .8); B.box(x + w * .26, y, z + a * .75, w * .13, w * .13, a * .7, B.mat('#c97a5a', .8), 1)


def candy_street(theme):
    """The way of the levels: the shop front from 330 down (the awning, the striped wall, the counter at 506); before it the village, the clouds or the night."""
    D = LAND[theme]; Y = 100
    if theme == '':
        S.stage(ground='#a6d874', horizon=300, second='#93cb60'); S.hill(110, 296, 380, 50, '#b7de8c', 200); S.hill(440, 296, 460, 66, '#c4e49c', 260)
        for x, l, w, h, c, r in ((92, 262, 58, 70, '#fff0d6', '#e2674a'), (168, 272, 50, 58, '#ffdcc0', '#5a9ad0'), (246, 262, 60, 76, '#fbe6b4', '#d8506a'), (330, 272, 52, 62, '#e6f0d8', '#e8923a'), (412, 262, 60, 74, '#ffe2d2', '#7a6ac8'), (478, 274, 46, 56, '#fff4dc', '#4fa878')): house(x, l, w, h, c, r)
        for x, l, h, c in ((40, 250, 104, '#58b04c'), (526, 250, 112, '#58b04c'), (130, 268, 46, '#74c25a'), (288, 270, 44, '#6cbc58'), (372, 270, 46, '#74c25a')): tree(x, l, h, c)
        S.cloud(110, 470, .9); S.cloud(330, 510, .7); S.cloud(470, 450, 1.)
    else:
        cloud_floor(theme, 278, 2)
        if theme == 'dream': moon(470, 446, 26, 2000)
        for x, l, w, h, c, r in ((86, 262, 54, 66, '#fff6fb', '#7fa8ec' if theme == 'sky' else '#8a6ad8'), (250, 270, 60, 74, '#f4f2ff', '#f29ac0'), (420, 264, 56, 68, '#fff6e6', '#ffc65a' if theme == 'sky' else '#d87ac8')): house(x, l, w, h, c, r)
        if theme == 'sky': [S.cloud(x, z, s) for x, z, s in ((90, 470, 1.), (300, 500, .8), (470, 440, 1.2))]
    wall = B.mat(D['wall'], .85, stripes=(D['stripe'], 1 / 44, 'X')); B.box(280, Y - 60, L(66, Y - 60), 640, 20, 330, wall, 0); awning(-6, 566, 232, 46, Y - 74, D['cloth'], n=14, out=30)
    wood = B.mat(D['wood'], .4, coat=.4, bump=.12, bump_size=3, second=B.darker(D['wood'], .08)); y = Y - 100; B.box(280, y, L(51, y) - 5, 640, 60, 14, wood, 5); B.box(280, y + 4, L(16, y), 640, 50, 60, B.mat(D['dark'], .5, coat=.3), 0)
    for i in range(8): B.box(35 + i * 70, y - 23, L(16, y - 23), 58, 5, 34, B.mat(B.lighter(D['dark'], .12), .5, coat=.3), 3)
    for x in (14, 546): B.cyl(x, Y - 82, L(120, Y - 82), 6, 170, B.mat('#fff6ee', .4, coat=.6, stripes=(D['cloth'], .06, 'Z')), bevel=1)


def flags(x0, x1, line, y, dip, n):
    f = lambda u: L(line - math.sin(u * PI) * dip, y); B.tube([(x0 + (x1 - x0) * i / 8, y, f(i / 8)) for i in range(9)], .7, B.mat('#fff6e6', .6))
    for i in range(n): u = (i + .5) / n; x = x0 + (x1 - x0) * u; H.puff(H.round_off([(-9, 0), (9, 0), (0, -19)], 2, .14), 1.3, B.mat(CANDY[i % 6], .5, coat=.3), mid=(0, -6), flat=.7, x=x, y=y - 1, z=f(u), rot=(0, .06 * (i % 3 - 1), 0))


def candy_party(theme):
    """Where the party is (560 x 430): two posts at 14 and 546, the flags at 158-174 from the top; the guests and the table stand over the lower 130."""
    D = LAND[theme]
    if theme == '':
        S.stage(ground='#9ed66c', horizon=150, second='#8bc957'); S.hill(120, 146, 400, 44, '#b7de8c', 200); S.hill(430, 146, 440, 58, '#c4e49c', 240)
        for x, l, w, h, c, r in ((196, 138, 46, 56, '#fff0d6', '#e2674a'), (366, 140, 48, 60, '#ffe2d2', '#5a9ad0')): house(x, l, w, h, c, r)
        for x, l, h, c in ((30, 104, 134, '#58b04c'), (532, 104, 140, '#58b04c'), (118, 134, 52, '#74c25a'), (446, 134, 54, '#6cbc58'), (282, 142, 44, '#74c25a')): tree(x, l, h, c)
        S.cloud(130, 300, .8); S.cloud(330, 330, .6); S.cloud(450, 290, .8); S.fence(160, 118, 240, 18, '#fff4e4')
    else:
        cloud_floor(theme, 128, 4)
        if theme == 'dream': moon(516, 312, 19, 2000)
        for x, l, w, h, c, r in ((130, 172, 60, 70, '#fff6fb', '#7fa8ec' if theme == 'sky' else '#8a6ad8'), (426, 172, 60, 70, '#fff6e6', '#f29ac0')): house(x, l, w, h, c, r)
    y = S.y_of(76)
    for x in (12, 548): B.cyl(x, y, L(176, y), 4.4, 214, B.mat('#fff6ee', .4, coat=.6, stripes=(D['cloth'], .07, 'Z')), bevel=1); B.ball(x, y, L(284, y), 8.5, B.mat('#ffd35a', .25, coat=.8))
    flags(12, 280, 274, y - 2, 22, 8); flags(280, 548, 274, y - 2, 22, 8)
    for x, z, k in ((40, 214, 0), (58, 192, 2), (28, 184, 4), (520, 212, 5), (502, 190, 1), (532, 180, 3)): B.ball(x, y - 6, L(z, y - 6), 13, B.mat(CANDY[k], .15, coat=1), sz=1.18); B.tube([(x, y - 6, L(z - 15, y)), (x + 4, y - 6, L(z - 36, y)), (30 if x < 280 else 530, y - 6, L(120, y))], .5, B.mat('#fff4e0', .6)); B.ball(x - 4, y - 17, L(z + 5, y - 17), 2.6, B.mat('#ffffff', .4, glow=.5), sy=.3)


def candy_table(theme):
    """The table of the party with its cloth, a strip of 560 x 76; its top is the first 14."""
    D = LAND[theme]; w = B.mat('#fffaf0', .7, coat=.1); B.box(280, 20, L(66, -14) - 2, 640, 70, 7, w, 3); n = 14
    for i in range(n): x = (i + .5) * 40; m = B.mat('#fff6e8' if i % 2 else D['cloth'], .75); B.box(x, -16, L(48, -16), 40.4, 3, 28, m, .6); B.cyl(x, -15.2, L(48, -16) - 14, 20, 3.4, m, rot=(PI / 2, 0, 0), bevel=.6); B.cyl(x, 14, L(12, 0), 24, 80, w, bevel=2)


def candy_lawn(theme):
    """Under the party in the last picture (560 x 270)."""
    if theme: cloud_floor(theme, 250, 7); return
    S.stage(ground='#9ed66c', horizon=300, second='#8bc957'); r = random.Random(5)
    for i in range(26): x, l = r.uniform(8, 552), r.uniform(14, 250); y = S.y_of(l); [B.tube([(x + d, y, 0), (x + d * 1.8, y - 1, 9)], 1.3, B.mat('#6cb84a', .7), r2=.3) for d in (-3, 0, 3)] if i % 2 else (B.tube([(x, y, 0), (x, y, 9)], .9, B.mat('#5aa83e', .7)), [B.ball(x + math.cos(a) * 3.4, y - 3, 10 + math.sin(a) * 3.4, 2.4, B.mat(['#ff8ac0', '#ffffff', '#ffd84a'][i % 3], .5)) for a in (0, 1.26, 2.5, 3.8, 5.03)], B.ball(x, y - 5, 10, 2, B.mat('#ffb52e', .5)))


def candy_tray(theme):
    """The tray from above: 7 x 7 soft hollows, 80 units each, a wooden rim."""
    c = {'': ('#d89a56', '#6e3a1a', '#7f4824'), 'sky': ('#dce9f8', '#2c5196', '#3a65b0'), 'dream': ('#efb6de', '#3f2f7a', '#54408f')}[theme]; rim = B.mat(c[0], .35, coat=.5, bump=.12, bump_size=3); B.box(280, 280, -14, 580, 580, 8, B.mat(c[1], .7), 0)
    for r in range(7):
        for k in range(7):      # a hollow: a soft square dish
            m = B.mat(c[2] if (r + k) % 2 else mix(c[2], c[1], .5), .62); x, y = (k + .5) * 80, 560 - (r + .5) * 80; w = 80; vs, fs, n = [], [], 18
            for j in range(n + 1):
                for i in range(n + 1): u, v = i / n * 2 - 1, j / n * 2 - 1; q = min(1, (abs(u) ** 5 + abs(v) ** 5)); vs.append((u * w / 2, v * w / 2, -9 + 8 * H.smooth(.38, 1., q)))
            for j in range(n):
                for i in range(n): fs.append((j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i))
            me = bpy.data.meshes.new('d'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, m); o.location = (x, y, 0)
    for x, y, w, h in ((280, 2, 580, 11), (280, 558, 580, 11), (2, 280, 11, 580), (558, 280, 11, 580)): B.box(x, y, 0, w, h, 16, rim, 4.5)


def candy_strip(theme):
    """The board under the tray, from above: four smooth planks and a rail; calm, because words stand on it."""
    c = {'': ('#8f5a30', '#c98a4c'), 'sky': ('#4a78bc', '#a4c4ea'), 'dream': ('#6a54a8', '#c89ad8')}[theme]
    for i in range(4):
        x = -30 - i * 97 % 190
        while x < 600: w = 330; B.box(x + w / 2, 15 + i * 30, -4, w - 1.6, 28.6, 9, B.mat(mix(c[0], '#ffffff' if (i + round(x)) % 2 else '#2a1408', .05), .5, coat=.2, bump=.18, bump_size=2, second=B.darker(c[0], .14)), 2.4); x += w
    B.box(280, 125, 2, 600, 11, 14, B.mat(c[1], .35, coat=.5, bump=.12, bump_size=3), 4)


# ================================================================ the sea under the pier
SKY = {'m': [(0, '#ffb9ae'), (170, '#ffdcb4'), (300, '#fff4d2')], 'a': [(0, '#5cb8ee'), (150, '#bfe6f6'), (290, '#fff3d6')], 'e': [(0, '#5a4aa0'), (170, '#e8806a'), (290, '#ffcf72')], 'n': [(0, '#0d1740'), (170, '#223a74'), (290, '#4a6aa4')]}
WATER = {'m': ('#a6e2e2', '#4fb6cc', '#2b7fae', '#22609a'), 'a': ('#9ceae8', '#3fb4d6', '#2480b8', '#1d5f98'), 'e': ('#f0a890', '#8f7cc0', '#4c68b0', '#324f92'), 'n': ('#3d689c', '#244c82', '#17386a', '#102a54')}
SAND = {'m': '#f4d8a0', 'a': '#f6d998', 'e': '#f2b98c', 'n': '#7585ac'}; COOL = {'m': 0, 'a': 0, 'e': .13, 'n': .5}


def boulder(x, line, w, h, col, seed, y=0):
    """A big round stone; line: where its foot is seen."""
    o = B.ball(x, S.y_of(line) + y, h * .1, 1, B.mat(col, .8, bump=.5, bump_size=4, second=B.lighter(col, .16)), w, w * .7, h); o.data.transform(o.matrix_basis.copy() if False else B.Matrix.Diagonal((w, w * .7, h, 1))); o.scale = (1, 1, 1); t = bpy.data.textures.new('r%d' % seed, 'VORONOI'); t.noise_scale = w * .62; t.noise_intensity = 1.1; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = w * .3; d.texture_coords = 'OBJECT'; e = bpy.data.objects.new('e', None); e.location = (seed * 41.3, seed * 13.7, 5); bpy.context.scene.collection.objects.link(e); d.texture_coords_object = e; return o


def lit(col, *a, **k):
    """B.mat; a colour that starts with * has light of its own."""
    if col[0] == '*': return B.mat(col[1:], *a, **{**k, 'glow': .42})
    return B.mat(col, *a, **k)
def tone(col, fn): return '*' + fn(col[1:]) if col[0] == '*' else fn(col)


def heap(x, y, w, h, col, seed, moss=None):
    """A step of the reef: big round stones on each other, as high as h, flat on top. y: its middle."""
    r = random.Random(seed); n = max(1, round(h / 34)); t = (h + 8) / n
    for i in range(n):
        k = 1.12 - .16 * i / max(1, n - 1) if n > 1 else 1.05; m = B.mat(B.mix(col, '#ffffff' if (i + seed) % 2 else '#2a3a80', .1), .8, bump=.35, bump_size=4, second=B.lighter(col, .2)); parts = 2 if w * k > 64 else 1
        for j in range(parts): W = w * k / parts; B.rough(B.box(x - w * k / 2 + W * (j + .5) + r.uniform(-2, 2), y - (n - i) * 5, -8 + t * (i + .5), W + 1.5, 70 - i * 4, t + 1.5, m, min(15, t * .46), rot=(0, r.uniform(-.07, .07), 0)), 3., .045, seed * 7 + i * 3 + j, 2)
    if moss: B.rough(B.ball(x, y - 6, h - 1.4, w * .46, B.mat(moss, .85, bump=.6, bump_size=12, second=B.lighter(moss, .25)), sy=.62, sz=.12), 1.2, .08, seed, 1)


def branch(x, y, z, h, col, seed=0):
    """A coral that branches."""
    r = random.Random(seed); m, t = lit(col, .45, coat=.4, soft=.1, bump=.3, bump_size=20), lit(tone(col, lambda c: B.lighter(c, .4)), .4, coat=.4)
    def go(p, a, l, w, n):
        q = (p[0] + math.sin(a) * l, p[1] + r.uniform(-3, 1), p[2] + math.cos(a) * l); B.tube([p, ((p[0] + q[0]) / 2 + r.uniform(-1, 1), (p[1] + q[1]) / 2, (p[2] + q[2]) / 2), q], w, m, r2=w * .8)
        if n: [go(q, a + s * r.uniform(.3, .62), l * r.uniform(.66, .84), w * .8, n - 1) for s in (-1, 1)]
        else: B.ball(*q, w * 1.05, t)
    for a in (-.35, .3): go((x, y, z), a, h * .36, h * .075, 2)


def fan(x, y, z, r, col):
    m = lit(col, .5, coat=.3); n = 9
    for i in range(n): a = -.95 + 1.9 * i / (n - 1); l = r * (1 - .16 * abs(a)); B.tube([(x, y, z), (x + math.sin(a * .7) * l * .55, y, z + math.cos(a * .7) * l * .55), (x + math.sin(a) * l, y, z + math.cos(a) * l)], r * .055, m, r2=r * .03)
    for k in (.45, .7, .92): B.tube([(x + math.sin(a) * r * k * (1 - .1 * abs(a)), y - 1, z + math.cos(a) * r * k) for a in [-.8 * k - .1 + i * (1.6 * k + .2) / 8 for i in range(9)]], r * .03, m)


def sponge(x, y, z, h, col):
    m, d = lit(col, .6, coat=.2, bump=.5, bump_size=14), lit(tone(col, lambda c: B.darker(c, .45)), .8)
    for dx, k, a in ((-h * .22, .7, -.16), (0, 1, .04), (h * .22, .56, .2)): B.lathe([(h * .1, 0), (h * .12, h * k * .5), (h * .15, h * k), (h * .1, h * k * 1.02), (h * .08, h * k * .8), (0, h * k * .8)], m, x + dx, y, z, rot=(0, a, 0)); B.ball(x + dx + math.sin(a) * h * k * .86, y - 1, z + h * k * .86, h * .08, d, sz=.3)


def anemone(x, y, z, r, col, tip):
    B.lathe([(r * .7, 0), (r * .6, r * .5), (r * .8, r * .9), (0, r * .9)], lit(tone(col, lambda c: B.darker(c, .1)), .5, coat=.4), x, y, z)
    for i in range(16): a = i * 2.4; q = r * .75 * math.sqrt(i / 16); px, py = x + math.cos(a) * q, y + math.sin(a) * q * .7; k = 1.2 + .4 * (i % 3) / 2; B.tube([(px, py, z + r * .8), (px + math.cos(a) * q * .4, py, z + r * (.8 + k * .5)), (px + math.cos(a) * q * .9, py - 1, z + r * (.7 + k))], r * .1, lit(col, .35, coat=.6)); B.ball(px + math.cos(a) * q * .9, py - 1, z + r * (.7 + k), r * .13, lit(tip, .3, coat=.8))


def shell(x, line, s, col, r=0):
    y = S.y_of(line); P = [(-3, -2)] + [(math.sin(a) * 13 * (1 + .05 * math.cos(a * 14)), math.cos(a) * 12 + 1) for a in [-1.7 + i * 3.4 / 26 for i in range(27)]] + [(3, -2)]; g = lambda: (H.puff(P, 4.4, B.mat(col, .35, coat=.6), mid=(0, 0), flat=.1), [B.tube([(math.sin(a) * 2, -4.4, 1.6), (math.sin(a) * 7, -4.5, math.cos(a) * 7), (math.sin(a) * 11.6, -1.8, math.cos(a) * 11.4)], .55, B.mat(B.darker(col, .2), .5)) for a in (-1.2, -.6, 0, .6, 1.2)]); B.group(g, x, y, 1.6 * s, s, (-1.05, r, 0))


def starfish(x, line, s, col): B.group(lambda: (H.puff(H.round_off(H.star_pts(14, .42), 3, .2), 3.6, B.mat(col, .5, coat=.4)), [B.ball(math.sin(i * TAU / 5) * k, -3.2 + k * .2, math.cos(i * TAU / 5) * k, 1, B.mat('#fff0c4', .5)) for i in range(5) for k in (4, 8)]), x, S.y_of(line), 1.6, s, (-1.2, .3, 0))


def lighthouse(x, y, z, h, cool=0, lit=0):
    c = lambda q: mix(q, '#1c2a60', cool); r = h * .15; n = 5
    H.dome(x, y, z, h * .4, h * .3, h * .1, B.mat(c('#8f8a86'), .9, bump=.5))
    for i in range(n): B.cyl(x, y, z + h * .7 * (i + .5) / n, r * (1 - .09 * i), h * .7 / n + .3, B.mat(c('#e8503a' if i % 2 else '#fff8ec'), .5, coat=.3), r2=r * (.91 - .09 * i), bevel=.2)
    B.cyl(x, y, z + h * .72, r * .95, h * .035, B.mat(c('#59647a'), .5), bevel=.5); B.cyl(x, y, z + h * .8, r * .5, h * .14, B.mat('#ffe88a', .3, glow=2.5 if lit else .5), bevel=.4); B.cyl(x, y, z + h * .92, r * .8, h * .13, B.mat(c('#e8503a'), .5, coat=.3), r2=r * .08, bevel=.4)


SUNS = {'a': (404, 206, 16, '#fff3c0', '#ffe27a'), 'm': (400, 222, 19, '#fff0c8', '#ffb868'), 'e': (404, 236, 27, '#ffe09a', '#ff8a4a')}
def sea_back(k, top, bottom=560, sun=None):
    """The sky down to the surface, then the water; the sun, stars; rays go in after the picture is made."""
    def back(w, h):
        from PIL import ImageDraw, Image
        im = H.grad(w, top, [(y * top / 290, c) for y, c in SKY[k]]); W = WATER[k]; d = bottom - top; sea = H.grad(w, h - top, [(0, W[0]), (d * .14, W[1]), (d * .5, W[2]), (d * .8, W[3]), (h - top + 1, W[3])]); out = Image.new('RGBA', (w * 2, h * 2)); out.paste(im, (0, 0)); out.paste(sea, (0, top * 2))
        if sun:
            x, y, r, a, b = sun; out = H.glow(out, [('oval', (x - r * 3, y - r * 3, x + r * 3, y + r * 3), b, .5), ('oval', (x - r * 1.5, y - r * 1.5, x + r * 1.5, y + r * 1.5), b, .5)], r * .8); q = ImageDraw.Draw(out)
            for j in range(24, 0, -1): e = r * j / 24; q.ellipse([(x - e) * 2, (y - e) * 2, (x + e) * 2, (y + e) * 2], H.rgb(mix(a, b, .75 * (j / 24) ** 2)) + (255,))
        if k == 'n':
            q = ImageDraw.Draw(out)
            R = random.Random(11)
            for i in range(80): x, y, r = R.uniform(4, 556), R.uniform(4, top - 26) , R.choice((.5, .6, .8, 1.1, 1.5)); q.ellipse([(x - r) * 2, (y - r) * 2, (x + r) * 2, (y + r) * 2], (255, 246, 214, 255))
        return out
    return back


def sea_after(k, top, rays, far=.06):
    """Mist of the water over everything below the surface, rays of light, a bright line where the water begins."""
    def after(im):
        import numpy as np
        from PIL import Image
        s = im.width / 560; a = np.asarray(im.convert('RGB'), float); H0 = im.height; y0 = round(top * s); W = np.array(H.rgb(WATER[k][1]), float); yy = np.arange(H0)[:, None, None] / s
        fog = np.where(yy < top, 0, far + .1 * np.clip((yy - top) / 60, 0, 1)) * (1 - .55 * np.clip((yy - 420) / 60, 0, 1)); a = a * (1 - fog) + W * fog; band = np.where((yy >= top) & (yy < top + 13), .34 * (1 - (yy - top) / 13), 0); a = a * (1 - band) + 255 * band; im = Image.fromarray(a.clip(0, 255).astype('uint8')).convert('RGBA')
        col, str_ = {'a': ('#fff6c8', .17), 'm': ('#ffe3b0', .17), 'e': ('#ffc080', .15), 'n': ('#bcd2ff', .13)}[k]; g = H.glow(im, [('poly', [(x, top + 1), (x + w, top + 1), (x + w + d * .5 + 8, 440), (x - w * .4 + d * .3, 440)], col, str_) for x, w, d in rays], 7); m = Image.new('L', im.size, 0); m.paste(255, (0, y0, im.width, H0)); g.paste(im, (0, 0), Image.eval(m, lambda v: 255 - v)); return g
    return after


def seabed(k, top, sand, pier, full=True):
    """The world under water. top: the surface, sand: where the sand begins (both from the top of 560), pier: (y of the planks, x to where it goes, its posts)."""
    cool = COOL[k]; C = lambda c: mix(c, '#22407c', cool); F = 560 - sand; T0 = 560 - top; dep = lambda c, q: C(mix(c, WATER[k][2], q)); r = random.Random(3)
    # above: far hills, a lighthouse, a sail
    Y = max(900, S.y_of(F) + 130); hz = lambda dx=0: L(T0 + dx, Y)
    for x, w, h, c in ((474, 130, 34, '#9fd0a8'), (360, 84, 22, '#b6dcc0'), (560, 90, 44, '#86bf92')): H.dome(x, Y + 40, hz(-7), w, 40, h * 1.1, B.mat(C(c), .9, bump=.2))
    for x, w, h, c, r_ in ((452, 20, 24, '#fff0d6', '#e2674a'), (478, 17, 20, '#ffd9c2', '#4f94d0'), (516, 21, 25, '#fbe6b4', '#d8506a')): B.group(lambda: house(0, 0, w, h, C(c), C(r_)), x, Y - 30, hz(1))
    for x, h in ((434, 17), (466, 15), (497, 20), (538, 24), (552, 18), (396, 13)): B.group(lambda: S.tree(0, 0, h, C('#58b04c'), seed=x), x, Y - 26, hz(1))
    # far reef: heaps of stones in the colour of the water, with a few plants on them
    fy = S.y_of(F) + 60; q = (sand - top) / 202; u = lambda h: h * (.55 + .45 * q)
    for i, (x, w, h) in enumerate(((150, 70, 74), (206, 54, 46), (252, 50, 30), (300, 58, 40), (348, 50, 28), (398, 62, 62), (330, 44, 60), (108, 60, 96), (440, 60, 88))): heap(x, fy + (i % 3) * 26, w, u(h), dep('#8d9cc4', .58 + .05 * (i % 3)), i + 40)
    for x, h, c in ((160, 74, '#e08ab0'), (398, 62, '#e8b070'), (440, 88, '#b48ae0')): branch(x, fy - 20, u(h) * 1.0, 22, dep(c, .45), round(x))
    # the sand: soft waves
    far = S.y_of(F); m = B.mat(C(SAND[k]), .95, bump=.35, bump_size=2, second=C(B.lighter(SAND[k], .3))); n = 60; vs, fs = [], []
    for j in range(n + 1):
        for i in range(n + 1): x = -60 + 680 * i / n; y = -40 + (far + 74) * j / n; vs.append((x, y, 2.6 * math.sin(x * .021 + y * .006) + 1.7 * math.sin(x * .05 - y * .017) + 1.2 * math.sin(y * .05 + math.sin(x * .02) * 2)))
    for j in range(n):
        for i in range(n): fs.append((j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i))
    me = bpy.data.meshes.new('s'); me.from_pydata(vs, [], fs); me.update(); B._add(me, m)
    # stone steps at both sides; every coral stands on a step
    Y0 = S.y_of(F) - 4; T = {}
    for k_, (x, w, h, dy, c) in enumerate(((2, 92, 140, 0, '#8f7fb4'), (62, 60, 92, -44, '#a08cc0'), (106, 46, 54, -84, '#8a86b8'), (142, 32, 26, -112, '#a596c4'), (560, 92, 148, 0, '#8f7fb4'), (498, 60, 98, -44, '#a08cc0'), (454, 46, 58, -84, '#8a86b8'), (418, 32, 28, -112, '#a596c4'))):
        heap(x, Y0 + dy, w, u(h), dep(c, .1), k_ + 3, moss=C('#5fc09a'))
    top_ = lambda h: u(h) + 3; C = (lambda c, C=C: '*' + mix(c, '#4a7cff', .12)) if k == 'n' else C
    branch(16, Y0 - 24, top_(140), 48, C('#ff5f8c')); sponge(46, Y0 - 58, top_(92), 27, C('#ffc64a')); fan(76, Y0 - 66, top_(92), 32, C('#c879f6')); branch(108, Y0 - 104, top_(54), 27, C('#ffb52e'), 2); anemone(142, Y0 - 122, top_(26), 9, C('#ff86b4'), C('#fff0a8'))
    branch(542, Y0 - 24, top_(148), 50, C('#ff8a2a'), 4); sponge(514, Y0 - 58, top_(98), 26, C('#4fdcc6')); fan(484, Y0 - 66, top_(98), 31, C('#ff6fa6')); anemone(454, Y0 - 104, top_(58), 12, C('#ff8ec4'), C('#fff0a8')); branch(418, Y0 - 122, top_(28), 20, C('#c879f6'), 6)
    C = lambda c: mix(c, '#22407c', cool)
    # on the sand, at the sides
    for x, l, s, c, a in ((246, F - 58, .8, '#ffb09e', -.2), (384, F - 14, .6, '#f0ccff', .3), (30, F - 58, .8, '#ffe0a4', .2), (532, F - 62, .85, '#ffb09e', .1), (330, F - 30, .5, '#ffe0a4', -.3)): shell(x, l, s, C(c), a)
    for x, l, w in ((140, F - 12, 9), (152, F - 16, 6), (420, F - 24, 8), (290, F - 8, 6), (64, F - 38, 7), (500, F - 34, 9)): B.ball(x, S.y_of(l), 2, w, B.mat(C('#a9b6c4'), .6, bump=.2), sz=.6)
    # the pier: round posts down to the sand, planks, ropes
    py, px1, posts = pier; yp = S.y_of(F) - 40; wood = [B.mat(C(c), .6, coat=.2, bump=.3, bump_size=3, second=C(B.darker(c, .12))) for c in ('#c9874c', '#d69a5c', '#bd7a42')]; post = B.mat(C('#9a6438'), .7, bump=.4, bump_size=3, second=C('#7f5230')); zp = L(560 - py, yp - 50)
    for x in posts:
        zf = -6; B.cyl(x, yp, (zp - 9 + zf) / 2, 7.4, zp - 9 - zf, post, bevel=1.5); [B.ring(x, yp, L(560 - top - 26 + d, yp), 8, 1.7, B.mat(C('#f0dcae'), .8)) for d in (0, 4, 8)]; [B.ball(x + dx, yp - 7, L(560 - top - v, yp), 3, B.mat(C('#5aa86c'), .8, bump=.5), sy=.4, sz=1.5) for dx, v in ((-3, 50), (3, 74), (-2, 110), (2, 140)) if v < sand - top - 10]
    n = max(1, round((px1 + 30) / 37)); w = (px1 + 30) / n
    for i in range(n): B.box(-24 + w * (i + .5), yp - 8, zp - 5, w - 1.6, 84, 10, wood[i % 3], 2.6)
    B.box((px1 - 30) / 2, yp - 44, zp - 14, px1 + 24, 9, 9, B.mat(C('#a86c3c'), .6, coat=.2), 2.4)


def fish_sea():
    seabed('a', 200, 402, (178, 268, (22, 236))); lighthouse(330, 860, L(354, 860), 44); S.cloud(424, 424, .5, 2600); S.cloud(560, 412, .5, 2600)
def fish_long(k):
    seabed(k, 286, 424, (254, 584, (10, 188, 372, 550)))
    if k == 'n': moon(424, 344, 17)
    else: S.cloud(212, 342, .5, 2700); S.cloud(512, 348, .55, 2700)
def fish_map():
    seabed('a', 152, 288, (140, 160, (30, 128))); S.cloud(330, 500, .7, 2600); S.cloud(470, 530, .6, 2600); y = S.y_of(272) + 90; lighthouse(500, y, L(402, y), 54)


def fish_pier():
    """Fishing at the pier: over the wide water to the other shore (the horizon at 172 from the top); the pier itself is a picture of its own."""
    y1 = S.y_of(388); n = 110; vs, fs = [], []
    for j in range(n + 1):
        for i in range(n + 1): x = -80 + 720 * i / n; y = -60 + (y1 + 60) * (j / n); d = 1 - .75 * j / n; vs.append((x, y, (3.2 * math.sin(x * .035 + y * .021 + 1.4 * math.sin(y * .013)) + 1.8 * math.sin(x * .07 - y * .037)) * d))
    for j in range(n):
        for i in range(n): fs.append((j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i))
    me = bpy.data.meshes.new('w'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, H.painted(.3, .5, 0)); H.paint(o, lambda x, y, z: mix(mix('#1479b8', '#25b0dc', H.smooth(0, y1 * .62, y)), '#8be8ea', H.smooth(y1 * .55, y1, y)))
    for x, w, h, c in ((70, 150, 56, '#8fcf86'), (190, 90, 30, '#a6d998'), (500, 150, 66, '#84c67e'), (390, 90, 34, '#a6d998')): H.dome(x, y1 + 120, 0, w, 60, h * 1.2, B.mat(c, .9, bump=.3, bump_size=2, second=B.lighter(c, .16)))
    B.box(280, y1 + 40, -1, 700, 90, 5, B.mat('#a9d97c', .9, bump=.3, second='#98cc68'), 2); B.box(280, y1 + 6, 0, 700, 30, 7, B.mat('#f6dda6', .9, bump=.3), 3)
    for x, dl, w, h, c, r in ((22, 6, 40, 44, '#fff0d6', '#e2674a'), (62, 4, 34, 38, '#ffd9c2', '#4f94d0'), (100, 6, 40, 48, '#fbe6b4', '#d8506a'), (142, 3, 32, 36, '#dff0dc', '#e8923a'), (420, 4, 34, 38, '#fff0d6', '#4fa878'), (458, 6, 38, 44, '#ffdcc8', '#7a6ac8')): house(x, 388 + dl, w, h, c, r)
    for x, h in ((-2, 50), (122, 30), (182, 38), (208, 30), (396, 34), (544, 46), (350, 24)): tree(x, 394, h, '#58b04c')
    lighthouse(506, y1 - 20, L(392, y1 - 20), 92); S.cloud(110, 520, .8); S.cloud(390, 500, .7)


# ================================================================ the quay
def far_shore(farm):
    """Behind the crane (760 x 352, it glides slower than the quay): the sea with a lighthouse, or fields with a farm. The horizon at 300 from the top (286 for the fields)."""
    def c(col): return B.lighter(col, .12)
    if not farm:
        y1 = S.y_of(52); o = B.box(380, y1 / 2, -6, 900, y1, 12, H.painted(.6, .3, 0), 0); H.paint(o, lambda x, y, z: '#8fdce6' if y > 0 else '#4fb2d4')
        for x, w, h, col in ((60, 170, 58, '#93cf96'), (230, 120, 36, '#a9dba6'), (620, 190, 70, '#8ccb92'), (400, 110, 30, '#b4e0b0')): H.dome(x, y1 + 120, 0, w, 60, h * 1.2, B.mat(col, .9, bump=.3, bump_size=2, second=B.lighter(col, .16)))
        for x, w, h, col, r in ((40, 40, 46, '#fff0d6', '#e2674a'), (84, 36, 40, '#ffd9c2', '#4f94d0'), (400, 42, 50, '#fbe6b4', '#d8506a'), (446, 34, 38, '#dff0dc', '#e8923a'), (222, 38, 44, '#fff4e4', '#4fa878'), (560, 40, 46, '#ffdcc8', '#7a6ac8'), (606, 36, 40, '#fff0d6', '#e2674a'), (650, 40, 48, '#e4eef8', '#4f94d0'), (700, 36, 42, '#fbe6b4', '#4fa878')): house(x, 54, w, h, c(col), c(r))
        for x, h in ((14, 44), (114, 34), (192, 34), (254, 40), (372, 38), (424, 30), (474, 40), (532, 42), (584, 30), (676, 34), (730, 46)): tree(x, 52, h, '#6cbc5a')
        lighthouse(152, y1 - 26, L(44, y1 - 26), 84)      # low enough: its roof never looks over the walls of the house in front of it
        for x, l, s, col in ((316, 26, 1., '#e8503a'), (516, 18, .8, '#ffb43a')): y = S.y_of(l); B.group(lambda: (H.puff(H.round_off([(-20, 4), (-15, -7), (13, -7), (22, 5)], 2, .2), 7, B.mat('#fff8ec', .4, coat=.5), mid=(0, -1), flat=.4), B.cyl(0, 0, 22, 1, 40, B.mat('#8a5a34', .6)), H.puff(H.round_off([(2, 9), (22, 9), (2, 42)], 1, .1), 2, B.mat(col, .7), mid=(8, 18), flat=.4), H.puff(H.round_off([(-2, 11), (-15, 11), (-2, 36)], 1, .1), 2, B.mat('#fff6e6', .7), mid=(-6, 18), flat=.4)), x, y, 4, s)
    else:
        S.stage(ground='#a9d96c', horizon=66, second='#98cc5a')
        for x, w, h, col in ((90, 260, 60, '#b4dd84'), (330, 260, 44, '#c4e698'), (600, 300, 72, '#aad87c')): S.hill(x, 64, w * 1.2, h, col, 200)
        for i in range(13): x = i * 64; y = S.y_of(38); B.box(x, y, 1, 50, 90, 6, B.mat('#f2d264' if i % 3 == 0 else '#8ec850' if i % 3 == 1 else '#c9e07a', .9, bump=.9, bump_size=10, stripes=('#e0b848' if i % 3 == 0 else '#78b440' if i % 3 == 1 else '#b2cc62', .12, 'X')), 2)
        B.box(180, S.y_of(60), 24, 62, 40, 48, B.mat('#d8503c', .8, stripes=('#c8432f', .1, 'X')), 1.5); B.flat([(-38, 0), (-28, 18), (0, 30), (28, 18), (38, 0)], 48, B.mat('#fff2e2', .7), y=S.y_of(60), x=180, z=46, bevel=1.4); B.box(180, S.y_of(60) - 21, 15, 24, 2, 30, B.mat('#fff2e2', .7), 1); B.cyl(226, S.y_of(60), 34, 13, 68, B.mat('#dfe6ee', .4, metal=.3, stripes=('#c6d0dc', .1, 'Z'))); B.ball(226, S.y_of(60), 68, 13, B.mat('#d8503c', .5, coat=.3), sz=.8)
        for x, w, h, col, r in ((470, 44, 50, '#fff0d6', '#e2674a'), (522, 38, 44, '#fbe6b4', '#4f94d0')): house(x, 60, w, h, col, r)
        for x, h in ((30, 64), (120, 44), (280, 54), (340, 42), (420, 56), (580, 50), (650, 62), (730, 52)): tree(x, 58, h, '#62b552')
        S.fence(0, 30, 760, 13, '#fff2de'); r = random.Random(4); y = S.y_of(13)
        x = -10
        while x < 770: w = r.uniform(20, 36); B.rough(B.box(x + w / 2, y - 10, 4, w + 1, 34, 22 + r.uniform(-3, 4), B.mat(mix('#cbb894', '#9fa8a8', r.random() * .7), .85, bump=.4, bump_size=5), 8), 1.6, .06, int(x) + 20, 2); x += w
        for i in range(24): x = 14 + i * 32 + r.uniform(-9, 9); [B.tube([(x + d, y - 4, 6), (x + d * 1.5, y - 6, 17 + 4 * (d == 0))], 1.7, B.mat('#5aa646' if d else '#74bc52', .7), r2=.4) for d in (-4, 0, 4)]


def crane_quay():
    """A piece of the quay (340 x 90) that repeats: stone slabs on top of a wall of stone. Its upper edge is the floor (330)."""
    st = ['#e8cfa2', '#dfc292', '#ecd6ae', '#d9ba88', '#e6caa0']
    for i in range(10): B.box(17 + i * 34 if i < 10 else 0, 30, L(88, 0) - 5, 32.6, 90, 12, B.mat(st[i % 5], .8, coat=.05, bump=.35, bump_size=3), 2.4)
    B.box(170, 6, 20, 460, 40, 140, B.mat('#a88a64', .95), 0)
    for j in range(4):
        for i in range(-1, 6): c = ['#cfae7e', '#c4a272', '#d8b98a', '#bf9a6a', '#cdaa78'][(i * 3 + j) % 5]; x = 34 + i * 68 + (j % 2) * 34; B.box(x, -16, L(62 - j * 21, -16), 65, 10, 19, B.mat(c, .85, bump=.4, bump_size=3), 3.4)


# ================================================================ the treasure rooms of the Word Chest, one for each land
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
CAVES = {
  'village': dict(wall='#c79a6c', far='#8a5f48', floor='#d8a868', gems=('#6fdc58', '#ffc02e'), light='#ffd9a0', things='wood'), 'harbor': dict(wall='#5fb0c8', far='#2f6a90', floor='#ffdf9c', gems=('#5ef0f6', '#ff93ae'), light='#fff2d8', things='sea'),
  'forest': dict(wall='#7cae66', far='#3f6e48', floor='#aac468', gems=('#8cf65e', '#cf80ff'), light='#fbffd8', things='moss'), 'desert': dict(wall='#eab872', far='#b0703e', floor='#f6d490', gems=('#2fdcd0', '#ff7a42'), light='#ffe2a4', things='sand'),
  'mountain': dict(wall='#a9c8ec', far='#5f86ba', floor='#eef6ff', gems=('#8af0ff', '#b89cff'), light='#e0f2ff', things='ice'), 'ruins': dict(wall='#dcc68a', far='#8a7a4c', floor='#dcc48a', gems=('#48dca0', '#f4c838'), light='#fff0b8', things='ruin'),
  'sky': dict(wall='#b4ccff', far='#7f9ae0', floor='#ffffff', gems=('#ffe25e', '#ff9ade'), light='#ffffff', things='cloud'), 'fairy': dict(wall='#c898e0', far='#8658b4', floor='#b8f08c', gems=('#ff86cc', '#74ffd4'), light='#fff2ea', things='fairy'),
  'volcano': dict(wall='#a04a3c', far='#5a2830', floor='#7e4640', gems=('#ffa020', '#ff4a3a'), light='#ff9a52', things='fire'), 'crystal': dict(wall='#7a62c8', far='#43348a', floor='#8a78c4', gems=('#4ae8ff', '#e66aff'), light='#c8b0ff', things='crystal'),
  'city': dict(wall='#5a92b4', far='#2c4f78', floor='#a4b6cc', gems=('#48ffc4', '#ff66dc'), light='#a8f0ff', things='tech'), 'dream': dict(wall='#a690e4', far='#5e50ac', floor='#c0b0f0', gems=('#ffd65e', '#74ccff'), light='#ffe0ff', things='dream')}


def crystal(x, y, z, h, col, lean=0., glow=.5):
    o = B.cyl(x, y, z + h * .38, h * .15, h * .78, B.mat(col, .08, coat=1, glow=glow, soft=.2), r2=h * .17, bevel=h * .01, n=6, rot=(0, lean, .4)); o.data.polygons.foreach_set('use_smooth', [False] * len(o.data.polygons)); k = B.cyl(x + math.sin(lean) * h * .5, y, z + h * .38 + math.cos(lean) * h * .5, h * .17, h * .24, B.mat(col, .08, coat=1, glow=glow, soft=.2), r2=.2, bevel=0, n=6, rot=(0, lean, .4)); k.data.polygons.foreach_set('use_smooth', [False] * len(k.data.polygons))
def cluster(x, line, h, col, glow=.5): y = S.y_of(line); [crystal(x + dx * h, y + dy, 0, h * k, col, a, glow) for dx, dy, k, a in ((-.26, 4, .62, -.42), (.26, 2, .56, .45), (.02, 8, 1, .04), (-.1, -6, .44, -.16))]
def coins(x, line, w, h, seed=0):
    y = S.y_of(line); r = random.Random(seed); g = [B.mat(c, .22, metal=.55, coat=.6) for c in ('#ffc93a', '#ffd968', '#f5b01e')]; B.ball(x, y, 0, 1, g[2], w * .46, w * .3, h * .8)
    for i in range(int(w * 1.1)): a, q = r.uniform(0, TAU), math.sqrt(r.random()); d = q * .5 * w; B.cyl(x + math.cos(a) * d, y + math.sin(a) * d * .62, max(1, h * .86 * (1 - q * q)) + r.uniform(-1, 1), 5.4, 1.9, g[i % 3], bevel=.6, rot=(r.uniform(-.6, .3), r.uniform(-.5, .5), 0), n=24)
def gem(x, y, z, r, col, rot=.3): o = B.lathe([(0, -r), (r * .95, r * .28), (r * .6, r * .7), (0, r * .7)], B.mat(col, .06, coat=1, glow=.35), x, y, z, rot=(rot, rot, 0), smooth=False, n=8, curve=False)


def light(x, y, z, power, col, size=20): l = bpy.data.lights.new('p', 'POINT'); l.energy = power; l.color = B.lin(col)[:3]; l.shadow_soft_size = size; o = bpy.data.objects.new('p', l); o.location = (x, y, z); bpy.context.scene.collection.objects.link(o)


def toadstool(x, line, h, col='#ff4a4a'):
    y = S.y_of(line); B.lathe([(h * .16, 0), (h * .12, h * .3), (h * .1, h * .6), (0, h * .62)], B.mat('#fff4e0', .7), x, y, 0); B.lathe([(0, h * .5), (h * .42, h * .5), (h * .45, h * .58), (h * .34, h * .82), (h * .14, h * .97), (0, h)], B.mat(col, .3, coat=.7, glow=.12), x, y, 0)
    for a, b in ((-.24, .68), (.02, .8), (.24, .66), (-.05, .6)): B.ball(x + a * h, y - h * math.sqrt(max(.01, .4 - a * a) * .5) + (b - .6) * h * .5, b * h, h * .06, B.mat('#fff8ee', .5), sy=.5)


def cave(land):
    """The chest stands on the stone in the middle (164-396, 306 from the top); the wall is the light behind it; words and keys lie over everything below 350: there the floor is calm."""
    P = CAVES[land]; F = 272; far = S.y_of(F); k = P['things']; wallm = B.mat(P['wall'], .85, bump=.55, bump_size=2.4, second=B.lighter(P['wall'], .14)); farm = B.mat(P['far'], .9, bump=.6, bump_size=2.4, second=mix(P['far'], P['wall'], .3)); fl = B.mat(P['floor'], .9 if k not in ('ice', 'tech') else .5, bump=.35, bump_size=1.6, second=B.lighter(P['floor'], .14), coat=.15 if k in ('ice', 'tech') else 0)
    B.box(280, far / 2 - 200, -10, 1200, far + 900, 20, fl, 0)
    # the round back wall with a lit niche, side rocks nearer, an arch of rock above
    B.box(280, far + 90, 200, 1200, 20, 700, farm, 0); r = random.Random(7); zt = 0
    for j in range(6):      # a wall of big round stones, lit in the middle
        h, x = 62 + 8 * math.sin(j * 2.1), -30 - j % 2 * 40
        while x < 600: w = r.uniform(66, 104); m = B.mat(mix(P['wall'], P['far'], r.uniform(0, .34)), .85, bump=.5, bump_size=3, second=B.lighter(P['wall'], .16)); B.rough(B.box(x + w / 2, far + 62 + r.uniform(-5, 5), zt + h / 2, w - 2, 44, h - 2, m, 13), 2.2, .03, int(x) + j * 50, 2); x += w
        zt += h
    for s in (-1, 1):
        for d, h, w, q, c in ((262, 270, 70, 40, farm), (300, 380, 84, -60, farm), (226, 96, 40, 10, farm)): x = 280 + s * d; o = boulder(x, F + 4, w, h, P['far'], int(d) + s, q)
        for i, (d, l) in enumerate(((246, 74), (196, 46), (150, 34), (108, 24))): x = 280 + s * d + (6 if s > 0 else 0); y = far + 40; o = B.cyl(x, y, L(560 - 96, y) - l * .5 + 26, l * .3, l * 1.3, farm, r2=1.4, bevel=.6, rot=(PI, 0, i), n=9); B.rough(o, 1.6, .1, i, 2)
    B.box(280, far + 60, L(560, far + 60) - 26, 700, 90, 150, farm, 40)
    # treasure
    coins(172, F - 14, 74, 30, 3); coins(392, F - 14, 78, 34, 40); y = S.y_of(F - 24); gem(158, y, 24, 9, P['gems'][1]); gem(404, y, 27, 10, P['gems'][0], -.3); gem(420, y - 20, 8, 7, P['gems'][1], .5); gem(142, y - 22, 7, 6, P['gems'][0], .2)
    cluster(30, F - 44, 74, P['gems'][0], .7); cluster(534, F - 46, 82, P['gems'][1], .7); cluster(494, F - 34, 38, P['gems'][0], .7); cluster(72, F - 34, 36, P['gems'][1], .7)
    for x, l, w in ((60, F - 40, 14), (92, F - 30, 8), (508, F - 42, 13), (470, F - 28, 8)): B.rough(B.ball(x, S.y_of(l), w * .3, w, farm, sz=.7), 1.4, .1, x, 1)
    # what belongs to this land
    yl, X = S.y_of(F - 10), (112, 452)
    if k == 'wood': S.crate(112, F - 10, 38); B.lathe([(12, 0), (16, 12), (16, 22), (12, 34), (0, 34)], B.mat('#b9763e', .6, bump=.2), 452, yl, 0); [B.ring(452, yl, z, 15.6, 1.3, B.mat('#6f7884', .4, metal=.6)) for z in (8, 26)]; [B.ball(104 + i * 9, yl - 6, 34 + (i % 2) * 2, 5.4, B.mat('#f0402e', .25, coat=.9)) for i in range(3)]
    elif k == 'sea': shell(108, F - 14, 1.5, '#ffb09e', -.2); starfish(446, F - 16, 1.4, '#ff8c3a'); B.group(lambda: branch(0, 0, 0, 54, '#ff6f96', 3), 122, yl + 20, 0); B.group(lambda: branch(0, 0, 0, 46, '#ffa03c', 5), 466, yl + 20, 0)
    elif k == 'moss': toadstool(112, F - 12, 40); toadstool(134, F - 16, 22, '#ff9a3a'); toadstool(456, F - 10, 34, '#b46af0'); B.cyl(440, yl - 6, 9, 9, 46, B.mat('#9a6a3e', .8, bump=.6), rot=(0, PI / 2, .3), bevel=2); [B.tube([(x, far + 30, L(560 - 96, far + 30)), (x + 5, far + 28, L(410, far + 28)), (x - 3, far + 28, L(410 - h, far + 28))], 1.7, B.mat('#5fb04a', .6)) for x, h in ((140, 30), (226, 10), (350, 14), (430, 34), (96, 60))]
    elif k in ('sand', 'ruin'):
        c = '#d8783e' if k == 'sand' else '#b8b48e'
        for x, h in ((106, 40), (460, 34)): B.lathe([(h * .2, 0), (h * .4, h * .3), (h * .34, h * .62), (h * .17, h * .8), (h * .25, h), (h * .18, h * .98)], B.mat(c, .6, coat=.2, stripes=(B.lighter(c, .4), .09, 'Z')), x, yl, 0)
        if k == 'ruin': [(B.cyl(x, far - 10, z / 2, 13, z, B.mat('#e0dab4', .8, bump=.3, stripes=('#ccc69e', .22, 'X')), bevel=1), B.box(x, far - 10, z + 3, 34, 34, 7, B.mat('#eae4c2', .8, bump=.2), 1.6), B.box(x, far - 10, 3, 34, 34, 8, B.mat('#eae4c2', .8, bump=.2), 1.6)) for x, z in ((74, 150), (486, 110))]
        else: [B.cyl(x, far - 6, z / 2, 14, z, B.mat('#f0c884', .8, bump=.2, stripes=('#d8a85e', .05, 'Z')), bevel=1) for x, z in ((70, 190), (490, 190))]
    elif k == 'ice': S.pine(112, F - 10, 62, snow=True); w = B.mat('#ffffff', .8); [B.ball(454, yl, z, r, w) for z, r in ((11, 14), (30, 10))]; B.cyl(454, yl - 11, 31, 1.8, 9, B.mat('#ff8a2a', .5), r2=.3, rot=(PI / 2, 0, 0), bevel=.2); [B.ball(454 + d, yl - 9.4, 34, 1.3, B.mat('#20242c', .3)) for d in (-3, 3)]; B.ring(454, yl, 22, 8.6, 2.4, B.mat('#e8443a', .8))
    elif k == 'cloud':
        for x, s in ((108, .7), (460, .7), (40, 1.2), (530, 1.2)): B.blob([(x - 26 * s, yl, 6 * s, 13 * s), (x - 8 * s, yl, 13 * s, 17 * s), (x + 11 * s, yl, 11 * s, 16 * s), (x + 27 * s, yl, 5 * s, 12 * s)], B.mat('#ffffff', .9, glow=.15), res=2, stiff=2)
        [H.puff(H.round_off(H.star_pts(r, .5), 3, .2), 5, B.mat('#ffd94a', .3, coat=.6, glow=.4), x=x, y=far + 20, z=L(l, far + 20)) for x, l, r in ((150, 420, 11), (412, 432, 13), (226, 440, 7), (350, 404, 8))]
    elif k == 'fairy': toadstool(110, F - 12, 44, '#ff7ac0'); toadstool(456, F - 12, 38, '#7ad0ff'); toadstool(476, F - 18, 20, '#ffd24a'); [B.ball(x, far - 20, L(l, far - 20), 2.6, B.mat('#fff6b0', .5, glow=4)) for x, l in ((130, 380), (180, 420), (380, 410), (436, 376), (220, 366), (350, 440))]
    elif k == 'fire':
        for x, w in ((112, 44), (456, 50)): B.cyl(x, yl + 6, .6, w, 3, B.mat('#ff7a1e', .5, glow=2.6, second='#ffd24a'), bevel=1); light(x, yl, 40, 60000, '#ff6a20', 20)
        [B.tube([(x, far + 90, L(500, far)), (x + d, far + 84, L(400, far)), (x - d, far + 80, L(280, far))], 4, B.mat('#ff8a22', .5, glow=2.6)) for x, d in ((96, 8), (468, -8))]
    elif k == 'crystal': cluster(112, F - 8, 60, '#4ae8ff', .7); cluster(456, F - 8, 56, '#e66aff', .7); cluster(150, F + 14, 84, '#8a7aff', .5); cluster(420, F + 14, 78, '#5ac0ff', .5)
    elif k == 'tech':
        m = B.mat('#dfe8f2', .3, coat=.6); [B.box(x, yl, 17, 36, 26, 34, m, 5) for x in X]; [B.box(x, yl - 14, 21, 26, 2, 18, B.mat(c, .3, glow=1.4), 2) for x, c in zip(X, ('#48ffc4', '#ff66dc'))]
        for x in (76, 484): B.cyl(x, far - 6, 110, 9, 220, m, bevel=1); [B.ring(x, far - 6, z, 10, 2.2, B.mat('#5ef0ff', .3, glow=2.2)) for z in (40, 90, 140)]
    elif k == 'dream':
        moon = [(math.cos(a) * 20, math.sin(a) * 20) for a in [2.5 + i * 4.9 / 24 for i in range(25)]] + [(math.cos(a) * 15 + 3, math.sin(a) * 15 + 7) for a in [7.1 - i * 4.3 / 24 for i in range(25)]]; B.flat(moon, 9, B.mat('#ffe07a', .3, coat=.6, glow=.3), y=yl, x=112, z=22, bevel=2.4); [B.box(456, yl, 4 + i * 8, 38 - i * 4, 26, 7, B.mat(c, .5), 2, rot=(0, 0, .2 * i - .2)) for i, c in enumerate(('#ff8ab0', '#6ac0ff', '#ffd45a'))]
        [H.puff(H.round_off(H.star_pts(r, .5), 3, .2), 4, B.mat('#fff0a0', .3, coat=.6, glow=.7), x=x, y=far + 20, z=L(l, far + 20)) for x, l, r in ((150, 420, 9), (412, 432, 11), (226, 440, 6), (350, 404, 7), (120, 380, 5), (450, 384, 6))]
    # the stone under the chest with five holes
    y = S.y_of(F - 24); st = B.mat('#c3b4d2', .6, coat=.15, bump=.25, bump_size=3); B.box(280, y + 34, L(248, y) , 236, 74, 36, st, 7); B.box(280, y + 34, L(268, y), 214, 66, 12, B.mat('#ded2ea', .5, coat=.3, bump=.15), 4); yf = y - 3.6
    for i in range(5): B.box(200 + i * 40, yf, L(249, yf), 28, 2, 22, B.mat('#5a4a76', .6), 6); B.box(200 + i * 40, yf - .6, L(249, yf), 23, 2, 17, B.mat('#2c2140', .8), 5)
    light(280, far - 60, 190, 300000, P['light'], 70); light(280, S.y_of(150), 300, 200000, P['light'], 90)


DAY = dict(sun=2.7, sky=.62)
HOURS = {'m': dict(sun=2.3, sky=.62, col='#ffdcb0', world='#ffe6dc'), 'a': dict(sun=2.6, sky=.66), 'e': dict(sun=1.9, sky=.58, col='#ffb884', world='#c8b4e8'), 'n': dict(sun=1.35, sky=.8, col='#b8d0ff', world='#7a98ec')}
RAYS = [(70, 26, 60), (180, 34, 90), (330, 22, 70), (430, 40, 100), (520, 20, 50)]
ALL = {}
for th, s in (('', ''), ('sky', '_sky'), ('dream', '_dream')):
    N = dict(sun=1.9, sky=.75, col='#ffe6f4', world='#d8c8ff') if th == 'dream' else DAY
    ALL['candy_shop' + s] = lambda th=th, s=s, N=N: H.place('candy_shop' + s, lambda: candy_shop(th), 560, 400, 5, sky_back(th, 260), **{**N, 'sun': 2.1, 'sky': .8, 'dirn': (.5, .9, -.8)})
    ALL['candy_counter' + s] = lambda th=th, s=s, N=N: H.place('candy_counter' + s, lambda: candy_counter(th), 560, 58, 12, sky_back(th, 58), **{**N, 'sun': 2.3, 'sky': .7})
    ALL['candy_street' + s] = lambda th=th, s=s, N=N: H.place('candy_street' + s, lambda: candy_street(th), 560, 560, 10, sky_back(th, 260), **N)
    ALL['candy_party' + s] = lambda th=th, s=s, N=N: H.place('candy_party' + s, lambda: candy_party(th), 560, 430, 10, sky_back(th, 260), **N)
    ALL['candy_table' + s] = lambda th=th, s=s, N=N: H.place('candy_table' + s, lambda: candy_table(th), 560, 76, 10, sky_back(th, 76), **{**N, 'sun': 2.2, 'sky': .7})
    ALL['candy_lawn' + s] = lambda th=th, s=s, N=N: H.place('candy_lawn' + s, lambda: candy_lawn(th), 560, 270, 14, lambda w, h, th=th: H.grad(w, h, [(0, '#f4f9ff' if th != 'dream' else '#c3a4e4'), (h, '#d4e6fb' if th != 'dream' else '#8f74c4')]), **N)
    ALL['candy_strip' + s] = lambda th=th, s=s, N=N: H.place('candy_strip' + s, lambda: candy_strip(th), 560, 130, 90, sun=2.1, sky=.6, dirn=(.5, -.6, -1), quality=78)
    ALL['candy_tray' + s] = lambda th=th, s=s, N=N: H.place('candy_tray' + s, lambda: candy_tray(th), 560, 560, 90, sun=2.2, sky=.6, dirn=(.6, -.5, -1), quality=78)
ALL['fish_sea'] = lambda: H.place('fish_sea', fish_sea, 560, 560, 10, sea_back('a', 200), sea_after('a', 200, RAYS), **HOURS['a'])
ALL['fish_map'] = lambda: H.place('fish_map', fish_map, 560, 560, 10, sea_back('a', 152), sea_after('a', 152, RAYS), **HOURS['a'])
for k in 'maen': ALL['fish_long_' + k] = lambda k=k: H.place('fish_long_' + k, lambda: fish_long(k), 560, 560, 10, sea_back(k, 286, sun=SUNS.get(k)), sea_after(k, 286, [(60, 24, 50), (200, 30, 70), (350, 24, 60), (470, 36, 80)] if k != 'n' else [(404, 44, 60)]), **HOURS[k])
def clear_water(im):
    """Grey lights of the waves become clean blue: the picture is mixed with a plain blue, more so near the lower edge."""
    from PIL import Image
    w, h = im.size; g = H.grad(w, h, [(0, '#9fe8ee'), (h * .31, '#9fe8ee'), (h * .5, '#45bfe0'), (h * .75, '#2397cc'), (h, '#1574ae')]).convert('RGBA').resize((w, h)); m = Image.linear_gradient('L').resize((w, h)).point(lambda v: max(0, min(150, int((v - 80) * 1.6)))); return Image.composite(g, im.convert('RGBA'), m)
ALL['fish_pier'] = lambda: H.place('fish_pier', fish_pier, 560, 560, 14, lambda w, h: H.grad(w, h, [(0, '#5cb8ee'), (110, '#bfe6f6'), (172, '#fff0d0'), (560, '#fff0d0')]), after=clear_water, **DAY)
ALL['crane_sea'] = lambda: H.place('crane_sea', lambda: far_shore(False), 760, 352, 12, lambda w, h: H.grad(w, h, [(0, '#6fc2ee'), (190, '#cfeef4'), (300, '#fff0d2'), (353, '#fff0d2')]), **DAY)
ALL['crane_farm'] = lambda: H.place('crane_farm', lambda: far_shore(True), 760, 352, 12, lambda w, h: H.grad(w, h, [(0, '#6fc2ee'), (190, '#cfeef4'), (300, '#fff0d2'), (353, '#fff0d2')]), **DAY)
ALL['crane_quay'] = lambda: H.place('crane_quay', crane_quay, 340, 90, 12, sun=2.4, sky=.7, quality=80)
def dusk(land):
    def after(im):
        import numpy as np
        from PIL import Image
        a = np.asarray(im.convert('RGB'), float); h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]; d = np.hypot((x / w - .5) * 1.15, (y / h - .44)); k = (1 - .4 * np.clip((d - .3) / .46, 0, 1) ** 1.3)[..., None]; low = (1 - .16 * np.clip((y / h - .62) / .3, 0, 1))[..., None]; return Image.fromarray((a * k * low).clip(0, 255).astype('uint8')).convert('RGBA')
    return after
for n in CAVES: ALL['chest_' + n] = lambda n=n: H.place('chest_' + n, lambda: cave(n), 560, 560, 14, after=dusk(n), sun=1.5, sky=.66, col=CAVES[n]['light'], world=mix('#cfd4ff' if n not in ('harbor', 'forest', 'fairy', 'ruins') else '#fff2e2', CAVES[n]['wall'], .12), dirn=(.3, .9, -.8), quality=80)
if __name__ == '__main__':
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL): ALL[n]()
