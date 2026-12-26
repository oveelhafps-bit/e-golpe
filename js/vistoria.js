// A vistoria: dezenas de testes nossos no endereço e no texto, um por um, com placar. Nada sai do aparelho e o site suspeito não é aberto.
import { el, $, $$, ic, anima, depois, calmo, espera, stagger, MOLA, PULO, SAI, toque } from './ui.js';
import { animate } from '../vendor/motion.js';
import { CHUTADO, QUANTOS, TLD_RUIM } from './links.js';

const PAIS = { yt: 'Mayotte', cc: 'Ilhas Cocos', tk: 'Tokelau', ml: 'Mali', ga: 'Gabão', cf: 'República Centro-Africana', gq: 'Guiné Equatorial', pw: 'Palau', ws: 'Samoa', la: 'Laos', vc: 'São Vicente', ru: 'Rússia', cn: 'China', su: 'antiga União Soviética', me: 'Montenegro', io: 'Oceano Índico', ly: 'Líbia', to: 'Tonga', sh: 'Santa Helena', gg: 'Guernsey', im: 'Ilha de Man', nz: 'Nova Zelândia', vn: 'Vietnã', id: 'Indonésia', in: 'Índia', ng: 'Nigéria', ph: 'Filipinas', pk: 'Paquistão', bd: 'Bangladesh', us: 'Estados Unidos', uk: 'Reino Unido', pt: 'Portugal', es: 'Espanha', fr: 'França', de: 'Alemanha', it: 'Itália', eu: 'União Europeia', ch: 'Suíça', nl: 'Holanda', pl: 'Polônia', tv: 'Tuvalu', fm: 'Micronésia', am: 'Armênia', ai: 'Anguilla', gd: 'Granada', gy: 'Guiana', at: 'Áustria', st: 'São Tomé', cx: 'Ilha Christmas', nu: 'Niue', be: 'Bélgica', jp: 'Japão', kr: 'Coreia do Sul', hk: 'Hong Kong', tw: 'Taiwan', sg: 'Singapura', my: 'Malásia', th: 'Tailândia', ar: 'Argentina', cl: 'Chile', co: 'Colômbia', mx: 'México', pe: 'Peru', uy: 'Uruguai', py: 'Paraguai', ke: 'Quênia', za: 'África do Sul', gh: 'Gana', ma: 'Marrocos', eg: 'Egito', tr: 'Turquia', ir: 'Irã', sa: 'Arábia Saudita', ae: 'Emirados Árabes', il: 'Israel', kz: 'Cazaquistão', ua: 'Ucrânia', by: 'Belarus', se: 'Suécia', no: 'Noruega', fi: 'Finlândia', dk: 'Dinamarca', gl: 'Groenlândia', is: 'Islândia', ie: 'Irlanda', gr: 'Grécia', cz: 'Tchéquia', hu: 'Hungria', ro: 'Romênia', bg: 'Bulgária', lt: 'Lituânia', lv: 'Letônia', ee: 'Estônia', ge: 'Geórgia', az: 'Azerbaijão', mn: 'Mongólia', np: 'Nepal', lk: 'Sri Lanka', kh: 'Camboja', mm: 'Mianmar', au: 'Austrália', ca: 'Canadá', br: 'Brasil' };
const tem = (l, re) => l.sinais.find(s => re.test(s.titulo));

/* cada teste devolve [nome, passou?, o que achou]. null = não se aplica, e não entra na conta */
function doLink(l) {
  let u; try { u = new URL(/^https?:/i.test(l.texto) ? l.texto : 'https://' + l.texto); } catch { return []; }
  const serio = l.oficial || l.conhecido, cam = u.pathname.split('/').filter(Boolean), fim = l.final, busca = decodeURIComponent(u.search || ''), marca = tem(l, /^Finge ser/), nome = l.dominio.replace(/\.(?:com|net|org|gov)?\.?br$|\.[a-z]+$/, ''), cod = cam.find(c => CHUTADO.test(c)), esquema = /^https?:/i.exec(l.texto)?.[0].toLowerCase();
  return [
    ['Dono do site', !!serio, l.oficial ? (l.oficial === 'um banco' ? 'É site de banco.' : `É o site oficial: ${l.oficial}.`) : l.conhecido ? 'É site conhecido.' : l.conversa ? 'O aplicativo é sério, mas do outro lado pode ser qualquer pessoa.' : `Não está entre os ${QUANTOS} sites que eu conheço. Ninguém responde por ele.`],
    ['Marca imitada', !marca, marca ? marca.porque : 'Não usa nome de empresa conhecida.'],
    ['Final do endereço', serio || !(TLD_RUIM.has(fim) || (fim.length === 2 && !['br', 'io', 'ai', 'me', 'tv', 'co', 'us', 'pt', 'uk', 'eu'].includes(fim))), PAIS[fim] && fim !== 'br' ? `Termina em .${fim}, que é de ${PAIS[fim]}. Empresa daqui usa .br ou .com.` : TLD_RUIM.has(fim) ? `.${fim} custa centavos e é trocado todo dia por quem aplica golpe.` : `Termina em .${fim}, comum.`],
    ['Link escondido', !l.curto, l.curto ? 'É encurtado: não dá pra saber aonde leva antes de abrir.' : 'Mostra pra onde vai.'],
    ['Palavra de isca', !tem(l, /isca|parecer oficial/), tem(l, /isca|parecer oficial/)?.porque || 'Nenhuma no endereço.'],
    ['Assunto do site', !l.tema && !tem(l, /promete dinheiro/), l.tema === 'cripto' ? 'O nome fala de cripto e não é corretora conhecida.' : l.tema === 'aposta' ? 'É de aposta e não termina em .bet.br, o final dos autorizados.' : tem(l, /promete dinheiro/)?.porque || 'O nome não fala de cripto, aposta nem ganho.'],
    ['Código sem sentido', serio || !cod, cod ? `“${cod}” não é nome de página. Código assim esconde o destino e conta quem clicou.` : 'O endereço dá pra ler.'],
    ['Convite com comissão', !tem(l, /indicação/), tem(l, /indicação/)?.porque || 'Não tem código de indicação.'],
    ['Página de graça', !l.graca, l.graca ? 'Qualquer um cria uma dessas em minutos, sem se identificar.' : 'Tem endereço próprio.'],
    ['Nome enfeitado', serio || !((nome.match(/-/g) || []).length > 1 || nome.length > 24 || /\d{3,}/.test(nome)), (nome.match(/-/g) || []).length > 1 ? 'Cheio de tracinho, pra parecer oficial.' : nome.length > 24 ? 'Comprido demais. Empresa usa nome curto.' : /\d{3,}/.test(nome) ? 'Tem número no meio do nome, sinal de endereço feito em série.' : 'Nome normal.'],
    ['Nome falso na frente', !(l.host.split('.').length > 3 && !/\.br$/.test(l.host) && /\b(?:com|gov|org|net)\b/.test(l.host.split('.').slice(0, -2).join('.'))), 'O que vale é o final do endereço, não o começo.'],
    ['Programa escondido', !tem(l, /baixa um programa/), tem(l, /baixa um programa/)?.porque || 'Não baixa nada pelo endereço.'],
    ['Letra trocada', serio || (!tem(l, /Letras trocadas/) && !/[a-z][01345][a-z]/.test(nome)), tem(l, /Letras trocadas/)?.porque || (/[a-z][01345][a-z]/.test(nome) ? 'Tem número no lugar de letra, pra enganar o olho.' : 'As letras são normais.')],
    ['Endereço em número', !tem(l, /só número/), tem(l, /só número/)?.porque || 'Usa nome, não número.'],
    ['Truque do @', !tem(l, /@/), tem(l, /@/)?.porque || 'Não tem.'],
    ['Desvio no meio', !/(?:url|link|redirect|goto|next|dest)=\s*(?:https?|\/\/|www)/i.test(busca), 'Passa por um site pra te jogar em outro.'],
    ['Seus dados no link', !/\b(?:cpf|email|e-mail|nome|name|phone|fone|telefone|celular)=[^&]{4,}/i.test(busca), 'Já vem com dado seu dentro. Quem mandou sabe quem você é.'],
    esquema && ['Cadeado', esquema === 'https:', esquema === 'https:' ? 'Tem. Mas golpista também usa: cadeado não prova nada.' : 'Não tem. O que você digitar vai aberto.'],
    ['Porta estranha', !u.port, `Usa a porta ${u.port}, coisa de site improvisado.`],
  ].filter(Boolean);
}
const ACENTO = /\b(?:voces?|nao|usuarios?|codigos?|numeros?|lancar|lancamento|informacao|informacoes|promocao|promocoes|atencao|tambem|servicos?|beneficios?|cartao|transacao|seguranca|bonus|gratis|premios?|proximo|disponivel|valido|confirmacao|solicitacao|atualizacao|regularizacao|pendencia|salario|remuneracao|horario|esta (?:pront\w|disponivel|suspens\w|bloquead\w|liberad\w|pendente))\b/;
function doTexto(r) {
  const f = r.fatos; if (!f) return []; const cru = r.texto, s = id => f[id];
  const assunto = f.cripto || f.investe_isca || f.clube ? 'Fala de cripto ou investimento, o assunto preferido de quem dá golpe.' : f.vaga_remota || f.vaga || f.renda_dia ? 'Fala de vaga ou renda, sem você ter procurado.' : f.premio ? 'Fala de prêmio que você não esperava.' : f.emprestimo ? 'Fala de empréstimo fácil.' : f.beneficio ? 'Fala de dinheiro a receber.' : f.jogo ? 'Fala de aposta.' : f.coisa_presa || f.taxa ? 'Fala de encomenda ou taxa.' : f.numero_novo ? 'Fala de número novo.' : f.transacao || f.banco ? 'Fala de banco ou compra.' : f.processo ? 'Fala de processo.' : '';
  const errados = /[áéíóúâêôãõç]/i.test(cru) ? [] : [...new Set((cru.toLowerCase().match(new RegExp(ACENTO.source, 'g')) || []))];
  return [
    ['Assunto da mensagem', !assunto, assunto || 'Assunto comum.'],
    ['Convite', !(s('convite') || s('clica') || s('chama_fora')), s('convite') || s('clica') || s('chama_fora') ? 'Quer que você entre, clique ou chame.' : 'Não te chama pra lugar nenhum.'],
    ['Contato por fora', !(s('contato_fora') || s('fone') || s('liga')), s('contato_fora') || s('fone') || s('liga') ? 'Manda você falar em outro número ou aplicativo, onde ninguém fiscaliza.' : 'Não passa outro contato.'],
    ['Pedido', !(s('pede_dinheiro') || s('pede_codigo') || s('pede_senha') || s('pede_dados') || s('instala')), s('pede_codigo') || s('pede_senha') ? 'Pede senha ou código.' : s('pede_dinheiro') ? 'Pede dinheiro.' : s('pede_dados') ? 'Pede seus dados.' : s('instala') ? 'Pede pra instalar.' : 'Não pede dinheiro, senha nem dado.'],
    ['Promessa', !(s('lucro_isca') || s('ganho_dia') || s('renda_dia') || s('garantia') || s('multiplica') || s('premio') || s('isca_ganho')), s('lucro_isca') || s('ganho_dia') || s('renda_dia') || s('multiplica') || s('garantia') ? 'Promete ganho.' : s('premio') || s('isca_ganho') ? 'Promete vantagem.' : 'Não promete nada.'],
    ['Pressa e medo', !(s('pressa') || s('ameaca') || s('isca_medo') || s('segredo')), s('segredo') ? 'Pede segredo.' : s('ameaca') || s('isca_medo') ? 'Assusta pra você agir sem pensar.' : s('pressa') ? 'Dá prazo curto pra você não conferir.' : 'Sem pressa nem ameaça.'],
    ['Pra quem escreveu', !s('massa'), s('massa') ? 'Não usa o seu nome: é texto igual pra todo mundo.' : 'Não parece disparo.'],
    ['Escrita', !errados.length && !s('gringa'), s('gringa') ? 'Está em outra língua: disparo feito pro mundo todo.' : errados.length ? `Sem acento (${errados.slice(0, 3).join(', ')}): costuma sair de disparador automático.` : 'Texto normal.'],
    r.quem && ['Quem mandou', r.quem.tipo === 'celular' ? false : r.quem.tipo === 'curto' ? null : false, r.quem.tipo === 'email' ? `Um e-mail qualquer: ${r.quem.texto}` : r.quem.tipo === 'fora' ? `Número ${r.quem.pais || 'de outro país'}.` : 'Número que não está na sua agenda.'],
  ].filter(x => x && x[1] != null);
}
export function vistoria(r) {
  const L = (r.links || []).filter(l => !l.marcador && l.texto), l = L.sort((a, b) => b.peso - a.peso)[0] || null, T = [...(l ? doLink(l) : []), ...doTexto(r)].map(([nome, ok, achou]) => ({ nome, ok: !!ok, achou }));
  return { link: l, testes: T, ruins: T.filter(t => !t.ok), bons: T.filter(t => t.ok) };
}

/* ---------- na tela: placa do carro, velocímetro e a lista ---------- */
const VELO = `<svg viewBox="0 0 240 134" aria-hidden="true"><g fill="none" stroke-width="20"><path d="M24 120A96 96 0 0 1 72 36.900" stroke="#0a7d47"/><path d="M75.800 34.800A96 96 0 0 1 164.200 34.800" stroke="#ffc60b"/><path d="M168 36.900A96 96 0 0 1 216 120" stroke="#c9152a"/></g><g stroke="#17150f" stroke-width="3" stroke-linecap="round">${Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1 - i / 12), c = Math.cos(a), s = Math.sin(a), k = i % 3 ? 74 : 68; return `<path d="M${(120 + c * k).toFixed(1)} ${(120 - s * k).toFixed(1)}L${(120 + c * 80).toFixed(1)} ${(120 - s * 80).toFixed(1)}"/>`; }).join('')}</g><g class="agulha"><path d="M115.500 120L119 38q1-3 2 0l3.500 82z" fill="#17150f"/></g><circle cx="120" cy="120" r="11" fill="#17150f"/><circle cx="120" cy="120" r="4" fill="#fff"/></svg>`;
const linha = (t, ruim) => el('li', { class: ruim ? 'ruim' : 'bom' }, el('i', { 'aria-hidden': 'true' }, ic(ruim ? 'x' : 'check')), el('div', {}, el('b', {}, t.nome), el('span', {}, t.achou)));
export function cartaoVistoria(r) {
  const v = vistoria(r); if (v.testes.length < 5) return null;
  const { link: l, ruins, bons } = v, tot = v.testes.length, pais = l && (PAIS[l.final] || (TLD_RUIM.has(l.final) ? 'Sem país' : 'Internacional')), resto = l ? l.texto.replace(/^https?:\/\//i, '').replace(/^www\./i, '').slice(l.host.replace(/^www\./, '').length).replace(/^\/$/, '') : '';
  const n = el('b', {}, '0'), agora = el('p.agora', { 'aria-hidden': 'true' }), velo = el('div.velo', { html: VELO }), LR = el('ul.testes', {}, ruins.map(t => linha(t, true))), LB = el('ul.testes', { hidden: true }, bons.map(t => linha(t)));
  const abre = bons.length > 0 && el('button.link.abre-bons', { 'aria-expanded': 'false', onclick: () => { const ab = LB.hidden; abre.setAttribute('aria-expanded', ab); abre.textContent = ab ? 'Esconder os que passaram' : rotB; if (ab) { LB.hidden = false; anima(LB, { height: [0, LB.scrollHeight], opacity: [0, 1] }, MOLA).finished.then(() => { LB.style.height = ''; }); } else depois(anima(LB, { height: [LB.offsetHeight, 0], opacity: 0 }, SAI), () => { LB.hidden = true; LB.style.height = LB.style.opacity = ''; }); toque(8); } }), rotB = `Ver os ${bons.length} que passaram`; if (abre) abre.textContent = rotB;
  const cx = el('section.bloco.vistoria', { 'aria-label': 'Vistoria' }, el('h3', {}, l ? 'Vistoria do link' : 'Vistoria da mensagem'),
    l && el('div.chapa', { class: l.dominio.length > 17 ? 'longa' : '' }, el('span', {}, pais), el('b', {}, l.host.replace(/^www\./, '')), resto && el('small', {}, resto)),
    velo, el('p.placar', { role: 'status' }, n, el('span', {}, `de ${tot} testes ${ruins.length === 1 ? 'reprovou' : 'reprovaram'}`)), agora, LR, abre, LB, el('p.nota-v', {}, l ? 'Tudo conferido aqui no seu celular. O site não foi aberto.' : 'Tudo conferido aqui no seu celular.'));
  const alvo = r.nivel === 'alto' ? Math.max(.8, Math.min(.96, .62 + ruins.length / tot)) : r.nivel === 'medio' ? Math.max(.4, Math.min(.63, .3 + ruins.length / tot)) : Math.min(.26, .06 + ruins.length / tot), ag = $('.agulha', velo);
  const gira = x => { ag.style.transform = `rotate(${-90 + x * 180}deg)`; }; gira(0);
  if (calmo) { gira(alvo); n.textContent = ruins.length; return cx; }
  LR.hidden = true; if (abre) abre.hidden = true; let foi = false;
  new IntersectionObserver(async ([e], o) => { // os testes correm um por um, a agulha sobe, e a lista cai
    if (!e.isIntersecting || foi) return; foi = true; o.disconnect(); let k = 0, i = 0; const passo = Math.max(28, 1100 / tot);
    for (const t of v.testes) { i++; agora.textContent = t.nome; if (!t.ok) { n.textContent = ++k; anima(n, { scale: [1.35, 1] }, PULO); toque(6); } gira(alvo * (i / tot) * .82 + (i % 2 ? .02 : 0)); await espera(passo); }
    agora.remove(); animate(alvo * .82, alvo, { type: 'spring', stiffness: 90, damping: 6, onUpdate: gira }); toque([18, 30, 18]);
    LR.hidden = false; if (abre) abre.hidden = false; anima(LR.children, { opacity: [0, 1], x: [-26, 0] }, { ...MOLA, delay: stagger(.045) }); anima($$('i', LR), { scale: [0, 1], rotate: [-90, 0] }, { ...PULO, delay: stagger(.045) });
  }, { threshold: .25 }).observe(velo);
  return cx;
}
