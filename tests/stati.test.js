// Il file dei dati degli Stati: src/data/states_1960.json (versione 30, issue #3).
// Nome, capitale, alleanza, colore e giocabilità di ogni Stato, e per ogni capitale e ogni alleanza se è stata verificata e su quale fonte.
// Si controlla che il file rispetti il suo schema, che nessun valore sia segnato «verificato» senza una fonte vera e che i testi dicano la stessa
// cosa dei flag. La copia nella pagina e la scheda del territorio si provano in tests/stati-pagina.test.js e tests/browser/t17_stati.js.
// Dalla versione 32 il file ha anche meta.relations: la regola da cui si calcolano i valori di partenza delle relazioni fra gli Stati (da -100 a +100).
// Sono una stima del prototipo, non dati storici: qui si controlla che la regola sia completa e coerente con gli Stati e che non si dichiari «verificata».
// Il comportamento in partita si prova in tests/browser/t18_relazioni.js.
// Esegui con: node --test
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'states_1960.json'), 'utf8'));
const schema = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'states_1960.schema.json'), 'utf8'));
const PROTOTIPO = 'PROTOTYPE_LABEL';                         // la «fonte» di ciò che il prototipo ha scritto da sé: non è una fonte
const daVerificare = t => /da verificare/i.test(String(t || ''));

// ---- un controllo minimo dello schema -------------------------------------------------------------------------------
// Nel progetto non ci sono librerie per leggere uno schema JSON: questo controllo conosce solo le parole chiave che lo schema degli Stati usa.
// Se lo schema ne userà una nuova, la prova si ferma e lo dice (non la ignora in silenzio).
const CONOSCIUTE = new Set(['$schema', 'title', 'type', 'required', 'properties', 'items', 'pattern', 'minLength', 'enum', 'uniqueItems', 'additionalProperties']);
const tipoDi = v => (v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v);
function valida(v, s, p, errori) {
  for (const k of Object.keys(s)) if (!CONOSCIUTE.has(k)) errori.push(`${p}: lo schema usa «${k}», che questo controllo non conosce`);
  if (s.type) {
    const ammessi = [].concat(s.type), t = tipoDi(v);
    if (!ammessi.some(a => a === t || (a === 'number' && t === 'integer'))) { errori.push(`${p}: è di tipo ${t}, doveva essere ${ammessi.join(' o ')}`); return; }
  }
  if (s.enum && !s.enum.includes(v)) errori.push(`${p}: «${v}» non è fra i valori ammessi (${s.enum.join(', ')})`);
  if (typeof v === 'string') {
    if (s.pattern && !new RegExp(s.pattern).test(v)) errori.push(`${p}: «${v}» non rispetta ${s.pattern}`);
    if (s.minLength && v.length < s.minLength) errori.push(`${p}: il testo è troppo corto`);
  }
  if (Array.isArray(v)) {
    if (s.uniqueItems && new Set(v.map(x => JSON.stringify(x))).size !== v.length) errori.push(`${p}: ci sono elementi ripetuti`);
    if (s.items) v.forEach((x, i) => valida(x, s.items, `${p}[${i}]`, errori));
  } else if (v && typeof v === 'object') {
    for (const r of s.required || []) if (!(r in v)) errori.push(`${p}: manca «${r}»`);
    for (const [k, sub] of Object.entries(s.properties || {})) if (k in v) valida(v[k], sub, `${p}.${k}`, errori);
    if (s.additionalProperties && typeof s.additionalProperties === 'object') {
      for (const k of Object.keys(v)) if (!(s.properties && k in s.properties)) valida(v[k], s.additionalProperties, `${p}.${k}`, errori);
    }
  }
}

test('il file rispetta il suo schema, e il controllo dello schema si accorge dei guasti', () => {
  const errori = [];
  valida(data, schema, 'file', errori);
  assert.deepStrictEqual(errori, [], errori.slice(0, 8).join('\n'));
  assert.ok(data.states.length >= 80, 'la prova sta guardando pochi Stati');
  // Il controllo deve fermarsi davanti a un guasto vero, altrimenti non prova nulla.
  const guasta = f => { const copia = JSON.parse(JSON.stringify(data)); f(copia); const e = []; valida(copia, schema, 'file', e); return e; };
  assert.ok(guasta(d => { delete d.states[0].capital_verified; }).length > 0, 'manca capital_verified: non notato');
  assert.ok(guasta(d => { d.states[0].alliance_verified = 'no'; }).length > 0, 'alliance_verified non booleano: non notato');
  assert.ok(guasta(d => { d.states[0].id = 'fra'; }).length > 0, 'identificativo in minuscolo: non notato');
  assert.ok(guasta(d => { d.states[0].color = '#3B6EA5'; }).length > 0, 'colore in maiuscolo: non notato');
  assert.ok(guasta(d => { d.states[0].flags = ['flag_inventato']; }).length > 0, 'flag sconosciuto: non notato');
  assert.ok(guasta(d => { d.states[0].flags = ['capitale_da_verificare', 'capitale_da_verificare']; }).length > 0, 'flag ripetuto: non notato');
  assert.ok(guasta(d => { d.states[0].capital = ''; }).length > 0, 'capitale vuota: non notato');
  assert.ok(guasta(d => { d.meta.sources.X = 5; }).length > 0, 'fonte che non è un testo: non notato');
});

test('ogni record ha solo campi che lo schema descrive, e ogni campo richiesto è descritto', () => {
  const descritti = Object.keys(schema.properties.states.items.properties);
  const richiesti = schema.properties.states.items.required;
  for (const r of richiesti) assert.ok(descritti.includes(r), `lo schema richiede «${r}» ma non lo descrive`);
  for (const s of data.states) {
    for (const k of Object.keys(s)) assert.ok(descritti.includes(k), `${s.id}: il campo «${k}» non è descritto dallo schema (un errore di battitura?)`);
  }
});

test('ogni capitale e ogni alleanza ha una fonte registrata, e ogni fonte registrata è usata', () => {
  const registrate = Object.keys(data.meta.sources);
  assert.ok(registrate.length > 0, 'meta.sources è vuoto');
  const usate = new Set();
  for (const s of data.states) {
    for (const f of s.status_source_ids || []) { assert.ok(registrate.includes(f), s.id + ': fonte status'); usate.add(f); }
    for (const campo of ['capital_source_id', 'alliance_source_id']) {
      assert.ok(registrate.includes(s[campo]), `${s.id}: ${campo} «${s[campo]}» non è registrato in meta.sources`);
      usate.add(s[campo]);
    }
  }
  for (const f of registrate.filter(f => f !== PROTOTIPO)) assert.ok(usate.has(f), `la fonte «${f}» è registrata ma nessuno Stato la usa`);
});

test('nessuna capitale e nessuna alleanza è segnata «verificata» con la fonte che dice «scritta dal prototipo»', () => {
  assert.ok(Object.prototype.hasOwnProperty.call(data.meta.sources, PROTOTIPO), `manca la fonte ${PROTOTIPO}`);
  assert.match(data.meta.sources[PROTOTIPO], /non è un dato verificato/, `${PROTOTIPO} deve dire che non è un dato verificato`);
  for (const s of data.states) {
    if (s.capital_verified) assert.notStrictEqual(s.capital_source_id, PROTOTIPO, `${s.id}: capitale «verificata» con la fonte ${PROTOTIPO}: serve una fonte vera`);
    if (s.alliance_verified) assert.notStrictEqual(s.alliance_source_id, PROTOTIPO, `${s.id}: alleanza «verificata» con la fonte ${PROTOTIPO}: serve una fonte vera`);
  }
  // La regola è scritta nel file, vicino ai dati, e rinvia a questa prova.
  assert.ok(data.meta.verification_policy.includes(PROTOTIPO), 'meta.verification_policy non nomina la fonte ' + PROTOTIPO);
  assert.ok(data.meta.verification_policy.includes('tests/stati.test.js'), 'meta.verification_policy non rinvia a tests/stati.test.js');
  assert.ok(fs.existsSync(path.join(root, 'tests', 'stati.test.js')), 'il file della prova citata in meta.verification_policy non esiste');
});

// Una capitale o un'alleanza segnata «verificata» deve avere una fonte che si può andare a rileggere: un indirizzo e la data in cui la pagina è
// stata letta, scritta come «pagina letta il 12 novembre 2026» (una data qualunque nel testo, come «al 31 dicembre 1960», non basta).
// Il criterio di docs/METODOLOGIA.md è: due fonti che concordano, oppure un documento d'epoca. Qui si controlla solo il minimo che una macchina
// può vedere: almeno due indirizzi, oppure la dicitura «Documento d'epoca». Se le fonti dicono davvero la cosa giusta lo decide chi le legge.
// Lo stesso vale per ogni fonte registrata che non sia l'etichetta del prototipo, anche se il dato resta «non verificato» (è una fonte consultata):
// per quelle bastano un indirizzo e una data di lettura.
const MESE = '(?:gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)';
const LETTURE = new RegExp(`\\blett[ao] (?:il |l')\\d{1,2} ${MESE} \\d{4}\\b`, 'g');
const INDIRIZZI = /https?:\/\/\S+/g;
// Ogni pagina citata ha il suo indirizzo e la sua data di lettura (di una pagina con una copia archiviata si cita un solo indirizzo).
function indirizziELetture(descrizione) {
  return { indirizzi: (descrizione.match(INDIRIZZI) || []).length, letture: (descrizione.match(LETTURE) || []).length };
}
test('ogni dato segnato «verificato» ha una fonte vera: indirizzi, data di lettura, due fonti o un documento d\'epoca, e un testo che non dice «da verificare»', () => {
  for (const s of data.states) {
    for (const [campo, verificato, fonte, testo] of [['capitale', s.capital_verified, s.capital_source_id, s.capital], ['alleanza', s.alliance_verified, s.alliance_source_id, s.alliance]]) {
      if (!verificato) continue;
      const descrizione = data.meta.sources[fonte];
      assert.strictEqual(typeof descrizione, 'string', `${s.id}: ${campo} verificata ma la fonte «${fonte}» non è registrata`);
      const { indirizzi, letture } = indirizziELetture(descrizione);
      assert.ok(indirizzi >= 1, `${s.id}: la fonte della ${campo} verificata non ha nessun indirizzo`);
      assert.ok(letture >= indirizzi, `${s.id}: la fonte della ${campo} verificata ha ${indirizzi} indirizzi ma solo ${letture} date di lettura («pagina letta il …»): ogni pagina deve dire quando è stata letta`);
      assert.ok(indirizzi >= 2 || /documento d'epoca/i.test(descrizione), `${s.id}: la ${campo} verificata ha una sola fonte e non è un documento d'epoca: ne servono due che concordano (docs/METODOLOGIA.md)`);
      assert.ok(!daVerificare(testo), `${s.id}: la ${campo} «${testo}» è segnata verificata ma dice «da verificare»`);
    }
  }
  for (const [id, descrizione] of Object.entries(data.meta.sources)) {
    if (id === PROTOTIPO) continue;
    const { indirizzi, letture } = indirizziELetture(descrizione);
    assert.ok(indirizzi >= 1, `la fonte ${id} non ha nessun indirizzo`);
    assert.ok(letture >= indirizzi, `la fonte ${id} ha ${indirizzi} indirizzi ma solo ${letture} date di lettura («pagina letta il …»)`);
  }
});

test('i flag dicono la stessa cosa dei testi: «da verificare» nel testo se e solo se c\'è il flag', () => {
  for (const s of data.states) {
    assert.strictEqual(s.flags.includes('capitale_da_verificare'), daVerificare(s.capital), `${s.id}: il flag capitale_da_verificare e il testo «${s.capital}» non coincidono`);
    assert.strictEqual(s.flags.includes('alleanza_da_verificare'), daVerificare(s.alliance), `${s.id}: il flag alleanza_da_verificare e il testo «${s.alliance}» non coincidono`);
  }
  const con = data.states.filter(s => !s.expansion && s.flags.length).map(s => s.id).sort();
  assert.deepStrictEqual(con, ['BTN', 'ISR'], 'gli Stati con un\'avvertenza sono cambiati: aggiornare questa prova e docs/DATI-INCORPORATI.md');
});

test('gli identificativi sono univoci, i nomi e i colori sono tutti diversi', () => {
  const ids = data.states.map(s => s.id);
  assert.strictEqual(new Set(ids).size, ids.length, 'identificativi ripetuti');
  assert.strictEqual(new Set(data.states.map(s => s.name)).size, ids.length, 'due Stati hanno lo stesso nome');
  assert.strictEqual(new Set(data.states.map(s => s.color)).size, ids.length, 'due Stati hanno lo stesso colore: docs/DATI-INCORPORATI.md dice che sono tutti diversi');
});

test('l\'avvertenza generale sta in meta.global_warning e non è ripetuta nei record', () => {
  assert.ok(data.meta.global_warning && data.meta.global_warning.length > 40, 'manca meta.global_warning');
  assert.match(data.meta.global_warning, /non dati storici verificati/, 'l\'avvertenza deve dire che capitali e alleanze non sono dati verificati');
  const chiave = data.meta.global_warning.slice(0, 40);
  for (const s of data.states) assert.ok(!JSON.stringify(s).includes(chiave), `${s.id}: ripete l'avvertenza generale`);
});

test('il file è riferito al 31 dicembre 1960, come la popolazione e la pagina', () => {
  assert.strictEqual(data.meta.reference_date, '1960-12-31');
  const popolazione = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'population_1960.json'), 'utf8'));
  assert.strictEqual(data.meta.reference_date, popolazione.meta.reference_date);
});

test('i testi del file sono in italiano con gli accenti (la pagina li mostra così come sono)', () => {
  // Errori tipici di un testo scritto «senza accenti»: la «e» al posto di «è», «entita» al posto di «entità», eccetera.
  const sbagliati = [/ e (?:riferito|riportato|indipendente|stato|stata|quello)\b/, /\bentita\b/i, /\bcitta\b/i, /\bcosi\b/, /\bcio che\b/, /\ba se\b/, /\bne usci\b/, /\bpiu\b/, /\bnon e\b/];
  const testi = [];
  (function raccogli(x, p) {
    if (typeof x === 'string') testi.push([p, x]);
    else if (Array.isArray(x)) x.forEach((y, i) => raccogli(y, `${p}[${i}]`));
    else if (x && typeof x === 'object') for (const k of Object.keys(x)) if (k !== 'flags' && !k.endsWith('_source_id')) raccogli(x[k], p ? `${p}.${k}` : k);   // i flag e gli identificativi di fonte sono codici
  })(data, '');
  assert.ok(testi.length > 300, 'la prova sta guardando pochi testi');
  for (const [p, t] of testi) for (const re of sbagliati) assert.ok(!re.test(t), `${p}: il testo sembra scritto senza accenti («${(re.exec(t) || [''])[0]}»): «${t.slice(0, 90)}…»`);
});

// ---- le relazioni fra gli Stati (versione 32): meta.relations ------------------------------------------------------------
const REL = data.meta.relations;
const ID_STATI = new Set(data.states.map(s => s.id));
const ALLEANZE = new Set(data.states.map(s => s.alliance));
const ammesso = v => Number.isInteger(v) && v >= -100 && v <= 100;
const bloccoDi = {};
for (const [b, o] of Object.entries(REL.blocs)) for (const a of o.alliances) (bloccoDi[a] = bloccoDi[a] || []).push(b);
// Il valore di partenza di una coppia, calcolato qui con la stessa regola scritta nel file (gruppo, poi madrepatria, poi i due blocchi)
function valorePartenza(a, b) {
  if (a === b) return 0;
  for (const g of REL.groups) if (g.members.includes(a) && g.members.includes(b)) return g.value;
  const A = data.states.find(s => s.id === a).alliance, B = data.states.find(s => s.id === b).alliance;
  if (REL.metropoles[A] === b || REL.metropoles[B] === a) return REL.metropole_value;
  return REL.bloc_values[[bloccoDi[A][0], bloccoDi[B][0]].sort().join('|')];
}

test('le relazioni di partenza non sono segnate «verificate» e il testo dice che sono una stima, non dati storici', () => {
  assert.strictEqual(REL.verified, false, 'nessuna coppia ha una fonte: meta.relations.verified deve restare false (se un giorno ci sarà una fonte, la prova e docs/RELAZIONI.md si riscrivono insieme al file)');
  assert.match(REL.basis, /stima del prototipo, non dati storici/, 'meta.relations.basis deve dire che i valori sono una stima e non dati storici');
  assert.match(REL.basis, /nessuna coppia è stata controllata su una fonte/, 'meta.relations.basis deve dire che nessuna coppia è stata controllata');
  assert.match(REL.basis, /da -100 a \+100/, 'meta.relations.basis deve dire la scala');
});

test('ogni alleanza degli Stati sta in uno e un solo blocco delle relazioni, e ogni etichetta dei blocchi è usata da qualcuno', () => {
  assert.ok(Object.keys(REL.blocs).length >= 3, 'i blocchi sono pochi');
  for (const a of ALLEANZE) assert.strictEqual((bloccoDi[a] || []).length, 1, `l'alleanza «${a}» deve stare in un solo blocco (sta in: ${(bloccoDi[a] || []).join(', ') || 'nessuno'})`);
  for (const a of Object.keys(bloccoDi)) assert.ok(ALLEANZE.has(a), `l'etichetta «${a}» è in un blocco ma nessuno Stato la usa`);
});

test('i valori fra blocchi: una voce per ogni coppia di blocchi (anche un blocco con se stesso), interi da -100 a +100, e nessuna voce in più', () => {
  const blocchi = Object.keys(REL.blocs).sort(), attese = [];
  for (let i = 0; i < blocchi.length; i++) for (let j = i; j < blocchi.length; j++) attese.push(blocchi[i] + '|' + blocchi[j]);
  assert.deepStrictEqual(Object.keys(REL.bloc_values).sort(), attese.sort(), 'le voci di bloc_values devono essere le coppie dei blocchi, con i nomi in ordine alfabetico');
  for (const [k, v] of Object.entries(REL.bloc_values)) assert.ok(ammesso(v), `bloc_values[${k}] = ${v}: deve essere un intero da -100 a +100`);
});

test('gruppi e madrepatrie: Stati che esistono, nessuno in due gruppi, valori interi da -100 a +100', () => {
  const idGruppi = new Set(), visti = new Set();
  for (const g of REL.groups) {
    assert.ok(!idGruppi.has(g.id), `il gruppo «${g.id}» è ripetuto`);
    idGruppi.add(g.id);
    assert.ok(g.members.length >= 2, `il gruppo «${g.id}» ha meno di due Stati`);
    assert.strictEqual(new Set(g.members).size, g.members.length, `il gruppo «${g.id}» ripete uno Stato`);
    for (const m of g.members) {
      assert.ok(ID_STATI.has(m), `il gruppo «${g.id}» nomina «${m}», che non è nel file`);
      assert.ok(!visti.has(m), `lo Stato «${m}» è in due gruppi: non si saprebbe quale valore vale`);
      visti.add(m);
    }
    assert.ok(ammesso(g.value), `il gruppo «${g.id}» ha il valore ${g.value}: deve essere un intero da -100 a +100`);
  }
  for (const [etichetta, madre] of Object.entries(REL.metropoles)) {
    assert.ok(ALLEANZE.has(etichetta), `«${etichetta}» è fra le madrepatrie ma nessuno Stato la usa come alleanza`);
    assert.ok(ID_STATI.has(madre), `la madrepatria «${madre}» di «${etichetta}» non è nel file`);
  }
  assert.ok(ammesso(REL.metropole_value), `metropole_value ${REL.metropole_value}: deve essere un intero da -100 a +100`);
  assert.deepStrictEqual(data.states.filter(s => REL.metropoles[s.alliance] === s.id).map(s => s.id), [], 'uno Stato risulta madrepatria di se stesso');
});

test('ogni coppia di Stati ha un valore di partenza intero da -100 a +100, uguale nei due versi, e la scala usa tutti e due i lati', () => {
  const ids = data.states.map(s => s.id), valori = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const v = valorePartenza(ids[i], ids[j]);
    assert.ok(ammesso(v), `${ids[i]}|${ids[j]}: ${v} non è un intero da -100 a +100`);
    assert.strictEqual(valorePartenza(ids[j], ids[i]), v, `${ids[i]}|${ids[j]}: il valore cambia se si scambiano gli Stati`);
    valori.push(v);
  }
  assert.strictEqual(valori.length, ids.length * (ids.length - 1) / 2);
  assert.ok(valori.some(v => v < 0) && valori.some(v => v === 0) && valori.some(v => v > 0), 'la scala deve avere valori negativi, zero e positivi');
  // alcuni valori, scritti a mano: se il file o la regola cambiano, bisogna accorgersene
  assert.strictEqual(valorePartenza('FRA', 'ITA'), 35);
  assert.strictEqual(valorePartenza('ITA', 'URSS'), -60);
  assert.strictEqual(valorePartenza('UKR', 'URSS'), 80);
  assert.strictEqual(valorePartenza('GBR', 'HKG'), 60);
  assert.strictEqual(valorePartenza('ITA', 'YUG'), 0);
});

test('lo schema si accorge dei guasti nelle relazioni', () => {
  const guasta = f => { const copia = JSON.parse(JSON.stringify(data)); f(copia); const e = []; valida(copia, schema, 'file', e); return e; };
  assert.ok(guasta(d => { delete d.meta.relations; }).length > 0, 'manca meta.relations: non notato');
  assert.ok(guasta(d => { delete d.meta.relations.bloc_values; }).length > 0, 'manca bloc_values: non notato');
  assert.ok(guasta(d => { d.meta.relations.verified = 'no'; }).length > 0, 'verified non booleano: non notato');
  assert.ok(guasta(d => { d.meta.relations.basis = ''; }).length > 0, 'basis vuoto: non notato');
  assert.ok(guasta(d => { d.meta.relations.bloc_values['east|west'] = -60.5; }).length > 0, 'valore con la virgola: non notato');
  assert.ok(guasta(d => { d.meta.relations.blocs.west.alliances = 'NATO'; }).length > 0, 'alliances che non è una lista: non notato');
  assert.ok(guasta(d => { delete d.meta.relations.blocs.west.label; }).length > 0, 'blocco senza nome: non notato');
  assert.ok(guasta(d => { d.meta.relations.groups[0].members = ['urss']; }).length > 0, 'codice in minuscolo nel gruppo: non notato');
  assert.ok(guasta(d => { d.meta.relations.groups[0].value = '80'; }).length > 0, 'valore del gruppo come testo: non notato');
  assert.ok(guasta(d => { d.meta.relations.metropoles['Colonia portoghese'] = 'prt'; }).length > 0, 'madrepatria in minuscolo: non notato');
  assert.ok(guasta(d => { d.meta.relations.metropole_value = '60'; }).length > 0, 'metropole_value come testo: non notato');
});

test('audit 1960: natura dell’etichetta distinta dalla verifica e dai raggruppamenti di gioco', () => {
  const s = Object.fromEntries(data.states.map(r => [r.id, r]));
  for (const r of data.states) {
    assert.strictEqual(r.alliance_verified, r.alliance_kind !== 'incerto', r.id);
    if (r.alliance === 'Patto di Varsavia') assert.strictEqual(r.alliance_kind, 'formale');
    if (/^RSS|^Colonia|^Stat[oi] protett|^Stato autonomo|^Regione siriana/.test(r.alliance)) assert.strictEqual(r.alliance_kind, 'status', r.id);
  }
  assert.strictEqual(data.states.filter(r => !r.expansion && (r.capital_verified)).length, 81);
  assert.strictEqual(data.states.filter(r => !r.expansion && (r.alliance_verified)).length, 82);
  assert.strictEqual(data.states.filter(r => !r.expansion && (r.alliance_verified) && r.alliance_kind === 'formale').length, 31);
  assert.strictEqual(s.CYP.alliance_kind, 'formale');
  assert.strictEqual(s.KWT.alliance_kind, 'status');
  assert.strictEqual(s.VNS.alliance_kind, 'cooperazione');
  assert.strictEqual(s.BTN.capital_verified, false);
  assert.strictEqual(s.OMN.alliance_verified, true);
  assert.deepStrictEqual(data.states.filter(r => !r.expansion && (!r.capital_verified)).map(r => r.id).sort(), ['BTN', 'OMN']);
  assert.deepStrictEqual(data.states.filter(r => !r.expansion && (!r.alliance_verified)).map(r => r.id).sort(), ['ISR']);
  for (const [id, capital, key] of [
    ['QAT', 'Doha', 'CAP_QAT_1960'], ['BHR', 'Manama', 'CAP_BHR_1959'],
    ['KWT', 'Kuwait City', 'CAP_KWT_1960'], ['MAC', 'Macao (capitale della provincia portoghese)', 'CAP_MAC_1955']
  ]) {
    assert.strictEqual(s[id].capital, capital);
    assert.strictEqual(s[id].capital_source_id, key);
    assert.strictEqual(s[id].alliance_kind, 'status');
  }
  for (const id of ['AFG', 'LKA']) {
    assert.strictEqual(s[id].alliance_kind, 'orientamento');
    assert.strictEqual(s[id].alliance, 'Non allineata');
  }
  assert.strictEqual(s.LAO.alliance, 'Protocollo SEATO (territorio designato; non membro)');
  assert.strictEqual(s.LAO.alliance_kind, 'cooperazione');
  assert.deepStrictEqual(bloccoDi[s.LAO.alliance], ['neutral']); // conserva relazioni di partenza, non asserisce un orientamento storico
});
