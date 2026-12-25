#!/usr/bin/env python3
"""Incorpora il lotto selezionato nell'HTML del commit 55a5b14, senza alterare dati nazionali."""
import argparse,json,pathlib,re,subprocess
R=pathlib.Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--base-dir',type=pathlib.Path);args=p.parse_args()
g=json.loads((R/'src/data/province-geometry-private-1960.json').read_text())
plan=json.loads((R/'src/data/province-plan-1960.json').read_text())
path='src/storia-alternativa-prototipo.html'
h=(args.base_dir/path).read_text() if args.base_dir else subprocess.check_output(['git','show',g['base']+':'+path],cwd=R).decode()
def j(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
def replace(a,b):
    global h
    if h.count(a)!=1:raise ValueError((a[:100],h.count(a)))
    h=h.replace(a,b,1)
def literal(name,x):
    global h
    pattern=r'  const '+name+r' = \[.*?\n  \];'
    h,n=re.subn(pattern,'  const '+name+' = [\n'+''.join('    '+j(k)+',\n' for k in x)+'  ];',h,count=1,flags=re.S)
    assert n==1,name
# geometry: remove only replaced parents; new SVG polygons support holes.
idx=h.index('</script>',h.index('window.MAP_SVG ='))
h=h[:idx]+'''
// Lotto province 1960: derivato cartografico PRIVATO CC BY-NC-SA 4.0; TTP Natural Earth PD.
for (const id of '''+j(list(g['child']))+''') delete window.MAP_SVG.provincePolys[id];
Object.assign(window.MAP_SVG.provincePolys, '''+j(g['shapes'])+''');
window.MAP_SVG.provinceHoles = '''+j(g['holes'])+''';
Object.assign(window.MAP_SVG.regionLabels, '''+j(g['labels'])+''');
Object.assign(window.MAP_SVG.countryBoxes, '''+j(g['countryBoxes'])+''');
'''+h[idx:]
for k in g['child']:
    h,n=re.subn(r'^    '+k+r': mkMain\(.*?\),\n','',h,count=1,flags=re.M);assert n==1,k
def extend(name,values):
    m=re.search(r'  const '+name+r' = (\[.*?\]);',h)
    v=json.loads(m[1])
    for s in values:
        if s not in v:v.append(s)
    replace(m[0],'  const '+name+' = '+j(v)+';')
    return v
types=extend('REGION_TYPES',[plan[k[:-5]]['level'] for k in g['child']])
methods=extend('REGION_METHODS',['Ricostruzione cartografica documentata; limiti approssimati','Arcipelaghi: geografia Natural Earth, raggruppamento storico'])
rows=[]
for k in g['child']:
    spec=plan[k[:-5]]
    for i,u in enumerate(spec['units'],1):
        method=methods[-1] if spec['mode'] in ('replace','islands') else methods[-2]
        rows.append([u['id'],u['name'],k[:-5],types.index(spec['level']),methods.index(method),i,0,50,50,50])
        g['notes'][u['id']]['name']=u['name']
pos=h.index('\n  ];',h.index('  const REGION_UNITS = ['))
h=h[:pos]+''.join('\n    '+j(r)+',' for r in rows)+h[pos:]
replace('  REGION_UNITS.forEach(u => {\n    const p = mkProv','  const PROVINCE_1960_AUDIT = '+j(g['notes'])+';\n  const PROVINCE_1960_PARENT = '+j(g['child'])+';\n  const PROVINCE_1960_LINKS = '+j(g['connections'])+';\n  REGION_UNITS.forEach(u => {\n    const p = mkProv')
literal('PROV_ORDER',g['order']);literal('ADJ',g['adj'])
replace('suddivisioni interne e controllo effettivo da verificare.</p>', 'province aggiunte con confini interni approssimati, alcune entità ancora indivise. Controllo effettivo da verificare; collegamenti insulari convenzionali. Build privata non commerciale.</p>')
replace('|| []).map(pts => {\n      const a = pts.split', '|| []).map((pts, ri) => {\n      const a = pts.split')
replace('      return { a, x0, y0, x1, y1 };','      const holes = (window.MAP_SVG.provinceHoles?.[id]?.[ri] || []).map(s => s.split(" ").map(p => p.split(",").map(Number)));\n      return { a, holes, x0, y0, x1, y1 };')
replace('&& inRing(x, y, r.a));','&& inRing(x, y, r.a) && !r.holes.some(a => inRing(x, y, a)));')
replace('if (A < bestA && inRing(x, y, r.a))','if (A < bestA && inRing(x, y, r.a) && !r.holes.some(a => inRing(x, y, a)))')
replace('  function buildMap() {','''  function makeProvinceShape(id, ri, pts) {
    const holes = window.MAP_SVG.provinceHoles?.[id]?.[ri] || [];
    const e = document.createElementNS(svgNS, holes.length ? 'path' : 'polygon');
    if (holes.length) {
      e.setAttribute('d', [pts, ...holes].map(s => 'M ' + s.split(' ').join(' L ') + ' Z').join(' '));
      e.setAttribute('fill-rule','evenodd');
    } else e.setAttribute('points',pts);
    return e;
  }
  function buildMap() {''')
replace("rings.forEach((pts, ri) => {\n        const poly = document.createElementNS(svgNS,'polygon');\n        poly.setAttribute('points', pts);","rings.forEach((pts, ri) => {\n        const poly = makeProvinceShape(id, ri, pts);")
for prefix,id in [('sel-casing', 'selectedProvinceId'),('foc-casing','id')]:
    m=re.search(r"\['"+prefix+r"'.*?rings\.forEach\(pts => \{\n      const poly = document\.createElementNS\(svgNS, 'polygon'\);\n      poly\.setAttribute\('points', pts\);",h);assert m
    replace(m[0],m[0].split('rings.forEach')[0]+"rings.forEach((pts, ri) => {\n      const poly = makeProvinceShape("+id+", ri, pts);")
replace('    const N = COUNTRY_NOTES[home];\n    if (p.region && N)', '''    const A = PROVINCE_1960_AUDIT[id];
    if (A) {
      out.push('<p><b>Suddivisione al 31 dicembre 1960.</b> ' + escapeHtml(A.level) + '. ' + escapeHtml(A.note) + '</p>');
      out.push('<p><b>Capoluogo:</b> ' + escapeHtml(A.seat_candidate || 'non identificato') + ' (da verificare). Popolazione della provincia da verificare; nessuna ripartizione del totale nazionale.</p>');
      if (A.control_1960) out.push('<p><b>Controllo storico, distinto dal modello di gioco:</b> ' + escapeHtml(A.control_1960) + '</p>');
      out.push('<p><b>Fonti:</b> ' + escapeHtml(A.source) + '</p>');
      out.push('<p>Indicatori 0–100 esclusivamente ludici; i confini sono approssimati e non costituiscono una carta storica di precisione.</p>');
      return out;
    }
    const N = COUNTRY_NOTES[home];
    if (p.region && N)''')
replace("wing ? \"Popolazione dell'ala\" : 'Popolazione dello Stato';","wing ? \"Popolazione dell'ala\" : (homeC && homeC.record.expansion && p.region ? 'Popolazione dell’entità di origine (non della provincia)' : 'Popolazione dello Stato');")
replace("el('pp-capital').textContent = capoluogoText(p);","el('pp-capital').textContent = capoluogoText(p);\n    const A = PROVINCE_1960_AUDIT[id];\n    if (A && A.control_1960 && p.controller === initialTerritory[id].controller && p.owner === initialTerritory[id].owner) el('pp-controller').textContent += ' (modello iniziale; controllo storico da verificare)';")
replace("if (R) { el('pp-method').textContent = R.method; el('pp-shape').textContent = SHAPE_TEXT[R.kind] || R.kind; }","if (R) { el('pp-method').textContent = R.method; el('pp-shape').textContent = A ? 'poligono ricostruito; confine approssimato' : SHAPE_TEXT[R.kind] || R.kind; }")
replace("      b.onclick = () => { selectProvince(nid);", "      const link = PROVINCE_1960_LINKS[[id,nid].sort().join('|')];\n      if (link) { b.title = link; if (link.includes('marittimo')) b.textContent += ' · passaggio'; }\n      b.onclick = () => { selectProvince(nid);")
replace("key: foldName(p.name), code: '' });","key: foldName(p.name), code: PROVINCE_1960_AUDIT[id] ? foldName(id) : '' });")
replace('    const changed = ids.filter(id => provinces[id].owner !== initialTerritory[id].owner', '''    const text = String(extraText || '').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
    for (const id of Object.keys(PROVINCE_1960_AUDIT)) {
      if (held.has(id) || front.has(id) || named.includes(id)) continue;
      const name = provinces[id].name.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
      const words = text.split(/[^a-z0-9_]+/);
      if (words.includes(id.toLowerCase()) || (name.length >= 5 && (' '+text.replace(/[^a-z0-9]+/g,' ')+' ').includes(' '+name.replace(/[^a-z0-9]+/g,' ')+' '))) named.push(id);
    }
    const changed = ids.filter(id => provinces[id].owner !== initialTerritory[id].owner''')
replace('    s += "Le nuove unità amministrate figurano', '''    const hist = [...new Set(R.own.concat(R.front,R.named))].filter(id => PROVINCE_1960_AUDIT[id]?.control_1960).slice(0,20);
    if (hist.length) s += 'Situazione storica 31/12/1960 (non equivale ai controller di gioco): ' + hist.map(id => id + ': ' + PROVINCE_1960_AUDIT[id].control_1960).join('; ') + '.\\n';
    if (R.own.concat(R.front,R.named).some(id => PROVINCE_1960_AUDIT[id])) s += 'Confini interni approssimati; popolazioni provinciali da verificare. Non attribuire a una provincia il totale nazionale.\\n';
    s += "Le nuove unità amministrate figurano''')
replace("const LS_PREFIX = 'pax-historia-expansion-1960:';","const LS_PREFIX = 'pax-historia-province-1960:';")
replace("const SAVE_PATH = 'save/expansion-africa-oceania-1960';","const SAVE_PATH = 'save/province-africa-oceania-1960';")
replace('      for (const id in data.changes) put(id, data.changes[id]);','      for (const id in data.changes) {\n        if (PROVINCE_1960_PARENT[id]) { lost++; continue; } // non supporre come suddividere una conquista preesistente\n        put(id, data.changes[id]);\n      }')
replace("        const d = data.provinces[id];\n        if (own(provinces, id)", "        const d = data.provinces[id];\n        if (PROVINCE_1960_PARENT[id]) { const c = id.replace(/_MAIN$/, ''); if (d && (d.owner !== c || d.controller !== c)) lost++; continue; }\n        if (own(provinces, id)")
replace("1 provincia della vecchia Germania semplificata non ha", "1 provincia della mappa precedente non ha")
replace(" province della vecchia Germania semplificata non hanno", " province della mappa precedente non hanno")
(R/path).write_text(h)
# La nota cartografica TTP nel file degli Stati è aggiornata per il lotto finale.
if g['lotto']=='entrambi': subprocess.run(['node','scripts/incorpora-stati.js'],cwd=R,check=True)
print('HTML',len(rows),'province aggiunte,',len(g['order']),'totale',g['lotto'])
