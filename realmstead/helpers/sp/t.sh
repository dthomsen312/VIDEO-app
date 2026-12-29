#!/bin/bash
# t.sh <port> <file[:pattern]>... : play test files side by side (at most three pages at once), one line each, failures in full
P=$1; shift; SP=/tmp/claude-0/s/077322899320/scratchpad; mkdir -p $SP/tlog; cd /home/user/VIDEO-app/realmstead
one(){ f=${1%%:*}; pat=""; [ "$1" != "$f" ] && pat="${1#*:}"; L=$SP/tlog/$f.txt; if [ -n "$pat" ]; then URL=http://127.0.0.1:$P/ timeout 560 node --test --test-concurrency=1 --test-name-pattern="$pat" tests/play/$f.test.mjs > $L 2>&1; else URL=http://127.0.0.1:$P/ timeout 560 node --test --test-concurrency=1 tests/play/$f.test.mjs > $L 2>&1; fi
 echo "$f: $(grep -E '^# (pass|fail|cancelled|duration_ms)' $L | sed 's/# //;s/duration_ms/ms/' | tr '\n' ' ')"; grep -E "^not ok" -A9 $L | grep -E "^not ok|error:|^    [^ a-z]" | cut -c1-420; }
export -f one; export P SP; printf '%s\n' "$@" | xargs -P ${N:-3} -I{} bash -c 'one "$1"' _ {}
