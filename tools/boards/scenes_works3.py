"""The paint workshop of the old Robot Builder board (src/ui/art/works_robot.js): 560 x 560. The window 10-394 x 160-338, the rail with tools 14-152 x 366, the tanks 400-554 x 182-264,
the box of the spray arm 466-550 x 292-408 with its dials at (487, 324) and (529, 324) and three lamps at (480 + 12 i, 350), the belt 474-500.
  tools/boards/blend.sh tools/boards/scenes_works3.py            and the figures of the board: … scenes_works3.py parts <folder>"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, b3d as B, scene as S, harbour_kit as H, works_kit as W, b_robot as R, scenes_works as A
from works_kit import boxes, z_at, PI, TAU
from PIL import Image
FRONT = (PI / 2, 0, 0)
TANKS = ['#e2483e', '#3a7bd5', '#3aa860', '#f2c230', '#f08ab8']


def paintroom():
    Y = S.y_of(72); z = lambda t: z_at(560 - t, Y); wall = B.mat('#a9d8e0', .85, bump=.12, bump_size=10); low = B.mat('#86bccb', .7, coat=.1); trim = B.mat('#f7bd62', .5, coat=.3); pale = B.mat('#e8f4f4', .3, coat=.5); st = B.mat('#9fb0c2', .35, metal=.5)
    def slab(l, r, t, b): W.slab((l + r) / 2, Y + 10, (z(t) + z(b)) / 2, r - l, 20, z(t) - z(b), wall)
    slab(-60, 14, -60, 620); slab(390, 640, -60, 620); slab(14, 390, -60, 164); slab(14, 390, 334, 620)
    for x in (11, 393): B.box(x, Y - 3, z(249), 9, 12, S.up(182), trim, 2.4)
    for t in (160, 338): B.box(202, Y - 3.8, z(t), 392, 13.6, 9, trim, 2.4)
    for x in (108, 296): B.box(x, Y + 4, z(249), 5, 6, S.up(172), trim, 1.4)
    B.box(202, Y - 11, z(343), 404, 26, 5, trim, 2)
    boxes([(x, Y - .4, z(230), 1.2, 1.4, 700) for x in (424, 494, 564)], B.mat('#9fcdd5', .8), .3)
    # the lower wall, the floor
    B.box(280, Y - 3, z(446), 700, 6, S.up(74), low, 1); B.box(280, Y - 5, z(406), 700, 10, 6, trim, 2); boxes([(x, Y - 6.4, z(446), 38, 1.6, S.up(44)) for x in range(-2, 600, 54)], B.mat('#8cc2d0', .7), .8)
    B.box(280, Y / 2 - 150, -10, 800, Y + 300, 20, B.mat('#8fb2bf', .6, coat=.15), 0); boxes([(x, Y / 2 - 100, .1, 1.4, Y + 200, .8) for x in range(-30, 640, 46)], B.mat('#7aa0ae', .8)); L = S.y_of(22)
    boxes([(x, L, .3, 12, 13, 1) for x in range(-10, 600, 24)], B.mat('#ffcc3a', .6), .2); boxes([(x + 12, L, .3, 12, 13, 1) for x in range(-10, 600, 24)], B.mat('#4a5264', .6), .2)
    # the rail with tools
    B.box(83, Y - 8, z(370), 140, 8, 6, st, 2)
    for i, x in enumerate((34, 62, 91, 119)): A.hung(x, Y - 6, z(391), [2, 1, 0, 1][i])
    A.hung(140, Y - 6, z(391), 2)
    # five tanks of paint, their pipe
    B.box(477, Y - 10, z(186), 156, 18, 9, st, 2.4); B.tube([(418, Y - 14, z(264)), (536, Y - 14, z(264)), (536, Y - 14, z(300))], 4, st)
    for i, c in enumerate(TANKS):
        x = 419.5 + i * 28.5; y = Y - 18; B.cyl(x, y, z(222), 11.4, S.up(56), B.mat('#ddf1f7', .1, coat=1), bevel=4); lv = [10, 4, 12, 7, 3][i]; B.cyl(x, y - 1.6, z(222 + lv / 2), 10.6, S.up(50 - lv), B.mat(c, .2, coat=1), bevel=3.4); B.box(x - 5, y - 12.2, z(221), 2.6, 1, 38, B.mat('#ffffff', .2, glow=.6), .5)
        B.cyl(x, y, z(192), 9, 8, B.mat('#7f8ba0', .4, metal=.3), bevel=1.6); B.cyl(x, y, z(256), 4, 14, st)
    # the box of the spray arm
    o = B.mat('#f3a53c', .35, coat=.6); y = Y - 18; B.box(508, y, z(350), 84, 34, S.up(112), o, 9); B.box(508, y - 2, z(400), 87, 36, S.up(17), B.mat('#46536e', .5, coat=.3), 3)
    for k in range(5): B.flat([(-6, -6), (1, -6), (7, 6), (0, 6)], 2, B.mat('#ffcc3a', .5), y=y - 20, x=476 + k * 16, z=z(400), bevel=.3)
    for x in (487, 529):
        B.ring(x, y - 17, z(324), 14.6, 2.6, st, rot=FRONT); B.cyl(x, y - 16, z(324), 14, 4, B.mat('#fffdf4', .4), rot=FRONT, bevel=.6)
        for a, b, c in ((.85, 1.65, '#5cb85c'), (1.7, 2.15, '#e8583e')): B.tube([(x + math.cos(PI * (a + (b - a) * i / 10)) * 10, y - 18.4, z(324) - math.sin(PI * (a + (b - a) * i / 10)) * 10) for i in range(11)], 1.7, B.mat(c, .5))
    B.box(492, y - 17, z(350), 44, 3, 13, B.mat('#c07a24', .6), 3); B.cyl(508, y - 18, z(368), 17, 6, st, rot=FRONT, bevel=2)
    # the belt: an iron frame, orange edge, feet
    by = S.y_of(48); zz = z_at(86, by - 24); B.box(280, by, zz - 14, 620, 48, 26, B.mat('#46536e', .45, coat=.3), 8); B.box(280, by, zz - 1.4, 610, 44, 3, B.mat('#63738f', .7), 1); B.box(280, by - 24.6, zz - 25, 620, 2, 3, trim, .6); boxes([(x, by - 4, zz - 34, 12, 30, 22) for x in (30, 160, 290, 420, 540)], B.mat('#76859e', .5), 2)
    f = lambda t: S.y_of(560 - t); A.tin(24, f(538), '#e2483e'); A.tin(44, f(546), '#3a7bd5'); A.gear(516, f(540), 9, '#f2c230'); A.toolbox(540, f(548))


def do_paint():
    im = W.shot('paint', paintroom, 560, 560, 14, sun=2.1, sky=.72, soft=.3, world='#eef8ff'); u = im.width / 560
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/ui/boards/scenes/robot_sky_day.webp'); c = Image.open(p).convert('RGBA'); c = c.resize((round(700 * .72 * u), round(430 * .72 * u)), Image.LANCZOS); bg = Image.new('RGBA', im.size, c.getpixel((3, 0))); bg.paste(W.grade(c, '#ffffff', .22), (round(-46 * u), round(30 * u))); im = Image.alpha_composite(bg, im)
    im.info['k'] = u; im = H.glow(im, [('oval', (140, 190, 420, 470), '#fff8e0', .42)], 34); W.save('robot_paint', im)


# ---------------------------------------------------------------- the figures of this board: the big body, a leg, a roller, the spray arm
def torso():
    m = B.tint('col', '#c3cad4', .22, coat=1); B.box(0, 0, 0, 170, 90, 110, m, 22); [R.bolt(x, -45, z, 4.4) for x in (-69, 69) for z in (40, -40)]; B.box(-2, -43, 1.6, 102, 8, 56, B.mat('#e9eff5', .3, coat=.5), 3.9); B.box(-2, -45.5, 1.6, 92, 7, 46, R.dark(), 3.4); boxes([(x, -45, -42, 6, 3, 3.4) for x in (-22, -11, 0, 11, 22)], R.iron(), 1)
def leg():
    """The right leg, (0, 0): the middle of its tube on the ground; the left one is turned round."""
    m = B.tint('col', '#c3cad4', .22, coat=1); B.box(0, 2, 49, 46, 42, 46, m, 10); B.box(0, -19.6, 48, 33, 3, 6, R.iron(), 1.4); B.box(3, -4, 13, 54, 54, 29, m, 12); B.box(3, -4, 1.6, 57, 57, 6, B.mat('#fff3dd', .5, coat=.3), 2.6)
def hipbar(): B.box(0, 0, 0, 112, 40, 16, R.iron(), 5)
def roller():
    B.cyl(0, 0, 0, 8.6, 5, R.steel(), rot=FRONT, bevel=1.2); [B.box(math.cos(a) * 4.8, -3, math.sin(a) * 4.8, 2.6, 1.4, 2.6, R.iron(), .6) for a in [i * TAU / 3 for i in range(3)]]; B.cyl(0, -3.4, 0, 2.6, 2.4, R.yellow(), rot=FRONT, bevel=.6)
def bar():
    """A bar of the spray arm, from (0, 0) 74 down."""
    B.box(0, 0, -37, 12, 10, 82, R.pale(), 4); B.box(0, -5, -37, 4, 2, 50, R.orange(), .8)
def joint(): B.ball(0, 0, 0, 11, R.iron(), sy=.7); B.cyl(0, -8, 0, 5, 4, R.orange(), rot=FRONT, bevel=1)
def nozzle():
    """Looks to the left; its mouth in (0, 0), painted in the colour of the paint."""
    B.box(14, 0, 0, 21, 18, 21, R.iron(), 5); B.cyl(0, 0, 0, 5, 13, B.tint('col', '#dfe6ee', .25, coat=.8), r2=8, rot=(0, PI / 2, 0), bevel=1)
P = {'ro_torso': (torso, (-90, -60, 90, 60), 5, 2.), 'ro_leg': (leg, (-34, -8, 38, 78), 5, 2.), 'ro_hip': (hipbar, (-60, -12, 60, 12), 5, 2.), 'ro_roll': (roller, (-11, -11, 11, 11), 4, 2.), 'ro_bar': (bar, (-9, -82, 9, 8), 5, 2.), 'ro_joint': (joint, (-14, -14, 14, 14), 5, 2.), 'ro_nozzle': (nozzle, (-12, -14, 30, 14), 5, 2.)}


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'parts':
        for n, (f, b, p, px) in P.items(): B.render(n, f, sys.argv[2], outline=.9, box=b, pitch=p, px=px, light=.96); print(n, flush=True)
    else: do_paint()
