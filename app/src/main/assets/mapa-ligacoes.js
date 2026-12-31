/* Guia de Leonida — liga cada ficha aos pontos do mapa offline.
   Ordem de tentativa: ponto ligado → fichas relacionadas → nome igual (PT ou EN)
   → mesmo tipo de ponto na mesma área → mesmo tipo na região. */
(function () {
  if (typeof openMapForEntry !== 'function' || !window.LEONIDA_CARTOGRAPHY) return;
  const PINS = window.LEONIDA_CARTOGRAPHY.pins || [];
  const nt = v => norm(v ?? '').replace(/[^a-z0-9]+/g, ' ').trim();
  const STOP = new Set(['the', 'of', 'a', 'de', 'do', 'da', 'e', 'and', 'in', 'on', 'at', 'ponto', 'card', 'spot', 'hunting', 'hotspot']);
  const words = v => nt(v).split(' ').filter(w => w && !STOP.has(w) && !/^\d+$/.test(w));
  const pinWords = new Map(PINS.map(p => [p, new Set(words(String(p.name).replace(/\(.*?\)/g, ' ')))]));
  const EXTRA_OK = new Set(['pristine', 'perfeito', 'notavel']);
  const blob = p => nt([p.name, p.area, p.description, p.type].join(' '));
  const pinBlob = new Map(PINS.map(p => [p, blob(p)]));
  // Índice: palavra -> pontos que têm essa palavra no nome (na ordem do mapa). Acha os mesmos pontos
  // que comparar com todos, só que sem percorrer os 8.500 a cada ficha.
  const pinPos = new Map(PINS.map((p, i) => [p, i]));
  const porPalavra = new Map();
  for (const p of PINS) for (const w of pinWords.get(p)) { let l = porPalavra.get(w); if (!l) porPalavra.set(w, l = []); l.push(p); }
  const comTodas = (w) => {
    let menor = null;
    for (const x of w) { const l = porPalavra.get(x); if (!l) return []; if (!menor || l.length < menor.length) menor = l; }
    return menor || [];
  };
  const comAlguma = (ws) => {
    const vistos = new Set();
    for (const x of ws) for (const p of porPalavra.get(x) || []) vistos.add(p);
    return [...vistos].sort((a, b) => pinPos.get(a) - pinPos.get(b));
  };

  const typeIs = (...t) => p => t.includes(p.type) || t.includes(p.kind);
  const ANIMAL = typeIs('hunting', 'Hunting');
  const BY_CAT = [
    [/^Meteoritos/, typeIs('meteorite')],
    [/^Flamingos/, typeIs('flamingo')],
    [/^Dobr/, typeIs('doubloon')],
    [/^Caixas de saque/, typeIs('loot')],
    [/^Contêineres da Scoop/, typeIs('scoop')],
    [/^Cartas colecion/, typeIs('card')],
    [/^Caixas eletr/, p => p.kind === 'towatm', e => /reboc/i.test(e.title)],
    [/^Arte de rua/, typeIs('streetart')],
    [/^Revistas|^Livros e revistas/, typeIs('magazine', 'bookswap')],
    [/^WAiNK/, typeIs('waink')],
    [/^Cofres(?!-fortes)|^Cofres e códigos/, typeIs('safe')],
    [/^Cofres-fortes|^Bancos/, typeIs('bank')],
    [/^Animais aquáticos/, () => false],
    [/^Animais|^Aves|^Caça|^Listas de alvos|^Fauna/, p => p.type === 'Hunting' && /Hunting Spot/.test(p.name)],
    [/^Peixes|^Pontos de pesca/, typeIs('fishing')],
    [/^Relógios/, typeIs('watch')],
    [/^Helipontos/, typeIs('Helipad')],
    [/^Transporte público/, typeIs('Station', 'Bus stop', 'Ferry')],
    [/^Meditação/, typeIs('meditation')],
    [/^Veículos|^Lista de desejos|^Melhores veículos|^Dicas: carros/, typeIs('vehicle')],
    [/^Ache carros para o Wyman/, typeIs('Wyman Car')],
    [/^Segredos|^Mistérios/, typeIs('easteregg', 'Vice City Portal')],
    [/^Laboratórios Kitty/, typeIs('kittylab')],
    [/^Base jumps/, typeIs('basejump')],
    [/^Corridas de drone/, typeIs('drone')],
    [/^Corridas/, typeIs('race')],
    [/^Saltos|^Acrobacias/, typeIs('stunt', 'hoop', 'knife', 'bridge')],
    [/^Tesouros do Kenton/, typeIs('underwater', 'treasure', 'Shipwreck')],
    [/^Armas/, typeIs('weapon')],
    [/^Música secreta/, typeIs('playlist')],
    [/^Academias/, typeIs('Gym')],
    [/^Bares/, typeIs('Bar', 'Nightclub')],
    [/^Boates/, typeIs('Nightclub')],
    [/^Comida de rua/, typeIs('Street food')],
    [/^Cafés/, typeIs('Café and takeout')],
    [/^Fast food/, typeIs('Food and drink', 'Street food')],
    [/^Lojas de conveni/, typeIs('Convenience store', 'Liquor store')],
    [/^Postos de gasolina|^Carregadores/, typeIs('store', 'Convenience store')],
    [/^Garagens/, typeIs('Parking Garage', 'safehouse')],
    [/^Oficinas/, typeIs('shop')],
    [/^Calçado/, typeIs('clothing', 'shop')],
    [/^Operações criminosas/, typeIs('gang', 'smash')],
    [/^Edição Ultimate/, p => /Ultimate|Wyman|Stock 305|Sara|Electric Fang|One-Eyed|Rideout/i.test(p.name + ' ' + (p.type || ''))],
  ];
  const REGION = {
    'leonida keys': ['keys'], 'vice city': ['vice'], 'vice beach': ['vice'], 'grassrivers': ['grassrivers'],
    'port gellhorn': ['gellhorn'], 'mount kalaga': ['kalaga'], 'ambrosia': ['ambrosia'], 'hamlet': ['hamlet'],
    'watson bay': ['watson'], 'capri': ['capri'], 'kelly county': ['kelly', 'gellhorn'], 'lummox': ['lummox'],
    'mariana': ['mariana', 'keys'], 'red hill': ['redhill'], 'leonard': ['leonard'],
  };

  function linkedPin(e) {
    return (typeof pinByGuide !== 'undefined' && pinByGuide.get(e.id)) ||
      (typeof pointsById !== 'undefined' && pointsById.get(e.pinId || e.mapVehiclePinId)) || null;
  }
  // nome do ponto contém todas as palavras importantes de um dos nomes da ficha
  function byName(e) {
    const names = [e.mapTerm, e.title.replace(/^\d+\.\s*/, '').replace(/\s*·\s*ponto \d+$/, ''), e.mapAlias, e.nameEN, e.searchAlias]
      .filter(Boolean);
    for (const n of names) {
      const w = words(n.replace(/\(.*?\)/g, ' '));
      if (!w.length) continue;
      const ws = new Set(w);
      const hit = comTodas(w).filter(p => { const s = pinWords.get(p); return w.every(x => s.has(x)) && [...s].every(x => ws.has(x) || EXTRA_OK.has(x) || /^\d+$/.test(x)); });
      if (hit.length && hit.length <= 40) return hit;
    }
    // o nome do ponto é parte do nome da ficha (ex.: "Hotspot - Spanish Mackerel" e "Atlantic Spanish Mackerel")
    for (const n of names) {
      const ws = new Set(words(n.replace(/\(.*?\)/g, ' ')));
      if (ws.size < 2) continue;
      const hit = comAlguma(ws).filter(p => { const s = pinWords.get(p); return s.size >= 2 && [...s].every(x => ws.has(x)); });
      if (hit.length && hit.length <= 20) return hit;
    }
    return [];
  }
  // frases de lugar da ficha: o que vem depois de ":" no nome (PT e EN) e o campo "onde"
  function places(e) {
    const out = [];
    for (const t of [e.searchAlias, e.mapAlias, e.title, e.nameEN]) {
      if (!t) continue;
      const m = String(t).split(/:\s| - | — /).slice(1).join(' ');
      if (m) out.push(nt(m.replace(/#\d+|\(.*?\)/g, ' ')));
    }
    if (e.where) out.push(...String(e.where).split(/[.,;→]/).map(nt).filter(x => x.length > 3));
    const reg = nt(e.region); if (reg && !reg.includes('varias')) out.push(reg);
    return [...new Set(out.filter(Boolean))];
  }
  const d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  function nearPlace(ofType, e) {
    for (const ph of places(e)) {
      const anchors = PINS.filter(p => pinBlob.get(p).includes(ph) || nt(p.area) === ph);
      if (!anchors.length || anchors.length > 400) continue;
      const c = { x: anchors.reduce((a, p) => a + p.x, 0) / anchors.length, y: anchors.reduce((a, p) => a + p.y, 0) / anchors.length };
      const sorted = ofType.slice().sort((a, b) => d2(a, c) - d2(b, c));
      const close = sorted.filter(p => d2(p, c) < 45 * 45);
      return { pins: close.length >= 3 ? close.slice(0, 15) : sorted.slice(0, 5), place: ph };
    }
    return null;
  }
  function inRegion(p, e) {
    if (e.zone && p.zone) return e.zone === p.zone;
    const codes = REGION[nt(e.region)] || [];
    return codes.includes(p.region);
  }

  function resolve(e, depth) {
    const pin = linkedPin(e);
    if (pin) return { pins: [pin], exact: true };
    if (Array.isArray(e.relatedPoints) && depth < 1) {
      const all = [];
      for (const id of e.relatedPoints) {
        const r = DATA.entries.find(x => x.id === id);
        if (r) all.push(...resolve(r, depth + 1).pins);
      }
      if (all.length) return { pins: [...new Set(all)], exact: true };
    }
    const named = byName(e);
    if (named.length) return { pins: named, exact: true };
    const rule = BY_CAT.find(([re, , ok]) => re.test(e.cat || '') && (!ok || ok(e)));
    if (!rule) return { pins: [], exact: false };
    const ofType = PINS.filter(rule[1]);
    const near = nearPlace(ofType, e);
    if (near) return { pins: near.pins, exact: false, note: 'mais perto do lugar indicado' };
    const inReg = ofType.filter(p => inRegion(p, e));
    if (inReg.length) return { pins: inReg, exact: false, note: 'na mesma região' };
    if (ofType.length > 40) return { pins: [], exact: false };
    return { pins: ofType, exact: false, note: 'em todo o mapa' };
  }
  window.leonidaResolvePins = e => resolve(e, 0);

  let focus = null;
  const original = refreshMapResults;
  window.refreshMapResults = function (resetLimit = true) {
    const mr = $('mapRegion');
    const hv = mr && mr.value.startsWith('área:') ? mr.value : '';
    if (hv) mr.value = '';
    original(resetLimit);
    if (hv) {
      mr.value = hv;
      if (!focus && mapView) {
        const h = hv.slice(5), found = new Set(mapProgress.found);
        matches = matches.filter((p) => p.hood === h);
        $('mapStatus').textContent = `${matches.length.toLocaleString('pt-BR')} pontos em ${h}`;
        $('mapResults').replaceChildren(...matches.slice(0, matchListLimit).map((p) => mapPointButton(p, found)));
        $('mapMore').hidden = matches.length <= matchListLimit;
        redrawMarkers();
        return;
      }
    }
    if (focus && ($('mapQuery').value || $('mapCategory').value || $('mapRegion').value)) focus = null;
    if (!focus || !mapView) return;
    const found = new Set(mapProgress.found);
    matches = focus.pins.slice();
    $('mapStatus').textContent = focus.label;
    $('mapResults').replaceChildren(...matches.slice(0, matchListLimit).map(p => mapPointButton(p, found)));
    $('mapMore').hidden = matches.length <= matchListLimit;
    const um = $('mapUnmapped'); if (um) um.hidden = true;
    redrawMarkers();
  };
  const clear = () => { focus = null; };
  ['mapQuery', 'mapCategory', 'mapRegion', 'mapPending'].forEach(id => {
    const el = $(id); if (!el) return;
    el.addEventListener('input', clear, true); el.addEventListener('change', clear, true);
  });

  window.openMapForEntry = function (entry) {
    const r = resolve(entry, 0);
    if (!r.pins.length) {
      setTab('map');
      if (!mapView) return;
      const onde = entry.where ? ` Onde procurar: ${entry.where}` : '';
      focus = { pins: [], label: `${entry.title}: não tem ponto fixo no mapa.${onde}` };
      $('mapQuery').value = ''; $('mapCategory').value = ''; $('mapRegion').value = '';
      window.refreshMapResults();
      return;
    }
    setTab('map');
    if (!mapView) return;
    const n = r.pins.length;
    const what = n === 1 ? '1 ponto' : `${n} pontos`;
    focus = { pins: r.pins, label: r.exact ? `${entry.title}: ${what}` :
      `${entry.title}: sem ponto exato. Mostrando ${what} desse tipo ${r.note}.` };
    $('mapQuery').value = ''; $('mapCategory').value = ''; $('mapRegion').value = '';
    window.refreshMapResults();
    if (n === 1) locatePoint(r.pins[0]);
    else try { mapView.fitBounds(L.latLngBounds(r.pins.map(p => [-p.y, p.x])), { padding: [30, 30] }); } catch (_) {}
  };
})();

/* Filtro do mapa organizado por tema (e sem a opção “Easter egg” repetida) */
(function () {
  const sel = document.getElementById('mapCategory');
  if (!sel) return;
  const TEMAS = [
    ['Colecionáveis', ['card', 'meteorite', 'flamingo', 'doubloon', 'loot', 'mailbox', 'scoop', 'waink', 'streetart', 'mural', 'bottle', 'watch', 'magazine', 'bookswap', 'playlist', 'package', 'underwater', 'treasure', 'weapon', 'clothing']],
    ['Crime e dinheiro', ['gang', 'safe', 'bank', 'smash', 'store', 'fence', 'payday', 'towatm', 'kittylab']],
    ['Corridas e acrobacias', ['race', 'drone', 'stunt', 'basejump', 'equipment', 'bridge', 'knife', 'hoop']],
    ['Atividades e eventos', ['arcade', 'pool', 'range', 'meditation', 'event', 'vehicle']],
    ['Animais e pesca', ['hunting', 'fishing']],
    ['Segredos', ['easteregg']],
    ['Lugares e serviços', ['shop', 'food', 'hotel', 'transport', 'civic', 'leisure', 'nature', 'building', 'safehouse', 'other']],
  ];
  let done = false;
  function regroup() {
    if (done) return;
    const opts = [...sel.querySelectorAll('option')];
    if (opts.length < 10) return;
    done = true;
    const keep = sel.value;
    for (const o of opts) if (o.value === 'gang') o.textContent = 'Operações criminosas';
    const byVal = new Map(opts.map((o) => [o.value, o]));
    const frag = document.createDocumentFragment();
    const todos = byVal.get('') || new Option('Todas as categorias', '');
    frag.append(todos);
    const used = new Set(['']);
    for (const [label, keys] of TEMAS) {
      const g = document.createElement('optgroup'); g.label = label;
      for (const k of keys) if (byVal.has(k)) { g.append(byVal.get(k)); used.add(k); }
      if (g.children.length) frag.append(g);
    }
    const resto = opts.filter((o) => !used.has(o.value) && !o.value.startsWith('__type:') && o.value !== '__personal');
    if (resto.length) { const g = document.createElement('optgroup'); g.label = 'Outros'; resto.forEach((o) => g.append(o)); frag.append(g); }
    const fichas = document.createElement('optgroup'); fichas.label = 'Fichas do checklist sem ponto fixo';
    for (const o of opts) if (o.value.startsWith('__type:') && o.value !== '__type:easter-egg') fichas.append(o);
    if (fichas.children.length) frag.append(fichas);
    if (byVal.has('__personal')) { const g = document.createElement('optgroup'); g.label = 'Seus pontos'; g.append(byVal.get('__personal')); frag.append(g); }
    sel.replaceChildren(frag);
    sel.value = byVal.has(keep) && keep !== '__type:easter-egg' ? keep : '';
  }
  regroup();
  if (!done) new MutationObserver((m, obs) => { regroup(); if (done) obs.disconnect(); }).observe(sel, { childList: true, subtree: true });
})();
