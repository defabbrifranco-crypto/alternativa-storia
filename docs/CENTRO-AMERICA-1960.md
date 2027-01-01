# Centro America e Caraibi, 31 dicembre 1960

Aggiunti allo scenario fisso dopo il Sud America (lavoro del 30–31 dicembre 2026): **9 Stati indipendenti e 10 territori**, in tutto **148 unità**. Il gioco ha ora 207 Stati e territori e 1.557 province. Sulla mappa ci si arriva con il pulsante **CA**.

Messico, Stati Uniti, Canada e Bermuda sono stati aggiunti dopo: vedi [`NORD-AMERICA-1960.md`](NORD-AMERICA-1960.md).

## Che cosa c'è

| Stato o territorio | Unità | Divisione al 31 dicembre 1960 |
|---|---|---|
| Guatemala | 22 | dipartimenti |
| Honduras | 18 | dipartimenti |
| El Salvador | 14 | dipartimenti |
| Nicaragua | 16 | dipartimenti |
| Costa Rica | 7 | province |
| Panama | 10 | 9 province e la comarca di San Blas |
| Cuba | 6 | le sei province di prima del 1976 |
| Haiti | 6 | i 5 dipartimenti di allora e l'Altopiano Centrale come zona a sé |
| Repubblica Dominicana | 25 | 24 province e il Distretto Nazionale, con i nomi di allora |
| Federazione delle Indie Occidentali | 12 | i 10 membri, più le Cayman e Turks e Caicos |
| Antille Olandesi | 4 | i territori insulari (Aruba, Curaçao, Bonaire, Isole Sopravento) |
| Honduras britannico, Zona del Canale di Panama, Bahamas, Isole Vergini britanniche, Guadalupa, Martinica, Porto Rico, Isole Vergini statunitensi | 1 ciascuno | territori indivisi |

Ogni unità ha nella scheda il livello, la fonte della divisione e una nota. Le fonti per Stato sono scritte in [`src/data/centroamerica-plan-1960.json`](../src/data/centroamerica-plan-1960.json).

Capitale, status, alleanza e popolazione hanno una fonte registrata in `src/data/states_1960.json` e `src/data/population_1960.json`. Le popolazioni sono stime retrospettive ONU (WPP 2024) al 31 dicembre 1960, con un'eccezione: per la **Zona del Canale** il numero è il censimento statunitense del 1° aprile 1960 (42.122), segnato come non verificato alla data dello scenario.

## Che cosa è approssimato o da verificare

- **I confini interni sono quelli di oggi**, usati come appoggio per le divisioni del 1960. Le differenze di dettaglio non sono state controllate.
- **Cuba**: le sei province sono ricostruite unendo quelle di oggi; dove la riforma del 1976 ha spostato dei comuni i limiti sono approssimati.
- **Panama**: l'odierna comarca Ngäbe-Buglé è ridivisa tra Bocas del Toro, Chiriquí e Veraguas secondo i distretti di oggi.
- **Zona del Canale**: è una fascia ricostruita di cinque miglia per lato, senza le città di Panama e Colón. Non è un confine rilevato.
- **Haiti**: l'odierno dipartimento del Centro stava allora dentro tre dipartimenti; senza un confine affidabile è disegnato come zona a sé.
- **Nicaragua**: la comarca del Cabo Gracias a Dios è unita allo Zelaya.
- **Panama, popolazione**: la stima ONU può comprendere la Zona del Canale, che nel gioco ha anche un numero suo.
- **Capoluoghi delle province**: sono proposte, segnate «da verificare».
- **Popolazione delle province**: non c'è; il totale nazionale non va attribuito a una provincia.
- Il confine tra Honduras e Nicaragua segue il fiume Coco, come deciso dalla Corte internazionale di giustizia il 18 novembre 1960.
- I collegamenti per mare tra le isole, e con il Venezuela, sono passaggi di gioco.
- Economia, stabilità, esercito e prestigio di partenza sono parametri di gioco, non statistiche.

## Effetti sul gioco

- Guatemala, Honduras, El Salvador, Nicaragua, Costa Rica, Panama, Haiti e Repubblica Dominicana hanno l'etichetta «Trattato di Rio (TIAR)», contata nel blocco occidentale come per il Sud America.
- **Cuba** ha l'etichetta «Crisi con gli Stati Uniti e avvicinamento all’URSS» ed è tra gli «Altri orientamenti»: nel gioco non parte vicina ai Paesi della NATO. È una scelta di gioco che descrive la situazione di fine 1960, non un trattato: la rottura delle relazioni con Washington è del 3 gennaio 1961 e l'esclusione dall'Organizzazione degli Stati Americani del 1962.
- Zona del Canale e Isole Vergini britanniche non si possono scegliere come nazione giocabile.
- Nella richiesta al modello le province compaiono solo quando la scena le riguarda. Alcuni nomi che sono anche parole italiane, cognomi o luoghi di altri Paesi (Oriente, Santiago, Trujillo, Cortés, La Paz…) non bastano da soli a richiamare la provincia.
- Su uno schermo stretto la vista del pulsante **CA** si rimpicciolisce un poco, per stare sopra i pulsanti.
- I salvataggi non cambiano formato.

## Geometria e licenze

- **Natural Earth 1:10m**, unità di primo livello, <https://github.com/nvkelso/natural-earth-vector>: dominio pubblico.
- **geoBoundaries** (gbOpen), <https://www.geoboundaries.org>: Panama ADM2 (fonte Smithsonian Tropical Research Institute), licenza **CC BY 4.0**, usata solo per dividere la comarca Ngäbe-Buglé. Administrative boundaries courtesy of geoBoundaries.org.

Modifiche: proiezione equirettangolare (la stessa delle altre aggiunte), unità raggruppate, semplificazione (circa 3 km) con mapshaper, isole sotto i 35 km² circa non disegnate, fascia della Zona del Canale costruita attorno al tracciato, marcatori per le isole minime (Montserrat, Isole Sopravento, Isole Vergini britanniche).

## Come si rigenera

1. Le forme: `python3 -I scripts/centroamerica-geometria-1960.py --ne … --pan … --mapshaper …` (le sorgenti non sono nel repository; vedi l'intestazione dello script).
2. La pagina: `python3 -I scripts/integra-centroamerica-1960.py`. **Attenzione:** riscrive la pagina partendo da quella del commit di base (opzione `--base`), quindi cancellerebbe le modifiche fatte alla pagina dopo. È uno strumento per questo inserimento, non va rilanciato su una pagina modificata senza aggiornare la base.
