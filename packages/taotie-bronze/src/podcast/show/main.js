// podcast.html boot: the engine, the window.__pod hooks for tools/film.mjs,
// and (on the dev server) a small real-time preview with sound.
//   ?clip=<id>   preview podcast/clips/<id>/ (default 00-demo)
//   ?ui=0        no preview chrome          ?stub=1   box stand-ins for the puppets
//   ?render=1    don't auto-load a clip (the renderer calls __pod.load)
//   ?t=<s>       start at this time         ?q=<quality>  puppet build quality   ?dpr=<ratio>
import './show.css'
import { Show } from './show.js'

const Q = new URLSearchParams(location.search)
const ui = Q.get('ui') !== '0'
document.documentElement.classList.toggle('ui-off', !ui)

const canvas = document.getElementById('stage')
const show = new Show({
  canvas,
  overlayRoot: document.getElementById('ov'),
  gradeEl: document.getElementById('grade'),
  framesEl: document.getElementById('frames'),
  pixelRatio: Number(Q.get('dpr')) || (ui ? Math.min(window.devicePixelRatio || 1, 2) : 1),
  stub: Q.get('stub') === '1',
  quality: Number(Q.get('q')) || 1,
})

const msg = (text) => {
  let m = document.getElementById('msg')
  if (!m) {
    m = document.createElement('div')
    m.id = 'msg'
    document.body.appendChild(m)
  }
  m.textContent = text
  m.style.display = text ? '' : 'none'
}

let cur = 0
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()))
const pod = {
  ready: null,
  duration: 0,
  fps: 30,
  puppets: null,
  async load(clip) {
    await pod.ready
    const info = await show.load(clip)
    pod.duration = info.duration
    pod.fps = info.fps
    pod.warnings = info.warnings
    show.render(0)
    await nextFrame()
    return info
  },
  /** render time t; resolves once that frame is on screen */
  async seek(t) {
    cur = t
    show.render(t)
    if (pod.waitPaint) await nextFrame()
  },
  waitPaint: true,
  _show: show,
  info: () => ({ puppets: show.puppetSource, layout: show.layout, poses: show.poses, shot: show.lastShot?.entry, channels: Object.fromEntries(Object.entries(show.puppets || {}).map(([k, p]) => [k, Object.keys(p.channels)])) }),
}
window.__pod = pod
pod.ready = show.init().then(() => {
  pod.puppets = show.puppetSource
  document.documentElement.dataset.ready = '1'
})
pod.ready.catch((e) => {
  console.error(e)
  document.documentElement.dataset.ready = 'error'
  msg('boot failed: ' + (e?.message || e))
})

window.addEventListener('resize', () => {
  show.resize()
  if (show.clip) show.render(cur)
})

// ------------------------------------------------------------- preview
if (Q.get('render') !== '1') preview(Q.get('clip') || '00-demo')

async function preview(id) {
  await pod.ready
  const base = `./podcast/clips/${id}/`
  let voice, direction
  try {
    voice = await (await fetch(base + 'voice.json')).json()
  } catch {
    msg(`no podcast/clips/${id}/voice.json (the preview needs the dev server)`)
    return
  }
  try {
    direction = await (await fetch(base + 'direction.json')).json()
  } catch {
    direction = {}
  }
  const info = await pod.load({ voice, direction, id, set: Q.get('set') || undefined })
  if (info.warnings.length) msg(info.warnings.join('\n'))
  const audio = new Audio(base + 'audio.wav')
  audio.preload = 'auto'
  let playing = false
  let t = Number(Q.get('t')) || 0
  const bar = document.createElement('div')
  bar.id = 'ui'
  bar.innerHTML = `<button id="pp">▶ play</button><input id="scrub" type="range" min="0" max="${info.duration}" step="0.001" value="${t}"><span class="tc" id="tc"></span><span>${id} · set ${info.set} · ${show.puppetSource} puppets</span>`
  document.body.appendChild(bar)
  const pp = bar.querySelector('#pp'), scrub = bar.querySelector('#scrub'), tc = bar.querySelector('#tc')
  const draw = () => {
    show.render(t)
    cur = t
    scrub.value = t
    tc.textContent = `${t.toFixed(2)} / ${info.duration.toFixed(2)} s`
  }
  const toggle = () => {
    playing = !playing
    pp.textContent = playing ? '❚❚ pause' : '▶ play'
    if (playing) {
      if (t >= info.duration - 0.05) t = 0
      audio.currentTime = t
      audio.play().catch(() => {})
      t0 = performance.now() - t * 1000
    } else audio.pause()
  }
  let t0 = 0
  pp.onclick = toggle
  scrub.oninput = () => {
    t = +scrub.value
    audio.currentTime = t
    t0 = performance.now() - t * 1000
    draw()
  }
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault()
      toggle()
    } else if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') {
      t = Math.max(0, Math.min(info.duration, t + (e.code === 'ArrowRight' ? 1 : -1) / (e.shiftKey ? 1 : info.fps)))
      audio.currentTime = t
      draw()
    }
  })
  const loop = () => {
    requestAnimationFrame(loop)
    if (!playing) return
    // follow the audio clock when it runs, the wall clock otherwise (no audio file)
    t = !audio.paused && audio.readyState >= 2 ? audio.currentTime : (performance.now() - t0) / 1000
    if (t >= info.duration) {
      t = info.duration
      toggle()
    }
    draw()
  }
  draw()
  loop()
}
