#!/usr/bin/env bash
# Voice the episode: tools/voice.sh [--asr] [--no-music]
#   1. tools/tts.py voices script.json: public/voice.mp3, tools/.cache/voice.wav
#      and src/data/timed.json (see its docstring for the pacing fields)
#   2. tools/music.py, if it exists, scores it: public/soundtrack.mp3, and
#      points timed.json's "audio" at it. --no-music skips this step (the
#      player then plays voice.mp3). --lab voices auditions only, no music.
# Sets up tools/.venv on first run (uv); both steps run in it. Needs the Kokoro
# v0.19 sherpa-onnx model directory: KOKORO_DIR, default
# ~/.paseo/models/local-speech/kokoro-en-v0_19
# (https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models, kokoro-en-v0_19).
# Also needs ffmpeg on PATH and uv (the first run installs requirements.txt
# from PyPI).
# --asr also needs PARAKEET_DIR (sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
PY="$HERE/.venv/bin/python"
if [ ! -x "$PY" ]; then
  echo "setting up $HERE/.venv" >&2
  uv venv "$HERE/.venv" -q
  VIRTUAL_ENV="$HERE/.venv" uv pip install -q -r "$HERE/requirements.txt"
fi
export PYTHONDONTWRITEBYTECODE=1

music=1
args=()
for a in "$@"; do
  case "$a" in
    --no-music) music=0 ;;
    --lab) music=0; args+=("$a") ;;
    *) args+=("$a") ;;
  esac
done

"$PY" -I "$HERE/tts.py" ${args[@]+"${args[@]}"}
if [ "$music" = 1 ] && [ -f "$HERE/music.py" ]; then
  "$PY" -I "$HERE/music.py"
fi
