// The live site's files: read from KV under the version the last deploy uploaded (deploy.sh).
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json', css: 'text/css; charset=utf-8',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', ico: 'image/x-icon', txt: 'text/plain; charset=utf-8' };

export async function fromKV(req, env, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('method not allowed', { status: 405 });
  let path;
  try { path = decodeURIComponent(url.pathname).replace(/^\/+/, ''); } catch { return new Response('not found', { status: 404 }); }
  if (path === '' || path.endsWith('/')) path += 'index.html';
  if (path.includes('..')) return new Response('not found', { status: 404 });
  const ext = path.split('.').pop().toLowerCase();
  const page = ext === 'html';
  const headers = {
    'content-type': TYPES[ext] || 'application/octet-stream',
    // the page is checked each visit so a new version shows at once; art may be an hour old after a deploy
    'cache-control': page ? 'no-cache' : 'public, max-age=3600',
    // every file of a deploy carries its version: a browser that has it already is told so and nothing is sent
    // (the edge makes the tag weak when it compresses, so the W/ is left out of the comparison)
    etag: 'W/"' + env.SITE_VER + '"',
  };
  // the time of the deploy too: the edge drops the tag from the page (it may rewrite HTML), but leaves this date
  const at = Number(env.SITE_TIME) * 1000;
  if (at) headers['last-modified'] = new Date(at).toUTCString();
  const inm = req.headers.get('if-none-match'), ims = Date.parse(req.headers.get('if-modified-since') || '');
  const asked = (inm || '').split(',').map(t => t.trim().replace(/^W\//, ''));
  if (inm ? asked.includes('"' + env.SITE_VER + '"') : at && ims >= Math.floor(at / 1000) * 1000) return new Response(null, { status: 304, headers });
  const body = await env.SITE.get(env.SITE_VER + '/' + path, { type: 'stream', cacheTtl: 3600 });
  if (!body) return new Response('not found', { status: 404 });
  return new Response(req.method === 'HEAD' ? null : body, { headers });
}
