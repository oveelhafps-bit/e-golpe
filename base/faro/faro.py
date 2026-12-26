#!/usr/bin/env python3
"""Treina o faro (js/faro.js). Antes: python3 base/monta.py <pasta> texto
  python3 base/faro/faro.py    separa treino e prova, treina, mede e grava base/faro-1.bin (mude o número do arquivo quando treinar de novo)
Página de hospedagem grátis vira "nome.~", pra plataforma não decidir sozinha. Site .br com denúncia fica fora do treino.
"""
import collections, json, os, random, re, struct, subprocess
import numpy as np
random.seed(11); AQUI = os.path.dirname(os.path.abspath(__file__)); T = json.load(open('/tmp/base-texto.json')); D = T['d']
GR = set(re.search(r'const G = `([^`]+)`', open(AQUI + '/../../js/gratis.js').read())[1].split())
def troca(h):
  a = h.split('.')
  for i in range(1, len(a)):
    t = '.'.join(a[i:])
    if t in GR or re.fullmatch(r'blogspot\.[a-z.]{2,6}', t): return '.'.join(a[:i]) + '.~', True
  return h, False
def corta(l, p): random.shuffle(l); n = int(len(l) * p); return l[:n], l[n:]
gp, gt = corta([h for h, v in D.items() if v < 8], .1); bp, bt = corta([h for h in T['v'] if h not in D], .1); mp, mt = corta([h for h in T['m'] if h not in D and h not in T['v']], .1)
P = [(1, 1.0, *troca(h)) for h in gt]; N = [(0, 1.5 if h.endswith('.br') else 1.0, *troca(h)) for h in bt] + [(0, .6, *troca(h)) for h in mt]
fator = 1.6 * sum(x[3] for x in P) / max(1, sum(x[1] for x in N if x[3])); os.makedirs('/tmp/faro', exist_ok=True)
with open('/tmp/faro/treino.tsv', 'w') as f:
  for y, p, h, g in P + N: f.write(f'{y}\t{p * (fator if g and not y else 1):.3f}\t{h}\n')
with open('/tmp/faro/prova.tsv', 'w') as f:
  for k, l in (('golpe', gp), ('brasil', bp), ('mundo', mp)):
    for h in l: t, g = troca(h); f.write(f"{'br' if h.endswith('.br') else k}{'~' if g else ''}\t{t}\n")
for n in ('treina', 'prova'): subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-o', f'/tmp/faro/{n}', f'{AQUI}/{n}.c', '-lm'], check=True)
subprocess.run(['/tmp/faro/treina', '/tmp/faro/treino.tsv', '3', '0', '/tmp/faro/pesos.bin'], check=True)
S = collections.defaultdict(list)
for l in subprocess.run(['/tmp/faro/prova', '/tmp/faro/pesos.bin'], stdin=open('/tmp/faro/prova.tsv'), capture_output=True, text=True).stdout.splitlines(): a, k, _ = l.split('\t'); S[k].append(float(a))
for t in (3, 4.5, 6): print(f'corte {t}: ' + ', '.join(f'{k} {100 * np.mean(np.array(v) > t):.2f}%' for k, v in sorted(S.items())))
b = open('/tmp/faro/pesos.bin', 'rb').read(); w = np.frombuffer(b[4:], '<f4'); passo = 2 / 127
open(AQUI + '/../faro-1.bin', 'wb').write(struct.pack('<ff', struct.unpack('f', b[:4])[0], passo) + np.clip(np.round(w / passo), -127, 127).astype('int8').tobytes())
