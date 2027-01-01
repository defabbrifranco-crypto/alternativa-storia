const {launch,check,summary,playTurn}=require('./harness');
const NA=['USA','CAN','MEX','BMU','SPM'];
(async()=>{
 for(const [width,height,mobile] of [[1100,840,false],[360,780,true]]){
  const {browser,page,errors,store}=await launch({width,height,mobile});
  const ev=(fn,a)=>page.evaluate(fn,a);
  console.log('— '+width+' px');
  check('5 Stati e territori con 97 unità (Hawaii comprese), più la Groenlandia della Danimarca',await ev(na=>{const t=window.__t,own=Object.keys(t.provinces).filter(id=>na.includes(t.provinces[id].owner));return na.every(c=>t.countries[c])&&own.length===97&&!t.countries.HAW&&t.provinces.HAW_MAIN.owner==='USA'&&t.provinces.DNK_23.owner==='DNK'&&[...own,'DNK_23'].every(id=>document.querySelector('[data-id="'+id+'"]'))},NA));
  check('i pulsanti stanno dentro la mappa, anche stretta',await ev(()=>{const m=document.getElementById('euroSvg').getBoundingClientRect();return [...document.querySelectorAll('.map-controls button')].every(b=>{const r=b.getBoundingClientRect();return r.width>=24&&r.height>=24&&r.left>=m.left-1&&r.right<=m.right+1&&r.top>=m.top-1&&r.bottom<=m.bottom+1})}));
  check('i due gruppi di pulsanti non si sovrappongono',await ev(()=>{const b=[...document.querySelectorAll('.map-controls button')].map(x=>x.getBoundingClientRect());return b.every((a,i)=>b.every((c,j)=>i===j||a.right<=c.left+.5||c.right<=a.left+.5||a.bottom<=c.top+.5||c.bottom<=a.top+.5))}));
  await page.click('#northAmericaBtn');
  await page.waitForTimeout(250);
  const view=await ev(na=>{const t=window.__t,svg=document.getElementById('euroSvg'),m=svg.getBoundingClientRect(),ctm=document.getElementById('mapLayer').getScreenCTM();
   const ids=Object.keys(t.provinces).filter(id=>na.includes(t.provinces[id].owner));
   const outside=ids.filter(id=>{const a=t.anchorOf(id),q=new DOMPoint(a.x,a.y).matrixTransform(ctm);return q.x<m.left||q.x>m.right||q.y<m.top||q.y>m.bottom});
   const r=ids.flatMap(id=>[...document.querySelectorAll('[data-id="'+id+'"]')]).map(e=>e.getBoundingClientRect());
   // Punti campione sotto ogni pulsante: nessun territorio del Nord America deve finirci sotto.
   const inv=ctm.inverse(),under=[];
   for(const b of document.querySelectorAll('.map-controls button')){const k=b.getBoundingClientRect();
    for(let i=1;i<6;i++)for(let j=1;j<6;j++){const p=new DOMPoint(k.left+k.width*i/6,k.top+k.height*j/6).matrixTransform(inv),h=t.provinceAt(p.x,p.y);if(h&&na.includes(t.provinces[h].owner))under.push(b.id+':'+h)}}
   return {scale:t.scale,outside,wide:(Math.max(...r.map(x=>x.right))-Math.min(...r.map(x=>x.left)))/m.width,under:[...new Set(under)]}},NA);
  check('«NA» porta la vista sul Nord America, tutto dentro la mappa',view.scale>2&&view.outside.length===0&&view.wide>.75,view);
  check('i pulsanti non coprono il Nord America, o solo un margine dell’Artico',view.under.every(x=>/^worldBtn:CAN_/.test(x)),view.under);
  for(const id of ['USA_01','USA_02','HAW_MAIN','USA_13','USA_42','USA_44','CAN_01','CAN_03','CAN_11','CAN_12','MEX_09','MEX_23','MEX_29','BMU_MAIN','SPM_MAIN','DNK_23']){
   const hit=await ev(i=>{const t=window.__t,a=t.anchorOf(i);return t.provinceAt(a.x,a.y)},id);
   check('tocco sul nome di '+id,hit===id,hit);
  }
  await ev(()=>window.__t.selectProvince('USA_47'));
  check('scheda della Virginia: Stati Uniti, suddivisione al 1960',await ev(()=>document.getElementById('pp-owner').textContent.includes('Stati Uniti')&&document.getElementById('pp-detbody').textContent.includes('Suddivisione al 31 dicembre 1960')));
  await ev(()=>window.__t.selectProvince('HAW_MAIN'));
  check('scheda delle Hawaii: Stato degli Stati Uniti dal 1959',await ev(()=>document.getElementById('pp-owner').textContent.includes('Stati Uniti')&&document.getElementById('pp-detbody').textContent.includes('21 agosto 1959')));
  await ev(()=>window.__t.selectProvince('BMU_MAIN'));
  check('Bermuda: amministrata dal Regno Unito, capoluogo Hamilton',await ev(()=>document.getElementById('pp-statenote').textContent.includes('Regno Unito')&&document.getElementById('pp-capital').textContent.includes('Hamilton')));
  await ev(()=>window.__t.selectProvince('SPM_MAIN'));
  check('Saint-Pierre e Miquelon: amministrati dalla Francia',await ev(()=>document.getElementById('pp-statenote').textContent.includes('Francia')));
  await ev(()=>window.__t.selectProvince('DNK_23'));
  check('Groenlandia: della Danimarca, popolazione non compresa in quella danese',await ev(()=>document.getElementById('pp-owner').textContent.includes('Danimarca')&&document.getElementById('pp-detbody').textContent.includes('non comprende la Groenlandia')));
  if(!mobile){
   check('ricerca: Hawaii compare una volta, la Groenlandia si trova',await ev(()=>window.__t.searchTerritories('Hawaii').items.filter(r=>r.name==='Hawaii').length===1&&window.__t.searchTerritories('Groenlandia').items.some(r=>r.id==='DNK_23')));
   const named=await ev(()=>window.__t.relevantProvinces('Il generale Guerrero, la signora Virginia e un carico di Tabasco partono per il Texas').named);
   check('nel contesto: il Texas entra, le parole che sono anche nomi comuni no',named.includes('USA_44')&&!['MEX_12','USA_47','MEX_27'].some(id=>named.includes(id)),named);
   check('«americani», «canadesi» e «messicani» richiamano lo Stato',await ev(()=>{const t=window.__t;return t.mentionedCountries('gli americani').includes('USA')&&t.mentionedCountries('i canadesi').includes('CAN')&&t.mentionedCountries('i messicani').includes('MEX')&&!t.mentionedCountries('i messicani').includes('USA')}));
   // Un salvataggio di prima (le Hawaii erano uno Stato a sé) si carica senza errori: il vecchio proprietario è ignorato.
   check('salvataggio di prima con le Hawaii come Stato: la provincia resta degli Stati Uniti',await ev(()=>{const t=window.__t,p=t.buildSavePayload();p.changes.HAW_MAIN={owner:'HAW',controller:'HAW'};t.applySave(p);return t.provinces.HAW_MAIN.owner==='USA'}));
   await ev(()=>window.__t.startFixedScenarioGame('USA'));
   check('partita come Stati Uniti: 51 unità, alleati dell’Italia',await ev(()=>window.__t.getCountryProvinces('USA').length===51&&window.__t.relGet('USA','ITA')===35));
   check('Canada 12 e Messico 32 unità; il Canada è nella NATO',await ev(()=>window.__t.getCountryProvinces('CAN').length===12&&window.__t.getCountryProvinces('MEX').length===32&&window.__t.relGet('CAN','ITA')===35));
   await playTurn(page,'Proponiamo un accordo commerciale al Messico');
   await page.waitForFunction(()=>window.__t.getState().turn>0);
   check('turno con risposta di prova; il Messico è nel contesto',await ev(()=>window.__prompts.some(p=>p.includes('MEX'))));
   await ev(()=>window.__t.applyTerritoryChanges([{provincia:'USA_44',nuovo_proprietario:'MEX'}]));
   check('passaggio di un solo Stato',await ev(()=>window.__t.provinces.USA_44.owner==='MEX'&&window.__t.getCountryProvinces('MEX').length===33));
   await ev(()=>window.__t.saveGame());
   check('salvataggio con l’ID della provincia',!!store['save/state']&&store['save/state'].changes.USA_44.owner==='MEX');
  }
  check('nessuno scorrimento laterale e nessun errore',await ev(()=>document.documentElement.scrollWidth<=window.innerWidth+1)&&errors.length===0,errors);
  await browser.close();
 }
 process.exitCode=summary()?1:0;
})().catch(e=>{console.error(e);process.exit(1)});
