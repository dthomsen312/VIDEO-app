#!/bin/bash
# slot.sh <command...>: heavy work (a browser, a test, a picture) waits here for one of three places, then runs
D=/tmp/claude-0/s/077322899320/scratchpad/h/slots
while :; do for i in 1 2 3; do exec 9>$D/$i; if flock -n 9; then "$@" 9>&-; r=$?; flock -u 9; exit $r; fi; done; sleep 1.5; done
