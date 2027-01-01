// Original 24 x 24 pictograms rendered once for the offline map.
const mapIcons = {
  police: ['Delegacias e polícia', '#a1caff', 'M12 3 20 6v5c0 5-4 8-8 10-4-2-8-5-8-10V6z M12 7l1.4 3 3.3.4-2.4 2.3.6 3.3-2.9-1.6-3 1.6.6-3.3-2.4-2.3 3.4-.4z'],
  hospital: ['Hospital', '#ffb5c5', 'M4 4h16v16H4z M12 7v10 M7 12h10'],
  fire: ['Bombeiros', '#ffae90', 'M12 21c-5 0-8-3-7-7 .5-2.5 2-4 4-5-.4 3 1 4 1 4 2-3 3-6 3-10 3 2 6 6 6 11a7 7 0 0 1-7 7z M12 20c-2-1-3-3 0-6 2 2 3 4 0 6z'],
  bank: ['Bancos', '#f7dc9e', 'M3 8 12 3l9 5H3z M6 10v8 M12 10v8 M18 10v8 M3 21h18'],
  safe: ['Cofres', '#f7dc9e', 'M4 5h16v14H4z M16 7v10 M13 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M10 10v2l1 1'],
  cash: ['Dinheiro e caixas eletrônicos', '#f7dc9e', 'M3 6h18v12H3z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M6 12h.1 M18 12h.1'],
  shop: ['Lojas', '#b7efa8', 'M4 9h16l-1 12H5L4 9z M8 10V7a4 4 0 0 1 8 0v3'],
  gas: ['Postos de combustível', '#b7efa8', 'M4 21V4h10v17 M3 21h13 M6 7h6v5H6z M14 14h2v3a2 2 0 0 0 4 0v-7l-3-3'],
  garage: ['Garagens e oficinas', '#b7efa8', 'M3 21V8l9-5 9 5v13 M6 21v-9h12v9 M6 15h12 M6 18h12'],
  food: ['Restaurantes', '#ffbb94', 'M4 3v6a3 3 0 0 0 6 0V3 M7 3v18 M17 3c-3 2-3 6-3 9h4 M18 3v18'],
  bar: ['Bares e boates', '#ffb5d9', 'M4 4h16l-8 9-8-9z M12 13v7 M8 20h8 M8 8h8'],
  salon: ['Salões e barbearias', '#ffb5d9', 'M8 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M8 16a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M8 9l12 10 M8 15 20 5'],
  clothing: ['Roupas e estilo', '#ffb5d9', 'M8 4 3 7l2 5 3-1v9h8v-9l3 1 2-5-5-3c-1 3-7 3-8 0z'],
  car: ['Veículos', '#8eece0', 'M5 10 7 5h10l2 5 M4 10h16v7H4z M6 17v3 M18 17v3 M7 13h2 M15 13h2'],
  race: ['Corridas', '#8eece0', 'M5 21V3 M5 4c4-3 8 3 14 0v10c-6 3-10-3-14 0 M10 4v9 M15 5v9 M5 9c4-3 8 3 14 0'],
  boat: ['Marinas e descobertas subaquáticas', '#8eece0', 'M3 14h18l-4 5H7l-4-5z M12 4v10 M12 5 6 12h6 M3 22c3 0 3-2 6-2s3 2 6 2 3-2 6-2'],
  air: ['Aeroportos e acrobacias aéreas', '#8eece0', 'M12 3v17 M3 14l9-5 9 5 M8 20l4-3 4 3'],
  rail: ['Estações e transporte', '#8eece0', 'M5 6c0-2 2-3 7-3s7 1 7 3v10H5z M5 10h14 M8 16l-3 5 M16 16l3 5 M9 13h.1 M15 13h.1'],
  drone: ['Corridas de drone', '#a1caff', 'M8 8h8v8H8z M8 8 4 4 M16 8l4-4 M8 16l-4 4 M16 16l4 4 M2 4h4 M18 4h4 M2 20h4 M18 20h4'],
  parachute: ['Saltos e paraquedas', '#a1caff', 'M3 11a9 9 0 0 1 18 0H3z M3 11l9 10 9-10 M8 11a11 11 0 0 1 4-9 M16 11a11 11 0 0 0-4-9'],
  sport: ['Academias e esporte', '#a1caff', 'M2 10v4 M5 7v10 M8 5v14 M16 5v14 M19 7v10 M22 10v4 M8 12h8'],
  basket: ['Basquete', '#ffbb94', 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 3v18 M3 12h18 M6 5c6 4 6 10 0 14 M18 5c-6 4-6 10 0 14'],
  golf: ['Golfe', '#b7efa8', 'M11 19V3l8 3-8 3 M21 19c0 2-4 3-9 3s-9-1-9-3 4-3 9-3 9 1 9 3'],
  'k-arcade': ['Fliperamas', '#d1baff', 'M7 2h10v20H7z M9 5h6v6H9z M10 15h.1 M14.5 14v3 M13 15.5h3 M7 19h10'],
  'k-pool': ['Sinuca', '#8eece0', 'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0 M13 10.8a1 1 0 1 1-2 0 1 1 0 1 1 2 0 M13.2 13.3a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 1 1 2.4 0'],
  game: ['Fliperamas e jogos', '#d1baff', 'M6 7h12l3 7c1 4-2 5-5 2H8c-3 3-6 2-5-2l3-7z M6 11h5 M8.5 8.5v5 M16 11h.1 M18 13h.1'],
  film: ['Cinemas', '#d1baff', 'M3 9h18v12H3z M3 9l17-5-1-3L2 6z M7 5l3 2 M13 3l3 2 M7 14h10'],
  fish: ['Pesca', '#8eece0', 'M3 12c5-6 10-6 14 0-4 6-9 6-14 0z M17 12l4-4v8z M7 11h.1'],
  animal: ['Fauna e caça', '#b7efa8', 'M7 18c0-2 3-5 5-5s5 3 5 5c0 3-3 2-5 2s-5 1-5-2z M5 8v3 M9 4v4 M15 4v4 M19 8v3'],
  calm: ['Meditação', '#a1caff', 'M3 8c4 0 5-2 9-2s5 2 9 2 M3 13c4 0 5-2 9-2s5 2 9 2 M3 18c4 0 5-2 9-2s5 2 9 2'],
  target: ['Armas e estandes de tiro', '#ffb5c5', 'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M12 2v5 M12 17v5 M2 12h5 M17 12h5 M12 12h.1'],
  event: ['Eventos aleatórios', '#ffbb94', 'M12 3 22 20H2z M12 9v5 M12 17h.1'],
  mission: ['Missões', '#f7dc9e', 'M6 5h12v16H6z M9 3h6v4H9z M9 12h6 M9 16h6'],
  secret: ['Segredos e easter eggs', '#d1baff', 'M12 3c5 0 8 7 8 12a8 6 0 0 1-16 0c0-5 3-12 8-12z M8 13l3 2 3-3 3 1'],
  star: ['Destaques e descobertas', '#d1baff', 'M12 3l2.6 5.8 6.4.6-4.8 4.2 1.4 6.4-5.6-3.4L6.4 20l1.4-6.4L3 9.4l6.4-.6z'],
  card: ['Cartas colecionáveis', '#d1baff', 'M4 19V8h10v11z M7 5l11-2 3 14-4 1 M9 11l2 3-2 2-2-2z'],
  box: ['Caixas, pacotes e contêineres', '#d1baff', 'M3 6l9-3 9 3v12l-9 3-9-3z M3 6l9 4 9-4 M12 10v11 M7 5l9 4'],
  book: ['Livros e revistas', '#d1baff', 'M3 4c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2z M12 6v14'],
  music: ['Música e playlists', '#d1baff', 'M9 17V6l11-3v11 M9 9l11-3 M9 17c0 3-6 4-6 1 0-2 6-4 6-1z M20 14c0 3-6 4-6 1 0-2 6-4 6-1z'],
  camera: ['WAiNK e registros', '#d1baff', 'M3 7h5l2-3h5l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'],
  paint: ['Murais e arte de rua', '#d1baff', 'M12 3a9 9 0 1 0 0 18c2 0 1-3 3-4 4-1 6 0 6-5a9 9 0 0 0-9-9z M8 8h.1 M13 7h.1 M17 10h.1 M6 13h.1'],
  clock: ['Relógios', '#d1baff', 'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M9 5l1-3h4l1 3 M9 19l1 3h4l1-3 M12 8v4l2 2'],
  gem: ['Tesouros', '#d1baff', 'M3 8l4-4h10l4 4-9 13z M3 8h18 M8 8l4 13 4-13 M8 8l4-4 4 4'],
  bottle: ['Garrafas e itens especiais', '#d1baff', 'M10 3h4v6l4 4v7H6v-7l4-4z M7 14h10'],
  home: ['Esconderijos e hospedagem', '#a1caff', 'M3 11l9-8 9 8 M5 10v10h14V10 M10 20v-6h4v6'],
  landmark: ['Edifícios e pontos turísticos', '#a1caff', 'M3 21h18 M6 21V9h5v12 M11 21V4h7v17 M14 8h1 M14 12h1 M14 16h1'],
  park: ['Natureza', '#b7efa8', 'M12 21v-5 M5 16l4-6H7l5-8 5 8h-2l4 6z'],
  lab: ['Laboratórios', '#ffb5c5', 'M9 3h6 M10 3v7l-6 9h16l-6-9V3 M7 15h10'],
  'k-flamingo': ["Flamingos de cocaína", '#ffb5d9', 'M9 3.2a2 2 0 1 1-.1 4 M10.8 4.6l3.2.6-2.6 1.6 M8.9 7.2C6 9 7 12 9.5 12.5 M9.5 12.5c3-1 8-1 10 1.5-2 3-7 3.5-10 1.5-1-1-1-2 0-3z M12.5 16.5V21.5 M12.5 18.5l3 1'],
  'k-bottle': ["Mensagens em garrafas", '#d1baff', 'M10 2.5h4 M10.5 2.5v4L8 10v10.5h8V10l-2.5-3.5v-4 M9.5 12.5h5v5h-5z M10.8 14.3h2.4 M10.8 15.9h2.4'],
  'k-phone': ['Telefones públicos amarelos', '#ffd166', 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z'],
  'k-loot': ["Caixas de saque amarelas", '#f7dc9e', 'M4 9h16v11H4z M4 9l2-4h12l2 4 M4 13h16 M10 13v3h4v-3 M9 5V3.5h6V5'],
  'k-scoop': ["Contêineres da Scoop", '#ffbb94', 'M2 7h20v11H2z M5 9v7 M8 9v7 M11 9v7 M14 9v7 M17 9v7 M20 9v7 M2 18v2 M22 18v2'],
  'k-package': ["Pacotes escondidos", '#d1baff', 'M3 7l9-4 9 4v11l-9 4-9-4z M3 7l9 4 9-4 M12 11v11 M7.5 5l9 4v4'],
  'k-doubloon': ["Dobrões de ouro", '#f7dc9e', 'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 8.5v7 M8.5 12h7'],
  'k-treasure': ["Tesouros e baús", '#f7dc9e', 'M3 11h18v9H3z M3 11c0-4 4-6 9-6s9 2 9 6 M3 14h18 M11 13h2v3h-2z M7 11V7 M17 11V7'],
  'k-underwater': ["Achados subaquáticos", '#8eece0', 'M12 5v16 M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M8 9h8 M4 14c0 4 4 7 8 7s8-3 8-7 M4 14l-1.5 2 M4 14l2.2.8 M20 14l1.5 2 M20 14l-2.2.8'],
  'k-meteorite': ["Meteoritos", '#d1baff', 'M20 15a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M11 11 3 3 M13 9.5 7 3 M9.5 13 3 7 M14 14h.1 M17 16.5h.1'],
  'k-streetart': ["Arte de rua", '#ffb5d9', 'M8 8h8v13H8z M9.5 8V5.5h5V8 M12 5.5V3.5 M14 3.5h.1 M17 2.5h.1 M19 4.5h.1 M18 7h.1 M8 13h8'],
  'k-hunting': ["Caça", '#b7efa8', 'M8 13c0 4 2 7 4 7s4-3 4-7c0-2-2-3-4-3s-4 1-4 3z M8 11 6 9 M16 11l2-2 M10 10 7 6V3 M7 6 4 4 M7 7 4 7.5 M14 10l3-4V3 M17 6l3-2 M17 7l3 .5 M10.5 15h.1 M13.5 15h.1'],
  'k-stunt': ["Saltos de acrobacia", '#8eece0', 'M6 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M23 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M3 17l4-6h6l3 3h4 M20 17l-3-6-2-.5 M9 11l-1-3h3 M13 8a1.6 1.6 0 1 1 0-.1 M3 22h18'],
  'k-bridge': ["Voos sob pontes", '#8eece0', 'M2 9h20 M2 9v12 M22 9v12 M2 21c3-7 17-7 20 0 M12 13v4 M8 15h8 M10.5 17h3'],
  'k-knife': ["Voos de faca (entre prédios)", '#8eece0', 'M12 2v20 M3 10l9 2 9-2 M8 19l4 1 4-1 M2 4v16 M22 4v16'],
  'k-weapon': ["Armas", '#ffb5c5', 'M3 8h15l2 2v3h-9l-1 1 1 6H6l-1-6 -2-1z M10 13l1 2h2 M18 8V6'],
  'k-meditation': ["Meditação", '#a1caff', 'M12 18c-2-2-2-6 0-9 2 3 2 7 0 9z M12 18c-4 0-7-3-8-6 3 0 6 2 8 6z M12 18c4 0 7-3 8-6-3 0-6 2-8 6z M4 21h16'],
  'k-smash': ["Roubos de vitrine", '#ffae90', 'M14 3l7 7-3 3-7-7z M14 10 3 21 M3 4l2 3 M5 3l1 3 M7 2.5l.5 3 M2 6l3 1'],
  'k-towatm': ["Caixas eletrônicos (reboque)", '#f7dc9e', 'M2 17V11l3-4h5v10 M10 13h7l3-6h2 M20 7v4h-2 M7 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M2 17h1 M7 17h6'],
  'k-fence': ["Receptadores", '#f7dc9e', 'M8 4h8l-2 3c4 2 6 6 6 9 0 3-3 5-8 5s-8-2-8-5c0-3 2-7 6-9z M9 7h6 M12 11v7 M14 12.5c-1-1-4-1-4 .5s4 1 4 2.5-3 1.5-4 .5'],
  'k-kittylab': ["Laboratórios Kitty", '#ffb5c5', 'M5 4l3 4h8l3-4v9c0 4-3 7-7 7s-7-3-7-7z M9.5 12h.1 M14.5 12h.1 M12 14v1 M10 16.5c1 .8 3 .8 4 0 M2 13l4 .5 M2 16l4-1 M22 13l-4 .5 M22 16l-4-1'],
  'k-watch': ["Relógios", '#d1baff', 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M9 7.5 9.5 2h5l.5 5.5 M9 16.5l.5 5.5h5l.5-5.5 M12 9.5V12l1.8 1.2'],
  'k-magazine': ["Revistas", '#d1baff', 'M5 3h12l2 2v16H5z M8 7h8 M8 10h4 M8 13h8 M8 16h8 M14 9.5h2v2h-2z'],
  'k-waink': ["WAiNK", '#d1baff', 'M7 2h10v20H7z M10 4.5h4 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M11 19h2'],
  'k-hoop': ["Cestas de basquete", '#ffbb94', 'M5 3h14v9H5z M9 7h6v5 M8 12h8 M8 12l1.5 8 M16 12l-1.5 8 M8.8 16h6.4 M9.5 12l3 8 M14.5 12l-3 8'],
  'k-mural': ["Murais", '#d1baff', 'M3 4h18v13H3z M3 13l5-5 4 4 3-3 6 6 M16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0 M8 17v4 M16 17v4'],
  'k-mailbox': ["Caixas de correio", '#f7dc9e', 'M4 10a4 4 0 0 1 8 0v10H4z M8 6h9a4 4 0 0 1 4 4v10h-9 M8 20v2 M16 3v6 M16 3h3v2.5h-3 M6 12h2'],
  'k-equipment': ["Equipamentos", '#8eece0', 'M7 8a5 5 0 0 1 10 0v12H7z M9 12h6v5H9z M9 4.5 7.5 2 M15 4.5 16.5 2 M7 11H5v6h2 M17 11h2v6h-2'],
  'k-bookswap': ["Troca de livros", '#d1baff', 'M4 5h7v14H4z M13 5h7v14h-7z M6.5 9h2 M15.5 9h2 M7 21l-2-2 2-2 M17 1l2 2-2 2 M5 19h14 M19 3H5'],
  personal: ['Meus pontos', '#ffb5d9', 'M12 3v18 M3 12h18'],
  pin: ['Outros locais', '#e0e9fc', 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z M14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0'],
};

const mapIconByKind = {
  card: 'card', waink: 'k-waink', magazine: 'k-magazine', bookswap: 'k-bookswap', playlist: 'music',
  scoop: 'k-scoop', loot: 'k-loot', mailbox: 'k-mailbox', package: 'k-package', flamingo: 'k-flamingo', bottle: 'k-bottle',
  watch: 'k-watch', doubloon: 'k-doubloon', treasure: 'k-treasure', kenton: 'k-treasure', underwater: 'k-underwater',
  meteorite: 'k-meteorite', mural: 'k-mural', streetart: 'k-streetart', clothing: 'clothing', vehicle: 'car',
  race: 'race', stunt: 'k-stunt', bridge: 'k-bridge', knife: 'k-knife', basejump: 'parachute', equipment: 'k-equipment',
  drone: 'drone', hoop: 'k-hoop', fishing: 'fish', hunting: 'k-hunting', bret: 'animal',
  arcade: 'k-arcade', pool: 'k-pool', range: 'target', weapon: 'k-weapon', meditation: 'k-meditation', event: 'event',
  easteregg: 'secret', gang: 'event', smash: 'k-smash', bank: 'bank', safe: 'safe', fence: 'k-fence',
  towatm: 'k-towatm', payday: 'cash', store: 'shop', kittylab: 'k-kittylab', shop: 'shop', food: 'food',
  safehouse: 'home', hotel: 'home', civic: 'landmark', transport: 'rail', nature: 'park',
  building: 'landmark', leisure: 'sport', __personal: 'personal',
};

// Shared map categories such as "civic" need their more specific place type.
const placeIcons = [
  ['police', /\b(police|sheriff|delegacia|posto policial)\b/],
  ['hospital', /\b(hospital|clinic|clinica|pronto socorro)\b/],
  ['fire', /\b(fire station|fire rescue|fire department|bombeiros)\b/],
  ['gas', /\b(gas station|gasolina|combustivel|ev charging|charging station|recarga eletrica)\b/],
  ['garage', /\b(garage|garagem|mod shop|repair shop|oficina|pay n spray)\b/],
  ['clothing', /\b(clothes|clothing|roupas|tenis|footwear|shoe)\b/],
  ['salon', /\b(hair salon|barber|salao|barbearia)\b/],
  ['paint', /\b(tattoo|tatuagem)\b/, 'Estúdio de tatuagem'],
  ['target', /\b(ammu nation|gun shop|armaria)\b/, 'Loja de armas'],
  ['bar', /\b(bar|nightclub|boate)\b/],
  ['boat', /\b(marina|dock|porto|pier)\b/, 'Marina e embarque'],
  ['air', /\b(airport|aerodromo|aeroporto|helipad)\b/, 'Aeroporto e heliponto'],
  ['car', /\b(car meet|wyman car|car dealership|car rental|concessionaria)\b/],
  ['golf', /\b(golf|minigolf|minigolfe|golfe)\b/],
  ['film', /\b(cinema|movie theater)\b/],
  ['sport', /\b(gym|academia)\b/],
];
const detailedPlaceKinds = new Set(['civic', 'shop', 'food', 'transport', 'leisure', 'building', 'other', 'fence', 'arcade']);
const mapIconImages = new Map();

function mapPlaceType(point) {
  if (!detailedPlaceKinds.has(point.kind)) return;
  const type = normalizedText(point.type);
  return placeIcons.find(([, pattern]) => pattern.test(type));
}

function mapIconFor(point) {
  // ponto pessoal: com o tipo escolhido, usa o ícone desse tipo
  if (point.id.startsWith('personal-') && (!point.kind || point.kind === '__personal')) return 'personal';
  const place = mapPlaceType(point);
  if (place) return place[0];
  if (typeOfPoint(point) === 'mission') return 'mission';
  // telefone público amarelo: ícone de telefone, para não confundir com a caixa
  if (point.kind === 'loot' && point.lootTipo === 'telefone') return 'k-phone';
  return mapIconByKind[point.kind] || 'pin';
}

// Estilo dos ícones do jogo: desenho grosso e claro, com contorno escuro, sem caixa em volta
function mapIconTint(hex) {
  const n = parseInt(String(hex).replace('#', ''), 16);
  if (Number.isNaN(n)) return '#ffffff';
  const mix = (c) => Math.round(c + (255 - c) * 0.45);
  return `rgb(${mix((n >> 16) & 255)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
}
function mapIconImage(key) {
  if (!mapIconImages.has(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const ctx = canvas.getContext('2d');
    const [, colour, path] = mapIcons[key];
    const p = new Path2D(path);
    ctx.translate(12, 12);
    ctx.scale(3, 3);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0b0614';
    ctx.lineWidth = 5.2;
    ctx.stroke(p);
    ctx.strokeStyle = mapIconTint(colour);
    ctx.lineWidth = 2.6;
    ctx.stroke(p);
    mapIconImages.set(key, canvas.toDataURL());
  }
  return mapIconImages.get(key);
}

function mapIconMarkup(key, completed = false) {
  const [, colour] = mapIcons[key];
  return `<span class="atlas-symbol" data-map-icon="${key}" style="--symbol-accent:${colour}" aria-hidden="true"><img alt="" src="${mapIconImage(key)}">${completed ? '<span class="atlas-checked">✓</span>' : ''}</span>`;
}
