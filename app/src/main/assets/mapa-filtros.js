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
    ['exp', 'Exploração e saque', ['loot', 'scoop', 'safe', 'clothing']],
    ['crime', 'Crime e dinheiro', ['gang', 'bank', 'store', 'smash', 'fence', 'payday', 'towatm', 'kittylab']],
    ['corr', 'Corridas e acrobacias', ['race', 'drone', 'stunt', 'basejump', 'bridge', 'knife', 'hoop']],
    ['ativ', 'Atividades e esportes', ['arcade', 'range', 'meditation', 'leisure']],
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
    if (p.kind === 'card') {
      if (p.altSpot) { s = 'alt'; rot = 'Segundo local da carta'; }
      else { const t = n_(p.type + ' ' + p.name); const k = Object.keys(COLECAO).find((c) => t.includes(c)); s = k || 'outras'; rot = k ? COLECAO[k] : 'Outras coleções'; }
    } else if (p.kind === 'vehicle') {
      const e = typeof guideByPin !== 'undefined' && guideByPin.get(p.id);
      rot = (e && e.facts && (e.facts.Classe || e.facts.Tipo)) || (p.type === 'Vehicle request' ? 'Pedidos de veículos' : 'Outros veículos');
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
    } else if (p.kind === 'loot' && p.cardReport) { s = 'carta'; rot = 'Caixas que já deram carta (sorteio)'; }
    else if (['shop', 'food', 'transport', 'civic', 'building', 'leisure', 'other', 'weapon', 'fence', 'gang', 'store'].includes(p.kind)) { s = n_(p.type || 'outros'); rot = TIPO_PT[p.type] || p.type || 'Outros'; }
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
  const linhaKind = (k) => {
    const subs = subsDe.get(k);
    const cab = `<div class="mk-row" data-row="${esc(k)}"><label><input type="checkbox" data-mk-kind="${esc(k)}"><span class="mk-ico">${icone(k)}</span><b>${esc(label(k))}</b></label><small class="mk-n" data-n="${esc(k)}"></small><button type="button" class="mk-solo" data-solo="${esc(k)}" title="Mostrar só este">só</button><button type="button" class="mk-rota" data-rota="${esc(k)}" title="Adicionar à rota" aria-label="Adicionar ${esc(label(k))} à rota">${ROTA_MINI}</button></div>`;
    if (!subs) return cab;
    return `<details class="mk-subs"><summary>${cab}</summary><div class="mk-sublist">${subs.map((sk) => `<div class="mk-row mk-sub"><label><input type="checkbox" data-mk-sub="${esc(sk)}"><b>${esc(subLabel.get(sk))}</b></label><small class="mk-n" data-n="${esc(sk)}"></small><button type="button" class="mk-solo" data-solo="${esc(sk)}" title="Mostrar só este">só</button><button type="button" class="mk-rota" data-rota="${esc(sk)}" title="Adicionar à rota" aria-label="Adicionar ${esc(subLabel.get(sk))} à rota">${ROTA_MINI}</button></div>`).join('')}</div></details>`;
  };
  const box = document.createElement('div');
  box.className = 'map-kinds mk-jean';
  box.innerHTML = `<div class="map-kinds-head"><strong>Mostrar no mapa</strong><span><button type="button" data-mk="all">Todas</button><button type="button" data-mk="none">Nenhuma</button></span></div>
    <div class="mk-extras">
      <label class="mk-sofav"><input type="checkbox" data-mk-sofav> ★ Só favoritos <small data-n-fav></small></label>
      <div class="mk-presets"><b>Meus filtros</b><span data-presets></span><button type="button" data-preset-salvar>+ Salvar o filtro atual</button></div>
    </div>
    <input type="search" class="mk-busca" placeholder="Procurar categoria (ex.: flamingo, Ratface, ônibus)" aria-label="Procurar categoria">
    <p class="map-kinds-note">Toque no nome do grupo para abrir. “só” mostra só aquele tipo, e o ícone de rota põe o tipo na Rota. O número é concluídos/total. A busca e a categoria escolhida acima mostram tudo, mesmo o que estiver desmarcado.</p>` +
    SECOES.filter((s) => s[2].length).map(([id, nome, ks], i) => `<details class="map-kinds-group mk-sec" data-sec="${id}"${i === 0 ? ' open' : ''}><summary><label><input type="checkbox" data-mk-group="${id}"> ${esc(nome)}</label><small class="mk-n" data-n="sec:${id}"></small></summary>
      <div class="mk-list">${ks.map(linhaKind).join('')}</div></details>`).join('');
  document.getElementById('mapFilters').append(box);
  const secKinds = new Map(SECOES.map(([id, , ks]) => [id, ks]));
  const chavesDo = (k) => [k, ...(subsDe.get(k) || [])];

  function visivel(p, hidden) { return !hidden.has(p.kind) && !(p.subKey && hidden.has(p.subKey)); }
  let sync = function () {
    const hidden = mapHiddenKinds();
    const found = new Set(mapProgress.found);
    const nums = new Map();
    // [feitos, total, lugares fixos]: lugar fixo (loja, serviço…) não tem o que concluir, então não entra na conta
    const add = (k, p, loc) => { const v = nums.get(k) || [0, 0, 0]; v[1]++; if (loc) v[2]++; else if (pointDone(p, found)) v[0]++; nums.set(k, v); };
    for (const p of pins) { const loc = typeof pointMark === 'function' && pointMark(p) === 'local'; add(p.kind, p, loc); if (p.subKey) add(p.subKey, p, loc); }
    for (const [id, ks] of secKinds) { const v = [0, 0, 0]; for (const k of ks) { const x = nums.get(k) || [0, 0, 0]; v[0] += x[0]; v[1] += x[1]; v[2] += x[2]; } nums.set('sec:' + id, v); }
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
    box.querySelectorAll('[data-rota]').forEach((b) => { const on = cats.includes(b.dataset.rota); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.title = on ? 'Na rota (toque para tirar)' : 'Adicionar à rota'; });
  };
  box.addEventListener('click', (ev) => {
    const rb = ev.target.closest('[data-rota]');
    if (rb) {
      ev.preventDefault(); ev.stopPropagation();
      if (window.leonidaRota) window.leonidaRota.alternar(rb.dataset.rota);
      window.leonidaMarcarBotoesRota();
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
      return;
    }
    const b = ev.target.closest('[data-mk]');
    if (!b) return;
    aplicar(b.dataset.mk === 'all' ? new Set() : new Set(todasChaves()));
  });
  // Procurar categoria: abre os grupos e esconde as linhas que não batem
  const busca = box.querySelector('.mk-busca');
  busca.addEventListener('input', () => {
    const q = n_(busca.value.trim());
    box.querySelectorAll('.mk-sec').forEach((sec) => {
      let algum = false;
      sec.querySelectorAll('.mk-list > .mk-row, .mk-list > .mk-subs').forEach((item) => {
        const subs = [...item.querySelectorAll('.mk-sub')];
        let ok = !q || n_(item.querySelector('.mk-row b, b').textContent).includes(q);
        let subOk = false;
        subs.forEach((s) => { const m = !q || ok || n_(s.textContent).includes(q); s.hidden = !m; subOk = subOk || (q && n_(s.textContent).includes(q)); });
        if (subOk) { ok = true; item.open = true; }
        item.hidden = !ok; algum = algum || ok;
      });
      sec.hidden = Boolean(q) && !algum;
      if (q && algum) sec.open = true;
    });
  });
  for (const id of ['mapCategory', 'mapRegion']) document.getElementById(id).addEventListener('change', () => setTimeout(sync));
  // ★ Só favoritos
  let soFav = Boolean(ui.soFav);
  window.leonidaSoFavoritos = () => soFav;
  const cbFav = box.querySelector('[data-mk-sofav]');
  cbFav.checked = soFav;
  cbFav.addEventListener('change', () => { limparSo(); soFav = cbFav.checked; ui.soFav = soFav; saveUI(); sync(); refreshMapResults(); });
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
  // Painel de baixo do mapa (deslize para cima): os filtros ficam ali mesmo, com "Esconder concluídos" no topo
  const drawerBody = document.querySelector('.v2-drawer-body');
  if (drawerBody) {
    const rapido = document.createElement('div');
    rapido.className = 'v2-map-rapido';
    rapido.innerHTML = '<label><input type="checkbox" data-rapido-done> Esconder concluídos</label><span class="v2-map-rapido-tit">Filtros do mapa</span>';
    const cb = rapido.querySelector('[data-rapido-done]');
    cb.checked = pending.checked;
    cb.addEventListener('change', () => { pending.checked = cb.checked; pending.dispatchEvent(new Event('change', { bubbles: true })); });
    pending.addEventListener('change', () => { cb.checked = pending.checked; });
    drawerBody.prepend(rapido);
    const mf = document.getElementById('mapFilters');
    if (mf) { rapido.after(mf); mf.hidden = false; mf.v2home = drawerBody; mf.classList.add('v3-filtros-gaveta'); }
  }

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
  // Botão "Filtros" do topo: abre o painel de baixo já nos filtros (mesmo com uma busca ou ficha aberta)
  window.leonidaAbrirFiltrosMapa = () => {
    if (!drawer) return false;
    if (!detail.hidden) document.getElementById('pointClose')?.click();
    drawer.classList.add('v3-ver-filtros');
    const abre = () => { drawer.dataset.state = 'full'; const body = drawer.querySelector('.v2-drawer-body'); if (body) body.scrollTop = 0; };
    abre(); setTimeout(abre, 0); // fechar a ficha recolhe o painel logo depois: abre de novo em seguida
    return true;
  };
  const sairDosFiltros = () => drawer && drawer.classList.remove('v3-ver-filtros');
  if (drawer) {
    q.addEventListener('input', sairDosFiltros);
    new MutationObserver(() => { if (!detail.hidden) sairDosFiltros(); }).observe(detail, { attributes: true, attributeFilter: ['hidden'] });
    drawer.querySelector('.v2-drawer-head')?.addEventListener('click', () => { if (drawer.dataset.state === 'peek') sairDosFiltros(); });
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
