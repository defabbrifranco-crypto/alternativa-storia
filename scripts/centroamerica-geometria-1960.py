#!/usr/bin/env python3
"""Genera src/data/centroamerica-geometry-1960.json dal piano src/data/centroamerica-plan-1960.json.

Sorgenti (non incluse nel repository):
  --ne        Natural Earth 10m, ne_10m_admin_1_states_provinces (GeoJSON, dominio pubblico)
  --pan       geoBoundaries gbOpen PAN ADM2 (CC BY 4.0): solo i distretti dell'odierna comarca Ngäbe-Buglé
  --mapshaper eseguibile di mapshaper (usato 0.8.36)
La geometria del Sud America già in repository serve per i confinanti (Panama-Colombia) e i passaggi col Venezuela.
La proiezione è quella di scripts/espandi-1960.py e di scripts/sudamerica-geometria-1960.py.
"""
import argparse, json, math, pathlib, subprocess, tempfile
import numpy as np
import shapely
from shapely.geometry import shape, mapping, Point, Polygon, LineString
from shapely.ops import unary_union, linemerge, polylabel

R = pathlib.Path(__file__).resolve().parents[1]
ap = argparse.ArgumentParser()
for a in ('ne', 'pan', 'mapshaper'):
    ap.add_argument('--' + a, required=True)
args = ap.parse_args()
plan = json.loads((R / 'src/data/centroamerica-plan-1960.json').read_text(encoding='utf-8'))
sud = json.loads((R / 'src/data/sudamerica-geometry-1960.json').read_text(encoding='utf-8'))
MIN_AREA = 1.5      # unità di mappa al quadrato: isole più piccole non si disegnano (salvo i marcatori)
INTERVAL = 0.7      # semplificazione, in unità di mappa (circa 3 km)
DISC = 3.0          # raggio dei marcatori delle isole minime, se il piano non ne indica un altro
NGABE = {'Chiriquí': ('Besiko', 'Mironó', 'Müna', 'Nole Duima'), 'Bocas del Toro': ('Kankintú', 'Kusapín'), 'Veraguas': ('Ñürüm',)}


def polys(g):
    if g.is_empty:
        return []
    if g.geom_type == 'Polygon':
        return [g]
    return [p for x in getattr(g, 'geoms', []) for p in polys(x)]


def clean(g):
    return unary_union(polys(shapely.make_valid(g)))


def load(p):
    return json.loads(pathlib.Path(p).read_text(encoding='utf-8'))['features']


# ---- unità di primo livello di Natural Earth --------------------------------------------------------------
specs = [u for st in plan['states'].values() for u in st['units']]
wanted = {a for u in specs for a, _ in u['src']} | {'PAN'}
ne = {}
for f in load(args.ne):
    p = f['properties']
    if p['adm0_a3'] in wanted:
        ne.setdefault(p['adm0_a3'], {}).setdefault(p.get('name') or p['iso_3166_2'], []).append(clean(shape(f['geometry'])))
ne = {c: {n: unary_union(g) for n, g in v.items()} for c, v in ne.items()}


def pick(a, name):
    if name is None:
        return list(ne[a].values())
    assert name in ne[a], (a, name, sorted(ne[a]))
    return [ne[a][name]]


units = {}
for u in specs:
    if u.get('special') == 'canal':
        continue
    units[u['id']] = unary_union([g for a, n in u['src'] for g in pick(a, n)])

# L'odierna comarca Ngäbe-Buglé torna alle tre province, seguendo i distretti di oggi.
comarca = ne['PAN']['Ngöbe Buglé']
districts = {f['properties']['shapeName']: clean(shape(f['geometry'])) for f in load(args.pan)}
ids = {u['name']: u['id'] for u in plan['states']['PAN']['units']}
taken, parts = Polygon(), {}
for prov, names in NGABE.items():
    g = clean(unary_union([districts[n] for n in names]).intersection(comarca).difference(taken))
    parts[ids[prov]] = [g]
    taken = unary_union([taken, g])
grown = {i: unary_union([units[i]] + v).buffer(.01) for i, v in parts.items()}
for p in polys(clean(comarca.difference(taken))):
    if p.area >= 1e-6:
        target = max(parts, key=lambda i: (p.boundary.intersection(grown[i]).length, -p.distance(grown[i])))
        parts[target].append(p)
for i, v in parts.items():
    units[i] = clean(unary_union([units[i]] + v))

# Zona del Canale: fascia attorno al tracciato, ritagliata sulla terra, senza Panama e Colón.
canal = plan['canal']
zone = LineString(canal['line']).buffer(canal['half_width_km'] / 110.6, quad_segs=6)
for lon, lat, km in canal['exclude']:
    zone = zone.difference(Point(lon, lat).buffer(km / 110.6, quad_segs=6))
pan_ids = list(ids.values())
zone = clean(zone.intersection(unary_union([units[i] for i in pan_ids])))
zone = max(polys(zone), key=lambda p: p.area)
for i in pan_ids:
    units[i] = clean(units[i].difference(zone))
units['PCZ_MAIN'] = zone


# ---- proiezione, pulizia e semplificazione ------------------------------------------------------------------
def project(c):
    lon = np.where(c[:, 0] < -30, c[:, 0] + 360, c[:, 0])
    k = 23.219391711947896
    return np.column_stack(((lon + 10.761293097999942) * k + 436.9, (71.42710195500006 + 153.5 / k - c[:, 1]) * k))


def trim(g):
    pp = sorted(polys(g), key=lambda p: -p.area)
    return unary_union(pp[:1] + [p for p in pp[1:] if p.area >= MIN_AREA])


spec = {u['id']: u for u in specs}
markers = {i for i, u in spec.items() if u.get('marker')}
flat = {i: trim(clean(shapely.transform(g, project))) for i, g in units.items()}
features = [{'type': 'Feature', 'properties': {'uid': i}, 'geometry': mapping(g)} for i, g in flat.items() if i not in markers]
with tempfile.TemporaryDirectory() as tmp:
    src, out = pathlib.Path(tmp, 'in.geojson'), pathlib.Path(tmp, 'out.geojson')
    src.write_text(json.dumps({'type': 'FeatureCollection', 'features': features}))
    subprocess.run([args.mapshaper, '-i', str(src), 'snap', 'snap-interval=0.15', '-clean', 'gap-fill-area=6',
                    '-simplify', f'interval={INTERVAL}', 'keep-shapes', '-clean', 'allow-empty',
                    '-o', str(out), 'format=geojson', 'precision=0.001'], check=True)
    geo = {f['properties']['uid']: clean(shape(f['geometry'])) for f in json.loads(out.read_text())['features'] if f['geometry']}
geo.update({i: flat[i] for i in markers})
assert set(geo) == set(units), set(units) - set(geo)
assert not [i for i, g in geo.items() if g.is_empty], [i for i, g in geo.items() if g.is_empty]


# ---- confinanti (sulla geometria vera) e passaggi marittimi -------------------------------------------------
def from_rings(rings):
    return clean(unary_union([Polygon([tuple(map(float, q.split(','))) for q in r.split()]) for r in rings]))


south = {i: from_rings(v) for i, v in sud['shapes'].items() if i.split('_')[0] in ('COL', 'VEN')}
order = [u['id'] for st in plan['states'].values() for u in st['units']]
country = {u['id']: c for c, st in plan['states'].items() for u in st['units']}
neighbors = {i: set() for i in order}
links = {}


def edge(a, b, kind=None):
    for x, y in ((a, b), (b, a)):
        if x in neighbors:
            neighbors[x].add(y)
    if kind:
        links['|'.join(sorted((a, b)))] = kind


for n, a in enumerate(order):
    for b in order[n + 1:]:
        if geo[a].distance(geo[b]) > 1:
            continue
        if geo[a].boundary.intersection(geo[b].boundary).length > .3 or geo[a].intersection(geo[b]).area > .05:
            edge(a, b)
# frontiera di terra con la Colombia: le due semplificazioni non coincidono al millimetro
for a in order:
    if country[a] == 'PAN':
        for b, g in south.items():
            if b.startswith('COL') and geo[a].boundary.intersection(g.buffer(.8)).length > 2:
                edge(a, b)
# Ogni Stato deve essere un grafo connesso: le isole si collegano all'unità più vicina dello stesso Stato.
for c in dict.fromkeys(country.values()):
    mine = [i for i in order if country[i] == c]
    while True:
        seen, todo = {mine[0]}, [mine[0]]
        while todo:
            for v in neighbors[todo.pop()]:
                if v in mine and v not in seen:
                    seen.add(v)
                    todo.append(v)
        if len(seen) == len(mine):
            break
        a, b = min(((a, b) for a in sorted(seen) for b in sorted(set(mine) - seen)), key=lambda p: (geo[p[0]].distance(geo[p[1]]), p))
        edge(a, b, 'passaggio interno marittimo (gioco)')
for a, b in plan['sea_links']:
    edge(a, b, 'collegamento marittimo convenzionale (gioco)')
for a, c in plan['nearest_links']:
    b = min((j for j in south if j.startswith(c)), key=lambda j: (geo[a].distance(south[j]), j))
    edge(a, b, 'collegamento marittimo convenzionale (gioco)')
for i in order:
    if not neighbors[i]:
        b = min((j for j in order if j != i), key=lambda j: geo[i].distance(geo[j]))
        edge(i, b, 'passaggio marittimo (gioco)')

# ---- confini da disegnare: fra Stati e coste ------------------------------------------------------------------
union = {c: clean(unary_union([geo[i] for i in order if country[i] == c])) for c in dict.fromkeys(country.values())}
fmt = lambda v: f'{round(float(v), 1):g}'
line = lambda pts: ' '.join(f'{fmt(x)},{fmt(y)}' for x, y in pts)


def paths(g):
    if g.is_empty:
        return []
    if g.geom_type == 'MultiLineString':
        g = linemerge(g)
    if g.geom_type in ('LineString', 'LinearRing'):
        return [g]
    return [x for y in getattr(g, 'geoms', []) for x in paths(y)]


codes = list(union)
land = []
for n, a in enumerate(codes):
    for b in codes[n + 1:]:
        shared = union[a].boundary.intersection(union[b].boundary.buffer(.02))
        land += [p for p in paths(shared) if p.length > .5]
col = unary_union([g for i, g in south.items() if i.startswith('COL')])
frontier = union['PAN'].boundary.intersection(col.buffer(.8))
land += [p for p in paths(frontier) if p.length > 2]
land = unary_union(land)
coast = unary_union(list(union.values())).boundary.difference(land.buffer(.08))
d = lambda g: ' '.join('M' + line(p.coords) for p in paths(g) if p.length > .5)
borders = {'land': d(land), 'coast': d(coast)}

# ---- marcatori delle isole minime, anelli ed etichette -------------------------------------------------------
circle = lambda q, r: Polygon([(q.x + r * math.cos(k * math.pi / 6), q.y + r * math.sin(k * math.pi / 6)) for k in range(12)])
drawn, centres = dict(geo), {}
for i in (j for j in order if j in markers):
    at = spec[i].get('at')
    q = Point(project(np.array([at]))[0]) if at else max(polys(geo[i]), key=lambda p: p.area).representative_point()
    centres[i] = q
    drawn[i] = circle(q, spec[i].get('r', DISC))


def ring(coords):
    pts = []
    for x, y in coords:
        p = (round(x, 1), round(y, 1))
        if not pts or pts[-1] != p:
            pts.append(p)
    if len(pts) > 1 and pts[0] == pts[-1]:
        pts.pop()
    if len(set(pts)) < 3:
        return None
    area = sum(x * pts[(k + 1) % len(pts)][1] - y * pts[(k + 1) % len(pts)][0] for k, (x, y) in enumerate(pts))
    return line(pts) if abs(area) > .02 else None


shapes, holes, labels = {}, {}, {}
for i in [j for j in order if j not in markers] + [j for j in order if j in markers]:
    pp = sorted(polys(drawn[i]), key=lambda p: -p.area)
    shapes[i], holes[i] = [], []
    for p in pp:
        r = ring(p.exterior.coords)
        if r:
            shapes[i].append(r)
            holes[i].append([h for h in (ring(x.coords) for x in p.interiors if Polygon(x).area > .3) if h])
    assert shapes[i], i
    if i in centres:
        q, r = centres[i], spec[i].get('r', DISC)
        labels[i] = [round(q.x, 1), round(q.y, 1), r * 2 - .5, r * 2 - .5, r, 1, r]
    else:
        q = polylabel(pp[0], .2)
        x0, y0, x1, y1 = pp[0].bounds
        labels[i] = [round(q.x, 1), round(q.y, 1), round(x1 - x0, 1), round(y1 - y0, 1)]

state_labels, boxes = {}, {}
for c, g in union.items():
    pp = sorted(polys(g), key=lambda p: -p.area)
    q = polylabel(pp[0], .3)
    x0, y0, x1, y1 = pp[0].bounds
    state_labels[c] = [round(q.x, 1), round(q.y, 1), round(x1 - x0, 1), round(y1 - y0, 1)]
    boxes[c] = [[round(v, 1) for v in p.bounds] for p in pp if p.area >= 12 or p is pp[0]]

out = {
    'reference_date': plan['reference_date'], 'license': plan['license'], 'sources': plan['geometry_sources'],
    'order': order, 'shapes': shapes, 'holes': holes, 'labels': labels, 'stateLabels': state_labels, 'countryBoxes': boxes,
    'neighbors': {i: sorted(neighbors[i]) for i in order}, 'links': dict(sorted(links.items())),
    'discs': [], 'markers': [i for i in order if i in markers], 'borders': borders,
}
(R / 'src/data/centroamerica-geometry-1960.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
pts = sum(len(s.split()) for v in shapes.values() for s in v)
print('unità', len(order), 'anelli', sum(map(len, shapes.values())), 'punti', pts,
      'byte', (R / 'src/data/centroamerica-geometry-1960.json').stat().st_size)
print('x', min(b[0] for v in boxes.values() for b in v), max(b[2] for v in boxes.values() for b in v),
      'y', min(b[1] for v in boxes.values() for b in v), max(b[3] for v in boxes.values() for b in v))
name = {u['id']: u['name'] for u in specs}
for k, v in links.items():
    a, b = k.split('|')
    print(' ', name.get(a, a), '-', name.get(b, b), v.split()[0])
for c in codes:
    print(c, round(union[c].area), end='; ')
print()
print({name[i]: sorted(name.get(j, j) for j in neighbors[i] if not j.startswith(country[i])) for i in order if any(not j.startswith(country[i]) for j in neighbors[i]) and country[i] in ('PAN', 'GTM', 'HND', 'NIC', 'PCZ')})
