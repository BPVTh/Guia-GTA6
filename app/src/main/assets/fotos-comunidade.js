/* Guia de Leonida — fotos da comunidade.
   No painel do ponto e na ficha: "Enviar foto" abre a câmera ou a galeria. A foto é reduzida (webp, até 1600 px,
   sem dados de localização), fica guardada no aparelho e aparece na hora para quem tirou; se quiser, marca o item
   como concluído. Se a pessoa deixar, ela vai para o servidor e espera a aprovação do dono do guia.
   Uma vez por semana, com internet, o app baixa a lista das fotos aprovadas e mostra nas fichas, com o crédito. */
(function () {
  'use strict';
  if (typeof DATA === 'undefined') return;

  const SERV = String(window.LEONIDA_FOTOS_SERVIDOR || '').replace(/\/+$/, '');
  const ONLINE_OK = /^https:\/\//.test(SERV) && !/SEU-SUBDOMINIO/.test(SERV);
  const LISTA_KEY = 'leonida-fotos-comunidade-v1';
  const APELIDO_KEY = 'leonida-fotos-apelido';
  const APARELHO_KEY = 'leonida-fotos-aparelho';
  const SEMANA = 7 * 24 * 3600 * 1000;
  const MAX_LADO = 1600;

  const esc_ = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ler = (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, v); } catch (_) { /* sem espaço: segue */ } };

  function aparelho() {
    let id = ler(APARELHO_KEY);
    if (!id) {
      const b = new Uint8Array(16);
      (window.crypto || {}).getRandomValues ? crypto.getRandomValues(b) : b.forEach((_, i) => { b[i] = Math.random() * 256; });
      id = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
      gravar(APARELHO_KEY, id);
    }
    return id;
  }

  /* ---------- chave de cada item: o ponto do mapa (p:) ou a ficha sem ponto (f:) ---------- */
  const fichaDoPonto = (p) => (typeof guideByPin !== 'undefined' && guideByPin.get(p.id)) || null;
  const pontoDaFicha = (e) => (typeof pinByGuide !== 'undefined' && pinByGuide.get(e.id)) || null;
  const chaveDoPonto = (p) => 'p:' + p.id;
  const chaveDaFicha = (e) => { const p = pontoDaFicha(e); return p ? chaveDoPonto(p) : 'f:' + e.id; };
  function chavesDaFicha(e) {
    const ks = new Set(['f:' + e.id]);
    const p = pontoDaFicha(e); if (p) ks.add(chaveDoPonto(p));
    if (typeof guideByPin !== 'undefined') for (const [pid, f] of guideByPin) if (f === e) ks.add('p:' + pid);
    return [...ks];
  }
  function chavesDoPonto(p) {
    const e = fichaDoPonto(p);
    return e ? [...new Set([chaveDoPonto(p), ...chavesDaFicha(e)])] : [chaveDoPonto(p)];
  }

  /* ---------- fotos do próprio aparelho (IndexedDB) ---------- */
  let dbP = null;
  function db() {
    if (dbP) return dbP;
    dbP = new Promise((ok, falha) => {
      try {
        const r = indexedDB.open('leonida-fotos', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('minhas', { keyPath: 'chave' });
        r.onsuccess = () => ok(r.result);
        r.onerror = () => falha(r.error);
      } catch (e) { falha(e); }
    });
    return dbP;
  }
  async function minha(chave) {
    try {
      const d = await db();
      return await new Promise((ok) => { const t = d.transaction('minhas').objectStore('minhas').get(chave); t.onsuccess = () => ok(t.result || null); t.onerror = () => ok(null); });
    } catch (_) { return null; }
  }
  async function guardarMinha(reg) {
    const d = await db();
    await new Promise((ok, falha) => { const t = d.transaction('minhas', 'readwrite'); t.objectStore('minhas').put(reg); t.oncomplete = ok; t.onerror = () => falha(t.error); });
  }
  async function apagarMinha(chave) {
    try { const d = await db(); await new Promise((ok) => { const t = d.transaction('minhas', 'readwrite'); t.objectStore('minhas').delete(chave); t.oncomplete = ok; t.onerror = ok; }); } catch (_) { /* segue */ }
  }
  async function todasMinhas() {
    try {
      const d = await db();
      return await new Promise((ok) => { const t = d.transaction('minhas').objectStore('minhas').getAll(); t.onsuccess = () => ok(t.result || []); t.onerror = () => ok([]); });
    } catch (_) { return []; }
  }

  /* ---------- reduzir a foto (sai sem EXIF: o canvas não copia localização nem modelo do celular) ---------- */
  async function reduzir(arquivo) {
    let img;
    try { img = await createImageBitmap(arquivo, { imageOrientation: 'from-image' }); } catch (_) {
      img = await new Promise((ok, falha) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => falha(new Error('Não deu para abrir a foto.')); i.src = URL.createObjectURL(arquivo); });
    }
    const w0 = img.width || img.naturalWidth, h0 = img.height || img.naturalHeight;
    const k = Math.min(1, MAX_LADO / Math.max(w0, h0));
    const c = document.createElement('canvas');
    c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = (t, q) => new Promise((ok) => c.toBlob(ok, t, q));
    let b = await blob('image/webp', 0.8);
    if (!b || b.type !== 'image/webp') b = await blob('image/jpeg', 0.85);
    if (!b) throw new Error('Não deu para preparar a foto.');
    return b;
  }

  /* ---------- envio ---------- */
  async function enviar(reg) {
    if (!ONLINE_OK) return { ok: false, erro: 'O servidor das fotos ainda não foi configurado.' };
    const r = await fetch(SERV + '/enviar', {
      method: 'POST',
      headers: {
        'Content-Type': reg.blob.type,
        'X-Ponto': encodeURIComponent(reg.chave),
        'X-Nome': encodeURIComponent(reg.nome || ''),
        'X-Apelido': encodeURIComponent(reg.apelido || ''),
        'X-Aparelho': aparelho(),
        'X-Versao': encodeURIComponent(window.LEONIDA_VERSAO || ''),
      },
      body: reg.blob,
    });
    let d = {};
    try { d = await r.json(); } catch (_) { d = { ok: false, erro: 'Resposta estranha do servidor.' }; }
    return d;
  }
  // fotos que não subiram (sem internet na hora) tentam de novo quando o app abre com internet
  async function reenviarPendentes() {
    if (!ONLINE_OK || !navigator.onLine) return;
    for (const reg of await todasMinhas()) {
      if (reg.estado !== 'na-fila') continue;
      try {
        const d = await enviar(reg);
        if (d.ok) { reg.estado = 'enviada'; reg.idServidor = d.id; await guardarMinha(reg); }
        else if (d.erro && !/Limite|cheia/.test(d.erro)) { reg.estado = 'recusada-envio'; reg.erro = d.erro; await guardarMinha(reg); }
      } catch (_) { return; }
    }
  }

  /* ---------- lista das fotos aprovadas (uma vez por semana) ---------- */
  let lista = null;
  try { lista = JSON.parse(ler(LISTA_KEY) || 'null'); } catch (_) { lista = null; }
  async function atualizarLista(forcar) {
    if (!ONLINE_OK || !navigator.onLine) return false;
    if (!forcar && lista && Date.now() - (lista.quando || 0) < SEMANA) return false;
    try {
      const r = await fetch(SERV + '/lista.json', { cache: 'no-cache' });
      if (!r.ok) return false;
      const d = await r.json();
      if (!d || typeof d.fotos !== 'object') return false;
      lista = { quando: Date.now(), fotos: d.fotos, pontos: Array.isArray(d.pontos) ? d.pontos.slice(0, 5000) : [], gerado: d.gerado };
      gravar(LISTA_KEY, JSON.stringify(lista));
      return true;
    } catch (_) { return false; }
  }
  window.leonidaFotosAtualizar = () => atualizarLista(true);
  const daComunidade = (chaves) => {
    if (!lista || !lista.fotos) return [];
    const vistos = new Set(), out = [];
    for (const k of chaves) for (const f of lista.fotos[k] || []) if (f && f.id && !vistos.has(f.id)) { vistos.add(f.id); out.push(f); }
    return out;
  };
  const urlFoto = (f) => SERV + '/foto/' + encodeURIComponent(f.id) + '.webp';

  /* ---------- bloco mostrado no painel e na ficha ---------- */
  const css = document.createElement('style');
  css.textContent = `
    .fc-bloco { margin: 10px 0; display: grid; gap: 8px; }
    .fc-bloco .fc-fotos { display: grid; gap: 8px; }
    .fc-bloco figure { margin: 0; }
    .fc-bloco img { width: 100%; max-height: 240px; object-fit: cover; border-radius: 10px; background: #0003; cursor: zoom-in; }
    .fc-bloco figcaption { font-size: 12px; opacity: .8; margin-top: 3px; }
    .fc-enviar { width: 100%; }
    .fc-nota { font-size: 12px; opacity: .75; margin: 0; }
    .fc-modal { position: fixed; inset: 0; z-index: 99990; background: #000b; display: flex; align-items: flex-end; justify-content: center; }
    .fc-caixa { width: min(560px, 100%); max-height: 92vh; overflow: auto; background: #1c1726; color: #f4effa; border-radius: 16px 16px 0 0;
      padding: 16px 16px calc(env(safe-area-inset-bottom, 0px) + 16px); display: grid; gap: 12px; }
    .fc-caixa h3 { margin: 0; font-size: 17px; }
    .fc-caixa img { width: 100%; max-height: 40vh; object-fit: contain; border-radius: 10px; background: #000; }
    .fc-caixa label { display: flex; gap: 10px; align-items: flex-start; font-size: 14px; }
    .fc-caixa input[type=text] { width: 100%; padding: 10px; border-radius: 10px; border: 1px solid #4a3f63; background: #2a2340; color: inherit; font: inherit; }
    .fc-caixa .fc-bts { display: flex; gap: 8px; } .fc-caixa .fc-bts button { flex: 1; }
    .fc-caixa .fc-erro { color: #ff9aa8; font-size: 13px; margin: 0; }`;
  document.head.appendChild(css);

  function figura(src, legenda, extra) {
    return `<figure class="pd-photo fc-foto v3-fotoficha"${extra || ''}><img src="${esc_(src)}" alt="${esc_(legenda)}" loading="lazy" decoding="async" onerror="this.closest('figure').remove()"><figcaption>${esc_(legenda)}</figcaption></figure>`;
  }
  const ESTADO = {
    'enviada': 'Enviada: aparece para todos depois de aprovada.',
    'na-fila': 'Ainda não subiu (sem internet): o app tenta de novo sozinho.',
    'so-aqui': 'Guardada só no seu aparelho.',
    'recusada-envio': 'O servidor não aceitou esta foto.',
  };
  function bloco(chave, nome, chaves, onde) {
    const com = daComunidade(chaves);
    const figs = com.map((f) => figura(urlFoto(f), f.apelido ? `Foto da comunidade · por ${f.apelido}` : 'Foto da comunidade')).join('');
    return `<div class="fc-bloco" data-fc-chave="${esc_(chave)}" data-fc-nome="${esc_(nome)}" data-fc-onde="${onde}">
      <div class="fc-fotos">${figs}<div class="fc-minha"></div></div>
      <button type="button" class="fc-enviar">📷 Enviar foto deste lugar</button>
      ${com.length ? '<p class="fc-nota">Fotos da comunidade precisam de internet para aparecer.</p>' : ''}
    </div>`;
  }
  async function preencherMinha(el) {
    const caixa = el.querySelector('.fc-minha'); if (!caixa) return;
    const reg = await minha(el.dataset.fcChave);
    if (!reg || !reg.blob) { caixa.innerHTML = ''; return; }
    const url = URL.createObjectURL(reg.blob);
    caixa.innerHTML = figura(url, 'Sua foto · ' + (ESTADO[reg.estado] || '')) +
      '<button type="button" class="fc-apagar" style="font-size:13px">Apagar minha foto deste aparelho</button>';
    el.querySelector('.fc-enviar').textContent = '📷 Trocar minha foto';
  }
  function preencherTodos(raiz) { for (const el of (raiz || document).querySelectorAll('.fc-bloco')) preencherMinha(el); }

  // Painel do ponto no mapa
  if (typeof showPoint === 'function') {
    const prev = showPoint;
    window.showPoint = showPoint = function (point) {
      const r = prev.apply(this, arguments);
      try {
        const det = document.getElementById('mapDetail');
        const ancora = det && det.querySelector('.pd-actions');
        if (point && ancora && !det.querySelector('.fc-bloco')) {
          ancora.insertAdjacentHTML('afterend', bloco(chaveDoPonto(point), typeof pointLabel === 'function' ? pointLabel(point) : point.name, chavesDoPonto(point), 'mapa'));
          preencherTodos(det);
        }
      } catch (_) { /* o painel segue sem as fotos */ }
      return r;
    };
  }
  // Ficha da Lista: no fim
  if (typeof stepHTML === 'function') {
    const prevStep = stepHTML;
    stepHTML = function (e) {
      const html = prevStep(e);
      try { setTimeout(() => preencherTodos(), 0); return html + bloco(chaveDaFicha(e), e.title, chavesDaFicha(e), 'ficha'); } catch (_) { return html; }
    };
  }

  /* ---------- janela de envio ---------- */
  function escolherArquivo() {
    return new Promise((ok) => {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'image/*';
      inp.style.display = 'none';
      inp.onchange = () => { ok(inp.files && inp.files[0] || null); inp.remove(); };
      document.body.appendChild(inp);
      inp.click();
    });
  }
  function marcarConcluido(chave) {
    try {
      if (chave.startsWith('p:')) {
        const id = chave.slice(2);
        const p = (typeof pointsById !== 'undefined' && pointsById.get(id)) || (cartography.pins || []).find((x) => x.id === id);
        const e = p && fichaDoPonto(p);
        if (e && typeof setGuideDone === 'function') { if (!isDone(e)) setGuideDone(e, true); }
        else if (p && typeof mapProgress !== 'undefined' && !mapProgress.found.includes(p.id)) { mapProgress.found.push(p.id); if (typeof saveMapProgress === 'function') saveMapProgress(); }
      } else {
        const e = DATA.entries.find((x) => x.id === chave.slice(2));
        if (e && typeof setGuideDone === 'function' && !isDone(e)) setGuideDone(e, true);
      }
      if (typeof render === 'function') render();
      if (typeof window.leonidaRedesenharAgora === 'function') window.leonidaRedesenharAgora();
    } catch (_) { /* segue */ }
  }

  async function abrirEnvio(el) {
    const arquivo = await escolherArquivo();
    if (!arquivo) return;
    let blob;
    try { blob = await reduzir(arquivo); } catch (err) { alert(err.message || 'Não deu para abrir a foto.'); return; }
    const chave = el.dataset.fcChave, nome = el.dataset.fcNome;
    const url = URL.createObjectURL(blob);
    const m = document.createElement('div');
    m.className = 'fc-modal';
    m.innerHTML = `<div class="fc-caixa" role="dialog" aria-label="Enviar foto">
      <h3>${esc_(nome)}</h3>
      <img src="${url}" alt="Sua foto">
      <label><input type="checkbox" class="fc-concluir" checked> Marcar como concluído</label>
      <label><input type="checkbox" class="fc-compartilhar" ${ONLINE_OK ? 'checked' : 'disabled'}> Compartilhar com os outros jogadores${ONLINE_OK ? ' (passa pela aprovação antes de aparecer)' : ' (o servidor das fotos ainda não está ligado)'}</label>
      <input type="text" class="fc-apelido" maxlength="24" placeholder="Seu apelido nos créditos (opcional)" value="${esc_(ler(APELIDO_KEY) || '')}">
      <p class="fc-nota">A foto sai sem localização e sem dados do celular. Não envie fotos com o seu nome de usuário, rostos de pessoas reais ou qualquer coisa que não seja do jogo.</p>
      <p class="fc-erro" hidden></p>
      <div class="fc-bts"><button type="button" class="fc-cancelar">Cancelar</button><button type="button" class="fc-salvar pd-main">Salvar</button></div>
    </div>`;
    document.body.appendChild(m);
    const fechar = () => { URL.revokeObjectURL(url); m.remove(); };
    m.addEventListener('click', (ev) => { if (ev.target === m) fechar(); });
    m.querySelector('.fc-cancelar').onclick = fechar;
    m.querySelector('.fc-salvar').onclick = async () => {
      const bt = m.querySelector('.fc-salvar'); bt.disabled = true; bt.textContent = 'Salvando…';
      const apelido = m.querySelector('.fc-apelido').value.trim().slice(0, 24);
      gravar(APELIDO_KEY, apelido);
      const compartilhar = m.querySelector('.fc-compartilhar').checked;
      const reg = { chave, nome, apelido, blob, quando: Date.now(), estado: compartilhar ? 'na-fila' : 'so-aqui' };
      try { await guardarMinha(reg); } catch (_) {
        const e = m.querySelector('.fc-erro'); e.hidden = false; e.textContent = 'Não deu para guardar a foto no aparelho (sem espaço?).';
        bt.disabled = false; bt.textContent = 'Salvar'; return;
      }
      if (m.querySelector('.fc-concluir').checked) marcarConcluido(chave);
      if (compartilhar && navigator.onLine) {
        bt.textContent = 'Enviando…';
        try {
          const d = await enviar(reg);
          if (d.ok) { reg.estado = 'enviada'; reg.idServidor = d.id; }
          else if (d.erro && /Limite|cheia/.test(d.erro)) { reg.estado = 'na-fila'; alert(d.erro + ' A foto fica guardada e o app tenta de novo depois.'); }
          else { reg.estado = 'recusada-envio'; reg.erro = d.erro; alert(d.erro || 'O servidor não aceitou a foto.'); }
          await guardarMinha(reg);
        } catch (_) { /* sem internet de verdade: fica na fila */ }
      }
      fechar();
      preencherTodos();
    };
  }

  document.addEventListener('click', async (ev) => {
    const bt = ev.target.closest && ev.target.closest('.fc-enviar, .fc-apagar');
    if (!bt) return;
    ev.preventDefault(); ev.stopPropagation();
    const el = bt.closest('.fc-bloco'); if (!el) return;
    if (bt.classList.contains('fc-apagar')) {
      if (!confirm('Apagar a sua foto deste aparelho? (Se já foi enviada, ela continua na fila de aprovação.)')) return;
      await apagarMinha(el.dataset.fcChave);
      el.querySelector('.fc-enviar').textContent = '📷 Enviar foto deste lugar';
      preencherTodos();
      return;
    }
    abrirEnvio(el);
  }, true);

  /* ---------- pontos novos no mapa: com tipo, anotação e, se quiser, para todos ---------- */
  // os tipos vêm das categorias do filtro do mapa, nos mesmos grupos (Colecionáveis, Crime e dinheiro…)
  const tiposDoMapa = () => {
    const sel = document.getElementById('mapCategory');
    if (!sel) return [];
    const out = [], vistos = new Set();
    for (const g of sel.querySelectorAll('optgroup')) {
      if (/Tipo de conteúdo/i.test(g.label)) continue;
      const ops = [...g.querySelectorAll('option')].filter((o) => o.value && !o.value.startsWith('__') && !vistos.has(o.value));
      ops.forEach((o) => vistos.add(o.value));
      if (ops.length) out.push([g.label, ops.map((o) => [o.value, o.textContent])]);
    }
    return out;
  };
  const ULTIMO_TIPO = 'leonida-ponto-ultimo-tipo';
  window.leonidaPedirPonto = function (pos, criar) {
    const tipos = tiposDoMapa();
    const ult = ler(ULTIMO_TIPO) || '';
    const m = document.createElement('div');
    m.className = 'fc-modal';
    m.innerHTML = `<div class="fc-caixa" role="dialog" aria-label="Novo ponto">
      <h3>Novo ponto no mapa</h3>
      <input type="text" class="fc-nome" maxlength="160" placeholder="Nome do ponto (ex.: caixa de correio atrás do bar)">
      <label style="display:grid;gap:4px">Tipo do ponto
        <select class="fc-tipo" style="padding:10px;border-radius:10px;border:1px solid #4a3f63;background:#2a2340;color:inherit;font:inherit">
          <option value="">Ponto pessoal (sem tipo)</option>
          ${tipos.map(([g, ops]) => `<optgroup label="${esc_(g)}">${ops.map(([v, n]) => `<option value="${esc_(v)}"${v === ult ? ' selected' : ''}>${esc_(n)}</option>`).join('')}</optgroup>`).join('')}
        </select></label>
      <input type="text" class="fc-nota-ponto" maxlength="300" placeholder="Anotação (opcional): como chegar, o que tem">
      <label><input type="checkbox" class="fc-compartilhar" ${ONLINE_OK ? '' : 'disabled'}> Enviar para os outros jogadores${ONLINE_OK ? ' (passa pela aprovação antes de aparecer)' : ' (o servidor ainda não está ligado)'}</label>
      <input type="text" class="fc-apelido" maxlength="24" placeholder="Seu apelido nos créditos (opcional)" value="${esc_(ler(APELIDO_KEY) || '')}" hidden>
      <p class="fc-erro" hidden></p>
      <div class="fc-bts"><button type="button" class="fc-cancelar">Cancelar</button><button type="button" class="fc-salvar pd-main">Criar ponto</button></div>
    </div>`;
    document.body.appendChild(m);
    const $m = (s) => m.querySelector(s);
    $m('.fc-compartilhar').addEventListener('change', () => { $m('.fc-apelido').hidden = !$m('.fc-compartilhar').checked; });
    const fechar = () => m.remove();
    m.addEventListener('click', (ev) => { if (ev.target === m) fechar(); });
    $m('.fc-cancelar').onclick = fechar;
    setTimeout(() => $m('.fc-nome').focus(), 50);
    $m('.fc-salvar').onclick = async () => {
      const nome = $m('.fc-nome').value.trim();
      const kind = $m('.fc-tipo').value;
      const nota = $m('.fc-nota-ponto').value.trim();
      if (!nome) { const e = $m('.fc-erro'); e.hidden = false; e.textContent = 'Dê um nome ao ponto.'; return; }
      gravar(ULTIMO_TIPO, kind);
      const ponto = criar({ name: nome, kind, nota });
      if (ponto && $m('.fc-compartilhar').checked && ONLINE_OK) {
        const apelido = $m('.fc-apelido').value.trim().slice(0, 24);
        gravar(APELIDO_KEY, apelido);
        const reg = { nome, kind, nota, apelido, x: Math.round(pos.x * 1000) / 1000, y: Math.round(pos.y * 1000) / 1000, bairro: ponto.hood || '', local: ponto.id };
        filaPontos.push(reg); salvarFilaPontos();
        enviarPontos();
      }
      fechar();
    };
  };
  const FILA_PONTOS = 'leonida-pontos-fila-v1';
  let filaPontos = [];
  try { filaPontos = JSON.parse(ler(FILA_PONTOS) || '[]') || []; } catch (_) { filaPontos = []; }
  const salvarFilaPontos = () => gravar(FILA_PONTOS, JSON.stringify(filaPontos.slice(0, 200)));
  let enviando = false;
  async function enviarPontos() {
    if (enviando || !ONLINE_OK || !navigator.onLine || !filaPontos.length) return;
    enviando = true;
    try {
      while (filaPontos.length) {
        const reg = filaPontos[0];
        let d;
        try {
          const r = await fetch(SERV + '/ponto', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Aparelho': aparelho(), 'X-Versao': encodeURIComponent(window.LEONIDA_VERSAO || '') },
            body: JSON.stringify({ nome: reg.nome, kind: reg.kind, nota: reg.nota, apelido: reg.apelido, x: reg.x, y: reg.y, bairro: reg.bairro }) });
          d = await r.json();
        } catch (_) { break; }
        if (d && d.erro && /Limite|cheia/.test(d.erro)) break;
        filaPontos.shift(); salvarFilaPontos();
      }
    } finally { enviando = false; }
  }

  // pontos aprovados da comunidade entram no mapa como os outros (dá para marcar, filtrar e buscar)
  function pontosDaComunidade() {
    if (!lista || !Array.isArray(lista.pontos) || typeof cartography === 'undefined') return false;
    const meus = (typeof mapProgress !== 'undefined' && mapProgress.custom) || [];
    const ja = new Set(cartography.pins.map((p) => p.id));
    let novos = 0;
    for (const c of lista.pontos) {
      if (!c || !c.id || !Number.isFinite(c.x) || !Number.isFinite(c.y)) continue;
      const id = 'comunidade-' + c.id;
      if (ja.has(id)) continue;
      // o seu próprio ponto, já no seu mapa, não aparece duas vezes
      if (meus.some((p) => Math.hypot(p.x - c.x, p.y - c.y) < 0.05 && (p.kind || '__personal') === (c.kind || '__personal'))) continue;
      const kind = /^[a-z_]{2,30}$/.test(c.kind || '') ? c.kind : 'other';
      const rot = (typeof mapLabels !== 'undefined' && mapLabels[kind]) || 'Ponto da comunidade';
      const p = {
        id, kind, x: c.x, y: c.y, name: String(c.nome || rot).slice(0, 160), type: rot, comunidade: true,
        description: [c.nota, 'Ponto enviado pela comunidade' + (c.apelido ? ` (por ${c.apelido})` : '') + '.'].filter(Boolean).join(' '),
      };
      p.namePT = p.name; p.descPT = p.description;
      if (window.leonidaPrepararPonto) window.leonidaPrepararPonto(p);
      cartography.pins.push(p);
      if (typeof pointsById !== 'undefined' && pointsById.set) pointsById.set(id, p);
      ja.add(id); novos++;
    }
    if (novos && typeof refreshMapResults === 'function') { try { refreshMapResults(false); } catch (_) { /* segue */ } }
    return novos > 0;
  }
  pontosDaComunidade();
  window.leonidaAplicarListaComunidade = (d) => { lista = { quando: Date.now(), fotos: d.fotos || {}, pontos: d.pontos || [] }; return pontosDaComunidade(); };

  // link "#ponto=x,y" (usado na página de aprovação): abre o mapa naquele lugar, com uma marca temporária
  function irParaPonto() {
    const m = /[#&]ponto=([0-9.]+)(?:%2C|,)([0-9.]+)/i.exec(location.hash || '');
    if (!m || typeof setTab !== 'function') return;
    const x = parseFloat(m[1]), y = parseFloat(m[2]);
    if (!(x >= 0 && x <= 1024 && y >= 0 && y <= 1024)) return;
    setTab('map');
    setTimeout(() => {
      try {
        if (typeof mapView === 'undefined' || !mapView) return;
        mapView.setView([-y, x], 5);
        const mk = L.circleMarker([-y, x], { radius: 14, color: '#ff4fa3', weight: 4, fillOpacity: 0.15 }).addTo(mapView);
        setTimeout(() => mk.remove(), 60000);
      } catch (_) { /* segue */ }
    }, 600);
  }
  if (document.readyState === 'complete') setTimeout(irParaPonto, 800); else window.addEventListener('load', () => setTimeout(irParaPonto, 800));
  window.addEventListener('hashchange', irParaPonto);

  // ao abrir o app: lista da semana e reenvio do que ficou na fila (sem atrasar a abertura)
  const depois = () => setTimeout(async () => {
    const mudou = await atualizarLista(false);
    await reenviarPendentes();
    await enviarPontos();
    if (mudou) { preencherTodos(); pontosDaComunidade(); }
  }, 4000);
  if (document.readyState === 'complete') depois(); else window.addEventListener('load', depois);
  window.addEventListener('online', () => { reenviarPendentes(); enviarPontos(); atualizarLista(false).then((m) => { if (m) pontosDaComunidade(); }); });
}());
