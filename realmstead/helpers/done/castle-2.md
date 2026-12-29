# The castle, step two: what its rooms are for, the vault, the bedchamber, the rare finds (edits189)

Goes in build.py after `edits186.py` (step one, `castle-1.md`; it is in the build already), after `edits193.py` as tested. New files: `parts/edits189.py`, `parts/castle8.js`, `parts/castle9.js`, `parts/finds.js`, `public/art/finds.webp`, `findsn.jpg`, `finds.bin`, `finds.json`, `art-tools/finds.py`,
`tests/play/castleuse.test.mjs`, `castlevault.test.mjs`, `finds.test.mjs`, `tests/online/castle.test.mjs`. No existing file was changed, but for one number in my own `castle.test.mjs` (step one): the new door boards may begin 1.4 m above
the floor, not 1.3 (`s.kind === 'csign'`). Take that line with this step, or its second check fails.

## For docs/edits.md

- **edits189** (what its ruler makes of a castle) with `parts/castle8.js`, `parts/castle9.js` and `parts/finds.js`; the owner, 29 December: "I want the player to be able to choose what happens in these castles, what happens in the rooms, what
  these rooms are dedicated for. A player should be able to buy a vault if they want, so they don't have to keep their money in the bank", "have a bedroom that they can customize with their trophies and totems and random things that they
  find around the world", and "find a couple assets for really rare trophies and statues and cool artwork … that somebody is able to find if they do certain activities, or they stumble across it in the woods, or they do a quest, or they
  find some secret". *What is kept*: `KEEP.m[<number of the castle's fire>]` = `{u:{room:use}, v:{n:chests,d:door,g:guards,c:coins,t:night of the last thief}, s:{place:find}, c:cloth, f:whose}` and `KEEP.got[find]` = `[day, name, who
  carries it]`, saved with the world (`keep`, `finds`; a save from before has neither and loads as it was), cleaned on the way in (`keepClean`, `keepGot`), sent whole to friends when it changed (message `keep`). The host decides
  (`keepDo(d,uid)`, acts `KEEPDO`: use, cloth, up, down, vin, vout, vup); a friend's page pays, asks (`keepAsk`) and gets back what the host refuses. *Laid on the building* (`casApply`, every half second and after each act): a room whose use,
  cloth or coins changed gets its furniture, what holds you, what one can do there and its shape anew while the old one stands (`casRefit`, `CAS.redo`); hearth, doors and windows stay. *The rooms*: a carved board hangs by the door of each
  room that can be given a use (`castleSigns`, `casSign`; those of the palace and the great tower, not the hall, the kitchens, the gaol, the gatehouse or the round towers); E there opens the cards (`#keep`, `keepPages`): library (+10%
  learning, three count; one reads once a day at its lectern), chapel (+2 mood, two), feast hall (+3 mood, one; a meal a day at its table), guest room (+8 coins a day, six), barracks (+8 soldiers, five), armoury (+2% blows, four), guard room
  (+10% thieves caught, three), workshop (a workbench), herb room (+15% healing, three), study (+5% taxes, three), larder (−4% food eaten, four), trophy hall (+6 coins a day for each find shown there). `CASV` holds them, `casCount(fac,use)`
  counts a realm's rooms, `casPrice` goes by the floor, `casFits` offers only what the room has space for. *The vault* (room `R0b` behind the strong door): chests in four steps hold 2,000, 6,000, 20,000 and 60,000 coins, the door gets iron
  bands, then steel, one guard or two stand at it (`VCAP`, `VBUY`, `vaultMen`); the coins on its floor grow with what lies in it. Death does not touch it; soldiers are paid from it after the purse and before the bank (`vaultPay`). A thief may
  come by night (`vaultNight`: 22:00 to 4:00, from 100 coins, at least three nights apart): near you he walks in from the street, by the gate, the court and the rooms below, works at the lock (5, 13 or 24 seconds, by the door), takes a tenth
  to a fifth of it, at most 400, and walks out again (`vaultThief`); struck down, it all goes back. With nobody near one is told how it went. Who conquers a castle has what lies in it: a lord half, a player all. *The bedchamber*: plinths,
  oak shelves and wall hooks for five, eight or ten finds by the castle's size, and cloths in six colours; two broad bases stand in the great hall, more places in galleries and trophy halls. A place is a piece of the layout with a name (`pl`:
  p a plinth, b a base, h a hook). *Rare finds* (`FINDS`, twelve, each once a world): where they lie comes from the seed alone (`findPlaces`, `findCell`; the land is untouched, `GEN` stays 26): the Bronze King in a great cave, the Whale on a
  shore, the White Horse and the Stone Cat on old shrines in deep woods, the Long Sword and the Blue Vase at ruins; the others are won by deeds (`FDEED`): the Marble Head by a ruler's letter, the Lion by a tournament, the War Horse by a race or a
  joust, the Bull by a great hunt, the Mill by a rescue or an escort, the Old Street by a bandits' camp or a bounty. They are scanned works from Poly Haven (CC0), baked by `art-tools/finds.py` on a sheet of their own (pictures 0.97 MB,
  shapes 0.66 MB, fetched when one is near), drawn with the furniture's own shaders. A place in the wild is looked for a few tries a tick (`findCell`, `findRuin`; at most one square of the land made for it a step): clear of all that grows or lies
  there by the size it is drawn (`findBare`), at a ruin clear of posts, benches, columns, the terrace, the broken walls and the chest, and in sight of the fire (`findPosts`), and everywhere clear of what somebody built there long before (`findBuilt`). Grass and flowers stop at its steps, nobody digs or builds there
  (`findFoot`, asked by `innFoot`; `findCells` for blocks), and once its work is taken a shrine stands on, bare. *And*: a town that grows leaves its castle standing (`t.ckey`). Before, each growth of any city planned and shaped its castle anew, and whoever stood
  inside saw the rooms go and come; now nothing is worked out at all when nothing changed, and in new colours it keeps its plan and what was chosen for its rooms.

## For docs/testing.md

- What its ruler makes of a castle: `castleuse.test.mjs` (8 checks, about 1 minute 45: the signs, prices, a room furnished anew with what holds you and its seats, what each use gives, saved and loaded, a town's growth leaves it standing),
  `castlevault.test.mjs` (7, about 1 minute 45: chests, door, guards, death, pay, the thief told of and the thief walking in and out, a castle that changes hands), `finds.test.mjs` (6, about 1 minute 30, `SEED=7` for another world: shapes,
  places in the wild with nothing through them, taken once with the shrine left standing, won by deeds, shown in a castle, kept) and `online/castle.test.mjs` (6, port 8819, about a minute: a friend's castle, use, coins and finds, counted by the host, there when the host goes).

## Names worth knowing (CLAUDE.md)

- `castle8.js` what a castle's rooms can be made into and how that looks (`CASV`, `CASNEW`, `CASDR`, signs, prices); `castle9.js` what is kept, shared, paid and given (`KEEP`, `keepDo`, `casApply`, `casCount`, the vault and its thief, the `#keep`
  panel); `finds.js` the rare finds (`FINDS`, `FDEED`, `findPlaces`, `findGive`). A new effect of a room: `casCount(fac,'<use>')`. `m.vth` marks a thief on his way, `m.vgd` a vault's guard; both are `traffic`, so no save holds them.

## Rulings

- Ruling: a room gives something only once its ruler has given it that use and paid. As built it is only furniture. Else a crown would bring twenty effects at once. Wrong: a library that stands there already seems idle; then it costs half and no planks.
- Ruling: a use is offered only where its furniture has space (two beds for a barracks, an altar and two pews for a chapel). Wrong: a card is missing in a small room and one may wonder why.
- Ruling: only so many rooms of a use count (the dots on its card), so that the rooms differ. Wrong: numbers, all in `CASV`.
- Ruling: prices by the floor, 40 coins and 1.2 a square metre, and planks. Wrong: numbers in `casPrice`.
- Ruling: the vault is always where the plan has it, behind the strong door, bare until chests are bought: 150 coins and 10 iron for the first 2,000. The bank stays as it was; it is safe everywhere, the vault is nearer and can be robbed or taken. Wrong: one who wants no risk never buys it; prices and sizes are `VBUY` and `VCAP`.
- Ruling: a thief comes in at most one night of five from 100 coins on, three nights apart at least, and takes 10 to 20%, at most 400. The owner wants the vault to be a choice, not a trap. Wrong: `vaultNight`, `vaultPart`.
- Ruling: until the strong door he passes for a visitor to soldiers and townspeople; guards you hired know him there. Else the watch would strike him down at the gate and nobody would ever see him. Hit, or seen at the door, everybody knows him. Wrong: a watch that lets him by seems blind; then he is known from the gate on (`vaultThief`) and hardly ever gets in.
- Ruling: no reward for killing him but one's own coins back. Wrong: guards seem poorly worth their price; then a few coins more in `vaultBack`.
- Ruling: a lord who takes your castle takes half the coins (his soldiers' share) and keeps the rest there, so that one can win it back; a player who takes a lord's castle finds 150, 300 or 600 coins in its vault, once. A crown inherited begins bare. Wrong: a siege lost hurts too much, or one won pays too well: the numbers are in `keepHands`.
- Ruling: each find is once a world, not once a player. Friends race for them; the first the host hears has it, and its other places go bare. Wrong: in a world of four somebody may have none; they can still see them in the castle.
- Ruling: a find won by a deed comes one time in four, by the fourth for certain. Wrong: `findDeed`.
- Ruling: what one carries is not lost at death and goes with a friend who leaves; what stands in a castle stays there when the castle is taken. That makes a castle worth taking back. Wrong: a friend who never comes back keeps a find out of the world for good; then it must fall back to its place when they leave.
- Ruling: once its work is taken a shrine stays, bare, and so do its other places. It vanished from under one's feet before. The whale and the king leave nothing. Wrong: a bare shrine puzzles one who comes too late; it says no more than that somebody was here.
- Ruling: whoever lights a ruin's fire loses the find that lay there, as the ruin's chest is lost (its square is laid out anew). The same find may lie at the two other ruins of its kind. Wrong: one may lose it there without ever having seen it.
- Ruling: nobody digs, builds or lays blocks at a shrine (houses keep off by their footing, a fire 14 m, blocks three cells), so that it lies in the same place each time a world is loaded. Wrong: somebody wants to build a chapel round it;
  then `findFoot` and `findCells` let them, and the search (`findBuilt`) must stop asking.
- Ruling: small works are a little larger than they are (the horse 2.1 times, the cat 1.7), else one would not see them on a plinth from a door. Wrong: they look too big beside the marble head; the scale is `s` in `FINDS`.
- Ruling: wooden shelves hold what a plinth holds, so that five to ten finds have a place in the bedchamber of even the smallest castle. Wrong: a marble head looks heavy for a shelf; then the small castle has fewer places.
- Ruling: coins, swords and hooks in a castle's rooms gleam by lamplight, by the way each face turns, in the shader. No new lamp. Wrong: too bright or too dull on a real graphics card; it is one factor (2.6) in that line of `edits189.py`.
- Ruling: lords of the other realms leave their rooms as built. Wrong: their castles differ inside only by their plan and what step one put there; then `casUse` needs a choice by realm.

## Checks

Build: the lead's branch at eaf9005 (edits186 and edits193 in it) with edits189 after its own files (port 8644). "syntax ok", no script or shader error at the start, no name used twice.

| Test file | Result |
|---|---|
| castleuse (8 checks), castlevault (7), castle (9) | all pass |
| finds (6), in world 4242 and in world 7 | 6 pass, 6 pass |
| online/castle (6) | 6 pass, 51 s |
| castleuse, castlevault, finds on a build without this step | 0 pass, as they should; the checks that no bush, post, wall, house or block goes through a find were each seen to fail without their rule |
| built 13, dig 15, grass 1, undergrowth 1, grounded 6, grow 3, inns 12, conquest 12, wagons 11, caravans 2 | all pass |
| alone, one after the other: daily 1, hitches 13, smooth 3, firstframes 2, garbage 2 | all pass |

This step on the lead's branch an hour older (7d3ec2e, without the wagons):

| Test file | Result |
|---|---|
| gates 10, towers 9, guards 3, garrison 6, level 9, cuts 10, aim 12, nearby 8, content 19, death 17, stable 10 | all pass |
| alone: deadline 3, walk 1 | pass |
| siegeladder (9) | 8 pass, then 9. Check 5 (your soldiers following you up a ladder: one is seen for a frame 0.5 m from the middle of the wall) fails often, and not by this step: with it once of two runs, on a build with step one only three of three, on 7d3ec2e without the castle two of two, on the game before it two of four |

This step on the lead's branch of the afternoon (46be2b3 with my step one), before the finds got their free ground:

| Test file | Result |
|---|---|
| war 14, climb 7, shops 12, stations 7, doors 15, land 2, raiders 7, squads 7, tavern 13, furniture 12, stock 10, tycoon 18 | all pass |

- The thief was played through in all three sizes, in, at the lock and out: 249 and 337 of 2,000 coins in the two larger ones, away after 82 and 96 seconds.
- What the finds' search costs: 0.04 ms a tick on a ride past a ruin, 2.5 ms at worst; on a ride of 11 km 99 steps in 100 under 0.2 ms, 4.3 ms at worst (a new square of land made), none left open.
- No new shader is made in play (the castle from outside, five of its rooms, finds on show, a find in the wild); nothing of a shrine hangs over a slope at 31 places looked at.
- **Not run:** the other online files; river, hill, townfolk, people and picture tests; a real graphics card.

## Weak points

- Nobody works in the rooms one furnishes: no cook in the feast hall, no smith in the workshop, no guests. Only the vault has people, its guards and its thief.
- A find a friend carries leaves the world with them until they come back.
- Not seen on a real graphics card.
- The finds' models came from dl.polyhaven.org, as the brief says: gothic_statue, bronze_whale_statue, marble_bust_01, lion_head, horse_head, bull_head, antique_ceramic_vase_01, antique_estoc, fancy_picture_frame_01 and _02, horse_statue_01,
  concrete_cat_statue.

Pictures beside this file: `castle2_after_cards.jpg` (a room's cards, the vault's), `castle2_after_bedchamber.jpg`, `castle2_after_vault_chapel.jpg`, `castle2_after_finds.jpg` (the twelve), `castle2_after_wild.jpg` (the king in his
cave, the horse on its shrine, the sword and the vase at ruins). For the state before see step one's pictures.
