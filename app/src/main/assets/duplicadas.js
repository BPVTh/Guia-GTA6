/* Guia de Leonida — junta fichas repetidas (a mesma coisa vinda de fontes diferentes).
   A ficha que fica recebe os passos, os dados e o progresso da que sai. */
(function () {
  if (typeof DATA === 'undefined') return;
  const EXTRAS = window.LEONIDA_EXTRAS || [];
  let st = {};
  try { st = (typeof state !== 'undefined' && state) || {}; } catch (e) { st = {}; }
  const find = (id) => DATA.entries.find((e) => e.id === id) || EXTRAS.find((e) => e.id === id);
  const alias = {};
  const gone = new Set();

  function merge(keepId, dupIds, extra) {
    const k = find(keepId);
    if (!k) return;
    for (const id of dupIds) {
      const d = find(id);
      if (!d || d === k || gone.has(id)) continue;
      const have = new Set((k.steps || []).map((s) => String(s.text).trim()));
      const add = (d.steps || []).filter((s) => s && !have.has(String(s.text).trim()));
      if (add.length) k.steps = [...(k.steps || []), ...add.map((s, i) => ({ id: `m${id.slice(-6)}${i}`, text: s.text }))];
      for (const f of ['where', 'how', 'reward', 'unlock', 'prep', 'success', 'nameEN', 'pinId', 'alert', 'detail']) if (!k[f] && d[f]) k[f] = d[f];
      if (!k.chapter && d.chapter) k.chapter = d.chapter;
      k.facts = Object.assign({}, d.facts || {}, k.facts || {});
      k.searchAlias = [k.searchAlias, d.title, d.nameEN, d.searchAlias].filter(Boolean).join(' ');
      // progresso: se qualquer uma estava feita, a que fica fica feita
      const sd = st[id];
      if (sd) {
        const sk = st[keepId] || (st[keepId] = {});
        if (sd.done) sk.done = true;
        if (sd.count) sk.count = Math.max(Number(sk.count || 0), Number(sd.count));
      }
      if (typeof pinByGuide !== 'undefined' && pinByGuide.has(id)) {
        const pin = pinByGuide.get(id);
        if (!pinByGuide.has(keepId)) pinByGuide.set(keepId, pin);
        if (typeof guideByPin !== 'undefined' && pin) guideByPin.set(pin.id, k);
      }
      alias[id] = keepId;
      gone.add(id);
    }
    if (extra) Object.assign(k, extra);
  }

  /* Missões secundárias: a mesma missão vinha de até três listas */
  [
    ['e0104', ['lpg-arco-billy-0']], ['e0112', ['lpg-arco-kyle-2']], ['e0121', ['lpg-arco-shayna-0']], ['e0109', ['lpg-arco-bret-0']],
    ['e0113', ['lpg-arco-yago-1']], ['e0116', ['lpg-arco-yago-3']],
    ['g6io-side-maritime-disputes', ['lpg-arco-kenton-2']], ['g6io-side-missing-persons', ['lpg-arco-alvan-1']],
    ['g6io-side-climbing-the-cellerichain', ['lpg-arco-andy-0']], ['g6io-side-peach', ['lpg-arco-andy-2']],
    ['g6io-side-read-the-label', ['lpg-arco-andy-3']], ['g6io-side-puff-puff-pass', ['lpg-arco-andy-4']],
    ['g6io-side-the-impaler', ['lpg-arco-billy-3']], ['g6io-side-dale-mamba', ['lpg-arco-randy-1']],
    ['g6io-side-mansion-thrax', ['lpg-arco-randy-2']], ['g6io-side-delivery-day', ['lpg-arco-randy-3']],
    ['g6io-side-spin-on-this', ['lpg-arco-tyrone-1']], ['g6io-side-trial-by-tire', ['lpg-arco-audacity-1']],
    ['g6io-side-the-audacity', ['lpg-arco-audacity-5']], ['g6io-side-the-last-mile-passing-the-torch', ['lpg-arco-pete-0']],
    ['g6io-side-the-last-mile-backseat-pilot', ['lpg-arco-pete-1']], ['g6io-side-yasmanis-payday-loans-jobs', ['lpg-arco-yasmani-2']],
    ['g6io-side-brets-target-decks', ['gta-mission-brets-hunting-decks']],
    ['g6io-side-deliver-packages', ['gta-mission-deliver-packages-pilot-pete']],
    ['g6io-side-petes-deliveries-avery-allen-e-co', ['gta-mission-petes-deliveries-avery-allen-co']],
    ['lpg-arco-cal-0', ['e0396']],
  ].forEach(([k, d]) => merge(k, d));

  /* Estranhos e Malucos: o resumo do arco aparecia também em "Contatos e arcos" */
  [['x-em-kirk', ['e0386']], ['x-em-kyle', ['e0387']], ['x-em-audacity', ['e0389']], ['x-em-merle', ['e0390']],
    ['x-em-freddie', ['e0399']], ['x-em-pete', ['e0400']], ['x-em-alvan', ['e0392']]].forEach(([k, d]) => merge(k, d));

  /* Mistérios repetidos em Missões secundárias e em Segredos */
  merge('g6io-side-ufo-abduction', ['e0404']);
  merge('g6io-side-defeat-satan', ['e0407', 'e0408']);
  merge('g6io-side-president-russos-bunkers', ['e0409']);
  merge('gta-poi-rt1j0xtf', ['e0410']);
  merge('gta-poi-qfx5pzsj', ['e0411', 'e0413']);
  merge('gta-poi-gp7ze4p0', ['e0412']);

  /* Eventos que também estavam como missão */
  merge('gta-poi-js0vb562', ['g6io-side-scarlet-sun-aura-reading']);
  merge('gta-poi-pgvryt28', ['g6io-side-capri-cops-by-invitation-only']);
  merge('gta-poi-q1dah7wy', ['g6io-side-mushroom-trip-obstacle-course']);

  /* Tesouros subaquáticos = descobertas subaquáticas */
  merge('gta-poi-qp0jwx62', ['e0537']); merge('gta-poi-tkfe6ya1', ['e0538']); merge('gta-poi-f09fw2tr', ['e0539']);

  /* Operações criminosas: a lista em inglês e a do mapa eram as mesmas operações */
  const OPS = [
    ['e0245', 'gta-poi-hhqsrh23', 'lpg-gang-sound4sound-studio'], ['e0246', 'gta-poi-veyxsnb1'], ['e0248', 'gta-poi-z3scskdh'],
    ['e0251', 'gta-poi-sjxhjw3c'], ['e0250', 'gta-poi-j64v07zp'], ['e0252', 'gta-poi-jtfaq68d'], ['e0254', 'gta-poi-ak6tvr2t'],
    ['e0253', 'gta-poi-sx35b6zq'], ['e0259', 'gta-poi-garadawf'], ['e0263', 'gta-poi-ph2bhpxs'], ['e0262', 'gta-poi-a846ggvw'],
    ['e0237', 'gta-poi-vnqxznmp'], ['e0239', 'gta-poi-s635d5ee'], ['e0257', 'gta-poi-ckb0047q'], ['e0256', 'gta-poi-ejk0rbra'],
    ['e0240', 'gta-poi-s34r275q'], ['e0232', 'gta-poi-f0hwxnm5'], ['e0235', 'gta-poi-wyw0wbc7'], ['e0265', 'gta-poi-arvw8gzc'],
    ['e0243', 'gta-poi-teq0zg5q'],
  ];
  for (const [k, poi, ...more] of OPS) {
    const p = find(poi);
    const pt = p && p.title;
    merge(k, [poi, ...more]);
    const ke = find(k);
    if (ke && pt) { ke.nameEN = ke.nameEN || ke.title; ke.title = pt; }
  }
  const s4 = find('e0245'); if (s4) s4.title = 'Estúdio Sound4Sound';

  /* Operações: nome em português e sem o nome da gangue na frente (a gangue fica nos dados) */
  const OP_PT = {
    e0229: 'Cabanas de pesca', e0230: 'Parque de Trailers Sunrise', e0231: 'Hotel Manatee', e0233: 'Depósito June',
    e0234: 'Motel La Cascara', e0236: 'Depósito clandestino', e0237: 'Ferro-velho da Oficina Nova', e0238: 'Plantação de maconha',
    e0240: 'Casa segura em Watson Bay', e0241: 'Laboratório de metanfetamina Farm Fix', e0242: 'Esconderijo dos motoqueiros',
    e0243: 'Garagem Hog Stars', e0244: 'Materiais de Construção Irons', e0246: 'Boca de fumo em La Perle',
    e0247: 'Comércio ilegal de tênis', e0249: 'Apartamentos Parlor', e0250: 'Boca de fumo no Lado Sul',
    e0251: 'Centro comunitário Kamar Devon', e0255: 'Fachada de animais exóticos', e0260: 'Fachada de importação de charutos',
    e0261: 'Depósito e Logísticas Chatfield', e0264: 'Fachada de metanfetamina no posto', e0266: 'Sala dos fundos de fachada para maconha',
    e0267: 'Hangar de barcos da Mineradora Carter', e0268: 'Depósito de mercadorias ilícitas',
  };
  const GANG_OPS = [
    ['Kingfishers', 229, 231], ['Kolt & Associates', 232, 236], ['M7', 237, 238], ['La Polilla Negra', 239, 240],
    ['Final Chapter', 241, 244], ['San4San', 245, 249], ['PTT Youngin$', 250, 251], ['Irmãos Guardia', 252, 254],
    ['Outros criminosos', 255, 267], ['PTT Youngin$', 268, 268],
  ];
  window.LEONIDA_OP_GROUPS = ['Kingfishers', 'Kolt & Associates', 'M7', 'La Polilla Negra', 'Final Chapter', 'San4San', 'PTT Youngin$', 'Irmãos Guardia', 'Outros criminosos'];
  for (const e of DATA.entries.filter((x) => x.cat === 'Operações criminosas')) {
    const n = /^e0(\d+)$/.test(e.id) ? Number(e.id.slice(2)) : 0;
    const g = (GANG_OPS.find(([, a, b]) => n >= a && n <= b) || [])[0];
    if (!g) continue;
    e.raceGroup = g;
    e.facts = Object.assign({}, e.facts || {}, { Gangue: g });
    if (!e.nameEN && OP_PT[e.id]) e.nameEN = e.title;
    if (OP_PT[e.id]) e.title = OP_PT[e.id];
    e.searchAlias = [e.searchAlias, e.nameEN, g].filter(Boolean).join(' ');
  }
  // O depósito da PTT Youngin$ é a operação exclusiva da Edição Ultimate
  merge('e0268', ['x-ult-ptt'], { edition: 'Ultimate' });
  const ptt = find('e0268');
  if (ptt) { ptt.title = 'Depósito de mercadorias ilícitas (Edição Ultimate)'; ptt.facts = Object.assign({}, ptt.facts, { 'Edição': 'Só na Ultimate' }); }

  /* Cofres: o código (Cofres e códigos) e o ponto do mapa (Cofres) eram o mesmo cofre */
  [
    ['gta-poi-edxbd2sy', 'e0272'], ['gta-poi-z8pnkg9b', 'e0273'], ['gta-poi-yz1e17yb', 'e0274'], ['gta-poi-wgasx43s', 'e0276'],
    ['gta-poi-hdagaws2', 'e0277'], ['gta-poi-xwk72183', 'e0278'], ['gta-poi-dkpb5238', 'e0280'], ['gta-poi-bz9ztkt9', 'e0281'],
    ['gta-poi-bc7nw3dc', 'e0282'], ['gta-poi-x9cjaqs3', 'e0283'], ['gta-poi-tvaeqqck', 'e0284'], ['gta-poi-hwkajh0z', 'e0285'],
    ['gta-poi-nc3fg4q7', 'e0286'], ['gta-poi-y0aq56x4', 'e0287'], ['gta-poi-smz76907', 'e0290'], ['gta-poi-bb90ht1b', 'e0298'],
    ['gta-poi-xztf4dg1', 'e0306'], ['gta-poi-jcjv2gvz', 'e0320'],
  ].forEach(([k, d]) => merge(k, [d]));
  const SAFE_PT = {
    'gta-poi-xwk72183': 'Cofre: Casa segura em Watson Bay', 'gta-poi-m998w9jp': 'Cofre: Fachada de animais exóticos',
    'gta-poi-f14vchm8': 'Cofre: Depósito de drogas', 'gta-poi-gk5k41ca': 'Cofre: Payline Loans', 'gta-poi-vmtscra2': 'Cofre: Casa do fanático por armas',
    'gta-poi-xvmy6dzf': 'Cofre: Casa do gamer de realidade virtual', 'gta-poi-qw50cgpv': 'Cofre do depósito da marina',
    'gta-poi-yfq7bw3c': 'Cofre: Stormy', 'gta-poi-ezwppbdm': 'Cofre do escritório do último andar', 'gta-poi-gm6bcbpy': 'Cofre da casa',
    'gta-poi-maq6r4qt': 'Cofre da garagem', 'gta-poi-zm7s0gdn': 'Cofre (código 44017)', 'gta-poi-h76mh3ay': 'Cofre: Quarto 115',
    'gta-poi-p4ky5cy9': 'Cofre: Prairie Court', 'gta-poi-bb1jc9r6': 'Cofre do escritório',
  };
  for (const e of DATA.entries) {
    if (e.cat !== 'Cofres') continue;
    if (SAFE_PT[e.id]) e.title = SAFE_PT[e.id];
    else e.title = e.title.replace(/^Safe: (.+?) #(\d+)$/, 'Cofre: $1 · nº $2').replace(/^Safe - /, 'Cofre: ').replace(/^Safe\b/, 'Cofre');
  }

  /* Liga cada operação aos cofres dela, e cada cofre à operação */
  const ops = DATA.entries.filter((e) => e.cat === 'Operações criminosas' && /^e0\d+$/.test(e.id));
  const cofres = DATA.entries.filter((e) => e.cat === 'Cofres');
  for (const op of ops) {
    const nome = norm(op.title);
    const seus = cofres.filter((c) => norm(c.title.replace(/^Cofre[^:]*:\s*/, '')) === nome);
    if (!seus.length) continue;
    op.relatedPoints = [...new Set([...(op.relatedPoints || []), ...seus.map((c) => c.id)])];
    op.relatedTitle = op.relatedTitle || 'O cofre desta operação';
    op.relatedNote = op.relatedNote || 'O cofre conta à parte, na coleção Cofres. Abra-o durante a operação.';
    for (const c of seus) {
      c.relatedPoints = [...new Set([...(c.relatedPoints || []), op.id])];
      c.relatedTitle = c.relatedTitle || 'Operação onde fica este cofre';
    }
  }

  /* Veículos de destaque que estavam também em "Veículos" (mesmo ponto no mapa) */
  const dest = new Map(DATA.entries.filter((e) => e.cat === 'Veículos de destaque' && e.pinId).map((e) => [e.pinId, e]));
  for (const v of DATA.entries.filter((e) => e.cat === 'Veículos' && /^e0\d+$/.test(e.id) && e.pinId)) {
    const d = dest.get(v.pinId);
    if (d) merge(d.id, [v.id]);
  }

  /* Veículos antigos que repetiam pedidos do Moses e do Randy, prêmios e versões distintas */
  [
    ['gta-poi-wxw0xgrm', ['e0330']], ['gta-poi-b0v8gy95', ['e0331']], ['gta-poi-d17gps5z', ['e0332']], ['gta-poi-erctcy1y', ['e0333']],
    ['gta-poi-ajzws1g9', ['e0334']], ['gta-poi-f6k20812', ['e0335']], ['gta-poi-dgwj8fhd', ['e0336']],
    ['gta-poi-ztmt87bh', ['e0325']], ['gta-poi-btz2cfjv', ['e0338']], ['gta-poi-k14cmdg8', ['e0339']],
    ['gta-poi-epr8dmvy', ['e0323']], ['gta-poi-gwb4gyme', ['e0326']], ['gta-poi-m3byvtsn', ['e0327']], ['gta-poi-bse3abpd', ['e0328']],
    ['gta-poi-c8qwmc3x', ['e0329']], ['gta-poi-esgpbazn', ['e0346']], ['gta-poi-x3pgv24p', ['e0349']], ['gta-poi-p1f3f1xc', ['e0352']],
    ['gta-poi-q5jek5jb', ['e0364']], ['gta-poi-ppyyt4nm', ['e0367']], ['gta-poi-n20dx8vy', ['e0368']], ['gta-poi-kj9nnch2', ['e0372']],
    ['gta-car-audacity-sandking', ['e0383']], ['x-ult-veiculos-jason', ['e0384']],
  ].forEach(([k, d]) => merge(k, d));
  /* A mesma missão no roteiro e na Lista com nomes diferentes */
  merge('e0033', ['e0104']);
  merge('e0337', ['g6io-side-randys-wish-list']);

  /* Música secreta repetia as 7 playlists (a mesma fita, descrita pelo cartaz) */
  [
    ['gta-poi-ydp3cvqd', ['e0533', 'e0536']], ['gta-poi-nw40nqbw', ['e0534']], ['gta-poi-z2n6s7bq', ['e0535']],
    ['gta-poi-xnzxn9k3', ['g6io-playlist-the-sniper-of-la-perle-drip-drops']],
    ['gta-poi-t0d8dz0b', ['e0532', 'g6io-playlist-the-vault-radio-alto-da-escada']], ['gta-poi-ypw0g8sy', ['g6io-playlist-the-vault-radio-recepcao-lateral']],
    ['gta-poi-ab1nd6zn', ['g6io-playlist-the-vault-radio-corredor-do-dj']],
  ].forEach(([k, d]) => merge(k, d));

  /* Caça: o mesmo animal em vários pontos do mapa vira uma ficha só (achar um basta) */
  {
    const porBicho = new Map();
    for (const e of DATA.entries) {
      if (e.cat !== 'Caça') continue;
      const m = /^(.*?) · ponto \d+$/.exec(e.title);
      if (!m) continue;
      (porBicho.get(m[1]) || porBicho.set(m[1], []).get(m[1])).push(e);
    }
    for (const [bicho, l] of porBicho) {
      const k = l[0];
      merge(k.id, l.slice(1).map((e) => e.id));
      k.title = bicho;
      if (l.length > 1) k.steps = [{ id: 'cpt', text: `Aparece em ${l.length} pontos do mapa (todos ligados a esta ficha). Basta achar o animal em um deles.` }, ...(k.steps || []).filter((s) => s.id !== 'cpt')];
    }
  }

  // Contadores das listas vão para a lista de cada contato; versões únicas que sobraram vão para os Distintos
  for (const [id, cat] of [['e0337', 'Lista de desejos do Randy'], ['e0385', 'Ache carros para o Wyman'],
    ['e0362', 'Veículos de destaque'], ['e0341', 'Veículos de destaque'], ['e0344', 'Veículos de destaque'], ['e0354', 'Veículos de destaque'],
    ['e0371', 'Veículos de destaque'], ['e0376', 'Veículos de destaque']]) {
    const e = find(id);
    if (e) e.cat = e.catOrig = cat;
  }

  /* Murais 1010: a lista da história e a do mapa eram os mesmos 5 murais */
  [['e0213', 'gta-poi-j1esckrh'], ['e0214', 'gta-poi-dxchb3y1'], ['e0215', 'gta-poi-t1r6vnz5'], ['e0216', 'gta-poi-hc2b010f'], ['e0217', 'gta-poi-yg7ekkn7']]
    .forEach(([k, d]) => { const pt = find(d)?.title; merge(k, [d]); const e = find(k); if (e && pt) { e.nameEN = e.nameEN || e.title; e.title = pt; } });

  /* Revistas: as que ficam nas casas do Jason e da Lucia também estavam na lista do mapa */
  [['e0139', 'gta-poi-sahtt4qn'], ['e0140', 'gta-poi-vhv6x2r3'], ['e0141', 'gta-poi-mafey8a3'], ['e0142', 'gta-poi-sdts1rzw'],
    ['e0143', 'gta-poi-j9c4v7d1'], ['e0144', 'gta-poi-pfywg5qh'], ['e0145', 'gta-poi-gfc8er92'], ['e0146', 'gta-poi-mxxwk5en'], ['e0147', 'gta-poi-k6jjqcdh']]
    .forEach(([k, d]) => { const pt = find(d)?.title; merge(k, [d]); const e = find(k); if (e) { if (pt) { e.nameEN = e.nameEN || e.title; e.title = pt; } e.cat = e.catOrig = 'Revistas'; } });

  /* Resumos que repetiam uma coleção inteira */
  merge('x-video-tenebrae', ['e0497', 'e0498']);
  merge('g6io-side-brets-target-decks', ['e0479']);
  merge('g6io-main-play-nurse', ['gta-mission-take-care-of-jason']);
  merge('e0440', ['gta-poi-wavj5n6w']);
  merge('e0362', ['gta-poi-hhxm0be6', 'gta-poi-t6rz4bk3']);

  /* Distintos com o nome do jogo em português (e sem repetir o mesmo carro) */
  {
    const fb = find('lpg-cars-vapid-firebug-dominator');
    const fatos = Object.assign({}, (fb && fb.facts) || {}, { 'Série': 'Poderosos e turbinados' });
    for (const k of ['Acesso', 'Segurança', 'Rastreador', 'Valor de venda roubado']) delete fatos[k];
    merge('e0354', [], { title: 'Dominator piromania', nameEN: 'Vapid Firebug Dominator', facts: Object.assign(fatos, (find('e0354') || {}).facts || {}), vehiclePhoto: fb && fb.vehiclePhoto });
    merge('e0376', [], { title: 'Kamacho traficante de armas', nameEN: 'Canis Gunrunner Kamacho', facts: Object.assign({ 'Série': 'Todos os terrenos', Fabricante: 'Canis', 'Modelo base': 'Canis Kamacho' }, (find('e0376') || {}).facts || {}) });
    merge('e0362', [], { title: 'Penumbra dragão azul', nameEN: 'Maibatsu Blue Drake Penumbra' });
    // o Elegy Venturas BLVD é o prêmio do GTA+: sem a assinatura, a série Corrida de rua do jogo tem 16
    { const v = find('gta-car-venturas-blvd-elegy'); if (v) { v.facts = Object.assign({}, v.facts || {}, { 'Série': 'Corrida de rua', 'Exige': 'GTA+' }); v.unlock = 'Só para quem tem GTA+: é o prêmio da assinatura. Sem GTA+, a série Corrida de rua do jogo tem 16 carros.'; } }
    { const v = find('gta-poi-zs3ct1w0'); if (v) { v.searchAlias = [v.searchAlias, v.title, 'Twinstripe Vigero'].filter(Boolean).join(' '); v.title = 'Vigero listras duplas'; } }
    // a ficha do Beast Chino com o passo a passo do código 7304 é o mesmo carro que "Chino feroz"
    merge('gta-car-beast-chino', ['e0371']);
    // não estão na lista de Distintos do jogo: Akane com arte de anime e o kit Ganado Retro Build da oficina
    for (const id of ['e0341', 'e0344']) { const e = find(id); if (e) { e.cat = 'Dicas: carros para o começo'; e.catOrig = e.cat; e.group = 'dicas'; } }
    const ak = find('e0341'); if (ak) { ak.title = 'Akane com arte de anime'; ak.nameEN = 'Declasse Akane (Anime wrap)'; }
    const gn = find('e0344'); if (gn) { gn.title = 'Ganado Retro Build (kit da oficina)'; gn.nameEN = 'Vapid Ganado Retro Build'; }
  }

  /* Mistérios que sobraram vão para Segredos e easter eggs (uma lista só) */
  for (const e of DATA.entries) if (e.cat === 'Mistérios') e.cat = e.catOrig = 'Segredos e easter eggs';

  /* Segredos e easter eggs: a mesma coisa vinha de duas fontes; fica a ficha com o passo a passo de verdade */
  const PORTAL = 'g6io-portal-portal-de-vice-city-';
  [
    [PORTAL + 'torre-badger-r-d', ['gta-poi-pztea0ah']], [PORTAL + 'subestacao-01', ['gta-poi-d87j18bw']], [PORTAL + 'subestacao-02', ['gta-poi-s5pt1gr4']],
    [PORTAL + 'subestacao-03', ['gta-poi-xdk0q802']], [PORTAL + 'subestacao-04', ['gta-poi-ppewwd0m']], [PORTAL + 'subestacao-05', ['gta-poi-kmcmxxjx']],
    [PORTAL + 'subestacao-06', ['gta-poi-j097f5kz']], [PORTAL + 'subestacao-07', ['gta-poi-xws9vwkw']], [PORTAL + 'subestacao-08', ['gta-poi-mfn05ce0']],
    [PORTAL + 'subestacao-09', ['gta-poi-t5axb5pf']], [PORTAL + 'subestacao-10', ['gta-poi-sam7g90m']], [PORTAL + 'subestacao-11', ['gta-poi-acxn7ndm']],
    [PORTAL + 'subestacao-12', ['gta-poi-na3qnvq3']], [PORTAL + 'reator-2', ['gta-poi-gnqfza40']],
    ['lpg-presidents-bunker-russo-apartamento-de-jose', ['gta-poi-d8a8qcsx']], ['lpg-presidents-bunker-russo-escotilha-de-big-pine', ['gta-poi-ezcqh333']],
    ['e0414', ['gta-poi-agxp9tbs']], ['e0462', ['gta-poi-pdmq90vt']], ['e0429', ['gta-poi-ekw16yzr']], ['e0436', ['gta-poi-g45bmf3p']],
    ['e0434', ['gta-poi-k576rzxn']], ['e0457', ['gta-poi-z50mxjkf']], ['e0433', ['gta-poi-ad7bcba5']], ['e0463', ['gta-poi-ak1e1fdb']],
    ['e0465', ['gta-poi-bswpgj3j']], ['e0461', ['gta-poi-hcxe1711']], ['e0464', ['gta-poi-ffs7mcvr']], ['e0416', ['gta-poi-f3f19wre']],
    ['e0446', ['gta-poi-zx1ctvqp', 'gta-poi-v6d7mtr7', 'gta-poi-qk7d05qk']], ['e0406', ['gta-poi-fzvgardf']],
  ].forEach(([k, d]) => merge(k, d));

  /* Meditações: cada lugar vinha de duas listas, com nomes diferentes (fica a ficha ligada ao ponto do mapa) */
  [
    ['gta-poi-t005ym8c', ['e0520']], ['gta-poi-ktdmz9mh', ['e0519', 'gta-poi-ysy08r04']], ['gta-poi-jwynnxpa', ['e0522']],
    ['gta-poi-npfds8m3', ['g6io-meditation-meditacao-camp-moonflower']], ['gta-poi-g45yz4xy', ['g6io-meditation-meditacao-manifest-canyon']],
    ['gta-poi-bjeamwvz', ['e0521']], ['gta-poi-z45m2rzs', ['g6io-meditation-meditacao-penhasco-de-mount-kalaga']],
    ['gta-poi-eqncfd3b', ['e0524']], ['gta-poi-hehgh6yw', ['e0523']], ['gta-poi-kygek9s4', ['g6io-meditation-meditacao-ascent', 'e0444']],
  ].forEach(([k, d]) => merge(k, d));

  /* O mesmo lugar listado em duas categorias de lugares */
  const LUGARES = /^(Bares|Boates|Fast food|Cafés e comida para viagem|Comida de rua|Lojas de conveniência|Postos de gasolina)$/;
  const seen = new Map();
  for (const e of DATA.entries) {
    if (!LUGARES.test(e.cat) || !e.pinId || gone.has(e.id)) continue;
    const key = e.pinId + '|' + norm(e.title);
    const first = seen.get(key);
    if (first && first.cat !== e.cat) merge(first.id, [e.id]);
    else if (!first) seen.set(key, e);
  }

  for (const arr of [DATA.entries, EXTRAS]) for (let i = arr.length - 1; i >= 0; i--) if (gone.has(arr[i].id)) arr.splice(i, 1);

  /* Estação com o nome da cidade: deixa claro que é a estação */
  const cidades = new Set(DATA.entries.filter((e) => e.cat === 'Cidades e vilas').map((e) => e.title));
  for (const e of DATA.entries) if (e.cat === 'Transporte público' && cidades.has(e.title)) e.title = `Estação: ${e.title}`;

  /* Fichas diferentes com o mesmo nome (ex.: 4 cofres em La Perle): numera para não parecerem repetidas */
  /* O mesmo veículo distinto ou a mesma arma em mais de um lugar: uma ficha só, com todos os pontos ligados a ela
     (como nos animais: achar em qualquer um dos lugares basta) */
  {
    const iguais = new Map();
    for (const e of DATA.entries) {
      if (e.cat !== 'Veículos de destaque' && e.cat !== 'Armas únicas' && e.cat !== 'Armas comuns') continue;
      const k = e.cat + '|' + e.title;
      (iguais.get(k) || iguais.set(k, []).get(k)).push(e);
    }
    for (const l of iguais.values()) {
      if (l.length < 2) continue;
      const k = l[0];
      merge(k.id, l.slice(1).map((e) => e.id));
      k.steps = [{ id: 'lug', text: `Aparece em ${l.length} lugares do mapa (todos ligados a esta ficha). Basta pegar em um deles.` }, ...(k.steps || []).filter((s) => s.id !== 'lug')];
    }
    for (let i = DATA.entries.length - 1; i >= 0; i--) if (gone.has(DATA.entries[i].id)) DATA.entries.splice(i, 1);
  }

  const groups = new Map();
  for (const e of DATA.entries) {
    const k = e.cat + '|' + e.title;
    (groups.get(k) || groups.set(k, []).get(k)).push(e);
  }
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const w = String(list.length).length;
    list.forEach((e, i) => { e.title = `${e.title} · ${String(i + 1).padStart(w, '0')} de ${list.length}`; });
  }

  /* Dificuldade: roubos e operações pelo nível de segurança do jogo; corridas pelo prêmio (sobe com a dificuldade) */
  const NIVEL = { Baixo: 'Fácil', Baixa: 'Fácil', 'Médio': 'Médio', 'Média': 'Médio', Alto: 'Difícil', Alta: 'Difícil' };
  const CRIME = /^(Operações criminosas|Roubos rápidos|Bancos|Cofres-fortes bancários|Lojas de conveniência|Lojas de bebidas|Fast food|Empréstimos rápidos)$/;
  for (const e of DATA.entries) {
    if (CRIME.test(e.cat)) {
      const n = e.facts && NIVEL[String(e.facts['Nível de segurança'] || '').trim()];
      if (n) { e.diff = n; e.facts = Object.assign({ Dificuldade: n }, e.facts); }
    } else if (e.cat === 'Corridas') {
      const pr = Number(String(e.facts?.['Prêmio máximo'] || '').replace(/\D/g, '')) || 0;
      const n = /Introdução/.test(e.title) ? 'Fácil' : !pr ? 'Médio' : pr <= 2500 ? 'Fácil' : pr <= 4000 ? 'Médio' : 'Difícil';
      e.diff = n; e.facts = Object.assign({ Dificuldade: `${n} (pelo prêmio e pelo nível dos rivais)` }, e.facts || {});
    }
  }

  /* Quem apontava para uma ficha que saiu passa a apontar para a que ficou */
  // Fusões em cadeia (A → B → C): todo mundo aponta direto para a que ficou
  for (const k of Object.keys(alias)) { let v = alias[k], n = 0; while (alias[v] && n++ < 10) v = alias[v]; alias[k] = v; }
  window.LEONIDA_FUNDIDAS = alias;
  const fix = (id) => alias[id] || id;
  const GUIA = window.LEONIDA_GUIA;
  if (GUIA && GUIA.ROUTE) for (const r of Object.values(GUIA.ROUTE)) for (const st2 of r.steps || []) if (st2.ids) st2.ids = [...new Set(st2.ids.map(fix))];
  for (const e of DATA.entries) if (Array.isArray(e.relatedPoints)) e.relatedPoints = [...new Set(e.relatedPoints.map(fix))];
  for (const c of window.LEONIDA_CONTATOS || []) {
    for (const s of c.sections || []) {
      const out = []; const used = new Set();
      for (const it of s.items || []) {
        const id = fix(Array.isArray(it) ? it[0] : it);
        if (used.has(id)) continue; used.add(id);
        out.push(Array.isArray(it) ? [id, ...it.slice(1)] : id);
      }
      s.items = out;
    }
  }
  try { if (typeof save === 'function') save(); } catch (e) { /* o progresso é salvo na próxima marcação */ }
})();
