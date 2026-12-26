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
const LIXO = /^(?:\W*(?:\d{1,2}[:h]\d{2}.*|hoje|ontem|hoje \d.*|ontem \d.*|online|digitando.*|visto por [uú]ltimo.*|digite uma mensagem.*|mensagem(?: de texto)?\W*(?:hoje.*)?|imessage|sms|mms|responder|encaminhad[ao].*|as mensagens .* protegidas.*|.*criptografia de ponta a ponta.*|toque para saber mais.*|mais\.?|ativo\(?a?\)? .*|enviado|entregue|lida|lido|traduzir|adicionar|bloquear(?: e denunciar)?|bloquear adicionar|n[aã]o est[aá] nos seus contatos|(?:o )?remetente n[aã]o est[aá].*|denunciar.*|relatar .*|segunda-feira|ter[cç]a-feira|quarta-feira|quinta-feira|sexta-feira|s[aá]bado|domingo|\d{1,2} de [a-zç]+ de \d{4})\W*|[^\p{L}\d]*|\d{1,3} ?%.*|[<>←…•|\-_=~ ]+|\W*\d{3,8}\W*)$/iu;
const ESTRANHO = /n[aã]o est[aá] nos seus contatos|remetente n[aã]o est[aá]|bloquear.{0,12}adicionar|n[uú]mero desconhecido|adicionar aos contatos|^\W*\+?\s?55\s?\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\W*$/imu; // quem mandou não está na agenda
export function arrumaTexto(t) {
  const L = t.split('\n').map(l => l.replace(/\s+/g, ' ').replace(/\s*\b\d{1,2}:\d{2}\s*(?:[VvwW✓/]{0,3})\s*$/, '').replace(/^\s*[<‹«]+\s*/, '').replace(/(\D)\s[012]\d{4,5}$/, '$1').trim()).filter(l => l && !LIXO.test(l) && !/^\W*\+?\s?55\s?\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\W*$/.test(l) && (l.match(/[\p{L}\d]/gu) || []).length >= 2);
  const cheia = Math.max(0, ...L.map(l => l.length)) * .62; let o = ''; // linha cheia continua na de baixo; linha curta fecha o recado
  L.forEach((l, i) => { const ant = L[i - 1] || ''; const cola = /https?:\S*-$|www\.\S*-$|\.\w+-$/.test(ant); o += (i ? (cola ? '' : ant.length >= cheia || /(?:R\$|[,:])$/.test(ant) ? ' ' : '\n') : '') + l; });
  return o.replace(/(https?:\/\/[^\s]*[-/.]) (?=[a-z0-9])/gi, '$1').trim(); // endereço partido em duas linhas volta a ser um só
}

// devolve { tipo: 'codigo' | 'texto', texto }. aoAndar(progresso de 0 a 1, ou -1 enquanto baixa)
export async function lePrint(arq, aoAndar = () => {}) {
  aviso = aoAndar; aoAndar(-1);
  try { const c = await codigos(arq), pix = c.find(t => /br\.gov\.bcb\.pix/i.test(t)), barra = c.find(t => /^\d{44,48}$/.test(t)), link = c.find(t => /^https?:/i.test(t)); const v = pix || barra || link; if (v) return { tipo: 'codigo', texto: v }; } catch (e) { console.warn('leitor de código', e); }
  const c = limpaImagem(await prepara(arq, 1900)), w = await leitor(), r = await w.recognize(c); return { tipo: 'texto', texto: arrumaTexto(r.data.text || ''), certeza: r.data.confidence, estranho: ESTRANHO.test(r.data.text || '') };
}
