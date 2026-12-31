/* Guia de Leonida — fotos em tela cheia.
   Toque numa foto de ficha, do painel do mapa ou de veículo: ela abre grande, por cima de tudo.
   Pinça ou toque duplo para aproximar, arrastar para mover, deslizar para o lado para a próxima foto
   da mesma ficha. Fecha no ×, tocando fora da foto ou no Voltar do Android. */
(function () {
  'use strict';
  const SELETOR = '.pd-photo img, .vehicle-photo img, .v3-fotoficha img';

  const css = document.createElement('style');
  css.textContent = `
    .pd-photo img, .vehicle-photo img { cursor: zoom-in; }
    .amp-fundo { position: fixed; inset: 0; z-index: 99999; background: #000 !important; opacity: 1 !important; display: flex; flex-direction: column;
      touch-action: none; user-select: none; -webkit-user-select: none; animation: amp-entra .15s ease-out; }
    @keyframes amp-entra { from { opacity: 0; } to { opacity: 1; } }
    .amp-palco { flex: 1; position: relative; overflow: hidden; }
    .amp-palco img { position: absolute; left: 50%; top: 50%; width: 100%; height: 100%; object-fit: contain; transform-origin: center center;
      will-change: transform; -webkit-user-drag: none; }
    .amp-topo { display: flex; align-items: center; gap: 8px; padding: calc(env(safe-area-inset-top, 0px) + 8px) 10px 8px; color: #fff; }
    .amp-topo span { flex: 1; font-size: 14px; opacity: .85; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .amp-fundo .amp-bt { width: 44px !important; height: 44px !important; min-height: 0 !important; border-radius: 50% !important; border: 0 !important;
      background: rgba(255, 255, 255, .16) !important; color: #fff !important; font-size: 26px !important; line-height: 44px !important;
      text-align: center; padding: 0 !important; margin: 0 !important; box-shadow: none !important; cursor: pointer; }
    .amp-fundo .amp-seta { position: absolute; top: 50%; transform: translateY(-50%); z-index: 2; }
    .amp-fundo .amp-seta.esq { left: 8px; } .amp-fundo .amp-seta.dir { right: 8px; }
    .amp-fundo .amp-seta[hidden] { display: none !important; }
    .amp-rodape { color: #fff; text-align: center; font-size: 12px; opacity: .7; padding: 6px 10px calc(env(safe-area-inset-bottom, 0px) + 10px); }
    .amp-erro { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: #fff; padding: 24px;
      text-align: center; font-size: 15px; }`;
  document.head.appendChild(css);

  let aberto = null; // { fundo, img, lista, i, s, x, y }

  function legenda(im) {
    const fig = im.closest('figure');
    const cap = fig && fig.querySelector('figcaption');
    return (cap && cap.textContent.trim()) || (im.alt && im.alt !== 'Foto do local' ? im.alt : '');
  }

  function aplica() {
    const a = aberto;
    a.img.style.transform = `translate(-50%, -50%) translate(${a.x}px, ${a.y}px) scale(${a.s})`;
  }
  // não deixa a foto aproximada sair da tela
  function prende() {
    const a = aberto, p = a.fundo.querySelector('.amp-palco').getBoundingClientRect();
    const ar = (a.img.naturalWidth || 16) / (a.img.naturalHeight || 9);
    const vw = Math.min(p.width, p.height * ar), vh = vw / ar; // tamanho da foto na tela (object-fit: contain)
    const w = vw * a.s, h = vh * a.s;
    const mx = Math.max(0, (w - p.width) / 2), my = Math.max(0, (h - p.height) / 2);
    a.x = Math.min(mx, Math.max(-mx, a.x)); a.y = Math.min(my, Math.max(-my, a.y));
  }

  function mostra(i) {
    const a = aberto;
    a.i = (i + a.lista.length) % a.lista.length;
    const fonte = a.lista[a.i];
    a.s = 1; a.x = 0; a.y = 0;
    const palco = a.fundo.querySelector('.amp-palco');
    palco.querySelector('.amp-erro')?.remove();
    a.img.style.display = '';
    a.img.onerror = () => { a.img.style.display = 'none'; palco.insertAdjacentHTML('beforeend', '<div class="amp-erro">Não deu para carregar a foto. Ela precisa de internet para aparecer.</div>'); };
    a.img.src = fonte.currentSrc || fonte.src;
    a.img.alt = fonte.alt || '';
    aplica();
    a.fundo.querySelector('.amp-topo span').textContent = legenda(fonte);
    const varias = a.lista.length > 1;
    for (const s of a.fundo.querySelectorAll('.amp-seta')) s.hidden = !varias;
    a.fundo.querySelector('.amp-rodape').textContent = (varias ? `${a.i + 1} de ${a.lista.length} · ` : '') + 'Pinça ou toque duplo para aproximar';
  }

  function abre(im) {
    if (aberto) return;
    // as outras fotos da mesma ficha ou do mesmo painel, na ordem da tela
    const caixa = im.closest('.v3-fotos, .pd-body, .pd-panel, details, article, section') || im.parentElement;
    const lista = [...caixa.querySelectorAll(SELETOR)].filter((x) => !x.closest('.pd-shot-off') && x.offsetParent !== null);
    if (!lista.includes(im)) lista.unshift(im);
    const fundo = document.createElement('div');
    fundo.className = 'amp-fundo';
    fundo.setAttribute('role', 'dialog');
    fundo.setAttribute('aria-label', 'Foto ampliada');
    fundo.innerHTML = `<div class="amp-topo"><span></span><button type="button" class="amp-bt amp-fecha" aria-label="Fechar">×</button></div>
      <div class="amp-palco"><button type="button" class="amp-bt amp-seta esq" aria-label="Foto anterior">‹</button><img alt="" draggable="false">
      <button type="button" class="amp-bt amp-seta dir" aria-label="Próxima foto">›</button></div><div class="amp-rodape"></div>`;
    document.body.appendChild(fundo);
    aberto = { fundo, img: fundo.querySelector('.amp-palco img'), lista, i: 0, s: 1, x: 0, y: 0 };
    mostra(lista.indexOf(im));
    try { history.pushState({ ...(history.state || {}), ampFoto: 1 }, ''); aberto.hist = true; } catch (_) { aberto.hist = false; }
    fundo.querySelector('.amp-fecha').onclick = fecha;
    fundo.querySelector('.esq').onclick = (ev) => { ev.stopPropagation(); mostra(aberto.i - 1); };
    fundo.querySelector('.dir').onclick = (ev) => { ev.stopPropagation(); mostra(aberto.i + 1); };
    gestos(fundo);
  }

  function some() {
    if (!aberto) return;
    aberto.fundo.remove();
    aberto = null;
  }
  function fecha() {
    if (!aberto) return;
    if (aberto.hist) history.back(); else some();
  }
  // Voltar do Android (ou do navegador): fecha só a foto, sem mexer na tela de baixo
  window.addEventListener('popstate', (ev) => {
    if (!aberto) return;
    ev.stopImmediatePropagation();
    some();
  }, true);
  document.addEventListener('keydown', (ev) => {
    if (!aberto) return;
    if (ev.key === 'Escape') fecha();
    else if (ev.key === 'ArrowLeft') mostra(aberto.i - 1);
    else if (ev.key === 'ArrowRight') mostra(aberto.i + 1);
  });

  function gestos(fundo) {
    const palco = fundo.querySelector('.amp-palco');
    const toques = new Map();
    let ini = null, ultimoToque = 0, moveu = false;
    const dist = () => { const [a, b] = [...toques.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    const meio = () => { const [a, b] = [...toques.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
    const centro = () => { const r = palco.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    // aproxima mantendo o ponto (px, py) da tela parado
    function zoomEm(novo, px, py) {
      const a = aberto, c = centro();
      novo = Math.min(5, Math.max(1, novo));
      const k = novo / a.s;
      a.x = (px - c.x) - k * ((px - c.x) - a.x);
      a.y = (py - c.y) - k * ((py - c.y) - a.y);
      a.s = novo;
      if (a.s === 1) { a.x = 0; a.y = 0; }
      prende(); aplica();
    }
    palco.addEventListener('pointerdown', (ev) => {
      if (ev.target.closest('.amp-bt')) return;
      palco.setPointerCapture(ev.pointerId);
      toques.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      moveu = false;
      const a = aberto;
      if (toques.size === 2) ini = { d: dist(), s: a.s, m: meio(), x: a.x, y: a.y, pinca: true };
      else ini = { px: ev.clientX, py: ev.clientY, x: a.x, y: a.y, t: Date.now() };
    });
    palco.addEventListener('pointermove', (ev) => {
      if (!toques.has(ev.pointerId) || !ini) return;
      toques.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      const a = aberto;
      if (ini.pinca && toques.size === 2) {
        const m = meio();
        a.x = ini.x + (m.x - ini.m.x); a.y = ini.y + (m.y - ini.m.y);
        const antes = a.s; a.s = ini.s;
        zoomEm(ini.s * dist() / ini.d, m.x, m.y);
        moveu = moveu || a.s !== antes;
        return;
      }
      const dx = ev.clientX - ini.px, dy = ev.clientY - ini.py;
      if (Math.abs(dx) + Math.abs(dy) > 8) moveu = true;
      if (a.s > 1) { a.x = ini.x + dx; a.y = ini.y + dy; prende(); aplica(); }
      else { a.x = dx; a.y = 0; aplica(); } // sem zoom: a foto acompanha o dedo para o lado
    });
    const solta = (ev) => {
      if (!toques.has(ev.pointerId)) return;
      toques.delete(ev.pointerId);
      const a = aberto;
      if (!a || !ini) return;
      if (ini.pinca) { if (toques.size === 0) ini = null; else { const [r] = [...toques.values()]; ini = { px: r.x, py: r.y, x: a.x, y: a.y, t: Date.now() }; } return; }
      const dx = ev.clientX - ini.px;
      if (a.s === 1 && moveu) {
        if (Math.abs(dx) > 60 && a.lista.length > 1) mostra(a.i + (dx < 0 ? 1 : -1));
        else { a.x = 0; aplica(); }
      } else if (!moveu && ev.type === 'pointerup') {
        const agora = Date.now();
        if (agora - ultimoToque < 300) { ultimoToque = 0; zoomEm(a.s > 1 ? 1 : 2.5, ev.clientX, ev.clientY); }
        else {
          ultimoToque = agora;
          // toque simples fora da foto (sem zoom) fecha
          const fora = ev.target === palco && a.s === 1;
          if (fora) setTimeout(() => { if (ultimoToque === agora) fecha(); }, 300);
        }
      }
      ini = null;
    };
    palco.addEventListener('pointerup', solta);
    palco.addEventListener('pointercancel', solta);
    palco.addEventListener('wheel', (ev) => { ev.preventDefault(); zoomEm(aberto.s * (ev.deltaY < 0 ? 1.2 : 1 / 1.2), ev.clientX, ev.clientY); }, { passive: false });
  }

  // toque numa foto abre (antes de qualquer outro clique, para não abrir/fechar o que está por trás)
  document.addEventListener('click', (ev) => {
    const im = ev.target.closest && ev.target.closest(SELETOR);
    if (!im || aberto || im.closest('summary')) return;
    if (im.closest('.pd-shot-off') || !im.complete || !im.naturalWidth) return;
    ev.preventDefault(); ev.stopPropagation();
    abre(im);
  }, true);
  window.leonidaAmpliarFoto = abre;
}());
