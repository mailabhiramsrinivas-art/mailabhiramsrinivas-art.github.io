#!/usr/bin/env python3
"""Trace a photograph into a hand-drawn, flat-colour illustration.

Two earlier attempts failed and are worth recording. Hand-typing the geometry
produced evenly spaced, lifeless drawings — a long facade came out as fencing.
Iso-tone contours produced a topographic map, because brightness blobs are not
the edges of anything. What works is colour: posterise the photo into a few
regions, trace the boundary of each, fill it and ink the same boundary. Flat
colour with an outline is the most forgiving target and it is what reads as
drawn rather than rendered.

    python3 tools/trace_photo.py <image> <out-name> [--colors 8] [--width 560]

Region colours keep the photograph's hue but are pulled toward the site's
palette — saturation down, darks lifted — so a blue sky stays blue and foliage
stays green without either fighting the warm paper everything sits on.
"""

from __future__ import annotations

import argparse
import colorsys
import pathlib
import sys

import numpy as np
from PIL import Image, ImageFilter, ImageOps

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from build_glyphs import INK, OUT, Pen  # noqa: E402


def rdp(points, eps):
    """Ramer-Douglas-Peucker: keep the corners that matter, drop the rest."""
    if len(points) < 3:
        return points
    a, b = np.asarray(points[0]), np.asarray(points[-1])
    ab = b - a
    norm = float(np.hypot(*ab))
    pts = np.asarray(points)
    rel = pts - a
    if norm == 0:
        d = np.hypot(rel[:, 0], rel[:, 1])
    else:
        d = np.abs(ab[0] * rel[:, 1] - ab[1] * rel[:, 0]) / norm
    i = int(np.argmax(d))
    if d[i] > eps:
        return rdp(points[: i + 1], eps)[:-1] + rdp(points[i:], eps)
    return [points[0], points[-1]]


# A designed palette rather than the photograph's own. A dusk photo quantises
# to mud: every region lands in the same desaturated grey-brown and the picture
# stops reading. Mapping each region onto these instead keeps the subject
# legible and keeps the drawing in the same family as the rest of the site.
PALETTE = {
    "sky":     "#a8c6db",
    "cloud":   "#dde6ec",
    "haze":    "#c3d3df",
    "roof":    "#b4875c",
    "wall":    "#d9cfba",
    "ground":  "#e6e1d4",
    "shadow":  "#8c8273",
    "dark":    "#5a5349",
    "foliage": "#9bb179",
    "rust":    "#b4633c",
}


def classify(rgb, cy_frac):
    """Pick a palette entry from the region's hue, tone and where it sits.

    Vertical position matters: the same washed-out blue-grey is sky at the top
    of the frame and paving at the bottom, and no amount of colour arithmetic
    can tell them apart on its own.
    """
    r, g, b = (c / 255 for c in rgb)
    h, l, s = colorsys.rgb_to_hls(r, g, b)

    if 0.20 <= h <= 0.45 and s > 0.10:
        return PALETTE["foliage"]
    if (h >= 0.93 or h <= 0.07) and s > 0.22 and l < 0.62:
        return PALETTE["rust"]
    if cy_frac < 0.46 and (0.50 <= h <= 0.75 or s < 0.22):
        if l > 0.74:
            return PALETTE["cloud"]
        return PALETTE["haze"] if l > 0.58 else PALETTE["sky"]
    if l < 0.26:
        return PALETTE["dark"]
    if l < 0.46:
        return PALETTE["shadow"]
    if 0.05 <= h <= 0.14 and s > 0.14:
        return PALETTE["roof"]
    return PALETTE["ground"] if l > 0.70 else PALETTE["wall"]


def inflate(pts, d):
    """Push a polygon outward from its centroid.

    Each region is jittered independently, so neighbours that shared an edge in
    the photo no longer do, and paper shows through as white slivers. Growing
    every shape slightly makes them overlap again; painting largest-first keeps
    the small shapes on top where they belong.
    """
    cx = sum(x for x, _ in pts) / len(pts)
    cy = sum(y for _, y in pts) / len(pts)
    out = []
    for x, y in pts:
        dx, dy = x - cx, y - cy
        n = (dx * dx + dy * dy) ** 0.5 or 1.0
        out.append((x + dx / n * d, y + dy / n * d))
    return out


def edge_paths(path, width, blur, percentile, min_len, eps):
    """Ink lines for the things colour cannot find.

    Flat regions carry mood — sky, foliage, paving — but a concrete building at
    dusk is almost the same colour as the sky behind it, so its roof, wall and
    glazing all land in one region and the subject disappears. Structure is in
    the edges, so they get traced separately and drawn on top. Ink and wash,
    doing the two jobs they have always done.
    """
    img = Image.open(path).convert("L")
    h = int(img.height * width / img.width)
    img = img.resize((width, h), Image.LANCZOS)
    img = img.filter(ImageFilter.GaussianBlur(radius=blur))

    g = np.asarray(img, dtype=float)
    gx = np.zeros_like(g)
    gy = np.zeros_like(g)
    gx[:, 1:-1] = g[:, 2:] - g[:, :-2]
    gy[1:-1, :] = g[2:, :] - g[:-2, :]
    mag = np.hypot(gx, gy)

    strong = (mag > np.percentile(mag, percentile)).astype(float)
    strong = np.asarray(
        Image.fromarray((strong * 255).astype(np.uint8))
        .filter(ImageFilter.MaxFilter(3))
        .filter(ImageFilter.GaussianBlur(radius=0.8)), dtype=float) / 255.0

    padded = np.pad(strong, 1, constant_values=0)
    fig = plt.figure()
    cs = plt.contour(padded, levels=[0.5])
    plt.close(fig)

    out = []
    for seg in cs.allsegs[0]:
        pts = [(float(x) - 1, float(y) - 1) for x, y in seg]
        if len(pts) < 4:
            continue
        length = sum(float(np.hypot(x2 - x1, y2 - y1))
                     for (x1, y1), (x2, y2) in zip(pts, pts[1:]))
        if length < min_len:
            continue
        simple = rdp(pts, eps)
        if len(simple) >= 3:
            out.append(simple)
    return out


def regions(path, width, n_colors, smooth, despeckle, min_area, eps, contrast):
    img = Image.open(path).convert("RGB")
    h = int(img.height * width / img.width)
    img = img.resize((width, h), Image.LANCZOS)
    # A dusk photograph is low contrast by nature: the building and the sky
    # behind it sit within a few tones of each other, and quantising that gives
    # one undifferentiated region. Stretching the histogram first is what lets
    # the structure survive into the colour pass at all.
    if contrast:
        img = ImageOps.autocontrast(img, cutoff=contrast)
    img = img.filter(ImageFilter.GaussianBlur(radius=smooth))

    pal = img.quantize(colors=n_colors, method=Image.MEDIANCUT, dither=Image.NONE)
    # A mode filter on the palette image removes speckle without bleeding one
    # region's colour into its neighbour, which a blur here would do.
    pal = pal.filter(ImageFilter.ModeFilter(size=despeckle))

    idx = np.asarray(pal)
    table = pal.getpalette()
    out = []
    H = idx.shape[0]
    for k in np.unique(idx):
        mask = (idx == k).astype(float)
        if mask.sum() < min_area:
            continue
        # Pad so regions touching the frame still close into a shape.
        padded = np.pad(mask, 1, constant_values=0)
        fig = plt.figure()
        cs = plt.contour(padded, levels=[0.5])
        plt.close(fig)
        rgb = tuple(table[k * 3:k * 3 + 3])
        for seg in cs.allsegs[0]:
            pts = [(float(x) - 1, float(y) - 1) for x, y in seg]
            if len(pts) < 4:
                continue
            area = 0.5 * abs(sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2)
                                 in zip(pts, pts[1:] + pts[:1])))
            if area < min_area:
                continue
            simple = rdp(pts, eps)
            if len(simple) < 3:
                continue
            cy_frac = sum(y for _, y in simple) / len(simple) / H
            out.append((area, simple, rgb, cy_frac))
    # Largest first, so small details end up painted on top of big fields.
    out.sort(key=lambda t: -t[0])
    return out, width, h


def render(name, shapes, edges, size, args):
    pen = Pen("trace:" + name)
    w, h = size
    # A ground colour behind everything, so any sliver that still opens up
    # reads as part of the drawing rather than as a hole in it.
    parts = [f'<rect x="0" y="0" width="{w}" height="{h}" '
             f'fill="{PALETTE["ground"]}" stroke="none"/>']
    for _, pts, rgb, cy_frac in shapes:
        fill = classify(rgb, cy_frac)
        grown = inflate(pts, args.grow)
        wash = pen.roughen(grown, amp=0.9, step=9.0)
        ink = pen.roughen(pts, amp=0.6, step=9.0)
        parts.append(
            f'<path d="{Pen.smooth_path(wash)}Z" fill="{fill}" stroke="none"/>\n    '
            f'<path d="{Pen.smooth_path(ink)}Z" fill="none" stroke="{INK}" '
            f'stroke-width="0.8" opacity="0.4"/>'
        )

    for e in edges:
        rough = pen.roughen(e, amp=0.5, step=8.0)
        parts.append(f'<path d="{Pen.smooth_path(rough)}Z" fill="none" '
                     f'stroke="{INK}" stroke-width="1.0" opacity="0.85"/>')

    return (f"<!-- {args.note} Traced from a photograph by tools/trace_photo.py — "
            f"do not edit by hand. -->\n"
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
            f'role="img" aria-hidden="true">\n'
            f'  <g stroke-linecap="round" stroke-linejoin="round">\n    '
            + "\n    ".join(parts) + "\n  </g>\n</svg>\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("image")
    ap.add_argument("name")
    ap.add_argument("--colors", type=int, default=8)
    ap.add_argument("--width", type=int, default=560)
    ap.add_argument("--smooth", type=float, default=2.0)
    ap.add_argument("--despeckle", type=int, default=7)
    ap.add_argument("--min-area", type=float, default=90.0)
    ap.add_argument("--eps", type=float, default=1.2)
    ap.add_argument("--grow", type=float, default=1.6)
    ap.add_argument("--contrast", type=float, default=2.0)
    ap.add_argument("--edge-blur", type=float, default=1.1)
    ap.add_argument("--edge-percentile", type=float, default=93.0)
    ap.add_argument("--edge-min-len", type=float, default=60.0)
    ap.add_argument("--note", default="Traced from a photograph.")
    args = ap.parse_args()

    shapes, w, h = regions(args.image, args.width, args.colors, args.smooth,
                           args.despeckle, args.min_area, args.eps,
                           args.contrast)
    edges = edge_paths(args.image, args.width, args.edge_blur,
                       args.edge_percentile, args.edge_min_len, args.eps)
    svg = render(args.name, shapes, edges, (w, h), args)
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{args.name}.svg").write_text(svg)
    print(f"{args.name}.svg — {len(shapes)} regions, {len(edges)} edge paths, "
          f"{w}x{h}, {len(svg)//1024} KB")


if __name__ == "__main__":
    main()
