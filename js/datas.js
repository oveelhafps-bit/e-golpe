// O que depende da data. Revisado em 26/12/2026.
// MP 1.394, de 25/09/2026: proibiu as bets no país. Vale até 04/03/2027, se o Congresso não votar antes.
const HOJE = Date.now(), VALE = HOJE < Date.UTC(2027, 2, 5, 3);
export const BET = VALE
  ? { titulo: 'Bet está proibida no Brasil', porque: 'Desde 25 de setembro de 2026 nenhuma bet pode aceitar depósito aqui, nem as que terminavam em .bet.br. Quem ainda oferece está fora da lei.', passo: 'As bets estão proibidas no Brasil desde setembro de 2026. Se der problema, você não tem a quem reclamar.', teste: 'É de aposta, e as bets estão proibidas no Brasil desde setembro de 2026.' }
  : { titulo: 'Site de aposta sem garantia', porque: 'As bets foram proibidas em setembro de 2026 e a regra pode ter mudado de novo. Confira no site do Ministério da Fazenda antes de depositar.', passo: 'Confira no site do Ministério da Fazenda se a empresa pode funcionar.', teste: 'É de aposta. Confira no Ministério da Fazenda se pode funcionar.' };
