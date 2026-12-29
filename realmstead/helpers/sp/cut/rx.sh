#!/bin/bash
# rx.sh <name> [port]: closer looks at the new pieces: rafters' feet, ridge, straw cap, wing, corner, door
SP=/tmp/claude-0/s/077322899320/scratchpad; port=${2:-8908}
H='const find=(x,z)=>{let b=null,m=1e9;for(const c of R.cities)for(const h of c.houses){const d=Math.hypot(h.x-x,h.z-z);if(d<m){m=d;b=h;}}return b;}; const up=async(x,z,lx,ly,lz,tx,ty,tz,o)=>{const h=find(x,z),p=__at3(h,lx,lz),q=__at3(h,tx,tz);return __eye(p[0],h.y+ly,p[1],q[0],h.y+ty,q[1],o||{t:0.3});}; const wg=(k)=>{const L=[];for(const c of R.cities)for(const h of c.houses)if(h.wing&&h.kind==="house"&&!__E("isThatchC")(__E("roofColor")(h,"#aa3333"))===!k)L.push(h);return L;}; '
N=${N:-5} COLS=2 bash $SP/look/set.sh $port $1 \
 "$H const h=wg(0)[2]; return up(h.x,h.z,h.w/2+6.4,2.4,h.d/2+3.4,h.w/2+1,2.2,-0.6);" \
 "$H const h=wg(1)[1]; return up(h.x,h.z,h.w/2+6.4,2.4,h.d/2+3.4,h.w/2+1,2.2,-0.6);" \
 "$H return up(-166.6,862.34,5.2,6.6,3.8,1.4,6.0,0);" \
 "$H return up(-232.4,1123.08,3.2,6.9,3.4,0.6,6.0,0);" \
 "$H return up(432.06,-638.55,1.9,1.75,5.9,0,2.2,3.4);" \
 "$H return up(11.29,1141.48,-4.6,1.8,5.4,-3.4,2.6,3.2);" \
 "$H return up(11.29,1141.48,-5.2,5.0,5.6,-3.2,5.9,2.4);" \
 "$H const h=__homes({min:0,fl:1}).map(o=>o.h).find(h=>h.flowers&&!h.shop); return up(h.x,h.z,h.w*0.3+0.9,1.7,h.d/2+2.0,h.w*0.3,1.1,h.d/2);"
