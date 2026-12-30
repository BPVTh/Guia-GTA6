/* Guia de Leonida — sincronizar o progresso entre o app e o site (GitHub Pages), sem servidor.

   Como funciona:
   - Cada marcação vira um "átomo" (etapa feita, ponto achado, contador, anotação, favorito…).
   - O guia anota a hora (em segundos) em que cada átomo mudou, inclusive quando foi DESMARCADO.
   - Para sincronizar, um lado gera um código (ou link) com os seus átomos e as horas; o outro lado
     junta: em cada átomo vale a mudança mais recente. Sem hora registrada (marcações antigas),
     o que estiver marcado em qualquer um dos lados fica marcado, e o contador fica com o maior valor.
   - O código usa a posição de cada item no catálogo desta versão (fica bem menor). Por isso o app e
     o site precisam estar na mesma versão para o código; o arquivo de backup funciona entre versões. */
(function () {
  if (typeof DATA === 'undefined' || typeof state === 'undefined') return;

  const RKEY = 'leonida-sync-relogio-v1';   // átomo -> segundo da última mudança
  const BKEY = 'leonida-sync-base-v1';      // como os átomos estavam na última conferência
  const AKEY = 'leonida-aparelho-v1';       // nome deste aparelho
  const LKEY = 'leonida-sync-ultima-v1';    // última sincronização feita
  const CKEY = 'leonida-conferencia-v1';
  const PKEY = 'leonida-meus-filtros-v1';
  const SITE = 'https://bpvth.github.io/Guia-GTA6/';
  const PREFIXO = 'LEO1.';
  const nativo = window.LeonidaAndroid || null;
  const noApp = Boolean(nativo);
  const TIPOS = 'dscnpfmukq';
  const FLAG = new Set(['d', 's', 'p', 'f']);

  const ld = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (_) { return d; } };
  const st = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } };
  const agora = () => Math.floor(Date.now() / 1000);
  const fmtN = (n) => Number(n).toLocaleString('pt-BR');
  const pl = (n, um, varios) => fmtN(n) + ' ' + (n === 1 ? um : varios);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const quando = (ms) => { const d = new Date(ms); return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  const temMapa = () => typeof mapProgress !== 'undefined' && mapProgress;

  function versao() {
    try { const at = window.LeonidaAtualizador; if (at && at.appVersion) return at.appVersion() || ''; } catch (_) { /* sem app */ }
    return window.LEONIDA_VERSAO || '';
  }
  function nomeAparelho() {
    const n = ld(AKEY, null);
    if (n && typeof n.nome === 'string' && n.nome) return n.nome;
    return noApp ? 'Celular (app)' : (/Android|iPhone|iPad/i.test(navigator.userAgent) ? 'Site no celular' : 'Site no computador');
  }

  /* ---------- 1. Átomos: o progresso inteiro numa lista simples ---------- */
  function atomos() {
    const a = new Map();
    for (const [id, v] of Object.entries(state)) {
      if (!v || typeof v !== 'object') continue;
      if (v.done) a.set('d|' + id, 1);
      if (v.steps && typeof v.steps === 'object') for (const [s, ok] of Object.entries(v.steps)) if (ok === true) a.set('s|' + id + '|' + s, 1);
      const c = Math.floor(Number(v.count) || 0);
      if (c > 0) a.set('c|' + id, c);
      if (typeof v.note === 'string' && v.note) a.set('n|' + id, v.note);
    }
    if (temMapa()) {
      for (const id of mapProgress.found || []) a.set('p|' + id, 1);
      for (const id of mapProgress.fav || []) a.set('f|' + id, 1);
      for (const [id, t] of Object.entries(mapProgress.notes || {})) if (typeof t === 'string' && t) a.set('m|' + id, t);
      for (const p of mapProgress.custom || []) if (p && p.id) a.set('u|' + p.id, JSON.stringify(p));
    }
    const conf = ld(CKEY, {});
    if (conf && typeof conf === 'object') for (const [k, v] of Object.entries(conf)) if (v !== '' && v != null) a.set('k|' + k, String(v));
    const pre = ld(PKEY, []);
    if (Array.isArray(pre)) for (const p of pre) if (p && typeof p.nome === 'string' && p.nome) a.set('q|' + p.nome, JSON.stringify(p));
    return a;
  }

  let rel = ld(RKEY, {});
  if (!rel || typeof rel !== 'object' || Array.isArray(rel)) rel = {};
  let base = ld(BKEY, null);
  let aplicando = false;

  /* Compara com a última conferência e anota a hora do que mudou (marcado ou desmarcado). */
  function marcar() {
    if (aplicando) return;
    const a = atomos();
    if (!base || typeof base !== 'object') { base = Object.fromEntries(a); st(BKEY, base); return; }
    const t = agora();
    let mud = false;
    for (const [k, v] of a) if (base[k] !== v) { rel[k] = t; mud = true; }
    for (const k of Object.keys(base)) if (!a.has(k)) { rel[k] = t; mud = true; }
    if (mud) { base = Object.fromEntries(a); st(BKEY, base); st(RKEY, rel); }
  }
  // Toda gravação do guia passa por aqui; o resto (conferência, Meus filtros) é visto a cada poucos segundos.
  if (typeof save === 'function') { const prev = save; window.save = save = function () { const r = prev.apply(this, arguments); marcar(); return r; }; }
  if (typeof saveMapProgress === 'function') { const prev = saveMapProgress; window.saveMapProgress = saveMapProgress = function () { const r = prev.apply(this, arguments); marcar(); return r; }; }
  setInterval(marcar, 5000);
  document.addEventListener('visibilitychange', marcar);
  window.addEventListener('pagehide', marcar);

  /* ---------- 2. Pacote, código e link ---------- */
  function itensAtuais() {
    marcar();
    const a = atomos(), itens = [];
    for (const [k, v] of a) itens.push([k, rel[k] || 0, v]);
    for (const [k, ts] of Object.entries(rel)) if (!a.has(k) && ts > 0) itens.push([k, ts, null]);
    return itens;
  }
  function pacote() { return { g: 'leonida-sync', v: 1, de: nomeAparelho(), em: Date.now(), ver: versao(), itens: itensAtuais() }; }

  let dic = null;
  function dicionario() {
    if (dic) return dic;
    const ids = new Set(DATA.entries.map((e) => e.id));
    for (const p of ((window.LEONIDA_CARTOGRAPHY || {}).pins || [])) ids.add(p.id);
    const lista = [...ids].sort();
    let h = 0x811c9dc5;
    for (const id of lista) for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    dic = { lista, pos: new Map(lista.map((id, i) => [id, i])), h: (h >>> 0).toString(36) + '.' + lista.length.toString(36) };
    return dic;
  }

  /* Compacta: por tipo, ordena por hora; dentro da mesma hora, as posições viram diferenças pequenas. */
  function compactar(p) {
    const D = dicionario(), t = {};
    for (const [k, ts, v] of p.itens) {
      const tipo = k[0], resto = k.slice(2);
      let id = resto, sub = null;
      if (tipo === 's') { const i = resto.lastIndexOf('|'); id = resto.slice(0, i); sub = resto.slice(i + 1); }
      const ref = D.pos.has(id) ? D.pos.get(id) : id;
      (t[tipo] = t[tipo] || []).push({ ref, sub, ts, v });
    }
    const out = {};
    for (const [tipo, lista] of Object.entries(t)) {
      lista.sort((a, b) => a.ts - b.ts || (typeof a.ref === 'number' && typeof b.ref === 'number' ? a.ref - b.ref : String(a.ref).localeCompare(String(b.ref))));
      const R = [], T = [], V = [], S = [];
      let lts = 0, lref = 0, temV = false;
      for (const it of lista) {
        T.push(it.ts - lts);
        if (it.ts !== lts) lref = 0;
        lts = it.ts;
        if (typeof it.ref === 'number') { R.push(it.ref - lref); lref = it.ref; } else R.push(String(it.ref));
        if (tipo === 's') S.push(it.sub);
        if (FLAG.has(tipo)) { V.push(it.v == null ? 0 : 1); if (it.v == null) temV = true; } else { V.push(it.v); temV = true; }
      }
      out[tipo] = { R, T };
      if (temV) out[tipo].V = V;
      if (S.length) out[tipo].S = S;
    }
    return { g: 'leonida-sync', v: 1, h: D.h, de: p.de, em: p.em, ver: p.ver, t: out };
  }
  function expandir(c) {
    const D = dicionario();
    if (c.h !== D.h) {
      const erro = new Error('versao');
      erro.ver = c.ver || '';
      throw erro;
    }
    const itens = [];
    for (const [tipo, b] of Object.entries(c.t || {})) {
      if (!TIPOS.includes(tipo) || !b || !Array.isArray(b.R) || !Array.isArray(b.T)) continue;
      let lts = 0, lref = 0;
      for (let i = 0; i < b.R.length; i++) {
        const ts = lts + (Number(b.T[i]) || 0);
        if (ts !== lts) lref = 0;
        lts = ts;
        let id;
        if (typeof b.R[i] === 'number') { lref += b.R[i]; id = D.lista[lref]; } else id = String(b.R[i]);
        if (!id) continue;
        let k = tipo + '|' + id;
        if (tipo === 's') k += '|' + String((b.S || [])[i] ?? '');
        let v;
        if (FLAG.has(tipo)) v = b.V && b.V[i] === 0 ? null : 1; else v = b.V ? b.V[i] : null;
        itens.push([k, ts, v]);
      }
    }
    return { g: 'leonida-sync', v: 1, de: c.de, em: c.em, ver: c.ver, itens };
  }

  const b64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const deb64 = (s) => { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  async function fluxo(bytes, tipo, comprimir) {
    const s = new Blob([bytes]).stream().pipeThrough(comprimir ? new CompressionStream(tipo) : new DecompressionStream(tipo));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  const podeComprimir = typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';

  async function gerarCodigo() {
    const json = new TextEncoder().encode(JSON.stringify(compactar(pacote())));
    if (podeComprimir) return PREFIXO + 'z' + b64(await fluxo(json, 'deflate-raw', true));
    return PREFIXO + 'j' + b64(json);
  }
  async function lerCodigo(texto) {
    const m = String(texto || '').match(/LEO1\.([zj])([A-Za-z0-9_-]{8,})/);
    if (!m) throw new Error('sem-codigo');
    let bytes = deb64(m[2]);
    if (m[1] === 'z') {
      if (!podeComprimir) throw new Error('navegador');
      bytes = await fluxo(bytes, 'deflate-raw', false);
    }
    const c = JSON.parse(new TextDecoder().decode(bytes));
    if (!c || c.g !== 'leonida-sync' || c.v !== 1) throw new Error('formato');
    return expandir(c);
  }

  /* ---------- 3. Juntar ---------- */
  const valido = (k, v) => {
    if (typeof k !== 'string' || k.length > 400 || !TIPOS.includes(k[0]) || k[1] !== '|') return false;
    if (v == null) return true;
    const t = k[0];
    if (FLAG.has(t)) return v === 1;
    if (t === 'c') return Number.isInteger(v) && v > 0 && v < 1e7;
    if (t === 'u') { try { const p = JSON.parse(v); return p && typeof p.id === 'string' && p.id === k.slice(2) && p.id.startsWith('personal-'); } catch (_) { return false; } }
    if (t === 'q') { try { const p = JSON.parse(v); return p && p.nome === k.slice(2); } catch (_) { return false; } }
    return typeof v === 'string' && v.length <= 20000;
  };

  function comparar(itens) {
    marcar();
    const a = atomos(), res = new Map(a), relN = { ...rel };
    const conta = { novos: 0, removidos: 0, alterados: 0, iguais: 0, novosMapa: 0, novosGuia: 0 };
    for (const it of Array.isArray(itens) ? itens : []) {
      if (!Array.isArray(it)) continue;
      const [k, tsR, v] = it, ts = Math.max(0, Math.floor(Number(tsR) || 0));
      if (!valido(k, v)) continue;
      const tl = rel[k] || 0, vl = a.has(k) ? a.get(k) : null;
      let toma;
      if (ts > tl) toma = true;
      else if (ts < tl) toma = false;
      else toma = (vl == null && v != null) || (k[0] === 'c' && v != null && vl != null && v > vl);
      if (!toma || v === vl) { if (v === vl) { conta.iguais++; if (ts > tl) relN[k] = ts; } continue; }
      if (v == null) { res.delete(k); conta.removidos++; } else {
        if (vl == null) { conta.novos++; if (k[0] === 'p' || k[0] === 'f' || k[0] === 'm' || k[0] === 'u') conta.novosMapa++; else conta.novosGuia++; } else conta.alterados++;
        res.set(k, v);
      }
      relN[k] = ts;
    }
    return { res, relN, conta };
  }

  function aplicar(res) {
    aplicando = true;
    try {
      // Guia (checklist): só os campos que a sincronização conhece; o resto de cada registro fica como está.
      const porId = new Map();
      const pega = (id) => { if (!porId.has(id)) porId.set(id, { done: false, steps: {}, count: 0, note: '' }); return porId.get(id); };
      for (const id of Object.keys(state)) pega(id);
      const mapa = { found: [], fav: [], notes: {}, custom: [] }, conf = {}, pre = [];
      for (const [k, v] of res) {
        const t = k[0], resto = k.slice(2);
        if (t === 'd') pega(resto).done = true;
        else if (t === 's') { const i = resto.lastIndexOf('|'); pega(resto.slice(0, i)).steps[resto.slice(i + 1)] = true; }
        else if (t === 'c') pega(resto).count = v;
        else if (t === 'n') pega(resto).note = v;
        else if (t === 'p') mapa.found.push(resto);
        else if (t === 'f') mapa.fav.push(resto);
        else if (t === 'm') mapa.notes[resto] = v;
        else if (t === 'u') { try { mapa.custom.push(JSON.parse(v)); } catch (_) { /* ignora */ } }
        else if (t === 'k') conf[resto] = v;
        else if (t === 'q') { try { pre.push(JSON.parse(v)); } catch (_) { /* ignora */ } }
      }
      for (const [id, n] of porId) {
        const o = state[id] && typeof state[id] === 'object' ? state[id] : {};
        if (!state[id] && !n.done && !n.count && !n.note && !Object.keys(n.steps).length) continue;
        o.done = n.done; o.steps = n.steps; o.count = n.count; o.note = n.note;
        state[id] = o;
      }
      if (temMapa()) {
        const v = typeof validateMapProgress === 'function' ? validateMapProgress(mapa) : mapa;
        mapProgress.found = v.found; mapProgress.fav = v.fav; mapProgress.notes = v.notes; mapProgress.custom = v.custom;
        if (typeof saveMapProgress === 'function') saveMapProgress();
      }
      st(CKEY, conf);
      st(PKEY, pre.slice(0, 30));
      if (typeof save === 'function') save();
      try { if (typeof render === 'function') render(); } catch (_) { /* tela não aberta */ }
      try { if (typeof refreshMapResults === 'function') refreshMapResults(false); } catch (_) { /* mapa não aberto */ }
      try { if (typeof redrawMarkers === 'function') redrawMarkers(); } catch (_) { /* mapa não aberto */ }
    } finally { aplicando = false; }
    base = Object.fromEntries(atomos());
    st(BKEY, base);
  }

  function juntar(p) {
    const c = comparar(p.itens);
    aplicar(c.res);
    rel = c.relN;
    st(RKEY, rel);
    st(LKEY, { com: String(p.de || 'outro aparelho').slice(0, 60), em: Date.now(), de: p.em || 0 });
    try { mostrarUltima(); } catch (_) { /* tela ainda não montada */ }
    try { window.leonidaLembreteBackup && window.leonidaLembreteBackup(); } catch (_) { /* segue */ }
    return c.conta;
  }

  /* ---------- 4. Tela: "Sincronizar app e site" ---------- */
  const painel = document.createElement('details');
  painel.className = 'guide-panel v3-sync';
  painel.id = 'syncPanel';
  painel.open = true;
  painel.innerHTML = `<summary>Sincronizar app e site</summary>
    <div class="v3-sync-body">
      <p class="v3-sync-intro">Junta o que você marcou no <b>app do celular</b> com o que marcou no <b>site</b> (ou em outro aparelho). Vale a mudança mais recente de cada item: o que você marcou em qualquer lado fica marcado, e o que desmarcou por último também é desmarcado do outro lado. Vão juntos etapas, contadores, pontos do mapa, favoritos, anotações, pontos seus, a conferência com o menu do jogo e os Meus filtros.</p>
      <p class="v3-sync-ultima" id="syncUltima"></p>
      <div class="v3-sync-passos">
        <div class="v3-sync-passo"><b>1. No aparelho que tem o progresso</b><button type="button" class="v3-sync-btn" id="syncEnviar">Enviar meu progresso</button></div>
        <div class="v3-sync-passo"><b>2. No outro aparelho</b><button type="button" class="v3-sync-btn v3-sync-sec" id="syncReceber">Receber progresso</button></div>
      </div>
      <p class="v3-sync-dica">Para os dois lados ficarem iguais, faça nos dois sentidos: envie do celular e junte no site; depois envie do site e junte no celular.</p>
      <div class="v3-sync-caixa" id="syncCaixa" hidden></div>
      <details class="v3-sync-nome"><summary>Nome deste aparelho</summary><label>Aparece para o outro lado quando você envia: <input id="syncNome" maxlength="40" placeholder="${esc(nomeAparelho())}"></label></details>
    </div>`;
  const progresso = document.getElementById('guideProgress');
  if (progresso) progresso.before(painel); else document.body.append(painel);
  const caixa = painel.querySelector('#syncCaixa');
  const $s = (id) => painel.querySelector('#' + id);

  function mostrarUltima() {
    const u = ld(LKEY, null);
    $s('syncUltima').textContent = u && u.em ? `Última sincronização: com ${u.com}, em ${quando(u.em)}.` : 'Você ainda não sincronizou este aparelho.';
  }
  mostrarUltima();
  { const n = ld(AKEY, null); if (n && n.nome) $s('syncNome').value = n.nome; }
  $s('syncNome').addEventListener('change', (ev) => { const v = ev.target.value.trim().slice(0, 40); st(AKEY, { nome: v }); });

  async function copiar(texto) {
    if (nativo && nativo.copiar) { nativo.copiar(texto); return true; }
    try { await navigator.clipboard.writeText(texto); return true; } catch (_) { /* tenta o jeito antigo */ }
    const t = document.createElement('textarea'); t.value = texto; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.append(t); t.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
    t.remove();
    return ok;
  }
  const guardou = () => { st('leonida-backup-ultimo-v1', Date.now()); try { window.leonidaLembreteBackup && window.leonidaLembreteBackup(); } catch (_) { /* segue */ } };
  const aviso = (el, msg) => { el.textContent = msg; clearTimeout(el._t); el._t = setTimeout(() => { el.textContent = ''; }, 4000); };

  async function telaEnviar() {
    caixa.hidden = false;
    caixa.innerHTML = '<p>Preparando o código…</p>';
    let codigo;
    try { codigo = await gerarCodigo(); } catch (e) { caixa.innerHTML = '<p class="v3-sync-erro">Não foi possível gerar o código neste navegador. Use o arquivo: “Exportar progresso”, logo abaixo.</p>'; return; }
    const link = SITE + '#sync=' + codigo;
    const ats = atomos().size;
    const msg = `Meu progresso no Guia de Leonida (${nomeAparelho()}, ${quando(Date.now())}).\nNo computador, abra o link: ${link}\nNo app: toque em Receber progresso e cole esta mensagem.`;
    const grande = link.length > 60000;
    caixa.innerHTML = `<p><b>${pl(ats, 'marcação', 'marcações')}</b> ${ats === 1 ? 'pronta' : 'prontas'} para enviar · código com ${fmtN(codigo.length)} caracteres.</p>
      ${noApp
        ? `<p>Mande para você mesmo (WhatsApp, Telegram, e-mail…). No computador, é só abrir o link da mensagem: o site já abre pronto para juntar.</p>
           <div class="v3-sync-acoes"><button type="button" class="v3-sync-btn" data-s="share">Compartilhar</button><button type="button" class="v3-sync-btn v3-sync-sec" data-s="copy">Copiar mensagem</button></div>`
        : `<p>Abra o <b>app</b> no celular, toque em <b>Receber progresso</b> e cole. Para chegar lá: mande a mensagem para você mesmo (WhatsApp Web, Telegram, e-mail) e copie no celular, ou toque no link que vai na mensagem.</p>
           <div class="v3-sync-acoes"><button type="button" class="v3-sync-btn" data-s="copy">Copiar mensagem</button><button type="button" class="v3-sync-btn v3-sync-sec" data-s="code">Copiar só o código</button>${navigator.share ? '<button type="button" class="v3-sync-btn v3-sync-sec" data-s="share">Compartilhar</button>' : ''}</div>`}
      ${grande ? '<p class="v3-sync-alerta">O código ficou grande: o WhatsApp pode cortar a mensagem. Se o outro lado disser que o código está incompleto, mande por e-mail ou use “Exportar progresso”.</p>' : ''}
      <p class="v3-sync-ok" role="status" aria-live="polite"></p>
      <textarea class="v3-sync-codigo" readonly rows="3">${esc(codigo)}</textarea>`;
    const ok = caixa.querySelector('.v3-sync-ok');
    caixa.querySelector('.v3-sync-codigo').addEventListener('focus', (ev) => ev.target.select());
    caixa.querySelector('.v3-sync-acoes').addEventListener('click', async (ev) => {
      const b = ev.target.closest('[data-s]'); if (!b) return;
      guardou();
      if (b.dataset.s === 'share') {
        if (nativo && nativo.compartilhar) { nativo.compartilhar(msg); return; }
        try { await navigator.share({ title: 'Progresso do Guia de Leonida', text: msg }); } catch (_) { /* cancelado */ }
        return;
      }
      const feito = await copiar(b.dataset.s === 'code' ? codigo : msg);
      aviso(ok, feito ? 'Copiado. Agora cole no outro aparelho.' : 'Não consegui copiar sozinho: segure no código abaixo e copie.');
    });
  }

  function telaReceber(texto) {
    caixa.hidden = false;
    caixa.innerHTML = `<p>Cole aqui a mensagem ou o código que você enviou do outro aparelho:</p>
      <textarea class="v3-sync-codigo" id="syncEntrada" rows="3" placeholder="LEO1.…"></textarea>
      <div class="v3-sync-acoes"><button type="button" class="v3-sync-btn v3-sync-sec" id="syncColar">Colar</button><button type="button" class="v3-sync-btn" id="syncVer">Conferir</button></div>
      <div id="syncPrevia"></div>`;
    const ent = $s('syncEntrada');
    if (texto) ent.value = texto;
    $s('syncColar').addEventListener('click', async () => {
      if (nativo && nativo.colar) { nativo.colar(); return; }
      try { ent.value = await navigator.clipboard.readText(); previa(); } catch (_) { ent.focus(); $s('syncPrevia').innerHTML = '<p class="v3-sync-erro">O navegador não deixou colar sozinho. Segure (ou clique com o botão direito) na caixa e escolha Colar.</p>'; }
    });
    $s('syncVer').addEventListener('click', previa);
    ent.addEventListener('paste', () => setTimeout(previa, 50));
    if (texto) previa();
  }
  window.leonidaColou = (texto) => { const ent = $s('syncEntrada'); if (!ent) return; ent.value = texto || ''; if (texto) previa(); else $s('syncPrevia').innerHTML = '<p class="v3-sync-erro">A área de transferência está vazia.</p>'; };

  async function previa() {
    const alvo = $s('syncPrevia'), texto = $s('syncEntrada').value;
    if (!texto.trim()) return;
    let p;
    try { p = await lerCodigo(texto); } catch (e) {
      const m = e && e.message;
      alvo.innerHTML = `<p class="v3-sync-erro">${m === 'versao'
        ? `O outro lado está em outra versão do guia${e.ver ? ` (${esc(e.ver)})` : ''}${versao() ? `, e este está na ${esc(versao())}` : ''}. Atualize os dois para a mesma versão e gere o código de novo. Se não der, use “Exportar progresso” e “Importar progresso”, que funcionam entre versões.`
        : m === 'sem-codigo' ? 'Não achei um código do Guia de Leonida nesse texto. Ele começa com LEO1.'
        : m === 'navegador' ? 'Este navegador é antigo demais para abrir o código. Atualize o navegador ou use o arquivo de backup.'
        : 'O código está incompleto ou foi cortado. Gere de novo e mande inteiro (por e-mail, se o WhatsApp cortar).'}</p>`;
      return;
    }
    const { conta } = comparar(p.itens);
    const mud = conta.novos + conta.removidos + conta.alterados;
    alvo.innerHTML = `<div class="v3-sync-resumo">
      <p>Vindo de <b>${esc(p.de || 'outro aparelho')}</b>${p.em ? `, gerado em ${esc(quando(p.em))}` : ''}.</p>
      ${mud ? `<ul>
        ${conta.novos ? `<li><b>${pl(conta.novos, 'marcação', 'marcações')}</b> que este aparelho ainda não tem${conta.novosMapa ? ` (${fmtN(conta.novosMapa)} no mapa)` : ''}</li>` : ''}
        ${conta.removidos ? `<li><b>${pl(conta.removidos, 'item', 'itens')}</b> que você desmarcou lá depois de marcar aqui: ${conta.removidos === 1 ? 'será desmarcado' : 'serão desmarcados'} aqui também</li>` : ''}
        ${conta.alterados ? `<li><b>${pl(conta.alterados, 'contador ou anotação', 'contadores ou anotações')}</b> mais ${conta.alterados === 1 ? 'recente' : 'recentes'}</li>` : ''}
      </ul>
      <p class="v3-sync-mini">Nada que só existe neste aparelho é apagado. Para mandar o que é daqui para lá, depois use “Enviar meu progresso” aqui.</p>
      <div class="v3-sync-acoes"><button type="button" class="v3-sync-btn" id="syncJuntar">Juntar agora</button><button type="button" class="v3-sync-btn v3-sync-sec" id="syncCancelar">Cancelar</button></div>`
      : '<p class="v3-sync-ok">Este aparelho já tem tudo o que veio do outro lado. Nada para juntar.</p>'}
    </div>`;
    if (!mud) { st(LKEY, { com: String(p.de || 'outro aparelho').slice(0, 60), em: Date.now(), de: p.em || 0 }); mostrarUltima(); return; }
    $s('syncCancelar').addEventListener('click', () => { caixa.hidden = true; caixa.innerHTML = ''; });
    $s('syncJuntar').addEventListener('click', () => {
      const r = juntar(p);
      mostrarUltima();
      caixa.innerHTML = `<p class="v3-sync-ok">Pronto! ${pl(r.novos, 'marcação nova', 'marcações novas')}${r.removidos ? `, ${pl(r.removidos, 'desmarcada', 'desmarcadas')}` : ''}${r.alterados ? `, ${pl(r.alterados, 'atualizada', 'atualizadas')}` : ''}.</p>
        <p>Para o outro lado ficar igual a este, toque em <b>Enviar meu progresso</b> e junte lá.</p>`;
    });
  }

  $s('syncEnviar').addEventListener('click', telaEnviar);
  $s('syncReceber').addEventListener('click', () => telaReceber(''));

  /* Chegou um código de fora: link aberto no site, mensagem compartilhada para o app ou link "Abrir no app". */
  function abrirPainel() {
    try { if (typeof window.leonidaAbrirConfig === 'function') window.leonidaAbrirConfig(); else if (typeof setTab === 'function') setTab('sources'); } catch (_) { /* segue */ }
    painel.open = true;
    setTimeout(() => window.scrollTo({ top: Math.max(0, painel.getBoundingClientRect().top + window.scrollY - 70), behavior: 'smooth' }), 120);
  }
  window.leonidaReceberSync = function (texto) {
    if (!/LEO1\.[zj]/.test(String(texto || ''))) return;
    abrirPainel();
    telaReceber(String(texto));
  };
  function doEndereco() {
    const m = location.hash.match(/[#&]sync=(LEO1\.[zj][A-Za-z0-9_-]+)/);
    if (!m) return;
    const codigo = m[1];
    try { history.replaceState(null, '', location.pathname + location.search); } catch (_) { /* segue */ }
    const go = () => {
      window.leonidaReceberSync(codigo);
      // Site aberto no celular Android: oferece abrir direto no app.
      if (!noApp && /Android/i.test(navigator.userAgent)) {
        const a = document.createElement('p');
        a.className = 'v3-sync-app';
        a.innerHTML = `Quer juntar no <b>app</b> em vez de neste navegador? <a class="v3-sync-btn" href="intent://sync#Intent;scheme=leonida;package=br.com.leonida.guia;S.codigo=${codigo};end">Abrir no app Guia de Leonida</a>`;
        caixa.prepend(a);
      }
    };
    if (document.readyState === 'complete') setTimeout(go, 300); else window.addEventListener('load', () => setTimeout(go, 300));
  }
  doEndereco();
  window.addEventListener('hashchange', doEndereco);

  /* ---------- 5. O arquivo de backup também passa a juntar pela regra nova ---------- */
  {
    const exp = document.getElementById('exportBtn'), imp = document.getElementById('importFile');
    if (exp && typeof download === 'function') exp.addEventListener('click', (ev) => {
      ev.stopImmediatePropagation();
      const p = pacote();
      download('GTA6_Progresso_' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify({ schema: 1, guide: 'gta6-regioes-capitulos', updated: DATA.updated, exported: new Date().toISOString(), progress: state, map: temMapa() ? mapProgress : undefined, sync: p }, null, 2), 'application/json');
      guardou();
      const s = document.getElementById('status'); if (s) s.textContent = 'Backup preparado. No outro aparelho, use Importar progresso: as marcações se juntam.';
    }, true);
    let repassando = false;
    if (imp) imp.addEventListener('change', async (ev) => {
      if (repassando) return;
      const f = ev.target.files && ev.target.files[0]; if (!f) return;
      ev.stopImmediatePropagation();
      let d = null; try { d = JSON.parse(await f.text()); } catch (_) { d = null; }
      if (!d || !d.sync || d.sync.g !== 'leonida-sync' || !Array.isArray(d.sync.itens)) {
        // Backup antigo (ou arquivo estranho): devolve para o importador de sempre.
        repassando = true;
        try { const dt = new DataTransfer(); dt.items.add(f); imp.files = dt.files; imp.dispatchEvent(new Event('change')); } finally { repassando = false; }
        return;
      }
      const r = juntar(d.sync);
      mostrarUltima();
      const s = document.getElementById('status');
      if (s) s.textContent = `Backup de ${d.sync.de || 'outro aparelho'} juntado: ${pl(r.novos, 'marcação nova', 'marcações novas')}${r.removidos ? `, ${pl(r.removidos, 'desmarcada', 'desmarcadas')}` : ''}${r.alterados ? `, ${pl(r.alterados, 'atualizada', 'atualizadas')}` : ''}.`;
      ev.target.value = '';
    }, true);
  }

  // Para testes e para outras partes do guia.
  window.LeonidaSync = { atomos, gerarCodigo, lerCodigo, comparar, juntar, pacote, compactar, expandir, marcar };
  marcar();
})();
