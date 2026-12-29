import { openGame } from '../open.mjs';
const { page, browser } = await openGame(process.argv[2], {}); const errors=[];
await page.evaluate(() => {
    const R = realmstead, E = __E, OBJ = E('OBJ'), ray = new THREE.Raycaster(), V = (x, y, z) => new THREE.Vector3(x, y, z), mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); __pump(5); R.INTRO.on = false;
    const S = window.__S = {
      // the squares round a place, each thing in them numbered as it is when the square is drawn
      land(x, z, r) { const L = []; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const c = R.chunkAt(Math.floor(x / 48) + i, Math.floor(z / 48) + j); if (!c.meshes) { const n = {}; for (const o of c.objs) { const k = E('meshKey')(o); if (k) { o.mi = n[k] || 0; n[k] = o.mi + 1; } } } L.push(...c.objs.filter(o => o.alive)); } return L; },
      solid: o => !!(OBJ[o.t].col && OBJ[o.t].top),
      free(o) { return !R.cityOf(o.x, o.z, 30) && !R.structs.some(s => Math.hypot(s.x - o.x, s.z - o.z) < 24) && !E('featuresIn')(o.x - 14, o.x + 14, o.z - 14, o.z + 14).length && R.groundAt(o.x, o.z) > 0.6; },
      alone(o, L, d) { return S.free(o) && !L.some(q => q !== o && OBJ[q.t].col && Math.hypot(q.x - o.x, q.z - o.z) < d + q.s * 1.5); },
      // the stone as it is drawn
      mesh(o) { const m = new THREE.Mesh(E('GEO')[E('meshKey')(o)], mat); m.matrixAutoUpdate = false; m.matrix.copy(E('objMatrix')(o, 'main')); m.matrixWorld.copy(m.matrix); return m; },
      hits(m, p, d, far) { ray.set(p, d); ray.near = 0; ray.far = far || 60; return ray.intersectObject(m); },
      // is a point within the stone: most ways out of it end at the inner side of a face
      within(m, x, y, z) { let n = 0; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + 0.1, d = V(Math.sin(a), 0, Math.cos(a)), h = S.hits(m, V(x, y, z), d)[0]; if (h && h.face.normal.clone().transformDirection(m.matrixWorld).dot(d) > 0) n++; } return n >= 7; },
      // how near the stone comes to the middle of someone standing there, between the height they step over and their head
      near(m, x, y, z) { let b = 99; for (let h = 0.45; h <= 1.75; h += 0.1) for (let i = 0; i < 32; i++) { const a = i / 32 * 6.2832, q = S.hits(m, V(x, y + h, z), V(Math.sin(a), 0, Math.cos(a)), 6)[0]; if (q && q.distance < b) b = q.distance; } return b; },
      // the stone under someone's feet: its highest face not over their knee
      under(m, x, y, z) { let b = -1e9; for (const h of S.hits(m, V(x, y + 0.6, z), V(0, -1, 0), 40)) if (h.point.y > b) b = h.point.y; return b; },
      // you walk from (x0,z0) toward (x1,z1), a tenth of a metre at a time, by the game's own rule for what stops you
      walk(o, x0, z0, x1, z1) {
        const m = S.mesh(o), L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, e = R.player, was = [e.x, e.y, e.z], n = Math.ceil((L + 2) / 0.1); e.x = x0; e.z = z0; e.y = R.groundAt(x0, z0); let deep = 0, sunk = 0, still = 0, stop = null, at = 0;
        for (let i = 0; i < n; i++) { const px = e.x, pz = e.z; e.x += ux * 0.1; e.z += uz * 0.1; R.pushOut(e, true); const g = R.groundAt(e.x, e.z); e.y = Math.max(g, e.standTop > -1e8 ? e.standTop : -1e9);
          if (Math.hypot(e.x - o.x, e.z - o.z) < o.s * 1.9 + 0.6) { if (S.within(m, e.x, e.y + 0.9, e.z) || S.within(m, e.x, e.y + 1.4, e.z)) deep++; const u = S.under(m, e.x, e.y, e.z); if (u > e.y + 0.06 && u > g + 0.06) { sunk = Math.max(sunk, u - e.y); } }
          if (Math.hypot(e.x - px, e.z - pz) < 0.03) { if (++still > 4) { stop = { d: S.near(m, e.x, e.y, e.z), up: e.y - g }; break; } } else still = 0; at = i; }
        const ex = e.x, ez = e.z; [e.x, e.y, e.z] = was; return { deep, sunk: +sunk.toFixed(2), stop, along: +(((ex - x0) * ux + (ez - z0) * uz) / L).toFixed(2) }; },
      // one thing by itself: whatever else grows or lies near it put away while f looks at it
      only(o, L, f) { const A = L.filter(q => q !== o && OBJ[q.t].col && Math.hypot(q.x - o.x, q.z - o.z) < o.s * 3 + q.s * 1.5 + 8); for (const q of A) q.alive = false; try { return f(); } finally { for (const q of A) q.alive = true; } },
      say: o => OBJ[o.t].name + (o.crag ? ' (crag)' : '') + ' ' + o.s.toFixed(1) + ' at ' + o.x.toFixed(0) + ',' + o.z.toFixed(0) };
  });

const X=+process.argv[3], Z=+process.argv[4], A=JSON.parse(process.argv[5]);
const r=await page.evaluate(([X,Z,A])=>{ const S=__S, OBJ=__E('OBJ'), R=realmstead, L=S.land(X,Z,3), o=L.filter(o=>S.solid(o)&&Math.hypot(o.x-X,o.z-Z)<2.5)[0]; if(!o) return 'none of '+L.length; const out=[S.say(o)];
  S.only(o,L,()=>{ for(const i of A){ const a=i/12*6.2832+0.05, D=o.s*1.7+2, x0=o.x+Math.sin(a)*D, z0=o.z+Math.cos(a)*D, x1=o.x-Math.sin(a)*D*0.0, z1=o.z-Math.cos(a)*D*0.0; const m=S.mesh(o), l=Math.hypot(x1-x0,z1-z0), ux=(x1-x0)/l, uz=(z1-z0)/l, e=R.player, was=[e.x,e.y,e.z]; e.x=x0; e.z=z0; e.y=R.groundAt(x0,z0); const W=[]; let still=0;
    for(let n=0;n<Math.ceil((l*2+2)/0.1);n++){ const px=e.x,pz=e.z,py=e.y; e.x+=ux*0.1; e.z+=uz*0.1; R.pushOut(e,true); const g=R.groundAt(e.x,e.z); e.y=Math.max(g,e.standTop>-1e8?e.standTop:-1e9); const w1=S.within(m,e.x,e.y+0.9,e.z), w2=S.within(m,e.x,e.y+1.4,e.z), u=S.under(m,e.x,e.y,e.z); if(Math.hypot(e.x-px,e.z-pz)<0.03){ if(++still>4){ W.push('STOP '+S.near(m,e.x,e.y,e.z).toFixed(2)); break; } } else still=0;
      if(w1||w2||u>e.y+0.06||n%10===0) W.push([n,'at',((e.x-o.x)*-ux+(e.z-o.z)*-uz).toFixed(2),((e.x-o.x)*uz-(e.z-o.z)*ux).toFixed(2),'y',e.y.toFixed(2),'g',g.toFixed(2),'moved',Math.hypot(e.x-px,e.z-pz).toFixed(2),'in',+w1,+w2,'under',u>-1e8?(u-e.y).toFixed(2):'-'].join(' ')); }
    out.push({side:i,W}); [e.x,e.y,e.z]=was; } }); return out; },[X,Z,A]);
console.log(JSON.stringify(r,null,1).slice(0,9000)); await browser.close();
