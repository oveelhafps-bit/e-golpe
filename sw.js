// Deixa o site abrir sem internet. A versão muda sozinha a cada publicação.
const VERSAO = 'e-golpe-6716545537', NUCLEO = ["./", "base/base.json", "css/app.css", "css/base.css", "css/secoes.css", "fontes/overpass.woff2", "img/icone-180.png", "img/icone-192.png", "img/icone.svg", "img/placa.webp", "js/app.js", "js/bancos.js", "js/base.js", "js/boleto.js", "js/cartaz.js", "js/datas.js", "js/duvidas.js", "js/exemplos.js", "js/faro.js", "js/golpes.js", "js/gratis.js", "js/guarda.js", "js/leitor.js", "js/links.js", "js/motor.js", "js/oficiais.js", "js/placa.js", "js/resposta.js", "js/secoes.js", "js/socorro.js", "js/texto.js", "js/ui.js", "js/vistoria.js", "manifest.webmanifest", "vendor/motion.js", "vendor/three.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(NUCLEO.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO && k.startsWith('e-golpe') && !k.endsWith('-pesado')).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// "Compartilhar com É golpe?", no Android: guarda por um instante o que chegou e abre a página, sem mandar nada pra fora
self.addEventListener('fetch', e => {
  if (e.request.method !== 'POST' || !new URL(e.request.url).pathname.endsWith('/recebe')) return;
  e.respondWith((async () => {
    const f = await e.request.formData(), c = await caches.open('e-golpe-recebido'), img = f.get('print'), t = [f.get('titulo'), f.get('texto'), f.get('link')].filter(Boolean).join('\n');
    if (img && img.size) await c.put('imagem', new Response(img, { headers: { 'Content-Type': img.type || 'image/png' } })); if (t) await c.put('texto', new Response(t));
    return Response.redirect('./?recebido', 303);
  })());
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  if (r.mode === 'navigate') { // página: tenta a rede por 3 segundos, depois usa a guardada
    e.respondWith((async () => { const guardada = await caches.match('./', { ignoreSearch: true }); try { const x = await Promise.race([fetch(r), new Promise((_, n) => setTimeout(n, guardada ? 3000 : 20000))]); if (x.ok || !guardada) return x; } catch {} return guardada || Response.error(); })()); return;
  }
  // arquivos grandes (modelos de leitura) ficam num lugar à parte, que não apaga a cada versão
  const pesado = /\/(modelo|vendor\/(ort|tesseract|zxing))|\/base\/.*\.bin$/.test(u.pathname);
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(g => g || fetch(r).then(x => { if (x.ok && x.status === 200) { const c = x.clone(); caches.open(pesado ? 'e-golpe-pesado' : VERSAO).then(k => k.put(r, c)).catch(() => {}); } return x; })));
});
