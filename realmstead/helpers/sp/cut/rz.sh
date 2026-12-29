#!/bin/bash
# rz.sh <name> [port]: roof windows near and by night, sheds, a water butt at a jetty, a woodpile, barrels, a bench, the church's round end, a banner on a low house, an open door
SP=/tmp/claude-0/s/077322899320/scratchpad; port=${2:-8908}
H='const find=(x,z)=>{let b=null,m=1e9;for(const c of R.cities)for(const h of c.houses){const d=Math.hypot(h.x-x,h.z-z);if(d<m){m=d;b=h;}}return b;}; const up=async(h,lx,ly,lz,tx,ty,tz,o)=>{const p=__at3(h,lx,lz),q=__at3(h,tx,tz);return __eye(p[0],h.y+ly,p[1],q[0],h.y+ty,q[1],o||{t:0.3});}; const all=()=>R.cities.flatMap(c=>c.houses); const E=__E; const out=(k,f)=>{const L=[];for(const c of R.cities)for(const o of c.outsk||[])if(o.t===k){const g=E("houseBy")(o);if(!f||f(g,o))L.push([o,g]);}return L;}; const by=async(o,d,s,u,ty)=>{const cs=Math.cos(o.ry),sn=Math.sin(o.ry),x=o.x+s*cs+d*sn,z=o.z-s*sn+d*cs,g=R.groundAt(o.x,o.z);return __eye(x,g+u,z,o.x,g+ty,o.z,{t:0.3});}; '
N=${N:-5} COLS=2 bash $SP/look/set.sh $port $1 \
 "$H const h=all().find(h=>h.kind==='cathedral'); return up(h,-13,1.8,-h.d/2-13,0,5,-h.d/2);" \
 "$H const h=all().find(h=>h.kind==='cathedral'); return up(h,3.5,1.8,-h.d/2+7,0,4.2,-h.d/2);" \
 "$H const h=find(-190.28,1067.8), g=find(-199.66,1074.93); const x=(h.x+g.x)/2,z=(h.z+g.z)/2,a=Math.atan2(g.x-h.x,g.z-h.z)+Math.PI/2; return __eye(x+Math.sin(a)*11,h.y+3.2,z+Math.cos(a)*11,x,h.y+6,z,{t:0.3});" \
 "$H const h=find(-60.26,-1734.78), g=find(-66.85,-1744.72); const x=(h.x+g.x)/2,z=(h.z+g.z)/2,a=Math.atan2(g.x-h.x,g.z-h.z)+Math.PI/2; return __eye(x+Math.sin(a)*10,h.y+4,z+Math.cos(a)*10,x,h.y+4,z,{t:0.3});" \
 "$H const h=all().filter(h=>h.hall)[0]; return up(h,h.w/2+5,2.2,h.d/2+7,0,2,0);" \
 "$H const h=all().filter(h=>h.wing&&h.kind==='house')[3], W=E('wingOf')(h); return up(h,(W.x0+W.x1)/2+0.6,1.7,W.z1-0.7,(W.x0+W.x1)/2-0.2,1.3,W.z0+0.5);" \
 "$H let b=null; for(const c of R.cities) for(const d of c.decor||[]) if(d.k==='tree'||/tree/.test(d.k||'')) for(const h of c.houses){ const q=Math.hypot(d.x-h.x,d.z-h.z); if(h.kind==='house'&&q<h.d/2+2.6&&(!b||q<b[0])) b=[q,d,h]; } if(!b) return {none:R.cities.map(c=>[...new Set((c.decor||[]).map(d=>d.k))].join())}; const [,d,h]=b, a=Math.atan2(d.x-h.x,d.z-h.z)+0.9; return __eye(d.x+Math.sin(a)*8,h.y+1.8,d.z+Math.cos(a)*8,d.x,h.y+3.4,d.z,{t:0.3});" \
 "$H const h=find(-216.7,1130), p=[-212.4,1134.4]; return __eye(p[0],R.groundAt(p[0],p[1])+1.75,p[1],p[0]+Math.sin(-2.35)*10,R.groundAt(p[0],p[1])+3.2,p[1]+Math.cos(-2.35)*10,{t:0.42});"
