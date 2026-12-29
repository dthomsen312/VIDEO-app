#!/bin/bash
# skies.sh [names]: rebuild the bench on the side build and picture the sky at the named hours; one sheet
cd /tmp/claude-0/s/077322899320/scratchpad/look; curl -s http://127.0.0.1:8600/quit >/dev/null; sleep 1; (nohup setsid node bench.mjs http://127.0.0.1:8582/ 8600 1280 720 > bench3.log 2>&1 &); for i in $(seq 1 60); do grep -q ready bench3.log && break; sleep 2; done; curl -s --data-binary @setup.js http://127.0.0.1:8600/eval | cut -c1-60; echo
N="${*:-day morn set dusk}"; for n in $N; do curl -s --data-binary @sky_$n.js "http://127.0.0.1:8600/shot?out=$PWD/pic/sky_$n.png&n=9" | grep -v "GPU stall" | cut -c1-240; done
python3 - $N <<'PY'
import sys
from PIL import Image
P='/tmp/claude-0/s/077322899320/scratchpad/look/pic/'; L=sys.argv[1:]; o=Image.new('RGB',(1924,544*((len(L)+1)//2)-4))
for i,n in enumerate(L): o.paste(Image.open(P+'sky_%s.png'%n).convert('RGB').resize((960,540),Image.LANCZOS),((i%2)*964,(i//2)*544))
o.save(P+'sheet.png')
PY
