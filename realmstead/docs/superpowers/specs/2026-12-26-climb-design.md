# The climb from nothing

The owner, 26 December: "Players should be playing a tycoon that genuinely feels like there is a lot of social mobility and upward
mobility for the player to navigate, and to make it always feel even if you're smart enough, even if you're starting at the bottom with
nothing. You'll be able to figure it out." Today a level, a realm's rank and a path of goals exist, but nobody in the world treats you any
differently for them, and coin buys only goods.

## What the player gets
1. **A place in the world.** Seven steps: Stranger, Hand, Freeholder, Burgher, Notable, Noble, Sovereign. One measure, added up from what
   you have done and hold, so there is no one right way: work, trade, land, service, war, renown. Each way is capped, so any one carries
   you far (trade or land alone to Noble) and the crown needs two.
2. **People who show it.** Nobody greets a Stranger, and a guard says "Move along." A Burgher gets a nod and a good day, a Notable a stop and
   a dip of the head, a Noble a bow, a Sovereign a deep one, one person after another as you walk down a street.
3. **Shops of your own.** From a market stall for the pay of one job to a tavern. Your colours fly at the door, coin gathers in the till for
   you to take, and it does better stocked with what it sells, from your own farms and mines. Each has three sizes, each seen from the
   street: a pennant, an awning in your colours, a gilded sign and lamps. The third brings its takings to you each dawn.
4. **Doors that open.** Each step lets you hold more shops (1, 2, 3, 5, 8, 12, 20), buy and sell nearer the true price, and borrow more.

## The measure (points)
| way | what counts | cap |
|---|---|---|
| work | 1.5 a paid job | 30 |
| trade | a stall 2, a shop 4, times its size (1, 2, 3); a tavern or goldsmith's 6 | 60 |
| land | if you rule: your greatest fire by tier 1, 3, 6, 14, 24, 34, then 2 a stage; 3 for each other fire (at most 20) | 60 |
| service | Soldier 4, Knight 14, Lord 28, Heir 45 (none while you rule) | 45 |
| war | 8 for each fire you win from a realm | 40 |
| renown | your level less one | 20 |

Steps at 0, 3, 8, 18, 34, 58, 100. It is worked out from the save each time, never stored, so old worlds have it at once; the highest step
you have been shown is stored, so a step up is told once and losing a shop is not told as a fall.

## Shops
- Worth by trade (stall 25, village shops 40 to 80, goldsmith's 160, tavern 220) times the town's kind (village 1, town 1.25, city 1.6,
  great city 1.9, empire's 2.2). Takings a day: `3.2 * worth^0.6` (a stall pays itself back in about 12 minutes, a tavern in 30), sizes
  times 1, 1.8, 3. The next size costs 1.5 and 3 times the worth. Sold back at 70%.
- The till holds a day's takings (a day and a half at size 2); past that it stops, so coming by is worth it. Size 3 pays into your purse at dawn.
- Stock: a shop sells the goods it is given at twice their worth, at most as fast as its own takings, so a stocked shop earns double.
- Closed while you are at war with the realm that holds the town. Library and school are not for sale.
- At the counter: E takes the till, G stocks it, L opens its ledger (buy, enlarge, sell, its usual trades). L anywhere opens your own.
- Townspeople come to the counter of a shop of yours near you, and coin rises from it as they pay.

## Online
Who owns which shop is the world's (the host keeps it, saves it and tells the others): `shops`, a map from the shop's place to its owner and
size. Money, stock and till are the owner's own, saved with them. Asking: `{op:'shop',k,lv}` (0 gives it up); the host refuses a shop
another holds, and the asker, seeing another's name on it, gets their coin back. A friend's shop flies their colours and says whose it is.

## Not in this
Hiring named keepers, rents from houses, prices that follow shortages in your shops: later, if this is played.

## Cost to the frame
People's bows only among the at most twelve lent figures near you, one or two at a time; shops of yours within 90 m only have their few parts
drawn, one mesh each; the ledger is worked out once a second.
