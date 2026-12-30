#!/usr/bin/env python3
"""Gera app/src/main/assets/cartography/vias.js: a rede de estradas e de água usada pela Rota.

A rede vem do mapa do Jean Ropke (jeanropke.github.io/GTAVIMap), que a extraiu dos arquivos do jogo.
Uso:  python3 ferramentas/gerar-vias.py <pasta com road-graph*.json, road-shapes*.json, water-graph*.json, water-shapes*.json>

Formato (tudo em base64, lido como vetores tipados):
  X, Y      Uint16: posição de cada nó no mapa do guia × 50 (estradas primeiro, depois água)
  O         Uint32: início das ligações de cada nó (O[n]..O[n+1])
  T         Uint32: destino × 2 + 1 se a via é "sem GPS" (terra, atalho)
  SO        Uint32: início dos pontos de traçado de cada ligação (SO[e]..SO[e+1]), em SX/SY
  SX, SY    Uint16: pontos intermediários das curvas × 50
  agua      primeiro índice que é nó de água
  troca     pares [nó de estrada, nó de água] onde dá para trocar (marinas e balsas)"""
import base64, glob, json, math, re, sys
from pathlib import Path
from array import array

RAIZ = Path(__file__).resolve().parent.parent
ASSETS = RAIZ / 'app/src/main/assets'
ESC = 50
pasta = Path(sys.argv[1] if len(sys.argv) > 1 else '.')


def um(padrao):
    l = sorted(glob.glob(str(pasta / padrao)))
    if not l:
        sys.exit(f'Falta {padrao} em {pasta}')
    return json.load(open(l[0]))


def conv(x, y):  # coordenadas do jogo -> mapa do guia (0..1024)
    return 0.031274 * x + 512.09, -0.031263 * y + 512.0


def q(v):
    return max(0, min(65535, round(v * ESC)))


rg, rs, wg, ws = um('road-graph*.json'), um('road-shapes*.json'), um('water-graph*.json'), um('water-shapes*.json')
rn, wn = rg['regions']['main']['nodes'], wg['regions']['main']['nodes']
N = len(rn)
nos = rn + [[x, y, z, [t + 2 * N for t in es]] for x, y, z, es in wn]
X, Y = array('H'), array('H')
pos = []
for x, y, z, es in nos:
    u, v = conv(x, y)
    pos.append((u, v))
    X.append(q(u)); Y.append(q(v))

formas = {}
for base, s in ((0, rs), (N, ws)):
    for a, b, via in s['shapes']:
        formas[(a + base, b + base)] = via

O, T, SO, SX, SY = array('I'), array('I'), array('I'), array('H'), array('H')
for i, (x, y, z, es) in enumerate(nos):
    O.append(len(T))
    for t in es:
        T.append(t)
        j = t >> 1
        SO.append(len(SX))
        via = formas.get((i, j))
        rev = False
        if via is None and (j, i) in formas:
            via, rev = formas[(j, i)], True
        for p in (reversed(via) if rev else (via or [])):
            u, v = conv(p[0], p[1])
            SX.append(q(u)); SY.append(q(v))
O.append(len(T)); SO.append(len(SX))

# Trocas terra <-> água: marinas e terminais de balsa do mapa
txt = (ASSETS / 'cartography/manifest.js').read_text(encoding='utf-8')
pins = json.loads(txt[txt.index('{'):txt.rindex('}') + 1])['pins']
docas = [p for p in pins if p.get('type') in ('Marina', 'Ferry') or re.search(r'marina|ferry|boat ramp|dock', p.get('name', ''), re.I)]


def perto(px, py, ini, fim):
    best, bd = None, 1e9
    for i in range(ini, fim):
        d = (pos[i][0] - px) ** 2 + (pos[i][1] - py) ** 2
        if d < bd and O[i + 1] > O[i]:
            best, bd = i, d
    return best, math.sqrt(bd)


troca = []
for p in docas:
    r, dr = perto(p['x'], p['y'], 0, N)
    w, dw = perto(p['x'], p['y'], N, len(nos))
    if r is not None and w is not None and dr < 4 and dw < 8:
        troca.append([r, w])
troca = [list(t) for t in sorted({tuple(t) for t in troca})]

b64 = lambda a: base64.b64encode(a.tobytes()).decode()
dados = {'esc': ESC, 'agua': N, 'X': b64(X), 'Y': b64(Y), 'O': b64(O), 'T': b64(T), 'SO': b64(SO), 'SX': b64(SX), 'SY': b64(SY), 'troca': troca}
saida = ASSETS / 'cartography/vias.js'
saida.write_text('/* Rede de estradas e de água do jogo, usada pela Rota. Gerado por ferramentas/gerar-vias.py a partir do\n'
                 '   mapa do Jean Ropke (jeanropke.github.io/GTAVIMap). Não edite à mão. */\n'
                 'window.LEONIDA_VIAS = ' + json.dumps(dados, separators=(',', ':')) + ';\n', encoding='utf-8')
print(f'vias.js: {N} nós de estrada, {len(nos) - N} de água, {len(T)} ligações, {len(SX)} pontos de curva, '
      f'{len(troca)} trocas terra/água, {saida.stat().st_size / 1e6:.1f} MB')
