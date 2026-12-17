// Realmstead's Worker: serves the game, and sends /ws?w=<code> to that world's Durable Object.
// Locally (wrangler dev) the files come from public/ as static assets; on the live site they come from KV,
// under the version the last deploy uploaded (deploy.sh).
export { World } from './world.js';

const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json', css: 'text/css; charset=utf-8',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', ico: 'image/x-icon', txt: 'text/plain; charset=utf-8' };

async function fromKV(req, env, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('method not allowed', { status: 405 });
  let path = decodeURIComponent(url.pathname).replace(/^\/+/, '');
  if (path === '' || path.endsWith('/')) path += 'index.html';
  if (path.includes('..')) return new Response('not found', { status: 404 });
  const body = await env.SITE.get(env.SITE_VER + '/' + path, { type: 'stream', cacheTtl: 3600 });
  if (!body) return new Response('not found', { status: 404 });
  const ext = path.split('.').pop().toLowerCase();
  const page = ext === 'html';
  return new Response(req.method === 'HEAD' ? null : body, { headers: {
    'content-type': TYPES[ext] || 'application/octet-stream',
    // the page is checked each visit so a new version shows at once; art may be an hour old after a deploy
    'cache-control': page ? 'no-cache' : 'public, max-age=3600',
  } });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/ws') {
      const w = url.searchParams.get('w') || '';
      if (!/^[a-z0-9]{4,16}$/.test(w)) return new Response('bad world', { status: 400 });
      if ((req.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return new Response('expected a websocket', { status: 426 });
      return env.WORLDS.get(env.WORLDS.idFromName(w)).fetch(req);
    }
    if (env.ASSETS) return env.ASSETS.fetch(req);
    return fromKV(req, env, url);
  },
};
