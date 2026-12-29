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
3. **Prices climb** about x1.6 to x1.9 a level, in goods of the next craft up (wood, iron, planks, steel), so one site's goods build the next.
4. **Hours,** for each site or for all: short, usual, long, day and night. More hours give more, each step adding less; people go home when theirs are done.
5. **Content people work faster,** discontent ones slower; hunger halves the work, as before. Long hours lower the mood.
6. **The restless chance** is one number, per cent a day, made of parts one can read: hours, hunger, no roof, a low mood; less a chapel, a library, carts, a foreman, a fresh feast.
7. **It shows in the world:** first they work slowly, then half of them stand talking in the square, then all down tools until something is done; left so, they go away for good.
8. **Cures cost something:** a feast in the square (coins), a day of rest (a day's work), a night at the tavern (coins a head), or shorter hours.
9. **The market sells** what the stores hold too much of, once it has stalls: the goods come round as coins, for wages, feasts and the next thing.
10. **Two panels of cards:** L at a site, and Work under K for the whole realm, with the nearest next thing and how far you are from it.
