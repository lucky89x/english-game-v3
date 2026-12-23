"""Whole backgrounds for the mini game boards: a small toy world in front of the camera. Uses b3d.py for the shapes.

  import b3d as B, scene as S
  def street():
      S.stage(sky=('#7cc8ee', '#ffeccb'), ground='#efd09a', horizon=96)      # units of the board: x 0..560, height 0..h with 0 at the BOTTOM of the picture
      S.mudhouse(60, 40, 62, 60, dome='#5fb0b8')
  S.scene('bazaar_street', street, w=560, h=240)      -> assets/ui/boards/scenes/bazaar_street.webp (1120 px wide)

The camera is straight (orthographic) and looks down a little (pitch): a thing on the ground at (x, y) with y = how far away it is stands higher in the picture the farther
it is: foot(y) = ground0 + y * sin(pitch). Use S.at(x, line) to get the y for a foot that shall be on the line `line` (units from the bottom of the picture)."""
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b3d as B
from mathutils import Vector
T = {'pitch': 14., 'w': 560, 'h': 560, 'sky': None, 'sun': 1.}


def y_of(line):
    """How far away a thing stands whose foot is `line` units above the lower edge of the picture."""
    return line / math.sin(math.radians(T['pitch']))


def up(z):
    """A height as it is seen (cos of the pitch): tall things get a little shorter in the picture; up(50) is the height to build for 50 units in the picture."""
    return z / math.cos(math.radians(T['pitch']))


def stage(sky=('#74c2ec', '#fff0cf'), ground='#8fcb62', horizon=120, second=None, bump=.25, sun=1.):
    """The ground as far as the line `horizon`, and the sky behind it. Without a ground (a room, a cave): ground=None and build walls."""
    T['sky'], T['sun'] = sky, sun
    if ground:
        far = y_of(horizon); m = B.mat(ground, .9, bump=bump, bump_size=2, second=second); o = B.box(T['w'] / 2, far / 2 - 300, -10, T['w'] * 2, far + 600, 20, m, 0); o.name = 'ground'


def scene(name, fn, w=560, h=560, pitch=14, px=2., samples=None, out=None, quality=84):
    """Builds, renders and saves the picture (WebP, no transparency)."""
    from PIL import Image
    B.reset(); T.update(pitch=pitch, w=w, h=h, sky=None, sun=1.); fn(); sc = bpy.context.scene; r = sc.render; a = math.radians(pitch)
    W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; g = W.node_tree.nodes['Background']; g.inputs[0].default_value = B.lin('#eaf2ff'); g.inputs[1].default_value = .55 * T['sun']
    # the sun: from the left, above and in front; soft shadows
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = 2.7 * T['sun']; l.angle = .16; l.color = B.lin('#fff0d2')[:3]; o = bpy.data.objects.new('sun', l); o.rotation_euler = Vector((.62, .72, -1)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
    r.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples or int(os.environ.get('SAMPLES', '48')); sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .04
    px = float(os.environ.get('PX', px)); r.resolution_x, r.resolution_y = round(w * px), round(h * px); r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('THREADS', '2'))
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = max(w, h); cam.clip_end = 20000; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    d = Vector((0, -math.cos(a), math.sin(a))); u = Vector((0, math.sin(a), math.cos(a))); co.location = Vector((w / 2, 0, 0)) + u * (h / 2) + d * 6000; co.rotation_euler = (math.pi / 2 - a, 0, 0)
    dst = out or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/ui/boards/scenes'); os.makedirs(dst, exist_ok=True); tmp = os.path.join(os.environ.get('TMPDIR', '/tmp'), name + '_%d.png' % os.getpid()); r.filepath = tmp; bpy.ops.render.render(write_still=True)
    im = Image.open(tmp).convert('RGBA'); os.remove(tmp)
    if T['sky']:
        A, C = [tuple(int(c.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)) for c in T['sky'][:2]]; bg = Image.new('RGBA', (1, im.height))
        for y in range(im.height): k = min(1, y / im.height / (T['sky'][2] if len(T['sky']) > 2 else 1)); bg.putpixel((0, y), tuple(round(p + (q - p) * k) for p, q in zip(A, C)) + (255,))
        im = Image.alpha_composite(bg.resize(im.size), im)
    f = os.path.join(dst, name + '.webp'); im.convert('RGB').save(f, quality=quality, method=6); print(name, im.size, os.path.getsize(f) // 1024, 'KB', flush=True); return f


# ---------------------------------------------------------------- things that stand in many scenes; x: board units, line: where the foot is, h: how tall in the picture
def mudhouse(x, line, w, h, col='#eec58e', dome=None, door=None, d=60, windows=3, seed=0):
    """A house of the desert town; x is its middle."""
    y, H = y_of(line) + d / 2, up(h); m = B.mat(col, .9, bump=.35, bump_size=3, second=B.darker(col, .08)); hole = B.mat('#6b4430', .9); wood = B.mat('#8a5a34', .7)
    B.box(x, y, H / 2, w, d, H, m, 2.5); B.box(x, y, H, w + 3, d + 3, 5, m, 2)
    for i in range(int(w // 13)): B.box(x - w / 2 + 8 + i * 13, y - d / 2, H + 4.6, 6, 5, 6, m, 1.4)
    for i in range(int(w // 11)): B.cyl(x - w / 2 + 7 + i * 11, y - d / 2 - 2, H - 7, 1.5, 6, wood, rot=(math.pi / 2, 0, 0), bevel=.3)
    if dome: B.lathe([(w * .36, 0), (w * .4, w * .12), (w * .35, w * .3), (w * .15, w * .46), (0, w * .58)], B.mat(dome, .35, coat=.4), x, y, H + 2); B.ball(x, y, H + w * .62, w * .05, B.mat('#f3c34c', .3, metal=.6))
    f = y - d / 2 - .4
    def arch(ax, az, aw, ah, mm): B.flat([(-aw / 2, 0), (-aw / 2, ah - aw / 2)] + [(math.cos(math.pi - math.pi * k / 8) * aw / 2, ah - aw / 2 + math.sin(math.pi * k / 8) * aw * .62) for k in range(1, 8)] + [(aw / 2, ah - aw / 2), (aw / 2, 0)], 2, mm, y=f, bevel=.4, x=ax, z=az)
    for i in range(windows): q = x - w * .3 + i * w * .6 / max(1, windows - 1); arch(q, H * .56, 9, 15, B.mat(B.lighter(col, .35), .8)); arch(q, H * .56 + 1.4, 6, 12, hole)
    if door is not None: arch(x + door * w, 0, 21, 33, B.mat(B.lighter(col, .35), .8)); arch(x + door * w, 0, 15, 29, wood)


def palm(x, line, h=100, lean=0., green='#4da04a'):
    y, H = y_of(line), up(h); bark = B.mat('#a8713f', .8); dark = B.mat('#8a5a30', .8); L = B.mat(green, .55, coat=.2); L2 = B.mat(B.darker(green, .2), .6)
    top = Vector((x + lean * h, y, H * .82)); base = Vector((x, y, 0)); mid = (top + base) / 2 + Vector((-lean * h * .25, 0, 0)); n = 9
    for i in range(n): t = i / (n - 1); p = base * (1 - t) ** 2 + mid * 2 * t * (1 - t) + top * t * t; B.cyl(p.x, p.y, p.z, h * (.062 - .022 * t), H * .115, bark if i % 2 else dark, r2=h * (.075 - .022 * t), bevel=h * .008)
    for i in range(9):
        a = i * 2 * math.pi / 9 + .3; r = h * .44; dx, dy = math.cos(a), math.sin(a) * .8; m = L if i % 2 else L2
        o = B.tube([tuple(top), (top.x + dx * r * .5, top.y + dy * r * .5, top.z + h * .17), (top.x + dx * r, top.y + dy * r, top.z - h * .1)], [h * .012, h * .055, h * .006], m)
        o.scale = (1, 1, 1)
    for k in range(3): B.ball(top.x + (k - 1) * h * .045, top.y - h * .05, top.z - h * .02, h * .038, B.mat('#7a4a26', .5, coat=.3))


def tree(x, line, h=100, leaf='#5cb04e', trunk='#8a5a34', fruit=None, seed=0):
    """A round tree of balls."""
    y, H = y_of(line), up(h); m = B.mat(leaf, .75, bump=.5, bump_size=9, second=B.lighter(leaf, .16)); B.tube([(x, y, -2), (x + h * .01, y, H * .3), (x, y, H * .55)], [h * .075, h * .05, h * .045], B.mat(trunk, .8, bump=.4))
    q = lambda i: B.noise.noise(Vector((seed * 3.1 + i * 7.7, i * 1.3, .5)))
    B.blob([(x, y, H * .7, h * .25)] + [(x + math.cos(i * 1.05) * h * .21, y + math.sin(i * 1.05) * h * .1 - h * .05, H * (.62 + .1 * q(i)), h * .165) for i in range(6)] + [(x - h * .1, y - h * .08, H * .84, h * .15), (x + h * .11, y - h * .06, H * .81, h * .15)], m, res=max(1.4, h * .022), stiff=2.2)
    if fruit:
        for i in range(7): B.ball(x + h * .27 * math.sin(i * 2.4), y - h * .27, H * (.62 + .2 * math.cos(i * 1.9)), h * .034, B.mat(fruit, .2, coat=1))


def pine(x, line, h=100, leaf='#2f8050', snow=False):
    y, H = y_of(line), up(h); m = B.mat(leaf, .8, bump=.4, bump_size=9); w = B.mat('#eef4fa', .8); B.cyl(x, y, H * .08, h * .05, H * .2, B.mat('#7a4c2c', .8))
    for i in range(3):
        z, r, t = H * (.14 + i * .24), h * (.3 - i * .075), H * .4; B.lathe([(0, 0), (r * .8, 0), (r, t * .06), (r * .72, t * .34), (r * .3, t * .75), (0, t)], m, x, y, z)
        if snow: B.lathe([(r * .86, t * .2), (r * .75, t * .36), (r * .32, t * .77), (0, t * 1.03)], w, x, y, z)


def bush(x, line, w=60, leaf='#5aae50', dots=None):
    y = y_of(line); B.blob([(x - w * .3, y, w * .13, w * .2), (x - w * .1, y - 2, w * .22, w * .24), (x + w * .13, y, w * .24, w * .23), (x + w * .32, y, w * .12, w * .19)], B.mat(leaf, .75, bump=.5, bump_size=10, second=B.lighter(leaf, .14)), res=max(1.3, w * .035), stiff=2.2)
    if dots:
        for i in range(6): B.ball(x - w * .34 + i * w * .13, y - w * .22, w * (.16 + .13 * ((i * 7) % 3) / 2), w * .035, B.mat(dots, .3, coat=.6))


def cloud(x, z, s=1., far=3000):
    """x, z: where it is in the picture (z from the bottom)."""
    a = math.radians(T['pitch']); zz = (z - far * math.sin(a)) / math.cos(a); o = B.blob([(x - 26 * s, far, zz + 3 * s, 11 * s), (x - 9 * s, far, zz + 9 * s, 16 * s), (x + 11 * s, far, zz + 8 * s, 15 * s), (x + 28 * s, far, zz + 2 * s, 10 * s), (x, far, zz, 14 * s)], B.mat('#ffffff', .9, glow=.22), res=2.2 * s + .4, stiff=2); return o


def hill(x, line, w, h, col='#a4d078', far=0):
    """A hill behind the houses; its foot is seen on the line, however far away it is."""
    B.ball(x, y_of(line) + far + w * .2, -(far + w * .2) * math.tan(math.radians(T['pitch'])), 1, B.mat(col, .95, bump=.2, bump_size=1.5, second=B.lighter(col, .12)), w / 2, w * .22, up(h))


def rock(x, line, w, col='#a9adb8', seed=1):
    o = B.rough(B.box(x, y_of(line), w * .28, w, w * .8, w * .62, B.mat(col, .85, bump=.3), w * .16), w * .07, .06, seed, 2); return o


def crate(x, line, w, col='#c98f52'):
    y = y_of(line); m, d = B.mat(col, .7), B.mat(B.darker(col, .22), .7); B.box(x, y, w * .42, w * .94, w * .7, w * .8, d, 1)
    for i in range(3): B.box(x, y - w * .37, w * (.14 + i * .28), w, 3, w * .24, m, 1)
    for k in (-1, 1): B.box(x + k * w * .44, y - w * .4, w * .42, w * .14, 3, w * .84, m, 1)


def fence(x, line, w, h=30, col='#e0b478', n=None):
    y = y_of(line); m = B.mat(col, .7); n = n or max(2, round(w / (h * .6)))
    for i in range(n): B.box(x + w * i / (n - 1), y, up(h) / 2, h * .22, 4, up(h), m, 2)
    for k in (.3, .7): B.box(x + w / 2, y + 3, up(h) * k, w, 3, h * .15, B.mat(B.darker(col, .1), .7), 1)
