#!/usr/bin/env python3
"""Gera app/src/main/assets/pronto.js: resultados que o guia calcularia toda vez que abre
(hoje: o nome em português de cada ponto do mapa). Rode depois de mudar os pontos do mapa
ou as regras de tradução:  python3 ferramentas/gerar-pronto.py

Precisa de: pip install playwright && python3 -m playwright install chromium
(ou um Chrome instalado: CHROME=/caminho/do/chrome)."""
import asyncio, functools, http.server, json, os, sys, threading
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ASSETS = RAIZ / 'app/src/main/assets'


def servir():
    class Quieto(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    h = functools.partial(Quieto, directory=str(ASSETS))
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


async def main():
    from playwright.async_api import async_playwright
    s = servir()
    url = f'http://127.0.0.1:{s.server_address[1]}/index.html?semPronto=1'
    async with async_playwright() as p:
        opc = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
        b = await p.chromium.launch(**opc)
        pg = await b.new_page()
        erros = []
        pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(url, wait_until='load')
        await pg.wait_for_timeout(1500)
        nomes = await pg.evaluate('window.__leonidaNomesCalculados || null')
        await b.close()
    s.shutdown()
    if erros:
        sys.exit('Erro na página: ' + erros[0])
    if not nomes:
        sys.exit('A página não devolveu os nomes calculados.')
    versao = next((l.split('=', 1)[1].strip() for l in (RAIZ / 'gradle.properties').read_text().splitlines() if l.startswith('versaoNome=')), '')
    corpo = json.dumps({'versao': versao, 'nomes': dict(sorted(nomes.items()))}, ensure_ascii=False, separators=(',', ':'))
    (ASSETS / 'pronto.js').write_text(
        '/* Gerado por ferramentas/gerar-pronto.py: não edite à mão. Resultados prontos para o guia abrir mais rápido;\n'
        '   o que não estiver aqui (ou tiver mudado) é calculado na hora, como antes. */\n'
        f'window.LEONIDA_PRONTO = {corpo};\n', encoding='utf-8')
    print(f'pronto.js: {len(nomes)} nomes, versão {versao}')


asyncio.run(main())
