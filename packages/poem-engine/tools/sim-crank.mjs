// The crank machine in motion, without shapes of whole parts: every bar, every pocket wall, every degree of the crank.
//   node tools/sim-crank.mjs [small|big]              weights over all situations, whole poems, forces on the crank
//   node tools/sim-crank.mjs [small|big] slop         sloppy prints: play, fat teeth, friction
//   node tools/sim-crank.mjs [small|big] race         how early or late each of the six cam tracks may be, and what goes wrong with a wrong order (control)
//   node tools/sim-crank.mjs [small|big] pick         stage two: a person picks the word, the crank does the rest
//   node tools/sim-crank.mjs memory                   what each register is worth, counted on the poems
//   node tools/sim-crank.mjs train out.json [auto|pick] [hidden 20|18] [seconds per step 35] [seed 1] [start.json]    needs a C compiler
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import * as Ck from '../src/gen/crank.js'
import { rngOf } from '../src/poet.js'
const corpus = JSON.parse(fs.readFileSync(new URL('./train/poems.json', import.meta.url))).poems.map(p => p.split(' ')), arg = process.argv.slice(2), small = arg[0] === 'small'

const verseOf = vocab => corpus.filter(p => p.every(w => vocab.includes(w)))
/** poems -> every state of the registers and the words that may follow */
function situations(poems, vocab, sets) { const M = new Map(), S = sets.map(s => new Set(s)), no = w => vocab.indexOf(w)
  for (const p of poems) { const st = sets.map(() => '.'); for (const w of p) { const k = st.map(no).join(' '); if (!M.has(k)) M.set(k, new Set()); M.get(k).add(no(w)); S.forEach((s, i) => { if (s.has(w)) st[i] = w }) } } return M }
const smallPoems = ['fox sings to moon .', 'moon sings to fox .'].map(p => p.split(' '))

/** one machine writes n words; true if every word and every register was right and nothing jammed */
export function drive(m, o, seed, n, moves = Ck.MOVES) { const rng = rngOf(seed * 77 + 1), S = new Ck.CrankSim(m, { ...o, moves, rng: rngOf(seed * 13 + 5) }), P = new Ck.CrankPoet(m), out = [], pick = moves === Ck.MOVES_PICK, step = 360 / moves.length; let st = P.start, noise = m.patterns[0].map(() => 0)
  for (let t = 0; t < n; t++) { const a = t * 360, r = P.step(st, noise); S.turn(a + 2 * step, o.step || 1)
    const got = S.bit('C').flatMap((x, i) => x ? [i] : []); if (got.join() !== r.words.join()) return { ok: false, why: S.jams[0] || `word ${t + 1}: ${got.map(v => m.vocab[v])} instead of ${r.words.map(v => m.vocab[v])}`, out }
    const v = r.words.length ? r.words[Math.floor(rng() * r.words.length)] : m.V; if (pick) S.held = v; noise = m.patterns[Math.floor(rng() * m.patterns.length)]; if (!m.noise) noise = []
    S.turn(a + (pick ? 5 : 6) * step, o.step || 1); S.noise = noise; if (o.watch) S.log = o.watch; S.turn(a + 360, o.step || 1); S.held = -1; st = P.next(st, v); out.push(m.vocab[v])
    if (S.jams.length) return { ok: false, why: S.jams[0], out }
    if (S.bit('A').join() !== P.inputs(st, noise).join()) return { ok: false, why: `after word ${t + 1} the registers hold ${S.bit('A').join('')} instead of ${P.inputs(st, noise).join('')}`, out } }
  return { ok: true, out } }
const many = (m, o, runs, n, moves) => { let bad = 0, why = ''; for (let i = 0; i < runs; i++) { const r = drive(m, o, i, n, moves); if (!r.ok) { bad++; why ||= r.why } } return [bad, why] }

function weights(m, poems) { const P = new Ck.CrankPoet(m), legal = situations(poems, m.vocab, m.regs.map(r => r.writes.map(v => m.vocab[v]))), seen = new Map([[P.start.join(' '), P.start]]), todo = [P.start], c = { states: 0, turns: 0, none: 0, many: 0, wrong: 0, offered: 0, legal: 0 }, pats = m.noise ? m.patterns : [[]]
  while (todo.length) { const st = todo.pop(), L = legal.get(st.join(' ')) || new Set(), off = new Set(); c.states++
    for (const z of pats) { let w = P.step(st, z).words; c.turns++; if (!w.length) w = [m.V]; if (w.length === 1 && w[0] === m.V && !L.has(m.V)) c.none++; if (w.length > 1) c.many++; if (w.some(v => !L.has(v))) c.wrong++; w.forEach(v => off.add(v)) }
    c.legal += L.size; c.offered += off.size; for (const v of off) { const n = P.next(st, v), k = n.join(' '); if (!seen.has(k)) { seen.set(k, n); todo.push(n) } } }
  return c }
const E = { PLA: 3000, PETG: 2000 }, rate = { PLA: 1.02 / 3.6, PETG: .68 / 3.6 } // tools/spring.py

if (arg[0] === 'memory') { const vocab = [...new Set(corpus.flat())], verse = new Set(corpus.map(p => p.join(' '))), who = 'crow frog fox moth ghost cat .'.split(' '), sky = 'moon rain snow star wind .'.split(' ')
  for (const [name, sets, back] of [['newest word only', [vocab], 0], ['newest word and the word before', [vocab], 1], ['those two + last creature', [vocab, who], 1], ['those two + last weather', [vocab, sky], 1], ['newest word + creature + weather (this machine)', [vocab, [...who, 'of'], sky], 0]]) {
    const S = sets.map(s => new Set(s)), M = new Map(), rng = rngOf(5), key = (st, p) => st.join(' ') + (back ? ' ' + p : ''); let ok = 0; const n = 20000
    for (const p of corpus) { let st = sets.map(() => '.'), b = '.'; for (const w of p) { const k = key(st, b); if (!M.has(k)) M.set(k, new Set()); M.get(k).add(w); b = st[0]; st = st.map((q, i) => S[i].has(w) ? w : q) } }
    for (let i = 0; i < n; i++) { let st = sets.map(() => '.'), b = '.', o = []; while (o.length < 30) { const l = [...M.get(key(st, b)) || ['.']], w = l[Math.floor(rng() * l.length)]; o.push(w); b = st[0]; st = st.map((q, k) => S[k].has(w) ? w : q); if (w === '.') break } if (verse.has(o.join(' '))) ok++ }
    console.log(`${name.padEnd(48)}${String(M.size).padStart(4)} situations, a perfect net with this memory writes ${(100 * ok / n).toFixed(1)} % true poems`) } }
else if (arg[0] === 'train') setTimeout(train)
else { const m = small ? Ck.TINY : Ck.BIG, poems = small ? smallPoems : verseOf(m.vocab), verse = new Set(poems.map(p => p.join(' '))), P = Ck.crankPlan(m), runs = small ? 40 : 16, long = small ? 10 : 15
  if (arg[1] === 'slop') for (const back of [0, .5, 1.2, 1.5]) { const [bad, why] = many(m, { play: .15, fat: .05, lag: .15, mu: .3, step: 2, back }, runs, long); console.log(`drive ${back} times as loose as planned (play 0.15, teeth 0.05 too fat): ${bad} of ${runs} machines went wrong within ${long} words${why ? '  e.g. ' + why : ''}`) }
  if (arg[1] === 'slop') for (const mu of [.3, .5, .8]) for (const back of [0, 1]) { const [bad, why] = many(m, { play: .1, fat: .05, lag: .15, mu, step: 2, back }, runs, long); console.log(`friction ${mu}, drive ${back ? 'as loose as planned' : 'tight'}: ${bad} of ${runs} machines went wrong within ${long} words${why ? '  e.g. ' + why : ''}`) }
  if (arg[1] === 'slop') { const none = { A: 0, B: 0, C: 0, D: 0, G: 0, L: 0 }, [bad, why] = many(m, { play: .15, fat: .05, lag: .15, mu: .3, step: 2, L: { loose: none }, back: Ck.CRANK.loose }, runs, long); console.log(`control, a drive just as loose but grooves that do not go further to make up for it: ${bad} of ${runs} machines went wrong${why ? '  e.g. ' + why : ''}`) }
  if (arg[1] === 'slop') for (const play of [0, .1, .15, .2, .25, .3]) for (const fat of [0, .1]) { const [bad, why] = many(m, { play, fat, lag: .15, mu: .3, step: 2 }, runs, long); console.log(`play ${play.toFixed(2)} mm each way, teeth ${fat} mm too fat, springs 0.15 mm short, friction 0.3: ${bad} of ${runs} machines went wrong within ${long} words${why ? '  e.g. ' + why : ''}`) }
  else if (arg[1] === 'race') { const o = { play: .15, fat: .05, lag: .1, mu: .3 }, r = small ? 5 : 1, n = small ? 8 : 15
    for (const k of 'BCLGDA') { const lim = [-1, 1].map(s => { let d = 0; while (d < 60 && !many(m, { ...o, late: { [k]: s * (d + 3) } }, r, n)[0]) d += 3; return d }); console.log(`cam track ${k}: right from ${lim[0]} degrees early to ${lim[1]} degrees late (moves are 30 degrees apart)`) }
    console.log('wrong orders, as a control:'); const swap = (a, b) => { const q = [...Ck.MOVES], i = q.indexOf(a), j = q.indexOf(b); [q[i], q[j]] = [q[j], q[i]]; return q }
    for (const [name, mv] of [['door shuts after C lets go', swap('L+', 'C-')], ['gates open before B lets go', swap('B-', 'G+')], ['code bars set before the gates open', swap('G+', 'D+')], ['registers copy before the code is set', swap('D+', 'A+')], ['A lets go before the gates shut', swap('G-', 'A-')], ['code bars let go before the gates shut', swap('G-', 'D-')]]) { const [bad, why] = many(m, o, 5, n, Object.assign(mv, { wrong: true })); console.log(`  ${name}: ${bad} of 5 machines fail${why ? ', e.g. ' + why : ''}`) } }
  else if (arg[1] === 'pick') { const q = small ? Ck.TINY_PICK : Ck.BIG_PICK, c = weights(q, small ? poems : verseOf(q.vocab)); console.log(`${q.H} hidden bars, no noise bars, no door. ${c.states} states: ${c.none} stop too early, ${c.many} with a choice, ${c.wrong} with a wrong word; ${c.offered} of ${c.legal} possible next words offered`)
    for (const o of [{}, { play: .15, fat: .1, lag: .15, mu: .3 }, { play: .2, fat: .1, lag: .15, mu: .3 }]) { const [bad, why] = many(q, { ...o, step: 2 }, runs, long, Ck.MOVES_PICK); console.log(`play ${o.play || 0} mm, teeth ${o.fat || 0} mm too fat, springs ${o.lag || 0} mm short, friction ${o.mu || 0}: ${bad} of ${runs} machines went wrong within ${long} words${why ? '  e.g. ' + why : ''}`) }
    const pp = new Ck.CrankPoet(q), rng = rngOf(4), ok = new Set((small ? poems : corpus).map(p => p.join(' '))), all = new Set(); let good = 0; for (let i = 0; i < 5000; i++) { let st = pp.start, o = []; while (o.length < 40) { const w = pp.step(st, []).words, v = w.length ? w[Math.floor(rng() * w.length)] : q.V; st = pp.next(st, v); o.push(q.vocab[v]); if (v === q.V) break } if (ok.has(o.join(' '))) good++; all.add(o.join(' ')) }
    console.log(`picking at random: ${good} of 5000 poems are in the list it learned from, ${all.size} different ones`); console.log(drive(q, {}, 3, 30, Ck.MOVES_PICK).out.join(' ')) }
  else { const c = weights(m, poems); console.log(`${m.V} words, ${m.H} hidden bars, ${P.R} register and noise bars, ${m.e} code bars, ${P.G} gates. ${c.states} states the machine can get into, ${c.turns} with every noise pattern: ${c.none} stop too early, ${c.many} free two words, ${c.wrong} free a wrong word. It offers ${c.offered} of ${c.legal} possible next words.`)
    const poet = new Ck.CrankPoet(m), rng = rngOf(2), all = new Map(); let st = poet.start, o = [], good = 0, n = 5000, i = 0; while (i < n) { const w = poet.step(st, m.patterns[Math.floor(rng() * m.patterns.length)]).words[0] ?? m.V; st = poet.next(st, w); o.push(m.vocab[w]); if (m.vocab[w] === '.' || o.length > 40) { const s = o.join(' '); if (verse.has(s)) good++; all.set(s, (all.get(s) || 0) + 1); o = []; i++ } }
    console.log(`as arithmetic: ${good} of ${n} poems are in the list it learned from, ${all.size} different ones`)
    const peak = {}; let top = [0, 0], work = 0; const K = Ck.cam({ ...Ck.CRANK }), slope = (k, a) => Math.abs(K.at(k, (a + .5) % 360) - K.at(k, (a + 359.5) % 360)) / (Math.PI / 180)
    const r = drive(m, { play: .15, fat: .05, lag: .1, mu: .3, watch: S => { let T = 0; for (const k of 'ABCDG') { const F = Math.abs(S.force(k, rate.PLA)); peak[k] = Math.max(peak[k] || 0, F); T += F * (slope(k, S.angle % 360) + .25 * 50) } T /= 1000; work = Math.max(work, T); if (T > top[0]) top = [T, S.angle % 360] } }, 1, small ? 60 : 90)
    console.log(`every bar and every degree of the crank (play 0.15 mm, teeth 0.05 mm too fat, springs 0.1 mm short, friction 0.3): ${r.ok ? 'all ' + r.out.length + ' words and every register right' : r.why}\n  ${r.out.join(' ').replace(/ \./g, '.\n ')}`)
    console.log(`pull on each spine at most (PLA): ${Object.entries(peak).map(([k, f]) => k + ' ' + f.toFixed(1) + ' N').join(', ')}. Crank torque at most ${top[0].toFixed(2)} Nm at ${top[1]} degrees with cam tracks 50 mm from the axle and friction 0.25: ${(top[0] / .06).toFixed(0)} N on a 60 mm crank`) } }

// ---------------------------------------------------------------- training
// auto: exactly one legal word for every situation and every noise pattern.   pick: every legal word free, and no other
// 1 start from a plan with more hidden bars than needed, its first bars frozen   2 let everything move   3 take hidden bars out one at a time and repair
function train() { const [, out, kind = 'auto', hidden = kind === 'auto' ? '20' : '18', secs = '35', seed = '1', from] = arg, auto = kind === 'auto', least = +hidden, rng = rngOf(+seed), who = 'crow frog fox moth ghost cat'.split(' '), sky = 'moon rain snow star wind'.split(' '), codes = [3, 5, 9, 6, 10, 12], k = 4, e = 6, nz = auto ? k : 0
  const vocab = [...who, ...sky, ...'gray pale small lost sleeps sings waits calls falls fades burns the no dreams of — .'.split(' ')], V = vocab.length - 1, ix = w => vocab.indexOf(w), n = e + k + k + 1 + nz, dig = q => [...q.replace(/ /g, '')].map(Number)
  const regs = [{ name: 'newest word', writes: vocab, tap: 0, bits: e }, { name: 'creature', writes: [...who, '.', 'of'], tap: 0, bits: k }, { name: 'weather', writes: [...sky, '.'], tap: 0, bits: k + 1 }], M = situations(corpus, vocab, regs.map(r => r.writes)), rows = [...M].map(([q, l]) => { l = [...l].filter(v => v < V); return `${q} ${l.length} ${l.join(' ')}` })
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'crank-')), f = q => path.join(dir, q); fs.writeFileSync(f('a.c'), C); execFileSync('cc', ['-O3', '-march=native', '-w', `-DWC=${Math.ceil(M.size / 64)}`, `-DNZ=${auto ? codes.length : 1}`, '-o', f('a'), f('a.c'), '-lm']); fs.writeFileSync(f('rows'), `${M.size} ${V} 3\n${rows.join('\n')}\n`)
  const anneal = (W, H, t, T0, T1, cost, env, s = seed) => { fs.writeFileSync(f('in'), W.map(q => q.join(' ')).join('\n')); const r = execFileSync(f('a'), [f('rows'), t, T0, T1, s, H, e, `0:${e},0:${k},0:${k + 1}`, auto ? codes.join() : '-', nz, ...cost, f('in')].map(String), { env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim().split('\n').map(l => l.trim().split(/ +/).map(Number)), c = r.pop(); return { W: r, wrong: c[0], stuck: c[1], two: auto ? c[2] : 0, miss: c[3], ok: !c[0] && !c[1] && (auto ? !c[2] : !c[3]) } }
  const tell = (H, r) => console.log(`${H} hidden bars: ${r.wrong} wrong, ${r.stuck} stuck, ${r.two} with two words, ${r.miss} words never offered`), mild = { OPEN: '.8', EARLY: auto ? '2,6' : '0,0' }, cost = auto ? [.7, 1.5, .7, .5, .25] : [2, 3, 0, 1, .7]; let H = 24, r
  if (from) { const o = JSON.parse(fs.readFileSync(from)); H = o.H; r = { W: [o.E, o.W1, o.W2].map(dig), ok: true } }
  else { // the plan: k bars pass the noise on after a word that asks for a new creature or weather, k + k pass the memories on after "the" and "of"
    const m1 = auto ? k : 0, m2 = m1 + k, fix = m2 + k, two = i => Array.from({ length: k }, (_, j) => codes[i] >> j & 1), Em = vocab.map(() => Array.from({ length: e }, () => +(rng() < .5))), W1 = Array.from({ length: n }, () => new Array(H).fill(0)), W2 = Array.from({ length: H }, () => new Array(V).fill(0))
    who.forEach((w, i) => { Em[ix(w)] = [...two(i), 0, 0] }); sky.forEach((w, i) => { Em[ix(w)] = [...two(i), 1, 0] }); Em[ix('the')] = [1, 1, 1, 1, 1, 1]; Em[ix('of')] = [0, 0, 0, 0, 0, 1]; Em[V] = [0, 0, 0, 0, 0, 0]; for (const w of ['gray', 'pale', 'small', 'lost', 'no']) Em[ix(w)][e - 1] = 0
    for (let j = 0; j < k; j++) { if (auto) W1[e - 1][j] = W1[n - k + j][j] = 1; W1[e - 1][m1 + j] = 2; W1[e + j][m1 + j] = 1; W1[e - 1][m2 + j] = 2; W1[e + k + j][m2 + j] = 1; for (const [ws, h] of [[who, m1], [sky, m2]]) ws.forEach((w, i) => { if (two(i)[j]) { W2[h + j][ix(w)] = 1; if (auto) W2[j][ix(w)] = 1 } }) }
    for (let h = fix; h < H; h++) { for (let i = 0; i < n - nz; i++) W1[i][h] = rng() < .82 ? 0 : 1 + (rng() < .5); for (let v = 0; v < V; v++) W2[h][v] = +(rng() < .2) }
    const keep = [...who, ...sky, 'the', 'of'].reduce((a, w) => a + 2 ** ix(w), 0); r = anneal([Em, W1, W2].map(q => q.flat()), H, +secs, 1.5, .1, auto ? [.5, 1, .5, .5, .25] : cost, { ...mild, FREEZE: `${fix},11,${keep}` }); tell(H, r); r = anneal(r.W, H, secs * 1.6, .3, .03, cost, mild); tell(H, r) }
  while (r.ok && H > least) { const drop = h => [r.W[0], r.W[1].filter((_, i) => i % H !== h), r.W[2].filter((_, i) => Math.floor(i / V) !== h)], order = Array.from({ length: H }, (_, h) => [anneal(drop(h), H - 1, .002, .01, .01, cost, mild), h]).map(([q, h]) => [q.wrong + q.stuck + q.two + q.miss / 4 + rng() * 3, h]).sort((a, b) => a[0] - b[0]); let q, i = 0
    do { q = anneal(drop(order[Math.floor(i / 2)][1]), H - 1, +secs, [.3, .4, .2][i % 3], .03, cost, mild, Math.floor(rng() * 1e6)); tell(H - 1, q) } while (!q.ok && ++i < 5); if (!q.ok) break; r = q; H-- }
  fs.rmSync(dir, { recursive: true }); const cut = (a, q) => Array.from({ length: a.length / q }, (_, i) => a.slice(i * q, i * q + q).join('')).join(' '), o = { vocab: vocab.join(' '), e, H, noise: nz, patterns: auto ? codes : [0], regs: regs.map(q => ({ ...q, writes: q.writes.join(' ') })), E: cut(r.W[0], e), W1: cut(r.W[1], H), W2: cut(r.W[2], V) }
  fs.writeFileSync(out, JSON.stringify(o)); console.log(`${H} hidden bars${r.ok ? '' : ', NOT without mistakes'}. States the machine reaches: ${JSON.stringify(weights(Ck.unpack(o), corpus))}`) }
const C = String.raw`// Simulated annealing for the crank machine: two layers of crossings, one bit per situation and noise pattern.
//   rows seconds T0 T1 seed H bits "start:length,..." "noise patterns, or -" noise_bars wrong none two missed near [start file]        (compile with -DWC=words per pattern -DNZ=patterns)
// Between A and B: 0 open, 1 blocks when A has moved, 2 blocks at rest. Between B and C only 0 or 1, because B must be able to go home under a held word.
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <time.h>
#define WD (WC * NZ)
typedef uint64_t u64; typedef struct { u64 w[WD]; } vec; typedef struct { u64 w[WC]; } row;
#define F for (int q = 0; q < WD; q++)
#define G for (int q = 0; q < WC; q++)
static int Nc, V, R, H, e, n, nr, rb[4], rl[4], reg[64], bit[64]; static char E[64][16], W1[64][64], W2[64][64], bE[64][16], b1[64][64], b2[64][64];
static vec all, blank, leg[64], mask[4][64], x[64], hb[64], c1[64], c2[64], c3[64], sx[64], sh[64], s1[64], s2[64], s3[64]; static row legc[64], early, first; static int x1, x2, fz, fv; static u64 fe; // situations early in a poem are few and decide its variety: their words count more
static double wi, wn, wt, wm, sm, mu = 1.6; static int cnt[5]; // wrong, none, two, missed, legal
static u64 s0; static inline double rnd(void) { s0 ^= s0 << 13; s0 ^= s0 >> 7; s0 ^= s0 << 17; return (s0 >> 11) * (1. / 9007199254740992.); }
#define P __builtin_popcountll
static void hid(int h) { vec o = {{0}}; for (int i = 0; i < n; i++) { if (W1[i][h] == 1) F o.w[q] |= x[i].w[q]; else if (W1[i][h] == 2) F o.w[q] |= ~x[i].w[q]; } F hb[h].w[q] = ~o.w[q] & all.w[q]; }
static void wrd(int v) { vec o = {{0}}, p = {{0}}, r = {{0}}; for (int h = 0; h < H; h++) if (W2[h][v]) F { u64 z = hb[h].w[q]; r.w[q] |= p.w[q] & z; p.w[q] |= o.w[q] & z; o.w[q] |= z; } c1[v] = o; c2[v] = p; c3[v] = r; }
static double cost(void) { vec a = {{0}}, b = {{0}}, c = {{0}}, t = {{0}}, bad = {{0}}; int ill = 0, no = 0, near = 0, two = 0, m1 = 0, m2 = 0, m3 = 0, raw = 0;
  for (int v = 0; v < V; v++) F { u64 g = leg[v].w[q], f = ~c1[v].w[q] & all.w[q], y = f & ~g; ill += P(y); bad.w[q] |= y; f &= g; t.w[q] |= a.w[q] & f; a.w[q] |= f; b.w[q] |= g & ~c2[v].w[q]; c.w[q] |= g & ~c3[v].w[q]; }
  F { u64 k = all.w[q] & ~blank.w[q]; no += P(k & ~a.w[q]); near += P(k & ~b.w[q]) + P(k & ~c.w[q]); two += P(t.w[q]); if (wt > 0) bad.w[q] |= t.w[q]; }
  for (int v = 0; v < V; v++) { row o = {{0}}, p = {{0}}, r = {{0}}; for (int z = 0; z < NZ; z++) G { int k = z * WC + q; o.w[q] |= ~(c1[v].w[k] | bad.w[k]); p.w[q] |= ~c2[v].w[k]; r.w[q] |= ~c3[v].w[k]; } G { u64 g = legc[v].w[q], a1 = g & ~o.w[q], a2 = g & ~p.w[q], a3 = g & ~r.w[q]; raw += P(a1); m1 += P(a1) + x1 * P(a1 & early.w[q]) + x2 * P(a1 & first.w[q]); m2 += P(a2) + x1 * P(a2 & early.w[q]) + x2 * P(a2 & first.w[q]); m3 += P(a3) + x1 * P(a3 & early.w[q]) + x2 * P(a3 & first.w[q]); } }
  cnt[0] = ill; cnt[1] = no; cnt[2] = two; cnt[3] = raw; return (ill * wi + no * wn + near * wn + (wt > 0 ? two * wt : 0)) + m1 * wm + (m2 + m3) * sm; }
static void inputs(void) { for (int i = 0; i < n - nr; i++) { memset(&x[i], 0, sizeof(vec)); for (int v = 0; v <= V; v++) if (E[v][bit[i]]) F x[i].w[q] |= mask[reg[i]][v].w[q]; } }
int main(int ac, char **av) { if (ac < 16) return 1; FILE *f = fopen(av[1], "r"); double secs = atof(av[2]), T0 = atof(av[3]), T1 = atof(av[4]); s0 = 88172645463325252ULL ^ ((u64)atoll(av[5]) * 2654435761ULL); for (int i = 0; i < 30; i++) rnd(); H = atoi(av[6]); e = atoi(av[7]);
  if (!f || fscanf(f, "%d%d%d", &Nc, &V, &R) != 3 || Nc > WC * 64) return 2; { char *p = av[8]; for (int k = 0; k < R; k++) { rb[k] = strtol(p, &p, 10); p++; rl[k] = strtol(p, &p, 10); p++; for (int j = 0; j < rl[k]; j++) reg[n] = k, bit[n++] = rb[k] + j; } }
  nr = atoi(av[10]); { char *p = av[9]; for (int z = 0; z < NZ && nr; z++) { int k = strtol(p, &p, 10); p++; for (int j = 0; j < nr; j++) if (k >> j & 1) G x[n + j].w[z * WC + q] = ~0ull; } } n += nr;
  wi = atof(av[11]); wn = atof(av[12]); wt = atof(av[13]); wm = atof(av[14]); sm = atof(av[15]); if (getenv("EARLY")) sscanf(getenv("EARLY"), "%d,%d", &x1, &x2); if (getenv("FREEZE")) sscanf(getenv("FREEZE"), "%d,%d,%lu", &fz, &fv, &fe); if (getenv("OPEN")) mu = atof(getenv("OPEN"));
  for (int c = 0; c < Nc; c++) { int m, v, K[4]; for (int k = 0; k < R; k++) if (fscanf(f, "%d", K + k) != 1) return 3; if (fscanf(f, "%d", &m) != 1) return 3; cnt[4] += m; u64 b = 1ull << c % 64; if (R == 3 && K[2] == V) { early.w[c / 64] |= b; if (K[1] == V) first.w[c / 64] |= b; }
    for (int z = 0; z < NZ; z++) { int q = z * WC + c / 64; all.w[q] |= b; if (!m) blank.w[q] |= b; for (int k = 0; k < R; k++) mask[k][K[k]].w[q] |= b; } while (m--) { if (fscanf(f, "%d", &v) != 1) return 3; legc[v].w[c / 64] |= b; for (int z = 0; z < NZ; z++) leg[v].w[z * WC + c / 64] |= b; } }
  F for (int j = n - nr; j < n; j++) x[j].w[q] &= all.w[q];
  if (ac > 16) { FILE *g = fopen(av[16], "r"); int q; for (int i = 0; i <= V; i++) for (int j = 0; j < e; j++) { if (fscanf(g, "%d", &q) != 1) return 4; E[i][j] = q; } for (int i = 0; i < n; i++) for (int j = 0; j < H; j++) { if (fscanf(g, "%d", &q) != 1) return 4; W1[i][j] = q; } for (int i = 0; i < H; i++) for (int j = 0; j < V; j++) { if (fscanf(g, "%d", &q) != 1) return 4; W2[i][j] = q; } }
  else { for (int i = 0; i < V; i++) for (int j = 0; j < e; j++) E[i][j] = rnd() < .5; for (int i = 0; i < n; i++) for (int j = 0; j < H; j++) W1[i][j] = rnd() < 2.5 / n ? 1 + (rnd() < .5) : 0; for (int i = 0; i < H; i++) for (int j = 0; j < V; j++) W2[i][j] = rnd() < 2.5 / H; }
  inputs(); for (int h = 0; h < H; h++) hid(h); for (int v = 0; v < V; v++) wrd(v); double tot = cost(), bt = 1e18, T = T0; clock_t t0 = clock(); long it = 0; double p1 = .85 * n * H / (double)(n * H + H * V);
  for (;; it++) { if (it % 200 == 0) { double u = (double)(clock() - t0) / CLOCKS_PER_SEC / secs; if (u >= 1 || bt < 1e-9) break; T = T0 * pow(T1 / T0, u); }
    double r = rnd(), pen = 0; int kind, a, b, a2 = 0, o, o2 = 0; u64 ch = 0, cv = 0, ci = 0; vec old;
    if (r < .85) { int first = r < p1, m = first ? n : H; a = rnd() * m; b = rnd() * (first ? H : V); char(*W)[64] = first ? W1 : W2; if (first ? b < fz : a < fz && b < fv) continue; o = W[a][b]; kind = first ? 0 : 1;
      if (rnd() < .7) { W[a][b] = first ? (o + 1 + (int)(rnd() * 2)) % 3 : !o; pen = T * mu * ((W[a][b] > 0) - (o > 0)); } else { kind += 2; a2 = rnd() * m; o2 = W[a2][b]; if (o == o2 || (!first && a2 < fz && b < fv)) continue; W[a][b] = o2; W[a2][b] = o; }
      if (first) { sh[b] = hb[b]; hid(b); if (memcmp(&hb[b], &sh[b], sizeof(vec))) ch = 1ull << b; } else { s1[b] = c1[b]; s2[b] = c2[b]; s3[b] = c3[b]; wrd(b); cv = 1ull << b; } }
    else { kind = 4; a = rnd() * V; if (fe >> a & 1) continue; b = rnd() * e; E[a][b] ^= 1; for (int i = 0; i < n - nr; i++) if (bit[i] == b) { int any = 0; sx[i] = x[i]; F { x[i].w[q] ^= mask[reg[i]][a].w[q]; } ci |= 1ull << i; }
      for (int h = 0; h < H; h++) { int any = 0; for (u64 t = ci; t; t &= t - 1) any |= W1[__builtin_ctzll(t)][h]; if (any) { old = hb[h]; hid(h); if (memcmp(&hb[h], &old, sizeof old)) { sh[h] = old; ch |= 1ull << h; } } } }
    if (ch) for (int v = 0; v < V; v++) { int any = 0; for (u64 t = ch; t; t &= t - 1) any |= W2[__builtin_ctzll(t)][v]; if (any) { s1[v] = c1[v]; s2[v] = c2[v]; s3[v] = c3[v]; wrd(v); cv |= 1ull << v; } }
    double nt = cv ? cost() : tot, d = nt - tot + pen;
    if (d <= 0 || rnd() < exp(-d / T)) { tot = nt; if (tot < bt - 1e-9) { bt = tot; memcpy(bE, E, sizeof E); memcpy(b1, W1, sizeof W1); memcpy(b2, W2, sizeof W2); } }
    else { for (; cv; cv &= cv - 1) { int v = __builtin_ctzll(cv); c1[v] = s1[v]; c2[v] = s2[v]; c3[v] = s3[v]; } for (; ch; ch &= ch - 1) { int h = __builtin_ctzll(ch); hb[h] = sh[h]; } for (; ci; ci &= ci - 1) { int i = __builtin_ctzll(ci); x[i] = sx[i]; }
      if (kind == 4) E[a][b] ^= 1; else { char(*W)[64] = kind & 1 ? W2 : W1; W[a][b] = o; if (kind > 1) W[a2][b] = o2; } } }
  memcpy(E, bE, sizeof E); memcpy(W1, b1, sizeof W1); memcpy(W2, b2, sizeof W2); inputs(); for (int h = 0; h < H; h++) hid(h); for (int v = 0; v < V; v++) wrd(v); double k = cost(); if (fabs(k - bt) > 1e-6) fprintf(stderr, "BOOKKEEPING %f %f\n", k, bt);
  fprintf(stderr, "hidden %d bits %d noise %d seed %s open %.1f cost %.2f: %d wrong, %d stuck, %d with two, %d of %d never offered (%d situations x %d) %ldk moves %.0fs\n", H, e, nr, av[5], mu, bt, cnt[0], cnt[1], cnt[2], cnt[3], cnt[4], Nc, NZ, it / 1000, (double)(clock() - t0) / CLOCKS_PER_SEC);
  for (int i = 0; i <= V; i++) for (int j = 0; j < e; j++) printf("%d ", E[i][j]); puts(""); for (int i = 0; i < n; i++) for (int j = 0; j < H; j++) printf("%d ", W1[i][j]); puts(""); for (int i = 0; i < H; i++) for (int j = 0; j < V; j++) printf("%d ", W2[i][j]); puts(""); printf("%d %d %d %d\n", cnt[0], cnt[1], cnt[2], cnt[3]); return 0; }
`
