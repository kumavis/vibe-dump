// A new copy of the geometry library for every job. Solids are never freed one by one, and a single copy runs out of memory after some dozen machines; a copy that nobody holds any more is dropped whole.
import Module from 'manifold-3d'
import wasm from 'manifold-3d/manifold.wasm?url'
const compiled = fetch(wasm).then(r => r.arrayBuffer()).then(b => WebAssembly.compile(b))
export const library = async () => { const code = await compiled, K = await Module({ instantiateWasm: (imports, done) => { WebAssembly.instantiate(code, imports).then(done); return {} } }); K.setup(); return K }
