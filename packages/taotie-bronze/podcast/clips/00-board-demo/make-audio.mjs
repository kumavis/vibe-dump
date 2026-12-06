#!/usr/bin/env node
// Placeholder audio for the board demo clip (three speakers: DING, YI and an off-screen herald): macOS `say` voices laid out on a
// timeline, mixed with ffmpeg (DING panned a little left, YI right), plus a
// per-frame loudness envelope for each speaker → voice.json + audio.wav.
// The real voice pipeline (tools/voice) replaces this for production clips.
//   node podcast/clips/00-demo/make-audio.mjs
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const TMP = join(HERE, 'lines')
const FPS = 30, SR = 24000
const VOICES = { ding: ['Daniel', 175, 'asetrate=24000*0.86,aresample=24000,atempo=1.163'], yi: ['Flo (English (UK))', 215, 'anull'], herald: ['Albert', 160, 'anull'] }
const LINES = [
  { speaker: 'yi', text: "Why does Ding have seams? Let's draw him.", emotion: 'delighted', gap: 1.2 },
  { speaker: 'ding', text: 'I am not a diagram.', emotion: 'indignant', gap: 0.3 },
  { speaker: 'yi', text: 'Bronze starts as copper. Copper melts at about one thousand and eighty five degrees.', emotion: 'delighted', gap: 0.5 },
  { speaker: 'yi', text: "Add tin, and the melting point drops. Here is the curve.", emotion: 'delighted', gap: 0.4 },
  { speaker: 'ding', text: 'I have heard enough about my alloy.', emotion: 'weary', gap: 0.4 },
  { speaker: 'herald', text: 'By order of the king, the casting will proceed.', emotion: 'pompous', gap: 0.5 },
  { speaker: 'yi', text: 'The mould comes in pieces, around a clay core. Where the pieces meet, you get a seam.', emotion: 'delighted', gap: 0.6 },
  { speaker: 'yi', text: "There. A flange. That's where the mould met.", emotion: 'smug', gap: 0.5 },
  { speaker: 'ding', text: 'Those are decorative.', emotion: 'pompous', gap: 0.3 },
  { speaker: 'yi', text: 'Then the pour. Eight hundred and thirty two kilos, from many crucibles at once.', emotion: 'delighted', gap: 0.5 },
]
const TAIL = 3.0

rmSync(TMP, { recursive: true, force: true })
mkdirSync(TMP, { recursive: true })
const run = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] })

let t = 0
const placed = []
for (const [i, l] of LINES.entries()) {
  const [voice, rate, filt] = VOICES[l.speaker]
  const aiff = join(TMP, `${i}.aiff`), wav = join(TMP, `${i}.wav`)
  run('say', ['-v', voice, '-r', String(rate), '-o', aiff, l.text])
  run('ffmpeg', ['-y', '-loglevel', 'error', '-i', aiff, '-af', `${filt},silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_threshold=-45dB:stop_duration=0.15`, '-ac', '1', '-ar', String(SR), '-c:a', 'pcm_s16le', wav])
  const dur = Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).toString().trim())
  const start = Math.max(0, i === 0 ? l.gap : t + l.gap)
  placed.push({ i, speaker: l.speaker, text: l.text, emotion: l.emotion, start: +start.toFixed(3), end: +(start + dur).toFixed(3), react: l.react || [], wav })
  t = start + dur
}
const duration = +(t + TAIL).toFixed(3)
const frames = Math.ceil(duration * FPS)

// per-speaker envelope: RMS per video frame, normalised per clip
const env = Object.fromEntries(Object.keys(VOICES).map((k) => [k, new Float64Array(frames)]))
for (const p of placed) {
  const raw = run('ffmpeg', ['-loglevel', 'error', '-i', p.wav, '-f', 's16le', '-ac', '1', '-ar', String(SR), '-'])
  const pcm = new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2)
  const per = SR / FPS
  for (let f = 0; f < frames; f++) {
    const s0 = Math.round((f / FPS - p.start) * SR)
    if (s0 + per < 0 || s0 >= pcm.length) continue
    let sum = 0, n = 0
    for (let k = Math.max(0, s0); k < Math.min(pcm.length, s0 + per); k++) {
      sum += (pcm[k] / 32768) ** 2
      n++
    }
    if (n) env[p.speaker][f] = Math.max(env[p.speaker][f], Math.sqrt(sum / n))
  }
}
const out = {}
for (const [k, a] of Object.entries(env)) {
  const sorted = [...a].filter((x) => x > 0).sort((x, y) => x - y)
  const ref = sorted[Math.floor(sorted.length * 0.97)] || 1
  out[k] = [...a].map((x) => +Math.min(1, x / ref).toFixed(3))
}

// mix
const inputs = placed.flatMap((p) => ['-i', p.wav])
const chains = placed.map((p, k) => `[${k}:a]adelay=${Math.round(p.start * 1000)}|${Math.round(p.start * 1000)},pan=stereo|c0=${p.speaker === 'ding' ? 0.62 : p.speaker === 'yi' ? 0.38 : 0.5}*c0|c1=${p.speaker === 'ding' ? 0.38 : p.speaker === 'yi' ? 0.62 : 0.5}*c0[a${k}]`)
const mix = `${chains.join(';')};${placed.map((_, k) => `[a${k}]`).join('')}amix=inputs=${placed.length}:normalize=0,apad,atrim=0:${duration},aecho=0.8:0.5:40|70:0.12|0.08[out]`
run('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', mix, '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', join(HERE, 'audio.wav')])

const voice = { id: '00-board-demo', fps: FPS, duration, sampleRate: 48000, lines: placed.map(({ wav, ...l }) => l), env: out }
writeFileSync(join(HERE, 'voice.json'), JSON.stringify(voice))
console.log(`voice.json: ${placed.length} lines, ${duration}s`)
for (const p of placed) console.log(`  L${p.i} ${p.speaker.padEnd(4)} ${p.start.toFixed(2)}–${p.end.toFixed(2)}  ${p.text}`)

