# every 3D scene, two browsers at a time: bash allplates.sh  (Connexis is drawn last, on its own)
cd "$(dirname "$0")"; SLOT=${SLOT:-/tmp/claude-0/s/000295887725/scratchpad/ws/slot.sh}; rm -f plates.log
printf '%s\n' "plates.cjs cmpbF wide" "plates.cjs cmpbF tall" "plates.cjs cmpbQ wide" "plates.cjs cmpbQ tall" "plates.cjs brief wide" "plates.cjs brief tall" "plates.cjs briefin wide" "plates.cjs briefin tall" "plates.cjs plan wide" "plates.cjs plan tall" "mapcap.cjs wide" "mapcap.cjs tall" | xargs -P 2 -I{} sh -c '$0 node {} >> plates.log 2>&1 && echo "OK {}" >> plates.log || echo "FAIL {}" >> plates.log' "$SLOT"
echo ALLDONE >> plates.log
