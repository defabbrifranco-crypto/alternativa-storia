const {launch,check,summary,playTurn}=require('./harness');
const CA=['GTM','HND','SLV','NIC','CRI','PAN','CUB','HTI','DOM','BLZ','PCZ','BWI','BHS','VGB','ANT','GLP','MTQ','PRI','VIR'];
(async()=>{
 for(const [width,height,mobile] of [[1100,840,false],[360,780,true]]){
  const {browser,page,errors,store}=await launch({width,height,mobile});
  const ev=(fn,a)=>page.evaluate(fn,a);
  console.log('— '+width+' px');
  check('19 Stati e territori, 148 province del Centro America e dei Caraibi sulla mappa',await ev(ca=>{const t=window.__t,p=Object.values(t.provinces);return ca.every(c=>t.countries[c])&&p.filter(x=>ca.includes(x.owner)).length===148&&Object.keys(t.provinces).filter(id=>ca.includes(t.provinces[id].owner)).every(id=>document.querySelector('[data-id="'+id+'"]'))},CA));
  check('i pulsanti stanno dentro la mappa, anche stretta',await ev(()=>{const m=document.getElementById('euroSvg').getBoundingClientRect();return [...document.querySelectorAll('.map-controls button')].every(b=>{const r=b.getBoundingClientRect();return r.width>=24&&r.height>=24&&r.left>=m.left-1&&r.right<=m.right+1&&r.top>=m.top-1&&r.bottom<=m.bottom+1})}));
  check('i due gruppi di pulsanti non si sovrappongono',await ev(()=>{const b=[...document.querySelectorAll('.map-controls button')].map(x=>x.getBoundingClientRect());return b.every((a,i)=>b.every((c,j)=>i===j||a.right<=c.left+.5||c.right<=a.left+.5||a.bottom<=c.top+.5||c.bottom<=a.top+.5))}));
  await page.click('#centralAmericaBtn');
  const view=await ev(ca=>{const t=window.__t,m=document.getElementById('euroSvg').getBoundingClientRect();
   const polys=Object.keys(t.provinces).filter(id=>ca.includes(t.provinces[id].owner)).flatMap(id=>[...document.querySelectorAll('[data-id="'+id+'"]')]).map(e=>e.getBoundingClientRect());
   const box={l:Math.min(...polys.map(r=>r.left)),r:Math.max(...polys.map(r=>r.right)),t:Math.min(...polys.map(r=>r.top)),b:Math.max(...polys.map(r=>r.bottom))};
   const covered=[...document.querySelectorAll('.map-controls button')].filter(b=>{const r=b.getBoundingClientRect();return r.left<box.r-1&&r.right>box.l+1&&r.top<box.b-1&&r.bottom>box.t+1}).map(b=>b.id);
   return {scale:t.scale,inside:box.l>=m.left-1&&box.r<=m.right+1&&box.t>=m.top-1&&box.b<=m.bottom+1,wide:(box.r-box.l)/m.width,covered}},CA);
  check('«CA» porta la vista sul Centro America, tutto dentro la mappa',view.scale>5&&view.inside&&view.wide>.7,view);
  check('nessun pulsante copre il Centro America',view.covered.length===0,view);
  for(const id of ['GTM_01','HND_07','SLV_01','NIC_16','CRI_01','PAN_05','PCZ_MAIN','CUB_06','HTI_06','DOM_01','BLZ_MAIN','BWI_01','BWI_06','BHS_MAIN','VGB_MAIN','ANT_01','ANT_04','PRI_MAIN','VIR_MAIN','GLP_MAIN','MTQ_MAIN']){
   const hit=await ev(i=>{const t=window.__t,a=t.anchorOf(i);return t.provinceAt(a.x,a.y)},id);
   check('tocco sul nome di '+id,hit===id,hit);
  }
  await ev(()=>window.__t.selectProvince('DOM_22'));
  check('scheda di una provincia: Stato, capoluogo «da verificare», popolazione non inventata',await ev(()=>document.getElementById('pp-owner').textContent.includes('Dominicana')&&document.getElementById('pp-detbody').textContent.includes('Suddivisione al 31 dicembre 1960')&&document.getElementById('pp-detbody').textContent.includes('da verificare')&&document.getElementById('pp-population').textContent==='da verificare'&&document.getElementById('pp-statepop').textContent.includes('3.373.000')));
  await ev(()=>window.__t.selectProvince('PCZ_MAIN'));
  check('Zona del Canale: amministrata dagli Stati Uniti, capoluogo Balboa, popolazione senza «entità di origine»',await ev(()=>document.getElementById('pp-statenote').textContent.includes('Stati Uniti')&&document.getElementById('pp-capital').textContent.includes('Balboa')&&document.getElementById('pp-statepop-label').textContent==='Popolazione dello Stato'),await ev(()=>[document.getElementById('pp-statenote').textContent,document.getElementById('pp-capital').textContent,document.getElementById('pp-statepop-label').textContent]));
  if(!mobile){
   check('ricerca: un territorio di una sola unità compare una volta',await ev(()=>window.__t.searchTerritories('Porto Rico').items.filter(r=>r.name==='Porto Rico').length===1));
   check('ricerca Giamaica',await ev(()=>window.__t.searchTerritories('Giamaica').items.some(r=>r.id==='BWI_01')));
   const named=await ev(()=>window.__t.relevantProvinces('Il Medio Oriente, la città di Santiago, il generale Trujillo e Cortés; poi la questione di Puerto Plata').named);
   check('nel contesto: una provincia nominata entra, le parole comuni no',named.includes('DOM_14'),named);
   check('nel contesto: «Oriente», «Santiago», «Trujillo» e «Cortés» da soli non bastano',!['CUB_06','DOM_20','DOM_22','HND_06','VEN_19'].some(id=>named.includes(id)),named);
   await ev(()=>window.__t.startFixedScenarioGame('DOM'));
   check('partita come Repubblica Dominicana: 25 unità, alleata dell’Italia',await ev(()=>window.__t.getCountryProvinces('DOM').length===25&&window.__t.relGet('DOM','ITA')===35));
   check('Cuba: 6 province, fuori dal blocco occidentale',await ev(()=>window.__t.getCountryProvinces('CUB').length===6&&window.__t.relGet('CUB','ITA')===0));
   await playTurn(page,'Proponiamo un accordo commerciale a Cuba');
   await page.waitForFunction(()=>window.__t.getState().turn>0);
   check('turno con risposta di prova; Cuba è nel contesto',await ev(()=>window.__prompts.some(p=>p.includes('CUB'))));
   await ev(()=>window.__t.applyTerritoryChanges([{provincia:'CUB_06',nuovo_proprietario:'HTI'}]));
   check('passaggio di una sola provincia',await ev(()=>window.__t.provinces.CUB_06.owner==='HTI'&&window.__t.getCountryProvinces('HTI').length===7));
   await ev(()=>window.__t.saveGame());
   check('salvataggio con l’ID della provincia',!!store['save/state']&&store['save/state'].changes.CUB_06.owner==='HTI');
  }
  check('nessuno scorrimento laterale e nessun errore',await ev(()=>document.documentElement.scrollWidth<=window.innerWidth+1)&&errors.length===0,errors);
  await browser.close();
 }
 process.exitCode=summary()?1:0;
})().catch(e=>{console.error(e);process.exit(1)});
