# Nord America, 31 dicembre 1960

Aggiunto allo scenario fisso dopo il Centro America e i Caraibi (lavoro tra il 31 dicembre 2026 e il 2 gennaio 2027): **Stati Uniti, Canada, Messico, Bermuda, Saint-Pierre e Miquelon** e la **Groenlandia** come unità della Danimarca, in tutto **98 unità** (97 nuove: le Hawaii c'erano già). Il gioco ha ora 211 Stati e territori e 1.654 province. Sulla mappa ci si arriva con il pulsante **NA**.

## Che cosa c'è

| Stato o territorio | Unità | Divisione al 31 dicembre 1960 |
|---|---|---|
| Stati Uniti | 51 | i 50 Stati (Alaska e Hawaii dal 1959) e il Distretto di Columbia |
| Canada | 12 | 10 province e 2 territori: i Territori del Nord-Ovest (con l'odierno Nunavut) e lo Yukon |
| Messico | 32 | 29 Stati, i territori di Bassa California del Sud e Quintana Roo, il Distretto Federale |
| Bermuda | 1 | colonia britannica |
| Saint-Pierre e Miquelon | 1 | territorio d'oltremare francese |
| Danimarca: Groenlandia | 1 | contea (amt) dal 1953 |

Ogni unità ha nella scheda il livello, la fonte della divisione e una nota. Le fonti per Stato sono scritte in [`src/data/nordamerica-plan-1960.json`](../src/data/nordamerica-plan-1960.json).

Capitale, status, alleanza e popolazione dei cinque Stati hanno una fonte registrata in `src/data/states_1960.json` e `src/data/population_1960.json`. Le popolazioni sono stime retrospettive ONU (WPP 2024) al 31 dicembre 1960.

## Che cosa è approssimato o da verificare

- **I confini interni sono quelli di oggi**, usati come appoggio per le divisioni del 1960. Le differenze di dettaglio non sono state controllate.
- **Laghi**: sono tolti dal disegno solo quelli più grandi di 10.000 km² (i Grandi Laghi, il Winnipeg, il Grande Lago degli Orsi e il Grande Lago degli Schiavi); gli altri sono disegnati come terra.
- **Isole piccole**: non sono disegnate quelle sotto i 25–35 km² circa negli Stati Uniti e in Messico e sotto i 50–100 km² circa in Canada, Alaska e Groenlandia, dove le coste sono anche semplificate di più.
- **Bermuda, Saint-Pierre e Miquelon**: sono marcatori convenzionali, non confini.
- **Campeche** risulta confinante con l'Honduras britannico per pochi chilometri, come nella fonte delle forme.
- **Popolazione**: quella della Danimarca nel gioco non comprende la Groenlandia (circa 33.000 abitanti a fine 1960, stima ONU).
- **Capoluoghi**: sono proposte, segnate «da verificare».
- **Popolazione delle province**: non c'è; il totale nazionale non va attribuito a una provincia.
- I collegamenti per mare (Hawaii–California, Florida–Bahamas e Cuba, Quintana Roo–Cuba, Bermuda–Carolina del Nord, Saint-Pierre–Terranova, Groenlandia–Canada e Islanda, Alaska–Siberia) sono passaggi di gioco.
- Economia, stabilità, esercito e prestigio di partenza sono parametri di gioco, non statistiche.

## Effetti sul gioco

- Stati Uniti e Canada hanno l'etichetta «NATO», il Messico «Trattato di Rio (TIAR)»: tutti contano nel blocco occidentale. Gli Stati Uniti sono anche in SEATO, ANZUS e nel Trattato di Rio; l'etichetta principale è la NATO.
- **Bermuda** è amministrata dal Regno Unito e si può scegliere come nazione, ma non si muove da sola. Saint-Pierre e Miquelon non si possono scegliere.
- Le **Hawaii** non sono più una voce a sé: sono uno Stato degli Stati Uniti, con lo stesso identificativo di provincia (`HAW_MAIN`). Nei salvataggi di prima il passaggio delle Hawaii a un altro Stato resta valido; un proprietario «Hawaii» viene ignorato.
- La mappa è più larga a est (per la Groenlandia) e sale fino all'Artico; lo zoom massimo passa da 30× a 31×, così i dettagli restano grandi come prima.
- Chi guida gli Stati Uniti invia richieste al modello un po' più lunghe di ogni altra nazione (circa 14.300 caratteri al primo turno, il 3% in più del massimo precedente), perché le sue unità sono 51. I limiti delle prove sono stati alzati di poco.
- Nella richiesta al modello le province compaiono solo quando la scena le riguarda. Alcuni nomi che sono anche parole italiane, cognomi o luoghi di altri Paesi (Georgia, Virginia, Alberta, Guerrero, Sonora…) non bastano da soli a richiamare la provincia.
- La pagina ha circa 670 elementi grafici in più; la soglia della prova facoltativa di prestazioni sul numero di elementi (5.000) era già superata prima.

## Geometria e licenze

**Natural Earth 1:10m**, unità di primo livello (`ne_10m_admin_1_states_provinces`) e laghi (`ne_10m_lakes`), <https://github.com/nvkelso/natural-earth-vector>: dominio pubblico.

Modifiche: proiezione equirettangolare (la stessa delle altre aggiunte) con le longitudini negative spostate di 360°, unità raggruppate, grandi laghi tolti, semplificazione (circa 3–4 km, il doppio per Canada, Alaska e Groenlandia) con mapshaper, isole piccole non disegnate, marcatori per Bermuda e Saint-Pierre.

## Come si rigenera

1. Le forme: `python3 -I scripts/nordamerica-geometria-1960.py --ne … --laghi … --mapshaper …` (le sorgenti non sono nel repository; vedi l'intestazione dello script).
2. La pagina: `python3 -I scripts/integra-nordamerica-1960.py`. **Attenzione:** riscrive la pagina partendo da quella del commit di base (opzione `--base`), quindi cancellerebbe le modifiche fatte alla pagina dopo. È uno strumento per questo inserimento, non va rilanciato su una pagina modificata senza aggiornare la base.
