# make_icons.mjs calls this: pictures from the browser (PNG) into small WebP files; the browser writes the see-through part without loss, which doubles the size.
# python3 pack.py <folder of .png> <folder for .webp>        needs Pillow
import glob, os, sys
from PIL import Image
for f in glob.glob(os.path.join(sys.argv[1], '*.png')):
    Image.open(f).convert('RGBA').save(os.path.join(sys.argv[2], os.path.basename(f)[:-4] + '.webp'), 'WEBP', quality=82, alpha_quality=20, method=6)
