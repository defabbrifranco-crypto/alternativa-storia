// Correzioni di affidabilità della versione 41, dopo la revisione indipendente della versione 40 (commit e2e1601).
// Ogni difetto riprodotto sulla 40 ha qui la sua prova, scritta PRIMA della correzione e fatta girare anche sulla pagina vecchia (PAGE=<copia della 40>) per vedere che fallisce.
// 1) La scadenza che la nazione scrive («SCADENZA: 1,5 mesi»): decimali con virgola e con punto, durate composte («1 mese e 2 settimane», «un anno e mezzo»), numeri in lettere
//    («ventuno giorni»), e nessuna lettura arbitraria di ciò che è ambiguo (segno meno, «non 3 mesi ma 6 mesi», intervalli, limiti): in quei casi la scadenza non si applica.
//    Il gioco deve leggere anche ciò che scrive lui stesso («1 mese e 2 settimane» per sei settimane): per ogni numero di settimane da 1 a 96, scritto e riletto, torna lo stesso.
// 2) La scadenza dentro il gioco (stesse settimane che restano) e la scadenza senza la riga d'esito: se la riga manca o non si legge, la scadenza vale lo stesso quando la questione è ancora
//    aperta, mai sotto «ACCETTATO» o «RIFIUTATO», e senza toccare una decisione già presa (a mano o dal colloquio).
// 3) Gli esiti che si contraddicono: la riga «ESITO» e le parole della nazione. Sotto «ACCETTATO» si diffida di un rifiuto, di «non abbiamo ancora deciso» e di un'accettazione
//    solo parziale; sotto «RIFIUTATO» di un'accettazione netta («Accettiamo integralmente», «Accettiamo la vostra proposta di scambio»), mai di una nazione che prende atto della
//    decisione del giocatore («Accettiamo il vostro rifiuto»). In caso di contraddizione la trattativa resta aperta e il giocatore è avvisato; la sua scelta a mano non si tocca.
// 4) I salvataggi delle versioni precedenti: salvataggi VERI, scritti dalle pagine dalla 29 alla 40 (tests/fixtures/salvataggi-versioni-precedenti.json, fatti da
//    tests/fixtures/genera-salvataggi-vecchi.js). Ognuno si carica nella pagina attuale su una COPIA (il file non si tocca), i campi si ritrovano uguali, il salvataggio riscritto si
//    ricarica identico, e «Avanza» funziona. Le trattative aperte della 40 mantengono le settimane che restano.
// 5) Le proroghe ripetute: una nazione che sposta il termine a ogni colloquio non tiene aperta una trattativa all'infinito. Una trattativa resta aperta al massimo due anni (96 settimane)
//    dal giorno in cui è nata, qualunque sia il numero di proroghe; il giocatore è avvisato quando il termine chiesto è più lungo di quello che resta. Il tetto vale anche dopo il
//    salvataggio e la ricarica (per la strada vera: banner «Partita salvata» e «Continua», a ogni giro) e con un salvataggio manomesso.
// 6) Gli effetti sulle relazioni si applicano una volta sola: una trattativa chiusa dal colloquio o a mano, scaduta, una proposta del giocatore, un turno che fallisce e si ripete, i contatti e il
//    campo «relazioni» del motore. Con un limite che la pagina non può togliere: se il motore ripete da sé in «relazioni» ciò che il gioco ha già applicato, la pagina non può accorgersene.
// 7) La dimensione della richiesta al motore nel caso peggiore combinato: tre messaggi e tre trattative lunghi quanto si può, e poi tutti i tetti pieni insieme (ordini, riassunto del
//    mondo, colloqui, quaderni, ordini già eseguiti). Si misura con i numeri veri della pagina e si fissa un soffitto poco sopra: se una modifica futura gonfia la richiesta, la prova lo dice.
// Le attese sono scritte qui, a mano, e non lette dalla pagina.
const fs = require('fs');
const path = require('path');
const { launch, check, summary } = require('./harness');

const FILE = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'data', 'states_1960.json'), 'utf8'));
const NOME = Object.fromEntries(FILE.states.map(s => [s.id, s.name]));
const PL = 'ITA';
const TURN = (extra = {}) => Object.assign({ evento_titolo: 'Titolo di prova', narrativa: 'Narrativa di prova.', riepilogo_mondo: 'Riepilogo di prova.',
  nuovo_anno: 'gennaio 1961', stabilita: 55, economia: 55, esercito: 55, prestigio: 55, cambi_territoriali: [], cambi_controllo: [], segnaposto: [] }, extra);
const MSG = (da, tipo, peso, testo) => ({ da, tipo, peso, testo });
const TESTO1 = 'Proponiamo un patto di amicizia.', TESTO2 = 'Attendiamo i documenti.', TESTO3 = 'Vorremmo incontrarvi.';
const M3 = [MSG('PAK', 'accordo', 3, TESTO1), MSG('FRA', 'richiesta', 2, TESTO2), MSG('GBR', 'colloquio', 2, TESTO3)];

(async () => {
  const store = {};                                                // ciò che la pagina scrive nel «database» finto: store['save/expansion-africa-oceania-1960'] è l'ultimo salvataggio
  const { browser, page, errors } = await launch({ width: 640, height: 1100, mobile: false, store });
  page.setDefaultTimeout(8000);
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const restart = c => ev(c => { window.__queue.length = 0; window.__textQueue.length = 0; window.__prompts.length = 0; window.__t.resetGame(); window.__t.startFixedScenarioGame(c); }, c);
  const queueJson = v => ev(v => { window.__queue.push(v); }, v);
  const spinnerOff = () => page.waitForFunction(() => document.getElementById('thinking').classList.contains('hidden'));
  const advance = async () => { await page.click('#advanceBtn'); await spinnerOff(); };
  const turn = async (extra, salto) => { await page.click('#tabActions'); if (salto) await page.selectOption('#jump', salto); await queueJson(TURN(extra)); await advance(); if (salto) await page.selectOption('#jump', '1 mese'); };
  const conMessaggi = async (list = M3) => { await restart(PL); await turn({ messaggi: list }); };
  const inbox = () => ev(() => JSON.parse(JSON.stringify(window.__t.getState().inbox)));
  const neg = () => ev(() => JSON.parse(JSON.stringify(window.__t.getState().neg)));
  const prompts = () => ev(() => window.__prompts.map(p => (Array.isArray(p) ? p.map(m => ({ role: m.role, content: m.content })) : String(p))));
  const ultimoTurno = async () => (await prompts()).filter(x => typeof x === 'string').at(-1);
  const clicca = async (id, act) => { await page.click('#tabActions'); await page.click(`#msgList button[data-id="${id}"][data-act="${act}"]`); };
  const cliccaN = async (id, act) => { await page.click('#tabActions'); await page.click(`#negList button[data-id="${id}"][data-act="${act}"]`); };
  const bolle = () => ev(() => [...document.getElementById('diploLog').children].map(n => n.textContent.replace(/\s+/g, ' ').trim()));
  const dici = async (risposta, frase = 'Allora?') => {
    await ev(() => { window.__d = window.__deferred(); window.__textQueue.push(window.__d.p); });
    await page.fill('#diploInput', frase); await page.click('#diploSendBtn');
    await page.waitForFunction(() => window.__t.getDiploBusy());
    await ev(t => { window.__d.res({ text: t }); }, risposta);
    await page.waitForFunction(() => document.getElementById('diploThinking').classList.contains('hidden') && !window.__t.getDiploBusy());
  };
  const uguali = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const esito = () => page.textContent('#diploOutcome');
  const diploState = () => ev(() => JSON.parse(JSON.stringify(window.__t.getState().diplo)));
  // una tabella di scadenze: ogni riga è [testo scritto dalla nazione, settimane attese]; si dice quali righe non tornano
  const letto = casi => ev(c => c.map(([v]) => window.__t.deadlineWeeks(v)), casi);
  const tabella = async (nome, casi) => {
    const got = await letto(casi);
    const male = casi.map((x, i) => `«${x[0]}»: atteso ${x[1]}, letto ${got[i]}`).filter((_, i) => got[i] !== casi[i][1]);
    check(`${nome} (${casi.length} casi)`, male.length === 0, male);
  };

  check('la pagina si carica senza errori', errors.length === 0, errors);
  check('ci sono i ganci di prova usati qui', await ev(() => ['deadlineWeeks', 'takeDeadline', 'splitReply', 'fmtWeeks', 'jumpWeeks', 'negotiationPlan'].every(k => typeof window.__t[k] === 'function')));

  // =============================================================== 1. la scadenza scritta dalla nazione
  console.log('— la scadenza scritta dalla nazione: i casi della revisione indipendente');
  const CASI = [
    ['1,5 mesi', 6, 'decimale con la virgola (la 40 leggeva «5 mesi» = 20 settimane)'],
    ['0,5 mesi', 2, 'mezzo mese (la 40: 20)'],
    ['1.5 mesi', 6, 'decimale con il punto (la 40: 20)'],
    ['Un anno e mezzo', 72, 'un anno e mezzo = 48 + 24 (la 40: 48)'],
    ['2 mesi e 2 settimane', 10, 'durata composta (la 40: 8)'],
    ['Ventuno giorni', 3, 'numero in lettere che non era nell\'elenco (la 40: non si leggeva)'],
    ['-3 mesi', 0, 'con il segno meno non è un valore valido (la 40: 12)'],
    ['Non 3 mesi ma 6 mesi', 0, 'negazione e due durate: è ambigua, non si applica (la 40: 12)'],
    ['1 mese e 2 settimane', 6, 'è come il gioco stesso scrive sei settimane (la 40: 4)'],
    ['6 settimane', 6, 'sei settimane: la prova di controllo, che la 40 leggeva già giusta'],
  ];
  const lettiCasi = await letto(CASI);
  CASI.forEach(([v, att, perche], i) => check(`«${v}» vale ${att === 0 ? '«non valida», non si applica' : att + ' settimane'}: ${perche}`, lettiCasi[i] === att, lettiCasi[i]));

  console.log('— le scadenze: decimali, composte, in lettere, ambigue');
  await tabella('i decimali, con la virgola e con il punto, si moltiplicano per l\'unità e si arrotondano alla settimana', [
    ['2,5 mesi', 10], ['2.5 mesi', 10], ['0,25 anni', 12], ['1,25 anni', 60], ['1,5 anni', 72], ['0,5 anni', 24], ['0,5 settimane', 1], ['2,5 settimane', 3], ['1,50 mesi', 6], ['3,5 mesi', 14],
    ['0,1 mesi', 0], ['0,2 mesi', 1], ['1,5 giorni', 0], ['10,5 giorni', 2], ['1,5 mesi circa', 6], ['più o meno 3 mesi', 12], ['piu o meno tre mesi e mezzo', 14], ['PIÙ O MENO 1,5 mesi', 6], ['più   o   meno 3 mesi', 12], ['Più  o meno tre mesi', 12], ['più o meno\t3 mesi', 12], ['più o meno\n3 mesi', 12], ['entro 1,5 mesi', 6], ['IN TRATTATIVA, 1,5 mesi', 6], ['in trattativa 0,5 mesi', 2]]);
  await tabella('i decimali che non si capiscono non si applicano (punto senza cifra prima, migliaia, troppe cifre)', [
    [',5 mesi', 0], ['.5 mesi', 0], ['1,500 mesi', 0], ['1.000 giorni', 0], ['2,000 settimane', 0], ['1,5,3 mesi', 0], ['1,125 anni', 0]]);
  await tabella('le durate composte si sommano nelle loro unità (anno 48, mese 4, settimana 1, giorno 1/7), una volta sola, arrotondate in fondo', [
    ['1 mese e 2 settimane', 6], ['2 mesi e 2 settimane', 10], ['3 mesi e 1 settimana', 13], ['un mese e due settimane', 6], ['un mese e mezzo', 6], ['due mesi e mezzo', 10], ['3 mesi e mezzo', 14],
    ['un anno e mezzo', 72], ['1 anno e mezzo', 72], ['un anno e due mesi', 56], ['1 anno e 6 mesi', 72], ['un anno e un mese', 52], ['1 anno, 2 mesi e 3 settimane', 59], ['una settimana e mezza', 2],
    ['un mese e tre giorni', 4], ['3 mesi e 15 giorni', 14], ['2 anni e 3 mesi', 96], ['3 mesi + 2 settimane', 14], ['1 mese 2 settimane', 6], ['un mese, due settimane', 6], ['mezz\'anno', 24],
    ['mezzo mese', 2], ['mezza settimana', 1], ['mezzo anno e due mesi', 32], ['un mese e 10 giorni', 5]]);
  await tabella('le durate composte sbagliate o in conflitto non si applicano (unità ripetute, in disordine, «e mezzo» su un decimale)', [
    ['3 mesi e 6 mesi', 0], ['2 settimane e 1 mese', 0], ['3 mesi e 2 anni', 0], ['1,5 mesi e mezzo', 0], ['mezzo mese e mezzo', 0], ['1 anno e 2', 0], ['3 mesi e poi 2 anni', 0],
    ['2 mesi e 4 settimane', 0], ['1 anno e 12 mesi', 0], ['3 mesi e 14 settimane', 0]]);
  await tabella('i numeri in lettere si leggono tutti: unità, dieci-diciannove, decine e composti con elisione, con e senza accento, e le centinaia', [
    ['ventuno giorni', 3], ['ventotto giorni', 4], ['trentuno giorni', 4], ['quarantacinque giorni', 6], ['sessanta giorni', 9], ['novanta giorni', 13], ['centoventi giorni', 17],
    ['diciotto mesi', 72], ['venti settimane', 20], ['ventidue settimane', 22], ['ventitré settimane', 23], ['trentatré settimane', 33], ['quindici giorni', 2], ['tredici mesi', 52], ['sedici settimane', 16],
    ['diciannove mesi', 76], ['quarantotto settimane', 48], ['quaranta settimane', 40], ['novantasei settimane', 96], ['dodici mesi', 48], ['sei mesi', 24], ['sette settimane', 7], ['dieci mesi', 40],
    ['undici settimane', 11], ['trenta giorni', 4], ['trentasei mesi', 96], ['venticinque mesi', 96], ['centottanta giorni', 26], ['duecento giorni', 29], ['un\'anno', 48],
    ['UN ANNO E MEZZO', 72], ['Ventuno Giorni', 3]]);
  await tabella('«un», «una» e «sei» contano come numero solo davanti a un\'unità: in «una scadenza di tre mesi» o «come sei» non sono numeri', [
    ['una scadenza di tre mesi', 12], ['la scadenza è di sei mesi', 24], ['se sei d\'accordo, tre mesi', 12], ['uno di questi tre mesi', 12], ['una', 0], ['sei', 0], ['un', 0]]);
  await tabella('ciò che è ambiguo non si applica: negazioni, segno meno, intervalli, alternative, limiti, date, ripetizioni', [
    ['Non 3 mesi ma 6 mesi', 0], ['non 3 mesi', 0], ['6 mesi, non 3', 0], ['non prima di 3 mesi', 0], ['non oltre 3 mesi', 0], ['-3 mesi', 0], ['−3 mesi', 0], ['–3 mesi', 0], ['(-3 mesi)', 0], ['-tre mesi', 0],
    ['tra 3 e 6 mesi', 0], ['3-6 mesi', 0], ['3 – 6 mesi', 0], ['3 o 4 mesi', 0], ['3 mesi o 6 mesi', 0], ['3 mesi / 6 mesi', 0], ['3 mesi - 6 mesi', 0], ['almeno 3 mesi', 0], ['oltre 3 mesi', 0],
    ['più di 3 mesi', 0], ['meno di 3 mesi', 0], ['più o meno di 3 mesi', 0], ['più o meno   di 3 mesi', 0], ['più o meno\tdi 3 mesi', 0], ['più   o   meno  di 3 mesi', 0], ['poco più di 3 mesi', 0], ['minimo 3 mesi', 0], ['ogni 3 mesi', 0], ['entro il 12 marzo', 0], ['3 mesi (entro il 12 marzo)', 0], ['anno 1962', 0], ['3 mesi, ma si può rivedere', 0]]);
  await tabella('due modi di dire la stessa durata fra parentesi o con «cioè» non sono un conflitto; due durate diverse sì, e una durata più piccola attaccata a una più grande senza stare nell\'unità non è una somma', [
    ['6 mesi (24 settimane)', 24], ['6 mesi, cioè 24 settimane', 24], ['1 mese e 2 settimane (6 settimane)', 6], ['1 anno (12 mesi)', 48], ['6 mesi (20 settimane)', 0], ['1 anno (52 settimane)', 0], ['3 mesi, 14 settimane', 0], ['3 mesi, 12 settimane', 0]]);
  await tabella('la scadenza dentro la riga d\'esito, con trattini e virgole di mezzo, si legge come prima', [
    ['in trattativa, 3 mesi', 12], ['IN TRATTATIVA - 3 mesi', 12], ['IN TRATTATIVA — 3 mesi', 12], ['IN TRATTATIVA (3 mesi)', 12], ['in trattativa,3 mesi', 12], ['in trattativa fino a 3 mesi', 12], ['in trattativa', 0]]);
  await tabella('le forme di prima non cambiano: cifre e parole, maiuscole e spazi, «entro», «circa», tetto di due anni, giorni arrotondati, valori che non sono scadenze', [
    ['3 mesi', 12], ['tre mesi', 12], ['TRE MESI', 12], ['  Tre   Mesi  ', 12], ['tre mesi?', 12], ['entro 3 mesi', 12], ['tra tre mesi circa', 12], ['1 anno', 48], ['un anno', 48], ['12 mesi', 48],
    ['due anni', 96], ['tre anni', 96], ['200 mesi', 96], ['100 settimane', 96], ['100 anni', 96], ['48 settimane', 48], ['2 settimane', 2], ['una settimana', 1], ['otto settimane', 8], ['un mese', 4],
    ['mezzo anno', 24], ['6 mesi', 24], ['sei mesi', 24], ['ventiquattro mesi', 96], ['10 giorni', 1], ['3 giorni', 0], ['un giorno', 0], ['0 mesi', 0], ['domani', 0], ['presto', 0], ['', 0], [null, 0],
    [undefined, 0], [42, 0], [{}, 0], ['fra tre mesi', 12], ['in 3 mesi', 12], ['per 3 mesi', 12], ['3 mesi da oggi', 12]]);

  // quello che il gioco scrive, il gioco lo deve leggere: per ogni numero di settimane da 1 a 96, scritto con la sua funzione e riletto
  const giro = await ev(() => { const o = []; for (let n = 1; n <= 96; n++) { const s = window.__t.fmtWeeks(n); o.push([n, s, window.__t.deadlineWeeks(s)]); } return o; });
  check('per ogni numero di settimane da 1 a 96, la frase che il gioco scrive («1 mese e 2 settimane», «11 mesi e 3 settimane», «2 anni»…) si rilegge con lo stesso numero (96 casi)',
    giro.every(([n, , r]) => r === n), giro.filter(([n, , r]) => r !== n).map(([n, s, r]) => `${n} → «${s}» → ${r}`));
  check('…e anche con le maiuscole, con un punto in fondo, tra virgolette e in una riga «SCADENZA»', await ev(() => { const T = window.__t; let ok = true;
    for (let n = 1; n <= 96; n++) { const s = T.fmtWeeks(n);
      ok = ok && T.deadlineWeeks(s.toUpperCase()) === n && T.deadlineWeeks(s + '.') === n && T.deadlineWeeks('«' + s + '»') === n && T.takeDeadline('Ok.\nSCADENZA: ' + s).weeks === n && T.splitReply('Ok.\nSCADENZA: ' + s + '\nESITO: IN TRATTATIVA').weeks === n; }
    return ok; }));

  // =============================================================== 2. dentro il gioco: il termine fissato, quello che resta dopo il salto, quello che legge il motore
  console.log('— la scadenza dentro il gioco: stesso termine, stesse settimane che restano');
  // il caso della revisione: dopo un salto di un mese («1 mese» = 4 settimane) una trattativa da sei settimane ne ha ancora due, qualunque sia il modo di scriverle
  const FORME = ['6 settimane', '1,5 mesi', '1 mese e 2 settimane', 'un mese e mezzo', '1.5 mesi'];
  const esiti = [];
  for (const f of FORME) {
    await conMessaggi();
    await clicca('m1', 'reply');
    await dici(`Ne parliamo.\nSCADENZA: ${f}\nESITO: IN TRATTATIVA`, 'Parliamone');
    const m1 = (await inbox())[0], nota = (await bolle()).at(-1);
    await turn({ messaggi: [] });
    const n = await neg(), P = await ultimoTurno();
    esiti.push({ f, left: m1.left, nota, neg: n.map(x => [x.id, x.left]), motore: (P.match(/dopo questo periodo restano ([^.]*)\./) || [])[1] });
  }
  const ATT = { left: 6, nota: `${NOME.PAK} fissa un termine: 1 mese e 2 settimane.`, neg: [['m1', 2]], motore: '2 settimane' };
  FORME.forEach((f, i) => check(`«SCADENZA: ${f}» fissa sei settimane: nel colloquio il gioco dice «1 mese e 2 settimane», dopo un mese di salto ne restano 2, la trattativa è aperta e il motore legge «restano 2 settimane»`,
    uguali({ left: esiti[i].left, nota: esiti[i].nota, neg: esiti[i].neg, motore: esiti[i].motore }, ATT), esiti[i]));

  // la scadenza nella riga d'esito, e il rinnovo in una trattativa già aperta con quello che il gioco ha scritto al motore
  await conMessaggi();
  await clicca('m1', 'reply');
  await dici('Ne parliamo.\nESITO: IN TRATTATIVA, 1,5 mesi', 'Parliamone');
  check('«ESITO: IN TRATTATIVA, 1,5 mesi» fissa sei settimane (la 40 leggeva «5 mesi»: 20 settimane)', (await inbox())[0].left === 6, (await inbox())[0]);
  await conMessaggi();
  await clicca('m1', 'reply');
  await dici('Ne parliamo.\nSCADENZA: 10 settimane\nESITO: IN TRATTATIVA', 'Parliamone');
  await turn({ messaggi: [] });
  const P10 = await ultimoTurno();
  const frase = (P10.match(/dopo questo periodo restano ([^.]*)\./) || [])[1];
  check('con dieci settimane fissate e un mese passato, il gioco scrive al motore «restano 1 mese e 2 settimane» (sei)', frase === '1 mese e 2 settimane', frase);
  check('se la nazione rimanda al gioco quella frase nella riga «SCADENZA», la trattativa resta di sei settimane (la 40 la leggeva come 4)', await ev(f => window.__t.deadlineWeeks(f), frase) === 6);
  await cliccaN('m1', 'reply');
  await dici('Resta così.\nSCADENZA: ' + frase + '\nESITO: IN TRATTATIVA', 'E allora?');
  const nRin = await neg();
  check('…e nella trattativa aperta il rinnovo la lascia a 6 settimane, senza una nota sul termine (non è cambiato: la 40 la portava a 4 e lo scriveva)', nRin.length === 1 && nRin[0].left === 6 && (await bolle()).at(-1) === 'Resta così.', [nRin, await bolle()]);
  await dici('Un anno e mezzo, allora.\nSCADENZA: un anno e mezzo\nESITO: IN TRATTATIVA', 'Con calma');
  check('«un anno e mezzo» in una trattativa aperta: 72 settimane, e la nota dice «18 mesi»', (await neg())[0].left === 72 && (await bolle()).at(-1) === `${NOME.PAK} fissa un termine: 18 mesi.`, [(await neg())[0], await bolle()]);

  // le scadenze ambigue non si applicano: il termine resta com'era e nel colloquio non c'è la nota «fissa un termine»
  const AMB = ['Non 3 mesi ma 6 mesi', '-3 mesi', 'tra 3 e 6 mesi', 'almeno 3 mesi'];
  const ambigue = [];
  for (const f of AMB) {
    await conMessaggi();
    await clicca('m1', 'reply');
    await dici(`Vediamo.\nSCADENZA: ${f}\nESITO: IN TRATTATIVA`, 'Quanto tempo?');
    const m1 = (await inbox())[0], b = await bolle();
    ambigue.push({ f, haLeft: 'left' in m1, aperto: m1.talk === true && m1.decision === '', b });
  }
  AMB.forEach((f, i) => check(`«SCADENZA: ${f}» è ambigua: non si applica (restano i sei mesi di prima, nessuna nota sul termine) e il messaggio resta in colloquio`,
    !ambigue[i].haLeft && ambigue[i].aperto && !ambigue[i].b.some(x => x.includes('fissa un termine')), ambigue[i]));
  await conMessaggi();
  await clicca('m1', 'reply');
  await dici('Ne parliamo.\nSCADENZA: 3 mesi\nESITO: IN TRATTATIVA', 'Parliamone');
  await dici('Cambio idea.\nSCADENZA: -2 mesi\nESITO: IN TRATTATIVA', 'Davvero?');
  check('una scadenza ambigua in un colloquio che ha già un termine non lo cambia (restano le 12 settimane di prima)', (await inbox())[0].left === 12, (await inbox())[0]);

  // =============================================================== 2b. la scadenza senza la riga d'esito
  console.log('— la scadenza scritta senza la riga d\'esito: vale se la questione è ancora aperta');
  // le attese: senza riga d'esito (o con una riga che non si legge) la questione resta com'è e una scadenza che si legge vale; sotto «ACCETTATO» o «RIFIUTATO» non vale mai;
  // una scadenza che non si legge o è ambigua non vale in nessun caso
  const SR2 = [
    ['senza riga d\'esito, con una scadenza che si legge', 'Va bene.\nSCADENZA: 3 mesi', 'Va bene.', '', 12],
    ['…con un decimale o una durata composta', 'Va bene.\nSCADENZA: 1,5 mesi', 'Va bene.', '', 6],
    ['…con la scadenza dopo una riga vuota e la riga in minuscolo', 'Va bene.\n\nscadenza: 2 settimane', 'Va bene.', '', 2],
    ['una riga d\'esito che non si legge lascia la questione com\'è: la scadenza vale', 'Va bene.\nSCADENZA: 3 mesi\nESITO: boh', 'Va bene.', '', 12],
    ['…e anche con la scadenza dopo la riga che non si legge', 'Va bene.\nESITO: boh\nSCADENZA: 3 mesi', 'Va bene.', '', 12],
    ['nella stessa riga delle parole non è una riga a sé: non vale e resta scritta', 'Va bene. SCADENZA: 3 mesi', 'Va bene. SCADENZA: 3 mesi', '', 0],
    ['senza riga d\'esito e con una scadenza che non si legge: niente', 'Va bene.\nSCADENZA: presto', 'Va bene.', '', 0],
    ['senza riga d\'esito e con una scadenza ambigua («non 3 mesi ma 6 mesi»): niente', 'Va bene.\nSCADENZA: non 3 mesi ma 6 mesi', 'Va bene.', '', 0],
    ['senza riga d\'esito e con una scadenza negativa: niente', 'Va bene.\nSCADENZA: -3 mesi', 'Va bene.', '', 0],
    ['«IN TRATTATIVA» come prima', 'Va bene.\nSCADENZA: 3 mesi\nESITO: IN TRATTATIVA', 'Va bene.', 'open', 12],
    ['sotto «ACCETTATO» non vale: la questione è chiusa', 'Va bene.\nSCADENZA: 3 mesi\nESITO: ACCETTATO', 'Va bene.', 'accept', 0],
    ['sotto «RIFIUTATO» non vale: la questione è chiusa', 'No.\nSCADENZA: 3 mesi\nESITO: RIFIUTATO', 'No.', 'refuse', 0],
    ['solo parole, senza nessuna riga', 'Va bene.', 'Va bene.', '', 0]
  ];
  const sr2 = await ev(c => c.map(([, v]) => window.__t.splitReply(v)), SR2);
  SR2.forEach(([nome, , testo, esitoAtteso, sett], i) => check(`la risposta della nazione si divide in testo, esito e scadenza: ${nome}`, sr2[i].text === testo && sr2[i].outcome === esitoAtteso && sr2[i].weeks === sett, [sr2[i], testo, esitoAtteso, sett]));

  // dentro il gioco: un colloquio su un messaggio, la nazione scrive la scadenza e dimentica la riga d'esito
  await conMessaggi();
  await clicca('m1', 'reply');
  await dici('Ne parliamo.\nSCADENZA: 3 mesi', 'Parliamone');
  const m1sr = (await inbox())[0], bsr = await bolle(), dsr = await diploState();
  check('senza riga d\'esito la scadenza si applica: 12 settimane, la nota dice «3 mesi», il messaggio non è deciso e il giocatore è avvisato che l\'esito manca', m1sr.left === 12 && m1sr.decision === '' && m1sr.talk === true && bsr.at(-1) === `${NOME.PAK} fissa un termine: 3 mesi.` && bsr.at(-2) === 'Ne parliamo.' && dsr.noVerdict === true, [m1sr, bsr, dsr.noVerdict]);
  await turn({ messaggi: [] });
  const nsr = await neg(), Psr = await ultimoTurno();
  check('…e all\'«Avanza» di un mese è una trattativa aperta con 8 settimane, e il motore legge «restano 2 mesi» (la 40 le dava i sei mesi di sempre: 20 settimane)', nsr.length === 1 && nsr[0].left === 8 && (Psr.match(/dopo questo periodo restano ([^.]*)\./) || [])[1] === '2 mesi', [nsr, (Psr.match(/dopo questo periodo restano ([^.]*)\./) || [])[1]]);
  // il rinnovo in una trattativa già aperta, ancora senza riga d'esito
  await cliccaN('m1', 'reply');
  await dici('Facciamo due mesi.\nSCADENZA: 2 mesi', 'E se servisse di più?');
  check('in una trattativa già aperta una nuova scadenza senza riga d\'esito la sposta (8 settimane da ora) e lo scrive nel colloquio', (await neg())[0].left === 8 && (await bolle()).at(-1) === 'Facciamo due mesi.', [await neg(), await bolle()]);
  await dici('Meglio quattro mesi.\nSCADENZA: 4 mesi', 'Davvero?');
  check('…e se è diversa dalla precedente la nota lo dice: 16 settimane', (await neg())[0].left === 16 && (await bolle()).at(-1) === `${NOME.PAK} fissa un termine: 4 mesi.`, [await neg(), await bolle()]);

  // una scadenza che non si legge, senza riga d'esito: non cambia nulla e non c'è nessuna nota sul termine
  await conMessaggi();
  await clicca('m1', 'reply');
  await dici('Vediamo.\nSCADENZA: quando sarà il momento', 'Quando?');
  check('senza riga d\'esito e con una scadenza che non si legge il termine non cambia (restano i sei mesi) e nel colloquio non c\'è la nota del termine', !('left' in (await inbox())[0]) && !(await bolle()).some(x => x.includes('fissa un termine')), [(await inbox())[0], await bolle()]);

  // le decisioni definitive e quelle a mano non si toccano
  await conMessaggi();
  await clicca('m1', 'accept');                                    // il giocatore ha accettato a mano
  await clicca('m1', 'reply');
  await dici('Ne riparliamo.\nSCADENZA: 3 mesi', 'Allora?');
  const mHand = (await inbox())[0];
  check('una decisione presa a mano non si tocca: senza riga d\'esito la scadenza non si applica, il messaggio resta accettato dal giocatore', mHand.decision === 'accept' && !mHand.auto && !('left' in mHand) && !(await bolle()).some(x => x.includes('fissa un termine')), [mHand, await bolle()]);
  await conMessaggi();
  await clicca('m1', 'reply');
  await dici('Accordo fatto.\nESITO: ACCETTATO', 'Allora?');       // il colloquio ha già concluso: decisione automatica
  await dici('Ne riparliamo.\nSCADENZA: 3 mesi', 'E il termine?');
  const mAuto = (await inbox())[0];
  check('un esito già dato dal colloquio non si riapre con una scadenza senza riga d\'esito: il messaggio resta accettato e senza termine', mAuto.decision === 'accept' && mAuto.auto === true && !('left' in mAuto) && !(await bolle()).some(x => x.includes('fissa un termine')), [mAuto, await bolle()]);
  await conMessaggi();
  await clicca('m1', 'reply');
  await dici('Rifiutiamo.\nSCADENZA: 3 mesi\nESITO: RIFIUTATO', 'Allora?');
  check('con «RIFIUTATO» la scadenza non si applica (come prima) e il messaggio è rifiutato', (await inbox())[0].decision === 'refuse' && !('left' in (await inbox())[0]), (await inbox())[0]);

  // =============================================================== 3. la riga d'esito e le parole che si contraddicono
  console.log('— gli esiti che si contraddicono: la riga dice una cosa, le parole un\'altra');
  const MOTIVO = { refuse: 'c\'è un rifiuto', accept: 'c\'è un\'accettazione', defer: 'la decisione non è ancora presa', mixed: 'l\'accettazione è solo parziale o con delle riserve' };
  const NOTA = (riga, motivo, verbo = 'resta') => `La riga di esito di Pakistan dice «${riga === 'ACCETTATO' ? 'accettato' : 'rifiutato'}», ma nelle sue parole ${MOTIVO[motivo]}: non conta come esito. Il messaggio di Pakistan ${verbo} in trattativa: decidi tu con «Accetta» o «Rifiuta» nella posta.`;
  const STATO_CLASH = 'La risposta di Pakistan e la sua riga di esito non concordano: non conta come esito. In trattativa: puoi continuare il colloquio o scegliere «Accetta» o «Rifiuta» nella posta.';
  const NOTA_ESITO = parola => `Esito del colloquio: il messaggio di Pakistan è ${parola}. Avrà effetto quando fai avanzare il tempo; i pulsanti nella posta lo cambiano.`;
  const caso = async (riga, testo) => {                 // una partita nuova, un colloquio sul messaggio del Pakistan, la risposta «testo» con la riga «ESITO: riga»
    await conMessaggi();
    await clicca('m1', 'reply');
    await dici(`${testo}\nESITO: ${riga}`, 'Allora?');
    const a = (await inbox())[0], b = await bolle();
    return { decision: a.decision, auto: !!a.auto, noVerdict: (await diploState()).noVerdict, parole: b.at(-2), nota: b.at(-1), stato: await esito() };
  };
  // i quattro casi della revisione e i due controlli: le parole e la riga si contraddicono, il messaggio non si decide da solo e il giocatore lo sa
  const SEGNALATI = [
    ['ACCETTATO', 'Non intendiamo dare seguito alla richiesta.', 'refuse', 'revisione: «non intendiamo dare seguito» sotto «ACCETTATO»'],
    ['ACCETTATO', 'Non abbiamo ancora deciso.', 'defer', 'revisione: «non abbiamo ancora deciso» sotto «ACCETTATO»'],
    ['ACCETTATO', 'Accettiamo il principio, ma rifiutiamo le condizioni.', 'mixed', 'revisione: accettazione condizionata sotto «ACCETTATO»'],
    ['RIFIUTATO', 'Accettiamo integralmente.', 'accept', 'revisione: «accettiamo integralmente» sotto «RIFIUTATO»'],
    ['RIFIUTATO', 'Accettiamo la vostra proposta di scambio.', 'accept', 'controllo: accettazione netta di una proposta sotto «RIFIUTATO»'],
  ];
  for (const [riga, testo, motivo, perche] of SEGNALATI) {
    const c = await caso(riga, testo);
    check(`${perche}: «${testo}» + «ESITO: ${riga}» non decide il messaggio (resta in trattativa), il colloquio porta il segno «clash» e il giocatore legge la nota`,
      c.decision === '' && !c.auto && c.noVerdict === 'clash' && c.parole === testo && c.nota === NOTA(riga, motivo) && c.stato === STATO_CLASH, c);
  }
  // i falsi positivi da evitare: una nazione che prende atto della decisione del giocatore, un'accettazione con una clausola d'uscita, un modo di dire
  const VALGONO = [
    ['RIFIUTATO', 'Accettiamo il vostro rifiuto.', 'refuse', 'controllo: la nazione accetta il rifiuto del giocatore'],
    ['RIFIUTATO', 'Accettiamo la vostra decisione.', 'refuse', 'la nazione accetta la decisione del giocatore'],
    ['RIFIUTATO', 'Prendiamo atto della vostra decisione.', 'refuse', 'la nazione prende atto'],
    ['RIFIUTATO', 'Va bene, ne prendiamo atto.', 'refuse', 'un «va bene» di cortesia'],
    ['RIFIUTATO', 'Accettiamo il principio, ma rifiutiamo le condizioni.', 'refuse', 'parole miste che, in fondo, rifiutano: la riga «RIFIUTATO» regge'],
    ['ACCETTATO', 'Accettiamo, ma se l\'accordo non esce in tre mesi, ci tireremo indietro.', 'accept', 'il caso vero del Pakistan: accetta e dice come uscire'],
    ['ACCETTATO', 'Perfetto, ci pensiamo noi alla logistica.', 'accept', '«ci pensiamo noi» non è un rinvio'],
    ['ACCETTATO', 'Accettiamo la proposta alle condizioni indicate.', 'accept', '«alle condizioni indicate» non è una riserva'],
  ];
  for (const [riga, testo, scelta, perche] of VALGONO) {
    const c = await caso(riga, testo);
    check(`${perche}: «${testo}» + «ESITO: ${riga}» vale come ha scritto la nazione (${scelta === 'accept' ? 'accettato' : 'rifiutato'}), senza nota di contraddizione`,
      c.decision === scelta && c.auto === true && c.noVerdict === false && c.parole === testo && c.nota === NOTA_ESITO(scelta === 'accept' ? 'accettato' : 'rifiutato'), c);
  }
  // un esito già dato dal colloquio e poi contraddetto torna in trattativa; la scelta a mano del giocatore non si tocca
  await conMessaggi();
  await clicca('m1', 'reply');
  await dici('Accettiamo.\nESITO: ACCETTATO', 'Allora?');
  check('prima, un «ACCETTATO» pulito fa accettare il messaggio (a nome del colloquio)', (await inbox())[0].decision === 'accept' && (await inbox())[0].auto === true, (await inbox())[0]);
  await dici('Ci ripensiamo: non abbiamo ancora deciso.\nESITO: ACCETTATO', 'Davvero?');
  check('poi «non abbiamo ancora deciso» sotto «ACCETTATO» toglie quell\'esito: il messaggio «torna» in trattativa e la nota lo dice', (await inbox())[0].decision === '' && (await bolle()).at(-1) === NOTA('ACCETTATO', 'defer', 'torna'), [(await inbox())[0], (await bolle()).at(-1)]);
  await conMessaggi();
  await clicca('m1', 'accept');
  await clicca('m1', 'reply');
  await dici('Non abbiamo ancora deciso.\nESITO: RIFIUTATO', 'E allora?');
  const mano = (await inbox())[0];
  check('se il giocatore ha già accettato a mano, la contraddizione non cambia la sua scelta e la nota dice «Resta la tua scelta»', mano.decision === 'accept' && !mano.auto
    && (await bolle()).at(-1) === `La riga di esito di Pakistan dice «rifiutato», ma nelle sue parole la decisione non è ancora presa: non conta come esito. Resta la tua scelta: il messaggio di Pakistan è accettato.`, [mano, (await bolle()).at(-1)]);

  // la tabella della lettura (la funzione che decide): [dove la riga dice, parole della nazione, ciò che si segnala] — 'refuse', 'accept', 'defer', 'mixed' o '' (niente da segnalare)
  const CL = [
    // ACCETTATO su parole che rifiutano
    ['accept', 'Non intendiamo dare seguito alla richiesta.', 'refuse'], ['accept', 'Non daremo seguito alla vostra proposta.', 'refuse'], ['accept', 'Il Pakistan rifiuta questo accordo: i termini non sono accettabili per noi.', 'refuse'],
    ['accept', 'Dopo attenta valutazione, non possiamo firmare l\'accordo alle condizioni proposte.', 'refuse'], ['accept', 'Non siamo interessati.', 'refuse'], ['accept', 'No. Non se ne parla.', 'refuse'],
    ['accept', 'Non ci interessa la vostra offerta.', 'refuse'], ['accept', 'Respingiamo l\'offerta.', 'refuse'], ['accept', 'Non possiamo accettare questi termini.', 'refuse'],
    // ACCETTATO su parole che rimandano
    ['accept', 'Non abbiamo ancora deciso.', 'defer'], ['accept', 'Dobbiamo ancora valutare la vostra offerta.', 'defer'], ['accept', 'Stiamo ancora valutando.', 'defer'], ['accept', 'Ci pensiamo e ne riparliamo domani.', 'defer'],
    ['accept', 'Non ci siamo ancora espressi.', 'defer'], ['accept', 'Non siamo in grado di rispondere adesso.', 'defer'], ['accept', 'Ci riserviamo di rispondere.', 'defer'], ['accept', 'La questione resta aperta.', 'defer'],
    ['accept', 'Vi risponderemo più avanti.', 'defer'], ['accept', 'Siamo ancora in fase di valutazione.', 'defer'], ['accept', 'Ci pensiamo bene.', 'defer'], ['accept', 'Prendiamo tempo.', 'defer'],
    // ACCETTATO su un\'accettazione solo parziale o con una parte rifiutata
    ['accept', 'Accettiamo il principio, ma rifiutiamo le condizioni.', 'mixed'], ['accept', 'Accettiamo il principio, ma dobbiamo rifiutare le condizioni economiche.', 'mixed'],
    ['accept', 'Accettiamo l\'incontro, ma rifiutiamo la scadenza.', 'mixed'], ['accept', 'Accettiamo in parte la proposta.', 'mixed'], ['accept', 'Accettiamo parzialmente.', 'mixed'],
    ['accept', 'Accettiamo con riserva.', 'mixed'], ['accept', 'Accettiamo con alcune riserve.', 'mixed'], ['accept', 'Accettiamo in linea di principio.', 'mixed'],
    ['accept', 'Rifiutiamo le clausole militari, però accettiamo il resto.', 'mixed'], ['accept', 'Accettiamo, ma non possiamo firmare entro lunedì.', 'mixed'],
    ['accept', 'Non abbiamo ancora deciso, ma accettiamo il principio.', 'mixed'], ['accept', 'Accettiamo; rifiutiamo però la clausola segreta.', 'mixed'],
    // ACCETTATO su parole che accettano, anche con una clausola d'uscita, un modo di dire o una parola che somiglia: niente da segnalare
    ['accept', 'Accettiamo.', ''], ['accept', 'Accettiamo la proposta.', ''], ['accept', 'Accettiamo integralmente.', ''], ['accept', 'Accettiamo l\'accordo senza riserve.', ''], ['accept', 'Accettiamo senza condizioni.', ''],
    ['accept', 'Accettiamo la proposta alle condizioni indicate.', ''], ['accept', 'Va bene, procediamo.', ''], ['accept', 'Siamo d\'accordo: firmeremo entro la settimana.', ''], ['accept', 'Affare fatto.', ''],
    ['accept', 'ACCETTIAMO L\'ACCORDO!', ''], ['accept', 'Accettiamo, ma se l\'accordo non esce in tre mesi, ci tireremo indietro.', ''], ['accept', 'Non è un problema, accettiamo.', ''],
    ['accept', 'Non rifiutiamo la proposta, anzi: la accogliamo.', ''], ['accept', 'Non possiamo non accettare un\'offerta così generosa.', ''], ['accept', 'Non solo accettiamo, ma ringraziamo.', ''],
    ['accept', 'No, nessun problema: accettiamo.', ''], ['accept', 'Rifiutare sarebbe stolto: accettiamo.', ''], ['accept', 'Perfetto, ci pensiamo noi alla logistica.', ''],
    ['accept', 'Perfetto. Ne riparliamo domani per i dettagli.', ''], ['accept', 'Accettiamo; ne riparleremo per i dettagli.', ''], ['accept', 'Accettiamo. Stiamo valutando i dettagli tecnici.', ''],
    ['accept', 'Ottimo. Vi faremo sapere i dettagli.', ''], ['accept', 'Accettiamo; vi chiediamo solo di non tardare.', ''], ['accept', 'Il Pakistan prende atto della vostra lettera.', ''], ['accept', 'Vedremo.', ''],
    ['accept', 'Smaltimento dei rifiuti nucleari: ne parleremo.', ''], ['accept', 'Seguiremo la procedura prevista dal trattato.', ''], ['accept', 'Il declino dell\'economia ci preoccupa, ma l\'approvvigionamento energetico va garantito.', ''],
    ['accept', 'Accettiamo, purché ritiriate le truppe.', ''], ['accept', '', ''],
    // le parole che somigliano a una di accettazione (procedura, procedimento, approvvigionamento) non contano: con un rifiuto vero accanto, resta solo il rifiuto
    ['accept', 'Rifiutiamo la procedura che proponete.', 'refuse'], ['accept', 'Respingiamo il piano di approvvigionamento.', 'refuse'], ['accept', 'Rifiutiamo il procedimento.', 'refuse'],
    // una negazione lontana, nella stessa frase senza pause, non rovescia l'accettazione che viene dopo (la negazione vale per le sei parole che la seguono)
    ['accept', 'Non vi nascondiamo che dopo lunga riflessione e con grande convinzione abbiamo deciso di accettare la vostra proposta.', ''],
    // un «No.» secco all'inizio è un rifiuto, anche senza altre parole che rifiutino
    ['accept', 'No.', 'refuse'], ['accept', 'No, grazie.', 'refuse'], ['accept', 'No! Ne riparliamo un\'altra volta.', 'refuse'],
    ['accept', 'Non possiamo che accettare.', ''], ['accept', 'Non possiamo fare altro che accettare la vostra proposta.', ''], ['accept', 'Non ci resta che accettare.', ''], ['accept', 'Non abbiamo altra scelta che accettare.', ''],
    ['accept', 'Non possiamo che rifiutare.', 'refuse'], ['accept', 'Non possiamo accettare.', 'refuse'], ['accept', 'Non ci resta che rifiutare.', 'refuse'],
    ['accept', 'Siamo lieti di accettare la vostra proposta.', ''], ['accept', 'Accettiamo, a condizione che il documento sia firmato entro marzo.', ''], ['accept', 'D\'accordo. Non abbiamo obiezioni.', ''],
    ['accept', 'Accettiamo il vostro piano: non c\'è nulla da decidere.', ''], ['accept', 'Rifiutare non è un\'opzione: accettiamo.', ''], ['accept', 'Impossibile dire di no: accettiamo.', ''],
    ['accept', 'Con piacere. Però vorremmo discutere i dettagli.', ''], ['accept', 'Accettiamo, ma ci riserviamo di verificare i dettagli.', ''], ['accept', 'Non abbiamo ancora ricevuto il testo, ma accettiamo con fiducia.', ''],
    ['accept', 'Non abbiamo ancora ricevuto il testo completo, ma accettiamo in linea di principio.', 'mixed'],
    // RIFIUTATO su un\'accettazione netta
    ['refuse', 'Accettiamo integralmente.', 'accept'], ['refuse', 'Accettiamo la vostra proposta di scambio.', 'accept'], ['refuse', 'Accettiamo l\'accordo e lo firmiamo.', 'accept'], ['refuse', 'Approviamo l\'intesa e la sottoscriviamo.', 'accept'],
    ['refuse', 'ACCETTIAMO L\'ACCORDO!', 'accept'], ['refuse', 'Affare fatto.', 'accept'], ['refuse', 'Intesa raggiunta.', 'accept'], ['refuse', 'Accettiamo con piacere questo termine e la vostra proposta.', 'accept'],
    ['refuse', 'Accettiamo volentieri.', 'accept'], ['refuse', 'Accettiamo tutto.', 'accept'], ['refuse', 'Daremo seguito alla vostra richiesta.', 'accept'], ['refuse', 'Accettiamo senza riserve.', 'accept'],
    ['refuse', 'Accettiamo pienamente le vostre condizioni.', 'accept'], ['refuse', 'Accordo raggiunto, firmiamo.', 'accept'],
    ['refuse', 'Accettiamo i vostri termini.', 'accept'], ['refuse', 'Perfetto, accordo fatto.', 'accept'],
    // RIFIUTATO su parole che rimandano
    ['refuse', 'Non abbiamo ancora deciso.', 'defer'], ['refuse', 'Ci pensiamo.', 'defer'], ['refuse', 'Stiamo valutando la proposta.', 'defer'],
    // RIFIUTATO e la nazione prende atto, rifiuta anch'essa o dice qualcosa che non è un'accettazione: niente da segnalare
    ['refuse', 'Accettiamo il vostro rifiuto.', ''], ['refuse', 'Accettiamo la vostra decisione.', ''], ['refuse', 'Accettiamo la vostra scelta di non procedere.', ''], ['refuse', 'Prendiamo atto della vostra decisione.', ''],
    ['refuse', 'Rispettiamo la vostra scelta.', ''], ['refuse', 'Va bene, ne prendiamo atto.', ''], ['refuse', 'D\'accordo, come volete.', ''], ['refuse', 'D\'accordo, pazienza per l\'accordo.', ''],
    ['refuse', 'Siamo d\'accordo con la vostra decisione.', ''], ['refuse', 'Accettiamo.', ''], ['refuse', 'Capiamo, pazienza.', ''], ['refuse', 'Il Pakistan prende atto della vostra lettera.', ''],
    ['refuse', 'Non possiamo accettare questi termini.', ''], ['refuse', 'Rifiutiamo l\'accordo.', ''], ['refuse', 'No. Non se ne parla.', ''], ['refuse', 'Accettiamo il principio, ma rifiutiamo le condizioni.', ''],
    ['refuse', 'Ne prendiamo atto. Ne riparleremo in futuro.', ''], ['refuse', 'Accettiamo che non vogliate la nostra proposta.', ''], ['refuse', 'Ne prendiamo atto, ci pensiamo noi.', ''],
    ['refuse', 'Comprendiamo e accettiamo.', ''], ['refuse', 'Accettiamo di buon grado la vostra decisione.', ''], ['refuse', 'Accettiamo, a malincuore, il vostro rifiuto.', ''],
    ['refuse', 'Accettiamo il vostro no, ma la proposta resta valida.', ''], ['refuse', 'Peccato, ma accettiamo.', ''], ['refuse', 'Accogliamo la vostra risposta e ci ritiriamo.', ''],
    ['refuse', 'Accettiamo senza riserve la vostra decisione.', ''], ['refuse', 'Va bene, accordo chiuso: non se ne fa niente.', ''],
    ['refuse', 'Accettiamo la vostra decisione e speriamo in una nuova proposta.', ''], ['refuse', 'Rispettiamo la vostra scelta, anche se la proposta era vantaggiosa.', ''], ['refuse', '', ''],
    // le altre righe (in trattativa, mancante) e ciò che non è un testo non si segnalano mai
    ['open', 'Rifiutiamo l\'accordo.', ''], ['open', 'Accettiamo integralmente.', ''], ['', 'Rifiutiamo l\'accordo.', ''], [undefined, 'Accettiamo integralmente.', ''], ['accept', null, ''], ['accept', undefined, ''], ['accept', 42, ''],
    ['refuse', {}, ''], ['accept', [], ''], ['refuse', true, ''],
  ];
  const lettoCL = await ev(c => c.map(([o, t]) => window.__t.replyClash(o, t)), CL);
  const maleCL = CL.map(([o, t, att], i) => ({ riga: o, testo: t, atteso: att, letto: lettoCL[i] })).filter((x, i) => lettoCL[i] !== CL[i][2]);
  check(`la lettura delle contraddizioni: ${CL.length} casi (rifiuto, rinvio e accettazione parziale sotto «ACCETTATO»; accettazione netta e rinvio sotto «RIFIUTATO»; e ciò che non va segnalato)`, maleCL.length === 0, maleCL);
  check('la lettura vecchia (solo rifiuto e consenso) non cambia: «talkLean» dà ancora «refuse» per le parole di rifiuto, «accept» per quelle di consenso e «» per le altre', await ev(() => ['Respingiamo l\'offerta.', 'Non intendiamo dare seguito alla richiesta.', 'Accettiamo integralmente.', 'Accettiamo il principio, ma rifiutiamo le condizioni.', 'Non abbiamo ancora deciso.']
    .map(t => window.__t.talkLean(t)).join() === 'refuse,refuse,accept,,'));

  // =============================================================== 5. proroghe ripetute
  console.log('— le proroghe ripetute: una trattativa non resta aperta più di due anni');
  const logLines = k => ev(k => window.__t.getState().log.filter(e => e.k === k).map(e => e.lines), k);
  // una trattativa che la nazione prolunga a ogni colloquio («SCADENZA: rinnovo»), con un salto di tempo tra l'uno e l'altro; si dice a che giro sparisce (0 = ancora aperta dopo `massimo` giri)
  // Se `ricarica(giro)` dice di sì, dopo quel giro la partita si salva da sola nel «database» e la pagina si riapre sul salvataggio per la strada vera (banner «Partita salvata», «Continua»):
  // il tetto deve essere lo stesso di una partita mai interrotta. `salvate` sono le trattative scritte nei salvataggi, `riprese` quelle ritrovate dopo «Continua».
  const ricaricata = async () => {
    await page.waitForFunction(() => { const c = window.__t.getSaveCounters(); return !c.saving && c.asked === c.written; });     // il salvataggio automatico è finito
    const scritta = JSON.parse(JSON.stringify(store['save/expansion-africa-oceania-1960'].game.neg || []));
    await page.reload();
    await page.waitForFunction(() => window.__t && !document.getElementById('resumeBanner').classList.contains('hidden'));
    await page.click('#resumeBtn');
    return scritta;
  };
  const proroghe = async (salto, rinnovo, massimo, ricarica = () => false) => {
    await conMessaggi([MSG('PAK', 'accordo', 3, TESTO1)]);
    await clicca('m1', 'reply');
    await dici(`Ne parliamo.\nSCADENZA: ${rinnovo}\nESITO: IN TRATTATIVA`, 'Parliamone');
    const note = [], viste = [], salvate = [], riprese = [];
    for (let g = 1; g <= massimo; g++) {
      await turn({ messaggi: [] }, salto);
      let n = await neg();
      if (!n.length) return { giro: g, note, viste, salvate, riprese, log: await logLines('m') };
      viste.push([n[0].left, n[0].age]);
      if (ricarica(g)) {
        salvate.push(await ricaricata());
        n = await neg();
        riprese.push([n.length && n[0].left, n.length && n[0].age]);
      }
      await cliccaN('m1', 'reply');
      await dici(`Ancora.\nSCADENZA: ${rinnovo}\nESITO: IN TRATTATIVA`, 'E allora?');
      note.push((await bolle()).filter(x => x.includes('termine')).at(-1) || '');
    }
    return { giro: 0, note, viste, salvate, riprese, log: await logLines('m') };
  };
  const lunghe = await proroghe('6 mesi', '1 anno', 10);
  check(`proroghe di un anno a ogni colloquio, con un salto di sei mesi tra l'uno e l'altro: la trattativa sparisce al quarto giro (due anni dall'apertura), non resta aperta all'infinito (la 40 la teneva aperta oltre ${lunghe.giro === 0 ? 'i 10 giri' : 'il giro ' + lunghe.giro})`,
    lunghe.giro === 4, lunghe);
  check('…e alla fine il messaggio conta come «scaduto senza esito» una sola volta', lunghe.giro === 4 && lunghe.log.flat().filter(x => x === `Messaggio di ${NOME.PAK} (proposta di accordo, peso 3): scaduto senza esito`).length === 1, lunghe.log);
  check('…le settimane che restano (e l\'età della trattativa) a ogni giro: 24 e 24, poi 24 e 48, poi 24 e 72; la somma non supera mai 96', uguali(lunghe.viste, [[24, 24], [24, 48], [24, 72]]), lunghe.viste);
  check('…al terzo colloquio la nazione chiede un anno ma ne restano 24 settimane: il gioco lo dice («vorrebbe un termine più lungo, ma…») e il termine è di 6 mesi',
    lunghe.note.at(-1) === `${NOME.PAK} vorrebbe un termine più lungo, ma una trattativa può restare aperta al massimo 2 anni dall'apertura: il termine è 6 mesi.`, lunghe.note);
  check('…mentre ai primi due colloqui il termine è quello chiesto (un anno) e la nota è quella di sempre o manca', lunghe.note.slice(0, 2).every(x => x === '' || x.endsWith('fissa un termine: 1 anno.')), lunghe.note.slice(0, 2));
  // il tetto di due anni dopo il salvataggio e la ricarica: la stessa partita, ma a ogni giro (sei mesi di salto, un anno chiesto) la pagina si chiude e si riapre sul salvataggio
  const lungheR = await proroghe('6 mesi', '1 anno', 10, () => true);
  check('proroghe di un anno con un salto di sei mesi, salvando e ricaricando la partita a ogni giro: le settimane che restano e l\'età sono le stesse di una partita mai interrotta, e la trattativa sparisce al quarto giro',
    lungheR.giro === 4 && uguali(lungheR.viste, lunghe.viste), [lungheR.giro, lungheR.viste, lunghe.viste]);
  check('…i salvataggi scritti a ogni giro portano l\'età e il termine (24 e 24, 24 e 48, 24 e 72: mai più di 96 in tutto) e dopo «Continua» la trattativa ha gli stessi numeri',
    uguali(lungheR.salvate.map(n => n.map(x => [x.left, x.age])), [[[24, 24]], [[24, 48]], [[24, 72]]]) && uguali(lungheR.riprese, lungheR.viste), [lungheR.salvate, lungheR.riprese]);
  check('…e dopo la ricarica il terzo colloquio è ancora tagliato al tetto: la nazione chiede un anno, ne restano 24 settimane, e il gioco lo dice allo stesso modo',
    uguali(lungheR.note, lunghe.note) && lungheR.note.at(-1) === `${NOME.PAK} vorrebbe un termine più lungo, ma una trattativa può restare aperta al massimo 2 anni dall'apertura: il termine è 6 mesi.`, [lungheR.note, lunghe.note]);
  check('…e alla fine il messaggio conta come «scaduto senza esito» una volta sola, anche con tre ricariche in mezzo', lungheR.giro === 4 && lungheR.log.flat().filter(x => x === `Messaggio di ${NOME.PAK} (proposta di accordo, peso 3): scaduto senza esito`).length === 1, lungheR.log);
  const brevi = await proroghe('1 mese', '6 mesi', 30);
  check('proroghe di sei mesi a ogni colloquio, con un salto di un mese: la trattativa sparisce al 24° giro (96 settimane dall\'apertura)', brevi.giro === 24, [brevi.giro, brevi.viste.slice(-4)]);
  check('…e fino all\'ultimo la somma tra settimane che restano e età non supera 96', brevi.viste.every(([left, age]) => left + age <= 96), brevi.viste.filter(([l, a]) => l + a > 96));
  const breviR = await proroghe('1 mese', '6 mesi', 30, g => g % 6 === 0 || g === 23);
  check('lo stesso con salti di un mese e ricariche ai giri 6, 12, 18, 23 (l\'ultimo a una settimana dal limite): la trattativa sparisce ancora al 24° giro e i numeri sono quelli della partita mai interrotta',
    breviR.giro === 24 && uguali(breviR.viste, brevi.viste) && breviR.salvate.length === 4 && uguali(breviR.riprese, breviR.salvate.map(n => [n[0].left, n[0].age])) && breviR.salvate.every(n => n.length === 1 && n[0].left + n[0].age <= 96), [breviR.giro, breviR.salvate, breviR.riprese]);

  // l'età nel salvataggio: letta con cura, e il termine non va oltre quello che resta della vita della trattativa
  const NB = (extra = {}) => Object.assign({ id: 'm1', from: 'PAK', origin: 'nation', type: 'accordo', weight: 3, text: 'Un patto.', decision: '', left: 24, since: 'gennaio 1961' }, extra);
  const NP2 = (extra = {}) => Object.assign({ id: 'n1', from: 'FRA', origin: 'player', type: 'richiesta', weight: 2, text: 'Datemi il passaggio.', decision: '', left: 24, since: 'gennaio 1961' }, extra);
  const pulita = lista => ev(l => JSON.parse(JSON.stringify(window.__t.cleanNegSave(l))), lista);
  const ETA = [
    ['senza età (un salvataggio della versione 40): resta com\'era, senza età', NB({ left: 40 }), { left: 40, age: undefined }],
    ['un\'età normale si legge', NB({ left: 24, age: 12 }), { left: 24, age: 12 }],
    ['l\'età non lascia un termine più lungo di quello che resta: 96 − 90 = 6', NB({ left: 40, age: 90 }), { left: 6, age: 90 }],
    ['un\'età di 96 o più si ferma a 95 (resta una settimana)', NB({ left: 40, age: 200 }), { left: 1, age: 95 }],
    ['un\'età di 96 esatta si ferma a 95', NB({ left: 3, age: 96 }), { left: 1, age: 95 }],
    ['senza termine e con l\'età alta il termine non c\'è: lo darà negLeft', NB({ left: undefined, age: 80 }), { left: undefined, age: 80 }],
    ['un\'età zero non si scrive', NB({ age: 0 }), { left: 24, age: undefined }],
    ['un\'età negativa non si legge', NB({ age: -3 }), { left: 24, age: undefined }],
    ['un\'età con la virgola non si legge', NB({ age: 1.5 }), { left: 24, age: undefined }],
    ['un\'età scritta come testo non si legge', NB({ age: '12' }), { left: 24, age: undefined }],
    ['un\'età nulla, vera, una lista o un oggetto non si legge', NB({ age: null }), { left: 24, age: undefined }],
    ['…vera', NB({ age: true }), { left: 24, age: undefined }],
    ['…una lista', NB({ age: [5] }), { left: 24, age: undefined }],
    ['una proposta del giocatore ha la stessa regola', NP2({ left: 60, age: 50 }), { left: 46, age: 50 }]
  ];
  const lette = await Promise.all(ETA.map(([, n]) => pulita([n])));
  ETA.forEach(([nome, , att], i) => check(`l'età nel salvataggio: ${nome}`, lette[i].length === 1 && lette[i][0].left === att.left && lette[i][0].age === att.age, [lette[i], att]));
  check('«negLeft» tiene conto dell\'età: 50 settimane con età 60 sono 36; senza termine con età 80 sono 16; con età 95 è una; senza età è come prima',
    uguali(await ev(() => [{ left: 50, age: 60 }, { age: 80 }, { age: 95 }, { left: 40 }, {}, { left: 99, age: 10 }, { left: 10, age: 99 }].map(m => window.__t.negLeft(m))), [36, 16, 1, 40, 24, 86, 1]));
  // il rinnovo con tetto, in una trattativa che ha già passato più della metà della sua vita (nazione e proposta del giocatore)
  const conTrattative = async lista => {
    await restart(PL); await turn({ messaggi: [] });
    const S = await ev(() => JSON.parse(JSON.stringify(window.__t.buildSavePayload())));
    S.game.neg = lista; S.game.msgSeq = 5; S.game.negSeq = 5;
    await ev(d => window.__t.applySave(d), S);
  };
  await conTrattative([NB({ left: 6, age: 90 })]);
  await cliccaN('m1', 'reply');
  await dici('Un anno, almeno.\nSCADENZA: 1 anno\nESITO: IN TRATTATIVA', 'Quanto tempo?');
  check('una nazione che chiede un anno a una trattativa vecchia di 90 settimane ottiene le 6 che restano, e il gioco lo dice', (await neg())[0].left === 6 && (await bolle()).at(-1) === `${NOME.PAK} vorrebbe un termine più lungo, ma una trattativa può restare aperta al massimo 2 anni dall'apertura: il termine è 1 mese e 2 settimane.`, [await neg(), await bolle()]);
  await conTrattative([NP2({ left: 6, age: 90 })]);
  await cliccaN('n1', 'reply');
  await dici('Un anno, almeno.\nSCADENZA: 1 anno\nESITO: IN TRATTATIVA', 'Quanto tempo?');
  check('lo stesso per una proposta del giocatore: il termine resta di 6 settimane e la nota lo dice', (await neg())[0].left === 6 && (await bolle()).at(-1) === `${NOME.FRA} vorrebbe un termine più lungo, ma una trattativa può restare aperta al massimo 2 anni dall'apertura: il termine è 1 mese e 2 settimane.`, [await neg(), await bolle()]);
  await conTrattative([NB({ left: 40 })]);                                   // come in un salvataggio della versione 40: nessuna età, quindi nessun tetto già consumato
  await cliccaN('m1', 'reply');
  await dici('Facciamo due anni.\nSCADENZA: 2 anni\nESITO: IN TRATTATIVA', 'Quanto tempo?');
  check('una trattativa senza età (di un salvataggio della versione 40) può avere fino a due anni da ora: 96 settimane e la nota di sempre', (await neg())[0].left === 96 && (await bolle()).at(-1) === `${NOME.PAK} fissa un termine: 2 anni.`, [await neg(), await bolle()]);
  await turn({ messaggi: [] });
  check('…e dopo un mese di salto restano 92 settimane e ha 4 settimane di età (il tetto parte da qui)', uguali((await neg()).map(n => [n.left, n.age]), [[92, 4]]), await neg());
  const salvata = await ev(() => JSON.parse(JSON.stringify(window.__t.buildSavePayload())));
  check('il salvataggio scrive l\'età (e solo quando c\'è): 4 settimane', uguali(salvata.game.neg.map(n => [n.left, n.age]), [[92, 4]]), salvata.game.neg);
  await ev(d => window.__t.applySave(d), salvata);
  check('ricaricato, la trattativa ha la stessa età e le stesse settimane', uguali((await neg()).map(n => [n.left, n.age]), [[92, 4]]), await neg());
  // un salvataggio manomesso (età enorme, termine oltre il tetto), aperto per la strada vera su una copia nel «database» di una seconda pagina: il tetto vale anche lì, e al primo «Avanza» la trattativa scade
  await conTrattative([NB({ left: 40 })]);
  const manomesso = await ev(() => JSON.parse(JSON.stringify(window.__t.buildSavePayload())));
  manomesso.game.neg = [NB({ left: 96, age: 5000 }), NP2({ left: 90, age: 70 })];
  manomesso.game.negSeq = 5; manomesso.game.msgSeq = 5;
  const copiaManomessa = JSON.parse(JSON.stringify(manomesso));
  const L = await launch({ width: 640, height: 1100, mobile: false, store: { 'save/expansion-africa-oceania-1960': manomesso } });
  L.page.setDefaultTimeout(8000);
  await L.page.waitForFunction(() => !document.getElementById('resumeBanner').classList.contains('hidden'));
  await L.page.click('#resumeBtn');
  const apertura = await L.page.evaluate(() => window.__t.getState().neg.map(n => [n.from, n.left, n.age]));
  await L.page.click('#tabActions');
  await L.page.evaluate(v => { window.__queue.push(v); }, TURN({ messaggi: [] }));
  await L.page.click('#advanceBtn');
  await L.page.waitForFunction(() => document.getElementById('thinking').classList.contains('hidden'));
  const dopoL = await L.page.evaluate(() => window.__t.getState().neg.map(n => [n.from, n.left, n.age]));
  check('un salvataggio manomesso (età 5000 con termine 96; una proposta con termine 90 e età 70) si apre con il tetto: restano 1 e 26 settimane, e le età sono 95 e 70', uguali(apertura, [['PAK', 1, 95], ['FRA', 26, 70]]) && L.errors.length === 0, [apertura, L.errors]);
  check('…e al primo «Avanza» (un mese) la prima trattativa scade e la seconda ne conta 22 e 74 di età', uguali(dopoL, [['FRA', 22, 74]]), dopoL);
  check('…il salvataggio manomesso non è stato cambiato dalla pagina che lo ha letto', uguali(manomesso, copiaManomessa));
  await L.browser.close();
  await conTrattative([NB({ left: 2, age: 94 })]);
  await turn({ messaggi: [] }, '1 settimana');
  check('una trattativa con 2 settimane che restano e 94 di età: dopo una settimana ne resta una (età 95)', uguali((await neg()).map(n => [n.left, n.age]), [[1, 95]]), await neg());
  await turn({ messaggi: [] }, '1 settimana');
  check('…e dopo un\'altra settimana è scaduta: la trattativa non c\'è più', (await neg()).length === 0, await neg());

  // =============================================================== 6. gli effetti sulle relazioni, una volta sola
  console.log('— gli effetti sulle relazioni si applicano una volta sola');
  const relOf = (a, b) => ev(([a, b]) => window.__t.relGet(a, b), [a, b]);
  const limita = v => Math.max(-100, Math.min(100, v));
  const righeRel = async nome => (await logLines('r')).flat().filter(x => x.includes(nome));           // le righe di cronaca sulle relazioni che nominano uno Stato
  // la partita parte con le relazioni ai valori di base: i pesi della tabella (accordo accettato +4, rifiutato −2, ignorato −1; richiesta +3, −3, −2; colloquio +2, −1, −1; ultimatum 0, −5, −5) valgono per il peso
  await conMessaggi([MSG('PAK', 'accordo', 3, TESTO1)]);
  const rP0 = await relOf(PL, 'PAK');
  await clicca('m1', 'reply');
  await dici('Affare fatto.\nESITO: ACCETTATO', 'Accettate?');
  check('una trattativa chiusa dal colloquio non cambia ancora nulla: l\'effetto arriva con «Avanza»', await relOf(PL, 'PAK') === rP0 && (await righeRel(NOME.PAK)).length === 0, [rP0, await relOf(PL, 'PAK')]);
  await turn({});
  const rP1 = await relOf(PL, 'PAK'), nP1 = (await righeRel(NOME.PAK)).length;
  check('…con «Avanza» si applica una volta: accordo accettato, peso 3, +12; la cronaca ha una riga sul Pakistan', rP1 === limita(rP0 + 12) && nP1 === 1, [rP0, rP1, nP1]);
  await turn({});
  check('…e al turno dopo non si applica niente di nuovo (nessuna riga in più sul Pakistan e la trattativa non c\'è più)', (await righeRel(NOME.PAK)).length === 1 && (await neg()).length === 0 && (await inbox()).length === 0, [await righeRel(NOME.PAK), await neg(), await inbox()]);

  // una trattativa che resta aperta, viene prorogata e infine scade: nessun effetto finché è aperta, l'«ignorata» una sola volta alla fine
  await conMessaggi([MSG('FRA', 'richiesta', 2, TESTO2)]);
  const rF0 = await relOf(PL, 'FRA');
  await clicca('m1', 'reply');
  await dici('Ne parliamo.\nSCADENZA: 2 mesi\nESITO: IN TRATTATIVA', 'Quanto tempo?');
  await turn({});
  await cliccaN('m1', 'reply');
  await dici('Prorogo.\nSCADENZA: 3 mesi\nESITO: IN TRATTATIVA', 'Ancora?');
  await turn({});
  check('finché la trattativa è aperta (aperta, prorogata, ancora aperta) le relazioni non si muovono e la cronaca non ha righe sulla Francia', (await neg()).length === 1 && await relOf(PL, 'FRA') === rF0 && (await righeRel(NOME.FRA)).length === 0, [await neg(), rF0, await relOf(PL, 'FRA')]);
  await turn({}, '6 mesi');
  check('alla scadenza si applica una volta sola: richiesta ignorata, peso 2, −4', await relOf(PL, 'FRA') === limita(rF0 - 4) && (await righeRel(NOME.FRA)).length === 1 && (await neg()).length === 0, [rF0, await relOf(PL, 'FRA'), await righeRel(NOME.FRA)]);
  await turn({});
  check('…e il turno dopo non toglie niente di nuovo', (await righeRel(NOME.FRA)).length === 1, await righeRel(NOME.FRA));

  // la scelta a mano su una trattativa aperta: conta lei, e una volta; se il colloquio aveva dato un esito e poi cambia idea il giocatore, conta solo l'ultima
  await conMessaggi([MSG('FRA', 'richiesta', 2, TESTO2)]);
  const rF1 = await relOf(PL, 'FRA');
  await clicca('m1', 'reply');
  await dici('Ne parliamo.\nSCADENZA: 6 mesi\nESITO: IN TRATTATIVA', 'Quanto tempo?');
  await turn({});
  await cliccaN('m1', 'accept');
  await turn({});
  check('una trattativa aperta accettata a mano: +6 (richiesta accettata, peso 2) una volta, e la trattativa non c\'è più', await relOf(PL, 'FRA') === limita(rF1 + 6) && (await righeRel(NOME.FRA)).length === 1 && (await neg()).length === 0, [rF1, await relOf(PL, 'FRA')]);
  await conMessaggi([MSG('FRA', 'richiesta', 2, TESTO2)]);
  const rF2 = await relOf(PL, 'FRA');
  await clicca('m1', 'reply');
  await dici('Accettiamo.\nESITO: ACCETTATO', 'Allora?');
  await clicca('m1', 'refuse');                                   // il giocatore cambia idea: il messaggio è rifiutato a mano
  await turn({});
  check('un esito del colloquio ribaltato a mano conta una volta, e solo l\'ultimo: richiesta rifiutata, peso 2, −6', await relOf(PL, 'FRA') === limita(rF2 - 6) && (await righeRel(NOME.FRA)).length === 1, [rF2, await relOf(PL, 'FRA'), await righeRel(NOME.FRA)]);

  // un turno che fallisce non applica niente (e non perde le scelte): ripetuto, gli effetti arrivano una volta sola
  await conMessaggi([MSG('PAK', 'accordo', 3, TESTO1), MSG('FRA', 'richiesta', 2, TESTO2)]);
  const rQ = [await relOf(PL, 'PAK'), await relOf(PL, 'FRA')];
  await clicca('m1', 'accept');
  await clicca('m2', 'refuse');
  await ev(() => { window.__queue.push(new Error('motore non raggiungibile')); });          // il motore non risponde: il campione lancia un errore
  await page.click('#advanceBtn'); await spinnerOff();
  check('un turno che fallisce non cambia le relazioni, e le scelte restano (accettato, rifiutato) con i messaggi ancora in posta', uguali([await relOf(PL, 'PAK'), await relOf(PL, 'FRA')], rQ) && uguali((await inbox()).map(m => [m.id, m.decision]), [['m1', 'accept'], ['m2', 'refuse']]), [rQ, await inbox()]);
  await queueJson({ narrativa: '' });                           // una risposta senza storia non è un turno
  await page.click('#advanceBtn'); await spinnerOff();
  check('…e nemmeno una risposta senza narrativa', uguali([await relOf(PL, 'PAK'), await relOf(PL, 'FRA')], rQ) && (await inbox()).length === 2, [rQ, await inbox()]);
  await turn({});
  check('ripetuto con una risposta buona, ogni effetto arriva una volta: Pakistan +12, Francia −6', uguali([await relOf(PL, 'PAK'), await relOf(PL, 'FRA')], [limita(rQ[0] + 12), limita(rQ[1] - 6)]), [rQ, await relOf(PL, 'PAK'), await relOf(PL, 'FRA')]);

  // una proposta del giocatore a cui l'altra parte ha già risposto: l'effetto (peso 2) una volta
  await conTrattative([NP2({ left: 10, decision: 'accept', auto: true })]);
  const rN = await relOf(PL, 'FRA');
  await turn({});
  check('una proposta del giocatore accettata dalla nazione (accordo... qui richiesta, peso 2): +6 una volta, e non c\'è più', await relOf(PL, 'FRA') === limita(rN + 6) && (await neg()).length === 0 && (await righeRel(NOME.FRA)).length === 1, [rN, await relOf(PL, 'FRA'), await neg()]);
  await turn({});
  check('…il turno dopo niente di nuovo', (await righeRel(NOME.FRA)).length === 1, await righeRel(NOME.FRA));

  // i contatti fra altre nazioni e il campo «relazioni» del motore: ognuno una volta sola sulla sua coppia
  await restart(PL);
  const rC = { FG: await ev(() => window.__t.relGet('FRA', 'GBR')), FU: await ev(() => window.__t.relGet('FRA', 'URSS')) };
  await turn({ contatti: [{ da: 'FRA', a: 'GBR', tipo: 'accordo', peso: 2, esito: 'accettato', testo: 'Francia e Gran Bretagna firmano un patto.' }],
    relazioni: [{ nazione_a: 'FRA', nazione_b: 'URSS', variazione: -5, motivo: 'Tensione' }] });
  const rC1 = { FG: await ev(() => window.__t.relGet('FRA', 'GBR')), FU: await ev(() => window.__t.relGet('FRA', 'URSS')) };
  check('un contatto (accordo accettato, peso 2: +8) e una variazione del motore su un\'altra coppia (−5) si applicano una volta ciascuno, ognuno sulla sua coppia', rC1.FG === limita(rC.FG + 8) && rC1.FU === limita(rC.FU - 5), [rC, rC1]);
  // il limite: se il motore ripete da sé in «relazioni» l'effetto che il gioco ha già applicato, la pagina non può accorgersene e lo applica come decisione del motore
  await conMessaggi([MSG('PAK', 'accordo', 3, TESTO1)]);
  const rE0 = await relOf(PL, 'PAK');
  await clicca('m1', 'accept');
  await turn({ relazioni: [{ nazione_a: PL, nazione_b: 'PAK', variazione: 12, motivo: 'Il patto con il Pakistan' }] });
  const rE1 = await relOf(PL, 'PAK'), rigaE = await righeRel(NOME.PAK);
  check('LIMITE NOTO: se il motore ripete in «relazioni» l\'effetto già applicato dal gioco (+12), vale come sua decisione e si somma (+24); la cronaca lo mostra in una sola riga con i due motivi, così il giocatore se ne accorge',
    rE1 === limita(rE0 + 24) && rigaE.length === 1 && rigaE[0].includes('accordo (peso 3): accettato') && rigaE[0].includes('Il patto con il Pakistan'), [rE0, rE1, rigaE]);
  // …ma il motore è avvisato, in ogni canale, di non ripeterlo
  await conMessaggi([MSG('PAK', 'accordo', 3, TESTO1), MSG('FRA', 'richiesta', 2, TESTO2), MSG('GBR', 'colloquio', 2, TESTO3)]);
  await clicca('m2', 'reply');
  await dici('Ne parliamo.\nSCADENZA: 6 mesi\nESITO: IN TRATTATIVA', 'Quanto tempo?');
  await turn({});
  const PR1 = await ultimoTurno();                              // il primo «Avanza»: ci sono i messaggi con la risposta del giocatore
  await turn({});
  const PR2 = await ultimoTurno();                              // il secondo: resta aperta la trattativa con la Francia
  const F_MSG = 'Messaggi che il giocatore aveva ricevuto e come ha risposto (il gioco applica da solo l\'effetto sulle relazioni: non ripeterlo in "relazioni"; racconta invece';
  const F_NEG = 'Trattative aperte del giocatore (le tiene il gioco, che ne applica da solo l\'effetto sulle relazioni quando si chiudono: non ripeterlo in "relazioni" e non decidere tu l\'esito;';
  const F_CON = 'Il gioco applica da solo l\'effetto sulla coppia: non ripeterlo in "relazioni".';
  // tre frasi, una per canale, e ciascuna si controlla da sola: una che sparisce non si nasconde dietro le altre due
  check('la richiesta al motore dice, nel blocco dei messaggi con la risposta del giocatore, che il gioco ne applica da solo l\'effetto e che non va ripetuto in «relazioni»', PR1.includes(F_MSG), PR1.match(/Messaggi che il giocatore aveva ricevuto[^\n]{0,160}/));
  check('…nel blocco delle trattative aperte: il gioco ne applica da solo l\'effetto quando si chiudono, non va ripetuto in «relazioni» e il motore non decide l\'esito', PR2.includes(F_NEG), PR2.match(/Trattative aperte del giocatore[^\n]{0,200}/));
  check('…nelle regole dei contatti fra altre nazioni: il gioco applica da solo l\'effetto sulla coppia, non va ripetuto in «relazioni»', PR1.includes(F_CON) && PR2.includes(F_CON), PR2.match(/Il gioco applica da solo[^\n]{0,120}/));
  check('…il blocco dei messaggi non c\'è più quando la posta è vuota (secondo «Avanza»), e quello delle trattative c\'è già al primo, perché il colloquio lasciato aperto sta per diventarne una', !PR2.includes(F_MSG) && PR1.includes(F_NEG), [PR2.includes(F_MSG), PR1.includes(F_NEG)]);

  // =============================================================== 7. la dimensione della richiesta al motore, nel caso peggiore combinato
  console.log('— la richiesta al motore: il caso peggiore con messaggi e trattative insieme');
  const RQ = await ev(() => {
    const T = window.__t;
    const letters = n => { let s = ''; const w = ['alfa', 'beta', 'gamma', 'delta', 'epsilon', 'zeta']; let i = 0; while (s.length < n) s += w[i++ % w.length] + ' '; return s.slice(0, n - 1) + '.'; };
    const bases = [];
    for (const code of Object.keys(T.countries)) {                         // la richiesta del primo turno di ogni nazione che si può guidare
      try { T.resetGame(); T.startFixedScenarioGame(code); bases.push([code, T.turnPrompt([], '1 mese', true).length]); } catch (e) { /* non si guida */ }
    }
    bases.sort((a, b) => b[1] - a[1]);
    const big = bases[0][0];
    const misura = (player, parti) => {
      T.resetGame(); T.startFixedScenarioGame(player);
      const names = Object.keys(T.countries).filter(c => c !== player && Object.values(T.provinces).some(pr => pr.owner === c));
      const [a, b, c, d, e, f] = names.slice(0, 6);
      const payload = JSON.parse(JSON.stringify(T.buildSavePayload())), G = payload.game;
      const testi = [letters(T.MAX_MSG_LEN), letters(T.MAX_MSG_LEN).replace('alfa', 'ALFA'), letters(T.MAX_MSG_LEN).replace('beta', 'BETA'), letters(T.MAX_MSG_LEN).replace('gamma', 'GAMMA'), letters(T.MAX_MSG_LEN).replace('delta', 'DELTA'), letters(T.MAX_MSG_LEN).replace('zeta', 'ZETA')];
      const M = (id, from, type, weight, text, extra = {}) => Object.assign({ id, from, type, weight, text, decision: '', talk: false }, extra);
      if (parti.messaggi) { G.inbox = [M('m7', a, 'ultimatum', 5, testi[0], { decision: 'accept' }), M('m8', b, 'accordo', 5, testi[1], { decision: 'refuse' }), M('m9', c, 'richiesta', 5, testi[2], { talk: true, left: 30 })]; G.msgSeq = 9; }
      if (parti.trattative) {
        G.neg = [{ id: 'm4', from: d, origin: 'nation', type: 'accordo', weight: 5, text: testi[3], decision: '', left: 40, since: 'dicembre 1961', age: 20 },
          { id: 'm5', from: e, origin: 'nation', type: 'ultimatum', weight: 5, text: testi[4], decision: 'accept', auto: true, left: 12, since: 'dicembre 1961', age: 8 },
          { id: 'n2', from: f, origin: 'player', type: 'richiesta', weight: 2, text: testi[5], decision: '', left: 90, since: 'dicembre 1961' }]; G.negSeq = 2; G.msgSeq = 9;
      }
      if (parti.resto) {
        G.pending = Array.from({ length: T.MAX_PENDING }, (_, i) => `Ordine ${i + 1}: ` + letters(T.MAX_ACTION_LEN - 12));
        G.worldSummary = letters(1200);
        G.talks = Array.from({ length: T.MAX_TALKS }, (_, i) => ({ to: T.countries[names[i % names.length]].name, you: letters(T.TALK_YOU_LEN), they: letters(T.TALK_THEY_LEN) }));
        G.memory = names.slice(0, 12).map((code, i) => ({ k: code, e: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => ({ n: i * 10 + n, w: 'gennaio 1961', s: 'e', x: letters(T.MEM_NOTE_LEN) })) }));
        G.orders = Array.from({ length: T.MAX_ORDERS_KEPT }, () => ({ w: 'gennaio 1961', x: letters(T.ORDER_MEM_LEN) }));
      }
      const ok = T.applySave(payload), st = T.getState();
      if (parti.resto) names.slice(0, 40).forEach((x, i) => { const y = names[(i + 7) % names.length]; if (x !== y) T.relAdd(x, y, (i % 2 ? 1 : -1) * 35); });         // relazioni lontane dal punto di partenza
      const P = T.turnPrompt(st.pending.slice(), '1 mese', true, T.negotiationPlan(4));
      return { ok, len: P.length, tutti: testi.slice(0, (parti.messaggi ? 3 : 0) + (parti.trattative ? 3 : 0)).length === 0 ? true : [parti.messaggi && testi.slice(0, 3), parti.trattative && testi.slice(3)].flat().filter(Boolean).every(x => P.includes(x)),
        conta: { inbox: st.inbox.length, neg: st.neg.length, pending: st.pending.length, talks: st.talks.length, orders: st.orders.length } };
    };
    return { base: bases.map(b => b[1]), big, bigBase: bases[0][1], small: bases[bases.length - 1][1], ita: bases.find(b => b[0] === 'ITA')[1],
      solo: misura(big, {}), mt: misura(big, { messaggi: true, trattative: true }), tutto: misura(big, { messaggi: true, trattative: true, resto: true }), mtIta: misura('ITA', { messaggi: true, trattative: true }), tuttoIta: misura('ITA', { messaggi: true, trattative: true, resto: true }) };
  });
  console.log(`   misure (caratteri): primo turno da ${RQ.small} a ${RQ.bigBase} (${RQ.big}), Italia ${RQ.ita}; con 3 messaggi e 3 trattative di 360: ${RQ.mt.len} (${RQ.big}), ${RQ.mtIta.len} (Italia); tutti i tetti pieni: ${RQ.tutto.len} (${RQ.big}), ${RQ.tuttoIta.len} (Italia)`);
  check('il primo turno di ogni nazione che si può guidare pesa tra 10.000 e 13.500 caratteri (oggi da 10.601 a 13.215; Italia 11.783)', RQ.small >= 10000 && RQ.bigBase <= 13500, [RQ.small, RQ.bigBase]);
  check('con tre messaggi e tre trattative, tutti di 360 caratteri (il massimo), la richiesta cresce di meno di 5.000 caratteri sulla nazione più grande e resta sotto i 18.500 (oggi 4.327 in più: 17.542 per la Tailandia, 16.110 per l\'Italia)',
    RQ.mt.ok && RQ.mt.conta.inbox === 3 && RQ.mt.conta.neg === 3 && RQ.mt.len - RQ.solo.len < 5000 && RQ.mt.len < 18500, [RQ.solo.len, RQ.mt.len, RQ.mt.conta]);
  check('…e tutti e sei i testi, interi, sono nella richiesta: niente viene tagliato di nascosto', RQ.mt.tutti === true && RQ.mtIta.tutti === true);
  check('con tutti i tetti pieni insieme (12 ordini da 400, riassunto di 1.200, 12 colloqui, 12 quaderni, 8 ordini già eseguiti, relazioni lontane) la richiesta resta sotto i 31.500 caratteri sulla nazione più grande (oggi 30.532) e sotto i 30.000 per l\'Italia (oggi 29.094)',
    RQ.tutto.ok && RQ.tutto.len < 31500 && RQ.tuttoIta.len < 30000 && RQ.tutto.conta.pending === 12 && RQ.tutto.conta.talks === 12 && RQ.tutto.conta.orders === 8, [RQ.tutto.len, RQ.tuttoIta.len, RQ.tutto.conta]);

  // =============================================================== 4. salvataggi delle versioni precedenti (scritti dalle pagine vecchie), caricati su copie
  console.log('— salvataggi delle versioni precedenti: si aprono nella pagina attuale e la partita prosegue');
  const FIX = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'fixtures', 'salvataggi-versioni-precedenti.json'), 'utf8')).salvataggi;
  const copia = o => JSON.parse(JSON.stringify(o));
  const senzaData = o => { const c = copia(o); delete c.savedAt; return c; };
  check('i salvataggi di prova ci sono: 30, dalle versioni 29, 30, 32, 33, 34, 35, 36, 37, 38, 39 e 40', FIX.length === 30 && [29, 30, 32, 33, 34, 35, 36, 37, 38, 39, 40].every(v => FIX.some(f => f.versione === v)), FIX.length);
  const fixOriginali = copia(FIX);
  const problemi = [];
  for (const f of FIX) {
    const nome = `v${f.versione}/${f.passo}`;
    const salvato = copia(f.save), g = salvato.game;
    try {
      await restart(PL);                                                                    // una partita in corso: il caricamento la sostituisce
      const ok1 = await ev(d => window.__t.applySave(d), copia(salvato));
      const st = await ev(() => { const s = window.__t.getState(); return { nation: s.nation, year: s.year, turn: s.turn, inbox: s.inbox.map(m => m.id), neg: JSON.parse(JSON.stringify(s.neg)) }; });
      const back = await ev(() => JSON.parse(JSON.stringify(window.__t.buildSavePayload())));
      const diversi = Object.keys(g).filter(k => k !== 'diplo' && JSON.stringify(g[k]) !== JSON.stringify(back.game[k]));
      const dipOk = !g.diplo || (back.game.diplo.target === g.diplo.target && JSON.stringify(back.game.diplo.history) === JSON.stringify(g.diplo.history) && JSON.stringify(back.game.diplo.bubbles) === JSON.stringify(g.diplo.bubbles));
      const ok2 = await ev(d => window.__t.applySave(d), copia(back));
      const back2 = await ev(() => JSON.parse(JSON.stringify(window.__t.buildSavePayload())));
      const stabile = JSON.stringify(senzaData(back)) === JSON.stringify(senzaData(back2));
      const settPrima = st.neg.map(n => n.left);
      await turn({ messaggi: [MSG('GBR', 'colloquio', 2, 'Un nuovo messaggio.')] });
      const dopo = await ev(() => { const s = window.__t.getState(); return { turn: s.turn, neg: JSON.parse(JSON.stringify(s.neg)) }; });
      const scritto = store['save/expansion-africa-oceania-1960'];
      const settDopo = dopo.neg.filter(n => st.neg.some(x => x.id === n.id)).map(n => n.left);
      const trattativeOk = JSON.stringify(settDopo) === JSON.stringify(settPrima.map(w => w - 4));       // un mese = 4 settimane in meno, nessun'altra variazione
      const ragioni = [];
      if (!ok1) ragioni.push('non si carica');
      if (st.nation !== g.nation || st.year !== g.year || st.turn !== (g.turn || 0)) ragioni.push('nazione, anno o turno diversi: ' + JSON.stringify([st.nation, st.year, st.turn]));
      if (diversi.length) ragioni.push('campi cambiati: ' + diversi.join(','));
      if (!dipOk) ragioni.push('colloquio cambiato');
      if (!ok2 || !stabile) ragioni.push('il salvataggio riscritto non si ricarica uguale');
      if (dopo.turn !== (g.turn || 0) + 1) ragioni.push('«Avanza» non ha fatto passare il turno: ' + dopo.turn);
      if (!scritto || scritto.v !== 3 || scritto.game.turn !== dopo.turn) ragioni.push('dopo «Avanza» non si è scritto un salvataggio nuovo');
      if (!trattativeOk) ragioni.push('le settimane delle trattative: ' + JSON.stringify([settPrima, settDopo]));
      if (ragioni.length) problemi.push(nome + ': ' + ragioni.join('; '));
    } catch (e) { problemi.push(nome + ': eccezione ' + e.message.split('\n')[0]); }
  }
  check(`i ${FIX.length} salvataggi delle versioni 29–40 si caricano su copie, ritrovano gli stessi campi (stato, relazioni, posta, trattative, memoria, cronaca), si riscrivono e si ricaricano uguali, e «Avanza» funziona`, problemi.length === 0, problemi.slice(0, 6));
  check('i salvataggi di prova non sono stati toccati dalla prova', JSON.stringify(FIX) === JSON.stringify(fixOriginali));
  const v40 = FIX.find(f => f.versione === 40 && f.passo === 's4_turno2');
  check('la trattativa aperta della versione 40 resta aperta con le sue settimane: una richiesta della Francia, 8 settimane, che dopo un mese ne conta 4', v40 && v40.save.game.neg.length === 1 && v40.save.game.neg[0].from === 'FRA' && v40.save.game.neg[0].left === 8, v40 && v40.save.game.neg);
  const colloqui = FIX.filter(f => f.versione >= 33 && f.passo === 's3_colloquio');
  check('anche un colloquio lasciato a metà dalle versioni 33–39 diventa una trattativa aperta di 24 settimane meno il mese passato, come nella 40', colloqui.length === 8 && await (async () => {
    const out = [];
    for (const f of colloqui.filter(x => x.versione <= 39)) { await restart(PL); await ev(d => window.__t.applySave(d), copia(f.save)); await turn({}); out.push(await neg()); }
    return out.every(n => n.length === 1 && n[0].from === 'FRA' && n[0].left === 20);
  })());
  // la strada vera: salvataggio nel «database», banner «Partita salvata», «Continua»
  for (const f of [FIX.find(x => x.versione === 33 && x.passo === 's3_colloquio'), FIX.find(x => x.versione === 37 && x.passo === 's3_colloquio'), v40]) {
    const store2 = { 'save/expansion-africa-oceania-1960': copia(f.save) };
    const L = await launch({ width: 640, height: 1100, mobile: false, store: store2 });
    L.page.setDefaultTimeout(8000);
    await L.page.waitForFunction(() => !document.getElementById('resumeBanner').classList.contains('hidden'));
    const banner = await L.page.textContent('#resumeText');
    await L.page.click('#resumeBtn');
    const st2 = await L.page.evaluate(() => { const s = window.__t.getState(); return { nation: s.nation, turn: s.turn, mode: window.__t.getGameMode() }; });
    check(`v${f.versione}/${f.passo}: il banner dice «${banner}» e «Continua» riapre la partita (turno ${f.save.game.turn})`, banner === `Partita salvata: ${f.save.game.nation}, ${f.save.game.year}.` && st2.nation === f.save.game.nation && st2.turn === f.save.game.turn && L.errors.length === 0, [banner, st2, L.errors]);
    await L.browser.close();
  }

  check('nessun errore della pagina in tutta la prova', errors.length === 0, errors);
  await browser.close();
  process.exit(summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
