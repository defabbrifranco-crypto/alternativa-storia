const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),path=require('node:path');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('src/storia-alternativa-prototipo.html'),G=JSON.parse(read('src/data/province-geometry-private-1960.json')),plan=JSON.parse(read('src/data/province-plan-1960.json'));
const c=require('../scripts/censimento-dati'),d=c.leggiPagina(html);
// Il Sud America ha il suo piano e le sue forme: entra già diviso, senza province «_MAIN» da sostituire.
const SA=JSON.parse(read('src/data/sudamerica-plan-1960.json')),SG=JSON.parse(read('src/data/sudamerica-geometry-1960.json'));
const sudUnita=Object.entries(SA.states).flatMap(([k,s])=>s.units.map(u=>({k,s,u})));
// Centro America e Caraibi: un territorio di una sola unità è una riga regionale con ID «_MAIN».
const CA=JSON.parse(read('src/data/centroamerica-plan-1960.json')),CG=JSON.parse(read('src/data/centroamerica-geometry-1960.json'));
const centroUnita=Object.entries(CA.states).flatMap(([k,s])=>s.units.map(u=>({k,s,u})));
// Nord America, con la Groenlandia come unità a parte della Danimarca (DNK_23).
const NA=JSON.parse(read('src/data/nordamerica-plan-1960.json')),NG=JSON.parse(read('src/data/nordamerica-geometry-1960.json'));
const nordUnita=Object.entries(NA.states).flatMap(([k,s])=>s.units.map(u=>({k,s,u})));
const literal=n=>JSON.parse(c.letterale(html,'const '+n+' = '));
const A=literal('PROVINCE_1960_AUDIT'),parents=literal('PROVINCE_1960_PARENT');
const states=JSON.parse(read('src/data/states_1960.json'));
const countries=Object.fromEntries(states.states.map(r=>[r.id,{...r,record:r}]));
const provinces=Object.fromEntries(Object.entries(d.singole).map(([id,p])=>[id,{...p,controller:p.owner}]));
for(const u of d.unita)provinces[u[0]]={name:u[1],owner:u[2],controller:u[2],population:null,capital:null,region:{type:d.tipi[u[3]]}};
const order=d.ordine;
order.forEach((id,i)=>provinces[id].neighbors=d.adiacenze[i].map(j=>order[j]));
const initialTerritory=JSON.parse(JSON.stringify(provinces));
const slice=(a,b)=>{let i=html.indexOf(a),j=html.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return html.slice(i,j)};
const ctx=vm.createContext({window:{},countries,provinces,initialTerritory,PROVINCE_1960_AUDIT:A,PROVINCE_1960_PARENT:parents,console,selectedCountryId:'COD',selectedProvinceId:null,mapGameStarted:true,own:(o,k)=>Object.hasOwn(o,k),MAX_CHANGES:20,flashProvince(){},renderMapColors(){},openProvincePanel(){}});
vm.runInContext(slice('window.MAP_SVG =','</script>')+slice('  const polyCache = ','  // a place near')+slice('  function getCountryProvinces(','  function selectCountry(')+slice('  function changeProvinceController(','  /* =========================================================\n     RENDERING')+slice('  const COUNTRY_ALIASES = ','  /* ---- relations between the states')+slice('  function bordersHolder(','  function checkGameOver(')+slice('  function applyTerritorySave(','  // The version a save declares'),ctx);
const E=s=>vm.runInContext(s,ctx);
test('provenienza e inventario: corrispondenza tra piano, asset, HTML, livelli e ID, senza stime demografiche',()=>{
 assert.deepEqual(parents,G.child);
 const rows=Object.entries(plan).filter(([k,v])=>G.lotto==='entrambi'||v.continent==='Africa');
 const all=rows.flatMap(([k,v])=>v.units);
 assert.equal(all.length,G.lotto==='Africa'?50:94);
 assert.equal(new Set(all.map(u=>u.id)).size,all.length);
 assert.equal(new Set(all.map(u=>u.name)).size,all.length);
 assert.equal(sudUnita.length,215);assert.equal(centroUnita.length,148);assert.equal(nordUnita.length,98);
 assert.equal(Object.keys(A).length,all.length+sudUnita.length+centroUnita.length+nordUnita.length);
 for(const [k,s] of rows){
   assert(!provinces[k+'_MAIN']);
   assert.deepEqual(parents[k+'_MAIN'],s.units.map(u=>u.id));
   for(const u of s.units){
     assert.equal(provinces[u.id].name,u.name);assert.equal(provinces[u.id].owner,k);
     assert.equal(provinces[u.id].capital,null);assert.equal(provinces[u.id].population,null);
     assert.equal(A[u.id].source,s.source);assert.match(A[u.id].source,/https:/);
     assert.equal(A[u.id].note,s.note);
     assert.deepEqual(JSON.parse(JSON.stringify(ctx.window.MAP_SVG.provincePolys[u.id])),G.shapes[u.id]);
     assert.deepEqual(JSON.parse(JSON.stringify(ctx.window.MAP_SVG.provinceHoles[u.id])),G.holes[u.id]);
   }
 }
 for(const {k,s,u} of sudUnita){
   assert(!provinces[k+'_MAIN']);assert(!parents[k+'_MAIN']);
   assert.equal(provinces[u.id].name,u.name);assert.equal(provinces[u.id].owner,k);assert.equal(A[u.id].parent,k);
   assert.equal(A[u.id].source,s.source);assert.match(A[u.id].source,/https:/);
   assert.equal(A[u.id].note,s.note+(u.more?' '+u.more:''));assert.equal(A[u.id].seat_candidate,u.seat);
   assert.deepEqual(JSON.parse(JSON.stringify(ctx.window.MAP_SVG.provincePolys[u.id])),SG.shapes[u.id]);
   assert.deepEqual(JSON.parse(JSON.stringify(ctx.window.MAP_SVG.provinceHoles[u.id])),SG.holes[u.id]);
 }
 for(const {k,s,u} of centroUnita){
   assert(!parents[k+'_MAIN']);assert.equal(!!provinces[k+'_MAIN'],s.units.length===1,k);
   assert.equal(provinces[u.id].name,u.name);assert.equal(provinces[u.id].owner,k);assert.equal(A[u.id].parent,k);
   assert.equal(A[u.id].source,s.source);assert.match(A[u.id].source,/https:/);
   assert.equal(A[u.id].note,s.note+(u.more?' '+u.more:''));assert.equal(A[u.id].seat_candidate,u.seat);
   assert.deepEqual(JSON.parse(JSON.stringify(ctx.window.MAP_SVG.provincePolys[u.id])),CG.shapes[u.id]);
   assert.deepEqual(JSON.parse(JSON.stringify(ctx.window.MAP_SVG.provinceHoles[u.id])),CG.holes[u.id]);
 }
 for(const {k,s,u} of nordUnita){
   assert(!parents[k+'_MAIN']);assert.equal(!!provinces[k+'_MAIN'],s.units.length===1&&u.id===k+'_MAIN',u.id);
   assert.equal(provinces[u.id].name,u.name);assert.equal(provinces[u.id].owner,k);assert.equal(A[u.id].parent,k);
   assert.equal(A[u.id].source,s.source);assert.match(A[u.id].source,/https:/);
   assert.equal(A[u.id].note,s.note+(u.more?' '+u.more:''));assert.equal(A[u.id].seat_candidate,u.seat);
   assert.deepEqual(JSON.parse(JSON.stringify(ctx.window.MAP_SVG.provincePolys[u.id])),NG.shapes[u.id]);
   assert.deepEqual(JSON.parse(JSON.stringify(ctx.window.MAP_SVG.provinceHoles[u.id])),NG.holes[u.id]);
 }
});
test('tutte le nuove province hanno un punto selezionabile col vero hit-test SVG e adiacenze raggiungibili',()=>{
 for(const [id,p] of Object.entries(A)){
   const [x,y]=G.labels[id]||SG.labels[id]||CG.labels[id]||NG.labels[id];
   assert.equal(E('inProvince('+x+','+y+','+JSON.stringify(id)+')'),true,id);
   assert.equal(E('provinceAt('+x+','+y+')'),id,id);
   assert(provinces[id].neighbors.length,id);
 }
 if(A.AUS_ACT){
   const [x,y]=G.labels.AUS_ACT;
   assert(!E('inProvince('+x+','+y+',"AUS_NSW")'),'enclave Canberra non appartiene al NSW');
 }
});
test('motore reale: occupa una provincia specifica al confine, rifiuta conquista remota, trasferisce una sola provincia, conserva sovranità e salva cambi isolati',()=>{
 const id=provinces.COD_KAT.neighbors.find(n=>provinces[n].owner==='RHF');
 assert(id,'frontiera Katanga/Rhodesia');
 const count=E('getCountryProvinces("COD").length');
 assert.match(E('applyControlChanges([{provincia:"COD_KAT",nuovo_controllore:"RHF"}]).join(" ")'),/occupata/);
 assert.equal(provinces.COD_KAT.owner,'COD');assert.equal(provinces.COD_KAT.controller,'RHF');
 assert.equal(E('getCountryProvinces("COD").length'),count);
 assert.match(E('applyTerritoryChanges([{provincia:"COD_LEO",nuovo_proprietario:"NZL"}]).join(" ")'),/Non applicato/);
 assert.equal(provinces.COD_LEO.owner,'COD');
 E('applyTerritoryChanges([{provincia:"COD_KAT",nuovo_proprietario:"RHF"}])');
 assert.equal(E('getCountryProvinces("COD").length'),count-1);
 assert.equal(provinces.COD_KAS.owner,'COD');assert.equal(provinces.COD_KAT.owner,'RHF');
 assert.equal(E('applyTerritorySave({changes:{COD_KAT:{owner:"COD",controller:"RHF"}}})'),0);
 assert.equal(provinces.COD_KAT.owner,'COD');assert.equal(provinces.COD_KAT.controller,'RHF');
 assert.equal(E('applyTerritorySave({changes:{COD_MAIN:{owner:"RHF",controller:"RHF"}}})'),1);
 assert.equal(E('getCountryProvinces("COD").length'),count);
 assert.equal(provinces.COD_KAT.controller,'COD');
});
test('contesto AI include ID provinciali, status storico e province nominate anche senza nome dello Stato',()=>{
 assert.match(E('territoryRules("Katanga")'),/COD_KAT=Katanga/);
 assert.match(E('territoryRules("Katanga")'),/controllo storico|Situazione storica/);
 ctx.selectedCountryId='ITA';
 assert(E('relevantProvinces("Katanga").named.includes("COD_KAT")'));
 assert(E('relevantProvinces("COD_ORI").named.includes("COD_ORI")'));
 assert.match(E('territoryRules("Katanga")'),/Non attribuire a una provincia il totale nazionale/);
});
