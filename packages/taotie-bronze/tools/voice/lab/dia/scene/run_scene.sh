#!/bin/zsh
# Render -> measure -> embed -> one re-roll round -> pick (prune) for one clip id. Sequential; one model process.
set -e
C=$1; H=${0:A:h}; DIA=$H/..; V=$DIA/../../.venv/bin/python; CB=$DIA/../chatterbox/.venv/bin/python
PROMPT=$DIA/../../../../podcast/review/auditions/yi-line--bf_emma--raw.wav
cd $DIA
render() { .venv/bin/python scene/render.py scene/$C/jobs.json 2>&1 | tr '\r' '\n' | grep -E "wav:|Error|Trace|stop" >> scene/$C/render.log || true; }
analyse() { $V scene/measure.py scene/$C/jobs.json && $CB scene/spk_sim.py scene/$C/jobs.json $PROMPT >/dev/null 2>&1; }
[ -n "$SKIP_RENDER" ] || render
analyse
NEED=$($V scene/pick_scene.py $C --needs)
if [ -n "$NEED" ]; then echo "reroll: $NEED"; python3 scene/reroll.py $C ${=NEED}; render; analyse; fi
$V scene/pick_scene.py $C --prune > scene/$C/pick.log
tail -1 scene/$C/pick.log
