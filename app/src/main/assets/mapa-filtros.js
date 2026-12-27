/* Guia de Leonida — mapa: categorias com caixa de marcar e botão de mostrar/esconder concluídos. */
(function () {
  if (typeof pins === 'undefined' || !document.getElementById('mapFilters')) return;
  const GRUPOS = [
    ['Activities', 'Atividades'], ['Collectibles', 'Colecionáveis'], ['Crime', 'Crime e dinheiro'],
    ['Places', 'Lugares e serviços'], ['Other', 'Outros'],
  ];
  const UI_KEY = 'leonida-map-ui-v1';
  let ui = {};
  try { ui = JSON.parse(localStorage.getItem(UI_KEY) || '{}') || {}; } catch { ui = {}; }
  const saveUI = () => { try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch { /* sem armazenamento */ } };

  const label = (k) => mapLabels[k] || pins.find((p) => p.kind === k)?.type || k;
  const count = new Map();
  for (const p of pins) count.set(p.kind, (count.get(p.kind) || 0) + 1);
  const porGrupo = new Map(GRUPOS.map(([g]) => [g, []]));
  for (const k of count.keys()) {
    const g = categoriesByKind.get(k)?.group;
    (porGrupo.get(porGrupo.has(g) ? g : 'Other')).push(k);
  }
  for (const l of porGrupo.values()) l.sort((a, b) => label(a).localeCompare(label(b), 'pt-BR'));

  const box = document.createElement('div');
  box.className = 'map-kinds';
  box.innerHTML = `<div class="map-kinds-head"><strong>Mostrar no mapa</strong><span><button type="button" data-mk="all">Todas</button><button type="button" data-mk="none">Nenhuma</button></span></div>
    <p class="map-kinds-note">Desmarque o que não quer ver. A busca e a categoria escolhida acima mostram tudo, mesmo o que estiver desmarcado.</p>` +
    GRUPOS.filter(([g]) => porGrupo.get(g).length).map(([g, nome]) => `<details class="map-kinds-group" open><summary><label><input type="checkbox" data-mk-group="${g}"> ${esc(nome)}</label></summary>
      <div class="map-kinds-list">${porGrupo.get(g).map((k) => `<label><input type="checkbox" data-mk-kind="${esc(k)}"><span>${mapIconMarkup(mapIconByKind?.[k] || 'pin')}</span><b>${esc(label(k))}</b><small>${count.get(k)}</small></label>`).join('')}</div></details>`).join('');
  document.getElementById('mapFilters').append(box);

  function sync() {
    const hidden = mapHiddenKinds();
    box.querySelectorAll('[data-mk-kind]').forEach((c) => { c.checked = !hidden.has(c.dataset.mkKind); });
    box.querySelectorAll('[data-mk-group]').forEach((c) => {
      const ks = porGrupo.get(c.dataset.mkGroup);
      const on = ks.filter((k) => !hidden.has(k)).length;
      c.checked = on === ks.length; c.indeterminate = on > 0 && on < ks.length;
    });
    const badge = document.getElementById('v2MapFilterCount');
    if (badge) {
      const n = ['mapCategory', 'mapRegion'].filter((id) => document.getElementById(id).value).length + (hidden.size ? 1 : 0);
      badge.textContent = n; badge.hidden = !n;
    }
  }
  function aplicar(hidden) { setMapHiddenKinds(hidden); sync(); refreshMapResults(); }
  box.addEventListener('change', (ev) => {
    const hidden = new Set(mapHiddenKinds());
    const k = ev.target.dataset.mkKind, g = ev.target.dataset.mkGroup;
    if (k) { if (ev.target.checked) hidden.delete(k); else hidden.add(k); }
    if (g) for (const x of porGrupo.get(g)) { if (ev.target.checked) hidden.delete(x); else hidden.add(x); }
    if (k || g) aplicar(hidden);
  });
  box.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-mk]');
    if (!b) return;
    aplicar(b.dataset.mk === 'all' ? new Set() : new Set(count.keys()));
  });
  for (const id of ['mapCategory', 'mapRegion']) document.getElementById(id).addEventListener('change', () => setTimeout(sync));

  // Concluídos: botão no mapa (apagados quando aparecem)
  const pending = document.getElementById('mapPending');
  const pendLabel = pending.closest('label');
  if (pendLabel) pendLabel.lastChild.textContent = 'Esconder concluídos';
  if (typeof ui.hideDone === 'boolean') pending.checked = ui.hideDone;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'mapDoneToggle';
  const pintar = () => {
    btn.textContent = pending.checked ? '✓ Mostrar concluídos' : '✓ Esconder concluídos';
    btn.setAttribute('aria-pressed', String(pending.checked));
  };
  btn.addEventListener('click', () => {
    pending.checked = !pending.checked;
    pending.dispatchEvent(new Event('change', { bubbles: true }));
  });
  pending.addEventListener('change', () => { ui.hideDone = pending.checked; saveUI(); pintar(); });
  const actions = document.querySelector('#mapSection .map-actions');
  if (actions) actions.append(btn);
  pintar();

  // Gaveta limpa: sem ponto escolhido e sem busca, só a linha de status. A lista aparece só durante a busca.
  const drawer = document.querySelector('.v2-drawer');
  const q = document.getElementById('mapQuery');
  const detail = document.getElementById('mapDetail');
  function limpar() {
    if (!drawer) return;
    const busca = Boolean(q.value.trim());
    const was = drawer.classList.contains('v2-map-busca');
    drawer.classList.toggle('v2-map-busca', busca);
    if (detail.hidden && !busca) drawer.dataset.state = 'peek';
    else if (busca && !was && detail.hidden && drawer.dataset.state === 'peek') drawer.dataset.state = 'half';
  }
  if (drawer) {
    drawer.querySelector('.v2-drawer-head')?.addEventListener('click', (ev) => {
      if (detail.hidden && !q.value.trim()) { ev.stopImmediatePropagation(); drawer.dataset.state = 'peek'; }
    }, true);
    q.addEventListener('input', limpar);
    q.addEventListener('search', limpar);
    new MutationObserver(limpar).observe(detail, { attributes: true, attributeFilter: ['hidden'] });
    limpar();
  }
  sync();
  refreshMapResults();
})();
