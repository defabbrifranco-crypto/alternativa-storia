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
  const { browser, page, errors } = await launch({ width: 640, height: 1100, mobile: false });
  page.setDefaultTimeout(8000);
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const restart = c => ev(c => { window.__queue.length = 0; window.__textQueue.length = 0; window.__prompts.length = 0; window.__t.resetGame(); window.__t.startFixedScenarioGame(c); }, c);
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
  const DL = [['3 mesi', 12], ['tre mesi', 12], ['TRE MESI', 12], ['  Tre   Mesi  ', 12], ['tre mesi?', 12], ['entro 3 mesi', 12], ['tra tre mesi circa', 12], ['3 mesi e mezzo', 12], ['1 anno', 48], ['un anno', 48], ['12 mesi', 48],
    ['due anni', 96], ['tre anni', 96], ['200 mesi', 96], ['100 settimane', 96], ['48 settimane', 48], ['2 settimane', 2], ['una settimana', 1], ['otto settimane', 8], ['un mese', 4], ['mezzo anno', 24], ['6 mesi', 24],
    ['sei mesi', 24], ['ventiquattro mesi', 96], ['10 giorni', 1], ['3 giorni', 0], ['0 mesi', 0], ['domani', 0], ['venticinque mesi', 0], ['', 0], [null, 0], [undefined, 0], [42, 0], [{}, 0]];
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
    ['la scadenza senza la riga d\'esito non conta: le cose restano come stavano', 'Va bene.\nSCADENZA: 3 mesi', 'Va bene.', '', 0],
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
  check('…un messaggio della posta il cui tempo scade non è nel blocco delle trattative ma in quello dei messaggi, come «scaduto senza esito»; uno che va avanti resta «in trattativa (colloquio)» lì e si apre come trattativa nell\'altro',
    !CTX.neg.includes('FRG') && CTX.msg.includes(`- ${CTX.nome[1]} (FRG), richiesta, peso 2/5: SCADUTO SENZA ESITO. Testo: «testo m6»`) && CTX.msg.includes(`- ${CTX.nome[0]} (AUT), richiesta, peso 2/5: IN TRATTATIVA (COLLOQUIO). Testo: «testo m5»`), CTX.msg);
  check('senza trattative il blocco non c\'è', CTX.none === '');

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
  const NEG1 = [{ id: 'm1', from: 'PAK', origin: 'nation', type: 'accordo', weight: 3, text: TESTO1, decision: '', talk: true, left: 8, since: 'gennaio 1961' },
    { id: 'm2', from: 'FRA', origin: 'nation', type: 'richiesta', weight: 2, text: TESTO2, decision: '', talk: true, left: 20, since: 'gennaio 1961' }];
  check('all\'«Avanza» i due messaggi in colloquio passano alle trattative, con le settimane che restano (12 − 4 = 8 e 24 − 4 = 20) e la data d\'apertura', uguali(await neg(), NEG1), await neg());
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

  // === il resto della prova è nelle parti seguenti ===
  check('nessun errore della pagina in tutta la prova', errors.length === 0, errors);
  await browser.close();
  process.exit(summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
