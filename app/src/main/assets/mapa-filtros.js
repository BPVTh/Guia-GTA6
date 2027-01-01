/* Guia de Leonida — mapa: categorias com caixa de marcar e botão de mostrar/esconder concluídos. */
(function () {
  if (typeof pins === 'undefined' || !document.getElementById('mapFilters')) return;
  const UI_KEY = 'leonida-map-ui-v1';
  let ui = {};
  try { ui = JSON.parse(localStorage.getItem(UI_KEY) || '{}') || {}; } catch { ui = {}; }
  const saveUI = () => { try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch { /* sem armazenamento */ } };
  // Seções como no mapa do Jean Ropke: grandes grupos, cada tipo com subtipos, contagem de concluídos e “só este”
  const SECOES = [
    ['col', 'Colecionáveis', ['card', 'flamingo', 'streetart', 'mural', 'waink', 'magazine', 'bookswap', 'playlist', 'meteorite', 'doubloon', 'watch', 'bottle', 'package', 'treasure', 'kenton', 'underwater', 'weapon']],
    ['exp', 'Exploração e saque', ['loot', 'mailbox', 'scoop', 'safe', 'clothing', 'equipment']],
    ['crime', 'Crime e dinheiro', ['gang', 'bank', 'store', 'smash', 'fence', 'payday', 'towatm', 'kittylab']],
    ['corr', 'Corridas e acrobacias', ['race', 'drone', 'stunt', 'basejump', 'bridge', 'knife', 'hoop']],
    ['ativ', 'Atividades e esportes', ['arcade', 'pool', 'range', 'meditation', 'leisure']],
    ['fauna', 'Animais e pesca', ['hunting', 'bret', 'fishing']],
    ['enc', 'Encontros aleatórios', ['event']],
    ['seg', 'Segredos e mistérios', ['easteregg', 'other']],
    ['veic', 'Veículos', ['vehicle']],
    ['lug', 'Lugares e serviços', ['shop', 'food', 'transport', 'civic', 'building', 'hotel', 'safehouse', 'nature']],
  ];
  const TIPO_PT = {
    'ATM': 'Caixas eletrônicos', 'EV charger': 'Carregadores elétricos', 'Clothes shop': 'Lojas de roupas', 'Gas station': 'Postos de combustível',
    'Ammu-Nation': 'Lojas de armas', 'Hair salon': 'Salões e barbearias', 'Electronics': 'Eletrônicos', 'Shoe shop': 'Calçados', 'Mod shop': 'Oficinas de tuning',
    'Tattoo parlour': 'Estúdios de tatuagem', 'Vehicle rental': 'Aluguel de veículos', 'Car wash': 'Lava-rápidos',
    'Street food': 'Comida de rua', 'Bar': 'Bares', 'Café and takeout': 'Cafés e comida para viagem', 'Food and drink': 'Restaurantes', 'Nightclub': 'Boates',
    'Bus stop': 'Pontos de ônibus', 'Helipad': 'Helipontos', 'Parking Garage': 'Estacionamentos', 'Station': 'Estações de trem', 'Marina': 'Marinas', 'Airport': 'Aeroportos', 'Ferry': 'Balsas',
    'Police station': 'Delegacias', 'Fire station': 'Bombeiros', 'Hospital': 'Hospitais', 'Gym': 'Academias', 'Golf': 'Golfe', 'Cinema': 'Cinemas',
    'Landmark': 'Pontos turísticos', 'City / Town': 'Cidades e vilas', 'Weapon pickup': 'Armas pelo mapa', 'Unique Weapon': 'Armas únicas',
    "Pay 'n' Spray": "Pay 'n' Spray", 'Fence': 'Receptadores', 'Wyman Car': 'Carros do Wyman', 'Vice City Portal': 'Portal de Vice City', 'Shipwreck': 'Naufrágios',
    'Car Meet': 'Encontros de carros', 'Side Mission': 'Missões secundárias', 'Car Dealership': 'Concessionárias', 'Waink Noflusher': 'Marcas Sem Descarga',
    'Armor Spawn': 'Coletes', 'Clothing Souvenir': 'Roupas: souvenires', 'Clothing Sportswear': 'Roupas esportivas', 'Phone Store': 'Lojas de celular', 'Gang operation': 'Operações de gangue', 'Gang compound': 'Complexos de gangue', 'Convenience store': 'Lojas de conveniência', 'Liquor store': 'Lojas de bebidas',
  };
  const COLECAO = { 'legends of ratface': 'Lendas do Ratface', 'right wing': 'DireitAsa: Herói Americano', 'nine1nine': 'Dançarinas da NINE1NINE', 'jack of hearts': 'Dançarinas do Jack of Hearts',
    'ed comics': 'Universo da ED Comics', 'club de futbol': 'Vice City Club de Fútbol', 'narcos': 'Vice City Narcos', 'swingers': 'Liberty City Swingers', 'corkers': 'Los Santos Corkers',
    'penetrators': 'Liberty City Penetrators', 'wrath': 'Liberty City Wrath', 'top hooker': "America's Next Top Hooker", 'manatees': 'Vice City Manatees', 'panic': 'Los Santos Panic',
    'pounders': 'Los Santos Pounders', 'flamingos': 'Vice City Flamingos', 'delights': 'Artistas do Delights', 'wrestling': 'Luta de quintal', 'dunks': 'Dunks Exclusive' };
  const n_ = (s) => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const subLabel = new Map();
  const nomeEvento = new Map();
  const chaveEv = (nm) => n_(nm).replace(/[^a-z0-9]+/g, '');
  const EV_PT = { bearattack: 'Ataque de urso', brokendowncar: 'Carro quebrado', calebthedrunktractordriver: 'Caleb, o tratorista bêbado', carjackingatgunpoint: 'Roubo de carro com arma',
    cigarettetipoff: 'Dica em troca de cigarro', gasolinebath: 'Banho de gasolina', helpthesaharadeliverydriver: 'Ajude a entregadora da Sahara', helpinghunters: 'Ajudando caçadores',
    kittyclaps: 'Kitty Claps', skunkapeeffigy: 'Efígie do Skunk Ape', zekepimpletargetpractice: 'Tiro ao alvo de Zeke e Pimple' };
  const EV_JUNTA = { 'Teste de sobriedade na rua': 'Teste de sobriedade', 'Carro quebrado': 'Carro enguiçado', 'Ataque de urso': 'Encontro com urso', 'Roubo de carro com arma': 'Tentativa de roubo de carro' };
  for (const p of pins) if (p.kind === 'event') nomeEvento.set(chaveEv(p.name), (nomeEvento.get(chaveEv(p.name)) || 0) + 1);
  function subDe(p) {
    let s = '', rot = '';
    { const ex = typeof guideByPin !== 'undefined' && guideByPin.get(p.id);
      if (ex && ex.cat === 'Extras do mapa') return (subLabel.has(`${p.kind}|extras`) || subLabel.set(`${p.kind}|extras`, 'Extras do mapa'), `${p.kind}|extras`); }
    if (p.kind === 'card') {
      if (p.altSpot) { s = 'alt'; rot = 'Segundo local da carta'; }
      else { const t = n_(p.type + ' ' + p.name); const k = Object.keys(COLECAO).find((c) => t.includes(c)); s = k || 'outras'; rot = k ? COLECAO[k] : 'Outras coleções'; }
    } else if (['vehicle', 'weapon', 'waink'].includes(p.kind) || (p.kind === 'easteregg' && !p.grupoJean)) {
      // Mesma divisão da Lista: a classe/tipo da ficha ligada ao ponto (Cupê, Distintos, Armas únicas, Curiosidades…)
      const e = typeof guideByPin !== 'undefined' && guideByPin.get(p.id);
      const DO_KIND = { vehicle: 'Veículos', weapon: 'Armas', waink: 'WAiNK', easteregg: 'Segredos' };
      const daLista = e && (p.kind === 'weapon' ? String(e.cat || '').replace(/^Armas comuns$/, 'Armas comuns').replace(/^Armas únicas$/, 'Armas únicas')
        : p.kind === 'easteregg' ? (e.grupoSeg || e.wreck) : p.kind === 'waink' ? e.wreck : (e.listaTipo || (e.cat === 'Veículos de destaque' ? 'Distintos' : '')));
      rot = daLista && !/^(Missões|Animais|Eventos|Segredos e easter|Revistas|WAiNK$|Locais de WAiNK$)/.test(daLista) ? daLista
        : e ? (e.cat === 'Veículos de destaque' ? 'Distintos' : e.cat) : (p.kind === 'easteregg' ? 'Outros segredos' : `${DO_KIND[p.kind]} sem ficha`);
      s = n_(rot);
    } else if (p.kind === 'event') {
      const ce = chaveEv(p.name);
      if ((nomeEvento.get(ce) || 0) >= 3) {
        const e = typeof guideByPin !== 'undefined' && guideByPin.get(p.id);
        rot = EV_PT[ce] || (e ? String(e.title).replace(/\s*[—·(].*$/, '').replace(/\s+\d+$/, '') : p.name);
        rot = EV_JUNTA[rot] || rot; s = chaveEv(rot);
      } else { s = 'outros'; rot = 'Outros encontros'; }
    } else if (p.kind === 'hunting') {
      const t = n_(p.name);
      [s, rot] = /hunting spot/.test(t) ? ['locais', 'Locais de caça']
        : /\b(cat|dog|gomez)\b/.test(t) ? ['pets', 'Gatos e cães']
        : /whale|crab|karkinos|shark|dolphin|manatee/.test(t) ? ['agua', 'Aquáticos']
        : /gator|alligator|crocodile|python|iguana|turtle|snake/.test(t) ? ['repteis', 'Répteis']
        : /gull|pelican|peacock|duck|owl|eagle|heron|bird/.test(t) ? ['aves', 'Aves']
        : ['mamiferos', 'Mamíferos'];
    } else if (p.kind === 'equipment') {
      [s, rot] = [n_(p.equip || 'outros'), p.equip || 'Outros equipamentos'];
    } else if (p.kind === 'easteregg' && p.grupoJean) {
      // Como no mapa do Jean Ropke: os grupos de easter eggs (Portal de Vice City, Os Quatro Cavaleiros…)
      [s, rot] = p.grupoJean ? [n_(p.grupoJean), p.grupoJean] : ['zz-outros', 'Outros segredos'];
    } else if (p.kind === 'loot') {
      // Como no mapa do Jean: caixa amarela e telefone público amarelo são coisas diferentes
      [s, rot] = p.lootTipo === 'telefone' ? ['telefone', 'Telefones públicos amarelos']
        : p.cardReport ? ['carta', 'Caixas que já deram carta (sorteio)'] : ['caixa', 'Caixas amarelas']; }
    else if (['shop', 'food', 'transport', 'civic', 'building', 'leisure', 'other', 'fence', 'gang', 'store'].includes(p.kind)) { s = n_(p.type || 'outros'); rot = TIPO_PT[p.type] || p.type || 'Outros'; }
    if (!s) return '';
    const key = `${p.kind}|${s}`;
    if (!subLabel.has(key)) subLabel.set(key, rot);
    return key;
  }
  for (const p of pins) p.subKey = subDe(p);
  const label = (k) => mapLabels[k] || pins.find((p) => p.kind === k)?.type || k;
  const porKind = new Map();
  for (const p of pins) { if (!porKind.has(p.kind)) porKind.set(p.kind, []); porKind.get(p.kind).push(p); }
  const subsDe = new Map();
  for (const [k, ps] of porKind) {
    const m = new Map();
    for (const p of ps) if (p.subKey) m.set(p.subKey, (m.get(p.subKey) || 0) + 1);
    if (m.size > 1) subsDe.set(k, [...m.keys()].sort((a, b) => subLabel.get(a).localeCompare(subLabel.get(b), 'pt-BR')));
  }
  const usados = new Set(SECOES.flatMap((s) => s[2]));
  const resto = [...porKind.keys()].filter((k) => !usados.has(k));
  if (resto.length) SECOES.push(['outros', 'Outros', resto]);
  for (const s of SECOES) s[2] = s[2].filter((k) => porKind.has(k));
  const count = new Map([...porKind].map(([k, ps]) => [k, ps.length]));
  const todasChaves = () => [...porKind.keys()];
  const icone = (k) => mapIconMarkup(mapIconByKind?.[k] || 'pin');
  // Ícone da rota (o mesmo do botão Rota do mapa): cinza = fora da rota; rosa com ✓ = na rota
  const ROTA_MINI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 15V9a4 4 0 0 1 4-4h2M18 9v6a4 4 0 0 1-4 4h-2"/></svg>';
  // Bloco de um tipo (como no mapa do Jean): ícone, nome e contagem. Tocar mostra/oculta (oculto fica riscado);
  // segurar (ou botão direito) abre "Só este" e "Rota".
  const bloco = (k, sub) => `<label class="mk-tile" data-tile="${esc(sub || k)}"><input type="checkbox" ${sub ? `data-mk-sub="${esc(sub)}"` : `data-mk-kind="${esc(k)}"`}><span class="mk-ico">${icone(k)}</span><b>${esc(sub ? subLabel.get(sub) : label(k))}</b><small class="mk-n" data-n="${esc(sub || k)}"></small><i class="mk-rota-tag" data-rota-tag="${esc(sub || k)}" aria-hidden="true">${ROTA_MINI}</i></label>`;
  const OLHO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const grupo = (k) => `<details class="mk-grupo" data-tile="${esc(k)}"><summary><input type="checkbox" data-mk-kind="${esc(k)}" hidden><span class="mk-ico">${icone(k)}</span><b class="mk-gtit">${esc(label(k))}</b><small class="mk-n" data-n="${esc(k)}"></small><button type="button" class="mk-olho" data-olho="${esc(k)}" aria-label="Mostrar ou ocultar ${esc(label(k))}">${OLHO}</button><i class="mk-seta" aria-hidden="true"></i></summary>
      <div class="mk-grade">${subsDe.get(k).map((sk) => bloco(k, sk)).join('')}</div></details>`;
  const conteudoSecao = (ks) => {
    let html = '', soltos = [];
    const fecha = () => { if (soltos.length) { html += `<div class="mk-grade">${soltos.map((k) => bloco(k)).join('')}</div>`; soltos = []; } };
    for (const k of ks) { if (subsDe.get(k)) { fecha(); html += grupo(k); } else soltos.push(k); }
    fecha();
    return html;
  };
  const box = document.createElement('div');
  box.className = 'map-kinds mk-jean mk-v4';
  box.innerHTML = `<div class="mk-topo"><button type="button" data-mk="all">Mostrar todos</button><button type="button" data-mk="none">Ocultar todos</button></div>
    <input type="search" class="mk-busca" placeholder="Pesquisar marcadores" aria-label="Pesquisar marcadores">
    <div class="mk-extras">
      <label class="mk-chip"><input type="checkbox" data-rapido-done> Esconder concluídos</label>
      <label class="mk-chip mk-sofav"><input type="checkbox" data-mk-sofav> ★ Só favoritos <small data-n-fav></small></label>
      <details class="mk-presets"><summary>Meus filtros</summary><span data-presets></span><button type="button" data-preset-salvar>+ Salvar o filtro atual</button></details>
    </div>
    <p class="map-kinds-note">Toque para mostrar ou ocultar. <b>Segure</b> um tipo para “Só este” e “Rota”.</p>` +
    SECOES.filter((s) => s[2].length).map(([id, nome, ks], i) => `<details class="mk-sec" data-sec="${id}"${i === 0 ? ' open' : ''}><summary><input type="checkbox" data-mk-group="${id}" hidden><span class="mk-stit">${esc(nome)}</span><small class="mk-n" data-n="sec:${id}"></small><i class="mk-seta" aria-hidden="true"></i></summary>
      <div class="mk-corpo">${conteudoSecao(ks)}</div></details>`).join('') +
    `<div class="mk-menu" hidden role="menu"><b class="mk-menu-tit"></b><button type="button" class="mk-menu-solo" role="menuitem">Só este no mapa</button><button type="button" class="mk-menu-rota" role="menuitem"></button><button type="button" class="mk-menu-x" role="menuitem">Fechar</button></div>`;
  document.getElementById('mapFilters').append(box);
  const secKinds = new Map(SECOES.map(([id, , ks]) => [id, ks]));
  const chavesDo = (k) => [k, ...(subsDe.get(k) || [])];

  function visivel(p, hidden) { return !hidden.has(p.kind) && !(p.subKey && hidden.has(p.subKey)); }
  let sync = function () {
    const hidden = mapHiddenKinds();
    const found = new Set(mapProgress.found);
    const nums = new Map();
    // [feitos, total, lugares fixos]: lugar fixo (loja, serviço…) não tem o que concluir, então não entra na conta
    // Conta ITENS, como a Lista: um carro com dez pontos no mapa é um carro só (a ficha conta uma vez)
    const vistos = new Map();
    const add = (k, p, loc, item) => {
      let s = vistos.get(k); if (!s) vistos.set(k, s = new Set());
      if (s.has(item)) return; s.add(item);
      const v = nums.get(k) || [0, 0, 0]; v[1]++; if (loc) v[2]++; else if (pointDone(p, found)) v[0]++; nums.set(k, v);
    };
    for (const p of pins) {
      const loc = typeof pointMark === 'function' && pointMark(p) === 'local';
      const e = typeof guideByPin !== 'undefined' && guideByPin.get(p.id);
      const item = e ? 'f:' + e.id : 'p:' + p.id;
      add(p.kind, p, loc, item); if (p.subKey) add(p.subKey, p, loc, item);
    }
    for (const [id, ks] of secKinds) {
      // a seção também conta cada item uma vez (a mesma ficha pode ter pontos de dois tipos)
      const v = [0, 0, 0], ja = new Set();
      for (const p of pins) {
        if (!ks.includes(p.kind)) continue;
        const e = typeof guideByPin !== 'undefined' && guideByPin.get(p.id), item = e ? 'f:' + e.id : 'p:' + p.id;
        if (ja.has(item)) continue; ja.add(item);
        const loc = typeof pointMark === 'function' && pointMark(p) === 'local';
        v[1]++; if (loc) v[2]++; else if (pointDone(p, found)) v[0]++;
      }
      nums.set('sec:' + id, v);
    }
    box.querySelectorAll('[data-n]').forEach((el) => {
      const v = nums.get(el.dataset.n) || [0, 0, 0], marc = v[1] - v[2];
      // Só lugares fixos: mostra quantos existem. Com coisas a concluir: feitos/total dessas.
      el.textContent = marc > 0 ? `${v[0].toLocaleString('pt-BR')}/${marc.toLocaleString('pt-BR')}` : v[1].toLocaleString('pt-BR');
      el.title = marc > 0 ? (v[2] ? `${v[2].toLocaleString('pt-BR')} lugares fixos (lojas e serviços) não entram na conta` : '') : 'Lugares fixos: nada a concluir';
      el.classList.toggle('mk-cheio', marc > 0 && v[0] === marc);
    });
    box.querySelectorAll('[data-mk-sub]').forEach((c) => { c.checked = !hidden.has(c.dataset.mkSub) && !hidden.has(c.dataset.mkSub.split('|')[0]); });
    box.querySelectorAll('[data-mk-kind]').forEach((c) => {
      const k = c.dataset.mkKind, subs = subsDe.get(k);
      if (hidden.has(k)) { c.checked = false; c.indeterminate = false; return; }
      const off = subs ? subs.filter((s) => hidden.has(s)).length : 0;
      c.checked = off === 0; c.indeterminate = off > 0 && off < subs.length;
      if (subs && off === subs.length) { c.checked = false; c.indeterminate = false; }
    });
    box.querySelectorAll('[data-mk-group]').forEach((c) => {
      const ks = secKinds.get(c.dataset.mkGroup);
      const vis = ks.filter((k) => porKind.get(k).some((p) => visivel(p, hidden))).length;
      const cheio = ks.filter((k) => porKind.get(k).every((p) => visivel(p, hidden))).length;
      c.checked = cheio === ks.length; c.indeterminate = vis > 0 && cheio < ks.length;
    });
    const badge = document.getElementById('v2MapFilterCount');
    if (badge) {
      const n = ['mapCategory', 'mapRegion'].filter((id) => document.getElementById(id).value).length + (hidden.size ? 1 : 0);
      badge.textContent = n; badge.hidden = !n;
    }
  }
  // “Ver no mapa” da Lista: mostra só os pontos de um grupo de fichas, até o jogador limpar
  let soIds = null;
  window.leonidaSoIds = () => soIds;
  const chip = document.createElement('div');
  chip.className = 'v3-so-chip';
  chip.hidden = true;
  chip.innerHTML = '<span></span><button type="button" aria-label="Mostrar tudo de novo">✕</button>';
  document.getElementById('mapCanvas').parentElement.append(chip);
  const limparSo = () => { if (!soIds) return; soIds = null; chip.hidden = true; };
  chip.querySelector('button').addEventListener('click', () => { limparSo(); refreshMapResults(); });
  window.leonidaMapaSoIds = (ids, nome) => {
    soIds = new Set(ids);
    chip.querySelector('span').textContent = `Só: ${nome} (${ids.length})`;
    chip.hidden = false;
    const q = document.getElementById('mapQuery'); if (q.value) { q.value = ''; }
    document.getElementById('mapCategory').value = '';
    document.getElementById('mapRegion').value = '';
    refreshMapResults();
    try {
      const ps = pins.filter((p) => soIds.has(p.id));
      if (ps.length && typeof mapView !== 'undefined' && mapView) {
        const b = L.latLngBounds(ps.map((p) => [-p.y, p.x]));
        mapView.fitBounds(b.pad(0.15), { maxZoom: 4, paddingTopLeft: [8, 80], paddingBottomRight: [8, 90] });
      }
    } catch (_) { /* segue */ }
  };
  function aplicar(hidden) { limparSo(); setMapHiddenKinds(hidden); sync(); refreshMapResults(); }
  box.addEventListener('change', (ev) => {
    const hidden = new Set(mapHiddenKinds());
    const k = ev.target.dataset.mkKind, g = ev.target.dataset.mkGroup, sk = ev.target.dataset.mkSub;
    const liga = (keys, on) => { for (const x of keys) { if (on) hidden.delete(x); else hidden.add(x); } };
    if (k) { liga(chavesDo(k), true); if (!ev.target.checked) hidden.add(k); }
    if (sk) { const kk = sk.split('|')[0]; if (hidden.has(kk)) { hidden.delete(kk); liga(subsDe.get(kk) || [], false); } liga([sk], ev.target.checked); }
    if (g) for (const x of secKinds.get(g)) { liga(chavesDo(x), true); if (!ev.target.checked) hidden.add(x); }
    if (k || g || sk) aplicar(hidden);
  });
  // Rota: rótulo de cada categoria dos filtros (para o painel da rota) e o botão "＋rota" de cada linha
  window.leonidaRotuloFiltro = (k) => subLabel.get(k) || label(String(k).split('|')[0]);
  window.leonidaMarcarBotoesRota = () => {
    const cats = (window.leonidaRota && window.leonidaRota.categorias()) || [];
    box.querySelectorAll('[data-rota-tag]').forEach((t) => t.classList.toggle('on', cats.includes(t.dataset.rotaTag)));
    const mr = box.querySelector('.mk-menu .mk-menu-rota');
    if (mr && mr.dataset.rota) mr.textContent = cats.includes(mr.dataset.rota) ? 'Tirar da rota' : '＋ Adicionar à rota';
  };
  // Segurar um bloco (ou botão direito): menu com "Só este" e "Rota"
  const menu = box.querySelector('.mk-menu');
  let segurou = false, timer = 0, x0 = 0, y0 = 0;
  function abrirMenu(el) {
    const k = el.dataset.tile;
    const nome = el.querySelector('b') ? el.querySelector('b').textContent : k;
    menu.querySelector('.mk-menu-tit').textContent = nome;
    menu.querySelector('.mk-menu-solo').dataset.solo = k;
    menu.querySelector('.mk-menu-rota').dataset.rota = k;
    menu.hidden = false;
    const r = el.getBoundingClientRect(), b = box.getBoundingClientRect();
    menu.style.top = `${Math.round(r.bottom - b.top + box.scrollTop + 4)}px`;
    window.leonidaMarcarBotoesRota();
    if (navigator.vibrate) try { navigator.vibrate(15); } catch (_) { /* sem vibração */ }
  }
  const fecharMenu = () => { menu.hidden = true; };
  const alvoSegurar = (t) => t.closest('.mk-tile, .mk-grupo > summary');
  box.addEventListener('pointerdown', (ev) => {
    const el = alvoSegurar(ev.target); if (!el || ev.target.closest('.mk-olho')) return;
    segurou = false; x0 = ev.clientX; y0 = ev.clientY;
    clearTimeout(timer);
    timer = setTimeout(() => { segurou = true; abrirMenu(el.closest('[data-tile]')); }, 480);
  });
  box.addEventListener('pointermove', (ev) => { if (timer && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) { clearTimeout(timer); timer = 0; } });
  for (const t of ['pointerup', 'pointercancel']) box.addEventListener(t, () => { clearTimeout(timer); timer = 0; });
  box.addEventListener('contextmenu', (ev) => { const el = alvoSegurar(ev.target); if (!el) return; ev.preventDefault(); segurou = true; abrirMenu(el.closest('[data-tile]')); });
  box.addEventListener('click', (ev) => {
    // Depois de segurar, o toque não liga/desliga o bloco
    if (segurou && alvoSegurar(ev.target)) { ev.preventDefault(); ev.stopPropagation(); segurou = false; return; }
    if (ev.target.closest('.mk-menu-x')) { fecharMenu(); return; }
    const olho = ev.target.closest('[data-olho]');
    if (olho) {
      ev.preventDefault(); ev.stopPropagation();
      const c = box.querySelector(`input[data-mk-kind="${CSS.escape(olho.dataset.olho)}"]`);
      if (c) { c.checked = !(c.checked && !c.indeterminate); c.indeterminate = false; c.dispatchEvent(new Event('change', { bubbles: true })); }
    }
  }, true);

  box.addEventListener('click', (ev) => {
    const rb = ev.target.closest('[data-rota]');
    if (rb) {
      ev.preventDefault(); ev.stopPropagation();
      if (window.leonidaRota) window.leonidaRota.alternar(rb.dataset.rota);
      window.leonidaMarcarBotoesRota();
      fecharMenu();
      return;
    }
    const solo = ev.target.closest('[data-solo]');
    if (solo) {
      ev.preventDefault(); ev.stopPropagation();
      const alvo = solo.dataset.solo;
      const hidden = new Set(todasChaves());
      const kk = alvo.split('|')[0];
      hidden.delete(kk);
      if (alvo.includes('|')) for (const s of subsDe.get(kk) || []) if (s !== alvo) hidden.add(s);
      aplicar(hidden);
      fecharMenu();
      return;
    }
    const b = ev.target.closest('[data-mk]');
    if (!b) return;
    aplicar(b.dataset.mk === 'all' ? new Set() : new Set(todasChaves()));
  });
  // Pesquisar marcadores: abre as seções e grupos que batem e esconde os blocos que não batem
  const busca = box.querySelector('.mk-busca');
  busca.addEventListener('input', () => {
    const q = n_(busca.value.trim());
    box.querySelectorAll('.mk-sec').forEach((sec) => {
      let algumSec = false;
      const secOk = q && n_(sec.querySelector('.mk-stit').textContent).includes(q);
      sec.querySelectorAll('.mk-grupo').forEach((g) => {
        const gOk = !q || secOk || n_(g.querySelector('.mk-gtit').textContent).includes(q);
        let algum = false;
        g.querySelectorAll('.mk-tile').forEach((t) => { const m = !q || gOk || n_(t.textContent).includes(q); t.hidden = !m; algum = algum || m; });
        g.hidden = !algum; if (q && algum && !gOk) g.open = true;
        algumSec = algumSec || algum;
      });
      sec.querySelectorAll('.mk-corpo > .mk-grade > .mk-tile').forEach((t) => { const m = !q || secOk || n_(t.textContent).includes(q); t.hidden = !m; algumSec = algumSec || m; });
      sec.hidden = Boolean(q) && !algumSec;
      if (q && algumSec) sec.open = true;
    });
  });
  for (const id of ['mapCategory', 'mapRegion']) document.getElementById(id).addEventListener('change', () => setTimeout(sync));
  // Categoria ou região escolhida (ex.: “Meus pontos”): aviso no mapa com ✕ para voltar a mostrar tudo
  const chipCat = document.createElement('div');
  chipCat.className = 'v3-so-chip v3-cat-chip';
  chipCat.hidden = true;
  chipCat.innerHTML = '<span></span><button type="button" aria-label="Mostrar tudo de novo">✕</button>';
  document.getElementById('mapCanvas').parentElement.append(chipCat);
  const avisoCat = () => {
    const c = document.getElementById('mapCategory'), r = document.getElementById('mapRegion');
    const partes = [];
    if (c.value) partes.push((c.options[c.selectedIndex] || {}).text || c.value);
    if (r.value) partes.push(r.value);
    chipCat.hidden = !partes.length || !chip.hidden;
    chipCat.querySelector('span').textContent = 'Só: ' + partes.join(' · ');
  };
  chipCat.querySelector('button').addEventListener('click', () => {
    document.getElementById('mapCategory').value = ''; document.getElementById('mapRegion').value = '';
    chipCat.hidden = true; sync(); refreshMapResults();
  });
  for (const id of ['mapCategory', 'mapRegion']) document.getElementById(id).addEventListener('change', avisoCat);
  { const antes = window.refreshMapResults; if (typeof antes === 'function') { window.refreshMapResults = refreshMapResults = function () { const r = antes.apply(this, arguments); try { avisoCat(); } catch (_) { /* segue */ } return r; }; } }
  // ★ Só favoritos
  let soFav = Boolean(ui.soFav);
  window.leonidaSoFavoritos = () => soFav;
  const cbFav = box.querySelector('[data-mk-sofav]');
  cbFav.checked = soFav;
  cbFav.addEventListener('change', () => { limparSo(); soFav = cbFav.checked; ui.soFav = soFav; saveUI(); sync(); refreshMapResults(); });
  window.leonidaRedefinirFiltros = () => { soFav = false; cbFav.checked = false; ui.soFav = false; saveUI(); busca.value = ''; busca.dispatchEvent(new Event('input')); aplicar(new Set()); };
  // Meus filtros: guarda a combinação atual (tipos visíveis, categoria, região e “só favoritos”) com um nome
  const PKEY = 'leonida-meus-filtros-v1';
  const lerP = () => { try { const v = JSON.parse(localStorage.getItem(PKEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
  const gravarP = (v) => { try { localStorage.setItem(PKEY, JSON.stringify(v.slice(0, 30))); } catch { /* sem armazenamento */ } };
  const pintarP = () => {
    const ps = lerP();
    box.querySelector('[data-presets]').innerHTML = ps.length ? ps.map((p, i) => `<span class="mk-chip"><button type="button" data-preset="${i}">${esc(p.nome)}</button><button type="button" class="mk-chip-x" data-preset-del="${i}" aria-label="Apagar ${esc(p.nome)}">✕</button></span>`).join('')
      : '<small class="mk-vazio">Nenhum salvo ainda. Monte o filtro e toque em “Salvar”.</small>';
  };
  box.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-preset-salvar]')) {
      const nome = (prompt('Nome deste filtro (ex.: Cartas e flamingos):') || '').trim().slice(0, 40);
      if (!nome) return;
      const ps = lerP().filter((p) => p.nome !== nome);
      ps.push({ nome, hidden: [...mapHiddenKinds()], cat: document.getElementById('mapCategory').value, reg: document.getElementById('mapRegion').value, soFav });
      gravarP(ps); pintarP(); return;
    }
    const d = ev.target.closest('[data-preset-del]');
    if (d) { const ps = lerP(); ps.splice(Number(d.dataset.presetDel), 1); gravarP(ps); pintarP(); return; }
    const b = ev.target.closest('[data-preset]');
    if (b) {
      const p = lerP()[Number(b.dataset.preset)]; if (!p) return;
      const c = document.getElementById('mapCategory'), r = document.getElementById('mapRegion');
      if ([...c.options].some((o) => o.value === p.cat)) c.value = p.cat || '';
      if ([...r.options].some((o) => o.value === p.reg)) r.value = p.reg || '';
      soFav = Boolean(p.soFav); cbFav.checked = soFav; ui.soFav = soFav; saveUI();
      aplicar(new Set(p.hidden || []));
    }
  });
  pintarP();
  const syncBase = sync;
  sync = function () {
    syncBase();
    const nf = (mapProgress.fav || []).length;
    box.querySelector('[data-n-fav]').textContent = nf ? `(${nf})` : '';
    const badge = document.getElementById('v2MapFilterCount');
    if (badge && soFav) { const n = Number(badge.textContent || 0) + 1; badge.textContent = n; badge.hidden = false; }
  };
  window.leonidaMapFiltrosSync = sync;
  document.addEventListener('click', (ev) => { if (ev.target.closest('#pointTick, #pointFound, .v2-check, [data-route-toggle]')) setTimeout(sync, 50); }, true);

  // Concluídos: botão no mapa (apagados quando aparecem)
  const pending = document.getElementById('mapPending');
  const pendLabel = pending.closest('label');
  if (pendLabel) pendLabel.lastChild.textContent = 'Esconder concluídos';
  if (typeof ui.hideDone === 'boolean') pending.checked = ui.hideDone;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'mapDoneToggle';
  const pintar = () => {
    btn.textContent = pending.checked ? '✓ Mostrar concluídos' : '✓ Esconder concluídos';
    btn.setAttribute('aria-pressed', String(pending.checked));
  };
  btn.addEventListener('click', () => {
    pending.checked = !pending.checked;
    pending.dispatchEvent(new Event('change', { bubbles: true }));
  });
  pending.addEventListener('change', () => { ui.hideDone = pending.checked; saveUI(); pintar(); });
  const actions = document.querySelector('#mapSection .map-actions');
  pintar();
  // Filtros num painel flutuante à esquerda (como o menu do mapa do Jean): aparece e some
  const cbDone = box.querySelector('[data-rapido-done]');
  cbDone.checked = pending.checked;
  cbDone.addEventListener('change', () => { pending.checked = cbDone.checked; pending.dispatchEvent(new Event('change', { bubbles: true })); });
  pending.addEventListener('change', () => { cbDone.checked = pending.checked; });
  const lateral = document.createElement('aside');
  lateral.className = 'v3-lateral';
  lateral.id = 'v3Lateral';
  lateral.setAttribute('aria-label', 'Filtros do mapa');
  lateral.innerHTML = '<div class="v3-lateral-cab"><b>Filtros do mapa</b><small class="v3-lateral-st"></small><button type="button" class="v3-lateral-x" aria-label="Fechar os filtros">✕</button></div><div class="v3-lateral-corpo"></div>';
  const veu = document.createElement('div');
  veu.className = 'v3-lateral-veu';
  const mf = document.getElementById('mapFilters');
  lateral.querySelector('.v3-lateral-corpo').append(mf);
  mf.hidden = false; mf.v2home = lateral.querySelector('.v3-lateral-corpo'); mf.classList.add('v3-filtros-lateral');
  const secMapa = document.getElementById('mapSection') || document.body;
  secMapa.append(veu, lateral);
  const st = lateral.querySelector('.v3-lateral-st');
  function abrirLateral() {
    st.textContent = document.getElementById('mapStatus')?.textContent || '';
    lateral.classList.add('aberto'); veu.classList.add('aberto');
    document.body.classList.add('v3-lateral-on');
  }
  function fecharLateral() { lateral.classList.remove('aberto'); veu.classList.remove('aberto'); document.body.classList.remove('v3-lateral-on'); fecharMenu(); }
  window.leonidaAbrirFiltrosMapa = () => { if (lateral.classList.contains('aberto')) fecharLateral(); else abrirLateral(); return true; };
  window.leonidaFecharFiltrosMapa = fecharLateral;
  lateral.querySelector('.v3-lateral-x').addEventListener('click', fecharLateral);
  veu.addEventListener('click', fecharLateral);
  new MutationObserver(() => { if (lateral.classList.contains('aberto')) st.textContent = document.getElementById('mapStatus')?.textContent || ''; })
    .observe(document.getElementById('mapStatus'), { childList: true, characterData: true, subtree: true });
  // Arrastar da borda esquerda do mapa abre; arrastar o painel para a esquerda fecha
  let ax = null, ay = 0, de = '';
  document.addEventListener('touchstart', (ev) => {
    const t = ev.touches[0];
    if (lateral.classList.contains('aberto') && lateral.contains(ev.target)) { ax = t.clientX; ay = t.clientY; de = 'painel'; }
    else if (!lateral.classList.contains('aberto') && t.clientX < 22 && document.body.classList.contains('v2-view-map')) { ax = t.clientX; ay = t.clientY; de = 'borda'; }
    else ax = null;
  }, { passive: true });
  document.addEventListener('touchend', (ev) => {
    if (ax === null) return;
    const t = ev.changedTouches[0], dx = t.clientX - ax, dy = Math.abs(t.clientY - ay);
    if (de === 'borda' && dx > 50 && dy < 60) abrirLateral();
    if (de === 'painel' && dx < -70 && dy < 50) fecharLateral();
    ax = null;
  }, { passive: true });
  // Sem aba fixa embaixo: o painel de baixo só aparece com a ficha de um ponto ou com a busca (ver ui-v2.css)

  // Dia ou noite no mapa (como no mapa do Jean Ropke)
  if (window.LEONIDA_MAPA_JEAN) {
    const est = document.createElement('button');
    est.type = 'button';
    est.id = 'mapEstilo';
    est.className = 'map-icon-btn';
    const atual = () => { try { return localStorage.getItem('leonida-mapa-estilo') || 'dia'; } catch { return 'dia'; } };
    const rot = () => { const e = (window.leonidaMapaEstilo && window.leonidaMapaEstilo()) || atual(); est.textContent = e === 'noite' ? '☀' : '☾'; const t = e === 'noite' ? 'Mapa de dia' : 'Mapa de noite'; est.title = t; est.setAttribute('aria-label', t); };
    est.addEventListener('click', () => {
      const e = (window.leonidaMapaEstilo && window.leonidaMapaEstilo()) || atual();
      const novo = e === 'noite' ? 'dia' : 'noite';
      if (window.leonidaMapaEstilo) window.leonidaMapaEstilo(novo); else try { localStorage.setItem('leonida-mapa-estilo', novo); } catch { /* */ }
      rot();
    });
    if (actions) actions.append(est);
    rot();
  }

  // Gaveta limpa: sem ponto escolhido e sem busca, só a linha de status. A lista aparece só durante a busca.
  const drawer = document.querySelector('.v2-drawer');
  const q = document.getElementById('mapQuery');
  const detail = document.getElementById('mapDetail');
  function limpar() {
    if (!drawer) return;
    const busca = Boolean(q.value.trim());
    const was = drawer.classList.contains('v2-map-busca');
    drawer.classList.toggle('v2-map-busca', busca);
    if (detail.hidden && !busca) drawer.dataset.state = 'peek';
    else if (busca && !was && detail.hidden && drawer.dataset.state === 'peek') drawer.dataset.state = 'half';
  }
  if (drawer) {
    drawer.querySelector('.v2-drawer-head')?.addEventListener('click', (ev) => {
      if (detail.hidden && !q.value.trim()) { ev.stopImmediatePropagation(); drawer.dataset.state = drawer.dataset.state === 'peek' ? 'half' : 'peek'; }
    }, true);
    q.addEventListener('input', limpar);
    q.addEventListener('search', limpar);
    new MutationObserver(limpar).observe(detail, { attributes: true, attributeFilter: ['hidden'] });
    limpar();
  }
  sync();
  refreshMapResults();
})();
