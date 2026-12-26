// As seções: a placa que muda com a rolagem, a estrada que anda e os golpes mais comuns.
import { $, $$, el, ic, anima, depois, calmo, espera, stagger, MOLA, PULO, SAI } from './ui.js';
import { scroll, inView } from '../vendor/motion.js';
import { EXEMPLOS } from './exemplos.js';
import { CASOS, botaoCaso } from './socorro.js';
import { analisa, abreListas, precisaDeListas } from './motor.js';
import { prova } from './resposta.js';
import { cartaoVistoria } from './vistoria.js';
import { animate } from '../vendor/motion.js';

const entre = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a))), TAU = Math.PI * 2;
export function liga(palco, exemplo) {
  /* a placa responde: um giro por resposta */
  const sec = $('#placas'), preso = $('.preso'), h = $('.abre-t'), T = $$('.t', sec), ORDEM = ['pergunta', 'pare', 'atencao', 'siga'];
  const pinta = p => {
    const x = p * 3.999, k = Math.min(3, Math.floor(x + .32)), q = x + .32 - k; // muda de resposta perto do meio de cada trecho
    if (palco.placa && palco.noPalco) { const e = palco.placa.e, g = Math.min(3, x), i = Math.floor(g), f = entre(g - i, .38, .98), s = f * f * (3 - 2 * f); e.prox = null; e.qual = ORDEM[Math.min(3, i + (s > .5 ? 1 : 0))]; e.ry = -.3 + s * TAU; }
    preso.dataset.k = ['', 'pare', 'atencao', 'siga'][k]; h.style.opacity = k === 0 ? 1 - entre(q, .82, .98) : 0; h.style.transform = `translateY(${k === 0 ? -30 * entre(q, .82, 1) : -30}px)`;
    T.forEach((t, i) => { const m = i + 1 === k, v = m ? Math.min(entre(q, 0, .16), k === 3 ? 1 : 1 - entre(q, .86, .99)) : 0; t.style.opacity = v; t.style.transform = `translateY(${(1 - v) * (q < .5 ? 34 : -30)}px)`; if (m) t.style.setProperty('--m', entre(q, .12, .42) * 100 + '%'); });
  };
  if (calmo) { sec.style.height = 'auto'; preso.style.height = 'auto'; preso.style.position = 'static'; $('.palco-placa').style.display = 'none'; T.forEach(t => { t.style.setProperty('--m', '100%'); t.style.opacity = 1; t.style.gridArea = 'auto'; t.style.marginTop = '22px'; }); h.style.gridArea = 'auto'; $('.textos').style.position = 'static'; }
  else {
    pinta(0); scroll(pinta, { target: sec, offset: ['start start', 'end end'] });
    new IntersectionObserver(([e]) => e.isIntersecting ? (palco.leva(), pinta(entre(-sec.getBoundingClientRect().top, 0, sec.offsetHeight - innerHeight))) : palco.devolve(), { rootMargin: '0px 0px -8% 0px' }).observe(sec);
    $$('.estrada').forEach(s => scroll(p => s.style.setProperty('--anda', (p - .5) * -300 + 'px'), { target: s, offset: ['start end', 'end start'] }));
  }

  /* a lista: os números sobem no painel e as placas passam carimbadas. As denunciadas estão mesmo na lista, com letras escondidas pra ninguém abrir */
  const PLACAS = [['Sem país', 'appser••a.pro'], ['Brasil', 'gov.br', 1], ['Mali', 'acesso-ca••a-gov.ml'], ['Internacional', 'aviso-net••ix.com'], ['Brasil', 'mercadolivre.com.br', 1], ['Sem país', 'atualizabr••esco.online'], ['Internacional', 'sant••der-conta.com'], ['Brasil', 'itau.com.br', 1], ['Internacional', '2viamag••ufatura.com'], ['Sem país', 'nub••kpg.site'], ['Brasil', 'correios.com.br', 1], ['Internacional', 'sh••nvipcashback.com']];
  const esteira = $('.esteira'), fila = $('.fila'), faz = ([p, h, bom]) => el('div.chapa', {}, el('span', {}, p), el('b', { style: { fontSize: h.length > 17 ? '19px' : '' } }, h), el('em.carimbo', { class: bom ? 'bom' : '' }, bom ? 'Oficial' : 'Denunciado'));
  fila.append(...PLACAS.map(faz)); let passo = 0; const alvoN = () => innerWidth > 900 ? 3 : 1, meio = () => { const c = fila.children[alvoN()]; return -(c.offsetLeft + c.offsetWidth / 2) + esteira.offsetWidth / 2; }, carimba = c => anima($('.carimbo', c), { opacity: [0, 1, 1], scale: [2.6, .9, 1], rotate: [-24, -7, -9], x: '-50%', y: '-50%' }, { duration: .34, times: [0, .7, 1] });
  if (calmo) { $$('.carimbo', fila).forEach(c => { c.style.opacity = 1; }); fila.style.transform = `translateX(${meio()}px)`; }
  else {
    let roda = 0, contou = false; const anda = () => { // a primeira sai pela esquerda e volta pro fim da fila
      const c = fila.children[0], w = c.offsetWidth + 22, x = meio(); fila.append(c); $('.carimbo', c).style.opacity = 0; if (!passo++) $$('.carimbo', fila).forEach((k, i) => { k.style.opacity = i < alvoN() ? 1 : 0; });
      anima(fila, { x: [x + w, x] }, { type: 'spring', stiffness: 130, damping: 17 }); const alvo = fila.children[alvoN()]; setTimeout(() => { if (roda) { carimba(alvo); anima(alvo, { y: [0, 5, 0], rotate: [0, -1.2, 0] }, { duration: .26, delay: .12 }); } }, 430);
    };
    fila.style.transform = `translateX(${meio()}px)`; addEventListener('resize', () => { anima(fila, { x: meio() }, { duration: 0 }); });
    new IntersectionObserver(([e]) => { clearInterval(roda); roda = e.isIntersecting ? setInterval(anda, 1500) : 0; if (roda) anda(); }, { threshold: .3 }).observe(esteira);
    new IntersectionObserver(([e], o) => { if (!e.isIntersecting || contou) return; contou = true; o.disconnect(); $$('.painel b').forEach((b, i) => { const n = +b.dataset.n; animate(0, n, { duration: 1.9, delay: i * .18, ease: [.12, .8, .2, 1], onUpdate: v => { b.textContent = Math.round(v).toLocaleString('pt-BR'); } }); anima(b.parentNode, { opacity: [.2, 1, .4, 1] }, { duration: .5, delay: i * .18 }); }); }, { threshold: .35 }).observe($('.painel'));
  }

  /* a vistoria pra experimentar */
  const palcoV = $('#palco-v'), campoV = $('#testa-c'), mostraV = async t => {
    if (precisaDeListas(t)) await Promise.race([abreListas(), espera(6000)]);
    const r = analisa(t.trim()); if (!r || (r.tipo !== 'link' && !r.links?.length)) { anima(campoV, { x: [0, -9, 8, -5, 0] }, { duration: .35 }); return campoV.focus(); }
    const novo = cartaoVistoria(r); if (!novo) return; const velho = palcoV.firstElementChild; palcoV.replaceChildren(novo); if (velho) anima(novo, { rotateY: [70, 0], opacity: [.2, 1] }, { type: 'spring', stiffness: 170, damping: 17 });
  };
  $('.fichas-l').append(...['suo.yt/pX8uqsi', 'itau-seguranca.app', 'correios.com.br'].map(l => el('button', { type: 'button', onclick: e => { campoV.value = l; $$('.fichas-l button').forEach(b => b.setAttribute('aria-pressed', b === e.currentTarget)); mostraV(l); } }, l)));
  $('#testa').onsubmit = e => { e.preventDefault(); campoV.blur(); $$('.fichas-l button').forEach(b => b.setAttribute('aria-pressed', false)); mostraV(campoV.value); }; $('.fichas-l button').setAttribute('aria-pressed', true); new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); if (!palcoV.firstElementChild) mostraV('suo.yt/pX8uqsi'); }, { rootMargin: '900px 0px' }).observe(palcoV);

  /* caixa de entrada: só golpe */
  const lista = $('#lista-golpes'); lista.append(...EXEMPLOS.map(x => {
    const dentro = el('div.dentro', { hidden: true }, el('div', {}, el('div.recado', {}, prova(analisa(x.m))), el('p.entrega', {}, el('b', {}, x.t + '. '), x.e), el('button.bt', { onclick: () => exemplo(x.m) }, ic('lupa'), 'Conferir este')));
    const novo = el('em', {}, '1'), b = el('button', { 'aria-expanded': 'false', onclick: () => {
      const ab = dentro.hidden; b.setAttribute('aria-expanded', ab); if (novo.isConnected) depois(anima(novo, { scale: 0 }, SAI), () => novo.remove());
      if (ab) { dentro.hidden = false; const M = $$('mark', dentro); anima(M, { backgroundSize: '0% 100%' }, { duration: 0 }); depois(anima(dentro, { height: [0, dentro.scrollHeight] }, MOLA), () => { dentro.style.height = ''; }); anima($('.recado', dentro), { scale: [.8, 1], opacity: [0, 1] }, { ...PULO, delay: .05 }); anima(M, { backgroundSize: ['0% 100%', '100% 100%'] }, { duration: .3, delay: stagger(.14, { startDelay: .4 }) }); } else depois(anima(dentro, { height: [dentro.offsetHeight, 0] }, SAI), () => { dentro.hidden = true; dentro.style.height = ''; });
    } }, el('span.bola', { style: { background: x.cor } }, ic(x.ic)), el('span.tx', {}, el('b', {}, x.q), el('small', {}, x.m)), el('span.hora', {}, x.h, novo));
    return el('article.golpe', {}, b, dentro);
  }));
  if (!calmo) { const G = $$('.golpe'); anima(G, { opacity: 0 }, { duration: 0 }); inView(lista, () => { G.forEach((g, k) => { anima(g, { opacity: [0, 1], y: [-26, 0] }, { type: 'spring', stiffness: 260, damping: 20, delay: k * .11 }); anima($('em', g) || g, { scale: [0, 1] }, { ...PULO, delay: k * .11 + .18 }); }); }, { amount: .15 }); }
  $('#casos').append(...CASOS.map(c => botaoCaso(c)));
  inView('#casos', () => { anima($$('#casos .opcao'), { x: [40, 0], opacity: [0, 1] }, { ...MOLA, delay: stagger(.05) }); }, { amount: .2 });
}
