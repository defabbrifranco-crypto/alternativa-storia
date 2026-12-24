// Trattative aperte, scadenze e proposte del giocatore (versione 40).
// 1) Un messaggio a cui si è risposto con un colloquio che non si conclude non si chiude più all'«Avanza»: resta aperto come «trattativa», con una scadenza in settimane
//    (1 mese = 4 settimane). La nazione può fissarla con una riga «SCADENZA: 3 mesi» prima della riga d'esito (o dopo, o dentro: «ESITO: IN TRATTATIVA, 3 mesi»);
//    senza, sono sei mesi. Il tempo corre dal colloquio e a ogni «Avanza» si toglie il salto scelto. Scaduto il tempo, un messaggio vale «ignorato» (peso per la tavola).
// 2) Fino ad allora il giocatore può continuare il colloquio, accettare o rifiutare a mano (pannello «Trattative aperte»), oppure il colloquio la conclude da solo
//    (l'effetto conta una volta, all'«Avanza» seguente). Con ogni Stato c'è una cosa sola aperta, al massimo 3 trattative; chi ha una trattativa aperta non scrive.
// 3) Il giocatore può fare una proposta sua (accordo, richiesta, ultimatum, peso 2) nel colloquio con uno Stato: la nazione la chiude nel colloquio con la stessa tavola
//    (accetta: effetto della tavola; rifiuta: idem), se nessuno risponde entro la scadenza cade senza effetto. Prima della risposta si può ritirare.
// 4) Tutto sta nel salvataggio (anche letto da un file manomesso), nella cronaca, nel quaderno delle nazioni, nella richiesta al motore e nell'avviso accanto ad «Avanza».
// Le attese sono scritte qui, a mano; i valori delle relazioni vengono dalla tavola dei messaggi riscritta qui e non letta dalla pagina.
// Le parti: 1) le costanti, le settimane, la riga SCADENZA e la lettura della risposta; 2) il piano delle trattative, il testo per il motore e la pulizia del salvataggio;
// 3) un messaggio in colloquio che diventa trattativa (cronaca, schede, avvisi, richiesta al motore); 4) il tempo che scorre (scadenze in settimane, decisioni a mano, trattativa che
// scade, salto lungo); 5) la trattativa che si conclude nel colloquio e la scelta a mano che vince; 6) il tetto di tre e uno Stato che sparisce; 7-8) le proposte del giocatore (la scatola,
// l'apertura, accettata, rifiutata, ultimatum, scaduta, ritirata, risposta che manca o colloquio lasciato); 9) il salvataggio (giro completo, manomesso, versione 39, partita libera);
// 10) accessibilità: titoli, annunci e cursore.
const fs = require('fs');
const path = require('path');
const { launch, check, summary } = require('./harness');

// i valori di partenza delle relazioni, calcolati qui dal file dei dati (come nella prova dei messaggi) e non letti dalla pagina
const FILE = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'data', 'states_1960.json'), 'utf8'));
const REL = FILE.meta.relations;
const STATO = Object.fromEntries(FILE.states.map(s => [s.id, s]));
const NOME = Object.fromEntries(FILE.states.map(s => [s.id, s.name]));
const BLOCCO = {};
for (const [id, b] of Object.entries(REL.blocs)) for (const a of b.alliances) BLOCCO[a] = id;
function base(a, b) {
  if (a === b) return 0;
  for (const g of REL.groups) if (g.members.includes(a) && g.members.includes(b)) return g.value;
  const A = STATO[a].alliance, B = STATO[b].alliance;
  if (REL.metropoles[A] === b || REL.metropoles[B] === a) return REL.metropole_value;
  return REL.bloc_values[[BLOCCO[A], BLOCCO[B]].sort().join('|')];
}
const BANDE = [[-100, -76, 'Ostilità aperta'], [-75, -51, 'Ostili'], [-50, -26, 'Tese'], [-25, 0, 'Fredde'], [1, 25, 'Cordiali'], [26, 50, 'Amichevoli'], [51, 75, 'Strette'], [76, 100, 'Molto strette']];
const banda = v => (BANDE.find(([lo, hi]) => v >= lo && v <= hi) || [0, 0, ''])[2];
const segno = v => (v > 0 ? '+' + v : v < 0 ? '−' + (-v) : '0');
const limita = v => Math.max(-100, Math.min(100, v));

const PL = 'ITA';
const TAVOLA = { colloquio: { accetta: 2, rifiuta: -1, ignora: -1 }, accordo: { accetta: 4, rifiuta: -2, ignora: -1 }, richiesta: { accetta: 3, rifiuta: -3, ignora: -2 }, ultimatum: { accetta: 0, rifiuta: -5, ignora: -5 } };
const effetto = (tipo, scelta, peso) => TAVOLA[tipo][scelta] * peso;
const NOME_TIPO = { colloquio: 'Richiesta di colloquio', accordo: 'Proposta di accordo', richiesta: 'Richiesta', ultimatum: 'Ultimatum' };
const minuscolo = tipo => NOME_TIPO[tipo].toLowerCase();
// la riga delle poste sotto un messaggio (v = la relazione di ora; scade = la scheda è nelle trattative aperte) e sotto una proposta del giocatore (peso 2)
const poste = (da, tipo, peso, v, scade) => `Relazioni con ${NOME[da]} ora ${segno(v)} (${banda(v)}). Se accetti ${segno(effetto(tipo, 'accetta', peso))}, se rifiuti ${segno(effetto(tipo, 'rifiuta', peso))}, se non rispondi ${segno(effetto(tipo, 'ignora', peso))}; una trattativa ancora aperta vale 0.${scade ? ' Se scade senza esito vale come non rispondere.' : ''}`;
const posteProp = (da, tipo, v) => `Relazioni con ${NOME[da]} ora ${segno(v)} (${banda(v)}). Se ${NOME[da]} accetta ${segno(effetto(tipo, 'accetta', 2))}, se rifiuta ${segno(effetto(tipo, 'rifiuta', 2))}; se la proposta scade senza risposta non cambia nulla.`;
// il nome che ogni pulsante dà alla sua questione
const etichetta = (act, da, tipo, peso, neg) => { const quale = `messaggio di ${NOME[da]} (${minuscolo(tipo)}, peso ${peso})`;
  return act === 'accept' ? `Accetta il ${quale}` : act === 'refuse' ? `Rifiuta il ${quale}` : neg ? `Continua il colloquio sul ${quale}` : `Rispondi al ${quale} con un colloquio nella scheda Diplomazia`; };
const etichettaProp = (act, da, tipo) => { const quale = `tua proposta a ${NOME[da]} (${minuscolo(tipo)}, peso 2)`; return act === 'reply' ? `Continua il colloquio sulla ${quale}` : `Ritira la ${quale}`; };
const PULSANTI = (da, tipo, peso, neg, premuto = {}) => [{ act: 'accept', label: 'Accetta', name: etichetta('accept', da, tipo, peso), pressed: String(premuto.accept === true), off: false },
  { act: 'refuse', label: 'Rifiuta', name: etichetta('refuse', da, tipo, peso), pressed: String(premuto.refuse === true), off: false },
  { act: 'reply', label: neg ? 'Continua il colloquio' : 'Rispondi', name: etichetta('reply', da, tipo, peso, neg), pressed: null, off: false }];
const TURN = (extra = {}) => Object.assign({ evento_titolo: 'Titolo di prova', narrativa: 'Narrativa di prova.', riepilogo_mondo: 'Riepilogo di prova.',
  nuovo_anno: 'gennaio 1961', stabilita: 55, economia: 55, esercito: 55, prestigio: 55, cambi_territoriali: [], cambi_controllo: [], segnaposto: [] }, extra);
const MSG = (da, tipo, peso, testo) => ({ da, tipo, peso, testo });
const TESTO1 = 'Proponiamo un patto di amicizia.', TESTO2 = 'Attendiamo i documenti.', TESTO3 = 'Vorremmo incontrarvi.';
const M3 = [MSG('PAK', 'accordo', 3, TESTO1), MSG('FRA', 'richiesta', 2, TESTO2), MSG('GBR', 'colloquio', 2, TESTO3)];
const STATO_TRATT = 'In trattativa: resta aperta anche dopo «Avanza», finché non scade o la concludi.';
const AVVISO_SCARTI = n => `⚠️ Messaggi scartati: ${n} (mittente, tipo o testo non validi, due messaggi dallo stesso Stato, uno Stato con cui hai già una trattativa aperta, oppure oltre il massimo di 3 per periodo)`;

(async () => {
  const store = {};                                                // ciò che la pagina scrive nel «database» finto: store['save/expansion-africa-oceania-1960'] è l'ultimo salvataggio
  const { browser, page, errors } = await launch({ width: 640, height: 1100, mobile: false, store });
  page.setDefaultTimeout(8000);
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const salvato = async () => { await page.waitForTimeout(150); return JSON.parse(JSON.stringify(store['save/expansion-africa-oceania-1960'] || null)); };      // l'ultimo salvataggio scritto (dopo che la scrittura è finita)
  const restart = c => ev(c => { window.__queue.length = 0; window.__textQueue.length = 0; window.__prompts.length = 0; window.__t.resetGame(); window.__t.startFixedScenarioGame(c); }, c);
  const restartLibera = async () => { await ev(() => { window.__queue.length = 0; window.__textQueue.length = 0; window.__prompts.length = 0; window.__t.resetGame(); });
    await page.fill('#nation', 'Impero Romano'); await page.fill('#startYear', '400 d.C.'); await page.click('#startBtn'); };
  const queueJson = v => ev(v => { window.__queue.push(v); }, v);
  const queueText = t => ev(t => { window.__textQueue.push({ text: t }); }, t);
  const spinnerOff = () => page.waitForFunction(() => document.getElementById('thinking').classList.contains('hidden'));
  const advance = async () => { await page.click('#advanceBtn'); await spinnerOff(); };
  const turn = async (extra, salto) => { await page.click('#tabActions'); if (salto) await page.selectOption('#jump', salto); await queueJson(TURN(extra)); await advance(); if (salto) await page.selectOption('#jump', '1 mese'); };
  const conMessaggi = async (list = M3) => { await restart(PL); await turn({ messaggi: list }); };
  const inbox = () => ev(() => JSON.parse(JSON.stringify(window.__t.getState().inbox)));
  const neg = () => ev(() => JSON.parse(JSON.stringify(window.__t.getState().neg)));
  const stato = () => ev(() => JSON.parse(JSON.stringify(window.__t.getState())));
  const relOf = (a, b) => ev(([a, b]) => window.__t.relGet(a, b), [a, b]);
  const logLines = k => ev(k => window.__t.getState().log.filter(e => e.k === k).map(e => e.lines), k);
  const prompts = () => ev(() => window.__prompts.map(p => (Array.isArray(p) ? p.map(m => ({ role: m.role, content: m.content })) : String(p))));
  const ultimoTurno = async () => (await prompts()).filter(x => typeof x === 'string').at(-1);
  let ultimaRichiesta = null;                                      // la richiesta com'era quando è partita (la pagina passa a volte la storia stessa, che poi cresce)
  const tabAzioni = () => page.click('#tabActions');
  const tabDiplo = () => page.click('#tabDiplo');
  const clicca = async (id, act) => { await tabAzioni(); await page.click(`#msgList button[data-id="${id}"][data-act="${act}"]`); };
  const cliccaN = async (id, act) => { await tabAzioni(); await page.click(`#negList button[data-id="${id}"][data-act="${act}"]`); };
  const bolle = () => ev(() => [...document.getElementById('diploLog').children].map(n => n.textContent.replace(/\s+/g, ' ').trim()));
  const esito = () => page.textContent('#diploOutcome');
  const diplo = () => ev(() => JSON.parse(JSON.stringify(window.__t.getState().diplo)));
  const threads = () => ev(() => JSON.parse(JSON.stringify(window.__t.getState().threads)));
  const dici = async (risposta, frase = 'Allora?') => {
    await ev(() => { window.__d = window.__deferred(); window.__textQueue.push(window.__d.p); });
    await page.fill('#diploInput', frase); await page.click('#diploSendBtn');
    await page.waitForFunction(() => window.__t.getDiploBusy());
    ultimaRichiesta = await ev(() => { const p = window.__prompts[window.__prompts.length - 1]; return Array.isArray(p) ? p.map(m => ({ role: m.role, content: m.content })) : String(p); });
    await ev(t => { window.__d.res({ text: t }); }, risposta);
    await page.waitForFunction(() => document.getElementById('diploThinking').classList.contains('hidden') && !window.__t.getDiploBusy());
  };
  const apri = async nome => { await page.fill('#diploTarget', nome); await page.click('#diploStartBtn'); };
  const cambia = () => page.click('#diploResetBtn');
  const salva = () => ev(() => JSON.parse(JSON.stringify(window.__t.buildSavePayload())));
  const carica = d => ev(d => window.__t.applySave(d), d);
  const uguali = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const lista = sel => ev(sel => [...document.querySelectorAll(sel + ' > li')].map(li => ({ id: li.dataset.id, from: li.querySelector('.msg-from').textContent, type: li.querySelector('.msg-type').textContent,
    left: (li.querySelector('.neg-left') || { textContent: '' }).textContent, text: li.querySelector('.msg-text').textContent, stakes: li.querySelector('.msg-stakes').textContent,
    status: li.querySelector('.msg-status').textContent.replace(/\s+/g, ' ').trim(), cls: li.className,
    buttons: [...li.querySelectorAll('.msg-actions button')].map(b => ({ act: b.dataset.act, label: b.textContent, name: b.getAttribute('aria-label'), pressed: b.getAttribute('aria-pressed'), off: b.disabled })) })), sel);
  const panNeg = () => ev(() => ({ hidden: document.getElementById('negPanel').classList.contains('hidden'), title: document.getElementById('negTitle').textContent }));
  const avviso = () => ev(() => { const n = document.getElementById('msgWarn'); return n.classList.contains('hidden') ? '' : n.textContent; });
  const scatola = () => ev(() => { const b = document.getElementById('propBox'); return { hidden: b.classList.contains('hidden'), checked: document.getElementById('propCheck').checked, off: document.getElementById('propCheck').disabled,
    kindHidden: document.getElementById('propKindBox').classList.contains('hidden'), note: document.getElementById('propNote').textContent }; });
  // una proposta con la scatola: si spunta «proposta formale», si sceglie il tipo, si scrive e si invia; la risposta arriva quando la si risolve
  const proponi = async (tipo, testo, risposta) => {
    await page.check('#propCheck'); await page.selectOption('#propKind', tipo);
    await dici(risposta, testo);
  };

  check('la pagina si carica senza errori', errors.length === 0, errors);
  check('ci sono i ganci di prova della versione 40', await ev(() => ['negotiationPlan', 'splitReply', 'takeDeadline', 'deadlineWeeks', 'fmtWeeks', 'jumpWeeks', 'cleanNegSave', 'withdrawProposal', 'proposalState', 'statusText'].every(k => typeof window.__t[k] === 'function')));

  // =============================================================== 1. i numeri: costanti, settimane, scadenze
  console.log('— costanti, settimane e scadenze');
  check('le costanti: al massimo 3 trattative, sei mesi se la nazione tace (24 settimane), al massimo due anni (96), peso 2 per le proposte, tre tipi di proposta',
    uguali(await ev(() => { const T = window.__t; return [T.MAX_NEG, T.NEG_DEFAULT_WEEKS, T.NEG_MAX_WEEKS, T.NEG_WEIGHT, T.NEG_KINDS]; }), [3, 24, 96, 2, ['accordo', 'richiesta', 'ultimatum']]));
  const SALTI = ['1 settimana', '1 mese', '6 mesi', '1 anno', 'boh', undefined, '__proto__', 'constructor'];
  check('un salto di tempo vale 1, 4, 24 o 48 settimane; uno che non si conosce vale un mese', uguali(await ev(s => s.map(x => window.__t.jumpWeeks(x)), SALTI), [1, 4, 24, 48, 4, 4, 4, 4]));
  const SETT = [0, 1, 3, 4, 5, 6, 12, 20, 24, 47, 48, 52, 96, -3, 'x', 2.6];
  check('le settimane si dicono in settimane, mesi (4 settimane) e anni (48)', uguali(await ev(s => s.map(x => window.__t.fmtWeeks(x)), SETT),
    ['0 settimane', '1 settimana', '3 settimane', '1 mese', '1 mese e 1 settimana', '1 mese e 2 settimane', '3 mesi', '5 mesi', '6 mesi', '11 mesi e 3 settimane', '1 anno', '13 mesi', '2 anni', '0 settimane', '0 settimane', '3 settimane']), await ev(s => s.map(x => window.__t.fmtWeeks(x)), SETT));
  const DL = [['3 mesi', 12], ['tre mesi', 12], ['TRE MESI', 12], ['  Tre   Mesi  ', 12], ['tre mesi?', 12], ['entro 3 mesi', 12], ['tra tre mesi circa', 12], ['3 mesi e mezzo', 14], ['1 anno', 48], ['un anno', 48], ['12 mesi', 48],
    ['due anni', 96], ['tre anni', 96], ['200 mesi', 96], ['100 settimane', 96], ['48 settimane', 48], ['2 settimane', 2], ['una settimana', 1], ['otto settimane', 8], ['un mese', 4], ['mezzo anno', 24], ['6 mesi', 24],
    ['sei mesi', 24], ['ventiquattro mesi', 96], ['10 giorni', 1], ['3 giorni', 0], ['0 mesi', 0], ['domani', 0], ['venticinque mesi', 96], ['', 0], [null, 0], [undefined, 0], [42, 0], [{}, 0]];
  const dl = await ev(c => c.map(([v]) => window.__t.deadlineWeeks(v)), DL);
  check(`la scadenza scritta dalla nazione si legge in cifre e in parole, in settimane, mesi, anni e giorni, da una settimana a due anni (${DL.length} casi)`, uguali(dl, DL.map(x => x[1])), DL.filter((x, i) => dl[i] !== x[1]).map(x => [x[0], dl[DL.indexOf(x)]]));

  const TK = [
    ['una riga alla fine', 'Ne parliamo.\nSCADENZA: 3 mesi', 'Ne parliamo.', 12],
    ['in minuscolo, in lettere e con il punto', 'Ne parliamo.\nscadenza: tre mesi.', 'Ne parliamo.', 12],
    ['in grassetto', 'Ne parliamo.\n**SCADENZA: 6 mesi**', 'Ne parliamo.', 24],
    ['in un elenco puntato', 'Ne parliamo.\n- SCADENZA: 1 anno', 'Ne parliamo.', 48],
    ['con i due punti larghi', 'Ne parliamo.\nSCADENZA： 2 settimane', 'Ne parliamo.', 2],
    ['con uno spazio prima dei due punti', 'Ne parliamo.\nSCADENZA : 2 settimane', 'Ne parliamo.', 2],
    ['fra parentesi', 'Ne parliamo.\n(SCADENZA: 2 settimane)', 'Ne parliamo.', 2],
    ['con righe vuote dopo e a capo di Windows', 'Ne parliamo.\r\nSCADENZA: 3 mesi\r\n\r\n', 'Ne parliamo.', 12],
    ['una scadenza che non si legge: la riga si toglie lo stesso', 'Ne parliamo.\nSCADENZA: domani', 'Ne parliamo.', 0],
    ['solo la riga', 'SCADENZA: 2 settimane', '', 2],
    ['la riga non è l\'ultima: non conta e resta', 'SCADENZA: 3 mesi\nNe parliamo.', 'SCADENZA: 3 mesi\nNe parliamo.', 0],
    ['nella stessa riga della battuta: non conta e resta', 'Ne parliamo. SCADENZA: 3 mesi', 'Ne parliamo. SCADENZA: 3 mesi', 0],
    ['un valore più lungo di 60 lettere non è una scadenza', 'Ne parliamo.\nSCADENZA: ' + 'x'.repeat(61), 'Ne parliamo.\nSCADENZA: ' + 'x'.repeat(61), 0],
    ['un testo vuoto', '', '', 0], ['nullo', null, '', 0]
  ];
  const tk = await ev(c => c.map(([, v]) => window.__t.takeDeadline(v)), TK);
  TK.forEach(([nome, , testo, sett], i) => check(`«SCADENZA»: ${nome}`, tk[i].text === testo && tk[i].weeks === sett, [tk[i], testo, sett]));

  const SR = [
    ['la scadenza prima dell\'esito', 'Ne parliamo.\nSCADENZA: 3 mesi\nESITO: IN TRATTATIVA', 'Ne parliamo.', 'open', 12],
    ['la scadenza dopo l\'esito', 'Ne parliamo.\nESITO: IN TRATTATIVA\nSCADENZA: 3 mesi', 'Ne parliamo.', 'open', 12],
    ['la scadenza dentro l\'esito', 'Ne parliamo.\nESITO: IN TRATTATIVA, 3 mesi', 'Ne parliamo.', 'open', 12],
    ['la scadenza dentro l\'esito, con altre parole', 'Ne parliamo.\nESITO: in corso, risposta entro sei mesi', 'Ne parliamo.', 'open', 24],
    ['una scadenza troppo lunga si ferma a due anni', 'Ne parliamo.\nSCADENZA: 100 anni\nESITO: in trattativa', 'Ne parliamo.', 'open', 96],
    ['in trattativa senza scadenza', 'Parliamone.\nESITO: IN TRATTATIVA', 'Parliamone.', 'open', 0],
    ['una scadenza sopra un esito «accettato» non conta (la riga si toglie lo stesso)', 'Va bene.\nSCADENZA: 3 mesi\nESITO: ACCETTATO', 'Va bene.', 'accept', 0],
    ['una scadenza sopra un esito «rifiutato» non conta', 'No.\nSCADENZA: 3 mesi\nESITO: RIFIUTATO', 'No.', 'refuse', 0],
    ['la scadenza senza la riga d\'esito vale (dalla versione 41: la questione resta aperta; le decisioni già prese non si toccano, vedi t25)', 'Va bene.\nSCADENZA: 3 mesi', 'Va bene.', '', 12],
    ['una scadenza che non si legge con l\'esito «in trattativa»', 'Ne parliamo.\nSCADENZA: presto\nESITO: IN TRATTATIVA', 'Ne parliamo.', 'open', 0],
    ['un testo vuoto', '', '', '', 0],
    ['nullo', null, '', '', 0],
    ['la riga d\'esito sola', 'ESITO: IN TRATTATIVA', '', 'open', 0]
  ];
  const sr = await ev(c => c.map(([, v]) => window.__t.splitReply(v)), SR);
  SR.forEach(([nome, , testo, esitoAtteso, sett], i) => check(`la risposta della nazione si divide in testo, esito e scadenza: ${nome}`, sr[i].text === testo && sr[i].outcome === esitoAtteso && sr[i].weeks === sett, [sr[i], testo, esitoAtteso, sett]));

  // =============================================================== 2. il piano: che cosa ne è di ogni trattativa a un dato salto
  console.log('— il piano delle trattative a un salto di tempo');
  await restart(PL);
  const N = (id, from, origin, type, weight, extra = {}) => Object.assign({ id, from, origin, type, weight, text: 'testo ' + id, decision: '', talk: true }, extra);
  const piano = (settimane, neg, inbox) => ev(([w, neg, inbox]) => { const S = window.__t.getState(); S.neg = neg; S.inbox = inbox; return window.__t.negotiationPlan(w).map(p => [p.m.id, p.fate, p.left, !!p.isNew]); }, [settimane, neg, inbox]);
  const VUOTO = [];
  check('senza trattative e senza messaggi in colloquio il piano è vuoto', uguali(await piano(4, VUOTO, VUOTO), []));
  check('un messaggio senza colloquio, o già deciso, non è nel piano: si chiude come sempre',
    uguali(await piano(4, VUOTO, [N('m1', 'PAK', 'nation', 'accordo', 3, { talk: false }), N('m2', 'FRA', 'nation', 'richiesta', 2, { decision: 'accept' })]), []));
  check('un messaggio in colloquio senza scadenza fissata ha sei mesi: a un mese ne restano 20 (5 mesi) e diventa una trattativa «nuova»',
    uguali(await piano(4, VUOTO, [N('m1', 'PAK', 'nation', 'accordo', 3)]), [['m1', 'go', 20, true]]));
  check('con la scadenza fissata dalla nazione conta quella: 12 settimane, salto di un mese, ne restano 8', uguali(await piano(4, VUOTO, [N('m1', 'PAK', 'nation', 'accordo', 3, { left: 12 })]), [['m1', 'go', 8, true]]));
  check('un salto di sei mesi scade i sei mesi predefiniti (24 − 24 = 0): scaduto', uguali(await piano(24, VUOTO, [N('m1', 'PAK', 'nation', 'accordo', 3)]), [['m1', 'expire', 0, false]]));
  check('…e un salto di un anno scade anche quelli fissati a 40 settimane (48 > 40), ma non quelli a 52', uguali(await piano(48, VUOTO, [N('m1', 'PAK', 'nation', 'accordo', 3, { left: 40 }), N('m2', 'FRA', 'nation', 'richiesta', 2, { left: 52 })]), [['m1', 'expire', 0, false], ['m2', 'go', 4, true]]));
  check('una trattativa già aperta si consuma: a un mese da 10 a 6 settimane, e non è «nuova»', uguali(await piano(4, [N('m1', 'PAK', 'nation', 'accordo', 3, { left: 10 })], VUOTO), [['m1', 'go', 6, false]]));
  check('una trattativa a cui restano 4 settimane scade con un salto di un mese (4 − 4 = 0), anche se è una proposta del giocatore', uguali(await piano(4, [N('n1', 'FRA', 'player', 'richiesta', 2, { left: 4 })], VUOTO), [['n1', 'expire', 0, false]]));
  check('una trattativa a cui l\'altra parte ha già risposto (accettata o rifiutata) si chiude con la risposta, qualunque sia il tempo che resta',
    uguali(await piano(4, [N('m2', 'GBR', 'nation', 'colloquio', 2, { decision: 'accept', auto: true, left: 99 }), N('n1', 'FRA', 'player', 'accordo', 2, { decision: 'refuse', auto: true, left: 1 })], VUOTO), [['m2', 'settle', 0, false], ['n1', 'settle', 0, false]]));
  check('un messaggio in colloquio con il tempo scaduto è «scaduto» anche se non era ancora una trattativa; uno senza scadenza fissata e un salto di un mese resta aperto',
    uguali(await piano(4, VUOTO, [N('m5', 'URSS', 'nation', 'richiesta', 2, { left: 4 }), N('m6', 'AUT', 'nation', 'richiesta', 2)]), [['m5', 'expire', 0, false], ['m6', 'go', 20, true]]));
  check('tutto insieme: le trattative aperte per prime nell\'ordine in cui sono, poi i messaggi della posta',
    uguali(await piano(4, [N('m1', 'PAK', 'nation', 'accordo', 3, { left: 10 }), N('n1', 'FRA', 'player', 'richiesta', 2, { left: 4 }), N('m2', 'GBR', 'nation', 'colloquio', 2, { decision: 'accept', auto: true })],
      [N('m5', 'URSS', 'nation', 'richiesta', 2), N('m6', 'AUT', 'nation', 'richiesta', 2, { left: 4 })]),
      [['m1', 'go', 6, false], ['n1', 'expire', 0, false], ['m2', 'settle', 0, false], ['m5', 'go', 20, true], ['m6', 'expire', 0, false]]));
  check('sono tre i posti: con tre trattative che restano aperte un messaggio in colloquio non ne trova uno («drop»), ma se è scaduto è scaduto',
    uguali(await piano(4, [N('m1', 'PAK', 'nation', 'accordo', 3, { left: 30 }), N('m2', 'FRA', 'nation', 'richiesta', 2, { left: 30 }), N('n1', 'GBR', 'player', 'accordo', 2, { left: 30 })],
      [N('m5', 'URSS', 'nation', 'richiesta', 2), N('m6', 'AUT', 'nation', 'richiesta', 2, { left: 4 })]),
      [['m1', 'go', 26, false], ['m2', 'go', 26, false], ['n1', 'go', 26, false], ['m5', 'drop', 0, false], ['m6', 'expire', 0, false]]));
  check('un posto che si libera nello stesso periodo (una trattativa scade, un\'altra si chiude con una risposta) lo prende un messaggio in colloquio',
    uguali(await piano(4, [N('m1', 'PAK', 'nation', 'accordo', 3, { left: 30 }), N('m2', 'FRA', 'nation', 'richiesta', 2, { left: 3 }), N('n1', 'GBR', 'player', 'accordo', 2, { decision: 'accept', auto: true })],
      [N('m5', 'URSS', 'nation', 'richiesta', 2), N('m6', 'AUT', 'nation', 'colloquio', 1)]),
      [['m1', 'go', 26, false], ['m2', 'expire', 0, false], ['n1', 'settle', 0, false], ['m5', 'go', 20, true], ['m6', 'go', 20, true]]));
  check('i posti se li contendono anche i messaggi: con due trattative che restano e due messaggi in colloquio il primo trova l\'ultimo posto, il secondo no («drop»)',
    uguali(await piano(4, [N('m1', 'PAK', 'nation', 'accordo', 3, { left: 30 }), N('m2', 'FRA', 'nation', 'richiesta', 2, { left: 30 })],
      [N('m5', 'URSS', 'nation', 'richiesta', 2), N('m6', 'AUT', 'nation', 'richiesta', 2)]),
      [['m1', 'go', 26, false], ['m2', 'go', 26, false], ['m5', 'go', 20, true], ['m6', 'drop', 0, false]]));
  check('senza trattative aperte e con quattro messaggi in colloquio se ne tengono tre (i primi della posta) e il quarto no',
    uguali(await piano(4, VUOTO, [N('m5', 'URSS', 'nation', 'richiesta', 2), N('m6', 'AUT', 'nation', 'richiesta', 2), N('m7', 'FRG', 'nation', 'colloquio', 1), N('m8', 'GBR', 'nation', 'accordo', 2)]),
      [['m5', 'go', 20, true], ['m6', 'go', 20, true], ['m7', 'go', 20, true], ['m8', 'drop', 0, false]]));
  await restart(PL);

  console.log('— che cosa legge il motore');
  const CTX = await ev(() => {
    const T = window.__t, S = T.getState();
    const n = (id, from, origin, type, weight, extra) => Object.assign({ id, from, origin, type, weight, text: 'testo ' + id, decision: '', talk: true }, extra);
    S.neg = [n('m1', 'PAK', 'nation', 'accordo', 3, { left: 10 }), n('n1', 'FRA', 'player', 'richiesta', 2, { left: 4 }), n('m2', 'GBR', 'nation', 'colloquio', 2, { decision: 'accept', auto: true }),
      n('n2', 'URSS', 'player', 'ultimatum', 2, { decision: 'refuse', auto: true })];
    S.inbox = [n('m5', 'AUT', 'nation', 'richiesta', 2), n('m6', 'FRG', 'nation', 'richiesta', 2, { left: 4 })];
    const plan = T.negotiationPlan(4);
    return { neg: T.negotiationsContext(plan), msg: T.messagesContext(plan), none: T.negotiationsContext([]), nome: ['AUT', 'FRG'].map(c => T.countries[c] && T.countries[c].name) };
  });
  check('il motore legge le trattative aperte: come va ciascuna in questo periodo (resta aperta con il tempo che ne rimane, scade, si chiude con la risposta), di chi è la proposta, il testo',
    CTX.neg.startsWith('Trattative aperte del giocatore (le tiene il gioco, che ne applica da solo l\'effetto sulle relazioni quando si chiudono: non ripeterlo in "relazioni" e non decidere tu l\'esito; racconta invece cosa succede nel frattempo, le attese e le pressioni):\n')
    && CTX.neg.includes('- Pakistan (PAK), proposta di accordo, peso 3/5, scritta da loro: resta aperta, dopo questo periodo restano 1 mese e 2 settimane. Testo: «testo m1»\n')
    && CTX.neg.includes('- Francia (FRA), richiesta, peso 2/5, proposta del giocatore: SCADE in questo periodo senza esito (la proposta cade senza effetto). Testo: «testo n1»\n')
    && CTX.neg.includes('- Regno Unito (GBR), richiesta di colloquio, peso 2/5, scritta da loro: ACCETTATO NEL COLLOQUIO (l\'effetto conta in questo periodo). Testo: «testo m2»\n')
    && CTX.neg.includes('- Unione Sovietica (URSS), ultimatum, peso 2/5, proposta del giocatore: RIFIUTATA NEL COLLOQUIO (l\'effetto conta in questo periodo). Testo: «testo n2»\n')
    && CTX.neg.includes('- Austria (AUT), richiesta, peso 2/5, scritta da loro: si apre ora e resta aperta, dopo questo periodo restano 5 mesi. Testo: «testo m5»\n')
    && CTX.neg.endsWith('Testo: «testo m5»\n') && CTX.neg.split('\n- ').length === 6, CTX.neg);
  const diretta = await ev(() => window.__t.turnPrompt(['Costruire una scuola.'], '1 mese', true));
  check('turnPrompt chiamata senza il piano se lo calcola da sola, con il salto scelto: le trattative sono raccontate lo stesso',
    diretta.includes('Trattative aperte del giocatore (') && diretta.includes('- Pakistan (PAK), proposta di accordo, peso 3/5, scritta da loro: resta aperta, dopo questo periodo restano 1 mese e 2 settimane. Testo: «testo m1»\n')
    && diretta.includes('- Austria (AUT), richiesta, peso 2/5, scritta da loro: si apre ora e resta aperta, dopo questo periodo restano 5 mesi.'), diretta.slice(0, 160));
  check('…un messaggio della posta il cui tempo scade non è nel blocco delle trattative ma in quello dei messaggi, come «scaduto senza esito»; uno che va avanti resta «in trattativa (colloquio)» lì e si apre come trattativa nell\'altro',
    !CTX.neg.includes('FRG') && CTX.msg.includes(`- ${CTX.nome[1]} (FRG), richiesta, peso 2/5: SCADUTO SENZA ESITO. Testo: «testo m6»`) && CTX.msg.includes(`- ${CTX.nome[0]} (AUT), richiesta, peso 2/5: IN TRATTATIVA (COLLOQUIO). Testo: «testo m5»`), CTX.msg);
  check('senza trattative il blocco non c\'è', CTX.none === '');
  // quanto pesa: ogni trattativa aggiunge una riga alla richiesta (il testo è tagliato come per i messaggi), senza trattative la richiesta non cambia
  const PESO = await ev(() => {
    const T = window.__t, S = T.getState(), x = 'x'.repeat(360);                                  // il testo più lungo che una trattativa può avere (come i messaggi)
    const n = (id, from, origin, type, weight, left) => ({ id, from, origin, type, weight, text: x, decision: '', talk: true, left });
    const prima = JSON.stringify({ neg: S.neg, inbox: S.inbox });
    S.inbox = []; S.neg = [];
    const nessuna = T.turnPrompt([], '1 mese', true).length;
    S.neg = [n('m1', 'FRA', 'nation', 'accordo', 3, 10)];
    const una = T.turnPrompt([], '1 mese', true).length;
    S.neg = [n('m1', 'FRA', 'nation', 'accordo', 3, 10), n('m2', 'GBR', 'nation', 'richiesta', 2, 3), n('n1', 'PAK', 'player', 'ultimatum', 2, 24)];
    const tre = T.turnPrompt([], '1 mese', true).length;
    const dopo = JSON.parse(prima); S.neg = dopo.neg; S.inbox = dopo.inbox;                     // il resto della prova ritrova lo stato com'era
    return { nessuna, una, tre };
  });
  check('quanto pesa la richiesta: senza trattative è di meno di 12.000 caratteri (come prima), con una trattativa dal testo più lungo possibile (360 caratteri) ne ha meno di 1.100 in più e con tre meno di 2.200 in più',
    PESO.nessuna < 12000 && PESO.una - PESO.nessuna > 0 && PESO.una - PESO.nessuna < 1100 && PESO.tre - PESO.nessuna > PESO.una - PESO.nessuna && PESO.tre - PESO.nessuna < 2200, PESO);

  console.log('— la lettura sicura delle trattative nei salvataggi');
  const NG = (extra = {}) => Object.assign({ id: 'm1', from: 'PAK', origin: 'nation', type: 'accordo', weight: 3, text: 'Un patto.', decision: '', left: 12, since: 'gennaio 1961' }, extra);
  const NP = (extra = {}) => Object.assign({ id: 'n1', from: 'FRA', origin: 'player', type: 'richiesta', weight: 2, text: 'Datemi il passaggio.', decision: '', left: 12, since: 'gennaio 1961' }, extra);
  const clean = raw => ev(raw => JSON.parse(JSON.stringify(window.__t.cleanNegSave(raw))), raw);
  check('una trattativa valida si legge com\'è, con una sola copia dei campi noti e sempre «talk»', uguali(await clean([NG()]), [{ id: 'm1', from: 'PAK', origin: 'nation', type: 'accordo', weight: 3, text: 'Un patto.', decision: '', talk: true, left: 12, since: 'gennaio 1961' }]));
  check('una proposta del giocatore vale sempre peso 2 qualunque peso dica il file, e la decisione è sempre «del colloquio» (auto)',
    uguali(await clean([NP({ weight: 5, decision: 'accept' })]), [{ id: 'n1', from: 'FRA', origin: 'player', type: 'richiesta', weight: 2, text: 'Datemi il passaggio.', decision: 'accept', talk: true, auto: true, left: 12, since: 'gennaio 1961' }]));
  check('una trattativa di una nazione decisa a mano non ha «auto»; decisa dal colloquio sì', uguali((await clean([NG({ decision: 'refuse' })]))[0].auto, undefined) && (await clean([NG({ decision: 'refuse', auto: true })]))[0].auto === true);
  const BRUTTI = [['senza id', { id: undefined }], ['id che non è «m» più cifre', { id: 'x1' }], ['id di proposta («n») su una trattativa di nazione', { id: 'n1' }], ['id di nazione («m») su una proposta del giocatore', { id: 'm1', origin: 'player', type: 'richiesta' }],
    ['id con troppe cifre', { id: 'm12345678' }], ['mittente che non esiste', { from: 'ZZZ' }], ['mittente nullo', { from: null }], ['tipo sconosciuto', { type: 'guerra' }], ['una proposta di tipo «colloquio» (non si può proporre)', { origin: 'player', id: 'n1', type: 'colloquio' }],
    ['testo vuoto', { text: '   ' }], ['testo nullo', { text: null }], ['testo che manca', { text: undefined }], ['peso 0', { weight: 0 }], ['peso 6', { weight: 6 }], ['peso con la virgola', { weight: 2.5 }], ['peso scritto', { weight: '3' }]];
  for (const [nome, extra] of BRUTTI) {
    const r = await clean([NG(extra)]);
    check(`trattativa manomessa (${nome}): si lascia fuori`, r.length === 0, r);
  }
  const SCAD = [['0', 0, 24], ['negativa', -3, 24], ['con la virgola', 5.5, 24], ['scritta', '12', 24], ['troppo lunga (97)', 97, 24], ['nulla', null, 24], ['il massimo (96)', 96, 96], ['il minimo (1)', 1, 1]];
  for (const [nome, v, atteso] of SCAD) {
    const r = await clean([NG({ left: v })]);
    check(`trattativa con una scadenza ${nome}: ${atteso === 24 ? 'si lascia a sei mesi (nessuna scadenza fissata)' : 'si legge'}`, r.length === 1 && (atteso === 24 ? !('left' in r[0]) : r[0].left === atteso), r);
  }
  const R1 = await clean([NG(), NG({ id: 'm2' }), NG({ id: 'm3', from: 'FRA' }), NG({ id: 'm1', from: 'GBR' }), NG({ id: 'm4', from: 'GBR' }), NG({ id: 'm5', from: 'URSS' })]);
  check('una per Stato, un id una volta sola, al massimo tre: la seconda del Pakistan, l\'id ripetuto e la quarta si lasciano fuori', uguali(R1.map(x => [x.id, x.from]), [['m1', 'PAK'], ['m3', 'FRA'], ['m4', 'GBR']]), R1.map(x => [x.id, x.from]));
  check('un valore che non è un elenco, o elementi che non sono oggetti, non rompono nulla', uguali(await clean('boh'), []) && uguali(await clean(null), []) && uguali(await clean({ 0: NG() }), []) && uguali(await clean([null, 3, 'x', [NG()], NG()]).then(x => x.length), 1));
  check('un testo lungo si taglia come per i messaggi e le parentesi angolari si tolgono', await ev(() => { const r = window.__t.cleanNegSave([{ id: 'm1', from: 'PAK', origin: 'nation', type: 'accordo', weight: 3, text: '<b>' + 'a'.repeat(1000) + '</b>' }]); return r.length === 1 && r[0].text.length <= window.__t.MAX_MSG_LEN && !/[<>]/.test(r[0].text); }));
  check('la data d\'inizio si legge solo se è un testo, e si taglia', await ev(() => { const T = window.__t, base = { id: 'm1', from: 'PAK', origin: 'nation', type: 'accordo', weight: 3, text: 'x' };
    const a = T.cleanNegSave([Object.assign({}, base, { since: 'x'.repeat(100) })])[0], b = T.cleanNegSave([Object.assign({}, base, { since: 7 })])[0], c = T.cleanNegSave([Object.assign({}, base, { since: '<i>' })])[0];
    return a.since.length <= T.MEM_DATE_LEN && !('since' in b) && !/[<>]/.test(c.since || ''); }));

  // =============================================================== 3. un messaggio con cui si parla e che non si conclude resta aperto come trattativa
  console.log('— un messaggio in colloquio che non si conclude diventa una trattativa aperta');
  await conMessaggi();
  const R0 = { PAK: await relOf(PL, 'PAK'), FRA: await relOf(PL, 'FRA'), GBR: await relOf(PL, 'GBR'), URSS: await relOf(PL, 'URSS') };
  check('le relazioni di partenza sono i valori del file dei dati', ['PAK', 'FRA', 'GBR', 'URSS'].every(c => R0[c] === base(PL, c)), R0);
  check('prima di rispondere: tre messaggi nella posta, nessuna trattativa e il pannello delle trattative non si vede', uguali((await inbox()).map(m => m.id), ['m1', 'm2', 'm3']) && (await neg()).length === 0 && (await panNeg()).hidden === true);

  await clicca('m1', 'reply');
  await dici('Ne parliamo.\nSCADENZA: 3 mesi\nESITO: IN TRATTATIVA', 'Parliamone');
  check('la nazione fissa un termine: nel colloquio c\'è la sua battuta senza le righe del gioco, poi una nota con la scadenza',
    uguali(await bolle(), [TESTO1, 'Parliamone', 'Ne parliamo.', `${NOME.PAK} fissa un termine: 3 mesi.`]), await bolle());
  const h1 = (await ev(() => window.__t.getState().diplo.history)).at(-1);
  check('la storia del colloquio tiene la risposta com\'è arrivata, con le righe (la nazione ricorda di aver concluso)', h1.role === 'assistant' && h1.content === 'Ne parliamo.\nSCADENZA: 3 mesi\nESITO: IN TRATTATIVA', h1);
  const r1 = ultimaRichiesta.at(-1).content;
  check('alla nazione la richiesta porta la nota del gioco: la sua lettera è da regolare, le parole d\'esito, come fissare la scadenza (da una settimana a due anni, sei mesi se tace)',
    r1.startsWith(`[Nota del gioco, non citarla: la tua lettera al giocatore («${TESTO1}») è ancora da regolare. Chiudi ogni tua risposta con una riga a sé: ESITO: ACCETTATO se il giocatore ha accettato`)
    && r1.includes('ESITO: IN TRATTATIVA se resta qualcosa da concordare') && r1.includes('scrivi prima, in una riga a sé, SCADENZA: 3 mesi (da una settimana a due anni; senza termine restano 6 mesi).'), r1.slice(0, 900));
  const m1 = (await inbox())[0];
  check('il messaggio resta nella posta, in colloquio, con la scadenza fissata (12 settimane) e senza una decisione', m1.id === 'm1' && m1.talk === true && m1.left === 12 && m1.decision === '', m1);
  check('sotto il colloquio: «In trattativa» e dove si decide (finché sta nella posta, «nella posta»)', (await esito()).trim() === 'In trattativa: puoi continuare il colloquio o scegliere «Accetta» o «Rifiuta» nella posta.', await esito());
  await tabAzioni();
  const c1 = (await lista('#msgList'))[0];
  check('la scheda dice che, se non si conclude, il messaggio resta aperto anche dopo «Avanza», con la scadenza fissata dalla nazione (3 mesi)',
    c1.status === 'In trattativa: il colloquio conta per questo periodo, senza effetto automatico sulle relazioni. Se non si conclude, resta aperta anche dopo «Avanza» (scadenza: 3 mesi).', c1.status);
  check('il pannello delle trattative non c\'è ancora: la trattativa si apre con «Avanza»', (await panNeg()).hidden === true);

  await clicca('m2', 'reply');
  await dici('Vediamo.\nESITO: IN TRATTATIVA', 'Che ne dite?');
  check('senza scadenza scritta dalla nazione non c\'è la nota sul termine e valgono i sei mesi', uguali(await bolle(), [TESTO2, 'Che ne dite?', 'Vediamo.']) && !('left' in (await inbox())[1]), [await bolle(), (await inbox())[1]]);
  check('la scheda dice «scadenza: 6 mesi»', (await lista('#msgList'))[1].status.endsWith('(scadenza: 6 mesi).'), (await lista('#msgList'))[1].status);
  check('il colloquio con il Pakistan è messo da parte (con il suo messaggio m1), quello con la Francia è aperto (m2)', (await diplo()).msgId === 'm2' && (await threads()).pakistan.msgId === 'm1', [await diplo(), await threads()]);

  await turn({ messaggi: [MSG('PAK', 'colloquio', 1, 'Ancora noi.'), MSG('URSS', 'ultimatum', 2, 'Ritiratevi.')] });
  const P2 = await ultimoTurno();
  check('il motore legge le due trattative che si aprono, con il tempo che resta, e non deve far scrivere gli Stati con cui c\'è una trattativa aperta',
    P2.includes('Trattative aperte del giocatore (le tiene il gioco')
    && P2.includes(`- ${NOME.PAK} (PAK), proposta di accordo, peso 3/5, scritta da loro: si apre ora e resta aperta, dopo questo periodo restano 2 mesi. Testo: «${TESTO1}»\n`)
    && P2.includes(`- ${NOME.FRA} (FRA), richiesta, peso 2/5, scritta da loro: si apre ora e resta aperta, dopo questo periodo restano 5 mesi. Testo: «${TESTO2}»\n`)
    && P2.includes(`Non scrivere a nome di uno Stato con cui il giocatore ha una trattativa aperta (${NOME.PAK} (PAK), ${NOME.FRA} (FRA)).`)
    && P2.includes('le sue trattative aperte') && P2.includes('delle trattative aperte (raccontane l\'evolversi, senza decidere tu l\'esito)'), P2.slice(0, 200));
  check('…e i messaggi: quelli in colloquio sono «in trattativa (colloquio)», quello senza risposta «ignorato»',
    P2.includes(`- ${NOME.PAK} (PAK), proposta di accordo, peso 3/5: IN TRATTATIVA (COLLOQUIO). Testo: «${TESTO1}»`) && P2.includes(`- ${NOME.GBR} (GBR), richiesta di colloquio, peso 2/5: IGNORATO (SENZA RISPOSTA). Testo: «${TESTO3}»`));
  const NEG1 = [{ id: 'm1', from: 'PAK', origin: 'nation', type: 'accordo', weight: 3, text: TESTO1, decision: '', talk: true, left: 8, age: 4, since: 'gennaio 1961' },
    { id: 'm2', from: 'FRA', origin: 'nation', type: 'richiesta', weight: 2, text: TESTO2, decision: '', talk: true, left: 20, age: 4, since: 'gennaio 1961' }];
  check('all\'«Avanza» i due messaggi in colloquio passano alle trattative, con le settimane che restano (12 − 4 = 8 e 24 − 4 = 20), la loro età (4 settimane) e la data d\'apertura', uguali(await neg(), NEG1), await neg());
  check('nella posta resta solo il nuovo messaggio dell\'Unione Sovietica (id m4: gli id non si riusano); quello del Pakistan è scartato, ha già una trattativa aperta',
    uguali(await inbox(), [{ id: 'm4', from: 'URSS', type: 'ultimatum', weight: 2, text: 'Ritiratevi.', decision: '', talk: false }]), await inbox());
  const L2 = (await logLines('m')).at(-1);
  check('la cronaca: come si sono chiusi i messaggi (in trattativa, ignorato), le trattative aperte e il tempo che resta, il nuovo messaggio e lo scarto', uguali(L2, [
    `Messaggio di ${NOME.PAK} (proposta di accordo, peso 3): in trattativa (colloquio)`,
    `Messaggio di ${NOME.FRA} (richiesta, peso 2): in trattativa (colloquio)`,
    `Messaggio di ${NOME.GBR} (richiesta di colloquio, peso 2): ignorato (senza risposta)`,
    `Trattativa aperta con ${NOME.PAK} (proposta di accordo, peso 3): restano 2 mesi.`,
    `Trattativa aperta con ${NOME.FRA} (richiesta, peso 2): restano 5 mesi.`,
    `Nuovo messaggio da ${NOME.URSS} (ultimatum, peso 2): «Ritiratevi.»`,
    AVVISO_SCARTI(1)]), L2);
  const R2 = { PAK: await relOf(PL, 'PAK'), FRA: await relOf(PL, 'FRA'), GBR: await relOf(PL, 'GBR'), URSS: await relOf(PL, 'URSS') };
  check('le relazioni non cambiano per i messaggi che restano aperti (valgono 0) e calano di 2 per quello ignorato (richiesta di colloquio, peso 2, ignorare −1 per punto)',
    R2.PAK === R0.PAK && R2.FRA === R0.FRA && R2.GBR === limita(R0.GBR - 2) && R2.URSS === R0.URSS, [R0, R2]);
  const pn = await panNeg();
  check('compare il pannello «Trattative aperte (2)» e la posta dice «Messaggi in arrivo (1)»', pn.hidden === false && pn.title === 'Trattative aperte (2)' && (await page.textContent('#msgTitle')) === 'Messaggi in arrivo (1)', [pn, await page.textContent('#msgTitle')]);
  const LN = await lista('#negList'), LM = await lista('#msgList');
  check('le schede delle trattative: chi, che cosa, quanto resta e da quando, il testo, le poste, lo stato, i tre pulsanti con il loro nome', uguali(LN, [
    { id: 'm1', from: NOME.PAK, type: 'Proposta di accordo', left: 'Restano 2 mesi alla scadenza. Aperta da: gennaio 1961.', text: `«${TESTO1}»`, stakes: poste('PAK', 'accordo', 3, R0.PAK, true), status: STATO_TRATT, cls: 'msg-item neg-item', buttons: PULSANTI('PAK', 'accordo', 3, true) },
    { id: 'm2', from: NOME.FRA, type: 'Richiesta', left: 'Restano 5 mesi alla scadenza. Aperta da: gennaio 1961.', text: `«${TESTO2}»`, stakes: poste('FRA', 'richiesta', 2, R0.FRA, true), status: STATO_TRATT, cls: 'msg-item neg-item', buttons: PULSANTI('FRA', 'richiesta', 2, true) }]), LN);
  check('la scheda del messaggio nuovo nella posta è come sempre (senza scadenza), con «Rispondi»', uguali(LM, [
    { id: 'm4', from: NOME.URSS, type: 'Ultimatum', left: '', text: '«Ritiratevi.»', stakes: poste('URSS', 'ultimatum', 2, R0.URSS, false), status: 'Senza risposta: se fai avanzare il tempo conta come ignorato.', cls: 'msg-item', buttons: PULSANTI('URSS', 'ultimatum', 2, false) }]), LM);
  check('accanto ad «Avanza» c\'è solo l\'avviso del messaggio senza risposta (con questo salto nessuna trattativa scade)', (await avviso()) === 'Hai 1 messaggio senza risposta: se premi «Avanza» conta come ignorato.', await avviso());
  check('i colloqui restano legati alle loro trattative (gli id non cambiano passando dalla posta alle trattative)', (await diplo()).msgId === 'm2' && (await threads()).pakistan.msgId === 'm1', [await diplo(), await threads()]);
  check('sotto il colloquio con la Francia: In trattativa, i pulsanti stanno nelle «Trattative aperte» e dice quanto resta', (await esito()).trim() === 'In trattativa: puoi continuare il colloquio o scegliere «Accetta» o «Rifiuta» nelle «Trattative aperte». Restano 5 mesi alla scadenza.', await esito());

  // =============================================================== 4. il tempo scorre: scadenze, decisioni a mano, una trattativa che scade
  // (salti di una settimana: in tre settimane le relazioni non hanno ancora la deriva lenta verso i valori di partenza, e i numeri sono esatti)
  console.log('— il tempo scorre: la scadenza, le decisioni a mano, la trattativa che scade');
  await conMessaggi();
  await clicca('m1', 'reply');
  await dici('Ne parliamo.\nSCADENZA: 3 settimane\nESITO: IN TRATTATIVA', 'Parliamone');
  await clicca('m2', 'reply');
  await dici('Vediamo.\nSCADENZA: 2 settimane\nESITO: IN TRATTATIVA', 'Che ne dite?');
  check('una scadenza in settimane: la nota dice «2 settimane» e il messaggio la tiene', uguali(await bolle(), [TESTO2, 'Che ne dite?', 'Vediamo.', `${NOME.FRA} fissa un termine: 2 settimane.`]) && (await inbox())[1].left === 2, await bolle());
  await turn({ messaggi: [MSG('URSS', 'ultimatum', 2, 'Ritiratevi.')] }, '1 settimana');
  check('un salto di una settimana toglie una settimana: restano 2 (3 − 1) e 1 (2 − 1)', uguali(await neg(), [
    { id: 'm1', from: 'PAK', origin: 'nation', type: 'accordo', weight: 3, text: TESTO1, decision: '', talk: true, left: 2, age: 1, since: 'gennaio 1961' },
    { id: 'm2', from: 'FRA', origin: 'nation', type: 'richiesta', weight: 2, text: TESTO2, decision: '', talk: true, left: 1, age: 1, since: 'gennaio 1961' }]), await neg());
  const LW = (await logLines('m')).at(-1);
  check('la cronaca dice le settimane che restano, al singolare quando è una sola', uguali(LW.slice(3, 5), [`Trattativa aperta con ${NOME.PAK} (proposta di accordo, peso 3): restano 2 settimane.`, `Trattativa aperta con ${NOME.FRA} (richiesta, peso 2): restano 1 settimana.`]), LW);
  check('le schede dicono «Restano 2 settimane» e «Restano 1 settimana»', uguali((await lista('#negList')).map(c => c.left), ['Restano 2 settimane alla scadenza. Aperta da: gennaio 1961.', 'Restano 1 settimana alla scadenza. Aperta da: gennaio 1961.']), (await lista('#negList')).map(c => c.left));
  check('il messaggio ignorato (Regno Unito, richiesta di colloquio, peso 2) costa −2, esatto', (await relOf(PL, 'GBR')) === limita(base(PL, 'GBR') - 2), await relOf(PL, 'GBR'));

  const ULTIM = 'Hai 1 messaggio senza risposta: se premi «Avanza» conta come ignorato.';
  check('l\'avviso accanto ad «Avanza» con un mese di salto: scadono tutte e due le trattative (restano 2 e 1 settimana)', (await avviso()) === `${ULTIM} Le trattative con ${NOME.PAK} e ${NOME.FRA} scadono con questo salto di tempo: contano come ignorate.`, await avviso());
  await page.selectOption('#jump', '1 settimana');
  check('…con una settimana scade solo quella della Francia (1 − 1 = 0): l\'avviso cambia scegliendo il salto', (await avviso()) === `${ULTIM} La trattativa con ${NOME.FRA} scade con questo salto di tempo: conta come ignorata.`, await avviso());
  await page.selectOption('#jump', '1 mese');
  await page.selectOption('#jump', '1 settimana');

  // un «Avanza» che non riesce non cambia niente: il tempo non passa, le settimane restano quelle di prima e la posta non cambia
  const prima = await stato();
  await ev(() => { window.__queue.push(new Error('rete assente')); });
  await advance();
  const dopo = await stato();
  check('un «Avanza» che non riesce lascia le trattative come erano (2 e 1 settimane), la posta, il turno e la data', uguali(dopo.neg, prima.neg) && uguali(dopo.inbox, prima.inbox) && dopo.turn === prima.turn && dopo.year === prima.year && dopo.neg[0].left === 2 && dopo.neg[1].left === 1, [prima.neg, dopo.neg, prima.turn, dopo.turn]);

  // decidere a mano nelle trattative: «Accetta» e «Rifiuta» si possono premere e riprendere, e la risposta conta subito, qualunque sia il tempo che resta
  await cliccaN('m1', 'accept');
  let cp = (await lista('#negList'))[0];
  check('«Accetta» nella trattativa: la scheda dice «Accettato», il pulsante è premuto, non si parla più di scadenza', cp.status === 'Accettato: avrà effetto quando fai avanzare il tempo.' && cp.left === '' && cp.buttons[0].pressed === 'true' && cp.buttons[1].pressed === 'false', cp);
  check('…e l\'avviso non nomina più il Pakistan (la sua risposta conta, non scade)', (await avviso()) === `${ULTIM} La trattativa con ${NOME.FRA} scade con questo salto di tempo: conta come ignorata.`, await avviso());
  await cliccaN('m1', 'accept');
  cp = (await lista('#negList'))[0];
  check('premuto di nuovo, «Accetta» toglie la risposta: la trattativa torna aperta con il suo tempo', cp.status === STATO_TRATT && cp.left === 'Restano 2 settimane alla scadenza. Aperta da: gennaio 1961.' && cp.buttons[0].pressed === 'false', cp);
  await cliccaN('m1', 'refuse');
  cp = (await lista('#negList'))[0];
  const n1 = (await neg())[0];
  check('«Rifiuta» a mano: «Rifiutato», pulsante premuto; la risposta è «sua» (non del colloquio)', cp.status === 'Rifiutato: avrà effetto quando fai avanzare il tempo.' && cp.buttons[1].pressed === 'true' && cp.buttons[0].pressed === 'false'
    && n1.decision === 'refuse' && n1.auto === false, [cp, n1]);
  const dopoRifiuto = await salvato();
  check('«Rifiuta» a mano si salva subito (non solo all\'«Avanza»): nel salvataggio la trattativa ha la risposta «refuse»', !!dopoRifiuto && (dopoRifiuto.game.neg || []).some(m => m.id === n1.id && m.decision === 'refuse'), dopoRifiuto && dopoRifiuto.game.neg);

  await turn({}, '1 settimana');
  const L3 = (await logLines('m')).at(-1);
  check('la cronaca: l\'ultimatum ignorato, l\'accordo rifiutato a mano, la richiesta scaduta senza esito; nessuna trattativa va avanti', uguali(L3, [
    `Messaggio di ${NOME.URSS} (ultimatum, peso 2): ignorato (senza risposta)`,
    `Messaggio di ${NOME.PAK} (proposta di accordo, peso 3): rifiutato`,
    `Messaggio di ${NOME.FRA} (richiesta, peso 2): scaduto senza esito`]), L3);
  const R3 = { PAK: await relOf(PL, 'PAK'), FRA: await relOf(PL, 'FRA'), GBR: await relOf(PL, 'GBR'), URSS: await relOf(PL, 'URSS') };
  check('le relazioni: Unione Sovietica −10 (ultimatum ignorato, peso 2), Pakistan −6 (accordo rifiutato, peso 3), Francia −4 (richiesta scaduta = ignorata, peso 2); le altre non si muovono',
    R3.URSS === limita(base(PL, 'URSS') - 10) && R3.PAK === limita(base(PL, 'PAK') - 6) && R3.FRA === limita(base(PL, 'FRA') - 4) && R3.GBR === limita(base(PL, 'GBR') - 2), R3);
  check('finite le trattative: il pannello sparisce, la posta è vuota e i colloqui non sono più legati a nulla', (await panNeg()).hidden === true && (await neg()).length === 0 && (await inbox()).length === 0
    && (await diplo()).msgId === '' && (await threads()).pakistan.msgId === '', [await panNeg(), await diplo(), await threads()]);
  const P3 = await ultimoTurno();
  check('il motore ha letto che cosa ne era: il Pakistan «rifiutato» (conta ora), la Francia «scade senza esito», l\'Unione Sovietica «ignorato»; e nessuna trattativa resta aperta (nessuna regola sugli Stati occupati)',
    P3.includes(`- ${NOME.PAK} (PAK), proposta di accordo, peso 3/5, scritta da loro: RIFIUTATO (l'effetto conta in questo periodo). Testo: «${TESTO1}»`)
    && P3.includes(`- ${NOME.FRA} (FRA), richiesta, peso 2/5, scritta da loro: SCADE in questo periodo senza esito (conta come ignorata). Testo: «${TESTO2}»`)
    && P3.includes(`- ${NOME.URSS} (URSS), ultimatum, peso 2/5: IGNORATO (SENZA RISPOSTA). Testo: «Ritiratevi.»`) && !P3.includes('Non scrivere a nome di uno Stato con cui'));
  const MEMW = await ev(() => { const M = window.__t.getState().memory, last = c => (M[c] && M[c].e.length ? M[c].e[M[c].e.length - 1] : null); return { PAK: last('PAK'), FRA: last('FRA'), URSS: last('URSS') }; });
  check('i quaderni delle nazioni: il Pakistan ricorda il rifiuto, la Francia che il giocatore non ha concluso entro la scadenza, l\'Unione Sovietica che non ha risposto',
    MEMW.PAK && MEMW.PAK.s === 'm' && MEMW.PAK.x === `Proposta di accordo al giocatore (peso 3); il giocatore ha rifiutato — «${TESTO1}»`
    && MEMW.FRA && MEMW.FRA.s === 'm' && MEMW.FRA.x === `Richiesta al giocatore (peso 2); il giocatore non ha concluso la trattativa entro la scadenza — «${TESTO2}»`
    && MEMW.URSS && MEMW.URSS.s === 'm' && MEMW.URSS.x === 'Ultimatum al giocatore (peso 2); il giocatore non ha risposto — «Ritiratevi.»', MEMW);

  // un messaggio in colloquio senza scadenza fissata, con un salto lungo: scade prima ancora di aprirsi come trattativa
  console.log('— un salto lungo fa scadere un messaggio in colloquio');
  await conMessaggi();
  await clicca('m2', 'reply');
  await dici('Vediamo.\nESITO: IN TRATTATIVA', 'Che ne dite?');
  await tabAzioni();
  await page.selectOption('#jump', '6 mesi');
  check('con sei mesi di salto l\'avviso dice che la trattativa con la Francia scade (24 − 24 = 0), oltre ai due messaggi senza risposta',
    (await avviso()) === `Hai 2 messaggi senza risposta: se premi «Avanza» contano come ignorati. La trattativa con ${NOME.FRA} scade con questo salto di tempo: conta come ignorata.`, await avviso());
  await page.selectOption('#jump', '1 mese');
  await turn({}, '6 mesi');
  const L4 = (await logLines('m')).at(-1);
  check('la cronaca: il Pakistan e il Regno Unito ignorati, la Francia «scaduto senza esito»; nessuna trattativa si apre', uguali(L4, [
    `Messaggio di ${NOME.PAK} (proposta di accordo, peso 3): ignorato (senza risposta)`,
    `Messaggio di ${NOME.FRA} (richiesta, peso 2): scaduto senza esito`,
    `Messaggio di ${NOME.GBR} (richiesta di colloquio, peso 2): ignorato (senza risposta)`]) && (await neg()).length === 0, L4);
  check('le relazioni: Pakistan −3, Francia −4 (come un messaggio ignorato: richiesta, ignorare −2 per punto, peso 2), Regno Unito −2',
    (await relOf(PL, 'PAK')) === limita(base(PL, 'PAK') - 3) && (await relOf(PL, 'FRA')) === limita(base(PL, 'FRA') - 4) && (await relOf(PL, 'GBR')) === limita(base(PL, 'GBR') - 2),
    [await relOf(PL, 'PAK'), await relOf(PL, 'FRA'), await relOf(PL, 'GBR')]);
  const P4 = await ultimoTurno();
  check('il motore legge la richiesta della Francia «scaduto senza esito» tra i messaggi, e non c\'è un blocco di trattative aperte', P4.includes(`- ${NOME.FRA} (FRA), richiesta, peso 2/5: SCADUTO SENZA ESITO. Testo: «${TESTO2}»`) && !P4.includes('Trattative aperte del giocatore'));

  // =============================================================== 5. la trattativa si conclude nel colloquio; la scelta a mano vince
  console.log('— una trattativa aperta si conclude nel colloquio, e la scelta a mano vince');
  await conMessaggi();
  await clicca('m1', 'reply');
  await dici('Ne parliamo.\nSCADENZA: 3 settimane\nESITO: IN TRATTATIVA', 'Parliamone');
  await clicca('m2', 'reply');
  await dici('Vediamo.\nSCADENZA: 3 settimane\nESITO: IN TRATTATIVA', 'Che ne dite?');
  await turn({}, '1 settimana');
  await cliccaN('m1', 'reply');
  check('«Continua il colloquio» dalla trattativa riprende quello con il Pakistan, con tutto ciò che vi eravate detti e una nota che lo dice',
    uguali(await bolle(), [TESTO1, 'Parliamone', 'Ne parliamo.', `${NOME.PAK} fissa un termine: 3 settimane.`, `Colloquio ripreso (ultimo scambio: gennaio 1961): ${NOME.PAK} rilegge ciò che vi siete detti.`]), await bolle());
  check('sotto il colloquio: ancora in trattativa, con i pulsanti nelle «Trattative aperte» e le settimane che restano (3 − 1 = 2)', (await esito()).trim() === 'In trattativa: puoi continuare il colloquio o scegliere «Accetta» o «Rifiuta» nelle «Trattative aperte». Restano 2 settimane alla scadenza.', await esito());
  await dici('Accordo fatto.\nESITO: ACCETTATO', 'Accetto la vostra proposta');
  check('alla nazione la richiesta porta ancora la nota del gioco anche se la lettera è ormai una trattativa', ultimaRichiesta.at(-1).content.startsWith(`[Nota del gioco, non citarla: la tua lettera al giocatore («${TESTO1}») è ancora da regolare.`), ultimaRichiesta.at(-1).content.slice(0, 200));
  const ACC = `Esito del colloquio: il messaggio di ${NOME.PAK} è accettato. Avrà effetto quando fai avanzare il tempo; i pulsanti nelle «Trattative aperte» lo cambiano.`;
  check('la nazione chiude con «ACCETTATO»: nel colloquio la sua battuta (senza la riga) e la nota dell\'esito', uguali((await bolle()).slice(-2), ['Accordo fatto.', ACC]), (await bolle()).slice(-3));
  let nz = (await neg())[0], cz = (await lista('#negList'))[0];
  check('la trattativa è decisa «dal colloquio» (auto): la scheda lo dice, il pulsante «Accetta» è premuto, non si parla più di scadenza',
    nz.decision === 'accept' && nz.auto === true && cz.status === 'Accettato nel colloquio: avrà effetto quando fai avanzare il tempo. Per cambiarlo premi «Rifiuta»; premendo di nuovo «Accetta» lo annulli.'
    && cz.left === '' && cz.buttons[0].pressed === 'true', [nz, cz]);
  check('sotto il colloquio: l\'esito del colloquio', (await esito()).trim() === ACC, await esito());
  await dici('Aspettate, prima una cosa.\nESITO: IN TRATTATIVA', 'Cioè?');
  nz = (await neg())[0];
  check('se la nazione riapre la questione («in trattativa») l\'esito dato dal colloquio si ritira: la trattativa torna aperta e una nota lo dice', nz.decision === '' && nz.auto === false && (await bolle()).at(-1) === `Il colloquio torna in trattativa: il messaggio di ${NOME.PAK} non è più deciso.`, [nz, (await bolle()).at(-1)]);
  await dici('Va bene, accordo fatto.\nESITO: ACCETTATO', 'Ok');

  await cliccaN('m1', 'refuse');
  nz = (await neg())[0]; cz = (await lista('#negList'))[0];
  check('«Rifiuta» a mano vince sul colloquio: «Rifiutato», non più «del colloquio»; sotto il colloquio: «Scelta tua»', nz.decision === 'refuse' && nz.auto === false && cz.status === 'Rifiutato: avrà effetto quando fai avanzare il tempo.'
    && (await esito()).trim() === `Scelta tua: il messaggio di ${NOME.PAK} è rifiutato. Avrà effetto quando fai avanzare il tempo.`, [nz, cz, await esito()]);
  await cliccaN('m1', 'reply');
  await dici('Insistiamo.\nESITO: ACCETTATO', 'Ripensateci');
  nz = (await neg())[0];
  check('se il colloquio si conclude in modo diverso dalla scelta a mano, questa resta, e una nota lo dice', nz.decision === 'refuse' && nz.auto === false
    && (await bolle()).at(-1) === `Il colloquio si è concluso con «accettato», ma il messaggio di ${NOME.PAK} resta come l'hai deciso tu: rifiutato.`, [nz, (await bolle()).at(-1)]);
  const left5 = (await neg())[0].left, nB5 = (await bolle()).length;
  await dici('Ci pensiamo.\nSCADENZA: 10 settimane\nESITO: IN TRATTATIVA', 'E allora?');
  nz = (await neg())[0];
  check('con la scelta a mano fatta, un «in trattativa» con un nuovo termine non sposta nulla: la scelta resta, le settimane sono quelle di prima e la nota «fissa un termine» non c\'è',
    nz.decision === 'refuse' && nz.auto === false && nz.left === left5 && left5 === 2 && !(await bolle()).slice(nB5).some(x => /fissa un termine/.test(x)), [nz, left5, (await bolle()).slice(nB5)]);
  await cliccaN('m1', 'refuse');
  nz = (await neg())[0]; cz = (await lista('#negList'))[0];
  check('premuto di nuovo, «Rifiuta» toglie la scelta: la trattativa torna aperta, con il suo tempo', nz.decision === '' && cz.status === STATO_TRATT && cz.left === 'Restano 2 settimane alla scadenza. Aperta da: gennaio 1961.', [nz, cz]);
  await cliccaN('m1', 'reply');
  const nC5 = (await bolle()).length;
  await dici('Ci pensiamo.\nSCADENZA: 2 settimane\nESITO: IN TRATTATIVA', 'E allora?');
  check('lo stesso termine ripetuto non si annuncia di nuovo: restano 2 settimane e la nota «fissa un termine» non c\'è', (await neg())[0].left === 2 && !(await bolle()).slice(nC5).some(x => /fissa un termine/.test(x)), [(await neg())[0], (await bolle()).slice(nC5)]);
  await dici('Va bene, accettiamo.\nESITO: ACCETTATO', 'Allora?');
  nz = (await neg())[0];
  check('senza scelta a mano il colloquio decide di nuovo (accettato, del colloquio)', nz.decision === 'accept' && nz.auto === true && (await bolle()).at(-1) === ACC, [nz, (await bolle()).at(-1)]);
  await cliccaN('m2', 'refuse');

  await turn({}, '1 settimana');
  const L5 = (await logLines('m')).at(-1);
  check('la cronaca: il Pakistan «accettato nel colloquio», la Francia «rifiutato» (a mano); nessuna trattativa resta', uguali(L5, [
    `Messaggio di ${NOME.PAK} (proposta di accordo, peso 3): accettato nel colloquio`, `Messaggio di ${NOME.FRA} (richiesta, peso 2): rifiutato`]) && (await neg()).length === 0, L5);
  check('l\'effetto conta una volta sola: Pakistan +12 (accordo accettato, peso 3), Francia −6 (richiesta rifiutata, peso 2)',
    (await relOf(PL, 'PAK')) === limita(base(PL, 'PAK') + 12) && (await relOf(PL, 'FRA')) === limita(base(PL, 'FRA') - 6), [await relOf(PL, 'PAK'), await relOf(PL, 'FRA')]);
  const P5 = await ultimoTurno();
  check('il motore lo ha letto: il Pakistan «ACCETTATO NEL COLLOQUIO», la Francia «RIFIUTATO», e l\'effetto conta in questo periodo',
    P5.includes(`- ${NOME.PAK} (PAK), proposta di accordo, peso 3/5, scritta da loro: ACCETTATO NEL COLLOQUIO (l'effetto conta in questo periodo).`) && P5.includes(`- ${NOME.FRA} (FRA), richiesta, peso 2/5, scritta da loro: RIFIUTATO (l'effetto conta in questo periodo).`));
  const MEM5 = await ev(() => { const M = window.__t.getState().memory; return M.PAK.e[M.PAK.e.length - 1].x; });
  check('il Pakistan ricorda che il giocatore ha accettato nel colloquio', MEM5 === `Proposta di accordo al giocatore (peso 3); il giocatore ha accettato nel colloquio — «${TESTO1}»`, MEM5);

  // =============================================================== 6. al massimo tre trattative; uno Stato che non esiste più
  console.log('— al massimo tre trattative e uno Stato che non esiste più');
  await conMessaggi();
  for (const [id, frase] of [['m1', 'Parliamone'], ['m2', 'Che ne dite?'], ['m3', 'Ci vediamo?']]) {
    await clicca(id, 'reply');
    await dici('Ne parliamo.\nSCADENZA: 3 mesi\nESITO: IN TRATTATIVA', frase);
  }
  await turn({ messaggi: [MSG('URSS', 'ultimatum', 2, 'Ritiratevi.')] });
  check('tre trattative aperte (le tre del colloquio, 8 settimane ciascuna) e il messaggio nuovo nella posta', uguali((await neg()).map(m => [m.id, m.from, m.left]), [['m1', 'PAK', 8], ['m2', 'FRA', 8], ['m3', 'GBR', 8]]) && uguali((await inbox()).map(m => m.id), ['m4']), [await neg(), await inbox()]);
  await clicca('m4', 'reply');
  await dici('Ne discutiamo.\nESITO: IN TRATTATIVA', 'Parliamone');
  await tabAzioni();
  check('l\'avviso dice che la quarta trattativa non può restare aperta (ce ne sono già 3) e si chiude senza effetto',
    (await avviso()) === `La trattativa con ${NOME.URSS} non può restare aperta (ce ne sono già 3): si chiude senza effetto.`, await avviso());
  await turn({});
  const L6 = (await logLines('m')).at(-1);
  check('la cronaca: il messaggio dell\'Unione Sovietica si chiude «in trattativa», le tre trattative vanno avanti (restano 4 settimane = 1 mese), la quarta «non tenuta aperta»', uguali(L6, [
    `Messaggio di ${NOME.URSS} (ultimatum, peso 2): in trattativa (colloquio)`,
    `Trattativa con ${NOME.PAK} (proposta di accordo): restano 1 mese.`, `Trattativa con ${NOME.FRA} (richiesta): restano 1 mese.`, `Trattativa con ${NOME.GBR} (richiesta di colloquio): restano 1 mese.`,
    `Trattativa con ${NOME.URSS} non tenuta aperta: ce ne sono già 3.`]), L6);
  check('la quarta chiusa non cambia nulla nelle relazioni e il suo colloquio non è più legato a un messaggio', (await relOf(PL, 'URSS')) === base(PL, 'URSS') && (await neg()).length === 3 && (await inbox()).length === 0 && (await diplo()).msgId === '', [await relOf(PL, 'URSS'), await diplo()]);
  const P6 = await ultimoTurno();
  check('il motore non ha letto la quarta tra le trattative aperte (non resta aperta): è nei messaggi, «in trattativa (colloquio)»', !P6.includes('Unione Sovietica (URSS), ultimatum, peso 2/5, scritta da loro')
    && P6.includes(`- ${NOME.URSS} (URSS), ultimatum, peso 2/5: IN TRATTATIVA (COLLOQUIO). Testo: «Ritiratevi.»`), P6.slice(0, 100));
  await ev(() => { const T = window.__t; for (const id of T.getCountryProvinces('FRA')) { T.changeProvinceOwner(id, 'GBR'); T.changeProvinceController(id, 'GBR'); } });
  await turn({}, '1 settimana');
  const L7 = (await logLines('m')).at(-1);
  check('uno Stato che non esiste più: la sua trattativa si chiude senza effetto, le altre vanno avanti (restano 3 settimane)', uguali(L7, [
    `Trattativa con ${NOME.PAK} (proposta di accordo): restano 3 settimane.`, `Trattativa con ${NOME.FRA} chiusa: lo Stato non esiste più.`, `Trattativa con ${NOME.GBR} (richiesta di colloquio): restano 3 settimane.`])
    && uguali((await neg()).map(m => m.from), ['PAK', 'GBR']), L7);
  check('…e la relazione con quello Stato non cambia per questo', (await relOf(PL, 'FRA')) === base(PL, 'FRA'), await relOf(PL, 'FRA'));

  // =============================================================== 7. le proposte del giocatore: la scatola nel colloquio
  console.log('— le proposte del giocatore: la scatola nel colloquio');
  const NOTA_PROP = (nome, tipo) => `Una proposta formale resta aperta anche dopo «Avanza»: ha una scadenza (la fissa ${nome} nel colloquio, altrimenti 6 mesi). Se ${nome} accetta le relazioni cambiano di ${segno(effetto(tipo, 'accetta', 2))}, se rifiuta di ${segno(effetto(tipo, 'rifiuta', 2))} (peso 2, come per i messaggi); se scade senza risposta non cambia nulla.`;
  await conMessaggi();
  await tabDiplo();
  check('senza un colloquio la scatola della proposta non si vede', (await scatola()).hidden === true, await scatola());
  await apri(NOME.ITA);
  check('in un colloquio con il proprio Stato non si vede', (await scatola()).hidden === true, await scatola());
  await cambia();
  await apri('Consiglio dei saggi');
  check('né con un interlocutore che non è uno Stato della mappa', (await scatola()).hidden === true, await scatola());
  await cambia();
  await apri(NOME.PAK);
  let sc = await scatola();
  check('con uno Stato che ti ha scritto e aspetta una risposta la scatola c\'è ma è spenta, con il motivo', sc.hidden === false && sc.off === true && sc.checked === false && sc.kindHidden === true
    && sc.note === `${NOME.PAK} ti ha già scritto: rispondi prima a quel messaggio, poi potrai fare una tua proposta.`, sc);
  await cambia();
  await apri(NOME.AUT);
  sc = await scatola();
  check('con uno Stato libero la scatola è accesa: la nota dice la scadenza e quanto cambiano le relazioni se accetta o rifiuta', sc.hidden === false && sc.off === false && sc.checked === false && sc.kindHidden === true && sc.note === NOTA_PROP(NOME.AUT, 'accordo'), sc);
  await page.check('#propCheck');
  sc = await scatola();
  check('spuntata, mostra la scelta del tipo: accordo, richiesta, ultimatum (non «colloquio»)', sc.kindHidden === false && uguali(await ev(() => [...document.querySelectorAll('#propKind option')].map(o => o.value)), ['accordo', 'richiesta', 'ultimatum']), sc);
  for (const tipo of ['richiesta', 'ultimatum']) {
    await page.selectOption('#propKind', tipo);
    check(`…e la nota segue il tipo scelto (${tipo}: ${segno(effetto(tipo, 'accetta', 2))} / ${segno(effetto(tipo, 'rifiuta', 2))})`, (await scatola()).note === NOTA_PROP(NOME.AUT, tipo), (await scatola()).note);
  }
  await cambia();
  await apri(NOME.AUT);
  check('la casella si spunta da capo a ogni colloquio, e il tipo torna «accordo» (un ultimatum scelto prima non si ricorda)', (await scatola()).checked === false && (await ev(() => document.getElementById('propKind').value)) === 'accordo', await ev(() => document.getElementById('propKind').value));
  await cambia();
  await ev(() => { const T = window.__t; for (const id of T.getCountryProvinces('LUX')) T.changeProvinceOwner(id, 'BEL'); });
  await apri(NOME.LUX);
  sc = await scatola();
  check('con uno Stato che non esiste più la scatola è spenta e lo dice', sc.hidden === false && sc.off === true && sc.note === `${NOME.LUX} non esiste più: non puoi fargli proposte.`, sc);
  await restartLibera();
  await tabDiplo();
  await apri(NOME.FRA);
  check('in una partita libera (senza mappa e senza relazioni) la scatola non c\'è', (await scatola()).hidden === true, await scatola());

  // una proposta che si apre, si segue e si conclude
  console.log('— una proposta del giocatore: si apre, si segue e si conclude nel colloquio');
  await conMessaggi([]);
  await tabDiplo();
  await apri(NOME.AUT);
  const TXT = 'Vorremmo il passaggio dei treni.';
  await page.check('#propCheck'); await page.selectOption('#propKind', 'richiesta');
  await dici('Valutiamo.\nESITO: IN TRATTATIVA', TXT);
  check('la proposta è una trattativa del giocatore: id «n1», peso 2, il tipo scelto, sei mesi di tempo, legata al colloquio, con la data d\'apertura',
    uguali(await neg(), [{ id: 'n1', from: 'AUT', origin: 'player', type: 'richiesta', weight: 2, text: TXT, decision: '', talk: true, left: 24, since: 'gennaio 1961' }]) && (await diplo()).msgId === 'n1', [await neg(), await diplo()]);
  check('nel colloquio ci sono le parole del giocatore e la battuta della nazione (senza la riga d\'esito), e nessuna nota di scadenza', uguali(await bolle(), [TXT, 'Valutiamo.']), await bolle());
  check('inviata la proposta, la casella e il tipo tornano come all\'inizio (una proposta per ogni invio)', !(await scatola()).checked && (await ev(() => document.getElementById('propKind').value)) === 'accordo', await ev(() => document.getElementById('propKind').value));
  check('alla nazione la richiesta porta la nota: ha ricevuto una proposta formale ancora da regolare, con le parole d\'esito',
    ultimaRichiesta.at(-1).content.startsWith(`[Nota del gioco, non citarla: il giocatore ti ha fatto una proposta formale (richiesta): «${TXT}». È ancora da regolare. Chiudi ogni tua risposta con una riga a sé: ESITO: ACCETTATO se accetti ciò che propone o chiede (anche con condizioni che approvi, come una scadenza), ESITO: RIFIUTATO se la rifiuti o se per le condizioni poste non se ne fa nulla, ESITO: IN TRATTATIVA se resta qualcosa da concordare`),
    ultimaRichiesta.at(-1).content.slice(0, 700));
  check('sotto il colloquio: la proposta è in trattativa, restano 6 mesi, si ritira dalle «Trattative aperte»', (await esito()).trim() === `La tua proposta a ${NOME.AUT} è in trattativa: restano 6 mesi. Puoi continuare il colloquio o ritirarla dalle «Trattative aperte».`, await esito());
  sc = await scatola();
  check('finché la proposta è aperta la scatola è spenta e ne dice il motivo; la casella è di nuovo senza spunta', sc.off === true && sc.checked === false && sc.note === `Con ${NOME.AUT} c'è già una trattativa aperta: finché non si chiude non puoi farne un'altra.`, sc);
  await tabAzioni();
  check('il pannello dice «Trattative aperte (1)»', (await panNeg()).hidden === false && (await panNeg()).title === 'Trattative aperte (1)', await panNeg());
  check('la scheda della proposta: «Tua proposta · Richiesta», «Hai scritto…», le poste, «In attesa della risposta…» e due pulsanti: continua e ritira (niente Accetta/Rifiuta: risponde l\'altra parte)',
    uguali(await lista('#negList'), [{ id: 'n1', from: NOME.AUT, type: 'Tua proposta · Richiesta', left: 'Restano 6 mesi alla scadenza. Aperta da: gennaio 1961.', text: `Hai scritto: «${TXT}»`, stakes: posteProp('AUT', 'richiesta', base(PL, 'AUT')),
      status: 'In attesa della risposta: resta aperta anche dopo «Avanza», finché non scade o la ritiri.', cls: 'msg-item neg-item',
      buttons: [{ act: 'reply', label: 'Continua il colloquio', name: etichettaProp('reply', 'AUT', 'richiesta'), pressed: null, off: false }, { act: 'withdraw', label: 'Ritira la proposta', name: etichettaProp('withdraw', 'AUT', 'richiesta'), pressed: null, off: false }] }]), await lista('#negList'));

  await turn({ messaggi: [MSG('AUT', 'colloquio', 1, 'Ciao.')] });
  const L8 = (await logLines('m')).at(-1);
  check('un mese dopo: la proposta resta aperta (restano 5 mesi) e il messaggio dell\'Austria è scartato (con lei c\'è una trattativa aperta)', uguali(L8, [`Trattativa con ${NOME.AUT} (richiesta): restano 5 mesi.`, AVVISO_SCARTI(1)]) && (await neg())[0].left === 20 && (await inbox()).length === 0, L8);
  check('nessun effetto sulle relazioni finché è aperta', (await relOf(PL, 'AUT')) === base(PL, 'AUT'), await relOf(PL, 'AUT'));
  const P8 = await ultimoTurno();
  check('il motore la legge come «proposta del giocatore» che resta aperta, e non deve far scrivere l\'Austria',
    P8.includes(`- ${NOME.AUT} (AUT), richiesta, peso 2/5, proposta del giocatore: resta aperta, dopo questo periodo restano 5 mesi. Testo: «${TXT}»`) && P8.includes(`Non scrivere a nome di uno Stato con cui il giocatore ha una trattativa aperta (${NOME.AUT} (AUT)).`), P8.slice(0, 100));

  await cliccaN('n1', 'reply');
  await dici('Accettiamo il passaggio.\nESITO: ACCETTATO', 'Allora?');
  check('la nazione accetta: nel colloquio la battuta e la nota «la tua proposta a … è accettata» (senza il rinvio ai pulsanti: l\'altra parte risponde da sé)',
    uguali((await bolle()).slice(-2), ['Accettiamo il passaggio.', `Esito del colloquio: la tua proposta a ${NOME.AUT} è accettata. Avrà effetto quando fai avanzare il tempo.`]), (await bolle()).slice(-3));
  check('sotto il colloquio: «ha accettato la tua proposta»', (await esito()).trim() === `${NOME.AUT} ha accettato la tua proposta. Avrà effetto quando fai avanzare il tempo.`, await esito());
  const cA = (await lista('#negList'))[0];
  check('la scheda: «Accettata», nessuna scadenza, e solo «Continua il colloquio» (una proposta già risposta non si ritira)', cA.status === 'Accettata: avrà effetto quando fai avanzare il tempo.' && cA.left === '' && uguali(cA.buttons.map(b => b.act), ['reply']), cA);
  const dir = await ev(() => { const T = window.__t, S = T.getState(), prima = S.neg.map(m => m.id + ':' + m.decision);
    return { rit: T.withdrawProposal('n1'), dec: T.decideMessage('n1', 'refuse'), prima, dopo: S.neg.map(m => m.id + ':' + m.decision) }; });
  check('anche con le funzioni (senza i pulsanti) una proposta già risposta non si ritira e il giocatore non può cambiarne l\'esito: risponde l\'altra parte', dir.rit === false && dir.dec === false && dir.dopo.length === 1 && uguali(dir.prima, dir.dopo), dir);
  await turn({});
  const L9 = (await logLines('m')).at(-1);
  check('la cronaca: «Tua proposta a Austria (richiesta, peso 2): accettata nel colloquio»', uguali(L9, [`Tua proposta a ${NOME.AUT} (richiesta, peso 2): accettata nel colloquio`]), L9);
  check('l\'effetto è quello della tavola per il peso 2: richiesta accettata +6, una volta sola', (await relOf(PL, 'AUT')) === limita(base(PL, 'AUT') + 6) && (await neg()).length === 0 && (await panNeg()).hidden === true, [await relOf(PL, 'AUT'), await neg()]);
  const RL9 = (await logLines('r')).at(-1);
  check('la voce «Relazioni» dice che è una tua proposta: «tua proposta, richiesta (peso 2): accettata nel colloquio»', RL9.length === 1 && RL9[0].startsWith(`Italia – ${NOME.AUT}:`) && RL9[0].endsWith('— tua proposta, richiesta (peso 2): accettata nel colloquio'), RL9);
  const P9 = await ultimoTurno();
  check('il motore l\'ha letta «ACCETTATA NEL COLLOQUIO» (l\'effetto conta in questo periodo)', P9.includes(`- ${NOME.AUT} (AUT), richiesta, peso 2/5, proposta del giocatore: ACCETTATA NEL COLLOQUIO (l'effetto conta in questo periodo). Testo: «${TXT}»`), P9.slice(0, 100));
  const MEM9 = await ev(() => { const M = window.__t.getState().memory.AUT; return M.e[M.e.length - 1]; });
  check('l\'Austria ricorda la proposta del giocatore e che l\'ha accettata nel colloquio', MEM9.s === 'm' && MEM9.x === `Richiesta dal giocatore (peso 2); la nazione ha accettato nel colloquio — «${TXT}»`, MEM9);
  await tabDiplo();
  sc = await scatola();
  check('chiusa la trattativa la scatola si riaccende per lo stesso Stato (con il tipo di partenza, «accordo»)', sc.off === false && sc.note === NOTA_PROP(NOME.AUT, 'accordo'), sc);

  // =============================================================== 8. le proposte: accettata, rifiutata, ultimatum, scaduta, ritirata, risposta che manca
  console.log('— le proposte: accettata, rifiutata, ultimatum (la tavola per il peso 2)');
  const CASI = [['accordo', 'Va bene, accettiamo.\nESITO: ACCETTATO', 'accetta', 'accettata'], ['accordo', 'No, non se ne fa nulla.\nESITO: RIFIUTATO', 'rifiuta', 'rifiutata'],
    ['richiesta', 'No, non se ne fa nulla.\nESITO: RIFIUTATO', 'rifiuta', 'rifiutata'], ['ultimatum', 'Cediamo.\nESITO: ACCETTATO', 'accetta', 'accettata'], ['ultimatum', 'No, non se ne fa nulla.\nESITO: RIFIUTATO', 'rifiuta', 'rifiutata']];
  for (const [tipo, risposta, scelta, parola] of CASI) {
    await conMessaggi([]);
    await tabDiplo(); await apri(NOME.AUT);
    await page.check('#propCheck'); await page.selectOption('#propKind', tipo);
    await dici(risposta, 'Ecco la mia proposta.');
    const nota = ultimaRichiesta.at(-1).content;
    check(`${tipo}: la nota alla nazione ${tipo === 'ultimatum' ? 'dice che «ACCETTATO» vuol dire che cede' : 'non parla di cedere'}`, tipo === 'ultimatum' ? nota.includes(`(ultimatum: ACCETTATO vuol dire che cedi): «Ecco la mia proposta.»`) : (nota.includes(`(${minuscolo(tipo)}): «Ecco la mia proposta.»`) && !nota.includes('vuol dire che cedi')), nota.slice(0, 260));
    await tabAzioni();
    const cd = (await lista('#negList'))[0], nz1 = (await neg())[0];
    check(`${tipo} ${parola} dalla nazione: la scheda dice «${parola[0].toUpperCase() + parola.slice(1)}» e c'è solo «Continua il colloquio»; la decisione è del colloquio`, cd.status === `${parola[0].toUpperCase() + parola.slice(1)}: avrà effetto quando fai avanzare il tempo.` && uguali(cd.buttons.map(b => b.act), ['reply'])
      && nz1.decision === (scelta === 'accetta' ? 'accept' : 'refuse') && nz1.auto === true, [cd, nz1]);
    await turn({});
    const delta = effetto(tipo, scelta, 2);
    check(`${tipo} ${parola}: ${segno(delta)} sulle relazioni con l'Austria (tavola × peso 2), una volta sola, e la cronaca dice «${parola} nel colloquio»`, (await relOf(PL, 'AUT')) === limita(base(PL, 'AUT') + delta)
      && uguali((await logLines('m')).at(-1), [`Tua proposta a ${NOME.AUT} (${minuscolo(tipo)}, peso 2): ${parola} nel colloquio`]) && (await neg()).length === 0, [await relOf(PL, 'AUT'), (await logLines('m')).at(-1)]);
  }

  console.log('— una proposta senza risposta scade senza effetto');
  const TXT2 = 'Proponiamo un patto di amicizia.';
  await conMessaggi([]);
  await tabDiplo(); await apri(NOME.AUT);
  await page.check('#propCheck');
  await dici('Ci pensiamo.\nSCADENZA: 2 settimane\nESITO: IN TRATTATIVA', TXT2);
  check('la nazione fissa il termine anche per una proposta del giocatore: due settimane', uguali(await bolle(), [TXT2, 'Ci pensiamo.', `${NOME.AUT} fissa un termine: 2 settimane.`]) && (await neg())[0].left === 2, [await bolle(), await neg()]);
  await turn({}, '1 settimana');
  check('una settimana dopo ne resta una', (await neg())[0].left === 1 && uguali((await logLines('m')).at(-1), [`Trattativa con ${NOME.AUT} (proposta di accordo): restano 1 settimana.`]), (await logLines('m')).at(-1));
  check('l\'avviso accanto ad «Avanza» dice che la proposta scade con questo salto (e cade senza effetto)', (await avviso()) === `La tua proposta a ${NOME.AUT} scade con questo salto di tempo: cade senza effetto.`, await avviso());
  await turn({}, '1 settimana');
  const L10 = (await logLines('m')).at(-1);
  check('scaduta: la cronaca dice «scaduta senza esito», nessun effetto sulle relazioni, la trattativa è chiusa', uguali(L10, [`Tua proposta a ${NOME.AUT} (proposta di accordo, peso 2): scaduta senza esito`]) && (await relOf(PL, 'AUT')) === base(PL, 'AUT') && (await neg()).length === 0, L10);
  const P10 = await ultimoTurno();
  check('il motore la legge «SCADE in questo periodo senza esito (la proposta cade senza effetto)»', P10.includes(`- ${NOME.AUT} (AUT), proposta di accordo, peso 2/5, proposta del giocatore: SCADE in questo periodo senza esito (la proposta cade senza effetto). Testo: «${TXT2}»`), P10.slice(0, 100));
  const MEM10 = await ev(() => { const M = window.__t.getState().memory.AUT; return M.e[M.e.length - 1].x; });
  check('l\'Austria ricorda di non aver risposto entro la scadenza', MEM10 === `Proposta di accordo dal giocatore (peso 2); la nazione non ha risposto entro la scadenza — «${TXT2}»`, MEM10);

  console.log('— la spunta si toglie se la scatola si spegne');
  await conMessaggi([]);
  await tabDiplo(); await apri(NOME.AUT);
  await page.check('#propCheck');
  await ev(() => { const T = window.__t; T.getState().inbox.push({ id: 'm9', from: 'AUT', type: 'richiesta', weight: 2, text: 'Una richiesta.', decision: '', talk: false }); T.renderProposalBox(); });
  const scSp = await scatola();
  check('se con la casella spuntata lo Stato ti scrive, la scatola si spegne e la spunta si toglie', scSp.off === true && scSp.checked === false, scSp);

  console.log('— ritirare una proposta');
  await conMessaggi([]);
  await tabDiplo(); await apri(NOME.AUT);
  await page.check('#propCheck');
  await dici('Valutiamo.\nESITO: IN TRATTATIVA', TXT2);
  const nLog0 = (await logLines('m')).length;
  const primaRitiro = await salvato();
  await cliccaN('n1', 'withdraw');
  check('«Ritira la proposta»: la trattativa sparisce, il pannello si chiude, il colloquio non è legato a nulla e dice che l\'hai ritirata',
    (await neg()).length === 0 && (await panNeg()).hidden === true && (await diplo()).msgId === '' && (await bolle()).at(-1) === `Hai ritirato la tua proposta a ${NOME.AUT}.`, [await neg(), await diplo(), (await bolle()).at(-1)]);
  const dopoRitiro = await salvato();
  check('il ritiro si salva subito: nel salvataggio la proposta c\'era e ora non c\'è più', !!primaRitiro && (primaRitiro.game.neg || []).some(m => m.id === 'n1') && !!dopoRitiro && !(dopoRitiro.game.neg || []).some(m => m.id === 'n1'), [primaRitiro && primaRitiro.game.neg, dopoRitiro && dopoRitiro.game.neg]);
  check('il cursore va ad «Avanza» (non resta su un pulsante che non c\'è più)', (await ev(() => document.activeElement && document.activeElement.id)) === 'advanceBtn', await ev(() => document.activeElement && document.activeElement.id));
  await tabDiplo();
  check('la scatola si riaccende per lo stesso Stato', (await scatola()).off === false, await scatola());
  await turn({});
  check('una proposta ritirata non lascia traccia: nessuna riga in cronaca, relazioni invariate', (await logLines('m')).length === nLog0 && (await relOf(PL, 'AUT')) === base(PL, 'AUT'), [(await logLines('m')).length, nLog0]);

  console.log('— una proposta mentre la risposta è in arrivo');
  await conMessaggi([]);
  await tabDiplo(); await apri(NOME.AUT);
  await page.check('#propCheck');
  await ev(() => { window.__d = window.__deferred(); window.__textQueue.push(window.__d.p); });
  await page.fill('#diploInput', TXT2); await page.click('#diploSendBtn');
  await page.waitForFunction(() => window.__t.getDiploBusy());
  const dur = await lista('#negList');
  check('mentre la risposta è in arrivo la proposta è già tra le trattative, ma i suoi pulsanti sono spenti (non si ritira ciò che la nazione sta ancora leggendo)', dur.length === 1 && dur[0].buttons.length === 2 && dur[0].buttons.every(b => b.off), dur);
  const durF = await ev(() => { const T = window.__t, S = T.getState(); return { rit: T.withdrawProposal('n1'), dec: T.decideMessage('n1', 'accept'), n: S.neg.length, d: S.neg[0] && S.neg[0].decision }; });
  check('con la risposta in arrivo nemmeno le funzioni ritirano o decidono: la proposta resta com\'è', durF.rit === false && durF.dec === false && durF.n === 1 && durF.d === '', durF);
  await ev(() => { window.__d.res({ text: 'Valutiamo.\nESITO: IN TRATTATIVA' }); });
  await page.waitForFunction(() => document.getElementById('diploThinking').classList.contains('hidden') && !window.__t.getDiploBusy());
  check('arrivata la risposta i pulsanti si riaccendono', (await lista('#negList'))[0].buttons.every(b => !b.off), await lista('#negList'));

  console.log('— una risposta che non arriva: la proposta non è stata fatta');
  await conMessaggi([]);
  await tabDiplo(); await apri(NOME.AUT);
  await page.check('#propCheck');
  await ev(() => { window.__textQueue.push(new Error('rete')); });
  await page.fill('#diploInput', TXT2); await page.click('#diploSendBtn');
  await page.waitForFunction(() => document.getElementById('diploThinking').classList.contains('hidden') && !window.__t.getDiploBusy());
  sc = await scatola();
  check('senza risposta la proposta si toglie: nessuna trattativa, il colloquio non è legato a nulla, la scatola è libera e senza spunta', (await neg()).length === 0 && (await diplo()).msgId === '' && sc.off === false && sc.checked === false && (await panNeg()).hidden === true, [await neg(), await diplo(), sc]);
  check('…e il colloquio dice che non c\'è stata risposta', (await bolle()).at(-1) === '⚠️ Nessuna risposta al momento.', await bolle());
  await page.check('#propCheck');
  await dici('Valutiamo.\nESITO: IN TRATTATIVA', TXT2);
  check('la proposta che segue prende l\'id successivo (n2: gli id non si riusano)', uguali((await neg()).map(m => m.id), ['n2']), await neg());

  console.log('— lasciare il colloquio prima della risposta');
  await conMessaggi([]);
  await tabDiplo(); await apri(NOME.AUT);
  await page.check('#propCheck');
  await ev(() => { window.__d = window.__deferred(); window.__textQueue.push(window.__d.p); });
  await page.fill('#diploInput', TXT2); await page.click('#diploSendBtn');
  await page.waitForFunction(() => window.__t.getDiploBusy());
  await cambia();
  await ev(() => { window.__d.res({ text: 'Valutiamo.\nESITO: IN TRATTATIVA' }); });
  await page.waitForFunction(() => window.__t.getState().neg.length === 0);
  check('chi lascia il colloquio prima della risposta non ha fatto la proposta: la trattativa si toglie e nessun colloquio resta legato', (await neg()).length === 0 && (await diplo()).msgId === '' && (await panNeg()).hidden === true, [await neg(), await diplo()]);

  console.log('— la scatola con tre trattative aperte e con una già aperta con quello Stato');
  await conMessaggi();
  for (const [id, frase] of [['m1', 'Parliamone'], ['m2', 'Che ne dite?'], ['m3', 'Ci vediamo?']]) {
    await clicca(id, 'reply');
    await dici('Ne parliamo.\nSCADENZA: 3 mesi\nESITO: IN TRATTATIVA', frase);
  }
  await turn({});
  await tabDiplo();
  sc = await scatola();
  check('nel colloquio con uno Stato che ha già una trattativa aperta: spenta, con il motivo', sc.off === true && sc.note === `Con ${NOME.GBR} c'è già una trattativa aperta: finché non si chiude non puoi farne un'altra.`, sc);
  await cambia();
  await apri(NOME.AUT);
  sc = await scatola();
  check('con tre trattative aperte, anche con uno Stato libero: spenta, «Ci sono già 3 trattative aperte…»', sc.off === true && sc.note === 'Ci sono già 3 trattative aperte: concludine o ritirane una prima di farne un\'altra.', sc);

  // =============================================================== 9. il salvataggio
  console.log('— il salvataggio conserva trattative, proposte, scadenze e colloqui legati');
  await conMessaggi();
  await clicca('m1', 'reply'); await dici('Ne parliamo.\nSCADENZA: 3 mesi\nESITO: IN TRATTATIVA', 'Parliamone');
  await clicca('m2', 'reply'); await dici('Vediamo.\nESITO: IN TRATTATIVA', 'Che ne dite?');
  await turn({ messaggi: [MSG('URSS', 'ultimatum', 2, 'Ritiratevi.')] });
  await tabDiplo(); await cambia(); await apri(NOME.AUT);
  await page.check('#propCheck'); await page.selectOption('#propKind', 'richiesta');
  await dici('Valutiamo.\nSCADENZA: 5 settimane\nESITO: IN TRATTATIVA', TXT);
  await clicca('m4', 'reply'); await dici('Ne discutiamo.\nSCADENZA: 2 mesi\nESITO: IN TRATTATIVA', 'Parliamone');
  await cliccaN('m1', 'accept');
  const S1 = await salva();
  const cards1 = await lista('#negList');
  const NEG_S = [
    { id: 'm1', from: 'PAK', origin: 'nation', type: 'accordo', weight: 3, text: TESTO1, decision: 'accept', left: 8, since: 'gennaio 1961', age: 4 },
    { id: 'm2', from: 'FRA', origin: 'nation', type: 'richiesta', weight: 2, text: TESTO2, decision: '', left: 20, since: 'gennaio 1961', age: 4 },
    { id: 'n1', from: 'AUT', origin: 'player', type: 'richiesta', weight: 2, text: TXT, decision: '', left: 5, since: 'gennaio 1961' }];
  check('il salvataggio ha le tre trattative (origine, scadenza, data d\'apertura, età per quelle che hanno passato un «Avanza», la scelta a mano senza «auto»)', uguali(S1.game.neg, NEG_S), S1.game.neg);
  check('…il messaggio in colloquio con la sua scadenza, i numeri progressivi di messaggi e proposte, e i colloqui con il messaggio o la proposta cui si riferiscono',
    uguali(S1.game.inbox, [{ id: 'm4', from: 'URSS', type: 'ultimatum', weight: 2, text: 'Ritiratevi.', decision: '', talk: true, left: 8 }]) && S1.game.msgSeq === 4 && S1.game.negSeq === 1 && S1.game.diplo.msgId === 'm4'
    && uguali((S1.game.threads || []).map(t => [t.target, t.msgId]), [[NOME.AUT, 'n1'], [NOME.FRA, 'm2'], [NOME.PAK, 'm1']]), [S1.game.inbox, S1.game.msgSeq, S1.game.negSeq, S1.game.diplo.msgId, (S1.game.threads || []).map(t => [t.target, t.msgId])]);
  check('il Consigliere sa dei messaggi e delle trattative (anche della tua proposta e della scelta già fatta)',
    (await ev(() => window.__t.messagesSummary())) === ` Messaggi ricevuti dalle altre nazioni, ai quali risponde prima di avanzare: ${NOME.URSS} (ultimatum, peso 2/5; in colloquio). Trattative aperte (restano aperte anche dopo «Avanza» e hanno una scadenza): ${NOME.PAK} (proposta di accordo, peso 3/5; accettato); ${NOME.FRA} (richiesta, peso 2/5; restano 5 mesi); ${NOME.AUT} (tua proposta, richiesta, peso 2/5; restano 1 mese e 1 settimana).`, await ev(() => window.__t.messagesSummary()));
  await restart(PL);
  check('una partita nuova riparte senza trattative', (await neg()).length === 0 && (await panNeg()).hidden === true && (await ev(() => window.__t.messagesSummary())) === '');
  check('il salvataggio si carica', (await carica(S1)) === true);
  const S2 = await salva();
  check('ricaricato e salvato di nuovo è lo stesso documento (a parte l\'ora)', uguali(Object.assign({}, S2, { savedAt: '' }), Object.assign({}, S1, { savedAt: '' })),
    Object.keys(S1.game).filter(k => !uguali(S1.game[k], S2.game[k])));
  check('le trattative tornano com\'erano, schede e titolo compresi', uguali(await lista('#negList'), cards1) && (await panNeg()).title === 'Trattative aperte (3)', [await panNeg()]);
  check('il colloquio aperto è legato al messaggio m4, gli altri tre alle loro trattative', (await diplo()).msgId === 'm4' && uguali(Object.entries(await threads()).map(([k, t]) => [t.target, t.msgId]).sort(), [[NOME.AUT, 'n1'], [NOME.FRA, 'm2'], [NOME.PAK, 'm1']].sort()), [await diplo(), await threads()]);
  const stato1 = await stato();
  check('i numeri progressivi sono quelli di prima (i prossimi non ripetono nessun id)', stato1.msgSeq === 4 && stato1.negSeq === 1, [stato1.msgSeq, stato1.negSeq]);
  check('sotto il colloquio aperto (m4, ancora nella posta): in trattativa, i pulsanti sono nella posta', (await esito()).trim() === 'In trattativa: puoi continuare il colloquio o scegliere «Accetta» o «Rifiuta» nella posta.', await esito());
  await turn({}, '1 settimana');
  check('la partita caricata va avanti come l\'altra: il Pakistan «accettato» a mano, le trattative scalano una settimana, il messaggio dell\'Unione Sovietica si apre come trattativa (1 mese e 3 settimane)', uguali((await logLines('m')).at(-1), [
    `Messaggio di ${NOME.URSS} (ultimatum, peso 2): in trattativa (colloquio)`, `Messaggio di ${NOME.PAK} (proposta di accordo, peso 3): accettato`,
    `Trattativa con ${NOME.FRA} (richiesta): restano 4 mesi e 3 settimane.`, `Trattativa con ${NOME.AUT} (richiesta): restano 1 mese.`, `Trattativa aperta con ${NOME.URSS} (ultimatum, peso 2): restano 1 mese e 3 settimane.`]) && uguali((await neg()).map(m => [m.id, m.left]), [['m2', 19], ['n1', 4], ['m4', 7]])
    && (await relOf(PL, 'PAK')) === limita(base(PL, 'PAK') + 12), [(await logLines('m')).at(-1), await neg()]);

  console.log('— salvataggi manomessi o di versioni precedenti');
  await restart(PL);
  await turn({});
  const SB = await salva();
  const mk = (negL, inboxL, extra = {}) => { const d = JSON.parse(JSON.stringify(SB)); d.game.neg = negL; d.game.inbox = inboxL; Object.assign(d.game, extra); return d; };
  const TRN = (id, from, extra = {}) => Object.assign({ id, from, origin: 'nation', type: 'accordo', weight: 3, text: 'Un patto.', decision: '', left: 12, since: 'gennaio 1961' }, extra);
  const PRP = (id, from, extra = {}) => Object.assign({ id, from, origin: 'player', type: 'richiesta', weight: 2, text: 'Una proposta.', decision: '', left: 12, since: 'gennaio 1961' }, extra);
  const IBX = (id, from, extra = {}) => Object.assign({ id, from, type: 'richiesta', weight: 2, text: 'Un testo.', decision: '', talk: false }, extra);
  check('un messaggio della posta con lo stesso numero di una trattativa, o dello stesso Stato, si scarta; il numero progressivo segue quelli che restano',
    (await carica(mk([TRN('m1', 'PAK')], [IBX('m1', 'GBR'), IBX('m9', 'PAK'), IBX('m7', 'AUT')]))) === true && uguali((await inbox()).map(m => m.id), ['m7']) && uguali((await neg()).map(m => m.id), ['m1']) && (await stato()).msgSeq === 7, [await inbox(), await neg(), (await stato()).msgSeq]);
  check('una trattativa con il proprio Stato non esiste', (await carica(mk([TRN('m1', 'ITA'), TRN('m2', 'FRA')], []))) === true && uguali((await neg()).map(m => m.from), ['FRA']), await neg());
  check('al massimo tre trattative, anche se il documento ne dice di più', (await carica(mk([TRN('m1', 'FRA'), TRN('m2', 'GBR'), TRN('m3', 'URSS'), TRN('m4', 'AUT'), TRN('m5', 'FRG')], []))) === true && uguali((await neg()).map(m => m.id), ['m1', 'm2', 'm3']), await neg());
  await carica(mk([], [IBX('m1', 'FRA', { talk: true, left: 97 }), IBX('m2', 'GBR', { talk: true, left: 0 }), IBX('m3', 'URSS', { talk: true, left: 7 })]));
  check('nella posta una scadenza che non è tra 1 e 96 settimane non si legge (restano i sei mesi); una giusta sì', uguali((await inbox()).map(m => [m.id, m.left]), [['m1', undefined], ['m2', undefined], ['m3', 7]]), await inbox());
  await carica(mk([PRP('n3', 'AUT'), PRP('n4', 'FRG', { weight: 5, decision: 'refuse' })], []));
  const np = await neg();
  check('le proposte del giocatore hanno sempre peso 2 e la risposta data è «del colloquio»; il numero progressivo delle proposte riparte da quelle trovate (n4)', np.length === 2 && np.every(m => m.weight === 2 && m.origin === 'player') && np[1].decision === 'refuse' && np[1].auto === true && (await stato()).negSeq === 4, [np, (await stato()).negSeq]);
  await carica(mk([PRP('n3', 'AUT')], []));
  await tabAzioni(); await cliccaN('n3', 'reply');
  const dP = await diplo();
  const INTRO_P = 'Poco fa il giocatore ti ha fatto una proposta formale (richiesta, peso 2 su 5): «Una proposta.». Ora il colloquio riprende.';
  check('«Continua il colloquio» di una proposta che non ha un colloquio salvato ne apre uno nuovo: sa a quale proposta risponde e ha la presentazione', dP.msgId === 'n3' && dP.target === NOME.AUT && dP.history.length === 0 && dP.intro === INTRO_P, dP);
  await dici('Ci pensiamo.\nESITO: IN TRATTATIVA', 'Allora?');
  check('…e la prima richiesta alla nazione la porta', ultimaRichiesta[0].content.includes(INTRO_P), ultimaRichiesta[0].content.slice(0, 240));
  const talkOf = (target, msgId) => ({ target, history: [], bubbles: [], intro: 'x', msgId });
  await carica(mk([], [], { diplo: talkOf(NOME.AUT, 'n1') }));
  check('un colloquio che rimanda a una trattativa che non c\'è più si scollega (e perde l\'introduzione)', (await diplo()).msgId === '' && (await diplo()).intro === '', await diplo());
  await carica(mk([TRN('m1', 'PAK')], [], { diplo: talkOf(NOME.FRA, 'm1') }));
  check('…e così uno che rimanda a una trattativa di un altro Stato', (await diplo()).msgId === '', await diplo());
  await carica(mk([TRN('m1', 'PAK')], [], { diplo: talkOf(NOME.PAK, 'm1') }));
  check('…mentre uno che rimanda a quella giusta resta legato', (await diplo()).msgId === 'm1', await diplo());
  for (const brutto of ['boh', null, { a: 1 }, 7, [null, 5, 'x', { id: 'm1' }]]) {
    check(`un elenco di trattative storto (${JSON.stringify(brutto)}) non rompe il caricamento: nessuna trattativa`, (await carica(mk(brutto, []))) === true && (await neg()).length === 0, await neg());
  }
  const d39 = JSON.parse(JSON.stringify(SB)); delete d39.game.neg; delete d39.game.negSeq; d39.game.inbox = [IBX('m2', 'FRA', { talk: true })]; d39.game.msgSeq = 2;
  check('un salvataggio della versione 39 (senza trattative né scadenze) si carica: il messaggio in colloquio resta nella posta, con i sei mesi di tempo', (await carica(d39)) === true && (await neg()).length === 0 && uguali((await inbox()).map(m => [m.id, m.talk]), [['m2', true]]) && (await stato()).negSeq === 0, [await inbox(), await neg()]);
  await restartLibera();
  const SL = await salva();
  check('una partita libera non ha trattative nel salvataggio', SL.game.mode === 'free' && !('neg' in SL.game) && !('negSeq' in SL.game), Object.keys(SL.game));
  const dLib = JSON.parse(JSON.stringify(SL)); dLib.game.neg = [TRN('m1', 'FRA')]; dLib.game.inbox = [IBX('m2', 'FRA')];
  check('…e se un documento ne mette comunque, in una partita libera si scartano', (await carica(dLib)) === true && (await neg()).length === 0 && (await inbox()).length === 0, [await neg(), await inbox()]);
  const pulito = await ev(g => { const o = window.__t.cleanSavedGame(g); return { mode: o.mode, neg: o.neg, inbox: o.inbox }; }, dLib.game);
  check('…già alla pulizia del documento (prima del caricamento): in una partita libera trattative e posta escono vuote', pulito.mode === 'free' && uguali(pulito.neg, []) && uguali(pulito.inbox, []), pulito);

  // =============================================================== 10. accessibilità: titoli, annunci e cursore
  console.log('— accessibilità: titoli, annunci e cursore');
  const stat = () => ev(() => document.getElementById('a11yStatus').textContent.replace(/ /g, ' ').trim());
  const attivo = () => ev(() => { const a = document.activeElement; return a ? [a.id, a.dataset.id || '', a.dataset.act || ''].join('|') : ''; });
  await conMessaggi();
  await clicca('m1', 'reply'); await dici('Ne parliamo.\nSCADENZA: 3 mesi\nESITO: IN TRATTATIVA', 'Parliamone');
  await turn({});
  const A = await ev(() => { const g = id => document.getElementById(id); const ids = [...document.querySelectorAll('[id]')].map(n => n.id);
    return { panel: g('negPanel').tagName, lab: g('negPanel').getAttribute('aria-labelledby'), list: g('negList').tagName, listLab: g('negList').getAttribute('aria-labelledby'), head: g('negTitle').tagName,
      adv: g('advanceBtn').getAttribute('aria-describedby'), chk: document.querySelector('label[for="propCheck"]').textContent.trim(), kind: document.querySelector('label[for="propKind"]').textContent.trim(),
      chkDesc: g('propCheck').getAttribute('aria-describedby'), noteThere: !!g('propNote'), dup: ids.length - new Set(ids).size }; });
  check('il pannello è una sezione con il suo titolo, la lista è una lista con lo stesso titolo, «Avanza» è descritto dalla sua nota e dall\'avviso; nessun id doppio',
    A.panel === 'SECTION' && A.lab === 'negTitle' && A.list === 'UL' && A.listLab === 'negTitle' && A.head === 'H3' && A.adv === 'advanceNote msgWarn' && A.dup === 0, A);
  check('la casella della proposta ha il suo nome ed è descritta dalla nota; la scelta del tipo ha la sua etichetta', A.chk === 'Questo messaggio è una proposta formale' && A.chkDesc === 'propNote' && A.noteThere && A.kind === 'Che proposta è', A);
  await cliccaN('m1', 'accept');
  check('«Accetta» annuncia la scelta e il cursore resta su quel pulsante', (await stat()) === `Messaggio di ${NOME.PAK}: accettato. Avrà effetto quando fai avanzare il tempo.` && (await attivo()) === '|m1|accept', [await stat(), await attivo()]);
  await cliccaN('m1', 'accept');
  check('premuto di nuovo annuncia che la risposta è annullata, e il cursore resta lì', (await stat()) === `Messaggio di ${NOME.PAK}: risposta annullata.` && (await attivo()) === '|m1|accept', [await stat(), await attivo()]);
  await cliccaN('m1', 'reply');
  check('«Continua il colloquio» porta al colloquio, con il cursore nella casella del messaggio, e lo annuncia', (await stat()) === `Colloquio con ${NOME.PAK} aperto: scrivi la tua risposta.` && (await attivo()) === 'diploInput||', [await stat(), await attivo()]);

  await conMessaggi([]);
  await tabDiplo(); await apri(NOME.AUT);
  await page.check('#propCheck');
  await dici('Valutiamo.\nESITO: IN TRATTATIVA', TXT);
  await cambia(); await apri(NOME.FRG);
  await page.check('#propCheck');
  await dici('Valutiamo.\nESITO: IN TRATTATIVA', TXT2);
  check('due proposte, a due Stati: due trattative (n1 e n2), con il titolo «Trattative aperte (2)»', uguali((await neg()).map(m => m.id), ['n1', 'n2']) && (await panNeg()).title === 'Trattative aperte (2)', [await neg(), await panNeg()]);
  await cliccaN('n2', 'reply');
  check('«Continua il colloquio» su una proposta annuncia che si scrive il proprio messaggio', (await stat()) === `Colloquio con ${NOME.FRG} sulla tua proposta: scrivi il tuo messaggio.` && (await attivo()) === 'diploInput||', [await stat(), await attivo()]);
  await cliccaN('n1', 'withdraw');
  check('«Ritira la proposta» annuncia il ritiro e il cursore passa al primo pulsante che resta (la proposta che segue)', (await stat()) === `Proposta a ${NOME.AUT} ritirata.` && (await attivo()) === '|n2|reply', [await stat(), await attivo()]);
  check('resta la sola trattativa con la Germania Ovest e il titolo si aggiorna: «Trattative aperte (1)»', uguali((await neg()).map(m => m.from), ['FRG']) && (await panNeg()).title === 'Trattative aperte (1)', [await neg(), await panNeg()]);

  // =============================================================== 11. aspetto: contrasto, dimensioni dei comandi, colori forzati, schermo stretto
  console.log('— aspetto: contrasto, dimensioni dei comandi, colori forzati e schermo stretto');
  await conMessaggi();
  await clicca('m1', 'reply'); await dici('Ne parliamo.\nSCADENZA: 3 mesi\nESITO: IN TRATTATIVA', 'Parliamone');
  await turn({});                                                            // il messaggio del Pakistan è una trattativa
  await tabDiplo(); await cambia(); await apri(NOME.AUT); await page.check('#propCheck');             // il colloquio con il Pakistan è ancora aperto: si cambia interlocutore
  await dici('Valutiamo.\nESITO: IN TRATTATIVA', TXT);                       // e questa è una proposta tua all'Austria
  await cliccaN('m1', 'accept');                                             // un pulsante premuto
  await tabDiplo(); await cambia(); await apri(NOME.FRG); await page.check('#propCheck');       // la scatola della proposta, aperta, con la scelta del tipo
  const contrastiDi = sel => ev(sel => {
    const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
    const lum = ({ r, g, b }) => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fondo = n => { for (let e = n; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0.99) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
    const rap = n => { const t = parse(getComputedStyle(n).color), s = fondo(n), a = lum(t), b = lum(s); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100; };
    const out = {}; for (const s of sel) { const n = document.querySelector(s); out[s] = n ? rap(n) : null; } return out;
  }, sel);
  const SEL_NEG = ['#negTitle', '#negIntro', '#negList .msg-from', '#negList .msg-type', '#negList .msg-weight', '#negList .msg-text', '#negList .msg-stakes', '#negList .msg-status', '#negList .neg-left',
    '#negList .msg-actions button[aria-pressed="true"]', '#negList .msg-actions button[aria-pressed="false"]', '#negList .msg-actions button:not([aria-pressed])'];
  const SEL_PROP = ['#propBox label.mk-toggle', '#propKindBox label', '#propKind', '#propNote'];
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme });
    await tabAzioni(); const cA = await contrastiDi(SEL_NEG);
    await tabDiplo(); const cB = await contrastiDi(SEL_PROP);
    const bassi = Object.entries(Object.assign({}, cA, cB)).filter(([s, v]) => v === null || v < 4.5);
    check('contrasto del testo del pannello delle trattative e della scatola della proposta nel tema ' + (scheme === 'light' ? 'chiaro' : 'scuro') + ': almeno 4,5 a 1 (pulsante premuto compreso)', bassi.length === 0, bassi);
  }
  await page.emulateMedia({ colorScheme: 'light' });
  await tabAzioni();
  const misure = await ev(() => [...document.querySelectorAll('#negList .msg-actions button')].map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
  check('i pulsanti delle trattative (tre sulla trattativa del Pakistan, due sulla proposta all\'Austria) sono abbastanza grandi da toccare: almeno 24 × 24 pixel', misure.length === 5 && misure.every(([w, h]) => w >= 24 && h >= 24), misure);
  await tabDiplo();
  const misure2 = await ev(() => ['propCheck', 'propKind'].map(id => { const r = document.getElementById(id).getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
  check('la casella «proposta formale» e la scelta del tipo sono abbastanza grandi: almeno 24 × 24 pixel', misure2.every(([w, h]) => w >= 24 && h >= 24), misure2);
  await tabAzioni();
  await page.emulateMedia({ forcedColors: 'active' });
  const forzati = await ev(() => [...document.querySelectorAll('#negList li:first-child .msg-actions button')].map(b => [b.getAttribute('aria-pressed'), getComputedStyle(b).backgroundColor, getComputedStyle(b).color]));
  check('con i colori forzati (alto contrasto) il pulsante premuto di una trattativa si distingue da quelli non premuti (sfondo evidenziato e testo di contrasto)',
    forzati.length === 3 && forzati[0][0] === 'true' && forzati[0][1] !== forzati[1][1] && forzati[0][2] !== forzati[1][2], forzati);
  await page.emulateMedia({ forcedColors: 'none' });
  await page.setViewportSize({ width: 320, height: 900 });
  await ev(() => { const S = window.__t.getState(); S.neg.forEach(n => { n.text = 'y'.repeat(300); }); window.__t.renderMessages(); });
  const largo = () => ev(() => ({ pagina: document.documentElement.scrollWidth, finestra: document.documentElement.clientWidth }));
  const STR1 = await largo(); await tabDiplo(); const STR2 = await largo();
  check('a 320 px la pagina non scorre di lato, nemmeno con una parola lunghissima senza spazi nelle trattative e con la scatola della proposta aperta', STR1.pagina <= STR1.finestra && STR2.pagina <= STR2.finestra, [STR1, STR2]);
  await page.setViewportSize({ width: 640, height: 1100 });

  check('nessun errore della pagina in tutta la prova', errors.length === 0, errors);
  await browser.close();
  process.exit(summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
