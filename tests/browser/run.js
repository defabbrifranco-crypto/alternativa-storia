// Esegue le prove del browser una dopo l'altra e ne riassume l'esito.
//   node tests/browser/run.js            tutte, tranne le prestazioni
//   node tests/browser/run.js --perf     comprese le prestazioni (le soglie dipendono dalla macchina)
//   PAGE=percorso/pagina.html node tests/browser/run.js    prova un altro file
// Serve Playwright (vedi README.md in questa cartella).
const { spawnSync } = require('child_process');
const path = require('path');

const SUITES = [
  ['t27_province_1960.js', 'Province Africa/Oceania: hit-test, schede, partita e trasferimento'],
  ['t26_expansion.js', 'Africa/Oceania: navigazione, schede, partita, salvataggio isolato'],
  ['t28_sudamerica.js', 'Sud America: pulsante «SA», province, schede, partita e salvataggio, anche su schermo stretto'],
  ['t29_centroamerica.js', 'Centro America e Caraibi: pulsante «CA», province, schede, partita e salvataggio, anche su schermo stretto'],
  ['t30_nordamerica.js', 'Nord America: pulsante «NA», Hawaii negli Stati Uniti, Groenlandia, schede, partita e salvataggio, anche su schermo stretto'],
  ['t1_basic.js', 'Caricamento, mappa e province'],
  ['t2_panel.js', 'Pannello della nazione e scheda della provincia'],
  ['t3_game.js', 'Partita, turni e contesto inviato all\'AI (risposte simulate)'],
  ['t4_save.js', 'Salvataggio, caricamento e migrazione'],
  ['t5_touch.js', 'Telefono: tocco, pizzico, trascinamento'],
  ['t7_search.js', 'Ricerca di province e nazioni'],
  ['t8_labels.js', 'Etichette sulla mappa'],
  ['t10_markers.js', 'Segnaposto'],
  ['t11_engine.js', 'Motore: sovranità e controllo, sessioni, validazione dei salvataggi'],
  ['t12_providers.js', 'Fuori da Claude: salvataggi nel browser, esporta/importa, modalità manuale'],
  ['t13_editor.js', 'Modalità Gioco / Editor scenario, legenda di proprietà e controllo, scenario come file'],
  ['t14_a11y.js', 'Accessibilità: punti di riferimento, tastiera sulla mappa, elenco dei territori, contrasto, movimento ridotto'],
  ['t15_turni.js', 'Turni: azioni in attesa («Invia»), «Avanza», mosse delle altre nazioni, errori, salvataggio'],
  ['t16_popolazione.js', 'Popolazione 1960: dati letti dal file, scheda con fonte, perimetro, verifica e avvertenze, guasti messi apposta'],
  ['t17_stati.js', 'Stati: dati letti dal file, capitale e alleanza «non verificata» nella scheda e nella legenda, guasti messi apposta'],
  ['t18_relazioni.js', 'Relazioni fra gli Stati: valori di partenza, pannello e scheda, risposte del motore, territori, ritorno lento, salvataggio, guasti messi apposta'],
  ['t19_messaggi.js', 'Messaggi in arrivo dalle altre nazioni: peso, risposte (accetta, rifiuta, colloquio, ignora), effetto sulle relazioni, colloqui, salvataggio, guasti messi apposta'],
  ['t20_contatti.js', 'Contatti fra altre nazioni: tipo, esito e peso, effetto sulle relazioni, ordine degli effetti nel turno, cronaca, salvataggio, richiesta al motore, guasti messi apposta'],
  ['t21_memoria.js', 'Quaderno delle nazioni: ricordi scritti dalla pagina e dal motore, richiesta al motore, colloqui, Consigliere, salvataggio, pannello e aspetto, guasti messi apposta'],
  ['t22_trattative.js', 'Colloqui che si concludono da soli e cronologia per interlocutore: riga d\'esito, riga e parole che si contraddicono, nota a ogni battuta, accetto/rifiuto/trattativa, effetti all\'«Avanza», elenco dei colloqui, limiti, salvataggi manomessi, aspetto'],
  ['t23_salvataggio.js', 'Salvataggio: scritture una alla volta, «Partita salvata.» solo a scrittura avvenuta, errori e nuovo tentativo con lo stato più recente'],
  ['t24_trattative_aperte.js', 'Trattative aperte su più turni, scadenze e proposte del giocatore: settimane e scadenza scritta dalla nazione, messaggio in colloquio che resta aperto, scadenza, decisioni a mano e del colloquio, tetto di tre, proposte (scatola, esiti, ritiro, risposta che manca), richiesta al motore, cronaca, quaderno, avvisi, salvataggio anche manomesso, accessibilità'],
  ['t25_affidabilita.js', 'Affidabilità (versione 41): scadenze scritte dalla nazione (decimali, durate composte, numeri in lettere, casi ambigui non applicati), scadenza senza la riga d\'esito, esiti che contraddicono le parole (e quelli che non le contraddicono), tetto di due anni anche dopo salvataggio e ricarica, effetti sulle relazioni una volta sola, dimensione della richiesta al motore nel caso peggiore, 30 salvataggi delle versioni 29–40 su copie'],
  ['t26_economia.js', 'Economia, 1862 (prova, sperimentale): riquadro corto e «Dettagli», mesi calcolati dal gioco (il motore storico non scrive i numeri), accordo accettato o rifiutato dallo stesso salvataggio, razionamento e investimento, salto di sei mesi contro mesi singoli, ricarica a metà, salvataggio manomesso e della versione 40, modulo spento senza effetti, aspetto']
];
if (process.argv.includes('--perf')) SUITES.push(['t6_perf.js', 'Prestazioni (soglie dipendenti dalla macchina)']);

let totalPass = 0;
let totalFail = 0;
let broken = 0;

for (const [file, label] of SUITES) {
  const r = spawnSync(process.execPath, [path.join(__dirname, file)], {
    encoding: 'utf8',
    env: process.env,
    maxBuffer: 64 * 1024 * 1024,
    timeout: 5 * 60 * 1000,
  });
  const out = (r.stdout || '') + (r.stderr || '');
  const m = out.match(/(\d+) passed, (\d+) failed/);
  if (!m) {
    broken++;
    console.log(`ROTTA  ${file}  ${label}`);
    console.log(out.split('\n').slice(-12).join('\n'));
    continue;
  }
  const pass = Number(m[1]);
  const fail = Number(m[2]);
  totalPass += pass;
  totalFail += fail;
  console.log(`${fail ? 'FALLITA' : 'ok     '} ${file}  ${label}  (${pass} controlli${fail ? `, ${fail} falliti` : ''})`);
  if (fail) console.log(out.split('\n').filter(l => /FAIL/.test(l)).join('\n'));
}

console.log(`\nTotale: ${totalPass} controlli superati, ${totalFail} falliti${broken ? `, ${broken} prove non completate` : ''}`);
process.exit(totalFail || broken ? 1 : 0);
