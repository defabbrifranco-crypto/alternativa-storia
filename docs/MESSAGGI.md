# I messaggi delle altre nazioni

Dalla versione 33 le altre nazioni possono **scrivere al giocatore**: una richiesta di colloquio, una proposta di accordo, una richiesta, un ultimatum. Ogni messaggio ha un **peso** da 1 a 5. Il giocatore lo accetta, lo rifiuta, risponde con un colloquio nella scheda Diplomazia oppure non fa nulla; quando il tempo avanza, la risposta cambia le relazioni con chi ha scritto, **in proporzione al peso**.

> **In breve.** I messaggi li scrive il motore (l'intelligenza artificiale): sono finzione, non storia. I numeri della tabella degli effetti sono **regole del gioco scelte dal prototipo**, non dati storici. Le risposte contano quando premi «Avanza»; un messaggio senza risposta conta come ignorato. I messaggi esistono solo nello scenario con la mappa; i colloqui nella scheda Diplomazia contano anche nelle partite libere.

Dalla versione 35 c'è anche il caso opposto: il motore può raccontare **contatti fra due altre nazioni**, senza il giocatore, con un campo suo (`contatti`) e un esito già deciso. Sono spiegati più sotto, in «I contatti fra le altre nazioni».

## Che cosa è un messaggio

Ha un **mittente** (uno Stato della mappa che ha ancora almeno un territorio, mai lo Stato di chi gioca), un **tipo**, un **peso** e un **testo** in prima persona (1–3 frasi, al massimo 360 caratteri).

| Tipo | Nome nella pagina | Che cosa chiede il mittente |
|---|---|---|
| `colloquio` | Richiesta di colloquio | un incontro |
| `accordo` | Proposta di accordo | un patto, un'alleanza o un aiuto |
| `richiesta` | Richiesta | qualcosa al giocatore |
| `ultimatum` | Ultimatum | di fare o smettere di fare qualcosa, sotto minaccia |

| Peso | In parole | Quando |
|---|---|---|
| 1 | Minore | questione di poco conto |
| 2 | Medio | il valore di un messaggio di cui il motore non ha detto il peso |
| 3 | Rilevante | |
| 4 | Alto | solo per svolte gravi |
| 5 | Cruciale | solo per svolte gravi |

Il peso lo sceglie il motore, secondo i fatti del periodo e le relazioni (gli amici propongono, gli ostili minacciano); la pagina lo controlla (vedi sotto).

## Come arrivano

A ogni «Avanza», nello scenario con la mappa, la risposta del motore può avere il campo `messaggi`: una lista di `{"da": "FRA", "tipo": "accordo", "peso": 4, "testo": "…"}`. La pagina controlla ogni voce:

- il mittente deve essere uno Stato della mappa che ha ancora territori e che **non** è lo Stato di chi gioca (il codice si legge anche in minuscolo o con spazi);
- il tipo deve essere uno dei quattro (si leggono anche «proposta» e «patto» come accordo, «incontro» come colloquio, «minaccia» come ultimatum); un tipo che non è un testo non vale;
- il testo non deve essere vuoto: si tolgono `<` e `>`, gli a capo e i caratteri di controllo, si riducono gli spazi e ci si ferma a 360 caratteri;
- il peso è un numero intero da 1 a 5: un decimale si **arrotonda** (4,5 diventa 5), un valore fuori scala si tiene fra 1 e 5, un numero scritto come testo («3», «3,4») si legge; quello che non si legge vale 2 (Medio);
- **al massimo un messaggio per Stato e al massimo 3 per turno**; si leggono al massimo 20 voci.

Le voci non valide **non fanno danni**: la cronaca scrive una sola riga «⚠️ Messaggi scartati: N (…)» e il turno prosegue. Se `messaggi` manca o non è una lista non succede nulla e non compare nessun errore. I messaggi di prima sono chiusi dal turno (vedi sotto): nella posta restano solo quelli nuovi, e un salvataggio ne tiene al massimo 6.

## Che cosa si vede

Sotto la scheda della nazione c'è il pannello **«Messaggi in arrivo (N)»**. Ogni messaggio mostra:

- il mittente e il tipo;
- il peso, **a parole e in pallini** («Peso 4 su 5 · Alto», ●●●●○; i pallini sono solo decorativi);
- il testo, fra virgolette;
- **quanto pesa la risposta**: la relazione di adesso e i tre effetti, per esempio «Relazioni con Francia ora +35 (Amichevoli). Se accetti +16, se rifiuti −8, se non rispondi −4; una trattativa ancora aperta vale 0.»;
- lo stato: «Senza risposta», «Accettato», «Rifiutato» o «In trattativa»;
- tre pulsanti: **Accetta**, **Rifiuta** e **Rispondi**.

Accanto ad «Avanza» compare un avviso quando ci sono messaggi senza risposta («Hai 3 messaggi senza risposta: se premi «Avanza» contano come ignorati.»). Il riquadro «Come funzionano i messaggi» ripete le regole e la tabella dei valori. Nella cronaca, ogni turno ha una voce **«Messaggi»** (che cosa è successo a ciascun messaggio, poi i messaggi nuovi) e, se le relazioni cambiano, la riga «🤝 Relazioni» con il motivo («proposta di accordo (peso 4): accettato»).

## Come si risponde

- **Accetta** e **Rifiuta** sono pulsanti a commutazione (`aria-pressed`): premere lo stesso pulsante una seconda volta toglie la risposta; premere l'altro la cambia. La risposta è solo **scritta**: non cambia nulla finché non premi «Avanza».
- **Rispondi** apre un colloquio nella scheda Diplomazia (vedi «I colloqui»). Dalla versione 37 il colloquio **si conclude da solo**: a ogni battuta chi ha scritto dice se accetta, rifiuta o se la cosa resta in trattativa, e la posta mostra subito lo stato («Accettato nel colloquio…», «Rifiutato nel colloquio…», «In trattativa…») con il pulsante corrispondente premuto.
- **Senza risposta** vale come **ignorato**: ha un costo, e l'avviso accanto ad «Avanza» lo dice.
- Se un messaggio ha sia una risposta data a mano sia un colloquio, **vale la risposta a mano**: l'esito del colloquio non la cambia. Premendo di nuovo lo stesso pulsante la scelta si toglie e il messaggio torna «in trattativa»; vale allora il prossimo esito del colloquio.
- Mentre il tempo avanza, e a partita finita, i pulsanti sono spenti.

## Quanto pesa una risposta

Per **ogni punto di peso** le relazioni con il mittente cambiano così:

| Tipo | Accettare | Rifiutare | Ignorare |
|---|---|---|---|
| Richiesta di colloquio | +2 | −1 | −1 |
| Proposta di accordo | +4 | −2 | −1 |
| Richiesta | +3 | −3 | −2 |
| Ultimatum | 0 | −5 | −5 |

L'effetto è **valore × peso**, e la relazione si ferma sempre a −100 e +100. Per esempio:

| Tipo | Risposta | Peso 1 | Peso 2 | Peso 3 | Peso 4 | Peso 5 |
|---|---|---|---|---|---|---|
| Richiesta di colloquio | accettare | +2 | +4 | +6 | +8 | +10 |
| | rifiutare o ignorare | −1 | −2 | −3 | −4 | −5 |
| Proposta di accordo | accettare | +4 | +8 | +12 | +16 | +20 |
| | rifiutare | −2 | −4 | −6 | −8 | −10 |
| | ignorare | −1 | −2 | −3 | −4 | −5 |
| Richiesta | accettare | +3 | +6 | +9 | +12 | +15 |
| | rifiutare | −3 | −6 | −9 | −12 | −15 |
| | ignorare | −2 | −4 | −6 | −8 | −10 |
| Ultimatum | accettare | 0 | 0 | 0 | 0 | 0 |
| | rifiutare o ignorare | −5 | −10 | −15 | −20 | −25 |

Accettare un ultimatum non migliora i rapporti (0): si cede e basta. Una proposta accettata o rifiutata in chat ha lo stesso effetto della risposta data con i pulsanti. Una trattativa ancora aperta vale zero nella tabella.

**Quando.** A ogni «Avanza», nello scenario con la mappa, le relazioni cambiano in quest'ordine: passa il tempo (ritorno lento), si applicano i cambi di mappa, **si applicano le risposte ai messaggi**, si applica quello che riferisce il motore, si applicano i costi dei territori. La cronaca scrive le righe «🤝 Relazioni» come sempre ([`RELAZIONI.md`](RELAZIONI.md)). I messaggi a cui hai risposto sono poi chiusi: il turno li regola tutti, con o senza risposta.

**Che cosa la pagina non fa.** Non esegue il contenuto del messaggio: se un messaggio chiede un territorio e lo accetti, la mappa non cambia da sola. Lo racconta e lo scrive sulla mappa solo il motore, con le regole di sempre dei cambi di mappa (solo gli ID che conosce, regola dei confini, al massimo 12 cambi).

## I colloqui

**Rispondi** apre la conversazione con il mittente e aggiunge il suo messaggio una volta. Se avevi già parlato con lui, la conversazione riprende da dove era rimasta e la nazione viene informata del messaggio nuovo con la battuta successiva. La nazione rilegge le battute precedenti, comprese quelle dei turni passati.

**Come finisce un colloquio (versione 37).** Finché il messaggio è da regolare (non deciso a mano e non chiuso da un «Avanza»), a ogni battuta il gioco mette davanti all'ultimo messaggio una **nota** che la nazione non deve citare: la sua lettera e la richiesta di chiudere la risposta con una riga a sé, **`ESITO: ACCETTATO`**, **`ESITO: RIFIUTATO`** o **`ESITO: IN TRATTATIVA`**. La nota non si vede e non resta nella storia. La riga si toglie dal testo mostrato in chat e da quello annotato per il motore; la storia conserva la risposta com'è arrivata, con la riga, così la nazione ricorda di avere concluso. La pagina la legge in modo tollerante: maiuscole o minuscole, grassetto, elenco, citazione, parentesi, punto finale, anche in fondo alla stessa riga se scritta in maiuscolo; «accettato con riserva» vale accettato e «non accettato» non si legge; «in corso», «aperto», «aperta», «in sospeso», «in discussione» e «da definire» valgono «in trattativa»; conta solo l'**ultima riga** e un valore lungo al massimo 60 caratteri. Poi:

- **accettato** o **rifiutato**: il messaggio è deciso come con il pulsante, con il segno «nel colloquio» (posta, cronaca, richiesta al motore, Consigliere, quaderno), e in chat compare una nota del gioco («Esito del colloquio: il messaggio di Pakistan è accettato…»). L'effetto sulle relazioni si applica **una volta**, all'«Avanza», con la tabella di sempre.
- **un esito diverso più tardi** sostituisce il precedente; **lo stesso esito** ripetuto non scrive niente di nuovo.
- **in trattativa** ritira l'esito del colloquio (nota: «Il colloquio torna in trattativa…») e non tocca una scelta fatta a mano.
- **nessuna riga valida**: le cose restano come stavano e la riga sotto le note lo dice («Pakistan non ha detto come stanno le cose.» o «… non ha ripetuto l'esito nell'ultima risposta: resta quello di prima.»).
- **le scelte a mano vincono sempre**: se hai premuto «Accetta» o «Rifiuta» il colloquio non cambia il messaggio, e una nota in chat lo spiega. Se la nazione conclude in modo diverso dalla tua scelta, la nota dice «Il colloquio si è concluso con «accettato», ma il messaggio di Pakistan resta come l'hai deciso tu: rifiutato.»; se conclude come hai deciso tu (dalla versione 38), la nota non dice «ma»: «Il colloquio si è concluso con «accettato», come hai deciso tu: il messaggio di Pakistan resta accettato.», e se quella stessa nota è già in chat non si scrive di nuovo.
- un colloquio **scritto a mano** (senza un messaggio di mezzo) non porta la nota e non decide niente; se la nazione scrive lo stesso una riga d'esito, la pagina la toglie e la ignora.
- all'«Avanza» i messaggi si chiudono e il legame fra i colloqui e i messaggi cade, per quello aperto e per quelli messi da parte; le battute restano.

**La cronologia di ogni interlocutore (versione 37; un colloquio per Stato dalla 38).** **Cambia** mette da parte il colloquio sotto il nome dell'interlocutore, e l'elenco **«Colloqui precedenti (N)»** mostra, per ognuno, il nome, la data dell'ultimo scambio e l'ultima battuta. Un colloquio si riprende con **Riprendi**, riscrivendo lo stesso nome (il pulsante diventa «Riprendi colloquio») o con «Rispondi» nella posta; la nazione rilegge tutto ciò che vi siete detti e in chat compare una nota del gioco («Colloquio ripreso…»). Due nomi sono lo stesso interlocutore se sono le stesse parole, senza badare a maiuscole, accenti, spazi e punteggiatura, **o se indicano lo stesso Stato** (dalla versione 38): il suo codice, il suo nome esatto o parole che nominano **un solo** Stato (lo stesso criterio del quaderno). «Austria», «AUT» e «Cancelliere austriaco» sono un solo colloquio, con una sola cronologia: riscriverne uno qualunque, o rispondere a un messaggio dell'Austria, lo riprende, e l'elenco e la chat lo chiamano come era stato aperto la prima volta. Un nome che non indica uno Stato solo («il Cancelliere tedesco», che nomina due Stati, o «Adenauer») resta un colloquio suo, sotto le parole scritte. Il riconoscimento degli Stati vale anche nelle partite libere, dove il quaderno invece tiene separati i nomi. «Rispondi» con il colloquio aperto già con lo stesso mittente lo continua, senza ripetere la lettera; con un altro mittente mette da parte quello aperto. **Elimina** ha due pressioni: la prima chiede «Premi ancora» e si spegne da sola dopo 6 secondi; non cancella il quaderno della nazione. **Limiti**: **10 colloqui** (se ne va quello rimasto da più tempo da parte); per ognuno si tengono il primo messaggio, una nota «(parte precedente della conversazione omessa)» e gli **ultimi 18 messaggi**, **30 bolle**, messaggi accorciati a **1.500 caratteri** (il primo, che porta il contesto, a **12.000**). Il colloquio aperto non si taglia mentre si parla: i limiti valgono quando lo si mette da parte, lo si salva o lo si carica. Un colloquio in cui la nazione non ha mai risposto non si mette da parte, e una battuta rimasta senza risposta in fondo si scarta.

**Che cosa conta per il turno.** Ogni scambio riuscito (che cosa dice il giocatore, che cosa risponde l'altra parte) è **annotato per il motore** e consegnato con il prossimo «Avanza», poi cancellato. Si tengono al massimo **12 scambi** (cadono i più vecchi); al motore ne arrivano **5, i più recenti**, con al massimo 200 caratteri del giocatore e 240 della risposta. Questo vale per **qualsiasi colloquio**, anche quello avviato scrivendo a mano con chi parlare, e anche nelle partite libere (dove la richiesta non nomina il campo `relazioni`). Quello che si dice è trattato come parole, non come fatti compiuti: la richiesta al motore lo dice, e un'intesa vale solo se la narrazione la realizza. Nella richiesta le risposte ai messaggi e i colloqui stanno **subito dopo gli ordini del giocatore** e l'ultima frase li nomina (dalla versione 34: in una prova con lettori esterni un modello piccolo non ne teneva conto quando le risposte stavano in cima alla richiesta).

**Aspettare e non sovrapporsi.** Se una risposta del colloquio è ancora in arrivo, «Avanza» non parte e spiega di aspettare («Aspetta la risposta nel colloquio diplomatico, poi premi «Avanza»: il colloquio conta per questo periodo.»); in quel momento anche «Rispondi» è spento. Mentre il tempo avanza, l'invio nel colloquio è spento. Se il turno fallisce, **risposte e colloqui restano** per il tentativo dopo.

**La nazione ricorda (versione 36).** Ogni scambio entra anche nel **quaderno** della nazione con cui si parla (la voce «colloquio»: che cosa ha detto il giocatore, che cosa ha risposto lei) e resta lì anche dopo che il motore l'ha letto, a differenza dell'annotazione per il turno, che si cancella. Il primo messaggio di un colloquio porta alla nazione il suo quaderno («Ciò che ricordi…») e, se è passato del tempo dall'ultimo messaggio che portava il contesto, il primo messaggio dopo un «Avanza» comincia con una nota del gioco che le dice come va il mondo e che cosa ricorda. Vedi [`MEMORIA.md`](MEMORIA.md).

## Che cosa sa il motore

La richiesta del turno, nello scenario con la mappa, contiene:

- le **regole per scrivere i messaggi** (circa 810 caratteri): da 0 a 3 nazioni diverse fra loro, mai il giocatore; il formato con i quattro tipi e il peso intero da 1 a 5; che cosa vuol dire ogni tipo e ogni peso (4 e 5 solo per svolte gravi); che il messaggio deve seguire i fatti e le relazioni; che il motore **non decide la risposta del giocatore**; che «messaggi» è vuoto se nessuno scrive;
- i **messaggi del periodo precedente e come ha risposto il giocatore** (ACCETTATO, RIFIUTATO, IGNORATO (SENZA RISPOSTA) o IN TRATTATIVA (COLLOQUIO)), con il codice, il tipo, il peso e il testo. Si dice al motore che **l'effetto sulle relazioni lo applica già il gioco** (non va ripetuto in `relazioni`) e che deve invece raccontare le conseguenze di ciò che il giocatore ha accettato, rifiutato o lasciato cadere;
- i **colloqui avuti** nel periodo (vedi sopra);
- fra le relazioni mostrate al motore, anche gli Stati che hanno scritto;
- dalla versione 36, **il quaderno delle nazioni**: i messaggi chiusi restano nel quaderno di chi li ha scritti («il giocatore ha accettato…») anche dopo che escono da questa parte sulle risposte del periodo precedente ([`MEMORIA.md`](MEMORIA.md)).

Il consigliere sa quali messaggi il giocatore ha davanti e che cosa ha già deciso. Il motore **non è obbligato** a scrivere messaggi né a rispettare un peso: è la pagina a decidere che cosa vale (tipo, mittente, testo, peso).

**Dimensione.** Al primo turno con l'Italia la richiesta è di circa 11.800 caratteri (le regole dei messaggi sono 810; dalla versione 35 i contatti fra le altre nazioni ne aggiungono 866; dalla versione 36 le regole del quaderno ne aggiungono 631). Nel caso peggiore (tre messaggi di 360 caratteri con le risposte e cinque colloqui lunghi) arriva a circa 17.050, compresi tre ricordi del quaderno: la prova controlla che resti sotto 12.000 senza messaggi e sotto 17.500 nel caso peggiore (erano 11.500 e 15.000 fino alla versione 34, e 16.500 nel caso peggiore con i contatti).

## Salvataggio

Il formato resta quello della versione 3 (`schemaVersion` 3): i campi nuovi sono facoltativi. In `game` ci sono **`inbox`** (i messaggi ancora aperti: `id`, `from`, `type`, `weight`, `text`, `decision` e `talk`), **`talks`** (i colloqui che il motore non ha ancora letto), **`msgSeq`** (l'ultimo numero dato a un messaggio: m1, m2…) e, dentro `diplo`, **`intro`** e **`msgId`** (la conversazione aperta da un messaggio e il messaggio). Dalla versione 37 ci sono anche **`threads`** (i colloqui messi da parte, come elenco, il più recente in testa: `target`, `history`, `bubbles`, `seen` e, se servono, `intro`, `news`, `msgId`, `when`, `noVerdict`), gli stessi `news`, `when` e `noVerdict` dentro `diplo`, e **`auto: true`** nei messaggi di `inbox` decisi dal colloquio (la scelta a mano non ha il segno). Un salvataggio della versione 36 si carica e conserva il colloquio che contiene. Nella cronaca si salvano anche le voci «Messaggi». I salvataggi fatti prima della versione 33 non hanno i campi e si caricano con la posta e i colloqui vuoti.

Al caricamento ogni campo è controllato come se il file fosse ostile: un messaggio vale solo con un numero come «m12» che compare una volta, un mittente che è uno Stato della mappa (e non lo Stato scelto), un tipo che esiste, un peso **intero da 1 a 5**, un testo non vuoto; una risposta scritta male diventa «nessuna», un colloquio che non è vero/falso diventa «no»; si tengono al massimo 6 messaggi (i primi) e 12 colloqui (gli ultimi); il numero dell'ultimo messaggio non sta mai sotto il più alto presente e arriva al massimo a 1.000.000; il legame fra una conversazione e un messaggio che non c'è più (o che non è del suo interlocutore) cade. Dei colloqui messi da parte si tengono al massimo 10, uno per interlocutore (vale il primo del file) e nessuno con l'interlocutore del colloquio aperto; i nomi si ripuliscono e si accorciano a 60 caratteri, le storie si rimettono in fila (utente, nazione, utente… e si finisce con la nazione) e si accorciano, le bolle sono al massimo 30 e hanno un testo (le altre si scartano); un numero o un oggetto al posto di un nome, di una data o di un testo vale come vuoto. Le partite libere non hanno messaggi, anche se il documento ne porta.

## I contatti fra le altre nazioni

Dalla versione 35 il motore può raccontare anche **contatti diplomatici fra due altre nazioni**, senza il giocatore: una richiesta di colloquio, una proposta di accordo, una richiesta, un ultimatum, ognuno con un **peso** da 1 a 5 e un **esito già deciso** (accettato, rifiutato o ignorato). Nessuno risponde: l'esito lo sceglie il motore, secondo interessi, alleanze e relazioni, e il gioco applica da solo l'effetto sulla relazione della coppia.

> **In breve.** Sono finzione, come i messaggi, e l'effetto è una **regola del gioco** (la stessa tabella: valore × peso). Il giocatore non deve fare nulla: li legge nella cronaca, nella voce «📨 Contatti fra le altre nazioni», e ne vede l'effetto nelle righe «🤝 Relazioni» (il pannello «Relazioni» mostra solo i rapporti del giocatore). Esistono solo nello scenario con la mappa.

**Come arrivano.** La risposta del motore può avere il campo `contatti`: una lista di `{"da": "TCH", "a": "URSS", "tipo": "richiesta", "peso": 2, "esito": "accettato", "testo": "Praga chiede a Mosca forniture di macchinari e Mosca accetta di esaminarle."}`. La pagina controlla ogni voce:

- `da` e `a` devono essere **due Stati diversi** della mappa, che hanno ancora territori, e **nessuno dei due può essere lo Stato di chi gioca** (con lui si usano i messaggi). I codici si leggono anche in minuscolo o con spazi; per `da` si leggono anche le chiavi `mittente` e `nazione_a`, per `a` anche `verso`, `destinatario` e `nazione_b`;
- il **tipo** è uno dei quattro dei messaggi, con gli stessi sinonimi («proposta» e «patto» per accordo, «incontro» per colloquio, «minaccia» per ultimatum; anche la chiave `genere`);
- l'**esito** si legge da queste parole: accettato (anche «accettata», «accetta», «accolto», «accolta»), rifiutato («rifiutata», «rifiuta», «respinto», «respinta»), ignorato («ignorata», «ignora», «senza risposta»), con o senza maiuscole e anche seguite da altre parole («accettato con riserva»). «Non accettato» e ogni altra parola **non si leggono** e fanno scartare la voce (si leggono anche le chiavi `risposta` e `risultato`);
- il **testo** non deve essere vuoto: si tolgono `<` e `>`, gli a capo e i caratteri di controllo, si riducono gli spazi e ci si ferma a **300 caratteri** (anche le chiavi `descrizione` e `contenuto`);
- il **peso** è un intero da 1 a 5 con le stesse regole dei messaggi (un decimale si arrotonda, un valore fuori scala si tiene fra 1 e 5, quello che non si legge vale 2; anche la chiave `importanza`);
- **al massimo un contatto per coppia**, in qualunque verso (Francia → Regno Unito e Regno Unito → Francia sono la stessa coppia), e **al massimo 3 per turno**, anche se alcuni non cambiano nulla (un ultimatum accettato occupa un posto); si leggono al massimo 20 voci. Una voce non valida non occupa né la coppia né un posto fra i tre.

Le voci non valide **non fanno danni**: la cronaca scrive una sola riga «⚠️ Contatti scartati: N (…)» e il turno prosegue. Se `contatti` manca o non è una lista non succede nulla e non compare nessun errore.

**Che effetto hanno.** Per ogni punto di peso la relazione fra i due Stati cambia con la **stessa tabella dei messaggi** (sopra): valore × peso, sempre fra −100 e +100, uguale nei due sensi. Per esempio «Cecoslovacchia → Unione Sovietica: richiesta (peso 2), accettato» vale +3 × 2 = +6 (da +45 a +51). Un ultimatum accettato vale 0: la riga resta fra i contatti, ma la coppia non compare fra le righe «🤝 Relazioni». Il motivo scritto in quelle righe è «contatto: richiesta (peso 2): accettato». I contatti non toccano mai le relazioni del giocatore.

**Quando.** A ogni «Avanza» i contatti si applicano **dopo le risposte ai messaggi e prima di quello che riferisce il motore** (campo `relazioni`) e dei costi dei territori. Se una coppia ha più motivi nello stesso turno, la sua riga li elenca in quest'ordine: territori, messaggi, contatti, motore. Il gioco non controlla se il motore ripete l'effetto in `relazioni` (le regole gli dicono di non farlo): se lo facesse, i due effetti si sommerebbero.

**Che cosa si vede.** La cronaca ha una voce propria, «📨 Contatti fra le altre nazioni», con una riga per contatto («Cecoslovacchia → Unione Sovietica: richiesta (peso 2), accettato — «…»») e, se serve, la riga degli scartati; sta dopo la voce del turno (e dei cambi di mappa) e **prima delle righe «🤝 Relazioni»**. Ha un bordo a puntini (quello dei messaggi del giocatore è a trattini) e va a capo anche per una parola lunghissima. Non ci sono pulsanti: non c'è nulla da decidere.

**Che cosa sa il motore.** Con la mappa la richiesta ha le **regole dei contatti** (654 caratteri: da 0 a 3 contatti fra due Stati diversi che non siano il giocatore; il formato con i quattro tipi, il peso e l'esito; tipi e pesi come per i messaggi; l'esito lo decide il motore secondo interessi, alleanze e relazioni, perché non tutto va a buon fine, specie fra Stati ostili; l'effetto lo applica già il gioco e non va ripetuto in «relazioni»; al massimo un contatto per coppia; «contatti» vuoto se non ce ne sono) e il campo nel modello della risposta (212 caratteri): in tutto **866 caratteri in più**. Nelle partite libere non ci sono né le une né l'altro. Il motore **non è obbligato** a scrivere contatti. Al turno dopo, una coppia mossa di almeno 5 punti dalla partenza compare fra le «altre coppie cambiate» che la richiesta mostra già per le relazioni.

**Salvataggio.** Nessun campo nuovo: la voce dei contatti (tipo `c`) si salva con il resto della cronaca (al massimo 60 righe per voce, come le altre) e le relazioni cambiate sono già nel salvataggio. Al caricamento la voce è controllata come le altre (il testo resta testo, nessun codice si esegue); un salvataggio fatto prima della versione 35 si carica come sempre. Le partite libere non hanno contatti.

**Una lettura di controllo.** La richiesta definitiva è stata data una sola volta a un lettore esterno, il modello più piccolo, che non conosce il progetto (22 novembre 2026), perché rispondesse come il motore; la risposta è stata poi giocata nella pagina. Ha scritto un contatto valido (Cecoslovacchia → Unione Sovietica, richiesta di peso 2, accettato), senza il giocatore, senza ripeterlo in «relazioni» e senza voci scartate; la pagina lo ha applicato senza errori (+45 → +51). Nello stesso turno ha scritto uno scambio di armi fra Siria e Unione Sovietica solo fra le mosse delle altre nazioni e **non** come contatto: senza una voce in `contatti` la pagina non applica nessun effetto, e non collega le due liste. È **una lettura sola**: dice che il formato si capisce, non quanti contatti scriverà il modello vero, né se sceglierà bene gli esiti (qui l'unico è stato accettato) né quanto spesso sbaglierà.

## Limiti da conoscere

- **Finzione, non storia.** Chi scrive, che cosa chiede e con quale peso lo decide il modello linguistico, secondo la storia alternativa formata finora. La tabella degli effetti e i pesi sono **regole del gioco scelte dal prototipo**: sono nel codice (`MSG_TYPES`) e si possono cambiare, e le prove le controllano con una tabella scritta a mano (cambiandole, vanno cambiate insieme).
- **Non è stato provato con il motore vero.** Le prove usano risposte simulate: come il motore userà il campo `messaggi`, quanto sceglierà bene i pesi e quanto rispetterà il formato si vedrà giocando. Tre lettori esterni (modelli che non conoscono il progetto, 19-20 novembre) hanno letto la richiesta e risposto come il motore: hanno capito il formato dei messaggi, e per le risposte del giocatore si è corretto il testo nella versione 34 (vedi `CHANGELOG.md`); non sostituiscono una partita vera. La richiesta al motore è più lunga (circa 810 caratteri di regole in più, e fino a 4.300 nel caso peggiore).
- **L'esito di un colloquio lo decide il modello.** La pagina legge solo la riga «ESITO»: non controlla che la battuta e la riga dicano la stessa cosa. Le prove usano risposte simulate. Una lettura di controllo con il lettore esterno più piccolo (quattro risposte) ha dato ogni volta la riga giusta e la pagina l'ha letta come previsto: è un controllo, non una misura.
- **Un colloquio per Stato, non per persona.** «Austria», «AUT» e «Cancelliere austriaco» sono lo stesso colloquio (dalla versione 38), ma un nome che la pagina non lega a uno Stato solo («il Cancelliere tedesco», «il presidente francese», «Adenauer») ha una cronologia e un quaderno suoi: per riprendere il colloquio con uno Stato bisogna scrivere il suo nome, il suo codice o parole che ne nominano uno solo. Un salvataggio della versione 37 che teneva da parte due colloqui con lo stesso Stato (per esempio «FRA» e «Francia») ne tiene uno solo al caricamento, il più recente: l'altro si perde, il quaderno della nazione resta.
- **Una risposta che arriva dopo «Cambia»**, o non ancora arrivata quando si chiude la pagina, si perde; «Elimina» toglie il colloquio dall'elenco ma non il quaderno della nazione.
- **Solo il giocatore riceve messaggi.** Non c'è una posta fra le altre nazioni: i loro contatti (dalla versione 35) li racconta il motore nel campo `contatti`, già decisi, e il giocatore li legge soltanto nella cronaca (vedi sopra). Una frase che chiedeva al motore anche le coppie fra altre nazioni dentro `relazioni` è stata provata con lettori esterni (versione 34) e non è stata inclusa: smettevano di scrivere le relazioni del giocatore; per questo i contatti hanno un campo a parte.
- **Un messaggio per Stato e tre per turno.** Quello che non si risponde si chiude comunque all'«Avanza» successivo: non resta in attesa all'infinito.
- **Il contenuto non si esegue da solo** (vedi sopra) e le relazioni **non bloccano nulla**: la pagina non impedisce né permette azioni in base ai numeri.
- **Non esistono nell'Editor scenario né nelle partite libere** (nelle partite libere, per i colloqui, vale quanto detto sopra).
- Le copie di riferimento in `src/` e in `archive/` non hanno i messaggi.

## Come si cambia

- Le costanti sono nel blocco «Messages from the other nations» della pagina: `MSG_TYPES` (nome e valori di ogni tipo), `MSG_ALIASES`, `MSG_WEIGHTS` (nomi dei pesi), `MSG_DEFAULT_WEIGHT`, `MAX_NEW_MESSAGES`, `MAX_INBOX`, `MAX_MSG_LEN`, `MAX_MSG_READ`, `MAX_TALKS`, `MAX_TALKS_PROMPT`, `TALK_YOU_LEN`, `TALK_THEY_LEN`. Le funzioni principali: `receiveMessages` (controlla le voci del motore), `resolveMessages` (applica le risposte), `messagesContext`, `messagesRules`, `messagesSummary` e `talksContext` (che cosa si dice al motore e al consigliere), `recordTalk`, `cleanInboxSave` e `cleanTalksSave` (salvataggio), `renderMessages`, `decideMessage` e `replyToMessage` (il pannello).
- I colloqui che si concludono da soli e la cronologia stanno nel blocco «Threads» della pagina, dopo la posta: costanti `MAX_THREADS`, `THREAD_LAST`, `MAX_BUBBLES`, `THREAD_MSG_LEN`, `THREAD_FIRST_LEN`, `THREAD_INTRO_LEN` e `TALK_OPEN` (le parole di «in trattativa»); funzioni `splitOutcome` e `talkOutcomeOf` (leggono la riga d'esito), `talkNote` (la nota del gioco), `settleTalk` (che cosa fa un esito su un messaggio), `linkedMessage`, `threadKey`, `stashTalk`, `takeTalk`, `resumeThread`, `deleteThread`, `renderThreads`, `renderDiploOutcome`, `capHistory` e `settledHistory`, `threadsForSave`, `cleanTalkSave` e `cleanThreadsSave` (salvataggio).
- I contatti fra le altre nazioni sono nel blocco «contacts between two other nations», subito dopo quello dei messaggi: costanti `MAX_NEW_CONTACTS`, `MAX_CONTACT_READ`, `MAX_CONTACT_LEN`, `CONTACT_OUTCOMES` e `CONTACT_OUTCOME_TEXT` (le parole dell'esito e come si scrivono nella cronaca); funzioni `contactOutcomeOf` (legge l'esito), `applyContacts` (controlla le voci e applica l'effetto), `contactLines` (le righe della cronaca) e `contactsRules` (che cosa si dice al motore). L'effetto si prende da `MSG_TYPES`, la stessa tabella dei messaggi.
- Quando si cambia la tabella o il testo delle regole, `tests/browser/t19_messaggi.js` si ferma: ha la tabella e le frasi scritte a mano. Aggiornare le due cose insieme. Lo stesso vale per `tests/browser/t20_contatti.js`, che ha una sua tabella scritta a mano (uguale a quella dei messaggi, perché l'effetto è lo stesso) e le frasi dei contatti: cambiando `MSG_TYPES` si fermano tutte e due.

## Come si prova

- `tests/browser/t19_messaggi.js` (177 controlli, in un Chromium vero, con risposte simulate): la tabella, i tetti e i pesi; che cosa si accetta e che cosa si scarta fra i messaggi del motore (mittente, tipo, testo, peso, due per Stato, massimo 3, voci oltre le 20, non una lista); **tutte le 80 combinazioni** di tipo, risposta e peso più i colloqui, contro i valori attesi scritti nella prova e senza uscire da ±100; il percorso intero (arrivo, pannello con ogni testo e ogni nome dei pulsanti, accettare e rifiutare con mouse e tastiera, avviso, «Avanza», cronaca, richiesta al motore, dove stanno le risposte e che cosa dice l'ultima frase); i colloqui (apertura da un messaggio, ripresa con un altro nome dello stesso Stato, scambi annotati per il motore, limiti e lunghezze, attesa di una risposta in arrivo, turno che fallisce, pulsanti spenti durante il turno); la partita libera; salvataggio e caricamento (anche con documenti rovinati messi apposta); aspetto (contrasto nei due temi, pulsante premuto distinguibile, colori forzati, dimensione dei comandi, fine partita).
- **Difetti messi apposta.** Per vedere se la prova si accorge davvero dei guasti, 117 piccole rotture nel codice e nello stile della pagina (un limite spostato, un segno cambiato, un controllo tolto, un campo non salvato…) sono state provate una alla volta: alla prima passata quattro sono sfuggite perché il controllo era troppo largo; sono stati stretti e ora tutte sono notate.
- `tests/browser/t20_contatti.js` (71 controlli, in un Chromium vero, con risposte simulate): i tetti e le parole dell'esito; che cosa si accetta e che cosa si scarta fra i contatti del motore (Stati non validi o senza più territori, il giocatore da una parte o dall'altra, lo stesso Stato due volte, tipo, esito, testo, peso, due per la stessa coppia, massimo 3, voci oltre le 20, non una lista); **tutte le 60 combinazioni** di tipo, esito e peso contro i valori attesi scritti nella prova, senza uscire da ±100; un ultimatum accettato (zero: la riga c'è, il cambio no); la cronaca (voce propria prima delle relazioni, righe, avviso degli scartati); l'**ordine degli effetti** nel turno (contatto, poi «relazioni» del motore, poi territori), con valori scelti perché ogni altro ordine dia un risultato diverso; un messaggio al giocatore e un contatto nello stesso turno; salvataggio e caricamento (anche con voci rovinate messe apposta); la richiesta al motore (regole e campo, dove stanno, lunghezza, niente nelle partite libere); aspetto (contrasto nei due temi, bordo, nessuno scorrimento di lato a 360 px con una parola di 300 caratteri).
- **Difetti messi apposta nei contatti.** 67 piccole rotture nel codice, nel testo delle regole e nello stile della pagina sono state provate una alla volta contro `t20_contatti.js`: tutte e 67 sono notate. Alla prima passata 8 non si erano nemmeno applicate (il punto da cambiare compariva due volte nella pagina) e 5 interrompevano la prova invece di farla fallire: i punti da cambiare sono stati resi unici, la prova è stata resa più robusta e sono stati aggiunti 7 difetti.
- `tests/browser/t22_trattative.js` (289 controlli, in un Chromium vero, con risposte simulate): la riga d'esito letta in tutte le forme (una tabella di casi: maiuscole, grassetto, elenco, citazione, parentesi, nella stessa riga, valori non leggibili, più righe, a capo di Windows, valore troppo lungo); la nota del gioco (le parole, a ogni battuta, davanti all'ultimo messaggio, mai nella storia, assente nei colloqui scritti a mano e dopo l'«Avanza»); ogni passaggio fra accettato, rifiutato e in trattativa, con la stessa risposta ripetuta, la risposta senza riga, la riga non leggibile e le scelte a mano che vincono e si annullano, con la nota «come hai deciso tu» quando la nazione è d'accordo (senza «ma» e senza ripetersi); gli effetti all'«Avanza» (accordo accettato +12, richiesta rifiutata −6, colloquio ancora in trattativa 0, con i valori scritti nella prova) nella richiesta al motore, nel Consigliere, nel quaderno e nella cronaca; l'elenco dei colloqui (riprendere con «Riprendi», riscrivendo il nome o con «Rispondi»; lo stesso Stato scritto in modi diversi come un solo colloquio, e le eccezioni: due Stati o nessuno; i limiti di 10 colloqui, 18 messaggi, 30 bolle, 1.500 e 12.000 caratteri; una risposta che non arriva o che arriva dopo «Cambia»; «Elimina» con due pressioni e i 6 secondi); salvataggio e caricamento (anche con un salvataggio della versione 36, con colloqui doppi dello stesso Stato e con 31 documenti rovinati messi apposta); la partita libera; l'aspetto (360 px con parole lunghe, contrasto nei due temi, colori forzati, nomi dei tasti).
- **Difetti messi apposta nei colloqui.** 121 piccole rotture nel codice, nelle frasi e nello stile della pagina (una riga d'esito non letta, la nota che resta nella storia, un esito che vince su una scelta a mano, un limite spostato di una lettera, un campo non salvato, un nome che entra come codice, un colloquio perso quando se ne apre un altro…) sono state provate una alla volta contro `t22_trattative.js`: **120 notate**. Alla prima passata ne erano notate 90 su 116; le 26 sfuggite avevano quasi tutte la stessa causa: i salvataggi rovinati di prova avevano per il colloquio aperto lo stesso nome di quelli da parte, che la regola «nessun colloquio da parte con chi è già aperto» faceva sparire prima che li si potesse controllare; poi limiti provati in un punto solo e qualche dettaglio d'aspetto verificato in modo troppo largo. Ho riscritto i controlli, aggiunto 5 guasti e rifatto tutto. **Ne resta uno non notato, e non è un difetto**: l'identificativo del messaggio di un colloquio caricato non si controlla nella forma al primo passaggio, ma lo stesso legame viene verificato subito dopo contro i messaggi veri (che hanno solo identificativi di quella forma), quindi il risultato non cambia. **Per la versione 38 altri 27 guasti** (la nota «come hai deciso tu» e le sue ripetizioni, il riconoscimento dello Stato da codice, nome e parole, e la chiave usata per riprendere, mettere da parte, rispondere e caricare): **26 notati**. Alla prima passata ne erano notati 22: uno interrompeva la prova invece di farla fallire (ora fallisce in modo pulito), tre erano sfuggiti perché i controlli erano troppo larghi (parole che nominano solo lo Stato del giocatore, il nome esatto di uno Stato, più nomi dello stesso Stato in un salvataggio con molti colloqui) e sono stati stretti. **L'ultimo non è un difetto**: «Rispondi» ricava la chiave dal nome esatto dello Stato che ha scritto, che dà la stessa chiave in entrambi i modi. Scrivere la prova ha fatto trovare nella pagina cinque difetti, subito corretti: «Elimina» lasciava due pulsanti «Premi ancora» accesi; le bolle dei colloqui messi da parte non si accorciavano; in un salvataggio rovinato un numero o un oggetto al posto di una data o di un nome dava «[object Object]»; le bolle senza testo di un salvataggio rovinato si disegnavano vuote; il colloquio aperto di una partita appena iniziata non aveva tutti i campi.
- `tests/lint.test.js` controlla che questa guida sia nell'indice dei documenti.
