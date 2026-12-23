"""Backgrounds of Rune Decoder (ruined halls), Gem Mine (caves) and the Word Chest (treasure cave). Preview: SAMPLES=10 PX=1 OUT=<folder> tools/boards/blend.sh tools/boards/scenes_ruins.py rune_teal,…

The numbers below are those of the boards (y goes down, 0..560), so most helpers take board positions: Z(py, y) is the height of a point that is seen at the board line py
when it stands y away; FOOT(py) is how far away a thing stands whose foot is seen at py."""
import os, sys, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, b3d as B, scene as S
from mathutils import Vector, noise
from b3d import mat, darker, lighter, mix
H = 560
sn = lambda: math.sin(math.radians(S.T['pitch']))
cs = lambda: math.cos(math.radians(S.T['pitch']))
Z = lambda py, y: ((H - py) - y * sn()) / cs()
FOOT = lambda py: S.y_of(H - py)
rnd = lambda i: (lambda v: v - math.floor(v))(math.sin(i * 127.1 + 11.7) * 43758.5453)


def own():
    """Balls of different colours must not melt together (Blender joins all metaballs whose names begin the same): every lump gets a name of its own."""
    make = B.blob
    def blob(*a, **k): o = make(*a, **k); own.n += 1; o.name = 'lump%dq' % own.n; o.data.name = 'lump%dq' % own.n; return o
    B.blob = blob
own.n = 0; own()


# ---------------------------------------------------------------- light
def lamp(x, py, y, col='#ffc070', power=1., r=6):
    """A warm small light at the board place (x, py), y away from the front."""
    l = bpy.data.lights.new('p', 'POINT'); l.energy = power * 60000; l.color = B.lin(col)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); o.location = (x, y, Z(py, y)); bpy.context.scene.collection.objects.link(o); return o


def beam_of_light(x0, x1, py0, x2, x3, py1, y, col='#fff3c8', a=.1):
    """A shaft of light with soft edges, seen through: thin sheets, each a little narrower."""
    n = 8; m = mat(col, 1, glow=1., alpha=a / n)
    for i in range(n):
        q = .5 * i / n; me = bpy.data.meshes.new('s'); me.from_pydata([(x0 + (x1 - x0) * q, y - i, Z(py0, y)), (x1 - (x1 - x0) * q, y - i, Z(py0, y)), (x3 - (x3 - x2) * q, y - i, Z(py1, y)), (x2 + (x3 - x2) * q, y - i, Z(py1, y))], [], [(0, 1, 2, 3)]); o = B._add(me, m, False); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False


# ---------------------------------------------------------------- stone
def stone(col, dirt=.1): return mat(col, .88, bump=.4, bump_size=3, second=darker(col, dirt))


def block(x0, x1, py0, py1, y, d, m, r=2.5, turn=0.):
    """A hewn stone whose front is seen from (x0, py0) to (x1, py1); its front stands at y."""
    a, b = Z(py0, y), Z(py1, y); return B.box((x0 + x1) / 2, y + d / 2, (a + b) / 2, x1 - x0, d, a - b, m, r, rot=(0, turn, 0))


def courses(x0, x1, py0, py1, y, tones, w=74, h=34, d=26, seed=0, skip=None, free=None, cut=None):
    """A wall of hewn stones; skip(x, py): no stone there. cut(py): the opening (x0, x1) at that line, or None. free (x0, py0, x1, py1): an opening, the stones round it are cut to fit."""
    j, py = 0, py0
    while py < py1 - 1:
        x = x0 - (j % 2) * w * .5 - rnd(seed + j) * 12; i = 0
        while x < x1:
            q = w * (.8 + rnd(seed + j * 17 + i * 3) * .5); a, b = max(x0 - 30, x), min(x1 + 30, x + q); k = rnd(seed + j * 31 + i)
            if b - a > 8 and not (skip and skip((a + b) / 2, py + h / 2)):
                c, e = py, min(py1, py + h); parts = [(a, b, c, e)]
                if free and a < free[2] and b > free[0] and c < free[3] and e > free[1]: f0, g0, f1, g1 = free; parts = [(a, b, c, min(e, g0)), (a, min(b, f0), max(c, g0), min(e, g1)), (max(a, f1), b, max(c, g0), min(e, g1)), (a, b, max(c, g1), e)]
                o = cut((c + e) / 2) if cut else None
                if o: parts = [(a, min(b, o[0]), c, e), (max(a, o[1]), b, c, e)]
                for a1, b1, c1, e1 in parts:
                    if b1 - a1 > 5 and e1 - c1 > 5: block(a1 + .7, b1 - .7, c1 + .7, e1 - .7, y - 3 * k, d, stone(tones[int(k * 4.99) % len(tones)]), 3, 0 if free else (rnd(seed + i * 7 + j) - .5) * .012)
            x += q; i += 1
        py += h; j += 1


def flags(py0, tones, py1=620, w=128, rows=9, seed=0, x0=-30, x1=590, gap='#2b2a2a'):
    """A floor of flat stones from the wall (py0) to the front."""
    a, b = FOOT(py1), FOOT(py0); B.box(280, (a + b) / 2, -7.4, 1400, b - a + 80, 10, mat(mix(gap, tones[0], .35), .95, bump=.4, bump_size=6), 0); d = (b - a) / rows
    for j in range(rows):
        x = x0 - rnd(seed + j) * 50; i = 0
        while x < x1:
            q = w * (.6 + rnd(seed + j * 13 + i * 5) * .9); k = rnd(seed + j * 29 + i); B.box(x + q / 2 + 0, a + d * (j + .5), -6 + k * 1.4, q - 2.6, d - 7, 12, stone(tones[int(k * 4.99) % len(tones)], .05), 2.6, rot=(0, 0, (rnd(seed + i * 3 + j) - .5) * .05)); x += q; i += 1


def moss(x, py, y, w=20, col='#6aa84e', seed=0, h=1.):
    B.blob([(x + (rnd(seed + i) - .5) * w, y - rnd(seed + i + 9) * 4, Z(py, y) + (rnd(seed + i + 4) - .4) * w * .12 * h, w * (.13 + .1 * rnd(seed + i + 2))) for i in range(7)], mat(col, .95, bump=.8, bump_size=16, second=lighter(col, .2)), res=max(1.2, w * .06), stiff=2)


def ivy(x, py0, py1, y, seed=0, sway=6, col='#57a04c', size=1.):
    """A plant that hangs down."""
    n = max(3, int((py1 - py0) / 15)); P = [(x + math.sin(i * 1.1 + seed) * sway, y, Z(py0 + (py1 - py0) * i / n, y)) for i in range(n + 1)]; B.tube(P, 1.3, mat('#4a6b32', .8), r2=.7); L = [mat(c, .55, coat=.2) for c in (col, lighter(col, .22), darker(col, .16))]
    for i in range(int((py1 - py0) / 8)):
        t = i / ((py1 - py0) / 8); q = P[min(n, int(t * n))]; s = -1 if i % 2 else 1; k = rnd(seed + i); B.ball(q[0] + s * (4.6 + 2 * k), y - 3 - 2 * k, Z(py0 + (py1 - py0) * t, y), 5 * size, L[i % 3], 1, .3, .74, rot=(.35, s * (.5 + .4 * k), s * .3))


def fern(x, py, h=40, col='#5fa84e', y=None, n=7, seed=0):
    y = FOOT(py) if y is None else y; z = Z(py, y); L = [mat(c, .6, coat=.15) for c in (col, lighter(col, .18), darker(col, .14))]
    for i in range(n):
        a = -1.15 + 2.3 * i / (n - 1) + (rnd(seed + i) - .5) * .2; r = h * (.75 + .3 * rnd(seed + i + 3)); dx, dz = math.sin(a), math.cos(a); B.tube([(x, y, z), (x + dx * r * .45, y - 4 - i % 2 * 5, z + dz * r * .75), (x + dx * r * .95, y - 8 - i % 2 * 6, z + dz * r * .78 - abs(dx) * r * .22)], [h * .03, h * .075, h * .012], L[i % 3])


def toadstool(x, py, h=20, cap='#e2574a', y=None, glow=0.):
    y = FOOT(py) if y is None else y; z = Z(py, y); B.lathe([(h * .16, 0), (h * .12, h * .3), (h * .1, h * .62)], mat('#f6e8cf', .7), x, y, z); B.lathe([(0, h * .52), (h * .36, h * .54), (h * .42, h * .6), (h * .3, h * .85), (0, h * .98)], mat(cap, .35, coat=.5, glow=glow), x, y, z)
    for i in range(5): a = -2.6 + i * .52; B.ball(x + math.cos(a) * h * .29, y + math.sin(a) * h * .29, z + h * (.76 + .06 * (i % 2)), h * .055, mat('#fff6e4', .5))


def daisy(x, py, s=1., col='#ffffff', y=None):
    y = FOOT(py) if y is None else y; z = Z(py, y); B.tube([(x, y, z), (x + 1, y, z + 11 * s)], .8 * s, mat('#5a9a44', .7))
    for i in range(6): a = i * math.pi / 3; B.ball(x + 1 + math.cos(a) * 3.4 * s, y - 1, z + 12 * s + math.sin(a) * 3.4 * s, 2.5 * s, mat(col, .6), 1, .5, 1)
    B.ball(x + 1, y - 2, z + 12 * s, 2.1 * s, mat('#ffcf3e', .5))


def column(x, py, h, r=20, col='#a9b0a4', broken=False, y=None):
    """A round column with a foot and a head, or a broken one."""
    y = FOOT(py) if y is None else y; z = Z(py, y); h = h / cs(); m = stone(col); B.box(x, y, z + r * .22, r * 2.9, r * 2.9, r * .44, m, 3); B.cyl(x, y, z + r * .6, r * 1.22, r * .36, m, bevel=r * .15); n = max(2, round(h / (r * 1.9))); a = r * .78; b = h - (0 if broken else r * .95)
    for i in range(n): B.cyl(x + (rnd(i + x) - .5) * 1.6, y, z + a + (b - a) * (i + .5) / n, r * (1 - .05 * i / n), (b - a) / n - 1, m if i % 2 else stone(lighter(col, .07)), bevel=2.4, n=20)
    if broken: B.rough(B.box(x + r * .1, y, z + b + r * .1, r * 1.5, r * 1.4, r * .7, m, r * .2), r * .16, .06, int(x), 2)
    else: B.cyl(x, y, z + h - r * .75, r * 1.2, r * .4, m, bevel=r * .15); B.box(x, y, z + h - r * .28, r * 2.8, r * 2.8, r * .56, m, 3)


def bracket(x, py, y, metal='#d8a24a', wood='#7a4c2a', s=1.):
    """A torch on the wall without its flame (the game draws that); py: where the flame starts."""
    z = Z(py, y); B.box(x, y, z - 26 * s, 17 * s, 5, 26 * s, mat('#5a5f64', .5, metal=.5), 3); B.tube([(x, y - 2, z - 30 * s), (x, y - 13, z - 26 * s), (x, y - 13, z - 14 * s)], 2.2 * s, mat('#5a5f64', .4, metal=.7)); B.lathe([(3.4 * s, -44 * s), (5.4 * s, -10 * s), (5.6 * s, -4 * s)], mat(wood, .8, bump=.4), x, y - 13, z); B.lathe([(5.4 * s, -13 * s), (9.4 * s, -5 * s), (10.4 * s, 0), (7.6 * s, .6 * s)], mat(metal, .3, metal=.8), x, y - 13, z); B.ball(x, y - 13, z, 7 * s, mat('#ff9a3a', .8, glow=1.4), 1, 1, .5)


# ---------------------------------------------------------------- Rune Decoder: the walls of a room
NICHE = [(14 + (i % 3) * 179, 152 + i // 3 * 106, 174, 102) for i in range(6)]
TEAL = dict(wall=['#7da3a3', '#739898', '#88aeac', '#80a6a4', '#789c92'], frame='#a9c4bc', inner='#b39a6c', floor=['#b9b797', '#b1b091', '#c2c09f', '#b5b393', '#acab8d'], gap='#66684f', light='#ffd08a', sky=('#5f7f82', '#5f7f82'))
VIOLET = dict(wall=['#8b94c4', '#828bbb', '#969fd0', '#8b96be', '#7d87b4'], frame='#b3bbe2', inner='#a990b8', floor=['#a7aacb', '#9fa2c4', '#b1b4d4', '#a4a7c8', '#999cbf'], gap='#5a5d84', light='#ffcf9c', sky=('#6c749f', '#6c749f'))
SAND = dict(wall=['#d3a57c', '#c99a72', '#dcb088', '#cfa37a', '#c3946c'], frame='#ecc897', inner='#dcb98c', floor=['#d0a67c', '#c89d73', '#d9b187', '#cca278', '#c1966d'], gap='#86643f', light='#ffe0a8', sky=('#b98d6a', '#b98d6a'))


def room(P, seed=0, opening=None):
    """Floor, wall, top and what grows there. The board shows a stone table over the lines 6..144."""
    S.stage(sky=P['sky'], ground=None, sun=.8); y = FOOT(366); flags(366, P['floor'], gap=P['gap'], seed=seed); courses(-20, 580, -30, 368, y + 14, P['wall'], seed=seed, free=opening or (16, 154, 544, 360), h=40, w=90)
    for x, py in ((60, 330), (280, 300), (500, 330)): lamp(x, py, y - 210, P['light'], .9, 30)
    return y


def arch(b, d, top=30, n=9):
    """The outline of a recess, d inside of the box b, in board positions."""
    x, y, w, h = b; r = top - d * .4; q = [(x + d, y + h - 8), (x + d, y + d + r)] + [(x + d + r * 1.15 * (1 - math.cos(math.pi / 2 * k / n)), y + d + r * (1 - math.sin(math.pi / 2 * k / n))) for k in range(1, n + 1)]; return q + [(2 * x + w - a, c) for a, c in reversed(q)]


def niches(P, y):
    """Six recesses with a shelf each, a stone arch round every one and a warm light inside."""
    f = stone(P['frame'], .08); g = stone(P['inner'], .14); inside = mat(P['inner'], .95, bump=.25, bump_size=3, second=lighter(P['inner'], .12)); k = stone(darker(P['frame'], .3), .08)
    for x in (190.5, 369.5): block(x - 5, x + 5, 150, 364, y + 9, 8, k)
    for py in (256, 363): block(12, 548, py - 5, py + 5, y + 9, 8, k)
    for i, b in enumerate(NICHE):
        x, py, w, h = b; q = arch(b, 0); o = arch(b, 7.5); up = lambda ps: [(a, Z(c, y)) for a, c in ps]
        B.flat(up([(x, py + h - 8), (x, py), (x + w, py), (x + w, py + h - 8)]), 26, f, y=y + 6, bevel=2.6, holes=[up(o)]); block(x - 4, x + w + 4, py - 4, py + h + 4, y + 44, 8, inside, 0)
        for s in (-1, 1): block(x + w / 2 + s * (w / 2 - 4) - 7, x + w / 2 + s * (w / 2 - 4) + 7, py + h - 62, py + h - 54, y - 11, 18, stone(lighter(P['frame'], .12)), 1.8)
        B.box(x + w / 2, y + 12, Z(py + h - 6, y) , w + 3, 48, 9, stone(lighter(P['frame'], .16), .06), 2.2); k = 13; B.flat([(-k * .6, -6), (-k, 8), (k, 8), (k * .6, -6)], 10, stone(lighter(P['frame'], .1)), y=y - 9, bevel=1.6, x=x + w / 2, z=Z(py + 7, y)); lamp(x + w / 2, py + 34, y + 4, P['light'], 1.15, 16)


def greens(P, y, seed=0, flower='#ffd0dc', mid=True):
    for k, (x, py, w) in enumerate(((10, 150, 34), (548, 152, 34), (14, 362, 22), (548, 361, 20)) + (((192, 255, 15), (371, 254, 16), (366, 362, 20), (190, 362, 18)) if mid else ())): moss(x, py, y - 9, w, seed=seed + k * 11)
    for x, a, b in ((5, 146, 262), (14, 150, 208), (555, 146, 294), (546, 150, 226)): ivy(x, a, b, y - 14, seed=x)
    for x, py, h in ((8, 384, 36), (552, 386, 40), (188, 376, 17), (372, 377, 16)): fern(x, py, h, seed=x)
    toadstool(28, 384, 15); toadstool(39, 381, 10, '#f0a03c'); toadstool(530, 386, 14, '#f0a03c'); daisy(18, 390, .8, flower); daisy(540, 393, .9, flower); daisy(60, 379, .6, flower); daisy(502, 379, .6)


def rune_teal(): y = room(TEAL, 3); niches(TEAL, y); greens(TEAL, y)


def rune_violet():
    y = room(VIOLET, 40); niches(VIOLET, y); greens(VIOLET, y, 5, '#cfe0ff')
    for x, py, h in ((30, 372, 18), (524, 373, 20)): crystals(x, py, h, '#7fe0d8')


def rune_paint():
    """The wall with six old pictures: only their frames are made here."""
    P = SAND; y = room(P, 77); f = stone(P['frame'], .08); e = stone('#c08a54', .1)
    for i, (x, py, w, h) in enumerate(NICHE):
        up = lambda d: [(x + d, Z(py + h - d, y)), (x + d, Z(py + d, y)), (x + w - d, Z(py + d, y)), (x + w - d, Z(py + h - d, y))]
        B.flat(up(-1), 14, f, y=y + 2, bevel=2.2, holes=[up(5)]); block(x, x + w, py, py + h, y + 6, 8, mat('#efdcb2', .95, bump=.3, bump_size=4), 0)
        for a, c in ((x + 2, py + 2), (x + w - 2, py + 2), (x + 2, py + h - 2), (x + w - 2, py + h - 2)): B.cyl(a, y - 6, Z(c, y), 5, 5, e, rot=(math.pi / 2, 0, 0), bevel=1.4)
    for x in (190.5, 369.5): lamp(x, 146, y - 60, P['light'], .35, 14)
    greens(P, y, 3, '#fff0c0')
    # what the painters of long ago left behind
    for x, py, c, s in ((40, 390, '#c8683a', 1.), (57, 385, '#4f9aa0', .7), (516, 390, '#d9a23e', .9)): B.lathe([(0, 0), (6 * s, 0), (10 * s, 8 * s), (8 * s, 18 * s), (5 * s, 22 * s), (6.4 * s, 25 * s)], mat(c, .5, coat=.3), x, FOOT(py), 0)


def rune_gate():
    """The room of the door that reads signs: the opening is x 110..450, 152..366; the leaves come from b_rune."""
    P = TEAL; y = room(P, 11, (100, 154, 460, 420)); g = stone('#c3bfa2', .08); block(100, 460, 140, 380, y + 60, 8, mat('#2c3634', .95), 0)
    for s in (-1, 1):
        x = 280 + s * 187; B.box(x, y, Z(362, y), 44, 40, 12, g, 3)
        for k in range(5): block(x - 15, x + 15, 156 + k * 41, 156 + k * 41 + 40, y - 12, 34, stone(['#c3bfa2', '#b7b396', '#ccc8ac'][k % 3], .08), 3)
        B.box(x, y, Z(154, y), 42, 42, 10, g, 3); bracket(280 + s * 238, 262, y, s=1.05); lamp(280 + s * 238, 246, y - 40, '#ffb35c', .7, 10)
        ivy(280 + s * 212, 150, 236, y - 16, seed=4 + s); moss(280 + s * 187, 150, y - 18, 30, seed=20 + s)
    greens(P, y, mid=False); fern(66, 382, 26, seed=3); fern(494, 382, 26, seed=8)


def rune_hall():
    """The great hall of the ruin: for the map, the side door and the end. Quiet in the middle, the wood looks in through the broken wall."""
    S.stage(sky=('#8fd4ec', '#fff2cc', .6), ground=None, sun=.95); hall_of(TEAL)


def hall_of(P, day=False, side=False):
    # far: the wood behind the broken wall; a sheet behind the stones, so that no light comes through the joints
    y = FOOT(380); far = y + 420
    if not side:
        g = mat('#8fce6c', .95, bump=.3, bump_size=4, second='#a4da80'); a, b = y + 60, FOOT(306); B.box(280, (a + b) / 2, -10, 1700, b - a, 19.6, g, 0)
        for x, w, h, c in ((60, 420, 60, '#b9e29a'), (300, 380, 46, '#c8eaac'), (520, 420, 66, '#b4de98')): S.hill(x, H - 306, w, h, c, 300)
        for i in range(9): S.tree(-6 + i * 72 + 12 * rnd(i), H - 312 + 3 * (i % 2), 66 + 34 * rnd(i + 3), ('#93d08c', '#a2d896', '#8acb92')[i % 3], '#a37e5e', seed=i)
        for i, (x, py, h, c) in enumerate(((226, 340, 120, '#5fb452'), (338, 336, 132, '#6cbf55'), (20, 338, 150, '#6cbf55'), (546, 340, 160, '#5fb452'), (286, 326, 84, '#7ecb66'))): S.tree(x, H - py, h, c, seed=20 + i)
        for x, py, w, d in ((206, 356, 34, '#ffd0dc'), (356, 354, 38, '#ffffff'), (120, 352, 50, None), (452, 352, 50, None)): S.bush(x, H - py, w, '#62b04e', d)
        for i in range(9): daisy(232 + i * 12, 348 + (i * 7) % 5 * 4, .55, ('#ffffff', '#ffe070', '#ffd0dc')[i % 3])
        me = bpy.data.meshes.new('way'); me.from_pydata([(236, a, .5), (324, a, .5), (300, a + 90, .5), (306, a + 210, .5), (276, a + 210, .5), (268, a + 90, .5)], [], [(0, 1, 2, 5), (5, 2, 3, 4)]); B._add(me, mat('#ecd9a4', .95, bump=.3, bump_size=5), False)
    # middle: the broken wall with a great arch
    edge = lambda x: 40 + 70 * max(0, 1 - abs(x - 280) / 190) ** .7 + 22 * math.sin(x * .05) if not day else 150 + 120 * max(0, 1 - abs(x - 280) / 300)
    hole = lambda x, py: py < edge(x)
    def gap(py): k = 100 * math.sqrt(max(0, 1 - (max(0, 222 - py) / 84) ** 2)); return (280 - k, 280 + k) if k > 4 else None
    courses(-20, 580, -40 if not day else 60, 382, y + 60, P['wall'], w=62, h=30, d=34, seed=9, skip=hole, cut=gap); f = stone(P['frame'], .08)
    for k in range(11):
        a = math.pi * (k + .5) / 11; B.box(280 - math.cos(a) * 100, y + 52, Z(222 - math.sin(a) * 84, y + 52), 26, 40, 24, f if k % 2 else stone(lighter(P['frame'], .1)), 3, rot=(0, -(math.pi / 2 - a), 0))
    for s in (-1, 1):
        for k in range(5): block(280 + s * 100 - 13, 280 + s * 100 + 13, 226 + k * 31, 226 + k * 31 + 30, y + 34, 40, f if k % 2 else stone(lighter(P['frame'], .1)), 3)
    back = mat(darker(P['wall'][1], .35), .95)
    if side:      # the arch is closed: a wall of other stones, the side door stands in it
        courses(176, 384, 132, 384, y + 74, [mix(c, '#d8cfae', .35) for c in P['wall']], w=46, h=25, d=20, seed=21, skip=lambda x, py: (222 - py) > 84 * math.sqrt(max(0, 1 - ((x - 280) / 112) ** 2))); block(176, 384, 132, 384, y + 88, 6, back, 0); lamp(280, 250, y - 160, '#ffd08a', 1.6, 26)
    for a, b in ((-40, 186), (374, 600)): block(a, b, (edge(0) if not day else 190) + 34, 384, y + 76, 6, back, 0)
    # the floor, two steps, the columns
    flags(380, P['floor'], gap=P['gap'], seed=5, rows=9)
    B.box(280, y + 44, -4.4, 1400, 90, 10, stone(P['floor'][3], .12), 1)
    for k in range(3): B.box(280, y + 40 - k * 26, 5 + (2 - k) * 7 - 6, 240 + k * 26, 70, 9, stone(lighter(P['floor'][2], .12)), 2.6)
    column(74, 398, 330, 20, P['frame']); column(486, 398, 330, 20, P['frame']); column(150, 392, 104, 14, P['frame'], True); column(412, 392, 70, 14, P['frame'], True)
    for s in (-1, 1): bracket(280 + s * 240, 116, y - 30); lamp(280 + s * 240, 96, y - 80, '#ffb35c', .9, 10)
    for x, a, b in ((60, 40, 200), (92, 70, 150), (470, 60, 190), (502, 30, 240), (190, 130, 190), (366, 126, 200)): ivy(x, a, b, y - 26 if x < 100 or x > 460 else y + 26, seed=x)
    for x, py, w in ((150, 292, 30), (412, 326, 30), (74, 386, 40), (486, 386, 40), (210, 372, 24), (350, 372, 26)): moss(x, py, y - 16, w, seed=x)
    for x, py, h in ((14, 420, 60), (546, 424, 64), (112, 398, 30), (448, 398, 32), (190, 388, 20), (372, 388, 20)): fern(x, py, h, seed=x)
    toadstool(40, 430, 26); toadstool(56, 436, 17, '#f0a03c'); toadstool(520, 432, 22, '#f0a03c'); toadstool(505, 440, 14)
    for x, py, c in ((100, 414, '#ffffff'), (456, 414, '#ffd0dc'), (30, 452, '#ffd0dc'), (534, 456, '#ffffff'), (168, 400, '#ffe9a0'), (398, 401, '#ffffff')): daisy(x, py, 1.1, c)
    B.rough(B.box(456, FOOT(428), 12, 34, 30, 24, stone(P['frame']), 4), 3, .05, 3, 2); B.rough(B.box(120, FOOT(430), 9, 24, 22, 18, stone(P['frame']), 4), 2, .05, 5, 2)


def rune_side():
    """The hall with the side door (level 1 to 4, after the third room): the great arch is walled up; the door itself is a picture of b_rune."""
    S.stage(sky=('#8fd4ec', '#fff2cc', .6), ground=None, sun=.9); hall_of(TEAL, side=True)


def rune_beyond():
    """What is seen when the door of level 5 opens: a garden in the morning. 340 x 214; its lower edge is the threshold."""
    global H; keep, H = H, 214; S.stage(sky=('#7fd0f4', '#fff3cc', .62), ground='#8fce62', horizon=92, second='#a6da76', sun=1.05)
    for x, w, h, c in ((40, 240, 36, '#b2dc94'), (180, 220, 26, '#c4e6a8'), (310, 240, 42, '#b2dc94')): S.hill(x, 92, w, h, c, 200)
    B.ball(170, 3000, (126 - 3000 * sn()) / cs(), 24, mat('#fff4b8', 1, glow=.7)); S.cloud(66, 176, .7); S.cloud(272, 186, .85)
    for i, x in enumerate((8, 44, 84, 112, 232, 262, 300, 334)): S.tree(x, 93, 36 + 14 * rnd(i), ('#8fcf80', '#9cd68c')[i % 2], '#a37e5e', seed=i)
    # the way to the light: flat stones, smaller and smaller
    p = mat('#f0dcae', .9, bump=.3, second='#e2c890')
    for i in range(9): t = i / 8; q = B.cyl(170 + math.sin(i * 1.3) * 6 * (1 - t), S.y_of(7 + 78 * t ** .78), .6, 25 * (1 - .78 * t), 2.4, p, bevel=.8); q.scale = (1.25, .9, 1)
    S.tree(34, 48, 118, '#5cb04e', seed=3); S.tree(308, 46, 124, '#66b850', seed=5); S.tree(90, 74, 62, '#74c25c', seed=8); S.tree(252, 74, 58, '#6cbc58', seed=9)
    for x, l, w, d in ((74, 40, 46, '#ffd0dc'), (262, 38, 48, '#fff6e0'), (16, 24, 60, '#ffe070'), (326, 22, 62, '#ff9ab8'), (120, 68, 24, None), (222, 68, 24, None)): S.bush(x, l, w, '#58a84c', d)
    for i in range(22): x = rnd(i) * 340; l = 6 + rnd(i + 40) * 62; x += (30 if x > 170 else -30) * (1 if abs(x - 170) < 40 else 0); daisy(x, 214 - l, 1. - l / 120, ('#ffffff', '#ffe070', '#ffb0cc')[i % 3])
    # apples and oranges on the front of the two big crowns: (left, top) on the picture
    for foot, col, at in ((48, '#f0574a', ((30, 76), (57, 80), (66, 92), (50, 104), (18, 92), (41, 62))), (46, '#ffc23e', ((308, 74), (332, 78), (300, 93), (322, 105), (282, 80), (314, 58)))):
        for x, top in at: y = S.y_of(foot) - 46; B.ball(x, y, (214 - top - y * sn()) / cs(), 4.6, mat(col, .3, coat=.6))
    H = keep


def rune_sunny():
    """The same hall when the roof is gone and the morning comes in (the end of level 6)."""
    P = dict(TEAL, wall=['#9db4a8', '#94aba0', '#a8bdb0', '#a0b6a6', '#92aa9a'], frame='#cfd6bc', floor=['#c4c29c', '#bcba94', '#cdcaa6', '#c0be98', '#b8b792'], gap='#7c8058'); S.stage(sky=('#74c8f2', '#fff0c4', .7), ground=None, sun=1.12)
    S.cloud(110, 470, 1.1); S.cloud(450, 500, 1.2); S.cloud(300, 530, .7); hall_of(P, True)
    for i in range(9): daisy(28 + i * 63, 548 - (i % 3) * 7, 1.3, ('#ffd0dc', '#ffe070', '#ffffff')[i % 3])


# ---------------------------------------------------------------- Gem Mine
def crystals(x, py, h, col, y=None, lean=0., n=4, glow=.35):
    """A bunch of crystals; py: its foot."""
    y = FOOT(py) if y is None else y; z = Z(py, y)
    for i in range(n):
        a = [0, -.42, .46, -.8, .82][i] + lean; k = [1, .7, .62, .42, .4][i]; c = [col, lighter(col, .22), darker(col, .1), lighter(col, .35), col][i]; m = mat(c, .12, coat=1, glow=glow)
        B.lathe([(0, -h * .06), (h * .1 * (.6 + k * .5), 0), (h * .13 * (.6 + k * .5), h * k * .72), (0, h * k)], m, x + [0, -.12, .12, -.22, .22][i] * h, y - [0, 5, 6, 8, 8][i] * h / 40, z, rot=(.06, a, .3 * i), n=6, smooth=False, curve=False)


def crag(x0, x1, py0, py1, y, m, amp=26, size=60, seed=0, step=2.6, lift=None):
    """A rock face of big rounded boulders. lift(x, py): how much it comes nearer there (below 0: a hole)."""
    nx, ny = int((x1 - x0) / step) + 1, int((py1 - py0) / step) + 1; vs, fs = [], []
    for j in range(ny):
        for i in range(nx):
            x, py = x0 + i * step, py0 + j * step; p = Vector((x / size + seed * 3.7, py / size * 1.15, seed * 1.3)); d = noise.voronoi(p)[0]; e = min(1, (d[1] - d[0]) * 2.2); q = noise.noise(p * .6) * 1.1 + noise.noise(p * 2.3) * .22; k = amp * ((1 - (1 - e) ** 2.4) * .62 + q) + (lift(x, py) if lift else 0); vs.append((x, y - k, Z(py, y - k)))
    for j in range(ny - 1):
        for i in range(nx - 1): a = j * nx + i; fs.append((a, a + nx, a + nx + 1, a + 1))
    me = bpy.data.meshes.new('crag'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, m); q = o.modifiers.new('soft', 'SMOOTH'); q.factor, q.iterations = .5, 4; return o      # without it the slanting joints show the steps of the net


def step(v, a, b): k = min(1, max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k)
def pit(cx, cy, rx, ry, deep=170):
    """A tunnel mouth for lift: an arch round (cx, cy)."""
    return lambda x, py: -deep * (1 - step(math.hypot((x - cx) / rx, min(0, py - cy) / ry), .86, 1.06))
def icicles(y, py, n, m, big=46, seed=0, side=26):
    """Stones that hang from the roof."""
    for i in range(n): x = 560 * (i + .5) / n + (rnd(seed + i) - .5) * 18; h = big * (.45 + rnd(seed + i + 5) * .8) + (side if i < 2 or i > n - 3 else 0); B.rough(B.lathe([(0, -h), (3, -h * .72), (8, -h * .3), (15, 0), (24, 24), (24, 56), (0, 66)], m, x, y - rnd(seed + i + 9) * 40, Z(py, y)), 1.6, .05, i, 1)


def rockmat(col, k=.07): return mat(col, .82, bump=.5, bump_size=3, second=darker(col, k))


def cave_floor(py, col, seed=0, bumps=16):
    y = FOOT(py); m = rockmat(col, .1); nx, ny = 60, 30; vs, fs = [], []
    for j in range(ny):
        for i in range(nx): x, yy = -40 + i * 640 / (nx - 1), FOOT(620) + (y + 60 - FOOT(620)) * j / (ny - 1); vs.append((x, yy, noise.noise(Vector((x / 70 + seed, yy / 240, seed))) * 5))
    for j in range(ny - 1):
        for i in range(nx - 1): a = j * nx + i; fs.append((a, a + 1, a + nx + 1, a + nx))
    me = bpy.data.meshes.new('fl'); me.from_pydata(vs, [], fs); me.update(); B._add(me, m)
    for i in range(bumps): x = rnd(seed + i * 3) * 560; q = py + 10 + rnd(seed + i * 3 + 1) * (545 - py); r = 3 + rnd(seed + i) * 5; B.rough(B.ball(x, FOOT(q), r * .3, r, rockmat(lighter(col, .1)), 1.3, 1.2, .7), 1, .1, i, 1)


def timber(x0, x1, py0, py1, y, d=16, col='#b0733f'):
    """A beam of wood seen from (x0, py0) to (x1, py1)."""
    up = (py1 - py0) > (x1 - x0); m = mat(col, .75, bump=.35, bump_size=4, stripes=None, second=darker(col, .16)); o = block(x0, x1, py0, py1, y, d, m, 2.6); g = mat(darker(col, .3), .9)
    for k in range(2):
        a = (k + 1) / 3
        if up: block(x0 + (x1 - x0) * a - .5, x0 + (x1 - x0) * a + .5, py0 + 14 + k * 40, py0 + (py1 - py0) * (.6 + .3 * k), y - .4, 1, g, .2)
        else: block(x0 + 12 + k * 30, x0 + (x1 - x0) * (.6 + .3 * k), py0 + (py1 - py0) * a - .5, py0 + (py1 - py0) * a + .5, y - .4, 1, g, .2)
    return o


def oil_lamp(x, py, y, s=1., power=1., rope=30, col='#ffd070'):
    """A miner's lamp that hangs on a rope; py: its middle."""
    z = Z(py, y); br = mat('#d99a3a', .3, metal=.75, coat=.4); B.cyl(x, y, z + 16 * s + rope / 2, .9, rope, mat('#c9a060', .8), bevel=.1); B.ring(x, y, z + 15 * s, 4 * s, 1.1 * s, br, rot=(math.pi / 2, 0, 0)); B.lathe([(3 * s, 12 * s), (10 * s, 8 * s), (11 * s, 6 * s)], br, x, y, z); B.lathe([(11 * s, -14 * s), (12 * s, -11 * s), (9 * s, -9 * s)], br, x, y, z)
    B.lathe([(8 * s, -9 * s), (9.4 * s, 0), (8 * s, 7 * s)], mat(col, .2, glow=1.5), x, y, z)
    for k in range(4): a = k * math.pi / 2 + .78; B.cyl(x + math.cos(a) * 10 * s, y + math.sin(a) * 10 * s, z - 2 * s, 1. * s, 18 * s, br, bevel=.2)
    lamp(x, py, y - 34, '#ffc468', power, 12)


def rails(py, x0=-20, x1=580, y=None):
    y = FOOT(py) if y is None else y; w = mat('#a86c3c', .8, bump=.4, second='#8a5630'); r = mat('#c3cad6', .3, metal=.7)
    for i in range(int((x1 - x0) / 26)): B.box(x0 + 10 + i * 26, y, 1, 13, 56, 6, w, 1.8)
    for d in (-17, 17): B.box((x0 + x1) / 2, y + d, 6, x1 - x0, 5, 5, r, 1.2)


# wall, rock of the front, floor, light of the crystals, two crystal colours
CAVES = [('#8f76dc', '#5d4c92', '#c2a0a4', '#8fd0ff', '#6fd0ee', '#ff8fc0'), ('#4aaab6', '#357c8c', '#b8b290', '#9affe6', '#5fe0c4', '#8fb4ff'), ('#c8627c', '#8c4562', '#d89c78', '#ffc0a0', '#ffb04e', '#ff7fa8'), ('#74b26c', '#527a52', '#c4b884', '#d8ff9a', '#a8e05a', '#6fd0ee')]


def mine(k):
    """The wall of the game is x 89..451, 132..494; the lift x 9..85; the right strip has the signs and the buttons."""
    wall, near, floor, lit, c1, c2 = CAVES[k]; S.stage(sky=(darker(wall, .5), wall), ground=None, sun=.92); y = FOOT(496); m = rockmat(wall); box = lambda x, py, x0, x1, y0, y1: min(step(x, x0 - 5, x0 + 5), step(-x, -x1 - 5, -x1 + 5), step(py, y0 - 5, y0 + 5), step(-py, -y1 - 5, -y1 + 5))
    crag(-30, 590, -40, 512, y + 10, m, 22, 62, k, lift=lambda x, py: -90 * max(box(x, py, 97, 443, 140, 487), box(x, py, 14, 80, 148, 520))); cave_floor(496, floor, k)
    # the pit of the lift: a dark back wall, a ladder, two posts and a beam; the dark ground of the game wall
    block(92, 450, 130, 500, y + 40, 6, mat(mix(darker(wall, .62), '#1a1038', .5), .95, glow=.35), 0); w = mat('#a8713f', .8, bump=.3); block(4, 92, 140, 500, y + 60, 6, mat(mix(darker(wall, .55), '#1a1038', .35), .95, glow=.25), 0)
    for q in range(8): block(24, 70, 186 + q * 40, 192 + q * 40, y + 34, 5, w, 1.4)
    for x in (28, 62): block(x, x + 5, 160, 494, y + 38, 5, w, 1.2)
    timber(7, 19, 138, 497, y - 14); timber(75, 87, 138, 497, y - 14); timber(1, 93, 129, 143, y - 20, 26, '#c98a50')
    for x in (13, 81): B.cyl(x, y - 22, Z(136, y - 22), 2.6, 3, mat('#aab4c8', .3, metal=.8), rot=(math.pi / 2, 0, 0), bevel=.6)
    # the edge of the wall: rounded stones all round
    e = [rockmat(lighter(wall, h)) for h in (.12, .2, .28)]; n = 13
    for i in range(n):
        for q, (x, py, a, b) in enumerate(((92 + i * 356 / (n - 1), 133, 16.5, 8), (92 + i * 356 / (n - 1), 493, 16.5, 8), (447, 138 + i * 350 / (n - 1), 8, 16.5), (91, 138 + i * 350 / (n - 1), 6, 16.5))): B.rough(B.box(x, y - 2, Z(py, y - 2), a * 1.8, 24, b * 1.9, e[(i * 2 + q) % 3], 6), 1.4, .06, i + int(x), 1)
    # the right side: a lamp, crystals on two ledges; the floor: rails, stones, crystals
    for x, py, q in ((468, 328, 26), (550, 332, 30), (502, 494, 44)): B.rough(B.ball(x, y - 20, Z(py, y - 20) - 5, q * .7, e[0], 1.25, .8, .4), 2, .06, int(x), 1)
    oil_lamp(538, 256, y - 34, .85, 1.1, 24); lamp(500, 180, y - 120, '#ffd8a8', 1.2, 16); lamp(46, 420, y - 70, '#ffb35c', .9, 12); crystals(466, 326, 36, c1, y - 26, .1); crystals(548, 330, 42, c2, y - 28, -.25); lamp(520, 300, y - 80, lit, .5, 10); crystals(556, 514, 38, c1, None, -.2); crystals(464, 512, 24, c2, None, .2)
    toadstool(484, 503, 14, c1, glow=.35); toadstool(494, 506, 9, c1, glow=.35); lamp(280, 470, y - 200, '#ffd8b0', 1.0, 30); rails(545)


def mine_1(): mine(0)
def mine_2(): mine(1)
def mine_3(): mine(2)
def mine_4(): mine(3)


def mine_mouth():
    """The great first cave with the way into the mountain: for the map and the end."""
    wall, near, floor = '#a08cde', '#8470c0', '#bca8d0'; S.stage(sky=('#3a2c66', '#6a549c'), ground=None, sun=.82); y = FOOT(300); back = y + 120; hole = pit(280, 300, 74, 118, 260)
    crag(-40, 600, -60, 330, back, rockmat(wall), 34, 84, 2, lift=lambda x, py: hole(x, py) + 190 * step(abs(x - 280), 190, 290)); block(150, 410, 110, 340, back + 230, 8, mat('#5a3658', .95, glow=.3), 0); lamp(280, 250, back + 190, '#ffb860', 1.2, 20); cave_floor(306, floor, 3, 26); icicles(back - 60, 30, 13, rockmat(near), 58, 5)
    # the frame of wood round the tunnel, the rails that come out of it
    timber(192, 210, 176, 316, back - 40, 26); timber(350, 368, 176, 316, back - 40, 26); timber(180, 380, 160, 180, back - 50, 34, '#c98a50'); B.box(280, back - 74, Z(170, back - 74), 60, 4, 15, mat('#f0cc90', .6), 3); B.lathe([(0, -7), (7, 0), (3.6, 5), (0, 5)], mat('#6fd0ee', .1, coat=1, glow=.4), 280, back - 78, Z(170, back - 78), n=6, smooth=False, curve=False)
    r, w = mat('#c3cad6', .3, metal=.7), mat('#b8794a', .8, bump=.4, second='#9a6238'); a, b = FOOT(566), back + 40
    for i in range(20): t = i / 19; B.box(280, a + (b - a) * t, 3, 96 - 40 * t, 30, 7, w, 2.6)
    for s in (-1, 1): B.tube([(280 + s * 36, a, 9), (280 + s * 20, b, 9)], 2.8, r, r2=1.8)
    for s in (-1, 1): oil_lamp(280 + s * 190, 134, y - 120, 1.3, 2.2, 90)
    for x, py, h, c, l in ((30, 372, 96, '#6fd0ee', .12), (82, 388, 52, '#ff8fc0', .3), (532, 368, 100, '#b98af8', -.12), (478, 386, 54, '#5fd79a', -.3), (146, 326, 36, '#ffb04e', .1), (418, 326, 38, '#6fd0ee', -.1), (18, 508, 46, '#b98af8', .2), (546, 512, 48, '#ff8fc0', -.2)): crystals(x, py, h, c, None, l)
    for x, c in ((60, '#8fd0ff'), (500, '#d8b0ff'), (280, '#ffe0b0')): lamp(x, 330, y - 240, c, 1., 30)
    # a full truck and two boxes beside the way
    tub(196, 356, 1.05)
    for x, py, q in ((392, 354, 32), (422, 360, 23)): S.crate(x, H - py, q, '#d89c5c')
    toadstool(116, 402, 25, '#8fe0d0', glow=.4); toadstool(133, 408, 16, '#8fe0d0', glow=.4); toadstool(440, 406, 23, '#ffb0dc', glow=.3); toadstool(40, 440, 17, '#ffb0dc', glow=.3); toadstool(520, 446, 18, '#8fe0d0', glow=.4)
    # tools that lean at the wood
    for x, a in ((176, .34),): yy = FOOT(330); B.tube([(x - 8, yy, 0), (x + 8, yy + 26, 62)], 2.4, mat('#c98a4c', .7)); B.tube([(x - 12, yy + 24, 50), (x + 8, yy + 26, 64), (x + 26, yy + 24, 52)], [1.4, 4, 1.4], mat('#aab4c8', .3, metal=.7))


def tub(x, py, s=1.):
    """A truck full of stones and gems."""
    y = FOOT(py); m = mat('#cf7b42', .6, coat=.2, bump=.2); fe = mat('#aab4c8', .35, metal=.6); B.flat([(-36 * s, 40 * s), (-28 * s, 14 * s), (28 * s, 14 * s), (36 * s, 40 * s)], 44 * s, m, y=y, bevel=3, x=x, z=0); B.box(x, y, 41 * s, 80 * s, 52 * s, 7 * s, fe, 2.4)
    for a in (-22, 0, 22): B.box(x + a * s, y - 23 * s, 27 * s, 5 * s, 3, 26 * s, fe, 1)
    for a in (-17, 17): B.cyl(x + a * s, y - 24 * s, 9 * s, 9 * s, 6, fe, rot=(math.pi / 2, 0, 0)); B.cyl(x + a * s, y - 28 * s, 9 * s, 3.4 * s, 3, mat('#5e677a', .4), rot=(math.pi / 2, 0, 0), bevel=.6)
    for i, (a, h, r, c) in enumerate(((-22, 46, 11, '#8c84a8'), (0, 50, 13, '#9a90b8'), (22, 46, 11, '#8c84a8'), (-12, 56, 9, '#ff5f7a'), (13, 56, 9, '#4fd0ff'), (0, 60, 8, '#ffcf4a'), (-27, 51, 6, '#7fe0a0'))): B.lathe([(0, -r), (r, 0), (r * .5, r * .7), (0, r * .75)], mat(c, .25, coat=.8 if i > 2 else 0, glow=.15 if i > 2 else 0), x + a * s, y - (10 if i > 2 else 0), h * s, n=7, smooth=False, curve=False)


def mine_door():
    """The room before the crystal door: the door stands on (280, 440), 292 wide."""
    S.stage(sky=('#2a2058', '#46367c'), ground=None, sun=.74); y = FOOT(446); crag(-40, 600, -60, 470, y + 60, rockmat('#8a7cd0'), 34, 80, 12, lift=lambda x, py: 90 * step(abs(x - 280), 165, 300)); cave_floor(446, '#a898cc', 6, 22)
    lamp(280, 250, y - 170, '#a8ccff', 2.6, 40); lamp(280, 500, y - 330, '#ffd8b0', .8, 30)
    for s in (-1, 1): oil_lamp(280 + s * 204, 124, y - 90, 1.3, 1.9, 110)
    icicles(y - 40, 24, 12, rockmat('#7466ba'), 50, 25)
    for x, py, h, c, l in ((34, 470, 104, '#6fd0ee', .1), (88, 464, 54, '#ff8fc0', .25), (526, 470, 108, '#b98af8', -.1), (474, 464, 56, '#5fd79a', -.25), (122, 456, 26, '#ffb04e', 0), (438, 456, 26, '#6fd0ee', 0)): crystals(x, py, h, c, None, l)
    q = B.cyl(280, FOOT(452), -3, 176, 12, stone('#b3a8dc'), bevel=4); q.scale = (1, .62, 1); q = B.cyl(280, FOOT(462), -7, 206, 12, stone('#a094cc'), bevel=4); q.scale = (1, .74, 1)
    for x, py, h in ((150, 500, 13), (164, 505, 9), (408, 500, 14), (24, 520, 16), (540, 524, 15)): toadstool(x, py, h, '#8fe0d0', glow=.4)


def mine_secret():
    """The secret cave: a lake under a sky of crystals, morning light from behind."""
    S.stage(sky=('#5a3cae', '#ffd2dc', .66), ground=None, sun=.8); y = FOOT(366); far = y + 420
    B.ball(280, far + 700, Z(322, far + 700), 60, mat('#fff0b8', 1, glow=.5))
    for i in range(14): c = ('#8f9ce8', '#c78ad8', '#7fb8e8', '#a88ae8')[i % 4]; crystals(-10 + i * 45, 384, 60 + rnd(i + 25) * 70 + abs(i - 6.5) * 9, c, far + 250 + rnd(i) * 100, (rnd(i + 19) - .5) * .3, 3, .3)
    for i in range(9): c = ('#7fd0f8', '#ff9ed4', '#9fe8b8', '#c4a4ff')[i % 4]; x = (0, 52, 104, 158, 212, 350, 404, 456, 516)[i]; crystals(x, 398, 64 + rnd(i + 5) * 40 + abs(x - 280) * .3, c, far - 60 + rnd(i) * 80, (rnd(i + 9) - .5) * .3, 3, .3)
    # the roof: darker rock, crystals that hang down
    for i in range(15): c = ('#8f70ee', '#62b8f0', '#d87ad8', '#6f86f0')[i % 4]; h = 60 + rnd(i + 30) * 66 + (70 if i in (0, 1, 13, 14) else 0); B.lathe([(0, h * .3), (h * .15, 0), (h * .17, -h * .4), (0, -h)], mat(c, .12, coat=1, glow=.25), 4 + i * 39.5, y + 60 + rnd(i) * 60, Z(26, y + 60), rot=(0, (rnd(i + 40) - .5) * .3, i), n=6, smooth=False, curve=False)
    crag(-40, 600, -110, 40, y + 74, rockmat('#7a5ac8'), 30, 70, 4)
    for i in range(17): B.rough(B.ball(i * 35, y + 6 + rnd(i) * 16, Z(38 + rnd(i + 3) * 12, y), 21 + rnd(i + 6) * 9, rockmat(('#7a5ac8', '#6a4cb6')[i % 2]), 1.15, .8, .8), 3, .05, i, 1)
    for i in range(20): B.rough(B.ball(i * 29.5, FOOT(372) + rnd(i) * 10, 2, 15 + rnd(i + 8) * 9, rockmat(('#b49aea', '#a288dc', '#c2acf2')[i % 3]), 1.3, 1, .62), 2.4, .05, i, 1)
    # the lake and its two shores
    a, b = FOOT(500) - 50, FOOT(365); B.box(280, (a + b) / 2, -9, 1200, b - a, 8, mat('#74d8ec', .3, coat=.35, second='#9aeaf4'), 0)
    for i in range(20): a = -math.pi + (i + .5) * math.pi / 10; x, py = 280 + math.cos(a) * 276, 416 + math.sin(a) * 40; B.rough(B.ball(x, FOOT(py), -4, 10 + rnd(i) * 8, rockmat(('#b49aea', '#a288dc')[i % 2]), 1.5, 1.6, .7), 2, .06, i, 1)
    for i in range(11): q = B.cyl(96 + i * 37, FOOT(394 + (i * 7) % 5 * 9), -4.7, 5 + rnd(i) * 6, .3, mat('#d8f8ff', .4, glow=.12), bevel=.1); q.scale = (2.4, 2., 1)
    for x, py, r in ((196, 412, 13), (222, 420, 9), (366, 408, 12)): B.cyl(x, FOOT(py), -3.6, r, 1.6, mat('#6fc05c', .6), bevel=.6)
    for x, py in ((200, 412), (368, 408)):
        for k in range(7): a = k * .9; B.ball(x + math.cos(a) * 4, FOOT(py) + math.sin(a) * 4, 1.6, 4, mat('#ffb0d8', .5), .7, .7, 1.1, rot=(math.sin(a) * -.5, math.cos(a) * .5, 0))
    near, line = FOOT(640), FOOT(462); B.rough(B.box(280, (near + line) / 2, -8, 900, line - near, 18, rockmat('#c8aef4', .05), 8), 2.4, .02, 3, 4)
    for x, py, h, c, l in ((30, 478, 182, '#6fd0ee', .1), (80, 488, 106, '#ff8fc0', .22), (6, 508, 92, '#ffd36a', .15), (530, 474, 194, '#b98af8', -.1), (480, 486, 110, '#5fd79a', -.22), (556, 508, 98, '#ff9a6a', -.15)): crystals(x, py, h, c, None, l)
    for x, c in ((50, '#8fd8ff'), (510, '#d6b0ff'), (280, '#fff0c8')): lamp(x, 380, FOOT(540), c, 1.1, 30)
    for i in range(6): toadstool((112, 128, 246, 318, 428, 444)[i], 474 + (i % 2) * 5, 11 + 6 * rnd(i + 3), ('#8fe0d0', '#ffb0dc')[i % 2], glow=.3)


# ---------------------------------------------------------------- the Word Chest
def heap(x, py, w, h, seed=0):
    """A heap of gold: the coins lie like tiles on a round hill."""
    y = FOOT(py); g = [mat('#ffc93a', .22, metal=.6, coat=.6), mat('#ffdf74', .22, metal=.5, coat=.6), mat('#f0ac26', .25, metal=.6, coat=.5)]; B.ball(x, y, 0, 1, g[2], w * .47, w * .29, h - 1.6)
    for i in range(int(w * 2.4)):
        a, r = rnd(seed + i) * 6.28, math.sqrt(rnd(seed + i + 250)); q = r * .99; nz = math.sqrt(max(0, 1 - q * q)); u, v = math.cos(a) * q, math.sin(a) * q; n = Vector((u / w * 2, v / w * 3.3, nz / h)).normalized(); o = B.cyl(x + u * w * .5, y + v * w * .3, h * nz + .4, 5.4, 1.8, g[i % 3], bevel=.5, n=18); o.rotation_euler = (n + Vector((rnd(i) - .5, rnd(i + 3) - .5, .1)) * .6).to_track_quat('Z', 'Y').to_euler()


def brilliant(x, py, r, col, y, turn=0.): B.lathe([(0, -r), (r, r * .25), (r * .55, r * .72), (0, r * .74)], mat(col, .08, coat=1, glow=.25), x, y, Z(py, y), rot=(.25, turn, 0), n=8, smooth=False, curve=False)


def chest_cave():
    """The treasure cave: the chest stands on (280, 290), a person on (78, 322), the dragon on (484, 322); letters lie on the lower half."""
    S.stage(sky=('#2e2450', '#5a4278'), ground=None, sun=.92); y = FOOT(300); back = y + 90; p1, p2 = pit(176, 300, 38, 90, 200), pit(392, 300, 33, 78, 200)
    crag(-40, 600, -60, 330, back, rockmat('#9a78d4'), 30, 76, 21, lift=lambda x, py: p1(x, py) + p2(x, py) + 130 * step(abs(x - 280), 200, 300)); block(100, 460, 150, 340, back + 190, 8, mat('#54345c', .95, glow=.25), 0); lamp(176, 262, back + 150, '#ffb070', .4, 14); lamp(392, 270, back + 150, '#8fc4ff', .4, 14); lamp(280, 170, y - 140, '#ffd8a0', 2.2, 30)
    cave_floor(300, '#a990c8', 8, 26); icicles(back - 8, 108, 12, rockmat('#8565bc'), 44, 45, 10); crag(-40, 600, -80, 122, back - 30, rockmat('#8565bc'), 24, 66, 31, lift=lambda x, py: -150 * step(py, 74, 122))
    for s in (-1, 1): bracket(280 + s * 162, 196, back - 44, s=1.05); lamp(280 + s * 162, 178, back - 100, '#ffb35c', 1.3, 10)
    m = stone('#cdbfe0'); B.box(280, y - 24, 3, 236, 96, 14, m, 4); B.box(280, y - 18, 15, 204, 80, 12, stone('#e2d8ee'), 4)
    for s in (-1, 1): B.lathe([(0, 0), (9, 0), (15, 10), (13, 26), (7, 33), (9, 38), (6, 38)], mat(('#4fa4c8', '#d8604a')[s > 0], .35, coat=.7), 280 + s * 146, FOOT(306), 0)
    heap(166, 322, 84, 28, 3); heap(396, 322, 92, 34, 40); heap(14, 572, 150, 48, 12); heap(550, 574, 156, 52, 63); gold = mat('#ffcf4a', .22, metal=.6, coat=.6)
    B.lathe([(0, 0), (8, 0), (7, 2), (2.4, 5), (2.4, 10), (8, 14), (11, 24), (10, 25), (0, 18)], gold, 190, FOOT(322) - 16, 12, rot=(0, .3, 0)); B.lathe([(12, 0), (13, 8), (12.4, 8), (11.4, 0)], gold, 392, FOOT(322) - 6, 33); [B.lathe([(3, 0), (0, 10)], gold, 392 + math.cos(a) * 12, FOOT(322) - 6 + math.sin(a) * 12, 40, curve=False) for a in [k * math.pi / 3 for k in range(6)]]
    for x, py, r, c, d in ((156, 294, 9, '#e8485a', 40), (418, 300, 9, '#3fb8e0', 40), (372, 302, 7, '#b884ee', 42)): brilliant(x, py, r, c, FOOT(322) - d, .3)
    for x, py, r, c in ((44, 526, 11, '#4fc878'), (512, 524, 12, '#e8485a'), (76, 544, 8, '#b884ee'), (486, 546, 8, '#3fb8e0')): brilliant(x, py, r, c, FOOT(572) - 54, -.2)
    for x, py, h, c, l in ((22, 330, 78, '#5ec8e8', .1), (60, 319, 38, '#b884ee', .2), (538, 328, 82, '#b884ee', -.1), (502, 318, 38, '#5ec8e8', -.2)): crystals(x, py, h, c, None, l)


# ---------------------------------------------------------------- the ground of the small wall pictures, 164 x 92: whoever is in them stands on y = 82 (10 from below)
def small(kind):
    night = kind == 'night'; S.stage(sky=('#33447e', '#8b9ccf', .7) if night else ('#8fd2ee', '#fdf3d2', .7), ground='#4f8060' if night else '#9fd07a', horizon=24, second='#5a8e68' if night else '#b0db86', sun=.62 if night else 1.)
    a, b, g = ('#5f8a80', '#6d9890', '#4a7a58') if night else ('#b6dca0', '#c6e4ae', '#74b85c')
    for x, w, h, c, d in ((20, 110, 26, b, 260), (92, 120, 20, a, 220), (156, 90, 30, b, 260)): S.hill(x, 24, w, h, c, d)
    for i, x in enumerate((6, 19, 60, 74, 108, 150, 161)):
        if kind in ('hill', 'peak') and x > 70: continue
        S.tree(x, 25 + (i * 5) % 3, 15 + (i * 7) % 6, g, seed=i)
    if not night: S.cloud(36, 78, .34, 900); S.cloud(120, 82, .28, 900)
    if kind == 'lake':
        y0, y1 = S.y_of(-8), S.y_of(17); B.box(82, (y0 + y1) / 2, .6, 400, y1 - y0, 1.2, mat('#62bdee', .3, coat=.35, second='#8ad6f6'), 0)
        for i in range(17): B.rough(B.ball(i * 10.5, y1 + rnd(i) * 2, .6, 2.4 + rnd(i + 3) * 1.6, stone(('#cfc6ac', '#b8b098')[i % 2]), 1.4, 1, .7), .4, .1, i, 1)
        for i in range(8): q = B.cyl(10 + i * 21, S.y_of(2 + (i * 5) % 11), 1.3, 3 + rnd(i) * 3, .2, mat('#dff6ff', .5, glow=.1), bevel=.05); q.scale = (2, 1.1, 1)
    if kind == 'hill': B.rough(B.blob([(168, 60, 14, 46), (128, 56, 2, 38), (92, 50, -12, 32), (60, 46, -22, 32)], mat('#86c45e', .9, bump=.3, second='#98d070'), res=2.4, stiff=2), .5, .03, 3, 1)
    if kind == 'peak': B.rough(B.lathe([(78, -4), (50, 6), (27, 26), (15, 44), (8, 52), (0, 54)], mat('#86c45e', .9, bump=.3, second='#98d070'), 86, 60, 0), .8, .04, 3, 1)
    if kind != 'lake':
        for i in range(12): x = 4 + i * 14.4 + rnd(i) * 6; B.tube([(x, S.y_of(3 + rnd(i + 4) * 12), 0), (x + 1, S.y_of(3 + rnd(i + 4) * 12), 3.4)], [.8, .1], mat(g, .8))


# name: (what is built, the pitch of the camera, width, height, pictures points per unit)
BIG = lambda f: (f, 14, 560, 560, 2.); SMALL = lambda k: ((lambda: small(k)), 14, 164, 92, 3.2)
ALL = {**{f.__name__: BIG(f) for f in (rune_teal, rune_violet, rune_paint, rune_gate, rune_hall, rune_side, rune_sunny, mine_1, mine_2, mine_3, mine_4, mine_mouth, mine_door, mine_secret, chest_cave)}, 'rune_beyond': (rune_beyond, 14, 340, 214, 2.), **{'rune_p_' + k: SMALL(k) for k in ('day', 'night', 'lake', 'hill', 'peak')}}
if __name__ == '__main__':
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 and sys.argv[1] else ALL): f, p, w, h, px = ALL[n]; S.scene(n, f, w, h, p, px=px, out=os.environ.get('OUT'))
