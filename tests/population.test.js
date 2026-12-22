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
    yem_n: [5168000, 5000000], yem_s: [1000000, 155000, 758300, 1000000, 375000]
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

// ——— Comparabilità al 31 dicembre 1960 (Yemen e Pakistan) ———
// Regola del lavoro: un valore di partenza cambia solo con una fonte, una data e un territorio comparabili.
// Finché manca una delle tre cose il valore resta quello dei file forniti e la cifra nuova entra come «Altro valore» con la sua nota.
const rec = id => data.records.find(r => r.id === id);
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const pc = (num, den, dec) => (num / den * 100).toFixed(dec).replace('.', ',');
const alt = (id, value) => rec(id).alternative_values.find(a => a.value === value);

test('Yemen e Pakistan: i quattro valori di partenza sono ancora quelli dei file forniti, senza data e non verificati', () => {
  const atteso = { pak_w: 45928000, pak_e: 50980000, yem_n: 5168000, yem_s: 1000000 };
  for (const [id, valore] of Object.entries(atteso)) {
    const r = rec(id);
    assert.equal(r.value, valore, `${id}: il valore di partenza è cambiato senza una fonte comparabile`);
    assert.equal(r.source_id, 'FILE_B_UNSPECIFIED', `${id}: la fonte del valore di partenza non può essere cambiata senza aprire la fonte`);
    assert.equal(r.verified, false, `${id}: nessuna fonte primaria del valore di partenza è stata aperta`);
    assert.ok(!r.reference_date, `${id}: il valore di partenza non ha una data propria`);
    assert.ok(r.perimeter, `${id}: il perimetro dichiarato dal file resta indicato`);
  }
});

test('Yemen e Pakistan: ogni valore alternativo dichiara fonte registrata, giorni di riferimento e territorio coperto', () => {
  const attese = {
    pak_w: { 42978261: ['PAK_CENSUS_1961', [/12–31 gennaio 1961/, /un mese dopo il 31 dicembre 1960/, /non sono stati riletti/, /esclude, tra gli altri, Jammu e Kashmir, Gilgit e Baltistan/, /Azad Kashmir e Gilgit-Baltistan erano amministrate dal Pakistan/, /volume I del censimento non è stato aperto/]] },
    pak_e: { 50853721: ['PAK_CENSUS_1961', [/12–31 gennaio 1961/, /un mese dopo il 31 dicembre 1960/, /l’intera provincia del Pakistan orientale/, /contorni del Bangladesh di oggi/, /non sono stati riletti \(il volume I del censimento non è stato aperto\)/, /Non sostituisce un valore al 31 dicembre 1960/]] },
    yem_n: { 5000000: ['UN_MIDEAST_VI1', [/tre cifre/, /non è dimostrata/, /Non è un censimento/]] },
    yem_s: {
      155000: ['UN_MIDEAST_VI1', [/sola Colonia di Aden per il 1960/, /il giorno di riferimento non risulta/, /138\.441/, /esclusi Perim e le isole Kuria Muria, ma non dice se il conteggio le comprendesse/]],
      758300: ['UN_NSGT_ADEN_1961', [/«alla fine del 1960»/, /solo Protettorato di Aden/, /Socotra compresa/, /Esclude la Colonia di Aden/, /non si somma/, /l’unica cifra trovata con una data compatibile con il 31 dicembre 1960/]],
      1000000: ['UN_A5446_ADD4_1963', [/8 ottobre 1963/, /senza data di riferimento/, /No census has ever been taken/, /non è dimostrato che valga per il 1961 né per il 31 dicembre 1960/, /non sommare stime di anni diversi/]],
      375000: ['HANSARD_1960_FEDERATION', [/10 maggio 1960/, /Perimetro parziale/, /non si somma/]]
    }
  };
  for (const [id, perValore] of Object.entries(attese)) {
    const alternative = rec(id).alternative_values;
    assert.equal(alternative.length, Object.keys(perValore).length, `${id}: alternative diverse da quelle documentate`);
    for (const [valore, [fonte, parti]] of Object.entries(perValore)) {
      const a = alt(id, Number(valore));
      assert.ok(a, `${id}: manca l’alternativa ${valore}`);
      assert.equal(a.source_id, fonte, `${id} ${valore}: fonte`);
      assert.ok(sources.includes(a.source_id), `${id} ${valore}: fonte non registrata`);
      for (const re of parti) assert.match(a.note, re, `${id} ${valore}: nella nota manca ${re}`);
    }
  }
});

test('Yemen e Pakistan: le fonti ONU e censuarie delle alternative hanno un indirizzo e dicono come sono state lette', () => {
  const s = data.meta.sources;
  assert.match(s.UN_NSGT_ADEN_1961, /ST\/TRI\/B\.1962\/1.*Colonia p\. 1, Protettorato p\. 12.*riconoscimento ottico dei caratteri.*https:\/\/digitallibrary\.un\.org\//);
  assert.match(s.UN_A5446_ADD4_1963, /A\/5446\/Add\.4, 8 ottobre 1963.*par\. 4 e 5.*par\. 34.*https:\/\/digitallibrary\.un\.org\//);
  assert.match(s.UN_MIDEAST_VI1, /tav\. VI-1.*https:\/\//);
  assert.match(s.PAK_CENSUS_1961, /https:\/\//);
  for (const id of ['UN_NSGT_ADEN_1961', 'UN_A5446_ADD4_1963']) assert.ok(Object.values(data.records).some(r => r.alternative_values.some(a => a.source_id === id)), `${id}: fonte registrata e mai usata`);
});

test('Pakistan: le differenze citate nelle note sono quelle che risultano dai numeri del file (aritmetica rifatta)', () => {
  const censW = alt('pak_w', 42978261).value, censE = alt('pak_e', 50853721).value;
  const west = rec('pak_w').value - censW, east = rec('pak_e').value - censE;
  assert.equal(west, 2949739);
  assert.equal(east, 126279);
  assert.ok(rec('pak_w').note.includes(`${fmt(west)} (${pc(west, censW, 1)}%)`), 'nota di pak_w: scarto rispetto al censimento');
  assert.ok(rec('pak_e').note.includes(`${fmt(east)} (${pc(east, censE, 2)}%)`), 'nota di pak_e: scarto rispetto al censimento');
  assert.equal(pc(west, censW, 1), '6,9');
  assert.equal(pc(east, censE, 2), '0,25');
  // ricostruzione per confini attuali (Wikipedia, «Demographics of Pakistan», tabella delle province, 1961)
  const province = { Punjab: 25463974, Sindh: 8367065, 'Khyber Pakhtunkhwa': 7578186, Balochistan: 1353484, Islamabad: 117669 };
  const attuali = Object.values(province).reduce((x, y) => x + y, 0);
  assert.equal(attuali, 42880378);
  const diff = censW - attuali;
  assert.equal(diff, 97883);
  assert.ok(alt('pak_w', censW).note.includes(`${fmt(attuali)} per il 1961, cioè ${fmt(diff)} in meno (${pc(diff, attuali, 2)}%)`), 'nota dell’alternativa di pak_w: ricostruzione per confini attuali');
  assert.equal(pc(diff, attuali, 2), '0,23');
});

test('Yemen del Sud: le cifre del Protettorato e della Colonia non sono sommate nei dati e la nota dice perché', () => {
  const yem = rec('yem_s');
  // nessuna somma fra stime di fonti diverse è registrata come valore o scritta nei testi che arrivano nella pagina
  const somme = [758300 + 155000, 758300 + 138441, 1000000 + 155000, 550000 + 450000 + 155000];
  for (const r of data.records) for (const a of r.alternative_values) assert.ok(!somme.includes(a.value), `${r.id}: ${a.value} sarebbe una somma di stime di fonti diverse`);
  const testo = JSON.stringify(yem);
  for (const n of somme) assert.ok(!testo.includes(fmt(n)), `yem_s: «${fmt(n)}» è una somma non dichiarata dalle fonti`);
  assert.match(yem.note, /Confronto al 31 dicembre 1960: solo il Protettorato ha una stima datata «alla fine del 1960» \(758\.300, governo britannico, via ONU\)/);
  assert.match(yem.note, /per la Colonia l’ONU dà 155\.000 per il 1960 \(stima\) e il censimento del 1955 contò 138\.441/);
  assert.match(yem.note, /fino al 1959 Perim e le Kuria Muria erano comprese nella Colonia; da allora sono amministrate direttamente dal Governatore di Aden/);
  assert.match(yem.note, /Kamaran, amministrata anch’essa dal Governatore, non fece mai parte né della Colonia né del Protettorato: ONU, A\/5446\/Add\.4; Socotra fa parte del Protettorato: ONU, ST\/TRI\/B\.1962\/1/);
  assert.match(yem.note, /le cifre non si sommano e 1\.000\.000 resta il valore di partenza, non verificato e arrotondato/);
  // 550.000 + 450.000 = 1.000.000: la stima del 1963 è del solo Protettorato, non di «Aden e protettorati»
  assert.equal(550000 + 450000, 1000000);
  const a63 = alt('yem_s', 1000000);
  assert.ok(a63.note.includes('550.000') && a63.note.includes('450.000'));
  assert.match(a63.note, /Non è il totale di Colonia e Protettorato/);
  // le quote del Protettorato (54% occidentale, 46% orientale) sono quelle dichiarate dalla fonte del 1961, non un calcolo nostro
  assert.match(alt('yem_s', 758300).note, /circa il 54% nell’area occidentale e il 46% nell’orientale/);
});

test('Yemen e Pakistan: i flag dicono ciò che il dato è (stime discordanti, perimetro parziale), senza dichiarare verificato nulla', () => {
  assert.deepEqual(rec('pak_w').flags, ['etichetta_corretta', 'perimetro_parziale', 'valori_discordanti']);
  assert.deepEqual(rec('pak_e').flags, ['perimetro_parziale']);
  assert.deepEqual(rec('yem_n').flags, ['entita_multiple_su_una_mappa']);
  assert.deepEqual(rec('yem_s').flags, ['status_corretto', 'cifra_arrotondata', 'entita_multiple_su_una_mappa', 'valori_discordanti', 'solo_stime']);
  for (const id of ['yem_n', 'yem_s']) assert.equal(rec(id).aggregation, 'show_not_sum', `${id}: i due valori dello Yemen si mostrano, non si sommano`);
});
