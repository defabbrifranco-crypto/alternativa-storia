# Alternativa Storia

Prototipo di gioco di storia alternativa con mappa interattiva. Lo scenario di partenza è il **31 dicembre 1960**: si sceglie uno Stato sulla mappa (Europa, Asia, Africa, Oceania e le Americhe), si scrivono le azioni, si fa passare il tempo e un modello linguistico (l'«AI») racconta che cosa succede, comprese le mosse delle altre nazioni.

> **Stato: prototipo in sviluppo.** I dati storici e territoriali sono verificati solo in parte e non vanno usati come riferimento storico. Le narrazioni e le mosse delle altre nazioni sono generate da un modello linguistico: sono finzione, non storia.

## Come si gioca

1. Tocca uno Stato sulla mappa e scegli «Gioca come…».
2. Scrivi nella casella una o più azioni, una per riga, e premi **Invia**: finiscono nell'elenco delle azioni in attesa. Il tempo non passa.
3. Scegli il salto di tempo (1 settimana, 1 mese, 6 mesi, 1 anno) e premi **Avanza**: le azioni sono eseguite e anche le altre nazioni agiscono liberamente.

Il turno è spiegato in [`docs/TURNO-E-AZIONI.md`](docs/TURNO-E-AZIONI.md). Con la mappa in modalità **Editor scenario** si possono invece modificare chi possiede e chi controlla i territori e salvare lo scenario come file: [`docs/EDITOR-SCENARIO.md`](docs/EDITOR-SCENARIO.md).

Ogni coppia di Stati ha una **relazione**, un numero intero da −100 (ostilità aperta) a +100 (rapporti molto stretti). Cambia con quello che riferisce l'AI, con i territori che passano di mano o vengono occupati e, lentamente, col tempo (torna verso il valore di partenza). Si vede nel pannello «Relazioni» sotto la scheda dello Stato, nella scheda di ogni territorio e nella cronaca: [`docs/RELAZIONI.md`](docs/RELAZIONI.md).

Le altre nazioni possono anche **scrivere al giocatore** (dalla versione 33): richieste di colloquio, proposte di accordo, richieste, ultimatum, ognuno con un **peso** da 1 a 5. Si accetta, si rifiuta, si risponde con un colloquio nella scheda Diplomazia oppure si lascia cadere (conta come ignorato); quando il tempo avanza, la risposta cambia le relazioni con chi ha scritto in proporzione al peso. I messaggi li scrive l'AI e gli effetti sono regole del gioco, non storia: [`docs/MESSAGGI.md`](docs/MESSAGGI.md).

Anche le altre nazioni possono **contattarsi fra loro** (dalla versione 35): il motore racconta fino a tre contatti per turno (richiesta di colloquio, proposta di accordo, richiesta, ultimatum) fra due Stati che non sono il giocatore, con un peso da 1 a 5 e un esito già deciso (accettato, rifiutato, ignorato); il gioco ne applica l'effetto sulla relazione della coppia con la stessa tabella dei messaggi e il giocatore li legge nella cronaca. Anche questi sono finzione e regole del gioco, non storia: [`docs/MESSAGGI.md`](docs/MESSAGGI.md).

Le nazioni **ricordano** (dalla versione 36): ognuna ha un **quaderno** di poche voci brevi, con la data e l'origine: i messaggi che ha scritto e come il giocatore ha risposto, i contatti con altre nazioni, i colloqui, le sue mosse e le **note** che il motore scrive quando una nazione prende o riceve una promessa, una minaccia, un favore o un rancore da ricordare. Lo leggono il motore a ogni «Avanza», la nazione con cui si parla nella scheda Diplomazia e il Consigliere; si vede nel pannello «Quaderno delle nazioni» e nella cronaca e si salva con la partita. Anche questo è finzione, non storia: [`docs/MEMORIA.md`](docs/MEMORIA.md).

I **colloqui si concludono da soli** (dalla versione 37): rispondendo a un messaggio, a ogni battuta chi ha scritto dice se accetta, rifiuta o se la cosa resta in trattativa, e il messaggio viene deciso di conseguenza; i pulsanti «Accetta» e «Rifiuta» nella posta valgono sempre di più e l'effetto sulle relazioni si applica una volta, all'«Avanza». **Ogni interlocutore ha la sua cronologia, una per Stato** (dalla versione 38 «Austria», «AUT» e «Cancelliere austriaco» sono lo stesso colloquio): «Cambia» mette da parte il colloquio, che si ritrova dall'elenco «Colloqui precedenti», riscrivendo lo stesso nome o con «Rispondi», e la nazione rilegge ciò che vi siete detti. Una riga «ACCETTATO» sopra parole che rifiutano non conta come esito (dalla versione 39). L'esito lo decide il modello, quindi anche questo è finzione, non storia: [`docs/MESSAGGI.md`](docs/MESSAGGI.md).

Le **trattative restano aperte** (dalla versione 40): un messaggio il cui colloquio non si conclude non si chiude più all'«Avanza», ma passa nel pannello **«Trattative aperte»** e ha una **scadenza** (quella che fissa la nazione, per esempio «tre mesi», altrimenti sei mesi; al massimo tre, una per Stato). Il tempo si conta in settimane e a ogni «Avanza» si consuma; scaduta, una trattativa conta come ignorata. Il giocatore può anche fare **proposte sue** (accordo, richiesta, ultimatum) nel colloquio con un altro Stato: la nazione risponde nel colloquio e l'effetto sulle relazioni segue la stessa tabella dei messaggi. Il motore lo sa e la pagina esegue il piano solo dopo una risposta valida: [`docs/MESSAGGI.md`](docs/MESSAGGI.md). Dalla **versione 41** la pagina legge meglio la scadenza che scrive la nazione («1,5 mesi», «un anno e mezzo») e non applica quella ambigua, la fa valere anche senza la riga d'esito, **non fa decidere una riga d'esito che contraddice le parole** (la trattativa resta aperta e la chat avvisa) e non lascia aperta una trattativa per più di **due anni** dall'apertura; nessuna di queste correzioni è stata provata con un modello vero, solo con risposte simulate.

## Limiti attuali

- **Dati storici verificati solo in parte.** Audit del 17 e riesame mirato del 20 dicembre 2026: 81 capitali su 83 e 82 etichette politico-militari su 83 documentate (31 alleanze formali; le altre sono status, orientamenti o cooperazione). I 77 valori di popolazione restano non ricontrollati sulle fonti primarie; 61 record hanno fonti per lo status e 8 non hanno status. Fonti e lacune: [rapporto di audit](docs/AUDIT-1960.md), [riesame politico-diplomatico](docs/AUDIT-1960-politico.md), [inventario](docs/AUDIT-1960-inventario.tsv), [metodologia](docs/METODOLOGIA.md).
- **Le relazioni di partenza sono una stima.** Il valore di ogni coppia di Stati al 31 dicembre 1960 non è un dato storico: viene da tre regole semplici (i blocchi di alleanza, il gruppo sovietico, le colonie con la madrepatria), poggia su raggruppamenti di gioco, non su misurazioni storiche e la pagina lo dice («provvisorio»). I costi dei territori e il ritorno lento ai valori di partenza sono scelte di gioco, non misure storiche; le relazioni non si modificano nell'Editor scenario; come il modello vero userà il nuovo campo «relazioni» non è stato provato dal vivo. Vedi [`docs/RELAZIONI.md`](docs/RELAZIONI.md).
- **I messaggi delle altre nazioni e i contatti fra loro sono finzione, e i loro effetti sono regole del gioco.** Chi scrive o contatta chi, che cosa chiede, con quale peso e (per i contatti) con quale esito lo decide il modello; quanto pesa ogni risposta o contatto sulle relazioni è una scelta del prototipo, non un dato storico, e non è provato con il motore vero (per i contatti c'è una sola lettura di controllo con un lettore esterno). Vedi [`docs/MESSAGGI.md`](docs/MESSAGGI.md).
- **I colloqui che si concludono da soli non sono provati con il motore vero** (le prove usano risposte simulate, più una lettura di controllo di quattro risposte del lettore esterno più piccolo, tutte con la riga giusta): se la nazione scriva davvero la riga «ESITO» e se ciò che scrive nella battuta e nella riga sia coerente lo si vedrà giocando. La pagina legge la riga e, dalla versione 39, diffida solo di «ACCETTATO» sopra parole che rifiutano (una lista corta di parole italiane): le altre incoerenze non le vede.
- **Le trattative aperte e le proposte sono regole del prototipo.** Le proposte pesano sempre 2 e le trattative sono al massimo 3 (limiti scelti perché non si possano «coltivare» le relazioni con una pioggia di proposte, non dati storici); la scadenza e l'esito li dice il modello, che può anche rinnovare la scadenza a ogni battuta; non è provato con il motore vero (le prove usano risposte simulate) e le proposte esistono solo nello scenario con la mappa. Vedi [`docs/MESSAGGI.md`](docs/MESSAGGI.md).
- **La memoria delle nazioni è finzione e non è provata con il motore vero.** Quante note scriverà il modello, che cosa sceglierà di ricordare e quanto il suo racconto seguirà il quaderno non si può controllare con le prove automatiche (usano risposte simulate; per il quaderno c'è una sola lettura di controllo con un lettore esterno). Il quaderno è piccolo di proposito (10 voci da 160 caratteri per nazione, al massimo 4 quaderni pieni a ogni richiesta): le cose più vecchie cadono. Vedi [`docs/MEMORIA.md`](docs/MEMORIA.md).
- **La mappa è approssimata.** I contorni degli Stati derivano da un file con gli attributi di Natural Earth; le regioni sono celle calcolate da elenchi di punti, non confini storici; tre linee sono tracciate a mano senza fonte. Vedi [`docs/CONFINI-MAPPA.md`](docs/CONFINI-MAPPA.md) e [`ATTRIBUZIONI.md`](ATTRIBUZIONI.md).
- **L'AI non è provata dal vivo dalle prove automatiche.** Queste usano risposte simulate: la qualità delle mosse delle altre nazioni e il rispetto del formato dipendono dal modello. Le mosse territoriali delle altre nazioni arrivano sulla mappa solo per le province che il motore conosce.
- **Accessibilità.** Tastiera, struttura per i lettori di schermo, contrasto e movimento ridotto sono curati e misurati con strumenti, ma la pagina non è mai stata provata con un lettore di schermo vero ([#4](../../issues/4)). Vedi [`docs/ACCESSIBILITA.md`](docs/ACCESSIBILITA.md).
- **Repubbliche sovietiche senza dato proprio.** Sulla mappa le 14 repubbliche sovietiche sono Stati separati, ma il file dei dati ha una sola cifra per l'intera URSS: la scheda lo dice e non ne mostra una quota. Restano Stati separati e giocabili (decisione dell'autore, 3 novembre 2026; l'alternativa era farne suddivisioni dell'URSS): vedi «Verifica dei dati di partenza» in [`docs/EDITOR-SCENARIO.md`](docs/EDITOR-SCENARIO.md).
- **Solo Chromium.** La pagina è provata solo con Chromium e non è stata aperta da GitHub Pages.

## Struttura del repository

| Percorso | Contenuto |
|---|---|
| `src/` | La pagina del gioco (`storia-alternativa-prototipo.html`, un solo file HTML), due copie di riferimento (la versione 23 e la variante «map-overlay»: partono dal 31 dicembre 1960 come la pagina, ma non sono la pagina attuale; che cosa le distingue è in [`src/README.md`](src/README.md)) e i dati in `src/data/` |
| `archive/` | Versione precedente, conservata per riferimento (non è la pagina attuale): `storia-alternativa-prototipo.html` |
| `docs/` | Guide e documenti: vedi l'[indice](docs/README.md) |
| `scripts/` | Strumenti: `incorpora-popolazione.js` e `incorpora-stati.js` mettono nella pagina una copia identica dei dati di popolazione e dei dati degli Stati (il modo di lavorare comune sta in `incorpora-blocco.js`); `censimento-dati.js` aggiorna le tabelle dell'inventario degli altri dati della pagina |
| `tests/` | Prove sui dati e sulla pagina (`node --test`) e prove nel browser (`tests/browser/`) |
| `index.html` | Reindirizza alla pagina del gioco (per GitHub Pages) |
| `LICENSE`, `ATTRIBUZIONI.md`, `CHANGELOG.md`, `CITATION.cff` | Licenza, provenienza dei dati, registro delle modifiche, bozza di citazione |

## Come provarlo

La pagina è un singolo file HTML senza dipendenze esterne: [`src/storia-alternativa-prototipo.html`](src/storia-alternativa-prototipo.html). Dentro Claude usa il modello di Claude e il suo spazio di salvataggio. In un normale browser la mappa e il gioco si aprono lo stesso: la partita si salva nel browser (oppure si esporta in un file) e l'AI funziona in **modalità manuale**, cioè la pagina mostra il testo da copiare in un assistente e un campo in cui incollare la risposta. Vedi [`docs/USO-FUORI-DA-CLAUDE.md`](docs/USO-FUORI-DA-CLAUDE.md).

Prove automatiche (serve Node 20 o più recente):

- `node --test`: prove sui dati, sul file della pagina e sui documenti (sintassi, versioni, collegamenti);
- `npm install` e `npx playwright install chromium` (una volta), poi `npm run test:browser`: prove della pagina in un Chromium vero, con risposte dell'AI simulate;
- `npm test` le esegue tutte.

GitHub le esegue a ogni push e a ogni pull request (workflow «Prove automatiche»).

**Se cambi i dati di popolazione o i dati degli Stati.** I numeri, le fonti e gli status di popolazione stanno in un solo posto, `src/data/population_1960.json`; il nome, la capitale, l'alleanza, il colore e la giocabilità di ogni Stato, con il segno di verifica di capitale e alleanza, in `src/data/states_1960.json`. La pagina deve funzionare anche aperta da sola, quindi porta dentro una copia identica di ciascun file: dopo ogni modifica a uno dei due lancia `npm run dati:incorpora` (ricopia entrambi nella pagina). Se ti dimentichi, `node --test` si ferma e lo dice; `npm run dati:controlla` fa solo il controllo, senza scrivere. Le tre copie di riferimento (`src/` e `archive/`) hanno invece gli elenchi di popolazione scritti nella pagina: se cambia un valore o uno status, vanno cambiati a mano anche lì; `node --test` si ferma e dice quale riga è rimasta indietro. Le loro capitali e alleanze sono scritte nelle pagine, non vengono dal file degli Stati e non sono segnate «non verificate».

**Se cambi Stati, capitali, alleanze, relazioni, unità regionali, valutazioni o note.** Stati, capitali, alleanze e i valori di partenza delle relazioni (`meta.relations`: blocchi, gruppo sovietico, madrepatrie) si cambiano nel file `src/data/states_1960.json` (poi `npm run dati:incorpora`, come sopra); unità regionali, valutazioni e note sono scritte nella pagina. [`docs/DATI-INCORPORATI.md`](docs/DATI-INCORPORATI.md) contiene tabelle generate leggendo la pagina: dopo la modifica lancia `npm run censimento` (le riscrive). Se ti dimentichi, `node --test` si ferma e lo dice; `npm run censimento:controlla` fa solo il controllo, senza scrivere.

## Guide e documenti

| Documento | Di cosa parla |
|---|---|
| [`docs/TURNO-E-AZIONI.md`](docs/TURNO-E-AZIONI.md) | Il turno: «Invia», «Avanza» e le altre nazioni |
| [`docs/RELAZIONI.md`](docs/RELAZIONI.md) | Le relazioni fra gli Stati, da −100 a +100: scala, valori di partenza (stima), come cambiano, limiti |
| [`docs/MESSAGGI.md`](docs/MESSAGGI.md) | I messaggi delle altre nazioni al giocatore e i contatti fra le altre nazioni: tipi, peso da 1 a 5, risposte e loro effetto sulle relazioni, colloqui, limiti |
| [`docs/MEMORIA.md`](docs/MEMORIA.md) | La memoria delle nazioni: il quaderno di ogni nazione, chi lo scrive e chi lo legge, ordini e consigli ricordati, tetti, salvataggio, limiti |
| [`docs/EDITOR-SCENARIO.md`](docs/EDITOR-SCENARIO.md) | Modalità Gioco ed Editor scenario |
| [`docs/ACCESSIBILITA.md`](docs/ACCESSIBILITA.md) | Uso con tastiera e lettore di schermo; come provarlo a mano |
| [`docs/USO-FUORI-DA-CLAUDE.md`](docs/USO-FUORI-DA-CLAUDE.md) | Salvataggi nel browser, esportazione, modalità manuale |
| [`docs/METODOLOGIA.md`](docs/METODOLOGIA.md) e [`docs/FONTI.md`](docs/FONTI.md) | Come sono trattati i dati storici e da dove vengono |
| [`docs/STATUS-1960.md`](docs/STATUS-1960.md) | Status politici al 31 dicembre 1960: che cosa è stato controllato |
| [`docs/DATI-INCORPORATI.md`](docs/DATI-INCORPORATI.md) | Inventario degli altri dati della pagina: Stati, capitali, alleanze, unità, valutazioni, note |
| [`docs/LICENZA-DATI.md`](docs/LICENZA-DATI.md) | Una licenza separata per i dati? Valutazione e decisione dell'autore: resta la sola MIT |
| [`docs/CONFINI-MAPPA.md`](docs/CONFINI-MAPPA.md) | Come è costruita la mappa |
| [`docs/SUD-AMERICA-1960.md`](docs/SUD-AMERICA-1960.md) | Sud America: Stati e unità, fonti, approssimazioni, licenze |
| [`docs/CENTRO-AMERICA-1960.md`](docs/CENTRO-AMERICA-1960.md) | Centro America e Caraibi: Stati e unità, fonti, approssimazioni, licenze |
| [`docs/NORD-AMERICA-1960.md`](docs/NORD-AMERICA-1960.md) | Nord America e Groenlandia: Stati e unità, fonti, approssimazioni, licenze |
| [`CHANGELOG.md`](CHANGELOG.md) | Registro delle modifiche, versione per versione |

## Sviluppo

Il lavoro prosegue per issue. Da fare, in ordine:

1. Provare un turno con il modello vero dentro Claude e rifinire la richiesta all'AI.
2. Provare la pagina con un lettore di schermo vero (NVDA, VoiceOver o TalkBack) e riferire l'esito ([#4](../../issues/4)).
3. Completare le voci ancora aperte elencate in [AUDIT-1960.md](docs/AUDIT-1960.md): capitali, orientamenti, status, popolazione, confini e unità regionali; non attribuire validità storica alle stime di gioco.
4. ESLint e axe nelle prove automatiche; aggiungere `package-lock.json`.
5. Rendere la mappa riproducibile (aggiungere gli script di costruzione o indicare dove scaricare i file di partenza).

## Licenza

Il codice e i testi del progetto sono distribuiti con licenza **MIT** (vedi [`LICENSE`](LICENSE)). La licenza non cambia le condizioni dei dati di terzi (contorni degli Stati, elenchi di unità, dati di popolazione): da dove vengono e che cosa resta da chiarire è in [`ATTRIBUZIONI.md`](ATTRIBUZIONI.md). Una licenza separata per i dati è stata valutata in [`docs/LICENZA-DATI.md`](docs/LICENZA-DATI.md): il 3 novembre 2026 l'autore ha scelto di restare con la sola MIT, quindi non ce n'è una.

**Africa e Oceania hanno una licenza diversa.** I contorni di quei territori e delle loro province derivano da CShapes 2.0 e sono distribuiti con licenza **CC BY-NC-SA 4.0** (attribuzione, uso non commerciale, stessa licenza per le modifiche), non con la MIT del codice: i dettagli sono in [`ATTRIBUZIONI.md`](ATTRIBUZIONI.md). Per una versione interamente MIT, o per un uso commerciale, quei contorni vanno sostituiti. Inventario e limiti: [registro Africa/Oceania 1960](docs/ESPANSIONE-1960.md).

**Sud America.** I contorni vengono da Natural Earth (dominio pubblico) e geoBoundaries (CC BY 3.0 IGO, con attribuzione), non da CShapes: fonti e limiti in [`docs/SUD-AMERICA-1960.md`](docs/SUD-AMERICA-1960.md).

**Centro America e Caraibi.** I contorni vengono da Natural Earth (dominio pubblico) e geoBoundaries (CC BY 4.0, con attribuzione): fonti e limiti in [`docs/CENTRO-AMERICA-1960.md`](docs/CENTRO-AMERICA-1960.md).

**Nord America e Groenlandia.** I contorni vengono da Natural Earth (dominio pubblico): fonti e limiti in [`docs/NORD-AMERICA-1960.md`](docs/NORD-AMERICA-1960.md).

## Come citare

Il file [`CITATION.cff`](CITATION.cff) contiene una **bozza** di citazione: mancano ancora la versione e la data di rilascio e non è stata controllata con lo strumento ufficiale. Se GitHub la accetta, sulla pagina del progetto compare il pulsante «Cite this repository».

## Note

Il progetto è sviluppato con l'aiuto di strumenti di intelligenza artificiale.

Ulteriori riferimenti: [inventario dei dati](docs/DATI-INCORPORATI.md) e [licenza dei dati](docs/LICENZA-DATI.md).
