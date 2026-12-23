// Annealing for the drum model, under the exact chance of the mechanical pick.
//   drum in seconds T0 T1 seed eps even(0|1) starts(0: one per row) tooth copier(0|1) [leak] [places] [fixed] [freestop]
// places > 0: the start as src/gen/drum-machine.js makes it. The drum has so many places, the rows and some empty ones; it starts from the row of the newest word, 1 + floor(j * places / starts) places on, j by chance. A word on several rows: all its rows count alike
// fixed 1: counted from the first empty place instead, whatever the last word was. freestop 1: the full stop may have no row at all, "no row allowed" then writes it. With fewer rows than words the search decides which words go without
// leak: price, in nats, of putting the whole chance on words that the teacher holds impossible; the likelihood alone hardly minds a little of it, a poem does
// copier 1: the search starts with a few units that spell the word found, and with the second rows of words allowed only when that word is found
// in: N V H R e seats, then per situation: newest before found (V: none), number of next words that may come, then word weight ...   (weights are normalised here)
// e = 0: free tables, any set of hidden units blocked per role and word. e > 0: the tables are made from e code bits per word, as in the comb machine.
// out: R words; R x H pegs (0 none, 1 blocks if the unit is alive, 2 if it is dead); 3 x (V+1) x H tables; if e: codes (V+1) x e, weights 3e x H
// Price of a situation: -sum t(u) log P(u), P(u) = (1-eps) * starts that lead to a row of u / starts; a word with no such start costs log(eps / number of such words). No allowed row: full stop, word V-1.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <time.h>
#include <stdint.h>
#define MN 40000
#define MV 64
#define MR 64
#define MH 20
typedef uint64_t u64; typedef uint32_t u32;
static int N, V, H, R, e, seats, even, S; static u32 full; static int K[MN][3], *by[3][MV + 1], nb[3][MV + 1], ts[MN + 1], *tu; static float *tw;
typedef struct { int word[MR]; u32 p1[MR], p2[MR], B[3][MV + 1]; unsigned char E[MV + 1][16], W[48][MH]; } Model; static Model m, best;
static u32 y[MN]; static u64 A[MN]; static float cost[MN]; static u64 L0[1024], L1[1024]; static int CS[MR + 1]; static float leak, wk[MN], lg[1024], lz[MV + 2];
static int mech, fixed, freestop; static u64 rw[MV + 1]; static int hit[MN], nh; static u32 ny[MN]; static u64 nA[MN]; static float nc[MN]; static int stamp[MN], now;
static u64 s0; static inline u32 rn(void) { s0 ^= s0 << 13; s0 ^= s0 >> 7; s0 ^= s0 << 17; return s0 >> 20; } static inline double rnd(void) { return rn() / 4294967296.; } static inline int any(int n) { return (int)((u64)rn() * n >> 32); }
static void rowsof(void) { memset(rw, 0, sizeof rw); rw[V] = 1ull << R; for (int r = 0; r < R; r++) rw[m.word[r]] |= 1ull << r; for (int w = 0; w < V; w++) if (fixed || !rw[w]) rw[w] = 1ull << R; }
static inline float price(int k, u64 a) { short g[MV]; memset(g, 0, sizeof g); int tot = S, seen = 0;
  if (!a) g[V - 1] = S, seen = 1;
  else if (even) { tot = 0; for (u64 b = a; b; b &= b - 1) { int w = m.word[__builtin_ctzll(b)]; seen += !g[w]++; tot++; } }
  else if (mech) { u64 rows = rw[K[k][0]]; tot = 0; for (; rows; rows &= rows - 1) { int q = __builtin_ctzll(rows); for (int j = 0; j < S; j++) { int p = q + 1 + j * mech / S; if (p >= mech) p -= mech; u64 b = p < 64 ? a >> p : 0; int w = m.word[b ? p + __builtin_ctzll(b) : __builtin_ctzll(a)]; seen += !g[w]++; } tot += S; } }
  else { int p = CS[64 - __builtin_clzll(a)] - S; for (u64 b = a; b; b &= b - 1) { int r = __builtin_ctzll(b), w = m.word[r], c = CS[r + 1]; if (c > p) { seen += !g[w]; g[w] += c - p; p = c; } } }
  float s = 0, z = lz[V - seen]; int in = 0; for (int i = ts[k]; i < ts[k + 1]; i++) { int q = g[tu[i]]; in += q; s -= tw[i] * (q ? lg[q] - lg[tot] : z); } return s + leak * wk[k] * (tot - in) / tot; }
static inline u64 allowed(u32 v) { return L0[v & 1023] & L1[v >> 10]; }
static void lut(int r) { u64 b = 1ull << r; u32 p1 = m.p1[r], p2 = m.p2[r]; for (u32 v = 0; v < 1024; v++) { if ((v & p1 & 1023) | (~v & p2 & 1023)) L0[v] &= ~b; else L0[v] |= b; if ((v & p1 >> 10) | (~v & p2 >> 10 & 1023)) L1[v] &= ~b; else L1[v] |= b; } }
static inline u32 hid(int k) { return ~(m.B[0][K[k][0]] | m.B[1][K[k][1]] | m.B[2][K[k][2]]) & full; }
static u32 table(int s, int w) { u32 b = 0; for (int i = 0; i < e; i++) for (int h = 0; h < H; h++) { int q = m.W[s * e + i][h]; if (q == (m.E[w][i] ? 1 : 2)) b |= 1u << h; } return b; }
static long teeth(void) { long t = 0; for (int r = 0; r < R; r++) t += __builtin_popcount(m.p1[r]) + __builtin_popcount(m.p2[r]); for (int s = 0; s < seats; s++) for (int w = 0; w <= V; w++) t += __builtin_popcount(m.B[s][w]); return t; }
static double all(double tooth) { double s = 0; rowsof(); memset(L0, 0, sizeof L0); memset(L1, 0, sizeof L1); for (int r = 0; r < R; r++) lut(r); for (int k = 0; k < N; k++) { y[k] = hid(k); A[k] = allowed(y[k]); s += cost[k] = price(k, A[k]); } return s + tooth * teeth(); }
static inline double look(int k, u32 v, u64 a) { hit[nh] = k; ny[nh] = v; nA[nh] = a; return (nc[nh++] = price(k, a)) - cost[k]; }
static double word(int s, int w) { double d = 0; for (int j = 0; j < nb[s][w]; j++) { int k = by[s][w][j]; if (stamp[k] == now) continue; stamp[k] = now; u32 v = hid(k); if (v == y[k]) continue; u64 a = allowed(v); if (a == A[k]) { hit[nh] = k; ny[nh] = v; nA[nh] = a; nc[nh++] = cost[k]; } else d += look(k, v, a); } return d; }
static inline u64 swp(u64 a, int i, int j) { u64 d = (a >> i ^ a >> j) & 1; return a ^ (d << i | d << j); }
static inline u64 mov(u64 a, int i, int j) { u64 b = a >> i & 1, lo = a & ((1ull << i) - 1), hi = i == 63 ? 0 : a >> (i + 1); a = lo | hi << i; lo = a & ((1ull << j) - 1); hi = a >> j; return lo | b << j | (j == 63 ? 0 : hi << (j + 1)); }
#define SW(T, a, b) { T t_ = a; a = b; b = t_; }
static int own[MV]; static inline int spare(int o) { return own[o] > 1 || R < V || (freestop && o == V - 1); }
int main(int c, char **v) { FILE *f = fopen(v[1], "r"); double secs = atof(v[2]), T0 = atof(v[3]), T1 = atof(v[4]), eps = atof(v[6]), tooth = atof(v[9]), NN = 0; int copier = atoi(v[10]); leak = c > 11 ? atof(v[11]) : 0; mech = c > 12 ? atoi(v[12]) : 0; fixed = c > 13 && atoi(v[13]); freestop = c > 14 && atoi(v[14]); s0 = 88172645463325252ull ^ (u64)atoll(v[5]) * 0x9E3779B97F4A7C15ull; for (int i = 0; i < 40; i++) rn(); even = atoi(v[7]); S = atoi(v[8]);
  if (fscanf(f, "%d%d%d%d%d%d", &N, &V, &H, &R, &e, &seats) != 6 || N > MN || V > MV || H > MH || R > MR || e > 16 ) return 1; full = (1u << H) - 1; if (!S) S = R; for (int r = 0; r <= R; r++) CS[r] = 0; for (int i = 0; i < S; i++) for (int r = (int)((long)i * R / S); r < R; r++) CS[r + 1]++;
  for (int i = 1; i < 1024; i++) lg[i] = log(i); for (int i = 1; i <= V; i++) lz[i] = log(eps / i) - log(1 - eps); // the factor (1-eps) of all other words is added at the end
  int cap = 1 << 20; tu = malloc(cap * sizeof(int)); tw = malloc(cap * sizeof(float)); double freq[MV] = {0}; for (int k = 0; k < N; k++) { int n; if (fscanf(f, "%d%d%d%d", K[k], K[k] + 1, K[k] + 2, &n) != 4) return 1; if (ts[k] + n > cap) return 1; for (int i = 0; i < n; i++) { if (fscanf(f, "%d%f", tu + ts[k] + i, tw + ts[k] + i) != 2) return 1; NN += tw[ts[k] + i]; freq[tu[ts[k] + i]] += tw[ts[k] + i]; } ts[k + 1] = ts[k] + n; }
  for (int k = 0; k < N; k++) for (int i = ts[k]; i < ts[k + 1]; i++) wk[k] += tw[i] /= NN; for (int s = 0; s < 3; s++) { for (int k = 0; k < N; k++) nb[s][K[k][s]]++; for (int w = 0; w <= V; w++) by[s][w] = malloc((nb[s][w] + 1) * sizeof(int)), nb[s][w] = 0; for (int k = 0; k < N; k++) by[s][K[k][s]][nb[s][K[k][s]]++] = k; }
  for (int w = 0; w < V; w++) own[w] = 1; // every word has a row; further rows go to the common words, and may change hands
  { int order[MR]; for (int w = 0; R < V && w < V; w++) { int c = 0; for (int u = 0; u < V; u++) c += freq[u] > freq[w] || (freq[u] == freq[w] && u < w); if (c < R) order[c] = w; else own[w] = 0; if (c < R) own[w] = 1; } for (int r = 0; r < R; r++) { if (R < V) continue; if (r < V) order[r] = r; else { int b = 0; for (int w = 1; w < V; w++) if (freq[w] / own[w] > freq[b] / own[b]) b = w; own[b]++; order[r] = b; } } for (int r = R - 1; r > 0; r--) { int j = any(r + 1); SW(int, order[r], order[j]) } memcpy(m.word, order, sizeof order); }
  for (int r = 0; r < R; r++) for (int h = 0; h < H; h++) { double q = rnd(); if (q < .05) m.p1[r] |= 1u << h; else if (q < .08) m.p2[r] |= 1u << h; }
  if (e) { for (int w = 0; w <= V; w++) for (int i = 0; i < e; i++) m.E[w][i] = any(2); for (int i = 0; i < seats * e; i++) for (int h = 0; h < H; h++) m.W[i][h] = rnd() < .85 ? 0 : 1 + any(2); for (int s = 0; s < seats; s++) for (int w = 0; w <= V; w++) m.B[s][w] = table(s, w); }
  else for (int s = 0; s < seats; s++) for (int w = 0; w <= V; w++) for (int h = 0; h < H; h++) if (rnd() < (s ? .15 : .4)) m.B[s][w] |= 1u << h;
  if (copier && !e && seats == 3) { int b = 0; while ((1 << b) < V + 1) b++; double gain[MV] = {0}; for (int k = 0; k < N; k++) for (int i = ts[k]; i < ts[k + 1]; i++) if (tu[i] == K[k][2]) gain[tu[i]] += tw[i]; int code[64]; for (int i = 0; i < 64; i++) code[i] = i; for (int i = (1 << b) - 1; i > 0; i--) { int j = any(i + 1); SW(int, code[i], code[j]) }
    u32 bm = (1u << b) - 1; int used[MR] = {0}, have[MV] = {0}; for (int s = 0; s < 3; s++) for (int w = 0; w <= V; w++) m.B[s][w] = (m.B[s][w] & ~bm) | (s == 2 ? code[w] : 0); for (int r = 0; r < R; r++) { m.p1[r] &= ~bm; m.p2[r] &= ~bm; used[r] = have[m.word[r]]++ > 0; }
    for (int r = 0; r < R; r++) if (used[r]) { int g = 0; for (int w = 1; w < V; w++) if (gain[w] > gain[g]) g = w; gain[g] = gain[g] > 0 ? -1 : gain[g] - 1; own[m.word[r]]--; own[g]++; m.word[r] = g; m.p1[r] = code[g]; m.p2[r] = ~code[g] & bm; } }
  double tot = all(tooth), bst = 1e18, T = T0, u = 0; clock_t t0 = clock(); long it = 0, ok = 0; best = m;
  for (;; it++) { if (it % 512 == 0) { u = (double)(clock() - t0) / CLOCKS_PER_SEC / secs; if (u >= 1) break; T = T0 * pow(T1 / T0, u); if (it % 65536 == 0) tot = all(tooth); if (u > .7 && tot < bst - 1e-7) bst = tot, best = m; }
    double r = rnd(), d = 0, lim = -T * log(rnd() + 1e-12); nh = 0; now++;
#define TAKE(undo, keep) if (d <= lim) { tot += d; ok++; for (int i = 0; i < nh; i++) { int k = hit[i]; y[k] = ny[i]; A[k] = nA[i]; cost[k] = nc[i]; } keep; } else { undo; }
    if (r < .4) { int q = any(R), h = any(H); u32 b = 1u << h, o1 = m.p1[q], o2 = m.p2[q], n1 = o1 & ~b, n2 = o2 & ~b; int old = o1 & b ? 1 : o2 & b ? 2 : 0, z = (old + 1 + any(2)) % 3; if (z == 1) n1 |= b; if (z == 2) n2 |= b;
      if (rnd() < .15) { h = any(H); b = 1u << h; int was = (n1 | n2) & b ? 1 : 0; n1 &= ~b; n2 &= ~b; if (!was) { if (any(2)) n1 |= b; else n2 |= b; } }
      static unsigned char ch[MN]; for (int k = 0; k < N; k++) { u32 x = y[k]; ch[k] = (((x & o1) | (~x & o2)) == 0) ^ (((x & n1) | (~x & n2)) == 0); } for (int k = 0; k < N; k++) if (ch[k]) d += look(k, y[k], A[k] ^ 1ull << q);
      d += tooth * (__builtin_popcount(n1) + __builtin_popcount(n2) - __builtin_popcount(o1) - __builtin_popcount(o2)); TAKE(, m.p1[q] = n1; m.p2[q] = n2; lut(q)) }
    else if (r < .86) { if (!e) { int s = any(seats), w = any(V + 1), h = any(H); if (!nb[s][w]) continue; u32 o = m.B[s][w]; m.B[s][w] ^= 1u << h; if (rnd() < .15) m.B[s][w] ^= 1u << any(H); d = word(s, w) + tooth * (__builtin_popcount(m.B[s][w]) - __builtin_popcount(o)); TAKE(m.B[s][w] = o,) }
      else if (any(3)) { int i = any(seats * e), s = i / e, h = any(H), o = m.W[i][h]; u32 was[MV + 1]; memcpy(was, m.B[s], sizeof was); m.W[i][h] = (o + 1 + any(2)) % 3; for (int w = 0; w <= V; w++) m.B[s][w] = table(s, w); for (int w = 0; w <= V; w++) if (m.B[s][w] != was[w]) d += word(s, w); TAKE(m.W[i][h] = o; memcpy(m.B[s], was, sizeof was),) }
      else { int w = any(V + 1), i = any(e); u32 was[3]; m.E[w][i] ^= 1; for (int s = 0; s < seats; s++) was[s] = m.B[s][w], m.B[s][w] = table(s, w); for (int s = 0; s < seats; s++) if (was[s] != m.B[s][w]) d += word(s, w); TAKE(m.E[w][i] ^= 1; for (int s = 0; s < seats; s++) m.B[s][w] = was[s],) } }
    else if (r < .90) { int q = any(R), w = any(V), o = m.word[q]; if (w == o || !spare(o) || (R < V && any(2))) { if (R > V) continue; int j = any(R); if (j == q) continue; SW(int, m.word[q], m.word[j]) rowsof(); u64 b = 1ull << q | 1ull << j; for (int k = 0; k < N; k++) if (mech || A[k] & b) d += look(k, y[k], A[k]); TAKE(SW(int, m.word[q], m.word[j]) rowsof(),) continue; }
      m.word[q] = w; rowsof(); for (int k = 0; k < N; k++) if (mech || A[k] >> q & 1) d += look(k, y[k], A[k]); TAKE(m.word[q] = o; rowsof(), own[o]--; own[w]++) }
    else if (r < .95) { int i = any(R), j = any(R); if (i == j || even) continue; SW(int, m.word[i], m.word[j]) SW(u32, m.p1[i], m.p1[j]) SW(u32, m.p2[i], m.p2[j]) rowsof(); u64 b = 1ull << i | 1ull << j; for (int k = 0; k < N; k++) if (mech || A[k] & b) d += look(k, y[k], swp(A[k], i, j));
      TAKE(SW(int, m.word[i], m.word[j]) SW(u32, m.p1[i], m.p1[j]) SW(u32, m.p2[i], m.p2[j]) rowsof(), lut(i); lut(j)) }
    else if (r < .97) { int i = any(R), j = any(R); if (i == j || even) continue; Model *o = &m; int w = o->word[i]; u32 a = o->p1[i], b = o->p2[i]; static int sw[MR]; static u32 s1[MR], s2[MR]; memcpy(sw, o->word, sizeof sw); memcpy(s1, o->p1, sizeof s1); memcpy(s2, o->p2, sizeof s2); int n = R - 1 - i; memmove(o->word + i, o->word + i + 1, n * 4); memmove(o->p1 + i, o->p1 + i + 1, n * 4); memmove(o->p2 + i, o->p2 + i + 1, n * 4); n = R - 1 - j; memmove(o->word + j + 1, o->word + j, n * 4); memmove(o->p1 + j + 1, o->p1 + j, n * 4); memmove(o->p2 + j + 1, o->p2 + j, n * 4); o->word[j] = w; o->p1[j] = a; o->p2[j] = b;
      rowsof(); for (int k = 0; k < N; k++) d += look(k, y[k], mov(A[k], i, j)); TAKE(memcpy(o->word, sw, sizeof sw); memcpy(o->p1, s1, sizeof s1); memcpy(o->p2, s2, sizeof s2); rowsof(), for (int q = 0; q < R; q++) lut(q)) }
    else { int i = any(R), j = any(R), o = m.word[j]; if (i == j || (m.word[i] != o && !spare(o))) continue; u32 o1 = m.p1[j], o2 = m.p2[j], b = 1u << any(H); m.word[j] = m.word[i]; m.p1[j] = m.p1[i] & ~b; m.p2[j] = m.p2[i] & ~b; if (any(2)) { if (any(2)) m.p1[j] |= b; else m.p2[j] |= b; } u32 n1 = m.p1[j], n2 = m.p2[j]; // a row becomes a copy of another with one peg changed
      rowsof(); for (int k = 0; k < N; k++) { u64 a = A[k] & ~(1ull << j); if (!((y[k] & n1) | (~y[k] & n2))) a |= 1ull << j; if (mech || a != A[k] || a >> j & 1) d += look(k, y[k], a); } d += tooth * (__builtin_popcount(n1) + __builtin_popcount(n2) - __builtin_popcount(o1) - __builtin_popcount(o2)); TAKE(m.word[j] = o; m.p1[j] = o1; m.p2[j] = o2; rowsof(), own[o]--; own[m.word[j]]++; lut(j)) } }
  if (bst < 1e17) m = best; leak = 0; tot = all(0); fprintf(stderr, "V %d H %d R %d e %d even %d starts %d seed %s | %d situations | %ldk moves, %.1f %% taken | %.4f bits per word on the teacher, %ld pegs\n", V, H, R, e, even, S, v[5], N, it / 1000, 100. * ok / it, (tot - log(1 - eps)) / log(2), teeth());
  for (int r = 0; r < R; r++) printf("%d ", m.word[r]); for (int r = 0; r < R; r++) for (int h = 0; h < H; h++) printf("%d ", m.p1[r] >> h & 1 ? 1 : m.p2[r] >> h & 1 ? 2 : 0); for (int s = 0; s < 3; s++) for (int w = 0; w <= V; w++) for (int h = 0; h < H; h++) printf("%d ", m.B[s][w] >> h & 1); if (e) { for (int w = 0; w <= V; w++) for (int i = 0; i < e; i++) printf("%d ", m.E[w][i]); for (int i = 0; i < 3 * e; i++) for (int h = 0; h < H; h++) printf("%d ", m.W[i][h]); } return 0; }
