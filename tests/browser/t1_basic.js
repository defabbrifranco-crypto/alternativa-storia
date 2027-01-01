const { launch, check, summary } = require('./harness');
(async () => {
  const { browser, page, errors } = await launch({ width: 640, height: 900, mobile: false });
  console.log('— load & structure');
  check('no errors on load', errors.length === 0, errors);
  const r = await page.evaluate(() => {
    const t = window.__t, ids = Object.keys(t.provinces);
    const polys = document.querySelectorAll('#mapLayer .province-poly');
    const withoutEl = ids.filter(id => !t.provinceEls[id] || !t.provinceEls[id].length);
    const noNb = ids.filter(id => !t.provinces[id].neighbors.length);
    let asym = 0;
    ids.forEach(a => t.provinces[a].neighbors.forEach(b => { if (!t.provinces[b]) asym += 1000; else if (!t.provinces[b].neighbors.includes(a)) asym++; }));
    const dataIds = new Set([...polys].map(p => p.dataset.id));
    const byOwner = {}; ids.forEach(id => { const o = t.provinces[id].owner; byOwner[o] = (byOwner[o] || 0) + 1; });
    const badOwner = ids.filter(id => !t.countries[t.provinces[id].owner]);
    const labels = t.labelEls.length;
    return { n: ids.length, polys: polys.length, uniqueDataIds: dataIds.size, withoutEl: withoutEl.length, noNb: noNb.length, asym,
             badOwner: badOwner.length, labels, ITA: byOwner.ITA, FRA: byOwner.FRA, URSS: byOwner.URSS, TUR: byOwner.TUR, THA: byOwner.THA, GBR: byOwner.GBR,
             viewBox: document.getElementById('euroSvg').getAttribute('viewBox'), VBW: t.VBW,
             texts: document.querySelectorAll('#mapLayer text').length, titles: document.querySelectorAll('#mapLayer .province-poly > title').length };
  });
  console.log(r);
  check('1654 provinces', r.n === 1654, r.n);
  check('every province has polygon element(s) with data-id', r.withoutEl === 0 && r.uniqueDataIds === 1654, r);
  check('polygon count >= 1654', r.polys >= 1654, r.polys);
  check('every province has neighbours', r.noNb === 0, r.noNb);
  check('adjacency symmetric and valid', r.asym === 0, r.asym);
  check('all owners are known countries', r.badOwner === 0);
  check('ITA 19, FRA 21, URSS 20, TUR 65, THA 69, GBR 4', r.ITA === 19 && r.FRA === 21 && r.URSS === 20 && r.TUR === 65 && r.THA === 69 && r.GBR === 4, r);
  check('viewBox widened to the east for the Americas and Greenland', r.viewBox === '0 0 8850 3200' && r.VBW === 8850, r);
  check('labels: 211 states + 1539 regions', r.labels === 211 + 1539, r.labels);
  check('text nodes created lazily (far fewer than labels at start)', r.texts < 400, r.texts);
  const hd = await page.evaluate(() => {
    const t = window.__t, cards = {};
    for (const c of ['KWT', 'QAT', 'CYP', 'OMN']) {
      const country = t.countries[c];
      const id = Object.keys(t.provinces).find(id => t.initialTerritory[id].owner === c);
      t.openProvincePanel(id);
      cards[c] = {
        colour: country.color,
        fills: t.provinceEls[id].map(p => p.getAttribute('fill')),
        bloc: Object.keys(t.STATES.meta.relations.blocs).filter(b => t.STATES.meta.relations.blocs[b].alliances.includes(country.alliance)),
        label: document.getElementById('pp-statealliance').textContent,
        lines: [...document.getElementById('pp-statenote').children].map(el => el.textContent)
      };
    }
    return { title: document.querySelector('#fixedScenarioPanel .section-title').textContent, pageTitle: document.title,
      legend: [...document.querySelectorAll('#fixedScenarioPanel .legend:not(.legend-own) > span')].map(s => s.textContent.trim()),
      note: document.getElementById('legendNote').textContent, cards };
  });
  check('scenario title: 31 dicembre 1960', hd.title === 'Scenario fisso — 31 dicembre 1960 · Espansione geografica', hd.title);
  check('page title unchanged', hd.pageTitle === 'Storia Alternativa — prototipo', hd.pageTitle);
  check('legend: five game colour families, not legal memberships',
    JSON.stringify(hd.legend) === JSON.stringify(['Blocco occidentale', 'Blocco orientale', 'Altri orientamenti', 'Amministrati o protetti', 'Blocco non definito']) &&
    hd.note === 'Capitali verificate: 205 su 211. Etichette politico-militari verificate: 209 su 211 (di cui 64 alleanze formali). Le altre restano non verificate. I colori sono raggruppamenti di gioco, non appartenenze giuridiche.', hd);
  // Fixed colours/blocs are game conventions; the card separately describes the documented political status.
  const expected = {
    KWT: ['#ab9e78', 'colonial', 'Stato protetto britannico', 'Status politico-territoriale'],
    QAT: ['#b1a680', 'colonial', 'Stato protetto britannico', 'Status politico-territoriale'],
    CYP: ['#aeb2b4', 'unknown', 'Trattato di alleanza con Grecia e Turchia', 'Alleanza formale'],
    OMN: ['#858b8e', 'unknown', 'Accordo di assistenza con il Regno Unito (1958)', 'Cooperazione o appartenenza politica']
  };
  check('protected Kuwait/Qatar; formal Cyprus treaty; Oman cooperation, independently of game colours',
    Object.entries(expected).every(([c, [colour, bloc, label, kind]]) => {
      const actual = hd.cards[c];
      return actual.colour === colour && actual.fills.length > 0 && actual.fills.every(fill => fill === colour) &&
        actual.bloc.length === 1 && actual.bloc[0] === bloc && actual.label === label &&
        actual.lines.includes('Natura dell’etichetta: ' + kind) && actual.lines.includes("Verifica dell'etichetta: verificata");
    }), hd.cards);
  await browser.close();
  process.exit(summary() ? 1 : 0);
})();
