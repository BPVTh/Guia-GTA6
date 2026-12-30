/* Guia de Leonida — Configurações (menu ⋮): versão e atualização, seu progresso, sincronizar app e site,
   backup em arquivo, CSV/PDF e este aparelho. "Sobre o guia" (menu ⋯) fica só com o que é do app. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const settings = document.querySelector('.guide-settings');
  const header = document.querySelector('.app-heading');
  if (typeof setTab !== 'function' || !settings || !header || !document.body.classList.contains('v2')) return;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const svg = (d) => `<svg class="v2-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const ENGRENAGEM = 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z';
  const VOLTAR = 'M15 18l-6-6 6-6';
  const noApp = Boolean(window.LeonidaAndroid);

  /* ---------- 1. A tela ---------- */
  const tela = document.createElement('section');
  tela.id = 'v3config';
  tela.className = 'v2-screen v3-screen v3-config';
  tela.hidden = true;
  tela.innerHTML = `<div class="v2-titlebar v3-cfg-head"><button type="button" class="v2-icon-btn" aria-label="Voltar">${svg(VOLTAR)}</button>
      <div class="v2-titles"><h2>Configurações</h2><p>Atualização, sincronização e backup do seu progresso</p></div></div>
    <section class="v3-cfg-grupo" id="cfgProgresso"><h3>Seu progresso</h3></section>
    <div class="v3-cfg-ajustes"></div>`;
  (document.querySelector('#v3trofeus') || document.querySelector('main > *')).after(tela);
  tela.querySelector('.v3-cfg-head button').addEventListener('click', () => history.back());

  // Versão + atualização (o cartão volta para perto de .guide-settings toda vez que "Sobre" é redesenhado,
  // por isso .guide-settings inteiro vem para cá: o cartão sempre cai aqui dentro).
  tela.querySelector('.v3-cfg-ajustes').append(settings);
  const card = document.querySelector('.v2-about-card.v2-moved') || document.querySelector('.v2-about-card');
  if (card) settings.before(card);

  // Números do progresso saem do painel de backup e ganham um quadro próprio
  const prog = $('guideProgress');
  const metr = prog && prog.querySelector('.metrics'), barra = prog && prog.querySelector('.progress');
  if (metr) {
    // Ficam só os números do seu progresso; capítulos e páginas de referência são do guia, não seus
    for (const m of metr.querySelectorAll('.metric')) if (!m.querySelector('#stageDone, #globalDone')) m.hidden = true;
    const mapa = document.createElement('div');
    mapa.className = 'metric';
    mapa.innerHTML = '<strong id="cfgMapa">0</strong><span>pontos do mapa achados</span>';
    metr.append(mapa);
    $('cfgProgresso').append(metr);
  }
  if (barra) $('cfgProgresso').append(barra);
  settings.prepend($('cfgProgresso'));
  const fmtN = (n) => Number(n).toLocaleString('pt-BR');
  function contarMapa() {
    const el = $('cfgMapa'); if (!el) return;
    const pins = ((window.LEONIDA_CARTOGRAPHY || {}).pins || []);
    const ids = new Set(pins.map((p) => p.id));
    const achados = typeof mapProgress !== 'undefined' ? new Set((mapProgress.found || []).filter((id) => ids.has(id))).size : 0;
    el.innerHTML = `${fmtN(achados)} <small>/ ${fmtN(pins.length)}</small>`;
  }

  /* ---------- 2. Sincronizar: texto curto + passo a passo ---------- */
  const sync = $('syncPanel');
  const nome = sync && sync.querySelector('.v3-sync-nome');
  if (sync) {
    const intro = sync.querySelector('.v3-sync-intro');
    if (intro) intro.innerHTML = 'Leva o que você marcou de um lugar para o outro: do <b>app</b> para o <b>site</b>, do site para o app ou entre dois celulares. Nada vai para a internet: você mesmo leva o código numa mensagem. Vale a mudança mais recente de cada item, e nada é juntado sem você confirmar.';
    sync.querySelector('.v3-sync-dica')?.remove();
    const passos = {
      pc: ['Do celular para o computador', [
        'No <b>app</b>, abra o menu <b>⋮</b> → <b>Configurações</b> e toque em <b>Enviar meu progresso</b>.',
        'Toque em <b>Compartilhar</b> e mande para você mesmo: no WhatsApp, a conversa com o seu próprio número (“Você”); também serve Telegram ou e-mail.',
        'No <b>computador</b>, abra essa mensagem (WhatsApp Web, Telegram ou e-mail) e clique no <b>link</b>.',
        'O site abre direto aqui, mostrando quantas marcações vão chegar. Confira e clique em <b>Juntar agora</b>.'],
        'Quer o celular igual ao computador também? Faça depois o caminho “Do computador para o celular”.'],
      cel: ['Do computador para o celular', [
        'No <b>site</b>, abra o menu <b>⋮</b> → <b>Configurações</b>, clique em <b>Enviar meu progresso</b> e depois em <b>Copiar mensagem</b>.',
        'Cole e mande para você mesmo (WhatsApp Web, Telegram ou e-mail).',
        'No <b>celular</b>, segure a mensagem, toque em <b>Compartilhar</b> e escolha <b>Guia de Leonida</b>. O app abre pronto para juntar.',
        'Confira o resumo e toque em <b>Juntar agora</b>.'],
        'Outro jeito para o passo 3: copie a mensagem, abra o app no menu ⋮ → Configurações → <b>Receber progresso</b> → <b>Colar</b>.'],
      dois: ['Entre dois celulares', [
        'No celular que tem o progresso: menu <b>⋮</b> → <b>Configurações</b> → <b>Enviar meu progresso</b> → <b>Compartilhar</b>, e mande para o outro celular.',
        'No outro celular: segure a mensagem → <b>Compartilhar</b> → <b>Guia de Leonida</b>.',
        'Confira o resumo e toque em <b>Juntar agora</b>.'],
        'Trocando de celular? Faça isso antes de desinstalar o app do antigo, ou guarde um backup em arquivo.'],
    };
    const guia = document.createElement('div');
    guia.className = 'v3-passo-a-passo';
    guia.innerHTML = `<p class="v3-pap-tit">Passo a passo</p>
      <div class="v3-pap-abas" role="tablist">${Object.entries(passos).map(([k, [t]], i) => `<button type="button" role="tab" data-pap="${k}" aria-selected="${i === 0}">${t}</button>`).join('')}</div>
      ${Object.entries(passos).map(([k, [, lista, obs]], i) => `<div class="v3-pap-corpo" data-pap-corpo="${k}"${i === 0 ? '' : ' hidden'}><ol>${lista.map((s) => `<li>${s}</li>`).join('')}</ol><p class="v3-pap-obs">${obs}</p></div>`).join('')}
      <p class="v3-pap-obs">O app e o site precisam estar na <b>mesma versão</b>. Se não estiverem, o guia avisa: aí use o <b>backup em arquivo</b>, logo abaixo.</p>`;
    guia.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-pap]'); if (!b) return;
      guia.querySelectorAll('[data-pap]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      guia.querySelectorAll('[data-pap-corpo]').forEach((x) => { x.hidden = x.dataset.papCorpo !== b.dataset.pap; });
    });
    // Abre na aba que combina com onde a pessoa está
    const inicial = noApp ? 'pc' : 'cel';
    guia.querySelector(`[data-pap="${inicial}"]`)?.click();
    (sync.querySelector('.v3-sync-passos') || sync.querySelector('.v3-sync-body')).after(guia);
  }

  /* ---------- 3. Backup em arquivo (com passo a passo) e outras saídas ---------- */
  if (prog) {
    prog.querySelector('summary').textContent = 'Backup em arquivo';
    prog.open = false;
    const acoes = prog.querySelector('.actions');
    const passo = document.createElement('div');
    passo.className = 'v3-passo-a-passo v3-backup-passos';
    passo.innerHTML = `<p>Um arquivo com todo o seu progresso. Serve para guardar uma cópia de segurança (antes de trocar de celular ou limpar os dados do app) e para levar o progresso entre versões diferentes do guia.</p>
      <p class="v3-pap-tit">Passo a passo</p>
      <ol>
        <li>Toque em <b>Exportar progresso</b> e escolha onde salvar o arquivo (por exemplo, Downloads ou Google Drive). O nome é GTA6_Progresso_ e a data.</li>
        <li>Leve o arquivo para o outro aparelho: Google Drive, e-mail, cabo USB ou WhatsApp (como documento).</li>
        <li>No outro aparelho, abra o menu <b>⋮</b> → <b>Configurações</b> → <b>Backup em arquivo</b> → <b>Importar progresso</b> e escolha o arquivo.</li>
        <li>As marcações se juntam com as que já estão lá. Nada que só existe naquele aparelho é apagado.</li>
      </ol>`;
    if (acoes) acoes.before(passo);
    // CSV e PDF vão para um quadro à parte: não são backup
    const outras = document.createElement('details');
    outras.className = 'guide-panel v3-cfg-outras';
    outras.innerHTML = '<summary>Planilha e impressão</summary><p class="v3-cfg-mini">Para consultar fora do guia. Estes arquivos não voltam para o app: para guardar o progresso, use o backup em arquivo.</p><div class="actions v3-cfg-acoes"></div>';
    for (const id of ['csvBtn', 'printBtn']) { const b = $(id); if (b) outras.querySelector('.v3-cfg-acoes').append(b); }
    prog.after(outras);
    // Este aparelho
    const ap = document.createElement('details');
    ap.className = 'guide-panel v3-cfg-aparelho';
    ap.innerHTML = '<summary>Este aparelho</summary>';
    if (nome) {
      const lab = nome.querySelector('label');
      if (lab) { lab.firstChild.textContent = 'Nome que aparece para o outro lado quando você sincroniza: '; ap.append(lab); }
      nome.remove();
    }
    outras.after(ap);
  }

  // "Como usar" é sobre o app: vai para a tela Sobre o guia
  const como = [...settings.querySelectorAll('details.guide-panel')].find((d) => /Como usar/.test(d.querySelector('summary')?.textContent || ''));
  if (como && $('sources')) {
    como.className = 'v2-about v3-como-usar';
    const corpo = document.createElement('div');
    corpo.className = 'v2-about-body';
    [...como.childNodes].filter((n) => n.nodeName !== 'SUMMARY').forEach((n) => corpo.append(n));
    como.append(corpo);
    $('sources').before(como);
  }

  /* ---------- 4. Sobre o guia: só o que é do app ---------- */
  const head = document.querySelector('.v2-more-head');
  if (head) {
    head.querySelector('h2').textContent = 'Sobre o guia';
    head.querySelector('p').innerHTML = 'Como usar, o que o guia inclui, fontes e créditos. Atualização e backup ficam em <button type="button" class="v3-link-cfg">Configurações</button> (menu ⋮).';
    head.querySelector('.v3-link-cfg').addEventListener('click', abrir);
  }

  /* ---------- 5. Menu ⋮ (três pontinhos na vertical): Configurações e Sobre o guia no fim ---------- */
  const more = $('v2More');
  if (more) {
    more.innerHTML = svg('M12 5h.01 M12 12h.01 M12 19h.01');
    more.setAttribute('aria-label', 'Menu: atalhos, Configurações e Sobre o guia');
    more.classList.add('v3-kebab');
  }
  const INFO = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v5 M12 8h.01';
  const menu = document.querySelector('.v3-menu');
  if (menu) {
    const sobre = menu.querySelector('[data-v3-menu="sources"]');
    const sep = document.createElement('div');
    sep.className = 'v3-menu-sep';
    sep.setAttribute('role', 'separator');
    const item = document.createElement('button');
    item.type = 'button';
    item.dataset.v3Menu = 'config';
    item.innerHTML = `${svg(ENGRENAGEM)}<span>Configurações</span>`;
    menu.append(sep, item);
    if (sobre) { sobre.innerHTML = `${svg(INFO)}<span>Sobre o guia</span>`; menu.append(sobre); }
  }

  let voltando = false;
  window.addEventListener('popstate', () => { voltando = true; setTimeout(() => { voltando = false; }, 0); }, true);
  const prev = setTab;
  window.setTab = setTab = function (t) {
    // Entrar em Configurações cria um passo no histórico: o "voltar" do Android retorna para onde você estava.
    if (t === 'config' && !voltando && tela.hidden && !document.body.classList.contains('v2-view-home')) {
      try { history.pushState(history.state, ''); } catch (_) { /* segue */ }
    }
    const r = prev.apply(this, arguments);
    tela.hidden = t !== 'config';
    if (t === 'config') { contarMapa(); try { atualizarLembrete(); } catch (_) { /* ainda montando */ } window.scrollTo({ top: 0, behavior: 'instant' }); }
    return r;
  };
  function abrir() { setTab('config'); }
  window.leonidaAbrirConfig = abrir;

  /* ---------- 6. Lembrete de backup: 7 dias com progresso e sem nenhuma cópia fora do aparelho ---------- */
  const DIA = 864e5;
  const ld = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
  const st = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* cheio */ } };
  if (!ld('leonida-primeiro-uso-v1')) st('leonida-primeiro-uso-v1', Date.now());
  const lembrete = document.createElement('div');
  lembrete.className = 'v3-lembrete';
  lembrete.hidden = true;
  lembrete.setAttribute('role', 'status');
  $('cfgProgresso').before(lembrete);
  function ultimaCopia() {
    const s = ld('leonida-sync-ultima-v1');
    return Math.max(Number(ld('leonida-backup-ultimo-v1')) || 0, (s && Number(s.em)) || 0);
  }
  function precisa() {
    const marc = window.LeonidaSync ? window.LeonidaSync.atomos().size : 0;
    if (marc < 20) return 0;
    const ref = ultimaCopia() || Number(ld('leonida-primeiro-uso-v1')) || Date.now();
    if (Date.now() < (Number(ld('leonida-lembrete-adiado-v1')) || 0)) return 0;
    const dias = Math.floor((Date.now() - ref) / DIA);
    return dias >= 7 ? dias : 0;
  }
  function atualizarLembrete() {
    const dias = precisa();
    if (more) more.classList.toggle('v3-ponto', Boolean(dias));
    const it = menu && menu.querySelector('[data-v3-menu="config"]');
    if (it) it.classList.toggle('v3-ponto', Boolean(dias));
    lembrete.hidden = !dias;
    if (!dias) return;
    const nunca = !ultimaCopia();
    lembrete.innerHTML = `<p><b>${nunca ? 'Seu progresso ainda não tem cópia.' : `Faz ${dias} dias que você não guarda uma cópia do progresso.`}</b> Ele fica só neste aparelho: se trocar de celular, formatar ou limpar os dados do app, ele se perde.</p>
      <div class="v3-sync-acoes"><button type="button" class="v3-sync-btn" data-l="exp">Exportar agora</button><button type="button" class="v3-sync-btn v3-sync-sec" data-l="env">Enviar para outro aparelho</button><button type="button" class="v3-sync-btn v3-sync-sec" data-l="dep">Lembrar depois</button></div>`;
  }
  lembrete.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-l]'); if (!b) return;
    if (b.dataset.l === 'dep') st('leonida-lembrete-adiado-v1', Date.now() + 7 * DIA);
    else if (b.dataset.l === 'exp') { if (prog) prog.open = true; $('exportBtn')?.click(); }
    else { $('syncPanel').open = true; $('syncEnviar')?.click(); $('syncPanel').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    atualizarLembrete();
  });
  window.leonidaLembreteBackup = atualizarLembrete;
  setTimeout(atualizarLembrete, 2000);
})();
