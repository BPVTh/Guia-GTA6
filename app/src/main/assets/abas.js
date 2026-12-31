/* Guia de Leonida — abas de baixo: Mapa · Lista · Roteiro · Desafios · Troféus.
   Início, Contatos, Coleções e Progresso/backup ficam no menu ⋯ do topo. */
(function () {
  'use strict';
  if (typeof DATA === 'undefined' || !document.querySelector('.v2-bottom')) return;
  const $ = (id) => document.getElementById(id);
  const svg = (d) => `<svg class="v2-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const I = {
    map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z M9 4v14 M15 6v14',
    list: 'M10 6h10 M10 12h10 M10 18h10 M4 6l1.2 1.2L7.5 5 M4 12l1.2 1.2 2.3-2.2 M4 18l1.2 1.2 2.3-2.2',
    route: 'M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M18 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M8 18h7.5a3.5 3.5 0 0 0 0-7h-7a3.5 3.5 0 0 1 0-7H16',
    flag: 'M5 21V4 M5 4h11l-2 4 2 4H5',
    trophy: 'M8 4h8v5a4 4 0 0 1-8 0V4z M8 6H4.5a3 3 0 0 0 3.5 4 M16 6h3.5a3 3 0 0 1-3.5 4 M12 13v4 M8 20h8 M9.5 17h5',
    home: 'M3 11 12 4l9 7 M5 10v10h14V10 M10 20v-6h4v6',
    people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5',
    grid: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
    chart: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M21 21l-5-5',
  };
  const fmt = (n) => Number(n).toLocaleString('pt-BR');
  const G = window.LEONIDA_GUIA || {};
  const byId = new Map(DATA.entries.map((e) => [e.id, e]));
  const marca = (e) => (window.leonidaMarcaEntrada ? window.leonidaMarcaEntrada(e) : '');

  /* ---------- barra de baixo ---------- */
  const bottom = document.querySelector('.v2-bottom');
  bottom.innerHTML = [
    ['map', I.map, 'Mapa'], ['lista', I.list, 'Lista'], ['route', I.route, 'Roteiro'],
    ['desafios', I.flag, 'Desafios'], ['trofeus', I.trophy, 'Troféus'],
  ].map(([v, d, t]) => `<button type="button" data-v2-go="${v}">${svg(d)}<span>${t}</span></button>`).join('');

  /* ---------- telas novas ---------- */
  const anchor = document.querySelector('#v2colls') || document.querySelector('main > *');
  const mk = (id) => { const s = document.createElement('section'); s.id = id; s.className = 'v2-screen v3-screen'; s.hidden = true; return s; };
  const telaLista = mk('v3lista'), telaDesafios = mk('v3desafios'), telaTrofeus = mk('v3trofeus');
  anchor.after(telaLista, telaDesafios, telaTrofeus);
  const TELAS = { lista: telaLista, desafios: telaDesafios, trofeus: telaTrofeus };

  const prevSetTab = setTab;
  window.setTab = setTab = function (t) {
    prevSetTab(t);
    for (const [k, el] of Object.entries(TELAS)) el.hidden = k !== t;
    if (t === 'lista') drawLista();
    if (t === 'desafios') drawDesafios();
    if (t === 'trofeus') drawTrofeus();
  };

  /* ---------- menu ⋯ ---------- */
  const oldMore = $('v2More');
  const more = oldMore.cloneNode(true);
  more.setAttribute('aria-label', 'Mais opções');
  oldMore.replaceWith(more);
  const menu = document.createElement('div');
  menu.className = 'v3-menu';
  menu.hidden = true;
  menu.innerHTML = [
    ['home', I.home, 'Início e progresso geral'], ['contacts', I.people, 'Contatos e missões'],
    ['ler', I.search, 'Ler telas do jogo (foto)'], ['sortear', I.grid, 'Sortear o que fazer'], ['collections', I.grid, 'Coleções, lugares e dicas'], ['search', I.search, 'Busca geral'], ['sources', I.chart, 'Backup e sobre o guia'],
  ].map(([v, d, t]) => `<button type="button" data-v3-menu="${v}">${svg(d)}<span>${t}</span></button>`).join('');
  document.body.append(menu);
  more.addEventListener('click', (ev) => { ev.stopPropagation(); menu.hidden = !menu.hidden; });
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-v3-menu]');
    if (b) { menu.hidden = true; if (b.dataset.v3Menu === 'ler') window.leonidaLerTelas?.(); else if (b.dataset.v3Menu === 'sortear') window.leonidaSortear?.(); else setTab(b.dataset.v3Menu); return; }
    if (!menu.hidden && !ev.target.closest('.v3-menu')) menu.hidden = true;
  });

  /* ---------- peças comuns ---------- */
  const UI_KEY = 'leonida-abas-v1';
  let ui = {};
  try { ui = JSON.parse(localStorage.getItem(UI_KEY) || '{}') || {}; } catch { ui = {}; }
  const saveUI = () => { try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch { /* sem armazenamento */ } };
  const openSet = new Set(ui.open || []);
  const lembrarAberto = (key, aberto) => { if (aberto) openSet.add(key); else openSet.delete(key); ui.open = [...openSet].slice(-60); saveUI(); };

  function checkLabel(e) {
    const m = marca(e);
    if (m === 'roubo') return isDone(e) ? 'Já roubado' : 'Marcar como roubado';
    if (m === 'unico') return isDone(e) ? 'Roubo concluído' : 'Marcar roubo concluído';
    return isDone(e) ? 'Concluído' : 'Marcar concluído';
  }
  // Ícone do tipo de atividade, o mesmo do mapa
  let iconeCat = null;
  const ICONE_FIXO = {
    'Acrobacias': 'race', 'Acrobacias da AudaCity': 'race', 'Animais aquáticos': 'fish', 'Animais lendários': 'animal', 'Peixes': 'fish', 'Fauna e pesca': 'fish',
    'Arte de rua do Ahol': 'k-streetart', 'Arte de rua do Ahol — conjuntos': 'k-streetart', 'Murais 1010': 'k-mural', 'Atividades': 'sport', 'Esportes e jogos': 'sport',
    'Caixas de saque amarelas': 'k-loot', 'Contêineres da Scoop': 'k-scoop', 'Cartas colecionáveis — conjuntos': 'card', 'Cofres e códigos': 'safe',
    'Contatos e arcos': 'mission', 'Estranhos e Malucos': 'mission', 'Missões secundárias': 'mission', 'Edição Ultimate': 'star', 'Perdíveis': 'mission',
    'Dobrões de ouro': 'k-doubloon', 'Equipamento': 'target', 'Gangues': 'target', 'Laboratórios Kitty Litter': 'k-kittylab', 'Listas de alvos do Bret': 'k-hunting',
    'Livros e revistas': 'book', 'Mensagens em garrafas': 'k-bottle', 'Melhores veículos por classe': 'car', 'Música secreta': 'music',
    'Tesouros do Kenton': 'k-treasure', 'Videogames do jogo': 'game', 'Cheats do modo história': 'secret', 'Metas dos 100%': 'star', 'Mistérios': 'secret',
    'Desafios': 'star', 'Troféus e conquistas': 'star', 'Roubos rápidos': 'gem', 'Descobertas subaquáticas': 'k-underwater',
  };
  function iconeKey(e) {
    if (ICONE_FIXO[e.cat]) return ICONE_FIXO[e.cat];
    if (!iconeCat) {
      const cont = new Map();
      for (const x of DATA.entries) {
        const q = pinByGuide.get(x.id);
        if (!q) continue;
        const k = q.mapIconKey || mapIconFor(q);
        const m = cont.get(x.cat) || cont.set(x.cat, new Map()).get(x.cat);
        m.set(k, (m.get(k) || 0) + 1);
      }
      iconeCat = new Map([...cont].map(([c, m]) => [c, [...m].sort((a, b) => b[1] - a[1])[0][0]]));
    }
    if (iconeCat.has(e.cat)) return iconeCat.get(e.cat);
    const p = pinByGuide.get(e.id);
    return p ? (p.mapIconKey || mapIconFor(p)) : 'pin';
  }
  function icone(e) { try { return mapIconMarkup(iconeKey(e), false); } catch (_) { return ''; } }

  function linha(e, sub) {
    const feito = isDone(e);
    const contador = e.target > 0;
    const prog = contador ? `${fmt(Math.min(state[e.id]?.count || 0, e.target))}/${fmt(e.target)}` : '';
    return `<div class="v3-row${feito ? ' is-done' : ''}" data-v3-row="${esc(e.id)}">
      ${contador ? `<span class="v3-count">${prog}</span>` : `<button type="button" class="v3-check${feito ? ' on' : ''}" data-v3-check="${esc(e.id)}" aria-label="${esc(checkLabel(e))}: ${esc(e.title)}">${feito ? '✓' : ''}</button>`}
      <span class="v3-ico" aria-hidden="true">${icone(e)}</span><button type="button" class="v3-open" data-v2-entry="${esc(e.id)}"><b>${esc(e.title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>
    </div>`;
  }
  document.addEventListener('click', (ev) => {
    const c = ev.target.closest('[data-v3-check]');
    if (!c) return;
    ev.stopPropagation();
    const e = byId.get(c.dataset.v3Check);
    if (!e) return;
    setGuideDone(e, !isDone(e));
    try { refreshMapResults(false); } catch (_) { /* mapa ainda não aberto */ }
    const row = c.closest('.v3-row');
    const feito = isDone(e);
    row.classList.toggle('is-done', feito);
    c.classList.toggle('on', feito);
    c.textContent = feito ? '✓' : '';
    c.setAttribute('aria-label', `${checkLabel(e)}: ${e.title}`);
    atualizarContagens(row);
    atualizarContadores();
  }, true);
  // Fichas-contador (ex.: Corridas únicas 3/40) que andam sozinhas: atualiza as que estão na tela
  function atualizarContadores() {
    const conta = window.LEONIDA_CONTA || {};
    const mexidos = new Set();
    for (const row of document.querySelectorAll('.v3-screen .v3-row[data-v3-row]')) {
      const e = byId.get(row.dataset.v3Row);
      if (!e || !conta[e.id]) continue;
      const c = row.querySelector('.v3-count');
      if (c) c.textContent = `${fmt(Math.min(state[e.id]?.count || 0, e.target))}/${fmt(e.target)}`;
      row.classList.toggle('is-done', isDone(e));
      mexidos.add(row);
    }
    for (const r of mexidos) atualizarContagens(r);
    for (const d of telaLista.querySelectorAll('.v3-temag')) {
      const ids = [...d.querySelectorAll(':scope > .v3-group')].flatMap((g) => (g.dataset.ids || '').split(',').filter(Boolean));
      const n = ids.filter((id) => byId.get(id) && isDone(byId.get(id))).length;
      const out = d.querySelector(':scope > summary .v3-tn');
      if (out) out.textContent = out.textContent.replace(/[\d.]+\/[\d.]+$/, `${fmt(n)}/${fmt(ids.length)}`);
    }
  }
  window.leonidaAtualizarContadores = atualizarContadores;
  function atualizarContagens(row) {
    for (const d of [...document.querySelectorAll('.v3-screen details')].filter((x) => x.contains(row))) {
      const ids = (d.dataset.ids || '').split(',').filter(Boolean);
      const n = ids.filter((id) => byId.get(id) && isDone(byId.get(id))).length;
      const out = d.querySelector(':scope > summary .v3-n');
      if (out) out.textContent = `${fmt(n)}/${fmt(ids.length)}`;
    }
    const tela = row.closest('.v3-screen');
    if (tela === telaLista) cabecalhoLista();
    if (tela === telaDesafios) drawDesafios(true);
    if (tela === telaTrofeus) drawTrofeus(true);
  }
  function grupo(key, titulo, sub, lista, render, cls = '') {
    const n = lista.filter(isDone).length;
    const aberto = openSet.has(key);
    return `<details class="v3-group ${cls}" data-key="${esc(key)}" data-ids="${lista.map((e) => e.id).join(',')}"${aberto ? ' open' : ''}>
      <summary><span class="v3-gt"><b>${esc(titulo)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="v3-n">${fmt(n)}/${fmt(lista.length)}</span></summary>
      <div class="v3-gbody" data-render="${esc(key)}">${aberto ? (comMapa(key, lista.map((e) => e.id)) ? botaoMapa(key, titulo) : '') + render() : ''}</div></details>`;
  }
  // O botão do mapa vale para o tipo e para os grupos de dentro (coleção, série, subclasse) que tenham ponto no mapa
  const comMapa = (key, ids) => key.startsWith('lista:tipo:') && !key.includes(':c:')
    && (!key.includes(':n:') || ids.some((id) => typeof pinByGuide !== 'undefined' && pinByGuide.has(id)));
  const renders = new Map();
  // “Ver no mapa”: abre o mapa mostrando só os pontos das fichas deste grupo
  const botaoMapa = (key, titulo) => `<button type="button" class="v3-vermapa" data-v3-vermapa="${esc(key)}" data-titulo="${esc(titulo)}">🗺 Ver no mapa</button>`;
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-v3-vermapa]');
    if (!b) return;
    ev.preventDefault();
    const det = b.closest('details');
    const ids = (det?.dataset.ids || '').split(',').filter(Boolean);
    const pts = new Set();
    for (const id of ids) {
      const e = byId.get(id);
      if (!e || e.noMap) continue;
      let r = null;
      try { r = window.leonidaResolvePins ? window.leonidaResolvePins(e) : null; } catch (_) { r = null; }
      const lista = r && r.exact ? r.pins : (typeof pinByGuide !== 'undefined' && pinByGuide.get(e.id) ? [pinByGuide.get(e.id)] : []);
      for (const p of lista) pts.add(p.id);
    }
    if (!pts.size) { alert('Estas fichas não têm ponto fixo no mapa.'); return; }
    setTab('map');
    setTimeout(() => window.leonidaMapaSoIds && window.leonidaMapaSoIds([...pts], b.dataset.titulo || 'Grupo da Lista'), 60);
  });
  document.addEventListener('toggle', (ev) => {
    const d = ev.target;
    if (d.matches?.('.v3-temag')) {
      if (norm($('v3ListaQ')?.value || '')) return;
      const f = new Set(ui.temasFechados || []);
      if (d.open) f.delete(d.dataset.tema); else f.add(d.dataset.tema);
      ui.temasFechados = [...f]; saveUI();
      return;
    }
    if (!d.matches?.('.v3-group')) return;
    if (!(d.closest('#v3ListaBody') && norm($('v3ListaQ')?.value || ''))) lembrarAberto(d.dataset.key, d.open);
    const body = d.querySelector(':scope > .v3-gbody');
    if (d.open && !body.childElementCount && renders.has(d.dataset.key)) {
      const k = d.dataset.key;
      const topo = comMapa(k, (d.dataset.ids || '').split(',').filter(Boolean)) ? botaoMapa(k, d.querySelector(':scope > summary b')?.textContent || '') : '';
      body.innerHTML = topo + renders.get(k)();
    }
  }, true);

  /* ---------- 2. Lista: atividade → bairro → fichas ---------- */
  const FORA = new Set(['Desafios', 'Troféus e conquistas', 'Metas dos 100%', 'Atlas por região', 'Dicas: roteiro da platina']);
  // Tipo de atividade mostrado na Lista: a categoria, separando o que o jogo trata como coisas diferentes
  function subcat(e) {
    if (e.listaTipo) return e.listaTipo;
    const c = e.cat, t = String(e.title || '');
    if (c === 'Acrobacias aéreas') return /^Voos de faca:/i.test(t) ? 'Voos de faca' : 'Pontes aéreas';
    if (c === 'Contêineres da Scoop') return /^Caixa da Scoop/i.test(t) ? 'Caixas da Scoop' : 'Contêineres da Scoop';
    if (c === 'Cartas colecionáveis') { const m = /^([^:]{3,40}):/.exec(t); return m ? `Cartas: ${m[1]}` : 'Cartas colecionáveis'; }
    return (G.RENAME && G.RENAME[c]) || c;
  }
  const THEMES = window.LEONIDA_THEMES || [['outros', 'Outros', []]];
  const temaDe = new Map();
  for (const [t, , l] of THEMES) for (const c of l) temaDe.set(c, t);
  const RENAME = G.RENAME || {};
  const tema = (c) => temaDe.get(c) || temaDe.get(RENAME[c]) || 'outros';
  const COUNTY_ORDER = ['Vice City', 'Vice Beach', 'Condado de Vice-Dale', 'Condado de Mariana', 'Condado de Kelly', 'Condado de Leonard', 'Condado de Lummox'];
  const SEM_LUGAR = 'Vários lugares ou sem lugar fixo';
  let listaBase = null;
  function baseLista() {
    if (listaBase) return listaBase;
    listaBase = DATA.entries.filter((e) => e.group === 'completar' && e.kind !== 'atlas' && !e.provaDe && !FORA.has(e.cat) && marca(e) !== 'local');
    return listaBase;
  }
  function cabecalhoLista() {
    const l = baseLista();
    const n = l.filter(isDone).length;
    const h = telaLista.querySelector('.v3-total');
    const porC = new Map();
    for (const e of l) { if (!e.county) continue; const v = porC.get(e.county) || [0, 0]; v[1]++; if (isDone(e)) v[0]++; porC.set(e.county, v); }
    const cond = COUNTY_ORDER.filter((c) => porC.has(c)).map((c) => { const [d, t] = porC.get(c); return `<button type="button" class="v3-cond" data-v3-cond="${esc(c)}"><b>${esc(c.replace(/^Condado de /, ''))}</b><small>${Math.floor(100 * d / t)}% · ${fmt(t - d)} faltam</small><i style="width:${100 * d / t}%"></i></button>`; }).join('');
    if (h) h.innerHTML = `<div class="v2-bar"><i style="width:${l.length ? 100 * n / l.length : 0}%"></i></div><small>${fmt(n)} de ${fmt(l.length)} concluídas</small>${cond ? `<div class="v3-conds" aria-label="Progresso por condado">${cond}</div>` : ''}`;
  }
  function drawLista() {
    if (!telaLista.querySelector('.v3-head')) {
      telaLista.innerHTML = `<div class="v3-head v2-pagehead"><h2>Lista</h2><p>Tudo que dá para concluir ou marcar, por tipo de atividade, condado e bairro.</p><div class="v3-total"></div>
        <div class="v3-tools"><label class="v3-search">${svg(I.search)}<input type="search" id="v3ListaQ" placeholder="Filtrar a lista" autocomplete="off"></label>
        <button type="button" id="v3ListaPend" aria-pressed="false">Só pendentes</button></div>
        <div class="v3-tools v3-abre"><button type="button" id="v3ListaAbre" aria-pressed="false">⊞ Abrir grupos</button><button type="button" id="v3ListaFecha">⊟ Recolher tudo</button></div>
        <button type="button" class="v3-ler v3-sortear" data-sorteio>🎲 Não sei o que fazer: sortear uma atividade</button><button type="button" class="v3-ler" data-v3-ler>📷 Ler telas do jogo e marcar o que já fiz</button></div><div id="v3ListaBody"></div>`;
      $('v3ListaQ').addEventListener('input', () => { clearTimeout(drawLista.t); drawLista.t = setTimeout(corpoLista, 200); });
      $('v3ListaPend').addEventListener('click', () => { ui.pend = !ui.pend; saveUI(); corpoLista(); });
      telaLista.addEventListener('click', (ev) => {
        const c = ev.target.closest('[data-v3-cond]');
        if (!c) return;
        const q = $('v3ListaQ');
        q.value = q.value === c.dataset.v3Cond ? '' : c.dataset.v3Cond;
        corpoLista();
      });
      $('v3ListaAbre').addEventListener('click', () => { ui.temasFechados = []; saveUI(); corpoLista(); });
      $('v3ListaFecha').addEventListener('click', () => {
        ui.temasFechados = THEMES.map(([t]) => t);
        for (const k of [...openSet]) if (k.startsWith('lista:')) openSet.delete(k);
        ui.open = [...openSet]; saveUI();
        corpoLista();
        telaLista.querySelector('.v3-head')?.scrollIntoView({ block: 'start' });
      });
    }
    cabecalhoLista();
    corpoLista();
  }
  function corpoLista() {
    $('v3ListaPend').setAttribute('aria-pressed', String(Boolean(ui.pend)));
    $('v3ListaPend').textContent = ui.pend ? '✓ Só pendentes' : 'Só pendentes';
    const q = norm($('v3ListaQ').value || '');
    const palavras = q.split(/\s+/).filter(Boolean);
    let l = baseLista();
    if (palavras.length) l = l.filter((e) => { const t = norm(`${e.title} ${e.cat} ${e.hood || ''} ${e.county || ''} ${e.where || ''} ${e.searchAlias || ''}`); return palavras.every((w) => t.includes(w)); });
    if (ui.pend) l = l.filter((e) => !isDone(e));
    // Grupo (só título) → tipo de atividade → condado → bairro
    const porTema = new Map();
    for (const e of l) {
      const t = e.listaTema || tema(e.cat), sc = subcat(e);
      if (!porTema.has(t)) porTema.set(t, new Map());
      const m = porTema.get(t);
      (m.get(sc) || m.set(sc, []).get(sc)).push(e);
    }
    renders.clear();
    const busca = palavras.length > 0;
    const abrir = busca;
    const fechados = new Set(ui.temasFechados || []);
    const ordemC = (c) => { const i = COUNTY_ORDER.indexOf(c); return c === SEM_LUGAR ? 99 : i < 0 ? 50 : i; };
    const porOrdem = (x, y) => ((x.order || 0) - (y.order || 0)) || x.title.localeCompare(y.title, 'pt-BR');
    function blocoTipo(sc, lt) {
      const keyT = `lista:tipo:${sc}`;
      const sub = (e) => (e.hood ? `${e.hood} · ${e.county || ''}` : (e.where || '')).replace(/ · $/, '');
      // Tesouros do Kenton: por naufrágio, não por bairro
      if (lt.length && lt.every((e) => e.wreck)) {
        const porN = new Map();
        for (const e of lt.slice().sort((x, y) => (x.wreckOrder - y.wreckOrder) || porOrdem(x, y))) (porN.get(e.wreck) || porN.set(e.wreck, []).get(e.wreck)).push(e);
        renders.set(keyT, () => [...porN].map(([nome, ln]) => {
          const keyN = `${keyT}:n:${nome}`;
          renders.set(keyN, () => ln.map((e) => linha(e, e.hood || '')).join(''));
          if (abrir) openSet.add(keyN);
          return grupo(keyN, nome, (ln[0].wreckLabel === 'pessoas' || ln[0].wreckLabel === 'modelos') ? (ln.length > 1 && ln.every((x) => /lugar \d de/.test(x.title)) ? `a mesma carta em ${ln.length} lugares` : `${ln.length} ${ln.length === 1 ? 'versão' : 'versões'}`) : (ln[0].wreckLabel ? '' : (ln[0].hood || '')), ln, renders.get(keyN), 'v3-sub');
        }).join(''));
        if (abrir) openSet.add(keyT);
        return grupo(keyT, sc, `${fmt(lt.length)} itens · ${porN.size} ${lt[0].wreckLabel || 'naufrágios'}`, lt, renders.get(keyT));
      }
      // Classes de veículos e listas sem lugar: as fichas direto, em ordem
      if (lt.length && lt.every((e) => e.listaPlana)) {
        const ls = lt.slice().sort((x, y) => ((x.listaSub || '').localeCompare(y.listaSub || '', 'pt-BR')) || x.title.localeCompare(y.title, 'pt-BR', { numeric: true }));
        renders.set(keyT, () => ls.map((e) => linha(e, e.listaSub || e.where || '')).join(''));
        if (abrir) openSet.add(keyT);
        return grupo(keyT, sc, `${fmt(lt.length)} ${lt.length === 1 ? 'item' : 'itens'}`, lt, renders.get(keyT));
      }
      // Tipos pequenos: as fichas direto, com o bairro embaixo do nome
      if (lt.length <= 12) {
        const ls = lt.slice().sort((x, y) => (ordemC(x.hood ? x.county : SEM_LUGAR) - ordemC(y.hood ? y.county : SEM_LUGAR)) || (x.hood || '').localeCompare(y.hood || '', 'pt-BR') || porOrdem(x, y));
        renders.set(keyT, () => ls.map((e) => linha(e, sub(e))).join(''));
        if (abrir) openSet.add(keyT);
        return grupo(keyT, sc, `${fmt(lt.length)} ${lt.length === 1 ? 'item' : 'itens'}`, lt, renders.get(keyT));
      }
      const porCondado = new Map();
      for (const e of lt) {
        const c = e.hood ? (e.county || 'Outros lugares') : SEM_LUGAR;
        if (!porCondado.has(c)) porCondado.set(c, new Map());
        const b = e.hood || SEM_LUGAR;
        const m = porCondado.get(c);
        (m.get(b) || m.set(b, []).get(b)).push(e);
      }
      const condados = [...porCondado.keys()].sort((a, b) => (ordemC(a) - ordemC(b)) || a.localeCompare(b, 'pt-BR'));
      renders.set(keyT, () => condados.map((c) => {
        const mb = porCondado.get(c);
        const keyC = `${keyT}:c:${c}`;
        const lc = [...mb.values()].flat();
        if (c === SEM_LUGAR) {
          const ls = lc.sort(porOrdem);
          renders.set(keyC, () => ls.map((e) => linha(e, e.where || '')).join(''));
          return grupo(keyC, c, '', ls, renders.get(keyC), 'v3-sub');
        }
        const bairros = [...mb.keys()].sort((a, b) => a.localeCompare(b, 'pt-BR'));
        renders.set(keyC, () => bairros.map((b) => {
          const lb = mb.get(b).sort(porOrdem);
          const keyB = `${keyC}:${b}`;
          renders.set(keyB, () => lb.map((e) => linha(e, e.where && e.where !== b ? e.where : '')).join(''));
          return grupo(keyB, b, '', lb, renders.get(keyB), 'v3-sub v3-sub2');
        }).join(''));
        return grupo(keyC, c, `${fmt(bairros.length)} ${bairros.length === 1 ? 'bairro' : 'bairros'}`, lc, renders.get(keyC), 'v3-sub');
      }).join(''));
      if (abrir) {
        openSet.add(keyT);
        for (const c of condados) { openSet.add(`${keyT}:c:${c}`); for (const b of porCondado.get(c).keys()) openSet.add(`${keyT}:c:${c}:${b}`); }
      }
      const nC = condados.filter((c) => c !== SEM_LUGAR).length;
      return grupo(keyT, sc, `${fmt(lt.length)} itens · ${fmt(nC)} ${nC === 1 ? 'condado' : 'condados'}`, lt, renders.get(keyT));
    }
    const html = THEMES.filter(([t]) => porTema.has(t)).map(([t, nome]) => {
      const ORD = window.LEONIDA_ORDEM_TIPOS || {};
      const ord = (n) => (n in ORD ? ORD[n] : 500);
      const tipos = [...porTema.get(t).entries()].sort((a, b) => (ord(a[0]) - ord(b[0])) || a[0].localeCompare(b[0], 'pt-BR'));
      const lt = tipos.flatMap(([, x]) => x);
      const aberto = busca || !fechados.has(t);
      return `<details class="v3-temag" data-tema="${esc(t)}"${aberto ? ' open' : ''}><summary class="v2-section v3-tema"><span>${esc(nome)}</span><span class="v3-tn">${fmt(tipos.length)} ${tipos.length === 1 ? 'tipo' : 'tipos'} · ${fmt(lt.filter(isDone).length)}/${fmt(lt.length)}</span></summary>`
        + tipos.map(([sc, lx]) => blocoTipo(sc, lx)).join('') + '</details>';
    }).join('');
    $('v3ListaBody').innerHTML = html || `<p class="v2-empty">${busca ? 'Nada encontrado com esse filtro.' : 'Tudo concluído por aqui.'}</p>`;
    if (abrir) { openSet.clear(); for (const k of ui.open || []) openSet.add(k); }
  }

  /* ---------- 4. Desafios ---------- */
  function drawDesafios(soContagem) {
    const l = DATA.entries.filter((e) => e.cat === 'Desafios').sort((a, b) => (a.order || 0) - (b.order || 0));
    const n = l.filter(isDone).length;
    if (soContagem && telaDesafios.querySelector('.v3-total')) {
      telaDesafios.querySelector('.v3-total').innerHTML = `<div class="v2-bar"><i style="width:${100 * n / (l.length || 1)}%"></i></div><small>${fmt(n)} de ${fmt(l.length)} desafios</small>`;
      return;
    }
    const grupos = new Map();
    for (const e of l) { const g = e.challengeGroup || 'Outros'; (grupos.get(g) || grupos.set(g, []).get(g)).push(e); }
    renders.clear();
    const html = [...grupos].map(([g, lg]) => {
      const key = `desafio:${g}`;
      renders.set(key, () => `<p class="v3-note">${esc(lg[0].reward || '')}</p>` + lg.map((e) => linha(e, `${e.nameEN ? e.nameEN + ' · ' : ''}${e.how || ''}`)).join(''));
      return grupo(key, g, `${lg.length} desafios`, lg, renders.get(key));
    }).join('');
    telaDesafios.innerHTML = `<div class="v3-head v2-pagehead"><h2>Desafios</h2><p>Os desafios de Pausa → Progresso → Desafios. Cada grupo libera trapaças com 5 e com 10 concluídos.</p><div class="v3-total"></div></div>${html}`;
    drawDesafios(true);
  }

  /* ---------- 5. Troféus ---------- */
  function drawTrofeus(soContagem) {
    const l = DATA.entries.filter((e) => e.cat === 'Troféus e conquistas').sort((a, b) => (a.order || 0) - (b.order || 0));
    const n = l.filter(isDone).length;
    if (soContagem && telaTrofeus.querySelector('.v3-total')) {
      telaTrofeus.querySelector('.v3-total').innerHTML = `<div class="v2-bar"><i style="width:${100 * n / (l.length || 1)}%"></i></div><small>${fmt(n)} de ${fmt(l.length)} troféus</small>`;
      return;
    }
    const plat = DATA.entries.filter((e) => e.cat === 'Dicas: roteiro da platina').sort((a, b) => a.id.localeCompare(b.id));
    renders.clear();
    const roteiro = plat.map((e, i) => `<details class="v3-plat"${i === 0 ? ' open' : ''}><summary><span class="v2-rnum">${i + 1}</span><b>${esc(((t) => t.charAt(0).toUpperCase() + t.slice(1))(e.title.replace(/^Platina \d+:\s*/, '')))}</b></summary>
      <ol>${(e.steps || []).map((s) => `<li>${esc(s.text)}</li>`).join('')}</ol></details>`).join('');
    const sub = (e) => (e.steps || []).map((s) => s.text).find((t) => !/^Código|^Objetivo/.test(t)) || e.how || '';
    const perdiveis = l.filter((e) => e.alert);
    const resto = l.filter((e) => !e.alert);
    const blocos = [];
    if (perdiveis.length) { renders.set('trofeu:perdiveis', () => perdiveis.map((e) => linha(e, sub(e))).join('')); blocos.push(grupo('trofeu:perdiveis', 'Atenção: dá para perder', '', perdiveis, renders.get('trofeu:perdiveis'))); }
    renders.set('trofeu:todos', () => resto.map((e) => linha(e, sub(e))).join(''));
    if (!openSet.has('trofeu:todos') && !ui.trofeuVisto) { openSet.add('trofeu:todos'); ui.trofeuVisto = 1; saveUI(); }
    blocos.push(grupo('trofeu:todos', 'Todos os troféus', 'Toque no nome para ver o passo a passo', resto, renders.get('trofeu:todos')));
    telaTrofeus.innerHTML = `<div class="v3-head v2-pagehead"><h2>Troféus</h2><p>Os 55 troféus da platina, com o passo a passo de cada um.</p><div class="v3-total"></div></div>
      <h3 class="v2-section">Roteiro da platina</h3><div class="v3-plats">${roteiro}</div>
      <h3 class="v2-section">Troféus</h3>${blocos.join('')}`;
    drawTrofeus(true);
  }

  /* ---------- começa no mapa ---------- */
  if (!$('mapSection').hidden) bottom.querySelector('[data-v2-go="map"]').classList.add('active');
})();
