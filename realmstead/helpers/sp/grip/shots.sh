#!/bin/bash
# shots.sh <name> "tool|opts|kind,time" ... : what your eyes see, cropped to the lower right two thirds
SP=/tmp/claude-0/s/077322899320/scratchpad; name=$1; shift; i=0; fs=()
for q in "$@"; do IFS='|' read -r t o k <<< "$q"; i=$((i+1)); f=$SP/look/_$name$i.png
if [ -n "$k" ]; then kd=${k%,*}; tm=${k#*,}; js="const H=__E('HANDS'),P=realmstead.player; await __hand('$t',$o); const R=realmstead,x=P.x,y=P.y,z=P.z,yaw=R.cam.yaw,pt=R.cam.pitch; for(let i=0;i<14;i++){ Object.assign(P,{x,y,z,vx:0,vy:0,vz:0,peakY:y,lpx:undefined}); R.cam.dist=0.01; R.cam.yaw=yaw; R.cam.pitch=pt; H.kind='$kd'; H.left=false; H.t=$tm-0.0167; H.sw=1; P.swing=0; __pump(1,16.7); } H.t=$tm-0.0167; return H.t;"; n=1; else js="return await __hand('$t',$o)"; n=2; fi
r=$(curl -s -m 200 --data-binary "$js" "http://127.0.0.1:8908/shot?n=$n&dt=16&out=$f" | cut -c1-160); echo "$i $t $k $r"; fs+=($f); done
convert "${fs[@]}" -crop 1100x880+900+244 +repage miff:- | montage - -tile ${COLS:-3}x -geometry ${G:-620x496}+3+3 $SP/look/$name.png
