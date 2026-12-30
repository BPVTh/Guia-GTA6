/* Organiza fichas para baterem com o que o jogo conta nos 100%:
   bancos (22), adversários de sinuca (7), minigolfe (3) e as 42 medalhas de ouro dos estandes de tiro. */
(function () {
  if (typeof DATA === 'undefined') return;
  const byId = new Map(DATA.entries.map((e) => [e.id, e]));
  const ligar = (e, pid) => {
    const p = typeof pointsById !== 'undefined' && pointsById.get(pid);
    if (!e || !p) return;
    const old = pinByGuide.get(e.id);
    if (old && typeof guideByPin !== 'undefined' && guideByPin.get(old.id) === e) guideByPin.delete(old.id);
    pinByGuide.set(e.id, p);
    if (typeof guideByPin !== 'undefined') guideByPin.set(pid, e);
    if (p.hood) { e.hood = p.hood; e.county = p.county || e.county; }
  };
  const passos = (e, lista) => { e.genericSteps = false; e.steps = lista.map((text, i) => ({ id: `o${i + 1}`, text })); };

  /* ---------- Bancos: 22 no jogo = 14 de caixa + 8 de cofre-forte ---------- */
  // O Fleeca de Ocean Beach de caixa estava ligado ao ponto do cofre-forte; os cofres de Ocean Beach não tinham ponto
  const fleecaOB = DATA.entries.find((e) => e.cat === 'Bancos' && e.title === 'Fleeca - Ocean Beach');
  ligar(fleecaOB, 'bank-015');
  ligar(byId.get('lpg-bank-vaults-cofre-forte-fleeca-ocean-beach'), 'bank-002');
  ligar(byId.get('lpg-bank-vaults-cofre-forte-lombank-ocean-beach-alta-seguranca'), 'bank-023');
  ligar(byId.get('lpg-bank-vaults-cofre-forte-lombank-ocean-beach-seguranca-media'), 'bank-024');
  ligar(byId.get('lpg-bank-vaults-cofre-forte-shorefront-ocean-beach'), 'bank-025');

  /* ---------- Lojas e oficinas da Edição Ultimate: são lugares, não coisas para concluir ---------- */
  for (const e of DATA.entries.filter((x) => x.cat === 'Edição Ultimate' && /^(Loja de roupas|Estúdio de tatuagem|Oficina|Sara.s Unisex Salon|Salão)/i.test(x.title))) {
    e.group = 'lugares';
  }

  /* ---------- Sinuca: só 7 mesas têm adversário (é o que conta no jogo) ---------- */
  for (const e of DATA.entries.filter((x) => x.cat === 'Sinuca')) {
    const lugar = e.title.replace(/^Sinuca — /, '');
    if (/opponent-pool/.test(e.id)) {
      e.title = `Adversário de sinuca — ${lugar}`;
      passos(e, [
        `Vá à mesa de sinuca do ${lugar} (ponto no mapa).`,
        'Fale com o adversário que fica junto da mesa e aceite a partida.',
        'Vença a partida. Conta 1 adversário vencido (o jogo pede 5 dos 7 para os 100%).',
      ]);
    } else {
      e.group = 'lugares';
      e.title = e.title.startsWith('Sinuca — ') ? `Mesa de sinuca — ${lugar}` : `Mesa de sinuca — ${e.title}`;
      passos(e, ['Mesa livre para jogar à vontade. Não tem adversário fixo e não conta para os 100%.']);
    }
  }

  /* ---------- Minigolfe: os 3 lugares contam (o jogo pede 2) ---------- */
  for (const e of DATA.entries.filter((x) => x.cat === 'Golfe' && /minigolfe/i.test(x.title))) {
    e.group = 'completar';
    passos(e, [
      'Vá ao minigolfe (ponto no mapa) e fale com o balcão para começar.',
      'Jogue o percurso até o fim. Conta 1 local de minigolfe jogado (o jogo pede 2 dos 3).',
    ]);
  }

  /* ---------- Estandes de tiro: 12 provas, uma ficha por nível (42 ouros) ---------- */
  const GRIFFIN = ['Iniciante', 'Intermediário', 'Avançado'];
  const RODGERS = ['Nível 1', 'Nível 2', 'Nível 3', 'Nível 4'];
  const PROVAS = [];
  let ordem = 0;
  for (const e of DATA.entries.filter((x) => x.cat === 'Estandes de tiro').slice()) {
    const m = /^(.*) \((Griffin|Rancho Rodgers)\)$/.exec(e.title);
    if (!m) { // a recepção dos estandes e o Free Fire: lugar, não prova
      e.group = 'lugares';
      passos(e, /Free Fire/i.test(e.title)
        ? ['Treino livre com as armas. Não dá medalha e não conta para os 100%.']
        : ['Recepção do estande: compre o passe (US$ 5, uma vez) com o atendente para liberar as 6 provas.', 'Cada prova tem medalha de bronze, prata e ouro em cada nível; só o ouro conta para os 100% e para o troféu The Shootist.']);
      continue;
    }
    const [, nome, onde] = m;
    const niveis = onde === 'Griffin' ? GRIFFIN : RODGERS;
    const prova = `${nome} (${onde})`;
    e.target = niveis.length;
    e.provaDe = true;
    passos(e, [
      `Compre o passe do ${onde === 'Griffin' ? 'Estande de Tiro Griffin' : 'Rancho e Estande de Tiro Rodgers'} (US$ 5, uma vez) e escolha a prova ${nome}.`,
      `Tem ${niveis.length} níveis (${niveis.join(', ')}). Tire ouro em cada um: cada ouro conta para os 42 dos 100% e do troféu The Shootist.`,
      onde === 'Griffin' ? 'Em Griffin a prova é um percurso: ande e atire nos alvos o mais rápido possível.' : 'No Rodgers você fica parado e faz pontos: acertos seguidos sobem o multiplicador.',
      'Marque cada nível na Lista (Estandes de tiro). Este contador sobe sozinho.',
    ]);
    const pin = pinByGuide.get(e.id);
    niveis.forEach((nv, i) => {
      const t = Object.assign({}, e, {
        id: `${e.id}-ouro-${i + 1}`, title: `${prova} — ouro no ${nv}`, target: 0, provaDe: false,
        wreck: prova, wreckOrder: ordem, wreckLabel: 'provas', relatedPoints: [], encounterLocations: [],
        searchAlias: `${prova} ${nv} ouro medalha estande tiro`, order: (e.order || 0) + (i + 1) / 100,
      });
      passos(t, [
        `No ${onde === 'Griffin' ? 'Estande de Tiro Griffin' : 'Rancho Rodgers'}, comece a prova ${nome} no nível ${nv}.`,
        'Termine com medalha de ouro. Bronze e prata não contam.',
      ]);
      DATA.entries.splice(DATA.entries.indexOf(e) + 1 + i, 0, t);
      byId.set(t.id, t);
      if (pin) pinByGuide.set(t.id, pin);
      PROVAS.push([e.id, t.id]);
    });
    ordem++;
    // Progresso antigo: quem marcou a prova inteira fica com todos os níveis marcados
    try {
      if (state[e.id]?.done && !(state[e.id]?.count > 0)) for (let i = 1; i <= niveis.length; i++) state[`${e.id}-ouro-${i}`] = { ...state[`${e.id}-ouro-${i}`], done: true };
    } catch (_) { /* sem progresso salvo */ }
  }
  window.LEONIDA_PROVAS = PROVAS;

  /* ---------- Lista: coleções grandes agrupadas por tipo, não por bairro ---------- */
  // Veículos e armas pela classe, animais pela aba do jogo, caça por espécie, WAiNK por tipo de lugar
  const ANIMAL_TAB = { 'Hunting Animals': 'Animais de caça', Mammals: 'Mamíferos', 'Cats & Dogs': 'Cães e gatos', 'Reptiles & Amphibians': 'Répteis e anfíbios', 'Aquatic Animals': 'Animais aquáticos', Birds: 'Aves', Fish: 'Peixes', Other: 'Outros', 'Snapmatic extra': 'Extra do Snapmatic' };
  const WAINK = [
    [/peewees/i, 'Peewees'],
    [/sem descarga|no flusher/i, 'Sem Descarga'],
    [/carca[cç]a|destro[cç]os|carenagem|motor do c0|naufr[aá]gio|acidente|embarca[cç][aã]o|hovercraft/i, 'Destroços e carcaças'],
    [/est[aá]dio|arena|anfiteatro/i, 'Estádios e arenas'],
    [/farol|torre|radar|observat[oó]rio|perisc[oó]pio|roda-gigante|sky ride|olho do cais/i, 'Faróis, torres e mirantes altos'],
    [/est[aá]tua|escultura|monumento|memorial|colosso|gigante|mascote|totem|topi[aá]ria|t-rex|herbie|peru|whale|golias|matriarca|biga|netuno|isca|[uú]bere|mostru[aá]rio|letreiro|placa|outdoor|chafariz|entrada triunfal|princess/i, 'Estátuas, monumentos e placas'],
    [/casa|resid[eê]ncia|moradia|chal[eé]|cabana|pr[eé]dio|propriedade|curral|assembleia/i, 'Casas e construções'],
  ];
  const classe = (e) => (e.facts || {}).Classe || (e.facts || {}).Tipo || 'Outros';
  const REGRA = {
    'Veículos de destaque': classe, 'Veículos': classe, 'Lista de desejos do Randy': classe, 'Ache carros para o Wyman': classe,
    'Armas comuns': classe, 'Armas únicas': classe,
    'Animais comuns': (e) => ANIMAL_TAB[e.animalTab] || 'Outros', 'Animais raros e especiais': (e) => ANIMAL_TAB[e.animalTab] || 'Outros',
    'Caça': (e) => String(e.title).replace(/ notável.*$/i, '').replace(/ · .*$/, '').trim(),
    'WAiNK': (e) => (WAINK.find(([re]) => re.test(e.title)) || [, 'Natureza e outros lugares'])[1],
  };
  for (const [cat, f] of Object.entries(REGRA)) {
    const l = DATA.entries.filter((e) => e.cat === cat);
    if (l.length <= 12) continue;
    const nomes = [...new Set(l.map(f))].sort((a, b) => (a === 'Outros') - (b === 'Outros') || a.localeCompare(b, 'pt-BR'));
    if (nomes.length < 2) continue;
    for (const e of l) { e.wreck = f(e); e.wreckOrder = nomes.indexOf(e.wreck); e.wreckLabel = 'tipos'; }
  }

  /* ---------- Relógios de luxo: a versão (cor) no nome, em vez de “1 de 4” ---------- */
  // Fonte das cores: lista dos 34 relógios do Beebom (dez/2026). Onde a fonte não traz aquele lugar, fica “cor não confirmada”.
  const RELOGIO = {
    'gta-poi-zhtjz7sx': ['Novak Laurent Argonaut', 'Platina e safira', 'Catalan Key'],
    'gta-poi-nrg3ztev': ['Novak Laurent Argonaut', 'Ouro rosé e azul', 'Rockridge'],
    'gta-poi-b8tszreg': ['Novak Laurent Argonaut', 'Platina e diamante', 'Lado Sul'],
    'gta-poi-m207jjja': ['Novak Laurent Argonaut', 'Aço e cinza', 'Capri'],
    'gta-poi-bmh8abta': ['Novak Laurent Haute Grandeur', 'Ouro amarelo e branco opalino', 'Little Cuba'],
    'gta-poi-vv0gveg2': ['Novak Laurent Haute Grandeur', '', 'Tequesta'],
    'gta-poi-jybd973z': ['Novak Laurent Haute Grandeur', 'Platina e verde laqueado', 'Ocean Beach'],
    'gta-poi-hvbgp0ez': ['Novak Laurent Haute Grandeur', 'Platina e azul laqueado', 'Millport'],
    'gta-poi-k9kpva4j': ['Crowex Ambassador', 'Ouro rosé e pedra turquesa', 'Port Vice City'],
    'gta-poi-nm6nvf07': ['Crowex Ambassador', 'Dourado e branco', 'Little Cuba'],
    'gta-poi-ggjfdvqa': ['Crowex Ambassador', 'Dourado e diamante', 'Vespucci Island'],
    'gta-poi-awnfm76z': ['Crowex Ambassador', 'Platina e diamante', 'Capri'],
    'gta-poi-fcy0zg2w': ['B&G Ark Royal Ashore', 'Ouro branco e pavê de safiras', 'Balsero'],
    'gta-poi-kq5yyzg4': ['B&G Ark Royal Ashore', 'Ouro rosé e azul', 'Lado Sul'],
    'gta-poi-rc6kv513': ['B&G Ark Royal Ashore', '', 'Dalton Island'],
    'gta-poi-q9qwfq2v': ['B&G Ark Royal Ashore', '', 'Washington Beach'],
    'gta-poi-y9e5jqhv': ['B&G Ark Royal Ashore', 'Cerâmica preta', 'VCIA Terminals'],
    'gta-poi-ezjx9da3': ['B&G Ark Royal Ashore', 'Ouro branco e pavê de esmeraldas', 'Capri'],
    'gta-poi-vvz5s1zr': ['B&G Ark Royal Ashore', 'Aço azul', 'Belpoint'],
    'gta-poi-kcppb1df': ['B&G Ark Royal Ashore', 'Ouro rosé e preto', 'Areias Poentes'],
    'gta-poi-s95sg1nt': ['B&G Ark Royal Ashore Chrono', 'Ouro rosé e azul', 'Vespucci Island'],
    'gta-poi-dcr0xpd5': ['B&G Ark Royal Ashore Chrono', 'Platina e azul', 'Capri'],
    'gta-poi-vm40jsr3': ['B&G Ark Royal Quantum', 'Titânio e azul', 'Leaf Links'],
    'gta-poi-d2p1rm0c': ['B&G Ark Royal Quantum', 'Titânio e preto', 'Watson Bay'],
    'gta-poi-k2e5qvax': ['B&G Ark Royal Quantum', 'Titânio e cinza', 'Key Lento'],
    'gta-poi-by85va6n': ['B&G Ark Royal Quantum', '', 'Capri'],
    'gta-poi-mv2nay4h': ['B&G Ark Royal Quantum', '', 'Capri'],
    'gta-poi-xhm8d92y': ['B&G Ark Royal Quantum', '', 'Ambrosia'],
  };
  const modelos = [...new Set(DATA.entries.filter((e) => e.cat === 'Relógios de luxo').map((e) => (RELOGIO[e.id] || [e.title.replace(/\s*["'“].*$/, '')])[0]))].sort();
  for (const e of DATA.entries.filter((x) => x.cat === 'Relógios de luxo')) {
    const r = RELOGIO[e.id];
    const modelo = r ? r[0] : e.title.replace(/\s*["'“].*$/, '').trim();
    if (r) {
      const [, cor, lugar] = r;
      e.title = cor ? `${modelo} — ${cor} (${lugar})` : `${modelo} — ${lugar} (cor não confirmada)`;
      e.searchAlias = `${e.searchAlias || ''} ${modelo} ${cor} ${lugar}`;
    }
    // Na Lista, os relógios ficam agrupados por modelo, com as versões dentro
    e.wreck = modelo;
    e.wreckOrder = modelos.indexOf(modelo);
    e.wreckLabel = 'modelos';
  }

  // No mapa, o ponto da prova mostra os níveis para marcar ali mesmo
  if (typeof showPoint === 'function') {
    const prevShow = showPoint;
    window.showPoint = showPoint = function (point) {
      const r = prevShow.apply(this, arguments);
      try {
        const prova = point && typeof guideByPin !== 'undefined' && guideByPin.get(point.id);
        const btn = document.getElementById('pointFound');
        document.getElementById('provaNiveis')?.remove();
        const tick = document.getElementById('pointTick');
        if (btn) btn.hidden = false;
        if (tick) tick.hidden = false;
        if (!prova || !prova.provaDe) return r;
        const niveis = PROVAS.filter(([p]) => p === prova.id).map(([, t]) => byId.get(t)).filter(Boolean);
        if (btn) btn.hidden = true;
        if (tick) tick.hidden = true;
        const box = document.createElement('div');
        box.id = 'provaNiveis';
        box.className = 'v3-prova-niveis';
        box.innerHTML = `<p class="pd-note">Marque cada ouro que você já tirou:</p>` + niveis.map((t) => {
          const f = isDone(t);
          return `<div class="v3-row${f ? ' is-done' : ''}" data-v3-row="${esc(t.id)}"><button type="button" class="v3-check${f ? ' on' : ''}" data-v3-check="${esc(t.id)}" aria-label="Marcar ${esc(t.title)}">${f ? '✓' : ''}</button><span class="v3-open"><b>${esc(t.title.replace(/^.* — /, ''))}</b></span></div>`;
        }).join('');
        (btn?.parentElement || document.getElementById('mapDetail'))?.insertAdjacentElement('afterend', box);
      } catch (_) { /* mapa ainda não montado */ }
      return r;
    };
  }
}());
