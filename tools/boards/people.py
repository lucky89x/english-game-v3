"""The people of the mini games, as parts of a puppet: kit.js person() and face() put them together and move them.
Heads: units of a head with radius 20 round (0, 0). Bodies: a person 100 tall, feet on z = 0. Colours are tint zones (skin, hair, hat, top, legs, …).
  python tools/boards/people.py <folder> [name,…]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import b3d as B, bpy, math
from math import sin, cos, pi
from mathutils import Vector, Quaternion

HEAD, HPX = (-44, -46, 44, 50), 4.6
BODY, BPX = (-30, -3, 30, 60), 4.4
P = {}
def head(f): P['pe_' + f.__name__] = (f, HEAD, HPX); return f
def body(f): P['pe_' + f.__name__] = (f, BODY, BPX); return f
hold = lambda: B.tint('#hold', '#ffffff')
skin = lambda: B.tint('skin', '#f2c096', rough=.55, soft=.12)
hair = lambda d='#6a3f22': B.tint('hair', d, rough=.42, coat=.15)
hat = lambda d: B.tint('hat', d, rough=.6)
W = lambda: B.mat('#ebe6db', .7)
GOLD = lambda: B.mat('#f5c23c', .28, metal=.55)

def skull(m, r=0): return B.ball(0, 0, 0, 18.4 + r, m, 1, .92, 1.01)
def hidden():
    """The head is there, but not in the picture: it hides what is behind it."""
    skull(hold())

def cap(inside, m, R=20.6, pole=(0, .35, 1), thick=2.4, groove=.35, n=26, sy=.94, seg=144, rows=22, smooth=5, edge=1.):
    """A shell over the skull that grows from the pole as far as inside(x, y, z) is true (on a ball of radius 20): hair, a hood, a helmet. groove, n: the strands."""
    pole = Vector(pole).normalized(); a0 = pole.orthogonal().normalized(); ang = []
    def at(a, t): return Quaternion(pole, a) @ (Quaternion(a0.cross(pole), -t) @ pole)
    for i in range(seg):
        a, t = 2 * pi * i / seg, .05
        while t < 2.9:
            v = at(a, t) * 20
            if not inside(v.x, v.y, v.z): break
            t += .012
        ang.append(t)
    for _ in range(smooth): ang = [(ang[i - 1] + 2 * ang[i] + ang[(i + 1) % seg]) / 4 for i in range(seg)]
    vs, fs = [tuple(pole * R)], []
    for k in range(1, rows + 1):
        f = k / rows
        for i in range(seg): a = 2 * pi * i / seg; v = at(a, ang[i] * f); q = R + groove * sin(a * n + 1.6 * sin(f * 3)) * min(1, f * 2) - (edge * max(0, f - .86) / .14); vs.append((v.x * q, v.y * q * sy, v.z * q))
    for i in range(seg): fs.append((0, 1 + i, 1 + (i + 1) % seg))
    for k in range(rows - 1):
        for i in range(seg): j = (i + 1) % seg; fs.append((1 + k * seg + i, 1 + (k + 1) * seg + i, 1 + (k + 1) * seg + j, 1 + k * seg + j))
    me = bpy.data.meshes.new('cap'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, m)
    import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = thick; s.offset = -.6; b = o.modifiers.new('b', 'BEVEL'); b.width = .8; b.segments = 3; return o

def lock(pts, r0, r1, m, mid=None):
    """One soft lock of hair, thick in the middle, thin at the end."""
    n = len(pts); return B.tube(pts, [(r0 + (mid or r0 * 1.15) * 0 + (r1 - r0) * (i / (n - 1)) ** 1.5) for i in range(n)], m)

# ---------------------------------------------------------------- the head
@head
def head_bare(): B.ball(0, 2, -7, 15.6, skin(), 1.06, .9, .8); skull(skin()); B.ball(0, -17.2, -4.6, 2.1, skin(), 1.15, .8, .9)
@head
def ears():
    for k in (-1, 1): B.ball(k * 18.4, 1, -2, 4.7, skin(), .85, .5, 1.1); B.ring(k * 18.9, -1.4, -2, 2.6, .8, skin(), rot=(pi / 2, 0, 0), sx=.8, sz=1)
@head
def ears_elf():
    for k in (-1, 1):
        o = B.lathe([(5.4, 0), (5.2, 4), (3.2, 10), (.5, 16)], skin(), k * 15.5, 0, 0, rot=(0, k * 1.12, 0)); o.scale = (1, .5, 1)
@head
def ring_gold():
    for k in (-1, 1): B.ball(k * 19.2, -1.5, -9.4, 2.5, GOLD())

# ---------------------------------------------------------------- hair in front of the face
def crown(line, side=-1, low=-9, wide=17.2):
    """The part of the ball that has hair: over the line in front (line(x)), down to low at the back. side: how low it comes at the temples."""
    return lambda x, y, z: (z > low if y > 3 else (z > side if abs(x) > wide else z > line(x)))
@head
def hair_short():
    hidden(); cap(crown(lambda x: 9.2 + 2.2 * sin(x * .33 + 1.9) + .04 * (x - 4) ** 2 * .35), hair(), pole=(.35, .1, 1), n=17, groove=.55)
    for x, z, dx in ((-13, 12, 5), (-6, 13.5, 6), (2, 14, 6)): lock([(x, -13.5, z + 5), (x + dx * .6, -17.6, z), (x + dx, -17.8, z - 4.4)], 3.4, .7, hair())
@head
def hair_fringe():
    hidden(); cap(crown(lambda x: 5.4 + .008 * x * x, side=-4), hair(), pole=(0, .2, 1), n=22, groove=.6, R=20.9)
@head
def hair_parted():
    hidden(); cap(crown(lambda x: 15 - .026 * (x - 5) ** 2 - .12 * abs(x - 5), side=-1.5), hair(), pole=(.27, -.55, .8), n=15, groove=.55, smooth=3)
@head
def hair_spiky():
    hidden(); cap(crown(lambda x: 9.6 + 1.6 * sin(x * .8)), hair(), n=13, groove=.7)
    for x, y, z, a, b, r in ((-13, -4, 15, -8, 7, 5), (-7, -3, 18, -3.5, 9, 5.4), (0, -3, 19, 1.5, 9.5, 5.6), (7, -3, 18, 6.5, 8.6, 5.4), (13, -3, 14, 9, 5.6, 5), (-2, 4, 19, -2, 8, 6), (6, 5, 18, 5, 7, 5.5)): lock([(x, y, z - 4), (x + a * .45, y - .6, z + b * .5), (x + a, y - 1, z + b)], r, .7, hair())
    for x, dx in ((-13, 3), (-7.5, 3), (-1.5, 3.4), (5, 3.2), (11, 2.4)): lock([(x, -13, 14), (x + dx * .6, -17.4, 10), (x + dx, -17.4, 5.6)], 3.7, .6, hair())
@head
def hair_curly():
    hidden(); B.blob([(-14.5, -9, 9, 5.6), (-7.5, -12.5, 12, 5.8), (0, -13.5, 13.6, 6), (7.5, -12.5, 12, 5.8), (14.5, -9, 9, 5.4), (-12, -5, 15, 6), (-4.5, -8, 18, 6.4), (4.5, -8, 18.4, 6.4), (12, -5, 15, 6)], hair(), res=1.1, stiff=2.6)
@head
def hair_side():
    hidden()
    for k in (-1, 1): B.blob([(k * 18, -2, 5, 3.6), (k * 19, 0, .5, 3.8), (k * 18.4, 1, -3.5, 3)], hair('#f1efea'), res=1)

# ---------------------------------------------------------------- hair behind the head
@head
def back_bob():
    for i in range(9): x = -21 + i * 5.25; q = abs(x) / 21; lock([(x * .85, 6, 6), (x * 1.06, 5 - 3 * q, -8), (x * .96, 3 - 3 * q, -20 + q * 1.5)], 5.6, 3.6, hair())
def longhair(low):
    for i in range(10): x = -22 + i * 4.9; q = abs(x) / 22; lock([(x * .8, 6, 8), (x * 1.07, 6 - 4 * q, -10), (x * 1.1, 5 - 4 * q, (low - 10) * .55), (x, 4 - 3 * q, low + 2 * q + (i % 2) * 1.6)], 5.8, 2.6, hair())
@head
def back_long(): longhair(-38)
@head
def back_long_alone(): longhair(-23)
@head
def back_plaits():
    t = B.tint('tie', '#e8485a', rough=.5)
    for k in (-1, 1):
        for i in range(5): B.ball(k * (21 + i * 1.5) + (1.3 if i % 2 else -1.3), 0, -3 - i * 7, 6.6 - i * .45, hair(), 1, .85, .92, rot=(0, (.5 if i % 2 else -.5), 0))
        B.ball(k * 27, -1, -36, 2.5, t); lock([(k * 27, 0, -37), (k * 27.6, 0, -42)], 3.2, 1.2, hair())
        for q in (-1, 1): B.ball(k * 27 + q * 4.2, -1.5, -35.6, 4, t, 1, .5, .75, rot=(0, q * .5, 0))
@head
def back_pony():
    for d, w in ((0, 0), (3, 3.4), (-2.6, -2.6)): lock([(16, 3 + w * .3, 12), (28 + d * .6, 3 + w * .3, 12 + d * .4), (32 + d, 2, -4), (28 + d * .7, 1, -24 + abs(d))], 5.2, 1.6, hair())
    B.ring(18, 2, 11.4, 4.6, 2, B.tint('tie', '#e8485a'), rot=(0, 1.2, 0))
@head
def back_bun(): B.ball(0, 2, 22, 9.6, hair(), 1.05, 1, .92); [B.ring(0, 2, 22, 9 - i * 2.6, 1.1, hair(), rot=(pi / 2 + .3, 0, i * .4)).location.__setitem__(1, -5.5 - i * 1.5) for i in range(3)]
@head
def back_curly(): B.blob([(-18, 2, 9, 7), (-21, 1, -1, 6.4), (-19, 2, -9, 5), (18, 2, 9, 7), (21, 1, -1, 6.4), (19, 2, -9, 5), (-12, 3, 18, 8), (12, 3, 18, 8), (0, 3, 22, 9), (0, 6, 0, 16)], hair(), res=1.1, stiff=2.6)
@head
def back_afro(): B.blob([(0, 6, 4, 22)] + [(cos(a) * r, 3 + (i % 3), sin(a) * r + 6, 8.4) for i, a in enumerate([-.75 + j * (pi + 1.5) / 11 for j in range(12)]) for r in (22,)] + [(cos(a) * 17, -3, sin(a) * 17 + 8, 6) for a in [.1 + j * .59 for j in range(6)]], hair(), res=1.2, stiff=2.8)

# ---------------------------------------------------------------- beards, glasses
@head
def beard_full():
    hidden(); B.blob([(-15.6, -6, -5, 4.4), (15.6, -6, -5, 4.4), (-12.5, -10, -12, 6), (12.5, -10, -12, 6), (-6, -13, -17, 7), (6, -13, -17, 7), (0, -13, -20.5, 7), (0, -14, -13.6, 5), (-8, -14, -10.6, 3.6), (8, -14, -10.6, 3.6)], hair(), res=1.1, stiff=2)
@head
def beard_short():
    hidden(); B.blob([(-16.6, -5, -6, 3.2), (16.6, -5, -6, 3.2), (-13, -10, -12, 4.2), (13, -10, -12, 4.2), (-7, -13, -16, 4.8), (7, -13, -16, 4.8), (0, -13.4, -17.6, 5)], hair(), res=1, stiff=2)
@head
def beard_puff():
    hidden(); B.blob([(-15, -7, -8, 5.4), (15, -7, -8, 5.4), (-11, -11, -14, 6.4), (11, -11, -14, 6.4), (-5, -13, -18, 6.6), (5, -13, -18, 6.6), (0, -12, -22, 6.4), (-6, -15, -10.6, 3.4), (6, -15, -10.6, 3.4)], W(), res=1.1, stiff=2.4)
@head
def tash():
    for k in (-1, 1): lock([(0, -18.6, -7.4), (k * 5, -18.4, -7.6), (k * 10.4, -16.2, -9.6), (k * 12, -15, -8)], 2.5, .7, hair())
@head
def glasses():
    m = B.mat('#5a4630', .3, metal=.3)
    for k in (-1, 1): B.ring(k * 7.5, -19, -1.6, 6, .85, m, rot=(pi / 2, 0, 0)); B.tube([(k * 13.4, -18.6, -1), (k * 18, -9, 0)], .7, m)
    B.tube([(-1.8, -19.4, -1), (0, -19.8, -.2), (1.8, -19.4, -1)], .8, m)

# ---------------------------------------------------------------- hats
def dome(m, w=17, h=19, z=9, y=1): return B.lathe([(w, 0), (w * 1.02, h * .3), (w * .86, h * .72), (w * .45, h * .97), (0, h)], m, 0, y, z)
@head
def hat_straw():
    hidden(); s = B.mat('#ecc26a', .8, bump=.35, bump_size=22); o = B.lathe([(15, 0), (24, -.8), (30.5, -2.6), (31.5, -1.6), (24, 1), (15, 2)], s, 0, 0, 9.6); dome(s, 16.4, 20, 10, 0); B.lathe([(16.6, 0), (17.2, 2.4), (16.6, 5)], B.mat('#d8483a', .5), 0, 0, 10.6)
@head
def hat_cap():
    hidden(); m = hat('#2f7f45'); cap(lambda x, y, z: z > 6.5, m, R=21.6, pole=(0, 0, 1), n=6, groove=.25); B.ball(0, 0, 21.8, 2.2, m, 1, 1, .6); o = B.ball(9, -20, 6.4, 15, m, 1.25, .95, .13, rot=(.22, .1, .25))
@head
def hat_chef():
    hidden(); w = B.mat('#e6e4de', .8); B.blob([(-12, 1, 31, 8), (12, 1, 31, 8), (0, -2, 36, 9.4), (0, 1, 29, 10), (-6, -5, 33, 7), (6, -5, 33, 7)], w, res=1.2, stiff=2); B.lathe([(15.6, 0), (16.2, 5), (15.6, 15)], w, 0, 0, 12.6)
    for i in range(9): a = pi + pi * (i + .5) / 9; B.tube([(cos(a) * 16, sin(a) * 16, 14), (cos(a) * 15.4, sin(a) * 15.4, 26)], .5, B.mat('#c4cad4', .7))
@head
def hat_captain():
    hidden(); B.lathe([(16.5, 0), (20, 5), (23.4, 10), (21, 13), (10, 15), (0, 15.4)], B.mat('#e8e8ea', .7), 0, 1, 14); B.lathe([(18, 0), (18.4, 3), (18, 7)], B.mat('#2c4f86', .5), 0, .5, 9.4); B.ball(0, -16.4, 8.6, 14, B.mat('#1f2b48', .2, coat=1), 1.05, .6, .16, rot=(.35, 0, 0)); B.star(0, -20.5, 20, 5, GOLD(), depth=3, bevel=.8, rot=(-.2, 0, 0))
@head
def hat_explorer():
    hidden(); m = hat('#b98a4a'); B.lathe([(15, 0), (24, -1), (30, -.4), (30.6, .8), (24, 1), (15, 2)], m, 0, 0, 9.6); B.lathe([(16.4, 0), (16.6, 7), (14.6, 15), (11, 19), (5, 17.4), (0, 16.4)], m, 0, 0, 10); B.lathe([(16.8, 0), (17.2, 2.4), (16.8, 5)], B.mat('#5a3a26', .5), 0, 0, 10.6)
@head
def hat_turban():
    hidden(); m = hat('#fff4e0'); B.lathe([(19.6, 0), (22, 5), (20.6, 13), (13, 19), (0, 21)], m, 0, 1, 5.4)
    for k in (-1, 1):
        for i in range(4): z = 7 + i * 3.4; w = 22.4 - i * 2.2; B.tube([(k * w * .97, 0, z - 1), (k * w * .62, -w * .72, z + 2.4), (0, -w * .9, z + 6.4), (-k * w * .5, -w * .62, z + 9.4 - i * .5)], [2.6, 2.7, 2.5, 1.4], m)
    B.ball(0, -22, 13.4, 4, B.mat('#2fa0d0', .1, coat=1), .85, .5, 1.1); B.ring(0, -21.6, 13.4, 4, .9, GOLD(), rot=(pi / 2, 0, 0), sx=.88, sz=1)
def hard(lamp):
    hidden(); m = B.mat('#f5b020', .42, coat=.3); dome(m, 20.6, 22, 7.6, .5); B.lathe([(20, 0), (24, -.3), (24.4, 1.4), (20, 2.4)], m, 0, -1, 7.4)
    for x in (-7, 0, 7): B.tube([(x * .9, -19.6, 13), (x, -14, 24 - abs(x) * .2), (x, 0, 29.6 - abs(x) * .35), (x, 12, 25)], 1.6, m)
    if lamp: B.cyl(0, -20.5, 15.6, 6.4, 5, B.mat('#8f98a6', .3, metal=.7), rot=(pi / 2, 0, 0)); B.ball(0, -22.6, 15.6, 5, B.mat('#fff6c4', .2, glow=.55), 1, .4, 1)
@head
def hat_miner(): hard(True)
@head
def hat_hard(): hard(False)
@head
def hat_beanie():
    hidden(); m = hat('#e87a30'); cap(lambda x, y, z: z > 6, m, R=21.8, pole=(0, 0, 1), n=24, groove=.6); w = B.mat('#fff1d0', .8)
    for i in range(30): a = 2 * pi * i / 30; B.tube([(cos(a) * 21.4, sin(a) * 20, 5.2), (cos(a) * 21.8, sin(a) * 20.4, 12)], 2.3, w)
    B.rough(B.ball(0, 0, 26.5, 6, w), .7, .5, 2)
@head
def hat_leaves():
    hidden()
    for i, a in enumerate((-1.15, -.72, -.36, 0, .36, .72, 1.15)): o = B.ball(sin(a) * 19, -9 + abs(a) * 4, 12 + cos(a) * 7, 8, B.mat('#58b04a' if i % 2 else '#93d26c', .4, coat=.4), .5, .22, 1.1, rot=(-.15, a * .85, 0))
    B.tube([(-19, -6, 9), (-10, -16.5, 12.6), (0, -18.6, 13.6), (10, -16.5, 12.6), (19, -6, 9)], 1.3, B.mat('#7a5a32', .7))
    for x in (-12, 12, 3): B.ball(x, -17, 13, 2.3, B.mat('#e8342e', .2, coat=1))
@head
def hat_flowers():
    hidden(); B.tube([(-19, -4, 9), (-10, -16.5, 13), (0, -18.6, 14.4), (10, -16.5, 13), (19, -4, 9)], 1.5, B.mat('#6cb04a', .6))
    for i, a in enumerate((-1.02, -.5, 0, .5, 1.02)):
        x, y, z = sin(a) * 17, -19 + abs(a) * 7, 12 + cos(a) * 4; m = B.mat('#f59cc0' if i % 2 == 0 else '#ffffff', .5, soft=.2)
        for k in range(5): q = k * 2 * pi / 5; B.ball(x + cos(q) * 3, y, z + sin(q) * 3, 2.5, m, 1, .6, 1)
        B.ball(x, y - 1.4, z, 2, B.mat('#ffd23e', .4))
@head
def hat_racer():
    hidden(); m = B.tint('hat', '#ffffff', rough=.2, coat=1); cap(lambda x, y, z: z > -11 and not (y < 0 and abs(x) < 15 and z < 7.6), m, R=22.6, pole=(0, .2, 1), groove=0, thick=3.4)
    B.tube([(0, -20.4, 10), (0, -14, 19), (0, 0, 23.4), (0, 14, 18)], 3, B.mat('#e23a30', .2, coat=1)); B.tube([(-20.6, -9, 7), (-12, -19.4, 10.4), (0, -22, 11), (12, -19.4, 10.4), (20.6, -9, 7)], 1.8, B.mat('#e23a30', .2, coat=1))
@head
def hat_crown():
    hidden(); g = B.mat('#f7c634', .25, metal=.5); n = 5
    B.lathe([(16.2, 0), (16.8, 2.5), (16.2, 5)], g, 0, 0, 12); pts = []
    for i in range(40): a = 2 * pi * i / 40; pts.append(a)
    vs, fs = [], []
    for i, a in enumerate(pts): h = 5 + 10 * abs(((i / 40 * 8) % 1) - .5) * 2; vs += [(cos(a - pi / 2) * 16, sin(a - pi / 2) * 16, 15), (cos(a - pi / 2) * (16.4 + h * .1), sin(a - pi / 2) * (16.4 + h * .1), 15 + h)]
    for i in range(40): j = (i + 1) % 40; fs.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
    me = bpy.data.meshes.new('cr'); me.from_pydata(vs, [], fs); o = B._add(me, g, False); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = 1.8; b = o.modifiers.new('b', 'BEVEL'); b.width = .5; b.segments = 2
    for i in range(8): a = 2 * pi * i / 8 - pi / 2; B.ball(cos(a) * 18, sin(a) * 18, 31, 2.2, g)
    for x, c in ((-9.4, '#e8342e'), (0, '#2fa0e0'), (9.4, '#e8342e')): B.ball(x, -(16.8 ** 2 - x * x) ** .5 - .4, 14.6, 2.3, B.mat(c, .1, coat=1), 1, .6, 1)
@head
def hat_beret(): hidden(); m = hat('#d8483a'); B.lathe([(17.4, 0), (22.5, 4), (25.6, 9), (22, 15), (10, 18), (0, 18.4)], m, -1.5, 0, 9.4, rot=(0, -.13, 0)); B.tube([(2, 0, 27), (3.4, 0, 32)], 1.3, m); B.lathe([(17.6, 0), (18.2, 1.4), (17.6, 3)], m, 0, 0, 8.6)
@head
def hat_scarf():
    hidden(); m = hat('#9a74cc'); cap(lambda x, y, z: z > -19 and not (y < 0 and (x / 14.8) ** 2 + ((z + .6) / 16.4) ** 2 < 1), m, R=22.4, pole=(0, .5, 1), n=5, groove=.35, thick=3, smooth=2)
    for q in (0, 1): B.tube([(-18, -4, -9 - q * 4), (-9, -14, -18.6 - q * 3.4), (3, -15, -20.4 - q * 3), (15, -9, -14 - q * 5)], 2.6, m)
@head
def scarf_back(): B.lathe([(20, -28), (24, -18), (22.5, 0), (18, 12)], B.tint('hat', '#9a74cc'), 0, 5, 0).scale = (1, .5, 1)
@head
def scarf_drape():
    m = B.tint('hat', '#9a74cc'); o = B.lathe([(19, -29), (21, -25), (18, -17), (13, -11)], m, 0, 0, 0); o.scale = (1, .8, 1)
    for q in range(3): B.tube([(-18, -6, -15 - q * 4), (-8, -15.6, -22 - q * 3), (6, -15.6, -23.4 - q * 2.2), (17, -8, -18 - q * 3)], 1.7, m)

# ---------------------------------------------------------------- bodies
TOP = lambda: B.tint('top', '#3f9ad0', rough=.65, bump=.06, bump_size=40)
TEE = [(0, 19.4), (12, 19.4), (15, 21.6), (15.2, 28), (14.6, 38), (14.4, 45), (11, 50.4), (5.4, 53), (0, 53.4)]
DRESS = [(0, 14), (17, 14), (20.6, 15.4), (18.6, 23), (15, 31), (14, 38), (14.2, 45), (11, 50.4), (5.4, 53), (0, 53.4)]
ROBE = [(0, 4), (16, 4), (19.4, 5.4), (17.8, 16), (15.2, 31), (14.2, 38), (14.4, 45), (11, 50.4), (5.4, 53), (0, 53.4)]
D = .74
def fat(o): o.scale = (1, D, 1); return o
def radius(prof, z):
    q = [p for p in prof if p[0] > 0]
    for (a, b), (c, d) in zip(q, q[1:]):
        if b <= z <= d: return a + (c - a) * (z - b) / max(.01, d - b)
    return q[-1][0]
def on(prof, x, z, out=0.): r = radius(prof, z) + out; return -math.sqrt(max(.5, r * r - x * x)) * D
def trunk(prof, m): o = B.ball(0, 0, 72, 21, B.mat('#888888')); o['ghost'] = 1; return fat(B.lathe(prof, m))
def panel(prof, xw, z0, z1, m, out=.7, thick=1.2, corner=2.5):
    """A piece of cloth that lies on the front of the body: xw(z) half as wide as it is at the height z."""
    vs, fs, n, k = [], [], 18, 18
    for i in range(k + 1):
        z = z0 + (z1 - z0) * i / k; w = xw(z)
        e = min(z - z0, z1 - z); w -= corner - math.sqrt(max(0, corner ** 2 - (corner - e) ** 2)) if e < corner else 0
        for j in range(n + 1): x = -w + 2 * w * j / n; vs.append((x, on(prof, x, z, out), z))
    for i in range(k):
        for j in range(n): a = i * (n + 1) + j; fs.append((a, a + 1, a + n + 2, a + n + 1))
    me = bpy.data.meshes.new('p'); me.from_pydata(vs, [], fs); me.update(); o = B._add(me, m); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = thick; s.offset = 0; b = o.modifiers.new('b', 'BEVEL'); b.width = .4; b.segments = 2; return o
def button(prof, x, z, m, r=1.5): B.ball(x, on(prof, x, z, .5), z, r, m, 1, .5, 1)
def band(prof, z, h, m, out=.5): q = [(radius(prof, z + h * i / 4) + out * (1 if 0 < i < 4 else .2), z + h * i / 4) for i in range(5)]; return fat(B.lathe(q, m))
@body
def body_tee(): trunk(TEE, TOP()); band(TEE, 19.8, 2.6, TOP(), .5); fat(B.ring(0, 0, 51.2, 8.6, 1.4, TOP()))
@body
def body_stripes(): trunk(TEE, TOP()); [band(TEE, 22 + i * 8, 4, B.mat('#fff6e4', .65), .35) for i in range(4)]
@body
def body_dots(): trunk(TEE, TOP()); [B.ball(x, on(TEE, x, z, .1), z, 2, B.mat('#fffbe4', .6), 1, .35, 1) for x, z in ((-8, 44), (2, 46), (10, 41), (-3, 37), (-11, 33), (5, 31), (12, 27), (-5, 26), (1, 22.6), (-12, 23))]; fat(B.ring(0, 0, 51.2, 8.6, 1.4, B.mat('#fffbe4', .6)))
@body
def body_dress(): trunk(DRESS, TOP()); band(DRESS, 30, 3.6, B.tint('belt', '#c07a2a'), .7); band(DRESS, 15.4, 3, B.tint('hem', '#ffd8a0'), .5); fat(B.ring(0, 0, 51, 8.8, 1.5, B.tint('hem', '#ffd8a0')))
@body
def body_robe(): trunk(ROBE, TOP()); band(ROBE, 30, 4, B.tint('hem', '#d8b0f0'), .7); band(ROBE, 6, 3.4, B.tint('hem', '#d8b0f0'), .5); panel(ROBE, lambda z: 1.5, 9, 51, B.tint('belt', '#5a3a86'), .3, .9, 1)
@body
def body_apron():
    trunk(TEE, TOP()); a = B.tint('apron', '#ffffff', rough=.7); panel(TEE, lambda z: 12 if z < 33 else 12 - min(1, (z - 33) / 2.4) * 3.4, 17.6, 45.6, a, .9)
    for k in (-1, 1): B.tube([(k * 7.6, on(TEE, k * 7.6, 45, .6), 44.6), (k * 7, on(TEE, k * 7, 49, .8), 49), (k * 5, -5, 53)], 1, a)
    panel(TEE, lambda z: 6, 22.4, 29.4, a, 1.7, .9, 1.4)
@body
def body_coat():
    trunk(TEE, TOP()); panel(TEE, lambda z: .7, 20.6, 46, B.tint('belt', '#2f5a86'), .25, .7, .4); [button(TEE, 4, z, B.mat('#ffe39a', .3, metal=.4)) for z in (39, 32, 25)]
    for k in (-1, 1): B.flat([(k * .3, 43.5), (k * 8.6, 47.5), (k * 8, 53), (k * 2.4, 51.4)], 1.8, W(), y=-10.6, bevel=.5, rot=(-.16, 0, 0)); panel(TEE, lambda z: 3.3, 23.4, 26.6, TOP(), .8, .9, 1).location.x = k * 8.6
@body
def body_chef():
    trunk(TEE, B.tint('top', '#fdfdfa', rough=.65)); [button(TEE, x, z, B.mat('#6f7686', .3), 1.6) for x in (-4.6, 4.6) for z in (40, 33, 26)]; B.tube([(-1, on(TEE, -1, 48, .1), 48), (-9, on(TEE, -9, 36, .1), 36), (-8.4, on(TEE, -8.4, 21, .1), 21)], .55, B.mat('#c9ced8', .6)); band(TEE, 19.8, 2.4, B.tint('top', '#fdfdfa', rough=.65), .5)
@body
def body_overall():
    trunk(TEE, TOP()); l = B.tint('legs', '#4a78b8', rough=.7); band(TEE, 19.4, 12, l, .9); panel(TEE, lambda z: 8.8, 28, 43, l, 1., 1.4); panel(TEE, lambda z: 4.6, 31, 38, l, 2., 1, 1.6)
    for k in (-1, 1): B.tube([(k * 7, on(TEE, k * 7, 42, 1), 41), (k * 8.8, on(TEE, k * 8.8, 48, 1), 48), (k * 7.6, -3, 53)], 1.5, l); button(TEE, k * 7, 40.6, GOLD(), 1.9)
@body
def body_vest():
    trunk(TEE, TOP()); band(TEE, 19.8, 2.2, TOP(), .5); panel(TEE, lambda z: .5 + max(0, (z - 35)) * .42, 35, 52.4, B.mat('#fff3dc', .7), .35, .8, .3); [button(TEE, 0, z, B.mat('#ffe39a', .3, metal=.4), 1.3) for z in (31, 25.4)]
    for k in (-1, 1): B.tube([(k * .6, on(TEE, 0, 35, .7), 35), (k * 4.2, on(TEE, 4, 44, .9), 44), (k * 7.6, on(TEE, 7, 50, .9), 51)], 1.1, TOP())
@body
def extra_neck(): B.flat([(-9.4, 52), (9.4, 52), (0, 42)], 2.4, B.mat('#e2402f', .6), y=-10.8, bevel=.9, rot=(-.12, 0, 0)); B.ball(0, -12.4, 50, 2.6, B.mat('#e2402f', .6), 1.2, .8, .9)
@body
def extra_shawl(): m = B.tint('shawl', '#f2b0c0', rough=.8, bump=.3, bump_size=30); panel(TEE, lambda z: 3 + (z - 32) * 1.05 if z < 43 else 15.2 - (z - 43) * .45, 32, 54, m, 1.4, 1.6, 1.); fat(B.ring(0, 0, 51, 9.4, 2, m))
@body
def extra_bag(): B.tube([(-11, -6, 50), (-3, on(TEE, -3, 40, 1), 41), (9, on(TEE, 9, 28, 1), 28)], 1.5, B.mat('#5a3a26', .5)); B.box(13, -9.4, 22.6, 13, 5, 11.4, B.mat('#8a5630', .5), 2.2); B.box(13, -11.6, 25.6, 13.6, 2, 6.4, B.mat('#a26a3c', .5), 1.2); B.ball(13, -13, 23.4, 1.3, GOLD())
@body
def extra_tape():
    for k, x in ((-1, -9), (1, 9)): B.tube([(k * 7.6, -5, 52.6), (x, on(DRESS, x, 44, 1), 44), (x + k * .6, on(DRESS, x, 34, 1.4), 34), (x - k * 2, on(DRESS, x, 25, 1.4), 26 + k)], 1.7, B.mat('#ffd83e', .5))

# ---------------------------------------------------------------- hand, shoe, wing: placed by the kit round their own middle
def small(f): P['pe_' + f.__name__] = (f, (-14, -12, 14, 12), 6.); return f
@small
def hand(): B.ball(0, 0, 0, 4.7, skin(), 1, .9, 1.05); B.ball(-3.4, -1.6, 2, 2, skin(), 1, 1, 1.3, rot=(0, -.6, 0))
@small
def shoe(): m = B.tint('shoe', '#6a3f22', rough=.35, coat=.3); B.ball(0, 0, .4, 7.4, m, 1, .9, .62); B.ball(-2.4, 1, 2.6, 4.6, m, 1, .9, .8); B.box(0, 0, -3.4, 14.4, 10, 2, B.mat('#f3e6cf', .7), 1)
@head
def wing():
    m = B.tint('wings', '#d6f0ff', rough=.12, coat=1, soft=.1)
    for z, a, l, w in ((8, .82, 21, 11.4), (-6, 2.0, 15, 8.6)): o = B.ball(sin(a) * l * .92, 0, z * .4 + cos(a) * l * .92, l, m, w / l, .1, 1, rot=(0, a, 0)); B.tube([(0, -1.6, z * .3), (sin(a) * l * .9, -2.4, z * .4 + cos(a) * l * .9), (sin(a) * l * 1.6, -1.4, z * .4 + cos(a) * l * 1.6)], [.9, .7, .3], B.mat('#ffffff', .3))

if __name__ == '__main__':
    out, want = sys.argv[1], [n for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else P) if n]
    for n in want: n = n if n in P else 'pe_' + n; f, box, px = P[n]; B.render(n, f, out, box=box, px=px * float(os.environ.get('Q', '1')), outline=1.0 if box is not HEAD else .9); print(n, flush=True)
