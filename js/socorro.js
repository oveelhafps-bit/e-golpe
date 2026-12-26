// O que fazer depois que já aconteceu. Prazos e caminhos conferidos nas páginas oficiais em dezembro de 2026.
import { el, ic, folha, anima, stagger, MOLA } from './ui.js';

const BO = 'Registre boletim de ocorrência na delegacia online do seu estado. Leva poucos minutos e o banco costuma pedir.';
const BC = { t: 'Registrar no Banco Central', u: 'https://www.gov.br/pt-br/servicos/registrar-reclamacao-contra-instituicao-supervisionada-pelo-banco-central' }, PROTEGE = { t: 'Ligar o BC Protege+', u: 'https://www.gov.br/pt-br/servicos/proteger-se-com-o-bc-protege' }, REGISTRATO = { t: 'Abrir o Meu BC (Registrato)', u: 'https://www.gov.br/pt-br/temas/meu-bc-servicos-digitais' };
export const CASOS = [
  { id: 'pix', ic: 'giro', t: 'Fiz um Pix', s: 'Dá pra pedir a devolução pelo app',
    p: ['Abra agora o app do seu banco, entre na área Pix e procure o MED, a opção de contestar por golpe. Se não achar, ligue pro banco e peça “MED por fraude”.', 'Você tem até 80 dias, mas não espere: o banco só consegue bloquear o que ainda estiver na conta do golpista.', BO, 'O banco não resolveu? Procure a ouvidoria dele e o Procon, e registre a reclamação no Banco Central.'], l: [BC, { t: 'Guia oficial do MED', u: 'https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Guia_MED.pdf' }] },
  { id: 'boleto', ic: 'boleto', t: 'Paguei um boleto falso', s: 'Cada hora conta',
    p: ['Fale com o seu banco agora, diga que pagou um boleto falso e peça o bloqueio do valor. Boleto demora um pouco pra cair na outra conta.', 'Avise a empresa verdadeira e confirme como pagar a conta certa.', BO, 'Guarde o boleto, o comprovante e a conversa. Não apague nada.'], l: [BC] },
  { id: 'senha', ic: 'escudo', t: 'Passei senha ou código', s: 'Corra pra trocar',
    p: ['Era do banco? Ligue pro número que está atrás do cartão e peça o bloqueio.', 'Era do WhatsApp? Abra o app, toque em “Acessar conta novamente” e use o código que chega por SMS. Assim que você entra, quem estava no seu lugar sai.', 'Troque a senha do e-mail primeiro, depois as outras. Ligue a verificação em duas etapas em tudo.', 'Avise seus contatos: “se pedirem dinheiro no meu nome, não sou eu”.'], l: [{ t: 'Ajuda oficial do WhatsApp', u: 'https://faq.whatsapp.com/1131652977717250/?locale=pt_BR' }] },
  { id: 'app', ic: 'alerta', t: 'Instalei um aplicativo', s: 'Alguém pode estar vendo sua tela',
    p: ['Ponha o celular em modo avião agora. Se não conseguir, desligue.', 'De outro telefone, ligue pro banco no número do cartão e peça o bloqueio da conta.', 'Apague o aplicativo. Na dúvida, restaure o celular de fábrica antes de voltar a usar o banco.', 'Troque as senhas a partir de outro aparelho.', BO], l: [BC] },
  { id: 'cartao', ic: 'colar', t: 'Dei os dados do cartão', s: 'Bloqueie pelo app do banco',
    p: ['Bloqueie o cartão no app do banco e peça outro.', 'Olhe a fatura e conteste o que você não comprou.', 'Pra comprar na internet, use sempre o cartão virtual. Ele troca de número e protege o de verdade.', BO], l: [BC] },
  { id: 'doc', ic: 'gente', t: 'Mandei documento ou selfie', s: 'Podem abrir conta no seu nome',
    p: ['Ligue o BC Protege+, do Banco Central. É grátis e impede que abram conta nova com o seu CPF. Precisa de conta gov.br prata ou ouro, com duas etapas.', 'Veja no Registrato, também do Banco Central, se já apareceu conta, chave Pix ou empréstimo que não é seu.', BO], l: [PROTEGE, REGISTRATO] },
  { id: 'clique', ic: 'link', t: 'Só cliquei no link', s: 'Quase sempre não dá em nada',
    p: ['Feche a página e não digite nada nela.', 'Baixou algum arquivo? Apague sem abrir.', 'Se chegou a colocar senha ou cartão, volte e escolha essa opção.'], l: [] },
];
export function abreCaso(c) {
  const ol = el('ol.passos-r', {}, c.p.map(p => el('li', {}, p))), f = folha(c.t, ol, c.l.length && el('div.opcoes', {}, c.l.map(l => el('a.bt.branco', { href: l.u, target: '_blank', rel: 'noopener' }, l.t))));
  anima([...ol.children], { opacity: [0, 1], x: [-24, 0] }, { ...MOLA, delay: stagger(.07, { startDelay: .15 }) }); return f;
}
export const botaoCaso = (c, antes) => el('button.opcao', { onclick: () => { antes?.(); abreCaso(c); } }, ic(c.ic), el('span', {}, el('b', {}, c.t), el('small', {}, c.s)));
export function escolheCaso() { const f = folha('O que aconteceu?', el('div.opcoes', {}, CASOS.map(c => botaoCaso(c, () => f.fecha())))); return f; }
