// Lê o print dentro do aparelho: primeiro QR code e código de barras, depois o texto.
const aqui = f => new URL('../vendor/' + f, import.meta.url).href;

async function prepara(arq, lado) {
  const b = await createImageBitmap(arq), k = Math.min(lado / Math.max(b.width, b.height), 2.2), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
  const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, c.width, c.height); b.close?.(); return c;
}

let zx = null;
async function codigos(arq) {
  zx ??= import('../vendor/zxing/leitor.js').then(m => { m.prepareZXingModule({ overrides: { locateFile: () => aqui('zxing/zxing_reader.wasm') } }); return m; });
  const m = await zx, c = await prepara(arq, 2000), d = c.getContext('2d').getImageData(0, 0, c.width, c.height);
  const r = await m.readBarcodes(d, { formats: ['QRCode', 'ITF', 'DataMatrix', 'Aztec'], tryHarder: true, maxNumberOfSymbols: 4 });
  return r.filter(x => x.isValid !== false && x.text).map(x => x.text);
}

// letra clara em fundo escuro vira o contrário, e o contraste sobe
function limpaImagem(c) {
  const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), p = d.data, h = new Uint32Array(256); let soma = 0;
  for (let i = 0; i < p.length; i += 4) { const g = (p[i] * 77 + p[i + 1] * 150 + p[i + 2] * 29) >> 8; p[i] = g; h[g]++; soma += g; }
  const n = p.length / 4, escuro = soma / n < 118; let a = 0, b = 255, s = 0; while (a < 254 && (s += h[a]) < n * .0006) a++; s = 0; while (b > 1 && (s += h[b]) < n * .0006) b--;
  const f = 255 / Math.max(40, b - a); for (let i = 0; i < p.length; i += 4) { let g = (p[i] - a) * f; g = g < 0 ? 0 : g > 255 ? 255 : g; if (escuro) g = 255 - g; p[i] = p[i + 1] = p[i + 2] = g; }
  x.putImageData(d, 0, 0); return c;
}

let ocr = null, aviso = () => {};
function leitor() {
  return ocr ??= (async () => {
    const { createWorker } = (await import('../vendor/tesseract/tesseract.js')).default;
    return createWorker('por', 1, { workerPath: aqui('tesseract/worker.min.js'), corePath: aqui('tesseract'), langPath: aqui('tesseract'), workerBlobURL: false, gzip: true, logger: m => { if (m.status === 'recognizing text') aviso(m.progress); else if (/load/.test(m.status)) aviso(-1); } });
  })().catch(e => { ocr = null; throw e; });
}

// Tira o que é da tela do celular, não da mensagem
const LIXO = /^(?:\W*(?:\d{1,2}[:h]\d{2}.*|hoje|ontem|hoje \d.*|ontem \d.*|(?:seg|ter|qua|qui|sex|s[aá]b|dom)(?:\.|[a-zç-]*)?,? ?\d{1,2} de [a-zç]+\.?(?: de \d{4})?\W*|(?:mensagem de texto|imessage|sms|rcs)\W+(?:sms|rcs|mms|imessage|hoje|ontem)?|criptografad[ao]|apagar|.*marcar como.*|.{0,6}conhecid[ao]|remetente desconhecido.*|se voc[eê] n[aã]o esperava.*|.*ela pode ser spam.*|denunciar lixo.*|online|digitando.*|visto por [uú]ltimo.*|digite uma mensagem.*|mensagem(?: de texto)?\W*(?:hoje.*)?|imessage|sms|mms|responder|encaminhad[ao].*|as mensagens .* protegidas.*|.*criptografia de ponta a ponta.*|toque para saber mais.*|mais\.?|ativo\(?a?\)? .*|enviado|entregue|lida|lido|traduzir|adicionar|bloquear(?: e denunciar)?|bloquear adicionar|n[aã]o est[aá] nos seus contatos|(?:o )?remetente n[aã]o est[aá].*|denunciar.*|relatar .*|segunda-feira|ter[cç]a-feira|quarta-feira|quinta-feira|sexta-feira|s[aá]bado|domingo|\d{1,2} de [a-zç]+\.? de \d{4})\W*|[^\p{L}\d]*|\d{1,3} ?%.*|[<>←…•|\-_=~ ]+|\W*\d{3,8}\W*)$/iu;
const ESTRANHO = /n[aã]o esperava esta mensagem|remetente desconhecido|pode ser spam|marcar como\s+conhecid|n[aã]o est[aá] nos seus contatos|remetente n[aã]o est[aá]|bloquear.{0,12}adicionar|n[uú]mero desconhecido|adicionar aos contatos|^\W*\+?\s?55\s?\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\W*$/imu; // quem mandou não está na agenda
export function arrumaTexto(t) {
  const L = t.split('\n').map(l => l.replace(/\s+/g, ' ').replace(/\s*\b\d{1,2}:\d{2}\s*(?:[VvwW✓/]{0,3})\s*$/, '').replace(/^\s*[<‹«]+\s*/, '').replace(/(\D)\s[012]\d{4,5}$/, '$1').trim()).filter(l => l && !LIXO.test(l) && !/^\W*\+?\s?55\s?\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\W*$/.test(l) && (l.match(/[\p{L}\d]/gu) || []).length >= 2);
  const cheia = Math.max(0, ...L.map(l => l.length)) * .62; let o = ''; // linha cheia continua na de baixo; linha curta fecha o recado
  L.forEach((l, i) => { const ant = L[i - 1] || ''; const cola = /https?:\S*-$|www\.\S*-$|\.\w+-$/.test(ant); o += (i ? (cola ? '' : ant.length >= cheia || /(?:R\$|[,:])$/.test(ant) ? ' ' : '\n') : '') + l; });
  return o.replace(/(https?:\/\/(?:[^\s]*[-/.])?) +(?=[a-z0-9])/gi, '$1').trim(); // endereço partido em duas linhas volta a ser um só
}

// De quem veio, lido no topo da tela. E-mail e número de fora do Brasil não mandam vaga nem convite de verdade
const DDI = { 1: 'dos Estados Unidos', 7: 'da Rússia', 27: 'da África do Sul', 33: 'da França', 34: 'da Espanha', 351: 'de Portugal', 39: 'da Itália', 44: 'do Reino Unido', 49: 'da Alemanha', 52: 'do México', 54: 'da Argentina', 56: 'do Chile', 57: 'da Colômbia', 60: 'da Malásia', 62: 'da Indonésia', 63: 'das Filipinas', 66: 'da Tailândia', 84: 'do Vietnã', 855: 'do Camboja', 856: 'do Laos', 86: 'da China', 91: 'da Índia', 92: 'do Paquistão', 94: 'do Sri Lanka', 95: 'de Mianmar', 212: 'do Marrocos', 213: 'da Argélia', 216: 'da Tunísia', 225: 'da Costa do Marfim', 229: 'do Benin', 233: 'de Gana', 234: 'da Nigéria', 237: 'dos Camarões', 254: 'do Quênia', 255: 'da Tanzânia', 256: 'de Uganda', 258: 'de Moçambique', 880: 'de Bangladesh', 971: 'dos Emirados', 852: 'de Hong Kong', 380: 'da Ucrânia' };
export function deQuem(linhas) {
  for (const l of linhas) {
    const t = l.trim(), e = /([\w.+-]{4,}) ?[@€©] ?([a-z]{2,}[\w.-]*)/i.exec(t); if (e) return { tipo: 'email', texto: `${e[1]}@${e[2]}`.replace(/\.+$/, '…') };
    const n = /\+ ?(\d[\d\s().-]{7,})/.exec(t); if (n) { const d = n[1].replace(/\D/g, ''); if (/^55\d{10,11}$/.test(d)) return { tipo: 'celular', texto: t }; const k = [3, 2, 1].map(x => d.slice(0, x)).find(x => DDI[x]); if (d.length >= 9) return { tipo: 'fora', texto: '+' + d, pais: k ? DDI[k] : '' }; }
    if (/^\W*\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\W*$/.test(t)) return { tipo: 'celular', texto: t };
    const c = /^\W*(\d{3,8})\W*$/.exec(t); if (c) return { tipo: 'curto', texto: c[1] };
  }
  return null;
}
// com a posição de cada linha dá pra jogar fora a barra do celular e a barra de escrever
function linhas(r, L, A) {
  const T = (r.blocks || []).flatMap(b => b.paragraphs || []).flatMap(p => p.lines || []).map(l => ({ t: l.text.replace(/\n/g, ' ').trim(), c: l.confidence, y: l.bbox.y0 / A, f: l.bbox.y1 / A })); if (!T.length) return null;
  const celular = A / L > 1.6, topo = celular ? T.filter(l => l.y > .045 && l.f < .165) : [], corpo = T.filter(l => (!celular || (l.f > .052 && l.y < .925)) && (l.c > 42 || /https?:|www\./i.test(l.t)));
  const quem = deQuem(topo.map(l => l.t)), cab = celular ? corpo.findIndex(l => l.y > .165 || (l.y > .1 && l.t.length > 26)) : 0; return { quem, texto: (cab > 0 && quem ? corpo.slice(cab) : corpo).map(l => l.t).join('\n') };
}

// devolve { tipo: 'codigo' | 'texto', texto }. aoAndar(progresso de 0 a 1, ou -1 enquanto baixa)
export async function lePrint(arq, aoAndar = () => {}) {
  aviso = aoAndar; aoAndar(-1);
  try { const c = await codigos(arq), pix = c.find(t => /br\.gov\.bcb\.pix/i.test(t)), barra = c.find(t => /^\d{44,48}$/.test(t)), link = c.find(t => /^https?:/i.test(t)); const v = pix || barra || link; if (v) return { tipo: 'codigo', texto: v }; } catch (e) { console.warn('leitor de código', e); }
  const c = limpaImagem(await prepara(arq, 1900)), w = await leitor(), r = await w.recognize(c, {}, { text: true, blocks: true }), bruto = r.data.text || '', l = linhas(r.data, c.width, c.height), a = l && arrumaTexto(l.texto), q = l?.quem;
  return { tipo: 'texto', texto: a && a.length > 5 ? a : arrumaTexto(bruto), certeza: r.data.confidence, quem: q, estranho: ESTRANHO.test(bruto) || ESTRANHO.test(l?.texto || '') || !!q && q.tipo !== 'curto' };
}
