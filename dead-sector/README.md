# Dead sector

A home-screen web app that recreates a corrupted Canon raw file on any photo.

It rebuilds the photo as a Canon EOS Rebel T6 raw file (G B / R G sensor
grid, black level 2048, ISO 1250 read noise, the T6's tone curve measured from
a real file), compresses it with Canon's lossless JPEG exactly as the camera
does (three slices, the camera's own Huffman table), wipes part of the
compressed data, then decodes it the way dcraw does. The decoder was checked
bit-for-bit against dcraw on a real damaged CR2, and the encoder reproduces
that camera's bytes exactly.

Everything runs on the phone; photos never leave it. It works offline once
opened.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The app: picture, controls, saving |
| `engine.js` | CR2 codec, raw simulation and damage; runs in a Web Worker |
| `sw.js` | Offline cache |
| `manifest.webmanifest`, `*.png` | Home-screen name and icons |
| `archivo-latin.woff2` | Archivo font (SIL Open Font License) |

It is plain static files with no build step: serve this folder from any web
host over HTTPS.

## Putting it on an iPhone

Open the hosted page in Safari, tap Share, then Add to Home Screen. Save in
the app opens the share sheet; choose Save Image to put the result in Photos.
