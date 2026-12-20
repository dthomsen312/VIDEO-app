// Realmstead's Worker: serves the game, sends /ws?w=<code> to that world's Durable Object, and logs the pages' frame
// reports (/perf).
// Locally (wrangler dev) the files come from public/ as static assets; on the live site they come from KV,
// under the version the last deploy uploaded (deploy.sh).
export { World } from './world.js';

import { fromKV } from './site.js';
import { perf } from './perf.js';

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/ws') {
      const w = url.searchParams.get('w') || '';
      if (!/^[a-z0-9]{4,16}$/.test(w)) return new Response('bad world', { status: 400 });
      if ((req.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return new Response('expected a websocket', { status: 426 });
      return env.WORLDS.get(env.WORLDS.idFromName(w)).fetch(req);
    }
    if (url.pathname === '/perf') return perf(req);   // a page's frame report, written to the log
    if (env.ASSETS) return env.ASSETS.fetch(req);
    return fromKV(req, env, url);
  },
};
