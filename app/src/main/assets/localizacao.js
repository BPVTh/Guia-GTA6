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
  const TITULO = { 'gta-poi-pmrpj380': 'Entrega noturna de avião' };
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
