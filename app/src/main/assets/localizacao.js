/* Guia de Leonida — triangulação ficha × ponto do mapa.
   O bairro de cada ponto vem da posição dele no mapa (regioes.js). Aqui a ficha passa a usar o bairro do seu ponto,
   o texto “onde fica” que era só um nome de bairro errado é corrigido, e os casos em que o texto detalhado cita outro
   lugar ganham um aviso na ficha. */
(function () {
  const R = window.LEONIDA_REGIOES || {};
  const HOODS = (R.hoods || []).map((h) => h[0]);
  const byId = new Map(DATA.entries.map((e) => [e.id, e]));
  const MANUAL = {
    'gta-car-sanchez': 'Bonanza, no ponto do mapa. Também é a moto das provas de duas rodas do Clube de Lama Caipiração, em Frogswater.',
    // Conferidos um a um: o texto citava um lugar e o ponto do mapa outro.
    'a032': 'Mina de Ouro MacAlister: na água, junto de outros patos (ponto do mapa). Não tem surgimento garantido; também pode aparecer em áreas alagadas.',
    'g6io-event-homem-arvore': 'Hamlet: árvore em forma humana, cercada de flores',
    'lpg-cars-vapid-caracara-4x4': 'Waning Sands: dentro da garagem (ponto do mapa). Outro guia cita um perto do June Warehouse, em Port Gellhorn.',
    'gta-poi-j2wpbz9b': 'Ocean Beach (ponto do mapa); ele faz você dirigir até o Harborside Park, em Vice Beach',
    'gta-poi-w8a8g368': 'Port Gellhorn e pontos alternativos',
    'gta-poi-wp7v39f9': 'Estaleiro e locais alternativos',
    'gta-poi-xtx2dy5d': 'Belville; depois do golpe você acorda num contêiner em Hyde Island, pelo rio Moreau',
    'gta-poi-pmrpj380': 'Port Gellhorn: pista remota a oeste da cidade. À noite o avião pousa e negocia com a gangue local',
    'gta-poi-bw39vjxc': 'Loja de conveniência de Grayson e alternativa',
    'gta-poi-rr5ha42q': 'Distrito Decor: ponto marcado',
    'gta-poi-ztmt87bh': 'Tallaloko: na entrada de uma das casas do sul, na beira do lago Tallaloko (o cartão do Randy fala do Tallaloko Resort). Outra cópia citada: Vespucci Island, quarta casa ao norte da rua central',
    'gta-poi-a3hxq38g': 'Belville: garagem ao lado de uma mansão no norte do bairro (ponto do mapa). Outra cópia citada: dentro da Status Auto Imports, em Bayside',
    'gta-poi-gfdz46wm': 'Peacock Estates: garagem de uma mansão na Palladia Lane (ponto do mapa). Outra cópia citada: Vespucci Island, segunda casa ao norte da rua central',
    'gta-poi-r4t46e0v': 'Hamlet: ferro-velho (ponto do mapa, mais perigoso). Mais fácil: estacionamento coberto de um hotel em Capri, a sudoeste do Hair by Clair',
    'gta-car-patriot-92': 'Grassrivers: Southpoint Airfield, ao sul de Hamlet, no fundo do prédio abandonado',
    'gta-car-furrow-tc-2350': 'Grayson: sob o teto de um celeiro aberto, com luz verde (ponto do mapa). Também aparece nas áreas rurais de Ambrosia',
    'gta-car-nagasaki-sfb-1000': 'Pista Internacional de Gellhorn (ponto do mapa), boa para as provas de moto; também no trânsito de Ocean Beach',
    'event-deal-gone-wrong': 'Little Cuba: ponto assinalado',
    'event-snake-in-the-trunk': 'Hamlet: carro diante da garagem',
    'e0364': 'Autódromo Ambrosia: cerca de 45 m a sudoeste do bar do autódromo',
    'g6io-event-cachorro-no-seashark': 'Shoeless Keys, no limite com Grassrivers e Gambit Bay; também há relatos perto de Bobcat Key',
    'gta-poi-c1jdg5dx': 'Catalan Key (ponto do mapa) e locais alternativos no mar',
    'gta-poi-djpghgth': 'Tequesta, no limite com Salton; o encontro também pode ocorrer em outras vias',
    'gta-poi-cb23qa81': 'Watson Bay: ponto do pesquisador de drones',
    'gta-poi-cnbgqjr5': 'Port Gellhorn: carro afundado na beira do lago, junto à árvore morta; só o bagageiro enferrujado aparece',
    'gta-poi-js0vb562': 'Distrito Lummox (leste): estacionamento e barracas alternativas',
    'gta-poi-jwrd9bdq': 'Clube de Lama Caipiração: margem do rio, em frente ao clube (Frogswater)',
    'gta-car-ragno': 'Vinewood Beach, perto do Sands of Time',
    'event-couples-tattoo': 'Transversal: estúdio de tatuagem do ponto do mapa (outro guia cita o Twa Ponya Tattoo, em La Perle)',
    'event-cool-dog-s-camp': 'Frampton Islands, no leste do condado de Lummox: acampamento dos cães',
    'gta-poi-rf61yvb2': 'Little Cuba: prédio Depósito Desgastado, NW 17th Street; mesa do escritório dos fundos.',
    'gta-poi-ncbdgxpf': 'Mina de Ouro MacAlister: largada na serraria de Moreau',
    'gta-poi-r7jnyn50': 'Hamlet: estrada ao sul, junto ao lago Cottonmouth (perto de Shoeless Keys)',
  };
  // Ponto na divisa: o texto e o mapa do jogo apontam o bairro vizinho
  const HOOD_PONTO = { 'vehicle-request-023': 'Leaf Links' };

  // Tesouros do Kenton: cada um no seu naufrágio, ligado ao ponto do mapa (a Lista agrupa por naufrágio)
  const KENTON = [["Manopla de estanho", "treasure-039", "Nuestra Señora de la Noche", 0], ["Santinho de marfim", "treasure-040", "Nuestra Señora de la Noche", 0], ["Dobrão manchado", "treasure-041", "Nuestra Señora de la Noche", 0], ["Estátua serpentina", "treasure-042", "Nuestra Señora de la Noche", 0], ["Pedra preciosa roxa", "treasure-043", "Nuestra Señora de la Noche", 0], ["Cachimbo de dragão", "treasure-044", "Nuestra Señora de la Noche", 0], ["Castiçal antigo", "treasure-045", "Nuestra Señora de la Noche", 0], ["Caixa de rapé antiga", "treasure-046", "Nuestra Señora de la Ética Laxa", 1], ["Cálice de ouro", "treasure-047", "Nuestra Señora de la Ética Laxa", 1], ["Pingente dourado", "treasure-048", "Nuestra Señora de la Ética Laxa", 1], ["Colher cerimonial", "treasure-049", "Nuestra Señora de la Ética Laxa", 1], ["Dobrão gasto", "treasure-050", "Nuestra Señora de la Ética Laxa", 1], ["Disco cerimonial", "treasure-021", "Urca de Cinco Torres", 2], ["Luva de ouro", "treasure-022", "Urca de Cinco Torres", 2], ["Taça com olhos de jade", "treasure-023", "Urca de Cinco Torres", 2], ["Dobrão enferrujado", "treasure-024", "Urca de Cinco Torres", 2], ["Colar sagrado", "treasure-025", "Urca de Cinco Torres", 2], ["Máscara cerimonial antiga", "treasure-026", "Urca de Cinco Torres", 2], ["Faca cerimonial", "treasure-027", "Nuestra Señora Lujuriosa", 3], ["Dobrão reluzente", "treasure-028", "Nuestra Señora Lujuriosa", 3], ["Estatueta de ouro", "treasure-029", "Nuestra Señora Lujuriosa", 3], ["Caneco com brincos de jade", "treasure-030", "Nuestra Señora Lujuriosa", 3], ["Lhama de ouro", "treasure-031", "Nuestra Señora Lujuriosa", 3], ["Tigela cerimonial", "treasure-032", "Nuestra Señora Lujuriosa", 3], ["Dobrão desgastado", "treasure-033", "Urca de Santa Sierra", 4], ["Relógio de bolso ornamentado", "treasure-034", "Urca de Santa Sierra", 4], ["Sino do Santa Sierra", "treasure-035", "Urca de Santa Sierra", 4], ["Bússola divisora", "treasure-036", "Urca de Santa Sierra", 4], ["Cantil de bolso de prata", "treasure-037", "Urca de Santa Sierra", 4], ["Luneta de latão", "treasure-038", "Urca de Santa Sierra", 4], ["Cálice do amante", "treasure-010", "Estreito de Belpoint", 5], ["Bracelete antigo", "treasure-011", "Estreito de Belpoint", 5], ["Placa de ave", "treasure-012", "Estreito de Belpoint", 5], ["Lingote antigo", "treasure-013", "Estreito de Belpoint", 5], ["Peixe de ouro", "treasure-014", "Estreito de Belpoint", 5], ["Pirata de cerâmica", "treasure-015", "Ponto de mergulho de Bobcat", 6], ["Astrolábio", "treasure-016", "Ponto de mergulho de Bobcat", 6], ["Apito do capitão", "treasure-017", "Ponto de mergulho de Bobcat", 6], ["Ampulheta naval", "treasure-018", "Ponto de mergulho de Bobcat", 6], ["Relógio solar de marfim", "treasure-019", "Ponto de mergulho de Bobcat", 6], ["Fivela de pirata", "treasure-020", "Ponto de mergulho de Bobcat", 6]];
  const TITULO = {
    'gta-poi-e3kmxphq': 'Galeão naufragado', 'gta-poi-pmrpj380': 'Entrega noturna de avião' };
  // Ponto do mapa trocado (o ligado era outro carro ou outro exemplar) ou ligado pela primeira vez
  const RELIGAR = {
    'gta-poi-dgwj8fhd': 'vehicle-request-001',
  };
  const RELIGAR_POR_TITULO = [
    ['Gallivanter Baller ST-D', 'vehicle-request-028', 'Starfish Island (ponto do mapa). Outra cópia citada: Casanova Island, segunda casa ao norte da rua central'],
    ['Grotti Itali RSX', 'vehicle-request-020', 'Centro (ponto do mapa). Outra cópia citada: Status Auto Imports, em Bayside, canto sul da loja'],
    ['Buckingham Jubilee', 'vehicle-request-025', ''],
    ['Pegassi Toros', 'vehicle-request-026', ''],
    ['Pfister Growler', 'vehicle-request-021', ''],
    ['Ocelot Jugular', 'vehicle-request-027', ''],
    ['Buckingham Windsor Drop', 'vehicle-request-024', ''],
    ['Benefactor Dubsta', 'vehicle-request-017', 'Ocean Beach (ponto do mapa). Outra cópia citada: dois estacionados na Status Auto Imports, em Bayside'],
  ];
  // Revista da casa: o ponto ligado era outro exemplar da mesma revista numa loja
  const DESLIGAR = { e0142: 'Key Lento', e0143: 'Key Lento', e0147: 'Bayside' };
  const AVISO = new Map();

  function aplicar() {
    if (typeof pinByGuide === 'undefined' || typeof pointsById === 'undefined') return;
    for (const [eid, pid] of Object.entries(R.pinFix || {})) {
      const e = byId.get(eid), p = pointsById.get(pid);
      if (!e || !p) continue;
      pinByGuide.set(eid, p);
      if (typeof guideByPin !== 'undefined') guideByPin.set(pid, e);
    }
    for (const [eid, hi] of Object.entries(R.whereFix || {})) {
      const e = byId.get(eid);
      if (e && HOODS.includes(String(e.where || '').trim())) e.where = HOODS[hi];
    }
    const ligar = (e, pid) => {
      const p = pointsById.get(pid);
      if (!e || !p) return;
      const old = pinByGuide.get(e.id);
      if (old && typeof guideByPin !== 'undefined' && guideByPin.get(old.id) === e) guideByPin.delete(old.id);
      pinByGuide.set(e.id, p);
      if (typeof guideByPin !== 'undefined') guideByPin.set(pid, e);
    };
    for (const [pid, hood] of Object.entries(HOOD_PONTO)) {
      const p = pointsById.get(pid), h = (R.hoods || []).find((x) => x[0] === hood);
      if (p && h) { p.hood = hood; p.county = (R.counties || {})[h[1]] || p.county; }
    }
    for (const [eid, pid] of Object.entries(RELIGAR)) ligar(byId.get(eid), pid);
    // Descobertas subaquáticas: a Instalação Burg 1 só existia como cofre; o jogo conta 33 descobertas
    if (!byId.has('subaq-burg-1')) {
      const modelo = byId.get('gta-poi-fb3bw9dy');
      if (modelo) {
        const e = Object.assign({}, modelo, {
          id: 'subaq-burg-1', title: 'Instalação Burg 1', mapAlias: 'Burg Facility 1',
          searchAlias: 'Burg Facility 1 Instalação Burg 1 Mile Zero boia amarela',
          locationKey: 'h1beaesn', pinId: 'easter-egg-022', region: 'Condado de Mariana',
          relatedPoints: [], encounterLocations: [], genericSteps: false,
        });
        DATA.entries.splice(DATA.entries.indexOf(modelo), 0, e);
        byId.set(e.id, e);
        ligar(e, 'easter-egg-022');
      }
    }
    // Meditações: um lugar por ficha, com o que conta no jogo (18 sessões; os 100% pedem 15)
    const AMBOS = 'Medite como Jason. Depois troque para a Lucia, volte ao mesmo ponto e medite de novo: cada um conta uma sessão.';
    const MEDIT = [
      ['gta-poi-ktdmz9mh', 'Meditação na casa do Jason', 'Key Lento', 1, [
        'Só no capítulo 1 (dá para perder): depois da conversa de manhã na cozinha, siga a Lucia até a varanda com os aparelhos de treino.',
        'Aceite o convite dela para meditar e fique até o fim da sessão. Conta 1 meditação.',
        'Se perder, a Lucia manda mensagem no capítulo 2 chamando para outro lugar (ficha “Meditação em Port Gellhorn”).']],
      ['g6io-meditation-meditacao-alternativa-a-casa-de-jason', 'Meditação em Port Gellhorn (se perdeu a da casa do Jason)', 'Port Gellhorn', 1, [
        'Só aparece se você perdeu a meditação na casa do Jason no capítulo 1.',
        'No capítulo 2, a Lucia manda mensagem ao Jason chamando para meditar: siga o marcador até Port Gellhorn.',
        'Medite até o fim da sessão. Conta 1 meditação, no lugar da da casa do Jason.'], 'meditation-011'],
      ['gta-poi-t005ym8c', 'Meditação no pântano (Buckskin Swamp)', '', 2, [
        'Vá ao píer de madeira junto à torre de observação, no meio do Pântano Buckskin. Barco ou aerobarco é o jeito mais fácil.', AMBOS]],
      ['gta-poi-jwynnxpa', 'Meditação da areia suave (Capri)', '', 2, [
        'Vá ao banco de areia pequeno na costa oeste de Capri, ao norte de Belpoint. Chegue nadando ou de barco.', AMBOS]],
      ['gta-poi-npfds8m3', 'Meditação da pedra desgastada (Camp Moonflower)', '', 2, [
        'Vá à beira do Rio Emerald, no Camp Moonflower (Emerald Springs).', AMBOS]],
      ['gta-poi-g45yz4xy', 'Meditação das pedras vermelhas (Cânion Manifest)', '', 2, [
        'No Cânion Manifest, perto de onde a ferrovia cruza a estrada. Deixe o carro fora dos trilhos.', AMBOS]],
      ['gta-poi-bjeamwvz', 'Meditação da roda d’água (Moreau)', '', 2, [
        'Vá à roda d’água velha no rio, ao lado das ruínas da Lawton Co. Paper Mill, no sul de Moreau.', AMBOS]],
      ['gta-poi-z45m2rzs', 'Meditação do penhasco saliente (Monte Kalaga)', '', 2, [
        'No Parque Nacional do Monte Kalaga: suba ao penhasco junto à torre que dá vista para a mina, ao norte do Reservatório Kalaga.', AMBOS]],
      ['gta-poi-eqncfd3b', 'Meditação na cachoeira (Tallaloko)', '', 2, [
        'A noroeste de Tallaloko, no rio de frente para a cachoeira.', AMBOS]],
      ['gta-poi-hehgh6yw', 'Meditação à beira-mar (Waning Sands)', '', 2, [
        'Vá às pedras na praia a leste de Waning Sands.', AMBOS]],
      ['gta-poi-kygek9s4', 'Meditação da ascensão (topo do Monte Kalaga)', '', 1, [
        'É a última: só aparece no mapa depois de você fazer todas as outras.',
        'Suba ao círculo de pedras no topo do Monte Kalaga. Precisa do Jason e da Lucia; conta 1 meditação.']],
    ];
    for (const [id, titulo, , vale, passos, pino] of MEDIT) {
      const e = byId.get(id);
      if (!e) continue;
      e.title = titulo;
      e.sessoes = vale;
      e.genericSteps = false;
      e.steps = passos.map((text, i) => ({ id: `md${i + 1}`, text }));
      e.success = vale === 2 ? 'Marque quando tiver meditado com o Jason e com a Lucia.' : 'Marque quando a sessão terminar.';
      if (pino) ligar(e, pino);
    }
    const BURG = {
      'subaq-burg-1': 'a oeste do Terminal Aéreo Mile Zero, ao sul de Riquezas Keys. Lá dentro tem um cofre com meteorito: código 80085 (ficha em Cofres e códigos)',
      'gta-poi-fb3bw9dy': 'perto de Little Hardin Island. O computador da base dá a pista das outras instalações, todas marcadas por boias amarelas',
      'gta-poi-cfnh51ap': 'em Wild Hog Point',
      'gta-poi-gct3jkcw': 'em Southwind',
      'gta-poi-xvazc5tx': 'a leste de Key Lento. No computador tem a mensagem com a pista do cofre da Instalação Burg 1',
    };
    for (const [eid, onde] of Object.entries(BURG)) {
      const e = byId.get(eid);
      if (!e) continue;
      e.genericSteps = false;
      e.steps = [
        { id: 's01', text: `Procure a boia amarela no mar, ${onde}.` },
        { id: 's02', text: 'Vista o equipamento de mergulho (Island Dreams ou barcos do Kenton) e mergulhe logo abaixo da boia.' },
        { id: 's03', text: 'Entre na base submersa pela escotilha. A descoberta conta quando você chega nela.' },
      ];
    }
    for (const [titulo, pid, naufragio, ordem] of KENTON) {
      const e = DATA.entries.find((x) => x.cat === 'Tesouros do Kenton' && x.title === titulo);
      if (!e) continue;
      e.wreck = naufragio; e.wreckOrder = ordem;
      e.where = `Naufrágio: ${naufragio}`;
      ligar(e, pid);
    }
    for (const [title, pid, txt] of RELIGAR_POR_TITULO) {
      const e = DATA.entries.find((x) => x.cat === 'Lista de desejos do Randy' && x.title === title);
      if (!e) continue;
      ligar(e, pid);
      if (txt) MANUAL[e.id] = txt;
    }
    for (const [eid, hood] of Object.entries(DESLIGAR)) {
      const e = byId.get(eid), p = pinByGuide.get(eid);
      if (!e) continue;
      if (p) { pinByGuide.delete(eid); if (typeof guideByPin !== 'undefined' && guideByPin.get(p.id) === e) guideByPin.delete(p.id); }
      const h = (R.hoods || []).find((x) => x[0] === hood);
      e.hood = hood; if (h) { const c = (R.counties || {})[h[1]] || e.county; e.county = c; e.region = c; e.zone = c; }
    }
    for (const [eid, txt] of Object.entries(MANUAL)) {
      const e = byId.get(eid);
      if (!e || !txt) continue;
      e.where = txt;
      const st = (e.steps || []).find((x) => /^Vá a: /.test(x.text));
      if (st) st.text = `Vá a: ${txt}.`;
      AVISO.delete(eid);
    }
    for (const [eid, [a, b]] of Object.entries(R.conflito || {})) if (!MANUAL[eid] && !DESLIGAR[eid]) AVISO.set(eid, [HOODS[a], HOODS[b]]);
    for (const [eid, t] of Object.entries(TITULO)) { const e = byId.get(eid); if (e) e.title = t; }

    for (const e of DATA.entries) {
      const p = pinByGuide.get(e.id);
      if (!p || !p.hood) continue;
      e.hood = p.hood; e.county = p.county; e.region = p.county; e.zone = p.county;
    }
    try { window.leonidaFillRegion && window.leonidaFillRegion(document.getElementById('region'), true, DATA.entries); } catch (_) { /* segue */ }
    try { if (typeof render === 'function') render(); } catch (_) { /* segue */ }
  }

  const prevCard = card;
  window.card = card = function (e) {
    let html = prevCard(e);
    const a = AVISO.get(e.id);
    if (a) html = html.replace('<div class="tags">', `<p class="v2-loc-warn">Ponto do mapa em <b>${esc(a[1])}</b>. O texto do guia cita ${esc(a[0])}: confira no jogo.</p><div class="tags">`);
    return html;
  };
  window.LEONIDA_LOC_AVISO = AVISO;

  if (document.readyState === 'complete') aplicar(); else window.addEventListener('load', aplicar);
})();
