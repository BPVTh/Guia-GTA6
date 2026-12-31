/* Guia de Leonida — o que pode ser marcado em cada lugar.
   '' (vazio) = atividade normal: marcar concluído.
   'local'    = lugar fixo (posto, recarga elétrica, Pay 'n' Spray, bar, boate, loja de serviço…): não tem o que concluir.
   'roubo'    = lugar que pode ser roubado e continua lá (conveniência, bebidas, lanchonete, penhor, caixa eletrônico):
                marca só “Já roubado”, com ✓ no ícone, e nunca some do mapa.
   'unico'    = roubo que basta fazer uma vez (joalheria, banco, financeira): “Roubo concluído”, com ✓, e continua no mapa. */
(function () {
  const PENHOR = /pawn|penhor|empe[nñ]o|casa de empe/i;
  const LANCHE = /burger shot|cluckin|pollo diablo|taco bomb|peewee|marbles|chacey|lucky plucker|bite house|up-n-atom|pizza this/i;
  const ROUBO_CAT = new Set(['Caixas eletrônicos', 'Lojas de conveniência', 'Lojas de bebidas', 'Fast food']);
  const UNICO_CAT = new Set(['Bancos', 'Empréstimos rápidos', 'Cofres-fortes bancários']);
  // 'clothing' sem ficha: loja ou lugar onde se compra a roupa. As peças únicas encontradas no mundo têm ficha
  // (Roupas e acessórios encontrados, Perdíveis) e continuam marcáveis.
  const LOCAL_KIND = new Set(['equipment', 'mailbox', 'shop', 'food', 'transport', 'civic', 'building', 'safehouse', 'leisure', 'clothing']);
  // Como no mapa do Jean Ropke: locais e itens que reaparecem não têm o que concluir. Valem para pontos sem ficha;
  // com ficha (arma da coleção, peixe, animal…), quem decide é a ficha.
  // fliperamas e mesas de sinuca dão para marcar: há desafios de vencer cada um
  const LOCAL_TYPE = new Set(['Mini golf', 'Car Dealership', 'Car Meet', 'Clothing Souvenir', 'Clothing Sportswear',
    'Armor Spawn', 'Vice City Portal', 'Fishing spot', 'Hunting']); // arma do mapa (casa do Gun Nut, esconderijos…) dá para marcar como visitada

  function marcaEntrada(e) {
    if (!e) return '';
    const cat = e.cat || '', nome = `${e.title || ''} ${e.nameEN || ''}`;
    if (ROUBO_CAT.has(cat)) return 'roubo';
    if (UNICO_CAT.has(cat)) return 'unico';
    if (cat === 'Roubos rápidos') return PENHOR.test(nome) ? 'roubo' : 'unico';
    if (cat === 'Receptadores') return PENHOR.test(nome) ? 'roubo' : 'local';
    if (e.group === 'lugares') return 'local';
    return '';
  }

  function marcaPonto(p) {
    if (!p || String(p.id).startsWith('personal-')) return '';
    const e = typeof guideByPin !== 'undefined' ? guideByPin.get(p.id) : null;
    if (e) return marcaEntrada(e);
    const k = p.kind, nome = `${p.name || ''} ${p.namePT || ''}`;
    if (k === 'towatm' || /^ATM( ?:|$| \()/.test(p.name || '')) return 'roubo';
    if (k === 'food' && LANCHE.test(nome)) return 'roubo';
    if (k === 'store') return 'roubo';
    if (k === 'smash') return PENHOR.test(nome) ? 'roubo' : 'unico';
    if (k === 'bank' || k === 'payday') return 'unico';
    if (k === 'fence') return PENHOR.test(nome) ? 'roubo' : 'local';
    if (LOCAL_KIND.has(k) || LOCAL_TYPE.has(p.type)) return 'local';
    return '';
  }

  window.leonidaMarcaEntrada = marcaEntrada;
  window.leonidaMarcaPonto = marcaPonto;

  // Fichas do checklist: lugar fixo sem caixa de concluir; roubos com “Já roubado”.
  const prevCard = card;
  window.card = card = function (e) {
    let html = prevCard(e);
    const m = marcaEntrada(e);
    if (!m) return html;
    if (m === 'local') {
      return html.replace(/<input type="checkbox" aria-label="Concluir[^>]*>/, '')
        .replace(/^<article class="card done/, '<article class="card')
        .replace('<div class="tags">', '<div class="tags"><span class="tag">Lugar fixo · nada a concluir</span>');
    }
    html = html.replace(/<div class="v2-seenrow">[\s\S]*?<\/div>/, '').replace(/^<article class="card v2-card-seen/, '<article class="card');
    const feito = isDone(e);
    const txt = m === 'roubo' ? (feito ? '✓ Já roubado' : 'Ainda não roubado') : (feito ? '✓ Roubo concluído' : 'Roubo pendente');
    return html.replace(/aria-label="Concluir ([^"]*)"/, (_, t) => `aria-label="Marcar ${t} como roubado"`)
      .replace('<div class="tags">', `<div class="tags"><span class="tag ${feito ? 'cyan' : ''}">${txt}</span>`);
  };

  // Limpa marcações antigas de “concluído” em lugares fixos (posto, recarga, bares…).
  function limpar() {
    let mudouFicha = false, mudouMapa = false;
    try {
      for (const e of DATA.entries) {
        if (marcaEntrada(e) === 'local' && state[e.id]?.done) { state[e.id] = { ...state[e.id], done: false }; mudouFicha = true; }
      }
      if (typeof mapProgress !== 'undefined' && typeof pointsById !== 'undefined') {
        const antes = mapProgress.found.length;
        mapProgress.found = mapProgress.found.filter((id) => { const p = pointsById.get(id); return !p || marcaPonto(p) !== 'local'; });
        mudouMapa = mapProgress.found.length !== antes;
      }
      if (mudouFicha) save();
      if (mudouMapa) saveMapProgress();
      if ((mudouFicha || mudouMapa) && typeof refreshMapResults === 'function') refreshMapResults(false);
    } catch (_) { /* segue sem limpar */ }
  }
  if (document.readyState === 'complete') limpar(); else window.addEventListener('load', limpar);
})();
