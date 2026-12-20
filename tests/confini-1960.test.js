// Riferimenti cartografici del 1960 (Pakistan e Yemen): la pagina non contiene linee disegnate a mano.
//  - i contorni di Azad Kashmir e Gilgit-Baltistan nella pagina sono quelli che scripts/riferimenti-kashmir.js ricava dalla copia fedele
//    dei due elementi Natural Earth (tests/fixtures/natural-earth-kashmir-admin1.geojson);
//  - stanno quasi per intero dentro l'ala occidentale del Pakistan disegnata dalla mappa e non sconfinano negli altri Stati;
//  - il tratto dello Yemen resta quello documentato, senza altre linee;
//  - il livello è solo disegno: non tocca province, proprietari, controllori o salvataggi.
// Senza browser (la prova nel browser è in tests/browser/t16_popolazione.js). Esegui con: node --test
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const { UNITA, TOLLERANZA, estrai, leggiDallaPagina } = require('../scripts/riferimenti-kashmir.js');

const root = path.join(__dirname, '..');
const pagina = fs.readFileSync(path.join(root, 'src', 'storia-alternativa-prototipo.html'), 'utf8');
const fileFixture = path.join(root, 'tests', 'fixtures', 'natural-earth-kashmir-admin1.geojson');
const fixture = JSON.parse(fs.readFileSync(fileFixture, 'utf8'));
const script = path.join(root, 'scripts', 'riferimenti-kashmir.js');
const copia = o => JSON.parse(JSON.stringify(o));

test('la fixture è la copia fedele delle due unità Natural Earth e dice da dove viene', () => {
  const p = fixture.provenienza;
  assert.match(p.origine, /^https:\/\/github\.com\/nvkelso\/natural-earth-vector$/);
  assert.match(p.commit, /^[0-9a-f]{40}$/);
  assert.match(p.sha256_del_file_intero, /^[0-9a-f]{64}$/);
  assert.match(p.licenza, /Pubblico dominio/);
  assert.deepStrictEqual(fixture.features.map(f => f.properties.iso_3166_2).sort(), ['PK-GB', 'PK-JK']);
  for (const f of fixture.features) {
    assert.strictEqual(f.geometry.type, 'Polygon', f.properties.iso_3166_2);
    assert.strictEqual(f.geometry.coordinates.length, 1, 'un solo anello');
    // la geometria è quella originale, non già semplificata: centinaia di punti per anello
    assert.ok(f.geometry.coordinates[0].length > 300, `${f.properties.iso_3166_2}: ${f.geometry.coordinates[0].length} punti`);
  }
});

test('i contorni nella pagina sono quelli che lo script ricava dalla fixture (nessuna linea a mano)', () => {
  const attesi = estrai(fixture);
  const inPagina = leggiDallaPagina(pagina);
  assert.deepStrictEqual(inPagina.map(u => [u.id, u.nome]), UNITA.map(u => [u.id, u.nome]));
  for (const u of inPagina) assert.deepStrictEqual(u.anello, attesi[u.id], `${u.id}: diverso dall'uscita dello script`);
});

test('lo script con --controlla esce con 0 se la pagina coincide e con 1 se non coincide (guasto messo apposta)', () => {
  const bene = spawnSync(process.execPath, [script, fileFixture, '--controlla'], { encoding: 'utf8' });
  assert.strictEqual(bene.status, 0, bene.stdout + bene.stderr);
  assert.match(bene.stdout, /coincidono/);
  const male = spawnSync(process.execPath, [script, fileFixture, '--tolleranza=0.05', '--controlla'], { encoding: 'utf8' });
  assert.strictEqual(male.status, 1, 'un\'altra tolleranza deve dare contorni diversi da quelli della pagina');
  assert.match(male.stdout, /DIFFERENZA/);
});

test('lo script si ferma se manca un\'unità o se la geometria non è quella attesa (nessun contorno inventato)', () => {
  const senzaGB = copia(fixture); senzaGB.features = senzaGB.features.filter(f => f.properties.iso_3166_2 !== 'PK-GB');
  assert.throws(() => estrai(senzaGB), /PK-GB.*trovate 0/);
  const doppia = copia(fixture); doppia.features.push(copia(doppia.features[0]));
  assert.throws(() => estrai(doppia), /una sola unità/);
  const multi = copia(fixture); const f = multi.features[0]; f.geometry = { type: 'MultiPolygon', coordinates: [f.geometry.coordinates] };
  assert.throws(() => estrai(multi), /Polygon/);
  const buco = copia(fixture); buco.features[1].geometry.coordinates.push(buco.features[1].geometry.coordinates[0].slice(0, 5));
  assert.throws(() => estrai(buco), /un solo anello/);
});

test('i contorni sono utilizzabili: pochi vertici, senza ripetizioni, a tre decimali, nell\'area attesa', () => {
  assert.strictEqual(TOLLERANZA, 0.01);
  const attesi = { 'azad-kashmir': { lon: [73.3, 75.3], lat: [32.7, 35.2] }, 'gilgit-baltistan': { lon: [72.4, 77.1], lat: [34.4, 37.1] } };
  for (const u of leggiDallaPagina(pagina)) {
    assert.ok(u.anello.length >= 50 && u.anello.length <= 400, `${u.id}: ${u.anello.length} vertici`);
    u.anello.forEach(([lon, lat], n) => {
      assert.strictEqual(Math.round(lon * 1000) / 1000, lon, `${u.id}: longitudine a più di tre decimali`);
      assert.strictEqual(Math.round(lat * 1000) / 1000, lat, `${u.id}: latitudine a più di tre decimali`);
      assert.ok(lon >= attesi[u.id].lon[0] && lon <= attesi[u.id].lon[1] && lat >= attesi[u.id].lat[0] && lat <= attesi[u.id].lat[1], `${u.id}: punto fuori area ${lon},${lat}`);
      if (n) assert.ok(lon !== u.anello[n - 1][0] || lat !== u.anello[n - 1][1], `${u.id}: punto ripetuto di seguito`);
    });
  }
});

// ---- geometria rispetto alla mappa della pagina ----
function mappaDellaPagina() {
  const i = pagina.indexOf('window.MAP_SVG = {');
  const j = pagina.indexOf('\n};', i);
  assert.ok(i > 0 && j > i, 'MAP_SVG non trovato');
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(pagina.slice(i, j + 3), ctx, { timeout: 5000 });
  return ctx.window.MAP_SVG;
}
function proiezione() {
  const i = pagina.indexOf('const MAPPROJ = ');
  const j = pagina.indexOf('\n', pagina.indexOf('const geoToMap = ', i));
  assert.ok(i > 0 && j > i, 'proiezione non trovata');
  return vm.runInNewContext(pagina.slice(i, j) + '\n;geoToMap', {}, { timeout: 2000 });
}
function unitaRegione() {
  const marca = 'const REGION_UNITS = [';
  const i = pagina.indexOf(marca);
  const j = pagina.indexOf('\n  ];', i);
  assert.ok(i > 0 && j > i, 'REGION_UNITS non trovato');
  return vm.runInNewContext('(' + pagina.slice(i + marca.length - 1, j + 4) + ')', {}, { timeout: 2000 });
}
const punti = s => s.trim().split(/\s+/).map(p => p.split(',').map(Number));
const area = poli => Math.abs(poli.reduce((t, [x, y], n) => { const [x2, y2] = poli[(n + 1) % poli.length]; return t + (x * y2 - x2 * y); }, 0) / 2);
function dentro([x, y], poli) {
  let d = false;
  for (let n = 0, m = poli.length - 1; n < poli.length; m = n++) {
    const [xi, yi] = poli[n], [xj, yj] = poli[m];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d;
  }
  return d;
}
const conBox = poli => { const xs = poli.map(p => p[0]), ys = poli.map(p => p[1]); return { poli, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
const dentroUno = (p, lista) => lista.some(b => p[0] >= b.x0 && p[0] <= b.x1 && p[1] >= b.y0 && p[1] <= b.y1 && dentro(p, b.poli));

test('i contorni stanno quasi per intero nell\'ala occidentale del Pakistan disegnata dalla mappa e non sconfinano negli altri Stati', () => {
  assert.ok(pagina.includes("(u[5] <= 14 ? WING_UNITS.PAK_W : WING_UNITS.PAK_E)"), 'la regola che divide le due ali è cambiata: aggiornare la prova');
  const ovest = unitaRegione().filter(u => u[2] === 'PAK' && u[5] <= 14).map(u => u[0]);
  assert.ok(ovest.length >= 8, `unità dell'ala occidentale: ${ovest.join(',')}`);
  const M = mappaDellaPagina(), geoToMap = proiezione();
  const celleOvest = [], altre = [];
  for (const [id, lista] of Object.entries(M.provincePolys)) for (const s of lista) (ovest.includes(id) ? celleOvest : altre).push(conBox(punti(s)));
  assert.ok(celleOvest.length >= ovest.length, 'celle dell\'ala occidentale non trovate');
  let totale = 0, inOvest = 0, inAltre = 0, areaContorni = 0;
  for (const u of leggiDallaPagina(pagina)) {
    const poli = u.anello.map(([lon, lat]) => { const p = geoToMap(lat, lon); return [p.x, p.y]; });
    areaContorni += area(poli);
    const b = conBox(poli);
    for (let x = b.x0; x <= b.x1; x += 0.5) for (let y = b.y0; y <= b.y1; y += 0.5) {
      if (!dentro([x, y], poli)) continue;
      totale++;
      if (dentroUno([x, y], celleOvest)) inOvest++; else if (dentroUno([x, y], altre)) inAltre++;
    }
  }
  assert.ok(totale > 10000, `punti campionati: ${totale}`);
  assert.ok(inOvest / totale >= 0.97, `dentro l'ala occidentale: ${(100 * inOvest / totale).toFixed(1)}%`);
  assert.ok(inAltre / totale <= 0.03, `dentro altri Stati: ${(100 * inAltre / totale).toFixed(1)}%`);
  const quota = areaContorni / celleOvest.reduce((t, b) => t + area(b.poli), 0);
  assert.ok(quota > 0.07 && quota < 0.12, `quota dei contorni sull'ala occidentale: ${(100 * quota).toFixed(1)}%`);
});

test('Yemen: il tratto documentato resta di 15 punti e non c\'è nessun\'altra linea', () => {
  const marca = 'const westBoundary = ';
  const i = pagina.indexOf(marca);
  const j = pagina.indexOf(';\n', i);
  const tratto = vm.runInNewContext(pagina.slice(i + marca.length, j), {}, { timeout: 2000 });
  assert.strictEqual(tratto.length, 15);
  assert.strictEqual((pagina.match(/add\('polyline'/g) || []).length, 1, 'il livello ha una sola polilinea (il tratto dello Yemen)');
  assert.ok(pagina.includes('Oltre il tratto già disegnato non è stata aggiunta alcuna linea'), 'il testo di aiuto deve dire che il tratto non è stato prolungato');
});

test('il livello è solo disegno: non tocca province, proprietari, controllori o salvataggi', () => {
  const i = pagina.indexOf('function buildHistorical1960Layer()');
  const j = pagina.indexOf('\n  }\n', i);
  const codice = pagina.slice(i, j);
  for (const vietato of ['provinces[', 'countries[', '.owner', '.controller', 'saveGame', 'buildSavePayload', 'localStorage', 'state.', 'fetch(']) {
    assert.ok(!codice.includes(vietato), `il livello storico usa «${vietato}»`);
  }
});

test('il testo di aiuto dice che cosa sono i contorni: moderni, semplificati, non la linea del 1949, senza riconoscere rivendicazioni', () => {
  for (const frase of ['contorni moderni e semplificati (Natural Earth, pubblico dominio)', 'non la linea di cessate il fuoco del 1949',
    'non indicano il riconoscimento di rivendicazioni territoriali', 'Anche Junagadh e Manavadar erano escluse dal censimento, ma non sono disegnate']) {
    assert.ok(pagina.includes(frase), `nel testo di aiuto manca: ${frase}`);
  }
});
