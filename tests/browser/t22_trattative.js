// Colloqui che si concludono da soli e cronologia per interlocutore (versione 37; rifiniti nella 38; riga e parole che si contraddicono nella 39).
// 1) «Rispondi» a un messaggio apre un colloquio sul messaggio. Finché il messaggio è da regolare, a ogni battuta la nazione riceve una nota del gioco
//    (davanti all'ultimo messaggio, non salvata nella storia) e chiude la risposta con una riga a sé: «ESITO: ACCETTATO», «ESITO: RIFIUTATO» oppure
//    «ESITO: IN TRATTATIVA». La pagina toglie la riga dal testo mostrato; l'esito vale come una risposta data dal giocatore (conta all'«Avanza»),
//    il pulsante scelto a mano vale sempre di più, e una risposta senza riga valida avverte il giocatore e lascia le cose come stavano.
// 2) Ogni interlocutore (stesso nome, scritto come si vuole) ha la sua cronologia: si salva con la partita, si ritrova da «Colloqui precedenti» o
//    scrivendo di nuovo il nome o con «Rispondi», e la nazione rilegge ciò che vi siete detti. Dentro i limiti: 10 colloqui, ultimi 18 messaggi, 30 bolle.
//    Dalla versione 38 il nome di uno Stato, il suo codice e parole che nominano quello Stato soltanto («Austria», «AUT», «Cancelliere austriaco») sono lo
//    stesso interlocutore, come per il quaderno delle nazioni; e la nota che dice «come hai deciso tu» non dice «ma» quando nazione e giocatore concordano.
// 3) Dalla versione 39 una riga «ESITO: ACCETTATO» sopra parole che rifiutano («rifiutiamo l'accordo…», il caso del Pakistan) non conta come esito: il messaggio
//    non si accetta da solo, un esito dato prima dal colloquio si ritira, la scelta a mano resta, nessuna relazione cambia subito e all'«Avanza» l'effetto pesa una
//    volta sola. Non si diffida del contrario («va bene» sotto «RIFIUTATO»). Le parole si leggono con una lista corta di parole italiane (sezione 3b, 44 frasi).
// Le attese sono scritte qui, a mano; i valori delle relazioni vengono dalla tavola dei messaggi riscritta qui e non letta dalla pagina.
const { launch, check, summary } = require('./harness');

const PL = 'ITA';
const TAVOLA = { colloquio: { accetta: 2, rifiuta: -1 }, accordo: { accetta: 4, rifiuta: -2 }, richiesta: { accetta: 3, rifiuta: -3 }, ultimatum: { accetta: 0, rifiuta: -5 } };
const effetto = (tipo, scelta, peso) => TAVOLA[tipo][scelta] * peso;
const TURN = (extra = {}) => Object.assign({ evento_titolo: 'Titolo di prova', narrativa: 'Narrativa di prova.', riepilogo_mondo: 'Riepilogo di prova.',
  nuovo_anno: 'gennaio 1961', stabilita: 55, economia: 55, esercito: 55, prestigio: 55, cambi_territoriali: [], cambi_controllo: [], segnaposto: [] }, extra);
const MSG = (da, tipo, peso, testo) => ({ da, tipo, peso, testo });
const TESTO1 = 'Proponiamo un patto di amicizia.', TESTO2 = 'Attendiamo i documenti.', TESTO3 = 'Vorremmo incontrarvi.';
const M3 = [MSG('PAK', 'accordo', 3, TESTO1), MSG('FRA', 'richiesta', 2, TESTO2), MSG('GBR', 'colloquio', 2, TESTO3)];
const STATUS_COLLOQUIO = { accettato: 'Accettato nel colloquio: avrà effetto quando fai avanzare il tempo. Per cambiarlo premi «Rifiuta»; premendo di nuovo «Accetta» lo annulli.',
  rifiutato: 'Rifiutato nel colloquio: avrà effetto quando fai avanzare il tempo. Per cambiarlo premi «Accetta»; premendo di nuovo «Rifiuta» lo annulli.' };
const NOTA_SALVATA = '(parte precedente della conversazione omessa)';
const STATO_TRATTATIVA = 'In trattativa: il colloquio conta per questo periodo, senza effetto automatico sulle relazioni. Se non si conclude, resta aperta anche dopo «Avanza» (scadenza: 6 mesi).';

(async () => {
  const { browser, page, errors } = await launch({ width: 640, height: 1100, mobile: false });
  page.setDefaultTimeout(8000);
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const restart = c => ev(c => { window.__queue.length = 0; window.__textQueue.length = 0; window.__prompts.length = 0; window.__t.resetGame(); window.__t.startFixedScenarioGame(c); }, c);
  const restartLibera = async (nazione = 'Impero Romano', anno = '400 d.C.') => {
    await ev(() => { window.__queue.length = 0; window.__textQueue.length = 0; window.__prompts.length = 0; window.__t.resetGame(); });
    await page.fill('#nation', nazione); await page.fill('#startYear', anno);
    await page.click('#startBtn');                                  // «Inizia» apre la partita libera; la richiesta al motore parte al primo «Avanza»
  };
  const queueJson = v => ev(v => { window.__queue.push(v); }, v);
  const queueText = t => ev(t => { window.__textQueue.push({ text: t }); }, t);
  const spinnerOff = () => page.waitForFunction(() => document.getElementById('thinking').classList.contains('hidden'));
  const advance = async () => { await page.click('#advanceBtn'); await spinnerOff(); };
  const turn = async extra => { await queueJson(TURN(extra)); await advance(); };
  const conMessaggi = async (list = M3, extra = {}) => { await restart(PL); await turn(Object.assign({ messaggi: list }, extra)); };
  const inbox = () => ev(() => JSON.parse(JSON.stringify(window.__t.getState().inbox)));
  const talks = () => ev(() => JSON.parse(JSON.stringify(window.__t.getState().talks)));
  const relOf = (a, b) => ev(([a, b]) => window.__t.relGet(a, b), [a, b]);
  const logLines = k => ev(k => window.__t.getState().log.filter(e => e.k === k).map(e => e.lines), k);
  const prompts = () => ev(() => window.__prompts.map(p => (Array.isArray(p) ? p.map(m => ({ role: m.role, content: m.content })) : String(p))));
  let ultimaRichiesta = null;                                      // la richiesta com'era quando è partita (la pagina passa a volte la storia stessa, che poi cresce)
  const tabAzioni = () => page.click('#tabActions');
  const clicca = async (id, act) => { await tabAzioni(); await page.click(`#msgList button[data-id="${id}"][data-act="${act}"]`); };
  const tabDiplo = () => page.click('#tabDiplo');
  const bolle = () => ev(() => [...document.getElementById('diploLog').children].map(n => n.textContent.replace(/\s+/g, ' ').trim()));
  const esito = () => page.textContent('#diploOutcome');
  const esitoVisibile = () => ev(() => { const n = document.getElementById('diploOutcome'); return !n.classList.contains('hidden') && n.offsetParent !== null; });
  const diplo = () => ev(() => JSON.parse(JSON.stringify(window.__t.getState().diplo)));
  const threads = () => ev(() => JSON.parse(JSON.stringify(window.__t.getState().threads)));
  const ultimo = async () => ultimaRichiesta;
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
  const elenco = () => ev(() => [...document.querySelectorAll('#diploThreads .thread-item')].map(li => li.querySelector('.thread-name').textContent));
  const ultimaDi = nome => ev(n => { const li = [...document.querySelectorAll('#diploThreads .thread-item')].find(x => x.querySelector('.thread-name').textContent === n); return li ? li.querySelector('.thread-last').textContent : null; }, nome);
  const riprendi = nome => page.click(`#diploThreads button[data-act="resume"][aria-label="Riprendi il colloquio con ${nome}"]`);
  const salva = () => ev(() => JSON.parse(JSON.stringify(window.__t.buildSavePayload())));
  const carica = d => ev(d => window.__t.applySave(d), d);
  const stato = () => ev(() => JSON.parse(JSON.stringify(window.__t.getState())));
  const m1 = async () => (await inbox())[0];
  const pannello = () => ev(() => [...document.getElementById('msgList').children].map(li => ({ id: li.dataset.id, status: li.querySelector('.msg-status').textContent.replace(/\s+/g, ' ').trim(),
    buttons: [...li.querySelectorAll('.msg-actions button')].map(b => ({ act: b.dataset.act, pressed: b.getAttribute('aria-pressed') })) })));
  const uguali = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  check('la pagina si carica senza errori', errors.length === 0, errors);
  check('ci sono i ganci di prova della versione 37 e 38', await ev(() => ['splitOutcome', 'settleTalk', 'talkNote', 'threadKey', 'stateOfName', 'capHistory', 'settledHistory'].every(k => typeof window.__t[k] === 'function')));

  // =============================================================== 1. la riga d'esito: come si legge
  console.log('— la riga d\'esito si legge in tutte le forme e si toglie dal testo');
  const V60 = 'accettato ' + 'x'.repeat(50);                          // un valore lungo esattamente 60 lettere: il massimo che si legge
  const CASI = [
    ['riga a sé, tutto maiuscolo', 'Accettiamo.\nESITO: ACCETTATO', 'Accettiamo.', 'accept'],
    ['riga a sé, tutto minuscolo', 'Accettiamo.\nesito: accettato', 'Accettiamo.', 'accept'],
    ['con il punto finale', 'Accettiamo.\nEsito: Accettato.', 'Accettiamo.', 'accept'],
    ['nella stessa riga, in maiuscolo', 'Accettiamo. ESITO: ACCETTATO', 'Accettiamo.', 'accept'],
    ['in grassetto', 'Accettiamo.\n**ESITO: ACCETTATO**', 'Accettiamo.', 'accept'],
    ['in grassetto, nella stessa riga della battuta', 'Accettiamo. **ESITO: ACCETTATO**', 'Accettiamo.', 'accept'],
    ['con il grassetto solo sulla parola', 'Accettiamo.\n**ESITO:** accettato', 'Accettiamo.', 'accept'],
    ['con uno spazio prima dei due punti', 'Va bene.\nESITO : accettato', 'Va bene.', 'accept'],
    ['con i due punti larghi', 'Va bene.\nESITO： ACCETTATO', 'Va bene.', 'accept'],
    ['in un elenco puntato', 'Accettiamo.\n- ESITO: accettato', 'Accettiamo.', 'accept'],
    ['in una citazione', 'Accettiamo.\n> ESITO: accettato', 'Accettiamo.', 'accept'],
    ['fra parentesi', 'Accettiamo.\n(ESITO: accettato)', 'Accettiamo.', 'accept'],
    ['accettato con una riserva', 'Va bene.\nESITO: accettato con riserva', 'Va bene.', 'accept'],
    ['accettato con una virgola e altre parole', 'Va bene.\nESITO: accettato, ma solo a certe condizioni', 'Va bene.', 'accept'],
    ['rifiutato', 'No.\nESITO: RIFIUTATO', 'No.', 'refuse'],
    ['respinto vale come rifiutato', 'No.\nESITO: respinto', 'No.', 'refuse'],
    ['in trattativa', 'Parliamone.\nESITO: IN TRATTATIVA', 'Parliamone.', 'open'],
    ['in corso vale come in trattativa', 'Parliamone.\nESITO: in corso', 'Parliamone.', 'open'],
    ['aperto, con il punto', 'Parliamone.\nESITO: aperto.', 'Parliamone.', 'open'],
    ['in trattativa seguito da altre parole', 'Parliamone.\nESITO: in trattativa, ci sentiamo domani', 'Parliamone.', 'open'],
    ['aperto seguito da altre parole', 'Parliamone.\nESITO: aperto a nuove proposte', 'Parliamone.', 'open'],
    ['un valore di 60 lettere con il punto finale, in minuscolo', 'Va bene.\nesito: ' + V60 + '.', 'Va bene.', 'accept'],
    ['un valore di 61 lettere non è un esito', 'Va bene.\nesito: ' + V60 + 'x', 'Va bene.\nesito: ' + V60 + 'x', ''],
    ['a capo con ritorno a capo di Windows', 'Va bene.\r\nESITO: accettato\r\n', 'Va bene.', 'accept'],
    ['con righe vuote dopo', 'Va bene.\nESITO: accettato\n\n\n', 'Va bene.', 'accept'],
    ['solo la riga, senza battuta', 'ESITO: ACCETTATO', '', 'accept'],
    ['«non accettato» non è un\'accettazione: la riga si toglie, ma non si legge', 'No.\nESITO: non accettato', 'No.', ''],
    ['una parola che non è un esito: la riga si toglie, ma non si legge', 'No.\nESITO: forse', 'No.', ''],
    ['«ignorato» non è un esito di colloquio', 'No.\nESITO: ignorato', 'No.', ''],
    ['riga senza valore', 'No.\nESITO:', 'No.', ''],
    ['la riga non è l\'ultima: non conta e resta', 'ESITO: ACCETTATO\nGrazie.', 'ESITO: ACCETTATO\nGrazie.', ''],
    ['«esito» in mezzo a una frase non conta', 'Il mio esito: accettato', 'Il mio esito: accettato', ''],
    ['un valore lunghissimo non è un esito', 'Va bene.\nESITO: ' + 'x'.repeat(100), 'Va bene.\nESITO: ' + 'x'.repeat(100), ''],
    ['due righe: conta e si toglie solo l\'ultima', 'ESITO: RIFIUTATO\nVa bene.\nESITO: ACCETTATO', 'ESITO: RIFIUTATO\nVa bene.', 'accept'],
    ['nessuna riga', 'Una risposta qualunque.', 'Una risposta qualunque.', ''],
    ['testo vuoto', '', '', ''],
    ['non è un testo (null)', null, '', ''],
    ['un numero diventa testo, senza esito', 42, '42', '']
  ];
  const lette = await ev(c => c.map(([, input]) => window.__t.splitOutcome(input)), CASI);
  CASI.forEach(([nome, , testo, esitoAtteso], i) => check(`riga d'esito, ${nome}`, lette[i].text === testo && lette[i].outcome === esitoAtteso, lette[i]));
  check('le parole che valgono «in trattativa» sono sette e nessuna vale accettato o rifiutato', await ev(() => window.__t.TALK_OPEN.length === 7 && window.__t.TALK_OPEN.every(w => window.__t.talkOutcomeOf(w) === 'open' && window.__t.talkOutcomeOf('non ' + w) === '')));

  // =============================================================== 2. la nota del gioco
  console.log('— la nota del gioco: a ogni battuta, davanti all\'ultimo messaggio, mai nella storia');
  const NOTA = await ev(() => window.__t.talkNote({ text: 'Vi proponiamo un patto.' }));
  check('la nota cita la lettera, dice le tre righe e come comportarsi, e non è lunga', NOTA.startsWith('[Nota del gioco, non citarla: la tua lettera al giocatore («Vi proponiamo un patto.») è ancora da regolare.')
    && NOTA.includes('ESITO: ACCETTATO se il giocatore ha accettato') && NOTA.includes('ESITO: RIFIUTATO se lo ha rifiutato') && NOTA.includes('ESITO: IN TRATTATIVA se resta qualcosa da concordare')
    && NOTA.includes('SCADENZA: 3 mesi (da una settimana a due anni; senza termine restano 6 mesi)')
    && NOTA.endsWith('Le righe non fanno parte di ciò che dici: prima la tua battuta, in character.]\n\n') && NOTA.length < 1000, NOTA.length);
  await conMessaggi();
  await tabAzioni(); await clicca('m1', 'reply');
  await dici('Volentieri.\nESITO: IN TRATTATIVA', 'Ci vediamo?');
  let p1 = await ultimo();
  check('la prima battuta di un colloquio su un messaggio parte con la nota davanti a tutto e con il contesto e la frase dopo', Array.isArray(p1) && p1.length === 1 && p1[0].content.startsWith('[Nota del gioco, non citarla: la tua lettera al giocatore («' + TESTO1 + '») è ancora da regolare.')
    && p1[0].content.includes('Sei Pakistan') && p1[0].content.endsWith('Ci vediamo?'), p1 && p1[0].content.slice(0, 400));
  await dici('Il 12.\nESITO: IN TRATTATIVA', 'Quando?');
  p1 = await ultimo();
  check('a ogni battuta la nota si ripete, ma solo davanti all\'ultimo messaggio: le battute precedenti restano com\'erano', p1.length === 3 && !p1[0].content.includes('Nota del gioco') && p1[1].content === 'Volentieri.\nESITO: IN TRATTATIVA' && p1[2].content.startsWith('[Nota del gioco, non citarla:') && p1[2].content.endsWith('Quando?'), p1.map(x => x.content.slice(0, 60)));
  const st1 = (await diplo()).history;
  check('la storia salvata non contiene mai la nota: le battute della nazione restano com\'erano arrivate, con la riga d\'esito', st1.length === 4 && !JSON.stringify(st1).includes('Nota del gioco') && st1[3].content === 'Il 12.\nESITO: IN TRATTATIVA' && st1[2].content === 'Quando?', st1.map(x => x.content.slice(0, 40)));
  check('le bolle mostrano la battuta senza la riga d\'esito', uguali(await bolle(), [TESTO1, 'Ci vediamo?', 'Volentieri.', 'Quando?', 'Il 12.']), await bolle());
  check('le annotazioni per il motore non portano la riga d\'esito', (await talks()).length === 2 && (await talks()).every(t => !t.they.includes('ESITO')) && (await talks())[0].they === 'Volentieri.', await talks());
  await cambia();

  console.log('— senza un messaggio di mezzo non c\'è nota, e un\'eventuale riga d\'esito non conta');
  await apri('Francia');
  await dici('Salve.\nESITO: ACCETTATO', 'Buongiorno');
  const pf = await ultimo();
  check('un colloquio scritto a mano non porta la nota: la richiesta è la storia com\'è', Array.isArray(pf) && pf.length === 1 && pf[0].content.startsWith('Sei Francia') && !pf[0].content.includes('ESITO') && !pf[0].content.includes('Nota del gioco'), pf && pf[0].content.slice(0, 200));
  check('la riga d\'esito scritta lo stesso dalla nazione si toglie dalla bolla e non cambia il messaggio della Francia', uguali(await bolle(), ['Buongiorno', 'Salve.']) && (await inbox())[1].decision === '' && (await inbox())[1].talk === false && !(await esitoVisibile()), [await bolle(), (await inbox())[1]]);
  await clicca('m2', 'reply');
  const attaccata = await bolle();
  check('«Rispondi» sul messaggio della Francia, con il colloquio aperto già con la Francia, lo continua: nota del gioco e lettera in fondo', attaccata.length === 4 && attaccata[2] === 'Nuovo messaggio di Francia: richiesta, peso 2 su 5.' && attaccata[3] === TESTO2 && (await diplo()).msgId === 'm2', attaccata);
  await dici('Ecco i documenti.\nESITO: IN TRATTATIVA', 'Li mandiamo');
  const pn = await ultimo();
  check('la prima battuta dopo la lettera la porta con sé: la nazione sa del nuovo messaggio, e la nota parla di quella lettera', pn.length === 3 && pn[2].content.startsWith('[Nota del gioco, non citarla: la tua lettera al giocatore («' + TESTO2 + '»)')
    && pn[2].content.includes('Poco fa hai scritto tu al giocatore un nuovo messaggio (richiesta, peso 2 su 5): «' + TESTO2 + '». Ora il giocatore ti risponde. Li mandiamo'), pn[2] && pn[2].content.slice(0, 600));
  check('quello che la nazione sa del nuovo messaggio resta nella storia (senza la nota); il legame è ora col messaggio della Francia', (await diplo()).history.length === 4 && (await diplo()).history[2].content.includes('Poco fa hai scritto tu al giocatore un nuovo messaggio') && !(await diplo()).history[2].content.includes('Nota del gioco') && (await diplo()).news === '', await diplo());
  await cambia();

  console.log('— chiusi i messaggi, la nota non c\'è più');
  await restart(PL); await turn({ messaggi: M3 });
  await tabAzioni(); await clicca('m1', 'reply');
  await dici('Bene.\nESITO: ACCETTATO', 'Accetto');
  await tabAzioni(); await advance();
  check('all\'«Avanza» il legame fra il colloquio e il messaggio cade subito, anche per quelli messi da parte; le battute restano', await ev(() => { const S = window.__t.getState(); return [S.diplo, ...Object.values(S.threads)].every(d => d.msgId === '' && d.intro === '' && d.news === '' && d.noVerdict === false); }) && (await bolle()).length === 4);
  await tabDiplo();
  await dici('Ancora grazie.', 'Grazie a voi');
  const pc = await ultimo();
  check('chiuso il messaggio, la battuta seguente porta solo la nota del tempo passato: niente richiesta di riga d\'esito, niente riga di stato', pc.length === 3 && pc[2].content.startsWith('[Nota del gioco, non citarla: dall\'ultimo scambio il tempo è passato;') && !pc[2].content.includes('ESITO') && !pc[2].content.includes('è ancora da regolare') && !pc[0].content.includes('è ancora da regolare') && !(await esitoVisibile()), pc.map(x => x.content.slice(0, 80)));

  // =============================================================== 3. dall'accettato al rifiutato: ogni passaggio
  console.log('— l\'esito del colloquio e le scelte a mano');
  await conMessaggi();
  await tabAzioni(); await clicca('m1', 'reply');
  let n = (await bolle()).length;
  await dici('Parliamone.\nESITO: IN TRATTATIVA', 'Proposta?');
  let a = await m1();
  check('«in trattativa» dalla prima battuta: nessuna decisione, il messaggio non è più «ignorato», nessuna nota in più; la riga di stato lo dice', a.decision === '' && !a.auto && a.talk === true && (await bolle()).length === n + 2
    && (await esito()) === 'In trattativa: puoi continuare il colloquio o scegliere «Accetta» o «Rifiuta» nella posta.' && (await pannello())[0].status === STATO_TRATTATIVA, [a, await esito()]);
  n = (await bolle()).length;
  await dici('Va bene.\nESITO: ACCETTATO', 'Accetto');
  a = await m1();
  check('«accettato»: il messaggio è deciso come «accettato nel colloquio», con una nota in chat; la posta lo mostra con il pulsante premuto', a.decision === 'accept' && a.auto === true && (await bolle()).length === n + 3
    && (await bolle()).at(-1) === 'Esito del colloquio: il messaggio di Pakistan è accettato. Avrà effetto quando fai avanzare il tempo; i pulsanti nella posta lo cambiano.'
    && (await pannello())[0].status === STATUS_COLLOQUIO.accettato && (await pannello())[0].buttons.find(b => b.act === 'accept').pressed === 'true' && (await pannello())[0].buttons.find(b => b.act === 'refuse').pressed === 'false', [a, (await pannello())[0]]);
  n = (await bolle()).length;
  await dici('Confermo.\nESITO: ACCETTATO', 'Confermi?');
  check('lo stesso esito ripetuto non fa nulla di nuovo: nessuna nota in più, solo le due battute', (await bolle()).length === n + 2 && (await m1()).decision === 'accept', await bolle());
  n = (await bolle()).length;
  await dici('Ci ripensiamo.\nESITO: RIFIUTATO', 'Davvero?');
  a = await m1();
  check('un esito diverso nello stesso colloquio sostituisce il precedente: ora «rifiutato nel colloquio»', a.decision === 'refuse' && a.auto === true && (await bolle()).length === n + 3 && (await bolle()).at(-1).startsWith('Esito del colloquio: il messaggio di Pakistan è rifiutato.')
    && (await pannello())[0].status === STATUS_COLLOQUIO.rifiutato, [a, await pannello()]);
  n = (await bolle()).length;
  await dici('Aspettate, riparliamone.\nESITO: IN TRATTATIVA', 'Come?');
  a = await m1();
  check('«in trattativa» dopo un esito del colloquio lo ritira: la decisione torna vuota, e una nota in chat lo dice', a.decision === '' && !a.auto && a.talk === true && (await bolle()).length === n + 3
    && (await bolle()).at(-1) === 'Il colloquio torna in trattativa: il messaggio di Pakistan non è più deciso.' && (await esito()).startsWith('In trattativa:'), [a, (await bolle()).at(-1)]);
  n = (await bolle()).length;
  await dici('Vediamo.', 'E quindi?');
  check('una risposta senza riga d\'esito lascia le cose come stavano (qui: in trattativa) e avverte nella riga di stato', (await m1()).decision === '' && (await diplo()).noVerdict === true && (await bolle()).length === n + 2
    && (await esito()) === 'Pakistan non ha detto come stanno le cose. In trattativa: puoi continuare il colloquio o scegliere «Accetta» o «Rifiuta» nella posta.', [await esito(), await diplo()]);
  await dici('Forse.\nESITO: forse', 'Dunque?');
  check('una riga che non si legge ("forse") si toglie dalla bolla e conta come una risposta senza riga d\'esito', (await bolle()).at(-1) === 'Forse.' && (await diplo()).noVerdict === true && (await m1()).decision === '');
  await dici('D\'accordo.\nESITO: ACCETTATO', 'Allora firmiamo');
  check('un esito valido toglie l\'avviso: la riga di stato dice solo l\'esito', (await diplo()).noVerdict === false && (await m1()).decision === 'accept' && (await esito()).startsWith('Esito del colloquio: il messaggio di Pakistan è accettato.'), await esito());
  await dici('Grazie.', 'Bene');
  check('una risposta senza riga dopo un esito del colloquio non lo toglie, ma la riga di stato avverte che non è stato ripetuto', (await m1()).decision === 'accept' && (await m1()).auto === true && (await esito()).startsWith('Pakistan non ha ripetuto l\'esito nell\'ultima risposta: resta quello di prima. Esito del colloquio:'), await esito());
  await dici('Aspetta.\nESITO: IN TRATTATIVA', 'Cioè?');
  check('«in trattativa» ritira l\'esito del colloquio anche dopo una battuta senza riga', (await m1()).decision === '' && !(await m1()).auto);
  await dici('Ok.\nESITO: ACCETTATO', 'Allora sì');
  await tabAzioni(); await clicca('m1', 'accept'); await tabDiplo();
  check('premendo «Accetta» su un esito del colloquio lo si annulla (come con una scelta a mano): torna «in trattativa»', (await m1()).decision === '' && !(await m1()).auto && (await esito()).startsWith('In trattativa:') && (await pannello())[0].status.startsWith('In trattativa:'), [await m1(), await esito()]);
  await dici('Ci siamo.\nESITO: ACCETTATO', 'Sì, firmiamo');
  check('dopo l\'annullamento un nuovo esito del colloquio decide di nuovo', (await m1()).decision === 'accept' && (await m1()).auto === true);
  await tabAzioni(); await clicca('m1', 'refuse'); await tabDiplo();
  check('con «Rifiuta» nella posta la scelta è sua: non c\'è più il segno «nel colloquio», la riga di stato dice «Scelta tua»', (await m1()).decision === 'refuse' && !(await m1()).auto && (await esito()) === 'Scelta tua: il messaggio di Pakistan è rifiutato. Avrà effetto quando fai avanzare il tempo.' && (await pannello())[0].status === 'Rifiutato: avrà effetto quando fai avanzare il tempo.');
  n = (await bolle()).length;
  await dici('Ma firmiamo!\nESITO: ACCETTATO', 'No, grazie');
  check('un esito del colloquio non cambia una scelta fatta a mano: resta «rifiutato», e una nota in chat lo spiega', (await m1()).decision === 'refuse' && !(await m1()).auto && (await bolle()).length === n + 3
    && (await bolle()).at(-1) === 'Il colloquio si è concluso con «accettato», ma il messaggio di Pakistan resta come l\'hai deciso tu: rifiutato.', [await m1(), (await bolle()).at(-1)]);
  n = (await bolle()).length;
  await dici('Ripensateci.\nESITO: IN TRATTATIVA', 'No');
  check('«in trattativa» non tocca una scelta a mano e non scrive nessuna nota', (await m1()).decision === 'refuse' && !(await m1()).auto && (await bolle()).length === n + 2);
  n = (await bolle()).length;
  await dici('Rifiutiamo anche noi.\nESITO: RIFIUTATO', 'Siamo d\'accordo?');
  check('se il colloquio si conclude come la scelta fatta a mano, la nota dice «come hai deciso tu» (senza «ma») e la scelta resta sua', (await m1()).decision === 'refuse' && !(await m1()).auto && (await bolle()).length === n + 3
    && (await bolle()).at(-1) === 'Il colloquio si è concluso con «rifiutato», come hai deciso tu: il messaggio di Pakistan resta rifiutato.', [await m1(), (await bolle()).at(-1)]);
  n = (await bolle()).length;
  await dici('Confermiamo il rifiuto.\nESITO: RIFIUTATO', 'Sicuri?');
  check('la stessa intesa detta di nuovo non scrive di nuovo la nota: solo le due battute', (await m1()).decision === 'refuse' && (await bolle()).length === n + 2
    && (await bolle()).filter(b => b.startsWith('Il colloquio si è concluso con «rifiutato», come hai deciso tu')).length === 1, await bolle());
  n = (await bolle()).length;
  await dici('Anzi no, accettiamo.\nESITO: ACCETTATO', 'Cosa?');
  check('se poi la nazione conclude in modo diverso la nota con «ma» torna, e quella di prima resta nella chat', (await m1()).decision === 'refuse' && !(await m1()).auto && (await bolle()).length === n + 3
    && (await bolle()).at(-1) === 'Il colloquio si è concluso con «accettato», ma il messaggio di Pakistan resta come l\'hai deciso tu: rifiutato.' && (await bolle()).filter(b => b.startsWith('Il colloquio si è concluso con «rifiutato», come hai deciso tu')).length === 1, await bolle());
  await tabAzioni(); await clicca('m1', 'refuse'); await tabDiplo();
  check('premendo di nuovo «Rifiuta» la scelta a mano si annulla: «in trattativa» (c\'è stato un colloquio)', (await m1()).decision === '' && !(await m1()).auto && (await esito()).startsWith('In trattativa:'));

  console.log('— una risposta fatta solo dalla riga d\'esito');
  await conMessaggi();
  await tabAzioni(); await clicca('m1', 'reply');
  await dici('ESITO: IN TRATTATIVA', 'Allora?');
  check('se la nazione risponde con la sola riga «in trattativa», la bolla dice «In trattativa.» e lo stesso scrive l\'annotazione per il motore', (await bolle()).at(-1) === 'In trattativa.' && (await talks()).at(-1).they === 'In trattativa.', [await bolle(), await talks()]);
  await dici('ESITO: ACCETTATO', 'Accetti?');
  check('con la sola riga «accettato» la bolla dice «Accettato.» e subito dopo c\'è la nota del gioco con l\'esito', (await bolle()).at(-2) === 'Accettato.' && (await bolle()).at(-1).startsWith('Esito del colloquio: il messaggio di Pakistan è accettato.') && (await talks()).at(-1).they === 'Accettato.', await bolle());
  await dici('ESITO: RIFIUTATO', 'Davvero?');
  check('con la sola riga «rifiutato» la bolla dice «Rifiutato.»', (await bolle()).at(-2) === 'Rifiutato.' && (await talks()).at(-1).they === 'Rifiutato.' && (await m1()).decision === 'refuse', await bolle());
  await cambia();

  console.log('— scelta a mano e colloquio che finiscono allo stesso modo');
  await conMessaggi();
  await tabAzioni(); await clicca('m1', 'accept'); await clicca('m1', 'reply');
  n = (await bolle()).length;
  await dici('Accettiamo con piacere.\nESITO: ACCETTATO', 'Allora ci siamo');
  check('accettato a mano e accettato dalla nazione: la nota dice «come hai deciso tu», non «ma», e il messaggio resta una scelta sua', (await m1()).decision === 'accept' && !(await m1()).auto && (await bolle()).length === n + 3
    && (await bolle()).at(-1) === 'Il colloquio si è concluso con «accettato», come hai deciso tu: il messaggio di Pakistan resta accettato.' && !(await bolle()).at(-1).includes(' ma '), [await m1(), (await bolle()).at(-1)]);
  n = (await bolle()).length;
  await dici('Ci vediamo presto.\nESITO: ACCETTATO', 'Quando?');
  check('lo stesso accordo detto ancora non scrive altre note', (await bolle()).length === n + 2 && (await bolle()).filter(b => b.includes('come hai deciso tu')).length === 1, await bolle());
  n = (await bolle()).length;
  await dici('Ci ripensiamo.\nESITO: RIFIUTATO', 'Davvero?');
  check('e se la nazione conclude all\'opposto la nota dice «ma» e la scelta resta quella a mano', (await m1()).decision === 'accept' && !(await m1()).auto && (await bolle()).length === n + 3
    && (await bolle()).at(-1) === 'Il colloquio si è concluso con «rifiutato», ma il messaggio di Pakistan resta come l\'hai deciso tu: accettato.', [await m1(), (await bolle()).at(-1)]);
  await cambia();

  // =============================================================== 3b. la riga «ACCETTATO» sopra parole che rifiutano (versione 39)
  console.log('— come si leggono le parole di una risposta (serve solo a diffidare di una riga «ACCETTATO»)');
  const LEGGI = [
    // [frase, come si legge]: il rifiuto
    ['Il Pakistan rifiuta questo accordo: i termini non sono accettabili per noi.', 'refuse'],
    ['Dopo attenta valutazione, non possiamo firmare l\'accordo alle condizioni proposte. Tornate con una nuova offerta.', 'refuse'],
    ['Non possiamo accettare questi termini. Rifiutiamo l\'accordo.', 'refuse'],
    ['Respingiamo l\'offerta.', 'refuse'],
    ['No. Non se ne parla.', 'refuse'],
    ['Niente da fare: la proposta è inaccettabile.', 'refuse'],
    ['È impossibile accettare una simile clausola.', 'refuse'],
    ['Mai accetteremo uno scambio simile.', 'refuse'],
    ['RIFIUTIAMO!', 'refuse'],
    ['Declineremo l\'invito.', 'refuse'],
    ['La vostra proposta è stata bocciata dal consiglio.', 'refuse'],
    ['Rifiutiamo l’accordo.', 'refuse'],
    ['Non l\'accettiamo.', 'refuse'],
    ['Impensabile accettare una cosa simile.', 'refuse'],
    ['Non possiamo nemmeno discuterne. Neppure accettare una trattativa.', 'refuse'],
    // espressioni di rifiuto senza nessuna parola di rifiuto dentro: le riconosce solo l'elenco delle espressioni
    ['Niente da fare, davvero.', 'refuse'],
    ['Non se ne fa nulla.', 'refuse'],
    ['NON SE NE PARLA!', 'refuse'],
    // il consenso
    ['Accettiamo con piacere questo termine e la vostra proposta.', 'accept'],
    ['Siamo d\'accordo: firmeremo entro la settimana.', 'accept'],
    ['Siamo d’accordo.', 'accept'],
    ['Va bene, procediamo con i tecnici svizzeri.', 'accept'],
    ['Accettiamo, ma se l\'accordo non esce in tre mesi, ci tireremo indietro.', 'accept'],
    ['Non è un problema, accettiamo.', 'accept'],
    ['Affare fatto.', 'accept'],
    ['Approviamo l\'intesa e la sottoscriviamo.', 'accept'],
    ['ACCETTIAMO L\'ACCORDO!', 'accept'],
    // le negazioni girano il senso (anche due volte)
    ['Non rifiutiamo la proposta, anzi: la accogliamo.', 'accept'],
    ['Non rifiutiamo la vostra mano tesa.', 'accept'],
    ['Non possiamo non accettare un\'offerta così generosa.', 'accept'],
    ['Non solo accettiamo, ma ringraziamo.', 'accept'],
    // le parole non decidono: niente di tutto ciò, o tutte e due le cose
    ['Accettiamo il principio, ma dobbiamo rifiutare le condizioni economiche.', ''],
    ['Accettiamo l\'incontro, ma rifiutiamo la scadenza.', ''],
    ['Rifiutare sarebbe stolto: accettiamo.', ''],
    ['No, nessun problema: accettiamo.', ''],
    ['Ci pensiamo e ne riparliamo domani.', ''],
    ['Il Pakistan prende atto della vostra lettera.', ''],
    ['Vedremo.', ''],
    ['', ''],
    // parole che somigliano a quelle del consenso o del rifiuto e non lo sono
    ['Il declino dell\'economia ci preoccupa, ma l\'approvvigionamento energetico va garantito.', ''],
    ['Smaltimento dei rifiuti nucleari: ne parleremo.', ''],
    ['Seguiremo la procedura prevista dal trattato.', ''],
    ['Il procedimento è in corso.', ''],
    ['Per le procedure del caso, sì, siamo disposti.', '']
  ];
  const lettura = await ev(L => L.map(([t]) => window.__t.talkLean(t)), LEGGI);
  const male = LEGGI.map(([t, atteso], i) => (lettura[i] === atteso ? null : { t, atteso, letto: lettura[i] })).filter(Boolean);
  check(`${LEGGI.length} frasi (rifiuti, consensi, negazioni, frasi miste, parole che somigliano, apostrofi dritti e curvi, maiuscole): nessuna letta male`, male.length === 0, male);
  const strani = await ev(() => [null, undefined, 42, {}, [], true].map(v => window.__t.talkLean(v)));
  check('ciò che non è un testo (nullo, assente, un numero, un oggetto, un elenco, vero) non si legge in nessun senso e non dà errore', strani.every(x => x === ''), strani);
  const flag = await ev(() => [true, 'clash', false, 'sì', 'CLASH', ' clash', 'true', 1, 0, null, undefined, {}, ['clash']].map(v => window.__t.verdictFlag(v)));
  check('il segno «noVerdict» ha tre valori: vero, «clash» o falso; qualunque altra cosa vale falso', JSON.stringify(flag) === JSON.stringify([true, 'clash', false, false, false, false, false, false, false, false, false, false, false]), flag);

  console.log('— il caso del Pakistan: il testo rifiuta l\'accordo, la riga dice «ACCETTATO»');
  const TESTO_PAK = 'Il Pakistan rifiuta questo accordo: i termini non sono accettabili per noi.';
  const NOTA_CLASH = 'La riga di esito di Pakistan dice «accettato», ma nelle sue parole c\'è un rifiuto: non conta come esito. Il messaggio di Pakistan resta in trattativa: decidi tu con «Accetta» o «Rifiuta» nella posta.';
  const NOTA_CLASH_TORNA = NOTA_CLASH.replace('resta in trattativa', 'torna in trattativa');
  const STATO_CLASH = 'La risposta di Pakistan e la sua riga di esito non concordano: non conta come esito. In trattativa: puoi continuare il colloquio o scegliere «Accetta» o «Rifiuta» nella posta.';
  const bottoni = p => p.buttons.filter(b => b.act !== 'reply').map(b => b.pressed).join();
  await conMessaggi();
  const P0 = { PAK: await relOf(PL, 'PAK'), FRA: await relOf(PL, 'FRA'), GBR: await relOf(PL, 'GBR') };
  await tabAzioni(); await clicca('m1', 'reply');
  n = (await bolle()).length;
  await dici(TESTO_PAK + '\nESITO: ACCETTATO', 'Accettiamo il patto, con una scadenza al 1962');
  a = await m1();
  check('il testo rifiuta e la riga dice «ACCETTATO»: il messaggio non si accetta da solo (nessuna decisione) ma il colloquio c\'è stato, quindi non è «ignorato»', a.decision === '' && !a.auto && a.talk === true, a);
  check('…la bolla mostra le parole del Pakistan senza la riga, e subito dopo la nota: la riga non conta come esito, la decisione è tua', (await bolle()).length === n + 3 && (await bolle()).at(-2) === TESTO_PAK && (await bolle()).at(-1) === NOTA_CLASH, (await bolle()).slice(-3));
  check('…la riga di stato sotto la chat dice che risposta e riga non concordano, e che il messaggio è in trattativa; il segno nel colloquio è «clash»', (await esito()) === STATO_CLASH && (await diplo()).noVerdict === 'clash' && await esitoVisibile(), [await esito(), (await diplo()).noVerdict]);
  const pannelloP = (await pannello())[0];
  check('…nella posta il messaggio è «in trattativa», senza effetto automatico, e nessuno dei due pulsanti è premuto', pannelloP.status === STATO_TRATTATIVA && bottoni(pannelloP) === 'false,false', pannelloP);
  check('…e le relazioni non si muovono (prima dell\'«Avanza» non si muovono mai)', (await relOf(PL, 'PAK')) === P0.PAK && (await relOf(PL, 'FRA')) === P0.FRA && (await relOf(PL, 'GBR')) === P0.GBR);
  check('…la nota non va nella storia mandata alla nazione, e quella della bolla non porta la riga d\'esito', !JSON.stringify((await diplo()).history).includes('La riga di esito di') && !(await bolle()).some(b => b.includes('ESITO:')), (await diplo()).history.map(m => m.content.slice(-60)));
  const salvato = await salva();
  check('nel salvataggio il colloquio porta «noVerdict: clash» e il messaggio non ha decisione né segno «auto»', salvato.game.diplo.noVerdict === 'clash' && salvato.game.inbox[0].decision === '' && !('auto' in salvato.game.inbox[0]), [salvato.game.diplo.noVerdict, salvato.game.inbox[0]]);
  await restart(PL); await carica(JSON.parse(JSON.stringify(salvato))); await tabDiplo();
  check('ricaricando, il colloquio ha ancora il segno e la riga di stato dice la stessa cosa', (await diplo()).noVerdict === 'clash' && (await esito()) === STATO_CLASH && (await m1()).decision === '', [await esito(), await diplo()]);
  await tabAzioni(); await queueJson(TURN({ nuovo_anno: 'luglio 1961' })); await advance();
  const sottoP = (await prompts()).filter(x => typeof x === 'string').at(-1);
  check('all\'«Avanza» il motore legge il messaggio del Pakistan come «in trattativa (colloquio)», non come accettato, e il colloquio con le sue parole senza la riga', sottoP.includes(`- Pakistan (PAK), proposta di accordo, peso 3/5: IN TRATTATIVA (COLLOQUIO). Testo: «${TESTO1}»`) && sottoP.includes(TESTO_PAK) && !sottoP.includes('ESITO: ACCETTATO') && !sottoP.includes('ACCETTATO NEL COLLOQUIO'), sottoP.slice(sottoP.indexOf('Messaggi che il giocatore aveva ricevuto'), sottoP.indexOf('Messaggi che il giocatore aveva ricevuto') + 600));
  check('…e le relazioni con il Pakistan non cambiano per quel messaggio: né l\'accettazione del segno né un rifiuto', (await relOf(PL, 'PAK')) === P0.PAK && (await logLines('m')).flat().some(l => l === 'Messaggio di Pakistan (proposta di accordo, peso 3): in trattativa (colloquio)'), [await relOf(PL, 'PAK'), P0.PAK, (await logLines('m')).flat()]);
  const dopoClash = await stato();
  check('dopo l\'«Avanza» il messaggio del Pakistan, rimasto in trattativa, è una trattativa aperta e il colloquio resta legato a lui, con il suo segno «clash» (l\'ultima risposta della nazione è la stessa)',
    dopoClash.neg.length === 1 && dopoClash.neg[0].id === 'm1' && dopoClash.inbox.length === 0 && dopoClash.diplo.msgId === 'm1' && dopoClash.diplo.noVerdict === 'clash', [dopoClash.neg, dopoClash.diplo.msgId, dopoClash.diplo.noVerdict]);

  console.log('— un esito dato prima dal colloquio viene ritirato; la scelta a mano mai');
  await conMessaggi();
  await tabAzioni(); await clicca('m1', 'reply');
  await dici('Firmiamo senza indugio.\nESITO: ACCETTATO', 'Accetto');
  check('prima: una riga «ACCETTATO» che concorda con le parole decide da sola (accettato nel colloquio)', (await m1()).decision === 'accept' && (await m1()).auto === true && (await diplo()).noVerdict === false, [await m1(), await diplo()]);
  n = (await bolle()).length;
  await dici('Dopo averci riflettuto, rifiutiamo l\'accordo.\nESITO: ACCETTATO', 'Vorrei cambiare una clausola');
  a = await m1();
  check('poi una riga «ACCETTATO» sopra parole che rifiutano ritira la decisione del colloquio: il messaggio torna in trattativa, non è né accettato né rifiutato', a.decision === '' && !a.auto && a.talk === true && (await diplo()).noVerdict === 'clash', [a, await diplo()]);
  check('…la nota dice che il messaggio «torna» in trattativa (non «resta»), e la posta lo mostra in trattativa', (await bolle()).length === n + 3 && (await bolle()).at(-1) === NOTA_CLASH_TORNA && (await esito()) === STATO_CLASH && (await pannello())[0].status.startsWith('In trattativa:') && bottoni((await pannello())[0]) === 'false,false', [(await bolle()).at(-1), await esito()]);
  n = (await bolle()).length;
  await dici('Ancora una volta: rifiutiamo.\nESITO: ACCETTATO', 'E se riducessi la richiesta?');
  check('una seconda contraddizione di fila: il messaggio «resta» in trattativa e la nota lo dice con «resta»', (await m1()).decision === '' && (await bolle()).length === n + 3 && (await bolle()).at(-1) === NOTA_CLASH, (await bolle()).at(-1));
  await dici('Va bene, firmiamo.\nESITO: ACCETTATO', 'Allora firmiamo');
  check('dopo la contraddizione una riga che concorda decide di nuovo: accettato nel colloquio, e il segno «clash» sparisce', (await m1()).decision === 'accept' && (await m1()).auto === true && (await diplo()).noVerdict === false && (await esito()).startsWith('Esito del colloquio: il messaggio di Pakistan è accettato.'), [await m1(), await esito()]);

  console.log('— la scelta a mano ha la precedenza, e l\'effetto sulle relazioni si applica una volta sola');
  await conMessaggi();
  const Q0 = await relOf(PL, 'PAK');
  await tabAzioni(); await clicca('m1', 'refuse'); await clicca('m1', 'reply');
  n = (await bolle()).length;
  await dici('Non se ne parla: rifiutiamo l\'accordo.\nESITO: ACCETTATO', 'Rifiuto la vostra proposta');
  a = await m1();
  check('scelta a mano «rifiuta» e riga «ACCETTATO» sopra parole di rifiuto: il messaggio resta rifiutato, a mano, e la nota lo dice (la riga non conta)', a.decision === 'refuse' && !a.auto && (await bolle()).length === n + 3
    && (await bolle()).at(-1) === 'La riga di esito di Pakistan dice «accettato», ma nelle sue parole c\'è un rifiuto: non conta come esito. Resta la tua scelta: il messaggio di Pakistan è rifiutato.', [a, (await bolle()).at(-1)]);
  check('…la riga di stato dice «Scelta tua», come sempre per una decisione a mano', (await esito()) === 'Scelta tua: il messaggio di Pakistan è rifiutato. Avrà effetto quando fai avanzare il tempo.', await esito());
  await tabAzioni(); await queueJson(TURN({ nuovo_anno: 'luglio 1961' })); await advance();
  check('all\'«Avanza» il rifiuto a mano pesa una volta sola: accordo rifiutato, peso 3, −6', (await relOf(PL, 'PAK')) === Q0 + effetto('accordo', 'rifiuta', 3) && (await logLines('m')).flat().filter(l => l.startsWith('Messaggio di Pakistan (proposta di accordo, peso 3)')).length === 1
    && (await logLines('m')).flat().includes('Messaggio di Pakistan (proposta di accordo, peso 3): rifiutato'), [await relOf(PL, 'PAK'), Q0, (await logLines('m')).flat()]);
  const dopoUno = await relOf(PL, 'PAK');
  await turn({ nuovo_anno: 'gennaio 1962' });
  check('al turno dopo non pesa di nuovo: il messaggio è chiuso, nessun secondo effetto e nessuna seconda riga in cronaca', (await relOf(PL, 'PAK')) >= dopoUno && (await logLines('m')).flat().filter(l => l.startsWith('Messaggio di Pakistan (proposta di accordo, peso 3)')).length === 1, [await relOf(PL, 'PAK'), dopoUno]);

  console.log('— la stessa scelta a mano «accetta», con una riga e parole che si contraddicono');
  await conMessaggi();
  const Q1 = await relOf(PL, 'PAK');
  await tabAzioni(); await clicca('m1', 'accept'); await clicca('m1', 'reply');
  await dici('Respingiamo l\'accordo.\nESITO: ACCETTATO', 'Allora ci siamo?');
  check('accettato a mano e riga «ACCETTATO» sopra parole di rifiuto: resta accettato, a mano, con la nota «Resta la tua scelta»', (await m1()).decision === 'accept' && !(await m1()).auto && (await bolle()).at(-1).endsWith('Resta la tua scelta: il messaggio di Pakistan è accettato.'), [await m1(), (await bolle()).at(-1)]);
  await tabAzioni(); await queueJson(TURN({ nuovo_anno: 'luglio 1961' })); await advance();
  check('…e all\'«Avanza» l\'accordo accettato pesa una volta sola: +12', (await relOf(PL, 'PAK')) === Q1 + effetto('accordo', 'accetta', 3), [await relOf(PL, 'PAK'), Q1]);

  console.log('— una storia con tutte le mosse: nessun effetto doppio, né quello vecchio del colloquio né quello della scelta');
  await conMessaggi();
  const Q2 = await relOf(PL, 'PAK');
  await tabAzioni(); await clicca('m1', 'reply');
  await dici('Firmiamo.\nESITO: ACCETTATO', 'Accetto');                                          // decide da solo: accettato nel colloquio (sarebbe +12)
  await dici('Rifiutiamo i termini.\nESITO: ACCETTATO', 'Con una scadenza');                       // contraddizione: la decisione del colloquio si ritira
  await tabAzioni(); await clicca('m1', 'refuse'); await tabDiplo();                                // scelta a mano: rifiuta (−6)
  await dici('Firmiamo l\'accordo.\nESITO: ACCETTATO', 'Ma io rifiuto');                           // la nazione conclude diversamente: la scelta a mano resta
  await dici('Non se ne parla.\nESITO: ACCETTATO', 'Non cambio idea');                              // e ancora una contraddizione: la scelta a mano resta
  check('la scelta a mano è rimasta «rifiuta» per tutta la storia', (await m1()).decision === 'refuse' && !(await m1()).auto, await m1());
  await cambia(); await tabAzioni(); await queueJson(TURN({ nuovo_anno: 'luglio 1961' })); await advance();
  check('all\'«Avanza» conta solo la scelta a mano, una volta: −6 (non +12, non +12−6, non −12)', (await relOf(PL, 'PAK')) === Q2 + effetto('accordo', 'rifiuta', 3) && (await logLines('m')).flat().filter(l => l.startsWith('Messaggio di Pakistan (proposta di accordo, peso 3)')).length === 1, [await relOf(PL, 'PAK'), Q2]);

  console.log('— nessun falso allarme: consensi con riserve, «in trattativa», cortesie dopo un rifiuto');
  await conMessaggi();
  await tabAzioni(); await clicca('m1', 'reply');
  n = (await bolle()).length;
  // (la versione 39 teneva per buono anche «Accettiamo il principio, ma dobbiamo rifiutare le condizioni economiche» sotto «ACCETTATO»: dalla 41, su richiesta della revisione, è una
  // contraddizione e la trattativa resta aperta; la prova è in t25. Qui resta un consenso con una clausola d'uscita, che non è una contraddizione.)
  await dici('Accettiamo, ma se l\'accordo non esce in tre mesi, ci tireremo indietro.\nESITO: ACCETTATO', 'Accetto, ma con una scadenza');
  check('un consenso con una clausola d\'uscita («ma se l\'accordo non esce in tre mesi, ci tireremo indietro») non basta per diffidare: la riga «ACCETTATO» vale, senza avviso', (await m1()).decision === 'accept' && (await m1()).auto === true && (await diplo()).noVerdict === false && (await bolle()).length === n + 3
    && (await bolle()).at(-1).startsWith('Esito del colloquio: il messaggio di Pakistan è accettato.'), [await m1(), await diplo(), (await bolle()).at(-1)]);
  await dici('Rifiutiamo questi termini, ma restiamo al tavolo.\nESITO: IN TRATTATIVA', 'Cosa propone?');
  check('una riga «IN TRATTATIVA» non è mai una contraddizione, anche con parole di rifiuto: ritira l\'esito di prima e basta', (await m1()).decision === '' && (await diplo()).noVerdict === false && (await bolle()).at(-1) === 'Il colloquio torna in trattativa: il messaggio di Pakistan non è più deciso.', [await m1(), (await bolle()).at(-1)]);
  await dici('Va bene, come volete.\nESITO: RIFIUTATO', 'Allora rifiuto');
  check('«Va bene, come volete» sotto «RIFIUTATO» è la cortesia di chi prende atto del tuo rifiuto, non una contraddizione: il messaggio è rifiutato nel colloquio, senza avviso', (await m1()).decision === 'refuse' && (await m1()).auto === true && (await diplo()).noVerdict === false
    && (await bolle()).at(-1).startsWith('Esito del colloquio: il messaggio di Pakistan è rifiutato.'), [await m1(), await diplo(), (await bolle()).at(-1)]);
  n = (await bolle()).length;
  await dici('Accettiamo la vostra decisione.\nESITO: RIFIUTATO', 'Confermo il rifiuto');
  check('«Accettiamo la vostra decisione» sotto «RIFIUTATO»: lo stesso (nessun avviso, e nessuna nota in più per lo stesso esito)', (await m1()).decision === 'refuse' && (await diplo()).noVerdict === false && (await bolle()).length === n + 2 && (await esito()).startsWith('Esito del colloquio: il messaggio di Pakistan è rifiutato.'), [await m1(), await diplo(), await esito()]);
  await dici('Non se ne parla.\nESITO: RIFIUTATO', 'Davvero?');
  check('un rifiuto a parole e nella riga concorda: nessun avviso', (await m1()).decision === 'refuse' && (await diplo()).noVerdict === false);
  await dici('Ci tornerà utile.', 'Bene');
  check('una risposta senza riga resta quella di sempre: «non ha detto come stanno le cose» e non «non concordano»', (await diplo()).noVerdict === true && (await esito()).startsWith('Pakistan non ha ripetuto l\'esito nell\'ultima risposta'), [await diplo(), await esito()]);

  console.log('— il segno «clash» nei colloqui messi da parte e nei salvataggi manomessi');
  await conMessaggi();
  await tabAzioni(); await clicca('m1', 'reply');
  await dici(TESTO_PAK + '\nESITO: ACCETTATO', 'Accettiamo il patto');
  await cambia();
  const DA_PARTE = await salva();                                                       // il colloquio con il Pakistan è tra quelli messi da parte, il messaggio m1 è ancora nella posta
  check('un colloquio con il segno «clash» messo da parte lo conserva (nell\'elenco dei colloqui, e salvato con il colloquio)', (await threads()).pakistan.noVerdict === 'clash' && DA_PARTE.game.threads[0].noVerdict === 'clash' && DA_PARTE.game.threads[0].msgId === 'm1', (await threads()).pakistan && (await threads()).pakistan.noVerdict);
  await tabDiplo(); await riprendi('Pakistan');
  check('riprendendolo il segno e la riga di stato tornano come erano', (await diplo()).noVerdict === 'clash' && (await esito()) === STATO_CLASH, [await diplo(), await esito()]);
  const BASE_C = await salva();
  const IMBROGLI = [['«CLASH» in maiuscole', 'CLASH'], ['«clash » con uno spazio', 'clash '], ['il testo «true»', 'true'], ['il numero 1', 1], ['un elenco', ['clash']], ['un oggetto', { clash: true }], ['nullo', null], ['il testo «sì»', 'sì']];
  for (const [nome, valore] of IMBROGLI) {
    const D = JSON.parse(JSON.stringify(BASE_C)); D.game.diplo.noVerdict = valore;
    await restart(PL); await carica(D);
    check(`salvataggio manomesso (segno del colloquio aperto: ${nome}): si carica e il segno vale falso`, (await diplo()).noVerdict === false, (await diplo()).noVerdict);
  }
  await restart(PL); await carica(JSON.parse(JSON.stringify(DA_PARTE)));
  check('un colloquio da parte legato a un messaggio e con «clash» si ricarica con il segno', (await threads()).pakistan && (await threads()).pakistan.noVerdict === 'clash', await threads());
  for (const [nome, valore] of IMBROGLI) {
    const D = JSON.parse(JSON.stringify(DA_PARTE)); D.game.threads[0].noVerdict = valore;
    await restart(PL); await carica(D);
    check(`salvataggio manomesso (segno di un colloquio da parte: ${nome}): si carica e il segno vale falso`, (await threads()).pakistan && (await threads()).pakistan.noVerdict === false, (await threads()).pakistan);
  }
  const D_senza = JSON.parse(JSON.stringify(DA_PARTE)); D_senza.game.threads[0].msgId = 'm99';
  await restart(PL); await carica(D_senza);
  check('un colloquio da parte con «clash» ma legato a un messaggio che non c\'è perde legame e segno', (await threads()).pakistan.msgId === '' && (await threads()).pakistan.noVerdict === false, (await threads()).pakistan);
  await restart(PL); await carica(JSON.parse(JSON.stringify(BASE_C)));
  await tabAzioni(); await advance();
  check('ricaricato un colloquio con «clash» e fatto passare il tempo senza decidere: il messaggio va avanti come trattativa e il colloquio tiene il legame e il segno', (await diplo()).msgId === 'm1' && (await diplo()).noVerdict === 'clash' && (await stato()).neg.length === 1, [await diplo(), (await stato()).neg]);
  await restart(PL); await carica(JSON.parse(JSON.stringify(BASE_C)));
  await tabAzioni(); await clicca('m1', 'refuse'); await advance();
  check('…se invece il giocatore decide («Rifiuta») il messaggio si chiude all\'«Avanza»: il segno «clash» è tolto ovunque e nessun colloquio è legato a un messaggio', [(await diplo()), ...Object.values(await threads())].every(x => x.noVerdict === false && x.msgId === '') && (await stato()).neg.length === 0, await diplo());

  // =============================================================== 4. all'«Avanza»: gli effetti, il motore, il Consigliere, il quaderno
  console.log('— all\'«Avanza» l\'esito del colloquio vale come una risposta data a mano');
  await conMessaggi();
  const R0 = { PAK: await relOf(PL, 'PAK'), FRA: await relOf(PL, 'FRA'), GBR: await relOf(PL, 'GBR') };
  await tabAzioni(); await clicca('m1', 'reply');
  await dici('Firmiamo.\nESITO: ACCETTATO', 'Accetto');
  await cambia();
  await tabAzioni(); await clicca('m2', 'refuse');
  await tabAzioni(); await clicca('m3', 'reply');
  await dici('Ci vediamo presto.\nESITO: IN TRATTATIVA', 'Venite pure');
  await cambia();
  check('prima dell\'«Avanza» le relazioni non si muovono', (await relOf(PL, 'PAK')) === R0.PAK && (await relOf(PL, 'FRA')) === R0.FRA && (await relOf(PL, 'GBR')) === R0.GBR);
  const riassunto = await ev(() => window.__t.messagesSummary());
  check('il Consigliere sa quali messaggi sono già decisi, e se nel colloquio', riassunto.includes('Pakistan (proposta di accordo, peso 3/5; già deciso nel colloquio: accettare)') && riassunto.includes('Francia (richiesta, peso 2/5; già deciso: rifiutare)') && riassunto.includes('Regno Unito (richiesta di colloquio, peso 2/5; in colloquio)'), riassunto);
  await tabAzioni(); await queueJson(TURN({ nuovo_anno: 'luglio 1961' })); await advance();
  const richiesta = String(await ultimo()), sotto = (await prompts()).filter(x => typeof x === 'string').at(-1);
  check('il motore legge le tre risposte: accettato nel colloquio, rifiutato, in trattativa (colloquio)', sotto.includes(`- Pakistan (PAK), proposta di accordo, peso 3/5: ACCETTATO NEL COLLOQUIO. Testo: «${TESTO1}»`) && sotto.includes(`- Francia (FRA), richiesta, peso 2/5: RIFIUTATO. Testo: «${TESTO2}»`)
    && sotto.includes(`- Regno Unito (GBR), richiesta di colloquio, peso 2/5: IN TRATTATIVA (COLLOQUIO). Testo: «${TESTO3}»`), sotto.slice(sotto.indexOf('Messaggi che il giocatore aveva ricevuto'), sotto.indexOf('Messaggi che il giocatore aveva ricevuto') + 700));
  check('le relazioni cambiano del valore del tipo e dell\'esito per il peso: accordo accettato +12, richiesta rifiutata −6, colloquio ancora in trattativa 0',
    (await relOf(PL, 'PAK')) === R0.PAK + effetto('accordo', 'accetta', 3) && (await relOf(PL, 'FRA')) === R0.FRA + effetto('richiesta', 'rifiuta', 2) && (await relOf(PL, 'GBR')) === R0.GBR, [await relOf(PL, 'PAK'), await relOf(PL, 'FRA'), await relOf(PL, 'GBR'), R0]);
  const cronaca = (await logLines('m')).flat();
  check('la cronaca dice «accettato nel colloquio» per il Pakistan, «rifiutato» per la Francia e «in trattativa (colloquio)» per il Regno Unito',
    cronaca.some(l => l === 'Messaggio di Pakistan (proposta di accordo, peso 3): accettato nel colloquio') && cronaca.some(l => l === 'Messaggio di Francia (richiesta, peso 2): rifiutato') && cronaca.some(l => l === 'Messaggio di Regno Unito (richiesta di colloquio, peso 2): in trattativa (colloquio)'), cronaca);
  const quaderno = await ev(() => JSON.stringify(window.__t.getState().memory));
  check('il quaderno di ogni nazione dice che cosa ha fatto il giocatore: «ha accettato nel colloquio», «ha rifiutato», «ha risposto con un colloquio»', quaderno.includes('il giocatore ha accettato nel colloquio') && quaderno.includes('il giocatore ha rifiutato') && quaderno.includes('il giocatore ha risposto con un colloquio'), quaderno.slice(0, 600));
  await restart(PL); await turn({ messaggi: M3 });
  await tabAzioni(); await clicca('m1', 'reply'); await dici('Va bene.\nESITO: ACCETTATO', 'Accetto'); await cambia();
  await tabAzioni(); await advance();
  await queueJson(TURN({ messaggi: [MSG('PAK', 'richiesta', 1, 'E ora un incontro.')] })); await advance();
  check('l\'esito vale una volta sola: dal turno dopo il messaggio è chiuso e non si applica di nuovo', (await relOf(PL, 'PAK')) <= (await ev(() => window.__t.relGet('ITA', 'PAK'))) && (await logLines('m')).flat().filter(l => l.startsWith('Messaggio di Pakistan (proposta di accordo, peso 3)')).length === 1);

  // =============================================================== 5. la cronologia: ogni interlocutore ha la sua
  console.log('— ogni interlocutore ha la sua cronologia');
  await restart(PL);
  await tabDiplo();
  check('prima di ogni colloquio l\'elenco dei colloqui precedenti non c\'è e il pulsante dice «Inizia colloquio»', await ev(() => document.getElementById('diploThreadsBox').classList.contains('hidden') && document.getElementById('diploStartBtn').textContent === 'Inizia colloquio'));
  await apri('Svizzera');
  check('la nota sotto il nome di un colloquio spiega che si salva con la partita e come lo si ritrova', await ev(() => document.getElementById('diploKeepNote').textContent === 'Il colloquio si salva con la partita: con «Cambia» lo ritrovi tra i «Colloqui precedenti» o scrivendo di nuovo lo stesso nome.' && document.getElementById('diploKeepNote').offsetParent !== null));
  await dici('Salve, console.', 'Buongiorno');
  await dici('Parliamo di orologi.', 'Gli orologi');
  await cambia();
  check('«Cambia» mette da parte il colloquio: compare l\'elenco con il nome, la data dell\'ultimo scambio e l\'ultima cosa detta dalla nazione', uguali(await elenco(), ['Svizzera']) && (await ultimaDi('Svizzera')) === 'Ultimo scambio: 31 dicembre 1960. «Parliamo di orologi.»' && (await ev(() => document.getElementById('diploThreadsTitle').textContent)) === 'Colloqui precedenti (1)', [await elenco(), await ultimaDi('Svizzera')]);
  await apri('Belgio'); await dici('Pronto.', 'Buonasera'); await cambia();
  check('l\'elenco mette per primo il colloquio più recente', uguali(await elenco(), ['Belgio', 'Svizzera']));
  await page.fill('#diploTarget', '  SVIZZERA!  ');
  check('scrivendo il nome di un colloquio avuto (maiuscole, spazi e punteggiatura non contano) il pulsante dice «Riprendi colloquio» e la nota dice di che cosa si tratta',
    (await ev(() => document.getElementById('diploStartBtn').textContent)) === 'Riprendi colloquio' && (await ev(() => document.getElementById('diploTargetNote').textContent)) === 'Hai già parlato con Svizzera (ultimo scambio: 31 dicembre 1960): il colloquio riprende da dove era rimasto e l\'altra parte rilegge ciò che vi siete detti.');
  await page.click('#diploStartBtn');
  check('si riapre il colloquio con tutte le sue bolle e una nota del gioco che dice che è ripreso; l\'elenco perde quel colloquio', uguali((await bolle()).slice(0, 4), ['Buongiorno', 'Salve, console.', 'Gli orologi', 'Parliamo di orologi.']) && (await bolle()).length === 5 && (await bolle())[4] === 'Colloquio ripreso (ultimo scambio: 31 dicembre 1960): Svizzera rilegge ciò che vi siete detti.'
    && uguali(await elenco(), ['Belgio']) && (await ev(() => document.getElementById('diploTargetLabel').textContent)) === 'Svizzera', await bolle());
  await dici('Ancora orologi.', 'E le banche?');
  const rl = await ultimo();
  check('la nazione rilegge tutto: la storia di prima, in ordine, e la nuova domanda; il Belgio non c\'è', rl.length === 5 && rl[0].content.startsWith('Sei Svizzera') && rl[1].content === 'Salve, console.' && rl[2].content === 'Gli orologi' && rl[3].content === 'Parliamo di orologi.' && rl[4].content === 'E le banche?' && !JSON.stringify(rl).includes('Pronto'), rl.map(x => x.content.slice(0, 40)));
  await cambia();
  await tabDiplo();
  await riprendi('Belgio');
  check('«Riprendi» nell\'elenco riapre quel colloquio, con il suo storico e una nota del gioco che dice che è ripreso', (await ev(() => document.getElementById('diploTargetLabel').textContent)) === 'Belgio' && uguali(await bolle(), ['Buonasera', 'Pronto.', 'Colloquio ripreso (ultimo scambio: 31 dicembre 1960): Belgio rilegge ciò che vi siete detti.']) && uguali(await elenco(), ['Svizzera']), await bolle());
  check('«Riprendi» annuncia il colloquio ripreso ai lettori di schermo e porta il fuoco sul campo di scrittura', (await ev(() => document.getElementById('a11yStatus').textContent.replace(/ /g, ''))) === 'Colloquio con Belgio ripreso.' && await ev(() => document.activeElement && document.activeElement.id === 'diploInput'));
  await cambia();

  console.log('— dopo un turno la nazione sa che è passato del tempo');
  await tabAzioni(); await queueJson(TURN({ nuovo_anno: 'luglio 1961' })); await advance();
  await tabDiplo(); await page.fill('#diploTarget', 'svizzera'); await page.click('#diploStartBtn');
  await dici('Dopo sei mesi.', 'Come va?');
  const rt = await ultimo();
  check('riprendendo un colloquio dopo un turno, la prima battuta ricorda alla nazione che è passato del tempo (come per ogni colloquio rimasto aperto)', rt[rt.length - 1].content.startsWith('[Nota del gioco, non citarla: dall\'ultimo scambio il tempo è passato; ora è luglio 1961.') && rt[rt.length - 1].content.endsWith('Come va?') && rt.length === 7, rt.map(x => x.content.slice(0, 60)));
  await cambia();

  console.log('— «Rispondi» con più mittenti: la conversazione di ciascuno resta sua');
  await conMessaggi();
  await tabAzioni(); await clicca('m1', 'reply'); await dici('Parliamo.\nESITO: IN TRATTATIVA', 'Sentiamo');
  const bolleP = await bolle();
  await tabAzioni(); await clicca('m2', 'reply');
  check('«Rispondi» a un altro mittente mette da parte la conversazione col Pakistan e ne apre una nuova con la sola lettera della Francia', uguali(await bolle(), [TESTO2]) && uguali(await elenco(), ['Pakistan']) && (await diplo()).target === 'Francia' && (await diplo()).msgId === 'm2');
  await dici('Siamo pronti.\nESITO: IN TRATTATIVA', 'Bene');
  await tabAzioni(); await clicca('m1', 'reply');
  check('«Rispondi» sul messaggio del Pakistan riapre la sua conversazione, tutta, senza aggiungere di nuovo la lettera', uguali((await bolle()).slice(0, bolleP.length), bolleP) && (await bolle()).filter(b => b === TESTO1).length === 1 && (await bolle()).length === bolleP.length + 1 && (await diplo()).target === 'Pakistan' && (await diplo()).news === '');
  await dici('Dove eravamo?', 'Riprendiamo');
  const rp = await ultimo();
  check('e la nazione non riceve di nuovo la lettera: solo le battute di prima e la nuova, con la nota', rp.length === 3 && rp.map(x => x.content).join('').split('Poco fa hai scritto tu al giocatore').length === 2 && rp[2].content.endsWith('Riprendiamo') && rp[2].content.startsWith('[Nota del gioco, non citarla: la tua lettera al giocatore («' + TESTO1 + '»)'), rp.map(x => x.content.slice(0, 50)));
  check('e, essendo lo stesso periodo di quando ha scritto per l\'ultima volta, la nazione non riceve la nota sul tempo passato', !rp[2].content.includes('il tempo è passato'), rp[2].content.slice(0, 300));
  await cambia();

  console.log('— un colloquio messo da parte e ripreso nello stesso periodo non porta la nota sul tempo passato');
  await conMessaggi(); await tabDiplo();
  await apri('Svizzera'); await dici('Salve.', 'Ciao'); await cambia();
  await riprendi('Svizzera'); await dici('Ancora.', 'E poi?');
  const rs = await ultimo();
  check('messo da parte e ripreso senza che il tempo avanzi, il colloquio riparte con la domanda e basta', rs.length === 3 && rs[2].content === 'E poi?', rs.map(x => x.content.slice(0, 60)));
  await cambia();

  console.log('— una novità non ancora raccontata resta con il colloquio messo da parte');
  await conMessaggi();
  await tabAzioni(); await clicca('m1', 'reply'); await dici('Parliamo.\nESITO: ACCETTATO', 'Sentiamo'); await cambia();      // chiuso con un sì: con una trattativa ancora aperta il Pakistan non scriverebbe
  await tabAzioni(); await queueJson(TURN({ nuovo_anno: 'luglio 1961', messaggi: [MSG('PAK', 'richiesta', 1, 'E ora un incontro.')] })); await advance();
  const nuovo = (await inbox())[0].id;
  await clicca(nuovo, 'reply');
  check('«Rispondi» a un nuovo messaggio di chi ha già un colloquio lo riprende e prepara la novità da raccontare alla nazione', (await diplo()).news.startsWith('Poco fa hai scritto tu al giocatore un nuovo messaggio (richiesta, peso 1 su 5): «E ora un incontro.»') && (await diplo()).msgId === nuovo, await diplo());
  await cambia();
  check('messo da parte prima di scrivere, il colloquio tiene la novità e il legame con il messaggio', !!(await threads()).pakistan && (await threads()).pakistan.news.startsWith('Poco fa hai scritto tu al giocatore un nuovo messaggio') && (await threads()).pakistan.msgId === nuovo && uguali(await elenco(), ['Pakistan']), await threads());
  await riprendi('Pakistan');
  await dici('Un incontro, certo.\nESITO: IN TRATTATIVA', 'Quando?');
  const pr = await ultimo(), ultimaPr = pr[pr.length - 1].content;
  check('ripreso dall\'elenco, alla prima battuta la nazione ritrova la novità (il nuovo messaggio, una volta sola) e il tempo passato', ultimaPr.includes('Poco fa hai scritto tu al giocatore un nuovo messaggio (richiesta, peso 1 su 5): «E ora un incontro.». Ora il giocatore ti risponde.') && ultimaPr.split('Poco fa hai scritto tu al giocatore').length === 2
    && ultimaPr.includes('il tempo è passato; ora è luglio 1961.') && ultimaPr.endsWith('Quando?') && (await diplo()).news === '', ultimaPr.slice(0, 700));
  await cambia();

  console.log('— riprendere un colloquio mentre un altro è aperto (da programma: a schermo l\'elenco non si vede finché si parla)');
  await restart(PL); await tabDiplo();
  await apri('Svizzera'); await dici('Salve.', 'Ciao'); await cambia();
  await apri('Belgio'); await dici('Pronto.', 'Buonasera');
  await ev(() => document.querySelector('#diploThreads button[data-act="resume"][data-key="svizzera"]').click());
  check('«Riprendi» con un altro colloquio aperto mette da parte quello aperto (con la sua storia) e apre quello scelto', (await diplo()).target === 'Svizzera' && uguali(Object.keys(await threads()), ['belgio']) && (await threads()).belgio.history.length === 2 && (await threads()).belgio.history[1].content === 'Pronto.' && uguali((await bolle()).slice(0, 2), ['Ciao', 'Salve.']), [await diplo(), await threads()]);
  await ev(() => { const i = document.getElementById('diploTarget'); i.value = 'BELGIO'; i.dispatchEvent(new Event('input')); document.getElementById('diploStartBtn').click(); });
  check('«Riprendi colloquio» con un altro colloquio aperto mette da parte quello aperto e apre quello scritto', (await diplo()).target === 'Belgio' && uguali(Object.keys(await threads()), ['svizzera']) && (await threads()).svizzera.history.length === 2 && (await threads()).svizzera.history[1].content === 'Salve.', [await diplo(), await threads()]);
  await cambia();

  console.log('— lo stesso Stato scritto in modi diversi è un solo interlocutore');
  const chiave = nome => ev(n => window.__t.threadKey(n), nome);
  const stessa = async (...nomi) => { const k = await Promise.all(nomi.map(chiave)); return k[0] !== '' && k.every(x => x === k[0]); };
  check('il nome di uno Stato, il suo codice e parole che nominano solo quello Stato sono lo stesso interlocutore', await stessa('Austria', 'AUT', 'aut', '  AUSTRIA! ', 'Cancelliere austriaco', 'il cancelliere dell\'Austria')
    && await stessa('Germania Ovest', 'FRG', 'germania ovest') && await stessa('Francia', 'FRA') && await stessa('Regno Unito', 'GBR', 'Gran Bretagna') && await stessa('Unione Sovietica', 'URSS') && await stessa('Italia', 'ITA', 'il governo italiano'),
    await Promise.all(['Austria', 'AUT', 'Cancelliere austriaco', 'Germania Ovest', 'FRG', 'Gran Bretagna', 'Italia', 'ITA', 'il governo italiano'].map(chiave)));
  check('Stati diversi, e nomi che non indicano uno Stato solo, restano interlocutori diversi', !(await stessa('Germania Ovest', 'Germania Est')) && !(await stessa('Cancelliere tedesco', 'Germania Ovest')) && !(await stessa('Cancelliere tedesco', 'Germania Est'))
    && !(await stessa('Il presidente francese', 'Francia')) && !(await stessa('Stato 1', 'Stato 2')) && !(await stessa('Liechtenstein', 'Austria')) && !(await stessa('Austria', 'Svizzera')),
    await Promise.all(['Cancelliere tedesco', 'Il presidente francese', 'Liechtenstein'].map(chiave)));
  check('la chiave di uno Stato è il suo nome senza maiuscole, accenti e punteggiatura; quella degli altri nomi sono le parole scritte; un nome vuoto non ha chiave', (await chiave('AUT')) === 'austria' && (await chiave('Germania Est')) === 'germania est'
    && (await chiave('Cancelliere tedesco')) === 'cancelliere tedesco' && (await chiave('Il Presidente!')) === 'il presidente' && (await chiave('   ')) === '' && (await chiave('!!!')) === '');
  check('stateOfName dà il codice dello Stato (da codice, da nome o da parole che ne nominano uno solo) o niente', await ev(() => { const f = window.__t.stateOfName; return f('AUT') === 'AUT' && f('austria') === 'AUT' && f('Cancelliere austriaco') === 'AUT' && f('Cancelliere tedesco') === '' && f('Liechtenstein') === '' && f('Stato 1') === ''
      && f('il governo italiano') === 'ITA' && f('Iran') === 'IRN' && f('Germania Ovest') === 'FRG' && f('Corea del Sud') === 'KOR' && f('Hong Kong') === 'HKG' && f('Laos') === 'LAO'; }));
  check('il nome esatto di uno Stato lo indica anche quando le parole da sole non bastano (nomi corti o che nominano due Stati)', await ev(() => { const T = window.__t; return Object.keys(T.countries).every(c => T.stateOfName(T.countries[c].name) === c); }));
  await restart(PL); await tabDiplo();
  await apri('Austria'); await dici('Buongiorno, Vienna.', 'Salve'); await dici('Parliamo di Vaduz.', 'E Vaduz?'); await cambia();
  await page.fill('#diploTarget', 'Cancelliere austriaco');
  check('scrivendo un altro nome dell\'Austria il pulsante dice «Riprendi colloquio» e la nota dice con chi si è già parlato', (await ev(() => document.getElementById('diploStartBtn').textContent)) === 'Riprendi colloquio'
    && (await ev(() => document.getElementById('diploTargetNote').textContent)) === 'Hai già parlato con Austria (ultimo scambio: 31 dicembre 1960): il colloquio riprende da dove era rimasto e l\'altra parte rilegge ciò che vi siete detti.');
  await page.click('#diploStartBtn');
  check('il colloquio con l\'Austria riprende com\'era (stesse bolle, nome Austria, elenco vuoto)', uguali((await bolle()).slice(0, 4), ['Salve', 'Buongiorno, Vienna.', 'E Vaduz?', 'Parliamo di Vaduz.']) && (await bolle()).length === 5 && (await diplo()).target === 'Austria'
    && (await ev(() => document.getElementById('diploTargetLabel').textContent)) === 'Austria' && Object.keys(await threads()).length === 0, [await bolle(), await diplo()]);
  await dici('Ancora.', 'Novità?');
  const ra = await ultimo();
  check('e l\'Austria rilegge tutto ciò che si è detto, anche se il colloquio è stato ripreso con un altro nome', ra.length === 5 && ra[0].content.startsWith('Sei Austria') && ra[1].content === 'Buongiorno, Vienna.' && ra[2].content === 'E Vaduz?' && ra[3].content === 'Parliamo di Vaduz.' && ra[4].content === 'Novità?', ra.map(x => x.content.slice(0, 40)));
  await cambia();
  await page.fill('#diploTarget', 'aut');
  check('anche con il codice dello Stato il colloquio si ritrova', (await ev(() => document.getElementById('diploStartBtn').textContent)) === 'Riprendi colloquio' && uguali(await elenco(), ['Austria']), await elenco());
  await page.click('#diploStartBtn'); await cambia();
  await apri('Cancelliere tedesco');
  check('«Cancelliere tedesco» non nomina uno Stato solo: è un colloquio nuovo, che non riprende quello con l\'Austria', (await bolle()).length === 0 && (await diplo()).target === 'Cancelliere tedesco' && uguali(Object.keys(await threads()), ['austria']), [await bolle(), Object.keys(await threads())]);
  await dici('Guten Tag.', 'Salve'); await cambia();
  check('l\'elenco ha un colloquio per Stato e uno per il nome che non nomina uno Stato solo, il più recente per primo', uguali(await elenco(), ['Cancelliere tedesco', 'Austria']), await elenco());

  console.log('— «Rispondi» con il colloquio aperto sotto un altro nome dello stesso Stato');
  await conMessaggi([MSG('AUT', 'richiesta', 2, 'Servono tecnici a Vienna.')]);
  await tabDiplo(); await apri('Cancelliere austriaco'); await dici('Salve.', 'Buongiorno');
  await tabAzioni(); await clicca('m1', 'reply');
  const att = await bolle();
  check('«Rispondi» a un messaggio dell\'Austria, con il colloquio aperto con il «Cancelliere austriaco», lo continua: niente colloquio messo da parte, poi la nota e la lettera', Object.keys(await threads()).length === 0 && (await diplo()).target === 'Cancelliere austriaco'
    && (await diplo()).msgId === 'm1' && att.length === 4 && att[2] === 'Nuovo messaggio di Austria: richiesta, peso 2 su 5.' && att[3] === 'Servono tecnici a Vienna.', att);
  await dici('Mandiamo i tecnici.\nESITO: ACCETTATO', 'Accettiamo');
  check('e il colloquio con l\'altro nome decide il messaggio dell\'Austria: accettato nel colloquio, con la nota che porta il nome dello Stato', (await m1()).decision === 'accept' && (await m1()).auto === true
    && (await bolle()).at(-1) === 'Esito del colloquio: il messaggio di Austria è accettato. Avrà effetto quando fai avanzare il tempo; i pulsanti nella posta lo cambiano.' && (await esito()).startsWith('Esito del colloquio: il messaggio di Austria è accettato.'), [await m1(), await bolle()]);
  await cambia();
  await tabAzioni(); await clicca('m1', 'reply');
  check('messo da parte, il colloquio si ritrova con «Rispondi» al messaggio dell\'Austria: è lo stesso, con la sua storia e senza ripetere la lettera', (await diplo()).target === 'Cancelliere austriaco' && Object.keys(await threads()).length === 0
    && (await bolle()).filter(b => b === 'Servono tecnici a Vienna.').length === 1 && (await bolle()).at(-1).startsWith('Colloquio ripreso'), await bolle());
  await cambia();

  console.log('— il nome scritto a mano si ripulisce come quello di un salvataggio');
  await restart(PL); await tabDiplo();
  await page.fill('#diploTarget', '<b>Prova</b> ' + 'y'.repeat(100)); await page.click('#diploStartBtn');
  check('un nome con segni di markup e troppo lungo diventa testo semplice di 60 lettere, uguale nella riga del nome e nei dati', (await diplo()).target === 'b Prova /b ' + 'y'.repeat(49) && (await ev(() => document.getElementById('diploTargetLabel').textContent)) === 'b Prova /b ' + 'y'.repeat(49) && await ev(() => document.querySelectorAll('#diploChat b, #diploTargetLabel b').length === 0), await diplo());
  await cambia();

  // =============================================================== 6. i limiti: 10 colloqui, 18 messaggi, 30 bolle, lunghezze
  console.log('— i limiti: quanti colloqui, quanti messaggi, quante bolle');
  await restart(PL); await tabDiplo();
  for (let i = 1; i <= 11; i++) { await apri('Stato ' + i); await dici('Risposta ' + i, 'Domanda ' + i); await cambia(); }
  check('si tengono al massimo 10 colloqui: il più vecchio se ne va, il più recente è per primo', uguali(await elenco(), ['Stato 11', 'Stato 10', 'Stato 9', 'Stato 8', 'Stato 7', 'Stato 6', 'Stato 5', 'Stato 4', 'Stato 3', 'Stato 2']) && (await ev(() => document.getElementById('diploThreadsTitle').textContent)) === 'Colloqui precedenti (10)', await elenco());
  await riprendi('Stato 2'); await cambia(); await apri('Stato 12'); await dici('Risposta 12', 'Domanda 12'); await cambia();
  check('se ne va quello rimasto da più tempo da parte, non il più vecchio da quando è stato iniziato: uno ripreso e rimesso da parte è di nuovo recente', uguali(await elenco(), ['Stato 12', 'Stato 2', 'Stato 11', 'Stato 10', 'Stato 9', 'Stato 8', 'Stato 7', 'Stato 6', 'Stato 5', 'Stato 4']), await elenco());
  await restart(PL); await tabDiplo();
  await apri('Svizzera');
  for (let i = 1; i <= 16; i++) await dici('Risposta ' + i, 'Domanda ' + i);
  const lungaIn = await diplo();
  check('durante il colloquio la storia non si taglia: 32 messaggi e 32 bolle', lungaIn.history.length === 32 && lungaIn.bubbles.length === 32, [lungaIn.history.length, lungaIn.bubbles.length]);
  await cambia();
  const lungaOut = (await threads()).svizzera;
  check('messo da parte, il colloquio tiene il primo messaggio, una nota che dice che il resto è omesso, e gli ultimi 18 messaggi; le bolle sono le ultime 30', lungaOut.history.length === 20 && lungaOut.history[0].content.startsWith('Sei Svizzera') && lungaOut.history[1].role === 'assistant' && lungaOut.history[1].content === NOTA_SALVATA
    && lungaOut.history[2].content === 'Domanda 8' && lungaOut.history[19].content === 'Risposta 16' && lungaOut.bubbles.length === 30 && lungaOut.bubbles[0].t === 'Domanda 2', [lungaOut.history.length, lungaOut.history[2] && lungaOut.history[2].content, lungaOut.bubbles.length]);
  check('le parti si alternano ancora: utente, nazione, utente… e la storia finisce con la nazione', lungaOut.history.every((m, i) => m.role === (i % 2 ? 'assistant' : 'user')) && lungaOut.history.length % 2 === 0);
  await riprendi('Svizzera'); await dici('Risposta 17', 'Domanda 17');
  const rr = await ultimo();
  check('ripreso e continuato, la nazione riceve 21 messaggi che si alternano, con la nota di omissione al secondo posto', rr.length === 21 && rr[1].content === NOTA_SALVATA && rr.every((m, i) => m.role === (i % 2 ? 'assistant' : 'user')), rr.map(x => x.role).join());
  await cambia();
  await apri('Lungo'); await dici('y'.repeat(2000), 'x'.repeat(3000));
  const incorso = await diplo();
  await cambia();
  const corto = (await threads()).lungo;
  check('un messaggio lungo resta intero finché il colloquio è aperto, e si accorcia a 1500 lettere quando lo si mette da parte (il primo, che porta il contesto, può arrivare a 12000)', incorso.history[0].content.length > 3000 && incorso.history[1].content.length === 2000 && corto.history[1].content.length === 1500 && corto.history[0].content.length > 3000 && corto.history[0].content.length <= 12000
    && corto.bubbles.every(b => b.t.length <= 1500), [incorso.history[1].content.length, corto.history[1].content.length, corto.history[0].content.length]);

  // =============================================================== 7. una risposta che non arriva, un colloquio che non ha mai avuto risposta
  console.log('— una risposta che non arriva');
  await restart(PL); await tabDiplo();
  await apri('Austria');
  await ev(() => { window.__textQueue.push(new Error('guasto di prova')); });
  await page.fill('#diploInput', 'Siete lì?'); await page.click('#diploSendBtn');
  await page.waitForFunction(() => document.getElementById('diploThinking').classList.contains('hidden') && !window.__t.getDiploBusy());
  check('se la nazione non risponde la storia torna com\'era (vuota), così che le parti restino alternate', (await diplo()).history.length === 0);
  await cambia();
  check('un colloquio in cui la nazione non ha mai risposto non si mette da parte: l\'elenco non compare', (await elenco()).length === 0 && await ev(() => document.getElementById('diploThreadsBox').classList.contains('hidden')) && Object.keys(await threads()).length === 0);
  await apri('Austria'); await dici('Eccomi.', 'Salve');
  await ev(() => { window.__textQueue.push(new Error('guasto di prova')); });
  await page.fill('#diploInput', 'Mi sentite?'); await page.click('#diploSendBtn');
  await page.waitForFunction(() => document.getElementById('diploThinking').classList.contains('hidden') && !window.__t.getDiploBusy());
  await cambia();
  check('con una battuta rimasta senza risposta si mette da parte il colloquio fino all\'ultima risposta avuta', (await threads()).austria.history.length === 2 && (await threads()).austria.history[1].content === 'Eccomi.');
  await riprendi('Austria');
  await ev(() => { window.__d = window.__deferred(); window.__textQueue.push(window.__d.p); });
  await page.fill('#diploInput', 'Rispondete?'); await page.click('#diploSendBtn');
  await page.waitForFunction(() => window.__t.getDiploBusy());
  const inAttesa = await salva();
  check('salvando mentre la risposta è in arrivo, nel salvataggio c\'è la storia fino all\'ultima risposta avuta', inAttesa.game.diplo.history.length === 2 && inAttesa.game.diplo.history[1].content === 'Eccomi.', inAttesa.game.diplo.history.length);
  await cambia();
  await ev(() => { window.__d.res({ text: 'Tardi.' }); });
  await page.waitForFunction(() => !window.__t.getDiploBusy());
  check('una risposta che arriva dopo «Cambia» non scrive nulla: né bolle, né storia, né ricordi', (await diplo()).target === '' && (await diplo()).history.length === 0 && (await bolle()).length === 0 && (await talks()).filter(t => t.they === 'Tardi.').length === 0 && (await threads()).austria.history.length === 2, [await diplo(), await talks()]);

  // =============================================================== 8. «Elimina»
  console.log('— «Elimina» toglie un colloquio dall\'elenco');
  await restart(PL); await tabDiplo();
  await apri('Svizzera'); await dici('Salve.', 'Ciao'); await cambia();
  await apri('Belgio'); await dici('Pronto.', 'Buonasera'); await cambia();
  const tasto = nome => `#diploThreads button[data-act="delete"][aria-label="Elimina il colloquio con ${nome}"]`;
  await page.click(tasto('Svizzera'));
  const armato = await ev(() => { const b = document.querySelector('#diploThreads .thread-item[data-key="svizzera"] button[data-act="delete"]'); return { testo: b.textContent, classe: b.classList.contains('armed'), aria: b.getAttribute('aria-label') }; });
  check('la prima pressione chiede conferma: il tasto diventa «Premi ancora», si annuncia, e il colloquio c\'è ancora', uguali(armato, { testo: 'Premi ancora', classe: true, aria: 'Premi ancora per eliminare il colloquio con Svizzera' }) && (await elenco()).length === 2
    && (await ev(() => document.getElementById('a11yStatus').textContent.replace(/\u00a0/g, ''))) === 'Premi ancora per eliminare il colloquio con Svizzera.');
  const stile = await ev(() => {
    const a = document.querySelector('#diploThreads button.armed'), n = [...document.querySelectorAll('#diploThreads button[data-act="delete"]')].find(b => !b.classList.contains('armed'));
    const f = b => { const c = getComputedStyle(b); return [c.fontWeight, c.color, c.borderTopColor].join(' | '); };
    return { armato: f(a), normale: f(n) };
  });
  check('il tasto che chiede conferma si distingue anche nell\'aspetto (grassetto, colore o bordo), non solo nella scritta', stile.armato !== stile.normale, stile);
  await page.click('#diploThreads button[data-act="delete"][aria-label^="Elimina il colloquio con Belgio"]');
  check('premendo «Elimina» su un altro colloquio la richiesta di conferma passa a quello: il primo torna com\'era', await ev(() => { const a = document.querySelector('#diploThreads .thread-item[data-key="svizzera"] button[data-act="delete"]'), b = document.querySelector('#diploThreads .thread-item[data-key="belgio"] button[data-act="delete"]'); return a.textContent === 'Elimina' && !a.classList.contains('armed') && b.textContent === 'Premi ancora'; }));
  await page.waitForTimeout(6300);
  check('se non si preme ancora, dopo 6 secondi la richiesta si spegne da sola e nulla è stato tolto', await ev(() => [...document.querySelectorAll('#diploThreads button[data-act="delete"]')].every(b => b.textContent === 'Elimina' && !b.classList.contains('armed'))) && (await elenco()).length === 2);
  await page.click(tasto('Svizzera')); await page.click('#diploThreads button[data-key="svizzera"][data-act="delete"]');
  check('con la seconda pressione il colloquio sparisce dall\'elenco e dallo stato, il titolo si aggiorna e si annuncia', uguali(await elenco(), ['Belgio']) && Object.keys(await threads()).join() === 'belgio' && (await ev(() => document.getElementById('diploThreadsTitle').textContent)) === 'Colloqui precedenti (1)'
    && (await ev(() => document.getElementById('a11yStatus').textContent.replace(/\u00a0/g, ''))) === 'Colloquio con Svizzera eliminato.');
  check('il fuoco passa al primo «Riprendi» rimasto', await ev(() => document.activeElement && document.activeElement.dataset.act === 'resume' && document.activeElement.dataset.key === 'belgio'));
  await page.click(tasto('Belgio')); await page.click('#diploThreads button[data-key="belgio"][data-act="delete"]');
  check('tolto anche l\'ultimo, l\'elenco sparisce e il fuoco va al campo del nome', await ev(() => document.getElementById('diploThreadsBox').classList.contains('hidden') && document.activeElement.id === 'diploTarget'));
  await apri('Svizzera'); await dici('Di nuovo.', 'Ricominciamo');
  check('un colloquio eliminato non ritorna: scrivendo di nuovo il nome se ne apre uno nuovo, che rilegge solo ciò che si dice ora', (await bolle()).length === 2 && (await diplo()).history.length === 2);
  await cambia();

  // =============================================================== 9. salvataggio e caricamento
  console.log('— salvataggio e caricamento');
  await conMessaggi();
  await tabAzioni(); await clicca('m1', 'reply'); await dici('Bene.\nESITO: ACCETTATO', 'Accetto'); await dici('Ok.', 'Certo');
  await tabAzioni(); await clicca('m2', 'reply'); await dici('Va bene.\nESITO: RIFIUTATO', 'No');
  await cambia(); await apri('Svizzera'); await dici('Salve.', 'Ciao'); await cambia(); await apri('Belgio'); await dici('Pronto.', 'Buonasera');
  const S = await salva(), g = S.game;
  check('il salvataggio ha il colloquio aperto (con nome, storia, bolle, data) e i colloqui da parte (dal più recente) nella partita', g.diplo.target === 'Belgio' && g.diplo.history.length === 2 && g.diplo.bubbles.length === 2 && g.diplo.when === 'gennaio 1961'
    && Array.isArray(g.threads) && uguali(g.threads.map(t => t.target), ['Svizzera', 'Francia', 'Pakistan']), [g.diplo, g.threads && g.threads.map(t => t.target)]);
  check('nel salvataggio i messaggi decisi nel colloquio portano il segno «auto» e quelli decisi a mano no; il colloquio senza riga d\'esito porta «noVerdict»', g.inbox[0].auto === true && g.inbox[0].decision === 'accept' && g.inbox[1].auto === true && g.inbox[1].decision === 'refuse' && !('auto' in g.inbox[2])
    && g.threads[2].noVerdict === true && !g.threads[1].noVerdict && !g.diplo.noVerdict, [g.inbox, g.threads.map(t => t.noVerdict)]);
  check('nel salvataggio non c\'è mai la nota del gioco', !JSON.stringify(S).includes('Nota del gioco'));
  await restart(PL);
  await carica(JSON.parse(JSON.stringify(S)));
  const L = await stato();
  check('dopo il caricamento tornano il colloquio aperto, i tre da parte e i messaggi con le loro decisioni', L.diplo.target === 'Belgio' && L.diplo.history.length === 2 && Object.keys(L.threads).sort().join() === 'francia,pakistan,svizzera' && L.inbox[0].decision === 'accept' && L.inbox[0].auto === true && L.inbox[1].decision === 'refuse' && L.inbox[2].decision === '', L);
  await tabDiplo();
  check('il colloquio aperto si rivede com\'era, e l\'elenco ricompare con i tre, il più recente per primo', uguali(await bolle(), ['Buonasera', 'Pronto.']) && uguali(await elenco(), ['Svizzera', 'Francia', 'Pakistan']), [await bolle(), await elenco()]);
  await cambia(); await riprendi('Pakistan');
  check('il colloquio col Pakistan riprende con il suo esito e con l\'avviso sul «noVerdict»', (await bolle())[0] === TESTO1 && (await esito()).startsWith('Pakistan non ha ripetuto l\'esito nell\'ultima risposta: resta quello di prima. Esito del colloquio: il messaggio di Pakistan è accettato.'), [await bolle(), await esito()]);
  await cambia(); await tabAzioni(); await advance();
  const dopoTurno = await stato();
  check('dopo un «Avanza» il colloquio aperto e quelli da parte non sono più legati a nessun messaggio', [dopoTurno.diplo, ...Object.values(dopoTurno.threads)].every(d => d.msgId === '' && d.intro === '' && d.news === '' && d.noVerdict === false) && Object.keys(dopoTurno.threads).length === 4);
  const S2 = await salva();
  await restart(PL); await carica(JSON.parse(JSON.stringify(S2)));
  check('salvando e ricaricando dopo il turno restano 4 colloqui da parte (Belgio, Francia, Pakistan, Svizzera), senza legami e senza posta', Object.keys((await stato()).threads).sort().join() === 'belgio,francia,pakistan,svizzera' && Object.values((await stato()).threads).every(d => d.msgId === '' && d.noVerdict === false) && (await stato()).inbox.length === 0, Object.keys((await stato()).threads));
  await restart(PL); await tabDiplo();
  check('una partita nuova non eredita nessun colloquio: elenco vuoto e nascosto', (await elenco()).length === 0 && await ev(() => document.getElementById('diploThreadsBox').classList.contains('hidden')) && Object.keys(await threads()).length === 0);

  console.log('— salvataggi di una versione precedente e salvataggi manomessi');
  await restart(PL); await tabDiplo(); await apri('Belgio'); await dici('Pronto.', 'Buonasera');
  const V36 = await salva();
  delete V36.game.threads; ['news', 'when', 'noVerdict', 'seen'].forEach(k => delete V36.game.diplo[k]);
  await restart(PL); await carica(V36);
  check('un salvataggio della versione 36 (colloquio senza data, senza elenco) si carica: il colloquio c\'è, l\'elenco no', (await diplo()).target === 'Belgio' && (await diplo()).history.length === 2 && Object.keys(await threads()).length === 0 && (await diplo()).noVerdict === false && (await errors.length) === 0, await diplo());
  const par = (a, b) => [{ role: 'user', content: a }, { role: 'assistant', content: b }];
  const BASE = JSON.parse(JSON.stringify(S));
  // Il colloquio aperto del salvataggio di base è con «Portogallo»: i colloqui manomessi qui sotto hanno altri nomi. Con lo stesso nome del colloquio aperto
  // sparirebbero per la regola «nessun colloquio da parte con chi è già aperto» e la prova non vedrebbe più niente di ciò che si vuole controllare.
  const brutto = f => { const d = JSON.parse(JSON.stringify(BASE)); d.game.diplo.target = 'Portogallo'; f(d.game); return d; };
  const lungo = 'z'.repeat(5000);
  // Ciò che deve valere per ogni colloquio caricato, aperto o da parte, qualunque cosa dica il documento.
  const valido = x => typeof x.target === 'string' && x.target.length <= 60 && !/[<>]/.test(x.target)
    && Array.isArray(x.history) && x.history.length <= 20 && x.history.length % 2 === 0
    && x.history.every((m, i) => m.role === (i % 2 ? 'assistant' : 'user') && typeof m.content === 'string' && m.content.length <= (i ? 1500 : 12000))
    && Array.isArray(x.bubbles) && x.bubbles.length <= 30 && x.bubbles.every(b => ['o', 'u', 's'].includes(b.w) && typeof b.t === 'string' && b.t.trim() !== '' && b.t.length <= 1500)
    && typeof x.msgId === 'string' && typeof x.noVerdict === 'boolean'
    && typeof x.intro === 'string' && x.intro.length <= 700 && typeof x.news === 'string' && x.news.length <= 700
    && typeof x.when === 'string' && x.when.length <= 24 && Number.isInteger(x.seen) && x.seen >= 0 && x.seen <= 1000000;
  const testi = x => x.history.map(m => m.content);
  // [nome, come si manomette, quanti colloqui da parte restano, controllo preciso sul risultato (c: {s: stato, d: colloquio aperto, t: colloqui da parte per chiave, voci: gli stessi in lista})]
  const CATTIVI = [
    ['threads non è una lista', g => { g.threads = 'ciao'; }, 0],
    ['threads è un oggetto', g => { g.threads = { a: 1 }; }, 0],
    ['voci che non sono oggetti', g => { g.threads = [1, 'a', null, [], true]; }, 0],
    ['nomi con markup e con entità', g => { g.threads = [{ target: '<img src=x onerror="window.__xss=1"> &amp; &lt;b&gt;', history: par('a', 'b'), bubbles: [{ w: 'o', t: '<b>x</b> &amp;' }] }]; }, 1,
      c => c.voci[0].target === 'img src=x onerror="window.__xss=1" &amp; &lt;b&gt;'],
    ['nome lunghissimo', g => { g.threads = [{ target: lungo, history: par('a', 'b'), bubbles: [] }]; }, 1, c => c.voci[0].target === 'z'.repeat(60)],
    ['nome vuoto, solo spazi, numero, oggetto o assente', g => { g.threads = [{ target: '   ', history: par('a', 'b') }, { target: '', history: par('a', 'b') }, { target: 5, history: par('a', 'b') }, { target: { x: 1 }, history: par('a', 'b') }, { history: par('a', 'b') }]; }, 0],
    ['venti colloqui', g => { g.threads = Array.from({ length: 20 }, (_, i) => ({ target: 'Paese ' + i, history: par('a', 'b'), bubbles: [] })); }, 10,
      c => c.voci.map(x => x.target).sort().join() === Array.from({ length: 10 }, (_, i) => 'Paese ' + i).join()],
    ['dodici colloqui, sei con lo stesso nome', g => { g.threads = [...['Cile', ' CILE ', 'cile!', 'Cìle', 'Cile.', 'cile'].map((n, i) => ({ target: n, history: par('u' + i, 'r' + i) })), ...Array.from({ length: 8 }, (_, i) => ({ target: 'Altro ' + i, history: par('a', 'b') }))]; }, 9,
      c => !!c.t.cile && c.t.cile.history[0].content === 'u0'],
    ['dodici colloqui, sei con nomi diversi dello stesso Stato', g => { g.threads = [...['Austria', ' AUSTRIA ', 'aut', 'Cancelliere austriaco', 'AUT', "il cancelliere dell'Austria"].map((n, i) => ({ target: n, history: par('u' + i, 'r' + i) })), ...Array.from({ length: 8 }, (_, i) => ({ target: 'Altro ' + i, history: par('a', 'b') }))]; }, 9,
      c => !!c.t.austria && c.t.austria.history[0].content === 'u0' && c.voci.length === 9],
    ['due colloqui con lo stesso nome scritto in modo diverso', g => { g.threads = [{ target: 'Belgio', history: par('uno', 'due') }, { target: ' BELGIO! ', history: par('tre', 'quattro') }]; }, 1,
      c => c.voci[0].history[0].content === 'uno'],
    ['tre colloqui con nomi diversi dello stesso Stato', g => { g.threads = [{ target: 'Austria', history: par('uno', 'due') }, { target: 'Cancelliere austriaco', history: par('tre', 'quattro') }, { target: ' aut ', history: par('cinque', 'sei') }]; }, 1,
      c => uguali(Object.keys(c.t), ['austria']) && c.voci[0].target === 'Austria' && c.voci[0].history[0].content === 'uno'],
    ['un colloquio da parte con un altro nome dello Stato del colloquio aperto', g => { g.diplo.target = 'Cancelliere austriaco'; g.threads = [{ target: 'Austria', history: par('uno', 'due') }]; }, 0,
      c => c.d.target === 'Cancelliere austriaco'],
    ['colloquio da parte legato a un messaggio, con il codice dello Stato al posto del nome', g => { g.threads = [{ target: 'PAK', history: par('a', 'b'), msgId: 'm1', intro: 'una introduzione', news: 'una novità', noVerdict: true }]; }, 1,
      c => c.voci[0].target === 'PAK' && c.voci[0].msgId === 'm1' && c.voci[0].intro === 'una introduzione' && c.voci[0].news === 'una novità' && c.voci[0].noVerdict === true && !!c.t.pakistan],
    ['colloquio aperto legato a un messaggio, con un nome diverso dello stesso Stato', g => { g.diplo = { target: 'Governo pakistano', history: par('a', 'b'), bubbles: [], msgId: 'm1', intro: 'una introduzione', news: '', seen: 0, when: 'oggi', noVerdict: false }; }, 2,
      c => c.d.msgId === 'm1' && c.d.intro === 'una introduzione' && c.t.pakistan === undefined],
    ['storia che non alterna', g => { g.threads = [{ target: 'Belgio', history: [{ role: 'assistant', content: 'x' }, { role: 'user', content: 'a' }, { role: 'user', content: 'b' }, { role: 'assistant', content: 'c' }, { role: 'assistant', content: 'd' }] }]; }, 1,
      c => uguali(testi(c.voci[0]), ['a', 'c'])],
    ['storia con voci sbagliate', g => { g.threads = [{ target: 'Belgio', history: [{ role: 'system', content: 'x' }, { role: 'user', content: 5 }, null, 'a', { role: 'user', content: 'ok' }, { role: 'assistant', content: 'ok2' }] }]; }, 1,
      c => uguali(testi(c.voci[0]), ['ok', 'ok2'])],
    ['storia senza risposta in fondo', g => { g.threads = [{ target: 'Belgio', history: [{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }, { role: 'user', content: 'c' }] }]; }, 1,
      c => uguali(testi(c.voci[0]), ['a', 'b'])],
    ['storia con una sola domanda senza risposta', g => { g.threads = [{ target: 'Belgio', history: [{ role: 'user', content: 'a' }] }]; }, 0],
    ['storia enorme', g => { g.threads = [{ target: 'Belgio', history: Array.from({ length: 400 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: lungo + i })) }]; }, 1,
      c => { const h = c.voci[0].history; return h.length === 20 && h[0].content === lungo + '0' && h[1].content === NOTA_SALVATA && h[2].content === 'z'.repeat(1500) && h[19].content === 'z'.repeat(1500); }],
    ['messaggi lunghi uno in più del limite', g => { g.threads = [{ target: 'Belgio', history: [{ role: 'user', content: 'a'.repeat(12001) }, { role: 'assistant', content: 'b'.repeat(1501) }, { role: 'user', content: 'c'.repeat(1500) }, { role: 'assistant', content: 'd'.repeat(1499) }] }]; }, 1,
      c => uguali(c.voci[0].history.map(m => m.content.length), [12000, 1500, 1500, 1499])],
    ['bolle sbagliate (le sbagliate sono le ultime)', g => {
      g.threads = [{ target: 'Belgio', history: par('a', 'b'), bubbles: [...Array.from({ length: 300 }, (_, i) => ({ w: 'o', t: 'q' + i })), null, 5, 'x', [], { w: 'o', t: 7 }, { w: 's' }, { w: 'o', t: '   ' },
        { w: 'x', t: 'sette' }, { w: 'U', t: 'maiuscola' }, { w: null, t: 'nullo' }, { w: 'u', t: lungo }] }];
    }, 1,
      c => { const b = c.voci[0].bubbles; return b.length === 30 && uguali(b.slice(-4).map(x => [x.w, x.t.length]), [['o', 5], ['o', 9], ['o', 5], ['u', 1500]]) && b[b.length - 5].t === 'q299' && b[0].t === 'q274'; }],
    ['legame a un messaggio di un altro mittente', g => { g.threads = [{ target: 'Francia', history: par('a', 'b'), msgId: 'm1', intro: 'una introduzione', news: 'una novità', noVerdict: true }]; }, 1,
      c => c.voci[0].msgId === '' && c.voci[0].intro === '' && c.voci[0].news === '' && c.voci[0].noVerdict === false],
    ['legame a un messaggio che non c\'è', g => { g.threads = [{ target: 'Francia', history: par('a', 'b'), msgId: 'm99', intro: 'x', news: 'y', noVerdict: true }]; }, 1,
      c => c.voci[0].msgId === '' && c.voci[0].intro === '' && c.voci[0].news === '' && c.voci[0].noVerdict === false],
    ['legami scritti male', g => { g.threads = ['M2', ' m2', 'm2 ', 'm-2', 'm2;', 'mm2', 5, ['m2'], { x: 'm2' }, null].map((id, i) => ({ target: 'Paese ' + i, history: par('a', 'b'), msgId: id, intro: 'x', news: 'y', noVerdict: true })); }, 10,
      c => c.voci.every(x => x.msgId === '' && x.intro === '' && x.news === '' && x.noVerdict === false)],
    ['colloquio da parte legato bene, con valori fuori misura', g => { g.threads = [{ target: 'Francia', history: par('a', 'b'), msgId: 'm2', intro: lungo, news: lungo, noVerdict: 'sì', seen: -3, when: lungo }]; }, 1,
      c => { const x = c.voci[0]; return x.msgId === 'm2' && x.intro.length === 700 && x.news.length === 700 && x.noVerdict === false && x.when.length === 24 && x.seen === c.s.turn; }],
    ['colloquio da parte legato bene, con valori ai limiti', g => { g.threads = [{ target: 'Francia', history: par('a', 'b'), msgId: 'm2', intro: 'i'.repeat(700), news: 'n'.repeat(700), noVerdict: true, seen: 1000000, when: 'w'.repeat(24) }]; }, 1,
      c => { const x = c.voci[0]; return x.msgId === 'm2' && x.intro.length === 700 && x.news.length === 700 && x.noVerdict === true && x.when.length === 24 && x.seen === 1000000; }],
    ['colloqui da parte con il turno e la data oltre i limiti', g => {
      g.threads = [{ target: 'Belgio', history: par('a', 'b'), seen: 1000001, when: 'w'.repeat(25) }, { target: 'Cile', history: par('a', 'b'), seen: 0, when: 'x'.repeat(23) }, { target: 'Cuba', history: par('a', 'b'), seen: 1.5, when: { x: 1 } },
        { target: 'Iran', history: par('a', 'b'), seen: '3', when: 7 }, { target: 'Peru', history: par('a', 'b'), seen: null }];
    }, 5,
      c => c.t.belgio.seen === c.s.turn && c.t.belgio.when.length === 24 && c.t.cile.seen === 0 && c.t.cile.when.length === 23 && c.t.cuba.seen === c.s.turn && c.t.cuba.when === ''
        && c.t.iran.seen === c.s.turn && c.t.iran.when === '' && c.t.peru.seen === c.s.turn && c.t.peru.when === ''],
    ['colloquio aperto con nome e storia sbagliati', g => { g.diplo = { target: '<script>window.__xss=2</script>' + lungo, history: 'no', bubbles: 'no', msgId: 5, intro: {}, news: [], seen: 'x', when: 1, noVerdict: 'sì' }; }, 3,
      c => c.d.target.length === 60 && c.d.history.length === 0 && c.d.bubbles.length === 0 && c.d.msgId === '' && c.d.intro === '' && c.d.news === '' && c.d.when === '' && c.d.noVerdict === false],
    ['colloquio aperto legato bene, con valori fuori misura', g => { g.diplo = { target: 'Francia', history: par('a', 'b'), bubbles: [], msgId: 'm2', intro: lungo, news: lungo, seen: 'x', when: lungo, noVerdict: 'sì' }; }, 2,
      c => c.d.msgId === 'm2' && c.d.intro.length === 700 && c.d.news.length === 700 && c.d.noVerdict === false && c.d.when.length === 24 && c.d.seen === c.s.turn && c.t.francia === undefined],
    ['colloquio aperto nullo', g => { g.diplo = null; }, 3, c => c.d.target === '' && c.d.history.length === 0],
    ['messaggio con «auto» in un modo strano', g => { g.inbox[0].auto = 'sì'; g.inbox[1].auto = true; g.inbox[1].decision = ''; g.inbox[2].auto = 1; }, 3,
      c => c.s.inbox.length === 3 && c.s.inbox.every(m => !m.auto) && c.s.inbox[0].decision === 'accept' && c.s.inbox[1].decision === '']
  ];
  for (const [nome, f, attesi, extra] of CATTIVI) {
    await restart(PL);
    const prima = errors.length;
    const risultato = await ev(d => { try { return window.__t.applySave(d) === true ? 'ok' : 'rifiutato'; } catch (e) { return 'errore: ' + e.message; } }, brutto(f));
    await tabDiplo();
    const t = await threads(), d = await diplo(), s = await stato(), voci = Object.values(t), nomi = voci.map(x => x.target);
    const chiaviOk = await ev(() => Object.entries(window.__t.getState().threads).every(([k, x]) => k === window.__t.threadKey(x.target)));
    check(`salvataggio manomesso («${nome}»): si carica senza errori e restano ${attesi} colloqui da parte, tutti in ordine (storie alternate e corte, bolle, testi, turno, legame), ognuno sotto il proprio nome`,
      risultato === 'ok' && errors.length === prima && voci.length === attesi && voci.every(valido) && valido(d) && chiaviOk, { risultato, voci: voci.length, attesi, nonValidi: voci.filter(x => !valido(x)).map(x => x.target), d: valido(d) });
    const vista = await ev(() => ({ nomi: [...document.querySelectorAll('#diploThreads .thread-name')].map(n => n.textContent), elementi: document.querySelectorAll('#diploThreads img, #diploThreads script, #diploThreads b, #diploLog img, #diploLog script, #diploLog b').length,
      xss: typeof window.__xss, vuote: [...document.querySelectorAll('#diploLog .bubble')].filter(b => !b.textContent.trim()).length }));
    check(`salvataggio manomesso («${nome}»): l'elenco mostra i nomi tali e quali, solo come testo (nessun elemento creato, nessuno script partito), e nessuna bolla è vuota`,
      vista.elementi === 0 && vista.xss === 'undefined' && vista.vuote === 0 && uguali(vista.nomi.slice().sort(), nomi.slice().sort()), vista);
    const legamiOk = await ev(() => {
      const S = window.__t.getState(), key = window.__t.threadKey;
      return [S.diplo, ...Object.values(S.threads)].every(x => x.msgId ? S.inbox.some(m => m.id === x.msgId && key(window.__t.countries[m.from].name) === key(x.target)) : x.intro === '' && x.news === '' && x.noVerdict === false);
    });
    check(`salvataggio manomesso («${nome}»): un colloquio è legato solo a un messaggio che c'è e che è scritto dal suo interlocutore; senza legame non ha né introduzione né novità né avviso`, legamiOk, [d, voci.map(x => [x.target, x.msgId, x.intro.length, x.news.length, x.noVerdict])]);
    if (extra) check(`salvataggio manomesso («${nome}»): il risultato è proprio quello previsto`, extra({ s, d, t, voci }) === true, { d, voci });
  }
  const DOPPI = [{ target: 'Belgio', history: par('uno', 'due') }, { target: ' BELGIO! ', history: par('tre', 'quattro') }];
  await restart(PL);
  await carica(brutto(g => { g.diplo.target = 'Svizzera'; g.threads = DOPPI; }));
  check('due colloqui da parte con lo stesso nome scritto in modo diverso diventano uno solo: vale il primo del salvataggio (il più recente)', uguali(Object.keys(await threads()), ['belgio']) && (await threads()).belgio.history[0].content === 'uno', await threads());
  await restart(PL);
  await carica(brutto(g => { g.diplo.target = ' belgio '; g.threads = DOPPI; }));
  check('un colloquio da parte con lo stesso interlocutore del colloquio aperto non si tiene: vale quello aperto', Object.keys(await threads()).length === 0 && (await diplo()).target === 'belgio', [await threads(), (await diplo()).target]);
  const lunghezze = await ev(() => {
    const f = h => window.__t.settledHistory(h).map(m => m.content.length);
    return { alLimite: f([{ role: 'user', content: 'a'.repeat(12000) }, { role: 'assistant', content: 'b'.repeat(1500) }, { role: 'user', content: 'c'.repeat(1500) }, { role: 'assistant', content: 'd' }]),
      oltre: f([{ role: 'user', content: 'a'.repeat(12001) }, { role: 'assistant', content: 'b'.repeat(1501) }, { role: 'user', content: 'c'.repeat(1501) }, { role: 'assistant', content: 'd'.repeat(1501) }]) };
  });
  check('le lunghezze dei messaggi di un colloquio: il primo fino a 12000 lettere, gli altri fino a 1500; oltre si taglia a quei limiti', uguali(lunghezze.alLimite, [12000, 1500, 1500, 1]) && uguali(lunghezze.oltre, [12000, 1500, 1500, 1500]), lunghezze);

  // =============================================================== 10. una partita libera: nessun messaggio, ma i colloqui si ritrovano
  console.log('— partita libera');
  await restartLibera('Impero Romano', '400 d.C.');
  await tabDiplo();
  await apri('il Presidente'); await dici('Salve.\nESITO: ACCETTATO', 'Buongiorno');
  check('in una partita libera non c\'è nota né riga di stato e una riga d\'esito scritta lo stesso si toglie dalla bolla', uguali(await bolle(), ['Buongiorno', 'Salve.']) && !(await esitoVisibile()) && !JSON.stringify(await ultimo()).includes('Nota del gioco') && !JSON.stringify(await ultimo()).includes('ESITO'));
  await cambia();
  check('anche in una partita libera il colloquio si mette da parte e compare nell\'elenco', uguali(await elenco(), ['il Presidente']));
  await page.fill('#diploTarget', 'IL PRESIDENTE'); await page.click('#diploStartBtn');
  check('e si ritrova scrivendo di nuovo il nome (maiuscole e spazi non contano)', uguali((await bolle()).slice(0, 2), ['Buongiorno', 'Salve.']));
  await dici('Ancora.', 'Di nuovo');
  check('in una partita libera la nazione rilegge ciò che vi siete detti: tre messaggi, il primo con il contesto', (await ultimo()).length === 3 && (await ultimo())[1].content === 'Salve.\nESITO: ACCETTATO' && (await ultimo())[2].content === 'Di nuovo');
  await cambia();
  await apri('Francia'); await dici('Bonjour.', 'Salve'); await cambia();
  await page.fill('#diploTarget', 'FRA');
  check('anche in una partita libera il nome di uno Stato e il suo codice sono lo stesso interlocutore', (await ev(() => document.getElementById('diploStartBtn').textContent)) === 'Riprendi colloquio' && uguali(await elenco(), ['Francia', 'il Presidente']), await elenco());

  // =============================================================== 11. aspetto: stretto, due temi, colori forzati, nomi per i lettori di schermo
  console.log('— aspetto: 360 pixel, temi, contrasto, nomi accessibili');
  await restart(PL); await turn({ messaggi: M3 });
  await tabDiplo();
  const NOME_LUNGO = 'n'.repeat(60), PAROLA_LUNGA = 'p'.repeat(200);
  await apri(NOME_LUNGO); await dici(PAROLA_LUNGA, PAROLA_LUNGA); await cambia();
  await apri('Svizzera'); await dici('Salve.', 'Ciao'); await cambia();
  await tabAzioni(); await clicca('m1', 'reply'); await dici('Bene.\nESITO: ACCETTATO', 'Accetto');
  await page.setViewportSize({ width: 360, height: 800 });
  const larg = await ev(() => { const de = document.documentElement, ok = id => { const e = document.getElementById(id); return e.scrollWidth <= e.clientWidth + 1; }; return { pagina: de.scrollWidth <= de.clientWidth, log: ok('diploLog'), esito: ok('diploOutcome'), chat: ok('diploChat') }; });
  check('a 360 pixel con una parola di 200 lettere senza spazi nelle bolle e nella riga di stato non si allarga niente', larg.pagina && larg.log && larg.esito && larg.chat, larg);
  await cambia();
  const larg2 = await ev(() => { const de = document.documentElement, e = document.getElementById('diploThreads'); return { pagina: de.scrollWidth <= de.clientWidth, elenco: e.scrollWidth <= e.clientWidth + 1, voci: [...e.children].every(li => li.scrollWidth <= li.clientWidth + 1) }; });
  check('a 360 pixel l\'elenco dei colloqui con un nome di 60 lettere e un\'ultima battuta di 200 va a capo: né la pagina né l\'elenco si allargano', larg2.pagina && larg2.elenco && larg2.voci, larg2);
  const bersagli = await ev(() => [...document.querySelectorAll('#diploThreads button')].map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
  check('i pulsanti «Riprendi» ed «Elimina» sono abbastanza grandi da toccare (almeno 24 × 24 pixel) anche a 360 pixel', bersagli.length === 6 && bersagli.every(([w, h]) => w >= 24 && h >= 24), bersagli);
  await page.setViewportSize({ width: 640, height: 1100 });
  await riprendi('Svizzera'); await tabAzioni(); await clicca('m1', 'reply'); await tabDiplo();
  const contrasti = () => ev(() => {
    const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
    const lum = ({ r, g, b }) => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fondo = n => { for (let e = n; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0.99) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
    const rap = n => { const t = parse(getComputedStyle(n).color), s = fondo(n), a = lum(t), b = lum(s); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100; };
    const out = {};
    for (const s of ['#diploOutcome', '#diploKeepNote', '.bubble-note']) { const n = document.querySelector(s); out[s] = n && n.offsetParent !== null ? rap(n) : null; }
    return out;
  });
  const conSetup = () => ev(() => { document.getElementById('diploResetBtn').click(); });
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme });
    const cr = await contrasti();
    const bassi = Object.entries(cr).filter(([, v]) => v === null || v < 4.5);
    check('contrasto della riga di stato, della nota sotto il nome e delle note del gioco nella chat, nel tema ' + (scheme === 'light' ? 'chiaro' : 'scuro') + ': almeno 4,5 a 1', bassi.length === 0, cr);
  }
  await conSetup();
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme });
    const cr = await ev(() => {
      const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
      const lum = ({ r, g, b }) => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const fondo = n => { for (let e = n; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.a > 0.99) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
      const rap = n => { const a = lum(parse(getComputedStyle(n).color)), b = lum(fondo(n)); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100; };
      const out = {};
      for (const s of ['#diploThreadsTitle', '.thread-name', '.thread-last', '.thread-actions button', '#diploThreadsNote']) { const n = document.querySelector(s); out[s] = n && n.offsetParent !== null ? rap(n) : null; }
      return out;
    });
    const bassi = Object.entries(cr).filter(([, v]) => v === null || v < 4.5);
    check('contrasto dell\'elenco dei colloqui precedenti nel tema ' + (scheme === 'light' ? 'chiaro' : 'scuro') + ': almeno 4,5 a 1', bassi.length === 0, cr);
  }
  await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' });
  const forzati = await ev(() => {
    const b = document.querySelector('#diploThreads button'), n = document.querySelector('#diploThreads .thread-item');
    const visto = c => c.borderTopStyle !== 'none' && parseFloat(c.borderTopWidth) > 0 && c.borderBottomStyle !== 'none' && parseFloat(c.borderBottomWidth) > 0;      // uno stile «solid» con spessore 0 non si vede
    return { bordoPulsante: visto(getComputedStyle(b)), bordoVoce: visto(getComputedStyle(n)) };
  });
  check('con i colori forzati i pulsanti e le voci dell\'elenco hanno un bordo che si vede', forzati.bordoPulsante && forzati.bordoVoce, forzati);
  await page.emulateMedia({ colorScheme: 'light', forcedColors: 'none' });
  const nomi = await ev(() => ({ lista: document.getElementById('diploThreads').tagName, voci: [...document.querySelectorAll('#diploThreads > li')].length, titolo: document.getElementById('diploThreadsTitle').tagName, box: document.getElementById('diploThreadsBox').getAttribute('aria-labelledby'),
    nomiTasti: [...document.querySelectorAll('#diploThreads button')].map(b => b.getAttribute('aria-label')), tipi: [...document.querySelectorAll('#diploThreads button')].map(b => b.type) }));
  check('la riga di stato sotto la chat è un semplice paragrafo: non si annuncia da sola (lo fanno già le note del gioco nella chat)', await ev(() => { const n = document.getElementById('diploOutcome'); return n.tagName === 'P' && !n.hasAttribute('role') && !n.hasAttribute('aria-live') && !n.hasAttribute('aria-atomic'); }));
  check('l\'elenco è una vera lista con un titolo, ogni tasto ha un nome che dice quale colloquio (nessun «Riprendi» uguale a un altro) e sono tasti normali',
    nomi.lista === 'UL' && nomi.voci === 3 && nomi.titolo === 'H3' && nomi.box === 'diploThreadsTitle' && new Set(nomi.nomiTasti).size === nomi.nomiTasti.length && nomi.nomiTasti.every(x => /^(Riprendi|Elimina) il colloquio con /.test(x)) && nomi.tipi.every(t => t === 'button'), nomi);

  check('nessun errore della pagina in tutta la prova', errors.length === 0, errors);
  await browser.close();
  process.exit(summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
