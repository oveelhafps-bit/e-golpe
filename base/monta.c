// Monta a tabela compacta da base: cada endereço vira uma conta de 3 posições (filtro fusível binário de 3 vias).
// uso: monta <bytes por casa: 2 ou 3> <bits do valor> <saida.bin> < linhas "endereco\tvalor"
// Quem consulta (js/base.js) sabe responder "está na lista?" e "de que tipo?", mas não dá pra ler a lista de volta.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <math.h>
typedef uint32_t u32; typedef uint64_t u64;
static void conta(const char *s, u32 sal, u32 o[4]) {
  u32 a = 1779033703u ^ sal, b = 3144134277u ^ sal, c = 1013904242u ^ sal, d = 2773480762u ^ sal;
  for (; *s; s++) { u32 k = (unsigned char)*s; a = b ^ ((a ^ k) * 597399067u); b = c ^ ((b ^ k) * 2869860233u); c = d ^ ((c ^ k) * 951274213u); d = a ^ ((d ^ k) * 2716044179u); }
  a = (c ^ (a >> 18)) * 597399067u; b = (d ^ (b >> 22)) * 2869860233u; c = (a ^ (c >> 17)) * 951274213u; d = (b ^ (d >> 19)) * 2716044179u;
  a ^= b ^ c ^ d; b ^= a; c ^= a; d ^= a; o[0] = a; o[1] = b; o[2] = c; o[3] = d;
}
int main(int n_, char **arg) {
  int bytes = atoi(arg[1]), vb = atoi(arg[2]), fb = bytes * 8 - vb; size_t cap = 1 << 20, n = 0; char **K = malloc(cap * sizeof *K); u32 *V = malloc(cap * 4); char *l = NULL; size_t t = 0; ssize_t r;
  while ((r = getline(&l, &t, stdin)) > 0) { if (l[r - 1] == '\n') l[r - 1] = 0; char *x = strchr(l, '\t'); if (!x) continue; *x = 0; if (n == cap) { cap *= 2; K = realloc(K, cap * sizeof *K); V = realloc(V, cap * 4); } K[n] = strdup(l); V[n++] = atoi(x + 1); }
  u32 seg = 1u << (int)floor(log((double)n) / log(3.33) + 2.25); if (seg > 262144) seg = 262144; double f = fmax(1.125, .875 + .25 * log(1e6) / log((double)n)); u32 capac = (u32)round(n * f), sc = (capac + seg - 1) / seg; sc = sc > 2 ? sc - 2 : 1; u32 L = (sc + 2) * seg, SCL = sc * seg;
  u32 *T = calloc(L, 4), *g = malloc(L * 4), *ox = malloc(L * 4), *P = malloc(n * 12), *F = malloc(n * 4), *pilha = malloc(n * 4), *onde = malloc(n * 4), *fila = malloc(L * 4);
  for (u32 sal = 1; sal < 200; sal++) {
    memset(g, 0, L * 4); memset(ox, 0, L * 4);
    for (size_t i = 0; i < n; i++) { u32 h[4]; conta(K[i], sal, h); u32 a = (u32)(((u64)h[0] * SCL) >> 32), b = (a + seg) ^ (h[1] & (seg - 1)), c = (a + 2 * seg) ^ ((h[1] >> 16 | h[3] << 16) & (seg - 1)); P[i * 3] = a; P[i * 3 + 1] = b; P[i * 3 + 2] = c; F[i] = V[i] << fb | (h[2] & ((1u << fb) - 1)); for (int k = 0; k < 3; k++) { g[P[i * 3 + k]]++; ox[P[i * 3 + k]] ^= (u32)i; } }
    size_t q = 0, topo = 0; for (u32 i = 0; i < L; i++) if (g[i] == 1) fila[q++] = i;
    while (q) { u32 i = fila[--q]; if (g[i] != 1) continue; u32 e = ox[i]; pilha[topo] = e; onde[topo++] = i; for (int k = 0; k < 3; k++) { u32 j = P[e * 3 + k]; g[j]--; ox[j] ^= e; if (g[j] == 1) fila[q++] = j; } }
    if (topo < n) { fprintf(stderr, "sal %u nao deu (%zu de %zu)\n", sal, topo, n); continue; }
    memset(T, 0, L * 4); while (topo) { topo--; u32 e = pilha[topo], i = onde[topo], v = F[e]; for (int k = 0; k < 3; k++) if (P[e * 3 + k] != i) v ^= T[P[e * 3 + k]]; T[i] = v; }
    for (size_t i = 0; i < n; i++) if ((T[P[i * 3]] ^ T[P[i * 3 + 1]] ^ T[P[i * 3 + 2]]) != F[i]) { fprintf(stderr, "erro\n"); return 2; }
    FILE *o = fopen(arg[3], "wb"); for (u32 i = 0; i < L; i++) for (int b = 0; b < bytes; b++) fputc(T[i] >> (8 * b) & 255, o); fclose(o);
    printf("{\"n\":%zu,\"seg\":%u,\"faixa\":%u,\"sal\":%u,\"bytes\":%d,\"valor\":%d}\n", n, seg, SCL, sal, bytes, vb); return 0;
  }
  return 1;
}
