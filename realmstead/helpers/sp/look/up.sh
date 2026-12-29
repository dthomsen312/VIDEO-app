#!/bin/bash
# a fresh bench on a build: up.sh <url> <port> [w] [h]
SP=/tmp/claude-0/s/077322899320/scratchpad; curl -s -m 5 http://127.0.0.1:$2/quit; sleep 0.5; L=$SP/look/b$2.log; : > $L
nohup node $SP/look/bench.mjs $1 $2 ${3:-960} ${4:-540} > $L 2>&1 & echo $! > $SP/look/b$2.pid
for i in $(seq 80); do grep -q ready $L && break; sleep 0.5; done; curl -s --data-binary @$SP/land/setup.js http://127.0.0.1:$2/eval | cut -c1-200
