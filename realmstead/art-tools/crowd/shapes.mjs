// The artist's people as they are drawn from afar (edits154): each body of the people pack (the script block "people-pack" in
// parts/orig.html) in about 900 and about 300 triangles. First what can be seen of it from outside in a dozen poses, from 28
// ways round (what lies under the clothes is left out), then each part simplified on its own with meshoptimizer until the
// whole comes to the wanted count. The corners are the body's own, with their bones and weights; the picture is not (its
// seams are gone): bake.py lays the shape out afresh and paints it from the body as made.
// Run: cd realmstead/art-tools && npm i && node crowd/shapes.mjs <a folder>/shapes.json
//      then python -I crowd/bake.py <that file> <an out folder>  (Blender as a Python module, numpy, scipy, pillow)
//      and copy crowd.json and crowd.webp from the out folder to public/art/
import { MeshoptSimplifier as S } from 'meshoptimizer';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { readPack, body, clips, pose, skin } from './pack.mjs';
const POSES=[['Idle_Loop',0],['Walk_Loop',0],['Walk_Loop',8],['Walk_Loop',16],['Walk_Loop',24],['Jog_Fwd_Loop',5],['Jog_Fwd_Loop',15],['Farm_Harvest',20],['Farm_Harvest',45],['Sitting_Idle_Loop',0],['Idle_FoldArms_Loop',10],['Idle_Talking_Loop',20]];
// which triangles show from outside, in any of the poses, from 26 ways round
function seen(B,C,poses=POSES){ const nt=B.idx.length/3, hit=new Uint32Array(nt), R=420, dirs=[]; for(const e of [-0.35,0.1,0.55,1.2]) for(let a=0;a<(e>1?4:8);a++){ const t=a/(e>1?4:8)*Math.PI*2+e; dirs.push([Math.cos(e)*Math.sin(t),Math.sin(e),Math.cos(e)*Math.cos(t)]); }
  for(const [cn,f] of poses){ const Q=skin(B,pose(B,C[cn],f)); for(const d of dirs){ const z=new Float32Array(R*R).fill(-1e9), id=new Int32Array(R*R).fill(-1);
      let r=[d[2],0,-d[0]]; const rl=Math.hypot(...r); r=r.map(v=>v/rl); const u=[d[1]*r[2]-d[2]*r[1],d[2]*r[0]-d[0]*r[2],d[0]*r[1]-d[1]*r[0]], s=R/2.1, sx=new Float32Array(B.n), sy=new Float32Array(B.n), sz=new Float32Array(B.n);
      for(let i=0;i<B.n;i++){ const x=Q[i*3],y=Q[i*3+1]-0.9,q=Q[i*3+2]; sx[i]=(x*r[0]+y*r[1]+q*r[2])*s+R/2; sy[i]=(x*u[0]+y*u[1]+q*u[2])*s+R/2; sz[i]=x*d[0]+y*d[1]+q*d[2]; }
      for(let t=0;t<nt;t++){ const a=B.idx[t*3],b=B.idx[t*3+1],c=B.idx[t*3+2], ax=sx[a],ay=sy[a],bx=sx[b],by=sy[b],cx=sx[c],cy=sy[c], A=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax); if(Math.abs(A)<1e-9) continue; if(A<0) continue;   // (its back: not drawn)
        const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-0.5)),x1=Math.min(R-1,Math.floor(Math.max(ax,bx,cx)-0.5)),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-0.5)),y1=Math.min(R-1,Math.floor(Math.max(ay,by,cy)-0.5));
        for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const px=x+0.5,py=y+0.5, w0=((bx-px)*(cy-py)-(by-py)*(cx-px))/A, w1=((cx-px)*(ay-py)-(cy-py)*(ax-px))/A, w2=1-w0-w1; if(w0<0||w1<0||w2<0) continue; const zz=w0*sz[a]+w1*sz[b]+w2*sz[c]; if(zz>z[y*R+x]){ z[y*R+x]=zz; id[y*R+x]=t; } } }
      for(let i=0;i<R*R;i++) if(id[i]>=0) hit[id[i]]++; } }
  return hit; }
await S.ready;
const P=readPack(join(dirname(fileURLToPath(import.meta.url)),'..','..','parts','orig.html')), C=clips(P), out={};
for(const k of ['peasant_m','peasant_f','soldier_m']){ const B=body(P,k), hit=seen(B,C), nt=B.idx.length/3;
  const showV=new Uint8Array(B.n); for(let t=0;t<nt;t++) if(hit[t]) for(let j=0;j<3;j++) showV[B.idx[t*3+j]]=1;
  const keep=t=>hit[t]||showV[B.idx[t*3]]&&showV[B.idx[t*3+1]]&&showV[B.idx[t*3+2]];
  const parts=B.groups.map(g=>{ const l=[]; for(let i=g.s;i<g.s+g.c;i+=3) if(keep(i/3)) l.push(B.idx[i],B.idx[i+1],B.idx[i+2]); return new Uint32Array(l); });
  const at=e=>parts.map((p,i)=>/Eye/.test(B.groups[i].k)||!p.length?[new Uint32Array(0),0]:S.simplifyWithAttributes(p,B.pos,3,B.nrm,3,[0.06,0.06,0.06],null,0,e,['ErrorAbsolute','Prune','Permissive']));
  const lv=[900,300].map(T=>{ let lo=0.0005,hi=0.4,best=null; for(let i=0;i<24;i++){ const e=Math.sqrt(lo*hi), r=at(e), c=r.reduce((a,x)=>a+x[0].length/3,0); if(c>T) lo=e; else { hi=e; best=[r,e,c]; } } console.log(k,T,'->',best[2],'error',best[1].toFixed(4),best[0].map(x=>x[0].length/3).join(' ')); return {e:best[1],g:best[0].map(x=>Array.from(x[0]))}; });
  out[k]={pos:Array.from(B.pos,v=>+v.toFixed(5)),nrm:Array.from(B.nrm,v=>+v.toFixed(3)),uv:Array.from(B.uv,v=>+v.toFixed(5)),groups:B.groups.map(g=>g.k),tex:B.groups.map(g=>B.tex[g.t]||null),alt:B.groups.map(g=>(B.alt&&B.alt[g.t])||null),high:parts.map(p=>Array.from(p)),low:lv}; }
writeFileSync(process.argv[2],JSON.stringify(out));
