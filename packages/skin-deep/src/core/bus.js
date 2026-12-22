// src/core/bus.js — synchronous event bus (SPEC §5.11): on(type, fn) -> off, once, emit; no wildcards.

export function createBus() {
  const handlers = new Map()

  function on(type, fn) {
    if (typeof fn !== 'function') throw new TypeError(`bus.on('${type}'): handler must be a function`)
    let set = handlers.get(type)
    if (!set) handlers.set(type, (set = new Set()))
    // Wrap so the same function can be registered twice and removed independently.
    const entry = { fn }
    set.add(entry)
    return () => set.delete(entry)
  }

  function once(type, fn) {
    const off = on(type, (payload) => {
      off()
      fn(payload)
    })
    return off
  }

  function emit(type, payload) {
    const set = handlers.get(type)
    if (!set || set.size === 0) return
    // Snapshot: handlers added during emit run from the next emit; removed ones still in the snapshot are skipped.
    for (const entry of [...set]) {
      if (set.has(entry)) entry.fn(payload)
    }
  }

  function count(type) {
    return handlers.get(type)?.size ?? 0
  }

  return { on, once, emit, count }
}
