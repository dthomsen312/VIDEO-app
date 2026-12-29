#!/bin/bash
# ry.sh <name> [port]: roof windows near and by night, sheds, a water butt at a jetty, a woodpile, barrels, a bench, the church's round end, a banner on a low house, an open door
SP=/tmp/claude-0/s/077322899320/scratchpad; port=${2:-8908}
H='const find=(x,z)=>{let b=null,m=1e9;for(const c of R.cities)for(const h of c.houses){const d=Math.hypot(h.x-x,h.z-z);if(d<m){m=d;b=h;}}return b;}; const up=async(h,lx,ly,lz,tx,ty,tz,o)=>{const p=__at3(h,lx,lz),q=__at3(h,tx,tz);return __eye(p[0],h.y+ly,p[1],q[0],h.y+ty,q[1],o||{t:0.3});}; const all=()=>R.cities.flatMap(c=>c.houses); const E=__E; const out=(k,f)=>{const L=[];for(const c of R.cities)for(const o of c.outsk||[])if(o.t===k){const g=E("houseBy")(o);if(!f||f(g,o))L.push([o,g]);}return L;}; const by=async(o,d,s,u,ty)=>{const cs=Math.cos(o.ry),sn=Math.sin(o.ry),x=o.x+s*cs+d*sn,z=o.z-s*sn+d*cs,g=R.groundAt(o.x,o.z);return __eye(x,g+u,z,o.x,g+ty,o.z,{t:0.3});}; '
N=${N:-5} COLS=2 bash $SP/look/set.sh $port $1 \
 "$H const h=all().filter(h=>h.kind==='house'&&h.fl===2&&E('dormersOf')(h).length===2&&!h.shop)[1], D=E('dormersOf')(h)[1]; return up(h,D.x+2.2,D.y+0.9,D.z+4.2,D.x,D.y+0.6,D.z);" \
 "$H const h=all().filter(h=>h.kind==='house'&&h.fl===2&&E('dormersOf')(h).length===2&&!h.shop)[1]; return up(h,3.5,1.8,h.d/2+11,0,5.4,0,{t:0.75});" \
 "$H const [o]=out('shed')[2]; return by(o,4.2,2.6,1.75,1.2);" \
 "$H const [o]=out('shed')[2]; return by(o,-3.6,-3.4,2.4,1.6);" \
 "$H const [o]=out('wbutt',h=>h&&h.style==='jetty'&&h.fl>1)[0]; return by(o,5.2,2.4,1.75,2.2);" \
 "$H const [o]=out('wbutt',h=>h&&h.fl===1)[3]; return by(o,3.2,1.6,1.75,1.5);" \
 "$H const [o]=out('woodpile')[4]; return by(o,3.0,1.8,1.75,0.6);" \
 "$H const [o]=out('barrels')[4]; return by(o,2.6,1.4,1.75,0.5);" \
 "$H const [o]=out('dbench')[4]; return by(o,2.6,1.4,1.75,0.4);" \
 "$H const h=all().find(h=>h.kind==='cathedral'); return up(h,9,2.4,-h.d/2-9,0,4.5,-h.d/2);" \
 "$H const h=all().filter(h=>h.kind==='house'&&h.fl===1&&h.banner&&h._ban&&!h.shop)[2]; return up(h,h._ban.x+2.2,1.75,h.d/2+4.2,h._ban.x*0.5,2.2,h.d/2);" \
 "$H const h=all().filter(h=>h.kind==='house'&&h.fl===1&&!h.shop&&E('houseDoor')(h))[7], D=E('houseDoor')(h); return up(h,D.dx-0.4,1.75,h.d/2+3.0,D.dx+0.5,1.3,h.d/2);"
