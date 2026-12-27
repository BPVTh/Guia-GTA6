/* Códigos: toda ficha com cofre, teclado, porta ou garagem com código mostra o código (quando ele é fixo)
   ou diz claramente que ele muda a cada jogo e como conseguir. Os códigos vêm das listas da comunidade
   (HeistAtlas, MetaForge, NiaDB, GameRant); os "relatados" ainda não foram confirmados por todos. */
(function () {
  'use strict';
  if (typeof DATA === 'undefined') return;
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const txt = (s) => (typeof s === 'string' ? s : (s && s.text) || '');

  // [teste no título + lugar, código principal, texto da ficha]
  const FIXOS = [
    [/moonstone/, '0420', 'Código 0420: porta do laboratório escondido atrás do balcão da Moonstone Boutique (Lab Fees).'],
    [/\bbrian/, '7700', 'Código 7700: depósito do Brian, ao lado do clube Isla Tropical, em Key Lento (Lab Fees).'],
    [/delights/, '2008', 'Código 2008: cofre do escritório do Frankie no Delights Cabaret (Afternoon Delight).'],
    [/first impressions|garagem do raul|savannah lockup/, '2404', 'Código 2404: teclado da garagem da área de carga em Waxman Island (First Impressions).'],
    [/vamos/, '2727', 'Código 2727: teclado ao lado da porta menor, no lado oeste do galpão a nordeste de Grayson, onde está o Declasse Vamos.'],
    [/kitty litter.*balsero|balsero.*kitty litter|north balsero lockup/, '1999', 'Código 1999: garagem do laboratório Kitty Litter em Balsero. A pista é o outdoor 1-999-FEMINIST: os quatro primeiros dígitos abrem o teclado.'],
    [/sundown|hangar (de|do) pete|cofre hangar/, '3718', 'Código 3718: cofre da sala dos fundos (porta vermelha) do hangar do Pete no Sundown Private Airfield.'],
    [/casa de empeno/, '1680', 'Código 1680: cofre da sala dos fundos da Casa de Empeño (Roubos de joias do Yasmani). Fora dessa missão, o cofre da loja tem código aleatório.'],
    [/richardson/, '6815', 'Código 6815: cofre central da sala dos fundos da Richardson Jewelry & Diamonds (Roubos de joias do Yasmani). Fora dessa missão, o cofre tem código aleatório.'],
    [/donovan/, '0104', 'Código 0104 (digite o zero): cofre da sala do corredor da Donovan Banks & Co. (Roubos de joias do Yasmani). Fora dessa missão, o cofre tem código aleatório.'],
    [/ratos de shopping|mall rats|legendary custom/, '4207', 'Código relatado 4207: cofre de Mall Rats na Legendary Custom Jewelry. Pode variar: confira nas Notas do teclado.'],
    [/brooks boat|barcos brooks/, '6823', 'Código 6823: cofre da Brooks Boatworks (galpão principal e escritório de cima, perto da mesa de sinuca). A pista é o mapa da parede do escritório de cima. Se um dos cofres não aceitar, ele é do tipo que se arromba.'],
    [/kingpin|boliche/, '0300', 'Código 0300: cofre do escritório do canto nordeste do Kingpin Bowling. A pista está no mapa da parede da Brooks Boatworks.'],
    [/la cascara/, '6969', 'Código 6969: cofre do quarto do tenente, no último andar do La Cascara Motel (quarto com portão).'],
    [/thirsty wolf|motoqueiros|biker/, '1982', 'Código 1982: cofre da sala do saque no esconderijo dos motoqueiros (The Thirsty Wolf, Belville). A pista é a bandeira da gangue.'],
    [/casa segura em watson bay|watson bay safehouse/, '1819', 'Código 1819: cofre do andar de cima da casa segura de Watson Bay. A pista é o e-mail no computador ao lado do cofre.'],
    [/palmer/, '1886', 'Código 1886: cofre do andar de cima do Palmer Fishing Warehouse. A pista é o e-mail no computador ao lado.'],
    [/sunrise/, '6769', 'Código 6769: cofre do armazém do cais do Sunrise RV Park (pista num bilhete escrito à mão). O cofre do escritório não tem código fixo conhecido.'],
    [/oficina nova|nova auto|ferro-velho/, '7777', 'Código 7777: cofre do escritório do ferro-velho Nova Auto (M7), em Hamlet. A pista é o cartão do mapa.'],
    [/janjak/, '4444', 'Código 4444: cofre do escritório dos fundos da JanJak’s Garage. A pista é o bilhete na geladeira do escritório.'],
    [/comercio ilegal de tenis|drip drops|sneaker/, '4124', 'Código 4124: cofre do andar de cima do comércio ilegal de tênis (Drip Drops, La Perle). A pista é o bilhete no apartamento 12, do outro lado do beco.'],
    [/casa guardia/, '1965', 'Código 1965: cofre do esconderijo Casa Guardia, em Little Cuba.'],
    [/saber.*little cuba|little cuba.*saber|transportadora saber\b(?!.*complexo)/, '8046', 'Código 8046: cofre do escritório do pátio da Saber Shipping, em Little Cuba (perto do canal).'],
    [/complexo da transportadora saber|saber.*balsero|balsero.*saber/, '1122', 'Código 1122: cofre do armazém do complexo da Saber Shipping, em Balsero.'],
    [/leonida carrier/, '9256', 'Código 9256: cofre do escritório dos fundos do Leonida Carrier Warehouse (entre pela escotilha do telhado).'],
    [/chatfield/, '5800', 'Código 5800: cofre do escritório do andar de cima da Chatfield Storage & Logistics. A pista é o e-mail no laptop do pátio de contêineres.'],
    [/farm fix/, '2121', 'Código 2121: cofre do escritório do andar de cima do laboratório Farm Fix. A pista é um bilhete no laboratório.'],
    [/stone hills|firewatch/, '69185', 'Código 69185: depósito de madeira na base da torre Stone Hills, no Parque Nacional do Monte Kalaga (pista num bilhete roxo).'],
    [/pelican valley|crabshack|caranguejo/, '0072', 'Códigos do posto de pesquisa de Pelican Valley: senha do computador CLEAVES; cofre Titanvault ao lado do computador 0072; teclado da casa de barcos no fim do píer 0212 (lá dentro está a Crabshack VF5).'],
    [/evergreen|tallaloko knife/, '7304', 'Código 7304: sala trancada do andar de cima da Evergreen Cabin (Lago Tallaloko). Só funciona depois do capítulo 2 e dos e-mails dos Quatro Cavaleiros. Dentro está a faca de Tallaloko.'],
    [/\bburg\b/, '80085', 'Código 80085: cofre da BURG Facility 1, debaixo d’água, a oeste de Mile Zero.'],
    [/marbelle/, '955214', 'Código 955214: cofre do térreo do Marbelle Hotel, em Crosstown (pista num bilhete no terraço durante o evento da neblina).'],
    [/sharktooth|russo/, '010317', 'Códigos do primeiro bunker do Russo (Sharktooth Island): porta 010317; cofre do escritório 2975.'],
    [/big pine|iaa|black site/, '085355', 'Código 085355: escotilha da base secreta IAA, no teclado preso num pinheiro, no bosque a oeste de Big Pine.'],
    [/frampton/, '3612', 'Código relatado 3612: porta verde do bunker na ilha leste do grupo Frampton.'],
    [/cottonmouth|44017/, '44017', 'Código 44017: cofre do trailer na margem sudoeste do Lago Cottonmouth (fica embaixo do micro-ondas; a pista são os cartões-postais do trailer).'],
    [/nancy|crawler da nancy/, '6156', 'Código 6156: garagem verde de madeira da Nancy, na costa a nordeste de Grayson, rumo a Moreau. Leia antes o código no computador da cabana da torre de celular de Manifest Canyon, senão a garagem pode abrir vazia. Lá dentro está o Canis Crawler branco da Nancy.'],
    [/red apple|scrumpy|applesauce/, '360782', 'Código 360782: garagem do Red Apple Orchard, perto de Manifest Canyon. A pista é a capa da revista ManlyGaze no sótão do celeiro. Dentro: Declasse Applesauce Bobcat.'],
    [/black eagle/, '789987', 'Códigos do armazém Black Eagle (Balsero): porta do escritório dos fundos 789987; cofre 031462.'],
    [/vanessa|auntie|del rio|growler/, '92665', 'Código 92665: garagem com desenho de laço na Del Rio Boulevard, ao lado do Auntie’s Place (La Perle). A pista está no laptop do apartamento (senha MuffinsQueen15). Dentro: o Pfister Growler rosa da Vanessa.'],
    [/spiderweb|party house|casa de festa/, '092319', 'Código 092319: garagem da casa de festa amarela no extremo nordeste de Key Lento, logo antes da ponte. Dentro: Invetero Spiderweb Coquette.'],
    [/frogswater|stallion/, '120113', 'Código 120113: porta lateral da garagem de madeira em Frogswater, a oeste de Ambrosia (pista num cartão no túnel da mina). Dentro: Emancipator Stallion.'],
    [/belpoint/, '731997', 'Código 731997: cofre do iate virado na costa sul de Belpoint. O código está na parede, ao lado de um quadro. Dentro: relógio B&G Ark Royal Ashore.'],
    [/lavanderia|laundromat|wash house/, '62412', 'Código 62412: cofre de parede da lavanderia abandonada no noroeste de Belville. Entre pelo telhado; o código está embaixo da carta colecionável lá dentro.'],
    [/kudzu|casa abandonada.*emerald|emerald springs — casa/, '23554', 'Código 23554: cofre da casa abandonada (tomada por plantas) de Emerald Springs. Entre pelo buraco do telhado; o código está escrito no telhado da casinha do banheiro. Dentro: dinheiro e uma carta rara.'],
    [/quarto 115|big day/, '4242', 'Código 4242: cofre do quarto 115 do Big Day Motel, no norte de Ambrosia. O homem no banheiro dá o código.'],
    [/uncle jack|stormy|kowalski/, '7869', 'Código 7869: cofre da sala dos fundos da Uncle Jack’s Liquor, em Bayside (o cofre do Stormy). O Tyson Kowalski manda o código por mensagem.'],
    [/gabriella/, '0521', 'Código 0521: cofre Titanvault da sala dos fundos da ponte do cargueiro afundado Gabriella. Precisa de equipamento de mergulho e abre depois de Disputas marítimas. Dentro: dinheiro e a pulseira do Bancroft.'],
    [/payline/, '1046', 'Código 1046: cofre do escritório da Payline Loans (Hamlet Plaza 24/7). A pista são os números destacados acima dos computadores.'],
    [/monte hailes|mount hailes|country club/, '1818', 'Código 1818: cofre do escritório do Mount Hailes Country Club, perto do Lago Leonida. A pista: os dois certificados emoldurados com o número 18.'],
    [/royal bay|deposito da marina/, '0135', 'Código 0135: cofre do escritório do segundo andar da Royal Bay Marina (Watson Bay). São os quatro últimos dígitos do telefone da placa grande.'],
    [/cofre da garagem: ocean beach|cofre da garagem$|garagem de ocean beach/, '02605', 'Código 02605: cofre da garagem de Ocean Beach. Empurre os paletes com um carro e suba no arquivo de aço; dentro está a carta Maleek Rivers (ouro).'],
    [/importacao de charutos|palmis/, '1426', 'Código 1426: abre as portas da sala dos fundos da Palmis Liquor (fachada de importação de charutos, La Perle). Não abre o cofre: ele precisa ser arrombado.'],
    [/southside storage|cheetah 1010|murais 1010/, '1010', 'Código 1010: teclado da garagem Southside Storage, no sul de Salton, depois de achar os 5 murais 1010. Dentro: Grotti Cheetah.'],
    [/decor plaza/, '9010', 'Código 9010: sala de paredes laranja da Decor Plaza.'],
    [/nf hq|thrax|andrew node/, '8554013', 'Código 8554013: teclado do NF HQ / porta da mansão do Andrew Node (casa comprida de Starfish Island), na investigação do Thrax.'],
    [/keyline/, '9946', 'Código relatado 9946: cofre do escritório da Keyline Paint Shop, em Key Lento.'],
    [/prairie court/, '3260', 'Código do cofre da casa de Prairie Court (Port Gellhorn): 3260 ou 6028; muda entre jogos.'],
    [/pawn & gun|pawn and gun/, '8668', 'Cofre da Pawn & Gun de Port Gellhorn: códigos relatados 8668 ou 3110 (muda entre jogos). Se nenhum abrir, ameace o atendente e escolha “Código do cofre?”.'],
    [/escritorio do ultimo andar/, '2217', 'Código relatado 2217: cofre do escritório do último andar (Stockyard / Estaleiro).'],
    [/apollo aggregates|perto de hamlet.*escritorio/, '', 'Sem código: este cofre se abre à força (opção Arrombar), não por teclado.'],
    [/deposito june|june import/, '', 'Sem código: o cofre do Depósito June (June Import & Export) se abre à força (opção Arrombar).'],
  ];

  // Joalherias e lojas: códigos relatados por jogadores, que podem mudar.
  const RELATADOS = [
    [/pawn city/, '3562'], [/blanc & giroux|blanc e giroux/, '1632'], [/covgari/, '0502'], [/icegem/, '2532'],
    [/marshal/, '4688'], [/roval/, '7256'], [/rococo/, '5853'], [/fast cash/, '3916'],
    [/lombank downtown/, '8256 (cofre do escritório)'], [/shorefront ocean beach/, '4300 (cofre do escritório)'], [/fleeca ocean beach/, '5228'], [/fleeca washington beach/, '0541'],
  ];

  // Cofres soltos por área: códigos que jogadores já viram (o jogo sorteia entre eles).
  const AREA = [
    [/capri/, '2526, 4654, 7432, 0660 ou 5287'],
    [/ocean beach/, '4265, 7148, 4300, 0285 ou 9640 (cofre grande); no sul: 6749, 8256, 1561, 1264 ou 2935. No 24/7 de Ocean Beach, o segundo cofre é 1739 (os ímãs da geladeira mostram 0628 e um bilhete manda somar 1 a cada dígito); o primeiro é aleatório'],
    [/washington beach/, '6749, 8256, 1561, 1264 ou 2935'],
    [/centro|downtown|peacock|salton/, '2155, 0541, 8794, 1641 ou 3652'],
    [/transversal|crosstown/, '3340, 3398 ou 0026'],
    [/la perle/, '7448, 4138 ou 7832'],
    [/vespucci/, '0114, 3502, 2865 ou 0205 (cofre da casa ao lado do relógio de luxo)'],
    [/washington island/, '4329, 8880 ou 0401 (apartamento do primeiro andar)'],
    [/catalan key/, '4567 ou 3804 (escritório da casa vigiada)'],
    [/rockridge/, '5454 (cofre grande, relatado)'],
    [/areias poentes|waning sands/, '1282 e 2407 (os dois cofres grandes)'],
    [/ambrosia/, '7468 (cofre médio com teclado)'],
    [/hamlet/, '1046 (Payline Loans); o cofre da Quick Buck é aleatório'],
    [/watson bay/, '0135 (cofre pequeno com teclado da marina)'],
  ];

  const ALEATORIO = 'Código do cofre: não é fixo, muda a cada jogo. Para descobrir: renda o funcionário e escolha “Código do cofre?”, revista o guarda, olhe o computador do escritório (nos bancos) ou procure um bilhete na sala dos fundos.';
  const CAT_ALEATORIO = new Set(['Lojas de conveniência', 'Lojas de bebidas', 'Fast food', 'Roubos rápidos', 'Bancos', 'Empréstimos rápidos', 'Cofres-fortes bancários']);
  const ALEATORIO_NOME = /avery|quick buck|ovni|alien|ufo/;
  const PULAR = /^(Troféus|Dicas|Cheats|Metas|Perdíveis|Atlas)/;

  function addStep(e, text) {
    const st = (e.steps || []);
    if (st.some((s) => txt(s) === text)) return;
    e.steps = [{ id: 'k00', text }, ...st.filter((s) => !/^Código|^Códigos/.test(txt(s)))];
  }

  const POR_ID = {
    'g6io-side-take-out-kitty-litter': 'Código 1999: garagem do laboratório de Balsero (pista no outdoor 1-999-FEMINIST: os quatro primeiros dígitos). Os outros laboratórios não têm teclado.',
    'g6io-side-dunks-robbery-tips': ALEATORIO.replace('Código do cofre:', 'Código do cofre do posto 24/7:'),
    'g6io-side-steal-the-gold-blammer': ALEATORIO.replace('Código do cofre:', 'Código dos cofres e caixas trancadas das quatro lojas:'),
    'g6io-side-yasmanis-payday-loans-jobs': ALEATORIO,
    'g6io-side-tail-the-security-van': 'Código: não precisa. O guarda do carro-forte abre o cofre-forte; entre atrás dele antes que feche.',
    'e0122': 'Código: não precisa. O guarda do carro-forte abre o cofre-forte; entre atrás dele antes que feche.',
    'g6io-side-hometown-heroes': 'Código: não precisa. O cofre do escritório do autódromo já está aberto quando a Lucia chega.',
    'e0401': 'Códigos dos roubos de joias do Yasmani: Casa de Empeño 1680, Richardson Jewelry 6815, Donovan Banks 0104 (digite o zero). Nos outros serviços dele (agências, bancos), o código do cofre muda a cada jogo.',
    'g6io-main-yasmanis-jewelry-jobs': 'Códigos: Casa de Empeño 1680, Richardson Jewelry 6815, Donovan Banks 0104 (digite o zero).',
  };

  function aplicar() {
    for (const [id, t] of Object.entries(POR_ID)) {
      const e = DATA.entries.find((x) => x.id === id) || (window.LEONIDA_EXTRAS || []).find((x) => x.id === id);
      if (e) addStep(e, t);
    }
    const todas = DATA.entries.concat(window.LEONIDA_EXTRAS || []);
    for (const e of todas) {
      if (PULAR.test(e.cat || '')) continue;
      const alvo = norm(`${e.title} ${e.where || ''}`);
      const corpo = norm([e.title, e.where, e.how, JSON.stringify(e.facts || {}), ...(e.steps || []).map(txt)].join(' '));
      const fala = /codigo|cofre|teclado|senha|keypad|combina|porta trancada|garagem trancada/.test(corpo);
      const fixo = FIXOS.find(([re]) => re.test(alvo));
      if (fixo && (fala || /^Cofre|^Veículos|^Armas/.test(e.cat || ''))) {
        if (fixo[1] && !e.code && !CAT_ALEATORIO.has(e.cat)) e.code = fixo[1];
        addStep(e, fixo[2]);
        continue;
      }
      if (!fala && !CAT_ALEATORIO.has(e.cat)) continue;
      const rel = RELATADOS.find(([re]) => re.test(alvo));
      if (rel) {
        addStep(e, `Código do cofre relatado por jogadores: ${rel[1]}. Pode mudar entre jogos; se não abrir, renda o funcionário e escolha “Código do cofre?”.`);
        continue;
      }
      if (CAT_ALEATORIO.has(e.cat) || ALEATORIO_NOME.test(alvo)) {
        if (/ovni|alien|ufo/.test(alvo) && /teclado|codigo/.test(corpo)) {
          addStep(e, 'Código: o teclado do bunker do OVNI (perto de South Point Airfield) usa os números 1, 2, 3 e 4 numa ordem que muda a cada jogo; a ordem certa aparece no próprio local.');
        } else addStep(e, ALEATORIO);
        continue;
      }
      if (POR_ID[e.id]) continue;
      if (e.cat === 'Relógios de luxo' && /cofre/.test(corpo)) {
        const area = AREA.find(([re]) => re.test(alvo));
        addStep(e, `Código: este relógio fica num cofre sem código fixo confirmado. ${area ? `Códigos já vistos em cofres desta área: ${area[1]}. ` : ''}A pista costuma estar no próprio local (bilhete, computador, quadro ou mapa da parede).`);
        continue;
      }
      if (/^Cofre/.test(e.cat || '') || e.cat === 'Operações criminosas') {
        if (e.code || /\b\d{4,8}\b/.test((e.steps || []).map(txt).join(' '))) continue;
        const area = AREA.find(([re]) => re.test(alvo));
        addStep(e, `Código: nenhum código fixo confirmado para este cofre. ${area ? `Códigos já vistos em cofres desta área: ${area[1]}. ` : ''}Se não abrir, procure a pista no próprio local (bilhete, computador, mapa da parede, cartão do mapa) ou renda alguém e pergunte; cofres sem teclado se abrem à força (Arrombar).`);
      }
    }
  }
  aplicar();
  window.addEventListener('load', () => { try { aplicar(); } catch (err) { console.warn(err); } });
})();
