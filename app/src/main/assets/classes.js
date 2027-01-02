/* Guia de Leonida — a Lista organizada como os menus do jogo.
   Veículos pelas classes do jogo (com Serviço e Distintos em subclasses), armas sem a classe repetida no nome,
   Colecionáveis (Cartas, Locais de WAiNK, Arte de rua, Murais 1010, Exploração) e Crime e dinheiro.
   O mesmo carro nas listas do Randy, do Moses, do Wyman e na classe dele fica marcado junto.
   Nada aqui muda os ids das fichas: o progresso salvo continua valendo. */
(function () {
  /* ================= Nomes dos pontos em português ================= */
  // A tradução automática deixava nomes genéricos pela metade ("Cocaine (de madeira caixa)", "Dolphin Mailbox", "Towable ATM").
  // Aqui vão os nomes certos; nomes próprios (lojas, prédios, ilhas) ficam como estão.
  if (typeof cartography !== 'undefined' && cartography) {
    const NOMES_PT = {"Shipwreck":"Naufrágio","Two Bags of Cocaine ($640)":"Dois sacos de cocaína ($640)","Money Box ($398)":"Caixa de dinheiro ($398)","Small Bag of Drugs (under the bridge)":"Saquinho de drogas (embaixo da ponte)","Shrooms Stash ($240)":"Cogumelos escondidos ($240)","Weed Bricks":"Tijolos de maconha","Bags of Acid ($300-$450)":"Sacos de ácido ($300 a $450)","Lockbox ($244) - Boat House":"Cofrinho ($244) — casa de barcos","Bags of Acid (boat house)":"Sacos de ácido (casa de barcos)","Shrooms Stash (toilet)":"Cogumelos escondidos (vaso sanitário)","Three Bags of Cocaine (floating box)":"Três sacos de cocaína (caixa boiando)","Aqua Stadium Weed Stash":"Maconha escondida no Aqua Stadium","Money":"Dinheiro","Swamp Car Trunk Stash":"Esconderijo no porta-malas (pântano)","Crystal Stash (Keyline Paint Shop)":"Cristal escondido (Keyline Paint Shop)","Cash and Cocaine Stash":"Dinheiro e cocaína escondidos","Purple Drank":"Purple drank","Cannabis Stash (gas station roof)":"Maconha escondida (telhado do posto)","Weed Stash (boarded-up shack)":"Maconha escondida (barraco fechado com tábuas)","Weed Stash (house)":"Maconha escondida (casa)","Pills Stash":"Comprimidos escondidos","LSD Stash (bus)":"LSD escondido (ônibus)","Macizo Cigars":"Charutos Macizo","Dead Man's Wallet":"Carteira do morto","Cocaine Crate":"Caixa de cocaína","Pills Stash (gold mine)":"Comprimidos escondidos (mina de ouro)","Bag of Cocaine (pool)":"Saco de cocaína (piscina)","Crystal Stash":"Cristal escondido","Shrooms Stash":"Cogumelos escondidos","Cash Box ($300)":"Caixa de dinheiro ($300)","$330 cash in box south side of this building":"$330 numa caixa no lado sul do prédio","Cocaine Bags (underwater)":"Sacos de cocaína (debaixo d’água)","Weed Stash (fireplace)":"Maconha escondida (lareira)","Acid Stash (bedroom)":"Ácido escondido (quarto)","Weed Stash (stranded house)":"Maconha escondida (casa isolada)","Weed Stash (fridge)":"Maconha escondida (geladeira)","Secret Bunker (tank)":"Bunker secreto (tanque)","Weed Stash (grow room)":"Maconha escondida (sala de cultivo)","Weed (table behind the house)":"Maconha (mesa atrás da casa)","Donnie's Sunken Boat (cocaine)":"Barco afundado do Donnie (cocaína)","Cocaine (garage)":"Cocaína (garagem)","Weed Packages":"Pacotes de maconha","Jason's Rainy Day Funds":"Reserva de emergência do Jason","Cocaine (wooden box)":"Cocaína (caixa de madeira)","Cocaine (underwater)":"Cocaína (debaixo d’água)","Greenhouse Weed":"Maconha da estufa","Weed (table with a bong)":"Maconha (mesa com um bong)","Biker Caravan Stash":"Esconderijo do trailer dos motoqueiros","Cocaine (hot rod trunk)":"Cocaína (porta-malas do hot rod)","Donnie's Stash":"Esconderijo do Donnie","Shrooms (under the logs)":"Cogumelos (debaixo dos troncos)","Shrooms Stash ($300)":"Cogumelos escondidos ($300)","Weed (2 bags)":"Maconha (2 sacos)","Purple Drank and Weed":"Purple drank e maconha","Weed (2) and Cash":"Maconha (2) e dinheiro","Pills":"Comprimidos","Crystal":"Cristal","Cocaine Bags (tower)":"Sacos de cocaína (torre)","Crate":"Caixote","Wallet (phone box)":"Carteira (cabine telefônica)","Pills (crate)":"Comprimidos (caixote)","Pills (toilet)":"Comprimidos (vaso sanitário)","Cocaine Crate (Hillcroft Pasture)":"Caixa de cocaína (Hillcroft Pasture)","Drugs (red shack)":"Drogas (barraco vermelho)","Purple Drank (garage)":"Purple drank (garagem)","Crystal (Hollow Earther's camper)":"Cristal (trailer do terraoquista)","Weed Grow (garage)":"Cultivo de maconha (garagem)","Drug Lab":"Laboratório de drogas","Hanging Sofa ($200)":"Sofá suspenso ($200)","Cocaine Lab Stash ($1,200)":"Esconderijo do laboratório de cocaína ($1.200)","Pills (tiger cage)":"Comprimidos (jaula do tigre)","Weed and Purple Drank":"Maconha e purple drank","Drugs (flamingo pickup)":"Drogas (picape do flamingo)","Weed Stash (apartment)":"Maconha escondida (apartamento)","Cash and Cocaine (office)":"Dinheiro e cocaína (escritório)","Cash (wall vent)":"Dinheiro (duto de ventilação)","Weed (2 bags, porch)":"Maconha (2 sacos, varanda)","Weed (derailed train)":"Maconha (trem descarrilado)","Anabolics":"Anabolizantes","Sticky Bombs and Wallet (crate)":"Bombas adesivas e carteira (caixote)","Cash Box":"Caixa de dinheiro","Weed and Cash (M7 store)":"Maconha e dinheiro (loja da M7)","Cash Box (garage)":"Caixa de dinheiro (garagem)","Cash Box and Scuba Gear (garage)":"Caixa de dinheiro e equipamento de mergulho (garagem)","Black Lockbox (3rd-floor bedroom)":"Cofrinho preto (quarto do 3º andar)","Crystal Meth":"Metanfetamina","Weed (treehouse)":"Maconha (casa na árvore)","Brick of Cocaine (green light)":"Tijolo de cocaína (luz verde)","Jewelry":"Joias","Weed Bag":"Saco de maconha","Drug Stash (trailer)":"Drogas escondidas (trailer)","Weed Stash (cabin)":"Maconha escondida (cabana)","Purple Drank and Weed (building)":"Purple drank e maconha (prédio)","Weed Stash (box)":"Maconha escondida (caixa)","Cocaine Stash (washing machine)":"Cocaína escondida (máquina de lavar)","Makeshift Toilet Stash":"Esconderijo no banheiro improvisado","Wallet (trailer)":"Carteira (trailer)","Jewelry (main bedroom)":"Joias (quarto principal)","Weed (pallet behind the yellow box)":"Maconha (palete atrás da caixa amarela)","Cash (electrical box, store roof)":"Dinheiro (caixa de luz, telhado da loja)","Shrooms (by the sofa)":"Cogumelos (perto do sofá)","Weed (ruins)":"Maconha (ruínas)","Cash Box (Andy's bedroom)":"Caixa de dinheiro (quarto do Andy)","Ecstasy (pawn shop garage)":"Ecstasy (garagem da loja de penhores)","Weed (two bags, in the drawer)":"Maconha (dois sacos, na gaveta)","Jewelry (Marina warehouse)":"Joias (depósito da marina)","Weed (7 bags, on the table)":"Maconha (7 sacos, na mesa)","Pills (apartment above the pharmacy)":"Comprimidos (apartamento em cima da farmácia)","Stash Bag (June Warehouse)":"Bolsa escondida (June Warehouse)","Cocaine (green luggage bag)":"Cocaína (mala verde)","Pills (convenience store bathroom)":"Comprimidos (banheiro da loja de conveniência)","Cannabis Vape Oil (Ramon's Groceries)":"Óleo de maconha para vape (Ramon's Groceries)","Cash (men's bathroom)":"Dinheiro (banheiro masculino)","Cash (wall vent, back rooms)":"Dinheiro (duto de ventilação, salas dos fundos)","Wooden Boxes (grenade launcher, wallet)":"Caixas de madeira (lança-granadas e carteira)","Weed (rooftop)":"Maconha (telhado)","Cocaine (rooftop)":"Cocaína (telhado)","Wall vent (Cash)":"Duto de ventilação (dinheiro)","Harvest Market":"Harvest Market","Cocaine (in the tree)":"Cocaína (na árvore)","Cash in fireplace":"Dinheiro na lareira","Poisened house with cash and drugs":"Casa envenenada com dinheiro e drogas","Cash":"Dinheiro","Jewelry (bedroom upstairs)":"Joias (quarto no andar de cima)","Weed (on the railing)":"Maconha (no corrimão)","Metal Box (with weed)":"Caixa de metal (com maconha)","Adrenaline Pills in First Aid Box":"Comprimidos de adrenalina na caixa de primeiros socorros","Money Box (security room)":"Caixa de dinheiro (sala da segurança)","Crystal (car next to a gnome)":"Cristal (carro ao lado de um gnomo)","Drug Stash and Cash":"Drogas escondidas e dinheiro","Wall Vent Cash (Kitty Litter Lab)":"Dinheiro no duto de ventilação (laboratório Kitty Litter)","Black Box (site office)":"Caixa preta (escritório da obra)","Candy Cane Fishing Lure":"Isca de pesca de bengala doce","Weed Stash (big tree)":"Maconha escondida (árvore grande)","Three Bags of Cocaine (garage)":"Três sacos de cocaína (garagem)","Car Trunk Loot":"Saque no porta-malas","Wooden Crate (Trauma Kit and Adrenaline)":"Caixote de madeira (kit de trauma e adrenalina)","Black Loot Box (fruit stand)":"Caixa de saque preta (banca de frutas)","Black Loot Box (near the hot dog stand)":"Caixa de saque preta (perto da barraca de cachorro-quente)","Four Bags of Cocaine (plane wreck)":"Quatro sacos de cocaína (destroços do avião)","Cocaine in Shallow Water":"Cocaína na água rasa","Jewelry Box (wrecked boat)":"Porta-joias (barco destruído)","Cocaine (wooden crate)":"Cocaína (caixote de madeira)","Toolbox (car wash)":"Caixa de ferramentas (lava-rápido)","Cash Box (McCarthy's Fresh Fruit & Veg)":"Caixa de dinheiro (McCarthy's Fresh Fruit & Veg)","Weed Jar (by the gnome)":"Pote de maconha (perto do gnomo)","Jewelry Box ($67,200)":"Porta-joias ($67.200)","Cash ($10,000+, Raul's garage)":"Dinheiro (mais de $10.000, garagem do Raul)","Drugs (packages around the room)":"Drogas (pacotes pela sala)","Cash (wall vent, Kitty Litter Lab)":"Dinheiro (duto de ventilação, laboratório Kitty Litter)","Weed and Shrooms (tower)":"Maconha e cogumelos (torre)","Cocaine (upstairs crate)":"Cocaína (caixote no andar de cima)","Lockbox (table behind the sofas)":"Cofrinho (mesa atrás dos sofás)","Weed (back room)":"Maconha (sala dos fundos)","Weed (second floor)":"Maconha (segundo andar)","Drugs (on the table)":"Drogas (na mesa)","Drugs (hovercraft)":"Drogas (hovercraft)","Crystal (2 bags, trailer)":"Cristal (2 sacos, trailer)","Cocaine Brick (toilet)":"Tijolo de cocaína (vaso sanitário)","Weed Package (shoreline)":"Pacote de maconha (beira-mar)","Cocaine Bag (boat)":"Saco de cocaína (barco)","Black Loot Box (cash)":"Caixa de saque preta (dinheiro)","Purple Drank (warehouse table)":"Purple drank (mesa do depósito)","EJ's Loot Bag":"Sacola de saque do EJ","Wallet (antenna mast)":"Carteira (torre de antena)","Drugs (Mannequin House)":"Drogas (Casa dos Manequins)","Acid and Shrooms":"Ácido e cogumelos","Weed (garage shelf)":"Maconha (prateleira da garagem)","Weed":"Maconha","Drug Camp":"Acampamento de drogas","Cash and Frisbee (car trunk)":"Dinheiro e frisbee (porta-malas)","Shrooms (Burg Facility 5)":"Cogumelos (Burg Facility 5)","Cash Box (staff-only pallet room)":"Caixa de dinheiro (sala de paletes só para funcionários)","Stash Bag (cartel boat, lower deck)":"Bolsa escondida (barco do cartel, convés inferior)","Cocaine (top floor table)":"Cocaína (mesa do último andar)","Cash Box (storage room behind the garage)":"Caixa de dinheiro (depósito atrás da garagem)","Cash ($650, gas mart 2nd floor)":"Dinheiro ($650, 2º andar da loja do posto)","Cocaine ($600, bedroom)":"Cocaína ($600, quarto)","Purple Drank and Acid (living room)":"Purple drank e ácido (sala de estar)","Purple Drank (bathroom)":"Purple drank (banheiro)","Acid and Purple Drank (Aqua Stadium)":"Ácido e purple drank (Aqua Stadium)","Cash (fireplace)":"Dinheiro (lareira)","Floor Vent Cash":"Dinheiro no duto do chão","Cash Envelope (dining table)":"Envelope de dinheiro (mesa de jantar)","Purple Drank (trailer bathroom)":"Purple drank (banheiro do trailer)","Shrooms and Acid (hobo camp)":"Cogumelos e ácido (acampamento de mendigos)","Cocaine (bag in the bushes)":"Cocaína (saco no mato)","Cash Box (office filing cabinet)":"Caixa de dinheiro (arquivo do escritório)","Purple Drank (scam call center)":"Purple drank (central de golpes)","Purple Drank and Ecstasy (beach)":"Purple drank e ecstasy (praia)","Weed (mini fridge)":"Maconha (frigobar)","Weed (below the card)":"Maconha (embaixo da carta)","Cash Box (Vulcar Marine)":"Caixa de dinheiro (Vulcar Marine)","Runaway Bag (shed, code 0212)":"Mala de fuga (galpão, código 0212)","Drug Stash (cave)":"Drogas escondidas (caverna)","Purple Drank (TV cabinet)":"Purple drank (rack da TV)","Weed (bedroom bed)":"Maconha (cama do quarto)","Cocaine (underwater pallet)":"Cocaína (palete debaixo d’água)","Pills Stash (by the railway)":"Comprimidos escondidos (perto da ferrovia)","Ecstasy (living room table)":"Ecstasy (mesa da sala)","Drugs (backyard table)":"Drogas (mesa do quintal)","Crystal (abandoned freight car)":"Cristal (vagão de carga abandonado)","Black Loot Box (storage room)":"Caixa de saque preta (depósito)","Cocaine (sunken boat)":"Cocaína (barco afundado)","Cocaine (grounded red boat)":"Cocaína (barco vermelho encalhado)","Weed Package (by the lantern)":"Pacote de maconha (perto do lampião)","Shrooms (overturned truck)":"Cogumelos (caminhão tombado)","Cocaine (balcony table)":"Cocaína (mesa da sacada)","Wallet (yacht)":"Carteira (iate)","Weed (balcony)":"Maconha (sacada)","Ecstasy (Burg Facility 3 vessel)":"Ecstasy (navio da Burg Facility 3)","Cocaine (Vespucci Mansion table)":"Cocaína (mesa da Vespucci Mansion)","Clutch Bags (yoga studio garage)":"Bolsas de mão (garagem do estúdio de ioga)","Drugs (house)":"Drogas (casa)","Cocaine (rear bedroom nightstand)":"Cocaína (criado-mudo do quarto dos fundos)","Weed (under the bed)":"Maconha (embaixo da cama)","Shrooms (dining room table)":"Cogumelos (mesa da sala de jantar)","Cash Box (behind the motorcycle spawn)":"Caixa de dinheiro (atrás de onde fica a moto)","Drugs (bed, next to the card)":"Drogas (cama, ao lado da carta)","Pills (second crate)":"Comprimidos (segundo caixote)","Shrooms (in the water)":"Cogumelos (na água)","Weed (billboard)":"Maconha (outdoor)","Weed (next to the couch)":"Maconha (ao lado do sofá)","Cocaine (trailer)":"Cocaína (trailer)","Cash Box (garage office)":"Caixa de dinheiro (escritório da garagem)","Crystal Meth (cat house)":"Metanfetamina (casa dos gatos)","Cash and Drugs (Lock'N'Store unit)":"Dinheiro e drogas (box do Lock'N'Store)","Pills (living room)":"Comprimidos (sala de estar)","Pills and Purple Drank (store shelves)":"Comprimidos e purple drank (prateleiras da loja)","Clutch Bag (garage)":"Bolsa de mão (garagem)","Drug Bag (hangar)":"Sacola de drogas (hangar)","Cocaine in Sunken Car":"Cocaína no carro afundado","Cash (RHIB boat)":"Dinheiro (bote inflável RHIB)","Weed (table)":"Maconha (mesa)","Cocaine (two half bricks)":"Cocaína (dois meios tijolos)","Black Loot Box (office desk)":"Caixa de saque preta (mesa do escritório)","Purple Drank (office kitchen)":"Purple drank (copa do escritório)","Cash Box (gas station office)":"Caixa de dinheiro (escritório do posto)","Shrooms (shallow water)":"Cogumelos (água rasa)","Weed and Purple Drank (garage)":"Maconha e purple drank (garagem)","Lockbox (by the basketball hoop)":"Cofrinho (perto da cesta de basquete)","Lockbox (office)":"Cofrinho (escritório)","Speed Boat Cocaine":"Cocaína na lancha","Stranded Boat Cocaine":"Cocaína no barco encalhado","Abandoned Train Car Stash":"Esconderijo no vagão abandonado","Tower Stash":"Esconderijo na torre","Half Brick of Cocaine":"Meio tijolo de cocaína","Wooden Crate (boat)":"Caixote de madeira (barco)","Wooden Crate (under the bridge)":"Caixote de madeira (embaixo da ponte)","Weed Stash (mailbox)":"Maconha escondida (caixa de correio)","Dolphin Mailbox":"Caixa de correio de golfinho","Dolphin Mailbox (cash)":"Caixa de correio de golfinho (dinheiro)","Pink Dolphin Mailbox":"Caixa de correio de golfinho rosa","Mailbox (use Focus)":"Caixa de correio (use o Foco)","Mailbox (Use focus)":"Caixa de correio (use o Foco)","Mailbox":"Caixa de correio","Mailbox (cash)":"Caixa de correio (dinheiro)","Walrus Mailbox":"Caixa de correio de morsa","Yellow Loot Box (mailbox)":"Caixa de saque amarela (caixa de correio)","Manatee Mailbox":"Caixa de correio de peixe-boi","Mailbox (shoot it open)":"Caixa de correio (abra com um tiro)","Mailbox (slap it open)":"Caixa de correio (abra com um tapa)","Mailbox (camp)":"Caixa de correio (acampamento)","Mailbox (in front of the house)":"Caixa de correio (na frente da casa)","Mailbox (dolphin)":"Caixa de correio (golfinho)","Mailbox (punch it open)":"Caixa de correio (abra com um soco)","Mailbox (shoot it)":"Caixa de correio (dê um tiro nela)","Parachute Box":"Caixa de paraquedas","Parachute (climb to the top)":"Paraquedas (suba até o alto)","Parachute (silver silo)":"Paraquedas (silo prateado)","Body Armor":"Colete à prova de balas","Body Armor (Dexter's bed)":"Colete à prova de balas (cama do Dexter)","Parachute (Badger R&D Tower)":"Paraquedas (torre da Badger R&D)","Parachute (radio tower)":"Paraquedas (torre de rádio)","Parachute (Effluvia roof)":"Paraquedas (telhado do Effluvia)","Parachute":"Paraquedas","Parachute (Flash FM transmitter)":"Paraquedas (transmissor da Flash FM)","Parachutes (rooftop)":"Paraquedas (telhado)","Scuba Gear (jetty)":"Equipamento de mergulho (molhe)","Parachute (tower)":"Paraquedas (torre)","4 Parachutes (roof)":"4 paraquedas (telhado)","Scuba Gear (last dock)":"Equipamento de mergulho (último píer)","Parachute (crane)":"Paraquedas (guindaste)","Parachute (roof)":"Paraquedas (telhado)","Parachute (rooftop box)":"Paraquedas (caixa no telhado)","Parachute (heliport)":"Paraquedas (heliponto)","Parachutes (parking garage roof)":"Paraquedas (telhado do estacionamento)","Parachute (Coast Guard radio tower)":"Paraquedas (torre de rádio da Guarda Costeira)","Parachute (South Kelly County radio tower)":"Paraquedas (torre de rádio do sul do Condado de Kelly)","Parachutes (Bayside Lofts roof)":"Paraquedas (telhado do Bayside Lofts)","Scuba Gear (garage door)":"Equipamento de mergulho (porta da garagem)","Parachute (top of the tower)":"Paraquedas (no alto da torre)","Parachute (Rockridge Hospital)":"Paraquedas (Hospital de Rockridge)","Parachute (hotel roof)":"Paraquedas (telhado do hotel)","Parachute (Southern Hamlet)":"Paraquedas (sul de Hamlet)","Parachute (north tower)":"Paraquedas (torre norte)","Parachute (Penmarch radio tower)":"Paraquedas (torre de rádio de Penmarch)","Parachute (Annabelle tower roof)":"Paraquedas (telhado da torre Annabelle)","Parachute (Hotel Sapphire roof)":"Paraquedas (telhado do Hotel Sapphire)","Scuba Gear (dock)":"Equipamento de mergulho (píer)","Scuba Gear (Burg Facility 3 vessel)":"Equipamento de mergulho (navio da Burg Facility 3)","Scuba Gear (beach tent)":"Equipamento de mergulho (barraca da praia)","Nuestra Señora de la Noche Treasure 1/7":"Tesouro do Nuestra Señora de la Noche (1 de 7)","Nuestra Señora de la Ética Laxa Treasure":"Tesouro do Nuestra Señora de la Ética Laxa","Gold Doubloon":"Dobrão de ouro","Ancient Bracelet (under the sea base)":"Bracelete antigo (embaixo da base submarina)","Gold Doubloon (Nuestra Señora del Ocio)":"Dobrão de ouro (Nuestra Señora del Ocio)","Gold Doubloon (Nuestra Señora del Ocio) #2":"Dobrão de ouro (Nuestra Señora del Ocio) · nº 2","Gold Doubloon (Nuestra Señora del Ocio) #3":"Dobrão de ouro (Nuestra Señora del Ocio) · nº 3","Kenton's Treasure (Burg Facility)":"Tesouro do Kenton (Burg Facility)","Styling Magazine: Lucia Make-up":"Revista de estilo: maquiagem da Lucia","Styling Magazine (Waink scan)":"Revista de estilo (escaneie com o WAiNK)","Tattoo Magazine (under the bridge)":"Revista de tatuagem (embaixo da ponte)","Magazine rack: 247 - Hamlet":"Banca de revistas: 247 de Hamlet","Ed Comics Universe comics (magazine racks)":"Gibis do Universo da ED Comics (bancas de revista)","Book: Martha and Lyle's Scrapbook":"Livro: álbum de recortes da Martha e do Lyle","Magazine (behind Neptune Rises)":"Revista (atrás do Neptune Rises)","Watchpost Log Book":"Diário do posto de vigia","Watch guard logbook":"Diário do vigia","Fire Watch Logbook (Switchback)":"Diário de vigia florestal (Switchback)","Tattoo Magazine (Electric Fang Tattoo)":"Revista de tatuagem (Electric Fang Tattoo)","Tattoo Magazine: Stranded Merchandise":"Revista de tatuagem: Stranded Merchandise","Lovers Logbook":"Diário dos amantes","Rodgers Ranch & Shooting Range Brochure":"Folheto do Rodgers Ranch & Shooting Range","King Gator Adventure Golf Brochure":"Folheto do King Gator Adventure Golf","Gellhorn International Raceway Brochure":"Folheto do Gellhorn International Raceway","Legendary Deer":"Cervo lendário","Albino Alligator":"Jacaré albino","Unique Bear (tranquilized)":"Urso único (com tranquilizante)","Albino American Alligator":"Jacaré-americano albino","North American White River Otter":"Lontra-branca-norte-americana","Albino Alligator (Leaf Links)":"Jacaré albino (Leaf Links)","Unique Rabbit (soot-spotted cottontail)":"Coelho único (coelho-de-rabo-de-algodão manchado)","Mutant American Crocodile":"Crocodilo-americano mutante","Albino Gators":"Jacarés albinos","Mutated American Crocodiles":"Crocodilos-americanos mutantes","Karkinos (Giant Crab)":"Karkinos (caranguejo gigante)","Unique wild hog":"Javali único","Pristine Northern Albino Raccoon":"Guaxinim albino do norte (perfeito)","Blue Peacocks":"Pavões azuis","Mutant Pelican":"Pelicano mutante","White-tailed Buck":"Cervo-de-cauda-branca (macho)","Whitetail Doe":"Cervo-de-cauda-branca (fêmea)","Legendary Gang Panther":"Pantera lendária da gangue","Leonida Black Panther (den)":"Pantera-negra de Leonida (toca)","Gomez (unique cat)":"Gomez (gato único)","Pfister sports car":"Esportivo da Pfister","R33 Skyline-style Sports Car":"Esportivo no estilo Skyline R33","Delaney Racing Car":"Carro de corrida da Delaney","Garage Tigers":"Tigres na garagem","Mamba GT Shell (Wyman's request)":"Carcaça do Mamba GT (pedido do Wyman)","Jet Ski (trailer)":"Jet ski (na carreta)","Tractor Trailer":"Carreta","Small Plane (hangar)":"Avião pequeno (hangar)","Pegassi Interceptor (police recruitment event)":"Pegassi Interceptor (evento de recrutamento da polícia)","Military Helicopter":"Helicóptero militar","Coast Guard Helicopter":"Helicóptero da Guarda Costeira","Truck (garage)":"Caminhão (garagem)","Water Helicopter":"Helicóptero anfíbio","Lowrider (garage)":"Lowrider (garagem)","Cargo Ship (drivable)":"Navio cargueiro (dá para pilotar)","Bucket Truck":"Caminhão com cesto aéreo","Cement Truck":"Betoneira","Grapple Truck":"Caminhão com garra","Rare Bicycle":"Bicicleta rara","Golden Jet Ski (garage)":"Jet ski dourado (garagem)","Pink Speedboat":"Lancha rosa","Pink Gallivanter Baller II":"Gallivanter Baller II rosa","Manga-Livery Hatchback":"Hatch com pintura de mangá","No Flusher Tag 6: Mariposa Avenue":"Marca Sem Descarga 6: Mariposa Avenue","No Flusher Tag 12: Tootsie Katz":"Marca Sem Descarga 12: Tootsie Katz","No Flusher Tag: Downtown Pawn":"Marca Sem Descarga: Downtown Pawn","No Flusher Tag: Peewee's (Rockridge)":"Marca Sem Descarga: Peewee's (Rockridge)","Sisters of the Sea (Dodos Rising protesters)":"Sisters of the Sea (manifestantes do Dodos Rising)","Changing Bag (swimwear)":"Bolsa de troca (roupa de banho)","Shiners (Sunglasses Boutique)":"Shiners (ótica)","Gentrificator Mask":"Máscara do Gentrificador","Stunst Jump LTF Airfield":"Salto acrobático: aeródromo LTF","Peacock Estate Stunt Jump":"Salto acrobático: Peacock Estate","Towable ATM":"Caixa eletrônico rebocável","ATM":"Caixa eletrônico","Electric Vehicle Charger":"Carregador de carro elétrico","EV Charger":"Carregador de carro elétrico","ReVolt America Electric Charging Station":"Posto de recarga ReVolt America","Alpha Gas Station":"Posto Alpha Gas","Xero Gas Station":"Posto Xero Gas","Arrow Gas Station":"Posto Arrow Gas","Port Gellhorn Gas Station":"Posto de Port Gellhorn","Xero Gas Station (Crosstown)":"Posto Xero Gas (Crosstown)","Xero Gas Station (Capri North)":"Posto Xero Gas (norte de Capri)","Xero Gas Station (Waning Sands)":"Posto Xero Gas (Waning Sands)","Southside Gas Station (North)":"Posto de Southside (norte)","Car Meet: La Perle house":"Encontro de carros: casa de La Perle"};
    const CONDADO = (s) => s.replace(/\b(Kelly|Lummox|Leonard|Mariana|Grassrivers) County\b/g, 'Condado de $1');
    const NUM = (s) => CONDADO(s).replace(/\s*#(\d+)$/, ' · nº $1');
    const PADROES = [
      [/^(.+?) Gas Station(?: \((.+)\))?((?: ·.*)?)$/, (m) => `Posto ${/County$/.test(m[1]) ? 'do ' + CONDADO(m[1]) : m[1]}${m[2] ? ' (' + ({ North: 'norte', South: 'sul', East: 'leste', West: 'oeste', 'Capri North': 'norte de Capri', 'Capri South': 'sul de Capri' }[m[2]] || m[2]) + ')' : ''}${m[3] || ''}`],
      [/^Towable ATM\b(.*)$/, (m) => 'Caixa eletrônico rebocável' + NUM(m[1])],
      [/^ATM\b(.*)$/, (m) => 'Caixa eletrônico' + NUM(m[1])],
      [/^(?:EV|Electric Vehicle) Charger\b(.*)$/, (m) => 'Carregador de carro elétrico' + NUM(m[1])],
    ];
    const emPT = (nome) => {
      const n = String(nome || '').trim();
      if (NOMES_PT[n]) return NOMES_PT[n];
      for (const [re, f] of PADROES) { const m = re.exec(n); if (m) return f(m); }
      return '';
    };
    window.leonidaNomePT = emPT;
    for (const p of cartography.pins) {
      const pt = emPT(p.nameOrig || p.name);
      if (pt && pt !== p.namePT) { p.namePT = pt; p.searchText = `${p.searchText || ''} ${pt}`; }
    }
    // os títulos das fichas ligadas a esses lugares também vinham em inglês
    for (const e of DATA.entries) {
      const pt = emPT(e.title);
      if (pt && pt !== e.title) { e.nameEN = e.nameEN || e.title; e.title = pt; }
    }
  }

  'use strict';
  if (typeof DATA === 'undefined') return;
  const byId = new Map(DATA.entries.map((e) => [e.id, e]));
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  /* Ordem dos tipos dentro de cada seção da Lista (o resto vem depois, em ordem alfabética) */
  const ORDEM = {};
  let n = 0;
  const ordem = (...nomes) => { for (const x of nomes) ORDEM[x] = n++; };
  window.LEONIDA_ORDEM_TIPOS = ORDEM;

  // Uma ficha num tipo da Lista: com grupo (subclasse) ou numa lista direta
  function tipo(e, nome, grupo, ordemGrupo, tema) {
    e.listaTipo = nome;
    if (tema) e.listaTema = tema;
    if (grupo) {
      e.wreck = grupo; e.wreckOrder = ordemGrupo; e.wreckLabel = 'grupos'; e.listaPlana = false;
    } else {
      delete e.wreck; delete e.wreckOrder; delete e.wreckLabel; e.listaPlana = true;
    }
  }

  /* ================= Coleções da Lista feitas a partir dos pontos do mapa ================= */
  // As fichas antigas destas coleções vinham de outra fonte, sem posição: não davam para ligar ao ponto certo.
  // Agora cada ponto do mapa é uma ficha (marcar uma marca o outro). Quem já tinha marcado fichas antigas
  // fica com a mesma quantidade marcada em cada bairro (só na primeira vez que abre esta versão).
  if (typeof cartography !== 'undefined' && cartography && typeof guideByPin !== 'undefined' && typeof pinByGuide !== 'undefined') {
    const CHAVE_MIG = 'leonida-colecoes-mapa-v1';
    let migradas = {};
    try { migradas = JSON.parse(localStorage.getItem(CHAVE_MIG) || '{}') || {}; } catch (_) { migradas = {}; }
    const semPrefixo = (n) => String(n || '').replace(/^.*?\bsafe\b\s*[-:–]\s*/i, '').replace(/^cofre\b\s*[-:–]?\s*/i, '').replace(/\s*\(.*?\)\s*/g, ' ').trim();
    // conjunto da obra pelo nome em inglês do ponto, quando o mapa do Jean não traz
    const AHOL_EN = [[/armchair/i, 'Poltronas'], [/mattress/i, 'Colchões'], [/wheel/i, 'Aros'], [/tire/i, 'Pneus'], [/chair/i, 'Cadeiras'], [/pallet/i, 'Paletes'],
      [/bucket/i, 'Baldes'], [/container/i, 'Recipientes'], [/cone/i, 'Cones'], [/fridge|refrigerator/i, 'Geladeiras'], [/\btv/i, 'TVs']];
    const conjuntoAhol = (n) => { const c = AHOL_EN.find(([re]) => re.test(n)); return c ? `Geografias do Lixo - ${c[1]}` : 'Arte de rua do Ahol'; };
    const COLECOES = [
      ['Meteoritos', (p) => p.kind === 'meteorite', () => 'Meteorito'],
      ['Flamingos de cocaína', (p) => p.kind === 'flamingo', () => 'Flamingo de cocaína'],
      ['Dobrões de ouro', (p) => p.kind === 'doubloon', () => 'Dobrão de ouro'],
      ['Contêineres da Scoop', (p) => p.kind === 'scoop', (p) => (p.grupoJeanCol === 'native_scoop_crates' || /\b(box|crate)\b/i.test(p.name) ? 'Caixa da Scoop' : 'Contêiner da Scoop')],
      ['Caixas de saque amarelas', (p) => p.kind === 'loot' && p.lootTipo !== 'telefone', () => 'Caixa de saque amarela'],
      ['Telefones públicos amarelos', (p) => p.kind === 'loot' && p.lootTipo === 'telefone', () => 'Telefone público amarelo'],
      ['Arte de rua do Ahol', (p) => p.kind === 'streetart', (p) => p.nomeJean || conjuntoAhol(p.name)],
      ['Relógios de luxo', (p) => p.kind === 'watch', (p) => p.nomeJean || 'Relógio de luxo'],
      ['Esconderijos e pacotes', (p) => p.kind === 'package', (p) => p.namePT || p.name || 'Esconderijo'],
      ['Cofres', (p) => p.kind === 'safe', (p) => { const x = semPrefixo(p.namePT || p.name); return x ? `Cofre: ${x}` : 'Cofre'; }],
    ];
    const hoodDe = (e) => e.hood || ((/:\s*([^·]+?)\s*(·.*)?$/.exec(e.title) || [])[1] || '').trim();
    const nn = (s) => norm(s).replace(/[^a-z0-9]+/g, ' ').trim();
    const removidas = new Set();
    for (const [cat, eh, rotulo] of COLECOES) {
      const pins = cartography.pins.filter(eh);
      if (!pins.length) continue;
      // ponto preso por engano a uma ficha de metas, dicas ou trapaças fica livre para virar ficha da coleção
      for (const p of pins) { const g = guideByPin.get(p.id); if (g && /^(Metas|Dicas|Cheats)/.test(g.cat || '')) { guideByPin.delete(p.id); if (pinByGuide.get(g.id) === p) pinByGuide.delete(g.id); } }
      const antigas = DATA.entries.filter((e) => e.cat === cat);
      const fica = new Set();
      // fichas antigas que já estão ligadas a um ponto desta coleção (ou têm o mesmo nome do ponto) continuam
      const porNomeP = new Map();
      for (const p of pins) if (!guideByPin.get(p.id)) { const k = nn(p.name); (porNomeP.get(k) || porNomeP.set(k, []).get(k)).push(p); }
      for (const e of antigas) {
        const p = pinByGuide.get(e.id);
        if (p && eh(p) && guideByPin.get(p.id) === e) { fica.add(e.id); continue; }
        const l = e.mapAlias && porNomeP.get(nn(e.mapAlias));
        if (l && l.length === 1 && !guideByPin.get(l[0].id)) { guideByPin.set(l[0].id, e); pinByGuide.set(e.id, l[0]); fica.add(e.id); porNomeP.delete(nn(e.mapAlias)); }
      }
      const sai = antigas.filter((e) => !fica.has(e.id));
      // quantas estavam marcadas em cada bairro (para passar às novas)
      const marcadas = new Map(), condadoDe = new Map();
      for (const e of sai) if (isDone(e)) { const h = hoodDe(e) || '?'; marcadas.set(h, (marcadas.get(h) || 0) + 1); condadoDe.set(h, e.county || ''); }
      for (const e of sai) removidas.add(e.id);
      // uma ficha nova para cada ponto ainda sem ficha
      const novas = [];
      for (const p of pins) {
        if (guideByPin.get(p.id)) continue;
        const id = 'pm-' + p.id;
        if (byId.has(id)) continue;
        const texto = [p.dicaJean, p.descPT].filter(Boolean);
        const e = {
          id, title: rotulo(p), cat, catOrig: cat, chapter: 0, where: p.hood || '', region: p.county || '', source: 'mapa', reward: '', how: '',
          alert: '', unlock: '', target: 0, kind: 'extra', edition: 'Base', code: '', order: 1000, prep: '', certainty: 'Documentado', detail: '',
          revised: true, success: '', group: 'completar', catalogType: 'collectible', hood: p.hood || '', county: p.county || '', pinId: p.id,
          steps: (texto.length ? [...new Set(texto)] : ['Vá ao ponto marcado no mapa.']).map((text, i) => ({ id: `p${i + 1}`, text })),
          searchAlias: `${p.name} ${p.nomeJean || ''} ${p.hood || ''}`, facts: {},
        };
        novas.push(e);
        guideByPin.set(p.id, e);
        pinByGuide.set(id, p);
      }
      // nomes: "Meteorito: Key Lento · 3 de 22"
      const grupos = new Map();
      for (const e of novas) { const k = `${e.title}|${e.hood}`; (grupos.get(k) || grupos.set(k, []).get(k)).push(e); }
      for (const l of grupos.values()) {
        l.sort((a, b) => a.id.localeCompare(b.id));
        // as fichas antigas que continuam no mesmo bairro entram na conta, senão dois títulos saem iguais ("1 de 2")
        const ja = DATA.entries.filter((e) => e.cat === cat && (e.hood || '') === (l[0].hood || '')).length;
        const total = l.length + ja, w = String(total).length;
        l.forEach((e, i) => { e.title = `${e.title}${cat === 'Arte de rua do Ahol' ? ' ·' : ':'} ${e.hood || 'Leonida'}${total > 1 ? ` · ${String(i + 1 + ja).padStart(w, '0')} de ${total}` : ''}`; });
      }
      for (const e of novas) { DATA.entries.push(e); byId.set(e.id, e); }
      // progresso antigo: uma vez só
      if (!migradas[cat] && marcadas.size) {
        const livres = (h) => novas.filter((e) => (e.hood || '?') === h && !isDone(e));
        const marca = (e) => { state[e.id] = { ...(state[e.id] || {}), done: true }; };
        const sobras = [];
        for (const [h, n] of marcadas) {
          const l = livres(h);
          for (let i = 0; i < n; i++) { if (l[i]) marca(l[i]); else sobras.push(condadoDe.get(h)); }
        }
        // o que não achou o bairro vai para o mesmo condado; se nem assim, para qualquer uma da coleção
        for (const c of sobras) {
          const e = novas.find((x) => !isDone(x) && c && x.county === c) || novas.find((x) => !isDone(x));
          if (e) marca(e);
        }
      }
      // pontos que saíram (repetidos ou fora do lugar) passam a marcação da ficha para o ponto que ficou
      if (!migradas[cat]) {
        const junt = (window.LEONIDA_CARTOGRAPHY && window.LEONIDA_CARTOGRAPHY.juntados) || {};
        for (const [a, b] of Object.entries(junt)) {
          const de = state['pm-' + a], para = byId.get('pm-' + b);
          if (de && de.done && para && para.cat === cat && !isDone(para)) state[para.id] = { ...(state[para.id] || {}), done: true };
        }
      }
      migradas[cat] = 1;
    }
    for (let i = DATA.entries.length - 1; i >= 0; i--) if (removidas.has(DATA.entries[i].id)) DATA.entries.splice(i, 1);
    for (const id of removidas) { byId.delete(id); pinByGuide.delete(id); }
    try { localStorage.setItem(CHAVE_MIG, JSON.stringify(migradas)); } catch (_) { /* sem armazenamento */ }
    try { if (typeof save === 'function') save(); } catch (_) { /* salva na próxima marcação */ }
    // meteorito com dois lugares possíveis (o mapa do Jean marca os dois): uma ficha só, com os dois pontos
    for (const [a, b] of [['meteorite-233', 'meteorite-232']]) {
      const ea = byId.get('pm-' + a), eb = guideByPin.get(b), pa = cartography.pins.find((x) => x.id === a);
      if (!ea || !eb || !pa || ea === eb) continue;
      if (isDone(ea) && !isDone(eb)) state[eb.id] = { ...(state[eb.id] || {}), done: true };
      const i = DATA.entries.indexOf(ea); if (i >= 0) DATA.entries.splice(i, 1);
      byId.delete(ea.id); pinByGuide.delete(ea.id); guideByPin.set(a, eb);
      eb.steps = [...(eb.steps || []), { id: 'p-alt', text: 'Este fragmento aparece em um de dois lugares: os dois estão no mapa; basta achar um.' }];
    }
    window.LEONIDA_COLECOES_DO_MAPA = removidas;
  }

  /* ================= Veículos ================= */
  const CLASSES = ['Cupê', 'Potente', 'Off-road', 'Picape', 'Sedã', 'Esportivo', 'Supercarros', 'SUVs', 'Vans', 'Motos e outros', 'Veículos aquáticos', 'Aeronaves', 'Serviço', 'Distintos'];
  ordem(...CLASSES, 'Lista de desejos do Randy', 'Veículos para o Moses');
  const DIRETA = { 'Cupê': 'Cupê', Muscle: 'Potente', 'Off-road': 'Off-road', Picape: 'Picape', 'Sedã': 'Sedã', Esportivo: 'Esportivo', Super: 'Supercarros', SUV: 'SUVs', Van: 'Vans' };
  const MOTOS = { Superbike: 'Motos', 'Moto esportiva': 'Motos', Chopper: 'Motos', 'Moto de trilha': 'Motos', Scooter: 'Scooters', Quadriciclo: 'Quadriciclos', Bicicleta: 'Bicicletas' };
  const AGUA = { 'Barco motorizado': 'Barcos', 'Barco de rio': 'Barcos de rio', 'Jet ski': 'Jet skis', 'Veículos aquáticos': 'Caiaques e outros', Lancha: 'Lanchas', Traineira: 'Traineiras', Iate: 'Iates' };
  const AR = { 'Helicóptero': 'Helicópteros', 'Avião': 'Aviões', Jato: 'Jatos' };
  const SERVICO = ['Caminhões', 'Utilitários', 'Emergência', 'Militares', 'Industriais', 'Transporte'];
  const SERV = { Caminhões: 'Caminhões', Utilitário: 'Utilitários', 'Veículos de emergência': 'Emergência', Militar: 'Militares', 'Veículos industriais': 'Industriais', 'Veículos de transporte': 'Transporte' };
  const classeDe = (e) => (e.facts || {}).Classe || '';

  // Carros que só existiam nas listas do Randy e do Moses ganham a ficha do modelo na classe deles
  const NOVOS = [
    ['vmod-karin-futo-85', 'Karin Futo (1985)', 'Cupê', 'gta-poi-ajzws1g9'],
    ['vmod-ascot-paragon', 'Ascot Paragon', 'Cupê', 'gta-poi-a3hxq38g'],
    ['vmod-declasse-vamos-74', 'Declasse Vamos (1974)', 'Muscle', 'gta-poi-dgwj8fhd'],
    ['vmod-bravado-gauntlet-hellfire', 'Bravado Gauntlet Hellfire', 'Muscle', 'gta-poi-r4t46e0v'],
    ['vmod-bf-bandito-77', 'BF Bandito (1977)', 'Off-road', 'gta-poi-d17gps5z'],
    ['vmod-declasse-yosemite-1500', 'Declasse Yosemite 1500', 'Picape', 'gta-poi-b0v8gy95'],
    ['vmod-bravado-banshee', 'Bravado Banshee', 'Esportivo', 'gta-poi-gdyeg1mf'],
    ['vmod-invetero-coquette-d10', 'Invetero Coquette D10', 'Esportivo', 'gta-poi-k14cmdg8'],
    ['vmod-piccia-furia', 'Piccia Furia', 'Super', 'gta-poi-gfdz46wm'],
    ['vmod-pegassi-infernus-96', 'Pegassi Infernus (1996)', 'Super', 'gta-poi-xen1zxjb'],
    ['vmod-pegassi-tempesta', 'Pegassi Tempesta', 'Super', 'gta-poi-ztmt87bh'],
    ['vmod-pegassi-vitello', 'Pegassi Vitello', 'Super', 'gta-poi-yqsrexck'],
    ['vmod-granforma-zorrusso', 'Granforma Zorrusso', 'Super', 'gta-poi-btz2cfjv'],
    ['vmod-canis-crawler-82', 'Canis Crawler (1982)', 'SUV', 'gta-poi-wxw0xgrm'],
    ['vmod-annis-hellion-95', 'Annis Hellion (1995)', 'SUV', 'gta-poi-erctcy1y'],
    ['vmod-western-nightblade', 'Western Nightblade', 'Chopper', 'gta-poi-f6k20812'],
    ['vmod-vapid-taxi', 'Vapid Taxi (táxi)', 'Veículos de transporte', ''],
  ];
  const PEDIDO = /^(Pedido|Pagamento|Personagem|Entregar em|Acesso|Segurança|Rastreador|Edição|Projeto|Carcaça)$/;
  const GRUPOS = [];
  for (const [id, title, classe, pedidoId] of NOVOS) {
    if (byId.has(id)) continue;
    const ped = pedidoId ? byId.get(pedidoId) : null;
    const facts = { Classe: classe };
    for (const [k, v] of Object.entries((ped && ped.facts) || {})) if (!PEDIDO.test(k) && k !== 'Classe') facts[k] = v;
    const quem = ped ? (ped.cat === 'Veículos para o Moses' ? 'do Moses' : 'do Randy') : '';
    const e = {
      id, title, cat: 'Veículos', catOrig: 'Veículos', chapter: 0, where: '', region: 'Leonida / várias regiões', source: 'gta-cars',
      reward: '', how: '', alert: '', unlock: '', target: 0, kind: 'extra', edition: 'Base', code: '', order: 1000, prep: '',
      certainty: 'Documentado', detail: classe, revised: true, success: '', group: 'completar', facts,
      steps: [
        { id: 's01', text: 'Ache um exemplar e escaneie com o WAiNK para registrar o modelo.' },
        ped ? { id: 's02', text: `É o mesmo carro do pedido ${quem} (“${ped.title}”): marcar aqui marca lá, e marcar lá marca aqui.` }
          : { id: 's02', text: 'Os táxis rodam pela cidade toda, em vários modelos. Escaneie um com o WAiNK.' },
      ],
      searchAlias: `${title} ${ped ? ped.title : 'taxi táxi'}`,
      referenceURL: ped && ped.referenceURL, vehiclePhoto: ped && ped.vehiclePhoto,
    };
    DATA.entries.push(e);
    byId.set(id, e);
    if (ped) GRUPOS.push([id, pedidoId]);
  }

  for (const e of DATA.entries) {
    if (e.cat !== 'Veículos') continue;
    const c = classeDe(e);
    e.listaSub = '';
    if (DIRETA[c]) tipo(e, DIRETA[c]);
    else if (MOTOS[c]) { tipo(e, 'Motos e outros'); e.listaSub = MOTOS[c]; }
    else if (AGUA[c]) { tipo(e, 'Veículos aquáticos'); e.listaSub = AGUA[c]; }
    else if (AR[c]) { tipo(e, 'Aeronaves'); e.listaSub = AR[c]; }
    else if (SERV[c]) tipo(e, 'Serviço', SERV[c], SERVICO.indexOf(SERV[c]));
    else tipo(e, 'Distintos', 'Outros distintos', 99);
  }

  /* Distintos (os antigos “Veículos de destaque”), pela série do jogo */
  const SERIES = ['Ultraluxuosos', 'Corrida de rua', 'Stock car', 'Motos de corrida', 'Corrida de demolição', 'Lamaceiros', 'Donks', 'Lowriders',
    'Hot rods', 'Poderosos e turbinados', 'Retrôs', 'Todos os terrenos', 'Famosos da DriveShaft', 'Choppers', 'Promocionais', 'Ostentação',
    'Poder rosa', 'Patriotas', 'Estilo do pântano', 'Homem de Leônida', 'Belas artes', 'Lei e ordem', 'Sede de fama', 'Pedaladas potentes', 'Saudosistas'];
  const serieNome = new Map(SERIES.map((s) => [norm(s), s]));
  const base = (t) => String(t).replace(/\s*·\s*\d+\s*de\s*\d+\s*$/, '').trim();
  const dist = DATA.entries.filter((e) => e.cat === 'Veículos de destaque');
  const seriePorBase = new Map();
  for (const e of dist) { const s = (e.facts || {})['Série']; if (s) seriePorBase.set(base(e.title), s); }
  for (const e of dist) {
    const s = (e.facts || {})['Série'] || seriePorBase.get(base(e.title)) || '';
    const nome = serieNome.get(norm(s)) || (s ? s : 'Outros distintos');
    if (s && !(e.facts || {})['Série']) e.facts = { ...(e.facts || {}), 'Série': nome };
    tipo(e, 'Distintos', nome, SERIES.includes(nome) ? SERIES.indexOf(nome) : 99);
  }

  /* O mesmo carro em mais de uma lista: Randy e Moses ↔ modelo da classe */
  const chave = (t) => {
    let s = norm(t);
    const m4 = /\((?:19|20)(\d\d)\)/.exec(s), m2 = /[’'‘](\d\d)\b/.exec(s);
    const ano = m4 ? m4[1] : m2 ? m2[1] : '';
    s = s.replace(/[“"].*?[”"]/g, ' ').replace(/\(.*?\)/g, ' ').replace(/[’'‘]\d\d\b/g, ' ').replace(/\s—.*$/, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
    return [s, ano];
  };
  const modelos = new Map();
  for (const e of DATA.entries) {
    if (e.cat !== 'Veículos') continue;
    const [nome, ano] = chave(e.title);
    (modelos.get(nome) || modelos.set(nome, []).get(nome)).push([e, ano]);
  }
  const ligados = new Set(GRUPOS.flat());
  for (const e of DATA.entries) {
    if ((e.cat !== 'Lista de desejos do Randy' && e.cat !== 'Veículos para o Moses') || ligados.has(e.id) || e.target > 0) continue;
    const [nome, ano] = chave(e.title);
    const l = modelos.get(nome) || [];
    const certo = l.filter(([, a]) => a === ano);
    const m = certo.length === 1 ? certo[0][0] : (!ano && l.length === 1 ? l[0][0] : null);
    if (m) { GRUPOS.push([m.id, e.id]); ligados.add(e.id); }
  }
  // Wyman: o carro restaurado conta como o modelo; o Deviant é o mesmo carro
  const PROJETO = { Transgressor: 'Sirius Transgressor (1967)', Riata: 'Vapid Riata (1970)', 'Mamba GT': 'Declasse Mamba GT (1964)', 'Kit Car': 'Reynolds Kit Car' };
  const porTitulo = new Map(DATA.entries.filter((e) => e.cat === 'Veículos').map((e) => [e.title, e]));
  const UM_LADO = [];
  for (const [proj, titulo] of Object.entries(PROJETO)) {
    const alvo = porTitulo.get(titulo);
    const pecas = DATA.entries.filter((e) => e.cat === 'Ache carros para o Wyman' && new RegExp(`· ${proj}$`).test((e.facts || {}).Projeto || ''));
    if (alvo && pecas.length) UM_LADO.push([pecas.map((e) => e.id), alvo.id]);
    if (alvo) alvo.steps = [...(alvo.steps || []).filter((s) => s.id !== 'wy'), { id: 'wy', text: `O Wyman restaura este modelo: quando você marca todas as carcaças do projeto ${proj}, esta ficha é marcada junto.` }];
  }
  if (byId.has('x-wyman-deviant') && porTitulo.get('Schyster Deviant (1972)')) GRUPOS.push([porTitulo.get('Schyster Deviant (1972)').id, 'x-wyman-deviant']);

  // Marca junto: ao abrir (o que já estava marcado em uma passa para as outras) e a cada marcação
  const feito = (id) => { const e = byId.get(id); return Boolean(e && isDone(e)); };
  const antes = new Map();
  const foto = () => {
    for (const g of GRUPOS) for (const id of g) antes.set(id, feito(id));
    for (const [l] of UM_LADO) antes.set(l.join(','), l.every(feito));
  };
  const marcar = (id, v) => { if (byId.has(id) && feito(id) !== v) state[id] = { ...(state[id] || {}), done: v }; };
  function sincronizar(abrindo) {
    for (const g of GRUPOS) {
      if (abrindo) { if (g.some(feito)) for (const id of g) marcar(id, true); continue; }
      const mudou = g.find((id) => feito(id) !== antes.get(id));
      if (mudou) { const v = feito(mudou); for (const id of g) marcar(id, v); }
    }
    for (const [l, alvo] of UM_LADO) {
      const todas = l.every(feito);
      if (todas && (abrindo || !antes.get(l.join(',')))) marcar(alvo, true);
    }
    foto();
  }
  window.LEONIDA_VEICULOS_IGUAIS = GRUPOS;
  try {
    sincronizar(true);
    if (typeof save === 'function') {
      const prev = save;
      window.save = save = function () { sincronizar(false); return prev.apply(this, arguments); };
      prev();
    }
  } catch (err) { /* sem progresso salvo ainda */ }

  /* ================= Armas ================= */
  const ARMAS = ['Pistola', 'Revólver', 'Submetralhadora', 'Escopeta', 'Fuzil de assalto', 'Fuzil tático', 'Fuzil de caça menor', 'Fuzil de precisão', 'Metralhadora', 'Lançador', 'Arma branca', 'Explosivo'];
  const PREFIXO = /^(Pistola|Revólver|Submetralhadora|Escopeta|Fuzil de assalto|Fuzil de caça menor|Fuzil de precisão|Fuzil tático|Fuzil)\s+/;
  for (const e of DATA.entries) {
    if (e.cat !== 'Armas comuns' && e.cat !== 'Armas únicas') continue;
    if (e.id === 'lpg-weapons-hobo-marabunta-grande') e.facts = { ...(e.facts || {}), Classe: 'Escopeta' };
    let c = classeDe(e) || 'Outros';
    if (c === 'Corpo a corpo') { c = 'Arma branca'; e.facts = { ...(e.facts || {}), Classe: c }; }
    const antigo = e.title;
    if (/^Metralhadora leve 6 /.test(e.title)) e.title = e.title.replace(/^Metralhadora leve 6 /, 'LMG 6 ');
    else e.title = e.title.replace(PREFIXO, '');
    if (e.title !== antigo) e.searchAlias = `${e.searchAlias || ''} ${antigo}`;
    e.wreck = c; e.wreckOrder = ARMAS.includes(c) ? ARMAS.indexOf(c) : 99; e.wreckLabel = 'tipos'; e.listaPlana = false;
  }

  /* ================= Colecionáveis ================= */
  ordem('Cartas colecionáveis', 'Cartas colecionáveis — conjuntos', 'Locais de WAiNK', 'Arte de rua do Ahol', 'Arte de rua do Ahol — conjuntos', 'Murais 1010', 'Exploração');
  // Cartas: um tipo só, com as coleções dentro
  const colecoes = [];
  for (const e of DATA.entries) {
    if (e.cat !== 'Cartas colecionáveis') continue;
    const m = /^([^:]{3,40}):/.exec(e.title);
    const col = m ? m[1].trim() : 'Outras cartas';
    if (!colecoes.includes(col)) colecoes.push(col);
    tipo(e, 'Cartas colecionáveis', col, 0, 'colecionaveis');
  }
  colecoes.sort((a, b) => a.localeCompare(b, 'pt-BR'));
  for (const e of DATA.entries) if (e.listaTipo === 'Cartas colecionáveis') e.wreckOrder = colecoes.indexOf(e.wreck);

  // Locais de WAiNK: as fichas sem ponto ganham o ponto certo, e os pontos do Jean sem ficha viram fichas
  if (typeof cartography !== 'undefined' && cartography && typeof guideByPin !== 'undefined' && typeof pinByGuide !== 'undefined') {
    const pinW = new Map(cartography.pins.filter((p) => p.kind === 'waink').map((p) => [p.id, p]));
    const liga = (eid, pid) => {
      const e = byId.get(eid), p = pinW.get(pid);
      if (!e || !p || guideByPin.get(pid) || pinByGuide.get(eid)) return;
      guideByPin.set(pid, e); pinByGuide.set(eid, p); e.pinId = pid;
      if (p.hood) { e.hood = p.hood; e.where = p.hood; e.county = p.county || e.county; }
    };
    liga('gta-poi-a8cjxr4w', 'waink-landmark-020'); // Amigos da Liberdade da IAA
    liga('gta-poi-rsq8xbkt', 'waink-sculpture-021'); // estátua do centro de visitantes dos Grassrivers
    liga('gta-poi-nf0hn9n6', 'waink-curiosity-062'); // outdoors do Peewee's
    liga('gta-poi-hb7dam3b', 'waink-curiosity-063');
    liga('gta-poi-f7tnzqqj', 'waink-curiosity-064');
    liga('gta-poi-fjvndd7b', 'waink-curiosity-065');
    // Marcas Sem Descarga: a trilha de bueiros de Ocean Beach (1 a 10, a marca no chão e o QG) e as 4 de Washington Beach
    ['xnwz6fcd', 'dgpq1drj', 'hn7xrsbt', 'b2evg6na', 'g0d18vat', 'zax7tn7g', 'vv4ehmnm', 'gqpkjejx', 'h5y34f6y', 'ggpr6bsw']
      .forEach((id, i) => liga('gta-poi-' + id, ['049', '050', '051', '052', '053', '054', '055', '056', '046', '059'].map((n) => 'waink-curiosity-' + n)[i]));
    ['hnm9nxcz', 'bb98y4yr', 'k8xhcjam', 'sj8jb0m6'].forEach((id, i) => liga('gta-poi-' + id, ['057', '058', '060', '066'].map((n) => 'waink-curiosity-' + n)[i]));
    // os outdoors do Peewee's vinham repetidos de outra lista: o que estava marcado passa para a ficha que ficou
    const IGUAIS = { e0525: 'gta-poi-nf0hn9n6', e0526: 'gta-poi-hb7dam3b', e0527: 'gta-poi-fjvndd7b', e0528: 'gta-poi-f7tnzqqj' };
    for (const [de, para] of Object.entries(IGUAIS)) {
      const e = byId.get(de), alvo = byId.get(para);
      if (!e || !alvo) continue;
      if (isDone(e) && !isDone(alvo)) state[para] = { ...(state[para] || {}), done: true };
      const i = DATA.entries.indexOf(e); if (i >= 0) DATA.entries.splice(i, 1);
      byId.delete(de);
    }
    if (window.LEONIDA_FUNDIDAS) Object.assign(window.LEONIDA_FUNDIDAS, IGUAIS);
    const NOMES = {
      'waink-curiosity-038': 'QR Code que começa uma missão', 'waink-curiosity-039': 'Dolores, a cobra',
      'waink-curiosity-040': 'QR Code do The Thirsty Wolf', 'waink-curiosity-041': 'QR Code “Stop! Don’t Flush” (banheiro masculino)',
      'waink-curiosity-042': 'Revista Pout', 'waink-curiosity-043': 'QR Code: Truth Seeker',
      'waink-curiosity-044': 'QR Code #NoFlushers (banheiro feminino)', 'waink-curiosity-045': 'QR Code “Stop! Don’t Flush”',
      'waink-curiosity-047': 'Tatuagem do Cervo Zumbi', 'waink-curiosity-048': 'Cartaz #NoFlushers da igreja',
      'waink-curiosity-061': 'Frank’s Waffies', 'waink-curiosity-067': 'Gato pintado',
      'waink-curiosity-069': 'QR Code #NoFlushers (bloco de banheiros)', 'waink-curiosity-071': '#NoFlushers: sequência de missões',
      'waink-curiosity-072': 'Panfleto #NoFlushers (vaso sanitário)', 'waink-curiosity-073': 'Cartaz do The Vault',
    };
    for (const p of pinW.values()) {
      if (guideByPin.get(p.id)) continue;
      const id = 'pm-' + p.id;
      if (byId.has(id)) continue;
      const nome = NOMES[p.id] || p.namePT || p.name;
      const e = {
        id, title: `${nome} · ${p.hood || 'Leonida'}`, cat: 'WAiNK', catOrig: 'WAiNK', chapter: 0, where: p.hood || '', region: p.county || '', source: 'mapa',
        reward: '', how: '', alert: '', unlock: '', target: 0, kind: 'extra', edition: 'Base', code: '', order: 1000, prep: '', certainty: 'Documentado',
        detail: '', revised: true, success: '', group: 'completar', catalogType: 'collectible', hood: p.hood || '', county: p.county || '', pinId: p.id,
        steps: [p.descPT || 'Vá ao ponto marcado no mapa.', 'Escaneie com o WAiNK.'].filter((x, i, l) => l.indexOf(x) === i).map((text, i) => ({ id: `p${i + 1}`, text })),
        searchAlias: `${p.name} ${p.hood || ''} waink`, facts: {},
      };
      DATA.entries.push(e); byId.set(id, e); guideByPin.set(p.id, e); pinByGuide.set(id, p);
    }
  }

  // Locais de WAiNK, pelas abas do jogo
  const WAINK = ['Pontos de interesse', 'Curiosidades', 'Esculturas', 'Marcas Sem Descarga', 'Outdoors do Peewee’s'];
  for (const e of DATA.entries) {
    if (e.cat !== 'WAiNK') continue;
    const pin = (typeof pinByGuide !== 'undefined' && pinByGuide.get(e.id)) || null;
    const pid = pin ? pin.id : '';
    const t = norm(e.title);
    let g;
    if (/peewee/.test(t)) g = 4;
    else if (/sem descarga|no flusher/.test(t) && !/propriedade/.test(t)) g = 3;
    else if (/^waink-landmark/.test(pid)) g = 0;
    else if (/^waink-sculpture/.test(pid)) g = 2;
    else if (/^waink-curiosity/.test(pid)) g = 1;
    else if (/estatua|escultura|monumento|memorial/.test(t)) g = 2;
    else if (/farol|torre|estadio|arena|amigos da liberdade/.test(t)) g = 0;
    else g = 1;
    tipo(e, 'Locais de WAiNK', WAINK[g], g, 'colecionaveis');
  }

  // Arte de rua do Ahol e Murais 1010: tudo junto, sem divisão
  for (const e of DATA.entries) {
    if (e.cat === 'Arte de rua do Ahol') { tipo(e, 'Arte de rua do Ahol', null, 0, 'colecionaveis'); e.listaSub = e.hood || ''; }
    if (e.cat === 'Murais 1010' || e.cat === 'Murais') { tipo(e, 'Murais 1010', null, 0, 'colecionaveis'); e.listaSub = e.hood || ''; }
  }

  // Exploração, com as subclasses do jogo
  const EXP = ['Descobertas subaquáticas', 'Revistas, livros e gibis', 'Meditações', 'Flamingos de cocaína',
    'Playlists notáveis · The Sniper of La Perle', 'Playlists notáveis · Rádio The Vault', 'Playlists notáveis · outras',
    'Estilos descobertos · Revista do Jason', 'Estilos descobertos · Revista da Lucia', 'Estilos descobertos · Tatuagens de revista', 'Estilos descobertos · Relógios de luxo',
    'Carros do Wyman', 'Trocas de livros'];
  const exp = (e, g) => tipo(e, 'Exploração', EXP[g], g, 'colecionaveis');
  for (const e of DATA.entries) {
    const c = e.cat, f = e.facts || {};
    if (c === 'Descobertas subaquáticas') exp(e, 0);
    else if (c === 'Revistas' || c === 'Livros e revistas') exp(e, 1);
    else if (c === 'Meditação' || c === 'Locais de meditação') exp(e, 2);
    else if (c === 'Flamingos de cocaína') exp(e, 3);
    else if (c === 'Playlists exclusivas' || c === 'Música secreta') exp(e, /sniper/i.test(e.title) ? 4 : /vault/i.test(e.title) ? 5 : 6);
    else if (c === 'Revistas de estilo') exp(e, f.Tipo === 'Tatuagens' ? 9 : f.Personagem === 'Lucia' ? 8 : 7);
    else if (c === 'Relógios de luxo') exp(e, 10);
    else if (c === 'Ache carros para o Wyman') exp(e, 11);
    else if (c === 'Troca de livros') exp(e, 12);
  }

  /* ================= Um item, vários pontos (armas e veículos, como nos animais) ================= */
  // Cada ponto do mapa da mesma arma ou do mesmo modelo fica ligado à ficha: marcar a ficha marca todos os pontos
  if (typeof cartography !== 'undefined' && cartography && typeof guideByPin !== 'undefined') {
    const STOP = new Set(['pistol', 'pistols', 'rifle', 'assault', 'sniper', 'shotgun', 'smg', 'heavy', 'revolver', 'legendary', 'unique', 'variant',
      'longarm', 'the', 'and', 'de', 'do', 'da', 'dos', 'das', 'compact', 'edition', 'ultimate', 'pistola', 'fuzil', 'escopeta', 'submetralhadora', 'revolver']);
    const tk = (s) => norm(s).replace(/\(.*?\)/g, ' ').replace(/[’']s\b/g, '').match(/[a-z0-9]+/g) || [];
    const forma = (w) => (w.length > 3 && w.endsWith('s') && !/ss$/.test(w) ? w.slice(0, -1) : w);
    const toks = (s) => new Set(tk(s).filter((w) => !STOP.has(w)).map(forma));
    const novos = [];
    const ligar = (p, e) => {
      novos.push([p, e]);
      guideByPin.set(p.id, e);
      if (typeof pinByGuide !== 'undefined' && !pinByGuide.has(e.id)) pinByGuide.set(e.id, p);
    };
    const livres = (kind) => cartography.pins.filter((p) => p.kind === kind && !guideByPin.get(p.id));

    // Armas: a ficha cujo nome inteiro aparece no nome do ponto (a mais específica)
    const armas = DATA.entries.filter((e) => e.cat === 'Armas comuns' || e.cat === 'Armas únicas');
    const chavesArma = armas.map((e) => {
      const slug = e.id.replace(/^(gta-weapon|x-arma|x-unica|lpg-weapons)-/, '').replace(/-/g, ' ');
      return [e, [toks(e.title), toks(slug), e.nameEN ? toks(e.nameEN) : new Set()].filter((s) => s.size >= 2)];
    });
    const MAO = { 'unique-weapon-040': 'gta-weapon-russos-1922', 'weapon-spawn-006': 'lpg-weapons-hobo-marabunta-grande',
      'weapon-spawn-002': 'lpg-weapons-assassin-nipper-38', 'unique-weapon-041': 'gta-weapon-hunters-laird-350', 'weapon-spawn-016': 'gta-weapon-hunters-laird-350',
      'weapon-spawn-020': 'gta-weapon-black-eagle-import-m306-tmr', 'unique-weapon-070': 'gta-weapon-unpacked-comshot-12', 'weapon-spawn-012': 'x-arma-goodwin-comshot-12',
      'unique-weapon-063': 'gta-weapon-iron-oak-wcr1', 'weapon-spawn-003': 'gta-weapon-smuggler-gorse-425',
      'weapon-spawn-033': 'gta-weapon-buntosaurus-bat', 'weapon-spawn-048': 'gta-weapon-scrapper-vf5c' };
    const DICA_ARMA = {
      'gta-weapon-buntosaurus-bat': ['No campo de minigolfe abandonado Dino Golf, perto da SR-32 em Frogswater (Condado de Kelly): o taco fica ao lado da gaiola de tela vermelha.', 'Deposite-o no armário para conferir que ficou disponível.'],
      'gta-weapon-scrapper-vf5c': ['Durante a operação ilegal do La Cascara Motel, em Port Gellhorn: suba ao último andar, perto do cofre (código 6969), e recolha a submetralhadora.', 'Deposite-a no armário para conferir que ficou disponível.'],
    };
    for (const [id, passos] of Object.entries(DICA_ARMA)) { const e = byId.get(id); if (e) e.steps = passos.map((text, i) => ({ id: `s${i + 1}`, text })); }
    // a casa do fanático por armas: o ponto da casa juntou com o da arma única (o que tem lá dentro fica na ficha)
    { const e = byId.get('gta-weapon-gun-nut-sms-01'); if (e) e.steps = [
      { id: 'g1', text: 'O SMS-01 Gun Nut fica na casa do fanático por armas, em Key Lento (o mapa mostra os dois lugares em que a casa pode aparecer). Suba a escada de fora, arrombe a porta: o fuzil está num estojo no balcão da cozinha.' },
      { id: 'g2', text: 'Na mesma casa: o lança-mísseis Hauners H-AT na banheira (não dá para pegar onde está: jogue garrafas para derrubá-lo), uma Goodwin LMG 6, uma escopeta atrás de uma mala no quarto, granadas e um cofre com dinheiro e uma arma.' },
      { id: 'g3', text: 'Se perdeu a de Key Lento, ela pode aparecer depois em Watson Bay (logo depois da porta, no andar de cima) ou na casa de Ambrosia (no balcão da cozinha, só quando o dono está em casa; tem colete à prova de balas no quarto).' },
    ]; }
    for (const p of livres('weapon')) {
      if (MAO[p.id] && byId.has(MAO[p.id])) { ligar(p, byId.get(MAO[p.id])); continue; }
      const tp = toks(p.name);
      let melhor = null, tam = 0, empate = false;
      for (const [e, ks] of chavesArma) for (const k of ks) {
        if (![...k].every((w) => tp.has(w))) continue;
        if (k.size > tam) { melhor = e; tam = k.size; empate = false; } else if (k.size === tam && e !== melhor) empate = true;
      }
      if (melhor && !empate) ligar(p, melhor);
    }

    // Armas pelo mapa com nome genérico ("Hammer", "Laird 350 Sniper Rifle"…): a ficha da arma; ferramentas ganham ficha
    const FERRAMENTAS = [
      ['x-arma-shovel', 'Pá', 'Shovel'], ['x-arma-cleaver', 'Cutelo', 'Cleaver'], ['x-arma-machete', 'Facão', 'Machete'],
      ['x-arma-crowbar', 'Pé de cabra', 'Crowbar'], ['x-arma-sledgehammer', 'Marreta', 'Sledgehammer'], ['x-arma-pipe-wrench', 'Chave de cano', 'Pipe Wrench'],
      ['x-arma-jerry-can', 'Galão de gasolina', 'Jerry Can'], ['x-arma-flare-gun', 'Pistola sinalizadora', 'Flare Gun'],
    ];
    const molde = byId.get('x-arma-hammer');
    if (molde) for (const [id, title, en] of FERRAMENTAS) {
      if (byId.has(id)) continue;
      const classe = en === 'Jerry Can' ? 'Explosivo' : en === 'Flare Gun' ? 'Pistola' : 'Arma branca';
      const e = { ...molde, id, title, nameEN: en, searchAlias: `${en} ${classe}`, facts: { Classe: classe }, wreck: classe, relatedPoints: undefined,
        steps: [{ id: 's01', text: 'Pegue num dos pontos do mapa (ou quando aparecer com inimigos e no cenário). Segurar uma vez já conta.' }] };
      DATA.entries.push(e); byId.set(id, e);
    }
    const ARMA_NOME = [
      [/molotov/i, 'x-arma-molotov'], [/sledgehammer/i, 'x-arma-sledgehammer'], [/pipe wrench/i, 'x-arma-pipe-wrench'], [/\bhammer\b/i, 'x-arma-hammer'],
      [/wrench/i, 'x-arma-wrench'], [/shovel|spade/i, 'x-arma-shovel'], [/jerry can|gas can|\bfuel\b|gasoline/i, 'x-arma-jerry-can'], [/cleaver/i, 'x-arma-cleaver'],
      [/machete/i, 'x-arma-machete'], [/crowbar/i, 'x-arma-crowbar'], [/flare gun/i, 'x-arma-flare-gun'], [/rocket launcher|h-at\b/i, 'x-arma-hauners-h-at'],
      [/grenade launcher/i, 'x-arma-deever-tech-glr40'], [/w-22|small (game|hunting) rifle/i, 'x-arma-wortham-w-22'], [/sm-?01/i, 'x-arma-shrewsbury-sms-01'],
      [/sm-?69/i, 'x-arma-shrewsbury-sm-69'], [/laird 350/i, 'x-arma-fortune-son-laird-350'], [/nipper \.38/i, 'x-arma-scorpio-nipper-38'], [/hobo/i, 'x-arma-shrewsbury-hobo'],
      [/wcr-?1/i, 'x-arma-wortham-wcr1'], [/\.50 pistol/i, 'x-arma-fairview-kalinga-50'], [/\b556\b/i, 'x-arma-duke-556'], [/lmg 6/i, 'x-arma-goodwin-lmg-6'],
      [/h&l \.38/i, 'x-arma-hawk-little-38'], [/w-10/i, 'x-arma-wortham-w-10'], [/vatra/i, 'x-arma-bzi-vatra'], [/gorse/i, 'x-arma-fortune-son-gorse-425'],
      [/ff-sr/i, 'x-arma-fairview-ff-sr'], [/aluminum bat|smasher/i, 'x-arma-baseball-bat'], [/scorpio revolver/i, 'x-arma-scorpio-akulus'],
    ];
    for (const p of livres('weapon')) {
      const r = ARMA_NOME.find(([re]) => re.test(p.name || ''));
      if (r && byId.has(r[1])) ligar(p, byId.get(r[1]));
    }

    // Veículos: o ponto com o nome do modelo (com ou sem o fabricante); o ano, quando os dois têm, precisa bater
    const ANO = /^(19|20)?\d\d$/;
    const semAno = (s) => [...s].filter((w) => !ANO.test(w));
    const anoDe = (t) => { const m = /\((?:19|20)(\d\d)\)/.exec(t) || /[’']\s?(\d\d)\b/.exec(t); return m ? m[1] : ''; };
    const porNome = new Map();
    const pos = (k, e, ano) => (porNome.get(k) || porNome.set(k, []).get(k)).push([e, ano]);
    for (const e of DATA.entries) {
      if (e.cat !== 'Veículos') continue;
      const w = semAno(toks(e.title)), ano = anoDe(e.title);
      if (w.length >= 2) { pos(w.join(' '), e, ano); pos(w.slice(1).join(' '), e, ano); }
    }
    for (const e of DATA.entries) {
      if (e.cat !== 'Veículos de destaque' || !e.mapAlias) continue;
      const w = semAno(toks(e.mapAlias));
      if (w.length >= 2) pos('d:' + w.join(' '), e, '');
    }
    for (const p of livres('vehicle')) {
      const nome = String(p.nameOrig || p.name || ''), w = semAno(toks(nome)).join(' '), ano = anoDe(nome);
      const l = (porNome.get('d:' + w) || []).concat(porNome.get(w) || []);
      const ok = [...new Map(l.filter(([, a]) => !a || !ano || a === ano).map(([e]) => [e.id, e])).values()];
      if (ok.length === 1) { ligar(p, ok[0]); continue; }
      // ponto com ano: fica com a ficha do mesmo ano (Coquette '64 -> Coquette (1964), não a Coquette atual)
      const doAno = [...new Map(l.filter(([, a]) => ano && a === ano).map(([e]) => [e.id, e])).values()];
      if (doAno.length === 1) ligar(p, doAno[0]);
    }
    // Nomes do mapa que não batem com o título da ficha (em inglês, genéricos ou com outro fabricante)
    const VEIC_NOME = [
      [/gauntlet custom '69|'69 gauntlet/i, 'gta-car-gauntlet-custom-69'], [/coquette classic \(raul/i, 'gta-poi-x4ht0rge'], [/candyman scorcher/i, 'gta-poi-c6rm5xk3'],
      [/airgator airboat 09|^airboat$/i, 'gta-car-airboat-09'], [/dodo|seaplane/i, 'gta-car-dodo'], [/telehandler/i, 'gta-car-th42-telehandler'],
      [/fighter jets/i, 'gta-car-p-996-lazer'], [/^tanks$/i, 'gta-car-rhino-tank'], [/'55 stainer/i, 'gta-car-stanier-55'], [/waste ?lander/i, 'gta-car-wastelander'],
      [/bombora s23/i, 'gta-car-bombora-s23-ccs'], [/^grotti rsx$/i, 'gta-car-itali-rsx'], [/outlaw utv/i, 'gta-car-outlaw'], [/nagasaki tao/i, 'gta-car-tao'],
      [/maverick/i, 'gta-car-maverick'], [/berserker sanchez|ej's sanchez/i, 'gta-car-sanchez'], [/typhoon squalo/i, 'gta-car-squalo'], [/tiny frank's boxville/i, 'gta-car-boxville'],
      [/declasse vamos \(1974\)/i, 'vmod-declasse-vamos-74'], [/enus jubilee/i, 'gta-car-jubilee'], [/principe alvino/i, 'gta-car-alvino-v1'], [/rental bus/i, 'gta-car-rental-bus'],
      [/donk verus/i, 'gta-car-verus'], [/taco truck/i, 'gta-car-taco-van'], [/sea sparrow/i, 'gta-car-sea-sparrow'], [/b3000 excavator/i, 'gta-car-b3000-excavator'],
      [/coquette 1964/i, 'gta-car-coquette-64'], [/mtl dump/i, 'gta-car-dump'], [/bottom duster|biplane/i, 'gta-car-duster'], [/stainer g2 \(taxi\)/i, 'vmod-vapid-taxi'],
      [/sfb ?1000/i, 'gta-car-nagasaki-sfb-1000'], [/airport bus/i, 'gta-car-airport-bus'], [/bulldozer/i, 'gta-car-bulldozer'], [/benefactor spiritz/i, 'gta-car-spritz'],
      [/seashark sedena/i, 'gta-car-sedna'], [/bison 1800/i, 'gta-car-bison-1800'], [/supervolito/i, 'gta-car-supervolito'], [/phantom custom '81/i, 'gta-car-phantom-custom-81'],
      [/lapwing (black dragon )?m[ai]llard/i, 'gta-car-mallard'],
    ];
    for (const p of livres('vehicle')) {
      const r = VEIC_NOME.find(([re]) => re.test(p.name || ''));
      if (r && byId.has(r[1])) ligar(p, byId.get(r[1]));
    }
    for (const p of livres('weapon')) if (/^(vegetable )?knife$/i.test(p.name || '') && byId.has('x-arma-knife')) ligar(p, byId.get('x-arma-knife'));
    // Revistas e livros: a Lista tem uma ficha por título; o mapa tem os lugares onde se acha um exemplar de cada um
    const REVISTA = [
      [/trigger happy/i, /trigger happy/i], [/11:59/i, /11:59/i], [/manly gaze/i, /manly gaze/i], [/drive ?shaft/i, /driveshaft - issue/i], [/off the hook/i, /off the hook/i],
      [/endowed/i, /endowed/i], [/foiled/i, /foiled/i], [/body copy/i, /body copy/i], [/bombazo/i, /bombazo/i], [/high rollerz/i, /high rollerz/i], [/p[êe]che/i, /p[êe]che/i],
      [/wizard wang/i, /wizard wang/i], [/cowboy.?s prayer/i, /cowboy.?s prayer/i], [/remote strike/i, /remote strike/i], [/orca/i, /orca/i], [/dicked down/i, /dicked down/i],
      [/ashes of glory/i, /ashes of glory/i], [/lethal by design/i, /lethal by design/i], [/rx men/i, /^rx men|rx men/i], [/passion b\.?c/i, /passion b\.?c/i],
      [/two pricks/i, /two pricks/i], [/special friends force/i, /special friends force/i], [/johnsons/i, /johnsons/i], [/lights, camera/i, /lights, camera/i],
      [/law & litigation/i, /law & litigation/i], [/help me,? help you/i, /help me help you/i], [/ratface/i, /ratface \(issue/i],
    ];
    const revistas = DATA.entries.filter((e) => /^(Revistas|Livros e revistas)$/.test(e.cat));
    const textoRev = (e) => `${e.title} ${e.nameEN || ''} ${e.searchAlias || ''}`;
    const ligaRevistas = () => {
      for (const p of livres('magazine')) {
        const r = REVISTA.find(([re]) => re.test(p.name || ''));
        if (!r) continue;
        const l = revistas.filter((e) => r[1].test(textoRev(e)));
        if (l.length === 1) ligar(p, l[0]);
      }
    };
    ligaRevistas();
    // Outros scripts reposicionam fichas quando a página termina de carregar e soltam o ponto antigo:
    // as ligações "um item, vários pontos" feitas aqui voltam depois disso
    window.addEventListener('load', () => setTimeout(() => {
      let volta = 0;
      for (const [p, e] of novos) if (!guideByPin.get(p.id) && byId.get(e.id) === e) { guideByPin.set(p.id, e); volta++; }
      const antes = novos.length; ligaRevistas(); volta += novos.length - antes;
      if (volta) try { window.leonidaRedesenharAgora && window.leonidaRedesenharAgora(); } catch (_) { /* o mapa redesenha sozinho */ }
    }, 0));
    // Caixas eletrônicos: as fichas da Lista não têm lugar exato, só o bairro. Cada ponto do mapa pega uma ficha livre do mesmo bairro.
    const parearPorBairro = (pinsL, fichasL) => {
      const porBairro = new Map();
      for (const e of fichasL) if (!(typeof pinByGuide !== 'undefined' && pinByGuide.get(e.id))) (porBairro.get(e.hood || '') || porBairro.set(e.hood || '', []).get(e.hood || '')).push(e);
      for (const l of porBairro.values()) l.sort((a, b) => a.title.localeCompare(b.title, 'pt-BR', { numeric: true }));
      for (const p of pinsL.sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }))) {
        const l = porBairro.get(p.hood || '');
        if (l && l.length) ligar(p, l.shift());
      }
    };
    const atms = DATA.entries.filter((e) => e.cat === 'Caixas eletrônicos');
    parearPorBairro(livres('towatm'), atms.filter((e) => /rebocável/i.test(e.title)));
    parearPorBairro(cartography.pins.filter((p) => p.kind === 'shop' && p.type === 'ATM' && !guideByPin.get(p.id)), atms.filter((e) => !/rebocável/i.test(e.title)));
    // fliperamas: cada máquina do mapa com a ficha do mesmo jogo no mesmo bairro (marcar uma marca a outra)
    const fliper = DATA.entries.filter((e) => e.cat === 'Máquinas de fliperama');
    for (const re of [/bang for your buck/i, /street trash/i]) parearPorBairro(livres('arcade').filter((p) => re.test(p.name)), fliper.filter((e) => re.test(e.title)));
    // mesas de sinuca: dá para marcar (há desafios de vencer adversários e jogar nas mesas)
    for (const e of DATA.entries) if (e.cat === 'Sinuca' && e.group === 'lugares') e.group = 'completar';
    // Itens que só aparecem depois de algo (missão, desafio, capítulo, recompensa) ou que somem: a ficha e o ponto dizem quando
    const QUANDO = {"standout-vehicle-287": "Só aparece depois do desafio de pesca do Cal, em Key Lento. Antes disso o carro não está lá.", "standout-vehicle-063": "Recompensa da missão secreta dos bunkers do presidente Russo: abra a escotilha do bunker da IAA em Big Pine.", "standout-vehicle-064": "Só na Ultimate Edition (recompensa da edição).", "standout-vehicle-175": "Presente da Berserker por completar as acrobacias de moto (stunt jumps) e fazer propaganda da marca.", "standout-vehicle-200": "Presente do Moses por ajudar no negócio de carros dele.", "standout-vehicle-203": "Presente do Sal por ajudar na guerra dele contra os Kolts.", "standout-vehicle-223": "Recompensa especial do GTA+.", "standout-vehicle-296": "Dentro de um contêiner da Scoop: precisa do cortador (capítulo 3).", "standout-vehicle-306": "Só depois de resolver o enigma da cabana Evergreen (fotografe os dois e-mails). Se não estiver lá, entre, saqueie e saia de novo.", "standout-vehicle-307": "Libera depois de achar toda a arte de rua do Ahol.", "vehicle-spawn-087": "Só depois da missão do Donnie de recuperar os tijolos de cocaína.", "vehicle-spawn-180": "Só depois da missão “Dubious Provenance”: aparece no depósito do Halifax.", "vehicle-spawn-385": "Só depois do roubo com o Billy (“Twist Wrist, Smash, Grab”): a moto fica ao lado do corpo do EJ.", "vehicle-spawn-406": "Dê um petisco ao cachorro amigo e ele leva você até o carro.", "weapon-spawn-016": "Recompensa do evento dos caçadores: leve o caçador ferido ao hospital e ele dá o rifle.", "unique-weapon-041": "Recompensa do evento dos caçadores: leve o caçador ferido ao hospital e ele dá o rifle.", "unique-weapon-079": "Recompensa do evento dos caçadores: leve o caçador ferido ao hospital e ele dá o rifle.", "unique-weapon-006": "Desafio do trono no acampamento: coma algo no trono de madeira entalhada e sobreviva ao ataque.", "clothing-pickups-048": "Desafio do trono no acampamento: coma algo no trono de madeira entalhada e sobreviva ao ataque.", "unique-weapon-039": "Perdível: só está aqui enquanto você vai ao trailer do Donnie.", "unique-weapon-072": "Depois de sobreviver ao jogo de caça na Hyde Island (você é apagado com um dardo tranquilizante na praia).", "unique-weapon-073": "Recompensa da missão do Kirk “Ajude o Kirk a achar o Sr. Mangrove”, perto do Cottonmouth Lake (só à noite).", "unique-weapon-076": "Recompensa do easter egg do Navio Fantasma.", "unique-weapon-085": "Na primeira missão secundária do Bret, com o Jason.", "unique-weapon-089": "Presente do Advogado da Caçamba: no segundo encontro com ele, dê drogas e ele entrega a arma.", "unique-weapon-091": "Na missão “The Missing Link”. Se perder, volte depois: fica no quintal, na escada da piscina.", "unique-weapon-092": "Perdível: pegue durante a missão “Headliners” (capítulo 4), depois da briga com o DWNPLY.", "unique-weapon-093": "Perdível: pegue do chão ao lado do caminhão batido durante a missão “VCIA Takedown” (capítulo 4).", "unique-weapon-094": "Depois de “Gira essa”: missão “Pegue o presente do Tyrone”, no apartamento dele em La Perle.", "unique-weapon-096": "Na missão “Safe Word”: abra o cofre na garagem do Raul no fim da missão.", "unique-weapon-098": "Na missão “Sunset” (capítulo 4): pegue no armário de armas do Raul antes de fugir da casa-barco.", "unique-weapon-099": "Na missão “Sunset” (capítulo 4): pegue no armário de armas do Raul antes de fugir da casa-barco.", "easter-egg-074": "Depois do evento do fantasma do farol de St. Lucia. Entre das 22h às 4h.", "easter-egg-196": "Só aparece durante a missão de resgate do Kenton.", "easter-egg-227": "Depois da última missão do Yago.", "clothing-pickups-002": "Perdível: a venda de garagem some depois do capítulo 1.", "clothing-pickups-033": "Perdível: a venda de garagem some quando você compra alguma coisa.", "hidden-package-085": "Depois da briga da caravana: a máscara fica lá dentro.", "hidden-package-112": "Parte de uma missão secreta (bunker com tanque).", "hidden-package-124": "Depois do capítulo 1, no esconderijo da antiga casa do Jason.", "vehicle-spawn-007": "Pedido do Randy: libera no capítulo 3, depois de “Clonin’ Keys” e “Makin’ Gs”.", "vehicle-spawn-311": "Pedido do Randy: libera no capítulo 3, depois de “Clonin’ Keys” e “Makin’ Gs”.", "vehicle-request-001": "Pedido do Moses: libera no capítulo 2, quando ele começa a mandar os pedidos.", "vehicle-request-003": "Pedido do Moses: libera no capítulo 2, quando ele começa a mandar os pedidos.", "vehicle-request-004": "Pedido do Moses: libera no capítulo 2, quando ele começa a mandar os pedidos.", "vehicle-request-005": "Pedido do Moses: libera no capítulo 2, quando ele começa a mandar os pedidos.", "vehicle-request-007": "Pedido do Moses: libera no capítulo 2, quando ele começa a mandar os pedidos.", "vehicle-request-009": "Pedido do Moses: libera no capítulo 2, quando ele começa a mandar os pedidos.", "vehicle-request-010": "Pedido do Moses: libera no capítulo 2, quando ele começa a mandar os pedidos.", "vehicle-request-002": "Pedido do Randy: libera no capítulo 3, depois de “Clonin’ Keys” e “Makin’ Gs”.", "vehicle-request-006": "Pedido do Randy: libera no capítulo 3, depois de “Clonin’ Keys” e “Makin’ Gs”.", "vehicle-request-008": "Pedido do Randy: libera no capítulo 3, depois de “Clonin’ Keys” e “Makin’ Gs”.", "vehicle-request-011": "Pedido do Randy: libera no capítulo 3, depois de “Clonin’ Keys” e “Makin’ Gs”.", "vehicle-request-012": "Pedido do Randy: libera no capítulo 3, depois de “Clonin’ Keys” e “Makin’ Gs”.", "vehicle-request-013": "Pedido do Randy: libera no capítulo 3, depois de “Clonin’ Keys” e “Makin’ Gs”.", "vehicle-request-014": "Pedido do Randy: libera no capítulo 3, depois de “Clonin’ Keys” e “Makin’ Gs”.", "vehicle-request-015": "Pedido do Randy: libera no capítulo 3, depois de “Clonin’ Keys” e “Makin’ Gs”.", "vehicle-request-016": "Pedido do Randy: libera no capítulo 3, depois de “Clonin’ Keys” e “Makin’ Gs”.", "vehicle-request-024": "Pedido do Randy: libera no capítulo 3, depois de “Clonin’ Keys” e “Makin’ Gs”.", "vehicle-request-025": "Pedido do Randy: libera no capítulo 3, depois de “Clonin’ Keys” e “Makin’ Gs”.", "vehicle-request-026": "Pedido do Randy: libera no capítulo 3, depois de “Clonin’ Keys” e “Makin’ Gs”.", "vehicle-request-027": "Pedido do Randy: libera no capítulo 3, depois de “Clonin’ Keys” e “Makin’ Gs”.", "vehicle-request-028": "Pedido do Randy: libera no capítulo 3, depois de “Clonin’ Keys” e “Makin’ Gs”.", "unique-weapon-002": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-003": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-004": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-005": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-022": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-023": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-024": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-025": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-026": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-027": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-028": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-029": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-030": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-031": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-032": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-033": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-034": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-035": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-043": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local.", "unique-weapon-044": "Só durante a operação ilegal deste lugar: pegue ao invadir e limpar o local."};
    const GENERICO = /^(Visita sugerida|Cumprir o gatilho|Exige acesso|Momento sugerido|Pedidos de Moses; aguardar|$)/;
    const aplicaQuando = () => {
      for (const p of cartography.pins) {
        const txt = QUANDO[p.id];
        if (!txt) continue;
        p.condicao = txt;
        const e = guideByPin.get(p.id);
        // na ficha só quando todos os pontos dela têm a condição (a ficha de um modelo junta pontos que não dependem de nada)
        const todos = e && cartography.pins.filter((q) => guideByPin.get(q.id) === e).every((q) => QUANDO[q.id]);
        if (e && todos) { if (GENERICO.test(e.unlock || '')) e.unlock = txt; }
        else if (!String(p.descPT || '').startsWith('Quando aparece:')) p.descPT = `Quando aparece: ${txt}${p.descPT ? ' ' + p.descPT : ''}`;
      }
    };
    aplicaQuando();
    // No painel do mapa: aviso de quando o ponto aparece, se a ficha ainda não diz isso em "Como liberar"
    if (typeof showPoint === 'function' && !window.__quandoPainel) {
      window.__quandoPainel = true;
      const prevShow = showPoint;
      window.showPoint = showPoint = function (point) {
        const r = prevShow.apply(this, arguments);
        try {
          const e = point && guideByPin.get(point.id);
          if (point && point.condicao && !(e && e.unlock === point.condicao)) {
            const det = document.getElementById('mapDetail');
            const ancora = det && (det.querySelector('.pd-actions') || det.querySelector('.atlas-detail-heading'));
            if (ancora && !det.querySelector('.pd-quando')) {
              const d = document.createElement('div');
              d.className = 'notice pd-quando';
              d.innerHTML = '<strong>⏳ Quando aparece</strong>';
              d.append(document.createTextNode(' ' + point.condicao));
              ancora.before(d);
            }
          }
        } catch (_) { /* painel segue sem o aviso */ }
        return r;
      };
    }
    window.addEventListener('load', () => setTimeout(aplicaQuando, 0));
    // Armas soltas que ainda saíam com o nome em inglês (ou meio traduzido) no mapa
    const NOME_ARMA_PT = {
      'weapon-spawn-001': 'Fuzil de precisão', 'weapon-spawn-026': 'Fuzil de precisão', 'weapon-spawn-102': 'Fuzil de precisão (torre de caça)',
      'weapon-spawn-015': 'Escopeta de bomba', 'weapon-spawn-025': 'Revólver de ouro', 'weapon-spawn-098': 'Esconderijo de armas (casa)',
      'weapon-spawn-123': 'Duas caixas de armas (Focus)', 'weapon-spawn-218': 'Escopeta e fuzil de precisão (Mer-Can Blast)', 'weapon-spawn-222': 'Cano',
      'weapon-spawn-223': 'Disco Whee', 'weapon-spawn-246': 'Esconderijo de armas (sala do arsenal)', 'weapon-spawn-251': 'Raquete de tênis',
    };
    for (const p of cartography.pins) if (NOME_ARMA_PT[p.id]) { p.namePT = NOME_ARMA_PT[p.id]; p.searchText = `${p.searchText || ''} ${NOME_ARMA_PT[p.id]}`; }
    // Distintos escritos de outro jeito no mapa ("Imponte Ruiner Turbo" x "Imponte Turbo Ruiner", "Schafer" x "Schafter"):
    // todas as palavras do nome da ficha (menos o fabricante) aparecem no nome do ponto, em qualquer ordem
    const quase = (a, b) => a === b || (a.length > 4 && b.length > 4 && Math.abs(a.length - b.length) <= 1 && (() => {
      let i = 0, j = 0, d = 0;
      while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } d++; if (d > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
      return d + (a.length - i) + (b.length - j) <= 1; })());
    const VAZIAS = new Set(['the', 'de', 'do', 'da', 'and', 'atv', 'motorcycle', 'boat', 'legends', 'ii']);
    const distintos = DATA.entries.filter((e) => e.cat === 'Veículos de destaque' && e.mapAlias).map((e) => [e, semAno(toks(e.mapAlias)).slice(1).filter((w) => !VAZIAS.has(w))]).filter(([, w]) => w.length >= 2);
    for (const p of livres('vehicle')) {
      const tp = semAno(toks(String(p.nameOrig || p.name || ''))).filter((w) => !VAZIAS.has(w));
      const achou = distintos.filter(([, w]) => w.every((x) => tp.some((y) => quase(x, y))));
      if (achou.length === 1) ligar(p, achou[0][0]);
      else if (achou.length > 1) { const m = Math.max(...achou.map(([, w]) => w.length)); const top = achou.filter(([, w]) => w.length === m); if (top.length === 1) ligar(p, top[0][0]); }
    }
    // Quem já tinha marcado o ponto no mapa fica com a ficha marcada na Lista
    try {
      const achados = new Set((typeof mapProgress !== 'undefined' && mapProgress.found) || []);
      let mudou = false;
      const tirar = new Set();
      for (const [p, e] of novos) {
        if (!achados.has(p.id) || e.target > 0) continue;
        if (!isDone(e)) { state[e.id] = { ...(state[e.id] || {}), done: true }; mudou = true; }
        tirar.add(p.id); // a ficha passa a guardar a marcação deste ponto
      }
      if (tirar.size) { mapProgress.found = mapProgress.found.filter((id) => !tirar.has(id)); if (typeof saveMapProgress === 'function') saveMapProgress(); }
      if (mudou && typeof save === 'function') save();
    } catch (_) { /* sem progresso salvo */ }
    try { window.leonidaRedesenharAgora && window.leonidaRedesenharAgora(); } catch (_) { /* o mapa redesenha sozinho */ }
  }

  /* ================= Easter eggs do mapa do Jean ================= */
  if (typeof cartography !== 'undefined' && cartography && typeof guideByPin !== 'undefined') {
    const SEG = 'Segredos e easter eggs';
    for (const p of cartography.pins) {
      if (!p.grupoJean || guideByPin.get(p.id)) continue;
      const id = 'x-ee-' + p.id.replace(/^jean-ee-/, '');
      if (byId.has(id)) continue;
      // já existe uma ficha com esse mesmo nome, ainda sem ponto (veio de outra lista): liga em vez de repetir
      const nomeN = String(p.nomeJean || p.namePT || p.name).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      const igual = DATA.entries.find((x) => x.cat === SEG && !(typeof pinByGuide !== 'undefined' && pinByGuide.get(x.id))
        && String(x.title).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() === nomeN);
      if (igual) { guideByPin.set(p.id, igual); if (typeof pinByGuide !== 'undefined') pinByGuide.set(igual.id, p); igual.pinId = p.id; continue; }
      const frases = String(p.descPT || '').split(/(?<=\.)\s+(?=Dica:)/).map((s) => s.trim()).filter(Boolean);
      const e = {
        id, title: `${p.grupoJean && p.grupoJean !== 'Diversos' ? p.grupoJean + ': ' : ''}${p.nomeJean || p.namePT || p.name}`, cat: SEG, catOrig: SEG, chapter: 0,
        where: p.hood || '', region: p.county || '', source: 'jean', reward: '', how: '', alert: '', unlock: '', target: 0, kind: 'extra', edition: 'Base',
        code: '', order: 900 + (p.ordemJean || 0), prep: '', certainty: 'Documentado', detail: 'Easter egg', revised: true, success: '', group: 'completar',
        hood: p.hood || '', county: p.county || '', pinId: p.id, facts: { Grupo: p.grupoJean || 'Easter egg' },
        steps: (frases.length ? frases : ['Vá ao ponto do mapa e procure o easter egg.']).map((text, i) => ({ id: `j${i + 1}`, text })),
        searchAlias: `easter egg segredo ${p.grupoJean || ''} ${p.name}`,
      };
      DATA.entries.push(e);
      byId.set(id, e);
      guideByPin.set(p.id, e);
      if (typeof pinByGuide !== 'undefined') pinByGuide.set(id, p);
      // quem já tinha marcado o ponto no mapa fica com a ficha marcada
      try {
        if (typeof mapProgress !== 'undefined' && mapProgress.found.includes(p.id)) {
          state[id] = { ...(state[id] || {}), done: true };
          mapProgress.found = mapProgress.found.filter((x) => x !== p.id);
          if (typeof saveMapProgress === 'function') saveMapProgress();
        }
      } catch (_) { /* sem progresso salvo */ }
    }
    // Os outros pontos de easter egg do mapa (fora dos grupos do Jean): ficha própria, ou a ficha que já existe se for a mesma coisa.
    // Mais os easter eggs do Heist Atlas que não têm ponto no mapa.
    const EE = {"nomes":{"hidden-package-018":["Caixa de energia sem sinal (Giant Grab)","Curiosidades"],"hidden-package-022":["QR code “Pare! Não dê descarga”","#NoFlushers (QR codes e pichações)"],"hidden-package-072":["Provas de um assassinato (atrás da casa da Mandy)","Terror e cenas macabras"],"hidden-package-082":["Cama que apita no observatório","Curiosidades"],"hidden-package-093":["Masmorra sexual","Curiosidades"],"hidden-package-105":["Porão do estúdio pornô","Curiosidades"],"hidden-package-107":["Sapo para lamber (na lixeira)","Bichos"],"hidden-package-123":["Casa da conspiração do GTA San Andreas (Belville)","Referências a filmes, séries e jogos"],"easter-egg-001":["“Ele precisa ser encontrado” (escrita na cabana)","Terror e cenas macabras"],"easter-egg-002":["Pescadora engolida por uma píton","Terror e cenas macabras"],"easter-egg-006":["Lucia possuída (fábrica abandonada)","Terror e cenas macabras"],"easter-egg-007":["Orca","Bichos"],"easter-egg-008":["Galpão das bonecas robô","Terror e cenas macabras"],"easter-egg-009":["Vídeo no celular da Ilha do SOS","Terror e cenas macabras"],"easter-egg-013":["QR code que abre um site de verdade","Curiosidades"],"easter-egg-014":["Van da Bugstar de Los Santos","Referências a filmes, séries e jogos"],"easter-egg-020":["O Gary não é o único (outro jacaré de chapéu)","Bichos"],"easter-egg-025":["Casa do Brian e da Lori","Curiosidades"],"easter-egg-028":["Pista da seita dos pássaros (“Não confie nos pássaros”)","Curiosidades"],"easter-egg-029":["Restos de uma festa de adolescentes","Curiosidades"],"easter-egg-031":["Família de cachorros (o cachorro te salva no mar)","Bichos"],"easter-egg-034":["Cachorro de oncinha rosa com minimansão","Bichos"],"easter-egg-035":["Referência a Jogos Mortais (ataque misterioso)","Referências a filmes, séries e jogos"],"easter-egg-036":["Enigma do laboratório de caranguejos","Curiosidades"],"easter-egg-037":["Panfleto #NoFlushers (último andar da Ajax Gym)","#NoFlushers (QR codes e pichações)"],"easter-egg-038":["Bebida roxa misteriosa (boxes de depósito)","Curiosidades"],"easter-egg-041":["Urso trancado","Bichos"],"easter-egg-045":["Breaking Bad: fachada de dedetização","Referências a filmes, séries e jogos"],"easter-egg-042":["Fantasma na estrada com neblina (3h da manhã)","Terror e cenas macabras"],"easter-egg-040":["Set pornô na piscina","Curiosidades"],"easter-egg-046":["Porão do Dante (falha do jogo)","Curiosidades"],"easter-egg-047":["Panfleto do Skunk Ape","Curiosidades"],"easter-egg-050":["Perseguidor invencível (do alto da torre)","Terror e cenas macabras"],"easter-egg-054":["Alavanca e botão da torre","Curiosidades"],"easter-egg-057":["Tommy Vercetti? (senhor no vinhedo)","Referências a filmes, séries e jogos"],"easter-egg-055":["Grove Street (referência ao San Andreas)","Referências a filmes, séries e jogos"],"easter-egg-052":["Barracão de brinquedos sexuais","Curiosidades"],"easter-egg-060":["Celular com vídeo de ataque (acampamento)","Terror e cenas macabras"],"easter-egg-061":["Crocodilos mansos na margem do rio","Bichos"],"easter-egg-063":["Corpo enforcado cercado por jacarés","Terror e cenas macabras"],"easter-egg-066":["Casa que pega fogo","Curiosidades"],"easter-egg-059":["QR code #NoFlushers (banheiro masculino)","#NoFlushers (QR codes e pichações)"],"easter-egg-068":["Bunker dos corpos clonados","Terror e cenas macabras"],"easter-egg-069":["Festa de aniversário com pizza","Curiosidades"],"easter-egg-071":["Trailer com dois corpos","Terror e cenas macabras"],"easter-egg-075":["O navio fantasma (depois do diário)","Terror e cenas macabras"],"easter-egg-076":["Hovercraft encalhado","Curiosidades"],"easter-egg-077":["QR code #NoFlushers (banheiro do bar)","#NoFlushers (QR codes e pichações)"],"easter-egg-078":["Casa do assassinato (Surfside Drive)","Terror e cenas macabras"],"easter-egg-079":["Pichação do Leviatã","Curiosidades"],"easter-egg-087":["Casa de Halloween com carro dos Caça-Fantasmas","Referências a filmes, séries e jogos"],"easter-egg-088":["Casa dos manequins","Terror e cenas macabras"],"easter-egg-089":["QR code #NoFlushers (chuveiro)","#NoFlushers (QR codes e pichações)"],"easter-egg-090":["QR code #NoFlushers (banheiro feminino)","#NoFlushers (QR codes e pichações)"],"easter-egg-093":["A voz no capim alto (23h às 4h)","Terror e cenas macabras"],"easter-egg-094":["Esconderijo na mansão dos furries","Curiosidades"],"easter-egg-095":["Tartarugas Ninja","Referências a filmes, séries e jogos"],"easter-egg-096":["Cachorro no jet ski (Ilha dos Cachorros)","Bichos"],"easter-egg-097":["QR code #NoFlushers (academia Zenith)","#NoFlushers (QR codes e pichações)"],"easter-egg-100":["Banheiro-discoteca","Curiosidades"],"easter-egg-103":["Ligação na torre de caça","Curiosidades"],"easter-egg-105":["Barco do cartel (dinheiro e cocaína)","Curiosidades"],"easter-egg-106":["Futebol americano com o cachorro","Bichos"],"easter-egg-108":["Red Dead Redemption 2: ataque à Mansão Braithwaite","Referências a filmes, séries e jogos"],"easter-egg-109":["Casa ensanguentada","Terror e cenas macabras"],"easter-egg-110":["Vídeo de abdução alienígena (celular na grama)","Curiosidades"],"easter-egg-111":["Gnomos e bonecos no outdoor","Curiosidades"],"easter-egg-112":["Estúdios Megamundo","Curiosidades"],"easter-egg-113":["Ossos do Leviatã (fundo do mar)","Curiosidades"],"easter-egg-114":["Muscle car destruído (o Charger do Dom Toretto)","Referências a filmes, séries e jogos"],"easter-egg-115":["Cachorro fantasiado de alienígena","Bichos"],"easter-egg-116":["Crocodilo no armário","Bichos"],"easter-egg-117":["Esgoto misterioso do hotel","Curiosidades"],"easter-egg-118":["Avião com boca de crocodilo","Curiosidades"],"easter-egg-119":["Van conspiracionista","Curiosidades"],"easter-egg-120":["Prédio do movimento No Flushers","#NoFlushers (QR codes e pichações)"],"easter-egg-121":["Pizza no telhado (Breaking Bad)","Referências a filmes, séries e jogos"],"easter-egg-128":["Demo do sintetizador (estúdio de música)","Curiosidades"],"easter-egg-129":["Cidade dos Cachorros","Bichos"],"easter-egg-130":["Peixe morto na privada","Curiosidades"],"easter-egg-131":["Explorer do Jurassic Park","Referências a filmes, séries e jogos"],"easter-egg-132":["Trailer com cena de crime","Terror e cenas macabras"],"easter-egg-133":["Miado do gato fantasma","Terror e cenas macabras"],"easter-egg-134":["Gato bombaim fantasma","Terror e cenas macabras"],"easter-egg-136":["Lista de pontos de pesca (bancada da garagem)","Curiosidades"],"easter-egg-137":["Celular embaixo da ponte","Terror e cenas macabras"],"easter-egg-138":["Demo do piano (tema do GTA IV)","Referências a filmes, séries e jogos"],"easter-egg-139":["Motoqueiro morto na trilha","Terror e cenas macabras"],"easter-egg-140":["Panfleto “Ligue para o Kirk”","Curiosidades"],"easter-egg-141":["Academia do pântano","Curiosidades"],"easter-egg-142":["Streetbeefs","Referências a filmes, séries e jogos"],"easter-egg-144":["Gato policial","Bichos"],"easter-egg-146":["Pista da seita dos pássaros (placa Birdgate Hoax)","Curiosidades"],"easter-egg-147":["Robôs sexuais no contêiner","Curiosidades"],"easter-egg-148":["Quatro gatos numa garagem","Bichos"],"easter-egg-150":["Pichação “Os monstros existem”","Terror e cenas macabras"],"easter-egg-152":["Paraquedista pendurado na árvore","Terror e cenas macabras"],"easter-egg-153":["Pichação do monstro marinho","Curiosidades"],"easter-egg-154":["Academia de influencer (garagem perto da I-297)","Curiosidades"],"easter-egg-155":["Crocodilo mutante (praia)","Bichos"],"easter-egg-156":["Arugula, a cachorra da Shirley","Bichos"],"easter-egg-157":["Mensagem da simulação (faixa no píer)","Curiosidades"],"easter-egg-158":["Corpo amarrado a uma prancha","Terror e cenas macabras"],"easter-egg-159":["Casa dos rottweilers","Bichos"],"easter-egg-160":["Cidade dos manequins (vagões de trem)","Terror e cenas macabras"],"easter-egg-161":["Escultura do kraken atacando um avião","Curiosidades"],"easter-egg-162":["Panfleto do Skunk Ape (mural)","Curiosidades"],"easter-egg-165":["Ensaio fotográfico pelado no píer","Curiosidades"],"easter-egg-167":["Minigolfe no teto do trailer","Curiosidades"],"easter-egg-168":["Vaca em decomposição","Terror e cenas macabras"],"easter-egg-169":["Adesivo #NoFlushers (banheiro masculino trancado)","#NoFlushers (QR codes e pichações)"],"easter-egg-171":["Prêmio das letras do Peewee’s","Curiosidades"],"easter-egg-172":["Crocodilo mutante (na água)","Bichos"],"easter-egg-174":["Perigos infláveis","Curiosidades"],"easter-egg-164":["Controles da represa (esvaziar o Reservatório Kalaga)","Curiosidades"],"easter-egg-166":["Terraplanista no bar do hotel","Curiosidades"],"easter-egg-163":["Ragdoll, a gata","Bichos"],"easter-egg-170":["Caixa de correio de micro-ondas","Curiosidades"],"easter-egg-173":["Foto de Ulfsstaðr","Curiosidades"],"easter-egg-175":["Bilhete “Eu sabia que você faria isso”","Curiosidades"],"easter-egg-176":["Bola gigante presa na árvore","Curiosidades"],"easter-egg-178":["Cadeira de tortura de sequestro","Terror e cenas macabras"],"easter-egg-177":["Academia de influencer na garagem","Curiosidades"],"easter-egg-179":["Toca escondida do cachorro","Bichos"],"easter-egg-180":["Puma enjaulado na garagem","Bichos"],"easter-egg-182":["Jabuti-gopher de estimação","Bichos"],"easter-egg-181":["Telessexo da vovó","Curiosidades"],"easter-egg-183":["Central de golpes por telefone","Curiosidades"],"easter-egg-184":["Sala de tortura (martelo e serrote)","Terror e cenas macabras"],"easter-egg-185":["Tenebrae Lux: quebre a quarta parede (farol)","Curiosidades"],"easter-egg-189":["Casa de praia com festa nudista","Curiosidades"],"easter-egg-190":["Pichação “Alienígenas levaram meu pai”","Curiosidades"],"easter-egg-191":["Minigolfe improvisado no terraço do hotel","Curiosidades"],"easter-egg-186":["Gunther Griffin Paper Company (The Office)","Referências a filmes, séries e jogos"],"easter-egg-192":["QR code #NoFlushers (junto à privada)","#NoFlushers (QR codes e pichações)"],"easter-egg-195":["Sala de tratamento 03","Curiosidades"],"easter-egg-196":["Terrible Tim (homem na boia em alto-mar)","Referências a filmes, séries e jogos"],"easter-egg-197":["Cartaz da Rad Dads Redemption Tour","Referências a filmes, séries e jogos"],"easter-egg-198":["Facão de Sexta-Feira 13","Referências a filmes, séries e jogos"],"easter-egg-200":["Cachorra diva (pet shop)","Bichos"],"easter-egg-202":["Vídeo de manobras de BMX","Curiosidades"],"easter-egg-203":["Acampamento com corpos","Terror e cenas macabras"],"easter-egg-204":["Miniaturas de veículos do universo 3D (loja de souvenir)","Referências a filmes, séries e jogos"],"easter-egg-205":["Entrada da mina","Curiosidades"],"easter-egg-206":["Yorkshire preso (Midway Motel)","Bichos"],"easter-egg-207":["Carta da Martha","Curiosidades"],"easter-egg-208":["Casa do assassinato","Terror e cenas macabras"],"easter-egg-209":["Irmão morto","Terror e cenas macabras"],"easter-egg-211":["Quarto BDSM da vovó","Curiosidades"],"easter-egg-212":["Navio-irmão do Platypus (GTA IV)","Referências a filmes, séries e jogos"],"easter-egg-214":["Escorregador da piscina","Curiosidades"],"easter-egg-210":["Memorial do presidente Russo","Curiosidades"],"easter-egg-215":["Casa dos gatos","Bichos"],"easter-egg-216":["Boias de piscina em formato de piada","Curiosidades"],"easter-egg-217":["QR code da missão “Antichasse”","Curiosidades"],"easter-egg-219":["Cartaz de Glory Souls II","Referências a filmes, séries e jogos"],"easter-egg-220":["QR code #NoFlushers (banheiro do King Gator Adventure Golf)","#NoFlushers (QR codes e pichações)"],"easter-egg-221":["Cores do fliperama","Curiosidades"],"easter-egg-222":["Base jump extra (caixa-d’água de Watson Bay)","Curiosidades"],"easter-egg-223":["Ligação com o presidente Russo","Curiosidades"],"easter-egg-224":["Academia dos nudistas","Curiosidades"],"easter-egg-225":["Sala secreta das fotos de pés","Curiosidades"],"easter-egg-226":["Flamingo preso na gaiola","Bichos"],"easter-egg-227":["Memorial do Yago","Curiosidades"],"easter-egg-228":["Pichação “ESCUTE + OLHE PARA CIMA”","Terror e cenas macabras"],"easter-egg-229":["Estúdio de pole dance na garagem","Curiosidades"],"easter-egg-230":["Droga experimental (vida máxima maior)","Curiosidades"],"easter-egg-231":["Vítima de serial killer (carro rosa no ferro-velho)","Terror e cenas macabras"],"easter-egg-232":["Scott Storch ao piano","Referências a filmes, séries e jogos"],"easter-egg-233":["Estúdio de vídeo na garagem","Curiosidades"],"easter-egg-234":["Esteira que funciona (garagem)","Curiosidades"]},"ha":[["ha-ee-backrooms","Backrooms (contêiner laranja do Lago Tallaloko)","Curiosidades","Lago Tallaloko (escavação), Condado de Lummox",["Vá à escavação na margem sudeste do Lago Tallaloko, ao norte de Millport. Procure o contêiner laranja aberto (o amarelo da Scoop ao lado não tem nada a ver).","Antes de mexer, troque para quem você quer que ganhe o bônus: ele vai para quem comer o que está na caixa.","Interaja com o objeto marcado “???” na mesa. Você cai num labirinto sem fim de contêineres, com trechos de plataforma.","Siga até o fim pulando quando o jogo mandar. Não pegue a primeira placa EXIT: ela leva para a água.","Recompensa: mais fôlego máximo para sempre e a tatuagem Mind Maze. Desistir pelo comando de desistir tira você de lá, mas sem o bônus."]],["ha-ee-buckskin-sign","Placa vermelha do Pântano Buckskin (tesouro)","Curiosidades","Norte do Pântano Buckskin, Condado de Kelly",["Vá de aerobarco ao norte do Pântano Buckskin (a nor-nordeste da torre de observação e a leste da Emerald Springs Country Store). O fim é raso: dá para andar. Cuidado com os jacarés.","Pare de frente para a placa de madeira vermelha. Os números estão de cabeça para baixo: leia o reflexo na água (de noite, com lanterna, fica mais fácil).","O caminho é: 8 passos para a esquerda (toco com uma cruz), 18 para trás (tronco com a segunda cruz), 13 na diagonal para trás e à esquerda (terceira cruz) e 11 na diagonal para trás e à direita, até um toco quebrado.","Se se perder, siga as cruzes de árvore em árvore em vez de contar passos.","O tesouro está debaixo d’água, no pé do toco: revólver Duke Arms Mustang .357 com mira, munição e um tijolo de cocaína de US$ 1.200. Se os dois espaços de pistola estiverem cheios, guarde uma no porta-malas antes."]],["ha-ee-pentagram","Ritual do pentagrama (galpão de Capri)","Terror e cenas macabras","Galpão abandonado a oeste do Tortoise Lake, Capri",["Salve o jogo antes. Vá de noite ao galpão abandonado a oeste do Tortoise Lake, em Capri.","Nocauteie um pedestre sem matar (ele precisa estar desacordado), carregue para dentro e deite no pentagrama.","As luzes apagam, as velas acendem e vêm as visões; uma voz chama você para a sala ao lado.","Aparece o demônio: bala e explosivo não fazem nada. Pegue os dois coquetéis molotov no canto direito do fundo do galpão e ponha fogo nele."]],["ha-ee-radio-message","Mensagem escondida na rádio (CircoLoco)","Mistérios sem solução","Qualquer lugar (rádio)",["Sintonize a CircoLoco Records Radio e espere tocar “Rhythm of the Night”, do Michael Bibi (a rádio é aleatória, não tem hora certa).","Por volta de 1:48 da música entra uma voz grave e distorcida por baixo da batida, por quase um minuto. Use fone de ouvido: pela TV ela some.","A voz descreve um caminho até uma cidade escondida (pântanos, placas quebradas, um farol piscando longe da costa, uma cidade “sob a grama”).","Ainda não foi resolvido. O melhor palpite são as ruínas submersas da Baía de Leonida, mas a entrada está bloqueada e nenhuma cidade foi achada."]],["ha-ee-bronze-door","Porta de bronze da Dalton Island","Mistérios sem solução","Parque de esculturas da Dalton Island (sob o Big Entrance)",["Pegue a balsa no terminal da Waxman Island (US$ 50 cada trecho; dá para levar carro) ou vá de barco ou helicóptero.","Na Dalton Island, siga para o sul até o parque de esculturas no meio da ilha e desça a escada até o fosso sob a escultura de bronze redonda (Big Entrance).","A porta fica no alto, no fundo, ao lado do muro de runas. Escanear a placa do Big Entrance com o WAiNK dá o dígito 3 (do código 7304 da cabana Evergreen, no Lago Tallaloko).","Ninguém conseguiu abrir: já tentaram foguete, explosivo, tanque e códigos. É um mistério sem solução."]],["ha-ee-hurricanes","Furacões (e a placa do Furacão Roxy)","Curiosidades","Complexo do Freddie, norte do Condado de Leonard",["Invada o complexo do Freddie uma vez por conta própria e espere a mensagem dele.","Faça a missão “Teste as defesas do Freddie de novo”: o primeiro furacão chega durante a cena do bunker.","Depois disso os furacões entram no clima de Leonida e aparecem de vez em quando: céu escuro, chuva forte e vento que derrapa carro (motos e carros leves sofrem mais).","A placa “Hurricane Roxy” é do Trailer 2, num bar das Keys (provavelmente o Rusty Anchor, em Key Lento); no jogo lançado ela pode não aparecer."]],["ha-ee-assman","Placa ASSMAN (Seinfeld)","Referências a filmes, séries e jogos","Pátio da polícia de Hamlet (missão “Atenção indesejada”)",["Só dá para ver em “Atenção indesejada”, no capítulo 1: é o Imponte Phoenix vermelho com chamas que o Cal quer de volta, no pátio da polícia de Hamlet.","Solte o gancho do guincho azul e branco e saia com o carro: a placa ASSMAN fica atrás.","Tire a foto antes de chegar ao Pay ’n’ Spray de Hamlet, onde o carro muda de cor. Não destrua o Phoenix (a missão falha).","É uma piada do episódio “The Fusilli Jerry”, de Seinfeld. Missão não se repete: se perder, só com um save anterior."]],["ha-ee-little-sam","Little Sam (o homem calado do clube do Big Mike)","Referências a filmes, séries e jogos","Clube do Big Mike em obras, Salton",["No capítulo 3, em “Hora do Boobie”, leve o Boobie Ike até o clube novo do Big Mike, em Salton.","Lá dentro, procure um senhor de barba, camiseta simples e vassoura: o Big Mike apresenta como Little Sam, que quase não fala.","Bônus: quebre a janela do carro do Boobie e o Sam sai correndo com a vassoura levantada.","Muitos acham que é o Sam Houser, presidente da Rockstar; a Rockstar não confirma nem nega."]],["ha-ee-plates","Placas de Leonida (a placa do trailer)","Curiosidades","Qualquer oficina de modificação",["Leve um carro seu (carro roubado com rastreador precisa ser registrado antes) a uma oficina, como a Coastal Auto Care.","Abra Cosméticos > Placas e veja os quatro grupos: Padrão, Escolar, Esportiva e Fauna. A “Leonida Oranges” (Padrão, US$ 55) deve ser a do trailer (LEONIDA, laranja, GOODTIME STATE).","A oficina só troca o desenho; o número fica. Para número novo, registre um carro roubado no Moses (a partir do capítulo 2) ou num Pay ’n’ Spray (a partir do capítulo 3). No Moses, pinte antes: a opção Registrar só aparece depois.","Deixe uma vaga de garagem livre, senão não registra. Não dá para escolher texto."]],["ha-ee-final-act","Podcast Final Act (os crimes do GTA V)","Referências a filmes, séries e jogos","Rádio (podcasts sob demanda)",["No carro, abra a roda de rádio e aperte R3 para a lista Sob Demanda; escolha Final Act. A pé, precisa de fones de ouvido de loja de eletrônicos, um para cada protagonista.","Alguns episódios já estão liberados; os outros abrem conforme você joga e explora. Para episódios longos, uma viagem de ônibus ajuda.","É um podcast de crime real sobre as mortes de Floyd Hebert e Debra, em 2013, no GTA V: o primo Wade, preso pelo crime, fala do Michael, do Franklin e de um “melhor amigo” sem nome; depois entram Dave Norton e Solomon Richards."]],["ha-ee-looney-tunnel","Túnel pintado no muro (Looney Tunes)","Referências a filmes, séries e jogos","Decor District, Vice City",["No Decor District, a uns 160 m a sudeste da loja Fufu, na direção de um posto: num entroncamento de três vias numa rua de acesso à via expressa.","É um mural que finge que a estrada continua por baixo de uma ponte, como nos desenhos do Papa-Léguas.","É parede de verdade: bater estraga o carro e pode machucar. Não tem nada atrás."]],["ha-ee-we-came-together","“We Came Together” (paródia de The Last of Us)","Referências a filmes, séries e jogos","Loja Game Horde, Crossroad Park Mini Mall, Port Gellhorn",["Entre na Game Horde, no Crossroad Park Mini Mall, em Port Gellhorn, e olhe as caixas de jogo nas prateleiras.","Uma imita a série The Last of Us, com o selo “I, II & III Remasters of the Remakes”, zoando as tantas remasterizações e refeitos."]],["ha-ee-mile-zero-tank","Tanque e caça da Mile Zero Air Station","Curiosidades","Mile Zero Air Station, Condado de Mariana",["Liberado no capítulo 1, depois de “Tá nervoso? Vai pescar”. Salve antes de entrar.","Suba em alta velocidade a rampa de terra na entrada sudeste da base e pule a cerca. De barco, dá para subir pela escada do cargueiro no píer oeste.","Os tanques Rhino ficam destrancados nos pátios de veículos do sul, perto de onde você cai; há mais no porto. Os caças P-996 Lazer ficam na pista, mais ao norte.","Pegar o tanque dá 3 estrelas; o caça, 4 ou 5. Atirar na base ou quebrar o portão sobe rápido até 6.","Atirar em inimigos com o tanque dá o troféu Challenging Tank. Saia pela rampinha em frente ao monte de terra ou passando com o tanque por uma guarita. O Rhino não vai para a garagem."]],["ha-ee-rockstar-refs","Referências a outros jogos da Rockstar","Referências a filmes, séries e jogos","Vários lugares",["Livro de memórias da máfia de Liberty City (GTA IV): na mesa perto da porta dos fundos da casa do Jason; só no capítulo 1.","Faroeste de New Austin (Red Dead Redemption): na Jacob’s Tavern, em Millport.","Toque Wind Chimes (GTA V): nas configurações do celular.","Conversa sobre o bunker do jetpack sob o Mount Chiliad (GTA V): dois homens num bar, numa missão do começo.","Barco do Michael (GTA V): na frente da casa do Jason, com o mapa de Los Santos no GPS.","Niko Bellic (GTA IV) aparece nas cenas de “O preço da liberdade”; Jimmy De Santa (GTA V) espera na porta do Jack of Hearts em “Atrações principais”.","Casinha de cachorro da Mansão Braithwaite (RDR2): num quintal de Capri; o prêmio é a carta colecionável Ratface no telhado.","Quadro de Undead Nightmare (o da máscara de jade): na garagem do prédio mais ao norte das Rialto Islands, em Vice City."]]]};
    const GRUPOS_EE = ['Curiosidades', 'Referências a filmes, séries e jogos', 'Terror e cenas macabras', 'Mistérios sem solução', 'Bichos', '#NoFlushers (QR codes e pichações)'];
    const MESMA = { 'easter-egg-171': /^Peewees — prêmio final$/, 'easter-egg-047': /^Skunkologia 101/, 'easter-egg-162': /^Skunkologia 101/, 'easter-egg-185': /^Tenebrae Lux/,
      'easter-egg-036': /^Laboratório de caranguejos/, 'easter-egg-121': /^Pizza de Breaking Bad$/, 'easter-egg-045': /dedetização de Breaking Bad/, 'easter-egg-095': /^Tartarugas Ninja$/,
      'easter-egg-009': /^Ilha do SOS$/, 'easter-egg-042': /La Llorona/, 'easter-egg-161': /^Escultura de Kraken$/, 'easter-egg-140': /Kirk/,
      'easter-egg-018': /^Garagem dos flamingos$/, 'hidden-package-129': /^Fonte da juventude de Capri$/i, 'easter-egg-056': /^Casa misteriosa de Belville$/ };
    const pinsEE = new Map(cartography.pins.filter((p) => p.kind === 'easteregg').map((p) => [p.id, p]));
    for (const [pid, re] of Object.entries(MESMA)) {
      const p = pinsEE.get(pid);
      if (!p || guideByPin.get(pid)) continue;
      const l = DATA.entries.filter((e) => re.test(e.title));
      if (l.length !== 1) continue;
      const e = l[0], q = typeof pinByGuide !== 'undefined' && pinByGuide.get(e.id);
      if (q && Math.hypot(q.x - p.x, q.y - p.y) > 6) continue;
      guideByPin.set(pid, e);
      if (typeof pinByGuide !== 'undefined' && !q) { pinByGuide.set(e.id, p); e.pinId = pid; }
    }
    const novaEE = (id, title, grupo, where, steps, p) => {
      const e = { id, title, cat: SEG, catOrig: SEG, chapter: 0, where: where || (p && p.hood) || '', region: (p && p.county) || 'Várias regiões / sem lugar fixo', source: p ? 'mapa' : 'heistatlas',
        reward: '', how: '', alert: '', unlock: '', target: 0, kind: 'extra', edition: 'Base', code: '', order: 9000, prep: '', certainty: 'Documentado', detail: 'Easter egg', revised: true,
        success: '', group: 'completar', hood: (p && p.hood) || '', county: (p && p.county) || '', facts: { Grupo: grupo }, grupoSeg: grupo,
        steps: steps.map((text, i) => ({ id: `h${i + 1}`, text })), searchAlias: `easter egg segredo ${grupo} ${p ? p.name : ''}` };
      if (p) e.pinId = p.id;
      DATA.entries.push(e); byId.set(id, e);
      return e;
    };
    for (const p of pinsEE.values()) {
      if (guideByPin.get(p.id) || p.grupoJean) continue;
      const id = 'x-ee-' + p.id;
      if (byId.has(id)) continue;
      const [nome, grupo] = EE.nomes[p.id] || [String(p.namePT || p.name).replace(/^Easter egg:\s*/i, ''), 'Curiosidades'];
      const texto = String(p.descPT || p.description || '').trim();
      const e = novaEE(id, nome, grupo, '', [texto || 'Vá ao ponto do mapa e procure o easter egg.'], p);
      guideByPin.set(p.id, e);
      if (typeof pinByGuide !== 'undefined') pinByGuide.set(id, p);
      try {
        if (typeof mapProgress !== 'undefined' && mapProgress.found.includes(p.id)) {
          state[id] = { ...(state[id] || {}), done: true };
          mapProgress.found = mapProgress.found.filter((x) => x !== p.id);
          if (typeof saveMapProgress === 'function') saveMapProgress();
        }
      } catch (_) { /* sem progresso salvo */ }
    }
    for (const [id, title, grupo, where, steps] of EE.ha) if (!byId.has(id)) novaEE(id, title, grupo, where, steps, null);
    // O mesmo segredo vinha de fontes diferentes com outro nome (uma ficha sem ponto e outra com ponto, ou duas
    // fichas do mesmo lugar): fica uma só. A que some passa a marcação e, se for mais completa, os passos.
    // [sai, fica, 't' = leva também o título]
    const MESMO_SEGREDO = [
      ['e0430', 'x-ee-easter-egg-141'], ['e0460', 'x-ee-easter-egg-170'], ['g6io-eggs-motel-de-scarface', 'x-ee-easter-egg-039'],
      ['gta-poi-zhp0qzye', 'x-ee-easter-egg-155'], ['gta-poi-y3mwxzg2', 'x-ee-easter-egg-005'], ['gta-poi-sq2xdvwk', 'x-ee-easter-egg-circles-of-hell-camp'],
      ['gta-poi-fjhe7zp3', 'x-ee-easter-egg-032'], ['gta-poi-qfx5pzsj', 'x-ee-easter-egg-073'], ['gta-poi-h00gpphq', 'x-ee-easter-egg-074'],
      ['gta-poi-gp7ze4p0', 'x-ee-easter-egg-ghost-ship-wreck'], ['e0456', 'x-ee-easter-egg-111'], ['e0437', 'x-ee-easter-egg-115'],
      ['gta-poi-fg0qf4mm', 'x-ee-easter-egg-064'], ['e0414', 'x-ee-easter-egg-010'], ['e0415', 'g6io-portal-portal-de-vice-city-torre-badger-r-d'],
      ['e0423', 'x-ee-hidden-package-128'], ['e0429', 'x-ee-hidden-package-128'], ['g6io-eggs-perna-protetica', 'x-ee-easter-egg-067'],
      ['gta-poi-rnpdhe69', 'x-ee-easter-egg-030'], ['gta-poi-pdbjxh8h', 'x-ee-easter-egg-050'], ['gta-poi-aehfh0w8', 'x-ee-easter-egg-016'],
      ['e0427', 'x-ee-easter-egg-002'], ['gta-poi-mxg3t7cj', 'x-ee-easter-egg-008'], ['gta-poi-f0aj3hg3', 'x-ee-easter-egg-084'],
      ['e0424', 'x-ee-easter-egg-001'], ['e0462', 'x-ee-easter-egg-003'], ['e0449', 'x-ee-easter-egg-012'], ['e0405', 'x-ee-easter-egg-019'],
      ['e0406', 'x-ee-easter-egg-019'], ['e0448', 'x-ee-easter-egg-110'], ['e0441', 'x-ee-firewatch-switchback'],
      ['e0432', 'g6io-side-help-kirk-find-mr-mangrove'], ['e0465', 'ha-ee-pentagram'], ['e0466', 'ha-ee-we-came-together'],
      ['ha-ee-backrooms', 'gta-poi-q1dah7wy', 't'],
    ];
    {
      const tam = (e) => (e.steps || []).reduce((n, s) => n + String(s.text || '').length, 0);
      const sai = new Set(); let mudou = false;
      for (const [de, para, tit] of MESMO_SEGREDO) {
        const a = byId.get(de), b = byId.get(para);
        if (!a || !b || a === b) continue;
        if (isDone(a) && !isDone(b)) { state[b.id] = { ...(state[b.id] || {}), done: true }; mudou = true; }
        if (state[a.id]) { delete state[a.id]; mudou = true; }
        if (tam(a) > tam(b) || tit) b.steps = (a.steps || []).map((s, i) => ({ ...s, id: `m${i + 1}` }));
        if (tit) { b.searchAlias = `${b.searchAlias || ''} ${b.title}`; b.title = a.title; }
        else b.searchAlias = `${b.searchAlias || ''} ${a.title}`;
        if (!b.where && a.where) b.where = a.where;
        sai.add(de);
      }
      for (let i = DATA.entries.length - 1; i >= 0; i--) if (sai.has(DATA.entries[i].id)) DATA.entries.splice(i, 1);
      for (const id of sai) { byId.delete(id); if (pinByGuide.get(id)) pinByGuide.delete(id); }
      if (mudou && typeof save === 'function') try { save(); } catch (_) { /* salva depois */ }
      window.LEONIDA_SEGREDOS_JUNTADOS = sai.size;
    }
    // Na Lista, os segredos ficam nos grupos do Jean (Portal de Vice City, Os Quatro Cavaleiros…)
    for (const e of DATA.entries) {
      if (e.cat !== SEG) continue;
      const p = typeof pinByGuide !== 'undefined' && pinByGuide.get(e.id);
      const g = (p && p.grupoJean) || e.grupoSeg || 'Outros segredos';
      tipo(e, SEG, g, g === 'Outros segredos' ? 9999 : (p && p.grupoJean ? (p.ordemJean || 0) : 5000 + GRUPOS_EE.indexOf(g)));
    }
    // um grupo só com a ordem da primeira ficha dele
    const primeira = new Map();
    for (const e of DATA.entries) if (e.cat === SEG && e.wreck) primeira.set(e.wreck, Math.min(primeira.get(e.wreck) ?? 1e9, e.wreckOrder));
    for (const e of DATA.entries) if (e.cat === SEG && e.wreck) e.wreckOrder = primeira.get(e.wreck);
  }

  /* ================= Paraquedas para pegar não são base jumps ================= */
  if (typeof cartography !== 'undefined' && cartography && typeof guideByPin !== 'undefined') {
    for (const p of cartography.pins) {
      if (p.kind !== 'equipment') continue;
      const e = guideByPin.get(p.id);
      if (!e || !/^(Cheats|Dicas|Metas)/.test(e.cat || '')) continue;
      guideByPin.delete(p.id); // estavam ligados por engano à trapaça “Paraquedas”
      if (typeof pinByGuide !== 'undefined' && pinByGuide.get(e.id) === p) pinByGuide.delete(e.id);
    }
    const piker = DATA.entries.find((e) => e.cat === 'Base jumps' && /Piker/.test(e.title));
    const p16 = cartography.pins.find((p) => p.id === 'base-jump-016');
    if (piker && p16 && !guideByPin.get(p16.id)) { guideByPin.set(p16.id, piker); if (typeof pinByGuide !== 'undefined') pinByGuide.set(piker.id, p16); }
  }

  /* ================= Fichas e pontos que ficaram sem ligação ================= */
  if (typeof cartography !== 'undefined' && cartography && typeof guideByPin !== 'undefined' && typeof pinByGuide !== 'undefined') {
    const pinPorId = new Map(cartography.pins.map((p) => [p.id, p]));
    // 1) A ficha diz qual é o ponto (pinId), mas o código veio depois de o mapa ter ligado tudo
    for (const e of DATA.entries) {
      const p = e.pinId && pinPorId.get(e.pinId);
      if (!p || e.group !== 'completar') continue;
      const dono = guideByPin.get(p.id);
      if (!dono || dono.cat === 'Cheats do modo história' || /^Dicas|^Metas/.test(dono.cat || '')) guideByPin.set(p.id, e);
      if (!pinByGuide.has(e.id)) pinByGuide.set(e.id, p);
    }
    // 2) Ficha sem ponto: a busca por nome do app acha exatamente um ponto do mesmo tipo, ainda sem ficha
    const TIPO = [[/^Laboratórios Kitty/, 'kittylab'], [/^Desafios de corrida|^Corridas$/, 'race'], [/^Corridas de drone/, 'drone'],
      [/^Saltos/, 'stunt'], [/^Acrobacias aéreas/, 'knife bridge'], [/^Cartas colecion/, 'card'], [/^Lojas de conveni/, 'store'],
      [/^Ache carros para o Wyman/, 'other'], [/^Gangues|^Bases de gangues|^Operações criminosas/, 'gang']];
    const nomeLimpo = (s) => norm(s).replace(/\(.*?\)/g, ' ').replace(/^(kitty litter( lab)?|laboratorio kitty litter)\s*[:—-]\s*/, '').replace(/[^a-z0-9]+/g, ' ').trim();
    for (const [re, kinds] of TIPO) {
      const ks = kinds.split(' ');
      const livresK = cartography.pins.filter((p) => ks.includes(p.kind) && !guideByPin.get(p.id));
      if (!livresK.length) continue;
      const porNomeP = new Map();
      for (const p of livresK) { const k = nomeLimpo(p.name); (porNomeP.get(k) || porNomeP.set(k, []).get(k)).push(p); }
      for (const e of DATA.entries) {
        if (!re.test(e.cat || '') || pinByGuide.has(e.id) || e.group !== 'completar') continue;
        let hit = null;
        for (const n of [e.title, e.nameEN, e.mapAlias]) {
          const l = n && porNomeP.get(nomeLimpo(n));
          if (l && l.length === 1 && !guideByPin.get(l[0].id)) { hit = l[0]; break; }
        }
        if (!hit && window.leonidaResolvePins) {
          try {
            const r = window.leonidaResolvePins(e);
            const l = (r && r.pins || []).filter((p) => ks.includes(p.kind) && !guideByPin.get(p.id));
            if (r && r.pins && r.pins.length === 1 && l.length === 1) hit = l[0];
          } catch (_) { /* sem ligação */ }
        }
        if (hit) { guideByPin.set(hit.id, e); pinByGuide.set(e.id, hit); }
      }
    }
  }

  /* ================= Mapa e Lista com a mesma marcação ================= */
  // Ponto marcado no mapa que tem ficha: a marcação vai para a ficha (assim a Lista e o mapa mostram o mesmo)
  try {
    if (typeof mapProgress !== 'undefined' && typeof guideByPin !== 'undefined' && Array.isArray(mapProgress.found)) {
      let mudouF = false, mudouM = false;
      const fica = [];
      for (const id of mapProgress.found) {
        const e = guideByPin.get(id);
        if (!e || e.target > 0) { fica.push(id); continue; }
        if (!isDone(e)) { state[e.id] = { ...(state[e.id] || {}), done: true }; mudouF = true; }
        mudouM = true;
      }
      if (mudouM) { mapProgress.found = fica; if (typeof saveMapProgress === 'function') saveMapProgress(); }
      if (mudouF && typeof save === 'function') save();
    }
  } catch (_) { /* sem progresso salvo */ }

  /* ================= Animais ================= */
  // As categorias são as do menu de progresso do jogo: Caça, Pesca, Cães e gatos, Mamíferos, Répteis e anfíbios, Aves,
  // Animais aquáticos e Outros. A ficha de caça e a do ponto de pesca são o mesmo animal da ficha do estudo: viram uma só,
  // com os pontos do mapa, os passos e a marcação.
  {
    // nomes dos animais como no jogo em português (a Sororoca era "Cavala-espanhola", o Peixe-enxada era "Enxada-do-atlântico"…);
    // o nome antigo continua valendo na busca
    const NOMES_JOGO = {"wildlife":"Fauna","search animals…":"Buscar animais…","hide animals":"Ocultar animais","loading wildlife…":"Carregando animais…","configured times (in-game)":"Horários configurados (no jogo)","no explicit time range in this point.":"Este ponto não informa uma faixa de horário explícita.","american alligator":"Jacaré-americano","unique golf course alligator":"Jacaré de campo de golfe notável","unique swamp alligator":"Jacaré pantanoso notável","nine-banded armadillo":"Tatuetê","great barracuda":"Barracuda-gigante","largemouth bass":"Achigã","unique wild boar":"Javali selvagem notável","wild boar":"Javali selvagem","leonida bobcat":"Lince-de-Leonida","spectacled caiman":"Caiman-de-óculos","northern cardinal":"Cardeal-do-norte","koi":"Carpa koi","holstein cattle":"Gado holandês","black-capped chickadee":"Chapim-de-cabeça-preta","cubalaya chicken":"Galinha cubalaya","leghorn chicken":"Galinha-legorne","western chimpanzee":"Chimpanzé-ocidental","lake chubsucker":"Chubsucker-do-lago","cobia":"Bijupirá","double-crested cormorant":"Cormorão-de-orelhas","northern coyote":"Coiote-do-norte","unique coyote":"Coiote notável","whooping crane":"Grou-americano","american crocodile":"Crocodilo-americano","unique crocodile":"Crocodilo notável","american crow":"Corvo-americano","yellowtail damselfish":"Donzela-azul-de-cauda-amarela","unique buck":"Cariacu macho notável","whitetail deer":"Cariacu","boxer":"Boxer","gloriana dog":"Dingo de Gloriana","catahoula cur":"Cão-leopardo-de-Catahoula","chihuahua":"Chihuahua","maltese dog":"Maltês","rottweiler":"Rottweiler","mottled duck":"Pato malhado","bald eagle":"Águia-careca","golden eagle":"Águia-real","american eel":"Enguia-americana","great egret":"Garça-branca-grande","house finch":"Tentilhão-doméstico","american flamingo":"Flamingo-americano","gray fox":"Raposa-cinza","unique white fox":"Raposa-branca notável","magnificent frigatebird":"Rabiforcado-magnífico","northern gannet":"Ganso-patola","alpine goat":"Cabra-alpina","canada goose":"Ganso-do-Canadá","black grouper":"Badejo-ferro","tiger grouper":"Badejo-tigre","bluestriped grunt":"Cocoroca","tricolored heron":"Garça-grande-tricolor","hogfish":"Bodião-porco","glossy ibis":"Íbis-preto","green iguana":"Iguana-verde","killdeer":"Borrelho-de-dupla-coleira","red lionfish":"Peixe-leão-vermelho","common loon":"Mobelha-grande","manatee":"Peixe-boi","northern mockingbird":"Imitador-poliglota","nile monitor":"Lagarto-do-Nilo","house mouse":"Camundongo doméstico","round-tailed muskrat":"Rato-almiscarado-de-cauda-redonda","nutria":"Nútria","gloriana opossum":"Gambá-saruê-de-Gloriana","new world oriole":"Corrupião-laranja","orchard oriole":"Corrupião-dos-pomares","western osprey":"Águia-pesqueira","leonida panther":"Pantera-de-Leonida","unique panther":"Pantera notável","monk parakeet":"Caturrita","red-crowned parrot":"Papagaio-de-coroa-vermelha","stoplight parrotfish":"Bodião-comum","indian peacock":"Pavão-azul","permit":"Sernambiguara","rock pigeon":"Pombo-comum","littlehead porgy":"Pargo-cabecinha","marsh rabbit":"Coelho-do-brejo","northern raccoon":"Guaxinim-do-norte","brown rat":"Rato-castanho","american robin":"Tordo-norte-americano","sanderling":"Maçarico-branco","spotted sandpiper":"Maçarico-maculado","blacktip shark":"Tubarão-galha-preta","leonida kingsnake":"Cobra-rei-de-Leonida","burmese python":"Píton-birmanesa","yellowtail snapper":"Cioba-amarela","common snook":"Robalo-branco","atlantic spadefish":"Peixe-enxada","house sparrow":"Pardal-doméstico","roseate spoonbill":"Colhereiro-americano","atlantic stingray":"Raia-do-atlântico","wood stork":"Cabeça-seca","redbreast sunfish":"Peixe-sol-vermelho","trumpeter swan":"Cisne-trombeteiro","atlantic tarpon":"Pirapema","caspian tern":"Garajau-grande","bengal tiger":"Tigre-de-Bengala","gopher tortoise":"Cágado-gopher","black vulture":"Abutre-preto","turkey vulture":"Urubu-de-cabeça-vermelha","red-bellied woodpecker":"Pica-pau-de-barriga-vermelha","reptiles":"Répteis","other animals":"Outros animais","southern toad":"Sapo-do-sul","eastern brown pelican":"Pelicano-pardo-oriental","peregrine falcon":"Falcão-peregrino","american black bear":"Urso-negro-americano","red fox":"Raposa-vermelha","box turtle":"Tartaruga-caixa","eastern cottontail rabbit":"Coelho-cauda-de-algodão-oriental","eastern gray squirrel":"Esquilo-cinzento-oriental","eastern spotted skunk":"Cangambá-pintado-oriental","leonida cottonmouth snake":"Mocassim-do-pântano-de-Leonida","green moray eel":"Moreia-verde","spotted moray eel":"Moreia-pintada","big brown bat":"Morcego-marrom-grande","gulf coast sheep":"Ovino-da-Costa-do-Golfo","orca":"Orca","american yorkshire pig":"Porco Yorkshire americano","american shorthair":"Gato americano","american foxhound":"Foxhound-americano","australian shepherd":"Pastor-australiano","belgian malinois":"Pastor-belga","border collie":"Border collie","doberman pinscher":"Doberman","french bulldog":"Buldogue-francês","german shepherd":"Pastor-alemão","labrador retriever":"Labrador retriever","yorkshire terrier":"Yorkshire terrier","american bullfrog":"Sapo-boi-americano","green sea turtle":"Tartaruga-aruanã","southern leopard frog":"Rã-leopardo meridional","american white pelican":"Pelicano-branco-americano","blue jay":"Gaio-azul","blue-and-yellow macaw":"Arara-canindé","crested caracara":"Carcará","great blue heron":"Garça-grande-azul","red-cockaded woodpecker":"Pica-pau-de-crista-vermelha","red-shouldered hawk":"Gavião-de-ombros-vermelhos","scarlet macaw":"Araracanga","scrub jay":"Gaio","spot-breasted oriole":"Corrupião-de-peito-manchado","yellow-crested cockatoo":"Cacatua-sulfúrea","atlantic goliath grouper":"Garoupa-preta","giant oceanic manta ray":"Raia-diabo","spotted eagle ray":"Raia-pintada","unique animals":"Animais notáveis","animals — hunting":"Animais — caça","fish spawns":"Spawns de peixes","cats & dogs":"Gatos e cães","reptiles & amphibians":"Répteis e anfíbios","aquatic animals":"Animais aquáticos","mutated mottled duck":"Pato malhado mutante","mutated american crocodile":"Crocodilo-americano mutante","mutated eastern brown pelican":"Pelicano-pardo-oriental mutante","american quarter horse":"Cavalo quarto-de-milha","golden fox":"Raposa-dourada","black fox":"Raposa-preta","leonida black bobcat":"Lince-preto-de-Leonida","leonida black panther":"Pantera-negra-de-Leonida","northern black coyote":"Coiote-do-norte preto","northern albino raccoon":"Guaxinim-do-norte albino","albino spectacled caiman":"Caiman-de-óculos albino","herring gull":"Gaivota-prateada","mutated american herring gull":"Gaivota-prateada-americana mutante","laughing gull":"Gaivota-alegre","american pekin duck":"Pato-de-Pequim-americano","purple gallinule":"Frango-de-água-azul","american barn owl":"Coruja-de-igreja","leonida wild turkey":"Peru-selvagem-de-Leonida","north american river otter":"Lontra-de-rio-norte-americana","corn snake":"Cobra-do-milho","snapping turtle":"Tartaruga-mordedora","softshell turtle":"Tartaruga-de-casco-mole","leonida wild white tom":"Peru-branco-selvagem-de-Leonida","unique black bear":"Urso-negro notável","american pit bull terrier":"American pit bull terrier","green tree frog":"Rã-arborícola-verde","eastern great horned owl":"Corujão-orelhudo-oriental","leonida stone crab":"Caranguejo-de-Leonida","white river otter":"Lontra-de-rio-branca","white-headed capuchin":"Macaco-prego-de-cara-branca","standard poodle":"Poodle grande","american goldfinch":"Pintassilgo-americano","american white ibis":"Íbis-branco-americano","great hammerhead shark":"Tubarão-martelo-panã","cane toad":"Sapo-cururu","eastern coral snake":"Cobra-coral-oriental","american anhinga":"Biguatinga","rhesus macaque":"Macaco-rhesus","blue land crab":"Guaiamu","red-tailed hawk":"Gavião-de-cauda-vermelha","eastern diamondback rattlesnake":"Cascavel-diamante-oriental","piebald whitetail buck":"Cariacu malhado macho","gulf coast box turtle":"Tartaruga-caixa-da-Costa-do-Golfo","northern silver coyote":"Coiote-do-norte prateado","atlantic spanish mackerel":"Sororoca","mahi-mahi":"Mahi-mahi","tiger shark":"Tubarão-tigre","moon jellyfish":"Medusa-da-lua","bottlenose dolphin":"Golfinho-roaz","karkinos":"Karkinos","albino american alligator":"Jacaré-americano albino","blue axanthic iguana":"Iguana-azul","mosaic mottled duck":"Pato malhado pintado","soot-spotted cottontail rabbit":"Coelho-cauda-de-algodão manchado","spotted wild boar":"Javali selvagem manchado","super red iguana":"Iguana supervermelha","atlantic thread herring":"Sardinha-laje","black drum":"Corvina-preta","bluegill":"Perca-sol de guelras azuis","candy fish":"Peixe-bala","channel catfish":"Bagre-americano","greater amberjack":"Olho-de-boi-grande","leonida gar":"Gar-de-Leonida","northern red snapper":"Cioba-vermelha","redfin pickerel":"Lúcio-colorado","rock sea bass":"Robalo-das-rochas","salt fish":"Peixe-sal","striped bass":"Robalo-listrado","yellowfin tuna":"Atum-albacora","humpback whale":"Jubarte","short-beaked common dolphin":"Golfinho-comum-de-bico-curto","sperm whale":"Cachalote","balinese":"Balinês","bengal":"Bengala","blotched tabby":"Malhado manchado","bombay":"Bombaim","bullworth longhair":"Pelo longo de Bullworth","calico":"Calico","chocolate longhair":"Pelo longo chocolate","cream longhair":"Pelo longo creme","ginger longhair":"Pelo longo laranja","ginger tabby":"Malhado laranja","mackerel tabby":"Malhado de listras finas","persian":"Persa","ragdoll":"Ragdoll","red tabby":"Malhado vermelho","russian blue":"Azul russo","striped tabby":"Malhado de listras grossas","atlantic bluefin tuna":"Atum-rabilho","atlantic sailfish":"Agulhão-bandeira","bull shark":"Tubarão-cabeça-chata","north atlantic swordfish":"Peixe-espada-do-Atlântico-Norte","nurse shark":"Tubarão-lixa","portuguese man o' war":"Caravela-portuguesa","alien frenchie":"Buldogue francês alienígena","baby bonnet cat":"Gato com touca de bebê","bob-cut maltese":"Maltês de corte chanel","cartoon labrador":"Labrador rabiscado","diva poodle":"Poodle diva","dodo":"Dodô","festive poodle":"Poodle festivo","gertrude":"Gertrude","gomez":"Gomez","patriot cat":"Gato patriota","polar bear":"Urso polar","police poodle":"Poodle da polícia","pretty pig":"Porco bonito","rainbow poodle":"Poodle arco-íris","ride 'em chihuahua":"Chihuahua \"Monta aí\"","snowbird raccoon":"Guaxinim turista","star-spangled raccoon":"Guaxinim estrelado","gtabase · reported sighting":"GTABase · Avistamento relatado","gtabase · encounter location":"GTABase · Local de encontro","in-game fishing area for this species.":"Área de pesca desta espécie no jogo."};
    for (const e of DATA.entries) {
      if (!/^(Animais comuns|Animais raros e especiais|Animais lendários|Aves|Animais aquáticos|Peixes)$/.test(e.cat)) continue;
      const pt = ({ a227: 'Peixe-espada-do-Atlântico-Norte', a026: 'Mocassim-do-pântano-de-Leonida' })[e.id] || NOMES_JOGO[String(e.nameEN || '').toLowerCase().replace(/[’']/g, "'")] || NOMES_JOGO[String(e.title || '').toLowerCase()];
      if (pt && pt !== e.title) { e.searchAlias = [e.searchAlias, e.title].filter(Boolean).join(' '); if (!e.nameEN && /^[A-Za-z]/.test(e.title)) e.nameEN = e.title; e.title = pt; }
    }
    const nrmA = (s) => norm(s).replace(/\(.*?\)/g, ' ').replace(/^hotspot\s*-\s*/, '').replace(/[^a-z0-9]+/g, ' ').trim();
    const ANIMAL = /^(Animais comuns|Animais raros e especiais|Animais lendários|Aves|Animais aquáticos|Peixes)$/;
    const porNomeA = new Map();
    for (const e of DATA.entries) if (ANIMAL.test(e.cat)) for (const n of [e.title, e.nameEN]) if (n) porNomeA.set(nrmA(n), e);
    const PEIXE = { 'gar de leonida': 'a081', 'robalo das rochas': 'a089', sororoca: 'a064', cocoroca: 'a070', 'peixe enxada': 'a063' };
    const sai = new Set();
    for (const e of [...DATA.entries]) {
      if (e.cat !== 'Caça' && e.cat !== 'Pontos de pesca') continue;
      const nome = nrmA(String(e.title).replace(/^Ponto de pesca:\s*/i, ''));
      const pinsE = cartography.pins.filter((p) => guideByPin.get(p.id) === e);
      const alvo = porNomeA.get(nome) || byId.get(PEIXE[nome]) || pinsE.map((p) => porNomeA.get(nrmA(p.name))).find(Boolean) || (e.nameEN && porNomeA.get(nrmA(e.nameEN)));
      if (!alvo) continue;
      for (const p of pinsE) guideByPin.set(p.id, alvo);
      if (!pinByGuide.has(alvo.id) && pinByGuide.has(e.id)) pinByGuide.set(alvo.id, pinByGuide.get(e.id));
      const tem = new Set((alvo.steps || []).map((s) => String(s.text).trim()));
      const novos = (e.steps || []).filter((s) => s && !tem.has(String(s.text).trim()));
      if (novos.length) alvo.steps = [...(alvo.steps || []), ...novos.map((s, i) => ({ id: `j${e.id.slice(-6)}${i}`, text: s.text }))];
      alvo.facts = Object.assign({}, e.facts || {}, alvo.facts || {});
      for (const f of ['where', 'hood', 'county', 'region', 'unlock', 'alert', 'reward', 'referenceURL']) if (!alvo[f] && e[f]) alvo[f] = e[f];
      alvo.searchAlias = [alvo.searchAlias, e.title, e.nameEN, e.searchAlias].filter(Boolean).join(' ');
      if (isDone(e) && !isDone(alvo)) state[alvo.id] = { ...(state[alvo.id] || {}), done: true };
      sai.add(e.id);
    }
    for (let i = DATA.entries.length - 1; i >= 0; i--) if (sai.has(DATA.entries[i].id)) DATA.entries.splice(i, 1);
    for (const id of sai) { byId.delete(id); pinByGuide.delete(id); }
    window.LEONIDA_ANIMAIS_JUNTADOS = sai.size;

    ordem('Caça', 'Pesca', 'Cães e gatos', 'Mamíferos', 'Répteis e anfíbios', 'Aves', 'Animais aquáticos', 'Outros');
    for (const e of DATA.entries) {
      const g = e.wreck || '';
      // o jacaré do campo de golfe é só um pedido de caça do Bret: não está entre os 61 animais de caça do menu do jogo
      if (e.id === 'a256') { e.cat = e.catOrig = 'Segredos e easter eggs'; e.grupoSeg = 'Bichos'; tipo(e, 'Segredos e easter eggs', 'Bichos', 5004); e.unlock = e.unlock || 'Fora da lista de Caça do jogo: é um alvo único dos pedidos do Bret.'; }
      else if (e.cat === 'Animais lendários') tipo(e, 'Caça', 'Notáveis', 1, 'animais');
      // os raros de caça (albinos, malhados, de cor diferente) ficam junto dos outros animais de caça; à parte só os notáveis
      else if (g === 'Animais de caça') tipo(e, 'Caça', 'Animais de caça', 0, 'animais');
      else if (e.cat === 'Peixes') tipo(e, 'Pesca', '', 0, 'animais');
      else if (e.cat === 'Animais comuns' && /^(Cães e gatos|Mamíferos|Répteis e anfíbios)$/.test(g)) tipo(e, g, '', 0, 'animais');
      else if (e.cat === 'Aves' || e.cat === 'Animais aquáticos') tipo(e, e.cat, '', 0, 'animais');
      else if (e.cat === 'Animais raros e especiais') tipo(e, 'Outros', '', 0, 'animais');
      else if (e.cat === 'Caça' || e.cat === 'Pontos de pesca') tipo(e, e.cat === 'Caça' ? 'Caça' : 'Pesca', 'Outros pontos', 9, 'animais');
      // os contadores gerais (estudo de fauna e espécies de peixe) já são as próprias listas acima
      // listas do Bret: as 15 em ordem, sem separar por bairro
      else if (e.cat === 'Listas de alvos do Bret') tipo(e, 'Listas de alvos do Bret', '', 0, 'animais');
      else if (e.cat === 'Fauna e pesca') { e.cat = 'Metas dos 100%'; e.catOrig = e.cat; }
    }
  }

  /* ================= GTA+ ================= */
  // O que só existe para quem assina o GTA+ fica numa seção própria (não entra nas contas das séries do jogo sem assinatura)
  for (const e of DATA.entries) {
    if (e.id === 'gta-car-venturas-blvd-elegy' || /\(GTA\+\)/.test(e.title) || (e.facts || {}).Exige === 'GTA+') {
      tipo(e, 'GTA+', '', 0, 'gtaplus');
      e.group = 'completar';
      e.title = e.title.replace(/\s*\(GTA\+\)\s*$/, '');
      if (!e.unlock || !/GTA\+/.test(e.unlock)) e.unlock = 'Só para quem tem GTA+ (assinatura no console), a partir do capítulo 3: o Elegy Venturas BLVD vem junto com a garagem da Caledonia Boulevard, em Crosstown.';
    }
  }

  /* ================= Pontos do mapa que ainda não tinham ficha ================= */
  // Cada ponto que dá para marcar ganha ficha na lista do mesmo tipo (primeiro tenta uma ficha sem ponto com o
  // mesmo nome); assim marcar no mapa marca na Lista e vice-versa. Lugares fixos (lojas, postos, transporte) ficam de fora.
  const pontosSoltos = () => {
    if (typeof cartography === 'undefined' || !cartography || typeof guideByPin === 'undefined') return;
    // ficha criada aqui cujo ponto depois ganhou outra ficha (religação ao abrir): sai, e a marcação passa para a outra
    for (let i = DATA.entries.length - 1; i >= 0; i--) {
      const e = DATA.entries[i];
      if (!e.soltoDoMapa) continue;
      const dono = guideByPin.get(e.pinId);
      if (dono && dono !== e) {
        if (isDone(e) && !isDone(dono)) state[dono.id] = { ...(state[dono.id] || {}), done: true };
        DATA.entries.splice(i, 1); byId.delete(e.id); if (pinByGuide.get(e.id)) pinByGuide.delete(e.id);
      }
    }
    const marcavel = (p) => !String(p.id).startsWith('personal-') && !p.comunidade && (typeof window.leonidaMarcaPonto !== 'function' || window.leonidaMarcaPonto(p) !== 'local');
    const nn = (s) => norm(s).replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
    const DESTINO = [
      ['event', () => 'Eventos aleatórios'],
      ['magazine', () => 'Revistas'],
      ['stunt', () => 'Saltos acrobáticos'],
      ['drone', () => 'Corridas de drone'],
      ['knife', () => 'Acrobacias aéreas'],
      ['bridge', () => 'Acrobacias aéreas'],
      ['kittylab', () => 'Laboratórios Kitty Litter'],
      ['race', (p) => (/trial|desafio|stunt run|acrobacias no ar/i.test(p.name + ' ' + (p.namePT || '')) ? 'Desafios de corrida' : 'Corridas')],
      ['gang', () => 'Operações criminosas'],
      ['store', () => 'Lojas de conveniência'],
      ['food', () => 'Fast food'],
      ['towatm', () => 'Caixas eletrônicos'],
      ['shop', (p) => (p.type === 'ATM' ? 'Caixas eletrônicos' : '')],
      ['arcade', () => 'Máquinas de fliperama'],
      ['pool', () => 'Sinuca'],
      ['treasure', (p) => (/doubloon|dobr[aã]o/i.test(p.name) && !/ocio/i.test(p.name) ? '' : 'Tesouros do Kenton')],
      ['other', (p) => (/^waink-noflusher/.test(p.id) ? 'Segredos e easter eggs' : '')],
      // só por nome (as listas do jogo têm número certo): cartas, veículos, armas, missões
      ['card', () => ''], ['vehicle', () => ''], ['weapon', () => ''],
    ];
    const SO_NOME = { card: ['Cartas colecionáveis'], vehicle: ['Veículos', 'Veículos de destaque'], weapon: ['Armas únicas', 'Armas comuns'], other: ['Missões secundárias', 'Desconhecidos e malucos'], treasure: ['Dobrões de ouro', 'Tesouros do Kenton'] };
    const semPonto = new Map(); // cat -> [fichas sem ponto]
    for (const e of DATA.entries) if (!pinByGuide.get(e.id)) (semPonto.get(e.cat) || semPonto.set(e.cat, []).get(e.cat)).push(e);
    const modelo = new Map(); // cat -> ficha que já está na lista (para copiar como ela aparece)
    for (const e of DATA.entries) if (!modelo.has(e.cat) && e.listaTipo) modelo.set(e.cat, e);
    let ligados = 0, criados = 0;
    // veículos conferidos um a um (nome do ponto diferente do nome da ficha)
    const LIGA = { 'standout-vehicle-306': 'gta-car-beast-chino', 'standout-vehicle-119': 'gta-poi-sfmvrszg', 'vehicle-spawn-109': 'gta-car-windsor-drop', 'vehicle-spawn-043': 'gta-car-golfer-32' };
    for (const [pid, fid] of Object.entries(LIGA)) {
      const p = cartography.pins.find((x) => x.id === pid), e = byId.get(fid);
      if (p && e && !guideByPin.get(pid)) { guideByPin.set(pid, e); if (!pinByGuide.get(fid)) pinByGuide.set(fid, p); ligados++; }
    }
    for (const p of cartography.pins) {
      if (guideByPin.get(p.id) || !marcavel(p)) continue;
      const d = DESTINO.find(([k]) => k === p.kind);
      if (!d) continue;
      const cat = d[1](p);
      const nomes = [p.name, p.namePT].filter(Boolean).map(nn).filter((s) => s.length >= 4);
      // 1) ficha sem ponto, do mesmo tipo, com o mesmo nome
      const cats = [cat, ...(SO_NOME[p.kind] || [])].filter(Boolean);
      let alvo = null;
      for (const c of cats) {
        alvo = (semPonto.get(c) || []).find((e) => { const t = [e.title, e.nameEN, e.mapAlias].filter(Boolean).map(nn); return t.some((x) => nomes.includes(x)); });
        if (alvo) break;
      }
      if (alvo) {
        guideByPin.set(p.id, alvo); pinByGuide.set(alvo.id, p);
        semPonto.set(alvo.cat, (semPonto.get(alvo.cat) || []).filter((e) => e !== alvo));
        ligados++; continue;
      }
      if (!cat) continue;
      // 2) ficha nova, igual às outras daquela lista
      const id = 'pm-' + p.id;
      if (byId.has(id)) continue;
      const m = modelo.get(cat) || {};
      const texto = [p.dicaJean, p.descPT || p.description].filter(Boolean);
      const titulo = (typeof pointLabel === 'function' ? pointLabel(p) : (p.namePT || p.name)) || p.name;
      const e = {
        id, title: titulo, cat, catOrig: cat, chapter: 0, where: p.hood || '', region: p.county || '', source: 'mapa', reward: '', how: '',
        alert: '', unlock: '', target: 0, kind: 'extra', edition: 'Base', code: '', order: 1500, prep: '', certainty: 'Documentado', detail: '',
        revised: true, success: '', group: m.group || 'completar', catalogType: m.catalogType || 'collectible', hood: p.hood || '', county: p.county || '', pinId: p.id,
        steps: (texto.length ? [...new Set(texto)] : ['Vá ao ponto marcado no mapa.']).map((text, i) => ({ id: `p${i + 1}`, text })),
        searchAlias: `${p.name} ${p.namePT || ''} ${p.hood || ''}`, facts: {},
      };
      if (m.listaTipo) e.listaTipo = m.listaTipo;
      if (m.listaTema) e.listaTema = m.listaTema;
      if (m.listaPlana !== undefined) e.listaPlana = m.listaPlana;
      if (m.wreck) {
        // listas separadas em grupos: entra no grupo do jeito que a lista já agrupa (No Flusher tem grupo próprio)
        if (cat === 'Segredos e easter eggs') { const g = DATA.entries.find((x) => x.cat === cat && /NoFlushers/.test(x.wreck || '')); e.wreck = g ? g.wreck : 'Outros pontos do mapa'; e.wreckOrder = g ? g.wreckOrder : 9999; e.grupoSeg = e.wreck; }
        else { e.wreck = 'Outros pontos do mapa'; e.wreckOrder = 9999; }
      }
      e.soltoDoMapa = true;
      DATA.entries.push(e); byId.set(id, e);
      guideByPin.set(p.id, e); pinByGuide.set(id, p);
      criados++;
    }
    // o que ainda sobrou (cartas repetidas, veículos comuns, esconderijos de armas…): lista "Extras do mapa",
    // fora das contas do jogo; no filtro do mapa cada tipo ganha a opção "Extras do mapa" para esconder de uma vez
    const GRUPO_EXTRA = { vehicle: ['Veículos', 0], card: ['Cartas (outros locais)', 1], weapon: ['Armas e esconderijos', 2], treasure: ['Tesouros', 3] };
    let extras = 0;
    for (const p of cartography.pins) {
      if (guideByPin.get(p.id) || !marcavel(p)) continue;
      const id = 'pm-' + p.id;
      if (byId.has(id)) continue;
      const [grupo, ord] = GRUPO_EXTRA[p.kind] || ['Outros', 9];
      const texto = [p.dicaJean, p.descPT || p.description].filter(Boolean);
      const e = {
        id, title: (typeof pointLabel === 'function' ? pointLabel(p) : (p.namePT || p.name)) || p.name, cat: 'Extras do mapa', catOrig: 'Extras do mapa', chapter: 0,
        where: p.hood || '', region: p.county || '', source: 'mapa', reward: '', how: '', alert: '', target: 0, kind: 'extra', edition: 'Base', code: '', order: 2000,
        unlock: 'Ponto extra do mapa: não conta para as listas do jogo.', prep: '', certainty: 'Documentado', detail: '', revised: true, success: '',
        group: 'completar', catalogType: 'collectible', hood: p.hood || '', county: p.county || '', pinId: p.id, soltoDoMapa: true,
        steps: (texto.length ? [...new Set(texto)] : ['Vá ao ponto marcado no mapa.']).map((text, i) => ({ id: `p${i + 1}`, text })),
        searchAlias: `${p.name} ${p.namePT || ''} ${p.hood || ''}`, facts: {},
      };
      tipo(e, 'Extras do mapa', grupo, ord, 'extras');
      DATA.entries.push(e); byId.set(id, e);
      guideByPin.set(p.id, e); pinByGuide.set(id, p);
      extras++;
    }
    window.LEONIDA_PONTOS_SOLTOS = { ligados, criados, extras };
  };
  pontosSoltos();
  // algumas fichas mudam de ponto ao abrir (localização revisada): confere de novo depois disso
  window.addEventListener('load', () => { try { pontosSoltos(); if (typeof render === 'function') render(); } catch (_) { /* segue */ } });

  /* ================= Crime e dinheiro ================= */
  const CRIME = ['Lojas de conveniência', 'Lojas de bebida', 'Lanchonetes de fast-food', 'Joalherias', 'Lojas de penhores', 'Agências de empréstimo',
    'Caixas eletrônicos', 'Bancos Fleeca', 'Bancos Shorefront', 'Bancos Lombank', 'Bancos independentes'];
  ordem(...CRIME);
  const PENHOR = /pawn|penhor|empe[nñ]o|casa de empe|fast cash|cash/i;
  for (const e of DATA.entries) {
    const c = e.cat;
    if (c === 'Lojas de conveniência') e.listaTipo = CRIME[0];
    else if (c === 'Lojas de bebidas') e.listaTipo = CRIME[1];
    else if (c === 'Fast food') e.listaTipo = CRIME[2];
    else if (c === 'Roubos rápidos') e.listaTipo = PENHOR.test(`${e.title} ${e.searchAlias || ''}`) ? CRIME[4] : CRIME[3];
    else if (c === 'Empréstimos rápidos') e.listaTipo = CRIME[5];
    else if (c === 'Caixas eletrônicos' && /reboc/i.test(e.title)) {
      // os caixas que dá para arrancar com o guincho: no jogo, são os que contam em Crimes
      e.listaTipo = CRIME[6]; e.listaTema = 'crime'; e.group = 'completar';
    } else if (c === 'Telefones públicos amarelos') {
      e.listaTipo = c; e.listaTema = 'exploracao';
    } else if (c === 'Bancos' || c === 'Cofres-fortes bancários') {
      const t = norm(e.title);
      e.listaTipo = /fleeca/.test(t) ? CRIME[7] : /shorefront/.test(t) ? CRIME[8] : /lombank/.test(t) ? CRIME[9] : CRIME[10];
    }
  }
})();
