// Prove del motore economico isolato (src/economia/motore.js), senza pagina e senza browser: nessun modello, nessuna rete.
// Il motore è una funzione pura sui dati: gli stessi dati e le stesse decisioni danno sempre gli stessi mesi.
// Esegui con: node --test tests/economia.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const SRC = fs.readFileSync(process.env.ECO_SRC || path.join(root, 'src', 'economia', 'motore.js'), 'utf8');   // ECO_SRC: only for the deliberate-fault runs
const ECO = vm.runInNewContext(SRC + '\n;ECO');           // the engine lives in its own context, as in the page
const J = x => JSON.parse(JSON.stringify(x));              // plain copy: objects of another context do not compare with deepStrictEqual
const SC = 'ottocento';
const S = ECO.SCENARIOS[SC];
const RES = ['grano', 'carbone', 'ferro'];
const fresh = () => ECO.create(SC);
const adv = (e, weeks) => ECO.advance(e, weeks);
const months = (e, n) => adv(e, 4 * n).e;
const near = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg || ''} ${a} ≠ ${b}`);
const same = (a, b, msg) => assert.deepStrictEqual(J(a), J(b), msg);
// a small deterministic generator, so that the random walks are the same on every machine
const lcg = seed => { let s = seed >>> 0; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
const ids = Object.keys(S.offers);

// --- the data ---------------------------------------------------------------------------------------------------------------

test('i dati dello scenario sono coerenti e ci sono solo grano, carbone e ferro', () => {
  same(ECO.selfCheck(), []);
  assert.deepStrictEqual(J(ECO.RESOURCES), RES);
  assert.deepStrictEqual(Object.keys(S.resources), RES);
  assert.strictEqual(S.year, '1862');
  assert.match(S.nation, /fantasia/);
  assert.match(S.premise, /illustrativi/);
});

test('la partenza ha le scorte, il tesoro e i tre accordi di base dello scenario', () => {
  const e = fresh();
  assert.strictEqual(e.m, 0); assert.strictEqual(e.w, 0); assert.strictEqual(e.ration, 0);
  for (const x of RES) assert.strictEqual(e.stock[x], S.resources[x].stock, x);
  assert.strictEqual(e.treasury, S.treasury);
  same(Object.keys(e.offers).sort(), ['brenna-carbone', 'marenna-grano', 'torvia-ferro']);
  for (const id in e.offers) assert.strictEqual(e.offers[id].s, 'confermata');
  assert.strictEqual(ECO.create('inesistente'), null);
});

test('il primo mese: produzione, importazioni e consumi di ogni risorsa tornano', () => {
  const p = ECO.step(fresh());
  const r = p.rec;
  assert.strictEqual(r.k, 1);
  assert.deepStrictEqual(J(r.prod), { grano: 80, carbone: 40, ferro: 40 });
  assert.deepStrictEqual(J(r.imp), { grano: 20, carbone: 60, ferro: 10 });
  assert.deepStrictEqual(J(r.stock), { grano: 155, carbone: 120, ferro: 65 });   // civil 95 / 20 / 0, industry 0 / 80 / 45
  assert.strictEqual(r.activity, 100);
  assert.strictEqual(r.prices, 52);                                               // 30 + 12 + 10
  assert.strictEqual(r.treasury, 408);                                            // 400 + 90 + 90 − 120 − 52
  assert.strictEqual(p.e.m, 1);
  same(r.events, []);                                                             // the opening agreements are not news
});

// --- the loss of the coal supplier: stocks first, then the industry --------------------------------------------------------

test('perdendo il fornitore di carbone si consumano prima le scorte e solo dopo cala l\'attività industriale', () => {
  const recs = adv(fresh(), 4 * 8).recs;
  const byK = k => recs.find(r => r.k === k);
  assert.ok(byK(2).events.some(v => v.t === 'loss' && v.p === 'brenna'));
  assert.strictEqual(byK(2).imp.carbone, 0);
  assert.strictEqual(byK(2).stock.carbone, 60);  assert.strictEqual(byK(2).activity, 100);   // the stock pays
  assert.strictEqual(byK(3).stock.carbone, 0);   assert.strictEqual(byK(3).activity, 100);   // the stock is spent, the industry still at full
  assert.strictEqual(byK(4).stock.carbone, 0);   assert.strictEqual(byK(4).activity, 25);    // only now the activity falls
  const firstZero = recs.find(r => r.stock.carbone === 0).k, firstDrop = recs.find(r => r.activity < 100).k;
  assert.ok(firstZero < firstDrop, `scorta a zero al mese ${firstZero}, attività in calo al mese ${firstDrop}`);
  for (const r of recs) if (r.activity < 100) assert.strictEqual(r.stock.carbone, 0, `mese ${r.k}: attività sotto il 100% con carbone in magazzino`);
  for (const r of recs) if (r.stock.carbone > 0) assert.strictEqual(r.activity, 100, `mese ${r.k}`);
});

test('il fabbisogno civile viene servito prima dell\'industria', () => {
  const recs = adv(fresh(), 4 * 8).recs;
  for (const r of recs) for (const x of RES) assert.strictEqual(r.short[x], 0, `mese ${r.k}: ${x} non basta nemmeno ai civili`);
  const r4 = recs.find(r => r.k === 4);
  assert.strictEqual(r4.used.carbone, 40);                                          // 20 civil + 25% of 80 for the industry = the whole production
  // when even the civil need is not covered the industry gets nothing and the shortage is written down
  const out = ECO.compute(S, { grano: 0, carbone: 0, ferro: 100 }, { grano: 100, carbone: 10, ferro: 0 }, { grano: 0, carbone: 0, ferro: 0 }, 100);
  assert.strictEqual(out.activity, 0);
  assert.strictEqual(out.short.carbone, 10);
  assert.strictEqual(out.used.carbone, 10);
  assert.strictEqual(out.stock.carbone, 0);
});

// --- time: months, weeks, jumps -------------------------------------------------------------------------------------------------

test('un salto di sei mesi è identico a sei avanzamenti di un mese, anche con accordi, razionamento e investimenti', () => {
  const starts = [fresh(), months(fresh(), 2)];
  starts.push(ECO.confirm(starts[1], 'marenna-carbone').e);
  starts.push(ECO.setRation(starts[1], 2).e);
  starts.push(ECO.invest(starts[1], 'miniera-carbone').e);
  starts.push(ECO.confirm(ECO.confirm(starts[1], 'torvia-carbone').e, 'marenna-carbone').e);
  for (const s0 of starts) {
    const jump = adv(s0, 24);
    let cur = s0; const recs = [];
    for (let i = 0; i < 6; i++) { const a = adv(cur, 4); cur = a.e; recs.push(...a.recs); }
    same(jump.e, cur, 'stato finale');
    same(jump.recs, recs, 'mesi calcolati');
    assert.strictEqual(jump.recs.length, 6);
  }
});

test('le settimane si sommano: quattro settimane sono un mese e il resto non si perde', () => {
  const e0 = fresh();
  let w = e0;
  for (let i = 1; i <= 3; i++) { const a = adv(w, 1); w = a.e; assert.strictEqual(a.recs.length, 0); assert.strictEqual(w.m, 0); assert.strictEqual(w.w, i); }
  const a4 = adv(w, 1);
  assert.strictEqual(a4.recs.length, 1); assert.strictEqual(a4.e.m, 1); assert.strictEqual(a4.e.w, 0);
  same(a4.e, adv(e0, 4).e);
  // six weeks = one month and two weeks; two more weeks complete the second month
  const six = adv(e0, 6);
  assert.strictEqual(six.e.m, 1); assert.strictEqual(six.e.w, 2);
  const eight = adv(six.e, 2);
  assert.strictEqual(eight.e.m, 2); assert.strictEqual(eight.e.w, 0);
  same(eight.e, adv(e0, 8).e);
  // a single week after a week does not change anything but the counter
  const one = adv(e0, 1).e;
  same(Object.assign(J(one), { w: 0 }), e0);
});

test('un tempo senza senso non muove nulla e non si va oltre l\'ultimo mese che un salvataggio accetta', () => {
  const e0 = months(fresh(), 3);
  for (const bad of [0, -5, NaN, undefined, null, 'x', Infinity * 0]) same(adv(e0, bad).e, e0, String(bad));
  const big = adv(e0, 1e9);
  assert.ok(big.e.m <= ECO.MAX_MONTHS, 'oltre il limite');
  assert.ok(ECO.clean(J(big.e)) !== null, 'il salvataggio dell\'ultimo mese deve essere accettato');
  assert.strictEqual(big.e.m, ECO.MAX_MONTHS);
});

// --- agreements: validated, confirmed once, applied once ----------------------------------------------------------------------

test('un accordo si conferma solo se esiste, è sul tavolo, il fornitore c\'è ancora e il tesoro copre tre mesi di prezzo', () => {
  const e0 = fresh();
  for (const id of ['inesistente', '', null, undefined, 42, {}, [], '__proto__', 'constructor', 'toString']) {
    const c = ECO.confirm(e0, id);
    assert.strictEqual(c.ok, false, String(id)); assert.strictEqual(c.e, e0);
  }
  assert.strictEqual(ECO.confirm(e0, 'marenna-carbone').ok, false);                  // not on the table yet
  assert.match(ECO.confirm(e0, 'marenna-carbone').why, /non è sul tavolo/);
  const e2 = months(e0, 2);
  assert.strictEqual(ECO.confirm(e2, 'brenna-carbone').ok, false);                   // already an agreement (and the partner is gone)
  const poor = Object.assign(J(e2), { treasury: 209 });
  const no = ECO.confirm(poor, 'marenna-carbone');
  assert.strictEqual(no.ok, false); assert.match(no.why, /210/); assert.strictEqual(no.e, poor);
  const yes = ECO.confirm(Object.assign(J(e2), { treasury: 210 }), 'marenna-carbone');
  assert.strictEqual(yes.ok, true);
});

test('un accordo con un fornitore che non fornisce più non si può confermare (scenario di prova con un secondo fornitore perso)', () => {
  const V = ECO.SCENARIOS.variante = J(ECO.SCENARIOS[SC]);
  try {
    V.events.push({ month: 3, type: 'loss', partner: 'marenna', opens: [] });
    const e = ECO.advance(ECO.create('variante'), 12).e;                              // month 3: Marenna is lost, its offer was on the table
    assert.strictEqual(e.m, 3);
    assert.ok(e.offers['marenna-carbone'] && e.offers['marenna-carbone'].s === 'aperta');
    const c = ECO.confirm(e, 'marenna-carbone');
    assert.strictEqual(c.ok, false); assert.strictEqual(c.why, 'La Repubblica di Marenna non fornisce più.');
    const p = ECO.propose(e, ['marenna-grano-2']);
    assert.deepStrictEqual(J(p.opened), []); assert.strictEqual(p.ignored, 1); assert.strictEqual(p.e, e);
    assert.ok(!ECO.proposable(e).includes('marenna-grano-2'));
    assert.strictEqual(ECO.actions(e).offers.find(o => o.id === 'marenna-carbone').can, false);
  } finally { delete ECO.SCENARIOS.variante; }
});

test('confermare due volte non applica l\'accordo due volte, e lo stato di partenza non viene toccato', () => {
  const e2 = months(fresh(), 2);
  const before = J(e2);
  const c1 = ECO.confirm(e2, 'marenna-carbone');
  same(e2, before, 'confirm non deve cambiare lo stato ricevuto');
  const c2 = ECO.confirm(c1.e, 'marenna-carbone');
  assert.strictEqual(c1.ok, true); assert.strictEqual(c2.ok, false); assert.match(c2.why, /già confermato/); assert.strictEqual(c2.e, c1.e);
  assert.strictEqual(ECO.refuse(c1.e, 'marenna-carbone').ok, false);               // a confirmed agreement is not refused afterwards
  const p = ECO.propose(c1.e, ['marenna-carbone']);
  assert.deepStrictEqual(J(p.opened), []); assert.strictEqual(p.ignored, 1);       // nor proposed again
  const once = adv(c1.e, 4 * 20), twice = adv(c2.e, 4 * 20);
  same(once, twice);
  const imp = once.recs.map(r => r.imp.carbone);
  assert.strictEqual(Math.max(...imp), 45, 'mai più di 45 di carbone al mese: l\'accordo vale una volta');
});

test('un accordo consegna dal mese giusto, per la sua durata, e poi scade una volta sola', () => {
  const e2 = months(fresh(), 2);
  const c = Object.assign(J(ECO.confirm(e2, 'marenna-carbone').e), { treasury: 5000 });                   // rich: only the window is being tested here
  assert.deepStrictEqual(J(c.offers['marenna-carbone']), { s: 'confermata', da: 5 });                      // 2 + 1 + delay 2
  const recs = adv(c, 4 * 20).recs;                                                                        // months 3 … 22
  const imp = k => recs.find(r => r.k === k).imp.carbone;
  for (const k of [3, 4]) assert.strictEqual(imp(k), 0, `mese ${k}: non deve ancora consegnare`);
  for (let k = 5; k <= 16; k++) assert.strictEqual(imp(k), 45, `mese ${k}`);                              // twelve deliveries
  for (const k of [17, 18, 22]) assert.strictEqual(imp(k), 0, `mese ${k}: scaduto`);
  const starts = recs.filter(r => r.events.some(v => v.t === 'start' && v.o === 'marenna-carbone')).map(r => r.k);
  const ends = recs.filter(r => r.events.some(v => v.t === 'end' && v.o === 'marenna-carbone')).map(r => r.k);
  same(starts, [5]); same(ends, [17]);
  // the later the decision, the later the coal
  assert.deepStrictEqual(J(ECO.confirm(months(fresh(), 3), 'marenna-carbone').e.offers['marenna-carbone']), { s: 'confermata', da: 6 });
  assert.deepStrictEqual(J(ECO.confirm(e2, 'torvia-carbone').e.offers['torvia-carbone']), { s: 'confermata', da: 4 });
});

test('gli accordi si pagano prima delle spese correnti: con il tesoro a zero consegnano i piccoli, non quello che costa più del reddito fisso', () => {
  const e2 = months(fresh(), 2);
  const broke = Object.assign(J(e2), { treasury: 0 });
  const p = ECO.step(broke);
  same(p.rec.events.filter(v => v.t === 'unpaid'), []);                                  // 12 + 10 are paid from the fixed income of the month
  assert.strictEqual(p.rec.imp.grano, 20); assert.strictEqual(p.rec.imp.ferro, 10);
  assert.ok(p.e.treasury >= 0);
  const late = ECO.step(Object.assign(J(months(fresh(), 5)), { treasury: 0 })).rec;                       // activity at 25%: the income does not cover the running costs
  assert.ok(late.spending < S.fixedSpending, 'le spese si adeguano a ciò che c\'è'); assert.strictEqual(late.treasury, 0);
  const big = Object.assign(J(ECO.confirm(e2, 'marenna-carbone').e), { treasury: 0, m: 4 });   // the agreement starts next month
  const q = ECO.step(big);
  same(q.rec.events.filter(v => v.t === 'unpaid').map(v => v.o), ['marenna-carbone']);
  assert.strictEqual(q.rec.imp.carbone, 0); assert.strictEqual(q.rec.prices, 22);
  assert.ok(q.e.treasury >= 0);
});

test('un\'offerta rifiutata non si può più confermare né rifiutare di nuovo', () => {
  const e2 = months(fresh(), 2);
  const r = ECO.refuse(e2, 'marenna-carbone');
  assert.strictEqual(r.ok, true);
  assert.deepStrictEqual(J(r.e.offers['marenna-carbone']), { s: 'rifiutata' });
  assert.strictEqual(ECO.confirm(r.e, 'marenna-carbone').ok, false);
  assert.strictEqual(ECO.refuse(r.e, 'marenna-carbone').ok, false);
  assert.strictEqual(ECO.refuse(e2, 'inesistente').ok, false);
  assert.strictEqual(ECO.refuse(fresh(), 'marenna-carbone').ok, false);          // not on the table
});

// --- the three answers: negotiate, ration, invest ------------------------------------------------------------------------------

test('razionare costa subito e non costa denaro: l\'industria non supera mai il livello scelto', () => {
  const e0 = fresh();
  assert.strictEqual(ECO.setRation(e0, 0).e, e0);                                  // same level: nothing happens
  for (const bad of [-1, 3, 9, 1.5, '1', null, undefined, NaN]) { const r = ECO.setRation(e0, bad); assert.strictEqual(r.ok, false, String(bad)); assert.strictEqual(r.e, e0); }
  const free = ECO.step(e0).rec, lite = ECO.step(ECO.setRation(e0, 1).e).rec, severe = ECO.step(ECO.setRation(e0, 2).e).rec;
  assert.strictEqual(free.activity, 100); assert.strictEqual(lite.activity, 80); assert.strictEqual(severe.activity, 60);
  assert.ok(severe.treasury < lite.treasury && lite.treasury < free.treasury, 'il razionamento riduce subito le entrate');
  for (const lvl of [1, 2]) {
    const cap = S.rationing[lvl].target;
    const recs = adv(ECO.setRation(months(e0, 1), lvl).e, 4 * 12).recs;
    for (const r of recs) assert.ok(r.activity <= cap + 1e-9, `livello ${lvl}, mese ${r.k}: ${r.activity}`);
  }
});

test('razionare prima della fine delle scorte rimanda il crollo: con il razionamento severo l\'attività non scende al 25% al mese 4', () => {
  const e2 = months(fresh(), 2);
  const none = adv(e2, 4 * 4).recs, ration = adv(ECO.setRation(e2, 2).e, 4 * 4).recs;
  const act = (recs, k) => recs.find(r => r.k === k).activity;
  assert.strictEqual(act(none, 4), 25);
  assert.strictEqual(act(ration, 4), 60);
  assert.ok(ration.find(r => r.k === 4).stock.carbone > 0, 'le scorte durano di più');
});

test('l\'investimento costa subito, non produce per sei mesi e poi dà carbone per sempre', () => {
  const e2 = months(fresh(), 2);
  assert.strictEqual(e2.treasury, 446);
  const v = ECO.invest(e2, 'miniera-carbone');
  assert.strictEqual(v.ok, true); assert.strictEqual(v.e.treasury, 146); assert.deepStrictEqual(J(v.e.invest['miniera-carbone']), { start: 2 });
  const recs = adv(v.e, 4 * 30).recs;
  const prod = k => recs.find(r => r.k === k).prod.carbone;
  for (let k = 3; k <= 8; k++) assert.strictEqual(prod(k), 40, `mese ${k}`);
  for (const k of [9, 10, 20, 32]) assert.strictEqual(prod(k), 70, `mese ${k}`);
  const built = recs.filter(r => r.events.some(e => e.t === 'built')).map(r => r.k);
  same(built, [9]);
  assert.strictEqual(ECO.invest(v.e, 'miniera-carbone').ok, false);                // not twice, while it is being built...
  assert.match(ECO.invest(v.e, 'miniera-carbone').why, /in corso/);
  assert.match(ECO.invest(adv(v.e, 4 * 10).e, 'miniera-carbone').why, /finito/);   // ...nor when it is done
  const poor = Object.assign(J(e2), { treasury: 299 });
  const no = ECO.invest(poor, 'miniera-carbone');
  assert.strictEqual(no.ok, false); assert.match(no.why, /300/); assert.strictEqual(no.e, poor);
  for (const bad of ['inesistente', '', null, 7, '__proto__']) assert.strictEqual(ECO.invest(e2, bad).ok, false, String(bad));
});

test('le tre risposte hanno costi e tempi diversi (numeri riproducibili dalla stessa partita al mese 2)', () => {
  const e2 = months(fresh(), 2);
  const base = adv(e2, 4 * 12).recs;
  const neg = adv(ECO.confirm(e2, 'marenna-carbone').e, 4 * 12).recs;
  const rat = adv(ECO.setRation(e2, 2).e, 4 * 12).recs;
  const inv = adv(ECO.invest(e2, 'miniera-carbone').e, 4 * 12).recs;
  const a = (rs, k) => rs.find(r => r.k === k).activity;
  // negotiate: nothing for two months, then 81% while the agreement is paid, at 70 scudi a month
  same([3, 4, 5, 8, 12].map(k => a(neg, k)), [100, 25, 81.25, 81.25, 81.25]);
  // invest: the dip is the same as doing nothing until the mine opens, then 62.5% for good, and the money is gone at once
  same([4, 8, 9, 14].map(k => a(inv, k)), [25, 25, 62.5, 62.5]);
  assert.ok(inv.find(r => r.k === 3).treasury < base.find(r => r.k === 3).treasury - 250);
  // ration: free and at once, but it only moves the fall: 60% while the stock lasts, then the same 25%
  same([3, 4, 5, 6].map(k => a(rat, k)), [60, 60, 30, 25]);
  // nothing: 25% from month 4 on
  same([4, 8, 14].map(k => a(base, k)), [25, 25, 25]);
  // each answer ends in a different place
  const at12 = [base, neg, rat, inv].map(rs => a(rs, 12));
  same(at12, [25, 81.25, 25, 62.5]);
  // and only the mine can be kept up: the treasury of the other answers goes down for good
  const t12 = [base, neg, rat, inv].map(rs => rs.find(r => r.k === 12).treasury);
  assert.ok(t12[3] > 0 && t12[3] < 100, `miniera: ${t12[3]}`);                        // little, but it grows month after month
  assert.ok(neg.find(r => r.k === 14).treasury < neg.find(r => r.k === 8).treasury, 'il carbone comprato svuota il tesoro');
});

// --- what the player reads -------------------------------------------------------------------------------------------------------

test('il bilancio guarda il mese prossimo al ritmo attuale e non rivela la perdita del fornitore prima che accada', () => {
  const e1 = months(fresh(), 1), e2 = months(fresh(), 2);
  const before = J(e1);
  const b1 = ECO.balance(e1);
  assert.strictEqual(b1.resources.carbone.imports, 60, 'al mese 1 il fornitore c\'è ancora');
  assert.strictEqual(ECO.step(e1).rec.imp.carbone, 0, 'ma al mese 2 lo perde davvero');
  same(e1, before, 'balance non cambia lo stato');
  const b2 = ECO.balance(e2).resources.carbone;
  assert.strictEqual(b2.imports, 0); assert.strictEqual(b2.net, -60); assert.strictEqual(b2.months, 1); assert.strictEqual(b2.delta, -60);
  const calm = ECO.balance(fresh());
  for (const x of RES) assert.ok(calm.resources[x].net >= 0, x);
});

test('le tre righe corte: cosa manca, per quanti mesi regge, perché le scorte cambiano', () => {
  const l0 = ECO.summary(fresh()).lines;
  assert.strictEqual(l0.missing, 'Non manca nulla: grano, carbone e ferro bastano al ritmo attuale.');
  assert.strictEqual(l0.holds, 'Regge: tutto, al ritmo attuale.');
  assert.strictEqual(l0.why, 'Perché le scorte cambiano: grano +5 al mese; ferro +5 al mese.');
  const l2 = ECO.summary(months(fresh(), 2)).lines;
  assert.strictEqual(l2.missing, 'Manca: carbone (60 al mese).');
  assert.strictEqual(l2.holds, 'Regge: carbone 1 mese al ritmo attuale; finite le scorte, l\'attività industriale scende.');
  assert.strictEqual(l2.why, 'Perché le scorte cambiano: carbone −60 al mese: è finita la fornitura del Ducato di Brenna (−60); grano +5 al mese; ferro +5 al mese.');
  const l3 = ECO.summary(months(fresh(), 3)).lines;
  assert.strictEqual(l3.holds, 'Regge: carbone già finito; il mese prossimo l\'industria lavora al 25%. Tesoro: regge 16,4 mesi.');
  assert.strictEqual(l3.why, 'Perché le scorte cambiano: carbone resta a zero (ne mancano 60 al mese): è finita la fornitura del Ducato di Brenna (−60); grano +5 al mese; ferro +38,75 al mese: l\'industria lavora al 25%.');
  const acc = ECO.summary(months(ECO.confirm(months(fresh(), 2), 'marenna-carbone').e, 3)).lines;      // month 5: the agreement has started
  assert.strictEqual(acc.missing, 'Manca: carbone (15 al mese).');
  assert.strictEqual(acc.holds, 'Regge: carbone già finito; il mese prossimo l\'industria lavora all\'81%. Tesoro: regge 8,3 mesi.');
  assert.strictEqual(ECO.summary(Object.assign(J(months(fresh(), 6)), { treasury: 0 })).lines.holds, 'Regge: carbone già finito; il mese prossimo l\'industria lavora al 25%. Tesoro a zero: le spese correnti non sono coperte.');
  assert.match(acc.why, /è cominciato l'accordo con la Repubblica di Marenna \(\+45\), dopo che è finita la fornitura del Ducato di Brenna \(−60\)/);
  for (const l of [l0, l2, l3, acc]) for (const k of ['missing', 'holds', 'why']) assert.ok(l[k].length < 330, `riga troppo lunga: ${l[k]}`);
});

test('con il razionamento il tempo che le scorte reggono si allunga e la riga lo dice', () => {
  const e2 = months(fresh(), 2);
  const none = ECO.balance(e2).resources.carbone.months, severe = ECO.balance(ECO.setRation(e2, 2).e).resources.carbone.months;
  assert.ok(severe > none, `${severe} contro ${none}`);
  assert.match(ECO.summary(ECO.setRation(e2, 2).e).lines.holds, /carbone 2,1 mesi/);
});

test('le azioni possibili dicono perché una non si può fare', () => {
  const e2 = months(fresh(), 2);
  const a = ECO.actions(e2);
  same(a.offers.map(o => o.id).sort(), ['marenna-carbone', 'torvia-carbone']);
  assert.ok(a.offers.every(o => o.can));
  same(a.rationing.map(r => [r.name, r.target, r.active]), [['nessuno', 100, true], ['leggero', 80, false], ['severo', 60, false]]);
  assert.strictEqual(a.investments[0].state, 'disponibile'); assert.strictEqual(a.investments[0].can, true);
  const poor = ECO.actions(Object.assign(J(e2), { treasury: 100 }));
  assert.ok(poor.offers.every(o => o.can === false && o.why.length > 0));
  assert.strictEqual(poor.investments[0].can, false); assert.match(poor.investments[0].why, /300/);
});

// --- the story proposes, the game decides ------------------------------------------------------------------------------------------

test('la storia può mettere sul tavolo solo offerte del catalogo, per codice; numeri e altro vengono ignorati', () => {
  const e2 = months(fresh(), 2);
  same(J(ECO.proposable(fresh())).sort(), ['marenna-carbone', 'marenna-grano-2', 'torvia-carbone', 'torvia-ferro-2']);
  same(J(ECO.proposable(e2)).sort(), ['marenna-grano-2', 'torvia-ferro-2']);      // the two coal offers are already on the table
  const p = ECO.propose(e2, ['marenna-grano-2', 'torvia-ferro-2', 'marenna-grano-2']);
  same(p.opened, ['marenna-grano-2', 'torvia-ferro-2']); assert.strictEqual(p.ignored, 1);
  same(p.e.offers['marenna-grano-2'], { s: 'aperta' });                         // no terms in the state: they come from the catalogue
  const junk = [{ id: 'torvia-carbone', qty: 9999, price: 0 }, null, 3, 'inesistente', '__proto__', 'constructor', 'toString', 'brenna-carbone', ['marenna-grano-2']];
  const q = ECO.propose(e2, junk);
  same(q.opened, []); assert.strictEqual(q.e, e2); assert.strictEqual(q.ignored, junk.length);          // none of the nine counts
  for (const bad of [null, undefined, 'marenna-grano-2', 7, {}]) { const r = ECO.propose(e2, bad); assert.strictEqual(r.e, e2); assert.strictEqual(r.opened.length, 0); }
  const many = ECO.propose(fresh(), ['marenna-carbone', 'torvia-carbone', 'marenna-grano-2', 'torvia-ferro-2']);
  assert.strictEqual(many.opened.length, ECO.MAX_PROPOSALS); assert.strictEqual(many.ignored, 1);
  // and what is on the table is confirmed with the catalogue terms, whatever the story wrote
  const c = ECO.confirm(p.e, 'marenna-grano-2').e;
  const imp = adv(c, 4 * 3).recs.map(r => r.imp.grano);
  same(imp, [20, 45, 45]);                                                         // 20 of the base agreement, then 20 + 25
});

test('il blocco per il modello è di sola lettura, porta i numeri del gioco e i termini fissi delle offerte', () => {
  const e2 = months(fresh(), 2);
  const plan = adv(e2, 4 * 3);
  const blk = ECO.promptBlock(e2, plan);
  assert.match(blk, /tu NON cambi questi numeri/);
  assert.match(blk, /Mese di gioco 2\./);
  assert.match(blk, /marenna-carbone \(Repubblica di Marenna: carbone 45 al mese per 12 mesi, 70 scudi al mese, comincia dopo 2 mesi\)/);
  assert.match(blk, /torvia-carbone \(Lega di Torvia: carbone 25 al mese per 12 mesi, 40 scudi al mese, comincia dopo 1 mese\)/);
  assert.match(blk, /mese 5: attività 81%|mese 5: attività 25%/);
  assert.match(blk, /scrivi 25\./);                                                                   // the "economia" value follows the activity at the end of the plan
  assert.match(blk, /accordi_proposti/);
  assert.match(blk, /marenna-grano-2/); assert.doesNotMatch(blk, /Accordi che puoi proporre[^.]*marenna-carbone/);
  // when nothing is left to propose the field is not even mentioned
  const all = { sc: SC, m: 2, w: 0, stock: { grano: 1, carbone: 1, ferro: 1 }, treasury: 100, ration: 0, activity: 100, offers: {}, invest: {}, log: [] };
  for (const id of ids) all.offers[id] = { s: 'rifiutata' };
  assert.doesNotMatch(ECO.promptBlock(ECO.clean(all)), /accordi_proposti/);
});

test('la cronaca del periodo dice mesi, eventi, attività e scorte finali, con i numeri del gioco', () => {
  const e2 = months(fresh(), 2);
  const L = ECO.chronicle(e2, adv(e2, 4 * 6));
  assert.strictEqual(L[0], 'Dal mese 3 al mese 8.');
  assert.ok(L.includes('Attività industriale civile: 100%, poi 25% dal mese 4.'), L.join(' | '));
  assert.match(L[L.length - 1], /^Scorte a fine periodo: grano 190, carbone 0, ferro 268,75; tesoro 336,5 scudi\.$/);
  same(ECO.chronicle(e2, adv(e2, 1)), []);
  const one = ECO.chronicle(fresh(), adv(fresh(), 4));
  assert.strictEqual(one[0], 'Mese 1.');
});

test('la cronaca dice a parole fornitori e offerte, con gli articoli giusti e senza codici interni; il testo per il modello porta invece i codici', () => {
  const e0 = fresh();
  const L = ECO.chronicle(e0, adv(e0, 4 * 3));
  assert.ok(L.includes('Mese 2: il Ducato di Brenna interrompe le forniture.'), L.join(' | '));
  assert.ok(L.includes('Mese 2: sul tavolo un\'offerta della Repubblica di Marenna: carbone 45 al mese.'), L.join(' | '));
  assert.ok(L.includes('Mese 2: sul tavolo un\'offerta della Lega di Torvia: carbone 25 al mese.'), L.join(' | '));
  const c = ECO.confirm(months(fresh(), 2), 'marenna-carbone').e;
  const L2 = ECO.chronicle(c, adv(c, 4 * 15));
  assert.ok(L2.includes('Mese 5: comincia l\'accordo con la Repubblica di Marenna: carbone 45 al mese.'), L2.join(' | '));
  assert.ok(L2.includes('Mese 15: l\'accordo con la Repubblica di Marenna (carbone 45 al mese) non è pagato e non consegna.'), L2.join(' | '));
  assert.ok(L2.includes('Mese 17: scade l\'accordo con la Repubblica di Marenna: carbone 45 al mese.'), L2.join(' | '));
  for (const riga of L.concat(L2)) for (const id of ids) assert.ok(!riga.includes(id), `un codice interno nella cronaca: ${riga}`);
  const blk = ECO.promptBlock(e0, adv(e0, 4 * 3));
  assert.match(blk, /il Ducato di Brenna interrompe le forniture; sul tavolo l'offerta marenna-carbone; sul tavolo l'offerta torvia-carbone/, 'al modello servono i codici per nominare le offerte');
  assert.doesNotMatch(blk, /un'offerta della/);
  assert.strictEqual(ECO.partnerWith(S, 'marenna'), 'con la Repubblica di Marenna');
  assert.strictEqual(ECO.partnerWith(S, 'brenna'), 'con il Ducato di Brenna');
  assert.strictEqual(ECO.partnerWith(S, 'torvia'), 'con la Lega di Torvia');
});

test('ogni fornitore dello scenario ha l\'articolo («il» o «la»); un fornitore senza articolo o con un articolo sbagliato viene segnalato', () => {
  same(ECO.selfCheck(), []);
  for (const p in S.partners) assert.ok(S.articles[p] === 'il' || S.articles[p] === 'la', p);
  const broken = (from, to) => J(vm.runInNewContext(SRC.replace(from, to) + '\n;ECO').selfCheck());
  const ok = "articles: { brenna: 'il', marenna: 'la', torvia: 'la' }";
  assert.ok(SRC.includes(ok), 'la riga degli articoli non è più quella attesa');
  same(broken(ok, "articles: { brenna: 'il', marenna: 'la' }"), ['ottocento/torvia: il fornitore non ha l\'articolo («il» o «la»)']);
  same(broken(ok, "articles: { brenna: 'il', marenna: 'la', torvia: 'lo' }"), ['ottocento/torvia: il fornitore non ha l\'articolo («il» o «la»)']);
});

// --- two games from the same save: accept or refuse the same agreement ---------------------------------------------------

test('due partite dallo stesso salvataggio, accettando o rifiutando lo stesso accordo: dopo sei mesi cambiano scorte, attività e cosa si può fare', () => {
  const save = J(months(fresh(), 2));                                                               // the same save for both
  const yes = adv(ECO.confirm(ECO.clean(save), 'marenna-carbone').e, 24).e;
  const no = adv(ECO.refuse(ECO.clean(save), 'marenna-carbone').e, 24).e;
  assert.strictEqual(yes.m, 8); assert.strictEqual(no.m, 8);
  // other factors unchanged: grain does not depend on the choice
  assert.strictEqual(yes.stock.grano, no.stock.grano);
  // what the choice changes
  assert.strictEqual(yes.activity, 81.25); assert.strictEqual(no.activity, 25);
  assert.strictEqual(yes.stock.carbone, 0); assert.strictEqual(no.stock.carbone, 0);
  assert.ok(yes.stock.ferro < no.stock.ferro, 'con più industria si consuma più ferro');
  assert.ok(yes.treasury < no.treasury, 'il carbone si paga');
  assert.strictEqual(yes.treasury, 259.02); assert.strictEqual(no.treasury, 336.5);
  // and, above all, what the player can do afterwards is not the same
  const ay = ECO.actions(yes), an = ECO.actions(no);
  const inv = a => a.investments[0];
  assert.strictEqual(inv(ay).can, false); assert.match(inv(ay).why, /300/);                       // the money went to the coal: no mine
  assert.strictEqual(inv(an).can, true);                                                           // the money is there: the mine can be started
  same(ay.offers.map(o => o.id), ['torvia-carbone']);                                              // the other coal offer is still on the table, in both
  same(an.offers.map(o => o.id), ['torvia-carbone']);
  assert.deepStrictEqual(J(yes.offers['marenna-carbone']), { s: 'confermata', da: 5 });
  assert.deepStrictEqual(J(no.offers['marenna-carbone']), { s: 'rifiutata' });
  assert.notStrictEqual(ECO.summary(yes).lines.holds, ECO.summary(no).lines.holds);
  // the two games were the same until the decision
  same(ECO.clean(save), months(fresh(), 2));
});

test('ricaricare a metà prova non cambia nulla, in qualunque settimana avvenga', () => {
  const start = ECO.confirm(months(fresh(), 2), 'marenna-carbone').e;
  const straight = adv(start, 26);                                                                // six months and two weeks
  for (let cut = 0; cut <= 26; cut++) {
    const first = adv(start, cut);
    const reloaded = ECO.clean(JSON.parse(JSON.stringify(ECO.forSave(first.e))));
    assert.ok(reloaded, `settimana ${cut}: il salvataggio non viene letto`);
    same(reloaded, first.e, `settimana ${cut}: lo stato ricaricato è diverso`);
    const rest = adv(reloaded, 26 - cut);
    same(rest.e, straight.e, `settimana ${cut}: stato finale diverso`);
  }
});

// --- saves: what is read back is checked, nothing from a save can change the numbers ------------------------------------

test('un salvataggio valido si legge identico; uno senza economia, rotto o falsificato lascia il modulo spento', () => {
  const e = ECO.invest(ECO.confirm(months(fresh(), 3), 'torvia-carbone').e, 'miniera-carbone').e;
  same(ECO.clean(J(ECO.forSave(e))), e);
  for (const raw of [undefined, null, 0, 1, '', 'x', true, [], {}, { sc: 'inesistente' }, { sc: SC }, { sc: SC, m: 1, w: 0 }]) assert.strictEqual(ECO.clean(raw), null, JSON.stringify(raw));
  const good = J(months(fresh(), 3));
  const mut = f => { const c = J(good); f(c); return c; };
  const bad = {
    'sc di un altro tipo': mut(c => { c.sc = 5; }),
    'sc __proto__': mut(c => { c.sc = '__proto__'; }),
    'mese negativo': mut(c => { c.m = -1; }), 'mese frazionario': mut(c => { c.m = 1.5; }), 'mese enorme': mut(c => { c.m = ECO.MAX_MONTHS + 1; }),
    'settimane 4': mut(c => { c.w = 4; }), 'settimane negative': mut(c => { c.w = -1; }),
    'scorta negativa': mut(c => { c.stock.carbone = -1; }), 'scorta non numerica': mut(c => { c.stock.grano = '100'; }), 'scorta mancante': mut(c => { delete c.stock.ferro; }),
    'scorta nulla (come NaN in JSON)': mut(c => { c.stock.ferro = null; }), 'scorta enorme': mut(c => { c.stock.grano = 1e12; }),
    'tesoro negativo': mut(c => { c.treasury = -5; }), 'tesoro non numerico': mut(c => { c.treasury = 'molto'; }),
    'razionamento fuori scala': mut(c => { c.ration = 3; }), 'razionamento frazionario': mut(c => { c.ration = 0.5; }),
    'scorte non oggetto': mut(c => { c.stock = [1, 2, 3]; })
  };
  for (const k in bad) assert.strictEqual(ECO.clean(bad[k]), null, k);
});

test('in un salvataggio i termini degli accordi e le offerte sconosciute non contano: contano solo codice, stato e mese di inizio', () => {
  const e = ECO.confirm(months(fresh(), 2), 'marenna-carbone').e;
  const raw = J(e);
  raw.offers['marenna-carbone'].qty = 9999; raw.offers['marenna-carbone'].price = 0; raw.offers['marenna-carbone'].length = 99;
  raw.offers['offerta-inventata'] = { s: 'confermata', da: 3, qty: 500 };
  raw.offers['__proto__'] = { s: 'confermata', da: 1 };
  raw.offers.constructor = { s: 'confermata', da: 1 };
  raw.offers['torvia-carbone'] = { s: 'confermata', da: 0 };                                    // a start in month 0 does not exist
  raw.offers['torvia-ferro-2'] = { s: 'confermata', da: 99 };                                   // nor one that starts later than a signature allows
  raw.offers['marenna-grano-2'] = { s: 'chissà' };
  raw.invest = { 'miniera-carbone': { start: 7 }, inventato: { start: 0 } };                    // started in the future: dropped
  raw.log = [{ k: 1, t: 'loss', p: 'brenna' }, { k: 1, t: 'loss', p: 'inventato' }, { k: 1, t: 'cosa', o: 'x' }, { k: 99, t: 'start', o: 'marenna-carbone' }, 'x', null, { k: 2, t: 'start', o: 'inventato' }];
  const c = ECO.clean(raw);
  assert.ok(c);
  assert.deepStrictEqual(J(c.offers['marenna-carbone']), { s: 'confermata', da: 5 });
  assert.deepStrictEqual(Object.keys(c.offers).sort(), ['brenna-carbone', 'marenna-carbone', 'marenna-grano', 'torvia-carbone', 'torvia-ferro']);
  assert.deepStrictEqual(J(c.offers['torvia-carbone']), { s: 'aperta' });                       // the script's offer is put back on the table
  assert.deepStrictEqual(J(c.invest), {});
  assert.deepStrictEqual(J(c.log), [{ k: 1, t: 'loss', p: 'brenna' }]);
  // the numbers of the next months are those of the catalogue, whatever the save said
  same(adv(c, 4 * 4).recs, adv(e, 4 * 4).recs);
  assert.strictEqual(adv(c, 4 * 4).recs.find(r => r.k === 5).imp.carbone, 45);
  // the page and the engine are not touched by prototype keys
  assert.strictEqual({}.qty, undefined); assert.strictEqual(Object.prototype.s, undefined);
});

// --- invariants on thousands of decisions ----------------------------------------------------------------------------------------

test('su 300 partite a decisioni casuali: niente scorte o tesoro negativi, niente consumi fuori conto, niente consegne fuori finestra', () => {
  const next = lcg(20261215);
  let months = 0, decisions = 0, deliveries = 0;
  for (let run = 0; run < 300; run++) {
    let e = fresh();
    for (let i = 0; i < 40 && e.m < 70; i++) {
      const roll = next(), pick = a => a[Math.floor(next() * a.length)];
      if (roll < 0.14) { e = ECO.confirm(e, pick(ids)).e; decisions++; }
      else if (roll < 0.24) { e = ECO.refuse(e, pick(ids)).e; decisions++; }
      else if (roll < 0.34) { e = ECO.propose(e, [pick(ids), pick(ids), 'x']).e; decisions++; }
      else if (roll < 0.46) { e = ECO.setRation(e, Math.floor(next() * 4) - 0).e; decisions++; }
      else if (roll < 0.52) { e = ECO.invest(e, 'miniera-carbone').e; decisions++; }
      else if (roll < 0.55) { e = Object.assign(J(e), { treasury: Math.floor(next() * 120) }); }      // a sudden shortage of money
      else {
        const before = J(e), weeks = 1 + Math.floor(next() * 10);
        const a = adv(e, weeks);
        let prev = before;
        const target = S.rationing[before.ration].target;
        for (const r of a.recs) {
          months++;
          for (const x of RES) {
            assert.ok(Number.isFinite(r.stock[x]) && r.stock[x] >= 0, `scorta ${x} negativa al mese ${r.k}`);
            // conservation: what was there + what is made + what arrives − what is used = what is left (two decimals of rounding)
            near(prev.stock[x] + r.prod[x] + r.imp[x] - r.used[x], r.stock[x], 0.011, `conservazione ${x} al mese ${r.k}`);
          }
          assert.ok(r.treasury >= 0, `tesoro negativo al mese ${r.k}`);
          near(prev.treasury + r.income - r.prices - r.spending, r.treasury, 0.011, `tesoro al mese ${r.k}`);
          assert.ok(r.activity >= 0 && r.activity <= target + 1e-9, `attività ${r.activity} sopra il livello ${target}`);
          if (r.activity < target - 0.011) assert.ok(r.stock.carbone === 0 || r.stock.ferro === 0, `mese ${r.k}: attività ridotta ma nessun ingresso dell'industria è finito`);
          // deliveries: only confirmed agreements, inside their window, of a partner not lost, and never more than the catalogue says
          const exp = { grano: 0, carbone: 0, ferro: 0 };
          const lost = ECO.lostBy(S, r.k);
          for (const id in before.offers) {
            const st = before.offers[id], o = S.offers[id];
            if (st.s !== 'confermata' || r.k < st.da || (o.length > 0 && r.k > st.da + o.length - 1) || lost[o.partner]) continue;
            exp[o.resource] += o.qty;
          }
          for (const x of RES) {
            assert.ok(r.imp[x] <= exp[x] + 1e-9, `mese ${r.k}: importo ${x} ${r.imp[x]} sopra ${exp[x]}`);
            if (!r.events.some(v => v.t === 'unpaid')) near(r.imp[x], exp[x], 1e-9, `mese ${r.k}: importo ${x} diverso dal catalogo`);
            deliveries += r.imp[x] > 0 ? 1 : 0;
          }
          prev = { stock: r.stock, treasury: r.treasury };
        }
      }
      for (const x of RES) assert.ok(e.stock[x] >= 0 && Number.isFinite(e.stock[x]));
      assert.ok(e.treasury >= 0 && Number.isFinite(e.treasury));
      assert.ok(e.log.length <= ECO.MAX_LOG);
      // a state of the engine can always be saved and read back as it is
      same(ECO.clean(J(e)), e, `partita ${run}, mese ${e.m}: il salvataggio non torna uguale`);
    }
  }
  assert.ok(months > 4000 && decisions > 2000 && deliveries > 3000, `prova troppo corta: ${months} mesi, ${decisions} decisioni, ${deliveries} consegne`);
});

test('l\'elenco degli accordi dice per ciascuno dove si trova: in corso, interrotto, da iniziare, scaduto, sul tavolo, rifiutato', () => {
  const rows = e => Object.fromEntries(ECO.agreements(e).map(r => [r.id, r]));
  let e = fresh();
  let r = rows(e);
  assert.deepStrictEqual(Object.keys(r).sort(), ['brenna-carbone', 'marenna-grano', 'torvia-ferro'], 'all\'inizio solo i tre accordi di base');
  for (const id of Object.keys(r)) assert.strictEqual(r[id].status, 'in corso', id);
  assert.strictEqual(r['brenna-carbone'].qty, 60); assert.strictEqual(r['brenna-carbone'].price, 30);
  assert.strictEqual(r['brenna-carbone'].partnerName, S.partners.brenna);
  e = months(e, 2);                                                       // Brenna sparisce: i suoi accordi sono interrotti, le offerte nuove sono sul tavolo
  r = rows(e);
  assert.strictEqual(r['brenna-carbone'].status, 'interrotto');
  assert.strictEqual(r['marenna-grano'].status, 'in corso');
  assert.strictEqual(r['marenna-carbone'].status, 'aperta'); assert.strictEqual(r['marenna-carbone'].state, 'aperta');
  const c = ECO.confirm(e, 'marenna-carbone'); assert.ok(c.ok);
  r = rows(c.e);
  assert.strictEqual(r['marenna-carbone'].status, 'da iniziare');
  assert.strictEqual(r['marenna-carbone'].from, 5);
  assert.strictEqual(r['marenna-carbone'].until, 16, 'dal mese 5, per 12 mesi: fino al mese 16');
  assert.strictEqual(rows(months(c.e, 2))['marenna-carbone'].status, 'in corso');
  assert.strictEqual(rows(months(c.e, 13))['marenna-carbone'].status, 'in corso', 'a fine mese 15 manca ancora una consegna (la sedicesima)');
  assert.strictEqual(rows(months(c.e, 14))['marenna-carbone'].status, 'scaduto', 'dopo l\'ultimo mese di consegna');
  assert.strictEqual(rows(ECO.refuse(e, 'torvia-carbone').e)['torvia-carbone'].status, 'rifiutata');
  assert.ok(!('torvia-ferro-2' in r), 'un\'offerta mai proposta non compare');
});

test('il testo per il Consigliere porta gli stessi numeri del gioco, la regola «non cambiare né inventare numeri» e le offerte sul tavolo', () => {
  const e0 = fresh();
  const b0 = ECO.adviceBlock(e0);
  assert.match(b0, /la calcola il gioco, con valori illustrativi e non storici: tu puoi spiegarla e consigliare, ma non cambiare né inventare numeri/);
  assert.match(b0, /Mese di gioco 0\. Attività industriale civile 100%\. Tesoro 400 scudi\. Razionamento: nessuno\. Scorte: grano 150, carbone 120, ferro 60\./);
  assert.ok(!/Offerte sul tavolo/.test(b0), 'senza offerte la riga non c\'è');
  const e = months(fresh(), 2);
  const b = ECO.adviceBlock(e), s = ECO.summary(e);
  assert.ok(b.includes(s.lines.missing) && b.includes(s.lines.holds) && b.includes(s.lines.why), 'le tre righe corte sono quelle del riquadro');
  assert.match(b, /Offerte sul tavolo, che decide il giocatore: .*marenna-carbone/);
  assert.match(b, /Risposte possibili: negoziare un accordo .*razionare .*investire \(nuova miniera di carbone: 300 scudi, 6 mesi di lavori, poi \+30 carbone al mese per sempre; disponibile\)/);
  const dopo6 = months(ECO.confirm(e, 'marenna-carbone').e, 6);                         // dopo sei mesi con l'accordo: attività 81,25%, tesoro 259,02
  const b6 = ECO.adviceBlock(dopo6);
  assert.match(b6, /Mese di gioco 8\. Attività industriale civile 81%\. Tesoro 259,02 scudi\. Razionamento: nessuno\./, 'l\'attività si arrotonda, il tesoro ha due decimali');
  assert.ok(!/Offerte sul tavolo/.test(b6) || /torvia-carbone/.test(b6), 'dopo sei mesi resta sul tavolo al più l\'offerta non decisa');
  const prima = J(e); ECO.adviceBlock(e); same(e, prima, 'il testo non cambia lo stato');
  const rifiutata = ECO.refuse(ECO.refuse(e, 'marenna-carbone').e, 'torvia-carbone').e;
  assert.ok(!/Offerte sul tavolo/.test(ECO.adviceBlock(rifiutata)), 'rifiutate, le offerte non sono più sul tavolo');
});

test('il blocco che entra nella richiesta al modello resta corto: al massimo 3.500 caratteri in 300 partite a decisioni casuali', () => {
  const rnd = lcg(20261216);
  let max = 0, min = Infinity, n = 0;
  for (let k = 0; k < 300; k++) {
    let e = fresh();
    for (let i = 0; i < 30; i++) {
      e = adv(e, 4 * (1 + Math.floor(rnd() * 3))).e;
      if (rnd() < 0.3) e = ECO.propose(e, [ids[Math.floor(rnd() * ids.length)]]).e;
      if (rnd() < 0.3) e = ECO.confirm(e, ids[Math.floor(rnd() * ids.length)]).e;
      if (rnd() < 0.15) e = ECO.setRation(e, Math.floor(rnd() * 3)).e;
      if (rnd() < 0.05) e = ECO.invest(e, 'miniera-carbone').e;
      const len = ECO.promptBlock(e, adv(e, 4 * (1 + Math.floor(rnd() * 12)))).length;
      max = Math.max(max, len); min = Math.min(min, len); n++;
    }
  }
  assert.ok(n === 9000 && max <= 3500, `il blocco arriva a ${max} caratteri`);
  assert.ok(max >= 2500 && min >= 800, `la prova deve toccare anche i casi lunghi (massimo ${max}, minimo ${min})`);
  assert.ok(ECO.adviceBlock(fresh()).length < 800 && ECO.adviceBlock(months(fresh(), 2)).length < 1600);
});

test('il motore è deterministico e non tocca i dati che riceve', () => {
  const seq = e => adv(ECO.setRation(ECO.confirm(ECO.invest(adv(e, 9).e, 'miniera-carbone').e, 'marenna-carbone').e, 1).e, 50);
  same(seq(fresh()), seq(fresh()));
  const e = months(fresh(), 2), before = J(e);
  ECO.advance(e, 30); ECO.step(e); ECO.balance(e); ECO.summary(e); ECO.actions(e); ECO.promptBlock(e); ECO.confirm(e, 'marenna-carbone'); ECO.refuse(e, 'marenna-carbone');
  ECO.propose(e, ['marenna-grano-2']); ECO.setRation(e, 2); ECO.invest(e, 'miniera-carbone'); ECO.forSave(e); ECO.chronicle(e, adv(e, 8));
  same(e, before);
  const s = ECO.forSave(e); s.stock.carbone = 999; same(e, before, 'forSave deve restituire una copia');
});

test('il motore non usa orologio, numeri casuali, rete, memoria del browser o la pagina', () => {
  const code = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  for (const word of ['Math.random', 'Date', 'performance', 'fetch', 'XMLHttpRequest', 'WebSocket', 'localStorage', 'sessionStorage', 'indexedDB', 'document', 'window', 'eval(', 'Function(', 'setTimeout', 'setInterval', 'require(', 'import(', 'claude']) {
    assert.ok(!code.includes(word), `il motore contiene «${word}»`);
  }
  assert.ok(SRC.startsWith('/* ECO:START') && SRC.trimEnd().endsWith('/* ECO:END */'), 'i marcatori per incorporare il blocco nella pagina');
});
