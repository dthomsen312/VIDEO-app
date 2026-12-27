// Test helpers: run the Worker locally with `wrangler dev`, and talk to it like a player would.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const SERVER_DIR = join(HERE, '..');

// Start `wrangler dev` on a port with its own fresh storage; resolves when it is ready.
// RS_PUBLIC=<dir> serves the page from another folder than public/ (a build made with RS_OUT, say).
export async function startDev(port = 8790) {
  const persist = mkdtempSync(join(tmpdir(), 'rs-dev-'));
  const env = { ...process.env, NO_PROXY: '127.0.0.1,localhost', WRANGLER_SEND_METRICS: 'false', CI: '1' };
  const args = ['wrangler', 'dev', '--port', String(port), '--ip', '127.0.0.1', '--persist-to', persist, '--log-level', 'warn',
    '--inspector-port', String(port + 1000)];   // (its own: two servers asked for the same one, so online tests could not run side by side)
  if (process.env.RS_PUBLIC) {
    const cfg = readFileSync(join(SERVER_DIR, 'wrangler.jsonc'), 'utf8').replace('"../public"', JSON.stringify(process.env.RS_PUBLIC));
    const f = join(SERVER_DIR, `.dev-${port}.jsonc`); writeFileSync(f, cfg); args.push('-c', f);
  }
  const proc = spawn('npx', args,
    { cwd: SERVER_DIR, env, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
  let out = '';
  proc.stdout.on('data', d => { out += d; });
  proc.stderr.on('data', d => { out += d; });
  const url = `http://127.0.0.1:${port}`;
  const t0 = Date.now();
  for (;;) {
    if (proc.exitCode !== null) throw new Error('wrangler dev exited:\n' + out.slice(-2000));
    try { const r = await fetch(url + '/ws?w=AB'); if (r.status) break; } catch {}
    if (Date.now() - t0 > 90000) { process.kill(-proc.pid); throw new Error('wrangler dev did not start:\n' + out.slice(-2000)); }
    await new Promise(r => setTimeout(r, 500));
  }
  return { url, stop: () => { try { process.kill(-proc.pid, 'SIGTERM'); } catch {} }, log: () => out };
}

let seq = 0;
export const code = () => 'w' + Date.now().toString(36) + (seq++).toString(36);

// A protocol-level client: sends hello on open, buffers every frame, lets a test wait for one.
export function client(url, world, uid, name, { hello = true, tab } = {}) {
  const ws = new WebSocket(url.replace(/^http/, 'ws') + '/ws?w=' + world);
  const got = [], waiters = [];
  ws.addEventListener('message', e => {
    let m; try { m = JSON.parse(e.data); } catch { m = { raw: e.data }; }
    got.push(m);
    for (const w of waiters.slice()) if (w.pred(m)) { waiters.splice(waiters.indexOf(w), 1); w.res(m); }
  });
  const opened = new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
  const closed = new Promise(res => ws.addEventListener('close', res, { once: true }));
  const c = {
    ws, got, closed,
    send: o => ws.send(JSON.stringify(o)),
    // the first frame (already received or still to come) that matches
    next(pred, ms = 5000) {
      const i = got.findIndex(pred);
      if (i >= 0) return Promise.resolve(got.splice(i, 1)[0]);
      return new Promise((res, rej) => {
        const w = { pred, res: m => { clearTimeout(t); got.splice(got.indexOf(m), 1); res(m); } };
        const t = setTimeout(() => { waiters.splice(waiters.indexOf(w), 1); rej(new Error('no matching frame in ' + ms + ' ms; got ' + JSON.stringify(got).slice(0, 400))); }, ms);
        waiters.push(w);
      });
    },
    // resolves true when no matching frame arrives within ms
    async none(pred, ms = 500) { await new Promise(r => setTimeout(r, ms)); return !got.some(pred); },
    close: () => { ws.close(); return closed; },
    ready: null,
  };
  c.ready = opened.then(async () => {
    if (!hello) return null;
    c.send({ t: 'hello', v: 1, uid, name, ...(tab ? { tab } : {}) });
    const w = await c.next(m => m.t === 'welcome');
    c.peer = w.peer;
    return w;
  });
  return c;
}

let rid = 0;
// a request with an id, answered by a `res` frame with the same id
export async function ask(c, frame, ms = 5000) {
  const id = ++rid;
  c.send({ ...frame, id });
  return c.next(m => m.t === 'res' && m.id === id, ms);
}
