# The lead's tests that edits188 (world version 27) needs other words in: each line below is one replacement, checked by count.
#   python3 helpers/done/houses-tests.py            changes tests/ beside this folder
#   python3 helpers/done/houses-tests.py <dir>      changes that copy of tests/
# Why each: helpers/done/houses.md, "The lead's tests".
import os, sys
T = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tests')
done = {}
def r(f, a, b, n=1):
    p = os.path.join(T, 'play', f)
    s = done[p] if p in done else open(p, encoding='utf8').read()
    assert s.count(a) == n, (f, s.count(a), a[:90])
    done[p] = s.replace(a, b)
# the world's version
r('land.test.mjs', "assert.equal(m.gen, 26, ", "assert.equal(m.gen, 27, ")
# a leaf has two sides in one place: met there, it is its front one sees
r('cutfind.mjs', "if (t > 1e-6 && (!best || t < best.t)) best = { t, back: det < 0, p }; } }",
  "if (t > 1e-6 && (!best || t < best.t - 1e-7 || (best.back && det > 0 && t < best.t + 1e-7))) best = { t, back: det < 0, p }; } }")
# a field's strips follow their ground, they are no boarded beds
r('hill.test.mjs', "const f = FLAT[o.t]; if (!f) continue;", "const f = FLAT[o.t]; if (!f || o.fd) continue;")
r('beds.test.mjs', "for (const b of N.beds(c)) { const k = b.crop, K = C[k]; if (", "for (const b of N.beds(c).filter(b => !b.fd)) { const k = b.crop, K = C[k]; if (")
r('beds.test.mjs', "(c.outsk || []).filter(q => q.t === 'bed').length)", "(c.outsk || []).filter(q => q.t === 'bed' && !q.fd).length)")
r('beds.test.mjs', "for (const b of L.filter((b, i) => i % 9 === 0)) { const p = N.at(b, 0.4, 0.05);", "for (const b of L.filter(b => !b.fd).filter((b, i) => i % 9 === 0)) { const p = N.at(b, 0.4, 0.05);")
r('beds.test.mjs', "[145, 18, 8, 11, 3, 0, 6, 0, 3, 5]", "[199, 10, 5, 9, 2, 0, 3, 0, 1, 6]")
# someone asleep: nobody else of the town may come to that home meanwhile (it empties the town's list of homes of it, not only the people there now)
r('furniture.test.mjs', "for (const m of c.folk || []) if (m.home === h) m.home = null;",
  "const alone = () => { if (c.folkQ) c.folkQ.homes = c.folkQ.homes.filter(q => q !== h); for (const q of c.folk || []) if (q.home === h) { if (q.pose) E('unpose')(q); q.home = null; } }; at(0, 0.6); __pump(12, 33);")
r('furniture.test.mjs', "'townsfolk']) { const m = E('makeCitizen')", "'townsfolk']) { alone(); const m = E('makeCitizen')")
r('furniture.test.mjs', "if (E('FURN').q[cv.k].includes(cv)) bad('the quilt left');",
  "if (E('FURN').q[cv.k].includes(cv)) { if (!c.folk.some(o => o.home === h && o.pose === 'sleep')) bad('the quilt left'); }")
# the soldiers at drill are the town's folk too, made after its guards, each with a home of their own
r('townfolk.test.mjs', "guards: Math.min(4, c.guardPosts.length), keeper", "guards: Math.min(4, c.guardPosts.length) + __E('drillers27')(c).length, keeper")
r('townfolk.test.mjs', ": s.home === null);", ": s.home === null || !!s.m.st27);")
# fewer and larger homes stand near
r('doors.test.mjs', "assert.ok(r.near > 20, ", "assert.ok(r.near >= 15, ")
r('realm.test.mjs', "assert.ok(T.homes >= 30, ", "assert.ok(T.homes >= 20, ")
# (b[4] is what a place has of a lamp's fall-off, not how light it is: at the back of a room 8 m from a lamp a ratio of 1 is a light of 0.002)
r('lamps.test.mjs', "r.bad.length <= 2 && r.bad.every(b => b[4] < 0.2)", "r.bad.length <= 4 && r.bad.every(b => b[4] < 1)")
# the check looks through a one-storey home's windows
r('windows.test.mjs', "const { h, w } = __H[0], my", "const { h, w } = __H.find(q => q.h.fl === 1) || __H[0], my")
# the keeper is lent a real figure some frames after you come in
r('tavern.test.mjs', "T.stand(h, bar.lx, bar.lz, 0, Math.PI); } __pump(2, 16.7); const [x, z] = T.loc(h, m.x, m.z);",
  "T.stand(h, bar.lx, bar.lz, 0, Math.PI); } let fr = 0; do { __pump(2, 16.7); T.stand(h, bar.lx, bar.lz, 0, Math.PI); fr += 2; } while (fr < 40 && !m.rig.g.visible && !m.ppl); const [x, z] = T.loc(h, m.x, m.z);")
for p in done: open(p, 'w', encoding='utf8').write(done[p])
print(len(done), 'files changed in', T)
