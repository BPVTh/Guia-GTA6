/* Guia de Leonida — achados de aparência.
   Pontos de roupas adaptados dos dados já distribuídos com o app:
   Open GTA 6 Map, fbritoferreira e colaboradores, CC BY 4.0.
   Tradução, organização e instruções complementares nesta versão. */
window.LEONIDA_APARENCIA = (() => {
  'use strict';
  const types = {
    hair: 'Cabelos', beard: 'Barbas e bigodes', makeup: 'Maquiagens', tattoo: 'Tatuagens',
    clothes: 'Roupas', headwear: 'Bonés e chapéus', glasses: 'Óculos', mask: 'Máscaras',
  };
  // Nome original da ficha, tipo, personagem, referência no local, marcador e observação.
  const styles = [
    ['Cavanhaque quadrado', 'beard', 'Jason', 'Key Lento: trailer deteriorado na esquina de Peach Palm Drive com Egret Lane; revista sobre a cama.', 'magazine-034'],
    ['Coque com nó com trancinhas vermelho', 'hair', 'Jason', 'Key Lento: terraço do hotel octogonal junto à Dolphin Drive; procure no chão entre a mesinha e a espreguiçadeira. Suba pela escada externa.', ''],
    ['Bigode ferradura de caubói', 'beard', 'Jason', 'Watson Bay: casa à beira-d’água na Kingston Road; revista na cadeira do quarto, no andar acima do térreo.', 'magazine-059'],
    ['Ondulado arrepiado loiro-claro', 'hair', 'Jason', 'Catalan Key: mansão da Ocean Sound Road; examine a espreguiçadeira-cama ao lado da piscina dos fundos.', 'magazine-080'],
    ['Van Dyke', 'beard', 'Jason', 'Distrito Decor: shopping da NE 18th Street; suba a escada em espiral e examine o parapeito de mármore.', 'magazine-089'],
    ['Mutton chops', 'beard', 'Jason', 'Watson Bay: escritório térreo do Plaza Island Motel, Sweetbay Road; mesa com abajur no corredor após a recepção.', 'style-magazine-001'],
    ['Lenhador', 'beard', 'Jason', 'Balsero: trailer branco da NW 22nd Place, com lixo no quintal; revista sobre o sofá cinza.', 'style-magazine-005'],
    ['Raspado rosa', 'hair', 'Jason', 'Balsero: casa azul na esquina de NW 25th Place com NW 26th Street; revista na mesa de centro. Retire as garrafas que a encobrem.', 'style-magazine-006'],
    ['Raspado leopardo arco-íris', 'hair', 'Jason', 'Bayside: parque à beira-d’água de Delphino Circle; mesa de xadrez sob os toldos verdes.', 'style-magazine-009'],
    ['Mullet platinado com undercut', 'hair', 'Jason', 'Port Gellhorn: casa bege na esquina de Ignatius Road com Gellhorn Avenue; procure debaixo da espreguiçadeira na varanda superior.', 'style-magazine-014'],
    ['Bigode hipster', 'beard', 'Jason', 'Tequesta: terraço dos Apartamentos Eternity, SW 5th Avenue; banco junto ao deck de madeira elevado. Use o elevador; não é o telhado mais alto.', 'style-magazine-016'],
    ['Raspado fragmentos verdes e vermelhos', 'hair', 'Jason', 'Lado Sul: beco entre Mrs B’s e Ammu-Nation, na El Joven Boulevard; procure no chão diante da sala de manutenção, após subir a escada lateral.', 'style-magazine-017'],
    ['Cortina com risca lateral castanho-loira', 'hair', 'Jason', 'Ocean Beach: hotel The Emerald, Thompson Avenue; elevador até o terraço, depois procure sob a espreguiçadeira da ponta oeste da piscina.', 'style-magazine-019'],
    ['Blush pôr do sol', 'makeup', 'Lucia', 'Key Lento: casa azul à beira-d’água na Sunset Drive; revista sobre a cama do quarto principal, no andar superior.', 'magazine-049', 'Há relatos de a revista faltar durante a mudança do morador. Se houver caixas, tente novamente após descansar; não há prazo de capítulo confirmado.'],
    ['Coque alto com presilha MyMy', 'hair', 'Lucia', 'Capri: mansão branca e verde de Coconut Cove Court; nicho com janelas diante da escada, dois andares acima do térreo, sobre uma almofada.', ''],
    ['Olhos de tigre', 'makeup', 'Lucia', 'Estaleiro: armazém Lot 6, NE 15th Street; escritório junto ao acesso ao telhado, sobre o arquivo. A entrada pode disparar o alarme.', 'magazine-060'],
    ['Olho de gato rosa enfeitado com diamante', 'makeup', 'Lucia', 'Belville: casa amarela com manequins, esquina de Prosperity Street com Grace Avenue; mesa de jantar próxima às maçãs.', 'magazine-071'],
    ['Raspado teia na orelha', 'hair', 'Lucia', 'Hamlet: casa creme e de tijolos na Grisette Avenue; mesa de centro de vidro da sala. Verifique o acesso à porta.', 'magazine-074'],
    ['Gótico grená', 'makeup', 'Lucia', 'Hamlet: fundos do Teatro Sequoia, esquina de Palmetto Avenue com Cicada Avenue, diante da delegacia; chão do corredor para o depósito.', 'magazine-082'],
    ['Ondas praianas anos 90', 'hair', 'Lucia', 'Gellhorn: piscina diante do Starlet Motel, US-183; revista no chão sob uma cadeira dobrável.', ''],
    ['Coque florido e framing ondulado', 'hair', 'Lucia', 'Distrito Decor: depósito do estúdio In House na NE 17th Street, sob a rodovia; procure no chão debaixo do refletor.', 'magazine-085'],
    ['Azul esfumado', 'makeup', 'Lucia', 'Port Gellhorn: piscina diante do Easy Inn, na I-404; procure debaixo da espreguiçadeira.', 'style-magazine-003'],
    ['Pixie cut', 'hair', 'Lucia', 'Washington Beach: terraço inferior do Albany Hotel, Shorebeach Road; revista junto à pequena hidromassagem. Pelo beco sul, use o acesso de serviço e o elevador; depois alcance o terraço inferior.', 'style-magazine-004'],
    ['Estrela do pop', 'makeup', 'Lucia', 'Abismo Key: posto de salva-vidas do parque estadual, Cascade Drive; debaixo da cadeira junto à entrada dos fundos.', 'style-magazine-007'],
    ['Coque espetado e framing', 'hair', 'Lucia', 'Ocean Beach: Annabelle Hotel & Suites, Thompson Avenue; entre pela porta branca lateral, use o elevador e suba mais dois lances. Revista na mesa do terraço.', 'style-magazine-012'],
    ['Coques duplos altos rosê', 'hair', 'Lucia', 'La Perle: apartamento 5 no térreo do condomínio amarelo da Mirimar Drive; revista sobre a cama. Observe os membros de gangue por perto.', 'style-magazine-013'],
    ['Cintilar pop anos 80', 'makeup', 'Lucia', 'Balsero: prédio Depósito Desgastado, NW 17th Street; mesa do escritório dos fundos.', 'style-magazine-020'],
    ['Olho de gato neon roxo e laranja', 'makeup', 'Lucia', 'Ocean Beach: terraço inferior do Luxx Artemis Heights, Koko Boulevard; mesa de madeira. Entre pela frente e use o elevador da direita.', 'style-magazine-002'],
    ['Bote da liberdade', 'tattoo', 'Jason e Lucia', 'Permit Keys: cabana da praia norte da ilha central; suba a rampa e examine a revista no chão.', 'magazine-050'],
    ['Cinturão de luta de quintal e Luchadora', 'tattoo', 'Jason e Lucia', 'Hamlet: quintal do ringue B.A.M. na Grisette Avenue; revista no sofá próximo à bandeira.', 'magazine-051'],
    ['Humanati e Sereia sedutora', 'tattoo', 'Jason e Lucia', 'Catalan Key: depósito do armazém com estátuas de sereia perto do Oceanarium; entre pela lateral e procure a revista no chão, perto da cadeira dos fundos.', 'magazine-064'],
    ['Ponte para a Iluminação', 'tattoo', 'Jason e Lucia', 'Entre Frogswater e Gellhorn: acampamento sob a ponte do rio; revista no chão diante da barraca amarela.', 'magazine-078'],
    ['Caubói errante e Vaqueira errante', 'tattoo', 'Jason e Lucia', 'Bonanza: igreja abandonada; remova as tábuas da entrada e examine o banco encostado na parede.', 'magazine-096'],
    ['Escultura do monstro de Vice City', 'tattoo', 'Jason e Lucia', 'Washington Beach: sob a ponte da Flamingo Parkway, atrás da escultura Ascensão de Netuno, na Dominoe Street; chão ao lado da cadeira branca quebrada.', ''],
    ['Cervo zumbi', 'tattoo', 'Jason e Lucia', 'Grayson: escritório da Benson Aluguéis, SR-45; revista debaixo da mesa. O acesso está ligado aos avistamentos do gato e ao mistério do cemitério de animais.', 'style-magazine-010', 'A sequência de abertura varia nos relatos. Procure o gato entre 19h e 22h nas proximidades e volte após descansar. Não é necessário usar falhas de atravessar paredes.'],
    ['Homens são de Marte e Mulheres são de Vênus', 'tattoo', 'Jason e Lucia', 'Ambrosia: casa em forma de nave espacial na Cedar Street; revista junto à espreguiçadeira do jardim da frente.', 'style-magazine-015'],
    ['Crânio Circles of Hell', 'tattoo', 'Jason e Lucia', 'Port Gellhorn: casa Welcome to the Hellhole, Gellhorn Avenue; mureta vermelha da entrada lateral, atrás da garagem.', 'magazine-042'],
    ['Tarô - A Torre e Tarô - A Sacerdotisa', 'tattoo', 'Jason e Lucia', 'Norte do Distrito Kelly: observatório abandonado perto da Moonstone Highway; colchão no piso inferior.', 'magazine-086'],
    ['Área dos grafiteiros', 'tattoo', 'Jason e Lucia', 'Monte Kalaga: parte superior da torre de vigia de incêndio; revista na bancada de trabalho do canto.', 'magazine-055'],
    ['Hovercraft pilote ou morra', 'tattoo', 'Jason e Lucia', 'Bancos de areia: ilha mais ao sul, acampamento junto ao hovercraft acidentado; revista entre duas espreguiçadeiras.', 'magazine-044'],
    ['Nem a morte pode nos separar e Uma vida, um amor', 'tattoo', 'Jason e Lucia', 'Leste do Parque Nacional do Monte Kalaga: acampamento dos amantes perto da Forest Mill Road; cobertor junto ao colchão, sob a lona vermelha.', 'magazine-066'],
    ['Carga encalhada', 'tattoo', 'Jason e Lucia', 'Featherstone Islands: contêiner aberto na praia das ilhas centrais, perto do cargueiro virado; revista no chão.', 'magazine-073'],
    ['Dino bolado', 'tattoo', 'Jason e Lucia', 'Sul de Frogswater: minigolfe Dino abandonado, SR-32; mesa de pedra central do pátio dos fundos.', 'magazine-047'],
    ['Rua, doce rua', 'tattoo', 'Jason e Lucia', 'Gellhorn: acampamento junto à Butternut Road; revista no chão diante da porta do trailer velho.', ''],
    ['Gnomo da floresta das fadas', 'tattoo', 'Jason e Lucia', 'Sudoeste do Distrito Lummox: trailer abandonado junto aos trilhos e à SR-37; examine o teto do trailer.', 'style-magazine-018'],
  ];
  // Marcadores da base offline. Nenhuma coordenada é inferida de um endereço.
  const pickups = [
    ['hidden-package-043', 'Óculos aviador — cabana', 'glasses', 'Examine a mesa da pequena cabana assinalada no mapa.'],
    ['clothing-pickups-9079', 'Chapéu bucket de pele de cobra', 'headwear', 'Na cabana com peles de píton penduradas, procure o chapéu sobre a mesa.'],
    ['clothing-pickups-002', 'Venda de garagem — roupas de Sharleen', 'clothes', 'Visite a venda de garagem de Key Lento, nas proximidades da casa do Jason. Confira separadamente a camiseta de jacaré, o tênis retrô e os óculos redondos.', 'A fonte do mapa marca a venda como temporária no capítulo 1. Confira antes da mudança das Keys.', 1],
    ['clothing-pickups-003', 'Boné de Donnie — Pig Pen', 'headwear', 'No ponto Pig Pen indicado no mapa, procure o boné de Donnie. A referência disponível não informa uma posição menor dentro do local.'],
    ['clothing-pickups-004', 'Óculos de Raul', 'glasses', 'Após o desfecho de Raul, volte ao escritório esvaziado do armazém e examine a mesa.'],
    ['clothing-pickups-006', 'Meia máscara respiratória', 'mask', 'Procure a meia máscara sobre a mesa no ponto assinalado no mapa.'],
    ['clothing-pickups-009', 'Máscara cirúrgica', 'mask', 'Examine o banco no ponto assinalado no mapa e recolha a máscara.'],
    ['clothing-pickups-013', 'Boné verde Dino Golf', 'headwear', 'No Dino Golf, examine o chifre da estátua de tricerátopo e recolha o boné verde.'],
    ['clothing-pickups-017', 'Chapéu de caubói — Frontier Adventure Golf', 'headwear', 'Waning Sands: no buraco 1 do Frontier Adventure Golf, alcance o piso superior do prédio verde da loja geral e examine o chapéu.'],
    ['clothing-pickups-018', 'Capacete Final Chapter', 'headwear', 'No ponto assinalado, examine a mesa imediatamente atrás da moto. “Final Chapter” é o nome usado na base; não é uma indicação de capítulo do roteiro.'],
    ['clothing-pickups-029', 'Boné Big Bucks', 'headwear', 'Examine a árvore ao lado do corpo do irmão morto no ponto indicado; o boné está pendurado nela.'],
    ['clothing-pickups-035', 'Boné Hollow Earth', 'headwear', 'Encontre o personagem terraplanista no ponto do mapa e converse com ele para receber o boné.'],
    ['clothing-pickups-041', 'Boné Cone Castle', 'headwear', 'Do lado de fora da Cone Castle, examine o guarda-sol: o boné está pendurado nele.'],
    ['clothing-pickups-042', 'Boné Tuff', 'headwear', 'Na casa com a rampa de skate, alcance a plataforma metálica no canto da rampa, ligada ao telhado.'],
    ['clothing-pickups-044', 'Óculos aviador — bandeira dos EUA', 'glasses', 'Vá ao bar flutuante afastado da costa e examine a mesa onde ficam os óculos.'],
    ['clothing-pickups-045', 'Óculos Verdant — ponte de bungee jump', 'glasses', 'Suba pelas escadas do lado norte da ponte, passando do nível do paraquedas. Procure os óculos na viga superior, perto das cordas de bungee jump.'],
    ['clothing-pickups-046', 'Óculos esportivos — torre de vigia', 'glasses', 'Entre na torre de vigia de incêndio e examine a parte de cima da geladeira.'],
    ['clothing-pickups-047', 'Camisa havaiana — subestação', 'clothes', 'Avance pelo easter egg da subestação até o mundo alternativo e procure a camisa na etapa final. Use também a ficha do mistério para a sequência de acesso.'],
    ['clothing-pickups-048', 'Camiseta Circles of Hell', 'clothes', 'No acampamento da montanha, interaja com o alimento no trono de madeira entalhada e sobreviva ao desafio. Confira a camiseta depois da conclusão.'],
  ];
  const rewards = [
    ['e0123', 'glasses', 'Lucia', 'Óculos recebidos no iate durante Day Release'],
    ['e0125', 'glasses', 'Jason', 'Óculos Aviator de Donnie'],
    ['e0126', 'clothes', 'Lucia', 'Jaqueta de Andy'],
    ['e0133', 'glasses', 'Jason', 'Óculos de Alvan'],
    ['e0099', 'clothes', 'Jason', 'Camisetas e boné do Rusty Anchor; confira a mercadoria após Ring the Bell!'],
    ['e0431', 'mask', 'Jason', 'Máscara de luchador no trailer após vencer a luta B.A.M.'],
    ['e0463', 'headwear', 'Confira o protagonista aceito na interação', 'Chapéu de caubói da venda de garagem em Port Gellhorn'],
  ];

  function apply(data, atlas) {
    const entries = new Map(data.entries.map(e => [e.id, e]));
    const points = new Map((atlas?.pins || []).map(p => [p.id, p]));
    let migrated = false;
    data.sources['appearance-map'] = {
      title: 'Open GTA 6 Map — achados de roupas; tradução e organização adaptadas (CC BY 4.0)',
      url: 'https://github.com/fbritoferreira/gta6',
    };
    const link = (entry, id) => {
      const point = points.get(id);
      if (!point) return;
      entry.pinId = id;
      entry.noMap = false;
      if (typeof pinByGuide !== 'undefined') pinByGuide.set(entry.id, point);
      if (typeof guideByPin !== 'undefined') guideByPin.set(id, entry);
      point.searchText = normalizedText([point.searchText, entry.title, types[entry.appearanceKind], 'aparencia'].filter(Boolean).join(' '));
    };
    for (const [title, kind, person, place, pin, note] of styles) {
      const entry = data.entries.find(e => e.cat === 'Revistas de estilo' && e.title === title);
      if (!entry) continue;
      const area = entry.where;
      entry.appearanceKind = kind;
      entry.appearancePerson = person;
      entry.where = place;
      entry.prep = `Personagem: ${person}. Tenha acesso ao WAiNK e ao local indicado.`;
      entry.unlock = 'Exige o WAiNK e acesso ao local da revista.';
      entry.reward = `Desbloqueia ${title}. ${kind === 'tattoo' ? 'Aplique no estúdio de tatuagem, na seção de estilos de revista.' : 'Aplique no salão ou barbearia compatível com o personagem.'}`;
      entry.success = 'Scan validado e visual disponível na loja correspondente. Desbloquear e aplicar são ações separadas.';
      entry.locationHint = place;
      entry.facts = { ...(entry.facts || {}), Tipo: types[kind], Personagem: person, Localidade: area, Obtenção: 'Escanear revista com o WAiNK', Prazo: 'Nenhum prazo por capítulo confirmado', Aplicação: kind === 'tattoo' ? 'Estúdio de tatuagem → estilos de revista' : 'Salão ou barbearia → estilo desbloqueado' };
      const old = entry.steps || [];
      entry.steps = [
        { id: old[0]?.id || 's01', text: place },
        { id: 'appearance-scan', text: 'Abra o WAiNK, enquadre a revista e conclua o comando de escanear. Fotografia comum e pegar o objeto não substituem o scan.' },
        { id: 'appearance-check', text: `Confira a confirmação de desbloqueio de “${title}” antes de marcar a ficha.` },
      ];
      entry.detail = 'Local, desbloqueio e aplicação';
      searchIndex.delete(entry);
      entry.gap = '';
      if (note) { entry.alert = note; entry.facts.Condição = note; }
      if (pin) link(entry, pin);
      if (!entry.pinId && !(typeof pinByGuide !== 'undefined' && pinByGuide.has(entry.id))) {
        entry.noMap = true;
        entry.facts.Mapa = 'Use o endereço descrito; esta base não tem um marcador específico vinculado a esta ficha.';
      }
    }
    for (const [pin, title, kind, place, alert = '', chapter = 0] of pickups) {
      const id = 'appearance-' + pin;
      if (entries.has(id) || !points.has(pin)) continue;
      const entry = {
        id, title, cat: 'Roupas e acessórios encontrados', kind: 'extra', chapter,
        region: 'Leonida / várias regiões', where: place, source: 'appearance-map',
        edition: 'Base', code: '', target: 0, order: 1100,
        appearanceKind: kind, appearancePerson: 'Confira o protagonista aceito na interação',
        reward: title, unlock: 'Exige acesso ao ponto ou conclusão da condição descrita.', alert,
        how: 'Localize a peça, cumpra a condição e confirme a aquisição no guarda-roupa.',
        certainty: 'Ponto catalogado na base offline', detail: 'Local, condição e conservação', revised: true,
        prep: 'Confira o marcador e a condição antes de ir. Uma roupa visível em um NPC não é garantia de peça colecionável.',
        success: 'Peça recolhida ou comprada e confirmada no guarda-roupa do personagem.',
        facts: { Tipo: types[kind], Obtenção: chapter ? 'Compra na venda de garagem' : 'Coleta ou recompensa no ponto indicado', Prazo: alert || 'Nenhum prazo por capítulo confirmado', Benefício: 'Peça de aparência; sem bônus de atributo confirmado' },
        steps: [
          { id: 's01', text: place },
          { id: 's02', text: 'Use a interação de recolher, vestir ou comprar a peça. Apenas chegar ao marcador não conclui a coleta.' },
          { id: 's03', text: 'Volte ao guarda-roupa de uma moradia e confirme a peça em roupas ou acessórios. Salve o traje quando necessário para conservar um acessório encontrado.' },
        ],
      };
      if (pin === 'clothing-pickups-002') {
        entry.appearanceKinds = ['clothes', 'glasses'];
        entry.facts.Tipo = 'Roupas e óculos';
        entry.steps.splice(1, 1,
        { id: 'piece-shirt', text: 'Confira e compre a camiseta de jacaré oferecida na venda.' },
        { id: 'piece-shoes', text: 'Confira e compre o tênis retrô oferecido na venda.' },
        { id: 'piece-glasses', text: 'Confira e compre os óculos redondos oferecidos na venda.' });
      }
      data.entries.push(entry);
      entries.set(id, entry);
      link(entry, pin);
      if (!state[id] && mapProgress.found.includes(pin)) {
        state[id] = { done: true, steps: Object.fromEntries(entry.steps.map(s => [s.id, true])) };
        migrated = true;
      }
    }
    for (const [id, kind, person, benefit] of rewards) {
      const entry = entries.get(id);
      if (!entry) continue;
      entry.appearanceKind = kind;
      entry.appearancePerson = person;
      entry.facts = { ...(entry.facts || {}), Tipo: types[kind], Personagem: person, 'Achado de aparência': benefit, Prazo: entry.alert || 'Confira as condições desta ficha' };
      if (!entry.reward) entry.reward = benefit;
      if (id === 'e0125') link(entry, 'clothing-pickups-9077');
      if (id === 'e0431') link(entry, 'clothing-pickups-043');
      if (id === 'e0463') {
        link(entry, 'clothing-pickups-033');
        entry.alert = 'Confira o chapéu antes de comprar outro item: a base do mapa informa que a venda desaparece após uma compra.';
        entry.facts.Prazo = entry.alert;
        entry.steps = entry.steps.map(s => s.id === 's03' ? { ...s, text: 'Compre pelo preço exibido na sua partida e confira a peça no guarda-roupa. Há divergência de preço entre as referências.' } : s);
      }
      if (id === 'e0099') {
        link(entry, 'clothing-pickups-014');
        entry.appearanceKinds = ['clothes', 'headwear'];
        entry.facts.Tipo = 'Roupas e boné';
        entry.steps = entry.steps.map(s => s.id === 's04' ? { ...s, text: 'Ajude Cal a subir a escada. Depois, confira no Rusty Anchor as duas camisetas e o boné liberados para aquisição; confirme as peças no guarda-roupa.' } : s);
      }
    }
    const route = window.LEONIDA_GUIA?.ROUTE?.[1];
    const sale = 'appearance-clothing-pickups-002';
    if (route && entries.has(sale) && !route.steps.some(s => (s.ids || []).includes(sale))) route.steps.splice(1, 0, {
      t: 'Confira a venda de garagem temporária de Key Lento',
      how: 'A base do mapa marca esta venda como uma oportunidade do capítulo 1. Confira as roupas e os acessórios antes da mudança das Keys; os demais achados sem prazo ficam na coleção Aparência.',
      ids: [sale],
    });
    if (migrated) save();
    return { styles: styles.length, types };
  }
  return { apply, types };
})();
