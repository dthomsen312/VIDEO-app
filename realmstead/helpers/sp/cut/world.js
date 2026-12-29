// every town's things as whole owners (a house, a stall, a lamp ...) and which of them cut into each other
const E=__E,T=THREE,R=realmstead,gc=new Map();
const tri=g=>{let q=gc.get(g);if(q)return q;const P=g.attributes.position,ix=g.index?g.index.array:null,n=ix?ix.length:P.count,o=new Float64Array(n*3);for(let i=0;i<n;i++){const k=ix?ix[i]:i;o[i*3]=P.getX(k);o[i*3+1]=P.getY(k);o[i*3+2]=P.getZ(k);}gc.set(g,o);return o;};
const W=window.__CW={own:[]};
W.put=(o)=>(B,g,x,y,z,ry,sx,sy,sz,col,hid,rx)=>{Error.stackTraceLimit=6;const st=(new Error().stack||'').split('\n').slice(2).map(l=>(l.match(/:(\d+):(\d+)\)?$/)||[]).slice(1).join(':'));
 const m=new T.Matrix4().multiplyMatrices(B||new T.Matrix4(),E('TRS')(x,y,z,ry,sx,sy,sz,rx)),t=tri(g),e=m.elements,V=new Float64Array(t.length),bx=[1e9,1e9,1e9,-1e9,-1e9,-1e9];
 for(let i=0;i<t.length;i+=3)for(let a=0;a<3;a++){const v=e[a]*t[i]+e[4+a]*t[i+1]+e[8+a]*t[i+2]+e[12+a];V[i+a]=v;if(v<bx[a])bx[a]=v;if(v>bx[a+3])bx[a+3]=v;}
 const p={V,bx,c:typeof col==='string'?col:String(col),surf:E('PSURF'),at:st.find(q=>!/^(8188|8531):/.test(q))||st[0],g};o.parts.push(p);for(let a=0;a<3;a++){o.bx[a]=Math.min(o.bx[a],bx[a]);o.bx[a+3]=Math.max(o.bx[a+3],bx[a+3]);}return p;};
W.city=c=>{const L=[],at=(x,y,z,ry)=>E('TRS')(x,y,z,ry,1,1,1),mk=(k,n,x,z)=>{const o={k,n,x,z,parts:[],bx:[1e9,1e9,1e9,-1e9,-1e9,-1e9]};L.push(o);return o;};
 for(const h of c.houses){const o=mk('house',[h.kind,h.fl,h.style,h.shop||''].join(' '),h.x,h.z);o.h=h;E('houseParts')(h,at(h.x,h.y,h.z,h.ry),W.put(o),'#aa3333');}
 E('townNamed')(c);for(const s of c.stalls){const o=mk('stall',s.kind,s.x,s.z);E('stallParts')(s,at(s.x,s.y,s.z,s.ry),W.put(o));}
 if(c.well){const o=mk('well','',c.well.x,c.well.z);E('wellParts')(at(c.well.x,c.well.y,c.well.z,0),W.put(o));}
 for(const q of c.outsk||[]){const o=mk('out',q.t,q.x,q.z);o.o=q;E('outskirtParts')(q,at(q.x,R.groundAt(q.x,q.z),q.z,q.ry),W.put(o),'#aa3333');}
 const hash2=E('hash2');for(const d of c.decor||[]){const y=R.groundAt(d.x,d.z),h=hash2(Math.round(d.x*5),Math.round(d.z*5),77);if(d.k==='lamp'){const o=mk('lamp','',d.x,d.z);E('lampParts')(at(d.x,y,d.z,E('lampAng')(c,d,h*6.28)),W.put(o),[]);}}
 const wo=mk('wall','',c.x,c.z);E('wallParts')(c,W.put(wo),'#aa3333',at);
 // the wall by its parts: each an owner of its own, so that near things are found quickly
 L.pop();for(const p of wo.parts){const o={k:'wall',n:p.at,x:(p.bx[0]+p.bx[3])/2,z:(p.bx[2]+p.bx[5])/2,parts:[p],bx:p.bx};L.push(o);}
 return L;};
const seg=(A,i,j,B,k,out)=>{ // does the edge i-j of A cross triangle k of B?
 const ax=A[i],ay=A[i+1],az=A[i+2],dx=A[j]-ax,dy=A[j+1]-ay,dz=A[j+2]-az,x0=B[k],y0=B[k+1],z0=B[k+2],e1x=B[k+3]-x0,e1y=B[k+4]-y0,e1z=B[k+5]-z0,e2x=B[k+6]-x0,e2y=B[k+7]-y0,e2z=B[k+8]-z0,px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-12)return false;const f=1/det,sx=ax-x0,sy=ay-y0,sz=az-z0,u=f*(sx*px+sy*py+sz*pz);if(u<0||u>1)return false;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=f*(dx*qx+dy*qy+dz*qz);if(v<0||u+v>1)return false;const t=f*(e2x*qx+e2y*qy+e2z*qz);if(t<=0||t>=1)return false;out.push([ax+dx*t,ay+dy*t,az+dz*t]);return true;};
W.cross=(a,b)=>{const lo=[0,1,2].map(i=>Math.max(a.bx[i],b.bx[i])),hi=[0,1,2].map(i=>Math.min(a.bx[i+3],b.bx[i+3]));if(lo.some((v,i)=>v>hi[i]))return null;
 const pick=o=>o.parts.filter(p=>[0,1,2].every(i=>p.bx[i]<=hi[i]&&p.bx[i+3]>=lo[i]));const A=pick(a),B=pick(b),res=new Map();
 for(const p of A)for(const q of B){if(![0,1,2].every(i=>p.bx[i]<=q.bx[i+3]&&p.bx[i+3]>=q.bx[i]))continue;const l2=[0,1,2].map(i=>Math.max(p.bx[i],q.bx[i])-1e-6),h2=[0,1,2].map(i=>Math.min(p.bx[i+3],q.bx[i+3])+1e-6);
  const near=V=>{const r=[];for(let k=0;k<V.length;k+=9){let ok=true;for(let i=0;i<3&&ok;i++){const mn=Math.min(V[k+i],V[k+3+i],V[k+6+i]),mx=Math.max(V[k+i],V[k+3+i],V[k+6+i]);if(mn>h2[i]||mx<l2[i])ok=false;}if(ok)r.push(k);}return r;};
  const X=near(p.V),Y=near(q.V),out=[];if(X.length*Y.length>400000)continue;for(const i of X)for(const j of Y){for(const[s,t]of[[0,3],[3,6],[6,0]]){seg(p.V,i+s,i+t,q.V,j,out);seg(q.V,j+s,j+t,p.V,i,out);}if(out.length>400)break;}
  if(out.length){const bb=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const o of out)for(let i=0;i<3;i++){bb[i]=Math.min(bb[i],o[i]);bb[i+3]=Math.max(bb[i+3],o[i]);}const key=p.at+'|'+q.at;const len=Math.hypot(bb[3]-bb[0],bb[4]-bb[1],bb[5]-bb[2]);const r=res.get(key);if(!r||r.len<len)res.set(key,{p,q,len,at:[(bb[0]+bb[3])/2,(bb[1]+bb[4])/2,(bb[2]+bb[5])/2]});}}
 return res.size?[...res.values()].sort((x,y)=>y.len-x.len):null;};
W.all=()=>{const out=[];R.cities.forEach((c,ci)=>{const L=W.city(c),G=new Map(),cs=12;L.forEach((o,i)=>{for(let a=Math.floor(o.bx[0]/cs);a<=Math.floor(o.bx[3]/cs);a++)for(let b=Math.floor(o.bx[2]/cs);b<=Math.floor(o.bx[5]/cs);b++){const k=a*100003+b;let l=G.get(k);if(!l)G.set(k,l=[]);l.push(i);}});
  const seen=new Set();for(const l of G.values())for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=Math.min(l[i],l[j]),b=Math.max(l[i],l[j]),k=a*1e6+b;if(seen.has(k))continue;seen.add(k);const A=L[a],B=L[b];if(A.k==='wall'&&B.k==='wall')continue;const r=W.cross(A,B);if(r)out.push({ci,A,B,r});}});W.out=out;return out;};
const t0=performance.now(),out=W.all(),kinds={};for(const o of out){const k=[o.A.k+(o.A.k==='house'?'':' '+(o.A.k==='wall'?'':o.A.n)),o.B.k+(o.B.k==='house'?'':' '+(o.B.k==='wall'?'':o.B.n))].sort().join(' x ');(kinds[k]=kinds[k]||[]).push(o);}
const r2=v=>+v.toFixed(2);
return {ms:Math.round(performance.now()-t0),pairs:out.length,kinds:Object.entries(kinds).sort((a,b)=>b[1].length-a[1].length).map(([k,l])=>k+': '+l.length+' longest '+r2(Math.max(...l.map(o=>o.r[0].len))))};
