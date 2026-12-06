// Shared config (base './') plus the extra HTML entries this package ships
// beside the vitrine: podcast.html (the puppet show) and puppets.html (pose lab).
import { mergeConfig } from 'vite'
import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import shared from '../../vite.config.shared.js'

const here = dirname(fileURLToPath(import.meta.url))
const input = { main: resolve(here, 'index.html') }
for (const name of ['podcast', 'puppets']) {
  const file = resolve(here, `${name}.html`)
  if (existsSync(file)) input[name] = file
}

export default mergeConfig(shared, { build: { rollupOptions: { input } } })
