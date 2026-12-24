// Run test files several at a time. A play test spends most of its time making its world on one core, so on a machine
// with four, three files at once take about a third of the time. Timing-sensitive files (they measure frames or job
// slices) always run alone, after the rest, with nothing else running.
//   node tests/run.mjs [-j 3] [--url http://127.0.0.1:8125/] [--logs <dir>] <file or name> ...
// A name is a file in tests/play (war = tests/play/war.test.mjs). Each file's output goes to <logs>/<name>.log; one line a
// file is printed (passed, failed, seconds) and the exit code is 1 if any failed. Online files start their own servers on
// fixed ports, so run them with -j 1 or one at a time; pvp alone.
import { spawn } from 'node:child_process';
import { mkdirSync, existsSync, createWriteStream } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const TIMING = new Set(['deadline', 'smooth', 'hitches', 'walljob', 'firstframes', 'beasts', 'appear', 'pupmake',
  'townfolk', 'peoplegeo', 'landobjs', 'farland', 'folk', 'startlevel', 'quality', 'daily', 'walk', 'forestlay', 'mtnlay', 'roadlay',
  'regions', 'garbage', 'townwork', 'motion', 'pvp']);

const args = process.argv.slice(2);
let jobs = 3, url = process.env.URL || 'http://127.0.0.1:8125/', logs = join(process.env.TMPDIR || '/tmp', 'rs-test-logs');
const files = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '-j') jobs = Math.max(1, +args[++i] || 1);
  else if (a === '--url') url = args[++i];
  else if (a === '--logs') logs = args[++i];
  else files.push(existsSync(a) ? a : join(HERE, 'play', a.endsWith('.mjs') ? a : a + '.test.mjs'));
}
if (!files.length) { console.log('usage: node tests/run.mjs [-j 3] [--url URL] [--logs DIR] file ...'); process.exit(2); }
mkdirSync(logs, { recursive: true });
const nameOf = f => basename(f).replace(/\.test\.mjs$/, '');

function runOne(f) {
  return new Promise(res => {
    const t0 = Date.now(), name = nameOf(f), log = join(logs, name + '.log'), out = createWriteStream(log);
    let text = '';
    const p = spawn(process.execPath, ['--test', '--test-concurrency=1', f], { env: { ...process.env, URL: url } });
    const take = d => { out.write(d); text += d; };
    p.stdout.on('data', take); p.stderr.on('data', take);
    p.on('close', code => {
      out.end();
      const pass = +(text.match(/^# pass (\d+)/m) || [])[1] || 0, fail = +(text.match(/^# fail (\d+)/m) || [])[1] || 0;
      const s = ((Date.now() - t0) / 1000).toFixed(0);
      console.log(`${code === 0 ? 'ok  ' : 'FAIL'} ${name.padEnd(14)} pass ${pass} fail ${fail}  ${s} s  ${code === 0 ? '' : log}`);
      res(code === 0);
    });
  });
}

const t0 = Date.now();
const loose = files.filter(f => !TIMING.has(nameOf(f))), alone = files.filter(f => TIMING.has(nameOf(f)));
let ok = true;
// the loose ones a few at a time
const queue = [...loose];
await Promise.all(Array.from({ length: Math.min(jobs, queue.length) }, async () => {
  while (queue.length) { const f = queue.shift(); if (!(await runOne(f))) ok = false; }
}));
// then the timing-sensitive ones, one at a time
for (const f of alone) if (!(await runOne(f))) ok = false;
console.log(`${ok ? 'all passed' : 'SOME FAILED'}: ${files.length} files in ${((Date.now() - t0) / 1000).toFixed(0)} s (logs in ${logs})`);
process.exit(ok ? 0 : 1);
