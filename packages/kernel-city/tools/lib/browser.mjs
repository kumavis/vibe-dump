// Launch a headless browser for stills and capture. CHROMIUM_PATH picks one;
// otherwise Playwright's own, falling back to the installed Google Chrome when
// Playwright's download doesn't match its version. GPU=1 asks for hardware GL
// (Metal) and is the default on macOS, where SwiftShader can take many minutes
// per page (the film pre-warms ~800 renders); GPU=0 forces SwiftShader, which
// is slow but the same everywhere, and is the default elsewhere.
import { chromium } from 'playwright'

export async function launch({ headed = false } = {}) {
  const gpu = process.env.GPU ?? (process.platform === 'darwin' ? '1' : '')
  const args = gpu && gpu !== '0'
    ? ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=metal']
    : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  const base = { args, headless: !headed }
  if (process.env.CHROMIUM_PATH) return chromium.launch({ ...base, executablePath: process.env.CHROMIUM_PATH })
  try {
    return await chromium.launch(base)
  } catch (e) {
    if (!/Executable doesn't exist/.test(e.message)) throw e
    return chromium.launch({ ...base, channel: 'chrome' })
  }
}
