# Drawing a house: the building mode

The owner, 31 December: "I also want you to study the Sims and how the Sims game works with its building. Players should be able to construct buildings using a blueprint and
work piece by piece to create a structure that's fully walkable with lighting, furniture, and anything else that they can afford to build in it. ... I want players to have a ton
of freedom when it comes to building their own houses and how it integrates into the city". And: "The buildings that a player can build should be the same aesthetically as the
buildings that the player can walk into, like any of the taverns or the banks. ... design based off of these pictures."

## 1. In short

You unroll a plan over the land before you ("Your own", a card on the wheel's Town page) and draw rooms by dragging; walls, posts, roof, gables and steps make themselves, in the towns'
own style. You step inside at eye height before one coin is spent. Build: the house becomes a marked plot where you drew it; you stamp the ground flat (edits232, the rammer), and your builders
raise it while you hammer along (edits224). Later: what you can pay for first, room by room; the rest stays pegged out in string on the ground until you can pay for it. Then you furnish it, and
people use it by what stands in it: a bed makes a bedroom, a counter and a shelf a shop.

One maker makes every house: a drawn plan comes out of the same walls, timbers, windows, doors, stairs, rafters and signs as the towns' houses. The test of it: the towns' cottage,
shop, tavern and bank written down as plans, built, and set beside the originals.

## 2. The pieces of the work

| Part | What | File | Needs |
|---|---|---|---|
| A | the plan: data, rules, rooms, walls, roof, cost, work | `parts/plan.js`, no THREE, no page; `tests/unit/plan.test.mjs` runs it in node | - |
| B | the maker: a plan's work list becomes parts, colliders, floors, stairs, doors, windows, lamps | `parts/planmake.js` | A |
| C | the view: the mouse and the keys on a plan (`parts/planhand.js`, no page; `tests/unit/planhand.test.mjs`), the eye above the plot, what stands on the table, the bars (`parts/planview.js`; `tests/play/planview.test.mjs`) | both, joined by `edits250.py` | A |
| D | furniture and what a room is for | `parts/planuse.js` | A, B, the props (edits235) |
| E | the world: paid and raised room by room, saved, sent to friends | `parts/planworld.js` | A, B, raise.js |

The order of going live: B with four ready plans (cottage, longhouse, shop-house, tavern: `plnBook()`) as buildings one can choose, and C; then D; E grows with each. Nothing is joined that
cannot be walked through. Done: A, C's two halves. At work: B.

## 3. The plan (part A)

Half-metre cells. A storey is a map from cells to rooms, written as rectangles that do not overlap, in the order of the rooms. Walls are not
written down: they stand wherever two different rooms meet, or a room and the outside. What differs from that, and what is set into walls, is listed.

```
plan    = { v:1, n:name, k:dice, m:make, s:[storey, ...], r:roof, f:[thing, ...] }
make    = 'frame' | 'board' | 'rubble' | 'brick' | 'stone' | 'iron'       of a storey or a room, else of the plan
roof    = { p:pitch (rise a metre), c:'thatch'|'shingle'|'tile'|'slate', g:'gable'|'half'|'hip' }
storey  = { r:[[id,x,z,w,d], ...],          rooms, in cells, from the plot's north-west corner
            e:[[dir,x,z,len,kind], ...],     an edge of its own kind: 'o' open, 'h' half wall, 'l' railing, 'w' a wall inside a room
            o:[[dir,x2,z2,kind,flip], ...],  a door, window, arch or hatch: its middle in quarter metres on the wall's line
            t:[[kind,x,z,turn], ...],        a stair: its foot's corner in cells, turned by quarters
            m:{id:make} }
thing   = [storey, kind, x2, z2, turn]       quarter metres; turn in 15 degrees
```
`dir` 0: the wall runs along x; 1: along z. Ids of rooms are small numbers, each used once in the whole plan, that stay with a room as it grows (what is paid and raised hangs on them). A stair's turn: 0 climbs
toward -z, 1 +x, 2 +z, 3 -x. A thing looks along (sin, cos) of its turn: with its back to the north wall 0, the west 6, the south 12, the east 18.

Everything else is worked out by `plnWork(plan)` and never stored:

```
work = { ok, err:[[word, storey, x, z], ...],
  rooms:[{ id, s, cells, area, x0,z0,x1,z1, mx,mz (a place to stand, its name's place), out (has a door to the outside), reach, use, light }],
  walls:[{ s, dir, x0,z0,x1,z1, a, b (rooms on its two sides, 0 outside), out, kind, make, th, y0, top:[[u,y], ...], open:[{ u0,u1,y0,y1,kind,flip }] }],
  posts:[{ s, x,z, kind:'corner'|'tee'|'cross'|'end'|'span', y0,y1 }],
  floors:[{ s, id, rects, holes, y }], stairs:[{ s, kind, x,z,turn, foot, head, hole }],
  roofs:[{ kind, ridge:[[x,z],[x,z]], faces:[{ poly:[[x,z], ...], n, h:(x,z)=>y }] , eaves, pitch }], gables are walls whose top follows the roof,
  chimneys:[{ x,z, y0,y1 }], size:{ w,d,h }, cost:{ byRoom, all }, work (seconds of one builder) }
```

Sizes: 3.0 m from floor to floor; outer walls 0.20 (frame, board), 0.50 (rubble, stone, iron), 0.25 (brick); inner walls 0.12; a door 0.95 x 2.1 (`d`), a gate 1.4 x 2.5 (`g`), an arch 1.6 x 2.4 (`a`), a window
0.9 x 1.2 with its sill at 1.0 (`w`), a tall one 1.2 x 1.6 (`W`), a slit 0.25 x 0.9 (`n`), a shop opening 2.0 x 1.3 with its sill at 0.9 (`s`): `PLN.OPEN`. Openings keep 0.3 m from corners, ends and one another. A straight stair is
2 cells wide and 7 long with 14 rises and leaves 5 of them open above; a ladder takes 2 x 2 cells.

Rules (`plnCan(plan, act)` says yes, or one word and where): a room is at least 2 x 2 m and at most 14 m a side; an upper room stands over rooms below, or juts out by one cell at most;
spans over 6 m get a post of their own (they are given, never asked for); two storeys, three from a City Centre; the whole plan within 24 x 24 m; stone never stands on timber. Before it can be raised it needs
a door to the outside, and every room a way to that door. The words: Small, Big, Too far, In the air, Too heavy, High, Too many, Taken, Blocked, No wall, No room, No door, and the land's own (`setBad`).

**The roof makes itself.** Of the cells of a storey that no upper room covers, all the largest rectangles are wings; each carries a pitched roof with its slopes along its longer side (over 9 m wide two pairs of
them), and at every place the highest of all counts: valleys and cross gables come out by themselves. An end against the open air is a gable, unless a wider wing's eaves pass along that wall. A strip against a
higher wall leans on it (at most 2.5 m deep, 0.9 m high) or runs into it with its ridge; what would fall toward a higher wall is cut beside it. Every wall rises to the underside of what is over it, so a gable
is a wall like any other. Eaves stand out 0.45 m, gables 0.35 m.

**Acts.** A plan is changed only by acts, small lists that can be undone, sent and checked: `['room',s,x,z,w,d(,id)]` (an id: added to that room), `['lay',s,[[x,z,w,d], ...],id]` (several at once; id 0 a new room,
-1 takes away), `['cut',s,x,z,w,d]`, `['push',s,dir,x,z,len,by]` (a stretch of wall moved), `['move',s,id,dx,dz]`, `['edge',s,dir,x,z,len,kind]`,
`['open',s,dir,x2,z2,kind,flip]`, `['shut',s,i]`, `['stair',s,kind,x,z,turn]`, `['down',s,i]`, `['make',s,id,make]` (id 0: the whole plan), `['roof',key,value]`, `['put',s,kind,x2,z2,turn]`, `['take',i]`. `plnDo(plan, act)` gives the new plan and never changes the old one.

**Strangers' plans.** `plnClean(anything)` gives a plan with known kinds and clamped numbers, at most 40 rooms, 200 openings, 400 things, or null.

## 4. The maker (part B)

**A plan is a kind of building** like a bakery or a mint (`plmKind(plan)`, its id made of the plan's own content): setting down, the preview, the plot to be stamped, builders, the repair hammer, war and taking down
all work by kind and need nothing new; a world saves the plans its kinds need, and a friend is told of a plan before the first building of it.

`plmMake(plan, style, dice)` gives parts for `mergeIdx`, colliders, ramps, floors, doors, windows, lamps, in the frame of the plot; a style is what the towns' houses carry (wall, beam, roof,
shutter colours, timber pattern). It uses the towns' own pieces: wall skins with their plaster, studs 0.6 to 0.9 m apart and braces by the house's own dice, sills and plinths, `doorShape`,
window frames and leads, `roofOf`'s coverings with their undersides, rafters and tie beams, stairs as in `parts/tavern.js`. Two storeys and five rooms: at most 30,000 triangles near, under 3,000 far.
It hands the rest of the game a record as `K.house` does, so that doors open, windows glow, people walk in, the roof folds away for the eye inside, thieves and fire know it.

## 5. The view (part C)

The card "Your own". The eye rises in half a second to 14 m, looking down at 50 degrees; the world goes on, and you stand where you stood. The plan lies as a table of 24 x 24 m over the highest ground before you (so
nothing pokes through), the trees of the place step aside meanwhile. What one drags stands there at once as it would be, its walls cut at the breast. The drawing is kept with the world (`pth().pl`). Tab: down to eye height, walk through the pale house, Tab back. Seven tools on the keys 1 to 7: room, wall, door and window, stair, roof, things, look. Pictures only; words only for a room's use, the sums ("62 / 40",
red where it is short, at most four lines) and Build.

| Key or hand | Does |
|---|---|
| press, drag, let go | uses the tool; right button or Esc lets go undone |
| room | on free ground a new room; from inside a room it grows; on a wall: pushes it; Alt moves the whole room |
| Shift | the whole room, wall or run |
| X held | takes away what is under the pointer |
| C | takes its look and tool into the hand |
| wheel, two fingers | nearer, farther; with a thing in hand: turns it by 15 degrees |
| right button, or a drag beside the plot | swings the view; WASD moves it, Q and E turn it by 45 degrees |
| R, F | a storey up, down |
| Tab | step inside, back up |
| T, G | walls cut or whole with their roof; a grid of metres or of half metres |
| Z, Shift+Z | undo, redo |
| Enter | Build; Esc leaves |

## 6. Things, and what a room is for (part D)

Shelves by use: sleep, eat and cook, sit, store, light, work, sell, wall and floor, yard. A thing turns its back to the nearest wall; small things stand on any top. The use follows from what stands in the room:
bed: bedroom; hearth or oven and a table: kitchen; table and two seats: hall; counter and shelf and a door to the street: shop; counter, cask, two tables with seats: tavern; a trade's bench: workshop;
two chests or racks: store; desk and shelf of books: study; altar and two benches: chapel; an iron-bound room with a chest: strongroom. No list, no score: the room's name changes, and people come.

## 7. Paying, raising, friends (part E)

Each room (with its share of walls, floor and roof), inner wall, opening and thing is planned (free, string and chalk on the ground), paid (goods in the yard, builders at work) or raised. Shell and furniture are two sums. Planned
things cost nothing to give up, paid ones all comes back, raised ones half; furniture is never lost.

| Part | Goods | Coins |
|---|---|---|
| footing, a metre of outer wall | 0.6 stone | |
| frame wall, a metre a storey | 0.75 wood | 0.5 |
| inner wall, a metre | 0.4 wood | |
| upper floor, a square metre | 0.3 wood | |
| roof, a square metre | 0.25 wood | |
| door, window | 1 wood each | 3, 4 |
| stair | 6 wood | 5 |
| chimney and hearth | 12 stone | 10 |

Work: 4.5 s of one builder for a square metre of floor. Only the plan is saved (300 bytes for a cottage, 1.5 kB for a tavern) and what is paid and raised. In a shared world the host keeps every plan; a friend sends acts, and the host checks each by the same `plnCan`.

## 8. How it is known to be good

- Undo ten times, redo ten times: the same plan, letter for letter.
- A thousand plans drawn at random: no crash, no open roof, no window over a post, every room reachable or marked, nothing through a wall.
- Each raised at every tenth of its work: nothing hangs in the air, and one can walk in and out.
- Saved, loaded, sent to a friend: the same house.
- The towns' four houses, from plans, beside the originals.
- Opening the plan and each dragged change under 4 ms on a slow machine, the building itself in slices under 1.5 ms a frame.
- Two rooms with a roof, a door, a window and a bed in under three minutes, without a word of help.

## 9. Later

Dressed and iron-bound stone, changing what raised walls are made of; quarter-turn stairs, dormers, balconies, cellars, footings that step down a slope; measuring any house in the world as a plan; plans given to friends; the same drag for
roads, town walls, squares and gardens; the look of a quarter; commissions (a townsman says what house they want, and you draw it).
