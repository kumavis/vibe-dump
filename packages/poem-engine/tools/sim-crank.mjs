// The crank machine in motion, without shapes of whole parts: every bar, every pocket wall, every degree of the crank.
//   node tools/sim-crank.mjs [small|big]              weights over all situations, whole poems, forces on the crank
//   node tools/sim-crank.mjs [small|big] slop         sloppy prints: play, fat teeth, friction
//   node tools/sim-crank.mjs [small|big] race         how early or late each of the six cam tracks may be, and what goes wrong with a wrong order (control)
//   node tools/sim-crank.mjs [small|big] pick         stage two: a person picks the word, the crank does the rest
//   node tools/sim-crank.mjs memory                   what each register is worth, counted on the poems
//   node tools/sim-crank.mjs train out.json [auto|pick] [hidden 20] [seconds 45] [seed 1]    needs a C compiler
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import * as Ck from '../src/gen/crank.js'
import { rngOf } from '../src/poet.js'
const corpus = JSON.parse(fs.readFileSync(new URL('./train/poems.json', import.meta.url))).poems.map(p => p.split(' ')), arg = process.argv.slice(2), small = arg[0] === 'small'

const verseOf = (vocab, dreams) => corpus.filter(p => (!dreams || p.includes('dreams')) && p.every(w => vocab.includes(w)))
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
else { const m = small ? Ck.TINY : Ck.BIG, poems = small ? smallPoems : verseOf(m.vocab, true), verse = new Set(poems.map(p => p.join(' '))), P = Ck.crankPlan(m), runs = small ? 40 : 8, long = small ? 10 : 15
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
// auto: 19 words, and exactly one legal word for every state and every noise pattern.   pick: all 27 words, every legal word free and no other
function train() { const [, out, kind = 'auto', hidden = '20', secs = '45', seed = '1'] = arg, auto = kind === 'auto', H = +hidden, rng = rngOf(+seed)
  const who = (auto ? 'crow fox ghost' : 'crow frog fox moth ghost cat').split(' '), sky = (auto ? 'moon rain snow' : 'moon rain snow star wind').split(' '), codes = auto ? [1, 2, 4] : [3, 5, 9, 6, 10, 12], k = auto ? 3 : 4, e = k + 2, nz = auto ? k : 0
  const vocab = [...who, ...sky, ...(auto ? 'lost' : 'gray pale small lost').split(' '), ...'sleeps sings waits calls falls fades burns the no dreams of — .'.split(' ')], V = vocab.length - 1, ix = w => vocab.indexOf(w), poems = verseOf(vocab, auto)
  const regs = [{ name: 'newest word', writes: vocab, tap: 0, bits: e }, { name: 'creature', writes: [...who, '.', 'of'], tap: 0, bits: k }, { name: 'weather', writes: [...sky, '.'], tap: 0, bits: k + 1 }], M = situations(poems, vocab, regs.map(r => r.writes)), n = e + k + k + 1 + nz
  // rare kinds of state count more: each kind gets about 12 rows
  const kinds = new Map(), of = ix('of'), group = v => v < who.length ? 'who' : v < who.length + sky.length ? 'sky' : v; for (const [q, s] of M) { const [a, b, c] = q.split(' ').map(Number), g = [group(a), b === V, b === of, c === V].join(), l = [...s].filter(v => v < V); if (!kinds.has(g)) kinds.set(g, []); kinds.get(g).push(`${q} ${l.length} ${l.join(' ')}`) }
  const rows = [...kinds.values()].flatMap(l => Array.from({ length: Math.max(1, Math.round(12 / l.length)) }, () => l).flat()); while (rows.length % 8) rows.push(rows[0])
  // start from a plan: k hidden bars pass the noise on after a word that asks for a new creature or weather, k + k pass the memories on after "the" and "of"
  const two = i => Array.from({ length: k }, (_, j) => codes[i] >> j & 1), Em = vocab.map(() => Array.from({ length: e }, () => +(rng() < .5))), W1 = Array.from({ length: n }, () => new Array(H).fill(0)), W2 = Array.from({ length: H }, () => new Array(V).fill(0)), m1 = auto ? k : 0, m2 = m1 + k, fix = m2 + k
  who.forEach((w, i) => { Em[ix(w)] = [...two(i), 0, 0] }); sky.forEach((w, i) => { Em[ix(w)] = [...two(i), 1, 0] }); Em[ix('the')] = Em[0].map(() => 1); Em[of] = [...Em[0].slice(1).map(() => 0), 1]; Em[V] = Em[0].map(() => 0); for (const w of ['gray', 'pale', 'small', 'lost', 'no']) if (ix(w) >= 0) Em[ix(w)][e - 1] = 0
  for (let j = 0; j < k; j++) { if (auto) W1[e - 1][j] = W1[n - k + j][j] = 1; W1[e - 1][m1 + j] = 2; W1[e + j][m1 + j] = 1; W1[e - 1][m2 + j] = 2; W1[e + k + j][m2 + j] = 1; for (const [ws, h] of [[who, m1], [sky, m2]]) ws.forEach((w, i) => { if (two(i)[j]) { W2[h + j][ix(w)] = 1; if (auto) W2[j][ix(w)] = 1 } }) }
  for (let h = fix; h < H; h++) { for (let i = 0; i < n - nz; i++) W1[i][h] = rng() < .8 ? 0 : 1 + (rng() < .5); for (let v = 0; v < V; v++) W2[h][v] = +(rng() < .3) }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'crank-')), f = q => path.join(dir, q); fs.writeFileSync(f('a.c'), C); execFileSync('cc', ['-O3', '-march=native', '-w', '-o', f('a'), f('a.c'), '-lm']); fs.writeFileSync(f('rows'), `${rows.length} ${V} 3\n${rows.join('\n')}\n`); fs.writeFileSync(f('init'), [Em, W1, W2].map(q => q.flat().join(' ')).join('\n'))
  const env = { ...process.env, FREEZE: '' + (auto ? fix : 0), FW: '' + (auto ? who.length + sky.length : 0), FE: [...who, ...sky, 'the', 'of'].map(ix).join(), ...(auto ? { NOISE: codes.join() } : {}) }; if (!auto) delete env.NOISE
  const raw = execFileSync(f('a'), [f('rows'), secs, 2, .1, seed, H, e, nz, 0, auto ? .02 : .15, auto ? 2 : 0, auto ? .5 : 0, 0, e, 0, k, 0, k + 1, f('init')].map(String), { env, stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim().split('\n').map(l => l.trim().split(/ +/)); fs.rmSync(dir, { recursive: true })
  const cut = (a, q) => Array.from({ length: a.length / q }, (_, i) => a.slice(i * q, i * q + q).join('')).join(' '), o = { vocab: vocab.join(' '), e, H, noise: nz, patterns: auto ? codes : [0], regs: regs.map(r => ({ ...r, writes: r.writes.join(' ') })), E: cut(raw[0], e), W1: cut(raw[1], H), W2: cut(raw[2], V) }
  fs.writeFileSync(out, JSON.stringify(o)); const m = Ck.unpack(o), P = new Ck.CrankPoet(m); let wrong = 0, less = 0, total = 0, stop = 0; for (const [q, l] of M) for (const z of auto ? m.patterns : [[]]) { const w = P.step(q.split(' ').map(Number), z).words, ends = l.has(V); total++; if (w.some(v => !l.has(v)) || auto && w.length > 1) wrong++; if (!w.length && !ends) stop++; if (!auto && [...l].some(v => v < V && !w.includes(v))) less++ }
  console.log(`${poems.length} poems, ${M.size} situations, ${total} with noise: ${wrong} wrong, ${stop} stop too early${auto ? '' : `, ${less} lack a word`}`); console.log('states the machine reaches:', JSON.stringify(weights(m, poems))) }
const C = String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <time.h>
#include <stdint.h>
typedef uint8_t u8;
#define MR 6144
#define MC 768
static int zp[64];static int Nc,V,R,H,e,nr,NZ,NR,n,rb[4],rl[4],off[4],twos;static int K[MC][4];
static u8 leg[40][MR]__attribute__((aligned(64))),x[40][MR]__attribute__((aligned(64))),hb[40][MR]__attribute__((aligned(64))),vb[40][MR]__attribute__((aligned(64))),nl[MR]__attribute__((aligned(64))),ni[MR]__attribute__((aligned(64))),sb[MR]__attribute__((aligned(64)));
static u8 shb[40][MR],svb[40][MR],snl[MR],sni[MR],ssb[MR],bl[MR];static int cov[40];
static u8 E[41][12],W1[40][40],W2[40][40],legc[40][MC];
static uint64_t s0;static inline double rnd(){s0^=s0<<13;s0^=s0>>7;s0^=s0<<17;return (s0>>11)*(1./9007199254740992.);}
static double cIll,cNone,cTwo,cSoft,cMiss;
static inline u8 BLs(int w,int b){return w==1?b:w==2?!b:0;}
static double rowcost(){int a=0,b=0,c=0,d=0;for(int i=0;i<NR;i++){u8 z=(nl[i]==0)&!bl[i];a+=ni[i];b+=z;c+=nl[i]>1?nl[i]-1:0;u8 q=sb[i]>7?6:(u8)(sb[i]-1);d+=z?q:0;}return (a*cIll+b*cNone+c*cTwo+d*cSoft)/NZ;}
static int mw[MC];
static u8 one[MR];
static int covOf(int v){int m=0;u8 o[MC];memset(o,0,Nc);for(int z=0;z<NZ;z++){u8*p=vb[v]+z*Nc,*q=one+z*Nc;for(int i=0;i<Nc;i++)o[i]|=(p[i]==0)&q[i];}for(int i=0;i<Nc;i++)m+=mw[i]&-(legc[v][i]&!o[i]);return m;}
static void covAll(){for(int i=0;i<NR;i++)one[i]=(cTwo>0?nl[i]==1:nl[i]>0)&(ni[i]==0);for(int v=0;v<V;v++)cov[v]=covOf(v);}
static void addv(int v,const u8*o,const u8*nw){ // remove old column, add new
 const u8*L=leg[v];for(int i=0;i<NR;i++){u8 a=o[i]==0,b=nw[i]==0;nl[i]+=(b-a)&-(L[i]);ni[i]+=(b-a)&~-(L[i])&0xff;sb[i]+=(nw[i]-o[i])&-(L[i]);}}
static int boost=-1;static double lim=1e18,cv;static double total(){double R=rowcost();if(R>lim)return 1e9;covAll();int m=0;for(int v=0;v<V;v++)m+=cov[v]*(v==boost?8:1);cv=m*cMiss;return R+cv;}
static void setx(){for(int z=0;z<NZ;z++)for(int c=0;c<Nc;c++){int r=z*Nc+c;for(int k=0;k<R;k++)for(int j=0;j<rl[k];j++)x[off[k]+j][r]=E[K[c][k]][rb[k]+j];for(int j=0;j<nr;j++)x[off[R]+j][r]=zp[z]>>j&1;}}
static void full(){setx();memset(nl,0,NR);memset(ni,0,NR);memset(sb,0,NR);for(int h=0;h<H;h++)for(int r=0;r<NR;r++){int s=0;for(int i=0;i<n;i++)s+=BLs(W1[i][h],x[i][r]);hb[h][r]=s;}
 for(int v=0;v<V;v++){for(int r=0;r<NR;r++){int s=0;for(int h=0;h<H;h++)s+=BLs(W2[h][v],hb[h][r]==0);vb[v][r]=s;if(leg[v][r]){nl[r]+=!s;sb[r]+=s;}else ni[r]+=!s;}}covAll();}
static int hsav[40],nh,vsav[40],nv;static u8 hs[40],vs[40];
static void begin(){nh=nv=0;memset(hs,0,40);memset(vs,0,40);memcpy(snl,nl,NR);memcpy(sni,ni,NR);memcpy(ssb,sb,NR);}
static void sv(int v){if(!vs[v]){vs[v]=1;vsav[nv++]=v;memcpy(svb[v],vb[v],NR);}}
static void sh(int h){if(!hs[h]){hs[h]=1;hsav[nh++]=h;memcpy(shb[h],hb[h],NR);}}
static void finishv(){for(int i=0;i<nv;i++){int v=vsav[i];addv(v,svb[v],vb[v]);}}
static void prop(int h){ // hb[h] changed from shb[h]
 u8 up[MR],dn[MR];int any=0;for(int r=0;r<NR;r++){u8 a=shb[h][r]==0,b=hb[h][r]==0;up[r]=b&!a;dn[r]=a&!b;any|=a^b;}if(!any)return;
 for(int v=0;v<V;v++){int w=W2[h][v];if(!w)continue;sv(v);u8*p=vb[v];if(w==1)for(int r=0;r<NR;r++)p[r]+=up[r]-dn[r];else for(int r=0;r<NR;r++)p[r]+=dn[r]-up[r];}}
static void undo(){for(int i=0;i<nv;i++){int v=vsav[i];memcpy(vb[v],svb[v],NR);}for(int i=0;i<nh;i++)memcpy(hb[hsav[i]],shb[hsav[i]],NR);memcpy(nl,snl,NR);memcpy(ni,sni,NR);memcpy(sb,ssb,NR);}
static int frz,fw,fe[41];
int main(int ac,char**av){if(getenv("BOOST"))boost=atoi(getenv("BOOST"));FILE*f=fopen(av[1],"r");double secs=atof(av[2]),T0=atof(av[3]),T1=atof(av[4]);s0=88172645463325252ULL^(atoll(av[5])*2654435761ULL);H=atoi(av[6]);e=atoi(av[7]);nr=atoi(av[8]);twos=atoi(av[9]);cMiss=atof(av[10]);cTwo=atof(av[11]);cSoft=atof(av[12]);cIll=2;frz=getenv("FREEZE")?atoi(getenv("FREEZE")):0;fw=getenv("FW")?atoi(getenv("FW")):0;{char*q=getenv("FE");if(q)for(q=strtok(q,",");q;q=strtok(0,","))fe[atoi(q)]=1;}cNone=12;for(int i=0;i<30;i++)rnd();
 if(fscanf(f,"%d%d%d",&Nc,&V,&R)!=3)return 1;NZ=1<<nr;for(int i=0;i<NZ;i++)zp[i]=i;{char*q=getenv("NOISE");if(q){NZ=0;for(q=strtok(q,",");q;q=strtok(0,","))zp[NZ++]=atoi(q);}}NR=Nc*NZ;if(NR>MR)return 2;n=0;for(int k=0;k<R;k++){rb[k]=atoi(av[13+2*k]);rl[k]=atoi(av[14+2*k]);off[k]=n;n+=rl[k];}off[R]=n;n+=nr;
 for(int c=0;c<Nc;c++){int m,q;for(int k=0;k<R;k++)if(fscanf(f,"%d",&K[c][k])!=1)return 1;if(fscanf(f,"%d",&m)!=1)return 1;if(!m)for(int z=0;z<NZ;z++)bl[z*Nc+c]=1;while(m--){if(fscanf(f,"%d",&q)!=1)return 1;legc[q][c]=1;for(int z=0;z<NZ;z++)leg[q][z*Nc+c]=1;}mw[c]=R<3||K[c][2]!=V?1:K[c][1]==V?15:4;}
 const char*init=ac>13+2*R?av[13+2*R]:0;if(init){FILE*g=fopen(init,"r");int q;for(int i=0;i<=V;i++)for(int j=0;j<e;j++){if(fscanf(g,"%d",&q)!=1)return 1;E[i][j]=q;}for(int i=0;i<n;i++)for(int j=0;j<H;j++){if(fscanf(g,"%d",&q)!=1)return 1;W1[i][j]=q;}for(int i=0;i<H;i++)for(int j=0;j<V;j++){if(fscanf(g,"%d",&q)!=1)return 1;W2[i][j]=q;}}
 else{for(int i=0;i<V;i++)for(int j=0;j<e;j++)E[i][j]=rnd()<.5;for(int i=0;i<n;i++)for(int j=0;j<H;j++)W1[i][j]=rnd()<.82?0:1+(rnd()<.5);for(int i=0;i<H;i++)for(int j=0;j<V;j++)W2[i][j]=rnd()<.85?0:1;}
 full();double tot=total(),bt=1e9;static u8 bE[41][12],b1[40][40],b2[40][40];clock_t t0=clock();long it=0;double T=T0;
 for(;;it++){if(it%200==0){double u=(double)(clock()-t0)/CLOCKS_PER_SEC/secs;if(u>=1||bt<1e-9)break;T=T0*pow(T1/T0,u);}
  double r=rnd();int kind,a,b,o=0;begin();
  if(r<.42){kind=0;do{a=rnd()*H;b=rnd()*V;}while(a<frz&&b<fw);o=W2[a][b];int z=twos?(o+1+(int)(rnd()*2))%3:!o;W2[a][b]=z;sv(b);u8*p=vb[b];for(int i=0;i<NR;i++){u8 y=hb[a][i]==0;p[i]+=(z==1?y:z==2?!y:0)-(o==1?y:o==2?!y:0);}finishv();}
  else if(r<.85){kind=1;a=rnd()*n;b=frz+(int)(rnd()*(H-frz));o=W1[a][b];int z=(o+1+(int)(rnd()*2))%3;W1[a][b]=z;sh(b);u8*p=hb[b],*X=x[a];for(int i=0;i<NR;i++)p[i]+=(z==1?X[i]:z==2?!X[i]:0)-(o==1?X[i]:o==2?!X[i]:0);prop(b);finishv();}
  else{kind=2;do a=rnd()*V;while(fe[a]);b=rnd()*e;E[a][b]^=1;u8 fl[MC];for(int k=0;k<R;k++)if(b>=rb[k]&&b<rb[k]+rl[k]){int any=0;for(int c=0;c<Nc;c++){fl[c]=K[c][k]==a;any|=fl[c];}if(!any)continue;u8*X=x[off[k]+b-rb[k]];for(int z=0;z<NZ;z++)for(int c=0;c<Nc;c++)X[z*Nc+c]^=fl[c];
     for(int h=0;h<H;h++){int q=W1[off[k]+b-rb[k]][h];if(!q)continue;sh(h);u8*p=hb[h];for(int z=0;z<NZ;z++)for(int c=0;c<Nc;c++){int i=z*Nc+c;u8 d=X[i]*2-1;if(q==2)d=-d;p[i]+=d&-(fl[c]);}}}
    for(int i=0;i<nh;i++)prop(hsav[i]);finishv();}
  double thr=tot-T*log(rnd()+1e-300),old=cv;lim=thr;double nt=total();
  if(nt<=thr){tot=nt;if(tot<bt-1e-9){bt=tot;memcpy(bE,E,sizeof E);memcpy(b1,W1,sizeof W1);memcpy(b2,W2,sizeof W2);}}
  else{undo();cv=old;if(kind==0)W2[a][b]=o;else if(kind==1)W1[a][b]=o;else{E[a][b]^=1;for(int k=0;k<R;k++)if(b>=rb[k]&&b<rb[k]+rl[k]){u8*X=x[off[k]+b-rb[k]];for(int z=0;z<NZ;z++)for(int c=0;c<Nc;c++)if(K[c][k]==a)X[z*Nc+c]^=1;}}}}
 memcpy(E,bE,sizeof E);memcpy(W1,b1,sizeof W1);memcpy(W2,b2,sizeof W2);full();int ill=0,emp=0,two=0,mis=0,leq=0;for(int i=0;i<NR;i++){ill+=ni[i]>0;emp+=nl[i]==0&&!bl[i];two+=nl[i]>1;}for(int v=0;v<V;v++){mis+=cov[v];for(int c=0;c<Nc;c++)leq+=legc[v][c];}
 fprintf(stderr,"H %d e %d noise %d seed %s cost %.2f moves %ldk | rows %d: with a wrong word %d, none free %d, two or more free %d | cost of words never offered %d of %d\n",H,e,nr,av[5],bt,it/1000,NR,ill,emp,two,mis,leq);
 for(int i=0;i<=V;i++){for(int j=0;j<e;j++)printf("%d ",E[i][j]);}puts("");for(int i=0;i<n;i++)for(int j=0;j<H;j++)printf("%d ",W1[i][j]);puts("");for(int i=0;i<H;i++)for(int j=0;j<V;j++)printf("%d ",W2[i][j]);puts("");return 0;}
`
