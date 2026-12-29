import { openGame, sleep } from '../open.mjs';
const { page, browser } = await openGame(process.argv[2], { seed: 4242, draw: true, w: 320, h: 180, log: true });
const r = await page.evaluate(() => { const R = realmstead, P = R.player; __pump(30, 16.7); const bad = R.renderer.info.programs.filter(p => p.diagnostics && !p.diagnostics.runnable); return bad.map(p => [p.name, p.cacheKey.slice(0, 40), (p.diagnostics.fragmentShader.log || p.diagnostics.vertexShader.log || p.diagnostics.programLog || '').slice(0, 400)]); });
console.log(JSON.stringify(r, null, 1)); await browser.close();
