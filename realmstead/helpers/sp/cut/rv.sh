#!/bin/bash
# rv.sh <name> [port]: eight views of roofs, eaves, gables, hoods and corners, the same places on any build
SP=/tmp/claude-0/s/077322899320/scratchpad; port=${2:-8908}
H='const find=(x,z)=>{let b=null,m=1e9;for(const c of R.cities)for(const h of c.houses){const d=Math.hypot(h.x-x,h.z-z);if(d<m){m=d;b=h;}}return b;}; const v=async(x,z,lx,lz,tx,ty,tz,o)=>{const h=find(x,z),p=__at3(h,lx,lz),q=__at3(h,tx,tz);return __eye(p[0],R.floorAt(p[0],h.y+1,p[1]),p[1],q[0],h.y+ty,q[1],o||{t:0.3});}; '
N=${N:-5} COLS=2 bash $SP/look/set.sh $port $1 \
 "$H return v(49.74,-1705.76,2.2,9.2,0,3.4,4);" \
 "$H return v(-232.4,1123.08,1.6,8.6,0.4,2.6,4);" \
 "$H return v(-232.4,1123.08,3.4,5.6,-1,2.9,4.4);" \
 "$H return v(-99.77,854.57,8.6,7.0,3.6,2.6,2);" \
 "$H return v(-26.81,-1701.82,-8.2,4.2,-3.2,2.8,0);" \
 "$H return v(432.06,-638.55,3.2,8.2,-0.5,2.6,3.6);" \
 "$H return v(-166.6,862.34,2.4,8.4,0.8,2.8,4);" \
 "$H return v(11.29,1141.48,-5.6,7.8,-2.6,3.4,3.6);"
