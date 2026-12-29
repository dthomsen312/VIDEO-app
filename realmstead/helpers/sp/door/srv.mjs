// a page of the game kept open: POST a function body to /, get its value back (JSON)
import http from 'node:http'; import fs from 'node:fs';
import { openGame, sleep } from '../open.mjs';
const ROOT='/home/user/VIDEO-app/realmstead/tests/play/'; const { HELP } = await import(ROOT+'furnhelp.mjs'); const { CUTS } = await import(ROOT+'cutfind.mjs');
const [url, port] = [process.argv[2], +process.argv[3]]; const { page, browser } = await openGame(url, { seed: 4242, w: 480, h: 270, log: true });
await page.evaluate(() => { window.__noDraw = true; }); await page.evaluate(HELP); await page.evaluate(CUTS);
const T = fs.readFileSync(ROOT+'doors.test.mjs','utf8'), a = T.indexOf('const E = __E, R = realmstead, K = R.keys, D = window.__D'), b = T.indexOf('\n  });\n});\nafter(', a);
await page.evaluate(new Function(T.slice(a, b)));
http.createServer((q, s) => { let d=''; q.on('data', c => d += c); q.on('end', async () => { if (q.url === '/quit') { s.end('bye\n'); await browser.close(); process.exit(0); } try { const r = await page.evaluate(new Function('return (async()=>{ const E=__E, R=realmstead, D=__D, P=R.player, CW=__CW, F=__F;' + d + '})()')); s.end(JSON.stringify(r) + '\n'); } catch (e) { s.end('ERR ' + String(e.message).slice(0, 700) + '\n'); } }); }).listen(port, '127.0.0.1', () => console.log('up'));
