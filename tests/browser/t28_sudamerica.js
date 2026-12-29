const {launch,check,summary,playTurn}=require('./harness');
(async()=>{
 for(const [width,height,mobile] of [[1100,840,false],[360,780,true]]){
  const {browser,page,errors,store}=await launch({width,height,mobile});
  const ev=(fn,a)=>page.evaluate(fn,a);
  console.log('— '+width+' px');
  check('14 Stati e 219 province del Sud America sulla mappa',await ev(()=>{const t=window.__t,p=Object.values(t.provinces);const sa=['ARG','BOL','BRA','CHL','COL','ECU','PRY','PER','URY','VEN','GUY','SUR','GUF','FLK'];return sa.every(c=>t.countries[c])&&p.filter(x=>sa.includes(x.owner)).length===219&&!!document.querySelector('[data-id="BRA_01"]')}));
  check('i pulsanti stanno dentro la mappa, anche stretta',await ev(()=>{const m=document.getElementById('euroSvg').getBoundingClientRect();return [...document.querySelectorAll('.map-controls button')].every(b=>{const r=b.getBoundingClientRect();return r.width>=24&&r.height>=24&&r.left>=m.left-1&&r.right<=m.right+1&&r.top>=m.top-1&&r.bottom<=m.bottom+1})}));
  check('i due gruppi di pulsanti non si sovrappongono',await ev(()=>{const b=[...document.querySelectorAll('.map-controls button')].map(x=>x.getBoundingClientRect());return b.every((a,i)=>b.every((c,j)=>i===j||a.right<=c.left+.5||c.right<=a.left+.5||a.bottom<=c.top+.5||c.bottom<=a.top+.5))}));
  await page.click('#southAmericaBtn');
  check('«SA» porta la vista sul Sud America',await ev(()=>{const t=window.__t,v=(x)=>(x-t.tx)/t.scale;const left=v(0),right=v(t.VBW);return left<7200&&right>8200&&t.scale>2}));
  for(const id of ['ARG_02','BRA_10','CHL_12','PER_14','VEN_24','ARG_01','PRY_17','PER_24','GUY_MAIN','FLK_MAIN']){
   const hit=await ev(i=>{const t=window.__t,a=t.anchorOf(i);return t.provinceAt(a.x,a.y)},id);
   check('tocco sul nome di '+id,hit===id,hit);
  }
  await ev(()=>window.__t.selectProvince('BRA_19'));
  check('scheda di una provincia: Stato, capoluogo «da verificare», popolazione non inventata',await ev(()=>document.getElementById('pp-owner').textContent.includes('Brasile')&&document.getElementById('pp-detbody').textContent.includes('Suddivisione al 31 dicembre 1960')&&document.getElementById('pp-detbody').textContent.includes('da verificare')&&document.getElementById('pp-population').textContent==='da verificare'&&document.getElementById('pp-statepop').textContent.includes('74.605.000')));
  await ev(()=>window.__t.selectProvince('GUF_MAIN'));
  check('Guyana francese: dipartimento d’oltremare, capitale Caienna',await ev(()=>document.getElementById('pp-statenote').textContent.includes('oltremare')&&document.getElementById('pp-capital').textContent.includes('Caienna')));
  if(!mobile){
   await page.fill('#terrSearch','Guanabara');
   check('ricerca Guanabara',await ev(()=>window.__t.searchTerritories('Guanabara').items.some(r=>r.id==='BRA_20')));
   await ev(()=>window.__t.startFixedScenarioGame('BRA'));
   check('partita come Brasile: 27 unità, alleato dell’Italia',await ev(()=>window.__t.getCountryProvinces('BRA').length===27&&window.__t.relGet('BRA','ITA')===35));
   const named=await ev(()=>window.__t.relevantProvinces('Il Patto Atlantico: la colonia salta, il governo central non e la questione di Mendoza').named);
   check('nel contesto: una provincia nominata entra, le parole comuni italiane no',named.some(id=>id.startsWith('ARG_'))&&!['COL_02','URY_04','ARG_17','PRY_11'].some(id=>named.includes(id)),named);
   await playTurn(page,'Proponiamo un accordo commerciale all’Argentina');
   await page.waitForFunction(()=>window.__t.getState().turn>0);
   check('turno con risposta di prova; l’Argentina è nel contesto',await ev(()=>window.__prompts.some(p=>p.includes('ARG')&&p.includes('Trattato di Rio'))));
   await ev(()=>window.__t.applyTerritoryChanges([{provincia:'ARG_09',nuovo_proprietario:'PRY'}]));
   check('passaggio di una sola provincia',await ev(()=>window.__t.provinces.ARG_09.owner==='PRY'&&window.__t.getCountryProvinces('PRY').length===18));
   await ev(()=>window.__t.saveGame());
   check('salvataggio con l’ID della provincia',!!store['save/state']&&store['save/state'].changes.ARG_09.owner==='PRY');
  }
  check('nessuno scorrimento laterale e nessun errore',await ev(()=>document.documentElement.scrollWidth<=window.innerWidth+1)&&errors.length===0,errors);
  await browser.close();
 }
 process.exitCode=summary()?1:0;
})().catch(e=>{console.error(e);process.exit(1)});
