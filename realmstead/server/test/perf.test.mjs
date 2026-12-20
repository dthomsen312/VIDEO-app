// The Worker's side of the frame reports: a short report is written to the log and answered with nothing; anything
// else on /perf is refused.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { perf } from '../src/perf.js';

const post = (body, method = 'POST') => perf(new Request('https://x.test/perf', { method, body: method === 'POST' ? body : undefined }));

test('a short report is written to the log', async () => {
  const logged = []; const was = console.log; console.log = (...a) => logged.push(a.join(' '));
  try {
    const r = await post(JSON.stringify({ k: 'perf', p50: 16.7, gpu: 'Some GPU' }));
    assert.equal(r.status, 204);
    assert.equal(logged.length, 1);
    assert.match(logged[0], /^perf \{/);
    assert.equal(JSON.parse(logged[0].slice(5)).gpu, 'Some GPU');
  } finally { console.log = was; }
});

test('a long report, one that is not a report, and a GET are refused and not logged', async () => {
  const logged = []; const was = console.log; console.log = (...a) => logged.push(a.join(' '));
  try {
    assert.equal((await post('x'.repeat(3000))).status, 413);
    assert.equal((await post('not json')).status, 400);
    assert.equal((await post(JSON.stringify({ k: 'other' }))).status, 400);
    assert.equal((await post('', 'GET')).status, 405);
    assert.equal(logged.length, 0);
  } finally { console.log = was; }
});
