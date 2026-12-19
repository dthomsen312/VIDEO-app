# What makes games feel better, and what Realmstead takes from it (19 December 2026)

> The owner, later the same day: "I don't really want you to study other games, though." The war is the game's own
> (soldiers walking up to your realm to attack it, which they have not seen in any other game), and what they want
> is for the game to look more realistic and feel more real. These notes are kept for the craft (sound, smoothing
> land, far detail, free models), not as features to copy.

The owner asked for research "on how to make better games", applied to the game. Notes from a search of
designers' writing, engine documentation and free asset libraries, each with what it means here. Sources are
listed at the end.

## 1. Feedback ("game feel", "juice")
- Juice is feedback out of proportion to the input: it makes an action feel like it mattered (Pichlmair and
  Johansen's survey). It reaches the eyes, the ears and the hands together, so it feels physical.
- A blow that lands freezes both sides for 3 to 5 frames ("hit-stop"). The camera shakes for 0.1 to 0.3 s,
  in the direction of the blow, never so much that it swamps the player.
- A hit sound in three layers: a sharp start, a heavier body, a short tail. Every action the player can take
  has a clear sound.
- Restraint: juice should echo what the game is about. Here that means crisp and matte, dark and gold, few words.

**Applied:** war declared on you, or a war you start with a blow, gets one strong beat on screen: a horn and a
drum, the screen's edge darkening red for a moment, the enemy realm's name in gold, then a quiet war mood (low
drums) for as long as their soldiers are near. A blow on a soldier keeps its hit-stop and shake; the blow that
starts a war gets the card.

## 2. Warnings of an attack
- A player should never find it hard to know they are under attack. An army lost without a warning feels
  unfair (players' reviews of real-time strategy games).
- The canonical form is Travian's: an incoming attack marked in red swords with its arrival time.
- An enemy on a fixed schedule turns pressure into an alarm players plan round ("Why a predictable enemy can
  ruin a war city-builder"). The time should come from the real march, not a timer.
- Showing what is coming (how many, what kinds) lets players plan; hiding it builds tension. A middle way is to
  show the size and kinds once the army is seen on the road.

**Applied:** the prompt when troops are sent at your land counts down to their arrival, worked out from their
actual way (its length), how many they are and what they bring: siege engines and a large host march slower.
It counts down live as they march, so a longer road or a stop shows in the time.

## 3. Water sound
- Noise through a band-pass filter can suggest water or wind, but procedural noise is poor at realistic sound
  (the browser procedural-audio tutorials say so themselves). Recordings are better.
- A real-time ocean made from filtered noise passed a listening test (an AES paper), so the sea's slow swell
  can be shaped by hand, with real recordings on top.
- Avoid repetition with pools of similar sounds; loops of the same length stay aligned.
- Free CC0 recordings exist for each kind: a river's waves (OpenGameArt, recorded on the Vistula), a small river
  falling over a step with frogs and birds (OpenGameArt "park ambiences"), frogs by a pond (Bigsoundbank).

**Applied:** the water you are nearest decides the sound: a pond or lake laps softly (frogs at dusk and night),
a river or stream babbles and rushes, the sea breaks in slow waves on the shore. Each fades with distance and
they cross-fade as you walk from one to another.

## 4. Houses and interiors
- Interiors read best with a clear plan: two floors, usually at least two ways between them (a Watch Dogs:
  Legion analysis). Form follows function: a room's shape comes from its use.
- A little unused space makes a house feel lived in; a house where every corner has a purpose feels gamey.
- Building codes ask for a landing at the foot and head of every stair at least as deep as the stair is wide
  (in the US code, at least 36 in, about 0.9 m). That is the room to walk onto a stair without jumping.

**Applied:** every stair's foot has a clear landing at least 0.9 m deep in front of it, and the hearth never
stands behind or under a stair. Homes vary in plan, size and what stands round them (a woodpile, a garden, a
fence, a well, a shed), and some have a cellar.

## 5. Building where you like
- Survival and city builders offer a snap and a free placement, usually as a toggle (Valheim is the reference
  for snapping). Free placement's weakness is alignment, so a finer snap on demand helps.
- Manor Lords lets you draw roads and plots freely and fills them; Valheim snaps pieces to one another.

**Applied:** the build menu places what your resources allow wherever it fits, with a ghost that turns red where
it cannot stand, rotates freely, and lines itself up with a nearby road or building when close to one.

## 6. Far things that change as you come near
- When a far version of something has a different colour from the near one, the cause is usually its material
  or lighting, not the switch itself. Fix the far version's look first.
- A dithered cross-fade over the switch distance hides what is left, at almost no cost (no sorting).
- A distance blur does not lower the drawing work: it adds a pass. It can soften far detail a little, as the eye
  does, but it is not a performance saving.

**Applied:** the townsfolk's far look is made to match the near one. A gentle softening of the far distance is
considered separately, for the look, not for speed.

## 7. Smoother land
- Thermal erosion moves earth from slopes steeper than a set angle to the ground below them until none is
  steeper: smooth, walkable slopes. A repeated box blur is close to a Gaussian one; work in floating point.
- Blurring land in pieces opens cracks between them unless the edges match: smooth the land's own function,
  not each piece.
- An edge-aware blur keeps cliffs while smoothing the noise.

**Applied (new worlds only, world version 26):** the tablelands' saw-tooth steps and the sharp ridges are
softened in the height function itself, so every piece agrees at its edges, and saved worlds stay as they were.

## 8. Better models (free, CC0)
- Quaternius: Ultimate Monsters (50 animated monsters, a dragon among them, glTF), Lowpoly Animated Fish
  (swimming, FBX/OBJ/Blend), Fantasy Props MegaKit (over 200 props: furniture, market stalls, chests, tools),
  Medieval Village MegaKit (over 300 modular building pieces, glTF).
- A Witcher or Elder Scrolls look is out of reach for a one-file browser game, but real textures, softer shapes
  and real props move toward it.

**Applied:** the dragons and fish come from animated CC0 models; lamps and props from the props kit; the builds
get textures and less boxy shapes where it pays.

## Sources
- Pichlmair and Johansen, "Designing Game Feel. A Survey": https://arxiv.org/pdf/2011.09201
- Game feel (Wikipedia): https://www.wikipedia.org/wiki/Game_feel
- "The Juice Factor: Designing Game Feel": https://hackread.com/the-juice-factor-designing-game-feel/
- "Squeezing more juice out of your game design": https://gamedeveloper.com/design/squeezing-more-juice-out-of-your-game-design-
- "Making a game feel juicy with simple effects": https://itch.io/blog/1059831/making-a-game-feel-juicy-with-simple-effects
- "Why a predictable enemy can ruin a war city-builder": https://www.gamedeveloper.com/press-release/why-a-predictable-enemy-can-ruin-a-war-city-builder
- "UI strategy game design dos and don'ts": https://www.gamedeveloper.com/design/ui-strategy-game-design-dos-and-don-ts
- Travian, incoming attack warning: https://support.travian.com/pt/articles/70-incoming-attack-warning-in-village-list
- 0 A.D. forum, alert suggestion: https://wildfiregames.com/forum/topic/27060-new-alert-suggestion/
- "How to generate procedural audio textures in the browser": https://dev.to/hexshift/how-to-generate-procedural-audio-textures-in-the-browser-no-samples-needed-332l
- "Developing game audio with the Web Audio API": https://web.dev/articles/webaudio-games
- AES, real-time ocean waves with the Web Audio API: https://www.aes.org/e-lib/browse.cfm?elib=21678
- OpenGameArt, sea and river wave sounds (CC0): https://opengameart.org/content/sea-and-river-wave-sounds
- OpenGameArt, park ambiences (CC0): https://opengameart.org/content/park-ambiences
- Bigsoundbank, frogs (CC0): https://bigsoundbank.com/frogs-1_s0997.html
- Watch Dogs: Legion interiors: https://www.patreon.com/GameDesignerNotes/posts/watch-dogs-155807380
- r/gamedesign, meaningless areas: https://redlib.hbubli.cc/r/gamedesign/comments/1kbhf9g/whats_the_point_in_creating_meaningless_areas_to
- "How to build good levels for games": https://80.lv/articles/how-to-build-good-levels-for-games
- "Making better hallways": https://gamedeveloper.com/design/making-better-hallways
- Snap and free placement (survival builders): https://gamedev.net/news/2612-survival-building-system-in-unity-sockets-snapping/
- RTS placement with optional snapping: https://andreypopov.itch.io/building-placement-system-rts-pack
- Dithered LOD transitions (Cesium): https://cesium.com/blog/2022/10/20/smoother-lod-transitions-in-cesium-for-unreal/
- three.js LOD: https://threejs.org/docs/pages/LOD.html
- Octahedral impostors in three.js: https://discourse.threejs.org/t/a-forest-of-octahedral-impostors/85735
- Thermal erosion (symbios-ground): https://docs.rs/crate/symbios-ground/0.3.0/source/src/erosion/thermal.rs
- Unity Smooth Height: https://docs.unity3d.com/Packages/com.unity.terrain-tools@5.3/manual/smooth-height.html
- Box filtering height maps: https://archive.gamedev.net/archive/reference/articles/article2164.html
- Unreal landscape erosion: https://dev.epicgames.com/documentation/unreal-engine/landscape-erosion-tool-in-unreal-engine
- Quaternius Ultimate Monsters: https://sketchfab.com/3d-models/ultimate-monsters-pack-fd72e114d119488da71fe3a16f216c4f
- Quaternius Lowpoly Animated Fish: https://quaternius.itch.io/lowpoly-animated-fish
- Quaternius Fantasy Props MegaKit: https://quaternius.com/packs/fantasypropsmegakit.html
- Quaternius Medieval Village MegaKit: https://quaternius.com/packs/medievalvillagemegakit.html
