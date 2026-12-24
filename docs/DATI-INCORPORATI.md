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
| Stati | `states_1960.json` | 174 |
| Stati giocabili (`playable: true`) | `states_1960.json` | 164 |
| Capitali verificate su una fonte (`capital_verified`) | `states_1960.json` | 84 su 174 |
| Etichette politico-militari verificate su una fonte (`alliance_verified`) | `states_1960.json` | 98 su 174 |
| Province in tutto | `provinces` | 1.111 |
| Province di Stati senza suddivisioni | `provinces` (`mkMain`) | 127 |
| Unità regionali | `REGION_UNITS` | 984 |
| Stati suddivisi in unità regionali | `REGION_UNITS` | 47 |
| Tipi di unità (provincia, distretto, Land…) | `REGION_TYPES` | 39 |
| Modi in cui è stato trovato il punto di un'unità | `REGION_METHODS` | 7 |
| Stati con una nota sull'estensione | `TERRITORY_NOTES` | 7 |
| Unità con una nota | `UNIT_NOTES` | 2 |
| Stati suddivisi con le note dei file | `COUNTRY_NOTES` | 47 |
| Stati non suddivisi con la spiegazione del perché | `SINGLE_NOTES` | 11 |
| Province con l'elenco dei vicini | `PROV_ORDER` | 1.111 |
| Coppie di province confinanti | `ADJ` | 3.110 |
| Vecchi identificativi di province (salvataggi precedenti) | `LEGACY` | 59 |
| Divisioni del Pakistan: ala occidentale / ala orientale | `WING_UNITS` | 9 / 3 |

Forma sulla mappa delle unità regionali (`REGION_KINDS`):

| Forma | Come la descrive la scheda | Unità |
|---|---|---|
| `cell` | cella calcolata dal punto del file: confine approssimato, non storico | 939 |
| `marker` | marcatore convenzionale (isola o unità senza contorno) | 24 |
| `blob` | forma disegnata a mano (non è un confine reale) | 2 |
| `disc` | cerchio convenzionale (città) | 19 |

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
| Status amministrativo da verificare | 49 | `AGO`, `ASM`, `BAS`, `BEC`, `CCK`, `CEN`, `CEU`, `CLP`, `COK`, `COM`, `CPV`, `CXR`, `DJI`, `DZA`, `FJI`, `GEL`, `GMB`, `GNB`, `GNQ`, `GUM`, `HAW`, `IFN`, `KEN`, `MEL`, `MOZ`, `MUS`, `NCL`, `NFK`, `NHB`, `NIU`, `PCN`, `PYF`, `RAP`, `REU`, `RHF`, `SAH`, `SHL`, `SLB`, `SLE`, `STP`, `SWA`, `SWZ`, `SYC`, `TKL`, `TON`, `UGA`, `USI`, `WLF`, `ZNZ` |
| Alleanze e orientamento da verificare | 26 | `CAF`, `CIV`, `CMR`, `COD`, `COG`, `DAH`, `ETH`, `GAB`, `GHA`, `GIN`, `LBR`, `LBY`, `MAR`, `MDG`, `MLI`, `MRT`, `NER`, `NGA`, `SDN`, `SEN`, `SOM`, `TCD`, `TGO`, `TUN`, `VOL`, `ZAF` |
| NATO | 13 | `BEL`, `DNK`, `FRA`, `FRG`, `GBR`, `GRC`, `ISL`, `ITA`, `LUX`, `NLD`, `NOR`, `PRT`, `TUR` |
| RSS dell’URSS (non membro autonomo del Patto di Varsavia) | 11 | `ARM`, `AZE`, `BLR`, `GEO`, `KAZ`, `KGZ`, `MDA`, `TJK`, `TKM`, `UKR`, `UZB` |
| Patto di Varsavia | 8 | `ALB`, `BGR`, `GDR`, `HUN`, `POL`, `ROU`, `TCH`, `URSS` |
| Non allineata | 7 | `AFG`, `IDN`, `IND`, `KHM`, `LKA`, `MMR`, `YUG` |
| Lega araba (appartenenza politica) | 5 | `IRQ`, `JOR`, `LBN`, `SAU`, `YEM` |
| Stato protetto britannico | 4 | `BHR`, `BRN`, `KWT`, `QAT` |
| Alleata USA | 3 | `JPN`, `KOR`, `TWN` |
| Blocco comunista | 3 | `MNG`, `PRK`, `VNN` |
| RSS sotto controllo sovietico (annessione non universalmente riconosciuta) | 3 | `EST`, `LTU`, `LVA` |
| ANZUS e SEATO | 2 | `AUS`, `NZL` |
| Colonia britannica | 2 | `BRB`, `HKG` |
| Colonia portoghese | 2 | `MAC`, `TLS` |
| SEATO | 2 | `PHL`, `THA` |
| Territorio fiduciario ONU sotto amministrazione britannica | 2 | `BCM`, `TAN` |
| Accordi di Madrid con USA (cooperazione militare, non NATO) | 1 | `ESP` |
| Accordo di assistenza con il Regno Unito (1958) | 1 | `OMN` |
| Alleanza sino-sovietica (trattato del 1950) | 1 | `CHN` |
| Alleata del Regno Unito | 1 | `MYS` |
| CENTO | 1 | `IRN` |
| Isole sotto autorità del ministro francese d’oltremare | 1 | `EPR` |
| Neutralità e trattato di assistenza condizionata con URSS (1948) | 1 | `FIN` |
| Neutralità militare (non NATO; orientamento occidentale) | 1 | `IRL` |
| Neutralità permanente | 1 | `CHE` |
| Neutralità permanente (legge del 1955) | 1 | `AUT` |
| Non allineamento militare in pace; neutralità in guerra | 1 | `SWE` |
| Orientamento da verificare | 1 | `ISR` |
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
| `SWA` | Africa del Sud-Ovest | Windhoek (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `ALB` | Albania | Tirana | Patto di Varsavia | sì / sì | 26 | 30/45/35 | — |
| `DZA` | Algeria | Algeri (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `VOL` | Alto Volta | Ouagadougou (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `AGO` | Angola | Luanda (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `SAU` | Arabia Saudita | Riyad | Lega araba (appartenenza politica) | sì / sì | 1 | 35/60/75 | — |
| `ARM` | Armenia | Erevan | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 35/50/40 | — |
| `AUS` | Australia | Canberra | ANZUS e SEATO | sì / sì | 1 | 50/50/50 | — |
| `AUT` | Austria | Vienna | Neutralità permanente (legge del 1955) | sì / sì | 9 | 55/68/40 | — |
| `AZE` | Azerbaigian | Baku | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 35/50/40 | — |
| `BHR` | Bahrein | Manama | Stato protetto britannico | sì / sì | 1 | 35/50/40 | — |
| `BAS` | Basutoland | Maseru (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `BEC` | Bechuanaland | Mafeking (sede esterna) (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `BEL` | Belgio | Bruxelles | NATO | sì / sì | 9 | 60/65/55 | — |
| `BTN` | Bhutan | Thimphu / Punakha (data e natura del trasferimento da verificare) | Trattato di amicizia con India (1949; guida negli affari esteri) | no / sì | 7 | 35/50/40 | capitale |
| `BLR` | Bielorussia | Minsk | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 40/50/45 | — |
| `MMR` | Birmania | Rangoon (oggi Yangon) | Non allineata | sì / sì | 12 | 35/50/40 | — |
| `BRB` | Borneo Britannico (Sarawak e Nord Borneo) | Kuching (Sarawak); Jesselton (Borneo Settentrionale) | Colonia britannica | sì / sì | 1 | 35/50/40 | — |
| `BRN` | Brunei | Brunei Town (oggi Bandar Seri Begawan) | Stato protetto britannico | sì / sì | 1 | 35/50/40 | — |
| `BGR` | Bulgaria | Sofia | Patto di Varsavia | sì / sì | 30 | 45/55/45 | — |
| `KHM` | Cambogia | Phnom Penh | Non allineata | sì / sì | 14 | 35/50/40 | — |
| `BCM` | Camerun britannico | Buea (parte meridionale) (da verificare) | Territorio fiduciario ONU sotto amministrazione britannica | no / sì | 1 | 50/50/50 | capitale |
| `CEN` | Canton ed Enderbury | Nessuna sede comune accertata (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `CPV` | Capo Verde | Praia (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `TCH` | Cecoslovacchia | Praga | Patto di Varsavia | sì / sì | 11 | più valori (2) | — |
| `CEU` | Ceuta | Ceuta (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `LKA` | Ceylon | Colombo | Non allineata | sì / sì | 1 | 35/50/40 | — |
| `TCD` | Ciad | Fort-Lamy (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `CHN` | Cina | Pechino | Alleanza sino-sovietica (trattato del 1950) | sì / sì | 28 | 45/55/90 | — |
| `CYP` | Cipro | Nicosia | Trattato di alleanza con Grecia e Turchia | sì / sì | 6 | 45/50/55 | — |
| `CLP` | Clipperton | Nessuna sede accertata (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `COM` | Comore | Dzaoudzi (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `COG` | Congo (Brazzaville) | Brazzaville (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `COD` | Congo (Léopoldville) | Léopoldville (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `PRK` | Corea del Nord | Pyongyang (sede effettiva; Seul capitale costituzionale) | Blocco comunista | sì / sì | 13 | 40/55/65 | — |
| `KOR` | Corea del Sud | Seul | Alleata USA | sì / sì | 10 | 45/40/70 | — |
| `CIV` | Costa d’Avorio | Abidjan (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `DJI` | Costa francese dei Somali | Gibuti (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `DAH` | Dahomey | Porto-Novo / Cotonou (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `DNK` | Danimarca | Copenaghen | NATO | sì / sì | 22 | 55/68/45 | — |
| `EST` | Estonia | Tallinn | RSS sotto controllo sovietico (annessione non universalmente riconosciuta) | sì / sì | 1 | 40/50/55 | — |
| `ETH` | Etiopia | Addis Abeba (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `RHF` | Federazione della Rhodesia e del Nyasaland | Salisbury (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `FJI` | Figi | Suva (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `PHL` | Filippine | Quezon City (capitale ufficiale dal 1948 al 1976; molte funzioni di governo restavano a Manila) | SEATO | sì / sì | 54 | 40/55/55 | — |
| `FIN` | Finlandia | Helsinki | Neutralità e trattato di assistenza condizionata con URSS (1948) | sì / sì | 12 | 45/60/50 | — |
| `FRA` | Francia | Parigi | NATO | sì / sì | 21 | 58/70/75 | — |
| `GAB` | Gabon | Libreville (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `GMB` | Gambia | Bathurst (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `GEO` | Georgia | Tbilisi | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 35/50/40 | — |
| `GDR` | Germania Est | Berlino Est (capitale per la RDT; non riconosciuta dalle potenze occidentali) | Patto di Varsavia | sì / sì | 15 | più valori (2) | — |
| `FRG` | Germania Ovest | Bonn (capitale provvisoria dal 1949) | NATO | sì / sì | 11 | più valori (2) | — |
| `GHA` | Ghana | Accra (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `JPN` | Giappone | Tokyo | Alleata USA | sì / sì | 46 | 75/70/80 | — |
| `GEL` | Gilbert ed Ellice | Tarawa (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `JOR` | Giordania | Amman | Lega araba (appartenenza politica) | sì / sì | 8 | 35/50/40 | — |
| `GRC` | Grecia | Atene | NATO | sì / sì | 49 | 45/55/60 | — |
| `GUM` | Guam | Agana (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `GIN` | Guinea | Conakry (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `GNB` | Guinea portoghese | Bissau (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `HAW` | Hawaii | Honolulu (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `HKG` | Hong Kong | Victoria | Colonia britannica | sì / sì | 1 | 65/60/55 | — |
| `IFN` | Ifni | Sidi Ifni (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `IND` | India | Nuova Delhi | Non allineata | sì / sì | 18 | 40/60/80 | — |
| `IDN` | Indonesia | Giacarta | Non allineata | sì / sì | 21 | 35/50/65 | — |
| `IRN` | Iran | Teheran | CENTO | sì / sì | 1 | 40/55/75 | — |
| `IRQ` | Iraq | Baghdad | Lega araba (appartenenza politica) | sì / sì | 10 | 40/40/65 | — |
| `IRL` | Irlanda | Dublino | Neutralità militare (non NATO; orientamento occidentale) | sì / sì | 27 | 45/65/25 | — |
| `ISL` | Islanda | Reykjavík | NATO | sì / sì | 23 | 40/70/50 | — |
| `CXR` | Isola di Natale | Flying Fish Cove (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `RAP` | Isola di Pasqua | Hanga Roa (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `ACI` | Isole Ashmore e Cartier | Nessuna sede accertata (da verificare) | Territorio australiano di Ashmore e Cartier | no / sì | 1 | 50/50/50 | capitale |
| `CCK` | Isole Cocos (Keeling) | West Island (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `COK` | Isole Cook | Avarua (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `HMI` | Isole Heard e McDonald | Nessuna sede accertata (da verificare) | Territorio australiano delle isole Heard e McDonald | no / sì | 1 | 50/50/50 | capitale |
| `USI` | Isole minori statunitensi del Pacifico | Nessuna sede comune accertata (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `SLB` | Isole Salomone britanniche | Honiara (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `EPR` | Isole sparse francesi dell’Oceano Indiano | Sede amministrativa da verificare | Isole sotto autorità del ministro francese d’oltremare | no / sì | 1 | 50/50/50 | capitale |
| `ISR` | Israele | Gerusalemme (sede del governo; status contestato; ambasciate a Tel Aviv) | Orientamento da verificare | sì / no | 1 | 60/65/70 | alleanza |
| `ITA` | Italia | Roma | NATO | sì / sì | 19 | 55/55/60 | — |
| `YUG` | Iugoslavia | Belgrado | Non allineata | sì / sì | 8 | più valori (4) | — |
| `KAZ` | Kazakistan | Alma-Ata (oggi Almaty) | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 45/50/60 | — |
| `KEN` | Kenya | Nairobi (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `KGZ` | Kirghizistan | Frunze (oggi Biškek) | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 35/50/40 | — |
| `KWT` | Kuwait | Kuwait City | Stato protetto britannico | sì / sì | 1 | 45/60/60 | — |
| `LAO` | Laos | Vientiane (capitale amministrativa; Luang Prabang residenza reale) | Protocollo SEATO (territorio designato; non membro) | sì / sì | 1 | 35/50/40 | — |
| `LVA` | Lettonia | Riga | RSS sotto controllo sovietico (annessione non universalmente riconosciuta) | sì / sì | 1 | 40/50/50 | — |
| `LBN` | Libano | Beirut | Lega araba (appartenenza politica) | sì / sì | 1 | 35/50/40 | — |
| `LBR` | Liberia | Monrovia (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `LTU` | Lituania | Vilnius | RSS sotto controllo sovietico (annessione non universalmente riconosciuta) | sì / sì | 1 | 40/50/45 | — |
| `LUX` | Lussemburgo | Lussemburgo | NATO | sì / sì | 3 | 55/70/30 | — |
| `MAC` | Macao | Macao (capitale della provincia portoghese) | Colonia portoghese | sì / sì | 1 | 35/50/40 | — |
| `MYS` | Malaya (Federazione della Malesia) | Kuala Lumpur | Alleata del Regno Unito | sì / sì | 11 | 45/60/50 | — |
| `MAR` | Marocco | Rabat (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `MRT` | Mauritania | Nouakchott (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `MUS` | Mauritius | Port Louis (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `MEL` | Melilla | Melilla (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `MDA` | Moldavia | Kishinev (oggi Chișinău) | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 35/45/35 | — |
| `MNG` | Mongolia | Ulan Bator | Blocco comunista | sì / sì | 19 | 35/50/40 | — |
| `MOZ` | Mozambico | Lourenço Marques (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `NRU` | Nauru | Sede amministrativa da verificare | Territorio fiduciario ONU (Australia, Nuova Zelanda e Regno Unito) | no / sì | 1 | 50/50/50 | capitale |
| `NPL` | Nepal | Kathmandu | Trattato di pace e amicizia con India (1950) | sì / sì | 1 | 35/50/40 | — |
| `NER` | Niger | Niamey (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `NGA` | Nigeria | Lagos (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `NIU` | Niue | Alofi (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `NFK` | Norfolk | Kingston (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `NOR` | Norvegia | Oslo | NATO | sì / sì | 20 | 50/65/45 | — |
| `NCL` | Nuova Caledonia | Nouméa (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `WNG` | Nuova Guinea olandese | Hollandia (da verificare) | Territorio olandese | no / sì | 1 | 50/50/50 | capitale |
| `NZL` | Nuova Zelanda | Wellington | ANZUS e SEATO | sì / sì | 1 | 50/50/50 | — |
| `NHB` | Nuove Ebridi | Port Vila (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `OMN` | Oman | Mascate | Accordo di assistenza con il Regno Unito (1958) | no / sì | 1 | 35/50/40 | — |
| `NLD` | Paesi Bassi | Amsterdam (capitale riconosciuta dal 1814; governo e parlamento all'Aia) | NATO | sì / sì | 11 | 60/65/50 | — |
| `PAK` | Pakistan | Rawalpindi (sede del governo dal 1960; trasferimento da Karachi, Islamabad in costruzione) | SEATO e CENTO | sì / sì | 12 | 32/48/55 | — |
| `PCN` | Pitcairn | Adamstown (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `PYF` | Polinesia francese | Papeete (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `POL` | Polonia | Varsavia | Patto di Varsavia | sì / sì | 22 | 45/55/65 | — |
| `PRT` | Portogallo | Lisbona | NATO | sì / sì | 22 | 45/60/40 | — |
| `QAT` | Qatar | Doha | Stato protetto britannico | sì / sì | 1 | 35/50/40 | — |
| `EGY` | Regione egiziana della RAU | Il Cairo (da verificare) | Regione egiziana della Repubblica Araba Unita (RAU) | no / sì | 1 | 50/50/50 | capitale |
| `GNQ` | Regione equatoriale spagnola | Santa Isabel (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `LBY` | Regno di Libia | Tripoli / Bengasi (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `GBR` | Regno Unito | Londra | NATO | sì / sì | 4 | 65/65/70 | — |
| `CAF` | Repubblica Centrafricana | Bangui (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `CMR` | Repubblica del Camerun | Yaoundé (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `MLI` | Repubblica del Mali | Bamako (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `TWN` | Repubblica di Cina (Taiwan) | Taipei (sede provvisoria del governo dal 1949) | Alleata USA | sì / sì | 18 | 50/60/70 | — |
| `MDG` | Repubblica Malgascia | Tananarive (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `SOM` | Repubblica Somala | Mogadiscio (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `REU` | Riunione | Saint-Denis (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `ROU` | Romania | Bucarest | Patto di Varsavia | sì / sì | 18 | 45/50/50 | — |
| `RUA` | Ruanda-Urundi | Usumbura (da verificare) | Territorio fiduciario ONU sotto amministrazione belga | no / sì | 1 | 50/50/50 | capitale |
| `SAH` | Sahara spagnolo | El Aaiún (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `ASM` | Samoa americane | Pago Pago (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `WSM` | Samoa occidentali | Apia (da verificare) | Territorio fiduciario ONU sotto amministrazione neozelandese | no / sì | 1 | 50/50/50 | capitale |
| `SHL` | Sant’Elena, Ascensione e Tristan da Cunha | Jamestown (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `STP` | São Tomé e Príncipe | São Tomé (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `SEN` | Senegal | Dakar (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `SYC` | Seychelles | Victoria (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `SLE` | Sierra Leone | Freetown (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `SGP` | Singapore | Singapore | Stato autonomo di Singapore sotto autorità britannica | sì / sì | 1 | 65/60/70 | — |
| `SYR` | Siria | Damasco (centro regionale; capitale della RAU: Cairo) | Regione siriana della Repubblica Araba Unita (RAU) | sì / sì | 1 | 35/40/55 | — |
| `ESP` | Spagna | Madrid | Accordi di Madrid con USA (cooperazione militare, non NATO) | sì / sì | 50 | 40/55/45 | — |
| `ARE` | Stati della Tregua (Emirati Arabi Uniti) | Nessuna capitale unica (sette sceiccati distinti) | Stati protetti britannici | sì / sì | 1 | 35/50/40 | — |
| `SDN` | Sudan | Khartoum (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `SWE` | Svezia | Stoccolma | Non allineamento militare in pace; neutralità in guerra | sì / sì | 25 | 55/70/40 | — |
| `CHE` | Svizzera | Berna (città federale; sede del governo) | Neutralità permanente | sì / sì | 25 | 65/80/35 | — |
| `SWZ` | Swaziland | Mbabane (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `TJK` | Tagikistan | Stalinabad (oggi Dušanbe) | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 35/50/40 | — |
| `TAN` | Tanganica | Dar es Salaam (da verificare) | Territorio fiduciario ONU sotto amministrazione britannica | no / sì | 1 | 50/50/50 | capitale |
| `TAA` | Terre australi francesi (isole) | Sede amministrativa da verificare | Territorio d’oltremare autonomo amministrato dalla Francia | no / sì | 1 | 50/50/50 | capitale |
| `NGU` | Territorio della Nuova Guinea | Port Moresby (sede comune) (da verificare) | Territorio fiduciario ONU sotto amministrazione australiana | no / sì | 1 | 50/50/50 | capitale |
| `PAP` | Territorio di Papua | Port Moresby (da verificare) | Territorio australiano di Papua | no / sì | 1 | 50/50/50 | capitale |
| `TTP` | Territorio fiduciario delle Isole del Pacifico | Sede amministrativa da verificare | Territorio fiduciario strategico ONU sotto amministrazione statunitense | no / sì | 1 | 50/50/50 | capitale |
| `THA` | Thailandia | Bangkok | SEATO | sì / sì | 69 | 40/60/55 | — |
| `TLS` | Timor Portoghese | Dili | Colonia portoghese | sì / sì | 1 | 35/50/40 | — |
| `TGO` | Togo | Lomé (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `TKL` | Tokelau | Sede amministrativa da verificare | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `TON` | Tonga | Nuku’alofa (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `TUN` | Tunisia | Tunisi (da verificare) | Alleanze e orientamento da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `TUR` | Turchia | Ankara | NATO | sì / sì | 65 | 35/50/75 | — |
| `TKM` | Turkmenistan | Ashkhabad (oggi Aşgabat) | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 35/50/40 | — |
| `UKR` | Ucraina | Kiev | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 45/50/60 | — |
| `UGA` | Uganda | Entebbe (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `HUN` | Ungheria | Budapest | Patto di Varsavia | sì / sì | 20 | 45/50/50 | — |
| `URSS` | Unione Sovietica | Mosca | Patto di Varsavia | sì / sì | 20 | 50/55/90 | — |
| `ZAF` | Unione Sudafricana | Pretoria (governo); Città del Capo (legislatura); Bloemfontein (Appellate Division) | Alleanze e orientamento da verificare | sì / no | 1 | 50/50/50 | alleanza |
| `UZB` | Uzbekistan | Tashkent | RSS dell’URSS (non membro autonomo del Patto di Varsavia) | sì / sì | 1 | 35/50/40 | — |
| `VNN` | Vietnam del Nord | Hanoi | Blocco comunista | sì / sì | 1 | 30/55/55 | — |
| `VNS` | Vietnam del Sud | Saigon | Protocollo SEATO (non membro; sostegno USA) | sì / sì | 1 | 35/40/60 | — |
| `WLF` | Wallis e Futuna | Mata-Utu (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
| `YEM` | Yemen | Taiz (capitale dal 1948 al 1962; Sana'a prima e dopo) | Lega araba (appartenenza politica) | sì / sì | 1 | 35/50/40 | — |
| `ZNZ` | Zanzibar | Zanzibar (da verificare) | Status amministrativo da verificare | no / no | 1 | 50/50/50 | capitale e alleanza |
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
| Unità territoriale iniziale; parametri ludici provvisori. | 91 | Capo Verde, Guinea portoghese, Regione equatoriale spagnola, Gambia, Repubblica del Mali, Senegal, Dahomey, Mauritania, Niger, Costa d’Avorio, Guinea, Alto Volta, Liberia, Sierra Leone, Ghana, Togo, Repubblica del Camerun, Camerun britannico, Nigeria, Gabon, Repubblica Centrafricana, Ciad, Congo (Brazzaville), Congo (Léopoldville), Uganda, Kenya, Tanganica, Zanzibar, Ruanda-Urundi, Repubblica Somala, Costa francese dei Somali, Etiopia, Angola, Mozambico, Federazione della Rhodesia e del Nyasaland, Unione Sudafricana, Africa del Sud-Ovest, Basutoland, Bechuanaland, Swaziland, Repubblica Malgascia, Comore, Riunione, Mauritius, Marocco, Sahara spagnolo, Algeria, Tunisia, Regno di Libia, Sudan, Regione egiziana della RAU, São Tomé e Príncipe, Seychelles, Sant’Elena, Ascensione e Tristan da Cunha, Ifni, Ceuta, Melilla, Terre australi francesi (isole), Isole sparse francesi dell’Oceano Indiano, Nuova Guinea olandese, Australia, Territorio di Papua, Territorio della Nuova Guinea, Nuova Zelanda, Nuova Caledonia, Isole Salomone britanniche, Figi, Polinesia francese, Tonga, Samoa occidentali, Nauru, Territorio fiduciario delle Isole del Pacifico, Guam, Samoa americane, Hawaii, Gilbert ed Ellice, Nuove Ebridi, Isole Cook, Niue, Tokelau, Pitcairn, Wallis e Futuna, Norfolk, Isola di Natale, Isole Cocos (Keeling), Isole minori statunitensi del Pacifico, Isola di Pasqua, Clipperton, Canton ed Enderbury, Isole Ashmore e Cartier, Isole Heard e McDonald | no |
| Dettagli storici da verificare. | 32 | Guinea portoghese, Gambia, Niger, Costa d’Avorio, Guinea, Alto Volta, Liberia, Togo, Gabon, Repubblica Centrafricana, Ciad, Congo (Brazzaville), Uganda, Kenya, Costa francese dei Somali, Mozambico, Basutoland, Repubblica Malgascia, Tunisia, Nuova Caledonia, Isole Salomone britanniche, Figi, Polinesia francese, Guam, Samoa americane, Isole Cook, Niue, Tokelau, Pitcairn, Norfolk, Isola di Natale, Isole Cocos (Keeling) | sì |
| Stato indipendente | 24 | Repubblica del Mali, Senegal, Dahomey, Mauritania, Niger, Costa d’Avorio, Guinea, Alto Volta, Liberia, Ghana, Togo, Repubblica del Camerun, Nigeria, Gabon, Repubblica Centrafricana, Ciad, Congo (Brazzaville), Congo (Léopoldville), Repubblica Somala, Repubblica Malgascia, Marocco, Tunisia, Regno di Libia, Sudan | no |
| Repubblica dell’URSS nel 1960, non firmataria autonoma del Patto di Varsavia (fonte nella scheda); separazione sulla mappa = convenzione di gioco | 11 | Ucraina, Bielorussia, Moldavia, Georgia, Armenia, Azerbaigian, Kazakistan, Uzbekistan, Turkmenistan, Tagikistan, Kirghizistan | no |
| Protettorato britannico | 5 | Uganda, Zanzibar, Bechuanaland, Swaziland, Isole Salomone britanniche | no |
| Provincia d’oltremare portoghese | 5 | Capo Verde, Guinea portoghese, Angola, Mozambico, São Tomé e Príncipe | no |
| Colonia britannica | 4 | Mauritius, Seychelles, Figi, Gilbert ed Ellice | no |
| Territorio d’oltremare francese | 4 | Costa francese dei Somali, Comore, Nuova Caledonia, Polinesia francese | no |
| Colonia e protettorato britannici | 3 | Gambia, Sierra Leone, Kenya | no |
| Marcatori insulari convenzionali. | 3 | São Tomé e Príncipe, Seychelles, Sant’Elena, Ascensione e Tristan da Cunha | no |
| RSS sotto controllo sovietico; annessione non universalmente riconosciuta (fonte nella scheda); separazione sulla mappa = convenzione di gioco | 3 | Estonia, Lettonia, Lituania | no |
| Stato protetto britannico nel 1960 (fonte nella scheda); status, non alleanza | 3 | Stati della Tregua (Emirati Arabi Uniti), Qatar, Bahrein | no |
| Territorio esterno australiano | 3 | Norfolk, Isola di Natale, Isole Cocos (Keeling) | no |
| Città sotto sovranità spagnola | 2 | Ceuta, Melilla | no |
| Colonia britannica e dipendenze | 2 | Sant’Elena, Ascensione e Tristan da Cunha, Pitcairn | no |
| Dipendenza neozelandese | 2 | Isole Cook, Niue | no |
| Non Stato autonomo; marcatore convenzionale. | 2 | Ceuta, Melilla | no |
| Territorio fiduciario ONU sotto amministrazione britannica | 2 | Camerun britannico, Tanganica | no |
| Territorio non incorporato degli Stati Uniti | 2 | Guam, Samoa americane | no |
| Accorpate in un’unica unità di gioco; sede comune da verificare. | 1 | Regione equatoriale spagnola | sì |
| Amministrazione effettiva australiana; nessuna capitale ufficiale presunta. | 1 | Nauru | no |
| Atto del 1933, territorio esterno; amministrazione puntuale da verificare. | 1 | Isole Ashmore e Cartier | sì |
| Atto del 1953, art. 3 e allegato; isole subantartiche nell’Oceano Indiano, non continente antartico. | 1 | Isole Heard e McDonald | no |
| Colonie britanniche fino al 1963 | 1 | Borneo Britannico (Sarawak e Nord Borneo) | no |
| Commonwealth indipendente | 1 | Australia | no |
| Condominio anglo-francese | 1 | Nuove Ebridi | no |
| Condominio anglo-statunitense | 1 | Canton ed Enderbury | no |
| Confine internazionale de iure. Secessioni e controllo effettivo del Katanga e del Kasai meridionale da verificare; non rappresentati come Stati sovrani. | 1 | Congo (Léopoldville) | sì |
| Confini attuali usati come approssimazione (nel 1960 le alture del Golan erano siriane) — da verificare | 1 | Israele | sì |
| Crozet, Kerguelen, Saint-Paul e Amsterdam; Terre Adélie in Antartide fuori mappa. Le isole sparse non ne facevano parte nel 1960. | 1 | Terre australi francesi (isole) | no |
| Dal 1 ottobre 1960; esclude il Camerun britannico. | 1 | Nigeria | no |
| Dal 22 settembre 1960; non Federazione del Mali. | 1 | Repubblica del Mali | no |
| Dal 28 novembre 1960; non ancora membro ONU. | 1 | Mauritania | no |
| Decreto 60-555, art. 1, in vigore dal 14 giugno 1960. Sovranità rivendicata e status contestati da approfondire; non parte delle TAAF fino al 2007. | 1 | Isole sparse francesi dell’Oceano Indiano | no |
| Dipartimenti francesi in guerra d’indipendenza | 1 | Algeria | no |
| Dipartimento d’oltremare francese | 1 | Riunione | no |
| Distinzione capitale ufficiale e sede effettiva da verificare. | 1 | Dahomey | sì |
| Divisione dal Vietnam del Nord al 17° parallelo (approssimata) | 1 | Vietnam del Sud | no |
| Divisione dal Vietnam del Sud al 17° parallelo (approssimata) | 1 | Vietnam del Nord | no |
| Dominion indipendente | 1 | Nuova Zelanda | no |
| Dominion indipendente del Commonwealth | 1 | Unione Sudafricana | no |
| Doppia sede e status legale da verificare. | 1 | Regno di Libia | sì |
| Esclude dipendenze rappresentate separatamente. | 1 | Nuova Zelanda | no |
| Esclude il Camerun britannico. | 1 | Repubblica del Camerun | no |
| Esclude Sahara spagnolo e Ifni. | 1 | Marocco | no |
| Esclude territori esterni rappresentati separatamente. | 1 | Australia | no |
| Federazione sotto sovranità britannica | 1 | Federazione della Rhodesia e del Nyasaland | no |
| Impero indipendente con federazione eritrea | 1 | Etiopia | no |
| Include Cabinda. | 1 | Angola | no |
| Include il Sudan meridionale; Sudan del Sud non indipendente. | 1 | Sudan | no |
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
| Marianne settentrionali, Caroline e Marshall; non Stati moderni. Guam esclusa. Marcatori esemplificativi. | 1 | Territorio fiduciario delle Isole del Pacifico | no |
| Non ancora Repubblica. Ripartizione delle sedi documentata dal South Africa Act 1909 (artt. 18, 23, 109); Walvis Bay da verificare. | 1 | Unione Sudafricana | sì |
| Non annesso e non territorio fiduciario ONU; mandato contestato. | 1 | Africa del Sud-Ovest | no |
| Non colonia. USA continentali fuori dall’area rappresentata. | 1 | Hawaii | no |
| Non confondere con colonia Gilbert ed Ellice; la serie statistica ONU del 1964 le aggrega. | 1 | Canton ed Enderbury | no |
| Non due repubbliche indipendenti. | 1 | Ruanda-Urundi | no |
| Non Kiribati e Tuvalu indipendenti; marcatori esemplificativi. | 1 | Gilbert ed Ellice | no |
| Non Vanuatu indipendente, amministrazione congiunta. | 1 | Nuove Ebridi | no |
| Parte del Cile; stato amministrativo puntuale da verificare. | 1 | Isola di Pasqua | sì |
| Parte della Francia, non colonia indipendente. | 1 | Riunione | no |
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
| Repubblica dal luglio 1960. | 1 | Ghana | no |
| Rhodesia del Sud autogovernata; Rhodesia del Nord e Nyasaland protettorati. Unità amministrativa federale, non Stato sovrano. | 1 | Federazione della Rhodesia e del Nyasaland | no |
| Sede amministrativa; sede reale distinta da verificare. | 1 | Swaziland | sì |
| Separato dalla Federazione del Mali nell’agosto 1960. | 1 | Senegal | no |
| Sovranità contestata dall’Indonesia; non provincia indonesiana nel 1960. | 1 | Nuova Guinea olandese | no |
| Sovranità portoghese, non Stato indipendente. | 1 | Capo Verde | no |
| Sovranità rivendicata e lotta indipendentista; confini de iure nella serie, controllo effettivo non ricostruito. | 1 | Algeria | no |
| Stato autonomo dal 1959, con difesa ed esteri sotto autorità britannica (fonte nella scheda) | 1 | Singapore | no |
| Stato federato degli Stati Uniti dal 1959 | 1 | Hawaii | no |
| Stato protetto britannico fino al 1984 (fonte nella scheda) | 1 | Brunei | no |
| Status contestato; non integrato nel Marocco. | 1 | Sahara spagnolo | no |
| Status preciso e sede da verificare: territorio d’oltremare dal 1961. | 1 | Wallis e Futuna | sì |
| Territorio amministrato dalla Nuova Zelanda | 1 | Tokelau | no |
| Territorio australiano delle isole Heard e McDonald | 1 | Isole Heard e McDonald | no |
| Territorio australiano di Ashmore e Cartier | 1 | Isole Ashmore e Cartier | no |
| Territorio australiano di Papua | 1 | Territorio di Papua | no |
| Territorio britannico | 1 | Basutoland | no |
| Territorio cileno | 1 | Isola di Pasqua | no |
| Territorio d’oltremare autonomo amministrato dalla Francia | 1 | Terre australi francesi (isole) | no |
| Territorio fiduciario ONU (Australia, Nuova Zelanda e Regno Unito) | 1 | Nauru | no |
| Territorio fiduciario ONU sotto amministrazione australiana | 1 | Territorio della Nuova Guinea | no |
| Territorio fiduciario ONU sotto amministrazione belga | 1 | Ruanda-Urundi | no |
| Territorio fiduciario ONU sotto amministrazione neozelandese | 1 | Samoa occidentali | no |
| Territorio fiduciario strategico ONU sotto amministrazione statunitense | 1 | Territorio fiduciario delle Isole del Pacifico | no |
| Territorio olandese | 1 | Nuova Guinea olandese | no |
| Unione amministrativa con la Nuova Guinea dal 1949, ma status legale distinto; geometria della serie precedente (fino al 1949), da verificare nei dettagli. | 1 | Territorio di Papua | sì |
| Unione amministrativa con Papua, sovranità distinta; geometria della serie precedente (fino al 1949), da verificare nei dettagli. | 1 | Territorio della Nuova Guinea | sì |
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
