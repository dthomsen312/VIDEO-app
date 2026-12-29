#!/bin/bash
# side.sh <name> <site port> <edits files, comma>: a side build of your own, served at http://127.0.0.1:<site port>/ (a second or five: the build goes on from what is unchanged)
SP=/tmp/claude-0/s/077322899320/scratchpad; R=/home/user/VIDEO-app/realmstead; cd $R; D=$SP/h/$1; mkdir -p $D/pub; [ -e $D/pub/art ] || ln -s $R/public/art $D/pub/art
X=""; for f in ${3//,/ }; do grep -q "^ed('$f')" build.py || X="$X,$f"; done
RS_EXTRA=${X#,} RS_OUT=$D/pub/index.new python3 build.py || exit 1; mv $D/pub/index.new $D/pub/index.html
python3 - "$D" <<'PY'
import sys,subprocess
d=sys.argv[1]; s=open(d+'/pub/index.html',encoding='utf8').read(); j=s[s.rindex('<script>')+8:s.rindex('</script>')]; open(d+'/chk.js','w').write(j)
print(subprocess.run(['node','--check',d+'/chk.js'],capture_output=True,text=True).stderr[:900] or 'syntax ok')
open(d+'/src.txt','w',encoding='utf8').write('\n'.join(l[:6000] for l in s.split('\n')))
PY
curl -s -o /dev/null -m 2 http://127.0.0.1:$2/ || (cd $D/pub && setsid nohup python3 -m http.server $2 > /dev/null 2>&1 < /dev/null & echo $! > $D/srv.pid); sleep 0.6; curl -s -o /dev/null -w "served %{http_code} on $2\n" http://127.0.0.1:$2/
