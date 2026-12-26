// A entrada de tudo: descobre se é mensagem, link, boleto ou Pix e devolve a resposta. Nada sai do aparelho.
// As famílias seguem a Cartilha de Tipologia de Fraudes e Golpes do Ministério da Justiça.
import { BANCOS } from './bancos.js';
import { reais, vencimento, barraParaLinha, lerBoleto } from './boleto.js';
import { olhaLink, RE_LINK } from './links.js';
import { abreBase, temBase } from './base.js';
import { abreFaro } from './faro.js';
import { prepara } from './texto.js';
import { FATOS, REGRAS, SINAL, nomeFamilia, ordemDe, passosDe } from './golpes.js';
export { reais, vencimento, barraParaLinha, lerBoleto, olhaLink, nomeFamilia, ordemDe, passosDe };

const limpo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* ============================ Pix ============================ */
function tlv(s) { const o = {}; let i = 0; while (i + 4 <= s.length) { const id = s.slice(i, i + 2), n = +s.slice(i + 2, i + 4); if (!/^\d\d$/.test(id) || isNaN(n) || i + 4 + n > s.length) return null; o[id] = s.slice(i + 4, i + 4 + n); i += 4 + n; } return o; }
export function crc16(s) { let c = 0xffff; for (const b of new TextEncoder().encode(s)) { c ^= b << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1; c &= 0xffff; } return c.toString(16).toUpperCase().padStart(4, '0'); }
const cpfOk = s => { if (!/^\d{11}$/.test(s) || /^(\d)\1+$/.test(s)) return false; const d = k => { let t = 0; for (let i = 0; i < k; i++) t += s[i] * (k + 1 - i); return t * 10 % 11 % 10; }; return d(9) === +s[9] && d(10) === +s[10]; };
export function tipoChave(k) {
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(k)) return 'e-mail';
  if (/^\+55\d{10,11}$/.test(k)) return 'celular';
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(k)) return 'chave aleatória';
  if (/^[0-9A-Z]{12}\d{2}$/i.test(k) && k.length === 14) return 'CNPJ';
  if (cpfOk(k)) return 'CPF';
  return 'chave';
}
export function lerPix(entrada) {
  const s = entrada.trim().replace(/^[^0]*(?=000201)/, '').replace(/[\r\n\t]+/g, '');
  if (!s.startsWith('000201') || !/br\.gov\.bcb\.pix/i.test(s)) return null;
  const c = tlv(s); if (!c) return { quebrado: true };
  let conta = null; for (let i = 26; i <= 51; i++) { const x = c[i] && tlv(c[i]); if (x && /br\.gov\.bcb\.pix/i.test(x['00'] || '')) { conta = x; break; } }
  let auto = null; for (let i = 80; i <= 99; i++) { const x = c[i] && tlv(c[i]); if (x && /br\.gov\.bcb\.pix/i.test(x['00'] || '')) auto = x; }
  const corpo = s.slice(0, s.lastIndexOf('6304') + 4), chave = conta?.['01'] || '', url = conta?.['25'] || '';
  return { crcOk: !!c['63'] && crc16(corpo) === c['63'].toUpperCase(), dinamico: !!url, url, chave, tipoChave: chave ? tipoChave(chave) : '', recado: conta?.['02'] || '', nome: (c['59'] || '').trim(), cidade: (c['60'] || '').trim(), valor: c['54'] ? +c['54'] : null, automatico: !!auto };
}
export const escondeChave = (k, t) => t === 'CPF' ? `***.${k.slice(3, 6)}.${k.slice(6, 9)}-**` : t === 'celular' ? k.replace(/^\+55(\d\d)(\d+)(\d{4})$/, '($1) •••••-$3') : t === 'CNPJ' ? k.replace(/^(.{2})(.{3})(.{3})(.{4})(.{2})$/, '$1.$2.$3/$4-$5') : k;

/* ============================ mensagem ============================ */
const INGLES = /\b(?:the|you|your|yours|is|are|was|has|have|been|please|now|this|that|with|from|our|we|will|can|to|for|and|of|here|get|how|what|just|today|dear|hello|hi|thank|thanks|interested|contact|usted|tiene|ganar|dinero|hola|gracias|aqui mismo|desde|haga|clic|reciba|usa el|nuestro|nuestra)\b/g;
const EU_MESMO = /\b(?:vou|vai|vamos|ja|irei|acabei de|consegui|estou|tenho que|posso|quer que eu|esqueci de|lembrei de|acabou de|pode deixar que eu|eu|nao|para eu|vim|fui|precisa que eu|deixa que eu|quando eu)\s+(?:te\s+|me\s+|lhe\s+)?$/;
const num = s => { let x = +(/\d[\d.]*(?:,\d+)?/.exec(s)?.[0] || '0').replace(/\.(?=\d{3}(?:\D|$))/g, '').replace(',', '.'); if (/\d\s*(?:mil\b|k\b)/i.test(s)) x *= 1e3; return x; };
// quanto custa de verdade o que mais usam de isca: abaixo disso, novo, não existe
const PISO = { iphone: 1900, ps5: 2400, ps4: 700, playstation: 2000, xbox: 1500, notebook: 900, macbook: 3000, galaxy: 700, geladeira: 1100, 'air fryer': 130, fogao: 400, nintendo: 1200, alexa: 150, corolla: 45000, hb20: 28000, onix: 28000, gol: 9000, carro: 6000, moto: 2500 };

function acha(id, re, P) { // primeiro trecho que vale. "vou te mandar o pix" não é pedido de dinheiro
  re.lastIndex = 0; let m; while ((m = re.exec(P.n))) { if (!m[0]) { re.lastIndex++; continue; } const antes = P.n.slice(Math.max(0, m.index - 40), m.index), pula = () => { re.lastIndex = m.index + 1; };
    if ((id === 'pede_dinheiro' || id === 'pede_dados' || id === 'instala' || id === 'pede_codigo') && !/^precis/.test(m[0]) && !/\b(?:se|caso) (?:voce )?nao $/.test(antes) && EU_MESMO.test(antes)) { pula(); continue; }
    if (id === 'pede_dinheiro' && /codigo d[oe] (?:boleto|barras|pix)|numero do boleto/.test(m[0])) { pula(); continue; } if (id === 'numero_novo' && /\b(?:vou|quero|queria|pensando em|preciso|vai|quer|melhor|mes que vem)\s+$/.test(antes)) { pula(); continue; } return [m.index, m.index + m[0].length]; } return null;
}
function trecho(P, [a, b]) { while (a < b && /[\s\W]/.test(P.n[a])) a++; while (b > a && /[\s\W]/.test(P.n[b - 1])) b--; return a < b ? { i: P.I[a], f: P.F[b - 1] } : null; }

export function fatosDe(P) {
  const f = { n: P.n }, onde = {}; for (const id in FATOS) { const r = acha(id, FATOS[id], P); if (r) { f[id] = true; onde[id] = r; } }
  const L = P.links, fora = L.filter(l => !l.oficial && !l.conversa && !l.conhecido && !l.artigo && !l.popular), palavrasEn = new Set(P.n.match(INGLES) || []).size, totalP = (P.n.match(/[a-z]{2,}/g) || []).length;
  f.gringa = palavrasEn >= 3 && palavrasEn / Math.max(1, totalP) > .14; f.cedo = palavrasEn;
  f.link = { tem: !!L.length, estranho: fora.length > 0, falso: L.some(l => l.sinais.some(s => s.peso >= 5)), denunciado: L.some(l => l.denuncia && !l.denuncia.misto), ruim: L.some(l => l.peso >= 3 || (l.peso >= 2 && !l.graca)), esquisito: fora.some(l => l.peso >= 2 && !l.curto && !l.graca), oficial: L.some(l => l.oficial) && !fora.length && !L.some(l => l.conversa), conversa: L.some(l => l.conversa), tema: L.find(l => l.tema)?.tema || '', so_serio: L.some(l => l.oficial || l.conhecido) && !fora.length && !L.some(l => l.conversa) };
  f.valor = P.valores.some(v => v.v); f.pct = Math.max(0, ...P.valores.map(v => v.pct || 0)); f.pix = /\bpix\b/.test(P.n); f.fone = /fonex|zerox/.test(P.n);
  f.familia_quer = /\b(?:familia|pai|mae|pais) (?:dela )?(?:quer|querem|esta|vai)\b/.test(P.n); f.confianca = /\bconfianca\b|\bgolpista\b/.test(P.n); f.consulta = /\bconsulta com\b|\bconsulta (?:medica|odontologica|marcada|desmarcada)\b|\bclinica\b|\bdentista\b/.test(P.n);
  f.estacionamento = /\bvagas? (?:de |na |da )(?:garagem|estacionamento|escola|creche)\b/.test(P.n); f.pesquisa = /\bpesquisa\b|\bperguntas\b|\bquestionario\b/.test(P.n); f.boleto_link = /\bboleto\b/.test(P.n) && /\bvencid|\batras|\bprotesto/.test(P.n);
  f.desconhecido = /\bdesconhecid\w\b|\bnao conheco\b|\bnunca vi\b|\bdo nada\b|\bnumero estranho\b|\boutro numero\b|\bum (?:cara|homem|rapaz|numero|tal)\b|\buma (?:moca|mulher|tal)\b/.test(P.n);
  f.preco_normal = /\b(?:orcamento|fica em|ficou em|fica \d+|custa|sai por|valor d[oa]|o quilo|a diaria|conserto|faxina|frete|servico|mao de obra|parcela|mensalidade)\b/.test(P.n) && !f.pressa && !f.taxa;
  f.voce = /\b(?:voce|voces|seu|sua|seus|suas|cliente|prezad\w|senhor|senhora|cidadao|contribuinte|condutor|motorista|beneficiari\w|aposentad\w|consulte|clique|acesse|regularize)\b/.test(P.n);
  if (f.loteria && /\b(?:voce|sua conta|seu)\b[^.!?]{0,30}\b(?:ganhou|sortead|premiad|contemplad)/.test(P.n)) f.loteria = false;
  f.casa = /\b(?:a mesma de sempre|como sempre|diarista|churrasco|almoco|jantar|racha|rachar|rateio|dividir|da rifa|do bolao|do presente|do condominio|do aluguel|do frete|da faxina|do mercado|dinheiro da|conta da|pix da|boleto da escola|semana que vem|to indo|estou indo|chego|chegando|marmita|padaria|gasolina|conserto|imprevisto|salario caiu|adiantar o pagamento|consulta|exame|reuniao|do barbeiro)\b/.test(P.n) && !f.numero_novo && !f.banco_ruim && !f.taxa && !f.paga_antes && !f.vaga;
  const pagaNoApp = /\bpag\w+ (?:pelo|no|pela|na) (?:app|aplicativo|site oficial|recepcao|agencia)\b/.test(P.n);
  f.so_app = f.no_app && !f.link.estranho && !f.link.conversa && !f.fone && !f.pede_codigo && !f.pede_senha && !f.instala && !f.chama_fora && (!f.pede_dinheiro || pagaNoApp);
  // 100 vira 1.000
  const V = String.raw`(?:valorx|\b\d{2,5}\b)`, G = n => String.raw`[^\w.!?]+(?:\w+[^\w.!?]+){0,${n}}?`, re = new RegExp(String.raw`(${V})${G(4)}(?:vira|virou|virar|viram|virando|recebe\w*|receba|ganh(?:a|e|ar|ou)|saca|sacar|sacou|saque|retorn\w+|volta|voltou)${G(3)}(${V})|(${V})[^\w.!?]*(?:(?:rs|pix|da|dao|vai|vai para|por|para)[^\w.!?]+)?[^\w.!?]*(${V})(?=[^\w]+(?:pix|na|em|no|$))`, 'g'); let m;
  const cota = (k, t) => { if (t !== 'valorx') return +t; const v = P.valores.find(v => v.n != null && k >= v.n && k <= v.n + 8); return v ? v.v : 0; };
  if (/\b(?:invist\w*|invest\w*|pix|deposit\w*|vira|virou|banca|saca\w*|aplic\w+|recarreg\w+|tarefa|retorno|lucro)\b/.test(P.n) && !/\bparcelas?\b|\bprestac/.test(P.n)) while ((m = re.exec(P.n))) { const x = m[1] || m[3], y = m[2] || m[4], ka = m.index, kb = m.index + m[0].length - y.length, A = cota(ka, x), B = cota(kb, y); if (A >= 5 && A <= 2e5 && B >= A * (m[1] ? 1.5 : 3) && B <= A * 100 && !/\b(?:de|entre|ate|a) *$/.test(P.n.slice(0, ka))) { f.multiplica = true; onde.multiplica = [ka, kb + y.length]; break; } re.lastIndex = ka + x.length; }
  for (const v of P.valores) if (v.v && v.n != null) { const antes = P.n.slice(Math.max(0, v.n - 70), v.n), dep = P.n.slice(v.n, v.n + 60); for (const k in PISO) { const r = new RegExp(`\\b${k.replace(' ', '\\s*')}\\w*\\b`), q = r.exec(antes) || r.exec(dep.split(/[.!?]/)[0]); if (q && v.v >= 20 && v.v < PISO[k] && !/\b(?:parcela|x de|entrada|sinal|mes|mensa\w+|capinha|capa|pelicula|carregador|conserto|tela|bateria|aluguel|por mes|seguro|troco|consertar|arrumar|revisao|oleo|pneu|premio|bingo|rifa|cartela|sorteio|lavar|lavagem|gasolina|ipva|multa|taxa|corrida)\b/.test(antes + dep.slice(0, 40)) && !/\b(?:em cima|deixei|dentro|atras|perto) d[ao]?\b|\bpara voce\b/.test(antes + dep) && !/\d+ ?x\b/.test(antes.slice(-12))) { f.preco_bom = true; onde.preco_bom = [v.n, v.n + 7]; } } }
  const elogio = new Set(P.n.match(/\b(?:felize?s?|parabens|abencoad\w+|abencoe|confiav\w+|transparen\w+|oportunidade|sonhos?|profissional|genuin\w+|incomparavel|orgulhos\w|sucesso|obrigad\w|agradec\w+|agradeco|incrivel|maravilhos\w|recomendo|legitim\w+|privilegio|alegria|salvadora?|sorrir|empolgacao|bencao|confianca|testemunh\w+)\b/g) || []).size;
  f.depo = elogio >= 2 && /\binvest\w+|\bplataforma\b|\btrader|\bbitcoin/.test(P.n) && !f.noticia2;
  // quem está contando é você? em texto curto basta "pediram"; em texto longo, tem que ser "me pediram"
  const palavras = (P.n.match(/\w+/g) || []).length; f.palavras = palavras; f.recado = palavras < 75 && !f.noticia2 && !P.links.some(l => l.artigo) && !(f.noticia1 && palavras > 20); f.curto = palavras < 34 && !f.noticia1 && !f.noticia2 && !P.links.some(l => l.artigo); f.eu = !!f.conto_meu || (!!f.conto && palavras < 32 && !f.noticia1 && !f.noticia2);
  f.onde = onde; return f;
}

// texto comprido é lido em pedaços de umas 60 palavras: sinal no começo não se junta com sinal lá do fim
function pedacos(P) {
  const W = [...P.n.matchAll(/\S+/g)].map(m => m.index); if (W.length <= 80) return [P]; const L = [], T = 58, S = 26;
  for (let k = 0; ; k += S) { const a = W[k], fimK = Math.min(W.length, k + T), b = fimK < W.length ? W[fimK] : P.n.length, i = P.I[a], j = P.F[b - 1]; L.push({ bruto: P.bruto, n: P.n.slice(a, b), I: P.I.slice(a, b), F: P.F.slice(a, b), links: P.links.filter(l => l.i >= i && l.i < j), valores: P.valores.filter(v => v.i >= i && v.i < j).map(v => ({ ...v, n: v.n == null ? v.n : v.n - a })) }); if (fimK >= W.length) break; }
  return L;
}
const jornal = n => { const c = r => new Set((n.match(r) || [])).size; return c(FATOS.noticia1) + c(FATOS.noticia2); };

const SO_OI = /^\W*(?:(?:oi+|oie|ola|opa|alo|ei|bom dia|boa tarde|boa noite|tudo bem|tudo bom|tudo certo|como vai|como voce esta|esta (?:ai|podendo falar|ocupad\w)|pode falar|posso falar com voce|preciso falar com voce|voce esta ai|mae|pai|avo|tia|tio|filh\w|amig\w|prim\w|voce|com voce|e ai)\W*)+$/;
const ORDEM = { certo: 3, quase: 2, medio: 1 }, pessoal = f => f.pede_codigo || f.pede_senha || f.numero_novo || f.instala || f.conta_segura || f.entrega_cartao || (f.pede_dinheiro && (f.link.estranho || f.fone || f.pressa)) || f.conto_meu || (f.lucro_isca && f.investe_isca);
export function olhaMensagem(bruto, estranho, quem) { // estranho: o print mostra que quem mandou não está na agenda
  const T = prepara(bruto), texto = T.bruto, sinais = [], usados = new Set(), not = jornal(T.n) + (T.links.some(l => l.artigo) ? 3 : 0) + (/\bleia (?:a |mais|materia)|\bmateria completa\b/.test(T.n) ? 3 : 0); let P = T, f = null, casos = [], regra = null;
  for (const p of pedacos(T)) { // fica o pedaço com o caso mais grave
    const g = fatosDe(p); let C = REGRAS.filter(r => r.se(g)); if (not >= 3 && !(pessoal(g) && not < 7)) C = C.filter(r => r.fam === 'site' && g.link.falso && r.t !== 'Link suspeito com isca'); // notícia e corrente de política não são golpe por citar dinheiro
    const q = C.reduce((a, r) => !a || ORDEM[r.n] > ORDEM[a.n] ? r : a, null); if (!f || (q ? ORDEM[q.n] : 0) > (regra ? ORDEM[regra.n] : 0)) { P = p; f = g; casos = C; regra = q; } if (regra && ORDEM[regra.n] === 3) break;
  }
  const poe = (id, t, p, peso, o) => { const w = o && trecho(P, o); if (sinais.some(s => s.titulo === t)) return; sinais.push({ id, titulo: t, porque: p, peso, ...(w || {}) }); usados.add(id); };
  if (regra && !(f.link.falso && (regra.t === 'O link leva pra um site falso' || regra.t === 'Site já denunciado'))) { const alvo = regra.m.find(id => f.onde[id]); poe(alvo || regra.fam, regra.t, regra.p, 8, alvo && f.onde[alvo]); }
  for (const l of T.links) for (const s of l.sinais) if (!sinais.some(x => x.titulo === s.titulo)) sinais.push({ ...s, id: 'link', link: l.host, i: l.i, f: l.f });
  const EXTRA = new Set(['renda_dia', 'vaga_remota', 'cripto', 'contato_fora', 'convite', 'massa']);
  for (const id in SINAL) if (f[id] && !EXTRA.has(id) && !usados.has(id) && !(id === 'garantia' && !(f.investe || f.jogo || f.vaga)) && !(id === 'pressa' && !regra) && !(id === 'pede_codigo' && (f.nao_passe || f.codigo_seu)) && !(id === 'liga' && f.link.oficial)) poe(id, ...SINAL[id], f.onde[id]);
  if (quem?.tipo === 'email') sinais.push({ id: 'quem', titulo: 'Quem mandou é um e-mail qualquer', porque: `Empresa não manda mensagem pelo endereço ${quem.texto}. É conta descartável, feita só pra disparar golpe.`, peso: 5 });
  if (quem?.tipo === 'fora') sinais.push({ id: 'quem', titulo: quem.pais ? `Número ${quem.pais}` : 'Número de outro país', porque: 'Empresa daqui não chama ninguém por número de fora. Golpista usa porque não dá pra rastrear.', peso: 5 });
  // sem regra que feche o caso, a soma dos sinais decide
  let total = sinais.reduce((a, s) => a + s.peso, 0); if (f.nao_passe) total -= 4; if (f.so_app) total -= 3; if (f.link.oficial) total -= 3; if (f.casa) total -= 2; if (not >= 3) total -= 6; total = Math.max(0, total);
  let n = regra?.n || (total >= 8 ? 'quase' : total >= 3 ? 'medio' : ''); if (estranho && n === 'medio' && regra?.fam !== 'codigo') n = 'quase';
  let nivel = n === 'certo' || n === 'quase' ? 'alto' : n === 'medio' ? 'medio' : 'baixo';
  // OK se conquista: com site que ninguém conhece, contato por fora, cripto ou vaga no meio, no mínimo falta uma resposta
  const semDono = T.links.some(l => !l.marcador && !l.oficial && !l.conhecido && !l.artigo && !l.popular), oferta = f.contato_fora || f.vaga_remota || f.renda_dia || f.clube || f.gringa || f.lucro_isca || f.premio || f.emprestimo || (f.cripto && (f.convite || f.valor || f.massa)) || (f.massa && (f.convite || f.clica || f.liga));
  let piso = ''; if (nivel === 'baixo' && !f.link.so_serio && not < 3) piso = semDono ? 'site' : oferta && !f.casa && !f.vaga_seria && f.palavras < 90 ? 'geral' : estranho ? 'conversa' : '';
  if (piso) { nivel = estranho && (semDono || oferta) ? 'alto' : 'medio'; if (nivel === 'alto') n = 'quase'; }
  if (nivel !== 'baixo') for (const id of EXTRA) if (f[id] && !usados.has(id)) poe(id, ...SINAL[id], f.onde[id]); // reforçam a prova, mas não acusam sozinhos
  sinais.sort((a, b) => b.peso - a.peso);
  const curta = nivel === 'baixo' && !T.links.length && SO_OI.test(T.n), pede = f.pede_codigo || f.pede_senha ? 'codigo' : f.pede_dinheiro ? 'dinheiro' : f.pede_dados ? 'dados' : f.clica || f.link.estranho ? 'clique' : '';
  return { tipo: 'mensagem', texto, nivel: curta ? 'medio' : nivel, certeza: n, total, sinais: curta ? [] : sinais.slice(0, 6), links: T.links.filter(l => !l.marcador), pede, familia: curta ? 'curta' : regra?.fam || piso || (f.link.falso ? 'site' : 'geral'), casos: casos.map(r => r.fam + ':' + r.n), fatos: f, quem };
}

// a base e o faro moram em arquivos à parte (uns 4 MB, uma vez só). Quem vai conferir link espera por eles
export const abreListas = () => Promise.all([abreBase(), abreFaro()]);
export const precisaDeListas = txt => !temBase() && (new RegExp(RE_LINK.source, 'i').test(txt) || /br\.gov\.bcb\.pix/i.test(txt));

/* ============================ entrada única ============================ */
export function oQueE(txt) {
  const s = txt.trim(); if (!s) return null;
  if (/000201\d/.test(s) && /br\.gov\.bcb\.pix/i.test(s)) return 'pix';
  const num = s.replace(/[\s.\-]/g, ''); if (/^\d{44}$|^\d{47}$|^\d{48}$/.test(num)) return 'boleto';
  const m = /(?:\d[\s.\-]*){46,47}\d/.exec(s); if (m && s.replace(m[0], '').replace(/\W/g, '').length < 60) { const k = m[0].replace(/\D/g, ''); if (k.length === 47 || k.length === 48) return 'boleto'; }
  if (/^\S+$/.test(s) && new RegExp(`^(?:${RE_LINK.source})$`, 'i').test(s)) return 'link';
  return 'mensagem';
}
const GRANDE = /\b(correios|receita|federal|detran|caixa|banco|itau|bradesco|santander|nubank|claro|vivo|tim|enel|sabesp|cpfl|cemig|netflix|amazon|mercado\s*livre|magazine|magalu|shopee|serasa|prefeitura|secretaria|governo|uber|ifood)\b/;

export function analisa(txt, hoje = new Date(), { estranho, quem } = {}) {
  const tipo = oQueE(txt); if (!tipo) return null;
  if (tipo === 'boleto') {
    const m = /(?:\d[\s.\-]*){43,47}\d/.exec(txt), b = lerBoleto(m ? m[0] : txt, hoje); if (!b) return { tipo, invalido: true, nivel: 'medio', sinais: [] };
    const sinais = [];
    if (b.erros.length) sinais.push({ peso: 5, titulo: 'O número não fecha a conta', porque: `Os dígitos de conferência não batem (${b.erros.join(', ')}). Ou foi digitado errado, ou alguém mexeu no boleto.` });
    if (b.tipo === 'banco' && !b.banco) sinais.push({ peso: 4, titulo: 'Banco desconhecido', porque: `O código ${b.codigo} não está na lista do Banco Central.` });
    if (b.vence && (hoje - b.vence) / 864e5 > 60) sinais.push({ peso: 1, titulo: 'Venceu faz tempo', porque: 'Peça a segunda via no site ou app oficial da empresa.' });
    const t = sinais.reduce((a, s) => a + s.peso, 0);
    return { tipo, boleto: b, sinais, nivel: t >= 5 ? 'alto' : t >= 3 ? 'medio' : 'confere', familia: 'boleto' };
  }
  if (tipo === 'pix') {
    const p = lerPix(txt), sinais = []; if (!p || p.quebrado) return { tipo, invalido: true, nivel: 'medio', sinais: [{ peso: 4, titulo: 'Código cortado ou alterado', porque: 'O Pix copia e cola não está completo. Peça de novo.' }] };
    if (!p.crcOk) sinais.push({ peso: 5, titulo: 'O código foi mexido', porque: 'O número de conferência do Pix não bate com o resto. Copiou pela metade ou alguém alterou.' });
    if (!p.dinamico && GRANDE.test(limpo(p.nome)) && /CPF|celular|e-mail|aleatória/.test(p.tipoChave)) sinais.push({ peso: 6, titulo: `Empresa grande com chave de ${p.tipoChave === 'chave aleatória' ? 'conta comum' : p.tipoChave}`, porque: `O código diz "${p.nome}", mas a chave é ${/aleat/.test(p.tipoChave) ? 'aleatória, sem CNPJ' : 'um ' + p.tipoChave}. Empresa desse porte recebe com CNPJ.` });
    if (p.dinamico) { const l = olhaLink(p.url); if (l) for (const s of l.sinais.filter(s => s.peso >= 5)) sinais.push(s); }
    if (p.automatico) sinais.push({ peso: 2, titulo: 'Autoriza cobrança que se repete', porque: 'É um Pix Automático: ao confirmar, você deixa cobrar de novo nos próximos meses.' });
    const t = sinais.reduce((a, s) => a + s.peso, 0);
    return { tipo, pix: p, sinais, nivel: t >= 5 ? 'alto' : t >= 2 ? 'medio' : 'confere', familia: 'pix' };
  }
  if (tipo === 'link') {
    const l = olhaLink(txt.trim()); if (!l) return { ...olhaMensagem(txt), tipo };
    const nivel = l.peso >= 5 || l.tema ? 'alto' : l.oficial && !l.peso ? 'confere' : (l.conhecido || l.popular) && !l.peso ? 'baixo' : 'medio';
    return { tipo, texto: txt.trim(), link: l, links: [l], nivel, certeza: l.peso >= 5 || l.tema ? 'certo' : '', familia: l.tema || 'site', sinais: l.sinais.map(s => ({ ...s, i: 0, f: txt.trim().length })).sort((a, b) => b.peso - a.peso) };
  }
  return olhaMensagem(txt, estranho, quem);
}
export { BANCOS };
