#!/usr/bin/env python3
"""Build a vertical video that shows each image in source/ one after another.

Each image is scaled to fit a 1080x1920 frame and centered on a background
that matches the image's own edge color, so light screenshots sit on light
and dark ones on dark. Images are shown in filename order, with a synthesized
clock tick (alternating tick / tock) on every cut.

Usage:
    python3 build_sequence.py [--seconds 0.5] [--width 1080] [--height 1920] [--no-ticks]
"""

import argparse
import shutil
import subprocess
import tempfile
import wave
from collections import Counter
from pathlib import Path

import numpy as np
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


SAMPLE_RATE = 48000


def make_tick(f_high: float, f_low: float, seed: int) -> np.ndarray:
    """A short mechanical clock click: noise transient plus two damped tones."""
    t = np.arange(int(0.06 * SAMPLE_RATE)) / SAMPLE_RATE
    rng = np.random.default_rng(seed)
    noise = np.diff(rng.standard_normal(len(t) + 1)) * np.exp(-t / 0.0012)
    body = (np.sin(2 * np.pi * f_high * t) * np.exp(-t / 0.0045)
            + 0.55 * np.sin(2 * np.pi * f_low * t) * np.exp(-t / 0.011))
    click = 0.35 * noise + body
    click[:24] *= np.linspace(0, 1, 24)              # avoid a DC pop at the onset
    return 0.6 * click / np.abs(click).max()


def tick_track(n: int, step: float, total: float) -> np.ndarray:
    """Audio with a tick at the start of every image, alternating tick / tock."""
    track = np.zeros(int(round(total * SAMPLE_RATE)) + 1, dtype=np.float64)
    tick, tock = make_tick(3300, 1650, seed=1), make_tick(2600, 1250, seed=2)
    for i in range(n):
        s = tick if i % 2 == 0 else tock
        start = int(round(i * step * SAMPLE_RATE))
        end = min(len(track), start + len(s))
        track[start:end] += s[: end - start]
    return track


def write_wav(path: Path, samples: np.ndarray) -> None:
    pcm = (np.clip(samples, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SAMPLE_RATE)
        w.writeframes(pcm.tobytes())


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--source", type=Path, default=HERE / "source")
    ap.add_argument("--out", type=Path, default=HERE / "clock-sequence.mp4")
    ap.add_argument("--seconds", type=float, default=0.5, help="time per image")
    ap.add_argument("--width", type=int, default=1080)
    ap.add_argument("--height", type=int, default=1920)
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--no-ticks", action="store_true", help="make a silent video")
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
        step = frames_per_image / args.fps          # exact on-screen time per image
        total = len(images) * step

        cmd = ["ffmpeg", "-y", "-loglevel", "error",
               "-framerate", f"{args.fps}/{frames_per_image}",
               "-i", str(tmp / "f%03d.png")]
        audio = []
        if not args.no_ticks:
            write_wav(tmp / "ticks.wav", tick_track(len(images), step, total))
            cmd += ["-i", str(tmp / "ticks.wav")]
            audio = ["-c:a", "aac", "-b:a", "192k"]
        cmd += ["-r", str(args.fps), "-t", f"{total:.3f}",
                "-c:v", "libx264", "-preset", "slow", "-crf", "18",
                "-pix_fmt", "yuv420p", *audio, "-movflags", "+faststart",
                str(args.out)]
        subprocess.run(cmd, check=True)
    finally:
        shutil.rmtree(tmp)

    sound = "silent" if args.no_ticks else "tick on each cut"
    print(f"Wrote {args.out} ({len(images)} images x {step:g}s, {sound})")


if __name__ == "__main__":
    main()
