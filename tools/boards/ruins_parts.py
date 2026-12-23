"""The things that only Rune Decoder (ru_), Gem Mine (mi_) and the Word Chest (ch_) have: transparent pictures for the atlases b_rune, b_mine, b_cave.
  tools/boards/blend.sh tools/boards/ruins_parts.py <folder> [name,…]      then: pack.py <folder>/ru b_rune, pack.py <folder>/mi b_mine, pack.py <folder>/ch b_cave
Positions are those of the flat drawings in src/ui/deep/rune_art*.js, mine_art*.js and src/ui/art/cave.js (y goes down there, so z = -y)."""
import os, sys, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, b3d as B
from b3d import mat, box, ball, cyl, tube, lathe, flat, ring, darker, lighter, mix
from mathutils import Vector
PI = math.pi; UP = (PI / 2, 0, 0)


def tint(*a, **k):
    """A part that the game paints. Built in a middle grey, so that the light does not burn it out: grade() makes it bright again."""
    m = B.tint(*a, **k); m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.42, .42, .42, 1); return m


def grade(folder, name, low=.5, glint=0.):
    """The grey part that the game paints: its darkest places become `low`, its well lit places 1, so that a colour is full and the form stays seen. The brightest spots go to the picture that is not painted (at most `glint`): a white shine."""
    import json; import numpy as np; from PIL import Image
    j = json.load(open(os.path.join(folder, name + '.json'))); p = os.path.join(folder, name + '.png'); A = np.asarray(Image.open(p).convert('RGBA'), float) / 255; al = A[..., 3:]; pre = A[..., :3] * al
    for z in j['zones']:
        f = os.path.join(folder, f'{name}@{z}.png'); Z = np.asarray(Image.open(f).convert('RGBA'), float) / 255; g, a = Z[..., :1], Z[..., 3:]; v = g[a > .8]; lo, hi, top = np.percentile(v, (2, 86, 97)); n = low + (1 - low) * np.clip((g - lo) / max(.01, hi - lo), 0, 1); h = np.clip((g - top) / max(.02, 1 - top), 0, 1) * glint; q = a * h
        pre = pre + q; al = al + q; Image.fromarray((np.dstack([n, n, n, a - q]) * 255).round().astype('uint8'), 'RGBA').save(f)
    al = np.clip(al, 0, 1); Image.fromarray((np.dstack([np.clip(pre / np.maximum(al, 1e-6), 0, 1), al]) * 255).round().astype('uint8'), 'RGBA').save(p)

rnd = lambda i: (lambda v: v - math.floor(v))(math.sin(i * 127.1 + 11.7) * 43758.5453)
GOLD = lambda: mat('#f5bb3a', .3, metal=.55, coat=.5)
STONE = lambda c='#c9c5ab', d=.1: mat(c, .88, bump=.45, bump_size=4, second=darker(c, d))
WOOD = lambda c='#a9672f': mat(c, .65, bump=.3, bump_size=3, second=darker(c, .14), coat=.15)


def poly3(vs, fs, m, bevel=0., smooth=False, seg=3, angle=8):
    me = bpy.data.meshes.new('p'); me.from_pydata([tuple(v) for v in vs], [], fs); me.update(); o = B._add(me, m, smooth)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(angle)
    return o


def blob(*a, **k):
    """Balls of different colours must not melt together: every lump gets a family name of its own."""
    o = B.blob(*a, **k); blob.n += 1; o.name = 'lump%dq' % blob.n; o.data.name = 'lump%dq' % blob.n; return o
blob.n = 0


def moss(x, y, z, w, seed=0, col='#6aa84e'): blob([(x + (rnd(seed + i) - .5) * w, y - rnd(seed + i + 9) * 3, z + (rnd(seed + i + 4) - .4) * w * .16, w * (.13 + .1 * rnd(seed + i + 2))) for i in range(7)], mat(col, .95, bump=.8, bump_size=18, second=lighter(col, .2)), res=max(.8, w * .06), stiff=2)


# ---------------------------------------------------------------- Rune Decoder: the things of a niche, foot at (0, 0)
def bands(xs, z0, z1, y, d=5, w=7.5):
    for x in xs:
        box(x, y, (z0 + z1) / 2, w, d, z1 - z0, GOLD(), 1.4)
        for z in (z0 + 5, z1 - 5): ball(x, y - d / 2, z, 1.5, mat('#b27a1c', .4, metal=.5))


def lid_shape(w, h, n=14): return [(-w, 0), (-w, h * .3)] + [(-math.cos(PI * k / n) * w, h * .3 + math.sin(PI * k / n) * h * .7) for k in range(1, n)] + [(w, h * .3), (w, 0)]


def chest():
    c = tint('col', '#e2483c', .45, coat=.35, bump=.18); box(0, 0, 17, 76, 44, 34, c, 4)
    for z in (11.5, 22.5): box(0, -21.8, z, 72, 1.2, 1.2, mat('#5a2a1c', .9), .3)
    bands((-25, 25), 0, 34, -21); box(0, -3, 32, 80, 48, 5, GOLD(), 1.6)
    cyl(0, 0, 34, 1, 1, c); o = lathe([(0, -38), (23, -38), (23, 38), (0, 38)], c, 0, 0, 34, rot=(0, PI / 2, 0), curve=False, n=40); o.scale = (1.02, 1, 1); B._bevel(o, 3, 3)
    for x in (-25, 25): q = lathe([(20, -3.8), (25, -3.8), (25, 3.8), (20, 3.8)], GOLD(), x, 0, 34, rot=(0, PI / 2, 0), curve=False, n=40); q.scale = (1.02, 1, 1); B._bevel(q, 1, 2)
    for s in (-1, 1): ring(s * 39, -4, 20, 5, 1.3, GOLD(), rot=(0, PI / 2, 0))


def chest_open():
    c = tint('col', '#e2483c', .45, coat=.35, bump=.18); w = mat('#5a321c', .9)
    for z in (17,): box(0, -20, z, 76, 5, 34, c, 2.2); box(-36, 0, z, 5, 42, 34, c, 2); box(36, 0, z, 5, 42, 34, c, 2); box(0, 20, z, 76, 5, 34, c, 2)
    box(0, 0, 4, 70, 38, 6, w, 1); bands((-25, 25), 0, 34, -22); box(0, -20.5, 33, 80, 7, 4, GOLD(), 1.4)
    g = [mat('#ffcf3e', .25, metal=.5, coat=.5), mat('#ffe07a', .25, metal=.4, coat=.5)]; ball(0, 0, 26, 1, g[0], 33, 17, 14)
    for i in range(46): a, r = rnd(i) * 6.28, math.sqrt(rnd(i + 60)); z = 27 + 13 * math.sqrt(max(0, 1 - r * r)); cyl(math.cos(a) * r * 32, math.sin(a) * r * 16, z, 5, 1.8, g[i % 2], bevel=.5, rot=((rnd(i + 3) - .5) * 1.2, (rnd(i + 5) - .5) * 1.2, 0), n=20)
    for x, z, col in ((-14, 42, '#ff4f6a'), (13, 43, '#39c0f0')): lathe([(0, -5), (6, 1), (3.4, 4), (0, 4.2)], mat(col, .08, coat=1, glow=.2), x, -7, z, n=8, smooth=False, curve=False)
    # the lid lies back: its inside is seen
    B.flat(lid_shape(39, 26), 5, c, y=24, bevel=1.6, z=34); B.flat(lid_shape(33, 21), 2, mat('#7a4426', .9), y=20.6, bevel=.6, z=35)
    for x in (-25, 25): box(x, 20.4, 44, 7.5, 3, 19, GOLD(), 1)


def lock(): cu = mat('#8a909c', .3, metal=.7); tube([(-6, 0, 3), (-6, 0, 9), (0, 0, 14.5), (6, 0, 9), (6, 0, 3)], 1.9, cu); box(0, 0, -.5, 19, 8, 16, GOLD(), 3); ball(0, -4, 1.4, 2.7, mat('#4a2a16', .8), 1, .5, 1); box(0, -4, -3, 2.4, 2, 6, mat('#4a2a16', .8), .6)


def lock_bad():
    cu = mat('#8a909c', .3, metal=.7); tube([(3, 0, 7), (5, 0, 13), (11, 0, 14), (14, 0, 9)], 1.9, cu); B.group(lambda: (box(0, 0, 0, 19, 8, 16, mat('#c89a40', .5, metal=.4, bump=.5), 3), tube([(-4, -4.2, 7.6), (.6, -4.4, 2), (-3, -4.4, -1), (2, -4.2, -7.6)], .9, mat('#4a2a16', .9), smooth=False)), rot=(0, .42, 0))


URN = [(0, 0), (14, 0), (15, 2), (22, 9), (31, 22), (33, 38), (28, 50), (18, 57), (13.5, 63), (14.5, 67), (16, 68), (12, 68.6), (10, 64), (0, 60)]
def urn(plate=False):
    c = tint('col', '#3f86d4', .3, coat=.8); lathe(URN, c); g = GOLD(); lathe([(16, 66.4), (17.6, 67.4), (17, 69), (14, 68.6)], g); lathe([(15.4, 0), (17.4, 1), (17, 4), (16, 5)], g)
    for s in (-1, 1): tube([(s * 14, 0, 60), (s * 30, 0, 65), (s * 40, 0, 56), (s * 32, 0, 42)], [2.6, 3.4, 3.4, 2.4], c)
    if plate: o = cyl(0, -30.6, 32, 20, 4, mat('#fff6df', .5, coat=.5), rot=(PI / 2 + .12, 0, 0), bevel=1.4); o.scale = (1.15, .95, 1); o = ring(0, -31.4, 32, 20, 1.4, g, rot=(PI / 2 + .12, 0, 0)); o.scale = (1.15, .95, 1)
    else:
        for i in range(-3, 4): a = i * .36; R = 32.8; box(math.sin(a) * R, -math.cos(a) * R, 29, 5.6, 2.2, 5.6, mat('#fff0c4', .4, coat=.5), .6, rot=(0, PI / 4, 0) if i == 0 else (0, PI / 4, 0)).rotation_mode = 'YXZ'; ob = bpy.context.scene.objects[-1]; ob.rotation_euler = (0, PI / 4, a)
        for z, R in ((38.6, 33.6), (19.6, 30.6)): ring(0, 0, z, R, .8, mat('#fff0c4', .4, coat=.5))


def urn_lid(): c = tint('col', '#5f9be0', .3, coat=.8); lathe([(17, -1.4), (17.6, .4), (14, 6), (8, 10.6), (0, 12.4)], c); ring(0, 0, -.2, 16.6, 1.4, GOLD()); ball(0, 0, 15.6, 4.6, GOLD())


def lever_base():
    m = STONE('#a9aa98'); box(0, 0, 11, 62, 34, 22, m, 4); box(0, -4, 21.4, 42, 12, 2.6, mat('#3a3f3c', .8), 1); box(0, -17, 10, 44, 2, 9, STONE('#aeaa90'), .8)
    for x in (-26, 26): cyl(x, -17.4, 7, 2.6, 2, GOLD(), rot=UP, bevel=.6)


def lever_arm(): tube([(0, 0, 0), (0, 0, 46)], 3, mat('#c5ccd6', .25, metal=.7)); cyl(0, 0, 41, 5, 5, GOLD(), bevel=1.2); ball(0, 0, 54, 12, tint('col', '#e2483c', .2, coat=1))


def wheel_foot(): m = STONE('#c2bea4'); box(0, 2, 11, 22, 22, 22, m, 3); box(0, 2, 2.4, 32, 28, 5, m, 1.6); box(0, 10, 30, 12, 8, 30, m, 2.4)


def wheel():
    c = tint('col', '#4aa548', .35, coat=.6); ring(0, 0, 0, 27, 4.3, c, rot=UP)
    for i in range(8): a = i * PI / 4; tube([(math.cos(a) * 6, 0, math.sin(a) * 6), (math.cos(a) * 33, 0, math.sin(a) * 33)], [2.2, 2.6], c); ball(math.cos(a) * 36, 0, math.sin(a) * 36, 4, c, 1, .9, 1)
    cyl(0, -3, 0, 9, 8, GOLD(), rot=UP, bevel=2)


def torch():
    box(0, 0, 4.4, 30, 26, 9, STONE('#c2bea4'), 2.6); lathe([(5, 8), (6, 20), (9.4, 48)], WOOD('#96603a')); lathe([(9, 32), (10.4, 33), (10.4, 38), (9.4, 39)], GOLD()); lathe([(9, 45), (12, 48), (15.4, 57), (14, 59), (11, 56), (0, 54)], mat('#6a4a36', .6, metal=.2)); lathe([(14.6, 55.6), (16.4, 57), (15.4, 59.4), (13.4, 59)], GOLD()); ball(0, 0, 57, 11, mat('#2a1a12', .9), 1, 1, .24)


def foot(): m = STONE('#a3a494'); box(0, 0, 3.4, 78, 36, 7, m, 2.2); box(0, 0, 9.4, 68, 30, 6, STONE('#b2b2a0'), 2)


def pebble(mood):
    """The stone guardian: a big head that stands on the floor, with short arms."""
    m = STONE('#a6a99a', .12); d = STONE('#8b8f82', .12); l = STONE('#bfc0b0', .08); y = -30
    eye = '#ffcf3e' if mood in ('glad', 'yum') else '#9fc4bc' if mood == 'sad' else '#58e6c0'; e = mat(eye, .3, glow=.55, coat=.6)
    flat([(-54, 0), (-56, 40), (-55, 66), (-48, 88), (-30, 99), (0, 101), (30, 99), (48, 88), (55, 66), (56, 40), (54, 0)], 58, m, bevel=11)
    for s in (-1, 1): box(s * 58, -6, 40, 22, 34, 36, d, 7); box(s * 58, -20, 28, 18, 18, 14, l, 5); box(s * 40, -26, 5, 26, 20, 11, d, 4)
    up = 0 if mood != 'sad' else 5
    for s in (-1, 1):
        tube([(s * 7, y - 3, 66 + up * 1.5), (s * 25, y - 6, 71 + (4 if mood in ('glad', 'yum', 'boo') else 0) - up * .6), (s * 45, y - 2, 64 - up * 1.4)], [4, 5.6, 3.6], l); ball(s * 24, y + 2, 48, 14.5, mat('#3a4643', .9), 1, .55, .92)
        if mood in ('blink', 'sleep'): tube([(s * 24 - 9, y - 6.4, 49), (s * 24, y - 8, 43), (s * 24 + 9, y - 6.4, 49)], 1.9, e)
        elif mood in ('glad', 'yum'): tube([(s * 24 - 9, y - 6.4, 44), (s * 24, y - 8, 54), (s * 24 + 9, y - 6.4, 44)], 2.5, e)
        else: r = 10 if mood == 'boo' else 8; ball(s * 24, y - 4, 48, r, e, 1, .6, 1); ball(s * 24 - 3, y - 9, 51.6, 2.3, mat('#ffffff', .3, glow=1))
        for z in (30, 25): box(s * 47, y + 2, z, 9, 5, 2.6, d, 1)
    flat([(-5, 14), (5, 14), (9, 0), (-9, 0)], 14, l, y=y - 3, bevel=3, z=28); dark = mat('#3a4643', .9)
    if mood in ('glad', 'yum'):
        flat([(-22, 22), (22, 22), (19, 12), (10, 5), (0, 3), (-10, 5), (-19, 12)], 6, dark, y=y, bevel=1.4)
        for x in (-10, 0, 10): box(x, y - 3.4, 19, 8.6, 4, 6, l, 1.4)
        ball(0, y - 1, 7, 9, mat('#e88474', .5), 1, .4, .5)
    elif mood in ('boo', 'sleep'): q = (13, 9.6) if mood == 'boo' else (7, 5.6); ball(0, y, 13, 1, dark, q[0], 5, q[1])
    else: k = -1 if mood == 'sad' else 1; tube([(-15, y - 1, 15 if k > 0 else 9), (0, y - 3, 9 if k > 0 else 18), (15, y - 1, 15 if k > 0 else 9)], 2, dark)
    if mood == 'sad': ball(3, y - 2, 11, 5, mat('#e88474', .5), 1, .5, .8)
    moss(-36, -8, 95, 40, 3); moss(-50, -14, 76, 22, 8); moss(-14, -10, 101, 24, 14); tube([(-34, -14, 98), (-33, -15, 106)], .8, mat('#5a9a44', .7))
    for i in range(5): a = i * 1.2566; ball(-33 + math.cos(a) * 4, -16, 108 + math.sin(a) * 4, 2.9, mat('#ffc4d2', .6), 1, .5, 1)
    ball(-33, -18, 108, 2.2, mat('#ffcf3e', .5)); tube([(34, y - .6, 86), (40, y - .6, 78), (35, y - .6, 71)], .9, d, smooth=False)


def slab(lit=False):
    """The table for the sentence: 540 x 138, its middle at (0, 0); the smooth place is 526 x 107, 22 under the upper edge."""
    m = STONE('#d9c68e' if lit else '#a9a894', .06 if lit else .1); box(0, 0, 0, 540, 30, 138, m, 9); f = mat('#dccdb6' if lit else '#cbc8bc', .9, bump=.12, bump_size=2)
    flat([(-263, -62), (-263, 47), (263, 47), (263, -62)], 5, STONE('#e0b040' if lit else '#9c977c'), y=-15, bevel=2); flat([(-259, -58), (-259, 43), (259, 43), (259, -58)], 6, f, y=-16.4, bevel=2.4)
    for x, z in ((-262, -64), (261, 62)): moss(x, -17, z, 30, int(x))
    for x, z in ((-258, 60), (258, -61)): cyl(x, -15, z, 4, 3, GOLD(), rot=UP, bevel=1)
SW = [52, 84, 126, 190]
def word_stone(w):
    """A loose stone for a word, 46 high, w wide, its middle at (0, 0); the part under y = 18 is its thick edge."""
    c = tint('face', '#f7efd8', .85, bump=.12, bump_size=3); box(0, 6, -2, w, 18, 44, STONE('#8f8a72', .14), 5); box(0, -3, 2.6, w - .6, 18, 40, c, 5)


def side_door():
    """The side door: 156 wide, 186 high, its foot at (0, 0)."""
    n = 11
    for s in (-1, 1):
        for k in range(4): box(s * 71, 0, 14 + k * 28, 18, 30, 27, STONE(['#c9c5ab', '#bab69a'][k % 2]), 3)
        box(s * 71, -2, 3, 24, 36, 8, STONE('#d6d2b8'), 2.4)
    for k in range(n): a = PI * (k + .5) / n; box(-math.cos(a) * 71, 0, 110 + math.sin(a) * 68, 21, 30, 19 if k != n // 2 else 24, STONE(['#c9c5ab', '#bab69a'][k % 2]), 3, rot=(0, a - PI / 2, 0))
    door = [(-62, 0), (-62, 108)] + [(-math.cos(PI * k / 12) * 62, 108 + math.sin(PI * k / 12) * 60) for k in range(1, 12)] + [(62, 108), (62, 0)]; flat(door, 8, mat('#5a3620', .9), y=4, bevel=1)
    for i, x in enumerate((-50, -30, -10, 10, 30, 50)): h = 106 + math.sqrt(max(0, 62 ** 2 - (abs(x) + 9) ** 2)) * .96; box(x, -2, h / 2, 18.8, 8, h, WOOD(['#a9672f', '#b57238', '#9e5f2b'][i % 3]), 1.8)
    ir = mat('#5e6674', .4, metal=.6)
    for z in (34, 118):
        box(0, -7.4, z, 120, 4, 9, ir, 1.4)
        for x in (-50, -30, -10, 10, 30, 50): ball(x, -9.6, z, 2.4, mat('#8a94a6', .3, metal=.7))
    ring(38, -9, 74, 7, 1.8, GOLD(), rot=UP); cyl(38, -7.6, 82, 4.4, 4, GOLD(), rot=UP, bevel=1); B.star(0, -9, 146, 14, GOLD(), depth=5, bevel=1.6); moss(-70, -14, 2, 26, 4); moss(72, -15, 112, 22, 9); moss(-40, -12, 170, 22, 14)


def gate():
    """The two leaves of the door that reads signs: 340 wide, 216 high, its upper left corner at (-170, 108)."""
    for s in (-1, 1):
        x = s * 85; box(x, 0, 0, 168, 20, 216, STONE('#9fb0a6'), 5); flat([(-70, -94), (-70, 94), (70, 94), (70, -94)], 8, STONE('#b2c2b6'), y=-10, bevel=3, x=x, holes=[[(-58, -82), (-58, 82), (58, 82), (58, -82)]]); br = mat('#c79a4c', .4, metal=.5)
        for z in (56, -78):
            box(x, -13, z, 152, 5, 11, br, 1.6)
            for k in range(5): ball(x - 60 + k * 30, -16, z, 3, GOLD())
        for k in range(3): ring(x, -11.5, 84, 6 + k * 4.4, 1, STONE('#8a9c92'), rot=UP)
        moss(s * 156, -14, -100, 30, 5 + s); moss(s * 20, -14, -104, 18, 11 + s)


def hull():
    """A boat seen from the side, 100 wide; its edge at y = -22, its keel at 4: what sits in it stands behind it."""
    n = 5
    for i in range(n): t = i / n; z = 21 - i * 5; a = 50 - (i / n) ** 2.2 * 26; flat([(-a, 0), (a, 0), (a - 3 - i * 1.4, -5.6), (-a + 3 + i * 1.4, -5.6)], 26 - i * 3, WOOD(['#b9713a', '#a9642f'][i % 2]), bevel=1.6, z=z)
    tube([(-53, -8, 26), (-20, -14, 22), (20, -14, 22), (53, -8, 26)], 3.2, WOOD('#e0a05a'))


def mast(): tube([(0, 0, 22), (0, 0, 74)], 2, WOOD('#a9672f')); flat([(3, 70), (36, 38), (20, 33), (3, 33)], 2.4, mat('#fff4dc', .8, bump=.1), bevel=.8, curve=False); flat([(-1, 82), (-1, 73), (-14, 77)], 1.6, mat('#e2574a', .6), bevel=.5)


def big_basket():
    """The basket of a wall picture: its rim is x -51..51 at y = -20, its foot at y = 16."""
    w = [mat(c, .7, bump=.4, bump_size=8) for c in ('#dba05a', '#c98a44')]
    for j in range(5):
        z = 14 - j * 7; a = 50 - j * 2.6
        for i in range(11): x = -a + (i + .5) * 2 * a / 11; box(x, -10 - (2.4 if (i + j) % 2 else 0), z, 2 * a / 11 - .4, 6, 6.6, w[(i + j) % 2], 2)
    tube([(-54, -9, 20), (0, -12, 20), (54, -9, 20)], 4, mat('#ecb870', .6, coat=.3))


def tower(h):
    m = STONE('#dcd0ae', .1); n = round(h / 13)
    for j in range(n):
        for i in range(2): a, b = (-13, 3) if j % 2 else (-13, -2); x0, x1 = (a, b) if i == 0 else (b, 13); box((x0 + x1) / 2, 0, (j + .5) * h / n, x1 - x0 - .5, 24, h / n - .5, STONE(['#dcd0ae', '#cfc29e', '#e6dcbe'][(i + j * 2) % 3], .08), 1.4)
    o = lathe([(20, 0), (19.4, 2), (0, 20)], mat('#d2583f', .5, coat=.3), 0, 0, h, curve=False); box(0, -12, h - 13, 8, 3, 11, mat('#5a4230', .9), 2)


def pond():
    """Water with stones round it: 100 wide, 34 high, its middle at (0, 0) (seen from 20 degrees)."""
    o = cyl(0, 0, 0, 49, 3, mat('#5cb8ee', .08, coat=1, second='#7fd0f6'), bevel=1)
    for i in range(26): a = i * 2 * PI / 26; o = ball(math.cos(a) * 49, math.sin(a) * 49, 0, 3.4 + rnd(i) * 2.4, STONE(['#cfc8b0', '#b9b29a', '#dcd6c0'][i % 3]), 1.3, 1.2, .8)
    for x, y in ((18, 10), (24, 2)): cyl(x, y, 2, 7, 1, mat('#5cb04e', .6), bevel=.4)


def crown():
    c = tint('col', '#ffcf3e', .25, coat=.8); n = 5; lathe([(14, 0), (15.6, 1), (15.6, 5), (14, 6)], c, curve=False); lathe([(14, 5), (14.8, 6), (14.8, 10), (14, 10)], c, curve=False)
    for i in range(9): a = i * 2 * PI / 9 - PI / 2; o = lathe([(5.4, 0), (4, 6), (0, 15)], c, math.cos(a) * 14, math.sin(a) * 14, 7, curve=False, n=12); o.scale = (1, .5, 1); o.rotation_euler = (0, 0, a + PI / 2); ball(math.cos(a) * 14, math.sin(a) * 14, 22.6, 1.7, mat('#fff6d8', .2, coat=1))
    for i in range(5): a = -PI / 2 + (i - 2) * .56; ball(math.cos(a) * 15.4, math.sin(a) * 15.4, 3, 1.9, mat(('#e8485a', '#4fc3f0')[i % 2], .1, coat=1, glow=.2))


# ---------------------------------------------------------------- the instruments of a legend, 44 high, the middle at (0, 0)
def i_drum():
    lathe([(0, -19), (19, -19), (20, -18), (21, 8), (0, 9)], mat('#e04a3c', .4, coat=.5), curve=False); w = mat('#ffe07a', .6)
    for z in (-18, 8): ring(0, 0, z, 20.6, 1.7, GOLD())
    for i in range(9): a, b, e = (i * 2 * PI / 9, (i + .5) * 2 * PI / 9, (i + 1) * 2 * PI / 9); P = lambda t, z: (math.cos(t) * 21.4, math.sin(t) * 21.4, z); tube([P(a, 7), P(b, -17), P(e, 7)], .8, w, smooth=False)
    cyl(0, 0, 9.6, 19, 1.6, mat('#fff6e2', .6), bevel=.7)
    for s in (-1, 1): tube([(s * 4, -6, 12), (s * 23, -2, 26)], 1.3, WOOD('#c08a4a')); ball(s * 3, -6.4, 11.4, 2.6, mat('#fff6e2', .5))
def i_string(v):
    def f():
        col = '#b05a24' if v else '#eeaa52'; m = mat(col, .3, coat=.8, bump=.15, second=darker(col, .12)); k = 8 if v else 10; dk = mat('#5a3218', .5, coat=.3)
        flat([(0, 10), (-9, 11), (-13, 5), (-k, -3), (-k - .5, -5), (-15.6, -11), (-14, -20), (-7, -25), (0, -26), (7, -25), (14, -20), (15.6, -11), (k + .5, -5), (k, -3), (13, 5), (9, 11)], 8, m, bevel=2, curve=True)
        box(0, -5, 24, 6, 4, 36, dk, 1); box(0, -4, 44, 10, 5, 9, dk, 2)
        for s in (-1, 1):
            for z in (42, 46): cyl(s * 6.4, -4, z, 1.6, 3, GOLD(), rot=(0, PI / 2, 0), bevel=.4)
        if v: [tube([(s * 5, -4.4, -2), (s * 7.6, -4.6, -7), (s * 4.4, -4.4, -13)], .8, dk) for s in (-1, 1)]
        else: cyl(0, -4, -6, 5.4, 1, mat('#4a2a16', .9), rot=UP, bevel=.2); ring(0, -4.2, -6, 6, .7, mat('#fff0c8', .5), rot=UP)
        box(0, -5.6, -17, 12, 3, 3.4, dk, .8); [tube([(x, -7.6, 42), (x, -7.4, -17)], .34, mat('#fffdf2', .3, metal=.3)) for x in (-1.8, 0, 1.8)]
    B.group(f, rot=(0, .62, 0))
    if v: tube([(-25, -12, -14), (23, -12, -23)], 1., WOOD('#e6c088')); tube([(-23, -12, -17), (22, -12, -25)], .5, mat('#fffdf2', .6))
def i_piano():
    m = mat('#4a5078', .25, coat=.8); box(0, 4, 8, 54, 18, 28, m, 2.4); box(0, 4, 21.6, 57, 21, 3.4, m, 1.4); box(0, -4, -3, 54, 26, 5, m, 1.6); box(0, -8, .6, 49, 15, 2.4, mat('#fffdf4', .3, coat=.6), .5); box(0, 0, -12, 50, 12, 14, mat('#3c4166', .4, coat=.4), 1.6)
    for i in range(1, 8): box(-24.5 + i * 6.12, -8.4, 1.9, .5, 14.6, .3, mat('#8a8698', .8), 0)
    for i in (1, 2, 4, 5, 6): box(-24.5 + i * 6.12, -4.4, 2.6, 3.4, 8, 2.2, mat('#22222e', .3, coat=.6), .6)
    for s in (-1, 1): lathe([(3.4, -23), (2, -20), (3.2, -5)], m, s * 23, -14, 0)
    box(0, -6, 13, 22, 1.4, 14, mat('#fffdf4', .8), .4, rot=(-.15, 0, 0)); [box(0, -8, 17 - k * 3.4, 16, .5, .8, mat('#8a8698', .9), 0, rot=(-.15, 0, 0)) for k in range(4)]
def i_trumpet():
    def f():
        g = mat('#ffc93e', .18, metal=.6, coat=.8); tube([(-25, 0, 2), (12, 0, 2)], 2.1, g); lathe([(2.2, 0), (3, 6), (5.4, 11), (12.4, 17), (11.6, 17.2), (0, 10)], g, 8, 0, 2, rot=(0, PI / 2, 0)); tube([(8, -1, 2), (12, -1, -4), (6, -1, -9), (-12, -1, -9), (-16, -1, -3), (-11, -1, 2)], 1.9, g); lathe([(1.4, 0), (3.6, 4), (3, 4.4)], g, -24, 0, 2, rot=(0, -PI / 2, 0))
        for x in (-9, -3, 3): cyl(x, -1, 3, 2.3, 15, g, bevel=.6); cyl(x, -1, 13, 1, 5, g); ball(x, -1, 15.6, 2.4, mat('#fff6e0', .2, coat=1), 1, 1, .6)
    B.group(f, rot=(0, -.24, 0))
def i_bell(): g = GOLD(); lathe([(19, -14), (20.4, -13.4), (19.6, -11), (14, -5), (12, 6), (10.6, 15), (6, 20), (0, 21.6)], g); ring(0, 0, -12, 18.8, 1.4, mat('#ffe48a', .25, metal=.5, coat=.6)); ring(0, 0, 9, 11.8, .9, mat('#e09a24', .3, metal=.5)); ball(0, 0, -17, 4.6, mat('#c8862a', .3, metal=.5)); ring(0, 0, 25, 4, 1.4, g, rot=UP)


# ---------------------------------------------------------------- Gem Mine: a rock and a hole in a cell of 78
SHAPES = 8
def outline(i):
    q = lambda k, d: (rnd(i * 11 + k) - .5) * d
    return [(-30 + q(1, 8), -38), (q(2, 14), -39), (29 + q(3, 8), -37), (38, -28 + q(4, 9)), (39, 3 + q(5, 14)), (37, 28 + q(6, 8)), (28 + q(7, 8), 38), (-4 + q(8, 14), 39), (-29 + q(9, 8), 37), (-38, 28 + q(10, 9)), (-39, -3 + q(11, 14)), (-37, -29 + q(12, 8))]


def rock(i):
    """A hewn boulder with flat sides; the same outline as outlineOf(i) in mine_art.js."""
    p = [(x * .965, -y * .965) for x, y in outline(i)]; n = len(p); q = lambda k, d: (rnd(i * 13 + k) - .5) * d; m = tint('col', '#9d8fc4', .8, bump=.32, bump_size=5)
    back = [(x, 14, z) for x, z in p]; mid = [(x, -4, z) for x, z in p]; top = [(x * (.66 + q(k, .16)), -17 + q(k + 20, 8), z * (.64 + q(k + 40, .16)) + 2) for k, (x, z) in enumerate(p)]; tips = [(-9 + q(1, 14), -30, 9 + q(2, 12)), (12 + q(3, 14), -27, -7 + q(4, 12))]
    vs = back + mid + top + tips; fs = []; a, b = 3 * n, 3 * n + 1
    for k in range(n): j = (k + 1) % n; fs += [(k, j, n + j, n + k), (n + k, n + j, 2 * n + j, 2 * n + k)]
    near = [min((a, b), key=lambda t: (Vector(vs[t]) - Vector(vs[2 * n + k])).length) for k in range(n)]
    for k in range(n):
        j = (k + 1) % n; fs.append((2 * n + k, 2 * n + j, near[k]))
        if near[k] != near[j]: fs.append((2 * n + j, near[j], near[k]))
    o = poly3(vs, fs, m, 1.9); bm = o.data
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False)
    for k in range(3): x, z = q(60 + k, 50), q(70 + k, 50); ball(x, -22 + (abs(x) + abs(z)) * .28, z, 1.7 + rnd(i + k) * 1.3, m, 1.3, .7, .9)


ROUND = lambda r, n=28: [(math.copysign(abs(math.cos(2 * PI * k / n)) ** .42, math.cos(2 * PI * k / n)) * r, math.copysign(abs(math.sin(2 * PI * k / n)) ** .42, math.sin(2 * PI * k / n)) * r) for k in range(n)]
def hole(lit=False):
    """What a broken rock leaves: a dark pocket with a stone rim; lit: a niche of warm wood and sand in which a thing stands."""
    e = mat('#d9a468', .8, bump=.3) if lit else tint('col', '#5d4f8a', .85, bump=.4); flat(ROUND(39), 12, e, y=0, bevel=2.6, holes=[ROUND(33.4)])
    flat(ROUND(37), 3, mat('#ffedc4', .9, glow=.22) if lit else tint('col', '#5d4f8a', .95), y=16, bevel=.5)
    if lit: box(0, 4, -33, 70, 24, 8, mat('#c8935a', .8, bump=.3), 2)
    else:
        flat(ROUND(38), 1, mat('#150e2c', 1, alpha=.72), y=6, bevel=.2)
        for i in range(5): B.rough(ball(-24 + i * 12, -1, -31 + rnd(i) * 2, 3 + rnd(i + 4) * 2.6, tint('col', '#5d4f8a', .85, bump=.4), 1.2, 1, .9), .6, .1, i, 1)


def ladder():
    for x in (-19, 19): box(x, 0, 0, 9, 9, 88, WOOD('#c98a4c'), 2.4)
    for i in range(5): tube([(-24, -2, -34 + i * 17), (24, -2, -34 + i * 17)], 3.2, WOOD('#e6b070'))


def mine_cart():
    m = WOOD('#cf7b42'); fe = mat('#aab4c8', .35, metal=.6)
    for i in range(3): a, b = 41 - i * 3.3, 41 - (i + 1) * 3.3; flat([(-a, 0), (a, 0), (b, -14), (-b, -14)], 40, WOOD(['#cf7b42', '#c06c36', '#cf7b42'][i]), bevel=2, z=18 - i * 14)
    box(0, 0, 20, 96, 48, 9, fe, 2.4)
    for x in (-20, 20): box(x * 1.1, -21.5, -4, 6, 3, 40, fe, 1, rot=(0, .08 * (1 if x < 0 else -1), 0)); cyl(x, -18, -30, 12, 7, fe, rot=UP); cyl(x, -22, -30, 4.4, 3, mat('#5e677a', .4, metal=.4), rot=UP, bevel=.8)


def bucket():
    c = mat('#5aa2dc', .35, coat=.6); lathe([(0, -39), (22, -39), (24, -37), (33, 13), (31, 14), (21, -34)], c, curve=False); fe = mat('#b9c2d2', .3, metal=.6); ring(0, 0, 13.6, 32.6, 2, fe); ring(0, 0, -8, 29, 1.8, fe); lathe([(0, 6), (31, 6)], mat('#6ac4f4', .08, coat=1), curve=False)
    tube([(-33, 0, 13), (-27, 0, 34), (0, 0, 44), (27, 0, 34), (33, 0, 13)], 1.7, fe); cyl(0, 0, 44, 3.6, 16, WOOD('#c98a4c'), rot=(0, PI / 2, 0))


def drum():
    lathe([(0, -34), (35, -34), (36, -32), (36, 14), (35, 16), (0, 16)], mat('#e04a40', .4, coat=.5), curve=False); y = mat('#ffd76a', .5); w = mat('#fff6e2', .7)
    for z in (-31, 14): ring(0, 0, z, 36, 3, GOLD())
    n = 10
    for i in range(n): a, b = i * 2 * PI / n, (i + .5) * 2 * PI / n; P = lambda t, z: (math.cos(t) * 37.4, math.sin(t) * 37.4, z); tube([P(a, 12), P(b, -29)], 1.2, w, smooth=False); tube([P(b, -29), P(a + 2 * PI / n, 12)], 1.2, w, smooth=False)
    cyl(0, 0, 16.6, 33.6, 3, w, bevel=1.4)
    for s in (-1, 1): tube([(s * 6, -12, 20), (s * 30, -4, 44)], 2, WOOD('#e6b070')); ball(s * 4.6, -12.6, 19, 4.4, mat('#fff6e2', .5))


def barrel():
    n = 14; lathe([(23, -40), (29, -30), (34, -10), (34.6, 2), (32, 22), (24, 40)], WOOD('#c07a40'))
    for i in range(n): a = i * 2 * PI / n; tube([(math.cos(a) * r, math.sin(a) * r, z) for r, z in ((23.6, -39), (29.6, -30), (34.8, -10), (35.2, 2), (32.6, 22), (24.6, 39))], .7, mat('#7a4522', .9))
    fe = mat('#aab4c8', .3, metal=.65)
    for z, r in ((25, 32), (-23, 32.4)): lathe([(r, -4), (r + 1.9, -3.4), (r + 1.9, 3.4), (r - 1, 4)], fe, z=z, curve=False)
    lathe([(24, 38), (25.6, 39), (25, 41), (22, 41), (21.6, 38), (0, 37.6)], WOOD('#dca060'), curve=False)


def shovel():
    def f(): tube([(0, 0, 34), (0, 0, -10)], 4.2, WOOD('#d8a060')); tube([(-13, 0, 46), (13, 0, 46)], 4.4, mat('#e04a40', .35, coat=.6)); tube([(-11, 0, 45), (0, 0, 33), (11, 0, 45)], 2.8, mat('#aab4c8', .3, metal=.6)); flat([(-18, -4), (-19, -20), (-15, -34), (0, -48), (15, -34), (19, -20), (18, -4), (8, -2), (-8, -2)], 5, mat('#c2ccdc', .25, metal=.55, coat=.4), bevel=2, y=-1); tube([(0, -5, -5), (0, -5, -24)], [3.4, 1], mat('#d7dfea', .25, metal=.5))
    B.group(f, rot=(0, .42, 0))


def helmet():
    c = mat('#ffc22e', .3, coat=.8); lathe([(39, -21), (39, -8), (33, 12), (20, 26), (0, 31)], c); o = lathe([(38, -24), (47, -25), (47.4, -22), (39, -18)], c); o.scale = (1, 1.12, 1); tube([(0, 30, 14), (0, 8, 32), (0, -22, 26), (0, -38, -6)], [3, 5, 5.4, 4], mat('#ffd970', .3, coat=.8))
    cyl(0, -36, -4, 13, 10, mat('#8d97aa', .3, metal=.6), rot=UP, bevel=2); ball(0, -40, -4, 10, mat('#fff3b0', .2, glow=1.2, coat=1), 1, .5, 1)


def boot():
    c = WOOD('#a5622f'); blob([(-6, 0, 34, 13), (-6, 0, 20, 13), (-6, 0, 6, 13), (-6, 0, -8, 14), (4, 0, -14, 13), (17, 0, -17, 12), (27, 0, -19, 11)], c, res=1.4); box(9, 0, -31, 64, 26, 8, mat('#5a3420', .8), 3.6); lathe([(13, 36), (16, 38), (16, 44), (13, 45), (10, 40)], WOOD('#d09a60'), -6, 0, 0)
    for z in (22, 10, -2): tube([(-1, -12.5, z), (9, -11, z + 3)], 1.5, mat('#ffe9c0', .7))
    B.star(0, 0, 0, .1, c)


def mole():
    f = mat('#6d5a6c', .9, bump=.6, bump_size=20); blob([(0, 0, -12, 27), (0, -4, 4, 22), (0, 4, -24, 26)], f, res=1.8); ball(0, -20, -16, 17, mat('#a08a98', .9, bump=.5, bump_size=20), 1, .7, .95); ball(0, -26, -6, 8, mat('#ff9aa4', .3, coat=.8), 1.15, .9, .8)
    for s in (-1, 1): tube([(s * 11 - 5, -22, 2), (s * 11, -23, -2), (s * 11 + 5, -22, 2)], 1.3, mat('#1c1016', .5)); ball(s * 25, -16, -24, 9, mat('#f4b8b0', .6), 1, .7, .8)


def sandwich():
    b = mat('#e9b76e', .7, bump=.3, second='#dda55c'); w = mat('#fbe9c4', .9, bump=.5, bump_size=14)
    def tri(z, h, m, k=1.): return flat([(-42 * k, -22 * k), (42 * k, -22 * k), (0, 30 * k)], h, m, y=0, bevel=min(3, h / 2.2))
    for z, h, m, k in ((-22, 11, w, 1), (-12, 4, mat('#7cc450', .5, coat=.3), 1.06), (-7, 6, mat('#f0604e', .35, coat=.6), .98), (-1, 4, mat('#ffd24a', .4, coat=.4), 1.04), (7, 11, w, 1), (13.4, 3, b, 1.01), (-28.4, 3, b, 1.01)): o = flat([(-42 * k, -20 * k), (42 * k, -20 * k), (8, 34 * k), (-8, 34 * k)], h, m, bevel=min(2.4, h / 2.2)); o.rotation_euler = (0, 0, 0); o.location = (0, 0, z)


def gem(out, col, depth=15, table=.56, mid=.84, glow=.18):
    """A cut stone seen from above its flat top: out = the outline."""
    n = len(out); m = mat(col, .07, coat=1, glow=glow); A = [(x, 0, z) for x, z in out]; C = [(x * table, -depth, z * table) for x, z in out]; M = [((out[i][0] + out[(i + 1) % n][0]) / 2 * mid, -depth * .6, (out[i][1] + out[(i + 1) % n][1]) / 2 * mid) for i in range(n)]; D = [(0, 14, 0)]
    vs = A + M + C + D; fs = [tuple(range(2 * n, 3 * n))]
    for i in range(n): j = (i + 1) % n; fs += [(i, j, n + i), (n + i, j, 2 * n + j), (n + i, 2 * n + j, 2 * n + i), (n + i, 2 * n + i, i), (j, i, 3 * n)]
    o = poly3(vs, fs, m, .7, seg=2, angle=3); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False)
    flat([(-13, 2), (-5, 12), (-2, 12), (-11, 0)], .4, mat('#ffffff', .4, glow=.8, alpha=.85), y=-depth - .6, bevel=.1, x=-6, z=2); return o
rg = lambda n, r, t=0., sz=1.: [(math.cos(t + i * 2 * PI / n) * r, math.sin(t + i * 2 * PI / n) * r * sz) for i in range(n)]
def ruby(): gem(rg(10, 44, .31), '#f02c4e')
def emerald(): gem([(-22, 41), (22, 41), (37, 26), (37, -26), (22, -41), (-22, -41), (-37, -26), (-37, 26)], '#1fbf72', table=.6, mid=.86)
def sapphire(): gem([(0, 47), (17, 20), (31, -2), (30, -22), (15, -38), (-15, -38), (-30, -22), (-31, -2), (-17, 20)], '#2f74f4', table=.5)
def diamond():
    """The stone from the side, as everybody knows it."""
    m = mat('#a8e4fa', .05, coat=1, glow=.22); n = 10; P = [(0, -42), (44, 12), (27, 32), (0, 32)]; lathe(P, m, rot=(.24, 0, .3), n=n, smooth=False, curve=False)
    for x, z, r in ((-16, 15, 6), (6, 2, 4)): B.star(x, -44, z, r, mat('#ffffff', .4, glow=1), depth=1, dip=.28, n=4, bevel=.2)
def small0(): gem(rg(6, 42, PI / 2), '#ffae2a')
def small1(): gem(rg(6, 42, 0), '#b86af6')
def small2(): gem(rg(8, 41, .39), '#ff6fae')


def tub():
    """The truck of the game: its foot (the wheels) at (0, 0), its edge at y = -36."""
    fe = mat('#aab4c8', .35, metal=.6)
    for i in range(2): a, b = 41 - i * 5, 36 - i * 5; flat([(-a, 0), (a, 0), (b, -14), (-b, -14)], 34, WOOD(['#cf7b42', '#c06c36'][i]), bevel=2, z=35 - i * 14)
    box(0, 0, 35.4, 90, 42, 7, fe, 2.2)
    for x in (-22, 0, 22): box(x, -18.4, 21, 5, 2.4, 25, fe, 1)


def tub_wheel(): fe = mat('#b4bdcf', .35, metal=.6); cyl(0, 0, 0, 9, 6, fe, rot=UP); cyl(0, -3, 0, 6.4, 2, mat('#7a8498', .4, metal=.5), rot=UP, bevel=.6); [box(0, -4.4, 0, 12, 1.6, 2, fe, .6, rot=(0, k * PI / 2, 0)) for k in (0, 1)]; ball(0, -5, 0, 2.2, fe)


VIO = '#9a68c4'
def bat_face(z, awake, y=-9):
    k = mat('#2a1620', .3, coat=.6)
    for s in (-1, 1):
        if awake: ball(s * 4.6, y, z, 3.5, mat('#ffffff', .3, coat=.6), 1, .6, 1.1); ball(s * 4.6, y - 1.8, z, 2, k, 1, .6, 1.1)
    return k
def bat_hang(awake=False):
    """Button hangs on the ceiling, head down: the claws at y = -9, the head at 23. The wings are drawn apart."""
    f = mat(VIO, .85, bump=.4, bump_size=24); h = mat(lighter(VIO, .16), .85, bump=.4, bump_size=24)
    for s in (-1, 1): tube([(s * 4, 0, 0), (s * 4, 0, 9)], 1.2, mat('#5a3a70', .6)); lathe([(4.4, 0), (3.4, 6), (0, 13)], h, s * 6.4, 1, -28, rot=(PI, s * .3, 0)); ball(s * 6.8, -2.4, -32, 2.6, mat('#f4a8c0', .6), 1, .5, 1.6)
    ball(0, 0, -8, 9.4, f, 1, .9, 1.25); ball(0, -5, -7, 6, mat('#d8b4ec', .9), 1, .7, 1.2); ball(0, -1, -23, 11, h, 1, .9, .9); k = bat_face(-22, awake, -10)
    if not awake: [tube([(s * 4.6 - 2.6, -10.4, -22), (s * 4.6, -11, -19.4), (s * 4.6 + 2.6, -10.4, -22)], .9, k) for s in (-1, 1)]
    tube([(-3, -10.6, -17.4), (0, -11, -14 if awake else -15.6), (3, -10.6, -17.4)], .8, k)
def bat_wing(): w = mat('#8450ae', .8); flat([(0, 9), (13, 8), (18, -2), (14, -17), (10, -9), (5, -13), (0, -12)], 2.4, w, bevel=1, curve=False); tube([(0, -1.6, 8), (13, -1.6, 8), (17, -1.6, -3)], .9, mat('#6d3f94', .7))
def bat_fly(): h = mat(lighter(VIO, .16), .85, bump=.4, bump_size=24); ball(0, 0, -2, 11.4, h, 1, .9, 1.04); ball(0, -5, -6, 6.6, mat('#dcbcf0', .9), 1, .7, .9); k = bat_face(0, True, -9.4); tube([(-3.4, -10.4, -6), (0, -11, -9), (3.4, -10.4, -6)], .8, k); [(lathe([(4.6, 0), (3.6, 6), (0, 13)], h, s * 6, 0, 6, rot=(0, s * .3, 0)), ball(s * 7, -3.4, 10, 2.4, mat('#f4a8c0', .6), 1, .5, 1.6)) for s in (-1, 1)]
def bat_span(): w = mat('#8450ae', .8); flat([(0, 5), (10, 14), (20, 15), (33, 8), (28, 2), (27, -7), (20, -2), (15, -9), (9, -3), (0, -9)], 2.4, w, bevel=1); [tube([(0, -1.6, 3), (17, -1.6, 12), (x, -1.6, z)], [1.2, 1, .6], mat('#6d3f94', .7)) for x, z in ((30, 7), (26, -5), (15, -7))]


def jack_box():
    c = mat('#9a5ad0', .4, coat=.5); box(0, 0, -25, 68, 44, 38, c, 4)
    for x in (-31, 31): box(x, -19, -25, 6, 6, 39, GOLD(), 1.6)
    box(0, -22, -7.6, 70, 4, 4, GOLD(), 1.2); B.star(0, -23, -26, 13, mat('#ffd34a', .35, coat=.6), depth=4, bevel=1.4); B.group(lambda: box(-10, 0, 22, 4, 44, 42, c, 1.6), x=-26, z=-8, rot=(0, -.5, 0))
def jack_head():
    """What jumps out: its spring starts at (0, 0) and goes up 40; the head at 52."""
    n = 60; tube([(math.cos(i * .72) * 9, math.sin(i * .72) * 9, i * 38 / n) for i in range(n + 1)], 1.5, mat('#dfe6f2', .25, metal=.6)); ball(0, 0, 52, 19, mat('#ffd34a', .5, coat=.4)); lathe([(17, 0), (18, 2), (9, 18), (0, 34)], mat('#e8485a', .5, coat=.3), 0, 0, 62); ball(0, 0, 96, 6, mat('#ffffff', .7)); ring(0, 0, 63, 16.4, 3, mat('#ffffff', .8))
    for s in (-1, 1): ball(s * 7, -17, 56, 3.2, mat('#2a1620', .3, coat=.8), 1, .6, 1.3)
    ball(0, -19, 50, 4, mat('#e8485a', .3, coat=.8)); tube([(-9, -16, 46), (0, -17.6, 38.6), (9, -16, 46)], 1.5, mat('#4a1a20', .6))


def lift():
    for i in range(5): box(-21 + i * 10.4, 0, -4, 9.8, 22, 7, WOOD(['#c98a4c', '#d79a5c'][i % 2]), 1.6)
def pulley(): fe = mat('#b4bdcf', .3, metal=.65); ring(0, 0, 0, 9.4, 2.4, fe, rot=UP); cyl(0, 0, 0, 3.4, 6, mat('#e0a94a', .3, metal=.6), rot=UP); [box(0, 0, 0, 16, 2.4, 2.4, fe, .8, rot=(0, k * PI / 3, 0)) for k in range(3)]


DR = 118; DH = DR * 1.15
def arch_pts(r, h=DH, n=24): return [(-r, 0)] + [(-math.cos(PI * k / n) * r, h + math.sin(PI * k / n) * r) for k in range(n + 1)] + [(r, 0)]
def door_frame():
    """The stone frame of the crystal door, foot at (0, 0), its middle line at the radius 129.8: the ten lamps lie on it."""
    m = 13
    for s in (-1, 1):
        for k in range(4): box(s * 130, 0, (k + .5) * DH / 4, 33, 36, DH / 4 - .8, STONE(['#a79ed0', '#9990c4'][k % 2]), 4)
        box(s * 130, -3, 5, 42, 44, 12, STONE('#b8b0de'), 3)
    for k in range(m):
        a0, a1 = PI * k / m + .004, PI * (k + 1) / m - .004; P = [(-math.cos(a0) * 114, math.sin(a0) * 114), (-math.cos(a0) * 146, math.sin(a0) * 146), (-math.cos((a0 + a1) / 2) * 147, math.sin((a0 + a1) / 2) * 147), (-math.cos(a1) * 146, math.sin(a1) * 146), (-math.cos(a1) * 114, math.sin(a1) * 114)]; flat(P, 36, STONE(['#a79ed0', '#9990c4'][k % 2]), bevel=3.4, z=DH)
def door_leaf():
    """The left leaf, made of big crystals: from its hinge at x = 0 to x = 113; the arch is cut round the middle of the door (x = 113)."""
    R = DR * .96; n = 14; out = [(0, 0)] + [(R - math.cos(PI / 2 * k / n) * R, DH + math.sin(PI / 2 * k / n) * R) for k in range(n + 1)] + [(R, 0)]; flat(out, 12, mat('#3f7fd8', .15, coat=1), y=6, bevel=2, holes=[])
    T = DH + R; cut = lambda x, z: z < DH - 6 or (x - R) ** 2 + (z - DH) ** 2 < (R - 9) ** 2; cols = ['#79b8f8', '#5a9aee', '#9ad2ff', '#4f8ae4', '#6aaaf4']; G = [(x, z) for z in range(0, 9) for x in range(0, 5)]
    pts = {(i, j): (R * i / 4 + (rnd(i * 7 + j) - .5) * 15 * (0 < i < 4), T * j / 8 + (rnd(i * 3 + j * 5) - .5) * 15 * (0 < j)) for i in range(5) for j in range(9)}
    def clip(p):
        x, z = p; x = min(max(x, 4), R - 2.4); z = max(z, 4)
        if z > DH: d = math.hypot(x - R, z - DH); k = min(1, (R - 6) / max(d, .01)); x, z = R + (x - R) * k, DH + (z - DH) * k
        return min(x, R - 2.4), z
    for j in range(8):
        for i in range(4):
            q = [pts[i, j], pts[i + 1, j], pts[i + 1, j + 1], pts[i, j + 1]]
            for k, t in enumerate(((q[0], q[1], q[2]), (q[0], q[2], q[3])) if (i + j) % 2 else ((q[0], q[1], q[3]), (q[1], q[2], q[3]))):
                t = [clip(p) for p in t]; ar = abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1])) / 2
                if ar < 40: continue
                c = (sum(p[0] for p in t) / 3, sum(p[1] for p in t) / 3); u = i * 5 + j * 11 + k; vs = [(x, 0, z) for x, z in t] + [(c[0] + (rnd(u) - .5) * 9, -7 - 7 * rnd(u + 3), c[1] + (rnd(u + 9) - .5) * 9)]; poly3(vs, [(0, 1, 3), (1, 2, 3), (2, 0, 3)], mat(cols[u % 5], .1, coat=1, glow=.12), .5, seg=2)
def bulb(on): cyl(0, 2, 0, 11, 8, mat('#e0a94a', .3, metal=.65), rot=UP, bevel=2); ball(0, -3, 0, 9, mat('#ffe27a', .2, glow=1., coat=1) if on else mat('#6a62a0', .2, coat=1), 1, .8, 1)


# ---------------------------------------------------------------- the Word Chest: its foot at (0, 0), 180 wide
def ch_body():
    for i in range(3): box(0, 0, 11 + i * 22, 176, 84, 21.4, WOOD(['#a9632e', '#b57038', '#a9632e'][i]), 4)
    g = GOLD()
    for x in (-60, 60):
        box(x, -42, 33, 18, 7, 68, g, 2.2)
        for z in (12, 33, 54): ball(x, -46, z, 3, mat('#c98f24', .3, metal=.6))
    for s in (-1, 1):
        for z in (8, 57): box(s * 84, -38, z, 16, 14, 17, g, 3)
        ring(s * 90, -14, 38, 8.6, 2, mat('#d8c49a', .3, metal=.6), rot=(0, PI / 2, .5))
    box(0, -4, 65, 182, 90, 6, g, 2.4)
def ch_lid():
    """The lid, its lower edge at y = 0."""
    n = 8; W = WOOD
    def dome(x0, x1, r, m, lo=0, hi=n):
        for k in range(lo, hi): a = PI * (k + .5) / n; o = box((x0 + x1) / 2, -math.cos(a) * r, 8 + math.sin(a) * r * .98, x1 - x0, 5, r * PI / n * 1.03, m[k % len(m)], 1.6, rot=(PI / 2 - a, 0, 0))
    dome(-88, 88, 41, [W('#b86e36'), W('#a9632e'), W('#c27a40')]); g = GOLD()
    for x in (-60, 60): dome(x - 9, x + 9, 43.4, [g])
    dome(-91, -80, 42.6, [g]); dome(80, 91, 42.6, [g])
    for s in (-1, 1): flat([(-40, 0)] + [(-math.cos(PI * k / 12) * 40, 8 + math.sin(PI * k / 12) * 39) for k in range(13)] + [(40, 0)], 4, W('#a9632e')).rotation_euler = (PI / 2, 0, PI / 2); bpy.context.scene.objects[-1].location = (s * 84, 0, 0)
    box(0, -1, 4.4, 184, 90, 12, g, 3); box(0, 0, 10, 172, 78, 8, W('#8e5226'), 1)
def ch_inside():
    """The open chest behind its front: the lining of the lid and the gold. Middle of the edge of the chest at (0, 0)."""
    flat([(-84, -2), (-84, 20)] + [(-math.cos(PI * k / 14) * 84, 20 + math.sin(PI * k / 14) * 30) for k in range(1, 14)] + [(84, 20), (84, -2)], 6, mat('#7a3f22', .85, bump=.2), y=36, bevel=2)
    g = [mat('#ffc93e', .25, metal=.5, coat=.5), mat('#ffe07a', .25, metal=.4, coat=.5)]; ball(0, 6, -4, 1, g[0], 78, 30, 24)
    for i in range(110): a, r = rnd(i) * 6.28, math.sqrt(rnd(i + 160)); z = -3 + 23 * math.sqrt(max(0, 1 - r * r)); cyl(math.cos(a) * r * 76, 6 + math.sin(a) * r * 29, z, 7.6, 2.6, g[i % 2], bevel=.7, rot=((rnd(i + 3) - .5) * 1.1, (rnd(i + 5) - .5) * 1.1, 0), n=24)
    for x, z, r, col in ((-44, 17, 10, '#ff3f5f'), (26, 22, 11, '#2fb8f0'), (-8, 25, 8, '#2fc87a'), (56, 13, 8, '#b86af6')): lathe([(0, -r), (r, r * .2), (r * .55, r * .7), (0, r * .72)], mat(col, .07, coat=1, glow=.22), x, -14, z, rot=(.3, (rnd(int(x)) - .5) * .8, 0), n=8, smooth=False, curve=False)
def ch_lock(ok=False):
    cu = mat('#cfd6e0', .25, metal=.7); s = 12 if ok else 0
    if ok: tube([(3, 0, 18), (3, 0, 27), (14, 0, 33), (23, 0, 24), (22, 0, 14)], 3, cu)
    else: tube([(-11, 0, 4), (-11, 0, 12), (0, 0, 21), (11, 0, 12), (11, 0, 4)], 3, cu)
    box(0, 0, -6, 38, 15, 33, mat('#7fd86a', .35, coat=.6) if ok else GOLD(), 6); box(0, -7.4, 5, 28, 2, 4, mat('#ffffff', .5, alpha=.55), 1); ball(0, -7.6, -4, 5, mat('#4a2a16', .8), 1, .4, 1); flat([(-2.6, -5), (2.6, -5), (4, -15), (-4, -15)], 3, mat('#4a2a16', .8), y=-7.4, bevel=.6)


def tablet(whole=True):
    """One of the two stone tablets of level 4: 104 x 80, its middle at (0, 0). Whole: it shines like gold; broken: two halves that lean away from each other."""
    m = mat('#ecc65c', .4, metal=.25, coat=.4, bump=.25, bump_size=3) if whole else mat('#b9b196', .88, bump=.5, bump_size=3, second='#a39a80'); low = mat('#c8942c', .5, metal=.2) if whole else mat('#827a62', .95); L = [(-52, -34), (-46, -40), (46, -40), (52, -34), (52, 30), (42, 40), (-42, 40), (-52, 30)]
    crack = [(2, 40), (10, 20), (-8, 2), (4, -18), (-10, -40)]
    def lines(side=0):
        for i, w in enumerate((62, 74, 50)):
            a, b = (-38, -38 + w) if side <= 0 else (6, -38 + w); b = min(b, -8) if side < 0 else b
            if b - a > 6: box((a + b) / 2, -9.6, 20 - i * 20, b - a, 3, 9, low, 1.4)
    if whole:
        flat(L, 18, m, bevel=3); lines()
        flat([(-46, -33), (46, -33), (46, 33), (-46, 33)], 3, mat('#ffe08a', .4, coat=.4), y=-8.6, bevel=1, holes=[[(-42, -29), (42, -29), (42, 29), (-42, 29)]]); return
    def half(s):
        flat([p for p in L if p[0] * s > 0 and p[1] > 0][:: 1 if s > 0 else 1] and ([(-10 + 0, -40), (4, -18), (-8, 2), (10, 20), (2, 40)] + ([(-42, 40), (-52, 30), (-52, -34), (-46, -40)] if s < 0 else [(42, 40), (52, 30), (52, -34), (46, -40)])), 18, m, bevel=2.2); lines(s)
    B.group(lambda: half(-1), x=-3, rot=(0, -.05, 0)); B.group(lambda: half(1), x=4, z=-1, rot=(0, .07, 0))
    B.rough(B.ball(0, -12, -42, 5, m), 1.4, .1, 3, 1); B.rough(B.ball(13, -10, -43, 3.6, m), 1, .1, 5, 1)


bx = lambda x0, y0, x1, y1: (x0, -y1, x1, -y0)      # a box in the numbers of the drawing: left, top, right, bottom
ALL = {
    'ru_chest': (chest, bx(-48, -66, 48, 8), 12), 'ru_chest~open': (chest_open, bx(-48, -76, 48, 8), 16), 'ru_lock': (lock, bx(-14, -20, 14, 14), 4), 'ru_lock~bad': (lock_bad, bx(-18, -20, 20, 16), 4), 'ru_urn': (urn, bx(-46, -78, 46, 8), 8), 'ru_urn~plate': (lambda: urn(True), bx(-46, -78, 46, 8), 8), 'ru_urn~lid': (urn_lid, bx(-22, -24, 22, 6), 8),
    'ru_lever~base': (lever_base, bx(-38, -32, 38, 8), 12), 'ru_lever~arm': (lever_arm, bx(-18, -70, 18, 8), 6), 'ru_wheel~foot': (wheel_foot, bx(-24, -50, 24, 8), 10), 'ru_wheel': (wheel, bx(-46, -46, 46, 46), 5), 'ru_torch': (torch, bx(-24, -68, 24, 8), 12), 'ru_foot': (foot, bx(-46, -22, 46, 8), 14),
    **{'ru_pebble~' + m: ((lambda m=m: pebble(m)), bx(-78, -122, 78, 10), 5) for m in ('wait', 'blink', 'glad', 'sad', 'sleep', 'yum', 'boo')},
    'ru_slab': (slab, bx(-280, -78, 280, 80), 6), 'ru_slab~lit': (lambda: slab(True), bx(-280, -78, 280, 80), 6), **{f'ru_stone{i}': ((lambda w=w: word_stone(w)), bx(-w / 2 - 6, -30, w / 2 + 6, 30), 6) for i, w in enumerate(SW)},
    'ru_tablet': (tablet, bx(-60, -48, 60, 50), 6), 'ru_tablet~broken': (lambda: tablet(False), bx(-64, -50, 66, 54), 6),
    'ru_door': (side_door, bx(-92, -200, 92, 12), 4), 'ru_gate': (gate, bx(-176, -114, 176, 114), 3), 'ru_hull': (hull, bx(-60, -34, 60, 10), 6), 'ru_mast': (mast, bx(-20, -88, 42, -16), 4), 'ru_basket': (big_basket, bx(-62, -30, 62, 24), 6), 'ru_tower~tall': (lambda: tower(66), bx(-26, -92, 26, 8), 8), 'ru_tower~low': (lambda: tower(26), bx(-26, -52, 26, 8), 8), 'ru_pond': (pond, bx(-58, -26, 58, 26), 20), 'ru_crown': (crown, bx(-22, -30, 22, 8), 12), 'ru_i_drum': (i_drum, bx(-30, -32, 30, 26), 16), 'ru_i_guitar': (lambda: i_string(False), bx(-28, -44, 40, 32), 0), 'ru_i_violin': (lambda: i_string(True), bx(-32, -44, 40, 32), 0), 'ru_i_piano': (i_piano, bx(-34, -30, 34, 30), 14), 'ru_i_trumpet': (i_trumpet, bx(-34, -26, 34, 24), 4), 'ru_i_bell': (i_bell, bx(-28, -36, 28, 28), 6),
    **{f'mi_rock{i}': ((lambda i=i: rock(i)), bx(-43, -43, 43, 43), 6) for i in range(SHAPES)}, 'mi_hole': (hole, bx(-43, -43, 43, 43), 6), 'mi_nook': (lambda: hole(True), bx(-43, -43, 43, 43), 6),
    'mi_ladder': (ladder, bx(-34, -52, 34, 50), 6), 'mi_cart': (mine_cart, bx(-54, -42, 54, 50), 10), 'mi_bucket': (bucket, bx(-44, -56, 44, 50), 12), 'mi_drum': (drum, bx(-50, -62, 50, 50), 14), 'mi_barrel': (barrel, bx(-44, -56, 44, 52), 12), 'mi_shovel': (shovel, bx(-46, -56, 46, 58), 6), 'mi_helmet': (helmet, bx(-56, -44, 56, 44), 10),
    'mi_boot': (boot, bx(-40, -54, 50, 44), 10), 'mi_mole': (mole, bx(-46, -36, 46, 50), 8), 'mi_sandwich': (sandwich, bx(-54, -50, 54, 50), 22), **{'mi_' + f.__name__: (f, bx(-52, -54, 52, 50), 0) for f in (ruby, emerald, sapphire, diamond, small0, small1, small2)},
    'mi_tub': (tub, bx(-52, -52, 52, 2), 9), 'mi_wheel': (tub_wheel, bx(-13, -13, 13, 13), 0), 'mi_bat~sleep': (bat_hang, bx(-16, -14, 16, 46), 3), 'mi_bat~awake': (lambda: bat_hang(True), bx(-16, -14, 16, 46), 3), 'mi_bat~wing': (bat_wing, bx(-4, -14, 24, 22), 3), 'mi_fly': (bat_fly, bx(-18, -26, 18, 18), 3), 'mi_fly~wing': (bat_span, bx(-6, -20, 40, 14), 3),
    'mi_jack~box': (jack_box, bx(-66, -56, 44, 52), 10), 'mi_jack': (jack_head, bx(-26, -110, 26, 8), 6), 'mi_lift': (lift, bx(-32, -6, 32, 14), 12), 'mi_pulley': (pulley, bx(-15, -15, 15, 15), 0), 'mi_door': (door_frame, bx(-162, -296, 162, 14), 3), 'mi_door~leaf': (door_leaf, bx(-6, -260, 122, 8), 2), 'mi_bulb': (lambda: bulb(False), bx(-15, -15, 15, 15), 0), 'mi_bulb~on': (lambda: bulb(True), bx(-15, -15, 15, 15), 0),
    'ch_body': (ch_body, bx(-108, -82, 108, 14), 8), 'ch_lid': (ch_lid, bx(-108, -68, 108, 14), 8), 'ch_inside': (ch_inside, bx(-98, -64, 98, 14), 10), 'ch_lock': (ch_lock, bx(-30, -32, 30, 32), 4), 'ch_lock~open': (lambda: ch_lock(True), bx(-30, -42, 36, 32), 4),
}
BIG = {'ru_slab': 2, 'ru_slab~lit': 2, 'ru_gate': 2, 'ru_door': 2.2, 'mi_door': 2, 'mi_door~leaf': 2, 'mi_bat~sleep': 3.4, 'mi_bat~awake': 3.4, 'mi_bat~wing': 3.4, 'mi_fly': 3.4, 'mi_fly~wing': 3.4, 'mi_wheel': 3, 'mi_pulley': 3}
SHINY = ('ru_crown', 'ru_chest', 'ru_chest~open', 'ru_urn', 'ru_urn~plate', 'ru_urn~lid', 'ru_lever~arm', 'ru_wheel')
if __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2].split(',') if len(sys.argv) > 2 else list(ALL); names = [n for q in names for n in (ALL if q == '*' else [k for k in ALL if k.startswith(q[:-1])] if q.endswith('*') else [q])]; seen = {}
    for n in names:
        f, b, p = ALL[n]; d = os.path.join(out, n[:2]); k = float(os.environ.get('PX', '0')) or BIG.get(n, 2.6); B.render(n, f, d, box=b, px=k, pitch=p, outline=.7); seen.setdefault(d, []).append(n)
        if n in SHINY: grade(d, n, .5, .8)
        elif n.startswith('ru_stone'): grade(d, n, .86)
        elif n.startswith('mi_rock'): grade(d, n, .42)
        elif n == 'mi_hole': grade(d, n, .55)
        print(n, flush=True)
    if os.environ.get('LOOK'):
        for d, ns in seen.items(): B.look(d, ns, os.path.join(out, os.environ['LOOK'] + d[-2:] + '.jpg'), cols=8, cell=200)
