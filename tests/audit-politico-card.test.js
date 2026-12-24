// Test unitario delle funzioni realmente usate dalla pagina; DOM minimo simulato.
// Non sostituisce le prove con Chromium in tests/browser/t17_stati.js e t2_panel.js.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'src/storia-alternativa-prototipo.html'), 'utf8');
const states = JSON.parse(fs.readFileSync(path.join(root, 'src/data/states_1960.json'), 'utf8'));
const embedded = JSON.parse(html.match(/<script type="application\/json" id="states-1960-data">([\s\S]*?)<\/script>/)[1]);
const start = html.indexOf('  const STATE_FLAG_TEXT = {');
const end = html.indexOf('  renderLegendNote();', start);
assert.ok(start !== -1 && end > start, 'sezione schede/legenda non individuata');
const kinds = { formale: 'Alleanza formale', orientamento: 'Orientamento geopolitico', status: 'Status politico-territoriale', cooperazione: 'Cooperazione o appartenenza politica', incerto: 'Non accertata' };
function setup() {
  const elements = {};
  const el = id => elements[id] ||= {
    textContent: '', lines: [], hidden: false,
    classList: { toggle(_name, hidden) { elements[id].hidden = hidden; } }
  };
  Object.defineProperty(el('pp-statenote'), 'textContent', {
    set(text) { this.lines = []; this._text = text; },
    get() { return this._text; }
  });
  const countries = Object.fromEntries(embedded.states.map(r => [r.id, { capital: r.capital, alliance: r.alliance, record: r }]));
  const ctx = vm.createContext({ STATES: embedded, countries, el, popAppend(box, tag, body, label) { box.lines.push([tag, label, body]); } });
  // Nessun codice della funzione sotto test è riscritto o duplicato.
  vm.runInContext(html.slice(start, end) + '\nrenderLegendNote();', ctx);
  return { ctx, el, elements };
}
const mark = (v, checked, text) => checked || /da verificare/i.test(v) ? v : v + ' (' + text + ')';
test('audit politico: tutte le schede usano dati, fonti, tipo e stato di verifica corretti', () => {
  const { ctx, el } = setup();
  for (const r of states.states) {
    for (const province of [
      { owner: r.id, capital: r.capital, capitalOf: r.id },
      { owner: r.id, capital: 'da verificare', capitalOf: null }
    ]) {
      ctx.fillStateCard(province);
      assert.equal(ctx.capoluogoText(province), province.capitalOf ? mark(r.capital, r.capital_verified, 'non verificato') : 'da verificare', r.id);
      assert.equal(el('pp-statecap-row').hidden, province.capital === r.capital, r.id);
      assert.equal(el('pp-statecap').textContent, mark(r.capital, r.capital_verified, 'non verificata'), r.id);
      assert.equal(el('pp-statealliance').textContent, mark(r.alliance, r.alliance_verified, 'non verificata'), r.id);
      assert.equal(el('pp-statedet').hidden, false, r.id);
      const note = Object.fromEntries(el('pp-statenote').lines.map(([, label, body]) => [label, body]));
      assert.equal(note['Fonte della capitale:'], states.meta.sources[r.capital_source_id], r.id);
      assert.equal(note["Fonte dell'etichetta:"], states.meta.sources[r.alliance_source_id], r.id);
      assert.equal(note['Verifica della capitale:'], r.capital_verified ? 'verificata' : 'non verificata', r.id);
      assert.equal(note["Verifica dell'etichetta:"], r.alliance_verified ? 'verificata' : 'non verificata', r.id);
      assert.equal(note['Natura dell’etichetta:'], kinds[r.alliance_kind], r.id);
      assert.equal(note['Nota:'], r.note || undefined, r.id);
    }
  }
});
test('audit politico: legenda calcolata sui record effettivi; sulla base restano tre casi aperti', () => {
  const { el } = setup();
  const all=states.states; const n=all.length, caps=all.filter(r=>r.capital_verified).length, labels=all.filter(r=>r.alliance_verified).length, formal=all.filter(r=>r.alliance_verified && r.alliance_kind==='formale').length;
  assert.equal(el('legendNote').textContent, 'Capitali verificate: '+caps+' su '+n+'. Etichette politico-militari verificate: '+labels+' su '+n+' (di cui '+formal+' alleanze formali). Le altre restano non verificate. I colori sono raggruppamenti di gioco, non appartenenze giuridiche.');
  assert.deepEqual(states.states.filter(r => !r.expansion && !r.capital_verified).map(r => r.id).sort(), ['BTN', 'OMN']);
  assert.deepEqual(states.states.filter(r => !r.expansion && !r.alliance_verified).map(r => r.id).sort(), ['ISR']);
});
