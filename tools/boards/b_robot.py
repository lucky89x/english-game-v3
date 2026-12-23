"""The figures of Robot Builder (src/ui/deep/robot_art*.js): the parts of the robot, the stations of the test track, the big wheel and the stage of the fair.
Every part has the (0, 0) of its old drawing: a gadget the middle of its foot, a tool the hand that holds it, a base the ground under the robot, a station the ground in its middle.
  tools/boards/blend.sh tools/boards/b_robot.py <folder> [name,…] [sheet.jpg]   then   pack.py <folder> b_robot"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, b3d as B, harbour_kit as H, works_kit as W
from works_kit import boxes, PI, TAU
FRONT = (PI / 2, 0, 0)
def steel(): return B.mat('#b4c0d0', .3, metal=.35, coat=.4)
def iron(): return B.mat('#76849c', .35, metal=.3, coat=.3)
def pale(): return B.mat('#e6edf4', .3, coat=.6)
def dark(): return B.mat('#232f48', .18, coat=1)
def orange(): return B.mat('#f28a30', .35, coat=.6)
def yellow(): return B.mat('#f5c22e', .3, coat=.7)
def wood(c='#cd9250'): return B.mat(c, .65, bump=.2, bump_size=12, second=B.darker(c, .1))
def bolt(x, y, z, r=3.2): B.lathe([(r, 0), (r * .9, r * .5), (0, r * .75)], pale(), x, y, z, rot=FRONT)


# ---------------------------------------------------------------- the robot
def head():
    m = B.tint('col', '#c3cad4', .22, coat=1); B.box(0, 0, 38, 110, 74, 76, m, 21); B.box(0, -34, 38, 90, 10, 53, B.mat('#e9eff5', .3, coat=.5), 4.9); B.box(0, -36.6, 38, 82, 8, 45, dark(), 3.9)
    for k in (-1, 1): B.cyl(k * 58, 0, 36, 14, 12, steel(), rot=(0, PI / 2, 0), bevel=3); B.cyl(k * 64.5, 0, 36, 7, 4, orange(), rot=(0, PI / 2, 0), bevel=1.2)
    B.box(0, 0, 77, 30, 26, 5, iron(), 2)
def aerial(): B.cyl(0, 0, 9, 2, 20, steel(), bevel=.6); B.ball(0, 0, 21, 7, B.mat('#f2a030', .15, coat=1))
def body():
    m = B.tint('col', '#c3cad4', .22, coat=1); B.box(0, 0, 0, 116, 80, 104, m, 19); [bolt(x, -40, z, 4) for x in (-44, 44) for z in (39, -40)]; B.box(0, -38, 2, 74, 8, 52, B.mat('#e9eff5', .3, coat=.5), 3.9); B.box(0, -40.5, 2, 66, 7, 44, dark(), 3.4)
    boxes([(x, -40, -39, 5, 3, 3) for x in (-16, -8, 0, 8, 16)], iron(), 1)
def neck():
    for i in range(3): B.ring(0, 0, 101 + i * 6, 13, 4.4, iron() if i % 2 else steel())
    B.cyl(0, 0, 107, 12, 20, iron())
def shoulder(): B.ball(0, 0, 0, 14.5, steel()); B.cyl(0, -13, 0, 6, 4, orange(), rot=FRONT, bevel=1)
def hand(): B.ball(0, 0, 0, 10, iron())
def claw():
    m = pale()
    for k in (-1, 1): B.tube([(k * 4, 0, -4), (k * 14, 0, -9), (k * 11, 0, -19), (k * 5, 0, -22)], [4, 4.6, 3.4, 1.6], m)
def tube_():
    """A piece of ribbed hose, from (0, 0) 40 down."""
    B.cyl(0, 0, -20, 6, 44, iron(), bevel=1); [B.ring(0, 0, -2 - i * 6, 6, 2.6, steel()) for i in range(7)]
def shin(): B.cyl(0, 0, -20, 8.6, 44, steel(), bevel=2); B.cyl(0, 0, -20, 9.8, 7, orange(), bevel=1.6)
def knee(): B.ball(0, 0, 0, 11, iron()); B.cyl(0, -10, 0, 4, 3, pale(), rot=FRONT, bevel=.8)
def hip(): B.box(0, 0, 0, 90, 52, 14, iron(), 5); boxes([(0, -26, 0, 66, 2, 4)], yellow(), 1)
def shoe(): B.blob([(-6, 0, 8, 12), (6, -2, 7, 11), (15, -3, 5, 9)], orange(), res=1.2, stiff=2.4); B.box(4, 0, -.2, 43, 27, 5.4, B.mat('#fff3dd', .5, coat=.3), 2.4); B.cyl(-5, 0, 16, 10, 7, iron(), bevel=2)
def wheel():
    B.lathe([(15, -9), (21, -10), (25.4, -7), (26, 0), (25.4, 7), (21, 10), (15, 9)], B.mat('#39445a', .7), rot=FRONT); B.cyl(0, 0, 0, 16, 17, pale(), rot=FRONT, bevel=2)
    for i in range(12): a = i * TAU / 12; B.box(math.cos(a) * 25.6, 0, math.sin(a) * 25.6, 4, 19, 5, B.mat('#2b3547', .8), 1.2, rot=(0, -a, 0))
    for i in range(5): a = i * TAU / 5 + PI / 2; B.cyl(math.cos(a) * 9.4, -9, math.sin(a) * 9.4, 3.1, 2, iron(), rot=FRONT, bevel=.5)
    B.cyl(0, -9, 0, 5, 6, yellow(), rot=FRONT, bevel=1.6)
def chassis(): B.box(0, 4, 51, 96, 56, 21, iron(), 7); boxes([(0, -24.6, 53, 70, 2, 5)], yellow(), 1); B.cyl(0, 4, 27, 5, 80, steel(), rot=(0, PI / 2, 0)); boxes([(k * 38, 6, 38, 12, 30, 24) for k in (-1, 1)], steel(), 3)
def boat():
    def hull(col, s, z0, z1, m):
        n = 40; vs, fs = [], []; rows = [(0., .5), (.3, .74), (.62, .9), (1., 1.)]
        for t, k in rows:
            for i in range(n): a = i * TAU / n; x = math.cos(a); vs.append((88 * k * s * math.copysign(abs(x) ** .8, x), 30 * k * s * math.sin(a), z0 + (z1 - z0) * t))
        for r in range(len(rows) - 1):
            for i in range(n): fs.append((r * n + i, r * n + (i + 1) % n, (r + 1) * n + (i + 1) % n, (r + 1) * n + i))
        fs.append(tuple(range(n))[::-1]); me = bpy.data.meshes.new('h'); me.from_pydata(vs, [], fs); me.update(); return B._add(me, m)
    hull('', 1, 0, 50, wood('#d07c40')); hull('', 1.012, 25, 38, B.mat('#fff3dd', .5, coat=.4)); o = B.ring(0, 0, 50, 30, 4, wood('#eba765')); o.scale = (2.93, 1, 1.1)
    B.ball(0, 0, 49, 1, wood('#a35f2e'), 86, 28, 1); B.cyl(0, 0, 54, 24, 12, iron()); B.ring(58, -26, 24, 8.6, 3.4, B.mat('#ffffff', .4, coat=.5), rot=FRONT); B.ball(58, -25, 24, 6.4, B.mat('#4aa8e0', .15, coat=1), sy=.3)
def spring():
    """One spring, 48 high, from (0, 0) down: the game presses it together."""
    B.tube([(math.cos(i * TAU / 10) * 14, math.sin(i * TAU / 10) * 14, -i * 48 / 50) for i in range(51)], 3.4, B.mat('#4fcf88', .25, coat=.8), smooth=False)
def foot(): B.cyl(0, 0, 5, 21, 10, orange(), bevel=3); B.cyl(0, 0, 11, 15, 3, iron(), bevel=1)
def stand(): B.cyl(0, 0, 34, 8, 54, wood()); B.cyl(0, 0, 5, 40, 11, wood('#c4884a'), bevel=3); B.cyl(0, 0, 12, 16, 6, wood('#b47838'), bevel=2)


# ---------------------------------------------------------------- the gadgets and the tools
def lamp(on=False):
    B.cyl(0, 0, 4, 15, 11, iron(), bevel=2); [B.ring(0, 0, 4 + i * 4, 13, 1.6, steel()) for i in range(3)]
    B.lathe([(11, 9), (14, 13), (22, 25), (21.5, 38), (13, 47), (0, 50)], B.mat('#ffe04a' if on else '#fff0b0', .08, coat=1, glow=1.1 if on else .16)); B.ball(-9, -17, 37, 4.4, B.mat('#ffffff', .2, glow=1.), sy=.4, sz=1.5, rot=(0, .5, 0))
    B.tube([(-6, -19, 14), (-6, -21, 24), (0, -21.6, 30), (6, -21, 24), (6, -19, 14)], 1.3, B.mat('#c07a1c', .5, glow=.3))
def camera():
    d = B.mat('#4d5b78', .3, coat=.7); B.box(0, 0, 3, 18, 18, 12, iron(), 3); B.box(0, 0, 25, 60, 34, 38, d, 8); B.box(-10, 0, 46, 22, 24, 10, iron(), 3); B.cyl(1, -20, 24, 15.6, 12, pale(), rot=FRONT, bevel=2); B.cyl(1, -26, 24, 12.4, 6, dark(), rot=FRONT, bevel=2); B.ball(1, -27, 24, 9, B.mat('#2f63b8', .08, coat=1), sy=.4); B.ball(-3, -31, 28, 2.6, B.mat('#ffffff', .2, glow=1.2), sy=.4)
    B.ball(21, -16, 37, 4, B.mat('#ff5a4a', .2, coat=1, glow=.4)); B.box(-19, -16.6, 37, 13, 3, 6, B.mat('#fff6cc', .2, coat=.8, glow=.3), 1.2)
def speaker():
    p = B.mat('#8a55c4', .3, coat=.8); B.box(0, 0, 3, 18, 18, 12, iron(), 3); B.box(0, 0, 28, 70, 34, 46, p, 9)
    for k in (-1, 1): B.ring(k * 16.4, -17, 27, 12.6, 2.6, pale(), rot=FRONT); B.lathe([(0, -4), (6, -3), (12, 1)], B.mat('#372751', .6), k * 16.4, -17.6, 27, rot=FRONT); B.ball(k * 16.4, -16, 27, 5, B.mat('#c9bce8', .3, coat=.8), sy=.7)
    boxes([(-10 + i * 5, -17, 45, 2.6, 2, 3) for i in range(5)], yellow(), .8)
def radar():
    B.lathe([(15, -3), (12, 4), (6, 16), (6, 20)], iron(), curve=False); B.ball(0, 0, 20, 7, orange())
def dish():
    """The dish of the radar, its joint in (0, 0)."""
    B.group(lambda: (B.lathe([(0, -2), (12, .6), (22, 6), (31, 15.6), (32.4, 15.2), (23, 3.6), (12, -3), (0, -6)], B.mat('#b4c6d8', .5), curve=False, n=64), B.lathe([(0, -1.4), (11, 1), (21, 6), (29, 14)], B.mat('#8fb0cc', .6), n=64), B.cyl(0, 0, 14, 1.6, 30, iron(), bevel=.4), B.ball(0, 0, 30, 5, B.mat('#ff6a4a', .15, coat=1, glow=.2))), 0, 0, 4, rot=(.85, 0, 0))
def mop():
    B.cyl(0, 0, -9, 3.4, 80, wood('#e2a662'), rot=(0, -.077, 0), bevel=1.4); B.box(3.5, 0, -47.5, 35, 14, 10, B.mat('#3a82dc', .3, coat=.7), 3); c = B.mat('#fff4de', .9)
    for i in range(7): B.tube([(-10.5 + i * 4.7, 0, -51), (-12.6 + i * 5.3, -2, -60), (-15.6 + i * 6.3, -1, -70)], [3.1, 3.7, 3.2], c if i % 2 else B.mat('#f3e2c2', .9))
def magnet():
    r = B.mat('#ea4336', .18, coat=1); B.cyl(1, 0, -7, 4.4, 20, steel()); p = [(3 + math.cos(PI - PI * i / 8) * 17, 0, -34 + math.sin(PI - PI * i / 8) * 17) for i in range(9)]; B.tube([(-14, 0, -46)] + p + [(20, 0, -46)], 7.6, r); [B.cyl(x, 0, -50.4, 8, 12, B.mat('#f3f7fb', .2, coat=.9, metal=.2), bevel=1.4) for x in (-14, 20)]
def hose():
    g = B.mat('#35b5a4', .35, coat=.6); B.ring(-4, 2, -26, 14, 5, g, rot=(PI / 2, .1, 0)); B.ring(-3, -4, -27, 13, 5, B.mat('#2c9d8e', .35, coat=.6), rot=(PI / 2, -.1, 0)); B.cyl(6, 0, -11, 9.4, 26, orange(), rot=(0, PI / 2 + .12, 0), bevel=3); B.cyl(26, 0, -13.4, 7, 18, yellow(), r2=11, rot=(0, PI / 2 + .12, 0)); B.cyl(36, 0, -14.6, 12, 3.4, iron(), rot=(0, PI / 2 + .12, 0), bevel=1)
def drill():
    y = yellow(); B.box(-1, 0, -24, 15, 15, 32, B.mat('#46536e', .4, coat=.4), 4.4, rot=(0, .12, 0)); B.box(-1, 0, -41, 21, 18, 8, B.mat('#35405a', .4), 3); B.box(4, 0, -4, 38, 21, 23, y, 7); boxes([(-9 + i * 5, -10.6, -4, 2.4, 2, 9) for i in range(3)], B.mat('#46536e', .5), .8); B.cyl(26, 0, -5.4, 7.4, 12, iron(), rot=(0, PI / 2, 0)); B.cyl(43, 0, -5.4, 4.6, 26, pale(), r2=.8, rot=(0, PI / 2, 0), bevel=.2); B.tube([(33 + i * 1.1, math.cos(i * 1.1) * (4.6 - i * .17), -5.4 + math.sin(i * 1.1) * (4.6 - i * .17)) for i in range(20)], .8, iron()); B.box(13, 0, -19, 5, 7, 8, B.mat('#e5482f', .3, coat=.8), 2)
def spanner():
    c = B.tint('col', '#f28a30', .25, coat=.8); B.flat(H.round_off([(-5, -23), (5, -23), (4.4, 6), (11, 14), (11, 26), (6, 33), (4, 24), (-4, 24), (-6, 33), (-11, 26), (-11, 14), (-4.4, 6)], 2, .2), 7, c, bevel=2)


# ---------------------------------------------------------------- the stations of the test track (ground z = 0; the camera looks down 12 degrees)
def stones(cols): return [B.mat(c, .9, bump=.4, bump_size=8) for c in cols]
def cave():
    r = stones(['#a7b0c4', '#97a1b8', '#b5bdce', '#8b96ae']); arch = lambda a, w, h: (math.cos(a) * w, h[0] + max(0, math.sin(a)) * h[1])
    B.flat([(-84, -2)] + [arch(PI - PI * i / 24, 84, (92, 98)) for i in range(25)] + [(84, -2)], 4, B.mat('#1a1e34', .95), y=26, bevel=.5)
    o = B.flat([(-112, -2)] + [arch(PI - PI * i / 24, 112, (96, 126)) for i in range(25)] + [(112, -2), (86, -2)] + [arch(PI * i / 24, 86, (92, 100)) for i in range(25)] + [(-86, -2)], 40, r[3], y=10, bevel=3)
    for i in range(13): a = PI * (i + .5) / 13; x, z = arch(a, 99, (94, 113)); B.rough(B.box(x, -12, z, 29, 17, 25, r[i % 3], 7, rot=(0, -a + PI / 2, 0)), 1.4, .07, i, 2)
    for k in (-1, 1):
        for i in range(3): B.rough(B.box(k * 99, -12, 15 + i * 29, 28, 18, 26, r[(i + (k > 0)) % 3], 7), 1.4, .07, 20 + i + k, 2)
    g = B.mat('#6fbf5a', .85, bump=.4, bump_size=12)
    for x, z, s in ((-70, 184, 14), (-50, 201, 10), (94, 122, 10), (62, 192, 11)): B.blob([(x, -14, z, s * .7), (x + s, -14, z - s * .3, s * .5), (x - s * .8, -15, z - s * .5, s * .5)], g, res=1.6)
    for x, w in ((-106, 18), (108, 15), (90, 9)): B.rough(B.box(x, -30, w * .3, w, w * .8, w * .7, r[1], w * .2), w * .06, .07, int(w), 2)
def post(): B.cyl(45, 0, 38, 7, 78, wood('#b9783c')); B.box(45, 0, 79, 50, 34, 9, wood('#e2ab68'), 3); B.tube([(45, 0, 40), (62, 0, 72)], 3, wood('#b9783c'))
def bench():
    for i in range(3): B.box(53, -12 + i * 12, 27, 116, 10, 7, wood('#d29a58'), 2.4)
    boxes([(x, -4, 11, 9, 28, 24) for x in (10, 96)], wood('#a86a34'), 2)
    for i in range(2): B.box(53, 18, 46 + i * 13, 116, 5, 10, wood('#d29a58'), 2)
    boxes([(x, 21, 36, 6, 5, 50) for x in (12, 94)], wood('#a86a34'), 1.6)
def mud():
    """A puddle of mud on the path, seen from above."""
    m = B.mat('#58351a', 1, bump=.3, bump_size=2); [setattr(B.ball(x, y, 0, 1, m), 'scale', (w, d, 2.4)) for x, y, w, d in ((24, 0, 62, 34), (-14, -6, 40, 24), (70, 8, 34, 22), (30, -20, 40, 18))]; [B.ball(x, y, 1.6, r, B.mat('#744a26', .9), sz=.4) for x, y, r in ((0, 4, 7), (46, -10, 9), (72, 10, 5), (18, -20, 5), (-30, -4, 5))]
def key(): B.ring(-7, 0, 0, 5, 2, B.tint('col', '#f2c230', .25, coat=.8), rot=FRONT); B.cyl(3.5, 0, 0, 1.7, 13, B.tint('col', '#f2c230', .25, coat=.8), rot=(0, PI / 2, 0), bevel=.5); boxes([(6, 0, -3, 2, 3, 5), (9.6, 0, -3.6, 2, 3, 6)], B.tint('col', '#f2c230', .25, coat=.8), .5)
def nail(): B.cyl(1, 0, 0, 1.7, 20, steel(), rot=(0, PI / 2, 0), r2=.9, bevel=.3); B.cyl(-10, 0, 0, 5, 2.6, steel(), rot=(0, PI / 2, 0), bevel=.8)
def flowerpot():
    m = B.mat('#d97443', .6, coat=.2, bump=.1); B.lathe([(0, 0), (21, 0), (23, 3), (29, 33), (0, 33)], m, 63, 0, 0, curve=False); B.lathe([(29, 0), (33, 1), (33, 11), (30, 12), (27, 11), (27, 5)], B.mat('#e88a56', .55, coat=.3), 63, 0, 32, curve=False); B.cyl(63, 0, 40, 27, 3, B.mat('#6a4226', .95, bump=.6), bevel=.5); B.ring(63, 0, 18, 26, 1.4, B.mat('#ffd98a', .5))
def bloom(): [B.ball(math.cos(i * TAU / 7) * 11.4, 0, math.sin(i * TAU / 7) * 11.4, 6.8, B.tint('col', '#f27aa8', .5, coat=.2), sy=.6) for i in range(7)]; B.ball(0, -3, 0, 7.4, B.mat('#ffd23a', .5, bump=.6, bump_size=40), sy=.8)
def planks():
    for i in range(4): B.box(22 + i * 24, 0, 83, 23.4, 9, 168, wood(['#d9a262', '#cf9452', '#dfab6c', '#c98d4b'][i]), 2.4); [B.cyl(22 + i * 24, -5, z, 1.7, 2, iron(), rot=FRONT, bevel=.4) for z in (18, 152)]
    B.box(58, 0, 170, 112, 20, 13, wood('#a86a34'), 4); B.box(58, 3, 6, 106, 16, 8, wood('#a86a34'), 2)
def road():
    """The race road with its flag; seen from above it lies on the path."""
    boxes([(56.5 + i * 13, -3, 180 - j * 20, 13, 1.6, 20) for i in range(4) for j in range(2) if (i + j) % 2 == 0], B.mat('#2f3240', .5, coat=.3)); boxes([(56.5 + i * 13, -3, 180 - j * 20, 13, 1.6, 20) for i in range(4) for j in range(2) if (i + j) % 2], B.mat('#ffffff', .5, coat=.3)); B.cyl(50, -1, 96, 4, 194, wood(), bevel=1.4); B.ball(50, -1, 195, 6, yellow()); B.cyl(50, -1, 3, 13, 6, iron(), bevel=2)
def lane():
    """A piece of road, 248 wide, from the line of the feet 26 down."""
    B.box(0, 0, 13, 248, 10, 30, B.mat('#69728a', .85, bump=.15, bump_size=14), 1); boxes([(-104 + i * 42, -5, 15, 24, 1, 4.6) for i in range(6)], B.mat('#fff6dc', .6), .5); boxes([(0, -5, z, 248, 1.6, 3) for z in (27, 0)], B.mat('#e9edf2', .6), .5)
def stairs():
    c = [B.mat(q, .7, coat=.15, bump=.08) for q in ('#98a5ba', '#a8b4c7')]
    for i in range(5): B.box(33 + i * 11, 0, 8.5 + 17 * i, 178 - i * 22, 40, 17, c[i % 2], 2); B.box(33 + i * 11, -1, 15.6 + 17 * i, 180 - i * 22, 42, 3.4, B.mat('#c3cddb', .7), 1.4)
    [B.cyl(118, 14, 85 + i * 0 + 21, 2, 42, steel()) for i in range(1)]; B.tube([(-52, 18, 48), (30, 18, 124), (120, 18, 128)], 2.6, orange()); [B.cyl(x, 18, z, 1.8, 40, steel()) for x, z in ((-52, 30), (30, 104))]
def pond():
    """The pond from above."""
    e = B.mat('#d8b27a', .9, bump=.3, bump_size=5); o = B.ball(0, 0, -1, 1, e); o.scale = (108, 66, 3); o = B.ball(0, 0, .6, 1, B.mat('#2c84b2', .95, bump=.12, bump_size=2)); o.scale = (97, 54, 3.4); q = [(math.cos(i * TAU / 17 + .2) * 102, math.sin(i * TAU / 17 + .2) * 60) for i in range(17)]
    for i, (x, y) in enumerate(q):
        if y < 34 or abs(x) > 60: B.rough(B.box(x, y, 3, 13 + i % 3 * 3, 11, 8, B.mat(['#b9bec8', '#a8aeba', '#c8ccd4'][i % 3], .85), 3), .9, .08, i, 2)
    for x, y in ((-44, 20), (50, -18)): B.cyl(x, y, 4.4, 12, 1.4, B.mat('#5fbf5a', .5, coat=.4), bevel=.5)
    B.ball(48, -18, 8, 4, B.mat('#ff9ac0', .5), sz=.8)
def reeds():
    for x, z, k in ((0, 40, .04), (6, 31, .16), (-6, 27, -.14)): B.tube([(x, 0, -10), (x + k * z, 0, z)], [1.8, 1.3], B.mat('#4f9a3e', .6)); B.cyl(x + k * z * 1.1, 0, z + 8, 3.4, 17, B.mat('#8a5630', .85), bevel=3)
    for k in (-1, 1): B.tube([(k * 2, 2, -10), (k * 8, 2, 12), (k * 17, 2, 25)], [2.4, 2.4, .4], B.mat('#5fae44', .6))
def hole():
    """A hole in the path with broken edges."""
    B.flat(H.round_off([(-46, 0), (58, 0), (48, -61), (-34, -61)], 2, .12), 8, B.mat('#7a5232', .95, bump=.6, bump_size=8), y=4, bevel=1.6); B.flat(H.round_off([(-38, -9), (50, -9), (41, -61), (-28, -61)], 2, .12), 6, B.mat('#2a180e', 1), y=0, bevel=1); s = stones(['#b7bcc6', '#a4aab6', '#c9cdd4'])
    for i in range(8): B.rough(B.box(-45 + i * 14.6, -5, 1 + (i % 2) * 2, 15, 9, 9, s[i % 3], 3), .9, .09, i, 2)
def brickwall():
    c = [B.mat(q, .8, bump=.2, bump_size=14) for q in ('#dc8a62', '#cf7450', '#e39a74')]; B.box(6, 1, 49, 58, 26, 96, B.mat('#e9d6c4', .9), 1); L = [[], [], []]
    for a in range(5):
        for x, w in (((-10.5, 30), (20, 27)) if a % 2 == 0 else ((-17, 17), (6, 26), (28, 14))): L[(a * 2 + int(x > 0)) % 3].append((x + 1, -3, 10 + a * 19, w - 1, 24, 17.4))
    [boxes(L[k], c[k], 2.4) for k in range(3)]; B.box(5, -2, 101, 74, 36, 11, B.mat('#f3dcc6', .7), 3)
def goal():
    B.cyl(99, 0, 89, 4, 182, wood(), bevel=1.4); B.ball(99, 0, 182, 6, yellow()); B.cyl(99, 0, 3, 14, 7, iron(), bevel=2); n = 14; vs = []
    for i in range(n + 1): x = i / n; [vs.append((103 + x * 48, math.sin(x * 5) * 3 - 1, 176 - x * 17 if k else 142 + x * 17)) for k in (0, 1)]
    me = bpy.data.meshes.new('f'); me.from_pydata(vs, [], [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(n)]); me.update(); o = B._add(me, B.mat('#e5482f', .5, coat=.3)); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = 2
def crate_belt():
    """The belt of the last picture, 572 wide: feet on z = 0."""
    B.box(0, 0, -10, 572, 40, 20, B.mat('#46536e', .45, coat=.3), 8); B.box(0, 0, -1.6, 566, 36, 3, orange(), 1.4); [B.cyl(-268 + i * 41, -20.6, -11, 6, 3, steel(), rot=FRONT) for i in range(14)]


# ---------------------------------------------------------------- the fair
def ring():
    """The big wheel without cabins, its middle in (0, 0), radius 104."""
    w = B.mat('#f6f8fc', .35, coat=.5); s = B.mat('#b9c6d8', .35, coat=.4)
    for y in (-7, 7): B.ring(0, y, 0, 104, 2.6, w, rot=FRONT); B.ring(0, y, 0, 75, 1.8, s, rot=FRONT); [B.cyl(math.cos(a) * 52, y, math.sin(a) * 52, 1.3, 104, s, rot=(0, PI / 2 - a, 0), bevel=.2) for a in [i * TAU / 10 for i in range(10)]]
    [B.cyl(math.cos(i * TAU / 10) * 104, 0, math.sin(i * TAU / 10) * 104, 2, 22, B.mat('#f5be2e', .3, coat=.6), rot=FRONT) for i in range(10)]; [B.ball(math.cos(i * TAU / 10 + .31) * 104, -10, math.sin(i * TAU / 10 + .31) * 104, 3.2, B.mat('#fff2b8', .3, glow=.5)) for i in range(10)]
def hub(): B.cyl(0, -10, 0, 13, 10, B.mat('#f5be2e', .3, coat=.7), rot=FRONT, bevel=3); B.star(0, -17, 0, 9, B.mat('#ffffff', .4, coat=.5), 4, .5, bevel=1)
def legs_(): s = B.mat('#aebccf', .4, coat=.4); [B.tube([(0, 10, 0), (k * 66, 14, -138)], 4.2, s) for k in (-1, 1)]; [B.box(k * 66, 12, -134, 26, 24, 9, B.mat('#8c9bb2', .6), 2.4) for k in (-1, 1)]; B.cyl(0, 14, -78, 2.2, 76, s, rot=(0, PI / 2, 0))
def cabin():
    """One cabin hanging from (0, 0)."""
    m = B.tint('col', '#e8604a', .3, coat=.7); B.box(0, 0, -13, 24, 20, 13, m, 5); B.box(0, 0, -3, 20, 16, 12, B.mat('#e2f3fb', .15, coat=.9), 2); B.lathe([(15, 0), (13, 3), (5, 8), (0, 10)], m, 0, 0, 1); B.ball(0, 0, 12, 2, B.mat('#ffd84a', .3))
def stage():
    """The stage: 576 wide, its floor on z = 0."""
    boxes([(-280 + i * 40, -10 - (i % 2) * .3, -2, 39, 60, 9) for i in range(15)], wood('#dca765'), 1.4); B.box(0, 14, -36, 576, 20, 62, B.mat('#a83a36', .8), 0); c = ['#e8604a', '#f5be2e', '#4a97dc', '#5cae58', '#b06cc8', '#f28ab0']
    for i in range(15): H.puff(H.round_off([(-19, 0), (19, 0), (0, -21)], 2, .16), 2.4, B.mat(c[i % 6], .5, coat=.3), mid=(0, -7), flat=.6, x=-268 + i * 40, y=-40, z=-6)
    B.box(0, -40, -4, 576, 4, 6, B.mat('#fff2d8', .5), 1.6)


# ---------------------------------------------------------------- names, boxes, how far the camera looks down
SM, BIG, WAY = (-60, -34, 70, 80), (-128, -20, 128, 260), (-128, -66, 128, 60)
P = {  # name: (what, box, pitch, px)
    'rb_head': (head, (-70, -8, 70, 84), 5, 2.), 'rb_aerial': (aerial, (-12, -4, 12, 32), 5, 2.), 'rb_body': (body, (-64, -60, 64, 60), 5, 2.), 'rb_neck': (neck, (-24, 90, 24, 122), 5, 2.), 'rb_shoulder': (shoulder, (-18, -18, 18, 18), 5, 2.), 'rb_hand': (hand, (-13, -13, 13, 13), 5, 2.), 'rb_claw': (claw, (-20, -26, 20, 6), 5, 2.), 'rb_tube': (tube_, (-12, -46, 12, 6), 5, 2.), 'rb_shin': (shin, (-14, -48, 14, 8), 5, 2.), 'rb_knee': (knee, (-14, -14, 14, 14), 5, 2.), 'rb_hip': (hip, (-50, -14, 50, 14), 5, 2.), 'rb_shoe': (shoe, (-26, -8, 34, 26), 5, 2.),
    'rb_wheel': (wheel, (-31, -31, 31, 31), 4, 2.), 'rb_chassis': (chassis, (-54, 8, 54, 68), 5, 2.), 'rb_boat': (boat, (-96, -8, 96, 68), 9, 2.), 'rb_spring': (spring, (-20, -54, 20, 6), 5, 2.), 'rb_foot': (foot, (-24, -6, 24, 18), 7, 2.), 'rb_stand': (stand, (-46, -10, 46, 66), 7, 2.),
    'rb_lamp': (lamp, (-28, -8, 28, 56), 5, 2.4), 'rb_lamp~on': (lambda: lamp(True), (-28, -8, 28, 56), 5, 2.4), 'rb_camera': (camera, (-36, -8, 36, 58), 5, 2.4), 'rb_speaker': (speaker, (-40, -8, 40, 58), 5, 2.4), 'rb_radar': (radar, (-20, -8, 20, 32), 5, 2.4), 'rb_dish': (dish, (-38, -30, 38, 40), 5, 2.4), 'rb_mop': (mop, (-24, -80, 34, 38), 5, 2.4), 'rb_magnet': (magnet, (-28, -62, 34, 10), 5, 2.4), 'rb_hose': (hose, (-28, -50, 46, 8), 5, 2.4), 'rb_drill': (drill, (-22, -52, 62, 14), 5, 2.4), 'rb_spanner': (spanner, (-16, -28, 16, 38), 5, 2.4),
    'rs_cave': (cave, (-128, -12, 128, 232), 6, 1.4), 'rs_post': (post, (10, -8, 80, 92), 10, 1.5), 'rs_bench': (bench, (-14, -12, 120, 72), 12, 1.5), 'rs_mud': (mud, (-60, -30, 112, 30), 20, 1.4), 'rs_key': (key, (-16, -10, 16, 10), 5, 2.), 'rs_nail': (nail, (-16, -8, 16, 8), 5, 2.), 'rs_pot': (flowerpot, (24, -10, 102, 56), 12, 1.6), 'rs_bloom': (bloom, (-22, -22, 22, 22), 5, 1.8), 'rs_planks': (planks, (-4, -6, 120, 184), 6, 1.4), 'rs_flag': (road, (30, -12, 116, 208), 6, 1.4), 'rs_lane': (lane, (-128, -8, 128, 34), 4, 1.4), 'rs_stairs': (stairs, (-62, -12, 130, 150), 8, 1.4), 'rs_pond': (pond, (-116, -36, 116, 36), 27, 1.4), 'rs_reeds': (reeds, (-24, -14, 24, 62), 5, 1.6), 'rs_hole': (hole, (-60, -68, 72, 16), 5, 1.4), 'rs_bricks': (brickwall, (-38, -10, 48, 116), 9, 1.4), 'rs_goal': (goal, (78, -12, 160, 192), 6, 1.4), 'rs_belt': (crate_belt, (-290, -26, 290, 6), 6, 1.3),
    'rf_ring': (ring, (-112, -112, 112, 112), 4, 1.7), 'rf_hub': (hub, (-16, -16, 16, 16), 4, 1.7), 'rf_legs': (legs_, (-86, -146, 86, 8), 4, 1.5), 'rf_cabin': (cabin, (-18, -24, 18, 16), 5, 1.8), 'rf_stage': (stage, (-290, -72, 290, 10), 8, 1.4),
}


def run(out, names=None, k=1.):
    for n in names or P:
        f, b, p, px = P[n]; B.render(n, f, out, outline=.9, box=b, pitch=p, px=px * k, light=.96); print(n, flush=True)
if __name__ == '__main__':
    run(sys.argv[1], sys.argv[2].split(',') if len(sys.argv) > 2 else None)
    if len(sys.argv) > 3: B.look(sys.argv[1], sys.argv[2].split(','), sys.argv[3], cols=6, cell=200)
