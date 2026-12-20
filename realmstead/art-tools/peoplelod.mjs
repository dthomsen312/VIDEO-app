// The artist's people with fewer triangles (edits77): each body of the people pack (the script block "people-pack" in
// parts/orig.html) simplified part by part with meshoptimizer at two error bounds, written to parts/peoplelod.js.
// A level is an index list over the body's own corners: the same corners, skin and pictures, fewer triangles. Each part is
// simplified on its own with its edges held (`LockBorder`), so the parts still meet where they met; the corners' normals and
// picture coordinates weigh in, so the shading and the pictures keep their places.
// Run: cd realmstead/art-tools && npm i && node peoplelod.mjs
import { MeshoptSimplifier as S } from 'meshoptimizer';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..');
const LEVELS = [0.004, 0.016];   // (the error bounds, a share of the body's height: about 0.7 and 3 cm)
await S.ready;
const html = readFileSync(join(ROOT, 'parts', 'orig.html'), 'utf8');
const P = JSON.parse(html.slice(html.indexOf('/*PACK*/') + 8, html.indexOf('/*END PACK*/')));
const b64 = (s, T) => { const buf = Buffer.from(s, 'base64'); const ab = new ArrayBuffer(buf.length); new Uint8Array(ab).set(buf); return T === Uint8Array ? new Uint8Array(ab) : new T(ab); };
const out = { v: 1, levels: LEVELS };
for (const [k, bd] of Object.entries(P.bodies)) {
  // the corners as pplBody makes them
  const n = bd.nv, Pq = b64(bd.pos, Uint16Array), N = b64(bd.nrm, Int8Array), U = b64(bd.uv, Uint16Array), pos = new Float32Array(n * 3), att = new Float32Array(n * 5);
  for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) { pos[i * 3 + j] = bd.plo[j] + Pq[i * 3 + j] * bd.psc[j]; att[i * 5 + j] = N[i * 3 + j] / 127; } for (let j = 0; j < 2; j++) att[i * 5 + 3 + j] = bd.ulo[j] + U[i * 2 + j] * bd.usc[j]; }
  const idx = b64(bd.idx, bd.i32 ? Uint32Array : Uint16Array), scale = S.getScale(pos, 3), wide = n > 65535;
  out[k] = LEVELS.map(e => {
    const parts = [], groups = []; let at = 0, worst = 0;
    for (const g of bd.groups) {
      const sub = new Uint32Array(idx.subarray(g.s, g.s + g.c));
      const [ix, err] = S.simplifyWithAttributes(sub, pos, 3, att, 5, [0.5, 0.5, 0.5, 1, 1], null, 3, e, ['LockBorder']);
      parts.push(ix); groups.push([at, ix.length]); at += ix.length; worst = Math.max(worst, err);
    }
    const all = wide ? new Uint32Array(at) : new Uint16Array(at); let o = 0; for (const ix of parts) { all.set(ix, o); o += ix.length; }
    // (the error kept in metres at the body's own size)
    return { e: +(worst * scale).toFixed(4), g: groups, i: Buffer.from(all.buffer, all.byteOffset, all.byteLength).toString('base64'), ...(wide ? { i32: 1 } : {}) };
  });
  console.log(k, idx.length / 3, '->', out[k].map(l => `${l.g.reduce((a, g) => a + g[1], 0) / 3} (${(l.e * 100).toFixed(2)} cm)`).join(', '));
}
writeFileSync(join(ROOT, 'parts', 'peoplelod.js'),
  '// The artist\'s people with fewer triangles (edits77), made by art-tools/peoplelod.mjs from the people pack: for each body two\n' +
  '// levels, each an index list over the body\'s own corners (base64, 16 bits a corner but where i32), its parts in the body\'s\n' +
  '// order ([first index, count] each, `g`), and the most any point strays from the body as made (`e`, in metres at its own size)\n' +
  'window.PEOPLE_LOD=' + JSON.stringify(out) + ';\n');
