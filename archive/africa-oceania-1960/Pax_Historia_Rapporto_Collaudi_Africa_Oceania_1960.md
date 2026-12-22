# Pax Historia v41 — espansione privata Africa/Oceania
**Data:** 22 dicembre 2026 · **Scenario:** 31 dicembre 1960

## Base, isolamento e consegna

- Main remoto verificato in lettura: `2b6d985bb88f3b3e1bf7608503cfa9a26adf3296`, v41. Snapshot locale ricostruito: `aad418a`, tree `095cff5c106ac14c1e334035158589942ceda8ac`.
- Audit storico locale `fa96093`; verifica della copia con ritocco Oman–Israele e aggiornamento prove browser `d3a6038e5b31c0b8bb74915ba2fa84f0c9263492`. Questa è la base incrementale, non un nuovo main.
- Ramo locale dedicato `expansion/africa-oceania-1960`. Primo lotto Africa: `ea0b0945b2f56d5f59c08ccff8154e2bbfa71386` (57 unità); secondo lotto Oceania e supplementi insulari africani: `55a5b1464d186115f4a5442ed8d7d9882d0ea69f`.
- Nessun push, merge, pubblicazione o intervento su altri rami, Claudio, Economia 1862 o Living Atlas. Nessun salvataggio originale letto o modificato. La build salva nel proprio namespace locale e nel proprio documento DB: `pax-historia-expansion-1960:` e `save/expansion-africa-oceania-1960`. Gli export/import sono copie controllate dall'utente; non importare un originale per sovrascriverlo.
- Entrambe le patch sono state applicate realmente in directory temporanee create con git archive delle rispettive basi. L'HTML risultante è identico byte per byte alla build consegnata (SHA-256 `113fdb009f169724de94ad1c621d030811b2fc0a28f193b08bc158a0aa455b30`). Le patch producono warning di whitespace dovuti a campi finali vuoti dei TSV (tabulazioni strutturali); non usare `git apply --whitespace=fix` sui TSV. Nessun errore di applicazione.
- L'HTML è autonomo/offline, apre la stessa interfaccia v41 e include le due nuove aree; modalità AI manuale o integrazione esistente. Avvio effettivo in browser non attestato per la mancanza dell'eseguibile.

## Conteggi

| | Base | Africa aggiunta | Oceania aggiunta | Totale |
|---|---:|---:|---:|---:|
| Unità politico-territoriali | 83 | 59 | 32 | 174 |
| Province di gioco | 1.020 | 59 | 32 | 1.111 |
| Nuove unità selezionabili per giocare | — | 55 | 26 | 81 nuove |
| Nuovi attori sovrani in rotazione | — | 26 | 2 | 28 nuovi |
| Nuovi status generali documentati | — | 31 | 10 | 41 su 91 |
| Capitali/sedi verificate | 81 | 1 | 2 | 84 |
| Capitali/sedi aperte | 2 | 58 | 30 | 90 |
| Etichette politico-militari verificate (non tutte alleanze) | 82 | 6 | 10 | 98 |
| Etichette aperte | 1 | 53 | 22 | 76 |
| Alleanze formali documentate | 31 | 0 | 2 | 33 |
| Record popolazione | 77 | 46 | 19 | 142 |
| Nuove cifre al giorno esatto verificate | — | 0 | 1 | 1 nuova |
| Nuove cifre documentate ma non verificate al 31/12 | — | 46 | 18 | 64 nuove |
| Nuove unità senza valore numerico importato | — | 13 | 13 | 26 nuove |
| Nuove unità con soli marcatori convenzionali | — | 8 | 23 | 31 nuove |

Le unità dipendenti selezionabili consentono la simulazione dell'amministrazione locale; non sono riconosciute come Stati sovrani, non entrano nella rotazione indipendente. Le sezioni egiziana e siriana RAU sono unità convenzionali della stessa sovranità; il gruppo di relazione ludico è esplicito, non un'alleanza. Le province aggiunte sono una per unità, non una ricostruzione delle suddivisioni interne. Mantengo l'intera base auditata originale (hash dei 83 record e 77 record demografici testati).

### Integrazione e convenzioni

- Geometria internazionale storica CShapes 2.0, riferimento per ogni feature/periodo, con eccezioni PAP/NGU (geometria 1920–1949, continuità legale documentata dal Papua and New Guinea Act 1949); marcatori delle isole minori non sono confini.
- Mappa, ricerca, elenco, schede, legenda, coordinate e passaggi tra vecchi e nuovi territori. Bottoni AF/OC. Grafo di adiacenza simmetrico e raggiungibilità; collegamenti insulari sono passaggi marittimi di gioco, non confini terrestri.
- Relazioni iniziali: stessa base per le coppie preesistenti; legami amministrativi espliciti +60 come convenzione ludica e nessuno Stato USA/CHL inventato (madrepatrie esterne alla mappa). ANZUS e SEATO documentati, non inferiti dal colore. Modifica dei turni, controllo, cessione, e contesto AI con distinzione proprietà convenzionale/sovranità.
- Economia, stabilità e infrastrutture usano i parametri astratti già previsti (50 iniziale per l'economia e altri punteggi), non dati storici inventati. Non è stato aggiunto Economia 1862, né un modello economico storico disaggregato.
- Le stime ONU ECA B.9 (metà 1960) e DYB 1964 tab. 4 (metà 1960) dichiarano data/perimetro. I censimenti US del 1 aprile 1960 restano distinti dal giorno dello scenario. NZ al 31/12 documentata. Candidati incompatibili o discordanti non importati, elencati con fonte nel registro.

## Collaudi effettivi

| Esecuzione | Esito |
|---|---|
| `npm run test:data`, snapshot del lotto Africa `ea0b094` | 98/98 |
| `npm run test:data`, build finale `55a5b14` | 103/103, 0 falliti, 0 saltati |
| `npm run dati:controlla` | entrambe le copie JSON identiche |
| `npm run censimento:controlla` | tabelle di inventario coerenti |
| Cinque nuovi test Node/VM | inclusi nei 103: hash dei record precedenti, 91 unità/1.111 province, geometrie valide e in estensione, grafo raggiungibile, status/fonti, date e perimetri della popolazione, regole territoriali/rotazione/relazioni, contesto e parametri simulati |
| Prova funzionale VM | selezione logica GHA, esclusione dei dipendenti e Singapore dalla rotazione, legame amministrativo GBR–BCM e FRA–NHB, relazione AUS–NZL, RAU, occupazione Togo da Ghana, restituzione, cessione non confinante rifiutata, cessione confinante, contesto Mali/Figi, economia iniziale 50. Funzioni autentiche estratte dall'HTML, DOM/effetti di rendering non eseguiti. |
| Ispezione cartografica statica | resa raster dei poligoni; controllo bounds e raster overlap a 1px/unità, non rendering browser. WNG/IDN, MAR/ESP, AUS/IDN: zero pixel di sovrapposizione nel campione. Papua/NGU 68 px; WNG/PAP 95, WNG/NGU 60; Sahara/MAR 105. BCM/NGA 190 e BCM/CMR 224 su BCM 4089 px: confine puntuale da riesaminare. Basutoland è sovrapposta come enclave; viene disegnata sopra ZAF e hit test sceglie la geometria più piccola. Non dichiarato controllo topologico perfetto. |
| Test browser Playwright, suite intera | 24 suite tentate, 0 controlli eseguiti, 24 non completate (Chromium assente). Suite finale dedicata t26 avviata nuovamente ed è bloccata al lancio. |
| Installazione Playwright Chromium | tentata; download non riuscito (log incluso). `/usr/bin/chromium` rimanda a eseguibile mancante. |
| Partita effettiva nella UI, rendering, ricerca al clic, layout e salvataggio | **non collaudati nel browser**. Suite t26 predisposta con apertura Ghana, Camerun britannico, Australia, turno mock del motore e salvataggio separato; non eseguita fino alle asserzioni. Nessuna partita contro un modello AI reale. |
| Applicazione patch | entrambe applicate e HTML identico alla build in copie isolate |

La suite browser contiene adattamenti delle aspettative numeriche e del percorso di salvataggio; non potendo eseguirla non posso garantire che tutti i test siano aggiornati o verdi. Il tetto di lunghezza del prompt di t25 non è stato rilassato: con la lista allargata va misurato nel browser; è possibile che il limite precedente venga superato. Test su Windows/Waterfox di Alessio restano da fare.

## Lacune e decisione

La build rappresenta gli Stati e le principali unità amministrate, fiduciari e dipendenze nell'area, con molti arcipelaghi come marcatori. Non costituisce copertura giuridico/cartografica completa: dettagli di Ceuta/Ifni, confini interni, isole minori, controllo reale in Congo (Katanga, Kasai) e Algeria, Mandato SW Africa, Walvis Bay, Eritrea federata, sedi di governo e valori discordanti da approfondire. Non usare dati provvisori per calcolare un totale mondiale: le statistiche delle madri patrie potrebbero includere parte dei territori, e i perimetri originali non sono stati rielaborati. Registro per ogni unità nel Markdown dedicato, manifest TSV e fonti nel codice. 88 nuove sedi e 75 nuove etichette politico-militari restano aperte; 50 nuovi status generali o dettagli giuridici non verificati.

**Licenza:** la geometria CShapes deriva da dati CC BY-NC-SA 4.0, separati dal codice MIT. La build è una copia sperimentale privata non commerciale; non può essere pubblicata come interamente MIT. Prima di un rilascio, sostituire la geometria con una fonte a licenza compatibile o chiarire i diritti. Attribuzione e tracciabilità nel sorgente. Nessuna pubblicazione effettuata.

## Riproduzione

Aprire l'HTML direttamente nel browser. Su macchina dotata di Chromium: `npm ci` se è disponibile un lockfile o `npm install`, `npx playwright install chromium`, quindi `npm run test:data`, `node tests/browser/t26_expansion.js`, `npm run test:browser`. Il generatore `scripts/espandi-1960.py --base-dir /percorso/copia-auditata --lotto entrambi` rigenera HTML e JSON dalla copia auditata esatta; seguono `npm run dati:incorpora` e `npm run censimento`. La patch incrementale richiede la base d3a6038; quella cumulativa parte dalla base v41 verificata. Applicare soltanto a una copia dedicata, senza promuovere a main.
