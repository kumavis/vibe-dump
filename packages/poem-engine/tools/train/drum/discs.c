// Which disc does a word store on, and which one does it ask? Annealing on the chance that counting gives to the training texts.
//   discs in seconds seed discs after(0: a word is stored under its own key | 1: under the key of the word before it)
// in: V P, then per place: weight, next word, n, the n words before it (the newest last; the first is the empty word V). out: stores of every word, asks of every word (0 none, 1.. disc)
// Rule: the new word first reads the disc it asks for, then a word is stored. So a word never finds itself, and a disc holds the newest word of its key.
// If the word found is only the word before, that is no news: the machine sees it anyway. Such places count as "nothing found".
// Score of the places with newest word w: evidence of counts n(found, next) under a Dirichlet prior of strength AL around (1-l) * p(next | w) + l * [next = found], the best l of four, once for all places of w and once apart by the word before. It pays for splitting the data by itself.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <time.h>
#include <stdint.h>
#define MV 64
#define AL 6.
static int V, P, D, after, *lst[MV + 1], cnt[MV + 1]; static short (*last)[MV]; static unsigned char (*val)[MV]; static int *nx, *len, *pr; static float *wt; static int st[MV], as[MV + 1]; static double base[MV + 1][MV], part[MV + 1]; static uint64_t s0;
static uint32_t rn(void) { s0 ^= s0 << 13; s0 ^= s0 >> 7; s0 ^= s0 << 17; return s0 >> 20; } static double rnd(void) { return rn() / 4294967296.; } static int any(int n) { return (int)((uint64_t)rn() * n >> 32); }
static double group(int w, int m, const int *S, int from, int to, const double *b0) { static float n[MV + 1][MV]; float z[MV + 1]; memset(z, 0, sizeof z); // places lst[w][from..to-1], prior b0
  for (int i = from; i < to; i++) { int p = lst[w][i], b = 0, f = V; for (int j = 0; j < m; j++) if (last[p][S[j]] > b) b = last[p][S[j]], f = val[p][S[j]]; if (b == len[p] - 2) f = V; if (!z[f]) memset(n[f], 0, sizeof n[f]); n[f][nx[p]] += wt[p]; z[f] += wt[p]; }
  double best = -1e18, L[4] = {0, .25, .5, .9}; for (int l = 0; l < 4; l++) { double q = L[l], s = 0; for (int f = 0; f <= V; f++) if (z[f]) { s += lgamma(AL) - lgamma(AL + z[f]); for (int y = 0; y < V; y++) if (n[f][y]) { double a = AL * (f == V ? b0[y] : (1 - q) * b0[y] + q * (y == f)); s += lgamma(a + n[f][y]) - lgamma(a); } } if (s > best) best = s; if (!m) break; } return -best; }
static double score(int w) { int S[MV], m = 0; if (as[w]) for (int v = 0; v < V; v++) if (st[v] == as[w]) S[m++] = v; double one = group(w, m, S, 0, cnt[w], base[w]), two = 0, z[MV]; // all places together, or apart by the word before: the better account counts
  for (int i = 0, j; i < cnt[w]; i = j) { int b = pr[lst[w][i]]; double t = 0; memset(z, 0, sizeof z); for (j = i; j < cnt[w] && pr[lst[w][j]] == b; j++) z[nx[lst[w][j]]] += wt[lst[w][j]], t += wt[lst[w][j]]; for (int y = 0; y < V; y++) z[y] = (z[y] + 4 * base[w][y]) / (t + 4); two += group(w, m, S, i, j, z); } return one < two ? one : two; }
static int byprev(const void *a, const void *b) { int x = *(int *)a, y = *(int *)b; return pr[x] != pr[y] ? pr[x] - pr[y] : x - y; }
int main(int c, char **v) { FILE *f = fopen(v[1], "r"); double secs = atof(v[2]), NN = 0; s0 = 88172645463325252ull ^ (uint64_t)atoll(v[3]) * 0x9E3779B97F4A7C15ull; for (int i = 0; i < 40; i++) rn(); D = atoi(v[4]); after = atoi(v[5]); if (fscanf(f, "%d%d", &V, &P) != 2) return 1;
  last = calloc(P, sizeof *last); val = calloc(P, sizeof *val); nx = malloc(P * 4); len = malloc(P * 4); pr = malloc(P * 4); wt = malloc(P * 4); for (int w = 0; w <= V; w++) lst[w] = malloc(P * 4);
  for (int p = 0; p < P; p++) { int n, x[600]; if (fscanf(f, "%f%d%d", wt + p, nx + p, &n) != 3 || n > 600) return 1; for (int i = 0; i < n; i++) if (fscanf(f, "%d", x + i) != 1) return 1; int w = x[n - 1]; len[p] = n; pr[p] = n > 1 ? x[n - 2] : V; lst[w][cnt[w]++] = p; base[w][nx[p]] += wt[p]; NN += wt[p];
    for (int j = 1; j < n - 1; j++) { int k = after ? x[j - 1] : x[j]; if (k < V && x[j] < V) last[p][k] = j, val[p][k] = x[j]; } }
  for (int w = 0; w <= V; w++) { double s = 0; for (int y = 0; y < V; y++) s += base[w][y]; for (int y = 0; y < V; y++) base[w][y] = (base[w][y] + .5 / V) / (s + .5); qsort(lst[w], cnt[w], 4, byprev); }
  double none = 0, tot = 0, bst = 1e18; int bs[MV], ba[MV]; for (int w = 0; w < V; w++) none += score(w); for (int w = 0; w < V; w++) st[w] = 1 + any(D), as[w] = 1 + any(D); for (int w = 0; w < V; w++) tot += part[w] = score(w); clock_t t0 = clock(); double T = 0, T0 = NN * 2e-3; long it = 0;
  for (;; it++) { if (it % 16 == 0) { double u = (double)(clock() - t0) / CLOCKS_PER_SEC / secs; if (u >= 1) break; T = u > .93 ? 1e-9 : T0 * pow(.004, u / .93); }
    int w = any(V), d = any(D + 1); double old[MV], x = 0; memcpy(old, part, V * sizeof(double)); int o;
    if (any(2)) { o = as[w]; if (o == d) continue; as[w] = d; part[w] = score(w); x = part[w] - old[w]; if (x > 0 && rnd() >= exp(-x / T)) as[w] = o, part[w] = old[w]; else tot += x; }
    else { o = st[w]; if (o == d) continue; st[w] = d; for (int a = 0; a < V; a++) if (as[a] && (as[a] == o || as[a] == d)) x += (part[a] = score(a)) - old[a]; if (x > 0 && rnd() >= exp(-x / T)) st[w] = o, memcpy(part, old, V * sizeof(double)); else tot += x; }
    if (tot < bst - 1e-6) bst = tot, memcpy(bs, st, sizeof bs), memcpy(ba, as, sizeof ba); }
  fprintf(stderr, "%d discs, %s: evidence %.3f bits per word better than no look-up, %ld moves\n", D, after ? "stored under the word before" : "stored under its own key", (none - bst) / NN / log(2), it); for (int w = 0; w < V; w++) printf("%d ", bs[w]); for (int w = 0; w < V; w++) printf("%d ", ba[w]); return 0; }
