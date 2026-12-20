const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const html = fs.readFileSync(process.env.PAGE || 'src/storia-alternativa-prototipo.html','utf8');
const read = f => fs.readFileSync(f,'utf8');
const slice = (s,a,b) => {const i=s.indexOf(a), j=s.indexOf(b,i+a.length); assert(i>=0&&j>i,a); return s.slice(i,j);};
const block = /<script type="application\/json" id="states-1960-data">([\s\S]*?)<\/script>/;
const STATES = JSON.parse(html.match(block)[1]);
const dataRead = slice(read('scripts/censimento-dati.js'),'function letterale(','// ---- Piccoli aiuti');
const d = vm.runInNewContext(dataRead+'\nleggiPagina(src)', {src:html,vm});
const provinces=Object.fromEntries(Object.entries(d.singole).map(([id,p])=>[id,{...p,capitalOf:p.owner,controller:p.owner}]));
for(const u of d.unita) provinces[u[0]]={name:u[1],owner:u[2],controller:u[2],capital:'da verificare'};
assert.equal(Object.keys(provinces).length,1020);
assert.equal(new Set(Object.values(provinces).map(p=>p.owner)).size,83);
const countries=Object.fromEntries(STATES.states.map(s=>[s.id,{...s,record:s}]));
const elements={};
function el(id) {
  if(!elements[id]){
    const o={children:[],classList:{toggle(){}},open:false,attributes:{},setAttribute(k,v){this.attributes[k]=v},getAttribute(k){return this.attributes[k]}};
    Object.defineProperty(o,'textContent',{get(){return this.text||''},set(v){this.text=v;this.children=[]}});
    elements[id]=o;
  }
  return elements[id];
}
const provinceEls=Object.fromEntries(Object.keys(provinces).map(id=>[id,[el('poly-'+id)]]));
const legendHtml=slice(html,'      <div class="legend">','      <p class="pp-note" id="legendNote">');
const legend=[...legendHtml.matchAll(/<span><i[^>]*><\/i>([^<]+)<\/span>/g)].map(m=>({textContent:m[1]}));
const document={getElementById:el,querySelector:s=>({textContent:html.match(/<[^>]+class="section-title"[^>]*>(Scenario fisso[^<]+)<\//)[1]}),querySelectorAll:s=>legend,title:html.match(/<title>([^<]+)<\/title>/)[1]};
let count=0;
const check=(name,ok,details)=>{assert.ok(ok,name+' '+JSON.stringify(details)); console.log('OK VM:',name); count++};
const ctx=vm.createContext({STATES,countries,provinces,provinceEls,initialTerritory:provinces,el,document,
  state:{turn:0},mapGameStarted:true,selectedCountryId:'FRG',paintCache:{},terrListDirty:false,
  own:(o,k)=>Object.hasOwn(o,k),provLabel:p=>p,renderOccupations(){},updateModeUI(){},drawSelection(){},renderTerrList(){},
  popAppend(box,tag,text,label){box.children.push({textContent:label+' '+text})},check,console});
const cardStart=html.indexOf('  const STATE_FLAG_TEXT = ');
const cardEnd=html.indexOf('\n  renderLegendNote();',cardStart);
vm.runInContext(html.slice(cardStart,cardEnd)+'\nrenderLegendNote();',ctx);
vm.runInContext(slice(html,'  function getCountryProvinces(','  function selectCountry(')+slice(html,'  function territoryContext(','  // Reference lists')+
  slice(html,'  function spotlightCodes(','  // What the other nations did')+
  slice(html,'  function renderMapColors(','  // The occupied territories')+
  '\nrenderMapColors();\nvar window={__t:{STATES,countries,provinces,provinceEls,initialTerritory,openProvincePanel:id=>fillStateCard(provinces[id]),selectCountry:id=>{selectedCountryId=id},territoryContext,spotlightNations,getState:()=>state}}; var page={evaluate:fn=>fn()}; var ev=fn=>fn();',ctx);
(async()=>{
  for(const [file,a,b] of [
    ['t1_basic.js','  const hd = ','  await browser.close();'],
    ['t3_game.js','  const allianceCtx = ','  const ctxTxt'],
    ['t15_turni.js','  const sp = await ev','  const sp2 =']
  ]) {
    await vm.runInContext('(async()=>{'+slice(read('tests/browser/'+file),a,b)+'})()',ctx);
  }
  const rel=read('tests/browser/t18_relazioni.js');
  const variants=vm.runInNewContext(slice(rel,'  const cambia = ','  for (const [nome, transform, atteso]')+'\nvarianti');
  const validator=vm.runInNewContext(slice(html,'  function checkRelationsSpec(','  try {\n    const node = el(\'states-1960-data\');')+'\ncheckRelationsSpec');
  validator(STATES.meta.relations,STATES.states);
  check('validatore: dati originali accettati',true);
  for(const [name,mutate,error] of variants) {
    const changed=mutate(html);
    const parsed=JSON.parse(changed.match(block)[1]);
    if(name.includes('due blocchi')){
      const expected=JSON.parse(JSON.stringify(STATES));
      expected.meta.relations.blocs.east.alliances.unshift('NATO');
      assert.deepEqual(parsed,expected);
      assert.equal(changed.replace(block,'[data]'),html.replace(block,'[data]'));
    }
    assert.throws(()=>validator(parsed.meta.relations,parsed.states),e=>e.message.includes(error),name);
    check('validatore: '+name,true);
  }
  console.log('Totale verifiche VM: '+count+' superate; DOM simulato, NON Chromium.');
})().catch(err=>{console.error(err);process.exitCode=1;});
