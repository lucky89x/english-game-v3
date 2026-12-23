"""Things that the wood boards share: grass, big trees, ferns, toadstools, a stump, fog between the trees, lamps on a string. Used by scenes_wood.py and b_wood.py."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random
import b3d as B, scene as S, places as PL, desert_kit as D, nature as N
from mathutils import Vector, noise
PI = math.pi
sin, cos = math.sin, math.cos
hour, soft, glow, star_field, moon, seen = D.hour, D.soft, D.glow, D.star_field, D.moon, D.seen


def ground(line, lo='#5a9c40', hi='#8cc858', patch=None, size=.006, front=-120, wide=700, wave=5.):
    """The floor of the wood as far as the line, with soft mounds and patches of colour. patch(x, screen line) gives (colour, how much) or None."""
    y0, y1 = front, S.y_of(line); nx, ny = 90, 110; vs, fs, cs = [], [], []; p = math.radians(S.T['pitch']); cx = S.T['w'] / 2
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, y = cx - wide / 2 + wide * i / nx, y0 + (y1 - y0) * j / ny; l = y * sin(p); k = noise.noise(Vector((x * size * 1.6, l * size * 3.2, 3.3))) * .5 + .5 + noise.noise(Vector((x * .03, l * .06, 9.))) * .16
            c = PL.blend(lo, hi, max(0, min(1, k)))
            if patch:
                q = patch(x, l)
                if q: c = PL.blend(c, q[0], q[1])
            vs.append((x, y, noise.noise(Vector((x * .012, y * .006, 1.))) * wave)); cs.append(c[:3] + [0])
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; fs.append((a, a + 1, a + nx + 2, a + nx + 1))
    return PL.mesh(vs, fs, cs, PL.painted(.95, .4, .25, 3., 'floor', coat=0))


def blades(n, line0, line1, lo='#4f9838', hi='#9ad860', h=(5, 10), seed=1, keep=None, x0=-10, x1=570, w=1.5):
    """Many blades of grass in one mesh between two lines. keep(x, line): 0-1, how thick the grass is there."""
    r = random.Random(seed); vs, fs, cs = [], [], []
    for _ in range(n):
        x, l = r.uniform(x0, x1), r.uniform(line0, line1)
        if keep and r.random() > keep(x, l): continue
        y = S.y_of(l); H = r.uniform(*h); a = r.uniform(-.55, .55); t = r.uniform(-.5, .5); q = r.random(); c0 = PL.blend(lo, hi, q * .5); c1 = PL.blend(lo, hi, .35 + q * .65); o = len(vs)
        for k, (u, z) in enumerate(((1., 0), (.8, .55), (0, 1.))):
            X = x + a * H * z * z; W = w * u * .5
            if k < 2: vs += [(X - W * cos(t), y - W * sin(t), H * z), (X + W * cos(t), y + W * sin(t), H * z)]; cs += [PL.blend(c0, c1, z)[:3] + [.1]] * 2
            else: vs.append((X, y - H * .12, H)); cs.append(c1[:3] + [.1])
        fs += [(o, o + 1, o + 3, o + 2), (o + 2, o + 3, o + 4)]
    return PL.mesh(vs, fs, cs, PL.painted(.8, .4, 0, 6., 'blade', coat=0))


def trunk(x, y, h, w, bark='#8a5a36', dark='#6a4024', lean=0., roots=5, seed=1, knot=True):
    """A thick old trunk with roots. w: half its width at the middle."""
    r = random.Random(seed); m = B.mat(bark, .85, second=dark, bump=.8, bump_size=7)
    B.tube([(x, y, -3), (x - lean * h * .06, y, h * .18), (x + lean * h * .1, y, h * .5), (x + lean * h, y, h)], [w * 1.55, w * 1.08, w, w * .92], m)
    for i in range(roots):
        a = -PI * (i + .5) / roots + r.uniform(-.2, .2); d = w * r.uniform(1.9, 2.7); B.tube([(x + cos(a) * w * .5, y + sin(a) * w * .4, h * .12 + w * .5), (x + cos(a) * w * 1.35, y + sin(a) * w * 1.1, w * .38), (x + cos(a) * d, y + sin(a) * d * .8, -w * .16)], [w * .62, w * .42, w * .16], m)
    if knot: B.ball(x + w * .2, y - w * .93, h * .42, w * .26, B.mat('#4a2a16', .95), .8, .35, 1.2); B.ring(x + w * .2, y - w * .96, h * .42, w * .27, w * .07, m, rot=(PI / 2, 0, 0), sz=1)
    return m


def crown(balls, lo='#2f7a3a', hi='#8ad258', fluff=.1, size=None):
    """Leaves: balls [(x, y, z, r)…] in board units: melted together, then a skin of small leaf tips, dark below and light above."""
    big = max(b[3] for b in balls); me = PL.melted(balls, max(1.1, big * .062)); zs = [v.co.z for v in me.vertices]; a, b = min(zs), max(zs); me.materials.clear(); at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ns = [v.normal.copy() for v in me.vertices]; q1, q2 = 2.6 / big, (size or 6.) / big; f = big * fluff
    for i, v in enumerate(me.vertices):
        k = noise.voronoi(v.co * q1)[0][0]; g = noise.voronoi(v.co * q2 + Vector((0, 0, v.co.x * .02)))[0][0]; v.co += ns[i] * ((.45 - k) * 1.5 + (.42 - g) * .9) * f; q = (v.co.z - a) / (b - a); at.data[i].color = PL.blend(lo, hi, max(0, min(1, q * .72 + (.45 - k) * .45 + (.42 - g) * .75 + ns[i].z * .16 + .04)))[:3] + [.1]
    return B._add(me, PL.painted(.8, .5, 0, 6., 'leafy', coat=0))


def oak(x, line, h, w=None, lo='#2f7a3a', hi='#8ad258', bark='#8a5a36', dark='#6a4024', lean=0., seed=1, wide=1., flat=False):
    """A big round tree, h tall in the picture; only its trunk is seen when the crown goes over the edge."""
    y, H = S.y_of(line), S.up(h); r = random.Random(seed); w = w or h * .06; trunk(x, y, H * .66, w, bark, dark, lean, seed=seed, knot=not flat, roots=5 if not flat else 3); X = x + lean * H * .66
    c = [(0, 0, .74, .2), (-.19, -.03, .66, .15), (.19, -.03, .67, .15), (-.09, -.1, .62, .13), (.1, -.1, .73, .14), (0, .05, .86, .14), (-.13, 0, .8, .13), (.14, .02, .82, .12)]
    crown([(X + (a * wide + r.uniform(-.015, .015)) * h, y + b * h, H * (z + r.uniform(-.015, .015)), q * h) for a, b, z, q in c], lo, hi)


def hedge(x0, x1, line, h, lo='#3f8f40', hi='#8fd264', step=None, seed=1, dots=None):
    """A row of bushes that closes the wood."""
    r = random.Random(seed); s = step or h * .62; n = int((x1 - x0) / s) + 1; y = S.y_of(line)
    for g in range(0, n, 4):
        balls = [(x0 + (g + i) * s + r.uniform(-.2, .2) * s, y + r.uniform(-.2, .2) * h, h * r.uniform(.2, .42), h * r.uniform(.42, .6)) for i in range(min(5, n - g))]; crown(balls, lo, hi, .14)
    if dots:
        for i in range(int((x1 - x0) / 26)): B.ball(r.uniform(x0, x1), y - h * .58, h * r.uniform(.25, .7), 1.9, B.mat(dots, .4, coat=.6))


def fog(line, col='#dff4c8', a=.3, z=600):
    """Thin mist that stands at the line: what is behind it becomes paler. It throws no shadow."""
    m = bpy.data.materials.new('fog'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); t = nt.nodes.new('ShaderNodeBsdfTransparent'); x = nt.nodes.new('ShaderNodeMixShader')
    e.inputs[0].default_value = B.lin(col); x.inputs[0].default_value = a; nt.links.new(t.outputs[0], x.inputs[1]); nt.links.new(e.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs[0])
    y = S.y_of(line); me = bpy.data.meshes.new('fog'); me.from_pydata([(-400, y, -40), (S.T['w'] + 400, y, -40), (S.T['w'] + 400, y, z), (-400, y, z)], [], [(0, 1, 2, 3)]); q = B._add(me, m, False)
    q.visible_shadow = q.visible_diffuse = q.visible_glossy = False; return q


def beam(pts, line, col='#fff6cc', a=.2):
    """A beam of light: a flat shape [(x, line in the picture)…] that stands at `line`; it fades towards its foot."""
    m = bpy.data.materials.new('beam'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); t = nt.nodes.new('ShaderNodeBsdfTransparent'); x = nt.nodes.new('ShaderNodeMixShader'); v = nt.nodes.new('ShaderNodeAttribute'); v.attribute_name = 'Col'
    e.inputs[0].default_value = B.lin(col); nt.links.new(v.outputs['Color'], x.inputs[0]); nt.links.new(t.outputs[0], x.inputs[1]); nt.links.new(e.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs[0])
    y = S.y_of(line); z = lambda l: (l - y * sin(math.radians(S.T['pitch']))) / cos(math.radians(S.T['pitch'])); vs, cs, fs = [], [], []; n = 12; (a0, l0), (b0, l1), (b1, l2), (a1, l3) = pts      # left top, right top, right foot, left foot
    for i in range(n + 1):
        k = i / n; L, R = (a0 + (a1 - a0) * k, l0 + (l3 - l0) * k), (b0 + (b1 - b0) * k, l1 + (l2 - l1) * k); f = a * sin(PI * min(1, .25 + k * .75)) ** .8
        for j in range(7): u = j / 6; vs.append((L[0] + (R[0] - L[0]) * u, y, z(L[1] + (R[1] - L[1]) * u))); g = f * sin(PI * u) ** .8; cs.append((g, g, g, 1))
    for i in range(n):
        for j in range(6): q = i * 7 + j; fs.append((q, q + 1, q + 8, q + 7))
    o = PL.mesh(vs, fs, cs, m, False); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False; return o


def fern(x, line, s=1., col='#4fa844', n=7, seed=1):
    """A fern: curved fronds with small leaves."""
    y = S.y_of(line); m, k = B.mat(col, .6, coat=.1), B.mat(B.lighter(col, .22), .6, coat=.1); r = random.Random(seed)
    for i in range(n):
        a = -1.25 + 2.5 * i / (n - 1) + r.uniform(-.08, .08); L = s * r.uniform(30, 38) * (1 - abs(a) * .12); q = k if i % 2 else m; P = [(x + sin(a) * L * t * (.55 + .6 * t), y - 3 - cos(a) * 3 * t - i % 3, L * (1.25 * t - .62 * t * t * (.7 + abs(a) * .5))) for t in (0, .3, .6, .85, 1.)]; B.tube(P, [1.1 * s, .9 * s, .7 * s, .5 * s, .2 * s], q)
        for t in range(1, 12):
            u = t / 12; j = min(3, int(u * 4)); f = u * 4 - j; p = Vector(P[j]).lerp(Vector(P[j + 1]), f); d = (Vector(P[j + 1]) - Vector(P[j])).normalized(); g = L * .2 * (1 - u * .75)
            for e in (-1, 1): v = Vector((-d.z, 0, d.x)) * e; c = p + v * g * .5 + d * g * .2; ang = math.atan2(v.z + d.z * .5, v.x + d.x * .5); B.ball(c.x, c.y - .6, c.z, g * .56, q, 1, .22, .34, (0, -ang, 0))


def toadstool(x, line, h, cap='#e2442f', dots='#fff8ea', lean=0., lit=0, y=None):
    """A wild toadstool with white dots."""
    y = S.y_of(line) if y is None else y; w = h * .5; ivory = B.mat('#fbeed2', .6, soft=.15)
    def go():
        B.lathe([(h * .13, 0), (h * .15, h * .1), (h * .09, h * .4), (h * .1, h * .7)], ivory); B.lathe([(0, h * .6), (w * .5, h * .58), (w * .96, h * .56)], B.mat('#e8cfa6', .8, glow=lit), curve=False)
        B.lathe([(w * .94, h * .555), (w, h * .6), (w * .9, h * .74), (w * .56, h * .93), (0, h)], B.mat(cap, .32, coat=.6, glow=lit * .7))
        for a, k in () if not dots else ((-1.9, .5), (-1.2, .78), (-2.5, .82), (-.5, .55), (-1.6, .1), (-.2, .84), (-2.95, .5)): u = w * k; z = h * (.6 + .4 * math.sqrt(max(0, 1 - k * k * .98))); B.ball(cos(a) * u, sin(a) * u, z - h * .02, h * .055 * (1.2 - k * .4), B.mat(dots, .5), 1, 1, .5)
    return B.group(go, x, y, 0, 1, (0, lean, 0))


def flowers(n, line0, line1, cols=('#ffffff', '#ffe066', '#ff9cc2'), seed=4, s=1., keep=None):
    r = random.Random(seed); k = 0
    while k < n:
        x, l = r.uniform(4, S.T['w'] - 4), r.uniform(line0, line1)
        if keep and not keep(x, l): continue
        k += 1; y = S.y_of(l); q = s * r.uniform(.8, 1.25); B.tube([(x, y, 0), (x + .4, y, 3.4 * q)], [.5 * q, .4 * q], B.mat('#4f9838', .7)); PL.bloom(x + .4, y, 3 * q, cols[k % len(cols)], q * 1.25)


def stump(x, line, r=30, h=30, bark='#a06a3c', top='#eccb94'):
    y = S.y_of(line); m = B.mat(bark, .85, second=B.darker(bark, .2), bump=.8, bump_size=8); B.lathe([(r * 1.3, -2), (r * 1.08, h * .22), (r * .98, h * .6), (r, h * .94), (r * .9, h)], m, x, y, 0)
    for i in range(6): a = -PI * i / 5; B.tube([(x + cos(a) * r * .8, y + sin(a) * r * .7, h * .4), (x + cos(a) * r * 1.3, y + sin(a) * r * 1.1, h * .12), (x + cos(a) * r * 1.8, y + sin(a) * r * 1.4, -2)], [r * .26, r * .2, r * .06], m)
    for i, (q, c) in enumerate(((.92, top), (.74, B.darker(top, .16)), (.68, top), (.46, B.darker(top, .16)), (.4, top), (.18, B.darker(top, .16)), (.12, top))): B.cyl(x, y, h + .2 + i * .25, r * q, 1.6, B.mat(c, .8), bevel=.3)


def log(x, line, L=80, r=12, turn=.2, bark='#94623a'):
    y = S.y_of(line); m = B.mat(bark, .85, second=B.darker(bark, .2), bump=.8, bump_size=8)
    def go():
        B.cyl(0, 0, r, r, L, m, rot=(0, PI / 2, 0), bevel=1.6)
        for i, (q, c) in enumerate(((.84, '#eccb94'), (.6, '#c99a5e'), (.52, '#eccb94'), (.26, '#c99a5e'), (.18, '#eccb94'))): B.cyl(-L / 2 - .3 - i * .2, 0, r, r * q, 1.4, B.mat(c, .8), rot=(0, PI / 2, 0), bevel=.3)
        B.tube([(L * .16, -r * .3, r * 1.6), (L * .2, -r * .6, r * 2.5)], [r * .26, r * .2], m); B.blob([(L * .3, -2, r * 1.9, r * .4), (L * .42, -3, r * 1.85, r * .34), (L * .2, 2, r * 2., r * .3)], B.mat('#6cb04a', .9, bump=.6, bump_size=12), 1.2).name = 'moss%d' % int(x)
    B.group(go, x, y, 0, 1, (0, 0, turn))


def stones(places, col='#b9b6bd'):
    for i, (x, l, r) in enumerate(places): PL.stone(x, S.y_of(l), r * .3, r, col, i + 1, .62)


def tree_door(x, y, w, z=0, lit=0, side=0.):
    """The home of an elf in a tree: a round door with a step and a small round window. w: how wide the door is; it stands before the bark at y."""
    dark, wood, glass, br = B.mat('#6a3f22', .8), B.mat('#b8743e', .6, bump=.25), B.mat('#ffd06a', .5, glow=max(.3, lit)), B.mat('#f3c34c', .3, metal=.5)
    def arch(aw, ah, m, dy, dp=2.4): return B.flat([(-aw / 2, 0), (-aw / 2, ah - aw / 2)] + [(-cos(PI * k / 8) * aw / 2, ah - aw / 2 + sin(PI * k / 8) * aw * .5) for k in range(1, 8)] + [(aw / 2, ah - aw / 2), (aw / 2, 0)], dp, m, y=-dy, bevel=.5)
    def go():
        arch(w * 1.32, w * 1.82, dark, 0); arch(w, w * 1.62, wood, 1.8)
        for k in (-.25, .0, .25): B.box(k * w, -3.4, w * .7, .7, .8, w * 1.2, dark, .2)
        B.ball(w * .3, -4.4, w * .66, w * .075, br); B.box(0, -4, .8, w * 1.5, 11, 3, B.mat('#c4c2c4', .85, bump=.3), 1.2); B.cyl(0, -3.6, w * 1.12, w * .17, 1.4, glass, rot=(PI / 2, 0, 0), bevel=.3)
        B.cyl(-w * .1, .4, w * 2.5, w * .4, 2.6, dark, rot=(PI / 2, 0, 0)); B.cyl(-w * .1, -1.2, w * 2.5, w * .3, 2.6, glass, rot=(PI / 2, 0, 0)); B.box(-w * .1, -3, w * 2.5, .9, 1, w * .6, dark, .2); B.box(-w * .1, -3, w * 2.5, w * .6, 1, .9, dark, .2)
        D.lantern(w * .95, -4, w * 1.7, w * .024, light=.12 * lit)
    B.group(go, x, y, z, 1, (0, 0, side))


def bulbs(pts, y, n=9, lit=1., cols=('#ffd76a',)):
    """Lamps on a string that sags: pts = (x0, z0), (x1, z1), dip."""
    (x0, z0), (x1, z1), dip = pts; at = lambda t: (x0 + (x1 - x0) * t, z0 + (z1 - z0) * t - dip * 4 * t * (1 - t)); B.tube([(at(i / 14)[0], y, at(i / 14)[1]) for i in range(15)], .8, B.mat('#5a3a24', .8))
    for i in range(n): a, b = at((i + .5) / n); B.cyl(a, y, b - 2, 1.7, 3, B.mat('#5a3a24', .7), bevel=.3); B.ball(a, y, b - 6, 3.6, B.mat(cols[i % len(cols)], .4, glow=lit), 1, 1, 1.15)


# ---------------------------------------------------------------- the fair
def haze(line, y, col, a, high=120):
    """Mist at the foot of far mountains: it stands at the distance y and fades out upwards."""
    m = bpy.data.materials.new('haze'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); t = nt.nodes.new('ShaderNodeBsdfTransparent'); x = nt.nodes.new('ShaderNodeMixShader'); v = nt.nodes.new('ShaderNodeAttribute'); v.attribute_name = 'Col'
    e.inputs[0].default_value = B.lin(col); nt.links.new(v.outputs['Color'], x.inputs[0]); nt.links.new(t.outputs[0], x.inputs[1]); nt.links.new(e.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs[0]); z = seen(0, 0, line, y); vs, cs = [], []
    for i in range(9): k = i / 8; g = a * (1 - k) ** 1.6; vs += [(-900, y, z - 50 + (high + 50) * k), (1500, y, z - 50 + (high + 50) * k)]; cs += [(g, g, g, 1)] * 2
    q = PL.mesh(vs, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(8)], cs, m, False); q.visible_shadow = q.visible_diffuse = q.visible_glossy = False; return q


def mount(x, y, z, R, H, seed=1, snow=.55, rock='#7f97cc', dark='#5d74ac', white='#ffffff', shade='#c4d6f0', tip=.12):
    """A big round-edged mountain: a few strong ridges, a cap of snow with a ragged edge, a lower shoulder on one side."""
    N_, K_ = 200, 80; vs, fs, cs = [], [], []; o3 = Vector((seed * 7.3, seed * 3.1, seed * 1.7)); r = random.Random(seed); sx = r.choice((-1, 1)) * R * tip
    def hump(a, t):
        q = (1 - t) * 1.25 + .16; d = Vector((cos(a) * q, sin(a) * q, t * 1.5)) + o3; big = noise.noise(d * 1.5); small = (1 - abs(noise.noise(d * 3.4)) * 2) * .13 + noise.noise(d * 8) * .1 + noise.noise(d * 17) * .045
        return .84 + .42 * big + small
    for i in range(K_ + 1):
        t = i / K_
        for j in range(N_):
            a = 2 * PI * j / N_; q = R * (.985 * (1 - t) ** 1.12 + .03 * min(1, (1 - t) * 9) ** .5) * hump(a, t); px, py = x + cos(a) * q + sx * t * t, y + sin(a) * q
            line = snow + .17 * noise.noise(Vector((cos(a) * 3.4, sin(a) * 3.4, seed * 2.))) + .07 * noise.noise(Vector((cos(a) * 11, sin(a) * 11, seed * 3.))); k = max(0, min(1, (t - line) / .018)); fat = 2.6 * k
            g = max(0, min(1, .5 + noise.noise(Vector((px * .02, py * .02, H * t * .03)) + o3) * 1.1)); c = PL.blend(PL.blend(dark, rock, g), PL.blend(shade, white, .45 + .55 * g), k) if k < 1 else PL.blend(shade, white, .4 + .6 * g)
            vs.append((px + cos(a) * fat, py + sin(a) * fat, z + H * t + fat * .4)); cs.append(tuple(c[:3]) + (0,))
    for i in range(K_):
        for j in range(N_): q = (j + 1) % N_; fs.append((i * N_ + j, i * N_ + q, (i + 1) * N_ + q, (i + 1) * N_ + j))
    fs.append([K_ * N_ + j for j in range(N_)]); return PL.mesh(vs, fs, cs, PL.painted(.8, .1, .1, 5., 'mount', coat=0))


def cumulus(x, z, s, far, seed=1, col='#ffffff', wide=1.):
    """A heap of white cloud with a flat foot, seen z units over the lower edge (its foot)."""
    r = random.Random(seed); zz = seen(x, 0, z, far); n = int(9 * wide); W_ = 44 * s * wide; balls = []
    for i in range(n): u = (i + .5) / n * 2 - 1; h = (1 - u * u) ** .7; balls.append((x + u * W_ + r.uniform(-4, 4) * s, far + r.uniform(-6, 6) * s, zz + (4 + h * 11 * r.uniform(.6, 1.3)) * s, (8 + h * 11 * r.uniform(.8, 1.2)) * s))
    for i in range(int(4 * wide)): u = r.uniform(-.5, .5); balls.append((x + u * W_, far, zz + r.uniform(20, 32) * s * (1 - abs(u)), r.uniform(9, 14) * s))
    balls += [(u + r.uniform(-1, 1) * q * .8, v - q * .5, w + r.uniform(-.1, .8) * q, q * r.uniform(.3, .5)) for u, v, w, q in balls for i in range(3)]
    soft(B.blob, balls, B.mat(col, .95, glow=.16), 1.7 * s + .8, 2.)


def smoke(x, z, far, cols=('#ee8a62', '#a86a78', '#86607a'), n=42, high=250, drift=90, seed=2):
    """Smoke of a fire mountain: narrow and lit from below at its foot, wide and pale above, carried away by the wind."""
    r = random.Random(seed); step = 6
    for g in range(step):
        balls = []; k0 = g / step
        for i in range(n // step + 1):
            k = (g + i / (n // step)) / step; R = 9 + 34 * k ** .85; balls.append((x + drift * k ** 1.7 + r.uniform(-.7, .7) * R, far + r.uniform(-.4, .4) * R - k * 20, seen(x, 0, z + high * k + r.uniform(-.2, .2) * R, far), R * r.uniform(.5, .85)))
        balls += [(u + math.cos(e) * q * .8, v - q * .45, w + math.sin(e) * q * .8, q * r.uniform(.34, .56)) for u, v, w, q in balls for e in (r.uniform(0, 1.5), r.uniform(1.5, 3), r.uniform(3, 4.6), r.uniform(4.6, 6.2))]
        c = B.mix(cols[0], cols[1], min(1, k0 * 2.4)) if k0 < .42 else B.mix(cols[1], cols[2], min(1, (k0 - .42) * 2)); soft(B.blob, balls, B.mat(c, .98, glow=.12), 2.4, 1.9)


def puffs(x, z, s, col, far):
    zz = seen(x, 0, z, far); B.blob([(x - 14 * s, far, zz, 13 * s), (x + 3 * s, far, zz + 6 * s, 17 * s), (x + 18 * s, far, zz - 1 * s, 12 * s), (x + 2 * s, far - 6, zz - 5 * s, 13 * s)], B.mat(col, .95, glow=.12), res=2.4, stiff=2)


def boulder(x, line, r, col='#8a8f9c', seed=1): PL.stone(x, S.y_of(line) + r * .3, r * .35, r, col, int(seed) % 97 + 1, .85)


def dry_tree(x, line, h, seed=1):
    y = S.y_of(line); m = B.mat('#5e4048', .85, bump=.6, bump_size=8); B.tube([(x, y, -2), (x - 2, y, h * .3), (x + 2, y, h * .62), (x - 3, y, h)], [h * .09, h * .06, h * .045, h * .016], m)
    for a, z, l in ((-1, .4, .36), (1, .52, .4), (-1, .7, .24), (1, .8, .16)): B.tube([(x, y, h * z), (x + a * h * l * .5, y - 2, h * (z + .1)), (x + a * h * l, y - 3, h * (z + .3 + .1 * l))], [h * .036, h * .026, h * .01], m)


def lava(x, line, r, seed=1):
    """A pool of lava in the dark ground: a cracked rim, orange glow, a bright middle, plates of crust that float on it."""
    y = S.y_of(line); k = 1 / math.sin(math.radians(S.T['pitch'])) * .42
    def pool(q, h, m, sd, wob=.1, dx=0., th=1.2):
        P = [(cos(a) * r * q * (1 + wob * noise.noise(Vector((cos(a) * 1.7, sin(a) * 1.7, sd)))* 2), sin(a) * r * q * k * (1 + wob * noise.noise(Vector((cos(a) * 1.7, sin(a) * 1.7, sd))) * 2)) for a in [i * 2 * PI / 36 for i in range(36)]]
        o = B.flat(P, th, m, bevel=.4); o.rotation_euler = (0, 0, 0); o.location = (x + dx, y, h); return o
    pool(1.3, .2, B.mat('#43262b', .95, bump=.6, bump_size=9), seed, .12, 0, 2.4); pool(1.02, 1.2, B.mat('#e8421a', .5, glow=.9), seed + .2, .12); pool(.8, 1.7, B.mat('#ff7a1c', .5, glow=1.1), seed + .4, .14); pool(.46, 2.1, B.mat('#ffb63a', .5, glow=1.25), seed + 2, .2, -r * .1)
    for a, q, w in ((.5, .66, .17), (2.6, .7, .14), (4.2, .62, .12), (5.6, .3, .1)): o = pool(w, 2.6, B.mat('#5a2c2c', .9, bump=.6, bump_size=9), seed + a, .25); o.location.x += cos(a) * r * q; o.location.y += sin(a) * r * q * k
    for i in range(9): a = i * 2 * PI / 9 + seed; PL.stone(x + cos(a) * r * 1.26, y + sin(a) * r * 1.26 * k, .6, r * (.1 + .05 * (i * 7 % 3)), '#5c3a3e', i + 1, .7)
    glow(x, y - 4, 16, '#ff7a3a', .12, 6)


def bale(x, line, r, turn=-.25):
    y = S.y_of(line) + r * .4; m = B.mat('#eec45a', .9, second='#d6a03c', bump=1., bump_size=26)
    def go():
        B.cyl(0, 0, r * .5, r * .5, r * .86, m, rot=(0, PI / 2, 0), bevel=r * .07)
        for k in (-.22, .22): B.ring(k * r, 0, r * .5, r * .505, r * .025, B.mat('#b8542e', .8), rot=(0, PI / 2, 0))
        for q in (.4, .26, .12): B.ring(-r * .44, 0, r * .5, r * q, r * .025, B.mat('#c08a30', .9), rot=(0, PI / 2, 0))
    B.group(go, x, y, 0, 1, (0, 0, turn))


def snowman(x, line, h):
    y = S.y_of(line); B.group(N.snowman, x, y, S.up(h * .5), h / 104)


def fence_parts(snow=False, fire=False, y=0, x0=-6, x1=566):
    """The fence before the people: white rails and round pickets, 24 high. The same shape in the scene (its shadow) and as a picture of its own (it hides the legs)."""
    a = '#d9a066' if not fire else '#a8785a'; m, k = B.mat(a, .6, coat=.12, bump=.25, bump_size=6), B.mat(B.darker(a, .12), .6, bump=.25, bump_size=6); n = round((x1 - x0) / 13); q = B.mat('#ffffff', .8, soft=.2)
    for z in (7.5, 16.5): B.box((x0 + x1) / 2, y + 2.4, z, x1 - x0, 2.6, 3.6, k, .9)
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n; B.flat([(-3.4, 0), (-3.4, 20), (0, 25), (3.4, 20), (3.4, 0)], 3.2, m, y=y, bevel=.8, x=x, z=0)
        if snow: B.ball(x, y, 25, 3.6, q, 1, .9, .62)
    if snow: B.blob([(x0 + i * 6., y + 1.6, 18.9, 2.2 + (i * 7 % 3) * .5) for i in range(int((x1 - x0) / 6))], q, .9).name = 'rails'
def fence_row(line, snow=False, fire=False): fence_parts(snow, fire, S.y_of(line))


def flakes_ground(n):
    r = random.Random(3); m = B.mat('#ffffff', .8, soft=.2)
    for i in range(n): x, l = r.uniform(0, 560), r.uniform(0, 54); q = r.uniform(2, 7); B.ball(x, S.y_of(l), -q * .18, q, m, 1.4, 1, .3)


# ---------------------------------------------------------------- the lantern fair
def strand(x, y, top, h, i):
    """A hanging branch of a willow."""
    m = B.mat('#3f9470' if i % 2 else '#55ac80', .7); P = [(x + math.sin(i + k * .8) * 2 * k / 6, y, top - h * k / 6) for k in range(7)]; B.tube(P, [1.1, 1, 1, .9, .8, .6, .3], m)
    for k in range(int(h / 7)): t = (k + .5) / int(h / 7) * 6; j = min(5, int(t)); p = Vector(P[j]).lerp(Vector(P[j + 1]), t - j); q = 1 if k % 2 else -1; B.ball(p.x + q * 3, y - 1, p.z - 2.4, 4, m, .42, .24, 1, (0, -q * .7, 0))


def reeds(x, line, n, seed=1):
    r = random.Random(seed); y = S.y_of(line)
    for i in range(n):
        a = x + (i - n / 2) * 6 + r.uniform(-2, 2); h = r.uniform(34, 56); l = r.uniform(-6, 6); B.tube([(a, y, 0), (a + l * .4, y, h * .6), (a + l, y, h)], [1.3, 1.1, .7], B.mat('#4f9c74', .7))
        if i % 2 == 0: B.tube([(a + l * .8, y - .4, h * .74), (a + l, y - .4, h * 1.02)], 2.6, B.mat('#8a5634', .85), smooth=False)


def halo(x, y, z, r, col, a):
    """A soft ball of light round a small lamp: a disc that fades to nothing."""
    vs, cs, fs = [(x, y, z)], [(a, a, a, 1)], []; n = 20
    m = bpy.data.materials.new('halo'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); t = nt.nodes.new('ShaderNodeBsdfTransparent'); q = nt.nodes.new('ShaderNodeMixShader'); v = nt.nodes.new('ShaderNodeAttribute'); v.attribute_name = 'Col'
    e.inputs[0].default_value = B.lin(col); nt.links.new(v.outputs['Color'], q.inputs[0]); nt.links.new(t.outputs[0], q.inputs[1]); nt.links.new(e.outputs[0], q.inputs[2]); nt.links.new(q.outputs[0], o.inputs[0])
    for k in (1, 2, 3, 4):
        for i in range(n): vs.append((x + cos(2 * PI * i / n) * r * k / 4, y, z + sin(2 * PI * i / n) * r * k / 4)); g = a * (1 - k / 4) ** 2; cs.append((g, g, g, 1))
    fs += [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + (k - 1) * n + i, 1 + k * n + i, 1 + k * n + (i + 1) % n, 1 + (k - 1) * n + (i + 1) % n) for k in (1, 2, 3) for i in range(n)]
    d = PL.mesh(vs, fs, cs, m, False); d.visible_shadow = d.visible_diffuse = d.visible_glossy = False; return d


def crystal(x, y, h, r, col, lean=0.):
    m = B.mat(col, .12, coat=1, glow=.4); vs = [(cos(k * PI / 3 + .3) * r * q, sin(k * PI / 3 + .3) * r * q, z) for q, z in ((.8, 0), (1, h * .66)) for k in range(6)] + [(0, 0, h)]
    me = bpy.data.meshes.new('gem'); me.from_pydata(vs, [], [(k, (k + 1) % 6, 6 + (k + 1) % 6, 6 + k) for k in range(6)] + [(6 + k, 6 + (k + 1) % 6, 12) for k in range(6)]); me.update(); o = B._add(me, m, False); B._bevel(o, .7, 2, .1); o.location = (x, y, 0); o.rotation_euler = (0, lean, 0); return o


def roof_house(x, y, roof, wall):
    """A small house beside the road, seen from high up."""
    B.box(x, y, 15, 34, 62, 30, B.mat(wall, .75), 2); m = B.mat(roof, .55, coat=.2)
    for k in (-1, 1):
        B.box(x + k * 10.4, y, 38, 27, 72, 4, m, 1.6, rot=(0, k * .62, 0))
        for i in range(7): B.box(x + k * 10.8, y - 33 + i * 11, 39.6, 26, 1.6, 3.4, B.mat(B.darker(roof, .14), .6), .7, rot=(0, k * .62, 0))
    B.tube([(x, y - 37, 45.6), (x, y + 37, 45.6)], 2.6, B.mat(B.darker(roof, .1), .55), smooth=False); B.box(x + 9, y + 16, 46, 9, 10, 18, B.mat('#c07a5a', .8), 1.4); w = B.mat('#ffd878', .5, glow=1.5); [B.box(x + d, y - 31.4, 16, 7, 1.6, 10, w, .6) for d in (-9, 9)]


def letter_box(x, y):
    m = B.mat('#e8483a', .35, coat=.6); B.cyl(x, y, 3, 7.6, 6, B.mat('#33405a', .6)); B.cyl(x, y, 15, 6, 22, m); B.ball(x, y, 26, 7, m, 1, 1, .6); B.box(x, y - 6, 20, 7, 1.4, 1.6, B.mat('#2a1a1a', .8), .3)


def paper_lantern(x, line, h=20, col='#ffb84a', z=5, lit=1.):
    """A paper lantern on a little raft: it floats on the pond."""
    y = S.y_of(line); w = h * .4; B.cyl(x, y, z + 1, w * 1.35, 2.4, B.mat('#a8703e', .7), bevel=.8); B.lathe([(w * .82, 0), (w * 1.06, h * .28), (w * 1.08, h * .62), (w * .84, h * .9), (w * .5, h * .94)], B.mat(col, .6, glow=1.05 * lit), x, y, z + 2)
    for t in (.24, .5, .74): B.ring(x, y, z + 2 + h * t, w * 1.08, .5, B.mat(B.darker(col, .3), .7, glow=.4 * lit))
    B.ring(x, y, z + 2 + h * .94, w * .5, .9, B.mat('#a8703e', .7)); halo(x, y - w * 1.3, z + 2 + h * .5, h * 1.5, col, .42 * lit); halo(x, y - 14, z - h * .4, h * 1.05, col, .2 * lit); glow(x, y - w * 2.4, z + h * .7, col, .05 * lit, 4)


def hung_lantern(x, y, z, s=.6, col='#ffc05a', chain=30, lit=.12):
    """A lantern on a cord under a branch, with its glow."""
    D.lantern(x, y, z, s, col, chain, lit); halo(x, y - 14 * s, z + 2, 46 * s, col, .4)
