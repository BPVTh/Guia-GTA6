/* Guia de Leonida — triangulação ficha × ponto do mapa.
   O bairro de cada ponto vem da posição dele no mapa (regioes.js). Aqui a ficha passa a usar o bairro do seu ponto,
   o texto “onde fica” que era só um nome de bairro errado é corrigido, e os casos em que o texto detalhado cita outro
   lugar ganham um aviso na ficha. */
(function () {
  const R = window.LEONIDA_REGIOES || {};
  const HOODS = (R.hoods || []).map((h) => h[0]);
  const byId = new Map(DATA.entries.map((e) => [e.id, e]));
  const MANUAL = {
    'gta-car-sanchez': 'Bonanza, no ponto do mapa. Também é a moto das provas de duas rodas do Clube de Lama Caipiração, em Frogswater.',
  };
  const AVISO = new Map();

  function aplicar() {
    if (typeof pinByGuide === 'undefined' || typeof pointsById === 'undefined') return;
    for (const [eid, pid] of Object.entries(R.pinFix || {})) {
      const e = byId.get(eid), p = pointsById.get(pid);
      if (!e || !p) continue;
      pinByGuide.set(eid, p);
      if (typeof guideByPin !== 'undefined') guideByPin.set(pid, e);
    }
    for (const [eid, hi] of Object.entries(R.whereFix || {})) {
      const e = byId.get(eid);
      if (e && HOODS.includes(String(e.where || '').trim())) e.where = HOODS[hi];
    }
    for (const [eid, txt] of Object.entries(MANUAL)) { const e = byId.get(eid); if (e) e.where = txt; }
    for (const [eid, [a, b]] of Object.entries(R.conflito || {})) if (!MANUAL[eid]) AVISO.set(eid, [HOODS[a], HOODS[b]]);
    for (const e of DATA.entries) {
      const p = pinByGuide.get(e.id);
      if (!p || !p.hood) continue;
      e.hood = p.hood; e.county = p.county; e.region = p.county; e.zone = p.county;
    }
    try { window.leonidaFillRegion && window.leonidaFillRegion(document.getElementById('region'), true, DATA.entries); } catch (_) { /* segue */ }
    try { if (typeof render === 'function') render(); } catch (_) { /* segue */ }
  }

  const prevCard = card;
  window.card = card = function (e) {
    let html = prevCard(e);
    const a = AVISO.get(e.id);
    if (a) html = html.replace('<div class="tags">', `<p class="v2-loc-warn">Ponto do mapa em <b>${esc(a[1])}</b>. O texto do guia cita ${esc(a[0])}: confira no jogo.</p><div class="tags">`);
    return html;
  };
  window.LEONIDA_LOC_AVISO = AVISO;

  if (document.readyState === 'complete') aplicar(); else window.addEventListener('load', aplicar);
})();
