#!/usr/bin/env python3
"""Junta as listas abertas e gera a base do É golpe?.

  python3 base/monta.py <pasta com as listas>          usa o que já foi baixado
  python3 base/monta.py <pasta com as listas> baixa    baixa tudo de novo antes

Sai: base/denuncias-AAAAMMDD.bin, base/visitados-AAAAMMDD.bin e base/base.json. Precisa de gcc. Fontes e licenças em LICENCAS.md.
"""
import csv, datetime, gzip, json, os, re, subprocess, sys, tarfile, urllib.request
AQUI = os.path.dirname(os.path.abspath(__file__)); PASTA = sys.argv[1]; G = 'https://raw.githubusercontent.com/'
MES = datetime.date.today().replace(day=1) - datetime.timedelta(days=1)
FONTES = {
  'phishdb.tar.gz': 'https://phish.co.za/latest/ALL-phishing-domains.tar.gz', 'polkadot.json': G + 'polkadot-js/phishing/master/all.json', 'metamask.json': G + 'MetaMask/eth-phishing-detect/main/src/config.json',
  'gaso.txt': G + 'elliotwutingfeng/GlobalAntiScamOrg-blocklist/main/global-anti-scam-org-scam-urls-pihole.txt', 'discord1.json': G + 'nikolaischunk/discord-phishing-links/main/domain-list.json', 'durable.txt': G + 'durablenapkin/scamblocklist/master/hosts.txt',
  'iampy.txt': G + 'iam-py-test/my_filters_001/main/Alternative%20list%20formats/antimalware_domains.txt', 'psl.dat': G + 'publicsuffix/list/main/public_suffix_list.dat',
  'crux-br.csv.gz': G + f'InternetHealthReport/crux-top-lists-country/main/data/country/br/{MES:%Y%m}.csv.gz', 'crux-global.csv.gz': G + 'zakird/crux-top-lists/main/data/global/current.csv.gz',
}
if 'baixa' in sys.argv:
  os.makedirs(PASTA, exist_ok=True)
  for nome, u in FONTES.items(): urllib.request.urlretrieve(u, os.path.join(PASTA, nome)); print('baixei', nome)
abre = lambda n: open(os.path.join(PASTA, n), encoding='utf8', errors='ignore')

# ---- domínio que se registra, pela Public Suffix List (com a parte dos serviços de hospedagem)
PUB, EXC = set(), set()
for l in abre('psl.dat'):
  l = l.strip()
  if not l or l.startswith('//'): continue
  if l.startswith('!'): EXC.add(l[1:]); continue
  try: PUB.add(l if l.isascii() else l.encode('idna').decode())
  except UnicodeError: pass
def sufixo(h):
  a = h.split('.')
  for i in range(len(a)):
    s = '.'.join(a[i:])
    if s in EXC: return len(a) - i - 1
    if s in PUB or (i + 1 < len(a) and '*.' + '.'.join(a[i + 1:]) in PUB): return len(a) - i
  return 1
def raiz(h): a = h.split('.'); n = sufixo(h); return '.'.join(a[-(n + 1):]) if len(a) > n else h
VALE = re.compile(r'^(?=.{4,253}$)([a-z0-9_]([a-z0-9_-]{0,61}[a-z0-9_])?\.)+(xn--[a-z0-9-]+|[a-z]{2,24})$')
def limpa(h):
  h = h.strip().lower().rstrip('.'); h = h[4:] if h.startswith('www.') else h
  if not h.isascii():
    try: h = h.encode('idna').decode()
    except UnicodeError: return None
  return h if VALE.match(h) and len(h.split('.')) > sufixo(h) else None
def linhas(f):
  for l in f:
    l = (l.decode('utf8', 'ignore') if isinstance(l, bytes) else l).split('#')[0].split()
    if l and (h := limpa(l[-1])): yield h

# ---- os sites que o Brasil abre, e os mais abertos do mundo
def ranque(n):
  d = {}
  for o, r in csv.reader(gzip.open(os.path.join(PASTA, n), 'rt')):
    if r != 'rank' and (h := limpa(o.split('://')[1].split(':')[0])): k = raiz(h); d[k] = min(d.get(k, 9 ** 9), int(r))
  return d
BR, MUNDO = ranque('crux-br.csv.gz'), ranque('crux-global.csv.gz'); FAIXA = [1000, 5000, 10000, 50000, 100000, 500000, 1000000]

# ---- os endereços oficiais nunca entram como golpe
js = open(os.path.join(AQUI, '../js/oficiais.js'), encoding='utf8').read(); b = js.split('`')
OFICIAL = {d for l in b[1].strip().split('\n') for d in l.split(': ', 1)[1].split()} | set(b[5].split())
sobe = lambda h: ['.'.join(h.split('.')[i:]) for i in range(h.count('.'))]

LISTAS = [ # tipo, endereços; o primeiro que cita o endereço dá o tipo
  (3, set(linhas(abre('gaso.txt')))),
  (4, {h for x in json.load(abre('discord1.json'))['domains'] if (h := limpa(x))}),
  (2, {h for x in json.load(abre('polkadot.json'))['deny'] + json.load(abre('metamask.json'))['blacklist'] if (h := limpa(x))}),
  (5, set(linhas(abre('durable.txt'))) | set(linhas(abre('iampy.txt')))),
  (1, set(linhas(tarfile.open(os.path.join(PASTA, 'phishdb.tar.gz')).extractfile('ALL-phishing-domains.lst')))),
]
filhos = {}
for _, s in LISTAS:
  for h in s:
    r = raiz(h)
    if h != r: filhos.setdefault(r, set()).add(h)
D, fora = {}, {'oficial': 0, 'famoso': 0, 'hospedagem': 0}
for tipo, s in LISTAS:
  for h in sorted(s):
    if h in D: continue
    r = raiz(h); a, m = BR.get(r, 9 ** 9), MUNDO.get(r, 9 ** 9)
    if any(x in OFICIAL for x in sobe(h)) and r not in D and not any(x in PUB for x in sobe(r)[1:] if '.' in x and x not in ('com.br',)): fora['oficial'] += 1; continue
    if a <= 100000 or m <= 50000: fora['famoso'] += 1; continue # site grande: a denúncia é de uma página, não dele
    if h == r and len(filhos.get(r, ())) >= 8: fora['hospedagem'] += 1; continue # muita gente mora embaixo desse nome
    # site que recebe visita, ou site do país: pode ser vítima de invasão. Entra com aviso mais leve
    D[h] = tipo + (8 if (h == r and (a <= 1000000 or m <= 1000000)) or h.endswith('.br') else 0)
V = {h: next(i + 1 for i, f in enumerate(FAIXA) if r <= f) for h, r in BR.items() if h not in PUB}

hoje = f'{datetime.date.today():%Y%m%d}'; exe = '/tmp/monta-base'; subprocess.run(['gcc', '-O3', '-o', exe, os.path.join(AQUI, 'monta.c'), '-lm'], check=True)
for f in os.listdir(AQUI):
  if f.startswith(('denuncias-', 'visitados-')): os.remove(os.path.join(AQUI, f))
def grava(nome, d, by, bits):
  arq = f'{nome}-{hoje}.bin'; r = subprocess.run([exe, str(by), str(bits), os.path.join(AQUI, arq)], input='\n'.join(f'{h}\t{v}' for h, v in sorted(d.items())) + '\n', capture_output=True, text=True, check=True); return {'arquivo': arq, **json.loads(r.stdout)}
I = {'data': f'{datetime.date.today():%Y-%m-%d}', 'denuncias': grava('denuncias', D, 3, 4), 'visitados': grava('visitados', V, 2, 3), 'tipos': {n: sum(1 for v in D.values() if v & 7 == t) for t, n in ((1, 'senha'), (2, 'cripto'), (3, 'investimento'), (4, 'jogo'), (5, 'loja'))}}
json.dump(I, open(os.path.join(AQUI, 'base.json'), 'w'), indent=1); print(json.dumps(I)); print('deixei de fora', fora, '| com aviso leve', sum(v > 7 for v in D.values()))
if 'texto' in sys.argv: json.dump({'d': D, 'v': V, 'm': MUNDO}, open('/tmp/base-texto.json', 'w')) # pro treino do faro e pros testes
