#!/bin/sh
# Render one clip's YI takes with the resource guard: pause (re-check every 30 s) while system-wide
# free memory < 25 % or free disk < 30 GB. One Chatterbox process at a time.
cd "$(dirname "$0")"
for c in "$@"; do
  while :; do
    m=$(memory_pressure | tail -1 | sed -E 's/.*: ([0-9]+)%.*/\1/'); d=$(df -g / | tail -1 | awk '{print $4}')
    [ "$m" -ge 25 ] && [ "$d" -ge 30 ] && break
    echo "waiting: mem free $m% disk $d GB"; sleep 30
  done
  HF_HUB_OFFLINE=1 ../.venv/bin/python render_prod.py work/$c.json > work/$c.log 2>&1
  echo "$c rendered $(tr '\r' '\n' < work/$c.log | grep -c rtf) tracebacks $(grep -c Traceback work/$c.log)"
done
