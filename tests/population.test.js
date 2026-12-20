// Esegui con: node --test tests/
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const data = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'population_1960.json'), 'utf8')
);
const sources = Object.keys(data.meta.sources);

test('ogni record ha una fonte registrata', () => {
  for (const r of data.records) {
    assert.ok(sources.includes(r.source_id), `${r.id}: source_id non registrato (${r.source_id})`);
  }
});

test('i valori sono interi positivi', () => {
  for (const r of data.records) {
    assert.ok(Number.isInteger(r.value) && r.value > 0, `${r.id}: value non valido`);
    for (const a of r.alternative_values) {
      assert.ok(Number.isInteger(a.value) && a.value > 0, `${r.id}: alternativa non valida`);
    }
  }
});

test('gli id sono univoci', () => {
  const ids = data.records.map(r => r.id);
  assert.strictEqual(new Set(ids).size, ids.length);
});

test('un map_id condiviso richiede aggregation=show_not_sum', () => {
  const byMap = {};
  for (const r of data.records) {
    if (!r.map_id) continue;
    (byMap[r.map_id] = byMap[r.map_id] || []).push(r);
  }
  for (const [mapId, list] of Object.entries(byMap)) {
    if (list.length > 1) {
      assert.ok(list.every(r => r.aggregation === 'show_not_sum'), `${mapId}: record multipli senza show_not_sum`);
    }
  }
});

test('uno status revisionato deve avere una nota o un flag', () => {
  for (const r of data.records) {
    if (r.status_origin === 'revisione') {
      assert.ok(r.flags.length > 0 || r.note, `${r.id}: revisione senza motivazione`);
    }
  }
});

test('nessun valore verificato=true senza fonte primaria', () => {
  for (const r of data.records) {
    if (r.verified) assert.notStrictEqual(r.source_id, 'UN_VIA_JETPUNK', `${r.id}: JetPunk non e fonte primaria`);
  }
});

test('il totale storico sovietico non è un record territoriale', () => {
  const ref = data.meta.soviet_union_reference;
  const russia = data.records.find(r => r.map_id === 'URSS');
  assert.equal(ref.value, 216151000);
  assert.equal(russia.value, 120554000);
  assert.equal(russia.reference_date, ref.reference_date);
  assert.equal(ref.reference_date, '1961-01-01');
  assert.equal(russia.source_id, ref.source_id);
  assert.ok(!data.records.some(r => r.value === ref.value));
});

test('Pakistan e Yemen: cifre di scenario ancora non verificate, fonti alternative registrate', () => {
  const expected = {
    pak_w: [45928000, 42978261], pak_e: [50980000, 50853721],
    yem_n: [5168000, 5000000], yem_s: [1000000, 155000, 1000000, 375000]
  };
  for (const [id, values] of Object.entries(expected)) {
    const row = data.records.find(r => r.id === id);
    assert.deepEqual([row.value, ...row.alternative_values.map(a => a.value)], values);
    assert.equal(row.verified, false);
    for (const a of row.alternative_values) assert.ok(sources.includes(a.source_id));
  }
});

test('le 15 stime territoriali sovietiche riconciliano il totale senza duplicarlo', () => {
  const territories = data.records.filter(r => r.source_id === 'USSR_YEARBOOK_1960');
  assert.equal(territories.length, 15);
  assert.equal(new Set(territories.map(r => r.map_id)).size, 15);
  assert.ok(territories.every(r => r.reference_date === '1961-01-01' && r.value % 1000 === 0));
  assert.equal(territories.reduce((acc,r) => acc+r.value, 0), data.meta.soviet_union_reference.value);
  for (const id of ['EST','LVA','LTU']) {
    assert.match(territories.find(r => r.map_id === id).note, /non equivale al riconoscimento/);
  }
});

test('un valore verificato ha la sua data e una fonte registrata', () => {
  for (const r of data.records) {
    if (!r.verified) continue;
    assert.match(r.reference_date || '', /^\d{4}-\d{2}-\d{2}$/, `${r.id}: verificato ma senza data`);
    assert.ok(sources.includes(r.source_id), `${r.id}: fonte non registrata`);
  }
});

test('Israele: popolazione al 31 dicembre 1960 da una fonte d\u2019epoca; il valore del secondo CSV resta tracciato', () => {
  const isr = data.records.find(r => r.id === 'isr');
  assert.equal(isr.value, 2150400);
  assert.equal(isr.verified, true);
  assert.equal(isr.reference_date, '1960-12-31');
  assert.equal(isr.source_id, 'BOI_1961_T8');
  assert.match(data.meta.sources.BOI_1961_T8, /Bank of Israel, Annual Report 1961.*https:\/\//);
  assert.deepEqual(isr.alternative_values.map(a => a.value), [2117000]);
  assert.match(isr.alternative_values[0].note, /media del 1960/);
  assert.match(isr.perimeter, /senza Cisgiordania, Gerusalemme Est e Gaza/);
  const legacy = data.meta.legacy_map_values.ISR;
  assert.equal(legacy.value, 2114000);
  assert.ok(sources.includes(legacy.source_id));
});

test('Cipro, Kuwait, Libano, Giordania: valori di partenza invariati e non verificati; le cifre datate sono alternative con la loro nota', () => {
  const atteso = { cyp: [573000, 580000, 573566, 574013], kwt: [321000, 321621], lbn: [1900000, 1411416, 1794406], jor: [933000] };
  for (const [id, valori] of Object.entries(atteso)) {
    const r = data.records.find(x => x.id === id);
    assert.deepEqual([r.value, ...r.alternative_values.map(a => a.value)], valori, id);
    assert.equal(r.verified, false, `${id}: la fonte primaria non è stata aperta`);
    assert.ok(!r.reference_date, `${id}: il valore di partenza non ha una data propria`);
    for (const a of r.alternative_values) {
      assert.ok(sources.includes(a.source_id), `${id}: fonte non registrata (${a.source_id})`);
      assert.ok(a.note && a.note.length > 20, `${id}: alternativa senza nota (data, perimetro)`);
    }
  }
  const get = id => data.records.find(r => r.id === id);
  assert.ok(get('cyp').flags.includes('valori_discordanti'));
  assert.match(get('cyp').alternative_values[1].note, /11 dicembre 1960/);
  assert.match(get('kwt').alternative_values[0].note, /maggio 1961.*non è il valore al 31 dicembre 1960/);
  assert.deepEqual(get('lbn').flags, ['cifra_arrotondata', 'valori_discordanti', 'solo_stime']);
  assert.match(get('jor').perimeter, /Da verificare/);
  assert.ok(get('jor').flags.includes('perimetro_da_verificare'));
  assert.match(get('jor').note, /18 novembre 1961/);
});

test('Pakistan occidentale: il perimetro del censimento del 1961 è documentato con la sua fonte, senza cambiare il valore', () => {
  const pak = data.records.find(r => r.id === 'pak_w');
  assert.equal(pak.value, 45928000);
  assert.equal(pak.verified, false);
  assert.match(data.meta.sources.KROTKI_1961_PDR, /Krotki.*Pakistan Development Review.*https:\/\//);
  const nota = pak.alternative_values[0].note;
  for (const parte of ['31 gennaio 1961', 'Jammu e Kashmir', 'Gilgit e Baltistan', 'Junagadh e Manavadar', 'Krotki']) assert.ok(nota.includes(parte), `manca «${parte}»`);
});

test('Yemen del Sud: la stima della Federazione è parziale e non si somma', () => {
  const yem = data.records.find(r => r.id === 'yem_s');
  const fed = yem.alternative_values.find(a => a.value === 375000);
  assert.equal(fed.source_id, 'HANSARD_1960_FEDERATION');
  assert.match(fed.note, /Perimetro parziale/);
  assert.match(data.meta.sources.HANSARD_1960_FEDERATION, /10 maggio 1960.*https:\/\//);
  assert.match(yem.note, /non fu demarcata per intero/);
  assert.match(yem.note, /trattato del 1934.*entro il 1974/);
  assert.match(yem.note, /rivendicava la sovranità su Aden \(27 novembre 1957\)/);
});
