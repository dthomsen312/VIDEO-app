#!/bin/bash
# On a fresh machine: the helpers' tools at the place they expect, the build to compare with on port 8625, the queue for heavy work.
SP=/tmp/claude-0/s/077322899320/scratchpad; R=/home/user/VIDEO-app/realmstead; cd $R || exit 1
mkdir -p $SP && cp -r helpers/sp/. $SP/ && mkdir -p $SP/h/slots $SP/tlog $SP/c44/pub && touch $SP/h/slots/1 $SP/h/slots/2 $SP/h/slots/3; [ -e $SP/c44/pub/art ] || ln -s $R/public/art $SP/c44/pub/art
RS_OUT=$SP/c44/pub/index.html python3 build.py && python3 - "$SP" <<'PY'
import sys; d=sys.argv[1]; s=open(d+'/c44/pub/index.html',encoding='utf8').read(); open(d+'/src44.txt','w',encoding='utf8').write('\n'.join(l[:6000] for l in s.split('\n')))
PY
curl -s -o /dev/null -m 2 http://127.0.0.1:8625/ || (cd $SP/c44/pub && setsid nohup python3 -m http.server 8625 > /dev/null 2>&1 < /dev/null &); sleep 1; curl -s -o /dev/null -w "base build served %{http_code} on 8625\n" http://127.0.0.1:8625/
python3 -c "import PIL, numpy" 2>/dev/null || pip install -q pillow numpy; node $SP/boot.mjs http://127.0.0.1:8625/
