#!/usr/bin/env python3
"""Genera i lotti in modo riproducibile dalla base v41 auditata. Geometria CShapes separata (CC BY-NC-SA)."""
import argparse,csv,json,math,pathlib,re,subprocess
P=pathlib.Path(__file__).resolve().parents[1]
D=P/'src/data'
BASE='d3a6038e5b31c0b8bb74915ba2fa84f0c9263492'
p=argparse.ArgumentParser();p.add_argument('--lotto',choices=['Africa','Oceania','entrambi'],default='entrambi');p.add_argument('--base-dir',type=pathlib.Path);args=p.parse_args()
def base(path):
    if args.base_dir:return (args.base_dir/path).read_text()
    return subprocess.check_output(['git','show',BASE+':'+path],cwd=P).decode()
def dump(obj):return json.dumps(obj,ensure_ascii=False,indent=2)+'\n'
def compact(obj):return json.dumps(obj,ensure_ascii=False,separators=(',',':'))
rows=list(csv.DictReader((D/'expansion-1960.tsv').open(),delimiter='\t'))
# Fine lotto Africa, nessun dato Oceania installato nella prima fotografia.
for r in rows:r['continent']='Africa' if rows.index(r)<next(i for i,s in enumerate(rows) if s['id']=='WNG') else 'Oceania'
if args.lotto=='Africa':rows=[r for r in rows if r['continent']=='Africa']
allgeo=json.loads((D/'expansion-geometry-1960.json').read_text())['units']
stats=json.loads(base('src/data/states_1960.json'));pop=json.loads(base('src/data/population_1960.json'))
src={
'AF_MAP':"ONU, mappa dello status politico a fine 1960, riprodotta in UN75, PDF p. 16, https://digitallibrary.un.org/record/3868600/files/75_Years_Presentation_-_compressed_10MB_Final.pdf?ln=es#page=16 (pagina letta il 22 dicembre 2026); ONU, inventari tabelle I–III, pp. 43–46 (tabella III del 1962, non retrodatata), https://www.un.org/dppa/decolonization/sites/www.un.org.dppa.decolonization/files/decon_num_6-2.pdf (pagina letta il 22 dicembre 2026). Status generale, non classificazione giuridica puntuale.",
'CSHAPES':"Schvitz et al., CShapes 2.0, identificativo e intervallo nella geometria allegata, https://icr.ethz.ch/data/cshapes/ (pagina letta il 22 dicembre 2026); fonte cartografica de iure, non titolo giuridico o controllo effettivo.",
'AF_SEATS':"ONU, Commissione economica per l’Africa, carta «Country Capitals», PDF p. 3, https://digitallibrary.un.org/record/813864/files/E_CN.14_97_11-EN.pdf#page=3 (pagina letta il 22 dicembre 2026). Fonte ravvicinata al 1960, non prova del giorno esatto né della natura legale di tutte le sedi.",
'PAC_SEATS':"ONU, Demographic Yearbook 1962, tabella città e capitali (pista per ulteriore verifica), https://digitallibrary.un.org/nanna/record/3892191/files/1962_DYB.pdf?registerDownload=1&version=1&withMetadata=0&withWatermark=0 (pagina letta il 22 dicembre 2026). Le sedi indicate restano ipotesi da documentare puntualmente, non attribuite automaticamente alla tabella.",
'TRUST':"Documento d'epoca: accordi fiduciari, raccolta ONU https://research.un.org/en/docs/tc/territories (pagina letta il 22 dicembre 2026); A/RES/63(I), 13 dicembre 1946; A/RES/140(II), 1 novembre 1947; S/RES/21(1947), 2 aprile 1947. Amministrazione fiduciaria, non annessione né alleanza.",
'PAPUA_ACT':"Documento d'epoca: Papua and New Guinea Act 1949, ss. 8–10 (p. 4), https://www.legislation.gov.au/C1949A00009/asmade/1949-03-25/text/original/pdf (pagina letta il 22 dicembre 2026). Unione amministrativa senza fusione degli status.",
'ANZUS_SEATO':"Office of the Historian, ANZUS 1951 https://history.state.gov/milestones/1945-1952/anzus (pagina letta il 22 dicembre 2026); SEATO 1954 https://history.state.gov/milestones/1953-1960/seato (pagina letta il 22 dicembre 2026); documenta Australia e Nuova Zelanda in entrambi i trattati nel 1960.",
'NZ_SEAT':"Ministry for Culture and Heritage, spostamento del 1865 https://nzhistory.govt.nz/parliament-meets-wellington (pagina letta il 22 dicembre 2026); https://nzhistory.govt.nz/wellington-anniversary-day (pagina letta il 22 dicembre 2026); Wellington capitale dal 1865.",
'AUS_SEAT':"National Archives of Australia, trasferimento sede di governo 1927 https://www.naa.gov.au/help-your-research/fact-sheets/government-house-canberra (pagina letta il 22 dicembre 2026). Parliamentary Education Office, Seat of Government Act 1908 https://peo.gov.au/understand-our-parliament/history-of-parliament/history-milestones/australian-parliament-history-timeline/events/seat-of-government-act-1908 (pagina letta il 22 dicembre 2026): scelta del distretto Yass-Canberra nel 1908; sede effettiva 1927.",
'ZAF_SEAT':"Documento d'epoca: South Africa Act 1909, artt. 18 (Pretoria), 23 (Cape Town), 109 (Appellate Division a Bloemfontein), https://www.legislation.gov.uk/ukpga/Edw7/9/9/pdfs/ukpga_19090009_en.pdf (pagina letta il 22 dicembre 2026); archivio nazionale sudafricano, memoria storica p. 1 https://www.nationalarchives.gov.za/sites/default/files/ITEM_NEG-0072-0011-_-156.pdf (pagina letta il 22 dicembre 2026). Ripartizione delle sedi dell’Unione, in vigore prima della Repubblica del 1961.",
'RAU_EXP':"UAR Egypt/Syria 1958–1961, Britannica https://www.britannica.com/print/article/615447 (pagina letta il 22 dicembre 2026); Library of Congress Country Studies https://countrystudies.us/syria/14.htm (pagina letta il 22 dicembre 2026). Non due Stati indipendenti.",
'WNG_EXP':"Documento d'epoca, FRUS 1958–60, vol. XVII, doc. 276 https://history.state.gov/historicaldocuments/frus1958-60v17/d276 (pagina letta il 22 dicembre 2026); disputa olandese-indonesiana sulla Nuova Guinea occidentale.",
'TAA_EXP':"Documento d'epoca: legge 55-1052 del 6 agosto 1955, art. 1, versione 1955 https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000879815/1955-08-09 (pagina letta il 22 dicembre 2026); amministrazione TAAF https://taaf.fr/actualite/ce-6-aout-2020-les-terres-australes-et-antarctiques-francaises-ont-65-ans/ (pagina letta il 22 dicembre 2026). Isole sparse aggiunte solo nel 2007.",
'EPR_EXP':"Documento d'epoca: decreto 60-555 del 1 aprile 1960 art. 1, efficace dal 14 giugno 1960, https://www.legifrance.gouv.fr/affichTexte.do?cidTexte=JORFTEXT000000877911 (pagina letta il 22 dicembre 2026). Autorità francese sulle cinque isole; non risolve contestazioni di sovranità.",
'ACI_EXP':"Documento d'epoca: Ashmore and Cartier Islands Acceptance Act 1933, raccolta 1935 vol. III p. 2768, https://www.legislation.gov.au/files/1935Vol3Part4.pdf#page=30 (pagina letta il 22 dicembre 2026); Federal Register https://www.legislation.gov.au/help-and-resources/understanding-legislation/territories (pagina letta il 22 dicembre 2026).",
'HMI_EXP':"Documento d'epoca: Heard Island and McDonald Islands Act 1953, art. 3 e allegato, https://www.legislation.gov.au/C1953A00007/asmade/1953-03-27/text/original/pdf#page=1 (pagina letta il 22 dicembre 2026). Territorio del Commonwealth.",
'TON_EXP':"Office of the Historian, Tonga https://history.state.gov/countries/tonga (pagina letta il 22 dicembre 2026); protettorato fino al 1970, non alleanza. Da integrare con il trattato.",
}
stats['meta']['sources'].update(src)
used_colors={x['color'] for x in stats['states']}
def unique_color(color):
    rgb=tuple(int(color[i:i+2],16) for i in (1,3,5))
    for i in range(1,500):
        t=tuple(max(0,min(255,x+((i//(17**j))%17)-8)) for j,x in enumerate(rgb))
        candidate='#'+''.join(f'{x:02x}' for x in t)
        if candidate not in used_colors:used_colors.add(candidate);return candidate
    raise ValueError('color')
popcandidates={r['id']:r for r in csv.DictReader((D/'expansion-population-1960.tsv').open(),delimiter='\t')}
excluded={'NGA','LBR','ETH','ZAF','RHF','AUS','GHA','GEL','TTP'}
rmeta=stats['meta']['relations']
for label,b in [('Alleanze e orientamento da verificare','unknown'),('Status amministrativo da verificare','colonial'),('Regione egiziana della Repubblica Araba Unita (RAU)','neutral'),('ANZUS e SEATO','west')]:
 if b=='west' and args.lotto=='Africa':continue
 rmeta['blocs'][b]['alliances'].append(label)
trust={'BCM','TAN','RUA','NGU','WSM','NRU','TTP'}
known={'BCM':'TRUST','TAN':'TRUST','RUA':'TRUST','NGU':'TRUST','WSM':'TRUST','NRU':'TRUST','TTP':'TRUST','PAP':'PAPUA_ACT','EGY':'RAU_EXP','WNG':'WNG_EXP','TAA':'TAA_EXP','EPR':'EPR_EXP','ACI':'ACI_EXP','HMI':'HMI_EXP'}
# La mappa ONU attesta presenza amministrativa generale; non attribuisce da sola tutti i dettagli legali.
for r in rows:
 id=r['id'];dep=r['kind'] in ('dependency','protected')
 a='Alleanze e orientamento da verificare'; k='incerto';v=False;source='AF_MAP' if r['continent']=='Africa' else 'CSHAPES';color='#858b8e'
 if dep:
  a='Status amministrativo da verificare';color='#c6b89f'
  if id in known:
   a=r['status'];v=True;k='status';source=known[id]
   if a not in rmeta['blocs']['colonial']['alliances']:rmeta['blocs']['colonial']['alliances'].append(a)
  elif id=='TON':source='TON_EXP'
 if id=='EGY':a='Regione egiziana della Repubblica Araba Unita (RAU)';k='status';v=True;source='RAU_EXP';color='#a2bf87'
 if id in ('AUS','NZL'):a='ANZUS e SEATO';k='formale';v=True;source='ANZUS_SEATO';color='#3b6ea5'
 capsource='AF_SEATS' if r['continent']=='Africa' else 'PAC_SEATS'
 if id=='AUS':capsource='AUS_SEAT'
 if id=='NZL':capsource='NZ_SEAT'
 if id=='ZAF':capsource='ZAF_SEAT'
 cv=id in {'NZL','AUS','ZAF'}
 note=(r['notes']+' ' if r['notes'] else '')+('Capitale/sede amministrativa candidata; natura e data esatta da verificare. ' if not cv else '')+('Unità amministrativa separata per il gioco, non sovranità indipendente. ' if dep else '')+'Economia, stabilità e infrastrutture iniziali sono parametri ludici provvisori, non statistiche.'
 if r['geometry'].startswith('point:'):note+=' Geometria: marcatori convenzionali, non confini.'
 s=dict(id=id,name=r['name'],capital=r['seat'],capital_verified=cv,capital_source_id=capsource,alliance=a,alliance_kind=k,alliance_verified=v,alliance_source_id=source,color=unique_color(color),playable=id not in {'CEU','MEL','HAW','RAP','CLP','USI','EGY','TAA','EPR','ACI','HMI'},flags=([] if cv else ['capitale_da_verificare'])+([] if v else ['alleanza_da_verificare']),note=note,
    expansion=r['continent'],status_1960=r['status'],status_verified=(id in known or (r['kind']=='state' and id!='ETH')),status_source_ids=list(dict.fromkeys([source,'CSHAPES' if not r['geometry'].startswith('point:') else 'AF_MAP','AF_MAP'])),administered_by=r['admin'].split(',') if r['admin'] else [],autonomous_turns=r['kind']=='state',entity_kind=r['kind'])
 # I flag storici seguono il testo esistente: flag di capitale soltanto dove il testo lo dice.
 if not cv and not re.search('da verificare',s['capital'],re.I):s['capital']+=' (da verificare)'
 if id in excluded and id in popcandidates:
  t=popcandidates[id];s['note']+=' Candidato demografico non importato: '+format(int(t['value']),',').replace(',','.')+' ('+t['date']+'; '+t['source']+'; '+t['perimeter']+'). '+t['note']
 if id=='EGY':s['playable']=True  # regione RAU già rappresentata come Siria, non attore sovrano autonomo
 stats['states'].append(s)
rmeta['groups'].append(dict(id='rau',label='Repubblica Araba Unita (regioni di gioco)',members=['SYR','EGY'],value=80))
rmeta['basis']+=' Per le nuove unità un legame amministrativo esplicitamente registrato usa il valore ludico madrepatria, non un’alleanza. Le appartenenze non accertate non sono dedotte dalla direzione politica.'
used_sources={k for r in stats['states'] for k in [r['capital_source_id'],r['alliance_source_id'],*r.get('status_source_ids',[])]}
for k in list(src):
 if k not in used_sources: del stats['meta']['sources'][k]
stats['meta']['global_warning']+=' Le unità Africa/Oceania sono una prima ricostruzione: status e sedi non documentati puntualmente restano da verificare; i marcatori insulari non sono confini.'
(D/'states_1960.json').write_text(dump(stats))
pop_sources={
'ECA_B9':'ONU, Economic Commission for Africa, E/CN.14/345, tab. B.9, pp. 38–39 (PDF pp. 42–43), stime a metà 1960 in migliaia, compilazione 1965, https://digitallibrary.un.org/record/811748/files/E_CN.14_345-EN.pdf#page=42',
'NZ1963':'New Zealand Official Year-Book 1963, Statistics of World Population, 1 luglio 1960, fonte ONU, https://www3.stats.govt.nz/New_Zealand_Official_Yearbooks/1963/NZOYB_1963.html',
'UN1961':'UN Yearbook 1961, appendice I p. 684, https://cdn.un.org/unyearbook/yun/pdf/1961/1961_693.pdf#page=1',
'ABS2012':'Australian Bureau of Statistics, Year Book Australia 2012, tab. 7.3, 30 giugno (note a–c), https://www.abs.gov.au/ausstats/abs%40.nsf/Lookup/by%20Subject/1301.0~2012~Main%20Features~Population%20size%20and%20growth~47',
'NZ1992':'New Zealand Official Year-Book 1992, Total population at 31 December, https://www3.stats.govt.nz/New_Zealand_Official_Yearbooks/1992/NZOYB_1992.html',
'DYB1964':'ONU, Demographic Yearbook 1964, tab. 4, p. 128 (PDF p. 141), stime metà 1960 in migliaia, note 87–94, https://digitallibrary.un.org/nanna/record/3892682/files/1964_DYB.pdf?registerDownload=1&version=1&withMetadata=0&withWatermark=0#page=141',
'US1964':'US Census Bureau, Statistical Abstract 1964, Population and Area, censimento 1960, PDF p. 8, https://www2.census.gov/library/publications/1964/compendia/statab/85ed/1964-02.pdf#page=8'}
pop['meta']['sources'].update(pop_sources)
pop['meta']['status_sources']['EXP_UN']='ONU, inventario territori, https://www.un.org/dppa/decolonization/sites/www.un.org.dppa.decolonization/files/decon_num_6-2.pdf'
rowmap={r['id']:r for r in rows}
for t in csv.DictReader((D/'expansion-population-1960.tsv').open(),delimiter='\t'):
 id=t['id']
 # Non importare stime con perimetro incompatibile/non coincidente, oppure fonti troppo discordanti.
 if id not in rowmap or id in excluded:continue
 r=rowmap[id]
 pop['records'].append(dict(id='exp_'+id.lower(),entity=r['name'],map_id=id,value=int(t['value']),status_1960_12_31=r['status']+' (dettagli giuridici da verificare)',status_origin='revisione',perimeter=t['perimeter'],source_id=t['source'],verified=id=='NZL',alternative_values=[],flags=['serie_diversa'],note='Data del dato: '+t['date']+'. '+('Serie nazionale di fine anno; le dipendenze insulari sono riportate separatamente nel Yearbook 1960 (https://www3.stats.govt.nz/New_Zealand_Official_Yearbooks/1960/NZOYB_%201960.html). ' if id=='NZL' else 'Stima o censimento documentato ma non valore del 31 dicembre 1960; da verificare. ')+t['note'],status_sources=['EXP_UN'],status_review_date='2026-12-22',reference_date=t['date']))
pop['meta']['verification_policy']+=' Le nuove stime con data differente restano non verificate e indicano data/perimetro; i candidati con perimetro o serie discordanti restano fuori dai dati.'
(D/'population_1960.json').write_text(dump(pop))
# Utilizza solo la geometria storica di ciascuna unità, o marcatori espliciti in mancanza di confini.
def xy(lon,lat):
 if lon<-30:lon+=360
 return ((lon+10.761293097999942)*23.219391711947896+436.9,(71.42710195500006+153.5/23.219391711947896-lat)*23.219391711947896)
def box(ps):return [round(min(x for x,y in ps),1),round(min(y for x,y in ps),1),round(max(x for x,y in ps),1),round(max(y for x,y in ps),1)]
def area(b):return (b[2]-b[0])*(b[3]-b[1])
def marker(lat,lon):
 x,y=xy(lon,lat);return [(x+5*math.cos(i*math.tau/8),y+5*math.sin(i*math.tau/8)) for i in range(8)]
shapes={};labels={};boxes={};borders=[]
for r in rows:
 id=r['id'];g=allgeo[id];rings=[]
 if g['kind']=='cshapes':
  geo=g['feature']['geometry'];parts=geo['coordinates'] if geo['type']=='MultiPolygon' else [geo['coordinates']]
  for part in parts:
   pts=[xy(*v) for v in part[0]]
   if len(pts)>=3:rings.append(pts)
  for lat,lon in g.get('additional_markers',[]):
   if id!='GNQ':rings.append(marker(lat,lon))
 else:
  for lat,lon in g['points']:rings.append(marker(lat,lon))
 # Small enclave or islands rendered last (hit test picks smallest bounding box).
 rings.sort(key=lambda r:area(box(r)),reverse=True)
 b=[box(r) for r in rings];boxes[id]=b;main=b[0]
 labels[id]=[round((main[0]+main[2])/2,1),round((main[1]+main[3])/2,1),round(max(7,main[2]-main[0]),1),round(max(7,main[3]-main[1]),1)]
 shapes[id+'_MAIN']=[' '.join(f'{x:.1f},{y:.1f}' for x,y in r) for r in rings]
# Place larger polygons before enclaves (Basutoland, Swaziland, Ceuta, Melilla) and island markers.
shapes=dict(sorted(shapes.items(),key=lambda kv:area(boxes[kv[0][:-5]][0]),reverse=True))
h=base('src/storia-alternativa-prototipo.html')
def replace(old,new):
 global h
 if h.count(old)!=1:raise RuntimeError('anchor '+old[:100]+' occurrences '+str(h.count(old)))
 h=h.replace(old,new,1)
a=h.index('window.MAP_SVG =');b=h.index('</script>',a)
js='\n// Espansione 1960: geometria CShapes 2.0 CC BY-NC-SA 4.0; separata dai dati politici. Marcatori non sono confini.\n'
for k,o in [('provincePolys',shapes),('countryBoxes',boxes),('labels',labels)]:
 js+='Object.assign(window.MAP_SVG.'+k+','+compact(o)+');\n'
h=h[:b]+js+h[b:]
# Append to literal data model and index; historical provinces and adjacency remain unchanged except explicit edges.
anchor='    TLS_MAIN: mkMain("Timor Portoghese","TLS",35,50,40),'
entries='\n'.join('    '+r['id']+'_MAIN: mkMain('+compact(r['name'])+','+compact(r['id'])+',50,50,50,'+compact([r['status'], 'Unità territoriale iniziale; parametri ludici provvisori.',r['notes'] or 'Dettagli storici da verificare.'])+'),' for r in rows)
replace(anchor,anchor+'\n'+entries)
def getarray(name):
 m=re.search(r'  const '+name+r' = (\[.*?\n  \]);',h,re.S);return m,json.loads(m[1])
m,order=getarray('PROV_ORDER');m2,adj=getarray('ADJ')
old_order=order[:];newids=[r['id']+'_MAIN' for r in rows];order+=newids;adj+=[[] for _ in newids]
idx={id:i for i,id in enumerate(order)}
def edge(a,b):
 if a not in idx or b not in idx:return
 i,j=idx[a],idx[b]
 if j not in adj[i]:adj[i].append(j)
 if i not in adj[j]:adj[j].append(i)
# Neighbour graph: land borders (list), separate gameplay sea connections.
land="""MAR DZA SAH IFN CEU MEL
DZA TUN LBY NER MLI MRT SAH
SAH MRT
MRT SEN MLI
SEN GMB GIN GNB MLI
GIN GNB SLE LBR CIV MLI
SLE LBR
LBR CIV
CIV MLI VOL GHA
VOL MLI NER DAH TGO GHA
GHA TGO
DAH TGO NER NGA
NER NGA TCD LBY
NGA BCM CMR TCD
BCM CMR TCD
CMR TCD CAF COG GAB GNQ
TCD CAF SDN LBY
CAF SDN COD COG
COG COD GAB AGO
GAB GNQ
COD SDN UGA RUA TAN RHF AGO
SDN EGY LBY ETH UGA KEN
ETH DJI SOM KEN
DJI SOM
SOM KEN
KEN UGA TAN
UGA TAN RUA
RUA TAN
TAN MOZ RHF
AGO RHF SWA
RHF MOZ BEC ZAF SWA
SWA BEC ZAF
BEC ZAF
ZAF BAS SWZ MOZ
SWZ MOZ
WNG NGU PAP
NGU PAP"""
sea="""CPV SEN
STP GNQ GAB
SYC KEN MDG
SHL ZAF AGO
COM MOZ MDG
MUS REU MDG TAA
TAA HMI
EPR MDG COM MUS
ZNZ TAN
MDG MOZ
AUS PAP NZL NFK CXR CCK NCL ACI HMI
PAP NGU SLB
NGU SLB
NCL NHB AUS NFK
NHB FJI SLB
FJI TON WSM
TON WSM NIU
WSM ASM COK TKL WLF
NRU GEL TTP SLB
TTP GUM NCL
GUM USI
USI HAW
GEL TKL HAW CEN
CEN TKL
COK PYF NIU
PYF PCN
PCN RAP
RAP CLP
WLF FJI
NFK NZL
CXR CCK
"""
for block in [land,sea]:
 for line in block.splitlines():
  xs=line.split()
  for x in xs[1:]:edge(xs[0]+'_MAIN',x+'_MAIN')
# Connections to existing scenario; only Sinai is land. Gibraltar, Red Sea, Indian/Pacific Ocean are sea passages.
edge('EGY_MAIN','ISR_MAIN');edge('EGY_MAIN','SAU_MAIN');edge('DJI_MAIN','YEM_MAIN')
# nearest mapped Spanish region to Ceuta, mainland near Gibraltar and Dutch New Guinea to Indonesia.
# Base map literal parsed from preexisting data; choose explicit known province by closest rings.
# Locate nearest actual province using source polygon vertices, not invented ID.
def nearest(code,lat,lon):
 x,y=xy(lon,lat);pattern=re.compile(r'^    "('+code+r'_[A-Z0-9]+)": (\[.*\]),?$',re.M)
 candidates=[]
 for m in pattern.finditer(h[:a+len(js)+2000000]):
  try:rs=json.loads(m[2])
  except:continue
  if not rs or not isinstance(rs[0],str):continue
  try:d=min((float(t.split(',')[0])-x)**2+(float(t.split(',')[1])-y)**2 for ring in rs for t in ring.split())
  except:continue
  candidates.append((d,m[1]))
 return min(candidates)[1] if candidates else None
for target,code,lat,lon in [('MAR_MAIN','ESP',36,-5.5),('CEU_MAIN','ESP',36,-5.5),('MEL_MAIN','ESP',36.7,-3),('WNG_MAIN','IDN',-2,130),('AUS_MAIN','TLS',-9,125),('CXR_MAIN','IDN',-7,106),('CCK_MAIN','LKA',6,80)]:
 if target in idx:
  n=nearest(code,lat,lon)
  if n:edge(target,n)
def literal(name,vals):
 return '  const '+name+' = [\n'+',\n'.join('    '+','.join(compact(x) for x in vals[i:i+10]) for i in range(0,len(vals),10))+'\n  ];'
# Preserve existing order text, but adjacency rows must reflect explicit reciprocal links.
replace(m2[0],literal('ADJ',[sorted(x) for x in adj]))
replace(m[0],literal('PROV_ORDER',order))
replace('viewBox="0 0 5112 2058"','viewBox="0 0 6800 3200"')
replace('const VBW = 5112, VBH = 2058;','const VBW = 6800, VBH = 3200;')
replace('Mappa interattiva dell\'Europa e dell\'Asia','Mappa interattiva di Europa, Asia, Africa e Oceania')
replace('Scenario fisso — Europa, 31 dicembre 1960','Scenario fisso — 31 dicembre 1960 · Espansione geografica')
replace('I confini interni sono approssimati: derivano da un solo punto per unità e non sono confini storici.','I confini interni preesistenti sono approssimati. Africa e Oceania: confini internazionali de iure CShapes 2.0 (CC BY-NC-SA 4.0), isole minori come marcatori convenzionali; suddivisioni interne e controllo effettivo da verificare.')
replace('È il colore di fondo sulla mappa.</p>','È il colore di fondo sulla mappa. Per le unità coloniali e federate dell’espansione il proprietario iniziale è un identificatore amministrativo di gioco, non una sovranità indipendente: vedere status e amministrazione nella scheda.</p>')
replace('const geoToMap = (lat, lon) => ({ x: (lon - MAPPROJ.LON0)', 'const geoToMap = (lat, lon) => ({ x: ((lon < -30 ? lon + 360 : lon) - MAPPROJ.LON0)')
replace("    if (r.note) out.push({ label: 'Nota:', text: r.note });\n    if (STATES.meta.global_warning)", "    if (r.expansion) {\n      out.push({ label: 'Status al 31 dicembre 1960:', text: r.status_1960 + (r.status_verified ? '' : ' (da verificare)') });\n      out.push({ label: 'Amministrazione / autorità:', text: r.administered_by.map(id => countries[id] ? countries[id].name : id + ' (fuori mappa)').join(', ') || 'Nessuna amministrazione coloniale separata registrata' });\n      out.push({ label: 'Fonti dello status:', text: r.status_source_ids.map(stateSource).join(' · ') });\n      out.push({ label: 'Turni autonomi:', text: r.autonomous_turns ? 'Sì' : 'No (unità territoriale, non Stato sovrano autonomo)' });\n    }\n    if (r.note) out.push({ label: 'Nota:', text: r.note });\n    if (STATES.meta.global_warning)")
# Expansion codes and short names must be recognized in context (Mali, Figi, Ciad).
replace("      const keys = words.concat(COUNTRY_ALIASES[c] || []);", """      const extra = countries[c].record.expansion ? [c.toLowerCase(), countries[c].name.toLowerCase(), ...countries[c].name.toLowerCase().split(/[^a-zà-ÿ']+/).filter(w => w.length >= 4 && !GENERIC_WORDS.has(w))] : [];
      const keys = words.concat(COUNTRY_ALIASES[c] || [], extra);""")
replace("    state.premise = COLD_WAR_PREMISE;", "    state.premise = COLD_WAR_PREMISE + ' La mappa comprende Africa e Oceania: decolonizzazione in corso, Stati sovrani distinti da territori amministrati, protetti o fiduciari; non anticipare le indipendenze successive al 1960.';")
# Explicit data note for colonial units in diplomacy engine. Keep existing relations identical for pairs from the old scenario.
replace('    const A = countries[a].alliance, B = countries[b].alliance;', '    if ((countries[a].record.administered_by || []).includes(b) || (countries[b].record.administered_by || []).includes(a)) return REL.metropole_value;\n    const A = countries[a].alliance, B = countries[b].alliance;')
replace("&& c !== 'SGP')","&& c !== 'SGP' && countries[c].record.autonomous_turns !== false && !(selectedCountryId === 'EGY' && c === 'SYR'))")
replace('    const lost = owned.filter(id =>',"""    if (c.record.expansion) s += ' Status al 31/12/1960: ' + c.record.status_1960 + (c.record.status_verified ? '' : ' (da verificare)') + '; amministrazione: ' + (c.record.administered_by.join(', ') || 'non coloniale') + '. I punteggi economici sono simulati; nessuna indipendenza deriva dalla selezione del giocatore.';
    const lost = owned.filter(id =>""")
replace('    s += `Codici paesi: ${cs}.\\n`;', '''    s += `Codici paesi: ${cs}.\\n`;
    const exp = [...new Set(R.front.concat(R.named).map(id => provinces[id].owner))].map(id => countries[id]).filter(c => c && c.record.expansion).slice(0, 25);
    if (exp.length) s += 'Status delle nuove entità citate o confinanti: ' + exp.map(c => c.name + ': ' + c.record.status_1960 + (c.record.status_verified ? '' : ' (da verificare)') + (c.record.administered_by.length ? ' [autorità ' + c.record.administered_by.join(', ') + ']' : '')).join('; ') + '.\\n';
    s += "Le nuove unità amministrate figurano come proprietari convenzionali di gioco, non Stati indipendenti: non dedurre sovranità, trattati o popolazione dal codice o colore. I collegamenti insulari sono passaggi marittimi di gioco.\\n";''')
replace('non ricontrollato sulla fonte primaria: il valore è riportato come nei file forniti','non ricontrollato sulla fonte primaria: il valore è riportato come nei file forniti')
# Add note distinct for new sourced estimates rather than false claim of user-supplied data.
replace("text: r.verified ? 'ricontrollato sulla fonte primaria' : 'non ricontrollato sulla fonte primaria: il valore è riportato come nei file forniti'","text: r.verified ? 'ricontrollato sulla fonte primaria' : r.reference_date ? 'Stima o censimento documentato, non verificato alla data dello scenario: ' + r.reference_date : 'non ricontrollato sulla fonte primaria: il valore è riportato come nei file forniti'")
# Navigation: dedicated continental views and separate persistence namespace (no overwrite of v41).
replace('id="worldBtn" type="button" aria-label="Mostra tutta la mappa" title="Tutta la mappa">🌍</button>','id="worldBtn" type="button" aria-label="Mostra tutta la mappa" title="Tutta la mappa">🌍</button>\n          <button class="zoom-btn" id="africaBtn" type="button" title="Vai in Africa" aria-label="Vai in Africa">AF</button>\n          <button class="zoom-btn" id="oceaniaBtn" type="button" title="Vai in Oceania" aria-label="Vai in Oceania">OC</button>')
replace("  el('recenterBtn').onclick = goHome;","""  function focusExpansion(continent) {
    const bs = STATES.states.filter(r => r.expansion === continent).flatMap(r => (window.MAP_SVG.countryBoxes[r.id] || []));
    if (!bs.length) return;
    const x0 = Math.min(...bs.map(b => b[0])), x1 = Math.max(...bs.map(b => b[2]));
    const y0 = Math.min(...bs.map(b => b[1])), y1 = Math.max(...bs.map(b => b[3]));
    const viewH = VBW * svgEl.getBoundingClientRect().height / Math.max(1, svgEl.getBoundingClientRect().width);
    scale = Math.max(1, Math.min(24, .90 * Math.min(VBW / (x1-x0), viewH / (y1-y0))));
    tx = VBW / 2 - scale * (x0+x1)/2; ty = VBH / 2 - scale * (y0+y1)/2;
    updateTransform(); updateLabels();
  }
  el('africaBtn').onclick = () => focusExpansion('Africa');
  el('oceaniaBtn').onclick = () => focusExpansion('Oceania');
  el('oceaniaBtn').disabled = !STATES.states.some(r => r.expansion === 'Oceania');
  el('recenterBtn').onclick = goHome;""")
replace("const SAVE_PATH = 'save/state';","const SAVE_PATH = 'save/expansion-africa-oceania-1960';")
h=re.sub(r"(const LS_PREFIX = )['\"][^'\"]+['\"];",r"\1'pax-historia-expansion-1960:';",h,count=1)
(P/'src/storia-alternativa-prototipo.html').write_text(h)
print('unità',len(rows),'province',len(order),'archi nuovi',sum(len(x) for x in adj)//2)
