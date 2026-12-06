#!/bin/sh
# Build the Dia reference (YI as Dia voiced her): L04 (laugh) + L01 + L08 picks, 0.3 s gaps, 24 kHz mono.
cd "$(dirname "$0")/../../../../.."   # packages/taotie-bronze
P=podcast/clips/07-cold-open-mixed/takes/yi
R=tools/voice/lab/chatterbox/revoice/refs
mkdir -p $R
ffmpeg -v error -y -i $P/L04__t5.wav -i $P/L01__t4.wav -i $P/L08__t5.wav -f lavfi -t 0.3 -i anullsrc=r=44100:cl=mono \
  -filter_complex "[3:a]asplit=2[g1][g2];[0:a][g1][1:a][g2][2:a]concat=n=5:v=0:a=1,aresample=24000" -ac 1 $R/yi-dia.wav
