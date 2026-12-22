/* Guia de Leonida — encontros e missões sem marcador.
   Instruções redigidas a partir das referências identificadas por ficha.
   Cartografia existente: Open GTA 6 Map, fbritoferreira e colaboradores, CC BY 4.0.
   Pontos indicam ocorrências catalogadas; não garantem que um evento esteja ativo. */
window.LEONIDA_ENCONTROS = (() => {
  'use strict';
  const sources = {
    'encounters-research': { title: 'GTA6Map.io — eventos aleatórios, consultado em 21/12/2026', url: 'https://gta6map.io/pt/location/random-event' },
    'secret-furry': { title: 'PowerPyx — No Paws Clause', url: 'https://www.powerpyx.com/gta-6-no-paws-clause-walkthrough-furry-easter-egg-mission/' },
    'secret-capri': { title: 'GTABase — By Invitation Only', url: 'https://www.gtabase.com/gta-6/strangers/by-invitation-only' },
    'secret-hyde': { title: 'PowerPyx — Hyde Island Kidnapping', url: 'https://www.powerpyx.com/gta-6-hyde-island-kidnapping-easter-egg/' },
    'secret-maze': { title: 'PowerPyx — Mushroom Easter Egg', url: 'https://www.powerpyx.com/gta-6-mushroom-easter-egg/' },
    'secret-ufo': { title: 'PowerPyx — UFO Aliens Easter Egg', url: 'https://www.powerpyx.com/gta-6-ufo-aliens-easter-egg-location/' },
    'secret-hell': { title: 'Push Square — Satan Walkthrough', url: 'https://www.pushsquare.com/guides/gta-6-satan-walkthrough' },
    'secret-ship': { title: 'Push Square — Ghost Ship Walkthrough', url: 'https://www.pushsquare.com/guides/gta-6-ghost-ship-walkthrough' },
    'secret-karen': { title: 'VGC — Killer Karen, investigação das quatro vítimas', url: 'https://www.videogameschronicle.com/guide/gta-6-killer-karen-mission-guide/' },
    'secret-russo': { title: 'GTABase — President Russo’s Bunkers e Project Rumba; fichas complementares do projeto', url: 'https://www.gtabase.com/gta-6/strangers/president-russos-bunkers' },
    'secret-gomez': { title: 'GTA BOOM — Gomez e o Pet Cemetery', url: 'https://www.gtaboom.com/gta-6-gomez-pet-cemetery-easter-egg-dbeb' },
    'encounter-alvan': { title: 'Rare Thief — Missing Person e reencontro na mina', url: 'https://rarethief.com/gta-vi-missing-person-walkthrough/' },
  };
  function apply(data, atlas) {
    Object.assign(data.sources, sources);
    const byId = new Map(data.entries.map(e => [e.id, e]));
    const pointById = new Map((atlas?.pins || []).map(p => [p.id, p]));
    const linked = new Map();
    let migrated = false;
    const patch = (e, r) => {
      const previous = e.steps || [];
      e.steps = r.actions.map((text, i) => ({ id: previous[i]?.id || 'encounter-' + (i + 1), text }));
      e.retiredSteps = [...(e.retiredSteps || []), ...previous.filter(s => !e.steps.some(n => n.id === s.id))];
      e.where = r.place;
      e.region = r.region || e.region;
      e.unlock = r.requires;
      e.prep = r.time;
      e.reward = r.reward;
      e.how = 'Siga as ações da ficha quando a cena estiver ativa.';
      e.alert = r.risk || '';
      e.chapterDeadline = r.chapterDeadline || null;
      // Início de disponibilidade e prazo final de capítulo são informações distintas.
      e.chapter = r.chapterDeadline || 0;
      e.detail = 'Local, condições e desfecho';
      e.revised = true;
      e.gap = '';
      e.certainty = 'Guia de comunidade';
      e.success = 'Confirme o desfecho descrito antes de marcar. Para cenas de ambientação, observar a sequência é suficiente; recompensas de coleta precisam ser recolhidas.';
      e.facts = { ...(e.facts || {}), Localidade: r.place, Horário: r.time, Condições: r.requires, Resultado: r.reward,
        Prazo: r.chapterDeadline ? `Oportunidade do capítulo ${r.chapterDeadline}` : 'Sem prazo final de capítulo documentado',
        Pesquisa: '21/12/2026; horários e resultados podem variar conforme a cena e a versão' };
      e.extraSource = 'encounters-research';
      const inherited = typeof pinByGuide !== 'undefined' && pinByGuide.get(e.id);
      const requested = (r.pins || []).length ? r.pins : inherited ? [inherited.id] : [];
      const points = requested.map(id => pointById.get(id)).filter(Boolean);
      const distinct = [...new Map(points.map(p => [`${p.x},${p.y}`, p])).values()];
      e.encounterLocations = distinct.map(p => ({ id: p.id, label: p.area || p.district || '' }));
      e.noMap = !distinct.length;
      if (distinct.length) {
        e.pinId = distinct[0].id;
        pinByGuide.set(e.id, distinct[0]);
        for (const p of distinct) {
          const owner = guideByPin.get(p.id);
          if (!owner || owner.id === e.id || !owner.secretMission) guideByPin.set(p.id, e);
          const peers = linked.get(p.id) || new Set();
          peers.add(e);
          linked.set(p.id, peers);
          p.searchText = normalizedText([p.searchText, e.title, r.en, r.place, r.requires].join(' '));
        }
        e.facts.Mapa = `${distinct.length} ponto(s) da base offline vinculados. São locais de ocorrência, sem garantia de surgimento em cada visita.`;
      } else {
        e.facts.Mapa = 'Sem marcador específico vinculado nesta cartografia. Use a referência de local descrita; não foram estimadas coordenadas.';
        // Não prometer botões de marcadores que esta base não possui.
        e.where = r.place.replace(/pontos? (?:marcados|catalogados|assinalados|indicados)/gi, 'locais relatados');
      }
      searchIndex.delete(e);
    };
    const rows = window.LEONIDA_ENCONTROS_DADOS || [];
    for (const r of rows) {
      let e = byId.get(r.id);
      const isNew = !e;
      if (!e) {
        e = { id: r.id, title: r.title, cat: 'Eventos aleatórios', region: r.region, chapter: 0,
          kind: 'extra', catalogType: 'activity', target: 0, code: '', edition: 'Base', order: 1200,
          source: 'encounters-research' };
        data.entries.push(e);
        byId.set(e.id, e);
      }
      e.randomEncounter = true;
      e.nameEN = r.en;
      e.searchAlias = [e.searchAlias, r.en, 'encontro aleatório'].filter(Boolean).join(' ');
      patch(e, r);
      if (isNew && !state[e.id] && e.encounterLocations.some(p => mapProgress.found.includes(p.id))) {
        state[e.id] = { done: true, steps: Object.fromEntries(e.steps.map(s => [s.id, true])) };
        migrated = true;
      }
    }
    const secret = (id, config) => {
      const e = byId.get(id);
      if (!e) return;
      patch(e, { time: 'Sem horário fixo publicado', requires: 'Cumpra a condição descrita', place: e.where,
        reward: e.reward || 'Conclusão da sequência', actions: (e.steps || []).map(s => s.text), ...config });
      e.secretMission = true;
      e.secretArc = config.arc;
      e.extraSource = config.source;
      e.facts.Tipo = 'Missão secreta ou investigação sem marcador inicial';
      if (config.note) e.facts.Observação = config.note;
      if (config.related) e.relatedEncounters = config.related;
      return e;
    };
    secret('g6io-side-no-paws-clause', {
      ...rows.find(r => r.en === 'No Paws Clause'), arc: 'No Paws Clause', source: 'secret-furry',
      note: 'GTA6Map.io/GTABase indicam capítulo 3; PowerPyx descreve qualquer capítulo. É um requisito de disponibilidade divergente, não um prazo no fim do capítulo.',
    });
    secret('g6io-side-capri-cops-by-invitation-only', {
      arc: 'By Invitation Only', source: 'secret-capri', region: 'Leonida Keys',
      place: 'Capri: pavilhão de Beacon Circle, perto do Bean Machine e da artista dourada.',
      requires: 'Provocar a abordagem da polícia local e aceitar a prisão; GTABase lista disponibilidade no capítulo 3.',
      actions: [
        'Vá ao pavilhão e converse com o policial que abordar você. Se não houver abordagem, interaja com a artista dourada e aguarde os agentes.',
        'Depois de ser colocado na lista dos policiais, obtenha 1–2 estrelas em Capri e se renda sem lutar. A cena das celas, em vez da prisão normal, confirma a ativação.',
        'Espere o agente levar a artista para fora e golpeie a porta da jaula até quebrá-la. Saia pela mesma passagem.',
        'Neutralize o guarda da garagem e pegue as chaves. No porta-malas aberto da viatura, recupere o equipamento e recolha a CPD Moreland 850.',
        'Lide com os outros agentes, abra as duas jaulas restantes e escape de carro ou pelo barco do píer.',
      ], reward: 'Escopeta CPD Moreland 850, recolhida na viatura.', risk: 'A arma exige coleta manual no porta-malas antes de sair.', pins: ['random-event-319'],
      related: ['gta-poi-pgvryt28', 'g6io-event-policiais-de-capri-e-o-baterista'],
    });
    secret('g6io-side-manhunt-hyde-island', {
      arc: 'Hyde Island', source: 'secret-hyde', region: 'Lummox',
      place: 'Hyde Island, em Lummox: acesso pelo rio Moreau, a partir das docas ao sul da ilha.',
      requires: 'Visitar a ilha OU ajudar a mulher com o sofá. A via direta é descrita em qualquer capítulo; o sofá é listado desde o capítulo 2.',
      actions: [
        'Vá de barco à ilha e percorra a área até a cena do dardo, ou aceite carregar o sofá num dos encontros de rua.',
        'Ao sair do contêiner sem seus pertences, corra à primeira área iluminada e pegue a pistola. Vasculhe os outros pontos iluminados por armas, munição e suprimentos.',
        'Evite ficar parado e sobreviva ao cão e ao caçador. Use Foco e as armas recolhidas para vencê-los.',
        'Antes de sair, recolha o Island Poacher FF-50 no corpo do caçador.',
        'Vá à garagem de barcos da costa oeste e interaja com a bolsa no assento do barco para recuperar seu equipamento e receber o dinheiro.',
      ], reward: 'Island Poacher FF-50; US$ 30.000 descritos pela PowerPyx, divididos entre dinheiro e BuckMe.',
      risk: 'O rifle pode ser perdido se sair sem recolhê-lo. Se morrer, a referência informa que é possível voltar à ilha e reiniciar.',
      pins: ['easter-egg-043', 'random-event-588'], related: ['gta-poi-xtx2dy5d'],
    });
    secret('g6io-side-mushroom-trip-obstacle-course', {
      arc: 'Mind Maze', source: 'secret-maze', region: 'Lummox',
      place: 'Norte de Millport, canteiro de obras na margem sudeste do lago Tallaloko: contêiner laranja aberto.',
      requires: 'Interagir com o item “???” sobre a mesa do contêiner; Jason ou Lucia, sem capítulo obrigatório indicado pela PowerPyx.',
      actions: [
        'Entre no contêiner laranja e examine o item na mesa para iniciar a alucinação.',
        'No primeiro beco sem saída, acione a alavanca e retorne. Passe pelos troncos até a parede dos fundos e siga à direita, rumo à iluminação rosa.',
        'Diante do trecho escuro, vire à direita para o corredor vermelho e a porta entreaberta.',
        'Suba os contêineres centrais e atravesse os objetos flutuantes até o buraco iluminado de azul. Continue os saltos à esquerda em direção à placa de saída.',
        'No túnel alagado, mergulhe e acompanhe o caminho até a subida com luzes vermelha e verde. Continue até sair.',
      ], reward: 'Aumento permanente de fôlego do protagonista usado e tatuagem Mind Maze Left Leg Award liberada para compra.',
      pins: ['random-event-174', 'easter-egg-098'], note: 'A aplicação da tatuagem é feita depois no estúdio; desbloqueio e aplicação são ações separadas.',
    });
    secret('g6io-side-ufo-abduction', {
      arc: 'Abdução alienígena', source: 'secret-ufo', region: 'Port Gellhorn',
      place: 'Estrada a noroeste do Starlet Motel, Kelly County: carro com luzes piscando à beira da mata.',
      time: 'Depois das 2h da manhã', requires: 'Estar sozinho, sem o outro protagonista acompanhando. O carro e o OVNI têm surgimento aleatório.',
      actions: [
        'Percorra a estrada depois das 2h e procure o carro piscando. Se não estiver lá, afaste-se e volte em outra tentativa.',
        'Siga a trilha ao lado do carro até a luz azul e aproxime-se da mulher devolvida pelo OVNI.',
        'Converse, ofereça ajuda e retorne ao carro dela para disparar a abdução do protagonista.',
        'Aguarde o despertar, que ocorre dias depois na sequência, e confira o troféu The Truth Is Out There.',
      ], reward: 'Encontro da abdução e troféu The Truth Is Out There.', pins: ['random-event-006', 'random-event-063'],
      note: 'Não confundir esta ativação com sonhos e encontros posteriores da mesma investigação.', related: ['e0404', 'e0405', 'e0406'],
    });
    secret('g6io-side-defeat-satan', {
      arc: 'Circles of Hell', source: 'secret-hell', region: 'Port Gellhorn',
      place: 'Norte de Port Gellhorn: prédio amarelo Welcome to the Hellhouse na Gellhorn Avenue.',
      time: 'À noite, aproximadamente depois das 20h', requires: 'Disponível desde o capítulo 2; garagem da casa aberta com os dois participantes no interior.',
      actions: [
        'Converse e beba com Beelzebub e Dave na garagem; espere a van e aceite ir com eles.',
        'No acampamento do norte de Kelly, aproxime-se da fogueira e observe-a quando solicitado.',
        'Avance pelo percurso eliminando os inimigos rápidos antes dos lentos. No chefe, acerte-o quando a barra ficar vermelha; enquanto estiver preta, lide com os inimigos invocados.',
        'Ao voltar ao acampamento, pegue manualmente a Hellspawn Comshot 12 junto ao trono de madeira.',
        'Confira a saúde máxima e os visuais desbloqueados. A van Circles of Hell Youga pode ser procurada depois na casa inicial.',
      ], reward: 'Saúde máxima permanente, Hellspawn Comshot 12, top Circles of Hell e tatuagem.',
      risk: 'Recolha a escopeta junto ao trono. A sequência pode ser repetida em caso de morte, segundo o guia.',
      pins: ['side-mission-039', 'unique-weapon-006'], related: ['e0407', 'e0408'],
    });
    const russo = secret('g6io-side-president-russos-bunkers', {
      arc: 'Bunkers do Presidente Russo', source: 'secret-russo', region: 'Vice City',
      place: 'Memorial Friends of Freedom, Catalan Boulevard, Downtown → Little Cuba → Sharktooth Island → Big Pine.',
      time: 'Início durante o dia, no memorial', requires: 'Conversar com José Bermudez e examinar as pistas de seu apartamento.',
      actions: [
        'Fale com José no memorial. Em Little Cuba, vá ao prédio salmão com bandeiras cubanas da NW 4th Avenue; suba à direita e use a segunda porta.',
        'Examine as fotos, as plantas e a gravação com a data de nascimento de Russo.',
        'Em Sharktooth Island, abra a escotilha com 010317 e ligue a energia. Siga o som do telefone e leia os documentos do escritório.',
        'No cofre, a ordem 2341 aplicada à sequência 5297 resulta em 2975. Recolha a Russo 1922 e examine o verso da fotografia.',
        'Na escotilha de Big Pine, a oeste de Tola Bay e ao sul da rodovia, use 085355. Restaure a energia e investigue as salas do complexo da IAA.',
      ], reward: 'Russo 1922, acesso ao complexo da IAA e à continuação Project Rumba.',
      pins: ['strangers-012', 'easter-egg-149', 'easter-egg-151'],
      related: ['e0409', 'e0410', 'e0311', 'lpg-presidents-bunker-russo-escotilha-de-big-pine', 'lpg-presidents-bunker-russo-energia-e-garagem-do-complexo'],
    });
    secret('g6io-side-project-rumba-brainwashing', {
      arc: 'Project Rumba', source: 'secret-russo', region: 'Grassrivers',
      place: 'Complexo da IAA no bunker de Big Pine; continuação dos bunkers de Russo.',
      requires: 'Concluir a investigação anterior e acionar o novo botão na sala de controle. Faça um save antes do experimento.',
      actions: [
        'No complexo, acompanhe as gravações e os rastros com Foco. Use o relógio para alternar as versões da recepção e atenda os telefones vermelhos.',
        'No acesso de laboratório indicado pelas pistas, use 090607. No computador, escolha President, Russo e 0612, depois Find the Source.',
        'Recolha a Duke 1922 no laboratório. Continue os ciclos até poder escolher Break the Cycle.',
        'No corredor vermelho, acerte Russo antes de a sequência retornar à cadeira.',
        'Ao despertar, recolha a Brainwasher 1922 junto à TV e confira o aumento de Foco e a tatuagem. Leve o arquivo da sala de rádio ao sofá de José.',
      ], reward: 'Armas da investigação, Foco máximo permanente e tatuagem.',
      related: ['lpg-presidents-bunker-russo-recepcao-laboratorio-e-computador', 'lpg-presidents-bunker-russo-break-the-cycle-e-brainwasher-1922'],
      note: 'Os passos detalhados das salas e do veículo continuam nas fichas complementares vinculadas.',
    });
    secret('e0411', {
      arc: 'Navio fantasma — início', source: 'secret-ship', region: 'Interior / Waning Sands',
      place: 'Farol Santa Lucia, ponta norte de Little Hardin Island; acesso de barco.',
      time: 'Após meia-noite no roteiro do guia; é necessário manter a sequência noturna',
      requires: 'Levar barco; Jason, Lucia ou os dois juntos. Para as etapas seguintes, separar mergulho, detector de metais e binóculos.',
      actions: ['Aproxime-se quando houver neblina e vozes. Suba as escadas e as duas escadas de mão até assistir à discussão dos fantasmas.',
        'Desça e examine a fotografia junto à base da escada; vire-a para ler o verso.',
        'Siga à construção em ruínas a oeste do farol para a próxima pista.'],
      reward: 'Pistas para a Cursed Knife e o navio fantasma.', pins: ['random-event-093'], related: ['e0412', 'e0413'],
    });
    secret('e0412', {
      arc: 'Navio fantasma — faca', source: 'secret-ship', region: 'Interior / Waning Sands',
      place: 'Ruínas a oeste do farol e pequeno naufrágio a leste da ponta de Little Hardin Island.',
      time: 'Durante a sequência noturna', requires: 'Investigar o farol; levar traje de mergulho e detector de metais.',
      actions: ['Nas ruínas, abra a entrada e examine a lareira à direita para encontrar o diário.',
        'Depois de ler, vá de barco para leste do farol, junto à ponta rochosa, e procure a neblina sobre a água.',
        'Mergulhe e use o detector para localizar o pequeno barco no fundo. Recolha a Cursed Knife e volte à superfície.'],
      reward: 'Cursed Knife, arma corpo a corpo única.', pins: ['unique-weapon-076'], related: ['e0411', 'e0413'],
    });
    secret('e0413', {
      arc: 'Navio fantasma — avistamento', source: 'secret-ship', region: 'Interior / Waning Sands',
      place: 'Topo do farol Santa Lucia, Little Hardin Island; observar o mar a nordeste.',
      time: 'À noite, depois de obter a faca; se amanhecer, voltar em outra noite', requires: 'Ter recolhido a Cursed Knife e levar binóculos.',
      actions: ['Volte de barco ao farol e suba ao topo novamente.',
        'Quando o personagem comentar sobre o mar, equipe os binóculos e procure o navio a nordeste.',
        'Se a sequência se encerrar ao amanhecer, retorne ao farol após meia-noite em outra noite.'],
      reward: 'Avistamento do navio; a recompensa material da investigação é a Cursed Knife.',
      pins: ['random-event-093'], related: ['e0411', 'e0412'],
    });
    secret('x-ee-karen', {
      arc: 'Killer Karen', source: 'secret-karen', region: 'Interior / Waning Sands',
      place: 'Lake Bonner, perto de Waning Sands; quatro locais de vítimas e a casa no extremo noroeste do bairro.',
      time: 'Depois da meia-noite', requires: 'Ter Cut-Off Tool para o contêiner; leve também Snap Gun e uma arma para o confronto.',
      actions: ['No sul do bairro, examine a vítima junto à inscrição White Wash, nos fundos da casa, e leia o bilhete.',
        'Ao norte, entre na garagem com sangue e examine a cena Garden Waste e sua nota.',
        'Na piscina do sudoeste, examine a vítima e o caderno da cena Filthy Fornicator.',
        'No canteiro próximo, abra o contêiner SCOOP com Cut-Off Tool e leia a nota Noise Pollution. A última cena depende da investigação anterior.',
        'Na casa a noroeste, entre pela lateral e leia o caderno das regras da associação. Mantenha uma arma pronta para o ataque de Karen e só então conclua o confronto.'],
      reward: 'Conclusão da investigação; saque da casa e moto, sem bônus permanente confirmado.',
      pins: ['easter-egg-123', 'easter-egg-124', 'easter-egg-125', 'easter-egg-126', 'easter-egg-127'],
    });
    const gomez = secret('e0446', {
      arc: 'Gomez e Pet Cemetery', source: 'secret-gomez', region: 'Lummox',
      place: 'Grayson: loja de iscas, oficina de motos/igreja, escritório Benson Real Estate e cemitério na mata ao sul, atrás do Pay ’n’ Spray.',
      time: 'À noite; há relatos de visitas entre 19h e 22h, sem janela única confirmada',
      requires: 'Seguir as duas aparições anteriores do gato antes de procurar o escritório e o ritual.',
      actions: ['Explore a pé e siga os miados. Aproxime-se do gato junto à loja de iscas; depois procure a outra aparição nas proximidades da oficina ou da igreja.',
        'Se ele não reaparecer ou a porta continuar trancada, faça outra visita depois de descansar. A sequência e o intervalo variam nos relatos.',
        'Com o escritório Benson acessível à noite, leia o bilhete e escaneie a revista Cervo zumbi sob a mesa para o visual.',
        'Siga o gato até o cemitério na colina. Quando as velas e o gato no altar aparecerem, acenda a única vela apagada.',
        'Depois da cena, interaja com Gomez. Escaneie também o cemitério com o WAiNK; é uma ação separada do ritual.'],
      reward: 'Gomez ressuscitado, registro WAiNK do cemitério e acesso à revista Cervo zumbi. Acariciá-lo concede um bônus de Foco relatado; não é aumento permanente confirmado.',
      pins: ['easter-egg-101', 'easter-egg-135', 'easter-egg-070', 'waink-curiosity-008'],
      note: 'Não é necessário presumir sacrifício de animal ou usar falhas de atravessar paredes: os relatos divergem sobre passos opcionais.',
      related: ['e0442', 'gta-poi-zx1ctvqp', 'gta-poi-v6d7mtr7', 'gta-poi-qk7d05qk'],
    });
    if (gomez) gomez.randomEncounter = true;
    const ghostId = 'event-alvans-ghost';
    let ghost = byId.get(ghostId);
    if (!ghost) {
      ghost = { id: ghostId, title: 'Fantasma de Alvan — retorno à mina', cat: 'Eventos aleatórios', region: 'Mount Kalaga',
        kind: 'extra', catalogType: 'activity', target: 0, code: '', edition: 'Base', order: 1201, source: 'encounter-alvan' };
      data.entries.push(ghost); byId.set(ghostId, ghost);
    }
    patch(ghost, {
      place: 'Mina abandonada nas colinas ao norte de Dawson Dam, na extremidade norte do reservatório Kalaga; é a mina do desfecho de Missing Person.',
      region: 'Mount Kalaga', time: 'Voltar alguns dias depois; há registros de visita noturna',
      requires: 'Ter ido sozinho à sala de troféus e concluído o desfecho do resgate na mina. Não é a rota em que o casal confronta Alvan junto no depósito.',
      actions: ['Depois do desfecho na mina, deixe passar alguns dias no jogo; a equipe do guia aguardou três.',
        'Retorne à mesma mina e aproxime-se do grande poço onde ocorreu o confronto; escute a voz de Alvan.',
        'Aproximar-se da borda desencadeia a aparição e a morte do protagonista na sequência descrita.'],
      reward: 'Cena sobrenatural; sem recompensa material documentada.', risk: 'A cena junto à borda mata o protagonista; salve antes se quiser observá-la.', pins: [],
    });
    ghost.randomEncounter = true;
    ghost.extraSource = 'encounter-alvan';
    ghost.nameEN = "Alvan’s Ghost";
    secret('g6io-side-missing-persons', {
      arc: 'Missing Person — Alvan', source: 'encounter-alvan', region: 'Port Gellhorn',
      place: 'Sala de troféus no depósito em frente à oficina de Moses; a rota solo continua na mina ao norte de Dawson Dam.',
      requires: 'Investigar os três turistas e receber o pedido para voltar à sala de troféus.',
      actions: ['Decida o desfecho antes de voltar: entrar com o casal, controlando Jason, permite recolher os óculos. A rota solo leva ao resgate na mina.',
        'Se entrar com o casal, examine o último armário e acompanhe o confronto. Como Jason, pegue os óculos no corpo antes de sair.',
        'Na rota solo, use o outro protagonista para ir à mina; siga as luzes verdes, encontre o parceiro sob a cobertura de madeira e conclua o confronto no poço.',
        'Confira o avanço no relacionamento ao concluir. O reencontro com o fantasma depende da rota da mina, não do confronto conjunto no depósito.'],
      reward: 'Relacionamento; óculos na rota conjunta como Jason OU rota da mina com reencontro posterior.',
      risk: 'Quem entra e se o casal está junto mudam as recompensas. Os óculos podem não estar disponíveis ao sair para trocar de protagonista.',
      related: ['e0133', 'event-alvans-ghost'],
    });
    const glasses = byId.get('e0133');
    if (glasses) {
      patch(glasses, {
        place: 'Sala de troféus de Alvan, no depósito em frente à oficina de Moses, Port Gellhorn.',
        requires: 'Voltar para Missing Person com o casal e entrar controlando Jason; confira a escolha antes do confronto.',
        time: 'Na conclusão da rota conjunta',
        actions: ['Volte com Jason e Lucia juntos e entre na sala como Jason.',
          'Após o confronto, use a opção de recolher os óculos no corpo de Alvan antes de deixar o depósito.',
          'Confira o acessório no guarda-roupa. Entrar como Lucia ou seguir a rota solo muda o desfecho e pode impedir a coleta nesta ocasião.'],
        reward: 'Óculos de Alvan (Square Specs 2 no relato do guia).',
        risk: 'Não saia para trocar de protagonista antes da coleta: o acesso pode se encerrar.',
      });
      glasses.extraSource = 'encounter-alvan';
      glasses.relatedEncounters = ['g6io-side-missing-persons'];
    }
    // As fichas de etapas e os antigos pontos do catálogo continuam acessíveis,
    // mas deixam de orientar apenas a procurar a missão no menu.
    const stage = (id, masterId, indexes, config = {}) => {
      const e = byId.get(id), master = byId.get(masterId);
      if (!e || !master) return;
      patch(e, { place: master.where, region: master.region, time: master.facts.Horário,
        requires: master.unlock, reward: master.reward,
        actions: indexes.map(i => master.steps[i]?.text).filter(Boolean), ...config });
      e.extraSource = master.extraSource;
      e.relatedEncounters = [masterId];
    };
    stage('e0404', 'g6io-side-ufo-abduction', [0, 1, 2, 3], { pins: ['random-event-006', 'random-event-063'] });
    stage('e0407', 'g6io-side-defeat-satan', [0, 1], { pins: ['side-mission-039'], reward: 'Acesso ao desafio Circles of Hell.' });
    stage('e0408', 'g6io-side-defeat-satan', [2, 3, 4], { pins: ['unique-weapon-006'] });
    stage('e0409', 'g6io-side-president-russos-bunkers', [0, 1], { pins: ['strangers-012', 'easter-egg-149'], reward: 'Pistas da entrada de Sharktooth Island.' });
    stage('e0410', 'g6io-side-president-russos-bunkers', [2, 3], { pins: ['easter-egg-151'] });
    stage('gta-poi-s7hrm7ym', 'g6io-side-ufo-abduction', [0, 1, 2, 3], { pins: ['random-event-006', 'random-event-063'] });
    stage('gta-poi-q1dah7wy', 'g6io-side-mushroom-trip-obstacle-course', [0, 1, 2, 3, 4], { pins: ['random-event-174'] });
    stage('gta-poi-fsk0zxps', 'g6io-side-president-russos-bunkers', [0, 1], { pins: ['strangers-012'] });
    stage('gta-poi-rt1j0xtf', 'g6io-side-president-russos-bunkers', [2, 3], { pins: ['easter-egg-151'] });
    stage('gta-poi-qfx5pzsj', 'e0411', [0, 1, 2], { pins: ['random-event-093'] });
    stage('gta-poi-h00gpphq', 'e0412', [0], { place: 'Ruínas a oeste do farol Santa Lucia, Little Hardin Island.' });
    stage('gta-poi-gp7ze4p0', 'e0412', [1, 2], { pins: ['unique-weapon-076'] });
    stage('lpg-arco-alvan-1', 'g6io-side-missing-persons', [0, 1, 2, 3]);
    const previousPointDone = pointDone;
    pointDone = (point, found) => previousPointDone(point, found) || [...(linked.get(point.id) || [])].some(isDone);
    $('entries').addEventListener('change', (ev) => {
      const id = ev.target.dataset.done || ev.target.dataset.step;
      const entry = byId.get(id);
      if (!entry || isDone(entry) || !entry.encounterLocations?.length) return;
      const ids = new Set(entry.encounterLocations.map(p => p.id));
      const kept = mapProgress.found.filter(id => !ids.has(id));
      if (kept.length !== mapProgress.found.length) { mapProgress.found = kept; saveMapProgress(); }
    });
    if (russo) searchIndex.delete(russo);
    if (migrated) save();
  }
  return { apply };
})();
