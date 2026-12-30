/* Guia de Leonida — aviso de atualização.
   Quem procura e baixa a versão nova é o próprio app Android (Atualizador.java).
   Esta parte só mostra o aviso, o andamento do download e o botão "Procurar atualização".
   Sem internet nada aparece e nada muda: o guia continua 100% offline. */
(function () {
  'use strict';
  const nativo = window.LeonidaAtualizador;
  const temAtualizador = !!(nativo && typeof nativo.checkUpdate === 'function');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const css = document.createElement('style');
  css.textContent = `
  .lu-card{position:fixed;left:12px;right:12px;bottom:calc(var(--nav,64px) + 10px);z-index:1400;max-width:560px;margin:0 auto;
    background:#231a3f;border:1px solid rgba(255,123,176,.45);border-radius:18px;padding:14px 14px 12px;color:#fbf2ee;
    box-shadow:0 14px 40px rgba(0,0,0,.55);font-size:.95rem;animation:lu-in .25s ease-out}
  @keyframes lu-in{from{transform:translateY(20px);opacity:0}to{transform:none;opacity:1}}
  .lu-card[hidden]{display:none}
  .lu-top{display:flex;gap:12px;align-items:flex-start}
  .lu-ico{flex:0 0 40px;height:40px;border-radius:12px;background:linear-gradient(105deg,#ffae77,#ff67a6 52%,#bc91fa);display:grid;place-items:center;color:#1a1030;font-weight:800;font-size:1.2rem}
  .lu-card h3{margin:0 0 2px;font-size:1rem}
  .lu-card p{margin:0;color:#b5a9cc;font-size:.86rem;line-height:1.35}
  .lu-notas{margin:10px 0 0;padding-left:18px;color:#e9dff5;font-size:.86rem;line-height:1.4;max-height:30vh;overflow:auto}
  .lu-acts{display:flex;gap:8px;margin-top:12px}
  .lu-card .lu-acts button{flex:1;min-height:42px;border-radius:12px;border:0;font-weight:700;font-size:.92rem}
  .lu-card button.lu-go{background:linear-gradient(105deg,#ffae77,#ff67a6 52%,#bc91fa);color:#1a1030}
  .lu-card button.lu-later{background:#2e2350;color:#fbf2ee}
  .lu-bar{height:8px;border-radius:8px;background:#2e2350;margin-top:12px;overflow:hidden}
  .lu-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff67a6,#bc91fa);transition:width .2s}
  .lu-sobre{margin-top:18px;padding:14px;border-radius:14px;background:var(--s1,#19122f)}
  .lu-sobre h3{margin:0 0 6px}
  .lu-sobre p{margin:0 0 10px;color:var(--muted,#b5a9cc)}
  .lu-sobre button{width:100%}`;
  document.head.append(css);

  const card = document.createElement('div');
  card.className = 'lu-card';
  card.hidden = true;
  card.setAttribute('role', 'dialog');
  document.body.append(card);

  let info = null;
  let estado = 'livre'; // livre | baixando | instalando
  let manual = false;

  function mostrarNova(i) {
    info = i;
    const notas = Array.isArray(i.notas) && i.notas.length ? `<ul class="lu-notas">${i.notas.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : '';
    card.innerHTML = `<div class="lu-top"><div class="lu-ico">↑</div><div>
        <h3>Nova versão do guia: ${esc(i.versionName)}</h3>
        <p>Você está na ${esc(i.atual || '')}. O seu progresso continua salvo depois de atualizar.</p></div></div>
      ${notas}
      <div class="lu-acts"><button type="button" class="lu-later">Depois</button><button type="button" class="lu-go">Atualizar agora</button></div>`;
    card.querySelector('.lu-later').onclick = () => {
      card.hidden = true;
      try { localStorage.setItem('leonida-update-adiada', String(i.versionCode)); } catch (e) { /* sem armazenamento */ }
    };
    card.querySelector('.lu-go').onclick = baixar;
    card.hidden = false;
  }

  function mensagem(titulo, texto, botao) {
    card.innerHTML = `<div class="lu-top"><div class="lu-ico">↑</div><div><h3>${esc(titulo)}</h3><p>${esc(texto)}</p></div></div>
      <div class="lu-acts"><button type="button" class="lu-later">${esc(botao || 'Fechar')}</button></div>`;
    card.querySelector('.lu-later').onclick = () => { card.hidden = true; };
    card.hidden = false;
  }

  function baixar() {
    if (!info || estado !== 'livre') return;
    estado = 'baixando';
    card.innerHTML = `<div class="lu-top"><div class="lu-ico">↓</div><div><h3>Baixando a versão ${esc(info.versionName)}</h3>
      <p class="lu-pct">Preparando…</p></div></div><div class="lu-bar"><i></i></div>`;
    card.hidden = false;
    nativo.installUpdate();
  }

  /* Chamadas feitas pelo app Android */
  window.leonidaUpdate = function (i) {
    if (!i || !i.versionCode) return;
    let adiada = '';
    try { adiada = localStorage.getItem('leonida-update-adiada') || ''; } catch (e) { /* sem armazenamento */ }
    if (!manual && adiada === String(i.versionCode)) return; // "Depois" vale até sair outra versão
    manual = false;
    mostrarNova(i);
  };
  window.leonidaUpdateNone = function (atual) {
    if (!manual) return;
    manual = false;
    mensagem('Você já está na versão mais nova', `Versão instalada: ${atual}.`);
  };
  window.leonidaUpdateProgress = function (pct) {
    const bar = card.querySelector('.lu-bar i');
    const txt = card.querySelector('.lu-pct');
    if (bar) bar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    if (txt) txt.textContent = pct >= 0 ? `${pct}%` : 'Baixando…';
  };
  window.leonidaUpdateState = function (s) {
    if (s === 'instalando') {
      estado = 'livre';
      mensagem('Pronto para instalar', 'Toque em "Atualizar" na tela do Android. O app fecha e abre de novo na versão nova, com o seu progresso.', 'Ok');
    } else if (s === 'permissao') {
      estado = 'livre';
      mensagem('Falta uma permissão', 'Na tela que abriu, ative "Permitir desta fonte" para o Guia de Leonida e volte: a instalação continua sozinha.', 'Ok');
    } else if (s === 'sem-internet') {
      estado = 'livre';
      if (manual) mensagem('Sem internet agora', 'O guia continua funcionando normalmente. Tente procurar a atualização quando estiver conectado.');
      manual = false;
    } else if (s === 'erro') {
      estado = 'livre';
      manual = false;
      mensagem('Não deu para atualizar', 'O download falhou. Nada foi alterado no app. Tente de novo mais tarde.');
    }
  };

  /* Botão "Procurar atualização" na tela Sobre o guia */
  function secaoSobre() {
    const slot = document.getElementById('v2VerSlot');
    const alvo = slot || document.getElementById('sources');
    if (!alvo || alvo.querySelector('.lu-sobre')) return;
    if (slot) {
      const box = document.createElement('div');
      box.className = 'lu-sobre lu-slot';
      box.innerHTML = temAtualizador ? '<button type="button">Procurar atualização</button><p>Com internet, o app também confere sozinho e avisa quando sai versão nova.</p>' : '<p>No site, a versão nova entra sozinha: é só recarregar a página.</p>';
      const bt = box.querySelector('button');
      if (bt) bt.onclick = () => { manual = true; nativo.checkUpdate(true); };
      slot.append(box);
      return;
    }
    const versao = temAtualizador && nativo.appVersion ? nativo.appVersion() : '';
    const box = document.createElement('div');
    box.className = 'lu-sobre';
    box.innerHTML = `<h3>Atualizações</h3>
      <p>${versao ? `Versão instalada: ${esc(versao)}. ` : ''}Quando houver internet, o app confere sozinho se saiu versão nova e avisa. É a única coisa do guia que usa a internet.</p>
      ${temAtualizador ? '<button type="button">Procurar atualização agora</button>' : '<p>Esta instalação ainda não tem o atualizador. Ele chega na próxima versão do app.</p>'}`;
    const b = box.querySelector('button');
    if (b) b.onclick = () => { manual = true; nativo.checkUpdate(true); };
    alvo.append(box);
  }
  if (typeof window.renderSources === 'function') {
    const orig = window.renderSources;
    window.renderSources = function () { const r = orig.apply(this, arguments); secaoSobre(); return r; };
  }
  secaoSobre();
})();
