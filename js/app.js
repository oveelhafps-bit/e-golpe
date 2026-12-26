// É golpe?: cola, confere e a placa responde.
import { $, $$, el, poeIcones, anima, depois, calmo, espera, stagger, MOLA, PULO, SAI, toque, aviso, instalar } from './ui.js';
import { analisa, abreListas, precisaDeListas } from './motor.js';
import * as resp from './resposta.js';
import { EXEMPLOS } from './exemplos.js';

poeIcones(); instalar('É golpe?');
const app = $('#app'), html = document.documentElement, inicio = $('#inicio'), caixa = $('#caixa'), campo = $('#campo'), resposta = $('#resposta'), arquivo = $('#arquivo'), vt = $('#v-t'), vs = $('#v-s'), folha = $('#folha-r'), topo = $('#topo'), TAU = Math.PI * 2;
const largo = () => innerWidth >= 900; let vista = 'inicio', placa = null, vez = 0, fotoAtual = null;

/* ===================== a placa ===================== */
function pose(v = vista) {
  const W = app.clientWidth, H = app.clientHeight;
  if (v === 'resposta') { const alt = largo() ? 270 : Math.min(236, H * .33); return { x: W / 2, y: 74 + alt / 2 + (largo() ? 6 : 0), alt }; }
  if (largo()) { const alt = Math.min(H * .5, W * .3); return { x: W * .76, y: H * .41, alt }; }
  const a = inicio.offsetTop + inicio.offsetHeight, b = caixa.offsetTop, alt = Math.max(110, Math.min(270, (b - a) * .84)); return { x: W / 2, y: a + (b - a) * .49, alt };
}
const NATURAL = { rx: .03, ry: -.3, rz: 0 };
async function ligaPlaca() {
  const c = $('#placa');
  try { if (/[?&]sem3d/.test(location.search)) throw 0; const m = await import('./placa.js'); try { await Promise.race([document.fonts.load('900 100px Overpass', 'GOLPEOK?!'), espera(1500)]); } catch {} placa = m.criaPlaca(c); } catch { app.classList.add('sem3d'); return; }
  const p = pose(); Object.assign(placa.e, NATURAL, p, calmo ? {} : { y: p.y + app.clientHeight * .9, ry: -.3 - TAU * 1.5 }); placa.desenha(0);
  if (!calmo) { anima(placa.e, { y: p.y }, { type: 'spring', stiffness: 70, damping: 13, delay: .1 }); anima(placa.e, { ry: -.3 }, { type: 'spring', stiffness: 34, damping: 9, delay: .1 }); brilha(.9); }
  let ult = 0, n = 0, lento = 0; const laco = t => {
    requestAnimationFrame(laco); const sec = $('#placas'), noPalco = c.parentElement !== app, fora = noPalco ? sec.getBoundingClientRect().top > innerHeight || sec.getBoundingClientRect().bottom < 0 : vista === 'inicio' ? scrollY > app.offsetHeight : resposta.scrollTop > 420;
    if (document.hidden || fora || (calmo && t - ult < 250)) { if (fora) ult = 0; return; } if (ult && n < 260) { n++; if (t - ult > 32) lento++; if (n === 90 && lento > 50) placa.qualidade(1.25); if (n === 220 && lento > 130) placa.qualidade(.9); }
    if (placa.vel) placa.e.ry += placa.vel * Math.min(.05, (t - (ult || t)) / 1000); ult = t; const y = placa.e.y; if (!noPalco && vista === 'resposta') placa.e.y -= resposta.scrollTop; placa.desenha(calmo ? 0 : t); placa.e.y = y;
  }; requestAnimationFrame(laco);
  if (matchMedia('(hover: hover)').matches) app.addEventListener('pointermove', e => { if (vista === 'inicio' && !placa.vel) anima(placa.e, { ry: -.3 + (e.clientX / innerWidth - .7) * .9, rx: .03 + (e.clientY / innerHeight - .4) * .25 }, { type: 'spring', stiffness: 60, damping: 15 }); }, { passive: true });
  let p0 = null; c.style.pointerEvents = 'none'; app.addEventListener('pointerdown', e => { if (vista !== 'inicio' || e.target.closest('button,a,form,textarea')) return; const q = pose(); if (Math.hypot(e.clientX - q.x, e.clientY + scrollY - q.y) < q.alt * .6) p0 = e.clientX; }); addEventListener('pointerup', () => { if (p0 != null) { p0 = null; toque(); giraAte('pergunta', 1); } });
}
const brilha = (f = .8) => { if (placa) anima(placa.e, { luz: [0, f, 0] }, { duration: 1, times: [0, .25, 1] }); };
function embala() { if (placa && !calmo) { placa.vel = placa.vel || 3; anima(placa.vel, 15, { duration: .35, onUpdate: v => { if (placa.vel) placa.vel = v; } }); } }
export async function giraAte(qual, voltas = 1) {
  if (!placa) { app.dataset.placa = qual; return; } const e = placa.e; if (calmo) { placa.vel = 0; e.qual = qual; e.prox = null; Object.assign(e, NATURAL); return; }
  const v = placa.vel || 0; placa.vel = 0; const fim = Math.ceil((e.ry + voltas * TAU + .3) / TAU) * TAU - .3; e.prox = qual; e.viraEm = fim + .3 - Math.PI / 2; // de lado, um quarto de volta antes de parar
  const a = anima(e, { ry: fim }, { type: 'spring', stiffness: 46, damping: 9.5, velocity: v }); setTimeout(() => brilha(.95), 420); await Promise.race([a.finished, espera(1500)]);
}

/* ===================== vistas ===================== */
function muda(v) {
  if (v === vista) return; vista = v; app.dataset.v = v; const usa = v !== 'inicio';
  if (usa) { scrollTo({ top: 0, behavior: 'instant' }); if (placa && $('#placa').parentElement !== app) devolve(); html.classList.add('usando'); $('#resto').inert = $('footer').inert = true; if (!history.state?.usando) history.pushState({ usando: 1 }, ''); inicio.inert = caixa.inert = true; anima([inicio, caixa], { opacity: 0, y: (_, i) => i ? 80 : -30 }, SAI); resposta.hidden = false; anima(resposta, { opacity: 1, y: 0 }, { duration: 0 }); resposta.scrollTop = 0; }
  else { html.classList.remove('usando'); $('#resto').inert = $('footer').inert = false; inicio.inert = caixa.inert = false; app.dataset.nivel = ''; depois(anima(resposta, { opacity: [1, 0], y: [0, 60] }, SAI), () => { if (vista === 'inicio') resposta.hidden = true; }); anima(inicio, { opacity: 1, y: [-30, 0] }, { ...MOLA, delay: .08 }); anima(caixa, { opacity: 1, y: [80, 0] }, { ...MOLA, delay: .12 }); giraAte('pergunta', 1); }
  if (placa) anima(placa.e, pose(v), { type: 'spring', stiffness: 130, damping: 18 });
}
function volta(texto) { vez++; if (fotoAtual) { URL.revokeObjectURL(fotoAtual); fotoAtual = null; } if (placa) placa.vel = 0; campo.value = texto || ''; muda('inicio'); if (texto) campo.focus({ preventScroll: true }); }
let aoVoltar = ''; const sair = t => { aoVoltar = t || ''; history.state?.usando ? history.back() : volta(aoVoltar); }; addEventListener('popstate', () => { if (vista !== 'inicio') { volta(aoVoltar); aoVoltar = ''; } });
$('#fechar').onclick = () => sair(); addEventListener('keydown', e => { if (e.key === 'Escape' && vista !== 'inicio') sair(); });
resposta.addEventListener('scroll', () => topo.classList.toggle('cheio', resposta.scrollTop > 60), { passive: true });

/* ===================== conferir ===================== */
async function confere(texto, { foto, tipoLido, estranho, quem } = {}) {
  texto = (texto || '').trim(); if (!texto) { campo.focus(); return aviso('Cole a mensagem, o link, o boleto ou o Pix. Ou mande o print.'); }
  campo.blur(); toque(15); const v = ++vez; fotoAtual = foto || null;
  if (precisaDeListas(texto)) { const botao = $('.bt', caixa), dizia = botao?.innerHTML, avisa = setTimeout(() => { if (botao) { botao.classList.add('abrindo'); botao.textContent = 'Abrindo a lista…'; } }, 250); await Promise.race([abreListas(), espera(9000)]); clearTimeout(avisa); if (botao) { botao.classList.remove('abrindo'); botao.innerHTML = dizia; } if (v !== vez) return; }
  const r = analisa(texto, new Date(), { estranho, quem }), op = { foto, refaz: () => sair(), corrige: () => sair(texto) };
  app.dataset.nivel = 'lendo'; resp.monta(r, op); anima($('.veredito'), { y: [-60, 0], opacity: [0, 1] }, { type: 'spring', stiffness: 170, damping: 16, delay: .12 }); const [t, s] = resp.titulo(r); vt.textContent = 'Conferindo…'; vs.textContent = ''; anima([...folha.children].filter(x => !x.classList.contains('prova')), { opacity: 0 }, { duration: 0 }); muda('resposta'); embala();
  const pv = $('.prova', folha); if (pv && !tipoLido) anima(pv, { opacity: [0, 1], y: [90, 0], rotate: [2.5, 0] }, { ...MOLA, delay: .1 }); await espera(180); await resp.varre(); if (v !== vez) return;
  mostra(r, t, s, v);
}
async function mostra(r, t, s, v) {
  giraAte(resp.placaDe(r), 1); await espera(430); if (v !== vez) return; app.dataset.nivel = resp.placaDe(r) === 'atencao' ? 'medio' : r.nivel; $('.veredito').classList.toggle('grito', t.length < 13); toque(r.nivel === 'alto' ? [40, 60, 40, 60, 90] : 25);
  vt.textContent = t; vs.textContent = s; anima($('.veredito'), { rotateX: [88, 0], scale: [.92, 1] }, { type: 'spring', stiffness: 210, damping: 13 }); anima(vt, { scale: [.8, 1] }, PULO); resp.chega(); vt.focus({ preventScroll: true });
}
resp.aoRecusar(async r => { const v = ++vez; resposta.scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' }); embala(); await espera(500); if (v !== vez) return; resp.monta(r, { refaz: () => sair(), corrige: () => sair(r.texto) }); const [t, s] = resp.titulo(r); vt.textContent = ''; vs.textContent = ''; mostra(r, t, s, v); });
caixa.onsubmit = e => { e.preventDefault(); confere(campo.value); };
campo.onkeydown = e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) confere(campo.value); };

/* ---------- print ---------- */
async function lePrint(arq) {
  if (!arq?.type?.startsWith('image/')) return aviso('Mande uma imagem: um print ou uma foto.'); const v = ++vez, foto = URL.createObjectURL(arq); fotoAtual = foto; app.dataset.nivel = 'lendo'; vt.textContent = 'Lendo o print…'; vs.textContent = '';
  const img = el('img', { src: foto, alt: 'Print que você mandou' }), barra = el('i.andamento'), f = el('i.feixe', { 'aria-hidden': 'true' }); folha.replaceChildren(el('article.prova.lendo', {}, img, f, barra)); muda('resposta'); embala(); const vai = calmo ? null : anima(f, { y: ['-140px', '420px'], opacity: [0, 1, 1, 0] }, { duration: 1.5, repeat: Infinity, ease: 'linear' });
  let r = null; try { const { lePrint } = await import('./leitor.js'); r = await lePrint(arq, p => { if (v !== vez) return; vs.textContent = p < 0 ? 'Preparando o leitor. Na primeira vez demora um pouco mais.' : `${Math.round(p * 100)}% lido`; if (p >= 0) barra.style.transform = `scaleX(${p})`; }); } catch (e) { console.error(e); }
  vai?.stop?.(); if (v !== vez) return; if (!r) { sair(); return aviso('Não consegui abrir o leitor. Confira a internet, ou copie o texto e cole.'); }
  if (r.texto.replace(/\s/g, '').length < 6) { sair(); return aviso('Não achei texto nessa imagem. Tente um print mais nítido, ou cole o texto.'); }
  confere(r.texto, { foto, tipoLido: r.tipo, estranho: r.estranho, quem: r.quem });
}
$('#b-foto').onclick = () => arquivo.click(); arquivo.onchange = () => { const a = arquivo.files[0]; arquivo.value = ''; if (a) lePrint(a); };
addEventListener('paste', e => { const a = [...(e.clipboardData?.files || [])].find(f => f.type.startsWith('image/')); if (a && vista === 'inicio') { e.preventDefault(); lePrint(a); } });
app.addEventListener('dragover', e => e.preventDefault()); app.addEventListener('drop', e => { e.preventDefault(); const a = e.dataTransfer.files[0], t = e.dataTransfer.getData('text'); if (a) lePrint(a); else if (t) confere(t); });
$('#b-colar').onclick = async () => {
  try { const its = await navigator.clipboard.read(); for (const i of its) { const k = i.types.find(t => t.startsWith('image/')); if (k) return lePrint(new File([await i.getType(k)], 'print', { type: k })); } for (const i of its) if (i.types.includes('text/plain')) { const t = await (await i.getType('text/plain')).text(); if (t.trim()) { campo.value = t; return confere(t); } } return aviso('Não tem nada copiado. Copie a mensagem primeiro.'); } catch {}
  try { const t = await navigator.clipboard.readText(); if (t.trim()) { campo.value = t; return confere(t); } aviso('Não tem nada copiado. Copie a mensagem primeiro.'); } catch { campo.focus(); aviso('Segure o dedo no campo e escolha Colar.'); }
};
let nEx = 0; export const exemplo = m => confere(m); $('#exemplo').onclick = () => exemplo(EXEMPLOS[nEx++ % EXEMPLOS.length].m);

/* ===================== a placa passeia até a seção ===================== */
const palco = $('.palco-placa'); let noPalco = false;
function leva() { if (!placa || noPalco || vista !== 'inicio') return; noPalco = true; palco.append($('#placa')); placa.mede(); posaPalco(); }
function devolve() { if (!placa || !noPalco) return; noPalco = false; $('#inicio').before($('#placa')); placa.mede(); placa.e.qual = 'pergunta'; placa.e.prox = null; Object.assign(placa.e, NATURAL, pose()); }
function posaPalco() { const w = palco.clientWidth, h = palco.clientHeight; Object.assign(placa.e, { x: w / 2, y: h * (largo() ? .42 : .5), alt: Math.min(h * .74, w * .7, 420), rx: .03 }); }
export const palcoDaPlaca = { leva, devolve, posaPalco, get placa() { return placa; }, get noPalco() { return noPalco; } };

/* ===================== começo ===================== */
new ResizeObserver(() => { if (!placa) return; placa.mede(); if (noPalco) posaPalco(); else Object.assign(placa.e, pose()); placa.desenha(0); }).observe(app);
if (!calmo) {
  anima($('h1'), { opacity: [0, 1], y: [-50, 0] }, { type: 'spring', stiffness: 170, damping: 14 }); anima([$('.sub'), $('#exemplo')], { opacity: [0, 1], y: [20, 0] }, { ...MOLA, delay: stagger(.08, { startDelay: .2 }) }); anima(caixa, { y: [260, 0] }, { type: 'spring', stiffness: 160, damping: 21, delay: .1 });
  $$('.nuvem').forEach((n, i) => { const d = [95, 130, 160][i], ini = [.3, .62, .08][i]; anima(n, { x: ['-45vw', '115vw'] }, { duration: d, ease: 'linear', repeat: Infinity, delay: -d * ini }); });
}
ligaPlaca(); import('./secoes.js').then(m => m.liga(palcoDaPlaca, exemplo));
document.fonts?.ready.then(() => { if (placa && !noPalco) anima(placa.e, pose(), MOLA); });

/* ---------- chegou por link ou compartilhado do celular ---------- */
(async () => {
  const h = new URLSearchParams(location.hash.slice(1)), u = new URLSearchParams(location.search); let t = h.get('t') || [u.get('titulo'), u.get('texto'), u.get('link')].filter(Boolean).join('\n');
  if (t || u.has('recebido')) history.replaceState(null, '', location.pathname);
  if (u.has('recebido')) try { const c = await caches.open('e-golpe-recebido'), i = await c.match('imagem'), x = await c.match('texto'); await caches.delete('e-golpe-recebido'); if (i) { const b = await i.blob(); return lePrint(new File([b], 'print', { type: b.type || 'image/png' })); } if (x) t = await x.text(); } catch {}
  if (t) confere(t);
})();
// com a página parada, já vai baixando as listas pra resposta sair na hora
if (!navigator.connection?.saveData) setTimeout(() => (window.requestIdleCallback || setTimeout)(() => abreListas()), 1800);
