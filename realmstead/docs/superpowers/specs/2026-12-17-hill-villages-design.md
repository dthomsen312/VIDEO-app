# Hillside villages (world version 25)

The owner asked for towns that adapt to their land, with "houses staggered up mountainsides". River towns (version
24) were the first half; this is the second.

## What a player sees

Some villages stand on the side of a hill. The village square and its fire are level. From the square's edge the
streets climb the hill on the uphill side and fall away on the downhill side. Each home stands at the height of the
street before its door, so the homes step up the hill one above another, roofs over roofs. Where the hill falls away
under a home, the home stands on its stone footing. Where the hill rises behind it, the hill is cut back to a level
shelf with a bank behind. Gardens, sheds and carts stand only where the ground is near level, such as a home's shelf.

## Rules

- Only worlds made from version 25 on. A world saved at version 24 or older loads exactly as it was.
  `tests/play/hill.test.mjs` loads a saved version-24 world (`tests/play/fixtures/world24-seed2024.json.gz`) and
  checks that nothing moved.
- Only villages, never the Sun realm's, and at most two in a world. A hillside site is looked for after the river
  search, at four of the places the village would be looked for. Some worlds get none.
- A site is a hillside when a plane fitted to the land round it (rings out to 14 m past the village's edge) slopes
  between 0.15 and 0.38. The land must not stray from that plane by more than 4.5 m on average, and must be dry and
  below 56 m. The evenest site with a slope near 0.22 wins, and nearer sites are preferred.
- The village is laid out on that plane, eased to no steeper than 0.26 (about one in four). The square is a level
  disc. Beyond its edge the ground follows the slope in each direction, rounded over 8 m, so it is nowhere steeper
  than the slope itself. Outside the village the ground eases back into the land, as a levelled town's does.
- Only the slope is saved: two numbers in the town's save (`hl`). Everything else is worked out again from it.
- Every plot that may ever be built on gets a level pad: the specials, and as many homes as the village will ever
  hold. The pad is level with the lowest point where a door may stand, with a 1 m level margin, then a bank no
  steeper than 0.85 up to the hill. Pads only cut, never fill, and never cut into a street or the square.
- A home's floor is level with the ground at its door, raised if any of the hill is left inside its walls, and never
  so high that its 2.9 m footing stops short of the ground.
- A wing or an outside stair is added on a hillside only where the ground there lies between 0.3 m below and 0.05 m
  above the floor.
- Flat yard pieces (beds, sheds, troughs, sacks, carts, benches) are set only where the ground under them varies by
  no more than 0.26 m.

## Approaches considered

1. Terraces: level bands along the contours with retaining walls between them. This needs walls with collision,
   paths and ramps between bands, and new art. It is the most striking result, but large and risky.
2. The slope as a plane, with a cut pad under each plot (chosen). Streets climb gently and homes step with them. It
   uses the existing footings, ground map and walking network, so nothing new can trip a walker.
3. The land left as it is, with homes on tall footings. Cheapest, but streets would follow every bump, and a home
   would sit on a 3 m plinth where the hill is uneven.

## What it costs

- Empty plots show their cut shelves until the village grows into them.
- The land is planed to the fitted plane inside the village, so a site that strays a lot from it is reshaped by a
  few metres.
- A home can have a small step of up to about 0.3 m at its door where the hill was left inside its walls.

## Left to the builder

The exact numbers above (slopes, margins, bank steepness), how sites are scored, and the look of the banks. The
banks take the land's own colouring: earth on a bank, the biome's colour on gentle ground.
