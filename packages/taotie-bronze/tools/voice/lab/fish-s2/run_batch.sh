#!/bin/sh
# Gate, then one synth.py batch with a swap watchdog (kills the batch if swap passes 4 GB).
# usage: ./run_batch.sh JOBS OUT LOG
cd "$(dirname "$0")"
mkdir -p scratch "$2"
./wait_gate.sh || exit 1
.venv/bin/python synth.py --jobs "$1" --out "$2" > "$3" 2>&1 &
pid=$!
while kill -0 $pid 2>/dev/null; do
  swap=$(sysctl -n vm.swapusage | sed -E 's/.*used = ([0-9.]+)M.*/\1/')
  if [ "$(echo "$swap > 4096" | bc)" = 1 ]; then kill $pid; echo "KILLED: swap ${swap}M"; exit 2; fi
  sleep 5
done
wait $pid; rc=$?
echo "exit=$rc rendered=$(grep -c rtf= "$3") $(grep -m1 -E 'Traceback|Error' "$3")"
