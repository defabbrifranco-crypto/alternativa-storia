// Genera tests/fixtures/salvataggi-versioni-precedenti.json: salvataggi scritti dalle pagine VECCHIE (versioni 29–40), non fatti a mano.
// Ogni pagina vecchia si prende dalla storia di git (git show <commit>:src/storia-alternativa-prototipo.html), si apre in Chromium con un
// finto «window.claude» (database in memoria, risposte del motore simulate) e si gioca la stessa breve partita: avvio, un turno con messaggi,
// contatti, relazioni e note di memoria, una risposta a un messaggio, un colloquio con la Francia, un secondo turno. Dopo ogni passo si
// conserva il salvataggio che quella versione scrive (buildSavePayload). Le pagine vecchie non si toccano: lo script lavora su copie temporanee.
//
//   node tests/fixtures/genera-salvataggi-vecchi.js          riscrive il file (serve la storia completa di git e Playwright)
//
// Non serve per far girare le prove: t25 legge il file già pronto. Serve a chi vuole rifare i salvataggi o provarne altri.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const PAGINA = 'src/storia-alternativa-prototipo.html';
const VERSIONI = [[29, '300f260'], [30, 'dc14877'], [32, 'b981b41'], [33, '64f236c'], [34, '0a4a196'], [35, 'e8d0c04'], [36, '6848bd4'], [37, '3055a53'], [38, '0cecf7d'], [39, '65ab7a6'], [40, 'e2e1601']];
const TENUTI = ['s1_turno1', 's3_colloquio', 's4_turno2'];                 // i passi che finiscono nel file (gli altri servono solo per arrivarci)
const USCITA = path.join(__dirname, 'salvataggi-versioni-precedenti.json');
const RADICE = path.join(__dirname, '..', '..');

const TURNO = (extra = {}) => Object.assign({ evento_titolo: 'Tensioni in Europa', narrativa: 'Il mese passa tra consultazioni e trattative.', riepilogo_mondo: 'Il mondo osserva.',
  nuovo_anno: 'febbraio 1961', stabilita: 52, economia: 54, esercito: 50, prestigio: 51, cambi_territoriali: [], cambi_controllo: [], segnaposto: [] }, extra);
const TURNO1 = TURNO({
  mosse_altre_nazioni: [{ nazione: 'Francia', mossa: 'Rafforza le guarnigioni sul Reno.' }, { nazione: 'Pakistan', mossa: 'Chiede aiuti economici.' }],
  relazioni: [{ nazione_a: 'ITA', nazione_b: 'FRA', variazione: 6, motivo: 'Visita ufficiale' }],
  messaggi: [{ da: 'PAK', tipo: 'accordo', peso: 3, testo: 'Proponiamo un patto di amicizia.' }, { da: 'FRA', tipo: 'richiesta', peso: 2, testo: 'Attendiamo i documenti.' },
    { da: 'GBR', tipo: 'colloquio', peso: 2, testo: 'Vorremmo incontrarvi.' }],
  contatti: [{ da: 'FRA', a: 'GBR', tipo: 'accordo', peso: 2, esito: 'accettato', testo: 'Francia e Gran Bretagna firmano un patto.' }],
  memoria: [{ nazione: 'FRA', nota: 'Ha promesso aiuti economici.' }] });
const TURNO2 = TURNO({ nuovo_anno: 'marzo 1961', narrativa: 'Un altro mese di trattative.', riepilogo_mondo: 'Le trattative proseguono.',
  relazioni: [{ nazione_a: 'ITA', nazione_b: 'PAK', variazione: -3, motivo: 'Freddezza' }],
  messaggi: [{ da: 'FRG', tipo: 'ultimatum', peso: 4, testo: 'Esigiamo una risposta entro la fine del mese.' }],
  contatti: [{ da: 'URS', a: 'FRG', tipo: 'colloquio', peso: 2, esito: 'ignorato', testo: 'Mosca non risponde a Bonn.' }],
  memoria: [{ nazione: 'GBR', nota: 'Attende una risposta sul colloquio.' }] });

async function giocaUnaVersione(numero, commit) {
  const html0 = execFileSync('git', ['show', `${commit}:${PAGINA}`], { cwd: RADICE, maxBuffer: 64 * 1024 * 1024 }).toString('utf8');
  const coda = '  refreshResumeBanner();\n})();';
  if (!html0.includes(coda)) throw new Error('punto di aggancio non trovato nella versione ' + numero);
  const html = html0.replace(coda, `  refreshResumeBanner();
  window.__t = { getState: () => state, buildSavePayload: typeof buildSavePayload === 'function' ? buildSavePayload : null,
    startFixedScenarioGame: typeof startFixedScenarioGame === 'function' ? startFixedScenarioGame : null };
})();`);
  const tmp = path.join(os.tmpdir(), `pagina-vecchia-${process.pid}-${numero}.html`);
  fs.writeFileSync(tmp, html);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 640, height: 1100 } });
  const page = await ctx.newPage();
  const errori = [];
  page.on('pageerror', e => errori.push(e.message));
  const store = {};
  await page.exposeFunction('__dbGet', async p => (p in store ? JSON.stringify(store[p]) : null));
  await page.exposeFunction('__dbSet', async (p, j) => { store[p] = JSON.parse(j); });
  await page.addInitScript(() => {
    window.__queue = []; window.__textQueue = [];
    const db = { doc: p => ({ set: async d => { await window.__dbSet(p, JSON.stringify(d)); }, get: async () => { const j = await window.__dbGet(p); return { exists: j !== null, data: () => (j ? JSON.parse(j) : null) }; } }) };
    const sample = async () => window.__textQueue.shift() || { text: 'Risposta di prova del consigliere.' };
    sample.json = async () => window.__queue.shift() || { evento_titolo: 'Titolo di prova', narrativa: 'Narrativa di prova.', riepilogo_mondo: 'Riepilogo.', nuovo_anno: 'gennaio 1961',
      stabilita: 55, economia: 55, esercito: 55, prestigio: 55, cambi_territoriali: [], cambi_controllo: [], segnaposto: [] };
    window.claude = { use: async n => (n === 'db' ? db : n === 'sample' ? sample : n === 'downloads' ? { save: async () => ({ status: 'saved' }) } : null) };
  });
  await page.goto('file://' + tmp);
  await page.waitForFunction(() => window.__t, null, { timeout: 20000 });
  await page.waitForTimeout(200);
  page.setDefaultTimeout(6000);

  const passi = {};
  const salva = async nome => { passi[nome] = await page.evaluate(() => JSON.parse(JSON.stringify(window.__t.buildSavePayload()))); };
  const turno = async risposta => {
    await page.click('#tabActions');
    await page.evaluate(a => { window.__queue.push(a); }, risposta);
    await page.click('#advanceBtn');
    await page.waitForFunction(() => document.getElementById('thinking').classList.contains('hidden'));
    await page.waitForTimeout(250);
  };
  await page.evaluate(() => window.__t.startFixedScenarioGame('ITA'));
  await page.waitForTimeout(300);
  await salva('s0_avvio');
  await turno(TURNO1);
  await salva('s1_turno1');
  const posta = await page.evaluate(() => JSON.parse(JSON.stringify(window.__t.getState().inbox || [])));
  const pak = posta.find(m => m.from === 'PAK'), fra = posta.find(m => m.from === 'FRA');
  if (pak) { await page.click('#tabActions'); await page.click(`#msgList button[data-id="${pak.id}"][data-act="accept"]`); await salva('s2_accetta'); }
  if (fra) {
    await page.click('#tabActions'); await page.click(`#msgList button[data-id="${fra.id}"][data-act="reply"]`);
    // le versioni dalla 37 chiedono alla nazione la riga d'esito; la 40 anche la scadenza
    const risposta = numero >= 40 ? 'Ci serve un po\' di tempo per i documenti.\nSCADENZA: 3 mesi\nESITO: IN TRATTATIVA'
      : numero >= 37 ? 'Ci serve un po\' di tempo per i documenti.\nESITO: IN TRATTATIVA' : 'Ci serve un po\' di tempo per i documenti.';
    await page.evaluate(t => { window.__textQueue.push({ text: t }); }, risposta);
    await page.fill('#diploInput', 'Vi faremo avere i documenti.'); await page.click('#diploSendBtn');
    await page.waitForFunction(() => document.getElementById('diploThinking').classList.contains('hidden'));
    await page.waitForTimeout(250);
    await salva('s3_colloquio');
  }
  await turno(TURNO2);
  await salva('s4_turno2');
  await browser.close();
  fs.unlinkSync(tmp);
  if (errori.length) throw new Error(`la versione ${numero} ha dato errori: ${errori.slice(0, 2).join(' | ')}`);
  return passi;
}

(async () => {
  const voci = [];
  for (const [numero, commit] of VERSIONI) {
    const passi = await giocaUnaVersione(numero, commit);
    for (const nome of TENUTI) if (passi[nome]) voci.push({ versione: numero, commit, passo: nome, save: passi[nome] });
    console.log(`versione ${numero} (${commit}): ${Object.keys(passi).join(', ')}`);
  }
  const testa = { descrizione: 'Salvataggi scritti da pagine VECCHIE (versioni 29–40), generati da genera-salvataggi-vecchi.js: la stessa breve partita giocata con risposte del motore simulate. Servono a provare che la pagina attuale li apre e li fa proseguire. Non contengono partite vere.' };
  fs.writeFileSync(USCITA, `{\n"descrizione": ${JSON.stringify(testa.descrizione)},\n"salvataggi": [\n${voci.map(v => JSON.stringify(v)).join(',\n')}\n]\n}\n`);
  console.log(`scritti ${voci.length} salvataggi in ${path.relative(RADICE, USCITA)}`);
})().catch(e => { console.error(e); process.exit(1); });
