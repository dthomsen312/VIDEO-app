// The live site works: two headless players meet in a new world, one says hello, the other hears it, both leave.
// Run: node realmstead/tests/online/live-smoke.mjs https://realmstead.realmstead-server.workers.dev
// (leaves one small test world behind on the site; exit 0 when it all worked)
import { launch, openPlayer, closePlayer, playWithFriends, inWorld, until, newUid } from './harness.mjs';

const url = (process.argv[2] || '').replace(/\/+$/, '');
if (!/^https?:\/\//.test(url)) { console.error('usage: node live-smoke.mjs <site url>'); process.exit(2); }
const t0 = Date.now(), at = () => ((Date.now() - t0) / 1000).toFixed(1) + ' s';
const browser = await launch();
let A, B, ok = false;
try {
  const uA = newUid(), uB = newUid();
  A = await openPlayer(browser, url, { uid: uA, name: 'Smoke A' });
  console.log('page loaded', at());
  await playWithFriends(A);
  await inWorld(A);
  const W = await A.evaluate(() => new URLSearchParams(location.search).get('w'));
  if (!W) throw new Error('no world code in the address');
  console.log('A is in world', W, 'as host:', await A.evaluate(() => realmstead.mp.net.isHost), at());
  B = await openPlayer(browser, url, { uid: uB, name: 'Smoke B', path: '/?w=' + W });
  await playWithFriends(B);
  await inWorld(B);
  const seeds = [await A.evaluate(() => realmstead.mp.SEED), await B.evaluate(() => realmstead.mp.SEED)];
  if (seeds[0] !== seeds[1]) throw new Error('two seeds in one world: ' + seeds);
  await until(A, u => [...realmstead.mp.MP.avatars.values()].some(a => a.uid === u), { arg: uB, timeout: 90000 });
  await until(B, u => [...realmstead.mp.MP.avatars.values()].some(a => a.uid === u), { arg: uA, timeout: 90000 });
  console.log('they see each other', at());
  await A.evaluate(t => { const i = document.getElementById('chat-in'); i.hidden = false; i.value = t; i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }, 'hello from the smoke test');
  await until(B, u => realmstead.mp.MP.chat.some(c => c.uid === u && c.text === 'hello from the smoke test'), { arg: uA, timeout: 20000 });
  console.log('chat arrived', at());
  const errs = [...A.errors, ...B.errors];
  if (errs.length) throw new Error('page errors: ' + errs.join(' | '));
  ok = true;
} catch (e) {
  console.error('FAILED', at(), e && e.message || e);
} finally {
  for (const p of [B, A]) await closePlayer(p).catch(() => {});
  await browser.close();
}
console.log(ok ? 'live smoke ok ' + at() : 'live smoke failed');
process.exit(ok ? 0 : 1);
