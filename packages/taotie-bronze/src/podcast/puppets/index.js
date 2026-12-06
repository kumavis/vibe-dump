// POUR DECISIONS — the cast. Each loader resolves to a module whose default export is
// { id, name, build(kit, { quality, onProgress }) → Puppet } (see src/podcast/README.md).
// yue (the AXE) is built on src/kit-next (see src/kit-next/PROVENANCE.md); it still takes the src/kit `kit` argument
// (its patina adapter reads the show's src/kit patina uniforms).
export const PUPPETS = {
  ding: () => import('./ding.js'),
  yi: () => import('./yi.js'),
  yue: () => import('./yue.js'),
}
