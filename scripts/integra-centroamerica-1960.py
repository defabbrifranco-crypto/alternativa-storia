#!/usr/bin/env python3
"""Inserisce nella pagina il Centro America e i Caraibi del 1960: forme, unità, confinanti e pulsante «CA».

Legge la pagina da un commit di base (quello con le schede degli Stati, prima dell'inserimento), il piano delle divisioni
(src/data/centroamerica-plan-1960.json) e le forme (src/data/centroamerica-geometry-1960.json); scrive la pagina e poi aggiorna
le copie dei dati al suo interno. Si può rilanciare: parte sempre dalla pagina di base.
ATTENZIONE: per questo riscrive la pagina intera e cancellerebbe le modifiche fatte dopo alla pagina; per continuare a usarlo
dopo altre modifiche va aggiornata la base (--base).

    python3 scripts/integra-centroamerica-1960.py [--base 824b210]
"""
import argparse, json, pathlib, re, subprocess

R = pathlib.Path(__file__).resolve().parents[1]
PAGE = 'src/storia-alternativa-prototipo.html'
ap = argparse.ArgumentParser()
ap.add_argument('--base', default='824b210', help='commit da cui leggere la pagina senza le forme del Centro America')
args = ap.parse_args()
plan = json.loads((R / 'src/data/centroamerica-plan-1960.json').read_text(encoding='utf-8'))
geo = json.loads((R / 'src/data/centroamerica-geometry-1960.json').read_text(encoding='utf-8'))
h = subprocess.check_output(['git', 'show', args.base + ':' + PAGE], cwd=R).decode('utf-8')


def j(x):
    return json.dumps(x, ensure_ascii=False, separators=(',', ':'))


def replace(a, b, count=1):
    """Sostituisce «a», che deve comparire esattamente «count» volte."""
    global h
    n = h.count(a)
    if n != count:
        raise ValueError(f'«{a[:90]}»: {n} volte invece di {count}')
    h = h.replace(a, b)


def block_end(marker):
    """Posizione della riga «  ];» che chiude la lista cominciata con «marker»."""
    i = h.index(marker)
    return h.index('\n  ];', i)


units = [(code, state, u) for code, state in plan['states'].items() for u in state['units']]
new_ids = [u['id'] for _, _, u in units]
assert sorted(new_ids) == sorted(geo['order']), 'piano e forme non hanno le stesse unità'

# ---- forme ----------------------------------------------------------------------------------------------------------------------
block = [
    '',
    '// Centro America e Caraibi 1960: forme da Natural Earth 1:10m (dominio pubblico) e geoBoundaries (CC BY 4.0: distretti di',
    '// Panama). Confini di oggi, raggruppati o approssimati per il 1960. Administrative boundaries courtesy of geoBoundaries.org.',
    'Object.assign(window.MAP_SVG.provincePolys, ' + j(geo['shapes']) + ');',
    'Object.assign(window.MAP_SVG.provinceHoles, ' + j(geo['holes']) + ');',
    'Object.assign(window.MAP_SVG.regionLabels, ' + j(geo['labels']) + ');',
    'Object.assign(window.MAP_SVG.labels, ' + j(geo['stateLabels']) + ');',
    'Object.assign(window.MAP_SVG.countryBoxes, ' + j(geo['countryBoxes']) + ');',
    'window.MAP_SVG.borders.land += ' + j(' ' + geo['borders']['land']) + ';',
    'window.MAP_SVG.borders.coast += ' + j(' ' + geo['borders']['coast']) + ';',
    '',
]
i = h.index('</script>', h.index('window.MAP_SVG ='))
h = h[:i] + '\n'.join(block) + h[i:]


# ---- tipi, metodi e unità regionali -------------------------------------------------------------------------------------------
def extend(name, values):
    m = re.search(r'\n  const ' + name + r' = (\[.*?\]);', h)
    v = json.loads(m[1])
    for s in values:
        if s not in v:
            v.append(s)
    replace(m[0], '\n  const ' + name + ' = ' + j(v) + ';')
    return v


types = extend('REGION_TYPES', [u.get('type') or state['level'] for _, state, u in units])
M_NE = 'Confini amministrativi di oggi (Natural Earth 1:10m); limiti approssimati'
M_GROUP = 'Unità amministrative di oggi raggruppate secondo la divisione del 1960; limiti approssimati'
M_PAN = 'Provincia di oggi più i distretti dell’attuale comarca Ngäbe-Buglé (Natural Earth, geoBoundaries); limiti approssimati'
M_CANAL = 'Fascia di cinque miglia per lato attorno al Canale di Panama, ricostruita; limiti approssimati'
M_CONV = 'Cerchio o marcatore convenzionale (città o isole)'
methods = extend('REGION_METHODS', [M_NE, M_GROUP, M_PAN, M_CANAL, M_CONV])


def method_of(u):
    if u.get('marker'):
        return M_CONV
    if u.get('special') == 'canal':
        return M_CANAL
    if u.get('special') == 'ngabe':
        return M_PAN
    return M_GROUP if len(u['src']) > 1 else M_NE


rows, audit, position = [], {}, {}
for code, state, u in units:
    shape = 1 if u.get('marker') else 0      # REGION_KINDS: cell, marker, blob, disc
    position[code] = position.get(code, 0) + 1
    level = u.get('type') or state['level']
    rows.append([u['id'], u['name'], code, types.index(level), methods.index(method_of(u)), position[code], shape, 50, 50, 50])
    audit[u['id']] = {
        'parent': code, 'level': level, 'source': state['source'], 'mode': 'add',
        'note': state['note'] + (' ' + u['more'] if u.get('more') else ''), 'geometry': 'add',
        'seat_candidate': u.get('seat'), 'control_1960': '', 'name': u['name'],
    }
pos = block_end('\n  const REGION_UNITS = [')
h = h[:pos] + ''.join('\n    ' + j(r) + ',' for r in rows) + h[pos:]


def extend_object(name, extra):
    m = re.search(r'\n  const ' + name + r' = (\{.*?\});\n', h)
    v = json.loads(m[1])
    assert j(v) == m[1], name + ': il formato nella pagina è cambiato'
    assert not set(v) & set(extra), name + ': chiavi già presenti'
    v.update(extra)
    replace(m[0], '\n  const ' + name + ' = ' + j(v) + ';\n')


extend_object('PROVINCE_1960_AUDIT', audit)
extend_object('PROVINCE_1960_LINKS', geo['links'])

# ---- ordine e confinanti ---------------------------------------------------------------------------------------------------
pos = block_end('\n  const PROV_ORDER = [')
start = h.index('\n  const PROV_ORDER = [')
order = [json.loads(line.strip().rstrip(',')) for line in h[start:pos].split('\n')[2:]]
a = h.index('\n  const ADJ = [')
a_end = block_end('\n  const ADJ = [')
adj = [json.loads(line.strip().rstrip(',')) for line in h[a:a_end].split('\n')[2:]]
assert len(order) == len(adj) and not set(order) & set(new_ids)
full = order + geo['order']
where = {k: i for i, k in enumerate(full)}
assert len(where) == len(full)
adj += [[] for _ in geo['order']]
touched = set()
for k in geo['order']:
    for n in geo['neighbors'][k]:
        for x, y in ((k, n), (n, k)):           # reciproci, anche verso le province già sulla mappa
            touched.add(x)
            if where[y] not in adj[where[x]]:
                adj[where[x]].append(where[y])
for k in touched:
    adj[where[k]].sort()
h = h[:a] + '\n  const ADJ = [' + ''.join('\n    ' + j(r) + ',' for r in adj) + h[a_end:]
h = h[:start] + '\n  const PROV_ORDER = [' + ''.join('\n    ' + j(k) + ',' for k in full) + h[block_end('\n  const PROV_ORDER = ['):]

# ---- comandi: quarto pulsante dei continenti -----------------------------------------------------------------------------
replace('''          <button class="zoom-btn" id="southAmericaBtn" type="button" title="Vai in Sud America" aria-label="Vai in Sud America">SA</button>
''', '''          <button class="zoom-btn" id="southAmericaBtn" type="button" title="Vai in Sud America" aria-label="Vai in Sud America">SA</button>
          <button class="zoom-btn" id="centralAmericaBtn" type="button" title="Vai in Centro America e Caraibi" aria-label="Vai in Centro America e Caraibi">CA</button>
''')
replace("el('southAmericaBtn').onclick = () => focusExpansion('Sud America');\n",
        "el('southAmericaBtn').onclick = () => focusExpansion('Sud America');\n  el('centralAmericaBtn').onclick = () => focusExpansion('Centro America');\n")
# The nudge now has one more button to clear; a wide and low area that cannot move aside is drawn above the row instead.
replace('''    // The continent buttons sit at the bottom left: on a narrow map the view is nudged sideways so that they do not cover the land.
    const map = svgEl.getBoundingClientRect(), u = map.width / VBW;
    const rowEnd = el('southAmericaBtn').getBoundingClientRect().right, colStart = el('worldBtn').getBoundingClientRect().left;
    const nudge = Math.min(rowEnd + 4 - (map.left + (x0*scale + tx) * u), colStart - 4 - (map.left + (x1*scale + tx) * u));
    if (u > 0 && nudge > 0) tx += nudge / u;
''', '''    // The continent buttons sit at the bottom left: on a narrow map the view is nudged sideways so that they do not cover the land.
    // Where there is no room to move aside (a wide area), the view shrinks and stands above the buttons, left of the right column.
    const map = svgEl.getBoundingClientRect(), u = map.width / VBW;
    const row = el('centralAmericaBtn').getBoundingClientRect(), colStart = el('worldBtn').getBoundingClientRect().left;
    const nudge = Math.min(row.right + 4 - (map.left + (x0*scale + tx) * u), colStart - 4 - (map.left + (x1*scale + tx) * u));
    if (u > 0 && nudge > 0) tx += nudge / u;
    const left = map.left + (x0*scale + tx) * u, bottom = map.top + (y1*scale + ty - (VBH - viewH) / 2) * u;
    if (u > 0 && left < row.right && bottom > row.top) {
      const w = colStart - map.left - 8, h = row.top - map.top - 8;
      scale = Math.max(1, Math.min(scale, w / ((x1-x0) * u), h / ((y1-y0) * u)));
      tx = (4 + w / 2) / u - scale * (x0+x1)/2;
      ty = (VBH - viewH) / 2 + (4 + h / 2) / u - scale * (y0+y1)/2;
    }
''')

# ---- testi ---------------------------------------------------------------------------------------------------------------
replace('aria-label="Mappa interattiva di Europa, Asia, Africa, Oceania e Sud America"',
        'aria-label="Mappa interattiva di Europa, Asia, Africa, Oceania, Sud America, Centro America e Caraibi"')
replace('(Natural Earth, dominio pubblico; geoBoundaries, CC BY 3.0 IGO).</p>',
        '(Natural Earth, dominio pubblico; geoBoundaries, CC BY 3.0 IGO). Centro America e Caraibi: confini di oggi, raggruppati o '
        'approssimati per il 1960 (Natural Earth, dominio pubblico; geoBoundaries, CC BY 4.0).</p>')
replace('Un altro Stato di Africa, Oceania o Sud America, non in elenco', 'Un altro Stato di Africa, Oceania, Sud o Centro America, non in elenco')
replace("' La mappa comprende Africa, Oceania e Sud America: decolonizzazione",
        "' La mappa comprende Africa, Oceania, Sud America, Centro America e Caraibi: decolonizzazione")
replace('The states added with Africa, Oceania and South America count only', 'The states added with Africa, Oceania and the Americas count only')
replace('The states added with Africa, Oceania and South America are listed only', 'The states added with Africa, Oceania and the Americas are listed only')
replace("GUY: ['guyana'], FLK: ['falkland', 'malvin']\n",
        "GUY: ['guyana'], FLK: ['falkland', 'malvin'],\n"
        "    GTM: ['guatemaltec'], HND: ['honduregn'], SLV: ['salvadoregn'], NIC: ['nicaraguens'], CRI: ['costaric'], PAN: ['panamens'],\n"
        "    CUB: ['cubano', 'cubana', 'cubani', 'cubane', 'avana'], DOM: ['dominican', 'ciudad trujillo'], BLZ: ['belize'],\n"
        "    PCZ: ['zona del canale', 'canale di panama'], BWI: ['giamaic', 'trinidad', 'barbados', 'indie occidentali'], BHS: ['bahamens'],\n"
        "    ANT: ['aruba', 'curacao'], PRI: ['portorican'], VIR: ['isole vergini americane']\n")
# Names that are also everyday Italian words, surnames or places elsewhere do not bring a province into the context by themselves.
replace("'formosa', 'salta', 'salto']);",
        "'formosa', 'salta', 'salto',\n      'benefactor', 'colon', 'cortes', 'duarte', 'granada', 'independencia', 'la paz', 'libertador', 'oriente', 'ovest', 'nord ovest',\n"
        "      'santiago', 'trujillo', 'valle']);")
# A territory drawn as a single unit is the whole entity: its seat is the entity's capital, as for a single-province state.
replace("    provinces[u[0]] = p;\n  });\n",
        "    provinces[u[0]] = p;\n    if (u[0] === u[2] + '_MAIN') { p.capital = countries[u[2]] ? countries[u[2]].capital : null; p.capitalOf = u[2]; }\n  });\n")
# A territory made of one unit is found once by the search and its population is not labelled as that of a larger entity.
replace("      if (!p.region) continue;                              // a state made of a single province is found as a state\n",
        "      if (!p.region || id === initialTerritory[id].owner + '_MAIN') continue;   // a state made of a single province is found as a state\n")
replace("(homeC && homeC.record.expansion && p.region ? 'Popolazione dell’entità di origine (non della provincia)'",
        "(homeC && homeC.record.expansion && p.region && provinces[homeId + '_MAIN'] !== p ? 'Popolazione dell’entità di origine (non della provincia)'")

(R / PAGE).write_text(h, encoding='utf-8')
subprocess.run(['node', 'scripts/incorpora-stati.js'], cwd=R, check=True)
subprocess.run(['node', 'scripts/incorpora-popolazione.js'], cwd=R, check=True)
print('pagina:', len(rows), 'unità aggiunte;', len(full), 'province in tutto')
