#!/usr/bin/env python3
"""Inserisce il Sud America del 1960 nella pagina: forme, province, confinanti, mappa più larga e pulsante «SA».

Legge la pagina da un commit di base (quello con le schede degli Stati, prima dell'inserimento), il piano delle divisioni
(src/data/sudamerica-plan-1960.json) e le forme (src/data/sudamerica-geometry-1960.json); scrive la pagina e poi aggiorna le
copie dei dati al suo interno. Si può rilanciare: parte sempre dalla pagina di base.
ATTENZIONE: per questo riscrive la pagina intera e cancellerebbe le modifiche fatte dopo alla pagina; per continuare a usarlo
dopo altre modifiche va aggiornata la base (--base).

    python3 scripts/integra-sudamerica-1960.py [--base 66bfcdc]
"""
import argparse, json, pathlib, re, subprocess

R = pathlib.Path(__file__).resolve().parents[1]
PAGE = 'src/storia-alternativa-prototipo.html'
ap = argparse.ArgumentParser()
ap.add_argument('--base', default='66bfcdc', help='commit da cui leggere la pagina senza il Sud America')
args = ap.parse_args()
plan = json.loads((R / 'src/data/sudamerica-plan-1960.json').read_text(encoding='utf-8'))
geo = json.loads((R / 'src/data/sudamerica-geometry-1960.json').read_text(encoding='utf-8'))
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
new_ids = [u['id'] for _, _, u in units] + [code + '_MAIN' for code in plan['singles']]
assert sorted(new_ids) == sorted(geo['order']), 'piano e forme non hanno le stesse unità'

# ---- forme ----------------------------------------------------------------------------------------------------------------------
sub = {u['id'] for _, _, u in units}
block = [
    '',
    '// Sud America 1960: forme da Natural Earth 1:10m (dominio pubblico) e geoBoundaries (CC BY 3.0 IGO: comuni del Cile e di Rio).',
    '// Sono i confini di oggi, approssimati per il 1960. Administrative boundaries courtesy of geoBoundaries.org.',
    'Object.assign(window.MAP_SVG.provincePolys, ' + j(geo['shapes']) + ');',
    'Object.assign(window.MAP_SVG.provinceHoles, ' + j(geo['holes']) + ');',
    'Object.assign(window.MAP_SVG.regionLabels, ' + j({k: v for k, v in geo['labels'].items() if k in sub}) + ');',
    'Object.assign(window.MAP_SVG.labels, ' + j(geo['stateLabels']) + ');',
    'Object.assign(window.MAP_SVG.countryBoxes, ' + j(geo['countryBoxes']) + ');',
    'window.MAP_SVG.borders.land += ' + j(' ' + geo['borders']['land']) + ';',
    'window.MAP_SVG.borders.coast += ' + j(' ' + geo['borders']['coast']) + ';',
    '',
]
i = h.index('</script>', h.index('window.MAP_SVG ='))
h = h[:i] + '\n'.join(block) + h[i:]

# ---- Stati con una provincia sola ----------------------------------------------------------------------------------------------
singles = [
    ('GUY', 'Guyana britannica', 'Colonia britannica', 'Amministrata dal Regno Unito, non Stato indipendente.'),
    ('SUR', 'Suriname', 'Paese autonomo del Regno dei Paesi Bassi', 'Autonomo negli affari interni, parte del Regno dei Paesi Bassi.'),
    ('GUF', 'Guyana francese', 'Dipartimento d’oltremare francese', 'Parte della Francia, non Stato indipendente.'),
    ('FLK', 'Isole Falkland', 'Colonia britannica',
     'Amministrate dal Regno Unito, rivendicate dall’Argentina. Il disegno include la Georgia del Sud.'),
]
assert sorted(s[0] for s in singles) == sorted(plan['singles'])
m = re.search(r'\n    RAP_MAIN: mkMain\(.*?\),', h)
h = h[:m.end()] + ''.join(
    f'\n    {code}_MAIN: mkMain({j(name)},{j(code)},50,50,50,' + j([status, 'Unità territoriale iniziale; parametri ludici provvisori.', extra]) + '),'
    for code, name, status, extra in singles) + h[m.end():]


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
M_CHL = 'Comuni di oggi raggruppati secondo le province del 1960; limiti approssimati'
M_RIO = 'Confine comunale di oggi (geoBoundaries); limiti approssimati'
M_CONV = 'Cerchio o marcatore convenzionale (città o isole)'
methods = extend('REGION_METHODS', [M_NE, M_CHL, M_RIO, M_CONV])

rows, audit, position = [], {}, {}
for code, state, u in units:
    special = u.get('special')
    method = M_CONV if u.get('disc') or u.get('marker') else M_CHL if special == 'chile' else M_RIO if special in ('rj', 'guanabara') else M_NE
    shape = 1 if u.get('marker') else 3 if u.get('disc') else 0      # REGION_KINDS: cell, marker, blob, disc
    position[code] = position.get(code, 0) + 1
    level = u.get('type') or state['level']
    rows.append([u['id'], u['name'], code, types.index(level), methods.index(method), position[code], shape, 50, 50, 50])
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
for k in geo['order']:
    for n in geo['neighbors'][k]:
        for x, y in ((k, n), (n, k)):           # reciproci, anche verso le province già sulla mappa
            if where[y] not in adj[where[x]]:
                adj[where[x]].append(where[y])
for k in geo['order']:
    adj[where[k]].sort()
for k in {n for k in geo['order'] for n in geo['neighbors'][k]} - set(geo['order']):
    adj[where[k]].sort()
h = h[:a] + '\n  const ADJ = [' + ''.join('\n    ' + j(r) + ',' for r in adj) + h[a_end:]
h = h[:start] + '\n  const PROV_ORDER = [' + ''.join('\n    ' + j(k) + ',' for k in full) + h[block_end('\n  const PROV_ORDER = ['):]

# ---- la mappa si allarga a est: stessa vista massima di prima --------------------------------------------------------------
replace('<svg id="euroSvg" viewBox="0 0 6800 3200"', '<svg id="euroSvg" viewBox="0 0 8400 3200"')
replace('aria-label="Mappa interattiva di Europa, Asia, Africa e Oceania"',
        'aria-label="Mappa interattiva di Europa, Asia, Africa, Oceania e Sud America"')
replace('const VBW = 6800, VBH = 3200;\n',
        'const VBW = 8400, VBH = 3200;\n  const MAX_SCALE = Math.round(24 * VBW / 6800);   // the closest view stays the same as with the narrower canvas\n')
replace('Math.min(24, ', 'Math.min(MAX_SCALE, ', count=6)
replace('const kmax = 24 * Math.max(0.05, rect.width / VBW);', 'const kmax = MAX_SCALE * Math.max(0.05, rect.width / VBW);')
replace('scale >= 23.5', 'scale >= MAX_SCALE - 0.5')
# The floor on screen pixels per map unit (for a map not laid out yet) must stay below a phone's width / VBW.
replace('Math.max(0.05, rect.width / VBW)', 'Math.max(0.02, rect.width / VBW)', count=2)
replace('Math.max(0.05, svgEl.getBoundingClientRect().width / VBW)', 'Math.max(0.02, svgEl.getBoundingClientRect().width / VBW)')

# ---- comandi: quattro pulsanti a destra, i continenti in basso a sinistra -------------------------------------------------
replace('  .map-controls .zoom-btn { flex:0 1 34px; min-height:24px; pointer-events:auto; }   /* six buttons: on a phone they shrink to fit the height of the map */\n',
        '  .map-controls .zoom-btn { flex:0 1 34px; min-height:24px; pointer-events:auto; }   /* four buttons: on a phone they shrink to fit the height of the map */\n'
        '  .map-controls.map-continents { top:auto; right:auto; left:8px; flex-direction:row; }\n'
        '  .map-controls.map-continents .zoom-btn { flex:0 0 34px; font-size:0.95rem; }\n')
replace('''          <button class="zoom-btn" id="africaBtn" type="button" title="Vai in Africa" aria-label="Vai in Africa">AF</button>
          <button class="zoom-btn" id="oceaniaBtn" type="button" title="Vai in Oceania" aria-label="Vai in Oceania">OC</button>
        </div>
''', '''        </div>
        <div class="map-controls map-continents" role="group" aria-label="Vai a un continente">
          <button class="zoom-btn" id="africaBtn" type="button" title="Vai in Africa" aria-label="Vai in Africa">AF</button>
          <button class="zoom-btn" id="oceaniaBtn" type="button" title="Vai in Oceania" aria-label="Vai in Oceania">OC</button>
          <button class="zoom-btn" id="southAmericaBtn" type="button" title="Vai in Sud America" aria-label="Vai in Sud America">SA</button>
        </div>
''')
replace("el('oceaniaBtn').onclick = () => focusExpansion('Oceania');\n",
        "el('oceaniaBtn').onclick = () => focusExpansion('Oceania');\n  el('southAmericaBtn').onclick = () => focusExpansion('Sud America');\n")

# ---- testi ---------------------------------------------------------------------------------------------------------------
replace('collegamenti insulari convenzionali. Solo uso non commerciale.</p>',
        'collegamenti insulari convenzionali. Solo uso non commerciale. Sud America: confini amministrativi di oggi, approssimati per il 1960 '
        '(Natural Earth, dominio pubblico; geoBoundaries, CC BY 3.0 IGO).</p>')
# I pulsanti dei continenti stanno in basso a sinistra: su una mappa stretta la vista si scosta di lato, per non coprire la terra.
replace("    tx = VBW / 2 - scale * (x0+x1)/2; ty = VBH / 2 - scale * (y0+y1)/2;\n",
        "    tx = VBW / 2 - scale * (x0+x1)/2; ty = VBH / 2 - scale * (y0+y1)/2;\n"
        "    // The continent buttons sit at the bottom left: on a narrow map the view is nudged sideways so that they do not cover the land.\n"
        "    const map = svgEl.getBoundingClientRect(), u = map.width / VBW;\n"
        "    const rowEnd = el('southAmericaBtn').getBoundingClientRect().right, colStart = el('worldBtn').getBoundingClientRect().left;\n"
        "    const nudge = Math.min(rowEnd + 4 - (map.left + (x0*scale + tx) * u), colStart - 4 - (map.left + (x1*scale + tx) * u));\n"
        "    if (u > 0 && nudge > 0) tx += nudge / u;\n")
replace('Un altro Stato di Africa o Oceania, non in elenco', 'Un altro Stato di Africa, Oceania o Sud America, non in elenco')
replace("' La mappa comprende Africa e Oceania: decolonizzazione", "' La mappa comprende Africa, Oceania e Sud America: decolonizzazione")
replace('The states added with Africa and Oceania count only', 'The states added with Africa, Oceania and South America count only')
replace('The states added with Africa and Oceania are listed only', 'The states added with Africa, Oceania and South America are listed only')
replace("RUA: ['ruanda', 'burundi'], RHF: ['rhodesi', 'nyasaland'], CIV: ['ivorian']\n",
        "RUA: ['ruanda', 'burundi'], RHF: ['rhodesi', 'nyasaland'], CIV: ['ivorian'],\n"
        "    ARG: ['argentin'], BOL: ['bolivian'], BRA: ['brasil'], CHL: ['cileno', 'cilena', 'cileni', 'cilene'], COL: ['colombian'],\n"
        "    PRY: ['paraguai'], PER: ['peruvian'], URY: ['uruguai'], VEN: ['venezuel'], SUR: ['surinam'], GUF: ['guiana francese', 'caienna'],\n"
        "    GUY: ['guyana'], FLK: ['falkland', 'malvin']\n")
# Some Spanish names are also everyday Italian words or other places: they are not enough to bring a province into the context.
replace('''    for (const id of Object.keys(PROVINCE_1960_AUDIT)) {
      if (held.has(id) || front.has(id) || named.includes(id)) continue;''',
        '''    const ordinary = new Set(['atlantico', 'capitale federale', 'central', 'colonia', 'distretto federale', 'florida', 'formosa', 'salta', 'salto']);
    for (const id of Object.keys(PROVINCE_1960_AUDIT)) {
      if (held.has(id) || front.has(id) || named.includes(id)) continue;''')
replace("(name.length >= 5 && (' '+text.replace(/[^a-z0-9]+/g,' ')+' ')",
        "(name.length >= 5 && !ordinary.has(name) && (' '+text.replace(/[^a-z0-9]+/g,' ')+' ')")
replace("el('pp-shape').textContent = A ? 'poligono ricostruito; confine approssimato' : SHAPE_TEXT[R.kind] || R.kind;",
        "el('pp-shape').textContent = A && R.kind === 'cell' ? 'poligono ricostruito; confine approssimato' : SHAPE_TEXT[R.kind] || R.kind;")

(R / PAGE).write_text(h, encoding='utf-8')
subprocess.run(['node', 'scripts/incorpora-stati.js'], cwd=R, check=True)
subprocess.run(['node', 'scripts/incorpora-popolazione.js'], cwd=R, check=True)
print('pagina:', len(rows), 'unità regionali e', len(singles), 'Stati interi aggiunti;', len(full), 'province in tutto')
