// Mostra a resposta: a mensagem marcada, o que entregou, o que fazer e o raio-x de boleto e Pix.
import { el, $, $$, ic, anima, calmo, espera, stagger, MOLA, PULO, SAI, copia, aviso, toque } from './ui.js';
import { nomeFamilia, ordemDe, passosDe, escondeChave, reais } from './motor.js';
import { duvidaDe, O_QUE } from './duvidas.js';
import { escolheCaso } from './socorro.js';
import { cartaoVistoria } from './vistoria.js';
import { cartaz } from './cartaz.js';

const ENDERECO = 'https://oveelhafps-bit.github.io/e-golpe/';
export const placaDe = r => r.nivel === 'alto' ? 'pare' : r.nivel === 'medio' || (r.nivel === 'confere' && r.tipo !== 'link') ? 'atencao' : 'siga';
const linhaBonita = l => l.length === 47 ? l.replace(/^(\d{5})(\d{5})(\d{5})(\d{6})(\d{5})(\d{6})(\d)(\d{14})$/, '$1.$2 $3.$4 $5.$6 $7 $8') : l.replace(/^(\d{11})(\d)(\d{11})(\d)(\d{11})(\d)(\d{11})(\d)$/, '$1-$2 $3-$4 $5-$6 $7-$8');

// o veredito em duas linhas: o que é, e a ordem do que fazer
export function titulo(r) {
  if (r.t) return [r.t, r.s || ''];
  if (r.tipo === 'boleto') return r.nivel === 'confere' ? ['Falta conferir uma coisa.', 'Os números batem. Agora veja pra quem vai o dinheiro.'] : r.nivel === 'alto' ? ['Não pague.', r.motivo || 'Os números deste boleto não fecham.'] : ['Confira de novo.', 'Falta ou sobra número neste boleto.'];
  if (r.tipo === 'pix') return r.nivel === 'confere' ? ['Falta conferir uma coisa.', 'O código está inteiro. Agora veja pra quem vai o dinheiro.'] : r.nivel === 'alto' ? ['É golpe.', r.motivo || 'Este Pix tem coisa errada. Não pague.'] : ['Confira de novo.', 'O código do Pix chegou incompleto.'];
  if (r.nivel === 'alto') return [r.certeza === 'quase' ? 'Quase certeza que é golpe.' : 'É golpe.', r.familia === 'geral' ? ordemDe('geral') : `${nomeFamilia(r.familia)}.\n${ordemDe(r.familia)}`];
  if (r.tipo === 'link') {
    const l = r.link; if (r.nivel === 'confere') return [l.oficial === 'um banco' ? 'É site de banco.' : l.oficial === 'Governo' ? 'É site do governo.' : `É o site oficial. ${l.oficial}.`, 'Pode abrir. Só confira se o endereço continua esse depois que carregar.'];
    if (r.nivel === 'baixo' && l.popular) return ['Não achei nada de errado.', 'Muita gente no Brasil abre esse site. Mesmo assim, confira o endereço antes de pagar.'];
    if (r.nivel === 'baixo') return ['Site conhecido.', 'Pode abrir. Se pedir senha ou cartão, pare e confira de novo.'];
    return l.conversa ? ['Leva pra uma conversa.', 'O link é do aplicativo, mas do outro lado pode ser qualquer pessoa.'] : l.curto ? ['Esse link esconde o site.', 'Não dá pra saber aonde ele leva. Me diga como ele chegou.'] : ['Não conheço esse site.', 'Me diga como ele chegou que eu te respondo.'];
  }
  if (r.familia === 'codigo') return ['Esse código é só seu.', 'Não passe pra ninguém, nem pra quem diz ser do suporte.'];
  if (r.familia === 'curta') return ['Só isso não dá pra saber.', 'Cole mais da conversa, ou responda aqui embaixo.'];
  if (r.nivel === 'medio' && r.familia === 'site') return ['Não clique ainda.', 'Não conheço esse site. Responda uma pergunta que eu te digo.'];
  if (r.nivel === 'medio') return ['Pode ser golpe.', 'Responda uma pergunta que eu te digo.'];
  return ['Não parece golpe.', r.pede ? 'Parece conversa normal. Se for dinheiro, confirme por ligação.' : 'Não vi pedido de dinheiro, senha, código nem clique.'];
}

// a mensagem, com cada sinal pintado de amarelo
export function prova(r) {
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
    const duv = duvidaDe(r); if (duv && r.nivel === 'medio') { const d = decide(r, duv); d.hidden = true; blocos.unshift(d); } // entra por cima quando a placa para
    const vistos = new Set(), S = r.sinais.filter(x => { const k = x.titulo; if (vistos.has(k)) return false; vistos.add(k); return true; });
    if (S.length && (r.nivel === 'alto' || r.nivel === 'medio')) blocos.push(el('section.bloco', {}, el('h3', {}, r.nivel === 'alto' ? 'O que entregou' : 'O que está estranho'), el('ul.sinais', {}, S.map(x => { const i = r.sinais.indexOf(x), m = x.i != null; return el('li', {}, minip(forca(x.peso)), el('div', {}, m ? el('button.ver', { onclick: () => mostraMarca(i) }, x.titulo) : el('b', {}, x.titulo), el('p', {}, x.porque))); }))));
    else if (S.length && r.nivel !== 'siga') blocos.push(el('section.bloco', {}, el('h3', {}, 'Só um detalhe'), el('ul.sinais', {}, S.map(x => el('li', {}, minip('f1'), el('div', {}, el('b', {}, x.titulo), el('p', {}, x.porque)))))));
    const vis = r.nivel !== 'siga' && !r.fim && cartaoVistoria(r); if (vis) blocos.push(vis);
    const passos = r.passos || (r.nivel === 'alto' ? passosDe(r.familia) : r.nivel === 'confere' || (r.tipo === 'link' && r.nivel === 'baixo') ? ['Confira o endereço de novo depois que a página abrir.', 'Senha e cartão, só se foi você que quis entrar.'] : r.nivel === 'medio' && r.familia !== 'curta' && r.tipo !== 'link' ? passosDe(r.familia) : null);
    if (passos) blocos.push(rota(r.nivel === 'alto' ? 'Faça agora' : r.nivel === 'siga' ? 'Só confira' : r.nivel === 'medio' ? 'Enquanto isso' : 'Se for abrir', passos));
    if (duv && r.nivel !== 'medio') { const abre = el('button.bt.branco', { onclick: () => { const d = decide(r, O_QUE); abre.replaceWith(d); anima(d, { opacity: [0, 1], y: [30, 0] }, MOLA); toque(); } }, ic('interroga'), 'Ainda desconfio dela'); blocos.push(abre); }
  } else if (r.tipo === 'boleto') blocos.push(...boleto(r, corrige)); else if (r.tipo === 'pix') blocos.push(...pix(r, corrige));
  /* saídas */
  const msg = resumo(r, t);
  blocos.push(el('div.saidas', {},
    r.nivel === 'alto' && avisa(r, t, s, msg),
    el('button.bt', { class: r.nivel === 'baixo' || r.nivel === 'siga' || (r.nivel === 'confere' && r.tipo === 'link') ? '' : 'branco', onclick: refaz }, ic('lupa'), 'Conferir outra'), r.nivel === 'alto' || r.nivel === 'medio' ? el('button.bt.perigo', { onclick: () => escolheCaso() }, ic('alerta'), 'Já cliquei ou paguei') : el('button.link.ja', { onclick: () => escolheCaso() }, 'Já cliquei ou paguei')));
  cx.replaceChildren(...blocos); const fita = $('.fita', cx); if (fita) anima(fita, { x: '-125%' }, { duration: 0 }); return cx;
}
// avisar vai com a imagem da placa; onde o aparelho não deixa, vai o texto pelo WhatsApp
function avisa(r, t, s, msg) {
  const zap = 'https://wa.me/?text=' + encodeURIComponent(msg), a = el('a.bt', { href: zap, target: '_blank', rel: 'noopener' }, ic('zap'), 'Avisar alguém'); if (!navigator.canShare) return a; let img = null;
  setTimeout(() => cartaz(r, t, s).then(b => { const f = b && new File([b], 'e-golpe.jpg', { type: 'image/jpeg' }); if (f && navigator.canShare({ files: [f] })) img = f; }).catch(() => {}), 2600);
  a.onclick = e => { if (!img) return; e.preventDefault(); navigator.share({ files: [img], text: msg }).catch(x => { if (x?.name !== 'AbortError') open(zap, '_blank', 'noopener'); }); }; return a;
}
const rota = (t, passos) => el('section.rota', {}, el('h3', {}, t), el('ol', {}, passos.map(p => el('li', {}, p))));
function resumo(r, t) { const s = (r.sinais || []).slice(0, 3).map(x => '• ' + x.titulo).join('\n'), alvo = r.tipo === 'boleto' ? 'um boleto' : r.tipo === 'pix' ? 'um Pix' : r.tipo === 'link' ? 'um link' : 'uma mensagem'; return `Conferi ${alvo} que chegou aqui e o resultado foi: ${t}\n${s ? s + '\n' : ''}\nSe chegar aí também, não clique e não pague. Dá pra conferir aqui: ${ENDERECO}`; }

function mostraMarca(i) { const m = $(`#folha-r mark[data-s="${i}"]`); if (!m) return; m.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' }); setTimeout(() => anima(m, { scale: [1, 1.12, 1], backgroundColor: ['#ffc60b', '#ff8a1c', '#ffc60b'] }, { duration: .8 }), calmo ? 0 : 420); toque(); }

/* ---------- raio-x ---------- */
const tabela = l => el('dl.raio', {}, l.filter(Boolean).map(([k, v, c]) => el('div', { class: c || '' }, el('dt', {}, k), el('dd', {}, v))));
// a pergunta que decide: quem recebe é quem devia?
const pergunta = (t, sim, nao, aoSim, aoNao) => { const q = el('section.pergunta', {}, el('h3', {}, t), el('div.par', {}, el('button.bt.branco', { onclick: () => { toque(); aoSim(q); } }, ic('check'), sim), el('button.bt.branco', { onclick: () => { toque([20, 40, 20]); aoNao(); } }, ic('x'), nao))); return q; };
const opcao = (t, i, fn) => { const b = el('button.escolha', { onclick: () => { toque(18); const irmas = [...b.parentElement.children].filter(x => x !== b); b.parentElement.inert = true; b.classList.add('foi'); anima(irmas, { opacity: .25, scale: .97 }, SAI); anima(b, { scale: [1, 1.04, 1] }, PULO); setTimeout(fn, calmo ? 0 : 260); } }, ic(i), el('span', {}, t)); return b; };
// a pergunta que decide. Resposta vira veredito, ou abre a próxima pergunta
function decide(r, d) {
  const q = el('section.pergunta.decide', {}, el('h3', {}, d.q), el('div.escolhas', {}, d.op.map(([t, i, v]) => opcao(t, i, () => v.q ? troca(q, ...decide(r, v).childNodes) : recusa({ ...r, t: undefined, s: undefined, passos: undefined, motivo: undefined, ...v, sinais: v.sinais ? [...v.sinais, ...(r.sinais || []).filter(x => x.i != null && r.nivel !== 'baixo')] : [] }))))); return q;
}
const troca = (q, ...n) => { q.replaceChildren(...n); anima(q, { scale: [.97, 1], opacity: [.3, 1] }, PULO); };
let recusa = () => {}; export const aoRecusar = f => { recusa = f; };

function boleto(r, corrige) {
  const b = r.boleto; if (!b || r.invalido) return [el('section.bloco', {}, el('h3', {}, 'O que veio'), el('p.codigo', {}, r.texto || b?.linha || ''), el('p', {}, r.sinais?.[0]?.porque || 'Um boleto tem 47 ou 48 números. Copie de novo, inteiro, direto do documento.'), el('button.link', { onclick: corrige }, 'Corrigir o número'))];
  const quem = b.banco || (b.codigo ? 'banco ' + b.codigo : b.segmento), venc = b.vence && b.vence.toLocaleDateString('pt-BR'), passou = b.vence && b.vence < new Date(new Date().toDateString());
  const X = el('section.bloco', {}, el('h3', {}, 'Raio-x do boleto'), tabela([[b.tipo === 'banco' ? 'Banco' : 'Tipo de conta', quem, 'gr'], b.valor && ['Valor', reais(b.valor), 'gr'], venc && ['Vencimento', venc + (passou ? ' (já passou)' : '')], ['Código', linhaBonita(b.linha), 'cod']]), r.nivel !== 'alto' && el('button.link', { onclick: async () => aviso(await copia(b.linha) ? 'Código copiado.' : 'Não consegui copiar.') }, 'Copiar o código'));
  if (r.nivel === 'alto') return [X, el('section.bloco', {}, el('h3', {}, 'O que entregou'), el('ul.sinais', {}, r.sinais.map(x => el('li', {}, minip(forca(x.peso)), el('div', {}, el('b', {}, x.titulo), el('p', {}, x.porque)))))), rota('Faça agora', ['Não pague por este código.', 'Baixe a segunda via no app ou no site oficial da empresa, digitando o endereço.', 'Se veio por e-mail ou mensagem, avise a empresa.'])];
  if (r.nivel === 'siga' || r.fim) return [X, rota('Só confira', r.passos)];
  if (b.tipo !== 'banco') return [X, rota('Antes de confirmar', ['Veja se o valor é o mesmo da conta.', 'No app do banco, leia o nome de quem recebe. Tem que ser a empresa ou o órgão da conta.', 'Nome de pessoa ou de empresa desconhecida? Não confirme.'])];
  return [X, pergunta(`O papel mostra o logotipo do ${quem}?`, 'Mostra', 'É de outro banco', () => recusa({ ...r, nivel: 'siga', t: 'Pode seguir.', s: 'No app do banco, leia o nome de quem recebe antes de confirmar.', passos: ['Cole o código no app do seu banco.', 'Leia o nome de quem recebe. Tem que ser a empresa que você está pagando.', 'Apareceu nome de pessoa ou empresa que você não conhece? Cancele.'] }), () => recusa({ ...r, nivel: 'alto', motivo: `O código é do ${quem}, mas o papel mostra outro banco.`, sinais: [{ peso: 6, titulo: 'O banco do código não é o do papel', porque: 'Quem adultera boleto troca os números e esquece o logotipo. É o sinal mais comum de boleto falso.' }] }))];
}
function pix(r, corrige) {
  const p = r.pix; if (!p || r.invalido || p.quebrado) return [el('section.bloco', {}, el('h3', {}, 'O que veio'), el('p.codigo', {}, (r.texto || '').slice(0, 400)), el('p', {}, r.sinais?.[0]?.porque || 'O código chegou cortado. Copie de novo, inteiro.'), el('button.link', { onclick: corrige }, 'Corrigir o código'))];
  const nome = p.nome || 'sem nome', X = el('section.bloco', {}, el('h3', {}, 'Raio-x do Pix'), tabela([['Quem recebe', nome, 'gr'], p.valor != null && ['Valor', reais(p.valor), 'gr'], p.cidade && ['Cidade', p.cidade], p.chave ? [/^chave/.test(p.tipoChave) ? 'Chave aleatória' : 'Chave (' + p.tipoChave + ')', escondeChave(p.chave, p.tipoChave), 'cod'] : ['Tipo', 'Cobrança gerada na hora, a chave não aparece'], p.recado && ['Recado', p.recado], p.automatico && ['Atenção', 'Este código também liga o Pix Automático: vai cobrar de novo todo mês']]));
  const S = r.sinais?.length ? el('section.bloco', {}, el('h3', {}, r.nivel === 'alto' ? 'O que entregou' : 'Repare nisso'), el('ul.sinais', {}, r.sinais.map(x => el('li', {}, minip(forca(x.peso)), el('div', {}, el('b', {}, x.titulo), el('p', {}, x.porque)))))) : '';
  if (r.nivel === 'siga' || r.fim) return [X, rota(r.fim ? 'Faça agora' : 'Só confira', r.passos)];
  if (r.nivel === 'alto') return [X, S, rota('Faça agora', ['Não pague.', 'Peça os dados de novo por um telefone que você já tinha.', 'Se insistirem ou apressarem, é golpe.'])].filter(Boolean);
  return [X, S, pergunta(`Você queria pagar ${nome}?`, 'Queria', 'Não é quem eu esperava', q => troca(q, el('h3', {}, 'Como esse Pix chegou pra você?'), el('div.escolhas', {}, opcao('Peguei na loja ou no site que eu abri', 'sacola', () => recusa({ ...r, nivel: 'siga', t: 'Pode seguir.', s: `Na tela do banco, o nome tem que aparecer igual: ${nome}.`, passos: ['Cole o código no app do seu banco.', `Antes da senha, leia o nome: ${nome}.`, 'Veio outro nome? Cancele.'] })), opcao('Mandaram por mensagem ou e-mail', 'zap', () => recusa({ ...r, nivel: 'medio', t: 'Ligue antes de pagar.', s: 'Pix que chega por mensagem é o jeito mais comum de golpe. Uma ligação resolve.', fim: true, passos: ['Ligue pra pessoa ou empresa num número que você já tinha.', `Pergunte se a chave no nome de ${nome} é dela.`, 'Não conseguiu falar? Não pague ainda.'] })))), () => recusa({ ...r, nivel: 'alto', motivo: `O dinheiro iria pra ${nome}, que não é quem você esperava.`, sinais: [{ peso: 6, titulo: 'O nome de quem recebe é outro', porque: 'No Pix, o nome não mente. Se não é a pessoa ou a loja, o dinheiro vai pra conta de um golpista.' }] }))].filter(Boolean);
}

/* ---------- a varredura e a chegada da resposta ---------- */
export async function varre() { // o farol passa e vai pintando o que é suspeito
  const p = $('#folha-r .prova'); if (!p) return espera(500); const f = $('.feixe', p), M = $$('mark', p), H = p.offsetHeight, D = Math.min(1.3, .55 + H / 900);
  anima(M, { backgroundSize: '0% 100%' }, { duration: 0 }); anima(f, { y: [-140, H + 40], opacity: [0, 1, 1, 0] }, { duration: D, ease: 'linear' });
  M.forEach(m => anima(m, { backgroundSize: ['0% 100%', '100% 100%'] }, { duration: .28, delay: calmo ? 0 : D * Math.min(1, Math.max(0, (m.offsetTop + 60) / (H + 180))) })); await espera(D * 1000 + 60);
}
export function chega() {
  const fita = $('#folha-r .fita'); if (fita) anima(fita, { x: ['-125%', '0%'] }, { type: 'spring', stiffness: 170, damping: 21, delay: .25 });
  const d = $('#folha-r > .decide[hidden]'), pv = $('#folha-r > .prova'); if (d) { d.hidden = false; const h = d.offsetHeight + 14; if (pv) anima(pv, { y: [-h, 0] }, { type: 'spring', stiffness: 190, damping: 24 }); anima($$('.escolha', d), { opacity: [0, 1], x: [-34, 0] }, { ...MOLA, delay: stagger(.06, { startDelay: .18 }) }); }
  const b = [...$('#folha-r').children].filter(x => !x.classList.contains('prova')); anima(b, { opacity: [0, 1], y: [46, 0] }, { ...MOLA, delay: stagger(.08, { startDelay: .2 }) });
  $$('#folha-r .sinais li').forEach((li, k) => anima($('.minip', li), { rotateY: [180, 0], scale: [.4, 1] }, { ...PULO, delay: .4 + k * .08 }));
}
