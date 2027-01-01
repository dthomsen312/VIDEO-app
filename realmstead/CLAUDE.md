# Realmstead

A first/third-person browser game in one HTML file (three.js r128) with art files beside it, played alone or
online with friends (2 to 4 in a world, joined by link, no account).
Live site: https://realmstead.realmstead-server.workers.dev (Cloudflare Worker + one Durable Object per world).
Design and plan: `docs/superpowers/specs/2026-12-17-realmstead-online-design.md`, `docs/superpowers/plans/2026-12-17-realmstead-online.md`.
The critic's notes on the first hour, collision and towns: `docs/critique/2026-12-17-critic-playthrough.md`.

## Build
`python3 build.py` takes `parts/orig.html`, applies the `parts/edits*.py` files in the order it lists them (exact-text
replacements, each checked by count: `r(a,b,n=1)`, `cut(a,b,new)`) and writes `public/index.html`.
- `RS_OUT=<path> python3 build.py` writes elsewhere, to test without touching `public/`.
- `RS_EXTRA=edits113.py RS_OUT=<path> python3 build.py` applies new edits files after the last one listed (a side build
  of a new edit, build.py unchanged). Once it ships, its `ed('editsN.py')` line goes in build.py above the RS_EXTRA line.
- A build goes on from the last file before which nothing changed (kept in `.build/`, not in git): 0.2 to 5 seconds. `RS_CACHE=0` builds from the start (half a minute).
- Change the game by adding a new `parts/edits<N>.py` (or replacements at the end of the newest one), never by editing
  `public/index.html`. `public/` is what gets published: `index.html` and `art/`.
- What each edits file does and why, and the names to search for: `docs/edits.md`, one paragraph a file, newest last.
  Read the paragraphs of the code you touch; write one for each new file (and its tests in `docs/testing.md`).

## What is where (parts/)
- `town23.js` towns: streets, plots, yards, walking points. `roads23.js` where towns stand, roads, routes for carts and armies.
- `river24.js` river towns: where a town may stand astride a river, its channel, and the plan of its quays, bridge and water gates. `river2.js` their stonework, grates, landings, posts and chains, and the fitting of them to the town.
- `hill25.js` hillside villages: where a village may stand on a slope, its ground, and the level pads cut for its homes.
- `fields.js` the land inside a town's walls (worlds since version 27): `hold27` (training ground, stable: with the plan), `land27` (fields, orchards, hay, greens: once the homes stand), `c.l27`, `plot27` (a home's size), `work27`, `drillers27`, `steedStep27`. `long.js` wide homes: `wide27`, `spread27`, `stock27`.
- `walls.js` a town's walls and gates and the great wall round a realm. `towers.js` its towers: rooms, ladders, decks, flags and cloths, and climbing them. `caves23.js` caves. `dry.js` where water is: under the sea's level only where the land was made low or a way leads from there. `theft.js` home chests, witnesses, guards. `beast.js` animals. `pouch.js` the pouch you drop when you die.
- `ways.js` people's searches for a way, a little a frame (`navAsk`, `navTake`, `navTick`). `turns.js` what the realms' clock and the day's turn set going, a step a frame (`TURN`, `turnSoon`, `turnAll`): work a stroke of the clock starts goes in there, never all in one frame. `stamps.js` letters and signs of the compass and small map, drawn once.
- `doors.js` every door: its leaves, how they hang and swing (away from whoever opens them), who opens them, how they hold you, their hours. `hold.js` stones and logs hold you by the shape you see.
- `tavern.js` a town's tavern of two floors: its plan, bar, stair and rooms; how everyone sits; the keeper; a room for the night. `inns.js` the inns along the roads: such a tavern with its stable, yard and people.
- `climb.js` your place in the world: points, seven steps, how people greet you. `shops.js` shops you buy, stock and grow.
- `build.js`, `build2.js` what you build yourself, of the towns' own parts (`BUILT`, `FITS`, the kit `builtKit`); the towns' smithies and chapels too.
- `setdown.js` shops one buys and sets down, and every building that asks only for room: where it goes, turning, the preview (`SETD`, `setWay`, `setSpot`, `setBad`, `setGhost`), the towns they make for the towns' code (`OWNT`, `setTowns`, `own:true`), who holds them (`docs/owntown.md`; a new
  such shop: `SET_KIND`; a new building one sets down: `SETF`, with a front also `SET_ROW`). `raise.js` the building site it is first, a structure of kind `'~'+id` (`rseOf`), its pieces in the order of the work (`rsePlan`), its builders,
  you hammering along (`RSE`, `RSE_T`: which kinds and how long; `rseNow()`: all stands at once, so in the tests' pages).
- `rammer.js` the ground made level and firm before anything is raised on it (a site's `lv`, `lvgStrike`, `lvgPlan`, `lvgDone`).
- `posts.js` every wooden post, pole and lamp standard (`pstLamp`, `pstFence`, `pstRail`, `pstSpar`, `pstSign`, `pstFinger`; for what you build yourself `K.post`, `K.pole`; a thing of sticks worked by hand: `pstWood` in place of `yWood`).
- `brew.js` honey, grapes, hops, beer and wine and their places. **A new good or place is one line each** (`newGood`, `newPlace`; `NEWG`, `NEWP`); `hewnRod`, `bentL` hand-hewn timber, `growSet` plants in rows.
- `walls2.js` the walls one sets down (`SWL`, `swlPiece`) and what the wall round a player's land is made of (`t.wmk` 1 timber, 2 stone, 3 iron-bound; `SWR`, `swrBuild`, `swrCards`).
- `flowers.js` wild flowers and everything picked by hand (`FLWK` the kinds, new ones only at its end: saved worlds count by it; `FLWH` where and when; `flwPick`, `flwAt`, `flwNear(x,z,r)`; planted ones `FLW.P`).
- `mend.js` the repair hammer and what a damaged building has lost (`MND`, `s.mnd`, `mndNeed` what it takes, `mndBlow`, `mndStrike`, `mndMake` which pieces, `mndHold` what keeps its stones, `mndSet` gone and back, `mndMan` villagers; `s.brn` soot; walls one builds: `walls2.js`).
- `bank2.js` the bank as a house (`bankPlan(h)` every place in it; `bankLock`, `h.bga`, `h.bgt` its gates and strongboxes: whoever writes them is right; `bankBehind`; `bkNum` a painted wall's surface).
- `heist.js` robbing it (`HST`, `hstWhen`, `hstCaught`, `hstEx(realm)` banished for life; `F.law[uid].x`; `KIT.pick`).
- `props.js` the second pack of real things (`PROPS` the table: group, on, size, cost, light, does; `propHome(h)`, `propCastle`; made by `art-tools/props.py`).
- `debt.js` the bank's men after an unpaid loan (`DBT`, `dbtHunts`, `dbtMind`; `m.debt` = whom a man is after).
- `spade.js` each tool its own work (`TWK`, `twkOf`, `twkMay`) and the land shaped by hand (`MOU`, `mouWork`: earth laid or dug and how it slides; `mouMoved`; `mouG(x,z)` the land as it was made; `mouRoot` a plant or stump out for good).
- `bag.js` your bag, the page of all you carry (`bagList`, `renderBag`; I opens it, the goals go away with Y).
- `ownland.js` the open land round a player's own Town Square (`t.open`, `owlOpen`, `owlR`, `owlReach`), the square at the fire (`owlSquare`: well, benches; `owlFire`: the great fire of the higher stages), the stands one buys and sets down (`OWK`, `owlStand`, a station's `spot`), one's own towns in the towns' code (`owlTown`, `cityBy`).
- `plan.js` a house one draws, as data and rules (`plnDo`, `plnCan`, `plnWork`: rooms, walls, roofs that close by themselves, cost), `planhand.js` how it is drawn with mouse and keys and walked through, `planview.js` the view over the blueprint table (`BLP`, `blpOpen`); `docs/blueprint.md`. Joined by edits250, not in the build yet. Their rules are checked without a browser: `node --test tests/unit/plan.test.mjs tests/unit/planhand.test.mjs`.
- `bank.js` the bank, a building of its own kind (`h.kind==='bank'`, `c.bank`; `bankPlan(h)` where everything is, `isHome(h)` = a home or the bank in a home's place; `homeU(h)`, `homeV(h)` half of the width and depth of the walls that stand, never `h.w/2`; a `townSpots(c)` entry with `in` is a place inside a house).
  `signs.js` the hanging signs of the trades (`signHang(S or K,kind,…)` hangs one anywhere; a new trade: a drawer in `SIGN_MAKE`, its arm in `SIGN_ARM`; `docs/signs.md` the old signs they follow; surface 0.28 their metal, wall byte 17 = hangs and stirs).
  `wearpath.js` ways worn by feet (`trodAt(x,z)` 0 to 1; who wears them `trodStep`, how people take them `trodAsk`). `tether.js` hitching rails and posts, horses tied, led and packed, the rope, strangers' tied horses, thieves by night (`TTH`, `m.tth`, `m.tpk`, `tthDo`; more places for posts: `tthTownGen`, `tthRoadsGen`).
- `square.js` the stands on a town's square and its market stalls (`squareParts`, `squareSet`, `squareHold`, `stallParts`). `halls.js` the market hall and its stands (`hallStands`, `stallKind`). `guild.js` the guild hall (`guildParts`, `guildSet`; `glassy(h)`: homes and guild halls, with real glass and walls that fold away). `furn.js` a home's furniture: what stands where, how it is drawn, the hearth, someone asleep. Benches and tool racks: `edits182.py` (`benchSet`, `rackSet`, `homeAll` = a home's pieces and its workshop's). `goods.js` what shops and stalls set out, their signs and workshops. `tools.js` tools left standing about in towns (`tlHome`, `tlOut`). `yard.js` what stands round a town: hay, carts, fences, tents, the lists, the mill, statues. `roofs.js` roofs, eaves and their boards, door hoods, windows in roofs; how far each roof reaches past its neighbours. `crowd.js` everyone past the nearest twelve as real figures, a body in one draw. `arms.js` crowns, helms, shields, weapons, tools and how soldiers hold them (`necks.js`: collars). `hands.js` your own hands in first person. `windows.js` glass you see through, the light in others' rooms, who sees you through a window. `path.js` goals, level-ups, treasure, combat feel. `meadow.js`, `forest.js`, `water.js`, `art.js`, `post.js` the look.
  `quality.js` the picture's size, chosen in play (`edits218.py`: a browser that shows only thirty a second, `QUAL.V`); `gather.js` the frames gathered on the canvas (changed by `edits207.py`). `plates.js` the names over shops and stands, laid on the finished picture (`plateSprite`, `platesDraw`). `flow.js` the rivers' current round the camera, for the water's ripples. `ground.glsl` what the ground looks like, near and far, `leaf.glsl` leaves,
  `farland.js` the land past the loaded squares, out to the horizon. `surface.glsl` what walls, tiles, brick and timber look like
  close to, `wood.js`, `wood.glsl` timber laid by the piece, `fire.js` flames and sparks, `bits.js` the chips, sparks and dust a blow throws up. `clouds.glsl`, `clouds.js` the clouds,
  a map of the sky drawn a strip a frame. `air.js` the haze, `beams.js` the sun's light in the air, `rain.js` rain and snow (`RAIN`, `RAINM`: what is over a place; `uWet`: how wet the land is). `nearby.js` towns' shapes made near you and let go when far, and shapes handed to the graphics
  card a little a frame before they are seen.
- `seen.js` what of a town's block can be seen at all, worked out by a helper thread (`SEEN`, `userData.seen`), `hidden.js` what stands behind houses and walls or beside the picture is left out of that frame (`HID`, `hidBox`; a new list of many things: `hidLay`), `shade.js` the shadows of what stands still, a quarter a frame (`SHC`; something drawn as many that never moves gets `userData.land=1`), `farslice.js` the far land drawn where you look, `woods.js` the woods' shadows dealt out over four frames (`WSH`).
- `logs.js` fires of real logs and coals, by the wood that is left (`woodFire`, `pileSet`, `s.pile`). `lamps.js`, `lamps.glsl` lanterns and the light they throw, a map round the camera, no point lights (`lampPut`, `lampOn`, `LMP`). `yard2.js` the well one looks down, barrels, stacked wood,
  haystacks, thatch from below. `beds.js` garden beds: what grows, stealing from it, warned once and then barred (`CROPS`, `lawOf`, `barred`; a new theft needs `HEAT.hot`/`HEAT.worth` and `crime23`). `horse.js` the horse, its coats and tack, `gait.js` when each foot comes down, `leap.js` its jump (`LEAP`), `rider.js` people's strides and the
  rider's seat, `tracks.js` prints, `fur.js` hides. `rocks.js` scanned rock, ore, clay and dripstone, and the caves' dress. `cards.js` the panels of cards for all that can be bought, built, raised and learned (`tcard`, `counterList`, `PLACES`, `KIT`): one line on E at a counter opens one.
- `aim.js` one E for what you look straight at, its line and small list, the Tab menu, the soft light on the thing (`AIM`, `aimBoxes`, `AIM_ST`, `aimOne`): a new action carries `of` (its thing), `say`, `cost`; no new keys on the screen. Tests play with everything near offered (`window.__near`, tests/init.js), only `aim` as a player does.
- `aimlight.js` the light on what you look at, a mask of the thing itself (`HIL`, `hiFind`: its meshes found by its `aim` box; `userData.land` or `.crowd` = never lit), which thing is meant (`aimOff`, `aimPick`, `aimStrike`), trunks as glass between camera and you (`WGLS`), a trunk cut into stump and
  what falls (`trunkCut`, `STUMP`, `FELL`), the tree house from the wheel (`treeSpot`). `mews.js` a beast's nose and rump kept out of walls (`BODY`, `bodyHold`, `bodyFit`), a town's stable: boxes, doors, horses (`MEW`, `steedStep27`, `m.flo`), the washing line (`WASH`, `clothBar`), a thatch's cut edge (`strawRim`, `CUT_S`).
  `bridgeway.js` small bridges from foot to foot along the road (`bridgeFit`, `b.N`, `b.ramps`, `bridgesRefit`), `wallstair.js` the stairs up a realm's wall (`stairGen`), `signpost.js`, `willow.js`.
- `rooms.js` the inside of a home's roof: `roofIn(h)`, `loftHead(q,x,z)`, `loftGeo`, `loftPut`, `dormPut`; `PK` 9 and 10.
- `stock.js` what is taken from shelves, stalls and homes is gone till it is laid out again; stumps, bare bushes (`STK`, `stkSee`, `STK_LOOT`, `STK_SALE`). `stable.js` your own stable, its page, your horses' levels and armour, what a
  horse does when you leave it, horse thieves (`STAB`, `HUP`, `horseRec`, `horseMind`, `horseDress`). `tycoon.js`, `tycoon2.js` investing in work sites and their people: hours, restlessness, feasts, the market (`TY`, `tyK`, `tyDay`, `tyRisk`, `openSite`; `docs/tycoon.md`).
- `folk.js` who stands behind a counter, the same faces every day, who stops to talk (`KEEPS`, `ctrSpots`, `ctrTick`, `ctrAI`, `folkAs`, `talkTick`; `docs/community.md` has the slices to come). `day.js` a town's day by the clock: the bell, work, noon at the benches, children, the tavern's regulars, lanterns, the watch (`DAYP`, `dayNames`, `dayGoal`, `dayMeet`, `dayAI`, `bellOf`, `nwAI`). `street.js` who of a great town's many people is about, near you (`folkMany`, `folkMax`, `streetTick`, `dayWhere`). `known.js` who knows you by face, how they greet you, greeting first (`KNW`, `knKey`, `knWarm`, `knAdd`, `knGive`, `knNext`, `knArm`; `pth().fk`). `lend.js` who asks you for help: spilled apples, a heavy sack, a lost child (`LND`, `LNK`, `lendTick`, `lendAI`, `lendActs`; `player.load` = your arms are full; `lendRoom(c,x,z,R)` whether there is room in a town for somebody to stand, `lendView` whether you see it).
- `wear.js` what townspeople and settlers wear, by trade, from dice of their own (`wearPick`, `WJOB`, `WVIL`, `WDYE`), the bodies' parts and the garments added to them (`wearInit`, `L.show`), hoods in the rain (`wearNow`), cloth over cloth (`WPULL`).
- `caravan.js` the wagons on the roads: their shapes (`WAGN`, `WAGG`, `wgBody`), what they carry, the ways between the towns (`WAG.trips`, `wagLineG`), driving (`caravanAI`), robbing, your own ones' levels (`wagLv`, `KIT.wg*`).
- `castle.js` … `castle9.js` the castle as one building (worlds since version 23): `castle.js` its plan `castlePlan(H,style)` (`t.plan`; a room by its id, `Q.rooms.R0b` the vault), `castle2.js` what holds you, stations, `castleRoomAt`, `castleMade`,
  `castle3.js` the outside, `castle4.js` the rooms (`CASR`), `castle5.js` drawing, light, doors (`castleTick`), `castle6.js` furniture (`castleLay`), `castle7.js` the court and the flags.
  `castle8.js`, `castle9.js` what its ruler makes of it: a use for each room (`CASV`, `casFit`), the vault, kept by its fire (`KEEP`). `finds.js` the twelve rare finds (`FINDS`, `findGive`, `FDEED`), shown in castles, six of them met on treasure wagons too.
- `online.js` the connection to a world on the site. `server/` the Worker (`src/index.js`) and the world (`src/world.js`).
  The frames between page and server are listed under Task 1 in the plan (Interfaces).

## Online (host-authoritative)
One player's page is the host: it runs the world (armies, sieges, the economy) and sends state every second; the
others are guests whose units are puppets. When the host leaves, another player takes over. Requests from guests go
through `net.req` → `hostReq`. The world is saved in the Durable Object as `world/meta` plus parts `world/p<N>`
(two alternating sets, `p0…` and `p500…`, so a save cut short never spoils a world).

## Rules to keep
- `GEN` is the world version. Anything that changes how land is generated must only apply from a new version
  (now 27), so saved and shared worlds load exactly as they were. Saves write `v`.
  `tests/play/river.test.mjs` loads a saved version-23 world, `tests/play/hill.test.mjs` a saved version-24 world and
  `tests/play/land.test.mjs` a saved version-25 world, `tests/play/plots27.test.mjs` a saved version-26 world (`tests/play/fixtures/`), and each checks nothing moved.
  Things in and by homes are worked out again from code, not saved: give a new one's collider the fittings mark (`fx`,
  a 7th entry in `houseWalls`), or those checks count it as a moved town.
- A world is made only from its seed. Towns save their gate angles (`an`); everything else about them is worked out
  again. Roads are saved to the centimetre (a whole-metre save moved their verges).
- Nothing is placed in a town without passing `fits23`. Streets and walls never move as a town grows; more plots fill.
- The owner's taste: crisp and matte, dark and gold interface, very few words on screen, no hints or instructions,
  no reward for killing civilians. The game's own ideas, not other games': the owner does not want features studied
  from other games (19 Dec). The war is the game's own: soldiers you can see walking up to your realm to attack it.
  What matters most now is that the game looks more realistic and feels more real.

## Testing
Tests need Node 22, Playwright and Chromium. They serve a build and drive real pages (`tests/init.js` gives
`__pump(n,dt)` and sets `__noBench`; what a frame catches counts there as an error of the page; `window.__noDraw=true` skips drawing). What each file checks: `docs/testing.md`.
- Serve a build (`python3 -m http.server 8125 -d public`, or a side build's folder with an `art` link to `public/art`), then
  `node tests/run.mjs -j 3 --url http://127.0.0.1:8125/ war conquest guards` runs play test files (names in `tests/play`)
  three at a time and the timing-sensitive ones alone after them, one line a file, logs in a folder (`--logs`). One file:
  `URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/war.test.mjs`.
- Timing-sensitive (they measure frames or job slices: run alone, with nothing else on the machine, no agents running):
  longframes, deadline, smooth, hitches, walljob, firstframes, beasts, appear, pupmake, townfolk, peoplegeo, startlevel, quality,
  daily, walk, forestlay, mtnlay, roadlay, regions, garbage, townwork, dots; partly landobjs, farland, folk and online motion.
- Which to run for a change (then whatever else the change touches):
  - a loan not paid back: debt, bank; online debt.
  - the bank and robbing it: bank, bank2, heist, known, counters; online heist.
  - war, guards, troops, conquest, raids, sieges: war, rung, conquest, raiders, guards, squads, exposed, death, siegeladder, garrison,
    fieldbattle, warroom, content; online troops, conquest, raiders, ladder, warroom, content.
  - economy, workers, settlers, building: setdown, setshops, rammer, raise, crew, owntown, brew, bank, bank2, heist, props, signs, flush, steady, built, works, grounded, newcomers, woodcut, exposed, ladder, trade, sawbench, drymill, lumbersite, solo,
    timespeed, pasture, bakery, content, shops, nowait, tycoon; online pasture, content, shops, tycoon.
  - your own stable, your horses, what they do when left, tied or led: stable, tether, stablelook, creatures, pasture, stations, inns; online stable, tether, pasture.
  - what can be taken from shelves, stalls, homes: stock, goods, furniture, beds, shops; online stock.
  - caravans, wagons, travellers on the roads, trade: wagons, caravans, trade, content, raiders, route; online wagons, content.
  - what E does, prompts, menus on the screen: aim, aimlight, places, doors, stations, teach, nowait, ladder, shops.
  - your step, how people treat you, shops: climb, shops, nowait, teach, ladder, stations, trade; online shops.
  - rain, snow, what is wet: rain, snow, sky, air, ground, landlook, surfaces, plates; the horse's jump, the mouse: ride, hooves, stable, aim; the thick grass: tufts, grass, ground, landlook; the woods' shadows: woods, shadow, lighter, hidden.
  - fires, lamps, wells, barrels, hay, garden beds, horses and feet, caves' stone, counters and cards: logs, lamps, wells, beds, hooves, rocks, places; with them smoke, fire, yard, works, built, creatures, animalgeo, goods, tavern, inns, shops, ladder, teach.
  - the castle: castle (2 to 3 minutes), castleuse, castlevault, finds, towers, gates, guards, garrison, conquest, siegeladder, level, cuts, aim, nearby.
  - towns, houses, walls, gates: houses, doors, tavern (also: who sits where), inns (route), furniture, goods, tools, townlook (light, ground and roofs), windows, yard, square, halls, guild, bank, signs, cuts (no two things through each other), level (no two faces in one plane), nearby, rafters (roofs from inside), realm, gates, grow, start, route, wallroad; towers (ladders, decks, flags), quays and river (a river's stonework, about 8 minutes the two), greatwall, walls2, walljob and wallcull for the walls; online towns.
  - homes' sizes, the land inside the walls: plots27, houses, furniture, beds, hill, realm, townfolk, wagons.
  - land, roads, rivers, a new world version: plots27, land, river, hill, bridges, bridgewall, roadsave, spurs, start, regions.
  - digging, water and what lies, grows or is worn on the ground (toolwork: tools, earth dug and laid, stumps; wearpath: footpaths, how people walk to a place): toolwork, rammer, blocks, stock, woodcut, wearpath, boulders, dry, dig, death, teach, water, flow, land, river, hill, grass, ground; online dig, toolwork.
  - people and what they carry: helmets (soldiers' helms in their land's colour, what of a garrison shows), townday (a town's day by the clock), farstreet (people for a town's size, seen from afar), counters (traders, familiar faces, talk), known (who knows you by face), lendhand (who asks you for help, what you carry in both arms), clothes (what each wears, nothing coming through it, near as far), figures, arms, hands, folk, crowd, unseen, peoplegear, peoplelod, peopleshadow, instances, guards; appear, townfolk and peoplegeo alone.
  - drawing and frames: behind (what is out of the picture is not moved; walls asked for by the point), lighter (triangles a frame, the same picture), hidden (what stands hidden is not drawn, whatever can be seen is), the timing-sensitive files of the area, alone, and the picture tests (folk, boot, blur, flow, reflect,
    sharp, gather, edges, plates, glthin, peoplegear, surfaces, photos, air, landlook, sky, furniture, dots, ...). A thing that moves by itself needs its material marked so (edits142 in docs/edits.md);
    one that covers much and is mostly hidden needs its place in the painting order (`zo`, edits167).
  - teaching, menus, the path: teach, ladder, nowait, solo, stations, rung (the rival one can always catch: `LOWR`); `tests/climb/run.mjs` plays the path from nothing with a clock on each reward.
- Online (each file starts `wrangler dev` on its own port; `RS_PUBLIC=<dir>` serves another build), one file at a time,
  pvp alone: `node --test --test-concurrency=1 tests/online/join.test.mjs` (also `troops`, `away`, `blip`, `host`, `pvp`,
  `roads`, `motion`, `conquest`, `raiders`, `dig`, `ladder`, `towns`, `pasture`, `content`, `warroom`, `shops`, `setdown`, `rammer`, `raise`, `owntown`, `walls2`, `toolwork`, `debt`, `brew`, `tether`, `wearpath`, `doors`, `stock`, `stable`, `tycoon`, `wagons`, `castle`).
- Server alone: `cd server && npm test`. The live site: `node tests/online/live-smoke.mjs https://realmstead.realmstead-server.workers.dev`.
- `realmstead.bots.run({seed:4242,tests:['spawn','shop','roads','layout','save']})` in the console runs the game's own playtests.

## Deploy
`cd server && CLOUDFLARE_API_TOKEN=<token> ./deploy.sh` uploads `public/` to KV under a new version and deploys the
Worker pointing at it (older versions' files are removed, but for the one that was live until then: pages still
loading it keep their pictures). Build and test first.

## Art
All free CC0: Quaternius (people, plants, animals, some surfaces), and photographs from Poly Haven and ambientCG (`art-tools/photos.py`: stone, lime,
tiles, timber, bark, cloth) and its furniture (`art-tools/furniture.py`, `furniture_tex.py`), baked by the scripts in `art-tools/`.
`art-tools/beasts.py` turns the models in `animals/` into `public/art/beasts.json`. `art-tools/crowd/` makes the people's plainer shapes and their picture
(`crowd.json`, `crowd.webp`: `shapes.mjs`, then `bake.py`; `coat.py` the soldiers' clean coat) and `parts/necks.js` (`necks.mjs`). `art-tools/clothes/` people's garments and how they are packed
(`clothes.json`, `clothes.webp`, `clothesm.webp`; README there).
