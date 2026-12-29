# The tycoon side (edits185): hand-over

## For docs/edits.md

- **edits185** (parts/tycoon.js, parts/tycoon2.js; study, numbers and balance in docs/tycoon.md): **one invests in one's work sites and in the people who work them, and they answer for it.** *One economy:* `runWork` gives what
  it always gave, times `tyK(s)`, which is 1 for a site nobody touched at its usual hours, and always 1 in realms the game runs. *A site takes* (`s.iv`: t c h f) five levels of tools (+30 % each), three of carts (+10 % each), a
  second shift (twice the hands, at the other end of the clock) and a foreman (+15 %, 5 coins a day); each costs 1.7 to 1.9 times the one before, and its card says what a day gives now and after and when it has paid for itself (`tyDay`
  tries a day out on a copy, by the same rules, so what the card says is what comes). It shows: racks with the site's tools, a grindstone, a bench, carts laden with what the site makes, lanterns, a bell (`tyDress`); they keep off
  buildings, roads, little houses and other yards, trees make way, and a building put up there moves them (`tyYard`). *Hours* (`s.hr`; `tyHours(s or null, 0-3)`): short, usual, long, day and night, x0.75 to x1.45; off shift people go home
  (`tyGo`). *The restless chance a day* (`tyRisk`: a number and its parts) grows with hours, days of long hours (`s.td`), hunger, no roof and a low mood, and falls with a chapel, a library, a tavern, carts, a foreman, a feast, rest. *Trouble*
  (`s.ur` 0 to 3): they stand about by turns with folded arms (x0.7), half of them talk in the square (x0.4), tools down (nothing), and after a day of that they leave one by one. *Cures* (`tyCure`: `feast`, `rest`, `tav`; when, in the
  faction's `cu`): a feast is a real one (`BUILT.feast`, `tyFeast`): two tables with food, a fire with a roast, barrels, lanterns, pennants, music, and everyone comes, sits down and eats for a quarter of a day; you may sit too. *The market*
  with stalls sells what lies above a fixed stock (`TY_KEEP`) for coins. *Two panels* in the one card layout: a site's (E at the site: `openSite`, `renderSite`) and Work under K (`tyWork`). Online the host decides and guests ask (`net.req`:
  `site`, `hours`, `cure`); saved with the world, older saves load as they were. Also new for all: the fourth to sixth worker of any site has a place of their own (`workSpot`); before, every third stood in the same spot.

## For docs/testing.md

- The tycoon side: `play/tycoon.test.mjs` (18: what a card says a day gives is what a day gives; prices, hours, shifts, the restless chance and its parts, trouble and its cures, the feast with people at its tables, the market, both panels, saving
  and old saves, nothing through anything else, yards close together) and `online/tycoon.test.mjs` (5: a guest's investments, hours, trouble, hunger and feast, on both pages and in the host's save). Both take about a minute and may run alone or in parts.

## Names worth knowing (CLAUDE.md)

`TY` (every number) · `tyK(s)` · `tyDay(s,{up,hr,n})` · `tyRisk(s)` → `{p, parts}` · `tyInvest(s,'t'|'c'|'h'|'f')` · `tyHours(s|null,i)` · `tyCure('feast'|'rest'|'tav')` · `tyStage(s,0-3)` · `openSite(s)` · on a site `iv hr ur us td`, on a faction `cu` ·
`BUILT.feast` · overlay `#site`, tab `data-ptab="work"`, buttons `data-ty`.

## For whoever joins the pieces

- It applies before or after edits187, with edits184 in front (both orders built). With edits187 I looked at eight kinds of site from the front and the side: "E Invest" shows, E opens the cards, looking away takes the line off; at a kiln's front its cooking place comes first.
- **One word to add in edits187:** the menu's own list of open panels (`parts/aim.js`, `for(const id of ['guide','wheel',…,'place','shop'])`) should have `'site'` too; without it the menu button does not shut an open site panel.
- `workSpot` in the base is changed for the fourth and later worker of every site, also in towns the game runs: watch `works` and `garrison` in the joined run.

## Rulings

The eleven about the rules stand in docs/tycoon.md, section 5. The rest:

- Ruling: the branch is called `claude/realmstead-tycoon`; none was given. If wrong: rename it.
- Ruling: my own cards were thrown away for `tcard`/`tcDraw` once edits181 was there; hours and a site's line on the Work page are cells of my own in the same looks, because a clock face and a price on its own button do not fit `tcard`. If wrong: two
  small functions in tycoon2.js (`tyHourCard`, the row in `tyWork`).
- Ruling: a site offers one action. It is on E unless something else has E, else on L, a key that was free; with edits187 only E is seen. If wrong: one word in `tyActs`.
- Ruling: the game lets buildings overlap a little when placed tightly; I left that as it is and only keep my yards out of them. If wrong: a footprint rule for all buildings, not mine to change.

## Checks

On the merged build (the lead's branch up to 6f07501, plus edits185):

- `play/tycoon`: 18 of 18 on the final build, and 18 of 18 with edits184, 185 and 187 joined in that order (184, 187, 185 builds too; its tests were not run). `online/tycoon`: 5 of 5 on the final build; not run with 184 and 187 joined.
- **One online failure I could not explain:** "trouble at the guest's site is told to it" ran out of time once in eleven runs, the first one on the merged build. The other ten passed (measured in six of them, the guest had it after 0.3 to 1.9 seconds). The test now holds the trouble in place on the host while it waits, which
  takes out one possible race (the host easing it first); a lost message would still fail it.
- Three tests failed on the way and were real: things standing inside the mine's little house, two shifts sharing the same spots, everyone standing about at the same moment. Fixed.
- Shader and page errors after a start: none. Balance: four rulers, two game hours each, table in docs/tycoon.md.
- Panels looked at on a desktop and on a phone (390 wide): nothing runs over. Pictures of the feast by day and night, the mine, the square looked at.

Before that merge, on the old base (not run again since, as asked): solo 4/4, content 19/19, shops 12/12, woodcut 4/4, climb 7/7, timespeed 2/2, built 13/13, newcomers 3/3, trade 2/2, lumbersite 1/1, bakery 6/6, nowait 17/17, ladder 2/2, teach 15/15,
prewarm 1/1, meter 4/4, garrison 6/6, war 14/14, conquest 12/12, sawbench 4/4; **works 15 of 16**: things cut through each other at the barracks' bench, on the old base without my file as well.

**Not run:** every other test file on the merged build (the lead runs them on the joined one); online `content` and `shops`; the look at quality level 3; frame times on the merged build.

## Still weak

- From about minute 90 a well-run realm has more wood and stone than it can spend and is short of coins: the market sells too little of it. More stalls or dearer things made of wood and stone would help.
- Realms the game runs neither invest nor grow restless.
- A feast's tables are there and gone from one moment to the next; people walk there, but nobody sets them up.
- People in trouble need twenty to fifty seconds to walk to the square; until then the site only looks half empty.

Pictures: tycoon_before_mine.jpg, tycoon_after_mine.jpg (the same spot), tycoon_after_feast.jpg, tycoon_after_square.jpg, tycoon_after_site.jpg, tycoon_after_work.jpg.
