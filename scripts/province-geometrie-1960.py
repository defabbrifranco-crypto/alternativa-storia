#!/usr/bin/env python3
"""Generazione ripetibile del solo asset cartografico privato. Richiede Python GDAL/GEOS.
Riferimenti PD/CC0 separati; ritaglio sui contorni ereditati CShapes CC BY-NC-SA 4.0.
Non modifica la base. Il run finale produce anche metriche di scarto reale."""
import argparse, itertools, json, math, pathlib, subprocess, sys
from osgeo import ogr
ogr.UseExceptions()
ROOT=pathlib.Path(__file__).resolve().parents[1]
D=ROOT/'src/data'
BASE='55a5b1464d186115f4a5442ed8d7d9882d0ea69f'
P=argparse.ArgumentParser()
P.add_argument('--lotto',choices=['Africa','entrambi'],default='entrambi')
P.add_argument('--base-dir',type=pathlib.Path)
args=P.parse_args()
def base_html():
    if args.base_dir:return (args.base_dir/'src/storia-alternativa-prototipo.html').read_text()
    return subprocess.check_output(['git','show',BASE+':src/storia-alternativa-prototipo.html'],cwd=ROOT).decode()
extract="""const fs=require('fs'),vm=require('vm');let h=fs.readFileSync(0,'utf8'),i=h.indexOf('window.MAP_SVG ='),j=h.indexOf('</script>',i),ctx={window:{}};vm.runInNewContext(h.slice(i,j),ctx);const d=require('./scripts/censimento-dati').leggiPagina(h);console.log(JSON.stringify({map:ctx.window.MAP_SVG,order:d.ordine,adj:d.adiacenze}));"""
base=json.loads(subprocess.check_output(['node','-e',extract],input=base_html().encode(),cwd=ROOT))
mp,oldorder,oldadj=base['map'],base['order'],base['adj']
plan0=json.loads((D/'province-plan-1960.json').read_text())
plan={k:v for k,v in plan0.items() if args.lotto=='entrambi' or v['continent']=='Africa'}
GRID=0.001
def polys(g):
    if not g or g.IsEmpty():return []
    if g.GetGeometryName()=='POLYGON':return [g.Clone()]
    if g.GetGeometryName() in ('MULTIPOLYGON','GEOMETRYCOLLECTION'):return [p for i in range(g.GetGeometryCount()) for p in polys(g.GetGeometryRef(i))]
    return []
def combine(parts):
    g=ogr.Geometry(ogr.wkbMultiPolygon)
    for p in parts:g.AddGeometry(p)
    return g.UnaryUnion() if parts else g
def valid(g):
    if not g or g.IsEmpty():return ogr.Geometry(ogr.wkbMultiPolygon)
    if not g.IsValid():g=g.MakeValid()
    pp=polys(g)
    return combine(pp) if len(pp)!=1 else pp[0]
def snap(g):
    g=valid(g)
    return valid(g.SetPrecision(GRID,0)) if not g.IsEmpty() else g
def a(g):return g.GetArea() if g else 0
def union(gs):return snap(combine([p for g in gs for p in polys(g)]))
def ring(points):
    r=ogr.Geometry(ogr.wkbLinearRing)
    for x,y in points:r.AddPoint_2D(x,y)
    r.CloseRings()
    p=ogr.Geometry(ogr.wkbPolygon);p.AddGeometry(r);return valid(p)
def make_svg(rings):
    return union([ring([tuple(map(float,t.split(','))) for t in s.split()]) for s in rings])
def xy(lon,lat):
    if lon<-30:lon+=360
    return ((lon+10.761293097999942)*23.219391711947896+436.9,(71.42710195500006+153.5/23.219391711947896-lat)*23.219391711947896)
def refgeo(g):
    cs=g['coordinates'];parts=cs if g['type']=='MultiPolygon' else [cs]
    ps=[]
    for part in parts:
        p=ogr.Geometry(ogr.wkbPolygon)
        for coords in part:
            r=ogr.Geometry(ogr.wkbLinearRing)
            for x,y,*_ in coords:r.AddPoint_2D(*xy(x,y))
            r.CloseRings();p.AddGeometry(r)
        ps.append(valid(p))
    return union(ps)
refcache={}
def refs(k):
    if k not in refcache:
        f=json.loads((D/'province-references'/f'{k}.geojson').read_text())
        refcache[k]=[(x['properties'],refgeo(x['geometry'])) for x in f['features']]
    return refcache[k]
def select(k,parts,spec):
    found=[]
    for piece in parts:
        pref,val=piece.split(':',1) if ':' in piece else ('',piece)
        catalogs=spec['geometry'].split('|') if pref in ('','region') else [pref]
        matches=[g for cat in catalogs for p,g in refs(cat) if val=='*' or (p.get('region_sub') if pref=='region' else p['name'])==val]
        if not matches:raise ValueError((k,piece))
        found+=matches
    return union(found)
def dist(a,b):return a.Distance(b)
def line_length(g):
    if not g or g.IsEmpty():return 0
    if g.GetGeometryName() in ('LINESTRING','LINEARRING'):return g.Length()
    return sum(line_length(g.GetGeometryRef(i)) for i in range(g.GetGeometryCount()))
def contact(a,b):
    if dist(a,b)>GRID*1.1:return 0
    return line_length(a.Boundary().Intersection(b.Boundary()))
def svg_pair(p):
    def s(r):
        pts=r.GetPoints()
        return ' '.join(f'{x:.3f},{y:.3f}' for x,y,*_ in pts[:-1])
    return s(p.GetGeometryRef(0)),[s(p.GetGeometryRef(i)) for i in range(1,p.GetGeometryCount())]
def label(p):
    x0,x1,y0,y1=p.GetEnvelope()
    q=p.PointOnSurface()
    return [round(q.GetX(),3),round(q.GetY(),3),round(x1-x0,3),round(y1-y0,3)]
def bounds(p):
    x0,x1,y0,y1=p.GetEnvelope();return [round(x0,3),round(y0,3),round(x1,3),round(y1,3)]
geom={};shapes={};holes={};labels={};boxes={};metrics={};child={};byparent={};note={}
basecache={}
def oldgeom(id):
    if id not in basecache:basecache[id]=make_svg(mp['provincePolys'][id])
    return basecache[id]
for k,s in plan.items():
    parent=oldgeom(k+'_MAIN')
    if k=='ZAF':
        mask=parent
        for n in ('BAS','SWZ'):mask=snap(mask.Difference(oldgeom(n+'_MAIN')))
    else:mask=parent
    child[k+'_MAIN']=[u['id'] for u in s['units']]
    ids=child[k+'_MAIN']
    ref={u['id']:select(k,u['parts'],s) for u in s['units']}
    parts={}
    residual_area=0; raw_overlap=0; raw_coverage=0; max_resdist=0
    if s['mode']=='replace':
        # The previous outline was only a marker. Use independent island geography, never include sea.
        mask=union(ref.values())
        remain=mask
        for id in ids:
            parts[id]=snap(remain.Intersection(ref[id]));remain=snap(remain.Difference(parts[id]))
    elif s['mode']=='islands':
        # The old rings are small and often generalized; assign whole islands by closest reference.
        tmp={id:[] for id in ids}
        for p in polys(mask):
            target=min(ids,key=lambda i:(dist(p,ref[i]),-a(p.Intersection(ref[i])),i))
            # Makatea: administrative attachment to Windward (report 1962; date continuity open).
            x,y=xy(-148.25,-15.82)
            pt=ogr.Geometry(ogr.wkbPoint);pt.AddPoint_2D(x,y)
            if p.Distance(pt)<4 and k=='PYF':target='PYF_VEN'
            tmp[target].append(p);max_resdist=max(max_resdist,dist(p,ref[target]))
        parts={id:union(ps) for id,ps in tmp.items()}
    else:
        raw=[snap(mask.Intersection(g)) for g in ref.values()]
        rawunion=union(raw);raw_overlap=sum(map(a,raw))-a(rawunion);raw_coverage=a(rawunion)/a(mask)
        remain=mask
        # Intersect against one shared remaining geometry, never independently draw overlapping borders.
        for id in ids:
            parts[id]=snap(remain.Intersection(ref[id]))
            remain=snap(remain.Difference(parts[id]))
        residual_area=a(remain)
        if residual_area/a(mask)>.05:raise ValueError(f'{k}: reference mismatch {residual_area/a(mask):.2%}; retain parent or improve source')
        # Coastal/border slivers. Assign only after measuring gap; choose longest common edge, then nearest reference.
        for p in polys(remain):
            target=min(ids,key=lambda id:(-contact(p,parts[id]),dist(p,ref[id]),id))
            max_resdist=max(max_resdist,dist(p,ref[target]))
            parts[target]=union([parts[target],p])
    merged=union(parts.values())
    gap=a(mask.Difference(merged));over=a(merged.Difference(mask))
    overlap=sum(map(a,parts.values()))-a(merged)
    metrics[k]={'units':len(ids),'parent_area':round(a(parent),6),'mask_area':round(a(mask),6),'union_area':round(a(merged),6),'gap':round(gap,6),'outside':round(over,6),'overlap':round(max(overlap,0),6),'mode':s['mode'],'reference_coverage':round(raw_coverage,6) if s['mode']=='clip' else None,'reference_overlap':round(raw_overlap,6),'residual_area':round(residual_area,6),'max_assigned_distance':round(max_resdist,3),'mask_adjustment':round(a(parent)-a(mask),6)}
    if max(gap,over,overlap)>max(.025,a(mask)*.0001):raise ValueError((k,metrics[k]))
    boxes[k]=[bounds(p) for p in sorted(polys(mask),key=a,reverse=True)]
    print(k,metrics[k],flush=True)
    for u in s['units']:
        id=u['id'];g=parts[id]
        if g.IsEmpty() or a(g)<.00001:raise ValueError((id,'empty'))
        geom[id]=g;byparent[id]=k
        pp=sorted(polys(g),key=a,reverse=True)
        vv=[svg_pair(p) for p in pp]
        shapes[id]=[x[0] for x in vv];holes[id]=[x[1] for x in vv];labels[id]=label(pp[0])
        note[id]={'parent':k,'level':s['level'],'source':s['source'],'note':s['note'],'geometry':s['mode'],'seat_candidate':u['seat'],'control_1960':u['control']}
        if k=='RHF':note[id]['control_1960']='Amministrazione britannica/federale; '+('colonia dotata di governo responsabile.' if id=='RHF_SR' else 'territorio sotto protezione britannica.')
        if k in ('PAP','NGU'):note[id]['control_1960']='Amministrazione congiunta australiana; grado di controllo locale non uniforme, da verificare.'
# Rewire each old link only to its geographically appropriate children. Preserve old-old links exactly.
order=[i for i in oldorder if i not in child]+[u['id'] for s in plan.values() for u in s['units']]
neighbors={id:set() for id in order};edge_notes={}
def edge(x,y,kind):
    if x==y:return
    neighbors[x].add(y);neighbors[y].add(x)
    if x in geom or y in geom:edge_notes['|'.join(sorted((x,y)))]=kind
def G(i):return geom[i] if i in geom else oldgeom(i)
for i,x in enumerate(oldorder):
    for j in oldadj[i]:
        if i>=j:continue
        y=oldorder[j]
        if x not in child and y not in child:edge(x,y,'base');continue
        pairs=[(u,v) for u in child.get(x,[x]) for v in child.get(y,[y])]
        hits=[]
        for u,v in pairs:
            d=dist(G(u),G(v))
            # A common physical border or inherited minor overshoot in external outlines.
            # Require a measurable line of contact, not merely a vertex.
            if d<=GRID*1.1 and contact(G(u),G(v))>.08:hits.append((u,v))
            elif d<=1.2 and a(G(u).Buffer(.6).Intersection(G(v).Buffer(.6)))>2:hits.append((u,v))
        if hits:
            for u,v in hits:edge(u,v,'confine esterno ereditato / approssimato')
        else:
            u,v=min(pairs,key=lambda pair:(dist(G(pair[0]),G(pair[1])),pair))
            edge(u,v,'collegamento ereditato: passaggio marittimo o confine da verificare')
# Interior edges are actual contact; if islands, explicitly add minimum-distance maritime routes
# to form connected graph per parent. Never invent a land link between separated regions.
for parent,ids in child.items():
    for u,v in itertools.combinations(ids,2):
        if contact(G(u),G(v))>.05:edge(u,v,'confine interno')
    def closure(start):
        seen={start};todo=[start]
        while todo:
            for v in neighbors[todo.pop()]:
                if v in ids and v not in seen:seen.add(v);todo.append(v)
        return seen
    while len(seen:=closure(ids[0]))<len(ids):
        u,v=min(itertools.product(sorted(seen),sorted(set(ids)-seen)),key=lambda p:(dist(G(p[0]),G(p[1])),p))
        edge(u,v,'passaggio interno marittimo / discontinuo (gioco)')
idx={id:i for i,id in enumerate(order)}
adj=[sorted(idx[n] for n in neighbors[id]) for id in order]
# Diagnostic external overlap between each new parent union and other expansion entities (old overlaps not silently repaired).
external=[]
expansion_ids=set(json.loads((D/'expansion-geometry-1960.json').read_text())['units'])
for k,ids in child.items():
    pp=union([geom[i] for i in ids]);pre=oldgeom(k)
    for n in [x for x in oldorder if x.endswith('_MAIN') and x!=k]:
        # restrict to original expansion countries and only intersecting bboxes; no attempts to correct base elsewhere.
        if n[:-5] not in expansion_ids:continue
        qq=union([geom[i] for i in child[n]]) if n in child else oldgeom(n)
        if dist(pp,qq)>0:continue
        overlap=a(pp.Intersection(qq));before=a(pre.Intersection(oldgeom(n)))
        if overlap>.01 or before>.01:external.append({'a':k[:-5],'b':n[:-5],'before':round(before,5),'after':round(overlap,5)})
out={'license':'CC BY-NC-SA 4.0 when combined with inherited CShapes outline; TTP independent Natural Earth public domain; source references isolated in province-references','base':BASE,'lotto':args.lotto,'child':child,'shapes':shapes,'holes':holes,'labels':labels,'countryBoxes':boxes,'notes':note,'order':order,'adj':adj,'connections':edge_notes,'metrics':metrics,'external_overlap':external}
(D/'province-geometry-private-1960.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
print('TOTAL',len(order),'new region cells',len(shapes),'net',len(order)-len(oldorder), 'external overlaps',external)
