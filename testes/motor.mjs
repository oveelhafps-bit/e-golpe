// node testes/motor.mjs  (com -v mostra tudo)
import fs from 'fs';
import { analisa, lerBoleto, lerPix, crc16, olhaLink, vencimento, barraParaLinha } from '../js/motor.js';
const HOJE = new Date(2026, 11, 26), ver = process.argv.includes('-v');
let ok = 0, n = 0; const t = (nome, c, extra = '') => { n++; if (c) ok++; if (!c || ver) console.log(c ? 'ok  ' : 'FALHA', nome, extra); };

/* mensagens de golpe: precisam dar "alto" */
const GOLPE = [
  ['perfil', 'Oi mãe, meu celular caiu na água, esse é meu número novo. Salva aí. Consegue fazer um pix pra mim? Te devolvo amanhã'],
  ['perfil', 'Pai troquei de número, anota esse aqui. To precisando pagar uma conta urgente e o app bloqueou'],
  ['taxa', 'CORREIOS: Sua encomenda foi taxada e está retida na alfândega. Pague a taxa de R$ 47,90 para liberação: correios-taxas.com/br'],
  ['taxa', 'Seu objeto BR123456789 não pôde ser entregue. Regularize o endereço em http://rastreio-objeto.top/correios'],
  ['central', 'ITAU: Compra aprovada no valor de R$ 3.499,00 MAGAZINE LUIZA. Caso não reconheça, ligue imediatamente 0800 591 2345'],
  ['central', 'Bradesco informa: transferencia via pix de R$ 1.980,00 em analise. Se nao foi voce ligue 4003-1234'],
  ['conta', 'Olá, sou do suporte do WhatsApp. Sua conta será desativada. Me informe o código de 6 dígitos que chegou por SMS'],
  ['mao', 'Senhor, para cancelar a transação instale o aplicativo AnyDesk e me passe o número que aparece'],
  ['segura', 'Aqui é do setor de fraude. Precisamos que o senhor transfira o saldo para uma conta segura enquanto investigamos. Não desligue.'],
  ['motoboy', 'Um motoboy do banco vai passar aí para retirar o seu cartão clonado, pode cortar o cartão ao meio'],
  ['premio', 'PARABÉNS! Você foi sorteado e ganhou R$ 5.000 no Pix Premiado. Clique e resgate: bit.ly/3xpix'],
  ['emprego', 'Oi, sou Amanda do RH. Temos vaga de meio período pelo celular, ganhe de R$ 150 a R$ 500 por dia sem experiência. É só curtir vídeos do YouTube'],
  ['investimento', 'Nosso robô de investimento tem lucro garantido de 5% ao dia. Invista R$ 200 e receba R$ 2.000 em 1 hora'],
  ['emprestimo', 'Seu empréstimo de R$ 10.000 foi aprovado mesmo negativado! Para liberar, faça o depósito antecipado do seguro de R$ 350'],
  ['beneficio', 'Você tem R$ 2.847,00 de valores a receber do Banco Central. Consulte e resgate agora: valoresareceber-gov.site'],
  ['governo', 'RECEITA FEDERAL: seu CPF está irregular e será suspenso em 24 horas. Regularize: receita-federal.regularize-cpf.com'],
  ['advogado', 'Boa tarde, aqui é do escritório do Dr. Paulo. Seu processo teve sentença favorável, valor liberado R$ 23.450,00. É preciso pagar as custas via pix hoje'],
  ['devolucao', 'Oi, fiz um pix pra você por engano de 300 reais, pode me devolver? A chave é outra: 11988887777'],
  ['chantagem', 'Tenho seu vídeo íntimo e vou enviar para sua família se não pagar 500 no pix'],
  ['sequestro', 'Estou com seu filho aqui, sequestrado. Se desligar ele vai morrer. Quero o resgate no pix'],
  ['governo', 'DETRAN: sua CNH será suspensa por pendência. Evite o bloqueio e pague a multa com desconto: detran-pagamento.online'],
  ['premio', 'Seus pontos Livelo vencem hoje! Resgate já em www.itau-pontos.vip'],
];
for (const [fam, m] of GOLPE) { const r = analisa(m, HOJE); t(`golpe/${fam}`, r.nivel === 'alto' && (r.familia === fam || ver === null), `[${r.nivel} ${r.total} ${r.familia}] ${m.slice(0, 70)}`); }

/* mensagens normais: não podem dar "alto" */
const NORMAL = [
  ['baixo', 'Oi, tudo bem? Amanhã a reunião é às 10h, consegue vir?'],
  ['medio', 'Seu código de verificação é 482913. Não compartilhe este código com ninguém.'],
  ['baixo', 'iFood: seu pedido saiu para entrega e chega em 15 min.'],
  ['baixo', 'Mãe, chego às 8. Quer que eu leve pão?'],
  ['baixo', 'Nubank: sua fatura fechou em R$ 1.230,45 e vence dia 10. Veja no app.'],
  ['baixo', 'Seu objeto foi postado. Acompanhe em https://rastreamento.correios.com.br'],
  ['baixo', 'Lembrete: consulta com Dra. Paula na quinta às 14h. Responda SIM para confirmar.'],
  ['baixo', 'Boa tarde! O orçamento do portão ficou em R$ 1.850, com prazo de 10 dias. Posso fechar?'],
  ['baixo', 'O boleto do condomínio de janeiro já está disponível no aplicativo.'],
  ['baixo', 'Filho, compra leite quando vier'],
  ['baixo', 'Vivo: sua conta de dezembro no valor de R$ 99,90 vence em 05/01. Consulte em https://www.vivo.com.br/meuvivo'],
  ['baixo', 'Amor, transferi o dinheiro da luz, vê se caiu'],
  ['baixo', 'Promoção de Natal: 20% de desconto em toda a loja até domingo. Venha conferir!'],
  ['baixo', 'O carro ficou pronto, pode vir buscar até as 18h.'],
  ['medio', 'Santander: compra de R$ 89,90 aprovada no cartão final 1234. Se não reconhece, acesse o app Santander.'],
  ['baixo', 'Qual a senha do wifi?'],
  ['baixo', 'Me passa o código do boleto que eu pago hoje'],
  ['baixo', 'Vou transferir o valor do aluguel hoje, tá?'],
  ['baixo', 'Já fiz o pix, confere aí por favor'],
  ['baixo', 'A entrega do material ficou pra sexta, tudo bem?'],
  ['baixo', 'Urgente: a reunião de hoje mudou para as 16h'],
  ['baixo', 'Vaga de estacionamento liberada, pode usar a 32'],
  ['baixo', 'O advogado pediu pra você levar os documentos do processo amanhã'],
  ['baixo', 'Seu exame está pronto. Retire na recepção com documento.'],
  ['medio', 'Oi, aqui é a Júlia, mudei de número, salva esse aí'],
  ['medio', 'Clique aqui e confira o cardápio: bit.ly/cardapio'],
];
for (const [e, m] of NORMAL) { const r = analisa(m, HOJE); t(`normal/${e}`, r.nivel !== 'alto' && (e === 'medio' || r.nivel === 'baixo'), `[${r.nivel} ${r.total}] ${m.slice(0, 70)} ${r.sinais.map(s => s.id || s.titulo).join(',')}`); }

/* links */
for (const [u, e] of [['https://www.itau.com.br/cartoes', 'confere'], ['https://meu.inss.gov.br', 'confere'], ['itau.com.br.seguranca-app.com', 'alto'], ['http://189.22.10.5/bb', 'alto'], ['mercado1ivre.com', 'alto'], ['nubamk.com.br', 'alto'], ['https://bit.ly/abc', 'medio'], ['https://www.padariadoze.com.br', 'medio'], ['correiosbrasil.shop', 'alto'], ['https://pt.wikipedia.org/wiki/Pix', 'baixo'], ['banco.bradesco', 'confere'], ['https://shopee.com.br/produto', 'confere'], ['caixa.gov.br', 'confere'], ['https://www.interativa.com.br', 'medio'], ['https://arquitetura.com.br', 'medio']]) { const r = analisa(u, HOJE); t(`link ${u}`, r.tipo === 'link' && r.nivel === e, `[${r.tipo} ${r.nivel}] ${(r.sinais || []).map(s => s.titulo).join(' | ')}`); }

/* boleto: exemplo público do Santander e da documentação Senior */
const b1 = lerBoleto('23790.55805 90000.087115 24005.846001 7 95860000129562', HOJE);
t('boleto Bradesco', b1.banco === 'Bradesco' && b1.valor === 1295.62 && b1.vence.toDateString() === new Date(2024, 0, 5).toDateString(), JSON.stringify([b1.banco, b1.valor, b1.vence?.toLocaleDateString('pt-BR'), b1.erros]));
const b2 = lerBoleto('34191.09008 72564.898723 32408.290008 1 10010000082831', HOJE);
t('boleto Itaú com dígitos certos', b2.banco === 'Itaú' && b2.valor === 828.31 && b2.erros.length === 0, JSON.stringify([b2.banco, b2.valor, b2.vence?.toLocaleDateString('pt-BR'), b2.erros]));
t('fator reiniciado em 22/02/2025', vencimento('1000', HOJE).toDateString() === new Date(2025, 1, 22).toDateString() && vencimento('9999', new Date(2025, 1, 1)).toDateString() === new Date(2025, 1, 21).toDateString());
t('barra vira linha', barraParaLinha(b2.barra) === b2.linha);
t('boleto adulterado', analisa('34191.09008 72564.898723 32408.290008 1 10010000092831', HOJE).nivel === 'alto');
const conta = '836600000015234500531007211234567891' + '012345678901'; t('conta de consumo é lida', lerBoleto(conta, HOJE)?.segmento === 'Energia elétrica ou gás');

/* Pix */
const monta = (nome, chave, valor, extra = '') => { const c = `0014br.gov.bcb.pix01${String(chave.length).padStart(2, '0')}${chave}`, v = valor ? `54${String(valor.length).padStart(2, '0')}${valor}` : ''; const s = `00020126${String(c.length).padStart(2, '0')}${c}520400005303986${v}5802BR59${String(nome.length).padStart(2, '0')}${nome}6009SAO PAULO62070503***${extra}6304`; return s + crc16(s); };
const EX = '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D';
const p = lerPix(EX); t('Pix do manual do Banco Central', p.crcOk && p.nome === 'Fulano de Tal' && p.tipoChave === 'chave aleatória', JSON.stringify(p));
t('Pix normal confere', analisa(monta('PADARIA DO ZE', '12345678000195', '25.50'), HOJE).nivel === 'confere');
t('Pix de "Correios" em CPF é golpe', analisa(monta('CORREIOS TAXAS', '52998224725', '47.90'), HOJE).nivel === 'alto');
t('Pix alterado é pego', analisa(monta('PADARIA DO ZE', '12345678000195', '25.50').replace('25.50', '95.50'), HOJE).nivel === 'alto');
t('link oficial x falso', olhaLink('https://www.bb.com.br').oficial === 'Banco do Brasil');
/* as frases: golpe tem que ser acusado, conversa normal não pode. Escritas em rodadas, cada uma sem olhar as regras da anterior */
const frases = f => fs.readFileSync(new URL('./frases/' + f, import.meta.url), 'utf8').split('\n').filter(l => l && l[0] !== '#');
const conta2 = (f, quer) => { const L = frases(f), R = L.map(m => analisa(m, HOJE).nivel), certos = R.filter(quer).length; if (ver) L.forEach((m, i) => quer(R[i]) || console.log('      ', R[i], m.slice(0, 110))); return [certos, L.length]; };
for (const [f, min] of [['golpes.txt', .95], ['golpes-2.txt', .95], ['golpes-3.txt', .97], ['contos.txt', 1]]) { const [a, b] = conta2(f, r => r === 'alto'); t(`acusa ${f}`, a / b >= min, `${a} de ${b}`); }
// o OK se conquista: com site desconhecido, cripto ou vaga, nunca sai verde
{ const [a, b] = conta2('golpes-3.txt', r => r !== 'baixo'); t('nenhum golpe sai com OK', a === b, `${a} de ${b}`); }
for (const f of ['normais.txt', 'normais-2.txt', 'normais-3.txt']) { const [a, b] = conta2(f, r => r !== 'alto'); t(`não acusa ${f}`, a === b, `${a} de ${b}`); }
/* endereços: os falsos precisam ser acusados e os sérios não, com a lista e o faro ligados */
import { poeBase, procura } from '../js/base.js'; import { poeFaro } from '../js/faro.js';
const B = new URL('../base/', import.meta.url), le = n => new Uint8Array(fs.readFileSync(new URL(n, B))), info = JSON.parse(fs.readFileSync(new URL('base.json', B))); poeBase(info, le(info.denuncias.arquivo), le(info.visitados.arquivo)); poeFaro(le('faro-1.bin').buffer.slice(0));
const lista = n => fs.readFileSync(new URL('frases/' + n, import.meta.url), 'utf8').trim().split(/\s+/), acusa = h => olhaLink('https://' + h + '/')?.sinais.find(s => s.peso >= 5);
{ const L = lista('enderecos-falsos.txt'), F = L.filter(h => !acusa(h)); t(`endereços falsos: ${L.length - F.length} de ${L.length}`, F.length <= 7, F.join(' ')); }
{ const L = lista('enderecos-serios.txt'), F = L.filter(acusa).map(h => h + ' (' + acusa(h).titulo + ')'); t(`endereços sérios sem acusação: ${L.length - F.length} de ${L.length}`, !F.length, F.join(', ')); }
t('lista: visitados', procura('correios.com.br').visita > 0 && !procura('correios.com.br').tipo); t('lista: endereço inventado não aparece', !procura('zzq-nao-existe-83jd.com.br').tipo && !procura('zzq-nao-existe-83jd.com.br').visita);
t('bet .bet.br está proibida', analisa('https://www.betano.bet.br', HOJE).nivel === 'alto'); t('taxa pra liberar saldo de bet', analisa('Seu saldo na bet foi bloqueado. Pague a taxa de liberação de R$ 89 e receba hoje', HOJE).nivel === 'alto'); t('conversa sobre bet', analisa('perdi 300 reais no tigrinho ontem, nunca mais', HOJE).nivel !== 'alto');

console.log(`${ok}/${n} verificações de golpe`); if (ok < n) process.exitCode = 1;
