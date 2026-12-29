#!/bin/bash
# before and now of the soldiers' helms: the same three views on the build before (8607) and the new one (8609)
SP=/tmp/claude-0/s/077322899320/scratchpad; cd $SP/look; rm -f $SP/look/ba166.done
for w in "before 8607" "now 8609"; do set -- $w
  timeout 280 bash $SP/look/open18.sh 2 $2 > /dev/null 2>&1
  for f in look/w1 look/w2 look/hlm look/hlm2; do curl -s -m 100 --data-binary @$SP/$f.js http://127.0.0.1:8908/eval > /dev/null; done
  N=8 bash $SP/look/set.sh 8908 hb_$1 "await __row(R.spawn.x+30,R.spawn.z+60,2.2,{t:0.25,L:['dom','vael','sun','hollow','you_t'],d:3.2}); return 1" "return await __gar(1,0.5,34,{g:90,t:0.25,y:R.cities[1].h+7,n:200})" "return await __gar(6,2.2,30,{g:60,t:0.3,y:R.cities[6].h+6,n:200})" > $SP/look/hb_$1.log 2>&1
  curl -s -m 3 http://127.0.0.1:8908/quit > /dev/null; sleep 2; done
touch $SP/look/ba166.done
