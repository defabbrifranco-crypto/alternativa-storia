// Salvataggio (versione 39): le scritture vanno una alla volta e «Partita salvata.» si dice solo quando è stata scritta davvero una versione della partita
// che comprende quella richiesta, o una più recente. Se una scrittura fallisce lo si dice, nulla della partita va perso e il tentativo dopo scrive lo stato più recente.
// Le scritture le comanda la prova: ogni chiamata al finto archivio resta in attesa finché non la si lascia andare (e allora viene scritta davvero) o non la si fa fallire.
// Se la pagina non fa ciò che la prova aspetta (una scrittura che non parte, una riga che non cambia) la prova non resta appesa: dopo 8 secondi fallisce con un controllo che lo dice.
const { launch, check, summary } = require('./harness');

(async () => {
  const store = {};
  const { browser, page, errors } = await launch({ width: 640, height: 1100, mobile: false, store });
  page.setDefaultTimeout(8000);
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const stato = () => page.textContent('#saveStatus');
  const conta = () => ev(() => window.__t.getSaveCounters());
  const nScritture = () => ev(() => window.__w.calls.length);
  const documento = () => JSON.parse(JSON.stringify(store['save/expansion-africa-oceania-1960'] || null));
  const ordiniScritti = () => { const d = documento(); return d && d.game ? d.game.pending : null; };
  const ordiniInCoda = () => ev(() => window.__t.getState().pending.slice());
  const ordiniDellaScrittura = i => ev(i => JSON.parse(window.__w.calls[i].j).game.pending, i);
  const uguali = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const tieni = () => ev(() => {                                   // da ora le scritture aspettano il comando della prova
    if (!window.__real) window.__real = window.__dbSet;
    window.__w = { calls: [] };
    window.__dbSet = (p, j) => new Promise((res, rej) => { window.__w.calls.push({ p, j, res: () => res(window.__real(p, j)), rej: m => rej(new Error(m || 'disco pieno')) }); });
  });
  const lancia = () => ev(() => { if (!window.__real) window.__real = window.__dbSet; window.__w = { calls: [] }; window.__dbSet = () => { throw new Error('guasto subito'); }; });
  const lascia = i => ev(i => window.__w.calls[i].res(), i);
  const fallisci = (i, motivo) => ev(([i, m]) => window.__w.calls[i].rej(m), [i, motivo]);
  // Un'attesa che non finisce non lascia la prova appesa: dopo 8 secondi dice che cosa si aspettava e come stavano le cose (la riga, le richieste, le scritture partite).
  const aspetta = async (cosa, fn, arg) => {
    try { await page.waitForFunction(fn, arg); }
    catch (e) {
      const riga = await stato().catch(() => '?'), rich = await conta().catch(() => null), n = await nScritture().catch(() => '?');
      throw new Error(`si aspettava ${cosa} e non è successo entro 8 secondi (riga di stato: «${riga}»; richieste: ${JSON.stringify(rich)}; scritture partite: ${n})`);
    }
  };
  const attendiScritture = n => aspetta(`la scrittura numero ${n}`, n => window.__w.calls.length === n, n);
  const attendiStato = t => aspetta(`la riga «${t}»`, t => document.getElementById('saveStatus').textContent === t, t);
  const quieto = () => aspetta('che non resti nulla in coda', () => { const c = window.__t.getSaveCounters(); return !c.saving && c.waiting === 0 && c.written === c.asked && c.manual === 0; });
  // una partita nuova: finita la scrittura dell'inizio, le scritture seguenti aspettano la prova
  const nuova = async () => {
    await ev(() => { if (window.__real) window.__dbSet = window.__real; window.__queue.length = 0; window.__t.resetGame(); window.__t.startFixedScenarioGame('ITA'); });
    await quieto();
    await tieni();
    return conta();
  };
  const manda = async t => { await page.fill('#actionInput', t); await page.click('#sendBtn'); };
  const salvaAMano = () => page.click('#saveGameBtn');

  try {
    check('la pagina si carica senza errori', errors.length === 0, errors);
    check('ci sono i ganci di prova della versione 39', await ev(() => ['writeSave', 'autoSave', 'getSaveCounters', 'saveGame'].every(k => typeof window.__t[k] === 'function')));

    // =============================================================== 1. scrittura lenta che riesce
    console.log('— una scrittura lenta che riesce: il salvataggio manuale in coda non dice «salvata» prima del tempo');
    let c0 = await nuova();
    check('la partita è appena iniziata e tutto ciò che era stato chiesto è già scritto (nulla in attesa)', c0.asked === c0.written && c0.waiting === 0 && !c0.saving && c0.manual === 0, c0);
    await manda('Primo ordine');                                     // il salvataggio automatico: la scrittura parte e resta in attesa
    await attendiScritture(1);
    check('la scrittura automatica è partita e non è ancora finita: nell\'archivio il primo ordine non c\'è', (await nScritture()) === 1 && !(ordiniScritti() || []).includes('Primo ordine'), ordiniScritti());
    await manda('Secondo ordine');                                   // un'altra richiesta: la scrittura è in corso, questa va nella prossima
    await salvaAMano();                                              // e il salvataggio manuale si accoda
    let c = await conta();
    check('«Salva partita» dice «Salvataggio in corso…» e non «Partita salvata.»; le richieste sono in coda e la scrittura è sempre una sola', (await stato()) === 'Salvataggio in corso…' && (await nScritture()) === 1
      && c.saving && c.waiting === 3 && c.asked === c0.asked + 3 && c.written === c0.written && c.manual === 1, { stato: await stato(), c });
    await lascia(0);                                                 // la prima scrittura finisce bene
    await attendiScritture(2);                                       // e ne parte subito un'altra: la richiesta manuale non era compresa nella prima
    check('finita la prima scrittura NON compare «Partita salvata.» (né «Salvata automaticamente.»): la versione chiesta a mano non è ancora scritta e la riga dice ancora «Salvataggio in corso…»', (await stato()) === 'Salvataggio in corso…', await stato());
    check('…nell\'archivio c\'è soltanto la versione della prima scrittura: il primo ordine', uguali(ordiniScritti(), ['Primo ordine']), ordiniScritti());
    check('…la seconda scrittura è partita da sola e porta tutto quello che era stato chiesto fino a quel momento: i due ordini', uguali(await ordiniDellaScrittura(1), ['Primo ordine', 'Secondo ordine']), await ordiniDellaScrittura(1));
    c = await conta();
    check('…la scrittura è una sola alla volta e restano in coda le richieste non ancora coperte (la seconda automatica e la manuale)', c.saving && c.waiting === 2 && c.written === c0.written + 1, c);
    await lascia(1);
    await attendiStato('Partita salvata.');
    check('finita la seconda scrittura compare «Partita salvata.»', (await stato()) === 'Partita salvata.', await stato());
    await quieto();
    c = await conta();
    check('…l\'archivio ha i due ordini; in tutto sono partite due scritture (non tre) e non resta nulla in coda', uguali(ordiniScritti(), ['Primo ordine', 'Secondo ordine']) && (await nScritture()) === 2 && c.waiting === 0 && c.written === c.asked && !c.saving && c.manual === 0, { ordini: ordiniScritti(), n: await nScritture(), c });

    console.log('— la partita cambia dopo la richiesta manuale: la scrittura porta la versione più recente');
    await nuova();
    await manda('Ordine A');
    await attendiScritture(1);
    await salvaAMano();
    await manda('Ordine B');                                         // dopo la richiesta manuale e mentre la prima scrittura è in corso
    await lascia(0);
    await attendiScritture(2);
    check('finita la prima scrittura la riga dice ancora «Salvataggio in corso…»', (await stato()) === 'Salvataggio in corso…', await stato());
    check('…e la seconda scrittura porta anche l\'ordine B, cioè una versione più recente di quella chiesta a mano', uguali(await ordiniDellaScrittura(1), ['Ordine A', 'Ordine B']) && uguali(ordiniScritti(), ['Ordine A']), [await ordiniDellaScrittura(1), ordiniScritti()]);
    await lascia(1);
    await attendiStato('Salvata automaticamente.');
    await quieto();
    check('finita la seconda scrittura la partita è salvata con tutti e due gli ordini; l\'ultima cosa successa è il salvataggio automatico dell\'ordine B, e la riga dice proprio quello (è vero: c\'è tutto)', uguali(ordiniScritti(), ['Ordine A', 'Ordine B']) && (await stato()) === 'Salvata automaticamente.' && (await nScritture()) === 2, [ordiniScritti(), await stato()]);

    console.log('— due richieste manuali: la riga confermata dalla prima non copre la seconda');
    await nuova();
    await manda('Ordine A');                                         // scrittura 0, in attesa
    await attendiScritture(1);
    await salvaAMano();                                              // richiesta manuale 1
    await lascia(0);                                                 // scrittura 0 finita: non comprendeva la richiesta manuale
    await attendiScritture(2);                                       // scrittura 1, in attesa
    await manda('Ordine B');                                         // la partita cambia mentre scrive
    await salvaAMano();                                              // richiesta manuale 2: chiede una versione più recente di quella della scrittura 1
    await lascia(1);                                                 // scrittura 1 finita: la richiesta manuale 1 è soddisfatta, la 2 no
    await attendiScritture(3);
    check('la prima richiesta manuale è soddisfatta ma la seconda no: la riga resta «Salvataggio in corso…», non dice «Partita salvata.»', (await stato()) === 'Salvataggio in corso…', await stato());
    check('…la scrittura che parte dopo porta anche l\'ordine B (la versione che la seconda richiesta voleva)', uguali(await ordiniDellaScrittura(2), ['Ordine A', 'Ordine B']) && uguali(ordiniScritti(), ['Ordine A']), [await ordiniDellaScrittura(2), ordiniScritti()]);
    await lascia(2);
    await attendiStato('Partita salvata.');
    check('finita anche questa, «Partita salvata.» e nell\'archivio i due ordini', uguali(ordiniScritti(), ['Ordine A', 'Ordine B']) && (await stato()) === 'Partita salvata.', [ordiniScritti(), await stato()]);

    // =============================================================== 2. la prima scrittura fallisce mentre il salvataggio manuale è in coda
    console.log('— la prima scrittura fallisce mentre il salvataggio manuale è in coda: errore, nessuna perdita, nuovo tentativo con lo stato più recente');
    c0 = await nuova();
    const prima = documento();
    await manda('Ordine A');                                         // scrittura 0, in attesa
    await attendiScritture(1);
    await manda('Ordine B');
    await salvaAMano();                                              // il salvataggio manuale si accoda
    check('con la scrittura ancora in corso «Salva partita» dice «Salvataggio in corso…»', (await stato()) === 'Salvataggio in corso…', await stato());
    await fallisci(0, 'disco pieno');
    await attendiStato('Salvataggio non riuscito.');
    c = await conta();
    check('la prima scrittura fallisce: il salvataggio manuale in coda mostra l\'errore e non «Partita salvata.»', (await stato()) === 'Salvataggio non riuscito.', await stato());
    check('…l\'errore arriva dopo la sola scrittura fallita: nessuna ripetizione di nascosto', (await nScritture()) === 1 && !c.saving, c);
    check('…nell\'archivio c\'è ancora il documento di prima, senza gli ordini', uguali(documento(), prima) && !(ordiniScritti() || []).includes('Ordine A'), ordiniScritti());
    check('…la partita non ha perso niente: i due ordini sono ancora in coda, nell\'elenco e nel documento che se ne farebbe, e tutte le richieste sono chiuse (nessuna in attesa)', uguali(await ordiniInCoda(), ['Ordine A', 'Ordine B'])
      && uguali(await ev(() => window.__t.buildSavePayload().game.pending), ['Ordine A', 'Ordine B']) && (await page.$$eval('#queueList li', l => l.length)) === 2 && c.waiting === 0 && c.manual === 0 && c.written === c0.written && c.asked === c0.asked + 3, c);
    await manda('Ordine C');                                         // la partita va avanti: la richiesta nuova scrive lo stato com'è adesso
    await attendiScritture(2);
    check('il tentativo dopo scrive lo stato più recente: ci sono anche gli ordini che prima non si erano salvati, e quello fatto nel frattempo', uguali(await ordiniDellaScrittura(1), ['Ordine A', 'Ordine B', 'Ordine C']), await ordiniDellaScrittura(1));
    await salvaAMano();                                              // e il salvataggio manuale di nuovo
    check('«Salva partita» di nuovo: «Salvataggio in corso…»', (await stato()) === 'Salvataggio in corso…', await stato());
    await lascia(1);                                                 // finita la scrittura automatica; la richiesta manuale non era compresa
    await attendiScritture(3);
    check('finita la scrittura già in corso non compare «Partita salvata.»: ne serve un\'altra per la richiesta manuale', (await stato()) === 'Salvataggio in corso…' && uguali(ordiniScritti(), ['Ordine A', 'Ordine B', 'Ordine C']), [await stato(), ordiniScritti()]);
    await lascia(2);
    await attendiStato('Partita salvata.');
    check('finita anche l\'ultima: «Partita salvata.» e nell\'archivio i tre ordini', uguali(ordiniScritti(), ['Ordine A', 'Ordine B', 'Ordine C']), ordiniScritti());
    await quieto();

    console.log('— una scrittura fallita non blocca le altre, e «saveGame» dice la verità');
    await nuova();
    const esito1 = ev(() => window.__t.saveGame());                  // la funzione risolve con l'esito, non solo con la riga
    await attendiScritture(1);
    await fallisci(0, 'rete assente');
    check('«saveGame» risolve con «falso» se la scrittura fallisce, e la riga dice l\'errore', (await esito1) === false && (await stato()) === 'Salvataggio non riuscito.', [await esito1, await stato()]);
    const esito2 = ev(() => window.__t.saveGame());
    await attendiScritture(2);
    check('subito dopo un errore si può riprovare: parte una nuova scrittura (la coda non è rimasta bloccata) e, finché non è finita, la riga dice «in corso»', (await stato()) === 'Salvataggio in corso…' && (await nScritture()) === 2, await stato());
    await lascia(1);
    check('«saveGame» risolve con «vero» solo a scrittura avvenuta, e la riga dice «Partita salvata.»', (await esito2) === true && (await stato()) === 'Partita salvata.', [await esito2, await stato()]);
    await quieto();

    // =============================================================== 3. il salvataggio automatico da solo
    console.log('— il salvataggio automatico da solo: se non riesce lo dice, e il prossimo scrive tutto');
    await nuova();
    await manda('Uno');
    await attendiScritture(1);
    await fallisci(0, 'disco pieno');
    await attendiStato('Salvataggio automatico non riuscito: riprova con «Salva partita».');
    check('una scrittura automatica che fallisce lo dice (prima la riga restava ferma su «Salvata automaticamente.»)', (await stato()) === 'Salvataggio automatico non riuscito: riprova con «Salva partita».', await stato());
    check('…e la partita non ha perso l\'ordine: è in coda e nel documento che si salverebbe', uguali(await ordiniInCoda(), ['Uno']) && uguali(await ev(() => window.__t.buildSavePayload().game.pending), ['Uno']));
    await manda('Due');
    await attendiScritture(2);
    await lascia(1);
    await attendiStato('Salvata automaticamente.');
    check('la richiesta dopo scrive tutto quello che c\'è e la riga torna a dire «Salvata automaticamente.»', uguali(ordiniScritti(), ['Uno', 'Due']) && (await stato()) === 'Salvata automaticamente.', [ordiniScritti(), await stato()]);
    await quieto();
    await lancia();                                                  // un archivio che si guasta subito (l'errore non viene da una promessa)
    await manda('Tre');
    await attendiStato('Salvataggio automatico non riuscito: riprova con «Salva partita».');
    c = await conta();
    check('una scrittura che lancia subito un errore vale come una scrittura fallita: la riga lo dice e la coda non resta bloccata', !c.saving && c.waiting === 0 && c.manual === 0, c);
    await tieni();
    await manda('Quattro');
    await attendiScritture(1);
    await lascia(0);
    await attendiStato('Salvata automaticamente.');
    check('tornato l\'archivio, il salvataggio dopo riesce e comprende tutto: i quattro ordini', uguali(ordiniScritti(), ['Uno', 'Due', 'Tre', 'Quattro']), ordiniScritti());
    await quieto();

    // =============================================================== 4. tante richieste, una scrittura
    console.log('— tante richieste mentre si scrive: se ne fa una sola per tutte');
    c0 = await nuova();
    await manda('1');
    await attendiScritture(1);
    for (const t of ['2', '3', '4', '5', '6']) await manda(t);
    c = await conta();
    check('sei richieste e una scrittura in corso: le altre cinque aspettano (non partono cinque scritture)', (await nScritture()) === 1 && c.waiting === 6 && c.asked === c0.asked + 6, c);
    await lascia(0);
    await attendiScritture(2);
    check('finita la prima ne parte una sola, con tutti e sei gli ordini', uguali(await ordiniDellaScrittura(1), ['1', '2', '3', '4', '5', '6']) && (await nScritture()) === 2, await ordiniDellaScrittura(1));
    await lascia(1);
    await attendiStato('Salvata automaticamente.');
    await quieto();
    c = await conta();
    check('…poi non c\'è più nulla in coda, tutto ciò che è stato chiesto è scritto e l\'archivio ha i sei ordini', c.waiting === 0 && c.written === c.asked && uguali(ordiniScritti(), ['1', '2', '3', '4', '5', '6']), { c, ordini: ordiniScritti() });
  } catch (e) {
    // la pagina non ha fatto ciò che la prova aspettava (una scrittura che non parte, una riga che non cambia): la prova non resta appesa, fallisce e lo dice
    check('la prova arriva in fondo: la pagina fa ciò che la prova aspetta, senza restare ferma', false, String(e && e.message ? e.message : e).split('\n')[0].slice(0, 400));
  }

  check('nessun errore della pagina in tutta la prova', errors.length === 0, errors);
  await browser.close();
  process.exit(summary() ? 1 : 0);
})();
