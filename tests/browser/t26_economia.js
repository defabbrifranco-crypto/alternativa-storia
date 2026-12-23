// Economia, 1862 (prova): il prototipo sperimentale dell'economia, nel browser, con risposte del motore SIMULATE (nessun modello vero).
// I numeri li calcola il motore economico (src/economia/motore.js, provato a parte in tests/economia.test.js); qui si prova ciò che la pagina ne fa:
// 1) la partenza e il riquadro corto (cosa manca, per quanti mesi regge, perché le scorte cambiano; il bilancio completo solo in «Dettagli»);
// 2) il turno: il gioco calcola i mesi, il motore storico li racconta ma non li scrive; il valore «economia» segue l'attività industriale; un turno che fallisce non cambia nulla;
// 3) le tre risposte (accordo, razionamento, investimento) e le offerte: solo codici del catalogo, termini fissi, conferma una volta sola;
// 4) DUE PARTITE DALLO STESSO SALVATAGGIO, accettando o rifiutando lo stesso accordo: dopo sei mesi scorte, attività, tesoro e cose che si possono fare sono diverse;
// 5) salto di sei mesi contro sei avanzamenti di un mese contro quattro settimane, e ricarica a metà prova: stesso risultato;
// 6) il salvataggio: contiene solo codici, stati e mesi; uno manomesso non cambia i numeri; un salvataggio della versione 40 (vero, su copia) si apre con il modulo spento;
// 7) nessun effetto sulle altre partenze: richiesta al motore uguale, parola per parola, a quella della versione 41; 8) aspetto: contrasto, comandi, schermo stretto, annunci.
// I salvataggi originali non si toccano: tutto si fa su copie.
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const { launch, check, summary } = require('./harness');

const ROOT = path.join(__dirname, '..', '..');
const copia = o => JSON.parse(JSON.stringify(o));
const uguali = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const NAZ = 'Regno di Aldoria (nazione di fantasia)', ANNO = '1862';
const RES = ['grano', 'carbone', 'ferro'];
const fix = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests', 'fixtures', 'salvataggi-versioni-precedenti.json'), 'utf8')).salvataggi;

async function apri(opts = {}) {
  const store = opts.store || {};
  const L = await launch(Object.assign({ width: 390, height: 900 }, opts, { store }));
  const page = L.page;
  page.setDefaultTimeout(8000);
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const h = Object.assign({}, L, { store, ev });
  h.risposta = extra => ev(a => window.__queue.push(Object.assign({ evento_titolo: 'Titolo di prova', narrativa: 'Narrativa di prova.', riepilogo_mondo: 'Riepilogo di prova.', nuovo_anno: 'anno di prova',
    stabilita: 50, economia: 50, esercito: 50, prestigio: 50 }, a)), extra || {});
  h.fermo = () => page.waitForFunction(() => !window.__t.getBusy());
  h.avanza = async (salto = '1 mese', extra) => { await h.risposta(extra); await page.selectOption('#jump', salto); await page.click('#advanceBtn'); await h.fermo(); await page.waitForTimeout(40); };
  h.econ = () => ev(() => { const e = window.__t.getEcon(); return e ? JSON.parse(JSON.stringify(e)) : null; });
  h.stat = () => ev(() => JSON.parse(JSON.stringify(window.__t.getState().stats)));
  h.ultimaRichiesta = () => ev(() => window.__prompts[window.__prompts.length - 1]);
  h.avviaEco = async () => {
    await page.click('.preset-btn:has-text("Economia, 1862")');
    await page.click('#startBtn');
    await page.waitForSelector('#ecoPanel:not(.hidden)');
  };
  h.apriScelta = id => page.evaluate(id => { const d = document.getElementById(id); if (d) d.open = true; }, id);
  h.clicca = async (tipo, id) => { await h.apriScelta({ confirm: 'ecoNeg', refuse: 'ecoNeg', ration: 'ecoRat', invest: 'ecoInv' }[tipo]); await page.click(`#ecoPanel button[data-eco="${tipo}"]${id ? `[data-id="${id}"]` : ''}`); };
  h.pannello = () => ev(() => document.getElementById('ecoPanel').innerText);
  h.righe = () => ev(() => ['ecoHead', 'ecoMissing', 'ecoHolds', 'ecoWhy'].map(i => document.getElementById(i).textContent));
  h.salva = async () => { await page.waitForTimeout(200); return copia(store['save/state'] || null); };
  return h;
}

(async () => {
  // =============================================================== 1. la partenza e il riquadro corto
  console.log('— la partenza «Economia, 1862 (prova)» e il riquadro corto');
  const A = await apri();
  const { page, ev } = A;
  check('c\'è il comando «Economia, 1862 (prova)» fra le partenze pronte, dopo le tre di prima', await ev(() => [...document.querySelectorAll('#presets .preset-btn')].map(b => b.textContent)).then(l => l.length === 4 && l[3] === 'Economia, 1862 (prova)'));
  check('prima di avviare la partita il riquadro non c\'è', await ev(() => document.getElementById('ecoPanel').classList.contains('hidden')));
  await page.click('.preset-btn:has-text("Economia, 1862")');
  check('il comando riempie nazione (di fantasia), anno e premessa che dice «illustrativi»', await ev(() => [document.getElementById('nation').value, document.getElementById('startYear').value, document.getElementById('premise').value])
    .then(v => v[0] === NAZ && v[1] === ANNO && /illustrativi/.test(v[2]) && /non storici/.test(v[2])));
  await page.click('#startBtn');
  await page.waitForSelector('#ecoPanel:not(.hidden)');
  let e0 = await A.econ();
  check('la partita ha l\'economia: mese 0, tesoro 400, scorte 150 / 120 / 60, attività 100%', e0 && e0.m === 0 && e0.treasury === 400 && e0.stock.grano === 150 && e0.stock.carbone === 120 && e0.stock.ferro === 60 && e0.activity === 100, e0);
  check('la barra «Economia» della pagina segue l\'attività industriale (100)', (await A.stat()).economia === 100 && await page.textContent('#v-economia') === '100');
  let righe = await A.righe();
  check('in alto: mese, attività, tesoro, razionamento', /^Mese 0 · attività industriale civile 100% · tesoro 400 scudi · razionamento: nessuno$/.test(righe[0]), righe[0]);
  check('all\'inizio non manca nulla, regge tutto, le scorte cambiano di poco (tre righe corte)', righe[1] === 'Non manca nulla: grano, carbone e ferro bastano al ritmo attuale.' && righe[2] === 'Regge: tutto, al ritmo attuale.' && /^Perché le scorte cambiano: grano \+5 al mese; ferro \+5 al mese\.$/.test(righe[3]), righe);
  const forma = await ev(() => {
    const p = document.getElementById('ecoPanel');
    const dets = [...p.querySelectorAll(':scope > details')];
    const fuori = p.cloneNode(true); fuori.querySelectorAll('details > div').forEach(d => d.remove());
    return { sommari: dets.map(d => d.querySelector('summary').textContent), aperti: dets.map(d => d.open), tabelle: p.querySelectorAll('table').length, tabellaInDettagli: !!p.querySelector('#ecoDet table'),
      gist: p.querySelectorAll('.rel-gist').length, testoFuori: fuori.innerText.replace(/\s+/g, ' ').trim().length, titolo: p.querySelector('h3').textContent, righe: p.innerText.split('\n').filter(Boolean).length };
  });
  check('il riquadro è corto: titolo, riga di stato, tre righe, e quattro scatole chiuse (tre risposte e «Dettagli»)', forma.gist === 3 && forma.sommari.length === 4 && forma.aperti.every(a => a === false) && forma.titolo === 'Economia di prova', forma);
  check('i sommari dicono che cosa si può fare (offerte, razionamento, investimento) e l\'ultimo è «Dettagli»', /^Negozia un accordo \(nessuna offerta per ora\)$/.test(forma.sommari[0]) && /^Razionare \(ora: nessuno\)$/.test(forma.sommari[1])
    && /^Investire \(nuova miniera di carbone: 300 scudi\)$/.test(forma.sommari[2]) && forma.sommari[3] === 'Dettagli', forma.sommari);
  check('il bilancio completo (la tabella) c\'è una volta sola e solo dentro «Dettagli»', forma.tabelle === 1 && forma.tabellaInDettagli);
  check('il testo del riquadro chiuso sta in poche righe (meno di 650 caratteri)', forma.testoFuori < 650, forma.testoFuori);
  await page.evaluate(() => { document.getElementById('ecoDet').open = true; });
  const tab = await ev(() => [...document.querySelectorAll('#ecoDet table tbody tr')].map(r => [...r.children].map(c => c.textContent)));
  check('«Dettagli» mostra per ogni risorsa scorta, produzione, importazioni, fabbisogno, saldo e quanto regge', tab.length === 3 && tab[0][0] === 'Grano' && tab[1].join('|') === 'Carbone|120|40|60|100|0|—' && tab[2][2] === '40', tab);
  const accordi0 = await ev(() => [...document.querySelectorAll('#ecoDet .eco-list li')].map(l => l.textContent));
  check('«Dettagli» elenca gli accordi di partenza (Brenna, Marenna, Torvia) in corso', accordi0.length === 3 && accordi0.every(a => /in corso$/.test(a)) && /Ducato di Brenna: carbone 60 al mese, 30 scudi al mese/.test(accordi0[0]), accordi0);
  check('i comandi di scelta non ci sono ancora: nessuna offerta, tre livelli di razionamento, investimento disponibile', await ev(() => [document.querySelectorAll('#ecoNegBody button').length, document.querySelectorAll('#ecoRatBody button').length, document.querySelectorAll('#ecoInvBody button').length].join()) === '0,3,1');
  await page.evaluate(() => { document.getElementById('ecoDet').open = false; });

  // =============================================================== 2. il turno: il gioco calcola, il motore storico racconta
  console.log('— il turno: i mesi li calcola il gioco, la risposta del motore storico non scrive numeri');
  await A.avanza('1 mese', { economia: 5, narrativa: 'Il primo mese passa tranquillo.' });
  let e1 = await A.econ();
  check('dopo un mese l\'economia è al mese 1 (scorte 155 / 120 / 65, tesoro 408) e la barra resta a 100 anche se il motore ha scritto 5', e1.m === 1 && e1.stock.grano === 155 && e1.stock.carbone === 120 && e1.stock.ferro === 65 && e1.treasury === 408 && (await A.stat()).economia === 100, e1);
  const cron1 = await ev(() => [...document.querySelectorAll('#log .entry-eco')].map(n => n.innerText));
  check('la cronaca ha un blocco «Economia» con il mese, l\'attività e le scorte a fine periodo', cron1.length === 1 && /Economia/.test(cron1[0]) && /Mese 1\./.test(cron1[0]) && /Attività industriale civile: 100%\./.test(cron1[0]) && /Scorte a fine periodo: grano 155, carbone 120, ferro 65; tesoro 408 scudi\./.test(cron1[0]), cron1);
  const r1 = await A.ultimaRichiesta();
  check('la richiesta al motore porta il blocco dell\'economia: numeri del gioco, «tu NON cambi questi numeri», il piano del mese e il valore da scrivere', /Economia di prova \(la calcola il gioco/.test(r1) && /tu NON cambi questi numeri/.test(r1) && /mese 1: attività 100%/.test(r1) && /scrivi 100\./.test(r1));
  check('la richiesta elenca le offerte che la storia può proporre, solo per codice e con termini fissi, e il campo «accordi_proposti»', /Accordi che puoi proporre, con questi termini fissi/.test(r1) && /marenna-grano-2 \(Repubblica di Marenna: grano 25 al mese per 12 mesi, 15 scudi al mese, comincia dopo 1 mese\)/.test(r1) && /"accordi_proposti": \["codice di un accordo del catalogo, solo se lo proponi"\]/.test(r1));
  check('l\'ordine del testo: statistiche, poi l\'economia, poi «Il tempo avanza di»', (() => { const a = r1.indexOf('Statistiche attuali'), b = r1.indexOf('Economia di prova'), c = r1.indexOf('Il tempo avanza di'); return a > 0 && b > a && c > b; })());
  await A.avanza('1 mese', { economia: 5 });
  let e2 = await A.econ();
  check('al mese 2 si perde la fornitura di Brenna: il carbone scende a 60 ma l\'attività resta al 100%', e2.m === 2 && e2.stock.carbone === 60 && e2.activity === 100 && e2.log.some(v => v.t === 'loss' && v.p === 'brenna'), e2);
  righe = await A.righe();
  check('le tre righe lo dicono: manca il carbone, regge 1 mese, poi l\'attività scende; il perché è la fine della fornitura di Brenna', righe[1] === 'Manca: carbone (60 al mese).' && /^Regge: carbone 1 mese al ritmo attuale; finite le scorte, l'attività industriale scende\.$/.test(righe[2])
    && /carbone −60 al mese: è finita la fornitura del Ducato di Brenna \(−60\)/.test(righe[3]), righe);
  const sommari2 = await ev(() => [...document.querySelectorAll('#ecoPanel > details > summary')].map(s => s.textContent));
  check('ora il sommario dice che ci sono due offerte sul tavolo', sommari2[0] === 'Negozia un accordo (2 offerte sul tavolo)', sommari2);
  const cron2 = await ev(() => [...document.querySelectorAll('#log .entry-eco')].map(n => n.innerText));
  check('la cronaca del mese 2 dice a parole la fine della fornitura e le due offerte nuove, senza codici interni', /Mese 2: il Ducato di Brenna interrompe le forniture\./.test(cron2[1]) && /Mese 2: sul tavolo un'offerta della Repubblica di Marenna: carbone 45 al mese\./.test(cron2[1])
    && /Mese 2: sul tavolo un'offerta della Lega di Torvia: carbone 25 al mese\./.test(cron2[1]) && !/marenna-carbone|torvia-carbone|brenna-carbone/.test(cron2[1]), cron2[1]);
  // un turno che fallisce non cambia nulla
  const prima = await A.econ(), statPrima = await A.stat();
  await ev(() => window.__queue.push(new Error('boom')));
  await page.click('#advanceBtn'); await A.fermo(); await page.waitForTimeout(40);
  check('se la risposta del motore storico è un errore il mese non passa: economia e barre identiche', uguali(await A.econ(), prima) && uguali(await A.stat(), statPrima));
  await ev(() => window.__queue.push({ foo: 'bar' }));
  await page.click('#advanceBtn'); await A.fermo(); await page.waitForTimeout(40);
  check('una risposta senza narrativa è un turno fallito: l\'economia non cambia', uguali(await A.econ(), prima));

  // =============================================================== 3. le scelte
  console.log('— le tre risposte e le offerte');
  await page.evaluate(() => { document.getElementById('ecoNeg').open = true; });
  const offerte = await ev(() => [...document.querySelectorAll('#ecoNegBody .msg-item')].map(i => ({ da: i.querySelector('.msg-from').textContent, che: i.querySelector('.msg-type').textContent, termini: i.querySelector('.msg-stakes').textContent,
    tasti: [...i.querySelectorAll('button')].map(b => [b.textContent, b.disabled, b.getAttribute('aria-label')]) })));
  check('le offerte mostrano partner, risorsa e termini fissi (prezzo, ritardo, durata) e due comandi ciascuna', offerte.length === 2 && offerte[0].da === 'Repubblica di Marenna' && offerte[0].che === 'carbone 45 al mese'
    && offerte[0].termini === '70 scudi al mese · comincia dopo 2 mesi · dura 12 mesi' && offerte[1].termini === '40 scudi al mese · comincia dopo 1 mese · dura 12 mesi'
    && offerte[0].tasti.length === 2 && offerte[0].tasti[0][0] === 'Accetta' && offerte[0].tasti[0][2] === 'Accetta l\'accordo con la Repubblica di Marenna: carbone 45 al mese'
    && offerte[0].tasti[1][0] === 'Rifiuta' && offerte[0].tasti[1][2] === 'Rifiuta l\'accordo con la Repubblica di Marenna: carbone 45 al mese' && offerte[1].tasti[0][2] === 'Accetta l\'accordo con la Lega di Torvia: carbone 25 al mese', offerte);
  check('con il tesoro che c\'è tutti i comandi sono attivi', offerte.every(o => o.tasti.every(t => t[1] === false)));
  // razionamento: subito, gratis, rimanda il crollo
  await A.clicca('ration');
  let er = null;
  await page.click('#ecoPanel button[data-eco="ration"][data-level="2"]');
  er = await A.econ();
  check('«Severo» cambia il razionamento a 2 senza toccare il tesoro, e il bottone attivo ha aria-pressed', er.ration === 2 && er.treasury === e2.treasury && await ev(() => document.querySelector('#ecoRatBody button[data-level="2"]').getAttribute('aria-pressed')) === 'true'
    && await ev(() => document.querySelector('#ecoRatBody button[data-level="0"]').getAttribute('aria-pressed')) === 'false');
  const riga3 = await A.righe();
  check('le righe ora dicono che il carbone regge più a lungo (2,1 mesi) e il razionamento è «severo»', /carbone 2,1 mesi/.test(riga3[2]) && /razionamento: severo/.test(riga3[0]), riga3);
  const logR = await ev(() => [...document.querySelectorAll('#log .entry-eco')].pop().innerText);
  check('la scelta è scritta nella cronaca', /Razionamento severo: l'industria civile non va oltre il 60%/.test(logR), logR);
  await page.click('#ecoPanel button[data-eco="ration"][data-level="0"]');
  check('si può togliere: tutto torna a «nessuno» e la riga ricompare in cronaca', (await A.econ()).ration === 0 && /Razionamento tolto/.test(await ev(() => [...document.querySelectorAll('#log .entry-eco')].pop().innerText)));
  const nLog = await ev(() => document.querySelectorAll('#log .entry-eco').length);
  await page.click('#ecoPanel button[data-eco="ration"][data-level="0"]');
  check('ripetere la stessa scelta non cambia nulla e non scrive una riga in più', await ev(() => document.querySelectorAll('#log .entry-eco').length) === nLog);
  await A.browser.close();

  // =============================================================== 4. due partite dallo stesso salvataggio
  console.log('— due partite dallo stesso salvataggio: accettare o rifiutare lo stesso accordo');
  // il salvataggio comune: partita nuova, due mesi, nessuna scelta ancora. Lo scrive la pagina stessa.
  const S0 = await apri();
  await S0.avviaEco();
  await S0.avanza('1 mese'); await S0.avanza('1 mese');
  const SAVE = await S0.salva();
  await S0.browser.close();
  check('il salvataggio comune ha l\'economia al mese 2, con soli codici e mesi (nessun termine di accordo)', SAVE && SAVE.game && SAVE.game.econ && SAVE.game.econ.m === 2 && Object.values(SAVE.game.econ.offers).every(o => Object.keys(o).every(k => k === 's' || k === 'da'))
    && !/"qty"|"price"|"length"|"delay"/.test(JSON.stringify(SAVE.game.econ)), SAVE && SAVE.game && SAVE.game.econ);
  const SALVATAGGIO_PRIMA = JSON.stringify(SAVE);

  // una partita dallo stesso salvataggio: carica una COPIA, applica la scelta, poi i modi di far passare il tempo
  async function gioca(scelta, tempo, opt = {}) {
    const X = await apri({ store: { 'save/state': copia(SAVE) } });
    await X.ev(() => window.__t.loadGame());
    await X.page.waitForSelector('#ecoPanel:not(.hidden)');
    for (const s of [].concat(scelta)) {
      if (s === 'accetta') await X.clicca('confirm', 'marenna-carbone');
      if (s === 'rifiuta') await X.clicca('refuse', 'marenna-carbone');
      if (s === 'razione') { await X.apriScelta('ecoRat'); await X.page.click('#ecoPanel button[data-eco="ration"][data-level="2"]'); }
      if (s === 'miniera') await X.clicca('invest', 'miniera-carbone');
    }
    for (const passo of tempo) {
      if (passo === 'RICARICA') {                                           // si chiude la pagina e si riapre dal salvataggio scritto
        await X.page.waitForTimeout(250);
        X.cronacaPrima = await X.ev(() => [...document.querySelectorAll('#log .entry-eco')].map(n => n.innerText));
        await X.page.reload(); await X.page.waitForFunction(() => window.__t);
        await X.page.waitForSelector('#resumeBtn:visible'); await X.page.click('#resumeBtn');
        await X.page.waitForSelector('#ecoPanel:not(.hidden)');
        X.cronacaDopo = await X.ev(() => [...document.querySelectorAll('#log .entry-eco')].map(n => n.innerText));
      } else await X.avanza(passo);
    }
    const out = { econ: await X.econ(), stat: await X.stat(), righe: await X.righe() };
    out.azioni = await X.ev(() => ({ offerte: [...document.querySelectorAll('#ecoNegBody .msg-item')].map(i => [i.querySelector('.msg-from').textContent, [...i.querySelectorAll('button')].map(b => b.disabled)]),
      miniera: (() => { const b = document.querySelector('#ecoInvBody button[data-eco="invest"]'); return b ? { disabilitato: b.disabled, perche: (document.querySelector('#ecoInvBody .msg-status') || {}).textContent || '' } : null; })(),
      statoMiniera: document.getElementById('ecoInvBody').innerText.replace(/\s+/g, ' ') }));
    out.salvato = await X.salva();
    out.pagina = X;
    return out;
  }
  const SEI = ['6 mesi'];
  const si = await gioca('accetta', SEI), no = await gioca('rifiuta', SEI);
  const bi = (o, x) => o.econ.stock[x];
  console.log(`\n  ┌─ dopo sei mesi, dallo stesso salvataggio (mese 2 → mese 8), altri fattori invariati ─────────────────────────────`);
  console.log(`  │ ${'scelta'.padEnd(10)}${'grano'.padStart(8)}${'carbone'.padStart(9)}${'ferro'.padStart(9)}${'attività'.padStart(10)}${'tesoro'.padStart(9)}   miniera (300 scudi)`);
  for (const [n, o] of [['accetta', si], ['rifiuta', no]]) console.log(`  │ ${n.padEnd(10)}${String(bi(o, 'grano')).padStart(8)}${String(bi(o, 'carbone')).padStart(9)}${String(bi(o, 'ferro')).padStart(9)}${(o.econ.activity + '%').padStart(10)}${String(o.econ.treasury).padStart(9)}   ${o.azioni.miniera.disabilitato ? 'non si può avviare' : 'si può avviare'}`);
  console.log(`  └──────────────────────────────────────────────────────────────────────────────────────────────────────────────\n`);
  check('dopo sei mesi entrambe le partite sono al mese 8', si.econ.m === 8 && no.econ.m === 8);
  check('SCORTE: il grano non dipende dalla scelta (uguale), il ferro sì (con più industria se ne consuma di più)', bi(si, 'grano') === bi(no, 'grano') && bi(si, 'grano') === 190 && bi(si, 'ferro') < bi(no, 'ferro') && bi(si, 'ferro') === 167.51 && bi(no, 'ferro') === 268.75, [bi(si, 'grano'), bi(no, 'grano'), bi(si, 'ferro'), bi(no, 'ferro')]);
  check('SCORTE: in entrambe il carbone è finito (zero), nessuna scorta è negativa', bi(si, 'carbone') === 0 && bi(no, 'carbone') === 0 && [si, no].every(o => RES.every(x => bi(o, x) >= 0)));
  check('ATTIVITÀ INDUSTRIALE: 81,25% accettando, 25% rifiutando; la barra «Economia» della pagina lo mostra (81 contro 25)', si.econ.activity === 81.25 && no.econ.activity === 25 && si.stat.economia === 81 && no.stat.economia === 25, [si.econ.activity, no.econ.activity, si.stat.economia, no.stat.economia]);
  check('TESORO: accettando si è speso di più (259,02 contro 336,5)', si.econ.treasury === 259.02 && no.econ.treasury === 336.5, [si.econ.treasury, no.econ.treasury]);
  check('COSA SI PUÒ FARE: rifiutando la miniera si può avviare, accettando no (il tesoro non arriva a 300) e il perché è scritto', no.azioni.miniera.disabilitato === false && si.azioni.miniera.disabilitato === true && /Servono 300 scudi \(ne hai 259,02\)/.test(si.azioni.miniera.perche), [si.azioni.miniera, no.azioni.miniera]);
  check('le righe corte sono diverse nei due casi: manca 15 al mese contro 60, l\'industria lavora all\'81% contro il 25%', /Manca: carbone \(15 al mese\)\./.test(si.righe[1]) && /Manca: carbone \(60 al mese\)\./.test(no.righe[1]) && /all'81%/.test(si.righe[2]) && /al 25%/.test(no.righe[2]), [si.righe, no.righe]);
  check('la riga in alto dice mese, attività, tesoro e razionamento di ciascuna partita (attività arrotondata, tesoro con due decimali)', si.righe[0] === 'Mese 8 · attività industriale civile 81% · tesoro 259,02 scudi · razionamento: nessuno' && no.righe[0] === 'Mese 8 · attività industriale civile 25% · tesoro 336,5 scudi · razionamento: nessuno', [si.righe[0], no.righe[0]]);
  check('lo stato dell\'accordo è diverso: confermato dal mese 5 contro rifiutato, e il resto del catalogo è uguale', uguali(si.econ.offers['marenna-carbone'], { s: 'confermata', da: 5 }) && uguali(no.econ.offers['marenna-carbone'], { s: 'rifiutata' })
    && uguali(si.econ.offers['torvia-carbone'], no.econ.offers['torvia-carbone']) && uguali(si.econ.invest, no.econ.invest));
  check('il salvataggio originale non è stato toccato (le partite lavorano su copie)', JSON.stringify(SAVE) === SALVATAGGIO_PRIMA);
  const miniera = await gioca('miniera', SEI);
  check('RISPOSTA 3, investire: costa subito 300, per sei mesi non dà nulla (attività 25%), poi 62,5% per sempre', miniera.econ.m === 8 && miniera.econ.activity === 25 && miniera.econ.invest['miniera-carbone'].start === 2 && /In corso: darà carbone dal mese 9\./.test(miniera.azioni.statoMiniera), [miniera.econ.activity, miniera.azioni.statoMiniera]);
  const razione = await gioca('razione', SEI);
  check('RISPOSTA 2, razionare: subito e senza spendere, ma non crea carbone: dopo sei mesi il carbone è finito e l\'attività è al 25% come senza fare nulla (il carbone in tutto è lo stesso)', razione.econ.ration === 2 && razione.econ.activity === 25 && razione.econ.stock.carbone === 0 && razione.econ.treasury === no.econ.treasury, [razione.econ.ration, razione.econ.activity, razione.econ.treasury]);
  check('accettare, rifiutare e investire finiscono in tre posti diversi per attività e tesoro (81,25% / 259,02; 25% / 336,5; 25% / 36,5)', uguali([si, no, miniera].map(o => o.econ.activity + '/' + o.econ.treasury), ['81.25/259.02', '25/336.5', '25/36.5']), [si, no, miniera].map(o => o.econ.activity + '/' + o.econ.treasury));
  await Promise.all([miniera, razione].map(o => o.pagina.browser.close()));

  // il percorso mese per mese: razionare non cambia dove si arriva ma cambia quello che succede per strada, e con un accordo in arrivo evita il crollo
  async function percorso(scelte) {
    const g = await gioca(scelte, []);
    const att = [], tes = [], car = [];
    for (let i = 0; i < 6; i++) { await g.pagina.avanza('1 mese'); const e = await g.pagina.econ(); att.push(e.activity); tes.push(Math.round(e.treasury)); car.push(Math.round(e.stock.carbone)); }
    await g.pagina.browser.close();
    return { att, tes, car };
  }
  const PERCORSI = { 'niente (rifiuta)': ['rifiuta'], 'accetta': ['accetta'], 'razione severo': ['razione'], 'accetta + razione': ['accetta', 'razione'], 'miniera': ['miniera'] };
  const ATTESO = {
    'niente (rifiuta)': { att: [100, 25, 25, 25, 25, 25], tes: [484, 455, 425, 396, 366, 337] },
    'accetta': { att: [100, 25, 81.25, 81.25, 81.25, 81.25], tes: [484, 455, 406, 357, 308, 259] },
    'razione severo': { att: [60, 60, 30, 25, 25, 25], tes: [448, 450, 425, 396, 366, 337] },
    'accetta + razione': { att: [60, 60, 60, 60, 60, 60], tes: [448, 450, 382, 314, 246, 178] },
    'miniera': { att: [100, 25, 25, 25, 25, 25], tes: [184, 155, 125, 96, 66, 37] }
  };
  const perc = {};
  for (const [nome, sc] of Object.entries(PERCORSI)) perc[nome] = await percorso(sc);
  console.log(`\n  ┌─ mese per mese dallo stesso salvataggio (attività industriale % / tesoro in scudi) ───────────────────────────────`);
  console.log(`  │ ${'scelta'.padEnd(18)}${[1, 2, 3, 4, 5, 6].map(k => ('mese ' + (2 + k)).padStart(12)).join('')}`);
  for (const [nome, v] of Object.entries(perc)) console.log(`  │ ${nome.padEnd(18)}${v.att.map((a, i) => (Math.round(a) + '% / ' + v.tes[i]).padStart(12)).join('')}`);
  console.log(`  └──────────────────────────────────────────────────────────────────────────────────────────────────────────────\n`);
  for (const [nome, v] of Object.entries(perc)) check(`percorso «${nome}»: attività e tesoro mese per mese sono quelli attesi dal motore economico`, uguali(v.att, ATTESO[nome].att) && uguali(v.tes, ATTESO[nome].tes), v);
  check('la pagina e la prova a sé stanti dicono lo stesso: l\'ultimo mese di «accetta» e «niente» è quello delle due partite di prima', perc['accetta'].att[5] === si.econ.activity && perc['niente (rifiuta)'].att[5] === no.econ.activity && perc['accetta'].tes[5] === Math.round(si.econ.treasury) && perc['miniera'].tes[5] === Math.round(miniera.econ.treasury));
  check('razionare cambia il percorso (60% al primo mese contro 100%) ma non il punto d\'arrivo (25% e 337 scudi dopo sei mesi, come rifiutare): compra tempo, non carbone', perc['razione severo'].att[0] === 60 && perc['niente (rifiuta)'].att[0] === 100 && perc['razione severo'].att[5] === perc['niente (rifiuta)'].att[5] && perc['razione severo'].tes[5] === perc['niente (rifiuta)'].tes[5]);
  check('accettare e razionare insieme evitano il buco: l\'attività resta al 60% tutti e sei i mesi, mentre accettando e basta scende al 25% nel secondo mese', perc['accetta + razione'].att.every(a => a === 60) && perc['accetta'].att[1] === 25);
  check('investire costa subito (tesoro 184 al primo mese) e non rende per sei mesi (25%): costi e tempi diversi dalle altre due risposte', perc['miniera'].tes[0] < 200 && perc['miniera'].att.slice(1).every(a => a === 25));
  check('le cinque scelte danno cinque percorsi diversi: nessuna è solo cronaca', new Set(Object.values(perc).map(v => JSON.stringify([v.att, v.tes]))).size === 5);

  // =============================================================== 5. mese per mese, quattro settimane, salto, ricarica
  console.log('— sei mesi in un salto, sei avanzamenti di un mese, quattro settimane, ricarica a metà');
  const mesi = await gioca('accetta', ['1 mese', '1 mese', '1 mese', '1 mese', '1 mese', '1 mese']);
  check('SALTO DI SEI MESI = SEI AVANZAMENTI DI UN MESE: lo stato dell\'economia è identico, byte per byte', uguali(si.econ, mesi.econ), [si.econ.m, mesi.econ.m]);
  check('...e lo sono la barra «Economia» e le tre righe', si.stat.economia === mesi.stat.economia && uguali(si.righe, mesi.righe));
  const ricarica = await gioca('accetta', ['1 mese', '1 mese', 'RICARICA', '1 mese', '1 mese', '1 mese', '1 mese']);
  check('RICARICA A METÀ PROVA (dopo due mesi si chiude la pagina e si riapre dal salvataggio): stesso risultato finale', uguali(si.econ, ricarica.econ), [ricarica.econ.m]);
  check('...la cronaca dell\'economia è tornata dopo la ricarica con le stesse righe di prima (non solo i riquadri vuoti)', ricarica.pagina.cronacaPrima.length >= 2 && uguali(ricarica.pagina.cronacaPrima, ricarica.pagina.cronacaDopo) && ricarica.pagina.cronacaDopo.every(b => b.split('\n').length >= 2) && ricarica.pagina.cronacaDopo.some(b => /Scorte a fine periodo/.test(b)) && ricarica.pagina.cronacaDopo.some(b => /Accordo confermato con la Repubblica di Marenna/.test(b)), [ricarica.pagina.cronacaPrima, ricarica.pagina.cronacaDopo]);
  const subito = await gioca(['accetta', 'razione', 'miniera'], ['RICARICA']);
  check('RICARICA SUBITO DOPO UNA SCELTA, senza far passare il tempo: accordo confermato, razionamento severo e miniera avviata sono ancora lì', uguali(subito.econ.offers['marenna-carbone'], { s: 'confermata', da: 5 }) && subito.econ.ration === 2 && subito.econ.invest['miniera-carbone'] && subito.econ.invest['miniera-carbone'].start === 2 && subito.econ.treasury === Math.round((SAVE.game.econ.treasury - 300) * 100) / 100, [subito.econ.offers['marenna-carbone'], subito.econ.ration, subito.econ.invest, subito.econ.treasury]);
  await subito.pagina.browser.close();
  const settimane = await gioca('accetta', ['1 settimana', '1 settimana', '1 settimana', '1 settimana']);
  const unMese = await gioca('accetta', ['1 mese']);
  check('QUATTRO SETTIMANE = UN MESE: lo stesso stato dell\'economia', uguali(settimane.econ, unMese.econ) && settimane.econ.m === 3 && settimane.econ.w === 0, [settimane.econ.m, settimane.econ.w]);
  const treSett = await gioca('accetta', ['1 settimana', '1 settimana', '1 settimana']);
  check('tre settimane non fanno un mese: il mese non cambia e le settimane restano contate (e nel salvataggio)', treSett.econ.m === 2 && treSett.econ.w === 3 && treSett.salvato.game.econ.w === 3 && /^Mese 2 \+ 3 settimane/.test(treSett.righe[0]), [treSett.econ.m, treSett.econ.w, treSett.righe[0]]);
  const unAnno = await gioca('rifiuta', ['1 anno']);
  check('un anno di salto sono dodici mesi calcolati uno per uno (mese 14)', unAnno.econ.m === 14 && unAnno.econ.stock.carbone === 0 && unAnno.econ.activity === 25, [unAnno.econ.m]);
  await Promise.all([mesi, ricarica, settimane, unMese, treSett, unAnno].map(o => o.pagina.browser.close()));

  // =============================================================== 6. offerte della storia, numeri che la storia non può scrivere
  console.log('— la storia propone offerte e prova a scrivere numeri: il gioco applica solo il catalogo');
  const P = await gioca('niente', []);
  await P.pagina.avanza('1 mese', { economia: 3, accordi_proposti: ['inesistente', { id: 'torvia-carbone', qty: 9999, price: 0 }, 'marenna-grano-2', 'brenna-carbone'], narrativa: 'Marenna offre il doppio del carbone gratis!' });
  const ep = await P.pagina.econ();
  check('delle quattro proposte solo il codice vero e libero entra: «marenna-grano-2» è sul tavolo, le altre sono ignorate', ep.offers['marenna-grano-2'] && ep.offers['marenna-grano-2'].s === 'aperta' && uguali(Object.keys(ep.offers).sort(), ['brenna-carbone', 'marenna-carbone', 'marenna-grano', 'marenna-grano-2', 'torvia-carbone', 'torvia-ferro']) && uguali(ep.offers['brenna-carbone'], { s: 'confermata', da: 1 }), ep.offers);
  await P.pagina.apriScelta('ecoNeg');
  check('l\'offerta mostra i termini del catalogo (25 di grano, 15 scudi), non quelli scritti nella storia', await P.pagina.ev(() => /grano 25 al mese/.test(document.getElementById('ecoNegBody').innerText) && /15 scudi al mese · comincia dopo 1 mese · dura 12 mesi/.test(document.getElementById('ecoNegBody').innerText)));
  const nomi = await P.pagina.ev(() => [...document.querySelectorAll('#ecoNegBody .msg-item button')].map(b => b.getAttribute('aria-label')));
  check('le due offerte di Marenna (carbone e grano) hanno comandi con nomi accessibili tutti diversi: dicono fornitore, risorsa e quantità', nomi.length === 6 && new Set(nomi).size === 6
    && nomi.includes('Accetta l\'accordo con la Repubblica di Marenna: carbone 45 al mese') && nomi.includes('Rifiuta l\'accordo con la Repubblica di Marenna: grano 25 al mese') && nomi.includes('Accetta l\'accordo con la Lega di Torvia: carbone 25 al mese'), nomi);
  check('il valore «economia» scritto dal motore (3) non conta: la barra segue l\'attività', (await P.pagina.stat()).economia === Math.round(ep.activity));
  await P.pagina.clicca('confirm', 'marenna-grano-2');
  await P.pagina.avanza('6 mesi');
  const eg = await P.pagina.econ();
  check('confermata, l\'offerta consegna i numeri del catalogo: 25 di grano al mese dal mese 5 al 9 (cinque consegne): 195 senza accordo + 125 = 320', eg.m === 9 && uguali(eg.offers['marenna-grano-2'], { s: 'confermata', da: 5 }) && eg.stock.grano === 320, [eg.offers['marenna-grano-2'], eg.stock.grano]);
  await P.pagina.browser.close();

  // =============================================================== 7. il salvataggio: manomesso e vecchio
  console.log('— il salvataggio: manomesso, e uno vero della versione 40 su copia');
  async function carica(doc) {
    const X = await apri({ store: { 'save/state': copia(doc) } });
    const ok = await X.ev(() => window.__t.loadGame());
    return { X, ok };
  }
  const manomessi = {
    'scorta negativa': d => { d.game.econ.stock.carbone = -5; },
    'tesoro non numerico': d => { d.game.econ.treasury = 'molto'; },
    'mese oltre il limite': d => { d.game.econ.m = 99999; },
    'scenario inventato': d => { d.game.econ.sc = 'inventato'; },
    'economia che non è un oggetto': d => { d.game.econ = [1, 2, 3]; }
  };
  for (const [nome, f] of Object.entries(manomessi)) {
    const d = copia(SAVE); f(d);
    const { X, ok } = await carica(d);
    check(`salvataggio manomesso («${nome}»): la partita si apre lo stesso, con il modulo spento`, ok !== false && await X.econ() === null && await X.ev(() => document.getElementById('ecoPanel').classList.contains('hidden')) && (await X.ev(() => window.__t.getState().nation)) === NAZ);
    await X.browser.close();
  }
  { // i termini scritti a mano nel salvataggio non contano
    const d = copia(SAVE);
    d.game.econ.offers['marenna-carbone'] = { s: 'confermata', da: 3, qty: 9999, price: 0, length: 99 };
    d.game.econ.offers['inventata'] = { s: 'confermata', da: 1, qty: 500 };
    d.game.econ.stock.grano = 150.123456;
    const { X } = await carica(d);
    await X.avanza('1 mese');
    const e = await X.econ();
    check('termini scritti a mano (9999 di carbone, prezzo 0) o accordi inventati non cambiano i numeri: il carbone consegnato è 45 e l\'accordo inventato non esiste', e.stock.carbone >= 0 && !('inventata' in e.offers) && Object.values(e.offers).every(o => Object.keys(o).every(k => k === 's' || k === 'da')), e.offers);
    const dopoSalto = await X.ev(() => JSON.parse(JSON.stringify(window.__t.getEcon().stock)));
    check('...e in quel mese la scorta di carbone è quella che danno i numeri del catalogo (60 + 40 + 45 − 100 = 45), non 9999 di consegna', dopoSalto.carbone === 45, dopoSalto);
    await X.browser.close();
  }
  { // l'economia in un salvataggio di una partita sulla mappa si ignora
    const v40 = fix.filter(f => f.versione === 40);
    check('nel repository ci sono salvataggi veri della versione 40 (scritti dalla pagina 40), partita sulla mappa', v40.length === 3 && v40.every(f => f.save.game && f.save.game.mode === 'fixed' && !('econ' in f.save.game)), v40.map(f => f.passo));
    { // l'economia esiste solo nelle partite libere: in un salvataggio della mappa si ignora, anche se c'è
      const d = copia(v40[0].save); d.game.econ = copia(SAVE.game.econ);
      const { X } = await carica(d);
      check('un\'economia scritta dentro un salvataggio della partita sulla mappa si ignora: modulo spento e riquadro nascosto', await X.econ() === null && await X.ev(() => document.getElementById('ecoPanel').classList.contains('hidden')) && !('econ' in (await X.ev(() => window.__t.buildSavePayload())).game));
      await X.browser.close();
    }
    for (const f of v40) {
      const originale = JSON.stringify(f.save);
      const d = copia(f.save);
      const { X, ok } = await carica(d);
      const dopo = await X.ev(() => ({ eco: window.__t.getEcon(), nascosto: document.getElementById('ecoPanel').classList.contains('hidden'), turn: window.__t.getState().turn, nation: window.__t.getState().nation }));
      const rid = await X.ev(() => JSON.parse(JSON.stringify(window.__t.buildSavePayload())));
      check(`salvataggio v40 «${f.passo}» (su copia): si apre, il modulo è spento, il riquadro non c\'è e la partita è quella di prima`, ok !== false && dopo.eco === null && dopo.nascosto && dopo.turn === f.save.game.turn && dopo.nation === f.save.game.nation, dopo);
      check(`salvataggio v40 «${f.passo}»: riscritto dalla pagina nuova non ha nessun campo «econ» e gli altri campi restano uguali`, !('econ' in rid.game) && ['nation', 'year', 'turn', 'stats', 'pending'].every(k => uguali(rid.game[k], f.save.game[k])));
      await X.avanza('1 mese');
      const dopoTurno = await X.ev(() => ({ turn: window.__t.getState().turn, eco: window.__t.getEcon() }));
      const rr = await X.ultimaRichiesta();
      check(`salvataggio v40 «${f.passo}»: «Avanza» funziona e la richiesta al motore non nomina l\'economia`, dopoTurno.turn === f.save.game.turn + 1 && dopoTurno.eco === null && !/Economia di prova|accordi_proposti/.test(rr));
      check(`il salvataggio originale «${f.passo}» non è stato modificato`, JSON.stringify(f.save) === originale);
      await X.browser.close();
    }
  }
  { // una partita libera della versione 40, vera: si scrive con la pagina 40 (dalla storia di git) e si apre nella pagina nuova
    let html40 = null;
    try { html40 = cp.execFileSync('git', ['show', 'e2e1601:src/storia-alternativa-prototipo.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { html40 = null; }
    check('la pagina della versione 40 è nella storia di git (commit e2e1601): in un clone corto manca, e serve la storia intera (nella CI: fetch-depth 0)', !!html40 && /Versione 40/.test(html40));
    if (html40) {
      const V = await apri({ transform: () => html40 });
      await V.page.fill('#nation', 'Repubblica di prova'); await V.page.fill('#startYear', '1900'); await V.page.fill('#premise', 'Una repubblica qualsiasi.');
      await V.page.click('#startBtn'); await V.page.waitForSelector('#game:not(.hidden)');
      await V.avanza('1 mese', { stabilita: 61, economia: 58 });
      const doc40 = await V.salva();
      await V.browser.close();
      check('la pagina 40 ha scritto un salvataggio di partita libera, senza economia', doc40 && doc40.game && doc40.game.mode === 'free' && doc40.game.stats.economia === 58 && !('econ' in doc40.game), doc40 && doc40.game && Object.keys(doc40.game));
      const prima = JSON.stringify(doc40);
      const { X, ok } = await carica(doc40);
      const st = await X.ev(() => ({ eco: window.__t.getEcon(), stats: window.__t.getState().stats, nascosto: document.getElementById('ecoPanel').classList.contains('hidden'), nation: window.__t.getState().nation }));
      check('la partita libera della versione 40 si apre nella pagina nuova: modulo spento, barra «Economia» a 58 (non cambia), riquadro nascosto', ok !== false && st.eco === null && st.stats.economia === 58 && st.nascosto && st.nation === 'Repubblica di prova', st);
      await X.avanza('1 mese', { economia: 64 });
      check('...e il motore storico continua a scrivere l\'economia come prima (64): nessuna regola nuova, richiesta senza economia', (await X.stat()).economia === 64 && !/Economia di prova|accordi_proposti/.test(await X.ultimaRichiesta()));
      check('...il salvataggio scritto ora non contiene «econ»', !('econ' in (await X.salva()).game));
      check('il salvataggio originale della versione 40 non è stato modificato', JSON.stringify(doc40) === prima);
      await X.browser.close();
    }
  }

  // =============================================================== 8. nessun effetto sulle altre partenze: la richiesta è uguale a quella della versione 41
  console.log('— nessun effetto sulle altre partenze: richiesta al motore identica, parola per parola, a quella della versione 41');
  let html41 = null;
  try { html41 = cp.execFileSync('git', ['show', 'c33c9f3:src/storia-alternativa-prototipo.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { html41 = null; }
  check('la pagina della versione 41 è nella storia di git (commit c33c9f3): in un clone corto manca, e serve la storia intera (nella CI: fetch-depth 0)', !!html41 && /Versione 41/.test(html41));
  if (html41) {
    async function richiestaLibera(opt) {
      const X = await apri(opt);
      await X.page.fill('#nation', 'Regno di prova'); await X.page.fill('#startYear', '1870'); await X.page.fill('#premise', 'Una premessa qualunque.');
      await X.page.click('#startBtn'); await X.page.waitForSelector('#game:not(.hidden)');
      await X.page.fill('#actionInput', 'Costruisci una ferrovia'); await X.page.click('#sendBtn');
      await X.avanza('6 mesi');
      await X.avanza('1 mese');
      const r = await X.ev(() => window.__prompts.slice());
      const consigliere = await X.ev(async () => { window.__textQueue.push('Un consiglio.'); document.getElementById('advisorBtn').click(); await new Promise(r => setTimeout(r, 120)); return window.__prompts[window.__prompts.length - 1]; });
      const doc = await X.salva();
      const eco = await X.ev(() => ({ eco: window.__t.getEcon ? window.__t.getEcon() : 'nessun gancio', nascosto: document.getElementById('ecoPanel') ? document.getElementById('ecoPanel').classList.contains('hidden') : 'nessun riquadro' }));
      await X.browser.close();
      return { r, consigliere, doc, eco };
    }
    const nuovo = await richiestaLibera({}), vecchio = await richiestaLibera({ transform: () => html41 });
    check('le richieste di un turno (6 mesi, poi 1 mese) in una partita libera qualunque sono IDENTICHE a quelle della pagina 41', nuovo.r.length === vecchio.r.length && nuovo.r.length >= 2 && nuovo.r.every((p, i) => p === vecchio.r[i]), nuovo.r.map((p, i) => [p.length, vecchio.r[i] && vecchio.r[i].length]));
    check('la richiesta al Consigliere è identica a quella della pagina 41', nuovo.consigliere === vecchio.consigliere && /consigliere storico/.test(nuovo.consigliere));
    check('il salvataggio di una partita libera qualunque non ha il campo «econ» e il resto è uguale a quello della pagina 41 (tranne la data)', !('econ' in nuovo.doc.game) && uguali(Object.assign(copia(nuovo.doc), { savedAt: 0 }), Object.assign(copia(vecchio.doc), { savedAt: 0 })));
    check('nessuna economia, riquadro nascosto nelle altre partenze', nuovo.eco.eco === null && nuovo.eco.nascosto === true);
    { // all'indietro: una pagina della versione 41 (senza economia) apre il salvataggio di una partita con l'economia come una partita libera qualunque
      const Y = await apri({ store: { 'save/state': copia(SAVE) }, transform: () => html41 });
      const ok = await Y.ev(() => window.__t.loadGame());
      const st = await Y.ev(() => ({ nation: window.__t.getState().nation, year: window.__t.getState().year, stats: window.__t.getState().stats, game: Object.keys(window.__t.buildSavePayload().game) }));
      check('una pagina della versione 41 apre il salvataggio di una partita con l\'economia (come partita libera qualunque), senza errori, e lo riscrive senza il campo «econ»', ok !== false && st.nation === NAZ && st.stats.economia === 100 && !st.game.includes('econ') && Y.errors.length === 0, [ok, st, Y.errors]);
      await Y.browser.close();
    }
  }

  // =============================================================== 9. i comandi si bloccano mentre il tempo avanza, e il Consigliere spiega senza cambiare i numeri
  console.log('— comandi bloccati mentre il tempo avanza; il Consigliere spiega');
  const B = await gioca('niente', []);
  const BP = B.pagina;
  await BP.ev(() => { window.__queue.push(new Promise(r => { window.__apri = r; })); });
  await BP.page.click('#advanceBtn');
  await BP.page.waitForTimeout(100);
  const durante = await BP.ev(() => ({ occupato: window.__t.getBusy(), tasti: [...document.querySelectorAll('#ecoPanel button[data-eco]')].map(b => b.disabled), aperto: document.getElementById('ecoNeg').open }));
  check('mentre il motore storico lavora tutti i comandi dell\'economia sono bloccati', durante.occupato && durante.tasti.length >= 5 && durante.tasti.every(Boolean), durante);
  const eDurante = await BP.econ();
  check('...e finché non risponde l\'economia non cambia (il mese si applica solo a risposta accolta)', eDurante.m === 2);
  await BP.ev(() => { window.__t.ecoDecision('ration', '', 2); window.__t.ecoDecision('confirm', 'marenna-carbone'); window.__t.ecoDecision('invest', 'miniera-carbone'); });
  check('...e anche chiedendolo alla funzione (non solo con i bottoni) nessuna scelta passa mentre il tempo avanza', uguali(await BP.econ(), eDurante));
  await BP.ev(() => window.__apri({ evento_titolo: 'T', narrativa: 'Il mese passa.', riepilogo_mondo: 'R', nuovo_anno: 'a', stabilita: 50, economia: 50, esercito: 50, prestigio: 50 }));
  await BP.fermo(); await BP.page.waitForTimeout(60);
  const dopoRisp = await BP.ev(() => ({ tasti: [...document.querySelectorAll('#ecoPanel button[data-eco]')].map(b => b.disabled), m: window.__t.getEcon().m }));
  check('a risposta arrivata il mese passa (3) e i comandi tornano com\'erano (quelli senza ragione di restare spenti sono attivi)', dopoRisp.m === 3 && dopoRisp.tasti.filter(x => !x).length >= 4, dopoRisp);
  await BP.ev(() => { window.__textQueue.push('Ti consiglio di trattare con Marenna.'); document.getElementById('advisorBtn').click(); });
  await BP.page.waitForTimeout(150);
  const rc = await BP.ev(() => window.__prompts[window.__prompts.length - 1]);
  check('il Consigliere riceve i numeri dell\'economia e la regola «puoi spiegarla e consigliare, ma non cambiare né inventare numeri»', /consigliere storico/.test(rc) && /Economia di prova \(la calcola il gioco/.test(rc) && /non cambiare né inventare numeri/.test(rc) && /Manca: carbone/.test(rc));
  check('il consiglio non cambia l\'economia', uguali((await BP.econ()).stock, dopoRisp && (await BP.econ()).stock) && (await BP.econ()).m === 3);
  await B.pagina.browser.close();

  // =============================================================== 10. aspetto: contrasto nei due temi, dimensione dei comandi, schermo stretto
  console.log('— aspetto: contrasto nei due temi, dimensione dei comandi, schermo stretto, annunci');
  const contrastiDi = (X, sel) => X.ev(sel => {
    const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
    const lum = ({ r, g, b }) => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fondo = n => { for (let e = n; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0.99) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
    const rap = n => { const a = lum(parse(getComputedStyle(n).color)), b = lum(fondo(n)); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100; };
    const out = {}; for (const s of sel) { const n = document.querySelector(s); out[s] = n ? rap(n) : null; } return out;
  }, sel);
  const SEL = ['#ecoTitle', '#ecoHead', '#ecoMissing', '#ecoHolds', '#ecoWhy', '#ecoPanel summary', '#ecoNegBody .eco-note', '#ecoNegBody .msg-from', '#ecoNegBody .msg-type', '#ecoNegBody .msg-stakes',
    '#ecoNegBody .msg-actions button', '#ecoRatBody .eco-note', '#ecoRatBody button[aria-pressed="true"]', '#ecoRatBody button[aria-pressed="false"]', '#ecoInvBody .msg-stakes', '#ecoInvBody .msg-status',
    '#ecoDetBody .eco-note', '#ecoDetBody th[scope="col"]', '#ecoDetBody th[scope="row"]', '#ecoDetBody td', '#ecoDetBody .eco-list li', '#log .entry-eco'];
  for (const tema of ['light', 'dark']) {
    const T = await apri({ store: { 'save/state': copia(SAVE) }, colorScheme: tema });
    await T.ev(() => window.__t.loadGame());
    await T.page.waitForSelector('#ecoPanel:not(.hidden)');
    await T.page.evaluate(() => { for (const d of document.querySelectorAll('#ecoPanel details')) d.open = true; });
    await T.clicca('ration', null); await T.page.click('#ecoPanel button[data-eco="ration"][data-level="1"]');          // c'è anche una riga di cronaca dell'economia
    await T.page.evaluate(() => { for (const d of document.querySelectorAll('#ecoPanel details')) d.open = true; });
    const c = await contrastiDi(T, SEL);
    const bassi = Object.entries(c).filter(([s, v]) => v !== null && v < 4.5);
    check(`tema ${tema}: tutto il testo del riquadro ha contrasto almeno 4,5 contro lo sfondo`, bassi.length === 0 && Object.values(c).filter(v => v !== null).length >= 18, bassi.length ? bassi : Object.entries(c).filter(([s, v]) => v === null));
    const misure = await T.ev(() => [...document.querySelectorAll('#ecoPanel button, #ecoPanel summary')].filter(b => b.offsetParent !== null).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 24), Math.round(r.width), Math.round(r.height)]; }));
    check(`tema ${tema}: ogni comando e ogni sommario è grande almeno 24×24 punti (WCAG 2.5.8)`, misure.length >= 9 && misure.every(m => m[1] >= 24 && m[2] >= 24), misure.filter(m => m[1] < 24 || m[2] < 24));
    await T.browser.close();
  }
  { // schermo stretto: 320 punti, tutto aperto, la pagina non scorre di lato; la tabella scorre da sola
    const T = await apri({ store: { 'save/state': copia(SAVE) }, width: 320, height: 700 });
    await T.ev(() => window.__t.loadGame());
    await T.page.waitForSelector('#ecoPanel:not(.hidden)');
    await T.page.evaluate(() => { for (const d of document.querySelectorAll('#ecoPanel details')) d.open = true; });
    const w = await T.ev(() => ({ doc: document.documentElement.scrollWidth, vista: window.innerWidth, tab: (() => { const s = document.querySelector('.eco-scroll'); return { scroll: s.scrollWidth, client: s.clientWidth, focus: s.tabIndex, ruolo: s.getAttribute('role'), nome: s.getAttribute('aria-label') }; })(),
      fuori: [...document.querySelectorAll('#ecoPanel *')].filter(n => !n.closest('.eco-scroll') && n.getBoundingClientRect().right > window.innerWidth + 1).map(n => n.tagName + '.' + n.className).slice(0, 5) }));
    check('a 320 punti la pagina non scorre di lato con il riquadro tutto aperto', w.doc <= w.vista, w);
    check('...la tabella del bilancio scorre da sola, si raggiunge con la tastiera e ha un nome', w.tab.scroll > w.tab.client && w.tab.focus === 0 && w.tab.ruolo === 'region' && /Bilancio completo/.test(w.tab.nome), w.tab);
    check('...e fuori dalla tabella nulla esce dallo schermo', w.fuori.length === 0, w.fuori);
    await T.browser.close();
  }
  { // annunci e cursore
    const T = await apri({ store: { 'save/state': copia(SAVE) } });
    await T.ev(() => window.__t.loadGame());
    await T.page.waitForSelector('#ecoPanel:not(.hidden)');
    await T.clicca('confirm', 'marenna-carbone');
    const a = await T.ev(() => ({ annuncio: (document.getElementById('a11yStatus') || document.querySelector('[role="status"]') || {}).textContent, fuoco: document.activeElement && document.activeElement.id }));
    check('dopo una scelta il cursore va al titolo del riquadro (il comando premuto non c\'è più) e la scelta è annunciata', a.fuoco === 'ecoTitle' && /Accordo confermato con la Repubblica di Marenna/.test(a.annuncio || ''), a);
    check('l\'intestazione del riquadro è un h3 sotto il titolo della partita, con nome accessibile', await T.ev(() => { const h = document.getElementById('ecoTitle'); return h.tagName === 'H3' && document.getElementById('ecoPanel').getAttribute('aria-labelledby') === 'ecoTitle'; }));
    check('rifiutare è possibile anche con la tastiera: il comando è un vero bottone raggiungibile con Tab', await T.ev(() => [...document.querySelectorAll('#ecoPanel button[data-eco]')].every(b => b.tagName === 'BUTTON' && b.type === 'button' && b.tabIndex === 0)));
    await T.browser.close();
  }

  // =============================================================== 11. errori della pagina
  console.log('— errori della pagina');
  check('nessun errore nella console o nella pagina durante tutta la prova', A.errors.length === 0 && si.pagina.errors.length === 0 && no.pagina.errors.length === 0, [A.errors, si.pagina.errors, no.pagina.errors]);
  await Promise.all([si, no].map(o => o.pagina.browser.close()));
  // =============================================================== un colloquio non firma nulla
  console.log('— un colloquio non cambia l\'economia, e lo dicono la pagina e la richiesta');
  const TL = await apri();
  check('senza economia l\'avviso nel colloquio è nascosto', await TL.ev(() => document.getElementById('diploEcoNote').classList.contains('hidden')));
  await TL.avviaEco();
  await TL.avanza('1 mese', { accordi_proposti: ['marenna-carbone'] });
  check('con l\'economia l\'avviso dice dove si firma', await TL.ev(() => { const n = document.getElementById('diploEcoNote'); return !n.classList.contains('hidden') && /«Accetta»/.test(n.textContent); }));
  const econPrima = await TL.econ();
  await TL.page.click('#tabDiplo');
  await TL.page.fill('#diploTarget', 'il ministro del commercio della Repubblica di Marenna');
  await TL.page.click('#diploStartBtn');
  await TL.page.fill('#diploInput', 'Accetto la vostra proposta: affare fatto.');
  await TL.page.click('#diploSendBtn');
  await TL.page.waitForFunction(() => window.__prompts.length >= 2 && !window.__t.getDiploBusy());
  const richiestaColloquio = JSON.stringify(await TL.ultimaRichiesta());
  check('la richiesta del colloquio dice che a voce non si firma e porta i termini dell\'offerta di quel partner', /la firma con «Accetta»/.test(richiestaColloquio) && /carbone 45 al mese, 70 scudi al mese, per 12 mesi/.test(richiestaColloquio), richiestaColloquio.slice(0, 700));
  check('il colloquio non cambia l\'economia', uguali(await TL.econ(), econPrima));
  check('la nota non resta nella storia del colloquio', await TL.ev(() => !JSON.stringify(window.__t.getState().diplo.history).includes('Nota del gioco')));
  await TL.browser.close();

  process.exit(summary() ? 1 : 0);
})().catch(e => { console.error('ECCEZIONE', e); process.exit(1); });
