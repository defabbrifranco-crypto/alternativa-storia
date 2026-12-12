// Correzioni di affidabilità della versione 41, dopo la revisione indipendente della versione 40 (commit e2e1601).
// Ogni difetto riprodotto sulla 40 ha qui la sua prova, scritta PRIMA della correzione e fatta girare anche sulla pagina vecchia (PAGE=<copia della 40>) per vedere che fallisce.
// 1) La scadenza che la nazione scrive («SCADENZA: 1,5 mesi»): decimali con virgola e con punto, durate composte («1 mese e 2 settimane», «un anno e mezzo»), numeri in lettere
//    («ventuno giorni»), e nessuna lettura arbitraria di ciò che è ambiguo (segno meno, «non 3 mesi ma 6 mesi», intervalli, limiti): in quei casi la scadenza non si applica.
//    Il gioco deve leggere anche ciò che scrive lui stesso («1 mese e 2 settimane» per sei settimane): per ogni numero di settimane da 1 a 96, scritto e riletto, torna lo stesso.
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
  const store = {};                                                // ciò che la pagina scrive nel «database» finto: store['save/state'] è l'ultimo salvataggio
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
    ['0,1 mesi', 0], ['0,2 mesi', 1], ['1,5 giorni', 0], ['10,5 giorni', 2], ['1,5 mesi circa', 6], ['più o meno 3 mesi', 12], ['piu o meno tre mesi e mezzo', 14], ['PIÙ O MENO 1,5 mesi', 6], ['entro 1,5 mesi', 6], ['IN TRATTATIVA, 1,5 mesi', 6], ['in trattativa 0,5 mesi', 2]]);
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
    ['più di 3 mesi', 0], ['meno di 3 mesi', 0], ['più o meno di 3 mesi', 0], ['poco più di 3 mesi', 0], ['minimo 3 mesi', 0], ['ogni 3 mesi', 0], ['entro il 12 marzo', 0], ['3 mesi (entro il 12 marzo)', 0], ['anno 1962', 0], ['3 mesi, ma si può rivedere', 0]]);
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

  check('nessun errore della pagina in tutta la prova', errors.length === 0, errors);
  await browser.close();
  process.exit(summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
