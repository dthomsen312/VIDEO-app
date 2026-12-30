# The clothes of the townspeople

Real garments over the artist's two townspeople (`peasant_m`, `peasant_f` in the people pack), moved by the same bones: tunic, dress, long gown,
aprons, coif, straw hat, felt cap, kerchief, cape and hood. What the game does with them: `parts/wear.js`, `docs/edits.md` (edits204).

- `garments/<name>_<m|f>.npz` the garments as made (the source of everything here; format below).
- `pack.py` lays them out for the game: `python -I pack.py <dye.png> garments ../../public/art` writes `clothes.json` (the bodies' parts, what each
  garment hides, the garments' corners), `clothes.webp` (squares of 512, how bright the cloth is) and `clothesm.webp` (the same squares, kept
  without loss: red the second cloth, green leather and metal).
- `dye.py <dye.png>` makes the artist's own clothes picture into such a picture of brightness, so that the shirt, the coat and the trousers can be dyed too.
- `base.py` reads a body from the people pack and poses it (`Body`, `pose`, `skin`, `unskin`); `isl.py` finds the pieces of the artist's clothes.
- `drape.tgz` the scripts the garments were draped with (Blender's cloth, run as a Python module), as they were used, paths and all.
Needs numpy, scipy, Pillow; bpy for draping only. Check a change with `tests/play/clothes.test.mjs`.

## How a garment is made
Shape it on the body AS IT STANDS in Idle_Loop frame 0 (posed with `skin`), by simulating cloth that falls on it or by modelling it with real
folds; then put it back to the body as made with `unskin`/`unskinN` for the bones and weights it will have, so that it looks right in the
game's usual poses. Keep a regular grid (rings × segments) where you can: the plainer levels are then the same grid with fewer lines, chosen at the
folds' crests and valleys, with the corner directions (normals) averaged from the fine shape. Weights change smoothly; cloth follows
the nearest bones but hangs: a skirt's front follows both thighs, a part between the legs half of each.
What lies hidden beneath a garment is left out of the drawing: you say which of the body's triangles (`hide`).
Nothing of the body may come through a garment in any of the clips above by more than 5 mm where you can see it, and the garment keeps
6 to 25 mm off the cloth beneath it where it touches. Cloth has a thin edge: give hems, brims and openings a small turned-in edge (10-15 mm deep) so that one does not see
a paper-thin line; the game draws both sides of every triangle.

## What to hand over
For each garment and body one file `garments/<name>_<m|f>.npz` (numpy.savez_compressed) with, for the levels l = 0 (near), 1 (seen from 16 to 45 m), 2 (further):
`P{l}` (n,3) corners put back to the body as made, metres; `N{l}` (n,3) their directions, also put back; `U{l}` (n,2) their place on the garment's
own picture, 0..1, v downward (0 the top row); `sj{l}` (n,4) bone numbers; `sw{l}` (n,4) weights adding up to one; `F{l}` (t,3) triangles, counter-clockwise seen from outside;
`pic` (h,w,3) uint8, the garment's picture, shared by all levels: RED how bright the cloth is there (150 = its dye as it is; folds' valleys and the shade under an edge down to 70-90,
crests up to 180, a little unevenness of a worn cloth, a hem's stitched line; soft, no noise dots), GREEN how much of the dot is the second cloth (a lining,
a band, a stripe: 0 or 255), BLUE how much is leather, cord or metal (0 or 255). No colours: the game dyes them.
`hide` (len(B.I),) bool: the body's triangles no longer drawn when this is worn.
The shade in the picture is worked out from the shape (rays into the open sky from each dot, `mathutils.bvhtree`), blended with the folds.
Triangles near / middle / far: a skirt or gown about 1,300 / 240 / 70, a head piece or a cape 150 to 500 / 40 to 110 / 15 to 35.
