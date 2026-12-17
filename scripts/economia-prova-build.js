#!/usr/bin/env node
// Prova «Economia, 1862 (prova)» come la userebbe una persona: il FILE della pagina (o della build separata), aperto da file://,
// senza Claude e senza i ganci di prova delle altre prove, con la modalità manuale (la risposta della storia la scrive la prova).
// Due partite identiche fino al mese 2, poi una accetta e l'altra rifiuta lo stesso accordo; sei mesi dopo si confrontano
// riquadro e tabella «Dettagli» con i numeri che calcola il motore economico (src/economia/motore.js) per le stesse scelte.
//
//   node scripts/economia-prova-build.js [file.html]      (senza argomenti: src/storia-alternativa-prototipo.html)
//
// Serve Playwright (vedi tests/browser/README.md). Le risposte della storia sono SIMULATE: nessun modello, nessuna rete.
// Esce con errore se un controllo non passa.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('Serve Playwright: vedi tests/browser/README.md'); process.exit(2); }

const ROOT = path.join(__dirname, '..');
const FILE = path.resolve(process.argv[2] || path.join(ROOT, 'src', 'storia-alternativa-prototipo.html'));
const ECO = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src', 'economia', 'motore.js'), 'utf8') + '\n;ECO');
const RIS = ['grano', 'carbone', 'ferro'];
const mesi = (e, n) => ECO.advance(e, 4 * n).e;
const intestazione = e => `Mese ${e.m} · attività industriale civile ${Math.round(e.activity)}% · tesoro ${ECO.fmt(e.treasury)} scudi · razionamento: ${ECO.summary(e).ration}`;

// Quello che il motore calcola per le stesse scelte: fino al mese 2, poi accordo accettato o rifiutato, poi sei mesi.
const atteso = scelta => {
  let e = mesi(ECO.create('ottocento'), 2);
  e = (scelta === 'accetta' ? ECO.confirm(e, 'marenna-carbone') : ECO.refuse(e, 'marenna-carbone')).e;
  return mesi(e, 6);
};

let problemi = 0;
const verifica = (ok, testo, dettaglio) => { console.log(`  ${ok ? 'ok ' : 'NO '} ${testo}`); if (!ok) { problemi++; if (dettaglio !== undefined) console.log('       →', typeof dettaglio === 'string' ? dettaglio : JSON.stringify(dettaglio)); } };

async function partita(browser, scelta) {
  const ctx = await browser.newContext({ viewport: { width: 700, height: 1100 } });
  const page = await ctx.newPage();
  const errori = [];
  page.on('pageerror', e => errori.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errori.push(m.text()); });
  await page.goto('file://' + FILE);
  await page.waitForSelector('.preset-btn');
  const fuori = await page.evaluate(() => ({ claude: typeof window.claude, ganci: typeof window.__t }));
  const testa = () => page.evaluate(() => document.getElementById('ecoHead').textContent);
  const turno = async salto => {                                  // «Avanza» in modalità manuale: la prova scrive la risposta della storia
    await page.selectOption('#jump', salto);
    await page.click('#advanceBtn');
    await page.waitForFunction(() => document.getElementById('manualDialog').open);
    const richiesta = await page.evaluate(() => document.getElementById('manualPrompt').value);
    await page.fill('#manualAnswer', JSON.stringify({ evento_titolo: 'Il tempo passa', narrativa: 'Risposta scritta a mano per la prova.', riepilogo_mondo: 'Riepilogo.', nuovo_anno: '1862', stabilita: 50, economia: 50, esercito: 50, prestigio: 50 }));
    await page.click('#manualApply');
    await page.waitForFunction(() => !document.getElementById('manualDialog').open);
    await page.waitForFunction(() => !document.getElementById('advanceBtn').disabled);
    await page.waitForTimeout(300);                              // il tempo di applicare il turno e ridisegnare il riquadro
    return richiesta;
  };
  await page.click('.preset-btn:has-text("Economia, 1862")');
  await page.click('#startBtn');
  await page.waitForSelector('#ecoPanel:not(.hidden)');
  const inizio = await testa();
  const r1 = await turno('1 mese');
  await turno('1 mese');
  const mese2 = { testa: await testa(), righe: await page.evaluate(() => ['ecoMissing', 'ecoHolds', 'ecoWhy'].map(i => document.getElementById(i).textContent)) };
  await page.evaluate(() => { document.getElementById('ecoNeg').open = true; });
  await page.click(`button[data-eco="${scelta === 'accetta' ? 'confirm' : 'refuse'}"][data-id="marenna-carbone"]`);
  await turno('6 mesi');
  await page.evaluate(() => { document.getElementById('ecoDet').open = true; });
  const finale = await page.evaluate(() => ({
    testa: document.getElementById('ecoHead').textContent,
    scorte: [...document.querySelectorAll('#ecoDetBody table tbody tr')].map(tr => [...tr.querySelectorAll('th,td')].slice(0, 2).map(c => c.textContent)),
    cronaca: [...document.querySelectorAll('#log .entry-eco')].map(n => n.innerText).slice(-1)[0] || '',
    miniera: !!document.querySelector('button[data-eco="invest"]:not([disabled])'),
  }));
  await ctx.close();
  return { fuori, inizio, r1, mese2, finale, errori };
}

(async () => {
  console.log(`File provato: ${FILE}`);
  console.log('Modalità manuale, file aperto da file://, risposte della storia SIMULATE (nessun modello). Valori di prova, illustrativi e non storici.\n');
  const browser = await chromium.launch();
  const R = {};
  for (const scelta of ['accetta', 'rifiuta']) R[scelta] = await partita(browser, scelta);
  await browser.close();
  const A = R.accetta, N = R.rifiuta;

  console.log('Il file si apre e funziona da solo:');
  verifica(A.fuori.claude === 'undefined' && A.fuori.ganci === 'undefined', 'nessun collegamento a Claude e nessun gancio di prova: è il file grezzo');
  verifica(A.inizio === intestazione(ECO.create('ottocento')), 'la partenza è «Mese 0 · … tesoro 400 scudi …»', A.inizio);
  verifica(/Economia di prova \(la calcola il gioco/.test(A.r1) && /tu NON cambi questi numeri/.test(A.r1), 'il testo da copiare nell\'assistente porta i numeri del gioco e la regola «tu NON cambi questi numeri»');

  console.log('\nMese 2, uguale nelle due partite (il Ducato di Brenna smette di fornire carbone):');
  const e2 = mesi(ECO.create('ottocento'), 2);
  verifica(A.mese2.testa === intestazione(e2) && N.mese2.testa === A.mese2.testa, 'riquadro uguale alla prova del motore', A.mese2.testa);
  for (const r of A.mese2.righe) console.log('       ' + r);
  verifica(JSON.stringify(A.mese2.righe) === JSON.stringify(N.mese2.righe) && /^Manca: carbone/.test(A.mese2.righe[0]), 'le tre righe dicono che cosa manca e perché, e sono uguali nelle due partite');

  console.log('\nSei mesi dopo, stesso punto di partenza, stessa risposta della storia, una scelta diversa:');
  const righe = [['scelta', 'riquadro', 'grano', 'carbone', 'ferro']];
  for (const [nome, X] of [['accetta', A], ['rifiuta', N]]) {
    const e = atteso(nome);
    const scorte = Object.fromEntries(X.finale.scorte.map(([r, v]) => [r.toLowerCase(), v]));
    righe.push([nome, X.finale.testa, scorte.grano, scorte.carbone, scorte.ferro]);
    verifica(X.finale.testa === intestazione(e), `«${nome}»: il riquadro è quello del motore (mese ${e.m}, attività ${Math.round(e.activity)}%, tesoro ${ECO.fmt(e.treasury)})`, X.finale.testa);
    verifica(RIS.every(r => scorte[r] === ECO.fmt(e.stock[r])), `«${nome}»: le scorte in «Dettagli» sono quelle del motore (grano ${ECO.fmt(e.stock.grano)}, carbone ${ECO.fmt(e.stock.carbone)}, ferro ${ECO.fmt(e.stock.ferro)})`, scorte);
    verifica(X.errori.length === 0, `«${nome}»: nessun errore nella pagina`, X.errori);
  }
  for (const r of righe) console.log('       ' + r.map((c, i) => (i === 1 ? String(c).padEnd(92) : String(c).padEnd(9))).join(''));
  verifica(A.finale.testa !== N.finale.testa, 'le due scelte portano a punti diversi (attività industriale e tesoro non sono gli stessi)');
  verifica(/comincia l'accordo con la Repubblica di Marenna/.test(A.finale.cronaca) && !/Repubblica di Marenna/.test(N.finale.cronaca), 'la cronaca racconta l\'accordo solo nella partita che lo ha accettato');
  verifica(A.finale.miniera !== N.finale.miniera, 'e cambia ciò che si può fare: la miniera (300 scudi) si può avviare solo se il tesoro lo permette', { accetta: A.finale.miniera, rifiuta: N.finale.miniera });

  console.log(problemi ? `\n${problemi} controlli NON passati.` : '\nTutti i controlli passati.');
  process.exit(problemi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
