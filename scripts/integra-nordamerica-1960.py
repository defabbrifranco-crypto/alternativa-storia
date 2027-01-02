#!/usr/bin/env python3
"""Inserisce nella pagina il Nord America del 1960: forme, unità, confinanti, Groenlandia, Artico e pulsante «NA».

Legge la pagina da un commit di base (quello prima dell'inserimento), il piano delle divisioni
(src/data/nordamerica-plan-1960.json) e le forme (src/data/nordamerica-geometry-1960.json); scrive la pagina e poi aggiorna
le copie dei dati al suo interno (le schede degli Stati devono essere già nei file di dati). Si può rilanciare: parte sempre
dalla pagina di base.
ATTENZIONE: per questo riscrive la pagina intera e cancellerebbe le modifiche fatte dopo alla pagina; per continuare a usarlo
dopo altre modifiche va aggiornata la base (--base).

    python3 scripts/integra-nordamerica-1960.py [--base 5cc91ce]
"""
import argparse, json, pathlib, re, subprocess

R = pathlib.Path(__file__).resolve().parents[1]
PAGE = 'src/storia-alternativa-prototipo.html'
ap = argparse.ArgumentParser()
ap.add_argument('--base', default='5cc91ce', help='commit da cui leggere la pagina senza il Nord America')
args = ap.parse_args()
plan = json.loads((R / 'src/data/nordamerica-plan-1960.json').read_text(encoding='utf-8'))
geo = json.loads((R / 'src/data/nordamerica-geometry-1960.json').read_text(encoding='utf-8'))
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


def block_list(name):
    """Le righe (JSON) di una lista su più righe."""
    i = h.index('\n  const ' + name + ' = [')
    return [json.loads(x.strip().rstrip(',')) for x in h[i:block_end('\n  const ' + name + ' = [')].split('\n')[2:]]


units = [(code, state, u) for code, state in plan['states'].items() for u in state['units']]
new_ids = [u['id'] for _, _, u in units]
assert sorted(new_ids) == sorted(geo['order']), 'piano e forme non hanno le stesse unità'
OLD = [i for i in new_ids if i in block_list('PROV_ORDER')]
assert OLD == ['HAW_MAIN'], OLD          # le Hawaii erano già in mappa: passano agli Stati Uniti con lo stesso id

# ---- forme ----------------------------------------------------------------------------------------------------------------------
block = [
    '',
    '// Nord America 1960: forme da Natural Earth 1:10m (dominio pubblico), senza i laghi più grandi. Confini di oggi,',
    '// raggruppati o approssimati per il 1960. Le Hawaii, prima a parte, sono ora uno Stato degli Stati Uniti.',
    'Object.assign(window.MAP_SVG.provincePolys, ' + j(geo['shapes']) + ');',
    'Object.assign(window.MAP_SVG.provinceHoles, ' + j(geo['holes']) + ');',
    'Object.assign(window.MAP_SVG.regionLabels, ' + j(geo['labels']) + ');',
    'delete window.MAP_SVG.labels.HAW;',
    'delete window.MAP_SVG.countryBoxes.HAW;',
    'Object.assign(window.MAP_SVG.labels, ' + j(geo['stateLabels']) + ');',
    'Object.assign(window.MAP_SVG.countryBoxes, ' + j(geo['countryBoxes']) + ');',
    'window.MAP_SVG.borders.land += ' + j(' ' + geo['borders']['land']) + ';',
    'window.MAP_SVG.borders.coast += ' + j(' ' + geo['borders']['coast']) + ';',
    '',
]
i = h.index('</script>', h.rindex('window.MAP_SVG.borders.coast +='))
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
M_CONV = 'Cerchio o marcatore convenzionale (città o isole)'
methods = extend('REGION_METHODS', [M_NE, M_GROUP, M_CONV])


def method_of(u):
    if u.get('marker'):
        return M_CONV
    return M_GROUP if len(u['src']) > 1 and u['name'] != 'Yucatán' else M_NE


rows, audit, position, ratings = [], {}, {}, {}
for r in block_list('REGION_UNITS'):
    position[r[2]] = max(position.get(r[2], 0), r[5])
    ratings.setdefault(r[2], r[7:10])          # la Groenlandia prende i valori ludici della Danimarca, come le sue contee
for code, state, u in units:
    shape = 1 if u.get('marker') else 0      # REGION_KINDS: cell, marker, blob, disc
    position[code] = position.get(code, 0) + 1
    level = u.get('type') or state['level']
    rows.append([u['id'], u['name'], code, types.index(level), methods.index(method_of(u)), position[code], shape] + ratings.get(code, [50, 50, 50]))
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
# La scheda a parte delle Hawaii (territorio con una sola unità) non c'è più.
h, n = re.subn(r'\n    HAW_MAIN: mkMain\("Hawaii","HAW",[^\n]*', '', h)
assert n == 1

# ---- ordine e confinanti ---------------------------------------------------------------------------------------------------
order, adj = block_list('PROV_ORDER'), block_list('ADJ')
assert len(order) == len(adj)
full = order + [k for k in geo['order'] if k not in order]
where = {k: i for i, k in enumerate(full)}
assert len(where) == len(full)
adj += [[] for _ in full[len(order):]]
touched = set()
for k in geo['order']:
    for n in geo['neighbors'][k]:
        for x, y in ((k, n), (n, k)):           # reciproci, anche verso le province già sulla mappa
            touched.add(x)
            if where[y] not in adj[where[x]]:
                adj[where[x]].append(where[y])
for k in touched:
    adj[where[k]].sort()
a, a_end = h.index('\n  const ADJ = ['), block_end('\n  const ADJ = [')
h = h[:a] + '\n  const ADJ = [' + ''.join('\n    ' + j(r) + ',' for r in adj) + h[a_end:]
start = h.index('\n  const PROV_ORDER = [')
h = h[:start] + '\n  const PROV_ORDER = [' + ''.join('\n    ' + j(k) + ',' for k in full) + h[block_end('\n  const PROV_ORDER = ['):]

# ---- la mappa: più larga a est per la Groenlandia, spazio in alto per l'Artico --------------------------------------------
replace('<svg id="euroSvg" viewBox="0 0 8400 3200"', '<svg id="euroSvg" viewBox="0 0 8850 3200"')
replace('  const VBW = 8400, VBH = 3200;\n',
        '  const VBW = 8850, VBH = 3200;\n  const VBY0 = -200;          // l’Artico (Canada, Groenlandia) sta sopra il bordo di prima: y negative\n')
replace('p.y >= 0 && p.y <= VBH) return', 'p.y >= VBY0 && p.y <= VBH) return')
replace('x < 0 || x > VBW || y < 0 || y > VBH) return;', 'x < 0 || x > VBW || y < VBY0 || y > VBH) return;')
# La Groenlandia orientale (a ovest di 30° O finiva a sinistra, accanto all'Islanda) va a destra, col resto dell'isola.
replace('const geoToMap = (lat, lon) => ({ x: ((lon < -30 ? lon + 360 : lon)',
        'const geoToMap = (lat, lon) => ({ x: ((lon < -30 || (lat > 68 && lon < -10) ? lon + 360 : lon)')

# ---- comandi: quinto pulsante dei continenti ------------------------------------------------------------------------------
CA = '          <button class="zoom-btn" id="centralAmericaBtn" type="button" title="Vai in Centro America e Caraibi" aria-label="Vai in Centro America e Caraibi">CA</button>\n'
replace(CA, CA + '          <button class="zoom-btn" id="northAmericaBtn" type="button" title="Vai in Nord America" aria-label="Vai in Nord America">NA</button>\n')
replace("el('centralAmericaBtn').onclick = () => focusExpansion('Centro America');\n",
        "el('centralAmericaBtn').onclick = () => focusExpansion('Centro America');\n  el('northAmericaBtn').onclick = () => focusExpansion('Nord America');\n")
replace("const row = el('centralAmericaBtn').getBoundingClientRect()", "const row = el('northAmericaBtn').getBoundingClientRect()")

# ---- testi ---------------------------------------------------------------------------------------------------------------
replace('aria-label="Mappa interattiva di Europa, Asia, Africa, Oceania, Sud America, Centro America e Caraibi"',
        'aria-label="Mappa interattiva di Europa, Asia, Africa, Oceania e delle Americhe"')
replace('(Natural Earth, dominio pubblico; geoBoundaries, CC BY 4.0).</p>',
        '(Natural Earth, dominio pubblico; geoBoundaries, CC BY 4.0). Nord America e Groenlandia: confini di oggi, raggruppati o '
        'approssimati per il 1960, senza i laghi più grandi (Natural Earth, dominio pubblico).</p>')
replace('Un altro Stato di Africa, Oceania, Sud o Centro America, non in elenco', 'Un altro Stato di Africa, Oceania o delle Americhe, non in elenco')
replace("' La mappa comprende Africa, Oceania, Sud America, Centro America e Caraibi: decolonizzazione",
        "' La mappa comprende Africa, Oceania e le Americhe: decolonizzazione")
replace("ANT: ['aruba', 'curacao'], PRI: ['portorican'], VIR: ['isole vergini americane']\n",
        "ANT: ['aruba', 'curacao'], PRI: ['portorican'], VIR: ['isole vergini americane'],\n"
        "    USA: ['statunitens', 'americani', 'washington', 'casa bianca', 'nuovo messico'], CAN: ['canades', 'ottawa', 'nuova scozia', 'columbia britannica'],\n"
        "    MEX: ['messican'], SPM: ['miquelon']\n")
# Nomi che sono anche parole, cognomi o luoghi altrove: da soli non portano la provincia nel contesto.
replace("'santiago', 'trujillo', 'valle']);",
        "'santiago', 'trujillo', 'valle',\n      'alberta', 'chihuahua', 'georgia', 'guerrero', 'hidalgo', 'indiana', 'montana', 'new york', 'sonora', 'tabasco', 'virginia', 'washington']);")

(R / PAGE).write_text(h, encoding='utf-8')
subprocess.run(['node', 'scripts/incorpora-stati.js'], cwd=R, check=True)
subprocess.run(['node', 'scripts/incorpora-popolazione.js'], cwd=R, check=True)
print('pagina:', len(rows), 'unità (di cui le Hawaii, già presenti);', len(full), 'province in tutto')
