/* Sorteio: “O que eu faço agora?”
   Sorteia uma coisa que ainda falta, entre as fichas da Lista, com filtro opcional por tipo e por condado.
   Da história, só entra a próxima missão que falta (a história é em ordem). */
(function () {
  if (typeof DATA === 'undefined') return;
  const fmt = (n) => Number(n).toLocaleString('pt-BR');
  const KEY = 'leonida-sorteio-v1';
  let pref = {};
  try { pref = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { pref = {}; }
  const salvar = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch { /* sem armazenamento */ } };
  const FORA = new Set(['Desafios', 'Troféus e conquistas', 'Metas dos 100%', 'Atlas por região', 'Dicas: roteiro da platina']);
  const marca = (e) => (window.leonidaMarcaEntrada ? window.leonidaMarcaEntrada(e) : '');
  const THEMES = (window.LEONIDA_THEMES || []).filter(([t]) => t !== 'outros');
  const temaDe = new Map();
  for (const [t, , cats] of THEMES) for (const c of cats) temaDe.set(c, t);
  const COUNTIES = ['Vice City', 'Vice Beach', 'Condado de Vice-Dale', 'Condado de Mariana', 'Condado de Kelly', 'Condado de Leonard', 'Condado de Lummox'];

  const elegivel = (e) => e.group === 'completar' && e.kind !== 'atlas' && !e.provaDe && !(e.target > 0) && !FORA.has(e.cat) && marca(e) !== 'local';
  const tipo = (e) => (window.LEONIDA_GUIA?.RENAME || {})[e.cat] || e.cat;
  // Sem filtro: começa pelo condado mais perto de fechar e, nele, pelo tipo de atividade com menos coisas faltando
  function direcionado() {
    const todos = DATA.entries.filter((e) => elegivel(e) && e.county && COUNTIES.includes(e.county) && !(e.cat === 'História' && /^\d+\./.test(e.title)));
    const porCondado = new Map();
    for (const e of todos) (porCondado.get(e.county) || porCondado.set(e.county, []).get(e.county)).push(e);
    const condados = [...porCondado].map(([c, l]) => ({ c, l, feitos: l.filter(isDone).length })).filter((x) => x.feitos < x.l.length)
      .sort((a, b) => (b.feitos / b.l.length) - (a.feitos / a.l.length) || (a.l.length - a.feitos) - (b.l.length - b.feitos));
    const ordem = [];
    for (const x of condados) {
      const porTipo = new Map();
      for (const e of x.l) (porTipo.get(tipo(e)) || porTipo.set(tipo(e), []).get(tipo(e))).push(e);
      const tipos = [...porTipo].map(([t, l]) => ({ t, l, falta: l.filter((e) => !isDone(e)) })).filter((y) => y.falta.length)
        .sort((a, b) => a.falta.length - b.falta.length || (b.l.length - b.falta.length) - (a.l.length - a.falta.length));
      for (const y of tipos) for (const e of y.falta) ordem.push({ e, motivo: `${x.c} está ${Math.round(100 * x.feitos / x.l.length)}% feito (${x.feitos} de ${x.l.length}). Ali, em ${y.t}, ${y.falta.length === 1 ? 'falta só esta' : `faltam ${y.falta.length}`}${y.l.length > y.falta.length ? ` (você já fez ${y.l.length - y.falta.length})` : ''}.` });
    }
    return ordem;
  }
  function candidatos() {
    const base = DATA.entries.filter((e) => elegivel(e) && !isDone(e));
    // História: só a próxima missão
    const hist = base.filter((e) => e.cat === 'História' && /^\d+\./.test(e.title)).sort((a, b) => parseInt(a.title, 10) - parseInt(b.title, 10));
    const outros = base.filter((e) => e.cat !== 'História' || !/^\d+\./.test(e.title));
    let l = hist.length ? [hist[0], ...outros] : outros;
    if (pref.tema) l = l.filter((e) => (temaDe.get(e.cat) || 'outros') === pref.tema);
    if (pref.condado) l = l.filter((e) => e.county === pref.condado);
    return l;
  }

  let folha = null;
  let atual = null;
  let ultimos = [];
  function abrir(html) {
    if (!folha) {
      folha = document.createElement('div');
      folha.className = 'v3-leitor v3-sorteio';
      folha.innerHTML = '<div class="v3-leitor-box" role="dialog" aria-modal="true" aria-label="Sortear o que fazer"></div>';
      folha.addEventListener('click', (ev) => { if (ev.target === folha) fechar(); });
      document.body.append(folha);
    }
    folha.querySelector('.v3-leitor-box').innerHTML = html;
    folha.hidden = false;
  }
  function fechar() { if (folha) folha.hidden = true; }

  function filtros() {
    const op = (v, t, sel) => `<option value="${esc(v)}"${sel === v ? ' selected' : ''}>${esc(t)}</option>`;
    return `<div class="v3-sorteio-filtros">
      <label>Tipo<select data-sorteio-tema>${op('', 'Qualquer coisa', pref.tema || '')}${THEMES.map(([t, n]) => op(t, n, pref.tema || '')).join('')}</select></label>
      <label>Onde<select data-sorteio-condado>${op('', 'Qualquer lugar', pref.condado || '')}${COUNTIES.map((c) => op(c, c, pref.condado || '')).join('')}</select></label>
    </div>`;
  }

  function sortear() {
    let motivo = '';
    let l;
    if (!pref.tema && !pref.condado) {
      const ordem = direcionado();
      const prox = ordem.find((x) => !ultimos.includes(x.e.id)) || ordem[0];
      if (prox) {
        atual = prox.e; motivo = prox.motivo;
        ultimos = [atual.id, ...ultimos].slice(0, 30);
        return mostrar(atual, motivo, ordem.length);
      }
    }
    l = candidatos();
    if (!l.length) {
      atual = null;
      abrir(`<h2>🎲 O que fazer agora?</h2>${filtros()}<p class="v3-note">Não sobrou nada com esse filtro. Troque o tipo ou o lugar.</p><div class="v3-leitor-acoes"><button type="button" data-sorteio-fechar>Fechar</button></div>`);
      return;
    }
    // Evita repetir os últimos sorteados
    const novos = l.filter((e) => !ultimos.includes(e.id));
    const pool = novos.length ? novos : l;
    atual = pool[Math.floor(Math.random() * pool.length)];
    ultimos = [atual.id, ...ultimos].slice(0, 30);
    return mostrar(atual, motivo, l.length);
  }
  function mostrar(e, motivo, total) {
    const onde = [e.hood, e.county].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(' · ') || e.where || '';
    const passos = (e.steps || []).slice(0, 3).map((s) => `<li>${esc(s.text)}</li>`).join('');
    const temPonto = !!pinByGuide.get(e.id);
    abrir(`<h2>🎲 O que fazer agora?</h2>${filtros()}
      <div class="v3-sorteio-card">
        <small>${esc(tipo(e))}</small>
        <h3>${esc(e.title)}</h3>
        ${onde ? `<p class="v3-note">📍 ${esc(onde)}</p>` : ''}
        ${passos ? `<ol>${passos}</ol>` : ''}
        ${motivo ? `<p class="v3-note v3-sorteio-motivo">💡 ${esc(motivo)}</p>` : ''}
        <p class="v3-note">${motivo ? 'Sugestão pelo que está mais perto de fechar.' : `Sorteado entre ${fmt(total)} ${total === 1 ? 'coisa que falta' : 'coisas que faltam'}${pref.tema || pref.condado ? ' com esse filtro' : ''}.`}</p>
      </div>
      <div class="v3-leitor-acoes v3-sorteio-acoes">
        <button type="button" data-sorteio-ficha>Ver ficha</button>
        ${temPonto ? '<button type="button" data-sorteio-mapa>Ver no mapa</button>' : ''}
        <button type="button" data-sorteio-feito>✓ Já fiz</button>
        <button type="button" class="v3-leitor-ok" data-sorteio-outro>🎲 Outro</button>
      </div>`);
  }
  window.leonidaSortear = sortear;

  document.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.matches?.('[data-sorteio-tema]')) { pref.tema = t.value; salvar(); sortear(); }
    if (t.matches?.('[data-sorteio-condado]')) { pref.condado = t.value; salvar(); sortear(); }
  });
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-sorteio], [data-sorteio-outro], [data-sorteio-fechar], [data-sorteio-ficha], [data-sorteio-mapa], [data-sorteio-feito]');
    if (!b) return;
    ev.preventDefault();
    if (b.matches('[data-sorteio], [data-sorteio-outro]')) return sortear();
    if (b.matches('[data-sorteio-fechar]')) return fechar();
    if (!atual) return;
    if (b.matches('[data-sorteio-feito]')) {
      setGuideDone(atual, true);
      try { refreshMapResults(false); } catch (_) { /* mapa fechado */ }
      try { window.leonidaAtualizarContadores?.(); } catch (_) { /* lista fechada */ }
      return sortear();
    }
    const e = atual;
    fechar();
    if (b.matches('[data-sorteio-ficha]')) { try { showGuideEntry(e); } catch (_) { /* sem ficha */ } return; }
    if (b.matches('[data-sorteio-mapa]')) {
      try { setTab('map'); } catch (_) { /* sem aba */ }
      setTimeout(() => { try { showPoint(pinByGuide.get(e.id)); } catch (_) { /* sem ponto */ } }, 150);
    }
  });
}());
