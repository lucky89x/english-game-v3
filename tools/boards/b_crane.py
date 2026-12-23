"""The things of Quayside Crane: furniture, cargo, boats, the rooms of the house, the crane. Everything stands on (0, 0) with its front at y = 0, so the game puts a picture where the thing stands.
  tools/boards/blend.sh tools/boards/b_crane.py <folder> [names,… | all] [sheet.jpg]"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random, b3d as B, harbour_kit as H
PI, TAU = math.pi, 2 * math.pi
def M(c, r=.4, coat=.4, **k): return B.mat(c, r, coat=coat, **k)
def wood(c='#cf8a48'): return B.mat(c, .5, coat=.35, bump=.12, bump_size=5, second=B.darker(c, .1))
OAK, NUT, WHITE, STEEL, GOLD = '#d9994f', '#a9672f', '#fffaf0', '#cdd8e4', '#ffc93a'
def bx(x, z, w, h, d, m, r=2., y=0, **k): return B.box(x, y + d / 2, z + h / 2, w, d, h, m, r, **k)      # x: middle, z: foot, y: front
def disc(x, z, r, d, m, y=0, bevel=.8): return B.cyl(x, y + d / 2, z, r, d, m, rot=(PI / 2, 0, 0), bevel=bevel)
def knob(x, z, r=1.4, y=-1, m=None): return B.ball(x, y, z, r, m or M(GOLD, .3, metal=.4))


# ---------------------------------------------------------------- furniture
def cooker():
    bx(0, 2, 43, 38, 24, M(WHITE), 3); bx(0, 0, 39, 4, 20, M('#6a6470'), 1, y=2); bx(0, 6, 33, 21, 2, M('#4a4654', .3), 3, y=-1); bx(0, 9, 26, 13, 1, B.mat('#ff9a3a', .2, coat=1, glow=.9), 2.4, y=-1.6); B.tube([(-14, -3, 29), (14, -3, 29)], 1.2, M(STEEL, .25, metal=.5))
    for x in (-15, -7.5, 7.5, 15): disc(x, 35, 2.3, 2, M('#e2503a'), y=-1.6)
    bx(0, 40, 43, 2.4, 24, M('#5b5866', .3), 1); bx(0, 42, 43, 7, 3, M(WHITE), 1.4, y=21); B.lathe([(0, 0), (8, 0), (9, 2), (9, 9), (0, 9)], M('#e2503a', .25, coat=.9), -9, 11, 42); B.lathe([(9.4, 9), (6, 11.4), (0, 12)], M('#e2503a', .25, coat=.9), -9, 11, 42); knob(-9, 55, 1.8, 11)
def sink():
    bx(0, 2, 43, 33, 24, M('#7fc4d6'), 2.4); bx(0, 34, 46, 4, 26, M(WHITE, .25, coat=.8), 1.6, y=-1)
    for s in (-1, 1): bx(s * 10.4, 5, 19, 26, 1.6, M('#93d2e2'), 2.4, y=-1.2); knob(s * 3.4, 20, 1.5, -2)
    m = M(STEEL, .15, metal=.7); B.tube([(9, 14, 38), (9, 14, 49), (6, 12, 53), (0, 10, 53), (-2, 9, 49)], 1.9, m); B.ball(9, 14, 39, 3, m); B.cyl(-13, 12, 43, 3.6, 9, M('#ff9ac0', .3, coat=.8)); B.cyl(-13, 12, 49, 1.2, 4, M(WHITE))
def table():
    m = wood(OAK); bx(0, 32, 58, 5, 28, m, 2); bx(0, 27, 48, 5, 20, wood(NUT), 1.4, y=3)
    for x in (-23, 23): B.cyl(x, 5, 15, 2.6, 30, wood(NUT), r2=3.2)
    for x in (-23, 23): B.cyl(x, 24, 15, 2.4, 30, wood(NUT), r2=3)
    bx(0, 37, 26, .6, 28.6, M('#ff7a6a', .8, stripes=('#fff4e6', .16, 'X')), .2); bx(0, 30.4, 26, 7, .6, M('#ff7a6a', .8, stripes=('#fff4e6', .16, 'X')), .2, y=-.7)
def sofa():
    c, d = B.mat('#f0684c', .85, bump=.1), B.mat('#ff8a6c', .85, bump=.1); bx(0, 6, 72, 38, 12, c, 6, y=20); bx(0, 5, 70, 14, 30, c, 4)
    for s in (-1, 1): bx(s * 33, 4, 12, 28, 30, c, 5.4); bx(s * 14, 17, 27, 9, 24, d, 4, y=0); bx(s * 14, 26, 25, 16, 8, d, 4, y=15); B.cyl(s * 31, 4, 2, 2.4, 5, wood(NUT))
    H.puff([(-7, -7), (7, -7), (7, 7), (-7, 7)], 4, M('#ffd35a', .8, coat=0), y=9, x=-20, z=32, rot=(-.2, .3, 0))
def tv():
    bx(0, 1, 50, 17, 22, wood(OAK), 2); [bx(s * 12, 4, 21, 11, 1.4, wood('#e6ab62'), 1.6, y=-1) for s in (-1, 1)]; [knob(s * 4, 9.5, 1.3, -1.6) for s in (-1, 1)]; bx(0, 18, 18, 2, 12, M('#3a3f4c'), 1, y=5); bx(0, 20, 5, 4, 3, M('#3a3f4c'), 1, y=9)
    bx(0, 23, 52, 34, 5, M('#33384a', .3), 2.6, y=8); bx(0, 25.4, 46, 28, 1, B.mat('#7fdcff', .15, coat=1, glow=.5), 1.2, y=7.4); bx(0, 25.6, 45, 9, 1, B.mat('#7fd46a', .3, glow=.4), 1, y=7); disc(13, 45, 4, .8, B.mat('#fff0a0', .3, glow=1), y=6.8); B.ball(-9, 7, 34, 5, B.mat('#ff9a5a', .3, glow=.3), sy=.2)
def chest():
    m = wood('#c07a3c'); bx(0, 3, 47, 38, 24, m, 2); bx(0, 41, 52, 3.4, 27, wood('#de9e5a'), 1.4, y=-1.4); [bx(s * 20, 0, 5, 5, 20, m, 1, y=1) for s in (-1, 1)]
    for i in range(3): bx(0, 5 + i * 11.8, 40, 10, 2, wood('#e0a35e'), 2, y=-1.4); [knob(s * 10, 10 + i * 11.8, 1.6, -2.4) for s in (-1, 1)]
def bath():
    w = M('#ffffff', .15, coat=1); a = B.lathe([(0, 5), (24, 5), (33, 10), (38, 28), (40, 31), (37, 32), (34, 28), (30, 26), (0, 26)], w, 0, 0, 0); a.scale = (1, .42, 1); a.location.y = 17; [B.ball(s * 24, 8, 3, 3.6, M(GOLD, .2, metal=.6)) for s in (-1, 1)]
    r = random.Random(2)
    for i in range(16): B.ball(-26 + i * 3.4, 15 + r.uniform(-7, 6), 30 + r.uniform(0, 2.4), r.uniform(3.4, 5.6), M('#f4fbff', .2, coat=.8))
    m = M(STEEL, .15, metal=.7); B.tube([(-35, 22, 30), (-35, 22, 42), (-31, 20, 45), (-26, 18, 44), (-25, 17, 40)], 2, m); y = M('#ffd21f', .3, coat=.8); B.ball(17, 8, 37, 5.4, y, sx=1.15, sz=.8); B.ball(20, 7, 43, 3.9, y); B.cyl(24.4, 6, 42.6, 1.6, 3.4, M('#ff8a1e'), r2=.6, rot=(0, PI / 2, 0)); B.ball(21, 3.4, 44.2, .8, M('#20242c', .2))
def bed():
    m = wood(OAK); bx(-38, 0, 7, 46, 34, m, 2.6); bx(38, 0, 6, 30, 34, m, 2.4); bx(0, 8, 74, 8, 32, wood(NUT), 1.4, y=1); bx(0, 15, 71, 11, 31, M(WHITE, .8, coat=0), 4, y=1); H.puff([(-9, -5), (9, -5), (9, 5), (-9, 5)], 7, M('#ffffff', .8, coat=0), y=16, x=-24, z=30)
    q = B.mat('#5fa8ec', .85, bump=.08, spots=('#e4f3ff', .16, .24)); bx(11, 13.4, 48, 16, 34, q, 4, y=-.4); bx(-12.4, 14, 5, 15.6, 34.4, M('#ffffff', .8, coat=0), 2, y=-.6)
def desk():
    m = wood(OAK); bx(0, 36, 57, 4, 27, m, 1.6); bx(-24, 0, 4, 36, 23, wood(NUT), 1.4, y=2); bx(16, 0, 21, 36, 23, wood('#c07a3c'), 1.6, y=1); [bx(16, 3 + i * 11, 17, 9.4, 1.6, wood('#e6ab62'), 1.8, y=-.6) for i in range(3)]; [knob(16, 7.6 + i * 11, 1.4, -1.6) for i in range(3)]; bx(-4, 30, 20, 6, 2, wood(NUT), 1.2, y=1)
def fridge():
    m = M('#d8f1f5', .2, coat=.9); bx(0, 2, 38, 45, 26, m, 4.6); bx(0, 47.6, 38, 24, 26, m, 4.6); bx(0, 0, 33, 4, 20, M('#6d7f8a'), 1, y=3); s = M(STEEL, .15, metal=.7); B.tube([(13, -3, 52), (13, -3, 65)], 1.5, s); B.tube([(13, -3, 28), (13, -3, 43)], 1.5, s)
    B.flat(H.star_pts(4, .5), 1.4, M('#ff6a5a'), y=-1.4, x=-9, z=60); disc(-2, 38, 3, 1.4, M('#ffc93a'), y=-1.6); B.flat(H.heart_pts(3), 1.4, M('#5fbf6a'), y=-1.4, x=-11, z=34)
def chair():
    m = wood('#d9994f'); [B.box(x, y, 12.5, 4, 4, 25, m, 1.2) for x in (-11.5, 11.5) for y in (3, 21)]; bx(0, 22, 28, 4.4, 24, m, 1.6); [B.box(x, 22, 37, 4, 4, 28, m, 1.2) for x in (-11.5, 11.5)]; [bx(0, z, 22, 5, 3, m, 1.4, y=20.6) for z in (33, 43)]; bx(0, 26, 25, 4, 21, M('#ffcf4a', .8, coat=0), 2, y=1)
def armchair():
    c, d = B.mat('#3fae90', .85, bump=.1), B.mat('#62cdae', .85, bump=.1); bx(0, 6, 36, 42, 12, c, 8, y=20); bx(0, 5, 40, 14, 30, c, 4); bx(0, 18, 25, 8.6, 25, d, 4); bx(0, 27, 24, 17, 8, d, 5, y=14)
    for s in (-1, 1): bx(s * 18, 4, 10, 28, 30, c, 4.8); B.cyl(s * 16, 4, 2, 2.4, 5, wood(NUT))
def dishwasher():
    bx(0, 2, 39, 39, 25, M('#e4ebf2', .25, coat=.7), 3); bx(0, 40, 41, 3.6, 27, wood(OAK), 1.4, y=-1); bx(0, 31, 36, 7, 1.4, M('#6f8fc0', .3), 1.6, y=-1); disc(12, 34.6, 2.4, 1.4, B.mat('#7dffa0', .2, glow=1.4), y=-2); [bx(-12 + i * 5, 33.4, 3, 2.4, 1, M(WHITE), .6, y=-1.8) for i in range(3)]; bx(0, 5, 34, 23, 1.4, M('#f2f6fa', .25, coat=.7), 2.4, y=-1); B.tube([(-12, -3, 26), (12, -3, 26)], 1.4, M('#8fa2b6', .15, metal=.6))
def bookcase():
    m = wood('#b8702f'); bx(0, 0, 40, 69, 3, wood('#8e5424'), 1, y=17); [bx(s * 18.6, 0, 3.4, 69, 20, m, 1.2) for s in (-1, 1)]; [bx(0, z, 40, 3, 20, m, 1.2) for z in (1, 23, 45, 66.6)]; r = random.Random(4); C = ['#f0523e', '#3f9ae8', '#ffc62f', '#45b862', '#b064d8', '#ff8f3a']
    for k, z in enumerate((4, 26, 48)):
        x = -16; i = k
        while x < 12: w = r.uniform(3.4, 5); h = r.uniform(13, 17); bx(x + w / 2, z, w - .3, h, 11, M(C[i % 6], .6), .8, y=3); bx(x + w / 2, z + h * .7, w - .1, 1.4, 11.2, M('#fff4dc'), .3, y=2.8); x += w; i += 1
    B.ball(13, 8, 30, 4, M('#5fb8f0', .3)); B.lathe([(0, 0), (3, 0), (3.6, 5), (0, 5)], M('#e2674a'), 13.4, 8, 48); B.ball(13.4, 8, 56, 4.4, M('#4fb850', .7))
def bike():
    t, f = M('#33363f', .6), M('#f0402f', .2, coat=1); s = M(STEEL, .2, metal=.6)
    for x in (-14, 14):
        B.ring(x, 5, 10, 8.8, 1.7, t, rot=(PI / 2, 0, 0)); B.ring(x, 5, 10, 7.2, .5, s, rot=(PI / 2, 0, 0)); [B.tube([(x - math.cos(a) * 7, 5, 10 - math.sin(a) * 7), (x + math.cos(a) * 7, 5, 10 + math.sin(a) * 7)], .3, s) for a in [i * PI / 5 for i in range(5)]]; B.ball(x, 4, 10, 1.7, s)
    for p in ([(-14, 5, 10), (-6, 5, 24), (8, 5, 25), (0, 5, 10), (-14, 5, 10)], [(-6, 5, 24), (0, 5, 10)], [(14, 5, 10), (8, 5, 28)]): [B.tube([p[i], p[i + 1]], 1.5, f) for i in range(len(p) - 1)]
    B.tube([(-6, 5, 24), (-7, 5, 28)], 1, s); B.ball(-8, 5, 29, 3.4, t, sx=1.6, sy=.8, sz=.5); B.tube([(8, 5, 28), (9, 5, 32), (13, 3, 33), (14, 2, 30)], 1.1, s); B.ball(14, 2, 29.4, 1.7, t); disc(0, 10, 3.4, 1, s, y=2.4)
def lamp(): B.lathe([(0, 0), (8.6, 0), (8.6, 2), (3, 4), (1.7, 6), (1.7, 18), (0, 18)], M(GOLD, .3), 0, 9, 0); B.lathe([(12.6, 0), (7, 17), (6, 17), (11.6, 0)], B.mat('#ffb04a', .6, glow=.35), 0, 9, 17); B.ball(0, 9, 20, 5, B.mat('#fff4c0', .3, glow=2)); B.ring(0, 9, 17.4, 12.4, .9, M('#fff2da')); B.ball(0, 9, 35, 1.4, M(GOLD, .3))
def plant():
    B.lathe([(0, 0), (8, 0), (10.6, 12), (11.4, 12), (11.4, 15), (0, 15)], M('#e8693e', .4, coat=.5), 0, 10, 0); B.ring(0, 10, 6, 9.6, .9, M('#ffd7a0'))
    for i, (a, l) in enumerate(((-1, 15), (1, 15), (-.55, 20), (.55, 20), (0, 23), (-.25, 14), (.3, 13))): y = 10 - (i > 4) * 5; B.group(lambda l=l, i=i: H.puff(H.round_off([(0, 0), (4.6, l * .45), (0, l), (-4.6, l * .45)], 3, .2), 1.6, M('#3fae4c' if i % 2 else '#5cc85a', .35, coat=.6)), 0, y, 14, 1, (0, a, 0))
def bowl():
    B.lathe([(0, 0), (6, 0), (6, 2), (12, 6), (16, 14), (14.6, 14), (10, 7), (0, 5)], B.mat('#3f8ee0', .2, coat=.9, stripes=('#ffffff', .1, 'Z')), 0, 16, 0)
    for x, y, z, c in ((-7, 12, 14, '#ff4a34'), (1, 10, 15, '#ffa22a'), (8, 13, 14, '#8bd04a'), (-3, 18, 17.6, '#ffd23a'), (5, 19, 18, '#ff4a34')): B.ball(x, y, z, 5, M(c, .2, coat=.9))
def clockp():
    r = M('#ff5468', .22, coat=.9); disc(0, 14, 12.6, 9, r, bevel=2.4); disc(0, 14, 10, 1, M(WHITE), y=-.8, bevel=.3); k = M('#3a2a34'); B.tube([(0, -1.4, 14), (0, -1.4, 21)], .8, k); B.tube([(0, -1.4, 14), (5, -1.4, 11.6)], .9, k); [disc(math.sin(a) * 8.2, 14 + math.cos(a) * 8.2, .8, .6, k, y=-1.2, bevel=.1) for a in [i * PI / 2 for i in range(4)]]
    for s in (-1, 1): B.ball(s * 8, 5, 27, 5, M(GOLD, .2, metal=.4), sz=.75, rot=(0, s * .6, 0)); B.tube([(s * 7, 5, 4), (s * 10, 4, 0.6)], 1.7, M(GOLD, .2, metal=.4))
    B.tube([(-3, 5, 28), (0, 5, 31), (3, 5, 28)], 1, M(GOLD, .3))
def computer():
    m = M('#3c4658', .3); bx(0, 8, 37, 24, 3.4, m, 2, y=8); bx(0, 10, 32.6, 19, 1, B.mat('#74d8ff', .2, coat=1, glow=.55), 1, y=7.4); [bx(-7 + i * 1.5, 23 - i * 4, 14 - i * 3, 1.8, .8, B.mat('#ffffff', .3, glow=.6), .5, y=6.9) for i in range(3)]; B.ball(9, 7, 16, 3.6, B.mat('#ffd04a', .3, glow=.4), sy=.2); bx(0, 3, 5, 6, 3, m, 1, y=9); bx(0, 0, 16, 2, 9, m, 1, y=7); bx(-2, 0, 26, 2.4, 7, M('#e9eef5'), 1, y=-1); B.ball(15, 2, 1.6, 2.6, M('#e9eef5'), sz=.6)
def teddy():
    m, l = B.mat('#c9843e', .9, bump=.5, bump_size=16), B.mat('#f2cd94', .9, bump=.4, bump_size=16); B.ball(0, 10, 9.6, 9.4, m, sy=.85); B.ball(0, 3, 9.4, 6, l, sy=.4); B.ball(0, 9, 23, 8.8, m, sx=1.08, sy=.9)
    for s in (-1, 1): B.ball(s * 7.4, 10, 30, 3.6, m); B.ball(s * 7.2, 7.4, 30, 2.1, l); B.ball(s * 10.6, 6, 11.4, 3.4, m, sz=1.6, rot=(0, -s * .5, 0)); B.ball(s * 6.6, 3, 3.6, 4.4, m); B.ball(s * 6.6, -1, 3.6, 2.6, l, sy=.3); H.eye(s * 3.4, 1.4, 24.4, 1.9) if False else B.ball(s * 3.4, 1.2, 24.6, 1.25, M('#2a1a10', .1))
    B.ball(0, 1.6, 20.6, 3.8, l, sy=.7, sz=.85); B.ball(0, -1.4, 21.8, 1.5, M('#3a2010', .2)); B.ball(0, .4, 15.4, 2, M('#e8402f')); [B.ball(s * 3.4, .8, 15.4, 2.6, M('#e8402f'), sy=.5) for s in (-1, 1)]
def cat():
    m, w = B.mat('#ff9d3e', .8, bump=.25, bump_size=14, stripes=('#f07f1e', .14, 'X')), B.mat('#fff4e2', .85); o = B.mat('#ff9d3e', .8, bump=.2, bump_size=14); B.ball(3, 9, 9, 11.4, m, sx=1.15, sy=.8, sz=.86); B.ball(-7.4, 6, 18, 8.6, o, sy=.86, sz=.94); B.ball(-8, .6, 15.4, 4.2, w, sy=.6, sz=.8)
    for s in (-1, 1): B.cyl(-7.4 + s * 5.4, 6, 26.4, 3.4, 7, o, r2=.5, bevel=.4, rot=(0, s * .3, 0)); B.ball(-7.4 + s * 3.4, -1.2, 19.4, 1.5, M('#2a2018', .1)); B.ball(-2 + s * 3.4, 1.6, 2, 3, w, sx=.9)
    B.ball(-8, -2.4, 16.8, 1, M('#ff7a8a')); B.tube([(14, 12, 7), (20, 11, 8), (21, 10, 16), (17, 10, 21), (18, 10, 25)], 2.5, m); B.ball(18, 10, 25.4, 2.6, w); B.ring(-6.6, 6, 11.4, 6.4, 1.2, M('#3f9ae8'), rot=(.2, .2, 0))
def cake():
    B.lathe([(0, 0), (16, .6), (16, 1.8), (0, 1.8)], M('#ffffff', .15, coat=.9), 0, 16, 0); B.cyl(0, 16, 6, 13, 8.6, M('#f7a6bf', .5), bevel=1.6); B.cyl(0, 16, 11, 13.1, 2, M('#fff4e2'), bevel=.8); B.cyl(0, 16, 15, 13, 6.6, M('#f7a6bf', .5), bevel=1.6); B.cyl(0, 16, 18.6, 13.6, 3, M('#fffaf4', .3, coat=.6), bevel=1.4)
    for i in range(12): a = i * TAU / 12; B.ball(math.cos(a) * 12.6, 16 + math.sin(a) * 12.6, 16.4 - (i % 2) * 1.6, 2, M('#fffaf4', .3, coat=.6), sz=1.4)
    for x, y in ((-7, 14), (0, 9), (7, 14)): B.cyl(x, y, 23.6, 1.1, 7, M('#58b0f0', stripes=('#ffffff', .4, 'Z'))); B.ball(x, y, 28.6, 1.4, B.mat('#ffc83a', .4, glow=2.4), sz=1.6)
    for i in range(5): B.ball(-10 + i * 5, 4.6 + abs(i - 2) * 1.2, 20.6, 1.9, M('#ff3a4a', .2, coat=.9))
def boxp():
    c = B.mat('#dfa65e', .85, bump=.1); bx(0, 0, 30, 28, 24, c, 1.4); bx(0, 0, 6, 28.3, 24.6, M('#f4d29a', .5), .4, y=-.3); bx(-9, 4, 7, 6, .6, M('#a8703a', .9), .3, y=-.4); [bx(9, 4 + i * 2.4, 8, 1, .6, M('#a8703a', .9), .2, y=-.4) for i in range(3)]


# ---------------------------------------------------------------- cargo
def sack():
    m = B.mat('#f0d9a4', .95, bump=.35, bump_size=14); B.rough(B.box(0, 7, 6.6, 24, 13, 12.6, m, 5.6), .5, .16, 3); [B.box(s * 13, 7, 6.6 + k * 3, 4, 9, 3.4, m, 1.2, rot=(0, -s * k * .35, 0)) for s in (-1, 1) for k in (-1, 0, 1)]; [B.box(s * 11, 6.8, 6.6, 1.2, 12, 10, M('#c98a3c', .8), .5) for s in (-1, 1)]; B.ball(0, .7, 6.6, 3.6, M('#4fae48', .7), sy=.25); B.tube([(0, -.5, 4), (0, -.7, 9)], .5, M('#e8f4d0'))
def crate():
    m, d = wood('#e6ac62'), wood('#b87434'); bx(0, .5, 22, 16, 18, d, .8, y=1); [bx(0, z, 24, 3.6, 2, m, .9) for z in (0, 13.4)]; [bx(s * 10.2, 0, 3.6, 17, 2.4, m, .9, y=-.4) for s in (-1, 1)]; B.box(0, .6, 8.5, 21, 1.6, 3, m, .8, rot=(0, -.52, 0)); [bx(0, 16, 24, 1.4, 4.6, m, .5, y=y) for y in (0, 5, 10, 15)]
def pig(awake):
    m, d = M('#ffb3c2', .5), M('#f58aa2', .45); B.ball(5, 10, 13, 13.6, m, sx=1.2, sy=.85, sz=.86); [B.cyl(x, y, 3, 2.9, 6, d) for x in (-5, 13) for y in (4, 16)]; B.ball(-9, 5, 15, 9.8, m, sy=.86); B.cyl(-13, -3.4, 12.6, 4.6, 4, d, rot=(PI / 2, 0, -.2), bevel=1.2); [B.ball(-13.4 + s * 1.7, -5.8, 12.6, .9, M('#9a3a52')) for s in (-1, 1)]
    for s in (-1, 1): B.cyl(-8.6 + s * 5.6, 5, 25, 3.6, 7.6, d, r2=.6, bevel=.4, rot=(.3, s * .4, 0))
    for x in (-13.6, -5.4): (B.ball(x, -2.6, 17.4, 2.1, M('#ffffff', .1)), B.ball(x - .2, -4.3, 17.4, 1.2, M('#2a1a10', .1))) if awake else B.tube([(x - 2, -3, 17.4), (x, -3.6, 16.4), (x + 2, -3, 17.4)], .6, M('#8a3a4e'))
    B.tube([(20, 12, 15), (23, 12, 17), (22, 12, 20), (20, 12, 18), (23, 12, 15)], 1.1, d)
def ducks():
    w = M('#fffbf0', .6)
    for x in (-9, 9): B.ball(x + 1, 9, 12.4, 8, w, sx=1.1, sy=.85, sz=.8); B.ball(x - 4.6, 7, 21, 5, w); B.ball(x - 10, 6, 20.4, 2.8, M('#ff9a1e'), sx=1.2, sy=.8, sz=.45); B.ball(x - 6.6, 2.6, 22, .95, M('#20242c', .1)); B.ball(x + 9, 9, 15, 2.6, w, sx=1.3); B.ball(x + 2, 2.4, 13, 4.6, M('#f2e8d2', .6), sy=.3, sz=.7)
    m = wood('#dfa058'); [bx(0, z, 40, 4, 2, m, .9) for z in (0, 5)]; [bx(s * 18, 0, 3.4, 10, 2.4, m, .8, y=-.4) for s in (-1, 1)]; bx(0, 0, 38, 7, 16, wood('#a8682e'), .8, y=2)
def goat():
    w = B.mat('#fffaf0', .9, bump=.4, bump_size=12); [B.cyl(x, y, 5, 1.9, 10, M('#e6dcc8', .8)) for x in (-5, 13) for y in (4, 13)]; [B.ball(x, y, 1.2, 2, M('#6a5a4a'), sz=.6) for x in (-5, 13) for y in (4, 13)]; B.ball(4, 9, 15, 12, w, sx=1.2, sy=.75, sz=.72); B.tube([(-6, 7, 17), (-10, 6, 24)], 4.4, w); B.ball(-11, 4.4, 26, 6.2, w, sx=1.05); B.ball(-15.4, 1.6, 23.4, 3.6, M('#f6e4d0', .8), sx=1.1, sz=.85)
    for s in (-1, 1): B.tube([(-10 + s * 2.6, 5, 31), (-9 + s * 3.4, 6, 35), (-5 + s * 3.4, 7, 37)], 1.5, M('#b0956a'), r2=.6); B.ball(-8 + s * 5.6, 5, 27, 3, w, sx=1.3, sy=.4, sz=.55, rot=(0, .5, 0))
    B.ball(-13, -1.6, 27, 1.1, M('#20180f', .1)); B.cyl(-14.4, 2, 18.6, 1.7, 5.6, M('#e0d4bc', .9), r2=.3, rot=(PI, 0, 0)); B.ball(18.6, 9, 20, 2.4, w, sz=1.4, rot=(0, .6, 0))
def hay():
    m = B.mat('#f5cf52', .95, bump=1., bump_size=14, stripes=('#e3b232', .5, 'Z')); o = bx(0, 0, 36, 26, 22, m, 4); [bx(x, -.2, 2.2, 26.6, 22.8, M('#c8482f', .8), .8, y=-.4) for x in (-8, 8)]; r = random.Random(1); [B.tube([(x, r.uniform(-1, 1), z), (x + r.uniform(-5, 5), -1, z + r.uniform(1, 4))], .45, M('#ffe07a', .9)) for x, z in [(r.uniform(-16, 14), r.uniform(3, 24)) for _ in range(22)]]
def milk():
    for x in (-8.6, 8.6): B.lathe([(0, 0), (7.6, 0), (7.8, 1), (7.8, 16), (4.8, 20), (4.8, 24), (6, 25), (0, 25)], M('#d4dee8', .2, metal=.5), x, 8, 0); B.lathe([(6.2, 25), (6.2, 27.6), (3, 29), (0, 29)], M('#4a9ae8'), x, 8, 0); B.ring(x, 8, 9, 7.7, 1.4, M('#4a9ae8')); [B.ring(x + s * 7.6, 8, 18, 2.2, .8, M('#9fb0c0', .2, metal=.5), rot=(PI / 2, 0, 0)) for s in (-1, 1)]
def eggs():
    B.lathe([(0, 0), (11, 0), (16, 11), (17, 13), (15, 13), (0, 8)], B.mat('#c98a42', .8, bump=.7, bump_size=10, stripes=('#a86a2c', .32, 'Z')), 0, 17, 0); B.ring(0, 17, 13, 16.4, 1.7, M('#a86a2c', .8)); [B.ball(x, y, z, 4.6, M(c, .4), sz=1.25) for x, y, z, c in ((-9, 13, 14, '#fff6e6'), (0, 9, 14.6, '#f6d8ae'), (9, 13, 14, '#fff6e6'), (-5, 19, 18, '#f6d8ae'), (5, 19, 18, '#fff6e6'), (0, 15, 21, '#fffaf0'))]
def fruit():
    m = wood('#dfa058'); [bx(0, z, 36, 5.4, 2, m, 1) for z in (0, 6.6)]; [bx(s * 16.6, 0, 3.4, 13, 2.4, m, .8, y=-.4) for s in (-1, 1)]; bx(0, 0, 34, 10, 16, wood('#a8682e'), .8, y=2)
    for x, y, z, c in ((-11, 7, 15, '#ff3f2e'), (-1, 6, 15.4, '#ffa21f'), (9, 7, 15, '#ff3f2e'), (-6, 11, 21, '#ffa21f'), (4, 11, 22, '#7fd044')): B.ball(x, y, z, 5.6, M(c, .2, coat=.9)); B.tube([(x, y, z + 5), (x + 1, y, z + 7.6)], .5, M('#5a3a14'))


# ---------------------------------------------------------------- the crane, the quay, the boats
OR = '#ff8232'
def beam():
    """A piece of the rail, 96 long: it repeats. Its middle line is z = 0."""
    a, b = M(OR, .35), M('#e06420', .35); B.box(48, 3, 5.4, 96.4, 6, 3.6, a, 0); B.box(48, 3, -5.4, 96.4, 6, 3.6, a, 0); B.box(48, 3, -9, 96.4, 7, 2.4, M('#59606e', .3, metal=.4), 0); B.box(48, 7, 0, 96.4, 1, 8, M('#b84c14', .6), 0)
    for i in range(6): B.tube([(i * 16, 1, -4), (i * 16 + 8, 1, 4), (i * 16 + 16, 1, -4)], 1.3, b)
def leg():
    """A leg of the crane: 230 high, its foot on 0."""
    a = M(OR, .35); [B.box(s * 5, 4, 115, 3.4, 6, 230, a, .8) for s in (-1, 1)]; n = 10
    for i in range(n): z = 8 + i * 22; B.tube([(-5, 3, z), (5, 3, z + 11), (-5, 3, z + 22)], 1.2, M('#e06420', .35))
    bx(0, 0, 28, 8, 18, M('#59606e', .4), 2.4, y=-2); [B.ball(s * 9, -2.4, 4, 1.5, M(STEEL, .2, metal=.6)) for s in (-1, 1)]; bx(0, 34, 15, 15, 1.4, M('#ffd23a', stripes=('#3a3f4c', .16, 'X')), 1, y=-1)
def trolley():
    """The trolley: (0, 0) is the rail."""
    m = M('#ffcf2e', .22, coat=.9); B.box(-2, 0, -13, 48, 20, 16, m, 5); B.box(14, 0, -11, 25, 23, 25, m, 6); B.box(14, -11.6, -9, 18, 2, 15, M('#5a4020'), 3); B.box(14, -12.2, -9, 15.4, 2, 12.6, M('#c4f0ff', .1, coat=1), 2.4); B.box(-12, -10.6, -17, 20, 1, 5, M('#3a3f4c', stripes=('#ffcf2e', .22, 'X')), 1); [disc(x, -8, 5, 3, M('#4a4650', .4), y=-12, bevel=1) or disc(x, -8, 2, 3.6, M(STEEL, .2, metal=.6), y=-12.4) for x in (-19, -6)]
def hook():
    s = M(STEEL, .2, metal=.5); B.ball(0, 0, 7, 5.4, M('#ffb52a', .25, coat=.8), sz=1.1); B.cyl(0, 0, 1.6, 2, 3, s); B.tube([(0, 0, 0), (4, 0, -2.6), (4.6, 0, -6), (1.4, 0, -9), (-3, 0, -8.4), (-4.4, 0, -5)], 1.7, s, r2=.9)
def post():
    """A wall between two rooms: 8 wide, 114 high."""
    bx(0, 0, 8, 110, 8, M('#fff3de', .6), 1.4, y=-2); bx(0, 109, 15, 7, 14, M('#ef7a48', .4, coat=.6), 2.6, y=-4); bx(0, 0, 9.4, 5, 9, wood(NUT), 1, y=-3)
def floorp():
    """The beam under the house, 92 long: it repeats; its top is 0."""
    [B.box(23 + i * 46, 4, -4.6, 45.4, 20, 9, wood(('#b9783c', '#a96a32')[i]), 1.6) for i in (0, 1)]
def ship():
    """The end of the ship that has brought the things: 116 wide, from -58 to 58; its deck is 28 high, its keel -12."""
    a = M('#2f86cc', .3, coat=.7); B.flat([(-62, 28), (58, 31), (54, 10), (47, -12), (-62, -12)], 30, a, y=16, bevel=4); B.flat([(-62, 27.6), (59, 30.6), (58.4, 34.6), (-62, 31.6)], 34, M('#fff2d4', .4), y=15, bevel=1.4); B.flat([(-62, -4), (49, -4), (46.6, -12), (-62, -12)], 32, M('#e2503a'), y=16, bevel=2)
    for i in range(4): disc(-38 + i * 24, 13, 6.4, 2, M('#fff2d4'), y=-1.4); disc(-38 + i * 24, 13, 4.4, 2, B.mat('#a8e8ff', .1, coat=1, glow=.2), y=-2)
    for x, z, w, h, c in ((-33, 32, 27, 24, '#dfa65e'), (-7, 33, 22, 18, '#cd8c4a'), (-30, 57, 21, 18, '#e9bb76')): bx(x, z, w, h, 20, B.mat(c, .85, bump=.1), 1.4, y=6); bx(x, z, 4.6, h + .3, 20.6, M('#f7dca8', .5), .4, y=5.7)
def hut():
    bx(0, 0, 32, 60, 26, B.mat('#d98a62', .8, stripes=('#cc7a52', .2, 'Z')), 1.4, y=2); B.flat([(-21, 0), (0, 21), (21, 0), (19, -3), (0, 16), (-19, -3)], 34, M('#b8492c', .6), y=15, z=60, bevel=1.2); B.flat([(-16, -1), (0, 16), (16, -1)], 24, B.mat('#d98a62', .8), y=15, z=60, bevel=.3); bx(0, 0, 17, 34, 2, wood('#8e5424'), 1.4); knob(5, 17, 1.4); bx(0, 40, 13, 11, 2, M('#fff2da'), 1.2); bx(0, 41.6, 9.6, 8, 1, M('#9adcf4', .1, coat=1), .6, y=-.4)
HULL = {'red': ('#ee4a36', '#ffe2d8', '#a02818'), 'blue': ('#2f8ae6', '#dcf0ff', '#174f92'), 'green': ('#37ad54', '#e0f8d2', '#17663a'), 'ferry': ('#fff5e2', '#ffa52e', '#b9762a')}
def hull(k):
    """A boat of the canal, 172 long (the game stretches it): from 0 to 172, its deck on 0, its keel 38 lower. Each has its own pattern: stripes, dots, zigzag, checks."""
    a, m, d = HULL[k]; X = lambda x: x - 86; P = H.round_off([(X(0), 3), (X(179), 7), (X(175), -14), (X(166), -31), (X(152), -38), (X(12), -38), (X(3), -24)], 3, .12); B.flat(P, 34, M(a, .3, coat=.7), y=17, bevel=4.4); mk = M(m, .35, coat=.6); y = -.7
    if k == 'red': [B.flat([(X(x), -35), (X(x + 9), -35), (X(x + 33), -2), (X(x + 24), -2)], 1.6, mk, y=y, bevel=.3) for x in range(10, 142, 24)]
    elif k == 'blue': [disc(X(14 + i * 13), -6 - (i % 2) * 15, 3.9, 1.6, mk, y=y - .6) for i in range(12)]
    elif k == 'green': [B.tube([(X(8 + i * 12), y, -8 - (i % 2) * 14), (X(20 + i * 12), y, -22 + (i % 2) * 14)], 2.4, mk) for i in range(12)]
    else: [B.box(X(18 + i * 12), y, -19 - j * 10, 12, 1.6, 10, mk, .4) for i in range(12) for j in (0, 1) if (i + j) % 2]
    B.flat([(X(-1), 1.4), (X(181), 5.4), (X(181), 9), (X(-1), 5)], 38, M(d, .4), y=17, bevel=1.6)


# ---------------------------------------------------------------- the rooms: walls of 264 x 108, the game shows the middle of them
WALL = {'kitchen': '#eccb84', 'living': '#e8ac8c', 'bathroom': '#93cbdc', 'bedroom': '#b9a6e2', 'bedroom2': '#a6d292'}
def wallp(k):
    c = WALL[k]; d = B.darker(c, .1); r = random.Random(3)
    if k == 'living': bx(0, 0, 268, 112, 4, B.mat(c, .85, stripes=(B.darker(c, .07), .05, 'X')), 0)
    else: bx(0, 0, 268, 112, 4, B.mat(c, .85), 0)
    if k in ('kitchen', 'bathroom'):
        for i in range(19):
            for j in range(4 if k == 'kitchen' else 8): B.box(-126 + i * 14, -.4, 8 + j * 14, 13, 2, 13, M(('#ecdcb8' if (i + j) % 2 else '#e6ab50') if k == 'kitchen' else ('#a6d8e8' if (i + j) % 2 else '#92cce0'), .2, coat=.8), 1.2)
        if k == 'kitchen': bx(0, 58, 268, 4, 4, wood(OAK), 1, y=-3)
    if k == 'bedroom': [B.flat(H.star_pts(5, .5), .8, B.mat('#a48ed6', .8), y=-.6, x=-118 + i * 24 + (j % 2) * 12, z=14 + j * 24, bevel=.3) for i in range(11) for j in range(4)]
    if k == 'bedroom2': [disc(-118 + i * 24 + (j % 2) * 12, 14 + j * 24, 4, .8, B.mat('#90c47c', .8), y=-.6, bevel=.2) for i in range(11) for j in range(4)]
    bx(0, 0, 268, 6, 3, M(WHITE, .5), 1.4, y=-3)      # the skirting board
    if k == 'kitchen':
        B.tube([(-44, -5, 96), (44, -5, 96)], 1.6, M(STEEL, .2, metal=.6))
        for x, col, s in ((-28, '#e0533a', 1.), (-3, '#4f6a80', .9), (22, '#ffc02e', 1.05)): B.tube([(x, -5, 95), (x, -5, 86)], .9, M(STEEL, .2, metal=.6)); disc(x, 78, 9 * s, 4, M(col, .22, coat=.9), y=-7, bevel=1.8); disc(x, 78, 6.4 * s, 1, M(B.lighter(col, .2), .22, coat=.9), y=-8, bevel=.4)
        bx(88, 72, 54, 3.6, 12, wood(OAK), 1.2, y=-13); [B.cyl(x, -7, 81, 4.4, 11, M(q), bevel=1) or B.cyl(x, -7, 88, 4.7, 3, M(WHITE), bevel=1) for x, q in ((72, '#f0523e'), (86, '#3f9ae8'), (100, '#45b862'))]
    elif k == 'bathroom':
        o = B.lathe([(0, 0), (16, 0), (18, 2), (18, 3.6), (0, 3.6)], M(GOLD, .3), 0, -1, 78, rot=(PI / 2, 0, 0)); o.scale = (1, 1.16, 1); o = B.lathe([(0, 3.6), (15, 3.6), (15, 4.4), (0, 4.4)], M('#e8fbff', .05, coat=1), 0, -1, 78, rot=(PI / 2, 0, 0)); o.scale = (1, 1.16, 1); B.tube([(-5, -6, 72), (5, -6, 86)], 1.2, M('#ffffff', .2, glow=.5))
        for s, col in ((-74, '#ff8a68'), (70, '#ffcf4a')): B.tube([(s - 17, -5, 92), (s + 17, -5, 92)], 1.6, M(STEEL, .2, metal=.6)); bx(s, 62, 24, 31, 3, B.mat(col, .95, bump=.4, bump_size=12), 1.4, y=-7); bx(s, 68, 24.4, 4, 3.4, B.mat(WHITE, .95), .6, y=-7.4)
    elif k == 'living':
        bx(0, 58, 66, 44, 4, wood('#c9823c'), 2.4, y=-5); bx(0, 63, 56, 34, 1, B.mat('#aee8ff', .6), .4, y=-5.6); bx(0, 63, 56, 9, 1, B.mat('#58b86a', .7), .4, y=-6.2); disc(15, 88, 5, 1, B.mat('#ffe27a', .5, glow=.3), y=-6.4); [B.cyl(x, -5.6, 70, w, h, B.mat(q, .7), r2=.3, sy=.1) if False else B.flat([(x - w, 63), (x, 63 + h), (x + w, 63)], 1, B.mat(q, .7), y=-6.6, bevel=.2) for x, w, h, q in ((-13, 13, 20, '#7a9ae0'), (6, 11, 13, '#9ab8f0'))]
        for s in (-86, 86): bx(s, 74, 15, 20, 4, M('#ffb04a', .5), 2, y=-6); disc(s, 84, 4.6, 1.4, B.mat('#fff3b0', .4, glow=1.2), y=-7)
    else:
        bx(-27, 54, 40, 46, 4, wood('#d2943c'), 2.4, y=-5); bx(-27, 58.6, 31, 37, 1, M('#fff6de', .8, coat=0), .8, y=-5.6); bx(26, 54, 42, 44, 3.4, M(WHITE, .5), 2, y=-4); bx(26, 57, 36, 38, 1, M('#f4ecff' if k == 'bedroom' else '#effbe6', .8, coat=0), .8, y=-4.6)
        for s in (-96, 96): bx(s, 66, 34, 3.4, 12, wood(OAK), 1.2, y=-12); bx(s - 9, 69.4, 5, 14, 9, M('#ff7a6a'), .8, y=-10); bx(s - 3.6, 69.4, 4.6, 12, 9, M('#3f9ae8'), .8, y=-10); B.ball(s + 8, -6, 74, 4.8, M('#ffc93a', .3))


ONE = {n: f for n, f in dict(cooker=cooker, sink=sink, table=table, sofa=sofa, tv=tv, chest=chest, bath=bath, bed=bed, desk=desk, fridge=fridge, chair=chair, armchair=armchair, dishwasher=dishwasher, bookcase=bookcase, bike=bike, lamp=lamp, plant=plant, bowl=bowl, clock=clockp, computer=computer, teddy=teddy, cat=cat, cake=cake, box=boxp, sack=sack, crate=crate, pig=lambda: pig(False), ducks=ducks, goat=goat, hay=hay, milk=milk, eggs=eggs, fruit=fruit).items()}
ONE['pig~awake'] = lambda: pig(True)
PICS = {**{'cr_' + n: f for n, f in ONE.items()}, 'cr_beam': beam, 'cr_leg': leg, 'cr_trolley': trolley, 'cr_hook': hook, 'cr_post': post, 'cr_floor': floorp, 'cr_ship': ship, 'cr_hut': hut, **{'cr_hull_' + k: (lambda k=k: hull(k)) for k in HULL}, **{'cr_wall_' + k: (lambda k=k: wallp(k)) for k in WALL}}
BOX = {'cr_beam': (0, -14, 96, 14), 'cr_trolley': (-40, -40, 40, 20), 'cr_hook': (-14, -18, 14, 20), 'cr_leg': (-20, -8, 20, 236), 'cr_floor': (0, -14, 92, 4), 'cr_post': (-10, -6, 10, 122), 'cr_ship': (-64, -18, 64, 84), 'cr_hut': (-28, -6, 28, 90), **{'cr_hull_' + k: (-92, -46, 100, 16) for k in HULL}, **{'cr_wall_' + k: (-130, 0, 130, 108) for k in WALL}}
if __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] != 'all' else list(PICS)
    for n in names:
        flat = n.startswith(('cr_wall', 'cr_beam', 'cr_floor', 'cr_leg')); B.render(n, PICS[n], out, outline=0 if flat else .9, pitch=2 if flat else 6 if 'hull' in n or n in ('cr_ship', 'cr_trolley', 'cr_hook') else 9, box=BOX.get(n, (-50, -10, 50, 78))); print(n, flush=True)
    if len(sys.argv) > 3: B.look(out, names, sys.argv[3], cols=8, cell=150)
