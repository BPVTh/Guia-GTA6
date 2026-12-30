#!/usr/bin/env python3
"""Testes do Guia de Leonida: abrem o guia num navegador de verdade e conferem o principal.
Rodam sozinhos antes de cada publicação (GitHub Actions) e também à mão:

    pip install playwright && python3 -m playwright install chromium
    python3 ferramentas/testes.py            (ou CHROME=/caminho/do/chrome python3 ferramentas/testes.py)

Se algo falhar, a saída diz o quê, e a publicação não acontece."""
import asyncio, functools, http.server, json, os, re, sys, threading, time
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ASSETS = RAIZ / 'app/src/main/assets'
falhas = []


def ok(cond, msg):
    print(('  ✓ ' if cond else '  ✗ ') + msg, flush=True)
    if not cond:
        falhas.append(msg)


def servir():
    class Quieto(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quieto, directory=str(ASSETS)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


PONTE = """window.__ponte = [];
window.LeonidaAndroid = { saveFile: (n, c) => __ponte.push(['arquivo', n, c.length]), compartilhar: (t) => __ponte.push(['compartilhar', t.length]),
  copiar: (t) => { window.__copiado = t; }, colar: () => setTimeout(() => window.leonidaColou(window.__copiado || ''), 5),
  searchByVoice() {}, lerTelas() {}, openOnlineMap() {} };
window.LeonidaAtualizador = { appVersion: () => 'teste', checkUpdate() {}, installUpdate() {}, adiar() {} };"""


def arquivos():
    print('Arquivos')
    jean = (ASSETS / 'cartography/mapa-jean.js').read_text(encoding='utf-8')
    d = json.loads(jean[jean.index('{'):jean.rindex('}') + 1])
    falta = [f'{e}/{k}' for e in ('dia', 'noite') for k in d[e]
             if not (ASSETS / f'cartography/mapa-{e}/{k.split("/")[0]}/{k.split("/")[0]},{k.split("/")[2]},{k.split("/")[1]}.webp').exists()]
    ok(not falta, f'imagens do mapa: {len(d["dia"])} de dia e {len(d["noite"])} de noite, nenhuma faltando' + (f' (faltam {falta[:3]})' if falta else ''))
    esperados = {f'mapa-{e}/{k.split("/")[0]}/{k.split("/")[0]},{k.split("/")[2]},{k.split("/")[1]}.webp' for e in ('dia', 'noite') for k in d[e]}
    sobra = [str(f.relative_to(ASSETS / 'cartography')) for e in ('dia', 'noite') for f in (ASSETS / f'cartography/mapa-{e}').rglob('*') if f.is_file() and str(f.relative_to(ASSETS / 'cartography')) not in esperados]
    if (ASSETS / 'cartography/tiles').exists(): sobra.append('tiles/ (pasta do mapa antigo)')
    ok(not sobra, 'nenhuma imagem antiga sobrando nas pastas do mapa' + (f' — sobram {len(sobra)} (ex.: {sobra[:2]}). Apague as pastas mapa-dia, mapa-noite e tiles e copie de novo.' if sobra else ''))
    html = (ASSETS / 'index.html').read_text(encoding='utf-8')
    scripts = re.findall(r'<script src="([^"]+)"', html)
    sem = [s for s in scripts if not (ASSETS / s).exists()]
    ok(not sem, f'{len(scripts)} scripts do index.html existem' + (f' (faltam {sem})' if sem else ''))
    props = (RAIZ / 'gradle.properties').read_text()
    nome = re.search(r'^versaoNome=(.+)$', props, re.M).group(1).strip()
    nov = (RAIZ / 'NOVIDADES.md').read_text(encoding='utf-8')
    ok(nov.startswith(f'## {nome}'), f'NOVIDADES.md começa pela versão {nome}')


async def abrir(b, base, app, url='index.html'):
    c = await b.new_context(viewport={'width': 412, 'height': 915})
    if app:
        await c.add_init_script(PONTE)
    pg = await c.new_page()
    erros, faltando = [], []
    pg.on('pageerror', lambda e: erros.append(str(e)))
    pg.on('response', lambda r: faltando.append(r.url) if r.status == 404 and '/icons/gangues/' not in r.url else None)
    await pg.goto(base + url, wait_until='load')
    await pg.wait_for_timeout(2500)
    return c, pg, erros, faltando


async def testes():
    from playwright.async_api import async_playwright
    s = servir()
    base = f'http://127.0.0.1:{s.server_address[1]}/'
    async with async_playwright() as p:
        opc = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
        b = await p.chromium.launch(**opc)

        print('Abrir como app')
        t0 = time.time()
        c, pg, erros, faltando = await abrir(b, base, True)
        ok(not erros, 'abre sem erro' + (f': {erros[0][:200]}' if erros else '') + f' ({time.time() - t0:.1f} s)')
        ok(not faltando, 'nenhum arquivo faltando' + (f': {faltando[:3]}' if faltando else ''))
        n = await pg.evaluate('[DATA.entries.length, LEONIDA_CARTOGRAPHY.pins.length]')
        ok(n[0] > 5000 and n[1] > 5000, f'{n[0]} fichas e {n[1]} pontos carregados')
        await pg.wait_for_timeout(800)
        m = await pg.evaluate("[document.querySelectorAll('.leaflet-marker-icon').length, [...document.querySelectorAll('.leaflet-tile')].filter(t => t.complete && t.naturalWidth > 0).length]")
        ok(m[0] > 10 and m[1] > 0, f'mapa desenhado: {m[0]} ícones, {m[1]} imagens de fundo')
        await pg.fill('#mapQuery', 'Ratface')
        await pg.wait_for_timeout(700)
        st = await pg.inner_text('#mapStatus')
        ok(bool(re.search(r'\d', st)), f'busca no mapa responde ("{st[:60]}")')
        await pg.fill('#mapQuery', '')

        # Lista, ficha marcada, filtros, menu ⋮
        await pg.evaluate("setTab('lista')")
        await pg.wait_for_timeout(600)
        ok(await pg.evaluate("document.querySelectorAll('#v3lista details, #v3lista .v3-grupo, #v3lista article').length > 3"), 'Lista abre com grupos')
        await pg.evaluate("(()=>{const e=DATA.entries.find(x=>x.cat==='História')||DATA.entries[0];state[e.id]={done:true,steps:{},count:0,note:''};save();window.__marcada=e.id})()")
        ok(await pg.evaluate("isDone(DATA.entries.find(e=>e.id===window.__marcada))"), 'marcar uma ficha como feita funciona')
        await pg.evaluate("setTab('map')")
        await pg.click('#v2More')
        await pg.wait_for_timeout(200)
        itens = await pg.evaluate("[...document.querySelectorAll('.v3-menu [data-v3-menu] span')].map(s=>s.textContent)")
        ok('Configurações' in itens and 'Sobre o guia' in itens, 'menu ⋮ tem Configurações e Sobre o guia')
        await pg.click('[data-v3-menu=config]')
        await pg.wait_for_timeout(400)
        ok(await pg.evaluate("!document.getElementById('v3config').hidden"), 'Configurações abre')
        await pg.go_back()
        await pg.wait_for_timeout(400)
        ok(await pg.evaluate("document.body.classList.contains('v2-view-map')"), 'voltar sai de Configurações')

        # Rota (como a do Jean): flamingos pelas estradas e vias de água
        print('Rota')
        await pg.evaluate("setTab('map')")
        await pg.wait_for_timeout(300)
        await pg.evaluate("leonidaRota.alternar('flamingo'); leonidaRota.gerar()")
        try:
            await pg.wait_for_function("leonidaRota.estado().resultado", timeout=60000)
            r = await pg.evaluate("(()=>{const r=leonidaRota.estado().resultado;const t=new Set();for(const p of r.pernas)for(const x of p.trechos)t.add(x.tipo);return [r.ordem.length, r.km, [...t]]})()")
            ok(r[0] >= 20 and r[1] > 5 and 'via' in r[2], f'rota pelas estradas: {r[0]} paradas, {r[1]:.1f} km ({", ".join(r[2])})')
        except Exception as e:
            ok(False, f'rota não ficou pronta em 60 s ({str(e)[:80]})')
        await pg.evaluate("leonidaRota.alternar('flamingo')")

        # Sincronizar com o "site" (outro navegador, sem a ponte do app)
        print('Sincronizar app e site')
        codigo = await pg.evaluate('LeonidaSync.gerarCodigo()')
        c2, site, erros2, _ = await abrir(b, base, False, 'index.html#sync=' + codigo)
        ok(not erros2, 'site abre sem erro' + (f': {erros2[0][:200]}' if erros2 else ''))
        await site.wait_for_timeout(800)
        ok(await site.evaluate("!!document.getElementById('syncJuntar')"), 'link do site mostra o resumo para juntar')
        if await site.evaluate("!!document.getElementById('syncJuntar')"):
            await site.click('#syncJuntar')
            await site.wait_for_timeout(300)
        ok(await site.evaluate("(()=>{const e=DATA.entries.find(x=>x.id===%s);return !!e&&isDone(e)})()" % json.dumps(await pg.evaluate('window.__marcada'))), 'a ficha marcada no app chegou no site')

        # Memória pronta atualizada (pronto.js)
        print('Memória pronta (pronto.js)')
        c3, sp, erros3, _ = await abrir(b, base, False, 'index.html?semPronto=1')
        calc = await sp.evaluate('window.__leonidaNomesCalculados || {}')
        pronto = await sp.evaluate('(window.LEONIDA_PRONTO||{}).nomes || {}')
        dif = [k for k in calc if pronto.get(k) != calc[k]]
        ok(not erros3 and not dif, 'pronto.js está em dia com o mapa' + (f' — {len(dif)} nomes mudaram (ex.: {dif[:2]}). Rode: python3 ferramentas/gerar-pronto.py' if dif else ''))
        await b.close()
    s.shutdown()


def main():
    arquivos()
    asyncio.run(testes())
    print()
    if falhas:
        print(f'{len(falhas)} teste(s) falharam:')
        for f in falhas:
            print(' - ' + f)
        sys.exit(1)
    print('Tudo certo.')


main()
