# Accessibilità

Dalla versione 26 la pagina si può usare **senza mouse**, con un **lettore di schermo**, con **meno animazioni** e con colori **più leggibili**. Questo documento dice cosa è stato fatto, come si usa, che cosa è stato provato e che cosa **no** (issue #4).

## Come si usa

### Con la tastiera

| Tasto | Cosa fa |
|---|---|
| **Tab** / **Maiusc+Tab** | passa al comando successivo / precedente. Il primo è «Vai al contenuto principale» (con **Invio** salta direttamente al contenuto) |
| **Tab** sulla mappa | tutti i territori contano come **un solo punto di sosta**: non serve attraversarli uno per uno |
| **← ↑ → ↓** | passa al territorio vicino nella direzione scelta; se è fuori dalla parte visibile, la mappa scorre da sola (senza cambiare lo zoom) |
| **Invio** o **Spazio** | apre la scheda del territorio; la pagina annuncia «Scheda aperta: nome, proprietario» |
| **+** e **−** | ingrandisce e riduce attorno al territorio che ha il focus |
| **0** | torna all'Europa |
| **Esc** | chiude le finestre (Esporta, Importa, modalità manuale) e l'elenco dei risultati della ricerca; il focus torna al pulsante che le aveva aperte |
| **← →**, **Home**, **Fine** | tra le schede «Azioni» e «Diplomazia» durante la partita |
| **Ctrl+Invio** (o **Cmd+Invio**) nella casella «Cosa fai?» | fa come il pulsante «Invia»: mette le azioni in attesa. **Invio** da solo va a capo, così si possono scrivere più azioni, una per riga |

Un cerchio **bianco con bordo scuro** (due strati, così si vede su qualunque colore) mostra a quale territorio è il focus. Un tocco o un clic su un territorio lo seleziona senza disegnare il cerchio.

### Senza usare la mappa

Tutto ciò che si fa toccando la mappa si può fare anche a parole:

- **Cerca uno Stato o una regione** sopra la mappa: i risultati sono un elenco con frecce, Invio ed Esc.
- **Elenco dei territori per Stato** sotto la mappa: un gruppo per Stato (con il numero di territori), ogni territorio è un pulsante che apre la scheda. L'elenco si costruisce quando lo si apre e segue i cambiamenti di proprietà.
- **Territori occupati** e **Segnaposto sulla mappa**: elenchi in parole, già presenti prima.

### Con un lettore di schermo

- La pagina ha un `<main>`, sezioni con nome («Scenario fisso — Europa, 31 dicembre 1960», «Scenario libero», «Partita in corso», «Scheda del territorio») e titoli in ordine, senza salti di livello. Il titolo principale (livello 1) è «Storia Alternativa»; durante una partita nello scenario libero, che non mostra la mappa, è «Partita in corso».
- Ogni territorio è un **pulsante con un nome**: «Lombardia, Italia»; se qualcuno lo occupa, «Lombardia, Italia, sotto controllo di Unione Sovietica». Il territorio la cui scheda è aperta è segnato come *corrente*.
- Le scritte disegnate sulla mappa e le emoji sono decorazioni: non vengono lette (le parole bastano).
- Gli **annunci** passano da un'area a parte (`role="status"`): scheda aperta, «Nessun altro territorio in questa direzione», «Il motore storico sta elaborando…», «Il Consigliere sta preparando un consiglio…», «In attesa di risposta…», cessione di sovranità o di controllo dall'Editor. La stessa frase ripetuta due volte di seguito viene annunciata di nuovo.
- La cronaca della partita e la conversazione diplomatica sono **registri** (`role="log"`): i nuovi paragrafi si leggono da soli; quando si carica un salvataggio il registro si riempie in silenzio, senza leggere tutto il passato.
- I campi hanno un'etichetta legata (`for`/`id`), le finestre hanno un nome e il focus entra e torna dove deve; quando un pulsante sparisce (per esempio «Nuova partita») il focus passa al titolo della pagina invece di perdersi.
- **Il turno** (versione 28): la casella «Cosa fai?» è descritta dalla nota che spiega «Invia» e «Avanza» (`aria-describedby`). Le azioni in attesa sono un **elenco ordinato con un nome** («Azioni in attesa») e ogni «Rimuovi» dice quale azione toglie («Rimuovi l'azione: …»). La pagina annuncia: «Azione aggiunta. In attesa: 1.», «3 azioni aggiunte. In attesa: 4.», «Azione rimossa. In attesa: 2.», i rifiuti (casella vuota, troppe azioni, azione troppo lunga) e il blocco di «Avanza» quando nella casella c'è del testo non inviato. Il cursore resta nella casella dopo «Invia», va al «Rimuovi» seguente (o alla casella, se non ne restano) dopo «Rimuovi» e torna su «Avanza» quando il motore ha risposto. «Le altre nazioni» è una voce della cronaca (un registro): si legge da sola quando compare.

- **I dati di popolazione nella scheda** (versione 29): ogni informazione è una riga a sé, con l'etichetta in grassetto («Fonte:», «Verifica:», «Status al 31 dicembre 1960:», «Perimetro:», «Avvertenze:», «Altro valore:», «Nota:», «Avvertenza generale:»), quindi un lettore di schermo le legge una alla volta. Le fonti dello status stanno in un elenco a scomparsa («Fonti dello status») che si apre con Invio o Spazio, come le altre note della scheda; i collegamenti dentro hanno un nome che si capisce (il titolo della fonte, non l'indirizzo), si aprono in un'altra scheda del browser e sono grandi almeno 24 × 24 px. Provato nel browser (`tests/browser/t16_popolazione.js`: dimensioni e contrasto nei due temi), non con un lettore di schermo vero.

- **Capitale e alleanza nella scheda** (versione 30): «Capoluogo», «Capitale del proprietario» (solo quando è diversa dal capoluogo) e «Alleanza del proprietario» sono righe a sé, con l'etichetta davanti. Quando il dato non è verificato lo dicono a parole dopo il valore («Parigi (non verificata)»), non con un colore o un'icona; dove il valore già dice «da verificare» non lo ripetono. La nota «Capitale e alleanza: fonte e verifica» è un elenco a scomparsa come le altre: si apre con Invio e si chiude con Spazio, il titolo è grande almeno 24 × 24 px e ogni informazione ha la sua riga con l'etichetta in grassetto («Fonte della capitale:», «Verifica della capitale:», «Fonte dell'alleanza:», «Verifica dell'alleanza:», «Avvertenze:», «Nota:», «Avvertenza generale:»). Sotto i colori della legenda una frase dice quante capitali e quante alleanze sono verificate. Se i dati degli Stati mancano o sono rotti, un avviso con ruolo `alert` (che i lettori di schermo leggono subito) dice che il prototipo non può partire e perché, invece di lasciare una pagina vuota. Provato nel browser (`tests/browser/t17_stati.js`: apertura da tastiera, dimensione del comando, contrasto nei due temi, nessuno scorrimento di lato a 390 px), non con un lettore di schermo vero.

- **Le relazioni fra gli Stati** (versione 32): il pannello «Relazioni» è una sezione con nome (titolo «Relazioni», livello 3) che compare solo in una partita nello scenario con la mappa. Ha due righe di testo («Più vicine: …», «Più ostili: …») e un elenco a scomparsa «Tutte le relazioni (N)» che si apre con Invio o Spazio, come le altre note; dentro c'è l'elenco con il nome «Relazioni della tua nazione con gli altri Stati» e una nota che dice scala, fasce e che i valori di partenza sono una stima provvisoria, poi un secondo elenco a scomparsa («Come sono calcolati i valori di partenza»). Ogni voce dice **a parole** lo Stato, il valore con il segno (il segno meno dei negativi è il vero «−»), la fascia («Cordiali», «Ostili», «Ostilità aperta»…) e, se è cambiata, «dall'inizio +20»: il numero e la fascia non dipendono dal colore. La barra colorata accanto è solo decorativa (`aria-hidden`). La riga «Relazione con il proprietario» della scheda del territorio ha la stessa forma («+35 · Amichevoli (provvisorio)») ed è una riga a sé con l'etichetta davanti; non c'è per i territori del giocatore. Le righe «🤝 Relazioni» della cronaca sono nel registro e si leggono da sole. Provato nel browser (`tests/browser/t18_relazioni.js`: nome dell'elenco, barre nascoste ai lettori di schermo, titoli apribili alti almeno 24 px, nessuno scorrimento di lato a 320 px, barre distinguibili dal fondo con almeno 3 su 1 nei due temi), non con un lettore di schermo vero.
- **I messaggi delle altre nazioni** (versione 33): il pannello «Messaggi in arrivo (N)» è una sezione con nome (titolo di livello 3) che compare solo in una partita nello scenario con la mappa; i messaggi sono un vero elenco (`ul`), uno per voce. Ogni voce dice **a parole** il mittente, il tipo, il peso («Peso 4 su 5 · Alto»; i pallini ●●●●○ sono solo decorativi e nascosti ai lettori di schermo), il testo fra virgolette, quanto pesa la risposta («Se accetti +16, se rifiuti −8, se non rispondi −4») e lo stato («Senza risposta», «Accettato», «Rifiutato», «In trattativa»). **Accetta** e **Rifiuta** sono pulsanti a commutazione con `aria-pressed`; il nome di ogni pulsante dice a quale messaggio si riferisce («Accetta il messaggio di Francia (proposta di accordo, peso 4)»); Invio e Spazio li premono e dopo la scelta il cursore resta sul pulsante. Chi ascolta sente la scelta («Messaggio di Francia: accettato. Avrà effetto quando fai avanzare il tempo.») e i messaggi nuovi («3 nuovi messaggi da altre nazioni.»). **Rispondi** porta alla scheda Diplomazia e mette il cursore nella casella di testo («Colloquio con Regno Unito aperto: scrivi la tua risposta.»). Accanto ad «Avanza» un avviso («Hai 3 messaggi senza risposta: …») è collegato al pulsante con `aria-describedby`. Il pulsante premuto si distingue dagli altri nei due temi e con i colori forzati. Provato nel browser (`tests/browser/t19_messaggi.js`: nomi dei pulsanti, `aria-pressed`, cursore, annunci, contrasto nei due temi, comandi di almeno 24 × 24 px, colori forzati), non con un lettore di schermo vero.
- **I contatti fra le altre nazioni** (versione 35): la voce «📨 Contatti fra le altre nazioni» sta nella cronaca, che è un registro (`role="log"`, «Cronaca della partita»): i lettori di schermo la leggono quando arriva, come le altre voci. Non ha pulsanti né comandi: è solo testo. Ogni contatto è una riga che dice **a parole** chi scrive a chi, il tipo, il peso e l'esito («Cecoslovacchia → Unione Sovietica: richiesta (peso 2), accettato — «…»»), quindi nulla dipende dalla freccia, dal bordo a puntini o dal colore. Il titolo e le righe arrivano ad almeno 4,5 su 1 di contrasto nei due temi, e la voce va a capo anche per una parola lunghissima (a 360 px una riga di 300 caratteri senza spazi non esce dal riquadro e la pagina non scorre di lato). Provato nel browser (`tests/browser/t20_contatti.js`: contrasto, bordo, schermo stretto), non con un lettore di schermo vero. Le altre voci della cronaca (turno, altre nazioni, relazioni, messaggi) non vanno a capo per una parola lunghissima senza spazi: segnalato nel registro delle modifiche, non toccato.
- **Il quaderno delle nazioni** (versione 36): il pannello «Quaderno delle nazioni» è una sezione con nome (titolo di livello 3) che compare in ogni partita (anche libera), non nell'Editor scenario. Ha una riga di riassunto («4 voci nel quaderno, di 3 nazioni. Scritta per ultima: Francia.») e un riquadro a scomparsa «Che cosa ricordano le nazioni (3)» che si apre con Invio o Spazio, come gli altri (il titolo è alto almeno 24 px). Dentro c'è un vero elenco con il nome «Che cosa ricorda ogni nazione»: per ogni nazione un elenco di voci, e ogni voce dice **a parole** la data e l'origine («gennaio 1961 · messaggio: …»), quindi nulla dipende dal colore o dal bordo. I testi scritti dal giocatore o dal motore si mostrano sempre come testo (nessun codice nato da lì viene eseguito). Sotto il nome nella scheda Diplomazia la riga «Quaderno di Francia: 3 voci.» dice quale quaderno userà il colloquio; il campo del nome ha una nota collegata con `aria-describedby` e, nelle partite con la mappa, i nomi degli Stati come suggerimenti. La voce «📓 Da ricordare» sta nella cronaca (un registro): bordo doppio, solo testo. I testi del pannello, la nota sotto il nome e la voce della cronaca arrivano ad almeno 4,5 su 1 di contrasto nei due temi e vanno a capo anche per una parola lunghissima (a 360 px una parola di 160 lettere e un nome di 60 non allargano né la pagina né la cronaca né l'elenco). Provato nel browser (`tests/browser/t21_memoria.js`), non con un lettore di schermo vero.
- **Le trattative aperte e le proposte tue** (versione 40): il pannello «Trattative aperte (N)» è una sezione con nome (titolo di livello 3) con un vero elenco (`ul`) con lo stesso nome, come la posta; compare solo quando ci sono trattative. Ogni voce dice **a parole** il mittente, il tipo, il peso, il testo, quanto pesa la risposta, quanto tempo resta e da quando («Restano 3 mesi alla scadenza. Aperta da: gennaio 1961.») e lo stato; il bordo tratteggiato è solo un segno in più. **Accetta** e **Rifiuta** funzionano come nella posta (pulsanti a commutazione con `aria-pressed`, il nome dice a quale messaggio si riferiscono, il cursore resta sul pulsante e l'annuncio dice «Messaggio di Pakistan: accettato. Avrà effetto quando fai avanzare il tempo.»); **Continua il colloquio** porta alla scheda Diplomazia con il cursore nella casella del messaggio e lo annuncia («Colloquio con Pakistan aperto: scrivi la tua risposta.»). Una **proposta tua** non ha «Accetta» e «Rifiuta» (non si risponde a se stessi) ma «Continua il colloquio» («Colloquio con Francia sulla tua proposta: scrivi il tuo messaggio.») e **«Ritira la proposta»**, il cui nome dice a quale Stato si riferisce («Ritira la tua proposta a Francia (richiesta, peso 2)»); dopo il ritiro si sente «Proposta a Austria ritirata.» e il cursore passa al primo pulsante che resta. Accanto ad «Avanza» l'avviso su quali trattative scadono («La trattativa con Pakistan scade con questo salto di tempo: conta come ignorata.») è collegato al pulsante con `aria-describedby`, insieme alla sua nota. Nella scheda Diplomazia la casella **«Questo messaggio è una proposta formale»** ha il suo nome ed è descritta dalla sua nota (`aria-describedby`); la scelta «Che proposta è» ha la sua etichetta. Provato in un Chromium vero (`tests/browser/t24_trattative_aperte.js`): contrasto del testo di almeno 4,5 a 1 nei due temi (anche per il pulsante premuto), comandi di almeno 24 × 24 pixel, pulsante premuto distinguibile con i colori forzati e nessuno scorrimento laterale a 320 px nemmeno con una parola lunghissima senza spazi; non provato con un lettore di schermo vero.

### Colori e movimento

- **Contrasto**: tutti i testi arrivano a 4,5 su 1 (3 su 1 per il testo grande), anche nel tema scuro (dove il testo sul colore d'accento ora è scuro: prima era 3,1 su 1) e anche i segnaposto dei campi. I bordi dei campi arrivano a 3 su 1.
- **Movimento ridotto**: se il sistema chiede meno animazioni, spariscono il lampeggio dei territori, la pulsazione dei segnaposto e lo scorrimento delle barre, e la pagina scorre senza effetto «morbido».
- **Alto contrasto** (temi di Windows): il cerchio sulla mappa usa due colori di sistema che si vedono sempre; i pulsanti attivi, le barre e la legenda restano distinguibili.
- **Dimensione dei comandi**: almeno 24 × 24 px (anche le righe «Come usare la mappa…», «Elenco dei territori…» e le caselle di spunta). A 320 px di larghezza la pagina non scorre di lato.

## Che cosa chiedeva l'issue e a che punto siamo

| Richiesta | Stato |
|---|---|
| Landmark semantici e titoli in ordine | fatto (`<main>`, sezioni con nome, titoli senza salti; il titolo sta dentro `<main>` e non c'è un `<nav>` perché la pagina non ha una navigazione) |
| Territori selezionabili con Tab e frecce, con ruolo, nome e stato | fatto (un solo punto di sosta, frecce, Invio/Spazio, `aria-current`) |
| Focus visibile | fatto (ogni comando; sulla mappa il cerchio a due strati; i segnaposto hanno il loro) |
| Contrasto WCAG AA | fatto per il **testo** (misurato in due modi); vedi i limiti per le regioni della mappa |
| `prefers-reduced-motion` | fatto |
| Elenco testuale dei territori | fatto (per Stato, oltre alla ricerca) |
| Tutte le azioni principali da tastiera | provato con una partita intera usando solo la tastiera (dalla mappa a «Salva partita», «Esporta» e «Nuova partita») |
| Ogni territorio ha un nome accessibile | provato su tutti i territori |
| **Verifica con uno screen reader e con axe** | **non fatta** (vedi sotto): l'issue non si chiude con questa versione |

## Che cosa è stato provato e come

La prova è `tests/browser/t14_a11y.js` (147 controlli), più quattro controlli rapidi in `tests/pagina.test.js` e tutte le prove già esistenti (la partita, i salvataggi, l'Editor… non devono peggiorare). Dalla versione 28 anche i comandi del turno sono sotto le stesse misure (contrasto nei due temi, dimensione minima, nomi, percorso da tastiera) e `tests/browser/t15_turni.js` controlla annunci e posizione del cursore. Dalla versione 40 il pannello delle trattative e la scatola della proposta hanno le loro misure (nomi e annunci, cursore, contrasto nei due temi, dimensione dei comandi, colori forzati, schermo a 320 px) in `tests/browser/t24_trattative_aperte.js`.

- **L'albero dell'accessibilità di Chromium** (ruoli, nomi e stati: la fonte da cui attingono i lettori di schermo): punti di riferimento, titoli, nome di ogni controllo, nessun id ripetuto, riferimenti ARIA che puntano a qualcosa, schede, registri, finestre.
- **La tastiera**: ordine di Tab, un solo punto di sosta sulla mappa, direzione delle frecce, Invio e Spazio, più/meno/zero, scorrimento automatico, Esc, dove va il focus dopo ogni cambio di schermata, e una partita intera senza mouse.
- **Il focus visibile** su ogni punto di sosta della pagina.
- **Il contrasto**, con due misure indipendenti in quattordici situazioni (tema chiaro e scuro; scheda aperta, Editor, finestre, elenchi, partita, diplomazia): un controllo scritto per la prova e quello di Chromium stesso (`Audits.checkContrast`). Entrambi sono stati messi alla prova con un difetto messo apposta.
- **Comandi solo per il mouse** (cercati in ogni situazione), **dimensione minima** dei comandi, **reflow** a 320 px, **movimento ridotto**, **alto contrasto**.
- Una **verifica a occhio** su schermate a 390 e 900 px, in tema chiaro e scuro (cerchio sulla mappa, link «Vai al contenuto», elenchi, partita).

## Che cosa NON è stato provato

- **Nessun lettore di schermo vero** (NVDA, JAWS, VoiceOver, TalkBack). L'albero dell'accessibilità è ciò che i lettori leggono, ma il modo in cui ognuno lo pronuncia e lo naviga va sentito da una persona.
- **Nessun `axe`** (né Lighthouse): nell'ambiente in cui è stata scritta la versione il registro dei pacchetti non era raggiungibile. Le prove sopra coprono gran parte di ciò che `axe` controlla (nomi, ruoli, contrasto, id, etichette), ma non sono la stessa cosa.
- **Solo Chromium**: non Firefox, né Safari, né i browser dei telefoni.
- **Nessuna esecuzione su GitHub** (CI, GitHub Pages) al momento della scrittura.

### Prova a mano con un lettore di schermo (circa dieci minuti)

Windows: NVDA (gratuito); Mac e iPhone: VoiceOver (Cmd+F5 sul Mac); Android: TalkBack.

1. Apri la pagina e premi **Tab** una volta: deve dire «Vai al contenuto principale»; **Invio** porta al contenuto.
2. Scorri per titoli (in NVDA il tasto **H**): «Storia Alternativa», «Scenario fisso — Europa, 31 dicembre 1960», «Scenario libero».
3. Premi **Tab** fino alla mappa (dopo i pulsanti di zoom): deve leggere il nome di un territorio e «pulsante». Con le **frecce** passa ai vicini, con **Invio** si sente «Scheda aperta: …».
4. Apri **Elenco dei territori per Stato**, apri uno Stato, scegli un territorio: si apre la scheda.
5. Avvia una partita («Gioca come…»): scrivi un'azione e premi «Invia» (deve dire «Azione aggiunta. In attesa: 1.»); poi premi «Avanza»: deve annunciare la fase di attesa e poi trovare nella cronaca l'azione, la narrazione e il blocco «Le altre nazioni». Se arrivano messaggi di altre nazioni (può servire più di un turno), scorri per titoli fino a «Messaggi in arrivo»: ogni voce deve dire mittente, tipo, peso e quanto pesa la risposta; «Accetta» deve dire «premuto» dopo il clic; «Rispondi» deve portare alla scheda Diplomazia con il cursore nella casella.
6. Apri **Esporta** e chiudi con **Esc**: il focus torna al pulsante.
7. Scrivi cosa si sente di strano (nomi poco chiari, cose lette due volte, cose non lette) nell'issue #4.

## Limiti noti

- **Segnaposto**: ognuno è un punto di sosta a parte (a differenza dei territori, che sono un solo punto). Con molti segnaposto il percorso con Tab lungo la mappa si allunga; l'elenco «Segnaposto sulla mappa» è l'alternativa.
- **Colore come unica informazione**: i colori degli Stati e delle alleanze sulla mappa non sono stati misurati contro la regola del contrasto per gli elementi grafici (WCAG 1.4.11, 3 su 1). Il nome di ogni territorio e l'elenco per Stato dicono le stesse cose a parole, e le occupazioni hanno righe diagonali oltre al colore.
- **Scorrere la mappa**: da tastiera si passa da un territorio all'altro (e la mappa scorre da sola); non c'è uno scorrimento libero a passi.
- **I testi generati dall'AI** non sono controllati per leggibilità.
- **Nomi stranieri**: la pagina è in italiano (`lang="it"`); un lettore pronuncia all'italiana anche i nomi di luoghi stranieri.

## Per chi sviluppa

- **Funzioni** (nello script di gioco): `announce(testo)` scrive nell'area `#a11yStatus`; `provLabel(id)` costruisce il nome di un territorio; `setRoving(id)` sposta l'unico `tabindex="0"` tra i territori; `nextProvince(id, [dx, dy])` sceglie il vicino nella direzione (cono di circa 60 gradi sui confinanti, poi fino a tre salti); `ensureVisible(id)` sposta la mappa solo se serve; `renderTerrList()` costruisce l'elenco per Stato; `focusEl`, `focusCardTitle`, `revealCard` spostano il focus; `reduceMotion()` e `scrollBehavior()` leggono la preferenza di movimento.
- **Regole da rispettare** quando si aggiunge qualcosa:
  - un comando è un `<button>` (o `role="button"` con `tabindex` e gestione dei tasti) e ha un nome: testo o `aria-label`;
  - un'emoji decorativa va in `<span aria-hidden="true">🗺️ </span>` con lo spazio dentro lo span, così il nome del comando inizia con una lettera;
  - un testo che cambia per via dello script e che conta va annunciato con `announce()` o messo in un `role="status"`/`role="log"`;
  - **non** mettere ascoltatori di `focusin`/`focusout` direttamente su un elemento SVG: in Chromium un elemento SVG che ascolta eventi di focus diventa un punto di sosta a sé (una tappa vuota prima dei territori); si ascolta il `<div class="map-wrap">` che lo contiene;
  - un `outline: none` è ammesso solo con un'alternativa visibile (oggi: `main:focus`, `.province-poly:focus` con il cerchio, i segnaposto con il loro anello); `tests/pagina.test.js` ne tiene l'elenco;
  - niente cursore a mano su ciò che non è un comando raggiungibile da tastiera, e niente comandi sotto i 24 px;
  - i colori passano dai token (`--on-accent`, `--field-border`, `--focus`, `--muted`…) e vanno controllati nei due temi.
- **Prove**: `node tests/browser/t14_a11y.js` (o l'intera suite con `node tests/browser/run.js`); la prova del contrasto ignora le emoji e il testo nei `<details>` chiusi per i motivi spiegati in `tests/browser/README.md`.
