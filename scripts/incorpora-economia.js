// Mette dentro la pagina una copia IDENTICA del motore economico (src/economia/motore.js).
//
// La pagina deve funzionare anche aperta da sola (da file, come artifact), quindi non può caricare il motore da rete: ne porta con sé una copia,
// scritta fra i marcatori «/* ECO:START» e «/* ECO:END */» dentro lo script principale, subito prima delle partenze pronte dello scenario libero.
// Il file src/economia/motore.js è la fonte: la prova tests/economia-pagina.test.js controlla che la copia nella pagina coincida.
//
//   node scripts/incorpora-economia.js           aggiorna la pagina
//   node scripts/incorpora-economia.js --check   non scrive nulla: esce con errore se la pagina ha una copia diversa
const fs = require('node:fs');
const path = require('node:path');

const radice = path.join(__dirname, '..');
const FILE_MOTORE = process.env.ECO_MOTORE || path.join(radice, 'src', 'economia', 'motore.js');
const FILE_PAGINA = process.env.ECO_PAGINA || path.join(radice, 'src', 'storia-alternativa-prototipo.html');
const INIZIO = '/* ECO:START';
const FINE = '/* ECO:END */';
const ANCORA = '  const presets = [\n';                       // dove si inserisce la prima volta

function leggiMotore() {
  const testo = fs.readFileSync(FILE_MOTORE, 'utf8').replace(/\s+$/, '');
  if (!testo.startsWith(INIZIO)) throw new Error(`il motore deve cominciare con «${INIZIO}»`);
  if (!testo.endsWith(FINE)) throw new Error(`il motore deve finire con «${FINE}»`);
  if (testo.indexOf(INIZIO, 1) >= 0 || testo.indexOf(FINE) !== testo.length - FINE.length) throw new Error('nel motore i marcatori devono comparire una volta sola');
  if (/<\/script/i.test(testo)) throw new Error('il motore contiene «</script»: non può stare dentro la pagina');
  if (testo.includes('<!--')) throw new Error('il motore contiene «<!--»: non può stare dentro la pagina');
  return testo;
}

function trovaBlocco(html) {
  const a = html.indexOf(INIZIO);
  if (a < 0) return null;
  if (html.indexOf(INIZIO, a + 1) >= 0) throw new Error('nella pagina il marcatore di inizio compare più di una volta');
  const b = html.indexOf(FINE, a);
  if (b < 0) throw new Error(`nella pagina manca «${FINE}»`);
  if (html.indexOf(FINE, b + 1) >= 0) throw new Error('nella pagina il marcatore di fine compare più di una volta');
  return { da: a, a: b + FINE.length };
}

function main(argomenti) {
  const soloControllo = argomenti.includes('--check');
  const motore = leggiMotore();
  const html = fs.readFileSync(FILE_PAGINA, 'utf8');
  const pos = trovaBlocco(html);
  if (soloControllo) {
    if (!pos) { console.error('La pagina non contiene il motore economico: lancia «node scripts/incorpora-economia.js».'); return 1; }
    if (html.slice(pos.da, pos.a) !== motore) { console.error('La copia del motore economico nella pagina è diversa da src/economia/motore.js: lancia «node scripts/incorpora-economia.js».'); return 1; }
    console.log('La copia del motore economico nella pagina coincide con src/economia/motore.js.');
    return 0;
  }
  let nuova;
  if (pos) nuova = html.slice(0, pos.da) + motore + html.slice(pos.a);
  else {
    const i = html.indexOf(ANCORA);
    if (i < 0 || html.indexOf(ANCORA, i + 1) >= 0) throw new Error('non trovo un punto sicuro dove inserire il motore (la riga «const presets = [»)');
    nuova = html.slice(0, i) + motore + '\n\n' + html.slice(i);
  }
  if (nuova === html) console.log('La pagina aveva già la copia giusta del motore economico: nulla da fare.');
  else { fs.writeFileSync(FILE_PAGINA, nuova); console.log('Motore economico incorporato nella pagina (' + motore.length + ' caratteri).'); }
  return 0;
}

if (require.main === module) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (e) { console.error('Errore: ' + e.message); process.exitCode = 1; }
}
module.exports = { leggiMotore, trovaBlocco, INIZIO, FINE };
