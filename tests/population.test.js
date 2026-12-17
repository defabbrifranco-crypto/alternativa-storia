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
    yem_n: [5168000, 5000000], yem_s: [1000000, 155000, 1000000]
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
