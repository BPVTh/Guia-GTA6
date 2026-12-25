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

  /* Veículos de destaque que estavam também em "Veículos" (mesmo ponto no mapa) */
  const dest = new Map(DATA.entries.filter((e) => e.cat === 'Veículos de destaque' && e.pinId).map((e) => [e.pinId, e]));
  for (const v of DATA.entries.filter((e) => e.cat === 'Veículos' && /^e0\d+$/.test(e.id) && e.pinId)) {
    const d = dest.get(v.pinId);
    if (d) merge(d.id, [v.id]);
  }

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

  /* Quem apontava para uma ficha que saiu passa a apontar para a que ficou */
  window.LEONIDA_FUNDIDAS = alias;
  const fix = (id) => alias[id] || id;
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
