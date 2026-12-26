// As seções: a placa que muda com a rolagem, a estrada que anda e os golpes mais comuns.
import { $, $$, el, ic, anima, depois, calmo, stagger, MOLA, PULO, SAI } from './ui.js';
import { scroll, inView } from '../vendor/motion.js';
import { EXEMPLOS } from './exemplos.js';
import { CASOS, botaoCaso } from './socorro.js';

const entre = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a))), TAU = Math.PI * 2;
export function liga(palco, exemplo) {
  /* a placa responde: um giro por resposta */
  const sec = $('#placas'), preso = $('.preso'), h = $('#placas-t'), T = $$('.t', sec), ORDEM = ['pergunta', 'pare', 'atencao', 'siga'];
  const pinta = p => {
    const x = p * 3.999, k = Math.min(3, Math.floor(x + .32)), q = x + .32 - k; // muda de resposta perto do meio de cada trecho
    if (palco.placa && palco.noPalco) { const e = palco.placa.e, g = Math.min(3, x), i = Math.floor(g), f = entre(g - i, .38, .98), s = f * f * (3 - 2 * f); e.prox = null; e.qual = ORDEM[Math.min(3, i + (s > .5 ? 1 : 0))]; e.ry = -.3 + s * TAU; }
    preso.dataset.k = ['', 'pare', 'atencao', 'siga'][k]; h.style.opacity = k === 0 ? 1 - entre(q, .82, .98) : 0; h.style.transform = `translateY(${k === 0 ? -30 * entre(q, .82, 1) : -30}px)`;
    T.forEach((t, i) => { const m = i + 1 === k, v = m ? Math.min(entre(q, 0, .16), k === 3 ? 1 : 1 - entre(q, .86, .99)) : 0; t.style.opacity = v; t.style.transform = `translateY(${(1 - v) * (q < .5 ? 34 : -30)}px)`; });
  };
  if (calmo) { sec.style.height = 'auto'; preso.style.height = 'auto'; preso.style.position = 'static'; $('.palco-placa').style.display = 'none'; T.forEach(t => { t.style.opacity = 1; t.style.gridArea = 'auto'; t.style.marginTop = '22px'; }); h.style.gridArea = 'auto'; $('.textos').style.position = 'static'; }
  else {
    pinta(0); scroll(pinta, { target: sec, offset: ['start start', 'end end'] });
    new IntersectionObserver(([e]) => e.isIntersecting ? (palco.leva(), pinta(entre(-sec.getBoundingClientRect().top, 0, sec.offsetHeight - innerHeight))) : palco.devolve(), { rootMargin: '0px 0px -8% 0px' }).observe(sec);
    $$('.estrada').forEach(s => scroll(p => s.style.setProperty('--anda', (p - .5) * -300 + 'px'), { target: s, offset: ['start end', 'end start'] }));
  }

  /* golpes comuns */
  $('#lista-golpes').append(...EXEMPLOS.map(x => {
    const dentro = el('div.dentro', { hidden: true }, el('div', {}, el('p.recado', {}, x.m), el('p.entrega', {}, el('b', {}, 'O que entrega: '), x.e), el('button.bt', { onclick: () => exemplo(x.m) }, ic('lupa'), 'Conferir este')));
    const b = el('button', { 'aria-expanded': 'false', onclick: () => { const ab = dentro.hidden; b.setAttribute('aria-expanded', ab); if (ab) { dentro.hidden = false; depois(anima(dentro, { height: [0, dentro.scrollHeight] }, MOLA), () => { dentro.style.height = ''; }); anima($('.recado', dentro), { scale: [.8, 1], opacity: [0, 1] }, { ...PULO, delay: .05 }); } else depois(anima(dentro, { height: [dentro.offsetHeight, 0] }, SAI), () => { dentro.hidden = true; dentro.style.height = ''; }); } }, x.t, ic('mais'));
    return el('article.golpe', {}, b, dentro);
  }));
  $('#casos').append(...CASOS.map(c => botaoCaso(c)));
  inView('#casos', () => { anima($$('#casos .opcao'), { x: [40, 0], opacity: [0, 1] }, { ...MOLA, delay: stagger(.05) }); }, { amount: .2 });
}
