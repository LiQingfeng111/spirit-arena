"""Generate dark-gold fantasy launcher icons and the strawberry-bear mail avatar.

Pure Pillow + numpy, supersampled for smooth antialiasing. No external assets.
Run: python tools/make_icons.py
"""
import math
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = 4  # supersample factor


def hexrgb(h):
    if isinstance(h, tuple):
        return h
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def radial_bg(size, inner, outer, center=(0.5, 0.42)):
    y, x = np.mgrid[0:size, 0:size]
    dx = (x / size - center[0]) * 1.15
    dy = (y / size - center[1]) * 1.15
    t = np.clip(np.sqrt(dx * dx + dy * dy) / 0.72, 0, 1) ** 0.85
    a = np.array(hexrgb(inner), dtype=np.float32)
    b = np.array(hexrgb(outer), dtype=np.float32)
    arr = (a[None, None, :] * (1 - t[..., None]) + b[None, None, :] * t[..., None]).astype(np.uint8)
    return Image.fromarray(arr, 'RGB').convert('RGBA')


def grad_circle(draw, box, c_top, c_bot, outline=None, width=0):
    x0, y0, x1, y1 = box
    w, h = int(x1 - x0), int(y1 - y0)
    if w <= 0 or h <= 0:
        return
    yy = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    a = np.array(hexrgb(c_top), dtype=np.float32)
    b = np.array(hexrgb(c_bot), dtype=np.float32)
    arr = (a * (1 - yy) + b * yy).astype(np.uint8)
    arr = np.repeat(arr, w, axis=1)
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, w - 1, h - 1), fill=255)
    return arr, mask


def paste_grad_ellipse(canvas, box, c_top, c_bot, outline=None, width=0):
    x0, y0, x1, y1 = [int(v) for v in box]
    w, h = max(1, x1 - x0), max(1, y1 - y0)
    yy = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    a = np.array(hexrgb(c_top), dtype=np.float32)
    b = np.array(hexrgb(c_bot), dtype=np.float32)
    arr = (a * (1 - yy) + b * yy).astype(np.uint8)
    arr = np.repeat(arr, w, axis=1)
    layer = Image.fromarray(arr, 'RGB').convert('RGBA')
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, w - 1, h - 1), fill=255)
    layer.putalpha(mask)
    canvas.alpha_composite(layer, (x0, y0))
    if outline and width:
        d = ImageDraw.Draw(canvas)
        d.ellipse((x0, y0, x1, y1), outline=hexrgb(outline), width=width)


def draw_bear(img, cx, cy, scale, holding_coin=False, transparent=False):
    """Draw original strawberry-scented pink plush teddy bear mascot."""
    d = ImageDraw.Draw(img)
    gold = hexrgb('#E8C37A')
    gold_hi = hexrgb('#FFF0BF')
    dark = hexrgb('#6F2B47')
    rose = hexrgb('#A83E66')
    cream = hexrgb('#FFF0E2')

    def P(dx, dy):
        return (cx + dx * scale, cy + dy * scale)

    def E(dx0, dy0, dx1, dy1, top, bot, outline=dark, ow=10):
        bx = (P(dx0, dy0)[0], P(dx0, dy0)[1], P(dx1, dy1)[0], P(dx1, dy1)[1])
        paste_grad_ellipse(img, bx, top, bot, outline=outline, width=max(1, int(ow * scale)))

    # body (only for mail avatar)
    if holding_coin:
        E(-74, 62, 74, 180, '#F6A0B8', '#D8638A', dark, 10)
        E(-30, 96, 30, 148, '#FFE3D0', '#F4C5B4', dark, 6)
        # strawberry belly patch
        bx = [P(-18, 114), P(18, 114), P(0, 143)]
        d.polygon(bx, fill=hexrgb('#E84C6E'), outline=dark, width=max(1, int(4 * scale)))
        # arms
        E(-108, 76, -52, 134, '#F6A0B8', '#D8638A', dark, 9)
        E(52, 76, 108, 134, '#F6A0B8', '#D8638A', dark, 9)
        # gold infinite coin
        E(-44, 78, 44, 158, '#FFE9A8', '#C98A2E', '#6B4A1B', 8)
        E(-34, 88, 34, 148, '#FFF3C9', '#E6B65C', gold, 5)
        # infinity sign on coin
        pts = []
        for i in range(65):
            t = i / 64 * 2 * math.pi
            x = 20 * math.sin(t)
            y = 9 * math.sin(2 * t)
            pts.append(P(x, 118 - y))
        d.line(pts, fill=hexrgb('#8A5718'), width=max(2, int(7 * scale)), joint='curve')

    # ears
    E(-104, -118, -40, -54, '#F6A0B8', '#D8638A', dark, 10)
    E(40, -118, 104, -54, '#F6A0B8', '#D8638A', dark, 10)
    E(-88, -102, -54, -68, '#F06A86', '#D94B70', rose, 5)
    E(54, -102, 88, -68, '#F06A86', '#D94B70', rose, 5)

    # head
    E(-96, -96, 96, 88, '#F9AFC3', '#D9658B', dark, 11)
    # gold outer rim highlight on head
    d.arc((P(-96, -96)[0], P(-96, -96)[1], P(96, 88)[0], P(96, 88)[1]),
          start=200, end=340, fill=gold_hi, width=max(1, int(4 * scale)))

    # strawberry leaf crown
    leaf = hexrgb('#4FA85B')
    leaf_dark = hexrgb('#2C6E3B')
    leaves = [
        [P(-6, -92), P(-44, -126), P(-12, -132), P(2, -104)],
        [P(-4, -92), P(0, -142), P(22, -132), P(8, -100)],
        [P(4, -92), P(48, -124), P(40, -100), P(10, -96)],
    ]
    for poly in leaves:
        d.polygon(poly, fill=leaf, outline=leaf_dark, width=max(1, int(4 * scale)))
    # stem
    d.line([P(2, -104), P(10, -142)], fill=gold, width=max(2, int(6 * scale)))

    # cream muzzle
    E(-52, 6, 52, 72, '#FFF5EA', '#F1D2C4', dark, 7)
    # eyes
    E(-56, -44, -30, -18, '#2A1624', '#180C16', dark, 3)
    E(30, -44, 56, -18, '#2A1624', '#180C16', dark, 3)
    # eye sparkle
    d.ellipse((P(-50, -40)[0], P(-50, -40)[1], P(-42, -32)[0], P(-42, -32)[1]), fill=(255, 255, 255, 255))
    d.ellipse((P(36, -40)[0], P(36, -40)[1], P(44, -32)[0], P(44, -32)[1]), fill=(255, 255, 255, 255))
    # nose
    E(-14, 10, 14, 30, '#5B233B', '#3C1427', dark, 3)
    # smile
    d.arc((P(-24, 24)[0], P(-24, 24)[1], P(0, 52)[0], P(0, 52)[1]), 20, 160, fill=dark, width=max(2, int(5 * scale)))
    d.arc((P(0, 24)[0], P(0, 24)[1], P(24, 52)[0], P(24, 52)[1]), 20, 160, fill=dark, width=max(2, int(5 * scale)))
    # strawberry seeds on cheeks & forehead
    seed = hexrgb('#FFE7A8')
    for sx, sy in [(-70, -4), (-62, 16), (70, -4), (62, 16), (-28, -74), (0, -80), (28, -74)]:
        p = P(sx, sy)
        r = max(1, int(3.2 * scale))
        d.ellipse((p[0] - r, p[1] - r, p[0] + r, p[1] + r), fill=seed)


def make_app_icon(out_path):
    N = 512 * S
    img = radial_bg(N, '#33234F', '#0B0918')
    d = ImageDraw.Draw(img)
    cx = cy = N // 2

    # subtle gold rays
    ray_layer = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    rd = ImageDraw.Draw(ray_layer)
    for k in range(16):
        ang = k * math.pi / 8
        pts = [(cx, cy),
               (cx + math.cos(ang - 0.045) * N, cy + math.sin(ang - 0.045) * N),
               (cx + math.cos(ang + 0.045) * N, cy + math.sin(ang + 0.045) * N)]
        rd.polygon(pts, fill=(232, 195, 122, 12))
    img.alpha_composite(ray_layer)

    # outer double gold frame
    m = int(24 * S)
    d.rounded_rectangle((m, m, N - m, N - m), radius=int(56 * S), outline=hexrgb('#C6933F'), width=int(8 * S))
    d.rounded_rectangle((m + int(16 * S), m + int(16 * S), N - m - int(16 * S), N - m - int(16 * S)),
                        radius=int(44 * S), outline=hexrgb('#E8C37A'), width=int(3 * S))
    # corner L ornaments
    cm = int(38 * S)
    L = int(44 * S)
    for sx, sy, dx, dy in [(1, 1, 1, 1), (-1, 1, -1, 1), (1, -1, 1, -1), (-1, -1, -1, -1)]:
        x = cm if sx == 1 else N - cm
        y = cm if sy == 1 else N - cm
        d.line([(x, y + dy * L), (x, y), (x + dx * L, y)], fill=hexrgb('#FFF0BF'), width=int(6 * S))

    # central medallion
    r = int(202 * S)
    paste_grad_ellipse(img, (cx - r, cy - r - int(10 * S), cx + r, cy + r - int(10 * S)),
                       '#2B1D48', '#110D23', outline='#E8C37A', width=int(9 * S))
    r2 = int(186 * S)
    d.ellipse((cx - r2, cy - r2 - int(10 * S), cx + r2, cy + r2 - int(10 * S)),
              outline=hexrgb('#C6933F'), width=int(3 * S))

    draw_bear(img, cx, cy + int(22 * S), scale=1.55 * S, holding_coin=False)

    # bottom three gold stars
    for i, off in enumerate((-46, 0, 46)):
        sx, sy = cx + off * S, cy + int(168 * S)
        rr = (13 if i == 1 else 9) * S
        pts = []
        for k in range(10):
            ang = -math.pi / 2 + k * math.pi / 5
            rad = rr if k % 2 == 0 else rr * 0.44
            pts.append((sx + math.cos(ang) * rad, sy + math.sin(ang) * rad))
        d.polygon(pts, fill=hexrgb('#FFF0BF') if i == 1 else hexrgb('#E8C37A'),
                  outline=hexrgb('#8A5718'), width=int(2 * S))

    img = img.convert('RGB').resize((512, 512), Image.LANCZOS)
    img.save(out_path, 'PNG', optimize=True)


def make_bear_avatar(out_path):
    N = 256 * S
    img = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    cx, cy = N // 2, int(N * 0.42)
    # gold halo ring behind
    paste_grad_ellipse(img, (int(14 * S), int(14 * S), N - int(14 * S), N - int(14 * S)),
                       '#3A254F', '#140E26', outline='#E8C37A', width=int(6 * S))
    draw_bear(img, cx, cy, scale=0.78 * S, holding_coin=True)
    img = img.resize((256, 256), Image.LANCZOS)
    img.save(out_path, 'PNG', optimize=True)


def make_android_icons(icon_512, android_res):
    densities = [('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)]
    base = Image.open(icon_512).convert('RGBA')
    for name, sz in densities:
        out = os.path.join(android_res, f'mipmap-{name}')
        os.makedirs(out, exist_ok=True)
        base.resize((sz, sz), Image.LANCZOS).save(os.path.join(out, 'ic_launcher.png'), 'PNG', optimize=True)
        # round icon: mask with circle
        mask = Image.new('L', (sz, sz), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, sz - 1, sz - 1), fill=255)
        rnd = base.resize((sz, sz), Image.LANCZOS)
        rnd.putalpha(mask)
        rnd.save(os.path.join(out, 'ic_launcher_round.png'), 'PNG', optimize=True)
    # adaptive foreground: 108dp canvas at xxxhdpi = 432px, keep emblem within center 66dp
    fg = base.resize((432, 432), Image.LANCZOS)
    drawable = os.path.join(android_res, 'drawable')
    os.makedirs(drawable, exist_ok=True)
    fg.save(os.path.join(drawable, 'ic_launcher_foreground.png'), 'PNG', optimize=True)
    values = os.path.join(android_res, 'values')
    os.makedirs(values, exist_ok=True)
    with open(os.path.join(values, 'ic_launcher_background.xml'), 'w', encoding='utf-8') as f:
        f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n  <color name="ic_launcher_background">#0B0918</color>\n</resources>\n')


if __name__ == '__main__':
    pub = os.path.join(ROOT, 'public')
    os.makedirs(os.path.join(pub, 'assets', 'ui'), exist_ok=True)
    os.makedirs(os.path.join(pub, 'icons'), exist_ok=True)
    icon = os.path.join(pub, 'icons', 'app-icon-512.png')
    bear = os.path.join(pub, 'assets', 'ui', 'strawberry-bear.png')
    make_app_icon(icon)
    # 用户自定义草莓熊头像已放入 public/assets/ui/strawberry-bear.png 时不要覆盖
    if not os.path.exists(bear):
        make_bear_avatar(bear)
    android_res = os.path.join(ROOT, 'android', 'app', 'src', 'main', 'res')
    make_android_icons(icon, android_res)
    print('generated:', icon, bear, 'and android mipmaps')
