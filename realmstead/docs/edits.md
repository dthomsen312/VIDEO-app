# What each edits file does

`build.py` applies `parts/orig.html`'s edits files in the order it lists them (`edits.py`, `edits2.py`, `edits3.py` first:
the game as it came from Claude chat, made whole and playable). One paragraph a file from `edits4.py` on, newest last:
what it changes, why (the owner's words where they asked), and the names to look for in the code. Read the paragraphs
of the code you are about to touch; add one for each new edits file.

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
- `edits113.py` is many settlements, held while you can keep them and defend them (the owner, 24 December: "I also want
  people to be able to build multiple settlements, so long as they can upkeep them and defend them from other players and
  random crusaders and attackers. Then they should be able to have as many lands as they want"). Raiders: once a realm
  holds two fires or more (from the third day, while its ruler is in the world: `raidHere`), a warband of outlaws now and
  then sets out against it from the wilds (`raidDay` on the host's day, `raidFrom`: dry land no realm holds, out of
  everyone's sight, 260-420 m from the fire), in the open, the war bar counting it down: the more fires, the more often
  (`raidChance`). It goes for the fire it can hope to take (`raidPick`: worth over defence, `raidGuard`; the realm's
  greatest fire least, never a kingdom's capital, a fire where a band was broken not for two days) with a band sized to the
  fire and the realm's lands (`raidSize`, 6 to 30). An unguarded fire falls (the army's siege) and outlaws hold it and its
  land with guards of their own, until someone cuts them down in one life (the fight for it opens as at any fire:
  `aggressionBy`) and takes it back. What the outlaws learn of a realm is kept (`RAID.mem`, cleared with each world): a
  band broken there makes the next bigger but slower to come, a fire taken the next sooner (`raidTick` reads each raid's
  end from `RAID.live`, for an army that dies is gone from `armies` in the same tick). The warband walks home to the wilds
  (`armyHome`); its own word replaces the army's ("A warband of N outlaws marches on your Hearth from the north-east"); a
  friend is told when one of their fires is taken. A fire that goes out (burnt down, put out, doused: `fireOut`) sends its
  guards home to their realm's host, or a kingdom's to its garrison, outlaws scatter, and a fire lit again or taken up by
  a kingdom has no guards from before (whoever relit one inherited them). The guards at your fires eat from your stores,
  half what a villager eats (`guardFood`; a reserve posted while you are away is not counted). The outlaws are known on
  every page from a world's start (`outlawFac` at the reset: a friend's page held back an outlaw hold's every change and
  dropped an outlaw warband from its war bar), with a colour for their land (`col3`), and never fall (`checkFallen`).
- `edits114.py` marks a household's craft (loom, wheel, quern, larder) as a fitting, like the anvil, the tub and the
  things by the walls (19 December). The saved-world checks count each town's colliders but its fittings; since edits35
  left a craft out of a home where it does not stand clear, three towns of each saved world counted one or two fewer
  though nothing saved had moved (found by testing each build from the fixture's on: the furniture commit of 20
  December). The fixtures' expected counts are the fixture's own build's, crafts left out. Nothing in the game reads `fx`.
- `edits115.py` the pouch (the owner, 20 December: "lose all items, coins and tools but keep realm status"; bandits take
  it and you fight them for it; a beast eats only its food). A death takes all you carry (every good, the pocket coin,
  fish, tools, a carried dragon egg) into one leather pouch where you fell (`pouchDrop`; parts/`pouch.js`, written in a
  side lane on the 20th), and nothing of your realm: it cost a tenth of your standing, 30% of your troops (alone, or `fell`
  to the host), 60% of your goods and all your coin, and half the cart's crates. Who struck the blow travels with it to
  the death it causes (`by`, a 4th argument of `hurtPlayer`, `hurtHuman` and `die`, sent with a friend's `hurt`):
  `{k:'beast',kind}` (a bite, dragonfire), `killerOf(m)` (a soldier's or outlaw's blow), an arrow's shooter
  (`src`). A beast eats the food in the pouch; outlaws carry it to their camp (or a hideout of three round a fire,
  `pouchBandRaise`) and Take is refused while they stand (`pouchGuards`; a camp cleared lets it go, `pouchFreeJob`);
  another player who cut you down is sent it all (`give` with `why:'loot'`: fish too, tools never worse than theirs nor
  better than one can be, eggs checked, coin at most a million). Lying pouches are kept in `colony.pouches` (saved with
  you), drawn within 90 m with a brass glint (`pouchMesh`, `pouchSeat`: its lowest point a centimetre in, tilted to the
  slope, seated again if the ground is dug), marked on the compass and both maps (`pouchMapMarks`, `pouchGlyph`), and
  taken with E (`pouchActions`, `takePouch`). The game saves as you fall, as if risen, and again as you rise
  (`pouchSave`), so a reload never undoes a death; a line on rising says where it went (`PCH.line`).

**edits116: digging** (the owner, 20 December: "when I dig the ground, I need you to make sure that the grass that's
  touching that ground breaks as well ... Also want you to make it a little bit easier for somebody to be able to dig
  upwards in order to dig themselves out of the hole"). A cell is dug when digging or packing reshaped one of its corner
  columns and no cave or arch shapes it (`digCell`: four lookups of `editCols` first); the land as made there is known
  exactly, its corner heights on the diagonal the 3D field splits a cell by (`natT`), and `dugBy` is how far the floor is
  off it. Ground dug or packed more than 6 cm grows nothing (`hiddenSurface`): the thick grass, the ground cover, and the
  small things without a collider (bush, flax, mushrooms, wheat, clay), which are gone, a harvested one too, so it never
  grows back in the air; trees, rocks and logs move with the ground and fall only when it is 0.8 m off the land as made
  (`settleObj`, which `settleObjs` now calls for each thing). What stands round a dig stands on the real floor (blades in
  `mdwCell`, tufts in the decor, things in `settleObj`). The moment ground is dug or packed, by you or a friend, in 3D or
  on the height map (`carve`, `applyDigs`, `terraform`, a friend's `terra`, `digWorks`), `digSettle` looks the place over:
  each standing blade in the cells it reshaped is put straight onto the floor or taken away (the full placement cost 2 ms
  a stroke; this costs about 0.3 ms), the ground cover's lists of the chunks there are cut and re-seated (`colorDecor`
  recounts them), and the things there settle; a stroke costs about 1 ms in all. The faces of a hole are bare earth however
  shallow (the earth `kind` for any face of a dug cell more than 10 cm off the land as made; it was grass less than 0.6 m
  down). The aim (`aimRay`): from your eyes when the point 0.3 m ahead of them is already in the earth (in a pit it began
  inside the wall and dug level), and with the small downward tilt eased off as you look up, none at the top of your look.

**edits117: rivers flow** (the owner, 20 December, the rendering list: "Flow map distortion ... Some of them are for
  water, some of them are for the way that water interacts once it meets still water"). A map of the rivers' current
  round the camera (`FLOWM`, `parts/flow.js`): 64 by 64 of `riverFlow`'s own 6 m cells (384 m across), a ring that rolls
  with the camera, each texel holding the cell of the window that falls on it (`flowTick`: at most 1024 texels looked at
  and half a millisecond a frame; `flowCell`): the current (R, G, to 4 m/s each way), river, still water at a river's
  mouth (it carries half its river neighbours' current on) or neither (B), water or land (A). In the water shader (`tF`,
  `uFC`), moving water carries its two near ripple layers downstream at the current's own pace, in two phases half a
  cycle apart (1.67 s), each starting again while its weight is nil and the two crossed over, so the ripples run with the
  river and never stretch where it bends; each pixel's phase is offset by the slow swell's texture, so the crossover is
  not one beat across the water; the slow swell holds still there and counts half. Where a river runs out into still
  water its current runs on and dies away over two cells, choppier (`sea`); foam flecks drift along the seam's middle
  and over water faster than 2.3 m/s: each phase's wave crests are cut at a level and the two cross-faded (cut after the
  cross-fade, they made regular blobs that pulse; streaks turned into the current's frame made fans, world coordinates
  being hundreds of metres from the origin). Past the map's window (150 to 178 m out) and on ice the water is as before.
  `FLOWM.read(i,j)` is the tests' view of a cell.

**edits118: what calm water reflects** (the owner, 20 December: "I also want you to add reflective layers on water so it
  looks more realistic"; the list's "Planar reflection"). Two layers the water lacked. The clouds overhead: the water's
  sky (`skyc`) was a bare gradient; it now carries the sky's own clouds, from the same texture, drift, amount and light
  (`tC`, `uCT`, `uCA`, `uSL`, `uCC`, the sky's uniforms shared), heavy weather as a grey. What stands far across the
  water: the reflections' search along the ray ran 26 steps to about 115 m, so a mountain or a far shore never showed in
  a lake; it now runs 6 more steps growing by three fifths each, to about 2 km, and every hit is narrowed by four halvings
  between the last step short of it and the step past it, so near reflections sit true as well. A frame's search starts
  at a jittered point per pixel as before, which the accumulated frames smooth (a single frame after a reset is grainy
  far out).

**edits119: gates shut only on enemies and threats** (the owner, 20 December: "I also don't think the city gates should
  always close on people all the time. Even if you have your own realm ... They should only close on you when you're at war
  or you pose a threat to them ... harming a civilian would not put you at war. Only killing a civilian will put you at war.
  So if you accidentally click one and hit it, it will make you get chased away. But after 2 minutes, the guards will forget
  ... they won't chase you past the gates. But then after 2 minutes, you're able to walk back in"). Being sworn to a realm
  of your own no longer shuts another's gates on you (`gateHostile`; the rule of 28 November, v133, set aside): war, a
  grudge or an affront does. An affront (`affrontBy`, from `aggressionBy` when the one struck is a `civilian` and the blow
  leaves them standing) lasts two minutes (`AFFRONT_DAYS`, 0.2 of a day): the realm's soldiers come for you within reach of
  the place (`affrontHere`, in `hostileTo`: the town where it happened, out to 3 m past its outer gates, or 30 m round the
  place out of town), the soldiers near are turned on you and two come from the town's nearest post if there are none, the
  one struck cries 'Guards!' (`say23`), and every gate of the realm shuts on you wherever you are (`affronted`). Beaten
  down below 35 health by its watch while it lasts, you are put out of the gate (`affrontBlow`, in `hurtPlayer`, as a thief
  is caught), unless at war with the realm or under its grudge. A blow that fells one of its people is war, as a blow on a
  soldier is (`killMob` calls `aggressionBy` with no one: war for a ruler, a grudge for anyone else). One affront per realm
  in single player (`F.affront`), one per player in a shared world (`F.affronts`, sent to friends with the realm as grudges
  are; not saved). The gate's note no longer names the realm you are sworn to (it read `player.fac` and threw with none).
- **edits120: abandon your realm** (the owner, 20 December: "Right now, I don't know if there's a way to abandon my realm,
  period. I want you to be able to abandon your realm."). Ruling a realm that stands, P asks once (`abandonAsk`: a note
  naming the realm) and P again within 5 s gives it up (`abandonRealm`); a second press within `ABANDON_GAP` (450 ms) is a
  double tap and not an answer. The Kingdoms page has the same way out under the realm's name (`abandonButton`: its text
  says "again to confirm" while it waits). A realm of your own (`isFounded`) is given up as one whose last fire burns out
  (`realmAbandoned`): every fire goes out and its land lies open (dark fires anyone may light again), its soldiers are
  sent home and not kept (`troopsOf` emptied), then `checkFallen` takes its people and ends its wars; told as abandoned,
  with no word to begin again (`ABANDONING` while it falls). You belong to no realm and keep all you carry; a torch lit
  after founds a realm of yours again (its old workplaces, still marked as its own, come back with it). A kingdom whose
  crown you wear (`becomeRuler`) is not put out: you step down, it rules itself again (`ruler:'ai'`, the key no longer
  yours) and a day on crowns a ruler of its own (`kingDeadAt`). A friend's realm is given up on the host (`op:'abandon'`,
  only by its ruler), which sends the rest to every page as for any fall.
- **edits121: first person by the wheel, or always** (the owner, 20 December: "I also think that you should be able to
  scroll your wheel on your mouse into being first person, or you can zoom it out and view the character from a third
  person view, period. But I do want somebody to have the option to play the game in first person all the time."). The
  wheel turned in past the closest view (3 m) puts the camera in your eyes (`CAMV.fp`), the same first person as indoors
  (v163: `FPON`, the camera eases into the eyes in about a quarter of a second, your own figure hidden); one notch out and
  it is behind you at the closest again, and on out as before. "First person: always" in the pause menu (`fp-toggle`,
  saved as `realmstead.fp`) keeps you in your eyes whatever the wheel does. Not while riding a dragon, dead, on the battle
  map, or while the camera comes down at the start of a world (it comes down as always, then eases into your eyes). On a
  horse the eye is the rider's (1.05 m up). In your eyes the mouse looks up to about 54 degrees (`cam.pitch` down to -0.6,
  the look `lp` to -0.95); behind you the camera keeps its own limit (-0.25), and takes it back when it leaves your eyes.
  Outdoors in first person the roofs and storeys round you stay as they are (the indoor re-showing of roofs runs only
  indoors). Measured at seed 4242 (start, the open, a town): about 4% more draw calls and up to 10% more triangles than
  behind you, the same frame time.
- **edits122: things sit on the ground** (the owner, 20 December: "I don't like the way that the campfire doesn't sit on
  the ground sometimes, period. I need you to work with the physics in this game and make sure that things actually touch
  the ground, make contact with the ground, don't look like they're floating, don't look like they're sinking, but
  actually look like they exist in a world that has real gravity."). A realm's fire and a building you place were built
  level at their middle, so on a slope their parts hung in the air downhill and were buried uphill. Fires
  (`buildTowerMesh`: `gy`, `gLo`, `gHi` read the ground under each part): each stone and log of a fire pit rests on its own
  ground (`groundLog` lays a log between the ground at its two ends), seats and fire pits stay level on legs or a plinth
  that reach the lowest ground under them, the hearth and brazier are raised to clear the high side, a town square's and
  the grand beacon's paving is laid on the ground (`drapeOct`, a hand above it), and a great fire's dais reaches down
  (its uphill side stays buried). The campfire you build the same (`gS`, `gL`). Buildings (`groundBB`, run in
  `buildStructMesh` on the parts before they are merged; `groundKids` for parts added as their own meshes): fences follow
  the ground post by post, loose small things, heaps and spoil mounds lie on the ground's slope (lowered to its lowest
  point under them), lines such as rails are laid in pieces of at most 1.6 m that each follow the ground, footings and
  tall or load-bearing parts at the foot are stretched down to the lowest ground under every corner (keeping their top),
  and whatever rests on a laid part moves with it. Siege engines, caves, tree houses, nests, vents and the built campfire
  are left as they are (`GROUND_SKIP`); a building's uphill side may stand in the ground. A mine or clay pit is dug before
  its mesh is made (`DIG_FIRST`), so it stands on its own dug ground, and a friend's page makes it again when the dug
  ground arrives (`regroundDug`). The mine's headframe legs now lean about their middles (they were sheared by turning
  after scaling, with slanted feet). No grass grows on a fire's paving or in its pit (`FIRE_PAVE`, `firePaveAt` in
  `mdwCell`; `mdwRedo` works out the grass round a fire again when its mesh is made, 150 cells a frame): on a slope the
  laid paving had grass growing through it, which the old raised slab hid. Meshes only, no world version. Measured at
  seed 4242: 17 kinds of building take 15.9 ms to build in all (14.0 before) with 1% more vertices, a town square fire
  1,800 more vertices (its laid paving), the grass's cells 5% longer to work out.
- **edits123: timber and stone blocks in rows and walls** (the owner, 20 December: "when somebody's building with the
  timber block or the stone block, I want them to be able to place multiple at one time or create a line of them in a row,
  or create a wall at any size. Then from that piece, however large it is, the player should have the option to expand on
  that block from any side ... I want someone to easily be able to break them with their axe or pickaxe"). With a block in
  hand the press starts a drawing (`BD`, `drawStart`, `drawUpdate`, `drawEnd`) instead of setting a block every 0.18 s:
  on the ground a row follows the aim from where you pressed, along x or z, whichever you draw further (chosen while the
  row is one long, `BD.axis`); lifting the aim raises it into a wall, as high as where the aim crosses the upright plane of
  the row's near side (`cross`; a crossing less than 0.6 m above the ground there is still the ground); pressing and lifting
  without drawing makes a pillar. Letting go builds it all, nearest first, as many as you can pay for, skipping cells that
  are taken, on another's land, in a city, on a road, inside someone or wholly in the ground (`blockRoom`); the other
  button lets a drawing go. Pressed on a block, the drawing grows that side of its piece (`blockFace`: the blocks of the same
  kind and piece whose face that way is open, joined across it, a step up or down allowed along a top) out by as many
  layers as the aim has moved along the line out from the face (counted from the press, so a press alone is one block);
  a column that stands on its ground keeps its shape from its own foot on the new ground (`colFoot`), others go out level.
  Blocks remember their piece (`pc`, a 6th entry in the save and in `blk` messages; a row or wall goes to friends as one
  `aa` message, one block still as `a`). A block on the ground stands at the nearest whole step to the lowest ground under
  it (`blockBase`; it was floored at the aim point, so on a slope blocks hung in the air or sank to a tile) and one above
  that ground is drawn reaching down to it (`blockFootY`, a footing of at most 0.6 m, drawn again when the ground under it
  is dug). The ghost is one instanced mesh (`drawGhost`), green for the blocks you can pay for, red for the rest. A hatchet
  or pickaxe breaks the block you aim at before the tree, rock or building beside it (people still first; stone still
  needs a pickaxe). `placeBlock` (a press with no draw, and the bots) sets one block as before.
- **edits124: the siege ladder, a real ladder that works** (the owner, 20 December: "the siege ladder looks fucking
  terrible and it doesn't even work. I need you to fix that."). Before, a fixed 7.5 m box ladder (whatever the wall's
  height, 4.6 to 12 m) stood 1.8 m out, and a rule in `collideW` let its side through that stretch's wall body, which the
  breastwork and inner rail still stopped: nobody got over. Now everything about a ladder is worked out from its stretch of
  wall alone (`s.seg`, `ladGeo(sg)`), so every page and every load sets it the same: two poles on the ground leaning on the
  sill of the embrasure in the middle of the stretch (`LAD`: 0.28 out per metre up, 0.5 m apart so they fit the crenel),
  rungs a foot apart, iron hooks over the sill, and inside a grapnel on the inner rail with a rope down to a stake
  (`ladParts`). Its climber's way (`LADS`, laid by `ladderOn` when the struct is made, `L.live` false when it goes) is a run
  of slopes along the ladder's line, each 0.9 m wide: onto the first rung, up the rungs, across the sill, down onto the
  walk, up over the inner rail, down the rope, off it. `ladderAt` (in `pushOut`, after stairs and floors) stands whoever is
  on it at its height, as a stair does, and marks `e.onLad` for figures; a climber of a moment ago (`e.lad0`) passes that
  city's breastwork and inner rail (colliders without `seg`) while the wall body stays solid. You on it (`ladSteer`): on
  the rungs and the rope only up or down, the way you face along it, at 2 m a second, facing the wall, in the climbing pose
  and leaning with what you climb (`R.climbLean`, the model's tip); elsewhere on it a careful step. Soldiers stopped by a
  city's wall with their goal beyond it (`ladChoose`, after `pushOut` in `moveMob`) take a ladder of their own side on that
  wall unless a gate open to them is no further round: `ladStep` leads them to its foot (A or B), one onto it at a time
  near the foot (`L.q`), up, over and down to the far side, nav and gate detours held off meanwhile; climbers are not
  shoved apart (`sepPass`). Where it may be set (`ladRoom`, cached ten seconds): not within 9 m of a gate or by a wall
  tower, a wall no higher than 22 m, dry open ground at the foot and where the rope comes down; the struct stands at the
  ladder's foot. The ghost is the ladder itself, as long as that wall (`ladGhost`). Friends are sent the stretch
  (`structFull`/`applyStructFull` carry `seg` for a ladder), and a host's soldiers on a ladder are drawn on it on a friend's
  page (`pupStep`). A load lays each ladder's way once that city's walls are laid (they are laid after the saved things),
  and `baseReset` clears `LADS`. Old saves' ladders come back as the new ladder on their stretch.
- **edits125: a realm makes no peace of its own while you fight for one of its fires** (#87). Every new day after the
  first, an AI realm at war with a player's realm made peace at random (`dailyTick`: 15% less its aggression). In the
  middle of your fight for one of its fires that was a truce you never asked for, and a truce ends the fight (`aslTick`:
  no longer its enemy), so its fallen soldiers and its ruler stood again. It was why the conquest test's capital check
  ("its slain ruler does not return while you live") failed now and then, in a whole-file run only, since the first
  day's dealings return before the war rolls. Now the roll is skipped while one of that side's people is in a fight for
  one of the realm's fires (`aslFoughtBy`: you by `MY_ID`, a friend by their avatar's realm, on the host); you can still
  offer peace yourself, and once the fight is over the roll comes back.
- **edits126: the imperial capital keeps a garrison** (#87, the critic's war survey A1). The garrison table
  (`GARRISON_OF`) named a great city, a city, a town and a village, but not the imperial capital (`empire`), so the realm
  that holds one (the Ashen Dominion) began with its garrison undefined: no soldier at its posts or on its wall towers
  (`garrisonTick` showed `F.garrison||0`, the ruler and the knights alone held it), no regrowth (the most it may hold
  came out as no number) and no army ever sent out. Now it keeps 90, the next step above a great city's 70, and the help
  line names it. An undefined garrison is not saved, so a saved or shared world takes 90 on load or at its next economy
  tick (`initMilitary`).
- **edits127: armies that fight out of sight fight fairly, and their archers fall with them** (#87, the critic's war
  survey). In the half-second step that reckons a field battle no one sees (`armyTick`), the army first in the list lost
  men by its foe's full numbers, then the foe lost men by the first army's numbers already cut: of two equal armies the
  one raised second always won, the first breaking a step before. And an army's archers (`a.arch`) never fell, not in the
  field, at a siege or when one was cut down in sight, so a beaten army's archers outnumbered its men and its blows grew
  harder as it died. Now every army in a battle is reckoned from the numbers both sides had as the step began (`fought`),
  then each takes its losses and, broken, runs for home; an army losing men loses archers in proportion (`armyLose`, also
  at a siege and for the guards it leaves at a fire it takes), and an archer cut down in sight is one archer fewer
  (`defenderFell0`). An army you sent with no archers was given a quarter of its men as archers (`raiseArmy` took 0 for
  none given); now it has none, and only a realm's own army with no number given takes a quarter. The archers of your
  army came home to your host as men of the foot; now they come home as archers.
- **edits128: a realm at war marches from its own fire nearest the enemy's; the army alert says from where; a siege in
  sight goes on** (#87, the critic's war survey A13 and two of its bugs). A realm at war sent its army only on an enemy
  fire within 900 m of its capital (a capital counted 220 m farther), a rule of the old, closer world that edits3 did not
  widen when it widened war: a realm that declared war on you (its nearest fire within 800 m of yours) but whose capital
  stood farther off never came, though you were told it would march on your lands (in each of five worlds probed, at
  least one realm), and a lone fire of yours that was a capital could not be marched on from 680 m. Now each enemy fire
  is measured from the realm's own fire nearest it, within 900 m, a capital still the last choice, and the army sets out
  from that fire (`econTick`; it goes home to the capital as before). The alert of an army marching on your fire said
  "Station troops there (E at the fire)", where E adds fuel and G stations troops; now it says where the army comes from,
  as a raid's alert does (`RAID_DIR`), and names no key. An outlying fire's guards were shown within 110 m of a player
  and an army within 170 m, so from 110 to 170 m off an army besieging the fire was in sight (not reckoned out of sight)
  and battered it down to 55% (the floor while it is held), while its guards, not shown, could neither fight nor fall:
  the siege stood still for as long as you watched. Now a fire's guards, or a capital's garrison, are shown whenever an
  army besieging it is in sight (`SIEGE_SEEN`, made each `garrisonTick`). And the besiegers made for a ring 3 m from the
  fire, beyond their reach at a campfire or a hearth fire (struck from 2.15 and 2.8 m), so those standing on the ring
  never struck; they now close in to their reach less half a metre.
- **edits129: people's walking keeps its own clock when time runs fast; at fast time a worker on its way to its work is
  at it** (#87, the critic's survey: at 10x and 60x workers walk in real seconds and the AI realms starve). People walk
  in real seconds whatever the speed of time (T: 10x, 60x, in a world of your own), but the timers of their walking were
  kept on the game's clock: a worker's way to its work (`commute`, `cpath`) lasted 300 game seconds, 5 real seconds at
  60x, and was planned again from where it stood, so workers walked to and fro (at 60x, in twenty seconds, a walking
  worker was given its way five times); a soldier's way round an obstacle (`nav`) lasted 12 game seconds, a way to a gate
  (`via`) 36, a ladder (`ladR`) 120, a flank order 16, your slide along a wall 1. Now they run on `simT`, seconds of play
  as people live them (advanced with the day clock in `update`, slowed with the battle map and stopped by a hit-stop as
  their walking is), so at 1x nothing changes. And even walking well, a farm 200 m off is eight game days' walk at 60x:
  every kingdom was hungry by the third day and the Dominion's garrison of 108 was 9 by the sixth. So while time runs
  fast, `runWork` counts a worker on its way to its work (not fleeing, not dead) as at it; at 1x, and online, where time
  is never sped, only those at their work count, as before.
- **edits130: your army on the march is saved home in your host; a world begun or loaded anew keeps none of the last
  one's armies** (#87, the critic's survey A12). Armies are not saved: a save folds each AI realm's marching armies back
  into its garrison and a friend's into their host (`tp`), so on load they are home. Yours, in a world of your own, were
  left out, and the men you sent were lost with the save (made every so often and on leaving the page); now `colonySave`
  saves them home in your host (`colony`), their archers as archers, and a friend's archers are saved as archers too
  (since edits127 an army's archers come home as archers). And no world begun or loaded anew (`baseReset`) cleared the
  armies of the one before: they walked on in the new world, aimed at the old one's fires; now they are put away.
- **edits131: soldiers going out of sight keep their wounds** (#87, the critic's survey A6). A fire's guards are shown
  only within 110 m of a player and a city's garrison within its reach and 130 m; out of sight they were taken away, and
  coming back you met them made afresh, whole, however you had wounded them. Now the wounds of those going out of sight
  are kept on the fire or the city (`wnd`, by `keepWounds` in `dropGuards` and `dropGarrison`, the worst first) and given
  to those made when you come back (`giveWound`), healed in full over the three minutes in which those cut down stand
  again (`ASL_AWAY`), and only to soldiers of the same realm.
- **edits132: a blow struck while a friend's line is down is not kept** (#87, the critic's survey A10). What a friend's
  page asks the host while its line is down is kept and sent when it is back (#14), up to 300 asks (`mpSend`, `MP.outbox`).
  Their blows went with them: a blow on a person (`hit`) or a building (`shit`) struck in a drop landed seconds later on
  whoever stood there then, and a blow on a realm's people or fire is a blow against that realm (`aggressionBy`), so a wifi
  hiccup in a fight could start a war. Now a blow is not kept, as a blow on a player (`hurt`) already was not.
- **edits133: towns in online play** (#87, the critic's survey A9, and what it led to). Only the host founds towns, and
  nothing sent a town made in play to a friend's page: a realm's new town (`foundTown`), a far realm raised (`farBuild`),
  your own fire grown into a town (`playerTown`). A friend's page had the fire alone, the host's townsfolk walking streets
  it did not have, and no walls to stop the friend. A friend's own fire raised to a Town Square grew no town anywhere (the
  host's `upg` raised its tier and nothing more). And `farTick` raised a far realm on whichever page came near it: a friend
  near one raised it on their own page alone, with building numbers of their own, and the host never did. Now:
  - the host alone raises a far realm, when anyone comes within 1150 m (`nearestHuman`); its news goes to whoever came near;
  - a friend's fire grows a town on the host as yours does (`playerTown(t,friend)`), its notes sent to the friend (`noteFac`);
  - the host sends each town as it stands (`hostSendCities`, `cityWire`: what a saved world keeps of a town, to the last
    digit), after its fire and before its roads in the same second, and one town again every three seconds for a friend
    who joined from a world saved before it stood;
  - a friend's page raises it with the host's own steps (`guestCity`: ground, roads cut, trees cleared, layout, walls; the
    mountain trails laid again when the host did, `relaid`), waiting for its fire if it is not there yet (`MP.cityWait`),
    and grows it with its fire (`applyStructUpd` calls `growCity` when the tier rises); a run of a road the town cut is not
    laid twice when the host sends it (`roadHave`); a far realm's capital marks it raised there too (`fr.built`), so a
    friend who becomes host does not raise it again. `realmstead.FAR` for tests.
- **edits134: a shown garrison thins when its realm has fewer men** (#87, the critic's survey A7). A city's garrison
  stands at its posts only while someone is near (`garrisonTick`), as many as its realm keeps there, and the tick only ever
  added men: a realm that sent half its garrison to war (`planArmies`, a great host's levy) or whose men deserted hungry
  still showed every man it had before, and they fought as if it had them. Now the men it no longer has leave one a tick
  (`thinShown`), one not fighting (`m.enemy`) and out of everyone's reach (45 m), farthest first; the realm's count is not
  cut again for them. The same for a fire's shown guards.
- **edits135: the farmhouse and its paddock** (#80, the realm ladder's first rung of food). A work building, `pasture`
  (named Farmhouse, 40 wood, one herder): a round paddock of split rails (a gate in front and one behind by the farmhouse
  door), a trough and a hay rack in it, the farmhouse behind (`PEN_HZ`), an open cattle shed at the second size and two
  turned haystacks (`hayGeo`) at the third. Near a sheep, goat, cow, pig or chicken (`HERD`) not of a herd, a little
  beyond the distance it shies from you at (`leadReach`), you lead it (`herdActions`, last of the actions, on the first
  key no other has, so a beast by your fire never takes E from it; `leadAnimal`, `leadBy`, four at once; a friend's goes
  by `net.req` op `lead`, the host allowing for the friend seen a little late); led, it follows (`ledStep`), trotting to
  keep up with you walking (`LEAD_TROT`, not with you sprinting), and is let go 30 m behind or when its leader falls or
  leaves; inside a paddock of the leader's realm (`penAt`) it joins the herd (`joinHerd`). The farmhouse is not set
  where its house, 12.9 m behind the paddock's middle, would stand sunk in rising ground, in water or on a road
  (`penHouseBad`: its ground no higher than the paddock's, at most 1.6 m lower, level within 0.9 m), nor the paddock on
  a road. The herd is counts
  on the building (`s.herd`, saved, sent in `structUpd`), shown in the paddock while anyone is within 110 m and gone past
  140 m (`herdShow`, the host's page); the shown graze inside the fence (`penStep`), and one killed leaves the herd
  (`herdFell`). Two of a kind breed while the herder works (`pastureTick`, the host's page, in the economy loop): a pair
  has one young in `breed` days, never past the paddock's room (`pastureCap`: 8, 14, 22 head, a hen half a head).
  `runWork` gives the ruler milk and eggs (`milk`, `egg`, a head a day, in days of food) and, from a full paddock, its
  young as meat. Milk and eggs are new resources (`RES`, perishable, dropped in the pouch); your people eat milk, eggs and
  meat before grain and flour (the colony's `FOOD`), and you can eat them. Enlarging at the farmhouse door
  (`farmhouseDoor`, `enlargePen`, `penUp`, op `penup`, `pastureUpCost`) widens the paddock (`pastureR`: 6.5, 8, 9.5 m).
  The grass keeps off the paddock and the farmhouse, not off the whole square the building stands in (`penFoot` in
  `structFootAt`, `mdwRedo`); which beasts are led and which penned reaches friends with the mobs (`encMob`,
  `pupEntry`). AI realms build none (it is not in `PRODUCER`).
- **edits136: the bakery** (#80, the realm ladder's second rung of food: "a bakery, if they have some grain"). A work
  building, `bakery` (30 wood, 15 stone and 10 grain, one baker): a plastered bakehouse with a brick oven against its back
  wall (laid courses, `surf` 1, as its red would be painted as boards) and the flue up through the roof. `runWork` bakes
  your flour into as much bread (2 flour, 3 days of food, into 2 loaves, 6), or with no flour grinds grain by hand into
  half as much (2 grain into a loaf): a farm's grain feeds half as many again through a bakery and three times as many
  through a mill and a bakery. The oven is an `oven` station, a fire you can bake at (`nearFire`), named over it
  (`STATION_NAME`). The chimney's plume (`s.plume`) joins the town smoke (`smokePick`) while the baker bakes or grinds
  (`plumeLit`; another's bakery, whose day this page does not keep, always smokes). The farmhouse and the bakery get their
  pictures in the list of works (`ICONS`). A fix for every building: the grass under one raised near you is laid again at
  once (`mdwRedo` in `buildStructMesh`), where it grew through the floor until the meadow's slow round came to it.
- **edits137: the farmhouse and the bakery in the build menu.** edits135 and edits136 put them in `WORK`, `ICONS` and the
  district list but not in the menu's own list (`WSEC.work`), so no card showed for either and they could not be built from
  the B menu. The farmhouse goes under Gather after the farm, the bakery under Make after the water mill.
- **edits138: contentment** (#80, the owner, 24 December: "If that score drops below 25, the citizens will not fight, nor
  the soldiers. Above 25%, and they will both fight, but not at full capacity... Above 50%... The soldiers and citizens will
  fight against attackers and will defend the land"). Every realm has one number from 0 to 100 (your court's `mood`, an AI
  realm's `F.md`, a friend's from their presence, `moodOf`) in one of three bands (`bandOf`: below 25 none fight, 25 to 49
  weary, 50 up full; `CONTENT_REFUSE`, `CONTENT_FULL`). Once a game day it moves 30% of the way (`CONTENT_RATE`) toward
  its aim (`contentAim`: 60 plus the census `contentParts`, each part a ratio to the realm's people so a hamlet and a city
  live by one rule): stores (days of food, `MEALS`, its variety, `MEAL_GROUPS`, the purse; hungry -20 and the aim capped at
  35), wars (-4 a war, three at most, and -4 with an enemy army at its fires), battles (`F.wl`, wins and losses from
  `battleWon`: a fire taken, an army broken, a siege failed, a raid beaten off; 2 a win, -3 a loss, fading x0.85 a day),
  rule (your taxes, `TAXES[].mood` now 8/0/-10/-24, and the Chancellor; Crushing caps the aim at 15), room (the land of its
  fires per head, and -3 for each of your people without a roof, `newcomerRoom`), leisure (places in its `COMMUNAL`
  buildings and a town's chapel, cathedral, market hall and guild, `TOWN_PLACES`, per head, half where the keeper's post is
  empty, and +1 for each of the four `LEISURE4` kinds), spending (what stands for war, `WAR_BUILDS` and 6 a man under arms,
  against what stands for the community, `buildValue`, `TOWN_VALUE`) and pay (-6 unpaid). Who fights: `armyWill` (0 in
  band 0 or unpaid, `WEARY` 0.8 in band 1, else 1) and `willing` drop a soldier's foe each frame (rulers, the kingsguard,
  duellists and outlaws always fight), `willMul` weakens blows and arrows in band 1 (`hitMult`, `shoot`) and morale holds
  10 less; armies come home and do not march in band 0 (`marchFor`), the unseen battles, raids and sieges are weighed by it,
  and in an unseen siege a walled fire's people count a fifth of a soldier each (`militiaAt`). Your people (villagers)
  take up arms (`militiaStep`, `m.armed`, bit 512 to friends) against a soldier or an enemy at war with their realm, four at
  most to a foe, only inside their own walls (`beyondWalls`), and drop them outside; an armed one is no civilian. Pay: half
  a coin a man a day (`ARMY_PAY`, `menOf`), yours 25 times a day from your purse then the bank (`payTick`, `colony.payDebt`),
  over two days owed and `colony.unpaid`; AI realms pay from their treasury, then by selling stores they can spare
  (`contentDay`, `F.up`). AI realms declare no war in band 0, make peace sooner below 50 and build a chapel when unhappy.
  Four buildings (Leisure in the build menu): the Chapel (one keeper), the Library (one keeper; Intellect, `STATS` `int`,
  6% more from every workplace a level, `runWork`), the Flower Shop (one keeper) and the Statue (none); the chapel, library
  and flower shop widen the claim like the school. The Realm tab shows a Contentment card (`contentHtml`: the bar and the
  parts, Pay only while unpaid); the HUD number and the court's bar take their band's colour (`BAND_COL`); one feast a day
  (`C.feastDay`); the map's number is the same one (`realmMood`). Online: an AI realm's `md` and `wl` go out with the
  realms (`facSync`) and are saved; a ruler's presence carries `md` and `up` (sent as null when paid: presence is a patch);
  a guest's court turns its own day (taxes and mood) once a day (`guestCourtDay`: the host's clock moving it back over the
  turn does not turn it again), and riots and rebel houses wait for the host. Found by the review: villagers arm only inside
  real walls (`inWalls`: a realm wall or a walled town; a village has none), never against a captive, a jailed or yielded
  soldier or a duellist, and count again when their foe changes (`m.milE`), so four at most stay on one foe; a raid is
  recorded once (by `raidTick`); AI realms carry a pay debt (`F.pd`) and go unpaid only past two days owed; a realm lit
  again after it fell begins at 62 with no record (`foundRealm`), and a throne taken keeps its people's mood (`becomeRuler`);
  records keep fading for fallen realms; the face follows the rounded number; the map's plates show the realm's number on
  its towns too; and a building with no jobs (the statue, the barracks) no longer promises any when built. Lighting,
  relighting or taking a fire while your realm has fallen (`realmGone`: its last fire out, not only given up) founds it
  anew, and the host clears a guest's fallen realm's record when its 'realm' frame comes; a far realm's great host owes
  no pay (it lives off the lands it crosses); and a worker hired from another realm, which a friend's page knows only by
  `hiredFrom`, is no citizen and takes no room.
- **edits139: the War Room** (#80, the owner, 20 December: "The war room will be something that contains a map. And it's
  where you're going to plan out how your troops will fight and attack a certain land or area ... And then you ship your
  troops. You walk with them. Or not. And when they arrive, the war begins. Or the person can meet them halfway ... The
  fight should be as balanced as the stats make them out to be."). A Work building with no workers after the barracks
  (`warroom`: stone 60, planks 30, iron 10; `BSIZE` 9.5 x 7.2, hp 420), needing a barracks and a Town Square of the realm,
  one a realm (`wrNeed`: in the build menu's lock, where it is placed, and on the host's 'build'). The model (`buildWorkMesh`
  `t==='warroom'`, its icon in `ICONS`): a stone hall 8.2 x 6.2 m round a map table 3.6 x 2.4 m (solid), banners in the
  realm's colour, a chandelier, a hearth and weapon racks, 3,990 triangles; the table's top is its own mesh (`s.mapTop`,
  `wrTopMat`: the game's toon material with a 256 x 170 canvas of its own, parchment until the war table is first left, then
  the middle of the world map as it was left, `wrTable`; the material is in the prewarm list). E inside the hall within
  4.5 m of its middle (`wrAt`: `insideBox` with `s.inner`) opens the world map as the war table (`wrOpen`: `#mapview.wr`,
  the panel `#wrp` in the legend's place, zoom 3; the world runs on): click an enemy fire for the target (a ring), the land
  for up to `WR_MARKS` 6 marks on the way in (dry, discovered, short of the town's edge, the whole way at most `WR_LEN`
  6000 m; a mark clicked again comes off), or an enemy army coming at one of your fires to meet it; the foot and archers
  on two sliders (`#wr-fs`, `#wr-as`), when the war starts on two tabs ('On arrival', 'On my word'), the odds as a bar (its
  title the percentage), the time to arrive (`wrEta`), and '⚔ March' or '⚔ Meet' (`wrSend`); your armies in the field below
  with ⚔ Attack for those waiting and ↩ home (`wrList`). The draft is kept in `colony.wplan`. A plan is carried out by
  `warPlanDo` (alone; online the host's `hostReq` op 'warplan', a guest at most once in 4 s, `F._wrT`): at most `WR_OUT` 3
  armies out, n >= 6 from your host, `marchFor(fac,from,to,n,ar,o)` and `raiseArmy(...,eng,o)` taking the War Room as where
  it forms (`o.quiet`: no march note; `o.to`: the first leg; `o.stay`: no leg), and the troops walking with you joining it
  (`wrHand`: none vanish, none appear). An army walks its marks a leg at a time (`a.way`, `a.wpI`, `wrLeg`); at peace it
  declares the war when it comes within the town's edge (`armyReach`+60, `a.decl`) and then lays siege; on your word it
  stands in ranks at its last mark (`a.hold`, `a.staged`, ⚑ on the war bar) until E by it (within 30 m) or the table's
  ⚔ Attack sends every army waiting at that fire (act 'go', the war declared then); ↩ (act 'back') brings one home. The
  defender sees it from the start: the march note, the war bar (a gold border while at peace, `.dl`), the line on the war
  table. Meeting: an army sent at a meeting point across the other's way (`wrMeetPt`, `a.meet`), chasing it within 150 m and
  declaring war at 90 m; an AI realm meets an army coming at it when its field odds are 0.6 or better and better than its
  walls' (`aiMeet`, each army judged once, `a.aiSeen`), attacks only with siege odds of 0.4 or better, and makes no peace
  with a player's realm while an army of either side is out against the other (`warBusy`; peace between two realms the AI
  rules is as it was). Arms count for every realm (`armsOf`: yours from
  Strength and Tactics; a friend's sent in presence, `pr.ar`, kept as `F.ar` within 1 to 2.5; an AI realm's by its capital's
  tier, +15% / +10% a level from tier 6 and 9), in sight (a soldier's toughness when made, every blow) and out of sight
  (`fieldK`, `fieldLoss`, shared with `armyTick`; at a siege the defenders' blows are shared among the armies at the walls);
  the odds are 200 seeded replays of the same reckoning (`fieldOdds`, `siegeOdds`, `mulberry`, `oddsSeed`), so the same plan
  always shows the same. An army's archers take the rear ranks, and an army standing keeps its ranks about one still point
  facing its target (`a.H`); both sides of a battle are drawn when either is in sight. Online: an army's wire has two more
  fields (`armyWire` e[12] flags: 1 hold, 2 war to declare, 4 staged, 8 meeting; e[13] the army met; `mirrorArmies`), a
  troop sent with an army stops being a troop on guests' pages (`pupEntry`), and a new host keeps a waiting army waiting and
  a meeting army meeting (`becomeHost`). An army sent from the table forms in the open before the hall's door (`wrMuster`:
  12 m out, or on another side if that is water or built on) with the troops walking with you (`wrHand`, within 80 m;
  while you stand in the hall at the table, those in the hall with you stay with you: you stand in their way to the door); it knows its hall (`a.wrFrom`, `wrHall` while within 60 m) and none of its
  men steps into it: a place inside is moved out (`inHall`, `offHall`; `s.inner` is the box of the hall's outer walls, the
  room 0.42 m in), a man inside walks out by the door first, and one shoved into its walls is put back out. An army at a
  stand ranks about its way's end facing its target (`armyStand`), and one made at a stand is made in its ranks. In sight
  (any army): a man of an army is caught fast when he gets no nearer his place (pushed into a rock by his fellows and out
  again, he moved and went nowhere, so he never looked for a way round); the army stands where its men stand, each counted
  by how near his place he keeps (`m.slD`: a few men caught on a rock no longer hold every man's place back); and a wall in
  its way (45 m ahead) of a realm whose gates let it through (its own, or one not at war with it) is gone round by that
  realm's best gate (`armyGateWay` once a second; `wallOn` finds the wall; the way to the gate is searched by the streets
  as any way is, `astarGen`; the rest of the way rides on it, `route.gw`, and is followed once the army is 2 m through the
  gate, `route.gt`: beyond the ring by 2 m, `gt.c`, the ring being round, so a way that runs on round the ring inside the
  wall is taken up too; rejoining its way where that saves the most walking). An army's way is found across country, through
  the walls of realms, and out of sight it is still reckoned through them. Held fast in sight (5 s no nearer the next point
  of its way: ranks against houses, a War Room's men behind the houses of your town, whose way out starts at the market
  square), its men break ranks for 12 s and each makes for that point by himself (`a.loose`, `a._st`); held again while they
  do, the point is passed over. Any walker: one let go at a gate (`m.via`) who comes back to the same wall from it within
  4 s counts as caught fast (`m.viaAt`), so he looks for a way round instead of going to and fro between the gate and the
  wall; a man of an army keeps his way round while his place moves on with the army (it was thrown away once his place had
  moved 3 m); and a man of an army whose search for a way has failed three times running (`m.jam`) counts as caught fast, as
  a villager does (moved on when no one is within 60 m). Found by the review: at the table E is the table's (a barracks' recruits by it, or a fire's
  fuel, no longer take E first); the word by a waiting army goes last, on the first key no other action has (within 30 m of
  an army waiting at its muster it took the fuel store's E, and E there was war); an army waiting for its word is timed by
  its way to the town as if the word were given (it read 0, close, and the battle music played as long as it waited); on the
  table a click counts the nearest fire under it, only within the longest way (`WR_LEN`: one beyond was planned and sent and
  no army left), a click by the target beyond its reach and 60 m is a mark (at the opening zoom a fire is 144 m across the
  click: the mark cleared the plan), and another fire clicked keeps the marks that still serve it; a slider let go gives the
  keys back (ESC and M); and an army sent to meet another from inside its walls keeps its way out by the gate while it chases
  (`!route.gw`), and in sight does not fight across its own realm's wall (`meetWalled`); and an army that reaches the end of
  its way to a gate (6 m beyond it) takes up the rest of its way there and then, in sight or not (it waited to stand 2 m
  beyond the gate's ring: in sight a War Room's mark was passed over at the gate, an army going home was home at the gate,
  and thirty men in ranks facing a target straight out from the gate stood just past it for good).
- **edits140: a realm's tall wall where a road runs along its ring** (the fault found while the War Room was built; the
  owner, 25 December: "Fix the wall gaps"). A town's roads keep clear of every town by its size and 14 m (way23Gen's
  `avoid`), and a town seat's tall wall stands at its size and 14.9 m (its claim is its size and 16, the ring 1.1 m in), so
  a road going round a town ran right along the wall's line, and wallsGen left every stretch the road touched open as a
  road gate (`onRoad(x,z,2.5)`, one every 6 m): seed 4242's town at the start lost 106 of its 260 stretches, with 37 road
  gates; five worlds kept 71-89% of their tall wall. Now `wallOffGen` works out each tall ring's moves before it is laid:
  a stretch that should be wall but lies on a road is moved in by the least whole metre that clears the road (`wallSpot`:
  off the road, dry, the realm's own land, clear of a town's works, of a building and 1.6 m, of a stair or ramp and of any
  wall already standing), at most `wallRoom` (10 m; a town seat's never within 2.5 m of the town's works, a square-built
  town's by the side of its square it faces there; a small fire's 30% of its ring); where no move in clears it (the road
  just inside the line and the town's works near) it is moved out by the least half metre, up to `WALL_OUT` (2.5 m, onto
  the realm's own land or land no realm holds); a stretch no move clears is a crossing (`kind` 2), the road's gate as
  before. Its neighbours bend to meet it (`WALL_BEND`, 0.8 m a stretch, round the ring both ways twice; a bend in never runs
  on through a stretch moved out, nor out through one moved in), each stretch bent further than its own move tried there
  and brought back half a metre at a time where the spot is taken. Where the road passes between two neighbouring
  stretches (the one moved in past it, the next out) one of them, the one whose place on the ring is on the road, else the
  one moved in, is left open as a crossing too: a realm's gate is passed straight across the ring (armies and walkers take
  it by its angle and its distance from the fire: a gate set along the ring where the road ran between the two left an
  army waiting at it for good). Beside a crossing, a bar against animals closes the band between the ring and the end of
  the moved stretch (`wallBars`). Each stretch where the line bends is one straight piece from the point before it to the
  point after it (`wallVert`, `wallBent`), reaching past each by 0.15 m and, where the wall turns there and the next
  stretch is wall too (`wallJoin`), by as much more as closes the turn's outer corner. A planned gate in a bend stands in
  the bent line, none where the bend is a crossing; no stair is put where the wall bends (`wallFlat`). A ring with no road
  along it is laid as before. Walls are not saved (worked out again on load from the roads and claims), so every world gets
  this, old ones too, and no world version changes. Five worlds now keep 95.5% to 97.4% of their tall
  walls (71% to 89% before), no open run longer than 6 stretches. Left as they are: a realm's inside (`inWalls`, `beyondWalls`) is still its ring, so the band of road
  outside a wall moved in counts as inside; and the roads themselves, which could aim each spur from the gate it leaves
  and keep beyond a town's ring, would be a new world version.
- `edits141.py` is a sharp picture on a machine whose own work is the limit, and fewer calls to the graphics card (the owner, 26
  December: "I also want it to not be laggy, not buffer", "I don't see the quality of the game going through the roof"). The live
  page's frame reports from an Apple M1 showed it playing at level 6 of the drawing sizes, 800x451 stretched over a 2880x1624
  screen, though its card had drawn the opening at level 2 in under 13 ms: the steps (`qualityTick`) took every late frame for the
  card's, and there the late ones were the game's own work. Now a frame whose own work explains its lateness (`own`, with 3 ms for
  the browser, over a sixtieth; the drawing calls count up to 8 ms) says nothing about the picture; while under a quarter of the
  others are late the size goes no more than two steps under the one the card was timed at (`QUAL.base`), comes back up to it on
  their word, and past it only when nothing is late; where most are late a step that brings nothing is followed by up to two more.
  The size is remembered under a new key (`realmstead.qual2`, "level,base"), so every machine is timed afresh once. `glThin(gl)`
  (WebGL 2 only, `GLT.on`) remembers what each vertex array holds and leaves out the calls that only set it again (three.js r128 sets
  every attribute of an instanced mesh at each draw): some 1,700 of a frame's 3,900 calls, about 50 left. The frame report also says
  which build it is (`b`, from `@@BUILD@@` in build.py), the picture's own time (`pic`, `pic90`), how many late frames were the work's
  and the picture's (`nw`, `np`), the timed size, the draws and triangles, and the longest parts of a frame (`seg`).
- `edits142.py` is the picture gathered over frames at the screen's own pixels (the same). Each frame has long drawn the world a
  fraction of a pixel off the last; now thirty-two such frames are gathered into a picture of the canvas's own pixels (two to one and
  5.2 million at most) by `fxTAA`, rewritten: each pixel takes this frame's samples by their nearness and keeps the rest of what it
  had, held to what stands round it now so nothing leaves a trail. Drawn at a quarter of the pixels it keeps 72% of the edges of the
  whole picture, where the browser's stretching kept 41%. The order of a frame: scene, water, corner shading, glow, `postFinal` into
  `POST.ldr` at the drawing size (`POST.pr` pixels to one), `fxTAA` into `POST.h1` at the canvas's, `fxShow` (edges crisped) to the
  canvas. The four largest drawing sizes are gathered (`POST.gather`); the three smallest go straight to the canvas as before.
  `POST.reset` starts the picture afresh. The canvas no longer has four samples a pixel unless the effects are off at load (`FXOFF`).
  What moves by itself is told from what stands still by the picture's fourth channel: 1 still, 0 moving by itself, 0.25 the player's
  own figure. Materials for it: `rigMov`, `vcMov`, `beastMov`, `GEAR.colMov`, `SHOTM`, swapped in while `R.mov` (set where a figure is
  posed: `animRig`, `animModel`, the beasts and the dragon); particles, birds, boats and carts likewise. An opaque material's opacity
  changes nothing else, and shares its shader. A new thing that moves by itself needs its material swapped so, or it goes half
  see-through on the move (as people did on the live game until this).
- `edits143.py` is your place in the world, with `parts/climb.js` (the owner, 26 December: "a tycoon that genuinely feels like there is
  a lot of social mobility and upward mobility for the player to navigate ... even if you're starting at the bottom with nothing. You'll
  be able to figure it out"; design: `docs/superpowers/specs/2026-12-26-climb-design.md`). Seven steps, `STEPS`: Stranger 0, Hand 3,
  Freeholder 8, Burgher 18, Notable 34, Noble 58, Sovereign 100 points, counted from what you have done and hold in six ways of life
  (`WAYS`, `standWays`: work, trade, land, service, war, renown, each with the most it can bring), so there are as many roads up as ways
  to play. `myStep(now)` gives the step (kept a second in `STAND`; set `STAND.at=-1e9` to have it worked out again), `standTick`
  tells you of a step up once. The chip under the goal (`#stchip`) shows the step and how far the next is; L opens the page (`#place`,
  `renderPlace`, `wayRows`): the seven steps as a stair, each way with where you stand and what brings more. People treat you by it:
  townsfolk nod, dip or bow and say a word as you pass (`greetTick`, `greetKind`, `greetHold`, `greetBend`; only the twelve nearest the
  camera, who wear a lent figure, once a day each, one every 1.1 s; a bend is laid on after the animation and taken off before the next
  frame, `greetRise`: r128's mixer writes a bone only when its value changes), soldiers dip at most, kings nod, an unhappy realm does not
  greet; shops ask a smaller margin (`mg`, 12% down to 2%). Each player's own page works out their step and their townsfolk's greetings.
- `edits144.py` is shops of your own, with `parts/shops.js` (the same). Any counter in a town can be bought, from a market stall for the
  pay of one job (25 coins in a village) to a tavern (`SHOP_WORTH`, times `SHOP_CITY` by the town's size); the library and school are not
  for sale. Who holds which, and its size, is the world's: `SHOPS`, place key (`shopKey`: whole metres of the house or stall) to
  `{o: owner, lv: 1 to 3}`, saved with the world (`shops`), kept online by the host (`shopReq` for a guest's `{op:'shop',k,lv}`, sent out by
  `shopSend` when changed and with every full send; a claim refused sends it at once). The till and stock are the owner's own:
  `colony.shops[key]={lv,t,st,at,w}`. The till fills with the world's time (`shopSettle`: `shopTake` a day until `shopCap`, two days'
  takings, three from the second size), whether you are there or not; goods you grow or mine (`SHOP_GOODS`) sell from its shelves at twice
  their value on top; it shuts while you are at war with the town's realm or its fire is out (`shopShut`). How many you may hold goes by
  your step (`shopLimit`: 1, 2, 3, 5, 8, 12, 20), and shops bring points (`tradePt`), so work buys a stall, a stall brings standing, and
  standing another shop. At your counter E takes the till, G stocks it, L opens its ledger (`openShop`, `renderShop`, `#shop`: three
  sizes, till, stock, the trades, sell at 70% with a second click); at another's or one for sale E and G are the trades and L its price.
  `shopAgree`, twice a second, makes the world's list and your records agree: a shop another came to first or the town has built over is
  paid back whole, a claim the host has not heard is asked again, one with no record gets a new one. Seen from the street
  (`shopDress`, `shopLook`, within 90 m, one put up a tick): your colours on the counter and a flag; a striped awning; gilding, lanterns
  and a second flag. The flags fly in the town flags' own batch (`shopFlags`), a coin turns over a till of yours at least half full
  (`shopCoins`), half of the strolls in a town with a held shop go by it and pay (`shopStroll`, `shopCustomers`), the name plate says whose
  it is or its price once you could pay (`shopPlate`). Path goals `stall`, `grow` and `shops`; a friend's step stands by their name
  (`stepMark`, presence `st`). A town's layout replaces `c.houses` and `c.stalls`, so `shopList` keeps its list only while they are the same.
- `edits145.py` is what things are made of, close to, with `parts/surface.glsl`, `parts/fire.js` and `parts/bits.js` (26 December: "I don't
  see the quality of the game going through the roof with every prompt update"). **Walls** (`claySurface`, `clayWeather`, now in
  `surface.glsl`): limewash is one even coat; hairline cracks run between uneven plates (`plates`), and where `limeOff` is over 0 (more near
  the foot and in the older streets) the lime is gone in shards and the rubble shows, with the lip's shadow; the picture's brown blots are
  gone. Tiles: the green painted on the picture takes the tile's clay, each tile its own tone, dark moss in clumps and laps. Any upright
  tile-coloured face is brick, in 7.8 cm courses (chimneys). Rain and splash are thinner. **Fire** (`fire.js`): `FLAME.outer`/`inner`, two sheets
  that turn to the camera, three torn tongues each; `EMBERS`, sparks for the eight nearest fires in one drawing, placed by the clock in the
  shader (`embersTick`); `MOVBLEND` is the blending of whatever moves by itself, so the gathered picture (edits142) does not smear it. A
  flame keeps the size it was built with (`userData.b`: an oven's was drawn as big as a campfire's). `SMOKE` takes a size and a glow a
  plume; `firePlume` gives campfires and realm fires one. **A blow's bits** (`bits.js`): `burst(x,y,z,colour,n,kind)` makes splinters, chips,
  sparks, coins, drops, leaves, clods or dust by its colour (`BITK`), quads in one instanced drawing, lit by the hour and your lantern
  (`bitLight`), nothing sent while none fly. **Towns**: shop fronts have the houses' beam, stone course and doorposts; grass along a wall is darker;
  flags let the sun through; straw hats have a brim, a crown and a band; well water is dark; the trees of streets, gardens and orchards are
  the forest's own (`townTrees`, laid out by `forestSync` with a town's `decor` and `outsk`, the kind by the land's biome, each scaled to
  1.5 m of crown), and so is what grows in the kitchen gardens' beds (`row`). **The greens** of grass and leaves are drawn toward olive and
  their brightest held back in the last step (`postFinal`); other colours are as they were. And a player with no realm can build a campfire
  again (`tryPlace` read the colour of a realm that was not there, after the wood was paid).
- `edits146.py` is the clouds, with `parts/clouds.glsl` and `parts/clouds.js` (same message as edits145). They were a photograph of a sky
  stretched three to six times its size and lit alike at every hour; now they are heaps of real depth. `clouds.glsl` marches a ray for each
  place of a map of the whole sky by direction (along it the way round, up it the sine of the height to the power `CMV`): `rise` is where the
  heaps stand (`tR`, sixteen layers of a land of 38 km that repeats), `dens` a heap (flat foot, round body, billows, ragged edges; under 0 it
  is about how far off the cloud is, and `SF` how much of that is safe to step), then the light: six longer and longer steps toward the sun
  and three bounces. The map keeps the sun's light, the sky's light, the clearness of the air and the cover, so its colours are given when it
  is looked up (`uCL` for the sun's or the moon's, by the hour) and change with no redrawing. `clouds.js` (`CLD`, `cloudTick`) draws it a
  strip of four columns a frame (4096 points), three maps going round, one fading into the next (`uCk`), each drawn for where the sun will
  be while it is seen (`lead`); wide strips when the hour jumps. 4096 by 1024 while the picture's quality is 0 to 2, 2048 by 512 under
  that. `cloudMap(d,turn)` in the sky's shader and in the water's `skyc` looks it up, so the water shows the same clouds. A heavy sky (`ov`)
  fills the gaps between them with grey and leaves them their depth. A star behind a cloud is not drawn. The noise is `art/cloudn.webp`,
  made by `art-tools/clouds.py`, in place of `clouds.jpg`; without WebGL2 the sky is clear but for the heavy layer.
- `edits147.py` is what stands near you, with `parts/nearby.js` (26 December: "I also want it to not be laggy, not buffer"). Two things
  kept the game from running evenly. A shape's points go to the graphics card the first time it is drawn: the first sight of a great
  capital sent 77 MB in one frame. And every town of the world was made at the start and kept (363 MB of points), and made again whole
  in one frame when a gate broke (0.47 s) or it changed hands.
  A town has a shape only near you now: made from `TOWNR.m` (300 m) before it can be seen, a slice a frame (`meshJobsTick`), let go
  `TOWNR.gone` (260 m) beyond that. `c.bare` says it has none, or not all of it yet; its people, walls, trade and owner are not in its
  shape and go on without it, so nothing but drawing may read `c.mesh`. `buildCityMesh(c)` only names it (`townNamed`) and asks; one you are
  set down beside (a start, a load, rising again: more than 50 m in a frame) is made at once (`townNow`). Made again, a square whose parts
  are the same (`partsHash`) keeps its mesh, and the old shape stands until the new one is ready (`townSquares`).
  `sendMesh(m)` hands a mesh to the card ahead of its being seen, about `SEND.mb` a frame (`sendTick`), with an empty range drawn on one
  point of nothing; a great one goes a kind of number at a time. The scene is looked through too, for shapes never drawn. A piece of land
  is handed over before it is put in place (`handOver`), but not one made again beside you (`landBeside`): a hole shows as you dig it.
  Town and castle shapes are joined the same way (`mergeIdxGen`; `castleGeo` for a castle) and keep normals and colours as bytes
  (32 bytes a point, not 48). This three.js reads such numbers as they lie
  (`getX` gives 0 to 255), so a test that reads them calls `__townsAll()` first, which also makes every town's shape and keeps it.
  A village's smoke seen from 160 m and more is drawn denser, up to twice at 400 m: it had faded to half of what it was made, and it is
  how one who starts with nothing finds the first village.
- `edits148.py` is how the land looks, near and far, with `parts/ground.glsl`, `parts/leaf.glsl` and `parts/farland.js` (26 December: "I
  don't see the quality of the game going through the roof"). The map's colours (`PALS`) are a chart's, and stay as they are: the ground's
  own code (`LAND_GLSL`, now in `ground.glsl`) reads from the colour what the ground is and gives it that thing's look. Sand is combed by
  the wind (`comb`: ripples 18 cm apart over swells of 2.7 m), redder here and bleached there, with stones where it has blown away. Yellow
  grass is straw (`dryK` how dry, `grassy` its colour; the blades use the same two, `DRY_GLSL`). The lap of a rock face is broken stone, not
  pink earth; red rock is rust, in beds that run level round a hill. Blades are darker at the root, and the lawn past their reach
  (`MDW.tint`) has their colour and their tufts. A card of broad leaves shows its picture twice each way near you (`leafTex`), so a leaf is
  a hand's width, and a crown's green is a leaf's (`leafy`). A cactus is dark down its grooves (`dye`).
  The far land (`FARL`) has 37,632 points for 20,161; those nearest the water are drawn onto the shore itself, where it had flooded and saw-toothed
  it; colours, light and the rest are bytes. Each point also carries how far it stands over the snow line (`over`, 40 m to 1) and the woods
  there (`wood`: the crowns' colour and how much they cover, `woodCover` from how `genObjs` sows trees). Its material sets `FARLAND`
  for the ground's code: gullies on far slopes (`vnd3`, turning the light before rock and snow are chosen), snow by height, and crowns past
  `uWoodR`, the reach of the last far trees, so a forest goes on to the horizon.
  The air (`HAZE_GLSL`, and its copies for the water and the smoke) is thinner and takes red before blue, so far hills go blue, not milky; it
  closes altogether from 2.5 to 3.1 km, where the land ends. The distance blur begins 70 m past what you look at and is never more than
  two thirds (far land had been a watercolour). Cost: 4 to 6 in a hundred more to draw a view of open land.
  The lawn between blades is lighter the more it is looked down on (`uGF.w`, by the angle to the camera), as the blades standing on it are:
  close by it had shown as dark holes, and lightened everywhere it made a pale band where the blades end.
  Your shadow stays with you as you walk (`shP`, `shD` in `fxTAA`: a place whose ray to the sun passes through you takes 0.6 of each frame;
  gathered like the rest of the ground, it had all but gone). Your own figure takes 0.55, for 0.45.
  Leaves in the wind need no such thing: at a real 60 frames a second a crown 9 m off keeps 0.99 of its edges. The wind runs on the real
  clock (`performance.now`), so where a frame takes two seconds to draw, as in a test's pictures, leaves leap and look smeared.
  The cloth of a realm's wagon flag made a shader the first time one came by: `warmKinds` makes it behind the loading card. 16 of the 22 bots
  and 57 test files were replayed with drawing on, draw calls left out and every shader logged; it was the only one still made in play (the page
  ran out of memory before tour, safety, folk, death, save and perf).
- `edits149.py` is the way up never waiting (26 December: "a lot of social mobility and upward mobility for the player to navigate ... even
  if you're starting at the bottom with nothing"). `tests/climb/run.mjs` plays the path from nothing with a clock on every reward, and each
  thing here is a place where it stood still. A goal may have `wait()`: while it is true (a dawn, a subject your scholars are at, settlers on
  their way) `curGoal()` passes over it, and it is marked and paid the moment it comes. Marking and paying are for the current goal only
  (`pathTick`), so goals met early are paid one after another as they come up.
  From the second fire on there are three chapters: Plenty (works, homes, a first sale, learning, people and their contentment), Riches (five
  shops, one made the finest, the workshops, then the City Center) and The great game (a rival outgrown, a war room, steel, an army of 30).
  What earns comes before what costs. `workGoal` is a goal for a building, `craftGoal` one whose subject comes first (`firstLack`): its key is K
  and its name "Learn X" until you know it; `tt` is its name in the list of chapters. Goals have `when` too: a mine, a clay pit and a kiln are
  asked for only where your land has rock or red clay (`landHas`, looked for every 3 s). `tally('sold',n)` counts what you sell.
  In a realm a player rules every workplace has one pair of hands before any has two (`assignJobs`); other realms are as they were. A
  player's mine wants rock within 80 m and digs the iron and coal within 80 m (`madeNear`, `oreAt`; land already made only); other realms' mines as before.
  `homeFire()` is now the nearest of your greatest fires (what is built or raised at home), `myNearFire()` the nearest of any.
  A pouch dropped on a face too steep to stand on, or a ledge of one, lay out of reach for good: 14 of 14 tried on the hills of world 4242.
  `pouchFoot(x,z)` rolls it down as you would have slid, to ground one can walk or swim away over (`pouchShut`: 40 m of it or 700 cells).
  The glow of "Choose a gift" is a fading one, not a growing shadow (that is painted again every frame): what moves on screen without end
  may only be faded, moved or filtered.
- `edits150.py` is what things are made of, from photographs (27 December, with six pictures: "a lot of these things look very fake and plastic",
  "the black outlines on all the textures when you're standing in the nature biomes", "a little bit less grainy and noisy", "the side of a log
  should look like a tree that got chopped down"). `art-tools/photos.py` bakes CC0 photographs (Poly Haven, ambientCG) into the art's layers: laid
  stone, rubble, lime, tiles, pine boards, cut log ends, barks, cloth (17 layers now, `ground2.webp`), and prints their mean colours (`TMEAN`).
  Run it again only with the old art taken from git: it starts from those files.
  Black rims: the leaves had lain on black, so each smaller copy of the picture was darker. They now lie on their own colour, spread out past
  their edge. Grass far off had been darkened by that very fault, so the blades and the meadow take a factor by the size of the copy read instead.
  Timber (`wood.js`, `wood.glsl`) is laid by the piece, not by its place in the world: `woodPart` gives each point where it lies on its own piece
  (`cutU`, `cutV`, the spare bytes beside the colour and the normal; the kind of cut is in `surf`, 2 to 2.5), so the grain runs along every
  beam, wide sides are boards with gaps, a barrel has staves, an end shows its rings and a log has bark. A part may ask: `surf` 2 along its
  longest side, 2.1 upright, 2.3 level, 2.25 a log. Shapes made without `merge` (`castleGeo`, `shadedGeo`, `joinGeo`) keep the old mapping.
  The picture at the sizes a laptop's card settles at (4th to 7th) is gathered over frames like the others, on a canvas of 1.4, 1.25, 1.1 and 1
  dots a point (`outK`), and surfaces are read twice aslant there for six times (`texSharp`, `anisoK`): before, the small picture was stretched
  by the browser, its edges jagged and crawling. The view creeping by a tenth of a dot changes the picture a sixth of what it did.
- `edits151.py` is the air (27 December: "atmosphereic haze", "volumetric clouds and lighting"). `air.js` is the haze, one text (`airGLSL`) for land,
  water, smoke and the far land: a far thing fades into the very colour the sky dome has in that direction, so a ridge melts into the sky beside it; 0.0005
  a metre (`LOOK.haze`: nothing to see within 40 m, about a fifth at 500 m), more at dusk and in rain, all sky by 3100 m where the land ends. A low mist
  (`LOOK.mist`, `uMist`) lies over water and valleys at dawn, thick some days and thin others, and a little in the evening.
  `beams.js` is the sun's light in the air: `fxAir` walks each view ray through the sun's own shadow map over 56 m at a quarter of the picture's
  size (18 to 28 steps), so shafts stand between trees, by towers and through windows; it is laid on in `postFinal` as far as there is shade about it
  (`LOOK.beam`), at every drawing size. It takes the place of the old rays, which cost eighteen reads a dot and showed only at the largest sizes.
  Nothing is drawn while neither light shows. The dots' order in the corner shade held six of sixteen places twice and six never, which left blotches: `BAY` has each once.
- `edits152.py` is the furniture (27 December, with six pictures: "find a good packet for internal furniture ... make sure that these things don't clip
  anymore", "the chimney that clips through the ceiling, the chest that doesn't open right"). `art-tools/furniture.py` takes CC0 models from Poly Haven,
  slims them (Blender's Python module), works out each one's own shade and lays them all on one sheet: `furn.webp`, `furnn.jpg` (light and bumps), `furn.bin`
  (shapes), `furn.json` (37 kinds, their sizes). Run it for one piece with the last run's folder as the last argument; the rest are copied.
  `furn.js`: `furnMain(h)` lists a home's large pieces (bed, wardrobe, table, chairs, chest and lid, shelves), `homeFurn(h)` adds the small ones at the
  first place of several that is clear; both are worked out from the house, never saved. Sizes are constants (`FSZ`), so a town's bumps do not wait for the
  art; a test holds them to `furn.json`. Everything that needs a place asks the list: bumps (`furnBumps`, marked `fx`), stations, seats and beds
  (`homeSt`), windows (`homeWins`: no window behind a stair, a loom or the mantel), and shade on the floor.
  Pieces are drawn as copies of one shape a kind (`furnTick`), only for your own home and for homes whose room you can see through the door.
  A chest is hollow, its lid a piece of its own turning on its back edge (`LID_OPEN`), at home and in the wild.
  The hearth is a recess with logs, ash and embers (`hearthParts`), flames of `fire.js` in the four nearest (`hearthFires`); its chimney breast runs through
  every storey to the roof.
  Someone asleep lies under a quilt made from the bed's own blanket (`coverShape`: its cloth cut finer and raised over a body), the figure's covered
  parts drawn in (`bedRig`), hat, apron and load off (bones of their own now). Children have no bed yet.
  Corners: the shade painted indoors and the one the picture works out lay on top of each other; `uShade` shares it out. The picture's own (`fxAO`) reads
  each depth at the middle of its dot and evens out along the surface, so walls seen at a slant have no stripes.
- `edits153.py` (**water only where water is**; `dry.js`; the owner, 27 December: "when I'm digging down, I don't see water at water level if I'm on land"). The
  water's level is one plane under the whole world; what decides is `DRY.wet`, the points of the ground's grid (`k3`) in dug or hollow ground that water has run to:
  it starts where the land as made lies under the level (`natWet`) and spreads through every open point beside it (`wetOn`, the 14 neighbours of the ground's own
  tetrahedra). Each page works it out from the ground alone: `wetDug(points)` after a stroke (carve, `applyDigs`), `wetCols(columns)` after levelling, `wetAll()` when a
  world is loaded and when its roads are laid. A point filled in may shut water off, so all of it is gone over again (`wetJob`, 0.4 ms a frame).
  `waterHere(x,y,z)` is asked wherever low land used to mean water: you (`waterBed`, `swimming`, the floor), `bodyFloor` for people and beasts, `moveMob`'s refusals, sounds
  (`lowWet`), a pouch. Not drawn: `DRY.tex`, 256 x 256 columns round the camera, 0 at a dry hollow open at the level (`dryFill`, in slices), read by the water's own
  shader and by the plain sheet used with the effects off (`tDry`, `uDry`). `dryFace` marks dug faces with no water by (`grow` under 0): no wet darkening.
  `lostDeep`: the great caves go down past 50 m; under 30 m everyone died, "lost to the deep".
- `edits154.py` (**everyone a real figure, near and far**; `crowd.js`; the owner, 27 December: "these things look very fake and plastic", "a vibrant and almost real
  sense of community"). Only the twelve people nearest you wore the artist's figures; everyone else was a jointed mannequin and past 34 m a doll. Now a body is drawn
  in one go however many wear it (`CROWD`): the artist's motions are worked out once, a row of numbers for each 24th of a second of every clip (`crowdMoves`, a picture
  the graphics card reads for each corner), so nobody is posed bone by bone; a person is 24 numbers a frame (`crowdAdd`, `crowdSend`): place, size, turn, rows, colours.
  Three shapes a body, each where its error is under a dot (`CROWD.px`): the slimmed body, then 1400 and 520 triangles made by `art-tools/crowd/` (`shapes.mjs` gives
  faces, arms and hands more of them; `bake.py` paints them) into `art/crowd.json` and `crowd.webp`. What they carry goes with the gear of the nearest (`crowdThings`,
  `gearAdd(o,k,at)`), plainer past the first shape (`userData.low`). A figure of their own is lent within 18 m (`CROWD.near`) and goes on in the same stride
  (`crowdGive`, `crowdBack`). Sleepers, and everyone on a graphics card that cannot do it (no WebGL2, or the art not come), are drawn as before.
  `roomShader`: in the home you are in, people and what they carry stand in the room's light (three fifths of the sky, its own warmth), not in the open sky's blue.
  A plain stand-in's body is made only when it is first to be drawn (`makeRig(o,later)`, `rigLater`, `rigWhole`, at most two a frame while the crowd draws): coming into a
  town made one for everybody there, and the crowd draws them all without it. Its gear is the plainer shapes; every tool, helm, shield, apron and hood is made behind the
  loading card (`armWarm`).
  By name: `R.vc===3` someone of the crowd, `m.cw` their motion, `R.later` a stand-in without its body yet, `CROWD.on=false` the stand-ins for a check.
- `edits155.py` (**what people hold and wear, made to measure**; `arms.js`, `necks.js`; the owner, 27 December: "the way the crown sits on the king's head. It just feels
  off", "nothing really clips"). Crown, helms, mail, shields, swords, spears, bows, tools, aprons and hoods worked out from the head and hands of the artist's figures
  (`ARM_MAKE`, `armHelm`, `armShield`, `armGeo(name)`): held things lie along z with the fist at 0 and the edge at -y, things for the head in the skull's own upright
  (`SKULL_Q`). Metal is a surface (`surf` 0.2 to 0.45, over 0.35 mail; `METAL_GLSL` on `vcMat`): next to no colour of its own, a made-up sky and ground mirrored in it; mail's
  rings are drawn from `cutU`, `cutV`. Soldiers stand, walk, strike and shoot with what they hold: clips put together from the artist's (`armClips`, names with `~`), chosen by
  `armWant`, the strike by `armHit`. At rest a tool lies turned in the fist and comes straight in a blow (`ARM_REST`, `armMix`). `necks.js` (made by
  `art-tools/crowd/necks.mjs`) moves the few corners where a neck showed outside its collar. Everything carried takes shadows (it shone in the shade as in full sun).
- `edits156.py` (**your own hands, and what they hold, through your own eyes**; `hands.js`; the owner, 27 December: "I also just want you to add realism"). In first
  person, always so indoors, nothing of you was drawn: a tree fell to a blow nobody struck. Now the arms of the figure others see you as hold what you hold
  (`HANDS`, `handsTick`). A few poses say where the fist is and how it is turned (`HAND_REST`, `HAND_RUN`, `HAND_BLOW`, in metres from the eye); elbow and shoulder
  follow (`handReach`). Each arm hangs by its own bones alone, and is drawn on a plane through depth 0.1 to 0.24 m off (`HANDS.near`), nearer than any wall you can
  stand against, so none cuts through it. A blow lands about a tenth of a second after the click, as the hit itself counts. Bare hands are not shown but to strike,
  to take hold and to open a chest (the left, what you hold still in the right). What is fixed to the lens has alpha 0.36: the picture's gathering (`fxTAA`, `lens`,
  `lensV`) follows it rather than the world, so it does not smear as you turn. Your figure, not drawn, is still drawn into the shadows (`SHP.me`).
  By name: `HANDS.on=false` is the game without them. All of it is made behind the loading card (`handsWarm`).
- `edits157.py` (**windows you can see through, both ways**; `windows.js`; the owner, 27 December: "make sure that the windows are see-through so that you have a higher
  chance of people seeing you when you're stealing things in the houses"). Every pane was a flat board, and from inside a painted street. Near you a window is leaded
  glass (`WINS.mesh`, one draw for all of them): small panes a little out of true that hold some of the sky, more of it aslant; from 15 to 19 m off the board comes back,
  shaded as that glass over a dim room or a lit one. The rooms of others have a light of their own: a town's walls find their home by its number in a small picture
  (`ROOMT`, `roomRow`: place, size, hearth, which floors have someone up, `winLit`), furniture and people in a list of the twelve homes nearest the camera
  (`roomsAt`). Fires and lamps are lights without shadows and shone through walls: a room now has only the ones that are in it (`roomLights`, `WINS.pt`). The open sky's
  blue is half gone from light that came in at a window, in your own rooms too, so a room looks the same from the street and from inside.
  What a room holds is drawn while the line to it passes a window or the open door (`winEyes`, `winSeen`), at most one home worked out a turn.
  A line of sight passes them too (`sightClear`, in `sees23`): whoever is in the street sees you at the chest, and someone passing within 4.5 m glances to the side.
  What stands in a home is used, and named, from inside it (`inHome`): a larder could be emptied through the wall from the street. In first person no round hole opens in a
  wall you stand close to. Shutters are painted boards.
- **edits158** (nothing lies level with something else) and `parts/walls.js`. A finder (`tests/play/levelfind.mjs`) goes over every kind of house, stall, gate and wall and lists the pairs of faces
  that share a plane; every one it found was mended by two rules: walls that meet end where the other begins, and a piece fixed to another stands at least 5 mm proud of it or sunk in it.
  Homes, shops, the workshop wing (its walls now run up to its roof, a barred window, real logs), cathedral, halls, stalls, bridges, graves. No bump one walks on or into moved, so no saved town changes.
  Town walls are whole shapes (`wallPartsGen`, `wallStretch`, `wallTower`, `wallGate`): each stretch is cut on the line halfway to its neighbour (`wallJoins`), towers are round rooms with doorways on the walk,
  a gateway is a round arch with the walk over it held by a breastwork and a rail (`gateEdge`; bumps marked `over` take no room in the street beneath: `colsHit`, `colsNear` leave them out); the gate that falls is the one that hangs (`portGeo`). A shape made for one place is known by its measures (`userData.hk`), so squares that did not change are kept.
  The great wall round a realm (`tallGeo`, `tallMat`): one shape drawn many times, its two ends cut by slopes its colour carries (green, blue; red is its shade: `tallMeet`), battlement on the outside with a bump that keeps you on the walk,
  arched gateways between pillars (`tallTrim`, `tallGate`, `tallArch`, `pillarGeo`), a pillar wherever the wall ends (`tallFinish`), one sloping rail a stair, and the trees and rocks in its way cleared (`tallClears`, `inTall`).
- **edits159** (what shops sell and work with) and `parts/goods.js`; the owner, 27 December: "I think a lot of these things look very fake and plastic. I want you to find a good packet for internal furniture". Loaves, hams,
  fish, fruit, cloth, sacks and tools were balls, boxes and tubes in the town's mesh. They are pieces now, drawn as a home's furniture is (`furn.js`): bread, fruit and tools from Poly Haven and ambientCG, the rest made
  corner by corner (`art-tools/furniture.py`: `goods`, `sold`). A trade sets the same things out on its shop's board and on its market stall (`WARES`, `boardSet`, `stallSet`), and works with what stands in the room behind
  (`ROOMS`, `workshop`; a home's craft gets its jug, sacks and ham the same way: `homeFurn`). `goodsKit` is the hand that lays things out: `on` the board, `over` another piece, `under`/`hang` by a cord, `rows`, `fruit` in a
  basket, `bit` for what only a builder makes (oven, kiln, forge, millstones, hung cloth: `GOOD_MAKE`, whole shapes in the town's mesh, put in by `goodsBits`). A piece may lie on its side (`rx`, `rz`: `furnTip`,
  `furnTipped`). Pieces in the street are gathered by `goodsTick` (near and large ones first, with those that cast shadows; `p.fr` how far off each is drawn, squared) and are lit by the day, the clouds' shadows and the sky's
  colour: `out:1` puts 2 on each channel of their colour (`furnTint`), which `furnShader` reads as `fOut`. A shop's sign is the trade's own thing, carved large, on an iron arm (`SIGNS`, `signOn`): the old board of coloured
  blocks hung so high that the eave went through it; `eaveUnder` tells how high the eave's underside is, and a sign shrinks to leave 1.86 m to walk under. What dyes: a shape's corners marked 1 in `furn.bin` (`kind=1`).
- **edits160** (nothing cuts through) and `parts/roofs.js`; the owner, 27 December: "I want to make sure that these things don't clip anymore … nothing really clips". A check looks at every pair of things in every town
  (`tests/play/cutfind.mjs`); on the page before, 649 pairs passed through each other and every home's roof had a hole you could see through from the street. A roof was two open sheets; it is one thick closed shape now
  (`roofCover`, `roofPieces`, `putRoof`): tiles or straw, boards and rafters' feet under the eaves, verge boards, lapped ridge tiles or a straw cap. How far its eaves reach is worked out for a whole town at once
  (`roofTrims`, `trimOf`): an eave is cut short where a neighbour's roof, jetty or wing is near. `roofOf(h)` tells its measures, `roofOf(h).Y(x,z)` how high it is over the walls. A covering carries its own metres to the
  surface shader (`roofLay`, `userData.wd`), so its rows run unbroken over every bend. `pentPieces` a lean-to (wings, door hoods), `hoodArms`, `openDoor`, `loftWin`/`dormersOf` the windows in a roof, `boxFlowers`,
  `apseGeo` the cathedral's round end (outside the wall). One post a corner; no hood over a low house's door; windows, shutters and banners keep clear of doors, corners and eaves; the stone course at a wall's foot is 9 cm
  proud, and what leans on a wall (`houseBy`, `leansOn`) is drawn clear of it with its bump where it was. A butt's pipe ends in a rain head and bends round a jetty. A town's trees fit their room (`roomy`). River foam's bare
  squares are gone.
- **edits161** (the great wall's meetings, and what stands round a town) and `parts/yard.js`; the owner, 27 December: "a lot of these things look very fake and plastic". *Great wall:* where the circles of two walled fires cross, both
  walls end at one pillar on the crossing (`wallMeets`, `wallUpTo`; `tallFinish` takes an end to it), and a gate stands only where the ring is whole and straight for eleven stretches (`wallGates`: else it moves along the
  ring, or is not made; one on a road is the road's own opening). Before, 474 of 2,304 arrangements of two fires had a wall ending in a gateway or two pillars in one. Three walls all but at one
  point share one pier, as broad as both places need (`post`, `beside`, `pier`), and a bar against animals runs from the crossing point to a wall's end that has moved in off a road (`wallToMeet`). The walled fires' rings are
  laid first (`wallOrder`), so a small fire's border stones and gate posts keep out of their walls and gateways (`byTall`: a third of random worlds had some in them). *Round a town:* hay, carts, troughs, fences, churchyards,
  the lists, the drill yard, tents, seats, the mill, stables, statues and yews were bare cylinders, balls and boxes. `yardParts(o,B,put,fc)` draws each kind (`o.t`) from shapes made once (`YD`, cached by `yg`): lofts and
  cloth from `armLoft` (`yLoft`, `ySheet`, `ySkin`), timbers from `roofShell` (`yWood`, `yRod`, `yIron`), walls from `wallShape` (`yWall`); `yWeld` joins their points for a town's mesh. Places, bumps, fields and the number of
  pieces are as they were (saved worlds). Two lengths of a run share a post (`yJoins`). Statues are the game's own people and animals held in one moment of their motions, gowned, cloaked and cut in stone (`yPosed`, `yMan`,
  `yBeast`, `yStatueOf`); a town drawn before their art has come keeps the old blocks and is drawn again (`YWAIT`, `statuesTick`). The mill's sails are a mesh of their own and turn (`millSails`, `millsTick`). A yew is one of the
  forest's trees (`townTrees`), fruit hangs from the leaves of its own tree (`fruitOn`, `crownTips`). Low things are in squares of their own (key `y`, 60 m, seen to 130 m) and cast shadows within 95 m of you (`userData.sh`).
  New surfaces: 1.4 a wall of field stones wherever it stands, 1.47 one stone without a joint, 3.7 woven cloth. `roofShell().stick` drew nothing for an exactly upright timber: mended.
- **edits162** (what you build is as real as the towns) and `parts/build.js`, first group (the campfire, the fuel store, the hut, the farm, the lumber camp, the mines, the pasture, the market and the bakery); the owner, 27 December: "a lot of
  these things look very fake and plastic", "the side of a log should look like a tree that got chopped down". They were boxes, drums and balls put together by the `bb…` helpers; they are now built of the towns' own parts.
  `BUILT[type](s,K,g)` draws one (a type without an entry still goes the old way through `buildWorkMesh`); `K=builtKit(s,g,ry)` gathers its parts, bumps, stations and floors in the building's own frame and `K.done()` makes the meshes: the
  big pieces in one (`cityMat`, with shadow), the small ones in another that shows within 58 m (`s.small`, `builtNear`), ploughed earth and broken rock in the land's own picture (`K.soil`, `terrainMat`), lamps' glass. A house you build is a
  town's house (`K.house`: a record like a town's in `s.mini.houses`, drawn by `houseParts`), so it has glass to see through, furniture, a hearth and is yours when you stand in it; every function that asked the towns for homes,
  windows, furniture or goods now asks `builtHomes` and `minis` too. Fields of such a house: `own` (its building), `fit` (its room by hand, a table `FITS`, laid with a workshop's kit `roomKit`), `hx` (where its hearth stands), `cold` (no
  hearth), `flue` (cold, but with a chimney: the bakery), `clad` (walls of upright boards). On a slope each post, stone and rail stands on its own ground, a house's floor lies over the highest ground under it and stone steps lead to its door
  (`s.ramps`). `K`'s words: `put, P` (a part), `beam, post, log, iron` (timber and iron, joined in one shape a colour), `stone, spoil, pile, fence, rails, tub, shed, stall, goods, yard, arm, lamp, col, station, house, inHouse`.
  Stones are lumps with struck faces (`fieldStone`, `brokenStone`). A farm's field is ridge and furrow (`ploughland`) with grass on the balks and the fallow strip (`farmBare` in `structFootAt`). A stall's counter is boards with a shelf
  behind, in the towns too. Places, stations, jobs, prices and `BSIZE` are as they were. `s.big` and `s.tall` say how far from its middle, and how much higher or lower, a building is still solid. `removeStruct` gives its shapes back.
- **edits163** (what you build, the second group) and `parts/build2.js`: the healer's, the school, the library, the flower shop, the barracks, the mint, the mills with their wheel in the river, sawmill, forge, kiln, clay pit, ice cutter's,
  training yard, statue, windmill, gas well, and the smithy and the chapel, which the towns' own are now built from too (`smithyForge`, `chapelParts`, with `smithSet` and `chapelSet` for what stands in them; new bumps carry the fittings'
  mark). `wheelSpot` finds where a wheel can stand in the river before the building (its paddles in the water, off the bed, the axle clear of the bank), `millWheel` makes it; `s.beat(angle)` moves what the wheel drives (the saw, the trip
  hammer). No river: a hand wheel. A shop you build has a shop's front and a room fitted by hand (`FITS`). A chapel's windows (`pierced`, `surround`, `stained`, `paneIn`, `paneBack`) are coloured leaded glass from both sides: surface 9.5+ is
  dark by day and glows at night. `clipTo` cuts a flat piece by a convex outline. A smith's coals are lumps with the glow between them (`coals`). Buildings keep the forest's crowns off, not only its trunks (`crownR`, clearings with `w`), in
  worlds saved before too. Roofs you stand under (sheds, the towns' stables and churchyard gates) have boards or straw, rafters and a ridge board from below (`open:true` in `ridgeRoof`, `roofUnder`, `roofRafters` in roofs.js). Worn earth
  round a workshop is cut to the land's own faces (`trod`).
- **edits164** (towers and walls you can climb) and `parts/towers.js`: a wall's tower has a room at the walk's level with a doorway either way, arrow loops, a stone floor and ceiling and a deck above (`towerShape`), a ladder up through a
  hatch with its trapdoor (`towerLadG`), and beside each wall tower that has no stair near a ladder from the ground through a gap in the rail (`wallLadG`). `towersFit(c,col)` runs last in a town's layout and fills `c.lads` (each ladder's
  line), the gaps in a stretch's breastwork and rail (`s.gb`, `s.gr`), where cloths hang (`s.cl`); its new colliders are fittings (`fx`), so old worlds count the same. `towerHold` is the room, the deck, its breastwork and the hatch for whoever is in
  a tower; `rungFind`, `rungStep`, `rungPin` are the climbing (one press takes you along one ladder; from above you go down at the hatch's open side). A square town's corner bastions stand level with the walk, joined to it by an arm
  of wall. No peaks on walls or castles any more: battlemented heads (`towerCap`), a staff with the realm's flag on each tower (`towerFlags`, one instanced mesh within 420 m) and cloths with the realm's device outside the walls
  (`wallBanner`, `bannerDev`). A stretch broken in a siege lets people through (its rail and breastwork know their stretch, `of`).
- **edits165** (rivers through towns) and `parts/river2.js`: the river's stonework, drawn by the new `riverParts24`: round vaults with rings of cut stones (`rivSpan`), an iron grate behind both faces of every arch under a town's wall (`rivGrate`:
  a hand's breadth between bars), quays with a coping (`rivQuay`), steps that end on a landing 0.24 m over the water (`rivSteps`, `RIV2`), stone posts with chains. `river24Build` still plans it all as it did (houses and streets are laid out round
  that, in old worlds too) and keeps what may move in `c._rvw`; `riverFit(c,col)`, last but for the towers, then turns the bridge under the wall to the wall's own line (`o.m`: its slant to the river, `o.dr`: from its frame to the river's), runs the
  quays up to it (`o.xe`: the slanted end), sets posts (`o.posts`) and `c.chains`, and gives each flight of steps its landing (a ramp with `land:1`). New colliders are fittings (`fx`); a chain's is `chain:1`, `over:1`: it holds whoever walks, a
  running jump clears it, the camera swings over it. A stretch or tower over the river stands on that bridge (`s.ft`, `t.ft`: how far under its foot its stone goes). `riverOpen`: the land is drawn as low as the river's bed under the wall and in the
  cut of the steps; `groundAt` itself, whole under the wall since such towns first were, stays. `chainsTick`: chains near you link by link, the rest plainer, two instanced meshes. Water foams only on a shore that slopes under it, so there is no white
  rim along a wall (the water's shader works out how steep what lies behind it is); a river's stone (surf 1.25 a wall's, 1.46 a single stone's) is wet and dark over the water, green where it never dries. `userData.mid`: a shape drawn within 115 m only.
- **edits166** soldiers told by their helms (the owner, 28 December: "I also want all the soldiers to wear, and only the soldiers of these places to wear, the helmet with the color of the land that they're defending … roughly sort out how many people
  there are in the garrison by looking at them visually"). `landTone(c)`: a land's colour as paint and cloth take it, deeper than on the map because the sun pales it (greens and teals stronger and a little bluer, the sun's light being warm); on helms, on all
  flags and on the walls' cloths. `landOf(fid)`: that tone for a land, null for outlaws. `soldierLook` gives every soldier, archer, guard and king's guard a helm of their realm's kind with its dome painted (`armHelm(st,pl,low,land,rich)`: surf 0.24 painted
  steel, 0.22 dyed leather, `cutU/cutV` the place on it in centimetres); outlaws wear hoods. `PAINT_GLSL` (in `metalShader`): brushed unevenly, rubbed thin, dirty by the band, chipped to the steel, shallow dents; plain and a little brighter from afar.
  `styleOf` read a hash as a signed number, so some realms founded in play had no helm at all. The garrison: `garrShow(g)` how many of g are out (all up to 18, then 42 of every hundred more), `garrPosts(c)` where (gates, towers, the castle's court, street
  corners, each kind spread round the town; tower men at the breastwork before a gap between merlons), made from c.R+170 m on, a fallen man's place filled again only where nobody looks (`lookedAt`). Soldiers are drawn to 170 m and sent to friends' pages
  within 185 m; a helm grows with distance (1.66 times at 90 m). The soldiers' coat picture is made clean by `art-tools/crowd/coat.py` (`parts/soldiercoat.txt`; it lies in the people pack, `pack` in build.py, not in `s`) and the far figures' picture baked
  again from it (`public/art/crowd.webp`). A soldier pushed under a siege ladder after his turn has come goes back to its foot (`ladStep`).
- **edits167** the picture for less, and its size by the card's own clock (the owner's laptop drew at a half to 0.7 of its points). *Order*: `ordSort`, `ordOf` (`renderer.setOpaqueSort`): rank `zo` of an object or its material (people
  and things 0, towns 1, grass and leaves 2, land 5, `FARL` 6, the sky 9 at the very back of the depth), then material, then near to far (`znOf`: a mesh that says itself how near it is). A new material that covers much of the picture
  and is mostly hidden gets a `zo`. *Lamps and shadow*: in `THREE.ShaderChunk.lights_fragment_begin` a point light is worked out only where it reaches, the shadow only where a face looks at the sun (`LIT`; leaves, `sTrans`, always).
  *Grain*: `vnz` reads a 256×256 picture of chance (`TEXU.tZ`), so single stains lie elsewhere than before: a check that reads one spot of a wall or of the land must compare it with itself. *Grass*: only the tufts a size shows are sent
  (`MDW_O`, `MDW_C`: an order in which any number of them stands evenly), a tuft's colour worked out at its corners, clear dots let go before anything else. Toadstools and logs plain far off (`GLOD`). *The clock*: `CLK` times one
  picture in 21 on the card itself (`EXT_disjoint_timer_query_webgl2`: shadows, scene, what is laid over it; `clkTake(ma,af,sh)`), `qualClock` sets the size by it alone, whatever the frames do; browsers without it keep `qualityTick`'s
  old way. The size is remembered under `realmstead.qual3`; the frame reports carry `gp`. *Rooms*: `roomsSend` sends the rows of the homes just written, not the whole table.
- **edits168** doors you open and close (`parts/doors.js`; the owner: "The player should be able to close and open all doors in the game"). A leaf is no part of a town's mesh. *Doorways*: `doorWays(h)` lists a building's (front, between
  rooms, at the head of an outside stair, a workshop's wing; pairs in guild halls, chapels and cathedrals), `doorFit` hangs each where it swings clear of walls, stairs and furniture (`doorBlocks`; the hinges, the way and how far; two half
  leaves where one cannot), `doorsOf(h)` keeps them by house and works them out again when the house changes; nothing is saved. A door's own frame: u along the doorway, n out of its wall. `doorFrames(h,B,put)` draws what the house itself
  has of it (stops, head, sill). *Leaves*: `doorMake` (planks, ledges, braces, straps, nails, handles), `doorG(kind)`, `doorM(d,i,a)` where leaf i stands at a share a of the swing (one hung on the other side is the same shape turned
  half round), `doorAng` (of a pair the one without the cover strip goes first). `doorsDraw` draws all in a few instanced meshes: whole within 18 m, plain front doors to 250 m; its material asks for the light of the side each face
  looks to. *Near you* (`DOORS`, `doorsNear` within 42 m, `doorsTick`): `doorSwing` never lets a leaf come nearer to you than an arm: opening toward you it has you step back (`doorAside`), closing it waits; `doorHold` (from `pushOut`,
  for you alone) makes a shut leaf a wall and an ajar one yield; leaning on it opens it. `doorsFolk`: whoever's way leads through it opens it, and it falls to again; `doorHome` for townsfolk put to bed or seat. At rest it keeps hours
  (`doorHours`, `doorRest`); what you did by hand stays while you are by. E where nothing else wants it, O always (`doorActs`); friends hear of it (`net.ev` `{t:'door'}`, `doorWord`). *Sight*: `doorBar` in `sightClear` and
  `wallBetween`, `doorShut` in `winEyes` and `winThrough`; `doorCam` for the camera's boom. A new kind of building with a doorway needs a line in `doorWays` and a call of `doorFrames`.
- **edits169** taverns of two floors, and everyone sits on their seat (`parts/tavern.js`; the owner: "I want there to be 2 floors. And you're able to rent a room for the night on the 2nd floor", "I'm not a huge fan of the people
  sitting through the bench"). *The house*: `tavOf(h)` (a town's tavern on a plot of 6 × 6.9 m or more, in worlds from version 14; `fl` is set after the dice, so nothing else of a town moves), `tavPlan(h)` (kept as `h._tv`: bar,
  long tables, casks, round tables, a bench by the windows, the fire's chair, the stair, the gallery, two or three rooms; every seat in `seats`), `tavFurn` (its furniture), `tavParts` (stair, bar, shelves, stillage, panelling,
  joists, candle wheels, the rooms' walls, all made with `bitOf`), `tavWalls` (what is in your way: the first three as an old tavern's, the rest marked), `tavFront` (bench and cask outside), `tavStations`, `tavCut` (seen from
  outside your head). A thing added there stands clear of everything in every size: `tests/play/tavern.test.mjs` 4 tries them all. *Sitting*: `sitAt(x,z,top,floor,f,k)` is the one rule for townsfolk (`homeSpot`, `tavSit`), you and
  friends (presence bit 128): seats 0.47 m high, feet 0.28 m before the seat's middle; a bench stands 0.75 m from its table's middle, a round table's claws lie between the sitters' feet. A station's seat has `top` (its height over
  `y`) and `fy` (the floor's height in the world); in a building of your own both come from `h._st.seat`. `seatTaken` keeps two from one place; your eyes go down with you (`SITK`). *The keeper* (`tavKeeper`, `keeperAI`, job
  'keeper'): behind the bar at every hour, made last of a town's folk. *A room for the night*: `rentAct` at the bar (5 coins till the next noon, kept in `pth().inn`; free in a tavern you hold), `rentMine`, `rentOk`, `rentSleep`;
  `TAVF` says which rooms friends have taken (`net.ev` `{t:'room'}`, `rentWord`). Stations upstairs carry `room`, `h`. *Soft shade under furniture* (`homeBlobs`): closed pieces darken the floor along their foot, those on legs
  (`LEGGED`) hardly. `TINT`: pieces that take one colour all over (stools). *In your own eyes* (`pplNear`): whoever stands or sits close before you stays solid; only behind you, where they come between you and the camera, do
  people nearer than 1.9 m to the lens fade.
- **edits170** the picture's size, chosen by whether the screen has its pictures in time (the owner's reports of 29 December: an Apple M1 at the smallest size, 800x451, from the first second to the last, every frame on time and
  the game at work for 5 ms of 16.7). *Why*: an Apple card slows its own clock when it has little to do, just enough to be done in time, so its timer (`CLK`, edits167) tells 15 to 18 ms at any size; that was read as a card at its
  limit. And behind the loading card each size was timed with the page's work and the card's added up. *Now* (`qualityTick`): `mr` is the share of frames late that the game's own work does not explain; over 0.025, or a mean frame
  over 22 ms, for two seconds (one, where the card says it is at its limit) and the picture gets smaller, at one go to the size the card tells of (`clkAt`, true only at full speed), and that step has to help (`chk`: `p0`, `was`
  over the slow seconds before it, against the four or ten after). After `wait` seconds on time (6 at first, 20 after a step down) the next larger size is on trial (`un`, `um`): with the fourth late frame of 240 it goes back, and
  is tried again after 45, 90, 180, 300 s, or 45 where the view has a quarter fewer triangles (`ft`). The card's timer only hurries what is plain: far under its time, the next size after 2 s, and a late frame is not the picture's;
  one that tells of time to spare while one frame in four is late is not believed any more. `base` (the size timed at the start) no longer holds the picture down. `qualMeasure`: one picture, then several on end, what each more of
  them took. Key `realmstead.qual4`. *Reports*: `ups` [larger sizes tried, undone, the wait now], `bm` (what each size timed at the start took), `pa` (one timed picture in five part by part: water, glow, air, film, gathering,
  showing).
- **edits171** what you hold is held, and a beast stays when told (the owner, 29 December: "When I'm holding the sword in my hand, it doesn't actually look like my hand is holding the sword", "get animals to stop following you by
  clicking E again on each one"). *The hand* (`parts/hands.js`): the frame a tool hangs in lay in the palm's flesh, so its handle came up behind the thumb and the fingers were curled round nothing 2.4 cm beside it. `HAND_GRIP` now
  says where the middle of a handle lies from the wrist, how it is turned (slantwise over the palm) and how every joint of the fingers is bent: solved from the hand's own skin round a haft of 26 by 31 mm (each finger and the palm
  against it, no finger through its neighbour, the thumb over them); every tool's handle is that thick within 2 mm. The left hand is its mirror. Bare hands keep their fist (`qe`; `A.grip`). `handReach`: the forearm swings toward
  where the hand points (`A.nat`, at most `HAND_ELBOW`), so that the wrist bends little, but never so far that its elbow comes up into view. `HAND_BLOW`: the blows of hatchet, pickaxe and sword come through places a wrist can reach
  (it was bent by up to 112 degrees, now 49). Others' hands (`pplHands`, `armClips`, the crowd's `S.hold`) still hang what they carry at the old place: not seen from more than a metre. *Beasts*: `herdActions` takes the one you look
  at (`(1-cos)*12` and a third of its distance); one that follows you is offered 'Let the … stay' only within 60 degrees of your view, so nothing is said all the way home. `leadOff`: it stands a moment, then grazes round that place
  (`lair`), and does not shy from you while you are near nor for 20 s after (`stayT`), unless struck. A guest asks with `{op:'lead',id,off:1}`.
- **edits172** the inns along the roads (the owner, 28 December: "The taverns still look outdated, the windows don't work, the layout doesn't make sense. I want there to be 2 floors", "The player should be able to close and open
  all doors in the game"). An inn was one room of boxes under a lid with painted windows, beds in the bar and nobody there; its stable a roof on four posts. *Now* (`parts/inns.js`) it is a tavern as the towns have them
  (`tavern.js`), built with the kit of what you build (`builtKit`, `K.house`): 8.35 to 8.75 m wide, 9.15 to 9.55 deep, three rooms to let, in one of three styles and colours told by its place (`innV`, `INN_LOOK`). *Two things at
  once*: an inn `n` is the building the kit makes a home for (`h.own`) and a town of one house to those who live there (`m.city`: `nodes`, `houses`, `folk`; `t`, `fac`: the nearest town a realm holds). *Laid out* where the scan
  finds its place, which is where it was (`innLay`: walls, steps, stable, yard, stations, no shape); *its shape* (`innMake`, `innWork`) a slice a frame from 260 m, at once within 80 (`innNow`), let go beyond 560 (`innDrop`).
  Nothing of it is saved. *Its ground*: trees and stones cleared (`innClose`), a yard of trodden earth to the road (`innYard`), no grass (`innFoot`), no digging, nothing built there. *The steps* (`innSteps`): straight down where
  four will do, else a landing before the door and a flight along the wall with a rail, so that they never reach the road. The kit now lifts the floor of every home you build to the ground before its door (0.1 to 1.2 m out): under
  a bank one could walk in and not out. *Floors*: `homeFloors` (an upper storey carries you, `rampOne` the stair), so built homes may have two storeys as well; only the roof folds away above you. *What it offers*: `n.stations`
  (the bar, the stable, the seats, the rooms); a meal, what a town's tavern sells, the news and with it work from the nearest town's board; a room for 3 coins (`rentFee`; 5 in a town); it cannot be bought. The chests in rooms to
  let, here and in the towns, are empty more often than not and never rich. *Its people* (`innWake` within 95 m, `innSleep` beyond 150): a keeper ("Innkeeper of The …") and two to five travellers of lands at peace with you, made a
  few a frame on each page for itself, sitting, looking to the horses, asleep upstairs late at night (`innAI`, `innAbed`); nobody comes, goes or changes place while you are in the house. *Its horses* (`innHorse`): one or two in
  the stalls, no beasts of the wild; the one you hire is the one that stood there (`innHire`), and an empty stable lets none. The way of an inn's name plate: its name, "a meal · a room · news"; "Stable", "hire · buy a horse".
- **edits173** (the owner's reports of 28 and 29 December: an Apple M1, 1600x902 points at 1.8 dots to one; at the fourth of the seven sizes not a frame was late for the picture, yet three quarters of the play were drawn at the
  sixth): a sharper picture out of the same work. *The size* (`parts/quality.js`: `QUAL`, `qualityTick`, `qualSlot`, `qualSet`, `qualBack`): what made frames late were hold-ups (a road laid, a town's shapes sent to the card, the
  browser tidying its memory), and six late frames within two seconds made the picture smaller, 45 seconds a size to come back. Frames are now counted by the half second and a picture is too heavy only where a fifth of them are
  late in three half seconds of the last four (four fifths in the last two, some in eight of the last twelve); a step down that does not help is taken back; a larger size is tried after 8 seconds on time, on trial for four, then
  after 45, 90, 180, 300 seconds each time it fails; only a failure at the very size just stepped up to counts (`Q.upL`); where most frames are still late 1.5 s after a step down the next is taken at once; and the frame time a
  trial is judged by is the longer of the trial’s own and the card’s (`Q.ft`); a smaller size is remembered for the next visit only once the next larger was tried and failed (`realmstead.qual5`; the older keys, full of sunk sizes,
  are dropped). `QUAL.block=1e9` and `QUAL.wait=1e9` still hold a size for tests. *The card's clock* (`CLK`, `clkTo`, `clkTake(ms, shadowsDrawnAnew)`): three spans added up counted what an Apple card overlaps twice (19 ms told for
  pictures all in time); four of five pictures are read in one span, the fifth in its eight parts (`CLK.pa`: shadows, scene, water, glow, air, film, gathering, showing). `okG`, the most it told while every frame was on time, is no
  sign of a heavy picture. The report has `gp` (a picture's time in all, without shadows, with, `okG`), `tr` (late frames each half second, `|4|` a change of size) and `wa` (water in view). *The gathering* (`parts/gather.js`):
  `fxTAA` worked out for each dot of the canvas what holds for each drawn dot alike; `fxSum` writes that down once a drawn dot in 64 bits (`POST.s`, RG32UI) and `fxGather` reads it: the same picture (at least 49 dB alike on the
  same frames) for a little over half the work. Under 1.35 canvas dots a drawn one, or without WebGL2, `fxTAA` gathers as before. *The canvas* has all of the screen's dots down to the fourth size (it had 1.4 to a point) and 1.5,
  1.25, 1.1 below. *Surfaces* (`uFine` = the drawn picture's dots to the canvas's, in `surfUniforms`; `uFineL` for leaves, 1 in the shadows' picture): every photograph, joint and grain is read as finely as the canvas can show, not
  as one small picture needs; what thirty-two frames gather was blurred before. Roofs and paving at a slant are read from four places instead of two at sizes 3 to 5. On that laptop's screen a street keeps 0.79 of the full
  picture's fine detail (0.38 before) and shimmers less than the full one as you turn and walk. *Lawns* at the second to fourth size have three quarters of their tufts and close (under half before: clumps on bare ground).
- **edits174** (the owner, 29 December, from playing). *The view* is ten degrees wider: 80 in first person, 70 in third (`VIEWA`, the pause menu's slider 65 to 100, kept in `realmstead.fov`). *The sword* in your own hand is made
  shorter (`handSword`, blade 0.8 of its length) and held so that its tip is in the picture. *The goals* at the top go away with I, a click on their button or the pause menu, their arrows too, and stay away (`GOALS`, `goalsSet`,
  `realmstead.goals`); what they ask for still pays. *Stones and logs* (`parts/hold.js`): "able to walk through a boulder". They held you as a circle with a flat top, while a crag is drawn tilted and up to twenty metres across.
  `holdShape` sets a stone's drawn faces where they stand (the last 64 kept), `holdRing` cuts them to the band between your knee and your head (one for each eighth of a metre up, steps under the ground left out) and makes two
  outlines of it: as seen from its middle, bays and all, which stops you, and with its bays closed, which turns people and beasts so that nobody is caught in one. What lies under the knee is stepped onto, and you stand on the
  stone itself (`holdTop`); a hop takes you onto what is low (`holdLow`). `lieList` numbers a square's things as they will be drawn, since a stone's tilt hangs on that number (`o.mi`). No boulder, crag or log lies across a road, a
  mountain path, a town's edge or before a cave's mouth any more (`lieRoad`; the list of things and its order stay, so saved worlds do too). Bushes stay open. *Indoors* a jump ends at the ceiling and your eyes stay 16 cm under it
  (`roofOver(e)`: the underside over you in the home you are in, its stair's opening left out, a wing's sloping roof); on a table, chest or bed you stand (`standsOn`; you slid off). *Doors* (`parts/doors.js`) swing away from
  whoever opens them: a leaf turns either way about its other corner (`d.way`, `doorOut`, `doorAway`); pointed doors, the guild's and those on an outside stair keep one way, and you step aside. The posts beside a door stand a
  little further out, the small roof over a step lies flatter, and a balcony is carried by struts from the wall instead of two posts in the air.
- **edits182** (the owner: "The workbench looks terrible", "it should have a hammer"): a joiner's bench in place of grey boxes. *The models* (`art-tools/tools.py`, baked into the furniture's sheet by `furniture.py`): bench, plane, mallet, chisel,
  curls and heads of rakes and forks made by hand after real ones; axe, hatchet, pick, spade, trowel, maul, mace and dagger from Poly Haven's scans; all in `FSZ` with their sizes. *The bench* (`benchSet(out,b,o)`): beech top with
  dog holes, tray, vise, holdfast and shelf; on it a hammer, a plane with its curls, a mallet and two chisels. *The rack* (`rackPut` the boards and pegs, `rackSet` what hangs on them): saw, four chisels, hammer, mallet, hatchet. They stand in
  every home with a bench, in the workshop wings (`homeAll(h)`: a home's furniture and its wing's; a wing is given after the furniture is first asked for, so `homeFurn` alone does not know it), the hut, the barracks and the joiner's shop. What
  hangs on a wall (`wall:1..4`) goes with it when the wall is lowered before the camera; a wing's things are seen through its own window and door (`winEyes`, `s:9`). What stops you there is as it was, so saved worlds hold.
  With it `parts/hold.js`: whoever is within a crag's outline is always brought out, the sides one sees first; in a dip between two humps only the dip's own faces push.
- **edits175** (the owner: "I also don't like the fires. They look stupid and not realistic. There's no coal or logs underneath it ... I think there should be 4 levels or 4 variations of the wood ... So that the player can see
  when they're running low. Then they can add more wood"): fires burn wood one can see and count (`parts/logs.js`). *The heap* (`PILE_AT`): five sets of logs by the wood left, 18 (1.2 m high at a campfire), 11, 7, 3 burnt nearly
  through, none (charred ends in cold ash). Where each log lies was worked out beforehand by letting it fall on the others until it came to rest, so all lie on others or on the ground and none runs through another; a log keeps
  its number from heap to heap. `woodFire(rows,Q,k,nr,o)` makes one shape of a heap: round, split and thin logs with their bark, split faces and ringed ends, the bed of coals and the loose coals on it; each point carries `burn`
  (char, heat, ash, the fire's own light). *How it burns* (`burnMat`, `burnShader`, `BURN_GLSL`): the timber's own shader, then char cracked into small blocks, fire in the cracks that breathes, whole coals where it is hottest,
  ash on what looks up. *Which heap*: `pileLevel(s)` from `s.fuel` over the tier's `cap` (whole pieces, so a friend's page shows the same); nothing new is saved or sent. `pileSet(s,g,k,hk,y,z,lean,was)` puts it in a fire's group
  (`s.pile`), `pileStep(s,dt)` looks a few times a second how much wood it shows and from how near (fine within 23 m, a slim one beyond), `pileGo` moves the logs from one heap to the next: wood laid on falls, wood burnt down
  sinks and shrinks into the coals, with sparks (`pileSparks`). *The flames* are tongues that each have their own `root` among the logs (`PILE_FL`, `pileFlame`; the flame's shader reads `root`, and a tongue swells low down and
  draws out to a curling tip); light, embers and smoke go by the heap (`PILE.L[lv].l`, `.s`). *Where*: the torch (sticks in an iron basket, `torchBasket`), the campfire (a ring of field stones, black inside: `pileSoot`), the
  hearth's pit, the bowls of the greater fires (a lip keeps the coals in: `pileRim`), the campfire you build (steady, middle size), the camp of outlaws (it had a flat drum: `campFire`, `CAMPS`), the hearths of homes, taverns and
  inns (`hearthWood`, `hearthFires`), the War Room's hearth and the dragon roost's bowl (`woodFlames`). Forge and kiln keep their coals. The action reads `Add wood · 12/40`.
- **edits176** (the owner: "There's no light coming from light bulbs. They don't look real. I just want you to add a lot more reality to the game. Lights should emit a colored light."): lamps are lanterns, and light what is
  round them (`parts/lamps.js`, `parts/lamps.glsl`). *The lamp* (`lampShape(key,make)` builds and keeps each piece once; `lampPut` lays one down): an iron frame with a roof, a chimney and a stepped tray, wire guards, four panes,
  inside them a tallow candle (`dip`, by doors) or a brass oil burner (`font`, in streets, halls, on towers), each with its wick; by a door it hangs from a wrought arm with a scroll (`lampArm`), in the street from a bracket on a
  cast post (`lampPost`, `lampBracket`), in a market hall on a rod from its beam; a shop of the third size has two under its awning. Its glass (`streetLampMat`, one drawing a town as before) is clean by day with a little sky in
  it, amber at night and brightest where you look past the flame. *When*: each lamp has a number from where it hangs (`lampSeed`, in the green of its glass's colour) and is lit when the sun has sunk to a height of its own
  (`lampOn(sd,e)`: between 0.23 and 0.07), and put out at dawn the same way: nothing is sent, every page sees the same. *Flames and halos* (`LSPR`): one instanced drawing for all of them, at most 512: flames within 60 m, halos
  as far as the lamps are listed, and a flame on every candle and lantern that is drawn in a room. *The light* is no light of the engine's but one map seen from above that rolls with the camera (`LMP.tex`, 256 x 256 x 4 half
  floats: half a metre a square within 64 m, two metres within 256 m). A square holds the colour and strength of the light there, the height it hangs at, the way to it and how far the lamps that share the square lie apart; a
  surface works out its own fall-off and slope from that (`lampLight` in `clayShader`: walls, cobbles, earth, grass, snow, doors, people, carts alike), so a wall is lit across its height by one read a layer. Pieces of 16 x 16
  squares are made on the page (`lampPiece`) only when a lamp near them is lit, put out, built or taken down or the camera has moved on, for 0.45 ms a frame at most (`lampFill`), and sent alone (`texSubImage3D`, 4 KB). *What
  stands in the way*: `lampSee` looks from each lamp 72 ways for houses, wings and town walls (their faces are lit, what lies behind them is not). *Lit windows* of ground floors (`winLit`) are lamps that shine one way, out: a
  soft patch before each. *Rooms*: the six candles, lanterns or candle wheels nearest you light the storey you are on (`lampRoom`, `uLmpO`), and only inside that house. *Your own lantern* hangs at your side at 1.25 m instead of
  over your head, falls off as a flame's light does (`decay` under nothing = that curve, in `ShaderChunk.bsdfs`), reaches 9.5 m, and is weaker indoors, where the hearth and the candles light the room. The four real lights are
  left to fires and hearths; the discs of light on the ground (`LAMPPOOL`) are not drawn any more. A tavern's wheels of candles have wicks and flames instead of glowing balls.
- **edits177** (the well one can look down, barrels, stacked wood, haystacks, thatch from below) and `parts/yard2.js`; the owner, 29 December: "There's no way to actually look down the well. It doesn't look realistic", "It just
  looks like a random circle", "I don't like the way the haystack looks", "I really don't like the way that the texture works on the underside of the thatched roofs". *The well:* the ground is not open there, so in its ring
  stands a cup (wall and floor at 0.5 m, `WELLV`) whose shader (`WELL_MAT`, one instanced mesh for the wells within 95 m, `wellTick`) follows the look on down a round shaft: courses of dressed stone (`tA` 8, four pictures
  round), damp and moss lower down, a patch of sun where it comes in under the eaves, shade that deepens (`down(d)`), and water 6.2 m under the rim that gives back the mouth: the sky on both sides of the roof, the windlass, the
  pail, your own head; slow ripples, now and then the ring of a drop. It writes its colour's root and `uStill` in the 4th channel, as the rooms behind windows do. Above it (`wellParts`, the same collider and `c.well.work`): ring
  stones each by itself, coping worn by ropes, posts with braces, windlass, crank, wound rope, hook, a shingled roof with boarded gables, two pails (`wellSet`, the furniture sheet's `bucket`), what slopped over. *Leaning:* in
  your own eyes, look down beside it and you lean out (`wellLean`, the eye goes up to 0.58 m from its middle, clear of posts and rope); seen from behind, the key "Look down the well" (`wellActs`) does it until you step away. The
  great capital's bailey has the same well (`city.bwell`). *Barrels:* the furniture sheet's `barrel` wherever one stands (yards `tunSet`, the workshop wing `wingTun`), under it and from afar `tunG` (14 staves, belly, head let
  in), which `CGEO.barrel` now is everywhere; over a steep bank a stone lies under it. *Wood:* `logRows` lays each piece where it comes to lie lowest, on two others or on one and the stake; `woodStack` makes round, halved and
  quartered pieces of them (bark two shades, pale sawn ends and riven faces), `putPile` a yard's pile with its chopping block, the wing's crib, a tavern's firewood, `K.pile` in camps. `CGEO.log` has twelve sides, not nine: a
  log's girth is folded in two, and with an odd number one side had the same number at both edges, so its bark was drawn out into streaks. *Hay:* `hayG(k)` in five courses that hang over each other round a leaning pole, a wisp
  tied over the top, tufts at the outline (0.97 m from the middle at most, over 300 seeds; what holds you there stops you at 1.02), 0 and 2 cut into with the hay knife, 1 and 3 with corded stones; `hayPile` for barns and racks
  (`hayHeap` stays for sawdust). *Thatch from below:* the last ring of the eaves had no run of its own and the picture ended on its way round the edge, so straw was drawn out into long dark and light streaks; now
  `roofLay(…,5.25)` lays it down the slope at its own scale and `strawBattens` puts battens, the cords that tie the straw to them and the rafters' feet under it (all of them in open sheds). Straw's surface numbers have classes:
  5.0 a roof, 5.125 hay (two layers across each other), 5.25 from below.
- **edits178** Garden beds with real plants that you pick or steal from, and two chances when you are seen stealing (`beds.js`, the owner, 29 Dec: "I don't like the way that things are spilling out the sides of the wooden frames
  of the farm beds ... they should be interactable", "two chances in any given kingdom ... every 30 minutes"). A town's bed was four slats with mounds of earth through them and a few of the forest's plants. Now `bedParts` (the
  `'bed'` case of `outskirtParts`) puts a frame into the town's mesh: weathered boards, two a side one over the other, pegged to corner posts and stakes (`bedFrame`, four that differ), with stakes for tomatoes and poles for
  beans (`bedStakes`). The earth lies within it and below its rim, raked in rows, in the land's own soil (`bedSoil`: a square of 20 m is one shape, made a bed a frame within 46 m of you, let go past 72 m). One crop a bed, told
  by its place (`bedCrop`, no random draw, as many beds as before): cabbage, carrot, onion, pumpkin, corn, tomato, beans, wheat, flax (`CROPS`). The seven new ones have shaped, bent leaves (`BEDPL`, `plantShape`) with pictures
  painted as the game loads (`bedPaint`, 16 of 512, 0.1 s) in the leaves' own shader (a layer past 23 is a fruit's skin, `makeFlora`), so no shader is new. `bedsTick` draws them many at once: each plant fine within 7 m, plain to
  32 m, past that a whole bed is one shape, to 115 m (5, 24 and 96 m on the smaller picture). Beside a bed there is one action on E, "Pick" in land that is yours, your realm's or an ally's, else "Steal", with `of` = the bed
  (`bedOf`: x, y, z, ry, hx, hy, hz); it takes the ripe plant nearest your line of sight (`bedReach`, `bedTake`). What was taken is the world's (`BEDT.m`: bed -> {plant: when}; saved as `beds`; a guest asks the host with
  `op:'bed'`, the host tells all with `t:'beds'`): a cut stalk or bare earth for three and a half minutes, then a seedling that is ripe ten minutes after. A new food, `veg` (Vegetables), is carried, eaten, spoiled, traded and
  stocked wherever eggs are. **Seen stealing**: every theft goes through `crime23`, and each realm keeps a record of each player (`F.law[uid]` = {w, b, g}, seconds of play; `lawSeen`, `lawDone`, `lawTick`). The first time seen:
  one of them shouts it (sound `shout`, a line over them), heads turn, you keep what you took, nobody hunts you. Again within 30 minutes: the old hunt, and you are barred for 30 minutes (`barred`, `barHere`): its gates shut on
  you (they always let you out), its people and watch drive you off if you are back inside (`watch23`), its stalls, market, coach and guilds are shut to you (`lawShut`), beaten down there you are put out of the gate and not
  killed (`affrontBlow`), and a chip shows the realm and the minutes. A guest asks with `op:'seen'` and is told with `t:'law'`; saved with each realm; an old save loads with nothing on record. Blows on people keep their own
  harsher rule.
- **edits179** horses that look like horses, and feet that stand on the ground (the owner, 29 December: "make sure that the skeletons underneath the horses and the animals and the players kind of make sense, and they contact the
  ground when they run and stuff ... it doesn't look like they're really running in the real environment. I also think there should be like animal tracks, maybe, that follow them and then disappear shortly behind them", "I want
  the horses to have different colors and patterns as well. I want them to be way more intentional in the detail. So maybe find different assets and give them better rigs and skeleton models"; their picture: a white horse whose
  saddle is two boxes, no hoof on the ground). **The horse** is Lyndon Daniels' "Realtime Rancher's" one (CC0, opengameart.org/content/realtime-ranchers-3d-model-pack), given the skeleton of the pack's other beasts, a mane,
  forelock and tail of strands, and its tack, by `art-tools/horse.py` (Blender) and `horse_tex.py`: `public/art/horse.bin` (748 kB: three shapes bare, 10369/3172/850 triangles, and three saddled, 15237/4784/1246, changed at
  about 11 and 30 m) and `horse.webp` (277 kB: the hide's light and shade, the tack's leather and weave). **Tack** (all in the one mesh, bound to the back bone, the girth and breast strap to the ribs, the bridle to the head, the
  reins to a bone of their own that goes up into the rider's hands): saddle with pommel, cantle, seat, skirts and flaps, woven blanket, girth, stirrups on their leathers, breast strap, cheek straps, bit; worn by a horse that is
  ridden, tamed, hired, led by a cart or standing saddled in an inn's stable, never by a wild one (`steedDress`). **Coats** (`parts/horse.js`): `COATS` keeps its six colours and their order (saves, friends), but each is now a
  kind of horse (`HLOOK`: bay, chestnut and palomino, dun and buckskin, grey and white, black, dark bay, with dapples, pinto patches, a spotted rump by weights), and the horse's own number `m.hn` picks which, its markings (star,
  stripe, blaze), its socks, the shade, the blanket's and the leather's colours. The number is rolled once, sent to friends as the third of a horse's extras and saved (old saves: from where it stands); `steedShader` draws it on
  the near model and the plain figure alike, matte with a little sheen, from one shader (`steed`). **Gaits** (`parts/gait.js`): a beast's Walk and Gallop were the artist's, played faster or slower up to a cap, so at the speeds
  things go a planted foot slid (a ridden horse's by 2.7 m a second). `gaitMake` works each gait out anew when the motions are made: the artist's back, neck, head and tail, and legs that follow their feet (when each comes down,
  `GAIT`; how long it stays; how it rolls off its toe, folds, reaches): walk, trot, canter, gallop, race for the horse, walk, trot and gallop or bound for the others, each with its stride by the leg's length and the speed
  (Froude). `beastStep` plays them by the ground covered, not by the clock, and `beastLand` (the nearest eight, within 26 m) pitches and rolls the body with the slope and sets each foot on the land under it. The plain figures
  farther off walk by the ground they cover too (`walkLegs`, `parts/fur.js`), and the other beasts lost their flat facets and toy colours: normals smoothed, a coat with hair, a darker back (`furShader`), calmer colours in
  `BCOAT` and `VARIANTS`. **People** (`parts/rider.js`): the run's legs worked out the same way (3.6 m a stride; it covered 2.1), the standing and walking clips raised out of the ground they stood 4 cm in, and a riding seat
  (`Ride_Loop`, `Ride_Shot` for a bow): hips on the saddle, feet in the stirrups, hands at the reins; in first person your eye is 0.68 over the horse's back height instead of 1.05. (Also mended there: `armClips` raised the hips
  along the wrong axis, `p.y` for `p.z`, so everyone at ease stood 2.4 cm deeper.) **Prints** (`parts/tracks.js`, `FTRK`): hoof, cloven hoof, paw, bear's, cat's, boot, left where a foot comes down within 24 m of the camera, by
  what the ground is (deep in snow, sand, wet earth and fields, plain on a road, faint in grass, none on paving, floors, rock, water), gone in 20 to 38 seconds (42 in snow): one instanced draw of at most 300, each worked out
  once, darkening what is under it.
- **edits180** real rock in the caves and in the open (the owner, 29 December, from playing: "you don't need beams in the caves. They don't look realistic ... I want you to find better resources for like the clay and the gold
  ... I do like the little flowers. I just don't like the ones that I think AI made ... the tall ones ... these like crystal ores don't look good. These stalagmites and stalactites, the spikes that hang from the tops and bottoms
  of the cave, don't look good ... find way better assets for all of them. Ones that actually make sense"). *The stone* is `parts/rocks.js` with `art/rocks.bin/.json/.webp/n.jpg` (1.2 MB), made by `art-tools/rocks.py`: Poly
  Haven scans (CC0) grown together into two outcrops for each ore and a heap of fallen stone; a clay bank and five kinds of dripstone (`stag` standing, `stal` hanging, `stub`, `colm`, `curt`) are solids described there and
  skinned; each is baked from its fine shape (60,000 to 190,000 triangles) to three sizes (about 450 to 960, 160 to 300, 60 to 260), one sheet of 2048 x 1792 for colour, one half as large for slopes and shine. `paint()` puts the
  ore in by its place in the stone: gold in flecks, threads and nuggets in milky quartz with rust beside it, tarnished silver in lead-grey seams, banded ironstone, coal black in beds. *Drawing*: all of it in one material
  (`ROX.mat`, `roxShader`: the baked slopes, the land's own rock grain laid over it within 20 m, dull or wet or metal by the second picture, snow in winter on what lies in the open: 2 more in the red of a copy's colour), by the
  forest's instancing with the shapes put in `GEO`/`GLOD` under their own names; until the files come each is a plain lump in its ore's colour. *Veins* (`meshKey`, `objMatrix`): the lists, places and random draws are untouched;
  `veinAt` feels for the rock round a cave's vein once and sets its back to it, its face to the open; outside it comes out of the slope and looks down it, a clay bank has its cut face to the lowest ground beside it. With each
  blow a vein is smaller (0.70 + 0.30 of what is left) and `hold.js` holds you by what is left; the last blow leaves its broken stone (`oreSpent`: every vein has one more place, `o.ri`, in the square's `rubble`), a clay bank
  worn low; both come back whole with it. *Caves* (`caveDress23`, now worked out over some frames by `dressRun`, laid out in three sizes as you go by `dressLay`): no pit props, crystals, caps or cones; three caves in five, and
  every one with a pool, have dripstone at their sides (families of standing stone under hanging stone, columns where the roof is low, curtains, stubs round the pool), each hung from the highest point of the roof over it so that
  no edge shows, clear of the veins, the chest and the middle of the way; the others only fallen stone; what is as high as your knee holds you by its shape. The pool (`poolGeo`, `pool23`) is still dark water laid over the floor
  it stands on: it thins out where the floor rises, leaves the stone round it wet, gives back the roof, the lantern and a broken line of light at its edge. *The caves' own rock* (LAND_GLSL, faces of a deep cave more than 2 m
  under the ground marked -2 in `grow`): the picture of rock three times finer, dark wet runs, ochre and lime down the walls, trodden earth and gravel on the floor. *Mines*: a cave mine has no timber (its walls are rock), its
  lamp hangs on a pole beside the mouth; an adit into earth keeps its timber, made better: props on sills, heads let into the cap, wedges, boards behind and above. The clay pit has cut banks of the same clay. *Flowers*: the tall
  spires (`GEO.spike`, "lupins, foxgloves") are gone from every country; a little flower stands where each stood.
- **edits181** (one place for each thing in a town; cards) and `parts/cards.js`; the owner, 29 December: "make sure that there's only one place to do each thing … so that they can see what upgrades they're allowed to have, what
  it needs, what it takes. And then there also should be cards with question marks on them that tell you either what level or what rank your fire has to be at or your realm has to be at", "make this game very much so like a cart
  tycoon", and "make this game run with as minimal amount of buttons as possible there should be an E for interact button". *One line:* at a counter, a stall, the notice board, the trading post, the bank, the stable, the guild,
  a loom, wheel, quern or larder in a home, a workbench or an anvil `getActions` gives one shown action, key E, a word or two (`say`: Trade, Notices, Bank, Stable, Guild, Bar, Your shop, Loom …), `of` the station; E opens that
  place's cards as one panel, E shuts it. What the panel holds stands behind that line in `getActions` too, marked `more:1` (no key; the screen leaves it out), so tests and bots find "a loaf of bread" or "a room for the night"
  by its label and run it. `counterList(stn)` is the one list both are made of (`counterActs`, `renderShop`); `openCounter(stn)`, `openShop(s)`. *One place:* each town's square has five spots (`townSpots`: board, market, coach,
  bank, guild; the guild last, so nothing else moves, and only where the town has no guild hall: a table with a red cloth, strongbox, book and banner, `guildProp`), each panel (`PLACES`, `openTown(c,tab)`, `renderTown`,
  `townDo`) holds its own kind of thing and no tabs. `SHOP_TRADE` is what shops sell, for coins only, nothing the town has elsewhere (`no:` the trades that sell it instead, `tradesAt(kind,town)`); goods are sold at the trading
  post alone. Shops are bought at the guild (`salesOf`), where the path's stall goal now leads (`stallAt`), workers hired there (`hireDo`, before in K's trade), the skills taught that the town's school and library do not teach
  (`lessons`). The covered market's two extra counters are gone (a town had three trading posts). L is only ever your place in the world. *Cards* (`tcard`, `tcDraw`, `tcFlow`): picture, name, the one number that matters (now →
  next), its cost as chips (gold when you have it, red with how much is missing when not), one button; three looks: `can` (bright, button lit), `dear` (clear, the short chip red), `lock` (dark, dashed, "?" and one line: "Rank:
  Freeholder", "Fire: Hearth", "Learn: Masonry", "Find: Iron"), one or two a kind; a locked one is noted in your record (`pth().lk`) and turns over once when it opens. A panel is drawn once: `tcDraw` changes only what changed.
  *Keys:* 1 to 9 press the numbered cards, the arrows move the mark, Enter presses it, the mouse moves the same mark (`cardKeys`, `tcMark`). *What you carry, bettered* (`KIT`, `kitUp`, `boon`): eleven trades have a line of three
  steps (smith blade, tailor coat, weaver quilted coat, cobbler boots, apothecary salve, carpenter handles, cooper keg, chandler lantern, potter moulds, jeweller ring, saddler saddle), half as strong as a gift, the second for a
  Freeholder, the third for a Notable; saved in `pth().kit`. Trade carts grow from 6 crates to 9 and 12 at the stable (`cartGrow`, `cart.lv`). *Building* (B, C: `renderWheel`), the fire's next height first in B (`fireCards`),
  research and strengths (K: `techPage`, `statCards`), trade offers (`offerCard`) are the same cards. Nothing in world generation changed.
- **edits184** (homes open to their roofs) and `parts/rooms.js`; the owner, 29 December: "The player should be able to see the inside of the roof like a real house, not just a box with a triangle on top of it. … Maybe you can add
  a beam so it looks like there's support for that triangle roof to be held up. But make sure you also have a texture for the inside of the roof so it looks realistic." Every one-storey home and the top room of the taller ones
  (shops, halls and what you build yourself too) has lost its flat lid; taverns and inns keep the ceilings their bedrooms end at. *The plan* (`roofIn(h)`, kept on the home as `_ri`): the roof's own curve `Y`, how thick its
  covering is (`u`), where the beams across stand (`ties`), bars for what hangs, flues, roof windows, the wall between rooms. *The shapes* (`loftGeo`, one set a size of home, `LOFTS`): rafters by the pair every 0.62 m, a stouter
  pair at each beam, a purlin a side, a ridge beam, wall plates, tie beams 0.2 by 0.22 m with king posts and struts, and between the rafters boards, or rods with the straw over them; the chimney's breast goes up through it in its
  own stone and its brick stack begins inside that; herbs, onions and a shop's rails hang from a beam or a bar at their old height, a stove's flue goes on up. Only as many straight pieces as the roof's curve needs (3 cm). A roof
  window is trimmed to the roof and open to the room (`dormGeo`, `dormPut`). All of it goes into the town's near tiles (58 m; `s.small` in what you build), carries the home's `hid` (it lifts off with the roof) and casts no shadow.
  *Head room*: `roofOver` asks `loftHead`: a jump ends half a metre under the covering, under a beam where the ceiling was. *Light*: the 4th byte of `wall` says 14 "inside a roof" (`PK` 9) or 8 "a wall that goes on up into it"
  (`PK` 10): no weather there, a ceiling's shade that comes on with the slope, the light of others' top rooms going on up when seen from the street, and the sun's shadow asked for from 0.42 m further towards the sun (its tolerance
  is up to 38 cm and lit the rafters' sides in stripes). The candles of a room (edits176) light its roof as well: `uLmpN.x` is how high their light goes (2.95 m under a floor, 12 under an open roof), 0 without any; it ended at
  2.95 m and drew a line across the gables. The pale band along the foot of a stone gable stays in the wall (it stood 3 cm into the room).
- **edits187** (one E for what you look at) and `parts/aim.js`; the owner, 29 December: "there should be an E for interact button and you should have to look directly at the thing you want to interact with", "the things that
  players hover over … highlighted very slightly", "as minimal amount of buttons as possible". *Whose an action is:* every action `getActions()` offers belongs to a thing, in its field `of`: from the literal, else `AIM.th`, which
  the code sets before the lines of a thing ('self': yours, wherever you look; 'out', 'duel', 'army', 'water': no thing, shown when no thing is looked at). *Where a thing is:* `aimBoxes(o)` gives its boxes
  `{x,z,y0,y1,hx,hz,ry,big,soft}`; a thing may bring its own in `o.aim`; else doors, garden beds, people and beasts, carts, what is built, fires, pouches, and for a station the piece of furniture it stands for (`AIM_ST`, a line a
  kind). *The look:* `aimEye()` is the camera in first person, else level from you along the camera's turn; `aimPick()` takes the nearest small box it meets, then a low thing at your feet that it passes over on its way down, then
  a whole building, never through a wall or a shut door. Where the code took the nearest of several things (stations, seats, horses, doors, soldiers) it now asks `aimOne(list,reach)` first, and stations are met a little farther
  off (2.9 m, craft 3.6). *The keys:* E does the thing's first action (`first:1`, else the one that had E); held for a quarter of a second it opens the others as a small list (mouse, wheel, arrows, W S, a number; let go or click
  to do it, Esc to leave it). The old letters (U G X P Y) go on working unseen, on what you look at. Nothing while you place something (`player.build`). *The words:* one or two for each (`AIM_SAY`, or the action's own `say` and
  `cost`), with its price as icons; dots tell that there is more; what is yours wherever you look fades after four seconds. *The screen:* one menu button (`menuTab`, Tab) for build, craft, realm, kingdoms, map, guide, court, your
  place, your gift; Tab again with troops is the battle map; the tools you do not hold go after 3.5 seconds and come back when anything changes; `#prompt` keeps only the low food and warmth lines; words of feedback (`#flt`) stand
  over the crosshair. *The light:* `postFinal` lifts what lies in the thing's box by a third of its own brightness with a thin warm edge (`hiK`, `hiS`, `hiM`, `aimGlow`; a box's `soft` is how softly it ends at its foot, so that
  grass is not lit); without anything to do it falls on what your hand or tool would strike (`aimHand`). Out of your own eyes you can look down at your feet (72 degrees; it was 51). *Tests:* `window.__near=1` (tests/init.js)
  offers everything near you as before, with plain lists and the old cards. **A new action:** give it `of`, `say`, `cost`; a new kind of station: a line in `AIM_ST`. No new keys on the screen.
- **edits190** (29 Dec, the owner: "make it so that shelves look stocked with the items that they have and if you steal from them. They will be empty afterwards") what is taken is gone, for all to see (parts/stock.js). *One
  list* (`STK.m`: place → piece → when; `stkKey` h a home, b a shop's boards, s a stall), kept by the host, shared with its news, saved; a friend's theft goes by `op:'stk'` and counts if they stand by it. Counters are laid out
  again the next morning, homes after four days (`stkBack`). A piece that is gone has `p.off` (`stkSee`, asked for in the three places that draw furniture). *Taking:* `STK_LOOT` says what is loot and how much of it; looking at a
  thing in someone's home or shop E says "Steal", at a stall or counter E trades and only E held lists the theft (`stkLoose`, `stkLift`); what lies on a thing goes before it (`stkTop`), it counts as every theft does
  (warnings, guards), never on your own land nor in a player's shop. *Buying* takes the goods off the counter (`STK_SALE`, `stkBuy`); with the last one the card says "Sold out, Till morning". Your own shop's counter
  shows its stock (`stkFill`). *Homes:* a food shelf holds just what its cupboard gives (`stkShelf`, `homeStock`: a seed that no longer changes under your eyes), bare once robbed, the chest's lid stands open. *Outdoors:* a
  felled tree leaves its stump (`stumpTick`, one shape a tree, 60 within 95 m; you can stand on it), a boulder its bits, a berry bush stays without its berries (`FLORA.bushb`, `o.bi`), all until they grow or ripen again; what is
  built over them takes them away. The grocer sells eggs, berries, mushrooms and vegetables, made here (`stkShape`), instead of pears. What grows in garden
  beds is made ready behind the loading card (`bedsWarm`): with no bed near the start, the first one near a town had cost a shader.
- **edits183** (29 Dec, the owner: "The player should be able to create their own stable ... upgrade, depending on their level and resources, their horse's") your own stable and your horses' levels (parts/stable.js). *Stable*
  (B, 40 wood and 10 stone, `BUILT.stable`, `STAB`): one loose box, two, then three (`stalls(s)` = `s.lvl`), under thatch, shingle, then tiles, in timber, with a bay for the tack between them: manger, hay rack, bucket, straw, a
  name on each front, saddles on rails, bridles on pegs, a lantern, and a slate with every horse's name and a stroke of chalk for each level (`stableSigns`, one painted picture a stable). Two poles close a box while its horse is
  in (`stableBars`, they hold you too). A horse of yours has a record `m.hr={n: name, l: six levels, w: armour chosen, s: stable, i: box}` (`horseRec`; saved as `hr`, sent as `hrOut`): swim 0-3, leap 0-4 (1.5 to 2.8 m), speed
  0-5 (+5 % each), health 0-5 (60 to 240), armour 0-3 (none, leather, mail, plate: 0/25/45/65 % off what it takes), bond 0-3 (`HUP`: what each costs, and the level and rank it asks). A tamed or bought horse left within 14 m of
  your stable goes into a free box by itself. Your room is the number of your boxes (`horseCap`, 1 to 3). The stable's one action opens its page (`stableOpen`): a card for each horse with its portrait, drawn by the game from its
  own coat, tack and armour (`horsePic`, kept once drawn), and six cards of what it can learn, with the keys and marks of every other counter. Left behind (`horseMind`, `m.lv.k`): near you it stands; you 60 m off for 45 s, an
  untaught one strays, bond 1 walks home by the roads (`armyPathGen`, a slice a frame, at most 4.2 m/s, in its box within 26 minutes) and is there for all to see, 2 stays about you, 3 also comes when called (`horseCall`: E held
  on nothing). One left alone can be taken by a friend or, seldom, by a horse thief who leads it off on foot (`horseOpen`, `thiefSend`, `thiefMind`); come within 10 m and he lets go. In the saddle: `horseSpd` in the gallop,
  `HLEAP` in the leap (the horse is at your height and tilts with it: `horsePose`), `horseWet` where it will not wade, `floatY` when it swims; a third of a blow to you falls on it (`horseBlow`), and it can die under you. Its
  armour (`horseDress`, `bardGeo`) is a second skin on the horse's own bones, cut from a smooth shell over its hide that clears the tack: a face plate, a breast piece and a rump piece, near and far; made in the time frames have
  left, the first of each kind once. A horse in its own box stands bare, its saddle on the pegs, unless it wears armour (`horseBare`). Online the host keeps every horse; friends ask with `hup`, `hwear`, `hlet`, `hcall`, `hbuy`,
  `hhit`, `stup` (`horseReq`); a horse hired or bought by a friend is made by the host (`horseHire`), the one that stood at the inn, and if none comes within 9 s the friend has the coins back. Worlds saved before load as they
  were: their horses are untaught and have no box. Nothing in world generation changed.
- **edits185** (parts/tycoon.js, parts/tycoon2.js; study, numbers and balance in docs/tycoon.md): **one invests in one's work sites and in the people who work them, and they answer for it.** *One economy:* `runWork` gives what
  it always gave, times `tyK(s)`, which is 1 for a site nobody touched at its usual hours, and always 1 in realms the game runs. *A site takes* (`s.iv`: t c h f) five levels of tools (+30 % each), three of carts (+10 % each), a
  second shift (twice the hands, at the other end of the clock) and a foreman (+15 %, 5 coins a day); each costs 1.7 to 1.9 times the one before, and its card says what a day gives now and after and when it has paid for itself
  (`tyDay` tries a day out on a copy, by the same rules, so what the card says is what comes). It shows: racks with the site's tools, a grindstone, a bench, carts laden with what the site makes, lanterns, a bell (`tyDress`);
  they keep off buildings, roads, little houses and other yards, trees make way, and a building put up there moves them (`tyYard`). *Hours* (`s.hr`; `tyHours(s or null, 0-3)`): short, usual, long, day and night, x0.75 to x1.45;
  off shift people go home (`tyGo`). *The restless chance a day* (`tyRisk`: a number and its parts) grows with hours, days of long hours (`s.td`), hunger, no roof and a low mood, and falls with a chapel, a library, a tavern,
  carts, a foreman, a feast, rest. *Trouble* (`s.ur` 0 to 3): they stand about by turns with folded arms (x0.7), half of them talk in the square (x0.4), tools down (nothing), and after a day of that they leave one by one.
  *Cures* (`tyCure`: `feast`, `rest`, `tav`; when, in the faction's `cu`): a feast is a real one (`BUILT.feast`, `tyFeast`): two tables with food, a fire with a roast, barrels, lanterns, pennants, music, and everyone comes, sits
  down and eats for a quarter of a day; you may sit too. *The market* with stalls sells what lies above a fixed stock (`TY_KEEP`) for coins. *Two panels* in the one card layout: a site's (E at the site: `openSite`, `renderSite`)
  and Work under K (`tyWork`). Online the host decides and guests ask (`net.req`: `site`, `hours`, `cure`); saved with the world, older saves load as they were. Also new for all: the fourth to sixth worker of any site has a
  place of their own (`workSpot`); before, every third stood in the same spot.
- **edits191** (first slice: caravans keep to the roads; the owner, 29 December: "I don't want the caravans to go off mountain tops"). `spawnTraffic(h)` picked any way out of `trails` for a party of traders, travellers or a
  treasure wagon, and 16 of seed 4242's 53 ways are footpaths up mountains (`r.mtn`, slopes up to 1.36, up to 201 m high): 48 of 71 parties went up one. Now only roads between towns are asked. The wagons themselves, their trips
  from town to town and what they carry come with the rest of this file.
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
  A castle that grows in play is worked out in steps (`castleMaking`, `castleHolding`, `castleSetting`, `castleLaying`, each a generator run by `towerPrep`): in one go it held the frame
  the day turns on for 50 to 107 ms (tests/play/daily). `castleMade`, `castleHold`, `castleSets` run the same to the end at once.
- **edits193** (the real wagons) and `parts/caravan.js`; the owner, 29 December: "I also want you to find a better way for the caravans on the horses. They look stupid … They'll be traveling between cities or through cities to go
  to other places or towns where they are giving merchandise, depending on the amount of stuff that they have, they should have more cards on them as well", rich ones "surrounded by a lot of guards", and "you can upgrade how fast
  are caravans move through the land how much armor they have and how much it takes to take it down". A caravan was one horse with a box behind it that slid along a list of road points. *The wagon*: a farm wagon with four real
  wheels on two axles, seat, pole and linen on hoops, a two-wheeled cart for small loads, an iron-bound strong wagon for treasure (`WAGN` its measures, `WAGG.*` its pieces by the yard's own tools, `wgBody(size,colour,open,arm)`);
  two horses in harness and reins (`horseDress`, armour kind 4 in stable.js), a driver on the bench (`wagDriver`, `wagSeat`). What it carries is what you see (`wgPieces`, `wgOpen`): logs, planks, stone and bricks lie open, the
  rest stands in the game's own crates, sacks and barrels under the linen; 14 a wagon, up to five in a train (`wagSplit`). *The way* (`wagLineG`, a generator worked in small steps by `wagJobs`): from one town's market to another's
  by the roads for carts, corners rounded, on the right of the road, on bridges in the middle, clear of every wall; where a corner of the wagon behind would brush a wall the team swings out; no turn tighter than a wagon takes
  (`wagRound`: two roads meet at a fork, it cuts across). `WAG.trips` holds the ways between all towns within 1500 m (`wagTrips`), `wagLineOf(t)` one of them. *Driving* (`caravanAI`): 3.2 m a second, 2.1 in towns, the followers a
  wagon's length and a half behind; it stops for whoever stands in the way ("Make way!"), waits without a driver, unloads at the market for 38 seconds and goes on to another town (`wagNext`). Parties start and end out of sight
  (`trafficTick`, `TRAF`); 4.5 in a hundred are treasure: two strong wagons and eleven guards. *Drawn* (`wagPose`): the axles follow the team over the ground, wheels turn as far as it rolls, horses step by their own gait, one
  shape made a frame. *Stopping one* (`wagHit`, `wagRob`, `wagStrike`): any blow halts the train, its drivers climb down and run, chips fly where you hit; the robbed one stands empty on the road till nobody is by. It holds you
  (`wagHold`), not the townsfolk. *Your own*: at a town's stable, next to the carts, three lines of three steps (`KIT.wgspeed`, `wgarm`, `wgstr`: +20, 40, 60% speed; a fifth, a third, half less harm; ×1.5, 2.1, 3 strength), the
  next one shut behind your rank; they go with every trade (`wagLv`, checked by the host: `wagLvOk`) and the armour shows: boards, iron straps, iron plates along the sides. Goods sent wait till all roads and ways are known
  (`processCaravans`), then set out. Saves keep them in `wagons` (`wagSave`, `wagLoadAll`; caravans of older saves are taken up). In online play the host drives; a friend's page gets load, size and armour (`encMob`) and finds the
  driver by the bench (`wagPup`).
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
- **edits189** (the castle's second step; `parts/castle8.js`, `parts/castle9.js`, `parts/finds.js`, art `public/art/finds.*` made by `art-tools/finds.py`): *Rooms given a use* (`CASV`: twelve uses, what each gives and how many count; `casCan`, `casPrice`, `casFit`): in one's own castle a sign hangs by the
  door of every room of the palace and the great tower that is not fixed (hall, kitchens, gaol, stairs and gatehouse are); E on it opens its cards; the room is paid for and furnished anew where it stands, the old shape staying till the new one is ready. What was chosen is kept by the castle's fire
  (`KEEP.m[id]`: `u` the uses, `v` the vault, `s` which find stands where, `c` the bedchamber's cloth) apart from the plan, which stays as it was. *The vault*: chests in steps, a door, guards; coins in it outlive the ruler's death and pay the soldiers after the purse; by night, with nobody
  near, a thief may take some, and near you one walks in and out again and can be caught. *Rare finds* (`FINDS`, twelve scanned works, each once a world): six lie out there, at places worked out from the seed (great caves, shrines in the woods, shores, ruins), six are won by a deed of its kind (`FDEED`;
  now and then, by the fourth for certain); carried home they are given a place in one's castle (`KEEP.got`: which are taken, by whom). The host decides, a friend asks (`keepAsk`, `findAsk`); `keepClean`/`keepGot` take from a save or a page only what is such a thing. A town that grows leaves its castle
  standing (it was planned and shaped anew each time).
- **edits194** (what the wagons still lacked): *rare finds* (`spawnTraffic`, `wagFree`, `wagRare`, `WFINDS`): four treasure trains in ten have a third wagon between the two strong ones, open, on it one of the world's rare finds nobody has yet (the six a ruler's deeds win as well:
  `FDEED`), on a crate, roped to the rails, seen from afar, under fifteen guards instead of eleven; whoever robs that wagon has it (`findGive`, by the host), a friend's page is told of it in the wagon's own line (`encMob`), and what somebody has or what is on the road is on no
  second wagon. *Lanterns* (`WLAN`, `WAGG.hook`, `wagLamps`): every wagon and cart carries one, under its front hoop or on an iron crook; as it grows dark each is lit in its turn like the lamps of the towns; it throws a warm light nine metres round (the six nearest
  the camera, in the uniforms a room's candles use while one is indoors: `uLmpN.x` −1), its glow is seen as far as the wagon is. No light source, no new shader. *People who jog* (`pplStride`, `GAIT.jog`, `PJOG`): between a walk and a run (a guard beside a wagon, 3.2 m/s) feet slid by the whole
  of their pace; their legs are worked out for a stride of 2.4 m like the run's (edits179): under a tenth.
  *Troops sent from a War Room* (`wrMuster`) gather where there is room, of sixteen places round the hall the one with the least of a town in its ranks or before it: in worlds of version 27 the hall stands in the ring between the town's wall and the realm's, and 12 m to its side lay on the town's wall.
- **edits195** (the stands of a town's square and its market stalls) with `parts/square.js`; the owner, 29 December: "I really don't love all these simple assets that you make. I think they need to be much more detailed, much more
  realistic", and of the square on 28 December's pictures: boards, boxes and coloured balls. *The stands* (`squareParts(s,fc)` → `[shape, colour, surface, x, y, z, turn, scales]`, shapes in `SQ`): the notice board under a shingled roof with
  nine sheets that curl from their nails, written on (`SQN`: a crown and seal, a face, a wolf), the trading post under a ridged cloth with a counter, shelves, scales, coins and its book, the bank of dressed stone with columns, bars, a slab of
  stone slates and an iron-bound door at its back, the town's stable as a rail with a saddle on it, trough, hay sack and a horseshoe for a sign. What lies on them are the shops' own goods (`squareSet`, drawn by `goodsTick`), and can be stolen
  like those of a stall (`stkStand`), gone until morning. Places are as they were (`townSpots`), but for one on a bench of the square (`spotBench`); a realm's colour is dyed duller for their cloth (`sqDye`), their names hang over their roofs (`SQPLATE`). *They hold you* (`SQHOLD`, `squareHold`: bumps with `fx`, laid again when a town has been laid out anew, `c._sqh`), and people walk round them: a
  point of the town's ways that lies in one moves to its side (`n.at`), a way through one goes by its corners (the third entry of a link in `n.adj`, read by `cityRoute`), strollers now and then stop before one (`spotStroll`), and none ends
  inside (`strollPoint` over the old one, `strollPick`). *The stalls* (`stallParts`): oak posts on stone pads (`s.foot`: down to the ground on a slope), braces, a counter of planks, a striped cloth that sags, its scallops and an apron with
  the realm's hem, one woven whole each. Shapes are made behind the loading card (`squareWarm`).
- **edits196** (a town's market hall) with `parts/halls.js`; the same wish of 29 December, and the hall on 28 December's pictures: a box floor under two prisms, coloured balls on blocks, nothing one could buy. Now (`marketHallParts`, shapes in `HALLG`, colours `HLC`)
  flagstones in three shades with a kerb, oak posts on stone feet, plates and beams with braces, king posts, struts and purlins under the tiles (`ridgeRoof`, open to the gables), gables of upright boards, a louvred lantern on the ridge with a lead cap and vane, and two
  lit lanterns under its beams (`lampPut`). *Its stands are the town's own market stalls* (`hallStands(c)`, pushed onto `c.stalls` once the town is laid out: `hk` the trade, `hall` its hall, `y` its floor): the trades the square lacks, so that each thing is sold in one
  place (potter, weaver, chandler, cookshop; in a city a cobbler and a tailor too), which one can buy from, buy up and rob as any other; behind each stand its sacks, cask or crate (`hallBack`). `stallKind(s,i)` says what a stall sells wherever `STALL_KINDS[i%8]` stood. A stall's
  feet stand on the flags there (`SQ.pads(true)`). Four bumps behind the stands carry the fittings' mark; strollers choose the square's stalls only (`strollPick`). Shapes are made behind the loading card (`hallWarm`).
- **edits197** (a town's guild hall) with `parts/guild.js`; the owner wants every window in the game to be see-through, and real things for boxes: this was the last house in a town with painted panes. Brick laid in courses with
  corners, plinth, ledges and coping of dressed stone (`GLDG`, colours `GLD`), a stepped gable to the street that carries a round window of coloured glass, twelve windows with stone crosses (`guildWins`) and a door in a stone
  arch. Within (`guildParts`): one room open to its framed roof (`guildRoof`: trusses, struts and purlins under the slates), oak panels to the height of a man, two long tables with forms, the master's counter under the guild's
  arms, a stone hearth that burns, candle wheels; what lies about are pieces of `furn.js` (`guildSet`: plates, goblets, books, chests, a press). *It counts as a home does where glass, light and walls are concerned* (`glassy(h)`):
  real glass near you, walls that fold away for the camera (`cutWalls` up to `GLG`), candles and fire by night (`lampRoom`, `HFIRE`), its lit row of rooms from far, the window light on the street. The hearth stands at the back
  wall now (`guildX`), its bump with it; the pieces with a `top` hold you with the fittings' mark. Shapes are made behind the loading card (`guildWarm`). *The coloured panes of the chapels' round windows* had looked into the wall
  ever since they were made, so nobody had seen them (`rosePane`, now the right way round). The rims of candle wheels, in the taverns too, are joined in mitres (their corners had stood open).
- **edits198** (`parts/folk.js`; `docs/community.md`, slices 1 to 3) *Someone behind every counter, the same people every day, people who talk.* Stalls, shops, the trading post, the bank and the guild's counter stood unattended; a
  town came back with strangers in it; nobody ever spoke. *Who someone is* comes from their town and their place in its list (`folkSeed`), a trader from their counter's key: dice of their own while they are made (`folkAs`, `dice`;
  not Math.random, which every shape three.js makes draws from for its name). The same face on every visit and on every friend's page; nothing is saved or sent. *Traders* (`KEEPS`: trade, name on the plate, apron): where each
  stands (`ctrSpots`, kept with the town's stations: behind the board of a stall, in the room behind a shop's window, behind the guild master's counter; beside the trading post, the bank and the coach stand, which have no room
  within); from six in the morning to six in the evening the `KPR.max` nearest you within `KPR.r` metres (`ctrTick`, twice a second, one or two made at a time, when `folkOk` allows), made and let go only where you are not looking
  (`ctrSeen`) or as you arrive. They stay at their place, turn to whoever comes, talk, fold their arms (`ctrAI`); what you buy is reached over to you (`ctrServe`, called by `shopTrade`; the clip in `m.kact`, read near by
  `pplFollow` and far by `crowdWant`); every 8 to 22 seconds they turn to the sacks at their back for 2.4 to 4.8: only then does `sees23` say no, so a hand on the board by day is a matter of timing. One killed leaves the counter
  empty for three days (`KPR.gone`). *Talk* (`talkTick`, five times a second, one walker a time; `talkAI`): two townspeople who come within 3.2 m of each other, or one who stops at a counter, stand face to face and speak by turns
  for 7 to 17 seconds (the clips of `TY.CLIP`), then go on along their way; at most five pairs, none in a doorway, none after dark, none again for 45 to 115 seconds. *A smith's hammer* rings (`sfx` 'anvil') as it falls.
- **edits199** (the climb) *A rival you can always catch.* Two climbs played from nothing stood still at the goal "Outgrow <the weakest realm>": it had 105 power when the world began, 187 when they came to it after half an hour
  with 130, and grew as fast as they did; in another world the Dominion took it on the fourth day and the next weakest had 337. *The lowest rung* (`LOWR`, `lowrLook`, looked at with each round of the realms' affairs): the weakest of the
  game's own realms, and the smallest realm somebody rules. It raises, founds, builds and recruits nothing past 150 power, or 1.3 times that ruler's (`lowrWaits`); no realm of the game marches on its capital while every ruler is still
  behind it (`lowrKept`). *The goal* asks for 200 power at most (`GOAL_TOP`: "Grow your realm" where no rival is that small) and shows in three small signs what makes a realm strong (`POWER_OF`, `how` on a goal). *What one invests counts*:
  `realmPower` adds 2 for each level of a work site's tools, carts, shift and foreman. Realms somebody rules are no longer raised for nothing each dawn (`realmsGrow`). Two climbs since: past the goal at minute 33 and 43, every goal of
  the path done by minute 38 and 47. `tests/climb/bot.js` gathers again when it stands before a building short of its price.
- **edits200** (`parts/tools.js`) *What people work with stands where they left it.* Brooms and boots by doors, spade, fork, rake and scythe leant on free stretches of wall with a bucket or a basket of vegetables at their feet, the same on
  sheds, spades and forks stuck in the ground at a garden bed's end, barrows, baskets of what grows in the bed, buckets by water butts and troughs, a grindstone at the shops that cut (carpenter, cooper, butcher). Pieces drawn as furniture
  is (`furnAdd`), a set to each spot: `tlHome(c,h)` a home's, `tlOut(c,o)` a yard piece's, worked out from the place's own dice (`furnDice`) when you come near, a few at a time (`tlNear`, called by `goodsTick`); nothing is saved or sent, and
  `outsk`, which saved worlds compare, is left as it is. A spot is a frame `{x,y,z,ry}`, z out from the wall. A leaning tool is laid by its own points, not by its box (`tlReach`): foot on the ground, head at the wall; a stuck one by its
  foot. Nothing stands before a door or a window, on paving that is a street, or where something holds a body (`tlFree`, which leaves the tools' own bumps out, so that what stands where does not hang on where you came from).
  Barrow and grindstone hold you (`tlHold`, with the fittings' mark `fx`).
- **edits201** (towns seen from outside) *Light, ground, plaster and roofs that look like a real place.* The sky's light (`LOOK.skyC`, `duskC`, `nSkyC`, the tints `shT`, `nHiT`, `nShT`) was blue two and a half times as strong as its red,
  violet at dusk: shade lay blue on streets, floors and roofs. It is a cool grey now, as bright as before, the sun a breath less yellow. *The open ground inside a town's walls* is trodden earth (`terrainColor`, `YARD_C`): in pale country all
  of it (there it had been the broken stone of the heights), in green country in patches. It carries the mark of a dirt road (`trailF` 2 to 62, `pave` 0 to −1), only weaker; `ground.glsl` lays no broken stone where that mark goes over
  into paving (the mark's slope counts, taken along the screen's two ways). Tufts of grass in towns (`it.tn`) are duller, darker still at the foot of a wall (`it.wl`, afterwards). *Plaster* has lost a third as much (`limeOff`) and shows warm
  rubble, no grey stones. *Roofs* under a blue, green or violet flag are slate with a breath of its colour (`realmRoof`). Cabbages are leaf green, no longer mint (`beds.js`).
- **edits202** (`parts/day.js`) *One town, one day* (`docs/community.md`, slice 4). The day goes by the clock, not by the light, the same hours for everyone (`DAYP`: noon 0.25, afternoon 0.335, evening 0.44, bed 0.68; the morning at
  `dayMorn()`, later in winter). Three strokes of the bell: to the fields, the forge and the stalls, with pails to the well, bread to the doors. One stroke at noon: six in ten go to the nearest bench, stall, well or tavern door
  (`dayMeet(c)`, `dayRest`), sit, eat, talk. In the afternoon work again, and the children play tag round the well (`dayRing`, `dayPlay`). Two strokes: work ends, the stalls close one after another (`ctrOpen`), people walk home each
  at an hour of their own; the third of the grown-ups who live nearest are the tavern's regulars, each in their own seat every evening (`reg`). After dark some who are still out carry a lantern in the left hand (`lanSet`,
  `ARM_MAKE.lantern`, its light with the wagons' in `handLamps`). By ten all sleep but the watch (`nwMake`, `nwAI`: one, two in a city), who walks the streets near you with a light and says "All is well." once a night. *Who someone
  is* comes from their town and their place in its list (`dayNames(c)`, `dayName`): trade, home (found by their own dice over the homes, so that a growing town leaves nearly everyone where they were), how late they set out, when they go home, how fast they walk; *what they do* from person, day, part of the day and the n-th thing in it
  (`dayKey`, `dayGoal`), so friends see the same; picking functions that use `Math.random` run with the person's own dice (`dayWith`), and nothing of three.js may be made inside it. One way through a town is looked for a frame
  (`DAYT`, `dayGo`), and `cityRoute` finds it from a heap (a tenth of the time). Someone made when you come near is where their day has them by now (`dayPlace`); a town that grows keeps its people (`folkGrown`). Over 200 seconds of
  `waitT` without a way means "told to stay" (checks do that). *The bell* (`BELL`, `bellOf`, `bellTick`) hangs in the chapel, the cathedral, else on an arm at the notice board's ridge end (`SQ.bellarm`), heard to 170, 260 and 110 m.
  *Chimneys* smoke by the hour (`smokeShare`): nearly all at supper, few by night, lit and put out over a quarter of a minute. A village has two children at least.
  *Talk*: a pair whose town was let go in the middle of a word stayed in `KPR.G` for good, and after five of them nobody anywhere talked again (`talkTick` drops those who are no longer among `mobs`); a trader past closing time
  keeps nobody (`talkOk`). When must someone leave the tavern: `dayOwn`, worked out again when a new home lies across their way.
- **edits203** (`parts/street.js`) *Full streets, seen from afar* (`docs/community.md`, slice 5). Townsfolk and settlers are drawn to 150 m all round (`farFolk`; 80 before), so a town is peopled from its gate and from a hill. A great town (26 names
  and more) has names for its size: one for every 520 square metres, 380 at most (`folkMany`: a capital 360, a city 93), each with a home, a trade and a day of their own (`dayNames`; the first ones, as many as the town had before, hold its
  children, who play round the one well). Of these the ones whose hour has them near you are about, never more than `folkMax` (65, 48): `streetTick`, twice a second, works out where each one's hour has them (`dayWhere`, once for each part
  of their day, a few at a time), makes those within 132 m, lets go who is beyond 162 m, and those beyond 50 m who are out of sight make room for nearer ones. Whoever is let go stays, for that part of the day, where they were (`streetOff`).
  *Nobody comes or goes before your eyes*: made in sight, they come out of their own front door a moment later (`streetCome`). Whoever was killed is not back until the next morning (`folkDied`, `folkGone`). Small towns hold
  everybody, as before. Townsfolk 45 to 110 m off think every second frame. In `day.js`: a home already taken weighs 20 m a person (one to a home as far as homes go), one way a frame for the tavern's regulars too (`dayWays`), and tag
  round the well goes round whoever stands in the way, you too, and the open way where the ring is broken (`daySteps`, `dayRound`: children ran on the spot). In `castle3.js`: every tower of a castle stands on the ground; those whose
  rooms begin at the terrace had been drawn from there up only, and one looked in beneath them (`casTower`). Costs nothing one can measure: a frame's own work in the capital at noon 9.5 ms before and after, with twice the people in view.
- **edits204** (`parts/wear.js`, art `clothes.json`, `clothes.webp`, `clothesm.webp`) *Dressed for what they do*: real clothes on every townsperson and settler. Everyone had gone in the same black trousers and dark vest (27 of 48
  all but black from the hip to the shin). Now cloth lies over the artist's two townspeople: a dress's skirt, a tunic, a long gown, aprons of linen or leather, coif, straw hat, felt cap, kerchief, and a hood with its cape. *The
  garments* were draped on the bodies as they stand and move by the body's bones (each in three plainnesses); they are further parts of the body's own shape, so an outfit costs no draw more. `wearInit` cuts each body into at most 24
  parts by the artist's own pieces (shirt, legs, boot shafts, hair …); what lies hidden under a garment is left out. What someone shows is one number, a bit a part (`L.show`): the nearest get a list of triangles of their own
  (`wearGeo`, some fifty kept), the crowd's card folds the parts not shown into one spot. *Colours*: the cloth's picture holds only how bright it is (150 = the dye as it is); a second picture, kept without loss, marks the second
  cloth (lining, band, collar) and leather. The person's own dyes (`WDYE`: undyed wool, linen, madder, woad, weld …) come from dice made of what was drawn for them already (`wearPick`), so they wear the same whenever you meet them;
  `WJOB` says who wears what by trade (straw hats on the fields, linen aprons in bakery and kitchen, leather at the forge, gowns for merchants, courtiers in their realm's colours). Your settlers and every realm's dress for the work
  they are given (`WVIL`) and in their own clothes again after. *Hoods* go up in rain and snow and down after, each in their own time and never while you look at them from within 9 m (`wearNow`). *Cloth over cloth*: what lies over
  another thing is drawn as if a finger's breadth nearer, shirt and legs a little farther off (`WPULL`), so folds do not come through; the inner side of cloth is lit by the way it faces (`pplPlain`), so a skirt's inside is dark and
  a turned-in fold is not. A kerchief is never worn with a cape (its ends lie where the cape is: a coif instead); the far bodies' thigh straps are left away. *Drawing*: one array holds the artist's pictures, the clothes' squares and the far bodies' (`pplArrBuild`; it waits for all people's art; if the clothes' art does not come, everyone looks as before:
  `WEAR.fail`); the crowd's 24 numbers a person hold their colours and `L.show` (`crowdPut`). The outfits' second colourway is no longer used. The statues of king, maiden and scholar wear the same gowns in stone (`yMan(…,{wear})`).
  Soldiers, guards and outlaws are dressed as they were. Costs about half a millisecond of a frame's own work with sixty walkers about. The garments are made and packed in `art-tools/clothes/` (README there).
- **edits205** (`parts/seen.js`, `parts/shade.js`, `parts/farslice.js`) *Lighter towns*: a frame has a third to a half fewer triangles and looks the same (the capital's street 1.7 to 1.0 million, its square 1.3 to 0.7, before its wall 1.9 to 0.8). On the
  owner's laptop a million of them costs 24 ms a frame when it is slow; the picture's size does nothing about that. *Only what can be seen is drawn* (`SEEN`): when a town's block (`b`, `y` in `townSquares`) or a castle's outside is made, a helper thread
  looks at it from 39 sides (`seenOf`, sent to the thread as text: it may use nothing of the page) and puts the triangles that show first in the block's own list, then the rest, then a plainer list whose points are melted together in cells of
  0.3, 0.5 or 0.8 m. `seenLook`, each frame: a block within 26 m is drawn whole (panes are clear and roofs lifted only there), beyond by what shows, and by the plainer list where its cell is under a dot and a half. The shadow picture always gets the whole
  block. `geometry.userData.seen={n,all,far,cell,k}`; `seenPut(g,U,k)`. A block made ahead of your coming waits for its answer up to 4 s before it goes to the graphics card; one made in sight goes at once and gets its list later. No
  thread in a browser: everything as before. *The shadows of what stands still, a quarter a frame* (`SHC`, `shcFrame`): still things (`shcStill`: not moved for a second and a half; towns' blocks, trees, walls and furniture at once, by `userData.key` or
  `userData.land`) are drawn into a shadow picture of their own in four lists of equal size, the woods all in the first; the last whole picture is copied under the moving things' shadows each frame. What comes has its shadow in the same frame, what goes
  or sets off leaves its old one up to eight frames. The light's box moves by whole dots of the picture, so edges lie still as you walk. Outside the game's own frame (`SHC.in`: checks, benches) shadows are drawn at once and the blocks whole. *The far
  land* (`farLook`): its list goes round in 28 slices, laid twice, and only the arc before the camera is drawn; its inner rings (`FARL.inn`) only where the loaded land leaves gaps (`farCover`). A thing that is drawn as many and never moves by itself gets `userData.land=1`.
- **edits206** (`parts/hidden.js`) *What stands hidden is not drawn* (`HID`): behind the first row of houses, behind a town's wall, or beside the picture. In the capital's street that was more than half of what edits205 left (850 to
  320 thousand triangles in the picture itself; its square 570 to 245, pines 509 to 353), and 310 of the 368 people in view. Each frame begins with a small picture of its own, 160 dots by 90, in plain code (`hidSee`, 0.2 to 0.4 ms):
  how near the nearest thing nobody sees through stands in every direction, for this very frame, so nothing pops at a corner. *What hides*: homes, guild halls, cathedrals and towns' walls (`hidTown`, from `c.drawn`: what of the town
  is on the card), each as a solid of flat faces that lies inside what is drawn (`hidSolid`, `hidFill`; a dot counts only where the solid covers all of it, at the farthest it is there). Windows are open within 20 m, a shop's front,
  a wing's opening and a door that is not shut always (`hidOpen`); your own home and those folded away hide nothing. *What is hidden*: `hidBox(x0,y0,z0,x1,y1,z1)` gives 0 seen, 1 hidden, 2 beside the picture, 3 wholly in it. Towns'
  blocks by squares of 10 m (`seenOf` lays each list by squares, `U.cells`; `hidOf(m)`, `hidMesh`: the stretches seen are drawn one after another with the shape and shader set once), plants, garden beds and doors one by one
  (`hidLay(P,lists,counts,own,no)`, `hidList`: a second list `v` of those seen, sent when the set changes), the great wall's tiles (`hidTile`), people (`crowdAdd`, from 6 m on). A plant's box reaches as far as the wind bends it
  (`hidBend`: 1.5 m at a tall pine's top, 4 m in a storm). Whatever is left out still throws its shadow: for the length of the picture it stands on layer `SHADOW_ONLY`, which only the shadows' camera and pass draw; `hidEnd` puts all
  back. Someone behind a house has `m.cw.f` not equal to `CROWD.f`, though they stand there. Off with `HID.on=false`. Market halls, smithies, chapels, castles, trees and hills hide nothing yet.
- **edits207** (`parts/plates.js`) *Names you can read, clean edges, lamplight in pools* (the owner's pictures of 28 December). *Names*: the plates over shops and stands are laid on the finished picture, on the canvas's own dots,
  in a scene of their own (`PLSC`, `plateSprite`, `platesDraw`); each asks the drawn picture's depth at fifteen places how much stands before it and shows whole or fades (`vSee`), so nothing cuts one in two. `platesWarm` draws one
  behind the loading card. *Edges*: far from the world's middle, world places in single precision are half a dot wrong, so even a still picture was shifted and frayed a little every frame. The picture's motion is now measured from
  the eye (`_eyeM`; anything new rebuilt from depth must be too), the places within a dot a frame is drawn at never repeat (`dotAt(N)`, instead of a ring of 32), and `fxGather` keeps a count of what each dot holds (at most 6) and,
  along a strong edge, takes this frame's nine dots with weights that lie along the edge. The gathered picture's fourth number is 1 + count/64, or under 1 how far a dot lately moved by itself. `fxTAA` (large pictures) is as it
  was. *Lamplight*: a wall by a door lamp was brighter at midnight than at noon. Lamps are weaker, reach 8 m instead of 9 and fall off faster (`LMP.I`, `LMP.R`, `lampFall`, the same sum in `lamps.glsl`), their amber a little less
  strong; wagons' and the watch's lanterns likewise; realms' great fires, torches and hearths fall off as light does (`l.decay` below 0 is the page's own fall-off: 1/(1 - decay d²), eased to nothing at the reach).
- **edits208** (`parts/ways.js`, `parts/turns.js`, `parts/stamps.js`, `parts/stamps2.js`) *No long frames* (measured in real play: a frame that runs long is one job done at once). *Searches for a way* are a job: `navAsk(m,…)` queues one,
  `navTick()` in `update` works at it for 1.1 ms a frame (80 points where nothing is drawn), `navTake(m,gx,gz)` hands it over; `navPath(…)` still does one at once. A search looks only at land already made
  (`chunks.made` while it takes its step): before, one that ran on into the unmade made whole squares of it, trees and stones and all, in that frame. Who gets no nearer waits 8 to 40 seconds before asking again
  (`m.navNo`, `navWait`: your own men stand), and while you stand on a wall, tower or roof your men below stand and look up. Walkers and searches know a stone by how far it reaches in 32 directions (`holdWide`, `holdKeep` in
  hold.js); you yourself are held by its true shape, as before. *A ruler* saved in their keep is put back into it the first time they are thought of (`m.kset`: people are saved without their height). *The clock*: every 24 seconds each
  realm feeds, builds and raises, each morning they rise and found towns. That is now a queue of steps, `TURN.q`: `turnEcon()` and `turnDay(day)` fill it, `turnTick()` does one a frame at least, up to 1.5 ms; what a step sets
  going (a hut's shape, a town's growth, a new town) goes behind it with `turnSoon(f)`; one that waits for another town to be laid out (`yield 1`) goes to the end of the queue; `turnAll()` does all that is left, before a save (`serialize`). `econTick()` and `dailyTick(day)` called by themselves do everything at once:
  `econTick([realm])`, `realmsGrow(day,[realm])` one realm. A new town is looked for a ring at a time (`findCityGen`, `foundGen`) and laid out on the side like a growing one, bare ground until then (`CITY0`); `foundTown` does it at
  once. *A town's growth* pauses after every home, wall, stretch of street and parcel, keeps the heights already worked out (`hcache` is shared, not copied, from world version 23 on: the ground does not change) and finds the garden
  beds on the side (`bedsGen`; `bedShed`). *Written once*: the compass and the small map stamp letters and signs from small pictures (`stampOf`, `stampAt`, `labelAt`, `CMPG`, `cmpStrip`, `mapSign`); distances over 100 m go in steps
  of 5. The save every two minutes takes three frames (`saveSoon`). A horse's armour, the easing of roads, a castle's shape and ground that is only coloured anew pause more often.
- **edits209** (`parts/known.js`) *People who know you by face* (docs/community.md, slice 6). Each of a town's people keeps how they think of you: a warmth, 0 at first, whatever your step in the world. It is kept with you,
  `pth().fk[key]=[warmth, its best, the day it last grew, what for (bits), how much that day]`, at most 300 (`knRoom`; whoever once reached 5 stays); `knKey(m)` is a counter's place, a tavern's town or a person's own dice,
  null for guards and the watch. *What moves it*: `KN_ADD` (a purchase 0.5, paid work they saw 1, a greeting 0.2 up to 1), each once a day, 2.5 a day in all; seen stealing -2, a blow -4, a death in the home -3 at once; the rest of
  the home gets half (`knKin`, by the town's list as it is now: a growing town moves some). Each day you play moves a tenth of the way to three fifths of its best. *What they do*: `knEye` (a stranger glances for 0.4 s, someone who
  knows you holds your eyes 1.2 to 2.4 s, guards and traders at their counter as before, below 0 never), from 2.5 a nod across the street, from 4 a raised hand and a call (`hail`), from 6 two steps toward you (`meet`), from 8 once
  a day twelve seconds at your side (`knWalk`, `m.wb`); below 0 a shoulder (`shun`), below -2 they walk off first. One after another, the warmest first, five a minute (`knNext`). *You greet first*: "Greet" on E within 6 m while
  you stand still (`knActs`, `knHi`; not while everything near is offered, `AIM.near`); your hand goes up on your own figure (`knMine`) and in first person (`HAND_HI`). `knArm(M,turn,side,share,t)` lays a raised arm with an open
  hand over a figure's own motion; the bones go back before its next step (`knKeep`, `greetRise`). *Whose name you read*: from a best of 1 on "Kenric · Townsperson" instead of the realm (`knLabel`). Townspeople are each page's
  own, so nothing is sent to friends. Along with it: *a town's square* (its places, what holds you there, its drawing) is put up a part each half second while you are still on your way; it took 8 to 17 ms of one frame before.
- **edits210** *The picture no larger than the card has time for* (the owner's play of 30 December, measured by the live page's own reports). While the game's own work takes 24 to 34 ms a frame every late frame is explained by it
  (edits141) and tells nothing of the picture; that was taken for room to spare: the picture grew from 0.7 to 1.27 dots, its card told 34 to 50 ms, and when the work grew short again 33 ms a frame were still put down to it, for three
  minutes. Now the card is asked first: `qualFit()` is the most it told of a picture it had in time (`QUAL.okG`, between 14.5 and 24), `qualOver(G)` clearly more: then a late frame is the picture's, whatever the work, and a size left
  for that is not gone back to for want of proof (`Q.byG`). Where under 60 % of the frames of the last six seconds tell of the picture it grows only as far as the card had in time before. Sizes kept by the choosers before are
  forgotten (`realmstead.qual6`). In the reports `gp` is `[told, 0, told, okG]`; `pa` adds up as it goes along (each part waits for the ones before it): a picture's true time is about `pa[0]+pa[7]`.
- **edits211** (`parts/lend.js`) *Could you lend a hand* (docs/community.md, slice 7). Now and then somebody in the town you are in needs one; `LND.a` is the one there is: `{k: kind, m: who asks, w: who thanks you, s: state, t:
  since when, L: its things}`. *When*: by day, on foot, at peace, nobody after you (`lendFree`); the first 3 s after your first step into a town, later ones 90 to 150 s after the last ended; six a day at most, no kind twice
  (`lendDay`, `pth().lnd=[day, how many, kinds' bits]`); two in three from somebody who does not know you, if one is as near (the other sort counts as 40 m further off). `lendBegin` tries every kind still open at once, so that a
  town whose children are all indoors has another. *They ask without a word* (`lendAsk`): a hand raised to you, called out every other time, 2 s later a glance at what it is about (`LNK` `look`: at an apple to one side of you,
  never one that lies on the line to you; stooping to the sack, which stays where it is; a child looks this way and that), and you again; every 5 s, later 8. Look at them or at the thing: "Help", "Pick up", "Carry", "Take along"
  on E, nothing else on the screen. *Where* (`lendRoom(c,x,z,R)` gives a function `(x,z,how wide,also clear of people's ways)`): not before a door or counter, on the wagons' way, in a trader's gap, by a bench, stand or bed
  (`tthKeep`), nor on the ground before a hitching rail or against its horse (`TTH.g`, which `colsHit` does not know); all four who stand somewhere ask it: whoever asks (`lendSpot`, 5 to 15 m before you, beside the way sooner
  than on it), each apple (`lendFloor`), the sack and whoever waits at the door (`lendSill`: the sack against the wall beside the door, they beyond it, so the door stays free), whoever is missed (`lendAside`). *How it goes*
  (`lendTick`, twice a second; `lendAI` moves them in place of their day, `m.lnd`): who asks is chosen, and takes up basket or sack, out of your sight and comes your way (`come`); before you it happens (`tip`; before your eyes
  and how far off is always measured from you, `lendView`, never from the camera, which stands 8 to 16 m behind you in the usual view); `ask`; after 50 s, or 40 m off, it is seen to without you (`others`). Nobody walks against
  you: their way bends round where you stand (`lendStep`). *Thanks*: they come up to you, hold out a hand (`Interact`), and 0.9 s later two coins or a loaf are yours, one spoken line, `knAdd(w,'help')` (+2); then a bow of the
  head. *Apples*: the basket (`ARM_MAKE.basketE`) tips, five fall and roll to free ground (`lendFly`); whoever walks into one, you too, sends it rolling on (`lendKick`). *The sack*: E takes it up, `player.load`: across both arms
  (`lendHug`, once everybody is posed: `lendDraw`), motions `X~load` (made in `armClips`, chosen in `armWant`; the far figures have them too, men and women: `crowdMoves`. A name they lack is handed over as its plain gait,
  `crowdBack`: before, somebody with a sack who dropped out of the nearest twelve stopped the picture for good), in first person a second sack between your two hands (`lendArms`, `HANDS.ldM`, made behind the loading card); half
  your pace, no run, jump, dash, blow or tool, E only "Set down" (`lendDown`; by itself when you ride, swim, climb, sit, build, fall or are struck). They walk ahead to a door, their own if it is not far (`lendDoor` looks at one
  house each half second), wait and beckon when you fall behind (`lendLead`). Set down within 4.5 m of its place it counts as brought, and they carry it the last steps themselves. *The child* runs up to you, from behind too, and
  then stands before you (`lendBy`); it follows your own steps from the last of them it can go straight to (`lendTrail`); whom it misses (`lendKin`: of its own home if about) stands and calls out of your sight, a dot on the
  compass (`lendDot`); found, they stoop to it. No child has grey hair any more (`makeCitizen`; the dice are thrown as before). Broken off (an enemy, you on a horse), a sack under way is put down before its bearer (`lendFeet`),
  and what lies stays till you look away; basket and sack are put away where you do not see it too (`lendTidy`). Townspeople are each page's own, so nothing is sent to friends. Another world made or loaded while the sack is in
  your arms: `lendClear` takes everything of theirs out of the old one.
- **edits212** *A frame's own work made lighter* (the owner's laptop, 30 December: 14 to 24 ms of it in a frame of 16.7; in a realm 46 minutes old, measured here by turns, 27 ms before and 20 after, one frame in ten over 40 ms before and over 29 after). *What is out of the picture is not
  posed*: the lent figures of the nearest twelve (`F.vo`), animals (`vculBeast`, `R.vo`) and wagons with their teams (`wagPose`) are neither moved joint by joint nor in the scene while neither they nor their shadow can reach the
  view (`vculGone(R)`, `vculBall(x,y,z,r,fall)`: a ball swept down the sun's rays; the crowd has had this since edits99). They are back in the very frame they come into view; an animal's lent shape rests where the animal is
  (`B.lx`, `B.lz`), so it does not set off at a run when seen again. Whether a wagon stands there is `w.shown` now, not `w.g.visible`. Who is out of view and 24 m off or more thinks every second frame, with that frame's time
  too. *Walls asked for by the point* (`camWall`: the camera's boom, who stands in the sun): each square's list has its places and reaches side by side (`colsQuick`, as pushing people out has), and so have the buildings
  (`structPos`: `c` how near one must be to be in a wall of theirs, `f` the round of their ground, for `structFootAt`); a quarter of the time, the same answers. *Who stands in the sun* is asked of four people a frame (`SUNQ`:
  you first, then first come, first served; up to twelve while some have never been asked); it was everybody whose half second was over, often a dozen in one frame. *Also*: the squares of land about you are listed when you step
  into another one (`CHW.want`), a soldier looks for a foe among those within sight only, and the background work gives way in a full frame (`jobMs`: at least 2 ms where there is room for them, down to 0.7 where the frame would
  come late). In the frame reports `dw` is the picture's own work: where everything stands, what of it is in view, shadows, the drawing calls (`DRW`, `drwAt`).
- **edits213** (`parts/woods.js`) *The woods' shadows, a little of them in every frame* (the owner's recording of 31 December: riding, one frame in every few came late). The shadows of what stands still are drawn a quarter a frame (`SHC`, parts/shade.js), but
  whatever wears the woods' material went into the first of the four parts whole: in thick woods that frame drew 690 to 760 thousand triangles and its three neighbours 50 to 130. Now the trees, stones and bushes that can throw a
  shadow into the picture's box are laid once a round in lists of their own (`wshLay`, `WSH`: by kind and plainness, 48 m round you as they are, plainer to 96), whichever way you look, each one step plainer than it is drawn, and those lists
  are dealt out over the four parts by their triangles: about 90 thousand in every frame. `WSH.on=false` is the old way. A third of a millisecond every fourth frame.
- **edits217** (`parts/rain.js`, `parts/leap.js`; the owner's pictures and recording of 31 December). *Rain* was 1,800 soft dots a hand wide round the player, in rooms and stables too. Now 4,400 drops in three boxes round the lens (`RAIN`), all
  worked out by the graphics card from the time: thin streaks as long as a drop falls while a shutter is open, never thinner than a dot of the canvas but fainter instead, laid on the finished picture on the canvas's own dots (`rainDraw`,
  after the gathering of frames, before the name plates) and hidden by the picture's depth; snow is small soft flakes that drift. Where a drop bursts and what keeps it out comes from a map of the 48 m about you (`rainMapGen`: roofs of towns, inns,
  castles and your own buildings, bridges, water), a little a frame; splashes on paving, few on grass, rings on water. Within doors none falls, through door and window one sees it. *What is wet* (`RAIN.wet`, uniform `uWet`): earth, paving and roofs
  darken in 22 s of rain and dry in 75, level bare ground holds water that mirrors the sky. *A horse jumps* (`LEAP`): it had gone on galloping in the air. Its legs are read from how it rises and falls, not from a clock: off its hind legs, all four
  folded at the top, the forelegs reaching for the ground, then on in its gallop on the leg it landed on; the rider goes with it; a friend's horse by the height it is at. *The mouse* (`LOOKM`): any key or click while you play catches it
  again, a browser that refuses it lets the bare mouse turn the view, and its pointer shows only when there is something to point at (`body.play`), or after Escape. *One treasure convoy at a time*, and none for two minutes after one set
  out (`WAG.strongT`): three trains had set out in a row, each with its own message. *The thick grass has the tone of its ground* (`mdwSoil`): a tuft was drawn up to five times darker the smaller it came out in the picture, and wore the ground's
  tint whole where the ground itself wears it by how grassy it is, so on a town's lawn it stood as dark stars and in the cold woods as pale plumes. Now it reads the drawn ground under it and keeps to that at every distance and every
  size of the picture; greener than bare earth, lighter towards its tips. A square of land that gets other colours has its tufts laid again (`mdwGround`), one coloured again as it was does not. *The City Centre's
  steps*: two of its three broad steps carried you but had not been drawn since edits122, a remark in the middle of a line had swallowed them.
- **edits214** (nothing of a beast in a wall, the town's stable, the thatch's edge, sawn ends, the washing line) and `parts/mews.js`; the owner's pictures of 31 December, with one word: "fix". *The horses in the wall:* a town's boxes were 1.7 m deep and a horse is 2.5 m long, so its rump or its
  muzzle stood in the boards at the back; and every beast was held off walls by one ring round its middle only. A box is 3.7 m deep now inside the same stable (`MEW`; the plan's `l27.stable.bay`, the piece in `c.outsk` and what holds you are as they were). The horse goes in head first, turns round on the spot
  about its own middle (3.4 s, `m.tn`) and looks out of its half door; the door swings open before it and to again behind it, waits for one who stands in its sweep (`mewDoor(o)`: `a` how far open each leaf is, `to` where it swings to; `mewMet`, `mewTick`, one instanced draw of five leaves for a stable within 230 m), and a horse whose door is
  blocked stays in for now. Horses wait for you when you stand in their way, and hold you off. *Every beast's two ends* (`BODY`: nose, rump, half width by kind; `bodyHold(m)` once a drawn frame, after its turn is known): a ring at each end is pushed out of walls, posts, blocks and what you built, which shifts and turns the body; a step or a turn for which there is
  no room is taken back. Only within 80 m of you, only when it moved or turned, only where a wall is near (`bodyWalls`, asked once a metre). The horse you ride takes you with it and loses the speed into the wall. Horses in their own box (`m.lv.k` in, turn, out) go by plan. `m.flo(x,z)`: the height of a floor a beast stands on (`beastGround`). *The stable's look:* bedding is a
  heap of loose straw with stray stalks, as dark as the box is; the lower leaves' boards stand 3 mm apart with the dark behind; the upper leaves are doors standing open against the wall: 4 cm thick, 8 cm clear of it, on strap hinges at the post, hooked back. *A thatch's edge* (`strawRim`, `CUT_S` 5.4375): the edge was numbered by the whole roof's steps,
  so along a gable the straw stood in squares like a film's; the straw now runs on over the rounded edge and under it one sees cut ends (its own branch in surface.glsl), at gables, eaves and the ridge's cap, on every thatched roof. *Sawn ends* (`grain` kind 3): a board's, rail's or beam's end takes the board's own colour, a little paler and greyer; logs, stumps and split wood keep their pale yellow.
  *The washing* (`WASH`, `washLay(o)`): rope and cloth follow one rule (`washY`), the rope lies over both cross beams and is tied round the posts, each piece is folded over it and pegged, falls in shallow folds to a straight hem and stirs in the wind by how far it hangs down (`WASHU` in the vertex shader; its shadow does not). `clothBar` in `doorBar`: what hangs between two
  points bars the view, so `wallBetween` and the crosshair do not name who stands behind a sheet.
- **edits215** (the owner, 31 December, five pictures and the word "fix"; code in `parts/aimlight.js`). *The light lies on the thing itself* (`HIL`): it was laid on every dot of the picture whose place in the world fell inside the thing's box, so on
  ground, grass, ferns and other trees too. Now the thing alone is drawn once more into a small mask (`POST.hi`), each dot kept only where the picture's own depth is the thing's (`hiFrag`), and `postFinal` takes the soft light and a thin rim inside
  the edge from the mask (`tHi`, `hiR`). Whose shapes: a tree, stone, bush or log is its one instance in the woods, bent by the same wind (`hiWoods`; a trunk's light fades out 1.7 to 3.1 m up); a person or beast its real figure with what it wears and
  holds (`hiFigure`); a door its leaves (`hiDoor`); all that stands in towns, houses and your own camp the triangles inside its box, less the ground, looked for once in slices of 0.7 ms and kept (`hiFind`, `hiStill`, 24 things). Its three shaders are
  made behind the loading card (`hiWarm`). *Which thing is meant* (`aimOff`, `aimMeet`, `aimFirst`, `aimPick`, `aimStrike`): from behind you the look went from your chest along the camera's direction, a step to the side of the dot. Now what lies under
  the dot comes first, then what is nearest to it as the picture shows it; trunks and great stones hide what stands behind them (`aimWall`); the thing E acts on, the thing lit, the thing your axe strikes and the name are chosen by the same measure, and
  never one thing is lit and another meant. A tree has its name only with the axe in hand or once it has been struck (`aimNamed`). *A tree house* is in the build wheel (Home, `BUILD` `treehouse`, 40 wood, `treeSpot`, `tryPlace` → `raiseTreeHouse`), no
  longer an offer at every great oak. *Nothing dissolves in dots* (`WGLS`, `updateFade`, `SEEW`, `SEEC`, `SEE_WAY` in `makeFlora`): leaves that hang between the camera and you are not drawn, a trunk in the way is left out of the woods by the shader
  (`seeTrunk`) and laid over the finished picture as even glass; it follows from where the camera stands, nothing is laid out anew and nothing fades by the clock. The two dot patterns that stand still on the screen (walls near the lens, far panes) now
  change from frame to frame, so that the gathering makes them even. A fern's leaf is painted anew (`fernLeaf`): fifteen pairs of whole leaflets in place of forty small ones with rows of gaps. *A felled tree fits its stump* (`trunkCut`, `STUMP`, `FELL`,
  `fellStart`, `fellDraw`): each kind of trunk is cut once through its own triangles; the stump is the lower piece and what falls the upper, so bark, thickness and middle are the same; it tips over the cut's edge on the side it falls to and has its own
  sawn face. `STUMP_R` (twice as thick as the trunk) is gone. A beast's box follows its figure (`AIM_MOB`: a horse's head is before its middle).
- **edits216** (the owner, 31 December, pictures 12, 13 and 15 and the word "fix"; code in `parts/bridgeway.js`, `wallstair.js`, `willow.js`, `signpost.js`). *A small bridge meets its path* (`bridgeFit`). Its ramps had a length worked out from the land as made (`bridgePlan`), while
  the road's own ground is eased along the road and once more when all roads are laid; and they ran straight on whatever way the road went. Now a bridge is a line of points from foot to foot (`b.N`): the deck from bank to bank, and at each end a ramp that
  follows the road's line out to the first place where the road lies level under both its corners, the climb is easy and no other road comes in from the side (`brWay`, `brFoot`, `brCross`). What is walked (`b.ramps`, one a leg), the rails that hold you
  (`b.cols`) and what is drawn (`bridgeMesh`: boards sawn to a wedge round a bend, ramps boarded or walled down into the ground, a sill of flat stones across each foot, posts at the corners) all follow those points. It is fitted again when the ground
  under it has moved or another road comes in by it (`bridgeStale`, `bridgesRefit`: one bridge every 0.4 s, all of them when the roads have been smoothed). On a hillside, where the path's middle lies 20 cm or more under its higher side, broad steps of
  stone go on down to it (`b.steps`). Two waters of one road less than 11 m apart leave no room for two ramps: the decks go on over the islet and meet (`brIsle`, `brJoin`); the second of two such bridges used to be left out, and the road went through the
  water. Roads, their ground and what the roads go by (`x, z, L, yD`) are as they were. *The stairs up a realm's wall* (`stairGen`, `stairGeos`) were boxes of the wall's own grey, 42 cm high, a hand's breadth short of the wall, their rail's posts beside them.
  Now each is a flight of stone steps 20 cm high built against the wall: worn pale treads standing out over the stone, the open side closed down into the ground, the rail's posts on the treads. No face of it lies in the plane of a pillar's side, a stretch's end
  or a walk (it stands a few centimetres along, or a tread 2 cm lower). What is walked and what holds you is the same. *A signpost* (`signMake`) stands in the game's light and haze: its post and boards were of a plain material that knew neither, so a
  far one was a black bracket in the air. *A willow's strands* (`willowTwigs`) near by are two or three thin twigs a card, each of its own length and turn, tapering to a tip; far ones keep their cards, now ending in a point. *The white line down a
  mountain* was a crack: the far land lies about a metre under the loaded squares and was cut away exactly at their edge, so while a nearer square was still missing one saw between the two; it now runs on 4 m under them (`FARL.mat`).
- **edits218** *A browser that shows only thirty pictures a second* (the owner's reports of 31 December: every frame of ten minutes 33.3 ms, the quickest 32.2, the longest 34, the game's own work 8 to 12 ms: a battery saver). The chooser took it for a
  slow card, put the card's clock away and drew at the second smallest size, for nothing. A slow card and such a browser are told apart by drawing nothing: after a second of frames that all take two sixtieths while the game's own work is
  short, the picture is left standing for two or three frames (`QUAL.hush`, at a still moment or after 1.2 s; the world goes on); frames that take two sixtieths even then are the browser's doing. `QUAL.V` is the time between two pictures, a
  sixtieth or a thirtieth of a second, and all that was judged by the sixtieth is judged by it (`qualK()` = 1 or 2; `qualBeat`, `qualBeatSet`). At thirty the picture goes back to the size it had as the slow frames began and may be one size
  sharper, not two (`QUAL.top`), nothing is remembered for the next visit, the card's clock is believed again, `jobMs` gives land, towns and walls 1.8 times the time, and a new picture counts for more in the gathered one while the view moves.
  Sixty come again: known at once by two quick frames, else asked after 30, 60, 120 s at a still moment, and at once when the charger goes in or out or you come back from another page (`qualAsk`). The pause menu says so (`#beat`), and one note a
  visit. In the frame reports `bv` is the beat (17 or 33). Sizes kept before are forgotten (`realmstead.qual7`).
- **edits221** *Buy a shop, set it down where you look, turn it* (the owner, 31 December: "They should be things that somebody can buy that will be added to their land wherever they place them … a player should be able to add or construct their city or town or
  buildings however they want"; plan `docs/owntown.md`, code `parts/setdown.js`). The build wheel has a page "Town" (`TOWNB`, `WSEC.town`) with the towns' eighteen trades (`SET_KIND`, `SETD`, structure ids `s_butcher` …), each a real house of the towns' own kind: counter,
  workshop, sign, furniture; its coins are its worth in the towns (`SHOP_WORTH`) and a builder's skill saves timber and stone only (`cost.firm`). A fire of its tier within 150 m opens a card (`townLock`). *Where it goes*: where the middle of the picture meets the ground, its front
  edge at least 5.5 m from you and at most 26 m off (`setLook`, `setSpot`); its door faces you until you turn the mouse wheel (`setTurn`: 33 points of scroll are five degrees), then it keeps its heading; beside another front it takes that one's heading and line
  (`SET_ROW`, in `setSpot`: within 8 degrees and half a metre). What refuses a place is asked in `setBad`: buildings as turned rectangles (`rectsMeet`), fires, roads, water, slope, others' land. The kinds one could build before that ask only for room (`SETF`: house, bakery, market, school, farm,
  stable, war room …) are set down the same way; works bound to rock, wood or a river keep the old two-metre grid at arm's length, and so do the tests' pages (`AIM.near`) for all old kinds. *What stands before you* is the building's own shape in the world's light, a little
  see-through, green or red (`setGhost`, `setDraw`, `setMat`: first its depth, then its picture; the last four kinds are kept). The ground before a front is cleared as the ground under it is (`setFront`): a boulder of the wild used to stay on the doorstep of whatever one built. *It is a shop
  like any other*: `shopKey` of its place, till, stock, sizes and trader; the shops round one fire make a town object of their own (`OWNT`, `ownTowns`, `setTowns`; `own:true`), so counters, traders and `shopTick` work as in the realms' towns; the second of a trade by one fire takes half (`setShare`).
  Whoever rules the land holds it (`setHolder`, `setOwned`): an enemy who takes the fire takes the shops, a shop beaten down gives back what lay in its till (`setKeep`), one given up seven tenths of its price (`setSell`). They do not count against the limit your rank sets (`shopsHeld`).
  Your own people come by and pay (`setErrand`). In a shared world a guest asks as for any building; the world's list marks a set-down shop (`s:1`), so the host can strike out one that no longer stands.
- **edits224** *Builders raise what you set down, and you may hammer along* (the owner, 31 December, asked how a bought shop goes up: "Builders raise it": you pay, mark the spot, villagers build it over a few minutes, helping
  makes it faster; plan `docs/owntown.md`, code `parts/raise.js`). What you click down is a building site first, a structure of a kind of its own: `'~'+id` (`rseOf(type)` gives the kind it will be), so nothing that asks for a
  shop, a house or a barracks finds one in it. It keeps the seconds of one builder's work still left of all there were (`s.rz`, `s.rn`; `RSE_T`, `rseTime`: a house 180, a shop 300, the big ones 360 to 480); two builders do two a
  second. *What stands of it* is the finished building's own pieces, from the same kit in the same place and so by the same dice: `rsePlan` sorts them as houses go up (footing; posts and beams; rafters; walls course by course;
  the roof from its eaves; the chimney; windows, shutters, door: `RSE_W` each one's share of the work; where no timber frame reaches the eaves the walls come before the rafters), divides walls, rafters and roof into pieces a
  builder could lay, and lets a piece that would hang in the air wait for what holds it. All of it is one shape whose index is sorted so; `rseDraw` moves its draw range. It is worked out in the frames after the click, a little
  in each (`rseWork`, `rseMake`; `rseWhole`: now). Beside it lie timber and stones, less as they are used up, and a scaffold with a ladder stands while walls and roof are made (`rseYard`). From the first its footing holds you
  like a floor, the walls from the moment the posts stand. *Who works there* (`rseCrew`, `rseTake`, `rseAI`): up to four of your own with nothing to do, else hired hands who walk up from out of sight and go again; they hammer at
  places round its walls (`rseRing`). Where nobody is within 112 m two do it by the clock and nobody is moved about. *You*: look at it, E (`rseNear`, `rseJoin`): a hammer in your hand in both views, three builders' work more
  (`RSE_ME`, times your skill at building), until you step away, take another tool or press E again; the line shows its name and how far it is. When the work is done the site goes and `buildFor(...,true)` sets the building down
  in its place (`rseDone`; `rseMine` tells its owner). Works that need rock, wood or a river, farm, stable, pasture, statue and training yard still stand at once, and so does everything in the tests' pages (`rseNow`: `AIM.near`,
  unless `RSE.all`). Saved as far as it stands; a friend's page draws the host's count and moves on by its rate in between (`rseTold`), the friend's hammering is asked for about each second (op `raise`, `rseAsk`). An unfinished
  one taken down gives back half and the share not yet used; goals and "only one" count a site as the building; whoever takes the fire takes its sites.
  *Found by a reading of it and of edits221 before it went out* (`crew.test`): hired builders (`m.bhire`) take no jobs and count as no mouths (`assignJobs` had sent them to every open place); a site gives back what was
  really paid (`s.pk`, the share a builder's skill left of the price: `costK`, `rseBack`), and building teaches you when the building stands; a site claims its land as its building does (`DISTRICT_TYPES`), and when the one
  takes the other's place (`siteGone`, `addStruct`) claims, walls and plants are not made again; of a house half built only the shell holds you (its furniture is not there yet); E at a site you hammer at says Stop; a set-down
  shop's size is kept on the building too (`s.lvl`), for whoever holds the land next; what a friend's page has asked the host for takes its room at once (`SDN.sent`); hired hands go with the host who leaves (the bit 256 of
  `encMob`); a home of two floors you built (the tavern) carries you up its stair (`pushOut` → `homeFloors`: until then nobody could reach its rooms).
  *Found by playing it with a friend*: two builders who met at a wall pushed each other over its low footing and stood inside when the walls went up, so they go along the walls by the line itself now (`rseAI`; `rseNext`: only
  to a place with nobody on the way there or at it), and the places round a site are judged by all that will stand there in the end (`rseRing` by `R.last`); a friend's page that has counted ahead of the host waits for it
  instead of taking pieces down again (`rseTold`, `s.ra`); your own free people always come before hired hands.
- **edits219** (`parts/bank.js`) *The bank looks like a bank* (the owner's words). It was a booth of 2.6 m on a town's square. It is a house now, after those the merchants' banks of Florence and Bruges had. *Below*, seven
  courses of large rough blocks that stand out from the wall, laid in bond, the corners long and short by turns (`bkCourses`, `bkBlocks`; the lengths grow with the house, so a wide one costs no more); two leaves of oak full of
  nails, a fan of iron and glass over them, eleven wedge stones round it; small high windows behind iron bars, deep in the wall. *Above* a moulded course smoother stone, two arched windows with a little column in each, a round
  red shield with seven gold coins between them (no three balls, nobody's arms), a heavy cornice on brackets, a low roof of tiles. *Within* one tall room under oak beams: the counter with its green cloth, a balance, open books,
  a dish of coins and a strongbox let into it; the banker's raised bench, ledgers in calf and vellum on their shelves, a guild's chest with three locks; at the back, behind an iron grille with a locked gate, the barrel-vaulted
  strongroom; a bench of stone for whoever waits; lamps. It is a kind of its own (`h.kind==='bank'`, not a home with a trade), all its places from one plan for any width and depth (`bankPlan(h)`), made as the guild hall is:
  rooms one sees into, walls that fold away, hidden faces, rain on its roof, door leaves (`b0`, `b1`). *In every town but a village* one home by the square is the bank (`bankPick`: near the square, facing it, without a trade, at
  least 6.6 by 7.5 m, among the plots that are built from the first day on, and nothing asked of it that changes when a capital rises, so a growing town keeps it; `bankFit`, at the very end of a town's plan, `c.bank`). It keeps
  its number, place, turn, size and the people who live in it (`isHome`), so nobody's name or face changes and a saved world needs nothing. Its flat wall stands 11.5 cm further in than the home's did (`BKI`), so plinth and
  blocks end where that wall was: the woodpile, the bench, the barrels that leaned on it stay where they are. Whatever has to know where a home's walls stand asks `homeU(h)`, `homeV(h)` (the light of its rooms, its glass,
  looking in, what of it is drawn from afar), not `h.w/2`. Where no home is large enough (worlds made before generation 8) the booth stays. The square's list of places has the bank with `in` (the house), `door` and `aim`: its
  counter is inside, whoever strolls to the bank comes to its door, the banker (`KEEPS`) stands on the step behind his counter, its name hangs over the door (`bankPlate`; under the sign where edits220 hangs one). The page is the
  one it was (`bankCards`). *One's own*: a card among the workplaces, 90 stone, 30 planks, 20 iron, 120 coins, once a Town Square's fire burns in the realm (`bankFire`; the host asks too); the same page at its counter, headed
  with the realm's name. It is set down as one's houses are (edits221: where one looks, turned with the wheel, its front in the line of its neighbours') and raised by builders (edits224: `RSE_T.bank`, 480 seconds of one
  builder's work; `bkLay` tells them which part of the work a piece is where its shape does not: the cornice goes with the last course of the walls, the tiles over ridge and hips with the roof; until it stands the grille before
  the strongroom holds nobody, or whoever is in there would be caged for minutes). The villager who keeps it goes in at the door, round the counter and up on the step (`bankJob`), and out again when he gets other work
  (`bankOut`, `m.bk`); a friend's page sees him on his step (`bankPup`). Whoever finds himself in the strongroom, because he saved in the home that is a bank now or stood where one was built, is set down before its door
  (`bankSafe`, asked where the game notes which house one is in; whoever makes the gate open one day asks there whether it is). *For later*: the strongroom's gate is a leaf and a piece of what holds you of its own (`vgate` on it
  in a town); nothing opens it yet, there is no robbery. Triangles from close by 11,100 to 12,100 (the homes beside it 5,000 to 12,200), about 2,450 beyond 58 m, 611 beyond 115 m; no new light, nothing worked out each frame. It
  runs with the shops one sets down (edits221) and the builders (edits224) and stands before edits220, which looks for `bankPlan`. *With it* (`doors.js`): the strip over the joint of two leaves comes down to half a millimetre
  over the sill's stop; one had looked through a slit 3 mm high there, in the guild halls too.
- **edits220** (`parts/signs.js`) *Every shop has its sign over the street* (the owner: shops should "be easily recognizable with signs. I want you to take references from old signs, like the baker or the bank"). Before, a thing
  from the shelf, half a metre at most, hung under a shop's eave; smithies, the guild hall and the market hall had none. Now one emblem of the trade, 0.9 to 1.2 m, hangs from an arm of wrought iron, worked on both faces, 2.6 m
  and more over the ground, its flat side along the street, so that one reads it from either end. *The emblems* (`SIGN_MAKE`, after the old signs in `docs/signs.md`): pretzel, red ox head with cleavers, apple, fish, steaming
  pie, windmill, shears, black shield with three shuttles over a bolt of cloth, boot with a spur, horse's head in a horseshoe, anvil with a gilt hammer and a shoe on its horn, axe and square, barrel in a hoop, jug, ring of
  candles, barber's pole with basin, mortar, hand with a quill, open book, covered cup, flower, the tavern's ivy bush on a slanting pole, the inn's gilt star, the guild's wreath with six tools, the market's scales with weight
  and fruit, the bank's red shield with seven gold coins, the mint's coin under a crown; twelve more are made and tried for trades to come (beekeeper, brewer, wine, cheese, dyer, tanner, gems, mage, harbour, shipwright, hunter,
  coach; `SIGN_LATER`: made only when asked for, hung nowhere yet). `SIGN_OF[kind]()` gives one: its shapes by colour and surface, its hooks, how far out, how deep, how wide it hangs. *The arms* (`signArm(form, reach)`): A a bar
  with a straight stay, for the poorer trades; E a scroll in the corner and two smaller; B the same richer with a gilt leaf; C an upright with tulips, for the guild, the market and the inn; collars, scrolls, rings and links are
  real shapes. *Where* (`signSpot(h,c)`): on the wall between the floors of a two-storey house, clear of windows, shop and door; the guild's over its course of stone, the market's on the gable's middle post, facing out over the
  square, the bank's between its shield and a window; before a low house, whose eave is lower than a sign must hang, on an oak post (stone foot, cap, two iron straps) just beyond the eave between counter and door, away from
  people's ways, trees, lamps, beds, stalls, other signs. `signsFit(c)` lays all of a town's at the end of its plan: no random draw, nothing moves for them; a post holds you (`fx:1`). *One call for all*: `signHang(S or K, kind,
  {x,z,y or g,ry,form,post,lamp})` hangs one on any wall or post at any turn, inside a town or out of it (`signBuilt` does it for what one builds: healer, library, school, mint, florist, bakery, forge, bank, and for a house of
  the town's kind set down with `shop:'butcher'` and so on, whose `own` is the thing built; it asks no town). *While builders raise it* (edits224) the sign is hung out last of all: `rseMesh` now makes the finished building with
  its sign, `signLast` marks the sign's pieces, and `rsePlan` puts them at the end of its last work, after windows, shutters and door: first post and arm (or the arm on its wall) in one piece, then the emblem in one, so that
  nothing of it is ever seen without what holds it. What stands before you while you choose its place shows its sign too, and nothing is set down into a sign, nor so that its own would hang into a neighbour (`signRect`,
  `signBars`, asked by 221's `setBad`: about 3.3 m before a front stay free, which makes a street). A shop's name floats right under its emblem, never before it (`signPlate`). One's own shop: the awning ends before the sign
  (`signRoom`), at the third size a gilt crown sits over the sign's post or arm and a pennant flies there (`signGild`). Bank, tavern and inn have a small lantern on the arm by night. Stalls keep their small signs. *What it
  costs*: all of it is part of the town's joined shapes (no mesh, no material, no light of its own); each has a plain shape for afar (960 triangles on average, 1,890 at most) and finer work near by (2,110 on average, 3,820 at
  most); in the capital from a street 81,000 of 2.4 million triangles in view (3.4 %). It stirs in the wind near by: the joined shape says in its four wall bytes how deep under the arm a point hangs, which way the street runs,
  its own beat, and by 17 that it hangs; `cityMat`'s shader does the rest. Its metal is surface 0.28 (`SGM`), lit as arms are (`signShader`), so that nothing else in a town changes. The 27 the towns use are made behind the
  loading card (`signWarm`: 0.9 s on the test machine with three times the work it can do; not measured on a quiet one).
- **edits222** *Ways worn by feet* (the owner, 31 December: "Pathways should form naturally in the land"; code in `parts/wearpath.js`). Where people walk again and again the grass lies flat and thins, then trodden earth shows
  through it in places, then there is a clear footpath 0.8 to 0.9 m wide with a broken edge; where nobody goes any more it is grass again after three days of the game. *What is kept* (`TROD.sq`): squares of 16 m, made only where
  somebody has walked (4 KB each): for each half metre how many went over it lately (`n`, in 256ths, 40 at most) and when the last one did (`t`). How much of it is left follows from the time when it is read (`trodLeft`: a third
  less each day), so nothing is worked out for places nobody goes to; a square with nothing left is let go (`trodSweep`, one a frame). *Who wears it* (`trodStep` at the end of the walkers' loop: two subtractions a frame, the
  rest once every half metre, `trodWalk`): your own people, townsfolk, settlers, guards, travellers and the players count one, who strolls about home 0.3, a horse ridden or led 2.5, a wagon 3 in two ruts, a beast led along 0.7,
  beasts that graze nothing (a flock wore its whole paddock bare). A foot is shared out over the four half metres about it and comes down nearer the middle of what is trodden already, so a way stays narrow. Nothing is worn on
  roads, a shovel's path, paving, floors, in the feet of buildings, crops, on the beach below 1.4 m, in desert, mesa, ice and snow (`trodFree`; sand and snow have their prints, `tracks.js`). By walks one after the other: three
  leave nothing one sees, five a trace, seven the first earth, ten a way, fifteen a clear one. *Seen:* a picture of 512 by 512 half metres that rolls along with the camera (`trodMap`, `tTrd`), each square of it sent to the card
  by itself, 1 KB, and only when somebody has walked there (once a second at most) or now and then as it fades (`trodDraw`). The ground's shader reads it once: the lying grass is drier, the earth comes through by three sizes of
  noise, so its edge is nowhere a line, in the road's tone a little greyer and darker (`uTrdC`), with fewer pebbles, trodden 4 cm into the light; far off, where a dot of the picture is longer than the way is wide, it fades
  (`fw`), or it would glitter. A road or a shovel's path keeps its own look where a way crosses it. The thick grass gives way (`trodGrass` in `mdwCell`, lower at the rim), flowers, ferns, tufts and bushes whose leaves would hang
  over it go (`trodPlants`, one square a second). *Used:* a stretch of worn ground seems up to 45 in 100 shorter to whoever walks it (`trodC`): in the searches for a way round (`navPathGen`) and for everybody who sets out for a
  place more than some 8 m off (`trodAsk`, once a place; `trodWayGen`: the cheapest way through lanes half a metre apart beside the straight line, at most 15 in 100 longer, worked out in `navTick`'s slices after those who are
  caught fast). On a worn way they keep to its middle, a hand's breadth to the right, so those who meet pass each other. Where there is none they do not walk a ruler's line either: the way bends gently by the ground, alike for
  everybody. Those who work at one place go to it and home by one line, though each has a spot of his own at both ends. So the ways draw together: the same walks wear a fifth to a quarter less ground. From road to road, in a
  fight and in a town where nothing is worn people go as before. You yourself go 1.08 times as fast on a clear way. *Something set down on a way*, a building or its site (edits224): what was worn under it is gone (`trodUnder`,
  from `addStruct`; not for what comes with `noClear`: a world being loaded, a site that turns into its building), the ground of buildings is left out of the lanes (`bad`, `row`; a metre apart when a broad one, a farm or a
  stable, stands in the way), so the next who set out go round it, half a metre or more from its walls, and wear a new way there; what is left of the old one on both sides grows over in three days. *Kept and shared:* `trod` in a
  save (`trodSave`): squares on claimed land and by what was built, fifteen steps, a letter for each run of empty places, 20,000 letters at most, packed anew only where somebody has walked since; an old save loads without. In a
  shared world the host counts and tells the others of the squares within 150 m of one of them, each every ten seconds at most, ten at a time (`trodSend`, message `trod`), all of those near when somebody joins. For other code:
  `trodAt(x,z)`, how worn the ground is there, 0 to 1 (roads and paving 0).
- **edits223** (the owner, 31 December: "lead to tie up horses at specified stables or posts around the map"; asked with examples: all four of them) *posts and ropes*, `parts/tether.js`. *A post* P (`TTH.by`, by its name) is a
  rail for two or three horses, or a single one with a ring where there is little room: posts of real wood rubbed pale where ropes ran, a rail at 1.05 m, iron rings, hoof-worn earth with a little straw, a trough beside it at the
  towns' stables, and at an inn where the ground at its left end is level and free (`tthPool`). It is worked out from the land and the towns as they stand, with dice of its own (`tthTownGen`: every tavern, the saddler's, the
  stable's stand, some shops, outside each gate; `tthRoadsGen`: where roads meet and every 400 to 600 m along them, worked out a little a frame when another road is laid; `tthInn`; `tthOwn` for what players build and for your
  stable): nothing is saved, nothing is moved, `c.outsk` and the town's lists of what holds you stay as they were; its holds are in a grid of their own (`TTH.g`, asked by `pushOut` through `tthHold`), a place is only taken where
  doors, counters, ways, stands and benches stay free (`tthKeep`, `tthFits`). The rail that stood before an inn and before your stable is one of these now. Within 64 m each has its whole shape, one made a frame (`tthMake`);
  farther off all are plain sticks in one draw (`tthFar`). *Tied or led* is `m.tth` ({k post, i place} or {l whose hand}), the host's word, read before `horseMind` (`tthMind`): a tied horse stands there whatever it has learnt,
  lowers its head, looks up when you come, pulls back and calls when a beast of prey or a fight is near; it walks to its place by itself, round the end of the rail (`tthGo`). A led one (`tthLed`) keeps to the very way you went,
  a rope's length back, as fast as you go, wades as deep as it has learnt, gives ground when you walk at it, leaps what you leapt if it has learnt to jump so high, taking off by what lies in the way (`tthOver`, `TTHV`), else
  comes round; where it cannot follow the rope slips. Afloat it passes over a rising bed and comes up a low bank like the horse under you (`tthFloat`, in `moveMob`). A post by the way stays while a horse is tied to it, also when
  another road strikes it off the list; a rail torn down lets its horses go. *The rope* (`TTHR`): one mesh for the sixteen nearest, from under the chin to the ring, a hand or the saddle, hanging by its length, bent on the
  processor into arrays that are there from the start. *Other people's horses* (`tthStock`, `TTH.HL`): two to six tied in a town, one at every inn, another set each day from the seed, pictures on each page that think nothing, a
  place always left free at a rail; E takes one: it becomes a horse on your rope (`tthSteal`, `tthTaken`), a theft by the rules there are when seen (`crime23`), and known in its own town for a day (`m.tht`, `tthLaw`). Yours:
  once a night one tied horse in twelve is taken, at an inn one in twenty-four, none at your stable or on your own guarded land; its prints lead from the post to where the thief rests 230 to 290 m off, and he leads it on when
  somebody comes (`m.stl`, `tthNight`, `tthRob`, `tthTrail`). *The pack horse*: a pack saddle (25 coins where horses are sold, or on your stable's page) with two woven panniers and a rolled blanket (`tthPackG`, `tthDress`),
  sacks that rise with what is in them (`tthSacks`); sixty pieces, one panel (`tthCards`), `m.tpk`; one under a pack is led, not ridden (`tthGrab`). *Your own rail*: `hitch`, six wood, Land → Home, set down where you look and
  turned like every building (`setdown.js`), at once, on your own land or nobody's; the rail lies along the back of its ground (`TTHS`), so it may stand close before a wall, but never before a door or a counter (`tthDoors`,
  `tthSetBad`; nor may a building be set down with its door on one); what you see before it stands is the rail itself (`tthGhostG`). Saved and sent in `encMob`'s eleventh field (`tthOut`, `tthIn`), a guest asks by the op `tth`
  (`tthReq`); which strangers' horses are gone today is `TTH.gone`. Old saves load as they were.
  Whatever a town's posts must keep clear of is listed in `tthKeep`; a trader who stands at the back of a stall or beside a stand of the square needs 1.55 m, or whoever comes by runs on the spot between him and the rail.
- **edits225** (`parts/ownland.js`) keeps the land round a player's own Town Square open. A fire raised to the Town Square grew a whole town round it, that filled the middle of the land and left a ring a dozen metres deep to
  build in. Now it grows none (`owlOpen`, called where `playerTown` laid the town out): the ground, the trees and the space stay, the fire is marked (`t.open`, saved, and told to friends with it), its land reaches 92 m, further
  with each greater fire (`OWL_R`, `owlR(t)`; it ends 20 m before a town, though never nearer than any fire of its stage reaches), as wide while the fire burns at all (`claimRadius`), and the realm's wall stands at its edge.
  Towns that grew in older worlds stay and grow on (`t.city`), so do those of the realms the game rules; an older world's square without a town, or one taken from another realm, opens too (`owlMark`). For the towns' code such a
  fire is a town of its own (`OWNT`, `setTowns()`; `c.pub` its stands, `c.townSpots` their places, `kind` as a grown one's would be), numbered below nothing where a town's number is kept (`cityIdx`, `cityBy`). What a grown town
  has on its square is bought and set down like a shop, on the wheel's page Town, first section Square: notice board `t_board`, coach stand `t_coach`, guild table `t_guild` (`OWK`; drawn by `square.js`'s own `squareParts` in
  `owlStand`; a station of theirs carries `spot`, and opens `owlTown(s)`'s page: beside a grown town that town's, so one place has one price); a player's own market is the trading post (its middle stand); 1.3 m before a stand
  stay free (`owlBars`). The square at every fire of that stage has the towns' own well, that one looks down into and drinks from, on a stone kerb where the ground slopes, and three real benches (`owlSquare`, `t.well`, `t.cols`,
  `t.stations`), in place of a box well and planks on blocks, one of which stood in the well. How far a fire's ground reaches for attackers, defenders and what falls with it: `owlReach(t)`. From the City Center on (a castle bore
  the fire of a grown town; without one stood pillars on slabs, a stage later blocks on one another, and well and benches were gone) the fire is a monument of its own, `owlFire`: a paved round place of `OWP` 11.2 m with the
  well, the benches, four lamps and four flags of the square (`owlSpot` finds each a place clear of what already stands there), steps all round as many, as high and as deep as the fall of the ground allows, a carved pier with
  half columns that bears the bowl, from the Grand Beacon on one of two storeys with blind arches below and the realm's cloths above, 0.45 m higher with each stage; what holds you are its steps (posts with `walk`) and the pier.
  Its place is kept free of trees, stones, flowers and buildings (`owlPave`, `clearArea`; `setBad` keeps the room from the Hearth on). One looks past a friend who stands in one's own place (`aimBoxes`: under 0.36 m), who took E
  from the thing before both. The tests' pages keep the generated town (`owlOn()`: off while `AIM.near`, unless `OWL.all`).
- **edits229** (`parts/brew.js`) *Honey, grapes, hops, beer and wine* (the owner, 31 December: "I want there to be more options in terms of building and resources, and just a ton of options in terms of how the player can play,
  what they can construct, the resources that they have"). *A good is one line* of `newGood(k,{n,ic,col,v,row,…})`, *a place one line* of `newPlace(id,{n,cost,slots,desc,sec,after,size,hp,tier,secs,draw,look,hour,work,…})`, both
  at the end of the file (what each field says stands above the two functions): from that line every table that asks for one is filled (names, pictures, worth, stores, wagons, shops, food, market lists; Work page, plan, ground,
  health, builders' site `~id`, gives and takes, wear and tool), so saves, friends' pages, prices and wagons take a new one with no line more. `NEWG`, `NEWP` hold them; the rest of the page asks only these two. *Beehives*
  (`hivesDraw`; 12 planks, 8 fibre; from the Hearth): a bee stand as on the heaths, two shelves with six skeps (`skepG`: one rope of straw wound up, bound with split bramble, the mouth at the foot or, on two, high up) under a
  shingled pent roof whose front plate lies in the forks of two trees, all of it hewn by hand (`hewnRod`, `bentL`: a timber with waney edges along a bent line), riven boards behind and at both ends. They fill by themselves to
  six, in a day where something blooms within 25 m (`bloomsBy`), half as fast elsewhere and in winter; a jar stands there for every two; E takes the honey (`hiveActs`, `hiveTake`; a friend's hand asks the host, op `honey`). A
  few bees fly out and home by day about the hives nearest you (`beesTick`), none by night, in rain, in winter. *Vineyard* (30 wood, 6 fibre, one worker) and *hop garden* (24 wood, 8 fibre, one worker): riven stakes that bow a
  little and their rods (each rod follows its stakes' own line), trunks and poles are the building's, leaves and fruit many copies of one plant's shape in three grades (`growSet`, `growLook`, `vineGeo`, `bunchGeo`, `hopGeo`,
  `coneGeo`), set out anew when season, store or your place asks for it: bare in winter, shoots in spring, gold and russet in autumn, a hop's bine a column of leaves half a metre thick. `s.store` is what hangs there ripe (30 at
  most): the host lets it ripen (`growHour`: grapes from late summer through autumn, hops late summer to mid autumn), whoever works there picks of it (`growWork`, op `pick`), good farmland bears 1.3 times. *Brewery* (40 stone,
  30 planks, 8 iron; Town Square; one worker): a stone house of the towns' own parts with a louvred turret on its ridge (`turretG`), after a brewhouse in the Upper Palatinate; inside, after the brewer Hans Franck of Nuremberg
  (1506) and Jost Amman's cut (1568), a round hearth of dressed stones with an arched mouth and split logs lying across one another in it (`drumG`, stone by stone), the copper with its black band and two rings, a hood of lath
  and lime over it with the soot of years under it (`sootG`, one sheet a wall, its shade laid on point by point with `userData.vt`), the mash tun bound with withies, trough, tub, a staved scoop on its long pole, a press with two wooden screws after one of the 16th
  century (`pressWood` …), a rack for nine casks that fills as beer and wine do in the store of who rules it (`brewLook`; a guest who rules sends the number, op `casks`); its casks are the towns' barrel bound with bundles of
  split hazel over the iron (`'cask'` in `WAREK`); empty casks stand outside. Three grain and one of hops make three of beer, three grapes one of wine, about twenty a day for one brewer (`BREW`, `brewWork`); which, one chooses
  on its page (`placeCards`, `placePick`, `s.mk`, op `make`). While it works the chimney smokes, while it brews steam goes out by the turret (`s.steam`). *What they are for*: honey and grapes are eaten; a honey cake (2 honey, 2
  flour, an egg, by a fire) makes running cost a third less hunger for five minutes; a mug or a cup makes a blow hurt a tenth less for three minutes, the third within a minute makes the view sway (`swayTick`); one help at a
  time, a small round picture by the hunger with a ring round it (`aidTick`, `player.aid`, saved). F eats plain food while you are hungry, a treat at 80 and more. Beer and wine in your store are poured at a feast and on an
  evening in the tavern and make both gladder (`pourOf`, `pourOut`). *Trade*: wine is dear where no vines grow (`vinesBy(town)`), beer costs nearly the same everywhere, no town pays more for any of it than it asks. All shapes
  made once and kept stand in `GOODW` at the end of the file: from the twelfth second of play, once your fire is a Hearth, one is made each fifth of a second, so that the first brewery somebody sets down does not make them all
  in one picture. *Found on the way*: a place that takes time to raise needs its site's entries too (`newPlace` makes them). F drinks last of all: hungry, food comes first, honey and grapes too; hurt with a full belly, bread or
  cooked meat, which heal.
- **edits230** (`parts/posts.js`) *Posts are timber* (the owner: "All the wood just looks like regular brown sticks poking out of the ground, super straight, like street lamps and lanterns"). Before, a street lamp was a turned
  iron pole, a fence's post an eight-sided rod, all of one shape. Now all of it comes from one maker, after two dozen photographs (`h/posts/PICTURES.md`: Caxton Gibbet, field gates, riven fences, finger posts). *The timber*:
  `pstRod` leads a section through points, so a post has a bend, a lean, a thicker foot and knots; each of its sides has a skin of its own: hewn, cracked, or still in its bark (`o.bark`, `bk` its corners). A crack is a seam
  between two boards of the old timber shader (`pstSeams`, `pstRound`), so it neither costs a triangle nor breaks into dashes far off; a deep one is let into the side as well (`pstCleft`). `pstWear` darkens the foot, greens it
  away from the sun, rubs the edges at the height of a hand and bleaches the head (`userData.vt`: a tone for each point, taken up where shapes are merged). *What there is*: `pstLamp(v)` eight standards (six hewn posts with an
  arm through them, a curved brace, pegs and a hook; two forked trees whose one limb is left long, one of them in its bark), `pstPick` which of them stands where (by the town's plan, never the neighbour's); `pstFence(k)`,
  `pstRail(k)` eight riven posts and rails each, set by the place (`pstSet`); `pstFinger` the finger posts at forks, `pstSign` the post under a shop's sign, `pstSpar` flag poles (tapering, between two pinned cheeks from 4.4 m,
  else wedged; truck, line and cleat), `pstTorch`, `pstFire` the lamps and flags round a fire with what holds you there. The lantern hangs plumb from its hook and its light sits in its glass. *Weight*: a lamp far off is a plain
  stick inside the post (`pstCore`, 122 triangles, the old one had 336), the timber itself is drawn to 115 m, pegs, iron and the setts round the foot to 58 m. All shapes are made behind the loading card (`pstWarm`). *The rest
  that stands upright*: `worked(name)` in the edits file hands one of the page's `yWood` things to `pstWood`: the same sticks in the same places, but `pstStick` takes their edges off, lets a stout one bow a centimetre, darkens
  its foot and cracks it; rods become grown poles (`pstPole`). Ends that were left out because they stood in another piece are closed and go 14 mm further in, for a worked post is a little slimmer than the stick was. So done:
  market stalls and booths, the notice board, the square's rail, the well's frame, the market hall's posts, lychgates, weapon racks, quintain, dummies, tilt posts, drying posts, a pen's gates; scarecrow, banner pole and maypole
  by hand. A timber bridge's rail posts too. A stall's posts go on down its legs (`pstLeg`), corner for corner, where the ground falls away. What one builds oneself: `K.post` puts one of twelve hewn posts (`pstPost`) round the
  old stick: a plain one along the same bent line, a sixth thinner, stands in each and is what one sees from 58 m on (`pstHeart`, `pstPostH`, `pstFirH`; what it is made
  after is kept in `PSTH`); `K.pole` a young fir in its bark (`pstFir`), used for the scaffold of a building site, whose ledgers are logs now. A pen's gates hang from two iron hooks in the post.
- **edits232** (the owner, 31 December: "I want a player to have to make the ground flat, maybe with a tool or something, similar to a shovel, but that compacts the ground down to a certain extent before they're able to build on
  that land.") *level ground first, stamped with a rammer*, `parts/rammer.js`. What builders raise (edits224) begins as a plot: `rseBegin` gives the site `lv` (`lvgAsks`: a kind that is raised, in a realm a player rules, not the
  instant way of building the tests use) with the height it is to have (`lvgLevel`: the middle of the ground under it; beside something that keeps its ground, a road, a neighbour, the fire's paving, that one's height, at most
  0.6 m off the middle), and patches of about a metre, each loose, half firm or firm. Four stakes with a strip in the realm's colour and a slack cord mark it (`lvgMesh`, `lvgMarks`). `lvgPlan` says where each of the land's
  points goes: those under the building and before its door (`lvgUnder`) to the level, those within 4.2 m to a bank no steeper than a walker takes; points that something else stands on never move (`lvgHeld`). *A blow*
  (`lvgStrike`): the points within reach move by up to 0.3 m, a patch within 2 cm of its level becomes firm under one blow well aimed or two, and bare (`lvgBare`, on the worn paths' map). All firm: `lvgDone` takes the stakes out
  and the builders come. *The tool*, a pole with a block of oak shod in iron (`ARM_MAKE.rammer`, `ARM_POSE.ram`, clips `Idle_Loop~ram` and `Ram_Drop`, one's own hands' rows), is made of 6 wood, at a workbench's page or by E at a
  plot; it stands sixth among the tools once you have it. In hand, a ring shows where it falls, the line under the dot how much of the plot is ready; anywhere else it levels the land toward your own feet, wherever the shovel may
  dig. From a Town Square on, up to two idle villagers stamp along (`lvgCrew`, `lvgAI`), and before they take their hammers they put the rammers down. *Friends*: a friend's blow is asked of the host (op `lvg`) who strikes it,
  the moved earth goes to all as the shovel's does, and a plot's state travels with its site (`structUpd`, `structFull`); a plot is saved with its patches (`lvgPack`, `lvgClean`). Steeper land can be built on than before
  (`setBad`), for it is made level first, and what one is about to set down shows at the height it will get.
- **edits233** (`parts/walls2.js`) *Walls built like real ones, and a choice of what your own is made of* (the owner, 31 December: "make the building mechanics much better, make the walls", "change the aesthetic of certain parts
  of their city, like what the walls are made out of, either wood or stone, or reinforced steel", "design based off of these pictures"; after Conwy, Visby, the Limes palisade, Trelleborgen, Biskupin, Kanzach and Cahir). **The
  pieces one sets down:** `wall` is a palisade (split and round trunks of their own thickness, height, lean and colour, points hewn in three or four cuts, bark in patches, two rails pegged or tied with withies on the side toward
  your fire, earth heaped at the foot), `stonewall` rubble in lime (spread foot, stones standing out of the face, uneven coping slabs, squared stones at ends and corners, a slit here and there, moss and rain marks). Each is made
  from its own place (`swlPiece`, no two alike), goes on where its neighbour stopped, closes corners and T joints (`swlBoxes`: what is drawn closed holds you) and follows the ground. The pieces of a 32 m square are one mesh
  (`SWL`, `swlMake`, slices of 2 ms), whole near you (500 to 850 triangles), slim far off (70 to 124). Same size, cost, strength and saves. **The wall round your land:** a fire of a player's carries `wmk` (1 timber, 2 stone, 3
  stone bound with iron; not set is stone, as in every older world and round every realm the game rules), `wnx` what it is being changed to and `wsec` the seconds left. Every stretch, tower, gateway and step is one of the many
  of its make (`swrBuild`, four shapes a make: `swrFar`, `swrFarTower`, `swrFarGate`, `swrFarStep`), and the nearest (12 to 38 by quality, 16 to 38 m) are made for their place instead and drawn as one mesh (`swrNear`: split logs
  leaning in, a breastwork of boards, earth held by logs behind, gate towers of posts and boards with an open fighting top, flights of stairs boarded plank by plank (`swrStepW`); rubble with coping, flags and a tooth; squared
  stone, some of it left rough, its joints held by iron cramps (`swrLaid` knows where the picture's stones lie), the anchor of a tie in every stretch with rust running from it, a band of iron under the walk, straps that hold the
  plate on each tooth; leaves standing open and a portcullis in the crown of the arch); the ring's towers have an open top with teeth and no point any more, in every realm (`pillarGeo`; the owner, 28 December: "I don't really
  love the triangle peaks ... you need to get rid of them"); what faces away from you is left out, and the plain ones they stand for go to the end of their square's list (`swrShow`) so that nothing is drawn twice and hidden ones
  cost nothing. What stops you, the walk, stairs, gates and bridges are the same for every make. **Chosen** on the Town page (heading Walls, `swrCards`), only by who rules, paid at once, and built from the gateways outward in 72
  seconds (`SWR_SEC`, `swrSet`), with a scaffold at each place of work and two hired hands hammering there while somebody is near (`swrMen`). **Worth:** a gate and a stretch bear 0.6, 1 and 1.7 times as many blows (`swrHold` in
  `damageGate`, `hitWalls`), a dragon's fire does twice as much to timber, and a besieged town's walls count by the same measure; a ring round open land, that counted for nothing, now does (`swrWalls`). Saved with the fire, told
  to friends in `structUpd`; a friend's ruler asks with `{op:'wall'}`. Two walls at the very same place are both drawn (`SWL.at` files one of them, both have their ends), and a friend's page asks the host for a piece at a place
  once (`player.wsent`, three seconds).
- **edits241** (the owner, 31 December: "if people take a loan from the bank and they don't pay it back in 3 days, then they have people that constantly try to chase them around the map and try to kill them. You can kill them,
  but they'll come back every 20 minutes with more and more people until you pay what you owe or you die. And they take all your money.") *the bank's men*, `parts/debt.js`. The day before a loan falls due there is a word.
  Overdue, the bank takes your savings first; what is still owed is hunted for: three men, and two days (twenty minutes) after them five, then seven, nine ... twenty (`DBT.N`, `dbtSize`), from the third gang on with archers,
  each gang tougher than the one before (`dbtStr`: the first at two thirds of a soldier), the sum a tenth higher each time, two and a half times the loan at most. They know where you are however far you go and come out of sight
  behind you (`dbtFrom`); who falls 130 m behind leaves the world and follows by the clock until he steps out near you again (`dbtHunts`). *They want the debtor and nobody else*: `m.debt` is whom a man is after, `hostileTo`
  answers for him alone, nobody minds your killing them, your own guards fight them. *No house is a hiding place*: they come in by the door (`dbtHouse`), leap the table between you (`dbtLeap`), climb every stair one behind the
  other (`dbtStairs`, `m.stw`), run along a town's streets (`dbtStreet`, `m.dpt`); on roofs and rocks they wait below. A man who comes no nearer counts as caught fast, as an army's does, and looks for a way round. *The end of
  it*: pay at the bank, or E "Pay 127" at any of them (`dbtPay`), or fall to them: then purse and savings are gone and the debt with them (`dbtDie`; a death with them within 45 m counts as theirs); your vault and your shops'
  tills stay yours. The loan's fields: `w` warned, `g` gang, `at` the next one's time, `top`, `n` how many are left, `lead`; saved with your savings. *Online* each page keeps its own loan's clock (before, a friend's loan had no
  consequence at all) and asks the host for the men (op `dbt`, message `dbt`), who moves them. On the screen `#owechip` "You owe 127", a red mark on the compass for each man. A page that gives the world up to another player
  forgets whom it hunted (`becomeGuest`, `dbtReset`); each debtor's own page tells the new one within twelve seconds.
- **edits242** (the owner, 31 December: "invent a way so that the player can look inside their inventory and see what they have of each thing. If they don't have anything of that item, don't even show the item, but only show the
  inventory that they do have multiples, or that they do have singles of.") *your bag*, `parts/bag.js`: the page `#bag`, opened and shut with I, the first card under Tab. `bagList()` makes one card for each thing there is
  (`tcard`): food, materials, riches, tools, what you wear (`KIT`), rare finds, dragon's eggs by their colour, keys of realms; each with its picture, its name and how many, under a heading of its kind; what you have none of has
  no card, and a bag with nothing in it says "Empty". Food has a button "Eat" (`bagEat`: `eat()` takes the best food there is, so all other food is out of its sight for that moment; the hunger stands beside the title), a tool
  "Hold" (`bagHold`: it is in your hand and the page shut). New goods show up by themselves: food through `NEWG[k].eat`, all else through `RES`. It is drawn again by `renderRes`, while it is open. The goods on the screen's row
  show none that you have not got either (before, wood, stone and coins stood there with a nought), and end with the bag's picture and its letter. The goals at the top (edits174: put away with the letter I) are put away and
  brought back with Y now, where nothing you look at asks for that key.
- **edits245** (the owner, 1 January: a tool "should only do what a tool does, period. You should be able to fight and cut down trees with an axe. You should be able to fight with a pickaxe or a shovel as well, with all of them
  doing varying amounts of damage"; "players should be able to alter the terrain. If they dig dirt, it should be added to their inventory. And over time, grass grows onto the dirt"; "a left click to dig and a right click to
  place dirt"; "seamlessly add itself to the environment, like a dirt mound or a dirt hill"; "click with the shovel on stumps in order to remove them from the ground ... no hole in the ground as if it was ever there") *each tool
  its own work, and the land shaped by hand*, `parts/spade.js`. *Tools* (`TWK`): `twkOf(o)` says what a thing of the land asks for (wood the hatchet; stone, ore and ice the pickaxe; clay the shovel; plants the bare hand, which
  may also break a little wood and stone), `twkMay` answers for the tool in hand with a word in the middle ("Needs a pickaxe"); blocks the same, timber by the hatchet, stone by the pickaxe; what is yours is hurt by those two
  only. Damage: hand 6, rammer 8, shovel 9, pickaxe 12, hatchet 16, sword 24, written on the tools' cards. *The earth* (`MOU`): a spadeful is 1.8 cubic metres and one dirt, out of the ground with the left button and back onto it
  with the right (`mouBlow`, held down `mouHold`; the right button's roll stays with every other tool, X always rolls). It moves the land's own points (`terra`, 2 m apart) round where you look, then slides (`mouWork`: a point
  and its eight neighbours at a time) until it lies as loose earth does: 0.58 up, 0.69 in a cut, or as steep as the land was made; no triangle then leans more than one walks (0.976), so nobody is ever caught in a pit, and grass
  grows on a mound's sides (under 0.82). Points that bear something never move and hold their neighbours like a cone's rim (`mouHeld`: the rammer's `lvgHeld`, walls within 3 m, land dug into the open below); too little moved,
  nothing taken and a word why (water, road, building). A heap's top stays rounded: no raised point over 0.4 m above the mean of its four neighbours (`MOU.TOP`). Below seven metres, in caves and under overhangs it digs as before
  (`digAim`). Engineering: two spadefuls and two dirt a stroke. Clay country gives clay with it. *How it looks*: fresh earth is a worn place of edits222 (`mouMoved`, on every page for itself): bare at once, grown over in three
  days; small plants in it are gone for good; worked ground keeps the country and height of the land as made for its colours, and a heap or a pit of earth is earth and grass, never rock nor beach (`mouLook`; in the shader bare
  earth damps the rock). *The land as it was made* can be asked for: `natOnly`, `mouG`, `mouSl`; trees and stones are chosen by it, so their numbers in a save stay whatever one digs, and then stand on the ground as it is. Rock
  lies open where the land is painted as rock (`mouRock`): the pickaxe's, never the shovel's. *Stumps*: with the shovel in hand a stump is what you look at (`mouStump`, lit by its own shape `hiStump`); two strokes lift and tilt
  it (`o.pry`, `mouTilt`), the third takes it out (`mouRoot`), two wood, no hole, no dirt, nothing grows there again (`o.rooted`, saved and sent as harvested at -1); while its tree still falls it stays (`HITS`). *On the screen*:
  under the dot "Dirt 12" or "Stump", a ring where the next spadeful goes, grey where it cannot, laid point by point on the ground (`mouLay`, the rammer's too), so that it neither sinks into a pit's side nor hangs in the air. Q
  now only changes between digging and the stone path. The rammer flattens any of it (its `lvgHeld` asks for the land as made, so a pit comes up again). *The bag* (edits242) had grown too tall for a laptop with the goods of
  edits229: its cards now grow smaller in two steps until all are seen (`BAG.z`, `#bag-body.z1/.z2`). *With it*: the stable's boards, rails and straw begin 15 mm farther from the thicker posts of edits230; the ways a town's
  hitching rails keep clear of are found one a step (`tthMainGen`), not all in one frame. Earth laid on rock stays earth (`mouHeap`: the land there stands over the land as made): the shovel takes it up again, the pickaxe finds
  nothing in it. Plants that go with the ground are told to friends one by one (`mouMoved(D,1)`, `{t:'obj',at:-1}`), for a page that has not made that land finds none to take.
- **edits235** (`parts/props.js`, the pack by `art-tools/props.py`): a second pack of real things beside the furniture's; the owner: "Do a ton of research, find me as many assets as you can for this age, time range, and period
  in terms of props and decor.", "Lights should emit a colored light." 101 kinds: candlesticks, cressets, braziers and an iron crown of candles, tapestries and painted boards, what a church has, pots, mortars and tubs, books and
  instruments, harness and arms, tools, things of the yard. Most are scans of pieces in museums or models of Poly Haven and Base Mesh, pictures are of the Metropolitan and Cleveland museums, all CC0 (the list of sources below).
  `PROPS` has a row for each: name, group, what it goes on (`floor`, `wall`, `top`, `beam`, `yard`), its true size, price, light (what burns, how high over its foot, its colour, how far it reaches), what one can do with it; the
  shops and whoever builds a house may read it. Each is a near shape (10 to 2,600 triangles, the harness on its horse 4,600) and a slim one under a third of that, all on one sheet of 4096 x 3072 with a picture of slopes and
  metal half as large (`props.webp`, `propsn.jpg`, `props.bin`, `props.json`, 5.03 MB together), asked for once the game runs and sent to the graphics card a strip a frame (`propLoad`, `propTick`); until then nothing of it is
  drawn. They go through the furniture's own lists (`FURN.q`, `FSZ`) and its shader, one draw a kind near you and one for those past 14 m (`propDraw`). What burns does so with the game's flames: candles by night through
  `lampSprites` (`propFlames`), coals and torches as one drawing of the tongues of `fire.js` (`propFires`); their light goes through the lamps' map (`propScan`) and the six lights of a room (`propLamps`), no lamp of three.js.
  Where towns have them (`propHome(h)`, worked out from the house alone, `furnDice` from 2350): a rack with pots, a sieve and a ham by the hearth of most homes, a copper pan or cauldron on its floor, a hanging upstairs in tall
  houses; iron crowns instead of the wooden wheels in the taverns of walled towns and in guild halls (`propHung`), villages keep the wheel; harness on stands and shields in barracks; chapels have a frontal, painted boards, rood,
  song desk; the cathedral also pulpit, tomb, Palm Sunday ass, side altar, paintings, hangings and two crowns on long rods; castles (`propCastle`, after a room's own furniture) have burning cressets in passages, stairs and
  vaults, tapestries for their plain cloths, harness, books, instruments, kitchen things, chests, each by the use of its room. What stood there keeps its place and number; your own home is left to you.
- **edits231** (`parts/bank2.js`; it takes the place of the house that edits219 built, what people do in it is still `bank.js`) *The bank after pictures of real ones* (the owner: it "looks like AI slop"; design "off of these
  pictures"). *Without* a small Palazzo Salimbeni, the house in Siena that has been a bank since 1472. One wall of small squared stones (surface 1.32, `towerStone`: courses of 10 to 26 cm that are nowhere quite level, blocks of
  12 to 50 cm, thin joints, edges worn round, one in a few darker, redder or mended), its lowest two metres leaning out as a tower's foot does (`bkProf.foot`) and darkened by rain; dressed stone is 1.34. Two courses go round it
  (`BK1`, `BKS`); the lower rises over the door as its hood, with a shield in the arch; small barred windows high above the street; a row of stones that stand out, each under the hole a scaffold left; over the second course the
  great room's windows, three lights between white columns in one pointed arch, a hood over each (`bkArc` draws every arch); then little arches on brackets that carry the breastwork and its merlons, a walk behind them, spouts, a
  low roof of tiles that is not seen from the street; iron rings, torch holders, squares of white marble with painted arms in relief, a bench of stone where nothing else stands (`bankBench`). Its two leaves are plated with iron
  and nails, a wicket cut into the one, the great lock on the other (`doorMake(…,{extra})`); where something stands before the middle of the front the door moves aside, never before the stair or the desk (`bankDoorX`). *Within*
  two floors one walks (`bankStand`, `bankWalls`): the hall after the painted rooms of Palazzo Davanzati, walls painted like hung cloth with lozenges, stars in squares and a row of arches with trees (surfaces from 3.26 on, the
  number says which picture and how often: `bkNum`, `bankPaint`), bricks laid like a herring's bones (3.47), painted beams; the counter with its cloth of squares on which one reckoned (3.475), a balance, heaps of coin, books,
  letters, tallies; the clerk's desk, a table with a pair of scales, chests one waits on, a wall of ledgers, bags on nails, a picture of Saint Matthew; a hearth on each floor that burns (`bankHearth`); behind a door of oak and
  iron with three locks, which stands open beside its gate, the strongroom after the Pyx Chamber in Westminster: bare stone in courses, a low limewashed vault on two arches that spring from corbels, small square tiles (3.4715),
  chests, sacks, cups, silver and gold in bars; along the left wall a stair of stone up to the counting room with the master's table and chair, his chest, a press of drawers, ledgers, deep niches round its windows, a frieze. All
  its places come from `bankPlan(h)` for any width and depth, those edits219 had mean the same (`u v U V dx xs SW zf zc c0 c1 cx kx kz gate seat`); new ones are told over it. *Light*: a lamp without; candles, wheels of candles
  and a hearth within, by floor (`lampRoom`, `h._lfl`, `h._lfw`); from the street by night the great windows are lit as rooms hung with such wheels are. *What it costs*: 32,000 to 45,000 triangles near, by size, under 9,000 from
  58 m on, under 2,000 from 115 m (all 237 sizes of home a bank may take); `yNear`, `bkMid` say which; it is part of its town's one drawing as before. *One's own* (`BUILT.bank`) is the same house; its site goes up in the order
  of its work (`bkLay`). A home's place, size, number and people stay as they were: nothing moves in a saved world. *The iron* (the owner: "put a metal fence between most people and what's behind the counter … almost like a real
  bank"). A forged grille stands on the counter from wall to wall, 2.6 m high and with points to 2.9, after the one round the tombs of the Scaligers in Verona: four rings of flat bar round a small one that holds the bankers'
  three balls, sprigs of three leaves between, a collar wherever two cells meet. Its rings are no shapes but cut out of two flat faces (surface 0.46 + cells across and up, `irFace`; `bankIron` in the towns' shader, which alone
  knows a frame's number, `BKIRON`): the look goes on into the face, at most fourteen steps, so the bars are as thick as they are from the side too, and waver as by hand; no two cells alike; 2,000 triangles in all. Plain iron is
  0.455. Posts, rails, rivets, points, the **wicket** before the banker (`P.kx`, 42 to 44 cm wide, 40 high, its sill rubbed bright) are shapes (`BANKG.irBars`, `irSill`). Where one could climb over the stair's rail behind its
  line (a small bank), bars go up from the rail to the beam. In the passage at the counter's end a **gate** in the same pattern (`P.cage`), before the strongroom a heavier one of bars and riveted straps (`P.gate`); on each a
  letter lock of brass and iron, three rings of signs and four (`bankLock(h,i)`: where, and which way it looks). Behind stand the day's strongbox (`P.till`) and the great iron-bound chest (`P.trove`; the middle of the lids).
  `h.bga=[0..1,0..1]` says how far each gate stands open, `h.bgt=[0|1,0|1]` that till or trove was emptied (the lid goes up, nothing in it); whoever writes them is right (edits243). `bankBars(dt)` draws leaves, locks and lids
  (six shapes drawn as many, three banks at most, only within 60 m, locks and lids within 30, nothing when the bank lies behind you); a gate more than half open lets one through (`w.bars`, `bankThrough`, in `colHit` and the push
  out of walls), the grille never; what asks for a thin line (sight, aim: `colHit` with r under 0.03) goes through all of it. *The banker of one's own bank* goes in and out by the gate: `bankWait` in `bankStep` holds him a
  moment, it opens before him and falls to behind him (`h.bgw`, `h._bgo`); before whoever belongs to the realm that owns the bank too, and it stays open while he is in there. `bankSafe` sets down before the door whoever is
  behind a shut gate (saved there, or a bank built round him).
- **edits243** (`parts/heist.js`) *One can rob a bank* (the owner, 31 December: "make a way so that somebody can break in and either get caught or not get caught while doing it … once a day, the bank teller will leave for … 2
  minutes … if they're good enough, in 2 minutes, they should be able to unlock the first code for basic money loot, and then the second code for very rare loot in the vault … Don't make it simple … if you're caught, you're
  banished for life from that kingdom"). *The errand*: once a day, at an hour town and day decide (`hstWhen`, between half past nine and noon; the same on every page, nothing is sent), the banker puts his things away, locks the
  gate behind him, goes out by the door and up the street to the well, a stall or the tavern and stands at his place again 120 seconds after he left it (`hstSpan` his way in the house, `hstWay` the whole of it, `hstPos` where he
  is at each second; he goes round whoever stands in his way and never jumps). Meanwhile "Back soon" at the counter; before and after, the locks only say "Locked". With the door shut behind you nobody in the street can see you;
  who lives over the bank does not open it while you are in there. At night, and while nobody keeps the bank, its front door is "Barred" and whoever is still inside is shown out. *The locks*: the fence's gate has three rings of
  ten signs, the strongroom's four of twelve; the word is thrown anew for each bank and day by the host alone (`hstWords`) and never sent. Each pull takes 1.2 s and the lock says how many signs stand right, never which
  (`hstSay`). The panel (`HST.P`, `hstDraw`) is a drum of brass rings after Fontana's drawing of 1420 on a dark plate with gold lines after the locks of Isfahan, beside it a wax tablet with the pulls so far, a candle that burns
  down with the time left and a small eye that opens when somebody can see you; A, D, the arrows, W, S and the wheel turn, E, Enter or a click pulls, Esc or walking off leaves, and the world goes on behind it. Three wrong pulls
  within ten seconds rattle: somebody comes to the door and looks in. *How hard* was worked out, not guessed: the check plays the locks some ten thousand times (table below). *Tools*: a line of its own in `KIT` (`pick`), sold
  over a tavern's bar only after dark: bent picks (the lock names one ring that stands right), a listening horn (how many signs are right but elsewhere), the master's picks (two signs fewer on every ring); 60 coins and 8 iron,
  180 coins and 8 silver, 450 coins and 12 steel, with the ranks of the other lines. *What one gets*: the till holds 90 coins in a town, 160 in a city, 240 and 340 in the great ones, and a little silver; the chest in the
  strongroom gold, silver and the first of `HST.FINDS` nobody has yet, or three times as much of both where none is left. Both stand open and empty afterwards (`h.bgt`). *Seen*, behind the fence, at a lock or a lid, by anybody
  who can (`watchers`) or by the banker when he is back, one is **banished for life** (`hstCaught`, `hstBan`: `F.law[uid].x`, which `lawTick` lets stand): "Banished" in large letters once, the watch comes, every gate, house and
  counter of that realm is shut to you, the chip says "for life"; it ends only if you come to rule that realm or it falls. If the watch gets hold of you the goods go back, the rare find too. *Unseen*, nobody ever knows: back at
  his place he finds the gates open and cries out, the bell rings, the chronicle says "The bank of Silverbrook was robbed", and for three days a guard stands before its strongroom and the banker does not go out. Nobody robs the
  bank of a realm of his own. With friends the host keeps words, gates and goods, a friend's page asks for each pull and each lid (op `hst`), what a lid holds goes to whoever opens it, once, and only the one who was seen is
  banished. While nobody robs it costs nothing that can be measured: one look a second at the banks within 60 m.
- **edits246** (1 January; `parts/flowers.js`; the owner: "I don't want the player to have to punch them to take them out of the ground, period. They should have to pick them ... There should be different types of flowers too
  ... they can turn any of them into fibers ... choose the flower of their liking, and go around their land and place the flowers down to decorate their lands") Plants are picked by hand: berry bushes, flax, wild wheat,
  mushrooms and every flower, with E or a click of the bare hand, one press for the whole of it (what the blows together gave), no blow, no chips, no crack; a hand reaches down, a rustle, it flies into the bag; the next after a
  quarter of a second, and a press meanwhile is not lost (`flwPick(o)`, `flwAt(reach)` the one under the dot, `flwGrab` the click, before `primary()`: whoever stands there, and whatever is nearer, is meant first). A bush picked
  keeps its bare twigs as before, flax and wheat their stubble (`FLWB`, `flwStub`: the plant's own shape cut off low), all grow again as before; a wild flower after two days (`FLW.gone`, saved). In the place of the one made-up
  shape in five colours grow fifteen kinds of Europe's own (`FLWK`: poppy, cornflower, ox-eye daisy, buttercup, lavender, bluebell, cowslip, violet, wild rose, columbine, wild pink, tansy, harebell, heather, meadow saffron),
  drawn after photographs, as high as in life (14 to 60 cm), one to three plants to a bunch (`K.m`). Where: `flwHome` (by corn, by a way, under trees, a wood's edge, hills, dry, damp, a town's lawn ...) and `FLWH` (its kinds in
  spring | summer | autumn); they stand where flowers always stood (`lists.flower`, worked out from the seed, nothing of it saved), gathered into drifts of one or two kinds (`flwPlan`, sixteen places a step; `flwName`), none
  through snow. The thick grass stands lower round them (`flwLow`). Near: a shape of its own of 170 to 220 triangles, within 12 m before you, three kinds at most (a fourth at your feet), ninety plants at most (`flwClose`);
  farther: two crossed cards that bear a picture of that very shape, taken as the page loads (`flwShot`), all kinds in two draws (`flwFill`). The pictures are painted on ten sheets of 512 while the title stands (`flwPaint`,
  `flwMake`, a step a frame; `flwWarm` the rest behind the loading card); the plants' own shader draws them, no new program. Each kind is a good of its own (`f_poppy` ...; `newGood` if `parts/brew.js` is there, else the tables),
  in the bag under Flowers with *Plant* and *Fiber* (one flower one flax; Shift: all), a few coins at a market, half as much again in a town with a florist (`flwDear`). *Plant* (`flwHold`): it stands faintly where you look, out
  to four metres, seen through the grass, red where it cannot stand (`flwFaint`, `flwBad`); a click sets it and the next is ready, held on it sets one every 30 cm; E, Escape, the right button, another tool or a page ends it.
  Only on your own realm's land, not in water, on a floor, road or path, nor within 12 cm of another; up to 1,500 in a world (`FLWX`, `FLW.P`, `FLW.by`), saved (`flw:{p,g}`), drawn among the wild ones. The host keeps the list: a
  friend's page sets it at once and asks (`op:'flw'`), the host says so to all (`t:'flw'`: p one set, x some taken up, all the whole list) or gives it back; with every full tick goes how many there are and their sum, and a page
  that differs twice asks for all. Taken up again like any flower, by the land's own realm; what is built, laid or dug there gives them back (`flwUnder`, `flwSettle`, `flwUp`, a slow watch in `flwTick`). Moved earth: nothing
  wild stands where the ground lies 12 cm or more off where the land was made (`flwEarth`, read from `terra`, so it is saved already). In winter a planted one is a green rosette (`FLT`) and blooms again in spring.
- **edits247** (the owner, 31 December: "craft a hammer that repairs buildings in their neighborhood for certain amounts of material cost, depending on the building that it is and what it took to build it and how damaged it is.
  Players should be able to hammer it back and watch it repair."; code in `parts/mend.js`). *A repair hammer* (6 wood, 4 stone; key 7 and a slot once you have one; the framing hammer the builders of edits224 already swing). With
  it in hand you look at a damaged building of your realm: soft light where the blow will fall and one line with its name, the bar of its health and what the whole repair takes (`mndAim`, `mndSay`). *What it takes* (`mndNeed`):
  six tenths of what the missing part of it cost to build, in goods, never in coins, of its main stuff never nothing. Each blow, one in 0.55 s, mends a share and takes that share (`mndStep`: a hut from half in 8, a barracks in
  30); out of goods it does nothing and the line is red. E at a damaged building takes the hammer in your hand, or makes one. Under six tenths, in peace (no blow on it for half a minute, no enemy or beast within 42 m), up to two
  people of yours with nothing to do go round it and mend it out of your stores at a third of your pace (`mndCrew`, `mndMan`; they walk as the builders of `raise.js` do, the building standing in for a site: `mndStand`). It never
  damages a building; on somebody who means you harm it strikes. *What one sees:* a damaged building has lost pieces, more the worse it is, and they lie at its foot: tiles, straw, plaster, cut stones, boards, panes, awnings.
  Which, comes from its number and its shape alone (`mndR`), so everybody sees the same and a loaded world shows the same. *How* (`mndMake`, a generator that takes what a frame has to spare, `jobMs`): the building's own mesh is
  taken as five pictures, from each side and from above, a point every 10 cm; what goes on there in one plane and of one stuff (by its surface number) is a face; in each, patches grow from thrown places, dealt out to the four
  sides by what has fallen there already; a patch's pieces follow the joints drawn there (tile courses, courses of cut stone, the bank's small squared ones, boards; an uneven net in straw, plaster, rubble and glass). A hole is
  as deep as its stuff is thick and no deeper than the next face behind it or the head of a wall under the roof (`mndHead`), so one never sees through, nor the back of anything, nor a wall's end in the straw; in it are battens
  and rafters, wattle and staves or the earth of the wall, rubble, the dark behind a pane. Its edge is ragged in plaster, straw, rubble and glass, straw hangs over it in wisps, a broken board is splintered (`mndRim`). What is
  fastened to a wall of stone or let into it (irons, plates, dressed stones, the holes a scaffold left) keeps the stones it holds by, so nothing hangs in the air (`mndHold`); dressed stones themselves never fall, so a tower
  keeps its outline. A broken pane shows the dim room without the sky in it (surface 5.6); within some fifteen metres, where real glass stands in the window (`windows.js`), its small panes are out at the same places, by the
  number that was free in `WINS.mesh` (`mndPanes`: a sixteenth of the window a bit). Where a wall is put together of parts, their ends inside it go with the piece before them. The faces are cut along the pieces (`mndCarve`) and
  drawn by a second mesh of the same material beside the first, in which they are folded to nothing (`mndFold`) until it is whole again: one draw more, no new shader program (three lines more in two that are there). What falls
  or comes back only changes which of the second mesh's faces are drawn (`mndShow`); a piece under the hammer flies to its place out of the air before the wall, turned a little, and settles (`mndFly`). The nearest to where you
  look comes first. Fire from a dragon leaves soot round some of the holes (`s.brn`, saved as `bn`), paler with every blow. Online the host owns the health (`op:'mnd'`, event `mnd`); whoever hammers pays. The walls one builds
  keep their own way of showing it (edits233, three steps); what has no flat faces of such stuff (fires, statues, stands, a siege yard, vines) keeps its look and is mended all the same. After a great siege the sixteen nearest
  show it (`MND.MAX`; some four megabytes each). Nothing is done for a building that is whole: one comparison of its health four times a second.
- **edits251** (the owner, 27 December: "There shouldn't be any textures that sit on the same level, period. They should either sit above or below each other") *no two faces on one level in anything one builds*. `flush.test.mjs`
  looks at every kind at several places (`__B.level`): what it found on older buildings is mended here: the hay rack's rails laid twice, the saw's crank, the feast's crossed legs, the crown over the mint, a roof's long bars
  against the ties they cross, the altar's cross, the roof of the miller's sign, the end of the weaver's bolt. Where two windows stand close together their shutters had hung one in the other (in many a town's home too): each has
  half the wall between them now (`winRow(h,o)` the windows of one wall), and the school's two stand further apart.
- **edits252** *the picture cannot stand still for good* (found by running `stock` and `furniture` on the joined page: a town laid out anew while the raked earth of its beds round you was being made left a list of no beds,
  `q[0].x` threw in every frame, and since all of a frame stood in one `try` nothing after it was done again, the drawing included; the live game had it too). Each step of `render` and of `update` now runs by itself
  (`fauRun(step,…)`, put round the calls by `_guard` in the edits file, so a new piece's step belongs into its lists); what fails is counted by the step and the function it failed in (`fault`, `FAU`), printed at most eight
  times, and the half-minute report carries it as `er` (`fauSay`: code's own words, nothing of the player's). The beds' step itself looks again what is there when its list is empty. In the tests `tests/init.js` turns what a
  frame catches into an error of the page: until then a check could be green while a part of every frame failed.
