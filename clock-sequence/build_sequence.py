#!/usr/bin/env python3
"""Build a vertical video that shows each image in source/ one after another.

Each image is scaled to fit a 1080x1920 frame and centered on a background
that matches the image's own edge color, so light screenshots sit on light
and dark ones on dark. Images are shown in filename order.

Usage:
    python3 build_sequence.py [--seconds 1.5] [--width 1080] [--height 1920]
"""

import argparse
import shutil
import subprocess
import tempfile
from collections import Counter
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

HERE = Path(__file__).resolve().parent


def edge_color(im: Image.Image) -> tuple:
    """Most common (lightly quantized) color along the image border."""
    w, h = im.size
    px = im.load()
    border = [px[x, 0] for x in range(w)] + [px[x, h - 1] for x in range(w)]
    border += [px[0, y] for y in range(h)] + [px[w - 1, y] for y in range(h)]
    buckets = Counter(tuple(c // 8 for c in p) for p in border)
    top = buckets.most_common(1)[0][0]
    members = [p for p in border if tuple(c // 8 for c in p) == top]
    return tuple(sum(p[i] for p in members) // len(members) for i in range(3))


def trim_to_content(im: Image.Image, bg: tuple, threshold: int = 48) -> Image.Image:
    """Crop away empty background around the content, keeping a small margin."""
    diff = ImageChops.difference(im, Image.new("RGB", im.size, bg)).convert("L")
    mask = diff.point(lambda v: 255 if v > threshold else 0).filter(ImageFilter.MedianFilter(3))
    # Ignore a thin outer strip so rounded corners / edge specks don't count as content.
    ex, ey = max(1, im.width // 25), max(1, im.height // 25)
    clean = Image.new("L", im.size, 0)
    clean.paste(mask.crop((ex, ey, im.width - ex, im.height - ey)), (ex, ey))
    box = clean.getbbox()
    if not box:
        return im
    l, t, r, b = box
    pad = round(0.10 * max(r - l, b - t))
    return im.crop((max(0, l - pad), max(0, t - pad),
                    min(im.width, r + pad), min(im.height, b + pad)))


def render_frame(src: Path, dst: Path, W: int, H: int) -> None:
    im = Image.open(src).convert("RGB")
    bg = edge_color(im)
    im = trim_to_content(im, bg)
    max_w, max_h = int(W * 0.88), int(H * 0.60)
    scale = min(max_w / im.width, max_h / im.height)
    size = (round(im.width * scale), round(im.height * scale))
    im = im.resize(size, Image.LANCZOS)
    canvas = Image.new("RGB", (W, H), bg)
    canvas.paste(im, ((W - size[0]) // 2, (H - size[1]) // 2), feather_mask(size))
    canvas.save(dst)


def feather_mask(size: tuple, px: int = 28) -> Image.Image:
    """Alpha mask that fades the outer `px` pixels so edges melt into the background."""
    w, h = size
    px = max(1, min(px, w // 4, h // 4))
    mask = Image.new("L", size, 0)
    m = mask.load()
    for y in range(h):
        dy = min(y, h - 1 - y)
        for x in range(w):
            d = min(dy, x, w - 1 - x)
            m[x, y] = 255 if d >= px else round(255 * d / px)
    return mask


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--source", type=Path, default=HERE / "source")
    ap.add_argument("--out", type=Path, default=HERE / "clock-sequence.mp4")
    ap.add_argument("--seconds", type=float, default=1.5, help="time per image")
    ap.add_argument("--width", type=int, default=1080)
    ap.add_argument("--height", type=int, default=1920)
    ap.add_argument("--fps", type=int, default=30)
    args = ap.parse_args()

    images = sorted(p for p in args.source.iterdir()
                    if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"})
    if not images:
        raise SystemExit(f"No images in {args.source}")

    tmp = Path(tempfile.mkdtemp())
    try:
        for i, src in enumerate(images):
            render_frame(src, tmp / f"f{i:03d}.png", args.width, args.height)

        frames_per_image = round(args.seconds * args.fps)
        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error",
            "-framerate", f"{args.fps}/{frames_per_image}",
            "-i", str(tmp / "f%03d.png"),
            "-r", str(args.fps),
            "-c:v", "libx264", "-preset", "slow", "-crf", "18",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            str(args.out),
        ], check=True)
    finally:
        shutil.rmtree(tmp)

    print(f"Wrote {args.out} ({len(images)} images x {args.seconds}s)")


if __name__ == "__main__":
    main()
