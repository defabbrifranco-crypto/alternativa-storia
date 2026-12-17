# Test del browser

Provano `src/storia-alternativa-prototipo.html` (la versione attuale) in un Chromium vero, senza rete e senza AI.
Complementano `tests/population.test.js` (dati) e `tests/pagina.test.js` (controlli rapidi sul file) con prove sul
comportamento della pagina.

## Come funzionano

- Ogni prova apre la pagina con Playwright e una **finta `window.claude`**: un archivio in memoria al posto di `db`
  e risposte preparate al posto di `sample`. Così si controllano partita, salvataggi e prompt senza chiamare l'AI.
  Per provare la pagina **fuori da Claude** `launch()` accetta `withClaude: false` (nessun `window.claude`),
  `blockStorage: true` (`localStorage` che lancia errori), `seedLocal` (chiavi già presenti) e `serve: true` (la pagina
  aperta da un piccolo server `http` locale, come su GitHub Pages). `transform(html)` cambia il testo della pagina
  prima di aprirla, per provare un guasto messo apposta (il file su disco non cambia); `waitForHook: false` non
  aspetta il gancio di prova, e serve per una pagina che si ferma subito (per esempio perché i dati degli Stati non
  si leggono) e quindi non lo definisce mai.
- In una **copia temporanea** della pagina, in coda allo script di gioco, viene aggiunto un gancio (`window.__t`) che
  espone le funzioni interne da verificare. Il file in `src/` non viene mai modificato; la copia è cancellata alla fine.
- Il gancio cerca il punto esatto `refreshResumeBanner();` + `})();` alla fine dello script. Se cambia, `harness.js`
  si ferma con «hook point not found»: aggiornare l'ancora e l'elenco delle funzioni esposte.

## Requisiti

Node 20 o successivo e Playwright con Chromium. Dalla radice del repository:

```
npm install
npx playwright install chromium
```

(oppure Playwright installato globalmente, con `NODE_PATH` che punta ai moduli globali).

## Esecuzione

```
node tests/browser/run.js                 # tutte le prove, tranne le prestazioni
node tests/browser/run.js --perf          # comprese le prestazioni (soglie in ms: dipendono dalla macchina)
node tests/browser/t11_engine.js          # una sola prova
PAGE=percorso/altra-pagina.html node tests/browser/run.js    # un altro file HTML
SHOT_DIR=/percorso/cartella node tests/browser/t10_markers.js    # salva anche una schermata
```

Ogni prova termina con «N passed, M failed» e un codice d'uscita diverso da zero se qualcosa fallisce.

I test dei dati e quelli sul file (`tests/population.test.js`, `tests/pagina.test.js`) si lanciano a parte con
`node --test` dalla radice del repository. Con Node 22 il comando `node --test tests/` dà «Cannot find module»;
senza argomenti funziona, e non esegue queste prove del browser. `npm test` lancia le une e le altre.

Su GitHub le stesse prove partono da sole a ogni push e a ogni pull request (`.github/workflows/ci.yml`).

## Cosa coprono

| File | Argomento |
|---|---|
| `t1_basic.js` | caricamento, mappa, province |
| `t2_panel.js` | pannello della nazione, scheda della provincia |
| `t3_game.js` | partita, turni, contesto inviato all'AI |
| `t4_save.js` | salvataggio, caricamento, migrazione, versione dichiarata (`schemaVersion`) |
| `t5_touch.js` | telefono: tocco, pizzico, trascinamento |
| `t6_perf.js` | prestazioni (solo con `--perf`) |
| `t7_search.js` | ricerca di province e nazioni |
| `t8_labels.js` | etichette sulla mappa |
| `t10_markers.js` | segnaposto: tipi, posizione, raggruppamento, salvataggio |
| `t11_engine.js` | sovranità e controllo, risposte in ritardo, validazione dei salvataggi |
| `t12_providers.js` | fuori da Claude: salvataggi nel browser, esporta/importa, modalità manuale, `localStorage` bloccato |
| `t13_editor.js` | modalità «Gioco» ed «Editor scenario», legenda fissa di proprietà e controllo, scenario come file, blocco dell'Editor durante la partita |
| `t14_a11y.js` | accessibilità: punti di riferimento e titoli, nomi dei controlli, mappa da tastiera, elenco dei territori, annunci, contrasto (due misure indipendenti), dimensione dei comandi, movimento ridotto, alto contrasto, partita intera con la sola tastiera |
| `t15_turni.js` | il turno diviso in due: «Invia» (coda delle azioni, una per riga, limiti, rimozione, tastiera), «Avanza» (blocco con testo non inviato, richiesta al motore, salti temporali), mosse delle altre nazioni (richiesta, rotazione senza caso, risposta, dati ostili), errori e annullamenti (le azioni restano in attesa), risposte non giocabili (`{}`, senza narrativa, narrativa non valida: il turno non avanza e nulla cambia) e una risposta valida minima, risposte tardive, fine partita, salvataggio e caricamento (anche di salvataggi vecchi e ostili), modalità manuale, telefono |
| `t16_popolazione.js` | popolazione 1960: la pagina ha la copia identica del file dei dati; **ognuna delle 1020 schede** mostra il valore del file (proprio, dello Stato, dell'ala o i due dello Yemen, mai sommati); nessuna scheda mostra «undefined»; fonte, verifica, status, perimetro, avvertenze e altro valore (Italia, Germania Ovest, Giordania, Malaysia, Cipro, Kuwait, Cina, Bhutan, Pakistan, Yemen, repubbliche sovietiche); fonti dello status come collegamenti sicuri, grandi almeno 24 × 24 px, contrasto in tema chiaro e scuro; guasti messi apposta (fonte non registrata, flag sconosciuto, valore non numerico, blocco dei dati assente o rotto) |
| `t17_stati.js` | Stati: la pagina ha la copia identica del file degli Stati (`src/data/states_1960.json`); **ognuna delle 1020 schede** dice ciò che dice il file (capoluogo, capitale e alleanza del proprietario «non verificata» solo dove il file lo dice, nota con fonte e verifica, avvertenze); casi scelti a mano con le frasi scritte nella prova; la legenda dice quante capitali e alleanze sono verificate; la richiesta all'AI e i salvataggi non cambiano; un territorio ceduto segue il nuovo proprietario; la nota si apre da tastiera, il titolo è grande almeno 24 × 24 px, contrasto in tema chiaro e scuro, nessuno scorrimento di lato a 390 px; guasti messi apposta nei dati (nulla è mostrato verificato senza che il file lo dica) e nella pagina (dati assenti o rotti: un avviso chiaro, non una pagina vuota) |
| `t18_relazioni.js` | relazioni fra gli Stati (versione 32): **tutte le 3.403 coppie** hanno il valore di partenza di un secondo calcolo scritto nella prova e indipendente dal codice della pagina; le 8 fasce (da -100 a 0 ostili o fredde, da +1 a +100 amichevoli) e i loro bordi; lettura e scrittura dei valori (arrotondati, mai oltre ±100, solo gli scarti si conservano); il pannello «Relazioni» (ordine, «dall'inizio», «Più vicine» e «Più ostili», barre, nota «stima provvisoria», 320 px, contrasto nei due temi) e la riga «Relazione con il proprietario» nella scheda; le risposte del motore (voci valide, sporche, zero, somme per coppia, limite ±30, 12 voci, avviso unico, nessun errore); i territori che passano di mano (−10 e −2 in più, occupazioni −6 e −1 in più, tetti −20 e −12, nessun effetto se il controllo ritorna); il ritorno lento (4% al mese, un punto almeno, settimane che si sommano, mai oltre il valore di partenza); salvataggio e caricamento (solo gli scarti, salvataggi vecchi, documenti ostili, 6.000 voci inventate, `relClock`); ciò che si dice al motore, al consigliere e nelle conversazioni (i cinque più vicini e i cinque più ostili, i più popolosi a parità); partita libera senza relazioni; 15 guasti messi apposta nei dati e il caso «verificato» |
| `t19_messaggi.js` | messaggi delle altre nazioni (versione 33): la tabella degli effetti (tipo, risposta, peso) scritta nella prova e confrontata con quella della pagina; che cosa si accetta e che cosa si scarta fra i messaggi del motore (mittente, tipo, testo, peso, uno per Stato, massimo 3, oltre 20 voci, non una lista); **tutte le 80 combinazioni** di tipo, risposta e peso più i colloqui, con i valori attesi scritti a mano e senza uscire da ±100; il percorso intero (pannello con ogni testo e nome dei pulsanti, accettare e rifiutare con mouse e tastiera, avviso accanto ad «Avanza», cronaca, richiesta al motore con la posizione delle risposte e l'ultima frase, e risposta del motore a un turno che porta messaggi non validi); i colloqui (apertura da un messaggio, scambi annotati per il motore, limiti e lunghezze, attesa di una risposta in arrivo, turno che fallisce, pulsanti spenti durante il turno); la partita libera; salvataggio e caricamento, anche con documenti rovinati messi apposta; aspetto (contrasto nei due temi, pulsante premuto distinguibile, colori forzati, comandi di almeno 24 px, fine partita) |
| `t20_contatti.js` | contatti fra altre nazioni (versione 35): i tetti (3 per turno, 20 voci lette, 300 caratteri) e le parole dell'esito scritti nella prova; che cosa si accetta e che cosa si scarta (Stati non validi o senza più territori, il giocatore da una parte o dall'altra, lo stesso Stato due volte, tipo, esito, testo, peso, due contatti per la stessa coppia in qualunque verso, oltre il massimo di 3, voci oltre le 20, non una lista); **tutte le 60 combinazioni** di tipo, esito e peso contro i valori attesi scritti a mano, uguali nei due sensi e senza uscire da ±100; l'ultimatum accettato (zero: la riga c'è, il cambio no); la cronaca (voce propria prima delle relazioni, righe, avviso degli scartati); l'**ordine degli effetti** nel turno (contatto, poi `relazioni` del motore, poi territorio: per ogni altro ordine il valore finale sarebbe diverso); un messaggio al giocatore e un contatto nello stesso turno; salvataggio e caricamento (anche con voci rovinate e vecchi salvataggi); la richiesta al motore (regole, campo, posizione, lunghezza, niente nella partita libera); aspetto (contrasto nei due temi, bordo, nessuno scorrimento di lato a 360 px con una parola di 300 caratteri) |
| `t21_memoria.js` | quaderno delle nazioni (versione 36): i tetti e le parole scritti nella prova; a quale quaderno appartiene un nome; che cosa si scrive e che cosa cade quando il quaderno è pieno; un turno intero (che cosa scrive la pagina da sola, in che ordine, con quali numeri e date); le note del motore (che cosa vale e che cosa si scarta); che cosa legge il motore (quali quaderni, quante voci, quanti caratteri); i colloqui (primo messaggio, nota di aggiornamento dopo un turno); il Consigliere; il salvataggio e il caricamento con documenti rovinati messi apposta; il pannello, la cronaca e l'aspetto (due temi, 360 px, contrasto); un turno che non riesce; la lunghezza della richiesta con il quaderno al massimo; i punti che i guasti messi apposta avevano mostrato scoperti (133 controlli, 267 guasti messi apposta, tutti notati) |
| `t22_trattative.js` | colloqui che si concludono da soli e cronologia per interlocutore (versione 37; un colloquio per Stato dalla 38): la riga d'esito letta in tutte le forme (maiuscole, grassetto, elenco, parentesi, nella stessa riga, valori non leggibili); la nota del gioco a ogni battuta (davanti all'ultimo messaggio, mai nella storia, assente nei colloqui scritti a mano e dopo l'«Avanza»); ogni passaggio fra accettato, rifiutato e in trattativa, la stessa risposta ripetuta, la risposta senza riga, le scelte a mano che vincono e si annullano, la nota «come hai deciso tu» quando la nazione è d'accordo; gli effetti all'«Avanza» (relazioni, richiesta al motore, Consigliere, quaderno, cronaca); l'elenco dei colloqui (riprendere con «Riprendi», riscrivendo il nome, con «Rispondi»; lo stesso Stato scritto in modi diversi come un solo colloquio; limiti di 10 colloqui, 18 messaggi, 30 bolle, 1.500 e 12.000 caratteri; una risposta che non arriva; «Elimina» con due pressioni e i 6 secondi); salvataggio e caricamento con documenti rovinati messi apposta e con un salvataggio della versione 36; la partita libera; l'aspetto (360 px, contrasto nei due temi, colori forzati, nomi dei tasti) (343 controlli; dalla versione 39 anche la riga «ACCETTATO» sopra parole che rifiutano, con il caso del Pakistan e la lettura delle parole su 44 frasi) (148 guasti messi apposta fino alla versione 38: 146 notati e due che non cambiano nulla; per la 39 altri 42, tutti notati) |
| `t23_salvataggio.js` | salvataggio (versione 39): le scritture vanno una alla volta e «Partita salvata.» si dice solo a scrittura avvenuta; la prova comanda ogni scrittura del finto archivio (la lascia finire o la fa fallire): scrittura lenta che riesce con il salvataggio manuale in coda, la partita che cambia dopo la richiesta, due richieste manuali, la prima scrittura che fallisce con il manuale in coda (errore mostrato, nessuna perdita, tentativo dopo con lo stato più recente), un archivio che lancia subito l'errore, il salvataggio automatico che non riesce, sei richieste e una scrittura sola; se la pagina non fa ciò che aspetta fallisce dopo 8 secondi e dice che cosa aspettava (38 controlli, 17 guasti messi apposta, tutti notati) |
| `t24_trattative_aperte.js` | trattative aperte, scadenze e proposte del giocatore (versione 40): le settimane (1 mese = 4) e la riga `SCADENZA` letta in molte forme (cifre e parole, nella riga d'esito, giorni arrotondati, tetto di due anni); il piano di «Avanza» (si chiude con la risposta, scade, resta aperta, non si tiene, lo Stato non esiste più) e che il motore lo legge; un messaggio in colloquio che non si conclude e resta aperto; il tempo che scorre a salti di una settimana fino alla scadenza; le decisioni a mano e del colloquio; il tetto di tre e uno Stato che sparisce; le proposte del giocatore (la scatola, accettata, rifiutata, ultimatum, scaduta, ritirata, risposta che manca, colloquio lasciato); i salvataggi (giro completo, file manomessi, versione 39, partita libera); un «Avanza» che non riesce e lascia tutto com'era; quanto pesa la richiesta; accessibilità (nomi, annunci, cursore, contrasto nei due temi, dimensione dei comandi, colori forzati, 320 px) (269 controlli; 98 guasti messi apposta, 97 notati e uno che non cambia nulla di visibile, provati con uno strumento che non è nel repository) |
| `t25_affidabilita.js` | correzioni di affidabilità (versione 41), con risposte simulate: la scadenza scritta dalla nazione (decimali, durate composte, numeri in lettere, casi ambigui che non si applicano) e il giro completo da 1 a 96 settimane; la scadenza senza la riga d'esito; gli esiti che contraddicono le parole (e quelli che non le contraddicono: «Accettiamo il vostro rifiuto»); il tetto di due anni, anche dopo salvataggio e ricarica vera a ogni giro e con un salvataggio manomesso; gli effetti sulle relazioni una volta sola; la dimensione della richiesta nel caso peggiore combinato; 30 salvataggi delle versioni 29–40 (`tests/fixtures/`) caricati su copie. Non usa un modello vero |
| `t26_economia.js` | **prototipo sperimentale «Economia, 1862 (prova)»**, con risposte simulate (nessun modello vero): il riquadro corto (tre righe e quattro scatole, il bilancio completo solo in «Dettagli»), i mesi calcolati dal gioco (il motore storico non scrive i numeri e la barra «Economia» segue l'attività), le tre risposte (accordo, razionamento, investimento), **due partite dallo stesso salvataggio accettando o rifiutando lo stesso accordo** (tabelle di scorte, attività e tesoro dopo sei mesi e mese per mese), salto di sei mesi contro mesi singoli contro settimane, ricarica a metà e subito dopo una scelta, comandi bloccati mentre il tempo avanza, salvataggio manomesso e salvataggi veri della versione 40 su copia, richiesta al modello **identica a quella della versione 41** con il modulo spento, aspetto (contrasto nei due temi, comandi da 24 punti, schermo di 320 punti, cursore e annunci). **Legge dalla storia di git le pagine delle versioni 40 (`e2e1601`) e 41 (`c33c9f3`)**: in un clone corto manca e la prova lo dice (nella CI il passo «Scarica il repository» usa `fetch-depth: 0`) |

## Come funziona `t14_a11y.js`

- Il «lettore di schermo» della prova è l'**albero dell'accessibilità** che Chromium calcola per ogni pagina (ruoli, nomi, stati: la stessa fonte da cui attingono i lettori veri). Non sostituisce una prova con NVDA, VoiceOver o TalkBack, che resta da fare a mano (vedi `docs/ACCESSIBILITA.md`).
- Il **contrasto** si misura in due modi indipendenti: un controllo scritto per la prova (testo e segnaposto, tema chiaro e scuro, soglie 4,5 su 1 e 3 su 1 per il testo grande) e il controllo del contrasto di Chromium stesso (`Audits.checkContrast`). Quest'ultimo ignora le emoji (immagini a colori) e il testo dentro un `<details>` chiuso (calcolato ma mai disegnato, quindi misurato su pixel vuoti). Se il Chromium in uso non ha `Audits.checkContrast` (così è Chromium 153), la prova lo dice e salta quel controllo: restano le misure scritte per la prova.
- Un controllo cerca i **comandi solo per il mouse** (cursore a mano ma non raggiungibili con Tab) e un altro la **dimensione minima di 24 × 24 px**. Prima di usarli la prova li mette alla prova con un difetto messo apposta: uno strumento che non si lamenta mai non vale nulla.
- Non è `axe`: nel nostro ambiente di sviluppo il registro dei pacchetti non era raggiungibile, quindi `axe-core` non è stato eseguito (vedi `docs/ACCESSIBILITA.md`).

## Attenzione

- `t2_panel.js` (scheda del territorio), `t1_basic.js` (colore e alleanza del Kuwait) e `t3_game.js` (alleanza nel testo
  per l'AI) fissano gli status al **31 dicembre 1960** controllati online (`docs/STATUS-1960.md`). Se si cambia uno
  status vanno cambiati insieme: `src/data/population_1960.json` (poi `npm run dati:incorpora`, che ricopia i dati
  nella pagina), `docs/STATUS-1960.md` e questi controlli (la prova `tests/population-pagina.test.js` si ferma se
  dati, pagina e documento non coincidono). Gli elenchi delle tre copie di riferimento vanno cambiati a mano:
  `tests/copie-di-riferimento.test.js` si ferma se una copia resta indietro.
- Le prove dipendono dai nomi interni della pagina: rinominare una funzione esposta dal gancio richiede di
  aggiornare `harness.js` e le prove che la usano.
