/* ECO:START — prototipo dell'economia (sperimentale).
   Il motore economico: funzioni pure su dati semplici (niente pagina, niente DOM, niente orologio, niente numeri casuali), cosi' lo stesso
   stato e le stesse decisioni danno sempre gli stessi mesi. Il modello che racconta la storia non scrive mai un numero qui dentro: puo' solo
   nominare offerte del catalogo, e i termini di un'offerta (quantita', prezzo, ritardo, durata) si leggono sempre dal catalogo, mai da un
   salvataggio o da una risposta. Tutti i valori sono valori di prova illustrativi, non dati storici.
   Questo file e' la fonte: la pagina ne contiene una copia fra gli stessi marcatori (scripts/incorpora-economia.js, e una prova controlla
   che le due coincidano). */
const ECO = (() => {
  const RESOURCES = ['grano', 'carbone', 'ferro'];
  const WEEKS_PER_MONTH = 4;            // the unit the time jumps already use: one month is four weeks
  const MAX_MONTHS = 1200;              // a saved game cannot claim more than a hundred years
  const MAX_LOG = 12;                   // the events kept to explain why the stocks change
  const GUARANTEE_MONTHS = 3;           // to sign an agreement the treasury must cover three months of its price
  const MAX_PROPOSALS = 3;              // offers the story may put on the table with one answer
  const EVENT_TYPES = ['loss', 'offer', 'signed', 'refused', 'start', 'end', 'unpaid', 'ration', 'invest', 'built'];
  const FLOW_EVENTS = ['loss', 'start', 'end', 'unpaid', 'built', 'ration'];     // the events that change what comes in or goes out
  const MINUS = '−';

  const own = (o, k) => (typeof k === 'string' || typeof k === 'number') && Object.prototype.hasOwnProperty.call(o, k);
  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const r2 = x => Math.round(x * 100) / 100;
  const r1 = x => Math.round(x * 10) / 10;
  const copy = e => JSON.parse(JSON.stringify(e));
  const isInt = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
  const isNum = (n, lo, hi) => typeof n === 'number' && Number.isFinite(n) && n >= lo && n <= hi;
  const zero = () => ({ grano: 0, carbone: 0, ferro: 0 });
  const fmt = n => String(r2(n)).replace('.', ',');
  const signed = n => (n > 0.004 ? '+' : n < -0.004 ? MINUS : '') + fmt(Math.abs(n));
  const perc = n => (n === 0 ? 'allo 0%' : ((n === 1 || n === 8 || n === 11 || (n >= 80 && n < 90)) ? 'all\'' : 'al ') + n + '%');   // «al 25%», «all'81%»
  const monthsText = x => {
    if (x < 1) return 'meno di un mese';
    const v = r1(x);
    if (Number.isInteger(v)) return v === 1 ? '1 mese' : v + ' mesi';
    return fmt(v) + ' mesi';
  };

  /* ---- the scenario (illustrative test values, not history) ---------------------------------------------------------------- */
  const SCENARIOS = {
    ottocento: {
      label: 'Economia, 1862 (prova)',
      nation: 'Regno di Aldoria (nazione di fantasia)',
      year: '1862',
      premise: 'Nazione di fantasia con valori economici di prova, illustrativi e non storici: grano, carbone e ferro. Il Ducato di Brenna fornisce quasi tutto il carbone che arriva dall\'estero e sta per interrompere le consegne.',
      // per month: stock at the start, domestic production, civil need (served first), need of the industry at full activity
      resources: {
        grano:   { stock: 150, production: 80, civil: 95, industry: 0 },
        carbone: { stock: 120, production: 40, civil: 20, industry: 80 },
        ferro:   { stock: 60,  production: 40, civil: 0,  industry: 45 }
      },
      treasury: 400, fixedIncome: 90, industryIncome: 90, fixedSpending: 120,       // scudi; the income grows with the industrial activity
      partners: { brenna: 'Ducato di Brenna', marenna: 'Repubblica di Marenna', torvia: 'Lega di Torvia' },
      articles: { brenna: 'il', marenna: 'la', torvia: 'la' },            // for the sentences: «del Ducato di Brenna», «con la Repubblica di Marenna»
      // the catalogue of agreements: the only terms that exist. «since» = agreement already running from that month at the start of the game;
      // «delay» = months between the signature and the first delivery; «length» = months of deliveries (0 = no end)
      offers: {
        'brenna-carbone':  { partner: 'brenna',  resource: 'carbone', qty: 60, price: 30, delay: 0, length: 0, since: 1 },
        'marenna-grano':   { partner: 'marenna', resource: 'grano',   qty: 20, price: 12, delay: 0, length: 0, since: 1 },
        'torvia-ferro':    { partner: 'torvia',  resource: 'ferro',   qty: 10, price: 10, delay: 0, length: 0, since: 1 },
        'marenna-carbone': { partner: 'marenna', resource: 'carbone', qty: 45, price: 70, delay: 2, length: 12 },
        'torvia-carbone':  { partner: 'torvia',  resource: 'carbone', qty: 25, price: 40, delay: 1, length: 12 },
        'marenna-grano-2': { partner: 'marenna', resource: 'grano',   qty: 25, price: 15, delay: 1, length: 12 },
        'torvia-ferro-2':  { partner: 'torvia',  resource: 'ferro',   qty: 15, price: 20, delay: 1, length: 12 }
      },
      investments: {
        'miniera-carbone': { name: 'Nuova miniera di carbone', resource: 'carbone', cost: 300, months: 6, qty: 30, done: 'è entrata in produzione la nuova miniera di carbone' }
      },
      // rationing: the highest activity the industry is allowed (percent); free of money, but it lowers the income at once
      rationing: [{ name: 'nessuno', target: 100 }, { name: 'leggero', target: 80 }, { name: 'severo', target: 60 }],
      // the script of the scenario: in month 2 the supplier of coal is lost and two substitutes put an offer on the table
      events: [{ month: 2, type: 'loss', partner: 'brenna', opens: ['marenna-carbone', 'torvia-carbone'] }]
    }
  };
  const sc = e => SCENARIOS[e.sc];

  function create(id) {
    const S = SCENARIOS[id];
    if (!S) return null;
    const e = { sc: id, m: 0, w: 0, stock: zero(), treasury: S.treasury, ration: 0, activity: 100, offers: {}, invest: {}, log: [] };
    for (const x of RESOURCES) e.stock[x] = S.resources[x].stock;
    for (const id2 in S.offers) if (S.offers[id2].since) e.offers[id2] = { s: 'confermata', da: S.offers[id2].since };
    return e;
  }

  /* ---- the rules ------------------------------------------------------------------------------------------------------------ */
  const targetOf = (S, ration) => S.rationing[Math.max(0, Math.min(S.rationing.length - 1, ration | 0))].target;
  // partners whose supply has ended by month m (the script says so: it never depends on an answer)
  const lostBy = (S, m) => { const lost = {}; for (const v of S.events) if (v.type === 'loss' && v.month <= m) lost[v.partner] = true; return lost; };
  // does the confirmed agreement «id» deliver in month k?
  const delivers = (S, e, id, k, lost) => {
    const o = S.offers[id], st = e.offers[id];
    if (!st || st.s !== 'confermata' || k < st.da) return false;
    if (o.length > 0 && k > st.da + o.length - 1) return false;
    return !lost[o.partner];
  };
  const productionAt = (S, e, x, k) => {
    let p = S.resources[x].production;
    for (const id in e.invest) {
      const iv = S.investments[id];
      if (iv && iv.resource === x && k > e.invest[id].start + iv.months) p += iv.qty;
    }
    return p;
  };

  // One month of consumption. The civil need is served first; the industry works at the highest level every input allows, never above
  // the target. So a stock is emptied first, and the activity falls only once an input has run out (that input ends the month at exactly 0).
  function compute(S, stock, prod, imp, target) {
    const R = S.resources, avail = {}, civ = {}, rest = {}, out = { stock: {}, used: {}, short: {} };
    for (const x of RESOURCES) {
      avail[x] = r2(stock[x] + prod[x] + imp[x]);
      civ[x] = Math.min(R[x].civil, avail[x]);
      rest[x] = avail[x] - civ[x];
      out.short[x] = r2(R[x].civil - civ[x]);
    }
    let f = target / 100;
    for (const x of RESOURCES) if (R[x].industry > 0) f = Math.min(f, rest[x] / R[x].industry);
    f = Math.max(0, f);
    for (const x of RESOURCES) {
      const ind = R[x].industry * f;
      out.used[x] = r2(civ[x] + ind);
      const limiting = R[x].industry > 0 && rest[x] / R[x].industry <= f + 1e-12;
      out.stock[x] = limiting ? 0 : Math.max(0, r2(avail[x] - civ[x] - ind));
    }
    out.f = f;
    out.activity = r2(f * 100);
    return out;
  }

  // The next month. With opt.quiet the month is the one at the current rate: no event of the script happens (so the future is not given away).
  function step(e, opt) {
    const S = sc(e), k = e.m + 1, n = copy(e), ev = [];
    const quiet = !!(opt && opt.quiet);
    if (!quiet) {
      for (const v of S.events) {
        if (v.month !== k || v.type !== 'loss') continue;
        ev.push({ k, t: 'loss', p: v.partner });
        for (const id of v.opens || []) {
          if (own(S.offers, id) && !own(n.offers, id) && S.offers[id].partner !== v.partner) { n.offers[id] = { s: 'aperta' }; ev.push({ k, t: 'offer', o: id }); }
        }
      }
    }
    const lost = lostBy(S, quiet ? e.m : k);
    // the agreements that deliver this month are paid first (before the running costs of the state), from the treasury and the fixed income of the
    // month, in the order of the catalogue; one that cannot be paid delivers nothing
    let cash = r2(n.treasury + S.fixedIncome), prices = 0;
    const imp = zero();
    for (const id in S.offers) {
      const o = S.offers[id], st = n.offers[id];
      if (st && st.s === 'confermata' && o.length > 0 && k === st.da + o.length && !lost[o.partner]) ev.push({ k, t: 'end', o: id });
      if (!delivers(S, n, id, k, lost)) continue;
      if (cash >= o.price) {
        cash = r2(cash - o.price); prices = r2(prices + o.price); imp[o.resource] = r2(imp[o.resource] + o.qty);
        if (k === st.da && !o.since) ev.push({ k, t: 'start', o: id });          // the agreements of the opening situation are not news
      } else ev.push({ k, t: 'unpaid', o: id });
    }
    for (const id in n.invest) { const iv = S.investments[id]; if (iv && k === n.invest[id].start + iv.months + 1) ev.push({ k, t: 'built', i: id }); }
    const prod = zero();
    for (const x of RESOURCES) prod[x] = productionAt(S, n, x, k);
    const c = compute(S, n.stock, prod, imp, targetOf(S, n.ration));
    const income = r2(S.fixedIncome + S.industryIncome * c.f);
    const spendable = r2(cash + S.industryIncome * c.f);                          // «cash» already holds the fixed income
    const spending = Math.min(S.fixedSpending, spendable);
    n.stock = c.stock; n.activity = c.activity; n.treasury = r2(spendable - spending); n.m = k;
    n.log = n.log.concat(ev).slice(-MAX_LOG);
    const rec = { k, activity: c.activity, stock: copy(c.stock), prod, imp, used: c.used, short: c.short, income, spending, prices, treasury: n.treasury, events: ev };
    return { e: n, rec };
  }

  // Time passes by weeks; every four weeks one month is calculated, one after the other, so a jump of six months and six jumps of one month are the same.
  function advance(e, weeks) {
    const add = Math.max(0, Math.min(MAX_MONTHS * WEEKS_PER_MONTH, Math.floor(Number(weeks) || 0)));
    const tot = e.w + add, months = Math.min(Math.floor(tot / WEEKS_PER_MONTH), Math.max(0, MAX_MONTHS - e.m));   // never past the last month a save accepts
    let cur = copy(e);
    cur.w = months < Math.floor(tot / WEEKS_PER_MONTH) ? 0 : tot % WEEKS_PER_MONTH;
    const recs = [];
    for (let i = 0; i < months; i++) { const p = step(cur); cur = p.e; recs.push(p.rec); }
    return { e: cur, recs, from: e.m, to: cur.m };
  }

  /* ---- what the player sees ------------------------------------------------------------------------------------------------- */
  // The next month at the current rate (nothing new happens): per resource production, imports, demand at the current target, net, months the stock lasts.
  function balance(e) {
    const S = sc(e), p = step(e, { quiet: true }), t = targetOf(S, e.ration);
    const out = { k: p.rec.k, target: t, activity: p.rec.activity, resources: {}, treasury: { income: p.rec.income, spending: p.rec.spending, prices: p.rec.prices, net: r2(p.rec.income - p.rec.spending - p.rec.prices) } };
    for (const x of RESOURCES) {
      const R = S.resources[x], demand = r2(R.civil + R.industry * t / 100), net = r2(p.rec.prod[x] + p.rec.imp[x] - demand);
      // net = what comes in minus the need at the current target; delta = how the stock really moves (it cannot go below zero)
      out.resources[x] = { stock: e.stock[x], production: p.rec.prod[x], imports: p.rec.imp[x], demand, net, delta: r2(p.rec.stock[x] - e.stock[x]), months: net < -0.004 ? e.stock[x] / -net : null };
    }
    return out;
  }

  const partnerName = (S, p) => (S.partners[p] || p);
  // The name of a partner inside a sentence, with its article: «il Ducato di Brenna», «del Ducato di Brenna», «con la Repubblica di Marenna».
  const artOf = (S, p) => (S.articles && (S.articles[p] === 'il' || S.articles[p] === 'la')) ? S.articles[p] : '';
  const partnerThe = (S, p) => (artOf(S, p) ? artOf(S, p) + ' ' : '') + partnerName(S, p);
  const partnerOf = (S, p) => ({ il: 'del', la: 'della' }[artOf(S, p)] || 'di') + ' ' + partnerName(S, p);
  const partnerWith = (S, p) => 'con ' + partnerThe(S, p);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  // why the flows of a resource are what they are: the two latest events that changed them (newest first), each with its effect per month
  function causes(e, x, b) {
    const S = sc(e), out = [];
    const q = id => S.offers[id].qty;
    // an input the industry needs piles up (or falls less) when the industry works below its target because another input is missing
    const r = b && b.resources[x];
    if (r && S.resources[x].industry > 0 && b.activity < b.target - 0.5 && r.stock + r.delta > 0.004) out.push(`l'industria lavora ${perc(Math.round(b.activity))}`);
    for (let i = e.log.length - 1; i >= 0 && out.length < 2; i--) {
      const v = e.log[i];
      if (!FLOW_EVENTS.includes(v.t)) continue;
      if (v.t === 'loss') {
        let lostQty = 0;
        for (const id in S.offers) { const st = e.offers[id]; if (S.offers[id].partner === v.p && S.offers[id].resource === x && st && st.s === 'confermata' && st.da <= v.k) lostQty += q(id); }
        if (lostQty > 0) out.push(`è finita la fornitura ${partnerOf(S, v.p)} (${MINUS}${fmt(lostQty)})`);
      } else if (v.t === 'start' && S.offers[v.o] && S.offers[v.o].resource === x) out.push(`è cominciato l'accordo ${partnerWith(S, S.offers[v.o].partner)} (+${fmt(q(v.o))})`);
      else if (v.t === 'end' && S.offers[v.o] && S.offers[v.o].resource === x) out.push(`è scaduto l'accordo ${partnerWith(S, S.offers[v.o].partner)} (${MINUS}${fmt(q(v.o))})`);
      else if (v.t === 'unpaid' && S.offers[v.o] && S.offers[v.o].resource === x) out.push(`l'accordo ${partnerWith(S, S.offers[v.o].partner)} non è stato pagato (${MINUS}${fmt(q(v.o))})`);
      else if (v.t === 'built' && S.investments[v.i] && S.investments[v.i].resource === x) out.push(`${S.investments[v.i].done} (+${fmt(S.investments[v.i].qty)})`);
      else if (v.t === 'ration' && S.resources[x].industry > 0) out.push(v.v > 0 ? `c'è il razionamento ${S.rationing[v.v].name}` : 'il razionamento è finito');
    }
    return out.join(', dopo che ');
  }

  // The three short lines of the panel: what is missing, how long it lasts at the current rate, why the stocks change.
  function summary(e) {
    const S = sc(e), b = balance(e), missing = [], changing = [];
    for (const x of RESOURCES) {
      if (b.resources[x].net < -0.004) missing.push(x);
      if (Math.abs(b.resources[x].delta) >= 0.005) changing.push(x);
    }
    const lines = {};
    lines.missing = missing.length
      ? 'Manca: ' + missing.map(x => `${x} (${fmt(-b.resources[x].net)} al mese)`).join(', ') + '.'
      : 'Non manca nulla: grano, carbone e ferro bastano al ritmo attuale.';
    if (missing.length) {
      const ended = missing.filter(x => e.stock[x] <= 0.004), lasting = missing.filter(x => e.stock[x] > 0.004);
      const parts = lasting.map(x => `${x} ${monthsText(b.resources[x].months)}`).concat(ended.map(x => `${x} già finito`));
      // the stocks go first; the industry is hit only when an input it needs has run out
      const needed = missing.filter(x => S.resources[x].industry > 0);
      const tail = needed.some(x => e.stock[x] <= 0.004) ? `; il mese prossimo l'industria lavora ${perc(Math.round(b.activity))}`
        : needed.length ? '; finite le scorte, l\'attività industriale scende' : '';
      lines.holds = 'Regge: ' + parts.join(', ') + (lasting.length ? ' al ritmo attuale' : '') + tail + '.';
    } else lines.holds = 'Regge: tutto, al ritmo attuale.';
    const tr = b.treasury;
    if (e.treasury <= 0.004 && tr.spending < S.fixedSpending - 0.004) lines.holds += ' Tesoro a zero: le spese correnti non sono coperte.';
    else if (tr.net < -0.004 && e.treasury / -tr.net <= 36) lines.holds += ` Tesoro: regge ${monthsText(e.treasury / -tr.net)}.`;
    const order = missing.concat(changing.filter(x => !missing.includes(x)));
    lines.why = order.length
      ? 'Perché le scorte cambiano: ' + order.map(x => {
        const r = b.resources[x], c = causes(e, x, b);
        const what = Math.abs(r.delta) >= 0.005 ? `${x} ${signed(r.delta)} al mese` : `${x} resta a zero (ne mancano ${fmt(-r.net)} al mese)`;
        return what + (c ? ': ' + c : '');
      }).join('; ') + '.'
      : 'Perché le scorte cambiano: non cambiano, produzione e importazioni coprono i consumi.';
    return { month: e.m, activity: e.activity, treasury: e.treasury, ration: S.rationing[e.ration].name, missing, lines, balance: b };
  }

  /* ---- decisions: each one is checked here, nothing else changes the state -------------------------------------------------- */
  function checkOffer(e, id) {
    const S = sc(e);
    if (typeof id !== 'string' || !own(S.offers, id)) return { ok: false, why: 'Offerta sconosciuta.' };
    const o = S.offers[id], st = e.offers[id];
    if (!st) return { ok: false, why: 'L\'offerta non è sul tavolo.' };
    if (st.s === 'confermata') return { ok: false, why: 'Accordo già confermato.' };
    if (st.s === 'rifiutata') return { ok: false, why: 'Offerta già rifiutata.' };
    if (lostBy(S, e.m)[o.partner]) return { ok: false, why: cap(partnerThe(S, o.partner)) + ' non fornisce più.' };
    const need = GUARANTEE_MONTHS * o.price;
    if (e.treasury < need) return { ok: false, why: `Serve un tesoro di almeno ${need} scudi per coprire ${GUARANTEE_MONTHS} mesi di prezzo (ne hai ${fmt(e.treasury)}).` };
    return { ok: true, why: '' };
  }
  function checkInvestment(e, id) {
    const S = sc(e);
    if (typeof id !== 'string' || !own(S.investments, id)) return { ok: false, why: 'Investimento sconosciuto.' };
    const iv = S.investments[id];
    if (own(e.invest, id)) return { ok: false, why: e.m > e.invest[id].start + iv.months ? 'Già finito.' : 'Già in corso.' };
    if (e.treasury < iv.cost) return { ok: false, why: `Servono ${iv.cost} scudi (ne hai ${fmt(e.treasury)}).` };
    return { ok: true, why: '' };
  }
  const withLog = (n, ev) => { n.log = n.log.concat([ev]).slice(-MAX_LOG); return n; };

  // The player confirms an offer that is on the table: from now on it is an agreement, once (a second confirmation changes nothing).
  function confirm(e, id) {
    const c = checkOffer(e, id);
    if (!c.ok) return { ok: false, e, why: c.why };
    const S = sc(e), n = copy(e);
    n.offers[id] = { s: 'confermata', da: e.m + 1 + S.offers[id].delay };
    return { ok: true, e: withLog(n, { k: e.m, t: 'signed', o: id }), why: '' };
  }
  function refuse(e, id) {
    const S = sc(e);
    if (typeof id !== 'string' || !own(S.offers, id) || !e.offers[id] || e.offers[id].s !== 'aperta') return { ok: false, e, why: 'L\'offerta non è sul tavolo.' };
    const n = copy(e);
    n.offers[id] = { s: 'rifiutata' };
    return { ok: true, e: withLog(n, { k: e.m, t: 'refused', o: id }), why: '' };
  }
  // The story (the model) may put offers of the catalogue on the table, by their code. Anything else is ignored; no number comes from it.
  function propose(e, ids) {
    const S = sc(e), n = copy(e), lost = lostBy(S, e.m), opened = [];
    let ignored = 0;
    const list = Array.isArray(ids) ? ids : [];
    list.slice(0, MAX_PROPOSALS).forEach(id => {
      if (typeof id === 'string' && own(S.offers, id) && !own(n.offers, id) && !lost[S.offers[id].partner]) {
        n.offers[id] = { s: 'aperta' }; opened.push(id); n.log = n.log.concat([{ k: e.m, t: 'offer', o: id }]).slice(-MAX_LOG);
      } else ignored++;
    });
    ignored += Math.max(0, list.length - MAX_PROPOSALS);
    return { e: opened.length ? n : e, opened, ignored };
  }
  function setRation(e, level) {
    const S = sc(e);
    if (!isInt(level, 0, S.rationing.length - 1)) return { ok: false, e, why: 'Livello di razionamento sconosciuto.' };
    if (level === e.ration) return { ok: true, e, why: '' };
    const n = copy(e);
    n.ration = level;
    return { ok: true, e: withLog(n, { k: e.m, t: 'ration', v: level }), why: '' };
  }
  function invest(e, id) {
    const c = checkInvestment(e, id);
    if (!c.ok) return { ok: false, e, why: c.why };
    const S = sc(e), n = copy(e);
    n.treasury = r2(n.treasury - S.investments[id].cost);
    n.invest[id] = { start: e.m };
    return { ok: true, e: withLog(n, { k: e.m, t: 'invest', i: id }), why: '' };
  }

  // What can be done right now, with the reason when it cannot.
  function actions(e) {
    const S = sc(e), out = { offers: [], rationing: [], investments: [] };
    for (const id in S.offers) {
      const st = e.offers[id];
      if (!st || st.s !== 'aperta') continue;
      const o = S.offers[id], c = checkOffer(e, id);
      out.offers.push({ id, partner: o.partner, partnerName: partnerName(S, o.partner), resource: o.resource, qty: o.qty, price: o.price, delay: o.delay, length: o.length, can: c.ok, why: c.why });
    }
    S.rationing.forEach((r, i) => out.rationing.push({ level: i, name: r.name, target: r.target, active: i === e.ration }));
    for (const id in S.investments) {
      const iv = S.investments[id], c = checkInvestment(e, id);
      const state = !own(e.invest, id) ? 'disponibile' : (e.m > e.invest[id].start + iv.months ? 'finito' : 'in corso');
      out.investments.push({ id, name: iv.name, resource: iv.resource, cost: iv.cost, months: iv.months, qty: iv.qty, state, can: c.ok, why: c.why });
    }
    return out;
  }
  // The offers the story may still propose (not on the table, not decided, the partner still there): code and fixed terms, to be shown to the model
  function proposable(e) {
    const S = sc(e), lost = lostBy(S, e.m), out = [];
    for (const id in S.offers) if (!own(e.offers, id) && !lost[S.offers[id].partner]) out.push(id);
    return out;
  }
  const offerText = (S, id) => {
    const o = S.offers[id];
    return `${id} (${partnerName(S, o.partner)}: ${o.resource} ${o.qty} al mese${o.length ? ' per ' + o.length + ' mesi' : ''}, ${o.price} scudi al mese, ${o.delay ? 'comincia dopo ' + o.delay + (o.delay === 1 ? ' mese' : ' mesi') : 'comincia subito'})`;
  };
  // forPlayer: in the chronicle the offers are told in words (the codes are for the model, which has to name them); in the request to the model they carry their code
  const eventText = (S, v, forPlayer) => {
    const o = S.offers[v.o], what = o ? `${o.resource} ${o.qty} al mese` : '';
    if (v.t === 'loss') return `${partnerThe(S, v.p)} interrompe le forniture`;
    if (v.t === 'offer') return forPlayer && o ? `sul tavolo un'offerta ${partnerOf(S, o.partner)}: ${what}` : `sul tavolo l'offerta ${v.o}`;
    if (v.t === 'start') return forPlayer && o ? `comincia l'accordo ${partnerWith(S, o.partner)}: ${what}` : `comincia l'accordo ${v.o}`;
    if (v.t === 'end') return forPlayer && o ? `scade l'accordo ${partnerWith(S, o.partner)}: ${what}` : `scade l'accordo ${v.o}`;
    if (v.t === 'unpaid') return forPlayer && o ? `l'accordo ${partnerWith(S, o.partner)} (${what}) non è pagato e non consegna` : `l'accordo ${v.o} non è pagato e non consegna`;
    if (v.t === 'built') return S.investments[v.i].done;
    return '';
  };

  /* ---- text for the model and for the chronicle ----------------------------------------------------------------------------- */
  // The read-only block added to the request: the numbers are the game's, the model may tell them and name offers of the catalogue, nothing more.
  function promptBlock(e, plan) {
    const S = sc(e), s = summary(e), a = actions(e), L = [];
    L.push('Economia di prova (la calcola il gioco con valori illustrativi e non storici: tu NON cambi questi numeri, NON ne inventi altri e NON decidi scorte, forniture o attività industriale; puoi raccontarli e proporre soltanto accordi del catalogo).');
    L.push(`Mese di gioco ${e.m}. Attività industriale civile ${Math.round(e.activity)}%. Tesoro ${fmt(e.treasury)} scudi. Razionamento: ${s.ration}. Scorte: ${RESOURCES.map(x => x + ' ' + fmt(e.stock[x])).join(', ')}. ${s.lines.missing} ${s.lines.holds}`);
    const running = [], coming = [];
    for (const id in S.offers) {
      const st = e.offers[id], o = S.offers[id];
      if (!st || st.s !== 'confermata') continue;
      const lost = lostBy(S, e.m);
      if (lost[o.partner] || (o.length > 0 && e.m + 1 > st.da + o.length - 1)) continue;
      (st.da <= e.m + 1 ? running : coming).push(`${partnerName(S, o.partner)}: ${o.resource} ${o.qty} al mese${st.da > e.m + 1 ? ' dal mese ' + st.da : ''}`);
    }
    if (running.length) L.push('Accordi in corso: ' + running.join('; ') + '.');
    if (coming.length) L.push('Accordi firmati che cominciano più avanti: ' + coming.join('; ') + '.');
    if (a.offers.length) L.push('Offerte sul tavolo, che decide il giocatore: ' + a.offers.map(o => offerText(S, o.id)).join('; ') + '.');
    for (const iv of a.investments) if (iv.state !== 'disponibile') L.push(`Investimento ${iv.state}: ${iv.name}.`);
    if (plan && plan.recs && plan.recs.length) {
      const lines = [];
      for (const r of plan.recs) {
        const evs = r.events.map(v => eventText(S, v)).filter(Boolean);
        lines.push(`mese ${r.k}: attività ${Math.round(r.activity)}%, scorte ${RESOURCES.map(x => x + ' ' + fmt(r.stock[x])).join(', ')}${evs.length ? ' (' + evs.join('; ') + ')' : ''}`);
      }
      L.push('Che cosa calcola il gioco per il periodo che stai per raccontare: ' + lines.join('; ') + '. Racconta in modo coerente con questi numeri.');
      L.push(`Il valore "economia" della risposta segue l'attività industriale: scrivi ${Math.round(plan.e.activity)}.`);
    } else L.push(`Il valore "economia" della risposta segue l'attività industriale: scrivi ${Math.round(e.activity)}.`);
    const prop = proposable(e);
    if (prop.length) L.push('Accordi che puoi proporre, con questi termini fissi, solo scrivendone il codice nel campo "accordi_proposti" (al massimo ' + MAX_PROPOSALS + ' per risposta): ' + prop.map(id => offerText(S, id)).join('; ') + '. Non cambiare quantità, prezzi o durate: il giocatore decide se confermare.');
    return L.join(' ') + '\n';
  }
  // The lines of the chronicle for a period (one line per change of activity, one per event, then the stocks at the end).
  function chronicle(e, plan) {
    const S = sc(e), L = [];
    if (!plan || !plan.recs.length) return L;
    const first = plan.recs[0], last = plan.recs[plan.recs.length - 1];
    L.push(plan.recs.length === 1 ? `Mese ${first.k}.` : `Dal mese ${first.k} al mese ${last.k}.`);
    for (const r of plan.recs) for (const v of r.events) { const t = eventText(S, v, true); if (t) L.push(`Mese ${r.k}: ${t}.`); }
    const runs = [];
    for (const r of plan.recs) { const a = Math.round(r.activity); if (!runs.length || runs[runs.length - 1].a !== a) runs.push({ a, k: r.k }); }
    L.push('Attività industriale civile: ' + (runs.length === 1 ? runs[0].a + '%.' : runs.map((r, i) => (i ? `${r.a}% dal mese ${r.k}` : `${r.a}%`)).join(', poi ') + '.'));
    L.push('Scorte a fine periodo: ' + RESOURCES.map(x => x + ' ' + fmt(last.stock[x])).join(', ') + '; tesoro ' + fmt(last.treasury) + ' scudi.');
    return L;
  }

  // The agreements on the table or decided, with where each one stands (for the page: the full balance lists them).
  function agreements(e) {
    const S = sc(e), lost = lostBy(S, e.m), out = [];
    for (const id in S.offers) {
      const st = e.offers[id], o = S.offers[id];
      if (!st) continue;
      const row = { id, partner: o.partner, partnerName: partnerName(S, o.partner), resource: o.resource, qty: o.qty, price: o.price, delay: o.delay, length: o.length, state: st.s, status: st.s };
      if (st.s === 'confermata') {
        row.from = st.da; row.until = o.length > 0 ? st.da + o.length - 1 : 0;
        row.status = lost[o.partner] ? 'interrotto' : (e.m + 1 < st.da ? 'da iniziare' : (o.length > 0 && e.m + 1 > row.until ? 'scaduto' : 'in corso'));
      }
      out.push(row);
    }
    return out;
  }
  // What the Consigliere is told: the same numbers, to explain and to advise on, never to change.
  function adviceBlock(e) {
    const S = sc(e), s = summary(e), a = actions(e), L = [];
    L.push('Economia di prova (la calcola il gioco, con valori illustrativi e non storici: tu puoi spiegarla e consigliare, ma non cambiare né inventare numeri).');
    L.push(`Mese di gioco ${e.m}. Attività industriale civile ${Math.round(e.activity)}%. Tesoro ${fmt(e.treasury)} scudi. Razionamento: ${s.ration}. Scorte: ${RESOURCES.map(x => x + ' ' + fmt(e.stock[x])).join(', ')}.`);
    L.push(`${s.lines.missing} ${s.lines.holds} ${s.lines.why}`);
    if (a.offers.length) L.push('Offerte sul tavolo, che decide il giocatore: ' + a.offers.map(o => offerText(S, o.id)).join('; ') + '.');
    L.push('Risposte possibili: negoziare un accordo (si paga ogni mese e le consegne cominciano dopo qualche mese), razionare (gratis e subito, ma abbassa le entrate e dà solo tempo), investire ('
      + a.investments.map(iv => `${iv.name.toLowerCase()}: ${iv.cost} scudi, ${iv.months} mesi di lavori, poi +${iv.qty} ${iv.resource} al mese per sempre; ${iv.state}`).join('; ') + ').');
    return L.join(' ') + '\n';
  }

  /* ---- saving ---------------------------------------------------------------------------------------------------------------- */
  const forSave = e => copy(e);
  // A saved economy is checked field by field; anything that does not hold gives null (the game then goes on without the module).
  // The terms of the agreements are not saved: only their code and the month they start, the terms come from the catalogue.
  function clean(raw) {
    if (!isObj(raw) || !own(SCENARIOS, raw.sc)) return null;
    const S = SCENARIOS[raw.sc];
    if (!isInt(raw.m, 0, MAX_MONTHS) || !isInt(raw.w, 0, WEEKS_PER_MONTH - 1)) return null;
    if (!isObj(raw.stock) || !isNum(raw.treasury, 0, 1e9) || !isInt(raw.ration, 0, S.rationing.length - 1)) return null;
    const e = { sc: raw.sc, m: raw.m, w: raw.w, stock: zero(), treasury: r2(raw.treasury), ration: raw.ration, activity: isNum(raw.activity, 0, 100) ? r2(raw.activity) : 100, offers: {}, invest: {}, log: [] };
    for (const x of RESOURCES) { if (!isNum(raw.stock[x], 0, 1e7)) return null; e.stock[x] = r2(raw.stock[x]); }
    if (isObj(raw.offers)) for (const id in raw.offers) {
      const st = raw.offers[id];
      if (!own(S.offers, id) || !isObj(st)) continue;                                    // an offer that is not in the catalogue is dropped
      if (st.s === 'aperta' || st.s === 'rifiutata') e.offers[id] = { s: st.s };
      else if (st.s === 'confermata' && isInt(st.da, 1, e.m + 1 + S.offers[id].delay)) e.offers[id] = { s: 'confermata', da: st.da };
    }
    if (isObj(raw.invest)) for (const id in raw.invest) {
      if (own(S.investments, id) && isObj(raw.invest[id]) && isInt(raw.invest[id].start, 0, e.m)) e.invest[id] = { start: raw.invest[id].start };
    }
    // the offers that the script put on the table by now are on the table (or decided), never missing
    for (const v of S.events) if (v.type === 'loss' && v.month <= e.m) for (const id of v.opens || []) if (own(S.offers, id) && !own(e.offers, id) && S.offers[id].partner !== v.partner) e.offers[id] = { s: 'aperta' };
    if (Array.isArray(raw.log)) for (const v of raw.log.slice(-MAX_LOG)) {
      if (!isObj(v) || !EVENT_TYPES.includes(v.t) || !isInt(v.k, 0, e.m + 1)) continue;
      const ev = { k: v.k, t: v.t };
      if (own(v, 'p')) { if (!own(S.partners, v.p)) continue; ev.p = v.p; }
      if (own(v, 'o')) { if (!own(S.offers, v.o)) continue; ev.o = v.o; }
      if (own(v, 'i')) { if (!own(S.investments, v.i)) continue; ev.i = v.i; }
      if (own(v, 'v')) { if (!isInt(v.v, 0, S.rationing.length - 1)) continue; ev.v = v.v; }
      e.log.push(ev);
    }
    return e;
  }

  // a consistency check of the data of the scenarios (used by the tests)
  function selfCheck() {
    const bad = [];
    for (const id in SCENARIOS) {
      const S = SCENARIOS[id];
      for (const x of RESOURCES) if (!S.resources[x]) bad.push(`${id}: manca ${x}`);
      for (const p in S.partners) if (!(S.articles && (S.articles[p] === 'il' || S.articles[p] === 'la'))) bad.push(`${id}/${p}: il fornitore non ha l'articolo («il» o «la»)`);
      for (const oid in S.offers) {
        const o = S.offers[oid];
        if (!S.partners[o.partner]) bad.push(`${id}/${oid}: fornitore sconosciuto`);
        if (!RESOURCES.includes(o.resource)) bad.push(`${id}/${oid}: risorsa sconosciuta`);
        if (!(o.qty > 0 && o.price >= 0 && o.delay >= 0 && o.length >= 0)) bad.push(`${id}/${oid}: termini non validi`);
      }
      for (const v of S.events) for (const oid of v.opens || []) if (!S.offers[oid]) bad.push(`${id}: l'evento apre ${oid}, che non esiste`);
      for (const iid in S.investments) if (!RESOURCES.includes(S.investments[iid].resource)) bad.push(`${id}/${iid}: risorsa sconosciuta`);
      if (S.rationing[0].target !== 100) bad.push(`${id}: il primo livello di razionamento deve essere 100`);
    }
    return bad;
  }

  return { RESOURCES, WEEKS_PER_MONTH, MAX_LOG, MAX_MONTHS, GUARANTEE_MONTHS, MAX_PROPOSALS, SCENARIOS, create, step, advance, balance, summary, actions, proposable,
    confirm, refuse, propose, setRation, invest, checkOffer, checkInvestment, promptBlock, adviceBlock, agreements, chronicle, forSave, clean, selfCheck, fmt, signed, monthsText, compute, delivers, lostBy, partnerWith };
})();
/* ECO:END */
