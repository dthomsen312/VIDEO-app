// within one house: which part comes out on both sides of another, both sides to be seen
const E=__E,T=THREE,R=realmstead,LV=__LV,W=__CW;const N=window.__IN={};
const seg=(ax,ay,az,bx,by,bz,B)=>{const dx=bx-ax,dy=by-ay,dz=bz-az;for(let k=0;k<B.length;k+=9){const x0=B[k],y0=B[k+1],z0=B[k+2],e1x=B[k+3]-x0,e1y=B[k+4]-y0,e1z=B[k+5]-z0,e2x=B[k+6]-x0,e2y=B[k+7]-y0,e2z=B[k+8]-z0,px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-12)continue;const f=1/det,sx=ax-x0,sy=ay-y0,sz=az-z0,u=f*(sx*px+sy*py+sz*pz);if(u<0||u>1)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=f*(dx*qx+dy*qy+dz*qz);if(v<0||u+v>1)continue;const t=f*(e2x*qx+e2y*qy+e2z*qz);if(t>=0&&t<=1)return true;}return false;};
// is a point inside a closed shape: the count of its faces on a slanted ray
const inside=(p,x,y,z)=>{const b=p.bx;if(x<b[0]||y<b[1]||z<b[2]||x>b[3]||y>b[4]||z>b[5])return false;const V=p.V,dx=0.3713,dy=0.8113,dz=0.4517;let n=0;for(let k=0;k<V.length;k+=9){const x0=V[k],y0=V[k+1],z0=V[k+2],e1x=V[k+3]-x0,e1y=V[k+4]-y0,e1z=V[k+5]-z0,e2x=V[k+6]-x0,e2y=V[k+7]-y0,e2z=V[k+8]-z0,px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-12)continue;const f=1/det,sx=x-x0,sy=y-y0,sz=z-z0,u=f*(sx*px+sy*py+sz*pz);if(u<0||u>1)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=f*(dx*qx+dy*qy+dz*qz);if(v<0||u+v>1)continue;if(f*(e2x*qx+e2y*qy+e2z*qz)>0)n++;}return(n&1)===1;};
N.inside=inside;
// points over a part's faces, a little out from them, each with its neighbours
const points=(p,st)=>{const V=p.V,P=[],key=new Map();for(let k=0;k<V.length;k+=9){const a=[V[k],V[k+1],V[k+2]],e1=[V[k+3]-a[0],V[k+4]-a[1],V[k+5]-a[2]],e2=[V[k+6]-a[0],V[k+7]-a[1],V[k+8]-a[2]],n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],L=Math.hypot(...n);if(L<1e-8)continue;const nn=n.map(v=>v/L),l1=Math.hypot(...e1),l2=Math.hypot(...e2),l3=Math.hypot(e2[0]-e1[0],e2[1]-e1[1],e2[2]-e1[2]),m=Math.min(40,Math.max(1,Math.ceil(Math.max(l1,l2,l3)/st)));for(let i=0;i<m;i++)for(let j=0;j<m-i;j++){const u=(i+1/3)/m,v=(j+1/3)/m;P.push([a[0]+e1[0]*u+e2[0]*v,a[1]+e1[1]*u+e2[1]*v,a[2]+e1[2]*u+e2[2]*v,nn[0],nn[1],nn[2],L/2/(m*m)*2]);}}return P;};
N.house=(h,o)=>{o=o||{};const own={parts:[],bx:[1e9,1e9,1e9,-1e9,-1e9,-1e9]};E('houseParts')(h,new T.Matrix4(),W.put(own),'#aa3333');const L=own.parts,st=o.st||0.07,D2=h.d/2,W2=h.w/2,res=[];
 // rays for sight: the game's walls and all from the eyes round the house
 const eyes=LV.eyes(h.w/2+0.6,h.d/2+0.6,LV.floors(h));
 const big=L.filter(p=>Math.max(p.bx[3]-p.bx[0],p.bx[4]-p.bx[1],p.bx[5]-p.bx[2])>0.5);
 const sight=(p,self)=>{const q=[p[0]+p[3]*0.006,p[1]+p[4]*0.006,p[2]+p[5]*0.006];let c=0;for(const e of eyes){const d=(e[0]-q[0])*p[3]+(e[1]-q[1])*p[4]+(e[2]-q[2])*p[5];if(d<0.05)continue;if(++c>26)return false;let hit=false;const lo=[0,1,2].map(i=>Math.min(e[i],q[i])),hi=[0,1,2].map(i=>Math.max(e[i],q[i]));for(const b of big){if([0,1,2].some(i=>b.bx[i]>hi[i]||b.bx[i+3]<lo[i]))continue;if(seg(q[0],q[1],q[2],e[0],e[1],e[2],b.V)){hit=true;break;}}if(!hit)return true;}return false;};
 for(let i=0;i<L.length;i++){const p=L[i],S=Math.max(p.bx[3]-p.bx[0],p.bx[4]-p.bx[1],p.bx[5]-p.bx[2]);if(S>3.4||S<0.05)continue;
  const Q=[];for(let j=0;j<L.length;j++){if(j===i)continue;const q=L[j];if([0,1,2].some(a=>q.bx[a]>p.bx[a+3]||q.bx[a+3]<p.bx[a]))continue;Q.push(j);}if(!Q.length)continue;
  let P=null,free=null;for(const j of Q){const q=L[j];// quick: does any edge cross at all
   if(!P){P=points(p,Math.max(0.03,Math.min(st,S/8)));if(P.length>2600)P=points(p,S/16);}
   const inn=P.map(v=>inside(q,v[0],v[1],v[2]));const nin=inn.filter(Boolean).length;
   // the faces' points not in q, joined to their near neighbours unless q stands between
   const idx=[];for(let k=0;k<P.length;k++)if(!inn[k])idx.push(k);if(!idx.length)continue;const step=Math.max(0.03,Math.min(st,S/8))*2.3,G=new Map(),K=(a,b,c)=>a*73856093^b*19349663^c*83492791,ce=v=>Math.floor(v/step);for(const k of idx){const v=P[k],kk=K(ce(v[0]),ce(v[1]),ce(v[2]));let l=G.get(kk);if(!l)G.set(kk,l=[]);l.push(k);}
   const par=new Int32Array(P.length).map((_,k)=>k),find=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a;};let cut=false;
   for(const k of idx){const v=P[k];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){const l=G.get(K(ce(v[0])+a,ce(v[1])+b,ce(v[2])+c));if(!l)continue;for(const m of l){if(m<=k)continue;const w=P[m];if(Math.hypot(v[0]-w[0],v[1]-w[1],v[2]-w[2])>step)continue;if(find(k)===find(m))continue;if(seg(v[0]-v[3]*0.001,v[1]-v[4]*0.001,v[2]-v[5]*0.001,w[0]-w[3]*0.001,w[1]-w[4]*0.001,w[2]-w[5]*0.001,q.V)){cut=true;continue;}par[find(k)]=find(m);}}}
   if(!cut&&!nin)continue;const C=new Map();for(const k of idx){const r=find(k);let l=C.get(r);if(!l)C.set(r,l=[]);l.push(k);}if(C.size<2)continue;
   if(!free){free=P.map(v=>{const x=v[0]+v[3]*0.004,y=v[1]+v[4]*0.004,z=v[2]+v[5]*0.004;for(const j2 of Q)if(inside(L[j2],x,y,z))return false;return true;});}
   const parts=[];for(const l of C.values()){const f=l.filter(k=>free[k]);if(!f.length)continue;let see=0,ex=null,n=0;for(let t=0;t<f.length&&n<14;t+=Math.max(1,Math.floor(f.length/14))){n++;if(sight(P[f[t]],i)){see++;ex=P[f[t]];}}if(see)parts.push({a:f.reduce((s,k)=>s+P[k][6],0)*see/n,ex});}
   if(parts.length>=2){parts.sort((a,b)=>b.a-a.a);res.push({p,q,n:parts.length,a:parts[1].a,ex:parts[1].ex});}
  }}
 return {res,n:L.length};};
return Object.keys(N);
