/* Guia de Leonida — camada de interface v2.
   Reorganiza a navegação e o layout sem mudar os dados nem o formato do progresso salvo.
   Depende das funções globais de index.html e map.js (setTab, browse, render, DATA, state…). */
(() => {
  'use strict';
  const UI_KEY = 'leonida-ui-v2';
  let ui = { chapter: 1, swipeTip: true };
  try { Object.assign(ui, JSON.parse(localStorage.getItem(UI_KEY)) || {}); } catch { /* padrão */ }
  const saveUI = () => { try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch { /* só nesta sessão */ } };

  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const svg = (d, cls = 'v2-ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const iconFor = (key) => {
    const icon = (typeof mapIcons !== 'undefined' && (mapIcons[key] || mapIcons.pin)) || ['', '#ff80b4', 'M12 3v18 M3 12h18'];
    return `<span class="v2-tile-ico" style="--c:${icon[1]}">${svg(icon[2])}</span>`;
  };
  const fmt = (n) => Number(n).toLocaleString('pt-BR');
  const pct = (x) => Math.round(100 * x) + '%';
  const ICON = {
    home: 'M3 11 12 4l9 7 M5 10v10h14V10 M10 20v-6h4v6',
    map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z M9 4v14 M15 6v14',
    list: 'M10 6h10 M10 12h10 M10 18h10 M4 6l1.2 1.2L7.5 5 M4 12l1.2 1.2 2.3-2.2 M4 18l1.2 1.2 2.3-2.2',
    route: 'M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M18 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M8 18h7.5a3.5 3.5 0 0 0 0-7h-7a3.5 3.5 0 0 1 0-7H16',
    grid: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
    more: 'M5 12h.01 M12 12h.01 M19 12h.01',
    filter: 'M4 6h16 M7 12h10 M10 18h4',
    back: 'M15 5 8 12l7 7',
    chevron: 'M9 5l7 7-7 7',
    fit: 'M12 3v4 M12 17v4 M3 12h4 M17 12h4 M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8z M12 11.2v1.6',
    people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5 M16 4.3a3.5 3.5 0 0 1 0 6.4 M18.5 14.8c1.7.7 2.8 2.4 3 5.2',
    plus: 'M12 5v14 M5 12h14',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M20 20l-4-4',
    up: 'M12 19V5 M5 12l7-7 7 7',
    note: 'M4 20h4L19 9l-4-4L4 16z M13 7l4 4',
  };

  /* ---------- 0. Fichas acrescentadas (offline) ---------- */
  {
    const have = new Set(DATA.entries.map((e) => e.id));
    for (const x of window.LEONIDA_EXTRAS || []) {
      if (have.has(x.id)) continue;
      if (x.cat === 'Mensagens em garrafas') x.mapTerm = 'garrafa';
      if (x.cat === 'Armas comuns' || x.cat === 'Gangues') x.noMap = true;
      DATA.entries.push(x);
    }
    // Nomes de missões secundárias que ainda estavam em inglês
    const PT = window.LEONIDA_TITULOS_PT || {};
    for (const e of DATA.entries) {
      const pt = PT[e.id];
      if (!pt || pt === e.title) continue;
      if (/[a-z]/i.test(e.title) && !/\((Randy's|Moses') request\)/.test(e.title)) e.nameEN = e.nameEN || e.title;
      e.searchAlias = [e.searchAlias, e.title].filter(Boolean).join(' ');
      e.title = pt;
    }
  }

  window.LEONIDA_APARENCIA?.apply(DATA, window.LEONIDA_CARTOGRAPHY);

  // Ficha repetida (a mesma variante aparece duas vezes): esconde a cópia sem local, se ela não tiver progresso
  {
    const i = DATA.entries.findIndex((e) => e.id === 'gta-weapon-marabunta-grande-hobo');
    if (i >= 0 && !state['gta-weapon-marabunta-grande-hobo']) DATA.entries.splice(i, 1);
  }

  /* ---------- 1. Limpeza de dados exibidos (sem tocar no progresso) ---------- */
  const GENERIC_STEPS = new Set([
    'Confira o resultado no menu ou na mensagem do contato e registre nas notas o que ainda falta.',
  ]);
  for (const e of DATA.entries) {
    if (!e.steps || e.steps.length < 2) continue;
    const kept = e.steps.filter((s) => !GENERIC_STEPS.has(s.text));
    if (kept.length) e.steps = kept;
  }
  const G = window.LEONIDA_GUIA || { GROUPS: {}, RENAME: {}, TEXT_FIX: [], ANIMAL_TABS: {}, GUIDES: {}, ROUTE: {} };

  // Nomes das missões: inglês -> português (como aparecem na lista da história)
  const missionPairs = [];
  for (const e of DATA.entries) {
    if (e.kind !== 'história' || !e.searchAlias) continue;
    const en = e.searchAlias.replace(/^\d+\.\s*/, '').trim();
    const pt = e.title.replace(/^\d+\.\s*/, '').trim();
    if (en && pt && en.toLowerCase() !== pt.toLowerCase()) missionPairs.push([en, pt]);
  }
  missionPairs.sort((a, b) => b[0].length - a[0].length);
  const reEsc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const missionRe = missionPairs.length ? new RegExp(`[“"]?(?<![\\p{L}\\d])(${missionPairs.map(([en]) => reEsc(en).replace(/[’']/g, "[’']")).join('|')})(?![\\p{L}\\d])[”"]?`, 'gu') : null;
  const missionMap = new Map(missionPairs.map(([en, pt]) => [en.replace(/[’']/g, "'"), pt]));
  function localize(text) {
    if (typeof text !== 'string' || !text) return text;
    let t = text;
    for (const [a, b] of G.TEXT_FIX) if (t.includes(a)) t = t.split(a).join(b);
    if (missionRe) t = t.replace(missionRe, (m, en) => { const pt = missionMap.get(en.replace(/[’']/g, "'")); return pt ? `“${pt}”` : m; });
    return t;
  }
  window.leonidaLocalize = localize;
  const TEXT_FIELDS = ['where', 'how', 'unlock', 'alert', 'prep', 'success', 'reward', 'gap', 'locationHint'];
  const TEMPLATE_MIN = 15;
  for (const e of DATA.entries) {
    const ov = G.STEP_OVERRIDES?.[e.id];
    const ch = G.CHALLENGES?.[e.id];
    if (ov) { e.steps = ov.map((text, i) => ({ id: 'o' + (i + 1), text })); e.gap = ''; }
    if (ch) { e.steps = ch.map(([name, goal], i) => ({ id: 'c' + String(i + 1).padStart(2, '0'), text: `${goal} (no jogo: ${name})` })); e.gap = ''; e.how = 'Os 10 desafios desta aba do menu Progresso → Desafios. Marque cada um ao concluir e atualize o contador.'; }
  }
  const stepFreq = new Map();
  window.LEONIDA_ENCONTROS?.apply(DATA, window.LEONIDA_CARTOGRAPHY);
  for (const e of DATA.entries) for (const st of e.steps || []) stepFreq.set(st.text, (stepFreq.get(st.text) || 0) + 1);
  const RENAME_BACK = new Map();
  const groupOfCat = new Map();
  for (const [grp, list] of Object.entries(G.GROUPS)) for (const c of list) groupOfCat.set(c, grp);
  for (const e of DATA.entries) {
    e.catOrig = e.cat;
    e.group = groupOfCat.get(e.cat) || 'completar';
    e.genericSteps = Boolean(e.steps?.length) && e.steps.every((st) => (stepFreq.get(st.text) || 0) >= TEMPLATE_MIN);
    if (G.RENAME[e.cat]) { RENAME_BACK.set(G.RENAME[e.cat], RENAME_BACK.get(G.RENAME[e.cat]) || e.cat); e.cat = G.RENAME[e.cat]; }
    if (e.kind === 'animal') {
      const pt = G.ANIMAL_NAMES?.[e.title];
      if (pt && pt !== e.title) { e.nameEN = e.title; e.searchAlias = [e.searchAlias, e.title].filter(Boolean).join(' '); e.title = pt; }
      for (const st of e.steps || []) for (const [en, pt2] of Object.entries(G.ANIMAL_TABS)) st.text = st.text.split(`→ ${en} `).join(`→ ${pt2} `);
    } else if (e.kind !== 'história') e.title = localize(e.title);
    for (const f of TEXT_FIELDS) if (e[f]) e[f] = localize(e[f]);
    for (const st of e.steps || []) st.text = localize(st.text);
    if (e.facts) for (const k of Object.keys(e.facts)) e.facts[k] = localize(e.facts[k]);
  }
  for (const r of DATA.routes) { r.stop = localize(r.stop); r.base = localize(r.base); r.steps = r.steps.map(localize); }
  for (const n of Object.keys(G.ROUTE)) {
    const R0 = G.ROUTE[n];
    R0.intro = localize(R0.intro);
    for (const st of R0.steps) { st.t = localize(st.t); st.how = localize(st.how); }
  }
  for (const o of $('animalTab').options) if (G.ANIMAL_TABS[o.value]) o.textContent = G.ANIMAL_TABS[o.value];
  const displayCat = (c) => G.RENAME[c] || c;
  const guideFor = (cat) => G.GUIDES[cat] || G.GUIDES[RENAME_BACK.get(cat)] || null;
  const groupFor = (cat) => groupOfCat.get(cat) || groupOfCat.get(RENAME_BACK.get(cat)) || 'completar';

  // Temas: separam o que conta para os 100% em grupos fáceis de achar
  // Mesma divisão dos filtros do mapa (as seções de baixo só existem na Lista)
  const THEMES = [
    ['historia', 'História e missões', ['História', 'Missões secundárias', 'Perdíveis', 'Contatos e arcos', 'Edição Ultimate']],
    ['colecionaveis', 'Colecionáveis', ['Cartas colecionáveis', 'Cartas colecionáveis — conjuntos', 'Flamingos de cocaína', 'Arte de rua do Ahol', 'Arte de rua do Ahol — conjuntos', 'Murais 1010', 'Murais', 'WAiNK', 'Revistas', 'Livros e revistas', 'Troca de livros', 'Música secreta', 'Playlists exclusivas', 'Meteoritos', 'Dobrões de ouro', 'Relógios de luxo', 'Mensagens em garrafas', 'Descobertas subaquáticas', 'Tesouros do Kenton', 'Armas únicas', 'Armas comuns']],
    ['exploracao', 'Saque: caixas, contêineres e cofres', ['Caixas de saque amarelas', 'Contêineres da Scoop', 'Cofres', 'Cofres e códigos', 'Esconderijos e pacotes', 'Caixas de correio', 'Equipamento']],
    ['crime', 'Crime e dinheiro', ['Gangues', 'Bases de gangues', 'Operações criminosas', 'Bancos', 'Cofres-fortes bancários', 'Roubos rápidos', 'Lojas de conveniência', 'Lojas de bebidas', 'Fast food', 'Empréstimos rápidos', 'Laboratórios Kitty Litter']],
    ['corridas', 'Corridas e acrobacias', ['Corridas', 'Desafios de corrida', 'Corridas de drone', 'Saltos acrobáticos', 'Acrobacias aéreas', 'Acrobacias', 'Base jumps', 'Acrobacias da AudaCity']],
    ['atividades', 'Atividades e esportes', ['Desafios', 'Atividades', 'Esportes e jogos', 'Estandes de tiro', 'Sinuca', 'Máquinas de fliperama', 'Videogames do jogo', 'Cestas de basquete', 'Meditação', 'Troféus e conquistas', 'Metas dos 100%', 'Atlas por região']],
    ['animais', 'Animais e pesca', ['Caça', 'Pesca', 'Cães e gatos', 'Mamíferos', 'Répteis e anfíbios', 'Aves', 'Animais aquáticos', 'Outros', 'Animais comuns', 'Animais raros e especiais', 'Animais lendários', 'Animais aquáticos', 'Aves', 'Caça', 'Peixes', 'Pontos de pesca', 'Fauna e pesca', 'Listas de alvos do Bret']],
    ['encontros', 'Encontros aleatórios', ['Eventos aleatórios', 'Estranhos e Malucos']],
    ['segredos', 'Segredos e mistérios', ['Segredos e easter eggs', 'Mistérios', 'Cheats do modo história']],
    ['veiculos', 'Veículos', ['Veículos', 'Veículos de destaque', 'Melhores veículos por classe', 'Ache carros para o Wyman', 'Lista de desejos do Randy', 'Veículos para o Moses']],
    ['visual', 'Roupas e visual', ['Revistas de estilo', 'Roupas e acessórios encontrados']],
    ['gtaplus', 'GTA+', ['GTA+']],
    ['extras', 'Extras do mapa', ['Extras do mapa']],
    ['outros', 'Outros', []],
  ];
  const themeOf = new Map();
  for (const [t, , list] of THEMES) for (const c of list) themeOf.set(c, t);
  const themeFor = (c) => themeOf.get(c) || themeOf.get(RENAME_BACK.get(c)) || 'outros';
  window.LEONIDA_THEMES = THEMES;

  // Lista de categorias agrupada
  {
    const sel = $('category');
    const all = [...new Set(DATA.entries.map((e) => e.cat))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
    const opts = (list) => list.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    const comp = all.filter((c) => groupFor(c) === 'completar');
    sel.innerHTML = '<option value="">Todas as categorias</option>' +
      THEMES.map(([t, label]) => { const l = comp.filter((c) => themeFor(c) === t); return l.length ? `<optgroup label="${label}">${opts(l)}</optgroup>` : ''; }).join('') +
      `<optgroup label="Lugares e serviços (não contam)">${opts(all.filter((c) => groupFor(c) === 'lugares'))}</optgroup>` +
      `<optgroup label="Dicas para ler">${opts(all.filter((c) => groupFor(c) === 'dicas'))}</optgroup>`;
  }
  if (typeof searchIndex !== 'undefined') { /* o índice de busca é recriado sob demanda */ }

  const byId = new Map(DATA.entries.map((e) => [e.id, e]));

  // Um capítulo sugerido para explorar não torna a ficha uma tarefa do roteiro.
  // O catálogo mantém todas as fichas e seus filtros originais.
  const chapterRouteIds = new Map(Object.entries(G.ROUTE).map(([n, spec]) =>
    [Number(n), new Set(spec.steps.flatMap((step) => step.ids || []))]));
  const chapterTaskCategories = new Set(['História', 'Missões secundárias', 'Perdíveis']);
  let chapterRouteFilter = null;
  let coll = null;
  let appearanceFilter = '';
  let challengeFilter = '';
  let diffFilter = '';
  const CHALLENGE_GROUPS = ['Combate', 'Crimes', 'Exploração', 'Condicionamento', 'Compras', 'Esportes', 'Sobrevivência', 'Veículos'];
  const appearanceTypes = window.LEONIDA_APARENCIA?.types || {};
  const appearanceMatches = (e, type = '') => Boolean(e.appearanceKind && (!type || (e.appearanceKinds || [e.appearanceKind]).includes(type)));
  const appearanceEntries = (type = '') => DATA.entries.filter((e) => appearanceMatches(e, type));
  function isChapterRouteEntry(e, n) {
    if (!e || e.group !== 'completar' || e.kind === 'atlas' || e.catOrig === 'Metas dos 100%') return false;
    if ((e.randomEncounter || e.secretMission) && e.chapterDeadline !== n) return false;
    if (chapterRouteIds.get(n)?.has(e.id)) return true;
    if (e.chapter !== n) return false;
    return e.kind === 'história' || chapterTaskCategories.has(e.catOrig) ||
      (e.catOrig === 'Livros e revistas' && Boolean(e.alert));
  }
  updateHeader();

  /* ---------- 2. Coleções ---------- */
  const catCount = new Map();
  const catHasPhoto = new Set();
  for (const e of DATA.entries) {
    catCount.set(e.cat, (catCount.get(e.cat) || 0) + 1);
    if (e.vehiclePhoto) catHasPhoto.add(e.cat);
  }
  const GUIDES = [
    { key: 'secret-missions', label: 'Missões secretas', icon: 'secret', subset: 'secretMission', text: 'Missões sem marcador inicial e investigações especiais. Cada ficha explica o gatilho, as etapas e as recompensas. Disponibilidade inicial não significa prazo de capítulo: confira o campo Prazo e os avisos de perda.' },
    { key: 'encounters', label: 'Encontros aleatórios', icon: 'people', subset: 'randomEncounter', text: 'Locais de ocorrência, horários, condições e desfechos dos encontros catalogados. Um ponto do mapa não garante que a cena apareça em toda visita. Quando não há horário ou endereço preciso publicado, a ficha informa essa limitação.' },
    { key: 'appearance', label: 'Aparência', icon: 'clothing', appearance: true },
    { key: 'fauna', label: 'Animais', icon: 'animal', view: 'fauna' },
    { key: 'goals', label: 'Metas dos 100%', icon: 'star', view: 'goals' },
    { key: 'atlas', label: 'Por região', icon: 'landmark', view: 'atlas' },
    { key: 'Veículos', label: 'Veículos', icon: 'car' },
    { key: 'Veículos de destaque', label: 'Distintos', icon: 'car' },
    { key: 'Melhores veículos por classe', label: 'Melhores por classe', icon: 'race' },
    { key: 'Corridas', label: 'Corridas', icon: 'race' },
    { key: 'Corridas de drone', label: 'Drones', icon: 'drone' },
    { key: 'Desafios de corrida', label: 'Desafios de corrida', icon: 'race' },
    { key: 'Desafios', label: 'Desafios (80)', icon: 'star' },
    { key: 'Armas comuns', label: 'Armas comuns', icon: 'target' },
    { key: 'Armas únicas', label: 'Armas únicas', icon: 'target' },
    { key: 'Estranhos e Malucos', label: 'Estranhos e Malucos', icon: 'star' },
    { key: 'Videogames do jogo', label: 'Videogames do jogo', icon: 'star' },
    { key: 'Edição Ultimate', label: 'Edição Ultimate', icon: 'star' },
    { key: 'Gangues', label: 'Gangues', icon: 'skull' },
    { key: 'Operações criminosas', label: 'Operações criminosas', icon: 'skull' },
    { key: 'Bancos', label: 'Bancos', icon: 'safe' },
    { key: 'Cofres-fortes bancários', label: 'Cofres-fortes', icon: 'safe' },
    { key: 'Lojas de conveniência', label: 'Assaltos: conveniência', icon: 'box' },
    { key: 'Lojas de bebidas', label: 'Assaltos: bebidas', icon: 'box' },
  ];
  const COLLECTIBLES = [
    ['Cartas colecionáveis', 'card'], ['Mensagens em garrafas', 'k-bottle'], ['Flamingos de cocaína', 'k-flamingo'], ['Dobrões de ouro', 'k-doubloon'],
    ['Meteoritos', 'k-meteorite'], ['Arte de rua do Ahol', 'k-streetart'], ['WAiNK', 'k-waink'],
    ['Contêineres da Scoop', 'k-scoop'], ['Caixas de saque amarelas', 'k-loot'], ['Armas únicas', 'k-weapon'],
    ['Cofres', 'safe'], ['Esconderijos e pacotes', 'k-package'], ['Caixas de correio', 'k-mailbox'], ['Revistas de estilo', 'k-magazine'], ['Segredos e easter eggs', 'secret'],
    ['Easter eggs', 'secret'], ['Acrobacias aéreas', 'k-bridge'], ['Saltos acrobáticos', 'k-stunt'],
    ['Cestas de basquete', 'k-hoop'], ['Troféus e conquistas', 'star'], ['Cheats do modo história', 'game'],
  ].filter(([cat]) => catCount.has(cat)).map(([cat, icon]) => ({ key: cat, label: cat, icon }));
  const ALL_COLLS = new Map([...GUIDES, ...COLLECTIBLES].filter((c) => c.view || c.appearance || c.subset || catCount.has(c.key)).map((c) => [c.key, c]));
  const PLACES = [...catCount.keys()].filter((c) => groupFor(c) === 'lugares').sort((a, b) => a.localeCompare(b, 'pt-BR')).map((c) => ({ key: c, label: c, icon: 'pin', place: true }));
  const TIPS = [...catCount.keys()].filter((c) => groupFor(c) === 'dicas').sort((a, b) => a.localeCompare(b, 'pt-BR')).map((c) => ({ key: c, label: c.replace(/^Dicas: /, '').replace(/^./, (m) => m.toUpperCase()), icon: 'book', tip: true }));
  for (const c of [...PLACES, ...TIPS]) if (!ALL_COLLS.has(c.key)) ALL_COLLS.set(c.key, c);
  const ensureColl = (cat) => { if (!ALL_COLLS.has(cat) && catCount.has(cat)) ALL_COLLS.set(cat, { key: cat, label: cat, icon: 'pin' }); return ALL_COLLS.has(cat); };

  const animalTotal = () => DATA.entries.filter((e) => e.animalSlot).length || 255;
  function collProgress(c) {
    if (c.view === 'fauna') return [DATA.entries.filter((e) => e.animalSlot && animalStudied(e)).length, animalTotal()];
    if (c.view === 'goals') { const g = goalStats(); return [g.done, g.total]; }
    if (c.view === 'atlas') return null;
    const list = c.appearance ? appearanceEntries() : DATA.entries.filter((e) => c.subset ? e[c.subset] : e.cat === c.key);
    return [list.filter(isDone).length, list.length];
  }
  function goalStats() {
    const g = DATA.entries.filter((e) => e.cat === 'Metas dos 100%');
    let sum = 0, done = 0;
    for (const e of g) {
      const f = e.target > 0 ? Math.min(1, (Number(state[e.id]?.count) || 0) / e.target) : (isDone(e) ? 1 : 0);
      sum += f;
      if (f >= 1) done++;
    }
    return { pct: g.length ? sum / g.length : 0, done, total: g.length };
  }
  function tileHTML(c) {
    const p = collProgress(c);
    const bar = p ? `<span class="v2-tile-bar"><i style="width:${p[1] ? 100 * p[0] / p[1] : 0}%"></i></span>` : '';
    return `<button type="button" class="v2-tile" data-v2-coll="${esc(c.key)}">${iconFor(c.icon)}<span class="v2-tile-text"><b>${esc(c.label)}</b><small>${p ? `${fmt(p[0])} de ${fmt(p[1])}` : 'Explorar'}</small></span>${bar}</button>`;
  }

  /* ---------- 3. Estrutura: barra superior, barra inferior, novas telas ---------- */
  const header = document.querySelector('.app-heading');
  const main = document.querySelector('main');
  header.querySelector('.brand-subtitle').id = 'v2Subtitle';
  header.append(h(`<button type="button" class="v2-icon-btn" id="v2More" aria-label="Progresso, backup e sobre o guia">${svg(ICON.more)}</button>`));

  const bottom = h(`<div class="v2-bottom" role="navigation" aria-label="Seções do guia">
    <button type="button" data-v2-go="home">${svg(ICON.home)}<span>Início</span></button>
    <button type="button" data-v2-go="map">${svg(ICON.map)}<span>Mapa</span></button>
    <button type="button" data-v2-go="catalog">${svg(ICON.list)}<span>Checklist</span></button>
    <button type="button" data-v2-go="route">${svg(ICON.route)}<span>Roteiro</span></button>
    <button type="button" data-v2-go="contacts">${svg(ICON.people)}<span>Contatos</span></button>
    <button type="button" data-v2-go="collections">${svg(ICON.grid)}<span>Coleções</span></button>
  </div>`);
  document.body.append(bottom);

  const home = h('<section id="v2home" class="v2-screen" hidden></section>');
  const colls = h('<section id="v2colls" class="v2-screen" hidden></section>');
  document.querySelector('.racing-shortcuts').after(home, colls);

  /* Bandeja (bottom sheet) */
  const backdrop = h('<div class="v2-backdrop" hidden></div>');
  const sheet = h(`<div class="v2-sheet" role="dialog" aria-modal="true" aria-labelledby="v2SheetTitle" hidden>
    <div class="v2-sheet-grip"></div>
    <div class="v2-sheet-head"><h2 id="v2SheetTitle">Filtros</h2><button type="button" class="v2-primary" id="v2SheetDone">Ver resultados</button></div>
    <div class="v2-sheet-body"></div></div>`);
  document.body.append(backdrop, sheet);
  const sheetBody = sheet.querySelector('.v2-sheet-body');
  let sheetOpen = null;
  function openSheet(title, content) {
    sheet.querySelector('#v2SheetTitle').textContent = title;
    sheetBody.replaceChildren(...content);
    sheet.hidden = backdrop.hidden = false;
    requestAnimationFrame(() => document.body.classList.add('v2-sheet-open'));
    sheetOpen = content;
    history.pushState({ ...(history.state || cur), sheet: 1 }, '');
  }
  function reallyCloseSheet() {
    document.body.classList.remove('v2-sheet-open');
    const content = sheetOpen;
    sheetOpen = null;
    setTimeout(() => {
      sheet.hidden = backdrop.hidden = true;
      if (content) for (const el of content) (el.v2home || stash).append(el);
    }, 220);
    refreshChips();
  }
  const closeSheet = () => { if (sheetOpen) history.back(); };
  const stash = h('<div hidden id="v2stash"></div>');
  document.body.append(stash);
  backdrop.addEventListener('click', closeSheet);
  sheet.querySelector('#v2SheetDone').addEventListener('click', closeSheet);

  /* ---------- 4. Listagem (Checklist, Animais, Metas, coleções) ---------- */
  const listing = $('listing');
  const toolbar = listing.querySelector('.toolbar');
  const options = listing.querySelector('.options');
  const searchBox = $('search').closest('.voice-search') || $('search').closest('label');
  const listHead = h(`<div class="v2-listhead">
    <div class="v2-titlebar"><button type="button" class="v2-icon-btn" id="v2Back" aria-label="Voltar">${svg(ICON.back)}</button>
      <div class="v2-titles"><h2 id="v2ListTitle">Checklist</h2><p id="v2ListSub"></p><div class="v2-bar" id="v2ListBar" hidden><i></i></div></div></div>
    <div class="v2-catguide" id="v2CatGuide" hidden></div>
    <details class="v2-info" id="v2Info"><summary>Como funciona</summary></details>
    <div class="v2-searchrow"><button type="button" class="v2-filter-btn" id="v2FilterBtn">${svg(ICON.filter)}<span>Filtros</span><b id="v2FilterCount" hidden></b></button></div>
    <div class="v2-chips v2-animal-chips" id="v2AnimalChips" hidden></div>
    <div class="v2-chips" id="v2Chips"></div>
    <p class="v2-tip" id="v2SwipeTip" hidden>Dica: deslize uma ficha para a direita para marcar como concluída. <button type="button" id="v2TipOk">Entendi</button></p>
  </div>`);
  listing.prepend(listHead);
  listHead.querySelector('.v2-searchrow').prepend(searchBox);
  searchBox.classList.add('v2-search');
  $('search').placeholder = 'Buscar no checklist';
  const info = $('v2Info');
  info.append($('faunaIntro'), $('goalsIntro'));
  toolbar.v2home = stash; options.v2home = stash;
  stash.append(toolbar, options);
  $('v2FilterBtn').addEventListener('click', () => openSheet('Filtros', [toolbar, options]));
  $('v2Back').addEventListener('click', () => history.back());
  $('v2TipOk').addEventListener('click', () => { ui.swipeTip = false; saveUI(); $('v2SwipeTip').hidden = true; });

  // Abas dos animais como chips
  const animalChips = $('v2AnimalChips');
  function drawAnimalChips() {
    const sel = $('animalTab');
    animalChips.innerHTML = [...sel.options].map((o) => `<button type="button" class="v2-chip ${o.value === sel.value ? 'on' : ''}" data-animal="${esc(o.value)}">${esc(o.value ? o.text : 'Todos')}</button>`).join('');
  }
  animalChips.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-animal]');
    if (!b) return;
    $('animalTab').value = b.dataset.animal;
    $('animalTab').dispatchEvent(new Event('change', { bubbles: true }));
    drawAnimalChips();
  });

  // Chips dos filtros ativos
  const DEFAULT_CHECKS = { includeGlobal: true, includeNoChapter: true, showStory: false, showBonus: true, revealCodes: false };
  function refreshChips() {
    const chips = [];
    const add = (id, label) => chips.push(`<button type="button" class="v2-chip on" data-clear="${id}">${esc(label)} <span aria-hidden="true">✕</span></button>`);
    if ($('region').value) add('region', ($('region').selectedOptions[0]?.text || $('region').value).replace(/^· /, '').replace(/ \(tudo\)$/, ''));
    if ($('chapter').value || chapterRouteFilter === 0) add('chapter', chapterRouteFilter === null ? $('chapter').selectedOptions[0].text : (chapterRouteFilter === 0 ? 'Roteiro · todos os capítulos' : `Roteiro · capítulo ${chapterRouteFilter}`));
    if ($('category').value && !$('category').disabled && !coll) add('category', $('category').value);
    const pendingOn = $('completion').value === 'todo';
    if ($('completion').value && !pendingOn) add('completion', $('completion').selectedOptions[0].text);
    let n = chips.length + (pendingOn ? 1 : 0);
    if (tab !== 'goals') chips.unshift(`<button type="button" class="v2-chip v2-chip-toggle ${pendingOn ? 'on' : ''}" data-pending aria-pressed="${pendingOn}">${pendingOn ? '✓ ' : ''}Só pendentes</button>`);
    for (const [id, def] of Object.entries(DEFAULT_CHECKS)) if ($(id).checked !== def) n++;
    $('v2Chips').innerHTML = chips.join('');
    $('v2Chips').hidden = !chips.length;
    $('v2FilterCount').textContent = n;
    $('v2FilterCount').hidden = !n;
    if (tab === 'fauna') drawAnimalChips();
  }
  $('v2Chips').addEventListener('click', (ev) => {
    if (ev.target.closest('[data-pending]')) {
      $('completion').value = $('completion').value === 'todo' ? '' : 'todo';
      $('completion').dispatchEvent(new Event('change', { bubbles: true }));
      refreshChips();
      return;
    }
    const b = ev.target.closest('[data-clear]');
    if (!b) return;
    // Tirar o filtro do capítulo no checklist do Roteiro volta para o Roteiro (não abre o catálogo inteiro)
    if (b.dataset.clear === 'chapter' && chapterRouteFilter !== null) {
      chapterRouteFilter = null;
      $('chapter').value = '';
      setTab('route');
      return;
    }
    $(b.dataset.clear).value = '';
    $(b.dataset.clear).dispatchEvent(new Event('change', { bubbles: true }));
    refreshChips();
  });
  for (const id of ['region', 'chapter', 'category', 'completion', 'animalTab', ...Object.keys(DEFAULT_CHECKS)]) $(id).addEventListener('change', refreshChips);
  $('chapter').addEventListener('change', () => {
    if (chapterRouteFilter !== null) chapterRouteFilter = $('chapter').value === '' ? 0 : Number($('chapter').value);
  }, true);
  $('clearFilters').addEventListener('click', () => { chapterRouteFilter = null; appearanceFilter = ''; }, true);
  $('clearFilters').addEventListener('click', () => setTimeout(refreshChips));

  // Uma ficha aberta por vez
  const entries = $('entries');
  entries.addEventListener('toggle', (ev) => {
    const d = ev.target;
    if (!(d instanceof HTMLDetailsElement) || !d.open || !d.parentElement.matches('article')) return;
    for (const other of entries.querySelectorAll('article>details[open]')) if (other !== d) other.open = false;
  }, true);

  // Foto nas fichas de veículo
  function decorateCards() {
    for (const art of entries.querySelectorAll('article.card:not([data-v2])')) {
      art.dataset.v2 = '1';
      const e = byId.get(art.id);
      if (e && state[e.id]?.note) art.querySelector('.place')?.insertAdjacentHTML('afterbegin', `<span class="v2-note" title="Tem anotação">${svg(ICON.note)}</span>`);
      if (!e?.vehiclePhoto) {
        if (coll && catHasPhoto.has(coll)) art.querySelector('summary').prepend(h(`<div class="v2-thumb v2-nophoto">${svg(mapIcons.car[2])}</div>`));
        continue;
      }
      art.classList.add('v2-has-photo');
      art.querySelector('summary').prepend(h(`<img class="v2-thumb" src="vehicle-photos/${esc(e.vehiclePhoto.file)}" alt="" loading="lazy" decoding="async" width="384" height="216">`));
    }
  }
  new MutationObserver(decorateCards).observe(entries, { childList: true });

  // Deslizar para concluir
  let sw = null;
  entries.addEventListener('touchstart', (ev) => {
    const art = ev.target.closest('article.card');
    if (!art || ev.target.closest('input,textarea,button,a') || !art.querySelector('input[data-done]')) return;
    const t = ev.touches[0];
    sw = { art, x: t.clientX, y: t.clientY, dx: 0, horiz: null };
  }, { passive: true });
  entries.addEventListener('touchmove', (ev) => {
    if (!sw) return;
    const t = ev.touches[0];
    const dx = t.clientX - sw.x, dy = t.clientY - sw.y;
    if (sw.horiz === null && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) sw.horiz = Math.abs(dx) > Math.abs(dy) * 1.4;
    if (!sw.horiz) return;
    sw.dx = Math.max(0, Math.min(140, dx));
    sw.art.style.transform = `translateX(${sw.dx}px)`;
    sw.art.classList.toggle('v2-swipe-ready', sw.dx > 90);
  }, { passive: true });
  const endSwipe = () => {
    if (!sw) return;
    const { art, dx } = sw;
    sw = null;
    art.style.transform = '';
    art.classList.remove('v2-swipe-ready');
    if (dx > 90) {
      const box = art.querySelector('input[data-done]');
      box.checked = !box.checked;
      box.dispatchEvent(new Event('change', { bubbles: true }));
      if (navigator.vibrate) navigator.vibrate(15);
    }
  };
  entries.addEventListener('touchend', endSwipe);
  entries.addEventListener('touchcancel', endSwipe);

  /* ---------- 4b. Lugares e dicas fora do checklist; guias nas fichas ---------- */
  const placesToggle = h(`<label><input type="checkbox" id="v2ShowPlaces"> Mostrar lugares, serviços e dicas no checklist</label>`);
  options.prepend(placesToggle);
  $('v2ShowPlaces').checked = Boolean(ui.showPlaces);
  $('v2ShowPlaces').addEventListener('change', () => { ui.showPlaces = $('v2ShowPlaces').checked; saveUI(); catalogLimit = CATALOG_PAGE_SIZE; render(); refreshChips(); });
  const origFiltered = filtered;
  filtered = function () {
    const routeOnly = tab === 'catalog' && chapterRouteFilter !== null && !targetedEntryId;
    const list = origFiltered(routeOnly ? (e) => (chapterRouteFilter === 0 ? [1, 2, 3, 4, 5].some((n) => isChapterRouteEntry(e, n)) : isChapterRouteEntry(e, chapterRouteFilter)) : null);
    if (!printMode && !targetedEntryId && tab === 'catalog' && coll === 'appearance') return list.filter((e) => appearanceMatches(e, appearanceFilter));
    if (!printMode && !targetedEntryId && tab === 'catalog' && challengeFilter && $('category').value === 'Desafios') return list.filter((e) => e.challengeGroup === challengeFilter);
    if (!printMode && !targetedEntryId && tab === 'catalog' && (challengeFilter || diffFilter) && /^(Corridas|Desafios de corrida|Operações criminosas|Roubos rápidos|Bancos|Cofres-fortes bancários|Lojas de conveniência|Lojas de bebidas|Fast food|Empréstimos rápidos)$/.test($('category').value)) return list.filter((e) => (!challengeFilter || e.raceGroup === challengeFilter || e.raceSeries === challengeFilter) && (!diffFilter || e.diff === diffFilter));
    const subset = ALL_COLLS.get(coll)?.subset;
    if (!printMode && !targetedEntryId && tab === 'catalog' && subset) return list.filter((e) => e[subset]);
    if (printMode || targetedEntryId || tab !== 'catalog' || ui.showPlaces || $('category').value || $('search').value.trim()) return list;
    return list.filter((e) => e.group === 'completar');
  };
  function howtoHTML(e) {
    const g = guideFor(e.cat);
    const text = g?.text || (e.group === 'lugares' ? G.PLACES_TEXT : 'Vá ao ponto indicado no mapa e confira no jogo se a ação contou.');
    return `<div class="v2-howto"><strong>Como fazer</strong><p>${esc(text)}</p>${g?.meta ? `<span class="v2-meta">Conta para os 100% · ${esc(g.meta)}</span>` : e.group === 'lugares' ? '<span class="v2-meta v2-meta-off">Não conta para os 100%</span>' : ''}</div>`;
  }
  const origStepHTML = stepHTML;
  stepHTML = function (e) {
    if (e.group === 'dicas' && e.steps?.length) return `<ul class="v2-tips">${e.steps.map((x) => `<li>${esc(x.text)}</li>`).join('')}</ul>`;
    if (e.genericSteps) return howtoHTML(e);
    return origStepHTML(e);
  };
  const origCard = card;
  card = function (e) {
    let html = origCard(e);
    if (e.genericSteps || e.group === 'dicas') html = html.replace(/<p class="place">\d+\/\d+ etapas • /, '<p class="place">');
    if (e.group === 'dicas') html = html.replace(/<input type="checkbox" aria-label="Concluir[^>]*>/, '');
    html = html.replace(/<span class="tag">Roteiro: cap\. (\d)<\/span>/, (_, n) =>
      `<span class="tag">${isChapterRouteEntry(e, Number(n)) ? `Cap. ${n}` : 'Catálogo geral'}</span>`);
    if (e.noMap) html = html.replace(/<div class="map-view-link">[\s\S]*?<\/div>/, '');
    if (e.nameEN) html = html.replace('</div><div class="tags">', `</div><div class="v2-entitle">No jogo em inglês: ${esc(e.nameEN)}</div><div class="tags">`);
    const locations = e.encounterLocations || [];
    const related = (e.relatedEncounters || []).map((id) => byId.get(id)).filter(Boolean);
    const retired = (e.retiredSteps || []).filter((s) => state[e.id]?.steps?.[s.id]);
    const extra = (locations.length ? `<details class="v2-howto"><summary><strong>Locais no mapa (${locations.length})</strong></summary><p>Ocorrências catalogadas; a cena pode não estar ativa nesta visita.</p><div class="v2-chipgrid">${locations.map((p, i) => `<button type="button" class="v2-chip" data-v2-event-pin="${esc(p.id)}" data-v2-pin-entry="${esc(e.id)}">Ponto ${i + 1}${p.label ? ' · ' + esc(p.label) : ''}</button>`).join('')}</div></details>` : '') +
      (related.length ? `<div class="v2-howto"><strong>Etapas relacionadas</strong><div class="v2-chipgrid">${related.map((x) => `<button type="button" class="v2-chip" data-v2-entry="${esc(x.id)}">${esc(x.title)}</button>`).join('')}</div></div>` : '') +
      (retired.length ? `<div class="notice"><strong>Marcações anteriores preservadas</strong><ul>${retired.map((s) => `<li>${esc(s.text)}</li>`).join('')}</ul></div>` : '');
    if (extra) html = html.replace('<label class="label" for="note-', extra + '<label class="label" for="note-');
    return html;
  };

  /* ---------- 4c. Tudo offline: sem links para fora ---------- */
  sourceHTML = () => '';
  const CERT_LABEL = { 'Entrada no índice da fonte': 'Pouco detalhada', 'Índice externo': 'Pouco detalhada', 'Condições indicadas no Pocket Guide': 'Condições a conferir', 'Divergência entre fontes': 'Guias divergem', 'Posição no atlas': 'Posição aproximada' };
  {
    const prevCard = card;
    card = function (e) {
      let html = prevCard(e);
      html = html.replace(/<a [^>]*href="https?:[^"]*"[^>]*>[\s\S]*?<\/a>/g, '').replace(/(\s*·\s*)+(?=<div class="map-view-link")/, '');
      for (const [a, b] of Object.entries(CERT_LABEL)) html = html.split(`>${a}</span>`).join(`>${b}</span>`);
      return html;
    };
  }
  renderAtlas();
  $('atlas').innerHTML = $('atlas').innerHTML
    .replace(' As quantidades abaixo representam o catálogo da fonte na data da consulta.', '')
    .replace(/<div class="intro"><strong>As seis grandes regiões<\/strong>[\s\S]*$/, '');
  renderSources = function () {
    const ver = (() => { try { return window.LeonidaAtualizador?.appVersion?.() || window.LEONIDA_VERSAO || ''; } catch { return window.LEONIDA_VERSAO || ''; } })();
    const hosts = new Map();
    for (const x of Object.values(DATA.sources || {})) {
      let h = '';
      try { h = new URL(x.url).hostname.replace(/^www\./, ''); } catch { h = (x.title || '').split(' — ')[0]; }
      if (!hosts.has(h)) hosts.set(h, []);
      hosts.get(h).push(x.title || h);
    }
    const sites = [...hosts.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
    const total = Object.keys(DATA.sources || {}).length;
    const fmtDate = (d) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : (d || ''); };
    const sec = (title, body, open = false) => `<details class="v2-about"${open ? ' open' : ''}><summary>${title}</summary><div class="v2-about-body">${body}</div></details>`;
    $('sources').innerHTML = `<div class="v2-about-card">
        <img src="launcher.png" alt="" class="v2-about-logo">
        <div><h2>Guia de Leonida</h2><p class="v2-about-ver">${ver ? `Versão ${esc(ver)}${window.LeonidaAtualizador ? '' : ' · site'}` : 'Versão web (site)'}</p><p class="v2-muted">Dados revisados em ${esc(fmtDate(DATA.updated))}</p></div>
        <div id="v2VerSlot" class="v2-verslot"></div>
      </div>
      ${sec('Sobre o app', `<p>Guia para completar GTA VI: checklist, mapa, roteiro dos capítulos, contatos e coleções. Tudo funciona sem internet, inclusive o seu progresso. Nada aqui abre outro site ou aplicativo; só a procura por atualização usa a internet, e só quando ela existe.</p><p>Criado por Henri “BPVTh” Adso.</p>`, true)}
      ${sec('O que tem no guia', `<ul>
        <li>Roteiro dos cinco capítulos, com os itens que se perdem em cada um.</li>
        <li>As missões da história e quem entrega cada uma.</li>
        <li>Contatos: os pedidos do Moses (7 carros), do Randy (15 carros e extras), do Bret (15 listas de caça), do Kenton (naufrágios e tesouros), do Wyman, do Yasmani, do Tyrone, do Papa AudaCity e dos outros.</li>
        <li>Os 80 desafios, um por ficha, com local e passo a passo.</li>
        <li>As 35 metas dos 100%, armas (comuns, únicas e variantes), veículos com fotos, animais, pesca, caça, cartas, garrafas, gangues, operações criminosas, bancos, cofres, aparência, encontros e missões secretas.</li>
        <li>Lugares e serviços do mapa (lojas, academias, oficinas, postos).</li></ul>`)}
      ${sec('Confiabilidade', `<p>As informações vêm de guias da comunidade e da imprensa, sem confirmação oficial da Rockstar. Quando os guias discordam, a ficha avisa; vale sempre o que o menu do seu jogo mostrar. Alguns códigos de cofre mudam a cada partida: nesses casos vale a pista do local.</p>
        <table><thead><tr><th>Tema</th><th>O que muda entre os guias</th><th>Como tratar</th></tr></thead><tbody>
        <tr><td>História</td><td>93 registros / 91 missões centrais</td><td>Os dois serviços opcionais do Billy ficam no checklist.</td></tr>
        <tr><td>Ouros de corrida</td><td>10 de 13 ou 30</td><td>Use o número do menu do seu jogo.</td></tr>
        <tr><td>Moses</td><td>Seis ou sete carros</td><td>As sete entregas estão listadas, contando o Crawler da história.</td></tr>
        <tr><td>Randy</td><td>15 a 22 carros</td><td>São 15 na lista; o resto são pedidos extras, listados à parte.</td></tr>
        <tr><td>Kenton</td><td>Conjuntos e pontos de mergulho contados de formas diferentes</td><td>Não some naufrágios e conjuntos no mesmo contador.</td></tr>
        <tr><td>Desafios</td><td>“Pé embaixo”: 2 minutos ou 2 milhas</td><td>Faça o mais longo e confira no menu.</td></tr>
        </tbody></table>`)}
      ${sec(`Créditos <small>${fmt(total)} páginas de ${fmt(sites.length)} sites</small>`, `<p>Conteúdo reunido, traduzido e reescrito a partir destes sites:</p>
        <ul class="v2-credits">${sites.map(([h, list]) => `<li><b>${esc(h)}</b> <small>${fmt(list.length)} ${list.length === 1 ? 'página' : 'páginas'}</small></li>`).join('')}</ul>
        <p>Cartografia e pontos do mapa: Open GTA 6 Map, de fbritoferreira e colaboradores (licença CC BY 4.0). Mapa feito com Leaflet.</p>
        <p>Imagem do mapa (dia e noite), fotos dos locais, divisão das categorias e a rede de estradas e vias de água usada na Rota: mapa do Jean Ropke (jeanropke.github.io/GTAVIMap), feito a partir do mapa oficial da Rockstar Games.</p>
        <details class="v2-about v2-about-inner"><summary>Lista completa das páginas</summary><div class="v2-about-body"><ul class="v2-credits v2-credits-full">${sites.map(([h, list]) => list.map((t) => `<li>${esc(t)}</li>`).join('')).join('')}</ul></div></details>`)}
      ${sec('Aviso legal', `<p>GTA VI, Grand Theft Auto e Rockstar Games pertencem aos seus titulares. Guia independente, sem vínculo com a Rockstar. Nomes de conteúdo do jogo foram mantidos para facilitar a busca no jogo.</p>`)}`;
    // O cartão da versão vai para o topo da tela, acima do progresso
    document.querySelectorAll('.v2-about-card.v2-moved').forEach((x) => x.remove());
    const card = $('sources').querySelector('.v2-about-card');
    const settings = document.querySelector('.guide-settings');
    if (card && settings) { card.classList.add('v2-moved'); settings.before(card); }
  };
  renderSources();
  document.querySelector('.map-credit').textContent = 'Cartografia e pontos: Open GTA 6 Map e colaboradores (licença CC BY 4.0). Visualização e filtros adaptados.';
  $('mapResources')?.remove();
  for (const el of document.querySelectorAll('.guide-settings p, .guide-settings span, .metric span')) {
    el.innerHTML = el.innerHTML
      .replace(' O arquivo funciona sem conexão; fontes e mapas externos precisam de internet.', ' Tudo funciona sem internet.')
      .replace('cada ficha tem instruções, condições e fonte.', 'cada ficha tem instruções e condições.')
      .replace('fontes e índices consultados', 'páginas de referência reunidas');
  }
  window.open = () => null;
  try { mapView?.attributionControl?.remove(); } catch { /* sem controle */ }

  /* ---------- 5. Mapa em tela cheia ---------- */
  const mapSection = $('mapSection');
  const mapBar = h('<div class="v2-mapbar"></div>');
  const mapQuery = $('mapQuery');
  const mapSearch = mapQuery.closest('.voice-search') || mapQuery.closest('label');
  const oldToggle = $('mapFilterToggle');
  const mapFilterBtn = oldToggle.cloneNode(false);
  mapFilterBtn.className = 'v2-filter-btn';
  mapFilterBtn.innerHTML = `${svg(ICON.filter)}<span>Filtros</span><b id="v2MapFilterCount" hidden></b>`;
  oldToggle.replaceWith(mapFilterBtn);
  mapBar.append(mapSearch, mapFilterBtn);
  mapQuery.placeholder = 'Buscar no mapa';
  const mapFilters = $('mapFilters');
  mapFilters.hidden = false;
  mapFilters.v2home = stash;
  stash.append(mapFilters);
  // Os filtros do mapa moram no painel de baixo (deslize para cima); o botão só abre o painel neles
  mapFilterBtn.addEventListener('click', () => { if (!(window.leonidaAbrirFiltrosMapa && window.leonidaAbrirFiltrosMapa())) openSheet('Filtros do mapa', [mapFilters]); });
  function mapFilterCount() {
    const n = ['mapCategory', 'mapRegion'].filter((id) => $(id).value).length;
    $('v2MapFilterCount').textContent = n;
    $('v2MapFilterCount').hidden = !n;
  }
  for (const id of ['mapCategory', 'mapRegion']) $(id).addEventListener('change', mapFilterCount);

  const panel = mapSection.querySelector('.map-panel');
  panel.append(mapBar);
  const actions = mapSection.querySelector('.map-actions');
  $('mapReset').innerHTML = svg(ICON.fit);
  $('mapReset').setAttribute('aria-label', 'Centralizar o mapa');
  $('mapReset').title = 'Centralizar o mapa';
  panel.append(actions, $('mapHint'));

  const drawer = h(`<div class="v2-drawer" data-state="peek">
    <button type="button" class="v2-drawer-head" aria-label="Mostrar ou ocultar a lista de pontos"><span class="v2-grip"></span></button>
    <div class="v2-drawer-body"></div></div>`);
  const drawerHead = drawer.querySelector('.v2-drawer-head');
  drawerHead.append($('mapStatus'));
  drawer.querySelector('.v2-drawer-body').append(...[...mapSection.children].filter((el) => !el.matches('.map-top,.map-panel,.map-search')));
  panel.append(drawer);
  mapSection.querySelector('.map-top').remove();

  const DRAWER = ['peek', 'half', 'full'];
  const setDrawer = (s) => { drawer.dataset.state = s; };
  drawerHead.addEventListener('click', () => setDrawer(drawer.dataset.state === 'peek' ? 'half' : 'peek'));
  let dy0 = null;
  drawerHead.addEventListener('touchstart', (ev) => { dy0 = ev.touches[0].clientY; }, { passive: true });
  drawerHead.addEventListener('touchend', (ev) => {
    if (dy0 === null) return;
    const d = ev.changedTouches[0].clientY - dy0;
    dy0 = null;
    if (Math.abs(d) < 30) return;
    ev.preventDefault();
    const i = DRAWER.indexOf(drawer.dataset.state);
    setDrawer(DRAWER[Math.max(0, Math.min(2, i + (d < 0 ? 1 : -1)))]);
  });
  new MutationObserver(() => {
    drawer.classList.toggle('v2-detail-mode', !$('mapDetail').hidden);
    if (!$('mapDetail').hidden) {
      if (drawer.dataset.state === 'peek') setDrawer('half');
      drawer.querySelector('.v2-drawer-body').scrollTop = 0;
    }
  }).observe($('mapDetail'), { attributes: true, attributeFilter: ['hidden'], childList: true });

  let fitted = false;
  function pinBounds() {
    let x0 = 1024, x1 = 0, y0 = 1024, y1 = 0;
    for (const p of pins) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    return L.latLngBounds([-y1, x0], [-y0, x1]).pad(0.04);
  }
  function layoutMap() {
    if (typeof mapView === 'undefined' || !mapView) return;
    mapView.invalidateSize();
    if (!fitted && pins.length) {
      fitted = true;
      mapView.options.zoomSnap = 1;
      mapView.setMaxBounds(L.latLngBounds([-1024, 0], [0, 1024]).pad(0.7));
      const b = pinBounds();
      // Zoom inteiro (sem linhas entre os pedaços do mapa) e o mais próximo possível do mapa inteiro
      const centrar = (animate) => {
        const sz = mapView.getSize();
        const w = b.getEast() - b.getWest(), h = b.getNorth() - b.getSouth();
        const zf = Math.log2(Math.min((sz.x - 16) / w, (sz.y - 150) / h));
        mapView.setView(b.getCenter(), Math.round(zf), { animate });
      };
      centrar(false);
      $('mapReset').onclick = () => centrar(true);
    }
    redrawMarkers();
  }

  const origLocate = locatePoint;
  locatePoint = function (point) {
    origLocate(point);
    mapView.once('moveend', () => {
      if (drawer.dataset.state !== 'peek') mapView.panBy([0, Math.round(mapView.getSize().y * 0.22)]);
    });
  };

  /* ---------- 6. Mais (progresso, backup, fontes) ---------- */
  const settings = document.querySelector('.guide-settings');
  $('sources').before(h('<div class="v2-titles v2-pagehead v2-more-head"><h2>Progresso e sobre o guia</h2><p>Backup do progresso, o que o guia inclui e créditos</p></div>'), settings);
  { const card = document.querySelector('.v2-about-card'); if (card) settings.before(card); }
  $('guideProgress').open = true;
  $('v2More').addEventListener('click', () => setTab('sources'));
  const atlasHead = h(`<div class="v2-titlebar v2-atlas-head"><button type="button" class="v2-icon-btn" aria-label="Voltar">${svg(ICON.back)}</button><div class="v2-titles"><h2>Por região</h2><p>Explore um condado por vez</p></div></div>`);
  atlasHead.querySelector('button').addEventListener('click', () => history.back());
  $('atlas').before(atlasHead);

  /* ---------- 7. Navegação + histórico (botão voltar do Android) ---------- */
  let cur = { v: 'map', coll: null };
  let fromPop = false;
  const SUBVIEWS = new Set(['fauna', 'goals', 'atlas', 'sources', 'search', 'contacts']);
  let curContact = '';
  const origSetTab = setTab, origBrowse = browse, origShowGuide = showGuideEntry, origSave = save;

  const toTop = () => window.scrollTo({ top: 0, behavior: 'instant' });
  browse = function (ch = '', region = '', cat = '', alerts = false) {
    coll = null;
    appearanceFilter = '';
    chapterRouteFilter = ch !== '' && !region && !cat ? Number(ch) : null;
    if (chapterRouteFilter !== null) $('showStory').checked = true;
    const r = origBrowse(ch, region, cat, alerts);
    toTop();
    return r;
  };
  let guideSearch = null;
  showGuideEntry = function (entry) { coll = null; appearanceFilter = ''; chapterRouteFilter = null; guideSearch = entry.title; return origShowGuide(entry); };
  save = function () { origSave(); refreshHeader(); if (!home.hidden) drawHome(); if (!$('route').hidden) drawRoute(); };

  setTab = function (t) {
    if (guideSearch && !(t === 'catalog' && targetedEntryId)) {
      if ($('search').value === guideSearch) $('search').value = '';
      guideSearch = null;
    }
    origSetTab(t);
    const next = { v: t, coll: t === 'catalog' ? coll : null, appearanceType: t === 'catalog' && coll === 'appearance' ? appearanceFilter : '', target: t === 'catalog' && targetedEntryId ? targetedEntryId : '', contact: t === 'contacts' ? curContact : '', routeChapter: t === 'catalog' ? chapterRouteFilter : null };
    if (!fromPop) {
      const same = next.v === cur.v && next.coll === cur.coll && next.appearanceType === cur.appearanceType && next.target === cur.target && next.contact === cur.contact && next.routeChapter === cur.routeChapter;
      const sub = next.coll || next.target || SUBVIEWS.has(t);
      if (!same && (cur.v === 'home' || sub)) history.pushState(next, '');
      else history.replaceState(next, '');
    }
    cur = next;
    afterTab();
  };

  function openColl(key, type = '') {
    ensureColl(key);
    const c = ALL_COLLS.get(key);
    if (!c) return;
    if (chapterRouteFilter !== null) { chapterRouteFilter = null; $('chapter').value = ''; }
    if (c.view) { coll = null; appearanceFilter = ''; setTab(c.view); return; }
    coll = key;
    $('clearFilters').click();
    appearanceFilter = c.appearance && Object.hasOwn(appearanceTypes, type) ? type : '';
    origBrowse('', '', c.appearance || c.subset ? '' : key);
    toTop();
  }
  function go(v) {
    if (v === 'contacts') curContact = '';
    if (v === 'catalog') {
      if (chapterRouteFilter !== null) { chapterRouteFilter = null; $('chapter').value = ''; }
      if (coll) { coll = null; $('category').value = ''; }
      appearanceFilter = '';
      targetedEntryId = '';
      catalogLimit = CATALOG_PAGE_SIZE;
    }
    setTab(v);
    if (v === 'catalog') render();
  }
  bottom.addEventListener('click', (ev) => { const b = ev.target.closest('[data-v2-go]'); if (b) go(b.dataset.v2Go); });
  document.addEventListener('click', (ev) => {
    const pin = ev.target.closest('[data-v2-event-pin]');
    if (pin) {
      const point = pointsById.get(pin.dataset.v2EventPin);
      if (point) {
        setTab('map');
        $('mapQuery').value = point.name;
        $('mapCategory').value = '';
        $('mapRegion').value = '';
        if (pointDone(point, new Set(mapProgress.found))) $('mapPending').checked = false;
        refreshMapResults();
        if (mapView) locatePoint(point);
      }
      return;
    }
    const b = ev.target.closest('[data-v2-coll]');
    if (b) openColl(b.dataset.v2Coll);
    const a = ev.target.closest('[data-v2-appearance]');
    if (a) {
      appearanceFilter = Object.hasOwn(appearanceTypes, a.dataset.v2Appearance) ? a.dataset.v2Appearance : '';
      catalogLimit = CATALOG_PAGE_SIZE;
      setTab('catalog');
    }
    const f = ev.target.closest('[data-v2-entry]');
    if (f) { const e = byId.get(f.dataset.v2Entry); if (e) showGuideEntry(e); }
    const c = ev.target.closest('[data-v2-chapter]');
    if (c) { ui.chapter = Number(c.dataset.v2Chapter); saveUI(); drawHome(); }
    const r = ev.target.closest('[data-v2-route]');
    if (r) { setTab('route'); const el = $('v2route-' + r.dataset.v2Route); if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 66); }
  });

  window.addEventListener('popstate', (ev) => {
    if (sheetOpen) { reallyCloseSheet(); return; }
    const st = ev.state || { v: 'map' };
    fromPop = true;
    try {
      if (st.coll) openColl(st.coll, st.appearanceType || '');
      else if (st.v === 'catalog' && Number.isInteger(st.routeChapter)) { if (st.routeChapter === 0) { browse(1); $('chapter').value = ''; chapterRouteFilter = 0; render(); } else browse(st.routeChapter); }
      else if (st.v === 'catalog') { coll = null; appearanceFilter = ''; chapterRouteFilter = null; if (!st.target) targetedEntryId = ''; if ($('category').value && cur.coll) $('category').value = ''; setTab('catalog'); render(); }
      else if (st.v === 'contacts') { curContact = st.contact || ''; setTab('contacts'); }
      else setTab(st.v);
    } finally { fromPop = false; }
  });

  function navKey() {
    if (cur.v === 'catalog') return coll ? 'collections' : 'catalog';
    if (['fauna', 'goals', 'atlas', 'collections'].includes(cur.v)) return 'collections';
    if (cur.v === 'search') return 'home';
    return cur.v;
  }
  function afterTab() {
    const v = cur.v;
    for (const cls of [...document.body.classList]) if (cls.startsWith('v2-view-')) document.body.classList.remove(cls);
    document.body.classList.add('v2-view-' + v);
    document.body.classList.toggle('v2-map', v === 'map');
    for (const b of bottom.querySelectorAll('button')) b.classList.toggle('active', b.dataset.v2Go === navKey());
    home.hidden = v !== 'home';
    colls.hidden = v !== 'collections';
    searchView.hidden = v !== 'search';
    contactsView.hidden = v !== 'contacts';
    if (v === 'contacts') drawContacts();
    if (v === 'search') setTimeout(() => $('v2Q').focus(), 60);
    main.classList.remove('v2-enter');
    void main.offsetWidth;
    main.classList.add('v2-enter');
    backTop.hidden = true;
    if (!toast.hidden) hideToast();
    if (v === 'home') drawHome();
    if (v === 'collections') drawColls();
    if (['catalog', 'fauna', 'goals'].includes(v)) drawListHead();
    if (v === 'map') requestAnimationFrame(layoutMap);
    if (v !== 'catalog' || !targetedEntryId) window.scrollTo(0, 0);
    if (sheetOpen) reallyCloseSheet();
  }

  function drawListHead() {
    const c = coll ? ALL_COLLS.get(coll) : null;
    const v = cur.v;
    const title = v === 'fauna' ? 'Animais' : v === 'goals' ? 'Metas dos 100%' : c ? c.label : targetedEntryId ? 'Ficha' : chapterRouteFilter !== null ? (chapterRouteFilter === 0 ? 'Roteiro · todos os capítulos' : `Roteiro · capítulo ${chapterRouteFilter}`) : 'Checklist';
    $('v2ListTitle').textContent = title;
    updateListSub();
    $('v2Back').hidden = !(c || v === 'fauna' || v === 'goals' || targetedEntryId);
    info.hidden = !(v === 'fauna' || v === 'goals');
    animalChips.hidden = v !== 'fauna';
    $('v2SwipeTip').hidden = !ui.swipeTip || v === 'goals' || Boolean(c?.tip || c?.place);
    document.body.classList.toggle('v2-tiplist', Boolean(c?.tip));
    document.body.classList.toggle('v2-gallery', Boolean(c && catHasPhoto.has(c.key)));
    refreshChips();
    drawCatGuide();
  }
  function drawCatGuide() {
    const box = $('v2CatGuide');
    const selected = ALL_COLLS.get(coll);
    if (cur.v === 'catalog' && selected?.subset && !targetedEntryId) {
      box.hidden = false;
      document.body.classList.add('v2-hasguide');
      box.innerHTML = `<strong>${esc(selected.label)}</strong><p>${esc(selected.text)}</p>`;
      return;
    }
    if (cur.v === 'catalog' && coll === 'appearance' && !targetedEntryId) {
      box.hidden = false;
      document.body.classList.add('v2-hasguide');
      const filters = [['', 'Todos'], ...Object.entries(appearanceTypes)];
      box.innerHTML = `<strong>Achados de aparência</strong><p>Revistas desbloqueiam estilos para aplicar no salão ou no estúdio. Roupas e acessórios exigem coleta, compra ou recompensa: veja a condição de cada ficha e confirme no guarda-roupa. As oportunidades com prazo também aparecem no roteiro correspondente.</p><div class="v2-chipgrid" role="group" aria-label="Tipo de aparência">${filters.map(([type, label]) => `<button type="button" class="v2-chip ${type === appearanceFilter ? 'on' : ''}" data-v2-appearance="${esc(type)}" aria-pressed="${type === appearanceFilter}">${esc(label)} <small>${fmt(appearanceEntries(type).length)}</small></button>`).join('')}</div>`;
      return;
    }
    const cat = cur.v === 'catalog' && !targetedEntryId ? $('category').value : '';
    const g = cat ? guideFor(cat) : null;
    const grp = cat ? groupFor(cat) : '';
    const text = g?.text || (grp === 'lugares' ? G.PLACES_TEXT : grp === 'dicas' ? G.TIPS_TEXT : '');
    box.hidden = !text;
    document.body.classList.toggle('v2-hasguide', Boolean(text));
    if (text) box.innerHTML = `<strong>Como fazer</strong><p>${esc(text)}</p>${g?.meta ? `<span class="v2-meta">Conta para os 100% · ${esc(g.meta)}</span>` : grp === 'lugares' ? '<span class="v2-meta v2-meta-off">Não conta para os 100%</span>' : ''}`;
    if (text && cat === 'Desafios') {
      const all = DATA.entries.filter((e) => e.challengeGroup);
      const chip = (gname, label) => { const l = gname ? all.filter((e) => e.challengeGroup === gname) : all; return `<button type="button" class="v2-chip ${gname === challengeFilter ? 'on' : ''}" data-v2-chal="${esc(gname)}" aria-pressed="${gname === challengeFilter}">${esc(label)} <small>${fmt(l.filter(isDone).length)}/${fmt(l.length)}</small></button>`; };
      box.innerHTML += `<div class="v2-chipgrid" role="group" aria-label="Grupo de desafios">${chip('', 'Todos')}${CHALLENGE_GROUPS.map((x) => chip(x, x)).join('')}</div>`;
    }
    if (text && (cat === 'Corridas' || cat === 'Desafios de corrida' || cat === 'Operações criminosas')) {
      const all = DATA.entries.filter((e) => e.cat === cat);
      const chip = (gname, label, key) => { const l = gname ? all.filter((e) => e[key] === gname) : all; if (gname && !l.length) return ''; return `<button type="button" class="v2-chip ${gname === challengeFilter ? 'on' : ''}" data-v2-chal="${esc(gname)}" aria-pressed="${gname === challengeFilter}">${esc(label)} <small>${fmt(l.filter(isDone).length)}/${fmt(l.length)}</small></button>`; };
      const ORD = (cat === 'Operações criminosas' ? window.LEONIDA_OP_GROUPS : window.LEONIDA_RACE_GROUPS) || []; const minT = (key, v) => all.filter((e) => e[key] === v).map((e) => e.title).sort()[0] || '';
      const lugares = [...new Set(all.map((e) => e.raceGroup).filter(Boolean))].sort((a, b) => (ORD.indexOf(a) + 1 || 99) - (ORD.indexOf(b) + 1 || 99) || minT('raceGroup', a).localeCompare(minT('raceGroup', b)));
      box.innerHTML += `<div class="v2-chipgrid" role="group" aria-label="Grupo">${chip('', 'Todas', 'raceGroup')}${lugares.map((x) => chip(x, x.replace(/ \(.*\)$/, ''), 'raceGroup')).join('')}</div>`;
      const curLugar = all.find((e) => e.raceGroup === challengeFilter || e.raceSeries === challengeFilter)?.raceGroup;
      const series = [...new Set(all.filter((e) => e.raceGroup === curLugar).map((e) => e.raceSeries).filter(Boolean))].sort((a, b) => minT('raceSeries', a).localeCompare(minT('raceSeries', b)));
      if (series.length > 1) box.innerHTML += `<div class="v2-chipgrid" role="group" aria-label="Série">${series.map((x) => chip(x, x, 'raceSeries')).join('')}</div>`;
    }
    if (text) {
      const allD = DATA.entries.filter((e) => e.cat === cat && e.diff);
      if (allD.length) {
        const base = allD.filter((e) => !challengeFilter || e.raceGroup === challengeFilter || e.raceSeries === challengeFilter);
        const dchip = (d, label) => { const l = d ? base.filter((e) => e.diff === d) : base; if (d && !l.length) return ''; return `<button type="button" class="v2-chip v2-diff-${d ? norm(d) : 'todas'} ${d === diffFilter ? 'on' : ''}" data-v2-diff="${esc(d)}" aria-pressed="${d === diffFilter}">${esc(label)} <small>${fmt(l.filter(isDone).length)}/${fmt(l.length)}</small></button>`; };
        box.innerHTML += `<p class="v2-muted v2-chiplabel">Dificuldade</p><div class="v2-chipgrid" role="group" aria-label="Dificuldade">${dchip('', 'Todas')}${dchip('Fácil', 'Fácil')}${dchip('Médio', 'Médio')}${dchip('Difícil', 'Difícil')}</div>`;
      }
    }
  }
  $('category').addEventListener('change', () => { challengeFilter = ''; diffFilter = ''; setTimeout(drawCatGuide); });
  document.addEventListener('click', (ev) => {
    const c = ev.target.closest('[data-v2-diff]');
    if (!c) return;
    diffFilter = c.dataset.v2Diff;
    catalogLimit = CATALOG_PAGE_SIZE;
    render();
    drawCatGuide();
  });
  document.addEventListener('click', (ev) => {
    const c = ev.target.closest('[data-v2-chal]');
    if (!c) return;
    challengeFilter = c.dataset.v2Chal;
    catalogLimit = CATALOG_PAGE_SIZE;
    render();
    drawCatGuide();
  });
  function updateListSub() {
    const v = cur.v;
    const c = coll ? ALL_COLLS.get(coll) : null;
    let p = v === 'fauna' ? collProgress(ALL_COLLS.get('fauna')) : v === 'goals' ? collProgress(ALL_COLLS.get('goals')) : c ? collProgress(c) : null;
    if (c?.appearance && appearanceFilter) { const list = appearanceEntries(appearanceFilter); p = [list.filter(isDone).length, list.length]; }
    const kind = c && (c.place ? 'lugares' : c.tip ? 'dicas' : '');
    if (kind) { $('v2ListSub').textContent = kind === 'lugares' ? `${fmt(catCount.get(c.key))} lugares no mapa` : `${fmt(catCount.get(c.key))} dicas para ler`; $('v2ListBar').hidden = true; return; }
    $('v2ListSub').textContent = p ? `${fmt(p[0])} de ${fmt(p[1])} concluídos` : targetedEntryId ? 'Aberta a partir do mapa' : chapterRouteFilter !== null ? 'Missões, tarefas vinculadas ao capítulo e oportunidades com prazo' : 'Todas as atividades, por região e capítulo';
    $('v2ListBar').hidden = !p;
    if (p) $('v2ListBar').firstElementChild.style.width = (p[1] ? 100 * p[0] / p[1] : 0) + '%';
  }
  const origRender = render;
  render = function () {
    origRender();
    decorateCards();
    for (const h2 of entries.querySelectorAll('.grouphead h2')) for (const [en, pt] of Object.entries(G.ANIMAL_TABS)) if (h2.textContent.includes(en)) h2.textContent = h2.textContent.replace(en, pt);
    if (['catalog', 'fauna', 'goals'].includes(tab)) drawListHead();
  };

  /* ---------- 8. Tela inicial ---------- */
  function refreshHeader() {
    const g = goalStats();
    $('v2Subtitle').textContent = g.pct ? `${pct(g.pct)} rumo aos 100% · ${g.done} de ${g.total} metas` : 'GTA VI · Modo história';
  }
  function chapterEntries(n) { return DATA.entries.filter((e) => isChapterRouteEntry(e, n)); }
  function drawHome() {
    const g = goalStats();
    const n = ui.chapter;
    const route = DATA.routes.find((r) => r.n === n);
    const chList = chapterEntries(n);
    const chDone = chList.filter(isDone).length;
    const alerts = chList.filter((e) => e.alert && !isDone(e));
    const going = DATA.entries.filter((e) => !isDone(e) && (state[e.id]?.seen || (e.target > 0 && Number(state[e.id]?.count) > 0))).slice(0, 5);
    const done = DATA.entries.filter((e) => e.kind !== 'atlas' && e.group === 'completar' && isDone(e)).length;
    const row = (e, extra = '') => `<button type="button" class="v2-row" data-v2-entry="${e.id}"><span class="v2-row-text"><b>${esc(e.title)}</b><small>${extra || esc(e.region)}</small></span>${svg(ICON.chevron)}</button>`;
    const featured = ['fauna', 'goals', 'Veículos', 'appearance'].map((k) => ALL_COLLS.get(k)).filter(Boolean);
    const fresh = !g.pct;
    home.innerHTML = `
      <button type="button" class="v2-searchbtn" data-v2-search>${svg(ICON.search)}<span>Buscar missões, locais, veículos…</span></button>
      ${fresh ? (done ? `<div class="v2-hero v2-hero-fresh"><div><span class="v2-eyebrow">Bom começo</span><h2>${fmt(done)} ficha${done === 1 ? '' : 's'} concluída${done === 1 ? '' : 's'}</h2>
        <p>As metas dos 100% avançam quando você atualiza os contadores delas com o número que aparece no menu do jogo.</p>
        <button type="button" class="v2-primary" data-v2-coll="goals">Atualizar as metas</button></div></div>`
      : `<div class="v2-hero v2-hero-fresh"><div><span class="v2-eyebrow">Bem-vindo a Leonida</span><h2>Seu caminho até os 100%</h2>
        <p>Escolha abaixo o capítulo em que você está e siga o roteiro. Conforme marcar as fichas, o seu progresso aparece aqui.</p>
        <button type="button" class="v2-primary" data-v2-route="${n}">Começar pelo roteiro</button></div></div>`)
      : `<div class="v2-hero">
        <div class="v2-ring" style="--p:${g.pct}"><span>${pct(g.pct)}</span></div>
        <div><span class="v2-eyebrow">Rumo aos 100%</span><h2>${g.done} de ${g.total} metas completas</h2><p>${fmt(done)} ficha${done === 1 ? '' : 's'} concluída${done === 1 ? '' : 's'}</p></div>
      </div>`}
      <section class="v2-block">
        <div class="v2-block-head"><h3>Capítulo atual</h3></div>
        <div class="v2-seg" role="group" aria-label="Escolher o capítulo em que você está">${[1, 2, 3, 4, 5].map((i) => `<button type="button" data-v2-chapter="${i}" class="${i === n ? 'on' : ''}" aria-pressed="${i === n}">${i}</button>`).join('')}</div>
        <div class="v2-chapter">
          <span class="v2-eyebrow">${esc(DATA.chapters[n])}</span>
          <h4>${esc(route?.title || '')}</h4>
          <div class="v2-bar"><i style="width:${chList.length ? 100 * chDone / chList.length : 0}%"></i></div>
          <p class="v2-muted">${fmt(chDone)} de ${fmt(chList.length)} fichas do capítulo</p>
          ${route?.stop ? `<p class="v2-warn">${esc(route.stop)}</p>` : ''}
          <div class="v2-btnrow"><button type="button" class="v2-primary" data-browse="${n}">Checklist do capítulo</button><button type="button" data-v2-route="${n}">Ver roteiro</button></div>
        </div>
      </section>
      <section class="v2-block">
        <div class="v2-block-head"><h3>Quem dá missão</h3><button type="button" class="v2-link" data-v2-contact="">Ver todos</button></div>
        ${window.v2QuickContacts ? window.v2QuickContacts() : ''}
      </section>
      <section class="v2-block">
        <div class="v2-block-head"><h3>Não perca</h3><small>${alerts.length ? `${alerts.length} pendente${alerts.length > 1 ? 's' : ''}` : ''}</small></div>
        ${alerts.length ? `<div class="v2-rows v2-alerts">${alerts.slice(0, 6).map((e) => row(e, esc(e.alert))).join('')}</div>${alerts.length > 6 ? `<button type="button" class="v2-link" data-alerts="${n}">Ver os ${alerts.length} alertas</button>` : ''}` : '<p class="v2-empty">Nenhum item perdível pendente neste capítulo.</p>'}
      </section>
      ${going.length ? `<section class="v2-block"><div class="v2-block-head"><h3>Continuar</h3></div><div class="v2-rows">${going.map((e) => row(e, e.target ? `${fmt(state[e.id]?.count || 0)} / ${fmt(e.target)}` : `${state[e.id]?.seen ? 'Vi, falta terminar' : ''}${''.slice(0, 0)}` || `${stageCount(e)} de ${(e.steps || []).length} etapas`)).join('')}</div></section>` : ''}
      <section class="v2-block">
        <div class="v2-block-head"><h3>Coleções</h3><button type="button" class="v2-link" data-v2-go-colls>Ver todas</button></div>
        <div class="v2-tiles">${featured.map(tileHTML).join('')}</div>
      </section>`;
    home.querySelector('[data-v2-go-colls]').onclick = () => setTab('collections');
  }
  // Seções das Coleções por tema: cartões grandes para as principais e botões para o resto do tema
  const TILE_THEME = { 'secret-missions': 'historia', encounters: 'encontros', appearance: 'visual', fauna: 'animais', goals: 'atividades', atlas: 'atividades' };
  function themedColls() {
    const tiles = [...GUIDES.filter((c) => ALL_COLLS.has(c.key)), ...COLLECTIBLES];
    const seen = new Set();
    const comp = [...catCount.keys()].filter((c) => groupFor(c) === 'completar');
    return THEMES.map(([t, label]) => {
      const mine = tiles.filter((c) => !seen.has(c.key) && (TILE_THEME[c.key] || themeFor(c.key)) === t);
      mine.forEach((c) => seen.add(c.key));
      const extra = comp.filter((c) => themeFor(c) === t && !['Metas dos 100%', 'Atlas por região'].includes(c) && !tiles.some((x) => x.key === c)).sort((a, b) => a.localeCompare(b, 'pt-BR'));
      extra.forEach((c) => ensureColl(c));
      if (!mine.length && !extra.length) return '';
      const chips = extra.map((c) => { const l = DATA.entries.filter((e) => e.cat === c); return `<button type="button" class="v2-chip" data-v2-coll="${esc(c)}">${esc(c)} <small>${fmt(l.filter(isDone).length)}/${fmt(l.length)}</small></button>`; }).join('');
      return `<h3 class="v2-section">${esc(label)}</h3>${mine.length ? `<div class="v2-tiles">${mine.map(tileHTML).join('')}</div>` : ''}${chips ? `<div class="v2-chipgrid v2-theme-chips">${chips}</div>` : ''}`;
    }).join('');
  }
  function drawColls() {
    colls.innerHTML = `<div class="v2-titles v2-pagehead"><h2>Coleções</h2><p>Guias e colecionáveis com o seu progresso</p></div>
      <button type="button" class="v2-ctile" data-v2-contact=""><span class="v2-cava v2-cava-big">${svg(ICON.people)}</span><span class="v2-row-text"><b>Contatos e missões</b><small>Quem entrega cada missão e os pedidos de cada um</small></span>${svg(ICON.chevron)}</button>
      ${themedColls()}
      <h3 class="v2-section">Lugares e serviços</h3><p class="v2-muted v2-sectionnote">Referência para achar no mapa. Não contam para os 100%.</p>
      <div class="v2-chipgrid">${PLACES.map((c) => `<button type="button" class="v2-chip" data-v2-coll="${esc(c.key)}">${esc(c.label)} <small>${fmt(catCount.get(c.key))}</small></button>`).join('')}</div>
      <h3 class="v2-section">Dicas e guias</h3><p class="v2-muted v2-sectionnote">Textos para ler: mecânicas, dinheiro, controles e plano para os 100%.</p>
      <div class="v2-chipgrid">${TIPS.map((c) => `<button type="button" class="v2-chip" data-v2-coll="${esc(c.key)}">${esc(c.label)}</button>`).join('')}</div>`;
  }

  /* ---------- 8b. Busca única (fichas + mapa) ---------- */
  const searchView = h(`<section id="v2searchview" class="v2-screen" hidden>
    <div class="v2-titlebar"><button type="button" class="v2-icon-btn" id="v2QBack" aria-label="Voltar">${svg(ICON.back)}</button>
      <label class="v2-qbox">${svg(ICON.search)}<input id="v2Q" type="search" placeholder="Missão, local, veículo, código…" autocomplete="off" enterkeyhint="search"></label></div>
    <div id="v2QResults"><p class="v2-empty">Digite pelo menos 2 letras. A busca olha as fichas do checklist e os pontos do mapa ao mesmo tempo.</p></div>
  </section>`);
  colls.after(searchView);
  $('v2QBack').addEventListener('click', () => history.back());
  const qIndex = new Map();
  const entryText = (e) => { let t = qIndex.get(e); if (t === undefined) { t = norm([e.title, e.searchAlias, e.mapAlias, e.region, e.cat, e.where, e.code, e.unlock, e.reward, ...Object.values(e.facts || {}), ...(e.steps || []).map(s => s.text)].join(' ')); qIndex.set(e, t); } return t; };
  let qTimer = 0;
  let lastPoints = [];
  function runSearch() {
    const raw = $('v2Q').value.trim();
    const out = $('v2QResults');
    if (raw.length < 2) { out.innerHTML = '<p class="v2-empty">Digite pelo menos 2 letras. A busca olha as fichas do checklist e os pontos do mapa ao mesmo tempo.</p>'; return; }
    const words = norm(raw).split(/\s+/).filter(Boolean);
    const ntitle = (e) => norm(e.title);
    const hits = DATA.entries.filter((e) => words.every((w) => entryText(e).includes(w)));
    hits.sort((a, b) => (ntitle(b).startsWith(words[0]) - ntitle(a).startsWith(words[0])) || (isDone(a) - isDone(b)) || a.title.localeCompare(b.title, 'pt-BR'));
    const pw = normalizedText(raw).split(' ').filter(Boolean);
    const points = [...pins, ...mapProgress.custom].filter((pt) => pw.every((w) => (pt.searchText || normalizedText(pt.name)).includes(w)));
    lastPoints = points.slice(0, 15);
    const found = new Set(mapProgress.found);
    const fichas = hits.slice(0, 25).map((e) => `<button type="button" class="v2-row" data-v2-entry="${e.id}"><span class="v2-row-text"><b>${isDone(e) ? '✓ ' : ''}${esc(e.title)}</b><small>${esc([e.cat, e.region].filter(Boolean).join(' · '))}</small></span>${svg(ICON.chevron)}</button>`).join('');
    const pts = lastPoints.map((pt, i) => `<button type="button" class="v2-row" data-v2-point="${i}">${mapIconMarkup(pt.mapIconKey || mapIconFor(pt), pointDone(pt, found))}<span class="v2-row-text"><b>${esc(pointLabel(pt))}</b><small>${esc([pointCategory(pt), pt.district || pinRegion(pt)].filter(Boolean).join(' · '))}</small></span>${svg(ICON.map)}</button>`).join('');
    out.innerHTML = (!hits.length && !points.length) ? `<p class="v2-empty">Nada encontrado para “${esc(raw)}”. Tente outra palavra ou só parte do nome.</p>` :
      (hits.length ? `<div class="v2-block-head v2-qhead"><h3>Fichas</h3><small>${fmt(hits.length)}${hits.length > 25 ? ' · mostrando 25' : ''}</small></div><div class="v2-rows">${fichas}</div>` : '') +
      (points.length ? `<div class="v2-block-head v2-qhead"><h3>No mapa</h3><small>${fmt(points.length)}${points.length > 15 ? ' · mostrando 15' : ''}</small></div><div class="v2-rows">${pts}</div>` : '') +
      (hits.length > 25 ? `<button type="button" class="v2-link v2-qall" data-v2-qall>Ver todas as ${fmt(hits.length)} fichas no checklist</button>` : '');
  }
  $('v2Q').addEventListener('input', () => { clearTimeout(qTimer); qTimer = setTimeout(runSearch, 160); });
  $('v2QResults').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-v2-point]');
    if (b) {
      const pt = lastPoints[Number(b.dataset.v2Point)];
      setTab('map');
      if (!mapView || !pt) return;
      $('mapQuery').value = pointLabel(pt);
      $('mapCategory').value = '';
      $('mapRegion').value = '';
      refreshMapResults();
      if (!matches.includes(pt)) { $('mapPending').checked = false; refreshMapResults(); }
      layoutMap();
      mapView.closePopup();
      showPoint(pt);
      mapView.setView([-pt.y, pt.x], 2.5, { animate: false });
      setDrawer('half');
      mapView.panBy([0, Math.round(mapView.getSize().y * 0.22)], { animate: false });
      return;
    }
    if (ev.target.closest('[data-v2-qall]')) {
      const q = $('v2Q').value;
      go('catalog');
      $('search').value = q;
      $('search').dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  document.addEventListener('click', (ev) => { if (ev.target.closest('[data-v2-search]')) setTab('search'); });

  /* ---------- 8c. Desfazer ao marcar ---------- */
  const toast = h('<div class="v2-toast" role="status" hidden><span></span><button type="button">Desfazer</button></div>');
  document.body.append(toast);
  let undo = null, toastTimer = 0;
  document.addEventListener('change', (ev) => {
    const el = ev.target;
    if (!el.dataset || !el.dataset.done || !entries.contains(el)) return;
    const id = el.dataset.done;
    const snap = state[id] ? JSON.parse(JSON.stringify(state[id])) : undefined;
    const title = byId.get(id)?.title || '';
    const nowDone = el.checked;
    setTimeout(() => {
      undo = { id, snap };
      toast.querySelector('span').textContent = `${nowDone ? 'Concluída' : 'Desmarcada'}: ${title}`;
      toast.hidden = false;
      requestAnimationFrame(() => toast.classList.add('show'));
      clearTimeout(toastTimer);
      toastTimer = setTimeout(hideToast, 4500);
    });
  }, true);
  function hideToast() { toast.classList.remove('show'); setTimeout(() => { if (!toast.classList.contains('show')) toast.hidden = true; }, 220); }
  toast.querySelector('button').addEventListener('click', () => {
    if (!undo) return;
    if (undo.snap === undefined) delete state[undo.id]; else state[undo.id] = undo.snap;
    undo = null;
    save();
    render();
    hideToast();
  });

  /* ---------- 8d. Rolagem infinita e voltar ao topo ---------- */
  new IntersectionObserver((list) => {
    if (list.some((x) => x.isIntersecting) && !$('catalogMore').hidden && !listing.hidden) $('catalogMore').click();
  }, { rootMargin: '700px 0px' }).observe($('catalogMore'));
  $('catalogMore').textContent = 'Carregar mais';
  const backTop = h(`<button type="button" class="v2-backtop" aria-label="Voltar ao topo" hidden>${svg(ICON.up)}</button>`);
  document.body.append(backTop);
  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; backTop.hidden = cur.v === 'map' || cur.v === 'home' || window.scrollY < 1400; });
  }, { passive: true });

  /* ---------- 8e. Roteiro detalhado ---------- */
  const openRouteSteps = new Set();
  // Capítulos abertos/recolhidos (fica salvo). Sem escolha salva: só o capítulo atual aberto
  const ROUTE_KEY = 'leonida-roteiro-caps-v1';
  let routeCaps = null;
  try { routeCaps = JSON.parse(localStorage.getItem(ROUTE_KEY) || 'null'); } catch { routeCaps = null; }
  const routeOpenChap = (n) => (routeCaps && n in routeCaps ? routeCaps[n] : n === (ui.chapter || 1));
  const saveRouteCaps = () => { try { localStorage.setItem(ROUTE_KEY, JSON.stringify(routeCaps)); } catch { /* sem armazenamento */ } };
  function routeStepState(st, n) {
    const list = (st.ids || []).map((id) => byId.get(id)).filter((e) => isChapterRouteEntry(e, n));
    return { list, done: list.filter(isDone).length };
  }
  function drawRoute() {
    const route = $('route');
    const cards = DATA.routes.map((r) => {
      const spec = G.ROUTE[r.n] || { intro: '', steps: r.steps.map((t) => ({ t, how: '', ids: [] })) };
      let all = 0, allDone = 0;
      const steps = spec.steps.map((st, i) => {
        const { list, done } = routeStepState(st, r.n);
        all += list.length; allDone += done;
        const key = `${r.n}-${i}`;
        const complete = list.length && done === list.length;
        const rows = list.map((e) => `<div class="v2-rrow${isDone(e) ? ' done' : ''}"><button type="button" class="v2-rtick v2-check ${isDone(e) ? 'on' : ''}" data-route-toggle="${e.id}" aria-pressed="${isDone(e)}" aria-label="${isDone(e) ? 'Desmarcar' : 'Marcar como feito'}: ${esc(e.title)}">${isDone(e) ? '✓' : ''}</button><button type="button" class="v2-row" data-v2-entry="${e.id}"><span class="v2-row-text"><b>${esc(e.title)}</b><small>${esc(e.alert || (e.kind === 'história' ? 'Missão da história' + (e.where ? ' · ' + e.where : '') : e.unlock) || e.where || e.cat)}</small></span>${svg(ICON.chevron)}</button></div>`).join('');
        const cats = (st.cats || []).map((c) => displayCat(c)).filter((c) => catCount.has(c)).map((c) => `<button type="button" class="v2-chip" data-v2-coll="${esc(c)}">Ver todas: ${esc(c)}</button>`).join('');
        return `<details class="v2-rstep ${complete ? 'done' : ''}" data-key="${key}" ${openRouteSteps.has(key) ? 'open' : ''}>
          <summary><span class="v2-rnum">${complete ? '✓' : i + 1}</span><span class="v2-rtext">${esc(st.t)}</span>${list.length ? `<span class="v2-rcount">${done}/${list.length}</span>` : ''}</summary>
          <div class="v2-rbody">${st.how ? `<p>${esc(st.how)}</p>` : ''}${rows ? `<div class="v2-rows">${rows}</div>` : ''}${cats ? `<div class="v2-chips v2-rcats">${cats}</div>` : ''}</div>
        </details>`;
      }).join('');
      const isCur = r.n === ui.chapter;
      const aberto = routeOpenChap(r.n);
      return `<article class="v2-rcard" id="v2route-${r.n}"><details class="v2-rchap-d" data-chap="${r.n}"${aberto ? ' open' : ''}><summary>
        <div class="v2-rhead"><span class="v2-rchap">${allDone && allDone === all ? '✓' : r.n}</span><div><span class="v2-eyebrow">${esc(DATA.chapters[r.n])}</span><h2>${esc(r.title)}</h2><p class="v2-muted">Base: ${esc(r.base)}${isCur ? ' · <b class="v2-curtag">capítulo atual</b>' : ''}</p></div><span class="v2-rchev" aria-hidden="true">▸</span></div>
        <div class="v2-bar"><i style="width:${all ? 100 * allDone / all : 0}%"></i></div>
        <p class="v2-muted v2-rprog">${allDone} de ${all} fichas do roteiro concluídas</p></summary>
        ${spec.intro ? `<p class="v2-rintro">${esc(spec.intro)}</p>` : ''}
        <p class="v2-warn"><b>Não deixe passar:</b> ${esc(r.stop)}</p>
        <div class="v2-rsteps">${steps}</div>
        <div class="v2-btnrow"><button type="button" class="v2-primary" data-browse="${r.n}">Checklist do capítulo</button><button type="button" data-alerts="${r.n}">Itens perdíveis</button></div>
      </details></article>`;
    }).join('');
    route.innerHTML = `<div class="v2-titles v2-pagehead"><h2>Roteiro</h2><p>Missões, tarefas vinculadas a cada capítulo e oportunidades com prazo. Atividades sem prazo ficam na aba Lista.</p></div><div class="v2-rtools"><button type="button" data-route-all="1">⊞ Abrir todos</button><button type="button" data-route-all="0">⊟ Recolher todos</button></div>${cards}
`;
  }
  $('route').addEventListener('click', (ev) => {
    // Caixinha do passo: marca/desmarca ali mesmo, sem abrir a ficha
    const tk = ev.target.closest('[data-route-toggle]');
    if (tk) {
      ev.preventDefault(); ev.stopPropagation();
      const e = byId.get(tk.dataset.routeToggle);
      if (!e) return;
      const y = window.scrollY;
      if (e.target > 0) { state[e.id] = { ...state[e.id], count: isDone(e) ? 0 : e.target }; save(); }
      else setGuideDone(e, !isDone(e));
      drawRoute();
      window.scrollTo(0, y);
      return;
    }
    const b = ev.target.closest('[data-route-all]');
    if (!b) return;
    const abrir = b.dataset.routeAll === '1';
    routeCaps = {};
    for (const r of DATA.routes) routeCaps[r.n] = abrir;
    saveRouteCaps();
    for (const d of $('route').querySelectorAll('.v2-rchap-d')) d.open = abrir;
  });
  $('route').addEventListener('toggle', (ev) => {
    const d = ev.target;
    if (d.matches?.('.v2-rchap-d')) {
      routeCaps = routeCaps || {};
      routeCaps[d.dataset.chap] = d.open;
      saveRouteCaps();
      return;
    }
    if (!d.matches?.('.v2-rstep')) return;
    if (d.open) openRouteSteps.add(d.dataset.key); else openRouteSteps.delete(d.dataset.key);
  }, true);
  renderRoutes = drawRoute;
  drawRoute();
  // Voltar de uma ficha para o Roteiro: redesenha para os ✓ e contagens aparecerem na hora
  new MutationObserver(() => { if (!$('route').hidden) drawRoute(); }).observe($('route'), { attributes: true, attributeFilter: ['hidden'] });


  /* ---------- 8f. Contatos: quem entrega cada missão ---------- */
  const CONTACTS = (window.LEONIDA_CONTATOS || []).map((c) => ({ ...c, sections: c.sections.map((s) => ({ ...s, items: s.items.map((ids) => ids.filter((id) => byId.has(id))).filter((ids) => ids.length) })).filter((s) => s.items.length) })).filter((c) => c.sections.length);
  const contactByKey = new Map(CONTACTS.map((c) => [c.key, c]));
  const contactOfEntry = new Map();
  for (const c of CONTACTS) if (!c.key.startsWith('_')) for (const s of c.sections) for (const ids of s.items) for (const id of ids) if (!contactOfEntry.has(id)) contactOfEntry.set(id, c.key);
  const CGROUPS = [['servicos', 'Pedidos e serviços'], ['estranhos', 'Estranhos e Malucos'], ['historia', 'Contatos da história'], ['outros', 'Outros']];
  const CCOLORS = ['#ff7bb0', '#5fe3d8', '#ffc475', '#bc91fa', '#ffae77', '#7fb8ff', '#9be37a'];
  const contactsView = h('<section id="v2contacts" class="v2-screen" hidden></section>');
  searchView.after(contactsView);
  let contactFilter = '';
  const openAll = new Set();
  const itemDone = (ids) => ids.some((id) => isDone(byId.get(id)));
  const contactProgress = (c) => { let d = 0, t = 0; for (const s of c.sections) for (const ids of s.items) { t++; if (itemDone(ids)) d++; } return [d, t]; };
  const initials = (n) => n.replace(/\(.*?\)/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const avatar = (c, big) => { const i = [...c.key].reduce((a, ch) => a + ch.charCodeAt(0), 0) % CCOLORS.length; return `<span class="v2-cava${big ? ' v2-cava-big' : ''}" style="--c:${CCOLORS[i]}">${c.key.startsWith('_') ? svg(ICON.people) : esc(initials(c.name))}</span>`; };
  const capsText = (caps) => !caps?.length ? '' : caps.length === 1 ? `Cap. ${caps[0]}` : `Cap. ${caps[0]}–${caps[caps.length - 1]}`;
  function openContact(key) { curContact = key || ''; setTab('contacts'); }
  function drawContacts() {
    if (curContact && contactByKey.has(curContact)) return drawContact(contactByKey.get(curContact));
    const q = norm(contactFilter);
    const list = CONTACTS.filter((c) => !q || norm(c.name + ' ' + c.where + ' ' + c.text).includes(q));
    const rowC = (c) => { const [d, t] = contactProgress(c); return `<button type="button" class="v2-row v2-crow" data-v2-contact="${esc(c.key)}">${avatar(c)}<span class="v2-row-text"><b>${esc(c.name)}</b><small>${esc([`${t} ${t === 1 ? 'item' : 'itens'}`, capsText(c.caps), c.who].filter(Boolean).join(' · '))}</small><span class="v2-cbar"><i style="width:${t ? 100 * d / t : 0}%"></i></span></span><span class="v2-ccount${d === t ? ' ok' : ''}">${d}/${t}</span></button>`; };
    contactsView.innerHTML = `<div class="v2-titlebar"><button type="button" class="v2-icon-btn" data-v2-cback aria-label="Voltar">${svg(ICON.back)}</button><div class="v2-titles"><h2>Contatos e missões</h2><p>Quem entrega cada missão e o que cada um pede</p></div></div>
      <label class="v2-qbox v2-cq">${svg(ICON.search)}<input id="v2CQ" type="search" placeholder="Buscar contato (ex.: Moses, Kenton)" value="${esc(contactFilter)}" autocomplete="off"></label>
      ${CGROUPS.map(([g, label]) => { const cs = list.filter((c) => c.group === g); return cs.length ? `<h3 class="v2-section">${label}</h3><div class="v2-rows">${cs.map(rowC).join('')}</div>` : ''; }).join('') || `<p class="v2-empty">Nenhum contato com “${esc(contactFilter)}”.</p>`}`;
    const inp = $('v2CQ');
    inp.addEventListener('input', () => { contactFilter = inp.value; const pos = inp.selectionStart; drawContacts(); const n = $('v2CQ'); n.focus(); n.setSelectionRange(pos, pos); });
  }
  function itemHTML(ids) {
    const e = byId.get(ids[0]);
    const done = itemDone(ids);
    const val = (e.facts?.['Valor indicado'] || '').split(' · ').filter((v) => !/\$\d+\.\d\d$/.test(v)).join(' · ');
    const place = e.cat === 'História' ? '' : (e.where || (e.region !== 'Leonida / várias regiões' ? e.region : '') || '');
    const sub = [e.chapter ? `Cap. ${e.chapter}` : '', e.facts?.Personagem, val, place].filter(Boolean).join(' · ');
    return `<div class="v2-citem${done ? ' done' : ''}"><button type="button" class="v2-ccheck" data-v2-ctoggle="${esc(ids.join(','))}" aria-pressed="${done}" aria-label="${done ? 'Desmarcar' : 'Marcar como feito'}: ${esc(e.title)}">${done ? svg('M5 12.5l4.5 4.5L19 7') : ''}</button>
      <button type="button" class="v2-citext" data-v2-entry="${esc(e.id)}"><b>${esc(e.title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button></div>`;
  }
  function drawContact(c) {
    const [d, t] = contactProgress(c);
    const guides = (c.guides || []).map((id) => byId.get(id)).filter(Boolean);
    contactsView.innerHTML = `<div class="v2-titlebar"><button type="button" class="v2-icon-btn" data-v2-cback aria-label="Voltar">${svg(ICON.back)}</button><div class="v2-titles"><h2>${esc(c.name)}</h2><p>${d} de ${t} concluídos</p></div></div>
      <div class="v2-chead">${avatar(c, true)}<div><div class="v2-cmeta">${c.who ? `<span>Joga com: ${esc(c.who)}</span>` : ''}${c.caps?.length ? `<span>${esc(capsText(c.caps).replace('Cap.', 'Capítulo'))}</span>` : ''}</div>${c.where ? `<p class="v2-cwhere">${esc(c.where)}</p>` : ''}</div></div>
      <div class="v2-bar"><i style="width:${t ? 100 * d / t : 0}%"></i></div>
      <div class="v2-catguide v2-cabout"><strong>Como funciona</strong><p>${esc(c.text)}</p></div>
      ${guides.length ? `<h3 class="v2-section">Passo a passo</h3><div class="v2-rows">${guides.map((e) => `<button type="button" class="v2-row" data-v2-entry="${esc(e.id)}"><span class="v2-row-text"><b>${esc(e.title)}</b><small>${esc(e.cat)}</small></span>${svg(ICON.chevron)}</button>`).join('')}</div>` : ''}
      ${c.sections.map((s, si) => { const sd = s.items.filter(itemDone).length; const k = c.key + ':' + si; const many = s.items.length > 12 && !openAll.has(k); const shown = many ? s.items.slice(0, 10) : s.items;
        return `<div class="v2-block-head v2-csec"><h3>${esc(s.title)}</h3><small>${sd} de ${s.items.length}</small></div>${s.note ? `<p class="v2-muted v2-sectionnote">${esc(s.note)}</p>` : ''}
        <div class="v2-rows v2-citems">${shown.map(itemHTML).join('')}</div>${many ? `<button type="button" class="v2-link" data-v2-call="${esc(k)}">Ver todos os ${s.items.length}</button>` : ''}`; }).join('')}
      <p class="v2-muted v2-cfoot">Marcar aqui marca a mesma ficha no checklist. Toque no nome para ver o passo a passo.</p>`;
  }
  function setItem(ids, val) {
    for (const id of ids) {
      const e = byId.get(id);
      if (!e) continue;
      if (e.target > 0) state[id] = { ...state[id], count: val ? e.target : 0 };
      else state[id] = { ...state[id], done: val, steps: { ...(state[id]?.steps || {}), ...Object.fromEntries((e.steps || []).map((st) => [st.id, val])) } };
    }
    save();
  }
  contactsView.addEventListener('click', (ev) => {
    const tg = ev.target.closest('[data-v2-ctoggle]');
    if (tg) { const ids = tg.dataset.v2Ctoggle.split(','); const y = window.scrollY; setItem(ids, !itemDone(ids)); drawContacts(); window.scrollTo(0, y); return; }
    const more = ev.target.closest('[data-v2-call]');
    if (more) { openAll.add(more.dataset.v2Call); const y = window.scrollY; drawContacts(); window.scrollTo(0, y); return; }
    if (ev.target.closest('[data-v2-cback]')) history.back();
  });
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-v2-contact]');
    if (b && !b.closest('[data-v2-cback]')) { ev.preventDefault(); openContact(b.dataset.v2Contact); }
  });
  const QUICK = ['moses', 'randy', 'kenton', 'bret', 'audacity', 'yasmani', 'wyman', 'tyrone'];
  window.v2QuickContacts = () => `<div class="v2-cquick">${QUICK.map((k) => contactByKey.get(k)).filter(Boolean).map((c) => { const [d, t] = contactProgress(c); return `<button type="button" class="v2-cqbtn" data-v2-contact="${esc(c.key)}">${avatar(c)}<b>${esc(c.name.split(' ')[0])}</b><small>${d}/${t}</small></button>`; }).join('')}</div>`;
  // Na ficha: quem entrega a missão
  {
    const prev = card;
    card = function (e) {
      let html = prev(e);
      const k = contactOfEntry.get(e.id);
      const c = k && contactByKey.get(k);
      if (c) html = html.replace('<div class="tags">', `<button type="button" class="v2-cchip" data-v2-contact="${esc(c.key)}">${svg(ICON.people)}<span>${e.cat === 'História' || /Missões/.test(e.cat) ? 'Entregue por' : 'Pedido de'} <b>${esc(c.name)}</b></span></button><div class="tags">`);
      const pts = (e.relatedPoints || []).map((id) => byId.get(id)).filter(Boolean);
      if (pts.length) html = html.replace('<label class="label" for="note-', `<details class="v2-howto"${e.relatedOpen ? ' open' : ''}><summary><strong>${esc(e.relatedTitle || 'Onde achar no mapa')} (${pts.length})</strong></summary><p>${esc(e.relatedNote || 'Pontos onde o animal já foi visto. Toque para abrir a ficha e o mapa.')}</p><div class="v2-chipgrid">${pts.map((x) => `<button type="button" class="v2-chip" data-v2-entry="${esc(x.id)}">${esc(x.title)}</button>`).join('')}</div></details><label class="label" for="note-`);
      return html;
    };
  }

  /* ---------- 9. Começar ---------- */
  document.body.classList.add('v2');
  refreshHeader();
  refreshChips();
  history.replaceState({ v: 'map', coll: null }, '');
  cur = { v: 'home', coll: null };
  fromPop = true;
  try { setTab('map'); } finally { fromPop = false; }
  cur = { v: 'map', coll: null, target: '' };
})();
