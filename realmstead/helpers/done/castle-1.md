# The castle as one real building, step one (edits186)

## For docs/edits.md

- **edits186** (the castle as one building you walk through) and `parts/castle.js` to `parts/castle7.js`; the owner, 28 December: "I like how big the castle is but the layout should be planned and modeled and walkable throughout
  the entire thing, the spaces should be connected by rooms and hallways and walkways and ways to walk down the stairs you came up on in the tower", and "I really want you to plan out the inside of it and make it so that players can
  really walk throughout the castle and it feels magnificent. Like a real castle, where you can go into different rooms." A castle was a yard with open halls against its walls and a keep whose stair ended under a roof. Every castle of
  a world since edits23 (`c.v23`) is now one building, on the same ground and as high as before; older worlds keep theirs (`castleMade(t,co)` chooses). *The plan* (`castlePlan(H,style)`, castle.js, plain numbers): gatehouse with
  chambers and a winch room; the court; the great stair to a terrace, a porch, the great hall two to four storeys high with galleries on three sides; round it, over it and under it 78 rooms in the smallest castle and 122 in the
  largest (chapel, war room, armoury, barracks, solar, bedchamber, bath, wardrobe, library, studies, guest rooms, workshop, herb room, kitchen, cellars, larder, brewhouse, vault, gaol with five cells); a great tower over the roof with a
  room on each of its three to six storeys; nine round towers with rooms and a stair each, up AND down, doors to the court, to the terrace and to the walks on the walls. `Q.rooms` (`{id,use,x0,x1,z0,z1,y0,y1,k,holes}`, round ones with
  `ri`), `Q.doors`, `Q.wins`, `Q.coils` (square stairs), `Q.towers`, `Q.walks`, `Q.decks`. *What holds you* (`castleHold`, castle2.js): walls are what is left of a storey when its rooms and doorways are taken out, floors what is left
  when the stairs are; round walls with doorways (`roundHold`, a collider with `rd`), winding stairs (`coilOne`, a ramp with `coil`: 1 square, 2 round a tower's wall, 3 a round floor with a gap). *Seen from outside* (`castleSets`,
  castle3.js, in three shapes: palace, front, back; `castleCourt`, `castleFlags`, castle7.js: the court's things, drawn while one can see them, `casYardLook`): battered feet, string courses, traceried windows with stained glass in the hall and the chapel, corbelled battlements; in the court a stable, a smithy, a forge, a well,
  fountains, butts and dummies. *The rooms* (`castleRoom(Q,id)`, castle4.js; what stands in them `castleLay(Q)`, castle6.js: the game's own furniture, and pews, bookcases, looms of cloth, chandeliers built for the place) are made one by
  one, a few milliseconds a frame, when they can come into view, and only those seen through open doors, stairs and windows are drawn (`castleTick`, `castlePorts`, `casLook`, castle5.js). *Light* without a new lamp: each point of a room
  carries how much day, how much fire and how much corner shade it has (`castleLit`, attribute `lit`), worked out from its windows, hearths and candles; people and things get it through rows of their own among the homes' (`casRows`);
  the sun comes in only through real windows. *Doors* are the game's own (`castleDoorList` hands them to doors.js as small buildings of kind `castle`): they open by hand and away from you; the great door keeps the hours of the day,
  cells, vault and bedchamber stay shut till someone opens them. `keep.*` keeps every name (throne, feast, bed, court, route, cells, jail, war map, altar), so the ruler, his guards, courtiers, prisoners and a siege find their places. Whoever
  saved the game where a wall stands now wakes up in the court (`casSafe`).

## For docs/testing.md

- The castle: `castle.test.mjs` with `castlehelp.mjs` (9 checks, about 2 minutes 20: a body flooded through the game's own collision from the gate reaches every room, tower floor, roof and wall walk of the smallest and the largest
  castle and can come back from everywhere; two ways to most rooms and widths; the player walks it with the keys, gate to throne, up a tower and down, along the wall, to the roof and the cellars; a drawn floor under foot and room for
  the head at every place; all doors by hand, away from you; ruler, guards, feast, prisoners, siege; place and size of all five makes, a world from before keeps its own; a save made in the old castle; only what one sees is drawn).

## Names worth knowing (CLAUDE.md)

- `castle.js` the plan `castlePlan(H,style)`; `castle2.js` what holds you, stations, `castleRoomAt(Q,x,y,z,e)`, `castleMade`; `castle3.js` the mason's kit `casKit()` and the outside; `castle4.js` the rooms, `CASR` (what each use looks like);
  `castle5.js` drawing, light, doors, `castleTick`; `castle6.js` furniture `castleLay(Q)`; `castle7.js` the court and the flags. A room is asked for by its id (`Q.rooms.R0b` is the vault, `L6a` the bedchamber of the largest).
- `t.plan` on a town's tower is the plan of its castle; `t.stations` carry `aim` boxes already turned into the world.

## Rulings

- Ruling: only castles of worlds since version 23 are the new building; older ones keep `castleParts`. Their streets were laid out round another castle. Wrong: old worlds see the old castle.
- Ruling: the size follows the castle's outer half-width `H` alone (24, 34, 46), not the realm's tier. So a castle does not rebuild its inside when the realm grows a tier. Wrong: one step less of visible growth.
- Ruling: the palace is one broad block up to the roof, with a great tower above it; the separate hall, chapel and cross wall of the largest court are gone, their rooms are inside. That is what makes one can walk everywhere. Wrong: the
  court of the largest castle is simpler than it was.
- Ruling: the great tower is as high as the old keep's corner turrets were (42, 53, 73 m to the beacon instead of 34, 45, 59; the highest stone 44, 55, 75 m instead of 47, 57 to 62, 81). The turrets themselves are gone. Wrong: a number (`nt`, `pt` in castle.js).
- Ruling: the beacon burns on the head of the great tower's stair, since its top deck has no room for it beside the stair.
- Ruling: the towers have one open shaft above the wall walk with one long stair, not more small rooms.
- Ruling: no peaked roofs (the towers test asks for that), a flag on every tower, cloths outside only.
- Ruling: warm limestone in every style; the gate's passage 5 m wide; the court's gathering place moved clear of the gatehouse.
- Ruling: the great door has square leaves under a pointed arch, since the gallery passes over it.
- Ruling: treads lie half a step over and under the slope one walks on (the game walks on slopes).
- Ruling: the vault, the bedchamber and the free rooms are furnished but do nothing yet; that is step two (edits189).

## Checks

Build: the lead's branch at 51395c1 plus edits186 (port 8644); joined: the same plus edits190, 183, 185, then 186 (port 8646). Both build, "syntax ok"; no script or shader error at the start (`err.mjs`).

| Test file | Build | Result |
|---|---|---|
| castle (9 checks) | 8644 | 9 pass |
| castle | 8646 joined | 9 pass |
| castle | 8625, the game before | 0 pass, 9 fail, as they should |
| aim | 8644 | 12 pass |
| nearby | 8644 | 8 pass (one frame first sent 3.08 MB, more than the 3 it may: the outside is four shapes since) |
| land | 8644 | 2 pass |
| towers, doors | mine, before the last tidying of rooms and the four shapes | 9 pass, 15 pass |

- A body flooded through the plans outside the browser: 79,000 to 261,000 places a castle, every room, tower floor, roof and wall walk reached, none one cannot come back from (H 24 and 34 with the present plan, 46 and the concentric one before the last tidying of furniture).
- Triangles: outside 60,000 / 83,000 / 114,000 for the three sizes (before: 50,000 / 64,000 / 84,000) and 23,000 to 41,000 more for the court while it can be seen; of the rooms 27,000 from the town, up to 206,000 in the great hall of the largest.
- **Not run:** the online tests; guards, conquest, townfolk, hitches, daily, inns and the rest of the list; a real graphics card.

## Weak points

- Its rooms are empty of people but for the hall, the court and the posts: no cook, no smith, nobody on the stairs.
- The vault is bare until step two. The upper floors of the round towers are plain.
- Not measured on a real graphics card; the numbers are triangles and milliseconds in the test browser.
- Online was not played with two players for this step; nothing in it is sent (doors go through doors.js as before).
- The great hall of the largest castle is the heaviest view (206,000 triangles for its 21 rooms in sight).
- For a check outside the browser I fetched the game's own `three.min.js` r128 from cdnjs.cloudflare.com, the address the page itself loads it from. It is not in the repository; `three@0.128.0` from npm would do as well.

Pictures beside this file: `castle_before_hall.jpg`, `castle_after_hall.jpg`, `castle_after_air.jpg`, `castle_after_front.jpg`, `castle_after_chapel.jpg`, `castle_after_library.jpg`.
