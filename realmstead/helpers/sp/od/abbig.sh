SP=/tmp/claude-0/s/077322899320/scratchpad; cd $SP/od
rm -f abbig.done; timeout 560 node ab_big.mjs http://127.0.0.1:8609/ 3 > ab_28b.txt 2>&1; timeout 560 node ab_big.mjs http://127.0.0.1:8610/ 3 > ab_29b.txt 2>&1; touch abbig.done
