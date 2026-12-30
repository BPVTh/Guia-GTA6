/* Guia de Leonida — nomes em português nos pontos do mapa e ícone de cada gangue nas operações.
   Nomes próprios (lojas, ruas, marcas) ficam como no jogo; o que é descrição vira português. */
(function () {
  if (typeof DATA === 'undefined' || !window.LEONIDA_CARTOGRAPHY) return;
  const PINS = window.LEONIDA_CARTOGRAPHY.pins || [];
  const nk = (s) => String(s || '').toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();

  /* 1. Ficha com o mesmo nome em inglês: o ponto usa o nome da ficha */
  const fromEntries = new Map();
  for (const e of DATA.entries) {
    for (const en of [e.nameEN, (e.searchAlias || '').split(/\s{2,}| \| /)[0]]) {
      const k = nk(en);
      if (k && k.length > 3 && !fromEntries.has(k)) fromEntries.set(k, e.title.replace(/ · \d+ de \d+$/, ''));
    }
  }

  /* 2. Tradução por partes */
  const PHRASE = [
    [/^Robbery Opportunity - (?:The )?(.+)$/i, 'Oportunidade de roubo — $1'], [/^Robbery Opportunity$/i, 'Oportunidade de roubo'],
    [/^Yellow Loot Box(?:es)?/i, 'Caixa de saque amarela'], [/^Black Loot Box/i, 'Caixa de saque preta'],
    [/^Reinforced Safe/i, 'Cofre reforçado'], [/^Cash Box/i, 'Caixa de dinheiro'], [/^SCOOP (?:Wooden )?Box|^Scoop box/i, 'Caixa da Scoop'], [/^Yellow box/i, 'Caixa amarela'], [/^Deposit Box/i, 'Caixa de depósito'], [/^Security Box/i, 'Caixa de segurança'], [/^Bedroom Safe/i, 'Cofre do quarto'], [/^Crate$/i, 'Caixa'], [/^(.+) Stash(?= |$)/i, 'Esconderijo: $1'], [/^Dock Warehouse Safe/i, 'Cofre do depósito da doca'], [/^Office Safe/i, 'Cofre do escritório'],
    [/^Safe(?= |$|:|\()/i, 'Cofre'], [/^SCOOP Container/i, 'Contêiner da Scoop'], [/^SCOOP Crate/i, 'Caixa da Scoop'], [/^Wooden Crate/i, 'Caixa de madeira'],
    [/^Ahol Street Art/i, 'Arte de rua do Ahol'], [/^Meteorite Fragment/i, 'Fragmento de meteorito'], [/^Cocaine Flamingos?/i, 'Flamingo de cocaína'],
    [/^Luxury Watch/i, 'Relógio de luxo'], [/^Scuba Gear/i, 'Equipamento de mergulho'], [/^Parachutes?/i, 'Paraquedas'],
    [/^Kitty Litter Lab/i, 'Laboratório Kitty Litter'], [/^(.+) Hunting Spot$/i, 'Área de caça: $1'], [/^Hotspot - (.+)$/i, 'Ponto de pesca: $1'],
    [/^Helipad: (.+)$/i, 'Heliponto: $1'], [/^(.+) Helipad$/i, 'Heliponto: $1'], [/^Car Meet/i, 'Encontro de carros'], [/^Parking Garage: (.+)$/i, 'Estacionamento: $1'],
    [/^Easter Egg: /i, 'Easter egg: '], [/^Stunt Jump: (.+)$/i, 'Salto acrobático: $1'], [/^Base Jump: (.+)$/i, 'Base jump: $1'], [/^(.+) Base Jump$/i, 'Base jump: $1'],
    [/^Under the Bridge: (.+)$/i, 'Passagem sob ponte: $1'], [/^Top Fun Drones - (.+)$/i, 'Drones da Top Fun — $1'], [/^Meditation Spot$/i, 'Ponto de meditação'],
    [/^Pool - (.+)$/i, 'Sinuca — $1'], [/^Gang Compound$/i, 'Reduto de gangue'], [/^Drumboyz$/i, 'Reduto de gangue (nome não confirmado no jogo)'],
    [/^(.+) Compound$/i, 'Reduto: $1'], [/^Gun Nut House(?::\s*)?/i, 'Casa do fanático por armas '], [/^Gun Stash House$/i, 'Casa com esconderijo de armas'],
    [/^Reynolds Kit Car part (\d)\/5$/i, 'Reynolds Kit Car — carcaça $1 de 5'],
    [/Thrillbilly Mud Club - /i, 'Clube de Lama Caipiração — '], [/Gellhorn Raceway - /i, 'Pista de Gellhorn — '], [/Boone Speedway - /i, 'Circuito Boone — '],
    [/Ambrosia Raceway - /i, 'Autódromo Ambrosia — '], [/Mount Kalaga - /i, 'Monte Kalaga — '],
    [/Cycling Trial$/i, 'Desafio de ciclismo'], [/Oval Trial$/i, 'Desafio oval'], [/Dragway Trial$|Drag Trial$/i, 'Desafio de arrancada'], [/Swamp Run Trial$/i, 'Desafio do pântano'],
    [/Air Time Stunt Run$/i, 'Acrobacias no ar'], [/Hill Climb Trial$/i, 'Desafio da subida'], [/Raceway Trial$/i, 'Desafio da pista'], [/Dirt Track Trial$/i, 'Desafio na terra'], [/Speedway Trial$/i, 'Desafio do circuito'],
    [/^(Two|Three) Bags of (.+)/i, (m, n, x) => `${n.toLowerCase() === 'two' ? 'Dois' : 'Três'} sacos de ${x}`], [/^Bags? of /i, 'Sacos de '], [/^Small Bag of /i, 'Saquinho de '],
    [/^Money Box/i, 'Caixa de dinheiro'], [/^Lockbox/i, 'Cofrinho'], [/^Shrooms Stash/i, 'Esconderijo de cogumelos'], [/^Weed Stash/i, 'Esconderijo de maconha'],
    [/^Cannabis Stash/i, 'Esconderijo de maconha'], [/^Crystal Stash/i, 'Esconderijo de cristal'], [/^Cash and Cocaine Stash/i, 'Esconderijo de dinheiro e cocaína'],
    [/^Stash Bust/i, 'Batida no esconderijo'], [/^Small Weed Farm$/i, 'Plantação pequena de maconha'], [/^(.+) Weed Stash$/i, 'Esconderijo de maconha: $1'],
    [/^(.+) Trunk Stash$/i, 'Esconderijo no porta-malas: $1'], [/^Speed Boat Cocaine/i, 'Cocaína na lancha'], [/^Stranded Boat Cocaine/i, 'Cocaína no barco encalhado'],
    [/^Plane Crash/i, 'Queda de avião'], [/^UFO Event/i, 'Evento OVNI'], [/^Yard Sale/i, 'Brechó de garagem'], [/^Car Accident/i, 'Acidente de carro'],
    [/^Sticky Bombs/i, 'Bombas adesivas'], [/^Molotov Cocktails/i, 'Coquetéis molotov'], [/^Flare Gun/i, 'Pistola sinalizadora'], [/^Shovels/i, 'Pás'], [/^Golf Club(?: and Ball)?/i, 'Taco de golfe'],
    [/Marina$/i, 'Marina'], [/^(.+) Station$/i, 'Estação $1'], [/^(.+) Boat Ramp$/i, 'Rampa de barcos: $1'], [/^(.+) Fire (?:Station|Department)$/i, 'Bombeiros: $1'],
    [/^(.+) Sheriff's Office$/i, 'Delegacia do xerife: $1'], [/^Meteorite Fragment$/i, 'Fragmento de meteorito'],
  ];
  const WORDS = [
    ['gas station roof', 'telhado do posto'], ['gas station staff room', 'sala dos funcionários do posto'], ['gas station', 'posto'], ['parking garage roof', 'telhado do estacionamento'],
    ['under the bridge', 'embaixo da ponte'], ['under the sea base', 'sob a base submarina'], ['beneath the submarine', 'embaixo do submarino'], ['behind the waterfall', 'atrás da cachoeira'],
    ['lake, follow the yellow cable', 'lago, siga o cabo amarelo'], ['shore, below the cliff', 'margem, abaixo do penhasco'], ['use the metal detector', 'use o detector de metais'],
    ['by the puddle', 'perto da poça'], ['by the fire pit', 'perto da fogueira'], ['beach party', 'festa na praia'], ['roadside shop', 'loja de beira de estrada'],
    ['front of the house', 'frente da casa'], ['behind the house', 'atrás da casa'], ['white house', 'casa branca'], ['small island', 'ilhota'], ['swamp camp', 'acampamento no pântano'],
    ['back of the ship', 'popa do navio'], ['behind the bar', 'atrás do bar'], ['on the blue containers', 'sobre os contêineres azuis'], ['weapons cache', 'esconderijo de armas'],
    ['yacht warehouse', 'depósito de iates'], ['top of the tower', 'alto da torre'], ['climb to the top', 'suba até o topo'], ['north tower', 'torre norte'], ['radio tower', 'torre de rádio'],
    ['rooftop box', 'caixa no telhado'], ['sunken yacht safe', 'cofre do iate afundado'], ['party house', 'casa de festa'], ['follow the dog', 'siga o cachorro'], ["dog's stash", 'esconderijo do cachorro'],
    ['beach tent', 'barraca na praia'], ['last dock', 'última doca'], ['garage door', 'porta da garagem'], ['floating box', 'caixa boiando'], ['boat house', 'casa de barcos'],
    ['abandoned house', 'casa abandonada'], ['slum house', 'casa na favela'], ['gaming room', 'sala de jogos'], ['hotel roof', 'telhado do hotel'], ['Wyman kit car', 'carro do Wyman'],
    ['muscle car', 'muscle car'], ['shipwreck', 'naufrágio'], ['caravan', 'trailer'], ['bedroom', 'quarto'], ['garage', 'garagem'], ['dock', 'doca'], ['boat', 'barco'], ['island', 'ilha'],
    ['beach', 'praia'], ['warehouse', 'depósito'], ['office', 'escritório'], ['tower', 'torre'], ['shed', 'galpão'], ['rooftop', 'telhado'], ['roof', 'telhado'], ['toilet', 'vaso sanitário'],
    ['lake', 'lago'], ['shore', 'margem'], ['house', 'casa'], ['hangar wall', 'parede do hangar'], ['crate', 'caixa'], ['ammo box', 'caixa de munição'], ['box', 'caixa'],
    ['cocaine', 'cocaína'], ['acid', 'ácido'], ['drugs', 'drogas'], ['cash', 'dinheiro'], ['wooden', 'de madeira'], ['Wheel', 'Roda'], ['Chair', 'Cadeira'], ['Pallet', 'Palete'],
    ['Mattress', 'Colchão'], ['Tires', 'Pneus'], ['Trailer', 'Trailer'], ['Condo', 'Condomínio'], ['Lockup', 'Depósito'], ['East ', 'Leste de '], ['West ', 'Oeste de '],
    ['North ', 'Norte de '], ['South ', 'Sul de '], ['Decor District', 'Distrito Decor'], ['Crosstown', 'Transversal'],
  ];
  // substantivos com gênero, para montar “embaixo da ponte”, “no telhado” etc.
  const NOUNS = {
    bridge: ['ponte', 'f'], house: ['casa', 'f'], building: ['prédio', 'm'], boat: ['barco', 'm'], shed: ['galpão', 'm'], roof: ['telhado', 'm'], rooftop: ['telhado', 'm'],
    garage: ['garagem', 'f'], dock: ['doca', 'f'], warehouse: ['depósito', 'm'], store: ['loja', 'f'], shop: ['loja', 'f'], 'gun shop': ['loja de armas', 'f'], bar: ['bar', 'm'],
    highway: ['rodovia', 'f'], road: ['estrada', 'f'], tree: ['árvore', 'f'], rock: ['pedra', 'f'], container: ['contêiner', 'm'], 'container stack': ['pilha de contêineres', 'f'],
    ship: ['navio', 'm'], wreck: ['naufrágio', 'm'], shipwreck: ['naufrágio', 'm'], deck: ['convés', 'm'], pier: ['píer', 'm'], beach: ['praia', 'f'], island: ['ilha', 'f'],
    water: ['água', 'f'], lake: ['lago', 'm'], river: ['rio', 'm'], swamp: ['pântano', 'm'], pool: ['piscina', 'f'], stairs: ['escada', 'f'], ladder: ['escada', 'f'], tower: ['torre', 'f'],
    room: ['quarto', 'm'], bedroom: ['quarto', 'm'], kitchen: ['cozinha', 'f'], bathroom: ['banheiro', 'm'], toilet: ['vaso sanitário', 'm'], counter: ['balcão', 'm'], desk: ['mesa', 'f'], table: ['mesa', 'f'],
    bed: ['cama', 'f'], couch: ['sofá', 'm'], sofa: ['sofá', 'm'], car: ['carro', 'm'], truck: ['caminhão', 'm'], van: ['van', 'f'], trailer: ['trailer', 'm'], bus: ['ônibus', 'm'], 'train car': ['vagão', 'm'],
    workbench: ['bancada', 'f'], fence: ['cerca', 'f'], wall: ['parede', 'f'], door: ['porta', 'f'], window: ['janela', 'f'], gate: ['portão', 'm'], porch: ['varanda', 'f'], balcony: ['sacada', 'f'],
    yard: ['quintal', 'm'], backyard: ['quintal', 'm'], parking: ['estacionamento', 'm'], 'parking lot': ['estacionamento', 'm'], 'gas station': ['posto', 'm'], motel: ['motel', 'm'], hotel: ['hotel', 'm'],
    camp: ['acampamento', 'm'], tent: ['barraca', 'f'], cave: ['caverna', 'f'], mine: ['mina', 'f'], 'gold mine': ['mina de ouro', 'f'], waterfall: ['cachoeira', 'f'], cliff: ['penhasco', 'm'],
    entrance: ['entrada', 'f'], corner: ['canto', 'm'], marina: ['marina', 'f'], hangar: ['hangar', 'm'], barn: ['celeiro', 'm'], farm: ['fazenda', 'f'], church: ['igreja', 'f'], school: ['escola', 'f'],
    stadium: ['estádio', 'm'], park: ['parque', 'm'], playground: ['parquinho', 'm'], tunnel: ['túnel', 'm'], overpass: ['viaduto', 'm'], billboard: ['outdoor', 'm'], sign: ['placa', 'f'], crane: ['guindaste', 'm'],
    statue: ['estátua', 'f'], fountain: ['fonte', 'f'], lighthouse: ['farol', 'm'], submarine: ['submarino', 'm'], yacht: ['iate', 'm'], 'fishing vessel': ['barco de pesca', 'm'], sculpture: ['escultura', 'f'],
    puddle: ['poça', 'f'], hole: ['buraco', 'm'], palm: ['palmeira', 'f'], bush: ['arbusto', 'm'], bushes: ['arbustos', 'mp'], stand: ['barraca', 'f'], kiosk: ['quiosque', 'm'], office: ['escritório', 'm'],
    restaurant: ['restaurante', 'm'], diner: ['lanchonete', 'f'], club: ['clube', 'm'], gym: ['academia', 'f'], church_: ['igreja', 'f'], dumpster: ['caçamba', 'f'], trash: ['lixo', 'm'], pallet: ['palete', 'm'], pallets: ['paletes', 'mp'],
  };
  const PREPS = { 'on top of': 'em cima d', 'top of': 'no alto d', 'next to': 'ao lado d', 'back of': 'nos fundos d', 'side of': 'na lateral d', 'corner of': 'no canto d', 'front of': 'na frente d',
    'in front of': 'na frente d', underneath: 'embaixo d', under: 'embaixo d', beneath: 'embaixo d', below: 'abaixo d', behind: 'atrás d', near: 'perto d', inside: 'dentro d', beside: 'ao lado d', by: 'perto d', 'east of': 'a leste d', 'west of': 'a oeste d', 'north of': 'ao norte d', 'south of': 'ao sul d' };
  const art = (g) => (g === 'f' ? 'a' : g === 'fp' ? 'as' : g === 'mp' ? 'os' : 'o');
  const em = (g) => (g === 'f' ? 'na' : g === 'fp' ? 'nas' : g === 'mp' ? 'nos' : 'no');
  const GRAM = [];
  const nounKeys = Object.keys(NOUNS).sort((a, b) => b.length - a.length).map((k) => k.replace(/_$/, ''));
  for (const [pe, pt] of Object.entries(PREPS)) for (const n of nounKeys) { const [w, g] = NOUNS[n] || NOUNS[n + '_']; GRAM.push([new RegExp(`\\b${pe} (?:the |a |an )?${n}\\b`, 'gi'), `${pt}${art(g)} ${w}`]); }
  for (const n of nounKeys) { const [w, g] = NOUNS[n] || NOUNS[n + '_']; GRAM.push([new RegExp(`\\b(?:in|on|at) (?:the |a |an )?${n}\\b`, 'gi'), `${em(g)} ${w}`]); }
  for (const n of nounKeys) { const [w] = NOUNS[n] || NOUNS[n + '_']; GRAM.push([new RegExp(`\\b(?:the |a |an )?${n}\\b`, 'gi'), w]); }
  GRAM.sort((a, b) => b[0].source.length - a[0].source.length);
  const EXTRA = [[/\bin front of an? /gi, 'na frente de um '], [/\bon top of /gi, 'em cima de '], [/\boutdoor\b/gi, 'ao ar livre'], [/\bon (?:a |the )?hill\b/gi, 'no morro'], [/\bfor sale\b/gi, 'à venda'], [/\bbig\b/gi, 'grande'], [/\bsmall\b/gi, 'pequeno'], [/\babandoned\b/gi, 'abandonado'], [/\bunderwater\b/gi, 'embaixo d’água'],
    [/\bfollow\b/gi, 'siga'], [/\bclimb\b/gi, 'suba'], [/\bupstairs\b/gi, 'no andar de cima'], [/\bdownstairs\b/gi, 'no andar de baixo'], [/\bfloor\b/gi, 'andar'], [/\bfirst\b/gi, 'primeiro'],
    [/\bsecond\b/gi, 'segundo'], [/\bthird\b/gi, 'terceiro'], [/\bleft\b/gi, 'esquerda'], [/\bright\b/gi, 'direita'], [/\band\b/gi, 'e'], [/\bwith\b/gi, 'com'], [/\bof the\b/gi, 'do'], [/\bof\b/gi, 'de'],
    [/\bbucket\b/gi, 'balde'], [/\bspade\b/gi, 'pá'], [/\bblue\b/gi, 'azul'], [/\bred\b/gi, 'vermelho'], [/\bwhite\b/gi, 'branco'], [/\bblack\b/gi, 'preto'], [/\bgreen\b/gi, 'verde'], [/\byellow\b/gi, 'amarelo'],
    [/\bold\b/gi, 'velho'], [/\bnew\b/gi, 'novo'], [/\bwooden\b/gi, 'de madeira'], [/\bmetal detector\b/gi, 'detector de metais'], [/\bhorse training watch torre\b/gi, 'torre de vigia do treino de cavalos'], [/\bwatch torre\b/gi, 'torre de vigia'], [/\bhorse training\b/gi, 'treino de cavalos'], [/\bwatch\b/gi, 'vigia'],
    [/\bjeweler\b/gi, 'joalheria'], [/\bclothing\b/gi, 'roupas'], [/\bdestroyed\b/gi, 'destruído'], [/\bgrow room\b/gi, 'sala de cultivo'], [/\bboat house\b/gi, 'casa de barcos'], [/\bstaff\b/gi, 'funcionários'],
    [/\brusty\b/gi, 'enferrujado'], [/\bpart\b/gi, 'parte'], [/\bthe\b/gi, ''], [/\s{2,}/g, ' ']];
  function frase(s) {
    let t = s;
    for (const [re, to] of GRAM) t = t.replace(re, to);
    for (const [re, to] of EXTRA) t = t.replace(re, to);
    return t.trim();
  }
  const wre = WORDS.map(([a, b]) => [new RegExp(`(^|[^A-Za-z])${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^A-Za-z])`, 'gi'), b]);
  function traduzir(nome) {
    if (!nome) return nome;
    const k = nk(nome);
    if (fromEntries.has(k)) return fromEntries.get(k);
    const EV = window.LEONIDA_EVENTOS_PT || {};
    if (EV[nome]) return EV[nome];
    const base = nome.replace(/\s*\([^)]*\)\s*$/, '');
    if (EV[base]) return EV[base] + nome.slice(base.length).replace(/\(([^)]+)\)/, (m, i) => `(${frase(i)})`);
    let t = String(nome);
    for (const [re, to] of PHRASE) t = t.replace(re, to);
    t = t.replace(/\(([^)]+)\)/g, (m, inner) => {
      if (/^\$[\d,.-]+$|^\d+$/.test(inner.trim())) return m;
      let s = frase(inner);
      for (const [re, to] of wre) s = s.replace(re, (mm, pre) => pre + to);
      return `(${s})`;
    });
    if (/^Laboratório Kitty Litter|^Arte de rua do Ahol|^Caixa da Scoop|^Contêiner da Scoop/.test(t)) for (const [re, to] of wre) t = t.replace(re, (mm, pre) => pre + to);
    t = t.replace(/ #(\d+)$/, ' · nº $1').replace(/^Cofre - /, 'Cofre: ').replace(/^Cofre \(/, 'Cofre (');
    return t;
  }
  window.leonidaTraduzirNome = traduzir;
  const ws = (x) => new Set((String(x || '').toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => !['the', 'a', 'of', 'in', 'on', 'and', 'to', 'with', 'at', 'for', 'your', 'an', 'by'].includes(w)));
  // Eventos do mapa sem ficha ligada: o nome vem da ficha de evento mais parecida
  let eventosLigados = false;
  function ligarEventos() {
    if (eventosLigados) return;
    eventosLigados = true;
    const evEntries = DATA.entries.filter((e) => e.cat === 'Eventos aleatórios').map((e) => [e, ws(`${e.nameEN || ''} ${e.searchAlias || ''}`)]);
    for (const p of PINS) {
      if (p.kind !== 'event' || guideByPin.get(p.id) || (window.LEONIDA_EVENTOS_PT || {})[p.name]) continue;
      const pw = ws(p.name); if (!pw.size) continue;
      let best = null, bs = 0;
      for (const [e, ew] of evEntries) { let n = 0; for (const w of pw) if (ew.has(w)) n++; const sc = n / pw.size; if (sc > bs) { bs = sc; best = e; } }
      if (best && bs >= 0.6) fromEntries.set(nk(p.name), best.title);
    }
  }
  /* Memória pronta (pronto.js): nome original -> nome em português, já calculado pela ferramenta
     ferramentas/gerar-pronto.py. Nome que não estiver nela é traduzido aqui, como antes. */
  const semPronto = /[?&]semPronto\b/.test(location.search);
  const PRONTO = (!semPronto && window.LEONIDA_PRONTO && window.LEONIDA_PRONTO.nomes) || null;
  const temPronto = (n) => PRONTO && Object.prototype.hasOwnProperty.call(PRONTO, n);
  const calculados = semPronto ? (window.__leonidaNomesCalculados = {}) : null;
  const usarNome = (p, pt) => { if (pt && pt !== p.name) { p.namePT = pt; p.searchText = (p.searchText || '') + ' ' + norm(pt); } };
  for (const p of PINS) {
    if (p.nameOrig === undefined) p.nameOrig = p.name;
    if (temPronto(p.name)) { usarNome(p, PRONTO[p.name]); continue; }
    ligarEventos();
    const pt = traduzir(p.name);
    if (calculados) calculados[p.name] = pt && pt !== p.name ? pt : '';
    usarNome(p, pt);
  }
  window.leonidaTraduzirNome = (nome) => { if (temPronto(nome)) return PRONTO[nome] || nome; ligarEventos(); return traduzir(nome); };
  const prevLabel = pointLabel;
  window.pointLabel = pointLabel = function (p) {
    const e = guideByPin.get(p.id);
    return e?.title || p.namePT || prevLabel(p);
  };

  /* 3. Nomes de fichas que ainda estavam em inglês */
  const TITULOS = {
    'Race Against Yago': 'Corrida contra o Yago', "Yasmani's Jewelry Jobs": 'Roubos a joalherias do Yasmani', 'The Guardia Brothers': 'Irmãos Guardia',
    'North Atlantic Swordfish': 'Espadarte', 'Drumboyz': 'Reduto de gangue (nome não confirmado no jogo)', 'Mountain bike': 'Mountain bike',
    'Pry Bar': 'Pé de cabra', 'Snap Gun': 'Pistola de gazua', 'Black Drum': 'Corvina-preta',
  };
  for (const e of DATA.entries) {
    if (TITULOS[e.title]) { e.nameEN = e.nameEN || e.title; e.title = TITULOS[e.title]; }
    else if (/^Pool - /.test(e.title)) { e.nameEN = e.nameEN || e.title; e.title = e.title.replace(/^Pool - /, 'Sinuca — '); }
  }

  /* 4. Ícone de cada gangue nas operações criminosas do mapa */
  const GANGS = [
    ['kingfishers', 'Kingfishers', 'KF', '#1fa6a0', /kingfisher/i], ['kolt', 'Kolt & Associates', 'KA', '#2f6fdb', /kolt/i],
    ['m7', 'M7', 'M7', '#d62839', /\bM7\b/], ['polilla', 'La Polilla Negra', 'LPN', '#7b2cbf', /polilla/i],
    ['finalchapter', 'Final Chapter', 'FC', '#f77f00', /final chapter|hog stars|irons building|farm fix|biker/i],
    ['san4san', 'San4San', 'S4S', '#2a9d50', /san4san|sound4sound|janjak/i], ['ptt', 'PTT Youngin$', 'PTT', '#e9c46a', /ptt|kamar devon/i],
    ['guardia', 'Irmãos Guardia', 'IG', '#8d1d2c', /guardia|saber shipping/i], ['outros', 'Outros criminosos', '?', '#6c757d', /./],
  ];
  window.LEONIDA_GANGUES_ICONES = GANGS.map(([slug, nome, sigla, cor]) => ({ slug, nome, sigla, cor, arquivo: `icons/gangues/${slug}.png` }));
  const badge = (sigla, cor) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="${cor}" stroke="#fff" stroke-width="4"/><text x="32" y="${sigla.length > 2 ? 38 : 40}" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-size="${sigla.length > 2 ? 17 : 22}" fill="#fff" text-anchor="middle">${sigla.replace('&', '&amp;')}</text></svg>`)}`;
  const gangOf = (p) => {
    const e = guideByPin.get(p.id);
    const txt = [e?.raceGroup, e?.facts?.Gangue, p.name, p.description].filter(Boolean).join(' ');
    return GANGS.find((g) => g[4].test(txt)) || GANGS[GANGS.length - 1];
  };
  // Logo próprio: se existir icons/gangues/<nome>.png, ele substitui o selo com a sigla
  const temLogo = new Set();
  for (const [slug] of GANGS) {
    const im = new Image();
    im.onload = () => { temLogo.add(slug); try { if (typeof mapView !== 'undefined' && mapView) redrawMarkers(); } catch (_) { /* mapa fechado */ } };
    im.src = `icons/gangues/${slug}.png`;
  }
  if (typeof mapIcons !== 'undefined') {
    for (const [slug, nome, sigla, cor] of GANGS) {
      const base = mapIcons[mapIconByKind?.gang || 'event'] || ['Operações criminosas', cor];
      mapIcons[`gang-${slug}`] = ['Operações criminosas', cor, ...(base.slice(2) || [])];
    }
    for (const p of PINS) if (p.kind === 'gang') { const g = gangOf(p); p.gang = g[1]; p.mapIconKey = `gang-${g[0]}`; }
    const prevMarkup = mapIconMarkup;
    window.mapIconMarkup = mapIconMarkup = function (key, completed = false) {
      const g = typeof key === 'string' && key.startsWith('gang-') && GANGS.find((x) => `gang-${x[0]}` === key);
      if (!g) return prevMarkup(key, completed);
      const src = temLogo.has(g[0]) ? `icons/gangues/${g[0]}.png` : badge(g[2], g[3]);
      return `<span class="atlas-symbol v2-gang-pin" data-map-icon="${key}" style="--symbol-accent:${g[3]}" aria-hidden="true"><img alt="" src="${src}">${completed ? '<span class="atlas-checked">✓</span>' : ''}</span>`;
    };
    if (typeof mapIconImage === 'function') {
      const prevImg = mapIconImage;
      window.mapIconImage = mapIconImage = function (key) {
        const g = typeof key === 'string' && key.startsWith('gang-') && GANGS.find((x) => `gang-${x[0]}` === key);
        return g ? badge(g[2], g[3]) : prevImg(key);
      };
    }
  }
})();
