#!/bin/bash
# slot2.sh <command...>: a Blender bake: takes two of the three places while it runs
D=/tmp/claude-0/s/077322899320/scratchpad/h/slots; exec 7>$D/1; flock 7; exec 8>$D/2; flock 8; "$@" 7>&- 8>&-; r=$?; flock -u 8; flock -u 7; exit $r
