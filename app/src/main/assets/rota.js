/* Guia de Leonida — Rota (como a do mapa do Jean Ropke).
   Você escolhe categorias (pelos Filtros ou pela ficha de um ponto), e o guia monta o caminho mais curto
   pelas que faltam, seguindo as estradas e as vias de água do jogo (ou em linha reta). Ao marcar uma parada
   como concluída, a rota segue dali para a próxima. O cálculo roda em rota-worker.js, sem travar a tela. */
(function () {
  'use strict';
  if (typeof mapView === 'undefined' && typeof initializeMap !== 'function') return;
  const KEY = 'leonida-rota-v1';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmt = (n, c = 1) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
  const pins = () => ((window.LEONIDA_CARTOGRAPHY || {}).pins || []).concat((typeof mapProgress !== 'undefined' && mapProgress.custom) || []);
  const rotulo = (k) => (window.leonidaRotuloFiltro ? window.leonidaRotuloFiltro(k) : k);
  const chaveDe = (p) => p.subKey || p.kind;
  const nome = (p) => (typeof pointLabel === 'function' ? pointLabel(p) : p.name);
  const ROTA_SVG = '<svg class="v2-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 15V9a4 4 0 0 1 4-4h2M18 9v6a4 4 0 0 1-4 4h-2"/></svg>';

  let est = { cats: [], modo: 'vias', inicio: { tipo: 'centro' }, limite: 100, ordem: [], aberto: false };
  try { est = Object.assign(est, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (_) { /* começa vazia */ }
  const salvar = () => { try { localStorage.setItem(KEY, JSON.stringify({ cats: est.cats, modo: est.modo, inicio: est.inicio, limite: est.limite, ordem: est.ordem })); } catch (_) { /* cheio */ } };

  let resultado = null;   // { ordem, pernas, km, kmAcesso, semVia }
  let novoTraçado = false;
  let camada = null, worker = null, pedido = 0, calculando = false, escolhendoInicio = false;

  /* ---------- Paradas: o que falta nas categorias escolhidas ---------- */
  function feito(p) {
    if (typeof pointDone !== 'function') return false;
    return pointDone(p, new Set(mapProgress.found));
  }
  function local(p) { return typeof pointMark === 'function' && pointMark(p) === 'local'; }
  function pendentes() {
    const cats = new Set(est.cats), vistos = new Set(), out = [];
    for (const p of pins()) {
      if (!(cats.has(p.kind) || (p.subKey && cats.has(p.subKey)))) continue;
      if (local(p) || feito(p)) continue;
      if (p.kind === 'vehicle' && window.leonidaMesmoModelo) {
        const g = window.leonidaMesmoModelo(p);
        if (g) { const k = 'm:' + String(p.nameOrig || p.name).toLowerCase(); if (vistos.has(k)) continue; vistos.add(k); }
      }
      out.push(p);
    }
    return out;
  }
  function pontoInicial(lista) {
    if (est.inicio.tipo === 'ponto' && Number.isFinite(est.inicio.x)) return { id: '__inicio', x: est.inicio.x, y: est.inicio.y };
    if (est.inicio.tipo === 'primeira' && lista.length) {
      // "Primeira parada": a mais afastada do centro das paradas, para a rota seguir num sentido só
      const cx = lista.reduce((s, p) => s + p.x, 0) / lista.length, cy = lista.reduce((s, p) => s + p.y, 0) / lista.length;
      const p = lista.reduce((a, b) => (Math.hypot(b.x - cx, b.y - cy) > Math.hypot(a.x - cx, a.y - cy) ? b : a));
      return { id: '__inicio', x: p.x, y: p.y };
    }
    const c = mapView.getCenter();
    return { id: '__inicio', x: c.lng, y: -c.lat };
  }

  /* ---------- Cálculo (worker) ---------- */
  function pedirCalculo(paradas, inicio, reordenar) {
    if (!worker) {
      worker = new Worker('rota-worker.js');
      worker.onmessage = (ev) => receber(ev.data);
      worker.onerror = () => { calculando = false; status('Não foi possível calcular a rota. Tente gerar de novo.', true); };
    }
    calculando = true;
    pedido++;
    novoTraçado = reordenar !== false;
    worker.postMessage({ id: pedido, inicio, modo: est.modo, reordenar, paradas: paradas.map((p) => ({ id: p.id, x: p.x, y: p.y })) });
    status('Calculando a rota…');
    render();
  }
  function receber(m) {
    if (m.id && m.id !== pedido) return;
    if (m.tipo === 'progresso') { status(`${m.fase}… ${m.total > 1 ? `${m.feito}/${m.total}` : ''}`); return; }
    calculando = false;
    if (m.tipo === 'erro') { status('Não foi possível calcular a rota. Tente gerar de novo.', true); render(); return; }
    resultado = m;
    est.ordem = m.ordem;
    msg = '';
    salvar();
    desenhar();
    if (novoTraçado && camada) {
      // Rota nova: recolhe o painel e mostra a rota inteira no mapa
      est.compacto = true;
      try { mapView.fitBounds(L.featureGroup(camada.getLayers()).getBounds(), { paddingTopLeft: [24, 170], paddingBottomRight: [24, 150], maxZoom: 5 }); } catch (_) { /* sem limites */ }
    }
    render();
  }

  function gerar() {
    const todas = pendentes();
    if (!todas.length) { resultado = null; est.ordem = []; salvar(); desenhar(); status(est.cats.length ? 'Nenhuma parada pendente nas categorias da rota. Tudo feito!' : 'Adicione categorias à rota primeiro.'); render(); return; }
    const ini = pontoInicial(todas);
    // Limite de paradas: as mais perto do ponto inicial
    const lista = est.limite && todas.length > est.limite
      ? todas.slice().sort((a, b) => Math.hypot(a.x - ini.x, a.y - ini.y) - Math.hypot(b.x - ini.x, b.y - ini.y)).slice(0, est.limite)
      : todas;
    pedirCalculo(lista, ini, true);
  }

  // Depois de marcar uma parada: tira as feitas e liga de novo as que sobraram, partindo da última feita
  function atualizarDepoisDeMarcar() {
    if (!resultado || calculando) return;
    const porId = new Map(pins().map((p) => [p.id, p]));
    const antes = resultado.ordem;
    const restam = antes.map((id) => porId.get(id)).filter((p) => p && !feito(p));
    if (restam.length === antes.length) return;
    const feitas = antes.filter((id) => !restam.some((p) => p.id === id));
    if (!restam.length) { resultado = null; est.ordem = []; salvar(); desenhar(); status('Rota completa! Todas as paradas foram feitas.'); render(); return; }
    const ultima = porId.get(feitas[feitas.length - 1]);
    const prim = antes.indexOf(restam[0].id) > antes.indexOf(ultima.id);
    const ini = prim ? { id: '__inicio', x: ultima.x, y: ultima.y } : pontoInicial(restam);
    status('Atualizando a ligação entre as paradas que faltam…');
    pedirCalculo(restam, ini, false);
  }

  /* ---------- Desenho no mapa ---------- */
  const ESTILO = {
    via: { color: '#ff4fa3', weight: 4, opacity: 0.95 },
    agua: { color: '#4ff3ff', weight: 4, opacity: 0.95 },
    troca: { color: '#ffd166', weight: 3, opacity: 0.9, dashArray: '6 6' },
    acesso: { color: '#ffffff', weight: 2.5, opacity: 0.9, dashArray: '4 6' },
    semvia: { color: '#ff8a65', weight: 2.5, opacity: 0.9, dashArray: '2 7' },
    reta: { color: '#ff4fa3', weight: 3, opacity: 0.9 },
  };
  function desenhar() {
    if (typeof mapView === 'undefined' || !mapView) return;
    if (camada) { camada.remove(); camada = null; }
    if (!resultado) { marcarBotao(); return; }
    camada = L.layerGroup();
    const porId = new Map(pins().map((p) => [p.id, p]));
    for (const perna of resultado.pernas) {
      for (const t of perna.trechos) {
        const pts = t.pts.map(([x, y]) => [-y, x]);
        if (ESTILO[t.tipo] && !ESTILO[t.tipo].dashArray) L.polyline(pts, { color: '#1b0f2e', weight: ESTILO[t.tipo].weight + 3, opacity: 0.55, interactive: false }).addTo(camada);
        L.polyline(pts, { ...ESTILO[t.tipo], interactive: false, lineCap: 'round', lineJoin: 'round' }).addTo(camada);
      }
    }
    resultado.ordem.forEach((id, i) => {
      const p = porId.get(id); if (!p) return;
      const prox = i === 0;
      L.marker([-p.y, p.x], {
        icon: L.divIcon({ className: 'v3-rota-n' + (prox ? ' prox' : ''), html: `<span>${i + 1}</span>`, iconSize: [24, 24], iconAnchor: [12, 30] }),
        zIndexOffset: prox ? 900 : 500, keyboard: false,
      }).on('click', () => { if (typeof showPoint === 'function') showPoint(p); }).addTo(camada);
    });
    camada.addTo(mapView);
    marcarBotao();
  }

  /* ---------- Tela ---------- */
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.id = 'mapRota';
  botao.className = 'map-icon-btn';
  botao.innerHTML = ROTA_SVG;
  botao.setAttribute('aria-label', 'Rota: o caminho mais curto pelo que falta');
  botao.title = 'Rota';
  const acoes = document.querySelector('.map-actions');
  if (acoes) acoes.append(botao);
  function marcarBotao() { botao.classList.toggle('on', Boolean(resultado) || est.aberto); }

  const painel = document.createElement('section');
  painel.className = 'v3-rota';
  painel.id = 'rotaPainel';
  painel.hidden = true;
  painel.setAttribute('aria-label', 'Rota');
  (document.getElementById('mapSection') || document.body).append(painel);

  let msg = '', msgErro = false;
  function status(t, erro = false) { msg = t; msgErro = erro; const el = painel.querySelector('.v3-rota-msg'); if (el) { el.textContent = t; el.classList.toggle('erro', erro); } }

  // Barrinha no topo (painel recolhido): mostra a próxima parada e deixa a ficha do ponto livre embaixo
  function posicionarBarra() {
    const busca = document.getElementById('mapQuery');
    const r = busca && busca.getBoundingClientRect();
    painel.style.top = r && r.bottom > 0 ? `${Math.round(r.bottom + 8)}px` : '';
  }
  function render() {
    if (!est.aberto) { painel.hidden = true; marcarBotao(); return; }
    painel.hidden = false;
    painel.classList.toggle('compacto', Boolean(est.compacto));
    if (est.compacto) {
      posicionarBarra();
      const porIdC = new Map(pins().map((p) => [p.id, p]));
      const pr = resultado && porIdC.get(resultado.ordem[0]);
      painel.innerHTML = `<button type="button" class="v3-rota-barra" data-r="prox">${pr ? `<span class="v3-rota-num">1</span><span><small>Próxima de ${resultado.ordem.length.toLocaleString('pt-BR')} · ${fmt(resultado.km)} km</small>${esc(nome(pr))}</span>` : `<span>${esc(msg || 'Rota')}</span>`}</button>
        <button type="button" class="v3-rota-x" data-r="expandir" aria-label="Abrir o painel da rota">▾</button>`;
      marcarBotao();
      return;
    }
    painel.style.top = '';
    const pend = pendentes();
    const porCat = new Map(est.cats.map((k) => [k, 0]));
    for (const p of pend) { if (porCat.has(p.subKey)) porCat.set(p.subKey, porCat.get(p.subKey) + 1); else if (porCat.has(p.kind)) porCat.set(p.kind, porCat.get(p.kind) + 1); }
    const porId = new Map(pins().map((p) => [p.id, p]));
    const prox = resultado && porId.get(resultado.ordem[0]);
    const ini = est.inicio.tipo;
    painel.innerHTML = `<div class="v3-rota-cab"><b>${ROTA_SVG} Rota</b><button type="button" class="v3-rota-x" data-r="fechar" aria-label="Fechar a rota">✕</button></div>
      <div class="v3-rota-corpo">
        <div class="v3-rota-bloco"><span class="v3-rota-tit">Categorias</span>
          ${est.cats.length ? `<div class="v3-rota-chips">${est.cats.map((k) => `<span class="v3-rota-chip">${esc(rotulo(k))} <small>${porCat.get(k) || 0}</small><button type="button" data-r="tirar" data-k="${esc(k)}" aria-label="Tirar ${esc(rotulo(k))} da rota">✕</button></span>`).join('')}</div>`
            : '<p class="v3-rota-dica">Adicione categorias pelo ícone de rota nos <b>Filtros</b> ou pelo botão <b>＋ Rota</b> na ficha de um ponto.</p>'}
        </div>
        <div class="v3-rota-bloco"><span class="v3-rota-tit">Traçado</span>
          <div class="v3-rota-seg" role="radiogroup">
            <button type="button" role="radio" data-r="modo" data-v="vias" aria-checked="${est.modo === 'vias'}">Estradas e vias aquáticas</button>
            <button type="button" role="radio" data-r="modo" data-v="reta" aria-checked="${est.modo === 'reta'}">Em linha reta</button>
          </div></div>
        <div class="v3-rota-bloco"><span class="v3-rota-tit">Ponto inicial</span>
          <div class="v3-rota-seg" role="radiogroup">
            <button type="button" role="radio" data-r="inicio" data-v="centro" aria-checked="${ini === 'centro'}">Centro do mapa</button>
            <button type="button" role="radio" data-r="inicio" data-v="primeira" aria-checked="${ini === 'primeira'}">Primeira parada</button>
            <button type="button" role="radio" data-r="inicio" data-v="ponto" aria-checked="${ini === 'ponto'}">${escolhendoInicio ? 'Toque no mapa…' : ini === 'ponto' ? 'Ponto escolhido ✓' : 'Escolher no mapa'}</button>
          </div></div>
        <div class="v3-rota-bloco v3-rota-lim"><span class="v3-rota-tit">Paradas por vez</span>
          <select data-r="limite" aria-label="Paradas por vez">${[25, 50, 100, 200, 0].map((n) => `<option value="${n}"${est.limite === n ? ' selected' : ''}>${n || 'Todas'}</option>`).join('')}</select>
          <small>${pend.length.toLocaleString('pt-BR')} pendentes</small></div>
        <div class="v3-rota-acoes">
          ${calculando ? '<button type="button" class="v3-sync-btn v3-sync-sec" data-r="cancelar">Cancelar</button>'
            : `<button type="button" class="v3-sync-btn" data-r="gerar"${est.cats.length ? '' : ' disabled'}>${resultado ? 'Gerar de novo' : 'Gerar rota'}</button>`}
          ${resultado && !calculando ? '<button type="button" class="v3-sync-btn v3-sync-sec" data-r="limpar">Limpar</button>' : ''}
        </div>
        <p class="v3-rota-msg${msgErro ? ' erro' : ''}" role="status" aria-live="polite">${esc(msg)}</p>
        ${resultado ? `<div class="v3-rota-res">
          <p><b>${resultado.ordem.length.toLocaleString('pt-BR')} paradas</b> · ${fmt(resultado.km)} km${est.modo === 'vias' && resultado.kmAcesso > 0.05 ? ` · ${fmt(resultado.kmAcesso)} km de acesso` : ''}${resultado.semVia ? ` · ${resultado.semVia} sem trajeto` : ''}</p>
          ${prox ? `<button type="button" class="v3-rota-prox" data-r="prox"><span class="v3-rota-num">1</span><span><small>Próxima parada</small>${esc(nome(prox))}</span></button>` : ''}
          ${window.leonidaMapaSoIds ? '<button type="button" class="v3-sync-btn v3-sync-sec v3-rota-so" data-r="so">Só as paradas no mapa</button>' : ''}
          <details class="v3-rota-lista"><summary>Ver todas as paradas</summary><ol>${resultado.ordem.slice(0, 400).map((id, i) => { const p = porId.get(id); return p ? `<li><button type="button" data-r="ir" data-i="${i}">${esc(nome(p))} <small>${fmt(resultado.pernas[i].dist * 31.98 / 1000)} km</small></button></li>` : ''; }).join('')}</ol></details>
          <p class="v3-rota-legenda"><span class="l-via"></span>estrada <span class="l-agua"></span>água <span class="l-acesso"></span>a pé / fora da via</p>
        </div>` : ''}
      </div>`;
    marcarBotao();
    if (window.leonidaMarcarBotoesRota) window.leonidaMarcarBotoesRota();
  }

  function focar(p) {
    if (!p) return;
    est.compacto = true; render();
    mapView.setView([-p.y, p.x], Math.max(mapView.getZoom(), 4));
    if (typeof showPoint === 'function') showPoint(p);
  }

  painel.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-r]'); if (!b || b.tagName === 'SELECT') return;
    const r = b.dataset.r;
    const porId = new Map(pins().map((p) => [p.id, p]));
    if (r === 'fechar') { est.aberto = false; est.compacto = false; render(); desenhar(); return; }
    if (r === 'expandir') { est.compacto = false; render(); return; }
    if (r === 'tirar') { alternar(b.dataset.k); return; }
    if (r === 'modo') { est.modo = b.dataset.v; salvar(); if (resultado) gerar(); else render(); return; }
    if (r === 'inicio') {
      if (b.dataset.v === 'ponto') {
        escolhendoInicio = true; render();
        status('Toque no mapa onde a rota deve começar.');
        mapView.once('click', (e) => { escolhendoInicio = false; est.inicio = { tipo: 'ponto', x: e.latlng.lng, y: -e.latlng.lat }; salvar(); status('Ponto inicial escolhido.'); if (resultado) gerar(); else render(); });
        return;
      }
      est.inicio = { tipo: b.dataset.v }; salvar(); if (resultado) gerar(); else render(); return;
    }
    if (r === 'gerar') { gerar(); return; }
    if (r === 'cancelar') { if (worker) { worker.terminate(); worker = null; } calculando = false; status('Cálculo cancelado.'); render(); return; }
    if (r === 'limpar') { resultado = null; est.ordem = []; salvar(); desenhar(); status(''); render(); return; }
    if (r === 'prox') { focar(porId.get(resultado.ordem[0])); return; }
    if (r === 'so') { est.compacto = true; render(); window.leonidaMapaSoIds(resultado.ordem.slice(), 'Rota'); return; }
    if (r === 'ir') { focar(porId.get(resultado.ordem[Number(b.dataset.i)])); }
  });
  painel.addEventListener('change', (ev) => {
    if (ev.target.dataset.r === 'limite') { est.limite = Number(ev.target.value); salvar(); render(); }
  });
  botao.addEventListener('click', () => {
    if (est.aberto && est.compacto) { est.compacto = false; render(); return; }
    est.aberto = !est.aberto;
    est.compacto = false;
    if (est.aberto && est.ordem.length && !resultado && !calculando) {
      // Rota salva de antes: refaz o traçado (rápido, sem mudar a ordem)
      const porId = new Map(pins().map((p) => [p.id, p]));
      const lista = est.ordem.map((id) => porId.get(id)).filter((p) => p && !feito(p));
      if (lista.length) pedirCalculo(lista, pontoInicial(lista), false);
    }
    render(); desenhar();
  });

  function alternar(k) {
    const i = est.cats.indexOf(k);
    if (i >= 0) est.cats.splice(i, 1); else est.cats.push(k);
    salvar();
    if (resultado) status('Categorias mudaram: toque em Gerar de novo para aplicar.');
    if (i < 0) est.aberto = true;
    render(); desenhar();
  }

  /* ---------- Ficha do ponto: "＋ Rota: categoria" ---------- */
  if (typeof showPoint === 'function') {
    const prev = showPoint;
    window.showPoint = showPoint = function (point) {
      const r = prev.apply(this, arguments);
      try {
        const acoesPd = document.querySelector('#mapDetail .pd-actions');
        if (acoesPd && point && !String(point.id).startsWith('personal-') && !local(point)) {
          const k = chaveDe(point), on = est.cats.includes(k);
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'pd-rota' + (on ? ' on' : '');
          b.textContent = on ? `✓ Na rota: ${rotulo(k)} (tirar)` : `＋ Rota: ${rotulo(k)}`;
          b.addEventListener('click', () => { alternar(k); b.classList.toggle('on'); b.textContent = est.cats.includes(k) ? `✓ Na rota: ${rotulo(k)} (tirar)` : `＋ Rota: ${rotulo(k)}`; });
          acoesPd.append(b);
        }
      } catch (_) { /* ficha sem ações */ }
      return r;
    };
  }

  /* ---------- Marcou algo: a rota segue ---------- */
  if (typeof saveMapProgress === 'function') {
    const prev = saveMapProgress;
    window.saveMapProgress = saveMapProgress = function () { const r = prev.apply(this, arguments); setTimeout(atualizarDepoisDeMarcar, 50); return r; };
  }
  if (typeof save === 'function') {
    const prev = save;
    window.save = save = function () { const r = prev.apply(this, arguments); setTimeout(atualizarDepoisDeMarcar, 50); return r; };
  }

  function limparTudo() { if (worker) { worker.terminate(); worker = null; } calculando = false; resultado = null; est.ordem = []; est.cats = []; est.aberto = false; est.compacto = false; msg = ''; salvar(); desenhar(); render(); }
  window.leonidaRota = { categorias: () => est.cats.slice(), alternar, gerar, limpar: limparTudo, estado: () => ({ ...est, resultado }) };
  render();
})();
