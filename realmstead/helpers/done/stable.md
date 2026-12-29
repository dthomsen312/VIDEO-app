# Your own stable, and what your horses learn (edits183)

Files: `parts/edits183.py`, `parts/stable.js`, `tests/play/stable.test.mjs`, `tests/online/stable.test.mjs`. In `build.py` the line `ed('edits183.py')` goes after edits181,
and **after edits187** once that is listed (edits184 before or after 187): it builds with or without edits187 before it, but edits187 cannot come after it (both rewrite the line that offers a horse). Pictures beside this
file: `stable_after_day`, `_dusk`, `_night`, `_armour`, `_page`, `_eye` (there was no stable before, so there is no picture of before).

## For docs/edits.md
- **edits183** (29 Dec, the owner: "The player should be able to create their own stable ... upgrade, depending on their level and resources, their horse's") your own stable and your horses' levels (parts/stable.js). *Stable*
  (B, 40 wood and 10 stone, `BUILT.stable`, `STAB`): one loose box, two, then three (`stalls(s)` = `s.lvl`), under thatch, shingle, then tiles, in timber, with a bay for the tack between them: manger, hay rack, bucket, straw, a name on each
  front, saddles on rails, bridles on pegs, a lantern, and a slate with every horse's name and a stroke of chalk for each level (`stableSigns`, one painted picture a stable). Two poles close a box while its horse is in (`stableBars`, they hold you
  too). A horse of yours has a record `m.hr={n: name, l: six levels, w: armour chosen, s: stable, i: box}` (`horseRec`; saved as `hr`, sent as `hrOut`): swim 0-3, leap 0-4 (1.5 to 2.8 m), speed 0-5 (+5 % each), health 0-5 (60 to 240),
  armour 0-3 (none, leather, mail, plate: 0/25/45/65 % off what it takes), bond 0-3 (`HUP`: what each costs, and the level and rank it asks). A tamed or bought horse left within 14 m of your stable goes into a free box by itself. Your room is
  the number of your boxes (`horseCap`, 1 to 3). The stable's one action opens its page (`stableOpen`): a card for each horse with its portrait, drawn by the game from its own coat, tack and armour (`horsePic`, kept once drawn), and six cards of
  what it can learn, with the keys and marks of every other counter. Left behind (`horseMind`, `m.lv.k`): near you it stands; you 60 m off for 45 s, an untaught one strays, bond 1 walks home by the roads (`armyPathGen`, a slice a frame, at most
  4.2 m/s, in its box within 26 minutes) and is there for all to see, 2 stays about you, 3 also comes when called (`horseCall`: E held on nothing). One left alone can be taken by a friend or, seldom, by a horse thief who leads it off on foot
  (`horseOpen`, `thiefSend`, `thiefMind`); come within 10 m and he lets go. In the saddle: `horseSpd` in the gallop, `HLEAP` in the leap (the horse is at your height and tilts with it: `horsePose`), `horseWet` where it will not wade, `floatY` when it
  swims; a third of a blow to you falls on it (`horseBlow`), and it can die under you. Its armour (`horseDress`, `bardGeo`) is a second skin on the horse's own bones, cut from a smooth shell over its hide that clears the tack: a face plate, a breast
  piece and a rump piece, near and far; made in the time frames have left, the first of each kind once. A horse in its own box stands bare, its saddle on the pegs, unless it wears armour (`horseBare`). Online the host keeps every horse; friends ask with `hup`, `hwear`,
  `hlet`, `hcall`, `hbuy`, `hhit`, `stup` (`horseReq`); a horse hired or bought by a friend is made by the host (`horseHire`), the one that stood at the inn, and if none comes within 9 s the friend has the coins back. Worlds saved before load as they were: their horses are untaught and have no box. Nothing in world generation changed.

## For docs/testing.md
- `tests/play/stable.test.mjs` (10 checks): raising it and its second and third box; nothing in it floats, sinks, cuts or shares a face, level and on a slope; a tamed horse takes a box and a fourth is refused; the page's prices and gates; gallop,
  leap, wading and swimming by level; blows, armour seen within 60 frames, bare in its box; straying, the walk home in under 30 minutes, staying near, coming when called; the thief; one E (skipped on a build without edits187): the slate opens the page, a horse in its box is ridden, E held on nothing calls; saves, old and new. About 5 minutes in one go; checks 1 and 3 make the stable and the horses for the later ones; check 2 counts milliseconds: nothing beside it.
- `tests/online/stable.test.mjs` (4 checks, port 8807, or `STABLE_PORT`): a friend's horse takes a box on both pages; levels are the owner's to buy; on its way home another player can take it; a hired horse is the one that stood at the inn, also when asked for in the moment the friend arrives; no horse, no pay.
- For CLAUDE.md, "Which to run": *your own stable, your horses, what they do when left*: stable, creatures, pasture, stations, inns; online stable, pasture.

## Names for CLAUDE.md
`stable.js` your own stable, its page, your horses' levels and armour, what a horse does when you leave it, horse thieves (`STAB`, `HUP`, `horseRec`, `horseMind`, `horseDress`, `horsePic`).

## With the one E button (edits187)
Done on my side, nothing for you to do: every action carries `of`, `say` and `cost`; a horse is `of` itself, the stable is `of:s.desk`, whose box is the slate on the back wall of the tack bay.
E held 0.45 s on nothing calls your horse: edits183 puts `HCALL.go=1` where `aimDown` finds nothing under the look (its `if(!L.length) return;`), and `horseKey(dt)` counts the time. If you change that line of
`aim.js`, the build stops and says so. The page is in the lists that Tab, Escape and a click beside it close.

## Rulings
- Ruling: anyone of a realm may raise a stable on that realm's land, no workers' places in it — the owner said "the player", not the ruler — if wrong, one test in `buildFor`.
- Ruling: 40 wood and 10 stone; second box 70 wood, 20 planks, 20 stone, 15 coins at level 5 and the first rank; third 110 wood, 50 planks, 40 bricks, 60 coins at level 12 and the third — a first horse's home early, the third a goal — if wrong, numbers in `STAB.up`, `STAB.need`.
- Ruling: you own at most as many horses as you have boxes, one without a stable (taming another lets the older go); with every box full taking one is refused, and "Let go" is on the page — the owner's "maximum being 3" — if wrong, `horseCap`, `horseRoom`. Horses over the limit in old saves stay; hired ones do not count.
- Ruling: a horse that dies or is stolen takes its coat, name and levels with it; its box remembers, and the next horse there starts one level lower in each — a loss that hurts but does not undo hours — if wrong, `horseGone`, `horseReg`.
- Ruling: it stands where you got off while you are within 60 m, and sets off 45 s after you have gone — nobody wants to chase a horse left at a door — if wrong, `HNEAR`, `HWAIT`.
- Ruling: its owner not in the world: an untaught horse stays where it was left, one with a box and bond 1 walks home — nobody should lose a horse by logging out — if wrong, one line in `horseMind`.
- Ruling: a thief of the game's own comes about once in 100 minutes of a horse's time alone, never in towns, never while its owner is out of the world — a danger you hear of, not a tax — if wrong, `HTHIEF.every`.
- Ruling: calling is E held 0.45 s on nothing, no new key — the owner wants one button — if wrong, `horseKey`.
- Ruling: the horse takes 35 % of a blow to its rider, less its armour, and nothing of a fall — health and armour must matter, a jump must stay safe — if wrong, `horseBlow`.
- Ruling: a horse that cannot swim stops at the depth it knows; carried in all the same, it goes back to where it last stood dry — it never drowns — if wrong, `horseWet`, `horseThrow`.
- Ruling: no neck piece on any armour, and the forelock is left out under a face plate — mane and reins lie on the neck and would be cut through — if wrong, a piece more in `bardCut`.
- Ruling: armour is chosen on the page once bought, "None" too — plate hides a pretty coat — costs a row of small buttons.
- Ruling: a hire the host cannot grant at once is tried for 5 s, and paid back when no horse comes — a friend stepping off a coach is a moment behind on the host's page — if wrong, `horseHire`.
- Ruling: the portraits are drawn by one fixed light whatever the hour — they must compare — costs nothing.

## Checks
Two builds, 29 December: this branch as it is, and "joined" (edits187, edits184, then edits183; it builds in the order 184, 187, 183 too).
- play `stable.test.mjs`: joined 10 of 10; branch 9 of 9, the one-E check skipped (no edits187 there). On the build of before (8625) the first nine fail, as they should; the one-E check fails on a page with my lines for it taken out.
- online `stable.test.mjs`: 4 of 4 on both.
- shader errors: none on both; both start.
- Failed on the way and mended: a friend's hire asked for in the moment they arrive was refused and the coins were gone (check written, seen to fail, then `horseHire`); the lantern's plate cut the post it hangs on.
- Check 2 failed once more on the clock (16.6 ms for the biggest stable, 9 allowed) with two other browsers running; alone it passes, twice.
- Making armour, alone on this machine: the first kind 186 ms in all, each further kind about 50 ms, in slices of about 1 ms a frame (longest single step 6.6 ms, once). Until the fine shape is ready a coarser one is worn.

## Found, not mine
- The game's own haystack (edits177, `hayG`): in one of its kinds two straws at the very tip lie 0.2 mm apart, one over the other, facing the same way. Same colour, about a hand's breadth; I left it and leave the haystack out of my own face check.

## Still weak
- NOT run, on your word that you run them on the joined build: creatures, pasture (play and online), built, works, grounded, cuts, level, stations, inns, climb, shops, nowait, prewarm, shaders, meter, hooves, places, content, rafters, and your new aim. Look at these first: aim (I take over your line
  for the horse and add to `aimDown`), built, works, content (a new kind of building in B), stations and inns (Ride, Take, Tame are now `horseActions`; hiring as a guest goes by the host), shops (the saddler's 4 % a step stays, the horse's own speed comes on top), prewarm and shaders (three new materials, warmed in `stableWarm`).
- Frame times were not measured.
- The page is a line taller than a 1280 x 720 window when a price needs two rows; it scrolls.
- Looking at a horse of yours the word over it is "Horse", not its name.
- Not looked at: the stable at the plainest and finest picture setting, and an armoured horse ridden at a gallop.
