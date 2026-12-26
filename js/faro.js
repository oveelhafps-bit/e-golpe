// O faro: um modelo pequeno treinado aqui com 605 mil endereços de golpe e 1,5 milhão de sites de verdade.
// Ele olha só o nome do endereço, em pedaços de 3 a 5 letras, e diz se parece feito por golpista. Serve pro que ainda não foi denunciado.
import { DE_GRACA } from './gratis.js';
let W = null, base = 0, passo = 0, abrindo = null;
export const poeFaro = b => { const v = new DataView(b); base = v.getFloat32(0, true); passo = v.getFloat32(4, true); W = new Int8Array(b, 8); };
export const abreFaro = () => abrindo ||= fetch(new URL('../base/faro-1.bin', import.meta.url)).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => { poeFaro(b); return true; }).catch(() => { abrindo = null; return false; });
const casa = (s, a, z, h) => { for (let i = a; i < z; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); return (h ^ h >>> 13) & 262143; };
export function faro(host) {
  if (!W) return null; const h = host.replace(/^www\./, '').replace(DE_GRACA, '.~').slice(0, 250), n = h.length, t = '^' + h + '$', P = h.split('.'), tld = P.at(-1), dig = (h.match(/\d/g) || []).length, tra = (h.match(/-/g) || []).length, let_ = n - dig - tra - (P.length - 1), vog = (h.match(/[aeiouy]/g) || []).length, min = Math.min; let s = 0;
  for (let g = 3; g <= 5; g++) for (let i = 0; i + g <= t.length; i++) s += W[casa(t, i, i + g, 2166136261 + g | 0)];
  for (const f of ['tld:' + tld, 'fim:' + P.slice(-2).join('.'), 'p:' + min(5, P.length - 1), 'd:' + min(8, dig), 't:' + min(4, tra), 'n:' + (min(60, n) / 5 | 0), 'v:' + (let_ ? vog * 10 / let_ | 0 : 0), 'dt:' + +(dig > 0) + +(tra > 0), 'pt:' + min(4, P.length - 1) + ':' + tld]) s += W[casa(f, 0, f.length, 99991)];
  return base + s * passo;
}
