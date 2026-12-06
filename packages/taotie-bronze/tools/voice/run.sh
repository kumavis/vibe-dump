#!/usr/bin/env bash
# POUR DECISIONS voice pipeline.
#   tools/voice/run.sh <clip-id> [...]   build podcast/clips/<id>/ from podcast/scripts/<id>.json
#   tools/voice/run.sh --all             build every script
#   tools/voice/run.sh audition|names|validate <id>   casting evidence / lexicon check / contract check
# Extra flags pass through (--no-asr, --out DIR, --cast FILE).
#
# Opt-in per-clip voice overrides: add a top-level "voiceOverrides" block to podcast/scripts/<id>.json
# (no block = the production path, byte-identical output). Per speaker id:
#   "takes": "podcast/clips/<id>/takes/<spk>/picks.json"  use pre-recorded line files instead of Kokoro
#            (picks.json: line index -> wav, or -> {"pick": wav, ...}; any sample rate, resampled to 48k,
#             trimmed, levelled to the speaker's level_lufs)
#   "swap":  {"4": "path/to/alternate.wav"}           replace one line's take
#   "gate":  {"threshold_db": -45, "range_db": 10}     gentle downward expander for noisy takes
#   "fx": false                                        skip the production bronze FX (dsp.bronze)
#   "post": {"design": "hybrid", "amount": 0.6, "lines": {"5": {"design": "vocoder", "amount": 0.7}}}
#            run the dry line through tools/voice/lab/bronze-synth/bronze.py (its own venv)
# and once per clip: "sharedRoom": {"rt60": 0.55, "size": 1.0, "damp_hz": 4500, "mix": 0.12}.
#   "emotionGain": true                                 takes: keep the cast.json emotion gain (angry louder)
#   post also takes "preset": "<name>" and "extra": ["--flag", "value"] (passed through to bronze.py)
#   post "headroom": true    send the line to bronze.py at a 0.5 peak and undo after (bronze.py otherwise
#                            scales hot lines down to 0.98 peak); "duckUnder": {"db": 10} side-chains the
#                            bronze ring (ring presets only: wet - dry) under the other speakers' speech
# per clip (script or sidecar): "cutLines": [9, 10, 15] (or "cut": true on a script line) drops those lines
#   from the build but keeps their index: voice.json gets {"i", "sfx"|"speaker"..., "start": t, "end": t,
#   "cut": true} (zero length at the time the build reached them; no sound, no gap). A mid-word split whose
#   in-between lines are all cut plays as one sentence (contiguous samples, no fade, no pause).
#   "gaps": {"16": 0.3} overrides a line's gap. Sidecar: podcast/clips/<id>/overrides.json is deep-merged
#   over the script's voiceOverrides (+ "variants"; "scratch" block for --scratch).
# and once per clip: "overlapDuck": {"db": 8, "delay": 0.15} turns the earlier speaker down under a talk-over.
# With overrides the clip also gets stems/<speaker>.wav and per-stem ASR. Example: 07-cold-open-mixed.
#
# Named variants: a script's "variants": {"<name>": {"voiceOverrides": {...}}} block is deep-merged over
# voiceOverrides (null deletes a key) and built into podcast/clips/<id>/variants/<name>/ (main outputs
# untouched; TTS/bronze caches shared with the main clip):
#   tools/voice/run.sh 07-cold-open-mixed --variant ding-hybrid-0.30 --variant ding-dry \
#       --m4a 'podcast/out/{id}--{variant}.m4a'          # also export AAC 192k ({variant} = main if none)
# --all skips mixed-voice scripts (those with voiceOverrides) unless --include-mixed is given.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
PY="$HERE/.venv/bin/python"
export PYTHONDONTWRITEBYTECODE=1
if [ ! -x "$PY" ]; then
  echo "setting up $HERE/.venv" >&2
  uv venv "$HERE/.venv" -q
  VIRTUAL_ENV="$HERE/.venv" uv pip install -q -r "$HERE/requirements.txt"
fi
case "${1:-}" in
  audition|names|validate|build) exec "$PY" "$HERE/voice.py" "$@" ;;
  "") sed -n '2,6p' "$0"; exit 2 ;;
  *) exec "$PY" "$HERE/voice.py" build "$@" ;;
esac
