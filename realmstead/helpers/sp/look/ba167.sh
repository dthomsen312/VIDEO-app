#!/bin/bash
# before and now of the cheaper picture: ten views on the build before (8609) and the new one (8611)
SP=/tmp/claude-0/s/077322899320/scratchpad; cd $SP/look; rm -f $SP/look/ba167.done
for w in "before 8609" "now 8611"; do set -- $w
  timeout 280 bash $SP/look/open18.sh 1 $2 > /dev/null 2>&1
  N=8 bash $SP/look/set.sh 8908 db_$1 "await __view(R.spawn.x+30,R.spawn.z+60,2.2,{t:0.25}); return 1" "await __view(-1150,800,1.6,{t:0.28}); return 1" "await __view(-450,-150,1.6,{t:0.28}); return 1" "await __view(-212.4,1134.4,-2.35,{t:0.3}); return 1" "await __view(-74,-1176,0.79,{t:0.3}); return 1" "await __view(-401,-2155,3.1,{t:0.72}); return 1" "await __view(-212.4,1134.4,-2.35,{t:0.72}); return 1" "R.QUAL.lvl=4; R.applyQuality(); await __view(R.spawn.x+30,R.spawn.z+60,2.2,{t:0.25}); return 1" "R.QUAL.lvl=4; R.applyQuality(); await __view(R.spawn.x+30,R.spawn.z+60,0.6,{t:0.46}); return 1" > $SP/look/db_$1.log 2>&1
  curl -s -m 3 http://127.0.0.1:8908/quit > /dev/null; sleep 2; done
touch $SP/look/ba167.done
