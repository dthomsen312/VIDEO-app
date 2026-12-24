# Realmstead

A first/third-person browser game in one HTML file (three.js r128) with art files beside it, played alone or
online with friends (2 to 4 in a world, joined by link, no account).
Live site: https://realmstead.realmstead-server.workers.dev (Cloudflare Worker + one Durable Object per world).
Design and plan: `docs/superpowers/specs/2026-12-17-realmstead-online-design.md`, `docs/superpowers/plans/2026-12-17-realmstead-online.md`.
The critic's notes on the first hour, collision and towns: `docs/critique/2026-12-17-critic-playthrough.md`.

## Build
`python3 build.py` takes `parts/orig.html`, applies `edits.py`, `edits2.py`, `edits3.py`, `edits4.py`, `edits5.py`,
`edits6.py`, `edits7.py`, `edits8.py`, `edits9.py`, `edits10.py`, `edits11.py`, `edits12.py`, `edits13.py`, `edits14.py`, `edits15.py`, `edits16.py`, `edits17.py`, `edits18.py`, `edits19.py`, `edits20.py`, `edits21.py`, `edits22.py`, `edits23.py`, `edits24.py`, `edits25.py`, `edits26.py`, `edits27.py`, `edits28.py`, `edits29.py`, `edits30.py`, `edits31.py`, `edits32.py`, `edits33.py`, `edits34.py`, `edits35.py`, `edits45.py`, `edits46.py`, `edits47.py`, `edits48.py`, `edits49.py`, `edits50.py`, `edits51.py`, `edits52.py`, `edits53.py`, `edits54.py`, `edits55.py`, `edits56.py`, `edits57.py`, `edits58.py`, `edits59.py`, `edits60.py`, `edits61.py`, `edits62.py`, `edits63.py`, `edits64.py`, `edits65.py`, `edits66.py`, `edits67.py`, `edits68.py`, `edits69.py`, `edits70.py`, `edits71.py`, `edits72.py`, `edits73.py`, `edits74.py`, `edits75.py`, `edits76.py`, `edits77.py`, `edits78.py`, `edits79.py`, `edits80.py`, `edits81.py`, `edits82.py`, `edits83.py`, `edits84.py`, `edits85.py`, `edits86.py`, `edits87.py`, `edits88.py`, `edits89.py`, `edits90.py`, `edits91.py`, `edits92.py`, `edits93.py`, `edits94.py`, `edits95.py`, `edits96.py`, `edits97.py`, `edits98.py`, `edits99.py`, `edits100.py`, `edits101.py`, `edits102.py`, `edits103.py`, `edits104.py`, `edits105.py`, `edits106.py`, `edits107.py`, `edits108.py`, `edits110.py`, `edits111.py`, `edits112.py` in order (exact-text replacements, each checked by count: `r(a,b,n=1)`, `cut(a,b,new)`) and writes `public/index.html`.
`RS_OUT=<path> python3 build.py` writes elsewhere: build there to test without touching `public/`.
Change the game by editing the files in `parts/` or adding replacements at the end of the newest `edits*.py`.
`public/` is what gets published: `index.html` and `art/`.
- `edits4.py` is the online game: the link to the server (`parts/online.js`, which stands in for the old
  `window.claude` room/db/user), joining by link, troops for every player, realms that defend themselves while
  their ruler is away, war, duels and host handover.
- `edits5.py` is the critic's fixes (movement through walls, steep faces) and save fixes.
- `edits6.py` is world version 24: river towns (`parts/river24.js`, design in
  `docs/superpowers/specs/2026-12-17-river-towns-design.md`).
- `edits7.py` is world version 25: hillside villages (`parts/hill25.js`, design in
  `docs/superpowers/specs/2026-12-17-hill-villages-design.md`).
- `edits8.py` is smooth frames (changes no world): the land's heights kept in tiles (`HCache`), and while playing the
  heavy work is done a few ms a frame as jobs: a chunk's ground (`terrainGen`/`colorGen`, `gJob`), the realms' walls
  (`wallsGen`, `wallJob`, worked out on the side and swapped in whole), the inns and landing stages (`innJob`). The
  chunks right round the player, and everything behind the loading card, are still built at once.
- `edits9.py` is the critic's last teaching notes: the build and craft menus grow with you (`cardShown`: a card
  shows once everything it is made of has been held, counted on the path as `got_<material>`), the torch's line shown
  without a hover, a realm-coloured band on the standing stones, a thermometer for warmth, the beast on a hunt's card.
- `edits10.py` is what playing it over and over turned up: a ruler whose line drops for under ten seconds is not
  away (no troops sent out, no "While you were away"), the art is asked for again when a file fails to come, and a
  dropped line loses nothing: requests, world changes and messages to one player wait (`MP.outbox`) and go when it is
  back; the host holds a request from someone it does not see yet (`MP.held`); someone whose line drops is said to
  have left only after those ten seconds (`MP.leftAt`), and nothing is said if they are back sooner. In two-storey
  homes the settle stands against the stair's high half (`settle2Z`), so the stair's low end is open to the room. The
  bots' reports of a walk that stalled or a door they could not pass list what stood round them (`inWay`). The orders
  key is told with the first soldiers only. Start plays the title's own world when nothing has been played on it
  (`titleFresh`). You rise again at the nearest of your fires with no enemy soldiers at it (`riseAt`). Smoke rises from
  the chimneys of the homes whose fire is lit (`parts/smoke.js`: `SMOKE`, one instanced mesh; a town's sources are
  `c.smoke`, from the pots each home notes as it is made, `h._chim`).
- `edits11.py` is the owner's notes from playing on 18 December. River stairs a swimmer can climb out by (the stair solid
  below its steps, the lowest step under the water). Real bridges: no causeway under the deck but open arches on piers,
  so one swims under and walks over (`deckAt` for the deck's height, colliders marked `under` let a swimmer pass;
  `mobY` puts townsfolk on it). Land animals keep out of water deeper than 0.3 m and stand level (`parts/beast.js`).
  The anvil is the only place to forge iron: an Iron Pickaxe (`inv.pickaxe` 2, twice the stone and ore a blow) and the
  sword, at a smithy's or a Blacksmith's shop's anvil. Name plates over shops, workstations and town services
  (`PLATES`, `plateOf`, `platesTick`): read near, gone from across the town, giving way to the prompt within reach.
  A new world begins where a village can grow round the first fire (`findSpawn` asks `roomForVillage`: the Town
  Square's own rule for a town, at the start and 6 m round it). A start that had room stays where it was; the start is
  saved with every world, so no saved or shared world moves. The realms' towns of a new world keep room round the start
  for a town of your own (`startGap23`: a town's reach and 60 m past each one's own), so a fire lit within 40 m of the
  start can grow one; every town's place is saved with its world. A realm founding a town in play leaves that room round
  every fire of a player's realm that has no town yet (`foundTown`). A fire burning low gives up the farmland round its town,
  never the town: a town's seat claims at least what the town has built and 5 m more (`claimRadius`, `townReach`: its
  wall and towers, or a square-built town's corner bastions), so the realm wall on the claim's edge stays clear of its
  homes, doors and walls. A gate shut on you (sworn to another realm) keeps you out but never in: from the town side of it
  you go out through it (`collideW`); the coach or a boat can set a sworn stranger down inside. The bots' long walks leave
  a town by a gate in its outer wall (the one facing the way, or the nearest from a town whose gates shut on them), go
  round a town whose gates shut on them where the roads allow, and cross a town on the way by its streets (`BOTS.route`,
  `roadRoute`), not straight through its homes and walls; the tour visits each city as an ally of its realm, climbs to a great keep's throne by
  its grand staircase (`keepRoute`, as the ruler walks it), and rides (as by coach) to one whose way on foot is over 900 m; a bot's walk that runs out of time logs where its time went ('slow'). Each bot test starts where the one before left the player (the far realms test puts them back where it found them), and the bakery test goes to the nearest bakery that lets it in, failing any, the nearest as that realm's ally for the visit: once a bot has lit its own fire, every other realm's gates shut on it. A town
  that grows files only its own stairs and bridge deck again (`rampsRefile`): emptying the list every stair, wall walk
  and deck is found by (`rampGrid`) left them all unstandable until the realms' walls were worked out again. Your troops
  keep to the land: a place in a line (hold, shield wall, fall back) or a rank following you that would stand in water
  deeper than a soldier's knees is drawn in toward you, short of any bank too steep to climb (`clearSpot`, `dryToward`;
  a following rank forms in front of you first); someone out in deep water may still step toward the shore (`moveMob`
  refuses only a step deeper; on a bridge's deck one stands on its boards, so no one steps off a deck into the water);
  and an order counts the squad first (`squadIndex`), so no two men make for one place. A fire's guards walk their round on
  the fire's own ground (`landward`: a point with water between it and the fire comes back to the dry ground before the
  water), and no one is set down over deep water (`dryNear`, in `spawnUnit`: the nearest dry ground with nothing on it).
  A road from a mountain path's foot is laid on trial first (`spurStep23` in `roads23.js`: laid and eased as the roads
  are, the ground along it measured, the land put back): one with a step a walker could not climb, or a cliff by the bots'
  roads test, is searched for again round that place, setting off from the foot another way or meeting another road, and
  a foot hemmed in by banks on every side is left without a road. Only new worlds: roads are saved with every world.
  What held up a frame in a new world's first minutes, and in a settled one (each pinned by `tests/play/hitches.test.mjs`):
  a nest set on a far peak clears only land already made (`clearArea`; land made later is clear by `clearZones`); carved
  land's soft ground, normals and paving are worked out in short slices; the round map draws its rows only while the frame
  has 2 ms for them (`stepMap(M,rows,ms)`); the map's colours and the grass over a town try only the footprints of the
  point's own grid square (`footHit`), not each of a great city's thousand; a realm looking for a place for a camp, a mine
  or its next fire counts trees and rocks only on land already made (`objsNearMade`), the rest made one chunk a frame while
  no ground is being built (`OBJWANT`, `objWantStep`). A chunk's grass is made a few rows a frame (`buildDecorGen`, `dJob`, 3 ms
  a frame), and whatever makes a chunk's grass stale (a road laid, a house set down, a town's ground cleared) has it made
  again even half made (`disposeDecor` counts `c.decorV`). A road's ground is laid cell by cell (`flattenRoad`): the same
  road map in the same order as segment by segment, in under half the time, in arrays kept from road to road (`FLATB`).
  The searches for a new world's roads give the frame back every 32 steps between towns and every 30 up a mountain
  (`way23Gen`, `trailSearch`; it was 128 and 150, 5 to 12 ms a slice), so the road job keeps near its 4 ms a frame. Roads
  laid in play depend a little on timing (the easing of the roads laid so far runs between searches), so a seed's roads
  differ slightly from run to run; they are saved with the world. Open roofs on posts (the village well, the open sheds,
  a lych gate, a door's canopy, a keep's porch and its court's well, a ram) take `CGEO.prismO`, whose ends are closed
  seen from under the roof as well; homes keep `CGEO.prism`, for a ceiling hides its ends on every floor. An army's way
  is searched for a few ms a frame (`armyRoute`, `armyJobs`: 2 ms a frame from `update`, on the host), never all at
  once when it is raised, sent home or re-aimed, or when a new host takes over: by road as before (`byRoad23Gen`, which
  gives the frame back as it goes, its legs off the road too; `byRoad23` answers as before), then by road searched for
  from the far end (the climb to a fire on high ground is searched for from the fire down: from the road up, the search
  spent itself on the low ground), then by road as far as the roads go (`loose`: an end up to 600 m from them) and from
  there by a bolder search from the end away from the roads, straight on only where no way is found; across the land as
  before if all of those fail. Until its way comes an army keeps its place (`a._rj`), then goes on from the point of its
  way nearest where it stands. The bots raise a fallen player before their next test and log it (a `death` event
  with `before`): the drill heals but never raised one, so no troops came. A death names what killed you (`die` sets
  `player.cause`; a fall into the deep kept the last blow's, so the bots blamed a wolf from minutes before). A hungry
  bot stops to eat (food under 20 in the bots' `tick`: a `meal` event): they never ate, so a whole run starved you.
  A tower astride the wall walk is walled at its sides up at the walk only (`lo:TOP` on the walls of its passage): with a
  top and no bottom they stood from the ground up, their ends out past the round tower's foot (0.8 m at a gate tower),
  unseen corners at the foot of every tower (seed 4242: 1585 of 2979 points on open ground just outside a tower pushed a
  walker away); the tour, turning in at a gateway close by its tower, stopped dead against one (seed 31337).
  A realm sets a new building clear of its realm walls (`aiSite` refuses a place with a stretch of wall within the
  building's reach and 3 m more, `wallNear`): a town fire's claim reaches 16 m past the town and the wall stands on its
  edge, so farms went across the wall at every walled town (seeds 4242 and 31337: about one place in six across a wall),
  and the bots stood stuck between one and the wall.
  A load takes down whatever of a realm's own stands in its town's way (`absorbStructs`: within 3 m and its own reach,
  `wayLim`, of the town's edge, `inWayOf`), as a town growing over it does, and a realm now builds nowhere in a town's way
  (`aiSite`, with a metre to spare): it set buildings from 4 m past the town's round reach, so markets, kilns, lumber camps
  and huts reached over that line and were gone after a save and load (seed 4242: 26 of 193 places picked). The bots' save
  test names whatever the load itself took down, and the town in whose way it stood (seed 27182 said only "fires 62→61").
  Past a town whose gates shut on them, the bots' long walks go round it (`BOTS.route`: a ring between the town's wall
  and the realm wall, `townReach` and 6 m more, a short step search from point to point) where the roads give no way
  round: the roads meet at a great city, so with a fire of its own the bot went in at one gate and out at another, and
  stood at the shut gate (seeds 4242 and 993368, the Ashen Dominion's city).
  A bot's walk under a kilometre goes across the land by the step search (`navPath`, which knows the walls and the gates
  shut on it) where that reaches: before the path finder with the towns left out, which knows no walls, and in place of
  a way by the roads over twice as long as the crow flies (seed 27182, the Dominion's city shut to the bot: 4.3 km by
  the roads to an inn 480 m off; from the city's other side the walker stalled at the realm wall and the city's wall).
  The tour's ride to a far town sets one down on a road that leads into the town (`dropOff`: one with a point in it), not
  the nearest road in a ring round it, which can be one that only passes by (seed 27182: 100 m from a gate, 4.2 km by
  the roads).
  The opening's descent from the air grows the thick grass round you in as the camera comes down (`MDW.U.uA`, from
  nothing at 55% of the descent to full at 85%; always full outside the opening): drawn from the first moment, the 36 m
  of grass showed from 50 m up as a dark disc on the paler land.
  The land's grass is drawn in the thick grass's own green and lit as its blades are, light coming through
  (`MDW.tint`: a factor on the land's grass tint and its share of light through it, set each frame by `meadowTick` in
  `PAINTU.gf`, the shaders' `uGF`), where the thick grass grows: `grow`, a weight on each corner of the land worked out
  with its colours (`mdwDensity`, the biome's grass as the blades have it; none on paths, ploughed land, corn and
  vegetable fields or a city's trodden ground, less on the bare earth at a house's walls; on the far backdrop by its
  biome). None on the title or in deep winter, where there are no blades, and grown in with the opening's grass. The
  blades' green was the blade picture's colour squared on the land's tint, the land's only the tint, so past the 36 m
  of blades the land showed as a paler, yellower band (the grass 0.7 of its brightness).
  A plot's tufts of thick grass take the plot's own colour (`fieldColor`: corn, fallow, pasture), on a corn plot as its
  rows are through the year (`cropTuft`, `CROP_T`): shoots in spring, the ripe crop in summer (the peas lower), stubble in
  autumn where the wheat and barley stood, none on bare earth (the lifted peas, the plots in winter, market greens in
  winter). The ripe crop and the stubble, which the land draws as bare earth, are drawn so by the tufts: a flag (+100 on
  the tuft's rotation) takes the blade picture's brightness without its green, times `uCK` (in w its share of light
  through it); the green rows (shoots, peas) are drawn as the wild grass, the land under them tinted as the grass's is
  (`grow`). Before, a plot of ripe wheat showed dark green round you and gold only past the 36 m of tufts.
  The land's light runs on across the edges of its 48 m pieces (`smoothNormalsGen` with `ghost`, the two triangles of
  each cell in the ring just outside a piece, not drawn): each piece's slopes were smoothed over its own triangles only,
  so the light stepped along every edge, a straight seam every 48 m, plain on sand, snow and rock (seed 2468's desert).
  Cave and arch cells are left out of the ring.
  The jungle's ground is the woods' yellow-green, a little darker (`PALS.jungle`): it was a pure green, and the thick
  grass draws the ground's colour squared, so the jungle's floor, nearly all shade, lit by the blue sky alone, drew as
  neon (seed 2468: saturation 0.98 against the temperate wood's 0.61). A berry bush keeps the land it grew in (`o.bio`)
  and takes its colour (`BUSH_C`): a dark blue juniper green in the taiga, an olive drab on the tundra, a dry olive on
  the savanna; one lime green everywhere stood out bright on the taiga's snow and the tundra's pale grass. So do the
  undergrowth's big-leafed shrubs, far more of them (`SHRUB_C` in `colorDecor`, by the land each keeps in `rg`): a dusty
  sage in the desert and the badlands, a dark juniper green in the taiga, an olive on the tundra, a dry olive on the savanna.
- `edits12.py` is war you feel (the owner, 19 December). A war that begins for your realm, declared on you or started by
  a blow of yours, shows the war card once (`warWatch`, `warCard`: a big red War over the realm's name, the screen's edges
  darkening, a horn and drums, battle music while it is new); wars already on when a world is loaded show none. Each army
  marching on your realm has a line at the top of the screen (`warBar`): its realm, its numbers and archers, its rams and
  trebuchets, and the time left before it arrives (`armyEta`: the way still to go at its pace, `armySpeed`, slower for a
  great host, a ram, a trebuchet); a guest is sent each army's time and engines (`armyWire`, 12 fields). An army raised
  against a walled city brings rams, a great one a trebuchet (`armyEngines`), and takes walls faster (`siegeWalls`). One
  marching on your realm that comes within 170 m of you sounds its horn once and the edges darken (`WAR.sighted`). In
  sight its engines roll at the back of its column (`armyEngFrame`, `engSlot`); at a walled city the ram is set before
  the nearest gate and the trebuchet within throwing range (`engPosts`), each a siege engine of its realm as yours are,
  and three of the army man the ram until the gate is down. A column's places are laid out from 4 m ahead of its own
  middle (`a.fr`): from the army's middle, a host of 30 in sight stood still and a band of 25 crept. A frame's step is
  never below nought, and the trees that might hide you are looked for between the camera and you within 72 m only, and
  not with the battle map open (`updateFade`): a frame whose clock stepped back ran the camera's jolt backwards and threw
  it kilometres, and every piece of land in that square was made with its caves and arches and kept (seed 4242 after
  lighting a fire: 7,000 regions, gigabytes, a tab that died); the battle map moved far did the same.
- `edits13.py` is people who look the same near and far (the owner, 19 December: "They have a different skin than when
  I load in further"). A person is drawn three ways: the artist's model for the twelve nearest within 32 m, the old
  jointed figure, and past 34 m the far glimpse. Each chose its own clothes, skin, hair and height (a villager in their
  realm's red robe and hood, pale, 2.2 m tall far off, was a tan peasant of 1.5 m in brown near). Now one look is made
  with each person (`pplPerson`, kept as `rig.pl`) and all three wear it: the model's body and colourway, their skin
  and hair (the model's paint tinted to them), the dye of their clothes (`pplCoat`: a soldier's and a ruler's their
  realm's colour as before, a courtier's, a merchant's and a priest's their realm's colours, a third of the rest a
  light wash of them, the others undyed) and their height (1.55 to 1.77 m grown, a child 0.78 of that). The old figure
  is dressed as the model shows (`pplClay`, from `PPL_TONE`: the model's colours measured unlit from eight sides, band
  by band, its boots apart from its trousers) without the hat, robe, collar or cape the model has not got; the far
  glimpse likewise, its trousers and boots in their own colours (`pplFar`: its top a helm's colour, a crown's gold over
  the hair, or the hair). The models' pool, full, gives
  up a free model of another body (`pplDrop`): full of townsfolk's it had none for a soldier, who stayed the old figure
  close by. Players are the artist's ranger to each other as to themselves, their hair and skin from their id
  (`pplPlayerRig`). The ruler's crown near sits on their head (it was a ring twice the head's width over their hair).
- `edits14.py` is people built as people are (the owner, 19 December: "I just want to see the game look more realistic
  and feel more real"). The old jointed figure (`makeRig`, drawn past the twelve nearest) had a round head a third of its
  height with a cartoon face, swollen hands and limbs; the far glimpse was an egg with a big head. Both are built now as
  the artist's people are, measured from them: a head an eighth of their height on a neck, shoulders (arms and all) a
  quarter of it, a chest over a narrower waist (`TORSO_PTS`), slim arms and legs (`uLimb`), hands and feet their true
  size, a face of small dark eyes under brows, a nose and a mouth. Hats and helms made for the old head are carried over
  a size down (`HEADWEAR`). The heights they are drawn to are `PPL_CLAY_H`, `PPL_FAR_H` (1.856 m at scale 1, to the top
  of the hair). The old figure's right arm was on its left (its legs were right): its arms are on their own sides now,
  and its motion, made for the old sides, is mirrored after it is worked out (`rigMirror` in `animRig`, the last frame's
  mirroring undone first); things carried on the arms go over with them (`S·m·S`). At rest it carries as the model does:
  a spear upright, its butt on the ground, kept upright in the hand (`R.pole`: the hand turned back against the arm), its
  arm swinging less; the model's shield (`pplShieldGeo`) beside the left thigh, its face turned out (`R.shieldL`). A spear
  is as thick as a spear (a 3.6 cm shaft), for the model too. Each body has its own build (`PPL_BUILD`, measured from its
  model: the peasant woman narrower in the body and shoulders, near and far), and the woman's buns sit high at the back of
  her head with a lock at each side, wide as her model's hair is.
- `edits15.py` is world version 26, the land worn smooth (the owner, 19 December: "things are very pointy and like jagged
  ... very geometric ... hard to traverse naturally"): `parts/land26.js`, `rawH26`, the same coasts, rivers, hills,
  biomes and ranges as version 25, worn as weather wears land. A mountain is a broad massif, not a cluster of needles:
  its ridges are rounded at the crest (`ridged26`, a soft crease), each octave turned against the one before, its height
  rising as r^1.5 (was r^2) over ranges a third wider; a range falls away toward a river (`vf`), so the rivers run in
  valleys between the mountains, not gorges through them; no crags of spikes or stepped ledges on the high ground, a
  little rough rock instead; tablelands rise by slopes, badlands step down by gentle benches, spires are broad buttes and
  fewer; a river's valley sides steepen smoothly with the height it cuts through (they changed at once at 22 m). Round a
  new world's start the wild land too steep to walk fell from 11-21% to 6-11%, its cliffs from 8-15% to 2-4%.
- `edits16.py` is buildings that read as one built whole (the owner, 19 December: "they feel like shapes put into the
  form of a house"). Looks only, no world changes. A home's roof ended in triangles of the roof itself, roof-coloured and
  standing 0.35 m out from the wall beneath: a roof set on a box. Roofs are made without those ends now (`CGEO.prismN`,
  `prismGeo(open,ends)`: each verge closed by a strip from the roof's top to its underside) and the gable is the wall
  carried up in its own plane, colour and surface to the roof's underside (`gableGeo(L,S,rh,off,sg)`: lit flat, its top
  edge hidden inside the roof layer above it), with a tie beam along its foot; the same on a chapel's and a smithy's
  walls (`townGables`), on the rooms players and realms build (`bbRoom`), and on a dormer's front and back. The
  cathedral's roof ran across its nave, 5.5 m high over 27 m, a lid no one saw, so it stood as a white box: now a steep
  slate roof runs the nave's length (9 m high) between gables of stone, its walls are dressed stone (surface 1.3, coursed
  blocks), its west towers rise 6 m higher with their spires seated on them (each floated 0.6 m over its tower), a cone
  caps the apse, the rose window stands upright (its disc lay flat: a black bar across the panes) and its stained glass is
  dark from outside by day. A fairy-tale palace's white stone is laid stone (so pale it was taken for plaster: blank white
  walls over the city). The rubble of town walls is drawn at a house's scale (`sc` 0.62, was 0.42: stones half as big
  again as a real wall's).
- `edits17.py` is stairs one can walk up and a hearth that is not behind them (the owner, 19 December: "the staircases
  usually start at the wall with no space ... to walk in the front of the staircase"; "the fireplace sits right behind
  the staircase"). A home's stair starts a metre in from its front wall (`stairOf`: 17 cm before; its run never under
  3.4 m), and the floor above closes over that metre. The hearth of a home with an upper floor (`hearthX`, used by the
  hearth, its pot, chimney breast and roof chimney, smoke, warmth, collider and station) stands on the back wall's middle,
  between stair and workbench in a home 8.06 m wide or more, and where the workbench stood in a narrower home with one,
  the workbench going to the corner by the stair's head (`benchX`). Inside only: no world changes. And a test may make
  a new world of an older version (`window.__gen`), to replay a place found on one: movement, route, guards and hitches
  make worlds of version 25, as the cases they pin were found there.
- `edits18.py` is water you can hear (the owner, 19 December: "A pond should sound like a pond. And a river should sound
  like a river. The ocean should feel like you're at the ocean"). One hiss within 22 m for all water is now three, each
  heard as far as such water is (`waterMix`: the nearest water of each kind on rings out to 70 m): the sea's surf (a low
  roar swelling and falling on two slow waves, the hiss of each wave breaking 1.3 s after its roar; to 70 m), a river's
  babble (quick flutter, a wandering pitch and a bright ripple; to 34-46 m, more for a fast river) and a pond's lapping
  (soft laps now and then, a rare plop; to 18 m). What water a point is (`waterKind`): the sea where the land's coast
  value is below the shore, a river along the river noise's middle line (it runs on through the sea, uncut), the sea
  along the coast, still water elsewhere (ponds and lagoons in the low land behind the coasts, a town's lake).
- `edits19.py` is bridges where the roads cross water, world version 26 (the owner, 19 December: "add little wooden and
  cobblestone bridges over waterways where there's a path that intersects through the water"): `parts/bridges26.js`. A
  road crossed a river on a bank of earth raised 0.3 m over the water, a dam the river stopped at. Now each stretch of a
  road over water (the land as made, `heightAt`, over 0.15 m under the water's face) of 1.5 to 40 m, outside the towns
  and the 12 m round them (their own bridges stand in their streets), is a bridge (`bridgeSpans`, `bridgesMake`): timber
  on trestles or stone on arches (a hash of its place: stone for half the spans up to 24 m, a third of the longer), its
  deck 1.35 m over the water at the least and 0.3 m over the higher bank, a ramp rising 16 cm a metre from each bank
  (`bridgePlan`, from the land as made, so a loaded world's bridges stand where they stood), rails from 0.35 m under the
  deck to a metre over it (`lo`/`hi`: a swimmer passes under, a walker cannot step off). No road's ground is laid on the
  water under or beside a bridge (`bsSkip`, `bridgeWater`), so the river runs on under it; one walks over on its deck
  (`deckAt` reads its ramps, sloped) and swims under it. A road whose line bends over the water is made straight from
  foot to foot (`bridgeStraighten`); a road that ends on a bridge, crosses it, or crosses the same water within 24 m of it
  near its line goes over that bridge, not a second one beside it (`bridgeJoin`, `bridgeNear`, `bridgeDry`), and no two
  bridges overlap (`bridgeHit`). A bridge's mesh is made when the camera comes within 520 m (`bridgesTick`, one each
  0.4 s) and drawn to 1100 m. Only new worlds: roads are saved with every world, and its bridges made again from them.
- `edits20.py` is buildings that read as built, part two (looks only). A timber-framed home in a realm whose wall colour
  is a grey drew as rubble stone with studs over it (`surfOf` takes such greys for stone): its walls are limewashed
  (`homeWall`), plaster between the timbers. A guild hall's roof ran across its stepped front, so the steps stood as slabs
  before a roof slope and the roof's ends showed: its roof runs back from the front now, ended inside the walls (the
  roof shape reaches 7.6% past its length, `(d-t)/1.076`), with a stepped gable at each end sized from the roof's real
  outline (`Rh`, the eaves 1.1 m out past the walls), kneelers at the gable's foot over the eaves' ends, and windows on its
  front. A one-storey home's roof is at most 4.6 m over its walls (it was 5.7 m on a deep cottage's 3 m walls).
- `edits21.py` is far things drawn softer (the owner, 19 December: "a distance-based blur when objects are far away ...
  not super blurry, just what is natural to the human eye"). Looks only. The final pass (`postFinal`) mixes the sharp
  frame toward the half- and quarter-size copies the bloom already makes, by how far a point lies past what the camera
  looks at (`DOF.f`: your head in play, the field under the battle map, the title's view): nothing within 60 m of it, 85%
  of the half-size copy by 250 m, by 800 m that mixed with the quarter-size one. The sky writes no depth and is left sharp
  (the stars). A point is blurred no more than its sharpest neighbour 2 pixels away (at 360 rows), so a near tree gets no
  halo of itself over far land; by depth alone, open land seen from 3 m up counted as next to something near. The copies
  are a size smaller on a bigger screen (`dl0`), so the blur is the same share of the picture on any screen.
  `LOOK.dof` (1) sets its strength.
- `edits22.py` is a soldier's helm the same near and far (looks only). The artist's model wears a deep helm 0.22 m across
  with the hair tucked under it; the old figure wore a shallow cap on top of its head with a band of hair showing, and the
  far glimpse a cap 1.22 times its hair: a soldier's helm changed as the twelve nearest people changed. Both are sized as
  the model's now: the old figure's dome worn down to the brows with a guard over the nape (`PPL_NAPE`), its crests raised
  with its top, no hair under it; the glimpse's top 1.48 times broad and 1.5 deep (`folkHelm`).
- `edits23.py` is buildings that read as built, part three (looks only). A chapel's windows were dark slabs on its
  plaster: each is set in a stone surround a little proud of the wall, with a round head and a sill; its corners stand on
  stone pilasters and its foot on a stone plinth (split at the door), its east gable has a round window, and its belfry
  round-headed openings front and back. A guild hall's round window lay flat, a dark disc 1.4 m across sticking out of
  its gable 8.8 m up: it faces out now, glass in a stone ring. Glass is drawn as far as the wall it is set in (`PANE`
  parts, `pn`, stay with the walls): a part under 0.75 m went with the details drawn within 58 m, so a window's round
  glass head showed from farther off as the stone behind it.
- `edits24.py` is lamps (the owner, 19 December: "find better assets ... like the lamps"; looks only). A town's street
  lamp was a square post with a bare box of light under two plates: it is a lamp now (`lampParts`), a stepped stone foot,
  an eight-sided iron post tapering up (`CGEO.post8`, 3.2 m, so it stays with the walls drawn from afar), collars, a
  knob, a bracket with a brace and a hook, and a lantern: a pyramid roof, a band, its glass framed at the corners, a tray
  and a drip. The lamp posts round a realm's fire carried a bare glowing ball: each carries a lantern on its post now, of
  plain shapes (the fire's own shapes are rounded off for the clay look, and a lantern's thin parts came out as lumps).
- `edits25.py` is a smithy that is a forge (looks only). It was a stone shell with a box for a forge, a box for an anvil and
  a chimney standing over nothing: now its hearth is a stone forge with a bed of glowing coals under a stone hood, the flue
  carried up from the hood through the roof to a stack with a cap and two pots (`smithyForge`; `h._chim` so it smokes), a
  bellows on its stand, an anvil of face, waist and horn on a stump at working height (its face 0.84 m up), a hammer, a
  quench tub and a board of tools on the back wall. The anvil and the tub are solid (`houseWalls`).
- `edits26.py` is buildings that read as built, part five. A guild hall's tall windows down its sides lay inside its walls
  (glass 17 cm thick in a wall of 28, 3 cm in from either face): its long walls stood blank, outside and in. Its front
  windows' bars were thin trim drawn only within 58 m: bare blue slabs from across a square. Each window is glass in a
  timber surround now, two panes across under a transom (the bars are the surround between the panes), a stone sill and a
  timber head, all drawn as far as the wall (`PANE`), the long walls' windows on their inner faces too (`guildSideWin`).
  A market hall's ridge lantern, a white box, is a lantern: a base astride the ridge, louvres before a dark within between
  corner posts, a cornice, a pyramid roof and a finial; the yellow box hung on a rod short of the beams is a lantern hung by
  its chain from the nearest cross beam, its glass lit at dusk with the street lamps' (`HGLOW`: the town's lit glass, set
  while a house is put). A street lamp's arm points where its lantern hangs clearest of the houses (`lampAng`; the hash's
  way kept where that is 2 m clear): turned to a wall, it hung the lantern in the wall or the eaves. In a new world
  (version 26) a lamp post stands 1.15 m from every house at least, looked for up to 3 m along the street either way, else
  left out: 15 cm off the street's edge it stood under a cottage's eaves, its top in the roof. Older worlds' lamps stand
  where they stood.
  A cathedral's west front was a flat face: a square doorway under four flat bars, black slits for its towers' windows, a
  rose window of coloured squares on a dark disc (a clock face). Its doorway's head is arched in the wall's thickness
  (`CGEO.arch`) under a stone hood, two shafts at each jamb (solid); its towers' windows are round-headed glass in stone
  surrounds with sills; its rose window has twelve stone spokes round a stepped boss.
- `edits27.py` is homes that differ (the owner, 19 December: "I want different types of houses. They shouldn't all be the
  exact same, with different things around them"). A home's limewash comes in five colours (`HOME_WASH`, `homeWash`:
  white, cream, ochre, pink, a pale sage), deep enough to read in sunlight, never so dark it is no longer plaster (its
  lightness 0.64 at least). About a third of the homes that are not shops have a lantern on the wall beside the door
  (`doorLamp`: 1.45 m from the door's middle, clear of its hood), its glass lit at dusk with the street lamps'. In a new
  world (version 26) things stand by a home's walls (`wallPiece`, in the yards): a woodpile along a side wall (its logs
  drawn within 58 m, its dark core and board with the walls), a water butt under a downpipe at a corner, a bench beside the
  door, barrels at the back; each solid, never on a door's approach, a street or within a metre of another home, and never
  on the side of an outside stair or a wing. Yards are worked out again on every load, so an older world's stay as they
  were. A thatched home is thatch all over its roof: the darker layer under its eaves, its door hood's roof and its
  dormers' roofs, darker than straw, were taken for tiles, and the tile picture (it keeps 12% of a part's colour, and has
  moss on it) drew a green streak under every eave. The smithy's anvil and tub and the cathedral door's shafts, solid in
  every world since edits25 and edits26, are marked as fittings (`fx` on their colliders): the saved-world checks count a
  town's colliders without them.
- `edits28.py` is a market stall that is a stall (looks only). Its awning was three slabs 10 cm thick, flat, rounded by
  the clay look into cushions, on posts 20 cm square; its fruit and onions were balls of 21 and 22 cm and its fish pale blue
  blobs. Now posts of 12 cm on stone pads, the back pair taller, a beam along each side; an awning of canvas 2 cm thick
  sloping from the back posts' tops to past the front, six stripes of the realm's colour and cream, a scalloped valance on
  its front edge (`CGEO.cyl` has a radius of 1: a scale of 0.5 is a metre across); a plank top proud of the counter;
  produce at its true size, the crates full (apples of 8 cm); fish silver with darker backs and tails, on a board and hung
  by the tail; hams of a ham's size, strings of sausage links; loaves, rolls in a basket and ring loaves (`CGEO.torus`).
- `edits29.py` is a town's details coming in softly (the owner, 19 December: "the quality of transitions"; looks only). A
  town's small parts (window trims, lamps, goods, the things by the walls) are drawn within 58 m or 115 m of the camera, by
  30 m tiles (`cityDetailTick`): each tile came on and went off in a single frame, a ring of things popping in round you
  as you walked. Now a tile dissolves in over half a second as you come near and out as you go (`uFade`, a dither in the
  town's own shader: `detailMat`, a copy of `cityMat` per tile, used only while it fades, the town's own material at
  rest), with 4 m between the distance it comes on at and the one it goes at, so a tile at the edge does not flicker.
  The fading shader is made once behind the loading card (`DETAIL_WARM`), so the first tile to fade costs no frame.
- `edits30.py` is benches one sits on (the owner, 19 December: "the intractability with the world"). A town's benches
  (round its square, on its greens, in its churchyard) and the bench by a home's door were only to look at: each is a
  seat now (`cityStations`), as an inn's are. A door bench seats you facing out from the home; a bench with no back,
  facing the side you came from (`two`), which round a square is into the square.
- `edits31.py` is a town's trees, its banners and the goods on its counters (looks only). A town's tree was a ball of one
  green on a stick with a second ball on top: its crown is clumps of leaves now (a dark heart, ten clumps round and over it
  in shades of its green, a little fruit), on a trunk tapering in two lengths with three limbs, tall or wide by the tree;
  a yew is a heart under nine clumps stacked. A town's banner was a flat orange board: it is cloth hanging in folds (five
  strips zigzagging, longer at the sides, a gold hem, a gold lozenge on the middle one). A stall's goods stood a centimetre
  or more over its plank (its top is 0.91 m): they are set on it. A shop's counter carries its trade's goods at their true
  size: a butcher's hams, block and cleaver, hams and sausages hung from the rail; a baker's round and long loaves; a
  grocer's four crates of apples, cabbages, onions and oranges; a fishmonger's silver fish on a stone slab, and fish drying
  on the line. Grey counts as stone (`surfOf`), so the silver fish of stall and shop were drawn with the stone picture:
  they are drawn plain (`PSURF=0`). A home's window box from the first worlds (before each window had its own) stood on
  the first opening of its front that is not a door: in a shop, the shop window, so on the counter among the goods, in a
  third of the shops; it is kept for worlds before version 9 alone, and never on a shop window. A home's banner hung flat
  at one place on its front: across the left window (its shutters reach 0.46 m past it, its hood 0.22 m) of many homes,
  across the shop window of most shops, and on a jettied home 27 cm out in the air before the ground floor's wall; a front
  has little bare wall between its door, windows and shutters. It hangs as a street's banners do now: from an iron bracket
  by a front corner, out across the street at right angles to the wall (`h._ban`; by the left corner, by the right where
  the left has a shop's sign or the lantern by the door, `h._lampX`), clear of every window and seen from along the
  street, above head height under the eaves (2.02 to 2.72 m; the eaves' lowest layer is 2.87 m up): cloth in four strips
  folding to and fro, the outer two longer, a gold hem, a gold lozenge on each face.
- `edits32.py` is snow and grass that keep to their places, and a heap that is a heap (looks only). A town in two countries
  (seed 31337's capital: plains and taiga) drew its corner over the cold country's snow line as snow mixed with its trodden
  dust, and the thick grass grew there in white tufts: the grass knew only the season's snow line, not the lower one of the
  taiga, the tundra and the ice (`snowLn`). A town's ground and grass are now its own country's (`townBio`: the commonest
  under it), snowy only while its roofs are (`townSnow`, the roofs' own rule, the town's middle over its country's line),
  and no tuft grows on snow (cut at its point's own country's line). The taiga's grass in spring and autumn was nearly the
  snow's white (the tufts draw their colour squared and lit through): it is a grey-green. A lump (an icosahedron put by the
  realms' builder, `BB().put`: a mine's spoil heaps, the ore in a cart, heaps of clay and coal, sacks) is drawn plain: grey
  was taken for laid stone (`surfOf`), a heap of bricks on the hillside.
- `edits33.py` is a realm's fire that burns and flags that fly (looks only). The fire at the heart of every realm was cones of
  one flat colour each, six-sided, paper triangles over its bowl (73% of its drawn points in three colours): each flame is a
  tongue now, a teardrop turned on a lathe (`G.flame`: round at its foot, widest a quarter of the way up, drawn to a point),
  drawn as fire (`FLAME`: hot gold at its foot through orange to deep red at its tip, brighter at its heart, soft at its
  outline and gone at its tip, its upper part licking on `FLAME.U.uT`, set in `lanternTick`), the inner flame and the core
  tongue drawn after the outer ones (`renderOrder` 2 and 1), a brighter heart through them. So are a camp's fire, the
  fires of kilns, smelters and forges, and a gas well's flame (blue). A realm's flags were flat boards each swinging stiffly
  on its own: they are cloth (`FLAGCLOTH`: a plane of 20 by 4 pieces, folds running from the pole to the free end and
  growing toward it, the end drooping a little, its light set by the slope of its folds), all streaming the way the wind
  blows (`windDir`, as the clouds drift), each with a little flutter of its own.
- `edits34.py` is fish and dragons modelled as the creatures are (the owner, 19 December: "find some better assets for the
  dragons and the fish ... Right now they feel very limited"; looks only). A fish was a body of a few lumps: each kind is
  modelled as itself now (`FISH_SP`, `fishParts`: trout, salmon, carp, perch), its body lathed from its own outline (deep
  or slim, a narrow stalk before a forked tail), its fins tapered and set where the kind has them, the paired ones
  drooping back, its eyes sunk into its head, its own colours and spots; it bends as one skin from head to tail as it
  swims (a point's share of two bones: `wz`, a function, in `SkinB.add`). The dragon was boxes and cones on a frame of
  joints, and its snout, eyes, legs and feet were never drawn (added with no size, so scaled by NaN): it is one skin now
  (`parts/dragon34.js`, `makeDragonRig`), a body lofted along its spine from the snout to the spade of its tail, a crest
  of blades down its back, a skull, a jaw that opens, teeth, horns, amber eyes with slit pupils, four legs with clawed
  toes, and wings of membrane spread between four fingers and scalloped between their tips. Each finger is a bone (a
  point of the membrane weighted to up to four bones), so on the ground the wing folds as a fan over its back
  (`DRAGON_FOLD`) and in flight it spreads 16 m and beats (`animDragon`, which also sways the tail, walks the legs and
  tucks them in flight). `realmstead.spawnDragon`, `makeDragonRig`, `animDragon` and `DRAGON_FOLD` are there for the tests.
- `edits35.py` is furniture that stands clear of the rest (the owner, 19 December: "fix the spacing on some of the furniture
  inside of the house"; inside only, no world changes). A home cut down to one storey after its workbench was placed (the
  poorer towns) kept the workbench by where a two-storey home's stair head is, in the corner where a one-storey home's hearth
  stands: inside the fireplace. It goes back to the middle of the back wall (`benchX` 0.22). A household's craft (loom,
  wheel, quern, larder) stood in the second bed upstairs of every two-storey home with two bedrooms, and in the settle of a
  short one-storey home: it stands at the first of its places that is clear of the home's furniture, inner walls and stair,
  the door's way in and the stair's foot, with room to stand at it (`craftClear`): upstairs at the front right, else
  downstairs at the front right, else upstairs beside the stairwell (a one-storey home's front left, else its front right);
  else it is left out. A library's bookcase on the hearth's side ran 10 cm into the fireplace: it stops 10 cm short of it
  (`libCase`, for its drawing and its collider).
- `edits45.py` is the frame meter (the owner, 20 December: "Feels so choppy right now"; `parts/meter45.js`). The tests here
  draw with software graphics and cannot say what the owner's laptop does, so the pause panel has a switch, Frame meter
  (off until switched on, remembered as `realmstead.fps`): while playing, a small panel above the menu bar shows the frames
  a second (the median frame of the last 2 s), the slowest frame of the last 5 s, the hitches (frames over 50 ms) of the
  last minute, the game's own work per frame (the time spent in `frame`, drawing calls included, not the graphics card's)
  and the sharpness `QUAL` has settled on; where frames are slow, a line says whether drawing or the game's work is the
  limit (`FM`, `fmTick`, called at the end of each `frame`; the panel is made the first time it shows, inside `#hud`).
  It is numbered 45 because edits36-44 are being built in other worktrees (death pouch, digging, gates, abandoning a realm,
  first person, grounding, blocks, the siege ladder, war fixes); they apply before it when they land.
- `edits46.py` is smooth on any machine (the owner, 20 December: "It's literally unplayable because it's so choppy and so
  laggy ... It needs to play smooth as possible"). The drawing-size steps (`QUAL`) went only to 0.55 of full sharpness,
  stepped down only under about 31 frames a second, never at all on a machine drawing a frame in over a quarter of a second
  (each such frame was taken for a one-off), and began every visit at full size again. Now seven steps (down to 0.33), and
  on the way down the costly passes go (counted from 0: no history pass from 3, where TAA and the shade are both off and it
  was a full-size copy; no distance blur or sun's rays from 4; no bloom from 5; at 6 a 512 shadow picture drawn every third
  frame), the grass and far trees thinner from 4. Slow is an average frame over 22 ms (under about 45 a second), easy under
  18 ms (about a full 60); frames over 250 ms count from the sixth in a row, and over 45 ms it steps down two at a time. The
  level a machine settles at is remembered (`realmstead.qual`, `qualKeep`: once a step down passes its four-second trial,
  or a level is held for 30 s) and the next visit starts there; easy frames still climb a step every 12 s.
- `edits47.py` is frame reports (the owner, 20 December, the same). On the live site (https only: the tests' pages send none)
  the page sends its own server a short report every 30 s of play (`parts/perf47.js`: `PERF`, `perfTick`): the last 30 s
  of frames from the frame meter's record (`FM`, kept now whether or not the meter shows; its panel is made once it is
  switched on), the median, 90th and 99th frame, the slowest, the hitches over 50 ms, the game's own work, the drawing
  size (`QUAL`), the graphics card's name, the screen, alone or host or guest, the players, mobs and buildings, the heap.
  No name, id or world code. The Worker writes each to its log (`server/src/perf.js`, `perf {...}`; nothing stored), read
  back through Cloudflare's logs API (`workers/observability/telemetry/query`, filtered on the message `perf`).
- `edits48.py` is walking into new land without a stutter (the owner, 20 December, the same). Each time one crossed into a new
  48 m square of land, the new squares' ground (5 ms a frame), their grass (3 ms a frame), the far forest's new squares (one a
  frame, 2 to 7 ms each) and, for each far square, the whole forest's instances laid out again (`forestSync`, 4 to 7 ms) fell
  in the same frames: ten frames of 33 ms in a row where a frame takes 11 (the forest laid out 34 frames running on a sprint
  over seed 4242). In play now the far forest waits for frames the ground and grass leave free (`FARM.wait`, 90 frames at
  most), its new squares wait (`farM.pend`) and are shown together at the forest's next layout or 0.3 s after the last,
  never in the frame one is made; the ground and the grass take turns while both have work (the ground first when it is
  within two squares and has fallen behind); a layout for the camera's walk alone (2.5 to 6 m) waits for a frame they left
  quiet; the forest is never laid out two frames running (what comes up meanwhile goes in a frame later). `CHW` is the
  frame's record of it (`gms`, `dran`, `far`, `fs`: why the forest was laid out). The forest's key is a sum, so a square
  shown late adds what it would have in its turn. A square unloaded behind the player after the far forest's queue had passed
  it went without far trees until the next crossing (a ring 280 m behind): it goes back on the queue (`disposeChunk`).
- `edits49.py` is a road laid in play without a stall (the owner, 20 December, the same). Once a road's way was found, laying
  it (its trail marked cell by cell, its ground levelled, its bridges, the land along it opened again square by square) was
  one step of the road job, 18 to 25 ms, every few seconds of a new world's first minutes (seed 4242). Each is a slice of its
  own now (`addRoadGen`, `markTrailGen`: the trail 40 segments a slice, the ground levelled in one, 7 to 12 ms still, each
  square touched in one); `addRoad` and `markTrail` still lay a road at once, and a mountain path is laid at once as before.
- `edits50.py` is signposts made again without a stall (the same). Whenever the roads changed (every 20 s while a new world's
  roads are laid, and when a realm lays one later) every signpost was taken down and made again in one frame, 28 ms on seed
  4242. Now they are made a slice at a time (`signGen`, `signJob`: the roads gridded 40 at a time, then a junction's post and
  boards a slice, 2 ms a frame) into a new group that takes the old one's place once whole (`signSwap`); `buildSignposts`
  still makes them at once.
- `edits51.py` is people out of sight not posed every frame (the same). Every jointed figure was posed every frame (`animRig`,
  about 3 ms a frame round a town on seed 4242, 300 people), though past 34 m from the camera a person is drawn as a far
  glimpse (`farFolk`, earlier in the frame, hides the figure) and farther still not at all. Only a figure that is drawn is
  posed now; what a pose carries from frame to frame (the stride's strength, the swim's share, the head's nod) eases on
  meanwhile (`rigEase`), so one coming into sight is posed in its first frame there as it would have been all along; an
  artist-made figure is posed always.
- `edits52.py` is signposts drawn only near (the same). A big world's signposts were over a third of all that was drawn each
  frame in a city (35-46% of the draws), most of them hundreds of metres off, too small to read. A signpost's post and its
  boards are drawn within 150 m of the camera only (`signCull`, every half second and when a new set takes the old one's
  place); the rest stay made, unseen.
- `edits53.py` is a new day without a freeze (the same). Once a game day (every 10 minutes of play) the realms grow, and the
  frame the day turned on took 223 to 721 ms on seed 4242. In play a city to grow while another is being laid out waits its
  turn (`growQ`; it finished the other's layout at once, 136-428 ms); a great city's keep is made over a few frames and put
  up whole, the old one standing meanwhile (`towerSoon`, `towerPrep`, `towerJobs`: the castle's parts merged 3 ms a frame,
  `mergeGen`, kept in `CASTLE_PRE` for `buildTowerMesh`; small towers and everything behind the loading card at once as
  before); an envoy's road is searched for 2 ms a frame (`envoyJobs`); and the grown city's mesh gives the frame back after
  each stall, parcel, lamp and tree, after the walls and while sorting its parts (`cityMeshGen`: slices of up to 115 ms).
  The day's frame is now 17-40 ms there. `buildTowerMesh` notes the tier it built (`t.builtTier`).
- `edits54.py` is a friend's game taking the host's roads without a stall (the same). In a new world's first minutes the host
  lays a road every few seconds and sends each ('rd'); a guest laid each again in the message's handler, outside any frame's
  budget (64 roads: median 8.7 ms, up to 352 ms). A mountain path came as its peak alone and the guest searched for its trail
  again by an older rule than the host's (`mtnRoute`, not `mtnRouteGen`), so 15 of 16 mountain paths a guest walked were not
  the host's. Now the guest queues them (`MP.rdQ`) and lays them 3 ms a frame (`guestRoadGen`, `guestRoadTick`: `addRoadGen`),
  and a mountain path comes with its trail and heights (`p`, `hs`), laid as the host laid it (from an older host's page it is
  searched for as before).
- `edits55.py` is a friend drawn walking as they walk (the same). Where a friend is came about every 100 ms, was taken up only on a
  100 ms timer (the newest kept), and their figure ran after the newest place, fast when far and slow when near: a lurch with every
  update (a steady 5 m/s drawn at a median 3.65, 74% of frames over a third off). Each place now goes with the moment it was sent
  (`ts`, the sender's clock), is kept as it comes (`onPres` in `online.js`, `presSnap`), and a friend is drawn where they were 140 ms
  ago by their own clock, between the places either side of that moment (`presAt`, `PRES_D`; up to 120 ms past the newest when
  one comes late, `PRES_X`). Their clock is mapped to ours by the quickest a place came in the last 3 s, eased at a tenth of real
  time; a place after a pause starts from where they stood 100 ms before it; the figure eases onto the drawn place in about 40 ms,
  over 15 m jumps. Presence goes ten a second whatever the frames; the players' list is written only when it changes.
- `edits56.py` is a road laid again laid as it was (found by the online join test). Laying a road joins it to the bridges near it and
  straightens it over the water (`bridgeJoin`, `bridgeStraighten`), in place, and those points are what is saved and sent; a road laid
  again from a save (`loadGame`, and so a friend joining) or from the host's 'rd' was joined and straightened a second time, which
  can change it (seed 1234: 408 points as laid, 335 after a save and load). Such a road is laid as it is now (`asIs` on `addRoad`,
  `addRoadGen`, `markTrailGen`).
- `edits57.py` is the host's people and animals walking as they walk on a friend's screen (the same). The host sends them four times a
  second (within 170 m of a guest; the rest every 2 s), and a guest's copy of each ran after the newest place, fast after each message
  and slow before the next, turning at once (a steady 3 m/s drawn at a median 2.54, 61% of frames over a third off). Each message goes
  with the moment it was sent (`ts`) and a guest draws each where it was 320 ms ago by the host's clock (`MOB_D`, `presAt` as for a
  friend; up to 250 ms past the newest), eased onto and turned smoothly; the host's clock is mapped afresh for a new host
  (`MP.mobClock`). One whose places come over 600 ms apart is chased as before.
- `edits58.py` is the thick grass sent to the graphics card only when it changes (the same). Each frame 40 of its 22,500 cells are
  looked at again (`mdwCell`), and a cell counted as changed unless it was empty with the very same place, compared as a 32-bit
  store against the 64-bit place, so nearly every cell counted: both its buffers (`aP`, `aC`, 720 KB) went to the graphics card
  every frame, standing still. A cell counts as changed now only if what it holds changed (compared at 32 bits), and only the span
  of cells that changed since the last sending is sent (`updateRange`, `M.lo`/`M.hi`, widened while the last span has not gone).
- `edits59.py` is the first frames of play making no new shaders (the same). A shader the graphics card has not drawn with is made
  the first time something is drawn with it, and the frame waits (on some machines a tenth of a second or more each): the opening's
  first frames made nine. They are made behind the loading card now (`prewarm`, called by `startGame` after `beginPlay`): every
  material of the scene, the hidden ones too (the rain's points), into the frame's own target (`renderer.compile`), and two frames
  drawn as the first two will be (the shadow picture every second frame), unseen.
- `edits60.py` is the shadow picture the same work every frame at the top quality (the same). It was 4096 texels square, drawn afresh
  every second frame: those frames took about twice the graphics card's time of the frames between (software graphics, each frame
  waited for: 479-521 ms against 242-244), so frames came long, short, long, short, a judder the drawing-size steps (which watch the
  average) never saw. At the top level (`QUAL.steps[0]`) it is 2048 square, drawn every frame (`shFrame`): every frame the same,
  less work on average (a 2048 picture took about a third of a 4096's), each shadow moving every frame; lower levels as before.
- `edits61.py` is the realm walls drawn only where the camera or the sun's shadow can see them (the same). Every realm's walls in
  the world were one mesh per part (`wallMeshes`: stretches, tall stretches, marker stones and bands, gate posts, stairs, rails,
  gate flags), drawn whole every frame, kilometres off as near (the camera draws to 3.6 km), in the picture and again in the
  shadow picture: some 6000 parts on seed 4242, 134K triangles in each picture at the start, 45% of the shadow picture's. Each
  part is put in a 64 m square of land when the walls are built (`wallPrep`, `userData.wc`: the squares' parts kept together,
  each square's bounding sphere), and before each frame is drawn (`wallCull`, from `renderFrame`) only the squares within the
  camera's view or the shadow's reach are packed at the front of the mesh's buffers, and the mesh draws that many (sent only
  when the squares in view change). Looking round on seed 4242: 3172, 164, 2765 and 0 of 6061 parts drawn.
- `edits62.py` is the undergrowth drawn only for the land in view (the same). A square of land's undergrowth (flowers, ferns, reeds,
  shrubs, spikes: `DECO`, one mesh per kind for the squares whose `decor` shows) was drawn while a sphere 30 m wider than the
  square's own touched the view (the margin is for the trees' shadows; the undergrowth casts none), so squares behind and beside
  the camera were drawn every frame. Now a square's undergrowth shows while the box of its own drawn plants is in view (`decorBox`,
  `c.dBox`: each plant's sphere, its shape's turned and scaled as the plant is and 0.3 m more for its sway, kept in `c.dS`, worked
  out with its colours in `colorDecor`; within 100 m as before), and a box across the view's edge only if one of its plants is in
  view (`boxWithin`, `decorSeen`: a box square to the land reached into the view at a corner while all its plants stood 3-6 m
  outside). The old grass tufts a square still keeps (`grass`, `tall`) are not drawn and are left out. Looking round on seed
  4242: 1651, 1508, 1819 and 1928 plants drawn, against 2595, 2538, 2887 and 2857. `realmstead.chunks` and `realmstead.DECO`
  are there for the tests.
- `edits63.py` is the thick grass drawn only where it can be seen (the same). Its 22,500 tufts (`MDW`, the 75 m square of
  half-metre cells rolling with the player) were one drawing, sent whole every frame: 180,000 triangles behind and beside the
  camera as well as before it, the biggest single thing drawn. The square is kept in 36 blocks of 25 by 25 cells (`MDW_BS`,
  `MDW_NB`; `mdwK` says where a cell is kept), each its own drawing over its own part of the same arrays (`MDW.blocks`;
  `MDW.mesh` is the group of them), and before each frame is drawn (`mdwCull`, from `cullChunks`) a block shows only while it
  has tufts and its box is in view within the reach the tufts fade out at (`mdwBox`): its cells' place in the rolling square
  (`mdwSpan`, cut in two where the square's edge runs through it), its tufts' lowest and highest ground and its biggest tuft
  (worked out again when one of its cells changes), their reach (blades, the wind's bend, the parting at your feet) scaled by
  how far they have faded; a block across the view's edge shows while one of its 25 small squares of 5 by 5 cells does. Only
  the changed span of each block's cells is sent (`blo`, `bhi`, in place of edits58's `lo`, `hi`). Looking round on seed 4242:
  12500, 12500, 13750 and 11250 of the 22,500 tufts drawn; the check takes under 0.1 ms a frame.
- `edits64.py` is the scene's matrices worked out only for what can be drawn (the same). Before each picture three.js works out
  every object's matrix and its place in the world, from the scene down: some 6,100 objects in a town on seed 4242, three quarters
  of them hidden (people out of sight, far tiles' details, the models' pool), 1.9 to 2.8 ms of every frame. three.js draws nothing
  under a hidden object, in the picture or the shadow picture, so while the scene is worked out for a picture
  (`Scene.updateMatrixWorld`, `MWSKIP`) nothing under a hidden object is visited: 0.5 to 0.7 ms. What is visited is worked out as
  three.js does, so whatever shows again is worked out in the frame it shows; an object's own `updateMatrixWorld` (as the game
  calls before binding a skeleton or fitting a saddle) and `getWorldPosition` and the like visit hidden objects as before. Keeping
  each object's last place, turn and size to skip the unchanged ones as well saved nothing (the checks cost what they saved).
- `edits65.py` is the shadow picture drawn every frame at every level (the same). edits60 drew it every frame at the top level
  only; below it, every second frame (every third at the lowest), so those levels' frames still came long, short, long, short (at
  the capital on seed 4242 a frame with the shadow took 3 ms more than one without, at every level): a machine whose frames fit the
  screen but for the shadow's missed every second one. Now every frame (`shFrame`), at the sizes edits46 set: 2048 square at the
  top three levels, 1024 at the next three, 512 at the lowest.
- `edits66.py` is the drawing-size steps watching the frames the screen misses (the same). A screen shows a picture 60 times a
  second; a frame not ready in time is shown late and the one before it twice, a stutter. The steps stepped down only when the
  average frame came over 22 ms, and on such a screen frames come at 16.7 or 33.3 ms: a machine missing one frame in four came at
  21 ms on average, stuttered 15 times a second and was left so, its level remembered. Now `QUAL.mr` keeps the share of frames over
  22 ms (of about the last 120, each level counting its own from when it is taken up); over 5% for 2 s is slow, as an average over
  22 ms is, and a level is climbed from only where under 1% are missed. A step down stays if the average came down by a tenth or if
  it missed under half the share it missed before (counted over its four-second trial, `QUAL.tn`, `QUAL.tm`), so frames missed for
  the game's own work, which a smaller picture does not shorten, still take the step back.
- `edits67.py` is no new shaders in play (the same). A shader the graphics card has not drawn with is made the first time something
  is drawn with it, and the frame waits for it. edits59 made the opening's behind the loading card, but the first town one came to
  still made four to six (seed 4242: the far land, a town's walls and their shadow, people's tools, the trampled ground, the name
  plates; a bigger town's details fading in), the land round it more (birds, a tree seen through, the caves' caps, crystals, rocks
  and pools), and three.js unmakes a shader once every material drawn with it is thrown away, so each time the signposts were made
  again (every 20 s while a new world's roads are laid) their boards' was made again. Every shader made is kept now (`pinShaders`,
  after each drawn frame and at the end of `prewarm`), and `prewarm` draws a stand-in for each of those kinds of thing (`warmKinds`:
  the game's own material, or one made as the game makes it, on the same kind of object, too small to see, at the camera) in the
  picture and the shadow picture, and makes every pass of the picture's development (`fxCopy` to `postFinal`), whichever the drawing
  size uses at the start. A material with colours at the corners is keyed by whether they carry an alpha (three.js's
  `vertexAlphas`), so the stand-ins carry three, as the game's meshes do.
- `edits68.py` is the people's pictures sent to the graphics card behind the loading card (the same). A picture is sent to the
  graphics card the first time something is drawn with it, and the frame waits while it is unpacked and sent. The artist's people
  wear 512 and 256 pixel pictures, 22 over four bodies, and only the player's were sent at the start: the first townsfolk, woman and
  soldier one came near cost a frame 2.3 to 7.3 ms more per picture (software graphics, seed 4242: eleven at the nearest town). Six
  of the pictures are the same in two or three bodies, and each body had its own copy, sent once for each. A picture several bodies
  wear is one picture now (`PPL_TEX`, by its source: 13 in place of 22), and `prewarm` sends every one (`renderer.initTexture`)
  before its two unseen frames; one still loading then is sent the first time it is drawn, as before.
- `edits69.py` is a frame's background work fitting in what the frame has left (the same). The jobs that make the world in play (the
  ground, its grass, the roads, the walls, a town's growth and keep, an envoy's road, a host's road on a friend's page, the signposts,
  the caravans, the round map, the big map's tiles, the far land and forest) each took their own few ms every frame, whatever the
  frame had spent: in a new world's first minute, walking, with the drawing put at a fixed 5 ms, nearly half the frames missed a
  60 Hz screen (seed 4242: 488 to 564 of 1200 over 16.7 ms). Now each takes at most what is left of the frame (`jobMs(nominal,
  least)`: `JOB.tgt` 14 ms, less the time spent so far and `JOB.after`, the average time the frame spends after its jobs, drawing
  and the rest), never more than before; a frame already full gives them 2 ms between them (`JOB.end`, set at the first job's
  call: the far forest, then the ground), and past that only the ground (1.5 ms, 3 within two squares, its 12 ms right round you),
  the grass, the roads, a host's road (0.5), the round map, the far land and the far forest (0.3) take a least share; the rest
  wait for a frame with time. Behind the loading card, on the title and in undrawn frames (`__noDraw`) as before. The same walk:
  102 of 1200 frames over 16.7 ms; the roads are laid at about half the pace while the frames are full.
- `edits70.py` is each slice of the road job stopping when its time is up (the same). In a new world's first minutes the road job is
  mostly the mountain paths' trail search (`trailSearch`, five readings of the land's height a step), and the searches gave the frame
  back only every 30 steps up a mountain and every 32 between towns (`way23Gen`), about 1 ms a slice and up to 4.6: the road job,
  which looks at the clock between slices, ran past the time edits69 gave it, by 0.6 to 0.8 ms in half the frames and 1.3 to 1.8 ms in
  a tenth. While the road job steps a search (`JOB.stop`, set round each search in `processRoads`), a search pauses at the first
  fourth step past its time as well; for an army's way, an envoy's road or a friend's page laying a host's road as before. The same
  ways are found: only where the searches pause changes. Now 0.1 ms past in half the frames, 0.2 in a tenth.
- `edits71.py` is far plants drawn with few triangles (the same). The woods draw every plant and stone by kind at four levels of
  detail by how far off it stands (`forestSync`: within 26, 62 and 170 m, scaled by its size), each level a lighter model of the
  pack's plant (`FLORA`), but a kind made in code with one model was drawn whole at every distance: a cactus is 5216 triangles,
  and the cacti 127 to 232 m off at the start of seed 4242 were 302,528 triangles in the picture and as many in the shadow
  picture, 39% of the frame's (the graphics card's work, which the drawing-size steps do not shorten). A cactus has four levels
  now (`GLOD.cactus`, taken by `forestSync` as `FLORA`'s): the whole model, then 988, 256 and 96 triangles (its columns lathed
  with fewer steps up and round, the flowers small, then none), each its size and colours; only the first two cast a shadow.
  The trees and plants in view there: 534K triangles in the picture before, 244K now. `realmstead.GLOD` is there for the tests.
- `edits72.py` is a road search making new land a region at a time (the same). A road search steers round the mouths of caves and
  the feet of arches, so the first time it looks at land not looked at before, that land's caves and arches are made: its 192 m
  region and the eight round it (`ensureReg`), up to nine in one step of the search; and a cave was marked on the map cell by cell
  over its whole box (up to 288 by 216 m, 16,000 two-metre cells, each tested five ways against its 8 m squares). In a new world's
  first minutes a step of a road search took 11 to 31 ms where it made land (seed 4242: three regions in one step). Now, before
  the road job's search asks about a place whose regions are not all made (`avoid.reg`: where its avoid would make them), it makes
  them one a step, giving the frame back after each (`regLack`, `regOne`, in `ensureReg`'s order): for each cell it is about to
  look at, and each point a straightened stretch is tried at (`lineCost` stops there, and the stretch is tried again once they are
  made). The very regions it made before, in the same order; other searches (a world's first roads, armies, envoys) as before. A
  cave is marked from its own 8 m squares (`f.GB`: each square marks the 6 by 4 and 4 by 6 cells round it, the cells its own test
  `f.has` passes), in a map from a cell to its caves and arches kept in 64 by 64 cell tiles of plain arrays (`CellMap`, as
  `featCols`, answering as a Map does): a Map of half a million cells took 5 ms to take a big cave's cells, and tens of ms each
  time it grew past a power of two. The cells holding one cave alone share its list; no list is changed in place. The slowest
  step making land there is 3 ms now.
- `edits73.py` is a road laid a slice at a time all the way (the same). Once a road's way was found it was laid in slices
  (edits49), but two were still long in a new world's first minutes (seed 4242): the first found where the road crosses
  water three times over the whole road (joining the bridges near it, straightening its line over the water, then for its
  own spans: each a reading of the land's height every metre, 2,000 to 4,000 readings, 8 to 19 ms), and its ground was
  levelled in one (7 to 14 ms). Now the water is found a slice at a time (`bridgeSpansGen`: every 300 readings the frame is
  given back) and once for a line that does not move (`bridgeJoinGen` hands the spans of the line it leaves to
  `bridgeStraightenGen`, which hands its own to the road), and the ground is levelled a slice at a time (`flattenRoadGen`:
  its heights 128 points a slice, the bridges by it, its eased heights and its heights over bridges each a slice, then 64
  segments a slice; each piece of 64 works in its own arrays and gives the same answers in its turn). The same roads,
  ground and bridges (17 roads and 12 bridges laid at once in both builds: the same to the centimetre); `bridgeSpans`,
  `bridgeJoin`, `bridgeStraighten` and `flattenRoad` still do all at once, for the rest. Of the slices of laying over 4 ms
  that are left, most are memory being cleared (2 to 4.5 ms whatever the slice was doing, about 30 MB of young objects).
- `edits74.py` is less garbage (the same). Whatever the game throws away the browser clears while a frame waits: in a new
  world's first minutes it threw away about 3.9 MB a frame standing still (seed 4242), so memory was cleared every eight
  frames or so (1 to 4 ms each here) and fully every few seconds (12 to 25 ms). Over half was the land's noise: a call that
  hands back a number not kept as a whole number boxes it, and the hash was called four times a square from `vnoise`,
  `vnoise` once an octave from `fbm` and `ridged26`, each boxing its answer and the numbers handed to it. Now `vnoise` works
  out its corners' hashes itself and `fbm` and `ridged26` each octave's noise (written out by `_corners` in the edits): the
  same operations in the same order, the same land to the last bit. A mountain path's search keeps its open list as costs
  and keys side by side (`hF`, `hK`), no small array made a step, and the forest's layout makes each kind's key at each level
  once (`flk`). The same land, roads, mountain paths and forest; 2.6 MB a frame thrown away there now.
- `edits75.py` is the land's height without garbage (the same). The land's height (`rawH26`) still threw away about 1 MB a
  frame there: its fourteen calls of `fbm` a point each boxed the two numbers handed over and the one handed back (`fbm` is
  too big for the optimizer to fold in), and with so many calls the optimizer ran out of room to fold in its 18 `smooth`
  and 5 `lerp` calls, which boxed theirs; `Math.hypot` makes an array of its arguments every call. Now `rawH26`, `rawCont`,
  `tempAt` and `moistAt` hand `fbm` and `ridged26` their point and take the answer through a Float64Array (`FBA`, read by
  `fbmA` and `ridged26A`, the same bodies), `smooth`, `lerp` and the buttes' `hash2` are written out in place with local
  temporaries (by the edits' `_rewrite`), and `Math.hypot` of two numbers is `hyp2`, V8's own arithmetic with no array
  (the same to the last bit in Chrome: 3 million pairs and the edge cases compared). The same land to the last bit; 1.6 MB
  a frame thrown away there now.
- `edits76.py` is people's shadows drawn only where they can fall in view, each body in one draw (the same). The artist's
  people (the twelve nearest within 32 m, the player, friends) were drawn into the shadow picture every frame whatever the
  camera saw, each part of a body (skin, clothes, hair, boots, a soldier's hair under his helm) a draw of its own: in a town
  on seed 4242 64 draws and 254K of the shadow picture's 463K triangles. Now, just before the shadow picture is drawn for the
  camera (`renderer.shadowMap.render`, wrapped: `SHP`, `shpBefore`, `shpAfter`), a person whose shadow cannot fall in the
  camera's view is hidden for it (`shpSees`: the body's sphere and 1.2 m more, swept along the sun's rays down to 30 m under
  the camera, tried against the view's six planes), and each of the others is drawn as runs of its shown parts, a run one
  draw (`shpGeo`: per body and set of shown parts, a geometry over the body's own arrays, its parts joined where they lie
  together and face the same way; a hidden part, as a soldier's hair is, left out); then all is put back for the picture.
  The picture is the same to the pixel. In a town, turning round at three times of day: 55 to 60% of the people left out of
  the shadow picture, 4 to 20 draws in place of 59 to 64.
- `edits77.py` is the artist's people drawn with fewer triangles where the eye cannot tell (the same). A body is 18,800 to
  31,600 triangles, drawn whole at every distance: in the nearest town of seed 4242 the people were 141,000 of the picture's
  712,000 triangles. Each body has two simpler levels now (`parts/peoplelod.js`, `window.PEOPLE_LOD`, made from the pack in
  `orig.html` by `art-tools/peoplelod.mjs` with meshoptimizer: the body's own corners, skin and pictures, each of its parts
  simplified on its own with its edges held), within 0.7 cm and 3 cm of the body as made, about a quarter and an eighth of its
  triangles (the ranger's coat a fifth), each a geometry over the body's own buffers with its own index list (`pplLodMake`:
  `B.lod`, `B.lodE`, the errors in metres). Before each picture a model is drawn at the simplest level whose error comes to at
  most a pixel at its distance (`pplLodTick`, `PLOD.px`: from the drawing's height, the camera's field and zoom, so a smaller
  drawing size takes the simpler levels nearer; a simpler level only under 0.85 of that, so one at the edge does not switch to
  and fro), and into the shadow picture at the simplest whose error is under three quarters of a texel of it (`pplLodShadow`,
  `PLOD.shK`). In that town the people are a quarter of the triangles they were; the picture differs from the whole bodies'
  by a few dozen pixels.
- `edits78.py` is the birds drawn in two draws however many fly (the same). Each bird was three meshes in the scene (its body
  and a mesh for each wing, under a group), so the two flocks that circle overhead most of the day, three to six birds each,
  were up to 36 draws a frame, a few pixels each. Every bird's body is one instance of one mesh now and every wing one of
  another (`BIRDS`, `birdsDraw`, at the end of `updateBirds`, made bigger if more fly than it holds): a bird is still placed
  and turned as a group of its body and two wings (`b.g`, `b.wl`, `b.wr`, plain objects out of the scene), and its three
  matrices are written into the two meshes each frame; drawn only while a bird flies. The same picture.
- `edits79.py` is each of the artist's people drawn in one draw (the same). A body is four to six parts (coat, skin, eyes,
  face, hair, a soldier's tabard), each with its own picture and colour, so each part was a draw of its own: in the nearest
  town of seed 4242 the twelve nearest people were 48 of the picture's 263 draws. Every picture the people wear is one layer
  of one texture array now (`PPLA`, made behind the loading card by `pplArrBuild`, each at 512 square), each corner of a body
  knows its part (`ppart`, on the body and its levels), and while the scene is drawn for the camera each person shown is drawn
  with one material of its own (`pplArrMat`: the clay look, each part's picture and colour looked up by the part) over a
  geometry of the runs of its shown parts (`pplRunGeo`): one draw, two for a soldier whose hair is hidden under the helm. The
  swap is for the picture alone (`pplPicSwap` round `renderer.render`, undone as the shadow picture begins: three.js lists
  what the picture draws before it draws the shadow picture), so the game's own materials, the fading before the lens, the
  levels of detail and the shadow picture go on as before. Without texture arrays (WebGL 1), or with a picture not in when
  the loading card goes, the people are drawn as before. In that town 28 people in 44 draws where they were 134; the picture
  differs by under half a percent of the people's pixels (the smaller pictures are drawn up to 512).
- `edits80.py` is the people's gear drawn in a draw for each shape (the same). What the artist's people carry (a soldier's
  spear, shield and helm, a worker's tool, the ruler's crown, a friend's tools) hangs from their hands, spine and head, a
  mesh and a material for each piece: in the nearest town of seed 4242 18 draws in the picture and 19 in the shadow picture.
  Now, while the scene is drawn for the camera (`scene.onBeforeRender`, after three.js has worked out the matrices and before
  it lists what to draw), each shown piece is written as an instance of one drawing for its shape (`GEAR`, `gearBefore`: an
  InstancedMesh for each geometry, kind, and casting and taking of shadows; a plain-coloured piece, each a material of its own
  colour, takes one white material and its colour as the instance's, `gearKind`) and hidden for that picture; after it
  (`gearAfter`, in `renderer.render`'s wrapper) the pieces show again. A shape is drawn in the picture while a piece of it is in
  view, and in the shadow picture whenever a piece of it casts a shadow. A piece with things hung from it, drawn in front of
  others, or mirrored keeps a draw of its own. Every instanced drawing in the game's clay (`vcMat`) carries colours for its
  instances (the gear's white): three.js r128 changes a material's shader when an instanced drawing follows a plain one, but
  not when one without instance colours follows one with them, so a shape of gear drawn after the far glimpses read colours
  it had not got and the whole frame failed, drawn black (in the other order the glimpses lost their colours). If a frame's
  gathering of the gear throws, the gear goes back to a draw a piece (`GEAR.on` false). In that town the gear is 5 draws in
  the picture and 5 to 8 in the shadow picture, where it was 18 and 19.
- `edits81.py` is less garbage in a settled town (the same). Standing in the nearest town of seed 4242 the game threw away about
  750 KB a frame, so memory was cleared every few frames. A person's push out of the buildings (`pushOut`, for everyone who
  moves, every frame) looked at every building in the world for the near ones, reading each one's place from the building
  and the mover's own from the mover: both are objects of many shapes, so each number read was boxed, 7.3 KB a person a
  frame. The buildings' places and reach are kept side by side in arrays now (`SPOS`, `structPos`: made again each tick of
  the game's clock and whenever a building is added or removed, `structVer`), and the mover's place is read once, and again
  only after a building near enough to push them: about 600 bytes a person. The round map went over every road point of
  the world, an array a point: a road whose box lies wholly off the map is passed over (`roadBox`, looked at again every
  2 s and whenever its points change), the rest placed without an array a point, and what is passed over leaves the
  canvas as its drawing would have. People are pushed apart (`sepPass`) in squares kept from frame to frame in plain arrays
  (`SEP`), the same people met in the same order; `mobs` is copied to drop the dead only when someone has died; and each
  pair of realms' key (`relKey`) is made once. The same pushes and the same map; about 500 KB a frame thrown away there now.
- `edits82.py` is the forest laid out again only when it must (the same). Every plant and stone of the land in view is laid out
  afresh into a drawing per kind and level of detail whenever the land in view changes (`forestSync`: about 1 ms and about
  1 MB sent to the graphics card each time); walking with the camera turning slowly in a new world on seed 4242 it was laid out
  in a quarter of all frames, mostly every second frame: each time a square of land crossed the edge of the view, and each time
  a square near by had its own trees made. Now what is laid out is the land in a wider view (`forestView`: `FOREST.mh` more to
  each side, about 9 degrees, `FOREST.mu` upward, about 3, where far land crossed the top of the view as the camera rose and
  fell; `md` downward, none), each square keeping what it was laid out as (`c.fl`: 2 its far trees, 1 its own, 0 none), and
  it is laid out again for the view only when a square in the camera's own view (`c.fv`, the same rule as before) is not laid
  out as it is now; a square's own trees made mark the forest to be laid out only if they were laid out already
  (`buildObjMeshes`), else they come with the next layout, at once if the square is in view. The rest as before (plants
  changed, the far forest's reach and new squares, the camera's walk, winter, never two frames running). The same walk: 66
  layouts in 1200 frames where there were 231, every square in view drawn; the wider view is about a sixth more triangles.
- `edits83.py` is the far land made before play begins, and made again without a long frame (the same). The land past the loaded
  squares out to the horizon is one backdrop of 20,161 points (`FARL`); a new world threw the title's away and made it again in play,
  6 ms a frame for the opening's first eight frames or so (the horizon bare meanwhile), and the job's last frame knit its rings into a
  surface and worked out its light in one go (5 to 16 ms); walking on, it is made again every 220 m, each time with that long frame.
  Now it is made behind the loading card (`farLandNow`, in `startGame`), and in play the rings are knit by one index list made once
  for every far land (`FARL.IDX`) and its light is worked out a slice at a time (each face's cross product added to its corners in
  the faces' order, each sum kept in 32 bits, then each corner's made one long, as three.js's `computeVertexNormals` does: the same
  light to the bit), the normalising and the swap a step each. Each step of the far land now within its slice (1.7 ms here).
- `edits84.py` is a square's trees and stones made without a long frame (the same). Each 48 m square of land has its trees, bushes
  and stones made the first time anything needs them (`genObjs`): the far forest for its far trees, the realms looking for places
  to build (`objWantStep`), the ground as the land round you is made (`streamChunks`), and villagers looking for where to stand at
  work (`workSpot`, which made unmade squares on the spot as play began). Each was made in one go, a median of 1.3 to 2.1 ms and up
  to 14 (seed 4242: about one a frame in a new world's first 15 s and while walking), most of it working out for the first time
  the land's heights it reads (the 27 by 27 corners of its 2 m cells and the ring round them, 85% not yet worked out). Now in play
  a square's caves' regions and heights are worked out first, a region a step and a row of heights at a time within the frame's
  time for that work, and its trees and stones made once all are at hand and the frame has time left (`objReady`, its place kept
  in `HW`; null until then; behind the loading card at once); a villager looks for its work spot on land already made
  (`pushOut(e,2)`, `objsNearKnown`), asks for the rest to be made (`OBJWANT`) and looks again 2.5 s later. The same trees and
  stones; made in a median of 0.5 to 0.8 ms there.
- `edits85.py` is the first moments of play without a freeze (the same). The game's first steps were taken in the first frames of
  play, after the loading card had gone: in a new world on seed 4242 the first step took about 40 ms (each soldier's first round,
  the herds round you made), the next four 13 to 19 ms (each villager's first way to work), and for the next 30 frames the thick
  grass round you was grown 5 ms a frame. Now the first five steps (`update`, each as a frame takes it) and the whole of the grass
  (`MDW.all`: no limit on its time) are done behind the loading card (`playSettle`, `SETTLE.n`, in `startGame` before `prewarm`, so
  what they make is drawn in its two unseen frames first). The first five steps of play now take 1 to 9 ms there.
- `edits86.py` is instanced drawings sent for the copies they draw (the same). An instanced drawing keeps room for more copies than it
  draws, and each frame its copies were sent to the graphics card whole, room and all (three.js sends a buffer whole unless told a
  part): the realm flags (room for 3,000, 9 to 22 drawn on seed 4242: 222 KB a frame), the far glimpses of people (five drawings with
  room for 1,200 each, 332 KB a frame in a town), the patches under people, the birds, the gear, the lamp pools; the undergrowth
  whole each time the squares in view change. Each now sends from its first copy to the last it draws (`imSend`, three.js's
  `updateRange`), and nothing when it draws none (a range of no length would send the whole buffer). 242 KB a frame at the start
  became 1 KB, 691 KB in a town 8 KB; the picture is the same.
- `edits87.py` is a frame's background work ending with room to spare (the same). The jobs that make the world as one plays take
  what is left of a frame up to its aim (`JOB.tgt`, edits69), and the aim was 14 ms of the 16.7 a 60 Hz screen gives a frame: in a
  new world's first minutes the frames sat at 14 ms, and whatever varied (the people's rounds, memory being cleared, the drawing)
  carried 6 to 9% of them past 16.7 (seed 4242, walking, the drawing put at 5 ms). The aim is 12 ms now: about 3% past, the road
  job keeping about half to two thirds of its time; the ground round you and the jobs' least shares as before.
- `edits88.py` is a first visit starting at a drawing size the machine's picture fits (the owner, 20 December, the same; friends
  join by link, each of them on a first visit). The drawing-size steps (`QUAL`) began a first visit at full size, left a
  world's first 12 s alone and then stepped a step or two every six seconds: on a laptop whose graphics take 60 ms over a
  full-size picture, the first half minute came at about 15 frames a second. With no level remembered (`realmstead.qual`),
  the opening's picture is timed behind the loading card (`parts/qual88.js`: `qualStart`, at the end of `prewarm`, once its
  stand-ins are gone): drawn at full size three times as the last frame drew it (`RFA`), the shadow picture with each, each
  waited for by reading back a pixel (`qualSync`: `gl.finish` waits for nothing in Chrome), the last two taken; over 13 ms
  (`QUAL.benchT`), the sharpest step whose picture takes at most 13 ms is looked for by halves (`qualBench`: four sizes
  timed at most), and play begins there. A picture over 150 ms is taken at its first drawing (`benchSlow`), and past 1.5 s
  of timing (`benchMax`) the search stops at the smallest size still in question (software graphics: a 480 by 270 picture
  366 ms at full size, 100 at the smallest). The steps go on from there as before, and a level held 30 s is remembered, so
  the next visit starts there untimed. `QUAL.bench` keeps what was timed; the frame reports carry it (`bl`, the level
  picked, -1 for none; `bt`, the full-size picture's ms) and the quickest frames (`min`, `p10`: about the screen's own
  rate), as report `b:88`. `tests/init.js` turns the timing off (`__noBench`): the tests were written for full size.
- `edits89.py` is a mountain path laid a slice at a time (the owner, 20 December, the same). In a new world's first minutes the
  realms lay a winding path up each of the great peaks (16 on seed 4242), and once a path's way was found it was laid in that
  frame, all at once: its trail, its shelves and its summit, 6 to 10 ms on top of the road job's own 4 (the frame of the first
  300 with the longest game work, 35 ms, was one). Now it is laid as the other roads are, a slice at a time in what is left of
  the road job's time (`mtnLay`, `mtnLayStep`: one slice at the least), nothing else of the road job running until it is down;
  done, the road from its foot is queued and the four highest peaks get their nests, as before. A path is in the roads with its
  peak from its first slice (`addRoadGen`'s `pk`), so a friend's game is sent it as a mountain path whenever it is sent. Its
  shelves are cut 16 segments a slice (`flattenRoadGen`: 64 took 1 to 4 ms; the same answers in any piece size). Whatever reads
  the paths whole finishes the one being laid first: a save (`serialize`, with the road from its foot), a town growing
  (`growCity`, before `mtnBefore` notes the shelves its ground reaches) or founded (`foundTown`), a page handing the world over
  (`becomeGuest`). The same paths, road map and trails as laid at once; on seed 4242 the road job's frames while a path is laid
  4.4 to 5.7 ms where they were 8.3 to 11.4.
- `edits90.py` is a road in the roads only with its line final (found with edits89). A friend's game is sent each road the host
  lays as it appears in the roads ('rd', looked for once a second), once; since edits73 a road's line was joined to the bridges
  near it and straightened over the water over several slices after it was in the roads, so a road sent in between went to the
  friend as its line was before (seed 4242: 6 of a new world's first 36 roads moved so, one across frames). Now `addRoadGen`
  makes the line final first (`bridgeJoinGen`, `bridgeStraightenGen`, as before), then puts the road in the roads and lays its
  trail and ground (`markTrailGen` takes the spans found, `pre`). The same roads; a save meanwhile holds only the road's job,
  searched for and laid again after a load.
- `edits91.py` is the realm walls built again a small step at a time (the owner, 20 December, the same). Whenever a realm's claim
  changes every realm's walls are worked out again on the side and swapped in whole (edits8), a few ms a frame, but a claim
  circle's whole ring (its stretches tested on the claim's edge, its ground read, its stairs fitted, its walk evened over ten
  rounds) and the making of every mesh (about 6,000 parts on seed 4242) were each one step between the job's pauses, so a slice
  ran on past its time (6.8 ms in a slice of 3, walking from the start), and the frame the new walls first showed sorted every
  part into its 64 m squares for the culling (`wallPrep`, 1.4 ms). Now the job pauses every 32 stretches as it finds the claim's
  edge and every 16 as it builds a ring, at each round of evening the walk, each stair and each gate, through the taking down
  of stairs that cannot be climbed, every 256 parts as it makes a mesh and 512 as it colours one, sorts each mesh for the
  culling itself (`wallPrepGen`, 512 parts a step), and the new walls go into the scene only when they are whole (`wallRun`,
  as the old come out). The same walls; built at once as before (`rebuildWalls`).
- `edits92.py` is the first animal near you without a long frame (the owner, 20 December, the same). An animal within 62 m is drawn as
  the artist's model (`beastTake`), and the first of each kind made its shape, its motions and each coat's colours in the frame it came
  near (1.5 to 2.7 ms a kind on seed 4242, 8 ms the first of all); a herd coming near was lent its models all in one frame; and the
  white of a blow on a figure (`rigFlashMat`) was drawn with a shader made the first time anything was struck, in a frame of the first
  fight (the one shader a first fight made). Now every kind in every coat (`BCOAT`, and the horses' `COATS`) is made behind the loading
  card (`beastWarmAll`, with one model made and moved once, unseen), or, when the art comes after it (it is 3 MB, fetched apart from
  the rest), a step a frame in what the frame has left (`BWARM`, `beastWarm`: a kind's shape, its motions, a coat's colours each a step,
  another only while the last one's time still fits; up to 1.7 ms a step); an animal that comes near before its kind is made waits as
  it is drawn now, its kind made first (`beastWant`); at most one animal is lent its model a frame (`BEASTS.took`); and the flash's
  shader is made behind the loading card with the rest (a skinned stand-in in `warmKinds`). `beastPick` says which beast, coat and
  colours an animal wears.
- `edits93.py` is an animal's figure made once for its kind, coat and variety (the owner, 20 December, the same). Each animal that
  appears (about one every 1.6 s walking on seed 4242) built its whole figure afresh (`makeAnimal`, `SkinB.build`: every point of
  every part placed, turned and coloured, 0.3 to 1.1 ms), and none was ever let go: each figure drawn stayed on the graphics card for
  the rest of the visit (a hundred animals appearing and dying left a hundred more). An animal's figure is never repainted or changed
  once made (only people's are, `rigColor`), so its shape is kept by its kind, coat and variety (`SKINGEO`, `SkinB.build(mat,key)`)
  and taken again for the next of the same, its slots too; its bones, skeleton and mesh are its own as before. Made again in 0.1 ms
  (was 0.3); a hundred animals leave four figures.
- `edits94.py` is soldiers who appear as someone comes near, made a few a frame (the owner, 20 December, the same). An army marching
  within 170 m of a player is made in sight (`armyMaterialize`: up to 30 soldiers), a city's garrison as one comes within its reach
  and 130 m (`garrisonTick`: up to 22 at a walled city), a fire's guards within 110 m (up to 8), each a whole jointed figure
  (`makeRig`, about 0.7 ms): all were made in the one frame the army or the city came near (seed 4242: an army of 30, 18 to 26 ms;
  a walled city's garrison 12 to 16 ms). Now each is made while the frame has time for it (`APPEAR`, `appearOk`: what is left of
  the frame up to 2 ms, at least one a frame, another only while the last one's time still fits), the rest in the frames after
  (`appearStep`, each frame on the host: an army's column goes on, the garrisons are looked at again) rather than at the next army
  tick (every 0.5 s) or garrison tick (every 1.5 s). An army's column is laid out once as it comes into sight (`a._ap`: where it
  stood and faced) and its places kept until it is whole, so each soldier stands where it would have made at once. Behind the
  loading card all at once as before (`APPEAR.all`, in `playSettle`). An army of 30 is whole in about 14 frames, none over 3 ms.
- `edits95.py` is the host's people new on a friend's page made a few a frame (the owner, 20 December, the same). A friend's page is
  sent the host's people and animals four times a second (`applyMobs`), and each one new to it was made in the message's handler,
  between two frames (`makePuppet`: a soldier a whole jointed figure, about 0.7 ms): an army of 30 or a city's garrison coming
  within reach was made in one go (30 soldiers, 29 ms). Now one new to the page waits with the newest the host has sent of it
  (`MP.pupQ`: by id, first come first made), and each frame makes them while it has time (`pupMake`, edits94's `appearOk`: up to
  2 ms, at least one a frame), each taken up then as the message would have taken it (`pupEntry`, the handler's own steps); one
  gone before it is made is taken off the queue, and the queue is emptied wherever the page's copies are (becoming the host,
  loading or leaving a shared world).
- `edits96.py` is a town's folk made a few a frame as you come near (the owner, 20 December, the same). A town's folk come out as
  you come within its reach and 95 m (`cityTick`, every 1.5 s, on every page: a friend's page makes its own), and all of them were
  made in that one frame (`spawnFolk`: up to 52 in a capital and four guards, each a whole jointed figure, `makeCitizen`, about
  0.7 ms; seed 4242's Merryburg, 56 in 58 ms). Now they are made while the frame has time (edits94's `appearOk`), the rest in the
  frames after (`folkStep`, on every page), in the order made at once (each one's trade and home, then the guards at their
  posts), from what the town was as they began (`c.folkQ`: its homes, trades, night or day, how many). Out of the town's reach
  they wait, and a town left, or its folk sent home, before all are made makes no more; a town that grows meanwhile begins them
  again, as it does its folk. Off play (behind the loading card, on the title) all at once as before. Merryburg's 56 now come
  over about 20 frames, the median frame making them 1.8 ms.
- `edits97.py` is people of one body and gear sharing one shape (the owner, 20 December, the same). Each person drawn as the old
  jointed figure (`makeRig`: every townsperson, soldier and villager past the twelve nearest) built its whole shape afresh
  (`SkinB.build`: every point of every part placed, turned and coloured, 0.4 to 0.6 ms and now and then several, about half a
  megabyte of arrays a person) and kept it on the graphics card. A person's shape is set by their parts alone (each one's bone,
  shape, slot and place: `pplClay` sets the build, hair and beard by the body), their colours apart: the points, normals, bones
  and triangles are kept by those parts now (`PGEO`, `pgeoDesc`: compared to the bit) and taken again by the next figure of the
  same (`SkinB.buildP`), each figure's colours its own, filled as the build fills them (`rigColor` repaints only them). A part
  weighted along its length is built afresh as before; at most 96 shapes are kept, the least lately taken let go first (the
  figures wearing one keep it). On seed 4242, 75 people made near the start wear 29 shapes, and a figure made again takes
  0.1 ms (0.4 afresh).
- `edits98.py` is carved land made without a long step (the owner, 20 December, the same). A square of land that caves or arches
  cut into is some 30,000 triangles (seed 2024, version 25), and once its cells were laid one step of the ground job copied its
  points into the drawing's array, made its other arrays and worked out its light in one go (three.js's `computeVertexNormals`):
  2.6 to 7 ms in one step that cannot be split, where the ground job is given 1.5 to 5 ms of a frame. Now the points are copied
  32,768 a step (`f32Gen`), the arrays made in a step of their own and the light worked out a slice at a time (`vnormGen`: each
  corner its face's cross product kept in 32 bits, 12,288 corners a step, then each made one long), as three.js works it out
  for loose triangles, to the bit. The slowest steps left there are 2 to 4.5 ms, at a different step each run (memory being
  cleared).
- `edits99.py` is people out of the camera's view not drawn or posed (the owner, 20 December, the same). Every person within
  34 m of the camera was drawn as their jointed figure, posed each frame (`animRig`) and walked bone by bone by three.js (some
  40 bones a figure: its matrices, the picture's list and the shadow picture's), whether the camera looked at them or away;
  and under each of the twelve nearest, who wear the artist's models, their own figure stood on unseen (only its body hidden,
  `pplLend`), posed and walked all the same. Now in the frame's loop over the people, after the models are picked and before
  anyone is posed, a figure whose body and shadow cannot reach the view (`vculOut`: a ball of 2.6 m about a point a metre over
  its feet, swept down the sun's rays to 30 m under its feet when it casts a shadow, tried against the view's six planes), or
  whose person wears a model, is hidden for the frame (`VCUL`, `rig.vc` 1 or 2): not posed (its stride and nod eased on, as
  edits51 does), not walked, not drawn. farFolk shows it afresh each frame of play, so the far glimpses, the soft patches
  under people and the models' pick are as before; off play nothing is hidden so. A tool given to someone wearing a model goes
  into the model's hand (it hung from the hidden figure's), and one taken away is taken from whichever hand holds it (from a
  model's it stayed on, and went with the model to the next person to wear it). In a town on seed 4242 with a crowd round
  about, 25 to 31 figures hidden a frame, 13 to 19 of them out of the view's reach; the picture the same to the pixel. Turning
  there (software graphics, the view cull on and off by turns): the drawing's median frame 5.0 ms to 4.6 (its mean 5.45 to 4.82)
  and the people's part of the frame 1.4 to 1.1 ms; without the crowd 16 hidden, the people 1.3 to 1.0 ms, the drawing the same.
- `edits100.py` is silver and gold veins that give silver and gold (the owner, 23 December: "they should never feel stumped, like
  they need an item they can't receive or find anywhere in the world"). The caves' walls show their ore, silver and gold among the
  iron and coal, but striking a silver or gold vein broke it and gave nothing (`gather` knew iron and coal and not them). Now each
  gives its metal, one a blow with a pickaxe as iron does (a silver vein 6, a gold vein 8), a stone with each blow, twice with the
  iron pickaxe.
- `edits101.py` is a friend told of their kill of a villager at work. In a shared world the host tells a friend of each kill of
  theirs ({t:'kill'}), and the message carried the dead one's job: a villager's is the workplace they work at, a building with
  its workers and its mesh, and a message goes as text, so the host's page threw in the middle of the friend's blow and the
  friend heard nothing. The job goes as its name, and only if it is one.
- `edits102.py` is steel and clay at every trading post (the owner, 23 December, the same). Steel, which every fire from the Grand
  Beacon up asks for, and clay, which a kiln is built of and fires, were sold nowhere (only a riverside forge made steel, only red
  clay flats gave clay). Both are sold now, after the rest of `GOODS` (a town's price for a good is hashed from its place in the
  list, so every good sold before keeps its price): steel about 7 to 20 coins, clay 1 or 2.
- `edits103.py` is a saw bench at your own lumber camp (the owner, 23 December: "somebody can make planks without using a
  windmill. You should be able to make planks if you build a lumber yard"). The Town Square asks for 15 planks, and planks came
  only from a sawmill: on a river (most first fires have none), after Carpentry (a school's scholars, who are villagers, who came
  only from houses, which need the Town Square). The camp's saw table is a station (`saw`, plate 'Saw bench'): at a camp of
  your own or your realm's you saw planks by hand, 2 wood a plank, one or up to ten (`sawPlanks`), each counted as got;
  another realm's saw is theirs (`sawCamp`). Its two lines take the keys left free once a fire, a horse, a fuel store or a
  barracks in reach has taken its own (`sawActs`: E and G where nothing else is), and its table is solid. Nothing saved or sent.
- `edits104.py` is a lumber camp that may stand where trees are within a walk (the owner, 23 December: "I want those workers
  to be able to walk a good distance to the forest nearby or trees nearby within their area to try and get wood. It doesn't
  have to be within the immediate surroundings of the village"). A camp asked for six trees within 24 m, counted on land it
  made on the spot (`objsNear`): round most first fires there are not six so close, so no camp could stand on one's own land.
  Now six trees within 80 m will do (`woodsNear(x,z,r,want)`: the living trees of land already made, counted up to `want`;
  it makes no land, and the whole 80 m takes about 0.01 ms, so nothing is kept), and the refusal reads 'Needs trees nearby'.
  The realms' own camps are placed as before (`aiSite`).
- `edits105.py` is a sawmill and a forge away from a river, at half speed (the owner, 23 December, the same). Both needed
  flowing river water beside them, and most first fires have none: no worker of such a realm ever made planks or steel. Now
  both stand anywhere on your land (`dry` in `WORK`): away from a river with no wheel (a trestle with a log and a two-man saw
  beside the sawmill, a bellows by the forge's hearth) and at half speed (`runWork`: a sawmill a plank for 2 wood a worker, a
  forge half a steel for an iron and a coal); beside one the wheel turns them at the river's pace as before. The water mill
  still needs its river, and the realms' own mills stand by rivers as before (`aiSite`). A building's current is known as it
  is built (`buildFor` hands it to `addStruct`, which makes the mesh at once; it was set just after); it was saved and sent
  already. A river's pace is 1 to 4, so every mill built before keeps its wheel and its speed.
- `edits106.py` is the path pointing at where a good you are short of comes from (the owner, 23 December: "I just want to
  make sure that there's a constant tycoon progression ... they should never feel stumped"). While planks were short the
  Town Square pointed at a town's notice board, where no plank is to be had; the City Center pointed at your fire whatever it
  lacked, and nothing pointed past it. Now 'A realm of your own' asks for a lumber camp first (its saw bench), and a fire's
  goal points at your own source of the first good its cost still lacks (`shortAt`, `SHORT_AT`: the camp's saw bench or a
  sawmill for planks, a kiln for bricks, a forge for steel, iron ore near you or a mine with iron, the rocks near you or a
  mine for stone, a cave mine for silver and gold; ore and rocks only on land already made, `nearKnown`, for it is asked every
  0.4 s), else at the nearest trading post (`postAt`: the town's market spot, its gate from outside the town), and with
  everything held at your fire. A Grand Beacon goal ends 'Strength', pointing so for its steel.
- `edits107.py` is settlers who come to a Hearth (the owner, 23 December: "Somebody can go from one thing to the next, to the
  next ... they should never feel stumped"). Villagers came only from houses, houses only from the Town Square, and the
  Town Square's planks only from villagers at work: a realm of your own at the Hearth had no one to work its camp, and none
  came. Now while your realm is fed (not `C.hungry`), each fire of yours from the Hearth up makes room for two newcomers and
  each of your houses for its beds (two, three at good health), counting the villagers of your realm who are neither hired
  nor travelling (`newcomerRoom`); while there is room one comes to your highest fire every 0.15 of a day (`NEWC`,
  `newcomerCome`: set down by the fire, `fireSpot`), and so lost workers are replaced; the first time, 'Settlers come to your
  fire.' A friend's page asks the host (`{op:'newcomer',fac,h}`), which counts again and sends one at most every 0.12 of a
  day for each realm (`F.ncT`). The Hearth's line reads 'Settlers come · raise levies here'. The realms' own growth is as
  before (`aiEconomy`).
- `edits108.py` is woodcutters who walk out to the trees and fell them (the owner, 23 December: "I want those workers to be
  able to walk a good distance to the forest nearby or trees nearby within their area to try and get wood. It doesn't have
  to be within the immediate surroundings of the village"). A camp's workers stood at its log pile swinging at nothing, and
  no tree round a camp ever fell. Now, while someone is within 200 m of the camp, each woodcutter rests a few seconds there,
  then takes the nearest standing tree within 80 m that no other has (`woodLook`: one look a frame for all the world's
  woodcutters, `WOOD.look`; the trees of land in view, `c.group`, or on a host of land already made when only a friend is
  near; never land made for it), with a straight way to it from the camp over dry, walkable ground and through no wall
  (`woodWay`) and a place to stand at it within an axe's reach, clear of everything else (`woodStand`). They walk out to it
  at work (the camp's output is as before: `runWork` counts those at work), work it two and a half to three minutes
  (`m.cut`, `m.cutT`: a swing and a chop heard every second or so) and fell it (`woodFell`: at most one a second in all the
  world, so the forest is laid out again for them at most once a second; gone from the land and its drawing, growing back in
  its time as one you fell does, a friend's page told as of one you fell), then walk back and rest. A tree given up (down,
  taken, no one near, or the way stuck, when that tree is left alone a quarter of a day, `WOOD.bad`) sends them back. Away
  from everyone they work at the camp as before. Nothing saved; a new host's woodcutters look afresh.
- `edits110.py` is workers alone outside the walls who can be killed unseen (the owner, 23 December: "An enemy would also be
  able to sneak kill these people if nobody saw them. While they're outside the walls of your city or town working"). A
  villager at work outside every walled circle of its realm (a fire's ring from the Town Square up, `circleTier` 3) and its
  realm's towns (`beyondWalls`), with no soldier, ruler or player of its realm or an ally within 30 m (`workerGuarded`), is
  exposed (`m.exposed`, worked out in its look once a second, `villagerLook`): busy, it sees only what comes within 4 m in
  front of it, and keeps watching a threat it has seen while it is within 12 m (a person 10 m). A blow it never saw coming
  kills it: a soldier's, an arrow's or a beast's (`hurtMob` with `byPlayer` false), or an enemy player's at war
  (`sneakBlow`, in `attackMob` and in a friend's 'hit'). Soldiers of a realm the AI rules, at war with the worker's, and the
  outlaws go after an exposed worker and let it go once it is not; a player's troops never do. Wolves, bears and tigers hunt
  one within their sense (`preyHunt`: looked for twice a second, given up after 7 s as a chase of you is), biting one that has
  seen them at 0.6. A realm loses at most one worker so in five minutes (`F.lossT`, `lossCool`: not saved or sent), and a
  player ruling it is told 'A worker was killed outside your walls.' (`workerFell`; a friend by the host, `noteFac`). No
  reward, and no combat practice for a blow on a townsperson or villager (`civilian`). Measured beside seed 4242's biggest
  city: 0.12 ms of each second of play for the looks, 0.07 for the hunts. `realmstead.NEWC` (a page's pace of asking for
  settlers, edits107) is there for the online troops test. `edits109.py` (a walled realm's woodcutters going out by its
  gate) is set aside and not built.
- `edits111.py` is the realm walls built again with no long step (the owner, 20 December: "It's literally unplayable because
  it's so choppy and so laggy"). Each slice of the walls job stops at the first pause past its time, so a long step between
  two pauses ran a slice on past its time (1.2 and 1.3 ms, on the live build too). The long step was the one into the making
  of the meshes, which did next to nothing: the job (`wallsGen`) is optimized as it runs, and its helpers were made afresh
  with each build, so in the next build the first call to each failed the optimized job's check of its callee ("wrong call
  target" in the engine's trace) and threw the job out of its optimized code, about a millisecond where it fell. The helpers
  are made once now, beside the job (`wallAdd`, `wallEdge`, `wallClimbs0`, `wallClimbs`, `wallMk`, `wallTint`,
  `wallShadeW`: the same bodies), and the steps of 0.2 to 0.4 ms are cut finer: the stairs' steps laid out with a pause every
  16 stairs, a round of evening the wall walk pausing every 128 stretches, the claim's edge found 16 stretches a step, a ring
  built 8, a mesh made 128 parts a step and coloured 256; sorting a mesh for the culling pauses before it makes the sorted
  arrays and every 512 parts within a square too, copying each part's numbers without a small array view of them. The same
  walls, colliders, stairs and gates.
- `edits112.py` is a war won in one life (the owner, 24 December: "I also want somebody to be able to actually win a war by
  defeating the number of troops that the person has ... in one life ... the soldiers respawn ... But they don't respawn
  until the attacker has died"). A blow on a fire's defenders (a guard of its pool, a soldier of a capital's garrison, its
  ruler's guard or the ruler), yours or your troops' (`lastLord`, on a soldier's blow and arrow, while you live), or yours on
  the held fire, opens a fight for that fire (`ASL`, by the fire: who fights it, everyone who has, and what has fallen in
  it). While it is open nothing joins the fire (`aslHeld`): no guard from the garrison, no soldier raised at it, no raising
  of it a tier, and at a capital no growth of the garrison, no new knight of the ruler's guard and no new ruler; soldiers
  home from the field still come. It closes when the last of its fighters dies (`aslDie`; a friend's page tells the host,
  `{op:'died'}`, or the host sees their figure dead), is no longer its enemy (a truce, a grudge run out) or has been away
  three minutes (170 m past the fire's ground, `aslTick`): every guard, soldier, knight and the ruler that fell in it stand
  again, no more, and everyone who fought in it is told; taken, or its realm fallen, nothing comes back. Once the last
  defender is down the fighters are told the fire is theirs to take, and at it the fire offers "Take this <fire> for <your
  realm>" (or "as your own", founding one) to an enemy who rules a realm or has none (`conquestActs`, `takeFire`:
  `captureTower`, a capital's whole realm by `conquer`); a friend takes it through the host (`{op:'take'}`: not held, alive
  and standing at it, for a realm they rule). While its guards stand it names them (`heldWhy`: "Its 1 guard still holds this
  fire."). A friend's page is sent each realm's garrison (`facSync`): it kept the count it loaded with. Nothing saved: a
  fight lapses with a load or a new host.

## What is where (parts/)
- `town23.js` towns: streets, plots, yards, walking points. `roads23.js` where towns stand, roads, routes for carts and armies.
- `river24.js` river towns: where a town may stand astride a river, its channel, quays, bridge and water gates.
- `hill25.js` hillside villages: where a village may stand on a slope, its ground, and the level pads cut for its homes.
- `caves23.js` caves. `theft.js` home chests, witnesses, guards. `beast.js` animals.
- `path.js` goals, level-ups, treasure, combat feel. `meadow.js`, `forest.js`, `water.js`, `art.js`, `post.js` the look.
- `online.js` the connection to a world on the site. `server/` the Worker (`src/index.js`) and the world (`src/world.js`).
  The frames between page and server are listed under Task 1 in the plan (Interfaces).

## Online (host-authoritative)
One player's page is the host: it runs the world (armies, sieges, the economy) and sends state every second; the
others are guests whose units are puppets. When the host leaves, another player takes over. Requests from guests go
through `net.req` → `hostReq`. The world is saved in the Durable Object as `world/meta` plus parts `world/p<N>`
(two alternating sets, `p0…` and `p500…`, so a save cut short never spoils a world).

## Rules to keep
- `GEN` is the world version. Anything that changes how land is generated must only apply from a new version
  (now 26), so saved and shared worlds load exactly as they were. Saves write `v`.
  `tests/play/river.test.mjs` loads a saved version-23 world, `tests/play/hill.test.mjs` a saved version-24 world and
  `tests/play/land.test.mjs` a saved version-25 world (`tests/play/fixtures/`), and each checks nothing moved.
- A world is made only from its seed. Towns save their gate angles (`an`); everything else about them is worked out
  again. Roads are saved to the centimetre (a whole-metre save moved their verges).
- Nothing is placed in a town without passing `fits23`. Streets and walls never move as a town grows; more plots fill.
- The owner's taste: crisp and matte, dark and gold interface, very few words on screen, no hints or instructions,
  no reward for killing civilians. The game's own ideas, not other games': the owner does not want features studied
  from other games (19 Dec). The war is the game's own: soldiers you can see walking up to your realm to attack it.
  What matters most now is that the game looks more realistic and feels more real.

## Testing
Tests need Node 22, Playwright and Chromium. They serve a build and drive real pages (`tests/init.js` gives
`__pump(n,dt)` and sets `__noBench`, so only `startlevel.test.mjs` times the picture at the start; `window.__noDraw=true` skips drawing). Run them one file at a time (`--test-concurrency=1`):
- Single player: serve a build (`python3 -m http.server 8125 -d public`), then
  `URL=http://127.0.0.1:8125/ node --test --test-concurrency=1 tests/play/solo.test.mjs` (and `movement.test.mjs`,
  `teach.test.mjs`, `river.test.mjs`, `hill.test.mjs`, `boot.test.mjs` (from the title into a world; from the air
  at the opening, no dark disc of grass round you; in play no paler band where the thick grass ends; a corn plot's
  crop round you in the plot's own colour through the year; all read from the drawn frame),
  `death.test.mjs` (where you rise again; a death that is no blow names itself; a bot test that finds you
  fallen raises you first; a hungry bot stops to eat), `smoke.test.mjs` (chimney smoke, near and from 400 m), `ground.test.mjs` (the land's light runs on across the
  edges of its pieces: no seam; the jungle's grass no louder than the temperate wood's, read from the drawn frame; the
  berry bushes and the undergrowth's shrubs in their land's colours),
  `stations.test.mjs` (iron tools only at an anvil, the name plates, the ends of an open roof
  closed seen from under it, a town's benches and the bench by a home's door sat on, facing the way one came and out
  from the home), `start.test.mjs` (a village grows round a fire
  lit at the start or 22 m off (the first way round where the ground has room); no realm's town, at the start or founded in play, crowds a fire that has no town yet;
  good starts and saved worlds stay put), `realm.test.mjs` (the realm wall never runs through your
  own town as its fire burns low; an AI realm's new buildings stand clear of its realm wall, and stay through a save and
  load; the bots' save test names what a load took down), `route.test.mjs` (a bot's long walk out of a great city goes by its gate, on foot
  the whole way; a ride to a far town sets the bot down on a road that leads into it; a walk past a great city whose gates are shut on
  the bot goes round it; a short walk the roads would take kilometres round goes across the land, and one along the
  outside of a great city's wall never stalls), `grow.test.mjs` (stairs and bridge decks stay underfoot while a town grows), `gates.test.mjs`
  (sworn to a realm, you walk out of another realm's town by its gate, and it still shuts on you coming in; nothing unseen
  at the foot of a town's towers, and turning in at a gateway close by its tower you are not stopped dead), `squads.test.mjs`
  (your troops' lines and ranks on a beach stay on land, a man left in deep water walks out, and no one steps off a deck
  into the water), `guards.test.mjs` (a fire's guards in a river town keep out of the river, and no one is set down
  over deep water), `spurs.test.mjs` (no cliff on the roads from the mountain paths' feet, and most feet still joined to
  the roads), `hitches.test.mjs` (what held up frames: far land never made at once, carved land (its light as three.js works it out, to the bit) and the round map
  worked out in slices, the map over a great city as quick as over open land, grass made a few rows a frame and made
  again when a road is laid across it half made, a road's ground laid as the old rule laid it in under half the time,
  a road searched for a slice at a time, an army's way searched for a few ms a frame, armies marching on fires away
  from the towns coming by the roads, an army moved meanwhile going on from where it stands), and `smooth.test.mjs`: a sprint through two towns where no
  frame may take long, and the sliced walls and ground must come out as built at once), and `war.test.mjs` (the war card
  once for each war that begins for your realm, none for wars already on at a load; an army's countdown true to its
  march, and a guest's; the horn once as an army comes into sight; a host of 30 in sight walks on at its pace as a band
  of 12 does; its engines at the back of its column, gone with it out of sight; at a walled city its ram set before a
  gate, manned and battering it, its trebuchet within range; a frame whose clock steps back leaves the camera with you;
  the battle map moved far from you makes no land there), `land.test.mjs` (a new world's wild land round its start: under 15% of it too steep to walk, under 7% cliff, not
  jagged, its mountains still standing; a saved version-25 world loads exactly as it was), `houses.test.mjs` (a home's gable,
  met by rays along its ridge, is in the plane and colour of the wall beneath it, not the roof's; a home's stair has a
  metre before its foot and is walked straight up from there, its hearth not behind it, clashing with no bench or bed; a
  timber-framed home's walls are plaster, not stone; nothing of a guild hall's roof shows beside its stepped gables, met
  by a grid of rays over its whole front; a guild hall's round window and a chapel's windows set in their walls, facing out,
  their glass drawn as far as the wall; a street lamp's light and a fire's lamp a lantern, its glass framed at the
  corners, roofed and closed below, and every lamp of every town hanging clear of the houses' walls and eaves; a guild
  hall's windows glass in a timber frame in its sides and front; a market hall's ridge lantern louvred under a roof with a
  finial, a lit lantern hung in the hall from a beam; a cathedral's west front an arched doorway with shafts, round-headed
  tower windows and a rose of tracery; a smithy's chimney over its hearth, a hood over the coals, its anvil solid at working height; a one-storey home's roof is in proportion to its walls; homes limewashed in several colours, each still plaster;
  about a third of the homes with a lantern by the door, lit at dusk; in a new world things by a home's walls, solid and clear
  of doors, streets and passages, each drawn; a thatched home thatch all over its roof, no straw-coloured part drawn as tiles; a market stall's awning
  thin cloth sloping to the front in stripes, a fishmonger's fish silver; a town's details dissolving in over half a
  second as you come near and out as you go, drawn at half as about half; a town's trees crowns of leafy clumps, not one ball,
  a fishmonger's shop's fish silver; no window box on a shop's counter; a home's banner hung from a bracket by a front
  corner, out from the wall above head height, clear of its windows, shutters and door; no two pieces of a home's furniture
  standing in each other, nor in its inner walls), `snow.test.mjs` (a town's open ground green while its roofs are bare: no snow, no pale thaw and no white tufts in
  its corner in cold country; no tuft on snow in cold country; the taiga's grass green in spring), `country.test.mjs` (a
  mine's spoil heaps and the ore in its cart drawn plain, not laid stone), `creatures.test.mjs` (a fish of each kind deep in the body with a
  narrow stalk and a forked tail, read from its silhouette; a fish bends as one skin; a dragon is one skin with its neck,
  head and tail among its bones; seen from above each of its wings is scalloped between four fingers; folded close on the
  ground and spread over 12 m wide in flight, beating, with no page errors while drawn), `fire.test.mjs` (a realm's fire not drawn in a few flat colours; its flag, lit across its length, light and shade
  running along it, not one light all over), `blur.test.mjs` (far
  land drawn softer than without the blur, near land as sharp; from the battle map the field looked down on as sharp;
  each read from the drawn frame against a second picture without the blur), `bridges.test.mjs` (each crossing of a river by a road away from the towns is a bridge
  of timber or stone, walked over dry, the river not dammed under it, swum under; the bots' roads test finds no cliff;
  a save and load puts every bridge back where it stood), `water.test.mjs` (on a sea shore the surf leads, by a river the river, by a pond its lapping, far from water none; the
  sound engine plays that mix, the surf swelling), `walk.test.mjs` (a 300 m sprint over open land: the forest never laid out two frames running nor in over a sixth of the frames, the far forest's new squares never made with the ground or grass, the ground and grass taking turns, a layout for the walk alone only in a quiet frame, and every far square in reach made and shown once one stands still), `forestlay.test.mjs` (walking with the camera turning, the forest laid out again in at most one frame in twelve and never two running, every square in view drawn; looking eight ways, what is laid out at most a third more triangles than the plants in view), `farland.test.mjs` (the far land there when the loading card goes, no frame of the first 30 making it; walking on, made again with no step over its slice, the same as made at once, its light the same as three.js works it out to the bit), `landobjs.test.mjs` (a new world's first 300 frames standing and 600 walking: every square the far forest, the realms and the ground make has its heights at hand as its making begins, half made within a millisecond and nine in ten within 1.5 ms, none on a villager's look for a work spot; every square no road touches has the trees and stones made at once; once their land is made, villagers stand where the old search put them), `instances.test.mjs` (standing at the start, looking round and in a town, each instanced drawing sends only the copies it draws, the flags and far glimpses still sent each frame; the picture drawn from what was sent the same as from every buffer sent whole), `firstframes.test.mjs` (as the loading card goes the thick grass round you is whole and the herds round you are there; no frame of the first 60 grows grass beyond the 40 cells it looks at again, and the first five steps of play each within 12 ms), `roadlay.test.mjs` (a road laid in play: its trail, its ground and the land along it each laid in slices of their own; the signposts made again a slice at a time, the old ones standing until the new are whole, the same posts and boards as made at once; signposts far off not drawn, those near drawn; every step of the road job under 10 ms; no slice of laying a road over 4 ms, but for those in which memory is cleared), `mtnlay.test.mjs` (a new world's mountain paths laid over several frames, the road job's frames under 6 ms meanwhile, each path in the roads with its peak and heights from its first slice, the road from its foot queued once after it and the four highest peaks' nests; the road map and trails after one laid a slice at a time the same, entry for entry and in order, as laying it at once; a save, a town growing or founded, or the world handed over in the middle of laying one finishes it first, the save holding it whole with the road from its foot), `beasts.test.mjs` (every animal in every coat has its shape, colours and motions made behind the loading card, and none made in play as each kind comes near; a herd lent its models one a frame; the first blow on an animal drawn with no new shader; the art held past the loading card made a little at a time, no frame of it over 4 ms and at most two over 2 ms), `animalgeo.test.mjs` (an animal made again in the same kind, coat and variety takes the figure already made, its mesh, skeleton and bones its own, another variety or coat a figure of its own; every kind, variety and coat taken again the same as built afresh, point for point; a hundred animals appearing and dying leave on the graphics card a few figures more than the world makes meanwhile by itself, not a hundred; a death leaves the figure drawn for the others), `appear.test.mjs` (an army of 30 coming into sight, a walled city's garrison and a fire's guards as you come near each made a few a frame, no frame spending 4 ms making them and the median frame at most 2 ms; the army whole within 40 frames, each place in its column made once and set down where the column made at once would set it, its captain at the head and its archers behind him; each of the garrison at its post in the order made at once, an archer on each wall tower's post; every third guard an archer), `pupmake.test.mjs` (the host's 30 soldiers new to a friend's page made a few a frame, neither the message nor any frame beginning one past 2 ms, each where the newest message puts it; one gone before it is made never made), `townfolk.test.mjs` (a town's folk made a few a frame as you come near, no frame beginning one past 2 ms and the median at most 2, their trades and homes in the order made at once; a town left before all are made makes no more and leaves none behind), `peoplegeo.test.mjs` (people whose shapes are the same point for point share one shape's points, normals, bones and triangles, each with colours of their own; a figure made in a shape kept the same as made afresh, point for point, its colours, slots and bounds too; repainting one leaves the others as they were; made again in under half the time afresh), `walljob.test.mjs` (the realm walls built again in play: every slice of the job within 1 ms past its time, memory clearing aside; the new walls sorted for the culling before they show and in the scene only once whole, the old taken out; the same parts, places, colours, colliders, stairs and gates as built at once; each step of the job between two pauses short, of each kind the largest in a build at most 0.4 ms in the middle build of five), `garbage.test.mjs` (standing in a new world's first minutes under 2.1 MB thrown away a frame, read from the heap over frames in which nothing was cleared; the land's noise, height, temperature and moisture the same to the last bit), `townwork.test.mjs` (standing in a settled town under 600 KB thrown away a frame, read the same way; a person's push out of the buildings under 1,000 bytes a call, the buildings' places kept true and made again when one goes; the round map drawing every road that reaches it point for point and nothing that is not a road's; people pushed apart, out of a fire's ring and out of the player's way exactly as before), `crowd.test.mjs` (a person out of sight is not posed each frame; one coming into sight is posed in its first frame there), `unseen.test.mjs` (in a town with a crowd round about, a person near you whose body and shadow cannot reach the view, and the figure under an artist's model, neither drawn nor posed, those in view drawn, the soft patch under each kept; the picture the same to the pixel with every hidden figure drawn; one brought into view posed in its first frame there; the nearest wearing models in view or not), `veins.test.mjs` (a silver vein and a gold vein in a cave's wall, struck with a pickaxe until each breaks, give silver and gold, at least one a blow), `peerkill.test.mjs` (a villager at work killed by a friend: the host's page tells the friend of the kill in a message that goes as text), `trade.test.mjs` (every material a fire, a workplace, a building or a realm stat asks for is sold at a trading post, the goods sold before in their places; steel and clay bought at a market with its own buttons, the price rising), `sawbench.test.mjs` (your own lumber camp has a saw bench, its plate named: 2 wood saw a plank, G as many as the wood makes and at most ten, each counted as got; another realm's camp saws nothing for you; at a camp beside your fire the fire keeps E and G and the saw takes the keys left free; the saw table is solid), `lumbersite.test.mjs` (a lumber camp may stand on your land with six trees within 80 m though none within 26 m, its count making no land; with no tree within 82 m it is refused for want of trees), `drymill.test.mjs` (a sawmill and a forge may stand on your land away from any river, a water mill not; away from a river each has no wheel and works at half speed, beside one the wheel turns and it works as before), `ladder.test.mjs` (a realm of your own is asked for a lumber camp before the Town Square, which then points at the camp's saw bench while planks are short, at a rock while stone is, at your fire with everything held; the City Center and a new Grand Beacon goal point at your kiln or forge, else at a trading post), `newcomers.test.mjs` (settlers come to a Hearth while your realm is fed, two to a fire, none to a Campfire, none while hungry, each by the fire; one lost is replaced; a house's beds bring their own and its lost are replaced; the host answers a friend's ask, one at a time, within the room), `woodcut.test.mjs` (a camp's woodcutters walk out to a tree 22 to 80 m off and work it within an axe's reach, at work all the way; a tree worked long enough falls, gone from the land and its drawing, growing back, the forest laid out once for it; away from everyone they work at the camp as before; in a shared world the fallen tree is sent to friends as one you fell is; hunting beasts kept from the camp), `conquest.test.mjs` (the guards you cut down stay down while you live, none joining from the garrison or raised at the fire; your death brings back each one cut down and no more, those marched out staying out; every guard cut down in one life: the fire yours to take, founding a realm; a held fire names its guards and offers no take, nor to one sworn to a realm they do not rule; three minutes away, or a truce, and the guards stand again; at a capital the garrison does not grow and the ruler does not return while you live; a guard cut down by your troops opens the fight in your name, after your death not; a fire fought for not raised a tier; in a shared world a friend's fight goes through the host, a dead friend's take refused), `exposed.test.mjs` (a woodcutter alone at a tree outside the walls, an enemy realm's soldier behind it: exposed, taken and killed in one blow at full health, its ruler told; a second within five minutes neither exposed nor taken; with you 8 m off never exposed; inside a walled circle or a town of its realm never beyond the walls, the Hearth's camp outside them; a wolf takes one; an enemy player's unseen blow kills one and earns no practice, renown or reward, one that sees them coming only hurt; in a shared world a friend ruling the realm told once by the host for two kills, and a friend at war killing one by their blow), `roadsave.test.mjs` (winding roads over water come back from a save, and reach a friend's game, exactly as laid; a road is in the roads only with its line final, so a friend is never sent it half joined to its bridges), `grassview.test.mjs` (the thick grass out of sight not drawn, every tuft in view drawn, whichever way one looks and after walking on, at most two blocks drawn with no tuft in view, at most two thirds of the square looking out level), `matrices.test.mjs` (for a picture only what can be drawn has its matrices worked out, each as three.js works it out; shown again after moving, set by matrix while hidden, worked out on its own or asked where it is, each where it is), `undergrowth.test.mjs` (the undergrowth of land out of sight not drawn, every square with a plant in view drawn, whichever way one looks), `wallcull.test.mjs` (the realm walls out of sight not drawn, every part in the view or the shadow's reach drawn in its own colour, whichever way one looks, and after the walls are built again), `shadow.test.mjs` (the shadow picture drawn every frame at every level: 2048 square at the top three, 1024 at the next three, 512 at the lowest), `peopleshadow.test.mjs` (a person whose shadow cannot fall in view left out of the shadow picture, each one drawn in it one draw a run of shown parts with exactly their triangles; the picture the same to the pixel with and without, people's shadows still drawn), `peoplegear.test.mjs` (the people's gear drawn in a draw for each shape in view, none drawn on its own, every piece in view drawn, each piece that casts a shadow once in the shadow picture; drawn with the far glimpses in the same picture, every instanced drawing of the game's clay with its colours and the frame not black; the picture the same but for under 1% of the gear's pixels), `peopledraws.test.mjs` (in a town each person drawn in one draw a run of their shown parts with exactly those parts' triangles, at most two a person; one faded before the lens drawn see-through as before; the picture the same but for under 1% of the people's pixels), `birds.test.mjs` (two flocks of six drawn in two draws, each bird's body once and both its wings, flying on; the picture the same as each bird drawn as its three meshes), `peoplelod.test.mjs` (each body's two simpler levels over its own corners, its parts in order, about a quarter and an eighth of its triangles, every sampled corner within the level's error; in a town each model at the simplest level within a pixel at its distance, each person's box and the whole picture the same but for a few pixels, the people under half the triangles), `prewarm.test.mjs` (the opening's first six frames make no new shaders: all made behind the loading card), `shaders.test.mjs` (a shader made once is kept: a thing drawn again after all its kind were thrown away makes none; the two nearest towns and open land from the start, caves and all, make no new shaders), `pictures.test.mjs` (each of the people's pictures one picture however many bodies wear it, all sent to the graphics card behind the loading card; the two nearest towns send no big picture in play), `deadline.test.mjs` (a new world's first 1200 frames walking, the drawing put at a fixed 5 ms, blocks of 30 frames by turns with the frame's aim and without it: at most three quarters as many frames over 16.7 ms with it and its 90th frame a millisecond quicker, and with it at most one frame in twenty over 16.7 ms; roads still laid and given time meanwhile, and the ground within two squares made; the road job never more than 0.4 ms past its time in nine frames of ten), `lod.test.mjs` (every plant and stone past its second level's distance drawn with at most 300 triangles, the far cacti of seed 4242's start too; a cactus's four levels each fewer triangles, its size and colours), `regions.test.mjs` (a new world's first roads: no step of the road job makes more than one region of land, and none making one takes 8 ms; each cave marked in exactly the cells its own test gives; the tiled cell map answering as a Map does), `grass.test.mjs` (standing still the thick grass is not sent again; walking, the cells that changed are within what is sent; worked out again from nothing, the same grass and nothing sent), `daily.test.mjs` (six game days on seed 4242: no frame the day turns on over 80 ms, none in the 3 s after over 100 ms, and every grown capital's keep built as its tier is), `startlevel.test.mjs` (with no level remembered, software graphics' slow full-size picture timed behind the loading card and play begun at a smaller size whose picture was quicker, four sizes timed at most and the timing cut short past its time; a remembered level taken untimed; the pick, played by picture times: a quick machine stays at full size timed once, 13 ms fits, one at 36 ms full size takes the first size under 13 ms, one slow at every size the smallest), `quality.test.mjs` (the drawing-size steps, played by frame times that grow with the pixels drawn: a machine at a frame a second steps down to under half size, one at 28 frames a second settles where frames come in about 20 ms and the next visit starts there, one with room to spare climbs back to full size, and the smallest size draws a whole picture; on a 60 Hz screen a machine missing one frame in four steps down until its frames fit, and no further, and frames that miss whatever the drawing size do not keep it down), `perf.test.mjs` (on the live site a report of the last 30 s of frames goes to the server every 30 s, none from a page that is not the live site, no name or id in it; it carries the first visit's timing and the quickest frames), `meter.test.mjs` (the frame meter: off at first, switched on it shows about 60 frames a second at 16 ms a frame, a 120 ms frame as the slowest and as one hitch, the game's work and the sharpness, the hitch gone after a quiet minute, the switch remembered after a reload), and `folk.test.mjs` (a person read from the drawn frame as
  the model, the old figure and the far glimpse: given the same skin and hair, their clothes' and heads' colours close,
  as tall, and their heads and shoulders as broad (a camera looking down draws them leaning off the frame's middle: their
  upright is read as drawn; each person's look is seeded, so a run draws the same people; no other creature near them, so none draws a soldier's fire or sends a villager running while they are looked at); a child as small near as far; a soldier close by has a model after a crowd of townsfolk; the ruler's
  crown on their head; a friend online drawn as the artist's figure).
- Moving the clock (`realmstead.setTime`) rolls the weather again: a test that needs clear air sets `realmstead.weather`
  as well (`smoke.test.mjs`), for rain and snow rightly lay the smoke low and thicken the haze.
- Art arriving after a failed fetch: `node --test tests/play/art.test.mjs` (serves `public/` itself, each art file failing once).
- Online (starts `wrangler dev` itself; `RS_PUBLIC=<dir>` serves another build):
  `node --test --test-concurrency=1 tests/online/join.test.mjs` (also `troops`, whose last test has a friend's Hearth draw settlers from the host at its pace, `away`, `blip`, `host`, `pvp`, and `roads`: the
  host's roads reach a guest without holding it 8 ms where they come in, and each mountain path the guest has is the host's;
  `conquest`: a friend's guards cut down stay down while they live and stand again at their death, every one cut down and
  the friend takes the fire for a realm of their own, a friend's page is sent each realm's garrison; `motion`: a friend walking a steady line is drawn at their pace frame by frame, under 0.3 s behind where they are, and so is one
  of the host's people walked along a line, on a friend's screen).
- Server alone: `cd server && npm test` (`perf.test.mjs`: a frame report is logged, a long one, one that is not a report or a GET refused).
- The live site: `node tests/online/live-smoke.mjs https://realmstead.realmstead-server.workers.dev`.
- `realmstead.bots.run({seed:4242,tests:['spawn','shop','roads','layout','save']})` in the console runs the game's own playtests.
- The older `tests/*.txt` checks (Python, `/home/claude/...` paths) were used for world version 23.

## Deploy
`cd server && CLOUDFLARE_API_TOKEN=<token> ./deploy.sh` uploads `public/` to KV under a new version and deploys the
Worker pointing at it (older versions' files are removed, but for the one that was live until then: pages still
loading it keep their pictures). Build and test first.

## Art
All free CC0 packs: Quaternius (people, plants, animals, some surfaces) and photo textures, baked by the scripts in `art-tools/`.
`art-tools/beasts.py` turns the models in `animals/` into `public/art/beasts.json`.
