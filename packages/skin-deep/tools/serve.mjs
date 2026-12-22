#!/usr/bin/env node
// tools/serve.mjs — WP1. Static server for a build dir (node builtins only), bound to 127.0.0.1 (§5.15).
//   node tools/serve.mjs <dir> [port]       (port 0 = any free port)
// Module scripts do not load from file://, so the smoke test and local previews serve the build over http.

import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon',
}

/** serve(dir, { port = 0, log = false }) -> Promise<{ url, port, close() }> */
export function serve(dir, { port = 0, log = false } = {}) {
  const root = resolve(dir)
  const server = createServer(async (req, res) => {
    let status = 200
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') throw Object.assign(new Error('method'), { code: 405 })
      let p = normalize(decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname))
      if (p.endsWith('/') || p.endsWith(sep)) p += 'index.html'
      const file = join(root, p)
      if (file !== root && !file.startsWith(root + sep)) throw Object.assign(new Error('outside root'), { code: 403 })
      if (!(await stat(file)).isFile()) throw new Error('not a file')
      const body = await readFile(file)
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'content-length': body.length, 'cache-control': 'no-store' })
      res.end(req.method === 'HEAD' ? undefined : body)
    } catch (e) {
      status = e.code === 405 || e.code === 403 ? e.code : 404
      res.writeHead(status, { 'content-type': 'text/plain' })
      res.end(status === 404 ? 'not found' : 'forbidden')
    }
    if (log) console.log(`${status} ${req.method} ${req.url}`)
  })
  return new Promise((ok, fail) => {
    server.once('error', fail)
    server.listen(port, '127.0.0.1', () => {
      const a = server.address()
      ok({ url: `http://127.0.0.1:${a.port}/`, port: a.port, close: () => new Promise((r) => server.close(r)) })
    })
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [dir = 'dist', port = '8080'] = process.argv.slice(2)
  serve(dir, { port: Number(port), log: true }).then((s) => console.log(`serving ${resolve(dir)} at ${s.url}`))
}
