# Realmstead: handbook for a helper building one piece of the next updates

Realmstead is a first/third-person 3D medieval kingdom game: one HTML file (three.js r128) with art files beside it, played alone or online by 2 to 4 friends.
The project notes (`/home/user/VIDEO-app/realmstead/CLAUDE.md`) are in your context: read "What is where", "Rules to keep" and "Art". `docs/edits.md` has a paragraph for each edits file.
You build ONE piece, on a machine of your own. Others build other pieces at the same time on theirs. The lead (who wrote this, the session that started you) joins, tests again and publishes.

## First, on your machine (3 minutes)
- `cd /home/user/VIDEO-app && git fetch origin claude/sleepy-brown-ct0som && git merge --no-edit FETCH_HEAD || git reset --hard FETCH_HEAD` (your checkout starts from an old default branch without history in common, perhaps: then make your own branch point at FETCH_HEAD: `git checkout -B <the branch your session was given> FETCH_HEAD`). Never push to `claude/sleepy-brown-ct0som`; commit and push only your own files on the branch your session was given, often (the machine goes away when the session ends).
- `bash realmstead/helpers/setup.sh`: puts the tools at the paths used below, builds the game as it stands and serves it on 8625 as the build to compare with.
- Before you hand over: fetch the lead's branch again and merge it (new edits files will be listed in `build.py` by then), build and test on top of it.

## What the owner wants (their words count more than anything here)
- "I really don't love all these simple assets that you make. I think they need to be much more detailed, much more realistic." "it all just looks like Roblox stuff. I don't like that aesthetic. I want it to be realistic assets."
- Crisp and matte, dark and gold interface, very few words on screen, no hints or instructions, no reward for killing civilians. The game's own ideas.
- Nothing passes through anything else ("nothing clips"), no two surfaces on one level (they flicker). It must run smoothly on an Apple M1 laptop that is already at its limit.
- So for anything you can see: real proportions beside a 1.8 m person, real joints and thicknesses, worn edges, grain along the piece, small irregularities, the right surface; never a bare box, cylinder or ball standing for a thing.

## Your files, and only these
- `parts/edits<N>.py` (your number is in your brief), new `parts/<name>.js` / `.glsl` files of yours, new `tests/play/<name>.test.mjs`, new scripts in `art-tools/` if your brief says you make art. Working files: `/tmp/claude-0/s/077322899320/scratchpad/h/<your name>/` (called `$SP/h/<you>/` below).
- Do NOT edit any existing file under `parts/`, `tests/`, `server/`, `docs/`, `public/`, `build.py`, `CLAUDE.md` (change existing code by replacements in YOUR edits file). Do not deploy, and open no pull request. Downloads only from Poly Haven and ambientCG (CC0) and package registries, and only where your brief says so.
- SP=/tmp/claude-0/s/077322899320/scratchpad. Start every command with `cd /home/user/VIDEO-app/realmstead; SP=/tmp/claude-0/s/077322899320/scratchpad;`.

## How the game is built
- `build.py` takes `parts/orig.html` and applies `parts/edits*.py` in order; your file comes after the last one listed there. In an edits file the page's text is `s`; helpers: `r(a,b,n=1)` replaces the exact text `a` by `b` and fails unless it occurs exactly `n` times; `cut(a,b,new)` replaces from `a` up to but not including `b`; `upto(a,b,new)` the same including `b`; `rd('file')` reads a file from `parts/`. Put a new block of code in with e.g. `r("function pushOut(", rd('mine.js')+"\nfunction pushOut(")`.
- Your build: `bash $SP/h/side.sh <you> <site port> "edits<N>.py"` (1 to 5 s) → `http://127.0.0.1:<site port>/`; it checks the syntax and writes `$SP/h/<you>/src.txt`: the built page with every line cut to 6000 characters. READ THE CODE THERE: `grep -n … $SP/h/<you>/src.txt | cut -c1-400`, `sed -n A,Bp … | cut -c1-1500` (lines are long: always cut). The built page is the truth; `parts/orig.html` is old. Before your first build use `$SP/src44.txt` (nearly the same).
- The build before yours, to compare with: `http://127.0.0.1:8625/` (leave it alone). 
- After every build: `node $SP/boot.mjs http://127.0.0.1:<port>/` (prints page errors, "ready N s") and, if you touched any shader, `node $SP/q/err.mjs http://127.0.0.1:<port>/` (must print `[]`: a broken shader gives no page error).
- Pitfalls: never a `//` comment in replaced text followed by more code on the same line; mind Python escapes (`\\n`); no backticks or `${` in GLSL inside template strings; new global names must be free (`grep -cE "^(const|let|var|function\*?) NAME\b|, ?NAME=" src.txt` gives 0); function declarations can be replaced at run time, consts not. Code style: dense, like the code around it, with a short comment saying why.

## Heavy work waits its turn
The machine has 4 cores and about 16 GB. Every browser, test and picture goes through these tools, which queue for one of three places:
- `bash $SP/h/t.sh <you> <site port> file[:name pattern] …` plays test files from `tests/play` (a pattern that matches nothing hangs; no single quote in a pattern). They take 0.5 to 4 minutes: run them with `run_in_background`, or with `timeout: 595000`. Without that a Bash call is cut off after 2 minutes.
- `bash $SP/h/bench.sh <bench port> <site port>` opens a page and keeps it open (seed 4242; about a minute). `bash $SP/h/shot.sh <bench port> <out.png> "<js>" [frames]` runs js in it and saves a picture (1000 x 562, 5 to 40 s); then look at the PNG with Read. After a new build open the bench again. Close it when you do not need it: `curl -s http://127.0.0.1:<bench port>/quit`. Run any other script of yours that starts a browser as `bash $SP/h/slot.sh node …`.
- `/eval` runs js without a picture: `curl -s --data-binary "return 1+1" http://127.0.0.1:<bench port>/eval`.
- Do not wait in idle loops; while something runs, go on writing or reading. Be economical: look at one or two well-chosen pictures at a time, read only the code you need.
### Names on the bench page
`R=realmstead` (cities, player, cam {dist,yaw,pitch}, groundAt, floorAt(x,y,z), structs, mobs, spawnAnimal, spawnUnit, setTime(day), weather, give(k,n), inv, QUAL, renderer, scene, camera, getActionsX(), craftNow, step, INTRO, pushOut …), `P=R.player`, `E('name')` = any global of the page by name (also consts), `__pump(n,dt)` runs n frames, `__sky(t)` sets the time of day with a clear sky: hour = (t*24+6)%24, so 0.25 = noon, 0.36 = afternoon, 0.05 = morning, 0.5 = dusk (18:00), 0.7 = night. `await __settle(n)`.
`await __view(x,z,yaw,{dist,pitch,t,up})` third person view of a place; `await __eye(x,y,z, tx,ty,tz,{t,n,pitch})` stand with your feet at x,y,z and look at the point (first person); `__at3(h,lx,lz)` a house's local place in the world; `await __at(h,dist,angle,{t,pitch})` a house from outside; `await __in(h,lx,lz,storey,yaw,{t,pitch})` inside a house; `__homes({fl,style})`; `__shops[kind][i]`, `await __front(kind,i,{d,side,t})`, `await __room(kind,i,[lx,lz],[tx,tz,ty],{t})`; `__tv(i)`/`__tav[i]` taverns; `await __hand('sword',{t,yaw})`; `__pick(nx,ny)` what is drawn at a point of the picture. Hide the interface: `document.getElementById('hud').style.display='none'`.
To see built things (camps, forge, mill …) post `$SP/bld/bld.js` to `/eval` once (it raises one of each kind, `__b[type]`), then `$SP/bld/bv.js`: `await __bv('campfire',{d:4,a:0.4,up:1.7,ty:0.6,t:0.25})`.
Camera: yaw y looks along (sin y, cos y); positive pitch looks down. Local x of a thing with turn ry runs along (cos ry, -sin ry), local z along (sin ry, cos ry).
Towns of seed 4242: 0 empire (-118,1024); 1 city (23,-1765); 2 square town (375,-1390); 3 village (427,-653); 4 town (555,1529); 5 village (296,240); 6 river town (-402,-2143); 7 village (719,-1709); 8 square village (-37,-970); 9 river village (192,-338). Inns: 541,-1750; 110,-861; 281,0; 1199,-999.
A test's own page: `import { openGame } from '/tmp/claude-0/s/077322899320/scratchpad/open.mjs'; const { page, browser } = await openGame(url, { seed, draw, w, h });` (no drawing unless `draw`).

## Tests: written first, seen to fail on the build before (8625), then to pass on yours
- One file of yours, `tests/play/<name>.test.mjs`, 4 to 9 checks of behaviour and of what is drawn (geometry facts: sizes, gaps, counts, what is lit, what an action does), in plain sentences as titles (use ’ not '). Copy the frame of `tests/play/boulders.test.mjs` or `inns.test.mjs` (route that adds `__E`, seed 4242, waiting for start). It must also end with "no errors".
- Then the existing files your brief names. If one fails, check it on 8625 too (`t.sh <you>_base 8625 file`) before you decide it is yours.
- Tests that need drawing set `window.__noDraw=false`; most do not need it (`window.__noDraw=true` skips drawing, everything else runs).

## Drawing: what is there, use it
- Materials with one shader (`clayShader`, `toonMat`, `cityMat`, `detailMat`): what a vertex is made of is its number `surf`: 0 plain, 0.2 to 0.45 metal, 1 dressed stone, 1.3 dressed blocks, 1.4 field stone, 1.46 river stone, 1.47 one stone, 2 timber (2.1 upright boards, 2.3 level boards, 2.25 log with bark), 3 plaster, 3.7 cloth, 4 roof tiles, 5 thatch/straw/hay, 6/7 glass, 7.5 to 8.5 glowing (`PSURF=8`), above 8.5 lit glass. Photographs (stone, timber, bark, tiles, plaster, cloth) are laid by `parts/surface.glsl`. Colour comes from the vertex colour.
- Shape helpers: `merge(parts)`, `mergeIdx`, `MX`, `T`, `S`, `shade`, `rotL`, `CGEO.*`; `parts/yard.js`: `yg, yWall, yWood, yIron, yLoft, yRing, yRod, yBand, ySheet, yFill, yBlade, yCord, yPlain, yWeld, YD, YC` (the kit for things round a town: lofts, rods, sheets, cords); `roofShell()`, `bitOf(key,S=>…)`; `grain(kind,len,wide,sd)` for wood (0 boards, 1 one piece, 2 bark, 3 sawn end); `builtKit(s,g,ry)` → `K` for what players build (`parts/build.js`, `build2.js`: `BUILT`, `FITS`, `MINI`, `K.goods`).
- Furniture and small things near you: one InstancedMesh a kind from one baked sheet (`FURN`, `furnMesh`, pieces `{k,L,x,y,z,ry,s,…}`), sets drawn within 58 m (`goodsTick`), slim shapes past about 14 m (`FURN_LOW`). Baked kinds are listed in `FSZ` (furn.js). Real scanned models baked with Blender are made by `art-tools/furniture.py` (new since edits182: bench, axe, hatchet, pick, spade, trowel, maul, mace, dagger, plane, mallet, chisel, curls, fork, rake, besom, scythe, grind, barrow).
- A town's mesh: `put(B,g,lx,ly,lz,lry,sx,sy,sz,col,hid,rx)` in tiles (y ~115 m, m, s ~58 m, b always); `cityMeshGen`, `houseParts`, `yardParts`, `outskirtParts`. What stands in towns is worked out from the seed: never change how many `c.outsk` entries or streets or houses there are, nor the order of random draws. A new thing that stops you in or by a home gets the mark `fx:1` on its collider.
- Cost: the owner's M1 has about 12 ms a frame for everything. No new point lights. Few draws (instance, or merge into existing meshes), triangles where they are seen (a close-up piece up to ~1500, its far shape ~200), slim shapes far off, nothing worked out every frame that can wait; long work in slices. `discard` only where needed. A new material or shader must be warmed (`warmKinds`/`prewarm`) or its first sight freezes the game. At most 16 textures in a shader. Faces near each other: 5 mm apart within 58 m, 1 cm further.
- Look at your work by day (0.25, 0.36), at dusk (0.5) and at night (0.7), from 1.5 m, 5 m and 15 m, beside a person, and compare it with 8625 from the same place. Improve it until it would pass in a modern game; two or three rounds are normal.
- The owner plays at a smaller picture: check once with `R.QUAL.lvl=3; R.applyQuality();` that it still reads.

## Online
One player's page is the host and runs the world; guests' requests go through `net.req(o)` → `hostReq(o)`; the world's state goes out every second. Anything you add that changes the world must work for a guest (ask the host) and be told to others; what is only seen can be worked out on each page. Saves: `serialize()`/`loadGame`: old saves must load.

## Handing over
Write `realmstead/helpers/done/<you>.md` (committed on your branch, pictures beside it as `<you>_before_*.jpg`, `<you>_after_*.jpg`, at most six, under 200 KB each): what it does and how (one dense paragraph in the style of `docs/edits.md`, starting "- **edits<N>** …"), one line for `docs/testing.md` on your test file, new names worth knowing for CLAUDE.md, every decision that could have gone another way (`Ruling: what — why — what it costs if wrong`), the checks you ran with their results (say plainly what failed or was not run), what is still weak.  Your final report to the lead: 12 lines at most: the branch and commit you pushed, state, files, checks, open points.

## Being built by others right now (do not build these; leave room for them; they are live or on the lead's branch before you finish)
fires with real logs in four sizes (edits175, parts/logs.js) · lamps with a light map (edits176, parts/lamps.js) · well, barrels, log stacks, hay, thatch from below (edits177, parts/yard2.js) · garden beds, stealing from them, a warning and then 30 minutes barred from a town (edits178, parts/beds.js) · how horses look and move: saddle, bridle, coats and patterns, feet on the ground, tracks (edits179, parts/horse.js, gait.js) · caves, ore, flowers (edits180, parts/rocks.js) · market, one card layout for everything one buys, upgrades or unlocks (edits181, parts/cards.js: `tcard`, `tcDraw`, `tcHead`; an entry is `{id, ic, n: name, v: value now → next, s: small line, c: cost, b: button, st: 'can'|'dear'|'lock'|'off'…}`) · workbench and tools (edits182) · your own stable (edits183) · larger houses open to the roof and the land inside walls (edits184) · tycoon: workers, hours, needs (edits185) · the castle as one building (edits186).

## One E button (the owner, 29 Dec, 08:00 UTC): a rule for every piece
The owner's words: "sometimes I think there's way too many options for buttons that show up on the screen I want you to figure out a way
to make this game run with as minimal amount of buttons as possible there should be an E for interact button and you should have to look
directly at the thing you want to interact with", and what you look at is "highlighted very slightly".
- The lead builds this as edits187 (`parts/aim.js`). It draws ONE line under the crosshair for the thing you look straight at; everything
  else `getActions()` offers near you stays off the screen. You need not build any of it, only hand it what it needs:
- **Whose action it is.** Put `of:thing` in every action you push in `getActions()` or a function it calls:
  `acts.push({of:thing,key:'E',label:'…',say:'Ride',ok:true,run})`. `thing` is the object itself (a station, struct, animal, person, door …).
- **Where the thing is.** Give a new kind of thing an `aim`: `{x,z,y0,y1,hx,hz,ry}`: the middle, foot and top in the world, half its width and
  depth along its own axes, its turn. Close round what you see (it is what glows). Stations you add with `stations.push`/`K.station` may carry it too.
- **What it says.** `say`: one or two words ("Ride", "Add wood", "Trade"). A price goes in `cost:{wood:5}`, not in the words. No icons (emoji), no explanations.
- **One thing, one tap.** The first action of a thing is what a tap on E does; more actions of the same thing open as a small list when E is held.
  Keep them few. A counter, stall, board or bench offers ONE action, which opens its cards as a panel.
- **No new keys and no new buttons on the screen.** The old keys go on working unseen, for the tests and the bots.
