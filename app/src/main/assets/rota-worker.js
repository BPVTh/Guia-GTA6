/* Guia de Leonida — cálculo da Rota (roda em segundo plano, sem travar a tela).
   Recebe as paradas e devolve a ordem e o traçado. Duas formas:
   - 'vias': segue as estradas e as vias de água do jogo (rede em cartography/vias.js).
   - 'reta': liga as paradas em linha reta.
   A ordem é a mais curta que dá para achar rápido: começa pelo mais perto e depois desfaz os cruzamentos (2-opt). */
'use strict';
self.window = self;
let G = null, idAtual = 0;

const M_POR_UNIDADE = 31.98; // 1 unidade do mapa do guia ≈ 32 m no jogo
const PESO_SEM_GPS = 4;      // terra, atalhos: só se valer muito a pena
const PESO_TROCA = 6;        // trocar de carro para barco (marina, balsa) custa um pouco
const LONGE_DA_VIA = 3;      // até ~100 m: o item fica "na via"; mais longe, o acesso é tracejado

function dec(b64, T) {
  const s = atob(b64), u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return new T(u.buffer);
}

function carregar() {
  if (G) return G;
  importScripts('cartography/vias.js');
  const V = self.LEONIDA_VIAS, e = V.esc;
  const X = dec(V.X, Uint16Array), Y = dec(V.Y, Uint16Array), O = dec(V.O, Uint32Array), T = dec(V.T, Uint32Array);
  const SO = dec(V.SO, Uint32Array), SX = dec(V.SX, Uint16Array), SY = dec(V.SY, Uint16Array);
  const n = X.length, x = new Float32Array(n), y = new Float32Array(n);
  for (let i = 0; i < n; i++) { x[i] = X[i] / e; y[i] = Y[i] / e; }
  // Custo de cada ligação = comprimento do traçado (com as curvas), mais caro se for "sem GPS"
  const custo = new Float32Array(T.length), comp = new Float32Array(T.length);
  for (let i = 0; i < n; i++) {
    for (let k = O[i]; k < O[i + 1]; k++) {
      const j = T[k] >> 1;
      let px = x[i], py = y[i], d = 0;
      for (let s = SO[k]; s < SO[k + 1]; s++) { const qx = SX[s] / e, qy = SY[s] / e; d += Math.hypot(qx - px, qy - py); px = qx; py = qy; }
      d += Math.hypot(x[j] - px, y[j] - py);
      comp[k] = d;
      custo[k] = d * ((T[k] & 1) ? PESO_SEM_GPS : 1);
    }
  }
  // Trocas terra <-> água (marinas e balsas), nos dois sentidos
  const trocas = new Map();
  for (const [a, b] of V.troca) {
    const d = Math.hypot(x[a] - x[b], y[a] - y[b]);
    for (const [p, q] of [[a, b], [b, a]]) { if (!trocas.has(p)) trocas.set(p, []); trocas.get(p).push([q, d + PESO_TROCA]); }
  }
  // Grade para achar a via mais perto de um ponto (só nós que têm ligação)
  const CEL = 8, LADO = Math.ceil(1100 / CEL);
  const grade = new Map();
  for (let i = 0; i < n; i++) {
    if (O[i + 1] === O[i] && !trocas.has(i)) continue;
    const c = Math.floor(x[i] / CEL) * LADO + Math.floor(y[i] / CEL);
    if (!grade.has(c)) grade.set(c, []);
    grade.get(c).push(i);
  }
  G = { n, x, y, O, T, SO, SX, SY, e, custo, comp, trocas, grade, CEL, LADO, agua: V.agua };
  return G;
}

function maisPerto(px, py, agua) {
  const { x, y, grade, CEL, LADO } = G;
  const cx = Math.floor(px / CEL), cy = Math.floor(py / CEL);
  let best = -1, bd = Infinity;
  for (let r = 0; r <= 40; r++) {
    for (let i = cx - r; i <= cx + r; i++) for (let j = cy - r; j <= cy + r; j++) {
      if (r && i > cx - r && i < cx + r && j > cy - r && j < cy + r) continue;
      const l = grade.get(i * LADO + j); if (!l) continue;
      for (const k of l) {
        if ((k >= G.agua) !== agua) continue;
        const d = Math.hypot(x[k] - px, y[k] - py);
        if (d < bd) { bd = d; best = k; }
      }
    }
    if (best >= 0 && bd < (r - 0.5) * CEL) break;
  }
  return [best, bd];
}

// Liga cada parada à via: estrada se estiver perto; água se estiver no meio da água e longe de estrada
function ancorar(p, comAgua) {
  const [r, dr] = maisPerto(p.x, p.y, false);
  if (!comAgua || dr <= LONGE_DA_VIA) return { no: r, d: dr };
  const [w, dw] = maisPerto(p.x, p.y, true);
  return (w >= 0 && dw < dr) ? { no: w, d: dw } : { no: r, d: dr };
}

// Fila de prioridade simples (heap binário)
class Heap {
  constructor() { this.c = []; this.v = []; }
  push(c, v) { const C = this.c, V = this.v; let i = C.length; C.push(c); V.push(v); while (i) { const p = (i - 1) >> 1; if (C[p] <= c) break; C[i] = C[p]; V[i] = V[p]; i = p; } C[i] = c; V[i] = v; }
  pop() { const C = this.c, V = this.v, top = V[0], c = C.pop(), v = V.pop(), n = C.length; if (n) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= n) break; if (k + 1 < n && C[k + 1] < C[k]) k++; if (C[k] >= c) break; C[i] = C[k]; V[i] = V[k]; i = k; } C[i] = c; V[i] = v; } return top; }
  get size() { return this.c.length; }
}

// A*: caminho mais barato entre dois nós da rede
let distBuf = null, deBuf = null, visto = null, marca = 0;
function caminho(a, b, comAgua) {
  const { n, x, y, O, T, custo, trocas } = G;
  if (a === b) return [a];
  if (!distBuf) { distBuf = new Float32Array(n); deBuf = new Int32Array(n); visto = new Uint32Array(n); }
  marca++;
  const h = (i) => Math.hypot(x[i] - x[b], y[i] - y[b]);
  const H = new Heap();
  distBuf[a] = 0; deBuf[a] = -1; visto[a] = marca; H.push(h(a), a);
  let passos = 0;
  while (H.size) {
    const u = H.pop();
    if (u === b) break;
    if (++passos > 400000) return null;
    const du = distBuf[u];
    const relax = (v, c) => {
      if (!comAgua && v >= G.agua) return;
      const nd = du + c;
      if (visto[v] !== marca || nd < distBuf[v]) { visto[v] = marca; distBuf[v] = nd; deBuf[v] = u; H.push(nd + h(v), v); }
    };
    for (let k = O[u]; k < O[u + 1]; k++) relax(T[k] >> 1, custo[k]);
    const tr = trocas.get(u); if (tr && comAgua) for (const [v, c] of tr) relax(v, c);
  }
  if (visto[b] !== marca) return null;
  const nos = []; for (let v = b; v !== -1; v = deBuf[v]) nos.push(v);
  return nos.reverse();
}

// Transforma a lista de nós em pontos do desenho (com as curvas) e separa estrada / água / troca
function desenhar(nos) {
  const { x, y, O, T, SO, SX, SY, e, comp } = G;
  const trechos = []; let atual = null, dist = 0;
  const tipo = (i, j) => (i >= G.agua && j >= G.agua) ? 'agua' : (i < G.agua && j < G.agua) ? 'via' : 'troca';
  for (let t = 0; t < nos.length - 1; t++) {
    const i = nos[t], j = nos[t + 1], tp = tipo(i, j);
    if (!atual || atual.tipo !== tp) { atual = { tipo: tp, pts: [[x[i], y[i]]] }; trechos.push(atual); }
    let k = -1;
    for (let q = O[i]; q < O[i + 1]; q++) if ((T[q] >> 1) === j) { k = q; break; }
    if (k >= 0) { for (let s = SO[k]; s < SO[k + 1]; s++) atual.pts.push([SX[s] / e, SY[s] / e]); dist += comp[k]; }
    else dist += Math.hypot(x[j] - x[i], y[j] - y[i]);
    atual.pts.push([x[j], y[j]]);
  }
  return { trechos, dist };
}

const d2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Ordem: começa pelo mais perto e depois desfaz cruzamentos (2-opt) até não melhorar mais
function ordenar(ini, ps, voltar) {
  const resta = ps.slice(), ordem = [];
  let at = ini;
  while (resta.length) {
    let bi = 0, bd = Infinity;
    for (let i = 0; i < resta.length; i++) { const d = d2(at, resta[i]); if (d < bd) { bd = d; bi = i; } }
    at = resta.splice(bi, 1)[0]; ordem.push(at);
  }
  const rota = [ini, ...ordem];
  let melhorou = true, voltas = 0;
  const t0 = Date.now();
  while (melhorou && voltas++ < 60 && Date.now() - t0 < 4000) {
    melhorou = false;
    for (let i = 1; i < rota.length - 1; i++) {
      for (let k = i + 1; k < rota.length; k++) {
        const a = rota[i - 1], b = rota[i], c = rota[k], dd = rota[k + 1];
        const antes = d2(a, b) + (dd ? d2(c, dd) : 0), depois = d2(a, c) + (dd ? d2(b, dd) : 0);
        if (depois + 1e-6 < antes) { rota.splice(i, k - i + 1, ...rota.slice(i, k + 1).reverse()); melhorou = true; }
      }
    }
    self.postMessage({ id: idAtual, tipo: 'progresso', fase: 'Melhorando a ordem das paradas', feito: voltas, total: 60 });
  }
  return rota.slice(1);
}

self.onmessage = (ev) => {
  const { id, inicio, paradas, modo, reordenar } = ev.data;
  idAtual = id;
  try {
    const comVias = modo !== 'reta', comAgua = modo === 'vias';
    if (comVias) { self.postMessage({ id, tipo: 'progresso', fase: 'Carregando as estradas e as vias de água', feito: 0, total: 1 }); carregar(); }
    const ordem = reordenar === false ? paradas : ordenar(inicio, paradas);
    const pernas = [];
    let total = 0, acesso = 0, semVia = 0;
    let ant = inicio, ancAnt = comVias ? ancorar(inicio, comAgua) : null;
    for (let i = 0; i < ordem.length; i++) {
      const p = ordem[i];
      if (i % 10 === 0) self.postMessage({ id, tipo: 'progresso', fase: 'Traçando a rota', feito: i, total: ordem.length });
      const perna = { para: p.id, trechos: [], dist: 0 };
      if (!comVias) {
        perna.trechos.push({ tipo: 'reta', pts: [[ant.x, ant.y], [p.x, p.y]] });
        perna.dist = d2(ant, p);
      } else {
        const anc = ancorar(p, comAgua);
        const nos = (ancAnt.no >= 0 && anc.no >= 0) ? caminho(ancAnt.no, anc.no, comAgua) : null;
        if (!nos) {
          perna.trechos.push({ tipo: 'semvia', pts: [[ant.x, ant.y], [p.x, p.y]] });
          perna.dist = d2(ant, p); semVia++;
        } else {
          if (ancAnt.d > 0.3) { perna.trechos.push({ tipo: 'acesso', pts: [[ant.x, ant.y], [G.x[ancAnt.no], G.y[ancAnt.no]]] }); perna.dist += ancAnt.d; acesso += ancAnt.d; }
          const r = desenhar(nos);
          perna.trechos.push(...r.trechos); perna.dist += r.dist;
          if (anc.d > 0.3) { perna.trechos.push({ tipo: 'acesso', pts: [[G.x[anc.no], G.y[anc.no]], [p.x, p.y]] }); perna.dist += anc.d; acesso += anc.d; }
        }
        ancAnt = anc;
      }
      total += perna.dist;
      pernas.push(perna);
      ant = p;
    }
    self.postMessage({ id, tipo: 'pronto', ordem: ordem.map((p) => p.id), pernas, km: total * M_POR_UNIDADE / 1000, kmAcesso: acesso * M_POR_UNIDADE / 1000, semVia });
  } catch (err) {
    self.postMessage({ id, tipo: 'erro', msg: String(err && err.message || err) });
  }
};
