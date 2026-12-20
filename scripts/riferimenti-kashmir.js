#!/usr/bin/env node
// Contorni di Azad Kashmir e Gilgit-Baltistan per il livello facoltativo «Riferimenti storici: Yemen e Pakistan».
//
// Il censimento pakistano del 1961 esclude «Jammu e Kashmir, Gilgit e Baltistan, Junagadh e Manavadar» (Krotki 1961, The Pakistan Development
// Review 1(2), pp. 67–77). Le prime due aree erano però amministrate dal Pakistan: la mappa le disegna dentro il Pakistan occidentale e il
// livello facoltativo le segna a righe. Questo script ricava i due contorni dal dataset Natural Earth (pubblico dominio), unità amministrative
// di primo livello «PK-JK» (Azad Kashmir) e «PK-GB» (Gilgit-Baltistan, nel file «Northern Areas»), così che la pagina non contenga linee
// disegnate a mano. Sono contorni MODERNI e semplificati: non ricostruiscono la linea di cessate il fuoco del 27 luglio 1949.
//
//   node scripts/riferimenti-kashmir.js <ne_10m_admin_1_states_provinces.geojson>          stampa i due contorni (JSON, lon/lat)
//   node scripts/riferimenti-kashmir.js <file> --tolleranza=0.02                              un'altra tolleranza di semplificazione, in gradi
//   node scripts/riferimenti-kashmir.js <file> --controlla                                    confronta con quelli scritti nella pagina ed esce con errore se differiscono
//
// Il file di partenza si scarica da https://github.com/nvkelso/natural-earth-vector (commit ca96624a56bd078437bca8184e78163e5039ad19,
// geojson/ne_10m_admin_1_states_provinces.geojson, SHA-256 22d0e3ad85eb3e27f17cabf8ba2d50e554fbc27a87796ff891d958185da62fb5). Le due unità,
// riportate tali e quali, stanno in tests/fixtures/natural-earth-kashmir-admin1.geojson: le prove ricavano i contorni da quella copia.
const fs = require('node:fs');
const path = require('node:path');

const TOLLERANZA = 0.01;   // gradi: circa 1,1 km, 0,23 unità della mappa (la mappa ne usa 23,2 per grado)
const DECIMALI = 3;        // 0,001° ≈ 110 m
const UNITA = [
  { id: 'azad-kashmir', iso: 'PK-JK', nome: 'Azad Kashmir' },
  { id: 'gilgit-baltistan', iso: 'PK-GB', nome: 'Gilgit-Baltistan' },
];

// Distanza di un punto dal segmento a-b (nel piano lon/lat: a questa scala e a queste latitudini basta).
function distanzaDalSegmento(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  let t = l2 === 0 ? 0 : ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

// Douglas–Peucker su una linea aperta, senza ricorsione (i bordi hanno centinaia di punti, non migliaia).
function semplificaLinea(punti, tolleranza) {
  const tieni = new Array(punti.length).fill(false);
  tieni[0] = tieni[punti.length - 1] = true;
  const pila = [[0, punti.length - 1]];
  while (pila.length) {
    const [i, j] = pila.pop();
    let massimo = -1, k = -1;
    for (let n = i + 1; n < j; n++) {
      const d = distanzaDalSegmento(punti[n], punti[i], punti[j]);
      if (d > massimo) { massimo = d; k = n; }
    }
    if (massimo > tolleranza) { tieni[k] = true; pila.push([i, k], [k, j]); }
  }
  return punti.filter((_, n) => tieni[n]);
}

// Un anello chiuso: lo si spezza nel punto più lontano dal primo, si semplificano le due metà e le si riunisce (risultato deterministico).
function semplificaAnello(anello, tolleranza) {
  const aperto = anello.slice(0, -1);   // l'ultimo punto ripete il primo
  let k = 0, massimo = -1;
  for (let n = 1; n < aperto.length; n++) {
    const d = Math.hypot(aperto[n][0] - aperto[0][0], aperto[n][1] - aperto[0][1]);
    if (d > massimo) { massimo = d; k = n; }
  }
  const a = semplificaLinea(aperto.slice(0, k + 1), tolleranza);
  const b = semplificaLinea(aperto.slice(k).concat([aperto[0]]), tolleranza);
  const unito = a.concat(b.slice(1, -1));
  const f = 10 ** DECIMALI;
  const arrotondato = unito.map(([x, y]) => [Math.round(x * f) / f, Math.round(y * f) / f]);
  return arrotondato.filter((p, n) => n === 0 || p[0] !== arrotondato[n - 1][0] || p[1] !== arrotondato[n - 1][1]);
}

// Dal GeoJSON alle due unità: un solo anello esterno ciascuna (un buco o un'isola farebbero fermare lo script, non andrebbero persi).
function estrai(geojson, tolleranza = TOLLERANZA) {
  const risultato = {};
  for (const u of UNITA) {
    const trovate = geojson.features.filter(f => f.properties && f.properties.iso_3166_2 === u.iso);
    if (trovate.length !== 1) throw new Error(`${u.iso}: attesa una sola unità, trovate ${trovate.length}`);
    const g = trovate[0].geometry;
    if (g.type !== 'Polygon' || g.coordinates.length !== 1) throw new Error(`${u.iso}: attesa una geometria «Polygon» con un solo anello, trovato ${g.type} con ${g.coordinates.length} anelli`);
    risultato[u.id] = semplificaAnello(g.coordinates[0], tolleranza);
  }
  return risultato;
}

// I contorni scritti nella pagina, letti dal testo (la costante «KASHMIR_NON_CENSITO» in buildHistorical1960Layer).
function leggiDallaPagina(testo) {
  const marca = 'const KASHMIR_NON_CENSITO = ';
  const i = testo.indexOf(marca);
  if (i < 0) throw new Error('nella pagina manca «KASHMIR_NON_CENSITO»');
  const j = testo.indexOf(';\n', i);
  return JSON.parse(testo.slice(i + marca.length, j));
}

module.exports = { UNITA, TOLLERANZA, DECIMALI, semplificaAnello, estrai, leggiDallaPagina };

if (require.main === module) {
  const args = process.argv.slice(2);
  const file = args.find(a => !a.startsWith('--'));
  if (!file) { console.error('uso: node scripts/riferimenti-kashmir.js <geojson> [--tolleranza=0.01] [--controlla]'); process.exit(2); }
  const t = args.find(a => a.startsWith('--tolleranza='));
  const tolleranza = t ? Number(t.split('=')[1]) : TOLLERANZA;
  const risultato = estrai(JSON.parse(fs.readFileSync(file, 'utf8')), tolleranza);
  if (args.includes('--controlla')) {
    const pagina = leggiDallaPagina(fs.readFileSync(path.join(__dirname, '..', 'src', 'storia-alternativa-prototipo.html'), 'utf8'));
    const uguali = JSON.stringify(pagina.map(u => [u.id, u.anello])) === JSON.stringify(UNITA.map(u => [u.id, risultato[u.id]]));
    console.log(uguali ? 'i contorni nella pagina coincidono con quelli ricavati dal file' : 'DIFFERENZA: i contorni nella pagina non coincidono con quelli ricavati dal file');
    process.exit(uguali ? 0 : 1);
  }
  const voci = UNITA.map(u => ({ id: u.id, nome: u.nome, anello: risultato[u.id] }));
  console.log(JSON.stringify(voci));
}
