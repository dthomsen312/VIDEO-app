// The live site's files (read from KV): a page a browser already has is not sent again, and a bad path is a 404.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromKV } from '../src/site.js';

// a stand-in for the KV namespace: the files of one deployed version, and a count of reads
function site(ver, files) {
  const env = { SITE_VER: ver, reads: 0, SITE: { async get(k) { env.reads++; return k in files ? files[k] : null; } } };
  return env;
}
const get = (env, path, headers = {}) => { const req = new Request('https://x.test' + path, { headers }); return fromKV(req, env, new URL(req.url)); };

test('the page carries its version, so a browser can ask whether it changed', async () => {
  const env = site('abc123', { 'abc123/index.html': '<!doctype html>' });
  const r = await get(env, '/');
  assert.equal(r.status, 200);
  assert.equal(await r.text(), '<!doctype html>');
  assert.match(r.headers.get('etag') || '', /abc123/);
  assert.equal(r.headers.get('cache-control'), 'no-cache');
});

test('a page the browser already has is not sent again (even after the edge made its tag weak)', async () => {
  const env = site('abc123', { 'abc123/index.html': '<!doctype html>' });
  const tag = (await get(env, '/')).headers.get('etag');
  for (const asked of [tag, tag.replace(/^W\//, ''), 'W/' + tag.replace(/^W\//, '')]) {
    const before = env.reads;
    const r = await get(env, '/', { 'if-none-match': asked });
    assert.equal(r.status, 304, 'asked with ' + asked);
    assert.equal(await r.text(), '');
    assert.equal(env.reads, before, 'nothing read from the store');
  }
});

test('a new version is sent in full', async () => {
  const env = site('def456', { 'def456/index.html': 'new' });
  const r = await get(env, '/', { 'if-none-match': 'W/"abc123"' });
  assert.equal(r.status, 200);
  assert.equal(await r.text(), 'new');
});

test('art is kept an hour and carries the version too', async () => {
  const env = site('abc123', { 'abc123/art/a.png': 'png' });
  const r = await get(env, '/art/a.png');
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('content-type'), 'image/png');
  assert.equal(r.headers.get('cache-control'), 'public, max-age=3600');
  assert.match(r.headers.get('etag') || '', /abc123/);
});

test('a malformed or missing path is a 404, not a crash', async () => {
  const env = site('abc123', {});
  assert.equal((await get(env, '/%E0%A4%A')).status, 404);
  assert.equal((await get(env, '/nope.html')).status, 404);
  assert.equal((await get(env, '/a/../../secret')).status, 404);
});
