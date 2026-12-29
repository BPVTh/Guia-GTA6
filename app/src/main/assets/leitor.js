/* Guia de Leonida — "Ler telas do jogo".
   A pessoa escolhe fotos ou prints das listas do mapa do jogo (Roubos, Exploração, Colecionáveis…).
   O Android lê o texto (LeitorDeTelas.java, sem internet) e entrega aqui as linhas com a posição.
   Esta página reconhece o título da lista, a seção "Concluídos" / "Já foi roubado" e os nomes,
   acha as fichas e mostra uma tela de confirmação. Nada é marcado ou desmarcado sem a pessoa confirmar. */
(function () {
  'use strict';
  if (typeof DATA === 'undefined') return;
  const $ = (id) => document.getElementById(id);
  const n = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[’'`´]/g, '').replace(/[^a-z0-9& ]+/g, ' ').replace(/\s+/g, ' ').trim();

  /* Títulos das listas do jogo → categorias do app. badge: concluído aparece com ✓ no ícone. */
  const OPS = ['Operações criminosas'];
  const LISTAS = [
    [['saltos acrobaticos'], ['Saltos acrobáticos']],
    [['pontes aereas'], ['Acrobacias aéreas'], 'ponte aerea'],
    [['voos de faca'], ['Acrobacias aéreas'], 'voos de faca'],
    [['base jumps', 'base jump'], ['Base jumps']],
    [['roubos rapidos', 'ja foi roubado'], ['Roubos rápidos']],
    [['descobertas subaquaticas'], ['Descobertas subaquáticas']],
    [['curiosidades', 'pontos de interesse', 'esculturas', 'locais de waink'], ['WAiNK']],
    [['aros', 'baldes', 'ahol sniffs glue', 'colchoes', 'pneus', 'rodas', 'cadeiras', 'paletes', 'geladeiras', 'poltronas', 'tvs', 'conteineres', 'cones', 'carrinhos', 'barris'], ['Arte de rua do Ahol']],
    [['cestas de basquete', 'cestas'], ['Cestas de basquete']],
    [['lojas de penhores'], ['Roubos rápidos']],
    [['kolt e associados', 'kolt associados', 'kolteassociados', 'm7', 'kingfishers', 'la polilla negra', 'final chapter', 'san4san', 'outros'], OPS, null, true],
    [['bancos'], ['Bancos']],
    [['caixas eletronicos'], ['Caixas eletrônicos']],
    [['emprestimos rapidos', 'financeiras'], ['Empréstimos rápidos']],
    [['lojas de conveniencia'], ['Lojas de conveniência']],
    [['lojas de bebidas'], ['Lojas de bebidas']],
    [['corridas'], ['Corridas']],
    [['meteoritos'], ['Meteoritos']],
    [['flamingos', 'flamingos de cocaina'], ['Flamingos de cocaína']],
  ];
  const FEITO = /^(concluidos|concluidas|concluido|concluida|ja foi roubado|ja foram roubados|roubados)$/;
  const IGNORAR = /^(roubos|exploracao|colecionaveis|locais de interesse|atividades|historia|mapa|\d+ \d+)$/;

  /* Nomes que o jogo mostra diferente da ficha */
  const APELIDOS = {
    'Ponte Aérea: Mina de Ouro MacAlister': ['Ponte MacAlister'],
  };

  /* ---------- fichas candidatas ---------- */
  const marca = (e) => (window.leonidaMarcaEntrada ? window.leonidaMarcaEntrada(e) : '');
  let base = null, indice = null;
  function candidatos() {
    if (base) return base;
    base = DATA.entries.filter((e) => e.group === 'completar' && e.kind !== 'atlas' && marca(e) !== 'local').map((e) => {
      const t = String(e.title || '');
      const semConta = t.replace(/\s*·\s*\d+\s+de\s+\d+\s*$/, '');
      const depois = semConta.includes(':') ? semConta.slice(semConta.indexOf(':') + 1) : '';
      const chaves = [...new Set([t, semConta, depois, e.nameEN || '', ...(APELIDOS[t] || [])].map(n).filter((k) => k.length >= 3))];
      let ahol = null;
      const m = /geografias do lixo (.+)$/.exec(n(semConta));
      if (m) ahol = { tipo: m[1], bairro: n(e.hood || e.where || '') };
      return { e, chaves, ahol };
    });
    indice = new Map();
    base.forEach((c, i) => { for (const k of c.chaves) for (const w of k.split(' ')) if (w.length >= 4) { const pre = w.slice(0, 4); (indice.get(pre) || indice.set(pre, new Set()).get(pre)).add(i); } });
    return base;
  }

  function lev(a, b) {
    if (a === b) return 0;
    const m = a.length, k = b.length;
    if (!m) return k;
    if (!k) return m;
    let prev = Array.from({ length: k + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= k; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[k];
  }
  function nota(t, k) {
    if (t === k) return 1;
    const umaPalavra = !t.includes(' ');
    if (umaPalavra) return t.length >= 5 ? Math.max(0, 1 - lev(t, k) / Math.max(t.length, k.length)) : 0;
    if (t.length >= 8 && k.startsWith(t)) return 0.97;
    if (k.length >= 6 && t.startsWith(k + ' ')) return 0.9;
    if (t.length < 4) return 0;
    const corte = t.length < k.length ? k.slice(0, t.length) : k;
    const parcial = 1 - lev(t, corte) / Math.max(t.length, corte.length);
    const inteira = 1 - lev(t, k) / Math.max(t.length, k.length);
    return Math.max(inteira, t.length < k.length ? parcial - 0.03 : 0);
  }

  function limparLinha(txt) {
    let t = n(txt);
    // tira lixo do ícone lido como letras soltas no começo ("a", "6", "o", "&"…)
    for (let i = 0; i < 3; i++) {
      const m = /^(\S{1,2}) (.{4,})$/.exec(t);
      if (m && !/^(la|de|do|da|o|a|e)$/.test(m[1]) && !/^\d+$/.test(m[1])) t = m[2]; else break;
    }
    return t;
  }

  function variantes(txt) {
    const w = n(txt).split(' ').filter(Boolean);
    const out = new Map();
    for (let a = 0; a <= Math.min(3, w.length - 1); a++) {
      for (let b = 0; b <= Math.min(2, w.length - a - 1); b++) {
        const v = w.slice(a, w.length - b).join(' ');
        if (v.length >= 4 && !out.has(v)) out.set(v, a * 0.01 + b * 0.05);
      }
    }
    return [...out];
  }

  function acharFicha(txt, cats, usadas) {
    const vs = variantes(txt);
    if (!vs.length) return null;
    const todas = candidatos();
    const perto = new Set();
    for (const [v] of vs) for (const w of v.split(' ')) if (w.length >= 4) for (const i of indice.get(w.slice(0, 4)) || []) perto.add(i);
    let lista = [...perto].map((i) => todas[i]);
    if (cats) lista = lista.filter((c) => cats.includes(c.e.cat));
    // Arte do Ahol: "Aro 78 - Transversal" → tipo + bairro
    const ah = vs.map(([v]) => /^([a-z]+?)s? (\d+) (.+)$/.exec(v)).find(Boolean);
    if (ah) {
      const tipo = ah[1].slice(0, 3), bairro = ah[3];
      const opc = (cats ? todas.filter((c) => cats.includes(c.e.cat)) : todas).filter((c) => c.ahol && c.ahol.tipo.startsWith(tipo) && (c.ahol.bairro === bairro || nota(bairro, c.ahol.bairro) >= 0.85) && !usadas.has(c.e.id));
      if (opc.length) {
        opc.sort((a, b) => Number(isDone(a.e)) - Number(isDone(b.e)));
        return { e: opc[0].e, nota: 0.95, lido: txt };
      }
    }
    let melhor = null;
    for (const c of lista) {
      if (usadas.has(c.e.id)) continue;
      let s = 0;
      for (const k of c.chaves) for (const [v, pen] of vs) s = Math.max(s, nota(v, k) - pen - (v.split(' ').length < 2 && k.split(' ').length > 2 ? 0.1 : 0));
      if (s > (melhor?.nota || 0) || (melhor && s === melhor.nota && !isDone(c.e) && isDone(melhor.e))) melhor = { e: c.e, nota: s, lido: txt };
    }
    return melhor && melhor.nota >= 0.82 ? melhor : null;
  }

  function soMaiusculas(txt) {
    return n(String(txt).split(/\s+/).filter((w) => { const l = w.normalize('NFD').replace(/[^A-Za-z]/g, ''); return l.length >= 2 && l === l.toUpperCase(); }).join(' '));
  }
  function maiusculas(txt) {
    const letras = String(txt).replace(/[^A-Za-zÀ-ÿ]/g, '');
    if (letras.length < 2) return false;
    return letras.replace(/[^A-ZÀ-Þ]/g, '').length / letras.length > 0.8;
  }
  function lista(t) {
    const tt = ` ${t} `;
    for (const [nomes, cats, , badge] of LISTAS) {
      for (const nome of nomes) if (tt.includes(` ${nome} `)) return { cats, badge: Boolean(badge), nome };
    }
    return null;
  }

  /* ---------- cartas colecionáveis (Coleções) ---------- */
  // Tela de uma carta aberta: nome em cima + “Carta bronze da lenda… do Los Santos Corkers.”
  // Tela de uma coleção: “COLEÇÕES / VICE CITY FLAMINGOS” e os nomes impressos nas cartas que você já tem.
  let cartasIdx = null;
  function cartas() {
    if (cartasIdx) return cartasIdx;
    const sets = new Map();
    for (const e of DATA.entries) {
      if (e.cat !== 'Cartas colecionáveis') continue;
      const pt = String(e.title).split(': ')[0];
      const en = (/^(.*?) card\b/.exec(e.mapAlias || '') || [])[1] || pt;
      const pessoa = String(e.title).split(': ').slice(1).join(': ').replace(/(?: — lugar| ·) \d de \d$/, '').replace(/\s*\([^)]*\)\s*$/, '');
      const pessoaEN = ((/ card: (.*?)(?: \(|$)/.exec(e.mapAlias || '') || [])[1]) || pessoa;
      const variante = n((/\(([^)]*)\)(?:(?: — lugar| ·) \d de \d)?$/.exec(e.title) || [])[1] || '');
      const k = n(pt);
      const set = sets.get(k) || sets.set(k, { nomes: new Set([n(pt), n(en), n(en).replace(/^the /, '')]), pessoas: new Map() }).get(k);
      const chave = n(pessoa);
      const p = set.pessoas.get(chave) || set.pessoas.set(chave, { nomes: new Set([chave, n(pessoaEN)]), cartas: [] }).get(chave);
      p.cartas.push({ e, variante });
    }
    cartasIdx = [...sets.values()];
    // Palavra que só um time/coleção tem (corkers, flamingos, manatees…)
    const conta = new Map();
    for (const st of cartasIdx) for (const w of new Set([...st.nomes].flatMap((x) => x.split(' ')))) conta.set(w, (conta.get(w) || 0) + 1);
    for (const st of cartasIdx) st.marca = [...new Set([...st.nomes].flatMap((x) => x.split(' ')))].filter((w) => w.length >= 5 && conta.get(w) === 1).sort((a, b) => b.length - a.length)[0] || null;
    return cartasIdx;
  }
  const VAR = [
    [/\bbronze\b/, ['bronze']], [/\b(prateada|prata)\b/, ['prata']], [/\b(dourada|ouro)\b/, ['ouro']],
    [/\bcor de rosa\b|\brosa\b/, ['rosa', 'rosa esmaecida', 'cor de rosa']], [/\broxa\b/, ['roxa']], [/\bvermelh/, ['vermelho profunda', 'vermelha']],
    [/\bazul clara\b/, ['azul clara']], [/\bazul marinho\b/, ['azul marinho']], [/\bazul\b/, ['azul']], [/\blaranja clara\b/, ['laranja clara']],
    [/\blaranja\b/, ['laranja']], [/\bverde\b/, ['verde', 'cerceta']], [/\bamarela\b/, ['amarela']], [/\bbranca\b/, ['branca']], [/\bbordo\b/, ['bordo']],
  ];
  function acharSet(txt) {
    const t = ` ${txt} `, junto = txt.replace(/ /g, '');
    let melhor = null;
    for (const s of cartas()) for (const nm of s.nomes) if (nm.length >= 5 && (t.includes(` ${nm} `) || junto.includes(nm.replace(/ /g, ''))) && (!melhor || nm.length > melhor[1])) melhor = [s, nm.length];
    if (melhor) return melhor[0];
    // O OCR pode quebrar o nome do time com sujeira no meio: vale a palavra que só aquele time tem
    const achados = cartas().filter((s) => s.marca && junto.includes(s.marca));
    return achados.length === 1 ? achados[0] : null;
  }
  // Título de coleção numa linha só (o OCR às vezes erra uma letra: NARGOS)
  function setDaLinha(t) {
    let melhor = null;
    for (const s of cartas()) for (const nm of s.nomes) if (nm.length >= 6) { const x = nota(t, nm); if (x >= 0.85 && (!melhor || x > melhor[1])) melhor = [s, x]; }
    return melhor && melhor[0];
  }
  function acharPessoa(set, txt) {
    const t = ` ${txt} `;
    let melhor = null;
    for (const p of set.pessoas.values()) for (const nm of p.nomes) {
      if (nm.length < 3) continue;
      const ok = t.includes(` ${nm} `) || (nm.length >= 8 && txt.split(' ').some((_, i, w) => nota(w.slice(i, i + nm.split(' ').length).join(' '), nm) >= 0.86));
      if (ok && (!melhor || nm.length > melhor[1])) melhor = [p, nm.length];
    }
    return melhor && melhor[0];
  }
  function analisarCarta(img) {
    const linhas = (img.lines || []).slice().sort((a, b) => (a.y - b.y) || (a.x - b.x));
    const tudo = n(linhas.map((l) => l.t).join(' '));
    const marcar = [];
    // Uma carta aberta
    const desc = /\bcarta (.{0,80}?)\b(do|da|dos|das)\b/.exec(tudo);
    if (desc && /\b(jogador|jogadora|lenda|danca|dancarina|artista|lutador|lutadora|heroi|personagem|quadrinho|beisebol|basquete|futebol|hoquei|voltar)\b/.test(tudo)) {
      const set = acharSet(tudo);
      const p = set && acharPessoa(set, tudo);
      if (p) {
        const frase = (/\bcarta [^.]{0,120}/.exec(tudo) || [''])[0];
        let opc = p.cartas;
        if (opc.length > 1) {
          const v = VAR.find(([re]) => re.test(frase));
          const filtradas = v ? opc.filter((c) => v[1].includes(c.variante)) : [];
          if (filtradas.length) opc = filtradas;
        }
        if (opc.length === 1 || opc.every((c) => /lugar \d de/.test(c.e.title))) {
          marcar.push({ e: opc[0].e, nota: 1, motivo: 'carta aberta na coleção', certo: true });
        } else {
          for (const c of opc) marcar.push({ e: c.e, nota: 0.9, motivo: 'confira qual versão você tem', certo: false });
        }
        return { titulo: 'Cartas colecionáveis', marcar, conflitos: [], semFicha: [], vistos: marcar };
      }
    }
    // Uma coleção aberta (grade de cartas)
    let setGrade = null;
    for (const l of linhas.slice(0, 6)) { setGrade = setDaLinha(n(l.t)); if (setGrade) break; }
    if (setGrade || /\bcolecoes\b/.test(tudo)) {
      const set = setGrade || acharSet(tudo);
      if (!set) return null;
      const usadas = new Set();
      for (const l of linhas) {
        const t = n(l.t);
        if (!t || /colecoes|indisponivel/.test(t)) continue;
        const p = acharPessoa(set, t);
        if (!p || usadas.has(p)) continue;
        usadas.add(p);
        if (p.cartas.length === 1 || p.cartas.every((c) => /lugar \d de/.test(c.e.title))) marcar.push({ e: p.cartas[0].e, nota: 0.95, motivo: 'aparece na coleção', certo: true });
        else for (const c of p.cartas) marcar.push({ e: c.e, nota: 0.9, motivo: 'tem versões: abra a carta no jogo e confira qual é', certo: false });
      }
      return { titulo: 'Cartas colecionáveis', marcar, conflitos: [], semFicha: [], vistos: marcar };
    }
    return null;
  }

  /* ---------- análise de uma imagem ---------- */
  function analisar(img) {
    const rc = analisarCarta(img);
    if (rc) return rc;
    const r1 = analisar1(img, null);
    if (r1.titulo) return r1;
    // Sem título legível: descobre a lista pela categoria que mais aparece entre os nomes bem lidos.
    const cont = new Map();
    for (const x of [...r1.marcar, ...r1.conflitos, ...r1.vistos]) if (x.nota >= 0.9) cont.set(x.e.cat, (cont.get(x.e.cat) || 0) + 1);
    const top = [...cont].sort((a, b) => b[1] - a[1])[0];
    const total = [...cont.values()].reduce((a, b) => a + b, 0);
    if (top && top[1] >= 2 && top[1] / total >= 0.6) {
      const li = LISTAS.find(([, cats]) => cats.includes(top[0]));
      return analisar1(img, { cats: [top[0]], badge: Boolean(li && li[3]), nome: top[0] });
    }
    // Sem como saber a lista: só aceita nomes lidos quase perfeitos.
    r1.marcar = r1.marcar.filter((x) => x.nota >= 0.95);
    r1.conflitos = r1.conflitos.filter((x) => x.nota >= 0.95);
    return r1;
  }

  function analisar1(img, inicial) {
    const linhas = (img.lines || []).slice().sort((a, b) => (a.y - b.y) || (a.x - b.x));
    const alturas = linhas.map((l) => l.h).sort((a, b) => a - b);
    const hMed = alturas[Math.floor(alturas.length / 2)] || 20;
    const usadas = new Set();
    let atual = inicial, feito = false, titulo = inicial ? inicial.nome : '';
    const marcar = [], conflitos = [], semFicha = [], vistos = [];
    for (const l of linhas) {
      const t = limparLinha(l.t);
      if (!t) continue;
      const up = soMaiusculas(l.t);
      if (up) {
        if (/(^| )(concluidos|concluidas|ja foi roubado|ja foram roubados)( |$)/.test(up)) { feito = true; if (!atual && /roub/.test(up)) atual = lista('ja foi roubado'); continue; }
        const li = up.length >= 2 ? lista(up) : null;
        if (li) { atual = li; feito = false; titulo = li.nome; continue; }
        if (IGNORAR.test(up) && maiusculas(l.t)) continue;
      }
      if (IGNORAR.test(t)) continue;
      const cats = atual ? atual.cats : null;
      const r = acharFicha(l.t, cats, usadas);
      if (!r) {
        const toks = t.split(' ');
        if (feito && /[a-z]{4,}/.test(t) && toks.filter((x) => x.length >= 3).length >= toks.length / 2) semFicha.push(l.t);
        continue;
      }
      usadas.add(r.e.id);
      vistos.push({ e: r.e, nota: r.nota });
      const icone = atual && atual.badge && (l.tr - l.bl > 0.12 && l.tr > 0.15);
      if (feito || icone) marcar.push({ e: r.e, nota: r.nota, motivo: feito ? 'concluído no jogo' : '✓ no ícone', certo: true });
      else if (atual && atual.badge) marcar.push({ e: r.e, nota: r.nota, motivo: 'confira se tem ✓ no jogo', certo: false });
      else if (isDone(r.e)) conflitos.push({ e: r.e, nota: r.nota });
    }
    return { titulo, marcar, conflitos, semFicha: feito ? semFicha : [], vistos };
  }

  /* ---------- tela de confirmação ---------- */
  let folha = null;
  function abrirFolha(html) {
    if (!folha) {
      folha = document.createElement('div');
      folha.className = 'v3-leitor';
      folha.innerHTML = '<div class="v3-leitor-box" role="dialog" aria-modal="true" aria-label="Ler telas do jogo"></div>';
      document.body.append(folha);
      folha.addEventListener('click', (ev) => { if (ev.target === folha) fechar(); });
    }
    folha.firstChild.innerHTML = html;
    folha.hidden = false;
  }
  function fechar() { if (folha) folha.hidden = true; }

  window.leonidaLendoTelas = function (qtd) {
    abrirFolha(`<h2>Lendo ${qtd} ${qtd === 1 ? 'foto' : 'fotos'}…</h2><p class="v3-note">O texto é lido no próprio celular, sem internet. Pode levar alguns segundos.</p><div class="v3-leitor-spin"></div>`);
  };

  window.leonidaTelasLidas = function (json) {
    if (json == null) { fechar(); return; }
    let imgs;
    try { imgs = typeof json === 'string' ? JSON.parse(json) : json; } catch (_) { imgs = []; }
    const res = imgs.map((img) => (img.erro ? { erro: true } : analisar(img)));
    const ja = new Set();
    const itens = [];
    let erros = 0;
    res.forEach((r, i) => {
      if (r.erro) { erros++; return; }
      for (const m of r.marcar) {
        if (ja.has(m.e.id)) {
          // Uma tela deu certeza e outra não: vale a certeza
          const antes = itens.find((x) => x.e.id === m.e.id);
          if (antes && m.certo && !antes.certo) Object.assign(antes, { motivo: m.motivo, certo: true, img: i, titulo: r.titulo });
          continue;
        }
        ja.add(m.e.id);
        itens.push({ tipo: isDone(m.e) ? 'ja' : 'marcar', e: m.e, motivo: m.motivo, certo: m.certo, img: i, titulo: r.titulo });
      }
      for (const c of r.conflitos) if (!ja.has(c.e.id)) { ja.add(c.e.id); itens.push({ tipo: 'conflito', e: c.e, img: i, titulo: r.titulo }); }
    });
    const novos = itens.filter((x) => x.tipo === 'marcar');
    const jaFeitos = itens.filter((x) => x.tipo === 'ja');
    const conflitos = itens.filter((x) => x.tipo === 'conflito');
    const semFicha = res.flatMap((r) => r.semFicha || []);
    const linha = (x, marcado, txt) => `<label class="v3-leitor-row"><input type="checkbox" data-leitor="${esc(x.e.id)}" data-acao="${x.tipo === 'conflito' ? 'desmarcar' : 'marcar'}"${marcado ? ' checked' : ''}>
      <span><b>${esc(x.e.title)}</b><small>${esc(x.e.cat)}${txt ? ' · ' + esc(txt) : ''}</small></span></label>`;
    let html = `<h2>Li ${imgs.length} ${imgs.length === 1 ? 'tela' : 'telas'}</h2>`;
    if (erros) html += `<p class="v3-note">${erros} ${erros === 1 ? 'foto não pôde' : 'fotos não puderam'} ser lida${erros === 1 ? '' : 's'}.</p>`;
    if (novos.length) html += `<h3>Marcar como concluído (${novos.length})</h3>` + novos.map((x) => linha(x, x.certo, x.motivo)).join('');
    if (conflitos.length) html += `<h3>No app está marcado, mas o jogo mostra como pendente (${conflitos.length})</h3><p class="v3-note">Marque para desmarcar no app.</p>` + conflitos.map((x) => linha(x, false, 'pendente no jogo')).join('');
    if (jaFeitos.length) html += `<p class="v3-note">${jaFeitos.length} já ${jaFeitos.length === 1 ? 'estava marcado' : 'estavam marcados'} no app.</p>`;
    if (semFicha.length) html += `<details class="v3-leitor-sem"><summary>Não reconheci ${semFicha.length} ${semFicha.length === 1 ? 'nome' : 'nomes'}</summary><p class="v3-note">${semFicha.map(esc).join(' · ')}</p></details>`;
    if (!novos.length && !conflitos.length) html += `<p class="v3-note">${jaFeitos.length ? 'Nada novo para marcar.' : 'Não achei itens concluídos nessas telas. Fotografe as listas do mapa do jogo com a seção “Concluídos” ou “Já foi roubado” à mostra.'}</p>`;
    html += `<div class="v3-leitor-acoes"><button type="button" data-leitor-fechar>Cancelar</button>${novos.length || conflitos.length ? '<button type="button" class="v3-leitor-ok" data-leitor-ok>Aplicar</button>' : ''}</div>`;
    abrirFolha(html);
    const contar = () => {
      const ok = folha.querySelector('[data-leitor-ok]');
      if (!ok) return;
      const q = folha.querySelectorAll('[data-leitor]:checked').length;
      ok.textContent = q ? `Aplicar (${q})` : 'Aplicar';
      ok.disabled = !q;
    };
    folha.querySelectorAll('[data-leitor]').forEach((c) => c.addEventListener('change', contar));
    contar();
    folha.querySelector('[data-leitor-fechar]').onclick = fechar;
    const ok = folha.querySelector('[data-leitor-ok]');
    if (ok) ok.onclick = () => {
      let m = 0, d = 0;
      folha.querySelectorAll('[data-leitor]:checked').forEach((c) => {
        const e = DATA.entries.find((x) => x.id === c.dataset.leitor);
        if (!e) return;
        if (c.dataset.acao === 'desmarcar') { setGuideDone(e, false); d++; } else { setGuideDone(e, true); m++; }
      });
      try { refreshMapResults(false); } catch (_) { /* mapa fechado */ }
      try { render(); } catch (_) { /* segue */ }
      const aba = document.querySelector('.v2-bottom .active')?.dataset.v2Go;
      if (aba && aba !== 'map') try { setTab(aba); } catch (_) { /* segue */ }
      abrirFolha(`<h2>Pronto</h2><p class="v3-note">${m} ${m === 1 ? 'item marcado' : 'itens marcados'}${d ? ` e ${d} ${d === 1 ? 'desmarcado' : 'desmarcados'}` : ''} no mapa, na Lista e nas fichas.</p><div class="v3-leitor-acoes"><button type="button" class="v3-leitor-ok" data-leitor-fechar>Fechar</button></div>`);
      folha.querySelector('[data-leitor-fechar]').onclick = fechar;
    };
  };

  /* ---------- botões ---------- */
  window.leonidaLerTelas = function () {
    if (window.LeonidaAndroid && typeof window.LeonidaAndroid.lerTelas === 'function') { window.LeonidaAndroid.lerTelas(); return; }
    abrirFolha('<h2>Ler telas do jogo</h2><p class="v3-note">Esta função precisa do app atualizado (versão 1.9.0 ou mais nova) instalado no celular.</p><div class="v3-leitor-acoes"><button type="button" class="v3-leitor-ok" data-leitor-fechar>Fechar</button></div>');
    folha.querySelector('[data-leitor-fechar]').onclick = fechar;
  };
  document.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-v3-ler]')) { ev.preventDefault(); window.leonidaLerTelas(); }
  });
  window.LEONIDA_LEITOR_ANALISAR = analisar;
})();
