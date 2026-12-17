# Realmstead

A first/third-person browser game in one HTML file (three.js r128) with art files beside it.
Live page: https://claude.ai/artifact/CkFkv8WGXUmPRqqpMVQyXS (slug 5f1e9a0f-9d53-49d7-866d-4470e85ec45d).

## Build
`python3 build.py` takes `parts/orig.html`, applies `edits.py`, `edits2.py`, `edits3.py` in order (exact-text
replacements, each checked by count) and writes `public/index.html`. Change the game by editing the files in
`parts/` or by adding replacements at the end of `edits3.py`. `public/` is what gets published: `index.html` and `art/`.

## What is where (parts/)
- `town23.js` towns: streets, plots, yards, walking points. `roads23.js` where towns stand, roads, routes for carts and armies.
- `caves23.js` caves. `theft.js` home chests, witnesses, guards. `beast.js` animals.
- `path.js` goals, level-ups, treasure, combat feel. `meadow.js`, `forest.js`, `water.js`, `art.js`, `post.js` the look.

## Rules to keep
- `GEN` is the world version. Anything that changes how land is generated must only apply from a new version
  (now 23), so saved and shared worlds load exactly as they were. Saves write `v`.
- A world is made only from its seed. Towns save their gate angles (`an`); everything else about them is worked out again.
- Nothing is placed in a town without passing `fits23`. Streets and walls never move as a town grows; more plots fill.
- The owner's taste: crisp and matte, dark and gold interface, very few words on screen, no hints or instructions,
  no reward for killing civilians.

## Testing (tests/)
Scripts drive headless Chrome (`serve.py`, `chrome.sh`, `drv.py`) and assume the paths `/home/claude/rs` and
`/home/claude/art`: change those first. On a computer with a graphics card it is simpler to serve `public/` and open it.
- `realmstead.bots.run({seed:4242,tests:['spawn','shop','roads','layout','save']})` in the console runs the game's own playtests.
- `faults.txt`, `twenty-worlds.txt`, `walk-caves.txt`, `save-load.txt`, `theft.txt` are the checks used for world version 23.

## Art
All free CC0 packs: Quaternius (people, plants, animals, some surfaces) and photo textures, baked by the scripts in `art-tools/`.
`art-tools/beasts.py` turns the models in `animals/` into `public/art/beasts.json`.
