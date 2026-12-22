// Combs for several voices that share one set of word cards, and as many combs as you ask for.
// Same machine as ../locks.c: weights 0 none, 1 blocks when the crossing bar has moved, 2 blocks when it is at rest.
// Difference: comb C is never searched. A word bar is an AND of hidden bars, so for given hidden bars the best bar follows directly:
// take every hidden bar that is the same in all situations where the word is allowed. If a wrong word still gets through, give up
// the cheapest allowed situations until none does. So nothing wrong is ever offered; annealing only searches the word codes E and comb B's pockets W1.
//   voices ctx seconds T0 T1 seed H e extra G  g1[0..G-1]  freezeE freezeW1  init|-
// ctx: rows of voice, code for the extra bars, newest, before, remembered, number of legal words, (word, cost of missing it in 1/1000)
// g1: which W1 each voice uses. freezeW1: bit mask. extra: input bars that only say which voice it is. init: E and all W1 (-1 = random)
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <time.h>
#ifndef WN
#define WN 4 // 64-bit words per set of situations: 4 is enough for 256 situations per voice
#endif
#if defined __AVX2__ && WN == 4
#include <immintrin.h>
#define INSIDE(a, b) _mm256_testc_si256((__m256i)(b), (__m256i)(a))
#define APART(a, b) _mm256_testz_si256((__m256i)(a), (__m256i)(b))
#else
#define INSIDE(a, b) none((a) & ~(b))
#define APART(a, b) none((a) & (b))
#endif
#define GM 6
#define VM 32
#define NM (64 * WN)
typedef unsigned long long U; typedef U B __attribute__((vector_size(8 * WN)));   // one bit for every situation of a voice
static int G, V, H, e, n, nx, N[GM], code[GM][NM], K3[GM][NM][3], g1[GM], n1; static B L[GM][VM], all[GM], slot[GM][3][VM], X[GM][VM], Y[GM][VM]; static float lw[GM][NM][VM]; static signed char E[VM][12], W1[GM][VM][VM], W2[GM][VM][VM];
static double cv[GM], tot, STUCK = 3, HINT = .08, LEAST = 1e9, CUBE = .1, MU = 1.6; static const B Z = {0}; static unsigned long long s0;
static inline double rnd() { s0 ^= s0 << 13; s0 ^= s0 >> 7; s0 ^= s0 << 17; return (s0 >> 11) * (1. / 9007199254740992.); }
static inline int ri(int k) { return (int)(rnd() * k); }
static inline int none(B a) {
#if defined __AVX2__ && WN == 4
  return _mm256_testz_si256((__m256i)a, (__m256i)a);
#else
  U o = 0; for (int i = 0; i < WN; i++) o |= a[i]; return !o;
#endif
}
static inline int cnt(B a) { int o = 0; for (int i = 0; i < WN; i++) o += __builtin_popcountll(a[i]); return o; }
#define EACH(b, k, body) for (int q_ = 0; q_ < WN; q_++) for (U m_ = (b)[q_]; m_; m_ &= m_ - 1) { int k = q_ * 64 + __builtin_ctzll(m_); body }
static void hidden(int g, int h) { B y = all[g]; signed char (*A)[VM] = W1[g1[g]]; for (int i = 0; i < n; i++) if (A[i][h] == 1) y &= ~X[g][i]; else if (A[i][h] == 2) y &= X[g][i]; Y[g][h] = y; }
static void inputs(int g) { for (int i = 0; i < 3 * e; i++) { X[g][i] = Z; for (int w = 0; w <= V; w++) if (E[w][i % e]) X[g][i] |= slot[g][i / e][w]; } for (int i = 0; i < nx; i++) { X[g][3 * e + i] = Z; for (int k = 0; k < N[g]; k++) if (code[g][k] >> i & 1) X[g][3 * e + i][k >> 6] |= 1ULL << (k & 63); } }
/** best word bars of voice g for its hidden bars. out: write W2. Stops as soon as the cost is over max */
static double words(int g, int out, double max) { B got = Z; double c = 0; int idle = 0; B *y = Y[g], A = all[g];
  for (int v = 0; v < V; v++) { B l = L[g][v], r = A & ~l, l0 = l; signed char use[VM]; int first = 1; if (none(l) && !out) { if (idle) continue; idle = 1; } /* words this voice never uses are all alike */ memset(use, 0, sizeof use);
    for (int go = 1; go;) { go = 0;
      if (!none(l)) for (int h = 0; h < H; h++) { if (INSIDE(l, y[h])) { r &= y[h]; use[h] = 2; } else if (APART(l, y[h])) { r &= ~y[h]; use[h] = 1; } }
      if (none(r)) break; if (first && !none(l0)) { c += HINT * cnt(r); first = 0; }
      int bh = -1, bs = 0; double bq = 1e9; int R = cnt(r); // give up some situations
      for (int h = 0; h < H; h++) for (int s = 1; s < 3; s++) { B keep = s == 2 ? y[h] : ~y[h]; int kill = R - cnt(r & keep); if (!kill || use[h] || LEAST * cnt(l & ~keep) >= bq * kill) continue; double lost = 0; EACH(l & ~keep, k, lost += lw[g][k][v];) double q = (lost + .02) / kill; if (q < bq) { bq = q; bh = h; bs = s; } }
      if (bh < 0) { c += 3 * R; break; }
      B keep = bs == 2 ? y[bh] : ~y[bh]; l &= keep; r &= keep; use[bh] = bs; go = 1; }
    if (out) { // keep only the crossings that are needed
      for (int h = 0; h < H; h++) if (use[h]) { B q = A & ~l; for (int j = 0; j < H; j++) if (j != h && use[j]) q &= use[j] == 2 ? y[j] : ~y[j]; if (none(q)) use[h] = 0; }
      for (int h = 0; h < H; h++) W2[g][h][v] = use[h]; }
    EACH(l0 & ~l, k, c += lw[g][k][v];) if (c > max) return 1e6; got |= l; }
  return c + STUCK * cnt(A & ~got); }
int main(int ac, char **av) {
  if (ac < 13) return 2; double secs = atof(av[2]), T0 = atof(av[3]), T1 = atof(av[4]); s0 = 88172645463325252ULL ^ (atoll(av[5]) * 2654435761ULL); H = atoi(av[6]); e = atoi(av[7]); nx = atoi(av[8]); G = atoi(av[9]); n = 3 * e + nx; int i, j, k, q, g, h, NN;
  char **p = av + 10; for (i = 0; i < G; i++) { g1[i] = atoi(*p++); if (g1[i] >= n1) n1 = g1[i] + 1; } int fE = atoi(p[0]), f1 = atoi(p[1]); char *init = p[2];
  for (i = 0; i < 30; i++) rnd(); FILE *f = fopen(av[1], "r"); if (!f || fscanf(f, "%d%d", &NN, &V) != 2 || V >= VM || H > VM || n > VM) return 1;
  while (NN--) { int a[3], m, z, o; if (fscanf(f, "%d%d%d%d%d%d", &g, &o, a, a + 1, a + 2, &m) != 6 || (k = N[g]++) >= NM) return 1; all[g][k >> 6] |= 1ULL << (k & 63); for (j = 0; j < 3; j++) slot[g][j][a[j]][k >> 6] |= 1ULL << (k & 63), K3[g][k][j] = a[j]; code[g][k] = o; while (m--) { if (fscanf(f, "%d%d", &q, &z) != 2) return 1; L[g][q][k >> 6] |= 1ULL << (k & 63); lw[g][k][q] = z / 1000.; if (z / 1000. < LEAST) LEAST = z / 1000.; } }
  for (i = 0; i <= V; i++) for (j = 0; j < e; j++) E[i][j] = rnd() < .5; for (q = 0; q < n1; q++) for (i = 0; i < n; i++) for (j = 0; j < H; j++) W1[q][i][j] = rnd() < .8 ? 0 : 1 + (rnd() < .5);
  if (strcmp(init, "-")) { FILE *o = fopen(init, "r"); int z; if (!o) return 1;
#define RD(t) { if (fscanf(o, "%d", &z) != 1) return 1; if (z >= 0) t = z; }
    for (i = 0; i <= V; i++) for (j = 0; j < e; j++) RD(E[i][j]) for (q = 0; q < n1; q++) for (i = 0; i < n; i++) for (j = 0; j < H; j++) RD(W1[q][i][j]) }
  int o1[GM], m1 = 0; for (q = 0; q < n1; q++) if (!(f1 >> q & 1)) o1[m1++] = q;
  for (g = 0; g < G; g++) { inputs(g); for (h = 0; h < H; h++) hidden(g, h); tot += cv[g] = words(g, 0, 1e9); }
  double bt = 1e9, T = T0; static signed char bE[VM][12], b1[GM][VM][VM]; memcpy(bE, E, sizeof E); memcpy(b1, W1, sizeof W1); clock_t t0 = clock(); long it = 0; static B sY[GM][VM], sX[GM][VM]; double sc[GM];
  if (m1 || !fE) for (;; it++) { if (it % 500 == 0) { double u = (double)(clock() - t0) / CLOCKS_PER_SEC / secs; if (u >= 1 || bt < 1e-9) break; T = T0 * pow(T1 / T0, u); }
    double r = rnd(); int w = 0, col = m1 && (fE || r < .65); signed char oc[VM], oe[2][12]; int a = 0, a2 = 0, dy[GM]; memcpy(sc, cv, sizeof sc); double max = tot - T * log(rnd() + 1e-300), now = tot; // decided first: a move that costs more than this is dropped, and need not be looked at to the end
    if (col) { w = o1[ri(m1)]; h = ri(H); signed char (*A)[VM] = W1[w]; for (i = 0; i < n; i++) oc[i] = A[i][h]; double z = rnd();
      if (z < .06) { int w2 = ri(n1), h2 = ri(H); for (i = 0; i < n; i++) A[i][h] = W1[w2][i][h2]; i = ri(n); for (j = 0; j < 40 && !A[i][h]; j++) i = ri(n); A[i][h] = A[i][h] ? 3 - A[i][h] : 1 + ri(2); } // the twin of another bar: one pocket turned round
      else if (z < .06 + CUBE) { do g = ri(G); while (g1[g] != w); int k1 = ri(N[g]), k2 = ri(N[g]); for (j = 0; j < 60 && (k1 == k2 || (K3[g][k1][0] != K3[g][k2][0]) + (K3[g][k1][1] != K3[g][k2][1]) > (rnd() < .2)); j++) k2 = ri(N[g]); // a bar that moves in just these two situations and whatever lies between them
        for (i = 0; i < n; i++) { int p1 = X[g][i][k1 >> 6] >> (k1 & 63) & 1, p2 = X[g][i][k2 >> 6] >> (k2 & 63) & 1; A[i][h] = p1 != p2 || rnd() < .3 ? 0 : p1 ? 2 : 1; } }
      else for (j = z < .3 ? 2 : 1; j--;) { i = ri(n); A[i][h] = (A[i][h] + 1 + ri(2)) % 3; }
      for (i = 0; i < n; i++) max -= T * MU * ((A[i][h] != 0) - (oc[i] != 0)); // open crossings are favoured in the draw, not in the cost: there are so many ways to close them (idea from ../deep.c)
      for (g = 0; g < G; g++) if (g1[g] == w) { sY[g][h] = Y[g][h]; hidden(g, h); } for (g = 0; g < G && now < 1e6; g++) if (g1[g] == w && !none(sY[g][h] ^ Y[g][h])) { now -= sc[g]; now += cv[g] = words(g, 0, max - now); } }
    else { a = a2 = ri(V + 1); if (rnd() < .15) a2 = ri(V + 1); memcpy(oe[0], E[a], 12); memcpy(oe[1], E[a2], 12); if (a != a2) { memcpy(E[a], oe[1], 12); memcpy(E[a2], oe[0], 12); } else E[a][ri(e)] ^= 1; // one bit, or two words trade codes
      for (g = 0; g < G; g++) { dy[g] = 0; memcpy(sY[g], Y[g], sizeof Y[g]); memcpy(sX[g], X[g], sizeof X[g]);
        for (i = 0; i < 3 * e; i++) { int c = i % e; if (E[a][c] != oe[0][c]) X[g][i] ^= slot[g][i / e][a]; if (a2 != a && E[a2][c] != oe[1][c]) X[g][i] ^= slot[g][i / e][a2]; }
        for (h = 0; h < H; h++) { hidden(g, h); dy[g] |= !none(sY[g][h] ^ Y[g][h]); } } for (g = 0; g < G && now < 1e6; g++) if (dy[g]) { now -= sc[g]; now += cv[g] = words(g, 0, max - now); } }
    if (now <= max) { tot = now; if (tot < bt - 1e-9) { bt = tot; memcpy(bE, E, sizeof E); memcpy(b1, W1, sizeof W1); } }
    else { memcpy(cv, sc, sizeof cv); if (col) { for (i = 0; i < n; i++) W1[w][i][h] = oc[i]; for (g = 0; g < G; g++) if (g1[g] == w) Y[g][h] = sY[g][h]; } else { memcpy(E[a2], oe[1], 12); memcpy(E[a], oe[0], 12); for (g = 0; g < G; g++) { memcpy(Y[g], sY[g], sizeof Y[g]); memcpy(X[g], sX[g], sizeof X[g]); } } } }
  memcpy(E, bE, sizeof E); memcpy(W1, b1, sizeof W1); tot = 0; for (g = 0; g < G; g++) { inputs(g); for (h = 0; h < H; h++) hidden(g, h); tot += words(g, 1, 1e9); } fprintf(stderr, "seed %s cost %.2f moves %ldk\n", av[5], tot, it / 1000);
  for (i = 0; i <= V; i++) for (j = 0; j < e; j++) printf("%d ", E[i][j]); for (q = 0; q < n1; q++) for (i = 0; i < n; i++) for (j = 0; j < H; j++) printf("%d ", W1[q][i][j]); for (q = 0; q < G; q++) for (i = 0; i < H; i++) for (j = 0; j < V; j++) printf("%d ", W2[q][i][j]); return 0; }
