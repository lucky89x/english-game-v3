"""(25/12) The last hand on the pictures of tools/worldmap/build_worldmap.py: a soft brush (Kuwahara filter: flat strokes, crisp edges), a warm light from the upper left, deeper colours; written as .webp.
Run: python3 tools/worldmap/paint.py <folder of the rendered .png> <out folder: assets/ui> [width of the map]"""
import sys, os, glob
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance
def box(a, r):
    c = np.cumsum(np.cumsum(np.pad(a, ((r + 1, r), (r + 1, r)) + ((0, 0),) * (a.ndim - 2), 'edge'), 0), 1); k = 2 * r + 1; return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / k ** 2
def kuwahara(im, r):
    """each spot takes the calmest of the four squares that touch it"""
    a = im.astype(np.float64); g = a.mean(2); m, v = box(a, r), box(g * g, r) - box(g, r) ** 2; H, W = g.shape; best = np.full((H, W), 1e18); out = a.copy(); yy, xx = np.mgrid[0:H, 0:W]
    for dy in (-r, r):
        for dx in (-r, r): y, x = np.clip(yy + dy, 0, H - 1), np.clip(xx + dx, 0, W - 1); q = v[y, x]; t = q < best; best[t] = q[t]; out[t] = m[y, x][t]
    return out
src, dst, width = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 1600
for f in sorted(glob.glob(src + '/world_*.png')):
    im = Image.open(f).convert('RGB'); a = np.asarray(im); big = f.endswith('world_map.png'); k = kuwahara(a, 2 if big else 1); a = a * 0.6 + k * 0.4; H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]
    lum = a.mean(2, keepdims=True); glow = np.asarray(Image.fromarray(np.clip((lum[..., 0] - 170) * 3, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(W / 90)), float)[..., None] / 255; a = a + (255 - a) * glow * 0.10 * np.array([1, 0.95, 0.85])          # bright things shine a little
    warm = np.clip(1 - np.hypot(xx / W - 0.1, yy / H + 0.05) / 1.25, 0, 1)[..., None]; a = a * (1 + warm * np.array([0.05, 0.03, -0.03])); vig = np.clip(np.hypot((xx / W - 0.5) * 1.25, (yy / H - 0.5) * 1.2) - 0.62, 0, 1)[..., None]; a = a * (1 - vig * 0.55 * np.array([1, 0.92, 0.7]))
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); im = ImageEnhance.Color(im).enhance(1.12); im = ImageEnhance.Contrast(im).enhance(1.04); w = width if big else 480; im = im.resize((w, round(w * H / W)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 60, 2)); out = os.path.join(dst, os.path.basename(f)[:-4] + '.webp'); im.save(out, quality=80 if big else 78, method=6); print(out, os.path.getsize(out) // 1024, 'KB')
