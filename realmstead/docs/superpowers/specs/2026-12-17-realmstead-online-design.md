# Realmstead online: its own site, played with friends

Date: 2026-12-17. Status: agreed in conversation, with the owner's answers to the review questions folded in;
for the owner to read before building starts.

## Intent

The owner built Realmstead (a 3D kingdom game in one HTML page) in Claude chat, where it lives as a claude.ai
artifact. They want a fully playable game they can play with their friends over the internet: everyone in one
world, able to go to war with each other or fight each other.

The game already has a shared-world mode ("Play with friends"), but it runs on claude.ai's own page features
(`window.claude.use('room'|'db'|'user')`). Every friend would need a claude.ai account, be signed in, and be
invited to the page as a contributor. The owner chose to give the game **its own website** instead: anyone they
send a link to can play, with no account.

## What the owner approved (as they'd meet it)

- They open the game's link, type a name, and press **Play with friends**. That starts a world and gives them an
  invite link to send.
- Friends open the invite link on a computer (keyboard and mouse, as now) and land in the same world. No
  accounts, no sign-in.
- The world is saved online. It keeps going while anyone is in it, and it's still there when they all come back.
- War works from start to finish: declare war, march armies, fight each other in person, take each other's
  towns. One-on-one duels work anywhere, even between allies. Dying works as now (fall, rise again).
- The rest of the game stays as it is.
- Built as the game page plus a small server that connects players and saves worlds, both on Cloudflare's free
  plan, in a Cloudflare account the owner makes (free) so the game is theirs. Tested with several pretend
  players at once before anyone is invited.

## Goals

1. A public web address (Cloudflare `workers.dev` to start) serving the game and its art.
2. "Play with friends" works there for anyone with the link: create a world, invite by link, join by link.
3. Worlds persist on the server between sessions.
4. Player-versus-player fighting works end to end in a shared world: realm-vs-realm war (declare, armies march
   and fight, towers and towns change hands, peace), fighting each other in person while at war, and duels.
4a. Every player has the same military as whoever happens to be running the world (my call, from the intent:
   war between friends has to be even). Today guests are cut off from it: troops that follow you (`followTick`)
   and stationing guards skip guests (`net.guest()`), the "March N troops" buttons are off in shared worlds
   (`!net.active`, ~line 13323), there is no request for raising an army, and a ruler's troops (`colony.army`)
   live in that ruler's own browser slot rather than in the world. The plan must give guests following troops,
   orders, guards, levies and marching armies, run by the host on their behalf like everything else.
4b. A realm defends itself while its ruler is away (the owner's decision; see "Realms while their ruler is
   away").
5. Single player is unchanged, and its saves keep loading.
5a. Built and tested for 2 to 4 players in one world at once (the owner's answer); more should work but is not
   tuned for.
6. Automated checks: the server on its own, and the game with two or more headless players at once.

## Non-goals

- Accounts, passwords, or carrying your identity to another computer or browser. Who you are is kept in the
  browser (see Identity). Losing browser data means arriving as a new traveller.
- Phones, tablets, or controllers. The game needs a keyboard and mouse, as now.
- Updating the claude.ai artifact. It stays as it is; the new site is the game's home from now on.
- Carrying saves over from claude.ai. The owner chose to start fresh on the new site (their only claude.ai save
  is an early single-player world; there is no shared world there). The new site starts with no saves.
- Anti-cheat. Players are friends; the server stops nothing a friend could do by editing their own page.
- A custom domain name. Possible later; not part of this.
- Public matchmaking or a list of all worlds. Worlds are reached only by their link.

## Anti-goals (would make this a failure even if it technically works)

- Anything that changes how land is generated for existing seeds or world versions (`GEN`), or breaks existing
  single-player saves.
- Words, hints, or instructions added to the screen beyond the minimum the flow needs. The owner's taste:
  crisp, matte, dark and gold, very few words, no hints. A name box and an invite button are the minimum.
- A bill the owner didn't expect. It must run on Cloudflare's free plan for a group of friends.
- Rewarding the killing of civilians (existing rule; nothing in PvP may change it).

## Constraints

- The game is built by `realmstead/build.py` from `parts/orig.html` plus the replacement files
  (`edits.py`, `edits2.py`, `edits3.py`). Every replacement is an exact-text match checked by count. Changes go
  in as new parts and new replacements; `public/` is the output.
- three.js r128 and the Google fonts load from CDNs; the page is ~8 MB, art files beside it (largest 3 MB).
- Cloudflare free plan (checked against Cloudflare's docs on 2026-12-17): static asset requests are free and
  unlimited (25 MiB per file, 20,000 files). Durable Objects are on the free plan with SQLite storage only:
  100,000 requests a day (opening a WebSocket is one; each *incoming* WebSocket message counts as 1/20; outgoing
  messages are free), 13,000 GB-s of duration a day (the hibernation API avoids billing idle time), 100,000 rows
  written and 5 million read a day, 1 GB per object, values up to 8 MB, incoming WebSocket messages up to 32 MiB.
  Over a daily limit, calls fail with errors (no charges); limits reset at 00:00 UTC. Today's game sends about
  10 messages a second per player, plus about 6 more from whoever runs the world, which comes to roughly 12 hours
  of four-player play a day before the request limit. Saves are the only storage writes (a few rows each, about
  once a minute); presence and relayed messages are never written to storage. If they play more than that,
  Cloudflare's $5/month plan removes the limit; the owner should be told this in plain words, not discover it.
- Deploying needs the owner's Cloudflare account and an API token, saved through the session's secure
  credential form (never pasted in chat). The container's network must allow `api.cloudflare.com`.

## How the shared world works today (what the change touches)

- **One player's browser runs the world** ("the host"): animals, armies, realms, buildings. Others mirror it and
  send requests (`q` messages) that the host carries out (`hostReq`). The host is elected from presence data
  (`electHost`): whoever already hosts, else whoever arrived first, skipping hidden tabs. If the host leaves,
  another player takes over (`becomeHost`/`becomeGuest`).
- **Messages** go through a room with topics `h` (host to all), `q` (to host), `w` (world events), `p` (to one
  player, `{to:uid}`), `chat`. Host messages are chunked to ~3.6 KB (`sendChunks`).
- **Presence**: each player's position, health, realm and flags, sent every 0.1 s when changed (`sendPresence`).
  Other players' characters are drawn from it (`refreshPeers`, `applyPresence`).
- **Saves**: the host writes the world to the claude.ai db in 150 KB parts (`world/p0…`, then `world/meta`)
  every 60 s, 5 s after a major change, and on page hide (`saveWorld`). A joiner asks the host to save, then
  reads it (`loadWorld`). Each player's own character, pack, town and skills are saved in a personal slot
  `shared` (`saveMine`), which falls back to localStorage off claude.ai.
- **PvP already in the code**: realm war and peace requests between player realms (`op:'war'`, peace offers),
  striking another player when your realms are at war or you are in a duel (`canStrike`, `hurtRemote`), player
  duels with ask/accept (`pvpDuel`, `duelAsk`, `duelAccept`).
- **Identity** comes from `user.id()`; names from `user.profiles(ids)`; your realm id is derived from your id.
- Entry point: `joinShared()` behind the `mp-join` button. Everything above lives in `parts/orig.html` and the
  edits; line numbers in `public/index.html` around 14990–15645.

## Approaches considered

1. **Stay on claude.ai and share the page.** No new code; friends need claude.ai accounts, sign-in, and a
   contributor invite. *Rejected by the owner:* anyone with the link should be able to play.
2. **Own site, players connect directly to each other (peer-to-peer), no server.** Free static hosting. But the
   world would live only in the founder's browser, so nobody can play it while they're away; and direct
   connections fail on some home networks unless a paid relay is added. *Dropped.*
3. **Own site plus a small server that passes messages and keeps saves (chosen).** Keeps the game's existing
   design (one player's browser runs the world); the server is a relay, a presence list and a save store. Free
   on Cloudflare: one Worker serves the page and art, and one Durable Object per world holds its connections and
   saves. Most of the game's networking code stays as it is.
4. **Rewrite so the server runs the world.** Months of work, no benefit for a group of friends. *Dropped.*

## Design

### Server (my call: Cloudflare Worker + Durable Objects, in `realmstead/server/`)

- One Worker. Static assets: everything in `public/`. Route `/ws?w=<code>` upgrades to a WebSocket and hands it
  to the Durable Object named by the world code. Everything else serves assets.
- One Durable Object class per world (SQLite storage, WebSocket hibernation API). It holds:
  - the connections, each with a server-assigned `peer` id, the player's `uid` and `name` (from the hello), and
    their latest presence object;
  - the world's save documents (`world/meta`, `world/p0…`), stored as-is;
  - a names table (`uid -> name`) so realm rulers keep their names when offline.
- Messages are small JSON frames. The server stamps `peer` and `by` (the connection's uid) on everything it
  relays; it never trusts a client's claim of either. It relays room events to everyone else in the world, keeps
  presence and sends presence changes to everyone, answers document get/set, and answers name lookups.
  Messages addressed to one player (topic `p`, `{to:uid}`) go only to that player's connections (my call; today
  they reach everyone and each page ignores what isn't for it).
- The world save is kept as one stored value when it fits (values may be up to 8 MB), so a save costs a couple
  of row writes, not one per part (my call). Presence and relayed messages are held in memory and in each
  connection's hibernation attachment, never written to storage.
- Limits: reject frames over a size cap (e.g. 256 KB), world codes that aren't the expected form, and documents
  over the storage value limit. No other validation (friends).
- The world code is the world. A code nobody has used is an empty world.

### Game side (my call: a stand-in for `window.claude.use(...)`)

- A new part (e.g. `parts/online.js`) provides `room`, `db` and `user` objects with exactly the members the game
  uses today:
  - `room`: `emit(topic,data)` (Promise), `on(topic,fn,err)` delivering `{data,peer,by,sameTab}`,
    `presence(patch)` (Promise), `peers()` returning `{peer,by,kind:'viewer',presence,sameTab,isMe}` including
    yourself (`sameTab:true`), `onPeers(fn,err)`, `connected()`, `onConnection(fn,err)`. Your own emits are
    echoed back to you locally with `sameTab:true` (the game relies on this, e.g. to show your own chat line).
    Reconnects on its own after a drop.
  - `db`: `doc(path).get()` returning `{exists,data()}` and `doc(path).set(obj)`, over the WebSocket.
  - `user`: `id()` and `profiles(ids)` returning `{[id]:{name}}`.
- `joinShared()` gets these from the stand-in instead of `window.claude`, behind the same checks. The rest of
  the shared-world code is left alone unless a test shows it broken.
- The personal slot becomes per world (`shared:<code>`) in localStorage, so a player in two worlds keeps two
  characters.
- The guide text that says "Share this page from claude.ai…" is rewritten for the new flow, in the game's voice.

### Identity

- First time a player presses Play with friends, they type a name (a single box; remembered). A random id is
  made and kept in localStorage. That id is their `uid`; their realm id is derived from it as today.

### Flow

- **No world code in the address:** Play with friends asks for a name (first time only), makes a new world code,
  puts it in the address (`?w=<code>`), and founds the world from the seed box, as today's fresh-world path does.
- **World code in the address (an invite link):** Play with friends asks for a name (first time only) and joins
  that world.
- **Returning:** the last world you played is remembered; Play with friends rejoins it. Starting a different new
  world needs a way that costs no more than one small control on the title screen (builder's call on its form).
- **Inviting:** a small control in the shared-world panel (`mp-list`) copies the invite link. No other new words
  on screen.

### Realms while their ruler is away (the owner's decision: "defends itself")

The owner chose this over protecting absent realms and over leaving them defenceless. Today an absent ruler's
realm has nothing: player realms get no garrison (`initMilitary` skips them), towers count as held only with
stationed guards (`towerHeld`: `t.guard>0`), and the ruler's troops (`colony.army`, `colony.archers`,
`colony.armor`) are kept in that ruler's own browser slot, so the host can't field them. The design:

- A realm's fighting strength belongs to the world, not to its ruler's browser: its troops (soldiers, archers,
  armour, and whatever research makes them stronger), the guards on its fires and towers, and the garrison of
  its towns are kept in the world save, keyed by realm, and run by whoever hosts. The ruler's own things (pack,
  skills, discoveries, position) stay in their personal slot. Existing single-player saves keep their format.
- While the ruler is away: garrisons defend the realm's towns, guards stay at their posts, and armies already in
  the field carry out their last orders and then go home. Nothing new is started for an absent realm: no new
  war, attack, levy or march.
- An absent realm can be beaten and taken, but only by overcoming its defenders; then it falls as today.
- When the ruler is back, their troops follow and obey them again, minus any losses. What happened while they
  were away reaches them through the game's existing notes and chronicle, not new screens or words.

### PvP: what "works end to end" means

Verified with two (and, where it matters, three) players in one world:
- each sees the other move, swing, ride, swim; names over heads; join and leave notes; chat both ways;
- war declared by one realm on another shows on both Kingdoms pages; peace offered and accepted ends it;
- while at war, a sword hit on the other player takes their health, a killing blow fells them, and they rise
  again; while at peace, hits do nothing;
- a duel asked and accepted lets two players (allied or not) fight; it ends when one yields or on a draw. Duels
  keep today's rule (my call): a blow that would take you below a quarter of your health makes you yield
  instead (`duelHit`); nobody dies and nothing is taken;
- realm armies ordered against an enemy player's realm march, fight its troops, and can take its towers/towns;
- a guest (not the one running the world) raises troops, has them follow, stations guards and marches an army,
  exactly as the host can;
- attacking a friend who is away meets their garrison and guards; their realm falls only if those are beaten;
  when they return, their troops are as they left them, minus losses;
- the host leaving mid-war hands the world to another player without losing the war, armies or buildings;
- everyone leaving and coming back finds the world as it was.
Anything on this list that the existing code gets wrong is fixed as part of this work.

Load target for tests: 4 players in one world (the owner's group size). Full game pages in headless Chromium are
slow, so a mix is fine: two or three real game pages plus light fake clients that only speak the network protocol.

## Left to the builder

- Wire format of frames, reconnect timing, size caps, world-code format.
- How tests drive two or more headless players (the game's own `realmstead.bots` is a starting point; headless
  Chromium with SwiftShader runs the game, slowly).
- The exact control for "start a different world" and the copy-invite control, within the no-extra-words rule.
- Whether the Worker is developed with `wrangler dev` locally before deploying (expected).
