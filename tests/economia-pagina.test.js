// Prove statiche sul collegamento del motore economico alla pagina (nessun browser: quelle sono in tests/browser/t26_economia.js).
// Servono come cancello veloce: la copia del motore nella pagina è quella giusta, la pagina usa del motore solo ciò che deve,
// e il modulo entra nelle richieste al modello, nel salvataggio e nel Consigliere solo se la partita ha l'economia.
// Esegui con: node --test tests/economia-pagina.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { leggiMotore, trovaBlocco } = require('../scripts/incorpora-economia.js');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'src', 'storia-alternativa-prototipo.html'), 'utf8');
const blocco = trovaBlocco(html);
const fuori = blocco ? html.slice(0, blocco.da) + html.slice(blocco.a) : html;      // the page without the copy of the engine
const ECO = vm.runInNewContext(leggiMotore() + '\n;ECO');

test('la pagina porta una sola copia del motore economico, identica a src/economia/motore.js', () => {
  assert.ok(blocco, 'la pagina non contiene il motore: lancia «node scripts/incorpora-economia.js»');
  assert.strictEqual(html.slice(blocco.da, blocco.a), leggiMotore(), 'la copia nella pagina è diversa dalla fonte: lancia «node scripts/incorpora-economia.js»');
  assert.strictEqual((html.match(/const ECO = /g) || []).length, 1);
});

test('fuori dal blocco la pagina usa del motore solo le funzioni e i dati che esistono davvero', () => {
  const usati = new Set([...fuori.matchAll(/\bECO\.([A-Za-z_]+)/g)].map(m => m[1]));
  const attesi = ['GUARANTEE_MONTHS', 'RESOURCES', 'SCENARIOS', 'actions', 'adviceBlock', 'advance', 'agreements', 'chronicle', 'clean', 'confirm', 'create', 'fmt', 'forSave',
    'invest', 'monthsText', 'partnerWith', 'promptBlock', 'propose', 'refuse', 'setRation', 'signed', 'summary'];
  assert.deepStrictEqual([...usati].sort(), attesi.sort(), 'la pagina deve usare solo questi elementi del motore: se ne serve un altro, va scelto di proposito');
  for (const nome of usati) assert.ok(nome in ECO, `ECO.${nome} non esiste nel motore`);
});

test('il modulo entra nelle richieste, nel salvataggio e nel Consigliere solo se la partita ha l\'economia', () => {
  const una = (re, msg) => assert.strictEqual((fuori.match(re) || []).length, 1, msg);
  una(/const ecoBlock = ecoPlan \? ECO\.promptBlock\(state\.econ, ecoPlan\) : '';/, 'il blocco per il motore storico entra solo con un piano');
  una(/const ecoSchema = ecoPlan \? ', "accordi_proposti":/, 'il campo «accordi_proposti» entra solo con un piano');
  una(/const ecoPlan = state\.econ \? ECO\.advance\(state\.econ, jumpWeeks\(jump\)\) : null;/, 'il piano dei mesi esiste solo con l\'economia e segue il salto scelto');
  una(/\$\{state\.econ \? ' ' \+ ECO\.adviceBlock\(state\.econ\)\.trim\(\) : ''\}/, 'il Consigliere riceve i numeri solo con l\'economia');
  una(/if \(state\.econ\) payload\.game\.econ = ECO\.forSave\(state\.econ\);/, 'il salvataggio scrive l\'economia solo se c\'è');
  una(/out\.econ = g\.mode === 'free' \? ECO\.clean\(g\.econ\) : null;/, 'un salvataggio rilegge l\'economia solo in una partita libera e solo attraverso la pulizia del motore');
  una(/const ecoId = ecoScenarioFor\(state\.nation, state\.year\);/, 'l\'economia parte solo con la nazione e l\'anno dello scenario');
  una(/if \(ecoId\) \{ state\.econ = ECO\.create\(ecoId\);/, 'una sola creazione dell\'economia, dietro quel controllo');
});

test('i numeri dell\'economia non vengono mai dalla risposta del motore storico: dalla risposta si leggono solo le offerte proposte', () => {
  assert.ok(!/state\.econ\s*=\s*r\.(?!e;)/.test(fuori), 'lo stato dell\'economia non si assegna da r.* (la risposta del motore storico)');
  assert.strictEqual((fuori.match(/state\.econ = r\.e;/g) || []).length, 1, 'l\'unica assegnazione da «r» è l\'esito di una scelta del giocatore, già controllato dal motore economico (ecoDecision)');
  assert.ok(!/state\.econ\.[a-zA-Z]+\s*=[^=]/.test(fuori), 'la pagina non scrive dentro lo stato dell\'economia: lo cambia solo il motore economico');
  assert.deepStrictEqual([...fuori.matchAll(/\br\.(accordi_proposti)\b/g)].map(m => m[1]), ['accordi_proposti'], 'della risposta si legge solo accordi_proposti');
  assert.match(fuori, /if \(ecoPlan\) s\.economia = Math\.round\(ecoPlan\.e\.activity\);/, 'la barra «Economia» segue l\'attività calcolata dal gioco, qualunque numero scriva il motore storico');
  assert.match(fuori, /if \(ecoPlan\) applyEconomyTurn\(ecoPlan, r\.accordi_proposti\);/, 'il mese si applica una volta sola, a risposta accolta');
});

test('la partenza pronta «Economia, 1862 (prova)» nasce dallo scenario del motore: nazione e anno si leggono da lì', () => {
  const sc = ECO.SCENARIOS.ottocento;
  assert.strictEqual(sc.label, 'Economia, 1862 (prova)');
  assert.match(fuori, /\{label: ECO\.SCENARIOS\.ottocento\.label, nation: ECO\.SCENARIOS\.ottocento\.nation, year: ECO\.SCENARIOS\.ottocento\.year, premise: ECO\.SCENARIOS\.ottocento\.premise\}/, 'la quarta partenza pronta prende etichetta, nazione, anno e premessa dallo scenario del motore');
  assert.ok(/fantasia/.test(sc.nation) && /illustrativi/.test(sc.premise) && /non storici/.test(sc.premise), 'dichiaratamente illustrativo, di fantasia');
});

test('la pagina non fa richieste di rete e non carica il motore da fuori', () => {
  assert.ok(!/<script[^>]+src=/i.test(html), 'nessuno script esterno');
  assert.ok(!/\bimport\s*\(|\bimportScripts\b/.test(html), 'nessun import dinamico');
  assert.ok(!/src\/economia\/motore\.js/.test(fuori), 'la pagina non rimanda al file del motore: ne ha una copia');
});
