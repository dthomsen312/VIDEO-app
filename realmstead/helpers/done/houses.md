# Houses, parts two and three: larger homes, and the land inside a town's walls put to use (edits188, world version 27)

Branch `claude/realmstead-houses-edits184`, on top of your 7d3ec2e (the castle in the build, edits193 not yet). For build.py: `ed('edits188.py')` as the last one, after everything that is in your list there.
Files: `parts/edits188.py`, `parts/fields.js`, `parts/long.js`, `tests/play/plots27.test.mjs`, `tests/play/fixtures/world26-seed2024.json.gz`. No existing file is changed; what your tests need is one script, `helpers/done/houses-tests.py` (see "Your tests").
Pictures from the same spot, before (version 26) and after (27): `houses_before_town.jpg` / `houses_after_town.jpg`, `houses_before_empire.jpg` / `houses_after_empire.jpg`; new: `houses_after_drill.jpg`, `houses_after_field.jpg`.

## For docs/edits.md
- **edits188** (larger homes and the land inside the walls, world version 27), `parts/fields.js` and `parts/long.js`; the owner, 29 December: "I think some of the houses are just really small. … I want you to make the inside of the houses a little bit larger. And if it has a
  triangle roof, it doesn't need to be a square house", and "I want you to make sure that things are spaced out well in the kingdoms and that there's extra land, if there is extra land, between the walls and the houses, that land gets used as farmland or training grounds for
  troops, or whatever else you can think of, maybe stables, so that there's not horses running around the kingdoms randomly." `GEN` is 27; a world saved before that stands as it stood. *What stays*: a town's place, radius, walls, gates, streets and roads. *Homes*
  (`plot27(zone,vil,r)`: width, depth, long or not): 25 % more floor in an empire or a city (72 → 90 m²), 24 % in a town, 41 % in a village, whose homes were the smallest (52 → 73); 24 to 36 % of them long houses up to 14.9 m wide under one roof. There are fewer (empire 285 → 240, city
  86 → 66, town 80 → 58, village 47 → 36), because the streets are the old ones. *Wide homes* (`long.js`): windows all along the walls (`spread27`), five upstairs and three in the roof from 12.4 m on (`wide27`), and rooms furnished to their ends (`stock27`: the widest bare square of each floor
  is looked for on a 25 cm grid and gets a piece at a wall or a group on the floor, a table with stools, a spinning wheel, chairs, a settle, until none is wider than 3.5 m below or 4 m upstairs). *In worlds of every age*: doors 2.1 m and more, upper rooms 2.7 m from the boards to
  the ceiling. *The land* (`fields.js`): the training ground, the stable and its paddock are set down with a walled town's plan, before the homes (`hold27`); what the homes then leave free is parcelled out each time the town is laid out (`land27`), along every side of every
  street (`sides27`, `side27`), the outermost first, as deep as the land is open there, and behind the homes as crofts, one fence between two parcels: fields of the garden beds' own crops in rows of earth, orchards, hay meadows, a drying green or three. Nothing of it is saved: `c.l27` = {drill, stable, pad, fields, orch,
  green, hay, all} is worked out again from the town. No fence comes nearer than 5 m to the wall's middle line (`WALL27`), and none before a gate or on a wall walk's ladder. Bare squares of 7 m inside the walls: empire 1018 → 15, city 88 → 0, towns 45, 49, 40 → 5, 0, 3, villages 12 to 56 → 0 to 6. *Fields* are strips the size of a garden bed (6.2 by 1.6 m) with its plants, so one
  picks, or steals, from them with the same E; a strip is drawn plant by plant within 10 m, whole to 32 m, thinned to 118 m (`far27`, `THIN27`), its bank of earth is part of the town's mesh. *People*: farmers, woodcutters and water carriers have places there by day (`work27`), others stroll through (`stroll27`), and four to six soldiers of the
  garrison strike at pells and shoot at butts by day (`drillers27`), all home by night. *Horses*: a town's own stand in its stable and paddock and go in and out in the evening and morning (`steedStep27`), each page moving its own like an inn's; no wild horse comes up in a town or within 30 m of one, in worlds of any age.
  *Mended on the way, in every world*: a door that swung open beside you as you arrived from afar drew you back to where you had come from (`doorSwing` reckoned from your place in the frame before: carried 480 m in `furniture.test`); the foot of a tall chimney leaned out through its breast; for some looks the tallest sleepers came
  up to 1.5 cm through a carved bed's quilt; in a town whose homes are a multiple of five all its folk shared a fifth of them; from the street one looked between a roof window's side wall and its little roof, 6 cm of nothing, at the back of the tiles; the lower half doors of a town's stable had no top; a home's
  eaves went into the roof of a market hall or a guild's house beside it (`roofTrims` knows them now); a strut of a balcony stood 3 mm inside its side beside a wide door. *Only from 27*: a cart needs free ground for its shafts too, two haystacks keep apart, a water butt goes to a corner where its pipe
  meets no shutter and its barrel no footing (`butt27`), nothing stands in a cathedral's rounded end, hay stands on near-level ground.
  *Garbage*: with fences and trees a town files more boxes, and a person's push out of them read four numbers of each anew (1107 bytes a call, of 1000 allowed; without this file 968 to 1002): each square of a town keeps them as plain numbers (`cellPush27`; `COLV27` moves on whenever a box is filed, moved or let go) and asks only a box within reach (972).

## For docs/testing.md
- Larger homes and the land inside the walls: `plots27.test.mjs` (a saved world of version 26 stands unmoved, piece by piece; in a new one towns keep places, walls, gates and streets; floor sizes and long houses; nothing stands in anything else, on a street, in a gateway or by the wall; doors 2.1 m, upper rooms 2.7 m; windows and furniture of wide homes; bare land counted in 7 m squares; training ground, stable and paddock fenced with a way in; no loose horses; soldiers at drill and people in the fields by day, home by night; no door draws you back to where you came from; whoever walks in a town is held by the same boxes though their places are kept as plain numbers). About 1 minute.

## Names for CLAUDE.md
`GEN` is now 27; `tests/play/plots27.test.mjs` loads a saved version-26 world and checks nothing moved. `fields.js` the land inside a town's walls: `hold27` (with the plan), `land27` (once the homes stand), `c.l27`, `plot27` (a home's size), `fd27`/`strip27`/`far27` (a strip of a field: a garden bed with `fd`), `work27`, `drillers27`, `steedStep27`. `long.js` wide homes: `wide27`, `spread27`, `stock27`.

## Your tests
`python3 helpers/done/houses-tests.py` changes eleven of your files (17 texts, each checked by count; it writes nothing if one does not fit). Tried on a copy of `tests/` against this build, results under "Checks". Why:
- `land`: the version is 27.
- `cutfind`: a leaf has two sides in one place, and which of the two was met first was chance ("a hole in the roof" at a flower box). It takes the front.
- `hill`, `beds` 1, 2, 11: a field's strips (`fd`) follow their ground and have no boards; the garden beds are counted without them.
- `furniture` 10: a town's list of homes (`folkQ`) went on sending people to the bed that was being looked at.
- `townfolk` 1: the soldiers at drill are made with the town's folk, after its guards.
- `doors` 13, `realm` 1: fewer and larger homes (20 doors drawn near instead of 21 and more; your own town at stage 11 has 24 homes of 84 m² with a training ground, a stable, 12 fields and 5 orchards, instead of 34 of 67 m²).
- `lamps` 2: it reads what a place has of a lamp's fall-off, not how light it is: 7 to 9 m from a lamp a ratio of 1 is a light of 0.002, against 0.7 to 1.1 before a lit door.
- `windows` 3: it looks through a one-storey home's window; the first home is one of two storeys now.
- `tavern` 8: the keeper is lent a real figure some frames after you come in; it waits for that.

## Rulings
The plan
- Ruling: from version 27 on a town keeps its place, radius, walls, gates, streets and roads; only plots and free land change — so roads, armies' routes and castles (edits186) need nothing new — if wrong: as the streets are the old ones, larger homes are fewer (empire 285 → 240, village 47 → 36).
- Ruling: long houses, no cross wing — an L-shaped plan needs its own plots, rooms, roof valley and furniture rules, and you asked for a quick handover — if the owner wants it: a wing on the ground must go in before version 27 is live, or wait for 28; a cross gable in the roof alone can come at any time.
- Ruling: a long house is one volume under one roof — everything that asks for a home's outline stays true (`homeAll`, `homeSt`, `wingOf`, `doorsOf`, `FSZ`) — if wrong: long roofs look alike.
- Ruling: training ground, stable and paddock only in walled towns, set down before the homes — a village has no garrison — if wrong: `hold27` is the one place.
- Ruling: your own town at stage 11 holds 24 homes for 34, and a realm's strength counts 0.6 a home — it falls alike for all realms — if wrong: raise that number for version 27.
- Ruling: the empire keeps its old fields outside the inner walls, with new ones round them.
The land
- Ruling: field strips are garden beds (`fd`) — picking, stealing and growing again come with them — if wrong: a town has up to 1640 strips; they are drawn plant by plant only within 10 m.
- Ruling: a parcel too small or crooked for rows becomes an orchard or a meadow, a croft's rows run away from the house, and what is left bare gets a tree, a hay cock or a bed.
- Ruling: fields, training ground and stable yard are trodden earth, orchards and greens good grass, in every country — so that they read from afar.
- Ruling: no use of the land nearer than 5 m to the wall's middle line, homes 7.2 m — wall walks, ladders and defenders keep their way.
- Ruling: at most about 12 parcels a town are places people walk to — path finding stays as quick as it was.
- Ruling: soldiers at drill are townsfolk with the job 'guard', not soldiers of the garrison — nobody's army grows, and in a fight they run like others — if wrong: `drillMade27`.
- Ruling: a town's horses belong to each page, like an inn's — nothing goes over the net — two friends may see one at another place in the paddock.
- Ruling: no wild horse in a town or within 30 m of one, in worlds of any age; `stableAt()`, where you hire one, stays as it is.
- Ruling: training ground, stable and paddock push no action, key or button; a field's crops answer to E like a bed ("Steal", or picking in your own land; looked at with your aim code: it finds them).
In worlds of every age
- Ruling: doors 2.1 m and more and upper rooms of 2.7 m come to all homes — they are drawn, not saved; the floors between got 2 cm thinner for it.
- Ruling: what is mended on the way (see the paragraph) holds for all worlds, where nothing that is laid out or saved moves by it.
- Ruling: wide homes get more windows, three windows in the roof and more furniture, but no second chest — more loot was not asked for — and only from 27, never in homes you built.

## Cost
Against version 26, 32 street spots each, triangles drawn: empire +12 %, city +13 %, town +17 %, square town +9 %, village +11 %, the smallest village +27 % (573k → 729k); the most at one spot 2.09 → 2.32 million; draw calls 287 → 294, 357 → 364, 297 → 329, 319 → 310, 363 → 354, 249 → 262. Work a frame: median 6.2 → 6.2 ms, 95 % 9.7 → 9.0. A new world loads 0.2 to 0.6 s later (3.2 and 3.4 s → 3.4 and 4.0 s, two runs each). Measured before the last mends, which add four triangles a roof window and nothing else to draw.

## Checks
Seed 4242. Where a file of yours is under "Your tests", it ran with `houses-tests.py` applied.
- **On your newest** (7d3ec2e with edits188 on top, build 10494975): plots27 13, caravans 2, route 5, level 9, cuts 10, stable 10. All pass. (`wagons` 1/11: edits193 is not in the build yet; mine and it apply together in either order, not played.)
- **With your castle** (your 81e9f69 with edits188 on top, build 10491606): plots27 13/13, castle 9, level 9, cuts 10, nearby 8, aim 12, gates 10, guards 3, garrison 6, conquest 12, siegeladder 9, towers 9, wallroad 7. All pass. `stable`: see "Swings".
- Before the castle was merged in (your 46be2b3 with edits188 on top, build 10275027): **plots27 13/13** (seen to fail without edits188; the check on the boxes also seen to fail with their reach cut: 85 of 4469 places). houses 22, doors 15, gates 10, towers 9, garrison 6, tavern 13, wallroad 7, conquest 12, guards 3, raiders 7; alone: townwork 4, townfolk 3, garbage 2, smooth 3, walk 1. All pass.
- The build before it (only the boxes' plain numbers came after): level 9, cuts 10, hill 8, beds 11, rafters 10, nearby 8, river 11, quays 8, bridges 1, greatwall 6, wallcull 1, grass 1, ground 4, roadsave 2, spurs 5, newcomers 3, exposed 6, trade 2, crowd 1; alone: hitches 13, firstframes 2, startlevel 4, daily 1; **online**: towns 3, join 10, shops 7. All pass.
- Before the last mends: yard 13, land 2, windows 9, realm 6, lamps 8, furniture 12, goods 6, shops 12, ladder 2, teach 15, wells 7, climb 7. Before your 46be2b3 was merged in: places 9, grow 3, works 16, inns 12, aim 12, stock 10, start 6, route 5, built 13. All pass.
- **Swings, on your build without mine too**: `stable`: mine 10/10 twice and 9/10 once (9: no horse was in its box as the check began), before the castle 9/10 (10: "each goes back to its stall", 1 of 2); yours 9/10 (10, the same words), before the castle 8/10 (10, and 2, a time measured with other files running). `deadline`, alone: mine 3/3, 3/3 and 2/3 (24 of the 25 squares of ground round you made); your build without mine in the same minutes 3/3 and 1/3.
- **Not run**: the other online files; `firstperson`; the timing files walljob, forestlay, mtnlay, roadlay, regions, quality, appear, pupmake, peoplegeo, beasts, landobjs, farland, folk, dots; the play files that touch neither towns nor land. No measure on a real graphics card.

## Still weak
- No cross wing: homes are long or square, all under one roof. A wing on the ground changes plots, so it goes in before version 27 is live or waits for 28.
- More to draw: 9 to 17 % more triangles in a town's streets, 27 % in the smallest village (see Cost). The first thing to thin, if a real card feels it, is the field strips from 32 m on (`THIN27`).
- Fewer homes in a town, as the streets are the old ones.
- Fields share the garden beds' crops and strips, so large ones look regular from a wall.
- Not mine, seen on the way: from a wall or a tower the shadow of a large tree or a wall ends in a straight line across the ground, where the sun's shadow map ends (48 m round you in a town); the pictures `houses_before_empire.jpg` (your build) and `houses_after_empire.jpg` both show it at the lower left.
