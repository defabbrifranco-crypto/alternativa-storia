# Status politici al 31 dicembre 1960

Questo documento dice **che cosa è stato controllato** sugli status politici dei dati di popolazione del 1960, **che cosa è cambiato** rispetto ai file forniti e **che cosa non è stato controllato**. I dati stanno in `src/data/population_1960.json` (campo `status_1960_12_31`) e, scritti di nuovo dentro la pagina, in `src/storia-alternativa-prototipo.html`.

## La regola

- **La data di riferimento è il 31 dicembre 1960**, cioè il giorno in cui parte lo scenario. Lo status si legge a quella data: non prima e non dopo.
- Una data successiva può comparire **fra parentesi**, come indicazione di ciò che avvenne dopo (per esempio «indipendente dal 19 giugno 1961»). Non è mai lo status.
- La scheda del territorio mostra «Status al 31 dicembre 1960». Prima mostrava «Status nel 1960» e, in alcune voci, lo status che stava nel file fornito, che a volte era riferito a un'altra data o era approssimativo.
- Il controllo è stato fatto **online il 25 e 26 ottobre 2026**, su **fonti secondarie**: l'elenco ONU degli Stati membri con le date di ammissione, le pagine dell'Office of the Historian del Dipartimento di Stato USA, un'enciclopedia (Britannica), Country Studies della Library of Congress e Wikipedia (in inglese). **Nessuna fonte primaria d'archivio** (trattati, atti ufficiali) è stata consultata: un dubbio serio va risolto su quelle.

## Che cosa è cambiato

| Entità | Il file diceva | Ora la pagina dice | Perché |
|---|---|---|---|
| Kuwait | Stato sovrano | Stato protetto britannico (indipendente dal 19 giugno 1961) | Fino al 19 giugno 1961 Kuwait era uno Stato protetto britannico; entrò all'ONU il 14 maggio 1963. |
| Siria | Stato sovrano | Regione settentrionale della Repubblica Araba Unita (febbraio 1958 - 28 settembre 1961) | Dal febbraio 1958 la Siria era unita all'Egitto nella Repubblica Araba Unita (RAU), di cui era la «Regione settentrionale»; ne uscì il 28 settembre 1961. All'ONU la RAU era un solo membro: la Siria riprese il proprio seggio il 13 ottobre 1961. |
| Yemen del Sud | Stato sovrano | Colonia di Aden e protettorati britannici (indipendenza il 30 novembre 1967) | La zona era britannica: Colonia di Aden e protettorati di Aden (dal 1959 alcuni emirati dei protettorati formavano una federazione sotto protezione britannica). Indipendenza il 30 novembre 1967; ONU (Yemen Democratico) dal 14 dicembre 1967. |
| Maldive | Sultanato indipendente | Stato protetto britannico con autogoverno interno (fino al 1965) | Dal 1887 al 26 luglio 1965 le Maldive furono uno Stato protetto britannico: il Regno Unito controllava politica estera e difesa, l'amministrazione interna restava locale. ONU dal 21 settembre 1965. Sulla mappa non c'è un'entità. |

## Che cosa è stato precisato

Qui il file non era sbagliato, ma diceva meno di quello che serve per giocare.

| Entità | Il file diceva | Ora la pagina dice | Perché |
|---|---|---|---|
| Oman | Stato sovrano | Stato sovrano (sotto forte influenza britannica) | **Le fonti non concordano.** Nel 1951 il Regno Unito riconobbe l'indipendenza del Sultanato di Muscat e Oman, ma alcune fonti lo descrivono come protettorato britannico dal 1891, e con l'aiuto militare britannico il Sultano represse le rivolte dell'Imam. Lo status resta «sovrano» in senso formale; la dicitura aggiunta dice che il legame con il Regno Unito era stretto. ONU dal 7 ottobre 1971. |
| Bhutan | Stato sovrano | Stato sovrano, con la politica estera guidata dall'India (trattato del 1949) | Con il trattato del 1949 il Bhutan accettava la guida dell'India nelle relazioni esterne. ONU dal 21 settembre 1971. |

## Che cosa è stato confermato

- **Cipro: Stato sovrano.** Cipro è indipendente dal 16 agosto 1960 ed è entrata all'ONU il 20 settembre 1960; il Regno Unito conserva le basi sovrane di Akrotiri e Dhekelia. Una revisione precedente del dataset scriveva «Colonia britannica (indipendente dal 16 agosto 1960)»: valeva per il **1 gennaio** 1960, non per il 31 dicembre. Con la data del 31 dicembre il file fornito aveva ragione.
- **Yemen (nord): Stato sovrano.** Il Regno dello Yemen era membro dell'ONU dal 1947; dal 1958 al 1961 era in confederazione con la RAU (Stati Arabi Uniti), ma restava uno Stato sovrano.
- **Pakistan: Stato sovrano, di cui le due ali fanno parte.** Il Pakistan è membro dell'ONU dal 1947 ed è una repubblica islamica dal 23 marzo 1956. Nel file dei dati l'ala occidentale è «Ala occidentale del Pakistan (Stato sovrano)» (il valore copre solo quell'ala) e l'ala orientale «Pakistan Orientale (non Stato sovrano)», cioè non uno Stato a sé.
- **Singapore: Stato autonomo britannico**; **Malaya (Malaysia): Stato sovrano**, indipendente dal 31 agosto 1957 e membro dell'ONU dal 17 settembre 1957; **Qatar, Bahrein, Emirati della Costa dei Pirati (Stati della Tregua) e Brunei: protettorati britannici**; **Hong Kong: territorio britannico**; **Macao e Timor portoghese: territori portoghesi**.
- **Taiwan (Repubblica di Cina): «Stato de facto»**, come nel file. Nel 1960 la Repubblica di Cina occupava all'ONU il seggio della Cina (fino al 25 ottobre 1971) e controllava soltanto Taiwan e alcune isole minori.
- **Stati sovrani e membri dell'ONU prima del 31 dicembre 1960** (la data di ammissione conferma che erano Stati indipendenti): India (30 ottobre 1945), Indonesia (28 settembre 1950), Giappone (18 dicembre 1956), Filippine (24 ottobre 1945), Thailandia (16 dicembre 1946), Iran (24 ottobre 1945), Birmania (19 aprile 1948), Iraq (21 dicembre 1945), Afghanistan (19 novembre 1946), Arabia Saudita (24 ottobre 1945), Giordania (14 dicembre 1955), Israele (11 maggio 1949), Libano (24 ottobre 1945), Nepal (14 dicembre 1955), Sri Lanka o Ceylon (14 dicembre 1955), Cambogia (14 dicembre 1955), Laos (14 dicembre 1955).

## Che cosa NON è stato controllato

- **Senza una fonte specifica**: Cina (la Repubblica Popolare non era all'ONU: il seggio era della Repubblica di Cina), Corea del Nord e del Sud, Vietnam del Nord e del Sud, Mongolia (entrò all'ONU il 27 ottobre 1961, quindi il 31 dicembre 1960 non era ancora membro), Palestina («Territori non sovrani», Gaza e Cisgiordania). Il file dice «Stato sovrano» per quasi tutti e nessuna fonte letta lo smentisce, ma nessuna l'ha confermato: per questi casi `status_sources` è vuoto.
- **Turchia**: «Stato transcontinentale» è una definizione geografica, non uno status politico. Non è stata toccata.
- **8 record senza status** dopo il riesame del 17 dicembre (in ottobre erano 32): per 24 è stata documentata l’appartenenza all’ONU, senza dedurne il perimetro statistico. Gli altri restano `null` e la scheda lo segnala.
- **Capitali ed etichette politico-militari**: vedi [AUDIT-1960.md](AUDIT-1960.md) e il registro delle fonti nel file degli Stati; status e alleanze formali sono distinti.

## Altre differenze note

- **Nomi delle due ali del Pakistan.** Fino alla versione 28 la pagina chiamava l'ala occidentale «Pakistan» e l'ala orientale «Bangladesh», come nel secondo file, mentre il file dei dati dice «Pakistan occidentale» e «Pakistan orientale (futuro Bangladesh)». Dalla versione 29 la pagina legge nomi e status dal file dei dati: i nomi sono quelli del file e non c'è più uno status scritto a mano da confrontare.
- **Documenti allineati.** `README.md`, `docs/FONTI.md` e `docs/METODOLOGIA.md` dicevano «1 gennaio 1960» e che un'indipendenza avvenuta dopo quella data «non vale». Dopo l'unione della pull request #9, che li aveva riscritti, sono stati allineati al 31 dicembre 1960 (30 ottobre 2026); il campo dello status è `status_1960_12_31`. Le copie di riferimento (la versione 23, la variante `src/storia-alternativa-prototipo-map-overlay.html` e la cartella `archive/`) conservavano invece la data o gli status vecchi: sono state allineate il 7 novembre 2026 ([`../src/README.md`](../src/README.md) dice che cosa è cambiato; per Cipro, che nel 1960 cambia status, la `map-overlay` non è più una colonia britannica ma uno Stato sovrano).

## Fonti

- ONU, elenco degli Stati membri con la data di ammissione: https://www.un.org/sites/un2.un.org/files/un_member_states_2025.pdf
- US Department of State, Office of the Historian: https://history.state.gov/countries/cyprus , https://history.state.gov/countries/kuwait , https://history.state.gov/countries/syria , https://history.state.gov/countries/yemen , https://history.state.gov/countries/oman , https://history.state.gov/countries/brunei
- Encyclopaedia Britannica, United Arab Republic: https://www.britannica.com/print/article/615447
- Country Studies (Library of Congress), Syria: https://countrystudies.us/syria/14.htm
- Sorby, articolo in PDF (per la denominazione «Regione settentrionale»): https://www.sav.sk/journals/uploads/092611431_Sorby.pdf
- Wikipedia (inglese): https://en.wikipedia.org/wiki/Cyprus , https://en.wikipedia.org/wiki/Aden_Colony , https://en.wikipedia.org/wiki/Aden_Protectorate , https://en.wikipedia.org/wiki/Federation_of_the_Emirates_of_South_Arabia , https://en.wikipedia.org/wiki/Muscat_and_Oman , https://en.wikipedia.org/wiki/Said_bin_Taimur , https://en.wikipedia.org/wiki/Kingdom_of_Yemen , https://en.wikipedia.org/wiki/United_Arab_States , https://en.wikipedia.org/wiki/Persian_Gulf_Residency , https://en.wikipedia.org/wiki/Trucial_States , https://en.wikipedia.org/wiki/Bhutan%E2%80%93India_relations , https://en.wikipedia.org/wiki/State_of_Singapore , https://en.wikipedia.org/wiki/Independence_of_the_Maldives , https://en.wikipedia.org/wiki/Dominion_of_Pakistan , https://en.wikipedia.org/wiki/Federation_of_Malaya , https://en.wikipedia.org/wiki/British_Hong_Kong , https://en.wikipedia.org/wiki/Portuguese_Macau , https://en.wikipedia.org/wiki/Portuguese_Timor , https://en.wikipedia.org/wiki/Taiwan_and_the_United_Nations

Ogni record controllato elenca le proprie fonti in `status_sources`; le descrizioni complete stanno in `meta.status_sources` del file dei dati.

## Come si tengono allineati i dati

- `tests/population-pagina.test.js` controlla che la copia dei dati nella pagina sia identica al file, che ogni fonte citata sia descritta e che questo documento riporti ogni status rivisto e ogni collegamento alle fonti.
- Se si cambia uno status, va cambiato in **due** posti: `src/data/population_1960.json` (poi `npm run dati:incorpora` ricopia i dati nella pagina) e questo documento. La prova si ferma se uno dei due resta indietro. Dalla versione 29 la pagina legge gli status dal file: non ci sono più elenchi da tenere allineati a mano. Fanno eccezione le tre copie di riferimento (versione 23, `map-overlay`, `archive/`), che hanno gli elenchi scritti nella pagina: se uno status cambia nel file, va cambiato anche lì, e `tests/copie-di-riferimento.test.js` si ferma se una copia resta indietro. L'alleanza del Kuwait («Protettorato britannico») è scritta nel file degli Stati (`src/data/states_1960.json`) e non segue da sola lo status: se lo status del Kuwait cambia, va cambiata a mano anche lì.

## Riesame documentato del 17 dicembre 2026

La popolazione numerica non è stata modificata. In 24 record prima senza status si registra soltanto l’appartenenza documentata all’ONU (non si deduce il perimetro né la sovranità da essa). In sei record si precisa lo status già esistente. La data di riesame per record distingue questa ricerca dal controllo di ottobre.

- **Unione Sovietica** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_GROWTH.
- **Regno Unito** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_GROWTH.
- **Italia** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_1955.
- **Francia** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_ROSTER_1960.
- **Spagna** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_1955.
- **Polonia** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_GROWTH.
- **Romania** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_1955.
- **Jugoslavia** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_GROWTH.
- **Cecoslovacchia** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_ROSTER_1960.
- **Paesi Bassi** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_GROWTH.
- **Ungheria** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_ROSTER_1960.
- **Belgio** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_ROSTER_1960.
- **Portogallo** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_1955.
- **Grecia** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_ROSTER_1960.
- **Bulgaria** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_ROSTER_1960.
- **Svezia** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_MEMBERS_2023.
- **Austria** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_ROSTER_1960.
- **Danimarca** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_ROSTER_1960.
- **Finlandia** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_ROSTER_1960.
- **Norvegia** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_GROWTH.
- **Irlanda** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_1955.
- **Albania** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_ROSTER_1960.
- **Lussemburgo** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_GROWTH.
- **Islanda** — Stato membro delle Nazioni Unite al 31 dicembre 1960; fonti: UN_ROSTER_1960.
- **Singapore** — Stato autonomo di Singapore sotto autorità britannica (difesa ed esteri); fonti: WP_SINGAPORE, SGP_COURT, SGP_NA.
- **Kuwait** — Stato protetto britannico (indipendente dal 19 giugno 1961); fonti: OHH_KUWAIT, UN_MEMBERS, WP_PERSIAN_GULF_RESIDENCY, UK_PROTECTED, UN_UK_LAW.
- **Qatar** — Stato protetto britannico; fonti: WP_PERSIAN_GULF_RESIDENCY, UK_PROTECTED, UN_UK_LAW.
- **Bahrein** — Stato protetto britannico; fonti: WP_PERSIAN_GULF_RESIDENCY, UK_PROTECTED, UN_UK_LAW.
- **Emirati della Costa dei Pirati (futuri EAU)** — Stati protetti britannici; fonti: WP_PERSIAN_GULF_RESIDENCY, WP_TRUCIAL_STATES, UK_PROTECTED, UN_UK_LAW.
- **Brunei** — Stato protetto britannico; fonti: OHH_BRUNEI, UK_PROTECTED, UN_UK_LAW.

Fonti aggiunte (consultazione 17 dicembre 2026):

- `UN_ROSTER_1960`: ONU, Yearbook 1960, elenco dei membri al 31 dicembre 1960: https://cdn.un.org/unyearbook/yun/pdf/1960/1960_701.pdf
- `UN_GROWTH`: ONU, cronologia storica delle adesioni (Stati fondatori): https://www.un.org/en/about-us/growth-in-un-membership
- `UN_1955`: ONU, 70º anniversario delle 16 adesioni del 1955: https://www.un.org/en/delegate/un-stamps-honour-70-years-membership-united-nations
- `UN_MEMBERS_2023`: ONU, elenco delle date di adesione: https://www.un.org/sites/un2.un.org/files/member_states.pdf
- `UK_PROTECTED`: UK Home Office, status e periodi dei protected states: https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/258238/pandpstates.pdf#page=4
- `UN_UK_LAW`: Raccolta legislativa ONU del Regno Unito, protected states: https://legal.un.org/legislativeseries/pdfs/chapters/book4/book4_uk.pdf#page=27
- `SGP_COURT`: Corte d’appello di Singapore, cessazione dello status formale di colonia nel 1959: https://www.elitigation.sg/gd/s/2011_SGCA_9
- `SGP_NA`: National Archives britannici, autonomia di Singapore: https://cdn.nationalarchives.gov.uk/documents/migrated-archives-7-tranche-guide.pdf#page=13

## Espansione Africa/Oceania — status provvisori

Fonte inventariale ONU: https://www.un.org/dppa/decolonization/sites/www.un.org.dppa.decolonization/files/decon_num_6-2.pdf. Per ogni unità i dettagli giuridici non risolti restano aperti.

- Regione egiziana della RAU: Regione meridionale della Repubblica Araba Unita (dettagli giuridici da verificare)
- Sudan: Stato indipendente (dettagli giuridici da verificare)
- Marocco: Stato indipendente (dettagli giuridici da verificare)
- Algeria: Dipartimenti francesi in guerra d’indipendenza (dettagli giuridici da verificare)
- Tunisia: Stato indipendente (dettagli giuridici da verificare)
- Regno di Libia: Stato indipendente (dettagli giuridici da verificare)
- Sahara spagnolo: Provincia spagnola del Sahara (dettagli giuridici da verificare)
- Ifni: Provincia spagnola (dettagli giuridici da verificare)
- Alto Volta: Stato indipendente (dettagli giuridici da verificare)
- Repubblica del Mali: Stato indipendente (dettagli giuridici da verificare)
- Costa d’Avorio: Stato indipendente (dettagli giuridici da verificare)
- Senegal: Stato indipendente (dettagli giuridici da verificare)
- Guinea: Stato indipendente (dettagli giuridici da verificare)
- Niger: Stato indipendente (dettagli giuridici da verificare)
- Sierra Leone: Colonia e protettorato britannici (dettagli giuridici da verificare)
- Dahomey: Stato indipendente (dettagli giuridici da verificare)
- Togo: Stato indipendente (dettagli giuridici da verificare)
- Mauritania: Stato indipendente (dettagli giuridici da verificare)
- Guinea portoghese: Provincia d’oltremare portoghese (dettagli giuridici da verificare)
- Gambia: Colonia e protettorato britannici (dettagli giuridici da verificare)
- Capo Verde: Provincia d’oltremare portoghese (dettagli giuridici da verificare)
- Sant’Elena, Ascensione e Tristan da Cunha: Colonia britannica e dipendenze (dettagli giuridici da verificare)
- Congo (Léopoldville): Stato indipendente (dettagli giuridici da verificare)
- Ciad: Stato indipendente (dettagli giuridici da verificare)
- Repubblica Centrafricana: Stato indipendente (dettagli giuridici da verificare)
- Congo (Brazzaville): Stato indipendente (dettagli giuridici da verificare)
- Gabon: Stato indipendente (dettagli giuridici da verificare)
- Regione equatoriale spagnola: Province spagnole di Fernando Poo e Río Muni (dettagli giuridici da verificare)
- São Tomé e Príncipe: Provincia d’oltremare portoghese (dettagli giuridici da verificare)
- Tanganica: Territorio fiduciario ONU sotto amministrazione britannica (dettagli giuridici da verificare)
- Zanzibar: Protettorato britannico (dettagli giuridici da verificare)
- Kenya: Colonia e protettorato britannici (dettagli giuridici da verificare)
- Uganda: Protettorato britannico (dettagli giuridici da verificare)
- Mozambico: Provincia d’oltremare portoghese (dettagli giuridici da verificare)
- Repubblica Malgascia: Stato indipendente (dettagli giuridici da verificare)
- Repubblica Somala: Stato indipendente (dettagli giuridici da verificare)
- Mauritius: Colonia britannica (dettagli giuridici da verificare)
- Riunione: Dipartimento d’oltremare francese (dettagli giuridici da verificare)
- Comore: Territorio d’oltremare francese (dettagli giuridici da verificare)
- Costa francese dei Somali: Territorio d’oltremare francese (dettagli giuridici da verificare)
- Seychelles: Colonia britannica (dettagli giuridici da verificare)
- Angola: Provincia d’oltremare portoghese (dettagli giuridici da verificare)
- Basutoland: Territorio britannico (dettagli giuridici da verificare)
- Africa del Sud-Ovest: Mandato della Società delle Nazioni amministrato dall’Unione Sudafricana (dettagli giuridici da verificare)
- Bechuanaland: Protettorato britannico (dettagli giuridici da verificare)
- Swaziland: Protettorato britannico (dettagli giuridici da verificare)
- Nuova Zelanda: Dominion indipendente (dettagli giuridici da verificare)
- Guam: Territorio non incorporato degli Stati Uniti (dettagli giuridici da verificare)
- Hawaii: Stato federato degli Stati Uniti dal 1959 (dettagli giuridici da verificare). Dal 2 gennaio 2027 nel gioco è uno degli Stati degli Stati Uniti, non più una voce a sé.
- Samoa americane: Territorio non incorporato degli Stati Uniti (dettagli giuridici da verificare)
- Isola di Natale: Territorio esterno australiano (dettagli giuridici da verificare)
- Isole Cocos (Keeling): Territorio esterno australiano (dettagli giuridici da verificare)
- Isole Cook: Dipendenza neozelandese (dettagli giuridici da verificare)
- Figi: Colonia britannica (dettagli giuridici da verificare)
- Polinesia francese: Territorio d’oltremare francese (dettagli giuridici da verificare)
- Nauru: Territorio fiduciario ONU (Australia, Nuova Zelanda e Regno Unito) (dettagli giuridici da verificare)
- Nuova Caledonia: Territorio d’oltremare francese (dettagli giuridici da verificare)
- Territorio della Nuova Guinea: Territorio fiduciario ONU sotto amministrazione australiana (dettagli giuridici da verificare)
- Nuove Ebridi: Condominio anglo-francese (dettagli giuridici da verificare)
- Niue: Dipendenza neozelandese (dettagli giuridici da verificare)
- Norfolk: Territorio esterno australiano (dettagli giuridici da verificare)
- Territorio di Papua: Territorio australiano di Papua (dettagli giuridici da verificare)
- Tokelau: Territorio amministrato dalla Nuova Zelanda (dettagli giuridici da verificare)
- Tonga: Regno di Tonga sotto protezione britannica (dettagli giuridici da verificare)
- Samoa occidentali: Territorio fiduciario ONU sotto amministrazione neozelandese (dettagli giuridici da verificare)

## 26 dicembre 2026: tolta la dicitura «dettagli giuridici da verificare»

Per 60 voci lo stesso status risulta già documentato nella scheda dello Stato. Nella parte popolazione la dicitura è stata tolta e le fonti sono quelle della scheda, conservate in https://github.com/defabbrifranco-crypto/alternativa-storia/blob/main/src/data/states_1960.json

Restano aperte 13 voci:

- status della scheda non ancora documentato: Algeria, Sant’Elena, Seychelles, Swaziland, Norfolk;
- nessuno status nei file: Germania Ovest, Germania Est, Svizzera, Monaco, Liechtenstein, San Marino, Andorra, Vaticano.

## 29 dicembre 2026: Sud America

Con il Sud America sono entrate 14 voci. Lo status di ciascuna è quello della scheda dello Stato, con le fonti conservate lì (`SCHEDA_STATO`).

- Argentina, Bolivia, Brasile, Cile, Colombia, Ecuador, Paraguay, Perù, Uruguay, Venezuela: Stato indipendente
- Guyana britannica, Isole Falkland: Colonia britannica
- Suriname: Paese autonomo del Regno dei Paesi Bassi
- Guyana francese: Dipartimento d’oltremare francese

## 30 dicembre 2026: Centro America e Caraibi

Con il Centro America e i Caraibi sono entrate 19 voci. Lo status di ciascuna è quello della scheda dello Stato, con le fonti conservate lì (`SCHEDA_STATO`).

- Guatemala, Honduras, El Salvador, Nicaragua, Costa Rica, Panama, Cuba, Haiti, Repubblica Dominicana: Stato indipendente
- Honduras britannico, Bahamas, Isole Vergini britanniche: Colonia britannica
- Zona del Canale di Panama: Concessione amministrata dagli Stati Uniti
- Federazione delle Indie Occidentali: Federazione di colonie britanniche
- Antille Olandesi: Paese autonomo del Regno dei Paesi Bassi
- Guadalupa, Martinica: Dipartimento d’oltremare francese
- Porto Rico: Commonwealth associato agli Stati Uniti
- Isole Vergini statunitensi: Territorio non incorporato degli Stati Uniti

## 2 gennaio 2027: Nord America

Con il Nord America sono entrate 5 voci. Lo status di ciascuna è quello della scheda dello Stato, con le fonti conservate lì (`SCHEDA_STATO`).

- Stati Uniti, Canada, Messico: Stato indipendente
- Bermuda: Colonia britannica
- Saint-Pierre e Miquelon: Territorio d’oltremare francese

La Groenlandia non è una voce a sé: è un'unità della Danimarca (contea dal 1953).

