// src/micro/index.js — WP4. SCAFFOLD STUB (SPEC §5.1 scaffold commit): entry points of SPEC §5.17; installs a no-op ctx.micro.

/** initMicro(ctx): installs ctx.micro (pinRegion -> unpin, stats). */
export function initMicro(ctx) {
  if (!ctx.micro) {
    ctx.micro = {
      pinRegion: () => () => {},
      stats: () => ({ bricks: 0, instances: 0, triangles: 0 }),
    }
  }
}
export function updateMicro(ctx, state, dirty) {}
export function onViewMicro(ctx, view) {}
export function onFrameMicro(ctx, dtMs, animT) {}
