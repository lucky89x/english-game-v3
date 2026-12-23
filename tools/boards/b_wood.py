"""The figures that only the wood boards have: b_shroom, b_range, b_torch, b_lantern, b_map. One atlas for each board.
  tools/boards/blend.sh tools/boards/b_wood.py <folder> <atlas> [name,…]      then: python tools/boards/pack.py <folder>/<atlas> b_<atlas>
Units: those of the art files (src/ui/art/shroom.js, range.js, src/ui/deep/shroom_art.js, sling_art.js, sling_art2.js, src/ui/torch.js); z = -y."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random
import b3d as B, places as PL, nature as N, wood_kit as W
from mathutils import Vector
PI, sin, cos = math.pi, math.sin, math.cos
FACE = (PI / 2, 0, 0)
gold = lambda c='#ffc233': B.mat(c, .28, coat=.7, metal=.2)
ivory = lambda: B.mat('#fff1d8', .55, soft=.12, coat=.1)

# ---------------------------------------------------------------- Mushroom Says
CAP = {'red': '#e5382a', 'blue': '#3f9ff5', 'yellow': '#f8c928', 'purple': '#6a34a8'}
def shroom(colour, r, up, stem, shut=False):
    """One mushroom, its foot at (0, 0). r: half the width of the cap, up: its height, stem: the foot. The patterns are those of the old drawing (a colour-blind child tells them apart)."""
    w = r * .46; s = stem; wh = B.mat('#fffaf0', .5, coat=.2); B.lathe([(w * .6, 0), (w * 1.28, s * .015), (w * 1.36, s * .1), (w * 1.18, s * .24), (w * .88, s * .55), (w * .82, s)], ivory()); f = s * .84
    if not shut: B.lathe([(w * .84, f + s * .03), (w * 1.12, f), (w * 1.3, f - s * .055), (w * 1.24, f - s * .06), (w * .82, f - s * .01)], B.mat('#f6dfb8', .6, soft=.1), curve=False)
    prof = [(r * .93, s - r * .16), (r * 1.0, s - r * .05), (r * 1.0, s + up * .12), (r * .92, s + up * .42), (r * .7, s + up * .73), (r * .38, s + up * .94), (0, s + up)]; m = B.mat(CAP[colour], .3, coat=.55); B.lathe(prof, m); B.lathe([(w * .7, s - r * .02), (r * .6, s - r * .1), (r * .94, s - r * .17)], B.mat('#eac99a', .8), curve=False)
    def R(z):
        for (a, b), (c, d) in zip(prof, prof[1:]):
            if b <= z <= d: return a + (c - a) * (z - b) / max(.01, d - b)
        return 0
    def on(x, z, lift=0): q = max(R(z), abs(x) + .01) + lift; return (x, -math.sqrt(max(0, q * q - x * x)), z)
    if colour == 'red':
        for x, z, k in ((-.5, .4, .17), (.1, .7, .155), (.6, .33, .14), (.03, .2, .12), (-.86, .08, .1), (.86, -.02, .08), (-.24, .9, .11), (-.22, -.05, .08)): p = Vector(on(x * r * .96, s + z * up)); n = Vector((p.x, p.y, (p.z - s) * 1.1 + r * .1)).normalized(); o = B.ball(*p, k * r, wh, 1, 1, .32); o.rotation_euler = n.to_track_quat('Z', 'Y').to_euler()
    elif colour == 'blue':
        for k in (.36, .74): B.tube([on(cos(a) * r * k, s - r * .06 + sin(a) * up * k * 1.12, .2) for a in [PI * i / 14 for i in range(15)]], r * .055, wh)
    elif colour == 'yellow':
        P = []
        for i in range(61): z = s + up * (.1 + .44 * abs((i / 7.5) % 2 - 1)); a = -PI + PI * i / 60; P.append((cos(a) * (R(z) + .2), sin(a) * (R(z) + .2), z))
        B.tube(P, r * .05, B.mat('#8a4c10', .45, coat=.3), smooth=False)
    else:
        for a in (-1.2, -.62, 0, .62, 1.2): B.tube([(sin(a) * R(z) * 1.005, -cos(a) * R(z) * 1.005, z) for z in [s - r * .1 + (up * .96 + r * .1) * i / 12 for i in range(12)]], [r * .056 - r * .003 * i for i in range(12)], B.mat('#e6ccff', .45, coat=.3))
    if shut: B.lathe([(r * .98, s - r * .1), (r * 1.06, s - r * .04), (r * .99, s + r * .02)], B.mat('#fff2c8', .6), curve=False); B.star(0, -r * 1.05, s - r * .03, r * .2, gold(), 3, .5, 5, .6)
BIG, SMALL = (43, 37, 90), (28, 24, 54); shutof = lambda z: (z[0] * .6, z[1] * 1.35, z[2] * .62)
def king():
    red = B.mat('#b82a40', .75, bump=.3, bump_size=30); fur = B.mat('#fffaf0', .85, bump=.8, bump_size=40); B.lathe([(47, 0), (46, 3), (38, 24), (27, 46), (19, 56), (12, 58)], red).scale = (1, .62, 1)
    b = B.lathe([(48.6, -.5), (50, 4), (47.4, 8.6)], fur); b.scale = (1, .62, 1)
    for i in range(9): a = -PI * (i + .5) / 9; B.ball(cos(a) * 49.4, sin(a) * 49.4 * .62, 4, 1.7, B.mat('#4a2a16', .8), .8, .6, 1.5)
    B.lathe([(12, 0), (25, 1), (26, 8), (22, 26), (19, 54)], ivory(), 0, -20, 0).scale = (1, .8, 1); m = B.mat('#e5382a', .3, coat=.55); B.lathe([(47, 50), (50.4, 54), (50, 60), (45, 76), (33, 90), (17, 97), (0, 99)], m, 0, -6, 0); B.lathe([(17, 52), (30, 50), (47, 49.6)], B.mat('#eac99a', .8), 0, -6, 0, curve=False)
    for x, z, r in ((-30, 71, 8), (-6, 86, 7), (22, 75, 9), (40, 61, 5), (3, 63, 6), (-44, 57, 5)): R = 50 * math.sqrt(max(.05, 1 - ((z - 54) / 47) ** 2)); y = -math.sqrt(max(0, R * R - x * x)); p = Vector((x, y, z - 54)).normalized(); o = B.ball(x, y - 6, z, r, B.mat('#fffaf0', .5, coat=.2), 1, 1, .32); o.rotation_euler = p.to_track_quat('Z', 'Y').to_euler()
    for k in (-1, 1): B.blob([(k * 7, -40, 45, 3.4), (k * 13, -40, 46, 4.6), (k * 18, -39, 47, 3.6)], fur, 1.).name = 'bow' + ('a' if k < 0 else 'b')
    B.ball(0, -43, 45, 4, gold())
def chair():
    v, vl, g = B.mat('#7a48a4', .7, bump=.3, bump_size=30), B.mat('#a878d4', .75, bump=.3, bump_size=30), gold('#f6b935'); back = [(-46, 0), (-47, 54)] + [(-47 + 94 * k / 10, 54 + 32 * sin(PI * k / 10) ** .8) for k in range(1, 10)] + [(47, 54), (46, 0)]
    B.flat(back, 10, v, y=10, bevel=3); B.flat([(a * .82, 4 + b * .86) for a, b in back], 8, vl, y=5, bevel=3)
    for x, z in ((-22, 62), (0, 70), (22, 62), (-22, 40), (22, 40), (0, 46)): B.ball(x, 0, z, 2.4, g, 1, .6, 1)
    B.tube([(a, 9, b) for a, b in back[1:-1]], 2.6, g)
    for x in (-46, 46): B.cyl(x, 4, 32, 5.4, 64, g); B.lathe([(6, 0), (8, 3), (7.6, 9), (3, 13), (0, 15)], g, x, 4, 62); B.ball(x, 4, 79, 3.4, B.mat('#e8483a', .2, coat=1)); B.cyl(x, 4, 3, 7.4, 7, g)
    B.star(0, 2, 92, 9, g, 5, .5, 5, 1.4)
def crown():
    pts = [(-42, -32), (-50, 20), (-33, 4), (-23, 28), (-12, 8), (0, 38), (12, 8), (23, 28), (33, 4), (50, 20), (42, -32)]; back = B.mat('#d8922a', .35, coat=.4, metal=.2); g = gold('#ffc62e')
    B.lathe([(40, -34), (43, -20), (45, -6)], back, 0, 6, 0, curve=False).scale = (1, .3, 1); B.flat(pts, 7, g, y=0, bevel=2.6)
    B.flat([(-42.6, -9), (0, -15), (42.6, -9), (41.6, -32), (0, -40), (-41.6, -32)], 11, gold('#ffdc6a'), y=-1, bevel=2.8)
    for z0, z1 in ((-9, -15), (-32, -40)): B.tube([(-42.6 + (1 if z0 < -20 else 0), -6, z0), (0, -7.4, z1 + (z0 - z1) * .02), (42.6 - (1 if z0 < -20 else 0), -6, z0)], 1.8, g)
    for x, z, r in ((-46, 26, 7), (-23, 33, 6.4), (0, 46, 8.4), (23, 33, 6.4), (46, 26, 7), (-26, -20, 7), (0, -22, 8), (26, -20, 7)): B.cyl(x, -5 if z < 0 else -1, z, r * 1.12, 5 if z < 0 else 7, B.mat('#e0a02a', .35, coat=.4), rot=FACE, bevel=1.4); B.cyl(x, -7.8 if z < 0 else -4.8, z, r * .84, 1, B.mat('#8a5a1c', .8), rot=FACE, bevel=.3)
def jewel():
    m = B.tint('col', '#e8483a', .12, coat=1); vs = [(math.cos(PI * i / 4 + PI / 8) * 40, 0, math.sin(PI * i / 4 + PI / 8) * 40) for i in range(8)] + [(math.cos(PI * i / 4 + PI / 8) * 23, -17, math.sin(PI * i / 4 + PI / 8) * 23) for i in range(8)]
    me = bpy.data.meshes.new('j'); me.from_pydata(vs, [], [(i, 8 + i, 8 + (i + 1) % 8, (i + 1) % 8) for i in range(8)] + [tuple(range(15, 7, -1))]); me.update(); me.flip_normals() if me.polygons[8].normal.y > 0 else None; o = B._add(me, m, False); B._bevel(o, 1.4, 2, .1)
def pip():
    m = B.mat('#cfeeff', .35, coat=.4, glow=.25, soft=.2); B.lathe([(0, -20), (10, -20), (17, -12), (18, 0), (14, 12), (7, 22), (2, 30), (0, 33)], m)
    for k in (-1, 0, 1): B.ball(k * 9, -3, -18, 6.4, m, 1, 1, .9)
    B.ball(-7, -15.4, 10, 3.6, B.mat('#ffffff', .3, glow=.5), .8, .3, 1.2)
def blanket():
    """The blanket of a sleeping mushroom, 100 wide and 40 high, its foot on 0: soft, with two folds, patches and a white turned edge."""
    m = B.mat('#6f9ff0', .85, bump=.35, bump_size=30, second='#5f8fe6'); w = B.mat('#fffaf0', .85, bump=.3, bump_size=30); B.lathe([(49, -1), (51, 3), (49, 12), (45, 24), (42.6, 33), (41, 35)], m).scale = (1, .8, 1); B.lathe([(42, 27), (45.6, 29), (45.6, 35), (43, 38), (38, 38)], w).scale = (1, .8, 1)
    for x, z, c in ((-31, 14, '#ffd45e'), (-7, 11, '#ff9ab8'), (17, 14, '#fff3d0'), (37, 11, '#ffd45e')): y = -.8 * math.sqrt(max(1, 48 ** 2 - x * x)); B.star(x, y - .6, z, 6.4, B.mat(c, .8), 1.6, .52, 5, .5, (0, 0, math.asin(x / 50) * .8))
    for x in (-20, 5, 28): y = -.8 * math.sqrt(48 ** 2 - x * x); B.tube([(x, y - .2, 1), (x * .97, y + 1, 14), (x * .92, y + 4, 27)], [1.7, 1.2, .5], m)
def flag_(): B.flat([(-9, 0), (9, 0), (0, -18)], 2.2, B.tint('col', '#e8483a', .7, bump=.25, bump_size=26), bevel=.9); B.tube([(-10, -.4, 0), (10, -.4, 0)], 1.3, B.mat('#fff3d8', .8), smooth=False)
def bulb(): B.cyl(0, 0, 5.6, 3.4, 5, B.mat('#6a4a34', .6), bevel=1); B.lathe([(3, 3.4), (5.6, 0), (6.2, -3.6), (4.6, -7.4), (0, -9)], B.mat('#ffdf7e', .25, coat=.6, glow=.5)); B.ball(-2.2, -5.6, -1, 1.5, B.mat('#ffffff', .3, glow=.8), .7, .4, 1.3)
def cushion():
    """The cushion under the crown, 120 wide: velvet, a golden seam and tassels."""
    v = B.mat('#7e4cae', .8, second='#6a3c9a', bump=.35, bump_size=30); g = gold('#f3b63a'); o = B.blob([(-34, 0, 0, 20), (0, 0, 0, 24), (34, 0, 0, 20), (-50, -4, -3, 11), (50, -4, -3, 11), (-18, -6, 1, 21), (18, -6, 1, 21)], v, 1.5); o.scale = (1, 1, .62)
    B.tube([(-56, -13, -1), (-28, -24, -2.4), (0, -27, -3), (28, -24, -2.4), (56, -13, -1)], 1.7, g)
    for k in (-1, 1): B.ball(k * 60, -8, -2, 3.6, g); B.lathe([(4.6, -13), (3.6, -7), (1.6, 0)], g, k * 61, -8, -3)
def mic(): B.tube([(0, 0, -15), (0, 0, 2)], [2.4, 3.2], B.mat('#4a4a60', .4, coat=.5), smooth=False); B.ring(0, 0, 3, 3.6, 1.1, gold()); B.ball(0, 0, 8.4, 6.2, B.mat('#c8ccd8', .35, metal=.4, bump=1., bump_size=60))
def hand_(): B.ball(0, 0, 0, 6, ivory())
SHROOM = {**{f'sh_{n}_{c}{q}': ((lambda c=c, z=z, q=q: shroom(c, *(shutof(z) if q else z), bool(q))), (-z[0] - 7, -6, z[0] + 7, z[1] + z[2] + 5) if not q else (-z[0] * .6 - 7, -6, z[0] * .6 + 7, z[1] * 1.35 + z[2] * .62 + 5), 2.6 if z is BIG else 3.2) for n, z in (('big', BIG), ('small', SMALL)) for c in CAP for q in ('', '~shut')},
          'sh_king': (king, (-56, -6, 56, 104), 2.8), 'sh_chair': (chair, (-60, -6, 60, 106), 2.2), 'sh_crown': (crown, (-60, -46, 60, 58), 4.2), 'sh_jewel': (jewel, (-46, -46, 46, 46), .9), 'sh_pip': (pip, (-24, -28, 24, 38), 2.6), 'sh_blanket': (blanket, (-56, -6, 56, 44), 1.8), 'sh_flag': (flag_, (-13, -21, 13, 4), 3.4), 'sh_bulb': (bulb, (-9, -12, 9, 10), 3.4), 'sh_cushion': (cushion, (-70, -24, 70, 20), 2.2), 'sh_mic': (mic, (-9, -19, 9, 17), 3.4)}

# ---------------------------------------------------------------- the Archery Range
def fence(snow=False, fire=False): W.fence_parts(snow, fire)
def stand():
    a, b = B.mat('#a86a38', .6, second='#8f5628', bump=.5, bump_size=8, coat=.1), B.mat('#c98a4e', .6, second='#b0743a', bump=.5, bump_size=8, coat=.1)
    for k in (-1, 1): B.tube([(0, 4, 44), (k * 28, 6, 1)], [4, 4.6], a, smooth=False)
    B.tube([(0, 14, 40), (0, 30, 6)], 4, a, smooth=False); B.cyl(0, 0, 25, 5.4, 52, b, bevel=1.6); B.box(0, 1, 17, 36, 4, 5, a, 1.6); B.cyl(0, 0, 50, 8.4, 7, b, bevel=2); B.ring(0, 0, 36, 5.8, 1.4, B.mat('#d8432f', .6)); B.ring(0, 0, 33, 5.8, 1.4, B.mat('#ffd7a0', .6))
def straw():
    m, d = B.mat('#efc55a', .9, second='#d9a43e', bump=1., bump_size=24), B.mat('#f8dc88', .8); r = random.Random(2); B.box(0, 0, 15, 140, 34, 29, m, 5)
    for x in (-38, 38): B.box(x, 0, 15, 5, 35.4, 30.4, B.mat('#b8542e', .7), 2.4)
    for i in range(90): x, z = r.uniform(-66, 66), r.uniform(3, 27); a = r.uniform(-.4, .4); B.tube([(x, -17.2, z), (x + cos(a) * 9, -17.8, z + sin(a) * 5)], [.8, .35], d if i % 2 else B.mat('#c8923a', .9), smooth=False)
    for i in range(34): x = r.uniform(-68, 68); B.tube([(x, r.uniform(-14, 10), 28), (x + r.uniform(-5, 5), -12, 30 + r.uniform(2, 7))], [1., .3], d, smooth=False)
def drone(eye=1):
    w, g, k = B.mat('#f4f7fc', .3, coat=.6), B.mat('#8f9ab4', .4, coat=.3), B.mat('#4c5672', .4, coat=.4); B.ball(0, 0, 0, 10, w, 1.65, 1.15, 1.02); B.lathe([(15.4, -5.6), (16.6, -2.6), (15.4, .2)], B.tint('col', '#e8443a', .35, coat=.6), curve=False).scale = (1, .72, 1)
    B.ball(0, -7.4, 1.6, 8, B.mat('#22304e', .12, coat=1), 1.45, .62, .72)
    for q in (-1, 1): B.tube([(q * 12, 0, 1), (q * 21, 0, 3), (q * 28, 0, 1.6)], [2.6, 2, 2], g); B.cyl(q * 28, 0, 3.4, 4, 7, k, bevel=1.4); B.cyl(q * 28, 0, 8, 1.2, 4, g, bevel=.3); B.tube([(q * 8, -4, -8), (q * 11, -4, -15)], 1.4, k)
    B.cyl(0, 0, 12, .9, 6, g, bevel=.2); B.ball(0, 0, 15.6, 2.4, B.mat('#ffd23c', .3, coat=.8, glow=.3))
def sign(stone=False):
    """The plate of a word: 200 wide; the game takes as much of its left and right end as the word needs."""
    f, k = (B.mat('#ccd0d6', .85, bump=.3), B.mat('#9a9fab', .85, bump=.3)) if stone else (B.tint('face', '#fff8e4', .5, coat=.25), B.tint('side', '#e6c890', .55, coat=.2)); B.box(0, 2, -3, 200, 9, 33, k, 4); B.box(0, -3, 0, 200, 9, 33, f, 4)
    for x in (-93, 93):
        for z in (-9, 9): B.ball(x, -7.6, z, 1.7, B.mat('#b9bec8' if stone else '#f0c050', .35, metal=.4, coat=.4), 1, .6, 1)
def ring(stone=False, three=False):
    """three: the word boards of the levels have three rings, the yellow one .4 wide."""
    cs = [('#fffaf0', 46, 8), (None, 37, 9), ('#fffaf0', 28, 10), (None, 19.5, 11), ('#ffcb2c', 11.5, 12.4)]; gs = ['#c4c8d0', '#9aa0ac', '#c4c8d0', '#9aa0ac', '#d6d9de']
    if three: cs, gs = [('#fffaf0', 46, 8), (None, 33.1, 9.6), ('#ffcb2c', 18.4, 11.4)], ['#c4c8d0', '#9aa0ac', '#d6d9de']
    for (c, r, t), q in zip(cs, gs): B.cyl(0, -t / 2, 0, r, t, B.mat(q, .85, bump=.4) if stone else B.tint('col', '#d8432f', .38, coat=.45) if c is None else B.mat(c, .4, coat=.4), rot=FACE, bevel=1.3, n=72)
    if stone:
        for P in ([(-30, 24), (-12, 8), (-20, -10), (-10, -26)], [(16, 40), (22, 18), (12, 4)], [(34, -8), (24, -20)]): B.tube([(a, -12.4 if math.hypot(a, b) < 12 else -10.6 if math.hypot(a, b) < 28 else -8.8, b) for a, b in P], 1.3, B.mat('#5c616c', .9), smooth=False)
def arrow(g=False):
    sh = gold() if g else B.mat('#d9a25e', .5, coat=.2); f = [B.mat('#fff0a0', .5), B.mat('#ffb928', .5)] if g else [B.mat('#f2604a', .6), B.mat('#cf3426', .6)]; B.cyl(-2, 0, 0, 2., 50, sh, rot=(0, PI / 2, 0), bevel=.6)
    for i, q in enumerate((1, -1)): B.flat([(-28, 0), (-33, q * 8), (-20, q * 8), (-13, 0)], 2, f[i], bevel=.7)
    B.flat([(31, 0), (17, 6.8), (20.6, 0), (17, -6.8)], 5, gold('#ffd84a') if g else B.mat('#c4cedd', .25, coat=.6, metal=.5), bevel=1.6)
def bow():
    m = B.mat('#b8662c', .45, second='#9a4f1e', coat=.5, bump=.25, bump_size=8); q = [(-1, 54), (-9, 50), (-6, 40), (6.4, 22), (12.4, 8), (13, 0)]; P = [(x, 0, z) for x, z in q] + [(x, 0, -z) for x, z in reversed(q[:-1])]; B.tube(P, [1.6, 2.4, 3.2, 4.2, 4.6, 4.8, 4.6, 4.2, 3.2, 2.4, 1.6], m); B.cyl(13, 0, 0, 5.6, 25, B.mat('#d8432f', .6, bump=.3, bump_size=20), bevel=1.6)
    for z in (-9, -3, 3, 9): B.ring(13, 0, z, 5.7, .9, B.mat('#ffd7a0', .6))
    for k in (-1, 1): B.ring(-7.4, 0, k * 46, 3.6, 1.5, gold(), rot=(0, .3 * k, 0))
def balloon(rings=False):
    m = B.tint('col', '#e8506a', .2, coat=1); B.ball(0, 0, 0, 42, m, 1, 1, 1.05); B.cyl(0, 0, -47, 5.4, 9, B.tint('col', '#e8506a', .3), r2=2.4, bevel=1)
    if rings:
        for r, t, c in ((26, 41, '#fff6e2'), (18.5, 44, None), (10.5, 46, '#ffd23c')): o = B.ball(0, -t + r * .16, 0, r, B.tint('col', '#e8506a', .3, coat=.6) if c is None else B.mat(c, .4, coat=.4), 1, .28, 1)
    B.ball(-15, -34.6, 21, 8, B.mat('#ffffff', .3, glow=.6), 1.3, .24, .7, (0, .7, 0)) if not rings else B.ball(-24, -24, 25, 6, B.mat('#ffffff', .3, glow=.6), 1.2, .3, .6, (0, .8, 0))
def bigwheel():
    m, l = B.mat('#e2a552', .5, coat=.3, bump=.3, bump_size=8), B.mat('#fff0c8', .5, coat=.3); B.ring(0, 0, 0, 164, 6, m, rot=FACE).scale = (1, 70 / 164, 1); B.ring(0, -4.4, 0, 164, 1.7, l, rot=FACE).scale = (1, 70 / 164, 1)
def hub(): B.cyl(0, 0, 0, 36, 14, B.tint('col', '#d8432f', .35, coat=.6), rot=FACE, bevel=4); B.ring(0, -8, 0, 28, 3, gold(), rot=FACE)
def fairwheel():
    w, d = B.mat('#f8fafd', .35, coat=.4), B.mat('#a8b8d0', .5); B.ring(0, 2, 0, 47, 2.2, w, rot=FACE); B.ring(0, 2, 0, 34, 1.3, d, rot=FACE)
    for i in range(8): a = i * PI / 4; B.tube([(0, 2, 0), (cos(a) * 47, 2, sin(a) * 47)], 1.3, w, smooth=False); B.ball(cos(a + PI / 8) * 47, 0, sin(a + PI / 8) * 47, 2.2, B.mat('#ffd84a', .4, glow=.5))
    B.cyl(0, -1, 0, 7, 7, B.mat('#e8483a', .4, coat=.5), rot=FACE); B.star(0, -5.4, 0, 6, gold(), 3, .5, 5, .8)
def cabin(): m = B.tint('col', '#e8483a', .35, coat=.6); B.lathe([(10, -26), (26, -22), (32, -4), (32, 4), (29, 4), (28, -2), (0, -4)], m); B.lathe([(38, 26), (36, 30), (16, 42), (0, 46)], m); B.lathe([(0, 26), (37, 26)], B.mat('#fff6e2', .6)); [B.cyl(k * 26, 6, 15, 2.2, 24, B.mat('#fff6e2', .5)) for k in (-1, 1)]; B.ball(0, -4, 6, 11, B.mat('#8fd6f6', .2, coat=.8), 2, 1.4, 1)
def rocket(bad=False):
    m = B.mat('#8d8a88', .8) if bad else B.tint('col', '#e8483a', .35, coat=.6); tip = B.mat('#a9a5a2', .8) if bad else gold('#ffd84a'); B.cyl(0, 3, -26, 3.2, 56, B.mat('#6a625c' if bad else '#b07a42', .7), bevel=.6); B.lathe([(12, -14), (13, -12), (13, 30), (12, 32)], m, 0, -3, 0, curve=False); B.lathe([(17, 31), (16, 34), (7, 50), (0, 58)], tip, 0, -3, 0)
    if not bad:
        B.lathe([(13.4, 6), (13.4, 14)], B.mat('#ffffff', .4, coat=.4), 0, -3, 0, curve=False); B.star(0, -17, 22, 6, gold(), 2, .5, 5, .6)
    else: B.tube([(-5, -16.6, 24), (4, -16.8, 12), (-4, -16.8, 2)], 1.2, B.mat('#4a4644', .9), smooth=False)
def squirrel(up=False):
    m, d, l, k = B.mat('#d8803c', .7, bump=.5, bump_size=20), B.mat('#b8622a', .75, bump=.5, bump_size=20), B.mat('#ffe8c8', .75, bump=.3, bump_size=20), B.mat('#3a2010', .3, coat=.8)
    B.tube([(6, 8, 7), (20, 10, 9), (30, 10, 24), (25, 10, 41), (13, 9, 45), (10, 8, 39)], [4, 8.5, 11, 10, 7, 3], d); B.ball(0, 2, 13, 13, m, .98, .86, 1.12); B.ball(-.6, -6, 12, 9, l, .86, .62, 1.08)
    for q in (-1, 1):
        B.ball(q * 7, -5, 1.8, 5, d, 1.25, 1.5, .62); B.tube([(q * 9, -2, 20), (q * 13, -5, 22 if up else 15), (q * 11, -6, 34 if up else 10)] if not up else [(q * 9, -1, 21), (q * 16, -2, 28), (q * 12, -3, 41)], [3.6, 3, 3], m); B.lathe([(5, 0), (4.4, 5), (1.8, 12), (0, 15)], m, q * 8.6, 2, 46, (0, q * .3, 0)); B.lathe([(3, 0), (2.4, 5), (0, 10)], B.mat('#f6b890', .8), q * 8.6, -1.4, 47, (0, q * .3, 0))
    B.ball(0, 0, 38, 14, m, 1.05, .92, .94); B.ball(0, -8, 33.4, 7.6, l, 1.2, .74, .84); B.ball(0, -14.2, 36, 2.1, k, 1.2, .8, .9)
# Smoky, in three parts: a wing (its joint at 0, 0), the body (the middle of the belly), the head (the middle of the face; eyes and mouth are drawn by the game)
GR, GD, BE, WI = '#46b48e', '#2f8a68', '#ffeeb0', '#f9a648'
skin = lambda c=GR: B.mat(c, .45, coat=.35, second=B.darker(c, .08), bump=.12, bump_size=14)
def smoky_wing():
    pts = [(-2, -4), (4, 38), (30, 52), (54, 56), (68, 57), (78, 50), (71, 36), (70, 18), (58, 15), (50, 2), (38, 0), (30, -12), (14, -8)]; B.flat(pts, 3.4, B.mat(WI, .55, soft=.2, second='#ffc27a'), y=2, bevel=1.4, curve=True); s = skin()
    B.tube([(0, 0, -1), (10, -1, 22), (18, -1, 38), (54, -1, 54)], [5.4, 4.4, 4, 2.8], s)
    for x, z in ((70, 20), (50, 4), (30, -10)): B.tube([(17, -1.4, 36), ((17 + x) * .52, -2, (36 + z) * .56), (x, -1, z)], [2.4, 1.8, 1], s)
    B.lathe([(3.4, 0), (2.4, 5), (0, 11)], B.mat(BE, .4, coat=.4), 54, 0, 54, (0, .15, 0))
def smoky_body():
    s, b, w = skin(), B.mat(BE, .55, coat=.2), B.mat(WI, .5, coat=.2); B.tube([(-10, 14, -22), (-38, 16, -46), (-64, 14, -36), (-68, 12, -20)], [17, 12.5, 8.6, 5], s); B.flat([(-66, -26), (-85, -18), (-72, 1), (-58, -16)], 6, w, y=12, bevel=2.2)
    for x, z, a in ((-60, -29, -.8), (-49, -35, -.4), (-36, -32, .3)): B.lathe([(5, 0), (3, 5), (0, 9)], w, x, 9, z, (0, a, 0))
    B.ball(0, 4, 0, 36, s, 1, .8, 1.17)
    for q in (-1, 1):
        B.ball(q * 21, -6, -38, 14, s, 1, 1.2, .82)
        for u in (-7, 0, 7): B.ball(q * 21 + u, -20, -43, 3.2, B.mat('#fffdf4', .3, coat=.6), 1, 1, .9)
    B.ball(-1, -12, -8, 26, b, .98, .66, 1.16)
    for i in range(5): z = 14 - i * 10; q = 21 * math.sqrt(max(.1, 1 - ((z + 8) / 31) ** 2)); B.tube([(-1 - q, -20 + abs(q) * .1, z + 1), (-1, -29.6 + abs(z + 8) * .12, z - 3), (-1 + q, -20 + abs(q) * .1, z + 1)], .9, B.mat('#e0b85c', .7))
def smoky_arm():
    """His right arm, hanging from the shoulder (0, 0): the hand with three claws is at (2, -27). The game turns it round the shoulder."""
    s = skin(); B.tube([(0, 0, 0), (3.4, -3, -12), (1, -7, -24)], [8, 7, 6.4], s); B.ball(.6, -8, -26, 7.2, s, 1, .9, .94)
    for a in (-.8, 0, .8): B.lathe([(2, 0), (1.5, 2.4), (0, 4.4)], B.mat(BE, .35, coat=.5), .6 + sin(a) * 6, -11, -27 - cos(a) * 5, (PI + .2, -a, 0))
def rack():
    """A plank with nine holes for the rockets, 104 wide; its top is at 0."""
    m = B.mat('#c07c42', .7, second='#a8662f', bump=.5, bump_size=7); B.box(0, 0, -5.5, 104, 16, 10, m, 2.4); B.box(0, -8.2, -5, 100, 1.2, 1, B.mat('#8a5228', .8), .3)
    for i in range(9): B.cyl(-51.5 + 8 + i * 10.7 - .5, -1, .1, 3.4, 1., B.mat('#4a2a16', .9), bevel=.2)
    for k in (-1, 1): B.box(k * 43, 2, -10.6, 8, 20, 4, B.mat('#8a5228', .8), 1.2); B.ball(k * 49, -8.4, -5.5, 1.3, B.mat('#e8c060', .4, metal=.4))
def tents():
    """Three tents of the fair with flags between them, for the level map."""
    import scene as S, scenes_wood as SW
    S.T.update(pitch=8, w=560, h=200); SW.fair_tents('day', 0, .62, -280)
def smoky_head():
    s, b, w, l = skin(), B.mat(BE, .4, coat=.4), B.mat(WI, .5, coat=.2), B.mat('#7fd6b4', .5, coat=.3)
    for q in (-1, 1): B.tube([(q * 19, 6, 24), (q * 25, 6, 40), (q * 33, 6, 53)], [8, 5.4, 1.6], b); B.tube([(q * 30, 6, 4), (q * 45, 6, 10), (q * 58, 5, 14)], [9, 8, 2.4], s); B.tube([(q * 36, 0, 4), (q * 46, -.6, 8.6), (q * 53, 0, 11.4)], [4, 4, 1.4], w); [B.ring(q * (19 + i * 3.4), 6, 28 + i * 7, 7.4 - i * 1., .8, B.mat('#e8cc84', .6), rot=(0, q * .38, 0)) for i in range(3)]
    for u, h in ((-10, 11), (0, 17), (10, 11)): B.flat([(-7, 0), (0, h), (7, 0)], 6, w, y=0, bevel=1.8, x=u, z=31)
    B.ball(0, 0, 0, 41, s, 1, .86, .86); B.ball(0, -24, -15, 26, l, 1.1, .7, .7)
    for q in (-1, 1): B.ball(q * 8, -41.6, -5, 2.5, B.mat('#1c3a30', .5), 1, .5, 1.3)
    for x, z, r in ((-24, 22, 3.4), (-14, 27, 2.4), (22, 24, 3), (32, 12, 2.4), (-33, 10, 2.6)): y = -.86 * math.sqrt(max(0, 41 ** 2 - x * x - (z / .86) ** 2)); B.ball(x, y, z, r, B.mat(GD, .5, coat=.3), 1, .3, 1)
def shield(stone=False):
    a, b = (B.mat('#c4c8d0', .85, bump=.4), B.mat('#9aa0ac', .85, bump=.4)) if stone else (gold('#ffd04a'), gold('#f0a826')); B.cyl(0, 0, 0, 46, 8, b, rot=FACE, bevel=3, n=72); B.ring(0, -4, 0, 38, 4.6, a, rot=FACE); B.cyl(0, -4, 0, 30, 5, b if stone else B.mat('#3f8fd0', .3, coat=.7), rot=FACE, bevel=1.6); B.ball(0, -5, 0, 17, a, 1, .55, 1)
    for i in range(8): r = i * PI / 4 + .39; B.ball(cos(r) * 38, -8, sin(r) * 38, 3, b, 1, .6, 1)
RANGE = {'rg_fence': (fence, (-10, -4, 570, 34), 2.), 'rg_fence~snow': (lambda: fence(True), (-10, -4, 570, 34), 2.), 'rg_fence~fire': (lambda: fence(False, True), (-10, -4, 570, 34), 2.), 'rg_stand': (stand, (-46, -8, 46, 66), 2.4), 'rg_straw': (straw, (-80, -8, 80, 44), 2.2),
         'rg_drone': (drone, (-38, -20, 38, 22), 3.2), 'rg_sign': (sign, (-104, -26, 104, 22), 2.4), 'rg_sign~stone': (lambda: sign(True), (-104, -26, 104, 22), 1.6), 'rg_ring': (ring, (-52, -52, 52, 52), 2.6), 'rg_ring~three': (lambda: ring(False, True), (-52, -52, 52, 52), 2.6), 'rg_ring~stone': (lambda: ring(True, True), (-52, -52, 52, 52), 1.6), 'rg_arrow': (arrow, (-38, -12, 36, 12), 3.2), 'rg_arrow~gold': (lambda: arrow(True), (-38, -12, 36, 12), 3.2), 'rg_bow': (bow, (-16, -62, 24, 62), 3.),
         'rg_balloon': (balloon, (-50, -58, 50, 50), 1.6), 'rg_balloon~rings': (lambda: balloon(True), (-50, -58, 50, 50), 1.6), 'rg_bigwheel': (bigwheel, (-176, -82, 176, 82), 2.), 'rg_hub': (hub, (-42, -42, 42, 42), 1.2), 'rg_wheel': (fairwheel, (-54, -54, 54, 54), 2.6), 'rg_cabin': (cabin, (-44, -32, 44, 52), 1.),
         'rg_rocket': (rocket, (-22, -58, 22, 62), 1.4), 'rg_rocket~bad': (lambda: rocket(True), (-22, -58, 22, 62), 1.4), 'rg_squirrel': (squirrel, (-24, -6, 46, 66), 2.6), 'rg_squirrel~up': (lambda: squirrel(True), (-24, -6, 46, 66), 2.6),
         'rg_sm_wing': (smoky_wing, (-14, -22, 88, 74), 2.4), 'rg_sm_arm': (smoky_arm, (-14, -38, 16, 12), 2.8), 'rg_rack': (rack, (-56, -16, 56, 6), 2.4), 'rg_tents': (tents, (-160, -6, 160, 64), 1.8), 'rg_sm_body': (smoky_body, (-94, -64, 46, 52), 2.6), 'rg_sm_head': (smoky_head, (-66, -46, 66, 64), 2.8), 'rg_shield': (shield, (-52, -52, 52, 52), 1.7), 'rg_shield~stone': (lambda: shield(True), (-52, -52, 52, 52), 1.7)}

# ---------------------------------------------------------------- Torchlight Tag: the hiding places (their foot at 0, 0), the fire, the jar
LEAF = ('#2a7a44', '#74c860')
def t_trunk(): W.trunk(0, 0, 66, 13.5, seed=3, roots=6)
def t_crown(): W.crown([(-25, 0, 70, 20), (25, 0, 70, 20), (-12, -3, 88, 20), (14, -3, 87, 20), (0, -8, 71, 21), (-2, 4, 98, 14), (0, 3, 80, 26)], *LEAF)
def t_bush():
    W.crown([(-27, 0, 15, 17), (27, 0, 15, 17), (-13, -2, 29, 19), (13, -2, 29, 19), (0, -8, 17, 22), (0, 0, 14, 20)], '#2c8448', '#86d468')
    r = random.Random(5)
    for x, z in ((-28, 20), (-12, 37), (12, 33), (28, 17), (1, 15), (-18, 11), (16, 12), (2, 44), (-36, 9), (37, 8)): B.ball(x, -20 + abs(x) * .33 - (4 if z < 30 else -4), z, 3.6, B.mat('#e63c50', .25, coat=.9))
def t_rock():
    o = B.blob([(-16, 2, 14, 24), (12, 0, 20, 26), (28, 2, 8, 14), (-30, 2, 6, 13), (0, 4, 26, 22)], B.mat('#959db0', .85, second='#7c8498', bump=.7, bump_size=9), 1.6)
    for x, z in ((-22, 1), (-10, 1), (28, 1), (20, 0)): W.crown([(x, -20 + abs(x) * .3, z + 1.6, 6.4), (x + 5, -20 + abs(x) * .3, z, 5)], '#3f8f44', '#86cc58')
    W.crown([(-9, 0, 47, 7), (0, -1, 49, 6), (-18, 0, 42, 6)], '#4a9a48', '#8ed060')
def t_logs():
    m = B.mat('#7a4a28', .85, second='#5a3218', bump=.8, bump_size=9); e = B.mat('#e0b070', .8)
    for i in range(9): a = i * 2 * PI / 9 + .2; PL.stone(cos(a) * 32, sin(a) * 15, 2.4, 6, '#9a98a4', i + 2, .8)
    for a, y in ((.36, -2), (-.36, 4)): B.group(lambda: (B.cyl(0, 0, 0, 5.4, 50, m, rot=(0, PI / 2, 0), bevel=1), B.cyl(-25.2, 0, 0, 4.2, 1, e, rot=(0, PI / 2, 0), bevel=.2), B.cyl(25.2, 0, 0, 4.2, 1, e, rot=(0, PI / 2, 0), bevel=.2)), 0, y, 5.4, 1, (0, a * .3, a))
    B.ball(0, 0, 3, 11, B.mat('#ff7a28', .6, glow=1.4), 1.3, .8, .4)
def t_jar():
    g = B.mat('#bfe4ff', .1, coat=1, glow=.35, alpha=.34); B.lathe([(0, 0), (17, .6), (19.6, 4), (19.6, 32), (16.6, 38), (15, 41)], g); B.lathe([(15.6, 40.6), (16.6, 42), (16.6, 48), (15, 50), (0, 50.6)], B.mat('#c98a48', .6, bump=.4, bump_size=12), curve=False); B.ring(0, 0, 40, 15.6, 1.2, B.mat('#d8432f', .7)); B.ball(-11, -15.6, 24, 3, B.mat('#ffffff', .2, glow=.5), .6, .2, 3)
TORCH = {'to_trunk': (t_trunk, (-46, -22, 46, 74), 2.2), 'to_crown': (t_crown, (-58, 40, 58, 124), 2.2), 'to_bush': (t_bush, (-56, -20, 56, 62), 2.2), 'to_rock': (t_rock, (-56, -20, 56, 62), 2.2), 'to_logs': (t_logs, (-46, -20, 46, 28), 2.4), 'to_jar': (t_jar, (-26, -6, 26, 58), 2.8)}

# ---------------------------------------------------------------- the lantern fair: a firefly that carries a letter, the four cards of the vault
def fly(lit=False):
    m = B.mat('#ffd56a', .25, coat=.8, glow=.35) if lit else B.tint('col', '#ffaf70', .25, coat=.8); d = B.mat('#4a3440', .45, coat=.4); wg = B.mat('#d6f6f2', .2, coat=.6, glow=.12, alpha=.72)
    for q in (-1, 1): B.ball(q * 24, 8, 14, 15, wg, 1.1, .16, .56, (0, -q * .72, 0)); B.ball(q * 25, 6, 1, 10.5, wg, 1.05, .16, .46, (0, -q * .1, 0))
    B.ball(0, 0, 0, 25, m, 1.04, .7, .9); B.ball(0, 2, -21, 8, B.mat('#f6ff9a', .3, glow=1.5 if lit else .8), 1.1, .8, .8)
    for q in (-1, 1): B.tube([(q * 6, -2, 20), (q * 9, -3, 27), (q * 14, -4, 30)], [1.1, .9, .8], d); B.ball(q * 14, -4, 30.6, 2, d)
def key(): B.group(key_, 0, 0, -4, .9)
def key_():
    g, d = gold('#f0a838'), gold('#d08a24'); B.ring(0, 0, 24, 13, 4, g, rot=FACE)
    for a in (PI / 2, PI * 7 / 6, -PI / 6): B.ring(cos(a) * 11, 0, 26 + sin(a) * 11, 7.4, 3.2, g, rot=FACE)
    B.ball(0, -2, 25, 5, B.mat('#e8483a', .15, coat=1)); B.cyl(0, 0, -10, 3.8, 46, g); [B.cyl(0, 0, z, 6, 4, d, bevel=1.4) for z in (9, 3, -26)]; B.box(8, 0, -20, 14, 5, 5, g, 1.4); B.box(7, 0, -30, 12, 5, 5, g, 1.4); B.box(13, 0, -25, 4.6, 5, 9, g, 1.4)
def potion():
    B.ball(0, 0, -9, 25, B.mat('#ee4a64', .12, coat=1, glow=.12, soft=.2), 1, .9, .96); B.lathe([(8, 14), (7.6, 24), (10.4, 26), (10.4, 29), (7, 30)], B.mat('#e8f4fa', .1, coat=1), curve=False); B.lathe([(9, 10), (13, 11), (17, 8)], B.mat('#ffd0d8', .15, coat=1), curve=False); B.lathe([(6.4, 28), (7.6, 38), (7, 40), (0, 40.4)], B.mat('#c08a54', .85, bump=.7, bump_size=20), curve=False)
    B.ring(0, 0, 17, 9, 1.8, B.mat('#e8b45a', .8, bump=.6, bump_size=40)); B.star(0, -23, -9, 11, B.mat('#fff0d8', .4, coat=.5), 3, .5, 5, .8); B.ball(-13, -16, 2, 4.4, B.mat('#ffffff', .2, glow=.6), .8, .4, 1.5, (0, .5, 0)); [B.ball(x, -20, z, r, B.mat('#ffb0bc', .2, coat=1)) for x, z, r in ((12, -18, 2.6), (15, -8, 1.8), (-10, -24, 2))]
def shield2():
    P = [(0, 38), (12, 32), (30, 29), (30, 2), (24, -14), (12, -28), (0, -37), (-12, -28), (-24, -14), (-30, 2), (-30, 29), (-12, 32)]; B.flat(P, 9, gold('#f0b43a'), bevel=3); B.flat([(a * .8, b * .8) for a, b in P], 11, B.mat('#1f8a6a', .35, coat=.6), y=-2, bevel=2.4); B.star(0, -9, 3, 17, gold('#ffd968'), 5, .5, 5, 1.8)
    for x, z in ((-25, 24), (25, 24), (0, 32.6), (-20.6, -14), (20.6, -14), (0, -31.6)): B.ball(x, -5, z, 2.4, gold('#fff0b0'))
def bat():
    f, w, k = B.mat('#8a62c4', .8, bump=.6, bump_size=26), B.mat('#6a48a4', .6, soft=.1), B.mat('#2a1a3a', .3, coat=.8)
    for q in (-1, 1):
        B.flat([(q * a, b) for a, b in ((6, 6), (20, 20), (42, 24), (39, 8), (42, -8), (31, -5), (24, -14), (16, -8), (7, -10))], 3, w, y=5, bevel=1.2); B.tube([(q * 6, 4, 4), (q * 21, 3, 19), (q * 42, 3, 24)], [3, 2.6, 1.6], f); [B.tube([(q * 21, 3, 19), (q * x, 3, z)], [1.8, .9], f) for x, z in ((41, -7), (24, -12))]
        B.lathe([(6.4, 0), (5.6, 7), (2, 16), (0, 19)], f, q * 9, 2, 14, (0, q * .32, 0)); B.lathe([(4, 0), (3.4, 6), (0, 13)], B.mat('#f2a8c0', .7), q * 9, -2.4, 15, (0, q * .32, 0)); B.ball(q * 5.6, -14, 8, 4.4, B.mat('#fffdf4', .2, coat=1), 1, .7, 1.12); B.ball(q * 5, -17, 7.6, 2.3, k); B.flat([(-1.5, 0), (1.5, 0), (0, -4.4)], 1.6, B.mat('#ffffff', .3), y=-15.6, bevel=.4, x=q * 3, z=-2); B.ball(q * 5, -2, -20, 3.4, f)
    B.ball(0, 0, 4, 16.5, f, 1.02, .9, .95); B.ball(0, 1, -11, 11, f, .95, .8, 1.05); B.ball(0, -7, -11, 7, B.mat('#c8a8ec', .85, bump=.5, bump_size=26), .9, .5, 1.1); B.tube([(-4.4, -15.4, -1), (0, -16, -2.8), (4.4, -15.4, -1)], .8, k); B.ball(0, -16, 3, 1.6, k)
LANTERN = {'ln_fly': (fly, (-46, -32, 46, 36), 2.6), 'ln_fly~lit': (lambda: fly(True), (-46, -32, 46, 36), 2.6), 'ln_key': (key, (-46, -46, 46, 46), 2.6), 'ln_potion': (potion, (-46, -46, 46, 46), 2.6), 'ln_shield': (shield2, (-46, -46, 46, 46), 2.6), 'ln_bat': (bat, (-48, -46, 48, 46), 2.6)}

# ---------------------------------------------------------------- the stones of the level map: the middle of the top at (0, 0), 74 wide
def step_stone(): B.lathe([(33, -22), (37, -17), (38, -8), (37, -1.6), (34, 0)], B.tint('side', '#e0a13c', .6, bump=.2), curve=False); B.lathe([(35.6, -1.4), (34.6, .8), (30, 1.8), (0, 2.2)], B.tint('face', '#ffe08a', .55, coat=.15), curve=False)
MAP = {'lm_stone': (step_stone, (-42, -40, 42, 20), 3.2, 22.2)}

SETS = {'shroom': SHROOM, 'range': RANGE, 'torch': TORCH, 'lantern': LANTERN, 'map': MAP}
if __name__ == '__main__':
    import traceback
    folder, k = sys.argv[1], float(os.environ.get('PX', 1))
    for job in sys.argv[2].split('+'):      # range:rg_bow,rg_stand+torch
        name, _, only = job.partition(':'); names = only.split(',') if only else list(SETS[name])
        for n in names:
            fn, box, px, *p = SETS[name][n]
            try: B.render(n, fn, os.path.join(folder, name), box=box, px=px * k, pitch=p[0] if p else 8, outline=1.2 if box[2] - box[0] > 60 else 1.); print('OK', n, flush=True)
            except Exception: traceback.print_exc()
