# Licenza, attribuzioni e dati di terzi

## Cosa copre la licenza

La licenza [MIT](LICENSE) copre **il codice del gioco e i testi scritti per il progetto** (pagine, script, prove, documenti). Il titolare indicato è il nome utente GitHub dell'autore.

**Eccezione importante:** i contorni di Africa e Oceania (e delle loro province) sono **CC BY-NC-SA 4.0**, solo per uso non commerciale: vedi le sezioni in fondo. I contorni del Sud America vengono da Natural Earth (dominio pubblico) e geoBoundaries (CC BY 3.0 IGO, con attribuzione); quelli del Centro America e dei Caraibi da Natural Earth e geoBoundaries (CC BY 4.0, con attribuzione); quelli del Nord America e della Groenlandia da Natural Earth (dominio pubblico).

La licenza **non cambia le condizioni dei dati di terzi** che il progetto contiene: i contorni degli Stati, gli elenchi delle unità regionali e i dati di popolazione. Qui sotto, per ciascuno, è scritto cosa si sa e cosa resta da verificare. I contorni sono scritti dentro i file `.html` di `src/` e `archive/`, accanto al codice. Una licenza separata per i dati è stata valutata in [`docs/LICENZA-DATI.md`](docs/LICENZA-DATI.md): il 3 novembre 2026 l'autore ha scelto di restare con la sola MIT.

## Confini della mappa

Come la mappa è costruita è spiegato in [`docs/CONFINI-MAPPA.md`](docs/CONFINI-MAPPA.md). Per le fonti (verifiche del 24 ottobre 2026):

- **Contorni degli Stati: Natural Earth, dati di pubblico dominio.** Il file dei confini fornito dall'autore (`custom.geo.json`, 258 elementi) ha la tabella di attributi del dataset Natural Earth «Admin 0 – Countries»: ogni elemento ha `featurecla: "Admin-0 country"` e i campi `sovereignt`, `adm0_a3`, `name_ciawf`, `woe_id` e molti altri di quel dataset, e non ha i campi che Highcharts usa nelle sue mappe (come `hc-key`). Natural Earth dichiara: «No permission is needed to use Natural Earth. Crediting the authors is unnecessary.»; la citazione suggerita è «Made with Natural Earth. Free vector and raster map data @ naturalearthdata.com.» ([condizioni d'uso](https://www.naturalearthdata.com/about/terms-of-use/), pagina letta il 24 ottobre 2026). I contorni della pagina attuale (`src/storia-alternativa-prototipo.html`) e della versione 23 sono una rielaborazione di quel file (semplificata e ricomposta). Anche le pagine più vecchie (`archive/` e la variante `map-overlay`) hanno la stessa base: le posizioni delle 83 etichette degli Stati coincidono con quelle della pagina attuale a meno di uno spostamento costante di 110 unità in orizzontale (81 su 83; fanno eccezione Germania Ovest e Germania Est, divise in modo diverso) e di piccole differenze di semplificazione. È un indizio forte, non una prova: di come quelle mappe furono costruite non resta una traccia scritta nel repository.
- **Non verificato:** da dove l'autore abbia scaricato il file. Il 24 ottobre 2026 ha detto di averlo ottenuto con Perplexity e di credere che il sito sia <https://code.highcharts.com/mapdata/>; gli attributi del file non lo confermano. La documentazione di Highcharts indica comunque Natural Earth come fonte della maggior parte delle sue mappe di livello Stato e regione ([documentazione](https://highcharts.com/docs/maps/map-collection), letta il 24 ottobre 2026). Il file non è stato confrontato con gli originali di Natural Earth (la rete dell'ambiente di lavoro non lo permette): l'indicazione si basa sulla tabella di attributi.
- **Regioni interne (pagina attuale e versione 23): celle approssimate, non confini storici.** Sono calcolate dal progetto a partire dai punti del file `unita_europa_asia_1960.csv` fornito dall'autore. Il file `LEGGIMI.md` che lo accompagnava dichiara che i punti derivano, caso per caso, da capoluogo o località omonima, centro storico o regionale, punto rappresentativo di un poligono amministrativo moderno di Natural Earth 1:10m o centro indicativo dello Stato (dichiarazione del file, non controllata).
- **Elenchi e note sulle unità del 1960** (nomi, livello di suddivisione, note storiche): vengono da file dell'autore (`unita_europa_asia_1960.csv`, `europa-1960-regioni.md`) e non sono verificati. Il `LEGGIMI.md` dice che per il quadro storico europeo è stato «consultato» il dataset *Europe (1900–2003)* della raccolta MPIDR Population History GIS Collection. La pagina da cui quel dataset si scarica ([MOSAIC](https://mosaic.ipums.org/historical-gis-datafiles), letta il 24 ottobre 2026) non indica una licenza e dice che i dati si possono usare liberamente per scopi scientifici non commerciali, purché ci si registri come utenti del progetto; la ridistribuzione non è trattata. Il repository **non contiene geometrie** di quel dataset, ma **non si può escludere** dai file che gli elenchi di unità ne dipendano in parte.
- **Linee tracciate a mano, senza fonte.** Il file di partenza ha la Germania e il Vietnam uniti: la loro divisione in due Stati, presente in tutte le pagine, è un'approssimazione fatta a mano. Nella pagina attuale le linee sono quelle del confine interno tedesco, dei confini fra Inghilterra, Scozia e Galles e della separazione fra Vietnam del Nord e del Sud (una retta all'altezza del 17° parallelo), scritte dall'assistente AI nello script di costruzione della mappa. Non sono confini rilevati.
- **OpenStreetMap:** il `LEGGIMI.md` cita OpenStreetMap come base della pagina Leaflet di quel pacchetto, che non fa parte di questo repository; la pagina del gioco non carica dati né tessere da OpenStreetMap. Non è noto con quali servizi siano stati trovati i punti «capoluogo o località omonima» (il `LEGGIMI.md` non lo dice).

**Da fare**, in ordine di importanza:

1. Chiarire con chi ha compilato i file dell'autore quanto dell'elenco delle unità venga dal dataset MPIDR e a quali condizioni. Finché non è chiarito il rischio è basso (nessuna geometria di quel dataset è nel repository) ma non escluso.
2. Facoltativo: citare Natural Earth nel `README.md`.
3. Rendere la mappa riproducibile: gli script di costruzione e i file di partenza non sono nel repository (vedi `docs/CONFINI-MAPPA.md`).

## Dati di popolazione

`src/data/population_1960.json` riporta, senza ricontrollarli (`verified: false`), i numeri di due file CSV forniti dall'autore. Le fonti dichiarate nel file sono:

- Maddison Project / Maddison Historical Statistics (come indicato nel primo CSV);
- Statistics and Data (serie diversa da Maddison, usata per Germania Ovest e Germania Est);
- ONU retrospettiva tramite JetPunk (fonte secondaria, da sostituire con le World Population Prospects dell'ONU);
- il secondo CSV non indica nessuna fonte.

Le condizioni d'uso dei file effettivamente usati **non sono accertate**. Per la versione 2023 del Maddison Project Database la pagina del database dichiara la licenza Creative Commons Attribuzione 4.0, ma non si sa quale versione abbia usato l'autore; per i dati dell'ONU la licenza dichiarata (CC BY 3.0 IGO) è scritta nella pubblicazione «Summary of Results», non nelle pagine dell'ONU che si sono potute leggere per i file di dati; per le altre due fonti non è stato letto nulla. Pagine lette (2 novembre 2026), dettagli e opzioni sono in [`docs/LICENZA-DATI.md`](docs/LICENZA-DATI.md). Vedi anche [`docs/data-notes-population-1960.md`](docs/data-notes-population-1960.md).

## Come citare il progetto

Vedi [`CITATION.cff`](CITATION.cff) (GitHub mostra il pulsante «Cite this repository»). Il file è ancora una bozza: mancano versione e data di rilascio.

## Espansione Africa/Oceania 1960
Geometria derivata da Schvitz, Girardin, Rüegger, Weidmann, Cederman e Gleditsch, *Mapping The International System, 1886–2019: The CShapes 2.0 Dataset*, Journal of Conflict Resolution, DOI 10.1177/00220027211013563, https://icr.ethz.ch/data/cshapes/ ; copia tecnica https://github.com/borderdrift-org/borderdrift/tree/main/data/imports/cshapes-2-0 . Geometria in `src/data/expansion-geometry-1960.json` e copia SVG incorporata: **CC BY-NC-SA 4.0**, https://creativecommons.org/licenses/by-nc-sa/4.0/ . Modifiche: proiezione equirettangolare, conversione in anelli SVG, selezione per data, marcatori convenzionali aggiunti. Non distribuire questa geometria come MIT, né commercialmente. Il codice preesistente mantiene la propria licenza.

## Province Africa/Oceania 1960

- Riferimenti vettoriali indipendenti in `src/data/province-references/`: Natural Earth, dominio pubblico, https://www.naturalearthdata.com/about/terms-of-use/ ; mirror BenPortner/geojson-atlas https://github.com/BenPortner/geojson-atlas (CC0), file e SHA nei metadati. I poligoni moderni costituiscono **solo appoggio geometrico** ai raggruppamenti storici.
- Sudafrica: afrith/historical-boundary-data, provinces-1910.geojson, CC0, https://github.com/afrith/historical-boundary-data ; semplificato, fonte primaria di alcuni tratti non accertata.
- La geometria composita del gioco, asset `province-geometry-private-1960.json` e copia in HTML, ritaglia e modifica i contorni ereditati CShapes: **CC BY-NC-SA 4.0**, https://creativecommons.org/licenses/by-nc-sa/4.0/ . I riferimenti indipendenti non vengono rietichettati; TTP usa contorni indipendenti Natural Earth. Il codice non cambia licenza. Non idonea a pubblicazione commerciale/MIT; per una distribuzione libera occorre sostituire i contorni CShapes e rivalidare la topologia.

## Sud America 1960

- **Natural Earth 1:10m**, unità di primo livello (`ne_10m_admin_1_states_provinces`), dominio pubblico, https://www.naturalearthdata.com/about/terms-of-use/ .
- **geoBoundaries** (gbOpen), https://www.geoboundaries.org : comuni del Cile (ADM2 e ADM3; fonti BCN e OCHA) e comune di Rio de Janeiro (Brasile ADM2; fonti IBGE e OCHA ROLAC), licenza **CC BY 3.0 IGO**, https://creativecommons.org/licenses/by/3.0/igo/ . Administrative boundaries courtesy of geoBoundaries.org.
- Modifiche: proiezione equirettangolare, raggruppamento nelle unità del 1960, semplificazione, isole piccole tolte, dischi e marcatori aggiunti. Geometria in `src/data/sudamerica-geometry-1960.json` e copia incorporata nella pagina. Sono confini di oggi usati come approssimazione: [`docs/SUD-AMERICA-1960.md`](docs/SUD-AMERICA-1960.md).

## Centro America e Caraibi 1960

- **Natural Earth 1:10m**, unità di primo livello (`ne_10m_admin_1_states_provinces`), dominio pubblico, https://www.naturalearthdata.com/about/terms-of-use/ .
- **geoBoundaries** (gbOpen), https://www.geoboundaries.org : Panama ADM2 (fonte Smithsonian Tropical Research Institute), licenza **CC BY 4.0**, https://creativecommons.org/licenses/by/4.0/ . Administrative boundaries courtesy of geoBoundaries.org.
- Modifiche: proiezione equirettangolare, raggruppamento nelle unità del 1960, semplificazione, isole piccole tolte, fascia della Zona del Canale ricostruita, marcatori aggiunti. Geometria in `src/data/centroamerica-geometry-1960.json` e copia incorporata nella pagina. Sono confini di oggi usati come approssimazione: [`docs/CENTRO-AMERICA-1960.md`](docs/CENTRO-AMERICA-1960.md).

## Nord America 1960

- **Natural Earth 1:10m**, unità di primo livello (`ne_10m_admin_1_states_provinces`) e laghi (`ne_10m_lakes`), dominio pubblico, https://www.naturalearthdata.com/about/terms-of-use/ .
- Modifiche: proiezione equirettangolare, longitudini negative spostate di 360°, raggruppamento nelle unità del 1960, grandi laghi tolti, semplificazione, isole piccole tolte, marcatori aggiunti. Geometria in `src/data/nordamerica-geometry-1960.json` e copia incorporata nella pagina. Sono confini di oggi usati come approssimazione: [`docs/NORD-AMERICA-1960.md`](docs/NORD-AMERICA-1960.md).
