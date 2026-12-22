cd /tmp/claude-0/s/000295887725/scratchpad/video
printf '%s\n' "cmpb wide|0/2" "cmpb wide|1/2" "cmpb tall|0/2" "cmpb tall|1/2" "plan wide|" "plan tall|" "svc wide|" "svc tall|" "clashA wide|" "clashB wide|" "clashA tall|" "clashB tall|" "bends wide|" "bends tall|" | xargs -P 4 -I{} bash -c 'IFS="|" read -r a part <<< "{}"; node plates.cjs $a "" "$part" >> plates.log 2>&1 || echo "FAIL {}" >> plates.log'
echo ALLDONE >> plates.log
