import { openGame } from '../open.mjs';
const { page, browser } = await openGame(process.argv[2]||'http://127.0.0.1:8624/', { seed: 4242 });
const r=await page.evaluate(()=>{ const E=window.__E, out={}; const F=E('FLORA'), G=E('GEO');
  for(const k of ['rock','rockB','rockC','rockD','log','clay','ice','cactus','bush','shroom','fiber']){ const L=F[k]||E('GLOD')[k]||[G[k]]; out[k]=L.map(g=>{ if(!g) return null; g.computeBoundingBox(); const b=g.boundingBox, n=(g.index?g.index.count:g.attributes.position.count)/3; return [n,g.attributes.position.array.constructor.name,g.attributes.position.normalized,[b.min.x,b.min.y,b.min.z].map(v=>+v.toFixed(2)),[b.max.x,b.max.y,b.max.z].map(v=>+v.toFixed(2)),Object.keys(g.attributes).join(',')]; }); }
  return out; });
for(const k in r) console.log(k,JSON.stringify(r[k]));
// every boulder and crag in the squares round some places: drawn reach against the circle
const q=await page.evaluate(()=>{ const E=window.__E, R=realmstead, V=new THREE.Vector3(), res=[]; const D=E('OBJ'), kinds={};
  const om=E('objMatrix'), mk=E('meshKey'), F=E('FLORA'), isR=E('isRock');
  let n=0; for(const c of E('chunks').values()){ if(!c.objs||!c.meshes) continue; for(const o of c.objs){ if(!o.alive||!(isR(o.t)||o.t===11)) continue; const g=F[mk(o)][0], m=om(o,'main').clone(), P=g.attributes.position; let mx=0, ymin=1e9, ymax=-1e9; const pts=[]; for(let i=0;i<P.count;i++){ V.fromBufferAttribute(P,i).applyMatrix4(m); pts.push([V.x-o.x,V.y,V.z-o.z]); }
      const ym=Math.max(...pts.map(p=>p[1])); const at=pts.filter(p=>p[1]>o.y+0.35); let far=0, near=1e9; const sect=new Array(16).fill(0); for(const p of at){ const d=Math.hypot(p[0],p[2]); far=Math.max(far,d); const a=Math.floor((Math.atan2(p[2],p[0])+Math.PI)/6.2832*16)%16; sect[a]=Math.max(sect[a],d); }
      const cr=D[o.t].col*o.s*1.15; const k=D[o.t].name+(o.crag?' crag':'')+(o.ore?' ore':''); const z=kinds[k]||(kinds[k]={n:0,s:[9,0],far:[9,0],cr:[9,0],top:[9,-9],over:0,under:0,smax:0}); z.n++; z.s=[Math.min(z.s[0],o.s),Math.max(z.s[1],o.s)]; const f=far/o.s; z.far=[Math.min(z.far[0],f),Math.max(z.far[1],f)]; z.cr=[Math.min(z.cr[0],cr/o.s),Math.max(z.cr[1],cr/o.s)]; const t=(ym-o.y)/o.s; z.top=[Math.min(z.top[0],t),Math.max(z.top[1],t)]; z.over+=sect.filter(d=>d>cr+0.25).length/16; z.under+=sect.filter(d=>d<cr-0.25).length/16; } }
  for(const k in kinds){ const z=kinds[k]; for(const q of ['s','far','cr','top']) z[q]=z[q].map(v=>+v.toFixed(2)); z.over=+(z.over/z.n).toFixed(2); z.under=+(z.under/z.n).toFixed(2); } return kinds; });
for(const k in q) console.log(k,JSON.stringify(q[k]));
await browser.close();
