// Illustrative monitor output, driven by timeline progress rather than time.
// These are representative screens, not a recording or a measured boot log.
const STATES = {
  off: { phase: -1, owner: 'POWER OFF', title: 'Display off', note: 'The monitor has no image from the computer.', view: 'blank' },
  blank: { phase: -1, owner: 'NO VIDEO OUTPUT YET', title: 'Waiting for video', note: 'Memory training can finish before the first image appears.', view: 'blank' },
  firmware: { phase: 0, owner: 'MOTHERBOARD BIOS', title: 'Firmware splash', note: 'The CPU writes the logo; the graphics card sends the image to the monitor.', view: 'splash' },
  loader: { phase: 1, owner: 'BOOT LOADER', title: 'Choose an operating system', note: 'A boot menu may be hidden when the default entry starts automatically.', view: 'loader' },
  'kernel-start': { phase: 2, owner: 'LINUX KERNEL', title: 'Kernel startup', note: 'The kernel now controls the machine. Normal startup work continues.', view: 'terminal', lines: ['Linux kernel starting…', 'Preparing memory management', 'Initialising interrupt handling'] },
  'kernel-cores': { phase: 2, owner: 'LINUX KERNEL', title: 'Starting the other threads', note: 'Threads that finish startup wait for the kernel to assign work.', view: 'terminal', lines: ['Linux kernel starting…', 'Preparing memory management', 'Initialising interrupt handling', 'Starting secondary processors…'] },
  kernel: { phase: 2, owner: 'LINUX KERNEL', title: '32 hardware threads online', note: 'CPU startup is complete. Services and the login screen still need to start.', view: 'terminal', lines: ['Linux kernel starting…', 'Preparing memory management', 'Initialising interrupt handling', 'Starting secondary processors…', '32 hardware threads online', 'Initialising device drivers'] },
  services: { phase: 3, owner: 'SYSTEM SERVICES', title: 'Starting the rest of Linux', note: 'The system manager starts background services and the login program.', view: 'terminal', lines: ['32 hardware threads online', 'Mounting the root filesystem', 'Starting the system manager', '[ OK ] System logging started', '[ OK ] Local filesystems mounted', '[ OK ] Network services started', '[ OK ] Login service started'] },
  login: { phase: 3, owner: 'LOGIN PROGRAM', title: 'Ready for sign-in', note: 'This example reaches a graphical login. Your desktop starts after you sign in.', view: 'login' },
}

export class BootDisplay {
  constructor(onLayout) {
    this.el = document.getElementById('bootdisplay')
    this.onLayout = onLayout
    this.key = ''
  }

  update(spec, p, { hidden = false, large = false } = {}) {
    let state = spec
    let from = 0
    let until = 1
    if (Array.isArray(spec)) {
      state = spec[0][1]
      for (let i = 0; i < spec.length; i++) {
        if (p >= spec[i][0]) {
          state = spec[i][1]
          from = spec[i][0]
          until = spec[i + 1]?.[0] ?? 1
        }
      }
    }
    const data = !hidden && STATES[state]
    const progress = Math.max(0, Math.min(1, (p - from) / Math.max(0.001, until - from)))
    const count = data?.lines ? Math.min(data.lines.length, 2 + Math.floor(progress * data.lines.length)) : 0
    const key = `${data ? state : 'hidden'}:${count}:${large}`
    if (key === this.key) return
    this.key = key
    this.el.hidden = !data
    this.el.classList.toggle('large', large)
    if (!data) { this.onLayout(); return }
    this.el.dataset.state = state
    const content = data.view === 'blank' ? '<div class="display-dark"><span>◌</span><small>No video signal</small></div>'
      : data.view === 'splash' ? '<div class="display-splash"><div class="display-emblem">⏻</div><strong>COLD BOOT</strong><small>Press Delete to enter setup</small></div>'
      : data.view === 'loader' ? '<div class="display-menu"><div>Boot menu</div><strong>› Linux</strong><span>Advanced options</span><span>Firmware settings</span><small>Starting the default entry…</small></div>'
      : data.view === 'login' ? '<div class="display-login"><div class="display-avatar">C</div><strong>Cold Boot</strong><div class="display-password">Password <span>→</span></div><small>Linux · ready for sign-in</small></div>'
      : `<pre class="display-terminal">${data.lines.slice(0, count).join('\n')}<span class="display-cursor">▌</span></pre>`
    const stages = ['Firmware', 'Loader', 'Kernel', 'Services / login']
    this.el.innerHTML = `<div class="display-header"><span>MONITOR OUTPUT</span><small>Illustrative sequence</small></div>
      <div class="display-glass ${data.view}">${content}</div>
      <div class="display-status"><span class="display-owner">${data.owner}</span><h3>${data.title}</h3><p>${data.note}</p></div>
      <div class="display-phases">${stages.map((label, i) => `<span class="${i === data.phase ? 'current' : i < data.phase ? 'done' : ''}">${label}</span>`).join('')}</div>`
    this.onLayout()
  }
}
