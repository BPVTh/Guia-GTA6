/* Guia de Leonida — ferramentas para achar e marcar o que já foi feito:
   histórico com desfazer, "vi, mas não terminei", marcar vários de uma vez,
   conferir com o menu do jogo e marcar o que está perto no mapa. */
(function () {
  if (typeof DATA === 'undefined' || typeof state === 'undefined') return;
  const HKEY = 'leonida-historico-v1';
  const CKEY = 'leonida-conferencia-v1';
  const byId = new Map(DATA.entries.map((e) => [e.id, e]));
  const pinsById = new Map(((window.LEONIDA_CARTOGRAPHY || {}).pins || []).map((p) => [p.id, p]));
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (_) { return d; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* sem armazenamento */ } };
  const fmtN = (n) => Number(n).toLocaleString('pt-BR');

  /* ---------- 0. Regiões: o que outro arquivo mudou volta para o condado certo; filtro por bairro ---------- */
  {
    const ZN = new Set([...(window.LEONIDA_ORDEM_REGIOES || []), window.LEONIDA_SEM_REGIAO]);
    for (const e of DATA.entries) if (!ZN.has(e.region)) e.region = e.county || window.LEONIDA_SEM_REGIAO;
    const prevF = filtered;
    window.filtered = filtered = function () {
      const sel = $('region');
      const v = sel ? sel.value : '';
      if (!v.startsWith('área:')) return prevF.apply(this, arguments);
      sel.value = '';
      let list;
      try { list = prevF.apply(this, arguments); } finally { sel.value = v; }
      const h = v.slice(5);
      return list.filter((e) => e.hood === h);
    };
  }

  /* ---------- 1. Histórico: registra cada marcação, de qualquer tela ---------- */
  let hist = load(HKEY, []);
  let snap = new Map(DATA.entries.map((e) => [e.id, isDone(e)]));
  let pinSnap = new Set(typeof mapProgress !== 'undefined' ? mapProgress.found : []);
  let quiet = false;
  function log(item) { hist.unshift({ ...item, t: Date.now() }); hist = hist.slice(0, 60); store(HKEY, hist); }
  const origSave = save;
  window.save = save = function () {
    // Missão com atividades separadas (ex.: as 7 acrobacias): fica concluída quando todas estiverem
    for (const [pai, filhas] of Object.entries(window.LEONIDA_FILHAS || {})) {
      const p = byId.get(pai); if (!p) continue;
      const all = filhas.every((id) => byId.get(id) && isDone(byId.get(id)));
      if (all && !isDone(p)) state[pai] = { ...state[pai], done: true };
    }
    const r = origSave.apply(this, arguments);
    if (!quiet) for (const e of DATA.entries) {
      const d = isDone(e);
      if (snap.get(e.id) !== d) { log({ k: 'e', id: e.id, done: d }); snap.set(e.id, d); }
    }
    else snap = new Map(DATA.entries.map((e) => [e.id, isDone(e)]));
    return r;
  };
  if (typeof saveMapProgress === 'function') {
    const origMap = saveMapProgress;
    window.saveMapProgress = saveMapProgress = function () {
      const r = origMap.apply(this, arguments);
      const now = new Set(mapProgress.found);
      if (!quiet) {
        for (const id of now) if (!pinSnap.has(id)) log({ k: 'p', id, done: true });
        for (const id of pinSnap) if (!now.has(id)) log({ k: 'p', id, done: false });
      }
      pinSnap = now;
      return r;
    };
  }
  const nameOf = (h) => h.k === 'e' ? (byId.get(h.id)?.title || h.id) : (pinsById.get(h.id) ? pointLabel(pinsById.get(h.id)) : h.id);
  const whereOf = (h) => h.k === 'e' ? [byId.get(h.id)?.cat, byId.get(h.id)?.region].filter(Boolean).join(' · ') : [pinsById.get(h.id) && pointCategory(pinsById.get(h.id)), pinsById.get(h.id)?.area].filter(Boolean).join(' · ');

  function setEntry(e, done) {
    if (e.target > 0) { state[e.id] = { ...state[e.id], count: done ? e.target : 0 }; save(); }
    else if (typeof setGuideDone === 'function') setGuideDone(e, done);
    else { state[e.id] = { ...state[e.id], done }; save(); }
    if (done && state[e.id]?.seen) { delete state[e.id].seen; save(); }
  }
  function setPin(p, done) {
    const e = guideByPin.get(p.id);
    if (e && !e.target) { setEntry(e, done); mapProgress.found = mapProgress.found.filter((id) => id !== p.id); }
    else mapProgress.found = done ? [...new Set([...mapProgress.found, p.id])] : mapProgress.found.filter((id) => id !== p.id);
    saveMapProgress();
  }
  window.leonidaMarcarPonto = setPin;
  function refreshAll() {
    try { render(); } catch (_) { /* tela fechada */ }
    try { if (typeof mapView !== 'undefined' && mapView) refreshMapResults(false); } catch (_) { /* mapa fechado */ }
  }

  /* ---------- Painel em tela cheia (volta com o botão Voltar do celular) ---------- */
  const panel = document.createElement('section');
  panel.className = 'v2-panel'; panel.hidden = true;
  document.body.appendChild(panel);
  let panelOpen = false;
  function openPanel(title, sub, html, bind) {
    panel.innerHTML = `<div class="v2-panel-head"><button type="button" class="v2-icon-btn" data-pclose aria-label="Voltar">‹</button><div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div></div><div class="v2-panel-body">${html}</div>`;
    panel.hidden = false;
    document.body.classList.add('v2-panel-on');
    if (!panelOpen) { history.pushState({ v2panel: 1 }, ''); panelOpen = true; }
    panel.querySelector('[data-pclose]').onclick = () => history.back();
    if (bind) bind(panel);
  }
  function closePanel() { panel.hidden = true; panelOpen = false; document.body.classList.remove('v2-panel-on'); }
  window.addEventListener('popstate', () => { if (panelOpen) closePanel(); });

  /* ---------- 2. Marcados recentemente ---------- */
  function when(t) {
    const m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return 'agora'; if (m < 60) return `há ${m} min`;
    const h = Math.round(m / 60); if (h < 24) return `há ${h} h`;
    return new Date(t).toLocaleDateString('pt-BR');
  }
  function openRecentes() {
    const rows = hist.map((h, i) => `<div class="v2-hrow"><span class="v2-hmark ${h.done ? 'ok' : ''}">${h.done ? '✓' : '↺'}</span>
      <button type="button" class="v2-hname" data-hopen="${i}"><b>${esc(nameOf(h))}</b><small>${h.done ? 'Marcado' : 'Desmarcado'} ${when(h.t)}${whereOf(h) ? ' · ' + esc(whereOf(h)) : ''}</small></button>
      <button type="button" class="v2-hundo" data-hundo="${i}">Desfazer</button></div>`).join('');
    openPanel('Marcados recentemente', 'As últimas 60 marcações. Toque em Desfazer para voltar como estava.',
      rows || '<p class="v2-empty">Nada marcado ainda.</p>', (p) => {
        p.onclick = (ev) => {
          const u = ev.target.closest('[data-hundo]');
          const o = ev.target.closest('[data-hopen]');
          if (u) {
            const h = hist[Number(u.dataset.hundo)];
            if (h.k === 'e' && byId.get(h.id)) setEntry(byId.get(h.id), !h.done);
            if (h.k === 'p' && pinsById.get(h.id)) setPin(pinsById.get(h.id), !h.done);
            refreshAll(); openRecentes();
          } else if (o) {
            const h = hist[Number(o.dataset.hopen)];
            const e = h.k === 'e' ? byId.get(h.id) : guideByPin.get(h.id);
            history.back();
            setTimeout(() => { if (e) showGuideEntry(e); else if (pinsById.get(h.id)) { setTab('map'); setTimeout(() => locatePoint(pinsById.get(h.id)), 300); } }, 60);
          }
        };
      });
  }

  /* ---------- 3. Conferir com o menu do jogo ---------- */
  const THEMES = window.LEONIDA_THEMES || [];
  function openConferir() {
    const saved = load(CKEY, {});
    const cats = [...new Set(DATA.entries.filter((e) => e.group === 'completar').map((e) => e.cat))];
    const ordered = [];
    for (const [, label, list] of THEMES) {
      const mine = cats.filter((c) => list.includes(c));
      if (mine.length) ordered.push([label, mine]);
    }
    const rest = cats.filter((c) => !ordered.some(([, l]) => l.includes(c)));
    if (rest.length) ordered.push(['Outros', rest]);
    const row = (c) => {
      const l = DATA.entries.filter((e) => e.cat === c);
      const m = l.filter(isDone).length;
      const v = saved[c];
      const diff = v === undefined || v === '' ? null : Number(v) - m;
      const msg = diff === null ? '' : diff > 0 ? `<span class="v2-cf-bad">Faltam ${fmtN(diff)} marcações no app</span>` : diff < 0 ? `<span class="v2-cf-warn">O app tem ${fmtN(-diff)} a mais que o jogo</span>` : '<span class="v2-cf-ok">Tudo certo</span>';
      return `<div class="v2-cf-row" data-cf="${esc(c)}"><div class="v2-cf-name"><b>${esc(c)}</b><small>No app: ${fmtN(m)} de ${fmtN(l.length)}</small>${msg}</div>
        <label class="v2-cf-in"><small>No jogo</small><input type="number" inputmode="numeric" min="0" max="${l.length * 2}" value="${v ?? ''}" data-cfin="${esc(c)}"></label>
        ${diff ? `<button type="button" class="v2-chip" data-cfgo="${esc(c)}">Ver pendentes</button>` : ''}</div>`;
    };
    openPanel('Conferir com o jogo', 'No jogo, abra o menu Progresso e digite quantos já fez em cada coleção. O app mostra onde está faltando marcar.',
      ordered.map(([label, l]) => `<h3 class="v2-section">${esc(label)}</h3>${l.map(row).join('')}`).join(''), (p) => {
        p.oninput = (ev) => {
          const i = ev.target.closest('[data-cfin]'); if (!i) return;
          const s = load(CKEY, {}); s[i.dataset.cfin] = i.value; store(CKEY, s);
        };
        p.onchange = (ev) => { if (ev.target.closest('[data-cfin]')) { const y = p.querySelector('.v2-panel-body').scrollTop; openConferir(); panel.querySelector('.v2-panel-body').scrollTop = y; } };
        p.onclick = (ev) => {
          const g = ev.target.closest('[data-cfgo]'); if (!g) return;
          const c = g.dataset.cfgo;
          const pend = DATA.entries.filter((e) => e.cat === c && !isDone(e));
          const porReg = {};
          pend.forEach((e) => { porReg[e.region] = (porReg[e.region] || 0) + 1; });
          const top = Object.entries(porReg).sort((a, b) => b[1] - a[1]);
          const box = g.parentElement;
          let d = box.querySelector('.v2-cf-reg');
          if (d) { d.remove(); return; }
          d = document.createElement('div'); d.className = 'v2-cf-reg v2-chipgrid';
          d.innerHTML = `<small class="v2-muted">Pendentes por região. Toque para ver a lista:</small>` + top.map(([r, n]) => `<button type="button" class="v2-chip" data-cfreg="${esc(r)}">${esc(r)} <small>${fmtN(n)}</small></button>`).join('');
          d.onclick = (e2) => {
            const b = e2.target.closest('[data-cfreg]'); if (!b) return;
            e2.stopPropagation();
            history.back();
            setTimeout(() => { $('completion').value = 'todo'; browse('', b.dataset.cfreg, c); }, 60);
          };
          box.appendChild(d);
        };
      });
  }

  /* ---------- 4. "Vi, mas não terminei" ---------- */
  const comp = $('completion');
  if (comp && ![...comp.options].some((o) => o.value === 'seen')) comp.add(new Option('Vi, mas não terminei', 'seen'), comp.options[2]);
  const prevFiltered = filtered;
  window.filtered = filtered = function () {
    if ($('completion').value !== 'seen') return prevFiltered.apply(this, arguments);
    $('completion').value = '';
    let list;
    try { list = prevFiltered.apply(this, arguments); } finally { $('completion').value = 'seen'; }
    return list.filter((e) => state[e.id]?.seen && !isDone(e));
  };
  const prevCard = card;
  window.card = card = function (e) {
    let html = prevCard(e);
    // Passos são instruções: só a atividade se marca (o Roteiro continua com as suas marcações)
    html = html.replace(/<input type="checkbox" data-step="[^"]*" data-stage="[^"]*"[^>]*>/g, '')
      .replace(/<span>\d+ \/ (\d+) etapas<\/span>/, (m, n) => `<span>${n} passos · são dicas, não precisa marcar</span>`)
      .replace(/<p class="place">\d+\/\d+ etapas • /, '<p class="place">')
      .replace('<ol class="step-list">', '<ol class="step-list v2-steps-plain">');
    if (e.group !== 'completar' || isDone(e)) return html;
    const on = Boolean(state[e.id]?.seen);
    const btn = `<div class="v2-seenrow"><button type="button" class="v2-seen ${on ? 'on' : ''}" data-v2-seen="${esc(e.id)}" aria-pressed="${on}">${on ? '👀 Vi, falta terminar' : '👀 Vi, mas não terminei'}</button></div>`;
    html = html.replace('<div class="tags">', `${btn}<div class="tags">`);
    if (on) html = html.replace(/^<article class="card/, '<article class="card v2-card-seen');
    return html;
  };
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-v2-seen]');
    if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    const id = b.dataset.v2Seen;
    const on = !state[id]?.seen;
    state[id] = { ...state[id], seen: on };
    if (!on) delete state[id].seen;
    quiet = true; save(); quiet = false;
    render();
  }, true);

  /* ---------- 5. Chips extras na lista: "Vi, não terminei" e "Marcar todos" ---------- */
  const chipsBox = $('v2Chips');
  function extraChips() {
    if (!chipsBox || chipsBox.querySelector('[data-v2-seenf]')) return;
    if (typeof tab !== 'undefined' && tab !== 'catalog') return;
    const seenOn = $('completion').value === 'seen';
    const anyFilter = $('category').value || $('region').value || $('chapter').value || $('search').value;
    let n = 0;
    try { n = filtered().filter((e) => e.group === 'completar' && !isDone(e) && !(e.target > 0)).length; } catch (_) { n = 0; }
    const html = `<button type="button" class="v2-chip v2-chip-toggle ${seenOn ? 'on' : ''}" data-v2-seenf aria-pressed="${seenOn}">${seenOn ? '✓ ' : ''}Vi, não terminei</button>` +
      (anyFilter && n > 1 && n <= 300 ? `<button type="button" class="v2-chip" data-v2-allmark>✓ Marcar os ${fmtN(n)} da lista</button>` : '');
    chipsBox.insertAdjacentHTML('beforeend', html);
    chipsBox.hidden = false;
  }
  if (chipsBox) new MutationObserver(() => extraChips()).observe(chipsBox, { childList: true });
  document.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-v2-seenf]')) {
      $('completion').value = $('completion').value === 'seen' ? '' : 'seen';
      $('completion').dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }
    if (ev.target.closest('[data-v2-allmark]')) {
      const list = filtered().filter((e) => e.group === 'completar' && !isDone(e) && !(e.target > 0));
      if (!list.length) return;
      if (!confirm(`Marcar ${list.length} fichas desta lista como concluídas?\n\nDá para desfazer uma por uma em Coleções → Marcados recentemente.`)) return;
      for (const e of list) setEntry(e, true);
      refreshAll();
    }
  });

  /* ---------- 6. Botões de acesso: Coleções e Início ---------- */
  const tools = () => `<div class="v2-tools">
    <button type="button" class="v2-ctile" data-v2-tool="conferir"><span class="v2-cava">✓</span><span class="v2-row-text"><b>Conferir com o jogo</b><small>Digite o que o menu Progresso mostra e veja onde falta marcar</small></span></button>
    <button type="button" class="v2-ctile" data-v2-tool="recentes"><span class="v2-cava">↺</span><span class="v2-row-text"><b>Marcados recentemente</b><small>Últimas marcações, com desfazer</small></span></button>
    <button type="button" class="v2-ctile" data-v2-tool="vistos"><span class="v2-cava">👀</span><span class="v2-row-text"><b>Vi, mas não terminei</b><small>${fmtN(DATA.entries.filter((e) => state[e.id]?.seen && !isDone(e)).length)} fichas esperando você voltar</small></span></button>
  </div>`;
  const collsEl = $('v2colls');
  if (collsEl) new MutationObserver(() => {
    if (collsEl.querySelector('.v2-tools')) return;
    const head = collsEl.querySelector('.v2-pagehead');
    if (head) head.insertAdjacentHTML('afterend', tools());
  }).observe(collsEl, { childList: true });
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-v2-tool]');
    if (!b) return;
    const t = b.dataset.v2Tool;
    if (t === 'conferir') openConferir();
    else if (t === 'recentes') openRecentes();
    else if (t === 'vistos') { browse('', '', ''); $('completion').value = 'seen'; $('completion').dispatchEvent(new Event('change', { bubbles: true })); }
  });

  /* ---------- 7. Perto daqui (usado pela barra de região do mapa) ---------- */
  const LUGAR = new Set(['shop', 'food', 'hotel', 'transport', 'civic', 'leisure', 'nature', 'building', 'safehouse', 'other']);
  window.leonidaPerto = function (x, y, limit = 12) {
    const found = new Set(mapProgress.found);
    const cat = $('mapCategory')?.value || '';
    const base = cat ? matches : [...(window.LEONIDA_CARTOGRAPHY.pins || []), ...mapProgress.custom];
    return base.filter((p) => !pointDone(p, found) && (cat || !LUGAR.has(p.kind)))
      .map((p) => [p, (p.x - x) ** 2 + (p.y - y) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, limit).map((a) => a[0]);
  };
  window.leonidaRefreshAll = refreshAll;
})();
