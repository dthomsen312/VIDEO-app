#!/bin/bash
# cldmap.sh OUT [W H GLSL]: the clouds' map from the running bench, with the shader file's present text
cd /tmp/claude-0/s/077322899320/scratchpad/look
python3 - "${2:-2048}" "${3:-512}" "${4:-/home/user/VIDEO-app/realmstead/parts/clouds.glsl}" <<'PY'
import json,sys
w,h,f=sys.argv[1:4]; s=open(f).read(); js=open('cldmap.js').read()
open('cldmap.run.js','w').write("{const C=__E('CLD'); const src="+json.dumps(s)+"; if(C.mat.fragmentShader!==src){ C.mat.fragmentShader=src; C.mat.needsUpdate=true; } window.__mw="+w+"; window.__mh="+h+"; }\n"+js)
PY
curl -s --data-binary @cldmap.run.js "http://127.0.0.1:8600/eval?out=$PWD/pic/$1.png" | cut -c1-900
