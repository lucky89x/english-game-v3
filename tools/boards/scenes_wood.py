"""Backgrounds of the wood boards: Mushroom Says, the Archery Range, Torchlight Tag, the lantern fair, and the ground of the level map."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random, b3d as B, scene as S, desert_kit as D, places as PL, nature as N, wood_kit as W
PI, sin, cos = math.pi, math.sin, math.cos


def ring(cx, cl, rx, rl, col, k, edge=.45):
    """A soft round patch of light on the grass."""
    def q(x, l): d = math.hypot((x - cx) / rx, (l - cl) / rl); return (col, k * max(0, min(1, (1 - d) / edge))) if d < 1 else None
    return q


# ---------------------------------------------------------------- the clearing of Mushroom Says: the wood ends at 266, six mushrooms stand on 230
def clearing(kind='day'):
    day, eve, night = kind == 'day', kind == 'eve', kind == 'night'
    if day: W.hour('#fff2cc', 2.9, '#e8f4ff', .74, (.5, .8, -1)); fog = '#e6f7c4'; S.T['sky'] = ('#d4f0dc', '#f7fad2', .5)
    if eve: W.hour('#ffc98a', 3.5, '#e0c4ec', .8, (.85, .7, -.72), .2); fog = '#ffdc9e'; S.T['sky'] = ('#e09ac0', '#ffe0a0', .5)
    if night: W.hour('#c0ceff', 2.3, '#7080d8', 1., (-.6, .8, -1)); fog = '#3c4a92'; S.T['sky'] = ('#141a4c', '#4a4a9a', .55)
    G = {'day': ('#58a240', '#9ad662', '#c4ea84'), 'eve': ('#6aa83c', '#a8cc50', '#f2dc7e'), 'night': ('#4a8a52', '#7ab868', '#a8dc84')}[kind]; light, path = ring(280, 215, 330, 62, G[2], .75), ring(280, 90, 210, 62, G[2], .4)
    def patch(x, l): a, b = light(x, l), path(x, l); return (G[2], max(a[1] if a else 0, b[1] if b else 0)) if a or b else None
    W.ground(330, G[0], G[1], patch)
    far = {'day': ('#9cd08a', '#cbeaa4'), 'eve': ('#e09a72', '#ffd488'), 'night': ('#2c4a72', '#4a6a94')}[kind]; mid = {'day': ('#5fb058', '#aee07c'), 'eve': ('#c07a34', '#ffc64a'), 'night': ('#24504e', '#4a8274')}[kind]; near = {'day': ('#2f8a40', '#86d058'), 'eve': ('#4a8a3c', '#c8cc4c'), 'night': ('#1c4a40', '#3e8a62')}[kind]; bark = ('#b8783e', '#8a5228') if day else ('#b06a40', '#7c4430') if eve else ('#5a4a5e', '#443650')
    r = random.Random(4)
    for i in range(9): W.oak(i * 70 + r.uniform(-14, 14), 322, (210 if not night else 120) + r.random() * 50, 6, *far, *bark, seed=i, flat=True, wide=1.1)
    W.fog(316, fog, .36)
    for x, h in ((38, 236), (150, 218), (246, 232), (330, 222), (420, 236), (522, 226)): W.oak(x, 300, h if not night else h * .62, 9 if not night else 7, *mid, *bark, seed=int(x), flat=True)
    W.hedge(-20, 580, 294, 30, *mid, seed=2); W.fog(290, fog, .14)
    if day:
        for a, b, w in ((120, 60, 40), (262, 196, 56), (404, 336, 46)): W.beam([(a + 90, 560), (a + 90 + w, 560), (b + w * 1.7, 236), (b, 236)], 284, a=.34)
    W.oak(-6, 268, 330, 22, *near, *bark, seed=3, lean=.03); W.oak(566, 268, 330, 23, *near, *bark, seed=6, lean=-.03)
    W.hedge(-20, 104, 264, 26, *near, seed=5, dots='#f06a8a' if not night else None); W.hedge(462, 590, 264, 26, *near, seed=7, dots='#f06a8a' if not night else None); [W.hedge(a, b, 269, h, *mid, seed=a) for a, b, h in ((112, 176, 21), (386, 448, 21))]
    for x, z, k in ((16, 98, .8), (22, 112, .6), (544, 126, .8), (538, 140, .6)): B.lathe([(0, 0), (8 * k, 1), (11 * k, 3), (9 * k, 5.4), (0, 7 * k)], B.mat('#f0b070' if not night else '#8a7a9a', .5, coat=.3), x, S.y_of(268) - 22, z)      # shelves of fungus on the old trunks
    if not day:
        for x, z, c in ((34, 128, 40), (526, 118, 46)): W.hung_lantern(x, S.y_of(262), z, .62, chain=c, lit=.2 if night else .1)
    for x, l, s in ((92, 292, .7), (196, 291, .62), (290, 292, .66), (376, 291, .7), (470, 292, .64)): W.fern(x, l, s, G[1], seed=x)
    for x, l, h, c in ((30, 246, 15, '#c98a52'), (18, 240, 10, '#e0b070'), (232, 268, 11, '#c98a52'), (241, 266, 7, '#e0b070'), (340, 268, 10, '#e0b070')): W.toadstool(x, l, h, c, None, lit=.5 if night else 0)
    open_ = lambda x, l: 0 if night and math.hypot((x - 280) / 162, (l - 66) / 62) < 1 or eve and math.hypot((x - 474) / 92, (l - 104) / 38) < 1 else .35 if math.hypot((x - 280) / 300, (l - 215) / 48) < 1 else 1
    W.blades(5200, -20, 262, B.mix(G[0], '#205020', .25), G[2], (4.5, 9), 3, open_, w=1.7); W.blades(900, -24, 40, B.mix(G[0], '#205020', .3), G[1], (12, 22), 8, (lambda x, l: 0 if 130 < x < 430 and l > 4 else 1) if night else None, w=2.4)
    W.flowers(26, 20, 190, ('#ffffff', '#ffe066', '#ffffff'), 5, 1.15, lambda x, l: open_(x, l) == 1 and not (160 < x < 400 and l < 110) and not (170 < x < 500 and l > 110))
    W.stones(((236, 160, 7), (246, 156, 4), (334, 166, 6), (34, 92, 8), (46, 88, 5), (540, 118, 7), (150, 96, 6), (386, 112, 5)), '#c4c2c4' if not night else '#7c84ac')
    if not eve: W.stump(60, 40, 29, 24)
    else: W.stump(82, 34, 27, 20)
    W.toadstool(102, 26, 17, '#c98a52', None, lit=.4 if night else 0); W.toadstool(113, 20, 11, '#e0b070', None, lit=.4 if night else 0)
    fc = '#4fa844' if day else '#9aac3c' if eve else '#2f7a5a'
    W.fern(14, 12, 1.7, fc, seed=1); W.fern(540, 14, 1.8, fc, seed=2); W.fern(506, 2, 1.2, fc, seed=3); W.fern(2, 236, 1.1, fc, seed=4)
    if day: W.log(432, 18, 66, 9, .18)
    if eve:
        for a, b, w in ((60, 150, 44), (190, 292, 60), (330, 440, 48)): W.beam([(a - 50, 560), (a - 50 + w, 560), (b + w * 1.7, 236), (b, 236)], 284, '#ffe6a0', .34)
        for x in (8, 552): y = S.y_of(260); B.cyl(x, y, S.up(80), 3, S.up(160), B.mat('#a8703e', .7, bump=.3)); B.ball(x, y, S.up(163), 6.5, B.mat('#f8c63a', .3, metal=.4, coat=.4))
        y = S.y_of(110); B.lathe([(0, 0), (80, 0), (81, 1.6), (79, 2.4), (0, 2.4)], B.mat('#f3bc3e', .6), 474, y, .5, curve=False); B.lathe([(0, 0), (74, 0)], B.mat('#c8384a', .95, bump=.5, bump_size=60), 474, y, 3.4, curve=False); B.lathe([(58, 0), (61, 0)], B.mat('#f3bc3e', .8), 474, y, 3.9, curve=False)
    if night:
        W.star_field(70, 0, 560, 330, 556, 3); W.moon(398, 500, 27); y = S.y_of(72)
        B.lathe([(0, 0), (150, 0), (151, 2.4), (148, 3.4), (0, 3.4)], B.mat('#f3bc3e', .6), 280, y, .5, curve=False); B.lathe([(0, 0), (142, 0)], B.mat('#c8384a', .95, bump=.5, bump_size=60), 280, y, 4.6, curve=False); B.lathe([(120, 0), (124, 0)], B.mat('#f3bc3e', .8), 280, y, 5.2, curve=False)
        W.glow(280, S.y_of(90), 150, '#ffcf7a', 7., 34); W.glow(60, S.y_of(110), 90, '#ffb860', .8, 20); W.glow(500, S.y_of(110), 90, '#ffb860', .8, 20)
def wood_day(): clearing('day')
def wood_eve(): clearing('eve')
def wood_night(): clearing('night')


# ---------------------------------------------------------------- the fair of the Archery Range: tents on 90, the fence on 60, the archer before it; robots fly between 440 and 160
def tent(x, line, w, h, a, b, flag='#ffd84a', lit=0):
    """A round tent with stripes, a skirt of scallops, an open door and a flag."""
    y, H = S.y_of(line) + w * .42, S.up(h); r = w * .5; ma, mb = B.mat(a, .7, coat=.1), B.mat(b, .7, coat=.1); n = 16; N.gores([(r * .92, 0), (r * .94, H * .2), (r * .96, H * .5)], n, [ma, mb], .03); N.gores([(r * 1.2, H * .46), (r * 1.16, H * .53), (r * .62, H * .72), (r * .22, H * .92), (0, H)], n, [ma, mb], .04)
    for i in range(n): g = 2 * PI * (i + .5) / n - PI / 2 - 2 * PI / n; B.ball(x * 0 + cos(g) * r * 1.19, sin(g) * r * 1.19, H * .455, r * .235, ma if i % 2 == 0 else mb, .22 + .78 * abs(sin(g)), .22 + .78 * abs(cos(g)), .62)
    B.cyl(0, 0, H * 1.06, .9, H * .16, B.mat('#8a5a34', .6), bevel=.2); B.flat([(0, 0), (w * .19, -w * .065), (0, -w * .13)], 1.4, B.mat(flag, .6), y=0, bevel=.3, x=.6, z=H * 1.14); B.ball(0, 0, H * 1.145, 1.5, B.mat('#f3c34c', .3, metal=.5)); dw, dh = w * .17, H * .4
    B.flat([(-dw, 0), (-dw * .8, dh * .5), (0, dh), (dw * .8, dh * .5), (dw, 0)], 2, B.mat('#6a3f26' if not lit else '#ffc45c', .9, glow=lit), y=-r * .97, bevel=.4)
    for k in (-1, 1): B.flat([(k * dw * 1.02, 0), (k * dw * .84, dh * .5), (0, dh * 1.06), (k * dw * 1.3, dh * .52), (k * dw * 1.62, 0)], 2.4, mb, y=-r * 1.0, bevel=.6)
def put(fn, *a, x=0, y=0, z=0, s=1, turn=0, **k): return B.group(lambda: fn(*a, **k), x, y, z, s, (0, 0, turn))
def tent_at(x, line, w, h, a, b, **k): put(tent, 0, line, w, h, a, b, x=x, y=S.y_of(line) + w * .42, **k)


def fair(kind='day'):
    snow, fire = kind == 'snow', kind == 'fire'; L = 92
    if fire: W.hour('#ffc08c', 3.3, '#d08a90', .82, (.7, .72, -.9), .2); S.T['sky'] = ('#4e2a58', '#ff9f5c', .82)
    elif snow: W.hour('#fff2dc', 2.5, '#d4e4ff', .72); S.T['sky'] = ('#5fa8e4', '#e6f3fd', .8)
    else: W.hour('#fff0d0', 2.85, '#e8f2ff', .7); S.T['sky'] = ('#4eb2f0', '#dcf3fb', .8)
    lo, hi = ('#dfe9f6', '#fbfdff') if snow else ('#6a4a44', '#8f675a') if fire else ('#5fae44', '#96d660'); W.ground(L + 18, lo, hi, None, front=-90, wave=3)
    far = 5200
    if fire:
        z0 = W.seen(0, 0, L - 12, 2600); y = 2600; m = B.mat('#7a4258', .95, second='#5c304a', bump=.6, bump_size=2.5); o = B.lathe([(230, 0), (150, 34), (84, 84), (40, 136), (27, 150), (20, 146), (0, 138)], m, 196, y, z0); B.rough(o, 3.4, .02, 3, 0); hot = B.mat('#ff7a22', .5, glow=.95); B.cyl(196, y, z0 + 144, 23, 8, hot)
        for a, k, q in ((-1.9, .8, 5), (-1.45, 1., 6), (-1.1, .62, 4)): B.tube([(196 + cos(a) * r, y + sin(a) * r - 5, z0 + z) for r, z in ((26, 151), (42 * k + 8, 134), (80 * k + 14, 92 + 14 * (1 - k)), (128 * k + 10, 52 + 30 * (1 - k)))], [q, q * .9, q * .75, q * .2], hot)
        W.smoke(200, 244, 2500); W.halo(196, y - 60, z0 + 152, 90, '#ff8a3a', .4)
        for x, h, w in ((40, 60, 260), (330, 74, 300), (520, 96, 330)): S.hill(x, L + 6, w, h, '#8e525c', 500)
    else:
        for i, (x, z, q, w) in enumerate(((72, 306, .62, 1.3), (236, 318, .5, 1.5), (372, 296, .7, 1.2), (520, 320, .56, 1.4)) if snow else ((58, 236, .66, 1.3), (232, 258, .5, 1.5), (352, 232, .72, 1.3), (520, 254, .6, 1.4))): W.cumulus(x, z, q, far + 700, i + 3, '#f6fbff', w)
        for x, R, H, q in (((20, 150, 150, 1), (160, 170, 200, 2), (300, 140, 140, 3), (424, 180, 214, 4), (566, 150, 160, 5)) if snow else ((36, 170, 122, 1), (196, 200, 158, 2), (330, 160, 112, 3), (520, 200, 146, 5))): W.mount(x, far, W.seen(0, 0, L - 6, far), R, H, q, .5 if snow else .7, *(('#8aa2dc', '#6882c4') if snow else ('#94b2e4', '#7292ce')))
        W.haze(L - 10, far - 400, '#eef6fc' if snow else '#e6f6ee', .55)
        c = ('#dbe8f6', '#eaf2fb', '#ffffff') if snow else ('#bfe2a0', '#a8d886', '#90cf70')
        S.hill(110, L + 8, 460, 50, c[0], 900); S.hill(440, L + 8, 520, 62, c[0], 1000); S.hill(270, L + 6, 420, 32, c[1], 560); S.hill(30, L + 6, 300, 40, c[1], 520); S.hill(520, L + 6, 330, 44, c[2], 420)
        if not snow:
            for i, x in enumerate((92, 172, 292, 416, 492)): W.oak(x, L + 15, 34 + i % 3 * 6, 2, '#4f9a4c', '#a0d86a', seed=i, flat=True)
        else:
            for x, h in ((86, 40), (100, 50), (290, 44), (306, 56), (500, 52), (424, 40)): PL.pine(x, S.y_of(L + 14), 0, h / 40, '#3a7a70', '#6fb4a0', snow=True, seed=x)
    if snow:
        for x, l, h in ((20, 100, 92), (56, 97, 66), (545, 100, 96), (512, 99, 62), (330, 99, 58)): PL.pine(x, S.y_of(l), 0, h / 40, '#22705a', '#4fae88', snow=True, seed=x)
    elif fire:
        for x, l, r, c in ((22, 98, 27, '#7c5662'), (58, 98, 17, '#8c6470'), (542, 98, 30, '#7c5662'), (506, 100, 15, '#8c6470'), (330, 100, 15, '#7c5662')): W.boulder(x, l, r, c, x)
        for x, l, s in ((44, 90, .9), (524, 90, 1.)): W.dry_tree(x, l, 60 * s, x)
    else:
        for x, l, h, q in ((16, 101, 98, 1), (60, 98, 64, 2), (548, 101, 100, 3), (330, 100, 60, 5)): W.oak(x, l, h, h * .055, '#2f8a40', '#90d65a', seed=q)
    wx, wl = 452, 95; y = S.y_of(wl) + 12; st = B.mat('#f4f7fb', .35, coat=.4); hub = S.up(176 - wl)      # the legs of the big wheel; the wheel itself turns (b_range)
    for q in (-1, 1):
        for d in (-9, 9): B.tube([(wx + q * 33, y + d, 0), (wx, y + d * .5, hub)], 2.3, st)
        B.tube([(wx + q * 21, y - 8, hub * .37), (wx - q * 21, y - 8, hub * .37)], 1.5, st)
    B.box(wx, y, 2, 86, 34, 5, B.mat('#d8584a' if not snow else '#4a90d0', .5, coat=.3), 2)
    T = {'day': (('#e8483a', '#3f8fdc', '#f5a52c'), '#fff8ea'), 'snow': (('#3f8fdc', '#e8483a', '#2fae9c'), '#ffffff'), 'fire': (('#ee5236', '#f5a52c', '#9a68d0'), '#ffeccb')}[kind]; lit = 1.3 if fire else 0
    for x, w, h, c in ((134, 78, 80, 0), (232, 62, 64, 1), (374, 66, 68, 2)): tent_at(x, 90, w, h, T[0][c], T[1], lit=lit)
    yy = S.y_of(98); cols = ('#e8483a', '#ffd84a', '#3f8fdc', '#ffffff')
    for (ax, az), (bx, bz) in (((66, 148), (176, 156)), ((176, 156), (278, 152)), ((278, 152), (332, 150))): D.flags(ax, S.up(az - 98), bx, S.up(bz - 98), yy, 8, 10, cols)
    if fire: W.bulbs(((60, S.up(66)), (330, S.up(64)), 6), yy - 30, 12, 1.6)
    # hay, a drum and a sign between the tents
    if not snow and not fire: W.bale(296, 84, 24); W.bale(312, 82, 18, .3)
    if snow: W.snowman(200, 48, 52)
    # the shadow of the fence, and the place in front of it
    W.fence_row(60, snow, fire)
    if snow:
        W.flakes_ground(90)
        for x, l, r in ((20, 57, 34), (110, 55, 40), (250, 57, 44), (400, 55, 40), (520, 57, 44)): B.ball(x, S.y_of(l), -2, r, B.mat('#f6faff', .8, soft=.2), 1, .5, .2)
    elif fire:
        for x, l, r in ((212, 13, 21), (368, 33, 15), (396, 10, 11)): W.lava(x, l, r, x * .1)
        for x, l, r in ((186, 22, 6), (238, 8, 7), (346, 40, 5), (416, 18, 6), (330, 8, 5), (180, 40, 4), (548, 12, 8), (6, 44, 8)): W.boulder(x, l, r, '#80585c', x)
        for i in range(26): x = i * 83.7 % 556; W.boulder(x, 8 + i * 47.3 % 42, 1.6 + i % 3 * .6, '#a07a70', i)
    else:
        W.blades(3200, -14, 58, '#4f9a3a', '#b6e47c', (4, 8), 3, None, w=1.6); W.blades(700, 58, 100, '#58a240', '#a8dc70', (4, 7), 5, lambda x, l: 0 if 90 < l and (90 < x < 270 or 340 < x < 410) else 1, w=1.5); W.blades(330, -18, 8, '#3f8a34', '#92d060', (10, 17), 9, None, w=2.2)
        W.flowers(24, 4, 50, ('#ffffff', '#ffd84a', '#f28ab0', '#ffffff'), 6, 1.35, lambda x, l: 160 < x < 250 or 330 < x < 420 or x > 480)
def fair_day(): fair('day')
def fair_snow(): fair('snow')
def fair_fire(): fair('fire')


# ---------------------------------------------------------------- Torchlight Tag: the ground of the wood (560 x 500). The hiding places and the night are drawn by the game
def wood_torch():
    W.hour('#dfe8ff', 2.4, '#b4ccf4', .8, (-.5, .8, -1)); S.T['sky'] = ('#4c74a8', '#9cc4c8', .6); path = lambda l: 268 + 34 * sin(l / 70. + .4) * min(1, l / 90) + l * .02
    def patch(x, l): w = 48 - l * .055; d = abs(x - path(l)) / w; return ('#d9b880', max(0, min(1, (1.12 - d) / .3)) * .92) if d < 1.12 else None
    W.ground(420, '#4c9448', '#82c464', patch, size=.008)
    r = random.Random(4)
    for i in range(10): W.oak(i * 62 + r.uniform(-12, 12), 406, 150, 7, '#3c7a6a', '#6ab890', '#6a5a58', '#54464a', seed=i, flat=True)
    W.fog(398, '#8cc0c0', .3)
    for x in (-8, 70, 146, 224, 306, 388, 470, 560): W.oak(x + r.uniform(-8, 8), 388, 140, 10, '#2c7450', '#6cc076', '#80583c', '#5e3e2a', seed=x)
    W.hedge(-20, 580, 378, 22, '#2f7c4a', '#78c870', seed=2)
    on = lambda x, l: 0 if abs(x - path(l)) < 50 - l * .055 else .75
    W.blades(5200, -10, 372, '#3c8040', '#9ad478', (4.5, 9), 3, on, w=1.7); W.flowers(38, 14, 360, ('#ffffff', '#ffe27a', '#d8b0f4'), 5, 1.15, lambda x, l: on(x, l) > 0 and not (x > 480 and l < 40))
    for x, l, h in ((26, 150, 14), (38, 144, 9), (420, 250, 13), (430, 244, 9), (132, 330, 12), (536, 330, 13), (424, 60, 15), (436, 54, 10)): W.toadstool(x, l, h, '#e2442f')
    r = random.Random(8); W.stones([(path(l) + k * (47 - l * .055 + r.uniform(-3, 4)), l, r.uniform(2.4, 5)) for l in range(10, 366, 13) for k in (-1, 1) if r.random() < .7], '#c4bca8')
    W.stones(((186, 28, 7), (198, 22, 4), (352, 40, 6), (330, 150, 5), (214, 170, 5), (300, 262, 5), (222, 282, 4), (110, 120, 5), (440, 170, 5)), '#a8aebe'); W.log(134, 26, 54, 9, .22); W.fern(8, 6, 1.2, '#48a058', seed=3); W.fern(452, 4, .9, '#48a058', seed=5)


# ---------------------------------------------------------------- the lantern fair: letters fly over a pond, a brass door, a road at night
def glow_pond():
    W.hour('#b8d4ff', 2.2, '#3a78a8', .9, (-.5, .9, -1)); S.T['sky'] = ('#0f2650', '#2f7690', .5); L = 330; shore = lambda x: 292 + 10 * sin(x / 46.) + 6 * sin(x / 19. + 2)
    def patch(x, l): return None
    W.ground(L + 10, '#1f5a50', '#3f8a68', None); W.star_field(50, 0, 560, 430, 556, 5)
    r = random.Random(4)
    for i in range(10): W.oak(i * 64 + r.uniform(-12, 12), L + 4, 150 + r.random() * 40, 6, '#1d4a60', '#3a7a86', '#33506a', '#2a4058', seed=i, flat=True)
    W.fog(L, '#3f8a9c', .34)
    for x, h in ((20, 200), (96, 176), (178, 190), (384, 184), (468, 178), (548, 204)): W.oak(x, L - 12, h, 9, '#1a5450', '#3f9478', '#4a4858', '#38384a', seed=x, flat=True)
    W.hedge(-20, 580, L - 18, 24, '#1c5a4e', '#48a07c', seed=2); W.fog(L - 22, '#4fa8ac', .16)
    y1 = S.y_of(296); pts = [(x, S.y_of(shore(x))) for x in range(-30, 600, 14)]; cx = [(-30, S.y_of(-60))] + pts + [(600, S.y_of(-60))]; wat = B.mat('#1c6c80', .1, coat=1, bump=.35, bump_size=1.1); o = B.flat([(a, b) for a, b in cx], 1, wat, bevel=0); o.rotation_euler = (0, 0, 0); o.location.z = 4
    lily = B.mat('#3f9a62', .5, coat=.4); lily2 = B.mat('#5cb878', .5, coat=.4)
    for i, (x, l, q) in enumerate(((112, 262, 12), (138, 254, 9), (442, 258, 13), (470, 248, 9), (52, 196, 15), (28, 178, 11), (520, 190, 16), (538, 168, 11), (24, 120, 14), (540, 110, 13), (250, 268, 9), (330, 262, 10), (160, 88, 15), (404, 84, 15), (186, 76, 10))):
        y = S.y_of(l); o = B.flat([(cos(a) * q, sin(a) * q * 1.5) for a in [.35 + k * (2 * PI - .7) / 18 for k in range(19)]] + [(0, 0)], 1.2, lily if i % 2 else lily2, bevel=.3); o.location = (x, y, 5); o.rotation_euler = (0, 0, i * .9)
        if i % 3 == 0:
            for k in range(9): a = k * 2 * PI / 9; B.ball(x + cos(a) * q * .3, y + sin(a) * q * .3, 5 + q * .3, q * .3, B.mat('#ffc4e4', .5, glow=.35), .42, .9, 1, (.5 * sin(a), .5 * cos(a), a))
            B.ball(x, y, 5 + q * .34, q * .2, B.mat('#ffe27a', .5, glow=.8))
    trunk = ('#5a4a4a', '#40343c'); y = S.y_of(196); W.trunk(6, y, 330, 24, *trunk, lean=.02, seed=4); W.trunk(566, S.y_of(180), 330, 20, *trunk, lean=-.03, seed=6)      # two old willows at the water
    W.crown([(6, y, 330, 56), (56, y, 344, 44), (100, y + 8, 356, 34), (-10, y - 20, 300, 40)], '#1c5c4c', '#4fa884'); W.crown([(560, S.y_of(180), 330, 56), (508, S.y_of(180), 350, 42), (466, S.y_of(180) + 8, 362, 30)], '#1c5c4c', '#4fa884')
    for x0, s in ((4, 1), (556, -1)):
        for i in range(17): x = x0 + s * (4 + i * 6.4); top = 330 + i * 2; H = max(40, 170 - i * 7 + 26 * sin(i * 2.1)); W.strand(x, S.y_of(196) - 34 - i % 3 * 5, top, H, i)
    for bs in ([(-10, S.y_of(28), 0, 60), (40, S.y_of(8), -10, 46), (-14, S.y_of(80), -10, 52)], [(574, S.y_of(24), 0, 60), (520, S.y_of(4), -10, 44), (578, S.y_of(76), -10, 50)]): W.crown(bs, '#1f5a4c', '#5ab488')      # mossy banks
    for x, l, h, c in ((26, 66, 46, '#ff8a3a'), (50, 50, 30, '#ffa84a'), (8, 40, 34, '#ff8a3a'), (534, 64, 48, '#ff8a3a'), (510, 46, 30, '#ffa84a'), (552, 36, 36, '#ff7a3a')): W.toadstool(x, l, h, c, '#ffeec0', lit=.75)
    for x, l in ((32, 90), (528, 88)): W.glow(x, S.y_of(l) - 40, 60, '#ff9a4a', .5, 14)
    for x, l, h, c in ((30, 226, 21, '#ffb84a'), (532, 232, 21, '#ff9a5a'), (56, 152, 26, '#ff9a5a'), (508, 148, 26, '#ffb84a'), (170, 280, 13, '#ffb84a'), (278, 284, 12, '#ffa060'), (390, 280, 13, '#ffb84a'), (278, 176, 22, '#ffb84a'), (168, 176, 20, '#ff9a5a'), (388, 176, 20, '#ff9a5a')): W.paper_lantern(x, l, h, c)
    for x, z, c in ((44, 396, 44), (74, 446, 36), (520, 402, 44), (490, 450, 34)): W.hung_lantern(x, S.y_of(196) - 70, W.seen(0, 0, z, S.y_of(196) - 70), .72, chain=c, lit=.14)
    for x, l, s, q in ((16, 128, 1.5, 1), (548, 122, 1.6, 2), (66, 18, 1.1, 3), (494, 16, 1.1, 4)): W.fern(x, l, s, '#3f9a78', seed=q)
    for x, l, n in ((84, 214, 5), (478, 208, 5), (100, 50, 5), (462, 46, 5)): W.reeds(x, l, n, x)
    for x, l in ((70, 300), (140, 330), (210, 316), (352, 324), (420, 306), (490, 330), (250, 350), (318, 352)): B.ball(x, S.y_of(290) - 30, S.up(l - 280), 1.7, B.mat('#fff2a0', .5, glow=3)); W.halo(x, S.y_of(290) - 31, S.up(l - 280), 8, '#ffe88a', .4)


def brick_wall(x0, x1, z0, z1, y, cols, w=38, h=20, hole=None, seed=1):
    r = random.Random(seed); ms = [B.mat(c, .85, bump=.35, bump_size=6) for c in cols]; j = 0; z = z0
    while z < z1:
        x = x0 - (w / 2 if j % 2 else 0)
        while x < x1:
            q = w * r.uniform(.86, 1.12)
            if not hole or not hole(x + q / 2, z + h / 2): B.box(x + q / 2, y + r.uniform(-1, 1.6), z + h / 2, q - 1.6, 12, h - 1.6, ms[r.randrange(len(ms))], 2.4)
            x += q
        z += h; j += 1


def vault_door():
    W.hour('#ffdcae', 1.75, '#8a7ad8', .62, (.5, .9, -.8), .3); S.T['sky'] = ('#1c1636', '#2a2148', .5); y = S.y_of(170); up = lambda l: S.up(l - 170); cx, cz, R = 280, up(330), 168
    ston = ('#6a5688', '#5e4c7c', '#75609a', '#665290'); B.box(280, y + 30, 160, 700, 6, 700, B.mat('#33284e', .9)); brick_wall(-20, 580, -10, up(562), y + 6, ston, 44, 24, lambda x, z: math.hypot(x - cx, z - cz) < R - 4, 3)
    n = 22; a_, b_ = B.mat('#9a86bc', .75, bump=.3), B.mat('#8874ac', .75, bump=.3)      # the ring of stones round the door
    for i in range(n): a = 2 * PI * i / n; o = B.box(cx + cos(a) * (R + 13), y - 6, cz + sin(a) * (R + 13), 30, 22, 48, a_ if i % 2 else b_, 4, rot=(0, -a, 0))
    br, dk, br2 = B.mat('#e0a040', .32, coat=.4, metal=.45), B.mat('#a8682c', .45, coat=.2, metal=.4), B.mat('#c8883a', .4, coat=.3, metal=.4); F = (PI / 2, 0, 0)
    B.cyl(cx, y + 6, cz, R + 2, 12, dk, rot=F, bevel=3, n=96); B.ring(cx, y - 2, cz, R - 8, 9, br, rot=F); B.ring(cx, y - 1, cz, R * .66, 5, br, rot=F); B.cyl(cx, y, cz, R * .3, 12, br2, rot=F, bevel=4, n=64); B.ring(cx, y - 7, cz, R * .3, 5, br, rot=F)
    for i in range(24): a = 2 * PI * i / 24; B.ball(cx + cos(a) * (R - 8), y - 10, cz + sin(a) * (R - 8), 4.4, br2, 1, .7, 1)
    for i in range(8):
        a = PI / 8 + i * PI / 4; c, s_ = cos(a), sin(a); B.tube([(cx + c * R * .33, y - 2, cz + s_ * R * .33), (cx + c * R * .9, y - 2, cz + s_ * R * .9)], [8, 6.4], br, smooth=False); t = lambda q, d: (cx + cos(a + d) * R * q, y - 2, cz + sin(a + d) * R * q)
        for k in (-1, 1): B.tube([t(.86, k * .06), t(.82, k * .22), t(.72, k * .27), t(.7, k * .16), t(.76, k * .13)], [3.4, 3.2, 2.8, 2.4, 2.6], br2); B.tube([t(.6, k * .06), t(.58, k * .28), t(.47, k * .3), t(.47, k * .14)], [3., 2.8, 2.4, 2.4], br2)
    B.cyl(cx, y - 8, cz, 29, 6, dk, rot=F, bevel=2); g = B.mat('#b070ff', .1, coat=1, glow=.7); B.ball(cx, y - 11, cz, 23, g, 1, .5, 1); B.ball(cx - 8, y - 22, cz + 9, 5, B.mat('#ffffff', .2, glow=1), 1.2, .3, .8)
    for k in (-1, 1): B.cyl(cx + k * (R * .3 + 26), y - 5, cz, 9, 8, br, rot=F, bevel=2.4); B.cyl(cx + k * (R * .3 + 26), y - 9.4, cz + 2, 2.4, 2, B.mat('#2a1a3a', .8), rot=F, bevel=.4); B.box(cx + k * (R * .3 + 26), y - 9.4, cz - 3, 2.6, 2, 8, B.mat('#2a1a3a', .8), .4)      # the two locks
    W.glow(cx, y - 40, cz, '#b888ff', .7, 24); W.glow(cx, y - 170, up(420), '#ffc070', 5.4, 50)
    for k in (-1, 1):      # a pillar, a lamp on a chain, a bowl of fire and gems on each side
        x = cx + k * 238; p, q = B.mat('#8a74ae', .75, bump=.3, second='#7a649e'), B.mat('#a690c8', .7, bump=.3); yy = y - 34; B.lathe([(27, 0), (24, 4)] + [(24, up(560))], p, x, yy, 0, curve=False)
        for i in range(10): a = -PI * (i + .5) / 10; B.tube([(x + cos(a) * 24, yy + sin(a) * 24, 44), (x + cos(a) * 24, yy + sin(a) * 24, up(540))], 3, p, smooth=False)
        B.box(x, yy, 14, 74, 74, 28, q, 5); B.box(x, yy, 34, 62, 62, 14, p, 5); [B.ring(x, yy, up(l), 27, 5, br) for l in (242, 470)]
        lx = cx + k * 190; ly = y - 62; B.tube([(lx, ly, up(600)), (lx, ly, up(392) + 28)], 1.4, br2); D.lantern(lx, ly, up(392), .95, '#ffd070', .22, 2.4); W.halo(lx, ly - 16, up(392), 60, '#ffb85a', .42); W.glow(cx + k * 262, y - 90, up(470), '#ff9a4a', 1.3, 14)
        for a, b, h, c in ((0, 0, 30, '#b070ff'), (13, 4, 21, '#d89aff'), (-13, 3, 19, '#8a5cf0'), (6, -10, 14, '#d89aff')): W.crystal(cx + k * 250 + a, yy - 62 + b, h * 1.35, h * .36, c, a * .018)
        W.glow(cx + k * 250, yy - 90, 36, '#b080ff', .22, 8)
    for i in range(7): l = 170 - 12 - i * 26; w = 380 + i * 34; B.box(cx, S.y_of(170) - 30 - i * 26, -9 - i * 23, w, 60, 22, B.mat(B.mix('#8a74ae', '#6c5890', i / 7), .8, bump=.3, bump_size=5), 4)      # the steps
    rug = B.mat('#a83048', .9, bump=.4, bump_size=40)
    for i in range(7): B.box(cx, S.y_of(170) - 32 - i * 26, 2.6 - i * 23, 150, 58, 1.6, rug, .6); B.box(cx, S.y_of(170) - 60.6 - i * 26, -9 - i * 23, 150, 1.6, 22, rug, .6); [B.box(cx + k * 68, S.y_of(170) - 61.4 - i * 26, -9 - i * 23, 5, 1.6, 22, br, .4) for k in (-1, 1)]
    r = random.Random(7)
    for i in range(60): k = r.choice((-1, 1)); j = r.randrange(0, 6); x = cx + k * r.uniform(100, 176 + j * 17); B.cyl(x, S.y_of(170) - 40 - j * 26 + r.uniform(-8, 6), 4 - j * 23, 5, 2, B.mat('#ffc640', .3, metal=.4, coat=.4), rot=(r.uniform(-.3, .3), r.uniform(-.3, .3), 0), bevel=.6)


def road_night():
    """A road seen from high up; its top fits on its bottom, for it rolls for ever."""
    W.hour('#c4d0ff', 1.7, '#7886cc', .72, (-.6, .5, -1)); S.T['sky'] = ('#1c2a4c', '#1c2a4c', .5); y = S.y_of; H = 560; Y0, Y1 = y(-300), y(900); m = (Y0 + Y1) / 2
    B.box(280, m, -4, 480, Y1 - Y0, 8, B.mat('#39435f', .9, bump=.3, bump_size=30), 0); [B.box(k, m, -2.6, 90, Y1 - Y0, 6, B.mat('#58708a', .9), 0) for k in (-9, 569)]
    red, wh = B.mat('#e0483e', .5, coat=.3), B.mat('#fff4e2', .5, coat=.3); r = random.Random(5); cob = [B.mat(c, .8, bump=.25) for c in ('#8a8fb0', '#7c82a6', '#989dbc', '#8388aa')]; st = [[(r.uniform(.8, 1.2), r.randrange(4)) for _ in range(6)] for _ in range(40)]
    for j in range(-6, 26):
        for k in (39, 521): B.box(k, y(j * 35 + 17.5), 3, 10, y(35) - 1, 9, red if j % 2 else wh, 2)
    for d in (-H, 0, H):
        for j in range(40):
            for i in range(3): q, c = st[j][i]; B.box(27 - i * 12, y(j * 14 + 7 + d), 1.4, 11 * min(1, q), y(12.6), 6, cob[c], 2); B.box(533 + i * 12, y(j * 14 + (7 if i % 2 else 0) + d), 1.4, 11 * min(1, q), y(12.6), 6, cob[(c + i) % 4], 2)
        for x, l, k in ((20, 60, 1), (540, 200, -1), (20, 340, 1), (540, 480, -1)):      # street lamps that lean over the road
            Y = y(l + d); iron = B.mat('#2f4058', .4, coat=.4); B.cyl(x, Y, 4, 5, 8, iron); B.tube([(x, Y, 0), (x, Y, 44), (x + k * 5, Y, 52), (x + k * 14, Y, 50)], [2, 1.7, 1.5, 1.4], iron); B.cyl(x + k * 14, Y, 47, 5.6, 4, iron, r2=2.4); B.ball(x + k * 14, Y, 43, 5, B.mat('#ffdc8a', .4, glow=2)); W.glow(x + k * 34, Y, 46, '#ffb858', 2.6, 8)
        for x, l, c, t in ((4, 128, '#e8584a', '#fff0d0'), (556, 60, '#4a90d8', '#fff0d0'), (4, 250, '#4fb07c', '#ffe8c0'), (556, 340, '#e8584a', '#ffe8c0'), (4, 478, '#f0a83a', '#fff0d0')): W.roof_house(x, y(l + d), c, t)
        for x, l, s in ((4, 20, .5), (556, 128, .55), (6, 190, .5), (554, 272, .5), (4, 408, .55), (556, 420, .5), (556, 544, .5)): W.crown([(x, y(l + d), 13, 13), (x + 7, y(l + d) - 5, 9, 9), (x - 6, y(l + d) + 5, 10, 10)], '#1f6a4c', '#5cba78')
        for x, l, k in ((28, 296, 1), (532, 20, -1)): W.letter_box(x, y(l + d))
        for x, l in ((24, 98), (24, 432), (536, 250), (536, 390)): Y = y(l + d); B.cyl(x, Y, 6, 6, 9, B.mat('#c8744a', .7), r2=7); [B.ball(x + cos(a) * 3.6, Y + sin(a) * 3.6, 12, 3.4, B.mat(c, .6)) for a, c in ((0, '#ff8ab0'), (2, '#ffd85a'), (4, '#ffffff'))]


# ---------------------------------------------------------------- the ground of a level map when a game has no place of its own: a calm meadow, seen from above
def level_meadow(kind='day'):
    """day: any game; snow, fire: the maps of the Archery Range in the mountains and beside the volcano, with the tents of the fair far away."""
    snow, fire = kind == 'snow', kind == 'fire'; L = 452; far = 5000; r = random.Random(4)
    if fire: W.hour('#ffc08c', 3.1, '#d08a90', .82, (.7, .72, -.9), .2)
    elif snow: W.hour('#fff2dc', 2.4, '#d4e4ff', .72)
    S.T['sky'] = {'day': ('#58bcf2', '#e4f6fb', .3), 'snow': ('#66aee6', '#eaf5fd', .3), 'fire': ('#5a2c58', '#ff9f5c', .24)}[kind]
    lo, hi, lit = {'day': ('#6ab84a', '#92d45e', '#b6e47a'), 'snow': ('#d6e4f4', '#f4f9ff', '#ffffff'), 'fire': ('#6e4644', '#94675a', '#ac7a62')}[kind]
    def patch(x, l): d = abs(x - 280 - 90 * sin(l / 120.)) / 210; return (lit, max(0, 1 - d) * .6) if d < 1 else None
    W.ground(L + 12, lo, hi, patch, size=.005, wave=7)
    if fire:
        for x, R, H, q in ((90, 150, 74, 1), (260, 170, 96, 2), (470, 170, 88, 4)): W.mount(x, far, W.seen(0, 0, L - 6, far), R, H, q, 2, '#8a4c66', '#6a3a58')
        for x, r in ((250, 120), (420, 90)): W.halo(x, far - 600, W.seen(0, 0, L + 20, far - 600), r, '#ff8a3a', .4)
        [S.hill(x, L + 6, w, h, '#8e525c', 900) for x, h, w in ((40, 40, 300), (400, 46, 420))]
    else:
        for x, R, H, q in ((70, 150, 96, 1), (240, 160, 122, 2), (430, 170, 112, 4), (560, 130, 92, 5)): W.mount(x, far, W.seen(0, 0, L - 6, far), R, H, q, .66 if not snow else .5, '#94b2e4', '#7292ce')
        W.haze(L - 10, far - 400, '#e8f6f2' if not snow else '#eef6fc', .55); S.hill(120, L + 6, 420, 46, '#b4e094' if not snow else '#e6f0fa', 1000); S.hill(450, L + 6, 460, 52, '#a4d886' if not snow else '#dbe8f6', 1100)
    if snow:
        for x, l, h in ((14, 420, 96), (70, 440, 62), (546, 416, 104), (494, 440, 66), (-4, 330, 92), (566, 312, 96), (24, 236, 70), (548, 232, 64)): S.pine(x, l, h, '#22705a', snow=True)
        for i in range(60): x, l = r.uniform(0, 560), r.uniform(60, 420); q = r.uniform(4, 11); B.ball(x, S.y_of(l), -q * .16, q, B.mat('#ffffff', .8, soft=.2), 1.5, 1, .26)
        for x, l, w in ((60, 300, 120), (500, 276, 140), (250, 402, 150), (420, 200, 160), (120, 190, 150)): B.ball(x, S.y_of(l), -4, w * .5, B.mat('#fbfdff', .8, soft=.2), 1, .6, .13)
        W.snowman(96, 336, 40); W.stones(((40, 270, 9), (524, 258, 10), (506, 250, 6), (400, 236, 6)), '#b4c0d8')
    elif fire:
        for x, l, q in ((18, 408, 30), (62, 432, 18), (540, 406, 32), (498, 430, 17), (8, 300, 22), (552, 290, 24), (30, 226, 12), (530, 226, 13)): W.boulder(x, l, q, '#7c5662', x)
        for x, l, h in ((44, 380, 62), (516, 372, 66), (548, 330, 48)): W.dry_tree(x, l, h, x)
        for x, l, q in ((90, 330, 17), (478, 336, 15), (250, 408, 11), (520, 240, 14), (36, 252, 12)): W.lava(x, l, q, x * .1)
        for i in range(80): W.boulder(i * 83.7 % 556, 60 + i * 47.3 % 380, 1.6 + i % 4 * .8, '#a07a70' if i % 2 else '#6a4648', i)
    else:
        for x, l, h in ((14, 420, 96), (66, 440, 62), (548, 416, 104), (496, 440, 66), (300, 452, 40), (326, 452, 32), (190, 452, 34), (-4, 330, 92), (566, 312, 96)): W.oak(x, l, h, h * .055, '#38944a', '#98da62', seed=int(x + l))
        W.blades(5200, -10, L - 6, '#5aa840', '#bcea84', (5, 9), 3, lambda x, l: .7, w=1.7); W.flowers(70, 226, L - 20, ('#ffffff', '#ffe066', '#ff9cc2', '#ffffff', '#b48cf0'), 5, 1.4)
        W.hedge(100, 172, 436, 18, '#4aa24c', '#9cdc68', seed=3, dots='#ff7a9a'); W.hedge(380, 440, 438, 17, '#4aa24c', '#9cdc68', seed=5, dots='#ff7a9a'); W.stones(((36, 300, 9), (50, 292, 6), (524, 258, 10), (506, 250, 6), (250, 420, 6), (150, 250, 7), (400, 236, 7)), '#c8c6cc')
        for x, l, h in ((44, 380, 16), (56, 374, 11), (512, 372, 15)): W.toadstool(x, l, h)
    if snow or fire: fair_tents(kind)
def fair_tents(kind, l=418, k=.62, x0=0):
    """The tents of the fair, small and far away, with flags between them."""
    T = {'day': (('#e8483a', '#3f8fdc', '#f5a52c'), '#fff8ea'), 'snow': (('#3f8fdc', '#e8483a', '#2fae9c'), '#ffffff'), 'fire': (('#ee5236', '#f5a52c', '#9a68d0'), '#ffeccb')}[kind]
    for x, w, h, c in ((168, 78, 80, 0), (280, 62, 64, 1), (394, 68, 72, 2)): tent_at(x0 + x, l, w * k, h * k, T[0][c], T[1], lit=1.3 if kind == 'fire' else 0)
def level_snow(): level_meadow('snow')
def level_fire(): level_meadow('fire')


def seamless(f):
    """The dark road gets a little lighter from top to bottom: make its two ends the same, so that no line shows where the picture repeats."""
    import numpy as np
    from PIL import Image
    a = np.asarray(Image.open(f).convert('RGB')).astype(float); h, w = a.shape[:2]; x0, x1 = round(w * .082), round(w * .918); m = 24
    d = np.pad(a[-4:, x0:x1].mean(0) - a[:4, x0:x1].mean(0), ((m, m), (0, 0)), mode='edge'); d = np.stack([np.convolve(d[:, k], np.ones(2 * m + 1) / (2 * m + 1), 'valid') for k in range(3)], 1)
    a[:, x0:x1] += d[None] * (.5 - np.linspace(0, 1, h))[:, None, None] + np.random.default_rng(1).uniform(-.5, .5, (h, x1 - x0, 1))
    Image.fromarray(a.round().clip(0, 255).astype('uint8')).save(f, quality=90, method=6)


ALL = {'wood_day': (wood_day, 560, 560, 18), 'wood_eve': (wood_eve, 560, 560, 18), 'wood_night': (wood_night, 560, 560, 18),
       'fair_day': (fair_day, 560, 560, 14), 'fair_snow': (fair_snow, 560, 560, 14), 'fair_fire': (fair_fire, 560, 560, 14),
       'wood_torch': (wood_torch, 560, 500, 28), 'glow_pond': (glow_pond, 560, 560, 20), 'vault_door': (vault_door, 560, 560, 12), 'road_night': (road_night, 560, 560, 62), 'level_meadow': (level_meadow, 560, 560, 34), 'level_snow': (level_snow, 560, 560, 34), 'level_fire': (level_fire, 560, 560, 34)}
Q = {'wood_day': 76, 'wood_eve': 76, 'wood_night': 80, 'wood_torch': 76, 'level_meadow': 74, 'fair_day': 80, 'vault_door': 80}      # grass costs much: a little stronger packing cannot be seen
if __name__ == '__main__':
    import traceback
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL):
        f, w, h, p = ALL[n]
        try:
            out = S.scene(n, f, w, h, p, out=os.environ.get('OUT'), quality=Q.get(n, 84))
            if n == 'road_night': seamless(out)
        except Exception: traceback.print_exc()      # one bad scene must not stop the others
