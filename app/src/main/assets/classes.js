/* Guia de Leonida — a Lista organizada como os menus do jogo.
   Veículos pelas classes do jogo (com Serviço e Distintos em subclasses), armas sem a classe repetida no nome,
   Colecionáveis (Cartas, Locais de WAiNK, Arte de rua, Murais 1010, Exploração) e Crime e dinheiro.
   O mesmo carro nas listas do Randy, do Moses, do Wyman e na classe dele fica marcado junto.
   Nada aqui muda os ids das fichas: o progresso salvo continua valendo. */
(function () {
  'use strict';
  if (typeof DATA === 'undefined') return;
  const byId = new Map(DATA.entries.map((e) => [e.id, e]));
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  /* Ordem dos tipos dentro de cada seção da Lista (o resto vem depois, em ordem alfabética) */
  const ORDEM = {};
  let n = 0;
  const ordem = (...nomes) => { for (const x of nomes) ORDEM[x] = n++; };
  window.LEONIDA_ORDEM_TIPOS = ORDEM;

  // Uma ficha num tipo da Lista: com grupo (subclasse) ou numa lista direta
  function tipo(e, nome, grupo, ordemGrupo, tema) {
    e.listaTipo = nome;
    if (tema) e.listaTema = tema;
    if (grupo) {
      e.wreck = grupo; e.wreckOrder = ordemGrupo; e.wreckLabel = 'grupos'; e.listaPlana = false;
    } else {
      delete e.wreck; delete e.wreckOrder; delete e.wreckLabel; e.listaPlana = true;
    }
  }

  /* ================= Coleções da Lista feitas a partir dos pontos do mapa ================= */
  // As fichas antigas destas coleções vinham de outra fonte, sem posição: não davam para ligar ao ponto certo.
  // Agora cada ponto do mapa é uma ficha (marcar uma marca o outro). Quem já tinha marcado fichas antigas
  // fica com a mesma quantidade marcada em cada bairro (só na primeira vez que abre esta versão).
  if (typeof cartography !== 'undefined' && cartography && typeof guideByPin !== 'undefined' && typeof pinByGuide !== 'undefined') {
    const CHAVE_MIG = 'leonida-colecoes-mapa-v1';
    let migradas = {};
    try { migradas = JSON.parse(localStorage.getItem(CHAVE_MIG) || '{}') || {}; } catch (_) { migradas = {}; }
    const semPrefixo = (n) => String(n || '').replace(/^.*?\bsafe\b\s*[-:–]\s*/i, '').replace(/\s*\(.*?\)\s*/g, ' ').trim();
    // conjunto da obra pelo nome em inglês do ponto, quando o mapa do Jean não traz
    const AHOL_EN = [[/armchair/i, 'Poltronas'], [/mattress/i, 'Colchões'], [/wheel/i, 'Aros'], [/tire/i, 'Pneus'], [/chair/i, 'Cadeiras'], [/pallet/i, 'Paletes'],
      [/bucket/i, 'Baldes'], [/container/i, 'Recipientes'], [/cone/i, 'Cones'], [/fridge|refrigerator/i, 'Geladeiras'], [/\btv/i, 'TVs']];
    const conjuntoAhol = (n) => { const c = AHOL_EN.find(([re]) => re.test(n)); return c ? `Geografias do Lixo - ${c[1]}` : 'Arte de rua do Ahol'; };
    const COLECOES = [
      ['Meteoritos', (p) => p.kind === 'meteorite', () => 'Meteorito'],
      ['Flamingos de cocaína', (p) => p.kind === 'flamingo', () => 'Flamingo de cocaína'],
      ['Dobrões de ouro', (p) => p.kind === 'doubloon', () => 'Dobrão de ouro'],
      ['Contêineres da Scoop', (p) => p.kind === 'scoop', (p) => (p.grupoJeanCol === 'native_scoop_crates' || /\b(box|crate)\b/i.test(p.name) ? 'Caixa da Scoop' : 'Contêiner da Scoop')],
      ['Caixas de saque amarelas', (p) => p.kind === 'loot' && p.lootTipo !== 'telefone', () => 'Caixa de saque amarela'],
      ['Telefones públicos amarelos', (p) => p.kind === 'loot' && p.lootTipo === 'telefone', () => 'Telefone público amarelo'],
      ['Arte de rua do Ahol', (p) => p.kind === 'streetart', (p) => p.nomeJean || conjuntoAhol(p.name)],
      ['Relógios de luxo', (p) => p.kind === 'watch', (p) => p.nomeJean || 'Relógio de luxo'],
      ['Cofres', (p) => p.kind === 'safe', (p) => `Cofre: ${semPrefixo(p.namePT || p.name) || 'cofre'}`],
    ];
    const hoodDe = (e) => e.hood || ((/:\s*([^·]+?)\s*(·.*)?$/.exec(e.title) || [])[1] || '').trim();
    const nn = (s) => norm(s).replace(/[^a-z0-9]+/g, ' ').trim();
    const removidas = new Set();
    for (const [cat, eh, rotulo] of COLECOES) {
      const pins = cartography.pins.filter(eh);
      if (!pins.length) continue;
      // ponto preso por engano a uma ficha de metas, dicas ou trapaças fica livre para virar ficha da coleção
      for (const p of pins) { const g = guideByPin.get(p.id); if (g && /^(Metas|Dicas|Cheats)/.test(g.cat || '')) { guideByPin.delete(p.id); if (pinByGuide.get(g.id) === p) pinByGuide.delete(g.id); } }
      const antigas = DATA.entries.filter((e) => e.cat === cat);
      const fica = new Set();
      // fichas antigas que já estão ligadas a um ponto desta coleção (ou têm o mesmo nome do ponto) continuam
      const porNomeP = new Map();
      for (const p of pins) if (!guideByPin.get(p.id)) { const k = nn(p.name); (porNomeP.get(k) || porNomeP.set(k, []).get(k)).push(p); }
      for (const e of antigas) {
        const p = pinByGuide.get(e.id);
        if (p && eh(p) && guideByPin.get(p.id) === e) { fica.add(e.id); continue; }
        const l = e.mapAlias && porNomeP.get(nn(e.mapAlias));
        if (l && l.length === 1 && !guideByPin.get(l[0].id)) { guideByPin.set(l[0].id, e); pinByGuide.set(e.id, l[0]); fica.add(e.id); porNomeP.delete(nn(e.mapAlias)); }
      }
      const sai = antigas.filter((e) => !fica.has(e.id));
      // quantas estavam marcadas em cada bairro (para passar às novas)
      const marcadas = new Map(), condadoDe = new Map();
      for (const e of sai) if (isDone(e)) { const h = hoodDe(e) || '?'; marcadas.set(h, (marcadas.get(h) || 0) + 1); condadoDe.set(h, e.county || ''); }
      for (const e of sai) removidas.add(e.id);
      // uma ficha nova para cada ponto ainda sem ficha
      const novas = [];
      for (const p of pins) {
        if (guideByPin.get(p.id)) continue;
        const id = 'pm-' + p.id;
        if (byId.has(id)) continue;
        const texto = [p.dicaJean, p.descPT].filter(Boolean);
        const e = {
          id, title: rotulo(p), cat, catOrig: cat, chapter: 0, where: p.hood || '', region: p.county || '', source: 'mapa', reward: '', how: '',
          alert: '', unlock: '', target: 0, kind: 'extra', edition: 'Base', code: '', order: 1000, prep: '', certainty: 'Documentado', detail: '',
          revised: true, success: '', group: 'completar', catalogType: 'collectible', hood: p.hood || '', county: p.county || '', pinId: p.id,
          steps: (texto.length ? [...new Set(texto)] : ['Vá ao ponto marcado no mapa.']).map((text, i) => ({ id: `p${i + 1}`, text })),
          searchAlias: `${p.name} ${p.nomeJean || ''} ${p.hood || ''}`, facts: {},
        };
        novas.push(e);
        guideByPin.set(p.id, e);
        pinByGuide.set(id, p);
      }
      // nomes: "Meteorito: Key Lento · 3 de 22"
      const grupos = new Map();
      for (const e of novas) { const k = `${e.title}|${e.hood}`; (grupos.get(k) || grupos.set(k, []).get(k)).push(e); }
      for (const l of grupos.values()) {
        l.sort((a, b) => a.id.localeCompare(b.id));
        const w = String(l.length).length;
        l.forEach((e, i) => { e.title = `${e.title}${cat === 'Arte de rua do Ahol' ? ' ·' : ':'} ${e.hood || 'Leonida'}${l.length > 1 ? ` · ${String(i + 1).padStart(w, '0')} de ${l.length}` : ''}`; });
      }
      for (const e of novas) { DATA.entries.push(e); byId.set(e.id, e); }
      // progresso antigo: uma vez só
      if (!migradas[cat] && marcadas.size) {
        const livres = (h) => novas.filter((e) => (e.hood || '?') === h && !isDone(e));
        const marca = (e) => { state[e.id] = { ...(state[e.id] || {}), done: true }; };
        const sobras = [];
        for (const [h, n] of marcadas) {
          const l = livres(h);
          for (let i = 0; i < n; i++) { if (l[i]) marca(l[i]); else sobras.push(condadoDe.get(h)); }
        }
        // o que não achou o bairro vai para o mesmo condado; se nem assim, para qualquer uma da coleção
        for (const c of sobras) {
          const e = novas.find((x) => !isDone(x) && c && x.county === c) || novas.find((x) => !isDone(x));
          if (e) marca(e);
        }
      }
      // pontos que saíram (repetidos ou fora do lugar) passam a marcação da ficha para o ponto que ficou
      if (!migradas[cat]) {
        const junt = (window.LEONIDA_CARTOGRAPHY && window.LEONIDA_CARTOGRAPHY.juntados) || {};
        for (const [a, b] of Object.entries(junt)) {
          const de = state['pm-' + a], para = byId.get('pm-' + b);
          if (de && de.done && para && para.cat === cat && !isDone(para)) state[para.id] = { ...(state[para.id] || {}), done: true };
        }
      }
      migradas[cat] = 1;
    }
    for (let i = DATA.entries.length - 1; i >= 0; i--) if (removidas.has(DATA.entries[i].id)) DATA.entries.splice(i, 1);
    for (const id of removidas) { byId.delete(id); pinByGuide.delete(id); }
    try { localStorage.setItem(CHAVE_MIG, JSON.stringify(migradas)); } catch (_) { /* sem armazenamento */ }
    try { if (typeof save === 'function') save(); } catch (_) { /* salva na próxima marcação */ }
    // meteorito com dois lugares possíveis (o mapa do Jean marca os dois): uma ficha só, com os dois pontos
    for (const [a, b] of [['meteorite-233', 'meteorite-232']]) {
      const ea = byId.get('pm-' + a), eb = guideByPin.get(b), pa = cartography.pins.find((x) => x.id === a);
      if (!ea || !eb || !pa || ea === eb) continue;
      if (isDone(ea) && !isDone(eb)) state[eb.id] = { ...(state[eb.id] || {}), done: true };
      const i = DATA.entries.indexOf(ea); if (i >= 0) DATA.entries.splice(i, 1);
      byId.delete(ea.id); pinByGuide.delete(ea.id); guideByPin.set(a, eb);
      eb.steps = [...(eb.steps || []), { id: 'p-alt', text: 'Este fragmento aparece em um de dois lugares: os dois estão no mapa; basta achar um.' }];
    }
    window.LEONIDA_COLECOES_DO_MAPA = removidas;
  }

  /* ================= Veículos ================= */
  const CLASSES = ['Cupê', 'Potente', 'Off-road', 'Picape', 'Sedã', 'Esportivo', 'Supercarros', 'SUVs', 'Vans', 'Motos e outros', 'Veículos aquáticos', 'Aeronaves', 'Serviço', 'Distintos'];
  ordem(...CLASSES, 'Lista de desejos do Randy', 'Veículos para o Moses');
  const DIRETA = { 'Cupê': 'Cupê', Muscle: 'Potente', 'Off-road': 'Off-road', Picape: 'Picape', 'Sedã': 'Sedã', Esportivo: 'Esportivo', Super: 'Supercarros', SUV: 'SUVs', Van: 'Vans' };
  const MOTOS = { Superbike: 'Motos', 'Moto esportiva': 'Motos', Chopper: 'Motos', 'Moto de trilha': 'Motos', Scooter: 'Scooters', Quadriciclo: 'Quadriciclos', Bicicleta: 'Bicicletas' };
  const AGUA = { 'Barco motorizado': 'Barcos', 'Barco de rio': 'Barcos de rio', 'Jet ski': 'Jet skis', 'Veículos aquáticos': 'Caiaques e outros', Lancha: 'Lanchas', Traineira: 'Traineiras', Iate: 'Iates' };
  const AR = { 'Helicóptero': 'Helicópteros', 'Avião': 'Aviões', Jato: 'Jatos' };
  const SERVICO = ['Caminhões', 'Utilitários', 'Emergência', 'Militares', 'Industriais', 'Transporte'];
  const SERV = { Caminhões: 'Caminhões', Utilitário: 'Utilitários', 'Veículos de emergência': 'Emergência', Militar: 'Militares', 'Veículos industriais': 'Industriais', 'Veículos de transporte': 'Transporte' };
  const classeDe = (e) => (e.facts || {}).Classe || '';

  // Carros que só existiam nas listas do Randy e do Moses ganham a ficha do modelo na classe deles
  const NOVOS = [
    ['vmod-karin-futo-85', 'Karin Futo (1985)', 'Cupê', 'gta-poi-ajzws1g9'],
    ['vmod-ascot-paragon', 'Ascot Paragon', 'Cupê', 'gta-poi-a3hxq38g'],
    ['vmod-declasse-vamos-74', 'Declasse Vamos (1974)', 'Muscle', 'gta-poi-dgwj8fhd'],
    ['vmod-bravado-gauntlet-hellfire', 'Bravado Gauntlet Hellfire', 'Muscle', 'gta-poi-r4t46e0v'],
    ['vmod-bf-bandito-77', 'BF Bandito (1977)', 'Off-road', 'gta-poi-d17gps5z'],
    ['vmod-declasse-yosemite-1500', 'Declasse Yosemite 1500', 'Picape', 'gta-poi-b0v8gy95'],
    ['vmod-bravado-banshee', 'Bravado Banshee', 'Esportivo', 'gta-poi-gdyeg1mf'],
    ['vmod-invetero-coquette-d10', 'Invetero Coquette D10', 'Esportivo', 'gta-poi-k14cmdg8'],
    ['vmod-piccia-furia', 'Piccia Furia', 'Super', 'gta-poi-gfdz46wm'],
    ['vmod-pegassi-infernus-96', 'Pegassi Infernus (1996)', 'Super', 'gta-poi-xen1zxjb'],
    ['vmod-pegassi-tempesta', 'Pegassi Tempesta', 'Super', 'gta-poi-ztmt87bh'],
    ['vmod-pegassi-vitello', 'Pegassi Vitello', 'Super', 'gta-poi-yqsrexck'],
    ['vmod-granforma-zorrusso', 'Granforma Zorrusso', 'Super', 'gta-poi-btz2cfjv'],
    ['vmod-canis-crawler-82', 'Canis Crawler (1982)', 'SUV', 'gta-poi-wxw0xgrm'],
    ['vmod-annis-hellion-95', 'Annis Hellion (1995)', 'SUV', 'gta-poi-erctcy1y'],
    ['vmod-western-nightblade', 'Western Nightblade', 'Chopper', 'gta-poi-f6k20812'],
    ['vmod-vapid-taxi', 'Vapid Taxi (táxi)', 'Veículos de transporte', ''],
  ];
  const PEDIDO = /^(Pedido|Pagamento|Personagem|Entregar em|Acesso|Segurança|Rastreador|Edição|Projeto|Carcaça)$/;
  const GRUPOS = [];
  for (const [id, title, classe, pedidoId] of NOVOS) {
    if (byId.has(id)) continue;
    const ped = pedidoId ? byId.get(pedidoId) : null;
    const facts = { Classe: classe };
    for (const [k, v] of Object.entries((ped && ped.facts) || {})) if (!PEDIDO.test(k) && k !== 'Classe') facts[k] = v;
    const quem = ped ? (ped.cat === 'Veículos para o Moses' ? 'do Moses' : 'do Randy') : '';
    const e = {
      id, title, cat: 'Veículos', catOrig: 'Veículos', chapter: 0, where: '', region: 'Leonida / várias regiões', source: 'gta-cars',
      reward: '', how: '', alert: '', unlock: '', target: 0, kind: 'extra', edition: 'Base', code: '', order: 1000, prep: '',
      certainty: 'Documentado', detail: classe, revised: true, success: '', group: 'completar', facts,
      steps: [
        { id: 's01', text: 'Ache um exemplar e escaneie com o WAiNK para registrar o modelo.' },
        ped ? { id: 's02', text: `É o mesmo carro do pedido ${quem} (“${ped.title}”): marcar aqui marca lá, e marcar lá marca aqui.` }
          : { id: 's02', text: 'Os táxis rodam pela cidade toda, em vários modelos. Escaneie um com o WAiNK.' },
      ],
      searchAlias: `${title} ${ped ? ped.title : 'taxi táxi'}`,
      referenceURL: ped && ped.referenceURL, vehiclePhoto: ped && ped.vehiclePhoto,
    };
    DATA.entries.push(e);
    byId.set(id, e);
    if (ped) GRUPOS.push([id, pedidoId]);
  }

  for (const e of DATA.entries) {
    if (e.cat !== 'Veículos') continue;
    const c = classeDe(e);
    e.listaSub = '';
    if (DIRETA[c]) tipo(e, DIRETA[c]);
    else if (MOTOS[c]) { tipo(e, 'Motos e outros'); e.listaSub = MOTOS[c]; }
    else if (AGUA[c]) { tipo(e, 'Veículos aquáticos'); e.listaSub = AGUA[c]; }
    else if (AR[c]) { tipo(e, 'Aeronaves'); e.listaSub = AR[c]; }
    else if (SERV[c]) tipo(e, 'Serviço', SERV[c], SERVICO.indexOf(SERV[c]));
    else tipo(e, 'Distintos', 'Outros distintos', 99);
  }

  /* Distintos (os antigos “Veículos de destaque”), pela série do jogo */
  const SERIES = ['Ultraluxuosos', 'Corrida de rua', 'Stock car', 'Motos de corrida', 'Corrida de demolição', 'Lamaceiros', 'Donks', 'Lowriders',
    'Hot rods', 'Poderosos e turbinados', 'Retrôs', 'Todos os terrenos', 'Famosos da DriveShaft', 'Choppers', 'Promocionais', 'Ostentação',
    'Poder rosa', 'Patriotas', 'Estilo do pântano', 'Homem de Leônida', 'Belas artes', 'Lei e ordem', 'Sede de fama', 'Pedaladas potentes', 'Saudosistas'];
  const serieNome = new Map(SERIES.map((s) => [norm(s), s]));
  const base = (t) => String(t).replace(/\s*·\s*\d+\s*de\s*\d+\s*$/, '').trim();
  const dist = DATA.entries.filter((e) => e.cat === 'Veículos de destaque');
  const seriePorBase = new Map();
  for (const e of dist) { const s = (e.facts || {})['Série']; if (s) seriePorBase.set(base(e.title), s); }
  for (const e of dist) {
    const s = (e.facts || {})['Série'] || seriePorBase.get(base(e.title)) || '';
    const nome = serieNome.get(norm(s)) || (s ? s : 'Outros distintos');
    if (s && !(e.facts || {})['Série']) e.facts = { ...(e.facts || {}), 'Série': nome };
    tipo(e, 'Distintos', nome, SERIES.includes(nome) ? SERIES.indexOf(nome) : 99);
  }

  /* O mesmo carro em mais de uma lista: Randy e Moses ↔ modelo da classe */
  const chave = (t) => {
    let s = norm(t);
    const m4 = /\((?:19|20)(\d\d)\)/.exec(s), m2 = /[’'‘](\d\d)\b/.exec(s);
    const ano = m4 ? m4[1] : m2 ? m2[1] : '';
    s = s.replace(/[“"].*?[”"]/g, ' ').replace(/\(.*?\)/g, ' ').replace(/[’'‘]\d\d\b/g, ' ').replace(/\s—.*$/, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
    return [s, ano];
  };
  const modelos = new Map();
  for (const e of DATA.entries) {
    if (e.cat !== 'Veículos') continue;
    const [nome, ano] = chave(e.title);
    (modelos.get(nome) || modelos.set(nome, []).get(nome)).push([e, ano]);
  }
  const ligados = new Set(GRUPOS.flat());
  for (const e of DATA.entries) {
    if ((e.cat !== 'Lista de desejos do Randy' && e.cat !== 'Veículos para o Moses') || ligados.has(e.id) || e.target > 0) continue;
    const [nome, ano] = chave(e.title);
    const l = modelos.get(nome) || [];
    const certo = l.filter(([, a]) => a === ano);
    const m = certo.length === 1 ? certo[0][0] : (!ano && l.length === 1 ? l[0][0] : null);
    if (m) { GRUPOS.push([m.id, e.id]); ligados.add(e.id); }
  }
  // Wyman: o carro restaurado conta como o modelo; o Deviant é o mesmo carro
  const PROJETO = { Transgressor: 'Sirius Transgressor (1967)', Riata: 'Vapid Riata (1970)', 'Mamba GT': 'Declasse Mamba GT (1964)', 'Kit Car': 'Reynolds Kit Car' };
  const porTitulo = new Map(DATA.entries.filter((e) => e.cat === 'Veículos').map((e) => [e.title, e]));
  const UM_LADO = [];
  for (const [proj, titulo] of Object.entries(PROJETO)) {
    const alvo = porTitulo.get(titulo);
    const pecas = DATA.entries.filter((e) => e.cat === 'Ache carros para o Wyman' && new RegExp(`· ${proj}$`).test((e.facts || {}).Projeto || ''));
    if (alvo && pecas.length) UM_LADO.push([pecas.map((e) => e.id), alvo.id]);
    if (alvo) alvo.steps = [...(alvo.steps || []).filter((s) => s.id !== 'wy'), { id: 'wy', text: `O Wyman restaura este modelo: quando você marca todas as carcaças do projeto ${proj}, esta ficha é marcada junto.` }];
  }
  if (byId.has('x-wyman-deviant') && porTitulo.get('Schyster Deviant (1972)')) GRUPOS.push([porTitulo.get('Schyster Deviant (1972)').id, 'x-wyman-deviant']);

  // Marca junto: ao abrir (o que já estava marcado em uma passa para as outras) e a cada marcação
  const feito = (id) => { const e = byId.get(id); return Boolean(e && isDone(e)); };
  const antes = new Map();
  const foto = () => {
    for (const g of GRUPOS) for (const id of g) antes.set(id, feito(id));
    for (const [l] of UM_LADO) antes.set(l.join(','), l.every(feito));
  };
  const marcar = (id, v) => { if (byId.has(id) && feito(id) !== v) state[id] = { ...(state[id] || {}), done: v }; };
  function sincronizar(abrindo) {
    for (const g of GRUPOS) {
      if (abrindo) { if (g.some(feito)) for (const id of g) marcar(id, true); continue; }
      const mudou = g.find((id) => feito(id) !== antes.get(id));
      if (mudou) { const v = feito(mudou); for (const id of g) marcar(id, v); }
    }
    for (const [l, alvo] of UM_LADO) {
      const todas = l.every(feito);
      if (todas && (abrindo || !antes.get(l.join(',')))) marcar(alvo, true);
    }
    foto();
  }
  window.LEONIDA_VEICULOS_IGUAIS = GRUPOS;
  try {
    sincronizar(true);
    if (typeof save === 'function') {
      const prev = save;
      window.save = save = function () { sincronizar(false); return prev.apply(this, arguments); };
      prev();
    }
  } catch (err) { /* sem progresso salvo ainda */ }

  /* ================= Armas ================= */
  const ARMAS = ['Pistola', 'Revólver', 'Submetralhadora', 'Escopeta', 'Fuzil de assalto', 'Fuzil tático', 'Fuzil de caça menor', 'Fuzil de precisão', 'Metralhadora', 'Lançador', 'Arma branca', 'Explosivo'];
  const PREFIXO = /^(Pistola|Revólver|Submetralhadora|Escopeta|Fuzil de assalto|Fuzil de caça menor|Fuzil de precisão|Fuzil tático|Fuzil)\s+/;
  for (const e of DATA.entries) {
    if (e.cat !== 'Armas comuns' && e.cat !== 'Armas únicas') continue;
    if (e.id === 'lpg-weapons-hobo-marabunta-grande') e.facts = { ...(e.facts || {}), Classe: 'Escopeta' };
    let c = classeDe(e) || 'Outros';
    if (c === 'Corpo a corpo') { c = 'Arma branca'; e.facts = { ...(e.facts || {}), Classe: c }; }
    const antigo = e.title;
    if (/^Metralhadora leve 6 /.test(e.title)) e.title = e.title.replace(/^Metralhadora leve 6 /, 'LMG 6 ');
    else e.title = e.title.replace(PREFIXO, '');
    if (e.title !== antigo) e.searchAlias = `${e.searchAlias || ''} ${antigo}`;
    e.wreck = c; e.wreckOrder = ARMAS.includes(c) ? ARMAS.indexOf(c) : 99; e.wreckLabel = 'tipos'; e.listaPlana = false;
  }

  /* ================= Colecionáveis ================= */
  ordem('Cartas colecionáveis', 'Cartas colecionáveis — conjuntos', 'Locais de WAiNK', 'Arte de rua do Ahol', 'Arte de rua do Ahol — conjuntos', 'Murais 1010', 'Exploração');
  // Cartas: um tipo só, com as coleções dentro
  const colecoes = [];
  for (const e of DATA.entries) {
    if (e.cat !== 'Cartas colecionáveis') continue;
    const m = /^([^:]{3,40}):/.exec(e.title);
    const col = m ? m[1].trim() : 'Outras cartas';
    if (!colecoes.includes(col)) colecoes.push(col);
    tipo(e, 'Cartas colecionáveis', col, 0, 'colecionaveis');
  }
  colecoes.sort((a, b) => a.localeCompare(b, 'pt-BR'));
  for (const e of DATA.entries) if (e.listaTipo === 'Cartas colecionáveis') e.wreckOrder = colecoes.indexOf(e.wreck);

  // Locais de WAiNK: as fichas sem ponto ganham o ponto certo, e os pontos do Jean sem ficha viram fichas
  if (typeof cartography !== 'undefined' && cartography && typeof guideByPin !== 'undefined' && typeof pinByGuide !== 'undefined') {
    const pinW = new Map(cartography.pins.filter((p) => p.kind === 'waink').map((p) => [p.id, p]));
    const liga = (eid, pid) => {
      const e = byId.get(eid), p = pinW.get(pid);
      if (!e || !p || guideByPin.get(pid) || pinByGuide.get(eid)) return;
      guideByPin.set(pid, e); pinByGuide.set(eid, p); e.pinId = pid;
      if (p.hood) { e.hood = p.hood; e.where = p.hood; e.county = p.county || e.county; }
    };
    liga('gta-poi-a8cjxr4w', 'waink-landmark-020'); // Amigos da Liberdade da IAA
    liga('gta-poi-rsq8xbkt', 'waink-sculpture-021'); // estátua do centro de visitantes dos Grassrivers
    liga('gta-poi-nf0hn9n6', 'waink-curiosity-062'); // outdoors do Peewee's
    liga('gta-poi-hb7dam3b', 'waink-curiosity-063');
    liga('gta-poi-f7tnzqqj', 'waink-curiosity-064');
    liga('gta-poi-fjvndd7b', 'waink-curiosity-065');
    // Marcas Sem Descarga: a trilha de bueiros de Ocean Beach (1 a 10, a marca no chão e o QG) e as 4 de Washington Beach
    ['xnwz6fcd', 'dgpq1drj', 'hn7xrsbt', 'b2evg6na', 'g0d18vat', 'zax7tn7g', 'vv4ehmnm', 'gqpkjejx', 'h5y34f6y', 'ggpr6bsw']
      .forEach((id, i) => liga('gta-poi-' + id, ['049', '050', '051', '052', '053', '054', '055', '056', '046', '059'].map((n) => 'waink-curiosity-' + n)[i]));
    ['hnm9nxcz', 'bb98y4yr', 'k8xhcjam', 'sj8jb0m6'].forEach((id, i) => liga('gta-poi-' + id, ['057', '058', '060', '066'].map((n) => 'waink-curiosity-' + n)[i]));
    // os outdoors do Peewee's vinham repetidos de outra lista: o que estava marcado passa para a ficha que ficou
    const IGUAIS = { e0525: 'gta-poi-nf0hn9n6', e0526: 'gta-poi-hb7dam3b', e0527: 'gta-poi-fjvndd7b', e0528: 'gta-poi-f7tnzqqj' };
    for (const [de, para] of Object.entries(IGUAIS)) {
      const e = byId.get(de), alvo = byId.get(para);
      if (!e || !alvo) continue;
      if (isDone(e) && !isDone(alvo)) state[para] = { ...(state[para] || {}), done: true };
      const i = DATA.entries.indexOf(e); if (i >= 0) DATA.entries.splice(i, 1);
      byId.delete(de);
    }
    if (window.LEONIDA_FUNDIDAS) Object.assign(window.LEONIDA_FUNDIDAS, IGUAIS);
    const NOMES = {
      'waink-curiosity-038': 'QR Code que começa uma missão', 'waink-curiosity-039': 'Dolores, a cobra',
      'waink-curiosity-040': 'QR Code do The Thirsty Wolf', 'waink-curiosity-041': 'QR Code “Stop! Don’t Flush” (banheiro masculino)',
      'waink-curiosity-042': 'Revista Pout', 'waink-curiosity-043': 'QR Code: Truth Seeker',
      'waink-curiosity-044': 'QR Code #NoFlushers (banheiro feminino)', 'waink-curiosity-045': 'QR Code “Stop! Don’t Flush”',
      'waink-curiosity-047': 'Tatuagem do Cervo Zumbi', 'waink-curiosity-048': 'Cartaz #NoFlushers da igreja',
      'waink-curiosity-061': 'Frank’s Waffies', 'waink-curiosity-067': 'Gato pintado',
      'waink-curiosity-069': 'QR Code #NoFlushers (bloco de banheiros)', 'waink-curiosity-071': '#NoFlushers: sequência de missões',
      'waink-curiosity-072': 'Panfleto #NoFlushers (vaso sanitário)', 'waink-curiosity-073': 'Cartaz do The Vault',
    };
    for (const p of pinW.values()) {
      if (guideByPin.get(p.id)) continue;
      const id = 'pm-' + p.id;
      if (byId.has(id)) continue;
      const nome = NOMES[p.id] || p.namePT || p.name;
      const e = {
        id, title: `${nome} · ${p.hood || 'Leonida'}`, cat: 'WAiNK', catOrig: 'WAiNK', chapter: 0, where: p.hood || '', region: p.county || '', source: 'mapa',
        reward: '', how: '', alert: '', unlock: '', target: 0, kind: 'extra', edition: 'Base', code: '', order: 1000, prep: '', certainty: 'Documentado',
        detail: '', revised: true, success: '', group: 'completar', catalogType: 'collectible', hood: p.hood || '', county: p.county || '', pinId: p.id,
        steps: [p.descPT || 'Vá ao ponto marcado no mapa.', 'Escaneie com o WAiNK.'].filter((x, i, l) => l.indexOf(x) === i).map((text, i) => ({ id: `p${i + 1}`, text })),
        searchAlias: `${p.name} ${p.hood || ''} waink`, facts: {},
      };
      DATA.entries.push(e); byId.set(id, e); guideByPin.set(p.id, e); pinByGuide.set(id, p);
    }
  }

  // Locais de WAiNK, pelas abas do jogo
  const WAINK = ['Pontos de interesse', 'Curiosidades', 'Esculturas', 'Marcas Sem Descarga', 'Outdoors do Peewee’s'];
  for (const e of DATA.entries) {
    if (e.cat !== 'WAiNK') continue;
    const pin = (typeof pinByGuide !== 'undefined' && pinByGuide.get(e.id)) || null;
    const pid = pin ? pin.id : '';
    const t = norm(e.title);
    let g;
    if (/peewee/.test(t)) g = 4;
    else if (/sem descarga|no flusher/.test(t) && !/propriedade/.test(t)) g = 3;
    else if (/^waink-landmark/.test(pid)) g = 0;
    else if (/^waink-sculpture/.test(pid)) g = 2;
    else if (/^waink-curiosity/.test(pid)) g = 1;
    else if (/estatua|escultura|monumento|memorial/.test(t)) g = 2;
    else if (/farol|torre|estadio|arena|amigos da liberdade/.test(t)) g = 0;
    else g = 1;
    tipo(e, 'Locais de WAiNK', WAINK[g], g, 'colecionaveis');
  }

  // Arte de rua do Ahol e Murais 1010: tudo junto, sem divisão
  for (const e of DATA.entries) {
    if (e.cat === 'Arte de rua do Ahol') { tipo(e, 'Arte de rua do Ahol', null, 0, 'colecionaveis'); e.listaSub = e.hood || ''; }
    if (e.cat === 'Murais 1010' || e.cat === 'Murais') { tipo(e, 'Murais 1010', null, 0, 'colecionaveis'); e.listaSub = e.hood || ''; }
  }

  // Exploração, com as subclasses do jogo
  const EXP = ['Descobertas subaquáticas', 'Revistas, livros e gibis', 'Meditações', 'Flamingos de cocaína',
    'Playlists notáveis · The Sniper of La Perle', 'Playlists notáveis · Rádio The Vault', 'Playlists notáveis · outras',
    'Estilos descobertos · Revista do Jason', 'Estilos descobertos · Revista da Lucia', 'Estilos descobertos · Tatuagens de revista', 'Estilos descobertos · Relógios de luxo',
    'Carros do Wyman', 'Trocas de livros'];
  const exp = (e, g) => tipo(e, 'Exploração', EXP[g], g, 'colecionaveis');
  for (const e of DATA.entries) {
    const c = e.cat, f = e.facts || {};
    if (c === 'Descobertas subaquáticas') exp(e, 0);
    else if (c === 'Revistas' || c === 'Livros e revistas') exp(e, 1);
    else if (c === 'Meditação' || c === 'Locais de meditação') exp(e, 2);
    else if (c === 'Flamingos de cocaína') exp(e, 3);
    else if (c === 'Playlists exclusivas' || c === 'Música secreta') exp(e, /sniper/i.test(e.title) ? 4 : /vault/i.test(e.title) ? 5 : 6);
    else if (c === 'Revistas de estilo') exp(e, f.Tipo === 'Tatuagens' ? 9 : f.Personagem === 'Lucia' ? 8 : 7);
    else if (c === 'Relógios de luxo') exp(e, 10);
    else if (c === 'Ache carros para o Wyman') exp(e, 11);
    else if (c === 'Troca de livros') exp(e, 12);
  }

  /* ================= Um item, vários pontos (armas e veículos, como nos animais) ================= */
  // Cada ponto do mapa da mesma arma ou do mesmo modelo fica ligado à ficha: marcar a ficha marca todos os pontos
  if (typeof cartography !== 'undefined' && cartography && typeof guideByPin !== 'undefined') {
    const STOP = new Set(['pistol', 'pistols', 'rifle', 'assault', 'sniper', 'shotgun', 'smg', 'heavy', 'revolver', 'legendary', 'unique', 'variant',
      'longarm', 'the', 'and', 'de', 'do', 'da', 'dos', 'das', 'compact', 'edition', 'ultimate', 'pistola', 'fuzil', 'escopeta', 'submetralhadora', 'revolver']);
    const tk = (s) => norm(s).replace(/\(.*?\)/g, ' ').replace(/[’']s\b/g, '').match(/[a-z0-9]+/g) || [];
    const forma = (w) => (w.length > 3 && w.endsWith('s') && !/ss$/.test(w) ? w.slice(0, -1) : w);
    const toks = (s) => new Set(tk(s).filter((w) => !STOP.has(w)).map(forma));
    const novos = [];
    const ligar = (p, e) => {
      novos.push([p, e]);
      guideByPin.set(p.id, e);
      if (typeof pinByGuide !== 'undefined' && !pinByGuide.has(e.id)) pinByGuide.set(e.id, p);
    };
    const livres = (kind) => cartography.pins.filter((p) => p.kind === kind && !guideByPin.get(p.id));

    // Armas: a ficha cujo nome inteiro aparece no nome do ponto (a mais específica)
    const armas = DATA.entries.filter((e) => e.cat === 'Armas comuns' || e.cat === 'Armas únicas');
    const chavesArma = armas.map((e) => {
      const slug = e.id.replace(/^(gta-weapon|x-arma|x-unica|lpg-weapons)-/, '').replace(/-/g, ' ');
      return [e, [toks(e.title), toks(slug), e.nameEN ? toks(e.nameEN) : new Set()].filter((s) => s.size >= 2)];
    });
    const MAO = { 'unique-weapon-040': 'gta-weapon-russos-1922', 'weapon-spawn-006': 'lpg-weapons-hobo-marabunta-grande',
      'weapon-spawn-002': 'lpg-weapons-assassin-nipper-38', 'unique-weapon-041': 'gta-weapon-hunters-laird-350', 'weapon-spawn-016': 'gta-weapon-hunters-laird-350',
      'weapon-spawn-020': 'gta-weapon-black-eagle-import-m306-tmr', 'unique-weapon-070': 'gta-weapon-unpacked-comshot-12', 'weapon-spawn-012': 'x-arma-goodwin-comshot-12',
      'unique-weapon-063': 'gta-weapon-iron-oak-wcr1', 'weapon-spawn-003': 'gta-weapon-smuggler-gorse-425',
      'weapon-spawn-033': 'gta-weapon-buntosaurus-bat', 'weapon-spawn-048': 'gta-weapon-scrapper-vf5c' };
    const DICA_ARMA = {
      'gta-weapon-buntosaurus-bat': ['No campo de minigolfe abandonado Dino Golf, perto da SR-32 em Frogswater (Condado de Kelly): o taco fica ao lado da gaiola de tela vermelha.', 'Deposite-o no armário para conferir que ficou disponível.'],
      'gta-weapon-scrapper-vf5c': ['Durante a operação ilegal do La Cascara Motel, em Port Gellhorn: suba ao último andar, perto do cofre (código 6969), e recolha a submetralhadora.', 'Deposite-a no armário para conferir que ficou disponível.'],
    };
    for (const [id, passos] of Object.entries(DICA_ARMA)) { const e = byId.get(id); if (e) e.steps = passos.map((text, i) => ({ id: `s${i + 1}`, text })); }
    for (const p of livres('weapon')) {
      if (MAO[p.id] && byId.has(MAO[p.id])) { ligar(p, byId.get(MAO[p.id])); continue; }
      const tp = toks(p.name);
      let melhor = null, tam = 0, empate = false;
      for (const [e, ks] of chavesArma) for (const k of ks) {
        if (![...k].every((w) => tp.has(w))) continue;
        if (k.size > tam) { melhor = e; tam = k.size; empate = false; } else if (k.size === tam && e !== melhor) empate = true;
      }
      if (melhor && !empate) ligar(p, melhor);
    }

    // Veículos: o ponto com o nome do modelo (com ou sem o fabricante); o ano, quando os dois têm, precisa bater
    const ANO = /^(19|20)?\d\d$/;
    const semAno = (s) => [...s].filter((w) => !ANO.test(w));
    const anoDe = (t) => { const m = /\((?:19|20)(\d\d)\)/.exec(t) || /[’']\s?(\d\d)\b/.exec(t); return m ? m[1] : ''; };
    const porNome = new Map();
    const pos = (k, e, ano) => (porNome.get(k) || porNome.set(k, []).get(k)).push([e, ano]);
    for (const e of DATA.entries) {
      if (e.cat !== 'Veículos') continue;
      const w = semAno(toks(e.title)), ano = anoDe(e.title);
      if (w.length >= 2) { pos(w.join(' '), e, ano); pos(w.slice(1).join(' '), e, ano); }
    }
    for (const e of DATA.entries) {
      if (e.cat !== 'Veículos de destaque' || !e.mapAlias) continue;
      const w = semAno(toks(e.mapAlias));
      if (w.length >= 2) pos('d:' + w.join(' '), e, '');
    }
    for (const p of livres('vehicle')) {
      const nome = String(p.nameOrig || p.name || ''), w = semAno(toks(nome)).join(' '), ano = anoDe(nome);
      const l = (porNome.get('d:' + w) || []).concat(porNome.get(w) || []);
      const ok = [...new Map(l.filter(([, a]) => !a || !ano || a === ano).map(([e]) => [e.id, e])).values()];
      if (ok.length === 1) ligar(p, ok[0]);
    }
    // Quem já tinha marcado o ponto no mapa fica com a ficha marcada na Lista
    try {
      const achados = new Set((typeof mapProgress !== 'undefined' && mapProgress.found) || []);
      let mudou = false;
      const tirar = new Set();
      for (const [p, e] of novos) {
        if (!achados.has(p.id) || e.target > 0) continue;
        if (!isDone(e)) { state[e.id] = { ...(state[e.id] || {}), done: true }; mudou = true; }
        tirar.add(p.id); // a ficha passa a guardar a marcação deste ponto
      }
      if (tirar.size) { mapProgress.found = mapProgress.found.filter((id) => !tirar.has(id)); if (typeof saveMapProgress === 'function') saveMapProgress(); }
      if (mudou && typeof save === 'function') save();
    } catch (_) { /* sem progresso salvo */ }
    try { window.leonidaRedesenharAgora && window.leonidaRedesenharAgora(); } catch (_) { /* o mapa redesenha sozinho */ }
  }

  /* ================= Easter eggs do mapa do Jean ================= */
  if (typeof cartography !== 'undefined' && cartography && typeof guideByPin !== 'undefined') {
    const SEG = 'Segredos e easter eggs';
    for (const p of cartography.pins) {
      if (!p.grupoJean || guideByPin.get(p.id)) continue;
      const id = 'x-ee-' + p.id.replace(/^jean-ee-/, '');
      if (byId.has(id)) continue;
      const frases = String(p.descPT || '').split(/(?<=\.)\s+(?=Dica:)/).map((s) => s.trim()).filter(Boolean);
      const e = {
        id, title: `${p.grupoJean && p.grupoJean !== 'Diversos' ? p.grupoJean + ': ' : ''}${p.nomeJean || p.namePT || p.name}`, cat: SEG, catOrig: SEG, chapter: 0,
        where: p.hood || '', region: p.county || '', source: 'jean', reward: '', how: '', alert: '', unlock: '', target: 0, kind: 'extra', edition: 'Base',
        code: '', order: 900 + (p.ordemJean || 0), prep: '', certainty: 'Documentado', detail: 'Easter egg', revised: true, success: '', group: 'completar',
        hood: p.hood || '', county: p.county || '', pinId: p.id, facts: { Grupo: p.grupoJean || 'Easter egg' },
        steps: (frases.length ? frases : ['Vá ao ponto do mapa e procure o easter egg.']).map((text, i) => ({ id: `j${i + 1}`, text })),
        searchAlias: `easter egg segredo ${p.grupoJean || ''} ${p.name}`,
      };
      DATA.entries.push(e);
      byId.set(id, e);
      guideByPin.set(p.id, e);
      if (typeof pinByGuide !== 'undefined') pinByGuide.set(id, p);
      // quem já tinha marcado o ponto no mapa fica com a ficha marcada
      try {
        if (typeof mapProgress !== 'undefined' && mapProgress.found.includes(p.id)) {
          state[id] = { ...(state[id] || {}), done: true };
          mapProgress.found = mapProgress.found.filter((x) => x !== p.id);
          if (typeof saveMapProgress === 'function') saveMapProgress();
        }
      } catch (_) { /* sem progresso salvo */ }
    }
    // Os outros pontos de easter egg do mapa (fora dos grupos do Jean): ficha própria, ou a ficha que já existe se for a mesma coisa.
    // Mais os easter eggs do Heist Atlas que não têm ponto no mapa.
    const EE = {"nomes":{"hidden-package-018":["Caixa de energia sem sinal (Giant Grab)","Curiosidades"],"hidden-package-022":["QR code “Pare! Não dê descarga”","#NoFlushers (QR codes e pichações)"],"hidden-package-072":["Provas de um assassinato (atrás da casa da Mandy)","Terror e cenas macabras"],"hidden-package-082":["Cama que apita no observatório","Curiosidades"],"hidden-package-093":["Masmorra sexual","Curiosidades"],"hidden-package-105":["Porão do estúdio pornô","Curiosidades"],"hidden-package-107":["Sapo para lamber (na lixeira)","Bichos"],"hidden-package-123":["Casa da conspiração do GTA San Andreas (Belville)","Referências a filmes, séries e jogos"],"easter-egg-001":["“Ele precisa ser encontrado” (escrita na cabana)","Terror e cenas macabras"],"easter-egg-002":["Pescadora engolida por uma píton","Terror e cenas macabras"],"easter-egg-006":["Lucia possuída (fábrica abandonada)","Terror e cenas macabras"],"easter-egg-007":["Orca","Bichos"],"easter-egg-008":["Galpão das bonecas robô","Terror e cenas macabras"],"easter-egg-009":["Vídeo no celular da Ilha do SOS","Terror e cenas macabras"],"easter-egg-013":["QR code que abre um site de verdade","Curiosidades"],"easter-egg-014":["Van da Bugstar de Los Santos","Referências a filmes, séries e jogos"],"easter-egg-020":["O Gary não é o único (outro jacaré de chapéu)","Bichos"],"easter-egg-025":["Casa do Brian e da Lori","Curiosidades"],"easter-egg-028":["Pista da seita dos pássaros (“Não confie nos pássaros”)","Curiosidades"],"easter-egg-029":["Restos de uma festa de adolescentes","Curiosidades"],"easter-egg-031":["Família de cachorros (o cachorro te salva no mar)","Bichos"],"easter-egg-034":["Cachorro de oncinha rosa com minimansão","Bichos"],"easter-egg-035":["Referência a Jogos Mortais (ataque misterioso)","Referências a filmes, séries e jogos"],"easter-egg-036":["Enigma do laboratório de caranguejos","Curiosidades"],"easter-egg-037":["Panfleto #NoFlushers (último andar da Ajax Gym)","#NoFlushers (QR codes e pichações)"],"easter-egg-038":["Bebida roxa misteriosa (boxes de depósito)","Curiosidades"],"easter-egg-041":["Urso trancado","Bichos"],"easter-egg-045":["Breaking Bad: fachada de dedetização","Referências a filmes, séries e jogos"],"easter-egg-042":["Fantasma na estrada com neblina (3h da manhã)","Terror e cenas macabras"],"easter-egg-040":["Set pornô na piscina","Curiosidades"],"easter-egg-046":["Porão do Dante (falha do jogo)","Curiosidades"],"easter-egg-047":["Panfleto do Skunk Ape","Curiosidades"],"easter-egg-050":["Perseguidor invencível (do alto da torre)","Terror e cenas macabras"],"easter-egg-054":["Alavanca e botão da torre","Curiosidades"],"easter-egg-057":["Tommy Vercetti? (senhor no vinhedo)","Referências a filmes, séries e jogos"],"easter-egg-055":["Grove Street (referência ao San Andreas)","Referências a filmes, séries e jogos"],"easter-egg-052":["Barracão de brinquedos sexuais","Curiosidades"],"easter-egg-060":["Celular com vídeo de ataque (acampamento)","Terror e cenas macabras"],"easter-egg-061":["Crocodilos mansos na margem do rio","Bichos"],"easter-egg-063":["Corpo enforcado cercado por jacarés","Terror e cenas macabras"],"easter-egg-066":["Casa que pega fogo","Curiosidades"],"easter-egg-059":["QR code #NoFlushers (banheiro masculino)","#NoFlushers (QR codes e pichações)"],"easter-egg-068":["Bunker dos corpos clonados","Terror e cenas macabras"],"easter-egg-069":["Festa de aniversário com pizza","Curiosidades"],"easter-egg-071":["Trailer com dois corpos","Terror e cenas macabras"],"easter-egg-075":["O navio fantasma (depois do diário)","Terror e cenas macabras"],"easter-egg-076":["Hovercraft encalhado","Curiosidades"],"easter-egg-077":["QR code #NoFlushers (banheiro do bar)","#NoFlushers (QR codes e pichações)"],"easter-egg-078":["Casa do assassinato (Surfside Drive)","Terror e cenas macabras"],"easter-egg-079":["Pichação do Leviatã","Curiosidades"],"easter-egg-087":["Casa de Halloween com carro dos Caça-Fantasmas","Referências a filmes, séries e jogos"],"easter-egg-088":["Casa dos manequins","Terror e cenas macabras"],"easter-egg-089":["QR code #NoFlushers (chuveiro)","#NoFlushers (QR codes e pichações)"],"easter-egg-090":["QR code #NoFlushers (banheiro feminino)","#NoFlushers (QR codes e pichações)"],"easter-egg-093":["A voz no capim alto (23h às 4h)","Terror e cenas macabras"],"easter-egg-094":["Esconderijo na mansão dos furries","Curiosidades"],"easter-egg-095":["Tartarugas Ninja","Referências a filmes, séries e jogos"],"easter-egg-096":["Cachorro no jet ski (Ilha dos Cachorros)","Bichos"],"easter-egg-097":["QR code #NoFlushers (academia Zenith)","#NoFlushers (QR codes e pichações)"],"easter-egg-100":["Banheiro-discoteca","Curiosidades"],"easter-egg-103":["Ligação na torre de caça","Curiosidades"],"easter-egg-105":["Barco do cartel (dinheiro e cocaína)","Curiosidades"],"easter-egg-106":["Futebol americano com o cachorro","Bichos"],"easter-egg-108":["Red Dead Redemption 2: ataque à Mansão Braithwaite","Referências a filmes, séries e jogos"],"easter-egg-109":["Casa ensanguentada","Terror e cenas macabras"],"easter-egg-110":["Vídeo de abdução alienígena (celular na grama)","Curiosidades"],"easter-egg-111":["Gnomos e bonecos no outdoor","Curiosidades"],"easter-egg-112":["Estúdios Megamundo","Curiosidades"],"easter-egg-113":["Ossos do Leviatã (fundo do mar)","Curiosidades"],"easter-egg-114":["Muscle car destruído (o Charger do Dom Toretto)","Referências a filmes, séries e jogos"],"easter-egg-115":["Cachorro fantasiado de alienígena","Bichos"],"easter-egg-116":["Crocodilo no armário","Bichos"],"easter-egg-117":["Esgoto misterioso do hotel","Curiosidades"],"easter-egg-118":["Avião com boca de crocodilo","Curiosidades"],"easter-egg-119":["Van conspiracionista","Curiosidades"],"easter-egg-120":["Prédio do movimento No Flushers","#NoFlushers (QR codes e pichações)"],"easter-egg-121":["Pizza no telhado (Breaking Bad)","Referências a filmes, séries e jogos"],"easter-egg-128":["Demo do sintetizador (estúdio de música)","Curiosidades"],"easter-egg-129":["Cidade dos Cachorros","Bichos"],"easter-egg-130":["Peixe morto na privada","Curiosidades"],"easter-egg-131":["Explorer do Jurassic Park","Referências a filmes, séries e jogos"],"easter-egg-132":["Trailer com cena de crime","Terror e cenas macabras"],"easter-egg-133":["Miado do gato fantasma","Terror e cenas macabras"],"easter-egg-134":["Gato bombaim fantasma","Terror e cenas macabras"],"easter-egg-136":["Lista de pontos de pesca (bancada da garagem)","Curiosidades"],"easter-egg-137":["Celular embaixo da ponte","Terror e cenas macabras"],"easter-egg-138":["Demo do piano (tema do GTA IV)","Referências a filmes, séries e jogos"],"easter-egg-139":["Motoqueiro morto na trilha","Terror e cenas macabras"],"easter-egg-140":["Panfleto “Ligue para o Kirk”","Curiosidades"],"easter-egg-141":["Academia do pântano","Curiosidades"],"easter-egg-142":["Streetbeefs","Referências a filmes, séries e jogos"],"easter-egg-144":["Gato policial","Bichos"],"easter-egg-146":["Pista da seita dos pássaros (placa Birdgate Hoax)","Curiosidades"],"easter-egg-147":["Robôs sexuais no contêiner","Curiosidades"],"easter-egg-148":["Quatro gatos numa garagem","Bichos"],"easter-egg-150":["Pichação “Os monstros existem”","Terror e cenas macabras"],"easter-egg-152":["Paraquedista pendurado na árvore","Terror e cenas macabras"],"easter-egg-153":["Pichação do monstro marinho","Curiosidades"],"easter-egg-154":["Academia de influencer (garagem perto da I-297)","Curiosidades"],"easter-egg-155":["Crocodilo mutante (praia)","Bichos"],"easter-egg-156":["Arugula, a cachorra da Shirley","Bichos"],"easter-egg-157":["Mensagem da simulação (faixa no píer)","Curiosidades"],"easter-egg-158":["Corpo amarrado a uma prancha","Terror e cenas macabras"],"easter-egg-159":["Casa dos rottweilers","Bichos"],"easter-egg-160":["Cidade dos manequins (vagões de trem)","Terror e cenas macabras"],"easter-egg-161":["Escultura do kraken atacando um avião","Curiosidades"],"easter-egg-162":["Panfleto do Skunk Ape (mural)","Curiosidades"],"easter-egg-165":["Ensaio fotográfico pelado no píer","Curiosidades"],"easter-egg-167":["Minigolfe no teto do trailer","Curiosidades"],"easter-egg-168":["Vaca em decomposição","Terror e cenas macabras"],"easter-egg-169":["Adesivo #NoFlushers (banheiro masculino trancado)","#NoFlushers (QR codes e pichações)"],"easter-egg-171":["Prêmio das letras do Peewee’s","Curiosidades"],"easter-egg-172":["Crocodilo mutante (na água)","Bichos"],"easter-egg-174":["Perigos infláveis","Curiosidades"],"easter-egg-164":["Controles da represa (esvaziar o Reservatório Kalaga)","Curiosidades"],"easter-egg-166":["Terraplanista no bar do hotel","Curiosidades"],"easter-egg-163":["Ragdoll, a gata","Bichos"],"easter-egg-170":["Caixa de correio de micro-ondas","Curiosidades"],"easter-egg-173":["Foto de Ulfsstaðr","Curiosidades"],"easter-egg-175":["Bilhete “Eu sabia que você faria isso”","Curiosidades"],"easter-egg-176":["Bola gigante presa na árvore","Curiosidades"],"easter-egg-178":["Cadeira de tortura de sequestro","Terror e cenas macabras"],"easter-egg-177":["Academia de influencer na garagem","Curiosidades"],"easter-egg-179":["Toca escondida do cachorro","Bichos"],"easter-egg-180":["Puma enjaulado na garagem","Bichos"],"easter-egg-182":["Jabuti-gopher de estimação","Bichos"],"easter-egg-181":["Telessexo da vovó","Curiosidades"],"easter-egg-183":["Central de golpes por telefone","Curiosidades"],"easter-egg-184":["Sala de tortura (martelo e serrote)","Terror e cenas macabras"],"easter-egg-185":["Tenebrae Lux: quebre a quarta parede (farol)","Curiosidades"],"easter-egg-189":["Casa de praia com festa nudista","Curiosidades"],"easter-egg-190":["Pichação “Alienígenas levaram meu pai”","Curiosidades"],"easter-egg-191":["Minigolfe improvisado no terraço do hotel","Curiosidades"],"easter-egg-186":["Gunther Griffin Paper Company (The Office)","Referências a filmes, séries e jogos"],"easter-egg-192":["QR code #NoFlushers (junto à privada)","#NoFlushers (QR codes e pichações)"],"easter-egg-195":["Sala de tratamento 03","Curiosidades"],"easter-egg-196":["Terrible Tim (homem na boia em alto-mar)","Referências a filmes, séries e jogos"],"easter-egg-197":["Cartaz da Rad Dads Redemption Tour","Referências a filmes, séries e jogos"],"easter-egg-198":["Facão de Sexta-Feira 13","Referências a filmes, séries e jogos"],"easter-egg-200":["Cachorra diva (pet shop)","Bichos"],"easter-egg-202":["Vídeo de manobras de BMX","Curiosidades"],"easter-egg-203":["Acampamento com corpos","Terror e cenas macabras"],"easter-egg-204":["Miniaturas de veículos do universo 3D (loja de souvenir)","Referências a filmes, séries e jogos"],"easter-egg-205":["Entrada da mina","Curiosidades"],"easter-egg-206":["Yorkshire preso (Midway Motel)","Bichos"],"easter-egg-207":["Carta da Martha","Curiosidades"],"easter-egg-208":["Casa do assassinato","Terror e cenas macabras"],"easter-egg-209":["Irmão morto","Terror e cenas macabras"],"easter-egg-211":["Quarto BDSM da vovó","Curiosidades"],"easter-egg-212":["Navio-irmão do Platypus (GTA IV)","Referências a filmes, séries e jogos"],"easter-egg-214":["Escorregador da piscina","Curiosidades"],"easter-egg-210":["Memorial do presidente Russo","Curiosidades"],"easter-egg-215":["Casa dos gatos","Bichos"],"easter-egg-216":["Boias de piscina em formato de piada","Curiosidades"],"easter-egg-217":["QR code da missão “Antichasse”","Curiosidades"],"easter-egg-219":["Cartaz de Glory Souls II","Referências a filmes, séries e jogos"],"easter-egg-220":["QR code #NoFlushers (banheiro do King Gator Adventure Golf)","#NoFlushers (QR codes e pichações)"],"easter-egg-221":["Cores do fliperama","Curiosidades"],"easter-egg-222":["Base jump extra (caixa-d’água de Watson Bay)","Curiosidades"],"easter-egg-223":["Ligação com o presidente Russo","Curiosidades"],"easter-egg-224":["Academia dos nudistas","Curiosidades"],"easter-egg-225":["Sala secreta das fotos de pés","Curiosidades"],"easter-egg-226":["Flamingo preso na gaiola","Bichos"],"easter-egg-227":["Memorial do Yago","Curiosidades"],"easter-egg-228":["Pichação “ESCUTE + OLHE PARA CIMA”","Terror e cenas macabras"],"easter-egg-229":["Estúdio de pole dance na garagem","Curiosidades"],"easter-egg-230":["Droga experimental (vida máxima maior)","Curiosidades"],"easter-egg-231":["Vítima de serial killer (carro rosa no ferro-velho)","Terror e cenas macabras"],"easter-egg-232":["Scott Storch ao piano","Referências a filmes, séries e jogos"],"easter-egg-233":["Estúdio de vídeo na garagem","Curiosidades"],"easter-egg-234":["Esteira que funciona (garagem)","Curiosidades"]},"ha":[["ha-ee-backrooms","Backrooms (contêiner laranja do Lago Tallaloko)","Curiosidades","Lago Tallaloko (escavação), Condado de Lummox",["Vá à escavação na margem sudeste do Lago Tallaloko, ao norte de Millport. Procure o contêiner laranja aberto (o amarelo da Scoop ao lado não tem nada a ver).","Antes de mexer, troque para quem você quer que ganhe o bônus: ele vai para quem comer o que está na caixa.","Interaja com o objeto marcado “???” na mesa. Você cai num labirinto sem fim de contêineres, com trechos de plataforma.","Siga até o fim pulando quando o jogo mandar. Não pegue a primeira placa EXIT: ela leva para a água.","Recompensa: mais fôlego máximo para sempre e a tatuagem Mind Maze. Desistir pelo comando de desistir tira você de lá, mas sem o bônus."]],["ha-ee-buckskin-sign","Placa vermelha do Pântano Buckskin (tesouro)","Curiosidades","Norte do Pântano Buckskin, Condado de Kelly",["Vá de aerobarco ao norte do Pântano Buckskin (a nor-nordeste da torre de observação e a leste da Emerald Springs Country Store). O fim é raso: dá para andar. Cuidado com os jacarés.","Pare de frente para a placa de madeira vermelha. Os números estão de cabeça para baixo: leia o reflexo na água (de noite, com lanterna, fica mais fácil).","O caminho é: 8 passos para a esquerda (toco com uma cruz), 18 para trás (tronco com a segunda cruz), 13 na diagonal para trás e à esquerda (terceira cruz) e 11 na diagonal para trás e à direita, até um toco quebrado.","Se se perder, siga as cruzes de árvore em árvore em vez de contar passos.","O tesouro está debaixo d’água, no pé do toco: revólver Duke Arms Mustang .357 com mira, munição e um tijolo de cocaína de US$ 1.200. Se os dois espaços de pistola estiverem cheios, guarde uma no porta-malas antes."]],["ha-ee-pentagram","Ritual do pentagrama (galpão de Capri)","Terror e cenas macabras","Galpão abandonado a oeste do Tortoise Lake, Capri",["Salve o jogo antes. Vá de noite ao galpão abandonado a oeste do Tortoise Lake, em Capri.","Nocauteie um pedestre sem matar (ele precisa estar desacordado), carregue para dentro e deite no pentagrama.","As luzes apagam, as velas acendem e vêm as visões; uma voz chama você para a sala ao lado.","Aparece o demônio: bala e explosivo não fazem nada. Pegue os dois coquetéis molotov no canto direito do fundo do galpão e ponha fogo nele."]],["ha-ee-radio-message","Mensagem escondida na rádio (CircoLoco)","Mistérios sem solução","Qualquer lugar (rádio)",["Sintonize a CircoLoco Records Radio e espere tocar “Rhythm of the Night”, do Michael Bibi (a rádio é aleatória, não tem hora certa).","Por volta de 1:48 da música entra uma voz grave e distorcida por baixo da batida, por quase um minuto. Use fone de ouvido: pela TV ela some.","A voz descreve um caminho até uma cidade escondida (pântanos, placas quebradas, um farol piscando longe da costa, uma cidade “sob a grama”).","Ainda não foi resolvido. O melhor palpite são as ruínas submersas da Baía de Leonida, mas a entrada está bloqueada e nenhuma cidade foi achada."]],["ha-ee-bronze-door","Porta de bronze da Dalton Island","Mistérios sem solução","Parque de esculturas da Dalton Island (sob o Big Entrance)",["Pegue a balsa no terminal da Waxman Island (US$ 50 cada trecho; dá para levar carro) ou vá de barco ou helicóptero.","Na Dalton Island, siga para o sul até o parque de esculturas no meio da ilha e desça a escada até o fosso sob a escultura de bronze redonda (Big Entrance).","A porta fica no alto, no fundo, ao lado do muro de runas. Escanear a placa do Big Entrance com o WAiNK dá o dígito 3 (do código 7304 da cabana Evergreen, no Lago Tallaloko).","Ninguém conseguiu abrir: já tentaram foguete, explosivo, tanque e códigos. É um mistério sem solução."]],["ha-ee-hurricanes","Furacões (e a placa do Furacão Roxy)","Curiosidades","Complexo do Freddie, norte do Condado de Leonard",["Invada o complexo do Freddie uma vez por conta própria e espere a mensagem dele.","Faça a missão “Teste as defesas do Freddie de novo”: o primeiro furacão chega durante a cena do bunker.","Depois disso os furacões entram no clima de Leonida e aparecem de vez em quando: céu escuro, chuva forte e vento que derrapa carro (motos e carros leves sofrem mais).","A placa “Hurricane Roxy” é do Trailer 2, num bar das Keys (provavelmente o Rusty Anchor, em Key Lento); no jogo lançado ela pode não aparecer."]],["ha-ee-assman","Placa ASSMAN (Seinfeld)","Referências a filmes, séries e jogos","Pátio da polícia de Hamlet (missão “Atenção indesejada”)",["Só dá para ver em “Atenção indesejada”, no capítulo 1: é o Imponte Phoenix vermelho com chamas que o Cal quer de volta, no pátio da polícia de Hamlet.","Solte o gancho do guincho azul e branco e saia com o carro: a placa ASSMAN fica atrás.","Tire a foto antes de chegar ao Pay ’n’ Spray de Hamlet, onde o carro muda de cor. Não destrua o Phoenix (a missão falha).","É uma piada do episódio “The Fusilli Jerry”, de Seinfeld. Missão não se repete: se perder, só com um save anterior."]],["ha-ee-little-sam","Little Sam (o homem calado do clube do Big Mike)","Referências a filmes, séries e jogos","Clube do Big Mike em obras, Salton",["No capítulo 3, em “Hora do Boobie”, leve o Boobie Ike até o clube novo do Big Mike, em Salton.","Lá dentro, procure um senhor de barba, camiseta simples e vassoura: o Big Mike apresenta como Little Sam, que quase não fala.","Bônus: quebre a janela do carro do Boobie e o Sam sai correndo com a vassoura levantada.","Muitos acham que é o Sam Houser, presidente da Rockstar; a Rockstar não confirma nem nega."]],["ha-ee-plates","Placas de Leonida (a placa do trailer)","Curiosidades","Qualquer oficina de modificação",["Leve um carro seu (carro roubado com rastreador precisa ser registrado antes) a uma oficina, como a Coastal Auto Care.","Abra Cosméticos > Placas e veja os quatro grupos: Padrão, Escolar, Esportiva e Fauna. A “Leonida Oranges” (Padrão, US$ 55) deve ser a do trailer (LEONIDA, laranja, GOODTIME STATE).","A oficina só troca o desenho; o número fica. Para número novo, registre um carro roubado no Moses (a partir do capítulo 2) ou num Pay ’n’ Spray (a partir do capítulo 3). No Moses, pinte antes: a opção Registrar só aparece depois.","Deixe uma vaga de garagem livre, senão não registra. Não dá para escolher texto."]],["ha-ee-final-act","Podcast Final Act (os crimes do GTA V)","Referências a filmes, séries e jogos","Rádio (podcasts sob demanda)",["No carro, abra a roda de rádio e aperte R3 para a lista Sob Demanda; escolha Final Act. A pé, precisa de fones de ouvido de loja de eletrônicos, um para cada protagonista.","Alguns episódios já estão liberados; os outros abrem conforme você joga e explora. Para episódios longos, uma viagem de ônibus ajuda.","É um podcast de crime real sobre as mortes de Floyd Hebert e Debra, em 2013, no GTA V: o primo Wade, preso pelo crime, fala do Michael, do Franklin e de um “melhor amigo” sem nome; depois entram Dave Norton e Solomon Richards."]],["ha-ee-looney-tunnel","Túnel pintado no muro (Looney Tunes)","Referências a filmes, séries e jogos","Decor District, Vice City",["No Decor District, a uns 160 m a sudeste da loja Fufu, na direção de um posto: num entroncamento de três vias numa rua de acesso à via expressa.","É um mural que finge que a estrada continua por baixo de uma ponte, como nos desenhos do Papa-Léguas.","É parede de verdade: bater estraga o carro e pode machucar. Não tem nada atrás."]],["ha-ee-we-came-together","“We Came Together” (paródia de The Last of Us)","Referências a filmes, séries e jogos","Loja Game Horde, Crossroad Park Mini Mall, Port Gellhorn",["Entre na Game Horde, no Crossroad Park Mini Mall, em Port Gellhorn, e olhe as caixas de jogo nas prateleiras.","Uma imita a série The Last of Us, com o selo “I, II & III Remasters of the Remakes”, zoando as tantas remasterizações e refeitos."]],["ha-ee-mile-zero-tank","Tanque e caça da Mile Zero Air Station","Curiosidades","Mile Zero Air Station, Condado de Mariana",["Liberado no capítulo 1, depois de “Tá nervoso? Vai pescar”. Salve antes de entrar.","Suba em alta velocidade a rampa de terra na entrada sudeste da base e pule a cerca. De barco, dá para subir pela escada do cargueiro no píer oeste.","Os tanques Rhino ficam destrancados nos pátios de veículos do sul, perto de onde você cai; há mais no porto. Os caças P-996 Lazer ficam na pista, mais ao norte.","Pegar o tanque dá 3 estrelas; o caça, 4 ou 5. Atirar na base ou quebrar o portão sobe rápido até 6.","Atirar em inimigos com o tanque dá o troféu Challenging Tank. Saia pela rampinha em frente ao monte de terra ou passando com o tanque por uma guarita. O Rhino não vai para a garagem."]],["ha-ee-rockstar-refs","Referências a outros jogos da Rockstar","Referências a filmes, séries e jogos","Vários lugares",["Livro de memórias da máfia de Liberty City (GTA IV): na mesa perto da porta dos fundos da casa do Jason; só no capítulo 1.","Faroeste de New Austin (Red Dead Redemption): na Jacob’s Tavern, em Millport.","Toque Wind Chimes (GTA V): nas configurações do celular.","Conversa sobre o bunker do jetpack sob o Mount Chiliad (GTA V): dois homens num bar, numa missão do começo.","Barco do Michael (GTA V): na frente da casa do Jason, com o mapa de Los Santos no GPS.","Niko Bellic (GTA IV) aparece nas cenas de “O preço da liberdade”; Jimmy De Santa (GTA V) espera na porta do Jack of Hearts em “Atrações principais”.","Casinha de cachorro da Mansão Braithwaite (RDR2): num quintal de Capri; o prêmio é a carta colecionável Ratface no telhado.","Quadro de Undead Nightmare (o da máscara de jade): na garagem do prédio mais ao norte das Rialto Islands, em Vice City."]]]};
    const GRUPOS_EE = ['Curiosidades', 'Referências a filmes, séries e jogos', 'Terror e cenas macabras', 'Mistérios sem solução', 'Bichos', '#NoFlushers (QR codes e pichações)'];
    const MESMA = { 'easter-egg-171': /^Peewees — prêmio final$/, 'easter-egg-047': /^Skunkologia 101/, 'easter-egg-162': /^Skunkologia 101/, 'easter-egg-185': /^Tenebrae Lux/,
      'easter-egg-036': /^Laboratório de caranguejos/, 'easter-egg-121': /^Pizza de Breaking Bad$/, 'easter-egg-045': /dedetização de Breaking Bad/, 'easter-egg-095': /^Tartarugas Ninja$/,
      'easter-egg-009': /^Ilha do SOS$/, 'easter-egg-042': /La Llorona/, 'easter-egg-161': /^Escultura de Kraken$/, 'easter-egg-140': /Kirk/ };
    const pinsEE = new Map(cartography.pins.filter((p) => p.kind === 'easteregg').map((p) => [p.id, p]));
    for (const [pid, re] of Object.entries(MESMA)) {
      const p = pinsEE.get(pid);
      if (!p || guideByPin.get(pid)) continue;
      const l = DATA.entries.filter((e) => re.test(e.title));
      if (l.length !== 1) continue;
      const e = l[0], q = typeof pinByGuide !== 'undefined' && pinByGuide.get(e.id);
      if (q && Math.hypot(q.x - p.x, q.y - p.y) > 6) continue;
      guideByPin.set(pid, e);
      if (typeof pinByGuide !== 'undefined' && !q) { pinByGuide.set(e.id, p); e.pinId = pid; }
    }
    const novaEE = (id, title, grupo, where, steps, p) => {
      const e = { id, title, cat: SEG, catOrig: SEG, chapter: 0, where: where || (p && p.hood) || '', region: (p && p.county) || 'Várias regiões / sem lugar fixo', source: p ? 'mapa' : 'heistatlas',
        reward: '', how: '', alert: '', unlock: '', target: 0, kind: 'extra', edition: 'Base', code: '', order: 9000, prep: '', certainty: 'Documentado', detail: 'Easter egg', revised: true,
        success: '', group: 'completar', hood: (p && p.hood) || '', county: (p && p.county) || '', facts: { Grupo: grupo }, grupoSeg: grupo,
        steps: steps.map((text, i) => ({ id: `h${i + 1}`, text })), searchAlias: `easter egg segredo ${grupo} ${p ? p.name : ''}` };
      if (p) e.pinId = p.id;
      DATA.entries.push(e); byId.set(id, e);
      return e;
    };
    for (const p of pinsEE.values()) {
      if (guideByPin.get(p.id) || p.grupoJean) continue;
      const id = 'x-ee-' + p.id;
      if (byId.has(id)) continue;
      const [nome, grupo] = EE.nomes[p.id] || [String(p.namePT || p.name).replace(/^Easter egg:\s*/i, ''), 'Curiosidades'];
      const texto = String(p.descPT || p.description || '').trim();
      const e = novaEE(id, nome, grupo, '', [texto || 'Vá ao ponto do mapa e procure o easter egg.'], p);
      guideByPin.set(p.id, e);
      if (typeof pinByGuide !== 'undefined') pinByGuide.set(id, p);
      try {
        if (typeof mapProgress !== 'undefined' && mapProgress.found.includes(p.id)) {
          state[id] = { ...(state[id] || {}), done: true };
          mapProgress.found = mapProgress.found.filter((x) => x !== p.id);
          if (typeof saveMapProgress === 'function') saveMapProgress();
        }
      } catch (_) { /* sem progresso salvo */ }
    }
    for (const [id, title, grupo, where, steps] of EE.ha) if (!byId.has(id)) novaEE(id, title, grupo, where, steps, null);
    // Na Lista, os segredos ficam nos grupos do Jean (Portal de Vice City, Os Quatro Cavaleiros…)
    for (const e of DATA.entries) {
      if (e.cat !== SEG) continue;
      const p = typeof pinByGuide !== 'undefined' && pinByGuide.get(e.id);
      const g = (p && p.grupoJean) || e.grupoSeg || 'Outros segredos';
      tipo(e, SEG, g, g === 'Outros segredos' ? 9999 : (p && p.grupoJean ? (p.ordemJean || 0) : 5000 + GRUPOS_EE.indexOf(g)));
    }
    // um grupo só com a ordem da primeira ficha dele
    const primeira = new Map();
    for (const e of DATA.entries) if (e.cat === SEG && e.wreck) primeira.set(e.wreck, Math.min(primeira.get(e.wreck) ?? 1e9, e.wreckOrder));
    for (const e of DATA.entries) if (e.cat === SEG && e.wreck) e.wreckOrder = primeira.get(e.wreck);
  }

  /* ================= Paraquedas para pegar não são base jumps ================= */
  if (typeof cartography !== 'undefined' && cartography && typeof guideByPin !== 'undefined') {
    for (const p of cartography.pins) {
      if (p.kind !== 'equipment') continue;
      const e = guideByPin.get(p.id);
      if (!e || !/^(Cheats|Dicas|Metas)/.test(e.cat || '')) continue;
      guideByPin.delete(p.id); // estavam ligados por engano à trapaça “Paraquedas”
      if (typeof pinByGuide !== 'undefined' && pinByGuide.get(e.id) === p) pinByGuide.delete(e.id);
    }
    const piker = DATA.entries.find((e) => e.cat === 'Base jumps' && /Piker/.test(e.title));
    const p16 = cartography.pins.find((p) => p.id === 'base-jump-016');
    if (piker && p16 && !guideByPin.get(p16.id)) { guideByPin.set(p16.id, piker); if (typeof pinByGuide !== 'undefined') pinByGuide.set(piker.id, p16); }
  }

  /* ================= Fichas e pontos que ficaram sem ligação ================= */
  if (typeof cartography !== 'undefined' && cartography && typeof guideByPin !== 'undefined' && typeof pinByGuide !== 'undefined') {
    const pinPorId = new Map(cartography.pins.map((p) => [p.id, p]));
    // 1) A ficha diz qual é o ponto (pinId), mas o código veio depois de o mapa ter ligado tudo
    for (const e of DATA.entries) {
      const p = e.pinId && pinPorId.get(e.pinId);
      if (!p || e.group !== 'completar') continue;
      const dono = guideByPin.get(p.id);
      if (!dono || dono.cat === 'Cheats do modo história' || /^Dicas|^Metas/.test(dono.cat || '')) guideByPin.set(p.id, e);
      if (!pinByGuide.has(e.id)) pinByGuide.set(e.id, p);
    }
    // 2) Ficha sem ponto: a busca por nome do app acha exatamente um ponto do mesmo tipo, ainda sem ficha
    const TIPO = [[/^Laboratórios Kitty/, 'kittylab'], [/^Desafios de corrida|^Corridas$/, 'race'], [/^Corridas de drone/, 'drone'],
      [/^Saltos/, 'stunt'], [/^Acrobacias aéreas/, 'knife bridge'], [/^Cartas colecion/, 'card'], [/^Lojas de conveni/, 'store'],
      [/^Ache carros para o Wyman/, 'other'], [/^Gangues|^Bases de gangues|^Operações criminosas/, 'gang']];
    const nomeLimpo = (s) => norm(s).replace(/\(.*?\)/g, ' ').replace(/^(kitty litter( lab)?|laboratorio kitty litter)\s*[:—-]\s*/, '').replace(/[^a-z0-9]+/g, ' ').trim();
    for (const [re, kinds] of TIPO) {
      const ks = kinds.split(' ');
      const livresK = cartography.pins.filter((p) => ks.includes(p.kind) && !guideByPin.get(p.id));
      if (!livresK.length) continue;
      const porNomeP = new Map();
      for (const p of livresK) { const k = nomeLimpo(p.name); (porNomeP.get(k) || porNomeP.set(k, []).get(k)).push(p); }
      for (const e of DATA.entries) {
        if (!re.test(e.cat || '') || pinByGuide.has(e.id) || e.group !== 'completar') continue;
        let hit = null;
        for (const n of [e.title, e.nameEN, e.mapAlias]) {
          const l = n && porNomeP.get(nomeLimpo(n));
          if (l && l.length === 1 && !guideByPin.get(l[0].id)) { hit = l[0]; break; }
        }
        if (!hit && window.leonidaResolvePins) {
          try {
            const r = window.leonidaResolvePins(e);
            const l = (r && r.pins || []).filter((p) => ks.includes(p.kind) && !guideByPin.get(p.id));
            if (r && r.pins && r.pins.length === 1 && l.length === 1) hit = l[0];
          } catch (_) { /* sem ligação */ }
        }
        if (hit) { guideByPin.set(hit.id, e); pinByGuide.set(e.id, hit); }
      }
    }
  }

  /* ================= Mapa e Lista com a mesma marcação ================= */
  // Ponto marcado no mapa que tem ficha: a marcação vai para a ficha (assim a Lista e o mapa mostram o mesmo)
  try {
    if (typeof mapProgress !== 'undefined' && typeof guideByPin !== 'undefined' && Array.isArray(mapProgress.found)) {
      let mudouF = false, mudouM = false;
      const fica = [];
      for (const id of mapProgress.found) {
        const e = guideByPin.get(id);
        if (!e || e.target > 0) { fica.push(id); continue; }
        if (!isDone(e)) { state[e.id] = { ...(state[e.id] || {}), done: true }; mudouF = true; }
        mudouM = true;
      }
      if (mudouM) { mapProgress.found = fica; if (typeof saveMapProgress === 'function') saveMapProgress(); }
      if (mudouF && typeof save === 'function') save();
    }
  } catch (_) { /* sem progresso salvo */ }

  /* ================= Animais ================= */
  // Caça: uma ficha por animal (os pontos repetidos já foram juntados), em lista direta
  for (const e of DATA.entries) if (e.cat === 'Caça') { tipo(e, 'Caça'); e.listaSub = e.hood || ''; }

  /* ================= Crime e dinheiro ================= */
  const CRIME = ['Lojas de conveniência', 'Lojas de bebida', 'Lanchonetes de fast-food', 'Joalherias', 'Lojas de penhores', 'Agências de empréstimo',
    'Caixas eletrônicos', 'Bancos Fleeca', 'Bancos Shorefront', 'Bancos Lombank', 'Bancos independentes'];
  ordem(...CRIME);
  const PENHOR = /pawn|penhor|empe[nñ]o|casa de empe|fast cash|cash/i;
  for (const e of DATA.entries) {
    const c = e.cat;
    if (c === 'Lojas de conveniência') e.listaTipo = CRIME[0];
    else if (c === 'Lojas de bebidas') e.listaTipo = CRIME[1];
    else if (c === 'Fast food') e.listaTipo = CRIME[2];
    else if (c === 'Roubos rápidos') e.listaTipo = PENHOR.test(`${e.title} ${e.searchAlias || ''}`) ? CRIME[4] : CRIME[3];
    else if (c === 'Empréstimos rápidos') e.listaTipo = CRIME[5];
    else if (c === 'Caixas eletrônicos' && /reboc/i.test(e.title)) {
      // os caixas que dá para arrancar com o guincho: no jogo, são os que contam em Crimes
      e.listaTipo = CRIME[6]; e.listaTema = 'crime'; e.group = 'completar';
    } else if (c === 'Telefones públicos amarelos') {
      e.listaTipo = c; e.listaTema = 'exploracao';
    } else if (c === 'Bancos' || c === 'Cofres-fortes bancários') {
      const t = norm(e.title);
      e.listaTipo = /fleeca/.test(t) ? CRIME[7] : /shorefront/.test(t) ? CRIME[8] : /lombank/.test(t) ? CRIME[9] : CRIME[10];
    }
  }
})();
