// Realmstead's Worker: the game page and art come straight from static assets; /ws?w=<code> joins a shared world.
export { World } from './world.js';

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/ws') {
      const w = url.searchParams.get('w') || '';
      if (!/^[a-z0-9]{4,16}$/.test(w)) return new Response('bad world', { status: 400 });
      if ((req.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return new Response('expected a websocket', { status: 426 });
      return env.WORLDS.get(env.WORLDS.idFromName(w)).fetch(req);
    }
    return env.ASSETS.fetch(req);
  },
};
