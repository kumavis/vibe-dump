// src/ui/index.js — WP5. SCAFFOLD STUB (SPEC §5.1 scaffold commit): entry points of SPEC §5.17; installs a no-op ctx.labels if none.

/** initUI(ctx): installs ctx.labels and registers the §3.1-3.3 labels. */
export function initUI(ctx) {
  if (!ctx.labels) {
    const labels = new Map()
    ctx.labels = {
      register(def) {
        labels.set(def.id, def)
        return { setVisible() {}, highlight() {}, remove: () => labels.delete(def.id) }
      },
      get: (id) => labels.get(id) ?? null,
      list: () => [...labels.keys()],
      setHighlights() {},
    }
  }
}
export function updateUI(ctx, state, dirty) {}
export function onViewUI(ctx, view) {}
