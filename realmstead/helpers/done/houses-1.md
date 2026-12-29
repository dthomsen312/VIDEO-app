# Houses, part one: homes open to their roofs (edits184), in worlds of every age

Branch `claude/realmstead-houses-edits184`. Files: `parts/edits184.py`, `parts/rooms.js`, `tests/play/rafters.test.mjs`. It can go live alone. Parts two and three (world version 27) follow in `edits188.py`.
Pictures from the same spot, before (8625) and after: `houses_before_timber.jpg` / `houses_after_timber.jpg`, `…_thatch.jpg`, `…_upstairs.jpg`.

## For docs/edits.md
- **edits184** (homes open to their roofs) and `parts/rooms.js`; the owner, 29 December: "The player should be able to see the inside of the roof like a real house, not just a box with a triangle on top of it. … Maybe you can add a beam so
  it looks like there's support for that triangle roof to be held up. But make sure you also have a texture for the inside of the roof so it looks realistic." Every one-storey home and the top room of the taller ones (shops, halls and what you
  build yourself too) has lost its flat lid; taverns and inns keep the ceilings their bedrooms end at. *The plan* (`roofIn(h)`, kept on the home as `_ri`): the roof's own curve `Y`, how thick its covering is (`u`), where the beams across stand
  (`ties`), bars for what hangs, flues, roof windows, the wall between rooms. *The shapes* (`loftGeo`, one set a size of home, `LOFTS`): rafters by the pair every 0.62 m, a stouter pair at each beam, a purlin a side, a ridge beam, wall
  plates, tie beams 0.2 by 0.22 m with king posts and struts, and between the rafters boards, or rods with the straw over them; the chimney's breast goes up through it in its own stone and its brick stack begins inside that; herbs, onions and a
  shop's rails hang from a beam or a bar at their old height, a stove's flue goes on up. Only as many straight pieces as the roof's curve needs (3 cm). A roof window is trimmed to the roof and open to the room (`dormGeo`, `dormPut`).
  All of it goes into the town's near tiles (58 m; `s.small` in what you build), carries the home's `hid` (it lifts off with the roof) and casts no shadow. *Head room*: `roofOver` asks `loftHead`: a jump ends half a metre under the covering, under a
  beam where the ceiling was. *Light*: the 4th byte of `wall` says 14 "inside a roof" (`PK` 9) or 8 "a wall that goes on up into it" (`PK` 10): no weather there, a ceiling's shade that comes on with the slope, the light of others' top
  rooms going on up when seen from the street, and the sun's shadow asked for from 0.42 m further towards the sun (its tolerance is up to 38 cm and lit the rafters' sides in stripes). The candles of a room (edits176) light its roof as well:
  `uLmpN.x` is how high their light goes (2.95 m under a floor, 12 under an open roof), 0 without any; it ended at 2.95 m and drew a line across the gables. The pale band along the foot of a stone gable stays in the wall (it stood 3 cm into the room).

## For docs/testing.md
- Open roofs: `rafters.test.mjs` (in 490 homes one looks up past the walls to the roof; no hole and no face missing overhead, nor over the wall plates; rafters, purlins, ridge, beams across with a post on each; the chimney up through it in stone; roof windows seen from the room; what hangs hangs from a timber; a jump ends under the roof, lower under a beam; candles light it to the ridge; it folds with the roof and is drawn only near). About 2 minutes.

## Names for CLAUDE.md
`rooms.js` the inside of a home's roof: `roofIn(h)`, `loftHead(q,x,z)`, `loftGeo`, `loftPut`, `dormPut`; `PK` 9 and 10.

## A check of yours that has to change
`tests/play/firstperson.test.mjs`, "in a house your eyes stay in the room…": its limits are the old flat ceilings, and the check now fails on purpose ("floor … over 0.54"). With these four replacements it passes (played from a copy outside the repository on this build: floor -0.21, table -0.16, below -0.21, upstairs -0.24, bar -0.16, wing -0.20, all under the -0.12 asked for):
1. before `    const pick = f => H.filter(f).slice(0, 3), at = (h, x, z)` put the line
   `    const top = (h, lx, lz, k) => { const q = E('roofIn')(h); return q && k === (h.fl || 1) - 1 ? q.top + E('loftHead')(q, lx, lz) : U[k]; };   // (edits184: a top room is open to its roof)`
2. `jump('floor', h, 0, h.d / 2 - 1.5, 0.13, U[0])` → `jump('floor', h, 0, h.d / 2 - 1.5, 0.13, top(h, 0, h.d / 2 - 1.5, 0))`
3. `jump('table', h, t.x, t.z, 0.13 + t.s[1] + 0.02, U[0])` → `jump('table', h, t.x, t.z, 0.13 + t.s[1] + 0.02, top(h, t.x, t.z, 0))`
4. `jump('upstairs', h, 0.6, h.d / 2 - 1.4, 3.02, U[1])` → `jump('upstairs', h, 0.6, h.d / 2 - 1.4, 3.02, top(h, 0.6, h.d / 2 - 1.4, 1))`

## Rulings
- Ruling: every home is opened, shops, halls and the player's own houses too — one rule, and the owner spoke of all of them — if a shop should keep its lid, `roofIn` returns null for it and nothing else changes.
- Ruling: taverns and inns keep their upper ceilings — their bedroom walls end at that height — if they should open too, those walls must first be carried up.
- Ruling: homes with roof windows are opened as well, their windows trimmed to the roof — a lid under a window in the roof made no sense — cost if wrong: a few hundred triangles a window.
- Ruling: what hung stays at its height, from a beam or an added bar — so that nothing one reaches or bumps into moves — if wrong, a bar too many in some rooms.
- Ruling: timber and boards are drawn within 58 m only and cast no shadow — from the street one sees at most a glimpse through a window — cost if wrong: a dark inside of a roof seen through glass from far off.
- Ruling: a jump may take the eyes up between the beams, half a metre under the covering — the old limit would be an unseen lid — if wrong, `loftHead` is the one place to change.
- Ruling: boards a shade lighter than the timbers, no new picture for them — so that the frame reads against them.

## Checks
On the merged build (the lead's 2146e00 with edits184), passed: rafters 10, cuts 10, built 13, prewarm 1, nearby 8, windows 9, goods 6, furniture 12, houses 22, doors 15, tavern 13, works 16, inns 12, grow 3, realm 6, yard 13, gates 10, start 6, route 5, land 2, places 9, logs 7.
**Failed there, one check each; I did not play them on the lead's build without mine, so whose they are is read from the logs, not measured:**
- level, "nor on a stall, a well…": two faces of one haystack 0.14 mm apart (`hay/0`, edits177's shape; nothing of mine touches it).
- shaders, "the first towns … make no new shaders": an instanced shadow shader first made at a bigger town. Mine is neither instanced nor casts a shadow.
- lamps, "its light does not pass through the house": 0.04 and 0.17 of light at two places inside homes, read from the map of light that is worked out from the homes' outlines, which I do not change (three browsers were running; the map is filled a little a frame).
After that list I added the candles' light in the roof (two small replacements, one in a shader): its own new check and "no errors" pass, `err.mjs` gives `[]`, and it was looked at by night. The list was not played again on it.
Not run: river, hill, quays, spurs, bridges, regions, walljob, the online tests, and `firstperson` as a whole.
Cost against 8625, one sample each: streets +0.5 to +2.4 % triangles, draw calls the same; in a home and upstairs no more than before.

## Looked at
One- and two-storey homes of stone, timber and plaster, thatch and tiles, in the morning, at noon and at night (not at dusk), a smithy, a hall, a butcher, and your own hut, healer, florist, barracks, school, library and bakery; once at the smallest picture (`QUAL.lvl=3`). Not looked at: a person standing in the room.

## Still weak
- The frame looks much alike from home to home: sizes differ, the kind of truss does not.
- No sleeping loft over part of a room; the brief allowed one, nobody has it.
