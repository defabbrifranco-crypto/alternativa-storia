#!/usr/bin/env python3
"""Genera src/data/sudamerica-geometry-1960.json dal piano src/data/sudamerica-plan-1960.json.

Sorgenti (non incluse nel repository):
  --ne        Natural Earth 10m, ne_10m_admin_1_states_provinces (GeoJSON, dominio pubblico)
  --bra       geoBoundaries gbOpen BRA ADM2 semplificato (CC BY 3.0 IGO): solo il comune di Rio de Janeiro
  --chl2      geoBoundaries gbOpen CHL ADM2 semplificato (CC BY 3.0 IGO)
  --chl3      geoBoundaries gbOpen CHL ADM3 semplificato (CC BY 3.0 IGO)
  --mapshaper eseguibile di mapshaper (usato 0.8.36), per semplificare senza aprire fessure fra vicini
Serve shapely (usato 2.2.0). La proiezione è quella di scripts/espandi-1960.py.
"""
import argparse, json, math, pathlib, subprocess, tempfile
import numpy as np
import shapely
from shapely import affinity
from shapely.geometry import shape, mapping, Point, Polygon, MultiPolygon, LineString
from shapely.ops import unary_union, linemerge, polylabel

R = pathlib.Path(__file__).resolve().parents[1]
ap = argparse.ArgumentParser()
for a in ('ne', 'bra', 'chl2', 'chl3', 'mapshaper'):
    ap.add_argument('--' + a, required=True)
args = ap.parse_args()
plan = json.loads((R / 'src/data/sudamerica-plan-1960.json').read_text(encoding='utf-8'))
MIN_AREA = 1.5      # unità di mappa al quadrato (circa 30 km²): isole più piccole non si disegnano
INTERVAL = 0.7      # semplificazione, in unità di mappa (circa 3 km)
DISC = 3.5          # raggio dei dischi delle città capitale e dei marcatori delle isole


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


def keep(g, test):
    return unary_union([p for p in polys(g) if test(p.representative_point())])


# ---- unità di primo livello di Natural Earth --------------------------------------------------------------
CODES = {'ARG', 'BOL', 'BRA', 'CHL', 'COL', 'ECU', 'PRY', 'PER', 'URY', 'VEN', 'GUY', 'SUR', 'FLK', 'SGS'}
ne = {}
for f in load(args.ne):
    p = f['properties']
    c = p['adm0_a3']
    if c == 'FRA' and p.get('name') != 'Guyane française':
        continue
    if c not in CODES and c != 'FRA':
        continue
    g = clean(shape(f['geometry']))
    # Fuori: Trindade, Martino e Paolo e le Sandwich Australi (a est di 30° O), l'Antartide.
    g = keep(g, lambda q: q.x < -30 and q.y > -60)
    ne.setdefault(c, {})[p.get('name') or p['iso_3166_2']] = g

units = {}          # id -> geometria in gradi
for code, st in plan['states'].items():
    for u in st['units']:
        sp = u.get('special')
        if sp == 'chile':
            continue
        missing = [n for n in u['ne'] if n not in ne[code]]
        assert not missing, (u['id'], missing)
        g = unary_union([ne[code][n] for n in u['ne']])
        if sp == 'noronha':
            g = keep(g, lambda q: q.x > -33.5)
        elif u['name'] in ('Pernambuco', 'Rio Grande do Norte'):   # Natural Earth mette Fernando de Noronha nel Rio Grande do Norte
            g = keep(g, lambda q: q.x <= -33.5)
        units[u['id']] = g

# Guanabara = il comune di Rio de Janeiro dentro lo Stato di Rio di Natural Earth
rj = ne['BRA']['Rio de Janeiro']
rio = [clean(shape(f['geometry'])) for f in load(args.bra) if f['properties']['shapeName'] == 'Rio de Janeiro']
rio = unary_union([g for g in rio if rj.buffer(.05).contains(g.representative_point())])
assert not rio.is_empty
gb = clean(rj.intersection(rio.buffer(.012)))
rest = clean(rj.difference(gb))
crumbs = [p for p in polys(rest) if p.area < .004 and p.distance(gb) < 1e-6]
gb = unary_union([gb] + crumbs)
rest = unary_union([p for p in polys(rest) if not any(p.equals(c) for c in crumbs)])
ids = {u.get('special'): u['id'] for u in plan['states']['BRA']['units'] if u.get('special')}
units[ids['rj']], units[ids['guanabara']] = rest, gb

# Cile: comuni di oggi raggruppati nelle province del 1960, ritagliati sul contorno di Natural Earth
mask = unary_union(list(ne['CHL'].values()))
mask = keep(mask, lambda q: not (q.x < -90 and q.y > -35))          # l'Isola di Pasqua è già un'unità a parte
modern = [(f['properties']['shapeName'], clean(shape(f['geometry']))) for f in load(args.chl2)]
tree = shapely.STRtree([g for _, g in modern])
chile, used = {}, set()
for f in load(args.chl3):
    name, g = f['properties']['shapeName'], clean(shape(f['geometry']))
    hits = tree.query(g, predicate='intersects')
    prov = modern[max(hits, key=lambda i: g.intersection(modern[i][1]).area)][0]
    target = plan['chile']['communes'].get(name, plan['chile']['provinces'][prov])
    used.add(name)
    if target:
        chile.setdefault(target, []).append(g)
assert not set(plan['chile']['communes']) - used, set(plan['chile']['communes']) - used
chl_ids = [u['id'] for u in plan['states']['CHL']['units']]
taken = Polygon()
parts = {}
for i in chl_ids:
    g = clean(unary_union(chile[i]).intersection(mask).difference(taken))
    parts[i] = g
    taken = unary_union([taken, g])
grown = {i: parts[i].buffer(.01) for i in chl_ids}
extra = {i: [] for i in chl_ids}
for p in polys(clean(mask.difference(taken))):
    if p.area < 1e-5:
        continue
    edge = p.boundary
    target = max(chl_ids, key=lambda i: (edge.intersection(grown[i]).length, -p.distance(parts[i])))
    extra[target].append(p)
for i in chl_ids:
    units[i] = clean(unary_union([parts[i]] + extra[i]))

singles = {}
for code, src in plan['singles'].items():
    g = unary_union([g for c in src for g in ne[c].values()])
    singles[code] = units[code + '_MAIN'] = g


# ---- proiezione, pulizia e semplificazione ------------------------------------------------------------------
def project(c):
    lon = np.where(c[:, 0] < -30, c[:, 0] + 360, c[:, 0])
    k = 23.219391711947896
    return np.column_stack(((lon + 10.761293097999942) * k + 436.9, (71.42710195500006 + 153.5 / k - c[:, 1]) * k))


def trim(g):
    pp = sorted(polys(g), key=lambda p: -p.area)
    return unary_union(pp[:1] + [p for p in pp[1:] if p.area >= MIN_AREA])


# Le piccole isole disegnate come marcatori non passano da mapshaper, che le toglierebbe come schegge.
tiny = {u['id'] for st in plan['states'].values() for u in st['units'] if u.get('marker')}
flat = {i: trim(clean(shapely.transform(g, project))) for i, g in units.items()}
features = [{'type': 'Feature', 'properties': {'uid': i}, 'geometry': mapping(g)} for i, g in flat.items() if i not in tiny]
with tempfile.TemporaryDirectory() as tmp:
    src, out = pathlib.Path(tmp, 'in.geojson'), pathlib.Path(tmp, 'out.geojson')
    src.write_text(json.dumps({'type': 'FeatureCollection', 'features': features}))
    subprocess.run([args.mapshaper, '-i', str(src), 'snap', 'snap-interval=0.15', '-clean', 'gap-fill-area=6',
                    '-simplify', f'interval={INTERVAL}', 'keep-shapes', '-clean', 'allow-empty',
                    '-o', str(out), 'format=geojson', 'precision=0.001'], check=True)
    geo = {f['properties']['uid']: clean(shape(f['geometry'])) for f in json.loads(out.read_text())['features'] if f['geometry']}
geo.update({i: flat[i] for i in tiny})
assert set(geo) == set(units), set(units) - set(geo)
assert not [i for i, g in geo.items() if g.is_empty], [i for i, g in geo.items() if g.is_empty]

# ---- confinanti, sulla geometria vera (prima dei dischi) --------------------------------------------------
order = [u['id'] for st in plan['states'].values() for u in st['units']] + [c + '_MAIN' for c in plan['singles']]
country = {u['id']: c for c, st in plan['states'].items() for u in st['units']}
country.update({c + '_MAIN': c for c in plan['singles']})
spec = {u['id']: u for st in plan['states'].values() for u in st['units']}
neighbors = {i: set() for i in order}
links = {}


def edge(a, b, kind=None):
    neighbors[a].add(b)
    if b in neighbors:
        neighbors[b].add(a)
    if kind:
        links['|'.join(sorted((a, b)))] = kind


bounds = {i: geo[i].bounds for i in order}
for n, a in enumerate(order):
    for b in order[n + 1:]:
        x, y = bounds[a], bounds[b]
        if x[0] > y[2] + 1 or y[0] > x[2] + 1 or x[1] > y[3] + 1 or y[1] > x[3] + 1:
            continue
        if geo[a].boundary.intersection(geo[b].boundary).length > .3 or geo[a].intersection(geo[b]).area > .05:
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
# Anche un'isola che ha già un vicino nel suo Stato ma nessuna terra accanto resta raggiungibile.
for i in order:
    if not neighbors[i]:
        b = min((j for j in order if j != i), key=lambda j: geo[i].distance(geo[j]))
        edge(i, b, 'passaggio marittimo (gioco)')
for a, b in plan['sea_links']:
    edge(a, b, 'collegamento marittimo convenzionale (gioco)')

# ---- confini da disegnare: fra Stati e coste ------------------------------------------------------------------
union = {c: unary_union([geo[i] for i in order if country[i] == c]) for c in dict.fromkeys(country.values())}
union = {c: clean(g) for c, g in union.items()}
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
land = unary_union(land)
coast = unary_union(list(union.values())).boundary.difference(land.buffer(.08))
d = lambda g: ' '.join('M' + line(p.coords) for p in paths(g) if p.length > .5)
borders = {'land': d(land), 'coast': d(coast)}

# ---- dischi (città capitale) e marcatori (piccole isole) ------------------------------------------------------
disc_ids = [i for i in order if i in spec and spec[i].get('disc')]
marker_ids = [i for i in order if i in spec and spec[i].get('marker')]
circle = lambda q: Polygon([(q.x + DISC * math.cos(k * math.pi / 6), q.y + DISC * math.sin(k * math.pi / 6)) for k in range(12)])
drawn = dict(geo)
for i in disc_ids:
    host = max((j for j in neighbors[i] if j not in disc_ids and country[j] == country[i]),
               key=lambda j: geo[i].boundary.intersection(geo[j].boundary.buffer(.02)).length)
    drawn[host] = clean(unary_union([drawn[host], geo[i].buffer(.02)]).buffer(-.001))
centres = {}
for i in disc_ids + marker_ids:
    big = max(polys(geo[i]), key=lambda p: p.area)
    centres[i] = big.representative_point()
    drawn[i] = circle(centres[i])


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
discs_area = unary_union([drawn[i] for i in disc_ids])
beside_discs = unary_union([affinity.scale(centres[i].buffer(DISC + 1), xfact=13, yfact=2) for i in disc_ids])
for i in [j for j in order if j not in disc_ids + marker_ids] + disc_ids + marker_ids:
    pp = sorted(polys(drawn[i]), key=lambda p: -p.area)
    shapes[i], holes[i] = [], []
    for p in pp:
        r = ring(p.exterior.coords)
        if r:
            shapes[i].append(r)
            holes[i].append([h for h in (ring(x.coords) for x in p.interiors if Polygon(x).area > .3) if h])
    assert shapes[i], i
    if i in centres:
        q = centres[i]
        labels[i] = [round(q.x, 1), round(q.y, 1), DISC * 2 - .5, DISC * 2 - .5, DISC, 1, DISC]
    else:
        # il nome sta lontano dai dischi delle città, soprattutto in orizzontale, dove il testo si allunga
        free = clean(pp[0].difference(beside_discs))
        if not polys(free) or max(p.area for p in polys(free)) < 40:
            free = clean(pp[0].difference(discs_area.buffer(.5)))
        big = max(polys(free), key=lambda p: p.area)
        q = polylabel(big, .5)
        x0, y0, x1, y1 = pp[0].bounds
        labels[i] = [round(q.x, 1), round(q.y, 1), round(x1 - x0, 1), round(y1 - y0, 1)]

state_labels, boxes = {}, {}
for c, g in union.items():
    pp = sorted(polys(g), key=lambda p: -p.area)
    q = polylabel(pp[0], .5)
    x0, y0, x1, y1 = pp[0].bounds
    state_labels[c] = [round(q.x, 1), round(q.y, 1), round(x1 - x0, 1), round(y1 - y0, 1)]
    boxes[c] = [[round(v, 1) for v in p.bounds] for p in pp if p.area >= 12 or p is pp[0]]

out = {
    'reference_date': plan['reference_date'], 'license': plan['license'], 'sources': plan['geometry_sources'],
    'order': order, 'shapes': shapes, 'holes': holes, 'labels': labels, 'stateLabels': state_labels, 'countryBoxes': boxes,
    'neighbors': {i: sorted(neighbors[i]) for i in order}, 'links': dict(sorted(links.items())),
    'discs': disc_ids, 'markers': marker_ids, 'borders': borders,
}
(R / 'src/data/sudamerica-geometry-1960.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
pts = sum(len(s.split()) for v in shapes.values() for s in v)
print('unità', len(order), 'anelli', sum(map(len, shapes.values())), 'punti', pts,
      'byte', (R / 'src/data/sudamerica-geometry-1960.json').stat().st_size)
print('x', min(b[0] for v in boxes.values() for b in v), max(b[2] for v in boxes.values() for b in v),
      'y', min(b[1] for v in boxes.values() for b in v), max(b[3] for v in boxes.values() for b in v))
for k, v in links.items():
    print(' ', k, v)
