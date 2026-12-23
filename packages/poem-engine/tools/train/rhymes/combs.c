// Annealing for the three-comb machine: ../real/soft.c without marks and doubled words, written again to be several times faster, and able to start from given combs.
// in: N V H e eps, then per situation: newest before found, weight of every word that may come. args: file seconds T0 T1 seed shaping seats(2: nothing is ever found, 3) [file to start from]. out: E W1 W2
// price of a situation: -log((1-eps)/G) for a word among the G offered, -log(eps/(V-G)) for another; offering nothing costs extra. Shaping, in the first 80 %: a word that should come pays for every bar too many that blocks it.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <time.h>
#define MN 12288
#define MV 64
#define MH 64
#define BL(w, b) ((w) == 1 ? (b) : (w) == 2 ? !(b) : 0)
static int N, V, H, e, n, K3[MN][3]; static char E[MV][16], W1[48][MH], W2[MH][MV], bE[MV][16], b1[48][MH], b2[MH][MV];
static float T[MV][MN], NT[MN], nin[MN], cc[MN], A0[MV + 2], B0[MV + 2], ga[3][MN], gb[3][MN], sm; static signed char hb[MH][MN], vb[MV][MN], x[48][MN]; static int G[MN], nz[MH][MV], nn[MH], byw[MV][MN], nb[MV];
static unsigned long long s0; static inline double rnd(void) { s0 ^= s0 << 13; s0 ^= s0 >> 7; s0 ^= s0 << 17; return (s0 >> 11) * (1. / 9007199254740992.); }
// price = nin * A(G) + NT * B(G); nothing offered: A(0) = 0
static inline void near(int k) { for (int s = 0; s < 3; s++) { int g = G[k] + s - 1; g = g < 0 ? 0 : g > V ? V : g; ga[s][k] = A0[g]; gb[s][k] = B0[g]; } }
static inline float price(int k) { return nin[k] * A0[G[k]] + NT[k] * B0[G[k]]; }
static void list(int h) { nn[h] = 0; for (int u = 0; u < V; u++) if (W2[h][u]) nz[h][nn[h]++] = u; }
static float extra[MN]; // shaping, per situation
static double full(void) { double s = 0; memset(hb, 0, sizeof hb); memset(vb, 0, sizeof vb); for (int h = 0; h < H; h++) list(h);
  for (int k = 0; k < N; k++) { for (int a = 0; a < 3; a++) for (int i = 0; i < e; i++) x[a * e + i][k] = E[K3[k][a]][i]; nin[k] = extra[k] = 0; G[k] = 0;
    for (int h = 0; h < H; h++) { int q = 0; for (int i = 0; i < n; i++) q += BL(W1[i][h], x[i][k]); hb[h][k] = q; for (int j = 0; j < nn[h]; j++) { int u = nz[h][j]; vb[u][k] += BL(W2[h][u], q == 0); } }
    for (int u = 0; u < V; u++) if (!vb[u][k]) G[k]++, nin[k] += T[u][k]; else extra[k] += T[u][k] * (vb[u][k] - 1); near(k); s += cc[k] = price(k) + sm * extra[k]; } return s; }
static int tl[MN], nt; static char mark[MN];
static inline void turn(int k, int h, int d) { int o = hb[h][k] == 0, y = hb[h][k] + d == 0; hb[h][k] += d; if (o == y) return; if (!mark[k]) mark[k] = 1, tl[nt++] = k;
  for (int j = 0; j < nn[h]; j++) { int u = nz[h][j], w = W2[h][u], q = (w == 1) == y ? 1 : -1, b = vb[u][k]; vb[u][k] = b + q; if (q > 0) { if (!b) G[k]--, nin[k] -= T[u][k]; else extra[k] += T[u][k]; } else { if (b == 1) G[k]++, nin[k] += T[u][k]; else extra[k] -= T[u][k]; } } }
static void doW1(int a, int h, int o, int z) { W1[a][h] = z; int d1 = BL(z, 1) - BL(o, 1), d0 = BL(z, 0) - BL(o, 0); signed char *X = x[a]; for (int k = 0; k < N; k++) { int d = X[k] ? d1 : d0; if (d) turn(k, h, d); } }
static void doE(int a, int b) { E[a][b] ^= 1; for (int j = 0; j < nb[a]; j++) { int k = byw[a][j]; for (int c = 0; c < 3; c++) if (K3[k][c] == a) { int i = c * e + b; x[i][k] ^= 1; for (int h = 0; h < H; h++) { int q = W1[i][h]; if (q) turn(k, h, BL(q, x[i][k]) - BL(q, !x[i][k])); } } } }
int main(int c, char **v) { double secs = atof(v[2]), T0 = atof(v[3]), T1 = atof(v[4]), eps; s0 = 88172645463325252ULL ^ ((unsigned long long)atoll(v[5]) * 2654435761ULL); sm = atof(v[6]); for (int i = 0; i < 30; i++) rnd(); FILE *f = fopen(v[1], "r"); int i, j;
  if (fscanf(f, "%d%d%d%d%lf", &N, &V, &H, &e, &eps) != 5 || N > MN || V >= MV || H > MH || 3 * e > 48) return 1; n = 3 * e; int live = atoi(v[7]) * e; double L1 = log(1 - eps), Le = log(eps), NN = 0;
  for (int g = 1; g <= V; g++) { double in = -(L1 - log(g)), out = -(Le - log(V - g > 0 ? V - g : 1)); A0[g] = in - out; B0[g] = out; } B0[0] = -(Le - log(V)) + .5; A0[0] = 0;
  for (int k = 0; k < N; k++) { if (fscanf(f, "%d%d%d", K3[k], K3[k] + 1, K3[k] + 2) != 3) return 1; for (int w = 0; w < V; w++) { if (fscanf(f, "%f", &T[w][k]) != 1) return 1; NT[k] += T[w][k]; } NN += NT[k]; for (int a = 0; a < 3; a++) { int q = K3[k][a], s = 0; for (int b = 0; b < a; b++) s |= K3[k][b] == q; if (!s) byw[q][nb[q]++] = k; } }
  for (i = 0; i <= V; i++) for (j = 0; j < e; j++) E[i][j] = rnd() < .5; for (i = 0; i < live; i++) for (j = 0; j < H; j++) W1[i][j] = rnd() < .85 ? 0 : 1 + (rnd() < .5); for (i = 0; i < H; i++) for (j = 0; j < V; j++) W2[i][j] = rnd() < .93 ? 0 : 1 + (rnd() < .3);
  if (c > 8) { FILE *q = fopen(v[8], "r"); int z; for (i = 0; i <= V; i++) for (j = 0; j < e; j++) { if (fscanf(q, "%d", &z) != 1) return 1; E[i][j] = z; } for (i = 0; i < n; i++) for (j = 0; j < H; j++) { if (fscanf(q, "%d", &z) != 1) return 1; W1[i][j] = z; } for (i = 0; i < H; i++) for (j = 0; j < V; j++) { if (fscanf(q, "%d", &z) != 1) return 1; W2[i][j] = z; } }
  double tot = full(), best = 1e18, Tm = T0; clock_t t0 = clock(); long it = 0; int half = 0;
#define KEEP { best = tot; memcpy(bE, E, sizeof E); memcpy(b1, W1, sizeof W1); memcpy(b2, W2, sizeof W2); }
  for (;; it++) { if (it % 256 == 0) { double u = (double)(clock() - t0) / CLOCKS_PER_SEC / secs; if (u >= 1) break; Tm = T0 * pow(T1 / T0, u); if (!half && u > .8) { half = 1; sm = 0; best = 1e18; tot = full(); } if (it % 32768 == 0) tot = full(); if (it % 2048 == 0 && u > .75 && tot < best) KEEP }
    double r = rnd(); if (r < .5) { int h = rnd() * H, u = rnd() * V, o = W2[h][u], z = (o + 1 + (int)(rnd() * 2)) % 3; signed char q1 = BL(z, 1) - BL(o, 1), q0 = BL(z, 0) - BL(o, 0), *Y = hb[h], *B = vb[u]; float *t = T[u], d = 0, sh = 0;
      for (int k = 0; k < N; k++) { int q = Y[k] ? q0 : q1, b = B[k], on = (q == 1) & (b == 0), off = (q == -1) & (b == 1); float a = on ? ga[0][k] : ga[2][k], bb = on ? gb[0][k] : gb[2][k], m = on ? nin[k] - t[k] : nin[k] + t[k], was = nin[k] * ga[1][k] + NT[k] * gb[1][k]; d += (on | off) ? m * a + NT[k] * bb - was : 0.f; sh += (q == 1) & (b > 0) ? t[k] : (q == -1) & (b > 1) ? -t[k] : 0.f; }
      double D = d + sm * sh; if (D <= 0 || rnd() < exp(-D / Tm)) { W2[h][u] = z; list(h); for (int k = 0; k < N; k++) { int q = Y[k] ? q0 : q1; if (!q) continue; int b = B[k]; B[k] = b + q; if (q > 0) { if (!b) G[k]--, nin[k] -= t[k], near(k); else extra[k] += t[k]; } else { if (b == 1) G[k]++, nin[k] += t[k], near(k); else extra[k] -= t[k]; } cc[k] = price(k) + sm * extra[k]; } tot += D; } continue; }
    int a, h = 0, o = 0, z = 0, w = r < .8; double d = 0; nt = 0; if (w) { a = rnd() * live; h = rnd() * H; o = W1[a][h]; z = (o + 1 + (int)(rnd() * 2)) % 3; doW1(a, h, o, z); } else { a = rnd() * (V + 1); h = rnd() * e; doE(a, h); }
    int m = nt; for (i = 0; i < m; i++) d += price(tl[i]) + sm * extra[tl[i]] - cc[tl[i]]; if (d <= 0 || rnd() < exp(-d / Tm)) { tot += d; for (i = 0; i < m; i++) { int k = tl[i]; near(k); cc[k] = price(k) + sm * extra[k]; } } else if (w) doW1(a, h, z, o); else doE(a, h); for (i = 0; i < nt; i++) mark[tl[i]] = 0; }
  sm = 0; tot = full(); if (tot < best) KEEP memcpy(E, bE, sizeof E); memcpy(W1, b1, sizeof W1); memcpy(W2, b2, sizeof W2); tot = full(); fprintf(stderr, "H %d e %d seed %s moves %ldk nats/word %.4f\n", H, e, v[5], it / 1000, tot / NN);
  for (i = 0; i <= V; i++) for (j = 0; j < e; j++) printf("%d ", E[i][j]); for (i = 0; i < n; i++) for (j = 0; j < H; j++) printf("%d ", W1[i][j]); for (i = 0; i < H; i++) for (j = 0; j < V; j++) printf("%d ", W2[i][j]); return 0; }
