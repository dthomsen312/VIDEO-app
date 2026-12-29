#!/bin/bash
# t.sh <name> <site port> <file[:test name pattern]>...: play test files (tests/play/<file>.test.mjs), two of yours side by side, each waiting for a place; one line each, failures in full; whole logs in h/<name>/tlog/
N=$1; P=$2; shift 2; SP=/tmp/claude-0/s/077322899320/scratchpad; L=$SP/h/$N/tlog; mkdir -p $L; cd /home/user/VIDEO-app/realmstead
one(){ f=${1%%:*}; pat=""; [ "$1" != "$f" ] && pat="${1#*:}"; o=$L/$f.txt; a=(--test --test-concurrency=1); [ -n "$pat" ] && a+=(--test-name-pattern="$pat"); URL=http://127.0.0.1:$P/ bash $SP/h/slot.sh timeout 560 node "${a[@]}" tests/play/$f.test.mjs > $o 2>&1
 echo "$f: $(grep -E '^# (pass|fail|cancelled|duration_ms)' $o | sed 's/# //;s/duration_ms/ms/' | tr '\n' ' ')"; grep -E "^not ok" -A9 $o | grep -E "^not ok|error:|^    [^ a-z]" | cut -c1-420; }
export -f one; export P SP L; printf '%s\n' "$@" | xargs -P 2 -I{} bash -c 'one "$1"' _ {}
