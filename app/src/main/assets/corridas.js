/* Guia de Leonida — organiza as corridas por lugar e série e junta os desafios de corrida repetidos.
   Mantém os ids das fichas do mapa (o progresso continua valendo). */
(function () {
  if (typeof DATA === 'undefined') return;
  let st = {};
  try { st = (typeof state !== 'undefined' && state) || {}; } catch (e) { st = {}; }
  const byEN = new Map();
  for (const e of DATA.entries) {
    for (const k of [e.nameEN, e.searchAlias, e.mapAlias]) if (k && !byEN.has(k)) byEN.set(k, e);
  }
  const pad = (n) => String(n).padStart(2, '0');

  /* ---------- 1. Corridas contra pilotos (40 do menu Atividades + a volta de apresentação) ---------- */
  const LUGAR = {
    hit: 'VC Corre Solto (Hit ’N’ Run VC)', ac: 'Biscoiteiros Animais (Animal Crackers)', gel: 'Pista de Gellhorn',
    boone: 'Circuito Boone', amb: 'Autódromo Ambrosia', mud: 'Clube de Lama Caipiração',
  };
  const SERIE = {
    'hit-rua': ['Corrida de rua (Little Cuba)', 'Libera no capítulo 3 com o Yago (“Participe de uma corrida de rua”, em Salton).'],
    'hit-salton': ['Salton', 'Libera depois das corridas de rua do Yago. Encontro noturno em Salton, Vice City.'],
    'hit-gloriana': ['Gloriana Key', 'Libera depois das corridas de rua do Yago. Encontro em Gloriana Key.'],
    'hit-ocean': ['Ocean Beach', 'Libera depois das corridas de rua do Yago. Encontro em Ocean Beach; aceita carros até nota 999.'],
    'ac-bigpine': ['Big Pine', 'Celeiro perto da curva a oeste do rio, em Big Pine (Grassrivers).'],
    'ac-grayson': ['Grayson', 'Posto na via litorânea a oeste da rodovia, em Grayson.'],
    'ac-ranchers': ['Ranchers', 'Ranchers Country Bar, na via marginal de Millport. Aceita carros até nota 999.'],
    'ac-redshaw': ['Redshaw’s', 'Loja Redshaw’s na curva a noroeste da Represa Dawson. Aceita carros até nota 999.'],
    'gel-intro': ['Introdução (volta com o Beau)', 'Capítulo 2: leia o folheto na recepção do Starlet Motel e fale com o Beau nas garagens dos boxes. É uma volta supervisionada abaixo de 1:00.'],
    'gel-pg': ['Amadores (Keep It PG)', 'Libera depois da Introdução. Inscrição na tenda azul do paddock, a noroeste do prédio dos boxes (organizador: Wade). Carro de rua com nota 500 a 780 no asfalto.'],
    'gel-moto': ['Superbikes (motos)', 'Libera ao terminar em 1º, 2º ou 3º nas corridas amadoras (Keep It PG). Moto esportiva com nota 700 a 999 no asfalto.'],
    'gel-super': ['Supercarros', 'Libera ao terminar em 1º, 2º ou 3º nas corridas amadoras (Keep It PG). Supercarro com nota 700 a 999 no asfalto.'],
    'boone': ['Supercarros (eliminação)', 'Circuito Boone, a sudoeste de Hamlet. Corrida de eliminação: o último de cada volta sai.'],
    'amb': ['Demolição (só carro alugado)', 'Autódromo Ambrosia, ao norte de Ambrosia. Aparece no mapa quando você passa perto. Só com carro alugado lá.'],
    'mud-terra': ['Pista de terra', 'Libera em “Thrillbillies” (conheça o clube de lama). Veículo de terra com nota 500 a 999.'],
    'mud-oval': ['Oval de lama', 'Libera em “Thrillbillies” (conheça o clube de lama). Veículo de terra com nota 500 a 999.'],
  };
  // [nome EN, nº no menu, lugar, série, nº na série, voltas, pilotos, prêmio máximo]
  const R = [
    ['Hit \'N\' Run VC - Little Cuba Run', 1, 'hit', 'hit-rua', 1, 1, 4, 'US$ 2.500'],
    ['Hit \'N\' Run VC - Mural Tour', 2, 'hit', 'hit-rua', 2, 1, 4, 'US$ 3.150'],
    ['Hit \'N\' Run VC - Shoreline', 3, 'hit', 'hit-salton', 1, 1, 6, 'US$ 1.500'],
    ['Hit \'N\' Run VC - Freeway Run', 4, 'hit', 'hit-salton', 2, 1, 6, 'US$ 1.900'],
    ['Hit \'N\' Run VC - Airport Run', 5, 'hit', 'hit-salton', 3, 1, 6, 'US$ 2.250'],
    ['Hit \'N\' Run VC - Port Cruise', 6, 'hit', 'hit-gloriana', 1, 1, 6, 'US$ 2.500'],
    ['Hit \'N\' Run VC - The Tunnel', 7, 'hit', 'hit-gloriana', 2, 1, 8, 'US$ 3.150'],
    ['Hit \'N\' Run VC - Rialto Run', 8, 'hit', 'hit-ocean', 1, 1, 6, 'US$ 5.000'],
    ['Hit \'N\' Run VC - Beach Blast', 9, 'hit', 'hit-ocean', 2, 2, 4, 'US$ 6.000'],
    ['Animal Crackers - Wetlands Circuit', 10, 'ac', 'ac-bigpine', 1, 2, 8, 'US$ 2.500'],
    ['Animal Crackers - Landfill', 11, 'ac', 'ac-bigpine', 2, 1, 6, 'US$ 3.150'],
    ['Animal Crackers - Red Canyon Run', 12, 'ac', 'ac-grayson', 1, 1, 8, 'US$ 2.500'],
    ['Animal Crackers - Farm Tour', 13, 'ac', 'ac-grayson', 2, 1, 6, 'US$ 3.150'],
    ['Animal Crackers - Golf Tour', 14, 'ac', 'ac-ranchers', 1, 1, 8, 'US$ 4.000'],
    ['Animal Crackers - Log Jam', 15, 'ac', 'ac-ranchers', 2, 1, 6, 'US$ 5.000'],
    ['Animal Crackers - Strip Mine', 16, 'ac', 'ac-redshaw', 1, 1, 8, 'US$ 4.000'],
    ['Animal Crackers - Mountainside', 17, 'ac', 'ac-redshaw', 2, 1, 6, 'US$ 5.000'],
    ['Gellhorn Raceway - Introduction', 0, 'gel', 'gel-intro', 0, 1, 1, ''],
    ['Gellhorn Raceway - Basic Loop', 18, 'gel', 'gel-pg', 1, 5, 16, 'US$ 2.500'],
    ['Gellhorn Raceway - Short Loop', 19, 'gel', 'gel-pg', 2, 3, 16, 'US$ 2.500'],
    ['Gellhorn Raceway - Intermediate Loop CCW', 20, 'gel', 'gel-pg', 3, 3, 16, 'US$ 3.150'],
    ['Gellhorn Raceway - Long Loop', 21, 'gel', 'gel-pg', 4, 2, 16, 'US$ 3.750'],
    ['Gellhorn Raceway Rallycross Loop', 22, 'gel', 'gel-pg', 5, 0, 16, ''],
    ['Gellhorn Raceway - Short Loop CCW', 23, 'gel', 'gel-moto', 1, 3, 16, 'US$ 4.000'],
    ['Gellhorn Raceway - Long Loop CCW', 24, 'gel', 'gel-moto', 2, 2, 16, 'US$ 5.000'],
    ['Gellhorn Raceway - Full Loop CCW', 25, 'gel', 'gel-moto', 3, 2, 16, 'US$ 6.000'],
    ['Gellhorn Raceway - Basic Loop CCW', 26, 'gel', 'gel-super', 1, 5, 16, 'US$ 4.000'],
    ['Gellhorn Raceway - Intermediate Loop', 27, 'gel', 'gel-super', 2, 3, 16, 'US$ 5.000'],
    ['Gellhorn Raceway - Full Loop', 28, 'gel', 'gel-super', 3, 2, 16, 'US$ 6.000'],
    ['Boone Speedway - Oval', 29, 'boone', 'boone', 1, 5, 12, 'US$ 1.500'],
    ['Boone Speedway - Figure 8', 30, 'boone', 'boone', 2, 6, 12, 'US$ 1.900'],
    ['Ambrosia Raceway - Oval', 31, 'amb', 'amb', 1, 6, 12, 'US$ 1.900'],
    ['Ambrosia Raceway - Figure 8', 32, 'amb', 'amb', 2, 8, 12, 'US$ 3.150'],
    ['Thrillbilly Mud Club - Trash Dash', 33, 'mud', 'mud-terra', 1, 2, 12, 'US$ 1.500'],
    ['Thrillbilly Mud Club - Sludge Rush', 34, 'mud', 'mud-terra', 2, 2, 12, 'US$ 1.900'],
    ['Thrillbilly Mud Club - Dirt Slam', 35, 'mud', 'mud-terra', 3, 3, 12, 'US$ 2.500'],
    ['Thrillbilly Mud Club - Muck Scramble', 36, 'mud', 'mud-terra', 4, 1, 12, 'US$ 4.000'],
    ['Thrillbilly Mud Club - Hog Hustle', 37, 'mud', 'mud-terra', 5, 2, 12, 'US$ 3.150'],
    ['Thrillbilly Mud Club - Big Mud', 38, 'mud', 'mud-terra', 6, 1, 12, 'US$ 6.000'],
    ['Thrillbilly Mud Club - Skid Loop', 39, 'mud', 'mud-oval', 1, 3, 8, 'US$ 1.900'],
    ['Thrillbilly Mud Club - Figure 8 Blitz', 40, 'mud', 'mud-oval', 2, 4, 8, 'US$ 3.150'],
  ];
  const cleanName = (t) => t.replace(/^\d+\s*·\s*/, '').replace(/^.*? - /, '').replace(/^Pista de Gellhorn - /, '');
  for (const [en, num, lugar, serie, n, voltas, pilotos, premio] of R) {
    const e = byEN.get(en);
    if (!e) continue;
    const [sNome, sLibera] = SERIE[serie];
    const nome = cleanName(e.title).replace(/^Clube de Lama Caipiração - /, '');
    const CURTO = { hit: 'VC Corre Solto', ac: 'Biscoiteiros', gel: 'Gellhorn', boone: 'Boone', amb: 'Ambrosia', mud: 'Clube de Lama' };
    e.title = num ? `${pad(num)} · ${CURTO[lugar]} · ${sNome}${n && !['boone', 'amb'].includes(serie) ? ` ${n}` : ''}: ${nome}`
      : '00 · Gellhorn · Introdução com o Beau (faça antes das outras de Gellhorn)';
    e.cat = e.catOrig = 'Corridas';
    e.raceGroup = LUGAR[lugar];
    e.raceSeries = sNome;
    e.unlock = sLibera;
    e.facts = Object.assign({}, e.facts || {}, {
      'Lugar': LUGAR[lugar], 'Série': n ? `${sNome} · ${n}` : sNome,
      ...(num ? { 'Nº no menu Atividades': String(num) } : {}),
      ...(voltas ? { 'Voltas': String(voltas) } : {}), ...(pilotos > 1 ? { 'Pilotos': String(pilotos) } : {}),
      ...(premio ? { 'Prêmio máximo': premio } : {}), 'Como libera': sLibera,
    });
    if (!num) e.facts['Conta para os 100%'] = 'Não (mas libera as outras)';
  }

  /* ---------- 2. Desafios de corrida: só uma ficha para cada um ---------- */
  const EXTRAS = window.LEONIDA_EXTRAS || [];
  const extras = [...DATA.entries, ...EXTRAS].filter((e) => /^x-corrida-desafio-/.test(e.id));
  const TRIAL_EN = ['Boone Speedway Trial', 'Ambrosia Raceway Trial', 'Gellhorn Dragway Trial', 'Gellhorn Raceway Trial', 'Mud Club Hill Climb Trial',
    'Mud Club Swamp Run Trial', 'Mud Club Drag Trial', 'Mud Club Oval Trial', 'Mud Club Air Time Stunt Run', 'Mud Club Dirt Track Trial',
    'Waning Sands Motocross Stunt Run', 'Hamlet BMX Stunt Run', 'Kalaga Cycling Trial'];
  const remove = new Set();
  TRIAL_EN.forEach((en, i) => {
    const main = byEN.get(en);
    if (!main) return;
    const dup = extras.find((x) => x.title === en);
    if (dup) {
      // junta as informações e o progresso das duas fichas
      const gold = dup.facts?.['Ouro'];
      main.facts = Object.assign({}, main.facts || {}, dup.facts || {});
      const have = new Set((main.steps || []).map((s) => s.text));
      const add = (dup.steps || []).filter((s) => !have.has(s.text)).map((s, k) => ({ id: `d${pad(k + 1)}`, text: s.text }));
      main.steps = [...add, ...(main.steps || [])];
      if (!main.where && dup.where) main.where = dup.where;
      if (gold && !main.success) main.success = `Ouro: ${gold}.`;
      if (st[dup.id]?.done && !st[main.id]?.done) st[main.id] = Object.assign(st[main.id] || {}, { done: true });
      remove.add(dup.id);
    }
    main.cat = main.catOrig = 'Desafios de corrida';
    main.raceGroup = /Mud Club/.test(en) ? LUGAR.mud : /Gellhorn/.test(en) ? LUGAR.gel : /Boone/.test(en) ? LUGAR.boone : /Ambrosia/.test(en) ? LUGAR.amb : 'Outros lugares';
    const nome = cleanName(main.title).replace(/^Clube de Lama Caipiração - /, '');
    main.title = `${pad(i + 1)} · ${nome}`;
    main.unlock = main.unlock || 'As provas aparecem no mapa quando você chega a 100 metros. As de Gellhorn pedem a Introdução com o Beau.';
  });
  for (const arr of [DATA.entries, EXTRAS]) for (let i = arr.length - 1; i >= 0; i--) if (remove.has(arr[i].id)) arr.splice(i, 1);

  window.LEONIDA_RACE_GROUPS = Object.values(LUGAR);
})();
