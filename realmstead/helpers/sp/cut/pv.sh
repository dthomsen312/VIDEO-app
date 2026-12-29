#!/bin/bash
# pv.sh <name> "x,z,ex,ez,ty[,up]" ...: looks from (ex,ez) at (x,ty,z) (heights over the ground)
SP=/tmp/claude-0/s/077322899320/scratchpad; name=$1; shift; a=()
for v in "$@"; do a+=("const [x,z,ex,ez,ty,up]=[$v,0,0].slice(0,6); return __eye(ex,R.groundAt(ex,ez)+0.05+(up||0),ez,x,R.groundAt(x,z)+ty,z,{t:0.3});"); done
N=${N:-5} COLS=${COLS:-2} bash $SP/look/set.sh ${PORT:-8908} $name "${a[@]}"
