"""Color-corrects the enhanced lodge photos and exports web sizes.
usage: python3 grade.py <folder of enhanced photos> <output folder>"""
import json, sys, numpy as np
from pathlib import Path
from multiprocessing import Pool
from PIL import Image, ImageFilter

# wb: how far to pull the table linens to white. lift: brighten midtones. con: contrast.
# sat: color strength. cool/warm nudges come after. grain hides smoothing.
P = {
 'exterior':   dict(wb=.20, lift=1.32, con=.10, sat=1.08, warm=.015),
 'wisteria':   dict(wb=.10, lift=1.00, con=.04, sat=1.04),
 'goldChairs': dict(wb=.10, lift=1.00, con=.05, sat=1.04),
 'mainHall':   dict(wb=.75, lift=1.24, con=.08, sat=1.06, warm=.015),
 'westHall':   dict(wb=.85, lift=1.50, con=.20, sat=1.10, warm=.02),
 'evening':    dict(wb=.48, lift=1.32, con=.06, sat=.88),
 'firstDance': dict(wb=.20, lift=1.05, con=.0, sat=1.00),
 'centerpiece':dict(wb=.30, lift=1.10, con=.0, sat=.97),
 'cake':       dict(wb=.36, lift=1.14, con=.04, sat=.80),
 'aisle':      dict(wb=.15, lift=1.14, con=-.03, sat=.92),
 'fog':        dict(wb=.12, lift=1.26, con=.03, sat=.94),
 'stage':      dict(wb=.30, lift=1.02, con=.04, sat=.84),
 'crowd':      dict(wb=.80, lift=1.26, con=.05, sat=.98, warm=.015),
 'casino':     dict(wb=.42, lift=1.16, con=.02, sat=.94),
 'violet':     dict(wb=.12, lift=1.26, con=.04, sat=.72),
 'chairs':     dict(wb=.70, lift=1.14, con=.02, sat=1.00, warm=.015),
 'navyGold':   dict(wb=.60, lift=1.16, con=.06, sat=1.02, warm=.01),
 'blackGold':  dict(wb=.30, lift=1.12, con=.10, sat=.95),
 'sparklers':  dict(wb=0, lift=1.08, con=.12, sat=.0, warm=.012, grain=.018),
 'archive':    dict(wb=0, lift=1.02, con=.0, sat=.0, warm=.012, grain=.022),
}
# Upright crops for phone screens: how far across the photo to look, in percent.
# Keep these in step with the hero positions in src/pages.mjs.
TALL = {'exterior': 35, 'fog': 50, 'navyGold': 30, 'archive': 50}
SIZES, LONG_EDGE = (640, 1200, 2000), 2800
lum = lambda a: a @ np.array([.2126, .7152, .0722], np.float32)

def blur(l, r):
    s = max(1, int(r // 6)); im = Image.fromarray((np.clip(l, 0, 1) * 255 + .5).astype(np.uint8))
    small = im.resize((im.width // s, im.height // s), Image.BOX)
    return np.asarray(small.filter(ImageFilter.GaussianBlur(r / s)).resize(im.size, Image.BICUBIC), np.float32) / 255

def one(job):
    src, out = job; k = src.stem; p = P[k]
    im = Image.open(src).convert('RGB')
    f = min(1, LONG_EDGE / max(im.size))
    im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    a = np.asarray(im, np.float32) / 255
    l = lum(a)
    # white balance from bright, unclipped areas (linens)
    lo, hi = np.percentile(l, [82, 98]); m = (l > lo) & (l < hi) & (a.max(2) < .985)
    c = a[m].mean(0); g = (c.mean() / c) ** p['wb']; g /= g @ np.array([.2126, .7152, .0722])
    a = np.clip(a * g, 0, 1)
    a = a ** (1 / p['lift'])
    a = a + p['con'] * (a * a * (3 - 2 * a) - a) * 1.6          # gentle S-curve
    l = lum(a); a = l[..., None] + (a - l[..., None]) * p['sat']
    w = p.get('warm', 0); a = a * np.array([1 + w, 1, 1 - w])
    # local contrast, then fine sharpening, on brightness only
    l = lum(a).astype(np.float32); W = im.width
    d = .14 * (l - blur(l, W / 45)) + .30 * np.clip(l - blur(l, 1.6), -.05, .05)
    n = np.random.default_rng(7).normal(0, p.get('grain', .009), l.shape) * (1 - np.abs(2 * l - 1) ** 2)
    a = np.clip(a + (d + n)[..., None], 0, 1)
    im = Image.fromarray((a * 255 + .5).astype(np.uint8))
    widths = [s for s in SIZES if s < im.width * .9] + [im.width]
    for s in widths:
        z = im if s == im.width else im.resize((s, round(im.height * s / im.width)), Image.LANCZOS)
        z.save(out / f'{k}-{s}.webp', quality=82 if s < 1600 else 76, method=5)
    if k in TALL:
        w = round(im.height * .68); x = round((im.width - w) * TALL[k] / 100)
        z = im.crop((x, 0, x + w, im.height)); z.thumbnail((1200, 1700), Image.LANCZOS)
        z.save(out / f'{k}-tall.webp', quality=78, method=5)
    if k == 'mainHall':  # link previews on social sites want a JPEG
        im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS).save(out / 'share.jpg', quality=86, progressive=True)
    return k, dict(w=im.width, h=im.height, widths=widths)

if __name__ == '__main__':
    src, out = map(Path, sys.argv[1:3]); out.mkdir(parents=True, exist_ok=True)
    with Pool(5) as pool:
        sizes = dict(pool.imap(one, [(src / f'{k}.jpg', out) for k in P]))
    (out.parent / 'src' / 'photo-sizes.json').write_text(json.dumps(sizes, indent=1))
    print(len(sizes), 'photos')
