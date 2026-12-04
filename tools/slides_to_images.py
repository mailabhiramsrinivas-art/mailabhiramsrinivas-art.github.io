#!/usr/bin/env python3
"""Render a slide PDF to web images, plus a manifest the templates can read.

Embedding a PDF with <iframe> hands the page over to whatever viewer the
browser happens to ship: it is inconsistent across browsers, frequently refuses
to render at all on iOS, pulls the entire file down before showing page one,
and cannot be styled. Rendering to images instead costs a build step and buys a
viewer that looks like the rest of the site, works everywhere, and loads one
slide at a time. The PDF stays downloadable for anyone who wants it.

    python3 tools/slides_to_images.py src/assets/files/deck.pdf deck-slug

Writes src/assets/img/slides/<slug>/NN.webp and updates
src/_data/slidedecks.json with the page count and aspect ratio.
"""

from __future__ import annotations

import argparse
import json
import pathlib

import fitz

ROOT = pathlib.Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "src/assets/img/slides"
MANIFEST = ROOT / "src/_data/slidedecks.json"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf")
    ap.add_argument("slug")
    ap.add_argument("--width", type=int, default=1440,
                    help="rendered pixel width; 1440 is a 2x display at the "
                         "~720px the viewer actually occupies")
    ap.add_argument("--quality", type=int, default=80)
    args = ap.parse_args()

    doc = fitz.open(args.pdf)
    out = IMG_DIR / args.slug
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob("*.webp"):
        old.unlink()

    first = doc[0].rect
    zoom = args.width / first.width
    total = 0
    for i, page in enumerate(doc, start=1):
        pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=False)
        path = out / f"{i:02d}.webp"
        pix.pil_save(path, format="WEBP", quality=args.quality, method=6)
        total += path.stat().st_size

    manifest = {}
    if MANIFEST.exists():
        manifest = json.loads(MANIFEST.read_text())
    manifest[args.slug] = {
        "pages": doc.page_count,
        "width": args.width,
        "height": round(args.width * first.height / first.width),
        "dir": f"/assets/img/slides/{args.slug}",
    }
    MANIFEST.write_text(json.dumps(manifest, indent=2) + "\n")

    print(f"{args.slug}: {doc.page_count} pages, {total/1024:.0f} KB total, "
          f"{total/doc.page_count/1024:.0f} KB each")


if __name__ == "__main__":
    main()
