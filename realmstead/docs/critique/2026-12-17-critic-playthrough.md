# Realmstead: a critic's playthrough

17 December 2026 · world version 23 · built `public/index.html` as it stood today

I played Realmstead twice over: once as someone who has never seen it, and once as a developer with a tape measure.
The first pass covers the opening hour of seed 993368, goal by goal. The second pass measures collision, slopes and
ground height. It then surveys 80 towns across eight seeds (993368, 1, 21, 77, 610, 2026, 4242, 9001).

**How I played.** I ran headless Chrome (SwiftShader) through Playwright. The game's own API (`window.realmstead`)
did the input, so I could fix the frame rate exactly. Screenshots are 960x540 at 2x. The aerial views
(images 08–11) use a separate camera that skips the game's colour grading, which is why they look washed out. The
white zigzag lines in those views are seams between near and far terrain meshes. They show only from that height.
Every number below can be reproduced from the seed, coordinates and steps given.

---

## Summary

Realmstead already *looks* like the game the owner describes: lit meadows, matte dark-and-gold panels, towns full of
people, and a notice board that hands you a reason to walk somewhere. In the first ten minutes, lighting your first
torch, founding a realm and hearing "the kingdoms take note" is a genuinely good moment.

Three things get in the way of that feeling, one for each of the coming projects:

1. **Movement is not yet trustworthy.** Every house wall in the game is 28 cm thick. Collision runs once per frame
   with no sweep, so walls can be passed through at speed. Sprinting walks straight through a house below about 21 fps. A dash
   started against a wall goes through it at 30 fps. I measured 12 out of 12 houses at 20 fps. On the other side, one sixth
   of the land is too steep to walk up, and touching it stops you dead with no slide. On four of eight seeds the
   straight line to the first village runs into such a face.
2. **The game teaches the first ten minutes well, then stops.** The goal card and gold marker are excellent. But the end of
   chapter 1 sends you to a chest 45–75 m underground in a cave on five of eight seeds, with the marker pointing
   through rock. Chapter 3 opens with an unmarked diplomacy goal. Hunger and the first night arrive before
   food is ever mentioned. And the build menu shows dragon roosts and gas wells on day one.
3. **Every town is a flat disc pressed into the land.** The disc is cut up to 144 m into mountains and filled up to 33 m
   over valleys. 41 of 80 towns create new cliffs at their edge, and five are poured over lakes or the sea. No
   v23 town uses a river, lake or coast as a feature: the island and valley sites from earlier versions are switched
   off, and there are no bridges anywhere in the code. The owner's examples (houses stepping up a mountainside, a river
   through a town with gates on both banks) cannot happen yet. The data and hooks to build them are mostly in place.

---

## 1. The first session (seed 993368)

Spawn is at (0, 0), height 18.5 m, on a grassy shelf ringed by cliffs. The intro sweeps the camera down to the
player. The opening view (image 02) is strong: warm low sun, dense grass, layered rock faces behind.

| time (game min) | what happened |
|---|---|
| 0 | The HUD shows a level ring (1), goal card "First light 0/7 · Gather wood 0/10", clock, minimap, "Plains / Unclaimed", three bars and a hotbar. A gold diamond with "14 m" hovers over the nearest tree and is repeated on the compass. |
| 1 | At the tree the crosshair turns gold and reads "Oak". Five bare-handed hits fell it for 7 wood. |
| 2 | Goal: "Light a torch" (key chip **B**). The build menu opens on Land: Torch is the only lit card among Campfire, Fuel Store, Gas Well, Windmill, House, Dragon Roost and the walls. |
| 3 | Placing the torch shows "You founded Your Realm. The kingdoms take note." and "2 far realms on the horizon". Grey claim posts rise in a ring and the HUD reads "Lands of Your Realm · You rule" (image 04). |
| 3–11 | Stone ×10, hatchet, pickaxe, berries ×3. Food fell from 72 to 8 over 7.6 minutes of gathering. Night fell at about 5 minutes. |
| 11–20 | Goal "Open a chest" (marker 216 m). The chest is in a cave under a 127 m mountain: chest at y −1, cave mouth at (142, −31, y 34), 103 m of tunnel from the mouth. It held 23 coins, 6 planks and 4 bread. |
| 20–40 | Chapter 2 "A warm hearth" went smoothly: campfire (U), a deer in 12 hits for 3 meat, cooking, dawn, hearth. Level 5–6. |
| 40+ | Chapter 3 "The open road" begins with "Make an ally". Alliance chances were Dominion 5%, Vael 13%, Sun 14% and Hollowmere 19%. Each gift costs 15 coins, and you get one offer per realm per day. Six gifts brought Hollowmere to 97%. Then "Find Swanmere" (347 m), then a job from the notice board (image 07). |

### F1. The opening loop works: goal card, marker, crosshair name
**What happens.** One goal at a time, an icon, a count, a key chip, a gold marker with distance, and a gold crosshair
with the object's name. Cost chips turn red when you are short (images 03, 05). Nobody had to explain any of this to me.
**Why it matters.** This is exactly the "teach through play" the owner wants. It's the template for everything else.
**Where.** `parts/path.js` (CHAPTERS from line ~95, the goal card and compass from line ~250).

### F2. The torch is the most important object in the game, and nothing says so
**What happens.** The torch founds your realm, draws claim posts, starts diplomacy, and later grows into campfire,
hearth, town square and beacon. The card says only "Torch · 10 wood". The one-line description
("The fire your realm grows from…") appears only when a mouse hovers over the card, in a strip at the bottom of the menu. The
claim posts are short grey pillars that read as gravestones (image 04).
**Reproduce.** Seed 993368, gather 10 wood, press B.
**Why it matters.** The founding moment is the game's best hook, but a new player experiences it by accident.
**Where.** Torch definition `parts/orig.html:7144` (`desc`). The hover info is in the wheel code
(`w-info`, built file line 13252).

### F3. Build mode stays armed after placing
**What happens.** After placing the torch, build mode stays on whenever you can afford another one. Your next clicks
at a rock try to place a second torch ("Something is in the way") instead of mining. I lost 7.6 game minutes here
before I noticed.
**Reproduce.** Gather 20+ wood, place a torch, then click a stone.
**Why it matters.** Clicking is the only verb a new player knows. Stealing it silently feels like the game is broken.
**Where.** `parts/orig.html:11669`, `if(!hasCost(effCost(b.cost))) player.build=null;`. Only running out of
materials ends build mode.

### F4. Hunger and night arrive before food is taught
**What happens.** Food drains 0.14/s walking and 0.22/s sprinting (`parts/orig.html:13378`). Full food lasts 12
minutes walking or 7.6 sprinting. Starvation then costs 1 hp/s, which kills in 100 s. A day is 10 real minutes and
play starts at 08:33, so the first night falls about 5 minutes in. Berries are goal 6 of 7. The "F Eat" prompt shows
only below 25 food, and only when no other prompt is up.
**Why it matters.** A curious player who wanders off the goal path in the first quarter hour will starve without
ever being told what food is. In my harness the player starved once while I measured walls ("You starved in the
wilds."). The owner asked for gradual teaching, and this is the one system that punishes before it teaches.
**Where.** `updatePlayer` food drain `parts/orig.html:13378`. Goal order `parts/path.js:97–103`. HUD eat prompt
`updateHUD`.

### F5. The chapter 1 finale points into a mountain
**What happens.** "Open a chest" targets `nearChest(900)`, which takes cave-end chests first. On five of eight seeds the
nearest chest is underground (table A2): 45 m below the surface on seed 2026, 62 m below on seed 993368, 74 m below on
seed 610. The marker points at the chest, not the cave mouth. Wild chests are never placed within about 192 m of spawn.
**Reproduce.** Seed 993368, finish the first six goals, then follow the marker. It leads to the foot of a 127 m
mountain. The cave mouth is at (142, −31), 103 m of tunnel away.
**Why it matters.** It's the first time the game asks you to explore, and the guidance turns into "walk into this
cliff". A first cave should be a discovery with a clear entrance, not a puzzle with a misleading arrow.
**Where.** Goal `parts/path.js:103`, `placedChests` `path.js:193`, `nearChest` `path.js:200`, wild chest rarity
and spawn exclusion in `chestAt` `path.js:184`.

### F6. Chapter 3 opens with an unmarked, low-odds diplomacy goal
**What happens.** "Make an ally" (key R) has no marker. The odds start at 5–19%. Gifts cost 15 coins, and you get one
offer per realm per day. With 55 coins in hand I needed six gifts. The next goal after a hunt job, "Get paid", also has no
marker: hunt jobs have no `to`, so `at` returns null.
**Why it matters.** It sits right where the game should be widening into "the open road", and it's a menu task with
odds a new player cannot read. Most players will stall here or skip it without knowing they can.
**Where.** `parts/path.js:111` (ally) and `path.js:114` (paid). Odds come from `allyChance`, gifts from `sendGift`.

### F7. Day-one menus show the whole game
**What happens.** On minute 2 the build menu lists Gas Well, Windmill, Dragon Roost and siege works. The craft menu lists
Climbing Gear and Paraglider (image 05). Fiber, the material for both, is drawn as a blue flower that is easy to miss. At minute 10, standing at your own
torch, the action list includes "G Station 5 troops". The Guide on the title screen lists dragons, schemes, coups,
dice, captives, sieges, terraforming, a paraglider, fishing, tournaments and races, across 16 keys.
**Why it matters.** It undoes the careful one-goal-at-a-time pacing of F1. Locked cards are also a missed chance: a card
that appears the first time you pick up its material teaches without words.
**Where.** Build and craft wheel (built file ~13240–13256: `lockReason`, `costChips`). Torch actions in `getActions`.

### F8. Small readability issues against the owner's taste
- The third vital bar (warmth) uses a blue water-drop icon. It reads as thirst (image 02).
- Notice board cards use platform emoji (📦 🐺 🎯 🧺 ✨) in an otherwise custom, matte icon set. "Hunt 3 Wild boars"
  shows a wolf (image 07).
- There's no hint for the first verb. The gold crosshair says "Oak" but not that you click. A one-time mouse glyph
  would teach it without words.

---

## 2. Movement and collision, measured

### M1. House walls can be passed through at speed (measured)
**What happens.** Movement is applied, then `pushOut` resolves overlaps once per frame, pushing toward the nearest
side. A house wall is 0.28 m thick (half 0.14) and the player's radius is 0.42. Once the player's centre crosses the wall's centre line in a
single frame (a step over 0.56 m from touching), the push sends them out the far side. `frame()` caps dt at
0.05 s, so 20 fps is the worst case. Any device at or below about 21 fps passes walls while sprinting.

| movement | speed (m/s) | step at 20 fps | 30 fps | 60 fps | result |
|---|---|---|---|---|---|
| sprint | 11.8 | 0.59 | 0.39 | 0.20 | **12/12 houses passed at 20 fps**; 0/12 at 30 fps |
| sprint on a road (×1.2) | 14.2 | 0.71 | 0.47 | 0.24 | passes below ~25 fps (computed) |
| dash, started 0.3–1.2 m from the wall | 17–19 | 0.95 | 0.58 | 0.32 | **12/12 at 20 fps**; 0/12 at 30 and 60 fps |
| dash pressed against the wall | 17.3 | – | 0.58 | – | **passes at 30 fps** (2/2 traced); blocked at 40 fps |
| horse (radius 0.8, threshold 0.94) | 17 | 0.85 | – | – | passes below ~18 fps (computed) |

At 20 fps a sprinting player goes in through the back wall and out through the front wall of the same house.

**Reproduce** (console, seed 993368, a Swanmere home at (−47.2, −335.8), ry 2.121, 6.43×8.24 m):
```js
const R=realmstead, P=R.player; P.x=-53.8; P.z=-332.1; P.y=R.groundAt(P.x,P.z);
R.keys.KeyW=R.keys.ShiftLeft=true;
for(let i=0;i<24;i++){ R.cam.yaw=2.0817; R.step(1,1/20); }   // ends at (-41.7,-338.9): through the house
// the same loop with R.step(1,1/30) x36 stops at (-50.9,-333.3), outside the back wall
```
**Why it matters.** Low-end laptops and busy browser tabs run at 20–30 fps. Walking through a house undermines every
system built on walls: theft and witnesses, home chests, guards, sieges. It also makes the world feel like cardboard. City
walls (0.9 m half-thickness) are safe. The parapet and stair rails on wall-walks (0.1 m half-thickness, about 1,600 of them in the
four biggest towns of seed 993368) have the same weakness, so a sprinting player can fall off a 5–12 m wall. I
derived that last point from the numbers but did not test it.
**Where.** `updatePlayer` `parts/orig.html:13245` (move, then a single `pushOut(player,true)`). `pushOut` `:7519`,
`collideW` `:3493`, `HT=0.28` `:4445`, `houseWalls` `:4789`, dt cap `frame()` `:14050`, `dash`/`dashStep`
`parts/path.js:230–233`.

### M2. Steep ground stops you dead
**What happens.** Moving uphill onto ground with slope over `MAX_WALK=1.0` (45°; the comment says "about 42°") sets
`blocked` and multiplies velocity by 0.2. There is no sliding along the contour. The word "Too steep" shows for 1.5 s.
Within 1 km of spawn, **10–20% of dry land is too steep to walk up** (median 17%, table A2). Heading straight for the first
village hits such a face on four of eight seeds, 12 to 178 m from spawn. On seed 993368 the player was held at
the face for 2,141 of 2,400 frames while walking toward the marker. A walkable way exists, but it is 1.7 times longer (493 m against
287 m to the village edge). From the default camera the rock face fills the screen and reads as flat ground (image 06).
**Reproduce.** Seed 993368, from spawn hold W toward Swanmere (−32, −346). You stop at about (−9, −96).
**Why it matters.** An invisible wall is the most common complaint in open-world games. Here it happens in the first
five minutes, on the way to the first goal marker. You can't see where you'll be stopped, and nothing nudges you
round.
**Where.** `parts/orig.html:13302` (the `up&&sl>MAX_WALK…` branch), `MAX_WALK` `:806`, hint text `:12564`
(shortened to "Too steep" by the edits).

### M3. Drawn ground and walked ground agree (a strength)
I raycast 3,000 random points against the terrain chunk meshes near the player and compared them with `groundAt`.
The median difference was 0, the 90th percentile 3–7 mm. All 48 points that differed by more than 15 cm were inside
cave or arch feature cells, where the 3D floor (`mobFloor`) takes over. Feet neither float nor sink on open ground.
(Right after roads were laid, chunks not yet rebuilt showed errors up to 2 m. They cleared after a few rendered frames.)

### M4. The ground changes during the first minute
Roads are laid by a background job inside `render()` with a 4 ms budget per frame (`parts/orig.html:13877`).
Laying all roads for seed 2026 took 14.6 s of CPU here. That's about a minute of play at 60 fps and two at 30 fps.
Mountain paths are cut first and reshape slopes as shelves, so chunks rebuild under a new player while they gather
their first wood. Nothing breaks, but roads appear as you watch.

### M5. Smaller accuracy notes
- **Stairs are ramps.** A home stair has 12 steps over 3.0 m (25 cm risers), but you walk a straight ramp
  (`stairOf` `parts/orig.html:4694`, `rampOne`). Feet sink up to 25 cm into each tread.
- **Model against collider.** In the posed rig, hands and arms reach 0.56 m from the centre, but the collider is 0.42 m. Arms
  clip up to 14 cm into walls. That's normal for third person and only matters in tight interiors.
- **Allocation churn.** About 80 KB of garbage per frame (the heap returns to about 135 MB after GC). It isn't a leak, but on
  low-memory devices this churn shows up as GC hitches.

---

## 3. World generation across eight seeds

### Method
For each town I compared raw land (`heightAt` with the town list emptied for one synchronous call) against the
shaped land:
- **cut**: how far the highest raw ground inside the town radius R stands above the plateau;
- **fill**: how far the plateau stands above the lowest raw ground inside R;
- **wet %**: share of the R-disc whose raw ground lies below 0.3 m (sea or river level);
- **flat %**: share of the R-disc within 1.5 m of the plateau before shaping;
- **new cliffs**: of 48 rays from R out to R+135 m, how many reach a slope over 1.0 at a point where the raw slope was
  under 0.8, so the skirt itself made the cliff.

All 80 towns are in the raw output (`table A3` lists the notable ones).

### W1. Every town is one flat plane, whatever lies under it
**What happens.** `cityFlatten` pulls all ground within R+3 m to one height `c.h`, then eases it back over a skirt
34–125 m wide. Across 80 towns the median cut is 6.6 m and the median fill 4.5 m. But:
- 19 towns cut more than 20 m into the land, and 9 more than 50 m. The worst are Bramcrown (seed 77, capital) at 144 m,
  Duncross (seed 21, village) at 122 m and Silvergard (seed 610) at 108 m.
- 30 of 80 towns had less than 30% of their ground within 1.5 m of the level they were given.
- Heathercombe (seed 993368) is a village whose raw ground rises 202 m within 30 m of its edge. It sits in a 75 m
  pit cut into the mountainside (image 09).

**Why it matters.** A town is the reward for a journey. A disc carved into a hillside looks like a quarry, not a
place people chose. The owner's picture of "houses staggered up a mountainside" is the opposite of what the generator
does: it erases the mountainside.
**Where.** `cityFlatten` `parts/orig.html:3712`, `citySkirt` `:3700`, site choice `findCitySite` `:3642`
(`c.h = max(2.5, mean of inner samples)`).

### W2. The skirt creates new cliffs at the town edge
**What happens.** The skirt width scales with relief, but it's capped at 125 m. A smoothstep is steepest in its middle. On
41 of 80 towns at least one ray ends up steeper than walkable where the raw land wasn't. The worst slopes made this way
reach 3.55 (74°) at Swanmere (seed 993368), the first village a new player on that seed reaches, on its south side. Image 08
shows its terrace: a sheer natural wall on one side, and an abrupt man-made edge on the others.
**Reproduce.** Seed 993368, walk out of Swanmere's south side (bearing 1.44 rad from the centre (−32, −346)). Or
seed 2026 Amberford / Pinecross, and seed 21 Duncross: 14 rays each.
**Why it matters.** These new cliffs feed straight into M2: invisible walls right outside town gates.
**Where.** `citySkirt` (the clamp to 34–125 m), the `1-smooth(c.R+3,o,d)` weight in `cityFlatten`.

### W3. Water is filled, not used
**What happens.** `findCitySite` heavily penalises samples below 1.5 m (`score = sd + wet*6 + …`,
`parts/orig.html:3655`), so towns avoid water when they can. When they can't, especially the large capitals, the
plateau is simply poured over it, at least 2.5 m high. Five towns had more than 20% of their disc under water:
Swancrown (seed 993368, the Dominion capital) 59%, Duncross (seed 21) 48%, Elderhollow 37%, Redburg 35% and Ravenmoor
(seed 21) 35%. Swancrown is a perfect circle of fill raised out of the sea, with its wall standing at the waterline
(image 10). Redburg's ring stands in a lake (background of image 09).
**Why it matters.** A capital on the sea should have a harbour, quays and a water gate. Instead it gets a round dyke. The
water is the most interesting thing about these sites, and the generator throws it away.

### W4. No river, lake, valley or coast towns in v23, and no bridges
**What happens.** Earlier world versions had island towns with causeways and valley towns (`siteBase`/`siteH`, GEN 8/9).
In v23, `world23` (`parts/roads23.js:39–57`) builds every site through `findCitySite`, and none of the 80 towns has
a `site`. A search of the whole source finds bridges only for the water-castle moat and siege works.
Roads cross water as earth dams and causeways at about 0.3 m above the water. Seed 2026 has 35 road water crossings,
14 longer than 20 m, and the longest is a 240 m causeway at (332, 748). On seed 993368, 612 road points (about 2.4 of its 16.7 km of road) lie over raw water.
**Why it matters.** This is the owner's second example: "a river through a town with a bridge and gates on either
bank". A bridge is the cheapest landmark in fantasy world-building, and the game has none.
**Where.** `way23Gen` `parts/roads23.js:12` (`step`: slope over 0.62 impassable, water under −7 impassable, low ground costs
×4). `road23Gen` lays the result as ordinary road.

### W5. Where generation is already terrain-aware (keep and build on these)
- **Site choice** scores flatness (standard deviation of 57 samples), wetness and height (`findCitySite`).
- **Skirt width** follows the relief around each town (34–125 m, from raw height differences at R+20/50/85 m).
- **Fields** (GEN 15/21) skip blocks that are too wet, too high, too steep or humped (`fieldAt`, `parts/orig.html:3756`).
- **Roads** use A* with costs for grade, low and wet ground, then pull taut and round their corners. The search refuses
  grades over 0.62 between cells. Measured along the laid roads, the steepest 8 m stretch was 0.56 on seed 2026 and 0.67
  on seed 993368. Roads share stretches instead of running side by side.
- **Mountain paths** cut level shelves and switchbacks, and roads count as walkable even where the slope is over the limit.
- **Caves** open at the foot of steep slopes, and one is always within reach of spawn.
- **Spawn and first village.** A village lay 54–352 m from spawn on all eight seeds, and a walking route to it existed on all of them
  (table A2).

### W6. Rendering seams from height
From above about 100 m, white zigzag cracks show where near terrain chunks meet the far-land mesh (images 08, 09, 11).
From the ground they're hidden, but a player on a summit or a paraglider will see them.

---

## 4. Verdict: what inspires, and what doesn't

**Inspiring now:**
- The light. Late sun on deep grass, and rock faces with real strata.
- The restraint of the HUD.
- Founding a realm with a single torch.
- The notice board turning a town into a set of directions.
- Kingdoms declaring war and convoys moving while you are still chopping your first tree.
- From the air, Swancrown's white palace and blue spires inside two rings of walls look like a storybook (image 10).
- The world is big and spaced out: the first village is a real walk, the capital a journey.

**Not yet inspiring:**
- The land doesn't shape the towns. Every settlement is the same flat coin, pressed in wherever it lands, and its edges
  become walls you can't climb.
- The rules of movement aren't consistent. You can walk through a house but not up a 46° grassy bank.
- After the first seven goals the game stops leading and starts listing.

The owner's examples aren't decoration. They are the answer to all three: terraces give towns a shape *and* give
the player stairs instead of cliffs, and a river town gives the roads a bridge and the map a landmark.

---

## Top 10 problems (ranked)

1. **Walls tunnel at speed.** Sprinting passes through house walls at ≤21 fps, and a dash against a wall passes at 30 fps.
   Measured 12/12. (M1, project 1)
2. **Towns are flat discs.** Cuts reach 144 m and fill 33 m; 30/80 towns sit mostly far from their own level. (W1, project 3)
3. **Unwalkable land with dead stops.** 10–20% of land near spawn is too steep to walk up, you stop with no slide, and the
   route to the first village is blocked on 4/8 seeds. (M2, projects 1 and 2)
4. **Town skirts make new cliffs** on 41/80 towns, worst 74°, including the first village of the default seed. (W2,
   project 3)
5. **The chapter 1 chest is underground** on 5/8 seeds, and the marker points through rock. (F5, project 2)
6. **Water is filled.** The capitals especially are poured over the sea, and there are no harbours, river towns or bridges. (W3, W4,
   project 3)
7. **Hunger and night come before food is taught.** You starve in about 13 minutes off the goal path, die in 100 s,
   and berries are goal 6. (F4, project 2)
8. **Chapter 3 opens unmarked.** The ally goal has 5–19% odds, and "Get paid" has no marker for hunt jobs. (F6, project 2)
9. **Build mode is sticky.** It eats the next click after placing. (F3, project 2)
10. **The whole game is on the menus from day one**, and the torch's meaning appears only on hover. (F2, F7, project 2)

## Top 10 opportunities (ranked)

1. **Swept movement.** When a frame's step exceeds about 0.25 m, split the move into sub-steps or cast the circle along the
   path against `cityColsAt` before `pushOut`. Colliders are already bucketed in 8 m cells, so it's cheap. This fixes
   sprint, dash and horse in one place, and walls can stay 28 cm thick. (M1)
2. **Terraced towns.** Replace the single `c.h` with terraces that step with the land: give each plot or street band
   its own level, and add retaining walls and short stairs where the cut is over 1.5 m. Plots already pass through `fits23`, and wall segments
   already carry their own `y`. That's the owner's mountainside town, and it also removes the W2 cliffs. (W1, W2)
3. **River towns with a bridge.** Score a river through the site as a bonus rather than wetness, keep the channel, carry
   the main street over it on a bridge, and put a gate on each bank. Let `way23Gen` cross deep or long water by
   bridge instead of a dam. Each crossing becomes a landmark. (W4)
4. **Harbour towns.** For coastal and lake sites, fill only the land side. Keep a quay line on the water, with docks
   (`DOCKS` exists) and a water gate. Swancrown becomes a port. (W3)
5. **Slide, then show the way.** On a steep face, project velocity onto the contour instead of damping it. Draw
   steep ground with a visible cue the camera can read (scree, darker rock lip). Near spawn, make sure one switchback
   trail is visible from where the player stands. (M2)
6. **Make the first cave a destination.** Point the chest goal at the cave mouth first ("find the cave"), then at
   the chest. Or place one wild chest within about 60 m of the route to the first village. (F5)
7. **Menus that grow with you.** Show a build or craft card only once you've touched its material, or reached the tier
   before it. The appearance of a new card *is* the lesson, and the owner's "few words" rule is kept. (F7)
8. **Teach food at the moment of need.** When food drops below 50 for the first time, make the nearest berry bush
   glint and add a small food chip to the goal card. Move the campfire goal before the first night. (F4)
9. **Give chapter 3 a place.** Swap "Make an ally" with "Find the town", or put a marker on a visiting envoy. Mark
   the hunting ground for hunt jobs. (F6)
10. **The first village as a landmark from spawn.** All eight seeds put a village 54–352 m away. Raise its smoke,
    banners or bell tower above the horizon, and route its road past spawn. Then the first journey teaches itself. (W5)

---

## Appendix

### A1. Where things are in the source
| item | file:line |
|---|---|
| player movement, slope block, food drain | `parts/orig.html` 13245, 13302, 13378 |
| `pushOut`, `collideW` | `parts/orig.html` 7519, 3493 |
| house walls (`HT`), `houseWalls`, `stairOf` | `parts/orig.html` 4445, 4789, 4694 |
| frame dt cap | `parts/orig.html` 14050 |
| `MAX_WALK` | `parts/orig.html` 806 |
| sticky build mode | `parts/orig.html` 11669 |
| `findCitySite` (score at 3655), `citySkirt`, `cityFlatten` | `parts/orig.html` 3642, 3700, 3712 |
| city wall segments skipped below 0.3 m | `parts/orig.html` 4186, 4224 |
| road laying in render (4 ms) | `parts/orig.html` 13877; `processRoads` 11171 |
| v23 site choice and links | `parts/roads23.js` 39–57; `way23Gen` 12 |
| goals: chest, ally, get paid | `parts/path.js` 103, 111, 114 |
| chests: `chestAt`, `placedChests`, `nearChest` | `parts/path.js` 184, 193, 200 |
| dash | `parts/path.js` 230–233 |

### A2. Spawn, first village, chests, land (eight seeds)
| seed | first village | to its edge (m) | walk (m) | walk/straight | straight line blocked at | nearest chest | land too steep / water within 1 km |
|---|---|---|---|---|---|---|---|
| 993368 | Swanmere | 295 | 493 | 1.72 | (−9, −96), 96 m out | 211 m, cave, y 13.6 under 75.3 m ground | 19.7% / 31.4% |
| 1 | Elderton | 327 | 344 | 1.08 | (56, −150), 120 m | 168 m, cave, y −15.5 under 30.9 | 10.9% / 27.9% |
| 21 | Hollyby | 129 | 120 | 0.99 | – | 249 m, wild | 17.1% / 24.0% |
| 77 | Dunford | 275 | 289 | 1.08 | (648, 329), 178 m | 74 m, cave, y −43 under 24 | 9.9% / 18.8% |
| 610 | Kingsmoor | 54 | 52 | 1.13 | – | 250 m, cave, y −51.3 under 23 | 17.7% / 6.1% |
| 2026 | Elderham | 182 | 229 | 1.32 | (301, 377), 12 m | 25 m across, cave, y −40 under 5.2 | 19.5% / 18.8% |
| 4242 | Millbridge | 300 | 316 | 1.08 | – | 256 m, wild | 15.6% / 17.5% |
| 9001 | Silvermere | 352 | 354 | 1.03 | – | 161 m, wild | 18.8% / 5.3% |

"Walk" is a 6 m-grid route that obeys the slope rule (roads and trails allowed). "Too steep" means slope over 1.0
on a 25 m sample grid.

### A3. Notable towns (of 80)
| seed | town | kind | R | plateau h | cut | fill | wet % | flat % | new-cliff rays (max slope) |
|---|---|---|---|---|---|---|---|---|---|
| 77 | Bramcrown | capital | 244 | 40.3 | 144.5 | 25.2 | 0 | 5 | 6 (2.52) |
| 21 | Duncross | village | 52 | 24.1 | 122.2 | 27.8 | 48 | 1 | 14 (2.61) |
| 610 | Silvergard | capital | 244 | 17.8 | 107.5 | 17.8 | 1 | 0 | 2 (2.27) |
| 2026 | Dunburg | capital | 244 | 24.8 | 78.8 | 24.8 | 1 | 1 | 0 |
| 993368 | Swancrown | capital | 244 | 4.3 | 76.8 | 13.6 | 59 | 6 | 2 (1.81) |
| 993368 | Heathercombe | village | 52 | 23.1 | 75.2 | 24.1 | 3 | 9 | 5 (1.67) |
| 21 | Brightkeep | capital | 244 | 32.5 | 63.7 | 32.5 | 7 | 1 | 2 |
| 1 | Sorrelkeep | city | 124 | 23.5 | 62.4 | 18.9 | 0 | 27 | 4 (2.77) |
| 610 | Mossby | village | 52 | 18.5 | 51.2 | 12.0 | 0 | 12 | 12 (1.60) |
| 993368 | Redburg | city | 124 | 3.5 | 38.2 | 10.0 | 35 | 11 | 0 |
| 993368 | Elderhollow | village | 52 | 3.1 | 14.9 | 5.2 | 37 | 14 | 0 |
| 21 | Ravenmoor | town | 76 | 13.1 | 18.1 | 15.5 | 35 | 0 | 0 |
| 993368 | Swanmere | village | 52 | 16.0 | 5.3 | 2.1 | 0 | 65 | 13 (3.55) |
| 2026 | Amberford | town | 76 | 22.5 | 14.0 | 3.9 | 0 | 24 | 14 (3.11) |
| 2026 | Pinecross | village | 52 | 14.8 | 6.4 | 2.9 | 0 | 54 | 14 (2.31) |
| 9001 | Dunholm | town | 76 | 40.0 | 40.2 | 24.9 | 0 | 1 | 12 (2.45) |

Totals over 80 towns: cut > 20 m: 19; cut > 50 m: 9; wet > 20%: 5; flat < 30%: 30; at least one new-cliff ray: 41;
towns with a `site` (lake or valley): 0. Medians: cut 6.6 m, fill 4.5 m, flat 44%.

### A4. Images
| file | what it shows |
|---|---|
| `img/01-title.jpg` | Title screen |
| `img/02-first-goal-marker.jpg` | First goal, gold marker at 14 m, the HUD at minute 0 |
| `img/03-build-menu-day1.jpg` | Build menu on minute 2: torch lit among dragon roosts and gas wells |
| `img/04-torch-claim-posts.jpg` | After the torch: claim posts, "Lands of Your Realm", gold crosshair "Oak" |
| `img/05-craft-menu.jpg` | Craft menu, no text beyond names and costs |
| `img/06-blocked-by-slope.jpg` | Seed 993368, (−8.7, −94.4): held against a face that reads as ground, 96 m from spawn |
| `img/07-notice-board.jpg` | Swanmere notice board (emoji icons, wolf for boars) |
| `img/08-air-swanmere-terrace.jpg` | The first village of seed 993368 on its terrace, natural wall left, made edges right and front |
| `img/09-air-heathercombe-and-redburg.jpg` | Heathercombe's square plateau cut into a slope; Redburg's walls in a lake behind |
| `img/10-air-swancrown-filled-sea.jpg` | The capital as a disc of fill in the sea |
| `img/11-air-duncross-cut-into-mountain.jpg` | Seed 21: a village shelf cut 122 m into a mountain |
