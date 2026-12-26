// Quando a mensagem sozinha não decide, uma pergunta decide. Cada resposta leva a "é golpe", "tudo certo" ou "não responda ainda".
const trate = s => ({ t: 'Trate como golpe.', s }); // provável, mas quem decide é a resposta da pessoa
const golpe = (familia, titulo, porque, mais = {}) => ({ nivel: 'alto', certeza: 'certo', familia, sinais: [{ peso: 8, titulo, porque }], ...mais });
const certo = (t, s, passos) => ({ nivel: 'siga', t, s, passos });
const calma = (t, s, passos) => ({ nivel: 'medio', t, s, passos, fim: true });

const QUEM = { q: 'Você já falou com essa pessoa por ligação?', op: [
  ['Ainda não', 'x', golpe('perfil', 'Pediu dinheiro e você ainda não ouviu a voz', 'Foto, nome e jeito de escrever qualquer um copia. Até falar com a pessoa, trate como golpe.', trate('Não mande nada antes de falar com a pessoa por ligação.'))],
  ['Já, e era ela mesma', 'check', certo('Pode seguir.', 'Você ouviu a pessoa. Só confira o nome na tela do Pix antes de confirmar.', ['O nome que aparece no banco tem que ser o dela, ou o de quem ela disse.', 'Voz também se imita por computador. Achou estranho? Pergunte algo que só ela sabe.'])],
] };
const CONHECE = { q: 'De que número veio?', op: [
  ['Número que eu não conheço', 'x', calma('Não responda ainda.', 'Não pediu nada, mas é assim que começa. Quem responde vira alvo.', ['Se for alguém conhecido, vai ligar ou se identificar.', 'Se pedir dinheiro, código ou clique, é golpe.', 'Na dúvida, bloqueie. Você não perde nada.'])],
  ['É o contato de sempre', 'check', certo('Tudo certo.', 'Contato conhecido e nenhum pedido. Pode responder.', ['Se do nada pedir dinheiro ou código, ligue antes: a conta dela pode ter sido roubada.'])],
] };
export const O_QUE = { q: 'O que querem de você?', op: [
  ['Dinheiro ou Pix', 'dinheiro', QUEM],
  ['Senha ou código', 'chave', golpe('conta', 'Pediram senha ou código', 'Ninguém de verdade pede isso. Nem banco, nem loja, nem suporte, nem parente.')],
  ['Meus dados ou foto de documento', 'cracha', golpe('dados', 'Pediram seus dados', 'Com CPF, documento e selfie abrem conta e pegam empréstimo no seu nome.', trate('Não mande documento, CPF nem foto. Quem é sério não pede por mensagem.'))],
  ['Que eu clique ou baixe algo', 'link', golpe('site', 'Querem que você clique', 'Link que chega sem você pedir é a porta de entrada. Abra o app ou digite o endereço oficial.', trate('Não clique e não baixe. Procure a mesma coisa no site oficial.'))],
  ['Que eu ligue pra um número', 'tel', golpe('central', 'Querem que você ligue', 'Quem atende é o golpista, mesmo sendo 0800. Use o número atrás do cartão ou do site oficial.', trate('Não ligue pro número da mensagem. Use o do site oficial.'))],
  ['Nada disso', 'nada', CONHECE],
] };
const LINK = { q: 'Como você achou esse link?', op: [
  ['Chegou pra mim', 'x', golpe('site', 'Link que chegou sem você pedir', 'Site desconhecido em mensagem não se abre. Se for verdade, você acha a mesma coisa digitando o endereço oficial.', trate('Site desconhecido que chegou sem você pedir. Não abra.'))],
  ['Um conhecido me mandou', 'gente', calma('Pergunte se foi ele mesmo.', 'Conta de amigo também é roubada, e o primeiro uso é mandar link pros contatos.', ['Ligue ou mande áudio: “foi você que mandou esse link?”', 'Confirmou? Abra, mas não digite senha nem cartão nele.', 'Pediu login, código ou Pix depois de abrir? Feche na hora.'])],
  ['Eu que procurei', 'lupa', calma('Confira a loja antes.', 'Não sei quem é o dono desse site. Dá pra descobrir em dois minutos.', ['Role até o fim da página e procure o CNPJ. Não tem? Saia.', 'Procure o nome da loja no Reclame Aqui.', 'Pague com cartão virtual. Pix e boleto não voltam fácil.'])],
] };
const GRUPO = { q: 'De quem é essa conversa?', op: [
  ['Chegou de quem eu não conheço', 'x', golpe('conversa', 'Convite de desconhecido', 'O link abre conversa com um golpista ou um grupo cheio de gente combinada.', trate('Não entre e não chame. Do outro lado pode ser qualquer um.'))],
  ['Peguei no site da empresa', 'check', calma('Compare o número.', 'Golpista cria WhatsApp com foto e nome de loja.', ['Veja se o número é o mesmo que está no site oficial.', 'Pediu Pix, senha ou código? Pare na hora.', 'Conta comercial de verdade costuma ter o selo azul.'])],
] };
const PORTA = {
  codigo: { q: 'Foi você que pediu esse código?', op: [
    ['Fui eu', 'check', certo('Tudo certo.', 'Use só no app onde você pediu. Se alguém pedir esse código, é golpe.', ['Digite o código só no app ou site que você abriu.', 'Não mande print nem leia em voz alta pra ninguém.'])],
    ['Não pedi nada', 'x', golpe('conta', 'Estão tentando entrar na sua conta', 'Alguém digitou o seu número. Sem o código, não entra. Não passe pra ninguém.')] ] },
  central: { q: 'Essa compra ou acesso aparece no app do banco?', op: [
    ['Não aparece', 'x', golpe('central', 'A compra não existe', 'Inventaram o susto pra você ligar ou clicar.')],
    ['Aparece, mas não fui eu', 'alerta', golpe('central', 'Usaram seu cartão ou sua conta', 'Bloqueie o cartão no app agora e conteste a compra ali mesmo.', { t: 'Bloqueie agora.', s: 'Não é a mensagem que é falsa: usaram o seu cartão. Resolva pelo app, não por ela.', passos: ['Abra o app do banco e bloqueie o cartão.', 'No próprio app, conteste a compra.', 'Ligue pro número atrás do cartão. Nunca pro da mensagem.'] })],
    ['Aparece e fui eu', 'check', certo('Tudo certo.', 'Era só um aviso do banco. Não precisa responder.', ['Não ligue nem clique mesmo assim. Aviso de verdade não pede nada.'])] ] },
  taxa: { q: 'Isso aparece no app da loja ou dos Correios?', op: [
    ['Não vi lá', 'x', golpe('taxa', 'A cobrança só existe na mensagem', 'Se fosse verdade, apareceria no app da loja ou no site dos Correios.')],
    ['Aparece lá', 'check', certo('Resolva por lá.', 'Pague ou corrija só dentro do app ou do site oficial. Não use o link da mensagem.')] ] },
  perfil: { q: 'O que aconteceu quando você ligou pro número antigo?', op: [
    ['Ainda não liguei', 'tel', calma('Ligue antes de salvar.', 'Um minuto de ligação resolve. Até lá, não mande nada.', ['Ligue pro número antigo. Se a pessoa atender, o novo é golpe.', 'Não atendeu? Pergunte pra alguém da família, ou peça chamada de vídeo.', 'Pediu dinheiro ou código? É golpe.'])],
    ['A pessoa atendeu', 'x', golpe('perfil', 'O número antigo continua funcionando', 'Se ela atende no antigo, quem está no novo é outra pessoa.')],
    ['Não atende mais', 'interroga', QUEM] ] },
  aluguel: { q: 'Você já visitou o lugar?', op: [
    ['Ainda não', 'x', golpe('aluguel', 'Querem sinal de um lugar que você não viu', 'As fotos costumam ser roubadas de outro anúncio. O golpista some depois do Pix.')],
    ['Já visitei', 'check', certo('Peça contrato.', 'Você viu o lugar. Agora confira se o nome do Pix é o mesmo do dono, com contrato assinado.')] ] },
  doacao: { q: 'De onde veio esse pedido?', op: [
    ['Grupo ou desconhecido', 'x', golpe('doacao', 'Pedido de ajuda sem ninguém conhecido por trás', 'Usam foto roubada de criança doente. Se quiser ajudar, doe direto pra um hospital ou instituição.')],
    ['Conheço a família', 'check', certo('Confirme e ajude.', 'Ligue pra família e confira se a chave Pix é dela. Corrente copiada costuma trocar a chave.')] ] },
  conversa: CONHECE, curta: O_QUE, investimento: { q: 'Pediram pra você depositar ou indicar gente?', op: [
    ['Pediram', 'x', golpe('investimento', 'Você paga pra poder ganhar', 'Quem entra depois paga quem entrou antes. Uma hora some todo mundo.')],
    ['Só estão falando', 'nada', calma('Fique de fora.', 'Vai virar pedido de depósito. Lucro garantido não existe.', ['Não mande dinheiro, mesmo que pareça pouco.', 'Saia do grupo e bloqueie quem convidou.'])] ] },
};
export function duvidaDe(r) {
  if (r.fim || r.nivel === 'alto' || r.nivel === 'siga') return null;
  if (r.tipo === 'link') return r.nivel !== 'medio' ? null : r.link.conversa ? GRUPO : LINK;
  if (r.pede === 'dinheiro' && !PORTA[r.familia]) return QUEM;
  const soConversa = r.links?.some(l => l.conversa) && !r.links.some(l => !l.conversa && !l.oficial && !l.conhecido);
  return PORTA[r.familia] || (r.familia === 'site' ? (soConversa ? GRUPO : LINK) : O_QUE);
}
