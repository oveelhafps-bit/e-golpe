// A base do É golpe?: mais de um milhão de endereços guardados dentro do app, sem perguntar nada a ninguém.
// denuncias: já apareceram em lista pública de golpe. visitados: os sites que o Brasil abre de verdade.
// Cada endereço vira uma conta de três posições numa tabela (veja base/monta.c). A consulta leva menos de um milésimo de segundo.
const conta = (s, sal) => {
  const x = Math.imul; let a = 1779033703 ^ sal, b = 3144134277 ^ sal, c = 1013904242 ^ sal, d = 2773480762 ^ sal;
  for (let i = 0; i < s.length; i++) { const k = s.charCodeAt(i); a = b ^ x(a ^ k, 597399067); b = c ^ x(b ^ k, 2869860233); c = d ^ x(c ^ k, 951274213); d = a ^ x(d ^ k, 2716044179); }
  a = x(c ^ a >>> 18, 597399067); b = x(d ^ b >>> 22, 2869860233); c = x(a ^ c >>> 17, 951274213); d = x(b ^ d >>> 19, 2716044179); a ^= b ^ c ^ d; return [a >>> 0, b ^ a, c ^ a, d ^ a];
};
function acha(t, s) {
  const [h, i, j, l] = conta(s, t.sal), B = t.dados, m = t.seg - 1, a = Math.floor(h * t.faixa / 4294967296), b = a + t.seg ^ i & m, c = a + 2 * t.seg ^ (i >>> 16 | l << 16) & m, casa = t.bytes === 3 ? k => B[k * 3] | B[k * 3 + 1] << 8 | B[k * 3 + 2] << 16 : k => B[k * 2] | B[k * 2 + 1] << 8, v = casa(a) ^ casa(b) ^ casa(c), f = t.bytes * 8 - t.valor; return ((v ^ j) & (1 << f) - 1) === 0 ? v >>> f : 0;
}

let B = null, abrindo = null; export const INFO = { denuncias: 0, visitados: 0, data: '' };
const casa = new URL('../base/', import.meta.url).href;
async function pega(nome) { const r = await fetch(casa + nome); if (!r.ok) throw new Error(nome); return new Uint8Array(await r.arrayBuffer()); }
// apaga do aparelho a base antiga quando chega uma nova
async function faxina(novos) { try { const c = await caches.open('e-golpe-pesado'); for (const k of await c.keys()) if (/\/base\/(?:denuncias|visitados)-/.test(k.url) && !novos.some(n => k.url.endsWith(n))) c.delete(k); } catch {} }
// baixa uma vez (uns 4 MB) e fica guardada no aparelho
export function abreBase() {
  return abrindo ||= (async () => { const i = await (await fetch(casa + 'base.json')).json(), [d, v] = await Promise.all([pega(i.denuncias.arquivo), pega(i.visitados.arquivo)]); B = { d: { ...i.denuncias, dados: d }, v: { ...i.visitados, dados: v } }; Object.assign(INFO, { denuncias: i.denuncias.n, visitados: i.visitados.n, data: i.data }); faxina([i.denuncias.arquivo, i.visitados.arquivo]); return true; })().catch(() => { abrindo = null; return false; });
}
export const poeBase = (i, d, v) => { B = { d: { ...i.denuncias, dados: d }, v: { ...i.visitados, dados: v } }; Object.assign(INFO, { denuncias: i.denuncias.n, visitados: i.visitados.n, data: i.data }); }; // pros testes, sem rede
export const temBase = () => !!B;

export const TIPO = { 1: 'senha', 2: 'cripto', 3: 'investimento', 4: 'jogo', 5: 'loja' };
const ATE = [0, 1000, 5000, 10000, 50000, 100000, 500000, 1000000];
// solto: página dentro de um serviço de graça. Aí só vale o endereço inteiro, o dono do serviço não conta
export function procura(host, solto) {
  if (!B) return null; const P = host.replace(/^www\./, '').replace(/\.$/, '').split('.'), r = { tipo: '', misto: false, visita: 0, onde: '' };
  for (let i = 0; i + 2 <= P.length; i++) { const h = P.slice(i).join('.'); if (!r.tipo) { const v = acha(B.d, h); if (TIPO[v & 7]) { r.tipo = TIPO[v & 7]; r.misto = v > 7; r.onde = h; } } if (!r.visita && (!i || !solto)) r.visita = ATE[acha(B.v, h)] || 0; }
  return r;
}
