"""The backgrounds of Night Mail (src/ui/deep/courier_art.js): a wet village street at night, blue moonlight and warm lamps.
  tools/boards/blend.sh tools/boards/scenes_lantern_courier.py street,road,window,map,two,eve,snow      (SAMPLES=10 PX=1 for a quick look, OUT=<folder>)
Units of the board; a place on the board (x, y from the top) is a line of 560 - y in scene.py. The road is one piece of a pattern: what leaves at the top comes in at the bottom."""
import bpy, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b3d as B, scene as S
from mathutils import Vector
pi, cos, sin = math.pi, math.cos, math.sin
L = {'h': 560}


def F(y): return S.y_of(L['h'] - y)
def light(x, y, z, power, col='#ffbe6a', size=6.):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = power * 1e4; l.color = B.lin(col)[:3]; l.shadow_soft_size = size; o = bpy.data.objects.new('p', l); o.location = (x, y, z); bpy.context.scene.collection.objects.link(o); return o
def wood(c, coat=.2): return B.mat(c, .55, coat=coat, bump=.25, bump_size=3, second=B.darker(c, .1))
GLASS = lambda k=1.: B.mat('#ffcf74', .3, glow=1.5 * k)


def shot(name, fn, w=560, h=560, pitch=14, sky=None, moon=.9, air=.42, blend=0, quality=82):
    from PIL import Image
    B.reset(); L['h'] = h; S.T.update(pitch=pitch, w=w, h=h); fn(); sc = bpy.context.scene; r = sc.render; a = math.radians(pitch); H = h + blend
    W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; g = W.node_tree.nodes['Background']; g.inputs[0].default_value = B.lin('#6f8ae0'); g.inputs[1].default_value = air
    l = bpy.data.lights.new('m', 'SUN'); l.energy = moon; l.angle = .2; l.color = B.lin('#a9c0ff')[:3]; o = bpy.data.objects.new('m', l); o.rotation_euler = Vector((-.6, .7, -1)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
    r.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(os.environ.get('SAMPLES', '40')); sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .04; sc.cycles.sample_clamp_indirect = 3
    px = float(os.environ.get('PX', 2.)); r.resolution_x, r.resolution_y = round(w * px), round(H * px); r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('THREADS', '2'))
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = max(w, H); cam.clip_end = 20000; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    d = Vector((0, -cos(a), sin(a))); u = Vector((0, sin(a), cos(a))); co.location = Vector((w / 2, 0, 0)) + u * (H / 2) + d * 6000; co.rotation_euler = (pi / 2 - a, 0, 0)
    dst = os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/ui/boards/scenes'); os.makedirs(dst, exist_ok=True); tmp = os.path.join(os.environ.get('TMPDIR', '/tmp'), name + '_%d.png' % os.getpid()); r.filepath = tmp; bpy.ops.render.render(write_still=True)
    im = Image.open(tmp).convert('RGBA'); os.remove(tmp); bg = Image.new('RGBA', (1, im.height), (18, 26, 60, 255))
    if sky:
        for y in range(im.height):
            t = y / px; i = max(k for k, s in enumerate(sky) if s[0] <= t); p, q = sky[i], sky[min(i + 1, len(sky) - 1)]; k = 0 if p is q else (t - p[0]) / (q[0] - p[0]); bg.putpixel((0, y), tuple(int(B.mix(p[1], q[1], k)[n:n + 2], 16) for n in (1, 3, 5)) + (255,))
    im = Image.alpha_composite(bg.resize(im.size), im).convert('RGB')
    if blend:      # the extra strip at the top is the same place as the strip at the bottom: they flow into each other
        n = round(blend * px); top, low = im.crop((0, 0, im.width, n)), im.crop((0, im.height - n, im.width, im.height)); ramp = Image.new('L', (1, n))
        for y in range(n): ramp.putpixel((0, y), round(255 * y / max(1, n - 1)))
        im.paste(Image.composite(low, top, ramp.resize((im.width, n)).transpose(Image.FLIP_TOP_BOTTOM)), (0, im.height - n)); im = im.crop((0, n, im.width, im.height))
    f = os.path.join(dst, name + '.webp'); im.save(f, quality=quality, method=6); print(name, im.size, os.path.getsize(f) // 1024, 'KB', flush=True)


# ---------------------------------------------------------------- pieces
def bricks(x0, x1, z0, z1, y, col, seed=1, w=25, h=11.5, skip=None, hole=None):
    rnd = random.Random(seed); back = B.mat(B.darker(col, .32), .9)
    for a, b, c, d in ([(x0, x1, z0, z1)] if not hole else [(x0, hole[0], z0, z1), (hole[1], x1, z0, z1), (hole[0], hole[1], z0, hole[2]), (hole[0], hole[1], hole[3], z1)]): B.box((a + b) / 2, y + 8, (c + d) / 2, b - a, 12, d - c, back, 0)
    ms = [B.mat(B.mix(col, q, k), .8, bump=.3, bump_size=8) for q, k in ((col, 0), ('#ffffff', .07), ('#201020', .12), ('#d09060', .12))]; j = 0; z = z0
    while z < z1:
        x = x0 - (w / 2 if j % 2 else 0)
        while x < x1:
            a, b = max(x, x0), min(x + w, x1)
            if b - a > 4 and not (skip and skip((a + b) / 2, z + h / 2)): B.box((a + b) / 2, y + rnd.random() * 1.2, z + h / 2, b - a - 1.6, 6, h - 1.6, ms[min(3, int(rnd.random() ** 1.5 * 4))], 1.6)
            x += w
        z += h; j += 1
def lantern(x, y, z, s=1., power=9):
    m = B.mat('#39405e', .45, coat=.5, metal=.3); B.tube([(x, y + 16 * s, z + 12 * s), (x, y + 6 * s, z + 26 * s), (x, y - 6 * s, z + 21 * s)], 1.7 * s, m); B.lathe([(3 * s, 0), (7 * s, 3 * s), (8 * s, 14 * s), (6 * s, 15 * s)], B.mat('#ffd886', .3, glow=2.4), x, y - 6 * s, z, curve=False); B.lathe([(10 * s, 0), (6 * s, 5 * s), (0, 9 * s)], m, x, y - 6 * s, z + 14 * s); B.cyl(x, y - 6 * s, z - 1 * s, 5 * s, 2.4 * s, m); light(x, y - 22 * s, z + 4, power)
def lamp_post(x, y, h=92, arm=0, power=16, s=1.):
    m = B.mat('#39405e', .4, coat=.5, metal=.3); B.lathe([(8 * s, 0), (8 * s, 4), (4 * s, 8), (2.6 * s, 18)], m, x, y, 0); B.cyl(x, y, h / 2, 2.3 * s, h, m, bevel=.4); X = x + arm
    if arm: B.tube([(x, y, h - 4), (x + arm * .3, y, h + 7), (X, y, h + 5)], 1.9 * s, m)
    B.lathe([(4 * s, 0), (8 * s, 3), (9 * s, 14 * s), (6 * s, 15 * s)], B.mat('#ffe09a', .3, glow=2.6), X, y, h - 12 * s, curve=False); B.lathe([(12 * s, 0), (7 * s, 6 * s), (0, 11 * s)], m, X, y, h + 2); light(X, y - 14, h - 14, power)
def bush(x, y, w, leaf='#3f7a5c'): B.blob([(x - w * .3, y, w * .13, w * .2), (x - w * .1, y - 2, w * .22, w * .24), (x + w * .13, y, w * .24, w * .23), (x + w * .32, y, w * .12, w * .19)], B.mat(leaf, .75, bump=.5, bump_size=10, second=B.lighter(leaf, .14)), res=max(1.3, w * .035), stiff=2.2)
def cobbles(x0, x1, y0, y1, s, cols, seed=2, coat=.8, z=0):
    rnd = random.Random(seed); ms = [B.mat(c, .28, coat=coat, bump=.25, bump_size=9) for c in cols]; n = int((y1 - y0) / s)
    for j in range(n):
        x = x0 - (s * .6 if j % 2 else 0)
        while x < x1: w = s * (1.1 + rnd.random() * .5); B.box(x + w / 2, y0 + (j + .5) * s, z - 4 + rnd.random() * .8, w - 1.6, s - 1.6, 8, ms[rnd.randrange(len(ms))], 2.6); x += w


# ---------------------------------------------------------------- the four windows (choose and write): the cards hide most of it, the edges set the mood
def street():
    y = F(272); top = S.up(290); hole = lambda x, z: False
    bricks(-10, 279, 6, top, y, '#a45e4c', 3); bricks(281, 570, 6, top, y, '#7a6aa8', 5)
    B.box(280, y - 6, top / 2, 9, 12, top, wood('#5a4468'), 2); st = B.mat('#a7b0cc', .8, bump=.3, bump_size=6)
    for x, c in ((134.5, '#c9b7a6'), (425.5, '#b9b6d2')): B.box(x, y - 6, S.up(272 - 133), 289, 13, 7, B.mat(c, .7, bump=.2), 2); B.box(x, y - 5, 9, 289, 14, 18, B.mat(B.darker(c, .2), .8, bump=.3), 2)
    for x in (52, 326): [B.box(x, y - 3, S.up(272 - q), 98, 8, 108, wood('#6b4030'), 4) for q in (62, 190)]
    for x in (10, 550):
        for k in range(16): a = random.Random(k * 7 + x); B.ball(x + (a.random() - .5) * 26, y - 5 - a.random() * 5, 12 + k * 16 + a.random() * 10, 7 + a.random() * 5, B.mat(('#3f7a5c', '#4c8c62', '#356a58')[k % 3], .7), 1.2, .6, 1)
    lantern(280, y - 14, S.up(272 - 118), 1.05, 16)
    cobbles(-20, 580, F(700), y, 27, ('#46568e', '#3d4c82', '#51629c', '#445492')); B.box(280, y - 14, 0, 600, 26, 12, st, 3)
    for x, l, r in ((60, 520, 40), (300, 430, 56), (500, 540, 46), (170, 330, 34), (470, 320, 40)): B.ball(x, F(l), .6, r, B.mat('#6f8ed8', .03, coat=1), 1, .9, .02)
    light(130, y - 60, 120, 14); light(430, y - 60, 120, 14); light(280, F(420), 90, 14, '#ffb45c')


# ---------------------------------------------------------------- the road from above; a pattern of 560
PITCH = 60; PER = 560 / sin(math.radians(PITCH))
def road(base='#33426f'):
    def part(o):
        P = lambda line: o + line / sin(math.radians(PITCH)); rnd = random.Random(11)
        for i in range(8): [B.box(x, P(i * 70 + 26 + 19), .7, 7, 42, 1.4, B.mat('#dfe6f8', .4, coat=.4), .6) for x in (215, 345)]
        for k in (0, 1):
            X = 41 if not k else 519; d = -1 if not k else 1; edge = 82 if not k else 478
            for i in range(14): B.box(edge - d * -2, P(i * 40 + 20), 4, 11, 44.6, 12, B.mat('#b6c0dc', .5, coat=.4, bump=.2), 2.2)
            for i in range(14):
                for j in range(3): B.box(X + (j - 1) * 27 + d * 4, P(i * 40 + 20), 1, 25.6, 44.6, 12, B.mat(('#7583b2', '#6b79aa', '#7e8cba')[rnd.randrange(3)], .4, coat=.5, bump=.2), 1.6)
        for x, l, w, h, c, r in ((4, 110, 62, 92, '#b06450', '#8a3f4c'), (4, 390, 62, 80, '#c49a68', '#4f6aa0'), (556, 250, 62, 88, '#7a72b4', '#a4523e'), (556, 530, 62, 84, '#5f9a92', '#7a4a78')):
            y = P(l); B.box(x, y, 30, w, h, 60, B.mat(c, .85, bump=.3, bump_size=4), 3); m = B.mat(r, .5, coat=.5, bump=.4, bump_size=10); d = 1 if x < 280 else -1
            for q in (-1, 1): B.box(x + q * w * .27, y, 73, w * .66, h + 10, 6, m, 2, rot=(0, q * .62, 0))
            B.box(x + d * 12, y + h * .2, 92, 12, 12, 26, B.mat('#a4705c', .9), 2)
            for q in (-1, 1): B.box(x + d * (10 if q > 0 else -10), y - h / 2 - 1, 30, 14, 3, 24, GLASS(.9), 2)
            B.box(x + d * (w / 2 + 1), y - 8, 26, 3, 26, 34, GLASS(1.1), 1.5); light(x + d * (w / 2 + 22), y - 8, 34, 5)
        for x, l, w in ((24, 20, 44), (22, 296, 40), (536, 128, 44), (538, 420, 40)): bush(x, P(l), w)
        for x, l in ((50, 250), (510, 40)): B.box(x, P(l), 12, 24, 14, 5, wood('#b98050'), 2); [B.box(x + q * 9, P(l), 6, 3, 12, 10, B.mat('#39405e', .5), 1) for q in (-1, 1)]
        B.cyl(504, P(330), 16, 8.5, 32, B.mat('#d8402e', .3, coat=.8), bevel=3); B.ball(504, P(330), 32, 8.5, B.mat('#e8584a', .3, coat=.8), 1, 1, .6); B.box(504, P(330) - 8, 26, 9, 2, 2.4, B.mat('#1a1c30', .5), .4)
        for x, l in ((62, 468), (498, 328 - 0), (62, 188), (498, 48)): lamp_post(x if x < 280 else 498, P(l), 60, 22 if x < 280 else -22, 15, .9)
    B.box(280, 0, -3, 700, 6000, 6, B.mat(base, .34, coat=.55, bump=.5, bump_size=16), 0)
    for i in (-1, 0, 1, 2): part(i * PER)


# ---------------------------------------------------------------- one lit window from near: somebody reads the letter
def window():
    y = F(470); z = lambda v: S.up(470 - v); x0, x1, a, b = 116, 444, z(404), z(118); inside = lambda x, q: x0 - 12 < x < x1 + 12 and a - 12 < q < b + 12
    bricks(-10, 570, -110, z(-14), y, '#8a5a6a', 4, 34, 16, inside, (x0 - 6, x1 + 6, a - 6, b + 6)); fr = wood('#e9dcc6', .3)
    B.box(280, y + 72, (a + b) / 2, 420, 6, b - a + 90, B.mat('#f6c98a', .85, glow=.32, bump=.1), 0)
    for i in range(9): B.box(110 + i * 43, y + 68, (a + b) / 2, 9, 3, b - a + 80, B.mat('#f9dba6', .85, glow=.36), 0)
    B.box(174, y + 58, z(205), 96, 26, 6, wood('#a06a3c'), 1.6)
    for i, (c, h) in enumerate((('#d8503e', 36), ('#3f86c8', 42), ('#f2c23a', 32), ('#4ea05c', 40), ('#8a5cb8', 35))): B.box(140 + i * 11, y + 56, z(205) + 3 + h / 2, 9.6, 18, h, B.mat(c, .6), 1.2)
    B.lathe([(8, 0), (11, 8), (6, 18), (7, 22)], B.mat('#4fa0a8', .3, coat=.6), 208, y + 54, z(205) + 3); B.ball(208, y + 54, z(205) + 32, 13, B.mat('#5fae62', .8, bump=.5, bump_size=14))
    B.box(378, y + 64, z(196), 66, 4, 54, wood('#8a5a34'), 2); B.box(378, y + 61, z(196), 54, 3, 42, B.mat('#8fc4e0', .6), 1); B.ball(372, y + 59, z(214), 20, B.mat('#6cb05a', .7), 1.2, .1, .6); B.ball(394, y + 59, z(184), 6, B.mat('#ffe48a', .6), 1, .2, 1)
    for k, x in ((-1, x0 + 22), (1, x1 - 22)): [B.tube([(x + (j - 1.5) * 13 + (0 if q > 3 else k * (3 - q) * 2), y + 24 + (j % 2) * 3, b + 6 - (b - a + 10) * q / 8) for q in range(9)], 8.6, B.mat(('#c84a5a', '#b43f50')[j % 2], .8, bump=.2, bump_size=30)) for j in range(4)]
    B.box(280, y - 8, b + 9, 366, 24, 20, fr, 4); [B.box(x, y - 6, (a + b) / 2, 20, 20, b - a + 24, fr, 4) for x in (x0 - 9, x1 + 9)]; B.box(280, y - 12, b + 24, 392, 34, 9, B.mat('#f6ecd8', .6), 3); B.box(280, y - 22, a - 10, 396, 52, 16, B.mat('#f6ecd8', .5, coat=.2), 4)
    for x, c in ((62, '#ff8aa8'), (498, '#ffd24a')):
        B.box(x, y - 26, z(420), 74, 26, 26, wood('#a8623c'), 3); [B.ball(x - 30 + i * 10, y - 30 - (i % 2) * 5, z(420) + 20 + (i % 3) * 5, 11, B.mat('#4c8c62', .8)) for i in range(7)]; [B.ball(x - 28 + i * 11, y - 42, z(420) + 24 + (i * 5 % 3) * 7, 5.4, B.mat((c, '#fff4ea')[i % 2], .6)) for i in range(6)]
    [lantern(x, y - 18, z(190), 1.7, 26) for x in (52, 508)]; light(280, y + 20, b - 24, 40, '#ffd08a', 20); light(280, y - 60, a - 60, 10)


# ---------------------------------------------------------------- the village: the map of the levels and the end
def house(x, line, w, h, col, roof, lit=2, d=54, chim=1):
    y, H = S.y_of(line) + d / 2, S.up(h * .56); f = y - d / 2; B.box(x, y, H / 2, w, d, H, B.mat(col, .85, bump=.3, bump_size=5), 3); m = B.mat(roof, .55, coat=.3, bump=.5, bump_size=9); t = S.up(h * .44); B.flat([(-w * .6, 0), (w * .6, 0), (w * .46, t * .9), (-w * .46, t * .9)], d + 12, m, y=y, bevel=3, x=x, z=H - 2)
    B.box(x + chim * w * .24, y, H + t, w * .13, 12, t * .8, B.mat('#a4705c', .9), 2); B.box(x, f - 1, H * .3, w * .2, 4, H * .58, wood('#6b4430'), 2); g = GLASS(1.)
    for k in ((-1, 1) if lit > 1 else (chim,)): B.box(x + k * w * .3, f - .6, H * .56, w * .23, 3, H * .36, wood('#f0e2c8'), 1.4); B.box(x + k * w * .3, f - 2.2, H * .56, w * .17, 2, H * .28, g, 1); light(x + k * w * .3, f - 16, H * .5, 3.2)
    B.box(x, f - 4, H + t * .42, w * .17, 6, t * .4, g, 2)
def village():
    far = 2600; a = math.radians(14); G = B.mat('#38568a', .95, bump=.3, bump_size=2, second='#2f4a7c'); S_ = B.box(280, S.y_of(262) / 2 - 300, -10, 1400, S.y_of(262) + 600, 20, G, 0)
    for x, w, h, c in ((90, 460, 66, '#2b3c72'), (440, 520, 86, '#25356a')): S.hill(x, 262, w, h, c, 300)
    B.ball(476, far, (560 - 128 - far * sin(a)) / cos(a), 25, B.mat('#fff0c8', .8, glow=.55, bump=.3, bump_size=8), 1, .3, 1)
    for x, l, h in ((18, 250, 86), (152, 262, 64), (404, 262, 70), (544, 252, 92)): S.pine(x, l, h, '#2f5f70')
    for q in ((78, 236, 84, 96, '#c98a64', '#5a5fa8'), (222, 252, 72, 84, '#b8a0c0', '#a0503e'), (338, 254, 70, 88, '#d0a868', '#4f7a8a'), (478, 236, 88, 98, '#a87a8c', '#6a4a86')): house(*q, chim=1 if q[0] % 4 else -1)
    # the road that comes down to us, wet
    pts = [(-60, 226), (150, 232), (300, 222), (460, 226), (640, 236), (640, 196), (440, 182), (330, 168), (250, 120), (250, 40), (300, -60), (120, -60), (92, 40), (120, 130), (170, 180), (90, 192), (-60, 190)]
    me = bpy.data.curves.new('r', 'CURVE'); me.dimensions = '2D'; me.fill_mode = 'BOTH'; me.extrude = 1.4; s = me.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for p, (x, l) in zip(s.bezier_points, pts): p.co = (x, S.y_of(l), 0); p.handle_left_type = p.handle_right_type = 'AUTO'
    s.use_cyclic_u = True; o = bpy.data.objects.new('r', me); bpy.context.scene.collection.objects.link(o); me.materials.append(B.mat('#66739c', .22, coat=.8, bump=.5, bump_size=10))
    for x, l in ((30, 178), (196, 186), (392, 170), (536, 178), (70, 70), (296, 60)): lamp_post(x, S.y_of(l), 74, 0, 15, .85)
    for x, l, w in ((60, 160, 44), (470, 150, 52), (350, 110, 40), (40, 30, 56), (520, 60, 60), (430, 30, 40)): bush(x, S.y_of(l), w)
    for x, l, r in ((190, 90, 26), (160, 30, 30), (230, 190, 22), (450, 204, 26)): B.ball(x, S.y_of(l), 1.4, r, B.mat('#8aa4e8', .03, coat=1), 1, 1.6, .02)
    S.fence(420, 104, 110, 20, '#8a7a9a')


# ---------------------------------------------------------------- levels 4 and 5 (24/12): two houses that write to each other; the same street and the same road under snow
SNOW = lambda k=0: B.mat(('#e6eefc', '#d6e2f8', '#f2f6ff')[k], .85, bump=.35, bump_size=5)
def heap(x, y, z, w, h=.4, k=0, seed=1):
    rnd = random.Random(seed); R = w * h * .5; n = max(3, int(w * .9 / (R * .85))); o = B.blob([(x + (i / (n - 1) - .5) * w * .88, y + (rnd.random() - .5) * R * .5, z, R * (.8 + rnd.random() * .5) * (1.1 - abs(i / (n - 1) - .5) * .7)) for i in range(n)], SNOW(k), res=max(1.2, R * .16), stiff=1.7); o.name = 'snow'      # blobs of one name melt together and share one colour
def two():
    y = F(438); top = S.up(520); G = B.mat('#38568a', .95, bump=.3, bump_size=2, second='#2f4a7c'); B.box(280, S.y_of(236) / 2 - 300, -10, 1400, S.y_of(236) + 600, 20, G, 0)
    for x, w, h, c in ((150, 420, 66, '#2b3c72'), (420, 460, 86, '#25356a')): S.hill(x, 236, w, h, c, 300)
    for x, l, h in ((168, 196, 60), (392, 196, 72), (300, 196, 48)): S.pine(x, l, h, '#2f5f70')
    for q in ((214, 182, 66, 78, '#c98a64', '#5a5fa8'), (346, 184, 62, 72, '#d0a868', '#4f7a8a'), (282, 196, 50, 60, '#b8a0c0', '#a0503e')): house(*q, chim=1 if q[0] % 4 else -1)
    bricks(-30, 96, 6, top, y, '#a45e4c', 3); bricks(464, 590, 6, top, y, '#7a6aa8', 5)
    for x, c in ((91, '#c9b7a6'), (469, '#b9b6d2')): B.box(x, y - 4, top / 2, 13, 14, top, B.mat(c, .7, bump=.2), 3)
    for x, k in ((46, 1), (514, -1)):
        B.box(x, y - 5, 10, 118, 16, 20, B.mat('#7f86a4', .8, bump=.3), 3); B.box(x, y - 5, 74, 60, 8, 118, wood('#6b4030'), 5); B.box(x, y - 9, 70, 46, 6, 104, wood(('#3f7a6a', '#a8483a')[k > 0]), 4); B.ball(x + k * 15, y - 14, 66, 3.4, B.mat('#e9c05a', .3, metal=.6, coat=.6)); B.box(x, y - 12.4, 98, 18, 2, 5, B.mat('#e9c05a', .35, metal=.5), 1); B.box(x, y - 13, 142, 74, 22, 7, wood('#5a4468'), 3); lantern(x + k * 42, y - 12, 104, 1.1, 14)
    cobbles(-20, 580, F(700), y + 40, 27, ('#46568e', '#3d4c82', '#51629c', '#445492')); [B.ball(x, F(l), .6, q, B.mat('#6f8ed8', .03, coat=1), 1, .9, .02) for x, l, q in ((200, 500, 40), (400, 520, 46), (300, 450, 36))]
    for x in (118, 442): bush(x, F(446), 40)
    B.cyl(150, F(466), 13, 12, 26, wood('#8a5a34'), bevel=3); [B.ring(150, F(466), z, 12.2, 1.4, B.mat('#39405e', .4, metal=.4)) for z in (6, 20)]; B.blob([(144, F(466), 28, 8), (156, F(466), 28, 8), (150, F(466) - 4, 32, 8)], B.mat('#c8505e', .7, bump=.5, bump_size=10), res=1.2).name = 'flower'
    lamp_post(410, F(462), 104, 0, 20, 1.); light(280, F(560), 120, 26, '#ffb45c'); light(280, S.y_of(150), 80, 10)
def trail(x0, x1, y, gap, z):
    """The two lines of a van in the snow."""
    for k in (0, 1): B.tube([(x0 + (x1 - x0) * i / 12, y - k * gap + sin(i * .7) * 14, z) for i in range(13)], 7, B.mat('#7388c4', .8, bump=.6, bump_size=30))
def eve():
    street(); y = F(272)
    for x, w, z in ((66, 130, 272 - 133), (204, 140, 272 - 133), (356, 140, 272 - 133), (492, 130, 272 - 133)): heap(x, y - 11, S.up(z) + 5, w, .13, 2, int(x))
    for x in range(20, 560, 74): heap(x, y - 15, 13, 92, .2, x % 3, x)
    B.box(280, F(600), 1.5, 700, F(286) - F(914), 7, B.mat('#aabce6', .9, bump=.7, bump_size=3, second='#93a8da'), 0); trail(-60, 640, F(400), 90, 4.8)
    for x, l, w in ((60, 322, 150), (500, 326, 160), (290, 316, 130)): heap(x, F(l), 0, w, .22, 1, x)
def snow():
    road('#8fa2d2'); q = lambda line: line / sin(math.radians(PITCH)); rnd = random.Random(5); B.box(280, 0, .3, 392, 6000, .8, B.mat('#a3b5e0', .85, bump=.8, bump_size=5, second='#8a9dcf'), 0); mark = B.mat('#dfe8fb', .7)
    side = [(x + (i * 13 + int(x)) % 17 - 8, i * 40 + (8 if x < 280 else 24), 58 + (i * 7 + int(x)) % 5 * 8, i) for x in (46, 514) for i in range(14)]; roofs = [(4, 110, 62, 92), (4, 390, 62, 80), (556, 250, 62, 88), (556, 530, 62, 84)]
    for i in (-1, 0, 1, 2):
        o = i * PER
        for x in (215, 345): [B.box(x, o + q(j * 70 + 45), .9, 7, 42, 1.2, mark, .5) for j in range(8)]
        for x in (150, 280, 410):      # wheel lines in every lane
            for d in (-15, 15): B.tube([(x + d + sin(j / 7 * 2 * pi) * 4, o + PER * j / 14, .2) for j in range(15)], 4.6, B.mat('#7388c4', .8, bump=.5, bump_size=20), smooth=False)
        for j in range(16): x, l, w = rnd.random() * 370 + 95, j * 35 + 9, 24 + rnd.random() * 26; rnd2 = random.Random(j); B.flat([(cos(a * pi / 5) * w * (.7 + rnd2.random() * .5), sin(a * pi / 5) * w * .5 * (.7 + rnd2.random() * .5)) for a in range(10)], 2, SNOW(1), curve=True, bevel=.9, rot=(-pi / 2, 0, 0), x=[100, 130, 212, 246, 316, 345, 384, 444, 462, 180, 110, 280, 376, 440, 214, 120][j], z=1.2, y=o + q(l))
        for x, l, w, k in side: heap(x, o + q(l), 6, w, .34, k % 3, k)
        for x, l, w, h in roofs: [B.box(x + d * w * .24, o + q(l), 80, w * .5, h * .9, 6, SNOW(2), 3, rot=(0, d * .62, 0)) for d in (-1, 1)]


NIGHT = [(0, '#0f1840'), (150, '#263472'), (300, '#5a5fa4'), (560, '#5a5fa4')]
ALL = {'street': (street, dict(pitch=14, moon=.7, air=.34)), 'road': (road, dict(pitch=PITCH, moon=.8, air=.4, blend=50)), 'window': (window, dict(pitch=8, moon=.6, air=.3)), 'map': (village, dict(pitch=14, sky=NIGHT, moon=1., air=.5)),
       'two': (two, dict(pitch=14, sky=NIGHT, moon=.9, air=.42)), 'eve': (eve, dict(pitch=14, moon=.8, air=.4)), 'snow': (snow, dict(pitch=PITCH, moon=.8, air=.42, blend=50))}
if __name__ == '__main__':
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else ALL):
        try: shot('lantern_courier_' + n, ALL[n][0], **ALL[n][1])
        except Exception: import traceback; traceback.print_exc()
