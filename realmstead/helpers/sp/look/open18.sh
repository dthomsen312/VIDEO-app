#!/bin/bash
# open17.sh [dsf]: a bench on c18 with the house, shop and pick helpers
SP=/tmp/claude-0/s/077322899320/scratchpad; curl -s -m 3 http://127.0.0.1:8908/quit >/dev/null 2>&1; sleep 1
(DSF=${1:-2} bash $SP/look/up.sh http://127.0.0.1:${2:-8598}/ 8908 1000 562 > $SP/look/up8908.log 2>&1 &)
for i in $(seq 1 90); do curl -s -m 2 --data 'return 1' http://127.0.0.1:8908/eval 2>/dev/null | grep -q '"r"' && break; sleep 1; done
for f in house out shop pick; do curl -s --data-binary @$SP/look/$f.js http://127.0.0.1:8908/eval | cut -c1-120; echo; done
curl -s --data-binary @/tmp/claude-0/s/077322899320/scratchpad/cut/cw.js http://127.0.0.1:8908/eval | cut -c1-80
