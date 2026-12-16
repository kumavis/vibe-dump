// Playback: a start card, a scrub bar with a tick per scene, keyboard, and the
// sound track named in timed.json ("audio": soundtrack.mp3 once tools/music.py
// has scored the voice, else voice.mp3). While the audio plays it is the
// clock; without it (nothing voiced yet, or it failed to load) the wall clock
// is. If the soundtrack fails to load, the bare voice track ("voice") is tried.

const fmt = (s) => {
  s = Math.max(0, Math.floor(s))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export class Player {
  constructor({ timeline, render, startAt, debug, worlds, world, casts, cast, castDefault, tracks }) {
    this.tl = timeline
    this.render = render
    this.t = startAt ?? this.posterTime()
    this.playing = false
    this.started = false
    this.bar = document.getElementById('bar')
    this.btn = document.getElementById('play')
    this.clock = document.getElementById('clock')
    this.scrub = document.getElementById('scrub')
    this.fill = this.scrub.querySelector('.fill')
    this.knob = this.scrub.querySelector('.knob')
    this.start = document.getElementById('start')
    this.debug = debug

    const s = timeline.script
    this.start.querySelector('.series').textContent = s.series || ''
    this.start.querySelector('h1').textContent = s.title || ''
    this.start.querySelector('.ep').textContent = s.episode || ''
    document.getElementById('dur').textContent = fmt(timeline.total)
    document.title = [s.series, s.title].filter(Boolean).join(' — ') || document.title

    // a tick at each scene start, titled for hover
    const ticks = this.scrub.querySelector('.ticks')
    for (const sc of timeline.scenes) {
      const d = document.createElement('i')
      d.style.left = `${(100 * sc.t0) / timeline.total}%`
      d.title = sc.title || sc.id
      ticks.appendChild(d)
    }

    // the sound track: the chosen one (?track=, else the last choice, else the
    // first), falling back through the rest. Every track shares the film's
    // timing, so switching mid-play just carries on at the same second.
    this.audio = null
    this.tracks = (tracks && tracks.length ? tracks : [{ id: 'mix', label: 'Full mix', file: timeline.audio }])
      .filter((tr) => tr.file)
    if (timeline.voice && !this.tracks.some((tr) => tr.file === timeline.voice))
      this.tracks.push({ id: 'voice', label: 'Voices only', file: timeline.voice, hidden: true })
    const want = new URLSearchParams(location.search).get('track') || localStorage.getItem('kc.track')
    this.trackIndex = Math.max(0, this.tracks.findIndex((tr) => tr.id === want))
    const load = (i, tries = 0) => {
      if (tries >= this.tracks.length) {
        console.warn('no sound track loaded; playing silent')
        this.audio = null
        return
      }
      const tr = this.tracks[i]
      const a = new Audio()
      a.preload = 'auto'
      a.src = `./${tr.file}`
      a.addEventListener('error', () => {
        if (this.audio !== a) return
        console.warn(`${tr.file} failed to load`)
        const wasPlaying = this.playing
        load((i + 1) % this.tracks.length, tries + 1)
        if (wasPlaying && this.audio) {
          this.audio.currentTime = this.t
          this.audio.play().catch(() => {})
        }
      })
      a.addEventListener('ended', () => this.audio === a && this.pause())
      this.audio = a
    }
    this.loadTrack = (i) => {
      if (this.audio) this.audio.pause()
      this.trackIndex = i
      load(i)
      if (this.audio) {
        const a = this.audio
        const sync = () => {
          if (this.audio !== a) return
          a.currentTime = this.t
          if (this.playing) a.play().catch(() => {})
        }
        if (a.readyState >= 1) sync()
        else a.addEventListener('loadedmetadata', sync, { once: true })
      }
    }
    load(this.trackIndex)

    // the pickers: audio track (live), world and cast (each reloads at the
    // same second, keeping the others)
    const trackSel = document.getElementById('track')
    if (trackSel) {
      this.tracks.forEach((tr, i) => {
        if (tr.hidden) return
        trackSel.add(new Option(tr.label, String(i), false, i === this.trackIndex))
      })
      trackSel.hidden = trackSel.options.length < 2
      trackSel.onchange = () => {
        const i = +trackSel.value
        localStorage.setItem('kc.track', this.tracks[i].id)
        this.loadTrack(i)
        trackSel.blur()
      }
    }
    const worldSel = document.getElementById('world')
    if (worldSel && worlds && worlds.length) {
      for (const w of worlds) worldSel.add(new Option(w.label, w.id, false, w.id === world))
      worldSel.hidden = worlds.length < 2
      worldSel.onchange = () => {
        const q = new URLSearchParams(location.search)
        if (worldSel.value === worlds[0].id) q.delete('world')
        else q.set('world', worldSel.value)
        q.delete('scene')
        q.set('t', this.t.toFixed(2))
        if (this.tracks[this.trackIndex]) q.set('track', this.tracks[this.trackIndex].id)
        location.search = q.toString()
      }
    } else if (worldSel) worldSel.hidden = true
    const castSel = document.getElementById('cast')
    if (castSel && casts && casts.length) {
      for (const c of casts) castSel.add(new Option(c.label, c.id, false, c.id === cast))
      castSel.hidden = casts.length < 2
      castSel.onchange = () => {
        const q = new URLSearchParams(location.search)
        // the world's own cast needs no ?cast=
        if (castSel.value === castDefault) q.delete('cast')
        else q.set('cast', castSel.value)
        q.delete('scene')
        q.set('t', this.t.toFixed(2))
        if (this.tracks[this.trackIndex]) q.set('track', this.tracks[this.trackIndex].id)
        location.search = q.toString()
      }
    } else if (castSel) castSel.hidden = true

    this.btn.onclick = () => this.toggle()
    document.getElementById('go').onclick = () => this.begin()
    document.getElementById('cc').onclick = (e) => {
      document.body.classList.toggle('nocc')
      e.currentTarget.classList.toggle('on')
    }
    this.start.hidden = startAt != null
    this.bar.hidden = false
    if (startAt != null) this.started = true

    // scrubbing
    let dragging = false
    const seekTo = (e) => {
      const r = this.scrub.getBoundingClientRect()
      this.seek(((e.clientX - r.left) / r.width) * timeline.total)
    }
    this.scrub.addEventListener('pointerdown', (e) => {
      dragging = true
      this.scrub.setPointerCapture(e.pointerId)
      seekTo(e)
    })
    this.scrub.addEventListener('pointermove', (e) => dragging && seekTo(e))
    this.scrub.addEventListener('pointerup', () => (dragging = false))

    window.addEventListener('keydown', (e) => {
      if (e.target.closest && e.target.closest('input,textarea,select')) return
      if (e.key === ' ' || e.key === 'k') {
        e.preventDefault()
        this.started ? this.toggle() : this.begin()
      } else if (e.key === 'ArrowRight') this.seek(this.t + 5)
      else if (e.key === 'ArrowLeft') this.seek(this.t - 5)
      else if (e.key === ']') this.jumpScene(1)
      else if (e.key === '[') this.jumpScene(-1)
      else if (e.key === 'c') document.getElementById('cc').click()
      else if (debug && e.key === '.') this.seek(this.t + 1 / 30)
      else if (debug && e.key === ',') this.seek(this.t - 1 / 30)
    })

    // auto-hide the bar while playing
    let idle = 0
    window.addEventListener('pointermove', () => {
      idle = performance.now()
      document.body.classList.remove('idle')
    })
    this.idleCheck = () => {
      if (this.playing && performance.now() - idle > 2500) document.body.classList.add('idle')
    }

    this.last = performance.now()
    this.draw()
    const loop = (now) => {
      requestAnimationFrame(loop)
      const dt = Math.min(0.1, (now - this.last) / 1000)
      this.last = now
      if (this.playing) {
        // follow the audio while its clock is moving. Audio that claims to have
        // all its data (readyState 4) but whose clock stands still for half a
        // second (no output device, a headless capture) must not freeze the
        // film, so the frame clock carries on. A buffering stall (readyState
        // < 4) or a gap between coarse currentTime updates holds, as before.
        const a = this.audio
        const at = a && !a.paused && a.readyState >= 2 ? a.currentTime : null
        if (at != null && at !== this.audioT) {
          this.t = at
          this.audioStill = 0
        } else {
          this.audioStill += dt
          if (at == null || (a.readyState >= 4 && this.audioStill > 0.5)) this.t += dt
        }
        this.audioT = at
        if (this.t >= timeline.total) {
          this.t = timeline.total
          this.pause()
        }
      } else if (!this.started) {
        // behind the start card: the poster shot breathes a little
        this.idleT = (this.idleT || 0) + dt
      }
      this.idleCheck()
      this.draw()
    }
    requestAnimationFrame(loop)
  }

  // The frame shown behind the start card: script.poster (seconds or a
  // scene id), else a few seconds into the first scene.
  posterTime() {
    const p = this.tl.script.poster
    if (typeof p === 'number') return p
    const sc = p && this.tl.scenes.find((s) => s.id === p)
    return sc ? sc.t0 + 2 : Math.min(3, this.tl.total)
  }

  draw() {
    this.render(this.t)
    const u = this.t / this.tl.total
    this.fill.style.width = `${u * 100}%`
    this.knob.style.left = `${u * 100}%`
    this.clock.textContent = fmt(this.t)
    this.btn.textContent = this.playing ? '❚❚' : '▶'
  }

  begin() {
    this.started = true
    this.start.hidden = true
    this.seek(0)
    this.play()
  }

  play() {
    if (this.t >= this.tl.total - 0.05) this.seek(0)
    this.playing = true
    this.audioStill = 0
    document.body.classList.add('playing')
    if (this.audio) {
      this.audio.currentTime = this.t
      this.audio.play().catch(() => {
        console.warn('audio blocked; playing silent')
      })
    }
  }

  pause() {
    this.playing = false
    document.body.classList.remove('playing', 'idle')
    if (this.audio) this.audio.pause()
  }

  toggle() {
    this.playing ? this.pause() : this.play()
  }

  seek(t) {
    this.t = Math.max(0, Math.min(this.tl.total, t))
    if (this.audio && this.audio.readyState >= 1) this.audio.currentTime = this.t
    this.draw()
  }

  jumpScene(dir) {
    const scs = this.tl.scenes
    const cur = this.tl.sceneAt(this.t + 0.01)
    let i = cur.index + dir
    // "back" within the first two seconds of a scene goes to the previous one
    if (dir < 0 && this.t - cur.t0 > 2) i = cur.index
    i = Math.max(0, Math.min(scs.length - 1, i))
    this.seek(scs[i].t0)
  }
}
