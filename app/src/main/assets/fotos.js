/* Guia de Leonida — fotos do local nas fichas (quando há internet) e mensagens em garrafas organizadas. */
(function () {
  const DATA_ = typeof DATA !== 'undefined' ? DATA : null;
  const PINS = (window.LEONIDA_CARTOGRAPHY && window.LEONIDA_CARTOGRAPHY.pins) || [];
  const pinById = new Map(PINS.map((p) => [p.id, p]));
  const byId = new Map((DATA_?.entries || []).map((e) => [e.id, e]));

  /* Mensagens em garrafas: fichas (extras.js) e pontos (manifest.js) já trazem a rota e o texto; aqui só a ligação ficha ↔ ponto */
  for (let i = 1; i <= 6; i++) {
    const e = byId.get(`x-garrafa-${i}`), p = e && pinById.get(e.pinId);
    if (!p) continue;
    if (typeof pinByGuide !== 'undefined') pinByGuide.set(e.id, p);
    if (typeof guideByPin !== 'undefined') guideByPin.set(p.id, e);
  }

  /* Foto do local na ficha: usa a foto do ponto do mapa quando a ficha tem ponto exato (até 3). Só carrega com internet. */
  const okShot = (p) => p && window.pointShots && window.pointShots(p).length;
  const url = (p) => window.pointShots(p)[0];
  const esc_ = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function fotosDe(e) {
    if (e.group === 'dicas' || e.group === 'lugares' || e.vehiclePhoto) return [];
    let pins = [];
    try {
      const r = window.leonidaResolvePins ? window.leonidaResolvePins(e) : null;
      if (r && r.exact) pins = r.pins;
    } catch (_) { pins = []; }
    return pins.filter(okShot).filter((p) => p.kind !== 'vehicle').slice(0, 3);
  }
  window.leonidaFotosDe = fotosDe;
  if (typeof stepHTML === 'function') {
    const prev = stepHTML;
    stepHTML = function (e) {
      const html = prev(e);
      const fs = fotosDe(e);
      if (!fs.length) return html;
      const figs = fs.flatMap((p) => window.pointShots(p).map((u) => [p, u])).map(([p, u]) => `<figure class="pd-photo pd-shot v3-fotoficha"><img src="${esc_(u)}" alt="Foto do local" loading="lazy" decoding="async" width="320" height="180" onerror="this.closest('figure').classList.add('pd-shot-off')">${fs.length > 1 ? `<figcaption>${esc_(p.name)}</figcaption>` : ''}</figure>`).join('');
      return `<div class="v3-fotos">${figs}<p class="v3-fotos-nota">Foto do local (precisa de internet para aparecer).</p></div>${html}`;
    };
  }
}());

/* Cartas: as ligações ficha → ponto ficam em cartas.js (conferidas com os dados do jogo).
   Aqui só o bairro: depois dos ajustes de bairro, a ficha usa o bairro do ponto e não mostra aviso de conflito. */
(function () {
  const M = window.LEONIDA_CARTAS_MAPA;
  if (!M || typeof DATA === 'undefined' || typeof pointsById === 'undefined') return;
  const byId = new Map(DATA.entries.map((e) => [e.id, e]));
  const fixar = () => {
    for (const [id, pid] of Object.entries(M.LINK)) {
      const e = byId.get(id), p = pointsById.get(pid);
      if (!e || !p || !p.hood || e.cat !== 'Cartas colecionáveis') continue;
      e.pinId = pid; delete e.relatedPoints;
      e.where = p.hood; e.hood = p.hood; e.county = p.county || e.county;
      if (window.LEONIDA_LOC_AVISO) window.LEONIDA_LOC_AVISO.delete(id);
    }
    try { if (typeof render === 'function') render(); } catch (_) { /* segue */ }
  };
  if (document.readyState === 'complete') setTimeout(fixar); else window.addEventListener('load', () => setTimeout(fixar));
}());

/* Busca do mapa também acha pelo texto em português do ponto, pelo bairro e pela ficha ligada (depois das correções acima) */
(function () {
  if (typeof pins === 'undefined' || typeof normalizedText !== 'function') return;
  for (const p of pins) {
    const e = typeof guideByPin !== 'undefined' && guideByPin.get(p.id);
    p.searchText = normalizedText([p.searchText || '', p.name, p.descPT, p.hood, p.county, e && e.title, e && e.mapAlias].filter(Boolean).join(' '));
  }
}());

/* Encontros aleatórios que acontecem em vários lugares não têm ponto no mapa: a ficha diz isso, em vez de mandar procurar */
(function () {
  if (typeof DATA === 'undefined' || !window.leonidaResolvePins) return;
  const fixar = () => {
    for (const e of DATA.entries) {
      if (!/^(Eventos aleatórios|Estranhos e Malucos)$/.test(e.cat || '')) continue;
      let r = null;
      try { r = window.leonidaResolvePins(e); } catch (_) { r = null; }
      if (r && r.pins.length && r.exact) continue;
      const antes = String(e.where || '');
      e.noMap = true;
      e.where = 'Sem ponto fixo: acontece em vários lugares do mapa, ao acaso' +
        (antes && !/marcad|indicad|assinalad|catalogad|relatad/i.test(antes) ? ` (já visto em: ${antes})` : '');
    }
    try { if (typeof render === 'function') render(); } catch (_) { /* segue */ }
  };
  if (document.readyState === 'complete') setTimeout(fixar, 30); else window.addEventListener('load', () => setTimeout(fixar, 30));
}());
