// A placa em 3D. Gira no poste e para mostrando a resposta.
import * as T from '../vendor/three.js';
const { PI, sin, cos, min, random, hypot, tan } = Math;

const tela = (w, h, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; return t; };
const LETRA = 'Overpass, system-ui, sans-serif';

/* ---------- formas, centradas em 0 e com "raio" perto de 1 ---------- */
// polígono de cantos redondos
function poligono(n, R, giro, canto) {
  const P = Array.from({ length: n }, (_, i) => { const a = giro + i * 2 * PI / n; return [R * cos(a), R * sin(a)]; }), s = new T.Shape();
  P.forEach((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], anda = (o, d) => { const L = hypot(d[0] - o[0], d[1] - o[1]); return [o[0] + (d[0] - o[0]) * canto / L, o[1] + (d[1] - o[1]) * canto / L]; }, e = anda(p, a), f = anda(p, b); s[i ? 'lineTo' : 'moveTo'](...e); s.quadraticCurveTo(...p, ...f); });
  s.closePath(); return s;
}
const FORMA = { losango: k => poligono(4, 1.34 * k, PI / 2, .2 * k), octogono: k => poligono(8, 1.14 * k, PI / 8, .05 * k), quadrado: k => poligono(4, 1.4 * k, PI / 4, .24 * k) };
export const PLACAS = {
  pergunta: { forma: 'losango', fundo: '#ffc60b', borda: '#17150f', tinta: '#17150f', texto: '?', corpo: 1.02, folga: .1, linha: .055 },
  pare: { forma: 'octogono', fundo: '#c9152a', borda: '#ffffff', tinta: '#ffffff', texto: 'GOLPE', corpo: .55, folga: .06, linha: .055 },
  atencao: { forma: 'losango', fundo: '#ff8a1c', borda: '#17150f', tinta: '#17150f', texto: '!', corpo: 1.08, folga: .1, linha: .055 },
  siga: { forma: 'quadrado', fundo: '#0a7d47', borda: '#ffffff', tinta: '#ffffff', texto: 'OK', corpo: .98, folga: .08, linha: .055 },
};

// frente: película refletiva com trama de colmeia, borda e o sinal
function frente(p) {
  return tela(1024, 1024, (x, W) => {
    const U = W / 2.9, tr = f => { const pts = FORMA[p.forma](f).getPoints(24); x.beginPath(); pts.forEach((v, i) => x[i ? 'lineTo' : 'moveTo'](W / 2 + v.x * U, W / 2 - v.y * U)); x.closePath(); };
    x.fillStyle = p.fundo; x.fillRect(0, 0, W, W);
    x.save(); x.strokeStyle = '#ffffff'; x.globalAlpha = .2; x.lineWidth = 2; const L = 26, h = L * Math.sqrt(3) / 2; // colmeia
    for (let r = 0; r * h < W + L; r++) for (let c = 0; c * L * 1.5 < W + L; c++) { const cx = c * L * 1.5, cy = r * h * 2 + (c % 2 ? h : 0); x.beginPath(); for (let k = 0; k < 6; k++) { const a = k * PI / 3; x[k ? 'lineTo' : 'moveTo'](cx + L * cos(a), cy + L * sin(a)); } x.closePath(); x.stroke(); }
    x.restore();
    x.fillStyle = p.borda; tr(1 - p.folga * .55); x.fill(); x.fillStyle = p.fundo; tr(1 - p.folga * .55 - p.linha); x.fill();
    x.save(); tr(1 - p.folga * .55 - p.linha); x.clip(); x.strokeStyle = '#ffffff'; x.globalAlpha = .16; x.lineWidth = 2; for (let r = 0; r * h < W + L; r++) for (let c = 0; c * L * 1.5 < W + L; c++) { const cx = c * L * 1.5, cy = r * h * 2 + (c % 2 ? h : 0); x.beginPath(); for (let k = 0; k < 6; k++) { const a = k * PI / 3; x[k ? 'lineTo' : 'moveTo'](cx + L * cos(a), cy + L * sin(a)); } x.closePath(); x.stroke(); } x.restore();
    x.fillStyle = p.tinta; x.font = `900 ${p.corpo * U}px ${LETRA}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; try { x.letterSpacing = p.texto.length > 1 ? '-6px' : '0px'; } catch {}
    const m = x.measureText(p.texto), alt = m.actualBoundingBoxAscent - m.actualBoundingBoxDescent; x.fillText(p.texto, W / 2, W / 2 + alt / 2);
  });
}
const riscos = () => tela(512, 512, (x, w) => { x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, w, w); for (let i = 0; i < 1400; i++) { x.globalAlpha = random() * .16; x.fillStyle = random() > .5 ? '#fff' : '#000'; x.fillRect(random() * w, random() * w, 40 + random() * 200, 1); } });

function ceu(r) { // o céu e o sol que o metal reflete
  const s = new T.Scene(), p = new T.PMREMGenerator(r), luz = (cor, f, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(cor).multiplyScalar(f), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  const g = tela(8, 256, (x, w, h) => { const d = x.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#6fb7e6'); d.addColorStop(.5, '#e6f3f8'); d.addColorStop(.52, '#6a6d6c'); d.addColorStop(1, '#3a3d3e'); x.fillStyle = d; x.fillRect(0, 0, w, h); }); g.colorSpace = T.SRGBColorSpace;
  s.add(new T.Mesh(new T.SphereGeometry(30, 32, 20), new T.MeshBasicMaterial({ map: g, side: T.BackSide })));
  luz('#fff6e2', 14, 6, 6, -10, 14, 12); luz('#ffffff', 2.6, 16, 4, 6, 9, 14); luz('#ffffff', 1.5, 2, 14, 14, 2, 8);
  const t = p.fromScene(s, .02).texture; p.dispose(); return t;
}

export function criaPlaca(canvas) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 1, 200); cam.position.z = 60; cena.environment = ceu(r);
  const sol = new T.DirectionalLight('#fff3dc', 2.1); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; sol.shadow.radius = 3; cena.add(sol, sol.target);
  const rx = riscos(), alu = new T.MeshStandardMaterial({ color: '#cdd2d3', metalness: 1, roughness: .38, bumpMap: rx, bumpScale: .5 }), zinco = new T.MeshStandardMaterial({ color: '#b9c0c2', metalness: 1, roughness: .33 }), aco = new T.MeshStandardMaterial({ color: '#e8ecec', metalness: 1, roughness: .18 });
  const raiz = new T.Group(), gira = new T.Group(); cena.add(raiz); raiz.add(gira);
  const sombra = m => { m.castShadow = m.receiveShadow = true; return m; };
  const poste = sombra(new T.Mesh(new T.CylinderGeometry(.105, .105, 16, 28), zinco)); poste.position.set(0, -6.45, -.17); raiz.add(poste);
  const tampa = sombra(new T.Mesh(new T.SphereGeometry(.112, 24, 12), zinco)); tampa.position.set(0, 1.55, -.17); tampa.scale.y = .5; raiz.add(tampa);

  const placas = {};
  for (const k in PLACAS) {
    const p = PLACAS[k], g = new T.Group(), mapa = frente(p); mapa.colorSpace = T.SRGBColorSpace;
    const geo = f => { const e = new T.ExtrudeGeometry(FORMA[p.forma](1), { depth: f, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 3, curveSegments: 16 }); const u = e.attributes.uv, q = e.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, q.getX(i) / 2.9 + .5, q.getY(i) / 2.9 + .5); return e; };
    const pele = new T.MeshPhysicalMaterial({ map: mapa, roughness: .42, metalness: 0, clearcoat: .55, clearcoatRoughness: .22, emissiveMap: mapa, emissive: '#ffffff', emissiveIntensity: 0, envMapIntensity: .8 });
    const chapa = sombra(new T.Mesh(geo(.035), [pele, alu])), fundo = sombra(new T.Mesh(geo(.02), alu)); fundo.position.z = -.035; g.add(chapa, fundo);
    for (const y of [.62, -.62]) { // parafusos na frente, braçadeiras atrás
      const paraf = sombra(new T.Mesh(new T.CylinderGeometry(.052, .058, .035, 6), aco)); paraf.rotation.x = PI / 2; paraf.position.set(0, y, .068); const arr = sombra(new T.Mesh(new T.CylinderGeometry(.085, .085, .012, 28), aco)); arr.rotation.x = PI / 2; arr.position.set(0, y, .052); g.add(paraf, arr);
      const br = sombra(new T.Mesh(new T.TorusGeometry(.125, .03, 10, 30), zinco)); br.rotation.x = PI / 2; br.position.set(0, y, -.17); br.scale.z = 2.2; const ps = sombra(new T.Mesh(new T.CylinderGeometry(.03, .03, .5, 12), aco)); ps.rotation.z = PI / 2; ps.position.set(0, y, -.27); g.add(br, ps);
    }
    g.visible = false; gira.add(g); placas[k] = { g, pele };
  }
  /* estado que o Motion anima. x,y = centro da placa na tela (px); alt = altura da placa (px) */
  const e = { x: 0, y: 0, alt: 200, rx: 0, ry: 0, rz: 0, luz: 0, vento: 1, qual: 'pergunta', prox: null, viraEm: 0 };
  let W = 1, H = 1, teto = 2;
  const mede = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; W = w; H = h; r.setPixelRatio(min(devicePixelRatio || 1, teto)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  function desenha(t = 0) {
    const u = 2 * cam.position.z * tan(cam.fov * PI / 360) / H, k = e.alt * u / 2.68, v = e.vento;
    if (e.prox && e.ry >= e.viraEm) { e.qual = e.prox; e.prox = null; } // troca de chapa quando está de lado
    for (const n in placas) { placas[n].g.visible = n === e.qual; placas[n].pele.emissiveIntensity = e.luz; }
    raiz.position.set((e.x - W / 2) * u, (H / 2 - e.y) * u, 0); raiz.scale.setScalar(k); raiz.rotation.set(e.rx, 0, e.rz + sin(t * .0008) * .006 * v);
    gira.rotation.y = e.ry + sin(t * .0011) * .16 * v + sin(t * .0023) * .03 * v;
    sol.target.position.copy(raiz.position); sol.position.set(raiz.position.x - 14, raiz.position.y + 16, 26); const q = k * 2.6; Object.assign(sol.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 5, far: 70 }); sol.shadow.camera.updateProjectionMatrix();
    r.render(cena, cam);
  }
  mede(); return { e, desenha, mede, qualidade: v => { teto = v; mede(); }, canvas };
}
