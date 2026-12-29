#!/bin/bash
# shot.sh <bench port> <out.png> "<js>" [frames, 5]: runs the js in the page (async; R=realmstead, P=R.player, E=__E are there), draws, saves the picture (1000 x 562)
SP=/tmp/claude-0/s/077322899320/scratchpad; bash $SP/h/slot.sh curl -s -m 280 --data-binary "const R=realmstead,P=R.player,E=__E; $3" "http://127.0.0.1:$1/shot?n=${4:-5}&dt=16&out=$2" | cut -c1-900
