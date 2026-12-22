// Popolazione 1960: la pagina legge i dati dal file src/data/population_1960.json (issue #8).
// Si prova che ogni scheda mostri ciò che dice il file (valore, stato, perimetro, fonte, verifica, avvertenze, altro valore),
// che nessuna scheda mostri «undefined», che i valori non vengano sommati né divisi, e che la pagina resti viva
// anche se il blocco dei dati manca o è rotto (guasti messi apposta). Il file dei dati si legge dal disco, non dalla pagina:
// così le attese non dipendono dal codice che si prova.
const fs = require('fs');
const path = require('path');
const { launch, check, summary, SRC } = require('./harness');
const { leggiDallaPagina } = require('../../scripts/riferimenti-kashmir.js');

const FILE = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'data', 'population_1960.json'), 'utf8'));
const f = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const BLOCCO = /<script type="application\/json" id="population-1960-data">[\s\S]*?<\/script>/;

(async () => {
  const { browser, page, errors } = await launch({ width: 390, height: 844 });
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const card = id => ev(i => {
    window.__t.openProvincePanel(i);
    const g = x => document.getElementById(x);
    return {
      own: g('pp-population').textContent, rowShown: !g('pp-statepop-row').classList.contains('hidden'), label: g('pp-statepop-label').textContent,
      statepop: g('pp-statepop').textContent, note: g('pp-popnote').textContent, all: g('provincePanel').textContent,
      lines: [...g('pp-popnote').children].map(c => c.textContent),
    };
  }, id);
  const L = (c, label) => c.lines.find(t => t.startsWith(label)) || null;
  const idOf = (name, owner) => ev(([n, o]) => Object.keys(window.__t.provinces).find(id => window.__t.provinces[id].name === n && (!o || window.__t.provinces[id].owner === o)), [name, owner]);
  const firstOf = state => ev(s => Object.keys(window.__t.provinces).find(id => window.__t.initialTerritory[id].owner === s), state);
  const rec = id => FILE.records.find(r => r.id === id);

  console.log('— la pagina ha la copia identica del file dei dati');
  check('i dati nella pagina sono quelli del file, parola per parola', (await ev(() => JSON.stringify(window.__t.POP))) === JSON.stringify(FILE));
  const senzaPosto = await ev(file => file.records.filter(r => r.map_id && !(window.__t.countries[r.map_id] || r.map_id === 'PAK_W' || r.map_id === 'PAK_E')).map(r => r.id), FILE);
  check('ogni map_id del file è uno Stato della mappa o un\'ala del Pakistan (nessun record perso in silenzio)', senzaPosto.length === 0, senzaPosto);
  check('la pagina non ha messo da parte nessun record «senza posto»', (await ev(() => window.__t.popUnplaced.map(r => r.id))).length === 0, await ev(() => window.__t.popUnplaced.map(r => r.id)));
  check('la pagina non ha segnalato errori di lettura', (await ev(() => window.__t.getPopLoadError())) === null);
  const flagUsati = [...new Set(FILE.records.flatMap(r => r.flags))];
  const flagSenzaTesto = await ev(l => l.filter(x => !Object.prototype.hasOwnProperty.call(window.__t.POP_FLAG_TEXT, x)), flagUsati);
  check('ogni avvertenza (flag) usata dal file ha una frase per chi legge (' + flagUsati.length + ' codici)', flagSenzaTesto.length === 0, flagSenzaTesto);

  console.log('— per ogni provincia il valore mostrato è quello del file (tutte le schede)');
  const sbagliate = await ev(file => {
    const T = window.__t, bad = [], fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const g = x => document.getElementById(x);
    const byMap = {};
    file.records.forEach(r => { if (r.map_id) (byMap[r.map_id] = byMap[r.map_id] || []).push(r); });
    const howMany = {};
    for (const id in T.provinces) howMany[T.initialTerritory[id].owner] = (howMany[T.initialTerritory[id].owner] || 0) + 1;
    let n = 0;
    for (const id in T.provinces) {
      n++;
      T.openProvincePanel(id);
      const home = T.initialTerritory[id].owner, recs = byMap[home] || [];
      const got = { own: g('pp-population').textContent, shown: !g('pp-statepop-row').classList.contains('hidden'), label: g('pp-statepop-label').textContent, sp: g('pp-statepop').textContent };
      let want;
      if (home === 'PAK') {                 // una divisione del Pakistan mostra il dato della sua ala, preso dal file
        const w = T.provinces[id].popGroup, fileRec = w && byMap[w.map_id] && byMap[w.map_id][0];
        want = fileRec && (w.map_id === 'PAK_W' || w.map_id === 'PAK_E') && JSON.stringify(w) === JSON.stringify(fileRec)
          ? { own: 'da verificare', shown: true, label: "Popolazione dell'ala", sp: fileRec.entity + ': ' + fmt(fileRec.value) }
          : { broken: "una divisione del Pakistan senza il dato (uguale al file) della sua ala" };
      } else if (recs.length === 0) want = { own: 'da verificare', shown: false, label: 'Popolazione dello Stato', sp: '' };
      else if (recs.length > 1) want = { own: 'da verificare', shown: true, label: 'Popolazione dello Stato', sp: recs.map(r => r.entity + ': ' + fmt(r.value)).join(' · ') };
      else if (howMany[home] === 1) want = { own: fmt(recs[0].value), shown: false, label: 'Popolazione dello Stato', sp: '' };
      else want = { own: 'da verificare', shown: true, label: 'Popolazione dello Stato', sp: (home === 'URSS' ? 'RSFSR (repubblica russa)' : T.countries[home].name) + ': ' + fmt(recs[0].value) };
      if (want.broken) { bad.push(id + ': ' + want.broken); continue; }
      if (got.own !== want.own || got.shown !== want.shown || got.label !== want.label || got.sp !== want.sp) bad.push(id + ' ' + JSON.stringify(got) + ' ≠ ' + JSON.stringify(want));
    }
    return { n, bad };
  }, FILE);
  check('tutte le ' + sbagliate.n + ' schede mostrano il valore del file: proprio, dello Stato, dell\'ala o i due dello Yemen', sbagliate.n > 900 && sbagliate.bad.length === 0, sbagliate.bad.slice(0, 4));
  const tutteLeSchede = await ev(() => {
    const T = window.__t, bad = [];
    for (const id in T.provinces) {
      T.openProvincePanel(id);
      const t = document.getElementById('provincePanel').textContent;
      if (/\b(undefined|NaN|null)\b|\[object/.test(t)) bad.push(id);
    }
    return bad;
  });
  check('nessuna scheda mostra «undefined», «null», «NaN» o «[object»', tutteLeSchede.length === 0, tutteLeSchede.slice(0, 5));
  const garanzie = await ev(() => {
    const T = window.__t, c = T.countries;
    return { pakistan: [c.PAK.population, c.PAK.populationRecords.length], yemen: [c.YEM.population, c.YEM.populationRecords.length] };
  });
  check('il Pakistan nel suo insieme non ha un dato: solo le due ali ne hanno uno', garanzie.pakistan[0] === null && garanzie.pakistan[1] === 0, garanzie.pakistan);
  check('lo Yemen non ha un valore unico (due record, mai sommati)', garanzie.yemen[0] === null && garanzie.yemen[1] === 2, garanzie.yemen);
  const wingCheck = await ev(() => {
    const T = window.__t, ids = Object.keys(T.provinces).filter(i => T.initialTerritory[i].owner === 'PAK');
    return { n: ids.length, w: ids.filter(i => T.provinces[i].popGroup && T.provinces[i].popGroup.map_id === 'PAK_W').length, e: ids.filter(i => T.provinces[i].popGroup && T.provinces[i].popGroup.map_id === 'PAK_E').length,
      own: ids.filter(i => T.provinces[i].population != null).length };
  });
  check('le divisioni del Pakistan stanno in una delle due ali, nessuna ha un valore proprio', wingCheck.n > 0 && wingCheck.w + wingCheck.e === wingCheck.n && wingCheck.w > 0 && wingCheck.e > 0 && wingCheck.own === 0, wingCheck);

  console.log('— che cosa dice la scheda: fonte, verifica, status, perimetro, avvertenze, altro valore');
  const lom = await card(await idOf('Lombardia', 'ITA'));
  check('Italia: 50.371.748 da ISTAT', lom.statepop === 'Italia: 50.371.748' && (L(lom, 'Fonte:') || '').startsWith('Fonte: ISTAT'), lom.lines);
  check('Italia: verifica primaria e data esposta', L(lom, 'Verifica:') === 'Verifica: ricontrollato sulla fonte primaria' && L(lom, 'Data del dato:') === 'Data del dato: 31 dicembre 1960', lom.lines);
  check('Italia: lo status manca nel file e la scheda lo dice, senza inventarlo', L(lom, 'Status al 31 dicembre 1960:') === 'Status al 31 dicembre 1960: da verificare (nessuno status nei file forniti)', L(lom, 'Status al 31 dicembre 1960:'));
  check('Italia: Trieste compresa, senza alternative', (L(lom, 'Perimetro:') || '').includes('Trieste compresa') && !L(lom, 'Altro valore:'), lom.lines);
  check('l\'avvertenza generale viene da meta.global_warning, una sola volta', L(lom, 'Avvertenza generale:') === 'Avvertenza generale: ' + FILE.meta.global_warning && lom.lines.filter(t => t.startsWith('Avvertenza generale:')).length === 1, L(lom, 'Avvertenza generale:'));
  check('l\'avvertenza generale non è ripetuta nei record del file', FILE.records.every(r => !JSON.stringify(r).includes(FILE.meta.global_warning.slice(0, 40))));
  const frg = await card(await firstOf('FRG'));
  check('Germania Ovest: valore 1960 e Berlino Ovest nel perimetro statistico', frg.statepop.endsWith('55.958.321') && L(frg, 'Perimetro:').includes('Berlino Ovest') && L(frg, 'Fonte:').includes('Destatis'), frg.lines);
  const jor = await card(await firstOf('JOR'));
  check('Giordania: perimetro «da verificare» e avvertenza', (L(jor, 'Perimetro:') || '').includes('Da verificare (inclusione della Cisgiordania)') && (L(jor, 'Avvertenze:') || '').includes('perimetro da verificare'), jor.lines);
  const mys = await card(await firstOf('MYS'));
  check('Malaysia: doppio conteggio con Singapore segnalato', (L(mys, 'Avvertenze:') || '').includes('possibile doppio conteggio con Singapore') && (L(mys, 'Perimetro:') || '').includes('Malaya sola'), mys.lines);
  const cyp = await card(await firstOf('CYP'));
  check('Cipro: 573.000 come valore, 580.000 come «Altro valore» con la sua fonte e la sua nota', cyp.statepop === 'Cipro: 573.000' && (L(cyp, 'Altro valore:') || '').startsWith('Altro valore: 580.000 (fonte: ONU retrospettiva tramite JetPunk') && (L(cyp, 'Altro valore:') || '').includes('Primo CSV: incluso per convenzione politica'), cyp.lines);
  check('Cipro: i due valori discordanti sono segnalati e lo status è quello del 31 dicembre 1960', (L(cyp, 'Avvertenze:') || '').includes('valori diversi') && (L(cyp, 'Status al 31 dicembre 1960:') || '').startsWith('Status al 31 dicembre 1960: Stato sovrano (controllato online'), cyp.lines);
  const altCyp = cyp.lines.filter(t => t.startsWith('Altro valore:'));
  check('Cipro: i due totali del censimento dell\u201911 dicembre 1960 (573.566 e 574.013) sono «Altro valore» con fonte e nota; il valore di partenza non cambia e non è dichiarato verificato', altCyp.length === 3 && altCyp[1].startsWith('Altro valore: 573.566 (fonte: Library of Congress') && altCyp[1].includes('11 dicembre 1960') && altCyp[2].startsWith('Altro valore: 574.013 (fonte: CIA') && (L(cyp, 'Verifica:') || '').startsWith('Verifica: non ricontrollato') && !L(cyp, 'Data del dato:'), altCyp);
  const isr = await card(await firstOf('ISR'));
  check('Israele: 2.150.400 al 31 dicembre 1960, ricontrollato su una fonte d\u2019epoca (Banca d\u2019Israele, dati del CBS)', isr.own === '2.150.400' && L(isr, 'Verifica:') === 'Verifica: ricontrollato sulla fonte primaria' && L(isr, 'Data del dato:') === 'Data del dato: 31 dicembre 1960' && (L(isr, 'Fonte:') || '').startsWith('Fonte: Bank of Israel, Annual Report 1961'), isr.lines);
  check('Israele: perimetro senza Cisgiordania, Gerusalemme Est e Gaza; 2.117.000 è la media del 1960; il valore del secondo CSV (2.114.000) resta solo nella nota', (L(isr, 'Perimetro:') || '').includes('senza Cisgiordania, Gerusalemme Est e Gaza') && (L(isr, 'Altro valore:') || '').startsWith('Altro valore: 2.117.000') && (L(isr, 'Altro valore:') || '').includes('media del 1960') && (L(isr, 'Nota:') || '').includes('Il secondo CSV dava 2.114.000') && isr.own !== '2.114.000', isr.lines);
  const kwt = await card('KWT_MAIN');
  check('Kuwait: protettorato britannico, controllato online il 26 ottobre 2026 su fonti secondarie', L(kwt, 'Status al 31 dicembre 1960:') === 'Status al 31 dicembre 1960: Protettorato britannico (indipendente dal 19 giugno 1961) (controllato online su fonti secondarie il 26 ottobre 2026)', L(kwt, 'Status al 31 dicembre 1960:'));
  check('Kuwait: l\'avvertenza dice che lo status del file è stato corretto', (L(kwt, 'Avvertenze:') || '').includes('lo status del file era sbagliato per il 31 dicembre 1960 ed è stato corretto'), L(kwt, 'Avvertenze:'));
  check('secondo file: la fonte è quella del registro («nessuna colonna fonte fornita»), mai «undefined»', (L(kwt, 'Fonte:') || '') === 'Fonte: ' + FILE.meta.sources.FILE_B_UNSPECIFIED && !kwt.note.includes('undefined'), L(kwt, 'Fonte:'));
  check('Kuwait: 321.000 resta il valore di partenza; il censimento del maggio 1961 (321.621) è «Altro valore» e dice di non essere il valore al 31 dicembre 1960', kwt.own === '321.000' && (L(kwt, 'Altro valore:') || '').startsWith('Altro valore: 321.621 (fonte: Central Statistical Bureau del Kuwait') && (L(kwt, 'Altro valore:') || '').includes('non è il valore al 31 dicembre 1960') && (L(kwt, 'Avvertenze:') || '').includes('cifra arrotondata') && (L(kwt, 'Verifica:') || '').startsWith('Verifica: non ricontrollato'), kwt.lines);
  const lbn = await card(await firstOf('LBN'));
  check('Libano: nessun censimento dal 1932: avvertenza «solo stime», tre cifre con la loro natura, 1.900.000 resta il valore di partenza non verificato', lbn.own === '1.900.000' && (L(lbn, 'Avvertenze:') || '').includes('nessun censimento: solo stime') && lbn.lines.filter(t => t.startsWith('Altro valore:')).length === 2 && lbn.all.includes('1.411.416') && lbn.all.includes('1.794.406') && lbn.all.includes('Ricostruzione moderna') && (L(lbn, 'Verifica:') || '').startsWith('Verifica: non ricontrollato'), lbn.lines);
  check('Giordania: la nota dice che il censimento del 18 novembre 1961 comprese la Cisgiordania e che 933.000 non è riconducibile a una fonte', jor.statepop === 'Giordania: 933.000' && (L(jor, 'Nota:') || '').includes('18 novembre 1961') && (L(jor, 'Nota:') || '').includes('non è riconducibile'), jor.lines);
  const chn = await card(await firstOf('CHN'));
  check('Cina: status del file, non ricontrollato su una fonte (la scheda non finge un controllo)', L(chn, 'Status al 31 dicembre 1960:') === 'Status al 31 dicembre 1960: Stato sovrano (come nel file fornito, non ricontrollato)', L(chn, 'Status al 31 dicembre 1960:'));
  const bth = await card(await firstOf('BTN'));
  check('Bhutan: status precisato (trattato del 1949) con la sua avvertenza', (L(bth, 'Status al 31 dicembre 1960:') || '').includes("Stato sovrano, con la politica estera guidata dall'India (trattato del 1949)") && (L(bth, 'Avvertenze:') || '').includes('è stato precisato'), bth.lines);
  const pakW = await card(await idOf('Bahawalpur', 'PAK'));
  check('ala occidentale: «Pakistan occidentale: 45.928.000» (non «Pakistan»: è solo l\'ala)', pakW.label === "Popolazione dell'ala" && pakW.statepop === 'Pakistan occidentale: 45.928.000' && pakW.own === 'da verificare', [pakW.label, pakW.statepop]);
  check('ala occidentale: perimetro «Solo ala occidentale», dato dell\'intera ala, etichetta corretta', L(pakW, 'Perimetro:') === 'Perimetro: Solo ala occidentale' && pakW.lines.some(t => t.startsWith("Dato dell'intera ala")) && (L(pakW, 'Avvertenze:') || '').includes("l'etichetta del file era imprecisa") && (L(pakW, 'Avvertenze:') || '').includes('solo una parte dello Stato'), pakW.lines);
  const pakE = await card(await idOf('Chittagong', 'PAK'));
  check('ala orientale: «Pakistan orientale (futuro Bangladesh): 50.980.000»', pakE.statepop === 'Pakistan orientale (futuro Bangladesh): 50.980.000', pakE.statepop);
  check('ala orientale: perimetro «Solo ala orientale» e status «non Stato sovrano»', L(pakE, 'Perimetro:') === 'Perimetro: Solo ala orientale' && (L(pakE, 'Status al 31 dicembre 1960:') || '').includes('Pakistan Orientale (non Stato sovrano)'), pakE.lines);
  const yem = await card('YEM_MAIN');
  check('Yemen: due gruppi di righe, uno per record, ciascuno con perimetro e status propri', yem.lines.filter(t => t === 'Yemen').length === 1 && yem.lines.includes('Yemen del Sud (Aden e protettorati)') && yem.lines.includes('Perimetro: Yemen settentrionale') && yem.lines.includes('Perimetro: Yemen meridionale'), yem.lines);
  check('Yemen: l\'avvertenza dice che i valori non si sommano; la somma non compare', yem.lines.filter(t => t.includes('i valori si mostrano, non si sommano')).length === 2 && !yem.all.includes('6.168.000'), yem.lines.filter(t => t.startsWith('Avvertenze:')));
  const mapOwnership = () => ev(() => Object.entries(window.__t.provinces).map(([id,p]) => [id,p.owner,p.controller]));
  const beforeOverlay = await mapOwnership();
  const layer = page.locator('#historical1960Layer');
  check('il livello storico è facoltativo e chiuso all’avvio', !(await layer.isVisible()));
  await page.locator('#historical1960Help summary').click();
  await page.locator('#historical1960Toggle').check();
  check('la mappa mostra il tratto verificato dello Yemen e le due ali del Pakistan', (await layer.isVisible()) && (await layer.locator('polyline[clip-path]').count()) === 1 && (await layer.locator('text').allTextContents()).join('|') === 'Regno dello Yemen|Aden e protettorati|Pakistan occidentale|Pakistan orientale');
  check('il livello non cambia province, proprietari o controllori', JSON.stringify(await mapOwnership()) === JSON.stringify(beforeOverlay) && (await layer.evaluate(n => getComputedStyle(n).pointerEvents)) === 'none');
  await page.locator('#historical1960Toggle').uncheck();
  check('il livello torna nascosto senza alterare la mappa', !(await layer.isVisible()) && JSON.stringify(await mapOwnership()) === JSON.stringify(beforeOverlay));
  // Il livello a righe del Pakistan: due contorni (Azad Kashmir, Gilgit-Baltistan) ricavati da Natural Earth, ritagliati sull'ala occidentale
  console.log('— livello storico: aree del Kashmir escluse dal censimento del 1961');
  const MAPSEL = 'svg[aria-label^="Mappa interattiva"]';
  const poligoni = layer.locator('polygon.historical-1960-excluded');
  const struttura = await ev(() => {
    const Lr = document.getElementById('historical1960Layer');
    const clip = Lr.querySelector('clipPath#historicalPakWestClip');
    const pol = [...Lr.querySelectorAll('polygon.historical-1960-excluded')];
    const ovest = window.__t.REGION_UNITS.filter(u => u[2] === 'PAK' && u[5] <= 14).map(u => u[0]);
    return {
      pattern: !!Lr.querySelector('pattern#historicalHatch'), clip: !!clip,
      sottotracciati: clip ? (clip.querySelector('path').getAttribute('d').match(/M/g) || []).length : 0,
      poligoniOvest: ovest.reduce((t, id) => t + (window.MAP_SVG.provincePolys[id] || []).length, 0),
      unita: pol.map(n => n.dataset.unit), fill: pol.map(n => n.getAttribute('fill')), gruppo: pol.map(n => n.parentNode.getAttribute('clip-path')),
      polilinee: Lr.querySelectorAll('polyline').length,
    };
  });
  check('Pakistan: due contorni a righe (Azad Kashmir, Gilgit-Baltistan) col motivo del livello, ritagliati sulle celle dell\u2019ala occidentale', struttura.pattern && struttura.clip && struttura.sottotracciati > 0 && struttura.sottotracciati === struttura.poligoniOvest && JSON.stringify(struttura.unita) === JSON.stringify(['azad-kashmir', 'gilgit-baltistan']) && struttura.fill.every(f => f === 'url(#historicalHatch)') && struttura.gruppo.every(g => g === 'url(#historicalPakWestClip)'), struttura);
  check('lo Yemen resta il solo tratto documentato: una sola polilinea nel livello', struttura.polilinee === 1, struttura.polilinee);
  const attesi = leggiDallaPagina(fs.readFileSync(SRC, 'utf8'));
  const puntiAttesi = await ev(a => a.map(u => u.anello.map(([lon, lat]) => { const p = window.__t.geoToMap(lat, lon); return p.x.toFixed(2) + ',' + p.y.toFixed(2); }).join(' ')), attesi);
  check('i punti disegnati sono i contorni scritti nella pagina portati nelle coordinate della mappa (nessuna linea a mano)', JSON.stringify(await poligoni.evaluateAll(l => l.map(n => n.getAttribute('points')))) === JSON.stringify(puntiAttesi));
  // vista sul Kashmir, animazioni spente: si confrontano i pixel con il livello spento, acceso e di nuovo spento
  await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });
  const vistaPrima = await ev(() => ({ x: (window.__t.VBW / 2 - window.__t.tx) / window.__t.scale, y: (1029 - window.__t.ty) / window.__t.scale, s: window.__t.scale }));
  await ev(() => { const g = window.__t.geoToMap(34.6, 74.6); window.__t.setView(g.x, g.y, 6); });
  await page.locator(MAPSEL).scrollIntoViewIfNeeded();
  const foto = async () => { await page.waitForTimeout(300); return page.locator(MAPSEL).screenshot(); };
  const prima = await foto();
  await page.locator('#historical1960Toggle').check();
  const acceso = await foto();
  // un punto che sta davvero dentro il contorno di Gilgit-Baltistan (non il centro del rettangolo che lo contiene)
  const colpo = await ev(() => {
    const pol = document.querySelector('#historical1960Layer polygon[data-unit="gilgit-baltistan"]');
    const m = pol.ownerSVGElement.getBoundingClientRect(), inversa = pol.getScreenCTM().inverse(), bb = pol.getBoundingClientRect();
    for (let i = 1; i < 24; i++) for (let j = 1; j < 24; j++) {
      const cx = bb.left + bb.width * i / 24, cy = bb.top + bb.height * j / 24;
      if (cx <= m.left || cx >= m.right || cy <= m.top || cy >= m.bottom) continue;
      if (!pol.isPointInFill(new DOMPoint(cx, cy).matrixTransform(inversa))) continue;
      const hit = document.elementFromPoint(cx, cy);
      return { trovato: true, classe: hit ? String(hit.getAttribute('class')) : null, dentroIlLivello: hit ? !!hit.closest('#historical1960Layer') : null };
    }
    return { trovato: false };
  });
  await page.locator('#historical1960Toggle').uncheck();
  const dopo = await foto();
  check('il livello cambia davvero i pixel quando è acceso e li lascia identici quando torna spento', Buffer.compare(prima, acceso) !== 0 && Buffer.compare(prima, dopo) === 0, [prima.length, acceso.length, dopo.length]);
  check('il livello non intercetta i tocchi: dentro i contorni risponde una provincia, non il livello', colpo.trovato && /province-poly/.test(colpo.classe || '') && colpo.dentroIlLivello === false, colpo);
  await ev(v => window.__t.setView(v.x, v.y, v.s), vistaPrima);
  check('le schede spiegano il perimetro schematico, non una nuova sovranità', (L(yem, 'Mappa:') || '').includes('Contorno moderno unico') && (L(pakW,'Mappa:') || '').includes('cessate il fuoco del Kashmir'));
  const ukr = await card('UKR_MAIN');
  const rus = await card(await firstOf('URSS'));
  check('RSFSR: 120.554.000 al 1 gennaio 1961, distinto dal riepilogo unionale', rus.statepop === 'RSFSR (repubblica russa): 120.554.000' && L(rus, 'Data del dato:') === 'Data del dato: 1 gennaio 1961' && (L(rus, 'Totale storico dell’URSS (solo riferimento):') || '').includes('216.151.000'), rus.lines);
  check('Ucraina: stima propria e datata, non il totale russo o unionale', ukr.own === '43.091.000' && !ukr.rowShown && L(ukr, 'Data del dato:') === 'Data del dato: 1 gennaio 1961' && !ukr.all.includes('120.554.000') && !ukr.all.includes('216.151.000'), ukr.note);
  check('Pakistan: fonti censuarie datate senza sostituzione del dato esistente', (L(pakW,'Altro valore:') || '').includes('42.978.261') && (L(pakE,'Altro valore:') || '').includes('50.853.721') && L(pakW,'Altro valore:').includes('31 gennaio 1961'), [pakW.lines,pakE.lines]);
  check('Pakistan: i valori di partenza (45.928.000 e 50.980.000) restano quelli dei file e le schede dicono di quanto superano il conteggio del censimento (2.949.739 e 126.279), senza spiegazioni inventate', pakW.all.includes('45.928.000') && pakE.all.includes('50.980.000') && (L(pakW, 'Nota:') || '').includes('2.949.739 (6,9%)') && (L(pakW, 'Nota:') || '').includes('la differenza non è spiegata') && (L(pakE, 'Nota:') || '').includes('126.279 (0,25%)') && (L(pakW, 'Verifica:') || '').includes('non ricontrollato') && (L(pakW, 'Avvertenze:') || '').includes('il valore copre solo una parte dello Stato') && (L(pakW, 'Avvertenze:') || '').includes('i file di origine danno valori diversi'), [pakW.lines, pakE.lines]);
  check('Pakistan occidentale: la ricostruzione per confini attuali (42.880.378, 97.883 in meno) è un dato alternativo, con l\u2019avvertenza che la differenza non è spiegata e che il volume I non è stato aperto', (L(pakW, 'Altro valore:') || '').includes('42.880.378') && (L(pakW, 'Altro valore:') || '').includes('97.883 in meno (0,23%)') && (L(pakW, 'Altro valore:') || '').includes('volume I del censimento non è stato aperto'), [pakW.lines]);
  check('Yemen: stime di Colonia e Protettorato distinte, ciascuna con la sua data e il suo territorio (155.000 Colonia 1960; 758.300 solo Protettorato alla fine del 1960; 1.000.000 solo Protettorato, rapporto del 1963, anno non dimostrato)',
    yem.lines.some(t => t.startsWith('Altro valore: 155.000') && t.includes('sola Colonia di Aden per il 1960') && t.includes('138.441') && t.includes('il giorno di riferimento non risulta')) &&
    yem.lines.some(t => t.startsWith('Altro valore: 758.300') && t.includes('alla fine del 1960') && t.includes('Socotra compresa') && t.includes('Esclude la Colonia di Aden') && t.includes('non si somma')) &&
    yem.lines.some(t => t.startsWith('Altro valore: 1.000.000') && t.includes('8 ottobre 1963') && t.includes('senza data di riferimento') && t.includes('non è dimostrato che valga per il 1961 né per il 31 dicembre 1960')), yem.lines);
  check('Yemen: la scheda non mostra nessuna somma fra stime di fonti diverse e dice che il valore di partenza (1.000.000) resta non verificato e arrotondato', !['913.300', '896.741', '1.155.000', '1.758.300'].some(n => yem.all.includes(n)) && yem.lines.some(t => t.startsWith('Nota:') && t.includes('Confronto al 31 dicembre 1960') && t.includes('le cifre non si sommano') && t.includes('1.000.000 resta il valore di partenza, non verificato e arrotondato')), yem.lines);
  check('Yemen: le due fonti nuove (ONU, informazioni per il 1961; rapporto dell\u20198 ottobre 1963) compaiono con il loro indirizzo e dicono che il testo è stato letto da una scansione', yem.all.includes('ST/TRI/B.1962/1') && yem.all.includes('riconoscimento ottico dei caratteri') && yem.all.includes('A/5446/Add.4') && yem.all.includes('https://digitallibrary.un.org/record/1312422/files/ST_TRI_B.1962_1-EN.pdf') && yem.all.includes('https://digitallibrary.un.org/record/846444/files/A_5446_Add.4-EN.pdf'), yem.lines);
  check('Pakistan occidentale: il perimetro del censimento (Jammu e Kashmir, Gilgit e Baltistan, Junagadh e Manavadar) è nel dato alternativo con la fonte; la scheda rimanda al livello a righe', ['Gilgit e Baltistan', 'Junagadh e Manavadar', 'Krotki'].every(x => (L(pakW, 'Altro valore:') || '').includes(x)) && (L(pakW, 'Mappa:') || '').includes('segna a righe'), [pakW.lines]);
  check('Yemen del Sud: la stima della Federazione (375.000, 10 maggio 1960) è parziale e la nota dice che la frontiera non fu demarcata per intero (trattato del 1934, accordo del 1951 non attuato, rivendicazione su Aden)', yem.lines.some(t => t.startsWith('Altro valore: 375.000') && t.includes('Federazione degli Emirati Arabi del Sud') && t.includes('Perimetro parziale')) && yem.lines.some(t => t.includes('non fu demarcata per intero') && t.includes('trattato del 1934') && t.includes('rivendicava la sovranità su Aden (27 novembre 1957)')), yem.lines);
  const senzaDati = await ev(() => {
    const T = window.__t, ids = T.POP.records.filter(r => r.map_id).map(r => r.map_id), sov = T.POP_SOVIET_STATES;
    return Object.keys(T.countries).find(c => !ids.includes(c) && !sov.includes(c) && c !== 'PAK');
  });
  if (senzaDati) {
    const nd = await card(await firstOf(senzaDati));
    check('uno Stato senza record (' + senzaDati + '): «Nessun dato nei file forniti.»', nd.own === 'da verificare' && !nd.rowShown && nd.note === 'Nessun dato nei file forniti.', nd.note);
  } else check('(nessuno Stato della mappa è privo di record: controllo non necessario)', true);

  console.log('— le fonti dello status: a portata di dito, chiuse all\'inizio, collegamenti sicuri');
  await card('KWT_MAIN');
  const fonti = await ev(() => {
    const d = document.querySelector('#pp-popnote details');
    if (!d) return null;
    const links = [...d.querySelectorAll('a')];
    return { open: d.open, summary: d.querySelector('summary').textContent, n: links.length, hrefs: links.map(a => a.href), targets: links.map(a => a.target + '|' + a.rel), names: links.map(a => a.textContent), items: d.querySelectorAll('li').length };
  });
  const attese = rec('kwt').status_sources;
  check('Kuwait: «Fonte/Fonti dello status» c\'è, ed è chiusa finché non la si apre', !!fonti && fonti.open === false && /^Fonti? dello status/.test(fonti.summary), fonti);
  check('un collegamento per ogni fonte dello status del record (' + attese.length + '), tutti https', !!fonti && fonti.n === attese.length && fonti.items === attese.length && fonti.hrefs.every(h => h.startsWith('https://')), fonti);
  check('i collegamenti si aprono in un\'altra scheda senza passare il controllo alla pagina (noopener)', !!fonti && fonti.targets.every(t => t.startsWith('_blank|') && /noopener/.test(t)), fonti && fonti.targets);
  check('ogni collegamento ha un nome che si capisce (non l\'indirizzo nudo)', !!fonti && fonti.names.every(n => n.length > 8 && !n.startsWith('http')), fonti && fonti.names);
  check('le fonti dello status sono quelle scritte nel file, con i loro indirizzi', !!fonti && attese.every(id => fonti.hrefs.includes(FILE.meta.status_sources[id].match(/https:\/\/\S+/)[0])), { attese, hrefs: fonti && fonti.hrefs });
  await page.focus('#pp-popnote summary');
  await page.keyboard.press('Enter');
  const k1 = await ev(() => document.querySelector('#pp-popnote details').open);
  await page.keyboard.press('Tab');
  const k2 = await ev(() => document.activeElement.tagName + ':' + document.activeElement.closest('#pp-popnote').id);
  await page.focus('#pp-popnote summary');
  await page.keyboard.press('Space');
  const k3 = await ev(() => document.querySelector('#pp-popnote details').open);
  check('da tastiera: Invio apre le fonti dello status, Tab porta al primo collegamento, Spazio le richiude', k1 === true && k2 === 'A:pp-popnote' && k3 === false, [k1, k2, k3]);
  await page.evaluate(() => { document.querySelector('#pp-popnote details').open = true; });
  const dim = await ev(() => [...document.querySelectorAll('#pp-popnote a, #pp-popnote summary')].map(e => { const r = e.getBoundingClientRect(); return Math.round(r.width) + '×' + Math.round(r.height); }));
  const troppoPiccoli = await ev(() => [...document.querySelectorAll('#pp-popnote a, #pp-popnote summary')].filter(e => { const r = e.getBoundingClientRect(); return r.width < 23.5 || r.height < 23.5; }).length);
  check('aperte, i collegamenti e il titolo sono grandi almeno 24 × 24 px', dim.length >= 3 && troppoPiccoli === 0, dim);
  const sbordo = await ev(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check('su un telefono (390 px) la scheda più lunga non fa scorrere la pagina di lato', sbordo <= 0, sbordo);
  const carte = [];
  for (const id of ['YEM_MAIN', await firstOf('JOR'), await firstOf('MYS'), await firstOf('CYP'), 'KWT_MAIN']) {
    await card(id);
    await page.evaluate(() => document.querySelectorAll('#pp-popnote details').forEach(d => { d.open = true; }));
    carte.push(await ev(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
  }
  check('stesso controllo con Yemen, Giordania, Malaysia, Cipro e Kuwait (tutto aperto)', carte.every(x => x <= 0), carte);

  console.log('— contrasto delle righe della scheda (tema chiaro e scuro)');
  const contrasto = () => ev(() => {
    const lum = c => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const bg = getComputedStyle(document.getElementById('provincePanel')).backgroundColor;
    const out = {};
    for (const [k, sel] of [['testo', '#pp-popnote > div'], ['grassetto', '#pp-popnote b'], ['collegamento', '#pp-popnote a'], ['titolo', '#pp-popnote summary']]) {
      const e = document.querySelector(sel); out[k] = e ? Math.round(ratio(getComputedStyle(e).color, bg) * 10) / 10 : null;
    }
    return out;
  });
  const chiaro = await contrasto();
  check('tema chiaro: tutte le righe e i collegamenti hanno almeno 4,5 : 1', Object.values(chiaro).every(v => v !== null && v >= 4.5), chiaro);
  await page.emulateMedia({ colorScheme: 'dark' });
  const scuro = await contrasto();
  check('tema scuro: tutte le righe e i collegamenti hanno almeno 4,5 : 1', Object.values(scuro).every(v => v !== null && v >= 4.5), scuro);
  await page.emulateMedia({ colorScheme: 'light' });

  console.log('— guasti messi apposta nei dati (la scheda non mente e non si rompe)');
  const guasto = async (id, cambia) => {
    await ev(([i, c]) => { const r = window.__t.POP.records.find(x => x.id === i); r.__salva = JSON.stringify(r); new Function('r', c)(r); }, [id, cambia]);
    const c = await card(await firstOf('ITA'));
    await ev(i => { const r = window.__t.POP.records.find(x => x.id === i); const s = JSON.parse(r.__salva); for (const k of Object.keys(r)) delete r[k]; Object.assign(r, s); }, id);
    return c;
  };
  const g1 = await guasto('ita', 'r.verified = true');
  check('verified = true: «ricontrollato sulla fonte primaria»', L(g1, 'Verifica:') === 'Verifica: ricontrollato sulla fonte primaria', L(g1, 'Verifica:'));
  const g2 = await guasto('ita', "r.source_id = 'FONTE_NON_REGISTRATA'");
  check('fonte non registrata: si legge il codice, non «undefined»', L(g2, 'Fonte:') === 'Fonte: FONTE_NON_REGISTRATA' && !g2.note.includes('undefined'), L(g2, 'Fonte:'));
  const g3 = await guasto('ita', 'r.source_id = null');
  check('fonte assente: «non indicata»', L(g3, 'Fonte:') === 'Fonte: non indicata', L(g3, 'Fonte:'));
  const g4 = await guasto('ita', "r.flags = ['flag_mai_visto', 'constructor', 'serie_diversa']");
  check('avvertenza sconosciuta o con il nome di un attributo di JavaScript: si legge il codice, le note note hanno la frase', (L(g4, 'Avvertenze:') || '') === 'Avvertenze: flag_mai_visto; constructor; serie statistica diversa dalle altre: non confrontarla né sommarla senza verificare il perimetro', L(g4, 'Avvertenze:'));
  const g5 = await guasto('ita', "r.alternative_values = [{ value: 49000000, source_id: 'X' }, { value: 51000000, source_id: 'MADDISON', note: 'prova' }]");
  check('due valori alternativi: due righe «Altro valore», anche senza nota e con fonte non registrata', g5.lines.filter(t => t.startsWith('Altro valore:')).length === 2 && g5.lines.includes('Altro valore: 49.000.000 (fonte: X)'), g5.lines.filter(t => t.startsWith('Altro valore:')));
  const g6 = await guasto('ita', 'r.status_1960_12_31 = "Stato prova"; r.status_sources = ["UN_MEMBERS", "NON_REGISTRATA"]');
  check('status con una fonte non registrata: la scheda regge e non scrive «undefined»', (L(g6, 'Status al 31 dicembre 1960:') || '').startsWith('Status al 31 dicembre 1960: Stato prova (controllato online') && !g6.all.includes('undefined'), L(g6, 'Status al 31 dicembre 1960:'));
  const g7 = await guasto('ita', 'r.value = "molti"');
  check('un valore che non è un numero: «da verificare», non «NaN»', g7.statepop === 'Italia: da verificare' && !g7.all.includes('NaN'), g7.statepop);
  check('i guasti non lasciano tracce: la scheda torna come prima', JSON.stringify((await card(await idOf('Lombardia', 'ITA'))).lines) === JSON.stringify(lom.lines));
  check('formattazione dei numeri: 1.000, 573.000, 667.070.000; non numeri → «da verificare»', await ev(() => { const f = window.__t.fmtPop; return f(1000) === '1.000' && f(573000) === '573.000' && f(667070000) === '667.070.000' && f(undefined) === 'da verificare' && f(NaN) === 'da verificare' && f('x') === 'da verificare' && f(null) === 'da verificare'; }));

  check('nessun errore della pagina (prove con la pagina intera)', errors.length === 0, errors);
  await browser.close();

  console.log('— guasti messi apposta nella pagina: blocco dei dati assente, rotto, senza «records»');
  const varianti = [
    ['senza il blocco dei dati', h => h.replace(BLOCCO, ''), 'nella pagina manca il blocco dei dati'],
    ['con un blocco che non è JSON', h => h.replace(BLOCCO, '<script type="application/json" id="population-1960-data">{ rotto</script>'), 'JSON'],
    ['con un blocco senza «records»', h => h.replace(BLOCCO, '<script type="application/json" id="population-1960-data">{"meta":{},"records":5}</script>'), "manca l'elenco «records»"],
  ];
  for (const [nome, transform, atteso] of varianti) {
    const v = await launch({ width: 390, height: 844, transform });
    const ok = await v.page.evaluate(() => typeof window.__t.selectProvince === 'function' && Object.keys(window.__t.provinces).length > 900);
    const c = await v.page.evaluate(() => { window.__t.openProvincePanel('KWT_MAIN'); const g = x => document.getElementById(x); return { own: g('pp-population').textContent, row: !g('pp-statepop-row').classList.contains('hidden'), note: g('pp-popnote').textContent, all: g('provincePanel').textContent }; });
    const err = await v.page.evaluate(() => window.__t.getPopLoadError());
    check(nome + ': la pagina si apre e la mappa funziona', ok);
    check(nome + ': la scheda lo dice («I dati di popolazione non sono stati letti») e non inventa valori', c.own === 'da verificare' && !c.row && c.note.startsWith('I dati di popolazione non sono stati letti (') && c.note.includes(atteso) && !c.all.includes('undefined'), c);
    check(nome + ': l\'unico errore è il messaggio nella console, non un\'eccezione', v.errors.length === 1 && v.errors[0].startsWith('console.error: Dati di popolazione non letti'), v.errors);
    check(nome + ': la pagina ricorda il motivo', typeof err === 'string' && err.includes(atteso), err);
    await v.browser.close();
  }

  console.log('— un record del file che punta a un luogo che non c\'è sulla mappa non viene perso in silenzio');
  const orfano = '{"id": "zzz", "entity": "Luogo inventato", "map_id": "ZZZ", "value": 1000, "status_1960_12_31": null, "source_id": "MADDISON", "verified": false, "flags": [], "alternative_values": []},';
  const vo = await launch({ width: 390, height: 844, transform: h => h.replace(BLOCCO, m => m.replace(/("records":\s*\[)/, '$1\n' + orfano)) });
  const po = await vo.page.evaluate(() => ({ unplaced: window.__t.popUnplaced.map(r => r.id), err: window.__t.getPopLoadError(), n: window.__t.POP.records.length }));
  check('il record «zzz» è tra quelli senza posto e la pagina si apre lo stesso', po.err === null && po.unplaced.length === 1 && po.unplaced[0] === 'zzz' && po.n === FILE.records.length + 1, po);
  check('la pagina lo segnala nella console (avviso, non errore)', vo.errors.length === 0, vo.errors);
  await vo.browser.close();

  process.exit(summary() ? 1 : 0);
})();
