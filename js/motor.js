// Procura sinais de golpe em mensagem, link, boleto e Pix. Tudo no aparelho, sem enviar nada.
// As famílias seguem a Cartilha de Tipologia de Fraudes e Golpes do Ministério da Justiça.
import { BANCOS } from './bancos.js';
import { reais, vencimento, barraParaLinha, lerBoleto } from './boleto.js';
export { reais, vencimento, barraParaLinha, lerBoleto };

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

/* ============================ links ============================ */
const OFICIAL = {
  Correios: ['correios.com.br'], 'Receita Federal': ['gov.br'], 'Governo': ['gov.br'], INSS: ['gov.br'], Detran: ['gov.br'], 'Banco Central': ['gov.br'], Caixa: ['caixa.gov.br'], FGTS: ['caixa.gov.br', 'gov.br'], Serasa: ['serasa.com.br', 'serasaexperian.com.br'], SPC: ['spcbrasil.org.br', 'spcbrasil.com.br'],
  Itaú: ['itau.com.br', 'itau'], Bradesco: ['bradesco.com.br', 'banco.bradesco', 'bradescoseguranca.com.br'], Santander: ['santander.com.br'], 'Banco do Brasil': ['bb.com.br'], Nubank: ['nubank.com.br', 'nu.com.br'], 'Banco Inter': ['inter.co', 'bancointer.com.br'], 'C6 Bank': ['c6bank.com.br'], PicPay: ['picpay.com', 'picpay.com.br'], PagBank: ['pagbank.com.br', 'pagseguro.com.br', 'uol.com.br'], 'Mercado Pago': ['mercadopago.com.br', 'mercadopago.com', 'mpago.la', 'mpago.li'], 'Mercado Livre': ['mercadolivre.com.br', 'mercadolivre.com', 'mercadolibre.com'], Sicredi: ['sicredi.com.br'], Sicoob: ['sicoob.com.br'], Neon: ['neon.com.br'], 'Banco Pan': ['bancopan.com.br'],
  Amazon: ['amazon.com.br', 'amazon.com', 'amzn.to', 'a.co'], Magalu: ['magazineluiza.com.br', 'magalu.com', 'magazinevoce.com.br', 'magalu.com.br'], Shopee: ['shopee.com.br', 'shopee.com', 'shp.ee'], Shein: ['shein.com', 'shein.com.br', 'shein.top'], AliExpress: ['aliexpress.com', 'aliexpress.us'], Americanas: ['americanas.com.br'], 'Casas Bahia': ['casasbahia.com.br'], Havan: ['havan.com.br'], OLX: ['olx.com.br'], iFood: ['ifood.com.br'], Uber: ['uber.com'], Netflix: ['netflix.com'], Spotify: ['spotify.com'], Temu: ['temu.com'],
  WhatsApp: ['whatsapp.com', 'wa.me', 'whatsapp.net'], Instagram: ['instagram.com', 'ig.me'], Facebook: ['facebook.com', 'fb.com', 'fb.me', 'm.me'], Google: ['google.com', 'google.com.br', 'youtube.com', 'youtu.be', 'goo.gl', 'g.co'], Apple: ['apple.com', 'icloud.com'], Microsoft: ['microsoft.com', 'live.com', 'outlook.com', 'office.com'],
  Vivo: ['vivo.com.br'], Claro: ['claro.com.br'], TIM: ['tim.com.br'], Enel: ['enel.com.br', 'enel.com'], Sabesp: ['sabesp.com.br'], CPFL: ['cpfl.com.br'], Cemig: ['cemig.com.br'], Copel: ['copel.com'], Equatorial: ['equatorialenergia.com.br'], Light: ['light.com.br'], 'Sem Parar': ['semparar.com.br'], Veloe: ['veloe.com.br'], ConectCar: ['conectcar.com'], Latam: ['latamairlines.com', 'latam.com'], Booking: ['booking.com'], Airbnb: ['airbnb.com.br', 'airbnb.com'], Jadlog: ['jadlog.com.br'], Loggi: ['loggi.com'],
};
const APELIDO = { Correios: ['correios', 'correio', 'sedex', 'rastreamento', 'rastreio', 'alfandega'], 'Receita Federal': ['receitafederal', 'receita', 'regularizacpf', 'cpfregular'], Governo: ['govbr', 'gov-br', 'acessogov'], INSS: ['inss', 'meuinss', 'dataprev'], Detran: ['detran', 'ipva', 'cnhdigital', 'senatran'], 'Banco Central': ['bancocentral', 'valoresareceber', 'bacen'], Caixa: ['caixaeconomica', 'caixatem', 'bancocaixa'], FGTS: ['fgts', 'saquefgts'], Serasa: ['serasa', 'limpanome'], SPC: ['spcbrasil'], Itaú: ['itau', 'bancoitau', 'iti'], 'Banco do Brasil': ['bancodobrasil', 'bbseguro', 'bancobrasil'], 'Banco Inter': ['bancointer'], 'C6 Bank': ['c6bank', 'bancoc6'], 'Mercado Pago': ['mercadopago'], 'Mercado Livre': ['mercadolivre', 'mercadolibre', 'meli'], 'Casas Bahia': ['casasbahia'], 'Sem Parar': ['semparar', 'pedagio', 'freeflow'], Magalu: ['magalu', 'magazineluiza'], 'Banco Pan': ['bancopan'], ConectCar: ['conectcar'], Light: ['lightsa'], Neon: ['banconeon'], TIM: ['timbrasil'], Claro: ['clarobr', 'clarotv'], Vivo: ['vivofibra', 'vivobr'], Enel: ['enelsp', 'enelbr', 'enel'], Apple: ['appleid', 'icloud'], Google: ['google'], Latam: ['latampass', 'latam'], Uber: ['uber'], OLX: ['olx'] };
const CURTO = new Set('bit.ly tinyurl.com t.co cutt.ly is.gd rb.gy shorturl.at encurtador.com.br abre.ai x.gd t.ly goo.su tiny.cc ow.ly shre.ink l1nk.dev l1nq.com encurta.net curt.link acesse.one acesse.dev bityli.com bityli.cc encr.pw linkja.net urlz.fr s.id v.gd qrco.de me-qr.com lnkd.in buff.ly surl.li shorturl.ac 1l.ink n9.cl u.to dub.sh short.gy'.split(' '));
const TLD_RUIM = new Set('top xyz site online shop store click link live icu vip club buzz cyou sbs cfd rest fun space website info pro life world today digital cc ru cn tk ml ga cf gq pw quest monster lat bond help support center services finance cloud host press skin hair beauty bio pics lol mom autos boats homes'.split(' '));
const NIVEL_BR = new Set('com net org gov edu jus leg mil mp def tv art blog app dev ind inf eco emp log wiki vlog flog nom adm adv arq eng med odo psi vet far coop esp tur rec rep ong tec srv g12 am fm imb agr bio cnt ecn etc fnd fot fst ggf jor lel mat mus not ntr ppg pro psc qsl slg taxi teo tmp trd zlg b social seg des det enf radio cim coz bmd geo xyz api ia'.split(' '));
export function dominio(host) { const p = host.replace(/\.$/, '').split('.'); if (p.length < 2) return host; if (p.at(-1) === 'br' && p.length > 2 && NIVEL_BR.has(p.at(-2))) return p.slice(-3).join('.'); if (/^(co|com|net|org)$/.test(p.at(-2)) && p.at(-1).length === 2 && p.length > 2) return p.slice(-3).join('.'); return p.slice(-2).join('.'); }
const disfarce = s => s.replace(/0/g, 'o').replace(/1/g, 'l').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't').replace(/8/g, 'b').replace(/rn/g, 'm').replace(/vv/g, 'w');
function distancia(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; let l = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(n[j - 1] + 1, l[j] + 1, l[j - 1] + (a[i - 1] !== b[j - 1])); l = n; } return l[b.length]; }
export const RE_LINK = /\b(?:https?:\/\/|www\.)[^\s<>"']+|\b(?!\d+[.,]\d)(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:com|net|org|gov|info|top|xyz|site|online|shop|store|click|link|live|icu|vip|club|app|dev|me|ly|la|li|gd|gy|at|ai|co|cc|ru|cn|tk|br|to|ee|bio|pro|digital|sbs|cfd|cyou|buzz|help|center|cloud|fun|life|space|website|bond|lat|su|id|us|eu|pt|bradesco|itau|globo|uol)(?:\.br)?\b(?:\/[^\s<>"']*)?/gi;

export function olhaLink(bruto) {
  const txt = bruto.replace(/[)\].,;:!?…]+$/, ''); let u; try { u = new URL(/^https?:/i.test(txt) ? txt : 'https://' + txt); } catch { return null; }
  const host = u.hostname.toLowerCase(), dom = dominio(host), sinais = [], p = (peso, titulo, porque) => sinais.push({ peso, titulo, porque });
  const donos = Object.entries(OFICIAL).filter(([, d]) => d.some(x => dom === x || host === x || host.endsWith('.' + x))).map(([n]) => n);
  const oficial = donos.length ? donos[0] : null;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) p(5, 'O endereço é só número', 'Site de verdade usa nome. Endereço com número esconde quem está por trás.');
  if (/@/.test(u.username + (u.href.includes('@') && u.username ? '@' : ''))) p(5, 'O link usa um @ para enganar', `O que vem antes do @ é enfeite. O site real é ${host}.`);
  if (host.includes('xn--')) p(5, 'Letras trocadas por parecidas', 'O endereço usa letras de outro alfabeto para imitar um site conhecido.');
  if (/\.(apk|exe|msi|scr|bat|dmg)(\?|$)/i.test(u.pathname)) p(5, 'O link baixa um programa', 'Banco e loja não mandam aplicativo por mensagem. App só pela loja oficial do celular.');
  if (!oficial) {
    const nu = disfarce(host.replace(/\.(com|net|org|gov)?\.?br$|\.[a-z]+$/, '')).replace(/[^a-z]/g, ''), rot = disfarce(dom.split('.')[0]).replace(/[^a-z]/g, '');
    let achou = null;
    for (const [marca] of Object.entries(OFICIAL)) {
      const ap = APELIDO[marca] || [limpo(marca).replace(/[^a-z0-9]/g, '')];
      if (ap.some(a => { const x = disfarce(a).replace(/[^a-z]/g, ''); return x.length >= 4 ? nu.includes(x) : new RegExp(`(^|[^a-z])${a}([^a-z]|$)`).test(host); })) { achou = marca; break; }
    }
    if (!achou && rot.length >= 5) for (const [marca, ds] of Object.entries(OFICIAL)) if (ds.some(d => { const r = d.split('.')[0]; return r.length >= 5 && distancia(rot, disfarce(r)) <= (r.length > 7 ? 2 : 1); })) { achou = marca; break; }
    if (achou) { const of = OFICIAL[achou][0]; p(6, `Finge ser ${achou}`, `O endereço usa o nome ${achou === 'Governo' ? 'do governo' : achou}, mas o site é ${dom}. O oficial termina em ${of}.`); }
    if (CURTO.has(dom) || CURTO.has(host)) p(2, 'Link encurtado', 'Não dá para saber aonde ele leva antes de abrir. Golpista usa isso para esconder o site falso.');
    else if (TLD_RUIM.has(dom.split('.').at(-1))) p(2, `Final de endereço incomum: .${dom.split('.').at(-1)}`, 'Esse tipo de endereço custa centavos e é trocado todo dia por quem aplica golpe.');
    if ((dom.match(/-/g) || []).length >= 2) p(1, 'Nome cheio de tracinhos', 'Costuma ser endereço improvisado para parecer oficial.');
  }
  if (u.protocol === 'http:' && !oficial) p(1, 'Site sem cadeado', 'O endereço começa com http, sem proteção dos dados que você digitar.');
  return { texto: txt, host, dominio: dom, oficial, curto: CURTO.has(dom), sinais };
}

/* ============================ mensagem ============================ */
// Cada sinal: o que procurar, quanto pesa, como explicar e de qual golpe costuma ser.
const S = [
  { id: 'numero', peso: 5, fam: 'perfil', t: 'Diz que trocou de número', p: 'É a porta de entrada do golpe do falso parente. Quem troca de chip continua atendendo ligação.', re: /\b(?:mudei|troquei)\s+(?:de\s+|o\s+|meu\s+)*(?:numero|celular|chip|telefone|zap|whats\w*)|\b(?:esse|este)\s+(?:aqui\s+)?(?:e|eh)\s+(?:o\s+)?meu\s+(?:novo\s+)?(?:numero|contato|whats\w*|zap)|\b(?:salva|anota|adiciona)\s+(?:ai\s+)?(?:o\s+|esse\s+|este\s+)?(?:meu\s+)?(?:numero|contato)(?:\s+novo)?|\bnumero\s+novo\b|\bmeu\s+(?:celular|telefone)\s+(?:quebrou|caiu|estragou|molhou|deu\s+problema|foi\s+pro\s+conserto)/ },
  { id: 'parente', peso: 2, fam: 'perfil', t: 'Chama de mãe, pai ou parente sem dizer o nome', p: 'O golpista não sabe o nome de vocês. Pergunte algo que só a pessoa saberia.', re: /^\W*(?:oi+|ola|bom dia|boa tarde|boa noite)?[\s,!]*(?:mae|mamae|pai|papai|vo|vovo|vozinha|tia|tio|madrinha|padrinho|filho|filha)\b/ },
  { id: 'pedepix', peso: 3, t: 'Pede dinheiro', p: 'Antes de mandar qualquer valor, ligue para o número antigo da pessoa ou da empresa.', re: /\b(?:faz|faca|fazer|manda|mandar|envia|enviar|passa|passar|transfere|transferir|transfira|deposita|depositar|paga|pagar|pague|efetue|realize)\b[^.!?\n]{0,40}\b(?:pix|transferencia|deposito|dinheiro|valor)\b|\bme\s+(?:empresta|ajuda\s+com)\b|\b(?:preciso|precisando)\s+(?:de\s+|fazer\s+)?(?:um\s+)?(?:pix|dinheiro|pagamento|pagar)\b|\bte\s+(?:devolvo|pago)\s+(?:de\s+volta\s+)?(?:amanha|hoje|depois|segunda|a\s+noite|ainda)/, antes: /\b(?:vou|vai|vamos|ja|irei|acabei\s+de|consegui|to|estou|tenho\s+que|preciso|posso|quer\s+que\s+eu|esqueci\s+de|lembrei\s+de|acabou\s+de)\s+(?:te\s+|me\s+)?$/ },
  { id: 'taxa', peso: 5, fam: 'taxa', t: 'Cobra taxa para liberar encomenda', p: 'Taxa de importação se paga dentro do site ou app oficial dos Correios ou da loja, nunca por link recebido.', re: /\b(?:taxa|tarifa|imposto|tributo|icms|frete)\b[^!?\n]{0,70}\b(?:liberar|liberacao|desbloquear|retirar|entrega|reenvio|alfandega\w*|aduan\w*|encomenda|objeto|pacote|processar)\b|\b(?:encomenda|objeto|pacote|pedido|mercadoria|entrega)\b[^!?\n]{0,80}\b(?:retid[oa]|taxad[oa]|tributad[oa]|apreendid[oa]|aguardando\s+pagamento|parad[oa]|suspens[oa]|devolvid[oa]\s+ao\s+remetente|nao\s+(?:pode|foi|pôde)\s+(?:ser\s+)?(?:entregue|liberad[oa]))\b/ },
  { id: 'central', peso: 4, fam: 'central', t: 'Avisa de uma compra e manda ligar', p: 'É a isca da falsa central. Não ligue para o número da mensagem: use o que está atrás do cartão.', re: /\b(?:compra|transacao|pix|transferencia|emprestimo|saque)\b[^!?\n]{0,70}\b(?:aprovad[oa]|realizad[oa]|autorizad[oa]|efetuad[oa]|confirmad[oa]|em\s+analise|suspeit[oa]|pendente|solicitad[oa])\b[\s\S]{0,140}\b(?:nao\s+(?:reconhec\w+|foi\s+voce|autoriz\w+)|se\s+nao|caso\s+nao|para\s+cancelar|p\/\s*cancelar|cancele|contest\w+|ligue|central)\b/ },
  { id: 'telefone', peso: 1, t: 'Traz um telefone para você ligar', p: 'Número em mensagem pode cair direto no golpista, mesmo sendo 0800 ou 4004.', re: /\b0800[\s.-]?\d{3}[\s.-]?\d{3,4}\b|\b(?:4003|4004|3003|4020|4000)[\s.-]?\d{4}\b/ },
  { id: 'codigo', peso: 5, fam: 'conta', t: 'Pede código, senha ou token', p: 'Ninguém de verdade pede isso. Com o código, tomam seu WhatsApp ou sua conta na hora.', re: /\b(?:me\s+(?:manda|passa|envia|informa|informe|fala|diz|confirma)|informe|envie|digite|repasse|passe|qual|confirme|preciso)\b[^.!?\n]{0,45}\b(?:codigo\s+(?:de\s+)?(?:verificacao|seguranca|confirmacao|acesso|sms|\d+|seis|quatro)|token|itoken|cvv|senha(?!\s+d[oa]\s+(?:wi|internet|rede|port|alarme|predio|condominio|netflix|pc|computador|cadeado|cofre|notebook|streaming))(?!\s+(?:wi|do\s+wi)))\b|\bcodigo\s+(?:que|de\s+\w+\s+(?:digitos|numeros))[^.!?\n]{0,40}\b(?:cheg\w+|receb\w+|enviamos|mandei|sms)\b/, nao: /\bnao\s+(?:compartilhe|informe|passe|repasse|divulgue|envie)\b|\bnunca\s+(?:compartilhe|informe|passe)\b/ },
  { id: 'remoto', peso: 6, fam: 'mao', t: 'Manda instalar aplicativo', p: 'Com um app de acesso remoto, o golpista mexe no seu celular como se fosse você. É o golpe da mão fantasma.', re: /\b(?:anydesk|any\s*desk|teamviewer|team\s*viewer|rustdesk|airdroid|quick\s*support|alpemix|supremo)\b|\b(?:instal\w+|baix(?:e|ar|a))\b[^.!?\n]{0,50}\b(?:aplicativo|app|modulo|programa|atualizacao)\b[^.!?\n]{0,50}\b(?:seguranca|protecao|suporte|banco|cancelar|tecnico)\b|\.apk\b/ },
  { id: 'segura', peso: 6, fam: 'segura', t: 'Manda passar o dinheiro para uma "conta segura"', p: 'Isso não existe. Banco e polícia nunca pedem para você transferir o seu saldo.', re: /\bconta\s+(?:segura|de\s+seguranca|protegida|cofre)\b|\btransf\w+\b[^.!?\n]{0,60}\b(?:proteger|protecao|seguranca)\b|\b(?:funcionarios?|gerente|agencia)\b[^.!?\n]{0,40}\binvestiga\w+/ },
  { id: 'motoboy', peso: 6, fam: 'motoboy', t: 'Diz que alguém vai buscar o cartão', p: 'Banco nenhum recolhe cartão em casa, nem cortado ao meio. O chip inteiro ainda funciona.', re: /\b(?:motoboy|portador|entregador|funcionario|agente)\b[^.!?\n]{0,70}\b(?:retirar|buscar|recolher|coletar|pegar)\b[^.!?\n]{0,40}\bcart(?:ao|oes)\b|\bcortar?\s+o\s+cartao\b/ },
  { id: 'ameaca', peso: 3, t: 'Ameaça com bloqueio, multa ou processo', p: 'O medo é para você agir sem pensar. Aviso sério chega pelo canal oficial e dá prazo.', re: /\b(?:sera|foi|esta|sendo|seu|sua|conta|cpf|cnh|chip|linha|cartao|acesso|cadastro|perfil|nome)\b[^.!?\n]{0,40}\b(?:bloquead[oa]|suspens[oa]|cancelad[oa]|cassad[oa]|negativad[oa]|encerrad[oa]|desativad[oa]|irregular\w*|restrit[oa])\b|\b(?:evite|para\s+evitar|sob\s+pena)\b[^.!?\n]{0,50}\b(?:bloqueio|suspensao|cancelamento|multa|corte|negativacao|prisao|processo)\b|\b(?:mandado|intimacao|ordem\s+judicial|divida\s+ativa|processo\s+criminal)\b/ },
  { id: 'urgencia', peso: 2, t: 'Tem pressa demais', p: 'Prazo curto é truque para não dar tempo de conferir.', re: /\burgente\w*|\burgencia\b|\bimediat[oa]\w*|\bagora\s+mesmo\b|\b(?:ultimo|ultima)\s+(?:chance|aviso|dia|notificacao|oportunidade)\b|\b(?:em\s+ate|nas?\s+proximas?|dentro\s+de|tem|apenas)\s*\d+\s*(?:h\b|horas?|minutos?|min\b)|\bate\s+(?:hoje|as\s+\d+\s*h)\b|\bexpira\w*|\bvence\s+hoje\b|\bso\s+hoje\b|\bhoje\s+e\s+o\s+ultimo\b|\btempo\s+limitado\b|\bcorre\b|\brapido\b/ },
  { id: 'premio', peso: 4, fam: 'premio', t: 'Promete prêmio ou dinheiro fácil', p: 'Ninguém ganha sorteio de que não participou. A "taxa" para receber é o golpe.', re: /\bvoce\s+(?:foi|e)\s+(?:o\s+|a\s+)?(?:sorte\w+|contemplad\w+|selecionad\w+|ganhador\w*|premiad\w+|escolhid\w+)|\b(?:ganhou|ganhe|resgate)\b[^.!?\n]{0,50}\b(?:premio|pix|r\$|reais|brinde|vale|cupom|iphone|carro|moto|pontos)\b|\bpix\s+premiado\b|\b(?:pontos|milhas)\b[^.!?\n]{0,50}\b(?:expira\w*|vence\w*|expirando|resgat\w+)/ },
  { id: 'emprego', peso: 5, fam: 'emprego', t: 'Vaga boa demais', p: 'Primeiro pagam um valor pequeno para ganhar confiança, depois pedem depósito para "liberar" o resto.', re: /\b(?:trabalh\w+|renda|vaga|emprego|ganh\w+|remuneracao|salario)\b[^!?\n]{0,110}(?:\br?\$?\s*\d[\d.,]*\s*(?:reais\s+)?(?:a\s+\S+\s+)?(?:por|ao|\/)\s*(?:dia|hora|semana)|\b(?:sem\s+experiencia|de\s+casa|em\s+casa|pelo\s+celular|meio\s+periodo)\b)|\b(?:curtir|curtindo|avaliar|avaliando|seguir)\b[^.!?\n]{0,40}\b(?:videos?|produtos|hoteis|perfis|paginas|youtube|instagram|tiktok|lojas)\b/ },
  { id: 'investe', peso: 5, fam: 'investimento', t: 'Promete lucro garantido', p: 'Investimento sério não garante ganho nem dobra dinheiro. Confira a empresa no site da CVM.', re: /\b(?:lucro|retorno|rendimento|ganho|rende|renda)s?\b[^.!?\n]{0,60}(?:\bgarantid\w+|\d+\s*%\s*(?:ao|por|a)\s*(?:dia|semana|mes))|\b(?:dobr|triplic|multiplic)\w*\b[^.!?\n]{0,40}\b(?:dinheiro|valor|investimento|capital|pix|saldo)\b|\brobo\s+(?:de\s+|do\s+)?(?:investimento|trader|pix|milionario)|\binvist\w+\b[^.!?\n]{0,40}\breceba\b/ },
  { id: 'emprestimo', peso: 4, fam: 'emprestimo', t: 'Empréstimo fácil ou com pagamento antes', p: 'Nenhum banco cobra taxa ou depósito para liberar empréstimo. Se pedir antes, é golpe.', re: /\b(?:emprestimo|credito|financiamento)\b[^!?\n]{0,90}\b(?:liberad\w+|aprovad\w+|pre-?aprovad\w+|sem\s+consulta|negativad\w+|mesmo\s+com|na\s+hora)\b|\b(?:deposito|taxa|parcela|seguro|tarifa)\b[^.!?\n]{0,40}\b(?:antecipad\w+|adiantad\w+|para\s+liberar|antes\s+d)/ },
  { id: 'beneficio', peso: 4, fam: 'beneficio', t: 'Benefício do governo por mensagem', p: 'INSS, FGTS, Caixa e Banco Central não mandam link para liberar dinheiro. Consulte só no app ou site oficial.', re: /\b(?:fgts|pis|pasep|inss|bolsa\s+familia|auxilio|abono|valores?\s+a\s+receber|valor\s+esquecido|dinheiro\s+esquecido|restituicao|prova\s+de\s+vida|aposentadoria|revisao\s+da\s+vida)\b[^!?\n]{0,110}\b(?:liberad\w+|disponive\w+|clique|acesse|consulte|regulariz\w+|atualiz\w+|cadastr\w+|bloquead\w+|sacar|saque|receber|resgat\w+)\b/ },
  { id: 'cpf', peso: 4, fam: 'taxa', t: 'Diz que seu CPF ou CNH está irregular', p: 'A Receita e o Detran não mandam link nem cobram por mensagem. Consulte em gov.br.', re: /\b(?:cpf|cnh|cnpj|titulo\s+de\s+eleitor|declaracao|imposto\s+de\s+renda|receita\s+federal)\b[^.!?\n]{0,80}\b(?:irregular\w*|suspens\w+|cancelad\w+|bloquead\w+|pendent\w+|pendencia\w*|regulariz\w+|cassad\w+|inapt\w+|malha\s+fina|multa)\b/ },
  { id: 'advogado', peso: 5, fam: 'advogado', t: 'Processo ganho que pede pagamento', p: 'Advogado não cobra custas por Pix para liberar indenização. Ligue para o escritório no número que você já tinha.', re: /\b(?:advogad\w+|dra?\.|doutora?|escritorio|precatorio|alvara|causa|acao|processo|sentenca|indenizacao)\b[^!?\n]{0,140}\b(?:liberad\w+|liberacao|ganh\w+|favoravel|receber)\b[\s\S]{0,160}\b(?:custas|taxa|pix|deposito|imposto|guia|dados\s+bancarios|codigo)\b/ },
  { id: 'engano', peso: 5, fam: 'devolucao', t: 'Pede devolução de um Pix "por engano"', p: 'Não faça um Pix novo. Use o botão Devolver dentro do próprio Pix recebido, no app do banco.', re: /\b(?:pix|transferencia|deposito|dinheiro)\b[^!?\n]{0,70}\b(?:por\s+engano|errad\w+|sem\s+querer|enganad\w+)\b|\b(?:engano|sem\s+querer|errado)\b[^!?\n]{0,70}\b(?:pix|transferi|depositei|devolv\w+)\b|\bpode\s+(?:me\s+)?devolver\b/ },
  { id: 'segredo', peso: 3, t: 'Pede segredo ou para não desligar', p: 'Isolar você é parte do golpe. Conte para alguém antes de fazer qualquer coisa.', re: /\bnao\s+(?:conta|conte|fala|fale|avisa|avise|comenta|comente)\s+(?:nada\s+)?(?:pra|para|com|a)\s+ninguem\b|\bnao\s+desligu?e?\b|\bfica\s+entre\s+nos\b|\bsigilo\b|\bcontinue\s+na\s+linha\b|\bnao\s+(?:posso|consigo|da\s+pra)\s+(?:atender|falar|ligar|fazer\s+(?:chamada|video))/ },
  { id: 'chantagem', peso: 6, fam: 'chantagem', t: 'Ameaça expor você', p: 'Pagar não faz parar. Guarde os prints, bloqueie e registre boletim de ocorrência.', re: /\b(?:video|fotos?|imagens|prints?|conversas?)\b[^!?\n]{0,90}\b(?:divulg\w+|espalh\w+|vaz\w+|envi\w+\s+(?:para|pra)\s+(?:sua\s+familia|seus\s+contatos|todos)|sua\s+familia|seus\s+contatos)\b/ },
  { id: 'sequestro', peso: 7, fam: 'sequestro', t: 'Diz que está com um parente seu', p: 'Quase sempre é mentira. Desligue e ligue para a pessoa. Se não conseguir falar, ligue 190.', re: /\b(?:seu|sua|teu|tua)\s+(?:filh[oa]|mae|pai|marido|esposa|irm[ao]|net[oa]|parente)\b[^!?\n]{0,60}\b(?:sequestr\w+|refem|com\s+a\s+gente|conosco|resgate|vai\s+morrer)\b|\bresgate\b[^!?\n]{0,40}\b(?:pix|dinheiro|filh[oa])\b/ },
  { id: 'preco', peso: 3, fam: 'venda', t: 'Preço bom demais', p: 'Desconto absurdo é a isca da falsa venda. Pesquise a loja no Reclame Aqui e pague com cartão, nunca Pix.', re: /\b(?:[7-9]\d)\s*%\s*(?:de\s+)?(?:desconto|off)\b|\b(?:iphone|ps5|playstation|notebook|air\s*fryer|geladeira|smart\s*tv|galaxy)\b[^!?\n]{0,60}\br\$\s*\d{2,3}(?:,\d{2})?(?![\d.])/ },
  { id: 'suporte', peso: 5, fam: 'conta', t: 'Finge ser suporte do WhatsApp ou rede social', p: 'Essas empresas não chamam ninguém pelo chat. Não informe o código de 6 números.', re: /\b(?:suporte|equipe|central|atendimento)\s+(?:do\s+|de\s+|tecnico\s+(?:do\s+)?)?(?:whatsapp|instagram|facebook|meta|telegram)\b/ },
  { id: 'clique', peso: 1, link: true, t: 'Manda clicar', p: 'Em vez de clicar, abra o app ou digite o endereço oficial.', re: /\b(?:clique|clica|acesse|acessa|toque|confira|regularize|atualize|cadastre-?se|rastreie|consulte|pague|abra)\b/ },
];
const ACALMA = /\bnao\s+(?:compartilhe|informe|passe|repasse|divulgue)\b|\bnunca\s+(?:pedimos|solicitamos|ligamos|compartilhe)\b|\bnao\s+pedimos\s+(?:senha|dados)\b/;

const FAMILIA = {
  perfil: ['Falso parente ou conhecido', ['Ligue para o número antigo da pessoa. Se ela atender, acabou a dúvida.', 'Não atendeu? Pergunte algo que só ela sabe, ou peça uma chamada de vídeo.', 'Não mande dinheiro até falar de verdade com ela. Depois bloqueie e denuncie o número.']],
  taxa: ['Falsa taxa', ['Não clique e não pague.', 'Confira a encomenda ou o documento digitando você mesmo o endereço oficial: correios.com.br ou gov.br.', 'Denuncie a mensagem no próprio aplicativo e apague.']],
  central: ['Falsa central do banco', ['Não ligue para o número da mensagem nem responda.', 'Abra o app do banco e veja se a compra existe mesmo.', 'Se quiser falar com alguém, ligue para o número que está atrás do cartão, de outro telefone.']],
  conta: ['Roubo de conta', ['Não passe código, senha nem token para ninguém.', 'No WhatsApp, ligue a confirmação em duas etapas: Configurações, Conta, Confirmação em duas etapas.', 'Se já passou, entre de novo no app agora para derrubar o golpista e avise seus contatos.']],
  mao: ['Mão fantasma', ['Não instale nada. Se instalou, ponha o celular em modo avião agora.', 'De outro telefone, ligue para o banco no número do cartão e peça o bloqueio.', 'Apague o aplicativo e troque as senhas a partir de outro aparelho.']],
  segura: ['Falsa conta segura', ['Desligue. Banco e polícia não pedem para mover o seu dinheiro.', 'Espere 5 minutos e ligue para o banco de outro telefone, no número do cartão.', 'Não transfira nada, nem para uma conta no seu nome.']],
  motoboy: ['Golpe do motoboy', ['Não entregue o cartão, nem cortado.', 'Ligue para o banco no número do cartão e peça o bloqueio.', 'Se alguém aparecer, não abra a porta e ligue 190.']],
  premio: ['Falso prêmio', ['Não pague taxa e não preencha seus dados.', 'Procure a promoção no site oficial da empresa, digitando o endereço.', 'Bloqueie e denuncie o contato.']],
  emprego: ['Falso emprego', ['Não deposite nada para receber. Emprego paga você, não o contrário.', 'Procure a vaga no site da empresa e confirme com o RH por telefone.', 'Não mande foto de documento nem selfie.']],
  investimento: ['Falso investimento', ['Não transfira, mesmo que mostrem prints de lucro.', 'Consulte a empresa no site da CVM (gov.br/cvm).', 'Saia do grupo e bloqueie quem convidou.']],
  emprestimo: ['Falso empréstimo', ['Não pague nada antes de receber.', 'Confira se a empresa existe na lista do Banco Central (bcb.gov.br).', 'Faça simulação só no app do seu banco.']],
  beneficio: ['Falso benefício', ['Não clique. Consulte no app Meu INSS, Caixa ou em gov.br.', 'Dinheiro esquecido só em valoresareceber.bcb.gov.br, e ninguém entra em contato por ele.', 'Não informe a senha do gov.br.']],
  advogado: ['Falso advogado', ['Ligue para o seu advogado no número que você já tinha.', 'Não pague custas por Pix nem informe código do banco.', 'Avise o escritório: outros clientes devem estar recebendo.']],
  devolucao: ['Golpe da devolução do Pix', ['Veja no extrato se o Pix entrou mesmo. Comprovante por foto não vale.', 'Entrou? Devolva só pelo botão Devolver, dentro daquele Pix. Nunca faça um Pix novo.', 'Na dúvida, fale com o seu banco antes.']],
  chantagem: ['Chantagem', ['Não pague e não responda. Quem paga uma vez é cobrado de novo.', 'Tire print de tudo, com o número aparecendo.', 'Bloqueie e registre boletim de ocorrência na delegacia online do seu estado.']],
  sequestro: ['Falso sequestro', ['Desligue e ligue para o seu parente agora.', 'Não atendeu? Ligue para quem está com ele, escola ou trabalho.', 'Se não localizar a pessoa, ligue 190. Não transfira nada.']],
  venda: ['Falsa venda', ['Procure o site e o CNPJ da loja no Reclame Aqui.', 'Se for comprar, use cartão virtual. Pix e boleto não têm estorno fácil.', 'Compare com o preço em lojas conhecidas.']],
  site: ['Site falso', ['Não abra e não digite nada nele.', 'Digite você mesmo o endereço oficial no navegador.', 'Se já colocou senha ou cartão, troque a senha e bloqueie o cartão agora.']],
  geral: ['Mensagem suspeita', ['Não clique, não pague e não responda por enquanto.', 'Confirme por outro caminho: app oficial ou um telefone que você já tinha.', 'Mostre para alguém de confiança antes de decidir.']],
};
export const nomeFamilia = f => (FAMILIA[f] || FAMILIA.geral)[0];
export const passosDe = f => (FAMILIA[f] || FAMILIA.geral)[1];

export function olhaMensagem(bruto) {
  const texto = bruto.normalize('NFC'), n = limpo(texto), sinais = [], links = [];
  for (const m of texto.matchAll(RE_LINK)) { if (/@/.test(texto[m.index - 1] || '')) continue; const l = olhaLink(m[0]); if (l) { l.i = m.index; l.f = m.index + l.texto.length; links.push(l); } }
  const noLink = (i) => links.some(l => i >= l.i && i < l.f);
  for (const s of S) {
    if (s.link && !links.length) continue;
    const re = new RegExp(s.re.source, 'g'); let m, achou = null;
    while ((m = re.exec(n))) { if (!m[0]) { re.lastIndex++; continue; } if (!noLink(m.index) && !(s.antes && s.antes.test(n.slice(0, m.index)))) { achou = m; break; } }
    if (!achou) continue;
    if (s.nao && s.nao.test(n)) continue;
    let i = achou.index, f = i + achou[0].length; while (/[\s\W]/.test(texto[i]) && i < f) i++;
    sinais.push({ id: s.id, peso: s.peso, titulo: s.t, porque: s.p, fam: s.fam, i, f });
  }
  const tem = id => sinais.some(s => s.id === id);
  let total = sinais.reduce((a, s) => a + s.peso, 0);
  // combinações que mudam o peso
  if (tem('parente') && !tem('pedepix') && !tem('numero')) total -= 2;
  if (tem('pedepix') && (tem('numero') || tem('segredo') || tem('ameaca'))) total += 2;
  if (tem('urgencia') && sinais.length === 1) total -= 1;
  if (tem('central') && tem('telefone')) total += 2;
  let pior = 0, falso = null;
  for (const l of links) { const p = l.sinais.reduce((a, s) => a + s.peso, 0); if (p > pior) pior = p; if (l.sinais.some(s => s.peso >= 5)) falso ??= l; for (const s of l.sinais) sinais.push({ ...s, id: 'link', fam: 'site', i: l.i, f: l.f, link: l.host }); }
  total += pior;
  const calma = ACALMA.test(n), soOficial = links.length && links.every(l => l.oficial);
  if (calma && !falso) total -= 3;
  if (soOficial) total -= 3;
  if (soOficial && !sinais.some(s => ['numero', 'codigo', 'remoto', 'segura', 'motoboy', 'engano', 'sequestro', 'chantagem'].includes(s.id))) total = Math.min(total, 4);
  total = Math.max(0, total);
  const claro = total >= 5 && sinais.some(s => s.peso >= 5 && s.id !== 'numero' && s.id !== 'link');
  const nivel = total >= 6 || claro ? 'alto' : total >= 3 ? 'medio' : 'baixo';
  const peso = {}; for (const s of sinais) if (s.fam) peso[s.fam] = (peso[s.fam] || 0) + s.peso;
  let familia = Object.entries(peso).sort((a, b) => b[1] - a[1])[0]?.[0] || 'geral';
  if (familia === 'site' && Object.keys(peso).length > 1) { const o = Object.entries(peso).filter(([k]) => k !== 'site').sort((a, b) => b[1] - a[1])[0]; if (o[1] >= 4) familia = o[0]; }
  sinais.sort((a, b) => b.peso - a.peso);
  return { tipo: 'mensagem', texto, nivel, total, sinais: nivel === 'baixo' ? sinais.filter(s => s.peso > 1) : sinais, links, familia };
}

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

export function analisa(txt, hoje = new Date()) {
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
  const r = olhaMensagem(txt); r.tipo = tipo;
  if (tipo === 'link') {
    r.link = r.links[0] || olhaLink(txt); const p = (r.link?.sinais || []).reduce((a, s) => a + s.peso, 0);
    r.nivel = r.link?.oficial && !p ? 'confere' : p >= 5 ? 'alto' : p >= 2 ? 'medio' : 'baixo'; r.familia = 'site';
    r.sinais = (r.link?.sinais || []).map(s => ({ ...s, i: 0, f: r.texto.length }));
  }
  return r;
}
export { BANCOS };
