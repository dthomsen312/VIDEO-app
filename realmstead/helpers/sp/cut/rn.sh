#!/bin/bash
# rn.sh <name> [port]: near views of a roof's skin, eave, verge and hood
SP=/tmp/claude-0/s/077322899320/scratchpad; port=${2:-8908}
H='const find=(x,z)=>{let b=null,m=1e9;for(const c of R.cities)for(const h of c.houses){const d=Math.hypot(h.x-x,h.z-z);if(d<m){m=d;b=h;}}return b;}; const up=async(x,z,lx,ly,lz,tx,ty,tz,o)=>{const h=find(x,z),p=__at3(h,lx,lz),q=__at3(h,tx,tz);return __eye(p[0],h.y+ly,p[1],q[0],h.y+ty,q[1],o||{t:0.3});}; '
N=${N:-5} COLS=2 bash $SP/look/set.sh $port $1 \
 "$H return up(-232.4,1123.08,1.0,4.6,6.6,0,4.6,1.5);" \
 "$H return up(-232.4,1123.08,3.6,1.9,5.4,1.4,2.8,3.9);" \
 "$H return up(432.06,-638.55,2.0,1.9,5.4,0.6,2.8,3.6);" \
 "$H return up(-166.6,862.34,0.6,1.9,6.2,0.9,2.9,4.2);"
