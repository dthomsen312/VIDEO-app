// The artist's people as they are drawn from afar (edits154): each body of the people pack (the script block "people-pack" in
// parts/orig.html) in about 1400 and about 520 triangles. First what can be seen of it from outside in a dozen poses, from 28
// ways round (what lies under the clothes is left out), then each part simplified on its own with meshoptimizer until the
// whole comes to the wanted count. The corners are the body's own, with their bones and weights; the picture is not (its
// seams are gone, nor the way each looks: see `turned`): bake.py lays the shape out afresh and paints it from the body as made.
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
// the head is worth more than its size: a face folded in where the nose was is what one sees of a person twenty metres off.
// To the simplifier it is two and a half times as big, growing from the neck up, so it keeps that much more of its form; and
// so are hands and forearms, thin things that it drew out into thorns
function headed(B,yN){ const o=Float32Array.from(B.pos);
  for(const s of ['_l','_r']){ const of=re=>B.names.map((n,i)=>re.test(n)&&n.endsWith(s)?i:-1).filter(i=>i>=0), H=new Set(of(/^(hand|thumb|index|middle|ring|pinky)/)), A=new Set(of(/^lowerarm/)), U=new Set(of(/^upperarm/)), by=S=>{ const l=[]; for(let i=0;i<B.n;i++){ let b=0; for(let k=1;k<4;k++) if(B.sw[i*4+k]>B.sw[i*4+b]) b=k; if(S.has(B.sj[i*4+b])) l.push(i); } return l; }, mid=l=>[0,1,2].map(c=>l.reduce((t,i)=>t+B.pos[i*3+c],0)/l.length);
    const h=by(H), a=by(A), u=by(U), hc=mid(h), ac=mid(a), uc=mid(u); for(const i of h) for(let c=0;c<3;c++) o[i*3+c]=hc[c]+(B.pos[i*3+c]-hc[c])*2;
    for(const [l,p,q,k] of [[a,ac,hc,2],[u,uc,ac,1.4]]){ let d=[0,1,2].map(c=>q[c]-p[c]); const n=Math.hypot(...d); d=d.map(v=>v/n); for(const i of l){ const v=[0,1,2].map(c=>B.pos[i*3+c]-p[c]), t=v[0]*d[0]+v[1]*d[1]+v[2]*d[2]; for(let c=0;c<3;c++) o[i*3+c]=p[c]+d[c]*t+(v[c]-d[c]*t)*k; } } }
  let sx=0,sz=0,n=0; for(let i=0;i<B.n;i++) if(B.pos[i*3+1]>yN+0.05){ sx+=B.pos[i*3]; sz+=B.pos[i*3+2]; n++; } sx/=n; sz/=n;
  for(let i=0;i<B.n;i++){ const y=B.pos[i*3+1], u=Math.min(1,Math.max(0,(y-yN+0.02)/0.09)), s=1+1.5*u*u*(3-2*u); o[i*3]=sx+(B.pos[i*3]-sx)*s; o[i*3+2]=sz+(B.pos[i*3+2]-sz)*s; if(y>yN) o[i*3+1]=yN+(y-yN)*s; } return o; }
// which way each corner of a plain shape looks, for the light on it: not as that one corner of the body looked (one from
// under the nose threw a dark smear over the whole cheek), but the mean of all of the body that lies nearest to it
function turned(B,high,low){ if(!low.length) return {}; const key=i=>B.pos[i*3].toFixed(4)+B.pos[i*3+1].toFixed(4)+B.pos[i*3+2].toFixed(4), at=new Map(), P=[], G=[], of=new Map();
  for(const i of low){ if(of.has(i)) continue; const q=key(i); let p=at.get(q); if(p===undefined){ p=P.length; at.set(q,p); P.push([B.pos[i*3],B.pos[i*3+1],B.pos[i*3+2]]); G.push([0,0,0]); } of.set(i,p); }
  const face=(a,b,c)=>{ const p=i=>[B.pos[i*3],B.pos[i*3+1],B.pos[i*3+2]], A=p(a),X=p(b),Y=p(c), u=[X[0]-A[0],X[1]-A[1],X[2]-A[2]], v=[Y[0]-A[0],Y[1]-A[1],Y[2]-A[2]]; return {n:[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],m:[0,1,2].map(k=>(A[k]+X[k]+Y[k])/3)}; }, unit=v=>{ const l=Math.hypot(...v)||1; return v.map(x=>x/l); };
  for(let t=0;t<low.length;t+=3){ const f=face(low[t],low[t+1],low[t+2]); for(let j=0;j<3;j++){ const g=G[of.get(low[t+j])]; for(let k=0;k<3;k++) g[k]+=f.n[k]; } } const U=G.map(unit), sum=P.map(()=>[0,0,0]), all=P.map(()=>0);
  for(let t=0;t<high.length;t+=3){ const f=face(high[t],high[t+1],high[t+2]), a=Math.hypot(...f.n); if(a<1e-10) continue; const n=unit([0,1,2].map(k=>B.nrm[high[t]*3+k]+B.nrm[high[t+1]*3+k]+B.nrm[high[t+2]*3+k])); let best=0, bd=1e9;
    for(let p=0;p<P.length;p++){ const dx=f.m[0]-P[p][0], dy=f.m[1]-P[p][1], dz=f.m[2]-P[p][2], u=U[p], d=(dx*dx+dy*dy+dz*dz+1e-5)*(1.7-(n[0]*u[0]+n[1]*u[1]+n[2]*u[2])); if(d<bd){ bd=d; best=p; } }
    for(let k=0;k<3;k++) sum[best][k]+=n[k]*a; all[best]+=a; }
  const o={}; for(const [i,p] of of){ const l=Math.hypot(...sum[p]); o[i]=(l>all[p]*0.25&&l>0?unit(unit(sum[p]).map((v,k)=>v*0.8+U[p][k]*0.2)):U[p]).map(v=>+v.toFixed(3)); } return o; }
await S.ready;
const P=readPack(join(dirname(fileURLToPath(import.meta.url)),'..','..','parts','orig.html')), C=clips(P), out={};
for(const k of ['peasant_m','peasant_f','soldier_m']){ const B=body(P,k), hit=seen(B,C), nt=B.idx.length/3;
  const showV=new Uint8Array(B.n); for(let t=0;t<nt;t++) if(hit[t]) for(let j=0;j<3;j++) showV[B.idx[t*3+j]]=1;
  const keep=t=>hit[t]||showV[B.idx[t*3]]&&showV[B.idx[t*3+1]]&&showV[B.idx[t*3+2]];
  const parts=B.groups.map(g=>{ const l=[]; for(let i=g.s;i<g.s+g.c;i+=3) if(keep(i/3)) l.push(B.idx[i],B.idx[i+1],B.idx[i+2]); return new Uint32Array(l); });
  const yN=k==='peasant_f'?1.5:1.55, W=headed(B,yN), heads=x=>{ let n=0; for(let i=0;i<x.length;i+=3) if(B.pos[x[i]*3+1]>yN) n++; return n; };
  const at=e=>parts.map((p,i)=>/Eye/.test(B.groups[i].k)||!p.length?[new Uint32Array(0),0]:S.simplifyWithAttributes(p,W,3,B.nrm,3,[0.06,0.06,0.06],null,0,e,['ErrorAbsolute','Prune','Permissive']));
  const lv=[1400,520].map(T=>{ let lo=0.0005,hi=0.4,best=null; for(let i=0;i<24;i++){ const e=Math.sqrt(lo*hi), r=at(e), c=r.reduce((a,x)=>a+x[0].length/3,0); if(c>T) lo=e; else { hi=e; best=[r,e,c]; } } console.log(k,T,'->',best[2],'error',best[1].toFixed(4),best[0].map(x=>x[0].length/3).join(' '),'heads',best[0].reduce((a,x)=>a+heads(x[0]),0)); return {e:best[1],g:best[0].map(x=>Array.from(x[0])),n:best[0].map((x,i)=>turned(B,parts[i],x[0]))}; });
  out[k]={pos:Array.from(B.pos,v=>+v.toFixed(5)),nrm:Array.from(B.nrm,v=>+v.toFixed(3)),uv:Array.from(B.uv,v=>+v.toFixed(5)),groups:B.groups.map(g=>g.k),tex:B.groups.map(g=>B.tex[g.t]||null),alt:B.groups.map(g=>(B.alt&&B.alt[g.t])||null),high:parts.map(p=>Array.from(p)),low:lv}; }
writeFileSync(process.argv[2],JSON.stringify(out));
