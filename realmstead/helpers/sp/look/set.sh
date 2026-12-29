#!/bin/bash
# several views on one bench, joined in one sheet: set.sh <port> <name> <js line>...   (each line returns after placing the player; O=house helper names at hand)
SP=/tmp/claude-0/s/077322899320/scratchpad; port=$1; name=$2; shift 2; i=0; fs=()
for v in "$@"; do i=$((i+1)); f=$SP/look/_$name$i.png; r=$(curl -s --data-binary "const R=realmstead,P=R.player; $v" "http://127.0.0.1:$port/shot?n=${N:-5}&dt=16&out=$f" | cut -c1-240); echo "$i $r" | sed 's/"errs".*//'; fs+=($f); done
convert "${fs[@]}" -resize 640x360 miff:- | montage - -tile ${COLS:-2}x -geometry +4+4 $SP/look/$name.png
