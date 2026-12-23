"""Puts the rendered pictures into atlases for the game: python tools/boards/pack.py <folder with .png and .json> <name of the atlas> [size 2048] [scale 1]
Writes assets/ui/boards/<name>.webp (…_2.webp if one is not enough) and <name>.json: { files, px, pics: { name: [[zone=its colour, file, x, y, w, h, left, top], …] } }; left, top: units from the middle of the thing."""
import json, os, sys
from PIL import Image
src, name = sys.argv[1], sys.argv[2]; SIZE = int(sys.argv[3]) if len(sys.argv) > 3 else 2048; K = float(sys.argv[4]) if len(sys.argv) > 4 else 1.
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/ui/boards'); os.makedirs(dst, exist_ok=True); parts = []
for f in sorted(os.listdir(src)):
    if not f.endswith('.json'): continue
    n = f[:-5]; j = json.load(open(os.path.join(src, f)))
    for z in [None] + j['zones']:
        im = Image.open(os.path.join(src, n + ('@' + z if z else '') + '.png')).convert('RGBA'); px = j['px']
        if K != 1: im = im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS); px *= K
        b = im.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
        if not b: continue
        parts.append([n, z + '=' + j['tints'][z] if z else '', im.crop(b), px, j['box'][0] + b[0] / px, -j['box'][3] + b[1] / px])
parts.sort(key=lambda p: -p[2].height); pages, pics = [], {}
for n, z, im, px, l, t in parts:
    w, h = im.width + 2, im.height + 2
    for i, (pg, shelves) in enumerate(pages):
        for s in shelves:
            if s[1] >= h and s[2] + w <= SIZE: break
        else:
            y = shelves[-1][0] + shelves[-1][1] if shelves else 0
            if y + h > SIZE: continue
            s = [y, h, 0]; shelves.append(s)
        break
    else: pages.append((Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0)), [])); i = len(pages) - 1; s = [0, h, 0]; pages[i][1].append(s)
    pages[i][0].paste(im, (s[2] + 1, s[0] + 1)); pics.setdefault(n, []).append([z, i, s[2] + 1, s[0] + 1, im.width, im.height, round(l, 2), round(t, 2), round(px, 3)]); s[2] += w
files = []
for i, (pg, shelves) in enumerate(pages):
    H = shelves[-1][0] + shelves[-1][1]; W = max(s[2] for s in shelves); f = name + (f'_{i + 1}' if i else '') + '.webp'; pg.crop((0, 0, W, H)).save(os.path.join(dst, f), quality=88, method=6, alpha_quality=92); files.append(f); print(f, W, H, os.path.getsize(os.path.join(dst, f)) // 1024, 'KB')
for v in pics.values(): v.sort(key=lambda p: p[0])
json.dump({'files': files, 'pics': dict(sorted(pics.items()))}, open(os.path.join(dst, name + '.json'), 'w'), separators=(',', ':'))
print(len(pics), 'pictures')
