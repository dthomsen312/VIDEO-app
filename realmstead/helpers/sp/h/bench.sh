#!/bin/bash
# bench.sh <bench port> <site port> [dsf]: a page kept open on a build (seed 4242), with the helpers of the handbook on it. Close it: curl -s http://127.0.0.1:<bench port>/quit
SP=/tmp/claude-0/s/077322899320/scratchpad; curl -s -m 3 http://127.0.0.1:$1/quit >/dev/null 2>&1; sleep 0.5
bash $SP/h/slot.sh bash -c "DSF=${3:-1} bash $SP/look/up.sh http://127.0.0.1:$2/ $1 1000 562 > $SP/look/up$1.log 2>&1; for i in \$(seq 1 90); do curl -s -m 2 --data 'return 1' http://127.0.0.1:$1/eval 2>/dev/null | grep -q '\"r\"' && break; sleep 1; done"
for f in look/house look/out look/shop look/pick look/hand look/door look/tv look/eve cut/cw; do curl -s --data-binary @$SP/$f.js http://127.0.0.1:$1/eval > /dev/null; done; curl -s --data 'return "bench ready, build "+(window.realmstead?"up":"?")' http://127.0.0.1:$1/eval | cut -c1-200
