# Dati incorporati nella pagina (oltre alla popolazione)

Questo documento è l'**inventario dei dati che la pagina porta con sé oltre ai dati di popolazione**: Stati, capitali, alleanze, colori, unità regionali, valutazioni, note, province confinanti. Dalla versione 30 Stati, capitali e alleanze stanno in un file di dati, `src/data/states_1960.json`, come la popolazione. Per ognuno dice dove sta nel codice, quanti sono, da dove viene, se è stato verificato e dove si vede nel gioco. Risponde al primo criterio della #3: *ogni dato storico rilevante ha una fonte o un'indicazione «da verificare»*.

> **In breve.** Audit del 17 e riesame mirato del 20 dicembre 2026: 81 capitali su 83 e 82 etichette politico-militari su 83 documentate; 31 di queste ultime sono alleanze formali. I confini, le suddivisioni, i colori e le valutazioni restano approssimazioni o scelte di gioco. Le fonti e gli esiti per singola voce sono in [AUDIT-1960.md](AUDIT-1960.md) e nel relativo inventario TSV (primo lotto); per le undici voci rimaste allora aperte, vedi [riesame politico-diplomatico](AUDIT-1960-politico.md).

Le tabelle sono **generate**: le scrive `scripts/censimento-dati.js` leggendo la pagina, quindi i numeri e gli elenchi sono quelli della pagina vera (vedi «Come si tiene aggiornato»). Il resto del documento è scritto a mano. Censimento del **2 novembre 2026**, pagina versione 29; la sezione 1 e le tabelle sono aggiornate alla versione 30 del **9 novembre 2026** (`src/storia-alternativa-prototipo.html`): le copie di riferimento (la versione 23, la variante «map-overlay») e `archive/` non sono incluse: non sono la pagina attuale e [`../src/README.md`](../src/README.md) dice in che cosa ne sono diverse.

## Come leggere i livelli

I documenti ([`METODOLOGIA.md`](METODOLOGIA.md)) usano tre livelli: *verificato*, *da verificare*, *stimato*. I dati di questo inventario non sono tutti dati storici, e servono altre diciture:

| Livello | Significato |
|---|---|
| da verificare | riportato dai file dell'autore o scritto dal prototipo; mai controllato su una fonte |
| provvisorio | valore illustrativo per la demo: la pagina lo dichiara tale («(provvisorio)») |
| calcolato | ricavato dal progetto da altri dati: non è un'informazione storica |
| scelta del progetto | grafica o regola di gioco: non è un dato storico |

**Nessuna voce è «verificata», tranne otto capitali** (versione 31: vedi «Verifica» più sotto). Qualche data scritta nelle note coincide con uno status controllato altrove (per esempio la Malaya, indipendente dal 1957, in [`FONTI.md`](FONTI.md)), ma il testo delle note non è stato confrontato con la fonte.

## Quanti sono

<!-- CENSIMENTO contatori INIZIO (generato da scripts/censimento-dati.js: non modificare a mano, si aggiorna con «npm run censimento») -->
| Che cosa | Nome nel codice | Quanti |
|---|---|---|
| Stati | `states_1960.json` | 211 |
| Stati giocabili (`playable: true`) | `states_1960.json` | 198 |
| Capitali verificate su una fonte (`capital_verified`) | `states_1960.json` | 205 su 211 |
| Etichette politico-militari verificate su una fonte (`alliance_verified`) | `states_1960.json` | 209 su 211 |
| Province in tutto | `provinces` | 1.654 |
| Province di Stati senza suddivisioni | `provinces` (`mkMain`) | 115 |
| Unità regionali | `REGION_UNITS` | 1.539 |
| Stati suddivisi in unità regionali | `REGION_UNITS` | 96 |
| Tipi di unità (provincia, distretto, Land…) | `REGION_TYPES` | 64 |
| Modi in cui è stato trovato il punto di un'unità | `REGION_METHODS` | 16 |
| Stati con una nota sull'estensione | `TERRITORY_NOTES` | 7 |
| Unità con una nota | `UNIT_NOTES` | 2 |
| Stati suddivisi con le note dei file | `COUNTRY_NOTES` | 47 |
| Stati non suddivisi con la spiegazione del perché | `SINGLE_NOTES` | 11 |
| Province con l'elenco dei vicini | `PROV_ORDER` | 1.654 |
| Coppie di province confinanti | `ADJ` | 4.382 |
| Vecchi identificativi di province (salvataggi precedenti) | `LEGACY` | 59 |
| Divisioni del Pakistan: ala occidentale / ala orientale | `WING_UNITS` | 9 / 3 |

Forma sulla mappa delle unità regionali (`REGION_KINDS`):

| Forma | Come la descrive la scheda | Unità |
|---|---|---|
| `cell` | cella calcolata dal punto del file: confine approssimato, non storico | 1483 |
| `marker` | marcatore convenzionale (isola o unità senza contorno) | 32 |
| `blob` | forma disegnata a mano (non è un confine reale) | 2 |
| `disc` | cerchio convenzionale (città) | 22 |

Come è stato trovato il punto di ogni unità regionale (`REGION_METHODS`, dichiarazione dei file dell'autore):

| Metodo | Unità |
|---|---|
| Poligono amministrativo moderno di appoggio | 714 |
| Capoluogo / località omonima | 54 |
| Centro storico o capoluogo | 142 |
| Centro della nazione costitutiva | 4 |
| Capoluogo della prefettura storica | 30 |
| Centro indicativo della contea storica | 23 |
| Punto storico / centro regionale | 17 |
| Ricostruzione cartografica documentata; limiti approssimati | 83 |
| Arcipelaghi: geografia Natural Earth, raggruppamento storico | 11 |
| Confini amministrativi di oggi (Natural Earth 1:10m); limiti approssimati | 402 |
| Comuni di oggi raggruppati secondo le province del 1960; limiti approssimati | 25 |
| Confine comunale di oggi (geoBoundaries); limiti approssimati | 2 |
| Cerchio o marcatore convenzionale (città o isole) | 11 |
| Unità amministrative di oggi raggruppate secondo la divisione del 1960; limiti approssimati | 17 |
| Provincia di oggi più i distretti dell’attuale comarca Ngäbe-Buglé (Natural Earth, geoBoundaries); limiti approssimati | 3 |
| Fascia di cinque miglia per lato attorno al Canale di Panama, ricostruita; limiti approssimati | 1 |
<!-- CENSIMENTO contatori FINE -->

## 1. Stati: nome, capitale, alleanza, colore

- **Dove.** `src/data/states_1960.json` (lo schema è `src/data/states_1960.schema.json`): un record per Stato, con nome, capitale, alleanza, colore, giocabilità e, per capitale e alleanza, se sono verificate e su quale fonte. La pagina ne porta una copia identica in un blocco `<script type="application/json" id="states-1960-data">` (la scrive `scripts/incorpora-stati.js`) e costruisce da lì la tabella `countries`: nel codice non resta nessun nome, capitale, alleanza o colore scritto a mano (commento «NOTE on data quality»).
- **Da dove.** Le etichette originali erano quelle della versione 29. Il riesame della v41 registra per ciascuna capitale ed etichetta politico-militare una fonte, consultata e sufficiente oppure non conclusiva.
- **Livello.** Verificato solo dove il campo booleano lo indica; le fonti insufficienti conservano le avvertenze.

**Nomi.** Sono nomi in italiano scelti dal prototipo, in parte quelli dell'epoca (Ceylon, Birmania, Germania Ovest, Timor Portoghese…). Non sono stati confrontati con una fonte.

**Capitali.** Alcune voci hanno il nome di allora e quello di oggi (per esempio «Alma-Ata (oggi Almaty)»); per Israele la pagina scrive «Gerusalemme (sede del governo; status contestato; ambasciate a Tel Aviv)». La colonna «da verificare nella pagina» della tabella degli Stati dice quali capitali la pagina stessa segna come dubbie (nel file hanno il flag `capitale_da_verificare`). Nella scheda del territorio la riga «Capoluogo» mostra la capitale dello Stato solo per le province degli Stati senza suddivisioni, con «(non verificato)»; per le unità regionali scrive «da verificare», perché i file forniti non indicano i capoluoghi, e la riga «Capitale del proprietario» mostra la capitale dello Stato con «(non verificata)». Se il testo dice già «da verificare», la scheda non aggiunge altro.

**Etichette politico-militari.** Il campo storico `alliance` contiene un’etichetta principale; `alliance_kind` distingue alleanza formale, orientamento, status, cooperazione e natura non accertata. La scheda, il prompt e la legenda distinguono questi concetti. La regola di gioco di esclusione delle quattro colonie e Singapore dalle altre nazioni che agiscono ad «Avanza» resta invariata.

<!-- CENSIMENTO alleanze INIZIO (generato da scripts/censimento-dati.js: non modificare a mano, si aggiorna con «npm run censimento») -->
| Etichetta di alleanza | Stati | Quali (codici) |
|---|---|---|
| Amministrato dal Regno Unito | 23 | `BAS`, `BEC`, `BHS`, `BLZ`, `BMU`, `BWI`, `FJI`, `FLK`, `GEL`, `GMB`, `GUY`, `KEN`, `MUS`, `PCN`, `RHF`, `SHL`, `SLB`, `SLE`, `SWZ`, `SYC`, `UGA`, `VGB`, `ZNZ` |
| Trattato di Rio (TIAR) | 19 | `ARG`, `BOL`, `BRA`, `CHL`, `COL`, `CRI`, `DOM`, `ECU`, `GTM`, `HND`, `HTI`, `MEX`, `NIC`, `PAN`, `PER`, `PRY`, `SLV`, `URY`, `VEN` |
| NATO | 15 | `BEL`, `CAN`, `DNK`, `FRA`, `FRG`, `GBR`, `GRC`, `ISL`, `ITA`, `LUX`, `NLD`, `NOR`, `PRT`, `TUR`, `USA` |
| Amministrato dalla Francia | 12 | `CLP`, `COM`, `DJI`, `DZA`, `GLP`, `GUF`, `MTQ`, `NCL`, `PYF`, `REU`, `SPM`, `WLF` |
| RSS dell’URSS (non membro autonomo del Patto di Varsavia) | 11 | `ARM`, `AZE`, `BLR`, `GEO`, `KAZ`, `KGZ`, `MDA`, `TJK`, `TKM`, `UKR`, `UZB` |
| Nessun trattato di alleanza registrato nel 1960 | 10 | `CIV`, `CMR`, `COD`, `DAH`, `GHA`, `MRT`, `NER`, `SOM`, `TGO`, `VOL` |
| Patto di Varsavia | 8 | `ALB`, `BGR`, `GDR`, `HUN`, `POL`, `ROU`, `TCH`, `URSS` |
| Non allineata | 7 | `AFG`, `IDN`, `IND`, `KHM`, `LKA`, `MMR`, `YUG` |
| Amministrato dagli Stati Uniti | 6 | `ASM`, `GUM`, `PCZ`, `PRI`, `USI`, `VIR` |
| Amministrato dal Portogallo | 5 | `AGO`, `CPV`, `GNB`, `MOZ`, `STP` |
| Lega araba (appartenenza politica) | 5 | `IRQ`, `JOR`, `LBN`, `SAU`, `YEM` |
| Stato protetto britannico | 4 | `BHR`, `BRN`, `KWT`, `QAT` |
| Alleata USA | 3 | `JPN`, `KOR`, `TWN` |
| Amministrato dalla Nuova Zelanda | 3 | `COK`, `NIU`, `TKL` |
| Amministrato dalla Spagna | 3 | `GNQ`, `IFN`, `SAH` |
| Amministrato dall’Australia | 3 | `CCK`, `CXR`, `NFK` |
| Blocco comunista | 3 | `MNG`, `PRK`, `VNN` |
| Patto di difesa con la Francia | 3 | `GAB`, `MDG`, `SEN` |
| RSS sotto controllo sovietico (annessione non universalmente riconosciuta) | 3 | `EST`, `LTU`, `LVA` |
| ANZUS e SEATO | 2 | `AUS`, `NZL` |
| Colonia britannica | 2 | `BRB`, `HKG` |
| Colonia portoghese | 2 | `MAC`, `TLS` |
| Nessun patto di difesa registrato nel 1960 | 2 | `ETH`, `GIN` |
| Paese autonomo del Regno dei Paesi Bassi | 2 | `ANT`, `SUR` |
| SEATO | 2 | `PHL`, `THA` |
| Territorio fiduciario ONU sotto amministrazione britannica | 2 | `BCM`, `TAN` |
| Territorio spagnolo (piazza di sovranità) | 2 | `CEU`, `MEL` |
| Accordi di Madrid con USA (cooperazione militare, non NATO) | 1 | `ESP` |
| Accordi di Simonstown con il Regno Unito (difesa delle rotte marittime) | 1 | `ZAF` |
| Accordo di assistenza con il Regno Unito (1958) | 1 | `OMN` |
| Alleanza sino-sovietica (trattato del 1950) | 1 | `CHN` |
| Alleanze e orientamento da verificare | 1 | `MLI` |
| Alleata del Regno Unito | 1 | `MYS` |
| Amministrato dal Cile | 1 | `RAP` |
| Amministrato dal Sudafrica | 1 | `SWA` |
| CENTO | 1 | `IRN` |
| Condominio anglo-francese | 1 | `NHB` |
| Condominio anglo-statunitense | 1 | `CEN` |
| Crisi con gli Stati Uniti e avvicinamento all’URSS | 1 | `CUB` |
| Intesa di consultazione con gli Stati Uniti; nessun patto di difesa registrato | 1 | `LBR` |
| Isole sotto autorità del ministro francese d’oltremare | 1 | `EPR` |
| Neutralità e trattato di assistenza condizionata con URSS (1948) | 1 | `FIN` |
| Neutralità militare (non NATO; orientamento occidentale) | 1 | `IRL` |
| Neutralità permanente | 1 | `CHE` |
| Neutralità permanente (legge del 1955) | 1 | `AUT` |
| Non aggressione e consultazione con i Paesi arabi | 1 | `SDN` |
| Non aggressione e consultazione con i Paesi arabi; intesa con la Francia | 1 | `MAR` |
| Non allineamento militare in pace; neutralità in guerra | 1 | `SWE` |
| Orientamento da verificare | 1 | `ISR` |
| Patti di difesa con Regno Unito e Tunisia; consultazione con la Francia | 1 | `LBY` |
| Patto di difesa con Francia, Ciad e Congo | 1 | `CAF` |
| Patto di difesa con Francia, Repubblica Centrafricana e Ciad | 1 | `COG` |
| Patto di difesa con Francia, Repubblica Centrafricana e Congo | 1 | `TCD` |
| Patto di difesa con il Regno Unito firmato solo nel 1961 | 1 | `NGA` |
| Patto di difesa con la Libia; non aggressione e consultazione con i Paesi arabi | 1 | `TUN` |
| Protezione britannica | 1 | `TON` |
| Protocollo SEATO (non membro; sostegno USA) | 1 | `VNS` |
| Protocollo SEATO (territorio designato; non membro) | 1 | `LAO` |
| Regione egiziana della Repubblica Araba Unita (RAU) | 1 | `EGY` |
| Regione siriana della Repubblica Araba Unita (RAU) | 1 | `SYR` |
| SEATO e CENTO | 1 | `PAK` |
| Stati protetti britannici | 1 | `ARE` |
| Stato autonomo di Singapore sotto autorità britannica | 1 | `SGP` |
| Territorio australiano delle isole Heard e McDonald | 1 | `HMI` |
| Territorio australiano di Ashmore e Cartier | 1 | `ACI` |
| Territorio australiano di Papua | 1 | `PAP` |
| Territorio d’oltremare autonomo amministrato dalla Francia | 1 | `TAA` |
| Territorio fiduciario ONU (Australia, Nuova Zelanda e Regno Unito) | 1 | `NRU` |
| Territorio fiduciario ONU sotto amministrazione australiana | 1 | `NGU` |
| Territorio fiduciario ONU sotto amministrazione belga | 1 | `RUA` |
| Territorio fiduciario ONU sotto amministrazione neozelandese | 1 | `WSM` |
| Territorio fiduciario strategico ONU sotto amministrazione statunitense | 1 | `TTP` |
| Territorio olandese | 1 | `WNG` |
| Trattato di alleanza con Grecia e Turchia | 1 | `CYP` |
| Trattato di amicizia con India (1949; guida negli affari esteri) | 1 | `BTN` |
| Trattato di pace e amicizia con India (1950) | 1 | `NPL` |
<!-- CENSIMENTO alleanze FINE -->

**Verifica.** Per ciascun dato, `capital_verified` / `alliance_verified` e riferimento `*_source_id` in `meta.sources`. Dopo il [riesame mirato del 20 dicembre](AUDIT-1960-politico.md), 81 capitali e 82 etichette sono documentate (2 capitali e 1 etichetta ancora aperte). I flag testuali «da verificare» rimasti riguardano il trasferimento della capitale del Bhutan e l’orientamento di Israele. Per l’Oman l’assistenza britannica è documentata; resta distinta dalla questione territoriale e dalla verifica della capitale per l’intera entità di gioco. La legenda conta le verifiche dai dati, distinguendo le 31 alleanze formali dalle altre etichette. Il codice non scrive i flag nei salvataggi.

**Colori.** Una tinta per Stato, tutte diverse. Sono scelte grafiche e non hanno significato storico: di norma richiamano la famiglia di colore dell'alleanza nella legenda (blu per la NATO, rossi per il Patto di Varsavia e il blocco comunista, verdi per i non allineati, beige per colonie e protettorati), con qualche eccezione (per esempio la Svizzera). I valori esadecimali sono nel codice (`countries`).

**Relazioni di partenza** (`meta.relations`, versione 32). Nello stesso file, dopo `origin`, c'è un blocco che permette alla pagina di calcolare il valore di partenza della relazione di ogni coppia di Stati (3.403 coppie, da −100 a +100): `blocs` mette ogni etichetta di alleanza in un blocco (occidentale 22 entità, orientale 26, altri orientamenti 23, amministrati o protetti 10, blocco non definito 2); `bloc_values` dà il valore per ogni coppia di blocchi (15 valori: ad esempio occidentale–orientale −60, occidentale–occidentale +35); `groups` dà un valore fisso fra gli Stati dello stesso gruppo (le 15 voci dell'Unione Sovietica e delle sue repubbliche, +80); `metropoles` dice quali colonie e protettorati hanno una madrepatria (Regno Unito, Portogallo; +60). Vale il primo che si applica: gruppo, poi madrepatria, poi blocchi. **Livello: provvisorio (`verified: false`), non è un dato storico**: nessuna coppia è stata controllata su una fonte, e i raggruppamenti di gioco non sono deduzioni di appartenenza giuridica. `basis` dice in una frase da dove vengono i valori e la pagina la mostra («Come sono calcolati i valori di partenza»). La pagina li chiama «stima provvisoria» / «(provvisorio)». Le regole che cambiano le relazioni durante la partita (limiti, costi dei territori, ritorno lento) non sono dati ma regole di gioco: sono nella sezione 6. Per i dettagli vedi [`RELAZIONI.md`](RELAZIONI.md).

**Giocabile.** Tutte le voci hanno `playable: true`, comprese le 14 repubbliche sovietiche: vedi «Le repubbliche sovietiche» più sotto.

**Tabella degli Stati.** Una riga per Stato, in ordine alfabetico. «Province» è il numero di province dello Stato sulla mappa; «Valutazioni provvisorie» sono infrastrutture/stabilità/importanza strategica (sezione 3).

<!-- CENSIMENTO stati INIZIO (generato da scripts/censimento-dati.js: non modificare a mano, si aggiorna con «npm run censimento») -->
| Codice | Stato | Capitale | Alleanza | Verificate (capitale / alleanza) | Province | Valutazioni provvisorie | «da verificare» nella pagina |
|---|---|---|---|---|---|---|---|
| `AFG` | Afghanistan | Kabul | Non allineata | sì / sì | 11 | 20/50/50 | — |
| `SWA` | Africa del Sud-Ovest | Windhoek | Amministrato dal Sudafrica | sì / sì | 1 | 50/50/50 | — |
| `ALB` | Albania | Tirana | Patto di Varsavia | sì / sì | 26 | 30/45/35 | — |
| `DZA` | Algeria | Algeri | Amministrato dalla Francia | sì / sì | 1 | 50/50/50 | — |
| `VOL` | Alto Volta | Ouagadougou | Nessun trattato di alleanza registrato nel 1960 | sì / sì | 1 | 50/50/50 | — |
| `AGO` | Angola | Luanda | Amministrato dal Portogallo | sì / sì | 1 | 50/50/50 | — |
| `ANT` | Antille Olandesi | Willemstad | Paese autonomo del Regno dei Paesi Bassi | sì / sì | 4 | 50/50/50 | — |
| `SAU` | Arabia Saudita | Riyad | Lega araba (appartenenza politica) | sì / sì | 1 | 35/60/75 | — |
| `ARG` | Argentina | Buenos Aires | Trattato di Rio (TIAR) | sì / sì | 24 | 50/50/50 | — |
| `ARM` | Armenia | Erevan | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 35/50/40 | — |
| `AUS` | Australia | Canberra | ANZUS e SEATO | sì / sì | 8 | 50/50/50 | — |
| `AUT` | Austria | Vienna | Neutralità permanente (legge del 1955) | sì / sì | 9 | 55/68/40 | — |
| `AZE` | Azerbaigian | Baku | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 35/50/40 | — |
| `BHS` | Bahamas | Nassau | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `BHR` | Bahrein | Manama | Stato protetto britannico | sì / sì | 1 | 35/50/40 | — |
| `BAS` | Basutoland | Maseru | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `BEC` | Bechuanaland | Mafeking (sede esterna) | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `BEL` | Belgio | Bruxelles | NATO | sì / sì | 9 | 60/65/55 | — |
| `BMU` | Bermuda | Hamilton | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `BTN` | Bhutan | Thimphu / Punakha (data e natura del trasferimento da verificare) | Trattato di amicizia con India (1949; guida negli affari esteri) | no / sì | 7 | 35/50/40 | capitale |
| `BLR` | Bielorussia | Minsk | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 40/50/45 | — |
| `MMR` | Birmania | Rangoon (oggi Yangon) | Non allineata | sì / sì | 12 | 35/50/40 | — |
| `BOL` | Bolivia | La Paz | Trattato di Rio (TIAR) | sì / sì | 9 | 50/50/50 | — |
| `BRB` | Borneo Britannico (Sarawak e Nord Borneo) | Kuching (Sarawak); Jesselton (Borneo Settentrionale) | Colonia britannica | sì / sì | 1 | 35/50/40 | — |
| `BRA` | Brasile | Brasilia | Trattato di Rio (TIAR) | sì / sì | 27 | 50/50/50 | — |
| `BRN` | Brunei | Brunei Town (oggi Bandar Seri Begawan) | Stato protetto britannico | sì / sì | 1 | 35/50/40 | — |
| `BGR` | Bulgaria | Sofia | Patto di Varsavia | sì / sì | 30 | 45/55/45 | — |
| `KHM` | Cambogia | Phnom Penh | Non allineata | sì / sì | 14 | 35/50/40 | — |
| `BCM` | Camerun britannico | Buea (parte meridionale) | Territorio fiduciario ONU sotto amministrazione britannica | sì / sì | 1 | 50/50/50 | — |
| `CAN` | Canada | Ottawa | NATO | sì / sì | 12 | 50/50/50 | — |
| `CEN` | Canton ed Enderbury | Nessuna sede comune accertata (da verificare) | Condominio anglo-statunitense | no / sì | 1 | 50/50/50 | capitale |
| `CPV` | Capo Verde | Praia | Amministrato dal Portogallo | sì / sì | 1 | 50/50/50 | — |
| `TCH` | Cecoslovacchia | Praga | Patto di Varsavia | sì / sì | 11 | più valori (2) | — |
| `CEU` | Ceuta | Ceuta | Territorio spagnolo (piazza di sovranità) | sì / sì | 1 | 50/50/50 | — |
| `LKA` | Ceylon | Colombo | Non allineata | sì / sì | 1 | 35/50/40 | — |
| `TCD` | Ciad | Fort-Lamy | Patto di difesa con Francia, Repubblica Centrafricana e Congo | sì / sì | 1 | 50/50/50 | — |
| `CHL` | Cile | Santiago | Trattato di Rio (TIAR) | sì / sì | 25 | 50/50/50 | — |
| `CHN` | Cina | Pechino | Alleanza sino-sovietica (trattato del 1950) | sì / sì | 28 | 45/55/90 | — |
| `CYP` | Cipro | Nicosia | Trattato di alleanza con Grecia e Turchia | sì / sì | 6 | 45/50/55 | — |
| `CLP` | Clipperton | Nessuna sede propria (dipendeva da Papeete) | Amministrato dalla Francia | sì / sì | 1 | 50/50/50 | — |
| `COL` | Colombia | Bogotá | Trattato di Rio (TIAR) | sì / sì | 26 | 50/50/50 | — |
| `COM` | Comore | Dzaoudzi | Amministrato dalla Francia | sì / sì | 1 | 50/50/50 | — |
| `COG` | Congo (Brazzaville) | Brazzaville | Patto di difesa con Francia, Repubblica Centrafricana e Ciad | sì / sì | 1 | 50/50/50 | — |
| `COD` | Congo (Léopoldville) | Léopoldville | Nessun trattato di alleanza registrato nel 1960 | sì / sì | 6 | 50/50/50 | — |
| `PRK` | Corea del Nord | Pyongyang (sede effettiva; Seul capitale costituzionale) | Blocco comunista | sì / sì | 13 | 40/55/65 | — |
| `KOR` | Corea del Sud | Seul | Alleata USA | sì / sì | 10 | 45/40/70 | — |
| `CIV` | Costa d’Avorio | Abidjan | Nessun trattato di alleanza registrato nel 1960 | sì / sì | 1 | 50/50/50 | — |
| `DJI` | Costa francese dei Somali | Gibuti | Amministrato dalla Francia | sì / sì | 1 | 50/50/50 | — |
| `CRI` | Costa Rica | San José | Trattato di Rio (TIAR) | sì / sì | 7 | 50/50/50 | — |
| `CUB` | Cuba | L’Avana | Crisi con gli Stati Uniti e avvicinamento all’URSS | sì / sì | 6 | 50/50/50 | — |
| `DAH` | Dahomey | Porto-Novo | Nessun trattato di alleanza registrato nel 1960 | sì / sì | 1 | 50/50/50 | — |
| `DNK` | Danimarca | Copenaghen | NATO | sì / sì | 23 | 55/68/45 | — |
| `ECU` | Ecuador | Quito | Trattato di Rio (TIAR) | sì / sì | 20 | 50/50/50 | — |
| `SLV` | El Salvador | San Salvador | Trattato di Rio (TIAR) | sì / sì | 14 | 50/50/50 | — |
| `EST` | Estonia | Tallinn | RSS sotto controllo sovietico (annessione non universalmente riconosciuta) | sì / sì | 1 | 40/50/55 | — |
| `ETH` | Etiopia | Addis Abeba | Nessun patto di difesa registrato nel 1960 | sì / sì | 1 | 50/50/50 | — |
| `RHF` | Federazione della Rhodesia e del Nyasaland | Salisbury | Amministrato dal Regno Unito | sì / sì | 3 | 50/50/50 | — |
| `BWI` | Federazione delle Indie Occidentali | Port of Spain | Amministrato dal Regno Unito | sì / sì | 12 | 50/50/50 | — |
| `FJI` | Figi | Suva | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `PHL` | Filippine | Quezon City (capitale ufficiale dal 1948 al 1976; molte funzioni di governo restavano a Manila) | SEATO | sì / sì | 54 | 40/55/55 | — |
| `FIN` | Finlandia | Helsinki | Neutralità e trattato di assistenza condizionata con URSS (1948) | sì / sì | 12 | 45/60/50 | — |
| `FRA` | Francia | Parigi | NATO | sì / sì | 21 | 58/70/75 | — |
| `GAB` | Gabon | Libreville | Patto di difesa con la Francia | sì / sì | 1 | 50/50/50 | — |
| `GMB` | Gambia | Bathurst | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `GEO` | Georgia | Tbilisi | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 35/50/40 | — |
| `GDR` | Germania Est | Berlino Est (capitale per la RDT; non riconosciuta dalle potenze occidentali) | Patto di Varsavia | sì / sì | 15 | più valori (2) | — |
| `FRG` | Germania Ovest | Bonn (capitale provvisoria dal 1949) | NATO | sì / sì | 11 | più valori (2) | — |
| `GHA` | Ghana | Accra | Nessun trattato di alleanza registrato nel 1960 | sì / sì | 8 | 50/50/50 | — |
| `JPN` | Giappone | Tokyo | Alleata USA | sì / sì | 46 | 75/70/80 | — |
| `GEL` | Gilbert ed Ellice | Tarawa | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `JOR` | Giordania | Amman | Lega araba (appartenenza politica) | sì / sì | 8 | 35/50/40 | — |
| `GRC` | Grecia | Atene | NATO | sì / sì | 49 | 45/55/60 | — |
| `GLP` | Guadalupa | Basse-Terre | Amministrato dalla Francia | sì / sì | 1 | 50/50/50 | — |
| `GUM` | Guam | Agana | Amministrato dagli Stati Uniti | sì / sì | 1 | 50/50/50 | — |
| `GTM` | Guatemala | Città del Guatemala | Trattato di Rio (TIAR) | sì / sì | 22 | 50/50/50 | — |
| `GIN` | Guinea | Conakry | Nessun patto di difesa registrato nel 1960 | sì / sì | 1 | 50/50/50 | — |
| `GNB` | Guinea portoghese | Bissau | Amministrato dal Portogallo | sì / sì | 1 | 50/50/50 | — |
| `GUY` | Guyana britannica | Georgetown | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `GUF` | Guyana francese | Caienna | Amministrato dalla Francia | sì / sì | 1 | 50/50/50 | — |
| `HTI` | Haiti | Port-au-Prince | Trattato di Rio (TIAR) | sì / sì | 6 | 50/50/50 | — |
| `HND` | Honduras | Tegucigalpa | Trattato di Rio (TIAR) | sì / sì | 18 | 50/50/50 | — |
| `BLZ` | Honduras britannico | Belize City | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `HKG` | Hong Kong | Victoria | Colonia britannica | sì / sì | 1 | 65/60/55 | — |
| `IFN` | Ifni | Sidi Ifni | Amministrato dalla Spagna | sì / sì | 1 | 50/50/50 | — |
| `IND` | India | Nuova Delhi | Non allineata | sì / sì | 18 | 40/60/80 | — |
| `IDN` | Indonesia | Giacarta | Non allineata | sì / sì | 21 | 35/50/65 | — |
| `IRN` | Iran | Teheran | CENTO | sì / sì | 1 | 40/55/75 | — |
| `IRQ` | Iraq | Baghdad | Lega araba (appartenenza politica) | sì / sì | 10 | 40/40/65 | — |
| `IRL` | Irlanda | Dublino | Neutralità militare (non NATO; orientamento occidentale) | sì / sì | 27 | 45/65/25 | — |
| `ISL` | Islanda | Reykjavík | NATO | sì / sì | 23 | 40/70/50 | — |
| `CXR` | Isola di Natale | Flying Fish Cove | Amministrato dall’Australia | sì / sì | 1 | 50/50/50 | — |
| `RAP` | Isola di Pasqua | Hanga Roa | Amministrato dal Cile | sì / sì | 1 | 50/50/50 | — |
| `ACI` | Isole Ashmore e Cartier | Nessuna (isole disabitate, unite al Territorio del Nord) | Territorio australiano di Ashmore e Cartier | sì / sì | 1 | 50/50/50 | — |
| `CCK` | Isole Cocos (Keeling) | West Island (sede del governo australiano) | Amministrato dall’Australia | sì / sì | 1 | 50/50/50 | — |
| `COK` | Isole Cook | Rarotonga (isola sede dell’amministrazione) | Amministrato dalla Nuova Zelanda | sì / sì | 1 | 50/50/50 | — |
| `FLK` | Isole Falkland | Stanley | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `HMI` | Isole Heard e McDonald | Nessuna sede accertata (da verificare) | Territorio australiano delle isole Heard e McDonald | no / sì | 1 | 50/50/50 | capitale |
| `USI` | Isole minori statunitensi del Pacifico | Nessuna sede comune accertata (da verificare) | Amministrato dagli Stati Uniti | no / sì | 1 | 50/50/50 | capitale |
| `SLB` | Isole Salomone britanniche | Honiara | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `EPR` | Isole sparse francesi dell’Oceano Indiano | Prefettura della Riunione (sede esterna, dal 1960) | Isole sotto autorità del ministro francese d’oltremare | sì / sì | 1 | 50/50/50 | — |
| `VGB` | Isole Vergini britanniche | Road Town | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `VIR` | Isole Vergini statunitensi | Charlotte Amalie | Amministrato dagli Stati Uniti | sì / sì | 1 | 50/50/50 | — |
| `ISR` | Israele | Gerusalemme (sede del governo; status contestato; ambasciate a Tel Aviv) | Orientamento da verificare | sì / no | 1 | 60/65/70 | alleanza |
| `ITA` | Italia | Roma | NATO | sì / sì | 19 | 55/55/60 | — |
| `YUG` | Iugoslavia | Belgrado | Non allineata | sì / sì | 8 | più valori (4) | — |
| `KAZ` | Kazakistan | Alma-Ata (oggi Almaty) | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 45/50/60 | — |
| `KEN` | Kenya | Nairobi | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `KGZ` | Kirghizistan | Frunze (oggi Biškek) | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 35/50/40 | — |
| `KWT` | Kuwait | Kuwait City | Stato protetto britannico | sì / sì | 1 | 45/60/60 | — |
| `LAO` | Laos | Vientiane (capitale amministrativa; Luang Prabang residenza reale) | Protocollo SEATO (territorio designato; non membro) | sì / sì | 1 | 35/50/40 | — |
| `LVA` | Lettonia | Riga | RSS sotto controllo sovietico (annessione non universalmente riconosciuta) | sì / sì | 1 | 40/50/50 | — |
| `LBN` | Libano | Beirut | Lega araba (appartenenza politica) | sì / sì | 1 | 35/50/40 | — |
| `LBR` | Liberia | Monrovia | Intesa di consultazione con gli Stati Uniti; nessun patto di difesa registrato | sì / sì | 1 | 50/50/50 | — |
| `LTU` | Lituania | Vilnius | RSS sotto controllo sovietico (annessione non universalmente riconosciuta) | sì / sì | 1 | 40/50/45 | — |
| `LUX` | Lussemburgo | Lussemburgo | NATO | sì / sì | 3 | 55/70/30 | — |
| `MAC` | Macao | Macao (capitale della provincia portoghese) | Colonia portoghese | sì / sì | 1 | 35/50/40 | — |
| `MYS` | Malaya (Federazione della Malesia) | Kuala Lumpur | Alleata del Regno Unito | sì / sì | 11 | 45/60/50 | — |
| `MAR` | Marocco | Rabat | Non aggressione e consultazione con i Paesi arabi; intesa con la Francia | sì / sì | 1 | 50/50/50 | — |
| `MTQ` | Martinica | Fort-de-France | Amministrato dalla Francia | sì / sì | 1 | 50/50/50 | — |
| `MRT` | Mauritania | Nouakchott | Nessun trattato di alleanza registrato nel 1960 | sì / sì | 1 | 50/50/50 | — |
| `MUS` | Mauritius | Port Louis | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `MEL` | Melilla | Melilla | Territorio spagnolo (piazza di sovranità) | sì / sì | 1 | 50/50/50 | — |
| `MEX` | Messico | Città del Messico | Trattato di Rio (TIAR) | sì / sì | 32 | 50/50/50 | — |
| `MDA` | Moldavia | Kishinev (oggi Chișinău) | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 35/45/35 | — |
| `MNG` | Mongolia | Ulan Bator | Blocco comunista | sì / sì | 19 | 35/50/40 | — |
| `MOZ` | Mozambico | Lourenço Marques | Amministrato dal Portogallo | sì / sì | 9 | 50/50/50 | — |
| `NRU` | Nauru | Sede amministrativa da verificare | Territorio fiduciario ONU (Australia, Nuova Zelanda e Regno Unito) | no / sì | 1 | 50/50/50 | capitale |
| `NPL` | Nepal | Kathmandu | Trattato di pace e amicizia con India (1950) | sì / sì | 1 | 35/50/40 | — |
| `NIC` | Nicaragua | Managua | Trattato di Rio (TIAR) | sì / sì | 16 | 50/50/50 | — |
| `NER` | Niger | Niamey | Nessun trattato di alleanza registrato nel 1960 | sì / sì | 1 | 50/50/50 | — |
| `NGA` | Nigeria | Lagos | Patto di difesa con il Regno Unito firmato solo nel 1961 | sì / sì | 1 | 50/50/50 | — |
| `NIU` | Niue | Alofi (villaggio principale) | Amministrato dalla Nuova Zelanda | sì / sì | 1 | 50/50/50 | — |
| `NFK` | Norfolk | Kingston | Amministrato dall’Australia | sì / sì | 1 | 50/50/50 | — |
| `NOR` | Norvegia | Oslo | NATO | sì / sì | 20 | 50/65/45 | — |
| `NCL` | Nuova Caledonia | Nouméa | Amministrato dalla Francia | sì / sì | 1 | 50/50/50 | — |
| `WNG` | Nuova Guinea olandese | Hollandia | Territorio olandese | sì / sì | 1 | 50/50/50 | — |
| `NZL` | Nuova Zelanda | Wellington | ANZUS e SEATO | sì / sì | 10 | 50/50/50 | — |
| `NHB` | Nuove Ebridi | Port Vila | Condominio anglo-francese | sì / sì | 1 | 50/50/50 | — |
| `OMN` | Oman | Mascate | Accordo di assistenza con il Regno Unito (1958) | no / sì | 1 | 35/50/40 | — |
| `NLD` | Paesi Bassi | Amsterdam (capitale riconosciuta dal 1814; governo e parlamento all'Aia) | NATO | sì / sì | 11 | 60/65/50 | — |
| `PAK` | Pakistan | Rawalpindi (sede del governo dal 1960; trasferimento da Karachi, Islamabad in costruzione) | SEATO e CENTO | sì / sì | 12 | 32/48/55 | — |
| `PAN` | Panama | Panama | Trattato di Rio (TIAR) | sì / sì | 10 | 50/50/50 | — |
| `PRY` | Paraguay | Asunción | Trattato di Rio (TIAR) | sì / sì | 17 | 50/50/50 | — |
| `PER` | Perù | Lima | Trattato di Rio (TIAR) | sì / sì | 24 | 50/50/50 | — |
| `PCN` | Pitcairn | Adamstown | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `PYF` | Polinesia francese | Papeete | Amministrato dalla Francia | sì / sì | 5 | 50/50/50 | — |
| `POL` | Polonia | Varsavia | Patto di Varsavia | sì / sì | 22 | 45/55/65 | — |
| `PRI` | Porto Rico | San Juan | Amministrato dagli Stati Uniti | sì / sì | 1 | 50/50/50 | — |
| `PRT` | Portogallo | Lisbona | NATO | sì / sì | 22 | 45/60/40 | — |
| `QAT` | Qatar | Doha | Stato protetto britannico | sì / sì | 1 | 35/50/40 | — |
| `EGY` | Regione egiziana della RAU | Il Cairo | Regione egiziana della Repubblica Araba Unita (RAU) | sì / sì | 1 | 50/50/50 | — |
| `GNQ` | Regione equatoriale spagnola | Santa Isabel | Amministrato dalla Spagna | sì / sì | 1 | 50/50/50 | — |
| `LBY` | Regno di Libia | Tripoli / Bengasi | Patti di difesa con Regno Unito e Tunisia; consultazione con la Francia | sì / sì | 3 | 50/50/50 | — |
| `GBR` | Regno Unito | Londra | NATO | sì / sì | 4 | 65/65/70 | — |
| `CAF` | Repubblica Centrafricana | Bangui | Patto di difesa con Francia, Ciad e Congo | sì / sì | 1 | 50/50/50 | — |
| `CMR` | Repubblica del Camerun | Yaoundé | Nessun trattato di alleanza registrato nel 1960 | sì / sì | 1 | 50/50/50 | — |
| `MLI` | Repubblica del Mali | Bamako | Alleanze e orientamento da verificare | sì / no | 1 | 50/50/50 | alleanza |
| `TWN` | Repubblica di Cina (Taiwan) | Taipei (sede provvisoria del governo dal 1949) | Alleata USA | sì / sì | 18 | 50/60/70 | — |
| `DOM` | Repubblica Dominicana | Ciudad Trujillo | Trattato di Rio (TIAR) | sì / sì | 25 | 50/50/50 | — |
| `MDG` | Repubblica Malgascia | Tananarive | Patto di difesa con la Francia | sì / sì | 6 | 50/50/50 | — |
| `SOM` | Repubblica Somala | Mogadiscio | Nessun trattato di alleanza registrato nel 1960 | sì / sì | 1 | 50/50/50 | — |
| `REU` | Riunione | Saint-Denis | Amministrato dalla Francia | sì / sì | 1 | 50/50/50 | — |
| `ROU` | Romania | Bucarest | Patto di Varsavia | sì / sì | 18 | 45/50/50 | — |
| `RUA` | Ruanda-Urundi | Usumbura | Territorio fiduciario ONU sotto amministrazione belga | sì / sì | 2 | 50/50/50 | — |
| `SAH` | Sahara spagnolo | El Aaiún | Amministrato dalla Spagna | sì / sì | 1 | 50/50/50 | — |
| `SPM` | Saint-Pierre e Miquelon | Saint-Pierre | Amministrato dalla Francia | sì / sì | 1 | 50/50/50 | — |
| `ASM` | Samoa americane | Pago Pago | Amministrato dagli Stati Uniti | sì / sì | 1 | 50/50/50 | — |
| `WSM` | Samoa occidentali | Apia | Territorio fiduciario ONU sotto amministrazione neozelandese | sì / sì | 1 | 50/50/50 | — |
| `SHL` | Sant’Elena, Ascensione e Tristan da Cunha | Jamestown | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `STP` | São Tomé e Príncipe | São Tomé | Amministrato dal Portogallo | sì / sì | 1 | 50/50/50 | — |
| `SEN` | Senegal | Dakar | Patto di difesa con la Francia | sì / sì | 1 | 50/50/50 | — |
| `SYC` | Seychelles | Victoria | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `SLE` | Sierra Leone | Freetown | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `SGP` | Singapore | Singapore | Stato autonomo di Singapore sotto autorità britannica | sì / sì | 1 | 65/60/70 | — |
| `SYR` | Siria | Damasco (centro regionale; capitale della RAU: Cairo) | Regione siriana della Repubblica Araba Unita (RAU) | sì / sì | 1 | 35/40/55 | — |
| `ESP` | Spagna | Madrid | Accordi di Madrid con USA (cooperazione militare, non NATO) | sì / sì | 50 | 40/55/45 | — |
| `ARE` | Stati della Tregua (Emirati Arabi Uniti) | Nessuna capitale unica (sette sceiccati distinti) | Stati protetti britannici | sì / sì | 1 | 35/50/40 | — |
| `USA` | Stati Uniti | Washington | NATO | sì / sì | 51 | 50/50/50 | — |
| `SDN` | Sudan | Khartoum | Non aggressione e consultazione con i Paesi arabi | sì / sì | 9 | 50/50/50 | — |
| `SUR` | Suriname | Paramaribo | Paese autonomo del Regno dei Paesi Bassi | sì / sì | 1 | 50/50/50 | — |
| `SWE` | Svezia | Stoccolma | Non allineamento militare in pace; neutralità in guerra | sì / sì | 25 | 55/70/40 | — |
| `CHE` | Svizzera | Berna (città federale; sede del governo) | Neutralità permanente | sì / sì | 25 | 65/80/35 | — |
| `SWZ` | Swaziland | Mbabane | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `TJK` | Tagikistan | Stalinabad (oggi Dušanbe) | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 35/50/40 | — |
| `TAN` | Tanganica | Dar es Salaam | Territorio fiduciario ONU sotto amministrazione britannica | sì / sì | 1 | 50/50/50 | — |
| `TAA` | Terre australi francesi (isole) | Parigi (sede esterna fino al 2000) | Territorio d’oltremare autonomo amministrato dalla Francia | sì / sì | 1 | 50/50/50 | — |
| `NGU` | Territorio della Nuova Guinea | Port Moresby (sede comune) | Territorio fiduciario ONU sotto amministrazione australiana | sì / sì | 9 | 50/50/50 | — |
| `PAP` | Territorio di Papua | Port Moresby | Territorio australiano di Papua | sì / sì | 6 | 50/50/50 | — |
| `TTP` | Territorio fiduciario delle Isole del Pacifico | Guam (sede esterna; a Saipan dal 1962) | Territorio fiduciario strategico ONU sotto amministrazione statunitense | sì / sì | 6 | 50/50/50 | — |
| `THA` | Thailandia | Bangkok | SEATO | sì / sì | 69 | 40/60/55 | — |
| `TLS` | Timor Portoghese | Dili | Colonia portoghese | sì / sì | 1 | 35/50/40 | — |
| `TGO` | Togo | Lomé | Nessun trattato di alleanza registrato nel 1960 | sì / sì | 1 | 50/50/50 | — |
| `TKL` | Tokelau | Nessuna sede propria (amministrate da Apia) | Amministrato dalla Nuova Zelanda | sì / sì | 1 | 50/50/50 | — |
| `TON` | Tonga | Nuku’alofa | Protezione britannica | sì / sì | 1 | 50/50/50 | — |
| `TUN` | Tunisia | Tunisi | Patto di difesa con la Libia; non aggressione e consultazione con i Paesi arabi | sì / sì | 1 | 50/50/50 | — |
| `TUR` | Turchia | Ankara | NATO | sì / sì | 65 | 35/50/75 | — |
| `TKM` | Turkmenistan | Ashkhabad (oggi Aşgabat) | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 35/50/40 | — |
| `UKR` | Ucraina | Kiev | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 45/50/60 | — |
| `UGA` | Uganda | Entebbe | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `HUN` | Ungheria | Budapest | Patto di Varsavia | sì / sì | 20 | 45/50/50 | — |
| `URSS` | Unione Sovietica | Mosca | Patto di Varsavia | sì / sì | 20 | 50/55/90 | — |
| `ZAF` | Unione Sudafricana | Pretoria (governo); Città del Capo (legislatura); Bloemfontein (Appellate Division) | Accordi di Simonstown con il Regno Unito (difesa delle rotte marittime) | sì / sì | 4 | 50/50/50 | — |
| `URY` | Uruguay | Montevideo | Trattato di Rio (TIAR) | sì / sì | 19 | 50/50/50 | — |
| `UZB` | Uzbekistan | Tashkent | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 35/50/40 | — |
| `VEN` | Venezuela | Caracas | Trattato di Rio (TIAR) | sì / sì | 24 | 50/50/50 | — |
| `VNN` | Vietnam del Nord | Hanoi | Blocco comunista | sì / sì | 1 | 30/55/55 | — |
| `VNS` | Vietnam del Sud | Saigon | Protocollo SEATO (non membro; sostegno USA) | sì / sì | 1 | 35/40/60 | — |
| `WLF` | Wallis e Futuna | Mata-Utu | Amministrato dalla Francia | sì / sì | 1 | 50/50/50 | — |
| `YEM` | Yemen | Taiz (capitale dal 1948 al 1962; Sana'a prima e dopo) | Lega araba (appartenenza politica) | sì / sì | 1 | 35/50/40 | — |
| `ZNZ` | Zanzibar | Zanzibar | Amministrato dal Regno Unito | sì / sì | 1 | 50/50/50 | — |
| `PCZ` | Zona del Canale di Panama | Balboa | Amministrato dagli Stati Uniti | sì / sì | 1 | 50/50/50 | — |
<!-- CENSIMENTO stati FINE -->

## 2. Unità regionali e province

- **Dove.** `REGION_UNITS` (una riga per unità: identificativo, nome, Stato, tipo, metodo, posizione nell'elenco del file, forma, tre valutazioni), con i testi `REGION_TYPES`, `REGION_METHODS` e `REGION_KINDS`. Le province degli Stati senza suddivisioni sono scritte una per una in `provinces` (funzione `mkMain`, che prende la capitale dal file degli Stati).
- **Da dove.** Nomi, tipi, metodi e posizione nell'elenco vengono dai file dell'autore (`unita_europa_asia_1960.csv` e `europa-1960-regioni.md`, riferiti al 31 dicembre 1960) e non sono stati ricontrollati. Le **forme** sono calcolate dal progetto a partire da un solo punto per unità: sono celle approssimate dentro il contorno dello Stato, non confini storici ([`CONFINI-MAPPA.md`](CONFINI-MAPPA.md)).
- **Livello.** Nomi, tipi e metodi: da verificare. Forme: calcolate. Quante unità del file non sono disegnate perché la posizione è da verificare, e quante sono «contenitori», è in [`CONFINI-MAPPA.md`](CONFINI-MAPPA.md) (numeri controllati dalle prove).
- **Che cosa manca.** Capoluogo e popolazione di un'unità regionale non sono nei file: la scheda scrive «da verificare» (per la popolazione vedi [`data-notes-population-1960.md`](data-notes-population-1960.md)).

Per gli Stati che i file elencano ma che la pagina non suddivide (posizioni da verificare in troppe unità), la pagina scrive nella scheda perché:

<!-- CENSIMENTO non-suddivisi INIZIO (generato da scripts/censimento-dati.js: non modificare a mano, si aggiorna con «npm run censimento») -->
| Codice | Stato | Unità nel file | di cui con posizione da verificare | Motivo scritto nella pagina |
|---|---|---|---|---|
| `SAU` | Arabia Saudita | 6 | 2 | due unità su sei (Najd, Hejaz) hanno posizione da verificare |
| `LKA` | Ceylon | 9 | 9 | tutte le nove unità hanno posizione da verificare |
| `IRN` | Iran | 10 | 4 | quattro unità su dieci hanno posizione da verificare |
| `ISR` | Israele | 6 | 3 | tre unità su sei hanno posizione da verificare |
| `LAO` | Laos | 15 | 9 | nove unità su quindici hanno posizione da verificare |
| `LBN` | Libano | 5 | 3 | tre unità su cinque hanno posizione da verificare |
| `NPL` | Nepal | 32 | 18 | diciotto unità su trentadue hanno posizione da verificare |
| `OMN` | Oman | 7 | 4 | quattro unità su sette hanno posizione da verificare |
| `VNN` | Vietnam del Nord | 25 | 8 | otto unità su venticinque hanno posizione da verificare |
| `VNS` | Vietnam del Sud | 36 | 20 | venti unità su trentasei hanno posizione da verificare |
| `YEM` | Yemen | 7 | 1 | le unità del file coprono solo il nord, mentre il contorno sulla mappa è quello dell'intero Yemen attuale |
<!-- CENSIMENTO non-suddivisi FINE -->

## 3. Valutazioni provvisorie (infrastrutture, stabilità, importanza strategica)

- **Dove.** Le ultime tre colonne di ogni riga di `REGION_UNITS` e gli ultimi numeri di ogni `mkMain`.
- **Da dove.** Valori illustrativi del prototipo: il codice li chiama «provisional illustrative ratings for the demo, not historical statistics». Per le unità regionali sono «ereditati dalla media dello Stato nella mappa precedente».
- **Livello.** provvisorio. La scheda li scrive «NN / 100 (provvisorio)» e, per le unità regionali, ripete nelle note che non sono statistiche storiche.
- **Dove si usano.** Solo per essere mostrati nella scheda: non entrano nella richiesta all'AI, nelle regole di gioco né nei salvataggi (una prova automatica controlla che nel codice compaiano solo nella scheda).

<!-- CENSIMENTO valutazioni INIZIO (generato da scripts/censimento-dati.js: non modificare a mano, si aggiorna con «npm run censimento») -->
Le valutazioni usano **59** combinazioni diverse di infrastrutture/stabilità/importanza strategica, con valori da 20 a 95 su 100. Sono uguali per tutte le province di uno Stato, tranne che in **4** Stati:

| Codice | Stato | Combinazioni (infrastrutture/stabilità/importanza) |
|---|---|---|
| `FRG` | Germania Ovest | 60/58/70 (10 province); 60/45/95 (1 provincia) |
| `GDR` | Germania Est | 50/50/68 (14 province); 55/50/90 (1 provincia) |
| `TCH` | Cecoslovacchia | 55/55/55 (8 province); 45/50/50 (3 province) |
| `YUG` | Iugoslavia | 35/50/40 (3 province); 45/55/65 (3 province); 50/55/50 (1 provincia); 55/55/45 (1 provincia) |
<!-- CENSIMENTO valutazioni FINE -->

## 4. Note scritte nella pagina

| Nome nel codice | Che cosa dice | Dove si vede | Da dove viene |
|---|---|---|---|
| `COUNTRY_NOTES` | per ogni Stato suddiviso: livello di suddivisione, voci in più, note sui file, unità non disegnate, unità «contenitore», conteggi | «Note sulla suddivisione» della scheda | testi dei file dell'autore (`europa-1960-regioni.md`) e conteggi del progetto: da verificare |
| `SINGLE_NOTES` | perché uno Stato non è suddiviso (tabella nella sezione 2) | «Note sulla suddivisione» | conteggi del progetto sui file dell'autore |
| `TERRITORY_NOTES` | che cosa comprende lo Stato (tabella qui sotto) | «Estensione dello Stato», nelle note sulla suddivisione | note della mappa precedente: da verificare |
| `UNIT_NOTES` | note su singole unità (tabella qui sotto) | riga «Unità presenti» | prototipo: da verificare |
| ultimo argomento di `mkMain` | note sulle province degli Stati senza suddivisioni (tabella qui sotto) | riga «Unità presenti» | prototipo: da verificare |

I testi di `COUNTRY_NOTES` contengono molte affermazioni storiche precise (date di riforme e di leggi, nomi di unità): vengono dai file dell'autore e **non sono stati controllati**. Le note che dicono «da verificare» lo dicono da sole; le altre non vanno prese per verificate.

<!-- CENSIMENTO note-territori INIZIO (generato da scripts/censimento-dati.js: non modificare a mano, si aggiorna con «npm run censimento») -->
**Note sull'estensione degli Stati** (`TERRITORY_NOTES`, mostrate come «Estensione dello Stato» nelle note sulla suddivisione):

| Codice | Stato | Testo | Dice «da verificare» |
|---|---|---|---|
| `CHN` | Cina | Include il Tibet; Hong Kong, Macao e Taiwan sono entità separate | no |
| `JPN` | Giappone | Le isole Ryukyu (Okinawa) erano amministrate dagli USA — da verificare nei confini | sì |
| `JOR` | Giordania | Include la Cisgiordania, annessa nel 1950 — da verificare | sì |
| `IND` | India | Include Goa (ancora portoghese nel 1960) e il Sikkim (protettorato) — da verificare | sì |
| `IDN` | Indonesia | Esclusa la Nuova Guinea Olandese (passata all'Indonesia nel 1962-63), che qui non è rappresentata | no |
| `MYS` | Malaya (Federazione della Malesia) | Solo la parte peninsulare, indipendente dal 1957 | no |
| `URSS` | Unione Sovietica | Rappresenta il territorio della Russia (RSFSR) entro i confini attuali; le altre repubbliche sovietiche sono entità separate sulla mappa — confini da verificare. Comprende l'exclave di Kaliningrad (sovietica dal 1945). | sì |

**Note sulle singole unità** (`UNIT_NOTES`, mostrate nella riga «Unità presenti»):

| Codice | Unità | Testo | Dice «da verificare» |
|---|---|---|---|
| `FRG_11` | Berlino Ovest (Germania Ovest) | Guarnigioni alleate (USA/UK/Francia) — da verificare nel dettaglio | sì |
| `GDR_15` | Berlino Est (Germania Est) | Guarnigione sovietica — da verificare nel dettaglio | sì |

**Note scritte nelle province degli Stati senza suddivisioni** (ultimo argomento di `mkMain`, mostrate nella riga «Unità presenti»):

| Testo | Province | Quali | Dice «da verificare» |
|---|---|---|---|
| Unità territoriale iniziale; parametri ludici provvisori. | 79 | Capo Verde, Guinea portoghese, Regione equatoriale spagnola, Gambia, Repubblica del Mali, Senegal, Dahomey, Mauritania, Niger, Costa d’Avorio, Guinea, Alto Volta, Liberia, Sierra Leone, Togo, Repubblica del Camerun, Camerun britannico, Nigeria, Gabon, Repubblica Centrafricana, Ciad, Congo (Brazzaville), Uganda, Kenya, Tanganica, Zanzibar, Repubblica Somala, Costa francese dei Somali, Etiopia, Angola, Africa del Sud-Ovest, Basutoland, Bechuanaland, Swaziland, Comore, Riunione, Mauritius, Marocco, Sahara spagnolo, Algeria, Tunisia, Regione egiziana della RAU, São Tomé e Príncipe, Seychelles, Sant’Elena, Ascensione e Tristan da Cunha, Ifni, Ceuta, Melilla, Terre australi francesi (isole), Isole sparse francesi dell’Oceano Indiano, Nuova Guinea olandese, Nuova Caledonia, Isole Salomone britanniche, Figi, Tonga, Samoa occidentali, Nauru, Guam, Samoa americane, Gilbert ed Ellice, Nuove Ebridi, Isole Cook, Niue, Tokelau, Pitcairn, Wallis e Futuna, Norfolk, Isola di Natale, Isole Cocos (Keeling), Isole minori statunitensi del Pacifico, Isola di Pasqua, Guyana britannica, Suriname, Guyana francese, Isole Falkland, Clipperton, Canton ed Enderbury, Isole Ashmore e Cartier, Isole Heard e McDonald | no |
| Dettagli storici da verificare. | 29 | Guinea portoghese, Gambia, Niger, Costa d’Avorio, Guinea, Alto Volta, Liberia, Togo, Gabon, Repubblica Centrafricana, Ciad, Congo (Brazzaville), Uganda, Kenya, Costa francese dei Somali, Basutoland, Tunisia, Nuova Caledonia, Isole Salomone britanniche, Figi, Guam, Samoa americane, Isole Cook, Niue, Tokelau, Pitcairn, Norfolk, Isola di Natale, Isole Cocos (Keeling) | sì |
| Stato indipendente | 19 | Repubblica del Mali, Senegal, Dahomey, Mauritania, Niger, Costa d’Avorio, Guinea, Alto Volta, Liberia, Togo, Repubblica del Camerun, Nigeria, Gabon, Repubblica Centrafricana, Ciad, Congo (Brazzaville), Repubblica Somala, Marocco, Tunisia | no |
| Repubblica dell’URSS nel 1960, non firmataria autonoma del Patto di Varsavia (fonte nella scheda); separazione sulla mappa = convenzione di gioco | 11 | Ucraina, Bielorussia, Moldavia, Georgia, Armenia, Azerbaigian, Kazakistan, Uzbekistan, Turkmenistan, Tagikistan, Kirghizistan | no |
| Colonia britannica | 6 | Mauritius, Seychelles, Figi, Gilbert ed Ellice, Guyana britannica, Isole Falkland | no |
| Protettorato britannico | 5 | Uganda, Zanzibar, Bechuanaland, Swaziland, Isole Salomone britanniche | no |
| Provincia d’oltremare portoghese | 4 | Capo Verde, Guinea portoghese, Angola, São Tomé e Príncipe | no |
| Colonia e protettorato britannici | 3 | Gambia, Sierra Leone, Kenya | no |
| Marcatori insulari convenzionali. | 3 | São Tomé e Príncipe, Seychelles, Sant’Elena, Ascensione e Tristan da Cunha | no |
| RSS sotto controllo sovietico; annessione non universalmente riconosciuta (fonte nella scheda); separazione sulla mappa = convenzione di gioco | 3 | Estonia, Lettonia, Lituania | no |
| Stato protetto britannico nel 1960 (fonte nella scheda); status, non alleanza | 3 | Stati della Tregua (Emirati Arabi Uniti), Qatar, Bahrein | no |
| Territorio d’oltremare francese | 3 | Costa francese dei Somali, Comore, Nuova Caledonia | no |
| Territorio esterno australiano | 3 | Norfolk, Isola di Natale, Isole Cocos (Keeling) | no |
| Città sotto sovranità spagnola | 2 | Ceuta, Melilla | no |
| Colonia britannica e dipendenze | 2 | Sant’Elena, Ascensione e Tristan da Cunha, Pitcairn | no |
| Dipartimento d’oltremare francese | 2 | Riunione, Guyana francese | no |
| Dipendenza neozelandese | 2 | Isole Cook, Niue | no |
| Non Stato autonomo; marcatore convenzionale. | 2 | Ceuta, Melilla | no |
| Territorio fiduciario ONU sotto amministrazione britannica | 2 | Camerun britannico, Tanganica | no |
| Territorio non incorporato degli Stati Uniti | 2 | Guam, Samoa americane | no |
| Accorpate in un’unica unità di gioco; sede comune da verificare. | 1 | Regione equatoriale spagnola | sì |
| Amministrata dal Regno Unito, non Stato indipendente. | 1 | Guyana britannica | no |
| Amministrate dal Regno Unito, rivendicate dall’Argentina. Il disegno include la Georgia del Sud. | 1 | Isole Falkland | no |
| Amministrazione effettiva australiana; nessuna capitale ufficiale presunta. | 1 | Nauru | no |
| Atto del 1933, territorio esterno; amministrazione puntuale da verificare. | 1 | Isole Ashmore e Cartier | sì |
| Atto del 1953, art. 3 e allegato; isole subantartiche nell’Oceano Indiano, non continente antartico. | 1 | Isole Heard e McDonald | no |
| Autonomo negli affari interni, parte del Regno dei Paesi Bassi. | 1 | Suriname | no |
| Colonie britanniche fino al 1963 | 1 | Borneo Britannico (Sarawak e Nord Borneo) | no |
| Condominio anglo-francese | 1 | Nuove Ebridi | no |
| Condominio anglo-statunitense | 1 | Canton ed Enderbury | no |
| Confini attuali usati come approssimazione (nel 1960 le alture del Golan erano siriane) — da verificare | 1 | Israele | sì |
| Crozet, Kerguelen, Saint-Paul e Amsterdam; Terre Adélie in Antartide fuori mappa. Le isole sparse non ne facevano parte nel 1960. | 1 | Terre australi francesi (isole) | no |
| Dal 1 ottobre 1960; esclude il Camerun britannico. | 1 | Nigeria | no |
| Dal 22 settembre 1960; non Federazione del Mali. | 1 | Repubblica del Mali | no |
| Dal 28 novembre 1960; non ancora membro ONU. | 1 | Mauritania | no |
| Decreto 60-555, art. 1, in vigore dal 14 giugno 1960. Sovranità rivendicata e status contestati da approfondire; non parte delle TAAF fino al 2007. | 1 | Isole sparse francesi dell’Oceano Indiano | no |
| Dipartimenti francesi in guerra d’indipendenza | 1 | Algeria | no |
| Distinzione capitale ufficiale e sede effettiva da verificare. | 1 | Dahomey | sì |
| Divisione dal Vietnam del Nord al 17° parallelo (approssimata) | 1 | Vietnam del Sud | no |
| Divisione dal Vietnam del Sud al 17° parallelo (approssimata) | 1 | Vietnam del Nord | no |
| Esclude il Camerun britannico. | 1 | Repubblica del Camerun | no |
| Esclude Sahara spagnolo e Ifni. | 1 | Marocco | no |
| Impero indipendente con federazione eritrea | 1 | Etiopia | no |
| Include Cabinda. | 1 | Angola | no |
| Include la Crimea, passata dalla RSFSR alla RSS Ucraina nel 1954 | 1 | Ucraina | no |
| Include Mayotte, non Stato indipendente. | 1 | Comore | no |
| Include Rodrigues e Chagos (non ancora BIOT). Isole minori da verificare. | 1 | Mauritius | sì |
| Indipendenza nel 1961. | 1 | Sierra Leone | no |
| Indipendenza nel 1962; marcatori. | 1 | Samoa occidentali | no |
| Indipendenza successiva; non Tanzania. | 1 | Tanganica | no |
| Isole sotto autorità del ministro francese d’oltremare | 1 | Isole sparse francesi dell’Oceano Indiano | no |
| La sede amministrativa non è nel territorio. | 1 | Bechuanaland | no |
| L’Eritrea è federata, non annessa né indipendente. | 1 | Etiopia | no |
| Mandato della Società delle Nazioni amministrato dall’Unione Sudafricana | 1 | Africa del Sud-Ovest | no |
| Marcatore convenzionale, limite territoriale da verificare. | 1 | Ifni | sì |
| Marcatore di isola disabitata; classificazione amministrativa puntuale da verificare. | 1 | Clipperton | sì |
| Non annesso e non territorio fiduciario ONU; mandato contestato. | 1 | Africa del Sud-Ovest | no |
| Non confondere con colonia Gilbert ed Ellice; la serie statistica ONU del 1964 le aggrega. | 1 | Canton ed Enderbury | no |
| Non Kiribati e Tuvalu indipendenti; marcatori esemplificativi. | 1 | Gilbert ed Ellice | no |
| Non Vanuatu indipendente, amministrazione congiunta. | 1 | Nuove Ebridi | no |
| Paese autonomo del Regno dei Paesi Bassi | 1 | Suriname | no |
| Parte del Cile; stato amministrativo puntuale da verificare. | 1 | Isola di Pasqua | sì |
| Parte della Francia, non colonia indipendente. | 1 | Riunione | no |
| Parte della Francia, non Stato indipendente. | 1 | Guyana francese | no |
| Parti settentrionale e meridionale distinte, accorpate in questa unità; sede settentrionale da verificare. Non territorio camerunese indipendente nel 1960. | 1 | Camerun britannico | sì |
| Possedimenti insulari statunitensi | 1 | Isole minori statunitensi del Pacifico | no |
| Possedimento francese | 1 | Clipperton | no |
| Protettorati sotto amministrazione francese | 1 | Wallis e Futuna | no |
| Province spagnole di Fernando Poo e Río Muni | 1 | Regione equatoriale spagnola | no |
| Provincia spagnola | 1 | Ifni | no |
| Provincia spagnola del Sahara | 1 | Sahara spagnolo | no |
| Regione meridionale della Repubblica Araba Unita | 1 | Regione egiziana della RAU | no |
| Regno autonomo sotto protezione; non colonia né alleanza formale. Marcatori. | 1 | Tonga | no |
| Regno di Tonga sotto protezione britannica | 1 | Tonga | no |
| Sede amministrativa; sede reale distinta da verificare. | 1 | Swaziland | sì |
| Separato dalla Federazione del Mali nell’agosto 1960. | 1 | Senegal | no |
| Sovranità contestata dall’Indonesia; non provincia indonesiana nel 1960. | 1 | Nuova Guinea olandese | no |
| Sovranità portoghese, non Stato indipendente. | 1 | Capo Verde | no |
| Sovranità rivendicata e lotta indipendentista; confini de iure nella serie, controllo effettivo non ricostruito. | 1 | Algeria | no |
| Stato autonomo dal 1959, con difesa ed esteri sotto autorità britannica (fonte nella scheda) | 1 | Singapore | no |
| Stato protetto britannico fino al 1984 (fonte nella scheda) | 1 | Brunei | no |
| Status contestato; non integrato nel Marocco. | 1 | Sahara spagnolo | no |
| Status preciso e sede da verificare: territorio d’oltremare dal 1961. | 1 | Wallis e Futuna | sì |
| Territorio amministrato dalla Nuova Zelanda | 1 | Tokelau | no |
| Territorio australiano delle isole Heard e McDonald | 1 | Isole Heard e McDonald | no |
| Territorio australiano di Ashmore e Cartier | 1 | Isole Ashmore e Cartier | no |
| Territorio britannico | 1 | Basutoland | no |
| Territorio cileno | 1 | Isola di Pasqua | no |
| Territorio d’oltremare autonomo amministrato dalla Francia | 1 | Terre australi francesi (isole) | no |
| Territorio fiduciario ONU (Australia, Nuova Zelanda e Regno Unito) | 1 | Nauru | no |
| Territorio fiduciario ONU sotto amministrazione neozelandese | 1 | Samoa occidentali | no |
| Territorio olandese | 1 | Nuova Guinea olandese | no |
| Unione dell’ex Somaliland britannico e dell’ex Somalia fiduciaria italiana, 1 luglio 1960. | 1 | Repubblica Somala | no |
| Unita alla Siria (regione settentrionale); unità di gioco non seconda sovranità; Gaza non ricostruita. | 1 | Regione egiziana della RAU | no |
| Wake, Midway, Johnston, Palmyra, Jarvis, Baker, Howland e Kingman; non unità sovrana, marcatori convenzionali. | 1 | Isole minori statunitensi del Pacifico | no |
| Yemen e Yemen del Sud non sono distinti sulla mappa: un'unica provincia | 1 | Yemen | no |
| Zanzibar e Pemba; non ancora unito al Tanganica. | 1 | Zanzibar | no |
<!-- CENSIMENTO note-territori FINE -->

## 5. Dati calcolati o tecnici

- **Province confinanti** (`PROV_ORDER` e `ADJ`). Calcolate dalle forme sulla mappa: due province dello stesso Stato confinano se le loro celle si toccano; fra Stati diversi se i contorni sono a meno di circa 9 unità di mappa (contano una costa o uno stretto); una provincia rimasta senza vicini (un'isola) è collegata alle due più vicine. Livello: calcolato, non è un'informazione storica. Servono alla regola dei confini: una provincia passa solo a uno Stato che già ne tiene una confinante ([`METODOLOGIA.md`](METODOLOGIA.md)).
- **Le due ali del Pakistan** (`WING_UNITS`). Le divisioni si assegnano all'ala occidentale o orientale con la posizione nell'elenco alfabetico del file (fino alla 14 ovest, dopo est): è una deduzione, da verificare ([`FONTI.md`](FONTI.md)).
- **Salvataggi vecchi** (`LEGACY`). Dice in quali province nuove si sono trasformate 59 delle 95 province della mappa precedente (quelle poi suddivise in unità regionali, più le vecchie regioni tedesche, che non hanno un corrispondente), per aprire i vecchi salvataggi; le altre province della mappa precedente che esistono ancora conservano il loro identificativo. È tecnico; l'assegnazione è un'approssimazione.

## 6. Testi e valori di gioco (non sono dati storici)

- **Premessa dello scenario fisso** (`COLD_WAR_PREMISE`). Due frasi sulla Guerra Fredda (blocchi, paesi non allineati, tensioni alte senza conflitto diretto) che la pagina dà all'AI insieme alla data «31 dicembre 1960». È un riassunto scritto dal prototipo, non una fonte: le conseguenze che l'AI racconta sono finzione.
- **Riconoscimento degli Stati citati** (`COUNTRY_ALIASES`, `GENERIC_WORDS`). Parole usate per capire quali Stati nomina un'azione. Scelta del progetto.
- **Segnaposto** (`MARKER_TYPES` e `MARKER_ALIASES`). I tipi di segnaposto sulla mappa (truppe, base, flotta…), le parole alternative che l'AI può usare per indicarli e i limiti di numero. Scelta del progetto.
- **Statistiche del pannello di gioco** (Stabilità, Economia, Esercito, Prestigio). Partono da 50 per ogni nazione e le cambia l'AI: sono valori di gioco, non misure storiche.
- **Regole delle relazioni fra gli Stati** (`REL_BANDS`, `MAX_REL_CHANGES`, `REL_STEP_MAX`, `REL_CONQUEST`, `REL_OCCUPATION`, `REL_DRIFT`, `JUMP_MONTHS`). Le otto fasce da «Ostilità aperta» a «Molto strette», il massimo di 12 voci e di ±30 punti per coppia in un turno, i costi dei territori che passano di mano (−10 il primo, −2 ogni altro, tetto −20) o sono occupati (−6, −1, tetto −12), il ritorno lento ai valori di partenza (4% dello scarto al mese, almeno un punto) e quanti mesi vale ogni salto di tempo. Sono scelte di gioco e numeri provvisori: non misurano nulla di storico e si possono cambiare. Vedi [`RELAZIONI.md`](RELAZIONI.md).
- **Proiezione della mappa** (`MAPPROJ`). Le costanti che legano longitudine e latitudine al disegno: tecniche.

## 7. Dati che stanno altrove

- **Contorni, etichette e forme della mappa** (`window.MAP_SVG`, nel primo script della pagina): [`CONFINI-MAPPA.md`](CONFINI-MAPPA.md) e [`ATTRIBUZIONI.md`](../ATTRIBUZIONI.md).
- **Popolazione, fonti e status**: `src/data/population_1960.json` (la pagina ne porta una copia identica): [`FONTI.md`](FONTI.md), [`STATUS-1960.md`](STATUS-1960.md) e [`data-notes-population-1960.md`](data-notes-population-1960.md).

## Dove si vede nel gioco, e se è segnato come non verificato

| Dato | Dove si vede | La pagina dice che non è verificato? |
|---|---|---|
| Nome dello Stato | ovunque | no |
| Capitale | scheda: riga «Capoluogo» (province degli Stati senza suddivisioni) e riga «Capitale del proprietario» (le altre) | sì: «(non verificato)» / «(non verificata)», salvo dove il testo dice già «da verificare»; per le unità regionali il «Capoluogo» dice «da verificare» e le note ripetono che il capoluogo non è nei file; la nota «Capitale e alleanza: fonte e verifica» dà fonte e avvertenze |
| Etichetta politico-militare | scheda: «Status o alleanza del proprietario»; legenda; richiesta all’AI | sì: stato di verifica per record; natura distinta in scheda e prompt |
| Colore | mappa | non è un dato storico |
| Tipo di unità, posizione nel file, forma sulla mappa | scheda | sì: la forma è «approssimata, non storica», e la nota sotto la mappa dice che i confini interni non sono storici |
| Valutazioni | scheda | sì: «(provvisorio)» |
| Note | scheda («Note sulla suddivisione» e «Unità presenti») | molte dicono «da verificare» (vedi le tabelle sopra) |
| Province confinanti | scheda («Confinanti») | no: è un calcolo, non un dato storico |

## Le repubbliche sovietiche

Sulla mappa le 14 repubbliche sovietiche rimangono entità separate e giocabili (convenzione scelta dall’autore il 3 novembre 2026). Non erano firmatarie autonome del Patto di Varsavia; l’annessione baltica non era universalmente riconosciuta. Fonti: registri RSS_STATUS_1960 e BALTICO_STATUS_1960; nessun dato demografico proprio è stato inventato.

## Difetti noti nei testi

Non corretti qui (questo documento non cambia la pagina):

1. La nota sull’estensione dell’URSS ora distingue la riserva sui confini dalla frase su Kaliningrad. I confini restano da verificare.
2. La riga «Unità presenti» della scheda mostra le note storiche delle province, non unità militari: l'etichetta è fuorviante (la riga era pensata per le unità).

## Da fare, in ordine di importanza

1. **Completare le 2 capitali e 2 etichette ancora aperte**, con le ragioni e fonti già consultate nell’inventario.
2. **Controllare le date scritte nelle note** (per esempio la Crimea nel 1954, la Cisgiordania nel 1950) e i testi di `COUNTRY_NOTES`.
3. Correggere l’etichetta fuorviante «Unità presenti» in un intervento separato.

## Come si tiene aggiornato

- Le tabelle generate si aggiornano con `npm run censimento` (`node scripts/censimento-dati.js`); `npm run censimento:controlla` controlla senza scrivere. Si lancia ogni volta che si cambiano il file degli Stati o, nella pagina, unità regionali, valutazioni o note. Se ci si dimentica, `node --test` si ferma e dice come rimediare.
- Se si cambia `src/data/states_1960.json`, la copia nella pagina si aggiorna con `npm run dati:incorpora` (`node scripts/incorpora-stati.js`; lo stesso comando aggiorna anche la copia della popolazione); `npm run dati:controlla` controlla senza scrivere. Poi si lancia `npm run censimento`, perché le tabelle di questo documento si leggono dalla copia nella pagina. Se ci si dimentica, `tests/stati-pagina.test.js` si ferma e dice come rimediare.
- La prova `tests/dati-incorporati.test.js` controlla anche che ogni tabella di dati della pagina sia nominata in questo documento, che i colori degli Stati siano tutti diversi, che ogni provincia abbia un proprietario noto e che le province confinanti siano coerenti. Il file degli Stati ha le sue prove: `tests/stati.test.js` (schema, fonti, nessun valore «verificato» senza fonte vera), `tests/stati-pagina.test.js` (copia nella pagina, strumento, niente dati scritti a mano) e `tests/browser/t17_stati.js` (la scheda di ogni provincia, la legenda, i guasti messi apposta).
- Se si aggiunge alla pagina una nuova tabella di dati, va descritta qui (sezione, da dove viene, livello) e il suo nome va aggiunto all'elenco in `tests/dati-incorporati.test.js`.

### Lotto province Africa/Oceania (v41 sperimentale, uso privato)

Le tre tabelle nuove, `PROVINCE_1960_AUDIT` (fonti, livello, perimetro approssimato, sede candidata e controllo storico), `PROVINCE_1960_PARENT` (vecchio ID → nuove unità, senza ripartizione automatica di salvataggi) e `PROVINCE_1960_LINKS` (natura dei confini/passaggi), sono generate da `scripts/integra-province-1960.py` a partire da `src/data/province-plan-1960.json` e `src/data/province-geometry-private-1960.json`. Le note di queste unità non sono nel CSV originario e non appartengono a `COUNTRY_NOTES`. I buchi dei poligoni sono in `window.MAP_SVG.provinceHoles`. I poligoni derivati dai contorni CShapes restano CC BY-NC-SA 4.0. Nessuna popolazione provinciale attribuita; il totale dell’entità d'origine non è la popolazione della provincia. Le valutazioni ludiche provvisorie restano 50/100 e non alimentano l'economia con statistiche fittizie.
