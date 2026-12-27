/* Pedidos dos contatos: o que o Moses, o Randy e o Bret pedem, um por um.
   Fichas que já existiam (pontos do mapa) ganham o passo a passo e mantêm o mesmo id,
   então o que já foi marcado continua marcado. Tudo offline. */
(function () {
  'use strict';
  if (typeof DATA === 'undefined') return;
  const byId = new Map(DATA.entries.map((e) => [e.id, e]));
  const steps = (prefix, list) => list.map((text, i) => ({ id: `${prefix}${String(i + 1).padStart(2, '0')}`, text }));
  const base = (o) => ({
    region: 'Leonida / várias regiões', chapter: 0, how: '', source: '', reward: '', alert: '', target: 0, kind: 'extra',
    unlock: '', edition: 'Base', code: '', certainty: 'Documentado', order: 640, prep: '', success: '', detail: '',
    revised: false, facts: {}, searchAlias: '', ...o,
  });
  function patch(id, o) {
    const e = byId.get(id);
    if (!e) return;
    if (o.steps) o.steps = steps('p', o.steps);
    if (o.title && o.title !== e.title) e.searchAlias = [e.searchAlias, e.title].filter(Boolean).join(' ');
    Object.assign(e, o, { facts: { ...(e.facts || {}), ...(o.facts || {}) } });
  }
  function add(o) {
    if (byId.has(o.id)) return;
    const e = base({ ...o, steps: steps('p', o.steps) });
    DATA.entries.push(e);
    byId.set(e.id, e);
  }

  /* ---------- Moses: 7 carros, nesta ordem ---------- */
  const M = 'Veículos para o Moses';
  const moses = [
    ['gta-poi-wxw0xgrm', 1, 'Canis ’82 Crawler (branco)', 'Pátio do Trader’s Union, Gellhorn Avenue, Port Gellhorn', 'Lucia, no capítulo 2',
      ['Depois de conhecer o Moses, comece “Motorista da rodada” com a Lucia.', 'O Crawler branco está em conserto atrás do portão trancado do pátio do Trader’s Union.', 'Leve-o à oficina do Moses. Com essa entrega, os outros seis pedidos são liberados.']],
    ['gta-poi-b0v8gy95', 2, 'Declasse Yosemite 1500', 'Bastion Street, sudoeste de Port Gellhorn', 'Jason ou Lucia',
      ['Vá à área de busca na Bastion Street.', 'O Yosemite está preso a um guincho na frente de uma casa. Se a garagem estiver vazia, procure o guincho saindo pela rua.', 'Solte o carro e leve-o à oficina do Moses.']],
    ['gta-poi-ajzws1g9', 3, 'Karin Futo', 'Galpão dos correios na ponta sul de Draper Island', 'Jason ou Lucia',
      ['Vá ao galpão dos correios no sul de Draper Island.', 'Siga os trilhos até o lado noroeste e entre pela porta do escritório.', 'Lá dentro, o botão ao lado da porta de enrolar abre a saída. Leve o Futo ao Moses.']],
    ['gta-poi-erctcy1y', 4, 'Annis Hellion', 'Orchard Avenue, ao sul da oficina do Moses', 'Jason ou Lucia',
      ['Procure na Orchard Avenue o bangalô com um cachorro no quintal.', 'O Hellion está na garagem descoberta da casa.', 'Leve-o à oficina do Moses.']],
    ['gta-poi-d17gps5z', 5, 'BF Bandito (buggy prateado)', 'Trilha de terra no nordeste do Pântano Buckskin', 'Jason ou Lucia',
      ['Vá à trilha de terra no nordeste do Pântano Buckskin.', 'O Bandito é o buggy prateado no meio dos outros fora de estrada. Escaneie com o WAiNK para marcá-lo no minimapa.', 'Leve-o à oficina do Moses.']],
    ['gta-poi-dgwj8fhd', 6, 'Declasse Vamos', 'Garagem separada a leste da casa na Rockledge Road, fora de Grayson', 'Jason ou Lucia',
      ['Vá à casa da Rockledge Road, fora de Grayson.', 'Na garagem separada, a leste da casa, digite o código 2727 no teclado e aperte o botão à direita da porta.', 'Leve o Vamos à oficina do Moses.']],
    ['gta-poi-f6k20812', 7, 'Western Nightblade (moto laranja)', 'Clube de motos Final Chapter, Birch Street, Ambrosia', 'Jason ou Lucia',
      ['Vá ao clube de motos Final Chapter, na Birch Street, em Ambrosia.', 'A Nightblade laranja fica no fundo do térreo do galpão central.', 'Abra o portão do complexo antes de sair pilotando e leve a moto ao Moses.', 'Depois da última entrega, o Moses manda mensagem sobre um presente: o Sultan dele, na garagem menor ao lado da oficina.']],
  ];
  for (const [id, n, title, where, who, st] of moses) {
    patch(id, { title, cat: M, catOrig: M, where, chapter: 2, steps: st, order: 600 + n, facts: { 'Pedido': `${n} de 7`, Personagem: who, 'Entregar em': 'Oficina do Moses, Port Gellhorn' }, searchAlias: `moses pedido ${title}` });
  }

  /* ---------- Randy: os 15 carros da lista e os pedidos extras ---------- */
  const R = 'Lista de desejos do Randy';
  const entregaR = 'Entregue na Leonida Auto World, em Balsero (Vice City). Sem amassados ele paga mais; há um posto em frente à loja para consertar antes.';
  const randy = [
    [1, 'gta-poi-gfdz46wm', 'Piccia Furia', 'Vespucci Island: segunda casa ao norte da rua central', 20200],
    [2, 'x-randy-baller', 'Gallivanter Baller ST-D', 'Casanova Island: segunda casa ao norte da rua central', 20200],
    [3, 'gta-poi-yqsrexck', 'Pegassi Vitello', 'Garagem da direita de uma mansão na Flamingo Parkway, Waning Sands (Leonard County)', 17150],
    [4, 'x-randy-itali', 'Grotti Itali RSX', 'Status Auto Imports, Bayside: canto sul, dentro da loja', 16600],
    [5, 'gta-poi-ztmt87bh', 'Pegassi Tempesta', 'Vespucci Island: quarta casa ao norte da rua central', 16300],
    [6, 'x-randy-jubilee', 'Buckingham Jubilee', 'Status Auto Imports, Bayside: atrás do balcão da frente', 15650],
    [7, 'gta-poi-xen1zxjb', 'Pegassi ’96 Infernus', '7º andar do estacionamento do pátio da polícia, sudoeste de Crosstown', 15600],
    [8, 'gta-poi-a3hxq38g', 'Ascot Paragon', 'Status Auto Imports, Bayside: dentro da loja', 14755],
    [9, 'x-randy-toros', 'Pegassi Toros', 'Showroom hexagonal do meio, nordeste de Southside', 13250],
    [10, 'x-randy-growler', 'Pfister Growler', 'Showroom hexagonal do norte, nordeste de Southside', 12100],
    [11, 'x-randy-jugular', 'Ocelot Jugular', 'Garagem trancada ao lado de uma casa em Belville, ao norte do PeeWee’s', 9650],
    [12, 'gta-poi-r4t46e0v', 'Bravado Gauntlet Hellfire', 'Estacionamento coberto de um hotel em Capri, a sudoeste do Hair by Clair', 9200],
    [13, 'x-randy-windsor', 'Buckingham Windsor Drop', 'Status Auto Imports, Bayside: dois dentro da loja', 7100],
    [14, 'x-randy-dubsta', 'Benefactor Dubsta', 'Status Auto Imports, Bayside: dois estacionados do lado de fora, à esquerda da entrada', 5650],
    [15, 'gta-poi-gdyeg1mf', 'Bravado Banshee', 'Showroom hexagonal do meio, nordeste de Southside (o mesmo do Toros)', 3150],
  ];
  const fmt = (v) => 'US$ ' + v.toLocaleString('pt-BR');
  for (const [n, id, title, where, pay] of randy) {
    const o = {
      title, cat: R, catOrig: R, where, chapter: 3, order: 700 + n, reward: `${fmt(pay)} (preço base, antes de descontar avarias)`,
      steps: [`Vá a: ${where}.`, 'Carros de luxo pedem o Key Cloner (o clonador de chaves que o Randy dá em “Clonando chaves e fazendo grana”). Cuidado com alarme e seguranças.', entregaR],
      facts: { 'Pedido': `${n} de 15`, 'Pagamento': fmt(pay), Personagem: 'Jason ou Lucia' }, searchAlias: `randy lista de desejos ${title}`,
    };
    if (id.startsWith('x-')) add({ id, ...o }); else patch(id, o);
  }
  const randyExtra = [
    ['gta-poi-btz2cfjv', 'Granforma Zorrusso (missão da história)', 'Missão “Clonando chaves e fazendo grana”, capítulo 3', ['É o carro da própria missão da história que abre a lista. Não precisa achar outro.', 'Ao terminar, você recebe o Key Cloner e a lista do Randy aparece em Mapa → Roubos → Lista de desejos do Randy.']],
    ['gta-poi-drwcfd7e', 'Declasse Mamba GT (“Dale Mamba”)', 'Mansão vigiada em Leaf Links', ['Aparece depois de umas cinco entregas da lista.', 'O carro fica numa mansão vigiada em Leaf Links: entre preparado para seguranças.', 'Concluir libera para sempre registrar e vender carros com rastreador avançado.']],
    ['x-randy-thrax', 'Truffade Thrax (“Thrax da mansão”)', 'Dalton Island, junto ao arco do Spa Splendido', ['Aparece depois de fechar a lista.', 'O Thrax é vigiado e fica estacionado no arco do Spa Splendido, em Dalton Island.', 'Saia da ilha pela balsa do lado norte e leve o carro ao Randy.', 'Depois vem “Dia de entrega”: dirija o Mamba ou o Thrax no comboio de exportação até o porto. Dá US$ 25 mil e o troféu Supply & Demand.']],
    ['gta-poi-k14cmdg8', 'Invetero Coquette D10', 'Pedido separado do Randy', ['O Randy pede o Coquette D10 num pedido à parte, fora dos 15.', 'Os guias não dão um local fixo: o ponto do mapa mostra onde ele já foi visto.']],
    ['x-randy-avulsos', 'Übermacht Cypher, Grotti Carbonizzare e Pfister Neon', 'Sem local fixo', ['Esses três não têm lugar fixo.', 'Se achar um deles na cidade e aparecer a opção de entregar, leve ao Randy.']],
  ];
  randyExtra.forEach(([id, title, where, st], i) => {
    const o = { title, cat: R, catOrig: R, where, chapter: 3, order: 720 + i, steps: st, facts: { 'Pedido': 'Extra (fora dos 15)', Personagem: 'Jason ou Lucia' }, searchAlias: `randy ${title}` };
    if (id.startsWith('x-')) add({ id, ...o }); else patch(id, o);
  });

  /* ---------- Bret: as 15 listas de alvos ---------- */
  const B = 'Listas de alvos do Bret';
  const pts = (re) => DATA.entries.filter((e) => e.cat === 'Caça' && re.test(e.title)).map((e) => e.id);
  const regra = 'Entregue a carcaça em estado Bom ou Perfeito. Bichos grandes (javali, urso, crocodilo, jacaré) são entregues com uma foto pelo celular; os menores vão na caçamba da picape.';
  const decks = [
    [1, 'Corça e cervo', [['Corça (cariacu fêmea)', null], ['Cervo (cariacu macho)', /^Cariacu macho notável/]], 'Rifle Killtelligence SM-69', 'Rifle Wortham W-22 e cerca de US$ 885'],
    [2, 'Peru, cangambá e javali', [['Peru-branco-selvagem', /^Peru-branco/], ['Cangambá-pintado', null], ['Javali selvagem', /^Javali selvagem notável/]], '', 'Cerca de US$ 2.350'],
    [3, 'Sapo, ratão e varano', [['Sapo-cururu', null], ['Ratão-do-banhado', null], ['Varano-do-nilo', null]], '', 'Cerca de US$ 920'],
    [4, 'Raposa, cascavel e tatu', [['Raposa-dourada', /^Raposa-dourada/], ['Cascavel-diamante', null], ['Tatu', null]], '', 'Cerca de US$ 3.100 e a roupa camuflada Killtelligence'],
    [5, 'Trio negro', [['Coiote-do-norte preto', /^Coiote-do-norte preto/], ['Raposa-preta', /^Raposa-preta/], ['Pantera-negra', /^Pantera-negra/]], 'Hawk & Little Mediator', 'Cerca de US$ 7.250'],
    [6, 'Crocodilo, mocassim e coelho', [['Crocodilo-americano', /^Crocodilo notável/], ['Mocassim-d’água (cobra)', null], ['Coelho-do-pântano', null]], '', 'Cerca de US$ 1.100'],
    [7, 'Guaxinim, ganso e lontra', [['Guaxinim albino (só à noite, depois das 19h30)', /^Guaxinim-do-norte albino/], ['Ganso-do-canadá', null], ['Lontra-de-rio-branca', /^Lontra-de-rio-branca/]], '', 'Cerca de US$ 3.755'],
    [8, 'Gambá, javali e urso', [['Gambá Gloriana (aparece à noite)', null], ['Javali selvagem manchado', /^Javali selvagem manchado/], ['Urso-negro', /^Urso-negro/]], '', 'Cerca de US$ 3.500'],
    [9, 'Tartaruga, iguana e lince', [['Tartaruga-caixa-da-Costa-do-Golfo', /^Tartaruga-caixa/], ['Iguana-azul', /^Iguana-azul/], ['Lince-preto', /^Lince-preto/]], '', 'Cerca de US$ 5.100, o rifle de precisão Shrewsbury SMS-01 e uma camisa'],
    [10, 'Rato, jacaré e pato', [['Rato-almiscarado', null], ['Jacaré-americano albino', /^Jacaré-americano albino/], ['Pato-mosqueado mosaico', null]], '', 'Cerca de US$ 5.600'],
    [11, 'Iguana, tartaruga e cervo', [['Iguana super-vermelha', null], ['Tartaruga-de-casco-mole', null], ['Cervo malhado (cariacu malhado macho)', /^Cariacu malhado/]], '', 'Cerca de US$ 4.000'],
    [12, 'Coiote, coelho e caimão', [['Coiote-do-norte prateado', /^Coiote-do-norte prateado/], ['Coelho-cauda-de-algodão manchado (estradas de Gullet Marsh e Pelican River)', /^Coelho-cauda/], ['Caimão-de-óculos albino', /^Caiman-de-óculos albino/]], '', 'Cerca de US$ 6.900'],
    [13, 'Pantera única', [['Pantera única (agressiva): Belpoint Island, a oeste de Capri; vá de barco ou helicóptero', /^Pantera notável/]], 'Rifle Killtelligence SM-69', 'Cerca de US$ 15.000'],
    [14, 'Coiote único', [['Coiote único: fazendas ao norte de Belville, inclusive nas valas com água', /^Coiote notável/]], 'Hawk & Little Mediator', 'Cerca de US$ 16.750'],
    [15, 'Raposa-branca única', [['Raposa-branca única: lagos pequenos em volta da Howe Dairy, norte de Emerald Springs', /^Raposa-branca notável/]], 'Hawk & Little Mediator', 'Cerca de US$ 18.250 e a picape Rebel do Bret'],
  ];
  for (const [n, name, animals, weapon, reward] of decks) {
    const related = animals.flatMap(([, re]) => (re ? pts(re) : []));
    const st = animals.map(([a]) => `Cace: ${a}.`);
    if (weapon) st.push(`Arma recomendada: ${weapon}.`);
    st.push(n >= 14 ? 'Entregue pessoalmente ao Bret, na Killtelligence Provisions.' : regra);
    add({
      id: `x-bret-lista-${String(n).padStart(2, '0')}`, title: `Lista ${n}: ${name}`, cat: B, catOrig: B, chapter: 2, order: 800 + n,
      where: 'O Bret marca as áreas de busca: abra Mapa → Atividades → Lista de alvos.', reward, steps: st,
      facts: { 'Lista': `${n} de 15`, Personagem: 'Só o Jason', 'Animais': String(animals.length) },
      relatedPoints: related, searchAlias: `bret killtelligence target deck caça ${animals.map(([a]) => a).join(' ')}`,
    });
  }



  /* ---------- Wyman: carcaças com o local de cada uma ---------- */
  const W = 'Ache carros para o Wyman';
  const wyFlow = 'Escaneie a carcaça com o WAiNK. Quando todas as carcaças do projeto estiverem escaneadas, o Wyman pede o pagamento pelo BuckMe (cerca de US$ 1.500 por carro). Depois de um tempo, um marcador W mostra o carro pronto no ferro-velho dele, perto de Capri. Registre no Pay ’n’ Spray (US$ 100) ou guarde numa garagem sua.';
  const wy = [
    ['gta-poi-js72sye9', 1, 'Transgressor', 1, 3, 'Port Gellhorn', 'Parque de trailers da Tanglewood Lane, ao norte da Sarena’s Bargain Store: num trecho asfaltado no pasto dos porcos (pule o muro).', 'wyman-car-001'],
    ['gta-poi-wtzxfj6v', 1, 'Transgressor', 2, 3, 'Norte de Port Gellhorn', 'Gellhorn Avenue: desça pela lateral direita da casa azul com o jardim de girassóis até a garagem dos fundos.', 'wyman-car-002'],
    ['gta-poi-btpgxj7w', 1, 'Transgressor', 3, 3, 'Ponta sul de Port Gellhorn', 'Atrás de uma cabana de madeira, ao lado de uma cerca quebrada.', 'wyman-car-003'],
    ['gta-poi-dwvtcapg', 2, 'Riata', 1, 3, 'Key Lento', 'Sunset Drive, em frente ao pátio da polícia: embaixo da casa sobre palafitas, na frente de um barracão.', 'wyman-car-004'],
    ['gta-poi-hn4w01nt', 2, 'Riata', 2, 3, 'Southwind', 'No fim da Cangrejo Street, a oeste do posto Xero: embaixo da garagem coberta (carport).', 'wyman-car-005'],
    ['gta-poi-qaykjqgm', 2, 'Riata', 3, 3, 'Shoreless Keys', 'Old Fort Road, ao norte do Grassrivers Cafe & Deli: atrás do posto abandonado (muita polícia por perto).', 'wyman-car-006'],
    ['gta-poi-t0sc574s', 3, 'Mamba GT', 1, 4, 'Leste de Gellhorn', 'Ao norte da Penitenciária Estadual de Leonida: abra a garagem da casa de fazenda cinza.', 'wyman-car-007'],
    ['gta-poi-w8mm6fyf', 3, 'Mamba GT', 2, 4, 'Ambrosia', 'No beco ao sul do posto Xero: abra a porta cinza da garagem do prédio verde.', 'wyman-car-008'],
    ['gta-poi-xrm2evmq', 3, 'Mamba GT', 3, 4, 'Norte de Moreau', 'Ponte quebrada ao norte da Buck Creek Country Store: desça pela trilha até a água (escaneie de cima da ponte se preferir).', 'wyman-car-009'],
    ['gta-poi-f3e7pfhs', 3, 'Mamba GT', 4, 4, 'Thrillbilly Mud Club', 'No lago a leste da pista de terra do clube de lama: o carro está dentro da água.', 'wyman-car-010'],
    ['gta-poi-g2yhz6df', 4, 'Kit Car', 1, 5, 'Salton', 'Willie’s Service Center, na SW 7th Avenue: arrombe a garagem (dispara o alarme).', 'wyman-car-011'],
    ['gta-poi-bc4fhefg', 4, 'Kit Car', 2, 5, 'Norte da Casanova Island', 'Atrás do portão de madeira de uma casa ao lado de um terreno vazio: empurre o portão.', 'wyman-car-012'],
    ['gta-poi-bp6sbmps', 4, 'Kit Car', 3, 5, 'Wild Hog Point', 'Costa bem a oeste de Port Gellhorn: abra o contêiner da SCOOP. Precisa do Cut-Off Tool (da missão “Conheça os Heder”).', 'wyman-car-013'],
    ['gta-poi-ym573zxm', 4, 'Kit Car', 4, 5, 'Watson Bay', 'Donnie’s Auto Repair, ao lado do Pay ’n’ Spray: no beco dos fundos, em frente às portas de enrolar.', 'wyman-car-014'],
    ['gta-poi-aygx6cr1', 4, 'Kit Car', 5, 5, 'Noroeste de Capri', 'Casa com duas lixeiras em frente a uma obra: arrombe a garagem descendo pela entrada da direita.', 'wyman-car-015'],
  ];
  const wyName = { Transgressor: '’67 Sirius Transgressor', Riata: '’70 Vapid Riata', 'Mamba GT': '’64 Declasse Mamba GT', 'Kit Car': 'Reynolds Kit Car' };
  for (const [id, proj, car, n, tot, area, spot, pinId] of wy) {
    patch(id, { title: `${wyName[car]} — carcaça ${n} de ${tot}`, cat: W, catOrig: W, where: `${area}. ${spot}`, chapter: 2, order: 850 + proj * 10 + n, edition: 'Ultimate', pinId,
      steps: [`Projeto ${proj} de 4 do Wyman. Os projetos abrem um de cada vez, nesta ordem: Transgressor, Riata, Mamba GT e Kit Car.`, `Onde: ${spot}`, wyFlow],
      facts: { 'Projeto': `${proj} de 4 · ${car}`, 'Carcaça': `${n} de ${tot}`, 'Edição': 'Ultimate' }, searchAlias: `wyman carcaça ${car}` });
  }
  add({ id: 'x-wyman-deviant', title: '’72 Schyster Deviant (presente do Wyman)', cat: W, catOrig: W, where: 'Ferro-velho do Wyman, perto de Capri', chapter: 2, order: 900, edition: 'Ultimate',
    reward: 'Born Free Deviant, versão única.', steps: ['Depois de entregar o Kit Car, o Wyman liga pedindo mais um pagamento (mão de obra de cerca de US$ 1.000).', 'Pague, vá ao ferro-velho dele e abra a porta do celeiro: o Deviant está lá.', 'Os 5 carros voltam como versões únicas e contam para os 100%. Não há dinheiro nem troféu extra.'],
    facts: { 'Projeto': '5 de 5', 'Edição': 'Ultimate' }, searchAlias: 'wyman deviant' });

  /* ---------- Edição Ultimate e pacote Vintage Vice City ---------- */
  const U = 'Edição Ultimate';
  const ult = [
    ['x-ult-veiculos-jason', 'Veículos do Jason: moto Dinka Enduro e caiaque Crest', 'Casa do Jason, Key Lento', 1, 'Jason', ['Já ficam na casa do Jason no capítulo 1.', 'Só dá para usar no capítulo 1.']],
    ['x-ult-ganado', 'Kit Retro Build da Vapid Ganado', 'Coastal Auto Care, Key Lento', 1, 'Jason', ['Leve a Ganado do Jason à Coastal Auto Care, em Key Lento.', 'Aplique em Pro Builds / Full Kits. Só no capítulo 1.']],
    ['x-ult-pistolas', 'Pistolas personalizadas: Girardi ES9 (Jason) e Klose K17 (Lucia)', 'Qualquer Ammu-Nation', 1, 'Jason e Lucia', ['No armário de armas da Ammu-Nation, em Variantes.', 'A do Jason desde o capítulo 1; a da Lucia a partir do capítulo 2.']],
    ['x-ult-morgan', 'Revólveres Hawk & Little Morgan (do Vercetti Estate)', 'Qualquer Ammu-Nation', 2, 'Jason e Lucia', ['A partir do capítulo 2, no armário de armas de qualquer Ammu-Nation.']],
    ['x-ult-willie', 'Oficina One-Eyed Willie’s', 'Lake Leonida', 1, 'Os dois', ['Oficina de modificação exclusiva. Aparece no capítulo 1 em Mapa → Veículos → Oficinas de modificação.']],
    ['x-ult-rideout', 'Oficina Rideout Customs', 'Leonida', 1, 'Os dois', ['Oficina de modificação exclusiva. Aparece no capítulo 1 em Mapa → Veículos → Oficinas de modificação.']],
    ['x-ult-stock305', 'Loja de roupas Stock 305', 'Stockyard (Vice City)', 1, 'Jason e Lucia', ['Loja de roupas exclusiva. Aparece no capítulo 1 em Mapa → Estilo → Casual e de rua.']],
    ['x-ult-sara', 'Sara’s Unisex Salon', 'Hamlet', 1, 'Jason e Lucia', ['Salão exclusivo: cabelos para os dois, barba para o Jason, maquiagem e unhas para a Lucia. Aparece no capítulo 1 em Mapa → Estilo → Cabelo e beleza.', 'Os visuais exclusivos chegam no capítulo 2.']],
    ['x-ult-electric', 'Estúdio de tatuagem Electric Fang', 'Stockyard (Vice City)', 1, 'Os dois', ['Mais de 50 tatuagens FAILE. Aparece no capítulo 1 em Mapa → Estilo → Tatuagens.']],
    ['x-ult-ptt', 'Assalto ao complexo dos PTT Youngin$', 'Southside (Vice City)', 1, 'Os dois', ['Operação criminosa exclusiva: invadir o complexo da gangue em Southside.', 'Abre no capítulo 1, depois de explorar Southside: aparece em Mapa → Roubos → Operações ilegais.', 'Vá armado e entre escondido; pegue os valores e venda ao receptador.']],
    ['x-ult-buggy', 'Buggy Dominator ’67 e garagem Paradise', 'Paradise RV Park, Watson Bay', 2, 'Os dois', ['Capítulo 2: em “Thrillbillies”, o Wyman abre um grupo de mensagens e adianta o buggy.', 'Busque o buggy na garagem dele, no Paradise RV Park, em Watson Bay (aparece em Progresso → Exploração). A garagem fica sendo sua.']],
    ['x-ult-classicos', 'Coleção de clássicos do Wyman', 'Vários lugares', 2, 'Os dois', ['Depois de pegar o buggy, o Wyman chama pelo WhatUp.', 'São 4 projetos de carcaças e um presente no fim: veja tudo na página do Wyman, em Contatos.']],
    ['x-ult-merch', 'Produtos de Vice City (Macca the Gator)', 'The Wonder Whale, Key Lento', 1, 'Os dois', ['Roupas e acessórios nos manequins da The Wonder Whale, em Key Lento (Mapa → Estilo → Lembranças e moda praia).']],
    ['x-ult-style', 'Visual Vice City Style (roupas, tatuagens, cabelos e barbas)', 'Guarda-roupa, estúdios de tatuagem e Sara’s Salon', 4, 'Jason e Lucia', ['A partir do capítulo 4.', 'Roupas no guarda-roupa; tatuagens na seção Especial da maioria dos estúdios; cabelos e barbas no Sara’s Unisex Salon.']],
    ['x-ult-squalo', 'Lancha Shitzu Squalo (com caixa de explosivos)', 'Doca do canal de Washington Beach', 4, 'Os dois', ['Capítulo 4: na doca do canal de Washington Beach. No índice do mapa aparece em Pessoal.']],
    ['x-ult-cheetah', 'Grotti Cheetah ’95', 'Prédio do Pegassi Residences', 5, 'Os dois', ['Capítulo 5: aparece por uma tarefa de Exploração no prédio do Pegassi Residences.']],
    ['x-vint-stanier', 'Vapid Stanier ’55 e garagem (pacote Vintage Vice City)', 'Shore Court, perto de Ocean Beach', 3, 'Os dois', ['Bônus de pré-venda (Standard e Ultimate).', 'Capítulo 3: aparece por uma tarefa de Exploração. A garagem tem armário de armas e esconderijo para objetos roubados.']],
    ['x-vint-roupas', 'Roupas e cabelos Vintage Vice City', 'Guarda-roupa e qualquer salão', 3, 'Jason e Lucia', ['Bônus de pré-venda. Liberam depois de pegar o Stanier.', 'Jason: terno de linho pastel e corte anos 80. Lucia: vestido curto vermelho de paetês e cachos. Roupas no guarda-roupa; cabelos na seção Especial dos salões.']],
    ['x-vint-padrao', 'Padrão de arma tropical (pacote Vintage Vice City)', 'Ammu-Nation', 3, 'Os dois', ['Bônus de pré-venda. Libera depois de pegar o Stanier.', 'Na Ammu-Nation: Modificar → Cosméticos → Envelopamentos. Serve na maioria das armas.']],
  ];
  ult.forEach(([id, title, where, ch, who, st], i) => add({ id, title, cat: U, catOrig: U, where, chapter: ch, order: 950 + i, edition: id.startsWith('x-vint') ? 'Pré-venda' : 'Ultimate',
    steps: st, facts: { 'Edição': id.startsWith('x-vint') ? 'Pré-venda (Vintage Vice City)' : 'Ultimate', Personagem: who, 'Capítulo': String(ch) },
    searchAlias: `ultimate edition exclusivo ${title}`, noMap: true,
    ...(id === 'x-ult-classicos' ? { relatedPoints: ['gta-poi-js72sye9', 'gta-poi-dwvtcapg', 'gta-poi-t0sc574s', 'gta-poi-g2yhz6df', 'x-wyman-deviant'], relatedTitle: 'Primeira carcaça de cada projeto', relatedNote: 'Toque para ver onde fica. A lista completa está na página do Wyman.' } : {}) }));

  /* ---------- Acrobacias da AudaCity: cada acrobacia é uma atividade ---------- */
  const AU = 'Acrobacias da AudaCity';
  const auBase = 'Missão 4 do Papa AudaCity. Libera pouco depois de “Largue seu emprego, venda sua casa”: a equipe manda os locais para o celular. A AudaCity entrega a moto (Sanchez AudaCity). Pode ser feita com Jason ou Lucia.';
  const au = [
    ['Estátua de Dalton Island', 'Dalton Island, Vice Beach', 'Dalton Island não tem estrada: chegue de balsa, barco ou helicóptero.', 'Com a moto, suba pelas costas da estátua dourada e use-a como rampa.', 'Se bater na aterrissagem, reinicie a acrobacia e tente de novo.'],
    ['Leonida Power and Light', 'Leonida Power and Light, Vice City', 'Pegue a moto no marcador e siga para o norte até a rampa de terra.', 'Acelere e salte por cima do rio.', 'Se o trânsito atrapalhar, reinicie: os carros somem e a segunda tentativa fica mais fácil.'],
    ['Estacionamento de Ocean Beach', 'Ocean Beach, Vice Beach', 'Entre no estacionamento e pegue o elevador até o terraço.', 'A rampa fica no lado sul do terraço.', 'Aterrisse no meio do beco: encostar nas paredes conta como falha.'],
    ['Centro Médico St. Vitus', 'St. Vitus Medical Center, Vice City', 'Pegue o elevador que fica junto à rua até o terraço do estacionamento.', 'Siga a faixa de direção até a rampa do canto nordeste.', 'Endireite a moto antes da rampa para sair apontando mais ou menos para o norte.'],
    ['Areeira Mastadon', 'Mastadon Sand Mill (obra), Vice City', 'Seja rápido dentro da obra: os operários chamam a polícia se você ficar parado.', 'Vá até a rampa de terra no canto nordeste e passe voando pelo buraco da placa.', 'Aterrisse na rodovia.'],
    ['Centro (de paraquedas)', 'Centro, Vice City', 'Só aparece depois das 5 primeiras: continue jogando até a equipe mandar o local.', 'Entre na sala marcada, pegue o elevador até o terraço e ouça o Engenheiro.', 'Pegue o paraquedas, salte da ponta da rampa, abra o paraquedas, passe pelos marcadores entre os prédios e pouse perto do círculo, junto à multidão da praça.'],
    ['VCIA (aeroporto)', 'Aeroporto Internacional de Vice City (lado oeste)', 'Só aparece depois das 5 primeiras.', 'Encontre o Engenheiro no lado oeste do aeroporto e leve a moto até a largada.', 'Encadeie os saltos por cima dos barcos sem perder velocidade e termine com o grande salto sobre o letreiro VICE CITY.'],
  ];
  au.forEach(([nome, onde, ...passos], i) => add({ id: `x-audacity-acrobacia-${i + 1}`, title: `Acrobacia ${i + 1} de 7: ${nome}`, cat: AU, catOrig: AU, where: onde,
    chapter: 3, order: 700 + i, kind: 'side', group: 'completar', reward: 'DacityCoin (vendida na última missão, “AudaCity”).',
    steps: [auBase, ...passos], noMap: true,
    facts: { 'Contato': 'Papa AudaCity', 'Missão': 'Acrobacias da AudaCity (4ª de 6)', 'Acrobacia': `${i + 1} de 7`, ...(i >= 5 ? { 'Libera': 'Depois das 5 primeiras' } : {}) },
    searchAlias: `audacity stunt ${i + 1} papa audacity acrobacia` }));
  patch('g6io-side-audacity-stunts', {
    title: 'Acrobacias da AudaCity (as 7)', relatedPoints: au.map((_, i) => `x-audacity-acrobacia-${i + 1}`), relatedTitle: 'As 7 acrobacias', relatedOpen: true,
    relatedNote: 'Marque cada acrobacia quando fizer. Esta missão fica concluída sozinha quando as 7 estiverem marcadas.',
    steps: ['Termine “Largue seu emprego, venda sua casa”. Pouco depois a equipe da AudaCity manda 5 locais para o celular.',
      'Faça as 5 primeiras em qualquer ordem. Depois de um tempo jogando, chegam as 2 últimas (Centro e VCIA).',
      'Com as 7 feitas, o Papa AudaCity chama para a próxima missão, “Como fisgar uma baleia”, no Sundown Airfield.'],
  });
  window.LEONIDA_FILHAS = Object.assign(window.LEONIDA_FILHAS || {}, { 'g6io-side-audacity-stunts': au.map((_, i) => `x-audacity-acrobacia-${i + 1}`) });

  /* ---------- Dodos Rising: as 4 missões com passo a passo ---------- */
  const DR = (t) => t;
  patch('g6io-side-bring-out-the-chimp', { nameEN: 'Bring Out the Chimp', where: 'Rio sob a ponte entre Bluegrass e Lado Sul (marcador “Ajude a salvar os chimpanzés”)', order: 801,
    unlock: 'Fale com o Noah, embaixo da tenda amarela ao lado da rodovia, ao sul do Aeroporto de Vice City, e troque contato com ele. O convite chega por mensagem.',
    reward: 'Sem dinheiro (o pagamento de US$ 5.000 vem no fim da sequência).',
    steps: DR(['Pode ser feita antes ou depois de “Irmãs do mar”.', 'Encontre o Noah e o companheiro no barco do rio, embaixo da ponte entre Bluegrass e Lado Sul. A missão pula para a noite.',
      'Ao desembarcar, derrube o primeiro guarda por trás. Use golpes não letais para manter o perfil de criminoso profissional.',
      'Abra a câmera do celular e fotografe as 7 jaulas de macacos marcadas, pegando o animal e parte da jaula.', 'Volte ao Noah, siga até o próximo recinto e derrube o guarda.',
      'Fotografe os chimpanzés marcados no minimapa e volte ao Noah.', 'Proteja o Noah dos guardas que sobrarem pelo santuário.',
      'Derrube os dois guardas perto do caminhão da SCOOP e do chimpanzé enjaulado. Suba na empilhadeira.',
      'Vá devagar até os garfos entrarem embaixo da jaula, levante-a e siga o Noah até a doca. Desvie dos guardas desmaiados. Chegar à doca termina a missão.']),
    facts: { 'Sequência': 'Dodos Rising · 1 de 4 (ou 2)', 'Contato': 'Noah' } });
  patch('g6io-side-sisters-of-the-sea', { nameEN: 'Sisters of the Sea', where: 'Oceanário de Vice City (aquário), Catalan Key', order: 802,
    unlock: 'Fale com a Rosebud (cabelo verde) no protesto em frente ao Oceanário de Vice City, em Catalan Key, ao norte de Key Lento. Aceite ajudar e troque contato: ela entra nos contatos do celular e manda o convite por mensagem (marcador “Ajude a libertar a orca”).',
    reward: 'Cristal da Rosebud (opcional). Sem dinheiro.',
    steps: DR(['Pode ser feita antes ou depois de “Operação Chimpanzé”. Leve uma arma não letal (taco ou taser).',
      'Encontre a Rosebud ao lado da van colorida, no estacionamento ao sul do Oceanário. A missão pula para a noite. Siga-a por cima da cerca.',
      'Derrube o guarda que te vê, espere as rondas passarem e suba as escadas até o tanque dos peixes-boi.',
      'Opcional, Cristal da Rosebud: aceite o pedido dela, mergulhe no tanque dos peixes-boi (R1 / RB), nade até o fundo perto da borda, use o Foco para achar o brilho, pegue e volte para ela. Ela deixa você ficar com o cristal. Só dá para pegar nesta missão.',
      'Siga-a pelo recinto dos golfinhos até as máquinas de venda. Derrube o guarda perto e saia até o guindaste e o caminhão vermelho.',
      'Espere os funcionários terminarem de carregar a orca. Ameace ou derrube quem estiver bloqueando o caminhão.', 'Sente no banco do motorista e espere a Rosebud subir.',
      'Siga o GPS até a beira-mar a nordeste de Key Lento e pare na área de soltura.', 'Na cena da soltura um policial vê vocês: continue dirigindo, fuja e perca o nível de procurado (troque por um carro mais rápido se precisar).']),
    facts: { 'Sequência': 'Dodos Rising · 1 de 4 (ou 2)', 'Contato': 'Rosebud' } });
  patch('g6io-side-twin-flames', { nameEN: 'Twin Flames', where: 'Posto de gasolina de Watson Bay → local de fracking a sudeste de Watson Bay', order: 803,
    unlock: 'Libera depois de “Operação Chimpanzé” e “Irmãs do mar” (marcador “Feche o local de fracking”).', reward: 'Sem dinheiro.',
    steps: DR(['Encontre o Tyler e o Steve junto ao caminhão no posto de Watson Bay. Sente no banco do motorista e espere os dois se esconderem nos banheiros químicos do reboque.',
      'Dirija até o local de fracking a sudeste de Watson Bay. Diga ao guarda da entrada que está entregando banheiros químicos e estacione no lugar marcado.',
      'Suba a escada de metal, passe pelo primeiro painel e aperte o alarme vermelho de emergência (Triângulo / Y).', 'Volte ao Tyler e ao Steve enquanto os funcionários saem e siga o Tyler até a área de perfuração.',
      'Gire as duas válvulas certas da árvore de natal: primeiro a do cano preto com faixa vermelha (analógico esquerdo no sentido anti-horário); depois a segunda da esquerda na fileira de quatro, no cano rosa de baixo.',
      'Volte à escada do alarme, suba a escada amarela em frente ao escritório, vire à esquerda na plataforma de cima e escolha “Recolher broca”. Desça para o chão depois da explosão.',
      'Opcional: o Steve fica preso embaixo de um cano. Interaja com o cano, aperte X / A várias vezes para levantar, pegue o Steve e leve até o Tyler antes de sair.']),
    facts: { 'Sequência': 'Dodos Rising · 3 de 4', 'Contato': 'Tyler e Steve' } });
  patch('g6io-side-dodo-rise', { nameEN: 'Dodo, Rise!', where: 'Emerald Springs (Condado de Kelly), a leste de Port Gellhorn', order: 804,
    unlock: 'Depois de “Chamas gêmeas”, um número desconhecido manda o último convite. Só com a Lucia.', reward: 'US$ 5.000 (chegam por mensagem da Yvonne depois do fim).',
    steps: DR(['Leve colete, munição e itens de cura. Na entrada de Emerald Springs o guarda te dá uma bolsa vermelha. Siga as setas verdes.',
      'Passe pela loja de presentes e pela ponte de madeira até o prédio de vidro. Derrube os guardas da entrada, resolva a pessoa lá dentro e pegue o ovo de dodô na incubadora.',
      'Com o alarme tocando, use “Arrombar” na porta trancada perto do computador.', 'Pegue o aerobarco lá fora e siga pela água, pelos pântanos, até o trailer verde do Jeff.',
      'Entregue o ovo ao Jeff, veja o dodô nascer e entre no carro dele rumo à torre de observação.', 'Na feira de frutas, interaja com a comida até o Jeff sugerir um Sprunk. Pegue uma lata na máquina verde e segure R1 / RB para dar ao pássaro.',
      'Um homem rouba o dodô numa moto de trilha: pegue uma moto, persiga (use o Foco se precisar), derrube-o, pegue a bolsa vermelha com o dodô ferido e volte ao carro do Jeff.',
      'Na clínica veterinária PetPep, em Capri, entre pela porta lateral do beco. Quando o veterinário tentar sedar a Lucia, aperte Quadrado / X várias vezes e derrube os agentes da Mutandis.',
      'Dirija até a torre (pode ignorar os carros atrás). No estacionamento do centro de visitantes, lute junto com o parceiro até o objetivo virar “Leve o dodô até a Yvonne”.',
      'Leve o dodô até a torre de concreto, suba a escada em espiral e entregue o pássaro à Yvonne. Isso encerra a sequência.']),
    facts: { 'Sequência': 'Dodos Rising · 4 de 4', 'Personagem': 'Lucia', 'Contato': 'Yvonne' } });

  /* ---------- Videogames dentro do jogo ---------- */
  const V = 'Videogames do jogo';
  const VG = [
    ['x-video-tenebrae', 'Tenebrae Lux (quebra-cabeça)', 'Console JoySystem, ao lado da TV na casa do Jason (e nas outras casas depois)', 'Quebra-cabeça em primeira pessoa, em preto e branco.', [
      'Onde jogar: no controle ao lado da TV, no console JoySystem. Abre na missão “Feng Shui” (capítulo 1, com o Cal). O console some no capítulo 2 e volta no capítulo 3.',
      'Regra dos tabuleiros: o objetivo é tirar todas as peças do tabuleiro, não montar um desenho. As pirâmides deslizam e apagam as placas vizinhas; as pilhas de blocos deslizam mas não apagam placas. Use as peças móveis só depois de resolver as placas fixas.',
      'Primeiro tabuleiro (o da missão, na arrumação inicial): mova a torre de baixo à esquerda para cima, a torre do meio para baixo e a torre de cima à direita para baixo. Se sobrar peça, reinicie o tabuleiro e repita. Os tabuleiros seguintes variam de partida para partida.',
      'Praia: resolva os três tabuleiros principais perto do cais e das cabanas de pesca para abrir o bunker. Os tabuleiros extras das cabanas são opcionais.',
      'Bunker (telefone): o código de 6 números muda a cada partida. Procure um detalhe estranho em cada uma das seis datas (11, 14, 20, 23, 27 e 30 de outubro), transforme cada detalhe em um número, disque na ordem das datas e aperte #.',
      'Ponte: leia o poema da placa, ligue os sete objetos do poema aos símbolos da ponte e use as regras de “dormir” e “descansar” do poema para pôr na ordem.',
      'Farol: escolha sempre a porta disponível mais longe das figuras; confira de novo a cada figura nova que aparecer.',
      'Final secreto (opcional): junte as 11 notas espalhadas pela ilha; elas levam a novos enigmas de telefone, a um calendário de fases da lua e a um desafio de laptop com 20 minutos.'],
      'Terminar todas as fases de qualquer um dos 4 jogos dá o troféu Stick Fiddler. Para os 100% basta abrir o jogo uma vez. Não há dinheiro como prêmio.'],
    ['x-video-streettrash', 'Street Trash III: Dezombifier (zumbis)', 'Console JoySystem em casa e máquinas de fliperama (16 no mapa; uma fica no Gator Plaza, em Southside, embaixo da escada externa ao lado do Peter’s Sports Bar)', 'Tiro visto de cima contra hordas de zumbis, com melhorias a cada nível.', [
      'Onde jogar: no console JoySystem (a partir de “Feng Shui”, capítulo 1; some no capítulo 2 e volta no 3) ou numa máquina de fliperama de Street Trash.',
      'Controles: analógico esquerdo anda, analógico direito mira e atira, L3 corre, L3 + R3 juntos usam o kit médico.',
      'Objetivo: começa no “Dia 54” com o relógio correndo (18 minutos). Ache 6 engrenagens, chegue ao elevador do prédio alto na Zona de Quarentena e depois sobreviva no telhado até o resgate (uns 6 a 7 minutos).',
      'Engrenagens: aparecem em lugares sorteados a cada partida; uma das vantagens que aparecem ao subir de nível também dá uma engrenagem.',
      'Itens no chão: coração recupera vida, cruz é kit médico, raio recupera fôlego, seta dá experiência. Pegue só quando não houver zumbis perto.',
      'Vantagens: mate zumbis para ganhar experiência e subir de nível. Prioridade: regeneração de vida, vida máxima, dano da arma, a vantagem da engrenagem e velocidade. “Blood Money” aumenta a experiência por morte. Se as opções não servirem, use o sorteio de novo.',
      'Dica: as primeiras partidas servem para aprender o mapa. Não fique caçando pontos: o que vale é chegar vivo ao telhado.'],
      'Terminar dá o troféu Stick Fiddler (vale qualquer um dos 4 jogos). Para os 100% basta abrir o jogo uma vez.'],
    ['x-video-timejackers', 'Time Jackers: Rewind (ficção científica)', 'Console JoySystem, em casa', 'Tiro visto de cima, com o Capitão Jack Hoffman em 2055.', [
      'Onde jogar: escolha o jogo no menu do JoySystem (não aparece sozinho na missão “Feng Shui”). Fica disponível no resto do capítulo 1 e do capítulo 3 em diante.',
      'Objetivo: chegar ao fim de cada fase antes de o cronômetro do canto superior esquerdo zerar.',
      'Armas: você começa com um rifle laser de munição limitada. Pegue munição pelo caminho e troque de arma com L1 (LB no Xbox) quando a de uma acabar.',
      'Poder do tempo: desacelera o tempo. As cargas caem dos inimigos derrotados. Guarde para fugir de grupos ou quando estiver sem munição e vida.',
      'Estratégia: ao contrário do Street Trash, aqui vale correr. Desvie dos inimigos e só lute com poucos de cada vez, sem deixar cercarem você.'],
      'Terminar dá o troféu Stick Fiddler (vale qualquer um dos 4 jogos). Para os 100% basta abrir o jogo uma vez.'],
    ['x-video-bangbuck', 'Bang For Your Buck (caça)', 'Só em máquinas de fliperama (15 no mapa). Uma fica do lado de fora da Bargain World, em Port Gellhorn, à esquerda da vitrine com manequins', 'Tiro em trilho caçando cervos, com um narrador caubói. Grátis.', [
      'Onde jogar: chegue à máquina e aperte Triângulo. É o único dos quatro que não existe no console de casa. Jogar é grátis.',
      'Começar: deixe passar as telas de abertura, atire em “SHOOT TO START” e escolha NEW GAME.',
      'Controles (PS5): analógicos miram, R2 atira, L2 recarrega, R1 troca de arma. São 8 tiros por recarga.',
      'Regra: atire só nos machos (cervos com galhada). Não atire nas fêmeas.',
      'Dinheiro: você começa com US$ 12.000, que caem US$ 2.000 de tempos em tempos. Se zerar, aparece “BANKRUPT!” e volta à escolha de fase. Acerte os machos rápido para segurar o dinheiro.',
      'Fases: Greenbacks Park começa aberta. Dough View Trail abre com US$ 80.000 e Broke Peak Lookout com US$ 250.000. A primeira tela de “Stage Complete” ainda não é o fim: termine as três.'],
      'Terminar as fases dá o troféu Stick Fiddler (vale qualquer um dos 4 jogos). Para os 100% basta jogar uma vez.'],
  ];
  VG.forEach(([id, title, where, how, st, reward], i) => add({
    id, title, cat: V, catOrig: V, where, how, reward, chapter: 1, order: 900 + i, steps: st,
    facts: { 'Onde': where.split(' (')[0], 'Conta para os 100%': 'Basta jogar uma vez' }, searchAlias: `videogame jogo arcade fliperama ${title}`,
    ...(id === 'x-video-bangbuck' ? { mapTerm: 'Bang For Your Buck' } : id === 'x-video-streettrash' ? { mapTerm: 'Street Trash' } : { noMap: true }),
  }));
  patch('e0183', { steps: [
    'São 4 jogos: Tenebrae Lux, Street Trash III, Time Jackers: Rewind (no console JoySystem, em casa) e Bang For Your Buck (só nas máquinas de fliperama).',
    'Para os 100% basta abrir cada um dos 4 uma vez; não precisa terminar.',
    'O console abre na missão “Feng Shui” (capítulo 1), some no capítulo 2 e volta no capítulo 3.',
    'Veja como jogar e vencer cada um na coleção “Videogames do jogo”.'],
    relatedPoints: VG.map(([id]) => id), relatedTitle: 'Os 4 jogos', relatedNote: 'Toque para ver como jogar e vencer cada um.', relatedOpen: true });
  for (const e of DATA.entries) {
    if (e.cat !== 'Máquinas de fliperama') continue;
    const game = /Bang/i.test(e.title) ? 'x-video-bangbuck' : /Street Trash/i.test(e.title) ? 'x-video-streettrash' : '';
    if (!game) continue;
    e.steps = [{ id: 'p01', text: 'Vá até a máquina e aperte Triângulo para jogar. É grátis.' }, { id: 'p02', text: 'Para os 100% basta jogar uma vez. Como vencer o jogo está na ficha ligada abaixo.' }];
    e.relatedPoints = [game]; e.relatedTitle = 'Como jogar'; e.relatedNote = 'Controles, objetivo e como terminar.'; e.relatedOpen = true;
  }

  window.LEONIDA_PEDIDOS_OK = true;
})();
