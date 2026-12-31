/* Completar: tira os textos genéricos ("siga o objetivo mostrado pelo jogo", "procure no ponto indicado…")
   e põe no lugar o passo a passo de verdade. Missões ganham o roteiro completo; coleções, lojas e serviços
   ganham o procedimento de cada tipo. Os ids não mudam, então o que já foi marcado continua marcado. */
(function () {
  'use strict';
  if (typeof DATA === 'undefined') return;
  const todas = () => DATA.entries.concat(window.LEONIDA_EXTRAS || []);
  const byId = new Map(todas().map((e) => [e.id, e]));
  const mk = (list) => list.map((text, i) => ({ id: `c${String(i + 1).padStart(2, '0')}`, text }));
  const txt = (s) => (typeof s === 'string' ? s : (s && s.text) || '');

  const FILLER = [
    /^Procure a missão pelo nome/i,
    /^Disponível a partir do capítulo \d+\. Siga o objetivo/i,
    /^No arco de Qualquer capítulo, procure esta etapa/i,
    /^Siga a tarefa indicada no jogo/i,
    /^Procure no ponto indicado e confirme/i,
    /^Consulte o endereço indicado/i,
    /^Confira os requisitos do local e conclua/i,
    /^Acompanhe os objetivos da missão e confirme a conclusão/i,
    /^Procure o marcador desta missão em /i,
    /^Siga as etapas abaixo na ordem/i,
    /ainda não (está|foi) transcrit/i,
    /permanece pendente\.?$/i,
  ];
  const isFiller = (t) => FILLER.some((r) => r.test(t));

  function set(id, o) {
    const e = byId.get(id);
    if (!e) return;
    if (o.title && o.title !== e.title) e.searchAlias = [e.searchAlias, e.title].filter(Boolean).join(' ');
    const { steps, facts, ...rest } = o;
    Object.assign(e, rest);
    if (facts) e.facts = { ...(e.facts || {}), ...facts };
    if (steps) e.steps = mk(steps);
  }

  /* =================== Missões secundárias =================== */
  const S = {
    'g6io-side-skunk-apeology-101-search-skunk-ape': {
      where: 'Pelican Bay / Pelican Valley, condado de Mariana (à noite)',
      unlock: 'Capítulo 1. Ache o cartaz do Skunk Ape: no Rusty Anchor, em Key Lento (entrando pela porta da frente, vire à direita; fica no canto atrás da porta aberta) ou no bar Skeeter’s, em Hamlet.',
      reward: 'US$ 500 do Kirk',
      steps: [
        'Interaja com o cartaz para salvar o número do Kirk e ligue para ele. Ele deixa recado marcando o encontro perto de Pelican Bay, à noite.',
        'Vá a Pelican Bay por volta das 22h. Se for de dia, durma num esconderijo para passar o tempo. Siga as luzes dos drones até o Kirk, sentado na caçamba da picape com um notebook.',
        'Pergunte sobre os drones e bata na traseira da picape com o pedaço de pau que ele entrega. Um uivo responde e vocês entram na mata.',
        'Siga o drone a pé até um ninho. No escuro ele some fácil: acompanhe o ponto dele no minimapa. O drone é destruído lá.',
        'Siga o rugido para o sul com o Kirk e examine a efígie que ele mostra.',
        'Use o Focus para seguir as ondas de grunhido. Examine a carcaça e a árvore com a marca de mão dentro do círculo de busca e continue para o sul.',
        'Persiga o Mister Manguezal pelo círculo rosa até a segunda efígie e examine-a. Os esporos causam alucinação e um javali gigante ataca.',
        'Corra de volta para a picape. O javali alcança você, mas o Kirk salva. Ele vai embora e manda o pagamento pelo BuckMe.',
      ],
    },
    'g6io-side-search-for-tree-effigies': {
      where: 'Pântano de Pelican Valley / Gullet Marsh, condado de Mariana',
      unlock: 'Termine Skunkologia 101. Cerca de meio dia do jogo depois chega a mensagem do Kirk; abra e escolha a área de busca das efígies. Se não chegar, pegue de novo um cartaz (Shrimp and Save, em Key Lento, ou o mural do Rusty Anchor).',
      reward: 'Sem dinheiro; libera a última missão do Kirk',
      steps: [
        'Vá ao círculo amarelo que o Kirk marca no pântano de Pelican Valley. As três efígies estão dentro dele e podem ser feitas em qualquer ordem.',
        'Efígie do norte: num pequeno bosque entre os canais, logo ao sul da Thorpe Adventures. É um boneco de gravetos amarrado num tronco.',
        'Efígie do centro: num grupo pequeno de árvores na beira do canal, ao norte do marcador central. É uma figura feita de galhos.',
        'Efígie do sul: na ponta de uma faixa longa e estreita de árvores ao longo do rio, perto de um posto de observação onde dois canais se encontram. É uma figura de madeira entalhada.',
        'Use o Focus para destacar cada efígie, chegue perto e examine (L2/LT).',
        'Ao examinar a terceira, a missão termina sozinha. Não precisa voltar ao Kirk.',
      ],
    },
    'g6io-side-help-kirk-find-mr-mangrove': {
      where: 'Sudeste do Lago Cottonmouth, condado de Mariana (à noite)',
      unlock: 'Capítulo 2 em diante, só à noite: depois de achar as três efígies, espere a mensagem do Kirk.',
      reward: 'Rifle tranquilizante Mister Mangrove Laird 350 em todos os finais; dinheiro só se atirar no Mister Manguezal',
      steps: [
        'Encontre o Kirk perto do Lago Cottonmouth depois de escurecer. Ele entrega o rifle tranquilizante Mister Mangrove Laird 350 e sobe com você no helicóptero.',
        'Mire pelo holofote e atire dardos no Mister Manguezal. Acertar ou não muda pouco: ele foge para um barraco.',
        'Desça perto do píer com a luz azul, corra até os barris e entre no barraco.',
        'Pegue o Mister Manguezal, já grogue. Os esporos dele derrubam o Jason.',
        'Agora você controla um sapo: coma as moscas em três grupos sobre javalis mortos — logo na saída do barraco; perto do cercado de jacarés (contorne pela direita); e depois da fogueira e da mesa de piquenique, num píer.',
        'Vire mosca: suba com R2/RT e voe até o helicóptero do Kirk, perto da última carcaça.',
        'Escolha o final: atirar no Mister Manguezal (o Kirk manda dinheiro pelo BuckMe, mas o helicóptero cai), atirar no Kirk, ou não atirar. Os três concluem o arco e contam para Estranhos e Malucos.',
      ],
    },
    'g6io-side-search-the-dive-sites': {
      where: 'Naufrágios ao redor de Key Lento e das ilhas (Nuestra Señora de la Noche, Ética Laxa, Cinco Torres, Lujuriosa, Santa Sierra, Bobcat, Belpoint Strait)',
      unlock: 'Depois de Island Dreams (capítulo 1). Só o Jason faz. O Kenton manda os dois primeiros naufrágios; os três seguintes vêm em “Fale com o Kenton”; os dois últimos depois de Disputas marítimas.',
      reward: 'Dinheiro por tesouro vendido ao Kenton (cerca de US$ 200 cada)',
      steps: [
        'No mapa, abra a lista “Vasculhe os locais de mergulho” e escolha um naufrágio para marcar o destino.',
        'Leve barco e equipamento de mergulho (pegue na Island Dreams ou nos barcos do Kenton).',
        'Debaixo d’água, equipe o detector de metais pela roda de itens. Luz vermelha = nada na direção em que você olha; luz verde = tesouro naquela direção. Gire até ficar verde e nade seguindo o sinal.',
        'Cave onde o sinal fica mais forte. Alguns pontos têm mais de um item. Cada naufrágio tem de 5 a 7 tesouros; Belpoint Strait e Bobcat não têm casco: procure no fundo em volta do marcador.',
        'Volte à loja do Kenton em Key Lento e venda os achados. O progresso fica em Progresso > Coleções > Tesouros do Kenton.',
        'São 7 naufrágios e 41 tesouros; para os 100% bastam 5 dos 7 conjuntos. Nada é perdível: dá para terminar depois da história.',
        'Dica: no capítulo 1, passe o dinheiro para a Poupança da família antes do fim do capítulo, porque o final dele zera o resto do seu dinheiro.',
      ],
    },
    'g6io-side-maritime-disputes': {
      where: 'Loja do Kenton (Key Lento) → Gambit Bay',
      unlock: 'Capítulo 3, só Jason: depois de limpar pelo menos três naufrágios e ver “Fale com o Kenton”, espere o contato do Kenton.',
      reward: 'Sem dinheiro; troféu This Was No Boat Accident e os dois últimos naufrágios',
      steps: [
        'Vá à loja do Kenton como Jason. Quem está lá é Sir Todd Bancroft, não o Kenton.',
        'Depois da conversa, pegue o barco rumo a Gambit Bay; no meio do caminho o Todd assume o leme.',
        'Mergulhe até o avião afundado e cumpra os objetivos submersos. Não precisa subir junto com eles: completar a parte submarina já leva à próxima cena.',
        'Volte ao navio de carga pela abertura do casco, suba a bordo e lute até o porão D.',
        'Liberte o Kenton e saiam do navio antes que ele afunde de vez. Nadar até a superfície com ele fecha a missão e o arco.',
      ],
    },
    'g6io-side-steal-vehicles-for-moses': {
      where: 'Vários pontos de Port Gellhorn, Kelly e Ambrosia; entrega na oficina do Moses',
      unlock: 'Depois de “Motorista da rodada” (Daily Driver), capítulo 2. Jason ou Lucia. O Moses manda um carro por vez.',
      reward: 'Pagamento por carro + bônus pelo estado; no fim, o Sultan do Moses',
      steps: [
        'Abra a ficha de cada carro em “Veículos para o Moses” no app: lá está onde cada um fica e o passo a passo.',
        'A ordem é: Canis ’82 Crawler (da própria história), Declasse Yosemite 1500, Karin Futo, Annis Hellion, BF Bandito, Declasse Vamos e Western Nightblade.',
        'Escaneie com o WAiNK para marcar o veículo no minimapa e roube sem testemunhas por perto.',
        'Leve cada um para dentro da garagem principal do Moses antes de ir buscar o próximo. Bater pouco rende o bônus de estado.',
        'O Nightblade fica na base do The Final Chapter em Ambrosia: aproveite e pegue a escopeta única KVGA-12 que fica lá.',
        'Depois da última entrega, espere a mensagem do Moses: começa “Pegue o presente do Moses”.',
      ],
    },
    'g6io-side-collect-moses-gift': {
      where: 'Oficina do Moses, Port Gellhorn',
      unlock: 'Depois de entregar todos os carros pedidos; alguns dias do jogo depois o Moses manda mensagem.',
      reward: 'Sultan do Moses (carro único, envenenado)',
      steps: [
        'Vá à oficina do Moses em Port Gellhorn.',
        'Abra a garagem menor ao lado da principal.',
        'Lá dentro está o Sultan do Moses. Entre nele para concluir.',
      ],
    },
    'g6io-side-pay-the-cellerica-fee': {
      where: 'Qualquer lugar (pelo celular)',
      unlock: 'Lucia, depois das três entregas de “Subindo na Cellerarquia”; espere a ligação da Andy.',
      reward: 'Nenhuma direta; a Andy devolve os US$ 5.000 ao fim de Puxa, prende, passa',
      steps: [
        'Jogando com a Lucia, atenda a ligação da Andy. A missão aparece em Mapa > História, sem marcador.',
        'Tenha US$ 5.000 na conta corrente do BuckMe (a Poupança da família não conta).',
        'No cartão da missão, toque em “Abrir BuckMe” e pague o pedido da Andy.',
        'A missão termina quando o pagamento entra. Depois de um tempo, a Andy convida para “CONCHA!” (Peach!).',
      ],
    },
    'g6io-side-climbing-the-cellerichain': {
      where: 'Casa da Andy em Belville → Waning Sands → Distrito Decor → Ambrosia',
      unlock: 'Lucia, capítulo 3, depois de Mami Knows Best e Car Service: espere a ligação da Andy sobre a casa nova.',
      reward: 'Pure Manifestick e boné da Cellerica',
      steps: [
        'Visite a casa da Andy em Belville.',
        'Entregue o primeiro pacote num quintal em Waning Sands.',
        'Ajude a Andy a gravar um vídeo promocional e leve o segundo pacote à banca da Cellerica no mercado do Distrito Decor.',
        'Pegue o terceiro pacote na garagem da Andy e leve a uma casa em Ambrosia.',
        'Na casa de Ambrosia, um homem suspeito pede o pacote: recuse. Entregar a ele leva a uma perseguição.',
      ],
    },
    'g6io-side-peach': {
      where: 'Complexo da Cellerica e mansão da Cecilia, Belville',
      unlock: 'Depois de pagar a taxa de US$ 5.000, a Andy convida a Lucia.',
      reward: 'Entrada na Cellerica',
      steps: [
        'Vá ao complexo, troque de roupa no vestiário e participe da iniciação.',
        'Na iniciação você escolhe se usa o Manifestick e se apazigua as brigas entre membros. Muda o diálogo, não o resultado.',
        'Dirija com a Andy até a mansão da Cecilia em Belville.',
        'Fale com o Felix, entre e converse com a Cecilia pela chamada de vídeo na TV.',
        'Volte até a Andy do lado de fora para encerrar.',
      ],
    },
    'g6io-side-read-the-label': {
      where: 'Norte de Vice City → depósito de Belville',
      unlock: 'A Cecilia chama a Lucia depois de CONCHA!',
      reward: 'US$ 1.800 pelo BuckMe',
      steps: [
        'Vá ao marcador no norte de Vice City e derrube os dois que vigiam a van roubada.',
        'Entre na van e siga a rota até o depósito de Belville.',
        'Estacione dentro do marcador amarelo.',
      ],
    },
    'g6io-side-puff-puff-pass': {
      where: 'Depósito de Belville → mansão da Cecilia',
      unlock: 'Mensagem da Cecilia depois de Leia o rótulo.',
      reward: 'US$ 10.000, a devolução da taxa de US$ 5.000 e o troféu Road to Rehabilitation',
      steps: [
        'Leve munição e colete: a missão tem tiroteio.',
        'Encontre o Felix e siga-o pelo depósito até o andar de cima, onde está a Andy.',
        'Proteja a Andy, saia do depósito e dirija até a mansão da Cecilia.',
        'Suba, entre no quarto no fim do corredor. A Lucia se recusa a matar a Andy e a luta com a Cecilia começa: vença.',
      ],
    },
    'g6io-side-the-impaler': {
      where: 'Pátio de apreensão da polícia em Ambrosia (Kelly) → túnel de trem ao norte',
      unlock: 'Alguns dias depois de Mall Rats o Billy liga e depois o Wyman manda mensagem: responda ao Wyman.',
      reward: 'Sem dinheiro; libera Heróis locais',
      steps: [
        'Vá ao pátio de apreensão da polícia em Ambrosia e pule a cerca.',
        'Ache o Impaler de polícia preto e branco e cuide dos dois guardas.',
        'Abra o portão da frente por dentro e saia com o carro.',
        'Fuja das três estrelas: o túnel de trem ao norte de Ambrosia ajuda a despistar.',
        'Estacione o Impaler no ponto marcado dentro do túnel. Evite bater muito: o Billy usa o carro na missão seguinte.',
      ],
    },
    'g6io-side-hometown-heroes': {
      where: 'Thrillbilly Mud Club (Kelly) → Ambrosia Raceway → usina de açúcar',
      unlock: 'Termine Roube o Impaler e espere alguns dias do jogo pela mensagem do Billy (“Join Billy on a Job”).',
      reward: 'US$ 10.000 e o troféu The Lone Rider',
      steps: [
        'Vá ao Thrillbilly Mud Club. Se chegar só com um dos dois, o outro entra na cena de abertura.',
        'Siga os motoqueiros até o autódromo no carro de polícia preparado pelo Billy, entre na pista pelo morro e jogue os outros corredores para fora até o controle passar para a Lucia.',
        'Com a Lucia, vá de moto atrás do Billy, deixe as motos do lado de fora e entre no escritório da pista a pé. O cofre já está aberto: esvazie enquanto o Billy pega o troféu.',
        'Na volta, o The Final Chapter faz uma emboscada: derrube os atiradores, suba na moto e proteja o Billy, inclusive quando ele para para ajudar alguém da equipe.',
        'De volta ao Jason, leve o carro de polícia até a usina de açúcar, lute escada acima até achar a Lucia e saiam atirando, mantendo o Billy e a parceira vivos.',
        'Pegue qualquer veículo e se afaste da usina. Longe o bastante, a cena final roda e você fica com sua parte.',
      ],
    },
    'g6io-side-dunks-robbery-tips': {
      where: 'Scattered Pines e Lost Vista (Port Gellhorn) e o posto 24/7 a nordeste de Emerald Springs',
      unlock: 'Depois de Slam Dunk, atenda a ligação do Dunk. As dicas ficam em Mapa > Roubos > Dicas de roubo do Dunk.',
      reward: 'O valor do que você vender ao Dunk',
      steps: [
        'Abra Mapa > Roubos > Dicas de roubo do Dunk e escolha um alvo; leia o cartão do mapa, que diz o que procurar.',
        'Scattered Pines (ao sul de Port Gellhorn): o esconderijo está no trailer branco na borda do conjunto. Pegue o cristal lá dentro.',
        'Lost Vista (um pouco a oeste de Port Gellhorn): entre no prédio branco ao lado do trailer verde e pegue os cristais.',
        'Leve a bolsa ao trailer do Dunk, no meio de Port Gellhorn, e venda. O ponto de entrega é o mesmo para os três.',
        'O posto 24/7 (ao sul de Ambrosia, a nordeste de Emerald Springs) só aparece depois dos dois trailers: entre no depósito e no escritório, onde há traficantes esperando. Pegue os cristais e abra o cofre.',
        'Volte ao Dunk para vender a última leva e fechar a missão.',
      ],
    },
    'g6io-side-quit-your-job-sell-your-house': {
      where: 'Peacock Bay Condominiums → estádio de Catalan Key → centro médico Brooks',
      unlock: 'Depois de “À prova de pneu”, espere o contato do Papa Audacity. Precisa estar com Jason e Lucia juntos (marque um encontro se estiverem separados).',
      reward: 'Picape AudaCity Sandking (guardar ou vender por mais de US$ 10.000)',
      steps: [
        'Leve os dois aos Peacock Bay Condominiums, atravesse o saguão e suba de elevador ao terraço para ouvir o plano.',
        'Com o Jason, pilote o helicóptero até o anel rosa bem acima do estádio de tênis de Catalan Key. Se o objetivo não atualizar, suba mais.',
        'Com a Lucia, salte e aterrisse de paraquedas dentro do estádio.',
        'Quando o Papa subir no toldo roxo, desça ao nível da rua para vê-lo de baixo.',
        'Pegue o Papa Audacity, carregue-o até a picape e dirija até o centro médico marcado, despistando a polícia.',
      ],
    },
    'g6io-side-catching-a-whale': {
      where: 'Sundown Airfield, Waning Sands (Leonard) → Vice City',
      unlock: 'Termine as 7 acrobacias da AudaCity (5 saltos de moto + Downtown + VCIA) e espere o chamado do Papa Audacity.',
      reward: 'Sem dinheiro; cerca de um dia depois chega o convite para a festa de lançamento (AudaCity)',
      steps: [
        'Vá ao Sundown Airfield e entre no avião com o Papa Audacity.',
        'Voe pelos pontos na ordem, esperando o objetivo atualizar antes do próximo: contorne o campo de golfe Leaf Links; vá à área marcada no porto, onde ele pede manobras; dê a volta em Tequesta Retreat; fique perto do fórum central de Vice City até registrar; contorne o navio de cruzeiro no porto; vá à ponta sul de Ocean Beach.',
        'Da ponta sul de Ocean Beach, voe para o norte rente à praia (para o sul não conta), mantendo o avião estável enquanto ele se equilibra na asa. Suba quando pedir.',
        'O Papa assume o manche e passa perto de um iate no porto: salte quando mandar, abra o paraquedas e vá em direção ao barco. Chegando perto, a cena final roda.',
      ],
    },
    'g6io-side-trial-by-tire': {
      where: 'Estacionamento de La Perle',
      unlock: 'Alguns dias depois de The Unknown Stuntman. Use o mesmo personagem da primeira missão.',
      reward: 'Não divulgada; libera Largue seu emprego, venda sua casa',
      steps: [
        'Vá a La Perle e fale com o engenheiro da AudaCity no estacionamento.',
        'Faça o percurso de moto de terra no andar de baixo, desviando das pilhas de caixas rosa.',
        'No terraço, passe de x50 no multiplicador de acrobacias em pouco mais de um minuto usando as rampas grandes do meio.',
        'Pule do terraço na água, nade até o engenheiro e ouça a ligação do Papa Audacity.',
      ],
    },
    'g6io-side-the-audacity': {
      where: 'Neo Paloma Apartments, Tequesta',
      unlock: 'Cerca de um dia do jogo depois de Como fisgar uma baleia o Papa convida para a festa.',
      reward: 'Até US$ 25.250, se vender a moeda na hora certa',
      steps: [
        'Salve manualmente antes: é a única chance de vender a DacityCoin.',
        'Entre no prédio, aproxime-se dos engenheiros no elevador e siga um deles para dentro. Abra o app AudaCity: seu saldo de fundador é 5.000 DCTY.',
        'Assista à apresentação de lançamento e siga o engenheiro para trás do palco.',
        'Encontre o Papa Audacity e faça o passeio de helicóptero.',
        'No terraço, espere o aviso de que a DCTY chegou a US$ 5,05. ANTES de subir na moto, abra o app e venda tudo (5.000 × 5,05 = US$ 25.250). Vender no elevador dá menos (a US$ 4,47); deixar para depois da acrobacia final rende zero.',
        'Espere o dinheiro cair, faça a acrobacia final pulando na piscina do terraço do hotel em frente, fuja da polícia e ligue para o Papa.',
      ],
    },
    'g6io-side-randys-wish-list': {
      where: 'Leonida Auto World (showroom do Randy), Balsero; carros por toda Vice City',
      unlock: 'Capítulo 3, depois de Clonin’ Keys, Makin’ Gs. Lista em Mapa > Roubos > Lista de desejos do Randy.',
      reward: 'Pagamento por carro + bônus de estado de até US$ 10.000',
      steps: [
        'Abra cada carro em “Lista de desejos do Randy” no app: lá estão os pontos onde ele aparece.',
        'Bons lugares para procurar: Status Auto Imports (Bayside), o bar Ocean View Poolside, as concessionárias do Lado Sul e Capri / Rialto Islands. Ligue para o Randy ou fale com ele no showroom para pedir dica.',
        'Carros sem chave precisam do Key Cloner. Os de rastreador avançado chamam a polícia se ficarem parados: não pare no caminho.',
        'Para garantir o bônus de estado, conserte o carro no posto ao norte do showroom antes de entregar.',
        'Entregue no showroom. Com a lista avançando, o Randy libera Dale Mamba, Thrax da mansão e Dia de entrega.',
      ],
    },
    'g6io-side-dale-mamba': {
      where: 'Mansão vigiada em Leaf Links',
      unlock: 'O Randy chama depois de você avançar na lista de desejos.',
      reward: 'US$ 12.110 + bônus; libera o registro de carros com rastreador avançado',
      steps: [
        'Vá à mansão de Leaf Links. Ela tem seguranças.',
        'Pegue a chave do Declasse ’64 Mamba GT na mesa da sala de estar.',
        'Saia com o Mamba sem bater muito e entregue ao Randy.',
      ],
    },
    'g6io-side-mansion-thrax': {
      where: 'Dalton Island Club (balsa saindo de Waxman Island)',
      unlock: 'Depois da lista e do Mamba, o Randy chama sobre o Truffade Thrax.',
      reward: 'Pagamento do carro; libera Dia de entrega',
      steps: [
        'Pegue a balsa em Waxman Island até Dalton Island.',
        'Roube o Truffade Thrax no Dalton Island Club.',
        'Leve-o à garagem que o Randy marcar.',
      ],
    },
    'g6io-side-delivery-day': {
      where: 'Leonida Auto World → porto de Millport',
      unlock: 'Depois do Thrax. Precisa estar com Jason e Lucia juntos.',
      reward: 'US$ 25.000 e o troféu Supply & Demand',
      steps: [
        'Vá ao Leonida Auto World com os dois e fale com o Randy.',
        'Escolha se leva o Mamba ou o Thrax.',
        'Escolte o Randy em direção a Millport, defendendo dos ataques das gangues no caminho.',
        'Chegue ao porto para concluir.',
      ],
    },
    'g6io-side-collect-the-tempesta': {
      where: 'Garagem marcada em Balsero',
      unlock: 'O Randy manda mensagem pouco depois de Dia de entrega.',
      reward: 'O Pegassi Tempesta que você roubou para o Raul + a garagem Domestic Timbers (1 vaga)',
      steps: [
        'Vá à garagem marcada em Balsero.',
        'Pegue o Tempesta. Ele já fica registrado em seu nome.',
        'A garagem Domestic Timbers passa a ser sua. Se preferir dinheiro, o carro vende por cerca de US$ 27.150 em bom estado.',
      ],
    },
    'g6io-side-take-out-kitty-litter': {
      where: 'Laboratórios espalhados por Vice City',
      unlock: 'Depois da missão de história Here, Kitty Kitty (capítulo 3); o primeiro laboratório é marcado em seguida.',
      reward: 'US$ 2.000 a 2.500 por laboratório, pelo BuckMe',
      steps: [
        'Cada laboratório aparece como área de busca roxa. Procure o prédio soltando fumaça rosa (e o desenho de gato na fachada). Também dá para pedir pistas ao Tyrone ou ao Dook.',
        'Em alguns, é preciso conversar com a pessoa certa por perto para achar a entrada; o de Balsero tem porta com código.',
        'Entre e destrua o equipamento: atire nos botijões ou galões lá dentro, ou jogue um molotov pela porta.',
        'O pagamento cai no BuckMe e o contador da missão sobe. Laboratórios destruídos continuam queimados; dá para terminar depois da história.',
        'Quando tiver destruído laboratórios e informação suficientes, abre “Gira essa”. A lista completa está em “Laboratórios Kitty Litter” no app.',
      ],
    },
    'g6io-side-spin-on-this': {
      where: 'Lanchonete perto de Grayson (Lummox) → motel',
      unlock: 'Depois de destruir laboratórios suficientes. Só Jason.',
      reward: 'US$ 10.000 e o troféu Spin On This!',
      steps: [
        'Vá à lanchonete perto de Grayson, onde o Tyrone e o Dook entregam o carro.',
        'Dirija até o motel marcado.',
        'Passe pelo guarda da porta verde e pegue a chave do alçapão no corpo do recepcionista.',
        'Abra o alçapão, limpe os cômodos e plante explosivos nos dois tanques.',
        'Junte-se ao Tyrone no cano, persiga o Rocky do lado de fora e derrube-o.',
        'Volte à lanchonete para encerrar.',
      ],
    },
    'g6io-side-steal-the-gold-blammer': {
      where: 'Rockridge: Vice City Gun & Pawn, Dorado Pawn, Emilio’s Auto Center ou La Madre Cafeteria',
      unlock: 'Termine os roubos de agências de empréstimo do Yasmani pelo menos uma vez, volte à loja dele em Little Cuba e peça outra dica. Faça antes de That’s Where the Money Is…, senão o Yasmani pode pular direto para o carro-forte.',
      reward: 'US$ 15.000',
      steps: [
        'O colar fica numa das quatro lojas, e o lugar é sorteado (pode mudar ao recarregar). Vá passando por elas até achar e pare.',
        'Roube em silêncio: se a polícia chegar, as próximas lojas ficam bem mais difíceis.',
        'Dorado Pawn: entre pela porta da garagem dos fundos, renda os funcionários, desative o alarme e destrua a gravação. O colar pode estar no cofre da frente.',
        'Emilio’s Auto Center: entre pelas portas da garagem, passe pela porta “Só funcionários” e desative o sistema. Pode estar numa caixa trancada à direita.',
        'La Madre Cafeteria: não tem câmera nem alarme. Tire clientes e funcionários e olhe a caixinha perto do caixa.',
        'Vice City Gun & Pawn: a mais difícil, os funcionários andam armados. Use arma com silenciador. Pode estar numa caixa trancada na mesa do escritório dos fundos.',
        'Leve o colar ao Yasmani em Little Cuba e venda.',
      ],
    },
    'g6io-side-yasmanis-atm-jobs': {
      where: 'Megamart, Merlin’s Palace Casino e posto Xero Gas',
      unlock: 'Depois dos roubos de joias do Yasmani e de Credit Check; espere a ligação e a mensagem dele.',
      reward: 'Cerca de US$ 30.000–40.000 pelos três, conforme a oferta do Yasmani',
      steps: [
        'Pegue a picape Declasse ’86 Rancher com guincho atrás da loja do Yasmani em Little Cuba: pelo beco lateral do restaurante, vire à esquerda e pule o muro do quintal. (Serve também qualquer carro com guincho de uma oficina.)',
        'A primeira dica, grátis, marca três caixas eletrônicos externos: Megamart, Merlin’s Palace Casino e Xero Gas. Eles ficam disponíveis por um dia do jogo. Só valem os externos que dá para arrancar, não os de dentro das lojas.',
        'No caixa marcado, siga os comandos do guincho para arrancá-lo da parede.',
        'Leve-o a um lugar seguro, abra os compartimentos e pegue as notas marcadas.',
        'Despiste a polícia e venda as notas na loja do Yasmani (interação “Vender”). Notas marcadas só viram dinheiro quando vendidas.',
        'Comprar a próxima dica dele libera os roubos de agências de empréstimo.',
      ],
    },
    'g6io-side-yasmanis-payday-loans-jobs': {
      where: 'Agências de empréstimo do Lado Sul e de Rockridge (as dicas mais comuns)',
      unlock: 'Depois dos roubos de joias e de Credit Check (capítulo 3); compre a dica do Yasmani.',
      reward: 'Notas marcadas: cada agência vale de US$ 5.000 a 15.000 antes da receptação',
      steps: [
        'Pague a dica ao Yasmani. Ele manda duas agências, normalmente Lado Sul e Rockridge.',
        'Em cada uma, aponte a arma para o atendente e ameace (Quadrado/X); pegue as notas marcadas no balcão (Triângulo/Y).',
        'Esvazie também o cofre da sala dos fundos.',
        'Fuja e perca o nível de procurado por completo antes de ir para a próxima.',
        'Venda as notas na loja do Yasmani. São 7 agências no jogo, e os 100% pedem todas: veja “Empréstimos rápidos” no app.',
      ],
    },
    'g6io-side-tail-the-security-van': {
      where: 'Rota dos carros-fortes em Vice City (no mapa: “Siga outro carro-forte”)',
      unlock: 'Depois de That’s Where the Money Is…, visite ou ligue para o Yasmani e pague US$ 10.000 pela dica do carro-forte.',
      reward: 'Notas marcadas do cofre-forte, normalmente cerca de US$ 100.000',
      steps: [
        'Espere o carro-forte (verde e branco, da Gruppe 6) aparecer no ponto da dica.',
        'Siga de longe, sem perder de vista nas curvas, até ele parar em frente a um banco.',
        'Entre atrás do guarda enquanto ele abre o cofre-forte, que fica depois da mesa, atrás da porta.',
        'Ponha o disfarce, renda o banco e encha a bolsa de notas marcadas. Se ficar cheio, passe bolsas para o parceiro (direcional para a direita + Bolinha/B).',
        'Saia, perca a polícia e venda as notas ao Yasmani. Cada cofre-forte conta para os 100% e cinco dão o troféu Maximum Withdrawal.',
      ],
    },
    'g6io-side-petes-deliveries-southpoint-airfield': {
      where: 'Southpoint Airfield, Grassrivers (condado de Mariana)',
      unlock: 'Depois de “A última milha: palpitando”, espere a ligação do Pete. Ele marca esta e a de Avery Allen ao mesmo tempo, em qualquer ordem. Só Jason.',
      reward: 'US$ 20.000 pelo BuckMe, se cumprir o prazo',
      steps: [
        'Entre no avião estacionado na frente do hangar do Pete em Grassrivers.',
        'Decole (respeite o limite de altitude) e aterrisse no campo do fornecedor. Há um tiroteio rolando: só pegue a bolsa a pé e volte rápido para o avião.',
        'Despiste a polícia, se vier, e entregue os 7 pacotes no condado de Mariana antes das 20h. Reduza a velocidade antes de cada ponto para o parceiro acertar o lançamento.',
        'Estacione de novo na frente do hangar de Southpoint.',
      ],
    },
    'g6io-side-petes-deliveries-avery-allen-e-co': {
      where: 'Hangar da Avery Allen & Co. Aviation Services, norte do condado de Kelly',
      unlock: 'Mesma ligação que libera a de Southpoint. Só Jason.',
      reward: 'US$ 20.000 pelo BuckMe, se cumprir o prazo',
      steps: [
        'Vá ao hangar da Avery Allen & Co. e entre no hidroavião.',
        'Pouse na água perto do barco do fornecedor e fique a bordo durante a troca.',
        'Antes de decolar, olhe o mapa: os círculos vermelhos são áreas proibidas que dão nível de procurado e custam tempo. Planeje a rota em volta deles.',
        'Entregue os 7 pacotes antes das 14h e volte à pista de grama da Avery Allen & Co.',
      ],
    },
    'g6io-side-the-last-mile-passing-the-torch': {
      where: 'Sundown Private Airfield, condado de Leonard',
      unlock: 'Mensagem do Pete sobre o hangar 3 (por volta de Pool Day), jogando com o Jason.',
      reward: 'Libera as entregas do Pete; pegue o fuzil KZ-59 dele',
      steps: [
        'Vá ao Sundown Private Airfield como Jason.',
        'Na sala dos fundos do hangar, pegue o fuzil KZ-59 do Pete em cima da mesa.',
        'Recupere o avião do Pete e siga os objetivos até ele ligar de novo.',
      ],
    },
    'g6io-side-the-last-mile-backseat-pilot': {
      where: 'Wild Hog Airfield, condado de Kelly',
      unlock: 'Depois de “Passando o bastão”.',
      reward: 'US$ 12.000',
      steps: [
        'Vá ao Wild Hog Airfield e entre no avião.',
        'Pouse na água perto do fornecedor em Leonida Bay para pegar a carga.',
        'Faça as 7 entregas em até 2 horas do jogo, reduzindo antes de cada ponto.',
        'Estacione dentro do hangar original do Wild Hog.',
      ],
    },
    'g6io-side-deliver-packages': {
      title: 'Entregue os pacotes (Over and Out)',
      where: 'Sundown Private Airfield, condado de Leonard',
      unlock: 'Alguns dias do jogo depois das duas entregas do Pete.',
      reward: 'US$ 20.000; fecha o arco do Pete',
      steps: [
        'Vá ao Sundown Private Airfield.',
        'Pouse perto do fornecedor na fazenda para pegar a carga.',
        'Entregue os 7 pacotes antes das 8h.',
        'Volte ao Sundown Private Airfield. O Jason manda mensagem para a Lucia dizendo que o Pete se aposentou.',
      ],
    },
    'g6io-side-brets-target-decks': {
      where: 'Killtelligence Provisions (entrega) e áreas de caça roxas no mapa',
      unlock: 'Termine Veteranos de caça (capítulo 2). Só Jason. O Bret manda um baralho por vez.',
      reward: 'Dinheiro por baralho, armas (Wortham W-22 no 1º), roupas de caça e, no 15º, a picape Rebel do Bret',
      steps: [
        'O baralho ativo aparece em Mapa > Atividades > Target Deck, com as áreas de busca em roxo. Os 15 estão em “Listas de alvos do Bret” no app, cada um com os animais pedidos.',
        'Antes de atirar, observe o animal: o Bret só aceita em estado Bom ou Perfeito. Use a arma indicada para o tamanho (SM-69 para cervo, javali e jacaré; W-22 para os médios) e mire nos pontos vitais.',
        'Leve as carcaças até a Killtelligence Provisions, ou ligue para o Bret buscar.',
        'Os três últimos baralhos pedem animais únicos (pantera, coiote e raposa branca). Caçar um deles dá o troféu Fair Game.',
        'Se um animal perfeito não contar depois de entregar, salve e recarregue: costuma resolver.',
      ],
    },
  };

  /* =================== História =================== */
  const H = {
    'g6io-main-deposit-cash-into-buckme': {
      where: 'Qualquer caixa eletrônico (o mais perto: em frente à Chuck’s Tackle & Shot, Key Lento)',
      unlock: 'Logo depois de Buck Me (abrir a conta), capítulo 1. Não tem marcador no mapa.',
      steps: [
        'Abra o celular (direcional para cima) e entre no app BuckMe.',
        'Use o “Localizador de caixas” para marcar o caixa eletrônico mais próximo.',
        'Vá até o caixa, interaja e escolha Depositar.',
        'O dinheiro do bolso vai para a conta corrente e a missão termina. Depois você pode sacar no mesmo caixa.',
      ],
    },
    'g6io-main-save-for-the-future': {
      where: 'App BuckMe (qualquer lugar)',
      unlock: 'Junto com Deposite dinheiro no BuckMe, no capítulo 1.',
      reward: 'Limites maiores na conta corrente e vantagens do BuckMe a cada meta',
      steps: [
        'Deposite dinheiro num caixa eletrônico (o dinheiro do bolso não vai direto para a poupança).',
        'No BuckMe, transfira da conta corrente para a Poupança da família (opção “Buck Yourself”).',
        'A primeira meta é US$ 5.000. Depois o cartão continua com metas maiores, até US$ 2.000.000, e a poupança rende juros.',
        'Atenção: o que vai para a poupança não sai mais. Por outro lado, o fim do capítulo 1 zera o seu dinheiro, mas não a poupança.',
      ],
    },
    'g6io-main-building-a-life': {
      where: 'Casa do Jason, Key Lento',
      unlock: 'Começa sozinha depois de Clear Skies, quando o Donnie deixa você em casa.',
      steps: [
        'Entre em casa: a Lucia está no chão com a mesa de centro desmontada.',
        'Ajude a montar a mesa seguindo os comandos. Se o jogo pedir para tirar os parafusos depois de apertar, é isso mesmo: faz parte.',
        'Termine a montagem e assista à cena para seguir no capítulo 1.',
      ],
    },
    'g6io-main-play-nurse': {
      where: 'Starlet Motel, quarto 06, Port Gellhorn',
      unlock: 'Depois de What’s in the Bag? (capítulo 2), jogando com a Lucia. No mapa aparece como “Cuide do Jason”.',
      steps: [
        'É uma missão que corre em segundo plano durante o capítulo 2: volte ao quarto 06 do Starlet Motel para ver o Jason quando o jogo pedir.',
        'Escolha “Ver o Jason” no mapa, pegue um carro e vá até o quarto 06.',
        'Depois da cena, o Dunk liga e novos cartões de história aparecem.',
        'Ela só termina sozinha depois de Breakfast Run.',
      ],
    },
    'g6io-main-overnight-charges': {
      where: 'Recepção do Starlet Motel, Port Gellhorn',
      unlock: 'Depois de What’s in the Bag?',
      steps: [
        'Saia do quarto 06 e vá à recepção, à esquerda. A Linda cobra o quarto (US$ 900).',
        'Sem dinheiro para pagar, a Lucia deixa o colar como garantia (se o Jason deu um colar a ela no capítulo 1).',
        'Antes de sair, olhe o mapa pendurado na recepção: ele revela o mapa de Port Gellhorn. Há também um item colecionável no escritório.',
        'Dica: fale com a Linda antes de fazer as compras para o quarto; a ordem dessas tarefas muda o valor do aluguel.',
      ],
    },
    'g6io-main-behind-on-payments': {
      where: 'Recepção do Starlet Motel, Port Gellhorn',
      unlock: 'Depois de Cobranças adicionais. Só a Lucia.',
      reward: 'O colar da Lucia de volta',
      steps: [
        'Junte o valor do aluguel: US$ 900. Se demorar, a Linda aumenta (pode chegar a US$ 1.080 ou US$ 1.500 com a multa).',
        'A Linda só aceita dinheiro vivo. Se estiver no BuckMe, saque no caixa eletrônico da própria recepção.',
        'Fale com a Linda e escolha Pagar aluguel.',
      ],
    },
    'g6io-main-new-look': {
      where: 'Pearl House Hair Salon, sul de Port Gellhorn',
      unlock: 'Depois de Girl’s Trip (capítulo 2). Lucia.',
      steps: [
        'Vá ao Pearl House Hair Salon.',
        'Fale com a atendente.',
        'Compre qualquer penteado. O mais barato confirmado é o Wavy Ponytail, por US$ 52. A compra já conclui a missão.',
        'Depois disso, salões de beleza ficam liberados para mudar o visual quando quiser.',
      ],
    },
    'g6io-main-how-do-i-look': {
      where: 'Bargain World, sul de Port Gellhorn',
      unlock: 'Depois de Girl’s Trip (capítulo 2). Lucia.',
      steps: [
        'A Lucia só tem roupas gastas e manchadas: vá comprar outras. A Bargain World, no sul da cidade, é a opção barata.',
        'Compre uma peça de cima E uma de baixo (calça ou short). Duas peças de cima não contam.',
        'Se faltar dinheiro, assalte uma loja ou alguém na rua e volte.',
        'Dá para fazer junto com Novo visual: o salão fica perto.',
      ],
    },
    'g6io-main-got-pills': {
      where: 'Starlet Motel, quarto 10',
      unlock: 'Depois de Just Moved In, no capítulo 2. Lucia.',
      steps: [
        'Pergunte pelo motel quem tem analgésico para o Jason. O vizinho Zach diz que a Vicki, do quarto 10, pode ajudar.',
        'Vá ao quarto 10 (a placa com o número e as estrelas ficam à direita da porta) e bata.',
        'Bater na porta já começa Girl’s Trip.',
      ],
    },
    'g6io-main-prepare-for-vice-city': {
      where: 'Qualquer lugar (meta do capítulo 2)',
      unlock: 'Depois de Coffee Break.',
      steps: [
        'É uma meta de dinheiro: tenha pelo menos US$ 15.000 no BuckMe. O cartão só conta o saldo do BuckMe, não o dinheiro do bolso: deposite.',
        'Formas de juntar: o pagamento da Vicki (Rob Vicki’s Boss), Hit Avery Pawn, Hit Kingpin Bowling, Thrillbillies, Twist Wrist, Smash, Grab, carros para o Moses e assaltos a lojas.',
        'Termine também as outras missões principais do capítulo 2 que estiverem abertas.',
        'Com o dinheiro e as missões em dia, espere a mensagem do Cal: o marcador “Mudar para Vice City” aparece no quarto do motel e abre Checking Out.',
      ],
    },
    'g6io-main-send-money-to-lorena': {
      where: 'App BuckMe (qualquer lugar)',
      unlock: 'Capítulo 3. Lucia.',
      steps: [
        'A tia da Lucia, Lorena, está apertada depois que o marido perdeu o emprego.',
        'Abra o BuckMe e mande US$ 5.000 da conta corrente para a Lorena.',
        'A missão termina na hora.',
      ],
    },
    'g6io-main-send-more-money-to-lorena': {
      where: 'App BuckMe (qualquer lugar)',
      unlock: 'Algum tempo depois de Mande dinheiro para a Lorena.',
      steps: [
        'Abra o BuckMe e mande mais US$ 5.000 para a Lorena.',
        'A missão termina na hora. Mais tarde ela liga dizendo que o banco desconfiou das transferências e pede para não mandar mais.',
      ],
    },
    'g6io-main-yasmanis-jewelry-jobs': {
      where: 'Casa de Empeño (Ocean Beach), Richardson Jewelry (Downtown) e Donovan Banks & Co. (Peacock Bay)',
      unlock: 'Capítulo 3, depois de Boobie Time: o Yasmani liga e a missão aparece em História.',
      reward: 'US$ 20.000 pelas três peças + a Snap Gun',
      steps: [
        'O Yasmani compra mercadoria na tabacaria Tropik Haze, em Little Cuba, atrás da porta “Só funcionários”.',
        'Comece pela Casa de Empeño (Ocean Beach): não tem porta dos fundos e é a mais barulhenta. Cofre 1680, peça: corrente Buffalo Skull (vende por US$ 6.300).',
        'Venda a corrente ao Yasmani para ganhar a Snap Gun, que abre portas trancadas sem disparar alarme.',
        'Richardson Jewelry (Downtown): entre pelos fundos com a Snap Gun, desative alarme e câmeras, destrua a gravação. Cofre 6815, peça: anel de diamante (US$ 9.000).',
        'Donovan Banks & Co. (Peacock Bay): mesmo método. Cofre 0104 (digite o zero), peça: colar de ametista (US$ 4.700).',
        'Venda o anel e o colar ao Yasmani para encerrar. Joias extras das vitrines também vendem com ele.',
      ],
    },
    'g6io-main-clonin-keys-makin-gs': {
      where: 'Garagem murada do Hathaway Apartments, Ocean Beach → Leonida Auto World',
      unlock: 'Depois de Crosstown Traffic (capítulo 3), o Randy liga. Jason e Lucia juntos.',
      reward: 'US$ 21.250 + bônus de US$ 10.000 em bom estado; libera o Key Cloner e a lista de desejos do Randy',
      steps: [
        'Vá ao Hathaway Apartments em Ocean Beach e pule o muro do estacionamento. A ligação do Randy explica o Key Cloner.',
        'Abra o celular e instale o Key Cloner.',
        'Procure o Granforma Zorrusso vermelho no lado leste do estacionamento e clone a chave.',
        'Dirija até o showroom do Randy sem parar: com o carro devagar, o medidor do rastreador avançado enche e chama a polícia. Evite bater para não perder o bônus.',
        'Siga o Randy até o painel dele. A lista de desejos aparece em Mapa > Roubos.',
      ],
    },
    'g6io-main-heist-planning': {
      where: 'Lista de História (sem marcador)',
      unlock: 'Depois de Sinfrontera National Bank e Security Expert (capítulo 3).',
      steps: [
        'É um cartão que acompanha os preparativos do Raul para The Cartel Heist; não existe um marcador com esse nome.',
        'Abra a lista de História e faça os trabalhos de preparação que aparecerem nela.',
        'Se ele continuar aberto depois de uma preparação, confira as outras entradas da lista antes de achar que a sua não contou.',
        'Com tudo pronto, The Cartel Heist abre.',
      ],
    },
    'g6io-main-pool-day': {
      where: 'Y Hotel, Washington Beach (Vice Beach)',
      unlock: 'Começa sozinha depois de Another Life, quando o jogo volta para o Jason.',
      steps: [
        'No quarto do Y Hotel, vá à varanda falar com a Lucia e aceite ir à piscina.',
        'Depois que se acomodarem na cabana, passe pela piscina pela direita até o bar e peça um Tequila Sunrise para ela.',
        'Entregue a bebida e observe com ela os três grupos de hóspedes que ela aponta.',
        'O Eddie Acosta aparece com um convite para festa. Responda como quiser: a missão opcional da festa entra no mapa de qualquer jeito.',
        'Siga a Lucia até a praia. Depois a Valentina liga e as próximas missões aparecem.',
      ],
    },
    'g6io-main-tie-up-loose-ends': {
      where: 'Qualquer lugar (etapa de espera)',
      unlock: 'Depois de VCIA Takedown (capítulo 4).',
      steps: [
        'É uma espera: o único objetivo é aguardar a mensagem do Raul sobre o leilão do HD.',
        'Aproveite para fazer atividades e juntar dinheiro. É a hora de That’s Where the Money Is…, das entregas do Pete e dos perdíveis do capítulo 4.',
        'Quando chegar a mensagem, vem Call Valentina Back e depois Sunset. Pegar o bilhete na recepção do Y Hotel inicia Sunset e fecha o capítulo: salve antes.',
      ],
    },
    'g6io-main-honest-abe': {
      where: 'Escritório do Abe, Downtown',
      unlock: 'Capítulo 5, logo depois de sair da cobertura do Giorgio.',
      steps: [
        'Vá ao escritório do Abe Gonzalez em Downtown.',
        'Negocie o novo acordo com ele.',
        'Na sequência aparecem Assuntos pendentes e a segunda taxa do Abe (US$ 150.000).',
      ],
    },
    'g6io-main-unfinished-business': {
      where: 'Lista de História; depois, escritório do Abe (Lucretia Law Group)',
      unlock: 'Depois de Abe honesto (capítulo 5).',
      steps: [
        'Use o tempo para resolver pendências: é a última janela de jogo livre antes do final.',
        'Pague a segunda taxa do Abe: US$ 150.000 para a Lucretia Law Group pelo BuckMe (a Poupança da família não conta).',
        'Termine o que ainda quiser fazer e confira a lista de perdíveis do app.',
        'Volte ao escritório do Abe. O jogo avisa antes do final: “Adiar” devolve o jogo livre; “Prosseguir” começa Protective Custody.',
      ],
    },
  };

  /* =================== Outras missões incompletas =================== */
  const O = {
    e0113: {
      title: 'Engarrafado (Bumper to Bumper)',
      unlock: 'Alguns dias depois da primeira corrida de rua, o Yago chama o Jason ao El Rincón Notorio, em Little Cuba.',
      reward: 'US$ 500; o Yago paga os upgrades',
      steps: [
        'Vá ao El Rincón Notorio em Little Cuba. Se o marcador tiver cadeado, durma até a tarde ou a noite e tente de novo.',
        'Leve o carro do Yago à oficina de modificação e compre a preparação Custom Street Racing e o Nitro.',
        'Corra com o Yago e depois perca o nível de procurado.',
        'Termine a conversa no encontro de rua do norte de Vice City.',
        'Fique de olho: alguns dias depois vem “Corrida contra o Yago” (Freeway Run), que tem tempo limitado e pode sumir.',
      ],
    },
    e0116: {
      title: 'Mano a mano (Brother to Brother)',
      unlock: 'Depois da mensagem do Yago, bata na porta dos fundos do El Rincón Notorio (se não der para interagir, tente à tarde).',
      reward: 'O Elegy do Yago e notas marcadas (cerca de US$ 9.000 com o Yasmani)',
      steps: [
        'Leve o Elegy do Yago até a feira Tisha-Wocka.',
        'Siga o Manuel até o encontro com os Irmãos Guardia e sobreviva ao tiroteio.',
        'Pegue a bolsa de notas marcadas que o traficante deixa cair, volte ao carro e proteja o Yago.',
        'Siga o Yago na fuga. Ele capota: vá até o carro.',
        'Escolha Salvar ou Deixar o Yago. Ele morre de qualquer jeito; salvar mantém a ficha criminal limpa, deixar dá ao Jason a marca de Impiedoso. Nos dois casos você fica com o Elegy e as notas.',
        'Registre o Elegy num Pay ’n’ Spray (US$ 4.250) ou venda (até US$ 10.000).',
      ],
    },
    e0121: {
      title: 'Ligação a cobrar da prisão (Shayna)',
      where: 'Presídio ao norte de Hamlet → casa do Raph, Lado Sul',
      unlock: 'Lucia, depois de Lawyer Up (fim do capítulo 3 / começo do 4): rode perto de Hamlet e espere a ligação. Tem tempo limitado (ampulheta).',
      reward: 'Até US$ 6.500',
      steps: [
        'Atenda a Shayna e vá logo ao presídio ao norte de Hamlet, perto do Boone Speedway: se o pedido expirar, a missão some.',
        'Pegue a Shayna e leve-a à casa do namorado, Raph, no Lado Sul.',
        'Entre na casa. Depois da discussão, três membros de gangue entram e atiram no Raph: você decide como reagir.',
        'Pegue as duas bolsas, divida com a Shayna e volte ao carro.',
        'Saia rápido da área para a polícia não ver você e a missão termina.',
      ],
    },
    e0112: {
      unlock: 'Termine Collect Chemicals for Kyle e espere a mensagem dele (pode vir só no meio do capítulo 3).',
      reward: 'US$ 5.000 só se ajudar a polícia',
      steps: [
        'Responda à mensagem do Kyle (“Hang on buddy” ou “You alright man?”) e volte à McKittrick Farm.',
        'A fazenda está cercada pela Mutandis. Converse com os guardas para passar e vista o traje de proteção.',
        'Procure o Kyle dentro do círculo de busca e vá até o celeiro.',
        'Escolha o lado: ficar escondido enquanto o Kyle enfrenta a polícia (ele sobrevive e pode aparecer de novo no laboratório Farm Fix) ou ajudar a polícia e matar o Kyle (o agente da Mutandis manda US$ 5.000).',
        'Os dois finais fecham o arco e contam para Estranhos e Malucos.',
      ],
    },
    e0109: {
      reward: 'US$ 500 e o rifle Killtelligence SM-69',
      steps: [
        'Depois de Coffee Break, jogue com o Jason sozinho e espere o convite do Bret.',
        'Encontre o Bret na Killtelligence Provisions e vá com ele para a mata.',
        'Siga o rastro do cervo com o Focus e use o SM-69 que ele entrega, mirando nos pontos vitais para manter a carcaça perfeita.',
        'Descarregue o cervo e leve-o para a área de processamento.',
        'Depois disso o Bret começa a mandar os baralhos de alvos.',
      ],
    },
  };

  /* =================== Contatos =================== */
  const C = {
    e0401: {
      where: 'Tropik Haze, Little Cuba',
      unlock: 'Depois de Boobie Time (capítulo 3)',
      steps: [
        'Roubos de joias do Yasmani: três joalherias com códigos de cofre; rende US$ 20.000 e a Snap Gun.',
        'Roubos de caixas eletrônicos: arranque três caixas externos com um carro de guincho.',
        'Roubos de agências de empréstimo: duas agências pagas em notas marcadas.',
        'Roube o Estrondo Dourado: o colar escondido numa de quatro lojas de Rockridge (US$ 15.000). Faça antes de That’s Where the Money Is…',
        'Roubos de bancos e That’s Where the Money Is…: o primeiro cofre-forte, seguindo o carro-forte desde o Café Orquídea.',
        'Siga o carro-forte: dica de US$ 10.000 que leva a cofres-fortes de cerca de US$ 100.000.',
        'Em todas, as notas marcadas só viram dinheiro quando vendidas a ele. Abra cada uma no app para o passo a passo.',
      ],
    },
    e0402: {
      where: 'Thrillbilly Mud Club, condado de Kelly',
      unlock: 'Depois de Coffee Break (capítulo 2)',
      steps: [
        'Thrillbillies: compre a roupa, conheça o Billy e corra no clube de lama.',
        'Twist Wrist, Smash, Grab: assalto ao carro-forte da Gruppe 6 de moto.',
        'Mall Rats (US$ 12.000): roubo à Legendary Custom Jewelry no shopping de Ocean Beach. Comece sozinho.',
        'Roube o Impaler: tire o carro de polícia do pátio de Ambrosia.',
        'Heróis locais (US$ 10.000): roubo ao autódromo e fuga da usina de açúcar. Dá o troféu The Lone Rider.',
        'O arco do Billy não conta para o troféu Estranhos e Malucos. Abra cada missão no app para o passo a passo.',
      ],
    },
  };

  /* =================== Atividades gerais =================== */
  const A = {
    e0467: {
      steps: [
        'Pegue equipamento de mergulho: a Island Dreams (loja do Kenton) libera no capítulo 1, e os barcos do Kenton também têm.',
        'Os recifes e naufrágios ficam principalmente em volta de Key Lento e das ilhas; alguns estão longe da costa, então vá de barco.',
        'Debaixo d’água, fique perto das Descobertas subaquáticas (33 no total): elas contam ao chegar perto. Use o detector de metais para tesouros e meteoritos.',
        'Controle o oxigênio e suba antes de acabar.',
        'Veja “Descobertas subaquáticas” e “Tesouros do Kenton” no app para a lista ponto a ponto.',
      ],
    },
    e0468: {
      steps: [
        'Airboats ficam nas marinas e cais do interior pantanoso (Grassrivers e a região de Pelican Bay / Lago Cottonmouth).',
        'Pegue um e siga pelos canais; ele passa por cima de áreas rasas e de vegetação onde barco comum encalha.',
        'É o melhor jeito de chegar a pontos do pântano: efígies do Kirk, caça para o Bret, meteoritos e animais raros.',
      ],
    },
    e0469: {
      steps: [
        'O Jason já tem um caiaque Crest em casa no capítulo 1 (Edição Ultimate); fora isso, procure caiaques nas marinas e praias.',
        'Reme pelos rios e pela costa: é lento, mas silencioso, bom para observar e fotografar animais.',
        'Use-o para chegar a ilhotas e margens onde não dá para estacionar um barco.',
      ],
    },
    e0470: {
      steps: [
        'Pegue jet ski ou barco nas marinas (a lista está em “Marinas” no app).',
        'Use para atravessar entre as ilhas, chegar a naufrágios e fazer os pontos de pesca no mar.',
        'Barcos com equipamento de mergulho ajudam nas descobertas subaquáticas e nos tesouros do Kenton.',
      ],
    },
    e0471: {
      steps: [
        'As trilhas de terra ficam no interior: Kalaga, a região de Grassrivers e o Pântano Buckskin.',
        'O Thrillbilly Mud Club (Kelly) é o centro da lama: lá ficam as corridas do Billy e o aluguel de motos e quadriciclos (Roostere’s Rentals).',
        'Veja “Corridas” no app (Clube de Lama) para as provas de terra que contam para o 100%.',
      ],
    },
    e0472: {
      steps: [
        'Pegue uma bicicleta e use as trilhas de Kalaga e do interior.',
        'Pedalar treina o Cardio (fôlego máximo).',
        'Bom jeito de chegar a pontos de base jump, meditação e animais na serra sem chamar atenção.',
      ],
    },
    e0473: {
      steps: [
        'As provas de motocross em pista de terra estão nas Corridas (Clube de Lama e eventos do interior), com volta, posição e tempo na tela.',
        'Alugue uma moto de trilha (a Sanchez é rápida) no Thrillbilly Mud Club.',
        'Abra “Corridas” no app para ver cada prova, prêmio e onde fica.',
      ],
    },
    e0474: {
      steps: [
        'As provas de demolição ficam no Autódromo de Ambrosia: são as corridas 31 (Oval) e 32 (Figure 8) da aba “Corridas” do app.',
        'Nelas só vale carro alugado: alugue o carro no próprio evento.',
        'Siga as regras explicadas no início da prova. Vencer conta para o troféu Earn Cash, Not Kudos (20 corridas diferentes).',
      ],
    },
    e0475: {
      steps: [
        'Visitar o zoológico é uma atividade do jogo: vá aos zoológicos de Leonida e veja os recintos.',
        'Interagir com alguns recintos libera falas e pode revelar easter eggs.',
        'Aproveite para estudar animais (conta para as coleções de fauna).',
      ],
    },
    e0499: {
      steps: [
        'Há três atributos: Força (aumenta a vida máxima), Cardio (aumenta o fôlego máximo) e Focus (a câmera lenta de mira).',
        'Treine nas academias (lista em “Academias” no app): pesos sobem a Força, esteira e exercícios de resistência sobem o Cardio. O físico do personagem muda com o treino.',
        'Correr, nadar e pedalar também treinam o Cardio.',
        'Os estandes de tiro sobem o Focus (e o ouro em todos dá o troféu The Shootist e os cheats de munição).',
        'Confira os níveis em Pausa > Jason & Lucia.',
      ],
    },
  };

  /* =================== Troféus =================== */
  const T = {
    'lpg-trofeu-00': ['Ganhe os outros 54 troféus. São 55 no total (1 platina, 2 ouro, 6 prata e 46 bronze) e a média é de umas 200 horas.', 'Siga o “Roteiro da platina” no topo da aba Troféus: história primeiro, depois o painel de 100% e por fim a limpeza.', 'Os guias dizem que nenhum troféu é perdível. Por garantia, medite na varanda do Jason no capítulo 1.', 'O mais demorado é A Long Road (100%).'],
    'lpg-trofeu-01': ['Sai sozinho ao terminar Gone Fishing, a primeira missão do Jason depois do prólogo.'],
    'lpg-trofeu-02': ['Termine o capítulo 1 (Just Like Paradise).', 'Antes de Tourist Trap, faça tudo o que quiser em Key Lento e passe dinheiro para a Poupança da família: o fim do capítulo zera o resto.'],
    'lpg-trofeu-03': ['Termine o capítulo 2 (Paradise Lost) com Checking Out.', 'Precisa ter US$ 15.000 no BuckMe (Prepare-se para Vice City) e as missões principais do capítulo feitas.'],
    'lpg-trofeu-04': ['Termine o capítulo 3.', 'Confira “Perdíveis” no app antes da última missão do capítulo.'],
    'lpg-trofeu-05': ['Termine o capítulo 4 (Vice City, Baby) com Starting From Zero.', 'Pegar o bilhete na recepção do Y Hotel inicia Sunset e fecha o capítulo: salve antes e faça os perdíveis.'],
    'lpg-trofeu-06': ['Conclua The End of the Road, a última missão do capítulo 5.', 'Antes, pague a segunda taxa do Abe (US$ 150.000) em Assuntos pendentes. Depois dos créditos o jogo livre continua para você fazer o resto.'],
    'lpg-trofeu-07': ['Conclua Breakfast Run, no capítulo 2. Ela também encerra Play Nurse.'],
    'lpg-trofeu-08': ['Conclua The Cartel Heist, no capítulo 3, depois das preparações do Raul (Planejamento do golpe).'],
    'lpg-trofeu-09': ['Conclua Child’s Play (resgate do Rafa), missão de história.'],
    'lpg-trofeu-10': ['Conclua Headliners (a festa de lançamento na VYB), no capítulo 4.'],
    'lpg-trofeu-11': ['Conclua VCIA Takedown, o golpe no aeroporto, no capítulo 4.'],
    'lpg-trofeu-12': ['Conclua Operation Savage Glory, no capítulo 5.'],
    'lpg-trofeu-13': ['Termine 8 arcos de Estranhos e Malucos (o último encontro de cada um).', 'Contam: Kirk (Skunk Ape), Kyle, Alvan (turistas desaparecidos), Yago, Piloto Pete, Dr. Merle, Freddie, Polícia de Capri, Papa Audacity e Dodos Rising. Basta fechar 8 deles.', 'Não contam: Moses, Tyrone, Yasmani, Andy, Billy e Eddie Acosta.', 'Em Contatos no app, a aba de Estranhos mostra cada arco com as missões na ordem.'],
    'lpg-trofeu-14': ['Faça o arco da Andy com a Lucia: Subindo na Cellerarquia, Pague a taxa da Cellerica (US$ 5.000), CONCHA!, Leia o rótulo e Puxa, prende, passa.', 'O troféu sai ao terminar Puxa, prende, passa; a taxa volta para você.'],
    'lpg-trofeu-15': ['Faça o arco do Kenton com o Jason: Island Dreams, os naufrágios, Fale com o Kenton e Disputas marítimas.', 'O troféu sai ao terminar Disputas marítimas.'],
    'lpg-trofeu-16': ['Faça o arco do Billy: Thrillbillies, Twist Wrist, Smash, Grab, Mall Rats, Roube o Impaler e Heróis locais.', 'O troféu sai ao terminar Heróis locais.'],
    'lpg-trofeu-17': ['Complete a lista de desejos do Randy, Dale Mamba e Thrax da mansão.', 'O troféu sai ao terminar Dia de entrega (US$ 25.000).'],
    'lpg-trofeu-18': ['Destrua laboratórios Kitty Litter até liberar Gira essa.', 'O troféu sai ao terminar Gira essa (US$ 10.000).'],
    'lpg-trofeu-19': ['Cace um animal único para o Bret (só o Jason).', 'Caminho normal: faça as listas de alvos do Bret; as três últimas pedem animais únicos.', 'Atalho: cace antes um dos animais únicos, fotografe a carcaça e mande para o Bret, depois ligue para ele buscar.'],
    'lpg-trofeu-20': ['Roube 5 dos 8 cofres-fortes de bancos grandes e escape.', 'Eles se abrem com That’s Where the Money Is… (Yasmani) e depois com as dicas de carro-forte dele (“Siga o carro-forte”, US$ 10.000 cada dica).', 'A lista dos 8 está em “Cofres-fortes bancários” no app. Este troféu também libera A Classic Blitz Play.'],
    'lpg-trofeu-21': ['Chegue a 4 estrelas de procurado com o parceiro junto (Jason e Lucia no mesmo carro).', 'Fuja saindo da zona vermelha de busca. O caminho mais fácil é o túnel de trem ao norte de Ambrosia.'],
    'lpg-trofeu-22': ['Com os dois juntos, roube 3 lojas seguidas sem perder o nível de procurado (vermelho e azul) entre uma e outra.', 'As joalherias do norte de Vice City, perto umas das outras, funcionam bem.', 'O troféu sai uns 30 segundos depois de sair da terceira loja.'],
    'lpg-trofeu-23': ['Roube uma joalheria sem ser visto. Precisa da Snap Gun (venda a primeira joia em Roubos de joias do Yasmani, capítulo 3).', 'Abra a porta dos fundos com a Snap Gun, desative o alarme e destrua a gravação.', 'Abra o cofre com o código do bilhete do local. A Richardson Jewelry & Diamonds é um bom alvo.'],
    'lpg-trofeu-24': ['Roube um carro-forte e escape.', 'O jeito mais simples: sai junto com os cofres-fortes (Maximum Withdrawal), porque roubar um cofre-forte de banco grande conta.', 'Também vale explodir um carro-forte da Gruppe 6 com bomba adesiva em Vice City e fugir com o dinheiro.'],
    'lpg-trofeu-25': ['Roube uma operação criminosa de cada uma das 9 gangues. Elas aparecem no mapa com ícone amarelo.', 'Use os botões por gangue em “Operações criminosas” no app (Kingfishers, Kolt & Associates, M7, La Polilla Negra, Final Chapter, San4San, PTT Youngin$, Irmãos Guardia e Outros) para ver qual falta.'],
    'lpg-trofeu-26': ['Entregue, somando tudo, US$ 250.000 em notas marcadas a receptadores.', 'Precisa do Dye Pack Jammer (capítulo 3, Credit Check). O Yasmani é quem paga melhor.', 'Agências de empréstimo, caixas eletrônicos, bancos e cofres-fortes rendem notas marcadas.'],
    'lpg-trofeu-27': ['Roube o Banshee azul do showroom no sul de Vice City e saia com ele atravessando a vitrine.', 'Só esse carro conta, e é preciso ter o Key Cloner (Clonin’ Keys, Makin’ Gs) antes.'],
    'lpg-trofeu-28': ['Derrube 5 inimigos numa única ativação do Focus de combate.', 'Use adrenalina e colete. A operação Irons Building Supply, em Ambrosia, é um bom lugar.', 'Soldados, policiais e civis não contam. Subir o Focus nos estandes de tiro deixa a câmera lenta mais longa.'],
    'lpg-trofeu-29': ['Em qualquer moto ou bicicleta, chute 10 pedestres em até 60 segundos.', 'Vá a um lugar cheio, como as calçadas de Vice City ou Ocean Beach.'],
    'lpg-trofeu-30': ['Faça 250 das 397 acrobacias (os 100% pedem 300).', 'As passagens sob pontes são as mais rápidas, e dá para misturar os tipos: saltos, acrobacias aéreas, base jumps e voos de faca.', 'As listas estão em “Corridas e acrobacias” nas Coleções do app.'],
    'lpg-trofeu-31': ['Ganhe ouro em todos os 42 desafios dos 12 estandes de tiro (lista em “Estandes de tiro” no app).', 'Bônus: os ouros liberam os cheats de munição máxima, munição infinita e sem recarregar, e sobem o Focus.'],
    'lpg-trofeu-32': ['Faça uma atividade de cada um dos 9 tipos: pesca, caça, golfe, estande de tiro, sinuca, basquete, videogame, corrida (ou corrida de drone) e cada tipo de acrobacia.', 'A história e o mapa liberam quase tudo naturalmente; use “Desafios, esportes e jogos” no app para ver o que falta.'],
    'lpg-trofeu-33': ['Vença uma corrida de drone em cada um dos 14 locais (são 42 corridas no total).', 'A lista está em “Corridas de drone” no app.'],
    'lpg-trofeu-34': ['Vença 20 corridas diferentes.', 'Use a aba “Corridas” do app (40 provas numeradas como no menu de Atividades) para marcar as que já ganhou.'],
    'lpg-trofeu-35': ['Depois da missão Feng Shui, o Cal manda mensagem sobre pesca: ela marca um ponto roxo a oeste de Key Lento.', 'Vá lá e vença o Cal no desafio. Os peixes estão em “Peixes” no app.'],
    'lpg-trofeu-36': ['Termine um jogo de fliperama.', 'Os três primeiros estão na TV de casa; o “Bang For Your Buck” fica nas máquinas de fliperama (lista no app).'],
    'lpg-trofeu-37': ['Medite nos 18 pontos de meditação; só contam os de ícone roxo (lista em “Meditação” no app).', 'Fazer um ponto com os dois personagens conta em dobro.', 'Por garantia, medite também na varanda do Jason no capítulo 1, que alguns guias apontam como perdível.'],
    'lpg-trofeu-38': ['No Kingpin Bowling, em Port Gellhorn (operação dos Kolt & Associates), pegue o relógio, a escopeta Gutterball Moreland 850 e o conteúdo do cofre (código no app, na ficha “Boliche Kingpin”).', 'Depois fuja da polícia: o troféu sai aí.', 'Os itens podem ser pegos em visitas diferentes.'],
    'lpg-trofeu-39': ['Chegue a 100%. O painel aparece depois da história em Progresso > Estatísticas, e o jogo livre continua.', 'Inclui, entre outros: 70 dos 80 desafios, 200 dos 277 veículos escaneados, 100 dos 255 animais estudados, 15 dos 18 conjuntos de cartas, 300 acrobacias e todos os arcos.', 'Acompanhe pela aba “Metas dos 100%” do app.'],
    'lpg-trofeu-40': ['Complete três conjuntos inteiros de cartas colecionáveis (há 18).', 'O menor é Backyard Wrestling (12 cartas). Variantes de cor contam como cartas diferentes.', 'Vender a carta não tira o progresso da coleção.'],
    'lpg-trofeu-41': ['Use o WAiNK em 100 dos 108 pontos.', 'Contam pontos turísticos, curiosidades, esculturas, outdoors e as pichações No Flushers. A lista está em “WAiNK” no app.'],
    'lpg-trofeu-42': ['Conclua 50 dos 80 desafios (lista em “Desafios” no app).', 'Os 100% pedem 70, então siga até lá.'],
    'lpg-trofeu-43': ['Descubra 100 veículos escaneando com o WAiNK.', 'Jeito rápido: pare perto de uma avenida movimentada com o WAiNK aberto e escaneie cada modelo novo que passar. Os 200 escaneamentos dos 100% cobrem este troféu.'],
    'lpg-trofeu-44': ['Tire a névoa do mapa inteiro de Leonida.', 'O avião é o jeito mais rápido. Use o filtro de regiões do app para ver onde ainda não foi.'],
    'lpg-trofeu-45': ['Gaste US$ 100.000 somando todas as lojas.', 'Armas, modificações de carro e tatuagens são o caminho mais rápido.'],
    'lpg-trofeu-46': ['Compre as 8 garagens à venda pelo app Vice City Real Estate, depois do capítulo 2. Custam cerca de US$ 160.000 no total.', 'A lista está em “Garagens” no app.'],
    'lpg-trofeu-47': ['Registre 10 veículos no app Scooter Bros.', 'Você precisa de vagas de garagem suficientes. O Moses, em Port Gellhorn, faz o registro; no começo ele só aceita carros sem rastreador.'],
    'lpg-trofeu-48': ['Compre um Apple Martini no Ocean View Rooftop Bar, em Ocean Beach.', 'Beba em pé, ao lado do balcão.'],
    'lpg-trofeu-49': ['Roube um avião de passageiros grande parado numa ponte de embarque do aeroporto VCIA (as pontes E3/E4 são as mais fáceis).', 'Decole e voe cerca de 1 km para longe do aeroporto.'],
    'lpg-trofeu-50': ['Roube um tanque militar na Mile Zero Air Station, no condado de Mariana.', 'Atire em alguns inimigos com ele.'],
    'lpg-trofeu-51': ['Leve a Força do Jason e da Lucia ao máximo.', 'Treinem juntos nas academias (lista em “Academias” no app).'],
    'lpg-trofeu-52': ['Chegue a 500 ações na ficha criminal. Costuma sair naturalmente jogando.', 'Atropelar civis ou policiais acelera a contagem.'],
    'lpg-trofeu-53': ['Depois de Credit Check (capítulo 3), roube a agência de empréstimo de Little Cuba com a Lucia.', 'Fuja a pé, não de carro.'],
    'lpg-trofeu-54': ['Jogue sozinho, à noite, depois das 2h, na estrada a noroeste do Starlet Motel, no condado de Kelly.', 'Ache o carro com o pisca-alerta ligado, siga a trilha mata adentro até o OVNI.', 'Leve a mulher abduzida de volta ao carro dela.'],
  };

  /* =================== Roteiro para a platina =================== */
  const PLAT = [
    ['plat-01', 'Platina 1: antes de tudo', ['São 55 troféus: 1 platina, 2 ouro, 6 prata e 46 bronze. A média é de umas 200 horas e a dificuldade é baixa; o trabalho é volume.', 'Os guias dizem que nenhum troféu é perdível e que nada dos 100% se perde. Algumas missões opcionais somem, mas não travam troféu.', 'Mesmo assim, salve manualmente no começo e no fim de cada capítulo.', 'Cada troféu está na aba Troféus do app com o passo a passo. Marque lá conforme for saindo.']],
    ['plat-02', 'Platina 2: durante a história (60 a 80 horas)', ['Jogue os 5 capítulos fazendo as missões opcionais assim que aparecerem: os arcos dos contatos dão vários troféus (Andy, Kenton, Billy, Randy, Tyrone, Estranhos e Malucos).', 'Escaneie veículos com o WAiNK e estude animais com o binóculo sempre que passar por um novo. O 100% pede 200 dos 277 veículos e 100 dos 255 animais, e isso já cobre Whip It Good.', 'Capítulo 1: medite na varanda do Jason por garantia, passe dinheiro para a poupança antes de Tourist Trap e faça o Kenton.', 'Capítulo 3: pegue a Snap Gun (Yasmani), o Dye Pack Jammer (Credit Check) e o Key Cloner (Randy). Depois deles saem Sneakthief, Bad Luck, I Guess, Capital Offense e começa Dime on the Dollar.', 'Na festa da AudaCity, venda as moedas antes da última acrobacia (até US$ 25.250): ajuda a pagar as taxas do Abe e as garagens.']],
    ['plat-03', 'Platina 3: troféus de dinheiro e crime', ['Maximum Withdrawal: 5 dos 8 cofres-fortes. Ele já dá também A Classic Blitz Play.', 'Dime on the Dollar: US$ 250.000 em notas marcadas vendidas, de preferência ao Yasmani.', 'Pest Control: uma operação de cada uma das 9 gangues. Aproveite as operações para Let’s Go Bowling (Kingpin Bowling) e Gunslinger (Irons Building Supply).', 'Retail Therapy e Hot Together: faça com o casal junto, numa sessão só, roubando as joalherias do norte de Vice City.', 'Treat Yo Self e Little Boxes: as 8 garagens custam cerca de US$ 160.000; armas, modificações e tatuagens completam os US$ 100.000 de compras. Com as garagens, registre 10 carros (On the Spot).']],
    ['plat-04', 'Platina 4: depois dos créditos, o 100% (cerca de 100 horas)', ['O painel de 100% abre em Progresso > Estatísticas depois da história; o jogo livre continua.', 'Faça 70 dos 80 desafios (One Last Thing sai nos 50), 300 acrobacias (Cunning Stunts sai nas 250), 15 dos 18 conjuntos de cartas (Don’t Touch My Deck sai nos 3), os 108 pontos do WAiNK (100 para You WAiNKer!) e os pontos de meditação.', 'Estandes de tiro (The Shootist, 42 ouros) e corridas de drone (Top Fun, 14 locais) são os mais demorados: faça aos poucos.', 'Vença 20 corridas diferentes (Earn Cash, Not Kudos) e tire a névoa do mapa de avião (The Goodtime State).', 'Use a aba “Metas dos 100%” do app junto com o menu do jogo, meta por meta.']],
    ['plat-05', 'Platina 5: troféus escondidos e de momento', ['In The Beginning…: Apple Martini em pé no balcão do Ocean View Rooftop Bar.', 'Catch Me If You Can: avião de passageiros da ponte E3/E4 do VCIA, voando 1 km para longe.', 'Challenging Tank: tanque da Mile Zero Air Station.', 'The Truth Is Out There: depois das 2h, a noroeste do Starlet Motel, sozinho.', 'Ten Pin: 10 pedestres chutados de moto em 60 segundos.', 'Personal Best: Força máxima com os dois. Actions Speak Louder: sai sozinho com 500 ações.', 'Por último, confira em “Troféus e conquistas” no app quais ainda faltam para a platina.']],
  ];
  function platina() {
    for (const [id, title, steps] of PLAT) {
      if (byId.has(id)) continue;
      const e = { id, title, cat: 'Dicas: roteiro da platina', chapter: 0, where: '', region: 'Várias regiões / sem lugar fixo', source: 'platina', reward: '', how: '', alert: '', unlock: '', target: 0, kind: 'extra', edition: 'Base', code: '', order: 990, prep: '', certainty: 'Documentado', detail: 'Guia complementar', revised: true, success: '', facts: {}, searchAlias: 'platina troféus roadmap', catalogType: 'activity', steps: mk(steps) };
      DATA.entries.push(e); byId.set(id, e);
    }
  }

  /* =================== Portal de Vice City =================== */
  const PORTAL_PASSOS = (n, letra, botao, ps2) => [
    `Esta é a parada ${n} de 12 da sequência do Portal de Vice City. As 12 letras, em ordem, formam LIFE IS PASSING ME BY (o código de GTA Vice City).`,
    'Antes da primeira subestação, ligue a chave de energia dentro da torre de rádio da Badger R&D, em Key Lento (perto da Nifty Threads Island Wear).',
    `Na subestação da LPL, procure a fita rosa colada na parede com “${letra}” e use o controle marcado: ${botao}. No controle do PS2 isso equivale a ${ps2}.`,
    'Faça as 12 na ordem certa e sem ser preso no meio: o jogo não avisa quando a sequência zera.',
    'No fim, vá ao Reator 2 da usina T.H. (Turtle Head) entre 19h e 6h. O portal leva ao Malibu Club de 2002. Recompensas: a camisa havaiana do Tommy Vercetti, a moto American Glory e uma pintura nova na Vice Vinyl.',
  ];
  const PORTAL = {
    '01': ['L', 'aperte o botão D', 'Bolinha'],
    '02': ['iF', 'aperte o botão D', 'Bolinha'],
    '03': ['Ei', 'aperte o botão do ponto (•)', 'L1'],
    '04': ['S', 'aperte o botão A', 'Quadrado'],
    '06': ['A', 'puxe a alavanca A', 'Quadrado'],
    '07': ['Ss', 'aperte o botão A', 'Quadrado'],
    '08': ['iN', 'aperte o botão A', 'Quadrado'],
    '10': ['Me', 'puxe a alavanca W', 'Triângulo'],
    '11': ['B', 'puxe a alavanca D', 'Bolinha'],
  };

  /* =================== Eventos e Ultimate =================== */
  const E = {
    e0362: {
      title: 'Penumbra dragão azul', nameEN: 'Maibatsu Blue Drake Penumbra',
      relatedPoints: ['standout-vehicle-172', 'vehicle-spawn-124'],
    },
    e0440: {
      title: 'Mulher fantasma (La Llorona) e o carro assombrado',
      where: 'Condado de Lummox, perto do Monte Kalaga: estrada de montanha logo ao norte da Killtelligence Provisions (loja do Bret), que passa sob um viaduto ferroviário, a oeste do Lago Tallaloko e ao norte do Reservatório Kalaga. Também aparece nas estradas secundárias ao redor de Grayson e na Sassafras Road.',
      hood: 'Parque Nacional do Monte Kalaga', county: 'Condado de Lummox', region: 'Condado de Lummox', zone: 'Condado de Lummox',
      unlock: 'Sozinho (sem o parceiro no carro), entre 1h e 4h da madrugada.',
      reward: 'Sem dinheiro; há relatos de um bônus de Focus depois de se livrar do carro assombrado.',
      relatedPoints: ['random-event-092', 'easter-egg-042', 'random-event-157'],
      steps: [
        'Vá de carro até o Condado de Lummox e espere (ou durma) até passar de 1h. Vá sem o parceiro.',
        'Ache a Killtelligence Provisions no mapa e pegue a estrada de montanha que sobe para o norte a partir dela, a que passa sob o viaduto do trem. No app, o ponto certo é o do Monte Kalaga, não o centro de Grayson.',
        'Dirija devagar: o carro precisa começar a falhar antes de ela aparecer. Correndo, o evento não dispara.',
        'O motor morre e uma mulher pálida de cabelo comprido vem rastejando pela estrada até o para-brisa e some.',
        'Depois disso, o carro fica assombrado: o choro dela sai pelo rádio. Mais tarde o carro pega fogo com ela gritando lá dentro e explode; o personagem comenta que o fantasma queimou o carro.',
        'Volte ao mesmo lugar para vê-la flutuando sobre a estrada. Se não acontecer, tente outra noite ou as estradas ao redor de Grayson (por volta de 2h) e a Sassafras Road (2h30 às 3h, chegando ao túnel).',
      ],
    },
    'gta-poi-zcnf601a': {
      steps: [
        'Acontece depois do assalto com o Donnie, no trecho marcado de Abismo Key: os Kingfishers bloqueiam a rodovia com carros.',
        'Ao ver o bloqueio, freie longe e decida: dar ré e pegar outro caminho, ou sair do carro e se proteger atrás dele.',
        'Se enfrentar, use o Focus para derrubar os atiradores antes que cerquem você; depois pode revistar os corpos e os carros.',
        'Não tem prêmio fixo: o ganho é o que você saquear. Pode não aparecer em toda passagem.',
      ],
    },
    'gta-poi-dynapyxw': {
      steps: [
        'Tenha um cigarro com você para oferecer.',
        'Ache o homem do cigarro num dos pontos ligados a esta ficha no mapa; ele não aparece sempre.',
        'Ofereça o cigarro e espere: ele faz o truque. É só uma cena de ambientação, sem prêmio.',
      ],
    },
    'gta-mission-painkiller-supplier': {
      steps: [
        'Jogue com a Lucia no capítulo 2, depois de Girl’s Trip, quando o Dunk vira contato.',
        'O Dunk diz que conhece alguém que arruma analgésicos para o Jason: siga o marcador para falar com ele.',
        'Depois espere a ligação do Dunk: ela abre Slam Dunk, que termina com os remédios entregues ao Jason, o Dunk como receptador e US$ 1.700 no dia seguinte.',
      ],
    },
    'gta-poi-q1dah7wy': {
      where: 'Acampamento com três contêineres na margem sudeste do Lago Tallaloko, ao norte de Millport (Lummox)',
      reward: 'Aumento permanente de fôlego para quem comer + tatuagem Mind Maze',
      steps: [
        'Vá ao terreno de terra na margem sudeste do Lago Tallaloko, logo abaixo do ícone amarelo dos M7, ao norte de Millport.',
        'Passe pelos moradores conversando perto dos holofotes e entre no contêiner laranja aberto.',
        'Na bancada, ao lado da lanterna, está uma caixa de comida com um olho grande pintado: use a opção “???”.',
        'Escolha antes quem vai comer: o bônus de fôlego vale só para esse personagem.',
        'Atravesse o labirinto de contêineres: no fim do primeiro corredor, puxe a alavanca da parede e volte até a sala dos troncos suspensos; agache e desvie das grelhas no túnel de fogo; mergulhe e siga as águas-vivas na parte alagada.',
        'Ao escapar, o bônus de fôlego e a tatuagem são liberados.',
      ],
    },
    'event-dodos-rising-protest': {
      steps: [
        'Vá à frente do aquário em Catalan Key quando houver manifestação do Dodos Rising.',
        'Converse com os manifestantes: é assim que o grupo da Yvonne entra em contato e o arco começa (as 4 missões estão em “Dodos Rising” nos Contatos do app).',
        'Depois de falar com eles, espere o contato no celular para a primeira missão.',
      ],
    },
    'x-ult-veiculos-jason': {
      steps: [
        'Com a Edição Ultimate, a moto Dinka Enduro e o caiaque Crest já ficam na casa do Jason em Key Lento no capítulo 1.',
        'Use a moto para as trilhas e os saltos de Key Lento, e o caiaque para os canais e a costa das ilhas.',
        'Eles só podem ser usados no capítulo 1: o fim do capítulo tira você de Key Lento por um bom tempo.',
      ],
    },
  };

  /* =================== Coleções, lojas e serviços (por categoria) =================== */
  const onde = (e) => (e.where || e.hood || '').trim();
  const CAT = {
    'Cartas colecionáveis': (e) => [
      `Vá ao ponto marcado${onde(e) ? ` (${onde(e)})` : ''}. Cartas ficam em mesas, balcões, garagens, caixas de ferramentas e paredes; com o Focus aparece um ícone dourado de três cartas perto delas.`,
      'Pegue a carta. Variantes de cor (bronze, prata, ouro; vermelha, azul, roxa) contam como cartas diferentes.',
      'Confira em Progresso > Coleções > Cartas colecionáveis. Repetidas não sobem a coleção, mas podem ser vendidas.',
      'Vender numa loja de penhores não tira o progresso. O 100% pede 15 dos 18 conjuntos; três completos dão o troféu Don’t Touch My Deck.',
    ],
    'Meteoritos': (e) => [
      `Vá ao ponto marcado${onde(e) ? ` (${onde(e)})` : ''}. São pedras roxas que brilham; à noite e com o Focus é bem mais fácil ver.`,
      'Muitos ficam na costa, em cavernas e no fundo do mar: debaixo d’água, use o equipamento de mergulho e o detector de metais.',
      'Pegue a pedra.',
      'Venda por cerca de US$ 50 cada ao Kenton (Key Lento) ou numa loja de penhores que compre colecionáveis. Não há meta de meteoritos nos 100%.',
    ],
    'Dobrões de ouro': (e) => [
      `Vá ao ponto marcado${onde(e) ? ` (${onde(e)})` : ''} com equipamento de mergulho (loja do Kenton) e um barco.`,
      'Debaixo d’água, equipe o detector de metais: luz verde aponta a direção do tesouro, vermelha indica que não há nada para aquele lado. Siga e cave onde o sinal fica mais forte; alguns pontos dão mais de um dobrão.',
      'Os 10 do Nuestra Señora del Ocio contam em Progresso > Coleções > Tesouros do Kenton.',
      'Venda ao Kenton (cerca de US$ 200) ou em lojas de penhores (opção Vender colecionáveis).',
    ],
    'Relógios de luxo': (e) => [
      `Vá ao ponto marcado${onde(e) ? ` (${onde(e)})` : ''}. Relógios ficam em casas, mansões, esconderijos de gangue, depósitos e naufrágios; alguns vêm de roubos ou encontros aleatórios.`,
      'Se estiver num cofre, procure o código no local (bilhetes, telas, conversas).',
      'Pegue o relógio. Ele vai direto para o guarda-roupa (Acessórios) e conta em Progresso > Coleções > Estilos descobertos.',
      'Relógios não podem ser vendidos. 10 relógios liberam o cheat Avançar o tempo; 20 liberam Pausar a hora do dia. São 34 no total.',
    ],
    'Caixas de saque amarelas': (e) => [
      `Vá ao ponto marcado${onde(e) ? ` (${onde(e)})` : ''}. São caixas de metal amarelas presas em telhados, garagens, orelhões, caixas d’água e na beira-mar.`,
      'Abra a caixa (Triângulo/Y) e escolha o que pegar.',
      'O conteúdo é aleatório: dinheiro, joias ou uma carta colecionável. Joias e cartas podem ser vendidas.',
    ],
    'Troca de livros': (e) => [
      `Vá à minibiblioteca de rua marcada${onde(e) ? ` (${onde(e)})` : ''}. São estantes pequenas na calçada, cada uma com um formato diferente (tartaruga, farol, caixão…).`,
      'Aproxime-se e use “Examinar” na estante para tirar o livro e ler.',
      'O contador mostra “Trocas de livros x / 7”. O menu só mostra o total, não quais você já leu: marque aqui no app.',
      'As trocas contam junto com revistas, livros e quadrinhos: o 100% pede 30 de 34 leituras.',
    ],
    'Revistas': (e) => [
      /\d+ locais/.test(e.where || '') ? `Esta publicação aparece em vários lugares (${e.where.toLowerCase()}): basta ler uma cópia.` : `Vá ao local marcado${onde(e) ? ` (${onde(e)})` : ''}.`,
      'Procure em mesas, balcões e prateleiras; com o Focus o ponto de interação aparece. Use “Examinar” para abrir e ler.',
      'Algumas leituras mostram pontos de caça e pesca. Cada título só precisa ser lido uma vez.',
      'Alguns locais fecham no fim do capítulo: se for o caso, leia antes. O 100% pede 30 de 34 leituras (somando as trocas de livros), então dá para pular quatro.',
    ],
    'Lojas de conveniência': (e) => assalto(e, 'loja'),
    'Lojas de bebidas': (e) => assalto(e, 'loja'),
    'Fast food': (e) => [
      `Vá ao restaurante${onde(e) ? ` (${onde(e)})` : ''} e compre no balcão.`,
      'As compras somam para o troféu Treat Yo Self (US$ 100.000 em lojas).',
      'Também dá para assaltar: aponte a arma para o atendente e ameace (Quadrado/X) para ele esvaziar o caixa; desative o alarme (painel branco nos fundos) e destrua a gravação antes de sair.',
    ],
    'Caixas eletrônicos': (e) => [
      `Caixa eletrônico${onde(e) ? ` em ${onde(e)}` : ''}. Use para depositar dinheiro do bolso na conta corrente do BuckMe ou sacar.`,
      'Deposite sempre: dinheiro no bolso se perde se você morrer ou for preso.',
      'Os caixas externos que dá para arrancar com guincho entram nos roubos do Yasmani.',
    ],
    'Empréstimos rápidos': (e) => [
      'Liberadas depois de Credit Check (capítulo 3). Segurança média; o valor fica no cartão do mapa.',
      'Aponte a arma para o atendente, ameace (Quadrado/X) e pegue as notas marcadas no balcão (Triângulo/Y).',
      'Esvazie o cofre da sala dos fundos.',
      'Fuja, perca a polícia por completo e venda as notas marcadas ao Yasmani (Little Cuba) ou a outro receptador. As 7 contam para os 100%.',
    ],
    'Bancos': (e) => [
      'Agências pequenas: renda o caixa e pegue o dinheiro; o cofre da agência sai com a dica de bancos do Yasmani.',
      'Bancos com cofre-forte só abrem seguindo o carro-forte: entre atrás do guarda quando ele abrir o cofre (veja “Siga o carro-forte” no app).',
      'Use disfarce, cuide do alarme e das câmeras, e perca a polícia antes de vender as notas marcadas.',
    ],
    'Roubos rápidos': (e) => [
      `Joalheria / loja de penhores${onde(e) ? ` em ${onde(e)}` : ''}. Antes de entrar, selecione no mapa para ver o nível de segurança: baixo = atendente, câmera e alarme; alto = seguranças armados.`,
      'Entre com a arma guardada. Se tiver a Snap Gun (do Yasmani), entre pela porta dos fundos sem disparar alarme.',
      'Renda os funcionários (inclusive os da sala dos fundos) e desative o alarme no painel branco/cinza antes de quebrar qualquer vitrine.',
      'Quebre as vitrines e pegue as joias; o código do cofre muda a cada roubo: procure em bilhetes, telas ou pergunte ao atendente.',
      'Destrua a gravação das câmeras (a gravação na nuvem não dá para apagar e dispara alarme atrasado), saia e venda as joias ao Yasmani ou num penhor.',
    ],
    'Operações criminosas': null,
    'Postos de gasolina': (e) => lugar(e, ['Pare ao lado da bomba e abasteça; carro sem combustível para no caminho.', 'A loja de conveniência do posto vende lanches e pode ser assaltada (veja “Lojas de conveniência”).']),
    'Carregadores elétricos': (e) => lugar(e, ['Estacione um carro elétrico na vaga do carregador e recarregue a bateria.']),
    'Lava-rápidos': (e) => lugar(e, ['Entre com o carro para lavar. Carro limpo chama menos atenção e volta a ficar apresentável depois de lama e poeira.']),
    'Oficinas de modificação': (e) => lugar(e, ['Entre com o carro para consertar, trocar peças, pintar e instalar guincho.', 'Cuidado com veículos de destaque: trocar as peças únicas faz perder o que os torna especiais.']),
    "Pay 'n' Spray (pintura)": (e) => lugar(e, ['Entre com o carro para pintar e trocar a placa: ajuda a sumir da polícia depois de ser visto.', 'É aqui que se registra no Scooter Bros um carro roubado para ficar com ele (10 registros dão o troféu On the Spot).']),
    'Locadoras de veículos': (e) => lugar(e, ['Alugue um veículo para a hora; útil quando o seu está longe ou estragado.']),
    'Marinas': (e) => lugar(e, ['Pegue ou guarde barcos e jet skis.', 'Ponto de partida para pesca no mar, mergulhos e naufrágios.']),
    'Helipontos': (e) => lugar(e, ['Lugar para pousar e decolar de helicóptero; serve de atalho para os base jumps e saltos de prédios.']),
    'Transporte público': (e) => lugar(e, ['Use para se deslocar sem dirigir; bom para atravessar a cidade sem chamar a polícia.']),
    'Pontos de ônibus': (e) => lugar(e, ['Espere o ônibus e embarque para seguir a linha.']),
    'Ammu-Nation': (e) => lugar(e, ['Compre armas, munição, colete e acessórios.', 'As armas únicas que você pega no jogo ficam guardadas no armário de armas da Ammu-Nation.']),
    'Roupas': (e) => lugar(e, ['Compre roupas para o Jason ou a Lucia; peças novas contam em Estilos descobertos.', 'Trocar de roupa depois de um crime ajuda a polícia a não reconhecer você.', 'Compras somam para o troféu Treat Yo Self (US$ 100.000 em lojas).']),
    'Calçado': (e) => lugar(e, ['Compre calçados; contam em Estilos descobertos e somam para o troféu Treat Yo Self.']),
    'Cabelo e estética': (e) => lugar(e, ['Mude cabelo, cor, barba (Jason) e maquiagem e unhas (Lucia).', 'Mudar o visual também ajuda a despistar a polícia depois de ser visto.']),
    'Estúdios de tatuagem': (e) => lugar(e, ['Faça ou remova tatuagens; somam para o troféu Treat Yo Self.']),
    'Eletrônicos': (e) => lugar(e, ['Compre aparelhos e acessórios; somam para o troféu Treat Yo Self.']),
    'Cafés e comida para viagem': (e) => lugar(e, ['Compre comida e bebida no balcão; as compras somam para o troféu Treat Yo Self (US$ 100.000 em lojas).']),
    'Comida de rua': (e) => lugar(e, ['Compre um lanche no carrinho; as compras somam para o troféu Treat Yo Self.']),
    'Bares': (e) => lugar(e, ['Peça bebida e comida no balcão.', 'Alguns bares têm mesa de sinuca ou fliperama: veja “Sinuca” e “Máquinas de fliperama” no app.']),
    'Boates': (e) => lugar(e, ['Ponto de referência: boate. Algumas missões da história passam por boates (como a VYB em Headliners).']),
    'Cinemas': (e) => lugar(e, ['Ponto de referência: cinema.']),
    'Hospitais': (e) => lugar(e, ['Ponto de referência: hospital da região.']),
    'Delegacias': (e) => lugar(e, ['Ponto de referência: delegacia da região. Evite circular por perto com nível de procurado.']),
    'Quartéis de bombeiros': (e) => lugar(e, ['Ponto de referência: quartel de bombeiros.']),
    'Pontos turísticos': (e) => lugar(e, ['Visite o ponto; muitos pontos turísticos também contam como local do WAiNK: abra o app WAiNK e escaneie.']),
    'Cidades e vilas': (e) => lugar(e, ['Explore a cidade até o mapa revelar a área; conta para o troféu The Goodtime State.']),
    'Garagens': (e) => lugar(e, ['Compre ou use a garagem para guardar carros registrados.', 'Comprar todas as garagens dá o troféu Little Boxes.']),
  };
  function lugar(e, extra) {
    return [`Vá ao endereço marcado${onde(e) ? ` (${onde(e)})` : ''}.`, ...extra];
  }
  function assalto(e, tipo) {
    return [
      `${onde(e) ? `Local: ${onde(e)}. ` : ''}Antes de entrar, selecione no mapa para ver segurança e quanto rende.`,
      'Entre com a arma guardada, para o alarme não disparar logo de cara.',
      'Mire no atendente (L2/LT) e ameace (Quadrado/X): ele esvazia o caixa. Se não esvaziar, pegue você mesmo no caixa.',
      'Se houver sala dos fundos, desative o alarme no painel branco da parede e abra o cofre. O código muda a cada roubo: procure em bilhetes ou telas, ou pergunte ao atendente.',
      'Destrua o gravador das câmeras antes de sair (gravação na nuvem não dá para apagar).',
      'Fuja num carro deixado perto, troque de roupa ou de placa se a polícia viu, e deposite o dinheiro.',
    ];
  }
  const OPS = [
    'Selecione a operação no mapa para ver a gangue, o nível de segurança e os objetos-chave que faltam.',
    'Observe antes de entrar: com o Focus, marque guardas, câmeras e o painel de alarme. Entrar por trás ou pelo telhado costuma evitar o tiroteio.',
    'Desative o alarme e destrua as câmeras se puder; com o alarme tocando, chegam reforços.',
    'Pegue cada objeto-chave (dinheiro, drogas, armas, joias, cofres). Matar todo mundo não conta: o que esvazia a operação são os objetos. Códigos de cofre ficam em bilhetes, mapas e telas do próprio lugar.',
    'Saia, perca o nível de procurado e venda o que precisar de receptador. Roubar uma operação de cada gangue dá o troféu Pest Control.',
  ];

  /* =================== Aplicar =================== */
  function aplicar() {
  byId.clear(); for (const e of todas()) byId.set(e.id, e);
  try {
    const fix = { 'random-event-092': ['Mulher fantasma (estrada ao norte da Killtelligence)', 'Parque Nacional do Monte Kalaga'], 'random-event-157': ['Mulher fantasma (outra estrada relatada)', null], 'random-event-261': ['Mulher fantasma (carro assombrado)', null], 'random-event-215': ['Mulher fantasma (relato isolado, não confirmado)', null], 'easter-egg-042': ['Fantasma na estrada com neblina (Mulher fantasma)', null] };
    for (const [pid, [nome, hood]] of Object.entries(fix)) {
      const p = typeof pointsById !== 'undefined' && pointsById.get(pid);
      if (!p) continue;
      p.namePT = nome; p.searchText = `${p.searchText || ''} ${nome} llorona fantasma`.trim();
      if (hood) { p.hood = hood; p.area = hood; p.county = 'Condado de Lummox'; p.zone = 'Condado de Lummox'; }
    }
    if (typeof pinByGuide !== 'undefined' && pointsById.get('random-event-092')) {
      const g = byId.get('e0440'); const pin = pointsById.get('random-event-092');
      if (g) { pinByGuide.set('e0440', pin); if (typeof guideByPin !== 'undefined') for (const id of ['random-event-092', 'easter-egg-042', 'random-event-157', 'random-event-261']) if (pointsById.get(id)) guideByPin.set(id, g); }
    }
  } catch (_) { /* mapa ainda não carregado */ }
  // Pontos do mapa sem ficha ligada: liga à ficha de mesmo nome (assim o ponto mostra o passo a passo).
  try {
    if (typeof guideByPin !== 'undefined' && typeof pointsById !== 'undefined') {
      const n = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s*·\s*\d+ de \d+$/, '').replace(/[^a-z0-9]+/g, ' ').trim();
      const porNome = new Map();
      for (const e of DATA.entries) {
        if (/^(Dicas|Troféus|Metas|Atlas|Cheats)/.test(e.cat || '')) continue;
        for (const t of [e.title, e.nameEN]) { const k = n(t); if (k.length > 5) porNome.set(k, [...(porNome.get(k) || []), e]); }
      }
      let ligados = 0;
      const repet = new Map();
      for (const p of pointsById.values()) for (const k of new Set([n(p.name), n(p.namePT)])) repet.set(k, (repet.get(k) || 0) + 1);
      for (const p of pointsById.values()) {
        if (guideByPin.has(p.id) || p.kind === 'equipment' || p.kind === 'mailbox') continue;
        // nomes genéricos (caixa eletrônico, posto…) ficam de fora: só nomes próprios, com no máximo 3 pontos iguais
        if ((repet.get(n(p.name)) || 0) > 3) continue;
        const cands = [...new Set([...(porNome.get(n(p.name)) || []), ...(porNome.get(n(p.namePT)) || [])])].filter((c) => !c.target);
        if (!cands.length || cands.length > 2) continue;
        const e = cands.find((c) => c.county && c.county === p.county) || cands[0];
        guideByPin.set(p.id, e); ligados++;
        if (!pinByGuide.has(e.id)) pinByGuide.set(e.id, p);
        e.relatedPoints = [...new Set([...(e.relatedPoints || []), p.id])];
      }
      window.LEONIDA_PINS_LIGADOS = ligados;
    }
  } catch (err) { console.warn(err); }
  // Fichas juntadas que outro script recriou depois: tira de novo, mantendo o progresso na que fica.
  const alias = window.LEONIDA_FUNDIDAS || {};
  const st = (typeof state !== 'undefined' && state) || null;
  for (const arr of [DATA.entries, window.LEONIDA_EXTRAS || []]) {
    for (let i = arr.length - 1; i >= 0; i--) {
      const id = arr[i].id, keep = alias[id];
      if (!keep || keep === id || !byId.has(keep) || byId.get(keep) === arr[i]) continue;
      if (st && st[id]) { const sk = st[keep] || (st[keep] = {}); if (st[id].done) sk.done = true; if (st[id].count) sk.count = Math.max(Number(sk.count || 0), Number(st[id].count)); }
      arr.splice(i, 1);
    }
  }
  byId.clear(); for (const e of todas()) byId.set(e.id, e);
  for (const [id, o] of Object.entries({ ...S, ...H, ...O, ...C, ...A, ...E })) set(id, o);
  platina();
  /* =================== Do Heist Atlas: missões que faltavam e detalhes =================== */
  const HA = [
    ['ha-blood-sweat-and-gear', 'Treino na Ajax Gym (Blood Sweat and Gear)', 'História', 4, 81, {
      where: 'Ajax Gym (andar Trauma Floor), Washington Beach', unlock: 'Capítulo 4, só a Lucia. Costuma abrir depois de “Ganhando massa”; às vezes só depois de “Brincadeira de criança”. Se não aparecer na lista da história, faça as próximas missões do capítulo e confira de novo. No mapa ela se chama “Work Out”.',
      reward: 'Nenhuma (prepara a Turbulência no Aeroporto de Vice City)', searchAlias: 'Blood Sweat and Gear Work Out academia Nate Kordell Raina Cisco',
      steps: [
        'Troque para a Lucia: a missão fica em “Só Lucia” na lista da história.',
        'Na Ajax Gym, passe pela recepção e pelo lounge até a porta “Staff Only”, desça a escada e entre na porta dupla à direita. O armário da Lucia é o verde com adesivo de suco, perto da mesa de sinuca: troque de roupa ali.',
        'Fale com o Nate ao pé da escada.',
        'Faça os três aparelhos marcados: um perto da Raina, outro perto do Nate e do Cisco, e por último o levantamento terra no palco do Kordell (L2 + R2 / LT + RT, duas repetições). Aparelho sem marca não conta.',
        'Converse com o grupo (as respostas não mudam nada) e saia pela saída ao lado do palco.',
        'Depois vêm “Coisa de amador” (Lucia) e “Mala sem alça” (Jason).',
      ] }],
    ['ha-collect-tyrones-gift', 'Pegue o presente do Tyrone (W-10 dourada)', 'Missões secundárias', 3, 2915, {
      where: 'Apartamento do Tyrone, La Perle', unlock: 'Capítulo 3, só o Jason: depois de “Gira essa”, espere a mensagem do Tyrone (aparece um marcador roxo no apartamento dele).',
      reward: 'W-10 Tyrone: submetralhadora única folheada a ouro, com pente de 50 balas (a comum tem 20), mas sem modificações', prep: 'Personagem: Jason · Contato: Tyrone', searchAlias: "Collect Tyrone's Gift W-10 Tyrone dourada",
      steps: [
        'Vá ao apartamento do Tyrone em La Perle (o mesmo de “Se ficar o gato pega, se correr o gato come”).',
        'A W-10 dourada está na bancada da cozinha, ao lado do fliperama. Pegue e a missão termina; ninguém atira em você.',
        'Uma W-10 comum que você já tenha não conta. Em seguida abre “Dicas de roubo do Tyrone”.',
      ] }],
    ['ha-tyrones-robbery-tips', 'Dicas de roubo do Tyrone (4 esconderijos de droga)', 'Missões secundárias', 3, 2916, {
      where: 'Little Cuba, Ocean Beach, norte do aeroporto e Southside', unlock: 'Capítulo 3: depois de pegar a W-10 dourada do Tyrone. As dicas aparecem em Mapa > Roubos.',
      reward: 'Sem dinheiro direto: você fica com as drogas para vender (o Tyrone paga bem; receptadores também compram)', prep: 'Personagem: Jason · Contato: Tyrone', searchAlias: "Tyrone's Robbery Tips ácido ecstasy anabolizantes cocaína Dook",
      steps: [
        'Ácido, Little Cuba: apartamento 9 do El Lado Soleado, pela escada externa. A bolsa está na entrada da cozinha e os quatro saquinhos nas duas bancadas. Antes de sair, olhe perto do banheiro: tem uma carta prateada (Remy Herbert).',
        'Ecstasy, Ocala Court Apartments (Ocean Beach): entre pela frente, vire à esquerda no saguão e passe pela porta branca ao lado do sofá verde-azulado. Elevador até o 3º andar e escada de incêndio até a piscina. Derrote o grupo; a bolsa, dois saquinhos e dinheiro estão sob o toldo de madeira. Saia da área para concluir.',
        'Anabolizantes, Chemtrail Pharmaceutical Distribution (armazém ao norte do aeroporto): os funcionários chamam a polícia. Estacione virado para a saída, esvazie os três recipientes e vá embora rápido.',
        'Cocaína, Southside: apartamento um andar acima da rua, com seguranças fazendo ronda. Passe escondido ou nocauteie todos e revire o apartamento.',
        'Depois do quarto roubo o Dook liga: dali em diante você pode chamá-lo para buscar a mercadoria onde estiver, pagando uma taxa.',
      ] }],
  ];
  for (const [id, title, cat, chapter, order, o] of HA) {
    if (byId.has(id)) continue;
    const { steps, ...resto } = o;
    const e = { id, title, cat, catOrig: cat, chapter, where: '', region: 'Várias regiões / sem lugar fixo', source: 'heistatlas', reward: '', how: '', alert: '', unlock: '', target: 0,
      kind: cat === 'História' ? 'história' : 'extra', edition: 'Base', code: '', order, prep: '', certainty: 'Documentado', detail: 'Passo a passo', revised: true,
      success: 'Marque quando concluir no jogo.', facts: {}, catalogType: 'mission', group: 'completar', ...resto, steps: mk(steps) };
    DATA.entries.push(e); byId.set(id, e);
  }
  set('e0096', {
    unlock: 'Capítulo 1, só o Jason: abre depois de Feng Shui. Prazo: tudo antes de buscar a Lucia em “De volta pra casa”. Com as cinco feitas, o relacionamento começa em 3 de 4 corações.',
    steps: [
      'Compras: no Mini-Mart de Key Lento, pegue três produtos marcados em rosa (paga na hora, poucos dólares). Guarde a sacola no porta-malas (ou na caçamba da picape), leve até a casa do Jason e entre pela porta da frente com ela. Cuidado: a sacola some se ficar na caçamba ou se houver tiroteio na porta.',
      'Flores: na Artist Village, no sul de Key Lento, passe pelo portão de madeira; a banca é verde com toldo amarelo, à esquerda. Fale com a vendedora e compre qualquer opção (buquê pequeno US$ 5, grande US$ 10, rosas US$ 25). A entrega na casa é automática.',
      'Colar: na joalheria The Siren’s Chest, no sul de Key Lento (fileira de telhado vermelho, perto do Barnacle Beauties). Fale com o atendente do fundo e escolha “Encomendar colar” (US$ 475), não “Talvez depois”. Ele chega em casa dias depois. No capítulo 2 a Lucia deixa o colar com a Linda no Starlet Motel; recupere pagando em dinheiro em “Pagamentos atrasados” (cerca de US$ 900).',
      '“Passe a tesoura” (Get The Chop) é um corte de cabelo: no Barnacle Beauties (tesoura laranja no mapa), ao lado da Siren’s Chest, compre qualquer corte (US$ 30 a 60) e espere aparecer “Applied”.',
      'Roupas da Lucia: atenda a ligação de “Número desconhecido” (é a Andy). Vá ao bar Manatee’s Rest, na marina do norte de Key Lento, siga a Andy até a van e pegue a sacola. Guarde no porta-malas do carro do Jason (não use carro roubado; se trocar de carro, passe a sacola). Busque a Lucia nesse mesmo carro.',
      'Só depois vá buscar a Lucia. Confira as cinco tarefas na lista da Lucia no telefone.',
    ],
  });
  set('g6io-main-play-nurse', { title: 'Play Nurse (cuide do Jason)', searchAlias: 'Take Care of Jason Play Nurse Starlet Motel quarto 06',
    unlock: 'Começa sozinha quando “O que tem na bolsa?” termina. Não tem marcador: aparece em Mapa > História.' });
  set('g6io-side-petes-deliveries-southpoint-airfield', { searchAlias: 'The Last Mile Hostile Takeover Pilot Pete Southpoint Mammatus' });
  set('g6io-side-petes-deliveries-avery-allen-e-co', { searchAlias: 'The Last Mile Stormy Weather Pilot Pete Mammoth Dodo hidroavião' });
  for (const [id, st] of Object.entries(T)) set(id, { steps: st });
  for (const [n, [letra, botao, ps2]] of Object.entries(PORTAL)) {
    set(`g6io-portal-portal-de-vice-city-subestacao-${n}`, { steps: PORTAL_PASSOS(Number(n), letra, botao, ps2) });
  }

  for (const e of todas()) {
    const st = (e.steps || []).map(txt);
    if (!st.length) continue;
    const real = st.filter((t) => !isFiller(t));
    if (real.length === st.length) continue;
    const gen = CAT[e.cat] || (/^Pay .n. Spray/.test(e.cat || '') ? CAT["Pay 'n' Spray (pintura)"] : null);
    if (e.cat === 'Operações criminosas') {
      const fica = real.filter((t) => !/^Localize a operação|^Entre no local e use a observação|^Retire cada objeto-chave|^Volte ao ícone e confira/.test(t));
      e.steps = mk(fica.length ? [OPS[0], OPS[1], ...fica, OPS[4]] : OPS);
    } else if (gen && real.length === 0) {
      e.steps = mk(gen(e));
    } else if (real.length) {
      e.steps = mk(real);
    }
  }
  }
  aplicar();
  window.addEventListener('load', () => { try { aplicar(); if (typeof leonidaRefreshAll === 'function') leonidaRefreshAll(); } catch (err) { console.warn(err); } });
})();
