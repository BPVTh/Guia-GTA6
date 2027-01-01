'use strict';

// O catálogo (fichas dos sites de referência) fica em catalogo-site.js
const siteCatalog = window.LEONIDA_CATALOGO_SITE || { entries: [], sources: {}, dir: [], updates: {} };


function addSiteCatalog() {
  for (const entry of DATA.entries) Object.assign(entry, siteCatalog.updates[entry.id]);
  for (const entry of siteCatalog.entries) DATA.entries.push(entry);
  for (const [key, source] of Object.entries(siteCatalog.sources)) DATA.sources[key] = source;
  for (const [id, field] of [['category', 'cat'], ['region', 'region']]) {
    const select = $(id);
    const selected = select.value;
    select.replaceChildren(select.options[0]);
    const values = [...new Set(DATA.entries.map(entry => entry[field]).filter(Boolean))];
    for (const value of values.sort((a, b) => a.localeCompare(b, 'pt-BR'))) select.add(new Option(value));
    select.value = selected;
  }
  DATA.updated = '2026-12-13';
  updateHeader();
  renderSources();
}

function installSiteDirectory() {
  const section = document.createElement('details');
  section.className = 'intro';
  const list = document.createElement('div');
  list.className = 'map-list';
  const summary = document.createElement('summary');
  summary.textContent = 'Consultar as fontes online';
  const categories = document.createElement('select');
  categories.id = 'siteCatalogFilter';
  categories.add(new Option('Todos os tipos', ''));
  for (const [key, label] of contentTypes) categories.add(new Option(label, key));
  categories.add(new Option('Locais, veículos e serviços', 'other'));
  const label = document.createElement('label');
  label.className = 'filter';
  label.textContent = 'Tipo de local ou missão';
  label.append(categories);
  function writeLinks() {
    const filtered = siteCatalog.dir.filter(([key]) => !categories.value || categories.value === key);
    list.replaceChildren(...filtered.map(([, title, key]) => {
      const link = document.createElement('a');
      link.textContent = title;
      link.href = siteCatalog.sources[key].url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      return link;
    }));
  }
  categories.addEventListener('change', writeLinks);
  section.append(summary, label, list);
  $('mapResources').append(section);
  writeLinks();
}


const MAP_PROGRESS = 'leonida-offline-map-v1';
const MAP_HIDE_COMPLETED = 'leonida-map-hide-completed-v1';
let mapProgress = { found: [], custom: [], fav: [], notes: {} };
function validateMapProgress(value) {
  if (!value || typeof value !== 'object') return { found: [], custom: [], fav: [], notes: {} };
  const found = Array.isArray(value.found) ? value.found.filter(id => typeof id === 'string').slice(0, 100000) : [];
  const custom = Array.isArray(value.custom) ? value.custom.filter(p => p && typeof p.id === 'string' &&
    p.id.startsWith('personal-') && typeof p.name === 'string' && p.name.length <= 160 &&
    Number.isFinite(p.x) && Number.isFinite(p.y) && p.x >= 0 && p.y >= 0 && p.x <= 1024 && p.y <= 1024)
    .map(p => (typeof p.kind === 'string' && /^[a-z_]{2,30}$/.test(p.kind) ? p : { ...p, kind: '__personal' })).slice(0, 1000) : [];
  const fav = Array.isArray(value.fav) ? value.fav.filter(id => typeof id === 'string').slice(0, 5000) : [];
  const notes = {};
  if (value.notes && typeof value.notes === 'object') for (const [k, v] of Object.entries(value.notes).slice(0, 5000))
    if (typeof v === 'string' && v.trim()) notes[k] = v.slice(0, 1000);
  // Pontos repetidos que foram juntados: quem tinha marcado o que saiu fica com o que ficou.
  const junt = (window.LEONIDA_CARTOGRAPHY && window.LEONIDA_CARTOGRAPHY.juntados) || {};
  const troca = id => junt[id] || id;
  for (const [k, v] of Object.entries(notes)) if (junt[k]) { if (!notes[junt[k]]) notes[junt[k]] = v; delete notes[k]; }
  return { found: [...new Set(found.map(troca))], custom, fav: [...new Set(fav.map(troca))], notes };
}
try { mapProgress = validateMapProgress(JSON.parse(localStorage.getItem(MAP_PROGRESS))); } catch { /* Start with empty progress. */ }
let mapView;
let markers;
let matches = [];
let selectedPoint;
let matchListLimit = 20;
let addingPoint = false;
const cartography = window.LEONIDA_CARTOGRAPHY;
const pins = cartography?.pins || [];
const names = new Map();
const regions = new Map();
const guideByPin = new Map();
const pinByGuide = new Map();
const contentTypes = [
  ['activity', 'Atividade', /^(atividades|esportes e jogos|acrobacias|desafios|desafios individuais|meditacao|operacoes criminosas|operacoes e servicos|laboratorios kitty litter|fauna e pesca)$/],
  ['mission', 'Missão', /^(historia|missoes secundarias|contatos e arcos)$/],
  ['collectible', 'Colecionável', /^(cartas|murais 1010|ahol street art|waink|livros e revistas|musica secreta|tesouros subaquaticos)$/],
  ['easter-egg', 'Easter egg', /^(segredos e easter eggs|misterios)$/]
];
const normalizedText = value => norm(value ?? '').replace(/[^a-z0-9]+/g, ' ').trim();
const pinRegion = p => p.area || p.region || p.district || '';
const guideName = entry => normalizedText(entry.title.replace(/^\d+\.\s*/, ''));
const guideType = entry => entry.catalogType || contentTypes.find(([, , category]) => category.test(normalizedText(entry.cat)))?.[0];
addSiteCatalog();

const mapLabels = {
  flamingo: 'Flamingos', card: 'Cartas', scoop: 'Contêineres Scoop', waink: 'WAiNK',
  magazine: 'Livros e revistas', meditation: 'Meditação', underwater: 'Descobertas subaquáticas',
  kenton: 'Tesouros do Kenton', playlist: 'Playlists', hoop: 'Basquete', bret: 'Desafios do Bret',
  stunt: 'Acrobacias', race: 'Corridas', drone: 'Corridas de drone', range: 'Estandes de tiro',
  arcade: 'Fliperamas', pool: 'Sinuca', gang: 'Operações ilegais', bank: 'Bancos e cofres-fortes',
  smash: 'Roubos rápidos', store: 'Lojas assaltáveis', fence: 'Receptadores e Pay n Spray',
  kittylab: 'Laboratórios Kitty Litter', loot: 'Caixas amarelas e telefones', doubloon: 'Dobrões', watch: 'Relógios',
  clothing: 'Estilos e roupas', easteregg: 'Easter eggs e segredos', other: 'Outros locais',
  package: 'Pacotes escondidos', mailbox: 'Caixas de correio (conteúdo aleatório)', equipment: 'Equipamentos (paraquedas, mergulho, colete)', meteorite: 'Meteoritos', treasure: 'Tesouros', bottle: 'Mensagens em garrafas',
  bookswap: 'Trocas de livros', mural: 'Murais 1010', streetart: 'Arte de rua Ahol', vehicle: 'Veículos',
  bridge: 'Passagens sob pontes', knife: 'Voos de faca', basejump: 'Saltos BASE', fishing: 'Pesca',
  hunting: 'Caça', event: 'Eventos aleatórios', safe: 'Cofres', towatm: 'Caixas eletrônicos',
  payday: 'Empréstimos rápidos', weapon: 'Armas encontradas', safehouse: 'Esconderijos',
  shop: 'Lojas e serviços', food: 'Restaurantes, bares e boates', hotel: 'Hotéis', transport: 'Transporte',
  civic: 'Polícia, hospitais e governo', leisure: 'Lazer e esportes', nature: 'Natureza',
  building: 'Edifícios e pontos turísticos', __personal: 'Ponto pessoal',
};
const categoriesByKind = new Map((cartography?.categories?.kinds || []).map(category => [category.key, category]));
const pointsById = new Map(pins.map(point => [point.id, point]));
const linkedPoints = new Map();
for (const point of pins) {
  const key = normalizedText(point.name);
  const options = names.get(key) || [];
  options.push(point);
  names.set(key, options);
  const region = pinRegion(point);
  if (region) regions.set(region, (regions.get(region) || 0) + 1);
}
for (const entry of DATA.entries) {
  const named = names.get(guideName(entry)) || (entry.mapAlias ? names.get(normalizedText(entry.mapAlias)) : null);
  const point = pointsById.get(entry.pinId) || (named?.length === 1 ? named[0] : null);
  if (!point) continue;
  const links = linkedPoints.get(point.id) || [];
  links.push(entry);
  linkedPoints.set(point.id, links);
}
for (const [id, links] of linkedPoints) {
  const namedPlaces = links.filter(entry => entry.locationKey);
  const savedFiches = links.filter(entry => entry.id.startsWith('e') || entry.id.startsWith('g6io-'));
  const owner = savedFiches.length === 1 ? savedFiches[0] :
    namedPlaces.length === 1 && !savedFiches.length ? namedPlaces[0] :
    links.length === 1 ? links[0] : null;
  if (!owner) continue;
  guideByPin.set(id, owner);
  pinByGuide.set(owner.id, pointsById.get(id));
}
for (const point of pins) {
  const entry = guideByPin.get(point.id);
  point.mapIconKey = mapIconFor(point);
  point.mapPlaceLabel = mapPlaceType(point)?.[2];
  point.searchText = normalizedText([point.name, point.type, point.district, point.area, point.region,
    point.kind, mapLabels[point.kind], mapIcons[point.mapIconKey][0], point.mapPlaceLabel, entry?.title, entry?.mapAlias, entry?.searchAlias].join(' '));
}

function typeOfPoint(point) {
  const entry = guideByPin.get(point.id);
  const type = entry && guideType(entry);
  if (type) return type;
  if (point.kind === 'easteregg') return 'easter-egg';
  if (point.kind === 'weapon') return 'collectible';
  const group = categoriesByKind.get(point.kind)?.group;
  if (group === 'Collectibles') return 'collectible';
  if (group === 'Activities' || group === 'Crime') return 'activity';
}

function pointLabel(point) {
  return guideByPin.get(point.id)?.title || point.name;
}

function pointCategory(point) {
  if (point.mapPlaceLabel) return point.mapPlaceLabel;
  const icon = point.mapIconKey || mapIconFor(point);
  if (detailedPlaceKinds.has(point.kind) && icon !== mapIconByKind[point.kind] && icon !== 'pin') return mapIcons[icon][0];
  return mapLabels[point.kind] || point.type;
}

function setGuideDone(entry, done) {
  if (!done && typeof mapProgress !== 'undefined' && typeof guideByPin !== 'undefined') {
    const ids = new Set([...(entry.relatedPoints || []), ...(entry.encounterLocations || []).map(x => x.id)]);
    const prim = pinByGuide.get(entry.id);
    if (prim) ids.add(prim.id);
    const antes = mapProgress.found.length;
    mapProgress.found = mapProgress.found.filter(id => !ids.has(id) && guideByPin.get(id) !== entry);
    if (mapProgress.found.length !== antes) saveMapProgress();
  }
  state[entry.id] = {
    ...state[entry.id],
    done,
    steps: { ...state[entry.id]?.steps, ...Object.fromEntries((entry.steps || []).map(step => [step.id, done])) }
  };
  save();
}

// Tipo de marcação do ponto (marcacoes.js): '' atividade, 'local' lugar fixo, 'roubo' roubável que continua lá, 'unico' roubo que conclui
const MAP_HIDDEN = 'leonida-map-hidden-kinds-v1';
let mapHiddenCache = null;
function mapHiddenKinds() {
  if (!mapHiddenCache) {
    try { mapHiddenCache = new Set(JSON.parse(localStorage.getItem(MAP_HIDDEN) || '[]')); } catch { mapHiddenCache = new Set(); }
  }
  return mapHiddenCache;
}
function setMapHiddenKinds(set) {
  mapHiddenCache = new Set(set);
  try { localStorage.setItem(MAP_HIDDEN, JSON.stringify([...mapHiddenCache])); } catch { /* sem armazenamento */ }
}

function pointMark(point) {
  try { return window.leonidaMarcaPonto ? window.leonidaMarcaPonto(point) : ''; } catch { return ''; }
}

// Veículos: o mesmo modelo aparece em vários lugares do mapa. Achou um, achou o modelo: todos contam como feitos.
let modelosVeiculo = null;
const nomeModelo = (p) => String(p.nameOrig || p.name || '').trim().toLowerCase();
function mesmoModelo(point) {
  if (!point || point.kind !== 'vehicle' || !cartography) return null;
  if (!modelosVeiculo) {
    modelosVeiculo = new Map();
    for (const p of cartography.pins) if (p.kind === 'vehicle') { const k = nomeModelo(p); if (!modelosVeiculo.has(k)) modelosVeiculo.set(k, []); modelosVeiculo.get(k).push(p); }
  }
  const l = modelosVeiculo.get(nomeModelo(point));
  return l && l.length > 1 ? l : null;
}
window.leonidaMesmoModelo = mesmoModelo;
function pontoFeito(p, found) {
  const entry = guideByPin.get(p.id);
  return found.has(p.id) || Boolean(entry && isDone(entry));
}
function pointDone(point, found) {
  if (pointMark(point) === 'local') return false;
  const grupo = mesmoModelo(point);
  return grupo ? grupo.some((p) => pontoFeito(p, found)) : pontoFeito(point, found);
}

function saveMapProgress() {
  try { localStorage.setItem(MAP_PROGRESS, JSON.stringify(mapProgress)); }
  catch { $('mapStatus').textContent = 'Armazenamento indisponível. Exporte um backup para preservar suas marcações.'; }
}

function mergeMapProgress(value) {
  const imported = validateMapProgress(value);
  mapProgress.found = [...new Set([...mapProgress.found, ...imported.found])];
  mapProgress.custom = [...new Map([...imported.custom, ...mapProgress.custom].map(p => [p.id, p])).values()];
  mapProgress.fav = [...new Set([...(mapProgress.fav || []), ...imported.fav])];
  mapProgress.notes = { ...imported.notes, ...(mapProgress.notes || {}) };
  saveMapProgress();
}

function showOfflineMap() {
  if (!cartography || !window.L) {
    $('mapCanvas').hidden = true;
    $('mapStatus').textContent = 'A base cartográfica não está disponível nesta cópia. Use o mapa online ou gere o APK com a base offline.';
    return;
  }
  if (!mapView) initializeMap();
  else refreshMapResults(false);
  requestAnimationFrame(() => { mapView.invalidateSize(); redrawMarkers(); });
}

function initializeMap() {
  const bounds = L.latLngBounds([-1024, 0], [0, 1024]);
  mapView = L.map('mapCanvas', { crs: L.CRS.Simple, minZoom: -3, maxZoom: 7,
    maxBounds: bounds.pad(0.30), preferCanvas: true, attributionControl: false });
  L.control.attribution({ prefix: false }).addTo(mapView);
  // Base do mapa: imagem oficial da Rockstar (via mapa do Jean Ropke), dia ou noite, guardada no app (funciona offline)
  const JEAN = window.LEONIDA_MAPA_JEAN;
  const ESTILO_KEY = 'leonida-mapa-estilo';
  let estilo = 'dia';
  try { estilo = localStorage.getItem(ESTILO_KEY) || 'dia'; } catch { /* padrão */ }
  // Pedaços só de água: um quadradinho da cor do mar (o GIF vazio deixava uma linha clara na borda)
  const AGUA = {
    dia: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAFklEQVR4XmMMmbOFARtgwirKwDBIJQBLjwG0rZibGAAAAABJRU5ErkJggg==',
    noite: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAFklEQVR4XmNU10xiwAaYsIoyMAxSCQCQeQDCWNw1YAAAAABJRU5ErkJggg==',
  };
  // Cada imagem tem 1024 px e cobre 512 px de tela (fica nítida em tela de alta densidade).
  // Pedaço sem imagem é mar: vira um quadradinho da cor da água.
  const conjuntos = JEAN ? { dia: new Set(JEAN.dia), noite: new Set(JEAN.noite) } : { dia: new Set(), noite: new Set() };
  const TileLayer = L.TileLayer.extend({
    getTileUrl(coords) {
      const k = `${coords.z}/${coords.x}/${coords.y}`;
      return conjuntos[estilo].has(k) ? `cartography/mapa-${estilo}/${coords.z}/${coords.z},${coords.y},${coords.x}.webp` : AGUA[estilo];
    }
  });
  const base = new TileLayer('', { minZoom: -3, maxZoom: 7, minNativeZoom: 0, maxNativeZoom: JEAN ? JEAN.maxNativeZoom : 0, tileSize: (JEAN && JEAN.tileSize) || 256, bounds, noWrap: true,
    attribution: JEAN ? 'Mapa: Rockstar Games · via <a href="https://jeanropke.github.io/GTAVIMap/">mapa do Jean Ropke</a>' :
      '<a href="https://github.com/fbritoferreira/gta6">Open GTA 6 Map</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>' }).addTo(mapView);
  const pintarFundo = () => {
    const c = mapView.getContainer();
    c.style.background = JEAN ? (estilo === 'noite' ? '#272962' : '#549cb4') : '';
    c.classList.toggle('mapa-dia', Boolean(JEAN) && estilo === 'dia');
  };
  pintarFundo();
  window.leonidaMapaEstilo = (novo) => {
    if (!JEAN) return estilo;
    if (novo && novo !== estilo) {
      estilo = novo;
      try { localStorage.setItem(ESTILO_KEY, estilo); } catch { /* só nesta sessão */ }
      base.redraw(); pintarFundo();
    }
    return estilo;
  };
  mapView.fitBounds(bounds);
  $('mapReset').onclick = () => mapView.fitBounds(bounds);
  markers = L.layerGroup().addTo(mapView);
  mapView.on('moveend', redrawMarkers);
  mapView.on('click', ({ latlng }) => {
    if (!addingPoint || !bounds.contains(latlng)) return;
    if (mapProgress.custom.length >= 1000) {
      $('mapStatus').textContent = 'Limite de 1.000 pontos pessoais atingido.';
      return;
    }
    // janela própria (nome, tipo do ponto, anotação, enviar para todos); sem ela, o pedido simples de nome
    if (typeof window.leonidaPedirPonto === 'function') {
      window.leonidaPedirPonto({ x: latlng.lng, y: -latlng.lat }, (dados) => criarPontoPessoal(latlng.lng, -latlng.lat, dados));
      return;
    }
    const name = prompt('Nome do ponto personalizado')?.trim().slice(0, 160);
    if (name) criarPontoPessoal(latlng.lng, -latlng.lat, { name });
  });
  const labels = new Map(pins.map(p => [p.kind, p.type || p.kind]));
  const label = key => mapLabels[key] || labels.get(key) || key;
  const contentOptions = document.createElement('optgroup');
  contentOptions.label = 'Tipo de conteúdo';
  for (const [key, name] of contentTypes) contentOptions.append(new Option(name, '__type:' + key));
  $('mapCategory').append(contentOptions);
  const mapOptions = document.createElement('optgroup');
  mapOptions.label = 'Categorias do mapa';
  for (const key of [...labels.keys()].filter(Boolean).sort((a, b) => label(a).localeCompare(label(b), 'pt-BR'))) {
    mapOptions.append(new Option(label(key), key));
  }
  mapOptions.append(new Option('Meus pontos', '__personal'));
  $('mapCategory').append(mapOptions);
  for (const region of [...regions.keys()].sort((a, b) => a.localeCompare(b))) $('mapRegion').add(new Option(region, region));
  refreshMapResults();
}

// Ponto novo (pessoal ou da comunidade): bairro, ícone e busca, como os do mapa
function prepararPonto(point) {
  try {
    const h = window.leonidaBairroEm && window.leonidaBairroEm(point.x, point.y);
    if (h) { point.hood = h.nome; point.county = h.condado; point.area = h.condado; point.zone = h.condado; }
  } catch (_) { /* sem bairro */ }
  point.mapIconKey = mapIconFor(point);
  point.mapPlaceLabel = mapPlaceType(point)?.[2];
  point.searchText = normalizedText([point.name, point.type, point.area, point.hood, point.kind, mapLabels[point.kind],
    (mapIcons[point.mapIconKey] || [])[0], point.description].join(' '));
  return point;
}
function criarPontoPessoal(x, y, { name, kind, nota } = {}) {
  name = String(name || '').trim().slice(0, 160);
  if (!name) return null;
  const k = typeof kind === 'string' && /^[a-z_]{2,30}$/.test(kind) ? kind : '__personal';
  const id = `personal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const point = prepararPonto({ id, name, x, y, kind: k, type: k === '__personal' ? 'Ponto pessoal' : (mapLabels[k] || 'Ponto pessoal') });
  mapProgress.custom.push(point);
  if (nota && String(nota).trim()) { mapProgress.notes = mapProgress.notes || {}; mapProgress.notes[id] = String(nota).trim().slice(0, 1000); }
  toggleAdding(false);
  saveMapProgress();
  // o ponto novo aparece junto com todos os outros (antes o mapa passava a mostrar só os pontos pessoais)
  if ($('mapCategory').value && $('mapCategory').value !== '__personal') $('mapCategory').value = '';
  refreshMapResults();
  showPoint(point);
  return point;
}
window.leonidaCriarPontoPessoal = criarPontoPessoal;
window.leonidaPrepararPonto = prepararPonto;

function toggleAdding(enabled) {
  addingPoint = enabled;
  $('mapAdd').setAttribute('aria-pressed', String(enabled));
  $('mapAdd').textContent = enabled ? '✕' : '+';
  $('mapAdd').setAttribute('aria-label', enabled ? 'Cancelar marcação' : 'Adicionar ponto');
  $('mapAdd').title = enabled ? 'Cancelar marcação' : 'Adicionar ponto';
  $('mapHint').hidden = !enabled;
  $('mapCanvas').style.cursor = enabled ? 'crosshair' : '';
}

function pointPhoto(point, entry) {
  if (entry?.vehiclePhoto) return entry.vehiclePhoto;
  const n = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const name = ` ${n(point.name)} `;
  let best = null;
  const tokens = new Set(n(point.name).split(' '));
  for (const e of DATA.entries) {
    if (!e.vehiclePhoto) continue;
    for (const t of [e.title, e.nameEN, e.vehiclePhoto.name]) {
      const k = n(t), kt = k.split(' ').filter(w => !/^\d+$/.test(w));
      const ok = k.length > 6 && (name.includes(` ${k} `) || (kt.length >= 2 && kt.every(w => tokens.has(w))));
      if (ok && (!best || k.length > best.k)) best = { k: k.length, photo: e.vehiclePhoto };
    }
  }
  return best?.photo || null;
}

// Fotos do local (online): primeiro a do mapa do Jean Ropke, depois a do Open GTA 6 Map
function pointShots(point) {
  const out = [];
  if (point.jeanShot && /^[\w.\-]+\.(webp|jpg|png)$/.test(point.jeanShot)) out.push(`https://map-tiles.b-cdn.net/media/gtavi/${point.jeanShot}`);
  if (point.screenshot && /^screenshots\/[\w.\-]+\.(webp|jpg|png)$/.test(point.screenshot)) out.push(`https://raw.githubusercontent.com/fbritoferreira/gta6/main/public/${point.screenshot}`);
  return out;
}
window.pointShots = pointShots;
// Favoritos (estrela) e anotações por ponto, salvos junto com o progresso do mapa
function isFav(point) { return (mapProgress.fav || []).includes(point.id); }
function setFav(point, on) {
  const set = new Set(mapProgress.fav || []);
  if (on) set.add(point.id); else set.delete(point.id);
  mapProgress.fav = [...set]; saveMapProgress();
}
window.leonidaIsFav = isFav;
function showPoint(point) {
  selectedPoint = point;
  const entry = guideByPin.get(point.id);
  const found = pointDone(point, new Set(mapProgress.found));
  const mark = pointMark(point);
  const completedCounter = mark === 'local' || (entry?.target > 0 && isDone(entry));
  const doneLabel = mark === 'roubo' ? (found ? '✓ Já roubado (desmarcar)' : 'Marcar como roubado')
    : mark === 'unico' ? (found ? '✓ Roubo concluído (desmarcar)' : 'Marcar roubo concluído')
    : (found ? 'Desmarcar concluído' : 'Marcar concluído');
  const stepText = s => typeof s === 'string' ? s : (s?.text || '');
  const steps = (entry?.steps || []).map(stepText).filter(Boolean);
  const where = entry?.where || point.place || '';
  const area = [point.hood || point.district, point.county].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(' · ');
  const photo = pointPhoto(point, entry);
  const facts = entry ? Object.entries(entry.facts || {}).filter(([k]) => !/^Onde|^Local/i.test(k)) : [];
  const row = (label, value) => value ? `<div class="pd-row"><span class="label">${esc(label)}</span><p>${esc(value)}</p></div>` : '';
  const grupoModelo = mesmoModelo(point);
  const avisoModelo = grupoModelo ? `<p class="pd-modelo">🚗 Este modelo aparece em ${grupoModelo.length} lugares do mapa. ${found ? 'Você já achou um: todos contam como feitos.' : 'Achou em qualquer um deles? Marque: todos somem do mapa.'}</p>` : '';
  const actions = avisoModelo + `<div class="pd-actions">` +
    (completedCounter ? '' : `<button type="button" id="pointFound" class="pd-main">${doneLabel}</button>`) +
    (entry ? `<button type="button" id="pointGuide">Abrir ficha completa</button>` : '') +
    (point.id.startsWith('personal-') ? '<button type="button" id="pointDelete">Remover ponto pessoal</button>' : '') +
    ($('mapQuery').value.trim() ? `<button type="button" id="pointBack">Voltar à lista</button>` : '') + `</div>`;
  const topo = `<div class="pd-top">` +
    (completedCounter ? '<span></span>' : `<button type="button" id="pointTick" class="pd-tick${found ? ' on' : ''}" aria-pressed="${found}" aria-label="${esc(doneLabel)}" title="${esc(doneLabel)}">✓</button>`) +
    `<button type="button" id="pointFav" class="pd-fav${isFav(point) ? ' on' : ''}" aria-pressed="${isFav(point)}" aria-label="Favorito" title="Favorito (meta)">★</button>` +
    `<button type="button" id="pointClose" class="pd-x" aria-label="Fechar">✕</button></div>`;
  $('mapDetail').innerHTML = topo +
    `<div class="atlas-detail-heading">${mapIconMarkup(point.mapIconKey || mapIconFor(point), found)}<div><h3>${esc(pointLabel(point))}</h3><p>${esc([pointCategory(point), area].filter(Boolean).join(' · '))}</p></div></div>` +
    actions +
    (!photo ? pointShots(point).map((u, i) => `<figure class="pd-photo pd-shot"><img src="${esc(u)}" alt="Foto do local" loading="lazy" decoding="async" width="320" height="180" onerror="this.closest('figure').classList.add('pd-shot-off')"><figcaption>${i ? 'Outra foto do local' : 'Foto do local'} · precisa de internet</figcaption></figure>`).join('') : '') +
    (photo ? `<figure class="vehicle-photo pd-photo"><img src="vehicle-photos/${esc(photo.file)}" alt="${esc(photo.name || pointLabel(point))}" loading="lazy" decoding="async" width="384" height="216"><figcaption>${esc(photo.name || '')}</figcaption></figure>` : '') +
    (where && point.hood && !String(where).includes(point.hood) ? row('Este ponto', area) + row('Onde costuma aparecer', where) : row('Onde fica', where || area)) +
    (entry?.unlock ? row('Como liberar', entry.unlock) : '') +
    (steps.length ? `<div class="pd-row"><span class="label">${/Veículo|Carro/i.test(entry.cat || '') ? 'Como pegar' : 'Como fazer'}</span><ol class="pd-steps">${steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>` : '') +
    (entry?.reward ? row('Recompensa', entry.reward) : '') +
    (entry?.code ? row('Código', entry.code) : '') +
    (facts.length ? `<dl class="entry-facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : '') +
    (mark === 'local' ? `<p class="pd-note">Lugar fixo do mapa: continua lá, então não tem o que concluir.</p>` : '') +
    (mark === 'roubo' ? `<p class="pd-note">O lugar continua no mapa depois do roubo e pode ser roubado de novo; a marca só lembra que você já roubou aqui.</p>` : '') +
    (mark === 'unico' ? `<p class="pd-note">Depois de roubado conta como feito, mas o lugar continua no mapa com a marca ✓.</p>` : '') +
    (!entry && (point.descPT || point.description) ? row('Como achar', point.descPT || point.description) : '') +
    (entry && point.jeanHint && !String(where || '').includes(point.jeanHint) && !steps.some((t) => String(t).includes(point.jeanHint)) ? row('Dica do local', point.jeanHint) : '') +
    `<div class="pd-row pd-nota"><span class="label">Minha anotação</span><textarea id="pointNote" rows="2" maxlength="1000" placeholder="Ex.: voltar à noite; precisa do Cut-Off Tool">${esc((mapProgress.notes || {})[point.id] || '')}</textarea></div>`;
  $('mapDetail').hidden = false;
  $('pointFav').onclick = () => { setFav(point, !isFav(point)); $('pointFav').classList.toggle('on', isFav(point)); $('pointFav').setAttribute('aria-pressed', String(isFav(point))); redrawMarkers(); window.leonidaMapFiltrosSync?.(); };
  $('pointNote').oninput = () => {
    const v = $('pointNote').value.trim();
    mapProgress.notes = mapProgress.notes || {};
    if (v) mapProgress.notes[point.id] = v.slice(0, 1000); else delete mapProgress.notes[point.id];
    clearTimeout($('pointNote').t); $('pointNote').t = setTimeout(saveMapProgress, 400);
  };
  if (!completedCounter) $('pointFound').onclick = $('pointTick').onclick = () => {
    const grupo = mesmoModelo(point);
    if (grupo && found) {
      // Desmarcar o modelo: desmarca todos os lugares onde ele aparece
      const ids = new Set(grupo.map((p) => p.id));
      for (const p of grupo) { const e = guideByPin.get(p.id); if (e && !e.target && isDone(e)) setGuideDone(e, false); }
      mapProgress.found = mapProgress.found.filter((id) => !ids.has(id));
    } else if (entry && !entry.target) {
      setGuideDone(entry, !found);
      mapProgress.found = mapProgress.found.filter(id => id !== point.id);
    } else {
      mapProgress.found = found ? mapProgress.found.filter(id => id !== point.id) : [...mapProgress.found, point.id];
    }
    saveMapProgress();
    refreshMapResults(false);
    if (matches.includes(point)) showPoint(point);
  };
  if (entry) $('pointGuide').onclick = () => showGuideEntry(entry);
  $('pointClose').onclick = () => { $('mapDetail').hidden = true; selectedPoint = null; };
  if ($('pointBack')) $('pointBack').onclick = $('pointClose').onclick;
  if ($('pointDelete')) $('pointDelete').onclick = () => {
    if (!confirm(`Remover o ponto “${point.name}”?`)) return;
    mapProgress.custom = mapProgress.custom.filter(p => p.id !== point.id);
    mapProgress.found = mapProgress.found.filter(id => id !== point.id);
    saveMapProgress();
    refreshMapResults();
  };
}

function showGuideEntry(entry) {
  $('clearFilters').click();
  $('showBonus').checked = true;
  $('showStory').checked = true;
  $('search').value = entry.title;
  targetedEntryId = entry.id;
  setTab(entry.kind === 'animal' ? 'fauna' : 'catalog');
  const card = $(entry.id);
  if (card) {
    card.querySelector('details').open = true;
    card.scrollIntoView({ block: 'center' });
  }
}

function locatePoint(point) {
  mapView.closePopup();
  mapView.setView([-point.y, point.x], Math.max(mapView.getZoom(), 2));
  showPoint(point);
  $('mapDetail').scrollIntoView({ block: 'nearest' });
}

function mapPointButton(point, found) {
  const btn = mapPointButtonBase(point, found);
  if (pointDone(point, found)) btn.classList.add('is-done');
  return btn;
}

function mapPointButtonBase(point, found) {
  const button = document.createElement('button');
  const completed = pointDone(point, found);
  button.type = 'button';
  button.className = 'atlas-point-button';
  button.innerHTML = mapIconMarkup(point.mapIconKey || mapIconFor(point), completed) +
    `<span>${esc(pointLabel(point))}<small>${esc([pointCategory(point), point.district || pinRegion(point), completed ? (pointMark(point) === 'roubo' ? 'Já roubado' : pointMark(point) === 'unico' ? 'Roubo concluído' : 'Concluído') : ''].filter(Boolean).join(' · '))}</small></span>`;
  button.onclick = () => locatePoint(point);
  return button;
}

function renderMapLegend() {
  const keys = [...new Set(matches.map(point => point.mapIconKey || mapIconFor(point)))];
  keys.sort((a, b) => mapIcons[a][0].localeCompare(mapIcons[b][0], 'pt-BR'));
  $('mapLegend').hidden = !keys.length;
  $('mapLegendItems').innerHTML = keys.map(key => `<li>${mapIconMarkup(key)}<span>${esc(mapIcons[key][0])}</span></li>`).join('') +
    (keys.length && !$('mapPending').checked ? `<li>${mapIconMarkup('pin', true)}<span>Concluído</span></li>` : '');
}

function refreshMapResults(resetLimit = true) {
  if (!mapView) return;
  if (resetLimit) {
    matchListLimit = 20;
    mapView.closePopup();
  }
  const query = normalizedText($('mapQuery').value).split(' ').filter(Boolean);
  const category = $('mapCategory').value;
  const contentType = category.startsWith('__type:') ? category.slice(7) : '';
  const region = $('mapRegion').value;
  const hideDone = $('mapPending').checked;
  const found = new Set(mapProgress.found);
  const hiddenKinds = mapHiddenKinds();
  const freeLook = !category && !query.length;
  const soFav = freeLook && window.leonidaSoFavoritos && window.leonidaSoFavoritos();
  const soIdsAtivo = freeLook && window.leonidaSoIds ? window.leonidaSoIds() : null;
  const filtered = [...pins, ...mapProgress.custom].filter(point => {
    if (soIdsAtivo) return soIdsAtivo.has(point.id);
    if (soFav) return isFav(point);
    if (freeLook && (hiddenKinds.has(point.kind) || (point.subKey && hiddenKinds.has(point.subKey)))) return false;
    const matchesCategory = contentType ? typeOfPoint(point) === contentType :
      !category || point.kind === category || (category === '__personal' && point.id.startsWith('personal-'));
    return matchesCategory && (!region || pinRegion(point) === region) &&
      query.every(word => (point.searchText || normalizedText(point.name)).includes(word));
  });
  matches = hideDone ? filtered.filter(point => pointMark(point) === 'roubo' || pointMark(point) === 'unico' || !pointDone(point, found)) : filtered;
  if (selectedPoint && !matches.includes(selectedPoint)) {
    $('mapDetail').hidden = true;
    selectedPoint = undefined;
  }
  const pointCount = matches.length.toLocaleString('pt-BR');
  const completed = hideDone ? filtered.length - matches.length : matches.filter(point => pointDone(point, found)).length;
  const pointWord = matches.length === 1 ? 'ponto' : 'pontos';
  const completedWord = completed === 1 ? 'concluído' : 'concluídos';
  const hiddenWord = hideDone ? (completed === 1 ? ' oculto' : ' ocultos') : '';
  const status = `${pointCount} ${pointWord} · ${completed.toLocaleString('pt-BR')} ${completedWord}${hiddenWord}`;
  $('mapStatus').textContent = status;
  $('mapResults').replaceChildren(...matches.slice(0, matchListLimit).map(point => mapPointButton(point, found)));
  $('mapMore').hidden = matches.length <= matchListLimit;
  renderMapLegend();
  renderUnmappedEntries(contentType, region, query, hideDone);
  redrawMarkers();
}

function renderUnmappedEntries(contentType, region, query, hideDone) {
  const details = $('mapUnmapped');
  const entries = contentType || query.length ? DATA.entries.filter(entry =>
    (!contentType || guideType(entry) === contentType) && !pinByGuide.has(entry.id) &&
    (!region || normalizedText(entry.region) === normalizedText(region)) &&
    (!hideDone || !isDone(entry)) &&
    query.every(word => normalizedText([entry.title, entry.searchAlias, entry.where, entry.region].join(' ')).includes(word))) : [];
  details.hidden = !entries.length;
  $('mapUnmappedLabel').textContent = `${entries.length.toLocaleString('pt-BR')} fichas sem marcador vinculado`;
  $('mapUnmappedList').replaceChildren(...entries.slice(0, matchListLimit).map(entry => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = `${isDone(entry) ? '✓ ' : ''}${esc(entry.title)}<small>${esc(entry.region)}</small>`;
    button.onclick = () => showGuideEntry(entry);
    return button;
  }));
  $('mapUnmappedMore').hidden = entries.length <= matchListLimit;
}

function showMapGroup(group, position, found) {
  const panel = document.createElement('div');
  panel.className = 'atlas-stack';
  const heading = document.createElement('strong');
  const spread = Math.max(...group.map(p => Math.hypot(p.x - group[0].x, p.y - group[0].y)));
  const wrecks = new Set(group.map(p => (guideByPin.get(p.id) || {}).wreck));
  const naufragio = wrecks.size === 1 && (guideByPin.get(group[0].id) || {}).cat === 'Tesouros do Kenton' ? [...wrecks][0] : '';
  const samePlace = spread < 1.5 || !!naufragio;
  const sameKind = group.every(p => pointCategory(p) === pointCategory(group[0]));
  heading.textContent = naufragio ? `${naufragio}: ${group.length} tesouros do Kenton (${group.filter(p => guideByPin.get(p.id) && isDone(guideByPin.get(p.id))).length} achados)` : samePlace && sameKind ? `${group.length} × ${pointCategory(group[0])} neste lugar: escolha um` : `${group.length} pontos aqui: escolha um`;
  panel.append(heading);
  if (!samePlace && mapView.getZoom() < mapView.getMaxZoom()) {
    const zoomIn = document.createElement('button');
    zoomIn.type = 'button';
    zoomIn.className = 'atlas-zoom-in';
    zoomIn.textContent = 'Aproximar para separar';
    zoomIn.onclick = () => {
      mapView.closePopup();
      const pts = L.latLngBounds(group.map(p => [-p.y, p.x]));
      const target = Math.min(mapView.getMaxZoom(), Math.max(mapView.getBoundsZoom(pts.pad(0.6)), mapView.getZoom() + 2));
      mapView.setView(pts.getCenter(), target);
    };
    panel.append(zoomIn);
  }
  const list = document.createElement('div');
  list.className = 'map-list atlas-stack-list';
  list.replaceChildren(...group.map(point => {
    const button = mapPointButton(point, found);
    button.onclick = () => {
      mapView.closePopup();
      showPoint(point);
      mapView.panTo([-point.y, point.x]);
    };
    return button;
  }));
  panel.append(list);
  L.popup({ maxWidth: 290, autoPanPadding: [16, 16] }).setLatLng(position).setContent(panel).openOn(mapView);
}

// Vários pedidos de redesenho seguidos (abrir o mapa, ajustar o tamanho, aplicar filtro…) viram um só.
// Enquanto o guia está abrindo, as partes dele pedem redesenho uma atrás da outra: espera a abertura
// sossegar (um instante sem pedidos) e desenha uma vez. Depois disso, desenha no quadro seguinte.
let redesenhoPendente = 0, redesenhoTimer = 0, abrindo = true;
const fimDaAbertura = () => setTimeout(() => { abrindo = false; }, 1500);
if (document.readyState === 'complete') fimDaAbertura(); else window.addEventListener('load', fimDaAbertura);
function redrawMarkers() {
  if (abrindo) {
    clearTimeout(redesenhoTimer);
    redesenhoTimer = setTimeout(() => { redesenhoTimer = 0; redesenharAgora(); }, 180);
    return;
  }
  if (redesenhoPendente) return;
  redesenhoPendente = requestAnimationFrame(() => { redesenhoPendente = 0; redesenharAgora(); });
}
window.leonidaRedesenharAgora = function () {
  if (redesenhoPendente) { cancelAnimationFrame(redesenhoPendente); redesenhoPendente = 0; }
  if (redesenhoTimer) { clearTimeout(redesenhoTimer); redesenhoTimer = 0; }
  redesenharAgora();
};
function redesenharAgora() {
  if (!markers || $('mapSection').hidden) return;
  markers.clearLayers();
  const visible = mapView.getBounds().pad(0.1);
  const found = new Set(mapProgress.found);
  const zoom = mapView.getZoom();
  // Agrupa por distância real na tela (não por quadradinho fixo): dois ícones que
  // se encostam sempre viram um grupo, e o toque no grupo deixa escolher qual abrir.
  const size = zoom < 1 ? 44 : zoom < 5 ? 30 : 24;
  const cells = new Map();
  const groupList = [];
  // Pilhas: pontos do mesmo tipo de ícone praticamente no mesmo lugar (ex.: as provas que largam do mesmo ponto)
  // viram um ícone só, que nunca se separa com zoom; o toque abre a lista.
  const stacks = new Map();
  const stackOf = new Map();
  for (const point of matches) {
    if (point.id.startsWith('personal-')) continue;
    const key = point.mapIconKey || mapIconFor(point);
    // Tesouros do Kenton: um ícone só por naufrágio, mesmo quando os itens ficam um pouco espalhados
    const tesouro = guideByPin.get(point.id);
    if (tesouro && tesouro.cat === 'Tesouros do Kenton' && tesouro.wreck) {
      const wk = `naufragio:${tesouro.wreck}`;
      const grupo = stacks.get(wk);
      if (grupo) { grupo[0].push(point); stackOf.set(point, grupo[0]); } else { const novo = [point]; stackOf.set(point, novo); stacks.set(wk, [novo]); }
      continue;
    }
    const ck = `${key}:${Math.round(point.x / 1.5)}:${Math.round(point.y / 1.5)}`;
    let st = null;
    for (let dx = -1; dx <= 1 && !st; dx++) for (let dy = -1; dy <= 1 && !st; dy++) {
      for (const cand of stacks.get(`${key}:${Math.round(point.x / 1.5) + dx}:${Math.round(point.y / 1.5) + dy}`) || []) {
        if (Math.hypot(cand[0].x - point.x, cand[0].y - point.y) < 1.5) { st = cand; break; }
      }
    }
    if (st) { st.push(point); stackOf.set(point, st); continue; }
    st = [point]; stackOf.set(point, st);
    stacks.set(ck, [...(stacks.get(ck) || []), st]);
  }
  for (const point of matches) {
    const st = stackOf.get(point);
    if (st && st[0] !== point) continue;
    const position = L.latLng(-point.y, point.x);
    if (!visible.contains(position)) continue;
    const pixel = mapView.project(position);
    const cx = Math.floor(pixel.x / size), cy = Math.floor(pixel.y / size);
    let hit = null;
    for (let dx = -1; dx <= 1 && !hit; dx++) for (let dy = -1; dy <= 1 && !hit; dy++) {
      for (const g of cells.get(`${cx + dx}:${cy + dy}`) || []) {
        if (Math.abs(g.px - pixel.x) < size && Math.abs(g.py - pixel.y) < size) { hit = g; break; }
      }
    }
    const members = st || [point];
    if (hit) { hit.points.push(...members); hit.items += 1; continue; }
    const g = { px: pixel.x, py: pixel.y, points: [...members], items: 1 };
    groupList.push(g);
    const key = `${cx}:${cy}`;
    cells.set(key, [...(cells.get(key) || []), g]);
  }
  for (const g of groupList) {
    const group = g.points;
    const point = group[0];
    const position = [-point.y, point.x];
    if (g.items === 1 && group.length > 1) {
      // Pilha: um ícone com o número de atividades dentro
      const doneCount = group.filter(p => pointDone(p, found)).length;
      const allDone = doneCount === group.length;
      const key = point.mapIconKey || mapIconFor(point);
      const title = `${group.length} × ${pointCategory(point)} no mesmo lugar${doneCount ? ` · ${doneCount} concluídos` : ''}`;
      const icon = L.divIcon({
        className: `atlas-pin atlas-pile${allDone ? ' is-done' : ''}`,
        html: mapIconMarkup(key, allDone) + `<span class="atlas-pile-count">${doneCount && !allDone ? `${doneCount}/` : ''}${group.length}</span>`,
        iconSize: [32, 38],
        iconAnchor: [16, 37],
      });
      const marker = L.marker(position, { icon, title, riseOnHover: true }).addTo(markers);
      marker.getElement().setAttribute('aria-label', title);
      marker.on('click', () => showMapGroup(group, position, found));
      continue;
    }
    if (group.length > 1) {
      const title = `${group.length} pontos próximos`;
      const icon = L.divIcon({ className: 'marker-group atlas-group', html: String(group.length), iconSize: [36, 36] });
      const marker = L.marker(position, { icon, title }).addTo(markers);
      marker.getElement().setAttribute('aria-label', title);
      marker.on('click', () => {
        // Grupo pequeno ou já bem perto: deixa escolher na hora; grupo grande e longe: aproxima.
        if (group.length > 12 && zoom < 3) mapView.setView(position, Math.min(mapView.getMaxZoom(), zoom + 2));
        else showMapGroup(group, position, found);
      });
      continue;
    }
    const completed = pointDone(point, found);
    const title = `${pointLabel(point)} · ${pointCategory(point)}${completed ? (pointMark(point) ? ' · Já roubado' : ' · Concluído') : ''}`;
    const icon = L.divIcon({
      className: `atlas-pin${completed ? ' is-done' : ''}`,
      html: mapIconMarkup(point.mapIconKey || mapIconFor(point), completed) + (isFav(point) ? '<span class="atlas-fav">★</span>' : '') + ((mapProgress.notes || {})[point.id] ? '<span class="atlas-nota">✎</span>' : ''),
      iconSize: [32, 38],
      iconAnchor: [16, 37],
    });
    const marker = L.marker(position, { icon, title, riseOnHover: true }).addTo(markers);
    marker.getElement().setAttribute('aria-label', title);
    marker.on('click', () => {
      showPoint(point);
      mapView.panTo([-point.y, point.x]);
    });
  }
}

function openMapForEntry(entry) {
  setTab('map');
  if (!mapView) return;
  const term = entry.mapTerm ?? entry.title.replace(/^\d+\.\s*/, '');
  const linked = pinByGuide.get(entry.id) || pointsById.get(entry.pinId || entry.mapVehiclePinId);
  const wantedKinds = (entry.mapKinds || []).map(normalizedText);
  const category = [...$('mapCategory').options].find(option => option.value &&
    wantedKinds.some(kind => normalizedText(option.value) === kind || normalizedText(option.text).includes(kind)));
  $('mapQuery').value = linked?.name || term;
  $('mapCategory').value = category?.value || '';
  $('mapRegion').value = '';
  refreshMapResults();
  if (linked && matches.includes(linked)) locatePoint(linked);
}

const unmapped = document.createElement('details');
const mapLegend = document.createElement('details');
mapLegend.id = 'mapLegend';
mapLegend.className = 'atlas-legend';
mapLegend.hidden = true;
mapLegend.innerHTML = '<summary>Legenda dos ícones</summary><ul id="mapLegendItems"></ul>';
$('mapStatus').before(mapLegend);
unmapped.id = 'mapUnmapped';
unmapped.hidden = true;
unmapped.innerHTML = '<summary id="mapUnmappedLabel"></summary><div id="mapUnmappedList" class="map-list"></div>' +
  '<button id="mapUnmappedMore" type="button">Ver mais fichas</button>';
$('mapMore').after(unmapped);
installSiteDirectory();
$('mapUnmappedMore').onclick = () => { matchListLimit += 30; refreshMapResults(false); };

const pending = $('mapPending');
pending.parentElement.replaceChildren(pending, ' Ocultar concluídos');
pending.checked = true;
try { pending.checked = localStorage.getItem(MAP_HIDE_COMPLETED) !== 'false'; } catch { /* Keep default. */ }
pending.addEventListener('change', () => {
  try { localStorage.setItem(MAP_HIDE_COMPLETED, String(pending.checked)); } catch { /* Current session only. */ }
});
$('entries').addEventListener('change', event => {
  const id = event.target.dataset.done || event.target.dataset.step;
  const point = pinByGuide.get(id);
  const entry = point && guideByPin.get(point.id);
  if (!entry || entry.target || isDone(entry) || !mapProgress.found.includes(point.id)) return;
  mapProgress.found = mapProgress.found.filter(foundId => foundId !== point.id);
  saveMapProgress();
});
$('mapQuery').addEventListener('input', () => refreshMapResults());
$('mapFilterToggle').addEventListener('click', () => {
  const filters = $('mapFilters');
  filters.hidden = !filters.hidden;
  $('mapFilterToggle').setAttribute('aria-expanded', String(!filters.hidden));
});
for (const id of ['mapCategory', 'mapRegion', 'mapPending']) $(id).addEventListener('change', () => refreshMapResults());
$('mapAdd').onclick = () => { if (mapView) toggleAdding(!addingPoint); };
$('mapMore').onclick = () => { matchListLimit += 30; refreshMapResults(false); };
$('mapOnline').onclick = () => {
  if (window.LeonidaAndroid) window.LeonidaAndroid.openOnlineMap();
  else window.open('https://gtaafterdark.com/', '_blank', 'noopener,noreferrer');
};
document.addEventListener('click', event => {
  const action = event.target.closest('[data-map-entry], [data-open-ficha], [data-open-category]');
  if (!action) return;
  const { mapEntry, openFicha, openCategory } = action.dataset;
  if (openCategory) {
    browse('', '', openCategory);
    return;
  }
  const entry = DATA.entries.find(item => item.id === (mapEntry || openFicha));
  if (!entry) return;
  if (openFicha) showGuideEntry(entry);
  else openMapForEntry(entry);
});
setTab('map');
