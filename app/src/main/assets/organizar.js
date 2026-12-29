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

  // No mapa, o ponto da prova mostra os níveis para marcar ali mesmo
  if (typeof showPoint === 'function') {
    const prevShow = showPoint;
    window.showPoint = showPoint = function (point) {
      const r = prevShow.apply(this, arguments);
      try {
        const prova = point && typeof guideByPin !== 'undefined' && guideByPin.get(point.id);
        const btn = document.getElementById('pointFound');
        document.getElementById('provaNiveis')?.remove();
        if (btn) btn.hidden = false;
        if (!prova || !prova.provaDe) return r;
        const niveis = PROVAS.filter(([p]) => p === prova.id).map(([, t]) => byId.get(t)).filter(Boolean);
        if (btn) btn.hidden = true;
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
