# Realmstead Online Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Realmstead on its own website, where anyone with an invite link joins a shared world with no account,
every player commands armies, absent realms defend themselves, and war and duels work end to end.

**Architecture:** One Cloudflare Worker serves `public/` as static assets and upgrades `/ws?w=<code>` to a
WebSocket held by one Durable Object per world (relay + presence + save store). In the page, a stand-in
(`parts/online.js`) provides the same `room`/`db`/`user` members the game already calls on `window.claude`, so
the shared-world code stays largely as is. Game changes go in as a new replacement file `parts/edits4.py`.

**Tech Stack:** Cloudflare Workers + Durable Objects (SQLite, hibernation API), wrangler 4.x, Node 22 (built-in
`WebSocket`, `node:test`), Playwright + headless Chromium (SwiftShader), the existing `build.py`.

**Spec:** `realmstead/docs/superpowers/specs/2026-12-17-realmstead-online-design.md`

## Global Constraints

- `GEN` stays 23; nothing in this plan changes how land is generated.
- Single-player saves keep loading; `serialize()` only gains optional fields (factions get `tp`).
- New words on screen: a name box, an invite control, a new-world control. Nothing else; notes in the existing style.
- No reward for killing civilians.
- Cloudflare free plan only. Frames ≤ 2 MiB. Presence and relayed messages are never written to storage.
- All game edits go through `python3 build.py` (new `parts/online.js`, new `parts/edits4.py`, `build.py` runs it after `edits3.py`). `public/index.html` is build output.
- Tested for 4 players in one world (real pages + protocol-only fake clients).
- Headless Chromium args: `--use-angle=swiftshader --use-gl=angle --enable-unsafe-swiftshader --ignore-gpu-blocklist --mute-audio`; inject `tests/init.js` for `__pump(n,dt)`.

## Review Focus

1. A player's connection drops mid-game (wifi blip, laptop sleep) → reconnects to the same world as the same player; no duplicate character; host role recovers. (Tasks 2, 3)
2. The host's tab is closed abruptly mid-war (no save on the way out) → another player becomes host within ~5 s; war, armies and buildings continue. (Task 6)
3. Two friends press Play with friends on a brand-new invite link at the same moment → both end up in one world with one seed. (Task 3)
4. The same person opens the world in two tabs → both work, one host, nothing doubled. (Task 3)
5. A name that's empty, 200 characters, or contains markup → cleaned (`cleanName`), shown as text only. (Task 3)

---

### Task 1: World server (Worker + Durable Object)

**Files:**
- Create: `realmstead/server/package.json` (devDependency `wrangler@^4`; script `test`: `node --test test/`)
- Create: `realmstead/server/wrangler.jsonc` (name `realmstead`, main `src/index.js`, assets `{directory:"../public", binding:"ASSETS"}`, durable object binding `WORLDS` → class `World`, migration `{tag:"v1", new_sqlite_classes:["World"]}`)
- Create: `realmstead/server/src/index.js` (Worker), `realmstead/server/src/world.js` (Durable Object `World`)
- Create: `realmstead/server/test/helpers.mjs`, `realmstead/server/test/world.test.mjs`

**Interfaces (the protocol; every frame is JSON text):**
- Client → server: `{t:'hello',v:1,uid,name}` (first frame) · `{t:'emit',topic,data}` · `{t:'pres',p}` (full presence object, `null` clears) · `{t:'get',id,path}` · `{t:'set',id,path,data}` · `{t:'names',id,uids}`
- Server → client: `{t:'welcome',peer,peers:[{peer,by,name,p}]}` · `{t:'join',peer,by,name,p}` · `{t:'leave',peer}` · `{t:'pres',peer,p}` · `{t:'ev',topic,data,peer,by}` · `{t:'res',id,ok:true,exists,data}` / `{t:'res',id,ok:true}` / `{t:'res',id,ok:true,names}` / `{t:'res',id,ok:false,code}` · `{t:'bye',code}` then close.
- World code: `/^[a-z0-9]{4,16}$/`, else HTTP 400. Doc paths: `/^world\/(meta|p\d{1,3})$/`, else `code:'path'`. Topics: `h q w p chat`. Topic `p` with `data.to` goes only to connections whose uid equals `data.to`; other topics go to everyone but the sender. `peer` and `by` are always stamped by the server. Frames over 2 MiB → `bye` `too-big`. Presence over 1500 bytes is refused (`res` not needed; ignore). Names cleaned server-side: strip control chars and `<>`, trim, ≤ 28 chars, empty → `A traveller`.
- Storage keys: `doc:<path>`, `name:<uid>`. Connection state lives in `ws.serializeAttachment({peer,uid,name,p})`.

- [ ] **Step 1: Write the failing tests** in `world.test.mjs` (helpers spawn `npx wrangler dev --port 8790 --ip 127.0.0.1`, wait for "Ready", give `client(world,uid,name)` returning `{ws, next(pred), send(o)}`):
  - `welcome lists earlier peers`: A joins, B joins → B's welcome has A's `{peer,by:'uA',name:'Ann'}`; A gets `join` for B.
  - `emit relays with server-stamped by`: A sends `{t:'emit',topic:'w',data:{x:1,by:'spoof'}}` → B gets `{t:'ev',topic:'w',data:{x:1,by:'spoof'},by:'uA'}`; A gets nothing.
  - `p goes only to its target`: three clients; A emits `p` with `data.to:'uB'` → B receives, C receives nothing within 500 ms.
  - `presence relays and is in late welcome`: A sends `pres {x:5}` → B gets `pres`; C joins later → C's welcome shows A's `p.x===5`.
  - `docs persist across reconnects`: A `set world/meta {seed:7}` → ok; all close; D connects, `get world/meta` → `exists:true, data.seed===7`; `get world/p9` → `exists:false`.
  - `bad path refused`: `set data/x` → `{ok:false,code:'path'}`.
  - `names remembered after leaving`: A (name `<b>Ann</b>`) leaves; B asks `names ['uA']` → `{uA:'bAnn/b'}`-style cleaned (no `<` or `>`).
  - `leave on close`: A closes → B gets `{t:'leave',peer:A.peer}`.
  - `bad world code`: `GET /ws?w=AB` → 400.
  - `assets served`: `GET /` → 200, body contains `Realmstead`.
- [ ] **Step 2: Run** `cd realmstead/server && npm install && npm test` → all FAIL (no server code).
- [ ] **Step 3: Implement** `src/index.js` (`fetch`: `/ws` → validate code + `Upgrade: websocket` → `env.WORLDS.get(env.WORLDS.idFromName(code)).fetch(req)`; else `env.ASSETS.fetch(req)`) and `src/world.js` (`class World extends DurableObject` with `fetch` → `new WebSocketPair()`, `this.ctx.acceptWebSocket(server)`; `webSocketMessage`, `webSocketClose`, `webSocketError`; broadcast via `this.ctx.getWebSockets()`). Peer ids: 8 random base-36 chars. Use `this.ctx.storage.get/put`.
- [ ] **Step 4: Run** `npm test` → all PASS.
- [ ] **Step 5: Commit** `git add realmstead/server && git commit -m "Add Realmstead world server (Worker + Durable Object)"` (with `node_modules` in a `.gitignore`).

### Task 2: The online stand-in (`parts/online.js`) and build wiring

**Files:**
- Create: `realmstead/parts/online.js` (plain JS; works in the page and in Node: no DOM at load; `localStorage` and `location` only inside functions that need them)
- Create: `realmstead/parts/edits4.py` (this task: only injects `online.js` as a `<script>` right before the game's main `<script>`)
- Modify: `realmstead/build.py` (exec `edits4.py` after `edits3.py`)
- Create: `realmstead/server/test/online.test.mjs` (loads `parts/online.js` into Node with `vm`, runs against the dev server)

**Interfaces:**
- Produces `window.ONLINE` (and `module.exports` in Node):
  - `ONLINE.connect({url, uid, name}) → Promise<{room, db, user}>`; resolves after `welcome`; rejects `{code:'unreachable'}` after 8 s.
  - `ONLINE.wsUrl(code) → string` (same origin, `wss:` on https, `/ws?w=<code>`).
  - `ONLINE.newCode() → string` (6 chars from `abcdefghjkmnpqrstuvwxyz23456789`).
  - `ONLINE.me() → {uid, name}` from localStorage `realmstead.me` (`uid` = `'u_'` + 16 random base-36 chars, made once); `ONLINE.setName(s) → string` (cleaned, saved).
  - `room`: `emit(topic,data)→Promise`, `on(topic,fn,err)` with `fn({data,peer,by,sameTab})`, `presence(patch)→Promise` (merge into own presence; a `null` value deletes the key; sends the whole object), `peers()→[{peer,by,kind:'viewer',presence,sameTab,isMe}]` (self included with `sameTab:true`; `isMe` = same uid, other tab), `onPeers(fn,err)` (coalesced: at most once per 100 ms), `connected()→bool`, `onConnection(fn,err)`.
    Own emits are delivered back locally with `sameTab:true` (no round trip). Reconnect on close with backoff 0.5 s → 5 s; on reconnect resend `hello` and the current presence; `onConnection` fires on each change.
  - `db`: `doc(path).get()→Promise<{exists, data()}>`, `doc(path).set(obj)→Promise` (rejects `{code}` on `ok:false`).
  - `user`: `id()→Promise<uid>`, `profiles(ids)→Promise<{[id]:{name}}>` (cached; refreshed from `names`).

- [ ] **Step 1: Write the failing tests** in `online.test.mjs`:
  - `own emit echoes with sameTab`: one client `on('chat')`; `emit('chat',{text:'hi'})` → handler gets `{sameTab:true,data:{text:'hi'}}`.
  - `peers includes self and others`: two clients; after `onPeers`, each `peers()` has 2 entries, exactly one `sameTab:true`, other `by` equals the other uid.
  - `presence patch merges and clears`: `presence({x:1,y:2})`, `presence({y:null})` → other side sees `{x:1}`.
  - `db round trip`: `doc('world/meta').set({v:5})` then `get()` → `exists:true`, `data().v===5`.
  - `profiles`: `profiles(['uB'])` → `{uB:{name:'Bea'}}`.
  - `reconnects after drop` (Review Focus 1): force-close the underlying socket; within 6 s `connected()` is true again, the other client's `peers()` still shows exactly one entry for this uid, and presence is restored.
  - `same uid two tabs` (Review Focus 4): two clients with one uid → each sees the other with `isMe:true`.
- [ ] **Step 2: Run** `npm test` in `realmstead/server` → new tests FAIL.
- [ ] **Step 3: Implement `parts/online.js`** to the interface above; wire `edits4.py` (`r('<script>\n', '<script>'+rd('online.js')+'</script>\n<script>\n', 1)` against the main game script's opening, chosen so the count is exactly 1) and `build.py`.
- [ ] **Step 4: Run** `npm test` → PASS; `python3 build.py` succeeds; the game still boots single player (load page, `New world`, no console errors).
- [ ] **Step 5: Commit.**

### Task 3: Joining by link on the new site (test harness + flow)

**Files:**
- Create: `realmstead/tests/online/harness.mjs`, `realmstead/tests/online/join.test.mjs`
- Modify: `realmstead/parts/edits4.py`

**Interfaces:**
- Harness: `startServer() → {url, stop()}` (wrangler dev on 8790, serving the built `public/`), `openPlayer(browser, url, {name, uid}) → page` (viewport 400×300, `tests/init.js` injected, waits for `realmstead` ready), `pump(page, n)`, `until(page, jsExpr, {timeout, pumpEach})`, `fakeClient(url, code, uid, name)` (protocol-only client from Task 1 helpers).
- Game: `joinShared()` uses `ONLINE.connect({url:ONLINE.wsUrl(MP.world), uid, name})` instead of `window.claude.use`. `MP.world` = the world code. Personal slot key `'shared:'+MP.world`. `saveWorld` part size `PART=1000000`. localStorage `realmstead.lastWorld` = last code played.
- Flow: Play with friends → if no saved name, show `#mp-name` (single input, `maxlength=28`) and focus it; Enter or a second press continues → code = `?w=` value, else `lastWorld`, else `ONLINE.newCode()`; address set to `?w=<code>` (`history.replaceState`) → join. A small `+` control (`#mp-new`, `title="New world"`) beside Play with friends starts a fresh code. In the players panel (`#mp-list`) header, a small `🔗` control copies `origin+pathname+'?w='+code` and shows `floatText('Link copied')`.
- Joining a fresh world that someone else is founding (Review Focus 3): instead of failing with "The host has not saved the world yet", retry `loadWorld()` every 2 s for up to 30 s.
- Guide text "Share this page from claude.ai…" (the `mp` guide entry, `public/index.html` ~line 12954) is rewritten for the link flow in the game's voice.

- [ ] **Step 1: Write the failing tests** in `join.test.mjs` (each starts its own world code):
  - `two players meet`: A presses Play with friends (name `Ann`) → founds; B opens A's invite link (`?w=<code>`), name `Bea` → within 90 s each page has one avatar whose `uid` is the other's; `MP.names` resolves `Ann`/`Bea`.
  - `chat both ways`: A sends a chat line → B's `MP.chat` has it with A's uid; and back.
  - `invite control copies the link`: clicking `🔗` puts `…?w=<code>` on the clipboard (grant clipboard permissions).
  - `simultaneous founding` (Review Focus 3): A and B open the same new `?w=` link and press Play within 200 ms → both end in one world: equal `SEED`, exactly one `net.isHost`.
  - `same player two tabs` (Review Focus 4): one uid in two pages → one host among them; neither shows the other as a separate realm ruler.
  - `name cleaning` (Review Focus 5): names `''`, 200×`a`, `<img src=x onerror=alert(1)>` → stored/shown cleaned, no `<img` element under `#mp-list` or `#tags`.
  - `rejoin after drop` (Review Focus 1): close B's socket from the page → B is back in `MP.avatars` on A's page within 15 s, still one avatar.
  - `returning player lands in last world`: B reloads without `?w=` and presses Play → joins the same code (`lastWorld`).
- [ ] **Step 2: Run** `node --test realmstead/tests/online/join.test.mjs` → FAIL.
- [ ] **Step 3: Implement** the replacements in `edits4.py` and rebuild.
- [ ] **Step 4: Run** the tests → PASS; also the single-player bots (`spawn,save`) still pass.
- [ ] **Step 5: Commit.**

### Task 4: Every player commands troops

**Files:**
- Modify: `realmstead/parts/edits4.py`
- Create: `realmstead/tests/online/troops.test.mjs`

**Interfaces:**
- `troopsOf(fid) → {army, archers}` (live object). Single player (`!net.active`): returns `colony` (save format unchanged). Shared world: `facById[fid].tp`, created as `{army:0,archers:0}`; `tp` is included in `serialize()` factions, restored by `loadGame`, and sent in `facSync` (guests read their counts from it).
- Every read/write of `colony.army` / `colony.archers` (≈14 places: troop death, army home, follow, recruit, guard station, march, death penalty, HUD line, court levy, civil war, goal "Raise troops") goes through `troopsOf(<the realm concerned>)`. Armour/tech multipliers stay on `colony` (personal).
- Host requests (in `hostReq`, all require `mine`): `recruit {n,arch}` (n ≤ 60) · `guard {id,n}` (tower of `fac`, `n ≤ army`) · `march {from,to,n}` (`atWar(fac, target.fac)`, `6 ≤ n ≤ army`, calls `raiseArmy`) · `order {o,sq,at}` · `fell {}` (30 % of the pool scatters, as `die()` does locally). Guests send these instead of acting locally; the host's own actions call the same functions.
- Following troops per lord: `followTickFor(lord)` with `lord = {uid, fac, x, z, face, alive}` plus that uid's order state kept host-side in `MP.lords: Map<uid,{order,holdAt,ord}>`; the host runs it for itself and for each avatar whose realm it rules. Troops carry `m.lord=uid`; the troop AI picks its leader by `m.lord` (player for `MY_ID`, else `avByUid`). `encMob` carries `lord` for troops; guests mark mirrored troops with `m.lord===MY_ID` as `myTroop` so the squad chip, battle map and HUD work.
- The Kingdoms page "March N troops" buttons work in shared worlds; the "Station 5 troops" action works for guests.

- [ ] **Step 1: Write the failing tests** in `troops.test.mjs` (A hosts, B is a guest, each rules a founded realm):
  - `guest recruits into the realm's pool`: B recruits 10 at a barracks (call `recruit(10,false,{})`) → on A, `troopsOf(B_realm).army===10`; on B the HUD count shows 10.
  - `guest's troops follow the guest`: pump → on A, ≥8 units with `lord===B.uid` within 12 m of B's avatar; on B, the same units show `myTroop`.
  - `guest orders reach their troops`: B issues `hold` → on A, B's troops have `order==='hold'`.
  - `guest stations guards`: B uses the station action on its own fire → that tower's `guard` +5, pool −5 (on A).
  - `guest marches on an enemy`: A and B at war; B marches 8 on A's tower → an army of `fac===B_realm` exists on A; pool −8; when it comes home, pool regains survivors.
  - `troops die off the pool`: kill one of B's troops on A → pool −1.
  - `single player unchanged`: single-player page: recruit → `colony.army` +n; `serialize()` has no `tp` on the player's realm.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS, plus Task 3 tests and bots `spawn,save`. **Step 5: Commit.**

### Task 5: Realms defend themselves while their ruler is away

**Files:**
- Modify: `realmstead/parts/edits4.py`
- Create: `realmstead/tests/online/away.test.mjs`

**Interfaces:**
- `rulerHere(F) → bool`: `F.ruler===MY_ID` (and in world) or `MP.online.has(F.ruler)`.
- `postReserves(F)`: host-only, idempotent; for a founded realm whose ruler isn't here, moves `troopsOf(F.id).army` into the guard of `capitalOf(F.id) || facTowers(F.id)[0]` and adds the same number to that tower's `reserve` (archers stay counted, clamped to army on return). Called every second on the host for all founded realms, so armies coming home while their ruler is away are posted too.
- `recallReserves(F)`: when the ruler is back: `back = min(t.reserve, t.guard)`; `t.guard -= back`; `troopsOf(F.id).army += back`; `t.reserve = 0`.
- `reserve` is saved on structs (optional field). Nothing new is started for an absent realm (no war, levy, march, recruit requests are possible without its ruler; AI code already skips founded realms — verify).
- Existing guard mechanics do the fighting: guards spawn as garrison units when someone comes near (`garrisonTick`), armies' sieges reduce `guard`, a fire falls only when unheld (`towerHeld`).

- [ ] **Step 1: Write the failing tests** in `away.test.mjs`:
  - `reserves posted when the ruler leaves`: B has 20 in the pool, B leaves → within 3 s on A, B's capital `guard ≥ 20`, `reserve === 20`, pool 0, `towerHeld(capital)` true.
  - `absent realm fights back`: A (at war with B) marches a small army (6) on B's capital → the army loses or is repulsed; capital still B's.
  - `absent realm can fall to a stronger force`: A marches 80 → capital guard reaches 0 and the capital changes hands (B's realm falls as today).
  - `ruler returns to their troops`: in the repulse case, B rejoins → pool = remaining guard up to 20, capital `reserve` 0.
  - `world reloaded with ruler absent`: save, everyone leaves, A rejoins alone → B's reserves are posted.
- [ ] **Step 2–5:** run → FAIL, implement, run → PASS (plus earlier online tests), commit.

### Task 6: War, duels and handover, end to end (and single player intact)

**Files:**
- Create: `realmstead/tests/online/pvp.test.mjs`
- Modify: `realmstead/parts/edits4.py` (only for defects these tests expose)

- [ ] **Step 1: Write the tests** (A hosts, B guest, both rulers; a third real or fake client where noted):
  - `war shows on both sides; peace ends it`: A declares war via the Kingdoms request → `atWar(A,B)` true on both pages within 5 s; B offers peace, A accepts → false on both.
  - `at war, hits land; at peace, they don't`: at war, A strikes B's avatar (`canStrike` true; `net.hurtRemote`) → B's `player.hp` drops; a killing blow → B `alive===false`, then rises; at peace `canStrike` false and B's hp unchanged.
  - `duel between allies`: at peace, A asks B (`duelAsk`), B accepts → strikes land; B below a quarter of its health → yields, alive, nothing taken from its pack.
  - `host closes mid-war` (Review Focus 2): with a war on and B's army marching, close A's page without `pagehide` → within 10 s B is host (`net.isHost`), the war still stands, the army still exists; a third client (fake) sees B as host.
  - `everyone leaves and returns`: both leave; A rejoins → realms, war state, buildings and pools as at the last save.
  - `four in one world`: two real pages + two fake clients sending presence at 10/s for 60 s → real pages keep `refreshPeers` working, no errors, frame pumping not stalled.
- [ ] **Step 2: Run** → note failures. **Step 3:** fix each defect in `edits4.py` (one commit per defect). **Step 4:** all online tests pass; single-player regression: `realmstead.bots.run({seed:4242,tests:['spawn','shop','roads','layout','save']})` all ok, and the save-load signature check (`tests/save-load.txt`, ported) reports `same`. **Step 5: Commit.**

### Task 7: Publish on Cloudflare

**Files:**
- Modify: `realmstead/CLAUDE.md` (new home, build/test/deploy commands, protocol pointer)
- Create: `realmstead/tests/online/live-smoke.mjs`

- [ ] **Step 1:** Ask the owner (once) for their Cloudflare account and an API token ("Edit Cloudflare Workers" template) through the secure credential form for `api.cloudflare.com`.
- [ ] **Step 2:** Ensure a `workers.dev` subdomain exists for the account (`GET/PUT /accounts/{id}/workers/subdomain`), then `cd realmstead/server && CLOUDFLARE_API_TOKEN=<dummy> npx wrangler deploy` → prints the `https://realmstead.<sub>.workers.dev` URL.
- [ ] **Step 3:** `node realmstead/tests/online/live-smoke.mjs <url>` → two headless players meet in a new world on the live site, chat once, leave.
- [ ] **Step 4:** Update `CLAUDE.md`; commit; push; give the owner the link and the free-plan note in plain words.
