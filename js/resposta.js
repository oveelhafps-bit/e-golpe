// Mostra a resposta: a mensagem marcada, o que entregou, o que fazer e o raio-x de boleto e Pix.
import { el, $, $$, ic, anima, calmo, espera, stagger, MOLA, PULO, copia, aviso, toque } from './ui.js';
import { nomeFamilia, passosDe, escondeChave, reais } from './motor.js';
import { escolheCaso } from './socorro.js';

const ENDERECO = 'https://oveelhafps-bit.github.io/e-golpe/';
export const PLACA = { alto: 'pare', medio: 'atencao', baixo: 'siga', confere: 'siga' };
const linhaBonita = l => l.length === 47 ? l.replace(/^(\d{5})(\d{5})(\d{5})(\d{6})(\d{5})(\d{6})(\d)(\d{14})$/, '$1.$2 $3.$4 $5.$6 $7 $8') : l.replace(/^(\d{11})(\d)(\d{11})(\d)(\d{11})(\d)(\d{11})(\d)$/, '$1-$2 $3-$4 $5-$6 $7-$8');

export function titulo(r) {
  if (r.tipo === 'boleto') return r.nivel === 'confere' ? ['Os números batem.', 'Agora confira pra quem vai o dinheiro.'] : r.nivel === 'alto' ? ['Não pague ainda.', r.motivo || 'Os números deste boleto não fecham.'] : ['Confira de novo.', 'Falta ou sobra número neste boleto.'];
  if (r.tipo === 'pix') return r.nivel === 'confere' ? ['O código está inteiro.', 'Agora confira pra quem vai o dinheiro.'] : r.nivel === 'alto' ? ['Não pague.', r.motivo || 'Este Pix tem coisa errada.'] : ['Confira de novo.', 'O código do Pix chegou incompleto.'];
  if (r.nivel === 'alto') return ['Tem tudo de golpe.', r.familia && r.familia !== 'geral' ? `Parece o golpe “${nomeFamilia(r.familia).toLowerCase()}”.` : 'Não clique, não pague e não responda.'];
  if (r.nivel === 'medio') return ['Desconfie.', 'Tem coisa estranha aí. Confirme antes de fazer qualquer coisa.'];
  return ['Não achei nada suspeito.', 'Isso não é garantia. Se pedir dinheiro, senha ou código, confirme por outro caminho.'];
}

// a mensagem, com cada sinal pintado de amarelo
function prova(r) {
  const cx = el('p.texto-prova'), S = (r.sinais || []).filter(s => s.i != null && s.f > s.i), pontos = [...new Set([0, r.texto?.length || 0, ...S.flatMap(s => [s.i, s.f])])].sort((a, b) => a - b), t = (r.texto || '').replace(/R\$ (?=\d)/g, 'R$\u00a0');
  for (let k = 0; k < pontos.length - 1; k++) { const a = pontos[k], b = pontos[k + 1], dono = S.findIndex(s => s.i <= a && s.f >= b), p = t.slice(a, b); if (dono < 0) cx.append(p); else { const u = cx.lastChild; if (u?.dataset?.s === String(dono)) u.append(p); else cx.append(el('mark', { 'data-s': dono }, p)); } }
  return cx;
}
const forca = p => p >= 5 ? 'f3' : p >= 3 ? 'f2' : 'f1';
const minip = c => el('span.minip.' + c, { 'aria-hidden': 'true' });

export function monta(r, { foto, refaz, corrige }) {
  const cx = $('#folha-r'), [t, s] = titulo(r), blocos = []; $('#v-t').textContent = t; $('#v-s').textContent = s;
  /* a mensagem conferida */
  if (r.tipo === 'mensagem' || r.tipo === 'link') {
    const pv = prova(r), art = el('article.prova', { class: r.nivel }, foto && el('img', { src: foto, alt: 'Print que você mandou' }), pv, el('i.feixe', { 'aria-hidden': 'true' }), r.nivel === 'alto' && el('i.fita', { 'aria-hidden': 'true' }), el('button.link', { onclick: corrige }, foto ? 'Li errado? Corrigir o texto' : 'Mudar o texto')); blocos.push(art);
    const vistos = new Set(), S = r.sinais.filter(x => { const k = x.titulo; if (vistos.has(k)) return false; vistos.add(k); return true; });
    if (S.length && r.nivel !== 'baixo') blocos.push(el('section.bloco', {}, el('h3', {}, r.nivel === 'alto' ? 'O que entregou' : 'O que está estranho'), el('ul.sinais', {}, S.map(x => { const i = r.sinais.indexOf(x), m = x.i != null; return el('li', {}, minip(forca(x.peso)), el('div', {}, m ? el('button.ver', { onclick: () => mostraMarca(i) }, x.titulo) : el('b', {}, x.titulo), el('p', {}, x.porque))); }))));
    else if (S.length) blocos.push(el('section.bloco', {}, el('h3', {}, 'Só um detalhe'), el('ul.sinais', {}, S.map(x => el('li', {}, minip('f1'), el('div', {}, el('b', {}, x.titulo), el('p', {}, x.porque)))))));
    const passos = r.nivel === 'baixo' ? ['Pediu dinheiro, senha ou código? Confirme por ligação, num número que você já tinha.', 'Tem link? Prefira abrir o app ou digitar o endereço oficial.', 'Ficou com a pulga atrás da orelha? Mostre pra alguém antes de responder.'] : passosDe(r.familia);
    blocos.push(rota(r.nivel === 'baixo' ? 'Antes de responder' : 'Faça agora', passos));
  } else if (r.tipo === 'boleto') blocos.push(...boleto(r, corrige)); else if (r.tipo === 'pix') blocos.push(...pix(r, corrige));
  /* saídas */
  const msg = resumo(r, t);
  blocos.push(el('div.saidas', {},
    r.nivel !== 'baixo' && el('a.bt', { href: 'https://wa.me/?text=' + encodeURIComponent(msg), target: '_blank', rel: 'noopener' }, ic('zap'), 'Avisar alguém'),
    el('button.bt.branco', { onclick: refaz }, ic('lupa'), 'Conferir outra'), el('button.bt.perigo', { onclick: () => escolheCaso() }, ic('alerta'), 'Já cliquei ou paguei')));
  cx.replaceChildren(...blocos); const fita = $('.fita', cx); if (fita) anima(fita, { x: '-125%' }, { duration: 0 }); return cx;
}
const rota = (t, passos) => el('section.rota', {}, el('h3', {}, t), el('ol', {}, passos.map(p => el('li', {}, p))));
function resumo(r, t) { const s = (r.sinais || []).slice(0, 3).map(x => '• ' + x.titulo).join('\n'), alvo = r.tipo === 'boleto' ? 'um boleto' : r.tipo === 'pix' ? 'um Pix' : r.tipo === 'link' ? 'um link' : 'uma mensagem'; return `Conferi ${alvo} que chegou aqui e o resultado foi: ${t}\n${s ? s + '\n' : ''}\nSe chegar aí também, não clique e não pague. Dá pra conferir aqui: ${ENDERECO}`; }

function mostraMarca(i) { const m = $(`#folha-r mark[data-s="${i}"]`); if (!m) return; m.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' }); setTimeout(() => anima(m, { scale: [1, 1.12, 1], backgroundColor: ['#ffc60b', '#ff8a1c', '#ffc60b'] }, { duration: .8 }), calmo ? 0 : 420); toque(); }

/* ---------- raio-x ---------- */
const tabela = l => el('dl.raio', {}, l.filter(Boolean).map(([k, v, c]) => el('div', { class: c || '' }, el('dt', {}, k), el('dd', {}, v))));
// a pergunta que decide: quem recebe é quem devia?
const pergunta = (t, sim, nao, aoSim, aoNao) => { const q = el('section.pergunta', {}, el('h3', {}, t), el('div.par', {}, el('button.bt.branco', { onclick: () => { toque(); aoSim(q); } }, ic('check'), sim), el('button.bt.branco', { onclick: () => { toque([20, 40, 20]); aoNao(); } }, ic('x'), nao))); return q; };
const troca = (q, ...n) => { q.replaceChildren(...n); anima(q, { scale: [.97, 1], opacity: [.3, 1] }, PULO); };
let recusa = () => {}; export const aoRecusar = f => { recusa = f; };

function boleto(r, corrige) {
  const b = r.boleto; if (!b || r.invalido) return [el('section.bloco', {}, el('h3', {}, 'O que veio'), el('p.codigo', {}, r.texto || b?.linha || ''), el('p', {}, r.sinais?.[0]?.porque || 'Um boleto tem 47 ou 48 números. Copie de novo, inteiro, direto do documento.'), el('button.link', { onclick: corrige }, 'Corrigir o número'))];
  const quem = b.banco || (b.codigo ? 'banco ' + b.codigo : b.segmento), venc = b.vence && b.vence.toLocaleDateString('pt-BR'), passou = b.vence && b.vence < new Date(new Date().toDateString());
  const X = el('section.bloco', {}, el('h3', {}, 'Raio-x do boleto'), tabela([[b.tipo === 'banco' ? 'Banco' : 'Tipo de conta', quem, 'gr'], b.valor && ['Valor', reais(b.valor), 'gr'], venc && ['Vencimento', venc + (passou ? ' (já passou)' : '')], ['Código', linhaBonita(b.linha), 'cod']]), r.nivel !== 'alto' && el('button.link', { onclick: async () => aviso(await copia(b.linha) ? 'Código copiado.' : 'Não consegui copiar.') }, 'Copiar o código'));
  if (r.nivel === 'alto') return [X, el('section.bloco', {}, el('h3', {}, 'O que entregou'), el('ul.sinais', {}, r.sinais.map(x => el('li', {}, minip(forca(x.peso)), el('div', {}, el('b', {}, x.titulo), el('p', {}, x.porque)))))), rota('Faça agora', ['Não pague por este código.', 'Baixe a segunda via no app ou no site oficial da empresa, digitando o endereço.', 'Se veio por e-mail ou mensagem, avise a empresa.'])];
  if (b.tipo !== 'banco') return [X, rota('Antes de confirmar', ['Veja se o valor é o mesmo da conta.', 'No app do banco, leia o nome de quem recebe. Tem que ser a empresa ou o órgão da conta.', 'Nome de pessoa ou de empresa desconhecida? Não confirme.'])];
  return [X, pergunta(`O papel mostra o logotipo do ${quem}?`, 'Mostra', 'É de outro banco', q => troca(q, el('h3', {}, 'Certo. Falta um passo.'), el('p', {}, 'Cole o código no app do seu banco e, antes de confirmar, leia o nome de quem recebe. Tem que ser a empresa que você está pagando.')), () => recusa({ ...r, nivel: 'alto', motivo: `O código é do ${quem}, mas o papel mostra outro banco.`, sinais: [{ peso: 6, titulo: 'O banco do código não é o do papel', porque: 'Quem adultera boleto troca os números e esquece o logotipo. É o sinal mais comum de boleto falso.' }] }))];
}
function pix(r, corrige) {
  const p = r.pix; if (!p || r.invalido || p.quebrado) return [el('section.bloco', {}, el('h3', {}, 'O que veio'), el('p.codigo', {}, (r.texto || '').slice(0, 400)), el('p', {}, r.sinais?.[0]?.porque || 'O código chegou cortado. Copie de novo, inteiro.'), el('button.link', { onclick: corrige }, 'Corrigir o código'))];
  const nome = p.nome || 'sem nome', X = el('section.bloco', {}, el('h3', {}, 'Raio-x do Pix'), tabela([['Quem recebe', nome, 'gr'], p.valor != null && ['Valor', reais(p.valor), 'gr'], p.cidade && ['Cidade', p.cidade], p.chave ? [/^chave/.test(p.tipoChave) ? 'Chave aleatória' : 'Chave (' + p.tipoChave + ')', escondeChave(p.chave, p.tipoChave), 'cod'] : ['Tipo', 'Cobrança gerada na hora, a chave não aparece'], p.recado && ['Recado', p.recado], p.automatico && ['Atenção', 'Este código também liga o Pix Automático: vai cobrar de novo todo mês']]));
  const S = r.sinais?.length ? el('section.bloco', {}, el('h3', {}, r.nivel === 'alto' ? 'O que entregou' : 'Repare nisso'), el('ul.sinais', {}, r.sinais.map(x => el('li', {}, minip(forca(x.peso)), el('div', {}, el('b', {}, x.titulo), el('p', {}, x.porque)))))) : '';
  if (r.nivel === 'alto') return [X, S, rota('Faça agora', ['Não pague.', 'Peça os dados de novo por um telefone que você já tinha.', 'Se insistirem ou apressarem, é golpe.'])].filter(Boolean);
  return [X, S, pergunta(`Você queria pagar ${nome}?`, 'Queria', 'Não é quem eu esperava', q => troca(q, el('h3', {}, 'Certo. Falta um passo.'), el('p', {}, `Na tela do banco, antes da senha, o nome tem que aparecer igual: ${nome}. Se vier outro nome, cancele.`)), () => recusa({ ...r, nivel: 'alto', motivo: `O dinheiro iria pra ${nome}, que não é quem você esperava.`, sinais: [{ peso: 6, titulo: 'O nome de quem recebe é outro', porque: 'No Pix, o nome não mente. Se não é a pessoa ou a loja, o dinheiro vai pra conta de um golpista.' }] }))].filter(Boolean);
}

/* ---------- a varredura e a chegada da resposta ---------- */
export async function varre() { // o farol passa e vai pintando o que é suspeito
  const p = $('#folha-r .prova'); if (!p) return espera(500); const f = $('.feixe', p), M = $$('mark', p), H = p.offsetHeight, D = Math.min(1.7, .8 + H / 700);
  anima(M, { backgroundSize: '0% 100%' }, { duration: 0 }); anima(f, { y: [-140, H + 40], opacity: [0, 1, 1, 0] }, { duration: D, ease: 'linear' });
  M.forEach(m => anima(m, { backgroundSize: ['0% 100%', '100% 100%'] }, { duration: .28, delay: calmo ? 0 : D * Math.min(1, Math.max(0, (m.offsetTop + 60) / (H + 180))) })); await espera(D * 1000 + 60);
}
export function chega() {
  const fita = $('#folha-r .fita'); if (fita) anima(fita, { x: ['-125%', '0%'] }, { type: 'spring', stiffness: 170, damping: 21, delay: .25 });
  const b = [...$('#folha-r').children].filter(x => !x.classList.contains('prova')); anima(b, { opacity: [0, 1], y: [46, 0] }, { ...MOLA, delay: stagger(.08, { startDelay: .2 }) });
  $$('#folha-r .sinais li').forEach((li, k) => anima($('.minip', li), { rotateY: [180, 0], scale: [.4, 1] }, { ...PULO, delay: .4 + k * .08 }));
}
