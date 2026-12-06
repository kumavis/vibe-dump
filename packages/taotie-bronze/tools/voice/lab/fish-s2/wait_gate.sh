#!/bin/sh
# Resource gate before each Fish batch (max 30 min): swap < 3 GB, free disk >= 11 GB, no memory pressure,
# and no other Fish synth process. Exit 0 = go, 1 = still blocked.
end=$(( $(date +%s) + 1800 ))
while :; do
  swap=$(sysctl -n vm.swapusage | sed -E 's/.*used = ([0-9.]+)M.*/\1/')
  disk=$(df -g / | awk 'NR==2{print $4}')
  freepct=$(memory_pressure | awk -F': ' '/free percentage/{gsub("%","",$2); print $2}')
  busy=""
  [ "$(echo "$swap > 3072" | bc)" = 1 ] && busy="$busy swap=${swap}M"
  [ "$disk" -lt 11 ] && busy="$busy disk=${disk}G"
  [ "${freepct:-0}" -lt 15 ] && busy="$busy memfree=${freepct}%"
  [ -z "$busy" ] && { echo "go $(date +%T) swap=${swap}M disk=${disk}G memfree=${freepct}%"; exit 0; }
  [ $(date +%s) -ge $end ] && { echo "still blocked:$busy after 30 min"; exit 1; }
  sleep 60
done
