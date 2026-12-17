// The pictures and animals arrive even when the network fails a file once (found on the live site: the moment after a
// deploy, one picture came back 404 and that whole session played on flat, untextured ground).
// Run: node --test --test-concurrency=1 realmstead/tests/play/art.test.mjs   (serves public/ itself; RS_PUBLIC=<dir> for another build)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import { launch, waitReady } from '../online/harness.mjs';
import { fileURLToPath } from 'node:url';
import { join, dirname, extname } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const PUB = process.env.RS_PUBLIC || join(HERE, '..', '..', 'public'), INIT = join(HERE, '..', 'init.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png' };
// every file under art/ fails the first time it is asked for, then comes as usual
const failed = new Set(), asked = [];
let srv, url, browser;
before(async () => {
  srv = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
    if (p.includes('..')) { res.writeHead(404); return res.end(); }
    if (p.startsWith('art/')) { asked.push(p); if (!failed.has(p)) { failed.add(p); res.writeHead(404); return res.end('not found'); } }
    fs.readFile(join(PUB, p), (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(d); });
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  url = 'http://127.0.0.1:' + srv.address().port + '/';
  browser = await launch();
});
after(async () => { if (browser) await browser.close(); if (srv) srv.close(); });

test('a picture or the animals that fail to come once are asked for again', { timeout: 300000 }, async () => {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript({ path: INIT });
  await ctx.addInitScript(() => { window.__noDraw = true; });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load', timeout: 180000 });
  await waitReady(page);
  for (let i = 0; i < 120 && !(await page.evaluate(() => realmstead.BEASTS.ready)); i++) await new Promise(r => setTimeout(r, 500));
  const r = await page.evaluate(() => ({ err: realmstead.ART.err ? String(realmstead.ART.err) : null, n: realmstead.ART.n, need: realmstead.ART.need, ground: realmstead.TEXU.tA.value.image.width, beasts: realmstead.BEASTS.ready }));
  assert.equal(r.err, null, 'no picture was given up on');
  assert.equal(r.n, r.need, 'every picture came');
  assert.ok(r.ground > 1, 'the ground has its picture (not the one-pixel stand-in), width ' + r.ground);
  assert.equal(r.beasts, true, 'the animals came');
  assert.ok(failed.size >= 10, 'every art file failed once: ' + [...failed].join(', '));
  await ctx.close();
});
