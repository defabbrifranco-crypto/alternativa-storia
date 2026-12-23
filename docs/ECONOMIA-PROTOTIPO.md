# Economia, 1862 (prova): il prototipo sperimentale

> **Stato.** È un **prototipo sperimentale**, compreso nel gioco come quarta partenza pronta (sviluppato sul ramo `claude/sperimentale-economia`, partito dalla versione 41). Resta **di prova**: non è mai stato provato con un modello vero, il numero di versione non cambia e la pagina pubblicata non è stata aggiornata. I **valori dello scenario sono di prova, illustrativi e non storici**: la nazione è di fantasia e le quantità servono a far vedere come ragiona il gioco, non a descrivere un'economia vera.

## Che cosa fa

C'è una quarta partenza pronta fra quelle dello scenario libero, **«Economia, 1862 (prova)»**: il Regno di Aldoria (nazione di fantasia) con **tre risorse, grano, carbone e ferro**. Ogni mese il gioco calcola, per ciascuna, la **produzione**, il **consumo**, le **scorte** e le **importazioni**, anche quando si avanzano più mesi insieme. Il Ducato di Brenna fornisce quasi tutto il carbone che arriva dall'estero e **al mese 2 smette di farlo**: il giocatore deve decidere che cosa fare.

Tre regole reggono tutto il resto:

1. **I numeri li calcola solo il gioco.** Il motore dell'intelligenza artificiale (il «modello») racconta la storia e può **proporre** accordi, ma non scrive né cambia nessun numero. Un accordo vale solo se il giocatore lo **conferma** e il gioco lo **convalida**.
2. **Se la scelta cambia solo la cronaca, il prototipo non è riuscito.** Per questo ogni scelta cambia ciò che si può fare dopo (vedi i risultati più sotto).
3. **Fuori da questa partenza non cambia nulla.** Nelle altre partite il riquadro non c'è, la richiesta al modello è **identica, parola per parola, a quella della versione 41** (provato), e il salvataggio non ha il campo dell'economia.

## Le regole del mese

Per ogni mese, in quest'ordine:

1. **Eventi del copione.** Al mese 2 il Ducato di Brenna interrompe le forniture e sul tavolo compaiono due offerte per sostituirlo.
2. **Accordi.** Quelli che consegnano nel mese si pagano **per primi**, dal tesoro più l'entrata fissa; un accordo che non si può pagare non consegna nulla (e la cronaca lo dice).
3. **Produzione** propria di ogni risorsa.
4. **I civili si servono per primi.** Poi l'industria lavora alla **frazione più grande che ogni ingresso consente**, entro il tetto del razionamento. Quindi la scorta che manca per prima **si prosciuga fino a zero e solo dopo l'attività industriale civile scende**: è così che la perdita del fornitore di carbone svuota prima le scorte e poi colpisce l'industria.
5. **Tesoro.** Entrate fisse più entrate dell'industria (proporzionali all'attività), meno le spese fisse e i prezzi degli accordi. Le spese si riducono a ciò che c'è: **il tesoro non va mai sotto zero**, e nessuna scorta va sotto zero.

**Salti di tempo.** «Avanza» di 1 settimana, 1 mese, 6 mesi o 1 anno: il gioco calcola **un mese alla volta** (4 settimane = 1 mese; le settimane che avanzano si conservano e si salvano). Sei mesi in un salto danno **esattamente** lo stesso stato di sei avanzamenti di un mese e di ventiquattro di una settimana.

### I dati dello scenario (di prova)

| Risorsa | Scorta | Produzione al mese | Fabbisogno civile | Fabbisogno dell'industria a piena attività |
|---|---|---|---|---|
| Grano | 150 | 80 | 95 | 0 |
| Carbone | 120 | 40 | 20 | 80 |
| Ferro | 60 | 40 | 0 | 45 |

Tesoro iniziale 400 scudi; entrata fissa 90 al mese più 90 × attività dell'industria; spese fisse 120 al mese. Accordi di partenza, in corso dal mese 1: **Ducato di Brenna** carbone 60 (30 scudi), **Repubblica di Marenna** grano 20 (12 scudi), **Lega di Torvia** ferro 10 (10 scudi).

| Offerta (codice) | Che cosa dà | Prezzo al mese | Comincia | Dura |
|---|---|---|---|---|
| `marenna-carbone` | carbone 45 | 70 | dopo 2 mesi | 12 mesi |
| `torvia-carbone` | carbone 25 | 40 | dopo 1 mese | 12 mesi |
| `marenna-grano-2` | grano 25 | 15 | dopo 1 mese | 12 mesi |
| `torvia-ferro-2` | ferro 15 | 20 | dopo 1 mese | 12 mesi |

Per firmare serve un tesoro pari a **3 mesi di prezzo**. I **termini sono fissi**: li decide il gioco, né il giocatore né la storia possono cambiarli, e nel salvataggio non vengono scritti.

## Le tre risposte del giocatore

| Risposta | Costo | Tempo | Che cosa cambia |
|---|---|---|---|
| **Negoziare** un accordo sostitutivo | si paga **ogni mese** per tutta la durata; serve la garanzia di 3 mesi | le consegne cominciano **dopo 1 o 2 mesi** | rimette carbone in casa; con `marenna-carbone` l'industria torna all'81% (dal mese 5) ma il tesoro cala di circa 50 scudi al mese |
| **Razionare** (nessuno 100%, leggero 80%, severo 60%) | **nessun costo di cassa**, ma meno entrate | **subito** | l'industria consuma meno e il carbone **dura di più**; non crea carbone, quindi **dà tempo e non risolve** |
| **Investire** (nuova miniera di carbone) | **300 scudi subito** | **6 mesi di lavori**, poi +30 di carbone al mese per sempre | per sei mesi non dà nulla; poi regge da sola (62,5% di attività) |

Si possono combinare: accettare e razionare insieme evita il buco al 25% fra la perdita di Brenna e l'inizio dell'accordo.

## Che cosa vede il giocatore

Il riquadro **«Economia di prova»** è corto. In alto una riga (mese, attività industriale civile, tesoro, razionamento) e **tre righe**:

- **Manca** quello che non basta al ritmo attuale («Manca: carbone (60 al mese).»).
- **Regge** per quanti mesi si regge al ritmo attuale e che cosa succede poi («Regge: carbone 1 mese al ritmo attuale; finite le scorte, l'attività industriale scende.», più quanto regge il tesoro).
- **Perché le scorte cambiano**, con le cause («carbone −60 al mese: è finita la fornitura del Ducato di Brenna»).

Sotto, **quattro scatole chiuse**: *Negozia un accordo* (le offerte sul tavolo, ciascuna con partner, quantità, prezzo, ritardo e durata, e i comandi Accetta / Rifiuta), *Razionare* (tre livelli, quello attivo è indicato), *Investire* e **Dettagli**. Il **bilancio completo** (tabella con scorta, produzione, importazioni, fabbisogno, saldo al mese e quanto regge, il tesoro e l'elenco degli accordi con il loro stato) c'è **solo in «Dettagli»**.

Mentre il tempo avanza i comandi sono **bloccati** (come gli ordini e i messaggi) e tornano com'erano a risposta arrivata. Dopo una scelta il cursore va al titolo del riquadro e la scelta è annunciata a chi usa un lettore di schermo. Provato: contrasto almeno 4,5 in tema chiaro e scuro, comandi di almeno 24×24 punti, schermo largo 320 punti senza scorrimento di lato (la tabella scorre da sola e si raggiunge con la tastiera).

## Che cosa fa il modello, e che cosa no

- La richiesta del turno contiene un blocco con **i numeri calcolati dal gioco**, il piano dei mesi che stanno per passare, le offerte che la storia può proporre (solo per codice, con i termini fissi) e la regola **«tu NON cambi questi numeri»**. Il modello risponde con la storia e, se vuole, con un campo **`accordi_proposti`**: la pagina accetta solo **codici del catalogo ancora liberi** (al massimo 3 per risposta); oggetti, quantità, prezzi o codici inventati sono ignorati.
- La barra **«Economia»** della partita **segue l'attività industriale** calcolata dal gioco, qualunque numero scriva il modello.
- Se la risposta del modello non è valida il **mese non passa**: l'economia resta com'era.
- Il **Consigliere** riceve gli stessi numeri e la regola «puoi spiegarla e consigliare, ma non cambiare né inventare numeri».
- Il costo in richiesta: il blocco aggiunge **da circa 1.100 a 2.800 caratteri** nelle 9.000 richieste di 300 partite a decisioni casuali (3.095 il massimo trovato in un'altra serie casuale); la prova fissa un tetto di 3.500. In più 79 caratteri per il campo `accordi_proposti`. Nelle partite senza economia la richiesta non cambia.

## Salvataggio e compatibilità

Nel salvataggio c'è un campo `game.econ` con **solo codici, stati e mesi**: scenario, mese e settimane, scorte, tesoro, razionamento, attività, stato di ogni offerta (e da quale mese consegna), investimenti avviati e gli eventi dell'ultimo periodo. **Non** i termini degli accordi (prezzo, quantità, durata): vengono sempre dal catalogo del gioco.

- Un salvataggio **senza economia**, o con un'economia **manomessa** (scorta negativa, tesoro non numerico, mese fuori limite, scenario inventato, termini scritti a mano, accordi inventati), si apre lo stesso: il modulo resta spento o ignora ciò che non è valido.
- L'economia esiste **solo nelle partite libere**: dentro il salvataggio di una partita con la mappa viene ignorata.
- I **salvataggi della versione 40**, veri, su copia: si aprono, il modulo è spento, «Avanza» funziona e la richiesta non nomina l'economia; l'originale non cambia. Lo stesso vale per una partita libera scritta dalla pagina 40.
- All'indietro: una **pagina della versione 41** apre il salvataggio di una partita con l'economia come una partita libera qualunque e lo riscrive senza il campo.

## Risultati riproducibili

Dallo **stesso salvataggio** (mese 2, appena persa la fornitura di Brenna), accettando o rifiutando **lo stesso accordo** (`marenna-carbone`), sei mesi dopo, con tutto il resto uguale:

| Scelta | Grano | Carbone | Ferro | Attività industriale | Tesoro | Miniera (300 scudi) |
|---|---|---|---|---|---|---|
| Accetta | 190 | 0 | 167,51 | **81,25%** | 259,02 | **non si può avviare** (servono 300, ne hai 259,02) |
| Rifiuta | 190 | 0 | 268,75 | **25%** | 336,5 | **si può avviare** |

Il grano è uguale (la scelta non lo tocca); il carbone è finito in entrambe (le scorte si prosciugano prima dell'industria); il ferro, l'attività, il tesoro e **ciò che si può fare** cambiano.

Mese per mese, dallo stesso salvataggio (attività industriale / tesoro in scudi):

| Scelta | mese 3 | mese 4 | mese 5 | mese 6 | mese 7 | mese 8 |
|---|---|---|---|---|---|---|
| Niente (rifiuta) | 100% / 484 | 25% / 455 | 25% / 425 | 25% / 396 | 25% / 366 | 25% / 337 |
| Accetta | 100% / 484 | 25% / 455 | 81% / 406 | 81% / 357 | 81% / 308 | 81% / 259 |
| Razione severo | 60% / 448 | 60% / 450 | 30% / 425 | 25% / 396 | 25% / 366 | 25% / 337 |
| Accetta + razione | 60% / 448 | 60% / 450 | 60% / 382 | 60% / 314 | 60% / 246 | 60% / 178 |
| Miniera | 100% / 184 | 25% / 155 | 25% / 125 | 25% / 96 | 25% / 66 | 25% / 37 |

Per riprodurli, senza browser e senza modello: `node scripts/economia-prova.js` (stampa queste tabelle e controlla anche il salto di sei mesi contro i mesi singoli e contro le settimane, la ricarica a ognuna delle 27 settimane da 0 a 26, e che un accordo confermato due volte non si applichi due volte). Nel browser, con la pagina vera e risposte del modello simulate, `node tests/browser/t26_economia.js` ripete le due partite dallo stesso salvataggio e stampa le stesse tabelle. Sul **file grezzo** (la build separata, aperta da `file://`, senza Claude e senza i ganci di prova, in modalità manuale): `node scripts/economia-prova-build.js [file.html]` gioca due partite uguali fino al mese 2, poi accetta in una e rifiuta nell'altra lo stesso accordo, e confronta riquadro e tabella «Dettagli» con i numeri del motore (anche qui le risposte della storia le scrive la prova).

## Le prove, e che cosa NON dimostrano

| Prova | Che cosa controlla | Con quale modello |
|---|---|---|
| `tests/economia.test.js` | il motore da solo: scorte mai negative, conservazione, civili prima dell'industria, scorte prima dell'attività, salto = mesi singoli, ricarica in ogni settimana, accordi convalidati e una sola volta, 300 partite a decisioni casuali, salvataggio manomesso | nessuno |
| `tests/economia-pagina.test.js` | la copia del motore nella pagina è identica alla fonte; la pagina usa del motore solo ciò che deve; i numeri non vengono mai dalla risposta del modello | nessuno |
| `tests/browser/t26_economia.js` | la pagina vera: riquadro corto, turno, tre risposte, due partite dallo stesso salvataggio, ricarica a metà e subito dopo una scelta, salvataggi manomessi e della versione 40, richiesta identica alla v41 con il modulo spento, aspetto e tastiera | **risposte SIMULATE** |
| le altre 23 prove del browser | tutto il resto della pagina, con il modulo spento | risposte simulate |

**Nessuna prova è stata fatta con un modello vero.** Non sappiamo come un modello vero userà il blocco e il campo `accordi_proposti`.

La prova `t26_economia.js` legge dalla storia di git le pagine delle versioni 40 (`e2e1601`) e 41 (`c33c9f3`) per confrontarle con la nuova. Per questo nella CI il passo che scarica il repository usa `fetch-depth: 0` (è l'unica modifica al flusso della CI); in un clone «corto» la prova non si rompe, ma segnala che quei due controlli mancano.

Guasti messi apposta, per vedere se le prove se ne accorgono: **50 nel motore, notati tutti e 50**; **42 nel collegamento alla pagina, 41 notati** (quello non notato non cambia nulla di visibile: il riquadro viene ridisegnato comunque da un'altra chiamata). Questi strumenti stanno fuori dal repository.

## Limiti

- **Valori illustrativi.** Scenario piccolo, un solo fatto a copione (la perdita di Brenna al mese 2), prezzi fissi: niente prezzi dinamici e nessun'altra merce, come richiesto.
- **Razionare dà tempo, non carbone.** Il carbone in tutto è lo stesso: da solo il razionamento sposta nel tempo l'attività e arriva allo stesso punto di «niente» dopo sei mesi (tabella sopra). Serve insieme a un accordo o alla miniera.
- **Il grano non ha conseguenze.** Se mancasse non succederebbe nulla: la carestia non è modellata.
- **Accettare un accordo svuota il tesoro**: con `marenna-carbone` l'industria sta all'81% dal mese 5 al mese 14; al mese 15 il tesoro è a zero e l'attività torna al 25%. Solo la miniera si sostiene senza fine. A tesoro zero e attività al 25% l'economia resta ferma: non c'è modo di disdire un accordo o stringere la cinghia.
- **Niente stagioni, niente scadenza delle offerte sul tavolo** (restano finché il giocatore non decide), un solo livello di rete (i fornitori sono tre).
- **Solo partite libere.** Nella partita con la mappa l'economia non c'è.
- **La storia può contraddire i numeri.** La pagina protegge i numeri, non il racconto: se il modello scrive «il carbone è finito» quando non lo è, la pagina non lo corregge.
- **Il modello vero non è stato provato**, né per la coerenza fra racconto e numeri né per l'uso di `accordi_proposti`.

## File

- `src/economia/motore.js`: il motore (funzioni pure, nessun orologio, nessun numero casuale, nessuna rete). **È la fonte**; la pagina ne porta una **copia identica** fra i marcatori `/* ECO:START` e `ECO:END */`, scritta da `node scripts/incorpora-economia.js` (con `--check` si controlla senza scrivere).
- `src/storia-alternativa-prototipo.html`: la copia del motore, il riquadro, il turno, il salvataggio.
- `scripts/economia-prova.js`: i risultati riproducibili dal solo motore. `scripts/economia-prova-build.js`: gli stessi risultati sul file grezzo, in modalità manuale. `scripts/incorpora-economia.js`: la copia nella pagina.
- `tests/economia.test.js`, `tests/economia-pagina.test.js`, `tests/browser/t26_economia.js` (e il gancio di prova in `tests/browser/harness.js`).

## Colloqui diplomatici

Un colloquio non firma accordi: scorte e tesoro cambiano solo dal riquadro «Economia di prova». Lo dicono un avviso nel pannello del colloquio e una nota nella richiesta al modello (con l'offerta ancora da firmare di quel partner), che non resta nella storia del colloquio. Aggiunto il 23 dicembre 2026, dopo una breve partita di prova con risposte di un modello vero in modalità manuale.
