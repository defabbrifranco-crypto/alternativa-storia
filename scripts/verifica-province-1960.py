#!/usr/bin/env python3
"""Verifica indipendente dei poligoni serializzati consegnati; GDAL+GEOS, non browser."""
from osgeo import ogr
import json,pathlib,itertools,subprocess,argparse
ogr.UseExceptions()
ROOT=pathlib.Path(__file__).resolve().parents[1]
g=json.loads((ROOT/'src/data/province-geometry-private-1960.json').read_text())
P=argparse.ArgumentParser();P.add_argument('--base-dir',type=pathlib.Path);args=P.parse_args()
p='src/storia-alternativa-prototipo.html';html=(args.base_dir/p).read_bytes() if args.base_dir else subprocess.check_output(['git','show',g['base']+':'+p],cwd=ROOT)
js="""const fs=require('fs'),vm=require('vm'),h=fs.readFileSync(0,'utf8'),i=h.indexOf('window.MAP_SVG ='),ctx={window:{}};vm.runInNewContext(h.slice(i,h.indexOf('</script>',i)),ctx);const d=require('./scripts/censimento-dati').leggiPagina(h);console.log(JSON.stringify({polys:ctx.window.MAP_SVG.provincePolys,order:d.ordine,adj:d.adiacenze}));"""
base=json.loads(subprocess.check_output(['node','-e',js],input=html,cwd=ROOT))
def polygon(s,holes):
    p=ogr.Geometry(ogr.wkbPolygon)
    for t in [s]+holes:
        r=ogr.Geometry(ogr.wkbLinearRing)
        for q in t.split():
            x,y=map(float,q.split(','));r.AddPoint_2D(x,y)
        r.CloseRings();p.AddGeometry(r)
    return p
def union(gs):
    m=ogr.Geometry(ogr.wkbMultiPolygon)
    for g0 in gs:
        if g0.GetGeometryName()=='POLYGON':m.AddGeometry(g0)
        elif g0.GetGeometryName()=='MULTIPOLYGON':
            for j in range(g0.GetGeometryCount()):m.AddGeometry(g0.GetGeometryRef(j))
        else:raise ValueError(g0.GetGeometryName())
    return m.UnaryUnion()
def basegeom(id):
    pp=[polygon(s,[]) for s in base['polys'][id]]
    return union([p if p.IsValid() else p.MakeValid() for p in pp])
out={};rings=0;holes=0;allg={}
for id,ss in g['shapes'].items():
    hh=g['holes'][id];assert len(ss)==len(hh)
    pp=[polygon(s,h) for s,h in zip(ss,hh)]
    for p0 in pp:
        assert p0.IsValid() and p0.GetArea()>0,id
    rings+=len(pp);holes+=sum(map(len,hh))
    allg[id]=union(pp)
    assert allg[id].IsValid(),id
for k,ids in g['child'].items():
    shape=union([allg[i] for i in ids]);m=g['metrics'][k[:-5]]
    sumarea=sum(allg[i].GetArea() for i in ids);ov=max(0,sumarea-shape.GetArea())
    if k=='TTP_MAIN':gap=outarea=None
    else:
        mask=basegeom(k)
        if k=='ZAF_MAIN':
            mask=mask.Difference(basegeom('BAS_MAIN')).Difference(basegeom('SWZ_MAIN'))
        gap=mask.Difference(shape).GetArea();outarea=shape.Difference(mask).GetArea()
        assert max(gap,outarea)<=max(.025,m['mask_area']*.0001),(k,gap,outarea)
    assert ov<=max(.025,m['mask_area']*.0001),(k,ov)
    out[k]={'n':len(ids),'gap':gap,'outside':outarea,'overlap':ov}
    print(k,out[k])
# Regression graph: before/after, collapse subdivided IDs to former parent. Every edge inherited.
rev={i:k for k,ids in g['child'].items() for i in ids}
def edges(order,adj,collapse):
    return {tuple(sorted((collapse.get(i,i),collapse.get(order[j],order[j])))) for n,i in enumerate(order) for j in adj[n] if collapse.get(i,i)!=collapse.get(order[j],order[j])}
before=edges(base['order'],base['adj'],{});after=edges(g['order'],g['adj'],rev)
assert before==after, (before-after,after-before)
print('POLIGONI',rings,'BUCHI',holes,'PADRI',len(out),'ARCHI BASE COLLASSATI',len(before),'IDENTICI')

current=json.loads(subprocess.check_output(['node','-e',js],input=(ROOT/'src/storia-alternativa-prototipo.html').read_bytes(),cwd=ROOT))
unchanged=set(base['polys'])-set(g['child'])
assert all(current['polys'][i]==base['polys'][i] for i in unchanged)
assert current['order']==g['order'] and current['adj']==g['adj']
print('GEOMETRIE NON SUDDIVISE IDENTICHE',len(unchanged))
