// The artist's heads end in an open neck a little above their clothes' collars (or a little outside them): seen close to, the
// cut edge shows as a zigzag. This moves the few corners that matter (edits155): the open edge of the neck goes down behind the
// collar, onto its inner wall, and borne by the cloth's own bones, so it stays there when the head turns; and whatever of the neck stood outside
// the collar comes inside it. The far shapes use the same corners, so they follow.
// Run: node art-tools/crowd/necks.mjs > parts/necks.js   (per body: corner, x, y, z in tenths of a millimetre, the cloth corner whose bones bear it or -1)
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { readPack, body } from './pack.mjs';
const P=readPack(join(dirname(fileURLToPath(import.meta.url)),'..','..','parts','orig.html')), out={}, DEG=Math.PI/180;
for(const k of ['peasant_m','peasant_f','soldier_m','ranger_m']){ const B=body(P,k), yN=k==='peasant_f'?1.5:1.55, cz=-0.032, at=i=>[B.pos[i*3],B.pos[i*3+1],B.pos[i*3+2]], id=i=>at(i).map(v=>Math.round(v*2e4)).join();
  // (the ranger's collar is the soldier's; the hood that lies round it is not measured)
  const W=k==='ranger_m'?body(P,'soldier_m'):B, skin=B.groups.filter(g=>/Superhero/.test(g.k)), T=[], C=[], tri=(Q,f)=>{ for(const g of Q.groups.filter(g=>/Peasant|Ranger/.test(g.k))) for(let q=g.s;q<g.s+g.c;q+=3){ const c=[0,1,2].map(e=>Q.idx[q+e]), t=c.map(i=>[Q.pos[i*3],Q.pos[i*3+1],Q.pos[i*3+2]]); if(t.some(p=>Math.abs(p[1]-yN)<0.13&&Math.hypot(p[0],p[2]-cz)<0.2)) f(t,c); } };
  tri(W,t=>T.push(t)); tri(B,(t,c)=>C.push(...c));
  // the cloth met on the way out from the middle of the neck, at a height and an angle
  const wall=(a,y)=>{ const dx=Math.sin(a), dz=Math.cos(a); let best=9; for(const [p,q,r] of T){ if((p[1]<y&&q[1]<y&&r[1]<y)||(p[1]>y&&q[1]>y&&r[1]>y)) continue; const e1=[q[0]-p[0],q[1]-p[1],q[2]-p[2]], e2=[r[0]-p[0],r[1]-p[1],r[2]-p[2]], h=[-dz*e2[1],dz*e2[0]-dx*e2[2],dx*e2[1]], d=e1[0]*h[0]+e1[1]*h[1]+e1[2]*h[2]; if(Math.abs(d)<1e-12) continue; const s=[-p[0],y-p[1],cz-p[2]], u=(s[0]*h[0]+s[1]*h[1]+s[2]*h[2])/d; if(u<0||u>1) continue; const c=[s[1]*e1[2]-s[2]*e1[1],s[2]*e1[0]-s[0]*e1[2],s[0]*e1[1]-s[1]*e1[0]], v=(dx*c[0]+dz*c[2])/d; if(v<0||u+v>1) continue; const t=(e2[0]*c[0]+e2[1]*c[1]+e2[2]*c[2])/d; if(t>0.005&&t<best) best=t; } return best<9?best:null; };
  const TOP=[]; for(let i=0;i<120;i++){ const a=i*3*DEG; let y=yN-0.085, last=null, miss=0; for(;y<yN+0.075;y+=0.002){ const r=wall(a,y); if(r!==null&&r<0.128){ last=[y,r]; miss=0; } else if(last&&++miss>4) break; } TOP.push(last); }
  const deg=a=>((Math.round(a/DEG/3)%120)+120)%120, top=a=>TOP[deg(a)], low=a=>{ let m=9; for(let i=-4;i<=4;i++){ const t=TOP[(deg(a)+i+120)%120]; if(t) m=Math.min(m,t[0]); } return m; };
  // the neck's open edge
  const n=new Map(), first=new Map(); for(const g of skin) for(let q=g.s;q<g.s+g.c;q+=3) for(let e=0;e<3;e++){ const a=B.idx[q+e], b=B.idx[q+(e+1)%3], ka=id(a), kb=id(b); if(ka===kb) continue; const key=ka<kb?ka+'|'+kb:kb+'|'+ka; n.set(key,(n.get(key)||0)+1); } const edge=new Set(); for(const [q,c] of n) if(c===1) for(const p of q.split('|')) edge.add(p);
  const near=p=>Math.abs(p[1]-yN)<0.075&&Math.hypot(p[0],p[2]-cz)<0.15, L=[], done=new Set(); let e0=0, m0=0, dmax=0;
  for(const g of skin) for(let q=g.s;q<g.s+g.c;q++){ const i=B.idx[q]; if(done.has(i)) continue; done.add(i); const p=at(i); if(!near(p)) continue; const a=Math.atan2(p[0],p[2]-cz), r=Math.hypot(p[0],p[2]-cz), t=top(a); if(!t) continue; let y=p[1], R=r, src=-1;
    if(edge.has(id(i))&&Math.abs(p[1]-yN)<0.03){ y=low(a)-0.024; const w=wall(a,y); R=Math.min(w===null?9:w,t[1])-0.006; let bd=9; const x=R*Math.sin(a), z=cz+R*Math.cos(a); for(const c of C){ const o=at(c), d=Math.hypot(o[0]-x,o[1]-y,o[2]-z); if(d<bd){ bd=d; src=c; } } e0++; }
    else { const w=y<t[0]?wall(a,y):null, lim=w!==null?w-0.005:t[1]-0.005+Math.max(0,y-t[0])*1.6; if(R<=lim) continue; R=lim; m0++; }
    const v=[R*Math.sin(a),y,cz+R*Math.cos(a)]; dmax=Math.max(dmax,Math.hypot(v[0]-p[0],v[1]-p[1],v[2]-p[2])); L.push(i,...v.map(x=>Math.round(x*1e4)),src); }
  out[k]=L; console.error(k,'cloth',T.length,'edge',e0,'inside',m0,'furthest',(dmax*1000).toFixed(1)+' mm','top',TOP.filter((q,i)=>i%10===0).map(q=>q&&q.map(v=>v.toFixed(3)).join('/')).join(' ')); }
console.log('// (made by art-tools/crowd/necks.mjs: where the open edge of each neck goes, behind the collar)\nconst NECKS='+JSON.stringify(out)+';\nfunction neckSet(){ for(const k in NECKS){ const B=PEOPLE.bodies[k]; if(!B) continue; const N=NECKS[k], g=B.geo.attributes, p=g.position.array, j=g.skinIndex.array, w=g.skinWeight.array; for(let i=0;i<N.length;i+=5){ const a=N[i], s=N[i+4]; for(let e=0;e<3;e++) p[a*3+e]=N[i+1+e]/1e4; if(s>=0) for(let e=0;e<4;e++){ j[a*4+e]=j[s*4+e]; w[a*4+e]=w[s*4+e]; } } } }');
