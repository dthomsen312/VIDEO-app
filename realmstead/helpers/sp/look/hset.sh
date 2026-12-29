#!/bin/bash
# hset.sh <name> "<js>"... : pictures of your hands, two across
SP=/tmp/claude-0/s/077322899320/scratchpad; name=$1; shift; i=0; fs=()
for v in "$@"; do i=$((i+1)); f=$SP/look/_h$name$i.png; curl -s --data-binary "return $v" "http://127.0.0.1:8907/shot?n=1&dt=16&out=$f" | cut -c1-90 | grep -v '"errs":\[\]' ; fs+=($f); done
montage "${fs[@]}" -tile ${COLS:-2}x -geometry ${GEO:-900x506}+4+4 $SP/look/$name.png
