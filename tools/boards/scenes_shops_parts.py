"""Clothes, hair and small things of the two shops of the harbour (Style Studio, Beauty Salon): the atlases b_style and b_salon.
  python tools/boards/scenes_shops_parts.py <folder> style|salon [name,…]      then: python tools/boards/pack.py <folder>/<style|salon> b_<style|salon>
Clothes: the units of the figure in src/ui/deep/style_art.js, the feet on (0, 0), z = -y, the middle of the head at 290.
Hair, faces and tools of the salon: head units, a head of radius 20 round (0, 0).
Zones of a piece of cloth: m its colour, d its folds, l its light side, trim (ui/art/shops.js shades())."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, math
import b3d as B
from math import sin, cos, pi
from mathutils import Vector
import people as PE
STYLE, SALON = {}, {}
DEF = {'m': '#e8443a', 'd': '#b52f2a', 'l': '#f28b83', 'trim': '#ffd8d2'}
def st(box, px=2., **k): return lambda f: STYLE.setdefault('st_' + f.__name__, (f, box, px, k)) and f
def sa(box=(-46, -62, 46, 44), px=4.2, **k): return lambda f: SALON.setdefault('sa_' + f.__name__, (f, box, px, k)) and f
def tint(zone, default, **k):
    """B.tint, but of a middle grey: the white of b3d.py is burnt out in this light and the folds are lost. finish() makes it bright again."""
    m = B.tint(zone, default, **k); m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = B.lin('#7e7e7e'); return m
def lift(n, name): """Clothes are asked for by their colour (white, pink): their shadows stay light, or white looks grey."""; low = .64 if name == 'st_tee0' else .34 if name.startswith('st_') else .1; return low + (1 - low) * n ** .85
def finish(folder, name, deep=1.05, most=.7):
    """The light side gets the full colour, the folds stay darker, and what shines becomes white and goes into the picture that is not painted."""
    import json, numpy as np
    from PIL import Image
    p = os.path.join(folder, name); j = json.load(open(p + '.json')); A = np.asarray(Image.open(p + '.png').convert('RGBA'), float) / 255; al = A[..., 3:]; pre = A[..., :3] * al; got = {}
    for z in j['zones']:
        if z != 'skin': got[z] = np.asarray(Image.open(f'{p}@{z}.png').convert('RGBA'), float) / 255
    lit = np.concatenate([Z[..., 0][Z[..., 3] > .6] for Z in got.values()] or [np.ones(1)]); full = max(.3, np.percentile(lit if len(lit) else [1], 80)); top = min(.95, full * 1.12)
    for z, Z in got.items():
        # the nails are small and lie flat: they get their own full light
        own = Z[..., 0][Z[..., 3] > .6]
        if z == 'nail' and len(own): full = max(.25, np.percentile(own, 70)); top = min(.95, full * 1.15)
        f = f'{p}@{z}.png'; g, a = Z[..., :1], Z[..., 3:]; h = np.clip((g - top) / (1 - top), 0, 1) ** 1.3 * most; n = lift(np.clip(g / full, 0, 1) ** deep, name); q = a * h
        pre = pre + q; al = al + q; Image.fromarray((np.dstack([n, n, n, a - q]) * 255).round().astype('uint8'), 'RGBA').save(f)
    al = np.clip(al, 0, 1); Image.fromarray((np.dstack([np.clip(pre / np.maximum(al, 1e-6), 0, 1), al]) * 255).round().astype('uint8'), 'RGBA').save(p + '.png')
    if name in ('st_head_doll', 'st_head_gull'):      # as light as the body under them
        a = np.asarray(Image.open(p + '.png').convert('RGBA'), float) / 255; a[..., :3] *= np.clip(a[..., :3].max(-1, keepdims=True), .02, 1) ** -.3; Image.fromarray((np.clip(a, 0, 1) * 255).round().astype('uint8'), 'RGBA').save(p + '.png')
    if name == 'sa_hand':
        # the sleeve comes softly out of the arm of the torso
        for f in [p + '.png'] + [f'{p}@{z}.png' for z in j['zones']]: I = np.asarray(Image.open(f).convert('RGBA'), float).copy(); n = int(len(I) * .2); I[:n, :, 3] *= (np.linspace(0, 1, n) ** 1.2)[:, None]; Image.fromarray(I.round().astype('uint8'), 'RGBA').save(f)
def T(z, s, rough=.68, coat=0., bump=.12, size=30): return tint(z, (s or DEF).get(z, DEF.get(z, '#ffffff')), rough=rough, coat=coat, bump=bump, bump_size=size)
GOLD = lambda: B.mat('#f4c13c', .28, metal=.5, coat=.4)
WHITE = lambda: B.mat('#f4f1ea', .75, bump=.1, bump_size=30)
HOLD = lambda: B.tint('#hold', '#ffffff')
FUR = lambda: B.mat('#fff2dd', .95, bump=.9, bump_size=26)

def skin_of(profile, m, n=0, amp=0., sy=.72, x=0, y=0, seg=120, thick=0., phase=0.):
    """A body turned on the wheel and pressed flat, with n folds that get deeper to the lower end. profile: (radius, z) from the top to the bottom."""
    pts = [Vector((a, b)) for a, b in profile]; out = []
    for i in range(len(pts) - 1):
        p0, p1, p2, p3 = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]
        for k in range(6): t = k / 6; out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(pts[-1]); vs, fs = [], []
    for j, p in enumerate(out):
        f = j / (len(out) - 1)
        for i in range(seg): a = 2 * pi * i / seg; r = max(.01, p.x) * (1 + amp * f * sin(a * n + phase)); vs.append((x + r * cos(a), y + r * sin(a) * sy, p.y - (amp * f * 14 * sin(a * n + phase) if amp else 0)))
    for j in range(len(out) - 1):
        for i in range(seg): q = (i + 1) % seg; fs.append((j * seg + i, (j + 1) * seg + i, (j + 1) * seg + q, j * seg + q))
    me = bpy.data.meshes.new('s'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, m)
    if thick: s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = thick; s.offset = -1
    return o
def at(profile, z):
    if z >= profile[0][1]: return profile[0][0]
    for (a, b), (c, d) in zip(profile, profile[1:]):
        if d <= z <= b: return a + (c - a) * (z - b) / min(-.01, d - b)
    return profile[-1][0]
def front(profile, x, z, sy=.72, out=0.): r = at(profile, z) + out; return -math.sqrt(max(1, r * r - x * x)) * sy
def belt(profile, z, h, m, out=1.2, sy=.72): return skin_of([(at(profile, z + h / 2), z + h / 2 + .4), (at(profile, z + h / 2) + out, z + h / 2 - .8), (at(profile, z) + out * 1.2, z), (at(profile, z - h / 2) + out, z - h / 2 + .8), (at(profile, z - h / 2), z - h / 2 - .4)], m, sy=sy)
def patch(profile, pts, m, sy=.72, out=.8, thick=1.6):
    """A flat piece (points in x, z) that lies on the front of the body."""
    bm = bmesh.new(); vs = [bm.verts.new((x, 0, z)) for x, z in pts]; bm.faces.new(vs); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=5, use_grid_fill=True)
    for v in bm.verts: v.co.y = front(profile, v.co.x, v.co.z, sy, out)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); o = B._add(me, m); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = thick; s.offset = 0; return o
def dot(profile, x, z, m, r=3., sy=.72, flat=.45): return B.ball(x, front(profile, x, z, sy, .4), z, r, m, 1, flat, 1)
def line3(profile, pts, r, m, sy=.72, out=.3): return B.tube([(x, front(profile, x, z, sy, out), z) for x, z in pts], r, m)
def sleeve(k, end, w, m, hem=None):
    """The sleeve of a piece on a card: from the shoulder to the point end."""
    a = Vector((k * 24, 0, 230)); b = Vector((k * end[0], -1, end[1])); B.tube([tuple(a), tuple((a + b) / 2 + Vector((k * 1.5, 0, 1))), tuple(b)], [w * .52, w * .52, w * .5], m)
    if hem: d = (b - a).normalized(); o = B.cyl(*(b + d * (w * .34)), w * .56, 5, hem, bevel=1.4); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()

# ---------------------------------------------------------------- the pieces
SHIRT = [(12, 247), (17, 246), (26, 242), (33, 234), (34, 226), (31, 210), (30, 190), (30.5, 165), (32, 146), (31, 143.4), (28, 143)]
def neckline(m, r=15, z=243.4, t=2.3): o = B.ring(0, -3.4, z, r, t, m, rot=(.42, 0, 0)); o.scale = (1, .74, 1); return o
def tee_body(s, star=True):
    skin_of(SHIRT, T('m', s)); belt(SHIRT, 147, 4.4, T('m' if star else 'd', s), .7); neckline(T('d' if star else 'm', s))
    if star: o = B.star(0, front(SHIRT, 0, 196, out=.4), 196, 15, T('trim', s, .5), depth=3.4, bevel=1.2)
    for x, z in ((-24, 168), (23, 172)): line3(SHIRT, [(x, z + 8), (x * .94, z), (x * 1.02, z - 9)], .8, T('d', s))
@st((-42, 136, 42, 252))
def tee(s=None): tee_body(s)
@st((-42, 136, 42, 252))
def tee0(s=None): tee_body(s or {'m': '#fbfaf4', 'd': '#ded9cc'}, False)
SKIRT = [(27, 178), (29, 170), (33, 150), (40, 115), (48, 80), (47, 78)]
def skirt_of(s, prof, n=14, amp=.075, trim=8, tz=94): skin_of(prof, T('m', s), n, amp); q = [(at(prof, tz + trim / 2) + .9, tz + trim / 2), (at(prof, tz) + 1.2, tz), (at(prof, tz - trim / 2) + .9, tz - trim / 2)]; return q
def bands(prof, m, n, amp, z0, z1, out=1.):
    """A coloured band on a skirt with folds: the same folds, a little wider."""
    top, low = prof[0][1], prof[-1][1]; q = [(at(prof, z0 + (z1 - z0) * i / 3) + (out if 0 < i < 3 else .1), z0 + (z1 - z0) * i / 3) for i in range(4)]; o = skin_of(q, m); me = o.data; f = lambda z: max(0, min(1, (top - z) / (top - low)))
    for v in me.vertices: a = math.atan2(v.co.y / .72, v.co.x); k = f(v.co.z); g = 1 + amp * k * sin(a * n); v.co.x *= g; v.co.y *= g; v.co.z -= amp * k * 14 * sin(a * n)
    return o
@st((-60, 66, 60, 186))
def skirt(s=None): skin_of(SKIRT, T('m', s), 13, .105, thick=1.5); bands(SKIRT, T('trim', s), 13, .105, 98, 90); belt(SKIRT, 173.5, 11, T('l', s), 1.6); B.ball(0, front(SKIRT, 0, 174, out=2), 174, 3.4, GOLD(), 1, .5, 1)
def legs(s, z0, r0, r1, hip=29, cuff=None):
    m = T('m', s); H = [(27, 180), (hip, 172), (hip + 1.5, 152), (hip + .5, 140), (hip - 6, 130), (8, 124)]; skin_of(H, m)
    for k in (-1, 1): p = [(r0, 158), (r0 + .6, 136), ((r0 + r1) / 2, (136 + z0) / 2), (r1, z0), (r1 - 2, z0 - .6)]; skin_of(p, m, sy=.95, x=k * 15.4)
    line3(H, [(0, 171), (.4, 156), (0, 140)], .8, T('d', s)); [line3(H, [(k * 29, 156), (k * 21, 155), (k * 16, 171)], .9, T('d', s)) for k in (-1, 1)]; return H
@st((-40, 8, 40, 188))
def trousers(s=None):
    H = legs(s, 19, 14.6, 14.4); belt(H, 176, 9, T('d', s), 1.6); B.box(0, front(H, 0, 176, out=2.4), 176, 13, 3, 12, GOLD(), 2); B.box(0, front(H, 0, 176, out=3.4), 176, 7, 3, 6, T('d', s), 1)
    for k in (-1, 1): skin_of([(14.6, 27), (16.2, 26), (16.2, 18), (14.6, 17)], T('l', s), sy=.95, x=k * 15.4)
@st((-46, 88, 46, 188))
def shorts(s=None):
    H = legs(s, 100, 15.4, 18.6, 29); belt(H, 176, 9, T('d', s), 1.4)
    for k in (-1, 1): skin_of([(18, 109), (19.6, 108), (20.2, 103), (18.8, 102)], T('trim', s), sy=.95, x=k * 15.4); B.tube([(k * 2, front(H, 0, 174, out=2.6), 173), (k * 8, front(H, 8, 165, out=1.6), 165), (k * 6.4, front(H, 6, 155, out=1), 155)], 1.2, WHITE())
@st((-46, 74, 46, 188))
def shorts0(s=None):
    s = s or {'m': '#a4a9b6', 'd': '#858b9a'}; H = legs(s, 83, 15, 17, 28); belt(H, 176, 7, T('d', s), .8)
    for k in (-1, 1): skin_of([(16.9, 91), (17.8, 90), (18, 85), (17, 84)], T('d', s), sy=.95, x=k * 15.4)
DRESS = [(12, 247), (17, 246), (25, 242), (31, 234), (31, 224), (26, 205), (24.5, 188), (28, 168), (38, 128), (52, 80), (51, 77)]
def dress_body(s):
    top = [p for p in DRESS if p[1] >= 188]; low = [(24.5, 190)] + [p for p in DRESS if p[1] < 188]; skin_of(top, T('m', s)); skin_of(low, T('m', s), 13, .1, thick=1.5); bands(low, T('trim', s), 13, .1, 99, 89)
    belt(DRESS, 183, 11, T('d', s), 1.6); y = front(DRESS, 0, 183, out=4)
    for k in (-1, 1): o = B.ball(k * 9, y, 184, 9, T('l', s), 1, .42, .66, rot=(0, k * -.2, 0)); B.tube([(k * 2, y + 1, 181), (k * 6, y, 172), (k * 9, y, 163)], [2.4, 3, 1.4], T('l', s))
    B.ball(0, y - 2, 183, 4, T('d', s), 1, .7, 1)
    for x, z in ((-14, 212), (13, 207), (1, 218), (-24, 140), (22, 138), (-4, 126), (-33, 113), (33, 112), (9, 154), (-13, 158), (16, 108), (-16, 107)): dot(DRESS, x, z, T('trim', s), 3)
    for k in (-1, 1): o = B.ball(k * 10.5, -16.6, 239, 10, T('trim', s), 1.1, .3, .62, rot=(.5, k * .5, 0))
@st((-66, 60, 66, 254))
def dress(s=None): dress_body(s)
COAT = [(12, 249), (18, 248), (28, 244), (35.5, 235), (36, 226), (32, 205), (31, 182), (33, 165), (38, 130), (44, 96), (42, 92), (36, 91)]
def coat_body(s):
    skin_of(COAT, T('m', s, bump=.35, size=40)); belt(COAT, 178, 10, T('d', s), 1.6); y = front(COAT, 0, 178, out=3); B.box(0, y, 178, 15, 3, 14, GOLD(), 2.4); B.box(0, y - 1, 178, 8, 3, 7, T('d', s), 1)
    line3(COAT, [(4, 236), (4.6, 205), (4, 186)], .9, T('d', s)); line3(COAT, [(4, 170), (5, 130), (6, 100)], .9, T('d', s))
    for z in (212, 197, 156, 134): dot(COAT, -4.6, z, GOLD(), 3.5)
    for k in (-1, 1): patch(COAT, [(k * 15, 146), (k * 31, 146), (k * 32, 126), (k * 16, 126)][::k], T('m', s), out=1.4); patch(COAT, [(k * 14, 149), (k * 32, 149), (k * 32, 142), (k * 14, 142)][::k], T('d', s), out=2.2)
    o = skin_of([(43, 101), (47, 98), (48, 93), (46, 88), (41, 86)], FUR()); B.rough(o, .9, .16, 3, 1)
    for i in range(11): a = pi * (i + .5) / 11 + pi; B.rough(B.ball(cos(a) * 22, sin(a) * 19 + 1, 243 - 9 * abs(sin(a)) ** 3, 8.4, FUR()), .7, .3, i, 1)
@st((-56, 78, 56, 260))
def coat(s=None): coat_body(s)
RAIN = [(12, 249), (18, 248), (28, 244), (36, 234), (37, 224), (39, 195), (44, 150), (54, 98), (53, 95), (48, 94)]
def rain_body(s, hood=True):
    M = lambda z: T(z, s, rough=.24, coat=.9, bump=.05, size=4); skin_of(RAIN, M('m')); belt(RAIN, 99, 4, M('d'), .8); line3(RAIN, [(2, 240), (2, 170), (2, 98)], .9, M('d'))
    for z in (213, 180, 147): y = front(RAIN, 0, z, out=1.6); B.tube([(-6, y, z), (9, y, z)], 1.5, WHITE()); B.cyl(-6.6, y - 1.4, z, 3.2, 8, B.mat('#b9793e', .5), rot=(0, 0, 0), bevel=1.4)
    for k in (-1, 1): patch(RAIN, [(k * 17, 134), (k * 38, 134), (k * 38, 113), (k * 17, 113)][::k], M('m'), out=1.5, thick=2.4); patch(RAIN, [(k * 16, 138), (k * 39, 138), (k * 39, 129), (k * 16, 129)][::k], M('l'), out=2.6, thick=2.4)
    if hood: B.lathe([(29, 0), (32, 9), (30, 18), (24, 25), (20, 26)], M('d'), 0, 7, 235).scale = (1, .6, 1)
    o = B.ring(0, -3, 243, 20, 5, M('l'), rot=(.36, 0, 0)); o.scale = (1.06, .76, 1)
@st((-64, 86, 64, 268))
def raincoat(s=None): rain_body(s)
@st((-44, 162, 44, 262))
def scarf(s=None):
    w = lambda z: T(z, s, rough=.9, bump=.8, size=44)
    for q in range(4): B.box(9 + q * 5.4, -24, 176 - (q % 2), 2.6, 2.6, 10, w('m'), 1)
    B.box(17, -24, 209, 20, 6, 58, w('m'), 2.6, rot=(0, -.03, 0)); [B.box(17, -24.6, z, 21, 6.6, 7, w('trim'), 1.4) for z in (217, 199)]
    for z, r, t in ((247, 24, 8.4), (238, 26, 8)): o = B.ring(0, -2, z, r, t, w('m'), rot=(.2, 0, 0)); o.scale = (1.02, .78, 1)
    for x in (-19, -6): B.tube([(x, -23 + abs(x) * .3, 251), (x * 1.05, -30 + abs(x) * .3, 242), (x * 1.05, -27 + abs(x) * .3, 231)], 3.4, w('trim'))
    B.box(13, -29, 237, 22, 9, 17, w('l'), 5, rot=(0, .12, 0))
@st((-70, 288, 70, 376))
def hat(s=None):
    B.ball(0, 0, 290, 38.4, HOLD(), 1, .92, 1.01); m = T('m', s, .75, bump=.3, size=36); B.lathe([(30, 6), (46, 1), (59, -1.6), (62.5, .4), (60, 3), (46, 6), (33, 11)], m, 0, 0, 307)
    B.lathe([(35.6, 0), (35.4, 14), (33, 28), (26, 39), (13, 44), (0, 44.6)], m, 0, 0, 311); B.lathe([(35.8, 0), (37.4, 1), (37.2, 10), (35.6, 11.4)], T('trim', s, .5), 0, 0, 313)
    for k in (-1, 1): B.ball(23 + k * 8, -31 + k * 4, 320, 8, T('trim', s, .5), 1.1, .5, .8, rot=(0, k * -.3, .35))
    B.ball(23, -33, 320, 4, T('d', s, .5), 1, .8, 1)
@st((-46, 258, 46, 308), 2.4)
def glasses(s=None):
    m = T('m', s, .2, coat=1., bump=0)
    for k in (-1, 1): B.ring(k * 16.4, -34, 286, 13.4, 2.5, m, rot=(pi / 2, 0, 0)); B.tube([(k * 29.6, -33, 288), (k * 36, -24, 290.4), (k * 38.4, -12, 291)], 2, m)
    B.tube([(-4, -35, 288), (0, -36, 290.6), (4, -35, 288)], 2.2, m)
@st((-34, -66, 34, 4))
def bag(s=None):
    B.ring(0, 0, -20, 15, 2.6, T('d', s, .4), rot=(pi / 2, 0, 0)); o = B.flat([(-23, -19), (23, -19), (29, -44), (26, -56), (14, -59), (-14, -59), (-26, -56), (-29, -44)], 15, T('m', s, .42, coat=.3), bevel=4.5); B.flat([(-24, -17.6), (24, -17.6), (23, -30), (12, -38), (0, -41), (-12, -38), (-23, -30)], 5, T('l', s, .42, coat=.3), y=-8.4, bevel=1.8)
    B.box(0, -12.4, -37.4, 10, 4, 10, GOLD(), 2); [B.ball(k * 15, 0, -19.5, 3.4, GOLD()) for k in (-1, 1)]
def sole(m, w=38, y=0, z=2.6, h=5): B.box(6.4, y, z, w, 17, h, m, 2.4)
@st((-20, -4, 32, 26), 3., pitch=8)
def shoe(s=None):
    m = T('m', s, .45, coat=.25); sole(B.mat('#f6f3ec', .6)); B.blob([(-4, 0, 10, 8), (4, 0, 9.6, 8), (12, 0, 7, 7), (18.6, 0, 6, 6.2)], m, res=.9, stiff=2); o = B.cyl(-3.6, 0, 16, 7.4, 8, m, bevel=2); B.ring(-3.6, 0, 20, 6.6, 1.5, T('d', s)); B.ball(20.4, -1, 6.4, 5.4, T('l', s, .45, coat=.3), 1, 1.2, .9)
    for k in (0, 5): B.tube([(3 + k, -7.4, 13.6 - k * .7), (6 + k, -4, 17 - k * .8)], 1.1, WHITE())
@st((-22, -4, 34, 66), 2.4, pitch=8)
def boot(s=None):
    m = T('m', s, .2, coat=1., bump=0); B.box(6.8, 0, 3.6, 42, 18, 6.4, T('d', s, .5), 2.6); [B.box(-8 + i * 8, 0, 1, 3.4, 18.6, 2.4, B.mat('#3a2a22', .8), .6) for i in range(5)]; B.blob([(-3, 0, 14, 9.6), (6, 0, 12, 9), (15, 0, 10.4, 8.6), (20, 0, 9.4, 7.4)], m, res=1, stiff=2); B.lathe([(10.6, 10), (11, 24), (12, 40), (13, 54)], m, -1, 0, 0); B.lathe([(12.8, 0), (15, 1.4), (15.2, 8), (13, 9.6), (10, 9)], T('l', s, .3, coat=.8), -1, 0, 49)
@st((-20, -4, 32, 28), 3., pitch=8)
def sandal(s=None):
    m = T('m', s, .4, coat=.3); sole(B.mat('#e2b87c', .7, bump=.3, bump_size=30), 39); B.blob([(-4, 0, 9, 6.4), (5, 0, 8.4, 6), (13, 0, 7.4, 5.8), (19.6, 0, 6.6, 5)], T('skin', {'skin': '#f2c096'}, .55, bump=0), res=.9, stiff=2)
    B.tube([(8, -9, 5), (12, -7, 11.4), (15, 0, 14.4), (17, 6, 11)], 3., m); B.tube([(17, -9, 5), (17, -6.4, 10), (16.6, 0, 13.2)], 2.8, m); B.ring(-4, 0, 17, 7.4, 2.4, m); B.tube([(-10, -4, 5), (-11, -3, 11), (-10, -3, 17)], 2.4, m); B.ball(5, -4, 17, 2.6, GOLD()); B.star(15, -9.6, 11, 4.6, T('l', s, .4), depth=2, bevel=.7)
@st((-20, -4, 38, 24), 3., pitch=8)
def foot(s=None): m = tint('m', '#ffffff', rough=.8, bump=.15, bump_size=30); B.blob([(12, 0, 8, 8.4), (19, 0, 7, 8), (26, 0, 5.6, 6.6), (12, 0, 15, 7)], m, res=.9, stiff=2)
# ---- on the cards: with sleeves that are spread
CARD = 1.3
@st((-78, 130, 78, 256), CARD)
def c_tee(s=None): tee_body(s); [sleeve(k, (50, 212), 25, T('m', s), T('d', s)) for k in (-1, 1)]
@st((-78, 62, 78, 256), CARD)
def c_dress(s=None): dress_body(s); [sleeve(k, (38, 222), 28, T('m', s), T('trim', s)) for k in (-1, 1)]
@st((-90, 78, 90, 262), CARD)
def c_coat(s=None):
    coat_body(s)
    for k in (-1, 1): sleeve(k, (66, 200), 22, T('m', s, bump=.35, size=40)); B.rough(B.ball(k * 74, -1, 193, 11.4, FUR(), 1, 1, .8, rot=(0, k * .8, 0)), .8, .2, 4, 1)
@st((-92, 84, 92, 304), CARD)
def c_raincoat(s=None):
    rain_body(s, False); g = lambda z: T(z, s, rough=.24, coat=.9, bump=.05, size=4); [sleeve(k, (68, 199), 24, g('m'), g('d')) for k in (-1, 1)]
    B.lathe([(18, 0), (26, 10), (28, 24), (22, 40), (10, 49), (0, 50)], g('m'), 0, 4, 240).scale = (1, .6, 1); B.ball(0, -10, 258, 15.6, g('d'), 1, .45, 1.15); B.ring(0, -15, 259, 16.4, 2.6, g('l'), rot=(pi / 2, 0, 0), sx=1, sz=1).scale = (1, 1.14, 1)

# ---------------------------------------------------------------- the neck, the doll, the birds
@st((-22, 226, 22, 272), 2.4)
def neck(s=None): m = B.tint('skin', '#f2c096', rough=.55, soft=.12); B.cyl(0, 0, 252, 8.8, 30, m, bevel=2); o = B.ball(0, -8, 243, 13.6, m, 1, .72, .62)
BARE = [(8, 250), (14, 248), (27, 241), (32.5, 228), (32, 212), (28, 195), (27, 178), (29.5, 160), (29.5, 146), (24, 134), (12, 126), (.1, 124)]
@st((-38, 116, 38, 256), 2.)
def bare(s=None): skin_of(BARE, tint('bare', '#e0caa2', rough=.6, bump=.1, bump_size=30)); [line3(BARE, [(0, 246), (0, 200), (0, 130)], .5, B.mat('#a8895c', .8))]
@st((-38, 116, 38, 256), 2.)
def bare_bird(s=None):
    skin_of(BARE, tint('bare', '#9a6e42', rough=.9, bump=.3, bump_size=30)); patch(BARE, [(cos(a) * 21, 181 + sin(a) * 44) for a in [i * 2 * pi / 28 for i in range(28)]], tint('belly', '#f0d8a8', rough=.9, bump=.3, bump_size=30), out=.8)
    for j in range(4):
        for i in range(3 - j % 2): line3(BARE, [((i - 1 + (j % 2) * .5) * 12 - 4, 208 - j * 15), ((i - 1 + (j % 2) * .5) * 12, 204 - j * 15), ((i - 1 + (j % 2) * .5) * 12 + 4, 208 - j * 15)], .9, tint('bare', '#9a6e42', rough=.9, bump=.3, bump_size=30), out=1.8)
@st((-56, 240, 56, 340), 2.)
def head_doll(s=None):
    m = B.mat('#ecd9b6', .75, bump=.2, bump_size=34); B.ball(0, 0, 290, 38, m, .98, .95, 1.03); B.cyl(0, 0, 254, 8, 14, B.mat('#b98654', .5, coat=.3), bevel=2)
    for k in (-1, 1):
        o = B.tube([(k * 22, -31, 318), (k * 17.6, -36.4, 304), (k * 16.4, -37.4, 290), (k * 17.6, -36.4, 276), (k * 22, -31, 262)], .8, B.mat('#a8804a', .7))
        for i in range(7): z = 268 + i * 7.4; q = k * (16.6 + abs(z - 290) * .1); B.tube([(q - 3, -37.6 + abs(z - 290) * .12, z - 1), (q + 3, -37 + abs(z - 290) * .12, z + 1)], .6, B.mat('#a8804a', .7))
    B.ball(0, 0, 330, 5, B.mat('#b98654', .4, coat=.4), 1, 1, .7)
@st((-58, 232, 58, 356), 2.)
def head_owl(s=None):
    f = B.mat('#a0703e', .95, bump=.5, bump_size=26, second='#8a5c30'); B.blob([(0, 0, 288, 41), (-22, 0, 300, 24), (22, 0, 300, 24), (0, 0, 268, 34)], f, res=2.4, stiff=1.6)
    for k in (-1, 1):
        B.lathe([(12, 0), (10, 9), (5, 20), (.4, 29)], f, k * 27, 0, 312, rot=(0, k * .42, 0)); B.ball(k * 17, -29, 292, 21, B.mat('#fbe6b4', .9, bump=.4, bump_size=30), 1, .5, 1); B.ball(k * 16.6, -37, 292, 13.4, B.mat('#ffffff', .25, coat=.6), 1, .4, 1); B.tube([(k * 4, -38, 308), (k * 18, -38, 317), (k * 35, -28, 311)], [2.4, 3.4, 1.6], B.mat('#6e4a28', .9))
    o = B.lathe([(6.6, 0), (6, 5), (3, 12), (.4, 17)], B.mat('#f3a236', .35, coat=.5), 0, -40, 283, rot=(pi - .25, 0, 0)); B.blob([(-10, -27, 266, 11), (10, -27, 266, 11), (0, -28, 262, 12)], B.mat('#f3deb2', .95, bump=.4, bump_size=30), res=1.6)
@st((-50, 236, 50, 352), 2.)
def head_gull(s=None):
    w = B.mat('#f7f7f5', .85, bump=.15, bump_size=30); B.ball(0, 0, 290, 40, w, 1, .95, 1); [PE.lock([(x, -4, 328), (x * 1.4 + 2, -5, 338), (x * 2 + 7, -5, 343)], 3, .8, w) for x in (-5, 0, 5)]; [B.ball(k * 25, -31, 281, 6, B.mat('#f6b0a4', .9), 1.1, .3, .75) for k in (-1, 1)]
    y = B.mat('#f7b52e', .35, coat=.5); B.blob([(-8, -36, 283, 6.4), (8, -36, 283, 6.4), (0, -40, 281, 9), (0, -42, 272, 7), (0, -42, 264, 4.6)], y, res=1.2, stiff=1.8); B.ball(0, -48, 267, 2.8, B.mat('#e2542e', .5)); B.tube([(-12, -40, 282), (0, -48.6, 276.6), (12, -40, 282)], .8, B.mat('#a8641a', .6))
@st((-30, -4, 30, 66), 2.4)
def penguin(s=None):
    k_ = B.mat('#343a4e', .5, coat=.3); B.lathe([(8, 0), (17, 6), (19, 20), (16.6, 36), (14, 44), (13, 52), (7, 59), (0, 60)], k_, 0, 0, 2); B.ball(0, -8, 22, 14, B.mat('#fbfaf6', .8), 1, .8, 1.4); [B.ball(k * 5.6, -10, 48, 6, B.mat('#fbfaf6', .8), 1, .5, 1) for k in (-1, 1)]
    for k in (-1, 1): B.ball(k * 7.4, -8, 2.6, 6.6, B.mat('#f59a34', .4, coat=.4), 1, 1.2, .5); B.ball(k * 18.6, -1, 25, 5, k_, .7, 1.2, 2.8, rot=(0, k * -.28, 0)); B.ball(k * 5.4, -13.4, 48.4, 2.1, B.mat('#15121a', .1, coat=1)); B.ball(k * 5.4 - .7, -15, 49.4, .7, B.mat('#ffffff', .3, glow=.6))
    B.lathe([(3.8, 0), (2.4, 4), (.3, 8)], B.mat('#f59a34', .4, coat=.4), 0, -12, 43, rot=(pi / 2 + .25, 0, 0))
@st((-60, -24, 60, 24), 2.)
def gull(s=None):
    """The body of the seagull that flies to the left; its wings are pictures of their own."""
    w = B.mat('#f8f8f6', .85, bump=.12, bump_size=30); B.ball(4, 0, -4, 18, w, 1.85, .8, .86); B.ball(-28, 0, 8, 13.6, w); B.blob([(-20, 0, 4, 11), (-10, 0, 0, 13)], w, res=1.4); B.flat([(30, 2), (58, 7), (60, -3), (54, -9), (30, -10)], 5, w, bevel=2)
    B.lathe([(4.6, 0), (4, 8), (2, 15), (.4, 20)], B.mat('#f7b52e', .35, coat=.5), -39, -2, 5.6, rot=(0, -pi / 2 - .06, 0)); B.ball(-32.4, -11.4, 11, 2.7, B.mat('#1c1620', .1, coat=1)); B.ball(-33.2, -13.4, 12, .9, B.mat('#ffffff', .3, glow=.6))
@st((-16, -10, 62, 64), 2.)
def gull_wing(s=None):
    g = B.mat('#dce3ee', .8, bump=.12, bump_size=30); B.flat([(-10, 0), (-8, 16), (2, 32), (16, 46), (32, 57), (29, 40), (24, 24), (17, 2), (6, -6)], 5, g, bevel=2.2); B.flat([(14, 44), (33, 59), (31, 46), (28, 36), (20, 36)], 6, B.mat('#475062', .7), bevel=2); [B.tube([(4 + i * 4, -3.4, 4 + i * 3), (14 + i * 4.4, -3.4, 24 + i * 5)], .8, B.mat('#b9c4d4', .8)) for i in range(3)]
@st((-54, -4, 54, 72), 2.)
def gull_stand(s=None):
    w, o = B.mat('#f8f8f6', .85, bump=.12, bump_size=30), B.mat('#f59a34', .45, coat=.3)
    for k in (-5, 7): B.tube([(k, 0, 17), (k, 0, 2)], 1.6, o); B.ball(k - 2.4, -1, 1.4, 5.4, o, 1.2, .8, .3)
    B.ball(5, 0, 30, 17, w, 1.7, .9, .98); B.blob([(-12, 0, 40, 12), (-17, 0, 46, 11)], w, res=1.4); B.ball(-18, 0, 53, 13.6, w); B.flat([(20, 31), (46, 25), (40, 18), (22, 20)], 7, B.mat('#475062', .7), bevel=2.4); B.ball(12, -9, 30, 15, B.mat('#dce3ee', .8, bump=.12, bump_size=30), 1.6, .5, .74, rot=(0, .28, 0))
    B.lathe([(4.6, 0), (4, 8), (2, 15), (.4, 20)], B.mat('#f7b52e', .35, coat=.5), -29, -2, 50, rot=(0, -pi / 2 - .06, 0)); B.ball(-22.4, -11.4, 56, 2.7, B.mat('#1c1620', .1, coat=1)); B.ball(-23.2, -13.4, 57, .9, B.mat('#ffffff', .3, glow=.6))
@st((-26, -28, 26, 28), 3.)
def purse(s=None):
    m = B.mat('#cf5a82', .5, coat=.3); B.blob([(-10, 0, -9, 13), (10, 0, -9, 13), (0, 0, -10, 15), (0, 0, 2, 11)], m, res=1.2, stiff=2); B.tube([(-15, -2, 11), (0, -6, 12.6), (15, -2, 11)], 3.4, GOLD()); [B.ball(k * 4, -4, 18.6, 4.2, GOLD()) for k in (-1, 1)]; B.star(0, -14.6, -8, 6, B.mat('#ffd9e6', .5), depth=3, bevel=1)
@st((-200, -48, 230, 66), 1.7, pitch=16)
def boat(s=None):
    """The front of the boat that rocks on the waves: the child stands in it (feet at 0, 0 = the deck, 54 over the old middle)."""
    w = [B.mat(c, .55, coat=.3, bump=.25, bump_size=4, second=B.darker(c, .1)) for c in ('#cf8f4e', '#c08040', '#d99c5c')]
    for i, (z, r) in enumerate(((34, 214), (18, 210), (2, 200), (-14, 184), (-30, 160))): B.flat([(-260, z - 8), (-260, z + 8), (r - 10, z + 8), (r + 4, z + 4), (r - 8, z - 8)], 10, w[i % 3], y=-34, bevel=1.6)
    B.box(-20, -4, 38, 440, 56, 6, B.mat('#e0ab6c', .6, bump=.2, bump_size=4), 2); B.tube([(-260, -38, 46), (100, -38, 46), (196, -36, 47), (222, -30, 50)], 6, B.mat('#f4ecd8', .5, coat=.4)); B.box(-30, -40.5, -4, 480, 3, 7, B.mat('#d8483a', .5, coat=.3), 1)
    for x in (-150, 60): B.ring(x, -44, 14, 15, 5, B.mat('#f6f2ea', .5, coat=.3), rot=(pi / 2, 0, 0)); [B.box(x + cos(a) * 15, -45, 14 + sin(a) * 15, 7, 11, 11, B.mat('#e2463a', .5), 2, rot=(0, -a, 0)) for a in (0, pi / 2, pi, 3 * pi / 2)]

# things of the places; (0, 0) is the ground under their middle
@st((-196, -8, 196, 244), 1.7, pitch=8)
def museum(s=None):
    w, m, d = B.mat('#dcd3e6', .6, coat=.15, bump=.15, bump_size=8), B.mat('#c6bad4', .7, bump=.15, bump_size=8), B.mat('#b3a2c8', .8)
    for i, (W, D) in enumerate(((380, 96), (364, 84), (348, 72))): B.box(0, -D / 2 + 30, 5 + i * 10, W, D, 11, (m, w, m)[i], 2)
    B.box(0, 22, 98, 316, 30, 140, d, 2)
    for x in (-128, -78, 78, 128):
        B.cyl(x, -10, 96, 12, 116, w, r2=10.6, bevel=.8); [B.tube([(x + sin(a) * 11.8, -10 - cos(a) * 11.8, 42), (x + sin(a) * 10.6, -10 - cos(a) * 10.6, 150)], 1, m) for a in (-.9, -.45, 0, .45, .9)]
        B.box(x, -10, 34, 31, 30, 8, w, 2); B.ring(x, -10, 41, 11.6, 3, w); B.box(x, -10, 157, 33, 30, 8, w, 2); B.ring(x, -10, 151, 11, 2.6, w)
    B.flat([(-30, 0), (30, 0), (30, 62), (24, 78), (13, 88), (0, 91), (-13, 88), (-24, 78), (-30, 62)], 8, w, y=4, z=30, bevel=2); B.flat([(-24, 0), (24, 0), (24, 60), (18, 73), (9, 81), (0, 83), (-9, 81), (-18, 73), (-24, 60)], 6, B.mat('#8a5fa4', .5, coat=.3), y=-.5, z=30, bevel=1); B.box(0, -4, 66, 1.6, 2, 72, B.mat('#5f3f78', .6), .4); [B.ball(q * 6, -6, 64, 2.6, GOLD()) for q in (-1, 1)]
    for x in (-103, 103): B.box(x, 5, 104, 24, 6, 50, w, 2); B.box(x, 3, 104, 17, 6, 43, B.mat('#8fc4e0', .15, coat=1), 1); B.box(x, 0, 104, 1.8, 3, 43, w, .5); B.box(x, 0, 108, 17, 3, 1.8, w, .5)
    B.box(0, 0, 167, 340, 62, 13, w, 2.4); B.flat([(-172, 0), (172, 0), (0, 60)], 56, w, y=0, z=174, bevel=2.4); B.flat([(-138, 6), (138, 6), (0, 49)], 3, m, y=-28, z=174, bevel=1); B.star(0, -32, 194, 13, GOLD(), depth=6, bevel=1.6)
    [B.box(sx * 88, 0, 206, 190, 64, 6, m, 2, rot=(0, sx * .335, 0)) for sx in (-1, 1)]
    for x in (-46, 46): B.lathe([(0, 0), (9, 0), (12, 12), (11, 14), (0, 14)], B.mat('#e8835a', .6), x, -26, 30); B.ball(x, -26, 52, 14, B.mat('#5fae5a', .9, bump=.6, bump_size=12))
@st((-112, -14, 112, 160), 1.7, pitch=10)
def tent(s=None):
    a, b, dk = B.mat('#f2953f', .8, bump=.2, bump_size=20), B.mat('#ffd98a', .8, bump=.2, bump_size=20), B.mat('#6a3a24', .9); n = 9
    prof = lambda t: (-94 * (1 - t) - 5 * sin(t * pi), 4 + 124 * t)
    for k in (-1, 1): B.flat([(k * -prof(i / n)[0], prof(i / n)[1]) for i in range(n + 1)] + [(k * -prof(i / n)[0] - k * 5, prof(i / n)[1] - 2) for i in range(n, -1, -1)][:], 96, a, y=14, bevel=1.4)
    B.flat([(-88, 4), (88, 4), (0, 124)], 2, dk, y=30, bevel=.5)
    for k in (-1, 1):
        B.flat([(k * 90, 4), (k * 22, 4), (k * 24, 34), (k * 14, 70), (0, 124)], 4, a, y=-34, bevel=1.6); B.tube([(k * 22, -38, 5), (k * 26, -40, 34), (k * 15, -39, 70), (0, -37, 122)], 4.4, b); B.tube([(k * 93, -36, 5), (k * 51, -37, 64), (0, -36, 128)], 3.4, b); B.star(k * 50, -37.4, 28, 9, b, depth=2.4, bevel=.6)
        B.tube([(k * 74, -36, 34), (k * 106, -44, 1)], 1, B.mat('#f6ead2', .8)); B.cyl(k * 106, -44, 4, 2, 12, B.mat('#8a5a34', .7), bevel=.5, rot=(0, k * -.4, 0))
    B.box(0, -30, 3, 74, 40, 6, B.mat('#5f9fd4', .9, bump=.3, bump_size=20), 3); B.cyl(0, -34, 140, 1.8, 32, B.mat('#8a5a34', .7), bevel=.5); B.flat([(1, 0), (24, 8), (1, 17)], 2.4, B.mat('#ffd24a', .6), y=-34, z=138, bevel=.8)
@st((-40, -12, 40, 58), 2.4, pitch=14)
def campfire(s=None):
    w = B.mat('#a4683a', .8, bump=.4, bump_size=12); e = B.mat('#e8b878', .8)
    for a, l in ((.42, 0), (-.42, 4), (1.4, 2)): B.cyl(0, l, 6 + l * .6, 5.4, 58, w, rot=(0, pi / 2 - .1, a), bevel=1.4)
    for i in range(9): a = i * 2 * pi / 9; B.rough(B.ball(cos(a) * 31, sin(a) * 22, 3, 7, B.mat(('#a9adb8', '#9298a6')[i % 2], .9), 1, .9, .8), 1.6, .1, i, 2)
    f = lambda x, y, z, h, r, c, g: B.lathe([(0, 0), (r * .8, h * .12), (r, h * .3), (r * .7, h * .56), (r * .28, h * .82), (0, h)], B.mat(c, .5, glow=g), x, y, z)
    f(0, 0, 8, 44, 15, '#ff7a24', .55); f(-11, -3, 7, 27, 9, '#ff8c2e', .55); f(11, -3, 7, 31, 9, '#ff8c2e', .55); f(1, -12, 7, 27, 9, '#ffc93a', .8); f(1, -18, 7, 15, 5.4, '#fff0a8', 1.)
@st((-62, -8, 50, 156), 2., pitch=8)
def camera(s=None):
    k, g, w = B.mat('#454054', .4, coat=.4), B.mat('#6d6780', .4, coat=.3), B.mat('#a8683c', .6)
    for a, b in ((-30, -14), (30, -14), (4, 22)): B.tube([(a * .2, b * .2, 76), (a, b, 2)], 3, w); B.ball(a, b, 2, 4, k)
    B.cyl(0, 0, 78, 10, 8, g, bevel=2); B.box(0, 0, 100, 70, 34, 40, k, 7); B.box(6, -17.6, 98, 40, 3, 22, g, 2); B.star(6, -20, 98, 7, GOLD(), depth=2, bevel=.6)
    B.cyl(-42, 0, 101, 9, 16, g, rot=(0, pi / 2, 0), bevel=2); B.cyl(-52, 0, 101, 15, 8, k, r2=11, rot=(0, pi / 2, 0), bevel=1.6)
    for x, r in ((-15, 17), (19, 17)):
        B.cyl(x, 0, 132 - (17 - r), r, 13, g, rot=(pi / 2, 0, 0), bevel=2.4); B.cyl(x, -5.4, 132, 5, 5, GOLD(), rot=(pi / 2, 0, 0), bevel=1); [B.cyl(x + cos(a) * 10.4, -5.4, 132 + sin(a) * 10.4, 3.4, 4, k, rot=(pi / 2, 0, 0), bevel=.6) for a in (.3, 1.56, 2.8, 4.1, 5.35)]
    B.ball(29, -17, 113, 3, B.mat('#ff4a3a', .3, glow=1.))

@st((-92, -14, 92, 186), 1.8, pitch=10)
def parasol(s=None):
    """A big umbrella that stands in the sand; (0, 0) is where its pole goes in."""
    r, w = B.mat('#ee5a48', .75, bump=.15, bump_size=30), B.mat('#fff4e2', .75, bump=.15, bump_size=30); pole = B.mat('#f3e2c0', .5, coat=.3)
    def top():
        n, seg, R, H = 8, 6, 78, 40
        for k in range(n):
            vs, fs = [], []
            for j in range(9):
                t = j / 8; q = R * sin(t * 1.36) / sin(1.36)
                for i in range(seg + 1): u = i / seg; a = 2 * pi * (k + u) / n + .2; g = 1 - .07 * t * t * sin(u * pi); vs.append((cos(a) * q * g, sin(a) * q * g, H * (cos(t * 1.36) - cos(1.36)) / (1 - cos(1.36)) - 3 * t ** 3 * sin(u * pi) * 0))
            for j in range(8):
                for i in range(seg): z = j * (seg + 1) + i; fs.append((z, z + seg + 1, z + seg + 2, z + 1))
            me = bpy.data.meshes.new('par'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, r if k % 2 else w); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = 1.6; m.offset = -1
            for i in range(3): a = 2 * pi * (k + (i + .5) / 3) / n + .2; B.ball(cos(a) * R * .965, sin(a) * R * .965, -3, 10, r if k % 2 else w, 1, .3, .8, rot=(0, 0, a + pi / 2))
        B.cyl(0, 0, -60, 2.6, 204, pole, bevel=.8); B.ball(0, 0, H + 4, 5, B.mat('#f6c23c', .35, coat=.6)); B.cyl(0, 0, -40, 4, 9, B.mat('#c8d0da', .3, metal=.5), bevel=1)
    B.group(top, 14, 0, 126, 1, (.16, .1, 0)); B.ball(-2, 0, 0, 1, B.mat('#e9cc8e', .95, bump=.5, bump_size=20), 17, 13, 7)
@st((-90, -40, 90, 44), 1.8, pitch=24)
def towel(s=None):
    """A towel on the sand, a book and a pair of flip-flops on it."""
    for i in range(9): B.box(-64 + i * 16, 0, 2.2 + (.5 if i % 2 else 0), 16.4, 66, 3.6, B.mat('#59b8d0' if i % 2 else '#fff6e6', .95, bump=.6, bump_size=34), 1.4)
    for x in (-73.4, 73.4): [B.tube([(x, -30 + i * 7.5, 2.4), (x + (5 if x > 0 else -5), -30 + i * 7.5, 1.4)], 1.3, B.mat('#fff6e6', .9)) for i in range(9)]
    B.box(34, 6, 6, 24, 17, 5, B.mat('#e8583e', .5, coat=.3), 1.2, rot=(0, 0, .3)); B.box(34, 6, 8.8, 17, 10, .8, B.mat('#ffe08a', .6), .3, rot=(0, 0, .3))
    for k in (0, 1): x, y = -44 + k * 15, -4 + k * 5; B.ball(x, y, 6, 6.4, B.mat('#ffb83c', .6), 1, 1.8, .3, rot=(0, 0, .2)); B.tube([(x - 5, y - 1, 6), (x, y + 6, 11), (x + 5, y - 1, 6)], 1.3, B.mat('#e8503e', .5, coat=.4))
@st((-16, -14, 16, 18), 3., pitch=40)
def starfish(s=None):
    m = B.mat('#f29a58', .8, bump=.7, bump_size=30, second='#e8804a'); B.ball(0, 0, 2.4, 5, m, 1, 1, .7)
    for i in range(5):
        a = pi / 2 + i * 2 * pi / 5 + .15; B.tube([(0, 0, 2.6), (cos(a) * 6, sin(a) * 6, 3), (cos(a) * 12.4, sin(a) * 12.4, 1.8)], [4.4, 3.4, 1.7], m); [B.ball(cos(a) * r, sin(a) * r, 5.8 - r * .22, .8, B.mat('#ffd9a8', .7)) for r in (3, 6, 9)]
@st((-136, -48, 136, 56), 1.7, pitch=24)
def blanket(s=None):
    """The checked blanket of the picnic, lying on the grass; its middle is (0, 0)."""
    n, w = 9, 27
    for i in range(n):
        for j in range(5):
            x, y = (i - 4) * w, (j - 2) * w; q = (i % 2) + (j % 2); B.box(x, y, 2 + .7 * sin(i * 1.9 + j * 2.3), w + .4, w + .4, 4, B.mat(('#fff6ea', '#f2897c', '#dd4a40')[q], .95, bump=.5, bump_size=30), 1.2, rot=(.03 * sin(i * 2 + j), .03 * cos(i + j * 2), 0))
@st((-34, -4, 34, 112), 2., pitch=8)
def easel(s=None):
    w = B.mat('#b9793f', .6, coat=.2, bump=.2, bump_size=8); [B.tube([(k * 4, -2, 108), (k * 27, -8, 0)], 2.8, w) for k in (-1, 1)]; B.tube([(0, 6, 100), (0, 26, 6)], 2.6, w); B.box(0, -9, 32, 62, 8, 5, w, 1.6); B.box(0, -10, 68, 54, 4, 66, B.mat('#fffaf0', .8), 1.4)
    B.ball(0, -12, 72, 15, B.mat('#fbe3c0', .9), .86, .06, 1); B.lathe([(12, 0), (14, 10), (11, 20), (0, 24)], B.mat('#8a5a30', .8), 0, -11.6, 72).scale = (1, .05, 1); [B.tube([(k * 13, -12.8, 76), (k * 14.4, -12.8, 62), (k * 12, -12.8, 48)], 2.6, B.mat('#8a5a30', .8)) for k in (-1, 1)]; [B.ball(k * 4.6, -13.4, 71, 1.4, B.mat('#33201a', .5), 1, .3, 1) for k in (-1, 1)]; B.tube([(-3.6, -13.4, 65), (0, -13.4, 63), (3.6, -13.4, 65)], .8, B.mat('#a8402e', .5))
    for x, c in ((-20, '#e8443a'), (-10, '#f6c62e'), (0, '#3f8ae0'), (10, '#4fb45a')): B.cyl(x, -13, 37, 3, 6, B.mat(c, .5, coat=.4), bevel=.8)

def building(name, scale):
    """A house of places.py without its island: it stands on the grass or the road of a scene; its middle on the ground is (0, 0)."""
    import places as PL; PL.TOP = 0; PL.land = lambda *a, **k: None; old = B.mat; B.mat = lambda c, rough=.5, **k: old(c, max(rough, .62), **{**k, 'coat': min(k.get('coat', 0), .08)})
    try: B.group(PL.MAIN[name][0], 0, 0, 0, scale)
    finally: B.mat = old
    z = scale * (70 if name == 'school' else 67); B.flat([(2, 10), (2, -12), (38, 0)], 3, B.mat('#f4b62e' if name == 'school' else '#ee4a3e', .7), y=0 if name == 'castle' else -scale * 14, x=0, z=z + (0 if name == 'castle' else -6), bevel=1)
@st((-150, -44, 150, 220), 1.7, pitch=12)
def school(s=None): building('school', 2.6)
@st((-150, -50, 150, 230), 1.7, pitch=12)
def castle(s=None): building('castle', 2.6)

# ================================================================ the salon (head units)
hair = lambda: tint('hair', '#8a5a30', rough=.38, coat=.22)
hold = PE.hidden
H = (-30, -30, 30, 34)
@sa(H)
def cap_part():
    hold(); PE.cap(PE.crown(lambda x: 15.4 - .034 * (x - 1) ** 2 - .16 * abs(x - 1), side=-3), hair(), pole=(.05, -.5, .85), n=20, groove=.5, smooth=3, R=21)
@sa(H)
def cap_wet():
    hold(); PE.cap(PE.crown(lambda x: 14.4 - .034 * (x - 1) ** 2 - .16 * abs(x - 1), side=-3), hair(), pole=(.05, -.5, .85), n=26, groove=.6, smooth=2, R=19.8)
@sa(H)
def cap_short():
    hold(); PE.cap(PE.crown(lambda x: 7.2 + 1.8 * sin(x * .3 + 1.6) + .012 * x * x, side=-7), hair(), pole=(.35, .1, 1), n=19, groove=.6, R=21.2)
    for x, z, dx in ((-13, 11, 6), (-6, 12, 7), (2, 12.4, 7), (9, 12, 6)): PE.lock([(x, -14, z + 5), (x + dx * .6, -18, z), (x + dx, -18, z - 5)], 3.6, .7, hair())
@sa(H)
def cap_pony():
    hold(); PE.cap(PE.crown(lambda x: 13.4 - .022 * x * x, side=-2), hair(), pole=(.75, .1, .75), n=24, groove=.55, R=20.8); t = tint('tie', '#ff7aa6', rough=.5)
    B.ring(15.6, -4, 17, 4.4, 2, t, rot=(0, .85, 0)); [B.ball(14.4 + k * 2.4, -9, 18 + k * -2.6, 4, t, .8, .5, 1.1, rot=(0, .8 + k * .9, 0)) for k in (-1, 1)]
@sa((-32, -30, 32, 36))
def cap_curly():
    hold(); hd = hair(); B.blob([(-16, -8, 10, 6), (-9, -13, 13.4, 6), (0, -14, 15, 6.4), (9, -13, 13.4, 6), (16, -8, 10, 6), (-13, -4, 17, 7), (-4.5, -7, 20.4, 7), (4.5, -7, 20.8, 7), (13, -4, 17, 7)], hd, res=1., stiff=2.6)
    for i, (x, y, z, r) in enumerate(((-17, -9, 11.4, 5.8), (-9.4, -13.6, 15, 6.2), (0, -15, 17, 6.6), (9.4, -13.6, 15, 6.2), (17, -9, 11.4, 5.8))): curl(x, y, z, r, 1 if i % 2 else -1)
END = {1: 17, 2: 29, 3: 47}
def strands(L, wet=False, wavy=False):
    """The straight or wavy hair that falls in front of the shoulders, left and right."""
    low = -END[L] - 1; n = 4
    for k in (-1, 1):
        for i in range(n):      # every second strand lies a little in front, the ends are not equally long and turn in a little
            f = i / (n - 1); odd = i % 2; a = 15.6 + f * (6.4 if wet else 9.2); y = -10 - 2.6 * sin(f * pi) - odd * 1.2 + f * 3; end = low + abs(f - .45) * (3 if wet else 4.2) + odd * (4.4 if wet else 2.2); top = 14.5 - f * 5; pts = []
            for j in range(9):
                t = j / 8; g = min(1, t * 2.6); g = g * g * (3 - 2 * g); x = (14.2 + f * 4.6) * (1 - g) + a * g + (sin(t * (3 + 3.4 * L) + .4) * 2.2 * min(1, t * 3) if wavy else 0) + (0 if wet or wavy else 1.3 * sin(t * pi) * f - 1.5 * max(0, t - .7) / .3 * f)
                pts.append((k * x, y, top + (end - top) * t))
            r = 1.5 if wet else 2.35 + .25 * odd; B.tube(pts, [r * .7, r * .95] + [r] * 5 + [r * .82, r * (.15 if wet else .3)], hair())
def full(L, wet=False, wavy=False):
    """Straight or wavy hair in one piece: every strand grows from the parting, goes round the head and falls in front of the shoulders."""
    import random; rnd = random.Random(7 + L + 10 * wet + 20 * wavy); hold(); hd = hair(); low = -END[L] - 1; n = 9 if not wet else 7; R = 20.4 if wet else 21.2
    PE.cap(PE.crown(lambda x: 16.4 - .036 * (x - 1) ** 2 - .12 * abs(x - 1), side=0), hd, pole=(.05, -.5, .85), n=26, groove=.2, smooth=3, R=R - .7)
    for k in (-1, 1):
        for i in range(n):
            f = i / (n - 1); w = .74 - 1.15 * f; A = Vector((.9 + k * .5, -R * sin(w), R * cos(w))); T_ = Vector((k * (17.8 + 2.4 * f), -10.6 + 11 * f, 1.5 - f * 2)); up = Vector((k * 10.6, (A.y + T_.y) / 2 - 1.2, 14.6 + 3.4 * f)); pts = []
            for t in (0, .25, .5, .75, 1): p = A * (1 - t) ** 2 + up * 2 * t * (1 - t) + T_ * t * t; p *= max(1, (R + .2 + (i % 2) * .5) / math.sqrt(p.x ** 2 + (p.y / .94) ** 2 + p.z ** 2)); pts.append(tuple(p))
            q = f if i % 2 else f * .92; a = 15.9 + q * (5.6 if wet else 8.2); end = low + abs(f - .4) * 3.4 + rnd.random() * (3.4 if wet else 2.); x0, y0, z0 = pts[-1]
            for j in range(1, 9):
                t = j / 8; g = min(1, t * 1.7); g = g * g * (3 - 2 * g); x = abs(x0) * (1 - g) + a * g + (sin(t * (4 + 3.4 * L) + .5 + f * .8) * (2 + .7 * f) * min(1, t * 3) if wavy else 0 if wet else 1.2 * sin(t * pi) * f - 1.7 * max(0, t - .68) / .32 * (.3 + f)); pts.append((k * x, y0 - 1.6 * sin(t * pi) - (i % 2) * 1.1, z0 + (end - z0) * t))
            r = 1.5 if wet else 2.05; B.tube(pts, [r * .4, r * .8, r, r * 1.04, r * 1.06] + [r * 1.06] * 5 + [r, r * .8, r * .16], hd)
@sa((-20, -10, 16, 22), 4.2)
def fringe():
    """The hair that falls over the eyes when the work is not good."""
    hold(); hd = hair()
    for i, (a, b, z) in enumerate(((-13.4, -13, -1.6), (-10.6, -9.6, -4.4), (-7.8, -7.6, -6.2), (-5, -3.4, -3.6), (-2.2, -1.8, -7), (.6, 2, -5.2), (3.4, 4, -7.4), (6.2, 7.6, -3.8), (9, 9.4, -5.6), (11.6, 13, -2))): B.tube([(a * .8, -13, 17.6), (a - .6 + (i % 2) * .5, -17.6, 11), ((a + b) / 2 - 1.2, -19.6 - (i % 2) * 1.3, 4), (b, -19.8 - (i % 2) * 1.3, z)], [1.4, 2.2, 2.1, .3], hd)
FL = (-42, -58, 42, 26)
for _l in (2, 3): SALON['sa_full_plain%d' % _l] = ((lambda q: lambda: full(q))(_l), FL, 4.2, {}); SALON['sa_full_wet%d' % _l] = ((lambda q: lambda: full(q, True))(_l), FL, 4.2, {})
for _l in (1, 2, 3): SALON['sa_full_wavy%d' % _l] = ((lambda q: lambda: full(q, wavy=True))(_l), FL, 4.2, {})
ROWS = [(21, 8, 5.6), (23.8, -1, 6.2), (23.2, -11, 6.4), (24.2, -21, 6.2), (23.6, -31, 6.2), (21.6, -40.4, 5.6)]; ROWN = {1: 3, 2: 4, 3: 6}
def curl(x, y, z, r, k=1):
    """One big curl: a ball of hair with a snail line on it."""
    hd = hair(); B.ball(x, y, z, r * .92, hd, 1, .9, 1); pts = []
    for i in range(27): a = k * (i / 26 * 2 * pi * 1.7 + .6); q = r * (.98 - .78 * i / 26); pts.append((x + cos(a) * q, y - math.sqrt(max(.2, r * r * .86 - q * q * .8)) * .92, z + sin(a) * q))
    B.tube(pts, [r * .2] * 26 + [r * .12], hd)
def curls(L):
    for k in (-1, 1):
        for i, (x, z, r) in enumerate(ROWS[:ROWN[L]]): curl(k * x, -11, z, r, k if i % 2 else -k)
def curls_back(L):
    low = -END[L]; hd = hair(); B.blob([(-15, 3, 17, 9), (15, 3, 17, 9), (0, 3, 22, 10), (-21, 3, 5, 8), (21, 3, 5, 8), (0, 6, 0, 16)] + ([(-12, 6, -12, 13), (12, 6, -12, 13)] if L > 1 else []) + ([(-13, 6, -28, 13), (13, 6, -28, 13), (0, 6, -30, 13)] if L > 2 else []), hd, res=1.2, stiff=2.4)
    for i in range(6): x = -20 + i * 8; B.ball(x, 2, low + 5 + (i % 2) * 2, 7, hd)
    for k in (-1, 1):
        for i, (x, z, r) in enumerate(ROWS[:ROWN[L]]): B.ball(k * (x + 3), 2, z - 2, r + 1, hd)
for _l in (1, 2, 3): SALON['sa_locks_curly%d' % _l] = ((lambda q: lambda: curls(q))(_l), FL, 4.2, {}); SALON['sa_back_curly%d' % _l] = ((lambda q: lambda: curls_back(q))(_l), (-42, -58, 42, 38), 3.6, {})
def back(L, wavy=False, wet=False):
    low = -END[L] + 3; w = 19 if wet else 23
    for i in range(11):
        x = -w + i * w / 5; q = abs(x) / w; pts = []
        for j in range(8): t = j / 7; z = 13 - 3 * q + (low - 13 + q * 5 + (i % 2) * 1.4) * t; pts.append((x * (.5 + .56 * min(1, t * (3.4 if L > 1 else 2)) ** .6) + (sin(t * (3 + 3.2 * L) + i) * 1.6 * min(1, t * 2) if wavy else 0), 6 - 3 * q, z))
        B.tube(pts, [2.4, 5] + [5.4] * 4 + [4.6, 2.4], hair())
for _l in (1, 2, 3): SALON['sa_back_wavy%d' % _l] = ((lambda q: lambda: back(q, True))(_l), (-36, -56, 36, 22), 3.4, {})
for _l in (2, 3): SALON['sa_back_plain%d' % _l] = ((lambda q: lambda: back(q))(_l), (-36, -56, 36, 22), 3.4, {})
@sa((-34, -30, 34, 24), 3.4)
def back_plain1():
    for i in range(9): x = -21 + i * 5.25; q = abs(x) / 21; PE.lock([(x * .74, 6, 9), (x * 1.1, 5 - 3 * q, -5), (x * .94, 3 - 3 * q, -17 + q * 1.5)], 5.6, 3.6, hair())
@sa((-34, -30, 34, 24), 3.4)
def back_braids():
    for i in range(9): x = -19 + i * 4.75; q = abs(x) / 19; PE.lock([(x * .76, 6, 9), (x * 1.04, 5 - 3 * q, -4), (x * .96, 3 - 3 * q, -13 + q * 1.5)], 5.2, 3.6, hair())
@sa((-14, -72, 48, 16), 4.2)
def back_pony():
    """The tail alone; (0, 0) is the tie."""
    for i, (d, w, e) in enumerate(((0, 0, 0), (4, 3, -2), (-4, -3, 3), (2, 5, 4), (-2, -5, -4))): B.tube([(-2, w * .4, 0), (10 + d * .4, w * .5, 5 + d * .4), (22 + d * .7, w, -4 + d * .3), (26 + d * .6, w * .8, -24), (22 + d * .3, w * .5, -44 + e), (16 + d * .1, w * .2, -56 + abs(e))], [3.6, 5, 6, 5.6, 4.4, 1.2], hair())
def braid(n):
    t = tint('tie', '#ff7aa6', rough=.5); hd = hair()
    for i in range(n):
        x, z = 20.5 + i * .7, -8 - i * 6; r = 5.6 - i * .22
        for q in (-1, 1): B.ball(x + q * 2.5, -8 - (q > 0) * 1.6, z - (q > 0) * 1.4, r, hd, 1, .8, .74, rot=(0, q * .62, 0))
    x, z = 20.5 + n * .7, -7 - n * 6; PE.lock([(x, -8, z), (x + .4, -8, z - 10)], 3.6, 1.2, hd); [B.ball(x + q * 4.6, -10, z + .6, 4.4, t, 1, .5, .78, rot=(0, q * .5, 0)) for q in (-1, 1)]; B.ball(x, -11.6, z + .4, 2.4, t)
@sa((8, -62, 40, 6))
def braid3(): braid(3)
@sa((8, -62, 40, 6))
def braid6(): braid(6)
# ---- the bust
BUST = [(6, -19.6), (9, -21), (15, -23.4), (21.4, -27.6), (23.8, -34), (22.4, -46), (20.6, -60), (21.6, -86), (18, -88)]
TB = (-38, -90, 38, -8)
def bust(cloth, arms=True, w=6., arm=None):
    m = cloth or tint('top', '#4a7ac0', rough=.7, bump=.12, bump_size=60); skin_of(BUST, m, sy=.62); a = arm or m
    if arms:
        for k in (-1, 1): B.tube([(k * 17, 0, -31), (k * 24.6, -1, -44), (k * 27, -5, -58), (k * 22, -10, -74), (k * 18, -12, -84)], [w * .92, w * 1.06, w, w * .95, w * .9], a)
def neck_(z=-24):
    s = B.tint('skin', '#f2c096', rough=.55, soft=.12); B.cyl(0, 0, -16, 6.4, 16, s, bevel=1); B.ball(0, -5.4, -21.6, 8.2, s, 1, .8, .74)
def round_(m, r=8.4, t=1.5): o = B.ring(0, -2.4, -22, r, t, m, rot=(.5, 0, 0)); o.scale = (1.04, .84, 1); return o
def bf(x, z, out=.5): return front(BUST, x, z, .62, out)
TOP_ = lambda: tint('top', '#4a7ac0', rough=.7, bump=.12, bump_size=60)
@sa(TB, 3.8)
def torso_plain(): bust(None); neck_(); round_(TOP_())
@sa(TB, 3.8)
def torso_stripes():
    bust(None); neck_(); round_(TOP_()); w = B.mat('#fff4e2', .7)
    for i in range(6): belt(BUST, -33 - i * 9, 4, w, .5, .62)
    for k in (-1, 1):
        for x, z, a in ((22.4, -40, .5), (26, -50, .2), (26, -61, -.35), (22, -72, -.6)): B.cyl(k * x, -1 if z > -45 else -5 if z > -66 else -9.4, z, 6.7, 3.6, w, rot=(.25, k * -a, 0), bevel=.6)
@sa(TB, 3.8)
def torso_dots():
    bust(None); neck_(); w = B.mat('#fff8e4', .6); round_(w)
    for x, z in ((-11, -31), (2, -33), (13, -32), (-4, -41), (8, -42), (-15, -43), (16, -44), (-9, -51), (3, -51), (13, -54), (-15, -58), (-3, -61), (8, -63), (-11, -68), (2, -71), (14, -70)): B.ball(x, bf(x, z, .1), z, 1.9, w, 1, .4, 1)
    for k in (-1, 1):
        for x, y, z in ((24, -7, -40), (29, -8, -50), (24, -12, -58), (27, -14, -68), (20, -17, -75)): B.ball(k * x, y, z, 1.8, w, 1, .5, 1)
@sa(TB, 3.8)
def torso_collar():
    bust(None); neck_(); w = B.mat('#fbf7ec', .7)
    for k in (-1, 1): B.flat([(k * .6, -26), (k * 6.6, -19), (k * 14.6, -24), (k * 8.6, -33)][::k], 2.4, w, y=-13.4, bevel=.9, rot=(-.22, 0, 0))
    for z in (-38, -49, -60, -71): B.ball(0, bf(0, z), z, 1.7, w, 1, .5, 1)
@sa((-18, -40, 18, -10), 4.2)
def pearls():
    for i in range(-4, 5): a = i * .36; B.ball(sin(a) * 9.2, -9 - cos(a) * 4.6, -30.4 + (1 - cos(a)) * 11, 1.75, B.mat('#fffaf0', .12, coat=1))
# ---- the costumes of the theatre
def cloth(c, **k): return B.mat(c, .7, bump=.12, bump_size=60, **k)
STAR = lambda x, y, z, r: B.star(x, y, z, r, B.mat('#ffd84a', .4, coat=.4), depth=2.6, bevel=.9)
@sa(TB, 3.8)
def torso_cape():
    m = cloth('#8f6cc6'); p = [(6, -19), (14, -22), (26, -31), (31, -44), (33.6, -66), (34.6, -88)]; skin_of(p, m, 15, .035, sy=.6); neck_(); STAR(0, front(p, 0, -52, .6, 1), -52, 8); w = B.mat('#fdf2f8', .7); round_(w, 9, 2.6)
@sa(TB, 3.8)
def torso_pirate():
    c = cloth('#fff4e0'); bust(c); neck_(); r = B.mat('#e4564a', .7); [belt(BUST, -32 - i * 8, 4, r, .5, .62) for i in range(6)]
    for k in (-1, 1): patch(BUST, [(k * 8, -23), (k * 21, -28), (k * 23, -36), (k * 21.4, -48), (k * 20.6, -60), (k * 21.4, -87), (k * 11, -87), (k * 13, -50)][::k], cloth('#54427a'), .62, 1.4, 1.8)
    belt(BUST, -72, 7, B.mat('#6e3f26', .5), 2, .62); B.box(0, bf(0, -72, 3), -72, 12, 3, 11, B.mat('#f6c23c', .3, metal=.5), 2); s = B.mat('#e8443a', .6); round_(s, 8.8, 2.8); [B.tube([(0, -16, -30), (k * 2.6, -16.4, -35), (k * 5, -15.6, -41)], [2.2, 2.8, 1.2], s) for k in (-1, 1)]; B.ball(0, -16.6, -30, 3, s)
@sa(TB, 3.8)
def torso_cat():
    f = B.mat('#ffb05a', .95, bump=.5, bump_size=50); bust(f, w=6.4); neck_(); patch(BUST, [(cos(a) * 11, -58 + sin(a) * 26) for a in [i * 2 * pi / 28 for i in range(28)]], B.mat('#fff2e0', .95, bump=.5, bump_size=50), .62, .7)
    for k in (-1, 1):
        for z in (-40, -52, -64): B.tube([(k * 21, bf(21, z), z + 2), (k * 15, bf(15, z), z)], [1.6, .7], B.mat('#b8621c', .9))
    r = B.mat('#e8443a', .45, coat=.3); round_(r, 8.8, 2.4); B.ball(0, -13.6, -29, 3.9, B.mat('#f8c63a', .25, metal=.5)); B.tube([(-3, -17, -29.4), (3, -17, -29.4)], .5, B.mat('#7a5210', .6))
@sa(TB, 3.8)
def torso_robot():
    m = B.mat('#b6c3d4', .32, coat=.5, metal=.25); d = B.mat('#7d8da2', .4, metal=.3); B.box(0, 0, -58, 46, 26, 66, m, 6); neck_()
    for k in (-1, 1):
        B.ball(k * 24, 0, -33, 7.4, d); B.tube([(k * 24.6, -1, -36), (k * 27, -4, -56), (k * 20, -11, -84)], 5.4, m)
        for x, y, z in ((25.4, -2, -44), (26.8, -4, -52), (26, -6, -60), (24, -8, -68)): B.ring(k * x, y, z, 5.6, 1, d, rot=(.2, 0, 0))
    B.box(0, -13, -33, 37, 3, 5, B.mat('#dfe8f2', .4), 1); B.box(0, -13, -50, 30, 3, 18, d, 3); B.box(0, -14, -50, 26, 3, 14.6, B.mat('#26344e', .2, coat=1), 2); B.tube([(-11, -16.4, -51), (-6, -16.4, -51), (-3, -16.4, -45), (1, -16.4, -55), (4, -16.4, -51), (11, -16.4, -51)], .8, B.mat('#7af0a0', .3, glow=.9), smooth=False)
    for x, c in ((-9, '#e8443a'), (0, '#f8c63a'), (9, '#4ab8ee')): B.ball(x, -13.6, -67, 3.2, B.mat(c, .15, coat=1), 1, .7, 1)
@sa(TB, 3.8)
def torso_queen():
    m = cloth('#c8385a'); bust(m); neck_(); patch(BUST, [(-6, -36), (6, -36), (12, -87), (-12, -87)], B.mat('#ffdd84', .5, coat=.2), .62, .8); [B.ball(0, bf(0, z, 1.2), z, 3, B.mat('#c8385a', .2, coat=1), .8, .5, 1) for z in (-46, -57, -68, -79)]
    f = B.mat('#fbf8f2', .95, bump=.6, bump_size=60)
    for i in range(13): a = pi + pi * i / 12; B.rough(B.ball(cos(a) * 19, sin(a) * 9.4 - 1, -28 - 7 * abs(sin(a)), 6, f), .4, .3, i, 1)
    for x, z in ((-17, -28), (-11, -34), (-4, -37), (4, -37), (11, -34), (17, -28)): B.ball(x, -15.4 + abs(x) * .3, z, 1.2, B.mat('#2a2030', .6), .7, .6, 1.4)
    B.ball(0, -17.4, -32, 4, B.mat('#3fb0ee', .1, coat=1)); B.ring(0, -16.8, -32, 4, .9, B.mat('#f6c23c', .3, metal=.5), rot=(pi / 2, 0, 0))
@sa(TB, 3.8)
def torso_ghost():
    m = cloth('#e9ebf7'); bust(m, w=7.4); neck_()
    for x in (-14, -5, 6, 15): line3(BUST, [(x * .6, -36), (x, -56), (x * 1.05, -84)], .9, B.mat('#c2c7e4', .8), .62)
    w = B.mat('#ffffff', .8)
    for i in range(9): a = pi + pi * (i + .5) / 9; o = B.lathe([(4, 0), (3, -6), (.4, -12)], w, cos(a) * 11, sin(a) * 9 - 1, -21 - 4 * abs(sin(a)), rot=(-.5 * abs(sin(a)), -cos(a) * .9, 0))
    for i in range(5): B.ring(-12 + i * 6, -14.6, -49 - (i % 2), 3.4, .9, B.mat('#8a90ac', .3, metal=.5), rot=(pi / 2 if i % 2 else .7, 0, 0))
@sa(TB, 3.8)
def torso_clown():
    bust(cloth('#ffd24a')); neck_(); cs = [B.mat(c, .6) for c in ('#e8443a', '#3f8ae0', '#3fae4a')]
    for i, (x, z) in enumerate(((-13, -38), (12, -39), (-7, -50), (9, -53), (-15, -56), (17, -60), (-9, -68), (10, -71), (-16, -76), (18, -48))): B.ball(x, bf(x, z, .1), z, 2.8, cs[i % 3], 1, .4, 1)
    for k in (-1, 1):
        for i, (x, y, z) in enumerate(((25, -7, -42), (29, -9, -54), (24, -14, -66))): B.ball(k * x, y, z, 2.6, cs[i], 1, .6, 1)
    w = B.mat('#fbfaf6', .8)
    for i in range(11): a = pi + pi * i / 10; B.ball(cos(a) * 15, sin(a) * 9 - 2, -23 - 6 * abs(sin(a)), 5.4, w)
    for z in (-46, -61): B.rough(B.ball(0, bf(0, z, 2), z, 4.6, cs[0]), .6, .5, 2, 1)
# ---- a hand on the table, its fingers point to us. The left one; (0, 0) is its middle, 1 unit = 1 unit of the board
@sa((-30, -56, 34, 60), 2.2, pitch=14)
def hand():
    s = B.tint('skin', '#f2c096', rough=.55, soft=.12); n = tint('nail', '#f8dcc8', rough=.15, coat=1.); m = tint('top', '#4a7ac0', rough=.7, bump=.12, bump_size=24)
    B.blob([(-7, 0, 9, 11), (6, 0, 9, 11), (-10, 0, 0, 10), (0, 0, 1, 12), (10, 0, 0, 10), (-13, -1, -9, 7), (-4.6, -1.4, -11, 7.4), (4.8, -1.4, -11, 7.4), (12.6, -1, -9, 7), (0, 0, -5, 11)], s, res=1.1, stiff=.9)
    def fin(x, z, a, l, r=5.2):
        e = (x - sin(a) * l, -2, z - cos(a) * l); B.tube([(x, 0, z), ((x + e[0]) / 2, -2.6, (z + e[2]) / 2), e], [r * 1.04, r, r * .92], s); o = B.ball(e[0] + sin(a) * .6, e[1] - r * .74, e[2] + cos(a) * .6, 3.7, n, .96, .42, 1.42, rot=(0, a, 0))
    for x, l, a in ((-14.2, 24, .13), (-4.8, 30, .03), (4.8, 29, -.05), (13.8, 22, -.15)): fin(x, -11, a, l)
    fin(14, 4, -.72, 21, 5.6)
    B.tube([(-1, 1, 12), (-3, 2, 20), (-9, 6, 40), (-14, 8, 56)], [11.6, 12.6, 13.4, 14], m); o = B.ring(-1.6, 1, 14.4, 10.4, 2.9, m, rot=(.1, -.18, 0))
# ---------------------------------------------------------------- props on the head
@sa((-22, 8, 22, 46))
def crown():
    hold(); g = B.mat('#f7c634', .25, metal=.5, coat=.3); B.lathe([(15.4, 0), (16.2, 2.6), (15.4, 5.2)], g, 0, 0, 14.4); vs, fs = [], []
    for i in range(48): a = 2 * pi * i / 48 - pi / 2; h = 5 + 11 * abs(((i / 48 * 8) % 1) - .5) * 2; vs += [(cos(a) * 15.2, sin(a) * 15.2, 18), (cos(a) * (15.4 + h * .12), sin(a) * (15.4 + h * .12), 18 + h)]
    for i in range(48): j = (i + 1) % 48; fs.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
    me = bpy.data.meshes.new('cr'); me.from_pydata(vs, [], fs); o = B._add(me, g, False); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = 1.7; b = o.modifiers.new('b', 'BEVEL'); b.width = .5; b.segments = 2
    for i in range(8): a = 2 * pi * i / 8 - pi / 2; B.ball(cos(a) * 17.2, sin(a) * 17.2, 35, 2, B.mat('#fff0b0', .2, coat=1))
    for x, c in ((-9, '#e8342e'), (0, '#2fa0e0'), (9, '#e8342e')): B.ball(x, -(16.4 ** 2 - x * x) ** .5 - .3, 17, 2.4, B.mat(c, .1, coat=1), 1, .6, 1)
@sa((-26, 4, 26, 44))
def ears():
    hold()
    for k in (-1, 1): B.lathe([(8.4, 0), (8, 6), (5, 15), (1, 23)], hair(), k * 11.4, -2, 13, rot=(0, k * .36, 0)).scale = (1, .55, 1); B.lathe([(5, 0), (4.6, 5), (2.6, 11), (.3, 17)], B.mat('#ffb0c4', .8), k * 12, -6, 15.4, rot=(0, k * .36, 0)).scale = (1, .3, 1)
@sa((-26, -16, 26, 18))
def patch_(): B.group(patch_0, 0, 0, 3.3, 1)
def patch_0():
    m = B.mat('#34303e', .35, coat=.5); B.tube([(-19, -8, 9), (-8, -18.6, 7), (2, -20.6, 4.6)], 1, m); B.tube([(13, -17, 1), (18, -9, -2), (19.6, -3, -3)], 1, m); B.flat([(1.6, 4), (7, 5.6), (13.4, 3), (14, -2), (11, -7), (7, -8.4), (3, -6.4), (1, -1)], 2.6, m, y=-19.6, bevel=1.1, rot=(0, 0, .3), curve=True)
@sa((-24, -16, 24, 18))
def specs(): B.group(specs_0, 0, 0, 3.3, 1)
def specs_0():
    m = B.mat('#3d43b4', .2, coat=1)
    for k in (-1, 1): B.ring(k * 7.8, -19.4, -1.6, 6.5, 1.25, m, rot=(pi / 2, 0, 0)); B.tube([(k * 14, -18.6, -.6), (k * 18.6, -8, .6)], 1, m)
    B.tube([(-1.8, -19.8, -1), (0, -20.4, .2), (1.8, -19.8, -1)], 1.1, m)
@sa((-14, -14, 14, 14))
def flower():
    m = B.mat('#ff5a8a', .5, soft=.1); [B.ball(cos(i * pi / 3) * 5, 0, sin(i * pi / 3) * 5, 4.2, m, 1, .55, 1) for i in range(6)]; [B.ball(cos(i * pi / 3 + .5) * 3, -2, sin(i * pi / 3 + .5) * 3, 3, B.mat('#ff86a8', .5, soft=.1), 1, .5, 1) for i in range(6)]; B.ball(0, -3.6, 0, 3.2, B.mat('#ffd84a', .5, bump=.6, bump_size=90)); [B.ball(x, 1, z, 4, B.mat('#5cae4a', .5), .5, .3, 1.2, rot=(0, r, 0)) for x, z, r in ((-8, -7, .8), (8, -7, -.8))]
@sa((-32, 4, 32, 46))
def tophat():
    hold(); m = B.mat('#4c4568', .55, coat=.2); B.lathe([(14, 1.6), (22, 0), (27, .6), (26.6, 2), (18, 2.8)], B.mat('#3f3958', .55, coat=.2), 0, 0, 12.6); B.lathe([(15, 0), (14, 9), (14, 18), (15.4, 24.6), (13, 26), (0, 26)], m, 0, 0, 14); B.lathe([(15.2, 0), (15.7, 1), (15, 6.4), (14.4, 7)], B.mat('#e8443a', .45, coat=.3), 0, 0, 14.6)
# ---------------------------------------------------------------- the tools (a picture about 40 units big)
TL = (-26, -26, 26, 26)
CH = lambda: B.mat('#c3cedd', .2, metal=.5, coat=.6)
@sa(TL, 3.4)
def t_wash():
    B.tube([(16, 0, 20), (6, 0, 20), (-1, 0, 17), (-3, 0, 12)], 2.6, CH()); B.lathe([(14, 0), (13.6, 2.4), (8, 7), (3, 9), (0, 9.4)], CH(), -3, 0, 3); B.lathe([(12.4, 0), (12.4, 1.4)], B.mat('#7d8da2', .5), -3, 0, 2)
    d = B.mat('#5fbdf2', .1, coat=1); [B.lathe([(0, -3.4), (2.6, -1.4), (2, 1.6), (0, 5)], d, x, 0, z) for x, z in ((-13, -5), (-3, -6.4), (7, -5), (-8, -15), (2, -16))]
@sa(TL, 3.4)
def t_blade():
    """One half of the scissors, its screw at (0, 0); the game turns it."""
    B.flat([(-3, -3), (-1.6, 23), (3.2, -3)], 1.8, B.mat('#dfe6f0', .2, metal=.4, coat=.6), bevel=.6); B.ring(-2.4, 0, -11, 5.2, 1.9, B.mat('#f2608e', .35, coat=.6), rot=(pi / 2, 0, 0)).scale = (1, 1.2, 1); B.tube([(0, 0, -1), (.6, 0, -5.4)], 2, B.mat('#f2608e', .35, coat=.6)); B.ball(0, -1.6, -1, 2, CH(), 1, .6, 1)
@sa(TL, 3.4)
def t_dry():
    p, d = B.mat('#f4709e', .3, coat=.7), B.mat('#4c4660', .4, coat=.3); B.tube([(6, 0, -2), (9.6, 0, -18)], [4.4, 3.8], d); B.lathe([(6, 0), (6.4, 8), (8.6, 17), (9.6, 23), (7, 28), (0, 29.4)], p, -11, 0, 3, rot=(0, pi / 2, 0)); B.cyl(-13, 0, 3, 7.4, 5.4, d, rot=(0, pi / 2, 0)); B.ball(9, -8.4, 3, 5, B.mat('#ffd6e4', .4), 1, .4, 1); [B.box(9, -10.6, 3 + i * 2.6, 6, 1, 1, d, .3) for i in (-1, 0, 1)]
@sa(TL, 3.4)
def t_brush():
    p = B.mat('#8f5fc8', .3, coat=.7)
    def go(): B.tube([(0, 0, -9), (0, 0, -20), (0, 0, -25)], [2.4, 3, 2.6], p); B.ball(0, 0, 4, 9, p, 1, .5, 1.5); B.ball(0, -2.6, 4, 6.4, B.mat('#f6deb8', .6), 1, .5, 1.6); [B.ball(-3.4 + (i % 3) * 3.4, -6.4, -3.6 + (i // 3) * 3.8, .9, B.mat('#5a3a28', .5)) for i in range(15)]
    B.group(go, 1, 0, 1, .95, (0, .75, 0))
@sa(TL, 3.4)
def t_face():
    k = B.mat('#4a4560', .35, coat=.5); B.cyl(-8, 0, -9, 5.6, 16, k); B.cyl(-8, 0, 1.6, 4.6, 7, B.mat('#f6c94a', .25, metal=.5)); o = B.lathe([(3.8, 0), (3.8, 8), (2.8, 12), (0, 13.6)], B.mat('#e0303c', .3, coat=.5), -8, 0, 5); B.box(9, 0, -8, 12.4, 9, 16, B.mat('#2f78ea', .1, coat=1), 3.4); B.cyl(9, 0, 7.6, 3.4, 15, k, r2=2.8)
@sa(TL, 3.4)
def t_bottle(): B.box(0, 0, -8, 14, 10, 17, tint('col', '#e8343c', rough=.12, coat=1.), 3.6); B.cyl(0, 0, 8.4, 3.8, 16, B.mat('#4a4560', .35, coat=.5), r2=3.1)
@sa(TL, 3.4)
def t_bowl():
    B.lathe([(6, -17), (8, -15.4), (15.6, -7), (17.4, -.6), (16, 0), (0, -1)], B.mat('#f4f0fb', .25, coat=.8)); o = B.ball(0, -1, 2.4, 16, tint('col', '#ff8fc0', rough=.2, coat=.8), 1, 1, .36); B.tube([(1, -1, 3), (11, 1, 23)], 1.9, B.mat('#c98a4a', .5)); B.box(0, -1.4, 3, 5, 3.4, 7, B.mat('#e6c08a', .6), 1.2, rot=(0, .46, 0))
@sa(TL, 3.4)
def t_mix(): B.ball(-5, -6, 7.4, 7, B.mat('#ffcf4a', .2, coat=.8), 1, .7, .16, rot=(.1, 0, 0)); B.ball(7, -5, 7, 5, B.mat('#6aa8ff', .2, coat=.8), 1, .7, .16, rot=(.1, 0, 0))
@sa(TL, 3.4)
def t_wait():
    w = B.mat('#cf9252', .45, coat=.4); [B.cyl(0, 0, z, 12.4, 4, w) for z in (-16.6, 16.6)]; [B.cyl(k * 10, 2, 0, 1.3, 30, w, bevel=.2) for k in (-1, 1)]; B.lathe([(8.4, -14), (8.4, -8), (1.6, -1), (1.6, 1), (8.4, 8), (8.4, 14)], B.mat('#dff2fc', .06, coat=1, alpha=.42)); s = B.mat('#f3b53c', .8, bump=.4, bump_size=60); B.lathe([(0, 0), (7, 0), (5, 4), (0, 7)], s, 0, 0, -14); B.lathe([(0, 0), (1.4, .6), (6.6, 6), (0, 6.6)], s, 0, 0, 1)
@sa(TL, 3.4)
def t_mask():
    B.ball(-4, 0, 0, 14, B.mat('#fff2da', .4, coat=.4), .84, .42, 1.12, rot=(0, -.16, 0)); [B.ball(-8.6 + k * 9.4, -6, 3, 2.3, B.mat('#33202a', .3), 1, .4, 1.4) for k in (0, 1)]; B.tube([(-10, -5.6, -5), (-5, -7.4, -8.6), (1, -5.6, -4.6)], 1.3, B.mat('#e8443a', .4)); [B.ball(x, -5.4, z, 2.6, B.mat('#ff9a9a', .7), 1, .3, .8) for x, z in ((-13, -1.6), (4.4, -2))]; B.tube([(18, 0, 17), (11, -4, -4)], 1.7, B.mat('#c98a4a', .5)); B.lathe([(2.4, 0), (3, 3), (1.6, 7), (0, 9)], B.mat('#3f8ae0', .3, coat=.5), 11, -4, -4, rot=(0, pi + .32, 0))
@sa(TL, 3.4)
def t_mirror():
    p = B.mat('#8f5fc8', .3, coat=.7); B.tube([(0, 0, -8), (0, 0, -22)], [2.6, 3], p); B.cyl(0, 0, 5, 13, 4.4, p, rot=(pi / 2, 0, 0), bevel=1.6); B.cyl(0, -2, 5, 10, 2, B.mat('#cfeaf8', .1, coat=1, glow=.12), rot=(pi / 2, 0, 0), bevel=.4); B.tube([(-5, -3.6, 5), (1, -3.6, 11)], .9, B.mat('#ffffff', .3, glow=.7))
# ---------------------------------------------------------------- the table under the mirror and the wall before the stage: (0, 0) is the point (0, 431) and (0, 426) of the board
def desk(col, cloth, edge):
    B.box(146, 14, -1, 304, 64, 58, B.mat(col, .5, coat=.3, bump=.12, bump_size=4), 4); B.box(146, -19, 24, 306, 4, 6, B.mat(edge, .4, coat=.4), 1.8)
    m = B.mat(cloth, .95, bump=.8, bump_size=30); B.box(149, 6, 31, 172, 40, 6, m, 3); B.tube([(66, -15, 31), (232, -15, 31)], 4.4, m); [B.tube([(149 + k * 76, -16, 34), (149 + k * 76, 20, 35)], 2, B.mat('#ffffff', .9)) for k in (-1, 1)]
@sa((-6, -10, 304, 58), 2., pitch=10)
def table():
    desk('#f7dfec', '#9fdcd4', '#ffffff'); y = -6; B.lathe([(0, 0), (8, 0), (9.4, 15), (8, 15), (7, 2)], B.mat('#f7a8c4', .3, coat=.6), 30, y, 28, curve=False); p = B.mat('#8f5fc8', .35, coat=.5); B.tube([(28, y, 32), (25, y, 48)], 1.5, p); B.ball(24.6, y, 50, 5, p, 1, .6, 1.3); B.tube([(33, y, 32), (37, y, 50)], 1.5, B.mat('#f0a13a', .4)); B.ball(37, y, 50, 3, B.mat('#fff0dc', .9), 1, .8, 1.5)
    B.box(258, y, 36, 15, 12, 17, B.mat('#6cc4dc', .15, coat=.9), 4); B.cyl(258, y, 47, 3.4, 5, B.mat('#fbf6fb', .4)); B.box(255, y, 51, 12, 6, 5, B.mat('#f28ab0', .4, coat=.4), 1.6); B.ball(279, y, 32, 5, B.mat('#f7c634', .3, coat=.6), 1.5, 1, .8)
@sa((-6, -10, 304, 58), 2., pitch=10)
def table2():
    desk('#c98a56', '#ffe4ac', '#f0b848'); y = -6
    for x, c in ((15, '#e8443a'), (32, '#3f8ae0'), (49, '#f8c63a')): B.lathe([(6, 0), (7.4, 4), (7.4, 11), (6.6, 12), (0, 11)], B.mat('#fff6e4', .3, coat=.6), x, y, 28, curve=False); B.ball(x, y, 39.6, 6.4, B.mat(c, .2, coat=.8), 1, 1, .3)
    B.lathe([(0, 0), (9, 0), (10.4, 16), (9, 16), (8, 2)], B.mat('#7a4aa0', .35, coat=.5), 262, y, 28, curve=False); [B.tube([(262 + d * .4, y, 32), (262 + d, y, 50)], 1.5, B.mat(c, .5)) for d, c in ((-6, '#c98a4a'), (1, '#e6c08a'), (7, '#5a86c0'))]; [B.ball(262 + d, y, 51, 2.7, B.mat(c, .8), 1, .8, 1.6) for d, c in ((-6, '#e8443a'), (1, '#ffd84a'), (7, '#3f8ae0'))]
@sa((-6, -6, 566, 88), 1.8, pitch=10)
def wall():
    """The wall of the castle, the edge of the stage and its lamps."""
    import random; r = random.Random(3); s = [B.mat(c, .9, bump=.5, bump_size=6) for c in ('#c3b3d2', '#b6a5c8', '#cdbfda')]; B.box(280, 10, 38, 580, 24, 56, B.mat('#9a8ab0', .9), 1)
    for j in range(2):
        for i in range(12): B.box(i * 50 - j * 25 + 8, 0, 37 + j * 17, 48.4, 14, 15.4, s[r.randrange(3)], 2.6)
    for i in range(9): B.box(32 + i * 62, 6, 72, 36, 26, 18, s[i % 3], 3.4)
    B.box(280, -12, 12, 580, 40, 24, B.mat('#a86a3e', .45, coat=.35, bump=.2, bump_size=4), 2.6); B.box(280, -33, 21, 582, 4, 4, GOLD(), 1.4)
    for i in range(9): x = 34 + i * 62; B.lathe([(9, 0), (10.4, 5), (8, 11), (7, 11)], GOLD(), x, -34, 2, rot=(.4, 0, 0)); B.ball(x, -39, 11, 7.4, B.mat('#fff3c0', .3, glow=1.3))
def tail(style):
    m = B.mat('#b56a3a', .38, coat=.3); r = B.mat('#ff7aa6', .45, coat=.3)
    if style == 'wavy': [B.tube([(q + sin(t / 6 * 5.4 + .2) * 3.4, 0, 17 - t * 5.6) for t in range(7)], [3.6, 3.9, 3.9, 3.8, 3.4, 2.8, 1.2], m) for q in (-9, 0, 9)]
    if style == 'curly':
        for q, z0, z1, R in ((-8, 17, -18, 4.6), (7, 14, -14, 4.6)): n = 44; B.tube([(q + cos(i * .75) * R * (1 - i * .006), sin(i * .75) * R, z0 + (z1 - z0) * i / n) for i in range(n + 1)], [2.7] * n + [1], m)
    if style == 'braids':
        for q in (-8.4, 8.4): [B.ball(q + e * 2.7, -(e > 0) * 1.4, 16 - i * 6.6 - (e > 0) * 1.4, 5.2, m, 1, .8, .74, rot=(0, e * .62, 0)) for i in range(4) for e in (-1, 1)]; B.ball(q, -1, -11, 4, r, 1.3, .8, .8); PE.lock([(q, 0, -12), (q, 0, -21)], 3.2, .8, m)
    if style == 'ponytail': [B.tube([(-4, w, 9), (5 + d, w, 12), (12 + d, w, 2), (9 + d * .6, w, -19 + abs(d))], [3.6, 5, 5, 1], m) for d, w in ((0, 0), (3, 2), (-3, -2))]; B.ball(-8, 0, 7, 8.6, m, 1, .9, .9); B.ring(-1.4, 0, 9, 4.2, 1.9, r, rot=(0, 1.2, 0))
for _s in ('wavy', 'curly', 'braids', 'ponytail'): SALON['sa_s_' + _s] = ((lambda q: lambda: tail(q))(_s), TL, 3.4, {})

@sa((-6, -4, 566, 136), 1.5, pitch=16)
def audience():
    """The people in the dark hall, seen from behind; the light of the stage lies on their heads. Two rows of seats."""
    import random; r = random.Random(12); seat = B.mat('#7a2338', .7, coat=.2, bump=.1); seat2 = B.mat('#5e1a2e', .7, coat=.2, bump=.1); hairs = ('#5a3a2c', '#3a2c34', '#8a5a34', '#4a3038', '#a8743c', '#6a4a3a', '#33283a'); tops = ('#5a6ab0', '#a8506a', '#4f8a7a', '#b07a3c', '#7a5aa0', '#4a5f8a')
    def one(x, y, z, kind, h, t):
        c, q = B.mat(h, .7, bump=.35, bump_size=26), B.mat(t, .85, bump=.2, bump_size=20); B.ball(x, y, z - 32, 25, q, 1, .6, .9); B.cyl(x, y, z - 13, 6, 12, B.mat('#c08a68', .7)); B.ball(x, y, z, 17, c, 1, .95, 1.04)
        if kind == 1: B.ball(x, y - 6, z + 17, 9, c)
        if kind == 2: [B.ball(x + k * 14, y - 4, z + 11, 8.6, c) for k in (-1, 1)]
        if kind == 3: B.ball(x, y - 2, z - 10, 17.5, c, 1.05, .9, 1.25)
        if kind == 4: B.lathe([(25, 0), (26, 2), (15, 4), (14.6, 14), (0, 16)], B.mat('#c8a860', .8), x, y, z + 6, curve=False)
        if kind == 5: [B.ball(x + cos(i) * 12, y + sin(i * 1.7) * 6, z + 4 + sin(i) * 11, 9, c) for i in range(7)]
    for row, (y, z, off) in enumerate(((60, 74, 24), (0, 40, 56))):
        for i in range(-1, 10): x = i * 63 + off; one(x + r.uniform(-4, 4), y, z + r.uniform(-4, 5), r.randrange(6), hairs[r.randrange(7)], tops[r.randrange(6)]); B.box(x, y - 24, z - 50, 58, 13, 66, seat if row else seat2, 9)
def folds(w, n, z0, z1, m, deep=7., y=0, foot=2.4, seam=0):
    """A curtain from x = 0 to w with n folds; its lower edge hangs in small waves."""
    N, M, vs, fs = n * 14, 14, [], []
    for j in range(M + 1):
        for i in range(N + 1): a = i / N * n * 2 * pi; t = j / M; f = cos(a); vs.append((w * i / N + sin(a) * 2.2, y + deep * (f if f < 0 else f * .7) * (.8 + .2 * (1 - t)), z0 + (z1 - z0) * t + (1 - t) ** 8 * foot * f))
    for j in range(M):
        for i in range(N): a = j * (N + 1) + i; fs.append((a, a + 1, a + N + 2, a + N + 1))
    me = bpy.data.meshes.new('folds'); me.from_pydata(vs, [], fs); me.update(); return B._add(me, m, True)
@sa((-1, -12, 142, 348), 1.8, pitch=4)
def drape(s=None):
    """The curtain of the theatre; the game draws it as wide as it is open. Its foot is on 0."""
    folds(141, 6, 0, 352, B.mat('#a3222c', .75, bump=.1, bump_size=30)); folds(141, 6, 14, 24, B.mat('#f2bf42', .5, metal=.2, coat=.2), y=-1.6, foot=0); folds(141, 6, 1, 6, B.mat('#f2bf42', .5, metal=.2), y=-1.6)
@sa((-4, -34, 564, 12), 1.8, pitch=4)
def pelmet(s=None):
    """The short curtain in swags at the top of the stage; (0, 0) is its upper left corner."""
    B.box(280, 0, 5, 576, 18, 12, B.mat('#e0aa3a', .4, metal=.3, coat=.3), 3)
    for i in range(14):
        x = 20 + i * 40; m = B.mat(('#a3222c', '#c23a40')[i % 2], .75, bump=.1, bump_size=30)
        B.flat([(-20.5, 0), (20.5, 0)] + [(20.5 * cos(a), -3 - 21 * sin(a)) for a in [k * pi / 16 for k in range(17)]], 9, m, y=-3 - (i % 2) * 2, x=x, bevel=3); B.tube([(x + 19.6 * cos(k * pi / 16), -9 - (i % 2) * 2, -3 - 20.4 * sin(k * pi / 16)) for k in range(17)], 1.5, B.mat('#f2bf42', .4, metal=.3))
    for i in range(15): B.ball(i * 40, -10, -6, 3.4, B.mat('#f2bf42', .4, metal=.3)); B.lathe([(2, 0), (4, -9), (3, -11), (0, -11)][::-1], B.mat('#f2bf42', .5, metal=.2), i * 40, -10, -8)

SALON['sa_easel'] = STYLE.pop('st_easel'); _p = STYLE['st_parasol']; SALON['sa_parasol'] = (_p[0], _p[1], 1.3, _p[3])
if __name__ == '__main__':
    out, group = sys.argv[1], sys.argv[2]; ALL = STYLE if group == 'style' else SALON; want = [n for n in (sys.argv[3].split(',') if len(sys.argv) > 3 else ALL) if n]; q = float(os.environ.get('Q', '1')); out = os.path.join(out, group)
    for n in want: f, box, px, k = ALL[n]; B.render(n, f, out, box=box, px=px * q, outline=min(1.1, 2.2 / px) if group == 'style' else .8, **k); finish(out, n); print(n, flush=True)
    if os.environ.get('LOOK'): B.look(out, want, os.environ['LOOK'], cols=int(os.environ.get('COLS', '7')), cell=200)
