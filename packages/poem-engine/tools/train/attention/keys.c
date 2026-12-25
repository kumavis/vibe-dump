// Choose word keys and questions (whole bits) by annealing.   keys table seconds seed bits toothcost fields [keys to improve, as printed]; prints keys, then question masks and values
// table: V places; per place: newest word, number n of cards before it, the n cards, V+1 chances (of the word that really comes next, if this word, or none, is found)
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <time.h>
#define MV 64
#define LOOK .004 // asking is work for the person at the machine: a question must win more than this per word
static int V, N, *S, d, *lst[MV], cnt[MV], fields; static unsigned char *W; static float *P; static int K[MV], T[MV][3], C[MV][3]; static double part[MV]; static unsigned long long s;
static inline unsigned rnd(void) { s ^= s << 13; s ^= s >> 7; s ^= s << 17; return s >> 11; }
static double un(void) { return (rnd() & 0xffffff) / 16777216.; }
static double word(int w) { // summed price of all places whose newest word is w
  unsigned char ok[3][MV]; for (int f = 0; f < 3; f++) { for (int u = 0; u < V; u++) ok[f][u] = !((K[u] ^ T[w][f]) & C[w][f]); ok[f][V] = !C[w][f]; }
  if (!(C[w][0] | C[w][1] | C[w][2])) { double t = 0; for (int i = 0; i < cnt[w]; i++) t -= log(P[lst[w][i] * (V + 1) + V]); return t; } // no pins: nothing is looked up
  double t = LOOK * cnt[w]; for (int i = 0; i < cnt[w]; i++) { int p = lst[w][i], n = S[p + 1] - S[p]; unsigned char *c = W + S[p]; int k = 0; float q = 0, *r = P + p * (V + 1); for (int j = 0; j < n; j++) if (ok[1][c[j]] && ok[2][j + 1 < n ? c[j + 1] : w] && ok[0][j ? c[j - 1] : V]) q += r[c[j]], k++; t -= log(k ? q / k : r[V]); } return t; }
int main(int a, char **v) {
  FILE *f = fopen(v[1], "r"); double sec = atof(v[2]), tooth = atof(v[5]), all = 0; s = 88172645463325252ull * (2 * atoi(v[3]) + 1); d = atoi(v[4]); fields = atoi(v[6]); int full = (1 << d) - 1, x, tot = 0; if (fscanf(f, "%d %d", &V, &N) != 2) return 1;
  S = malloc((N + 1) * sizeof(int)); W = malloc(N * 40); P = malloc(N * (V + 1) * sizeof(float)); S[0] = 0; for (int w = 0; w < V; w++) lst[w] = malloc(N * sizeof(int));
  for (int p = 0; p < N; p++) { int w, n; if (fscanf(f, "%d %d", &w, &n) != 2) return 1; lst[w][cnt[w]++] = p; for (int i = 0; i < n; i++) { if (fscanf(f, "%d", &x) != 1) return 1; W[tot++] = x; } S[p + 1] = tot; for (int i = 0; i <= V; i++) if (fscanf(f, "%f", P + p * (V + 1) + i) != 1) return 1; }
  for (int w = 0; w < V; w++) { K[w] = rnd() & full; for (int g = 0; g < 3; g++) T[w][g] = rnd() & full, C[w][g] = 0; }
  int warm = a > 7; if (warm) { for (int w = 0; w < V; w++) K[w] = atoi(v[7 + w]); for (int w = 0; w < V; w++) for (int g = 0; g < 3; g++) C[w][g] = atoi(v[7 + V + 6 * w + 2 * g]), T[w][g] = atoi(v[8 + V + 6 * w + 2 * g]); }
  int teeth0 = 0; for (int w = 0; w < V; w++) { all += part[w] = word(w); for (int g = 0; g < 3; g++) teeth0 += __builtin_popcount(C[w][g]); } all += tooth * N * teeth0;
  double cur = all, best = 1e18; int bK[MV], bT[MV][3], bC[MV][3]; clock_t t0 = clock(); double temp = 1; long it = 0;
  for (;; it++) { if (!(it & 63)) { double u = (double)(clock() - t0) / CLOCKS_PER_SEC / sec; if (u >= 1) break; temp = N * (warm ? .0012 : .012) * pow(warm ? .04 : .004, u); }
    int w = rnd() % V, kind = rnd() % 10;
    if (kind < 7) { int g; do g = rnd() % 3; while (!(fields >> g & 1)); int ot[3], oc[3]; memcpy(ot, T[w], sizeof ot); memcpy(oc, C[w], sizeof oc); int b = 1 << rnd() % d;
      if (kind < 2) T[w][g] ^= b; else if (kind < 4) C[w][g] ^= b; else if (kind == 4) { T[w][g] = K[rnd() & 1 ? w : rnd() % V]; C[w][g] = full; } else if (kind == 5) { for (int h = 0; h < 3; h++) C[w][h] = 0; T[w][g] = K[rnd() & 1 ? w : rnd() % V]; C[w][g] = full; } else C[w][g] = 0;
      double q = word(w), dt = 0; for (int h = 0; h < 3; h++) dt += __builtin_popcount(C[w][h]) - __builtin_popcount(oc[h]); double e = q - part[w] + tooth * N * dt; if (e <= 0 || un() < exp(-e / temp)) { part[w] = q; cur += e; } else { memcpy(T[w], ot, sizeof ot); memcpy(C[w], oc, sizeof oc); } }
    else { int u2 = rnd() % V, o1 = K[w], o2 = K[u2], oT[MV][3]; memcpy(oT, T, sizeof oT); if (kind == 7) K[w] ^= 1 << rnd() % d; else if (kind == 8) { K[w] = o2; K[u2] = o1; } else K[w] = rnd() & full; // questions that meant this whole key follow it
      if (rnd() & 1) for (int y = 0; y < V; y++) for (int g = 0; g < 3; g++) if (C[y][g] == full) { if (oT[y][g] == o1) T[y][g] = K[w]; else if (kind == 8 && oT[y][g] == o2) T[y][g] = K[u2]; }
      if (rnd() & 1) for (int g = 0; g < 3; g++) { if (C[w][g] && !((oT[w][g] ^ o1) & C[w][g])) T[w][g] = K[w]; if (kind == 8 && C[u2][g] && !((oT[u2][g] ^ o2) & C[u2][g])) T[u2][g] = K[u2]; } // so does a question a word asks about itself
      double q[MV], e = 0; for (int y = 0; y < V; y++) { q[y] = word(y); e += q[y] - part[y]; } if (e <= 0 || un() < exp(-e / temp)) { memcpy(part, q, sizeof q); cur += e; } else { K[w] = o1; K[u2] = o2; memcpy(T, oT, sizeof oT); } }
    if (cur < best - 1e-6) { best = cur; memcpy(bK, K, sizeof K); memcpy(bT, T, sizeof T); memcpy(bC, C, sizeof C); } }
  memcpy(K, bK, sizeof K); memcpy(T, bT, sizeof T); memcpy(C, bC, sizeof C); all = 0; int teeth = 0; for (int w = 0; w < V; w++) { all += word(w); for (int g = 0; g < 3; g++) teeth += __builtin_popcount(C[w][g]); } fprintf(stderr, "bits %d fields %d: price %.4f teeth %d tries %ld\n", d, fields, all / N, teeth, it);
  for (int w = 0; w < V; w++) printf("%d ", K[w]); for (int w = 0; w < V; w++) for (int g = 0; g < 3; g++) printf("%d %d ", C[w][g], T[w][g]); printf("\n"); }
