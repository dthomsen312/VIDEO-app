// The picture's chooser, played on a model of the owner's laptop (an Apple M1): node sim.mjs <page or chooser file> [seeds]
import { readFileSync } from 'node:fs';
const src = readFileSync(process.argv[2], 'utf8').split('\n'), over = process.argv[3] && process.argv[3] !== '-' ? readFileSync(process.argv[3], 'utf8') : null, seeds = +(process.argv[4] || 6);
const line = p => { const l = src.find(q => q.startsWith(p)); if (!l) throw new Error('no ' + p); return l; };
const iq = src.findIndex(l => l.startsWith('const QUAL=')), tick = src.findIndex(l => l.startsWith('function qualityTick(')), i1 = src.findIndex((l, i) => i > tick && l.startsWith('function qualKeep(')), multi = !src[iq].trimEnd().endsWith('};');
const own = multi ? src.slice(iq, i1).join('\n') : src[iq] + '\n' + src.slice(tick, i1).join('\n');   // (from edits173 the chooser is one piece, its QUAL over several lines)
const inOwn = p => own.split('\n').some(l => l.startsWith(p)), clk = ['const CLK=', 'const clkMid=', 'const clkAt='].filter(p => over || !inOwn(p)).map(line).join('\n') + '\n' + (!over && inOwn('function clkTake(') ? '' : src.slice(src.findIndex(l => l.startsWith('function clkTake(')), src.findIndex(l => l.startsWith('// what a picture would take at size l'))).join('\n'));
const code = clk + '\n' + (over ? (over.includes('const QUAL=') ? '' : src[iq] + '\n') + over : own) + '\nfunction qualKeep(){ QUAL.kept=QUAL.lvl; store.v=QUAL.lvl+","+QUAL.base; }';
// level: millions of dots drawn, millions on the canvas (1600x902 at 1.8), as the page makes them
const dpr = 1.8, W = 1600, H = 902, NEW = !!process.env.NEW, OUT = NEW ? [2, 2, 2, 2, 1.5, 1.25, 1.1] : [2, 2, 2, 1.4, 1.25, 1.1, 1], K = [1, 0.85, 0.7, 0.55, 0.47, 0.4, 0.33];
const px = l => W * H * (1.5 * K[l]) ** 2 / 1e6, cv = l => W * H * Math.min(dpr, OUT[l]) ** 2 / 1e6;
// what a picture takes at full speed, fitted to what the laptop timed behind the loading card (27.7, 22.2, 18.05, 11.3): tri in millions
export const cost = (l, tri, c = NEW ? 0.9 : 1.47) => 0.9 + 1.1 * tri + (l < 3 ? 5.8 : 5.3) * px(l) * (0.75 + 0.28 * tri) + c * cv(l);
export function run(seed, segs, o = {}) {
  const store = {}, POST = { tri: 0 }, $ = () => ({ hidden: true }), lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), document = { hidden: false }; let running = true, changes = 0;
  const M = new Function('store', 'POST', '$', 'lerp', 'clamp', 'document', 'running', 'hook', code + '\nfunction applyQuality(){ CLK.m.length=CLK.s.length=0; CLK.ms=CLK.avg=0; QUAL.mr=0; hook(); }\nreturn {QUAL,CLK,qualityTick,clkTake};')(store, POST, $, lerp, clamp, document, running, () => { changes++; });
  const { QUAL: Q, CLK: C } = M, V = 1000 / 60, S = [0.31, 0.41, 0.56, 0.72, 0.88, 1]; let s = seed * 7919 + 12345; const u = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967295; }, g = () => (u() + u() + u() + u() - 2) * 1.22;
  C.on = o.clock !== false; C.seen = 6; C.shK = 0.5; Q.lvl = o.from ?? 3; Q.base = o.base ?? 3; Q.kept = -1; Q.clock = 0; if (o.bench) Q.bench = { ms: { 0: 27.7, 1: 22.2, 2: 18.05, 3: 11.3 } }; changes = 0;
  let t = 0, n = 0, sp = 5, top = 0, after = 0, dead = 0; const at = {}, steps = [], tot = { late: 0, n: 0, np: 0 }; let was = Q.lvl, spanT = 0, shd = false;
  for (const seg of segs) { const t1 = t + seg.s * 1000; let next = t + 200 + u() * 1000;
    while (t < t1) {
      const tri = seg.tri, x = cost(Q.lvl, tri, o.c) * (1 + 0.06 * g()), y = x / S[sp], own = seg.own * Math.exp(0.32 * g() * (seg.sp ?? 1)); let d = Math.ceil(Math.max(y, own + 1.5) / V - 1e-9) * V, hit = false;
      // a hitch: a long frame the page's own work does not explain, and some late ones after it
      if (seg.hit && t > next) { next = t + -Math.log(1 - u()) * 1000 / seg.hit; d = Math.ceil((30 + 60 * u() ** 2 * (seg.big ?? 1)) / V) * V; after = Math.floor(u() * 7); hit = true; } else if (after > 0) { after--; if (u() < 0.6) { d = Math.max(d, 2 * V); hit = true; } }
      top = Math.max(top, x); if (++n % 6 === 0) { while (sp < 5 && top / S[sp] > 0.95 * V) sp++; while (sp > 0 && top / S[sp - 1] < 0.85 * V) sp--; top = 0; }
      POST.tri = tri * 1e6; if (n % 21 === 0 && C.on) { if (M.clkTake.length > 2) M.clkTake(y * 0.62, y * 0.6, y * 0.1); else { shd = !shd; M.clkTake(y * (shd ? 1.24 : 1.14), shd); } }
      M.qualityTick(d, own, Math.min(own, 2)); t += d; at[Q.lvl] = (at[Q.lvl] || 0) + d; tot.n++; if (d > 1.5 * V) { tot.late++; if (!hit && own + 1.5 <= V) tot.np++; }
      if (Q.lvl !== was) { steps.push((t / 1000).toFixed(0) + ':' + was + '>' + Q.lvl); was = Q.lvl; } } }
  for (const k in at) at[k] = Math.round(at[k] / t * 100); return { at, steps, late: tot.late / tot.n, np: tot.np / tot.n, kept: store.v, lvl: Q.lvl, okG: Q.okG }; }
const SES = {
  // a new world: half a minute of loading hiccups, then a walk, a heavy view, a town, a spell of slow work, the open
  owner: [{ s: 30, own: 8, tri: 0.6, hit: 0.5, big: 3 }, { s: 30, own: 8.5, tri: 1.5, hit: 0.35 }, { s: 60, own: 6, tri: 0.35, hit: 0.05 }, { s: 30, own: 7, tri: 0.36, hit: 0.15, big: 8 }, { s: 60, own: 6.5, tri: 0.4, hit: 0.03 }, { s: 90, own: 17, tri: 0.65, hit: 0.08 }, { s: 60, own: 8.5, tri: 0.5, hit: 0.15 }],
  calm: [{ s: 20, own: 7, tri: 0.6, hit: 0.4 }, { s: 280, own: 6, tri: 0.5, hit: 0.03 }],
  heavy: [{ s: 20, own: 7, tri: 0.6, hit: 0.4 }, { s: 280, own: 8, tri: 1.75, hit: 0.08 }],
  town: [{ s: 20, own: 8, tri: 0.8, hit: 0.5 }, { s: 280, own: 12.5, tri: 1.3, hit: 0.2 }],
};
if (process.argv[1].endsWith('sim.mjs')) {
  console.log('a picture at full speed, ms, by size (0.5 M, 1.3 M, 1.75 M triangles):'); for (const t of [0.5, 1.3, 1.75]) console.log('  ', t, K.map((_, l) => cost(l, t).toFixed(1)).join('  '));
  for (const k in SES) for (const from of [3, 5]) { const A = {}; let late = 0, np = 0, ch = 0, ex; for (let i = 1; i <= seeds; i++) { const r = run(i, SES[k], { from, base: 3, bench: from === 3 }); for (const l in r.at) A[l] = (A[l] || 0) + r.at[l] / seeds; late += r.late / seeds; np += r.np / seeds; ch += r.steps.length / seeds; if (i === 1) ex = r; }
    console.log(k.padEnd(6), 'from', from, '| share at each size', JSON.stringify(Object.fromEntries(Object.entries(A).map(([l, v]) => [l, Math.round(v)]))), '| late %', (late * 100).toFixed(1), 'picture’s %', (np * 100).toFixed(2), '| changes', ch.toFixed(1), '|', ex.steps.join(' ')); } }
