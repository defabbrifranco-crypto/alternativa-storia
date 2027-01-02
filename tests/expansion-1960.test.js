const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),path=require('node:path');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('src/storia-alternativa-prototipo.html'),STATES=JSON.parse(read('src/data/states_1960.json')),POP=JSON.parse(read('src/data/population_1960.json'));
const g=JSON.parse(read('src/data/expansion-geometry-1960.json'));
const G=JSON.parse(read('src/data/province-geometry-private-1960.json'));
// Il Sud America entra già diviso: le sue unità e le sue forme stanno in due file a parte.
const SA=JSON.parse(read('src/data/sudamerica-plan-1960.json')),SG=JSON.parse(read('src/data/sudamerica-geometry-1960.json'));
// Anche il Centro America e i Caraibi: un territorio di una sola unità ha lì il suo ID «_MAIN».
const CA=JSON.parse(read('src/data/centroamerica-plan-1960.json')),CG=JSON.parse(read('src/data/centroamerica-geometry-1960.json'));
// E il Nord America, con le Hawaii che passano agli Stati Uniti mantenendo l'ID «HAW_MAIN».
const NA=JSON.parse(read('src/data/nordamerica-plan-1960.json')),NG=JSON.parse(read('src/data/nordamerica-geometry-1960.json'));
const piano=c=>SA.states[c]||CA.states[c]||NA.states[c];
const children=c=>G.child[c+'_MAIN']||(piano(c)?piano(c).units.map(u=>u.id):[c+'_MAIN']);
const centroamericani=new Set(STATES.states.filter(r=>r.expansion==='Centro America').map(r=>r.id));
const sudamericani=new Set(STATES.states.filter(r=>r.expansion==='Sud America').map(r=>r.id));
const nordamericani=new Set(STATES.states.filter(r=>r.expansion==='Nord America').map(r=>r.id));
const PROVINCE_1960_AUDIT=G.notes;
const d=require('../scripts/censimento-dati').leggiPagina(html);
const ids=d.ordine, where=new Map(ids.map((id,i)=>[id,i]));
const exp=STATES.states.filter(r=>r.expansion);
const countries=Object.fromEntries(STATES.states.map(s=>[s.id,{...s,record:s}]));
const provinces=Object.fromEntries(Object.entries(d.singole).map(([id,p])=>[id,{...p,capitalOf:p.owner,controller:p.owner}]));
for(const u of d.unita) provinces[u[0]]={name:u[1],owner:u[2],controller:u[2],capital:'da verificare'};
for(const [id,p] of Object.entries(provinces))p.neighbors=d.adiacenze[where.get(id)].map(j=>ids[j]);
const initialTerritory=JSON.parse(JSON.stringify(provinces));
const slice=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return html.slice(i,j)};
const mapctx={window:{}};vm.runInNewContext(slice('window.MAP_SVG =','</script>'),mapctx);
const map=mapctx.window.MAP_SVG;
const hash=a=>crypto.createHash('sha256').update(JSON.stringify(a)).digest('hex');
test('base audit v41: tutti i record originali identici; nessuna correzione persa',()=>{
 assert.equal(hash(STATES.states.filter(r=>!r.expansion)),'f8f79b73705deb0f42af486b26242e260655a8307307e478fd53d0744ee9188e');
 assert.equal(hash(POP.records.filter(r=>!r.id.startsWith('exp_'))),'f0e93283b10e37777acce0af8d6f9b0b44f8c2a899fad8076e4f2848c7a9cff0');
 // 27/12/2026: Germania Ovest ed Est con i dati ufficiali al 31 dicembre 1960; il valore di prima resta nell'alternativa.
 // 25/12/2026: 62 valori di popolazione ripresi da WPP 2024; il valore di prima resta nell'alternativa.
 // Per le Americhe il valore WPP 2024 è il primo: non c'è un valore precedente da conservare.
 for(const r of POP.records.filter(p=>p.source_id==='WPP2024'&&!sudamericani.has(p.map_id)&&!centroamericani.has(p.map_id)&&!nordamericani.has(p.map_id))){const a=r.alternative_values.at(-1);assert.ok(a&&a.value>0&&POP.meta.sources[a.source_id],r.id);}
 assert.equal(countries.ISR.alliance,'Orientamento da verificare');
 assert.equal(countries.OMN.record.alliance_kind,'cooperazione');
});
test('lotti, mappa, id e conteggi: 59 Africa, 31 Oceania, 14 Sud America, 19 Centro America e Caraibi, 5 Nord America; tutte le unità hanno geometria, scheda e provincia',()=>{
 assert.equal(exp.filter(r=>r.expansion==='Africa').length,59);
 assert.equal(exp.filter(r=>r.expansion==='Oceania').length,31); // le Hawaii sono passate agli Stati Uniti
 assert.equal(sudamericani.size,14);assert.equal(centroamericani.size,19);assert.equal(nordamericani.size,5);
 // Nord America: 98 unità, di cui una (le Hawaii) c'era già.
 assert.equal(STATES.states.length,211);assert.equal(ids.length,(G.lotto==='Africa'?1152:1190)+219+148+97);
 assert.equal(new Set(ids).size,ids.length);
 assert.equal(Object.keys(map.provincePolys).length,ids.length);
 for(const r of exp){
  const sud=r.expansion==='Sud America',centro=r.expansion==='Centro America',nord=r.expansion==='Nord America';
  // Il Canada sale oltre il bordo alto di prima (y negative) e la mappa è più larga per la Groenlandia.
  const maxX=nord?8850:8400,minY=nord?-200:0;
  assert.ok(sud?SG.countryBoxes[r.id]:centro?CG.countryBoxes[r.id]:nord?NG.countryBoxes[r.id]:g.units[r.id],r.id);assert.ok(map.labels[r.id]);assert.ok(map.countryBoxes[r.id].length);
  for(const id of children(r.id)){assert.equal(provinces[id].owner,r.id);assert.equal(provinces[id].controller,r.id);
  for(const s of map.provincePolys[id]){
   const ps=s.split(' ').map(p=>p.split(',').map(Number));assert.ok(new Set(s.split(' ')).size>=3,r.id);
   assert.ok(ps.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=maxX&&y>=minY&&y<=3200),r.id);
   assert.ok(ps.reduce((a,[x,y],i)=>{const [u,v]=ps[(i+1)%ps.length];return a+x*v-y*u},0)!==0,r.id+' area zero');
  }
  }
  if(sud||centro||nord)continue;
  if(g.units[r.id].kind==='cshapes'&&!['PAP','NGU'].includes(r.id)){
   const p=g.units[r.id].feature.properties;assert.ok(p.cshapes_first_day<='1960-12-31'&&p.cshapes_last_day>='1960-12-31',r.id);
  }
  if(g.units[r.id].kind==='markers')assert.match(r.note,/marcatori convenzionali/);
 }
 assert.equal(g.units.PAP.feature.properties.cshapes_last_day,'1949-06-30');assert.equal(g.units.NGU.feature.properties.cshapes_last_day,'1949-06-30');
});
test('topologia: reciproca e raggiungibile; separazione dei territori del 1960',()=>{
 for(const id of ids){assert.ok(provinces[id].neighbors.length,id+' isolato');for(const n of provinces[id].neighbors)assert.ok(provinces[n].neighbors.includes(id),id+'→'+n)}
 const seen=new Set(), stack=['ISR_MAIN'];while(stack.length){let k=stack.pop();if(seen.has(k))continue;seen.add(k);stack.push(...provinces[k].neighbors)}
 assert.ok(exp.every(r=>children(r.id).every(id=>seen.has(id))),'nuova unità non collegata alla mappa esistente');
 for(const [a,b] of [['EGY','SDN'],['PAP','NGU'],['WNG','PAP'],['AUS','NZL'],['MAR','SAH'],['BRA','SEN'],['CHL','RAP'],['ARG','CHL'],['BRA','GUF'],['GUY','VEN'],['FLK','ARG'],['PAN','COL'],['ANT','VEN'],['BWI','VEN'],['HTI','DOM'],['BLZ','GTM'],['USA','CAN'],['USA','MEX'],['MEX','GTM'],['MEX','BLZ']])assert.ok(children(a).some(id=>provinces[id].neighbors.some(n=>children(b).includes(n))),a+'→'+b);
 assert.ok(provinces.HAW_MAIN.neighbors.includes('USA_05'),'Hawaii–California');assert.ok(provinces.DNK_23.neighbors.includes('ISL_11'),'Groenlandia–Islanda');
 for(const id of ['TAN','ZNZ','BCM','CMR','WNG','PAP','NGU','RUA','RHF','CEN','GEL','NHB','TTP','USA','CAN','MEX','BMU','SPM'])assert.ok(countries[id]);
 assert.ok(!countries.HAW,'le Hawaii non sono più uno Stato a sé');assert.equal(provinces.HAW_MAIN.owner,'USA');
});
test('status e popolazioni: nessuna alleanza dedotta, nessun numero senza fonte, perimetri distinti',()=>{
 assert.equal(countries.AUS.alliance,'ANZUS e SEATO');assert.equal(countries.NZL.record.alliance_kind,'formale');
 assert.equal(countries.BCM.record.autonomous_turns,false);assert.equal(countries.NGU.record.entity_kind,'dependency');
 assert.deepEqual(countries.NHB.record.administered_by,['GBR','FRA']);
 assert.match(countries.RHF.record.status_1960,/Federazione/);assert.match(countries.SWA.record.status_1960,/Mandato/);
 assert.equal(countries.EGY.record.autonomous_turns,false);assert.equal(countries.SPM.playable,false);
 assert.equal(countries.BMU.record.autonomous_turns,false);assert.deepEqual(countries.BMU.record.administered_by,['GBR']);assert.deepEqual(countries.SPM.record.administered_by,['FRA']);
 for(const r of exp){
  assert.ok(r.status_source_ids.every(id=>STATES.meta.sources[id]),r.id);
  if(r.entity_kind!=='state')assert.equal(r.autonomous_turns,false,r.id);
  const rec=POP.records.filter(p=>p.map_id===r.id);assert.ok(rec.length<=1,r.id);
  for(const p of rec){assert.ok(p.value>0&&Number.isInteger(p.value));assert.ok(POP.meta.sources[p.source_id]);assert.ok(p.perimeter&&p.reference_date);if(p.verified)assert.equal(p.reference_date,'31 dicembre 1960')}
 }
 assert.equal(POP.records.find(r=>r.map_id==='NZL').value,2403600);
 assert.ok(!POP.records.some(r=>['AUS','GEL','TTP','NGA','RHF','ETH','GHA','ZAF','LBR'].includes(r.map_id)));
 assert.equal(POP.records.find(r=>r.map_id==='EGY').value,27601000);
 // Restano alla stima o al censimento d'epoca solo i territori senza un dato ONU separato.
 assert.deepEqual(POP.records.filter(p=>!p.verified&&['ECA_B9','US1964','DYB1964'].includes(p.source_id)).map(p=>p.map_id).sort(),['CCK','CXR','IFN','NFK','NGU','PAP','TAN','ZNZ']);
});
test('VM, codice effettivo HTML: controllo, sovranità, turni, relazioni, contesto e parametri economia',()=>{
 const ctx=vm.createContext({STATES,countries,provinces,initialTerritory,selectedCountryId:'GHA',mapGameStarted:true,
 PROVINCE_1960_AUDIT,state:{turn:0},own:(o,k)=>Object.hasOwn(o,k),MAX_CHANGES:20,console,
 flashProvince(){},transferProvince(id,c){provinces[id].owner=c;provinces[id].controller=c},changeProvinceController(id,c){provinces[id].controller=c},
 getCountryProvinces:id=>Object.keys(provinces).filter(k=>provinces[k].owner===id),getControlledProvinces:id=>Object.keys(provinces).filter(k=>provinces[k].controller===id),provName:id=>provinces[id].name});
 vm.runInContext(slice('  const COUNTRY_ALIASES = ','  /* ---- relations between the states')+slice('  const REL = ','  const relGet =')+slice('  function bordersHolder(','  function checkGameOver(')+slice('  function spotlightCodes(','  // What the other nations did')+slice('  function freshState()','  let state = freshState();'),ctx);
 const E=expr=>vm.runInContext(expr,ctx);
 assert.equal(E("relBaseline('GBR','BCM')"),60);assert.equal(E("relBaseline('FRA','NHB')"),60);assert.equal(E("relBaseline('AUS','NZL')"),35);assert.equal(E("relBaseline('EGY','SYR')"),80);
 assert.equal(E("relBaseline('ITA','YUG')"),0);
 assert.ok(E("spotlightCodes(1000).includes('AUS')"));assert.ok(E("spotlightCodes(1000).includes('MLI')"));
 assert.ok(E("spotlightCodes(1000).includes('USA')"));
 for(const c of ['GHA','BCM','NHB','PAP','BMU','SPM','EGY','SGP','HKG'])assert.equal(E("spotlightCodes(1000).includes('"+c+"')"),false,c);
 assert.match(E('territoryContext()'),/Ghana/);assert.match(E("territoryRules('Mali e Australia')"),/MLI=Repubblica del Mali/);
 assert.ok(E("mentionedCountries('Mali e Figi').includes('MLI')"));assert.ok(E("mentionedCountries('Mali e Figi').includes('FJI')"));
 assert.match(E("applyControlChanges([{provincia:'TGO_MAIN',nuovo_controllore:'GHA'}]).join(' ')"),/occupata/);
 assert.equal(provinces.TGO_MAIN.owner,'TGO');assert.equal(provinces.TGO_MAIN.controller,'GHA');
 E("applyControlChanges([{provincia:'TGO_MAIN',nuovo_controllore:'TGO'}])");assert.equal(provinces.TGO_MAIN.controller,'TGO');
 assert.match(E("applyTerritoryChanges([{provincia:'NGA_MAIN',nuovo_proprietario:'NZL'}]).join(' ')"),/Non applicato/);
 E("applyTerritoryChanges([{provincia:'TGO_MAIN',nuovo_proprietario:'GHA'}])");assert.equal(provinces.TGO_MAIN.owner,'GHA');
 assert.equal(E('freshState().stats.economia'),50);assert.match(html,/SAVE_PATH = 'save\/state'/);
 provinces.TGO_MAIN.owner='TGO';provinces.TGO_MAIN.controller='TGO';
});
