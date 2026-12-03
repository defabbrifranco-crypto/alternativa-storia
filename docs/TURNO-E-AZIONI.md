# Il turno: azioni e tempo

Dalla versione 28 il turno ha **due comandi separati**, al posto del vecchio pulsante unico «Agisci e avanza»:

1. una **casella di testo** («Cosa fai?») con il pulsante **Invia**: serve a decidere le azioni, anche più di una, e a metterle in attesa. Il tempo non passa e il motore non viene interpellato;
2. il pulsante **Avanza**, accanto al salto temporale (1 settimana, 1 mese, 6 mesi, 1 anno): fa passare il tempo, esegue le azioni in attesa e lascia che **anche le altre nazioni agiscano**.

## Come si gioca

1. Scrivi nella casella una o più azioni, **una per riga** (Invio va a capo; **Ctrl+Invio**, o **Cmd+Invio** sul Mac, è una scorciatoia per «Invia»).
2. Premi **Invia**: le azioni passano nell'elenco **Azioni in attesa**, sotto la casella. Puoi aggiungerne altre in qualsiasi momento, o toglierne con **Rimuovi**.
3. Scegli il salto temporale e premi **Avanza**. Nella cronaca compaiono, nell'ordine: le tue azioni, la narrazione del periodo, **«Le altre nazioni»** (che cosa hanno fatto) e gli eventuali cambi sulla mappa.

Si può premere **Avanza** anche con l'elenco vuoto: il tuo governo prosegue l'ordinaria amministrazione e il mondo va avanti lo stesso.

## La coda delle azioni

| Regola | Perché |
|---|---|
| Una azione per riga; righe vuote e spazi doppi vengono ripuliti | così si possono incollare più azioni in una volta |
| Al massimo **12** azioni in attesa e **400 caratteri** ciascuna | la richiesta al motore resta di dimensioni ragionevoli |
| Se il limite verrebbe superato, **non entra nessuna** delle righe inviate; il testo resta nella casella e un messaggio spiega perché | niente si perde a metà |
| Con del testo **scritto e non inviato** nella casella, «Avanza» non parte: spiega di premere «Invia» (o di cancellare) | altrimenti quel testo andrebbe perso senza che te ne accorga |
| Mentre il motore lavora, «Invia», «Avanza» e «Rimuovi» sono spenti; la casella resta libera e quello che scrivi non si perde | una sola richiesta alla volta |
| A partita finita («Il tuo paese non controlla più alcun territorio») i comandi sono spenti | come prima |

I testi delle azioni sono mostrati **come testo**: un'azione che contiene codice HTML o script non viene eseguita.

## Le altre nazioni

A ogni «Avanza» la richiesta al motore dice che nello stesso periodo **anche le altre nazioni agiscono liberamente**, di propria iniziativa e non solo in risposta al giocatore, secondo i propri interessi, le alleanze e le rivalità e la storia alternativa formata finora. In particolare chiede di:

- far agire **da 3 a 6 nazioni diverse**, non solo le superpotenze;
- riportare le loro mosse nel campo `mosse_altre_nazioni` della risposta (una frase ciascuna), che la pagina mostra nel blocco **🌍 Le altre nazioni**;
- tenerne conto nella narrazione e nelle statistiche e, se cambiano chi possiede un territorio, elencare i cambi in «cambi_territoriali» (se cambia solo il controllo, per occupazione o restituzione, in «cambi_controllo») con le **stesse regole di sempre** (solo gli ID elencati, regola dei confini, al massimo 12 cambi per turno, con le righe «Non applicato» per quelli rifiutati).

**Chi riceve uno spazio in più.** Nello scenario con la mappa la richiesta aggiunge «dai spazio anche a: …» con **tre nazioni** scelte a rotazione. La scelta non usa il caso: dipende solo dal numero del turno, quindi la stessa partita dà sempre le stesse tre nazioni allo stesso turno, e cambiano a ogni «Avanza». Sono escluse la nazione del giocatore, le colonie e le nazioni che non possiedono più nessuna provincia. Serve a far muovere anche gli Stati piccoli; è un invito, non un obbligo, e il motore resta libero di far agire chi vuole. Nello scenario libero (senza mappa) non c'è l'elenco, ma la richiesta alle altre nazioni c'è lo stesso.

**Cosa si vede.** Il blocco mostra al massimo **10 mosse** per turno. Si accettano mosse scritte come `{"nazione": …, "mossa": …}` oppure come semplici frasi; le righe senza una mossa e i dati che non c'entrano sono ignorati; i testi sono ripuliti e accorciati (la mossa a 280 caratteri) e mostrati come testo. Se il motore non scrive nulla in `mosse_altre_nazioni`, il blocco non compare e il turno prosegue normalmente.

**Le relazioni fra gli Stati (versione 32).** Nello scenario con la mappa la risposta può avere anche un campo `relazioni`, una lista di `{"nazione_a": "FRA", "nazione_b": "ITA", "variazione": -20, "motivo": "…"}`: i fatti che cambiano davvero i rapporti fra due Stati (accordo, alleanza, crisi, rottura…). La pagina controlla ogni voce (variazione intera da −30 a +30 per coppia e per turno, al massimo 12 voci), le applica dopo i cambi di mappa e scrive nella cronaca una riga «🤝 Relazioni» per ogni coppia cambiata, insieme con quello che costano i territori passati di mano o occupati. Le voci non valide non fanno danni: una sola riga «⚠️ Variazioni di relazione ignorate: N». Se il campo manca, il turno prosegue normalmente. Tutto è spiegato in [`RELAZIONI.md`](RELAZIONI.md).

**I messaggi delle altre nazioni (versione 33).** Nello scenario con la mappa la risposta può avere anche un campo `messaggi`: fino a tre nazioni diverse che scrivono al giocatore, ognuna con un tipo (richiesta di colloquio, proposta di accordo, richiesta, ultimatum), un **peso** da 1 a 5 e un testo. La pagina li controlla (mittente che esiste e non è il giocatore, tipo noto, testo, peso intero da 1 a 5; le voci non valide sono scartate con una sola riga «⚠️ Messaggi scartati: N») e li mostra nel pannello «Messaggi in arrivo». Il giocatore può **accettare**, **rifiutare**, **rispondere** con un colloquio (scheda Diplomazia, che dalla versione 37 si conclude da solo con un «accettato», «rifiutato» o «in trattativa» detto da chi ha scritto) o non fare nulla: le risposte contano **quando preme «Avanza»**, in proporzione al peso, e un messaggio senza risposta conta come ignorato. Il turno regola così tutti i messaggi aperti, poi arrivano quelli nuovi. Ogni scambio avuto nella scheda Diplomazia (anche in una partita libera) è consegnato al motore con lo stesso «Avanza». Nella richiesta le risposte ai messaggi e i colloqui stanno **subito dopo gli ordini** e l'ultima frase li nomina, perché il motore ne racconti le conseguenze nella narrativa e nel riepilogo del mondo (dalla versione 34). Tutto è spiegato in [`MESSAGGI.md`](MESSAGGI.md).

**I contatti fra le altre nazioni (versione 35).** Nello scenario con la mappa la risposta può avere anche un campo `contatti`: fino a tre contatti diplomatici fra due Stati diversi che non sono il giocatore, ognuno con un tipo (come i messaggi), un **peso** da 1 a 5, un **esito già deciso dal motore** (accettato, rifiutato, ignorato) e un testo. La pagina li controlla (due Stati diversi della mappa con territori, nessuno dei due è il giocatore, tipo, esito e testo leggibili, una sola voce per coppia; le voci non valide sono scartate con una sola riga «⚠️ Contatti scartati: N»), applica alla coppia l'effetto della tabella dei messaggi (valore × peso) e li racconta in una voce propria della cronaca, «📨 Contatti fra le altre nazioni», prima delle righe «🤝 Relazioni». Il giocatore non deve fare nulla. Se il campo manca, il turno prosegue normalmente. Tutto è spiegato in [`MESSAGGI.md`](MESSAGGI.md).

**La memoria delle nazioni (versione 36).** In ogni partita la risposta può avere anche un campo `memoria`: da 0 a 4 note `{"nazione": "FRA", "nota": "…"}` su ciò che una nazione deve ricordare (una promessa, un impegno, una minaccia, un favore, un rancore). La pagina le controlla (uno Stato o un nome che non sia la nazione del giocatore, un testo non vuoto di al massimo 160 caratteri; le altre si scartano e la cronaca lo dice), le scrive nel quaderno di quella nazione e ne fa la voce «📓 Da ricordare» della cronaca. A ogni richiesta la pagina aggiunge le regole della memoria, il quaderno (al massimo 8 quaderni, 2.400 caratteri) e gli ultimi quattro ordini già eseguiti, perché il motore non ricorda i turni. Un turno che fallisce non scrive nulla. Vedi [`MEMORIA.md`](MEMORIA.md).

**Limite da conoscere.** Il motore conosce gli ID delle province del giocatore, di quelle che confinano con lui e di quelle degli Stati nominati nelle azioni o nel riepilogo del mondo. Se un'altra nazione fa qualcosa di territoriale che coinvolge province non elencate (per esempio due Stati lontani che si fanno la guerra), il motore può raccontarlo ma **non può scriverlo sulla mappa** in quel turno; entrando nel riepilogo del mondo, quegli Stati risultano «nominati» e dal turno dopo le loro province sono elencate. Le mosse delle altre nazioni sono **finzione** prodotta dal modello: non sono fatti storici.

## Se qualcosa va storto

- **Errore del motore**, rete assente o **risposta che non è un oggetto** (per esempio una lista o un testo): il turno **non viene contato** e non entra nulla nella storia; la cronaca lo dice e aggiunge «Le tue azioni restano in attesa.». Premendo di nuovo «Avanza» le stesse azioni vengono eseguite.
- Con un colloquio diplomatico ancora in attesa di risposta «Avanza» non parte e spiega di aspettare: il colloquio deve contare per questo periodo. Se il turno fallisce, **le risposte ai messaggi e i colloqui restano** per il tentativo dopo.
- **Annullamento** (in modalità manuale, con Annulla o Esc): «Operazione annullata: nessuna modifica.», con le azioni ancora in attesa.
- Una **risposta che arriva tardi** da una partita nel frattempo sostituita (con «Nuova partita» o caricando un salvataggio) viene scartata: non tocca né la coda, né il contatore, né la cronaca della partita nuova.

## Salvataggio

L'elenco delle azioni in attesa e il numero di turni fatti sono parte della partita salvata (campi `pending` e `turn` nella sezione `game`). La versione del salvataggio resta `schemaVersion` 3: i salvataggi di prima si caricano ancora, con la coda vuota e il contatore a 0. Quello che c'è in un salvataggio importato viene sempre controllato: le azioni devono essere testi, vengono ripulite e accorciate a 400 caratteri e se ne tengono al massimo 12; il contatore dei turni è riportato a un numero intero tra 0 e 1 000 000; le righe di «Le altre nazioni» sono limitate a 60 e quelle vuote (o i blocchi rimasti vuoti) scartate.

Dalla versione 32 la sezione `game` di una partita nello scenario con la mappa ha anche, se servono, i campi facoltativi `relations` (le relazioni diverse dal valore di partenza) e `relClock` (la frazione di mese non ancora contata per il ritorno lento): i salvataggi di prima si caricano con tutte le relazioni al valore di partenza ([`RELAZIONI.md`](RELAZIONI.md)).

Dalla versione 33 la sezione `game` ha anche, se servono, `inbox` (i messaggi aperti, con `auto: true` dalla versione 37 per quelli decisi dal colloquio), `talks` (i colloqui che il motore non ha ancora letto) e `msgSeq` (l'ultimo numero dato a un messaggio), e dentro `diplo` i campi `intro` e `msgId`: i salvataggi di prima si caricano con la posta e i colloqui vuoti ([`MESSAGGI.md`](MESSAGGI.md)).

Dalla versione 35 la cronaca salvata può avere anche le voci dei contatti fra le altre nazioni (tipo `c`; nessun campo nuovo): i salvataggi di prima si caricano come sempre ([`MESSAGGI.md`](MESSAGGI.md)).

Dalla versione 36 la sezione `game` ha anche, se servono, `memory` (i quaderni, come elenco), `orders` e `advice` (gli ultimi ordini eseguiti e consigli dati) e, dentro `diplo`, `seen` (il turno in cui la nazione del colloquio ha ricevuto per l'ultima volta il contesto); la cronaca salvata può avere le voci «Da ricordare» (tipo `q`). I salvataggi di prima si caricano con tutto vuoto ([`MEMORIA.md`](MEMORIA.md)).

Dalla versione 37 la sezione `game` ha anche, se servono, `threads` (i colloqui messi da parte, uno per interlocutore, il più recente in testa) e, in `diplo` e in ognuno di essi, `news`, `when` e `noVerdict`: un salvataggio della versione 36 si carica e conserva il colloquio che contiene ([`MESSAGGI.md`](MESSAGGI.md)).

La bozza scritta nella casella e non inviata **non** fa parte del salvataggio (come un testo in un modulo qualunque).

## Senza intelligenza artificiale collegata (modalità manuale)

**Invia** mette in coda e basta, anche in modalità manuale. È **Avanza** a mostrare la finestra con il testo da copiare, che contiene le azioni numerate e la richiesta alle altre nazioni; la risposta incollata può contenere `mosse_altre_nazioni` e viene trattata come quella di un modello collegato. Vedi `USO-FUORI-DA-CLAUDE.md`.

## Che cosa è stato provato

`tests/browser/t15_turni.js` (181 controlli) prova, in un Chromium vero con risposte simulate: la coda (una o più righe, Ctrl/Cmd+Invio, limiti, rimozione e dove va il cursore, annunci per i lettori di schermo, testo con codice), il blocco di «Avanza», la richiesta al motore (azioni numerate, salto temporale, richiesta alle altre nazioni, schema), la rotazione delle nazioni in evidenza (senza caso, ogni turno una lista diversa, esclusioni), la risposta (righe valide e dati strani, tetto di 10, nessun blocco vuoto), gli errori e gli annullamenti, la risposta di un oggetto non valido, i pulsanti spenti durante l'attesa, le risposte tardive, la fine partita, il salvataggio e il caricamento (anche di salvataggi della versione precedente e di dati ostili), la modalità manuale e il telefono (tocco, niente scorrimento di lato, tema chiaro e scuro). Per controllare che le prove se ne accorgano, nella pagina sono stati inseriti apposta 55 difetti (coda che non si riempie, controllo del testo non inviato tolto, azioni perse dopo un errore, risposte tardive applicate, nazione del giocatore tra quelle in evidenza, testi non protetti, limiti tolti, salvataggio senza coda…): tutti sono stati notati, tranne due modifiche che in realtà non cambiavano il comportamento. Le prove di accessibilità (`t14_a11y.js`) misurano contrasto, dimensione dei comandi e nomi anche sui comandi nuovi.

I messaggi in arrivo e i colloqui che contano per il turno hanno una prova a parte, `tests/browser/t19_messaggi.js`, e la conclusione dei colloqui con la cronologia per interlocutore `tests/browser/t22_trattative.js` (vedi [`MESSAGGI.md`](MESSAGGI.md)). I contatti fra le altre nazioni hanno la loro, `tests/browser/t20_contatti.js`, e il quaderno delle nazioni `tests/browser/t21_memoria.js`.

**Che cosa NON è stato provato.** Nessun turno con il **modello vero dentro Claude**: le risposte nelle prove sono simulate. Non so quindi quanto il modello rispetti «da 3 a 6 nazioni» o il formato di `mosse_altre_nazioni` (la pagina tollera risposte diverse, ma la qualità e la plausibilità delle mosse dipendono dal modello), né quanto più a lungo possa durare l'attesa con una risposta più ricca. Nessuna prova con un lettore di schermo vero (vedi `ACCESSIBILITA.md`).

## Per chi sviluppa

- Nello script di gioco: `splitActions`, `cleanAction`, `sendActions`, `removeAction`, `renderQueue`, `setActionMsg` (mostra e annuncia il messaggio), `spotlightNations(n)`, `otherMoveLines(lista)`, `turnPrompt(azioni, salto, conMappa)` e il gestore di **Avanza**. Costanti: `MAX_PENDING` (12), `MAX_ACTION_LEN` (400), `MAX_OTHER_MOVES` (10).
- La coda è `state.pending` (testi); il contatore è `state.turn`. Le voci della cronaca hanno un tipo: `a` azione del giocatore, `t` turno, `n` altre nazioni (nuovo), `v` consigliere, `g` avvisi sulla mappa, `r` relazioni (versione 32), `m` messaggi (versione 33), `c` contatti fra le altre nazioni (versione 35), `q` note di memoria «Da ricordare» (versione 36), `x` avvisi solo a schermo (non salvati).
- Il turno è occupato quando `busySession === gameSession`: una richiesta di una partita già sostituita non occupa quella nuova.
- Quando si cambia il testo della richiesta, `t15_turni.js` controlla le frasi chiave (azioni numerate, salto temporale, richiesta alle altre nazioni, schema): aggiornare le due cose insieme.
- Prove: `node tests/browser/t15_turni.js`, oppure tutte con `node tests/browser/run.js`.
