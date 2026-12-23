"""The chest of the Word Chest: body, lid and lock in the colours of its six kinds (zones wood, metal, col), the gold in it, a golden pin, a letter plate, a torch.
  tools/boards/blend.sh tools/boards/b_chest.py <folder> [names,… | all] [sheet.jpg]"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random, b3d as B, harbour_kit as H
PI, TAU = math.pi, 2 * math.pi
def zone(z, default, grey, **k):
    """A part that takes its colour from the game, but darker than B.tint: light and shade stay to be seen on big flat faces."""
    m = B.mat(grey, **k); m['zone'] = z; m['default'] = default; return m
W = lambda: zone('wood', '#a9632e', '#a3a3a3', rough=.5, coat=.3, bump=.3, bump_size=5, second='#8f8f8f')
G = lambda: zone('metal', '#f0b83a', '#bdbdbd', rough=.25, coat=.8)
def rivet(x, y, z, r=2.6): B.ball(x, y, z, r, B.mat('#fff0c0', .2, metal=.3, coat=.6), sy=.5)


def body():
    """176 wide and 66 high; its foot is on 0."""
    B.box(0, 40, 33, 168, 74, 62, W(), 3); r = random.Random(2)
    for i in range(3): B.box(0, 2, 11 + i * 21.6, 172, 8, 20.6, W(), 3.4)      # three thick boards
    for i in range(9): x = -76 + i * 19; z = 6 + (i * 13 % 3) * 21.6 + r.uniform(0, 9); B.box(x, -2.1, z, r.uniform(9, 17), .7, 1.1, B.mat('#5a341c', .9, alpha=.45), .3)
    for x in (-60, 60): B.box(x, 1, 33, 19, 13, 67, G(), 3.4); [rivet(x, -6, z) for z in (10, 33, 56)]
    for s in (-1, 1):
        for z in (6, 59): B.box(s * 82, 1, z, 15, 14, 14, G(), 4); rivet(s * 82, -6.6, z, 2)
        B.ring(s * 90, 8, 30, 9, 2.6, G(), rot=(PI / 2, 0, 0)); B.box(s * 87, 6, 39, 8, 10, 9, G(), 2.4)
    B.box(0, 1, 3, 170, 11, 5, G(), 2)


def vault(x0, x1, m, grow=0., boards=True, n=60):
    """A piece of the arched lid from x0 to x1: high in the middle, low at the sides; with grooves between its boards."""
    vs, fs, k = [], [], 72; top = lambda x: 12 + 40 * math.sqrt(max(0, 1 - (x / 96) ** 2))
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        for j in range(k + 1):
            a = -PI / 2 + PI * j / k; g = abs(math.sin((a + PI / 2) * 7)) if boards else 1; d = grow - 3.4 * (1 - min(1, g * 3.4)) ** 2; vs.append((x, 42 + math.sin(a) * (40 + d), max(0, math.cos(a)) * (top(x) + d)))
    for i in range(n):
        for j in range(k): a = i * (k + 1) + j; fs.append((a, a + 1, a + k + 2, a + k + 1))
    fs += [tuple(range(k, -1, -1)), tuple(n * (k + 1) + j for j in range(k + 1))]
    me = bpy.data.meshes.new('v'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, m); [setattr(p, 'use_smooth', len(p.vertices) == 4) for p in o.data.polygons]; return o


def lid():
    """184 wide, 58 high, an arch; its lower edge is on 0."""
    vault(-88, 88, W()); top = lambda x: 12 + 40 * math.sqrt(max(0, 1 - (x / 96) ** 2))
    for x in (-60, 60): vault(x - 9.5, x + 9.5, G(), 3.4, False, 10); [rivet(x, 42 + math.sin(a) * 43.6, math.cos(a) * (top(x) + 3.6), 2.4) for a in (-1.25, -.85, -.4)]
    for s in (-1, 1): B.box(s * 87, 3, 9, 11, 12, 20, G(), 4)
    B.box(0, 0, 0, 186, 12, 11, G(), 3.6); [rivet(x, -6.4, 0, 2) for x in range(-84, 85, 24)]


def lock():
    """The lock without its ring: 54 wide, 38 high, its middle on 0."""
    B.box(0, 0, 0, 54, 15, 38, zone('col', '#ffd65a', '#c4c4c4', rough=.22, coat=.9), 8); B.box(0, -7.4, 0, 45, 2, 29, zone('col', '#ffd65a', '#d6d6d6', rough=.3, coat=.8), 5)
def ring(): s = B.mat('#d3dbe6', .15, metal=.55, coat=.5); B.tube([(-12, 0, -6), (-12, 0, 2), (-8.6, 0, 10.4), (0, 0, 14), (8.6, 0, 10.4), (12, 0, 2), (12, 0, -6)], 3.2, s)
def gold():
    """A heap of coins and stones, 160 wide, that rises out of the open chest; its foot is on 0."""
    r = random.Random(5); g = [B.mat(c, .22, metal=.5, coat=.6) for c in ('#ffc93a', '#ffda70', '#f7b522')]; B.ball(0, 24, -10, 1, g[2], 70, 22, 26)
    for i in range(210): a, q = r.uniform(0, TAU), math.sqrt(r.random()); x, y = math.cos(a) * q * 74, 20 + math.sin(a) * q * 24; B.cyl(x, y, max(0, 25 * math.sqrt(max(0, 1 - q * q)) - 4) + r.uniform(-1, 3), 7.6, 2.4, g[i % 3], bevel=.8, rot=(r.uniform(-.2, 1.1), r.uniform(-.6, .6), 0), n=26)
    for x, y, z, s, c in ((-44, 0, 13, 8, '#ff4a6a'), (30, -2, 17, 9, '#36d68a'), (-8, -3, 21, 8, '#4a9cff'), (56, 2, 9, 7, '#c86aff')): B.lathe([(0, -s), (s, s * .3), (s * .6, s * .75), (0, s * .75)], B.mat(c, .05, coat=1, glow=.25), x, y, z, rot=(.5, .3, 0), smooth=False, n=8, curve=False)
    for i in range(7): B.ball(-62 + i * 6, -4 - math.sin(i * .5) * 2, 9 + math.sin(i * .52) * 9, 3.6, B.mat('#fff8f0', .12, coat=1))
def pin(): m = B.mat('#ffc83c', .2, metal=.35, coat=.9); B.box(0, 0, 0, 19, 10, 16, m, 5.4); B.box(0, -4.6, 1.6, 12, 2, 6, B.mat('#fff0b8', .25, coat=.8), 1.8); B.ball(0, -5, -4, 2, B.mat('#a86a14', .4), sy=.5)
def plate():
    """A letter plate, 50 x 48: a frame (zone col) and a light field for the letter."""
    B.box(0, 0, -2, 49, 13, 46, B.tint('low', '#b87a1e', .35, coat=.6), 10); B.box(0, -4, 1.4, 48.6, 12, 43, B.tint('col', '#f6bf42', .25, coat=.9), 10); B.box(0, -9.6, 2, 38, 3, 32.6, B.tint('field', '#fff3cc', .5, coat=.3), 6)
def torch():
    w = B.mat('#8a5630', .7, bump=.5, bump_size=6); B.cyl(0, 0, -15, 3.6, 34, w, r2=5.4); [B.ring(0, 0, z, 4.6 + (z + 30) * .03, 1.4, B.mat('#e8b03a', .25, metal=.4)) for z in (-22, -8)]; B.lathe([(0, 0), (6, 0), (10, 9), (8.6, 9), (0, 4)], B.mat('#f3b93e', .25, metal=.4, coat=.6), 0, 0, 0); [B.ball(x, -5, 7, 3.4, B.mat('#ff7a2a', .6, glow=1.4)) for x in (-4, 0, 4)]
    # the iron that holds it on the wall
    m = B.mat('#5c4a58', .45, metal=.3, coat=.4); B.ball(0, 9, -20, 9, m, sy=.35, sz=1.3); B.box(0, 4, -15, 5, 12, 5, m, 1.6); [B.ball(0, 5.4, z, 1.7, B.mat('#c9b8c0', .3, metal=.3)) for z in (-29, -11)]


def lever():
    """An iron bar with a ball on it; it turns on (0, 0)."""
    m = B.mat('#dfe4ee', .2, metal=.4, coat=.7); B.cyl(0, 0, 24, 4.4, 50, m, r2=3.4, bevel=1); B.ring(0, 0, 44, 4.6, 1.6, B.mat('#f3b93e', .25, metal=.3, coat=.6)); B.ball(0, -2, 57, 13, B.tint('col', '#f0402c', .2, coat=1)); B.ball(0, 0, 0, 7.4, B.mat('#f3b93e', .25, metal=.3, coat=.6), sy=.8)


PICS = {'ct_body': body, 'ct_lid': lid, 'ct_lock': lock, 'ct_ring': ring, 'ct_gold': gold, 'ct_pin': pin, 'ct_plate': plate, 'ct_torch': torch, 'ct_lever': lever}
BOX = {'ct_body': (-108, -12, 108, 80), 'ct_lid': (-108, -14, 108, 72), 'ct_gold': (-92, -14, 92, 46), 'ct_lever': (-20, -12, 20, 76)}
if __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] != 'all' else list(PICS)
    for n in names: B.render(n, PICS[n], out, outline=1.3 if n in ('ct_body', 'ct_lid') else 1., pitch=9 if n == 'ct_lid' else 4, box=BOX.get(n, (-50, -50, 50, 50))); print(n, flush=True)
    if len(sys.argv) > 3: B.look(out, names, sys.argv[3], cols=4, cell=240)
