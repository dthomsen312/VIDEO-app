// the people pack read in node: bodies, bones, clips, and a body's corners in any clip at any moment
import { readFileSync } from 'node:fs';
const b64=(s,T)=>{ const buf=Buffer.from(s,'base64'), ab=new ArrayBuffer(buf.length); new Uint8Array(ab).set(buf); return T===Uint8Array?new Uint8Array(ab):new T(ab); };
export function readPack(orig){ const html=readFileSync(orig,'utf8'); return JSON.parse(html.slice(html.indexOf('/*PACK*/')+8,html.indexOf('/*END PACK*/'))); }
// 4x4 column-major helpers
export const mul=(a,b)=>{ const o=new Float64Array(16); for(let c=0;c<4;c++) for(let r=0;r<4;r++){ let s=0; for(let k=0;k<4;k++) s+=a[k*4+r]*b[c*4+k]; o[c*4+r]=s; } return o; };
export const trs=(p,q,s)=>{ const [x,y,z,w]=q, x2=x+x,y2=y+y,z2=z+z,xx=x*x2,xy=x*y2,xz=x*z2,yy=y*y2,yz=y*z2,zz=z*z2,wx=w*x2,wy=w*y2,wz=w*z2;
  return Float64Array.of((1-yy-zz)*s[0],(xy+wz)*s[0],(xz-wy)*s[0],0,(xy-wz)*s[1],(1-xx-zz)*s[1],(yz+wx)*s[1],0,(xz+wy)*s[2],(yz-wx)*s[2],(1-xx-yy)*s[2],0,p[0],p[1],p[2],1); };
export function body(P,k){ const b=P.bodies[k], n=b.nv, Pq=b64(b.pos,Uint16Array), N=b64(b.nrm,Int8Array), U=b64(b.uv,Uint16Array), pos=new Float32Array(n*3), nrm=new Float32Array(n*3), uv=new Float32Array(n*2);
  for(let i=0;i<n;i++){ for(let j=0;j<3;j++){ pos[i*3+j]=b.plo[j]+Pq[i*3+j]*b.psc[j]; nrm[i*3+j]=N[i*3+j]/127; } for(let j=0;j<2;j++) uv[i*2+j]=b.ulo[j]+U[i*2+j]*b.usc[j]; }
  const S=b.skel, ibm=b64(S.ibm,Float32Array);
  return {k,n,pos,nrm,uv,sj:b64(b.sj,Uint8Array),sw:b64(b.sw,Uint8Array),idx:b64(b.idx,b.i32?Uint32Array:Uint16Array),groups:b.groups,tex:b.tex,alt:b.alt,names:S.names,par:S.par,rest:S.rest,arm:Float64Array.from(S.arm),ibm:S.names.map((x,i)=>Float64Array.from(ibm.subarray(i*16,i*16+16)))}; }
export function clips(P){ const o={}; for(const c of P.clips){ const q=b64(c.q,Int16Array), tr=[]; let at=0; for(const [b,kind,nf] of c.tr){ const dim=kind?3:4, v=new Float32Array(nf*dim); for(let i=0;i<nf*dim;i++) v[i]=q[at++]/(kind?4096:32767); tr.push({b,kind,nf,v}); } o[c.n]={d:c.d,fps:c.fps,tr}; } return o; }
// each bone's matrix (its world matrix in the mesh's frame times its inverse bind) at frame f of a clip (null: at rest)
export function pose(B,C,f){ const n=B.names.length, L=B.rest.map(r=>[r.slice(0,3),r.slice(3,7),r.slice(7,10)]);
  if(C) for(const t of C.tr){ const i=t.nf===1?0:Math.min(t.nf-1,f), d=t.kind?3:4; L[t.b][t.kind?0:1]=Array.from(t.v.subarray(i*d,i*d+d)); }
  const W=[], M=[]; for(let i=0;i<n;i++){ const l=trs(...L[i]); W[i]=mul(B.par[i]>=0?W[B.par[i]]:B.arm,l); M[i]=mul(W[i],B.ibm[i]); } return M; }
export function skin(B,M){ const out=new Float32Array(B.n*3); for(let i=0;i<B.n;i++){ const x=B.pos[i*3],y=B.pos[i*3+1],z=B.pos[i*3+2]; let X=0,Y=0,Z=0,w=0; for(let k=0;k<4;k++){ const s=B.sw[i*4+k]; if(!s) continue; const m=M[B.sj[i*4+k]]; X+=s*(m[0]*x+m[4]*y+m[8]*z+m[12]); Y+=s*(m[1]*x+m[5]*y+m[9]*z+m[13]); Z+=s*(m[2]*x+m[6]*y+m[10]*z+m[14]); w+=s; } out[i*3]=X/w; out[i*3+1]=Y/w; out[i*3+2]=Z/w; } return out; }
