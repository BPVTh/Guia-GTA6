/* Guia de Leonida — servidor das fotos da comunidade (Cloudflare Worker).
 *
 * Os jogadores mandam fotos dos pontos pelo app. Elas ficam guardadas como pendentes até você aprovar
 * na página /admin. As aprovadas entram na lista pública (/lista.json), que o app baixa uma vez por semana.
 *
 * Guarda tudo no Workers KV (não precisa de cartão no Cloudflare):
 *   pend:<id>  foto pendente (metadados: ponto, nome, apelido, data, versão)
 *   foto:<id>  foto aprovada
 *   pponto:<id> ponto novo no mapa, pendente (JSON: nome, tipo, x, y, anotação, apelido)
 *   lista      a lista pública { gerado, fotos: { <ponto>: [ { id, apelido, data } ] }, pontos: [ { id, nome, kind, x, y, nota, apelido, data } ] }
 *   lim:...    contadores de envios por dia (somem sozinhos em 2 dias)
 *
 * Ligações que o Worker precisa (Configurações do Worker no painel do Cloudflare):
 *   FOTOS        namespace do KV
 *   CHAVE_ADMIN  segredo (senha da página de aprovação; use uma frase longa)
 */

const MAX_BYTES = 2 * 1024 * 1024;          // 2 MB por foto (o app manda bem menos)
const POR_APARELHO_DIA = 15;                // envios por aparelho por dia
const POR_IP_DIA = 30;                      // envios por endereço por dia
const MAX_PENDENTES = 500;                  // a fila não cresce sem limite
const MAX_POR_PONTO = 6;                    // fotos aprovadas por ponto
const PONTO_OK = /^[pf]:[A-Za-z0-9_.:\-]{1,100}$/;
const TIPOS = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Ponto, X-Nome, X-Apelido, X-Aparelho, X-Versao',
  'Access-Control-Max-Age': '86400',
};

const json = (obj, status = 200, extra = {}) => new Response(JSON.stringify(obj), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS, ...extra },
});
const erro = (msg, status = 400) => json({ ok: false, erro: msg }, status);

function novoId() {
  const b = crypto.getRandomValues(new Uint8Array(9));
  return Date.now().toString(36) + '-' + [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
}
const idOk = (id) => typeof id === 'string' && /^[a-z0-9]{6,12}-[0-9a-f]{18}$/.test(id);

// confere os primeiros bytes: só imagem de verdade passa
function tipoReal(buf) {
  const b = new Uint8Array(buf.slice(0, 12));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
  return '';
}

const limpa = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
function cabecalho(req, nome, n) {
  try { return limpa(decodeURIComponent(req.headers.get(nome) || ''), n); } catch (_) { return ''; }
}

async function sha(texto) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
// comparação em tempo constante da senha
async function chaveCerta(req, env) {
  const h = req.headers.get('Authorization') || '';
  const dada = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!env.CHAVE_ADMIN || !dada) return false;
  const [a, b] = await Promise.all([sha(dada), sha(env.CHAVE_ADMIN)]);
  let dif = 0;
  for (let i = 0; i < a.length; i++) dif |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return dif === 0;
}

async function conta(env, chave, max) {
  const n = parseInt((await env.FOTOS.get(chave)) || '0', 10);
  if (n >= max) return false;
  await env.FOTOS.put(chave, String(n + 1), { expirationTtl: 172800 });
  return true;
}

async function lerLista(env) {
  const l = await env.FOTOS.get('lista', 'json');
  const out = l && l.fotos ? l : { gerado: null, fotos: {} };
  if (!Array.isArray(out.pontos)) out.pontos = [];
  return out;
}
const MAX_PONTOS = 5000;
async function gravarLista(env, l) {
  l.gerado = new Date().toISOString();
  await env.FOTOS.put('lista', JSON.stringify(l));
}

/* ---------- público ---------- */

async function enviar(req, env) {
  const tipo = (req.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
  if (!TIPOS[tipo]) return erro('Formato de imagem não aceito.', 415);
  const tam = parseInt(req.headers.get('Content-Length') || '0', 10);
  if (tam > MAX_BYTES) return erro('Foto grande demais.', 413);
  const ponto = cabecalho(req, 'X-Ponto', 110);
  if (!PONTO_OK.test(ponto)) return erro('Ponto inválido.');
  const aparelho = cabecalho(req, 'X-Aparelho', 64);
  if (!/^[A-Za-z0-9-]{8,64}$/.test(aparelho)) return erro('Aparelho inválido.');

  const buf = await req.arrayBuffer();
  if (!buf.byteLength || buf.byteLength > MAX_BYTES) return erro('Foto vazia ou grande demais.', 413);
  if (tipoReal(buf) !== tipo) return erro('O arquivo não é uma imagem.', 415);

  const dia = new Date().toISOString().slice(0, 10);
  const ip = req.headers.get('CF-Connecting-IP') || 'sem-ip';
  const [hAp, hIp] = await Promise.all([sha('a:' + aparelho), sha('i:' + ip)]);
  if (!(await conta(env, `lim:a:${hAp.slice(0, 24)}:${dia}`, POR_APARELHO_DIA))) return erro('Limite de envios de hoje atingido. Tente amanhã.', 429);
  if (!(await conta(env, `lim:i:${hIp.slice(0, 24)}:${dia}`, POR_IP_DIA))) return erro('Limite de envios de hoje atingido. Tente amanhã.', 429);

  const fila = await env.FOTOS.list({ prefix: 'pend:', limit: MAX_PENDENTES });
  if (fila.keys.length >= MAX_PENDENTES && !fila.list_complete) return erro('A fila de aprovação está cheia. Tente de novo em alguns dias.', 503);

  const id = novoId();
  const meta = {
    ponto,
    nome: cabecalho(req, 'X-Nome', 120),
    apelido: cabecalho(req, 'X-Apelido', 24),
    data: new Date().toISOString(),
    versao: cabecalho(req, 'X-Versao', 16),
    tipo,
    ap: hAp.slice(0, 12),
  };
  await env.FOTOS.put('pend:' + id, buf, { metadata: meta });
  return json({ ok: true, id });
}

// ponto novo no mapa mandado por um jogador: fica pendente até você aprovar
async function novoPonto(req, env) {
  const aparelho = cabecalho(req, 'X-Aparelho', 64);
  if (!/^[A-Za-z0-9-]{8,64}$/.test(aparelho)) return erro('Aparelho inválido.');
  if (parseInt(req.headers.get('Content-Length') || '0', 10) > 4000) return erro('Pedido grande demais.', 413);
  let c;
  try { c = JSON.parse(await req.text()); } catch (_) { return erro('Pedido inválido.'); }
  const x = Number(c.x), y = Number(c.y);
  if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > 1024 || y > 1024) return erro('Posição inválida.');
  const nome = limpa(c.nome, 160);
  if (!nome) return erro('Ponto sem nome.');
  const kind = /^[a-z_]{2,30}$/.test(String(c.kind || '')) ? String(c.kind) : '';
  const dia = new Date().toISOString().slice(0, 10);
  const ip = req.headers.get('CF-Connecting-IP') || 'sem-ip';
  const [hAp, hIp] = await Promise.all([sha('a:' + aparelho), sha('i:' + ip)]);
  if (!(await conta(env, `lim:pa:${hAp.slice(0, 24)}:${dia}`, POR_APARELHO_DIA * 2))) return erro('Limite de envios de hoje atingido. Tente amanhã.', 429);
  if (!(await conta(env, `lim:pi:${hIp.slice(0, 24)}:${dia}`, POR_IP_DIA * 2))) return erro('Limite de envios de hoje atingido. Tente amanhã.', 429);
  const fila = await env.FOTOS.list({ prefix: 'pponto:', limit: MAX_PENDENTES });
  if (fila.keys.length >= MAX_PENDENTES && !fila.list_complete) return erro('A fila de aprovação está cheia. Tente de novo em alguns dias.', 503);
  const id = novoId();
  const reg = { nome, kind, x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000, nota: limpa(c.nota, 300), apelido: limpa(c.apelido, 24),
    bairro: limpa(c.bairro, 60), data: new Date().toISOString(), versao: cabecalho(req, 'X-Versao', 16), ap: hAp.slice(0, 12) };
  await env.FOTOS.put('pponto:' + id, JSON.stringify(reg), { metadata: { nome, kind, bairro: reg.bairro, data: reg.data } });
  return json({ ok: true, id });
}

async function servirFoto(env, ctx, req, id) {
  if (!idOk(id)) return new Response('Não encontrada', { status: 404, headers: CORS });
  const cache = caches.default;
  const emCache = await cache.match(req);
  if (emCache) return emCache;
  const { value, metadata } = await env.FOTOS.getWithMetadata('foto:' + id, 'arrayBuffer');
  if (!value) return new Response('Não encontrada', { status: 404, headers: CORS });
  const resp = new Response(value, {
    headers: { 'Content-Type': (metadata && metadata.tipo) || 'image/webp', 'Cache-Control': 'public, max-age=2592000, immutable', ...CORS },
  });
  ctx.waitUntil(cache.put(req, resp.clone()));
  return resp;
}

/* ---------- aprovação (só com a senha) ---------- */

async function admin(req, env, caminho) {
  if (!(await chaveCerta(req, env))) return erro('Senha errada.', 401);

  if (caminho === '/admin/api/pendentes') {
    const r = await env.FOTOS.list({ prefix: 'pend:', limit: 200 });
    return json({ ok: true, fotos: r.keys.map((k) => ({ id: k.name.slice(5), ...(k.metadata || {}) })), mais: !r.list_complete });
  }
  if (caminho === '/admin/api/foto') {
    const id = new URL(req.url).searchParams.get('id') || '';
    if (!idOk(id)) return erro('Foto inválida.');
    let r = await env.FOTOS.getWithMetadata('pend:' + id, 'arrayBuffer');
    if (!r.value) r = await env.FOTOS.getWithMetadata('foto:' + id, 'arrayBuffer');
    if (!r.value) return erro('Não encontrada.', 404);
    return new Response(r.value, { headers: { 'Content-Type': (r.metadata && r.metadata.tipo) || 'image/webp', 'Cache-Control': 'no-store', ...CORS } });
  }
  if (caminho === '/admin/api/pontos') {
    const r = await env.FOTOS.list({ prefix: 'pponto:', limit: 200 });
    const pontos = [];
    for (const k of r.keys) { const v = await env.FOTOS.get(k.name, 'json'); if (v) pontos.push({ id: k.name.slice(7), ...v }); }
    return json({ ok: true, pontos, mais: !r.list_complete });
  }
  if (caminho === '/admin/api/pontos-aprovados') {
    const l = await lerLista(env);
    return json({ ok: true, pontos: l.pontos.slice().reverse() });
  }
  if (caminho === '/admin/api/aprovadas') {
    const l = await lerLista(env);
    const fotos = [];
    for (const [ponto, lista] of Object.entries(l.fotos)) for (const f of lista) fotos.push({ ponto, ...f });
    fotos.sort((a, b) => String(b.data).localeCompare(String(a.data)));
    return json({ ok: true, fotos, gerado: l.gerado });
  }

  if (req.method !== 'POST') return erro('Use POST.', 405);
  let corpo = {};
  try { corpo = await req.json(); } catch (_) { return erro('Pedido inválido.'); }
  const id = corpo.id;
  if (!idOk(id)) return erro('Foto inválida.');

  if (caminho === '/admin/api/aprovar') {
    const { value, metadata } = await env.FOTOS.getWithMetadata('pend:' + id, 'arrayBuffer');
    if (!value || !metadata) return erro('Essa foto não está mais na fila.', 404);
    const apelido = limpa(corpo.apelido !== undefined ? corpo.apelido : metadata.apelido, 24);
    const l = await lerLista(env);
    const doPonto = (l.fotos[metadata.ponto] || []).filter((f) => f.id !== id);
    doPonto.unshift({ id, apelido, data: metadata.data, nome: metadata.nome || '' });
    l.fotos[metadata.ponto] = doPonto.slice(0, MAX_POR_PONTO);
    const sobra = doPonto.slice(MAX_POR_PONTO);
    await env.FOTOS.put('foto:' + id, value, { metadata: { ponto: metadata.ponto, tipo: metadata.tipo, apelido, data: metadata.data } });
    await gravarLista(env, l);
    await env.FOTOS.delete('pend:' + id);
    for (const f of sobra) await env.FOTOS.delete('foto:' + f.id);
    return json({ ok: true });
  }
  if (caminho === '/admin/api/aprovar-ponto') {
    const v = await env.FOTOS.get('pponto:' + id, 'json');
    if (!v) return erro('Esse ponto não está mais na fila.', 404);
    const l = await lerLista(env);
    const kind = /^[a-z_]{2,30}$/.test(String(corpo.kind || v.kind || '')) ? String(corpo.kind || v.kind) : '';
    l.pontos = l.pontos.filter((p) => p.id !== id);
    l.pontos.push({ id, nome: limpa(corpo.nome !== undefined ? corpo.nome : v.nome, 160) || v.nome, kind, x: v.x, y: v.y,
      nota: limpa(corpo.nota !== undefined ? corpo.nota : v.nota, 300), apelido: limpa(corpo.apelido !== undefined ? corpo.apelido : v.apelido, 24), data: v.data });
    if (l.pontos.length > MAX_PONTOS) l.pontos = l.pontos.slice(-MAX_PONTOS);
    await gravarLista(env, l);
    await env.FOTOS.delete('pponto:' + id);
    return json({ ok: true });
  }
  if (caminho === '/admin/api/recusar-ponto') {
    await env.FOTOS.delete('pponto:' + id);
    return json({ ok: true });
  }
  if (caminho === '/admin/api/remover-ponto') {
    const l = await lerLista(env);
    l.pontos = l.pontos.filter((p) => p.id !== id);
    await gravarLista(env, l);
    return json({ ok: true });
  }
  if (caminho === '/admin/api/recusar') {
    await env.FOTOS.delete('pend:' + id);
    return json({ ok: true });
  }
  if (caminho === '/admin/api/remover') {
    const l = await lerLista(env);
    for (const p of Object.keys(l.fotos)) {
      l.fotos[p] = l.fotos[p].filter((f) => f.id !== id);
      if (!l.fotos[p].length) delete l.fotos[p];
    }
    await gravarLista(env, l);
    await env.FOTOS.delete('foto:' + id);
    return json({ ok: true });
  }
  return erro('Não encontrado.', 404);
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const caminho = url.pathname.replace(/\/+$/, '') || '/';
    try {
      if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
      if (!env.FOTOS) return erro('Servidor sem o KV FOTOS ligado.', 500);

      if (caminho === '/enviar' && req.method === 'POST') return await enviar(req, env);
      if (caminho === '/ponto' && req.method === 'POST') return await novoPonto(req, env);
      if (caminho === '/lista.json' && req.method === 'GET') {
        const l = await lerLista(env);
        return json(l, 200, { 'Cache-Control': 'public, max-age=3600' });
      }
      const m = caminho.match(/^\/foto\/([a-z0-9-]+)\.(webp|jpg|png)$/);
      if (m && req.method === 'GET') return await servirFoto(env, ctx, req, m[1]);
      if (caminho === '/admin' && req.method === 'GET') {
        return new Response(PAGINA_ADMIN, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer' } });
      }
      if (caminho.startsWith('/admin/api/')) return await admin(req, env, caminho);
      if (caminho === '/') return json({ ok: true, servico: 'Fotos da comunidade do Guia de Leonida' });
      return erro('Não encontrado.', 404);
    } catch (e) {
      return erro('Erro no servidor: ' + (e && e.message ? e.message : 'desconhecido'), 500);
    }
  },
};

/* Página de aprovação: a senha não fica na página; você digita e ela fica só nesta aba. */
const PAGINA_ADMIN = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Fotos da comunidade · aprovação</title>
<style>
  body{margin:0;font:15px/1.45 system-ui,sans-serif;background:#14111c;color:#f2eefa}
  header{position:sticky;top:0;background:#1f1a2b;padding:10px 14px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;z-index:2}
  h1{font-size:17px;margin:0 auto 0 0}
  button,input{font:inherit;border-radius:8px;border:1px solid #4a3f63;background:#2a2340;color:#f2eefa;padding:8px 12px}
  button{cursor:pointer} button.ok{background:#1f6b46;border-color:#2b8f5f} button.nao{background:#7a2633;border-color:#a03343}
  .abas button.on{background:#ff4fa3;border-color:#ff4fa3;color:#14111c}
  main{padding:12px;display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}
  .card{background:#1f1a2b;border-radius:12px;overflow:hidden;display:flex;flex-direction:column}
  .card img{width:100%;aspect-ratio:16/10;object-fit:cover;background:#000;cursor:zoom-in}
  .info{padding:10px;display:grid;gap:4px;font-size:14px} .info b{font-size:15px} .info small{opacity:.7}
  .acoes{display:flex;gap:8px;padding:0 10px 10px} .acoes button{flex:1}
  #msg{padding:12px 14px;opacity:.85} #grande{position:fixed;inset:0;background:#000d;display:none;align-items:center;justify-content:center;z-index:5}
  #grande img{max-width:96vw;max-height:94vh}
</style></head><body>
<header><h1>Fotos da comunidade</h1>
<span class="abas"><button data-aba="pendentes" class="on">Fotos para aprovar</button> <button data-aba="aprovadas">Fotos aprovadas</button> <button data-aba="pontos">Pontos para aprovar</button> <button data-aba="pontos-aprovados">Pontos aprovados</button></span>
<input id="chave" type="password" placeholder="Senha" autocomplete="current-password" style="width:150px"><button id="entrar">Entrar</button></header>
<div id="msg">Digite a senha para ver as fotos.</div><main id="lista"></main>
<div id="grande"><img alt=""></div>
<script>
(function(){
  const $=(s)=>document.querySelector(s); let aba='pendentes';
  const chave=()=>sessionStorage.getItem('chave')||'';
  const esc=(s)=>String(s==null?'':s).replace(/[&<>"']/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function api(caminho,corpo){
    const r=await fetch(caminho,{method:corpo?'POST':'GET',headers:Object.assign({Authorization:'Bearer '+chave()},corpo?{'Content-Type':'application/json'}:{}),body:corpo?JSON.stringify(corpo):undefined});
    if(r.status===401){sessionStorage.removeItem('chave');throw new Error('Senha errada.');}
    return r;
  }
  async function imagem(img,id){try{const r=await api('/admin/api/foto?id='+encodeURIComponent(id));img.src=URL.createObjectURL(await r.blob());}catch(e){img.alt='Não carregou';}}
  const SITE='https://bpvth.github.io/Guia-GTA6/';
  async function carregarPontos(){
    const lista=$('#lista'); const pend=aba==='pontos';
    const r=await api(pend?'/admin/api/pontos':'/admin/api/pontos-aprovados'); const d=await r.json();
    if(!d.ok) throw new Error(d.erro||'Erro');
    $('#msg').textContent=d.pontos.length?d.pontos.length+(d.mais?'+':'')+(pend?' ponto(s) esperando aprovação.':' ponto(s) publicados.'):(pend?'Nenhum ponto esperando. 🎉':'Nenhum ponto publicado ainda.');
    for(const p of d.pontos){
      const c=document.createElement('div'); c.className='card';
      c.innerHTML='<div class="info"><b><input class="nm" value="'+esc(p.nome)+'" maxlength="160" style="width:100%"'+(pend?'':' disabled')+'></b>'+
        '<small>Tipo: <input class="kd" value="'+esc(p.kind||'')+'" maxlength="30" style="width:50%;padding:4px 8px"'+(pend?'':' disabled')+'> '+(p.bairro?'· '+esc(p.bairro):'')+'</small>'+
        '<small>Posição no mapa do guia: '+esc(p.x)+', '+esc(p.y)+' · <a href="'+SITE+'#ponto='+encodeURIComponent(p.x+','+p.y)+'" target="_blank" rel="noopener" style="color:#ff9bd0">ver no mapa</a></small>'+
        '<span>Anotação: <input class="nt" value="'+esc(p.nota||'')+'" maxlength="300" style="width:100%;padding:4px 8px"'+(pend?'':' disabled')+'></span>'+
        '<span>Por: <input class="ap" value="'+esc(p.apelido||'')+'" maxlength="24" placeholder="(sem apelido)" style="width:60%;padding:4px 8px"'+(pend?'':' disabled')+'></span>'+
        '<small>'+esc(new Date(p.data).toLocaleString('pt-BR'))+'</small></div>'+
        '<div class="acoes">'+(pend?'<button class="ok">Aprovar</button><button class="nao">Recusar</button>':'<button class="nao">Tirar do ar</button>')+'</div>';
      const feito=(t)=>{c.querySelector('.acoes').innerHTML='<small style="padding:8px">'+t+'</small>';c.style.opacity=.5;};
      const ok=c.querySelector('.ok'); if(ok) ok.onclick=async()=>{ok.disabled=true;const r=await api('/admin/api/aprovar-ponto',{id:p.id,nome:c.querySelector('.nm').value,kind:c.querySelector('.kd').value,nota:c.querySelector('.nt').value,apelido:c.querySelector('.ap').value});const d=await r.json();d.ok?feito('Aprovado'):alert(d.erro);};
      const nao=c.querySelector('.nao'); nao.onclick=async()=>{if(!pend&&!confirm('Tirar este ponto do mapa de todos?'))return;nao.disabled=true;const r=await api(pend?'/admin/api/recusar-ponto':'/admin/api/remover-ponto',{id:p.id});const d=await r.json();d.ok?feito(pend?'Recusado':'Removido'):alert(d.erro);};
      lista.appendChild(c);
    }
  }
  async function carregar(){
    const lista=$('#lista'); lista.innerHTML=''; $('#msg').textContent='Carregando…';
    if(aba==='pontos'||aba==='pontos-aprovados'){try{await carregarPontos();}catch(e){$('#msg').textContent=e.message;}return;}
    try{
      const r=await api(aba==='pendentes'?'/admin/api/pendentes':'/admin/api/aprovadas'); const d=await r.json();
      if(!d.ok) throw new Error(d.erro||'Erro');
      $('#msg').textContent=d.fotos.length?(aba==='pendentes'?d.fotos.length+(d.mais?'+':'')+' foto(s) esperando aprovação.':d.fotos.length+' foto(s) publicadas.'):(aba==='pendentes'?'Nenhuma foto esperando. 🎉':'Nenhuma foto publicada ainda.');
      for(const f of d.fotos){
        const c=document.createElement('div'); c.className='card';
        c.innerHTML='<img alt="">'+'<div class="info"><b>'+esc(f.nome||f.ponto)+'</b><small>'+esc(f.ponto)+'</small>'+
          '<span>Por: <input class="ap" value="'+esc(f.apelido)+'" maxlength="24" placeholder="(sem apelido)" style="width:60%;padding:4px 8px"'+(aba==='pendentes'?'':' disabled')+'></span>'+
          '<small>'+esc(new Date(f.data).toLocaleString('pt-BR'))+(f.versao?' · app '+esc(f.versao):'')+'</small></div>'+
          '<div class="acoes">'+(aba==='pendentes'?'<button class="ok">Aprovar</button><button class="nao">Recusar</button>':'<button class="nao">Tirar do ar</button>')+'</div>';
        imagem(c.querySelector('img'),f.id);
        c.querySelector('img').onclick=(ev)=>{$('#grande img').src=ev.target.src;$('#grande').style.display='flex';};
        const feito=(t)=>{c.querySelector('.acoes').innerHTML='<small style="padding:8px">'+t+'</small>';c.style.opacity=.5;};
        const ok=c.querySelector('.ok'); if(ok) ok.onclick=async()=>{ok.disabled=true;const r=await api('/admin/api/aprovar',{id:f.id,apelido:c.querySelector('.ap').value});const d=await r.json();d.ok?feito('Aprovada'):alert(d.erro);};
        const nao=c.querySelector('.nao'); nao.onclick=async()=>{if(aba==='aprovadas'&&!confirm('Tirar esta foto do ar para todos?'))return;nao.disabled=true;const r=await api(aba==='pendentes'?'/admin/api/recusar':'/admin/api/remover',{id:f.id});const d=await r.json();d.ok?feito(aba==='pendentes'?'Recusada':'Removida'):alert(d.erro);};
        lista.appendChild(c);
      }
    }catch(e){$('#msg').textContent=e.message;}
  }
  $('#entrar').onclick=()=>{sessionStorage.setItem('chave',$('#chave').value);$('#chave').value='';carregar();};
  $('#chave').onkeydown=(e)=>{if(e.key==='Enter')$('#entrar').click();};
  for(const b of document.querySelectorAll('.abas button')) b.onclick=()=>{aba=b.dataset.aba;document.querySelectorAll('.abas button').forEach((x)=>x.classList.toggle('on',x===b));carregar();};
  $('#grande').onclick=()=>{$('#grande').style.display='none';};
  if(chave()) carregar();
})();
</script></body></html>`;
