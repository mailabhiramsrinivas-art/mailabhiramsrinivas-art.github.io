#!/usr/bin/env python3
"""Static server for _site that behaves like GitHub Pages.

python -m http.server ignores Range requests and answers 200 with the whole
file. Browsers cannot seek in media served that way, so an audio timeline
appears broken locally while working fine in production. This answers 206 with
a Content-Range, which is what GitHub Pages does, and fixes the few MIME types
Python guesses differently.

    python3 tools/devserve.py [port]
"""

from __future__ import annotations

import os
import re
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

OVERRIDE = {".m4a": "audio/mp4", ".webp": "image/webp", ".webm": "video/webm"}


class Handler(SimpleHTTPRequestHandler):
    def guess_type(self, path):
        ext = os.path.splitext(path)[1].lower()
        return OVERRIDE.get(ext) or super().guess_type(path)

    def send_head(self):
        rng = self.headers.get("Range")
        if not rng:
            return super().send_head()

        path = self.translate_path(self.path)
        if os.path.isdir(path):
            return super().send_head()
        try:
            f = open(path, "rb")
        except OSError:
            self.send_error(404)
            return None

        size = os.fstat(f.fileno()).st_size
        m = re.match(r"bytes=(\d*)-(\d*)$", rng.strip())
        if not m:
            f.close()
            self.send_error(400, "Bad Range")
            return None

        start, end = m.group(1), m.group(2)
        if start == "":                      # suffix range: last N bytes
            length = int(end or 0)
            start = max(0, size - length)
            end = size - 1
        else:
            start = int(start)
            end = int(end) if end else size - 1
        if start >= size or start > end:
            f.close()
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.end_headers()
            return None
        end = min(end, size - 1)

        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(end - start + 1))
        self.end_headers()
        f.seek(start)
        self.remaining = end - start + 1
        return _Slice(f, end - start + 1)

    def end_headers(self):
        if not self.headers.get("Range"):
            self.send_header("Accept-Ranges", "bytes")
        super().end_headers()


class _Slice:
    """Hands SimpleHTTPRequestHandler only the requested bytes."""

    def __init__(self, f, length):
        self.f, self.left = f, length

    def read(self, n=-1):
        if self.left <= 0:
            return b""
        if n is None or n < 0 or n > self.left:
            n = self.left
        data = self.f.read(n)
        self.left -= len(data)
        return data

    def close(self):
        self.f.close()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8099
    os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "_site"))
    ThreadingHTTPServer(("127.0.0.1", port), partial(Handler)).serve_forever()
