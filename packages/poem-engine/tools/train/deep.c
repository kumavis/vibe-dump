// Simulated annealing for a stack of any number of combs. Weights as in locks.c: 0 open, 1 blocks when the crossing bar has moved, 2 blocks when it is at rest.
// Every situation is one bit, so a bar is one long word and a crossing is one OR. Only the bars that a change reaches are worked out again.
//   cc -O3 -march=native -DWD=2 -o deep deep.c -lm        (WD = situations / 64, rounded up)
//   deep contexts seconds T0 T1 seed bits "0:12:0,20:0" [start file]
// Shape: one group per comb, bottom first, "hidden:slots:words". slots = digits 0 1 2 for the codes pushed in by cards (newest, before, remembered), "-" for none.
//   "0:012:0,20:-:0,0:-:28" is the three-comb machine. Words may sit in any comb above the first.
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <time.h>
#ifndef WD
#define WD 2
#endif
#define ML 14
#define MB 64
#define MC 128
typedef uint64_t u64; typedef struct { u64 w[WD]; } vec;
static int N, V, e, nl, K3[WD * 64][3]; static vec all, leg[MB], mask[3][MC];
static int n[ML], nin[ML], nh[ML], nw[ML], slot[ML][MB], bit[ML][MB], word[ML][MB]; // bars in a comb: inputs, hidden, words
static int Z; /* input symbols: words and START, or CODES to try free codes */ static char E[MC][16], W[ML][MB][MB]; static u64 M1[ML][MB], M2[ML][MB];               // W[l][i][j]: bar i of comb l under bar j of comb l + 1
static vec val[ML][MB], c1[MB], c2[MB], c3[MB]; static double cw[MB], wm = 1, sm = .7, tot; static int wl[MB], wj[MB]; // where each word bar is
static double mu = 1.6; // open crossings are favoured, or chance fills every bar with blocks and nothing ever moves
static u64 s0; static inline double rnd(void) { s0 ^= s0 << 13; s0 ^= s0 >> 7; s0 ^= s0 << 17; return (s0 >> 11) * (1. / 9007199254740992.); }
#define F for (int q = 0; q < WD; q++)
static inline int pop(const vec *a) { int s = 0; F s += __builtin_popcountll(a->w[q]); return s; }
static double wcost(int v) { int ill = 0, m1 = 0, m2 = 0, m3 = 0; F { u64 g = leg[v].w[q]; ill += __builtin_popcountll(~(c1[v].w[q] | g) & all.w[q]); m1 += __builtin_popcountll(c1[v].w[q] & g); m2 += __builtin_popcountll(c2[v].w[q] & g); m3 += __builtin_popcountll(c3[v].w[q] & g); } return ill * 2. + m1 * wm + (m2 + m3) * sm; }
static double stuck(void) { vec a = {{0}}, b = {{0}}, c = {{0}}; for (int v = 0; v < V; v++) F { a.w[q] |= leg[v].w[q] & ~c1[v].w[q]; b.w[q] |= leg[v].w[q] & ~c2[v].w[q]; c.w[q] |= leg[v].w[q] & ~c3[v].w[q]; } return 2. * (N - pop(&a)) + 3 * sm * (2 * N - pop(&b) - pop(&c)); }
static double es;
// undo
static struct { vec v, a, b, c; double k; short l, j, w; } U[ML * MB * 2]; static int nu;
static inline int work(int l, int j) { // again bar j of comb l; 1 if it changed
  vec o = {{0}}; u64 a = M1[l - 1][j], b = M2[l - 1][j]; const vec *x = val[l - 1]; int v = word[l][j];
  if (v < 0) { while (a) { int i = __builtin_ctzll(a); a &= a - 1; F o.w[q] |= x[i].w[q]; } while (b) { int i = __builtin_ctzll(b); b &= b - 1; F o.w[q] |= ~x[i].w[q]; } F o.w[q] = ~o.w[q] & all.w[q];
    if (!memcmp(&o, &val[l][j], sizeof o)) return 0; U[nu].l = l; U[nu].j = j; U[nu].w = -1; U[nu++].v = val[l][j]; val[l][j] = o; return 1; }
  vec p = {{0}}, r = {{0}};
  while (a) { int i = __builtin_ctzll(a); a &= a - 1; F { u64 z = x[i].w[q]; r.w[q] |= p.w[q] & z; p.w[q] |= o.w[q] & z; o.w[q] |= z; } }
  while (b) { int i = __builtin_ctzll(b); b &= b - 1; F { u64 z = ~x[i].w[q] & all.w[q]; r.w[q] |= p.w[q] & z; p.w[q] |= o.w[q] & z; o.w[q] |= z; } }
  if (!memcmp(&o, &c1[v], sizeof o) && !memcmp(&p, &c2[v], sizeof o) && !memcmp(&r, &c3[v], sizeof o)) return 0;
  int ch = memcmp(&o, &c1[v], sizeof o) != 0; U[nu].l = l; U[nu].j = j; U[nu].w = v; U[nu].v = val[l][j]; U[nu].a = c1[v]; U[nu].b = c2[v]; U[nu].c = c3[v]; U[nu++].k = cw[v];
  c1[v] = o; c2[v] = p; c3[v] = r; F val[l][j].w[q] = ~o.w[q] & all.w[q]; cw[v] = wcost(v); return ch; }
static void setw(int l, int i, int j, int z) { u64 b = 1ull << i; W[l][i][j] = z; M1[l][j] &= ~b; M2[l][j] &= ~b; if (z == 1) M1[l][j] |= b; if (z == 2) M2[l][j] |= b; }
static u64 todo[ML]; // bars of each comb to look at again
static void run(void) { // from the bottom up
  for (int l = 1; l < nl; l++) { u64 t = todo[l], ch = 0; todo[l] = 0; while (t) { int j = __builtin_ctzll(t); t &= t - 1; if (work(l, j)) ch |= 1ull << j; }
    if (ch && l + 1 < nl) for (int j = nin[l + 1]; j < n[l + 1]; j++) if ((M1[l][j] | M2[l][j]) & ch) todo[l + 1] |= 1ull << j; } }
static void inputs(int a, int b) { for (int l = 0; l < nl; l++) { u64 ch = 0; for (int i = 0; i < nin[l]; i++) if (a < 0 || bit[l][i] == b) { vec o = {{0}}; for (int w = a < 0 ? 0 : a; w <= (a < 0 ? Z : a); w++) { if (a < 0) { if (E[w][bit[l][i]]) F o.w[q] |= mask[slot[l][i]][w].w[q]; } else { o = val[l][i]; F o.w[q] ^= mask[slot[l][i]][w].w[q]; } }
      if (memcmp(&o, &val[l][i], sizeof o)) { U[nu].l = l; U[nu].j = i; U[nu].w = -1; U[nu++].v = val[l][i]; val[l][i] = o; ch |= 1ull << i; } }
    if (ch && l + 1 < nl) for (int j = nin[l + 1]; j < n[l + 1]; j++) if ((M1[l][j] | M2[l][j]) & ch) todo[l + 1] |= 1ull << j; } }
static double fresh(void) { nu = 0; inputs(-1, 0); for (int l = 1; l < nl; l++) for (int j = nin[l]; j < n[l]; j++) { if (word[l][j] >= 0) memset(&c1[word[l][j]], 255, sizeof(vec)); work(l, j); if (word[l][j] >= 0) cw[word[l][j]] = wcost(word[l][j]); } nu = 0; memset(todo, 0, sizeof todo); double s = es = stuck(); for (int v = 0; v < V; v++) s += cw[v]; return s; }
int main(int ac, char **av) {
  if (ac < 8) return 1; double secs = atof(av[2]), T0 = atof(av[3]), T1 = atof(av[4]); s0 = 88172645463325252ULL ^ ((u64)atoll(av[5]) * 2654435761ULL); e = atoi(av[6]); for (int i = 0; i < 30; i++) rnd();
  if (getenv("OPEN")) mu = atof(getenv("OPEN")); FILE *f = fopen(av[1], "r"); if (!f || fscanf(f, "%d%d", &N, &V) != 2 || N > WD * 64 || V >= MB) return 2; int leq = 0; Z = getenv("CODES") ? atoi(getenv("CODES")) - 1 : V;
  for (int k = 0; k < N; k++) { int m, x; double w; all.w[k / 64] |= 1ull << k % 64; if (fscanf(f, "%d%d%d%lf%d", K3[k], K3[k] + 1, K3[k] + 2, &w, &m) != 5) return 3; leq += m; while (m--) { if (fscanf(f, "%d", &x) != 1) return 3; leg[x].w[k / 64] |= 1ull << k % 64; } for (int s = 0; s < 3; s++) mask[s][K3[k][s]].w[k / 64] |= 1ull << k % 64; }
  char *sh = strdup(av[7]); int v = 0; for (char *t = strtok(sh, ","); t; t = strtok(0, ",")) { int h, w; char s[8]; if (sscanf(t, "%d:%7[^:]:%d", &h, s, &w) != 3) return 4; int l = nl++, c = 0; for (char *p = s; *p; p++) if (*p != '-') for (int b = 0; b < e; b++) { slot[l][c] = *p - '0'; bit[l][c++] = b; } nin[l] = c; nh[l] = h; nw[l] = w; n[l] = c + h + w; if (n[l] > MB) return 5; for (int j = 0; j < n[l]; j++) word[l][j] = j < c + h ? -1 : v++; for (int j = c + h; j < n[l]; j++) wl[word[l][j]] = l, wj[word[l][j]] = j; }
  if (v != V) { fprintf(stderr, "%d words in the shape, %d needed\n", v, V); return 6; }
  if (ac > 8) { FILE *g = fopen(av[8], "r"); int x; if (!g) return 7; for (int i = 0; i <= Z; i++) for (int j = 0; j < e; j++) { if (fscanf(g, "%d", &x) != 1) return 8; E[i][j] = x; } for (int i = 0; i < V; i++) { int l, j; if (fscanf(g, "%d%d", &l, &j) != 2) return 8; wl[i] = l; wj[i] = j; word[l][j] = i; } for (int l = 0; l + 1 < nl; l++) for (int i = 0; i < n[l]; i++) for (int j = 0; j < n[l + 1]; j++) { if (fscanf(g, "%d", &x) != 1) return 8; setw(l, i, j, x); } }
  else { for (int i = 0; i <= Z; i++) for (int j = 0; j < e; j++) E[i][j] = rnd() < .5; for (int l = 0; l + 1 < nl; l++) for (int i = 0; i < n[l]; i++) for (int j = nin[l + 1]; j < n[l + 1]; j++) setw(l, i, j, rnd() < 2.5 / n[l] ? 1 + (rnd() < .5) : 0); }
  tot = fresh(); double bt = 1e9; static char bE[MC][16], bW[ML][MB][MB]; static int bl[MB], bj[MB]; double cum[ML], cs = 0; for (int l = 0; l + 1 < nl; l++) cum[l] = cs += n[l] * (n[l + 1] - nin[l + 1]);
  int floors = 0; for (int l = 0; l < nl; l++) floors += nw[l] > 0; clock_t t0 = clock(); long it = 0; double T = T0, when = 0;
#define KEEP { bt = tot < 1e-9 ? 0 : tot; when = (double)(clock() - t0) / CLOCKS_PER_SEC; memcpy(bE, E, sizeof E); memcpy(bW, W, sizeof W); memcpy(bl, wl, sizeof wl); memcpy(bj, wj, sizeof wj); }
  KEEP
  for (;; it++) { if (it % 500 == 0) { double u = (double)(clock() - t0) / CLOCKS_PER_SEC / secs; if (u >= 1 || bt == 0) break; T = T0 * pow(T1 / T0, u); if (it % 5000000 == 0) tot = fresh(); }
    double r = rnd(); nu = 0; int kind, l = 0, i = 0, j = 0, i2 = 0, o = 0, o2 = 0; double was = es;
    if (r < .78) { double z = rnd() * cs; while (z >= cum[l]) l++; i = rnd() * n[l]; j = nin[l + 1] + (int)(rnd() * (n[l + 1] - nin[l + 1])); o = W[l][i][j];
      if (r < .56) { kind = 0; setw(l, i, j, (o + 1 + (int)(rnd() * 2)) % 3); }
      else { kind = 1; i2 = rnd() * n[l]; o2 = W[l][i2][j]; if (i2 == i || o == o2) continue; setw(l, i, j, o2); setw(l, i2, j, o); } // two crossings of one bar change places
      todo[l + 1] |= 1ull << j; run(); }
    else if (floors > 1 && r < .80) { kind = 3; i = rnd() * V; j = rnd() * V; if (wl[i] == wl[j]) continue; }
    else { kind = 2; i = rnd() * (Z + 1); j = rnd() * e; E[i][j] ^= 1; inputs(i, j); run(); }
    double nt = tot; int any = 0; static double old[MB];
#define SWAPW { int a = wl[i], b = wj[i]; wl[i] = wl[j]; wj[i] = wj[j]; wl[j] = a; wj[j] = b; word[wl[i]][wj[i]] = i; word[a][b] = j; vec t = c1[i]; c1[i] = c1[j]; c1[j] = t; t = c2[i]; c2[i] = c2[j]; c2[j] = t; t = c3[i]; c3[i] = c3[j]; c3[j] = t; }
    if (kind == 3) { SWAPW; old[0] = cw[i]; old[1] = cw[j]; cw[i] = wcost(i); cw[j] = wcost(j); nt += cw[i] + cw[j] - old[0] - old[1]; any = 1; }
    else for (int k = 0; k < nu; k++) if (U[k].w >= 0) { nt += cw[U[k].w] - U[k].k; any = 1; }
    if (any) { es = stuck(); nt += es - was; }
    double d = nt - tot; if (kind == 0) d += T * mu * ((W[l][i][j] > 0) - (o > 0)); if (d <= 0 || rnd() < exp(-d / T)) { tot = nt; if (tot < bt - 1e-6) KEEP }
    else { if (kind == 3) { SWAPW; cw[i] = old[0]; cw[j] = old[1]; } while (nu) { nu--; val[U[nu].l][U[nu].j] = U[nu].v; if (U[nu].w >= 0) { int w = U[nu].w; c1[w] = U[nu].a; c2[w] = U[nu].b; c3[w] = U[nu].c; cw[w] = U[nu].k; } } es = was;
      if (kind == 0) setw(l, i, j, o); else if (kind == 1) { setw(l, i, j, o); setw(l, i2, j, o2); } else if (kind == 2) E[i][j] ^= 1; } }
  double used = (double)(clock() - t0) / CLOCKS_PER_SEC; memcpy(E, bE, sizeof E); memcpy(wl, bl, sizeof wl); memcpy(wj, bj, sizeof wj); for (int w = 0; w < V; w++) word[wl[w]][wj[w]] = w; for (int a = 0; a + 1 < nl; a++) for (int b = 0; b < n[a]; b++) for (int c = 0; c < n[a + 1]; c++) setw(a, b, c, bW[a][b][c]);
  double chk = fresh(); int ill = 0, mis = 0; vec ok = {{0}}; for (int w = 0; w < V; w++) F { ill += __builtin_popcountll(~(c1[w].w[q] | leg[w].w[q]) & all.w[q]); mis += __builtin_popcountll(c1[w].w[q] & leg[w].w[q]); ok.w[q] |= leg[w].w[q] & ~c1[w].w[q]; } if (fabs(chk - bt) > 1e-6) fprintf(stderr, "BOOKKEEPING %f %f\n", chk, bt);
  int cr = 0; for (int a = 0; a + 1 < nl; a++) cr += n[a] * (n[a + 1] - nin[a + 1]);
  fprintf(stderr, "{\"shape\":\"%s\",\"e\":%d,\"seed\":%s,\"cost\":%.2f,\"wrong\":%d,\"stuck\":%d,\"missed\":%d,\"legal\":%d,\"crossings\":%d,\"kmoves\":%ld,\"secs\":%.1f,\"when\":%.1f}\n", av[7], e, av[5], bt, ill, N - pop(&ok), mis, leq, cr, it / 1000, used, when);
  for (int i = 0; i <= Z; i++) for (int j = 0; j < e; j++) printf("%d ", E[i][j]); for (int i = 0; i < V; i++) printf("%d %d ", wl[i], wj[i]); for (int l = 0; l + 1 < nl; l++) for (int i = 0; i < n[l]; i++) for (int j = 0; j < n[l + 1]; j++) printf("%d ", W[l][i][j]); return 0; }
