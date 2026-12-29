/* Contadores automáticos
   Fichas com contador (ex.: “Corridas únicas 0/40”, as metas dos 100%, os conjuntos de cartas e do Ahol)
   passam a contar sozinhas o que você marca nas fichas de cada item. Assim não precisa marcar duas vezes.
   O que você digitar à mão no contador continua valendo: o número mostrado é o maior entre o seu e o automático. */
(function () {
  if (typeof DATA === 'undefined' || typeof state === 'undefined') return;
  const byId = new Map(DATA.entries.map((e) => [e.id, e]));
  const daCat = (...cats) => () => DATA.entries.filter((e) => cats.includes(e.cat) && !(e.target > 0));
  const titulo = (re) => (l) => l.filter((e) => re.test(e.title || ''));
  const sem = (re) => (l) => l.filter((e) => !re.test(e.title || ''));
  const pipe = (fonte, ...fs) => () => fs.reduce((l, f) => f(l), fonte());
  const SEGUNDA = new Set(); // segunda ficha de uma carta repetida: não conta duas vezes
  const feitos = (l) => l.filter((e) => isDone(e) && !SEGUNDA.has(e.id)).length;
  // Conjuntos: conta quantos grupos estão completos
  const conjuntos = (grupos) => () => grupos().filter((l) => l.length && l.every(isDone)).length;

  const corridas = pipe(daCat('Corridas'), sem(/Introdução/i));
  const animais = daCat('Animais raros e especiais', 'Animais comuns', 'Animais lendários', 'Aves', 'Animais aquáticos', 'Peixes');
  const acro = (re) => pipe(daCat('Acrobacias aéreas'), titulo(re));
  const cartas = (prefixo) => pipe(daCat('Cartas colecionáveis'), titulo(new RegExp(`^${prefixo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}:`)));
  const ahol = (tipo) => pipe(daCat('Arte de rua do Ahol'), titulo(new RegExp(`- ${tipo} ·`)));
  const kenton = () => { const m = new Map(); for (const e of DATA.entries) if (e.cat === 'Tesouros do Kenton' && e.wreck) (m.get(e.wreck) || m.set(e.wreck, []).get(e.wreck)).push(e); return [...m.values()]; };
  const playlists = () => [titulo(/^The Sniper of La Perle/)(daCat('Playlists exclusivas')()), titulo(/^Rádio The Vault/)(daCat('Playlists exclusivas')())];

  const CARTAS = {
    e0195: 'Vice City Flamingos', e0196: 'Vice City Narcos', e0197: 'Vice City Manatees', e0198: 'Vice City Club de Fútbol',
    e0199: 'Liberty City Swingers', e0200: 'Liberty City Penetrators', e0201: 'Liberty City Wrath', e0202: 'Los Santos Corkers',
    e0203: 'Los Santos Panic', e0204: 'Los Santos Pounders', e0205: 'Luta de quintal', e0206: "America's Next Top Hooker",
    e0207: 'Artistas do Delights', e0208: 'Dançarinas do Jack of Hearts', e0209: 'Dançarinas da NINE1NINE', e0210: 'Lendas do Ratface',
    e0211: 'DireitAsa', e0212: 'Universo da ED Comics',
  };
  const AHOL = {
    e0218: 'Colchões', e0219: 'Pneus', e0220: 'Aros', e0221: 'Geladeiras', e0222: 'Poltronas', e0223: 'TVs',
    e0224: 'Recipientes', e0225: 'Cones', e0226: 'Baldes', e0227: 'Paletes', e0228: 'Cadeiras',
  };

  // id da ficha-contador → função que devolve o número contado
  const CONTA = {
    // Corridas e esportes
    e0484: () => feitos(corridas()), e0181: () => feitos(corridas()),
    e0485: () => feitos(daCat('Desafios de corrida')()),
    e0187: () => feitos(daCat('Corridas de drone')()),
    e0186: () => feitos(daCat('Cestas de basquete')()),
    e0183: () => feitos(daCat('Videogames do jogo')()),
    e0189: () => feitos(daCat('Desafios')()),
    // Acrobacias
    e0480: () => feitos(daCat('Saltos acrobáticos')()),
    e0481: () => feitos(acro(/^(?!Voos de faca:)/)()),
    e0482: () => feitos(acro(/^Voos de faca:/)()),
    e0483: () => feitos(daCat('Base jumps')()),
    // Mergulho
    e0175: () => feitos(daCat('Descobertas subaquáticas')()),
    e0172: conjuntos(kenton),
    // Crime
    e0162: () => feitos(pipe(daCat('Operações criminosas'), sem(/como confirmar/i))()),
    e0164: () => feitos(daCat('Empréstimos rápidos')()),
    e0165: () => feitos(daCat('Roubos rápidos')()),
    e0166: () => feitos(daCat('Lojas de conveniência', 'Lojas de bebidas', 'Fast food')()),
    e0170: () => feitos(daCat('Cofres-fortes bancários')()),
    // Coleções
    e0174: () => feitos(daCat('WAiNK')()),
    e0178: () => feitos(daCat('Flamingos de cocaína')()),
    e0173: () => Object.keys(CARTAS).filter((id) => byId.get(id) && isDone(byId.get(id))).length,
    e0179: conjuntos(playlists),
    e0536: () => feitos(titulo(/^The Sniper of La Perle/)(daCat('Playlists exclusivas')())),
    // Meditações: cada lugar vale as sessões dele (Jason + Lucia = 2)
    e0177: () => DATA.entries.filter((e) => e.cat === 'Meditação' && isDone(e)).reduce((n, e) => n + (e.sessoes || 1), 0),
    e0176: () => feitos(daCat('Revistas', 'Livros e revistas')()),
    // Animais e caça
    e0477: () => feitos(daCat('Peixes')()),
    e0478: () => feitos(animais()), e0193: () => feitos(animais()),
    e0190: () => feitos(daCat('Listas de alvos do Bret')()),
    // Veículos
    e0337: () => feitos(daCat('Lista de desejos do Randy')()),
  };
  // Estandes de tiro: cada prova conta os seus níveis; as metas contam os 42 ouros
  const ouros = () => (window.LEONIDA_PROVAS || []).map(([, t]) => byId.get(t)).filter(Boolean);
  for (const [prova, t] of window.LEONIDA_PROVAS || []) if (!CONTA[prova]) CONTA[prova] = () => feitos(ouros().filter((x) => x.id.startsWith(`${prova}-ouro-`)));
  CONTA.e0486 = () => feitos(ouros());
  CONTA.e0182 = () => feitos(ouros());
  // Sinuca: só as mesas com adversário; minigolfe; bancos (caixa + cofre-forte); armas; história
  const adversarios = () => DATA.entries.filter((e) => e.cat === 'Sinuca' && /opponent-pool/.test(e.id));
  CONTA.e0488 = () => feitos(adversarios());
  CONTA.e0184 = () => feitos(adversarios());
  CONTA.e0185 = () => feitos(DATA.entries.filter((e) => e.cat === 'Golfe' && e.group === 'completar'));
  CONTA.e0163 = () => feitos(daCat('Bancos', 'Cofres-fortes bancários')());
  CONTA.e0192 = () => feitos(daCat('Armas comuns')());
  CONTA.e0160 = () => (byId.get('e0093') && isDone(byId.get('e0093')) ? 1 : 0);
  for (const [id, p] of Object.entries(CARTAS)) CONTA[id] = () => feitos(cartas(p)());
  for (const [id, t] of Object.entries(AHOL)) CONTA[id] = () => feitos(ahol(t)());
  for (const id of Object.keys(CONTA)) if (!(byId.get(id)?.target > 0)) delete CONTA[id];
  window.LEONIDA_CONTA = CONTA;

  // Ordem importa: os conjuntos de cartas contam antes de “Conjuntos de cartas”
  const ORDEM = Object.keys(CONTA).sort((a, b) => (a === 'e0173') - (b === 'e0173') || (a === 'e0179') - (b === 'e0179'));
  const ultimo = {};
  function atualizar() {
    for (const id of ORDEM) {
      const e = byId.get(id);
      const s = state[id] || {};
      let manual = Number(s.manual || 0);
      const atual = Number(s.count || 0);
      // Mudou à mão (campo do contador, ou marcar/desmarcar a ficha): vira o valor manual
      if (id in ultimo ? atual !== ultimo[id] : atual > 0 && !('manual' in s)) manual = atual;
      const auto = Math.min(e.target, Number(CONTA[id]()) || 0);
      const n = Math.min(e.target, Math.max(auto, manual));
      state[id] = { ...s, manual, count: n };
      ultimo[id] = n;
    }
  }

  // A mesma coisa em duas fichas (mesma carta em dois lugares, o mesmo evento listado em duas categorias):
  // marcar uma marca a outra
  const GEMEAS = [['x-ee-pennywise', 'g6io-event-palhaco-no-elevador']];
  for (const base of ['Artistas do Delights: Vicki (Padrão)', 'Vice City Narcos: Bryson Powers (Padrão)', 'Los Santos Corkers: Victor Maravilla (Padrão)', "America's Next Top Hooker: Crystal (Padrão)"]) {
    const par = DATA.entries.filter((e) => e.cat === 'Cartas colecionáveis' && e.title.startsWith(base));
    if (par.length !== 2) continue;
    GEMEAS.push(par.map((e) => e.id));
    SEGUNDA.add(par[1].id);
    par.forEach((e, i) => {
      e.title = `${base} — lugar ${i + 1} de 2`;
      const outra = par[1 - i];
      e.steps = [...(e.steps || []).filter((x) => x.id !== 'gm1'), { id: 'gm1', text: `É a mesma carta que aparece em outro lugar (${outra.hood || outra.where || 'outra ficha'}). Pegar em um dos dois basta; marcar aqui marca a outra também.` }];
    });
  }
  const gemea = new Map();
  for (const [a, b] of GEMEAS) if (byId.has(a) && byId.has(b)) { gemea.set(a, b); gemea.set(b, a); }
  if (typeof setGuideDone === 'function') {
    const prevSet = setGuideDone;
    window.setGuideDone = setGuideDone = function (entry, done) {
      const r = prevSet.apply(this, arguments);
      const g = entry && byId.get(gemea.get(entry.id));
      if (g && isDone(g) !== Boolean(done)) prevSet.call(this, g, done);
      return r;
    };
  }

  // Marcações feitas por qualquer caminho (inclusive a caixa da ficha): a gêmea acompanha
  const antes = new Map([...gemea.keys()].map((id) => [id, isDone(byId.get(id))]));
  function sincronizarGemeas() {
    for (const [a, b] of gemea) {
      const ea = byId.get(a), eb = byId.get(b), da = isDone(ea);
      if (da !== antes.get(a) && isDone(eb) !== da) state[b] = { ...state[b], done: da };
    }
    for (const id of gemea.keys()) antes.set(id, isDone(byId.get(id)));
  }
  const prev = save;
  window.save = save = function () { sincronizarGemeas(); atualizar(); return prev.apply(this, arguments); };
  atualizar();
  prev();

  // Na ficha: avisa que o contador anda sozinho
  if (typeof card === 'function') {
    const prevCard = card;
    window.card = card = function (e) {
      const html = prevCard.apply(this, arguments);
      if (!e || !CONTA[e.id]) return html;
      const nota = '<p class="v3-auto-conta">Conta sozinho: sobe quando você marca as fichas de cada item, em qualquer tela.</p>';
      return html.replace(/(<div class="counter">)/, `${nota}$1`);
    };
  }
}());
