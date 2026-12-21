// src/scenarios/anatomy-tour.js — WP5. SCAFFOLD STUB (SPEC §5.1 scaffold commit): a valid minimal def with the
// id, title, mode, clock and variants of SPEC §4; update() is a pure no-op until WP5 implements it.

export default {
  id: 'anatomy-tour',
  mode: 'anatomy',
  title: "Anatomy tour",
  subtitle: "A 1 cm cube of forearm skin, true to scale",
  priority: 'P0',
  clock: { kind: 'stops', count: 13 },
  playSeconds: 45,
  variants: [],
  keyframes: [],
  sources: ['sandby2003', 'taylor2013', 'otberg2004', 'jonsson2017', 'seago1985', 'braverman2000', 'montagna1974'],
  caveats: [],
  enter(ctx, variants) {},
  update(state, sec, env, variants) {},
  exit(ctx) {},
}
