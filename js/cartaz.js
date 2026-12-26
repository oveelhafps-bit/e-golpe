// A imagem que vai pro grupo da família: a placa, o veredito e a mensagem marcada. Desenhada aqui mesmo, no aparelho.
const L = 1080, A = 1350, F = p => `${p} Overpass, system-ui, sans-serif`;
const caixa = (x, a, b, l, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + l, b, a + l, b + h, r); x.arcTo(a + l, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + l, b, r); x.closePath(); };
const oito = (x, cx, cy, r) => { x.beginPath(); for (let i = 0; i < 8; i++) { const g = Math.PI / 8 + i * Math.PI / 4; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(g) * r, cy + Math.sin(g) * r); } x.closePath(); };
function quebra(x, t, larg) { const L = []; let l = ''; for (const p of t.split(/\s+/)) { const n = l ? l + ' ' + p : p; if (x.measureText(n).width > larg && l) { L.push(l); l = p; } else l = n; } if (l) L.push(l); return L; }

export async function cartaz(r, titulo, sub) {
  try { await Promise.all(['900 100px', '700 44px', '500 40px'].map(p => document.fonts.load(p + ' Overpass', 'GOLPE É'))); } catch {}
  const c = document.createElement('canvas'); c.width = L; c.height = A; const x = c.getContext('2d'); let g = x.createLinearGradient(0, 0, 0, A); g.addColorStop(0, '#1d2126'); g.addColorStop(.62, '#454d54'); g.addColorStop(1, '#6a747c'); x.fillStyle = g; x.fillRect(0, 0, L, A);
  x.fillStyle = '#ffffff12'; for (const [a, b, s] of [[90, 210, 1.1], [820, 470, .9], [-60, 560, 1.3]]) { x.beginPath(); x.arc(a + 70 * s, b, 62 * s, 0, 7); x.arc(a + 160 * s, b - 34 * s, 84 * s, 0, 7); x.arc(a + 256 * s, b, 58 * s, 0, 7); x.fill(); }
  // poste e placa
  g = x.createLinearGradient(515, 0, 565, 0); g.addColorStop(0, '#7f8a90'); g.addColorStop(.35, '#e4eaec'); g.addColorStop(1, '#5c666c'); x.fillStyle = g; x.fillRect(516, 34, 48, 900);
  x.save(); x.shadowColor = '#0008'; x.shadowBlur = 40; x.shadowOffsetY = 18; oito(x, 540, 312, 268); x.fillStyle = '#c9152a'; x.fill(); x.restore(); oito(x, 540, 312, 244); x.lineWidth = 14; x.strokeStyle = '#fff'; x.stroke();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = F('900 122px'); x.fillText('GOLPE', 540, 322); for (const y of [150, 474]) { x.beginPath(); x.arc(540, y, 15, 0, 7); x.fillStyle = '#cfd6d9'; x.fill(); x.beginPath(); x.arc(536, y - 4, 6, 0, 7); x.fillStyle = '#fff'; x.fill(); }
  // plaquinha do veredito
  x.font = F('900 150px'); let tam = 150; while (x.measureText(titulo).width > 800 && tam > 60) x.font = F(`900 ${--tam}px`); const S = sub.split('\n'), hP = tam + 98 + S.length * 52; x.save(); x.shadowColor = '#0007'; x.shadowBlur = 36; x.shadowOffsetY = 14; caixa(x, 80, 612, 920, hP, 38); x.fillStyle = '#fff'; x.fill(); x.restore(); caixa(x, 94, 626, 892, hP - 28, 28); x.lineWidth = 8; x.strokeStyle = '#17150f'; x.stroke();
  x.fillStyle = '#17150f'; x.fillText(titulo, 540, 612 + 40 + tam * .56); x.font = F('700 42px'); S.forEach((l, i) => x.fillText(l, 540, 612 + tam + 88 + i * 52));
  // a mensagem, com o que entregou marcado
  const y0 = 612 + hP + 34, alt = A - y0 - 128, t = (r.texto || '').replace(/\n+/g, ' '), P = [], M = (r.sinais || []).filter(s => s.i != null); let tm = 42; for (const m of t.matchAll(/\S+/g)) P.push({ t: m[0], on: M.some(s => m.index < s.f && m.index + m[0].length > s.i) });
  const monta = () => { x.font = F(`500 ${tm}px`); const esp = x.measureText(' ').width + 5, linhas = [[]]; let w = 0; for (const p of P) { x.font = F(`${p.on ? 800 : 500} ${tm}px`); p.w = x.measureText(p.t).width; if (w + p.w > 820 && linhas.at(-1).length) { linhas.push([]); w = 0; } linhas.at(-1).push({ ...p, x: w }); w += p.w + esp; } return linhas; };
  let ls = monta(); while (ls.length * tm * 1.42 > alt - 56 && tm > 30) { tm -= 2; ls = monta(); } const cabe = Math.max(1, Math.floor((alt - 56) / (tm * 1.42))), corta = ls.length > cabe; ls = ls.slice(0, cabe); if (corta) ls.at(-1).at(-1).t = '…';
  const hM = ls.length * tm * 1.42 + 56; caixa(x, 80, y0, 920, hM, 34); x.fillStyle = '#fff'; x.fill(); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  ls.forEach((l, i) => { const y = y0 + 34 + tm * 1.42 * i; l.forEach((p, k) => { if (p.on) { x.fillStyle = '#ffc60b'; caixa(x, 130 + p.x - 7, y + 2, (l[k + 1]?.on ? l[k + 1].x - p.x : p.w) + 14, tm * 1.24, 9); x.fill(); } }); l.forEach(p => { x.font = F(`${p.on ? 800 : 500} ${tm}px`); x.fillStyle = '#17150f'; x.fillText(p.t, 130 + p.x, y + tm * 1.02); }); });
  x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = F('800 38px'); x.fillText('Recebeu algo estranho? Confira antes.', 540, A - 74); x.fillStyle = '#ffc60b'; x.font = F('700 34px'); x.fillText('oveelhafps-bit.github.io/e-golpe', 540, A - 28);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .9));
}
