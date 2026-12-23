"""The places of the group "works": the robot factory and its test track in the city, the city fair, the building yard of Max (village and ruins), the clock workshop.
  tools/boards/blend.sh tools/boards/scenes_works.py city,rooms        (names at the end of the file; OUT=<folder> for a look, SAMPLES=10 PX=1 for a quick one)"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random, b3d as B, scene as S, harbour_kit as H, works_kit as W
from works_kit import boxes, z_at, PI, TAU
from PIL import Image


# ---------------------------------------------------------------- the city of the future behind the test track, 700 x 430
def tower(x, w, h, y, col, seed, lit=False, top='flat', dark='#7fb4cc', foot=2):
    """A rounded tower with rows of windows. h: how high it is seen."""
    q = random.Random(seed); z0 = z_at(foot, y); h = S.up(h); m = B.mat(col, .6, coat=.2); lo = B.mat(B.mix(col, dark, .3), .6); d = w * .8; f = y - d / 2; pane = B.mat(B.mix(col, dark, .62), .25, coat=.7); on = B.mat('#ffdf8a', .4, glow=2.2); trim = B.mat(B.lighter(col, .5), .5)
    if top == 'round': B.cyl(x, y, z0 + h / 2, w / 2, h, m, bevel=3); B.lathe([(w * .5, 0), (w * .47, w * .16), (w * .3, w * .34), (0, w * .42)], lo, x, y, z0 + h - 1); B.cyl(x, y, z0 + h + w * .55, .9, w * .4, trim, bevel=.2); B.ball(x, y, z0 + h + w * .76, 2.4, B.mat('#ff7a5a', .3, glow=.8 if lit else 0))
    else: B.box(x, y, z0 + h / 2, w, d, h, m, min(6, w * .16))
    if top == 'step': B.box(x, y, z0 + h + 7, w * .64, d * .64, 16, m, 3); B.cyl(x, y, z0 + h + 28, 1, 26, trim, bevel=.2); B.ball(x, y, z0 + h + 42, 2.2, B.mat('#ff7a5a', .3, glow=.8 if lit else 0))
    if top == 'garden': B.box(x, y, z0 + h + 1.4, w * .9, d * .9, 3, trim, 1); B.blob([(x - w * .24, y - 4, z0 + h + 5, 6), (x, y - 4, z0 + h + 7, 8), (x + w * .24, y - 4, z0 + h + 5, 6)], B.mat('#4a9a6a' if lit else '#8ccf8a', .8), res=1.6)
    if top == 'disc': B.cyl(x, y, z0 + h + 8, w * .2, 22, trim); B.lathe([(w * .2, 0), (w * .8, 5), (w * .86, 9), (w * .5, 14), (0, 17)], lo, x, y, z0 + h + 12); B.ring(x, y, z0 + h + 21, w * .84, 1.6, B.mat('#ffc766', .4, glow=.75) if lit else trim)
    a, b = [], []; n = max(2, int(w // 11)); s = (w - 7) / n
    for r in range(int((h - 16) // 14)):
        for k in range(n):
            u = -w / 2 + 3.5 + s * (k + .5)
            if q.random() < .16: continue
            yy = y - math.sqrt(max(1, (w / 2) ** 2 - u * u)) if top == 'round' else f
            (b if lit and q.random() < .46 else a).append((x + u, yy - .1, z0 + h - 15 - r * 14, s * .58, 1.8, 8.4))
    boxes(a, pane, .5, 1)
    if b: boxes(b, on, .5, 1)
    if top != 'round': boxes([(x, f - .6, z0 + h - 4.4, w * .84, 1.6, 1.8)], trim, .5)


def city(lit=False):
    c = (['#46588e', '#51659c', '#3e4f84', '#5a6ca6', '#485e98', '#75608e', '#6d5488', '#5c5aa0'] if lit else ['#c4e3ee', '#b4dae9', '#d3ebf2', '#c9dff0', '#bfe2e6', '#ffd9b4', '#f7c8c2', '#d9d2f2']); far = '#34437a' if lit else '#cfe9f2'; dk = '#1c2858' if lit else '#6fa8c4'; q = random.Random(4)
    for i in range(19): tower(-6 + i * 40, 30 + q.random() * 12, 90 + q.random() * 92, 900, far if lit else B.mix(far, '#ffffff', .2), 50 + i, lit, 'flat', dk)
    for i, (x, w, h, t) in enumerate([(24, 44, 118, 'garden'), (84, 38, 172, 'step'), (138, 40, 96, 'flat'), (192, 42, 146, 'round'), (258, 48, 104, 'garden'), (318, 34, 168, 'disc'), (378, 46, 112, 'flat'), (432, 40, 156, 'round'), (492, 44, 98, 'garden'), (544, 36, 178, 'step'), (604, 48, 120, 'flat'), (664, 42, 150, 'disc')]): tower(x, w, h, 560, c[(i * 3) % 8], i, lit, t, B.mix(dk, c[(i * 3) % 8], .25))
    # the high railway with its small train, trees at the foot
    p = B.mat('#7686b8' if lit else '#e4f1f5', .5, coat=.3); y = 400; z = z_at(58, y); B.box(350, y, z, 760, 12, 5, p, 2); boxes([(x, y, (z + z_at(-6, y)) / 2, 7, 8, z - z_at(-6, y)) for x in range(20, 720, 74)], p, 2)
    t = B.mat('#e08a70' if lit else '#ffb49a', .3, coat=.8); g = B.mat('#ffe08a' if lit else '#e9f8ff', .2, coat=.8, glow=1.8 if lit else 0)
    for i in range(3): B.box(212 + i * 33, y - 2, z + 11, 31, 13, 15, t, 5); boxes([(203 + i * 33 + k * 9, y - 8.8, z + 13, 6.4, 1.6, 6) for k in range(3)], g, .7)
    leaf = ['#3f7a6a', '#36705e', '#4a8874'] if lit else ['#a4d6a0', '#92cc96', '#b6e0a8']
    for i in range(24): x = -4 + i * 31 + q.random() * 12; s = 13 + q.random() * 7; B.blob([(x - s * .5, 330, z_at(4, 330) + s * .5, s * .7), (x + s * .5, 330, z_at(4, 330) + s * .5, s * .66), (x, 326, z_at(4, 330) + s, s * .8)], B.mat(leaf[i % 3], .85, bump=.3, bump_size=10), res=2.2)


def do_city():
    day = W.shot('city', city, 700, 430, 6, sun=2.3, sky=.8, world='#e6f4ff')
    s = W.disc(W.sky(700, 430, [(0, '#5db6ea'), (150, '#8fd2f2'), (300, '#d3eff8'), (430, '#fff3da')]), 480, 160, 24, '#ffe58a', 60, '#fff2b8'); W.save('robot_sky_day', W.over(s, day))
    s = clouded(W.sky(700, 430, [(0, '#8199ad'), (200, '#aec3cf'), (430, '#dbe5e8')]), ['#9fb0bf', '#8c9fb0', '#b4c2cc']); W.save('robot_sky_rain', W.over(s, W.grade(day, '#9db1bf', .34, .62, .94)))
    ni = W.shot('cityn', lambda: city(True), 700, 430, 6, sun=.75, sky=.8, col='#a8c0ff', world='#7088d0')
    s = W.disc(W.sky(700, 430, [(0, '#141d4e'), (220, '#33458c'), (430, '#7a74b4')], 90), 470, 160, 22, '#fff3cc', 50, '#c8d4ff', .95); W.save('robot_sky_night', W.over(s, ni))
    s = clouded(W.sky(700, 430, [(0, '#18203f'), (220, '#303d63'), (430, '#5a6284')]), ['#36425f', '#2c3752', '#414e6c']); W.save('robot_sky_storm', W.over(s, W.grade(ni, '#2e3a5c', .28, .8, .95)))


def clouded(im, cols):
    """Heavy clouds, painted soft."""
    from PIL import ImageDraw, ImageFilter
    q = random.Random(8); L = Image.new('RGBA', im.size, rgb0(cols[0]))
    d = ImageDraw.Draw(L)
    for i in range(70): x, y, r = q.random() * im.width, q.random() ** 1.6 * im.height * .56 - 20, 50 + q.random() * 90; d.ellipse([x - r * 1.5, y - r * .5, x + r * 1.5, y + r * .5], fill=W.rgb(cols[i % 3]) + (210,))
    return Image.alpha_composite(im, L.filter(ImageFilter.GaussianBlur(14)))
def rgb0(c): return W.rgb(c) + (0,)


def track_ground():
    """The path of the test track and the meadow in front of it, seen from above: 700 wide, the first and the last 100 are the same."""
    p = 34; S.T['pitch'] = p; far = S.y_of(136); g = B.mat('#86c95c', .95, bump=.35, bump_size=3); B.box(350, far / 2 - 100, -10, 1600, far + 200, 20, g, 0); edge = S.y_of(98); q = random.Random(5)
    pave = [B.mat(c, .85, bump=.12, bump_size=20) for c in ('#ecdcb8', '#e4d1a8', '#f2e5c6')]; y = edge + 4
    B.box(350, (edge + far) / 2 + 40, -2, 1600, far - edge + 80, 6, B.mat('#cdb98e', .9), 0)
    for r in range(4):
        L = [[], [], []]
        for i in range(-1, 16): x = i * 50 + (25 if r % 2 else 0) + 12; L[(i % 14 * 5 + r * 3) % 3].append((x, edge + 11 + r * 19, 1, 48, 17.4, 5))
        for k in range(3): boxes(L[k], pave[k], 1.6)
    for x in range(-20, 760, 50): B.box(x + 12, edge - 3, 1.6, 47, 7, 7, B.mat('#c2c8cf', .8), 2)
    def near(x, y, r): return any(abs(x + s - a) < r and abs(y - b) < r for a, b in put for s in (0, 600, -600))
    put = []; tuft = B.mat('#5fae44', .9); T = []
    def twice(fn, x, y):
        for s in (0, 600): fn(x + s, y)
        if x > 560: fn(x - 600, y)
    for i in range(60): x, y = q.random() * 600, q.random() * (edge - 22) + 4; twice(lambda a, b: [B.cyl(a + k * 1.7, b, 3, 1, 7, tuft, r2=.1, rot=(0, k * .3, 0), n=8, bevel=0) for k in (-1, 0, 1)], x, y)
    for i, (x, l, c) in enumerate([(46, 62, '#ff9ac0'), (92, 26, '#ffffff'), (178, 74, '#ffd84a'), (236, 40, '#ff9ac0'), (318, 66, '#ffffff'), (352, 18, '#ffd84a'), (430, 52, '#ff8a6a'), (498, 24, '#ffffff'), (548, 72, '#ffd84a')]):
        def fl(a, b, c=c):
            for dx, dy, h in ((0, 0, 9), (9, 5, 7), (-7, 6, 6)): B.cyl(a + dx, b + dy, h / 2, .7, h, tuft, bevel=0); [B.ball(a + dx + math.cos(t * TAU / 5) * 2.6, b + dy, h + math.sin(t * TAU / 5) * 2.6, 1.9, B.mat(c, .6)) for t in range(5)]; B.ball(a + dx, b + dy - 1.4, h, 1.6, B.mat('#f7b32a', .5))
        twice(fl, x, S.y_of(l))
    for i, (x, l, w) in enumerate([(132, 50, 40), (276, 14, 46), (396, 30, 34), (570, 40, 42)]): twice(lambda a, b, w=w: B.blob([(a - w * .3, b, 6, w * .2), (a, b, 9, w * .27), (a + w * .3, b, 6, w * .19)], B.mat('#5cb04e', .8, bump=.4, bump_size=10, second='#79c862'), res=1.8), x, S.y_of(l))
    for i, (x, l, w) in enumerate([(66, 40, 11), (210, 16, 14), (372, 60, 10), (466, 12, 13), (520, 56, 9)]): twice(lambda a, b, w=w, i=i: W.stone(a, b, w * 1.2, seed=i), x, S.y_of(l))


def do_ground():
    im = W.shot('gr', track_ground, 700, 136, 34, sun=2.5, sky=.7); k = im.width / 700; im = W.wrap(im, round(100 * k)).convert('RGB').convert('RGBA'); W.save('robot_ground_day', im); W.save('robot_ground_rain', W.grade(im, '#8da2a8', .14, .74, .86)); W.save('robot_ground_night', W.grade(im, '#26346c', .3, .7, .66, (.72, .86, 1.1)))


# ---------------------------------------------------------------- the workshop: 560 x 560; window 10-190 x 128-254, belt at 505, the floor from 498
def room(kind):
    Y = S.y_of(62); wood = kind == 'repair'; wall = B.mat('#e2b27a' if wood else '#a9d8e0', .85, bump=.12, bump_size=10); low = B.mat('#b97a44' if wood else '#86bccb', .7, coat=.1); trim = B.mat('#8a5430' if wood else '#f7bd62', .5, coat=.3); steel = B.mat('#9fb0c2', .35, metal=.5); z = lambda l: z_at(l, Y); d = 20
    x0, x1, a, b = 14, 186, 560 - 250, 560 - 132
    def slab(l, r, lo, hi): W.slab((l + r) / 2, Y + d / 2, (z(lo) + z(hi)) / 2, r - l, d, z(hi) - z(lo), wall)
    if kind == 'window':
        slab(-60, x0, 0, 640); slab(x1, 620, 0, 640); slab(x0, x1, 0, a); slab(x0, x1, b, 640); f = Y - 3
        for q in ((x0 - 3, (a + b) / 2, 8, b - a + 12), (x1 + 3, (a + b) / 2, 8, b - a + 12)): B.box(q[0], f, z(q[1]), q[2], 12, S.up(q[3]), trim, 2.4)
        for l in (a - 3, b + 3): B.box((x0 + x1) / 2, f - .8, z(l), x1 - x0 + 14, 13.6, 8, trim, 2.4)
        B.box((x0 + x1) / 2, Y + 4, z((a + b) / 2), 4, 6, S.up(b - a), trim, 1.4); B.box((x0 + x1) / 2, Y - 9, z(a - 7), x1 - x0 + 22, 24, 5, trim, 2)
        pot(28, Y - 12, z(a - 4), '#e2734a', 15); pot(172, Y - 12, z(a - 4), '#5a9ad8', 12)
    else: slab(-60, 620, 0, 640)
    if wood: boxes([(x, Y - .6, z(330), 1.4, 2, 700) for x in range(-20, 600, 36)], B.mat('#b98450', .9), .3)
    else:      # the lines between the boards of the wall do not cross the window
        parts = lambda x: [(330, 700)] if kind != 'window' or not 14 < x < 186 else [(610, 364), (145, 330)]
        boxes([(x, Y - .4, z(m), 1.2, 1.4, h if h == 700 else S.up(h)) for x in range(-10, 600, 70) for m, h in parts(x)], B.mat('#9fcdd5', .8), .3)
    # the lower part of the wall with its rail
    B.box(280, Y - 3, z(91), 700, 6, S.up(60), low, 1); B.box(280, Y - 5, z(122), 700, 10, 6, trim, 2); boxes([(x, Y - 6.4, z(91), 34, 1.6, S.up(38)) for x in range(-2, 600, 50)], B.mat('#a96b3a' if wood else '#8cc2d0', .7), .8)
    # the floor
    B.box(280, Y / 2 - 150, -10, 800, Y + 300, 20, B.mat('#a2734a' if wood else '#8fb2bf', .6, coat=.15), 0); boxes([(x, Y / 2 - 100, .1, 1.4, Y + 200, .8) for x in range(-30, 640, 46)], B.mat('#8a5e3a' if wood else '#7aa0ae', .8)); L = S.y_of(24)
    boxes([(x, L, .3, 12, 13, 1) for x in range(-10, 600, 24)], B.mat('#ffcc3a', .6), .2); boxes([(x + 12, L, .3, 12, 13, 1) for x in range(-10, 600, 24)], B.mat('#4a5264', .6), .2)
    # the belt: its upper edge is 55 above the picture's foot
    by = S.y_of(44); zz = z_at(56, by - 26); zt = zz - 8; B.box(92, by, zt, 206, 52, 17, B.mat('#46536e', .45, coat=.3), 8); B.box(92, by, zt + 7.2, 192, 46, 3, B.mat('#63738f', .7, stripes=('#566680', .05, 'X')), 1)
    for i in range(5): B.cyl(16 + i * 40, by - 26.6, zt - .6, 6.4, 3, steel, rot=(PI / 2, 0, 0)); B.cyl(16 + i * 40, by - 28.4, zt - .6, 2.4, 2, B.mat('#ffcc3a', .4), rot=(PI / 2, 0, 0), bevel=.4)
    boxes([(x, by - 6, zt - 15, 10, 30, 18) for x in (14, 96, 178)], B.mat('#76859e', .5), 2)
    # what stands at the edges
    if wood:
        for i, (x, l) in enumerate([(12, 196), (12, 160), (186, 200), (187, 164)]): hung(x, Y - 3, z(l), i)
        B.box(100, Y - 1.6, z(212), 190, 3, S.up(132), B.mat('#cf9a62', .8), 2); boxes([(8 + i * 10.2, Y - 3.4, z(158 + j * 13), 1.8, 1, 1.8) for i in range(19) for j in range(9)], B.mat('#9a6638', .9))
        for x, l, r_, c in ((40, 262, 12, '#c3ccd8'), (58, 246, 8, '#f2c230'), (160, 262, 10, '#f29a3a')): B.group(lambda r_=r_, c=c: gear(0, 0, r_, c), x, Y - 4, z(l), 1, rot=(PI / 2, 0, 0))
        bz = z(128); B.box(30, Y - 13, bz + 4, 66, 22, 5, B.mat('#8a5430', .5, coat=.3), 1.4); B.box(172, Y - 13, bz + 4, 58, 22, 5, B.mat('#8a5430', .5, coat=.3), 1.4)
        for x, c, h in ((8, '#3a7bd5', 19), (23, '#e2483e', 15), (184, '#3aa860', 18)): B.cyl(x, Y - 14, bz + 7 + h / 2, 6.4, h, B.mat(c, .3, coat=.6)); B.cyl(x, Y - 14, bz + 8 + h, 5, 4, B.mat('#dfe6ee', .3, metal=.5), bevel=.8)
        B.box(166, Y - 14, bz + 13, 15, 12, 12, B.mat('#c98d4b', .7), 1.4)
        B.box(100, Y - 6, z(560 - 258), 196, 9, S.up(41), B.mat('#c07c40', .6, coat=.25, bump=.2), 5); B.box(100, Y - 10.6, z(560 - 258), 186, 2, S.up(31), B.mat('#a8652f', .7), 3)
        for x in (10, 190): B.cyl(x, Y - 12, z(560 - 258), 2.4, 3, B.mat('#ffd05a', .3, metal=.5), rot=(PI / 2, 0, 0), bevel=.6)
    else:
        P = B.mat('#e8f4f4', .3, coat=.5); B.tube([(6, Y - 8, z(130)), (6, Y - 8, z(296))], 4.4, P); B.tube([(194, Y - 8, z(130)), (194, Y - 8, z(300)), (194, Y - 8, z(440))], 4.4, P); [B.cyl(x, Y - 8, z(l), 6.4, 5, B.mat('#f29a3a', .4, coat=.4)) for x, l in ((6, 170), (6, 262), (194, 206), (194, 276))]
        B.cyl(20, Y - 10, z(216), 9, 6, B.mat('#ffffff', .4, coat=.5), rot=(PI / 2, 0, 0)); B.ring(20, Y - 14, z(216), 9, 1.8, B.mat('#f29a3a', .4), rot=(PI / 2, 0, 0)); B.box(20, Y - 14, z(218), 1.4, 1, 7, B.mat('#e5482f', .5), .3, rot=(0, .6, 0))
        shelf(172, Y, z(196), P)
    # on the floor in front: a pot of paint, a can, gears, a box of tools
    fy = lambda l: S.y_of(l); tin(222, fy(20), '#e2483e'); tin(243, fy(12), '#3a7bd5'); gear(268, fy(16), 9, '#f2c230'); tin(476, fy(20), '#3aa860'); gear(500, fy(12), 10, '#c3ccd8'); toolbox(530, fy(16))


def pot(x, y, z, col, h):
    B.lathe([(h * .3, 0), (h * .42, h * .5), (h * .46, h * .52), (h * .46, h * .62), (0, h * .62)], B.mat(col, .5, coat=.3), x, y, z, curve=False); g = B.mat('#4fae58', .7)
    for i in range(6): a = i * TAU / 6 + .4; B.tube([(x, y, z + h * .6), (x + math.cos(a) * h * .3, y, z + h * 1.1), (x + math.cos(a) * h * .62, y - 2, z + h * (1.2 + .2 * (i % 2)))], [h * .05, h * .11, h * .02], g)


def shelf(x, y, z, m):
    B.box(x, y - 9, z, 30, 18, 3.4, m, 1); [B.cyl(x + k * 9 - 1, y - 9, z + 8, 3.6, 13, B.mat(c, .3, coat=.6)) for k, c in ((-1, '#e2483e'), (0, '#f2c230'), (1, '#3a7bd5'))]; [B.cyl(x + k * 9 - 1, y - 9, z + 15, 4, 2, B.mat('#dfe6ee', .3, metal=.5), bevel=.5) for k in (-1, 0, 1)]


def hung(x, y, z, i):
    """Tools on the wall."""
    s, w, r = B.mat('#b8c4d2', .3, metal=.6), B.mat('#c98a4a', .6), B.mat('#e5482f', .4, coat=.4); B.cyl(x, y - 1, z + 13, 1.4, 5, s, rot=(PI / 2, 0, 0), bevel=.3)
    if i == 0: B.box(x, y - 2, z, 4, 4, 24, w, 1.6); B.box(x, y - 3, z + 13, 17, 6, 7, s, 1.6)
    elif i == 1: B.box(x, y - 2, z - 7, 6, 5, 13, r, 2.4); B.box(x, y - 2, z + 6, 2.4, 2.4, 16, s, .5)
    elif i == 2: B.flat([(-3, -12), (3, -12), (3, 6), (7, 12), (5, 17), (2, 11), (-2, 11), (-5, 17), (-7, 12), (-3, 6)], 3, s, y=y - 2, bevel=.8, x=x, z=z)
    else: B.ring(x, y - 3, z + 4, 9, 2.4, B.mat('#f2a030', .6), rot=(PI / 2, 0, 0)); B.ring(x, y - 5, z + 3, 8, 2.2, B.mat('#e88a20', .6), rot=(PI / 2, 0, 0))


def tin(x, y, col): s = B.mat('#ccd5e0', .3, metal=.6); B.cyl(x, y, 8, 8, 16, s); B.cyl(x, y, 8, 8.3, 9, B.mat(col, .4, coat=.4), bevel=.4); B.cyl(x, y, 15.6, 7, 1.6, B.mat(col, .2, coat=1), bevel=.4); B.tube([(x - 8, y, 13), (x - 6, y - 7, 9), (x + 6, y - 7, 9), (x + 8, y, 13)], .7, s)
def gear(x, y, r, col): m = B.mat(col, .35, metal=.3, coat=.3); B.group(lambda: [B.cyl(0, 0, 2.5, r * .8, 5, m, bevel=.8), B.cyl(0, 0, 5, r * .3, 3, B.mat('#5a677e', .5), bevel=.4)] + [B.box(math.cos(k * TAU / 8) * r * .88, math.sin(k * TAU / 8) * r * .88, 2.5, r * .34, r * .3, 5, m, .8, rot=(0, 0, k * TAU / 8)) for k in range(8)], x, y, 0)
def toolbox(x, y): r = B.mat('#e5482f', .35, coat=.6); B.box(x, y, 8, 34, 16, 14, r, 2.4); B.box(x, y, 16, 35, 17, 4, B.mat('#c23420', .4, coat=.5), 1.6); B.tube([(x - 9, y, 18), (x - 8, y, 25), (x + 8, y, 25), (x + 9, y, 18)], 1.6, B.mat('#46536e', .4)); B.box(x, y - 9, 13, 6, 2, 5, B.mat('#ffd05a', .3, metal=.5), .6)


def do_rooms():
    for k in (os.environ.get('ONLY') or 'window,board,repair').split(','):
        im = W.shot('room', lambda: room(k), 560, 560, 14, sun=2.1, sky=.72, soft=.3, world='#fff2e0' if k == 'repair' else '#eef8ff')
        if k == 'window':
            p = os.path.join(os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/ui/boards/scenes'), 'robot_sky_day.webp'); c = Image.open(p).convert('RGBA'); bg = Image.new('RGBA', im.size); u = im.width / 560; c = c.resize((round(700 * .62 * u), round(430 * .62 * u)), Image.LANCZOS); bg.paste(W.grade(c, '#ffffff', .12), (round(-30 * u), round(-8 * u))); im = Image.alpha_composite(bg, im)
        u = im.width / 560; im.info['k'] = u; im = H.glow(im, [('oval', (22, 262, 178, 500), '#fff8e0', .34)], 26); W.save('robot_' + k, im)


if __name__ == '__main__':
    ALL = {'city': do_city, 'ground': do_ground, 'rooms': do_rooms}
    try: import scenes_works2 as T; ALL.update(T.ALL)
    except ImportError: pass
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL): ALL[n]()
