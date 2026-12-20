// Frame reports from players' pages on the live site (see parts/perf47.js): each short report is written to the
// Worker's log (observability is on in wrangler.live.jsonc), where it is read back from Cloudflare's logs. Nothing is
// stored. A report carries no name, id or world code: frame times, the drawing size, the graphics card and the screen.
const MAX = 2000;
export async function perf(req) {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 });
  const t = await req.text();
  if (t.length > MAX) return new Response('too long', { status: 413 });
  let o; try { o = JSON.parse(t); } catch { return new Response('not a report', { status: 400 }); }
  if (!o || typeof o !== 'object' || o.k !== 'perf') return new Response('not a report', { status: 400 });
  console.log('perf ' + JSON.stringify(o));
  return new Response(null, { status: 204 });
}
