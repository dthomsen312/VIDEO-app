# Dead sector

A home-screen web app that runs any photo or video through the damage a failing
memory card does to a Canon raw file: rainbow and black streaks, colour shifts,
and bands breaking across the whole picture, which stays recognisable.

It rebuilds each picture as a Canon EOS Rebel T6 raw file (G B / R G sensor
grid, black level 2048, ISO 1250 read noise, the T6's tone curve measured from
a real file). It then compresses that file with Canon's lossless JPEG exactly as
the camera does (three slices, the camera's own Huffman table) and damages the
compressed data from its first byte to its last. Finally it decodes the result
the way dcraw does. The decoder was checked bit for bit against dcraw on a real
damaged CR2, and the encoder reproduces that camera's bytes exactly.

## Controls

- **Strength**: Light, Heavy or Extreme sets how many breaks hit the file.
- **Keep the picture**: puts back some of the original brightness so faces
  and shapes survive the damage.
- **Damage over time** (video only):
  - *Holds still* fixes the pattern from the preview frame while the video moves underneath it.
  - *Every second* gives a new pattern each second.
  - *Every frame* gives a new pattern on every frame, which strobes.
- **More controls**: the kind of fault (flipped bits, blank or junk data), how
  much data each break loses, and the number of breaks, bands and streak
  directions.

## Video

Videos up to 60 seconds are decoded with the phone's hardware decoder. Each
frame is damaged on all of the phone's cores, and the result is encoded to
H.264 at 720p or 1080p. The original sound is copied over untouched. This needs
iOS 16.4 or later.

## Data use

Everything runs on the phone: no photo or video is ever uploaded. The first
visit downloads about half a megabyte. After that the app opens from the
phone's own cache, including with no connection at all, and processing uses no
data.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The app: picture, controls, video rendering, saving |
| `engine.js` | CR2 codec, raw simulation, damage, steady video replay; runs in Web Workers |
| `mp4.js` | Reads MP4/MOV files and writes the finished MP4 with its sound |
| `sw.js` | Offline cache. Change `CACHE` whenever the app changes so phones pick up the new version |
| `manifest.webmanifest`, `*.png` | Home-screen name and icons |
| `archivo-latin.woff2` | Archivo font (SIL Open Font License) |

It is plain static files with no build step: serve this folder from any web
host over HTTPS.

## Putting it on an iPhone

1. Open the hosted page in Safari.
2. Tap Share, then Add to Home Screen.

In the app, Save opens the share sheet. Choose Save Image (or Save Video) to put
the result in Photos.
