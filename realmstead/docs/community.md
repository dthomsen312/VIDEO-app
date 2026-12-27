# A living community: the plan

27 December 2026. Fourteen slices for one or two builders, in the order to build them. Each slice makes a difference you
can see by itself, so you can stop after any of them and the game is better than before.

Four studies stand behind it: what makes people feel they belong, how people and realms deal with each other, what the
game's own code has today, and which free pictures and models are good enough. Where they pulled in different directions
this document decides. What was left out, and why, is near the end.

## What it is for

The owner asked for "a vibrant and almost real sense of community" and beautiful assets, on top of what was asked
before: a climb that a clever player can work out from nothing, a smooth game, and a world that feels more real and does
not copy other games.

In one sentence: **the people of this world know each other, they come to know you, and what you did yesterday changes
how they treat you today.**

### One minute down the street

| On a town's main street | Today | After slices 1 to 5 | After slice 12 |
|---|---|---|---|
| The people | Strangers, made anew each time you come | The same neighbours every day, and the same for your friends | They know you, and tell each other about you |
| The counters | Nobody stands behind any of them | Someone behind each one near you, with real bread on it | They call you over |
| Talk | Nobody ever speaks to anyone | A few small groups, low voices, a laugh | Some of it is about you |
| The hours | At dusk everyone goes in at once. The streets are empty for 35% of the day in summer and 61% in winter | A bell, work, a full square at noon, children, a tavern, one lantern at night | Market days, weddings, burials |
| From the gate | Nobody is drawn past 80 m, and legs stop moving past 34 m | People walking, out to 150 m | The same |
| You | Every head within 6 m follows you, then forgets you | The same | A glance, a look, a nod, a raised hand, a few steps beside you |

### The first evening of a new life, when all of it is in

You light your first torch. A traveller comes up the path, sits down across from you and shares a loaf. When she gets up
she looks back and waits: she is walking home. You follow her to the village. The bell strikes twice as you come in.
Children run home, smoke rises, someone laughs by the well. An apple rolls to your feet, and a woman looks at you over a
tipped basket. You help, and she presses a coin into your hand. In the tavern the traveller lifts her cup to you. You
own nothing yet, and two people know you. Not one word told you what to do.

## What the studies agree on

1. **The same faces, often, in the same places.** Bonds grow from being near each other often and from small give and
   take. Without a lasting identity, people are "disposable" to each other (Cook, a designer's reasoning from friendship
   research, not an experiment). Regulars give a place its character (Steinkuehler and Williams).
2. **Yesterday must show today.** Twenty-five simulated villagers were judged far more believable with memory and plans
   than without (29.9 against 21.2). Two things gave them away: forgetting, and being in the wrong place for the hour
   (Park).
3. **To be looked at is to belong.** People whose eyes a passer-by met felt less cut off than people who were looked
   through (Association for Psychological Science). Respect from the people we meet face to face predicted well-being
   more strongly than income and education did (Anderson).
4. **People come where people are.** Food, something to watch and other people draw a crowd, and talk happens in the
   middle of the stream of walkers (Whyte).
5. **The way up runs through people.** Where poorer people have more better-off friends, more of them rise (Chetty; this
   is a link, not proof of cause). A good name pays only where it is known (Nowak).
6. **Let one slip pass, and make promises cost something.** The best strategies in long games forgave a first slip
   (Fudenberg, Rand and Dreber). Wars start when no promise binds (Powell).
7. **Never by guilt.** Making people show up at set times, or letting what they have wither while they are gone, works
   against the player (Zagal).

Most of this was measured between real people. That it carries over to figures on a screen is our judgement. Where a
number below has no source, it is our judgement too, and is there to be tuned by playing.

## Rules for every slice

**The clock.** A day is 600 real seconds. Hours are written as parts of a day: 0 is six in the morning, 0.25 is noon,
0.5 is six in the evening.

**One list of people for each town.** It is worked out from the world's seed, so it is the same on every visit and on
every friend's page, and nothing needs sending. What people do goes by the day number and the hour, which every page
already shares. Only what players change is sent and saved, the way `SHOPS` is.

**Two measures, no more.** *Warmth* is how one person feels about you, from -3 to 10. *Word* is the share of a town that
has heard of something you did. Your step, from Stranger to Sovereign, stays as it is.

**Where the code goes.** New code lives in one new file, `parts/folk.js`, put in by the next free `parts/edits<N>.py`
(150 to 152 are in use by other work). One edits file a slice, with its paragraph in `docs/edits.md` and its tests in
`docs/testing.md`. No new world version is needed: land, streets and plots stay as they are. New things that stand in a
town must pass `fits23`, and solid ones in or by homes are marked `fx`.

**The budget.** The game's own work is already 5 to 6.5 ms a frame, and all fourteen slices together must stay well
under 0.5 ms.
- The 12 nearest people in full figure stay 12. No new lights. At most one new mesh for an event.
- Small checks run 5 times a second, one person or one pair at a time, never everyone in one frame.
- At most one route search in a frame. People are made only when `appearOk` allows it.
- Things that move by themselves use a material marked for it (`vcMov`), and new shaders are warmed in `warmKinds`.
- Each slice is timed alone on the test machine, then on the owner's M1 laptop, before the next one starts. A slice that
  costs more than 0.15 ms a frame is trimmed by the number it names.

**Few words.** No names over heads, no bars, no hearts, no hints. The trouble itself is the message.

**Fair play.** Nothing fades on days you do not play. Nothing can be had on one day only. Every request can be passed by
at no cost. Paid work and bread never close to anyone. No betting. Nothing is ever earned by hurting civilians. Friends
see each other's deeds, never each other's purse.

## The order

| # | Slice | Size | Needs | Builder |
|---|---|---|---|---|
| 1 | The same people every day | large | nothing | A |
| 2 | Someone behind every counter | medium | 1 | B |
| 3 | People talk to each other | medium | 1 | B |
| 4 | One town, one day | large | 1 | A |
| 5 | Full streets, seen from afar | medium | first half nothing, second half 1 and 4 | B |
| 6 | Known by face | medium | 1 | A |
| 7 | Could you lend a hand | medium | 6 | B |
| 8 | A guest at your first fire, and your table | medium | 1, 4, 6 | A |
| 9 | Word goes round | medium | 3, 6 | A |
| 10 | Come, meet the next one up | medium | 6 | A |
| 11 | Market day | large | 2, 3, 4 | B |
| 12 | The street answers you | large | 4, 6 | A |
| 13 | Side by side | medium | 6 | B |
| 14 | A price before war, and a word that binds | large | nothing | B |

Medium means some new functions and one new test file. Large means it changes how every townsperson lives, or what a
shared world sends and saves, or brings several new things at once, so older tests must be gone through too.

Slices 1 to 5 are what you see in a minute on the street. Slices 6 to 8 make people remember you and you care about
them. Slices 9 and 10 tie the climb to people. Slices 11 and 12 bring the whole town together. Slices 13 and 14 are the
choices between friends and between realms.

One builder follows the numbers. With two, builder B starts with what needs nothing: the first half of slice 5, the
street and roof pictures in the table near the end, then the envoy of slice 14, until slice 1 is in. Slice 1 ends by
moving the line of `citizenAI` that chooses where people go into `parts/folk.js`. After that every slice adds functions
of its own there, and the two builders do not edit the same lines.

## The slices

Line numbers are those of today's `public/index.html` and will move, so search by name. Costs come from reading the
code. Nothing here has been run or timed yet.

### 1. The same people every day

**You see.** You leave a village and come back a day later. The same red-haired baker is at the same stall, her
red-haired boy runs out of the same door, and the same old man has the same seat in the tavern. A friend beside you sees
the very same people. When the village grows, everyone you know is still there and new neighbours have moved in. When
another realm takes it, the same faces wear new colours.

**The rule.**
- Each town has one list, worked out from the seed and never rolled at random. It holds each person's home, trade,
  looks, first name, voice, one friend and one person they avoid.
- Stall keepers come first (two in a village, four elsewhere) and live in the first plain homes. Then families fill the
  plain homes in the order the plots are listed: one person in half of the homes, two in a quarter, three in a quarter,
  until the town has as many people as today (10 in a village, 16 in a town, 26, 34 and 52 in the larger ones).
- The third person in a home is always a child, the second one time in three, so about one in five is a child. A child
  has the skin and hair of a parent.
- On top of that number, and only as names until slice 2 brings them out: a keeper for each shop, the tavern, each stall
  of the covered market, the trading post and the bank. A shopkeeper lives in the shop.
- Trades of the others: one smith where there is a smithy, one priest where there is a chapel or cathedral, two
  courtiers where there is a court. The rest by dice: farmer 30%, woodcutter 15%, water carrier 10%, townsperson 45%.
- A person is known to the code by their home's place and their seat in it: `shopKey(x,z)+':'+seat`. Everything else
  comes from dice seeded with that: body, skin, hair, a coat within 12% of the town's shade, height within 6%, voice
  (men 110 to 180 Hz, women 190 to 280, children 300 to 380). The guards are keyed by their post.
- When you come back, people are where their day has them at that hour, not at random corners.
- A growing town only adds plots, so the list only gets longer. A home that turns into a shop keeps its people, and the
  first of them is now its keeper.
- When a town changes hands the coats are dyed again. Nobody is deleted.
- The one thing that is shared and saved is who has died: the key, the day, how many times. The place stays empty for 3
  days. Then a relative with the same hair takes it.

**Where.** New `folkList(c)` and `folkPlace(p,hour)` in `parts/folk.js`. They replace the dice in `folkMore` (9092),
`makeCitizen` (9051) and `folkJobs` (9078). `pplPerson` (9964) and `pplCoat` (9977) take the person's own dice for body
and coat. `spawnFolk` (9083), which `growRest` (6622) calls, keeps figures whose key is still on the list. `cityTick`
(9247) calls `setUnitFaction` (11293) in place of deleting. `killMob` (11317) writes a death, which travels like
`shopSend` (22254) and `shopTold` (22255).

**Tests that fail today.** `tests/play/samefolk.test.mjs`: note the key, trade, skin, hair and coat of everyone in a
town, go 300 m away and come back, and the list is the same; raise its fire a stage, and at least 9 in 10 of the keys
are still there; hand it to another realm, and the keys and hair are the same and the coats new; kill one, and the place
is empty for 3 days, then taken by someone with the same hair. `tests/online/together.test.mjs`: two pages in one world
list the same people and lose the same one. `tests/play/townfolk.test.mjs` pins today's order of trades and homes and is
rewritten with this slice.

**Cost.** None a frame. The list is worked out once, as you come near. Figures are still made within the 2 ms a frame
that `appearOk` allows.

**Why.** Nothing else here can start while every visit brings strangers (Cook; Steinkuehler and Williams; Park).

**Watch.** With five skins and six hair colours some people will look alike in a city. What they carry and where they
stand must tell them apart.

### 2. Someone behind every counter

**You see.** Walk up to any stall or shop and somebody is there. The baker stands behind her loaves and hands you one
when you buy. The smith's hammer rings down the street before you see the forge. The bank and the trading post have a
clerk, the tavern keeper pours, and a cart stands at the coach house. The crates hold real bread, apples and pears.

**The rule.**
- Place: at a stall, 0.75 m behind its middle, facing you. In a shop, inside at the counter, 0.75 m in from the front
  wall; where there is no room, beside the counter outside.
- Hours: from the first bell (0.02, or first light in winter) to 0.42. The tavern keeper works from 0.10 to 0.68. At
  noon a keeper leaves only if a second grown-up of the home stands in. Buying at night works as it does today, so
  nothing gets harder.
- Stall keepers are part of the town's number. The others are brought out only for the 8 counters nearest to you, within
  40 m. They are made at the back of the shop and step up. Those with no back room are made more than 30 m from you or
  out of your view. (By the layout's odds there are about 6 counters in a village, 20 in a town and 100 in a capital, so
  keeping all of them out at once would cost too much.)
- When you trade, the keeper turns to you and reaches out for 2 seconds, and a coin clinks.
- A smith at work rings once every 1.1 s, heard to 34 m.
- The coach house gets a rail, a trough and a cart. Today it is a name plate over bare ground.
- Dice for coins go: that is gambling, against the house rule. In their place, a round for the table: 6 coins, once an
  evening, and everyone seated raises a cup.
- Second step: heaps of scanned loaves, apples, pears and sacks take the place of the balls and boxes, from one picture,
  in one mesh for the counters near you.

**Where.** The spots come from `cityStations` (7803), `shopList` (22201), `hallStalls` (7372) and `townSpots` (14617).
`stallParts` (8058) draws the goods and `buildTownProps` (14625) the coach house. `animModel` (9858) plays the reaching
motion (`Interact`), which needs a length of its own, because one-off motions are squeezed into 0.4 s today. The hammer
goes through `sfxAt` (12127). Out go `playDice` (13895), `diceLeft` (13894), their two buttons in `getActions` (17674)
and the words about dice in the help page (18209).

**Tests that fail today.** `tests/play/counters.test.mjs`: at ten in the morning, beside each stall, the three nearest
shops and the trading post, a living person stands within 1 m of the keeper's place and faces out (today none); at 0.75
none does; a purchase makes the keeper play `Interact`; nothing in the tavern stakes coins (today two buttons do);
something solid is drawn within 3 m of the coach house's spot.

**Cost.** Up to 8 more plain figures, about 0.1 ms by the project's own notes (1.1 ms for all the people of a crowded
town). If the M1 shows more than 0.15 ms, lower 8 to 5. The goods are one draw.

**Why.** Well-used places have what Whyte called a "mayor": a vendor or guard whom everyone checks in with. The code
study found nobody behind any counter in the game. Buying a loaf from a person is the first small give and take.

### 3. People talk to each other

**You see.** Two people who know each other meet, stop and talk. Hands move, a head nods, two low voices of different
pitch murmur, one laughs. A third joins. They part slowly, with a last look back. When a guard catches a thief a ring of
people forms, then melts away. Step close to people who know you, and they make room.

**The rule.**
- Five times a second one walking person is looked at, with whoever is within 2.5 m. They stop with chance 0.6 (same
  home, or friends), 0.25 (homes within 30 m, or the same trade) or 0.08 (others). Never guards, never at night, never
  within 120 s of their last talk.
- They stand 1.1 m apart in the stream of the street, where it is at least 4 m wide and 1.5 m from any door, for 6 to
  16 s. They take turns of 1.5 to 3 s. The speaker plays `Idle_Talking_Loop`, the listener `Yes` or
  `Idle_FoldArms_Loop`. All three are in the people file already, and nothing plays them.
- The speaker gives 4 to 9 syllables without words, 70 to 140 ms each, in their own pitch, heard to 14 m, at most three
  voices at once. One turn in six is a laugh. About 24 phrases are made once at the start and played at each person's
  pitch.
- A passer-by within 3 m looks with chance 0.66 x N / (7 + N), N being the people talking. One in seven of those stops,
  up to five in all. At something worth seeing (a fight, an arrest, a wedding, your rise) the chance is
  0.92 x N / (1.2 + N) within 6 m, and 4 in 10 stop, up to 14 in a ring 3 m out. The ring is gone 3 s after it ends.
- After 6 s each leaves with chance 0.15 a second, and turns once after 2 m for a last look.
- If you stand within 2 m for 2 s and one of them has warmth 1 or more, they step apart for you.
- At most one group for every 8 people, and 5 in all.

**Where.** A holding step at the top of `citizenAI` (9186), in the way `greetHold` (22172) holds someone for a greeting.
`animModel` (9858) plays the motions and `pplFollow` (10052) turns the heads. `sTone` (12069), `sNoise` (12056) and
`sFilt` (12076) make the voices.

**Tests that fail today.** `tests/play/knots.test.mjs`: over 60 s of a town's morning at least one pair stands within
1.5 m, face to face, for 6 s or more (today never); none of them is within 1.5 m of a door; a staged fight draws at
least three watchers who stand and face it (today nobody); never more than 5 groups or 3 voices.

**Cost.** About 0.03 ms.

**Why.** Whyte filmed streets and plazas: talk happens in the main stream of walkers, and goodbyes are long. The two
formulas are measured curves for passers-by following a crowd's gaze (Gallup). Using them for joining a talk is a
stretch, and the "4 in 10" is our own choice.

**Watch.** Voices without words can sound silly. Judge them by ear, keep them quiet, and leave them out if they do not
convince. The motions stand by themselves.

### 4. One town, one day

**You see.** The bell strikes three at first light and doors open one after another. At noon one stroke, and the square
fills: some sit, some stand and eat. In the afternoon children chase each other round the well. In the evening two
strokes: the stalls close, children run home, supper smoke rises, and the tavern fills with the same faces in the same
seats. At night one lantern goes round.

**The rule.**

| Hours | Bell | What people do |
|---|---|---|
| 0.02 (winter 0.058) to 0.25 | three strokes | To work and on errands. Carriers go to the well |
| 0.25 to 0.325 | one stroke | Six in ten go to the nearest bench, stall, well or tavern door within 60 m. Some sit, some eat |
| 0.325 to 0.42 | none | Work and errands. From 0.30 the children play round the well |
| 0.42 to 0.68 | two strokes | Stalls close. Children are home by 0.46. The others walk home, each at a fixed time of their own between 0.46 and 0.60. The 35% of grown-ups who are tavern regulars stay to 0.66 or later: the first six always in the same seats, the rest at the door |
| 0.68 to 0.02 | none | All asleep but one watchman (two in a city and larger), who walks the streets with a lantern |

- The day goes by the clock and no longer by the light, so the streets have people for 58% of every day in every season.
  After dark one walker in four carries a lantern. It is a bright surface, not a real light.
- Each person starts 0 to 12 s after the bell, always by the same amount, so the town moves as a wave. One goal in seven
  is still a stroll.
- Goals come from dice of the person, the day and the part of the day. Friends see the same person in the same place,
  and only the steps between differ.
- One search spreading out from the meeting places and one from the tavern, made with the streets, serve everyone who
  goes there. Any other route waits its turn, one a frame.
- The middle 2.5 m of each street stays free, and at most 14 people stand within 8 m of the well.
- The bell is heard to about 160 m, from the chapel or cathedral, or from a post by the well in a village.
- Chimneys smoke from 0.40 to 0.60 in homes with people in.
- Second step, for your own realm: your settlers stop at the evening bell too, sup round your fire until 0.60 and go
  into their hut. Today they work day and night. `runWork` (14174) counts only those at their place, so it must count
  the resting ones too, and the realm earns exactly what it earns now.

**Where.** `citizenAI` (9186): the line that chooses (9232) and the night rule (9201 to 9210). `cityRoute` (9118),
`tavernSeat` (9177), `poseAt` (9169), `cityStations` (7803, which lists every bench), `smokePick` (8513), `sfxAt`
(12127, which needs a reach of its own for the bell), `villagerAI` (11904). `kingPlan` (11659) is a working timetable to
copy: the ruler is the only person who has one today.

**Tests that fail today.** `tests/play/townday.test.mjs`: at 0.29 at least 4 in 10 grown-ups are within 10 m of a
meeting place; at 0.52 the same regulars have the same seats on two evenings; in winter at 0.55 there are people in the
street (today none); at 0.80 one person is awake outdoors with a lantern (today none); through the evening bell no frame
starts more than one route search (today everyone asks at nightfall).

**Cost.** Less than today at the worst moment. By reading, the rush of route searches at dusk is the likeliest long
frame in a big city.

**Why.** Daily plans built from a few reusable roles were judged more believable than a commercial game's own, and
designers got 97% of the behaviour right with them against 80% by hand (Zhao and Szafron). The wrong place for the hour
is what gave Park's villagers away.

**Watch.** Too exact a day looks like clockwork, hence the late starts and the strolls.

### 5. Full streets, seen from afar

**You see.** From the gate or a hill you see people moving in the streets, legs and all. In a capital the streets round
you are as full as a village's, wherever you go.

**The rule.**
- First half: townsfolk are drawn as small copies out to 150 m (80 today), and their legs swing with their step. For
  that the trousers and boots are split into left and right, so five shared meshes become seven.
- Second half: in the two largest kinds of town the list is longer than the crowd, 60 names in a great city and 180 in a
  capital. The number alive at one time stays 34 and 52: those whose hour has them nearest to you, looked at again every
  1.5 s and kept until they are 150 m away. By area that is 1.8 and 3.5 times as many people round you, with the same
  number of figures.

**Where.** `farFolk` (19903) and `folkMeshes` (19887), `cityTick` (9247), `folkMore` (9092), `appearOk` (12659).

**Tests that fail today.** `tests/play/farstreet.test.mjs`: from 120 m away, in the morning, at least three people in
view are drawn (today none past 80 m); the two boots of someone walking 60 m away move against each other (today they
are one stiff piece); in a capital at noon at least six townsfolk are within 60 m of you (about three today, on average)
and no more than 52 are alive, keepers and guards apart.

**Cost.** Two more draws and some 50 more copies in view, about 0.05 ms.

**Why.** "What attracts people most, it would appear, is other people" (Whyte). Today it is the wrong way round: one
person for every 849 square metres in a village, and one for every 3,597 in a capital.

### 6. Known by face

**You see.** On the first day eyes slide past you. Buy from the baker, work for her, and her head comes up and her eyes
follow you. Later comes a nod across the street, then a raised hand and a short call, and then she stops, turns and
walks a little way beside you. The one you stole from turns a shoulder. Look at someone who knows you, and you read a
first name where it said "Baker of" and the realm.

**The rule.** Warmth starts at 0 and has nothing to do with your step.

| Adds warmth (each once a day with one person, 2.5 a day at most) | | Takes warmth | |
|---|---|---|---|
| Trade at their counter | +0.5 | They saw you steal | -2 |
| Paid work they saw you finish | +1 | You struck them | -4 |
| A meal together, their wedding, a burial in their family | +1 | You killed someone of their home | straight to -3 |
| Their request (slice 7) | +2 | | |

| Warmth | What they do |
|---|---|
| below -2 | Cross the street |
| below 0 | Turn a shoulder at 8 m |
| under 1 | Glance at you for 0.4 s and look away |
| 1 | Turn the head at 6 m and hold your eyes for 1.2 s. The label shows a first name |
| 2.5 | Nod at 7 m |
| 4 | Raise a hand at 12 m, with a two-note call in their own voice |
| 6 | Stop, turn, take two steps toward you |
| 8 | Once a day, walk beside you for 12 s |

- The rest of their home gets half of what they get.
- Each day you play, warmth moves a tenth of the way toward 60% of its best. So a friend never becomes a stranger again,
  and a grudge heals. By these sums, a daily purchase brings the nod in about six days, and a purchase and a job a day
  bring warmth 5 in four.
- You can greet first: the use key on someone within 6 m, when nothing else there wants it, raises your hand, and they
  answer by how warm they are. It is worth +0.2 a day with each person, up to a warmth of 1.
- Your step sets how deep the bow is, as now. Warmth sets the distance, the hand and the voice. A rich stranger gets
  bows and no waves, a poor friend waves and no bows.
- One greeting every 1.1 s, five a minute, once a day each, the warmest first.
- The record holds 300 people. The coldest and oldest are dropped first, and never one who has reached 5.

**Where.** `greetTick` (22156), `greetKind` (22151), `greetBend` (22178) with `lowerarm_r` added to `GR_BONE` (22150),
`pplFollow` (10052), `payJob` (14416), `crime23` (10863) with `sees23` (10848), the label in `updateHUD` (18613),
`getActions` (17674). The record is `pth().fk[key]=[warmth,best,day]` (`pth`, 21588).

**Tests that fail today.** `tests/play/known.test.mjs`: after purchases on three days from one keeper their warmth is
between 1.3 and 1.5; someone at 4 raises the right hand above the shoulder within 12 m, and another of the same trade at
0 does not; someone at -1 turns away; someone at 0 looks for less than 0.6 s (today everyone within 6 m stares without
end); it is all there after a save and a load. `tests/play/climb.test.mjs` stays true: a Stranger gets no greeting from
people who do not know them.

**Cost.** About 0.01 ms.

**Why.** To be looked at is to belong (Association for Psychological Science), and respect close by counts for more than
wealth (Anderson). One reaction that fits exactly what you did is worth more than many general ones (Ruskin; Short).

**Watch.** A straight raised arm reads as a salute, so the elbow must bend. Too many raised hands turn a street into a
parade, hence the limits.

### 7. Could you lend a hand

**You see.** A basket tips and apples roll across the lane. The woman looks about, sees you and beckons. Or an old man
sets down a sack, straightens his back and looks your way. You help, they light up and press a coin or a loaf into your
hand, and from then on they know you. Walk past, and a neighbour bends down and helps instead.

**The rule.**
- One open request at a time, in the town you are in, within 25 m and in front of you.
- The first comes within 40 s of your first step into your first town. Later ones come 90 to 150 s after the last ended,
  at most six a day, no kind twice in a day. None at night, in war, in a fight or with guards after you.
- Two in three come from someone who does not know you, the rest from someone at warmth 4 or more.
- Three kinds first: five apples to pick up; a sack to carry to a door 20 to 40 m away; a lost child to bring to a
  parent within 60 m. Later: a loaf for a home whose chimney gives no smoke; 10 coins lent, and two days later they walk
  up to you and give back 12, always; standing between two people who quarrel.
- Done: +2 warmth, 2 coins or a loaf, and it becomes news (slice 9).
- After 60 s, or if you go 40 m away, a neighbour helps and you lose nothing.

**Where.** `getActions` (17674); `lostTick` (14298) and `pickLost` (14305), which already lay a thing on the ground and
let you pick it up; `leadBy` (14124), which already lets a creature follow you; `navStep` (15863) and `mobFloor` (1583)
for clear ground. Carrying is `Walk_Carry_Loop`, in the people file and unused.

**Tests that fail today.** `tests/play/lendhand.test.mjs`: in a new life, within 40 s of coming into the first town,
someone within 25 m has a request open and faces you (today nothing); five apples picked up give +2 warmth and a coin or
loaf; 40 m away it closes, with coins and warmth as they were; never two at once, never at night.

**Cost.** About 0.01 ms, and one small mesh for a minute.

**Why.** We feel close to those who let us be useful (Grasse and Kreminski, argued and not yet tested). In a test with
over 45,000 players, tutorials helped only in the most complex of three games: what can be found by trying needs no
instructions (Andersen).

**Watch.** More often than this it becomes a list of chores. Add new kinds before adding more of them.

### 8. A guest at your first fire, and your table

**You see.** You light your very first fire. A traveller comes up the path, sits down across from you and shares a loaf.
When they leave they look back and wait: they are walking home, to the nearest town. The next day theirs is the first
hand raised to you there. Much later, at dusk, a long table stands by your own fire, and people you know come up the
path with bread and jugs until every seat is taken.

**The rule, first guest.**
- It comes once in each new life, at the first torch or campfire. It is a real grown-up from the nearest town's list, a
  friend of a keeper there. They appear out of your sight 40 to 60 m away on the town's side and are at the fire within
  90 s. While they are out, their place in the town is empty, so there are never two of them.
- They sit for 40 s, give you a loaf if you have none, and leave at warmth 4. They walk toward their town and wait, up
  to three times, when you are 15 m behind. If the road is longer than 600 m they lead only the first 100 m.
- Online the host makes them as it makes other units and sends their key, so the face is right on every page.

**The rule, your table.**
- Between 0.42 and 0.60, once a day, one key at your own fire lays the meal: one portion of food a guest, whatever you
  carry. A campfire has room for 3. From a Hearth up, a long table with benches stands beside the fire for as long as
  the meal lasts, with room for 8.
- Everyone who lives within 400 m and has warmth 2 or more comes with chance 0.12 x warmth, 0.95 at most, the warmest
  first.
- They come on foot from the nearest road, starting out of your sight, and stay 40 to 90 s. The four nearest to you gain
  +1 warmth, the others +0.5. A midday table gives half.
- At warmth 4 or more they bring something worth 2 to 6 coins. Food not eaten stays yours.
- New settlers of your realm come the same way, on foot from the road. Today they appear six metres from your fire.

**Where.** `nearFire` (17527), `nearTown` (21617), `spawnUnit` (11277), `appearOk` (12659), `astarGen` (15949) for the
way, `poseAt` (9169) for sitting, `newcomerCome` (14057) for settlers, `getActions` (17674) for the key. The table and
benches are the tavern's own, or those of the new furniture once it is in.

**Tests that fail today.** `tests/play/table.test.mjs`: light the first torch of a new life, and within 90 s one person
sits within 4 m of it (today nobody comes); they were out of view when made; you have a loaf; their key is on the
nearest town's list and their place there is empty; they leave at warmth 4. With three people at warmth 8 living near, a
table laid at 0.50 has at least one guest, and food not eaten is still yours.

**Cost.** Up to 3 people in the wilds, or 8 at a table, 0.03 to 0.1 ms while they are there, and never on top of a
crowded town.

**Why.** In a survey, people who eat with others scored higher on every social measure, evening meals brought people
closer than midday ones, and a dinner had 3.6 people on average (Dunbar). The first guest gives you one friend before
you know what a town is, and shows the way there without a word.

**Watch.** Guests need a real way to your door, never across a river or through a wall. If there is none, they stop at
the nearest road.

### 9. Word goes round

**You see.** Two people saw you help. Later, across town, a stranger nudges a neighbour, and both look at you and nod.
In the next village someone you have never met greets you first. Rob a house with eyes on you, and by evening heads lean
together and shutters close ahead of you.

**The rule.**
- A deed makes a piece of news in that town: good or bad, a size, and the share of the town that has heard. Size 1: a
  request answered. Size 2: a theft, a loan forgiven, a work built. Size 3: raiders beaten off near the town, someone
  struck or killed, a step you reached from Burgher up. A town keeps six pieces, and the smallest goes first.
- The share starts at those who saw it, out of the people of the town. Nobody saw it, no news. It grows by
  0.07 x share x (1 - share) each game hour (25 s). Two witnesses in a town of 16 make it 43% after one day and 80%
  after two.
- At dawn the largest piece reaches the two nearest towns within 1,500 m by road, at 4%.
- Good news loses half its size every 4 days you play, bad news every 2, and it is forgotten under 0.5.

| Share that has heard | Good | Bad |
|---|---|---|
| any | Those who have heard start at a warmth of up to 1.5 and nod first | Those who have heard turn away |
| 20% | The trading post's cut is 3 points smaller, never under 2% | |
| 30% | | The cut is 4 points larger. Shutters close 15 m ahead of you, children are called in |
| 50% | The bank lends 50 more | |
| 70% | Someone beckons you to meet the next one up (slice 10) without waiting for warmth 5 | |

- Giving back 1.2 times what you took, at that home's door, or answering a request there, halves the bad news at once.
- The first cold sign in a town is always a pair looking your way, in your view, so you know why.

**Where.** `pth().nw` (`pth`, 21588), `watchers` (10854) and `sees23` (10848) for who saw it, `crime23` (10863),
`killMob` (11317), `payJob` (14416), `stMg` (14528) for the cut, `loanLimit` (14538). It runs at a deed and at dawn,
never each frame. The list is your own, so nothing is sent.

**Tests that fail today.** `tests/play/word.test.mjs`: a request answered before two witnesses of 16 is known to one in
eight at once and to about eight in ten after two days; past 20% the buying price at the trading post is nearer the true
one; the next town by road knows at 4% after a dawn; a theft two people saw makes prices worse a day later, and one
nobody saw does not; giving back halves it; the job board stays open all the while.

**Cost.** None to speak of.

**Why.** Kindness to strangers lasts only where the chance of being known is greater than the cost of the help divided
by its worth (Nowak), so the dearer the favour, the more people must have heard. The speed matches what Park measured: a
party known to 4% was known to 52% two days later. In groups of four, those who could gossip earned more and those who
could pay to punish earned less (Wu). Being seen deters more than a heavy fine (National Institute of Justice).

**Watch.** A bad name must never shut every door. If the cause is out of sight, coldness feels unfair.

### 10. Come, meet the next one up

**You see.** The baker you have come to know wipes her hands, beckons, and walks you across the square to the smith. She
talks and holds out a hand toward you; he looks you over and nods. From then on there is work at the forge, and he
raises a hand when you pass. One day he walks you on to the next door.

**The rule.**
- Five rungs: carriers, farmers, woodcutters and townspeople; then keepers of counters; then the priest, the head of the
  watch and the keeper of the largest shop; then the courtiers; then the ruler, who already walks the market between two
  and five in the afternoon.
- Everyone has one friend a rung up, from the seed. Each rung has at least three people in different homes where the
  town has them, so no death or quarrel shuts the way.
- At warmth 5 or more, within 8 m of you by day, they beckon, once a day. Come within 3 m and they lead: 3 m ahead of
  you, 60 m at most, waiting when you are 7 m behind, giving up after 20 s with nothing lost.
- The three of you stand together for 3 s. The new one nods and starts at warmth 3.
- What opens, for good in that town: at the second rung, one job a day at 1.5 times the pay; at the third, a shop at 15%
  off and one shop more than your step allows; at the fourth, one job a day for the court at twice the pay; at the
  fifth, the ruler's own request at three times the pay.
- The climb gets a seventh way, Folk: 1.5 points for each person who has ever reached warmth 5, 30 at most, never taken
  back. Two friends lift a Stranger to a Hand. Points alone still open every step. People only bring it sooner.

**Where.** `WAYS` (22103) and `standWays` (22106), `wayRows` (22126), `jobsFor` (14311), `payJob` (14416), `shopPrice`
(22207), `shopLimit` (22213), `kingPlan` (11659).

**Tests that fail today.** `tests/play/meet.test.mjs`: by day a keeper at warmth 5 within 8 m beckons within 10 s (today
never); following ends within 2.5 m of another person, who is now at 3; the board has one job a day at 1.5 times the
pay; a player with two people at 5 and nothing else is a Hand. `tests/play/climb.test.mjs` expects six ways on the L
page and becomes seven.

**Cost.** About 0.01 ms.

**Why.** Across US counties the share of better-off friends goes with rising (correlation 0.65), and at the level of
better-off children it goes with adult incomes 20% higher (Chetty). In an experiment with 20 million people, fairly weak
ties brought the most new jobs and the strongest ties the fewest (MIT News). So the introduction comes at 5, well before
close friendship at 8.

**Watch.** It must stay one way among seven. Run `tests/climb/run.mjs` before and after: a player who ignores everyone
must still reach Burgher in the same time.

### 11. Market day

**You see.** The evening before, pennants go up over the square. In the morning carts roll in, cloth stalls stand in
rows and the whole town is out. One stall is heaped high and another almost bare, so you can see what to buy and what to
bring. At your own shop people wait in line. At the evening bell it is all struck, and the crowd moves to the tavern.

**The rule.**
- Every fourth day in each town, from 0.03 to 0.42, about four minutes. Each town has its own day by its seed, so some
  town near you has one nearly every day.
- Pennants go up at 0.45 the evening before.
- Extra stalls: 3 in a village, 5 in a town, 8 in the larger ones, on clear ground that passes `fits23`, in one mesh,
  solid only that day. A lane 2.5 m wide stays open.
- Nobody is added. Six in ten of the townsfolk go from stall to talk to stall, 8 to 20 s at each. Two carts from the
  nearest towns come by 0.06 and leave at 0.40.
- The good the town has most of is 15% cheaper and lies in heaps. The one it lacks is bought at 20% more and its baskets
  are bare. Up to 60 coins of each.
- Your own shops there take 1.5 times as much that day, with up to four people in line.
- Nothing is sold that cannot be had on other days.

**Where.** `townSpots` (14617) for finding clear ground, `flagsTick` (4088) for pennants, `marketPoint` (9132),
`priceOf` (14522), `shopCustomers` (22265), `shopTake` (22208), `spawnTraffic` (16926) and `arriveCaravan` (16969) for
the carts.

**Tests that fail today.** `tests/play/marketday.test.mjs`: on the town's day, at 0.20, at least 4 in 10 of its people
are within 25 m of the square and the extra stalls are drawn, solid and out of the lane; one good is 15% cheaper and one
bought at 20% more; a shop you hold takes 1.5 times as much; the day after, none of this. Two pages of one world agree
on the day.

**Cost.** One new mesh, so one draw and one more for its shadow, about 0.05 ms. But this is the fullest view in the
game, 30 to 50 people in one square, so measure that square on the M1 before adding anything to it. If it is slow, lower
the six in ten first.

**Why.** Food draws people, who draw more people (Whyte). Events shared again and again bring the same people together
(Cook). Another market is always near, so missing one costs nothing (Zagal).

### 12. The street answers you

**You see.** When you rise a step, the people who know you turn one after another and raise a hand. After a victory they
line the way in from the gate. Some mornings a couple walks to the chapel with their families, and petals fall on the
street. On others one low bell strikes, and the whole street stops and bows its head. In a happy realm people stroll and
talk. In an unhappy one they walk slowly with bent heads and hardly speak, and a riot is people with torches at the
fire, not a line of text.

**The rule.**
- Your rise: everyone at warmth 2.5 or more within 25 m turns and raises a hand, the nearest first, 0.1 s apart.
- A battle won: the first time you come through the gate that day, up to 10 people line the way for 40 s.
- A wedding, about every 6 days in a town and never on a market day: two friends from different homes, at 0.30. Eight to
  twelve people walk at 1.2 m/s from the door to the chapel, or to the fire. Petals fall for 10 s. The couple then share
  a home, and from the next season there is a child with their hair. All of it is worked out from the seed and the day,
  so friends see the same.
- A burial, the morning after a death in the town, from 0.06 to 0.14, at most three in 10 days: one low stroke every
  4 s, four bearers, the family behind. Everyone within 20 m stops, turns and bows the head for 3 s. A small marker
  stays outside the gate, 12 at most, or in the graveyard that capitals already have. Standing by for 20 s gives +1 with
  the family, and staying away costs nothing. Whoever did the killing gets nothing, and the family turns its back.
- Contentment shows. In a content, an uneasy and an unhappy realm people talk 1.2, 0.6 and 0.2 times as often and walk
  at 1.7, 1.5 and 1.3 m/s. On a riot day 6 to 10 people stand at the fire with torches for its first 90 s.

**Where.** `standTick` (22119), `courtVictory` (15015), `courtDay` (14966), `bandOf` (10552), `burst` (19362) for
petals, `greetBend` (22178) for bowed heads, `killMob` (11317) for deaths, and the bell of slice 4.

**Tests that fail today.** `tests/play/street.test.mjs`: a step gained with three people at warmth 3 near by brings
three raised hands within 2 s (today a banner only); with contentment held at 90 there is at least three times as much
talk as at 10, and people walk faster; the morning after a death at least five people walk from that home, and a
passer-by within 20 m stands still for 3 s; on a riot day six people or more stand within 12 m of the fire. Two pages
agree on a wedding's day and couple.

**Cost.** About 0.02 ms while something is happening, nothing otherwise.

**Why.** A rise should be felt in how the people round you treat you (Anderson). Something to watch makes strangers talk
(Whyte). We found no study of ceremonies that we could open, so that part is our own judgement.

**Watch.** Burials must be quiet, rare and never comic, and a long war must not fill every morning with them.

### 13. Side by side

**You see.** A friend who knows the smith brings you along, and the smith nods to you too. Two of you haul one load and
both get paid. Stakes and rope go up round the well. The heap of stone grows with every gift, the town lays the first,
and in the morning the new benches stand there with your names cut in the stone.

**The rule.**
- Introductions: when a friend who is at warmth 5 or more with someone stands within 6 m of you both, you start with
  that person at your friend's warmth less 3, at most 4, once.
- Two at one job (hunting, hauling, escort, bandits): whoever took it keeps the full pay. A friend who is within 40 m
  for at least a quarter of it gets half as much again, paid by the town.
- Works in common, all made from models the game has: benches and tubs round the well (60 coins), lamps down the main
  street (120), a statue on the square (240). Any player can stake one out. The town pays half at once. It stays open
  for 3 days. Filled, it stands at the next dawn, with the givers' names in the stone. Not filled, every coin goes back.
- For the 10 days after, every player's shops in that town take 5% more, and a giver's 15% more. By our sums a lone
  owner of one 55-coin shop pays 30 for the first work and is 23 coins ahead after 10 days. The statue pays only for
  friends who build it together.
- It works alone too. Nothing here needs a second player.

**Where.** The way shops are shared: `shopReq` (22253), `shopSend` (22254), `shopTold` (22255), with new cases in
`hostReq` (20903). Also `payJob` (14416) and `shopTake` (22208).

**Tests that fail today.** More of `tests/online/together.test.mjs`: a friend at 7 with a keeper stands by, and your
record for that keeper becomes 4; two at one haul are both paid, the friend half; a work of 60 with 30 from the town and
15 from each friend stands on both pages at the next dawn with both names; one that is not filled gives every coin back
after 3 days. In play alone, one player fills the first work.

**Cost.** At most one draw for a standing work.

**Why.** In a real appeal to 3,000 households, starting at 67% of the goal and not 10% brought nearly six times the
money, and a promised refund about 20% more (List and Lucking-Reiley). Being able to reward each other held groups
together as well as punishment did, and left them richer (Rand and others). Showing who is rich made groups share less
(Yale News), so only deeds are shown.

### 14. A price before war, and a word that binds

**You see.** Before a realm makes war on you, an envoy in its colours walks up to your fire and holds out an open hand.
Give what he asks, and he bows and goes home. Turn him away, and the horns sound at dawn. Two friends can swear peace at
a fire: each lays down the same purse, and each one's flag flies at the other's fire. To leave, you take the flag down,
and it hangs at half height for a day for all to see.

**The rule, first half: the envoy.**
- When the daily roll says a realm would go to war with you, it sends an envoy first. He walks up to your main fire that
  day.
- He asks for one thing. If you harmed that realm in the last 10 days, 1.5 times the harm in coins, 10 at least. If not,
  the good it is short of, worth 10 coins for each fire you hold, 20 at least and 60 at most.
- Paid before the next dawn, that realm keeps peace for 4 days. Not paid, it is war at dawn.
- No realm declares war in the 4 days after your first fire, or while nobody of your realm is in the world. (Today the
  count starts at the world's first day, so a player who starts late has no shelter.)
- Striking a realm's soldier when you rule is still war at once. That is your own choice.

**The rule, second half: a pact between friends.**
- Both rulers stand at one fire and each presses the key. Each lays down the same pledge, from 20 coins up to a quarter
  of what the poorer one carries.
- While it holds, a stray blow is not war, and neither can march on the other.
- Taking the flag down ends it one day later, in plain sight, and both pledges go home.
- Breaking it, by taking a fire or killing a soldier of the other, costs the pledge, which goes to the one who was
  wronged, and 8 contentment. Nobody will swear with the breaker for 3 days.

**Where.** `dailyTick` (13836), where a realm's war on a player is rolled and begins at once. `covets` (16987) already
knows what a realm lacks. `dipNote` (13907), `envoyTick` (13919) and `escortFor` (16906) already walk an envoy down a
road. `setWar` (12349), `aggressionBy` (17232), `pacts` (3904). `hostSendState` (20843) sends wars but not pacts. The
`peace` case of `hostReq` (20903) is the pattern for an offer and its answer. `flagsTick` (4088) flies the flag.

**Tests that fail today.** `tests/play/envoy.test.mjs`: with the roll made certain, an envoy stands within 6 m of your
fire and there is no war yet (today war at once, and nobody comes); paid, there is no war for 4 days; not paid, there is
war at the next dawn; a realm founded on day 10 with two fires is left alone until day 14. `tests/online/pact.test.mjs`:
two friends swear, and both pages know it, both purses are lighter by the same sum and a stray blow starts no war; the
flag taken down ends it a day later with the pledges home; a broken pact pays the other.

**Cost.** None a frame.

**Why.** Fighting destroys part of the prize, so a deal both would like better nearly always exists. War comes when
nobody can bind himself to it (Powell). Letting one slip pass earned the most where blows can land by accident
(Fudenberg, Rand and Dreber). Paying for a harm helps keep a relationship (Komiya).

**Watch.** The owner wants war to feel intense and to walk up to your door. The envoy is the first step of that walk,
not a way round it.

## What each slice is dressed with

Everything here is free of rights (CC0). Pictures on things the game already draws add to the download but hardly to a
frame, so they come first. Shapes go into one shared mesh for small things. Nothing has been baked or timed yet.

| Slice | What | From |
|---|---|---|
| 5, and any time before it | Street stone: Cobblestone Floor 08 in cities, Mossy Cobblestone in towns, Cobblestone Large 01 in villages. Lanes and yards: Brown Mud Leaves 01, Brown Mud 03 | [Poly Haven](https://polyhaven.com/a/cobblestone_floor_08) |
| 5, and any time before it | Roofs: Reed Roof 03 and 04 on cottages, Roof Slates 03 on the church and castle | [Poly Haven](https://polyhaven.com/a/reed_roof_03) |
| 2 | Bread 003, 011 and 013, Apple 001, Pear 001, heaped and baked as one shape | [ambientCG](https://ambientcg.com/view?id=3DBread003) |
| 2 | Hessian 230 for sacks | [Poly Haven](https://polyhaven.com/a/hessian_230) |
| 2 | Produce crate (284 triangles), cartwheel (672) for the coach cart, wall signs 01 and 08 with a painted loaf, boot or tankard, so a shop says what it is without words | [The Base Mesh](https://www.thebasemesh.com/asset/wall-sign-01) |
| 4 | Well (752 triangles) and a bell that swings (1,584) | [The Base Mesh](https://www.thebasemesh.com/asset/well) |
| 4, 8 | On the table: sliced bread, cheese and ham (Food Cross Section Set 005 and 004, Cold Cuts Set 001) | [ambientCG](https://ambientcg.com/view?id=FoodCrossSectionSet005) |
| 4, 8 | Ceramic Pot, Brass Pan 01 | [Poly Haven](https://polyhaven.com/a/ceramic_pot) |
| 6 | Doorsteps: planters, Periwinkle Plant, Dandelion 01 | [Poly Haven](https://polyhaven.com/a/periwinkle_plant) |
| 6 | Washing lines between homes: Fabric 001 on Rope 001, moved by the wind the flags use | [ambientCG](https://ambientcg.com/view?id=Fabric001) |
| 11 | Awning 02 (644 triangles), Banner 01 (996) | [The Base Mesh](https://www.thebasemesh.com/asset/awning-02) |
| 11 | Rough Linen for the stall cloths | [Poly Haven](https://polyhaven.com/a/rough_linen) |

Other work going on now already covers castle stone, plaster, clay tiles, timber, bark, cloth and furniture
(`art-tools/photos.py`, `art-tools/furniture.py`). Check there before starting on any row above.

Rules for fetching:
- Poly Haven only through its own API, with a neutral tool name, never the project's name.
- OpenGameArt tells AI agents to stay off the whole site, and Blend Swap does too. The best hens are on OpenGameArt, so
  a person would have to download them.
- PolyScan's rules contradict its own CC0 label, some newer Quaternius kits are not CC0, and ShareTextures bans scripts
  and violent games. Leave them out.
- Nothing modern, and no potatoes, tomatoes, maize or pumpkins.

## What it costs, all together

| Slice | Each frame, at most |
|---|---|
| 1, 9, 13, 14 | none to speak of |
| 2 | 0.1 ms, 1 draw |
| 3 | 0.03 ms |
| 4 | less than today at dusk |
| 5 | 0.05 ms, 2 draws |
| 6, 7, 10 | 0.03 ms together |
| 8 | 0.03 ms at your first fire, up to 0.1 ms at a full table |
| 11 | 0.05 ms, 1 or 2 draws |
| 12 | 0.02 ms while something happens |

If all of it ran in one moment it would be about 0.3 to 0.4 ms. It cannot, because a full table at home and a market in
town are never in the same place. These are estimates from reading the code and from the project's own notes. The first
timing on the M1 decides.

## Left out, and kept for later

**Left out.**
- Separate counts of good and bad trust for each town. That is a second score for the same thing, and warmth and word
  already do it.
- Prices set on the door, rival merchant families, a poor box, tribute worked out by formula, points for the share of
  your wealth you give away, neighbours who lean against the strongest realm. All need reading or heavy sums, and little
  of it can be seen in a street.
- Spoken lines, names over heads, hearts and bars. The house rule is few words.
- Dice for coins. That is gambling, and slice 2 takes it out.
- A bed for the night as a favour. Anyone may already use any bed.
- Neighbours helping you build. Buildings stand at once, so there is nothing to help with.
- More people in full figure, and lanterns that give real light. Too dear for the laptop.
- Sending the townsfolk to friends. The seed gives every page the same people for nothing.
- Dancing, talking while seated, a fiddler. The motions are not in the people file, and a made-up fiddle would have to
  pass by ear first.

**Kept for later.**
- They climb too: the boy who carried water has a stall of his own a week later, and you can set someone up with 20
  coins. This is the best next step after slice 10. It needs moves between trades that all friends share.
- People who know you stand with you when you are attacked.
- War over one named fire with a three-day clock, and longer truces each time. It changes how wars are won, which the
  owner has shaped in detail, so it is the owner's to decide.
- A way back after your last fire falls.
- Hens and cats in the yards, once a person has fetched good ones.

## How we will know it works

1. **The street minute.** A small counting run beside the climb's clock, `tests/climb/street.mjs`: stand in the main
   street of the nearest town at ten in the morning for 60 s and print the people within 30 m, the counters with someone
   behind them, the pairs talking, the looks that held, the sounds that came from a place, and the median and worst
   frame. It does not pass or fail. Run it before and after every slice. Aim after slice 5: at least five people within
   30 m, someone at every counter within 25 m, a pair talking at any moment, and a worst frame no longer than today's.
2. **The pace of a new life**, to be tuned: a guest within 90 s of the first fire, a request within 40 s of the first
   town, the first introduction at 25 to 35 minutes, the first close friend at about 45. In a town, a look or a nod
   every minute or two.
3. **By eye and ear.** After five minutes away, can someone pick their own baker out of three pictures? Do the voices
   convince, or should they go? Does the noon square feel full, or staged?
4. **The climb's own clock** (`tests/climb/run.mjs`) before and after slices 6, 9 and 10: someone who ignores everybody
   climbs as fast as today.

## What is checked and what is not

Checked by reading: every name and line under "Where", the size of the towns, the hours, the prices, and the motions in
the people file. The names `folkList`, `folkPlace`, `pth().fk` and `pth().nw` are free. The names under "Tests that fail
today" are new files, but for `townfolk` and `climb`, which exist.

Not checked: nothing was run, timed or drawn. The rules' numbers have never been played. The number of counters is
worked out from the layout's odds and was not counted. The looks of the pictures and models were judged from their
makers' previews.

## Sources

People and places
- [Park and others 2023, Generative Agents: Interactive Simulacra of Human Behavior](https://ar5iv.labs.arxiv.org/html/2304.03442)
- [Cook 2017, Game design patterns for building friendships](https://gamedeveloper.com/design/game-design-patterns-for-building-friendships)
- [Steinkuehler and Williams 2006, on online games as "third places"](https://academic.oup.com/jcmc/article/11/4/885/4617703)
- [Whyte, The Social Life of Small Urban Spaces](https://posgradsoc.ufc.br/wp-content/uploads/2023/05/whyte-urban-spaces.pdf)
- [Gallup and others 2012, Visual attention and the acquisition of information in human crowds](https://pmc.ncbi.nlm.nih.gov/articles/PMC3358867)
- [Association for Psychological Science, Being Ignored Hurts, Even by a Stranger](https://www.psychologicalscience.org/news/releases/being-ignored-hurts-even-by-a-stranger.html)
- [Anderson and others, The Local-Ladder Effect: Social Status and Subjective Well-Being](https://escholarship.org/content/qt2x39c3kp/qt2x39c3kp.pdf?t=lslot1)
- [Dunbar 2017, Breaking Bread: the Functions of Social Eating](https://pmc.ncbi.nlm.nih.gov/articles/PMC6979515)
- [Chetty and others 2022, Social capital I: measurement and associations with economic mobility](https://pmc.ncbi.nlm.nih.gov/articles/PMC9352590)
- [MIT News 2022, on weak ties and new jobs](https://news.mit.edu/2022/weak-ties-linkedin-employment-0915)

Making simulated people believable
- [Zhao and Szafron 2014, Using Cyclic Scheduling to Generate Believable Behavior in Games](https://cspages.ucalgary.ca/~richard.zhao1/publications/2014aiide-Cyclic-Scheduling.pdf)
- [Grasse, Kreminski and others 2022, Reevaluating the Role of Relatedness in Single-Player RPGs](https://mkremins.github.io/publications/RCR_SDT-HCI2022.pdf)
- [Kreminski 2023, Toward Better Gossip Simulation](https://mkremins.github.io/publications/Gossamer_CoG2023.pdf) (the steps of slice 9: seen, passed on, faded)
- [Ruskin 2012, slides of the talk on dynamic dialogue](https://cdn.fastly.steamstatic.com/apps/valve/2012/GDC2012_Ruskin_Elan_DynamicDialog.pdf)
- [Short 2012, notes on the same talk](https://emshort.blog/2012/03/16/gdc-2012-talk-on-dynamic-dialogue/)

Treating the player well
- [Andersen and others 2012, The Impact of Tutorials on Games of Varying Complexity](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/)
- [Zagal, Bjork and Lewis 2013, Dark Patterns in the Design of Games](https://gup.ub.gu.se/file/101018)

Dealings between people and between realms
- [Nowak 2006, Five rules for the evolution of cooperation](https://pmc.ncbi.nlm.nih.gov/articles/PMC3279745/)
- [Fudenberg, Rand and Dreber, Slow to Anger and Fast to Forgive](https://economics.mit.edu/research/publications/slow-anger-and-fast-forgive-cooperation-uncertain-world)
- [Wu, Balliet and Van Lange, Gossip Versus Punishment](https://pmc.ncbi.nlm.nih.gov/articles/PMC4819221/)
- [Rand and others, Positive Interactions Promote Public Cooperation](https://economics.mit.edu/sites/default/files/2022-10/Positive%20Interactions%20Promote.pdf)
- [National Institute of Justice, Five Things About Deterrence](https://nij.ojp.gov/topics/articles/five-things-about-deterrence)
- [Yale News 2015, on visible wealth and inequality](https://news.yale.edu/2015/09/09/visible-wealth-makes-economic-inequality-worse-experiments-show)
- [Powell, War as a Commitment Problem](https://pages.ucsd.edu/~bslantchev/courses/pdf/powell-io2006.pdf)
- [List and Lucking-Reiley, The Effects of Seed Money and Refunds on Charitable Giving](https://econweb.ucsd.edu/~jandreon/PhilanthropyAndFundraising/Volume%202/8%20List%20Lucking-Riley%202002.pdf)
- [Komiya and others, Socio-Ecological Hypothesis of Reconciliation](https://pmc.ncbi.nlm.nih.gov/articles/PMC7390922)

Pictures and models
- [Poly Haven, licence](https://polyhaven.com/license)
- [ambientCG, licence](https://docs.ambientcg.com/license/)
- [The Base Mesh, questions and licence](https://www.thebasemesh.com/faq)
