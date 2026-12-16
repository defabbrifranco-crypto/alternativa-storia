#!/usr/bin/env node
// Ristampa i risultati del collaudo del prototipo «Economia, 1862 (prova)» dal solo motore economico (src/economia/motore.js):
// nessuna pagina, nessun browser, nessun modello, nessuna rete. Gli stessi dati e le stesse decisioni danno sempre gli stessi numeri.
//
//   node scripts/economia-prova.js
//
// Stampa: (1) due partite dallo stesso salvataggio, accettando o rifiutando lo stesso accordo; (2) mese per mese le scelte possibili;
// (3) salto di sei mesi contro mesi singoli contro settimane, e ricarica a ogni punto della prova. Esce con errore se un numero non è quello di riferimento.
// I valori dello scenario sono di prova, illustrativi e non storici.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ECO = vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'economia', 'motore.js'), 'utf8') + '\n;ECO');
const J = x => JSON.parse(JSON.stringify(x));
const uguali = (a, b) => JSON.stringify(J(a)) === JSON.stringify(J(b));
const SC = ECO.SCENARIOS.ottocento;
const RIS = ECO.RESOURCES;
const pct = n => (Math.round(n * 100) / 100).toString().replace('.', ',') + '%';
const num = n => ECO.fmt(n);
let problemi = 0;
const verifica = (ok, testo) => { console.log(`  ${ok ? 'ok ' : 'NO '} ${testo}`); if (!ok) problemi++; };
const riga = (...c) => c.map((x, i) => (i === 0 ? String(x).padEnd(18) : String(x).padStart(11))).join('');

console.log(`${SC.label}: ${SC.nation}, ${SC.year}. Valori di prova, illustrativi e non storici.\n`);

// ---------------------------------------------------------------------------------------------- il salvataggio comune
// Si gioca da zero fino al mese 2 (quando il Ducato di Brenna smette di fornire carbone), poi si «salva» come fa la pagina: solo codici, stati e mesi.
const salvataggio = JSON.stringify(ECO.forSave(ECO.advance(ECO.create('ottocento'), 8).e));
const carica = () => ECO.clean(JSON.parse(salvataggio));          // ogni partita riparte da una COPIA riletta e controllata
const mesi = (e, n) => ECO.advance(e, 4 * n).e;
const salvo = carica();
verifica(!!salvo && salvo.m === 2, 'il salvataggio comune si rilegge: economia al mese 2');
verifica(!/"price"|"qty"|"length"|"delay"/.test(salvataggio), 'il salvataggio non contiene i termini degli accordi (prezzo, quantità, durata): quelli stanno solo nel catalogo del gioco');
console.log(`  Al mese 2: ${ECO.summary(salvo).lines.missing} ${ECO.summary(salvo).lines.holds}\n`);

// ---------------------------------------------------------------------------------------------- 1. accettare o rifiutare lo stesso accordo
const accetta = ECO.confirm(carica(), 'marenna-carbone');
const rifiuta = ECO.refuse(carica(), 'marenna-carbone');
verifica(accetta.ok && rifiuta.ok, 'la stessa offerta («marenna-carbone»: 45 di carbone al mese per 70 scudi al mese, comincia dopo 2 mesi) si può accettare o rifiutare');
const A = mesi(accetta.e, 6), R = mesi(rifiuta.e, 6);
console.log('\n  Due partite dallo stesso salvataggio, sei mesi dopo (mese 2 → mese 8), tutto il resto uguale:\n');
console.log('  ' + riga('', 'grano', 'carbone', 'ferro', 'attività', 'tesoro'));
for (const [nome, e] of [['accetta', A], ['rifiuta', R]]) console.log('  ' + riga(nome, num(e.stock.grano), num(e.stock.carbone), num(e.stock.ferro), pct(e.activity), num(e.treasury)));
const inv = e => ECO.actions(e).investments[0];
console.log(`\n  Cosa si può fare dopo sei mesi — miniera di carbone (${inv(A).cost} scudi): accettando ${inv(A).can ? 'si può avviare' : 'non si può (' + inv(A).why.replace(/\.$/, '') + ')'}; rifiutando ${inv(R).can ? 'si può avviare' : 'non si può (' + inv(R).why.replace(/\.$/, '') + ')'}.`);
console.log(`  Righe corte, accettando: ${ECO.summary(A).lines.missing} ${ECO.summary(A).lines.holds}`);
console.log(`  Righe corte, rifiutando: ${ECO.summary(R).lines.missing} ${ECO.summary(R).lines.holds}\n`);
verifica(A.stock.grano === R.stock.grano && A.stock.grano === 190, 'il grano è lo stesso nelle due partite (190): la scelta non lo tocca');
verifica(A.stock.carbone === 0 && R.stock.carbone === 0, 'il carbone è finito in entrambe: le scorte si sono prosciugate prima di toccare l\'industria');
verifica(A.stock.ferro === 167.51 && R.stock.ferro === 268.75, 'il ferro differisce: con più industria se ne consuma di più (167,51 contro 268,75)');
verifica(A.activity === 81.25 && R.activity === 25, 'l\'attività industriale civile è 81,25% accettando e 25% rifiutando');
verifica(A.treasury === 259.02 && R.treasury === 336.5, 'il tesoro è 259,02 accettando e 336,5 rifiutando');
verifica(!inv(A).can && inv(R).can, 'cosa si può fare cambia: la miniera si può avviare solo se si rifiuta (accettando il tesoro non arriva a 300)');
verifica(uguali(carica(), salvo), 'il salvataggio comune non è stato toccato dalle due partite');

// ---------------------------------------------------------------------------------------------- 2. mese per mese
const politiche = [
  ['niente (rifiuta)', e => ECO.refuse(e, 'marenna-carbone').e],
  ['accetta', e => ECO.confirm(e, 'marenna-carbone').e],
  ['razione severo', e => ECO.setRation(e, 2).e],
  ['accetta + razione', e => ECO.setRation(ECO.confirm(e, 'marenna-carbone').e, 2).e],
  ['miniera', e => ECO.invest(e, 'miniera-carbone').e]
];
const percorsi = {};
console.log('\n  Mese per mese dallo stesso salvataggio (attività industriale / tesoro in scudi):\n');
console.log('  ' + riga('', ...[3, 4, 5, 6, 7, 8].map(m => 'mese ' + m)));
for (const [nome, f] of politiche) {
  let e = f(carica()); const att = [], tes = [], car = [];
  for (let i = 0; i < 6; i++) { e = mesi(e, 1); att.push(e.activity); tes.push(Math.round(e.treasury)); car.push(e.stock.carbone); }
  percorsi[nome] = { att, tes, car };
  console.log('  ' + riga(nome, ...att.map((a, i) => Math.round(a) + '% / ' + tes[i])));
}
console.log('');
const att = n => percorsi[n].att.map(Math.round);
verifica(uguali(att('niente (rifiuta)'), [100, 25, 25, 25, 25, 25]), 'senza fare nulla: il carbone dura un mese, poi l\'attività cade al 25% (quella che il carbone di casa e i civili lasciano)');
verifica(uguali(att('accetta'), [100, 25, 81, 81, 81, 81]), 'accettando: un buco al 25% finché l\'accordo non comincia (ritardo di 2 mesi), poi 81%');
verifica(uguali(att('razione severo'), [60, 60, 30, 25, 25, 25]) && percorsi['razione severo'].tes[5] === percorsi['niente (rifiuta)'].tes[5], 'razionando: l\'attività cala subito ma dura di più; dopo sei mesi si arriva allo stesso punto di chi non fa nulla (il carbone in tutto è lo stesso: razionare dà tempo, non carbone)');
verifica(uguali(att('accetta + razione'), [60, 60, 60, 60, 60, 60]), 'accettando e razionando insieme: nessun buco, 60% per tutti e sei i mesi');
verifica(uguali(att('miniera'), [100, 25, 25, 25, 25, 25]) && percorsi.miniera.tes[0] < 200, 'investendo: costa subito 300 scudi e per sei mesi non rende; il frutto arriva dopo (62,5% per sempre)');
verifica(new Set(Object.values(percorsi).map(p => JSON.stringify([p.att, p.tes]))).size === 5, 'le cinque scelte danno cinque percorsi diversi: nessuna è solo cronaca');
verifica(Object.values(percorsi).every(p => p.car.every(c => c >= 0)), 'in nessun percorso una scorta di carbone va sotto zero');

// ---------------------------------------------------------------------------------------------- 3. salto, mesi singoli, settimane, ricarica
console.log('\n  Il tempo:\n');
const base = accetta.e;
const salto = ECO.advance(base, 24).e;
let singoli = base; for (let i = 0; i < 6; i++) singoli = ECO.advance(singoli, 4).e;
let sett = base; for (let i = 0; i < 24; i++) sett = ECO.advance(sett, 1).e;
verifica(uguali(salto, singoli), 'salto di sei mesi (24 settimane in un colpo) = sei avanzamenti di un mese: stato identico, numero per numero');
verifica(uguali(salto, sett), '...= ventiquattro avanzamenti di una settimana (quattro settimane fanno un mese, le settimane si contano)');
verifica(ECO.advance(base, 3).e.w === 3 && ECO.advance(base, 3).e.m === base.m, 'tre settimane non fanno un mese: il mese non cambia e le settimane restano contate');
let ricarichiOk = true;
for (let w = 0; w <= 26; w++) {
  const intera = ECO.advance(base, 26).e;
  const meta = ECO.clean(JSON.parse(JSON.stringify(ECO.forSave(ECO.advance(base, w).e))));            // si salva e si rilegge a metà prova
  if (!meta || !uguali(ECO.advance(meta, 26 - w).e, intera)) { ricarichiOk = false; console.log(`     (ricarica diversa dopo ${w} settimane)`); }
}
verifica(ricarichiOk, 'salvare e ricaricare a metà prova, in ognuna delle 27 settimane da 0 a 26, non cambia il risultato');
const unaVolta = ECO.confirm(carica(), 'marenna-carbone').e;
const duePerVolta = ECO.confirm(ECO.confirm(carica(), 'marenna-carbone').e, 'marenna-carbone').e;
verifica(uguali(mesi(unaVolta, 8), mesi(duePerVolta, 8)), 'confermare due volte lo stesso accordo non lo applica due volte');

console.log(problemi ? `\n${problemi} controlli non tornano.` : '\nTutto come atteso: questi sono i numeri del motore economico, riproducibili ad ogni esecuzione.');
process.exitCode = problemi ? 1 : 0;
