# The tycoon side: investing in gathering and in workers (edits185)

The owner: "Players can invest in resource gathering. They can invest in workers. Those workers can gather resources quicker and faster, so long as
they're happy and their needs are met … And if they don't, they will suffer the repercussions … If you increase the hours that you make them work,
the higher the likelihood, the higher the % chance that they become a little bit restless. But that can also be counteracted with something like a
feast or communal activities like the library or churches."

## 1. What the study found

Pages opened on 29 December 2026. Where a page would not open, it says so; nothing is quoted from memory.

**The loop.** Roblox's own design guide names three parts of a loop: what one does minute to minute, "the most repeated set of actions", and a
"progression engine", and warns that "without a progression system, a game becomes repetitive, boring, and shallow" [1]. A studio that makes tycoons
puts it in three steps: get goods by hand, spend them on upgrades, then "go back to clicking to obtain more resources or let upgrades do that for
you" [2]. Realmstead already has the first step (axe, pick, fields) and the last (villagers at work). The middle was missing: once a camp stood,
nothing more could be put into it.

**The pace.** "Costs grow exponentially while production grows at a linear or polynomial rate" [3]: each step costs a set number of times the one
before, and gives about as much again. So the first step pays for itself soon, the next later, and there is always one just out of reach; rising
costs also send the player to "buy other things" [2]. Too few rewards leave "no real impetus to continue playing", too many and "the resources
generated can be devalued" [4]. Extra pulls at round numbers (x2 at the 25th and 50th) keep an old investment alive [3].

**Chains.** In a chain of works each shortfall is passed on: 40 at the bottom became 13.3, 6.7 and 2.2 further up in one worked example [5]. The same
writer: list the systems and what each depends on, let friction come from "game mechanics, strategy, puzzle solving, or skill" and never from "a
repetitive task or some mindless bottleneck", scrap what is too complex, and test a great deal.

**People, hours and trouble.** Frostpunk's citizens work in daylight; the ruler may order emergency and round-the-clock shifts "at the cost of
possibly raising discontent", a pub raises hope, and discontent that stays too high for too long ends in revolt [6]. Banished's people "have needs
that must be met in order to keep them happy and healthy", food and a home first [7]. No page gave a number for how fast trouble grows, so those
numbers are this game's own and were set by playing (section 4).

**Hours and output, measured.** Pencavel's study of munition workers' records [8] has real numbers: up to about 49 hours a week output rises in step
with the hours; beyond that each added hour gives less; the most is reached at about 63 hours, and 70 hours give little more than 56. A week without
a day of rest gives about ten per cent less. That is the shape of the game's hours: each longer step adds less than the one before, and a rest day
pays some of itself back.

**Feasts.** The English parish ale was a feast that brought the whole parish together around the church, with ale as the chief drink, and paid for
itself in good will and dues [9]. That is the game's feast: in the square, everyone, with a cost.

**What was left out on purpose.** Timers to come back for, goods kept scarce so that people pay real money ("certain resources are scarce enough that
players are tempted to pay real money for them" [4]), streaks, random boxes. Everything here is bought with goods made in the game, nothing waits on
the clock on the wall, and nothing is lost by staying away.

[1] create.roblox.com/docs/production/game-design/core-loops · [2] mindstudiosgames.com/post/make-a-tycoon-game-like-adventure-capitalist (a studio's own
marketing article) · [3] A. Pecorella, gamedeveloper.com/design/the-math-of-idle-games-part-i · [4] machinations.io/articles/idle-games-and-how-to-design-them ·
[5] C. McAulay, gamedeveloper.com/design/what-developers-need-to-know-about-making-a-management-simulator · [6] en.wikipedia.org/wiki/Frostpunk ·
[7] en.wikipedia.org/wiki/Banished_(video_game) · [8] J. Pencavel, The Productivity of Working Hours, IZA Discussion Paper 8129, docs.iza.org/dp8129.pdf ·
[9] en.wikipedia.org/wiki/Church_ale. Not readable, so not used: two Frostpunk wiki pages, the Anno 1800 wikis, the CEPR column on the same study.

## 2. The design in ten lines

1. **One economy.** Everything multiplies what a site already gives in the hourly tick (`runWork`). No investment, usual hours, an ordinary mood: exactly yesterday's numbers.
2. **A site takes four things:** tools (five levels), carts (three), a second shift (as many hands again) and a foreman (a daily wage). Each card shows what a day gives now and after.
3. **Prices climb** about x1.7 to x1.9 a level, in goods of the next craft up (wood, iron, planks, steel), so one site's goods build the next.
4. **Hours,** for each site or for all: short, usual, long, day and night. More hours give more, each step adding less; people go home when theirs are done.
5. **Content people work faster,** discontent ones slower; hunger halves the work, as before. Long hours lower the mood.
6. **The restless chance** is one number, per cent a day, made of parts one can read: hours, hunger, no roof, a low mood; less a chapel, a library, carts, a foreman, a fresh feast.
7. **It shows in the world:** first they work slowly, then half of them stand talking in the square, then all down tools until something is done; left so, they go away for good.
8. **Cures cost something:** a feast in the square (coins), a day of rest (a day's work), a night at the tavern (coins a head), or shorter hours.
9. **The market sells** what the stores hold too much of, once it has stalls: the goods come round as coins, for wages, feasts and the next thing.
10. **Two panels of cards:** the site's own, opened at the site, and Work under K for the whole realm, with the nearest next thing and its price.

## 3. The numbers

All of them stand in `TY` at the top of `parts/tycoon.js`. A day is ten minutes of play and has twenty-five ticks.

**What a site takes.** The worth counts coins as 1, iron 3, planks 2.5, steel 9.

| | cost of each level | worth | what it does |
|---|---|---|---|
| tools (5) | 15 wood 10 stone · 20 wood 8 iron · 16 planks 14 iron · 24 planks 9 steel · 20 steel 75 coins | 25 · 44 · 82 · 141 · 255 | +30 % of the site's own pace each |
| carts (3) | 30 wood 10 fibre · 24 planks 5 iron · 40 planks 14 iron | 40 · 75 · 142 | +10 % each, and 1 % less restless each |
| second shift | 40 wood 20 stone 30 coins | 90 | twice the places for hands; the second half works at the other end of the clock |
| foreman | 40 coins, then 5 coins a day | 40 | +15 %, 4 % less restless; unpaid he does nothing |

At a market the tools are stalls: they sell what lies above a fixed stock (150 wood, 200 bread …) at 0.45 of its worth.

**Hours.**

| | from–to | work done | restless a day | mood | tired, a day of it |
|---|---|---|---|---|---|
| Short | 8–16 | x0.75 | 0 | +3 | −3 |
| Usual | 6–18 | x1 | 0 | 0 | −1.5 |
| Long | 5–21 | x1.25 | +6 % | −6 | +1 |
| Day and night | 0–24 | x1.45 | +14 % | −14 | +2.2 |

**The restless chance a day** is the sum of its parts, 0 to 60 %: hours as above; tired 3 % a point (at most 10 points); hungry 15 %, at long hours 25 %; no roof
up to 8 %; a mood under 50 adds (50 − mood) / 2.5; a mood over 70 takes off (mood − 70) / 5; chapel −3, library −2, tavern −2, carts −1 each, foreman −4; a
feast −20, fading over two days; a day of rest −12, fading over a day and a half; a tavern night −8 for a day.

**What trouble costs.** Restless: x0.7, and by turns people stand with their arms folded. In the square: x0.4, half of them stand there talking. Tools down: nothing at
all; after a whole day of it one of them leaves for good, then one more every half day. Left alone it grows worse at four times the daily chance, or, if they
are lucky, eases after half a day. Once its causes are gone it eases a step a tick.

**The mood itself** moves the pace too: 100 gives x1.2, 70 to 50 x1, 20 x0.7. Hunger halves the work of the gathering sites, as it always did; works that
make one thing out of another (kiln, mills, forge, bakery) keep their pace, also as before.

**Cures.** A feast: 40 coins, above twenty people 2 a head; everybody comes to the tables for a quarter of a day. A day of rest: nothing, but half a day's work is
gone. A tavern night: 15 coins or 1 a head, and there must be a tavern. Each once a day.

## 4. Three rulers and a fourth, two hours each

A script (four villagers, a Hearth, 70 wood, 35 stone, 30 coins; 26 plots) played two game hours for each ruler. All of them put up the same buildings in the same order
as soon as they could pay, gathered 2 wood and 2 stone a tick by hand, and otherwise bought what paid for itself soonest. "Worth" is what all sites give a day, in
coins; "chance" is the highest restless chance of any site; "down" are sites with trouble at that moment; "gone" are people who left for good.

**A. Fed, usual hours, rested when they need it**

| min | coins | wood | stone | iron | bricks, planks | food | mood | people | buildings | levels | worth a day | chance | down | feasts | rests | gone |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 30 | 70 | 35 | 0 | 0 | 24 | 62 | 4 | 1 | 0 | 0 | 0 % | 0 | 0 | 0 | 0 |
| 10 | 48 | 22 | 19 | 2 | 0 | 75 | 70 | 4 | 5 | 3 | 233 | 0 % | 0 | 0 | 0 | 0 |
| 20 | 57 | 23 | 108 | 26 | 0 | 129 | 76 | 8 | 8 | 3 | 447 | 0 % | 0 | 0 | 0 | 0 |
| 30 | 66 | 21 | 201 | 57 | 0 | 151 | 80 | 12 | 12 | 5 | 595 | 0 % | 0 | 0 | 0 | 0 |
| 40 | 89 | 10 | 248 | 87 | 40 | 171 | 83 | 15 | 16 | 6 | 684 | 0 % | 0 | 0 | 0 | 0 |
| 50 | 114 | 22 | 310 | 124 | 111 | 187 | 85 | 18 | 18 | 7 | 707 | 0 % | 0 | 0 | 0 | 0 |
| 60 | 138 | 11 | 347 | 137 | 170 | 200 | 87 | 21 | 22 | 7 | 708 | 0 % | 0 | 0 | 0 | 0 |
| 70 | 163 | 14 | 444 | 152 | 266 | 209 | 89 | 24 | 25 | 10 | 1140 | 0 % | 0 | 0 | 0 | 0 |
| 80 | 178 | 14 | 660 | 186 | 359 | 214 | 90 | 26 | 27 | 14 | 1333 | 0 % | 0 | 0 | 0 | 0 |
| 90 | 32 | 11 | 1038 | 302 | 470 | 158 | 90 | 26 | 27 | 23 | 1954 | 0 % | 0 | 0 | 0 | 0 |
| 100 | 14 | 175 | 1501 | 439 | 578 | 126 | 90 | 26 | 27 | 27 | 2015 | 0 % | 0 | 0 | 0 | 0 |
| 110 | 7 | 301 | 1942 | 577 | 689 | 107 | 90 | 26 | 27 | 31 | 2186 | 0 % | 0 | 0 | 0 | 0 |
| 120 | 0 | 449 | 2382 | 709 | 792 | 125 | 90 | 26 | 27 | 35 | 2139 | 0 % | 0 | 0 | 0 | 0 |

**B. Fed, driven day and night, a feast whenever the chance is over 14 %**

| min | coins | wood | stone | iron | bricks, planks | food | mood | people | buildings | levels | worth a day | chance | down | feasts | rests | gone |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 30 | 70 | 35 | 0 | 0 | 24 | 62 | 4 | 1 | 0 | 0 | 0 % | 0 | 0 | 0 | 0 |
| 10 | 48 | 20 | 19 | 6 | 0 | 101 | 65 | 5 | 6 | 3 | 397 | 13 % | 0 | 0 | 0 | 0 |
| 20 | 17 | 13 | 85 | 27 | 0 | 139 | 72 | 9 | 11 | 3 | 729 | 1 % | 0 | 1 | 0 | 0 |
| 30 | 26 | 10 | 164 | 63 | 32 | 174 | 72 | 14 | 15 | 6 | 837 | 18 % | 0 | 1 | 0 | 0 |
| 40 | 9 | 1 | 235 | 106 | 138 | 195 | 77 | 16 | 19 | 7 | 978 | 0 % | 0 | 2 | 0 | 0 |
| 50 | 36 | 29 | 376 | 151 | 237 | 212 | 76 | 18 | 19 | 8 | 981 | 14 % | 0 | 2 | 0 | 0 |
| 60 | 23 | 0 | 460 | 150 | 318 | 223 | 80 | 22 | 23 | 9 | 1115 | 8 % | 0 | 3 | 0 | 0 |
| 70 | 5 | 17 | 698 | 186 | 450 | 240 | 83 | 26 | 28 | 12 | 1556 | 0 % | 0 | 4 | 0 | 0 |
| 80 | 53 | 111 | 935 | 222 | 533 | 241 | 81 | 26 | 27 | 15 | 1478 | 13 % | 0 | 4 | 0 | 0 |
| 90 | 78 | 288 | 1279 | 330 | 646 | 177 | 83 | 26 | 27 | 15 | 2081 | 10 % | 0 | 5 | 0 | 0 |
| 100 | 74 | 404 | 1679 | 458 | 766 | 149 | 85 | 26 | 27 | 17 | 2410 | 5 % | 0 | 6 | 0 | 0 |
| 110 | 39 | 483 | 2074 | 582 | 885 | 129 | 87 | 26 | 27 | 21 | 2678 | 0 % | 0 | 7 | 0 | 0 |
| 120 | 20 | 597 | 2552 | 737 | 1030 | 155 | 89 | 26 | 28 | 25 | 2725 | 0 % | 0 | 8 | 0 | 0 |

**C. Starved, long hours, nothing done about it**

| min | coins | wood | stone | iron | bricks, planks | food | mood | people | buildings | levels | worth a day | chance | down | feasts | rests | gone |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 30 | 70 | 35 | 0 | 0 | 24 | 62 | 4 | 1 | 0 | 0 | 0 % | 0 | 0 | 0 | 0 |
| 10 | 48 | 20 | 68 | 21 | 0 | 15 | 66 | 6 | 6 | 2 | 479 | 2 % | 0 | 0 | 0 | 0 |
| 20 | 57 | 36 | 198 | 64 | 0 | 0 | 67 | 12 | 10 | 4 | 556 | 5 % | 0 | 0 | 0 | 0 |
| 30 | 75 | 17 | 226 | 81 | 41 | 0 | 57 | 12 | 13 | 5 | 327 | 33 % | 1 | 0 | 0 | 0 |
| 40 | 91 | 30 | 254 | 102 | 97 | 0 | 51 | 11 | 16 | 5 | 307 | 36 % | 1 | 0 | 0 | 1 |
| 50 | 108 | 38 | 287 | 106 | 137 | 0 | 46 | 9 | 16 | 6 | 139 | 41 % | 2 | 0 | 0 | 3 |
| 60 | 122 | 23 | 289 | 106 | 155 | 0 | 43 | 7 | 17 | 6 | 132 | 45 % | 2 | 0 | 0 | 5 |
| 70 | 133 | 7 | 268 | 72 | 166 | 0 | 40 | 6 | 19 | 6 | 25 | 49 % | 3 | 0 | 0 | 6 |
| 80 | 140 | 21 | 306 | 44 | 169 | 0 | 39 | 5 | 20 | 6 | 13 | 52 % | 5 | 0 | 0 | 7 |
| 90 | 151 | 16 | 345 | 19 | 229 | 0 | 38 | 2 | 21 | 6 | 174 | 37 % | 0 | 0 | 0 | 10 |
| 100 | 165 | 2 | 387 | 12 | 281 | 0 | 37 | 2 | 22 | 6 | 183 | 40 % | 0 | 0 | 0 | 10 |
| 110 | 178 | 5 | 400 | 17 | 307 | 0 | 36 | 2 | 23 | 8 | 181 | 44 % | 2 | 0 | 0 | 10 |
| 120 | 191 | 9 | 425 | 19 | 325 | 0 | 36 | 2 | 25 | 8 | 100 | 43 % | 2 | 0 | 0 | 10 |

**D. Fed, long hours, a feast or a day of rest when the chance is over 16 %**

| min | coins | wood | stone | iron | bricks, planks | food | mood | people | buildings | levels | worth a day | chance | down | feasts | rests | gone |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 30 | 70 | 35 | 0 | 0 | 24 | 62 | 4 | 1 | 0 | 0 | 0 % | 0 | 0 | 0 | 0 |
| 10 | 48 | 3 | 16 | 5 | 0 | 90 | 68 | 4 | 6 | 3 | 290 | 2 % | 0 | 0 | 0 | 0 |
| 20 | 57 | 23 | 124 | 36 | 0 | 141 | 73 | 8 | 9 | 3 | 578 | 4 % | 0 | 0 | 0 | 0 |
| 30 | 74 | 8 | 216 | 73 | 0 | 176 | 76 | 12 | 13 | 6 | 735 | 7 % | 0 | 0 | 0 | 0 |
| 40 | 101 | 29 | 307 | 117 | 86 | 198 | 78 | 16 | 16 | 7 | 844 | 9 % | 0 | 0 | 0 | 0 |
| 50 | 129 | 3 | 365 | 159 | 178 | 218 | 80 | 18 | 19 | 8 | 859 | 12 % | 0 | 0 | 0 | 0 |
| 60 | 111 | 14 | 443 | 165 | 255 | 226 | 86 | 21 | 22 | 8 | 880 | 0 % | 0 | 1 | 0 | 0 |
| 70 | 141 | 9 | 595 | 184 | 375 | 241 | 87 | 25 | 26 | 10 | 1414 | 3 % | 0 | 1 | 0 | 0 |
| 80 | 105 | 9 | 904 | 243 | 486 | 250 | 86 | 26 | 27 | 17 | 2106 | 11 % | 0 | 1 | 0 | 0 |
| 90 | 53 | 18 | 1415 | 398 | 619 | 182 | 85 | 26 | 27 | 25 | 2399 | 14 % | 0 | 1 | 0 | 0 |
| 100 | 60 | 219 | 1868 | 541 | 724 | 150 | 90 | 26 | 27 | 25 | 2472 | 0 % | 0 | 2 | 0 | 0 |
| 110 | 77 | 350 | 2416 | 718 | 866 | 130 | 89 | 26 | 27 | 29 | 2604 | 7 % | 0 | 2 | 0 | 0 |
| 120 | 78 | 462 | 2913 | 873 | 993 | 152 | 87 | 26 | 27 | 35 | 2606 | 14 % | 0 | 2 | 0 | 0 |

What it shows. **Feeding people pays:** A never had trouble and ends with every plot built, 26 people and 35 levels. **Driving them pays more, at a price:** B gives a
quarter more a day at the end, but eight feasts took the coins that A and D put into levels (25 against 35). **The middle road is the best one:** D gives as much
as B with two feasts and as many levels as A. **Starving them ends the realm:** C is ahead for twenty minutes, then stands still; ten of its twelve people
leave and it gives less at the end than after ten minutes. Nobody is ever locked out: C still earns by hand and could feed them any day.

The first tools and the second shift pay for themselves in 9 to 18 minutes, carts and the foreman in 40 to 80, so the next thing is always near and the one after it
is not. What is still weak: from about minute 90 wood and stone pile up faster than the market sells them and coins are what is missing.

## 5. Rulings

- Ruling: the restless numbers are the game's own, because no source gives any; set by playing the four rulers. If wrong: one line each in `TY`.
- Ruling: people get tired over days of long hours (a point or two a day, 3 % each, at most ten) and recover with usual hours, rest or a feast, so that one long day is
  harmless and a week of them is not. If wrong: set the `w` of the hours to 0.
- Ruling: a night's rest counts as time off (a second shift works the other half of the clock), and "usual" is exactly yesterday's output, so nobody's realm changes until
  they touch something. If wrong: nothing to undo.
- Ruling: a feast takes a quarter of a day off everyone's work, a day of rest half a day; the cards go on telling an ordinary day. If wrong: `TY.FEAST`, `TY.REST`.
- Ruling: the feast of the ruler's court and the feast in the square are one and the same, dearer above twenty people. If wrong: the court gets its own price back.
- Ruling: the market sells only what lies above a fixed stock, at 0.45 of its worth, and only with stalls; its payback counts coins alone. If wrong: `TY_KEEP`, `TY.SELL`.
- Ruling: works that make one thing out of another keep their pace when people are hungry, as before. If wrong: starving costs a little less than it should.
- Ruling: realms the game runs neither invest nor grow restless. If wrong: they fall behind a player who invests; war and prices hide it so far.
- Ruling: a feast's tables are not saved, its effect is. If wrong: a world loaded in the middle of a feast has no tables for the rest of it.
- Ruling: what stands in a site's yard gives way to buildings, roads and older yards, clears trees where it stands, and is left out where there is no room; the levels count all
  the same. If wrong: a cramped site shows less than it has.
- Ruling: studying other tycoon games follows the owner's later word over the older note in CLAUDE.md; the ideas are general ones and nothing was copied.
