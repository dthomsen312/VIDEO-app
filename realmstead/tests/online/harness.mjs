// Drives real game pages against the world server (wrangler dev serving the built public/).
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startDev, client, code } from '../../server/test/helpers.mjs';

const require = createRequire(import.meta.url);
export const { chromium } = require('playwright');
const HERE = dirname(fileURLToPath(import.meta.url));
const INIT = join(HERE, '..', 'init.js');
export const ARGS = ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--js-flags=--max-old-space-size=2500'];
export { code };

export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const startServer = (port = 8792) => startDev(port);
export const launch = () => chromium.launch({ args: ARGS });
const B36 = 'abcdefghijklmnopqrstuvwxyz0123456789';
export const newUid = () => 'u_' + Array.from({ length: 16 }, () => B36[Math.floor(Math.random() * 36)]).join('');

// One player: their own browser context (their own localStorage) unless `context` is given (another tab of theirs).
// `name` is stored as already chosen unless `askName` is set. Pages pump themselves in the background (`page.auto`).
// Pages don't draw (several share one machine's software graphics) unless `draw` is set; the game runs the same.
export async function openPlayer(browser, url, { name, uid, context, askName = false, path = '/', draw = false } = {}) {
  const ctx = context || await browser.newContext({ viewport: { width: 480, height: 270 } });
  if (!context) {
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: url });
    const me = { uid: uid || newUid(), name: askName ? '' : (name || 'Tester') };
    await ctx.addInitScript(m => { if (!localStorage.getItem('realmstead.me')) localStorage.setItem('realmstead.me', JSON.stringify(m)); }, me);
    await ctx.addInitScript({ path: INIT });
    if (!draw) await ctx.addInitScript(() => { window.__noDraw = true; });
  }
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(String(e && e.stack || e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error') page.errors.push('console: ' + m.text().slice(0, 300)); });
  await page.goto(url + path, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  page.ctx = ctx;
  page.auto = autoPump(page);
  return page;
}
export async function waitReady(page) {
  for (let i = 0; i < 240; i++) {
    if (await page.evaluate(() => !!(window.realmstead && (!realmstead.ART || realmstead.ART.ready)))) return;
    await sleep(500);
  }
  throw new Error('page never got ready');
}
// keeps a page's game running (about real time) while a test waits on it
export function autoPump(page, { every = 100, n = 3 } = {}) {
  let on = true;
  const done = (async () => {
    while (on && !page.isClosed()) {
      try { await page.evaluate(n => window.__pump && __pump(n), n); } catch { if (page.isClosed()) break; }
      await sleep(every);
    }
  })();
  return { stop: async () => { on = false; await done; } };
}
export const pump = (page, n = 1) => page.evaluate(n => __pump(n), n);
// runs fn on the page for its effect only: game calls can return live objects (a building drags its whole scene
// along), and handing one back to the test can stall or crash the page
export const go = (page, fn, arg) => page.evaluate(([src, a]) => { (0, eval)('(' + src + ')')(a); }, [String(fn), arg]);
// waits until a page expression is truthy; returns its value
const TRACE = process.env.RS_TRACE ? (...a) => process.stderr.write('[trace ' + new Date().toISOString().slice(11, 19) + '] ' + a.join(' ') + '\n') : () => {};
export async function until(page, expr, { timeout = 60000, arg } = {}) {
  const t0 = Date.now(); let v;
  TRACE('until', String(expr).slice(0, 90).replace(/\s+/g, ' '));
  for (;;) {
    try { v = await page.evaluate(expr, arg); } catch (e) { v = undefined; if (Date.now() - t0 > timeout) throw e; }
    if (v) return v;
    if (Date.now() - t0 > timeout) throw new Error('timed out after ' + timeout + ' ms waiting for: ' + String(expr).slice(0, 200));
    await sleep(250);
  }
}
// presses Play with friends (and answers the name box if it appears)
export async function playWithFriends(page, { name } = {}) {
  await page.evaluate(() => document.getElementById('mp-join').click());
  if (name !== undefined) {
    await until(page, () => { const n = document.getElementById('mp-name'); return n && !n.hidden; }, { timeout: 5000 });
    // (no page.fill: its checks wait on animation frames, which only run here when pumped)
    await page.evaluate(n => { const i = document.getElementById('mp-name'); i.value = n; i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }, name);
  }
}
export const inWorld = page => until(page, () => { const m = realmstead.mp; return m && m.net.active && !m.MP.loading && !m.MP.joining; }, { timeout: 150000 });
export async function closePlayer(page) {
  if (!page || page.isClosed()) return;
  if (page.auto) await page.auto.stop();
  await page.close();
}
export function fakeClient(url, world, uid, name) { return client(url, world, uid, name); }
