// Esegui con: node --test tests/
// La sezione «Comparabilità demografica al 31 dicembre 1960» di docs/CONFINI-YEMEN-PAKISTAN-1960.md scrive cifre, scarti e percentuali.
// Qui si rifà l'aritmetica dai numeri e si controlla che il documento dica quello che i dati dicono, senza aggiungere né sommare.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const doc = fs.readFileSync(path.join(root, 'docs', 'CONFINI-YEMEN-PAKISTAN-1960.md'), 'utf8');
const data = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'population_1960.json'), 'utf8'));
const inizio = doc.indexOf('## Comparabilità demografica al 31 dicembre 1960');
const fine = doc.indexOf('## Limiti');
const sezione = doc.slice(inizio, fine);
const fonti = doc.slice(doc.indexOf('## Fonti'));
const rec = id => data.records.find(r => r.id === id);
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const pc = (num, den, dec) => (num / den * 100).toFixed(dec).replace('.', ',');

// cifre usate dal documento che non stanno nei dati del gioco (ricostruzioni moderne, vedute solo come frammenti)
const PROVINCE_1961 = { Punjab: 25463974, Sindh: 8367065, 'Khyber Pakhtunkhwa': 7578186, Balochistan: 1353484, Islamabad: 117669 };
const ATTUALI_1951 = 33740167;
const AZAD_KASHMIR_1961 = 1065000;
const PWT_PAKISTAN = { 1960: 46139105, 1961: 47358524 };
const YEMEN_MODERNO_1960 = [5116000, 5315351, 5532301, 5542000];

test('il documento ha la sezione sulla comparabilità con la regola, l\u2019esito, le tabelle e l\u2019elenco di ciò che è verificato e di ciò che è aperto', () => {
  assert.ok(inizio > 0 && fine > inizio, 'sezione mancante o fuori posto');
  for (const parte of [
    '**Regola.**', '**Esito.**', 'Nessuno dei quattro valori di partenza è cambiato',
    '### Che cosa dice ogni cifra: fonte, giorno, territorio',
    '### Che cosa dimostrano le fonti e che cosa è approssimazione della mappa o del file',
    '### Aritmetica rifatta', '### Un indizio, non una prova: ricostruzioni moderne (non sono dati d\'epoca)',
    '### Che cosa è stato verificato e che cosa resta aperto', '**Verificato in questo passo**', '**Aperto**',
    'nessuna geometria nuova in questo passo'
  ]) assert.ok(sezione.toLowerCase().includes(parte.toLowerCase()), `manca «${parte}»`);
});

test('ogni valore di partenza e ogni alternativa di Yemen e Pakistan nei dati compare nella tabella del documento con la stessa cifra', () => {
  for (const id of ['pak_w', 'pak_e', 'yem_n', 'yem_s']) {
    const r = rec(id);
    assert.ok(sezione.includes(`**${fmt(r.value)}**`) || sezione.includes(`: ${fmt(r.value)}**`), `${id}: valore di partenza ${fmt(r.value)} assente`);
    for (const a of r.alternative_values) assert.ok(sezione.includes(`↳ ${fmt(a.value)}`), `${id}: alternativa ${fmt(a.value)} assente dalla tabella`);
  }
  // il documento non scrive come alternativa una cifra che i dati non hanno
  const scritte = [...sezione.matchAll(/↳ (\d{1,3}(?:\.\d{3})+)/g)].map(m => Number(m[1].replace(/\./g, '')));
  const nei_dati = ['pak_w', 'pak_e', 'yem_n', 'yem_s'].flatMap(id => rec(id).alternative_values.map(a => a.value));
  assert.deepEqual([...scritte].sort((a, b) => a - b), [...nei_dati].sort((a, b) => a - b));
});

test('l\u2019aritmetica scritta nel documento è quella che risulta dai numeri', () => {
  const censW = 42978261, censE = 50853721;
  const west = rec('pak_w').value - censW, east = rec('pak_e').value - censE;
  assert.deepEqual([west, east], [2949739, 126279]);
  for (const riga of [
    `${fmt(rec('pak_w').value)} − ${fmt(censW)} =  ${fmt(west)}   (${fmt(west)} / ${fmt(censW)} = ${pc(west, censW, 1)}%)`,
    `${fmt(rec('pak_e').value)} − ${fmt(censE)} =    ${fmt(east)}   (${fmt(east)} / ${fmt(censE)} = ${pc(east, censE, 2)}%)`,
    `${fmt(censW)} + ${fmt(censE)} = ${fmt(censW + censE)}`
  ]) assert.ok(sezione.includes(riga), `riga assente o diversa: ${riga}`);
  assert.equal(censW + censE, 93831982);
  const totale = 93810000;
  assert.ok(Math.abs(censW + censE - totale) <= 22000 && pc(Math.abs(censW + censE - totale), totale, 2) === '0,02', 'somma dei due totali e totale del comunicato');

  const attuali = Object.values(PROVINCE_1961).reduce((x, y) => x + y, 0);
  assert.equal(attuali, 42880378);
  const piu = Object.entries(PROVINCE_1961).map(([n, v]) => `${n} ${fmt(v)}`).join(' + ');
  assert.ok(sezione.includes(`${piu} = ${fmt(attuali)}`), 'somma delle province');
  assert.ok(sezione.includes(`${fmt(censW)} − ${fmt(attuali)} = ${fmt(censW - attuali)}   (${pc(censW - attuali, attuali, 2)}%)`), 'differenza con la ricostruzione per confini attuali');

  // ordine di grandezza sul divario occidentale: non è una spiegazione e il documento lo dice
  const crescita = attuali / ATTUALI_1951, annua = Math.pow(crescita, 1 / 10) - 1, mese = Math.pow(1 + annua, 1 / 12) - 1;
  const persone = mese * attuali;
  assert.ok(sezione.includes(`${fmt(ATTUALI_1951)} → ${fmt(attuali)} = +${((crescita - 1) * 100).toFixed(1).replace('.', ',')}% in dieci anni ≈ ${(annua * 100).toFixed(2).replace('.', ',')}% l'anno`));
  assert.ok(sezione.includes(`un mese ≈ ${(mese * 100).toFixed(2).replace('.', ',')}% ≈ ${fmt(Math.round(persone / 1000) * 1000)} persone   → ${pc(persone, west, 1)}% del divario`));
  assert.ok(sezione.includes(`${fmt(AZAD_KASHMIR_1961)} → ${Math.round(AZAD_KASHMIR_1961 / west * 100)}% del divario`));
  const resto = west - AZAD_KASHMIR_1961 - persone;
  assert.ok(Math.round(resto / 1e5) / 10 === 1.8 && pc(resto, censW, 0) === '4', `resto ${resto}`);
  assert.match(sezione, /NON è una spiegazione, né un dato/);

  // Yemen del Sud: la somma è un ordine di grandezza dichiarato non adottato
  assert.equal(758300 + 155000, 913300);
  assert.ok(sezione.includes(`Protettorato 758.300 + Colonia 155.000 = 913.300   (${pc(1000000 - 913300, 1000000, 1)}% sotto 1.000.000)`));
  assert.match(sezione, /Yemen del Sud, ordine di grandezza \(NON adottato, NON un dato/);
  assert.equal((doc.match(/913\.300/g) || []).length, 1, '913.300 compare solo nel blocco dichiarato «non adottato»');
  const crescitaProt = 1000000 / 758300 - 1;
  assert.ok(sezione.includes(`+${(crescitaProt * 100).toFixed(1).replace('.', ',')}% in due anni e dieci mesi`));
  assert.equal(Math.round((Math.pow(1000000 / 758300, 1 / (2 + 10 / 12)) - 1) * 100), 10);
});

test('le ricostruzioni moderne sono dichiarate un indizio e non un dato, e gli scarti scritti sono quelli che risultano', () => {
  const v = rec('pak_w').value;
  const segno = x => (x < 0 ? '\u2212' : '+') + Math.abs(x).toFixed(1).replace('.', ',') + '%';
  assert.ok(sezione.includes(`${fmt(PWT_PAKISTAN[1960])} (1960) e ${fmt(PWT_PAKISTAN[1961])} (1961)`));
  assert.ok(sezione.includes(`${segno((v / PWT_PAKISTAN[1960] - 1) * 100)} sul 1960; ${segno((v / PWT_PAKISTAN[1961] - 1) * 100)} sul 1961`));
  const somma = rec('yem_n').value + rec('yem_s').value;
  assert.equal(somma, 6168000);
  const scarti = YEMEN_MODERNO_1960.map(x => (somma / x - 1) * 100);
  assert.ok(sezione.includes(`fra ${segno(Math.min(...scarti))} e ${segno(Math.max(...scarti))}`), 'intervallo degli scarti dello Yemen');
  for (const x of YEMEN_MODERNO_1960) {
    assert.ok(sezione.includes(fmt(x)), `ricostruzione ${fmt(x)} assente`);
    assert.ok(sezione.includes(segno((somma / x - 1) * 100)), `scarto per ${fmt(x)} assente`);
  }
  assert.match(sezione, /non sono fonti del 1960/);
  assert.match(sezione, /non dichiarano il territorio coperto/);
  assert.match(sezione, /cambiano con le versioni/);
  assert.match(sezione, /non cambiano nulla/);
  assert.match(sezione, /ipotesi e non risultati/);
  // nessuna ricostruzione moderna entra nei dati del gioco
  const nei_dati = data.records.flatMap(r => [r.value, ...r.alternative_values.map(a => a.value)]);
  for (const x of [...Object.values(PWT_PAKISTAN), ...YEMEN_MODERNO_1960]) assert.ok(!nei_dati.includes(x), `${x}: una ricostruzione moderna è finita nei dati`);
});

test('le fonti nuove dei dati stanno anche nell\u2019elenco delle fonti del documento, con l\u2019avvertenza sulla lettura', () => {
  for (const id of ['UN_NSGT_ADEN_1961', 'UN_A5446_ADD4_1963', 'UN_MIDEAST_VI1']) {
    const url = (data.meta.sources[id].match(/https:\/\/\S+/) || [])[0];
    assert.ok(url, `${id}: la fonte registrata non ha indirizzo`);
    assert.ok(fonti.includes(url), `${id}: ${url} non è nell'elenco delle fonti del documento`);
  }
  assert.match(fonti, /\*\*Lette nel secondo passo\*\*/);
  assert.match(fonti, /testo riconosciuto in modo imperfetto/);
  assert.match(fonti, /primi 100\.000 caratteri di circa 500\.000/);
  assert.match(fonti, /\*\*Non aperta\*\*.*volume I del censimento del Pakistan del 1961/s);
});

test('il documento dice che nessun valore di partenza è stato cambiato, che nessuna somma è stata adottata e che le cifre dell\u2019ONU sono letture di scansioni', () => {
  assert.match(sezione, /Se manca anche una sola delle tre, il valore resta quello dei file forniti/);
  assert.match(doc, /Il secondo passo non verifica nessun valore in più/);
  assert.match(doc, /scansioni con testo riconosciuto in modo imperfetto/);
  assert.ok(!/verificato:\s*true/i.test(sezione));
});
