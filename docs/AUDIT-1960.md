# Pax Historia – audit storico del 31 dicembre 1960
**Venceslao · su richiesta di Alessio · 17 dicembre 2026**

## Perimetro e risultato

Base del repository: `defabbrifranco-crypto/alternativa-storia`, `main` alla v41 (versione 0.41.0), commit remoto **2b6d985bb88f3b3e1bf7608503cfa9a26adf3296**, albero **095cff5c106ac14c1e334035158589942ceda8ac**. Riprodotto localmente dai blob Git e controllato contro l'albero del commit. L'audit è una modifica **locale** sul ramo `audit/storico-1960`. Nessun push, merge, pubblicazione, modifica del main remoto, dei salvataggi originali o del ramo Economia 1862. Nessun contatto con Claudio. Le tre pagine storiche di riferimento sono state allineate **soltanto** nei sei status demografici precisati, perché il test di coerenza le confronta con il file corrente; non sono salvataggi di partite e non sono state promosse.

| Categoria | Aperte prima | Risolte in questo audit | Restano aperte | Note |
|---|---:|---:|---:|---|
| Capitali delle 83 entità | 75 | 69 | 6 | 8 verifiche preesistenti conservate |
| Etichette politico-militari delle 83 entità | 83 | 78 | 5 | 31 trattati formali, 12 orientamenti, 10 cooperazioni, 25 status |
| Status nei 77 record demografici senza fonte | 40 | 24 | 16 | 8 senza status, 8 con status del file non documentato; 6 status già documentati sono stati precisati |
| Note nelle province uniche con dicitura «da verificare» | 18 | 17 | 1 | 14 RSS e 3 Stati protetti; restano i confini di Israele |
| Note di estensione con dicitura «da verificare» | 4 | 0 | 4 | fatti documentati in parte, non geometrie |
| Note sulle guarnigioni di Berlino | 2 | 0 | 2 | statuto quadripartito documentato, dettagli non ricostruiti |
| Posizioni di unità con nome e omesse dal disegno | 30 | 0 | 30 | 13 entità |
| Posizioni confluite in province uniche | 80 | 0 | 80 | per 78 il repository non dà i nomi; Najd, Hejaz sono nominati |
| Perimetro Yemen (nFlag residuo) | 1 | 0 | 1 | non è una posizione identificabile |
| Capoluoghi regionali assenti | 984 | 0 | 984 | enumerati uno per uno; ricerca individuale non completata |
| Popolazioni locali assenti | 1.000 | 0 | 1.000 | 984 regioni + 16 province uniche; non sommare/suddividere totali nazionali |
| Cifre demografiche esistenti, non ricontrollate sulla fonte primaria | 77 | 0 | 77 | mantenute tutte, incluse alternative e perimetri |
| Relazioni iniziali (stime di gioco) | 3.403 | 0 | 3.403 | identiche per coppia; non dati storici |
| Valutazioni illustrative | 3.060 | 0 | 3.060 | infrastrutture, stabilità, valore strategico × 1.020 province |

I conteggi delle categorie si sovrappongono: non devono essere sommati per produrre una percentuale globale di «storia verificata». Per il nucleo prioritario (capitali + etichette delle entità) sono state risolte **147 delle 158** voci inizialmente aperte; **11** sono ancora aperte. Gli 83 record e la data di scenario non cambiano. L'inventario TSV contiene 2.466 righe di voci e raggruppamenti, inclusi i record già verificati, fonti, esiti, lacune e piste. Per 984 capoluoghi e altrettante popolazioni regionali l'inventario identifica puntualmente i dati assenti, non sostituisce la ricostruzione delle fonti individuali.

### Cosa cambia nella pagina

- Campo `alliance_kind` con valori `formale`, `orientamento`, `status`, `cooperazione`, `incerto`; separa la natura dell'etichetta dalla sua verifica. Il contatore non presenta 78 etichette verificate come 78 alleanze. In scheda «Status o alleanza del proprietario», natura, fonte e stato di verifica; la richiesta all'AI usa il tipo corretto. L'etichetta principale **non** è un repertorio esaustivo di accordi: le principali adesioni multiple di Francia, Regno Unito, Grecia e Turchia sono precisate in nota.
- Cipro: trattati di alleanza e di garanzia distinti del 16 agosto 1960; non assegnato automaticamente a uno dei blocchi. Colore invariato.
- Le 14 repubbliche sovietiche non erano parti autonome del Patto di Varsavia. Le tre baltiche erano sotto controllo sovietico, con annessione non universalmente riconosciuta. Restano giocabili secondo la decisione dell'autore; non si altera la sovranità simulata né si cambiano i confini.
- Pakistan: sede del governo trasferita a Rawalpindi nel 1960 in base all'ordine presidenziale n. 20; non viene spacciata per una proclamazione formale della capitale. Islamabad era in costruzione.
- Stati della Tregua: entità distinta prima della federazione, nessuna capitale unica; Bahrain, Qatar, Kuwait, Brunei: stati protetti, non automaticamente colonie o alleati. Singapore: autonomo dal 1959, autorità britannica ancora su difesa e affari esteri. Il motore mantiene l'esclusione di Singapore dalle nazioni che agiscono automaticamente, come già in v41.
- Siria: regione della Repubblica Araba Unita (Damasco centro regionale, Cairo capitale dell'unione); Corea del Nord: sede effettiva Pyongyang e capitale costituzionale Seul; Berna: città federale. Vietnam del Sud: protocollo SEATO, non membership.
- Spagna: accordi di Madrid, non NATO; Finlandia: neutralità e assistenza condizionata, non Patto di Varsavia. Austria/Svizzera neutralità distinta dall'alleanza. Lega araba: appartenenza politica distinta dal trattato di difesa comune; il record dello Yemen si riferisce al regno settentrionale.
- Schede più robuste per URL lunghi; raggruppamenti cromatici esplicitamente di gioco. Le 83 tinte, nomi, giocabilità, 984 unità regionali, ordine, adiacenze, chiavi legacy e blocco SVG sono identici alla v41.
- Lo status di 24 record ora documenta l'appartenenza ONU alla data, senza dedurre il perimetro statistico. `status_review_date` registra il riesame senza attribuire la nuova data alle fonti di ottobre. I 77 valori e le alternative sono identici.

## Voci prioritarie lasciate aperte

| Voce | Fonte consultata (identificativo nel registro) | Che cosa manca |
|---|---|---|
| Oman – Mascate | CAP_OMN_APERTA | Distinguere il Sultanato, l'imamato, la residenza del sultano e il territorio rappresentato. |
| Qatar – Doha | CAP_QAT_APERTA | Profilo storico e rapporto 1972 non bastano a provare la sede al 1960. Una cronologia del progetto Origins of Doha indica 1916: https://originsofdoha.wordpress.com/wp-content/uploads/2015/03/a-history-of-doha-and-bidda1.pdf#page=16 ; ricercare l'atto originario. |
| Bahrein – Manama | CAP_BHR_APERTA | Datazione del passaggio da Muharraq discordante; manca atto coevo. La sede britannica del 1946 non è di per sé capitale nazionale. |
| Kuwait – Kuwait City | CAP_KWT_APERTA | Progetto del 1939, manca prova documentaria della sede effettiva nel 1960. |
| Bhutan – Thimphu/Punakha | CAP_BTN | Fonti di governo e ADB indicano 1955 e 1961; non si ricava con sicurezza la distinzione trasferimento/designazione. |
| Macao – Macao | CAP_MAC_APERTA | Annuario ONU 1952, manca conferma puntuale del 1960 del centro amministrativo. |
| Israele – orientamento | ISR_APERTO | Acquisto d'armi e relazioni di fatto non provano neutralità o trattato. |
| Oman – alleanza | OMN_STATUS_APERTO | Le posizioni sul Sultanato e sull'imamato divergono; influenza britannica non è alleanza. |
| Afghanistan – orientamento | AFG_APERTO | Valutazione diplomatica di altra parte nel 1959; serve conferma afghana alla fine del 1960. |
| Ceylon – orientamento | BANDUNG_APERTO | Bandung non prova assenza di alleanze; FRUS 1958 mostra anche un accordo di difesa UK non interamente rinnegato: https://history.state.gov/historicaldocuments/frus1958-60v15/d182 ; serve conferma a dicembre 1960. |
| Laos – orientamento | SEATO_PROTOCOLLO | Protocollo senza membership; crisi politica/militare del dicembre 1960, non attribuito un blocco dal protocollo. |

Le otto capitali segnate verificate prima di questo lavoro sono mantenute con le originarie riserve e fonti; non sono contate tra le nuove verifiche. La classificazione delle alleanze si riferisce alla voce principale documentata, non prova dell'assenza di ogni altro patto.

## Altri dati: evidenza, motivi per non cambiare

- **Cifre demografiche:** l'Annuario demografico ONU 1960 (tabella 5) è una pista autorevole sul 1960 ma contiene stime a metà anno, con perimetri non sempre corrispondenti. L'Annuario ONU 1960, elenco membri al 31 dicembre, indica per Cipro circa 562 mila ad aprile, e Malaya circa 6.815 mila a dicembre 1959. Non basta per scegliere tra 573/580 mila per Cipro o per spiegare 8.160 mila di Malaya. A/6700 Rev.1 parte II §453 cita 169.299 residenti a Macao nel censimento del 1960, compatibile con 169.000 arrotondato; non prova la fonte del CSV o la data esatta. La cifra della Giordania richiede perimetro Cisgiordania. I censimenti del Pakistan del 1961 distinguono le ali e la riforma 1960, ma i valori del CSV non possono essere attribuiti a tale censimento senza prova. Tutti i flag di perimetro e le alternative restano.
- **Status ancora senza fonte:** RFG/RDT, Svizzera, Monaco, Liechtenstein, San Marino, Andorra, Vaticano (null); Turchia, Cina, due Coree, due Vietnam, Mongolia, Palestina (testo del file). La Turchia ha un'etichetta geografica non politica; Cina/RDC e Coree/Vietnam richiedono distinzione fra controllo e riconoscimento; Vaticano richiede distinzione Santa Sede/Stato. L'elenco ONU moderno non rende gli Stati non membri dipendenti o non sovrani.
- **Confini**: Cisgiordania (Hansard, 27 aprile 1950, non riconoscimento generalizzato); Goa (risoluzione ONU 1542 XV), Sikkim (trattato 5 dicembre 1950); Ryukyu sotto amministrazione USA (fonte governativa giapponese); Golan territorio siriano occupato dal 1967 (risoluzione ONU 497); URSS/RSS (fonti costituzionali e atlante coevo). Le note sull'estensione della mappa conservano «da verificare», perché non sono le geometrie del 1960.
- **Guarnigioni**: quattro potenze a Berlino documentate da NARA/FRUS; non ricostruite consistenza o posizione precisa al 31 dicembre 1960. Entrambe le note restano.
- **Unità mancanti**: per Pakistan (censimento 1961 §1.8), India (atlante censuario 1961), Turchia (censimento 23 ottobre 1960), Thailandia (fascicoli censuari 1960), Filippine (censimento 1960, Agusan), Iraq (studio sul censimento 1957) si sono reperite piste specifiche. Non risolvono il georiferimento del CSV assente. Per altri paesi le piste sono cataloghi o testi generali; non equivalgono a verifiche conclusive. Per i nomi mancanti non è possibile una ricerca individuale attendibile senza l'elenco originale. Fonti singole nel TSV.
- **Confini e statistiche regionali:** non dedurre capoluoghi dal nome di un'unità o popolazione da una cella di Voronoi; non disegnare territori contesi con bordi odierni. Mancano il CSV originale, il geojson e lo script generatore. Ricerca e verifica individuale dei 984 capoluoghi e delle 984 popolazioni regionali **non completata** in questo passaggio. Per completarla servono fonti amministrative/censuarie per ciascun Paese, identificatori e perimetri originali.
- I testi sulle riforme e le date in COUNTRY_NOTES, la toponomastica delle 984 unità e l'intero repertorio di trattati bilaterali non sono stati ricertificati integralmente. Queste affermazioni non vengono promosse a dati verificati. Le tre copie di riferimento mantengono le proprie rappresentazioni storiche, con soltanto le sei rettifiche di status richieste dal test. Non sono la pagina corrente.

## Registro delle fonti per le correzioni

Gli identificativi nel TSV e nelle schede corrispondono alle seguenti fonti, con data e limiti. I testi delle fonti sono compendi originali, non riproduzioni estese. Le fonti marcate non conclusive non autorizzano la verifica. Il criterio applicato è quello del repository (documento d'epoca oppure due fonti concordanti). Per le capitali comuni l'annuario statistico 1960–61 costituisce una fonte contemporanea sui centri amministrativi, non sui confini o le cifre al 31 dicembre.

- **PROTOTYPE_LABEL** — Etichetta scritta dal prototipo (versione 29 e precedenti), senza una fonte: non è un dato verificato.

- **CAPITALE_NLD** — Capitale dei Paesi Bassi al 31 dicembre 1960. (1) Wikipedia (inglese), voce «Capital of the Netherlands» (https://en.wikipedia.org/wiki/Capital_of_the_Netherlands), pagina letta l'11 novembre 2026 da un assistente di ricerca e riscontrata il 12 novembre 2026 in una copia ridotta della voce: Amsterdam è riconosciuta come capitale dal 1814; la sede del governo e del parlamento è L'Aia; la Costituzione chiama Amsterdam capitale solo dalla revisione del 1983. (2) NH Nieuws, articolo sui quarant'anni di Amsterdam capitale formale (https://www.nhnieuws.nl/nieuws/322023/amsterdam-dit-jaar-officieel-40-jaar-hoofdstad-van-nederland-ik-dacht-200-jaar), pagina letta l'11 novembre 2026 da un assistente di ricerca: per secoli la città del governo fu L'Aia; solo nel 1983 la capitale è stata fissata di nuovo per iscritto. Fonti secondarie; il testo della Costituzione in vigore nel 1960 non è stato letto.

- **CAPITALE_FRG** — Capitale della Germania Ovest al 31 dicembre 1960. (1) Deutscher Bundestag, archivio web, pagina sulla sede del governo a Bonn (https://www.bundestag.de/webarchiv/textarchiv/2014/kw45_regierungssitz_bonn-337836), pagina letta l'11 novembre 2026 da un assistente di ricerca: per molti anni Bonn restò la capitale federale provvisoria e il «segnaposto» di Berlino. (2) berlin.de, «Berlin after 1945» (https://www.berlin.de/en/history/8481782-8619314-berlin-after-1945.en.html), pagina letta l'11 novembre 2026 da un assistente di ricerca: il 10 maggio 1949 il Consiglio parlamentare indicò Bonn come capitale provvisoria del nuovo Stato. Fonti istituzionali tedesche; il testo della decisione del 1949 non è stato letto.

- **CAPITALE_GDR** — Capitale della Germania Est al 31 dicembre 1960. (1) German History in Documents and Images (Istituto storico tedesco di Washington), Costituzione della Repubblica Democratica Tedesca del 7 ottobre 1949 (https://germanhistorydocs.org/de/die-besatzungszeit-und-die-entstehung-zweier-staaten-1945-1961/die-verfassung-der-deutschen-demokratischen-republik-7-oktober-1949), pagina letta l'11 novembre 2026 da un assistente di ricerca: l'articolo 2 dice che la capitale della Repubblica è Berlino. (2) Wikipedia (inglese), voce «East Berlin» (https://en.wikipedia.org/wiki/East_Berlin), pagina letta l'11 novembre 2026 da un assistente di ricerca: le potenze alleate occidentali non riconobbero Berlino Est come capitale della RDT. Il secondo punto poggia su una sola fonte secondaria.

- **CAPITALE_PHL** — Capitale delle Filippine al 31 dicembre 1960. (1) Sito ufficiale della Città di Quezon (https://quezoncity.gov.ph/?p=1658), pagina letta il 12 novembre 2026: la legge n. 333 del 17 luglio 1948 fece di Quezon City la capitale delle Filippine; il decreto presidenziale n. 940 del 24 giugno 1976 restituì il ruolo di capitale a Manila. (2) Encyclopaedia Britannica, voce «Quezon City» (https://www.britannica.com/place/Quezon-City), pagina letta l'11 novembre 2026 da un assistente di ricerca: Quezon City fu capitale delle Filippine dal 1948 al 1976; molte funzioni del governo nazionale restarono però a Manila, dove la sede del governo tornò nel 1976. I testi delle leggi non sono stati letti; non è stato accertato dove sedessero di fatto presidente e Congresso nel 1960.

- **CAPITALE_LAO** — Capitale del Laos al 31 dicembre 1960. (1) Encyclopaedia Britannica, voce «Louangphrabang» (https://www.britannica.com/place/Louangphrabang), pagina letta l'11 novembre 2026 da un assistente di ricerca: Luang Prabang restò la residenza reale e il centro religioso del Laos, mentre Vientiane fu fatta capitale amministrativa. (2) Keesing's Contemporary Archives, ottobre 1960 (copia su web.stanford.edu: https://web.stanford.edu/group/tomzgroup/pmwiki/uploads/1350-1960-10-06-Keesings-a-JLW.pdf), pagina letta l'11 novembre 2026 da un assistente di ricerca: il nuovo governo laotiano prestò giuramento a Vientiane il 2 settembre 1960. Nessuna pagina letta copre i combattimenti di Vientiane del dicembre 1960; non è stato accertato quando Vientiane divenne capitale amministrativa.

- **CAPITALE_ISR** — Capitale di Israele al 31 dicembre 1960. US Department of State, Office of the Historian, Foreign Relations of the United States 1958-1960, volume XIII, documento 65 del 20 febbraio 1959 (https://history.state.gov/historicaldocuments/frus1958-60v13/d65), pagina letta l'11 novembre 2026 da un assistente di ricerca: dice che la sede del governo israeliano si era spostata a Gerusalemme, che l'ambasciata americana e la maggior parte delle altre missioni diplomatiche restavano a Tel Aviv e che la questione di Gerusalemme andava risolta tenendo conto dell'interesse internazionale per la città. Documento d'epoca (1959). Non sono state lette pagine sulla proclamazione di Gerusalemme capitale da parte di Israele né sulla sede della Knesset nel 1960.

- **CAPITALE_YEM** — Capitale del Regno del Yemen (lo Yemen del nord, sotto l'imam Ahmad) al 31 dicembre 1960. (1) Encyclopaedia Britannica, voce «Sanaa» (https://www.britannica.com/place/Sanaa), pagina letta il 12 novembre 2026: sotto l'imam Ahmad la capitale fu spostata a Taiz; Sanaa tornò capitale con la rivoluzione del 1962. (2) Wikipedia (inglese), voce «Mutawakkilite Kingdom of Yemen» (copia archiviata il 29 ottobre 2021: https://webcf.waybackmachine.org/web/20211029031610/https://en.wikipedia.org/wiki/Mutawakkilite_Kingdom_of_Yemen), pagina letta l'11 novembre 2026 da un assistente di ricerca: la capitale fu Sanaa fino al 1948, poi Taiz. Non è stato accertato se Sanaa abbia conservato un ruolo formale dopo il 1948, né dove avessero sede le legazioni straniere.

- **CAPITALE_BRB** — Capitali delle due colonie britanniche che il prototipo tratta come una sola unità. (1) Wikipedia (inglese), voce «Crown Colony of Sarawak» (https://en.wikipedia.org/wiki/Crown_Colony_of_Sarawak), pagina letta il 12 novembre 2026: la scheda indica Kuching come capitale. (2) Wikipedia (inglese), voce «Crown Colony of North Borneo» (https://en.wikipedia.org/wiki/Crown_Colony_of_North_Borneo), pagina letta il 12 novembre 2026: la scheda indica Jesselton come capitale; la voce non dice quando lo divenne. (3) Encyclopaedia Britannica, voce «Kota Kinabalu» (https://www.britannica.com/place/Kota-Kinabalu), pagina letta l'11 novembre 2026 da un assistente di ricerca: il sito di Jesselton (oggi Kota Kinabalu) fu scelto nel 1946 per la nuova capitale del Borneo Settentrionale Britannico. Fonti secondarie.

- **CAP_EUROPA_1960** — Annuario statistico ufficiale della RDT 1960–1961, appendice III, tabella 3, capitale o centro amministrativo dei Paesi europei; dati coevi al 1959–1960, non verifica del numero di abitanti né dello status giuridico. Documento d'epoca. (https://www.gvoon.de/art/dokumente/1961/statistisches-jahrbuch-ddr-1960-1961-2/pdf/statistisches-jahrbuch-ddr-1960-1961-2-seite_003.pdf#page=1), pagina letta il 17 dicembre 2026.

- **CAP_CHE** — Annuario statistico RDT 1960–1961, tabella 3: Berna. Governo svizzero: Berna è città federale, sede del governo, non capitale stabilita formalmente. (https://www.gvoon.de/art/dokumente/1961/statistisches-jahrbuch-ddr-1960-1961-2/pdf/statistisches-jahrbuch-ddr-1960-1961-2-seite_003.pdf#page=1), pagina letta il 17 dicembre 2026. (https://www.aboutswitzerland.eda.admin.ch/en/federalism), pagina letta il 17 dicembre 2026.

- **CAP_ASIA_1960** — Annuario statistico ufficiale della RDT 1960–1961, appendice III, tabella 3: capitali o centri amministrativi asiatici; dati coevi. Le voci con status contestato, trasferimenti o discordanti sono trattate separatamente. Documento d'epoca. (https://www.gvoon.de/art/dokumente/1961/statistisches-jahrbuch-ddr-1960-1961-2/pdf/statistisches-jahrbuch-ddr-1960-1961-2-seite_004.pdf), pagina letta il 17 dicembre 2026.

- **CAP_ASIA_1960_2** — Annuario statistico ufficiale della RDT 1960–1961, appendice III, tabella 3: Ankara, Bangkok, Hanoi, Saigon-Cholon. Documento d'epoca. (https://www.gvoon.de/art/dokumente/1961/statistisches-jahrbuch-ddr-1960-1961-2/pdf/statistisches-jahrbuch-ddr-1960-1961-2-seite_005.pdf), pagina letta il 17 dicembre 2026.

- **CAP_RSS_1960** — Soviet Life, ottobre 1960, didascalie dei francobolli dedicati alle capitali delle repubbliche sovietiche (documentazione contemporanea dell’amministrazione sovietica, non riconoscimento internazionale delle annessioni). Documento d'epoca. (https://www.marxists.org/history/ussr/culture/soviet-life/full-issues/1960/sim_soviet-life_1960-10_10.pdf#page=66), pagina letta il 17 dicembre 2026.

- **CAP_CYP_1960** — Comune di Nicosia e Leventis Municipal Museum: Nicosia capitale della Repubblica indipendente dal 1960. (https://www.nicosia.org.cy/en-GB/discover/nicosia/nicosia/1963/), pagina letta il 17 dicembre 2026. (https://leventismuseum.org.cy/nicosia-1960-until-today/), pagina letta il 17 dicembre 2026.

- **CAP_PAK_1960** — Islamabad High Court, sentenza che cita il Presidential Order n. 20 del 1960 sullo spostamento della sede del governo a Rawalpindi; FRUS settembre 1960 documenta un trasferimento non ancora completato. Non è attestata qui la proclamazione formale della capitale. (https://mis.ihc.gov.pk/attachments/judgements/165009/1/W.P_2491_of_2023_Shehryar_Afridi_v_Federation_638394691733677366.pdf#page=66), pagina letta il 17 dicembre 2026. (https://history.state.gov/historicaldocuments/frus1958-60v15/d267), pagina letta il 17 dicembre 2026.

- **CAP_ARE_1960** — Forum of Federations: federazione costituita nel 1971; UK Home Office: elenco degli Stati della Tregua e date del loro status. Nel 1960 erano sceiccati distinti, non un unico Stato con capitale comune. (https://www.forumfed.org/libdocs/FedCountries/FC-UAE.pdf#page=3), pagina letta il 17 dicembre 2026. (https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/258238/pandpstates.pdf#page=4), pagina letta il 17 dicembre 2026.

- **CAP_BTN** — Bhutan Royal Audit Authority e Thimphu City indicano il trasferimento nel 1955; la storia della collaborazione Bhutan–ADB indica il 1961. Non è chiarita la distinzione tra trasferimento e dichiarazione formale al 31 dicembre 1960. (https://www.bhutanaudit.gov.bt/wp-content/uploads/2023/04/Performance-Audit-Report-of-Thimphu-Thromde-2023-1.pdf#page=21), pagina letta il 17 dicembre 2026. (https://thimphucity.bt/wp-content/uploads/2025/03/FAQ_Final.pdf#page=9), pagina letta il 17 dicembre 2026. (https://www.locjkt.or.id/application/docliblcjkt/upload/three-decades-development-partnership-bhutan-adb.pdf#page=46), pagina letta il 17 dicembre 2026.

- **CAP_TWN_1960** — Taipei City e Ministero della giustizia della Repubblica di Cina: sede temporanea del governo nazionale dal 1949. (https://www-ws.gov.taipei/001/Upload/public/Attachment/011116284336.pdf#page=11), pagina letta il 17 dicembre 2026. (https://www.tpc.moj.gov.tw/media/208858/04-preface.pdf#page=9), pagina letta il 17 dicembre 2026.

- **CAP_BRN_1960** — Dipartimento informazione del Brunei: la capitale Brunei Town fu ribattezzata Bandar Seri Begawan nel 1970; annuario ufficiale del Brunei. (https://www.information.gov.bn/Media%20Document%20Library/Brunei%20Today/brunei%20in%20brief_FINAL%202.pdf#page=60), pagina letta il 17 dicembre 2026. (https://www.information.gov.bn/Penerangan/Shared%20Documents/BIB2018_FINAL.pdf#page=24), pagina letta il 17 dicembre 2026.

- **CAP_HKG_1960** — Annuario demografico ONU 1952, tabella dei centri amministrativi; descrizione contemporanea del porto (1963). Victoria era il centro amministrativo di Hong Kong. (https://unstats.un.org/unsd/demographic-social/products/dyb/dybsets/1952%20DYB.pdf#page=213), pagina letta il 17 dicembre 2026. (https://www.iaphworldports.org/n-iaph/wp-content/uploads/ph/1963-4.pdf#page=36), pagina letta il 17 dicembre 2026.

- **CAP_TLS_1960** — Annuario demografico ONU 1952, centro amministrativo Dili; documento ONU A/5446/Add.1 del 1963, descrizione del Timor portoghese. (https://unstats.un.org/unsd/demographic-social/products/dyb/dybsets/1952%20DYB.pdf#page=213), pagina letta il 17 dicembre 2026. (https://digitallibrary.un.org/record/540830/files/A_5446_Add-1-EN.pdf#page=19), pagina letta il 17 dicembre 2026.

- **CAP_MAC_APERTA** — Annuario demografico ONU 1952 indica Macao: serve conferma specifica del 1960 per la sede amministrativa. (https://unstats.un.org/unsd/demographic-social/products/dyb/dybsets/1952%20DYB.pdf#page=213), pagina letta il 17 dicembre 2026.

- **CAP_QAT_APERTA** — Qatar Digital Library, profilo storico; rapporto del 1972. Non bastano a datare con precisione il ruolo di Doha nel 1960. (https://www.qdl.qa/en/historical-profile-qatar), pagina letta il 17 dicembre 2026. (https://thedocs.worldbank.org/en/doc/586101391204517332-0560011973/original/WorldBankGroupArchivesFolder1772671.pdf#page=4), pagina letta il 17 dicembre 2026.

- **CAP_BHR_APERTA** — Qatar Digital Library indica Muharraq capitale fino al 1923; datazione diversa in uno studio accademico recente. Serve un atto amministrativo coevo. (https://qdl.qa/en/historical-profile-bahrain), pagina letta il 17 dicembre 2026. (https://elib.uni-stuttgart.de/bitstreams/97a1259e-37f0-4080-889a-8af212e5b089/download#page=178), pagina letta il 17 dicembre 2026.

- **CAP_KWT_APERTA** — Portale governativo del Kuwait: progetto costituzionale del 1939; non dimostra l’effettiva adozione della sede nel 1960. (https://www.e.gov.kw/sites/kgoenglish/Pages/ApplicationPages/NewsDetail.aspx?nid=20511504), pagina letta il 17 dicembre 2026.

- **CAP_OMN_APERTA** — ONU: rapporto 1967 sul Sultanato e Annuario 1960, questione dell’Oman: Mascate non equivale necessariamente alla capitale dell’intero territorio rappresentato come Oman. (https://digitallibrary.un.org/record/1306062/files/A_6700_Rev-1-EN.pdf#page=32), pagina letta il 17 dicembre 2026. (https://cdn.un.org/unyearbook/yun/pdf/1960/1960_205.pdf#page=1), pagina letta il 17 dicembre 2026.

- **CAP_PRK_1960** — Annuario statistico RDT 1960–1961 indica Pyongyang; la Costituzione nordcoreana in vigore indicava Seul all’art. 103. Distinguere sede effettiva e capitale costituzionale. (https://www.gvoon.de/art/dokumente/1961/statistisches-jahrbuch-ddr-1960-1961-2/pdf/statistisches-jahrbuch-ddr-1960-1961-2-seite_004.pdf), pagina letta il 17 dicembre 2026. (https://www.hrnk.org/wp-content/uploads/pdfs/nkhr-resource-center/DPRK_Constitution.pdf#page=14), pagina letta il 17 dicembre 2026.

- **RAU_1960** — Comunicazione ONU del 1958 sulla Repubblica Araba Unita e annuario statistico RDT 1960–1961: Damasco centro della regione siriana; Cairo capitale dell’unione, che durò fino al 1961. Documento d'epoca. (https://digitallibrary.un.org/record/3993341/files/SG_664-EN.pdf#page=2), pagina letta il 17 dicembre 2026. (https://www.gvoon.de/art/dokumente/1961/statistisches-jahrbuch-ddr-1960-1961-2/pdf/statistisches-jahrbuch-ddr-1960-1961-2-seite_004.pdf), pagina letta il 17 dicembre 2026. (https://www.un.org/en/about-us/member-states/syrian-arab-republic), pagina letta il 17 dicembre 2026.

- **NATO_1960** — NATO: date di adesione, fondatori del 1949, Grecia e Turchia 1952 e RFG 1955. Etichetta principale, non elenco esaustivo di ogni accordo bilaterale. (https://nato.int/en/about-us/organization/nato-member-countries), pagina letta il 17 dicembre 2026. (https://nato.int/en/what-we-do/partnerships-and-cooperation/enlargement-and-article-10), pagina letta il 17 dicembre 2026.

- **VARSAVIA_1955** — Trattato registrato ONU n. 2962 del 1955: le otto parti contraenti, tra cui l’Albania, la RDT e l’URSS, non le singole repubbliche sovietiche. Documento d'epoca. (https://treaties.un.org/pages/showDetails.aspx?objid=08000002801488a3), pagina letta il 17 dicembre 2026.

- **RSS_STATUS_1960** — Trattato di Varsavia 1955 e Costituzione sovietica pubblicata nel 1958 (artt. 13–14 e 18-a). Le RSS appartenevano all’URSS ma non erano parti autonome del Patto; alcune disponevano di limitate competenze esterne. Documento d'epoca. (https://treaties.un.org/pages/showDetails.aspx?objid=08000002801488a3), pagina letta il 17 dicembre 2026. (https://www.marxists.org/history/ussr/culture/soviet-life/full-issues/1958/sim_soviet-life_1958_12.pdf#page=31), pagina letta il 17 dicembre 2026.

- **BALTICO_STATUS_1960** — Trattato di Varsavia 1955; FRUS 1958–1960 documenta il mancato riconoscimento statunitense dell’annessione baltica. Il controllo sovietico di fatto non implica riconoscimento della sovranità. Documento d'epoca. (https://treaties.un.org/pages/showDetails.aspx?objid=08000002801488a3), pagina letta il 17 dicembre 2026. (https://history.state.gov//historicaldocuments/frus1958-60v10p1/d6), pagina letta il 17 dicembre 2026.

- **SEATO_1954** — Trattato di Manila, registrazione ONU: parti contraenti; Francia, Regno Unito, Pakistan, Filippine e Thailandia. Documento d'epoca. (https://treaties.un.org/Pages/showDetails.aspx?objid=080000028014b021), pagina letta il 17 dicembre 2026.

- **CENTO_1960** — FRUS, riunione del CENTO del 10 marzo 1960; la trasformazione e rinomina del Patto di Baghdad nel 1959. Documento d'epoca. (https://history.state.gov/historicaldocuments/frus1958-60v12/d78), pagina letta il 17 dicembre 2026. (https://history.state.gov/historicaldocuments/frus1958-60v12/d73), pagina letta il 17 dicembre 2026.

- **PAK_PATTI_1960** — Trattato di Manila 1954 e FRUS, riunione CENTO del 10 marzo 1960: il Pakistan partecipa a entrambi. Documento d'epoca. (https://treaties.un.org/Pages/showDetails.aspx?objid=080000028014b021), pagina letta il 17 dicembre 2026. (https://history.state.gov/historicaldocuments/frus1958-60v12/d78), pagina letta il 17 dicembre 2026.

- **CYP_TRATTATO_1960** — Registrazione ONU del Trattato di alleanza del 16 agosto 1960 fra Cipro, Grecia e Turchia; distinto dal trattato di garanzia con Regno Unito, Grecia e Turchia. Documento d'epoca. (https://treaties.un.org/Pages/showDetails.aspx?objid=08000002801373ef), pagina letta il 17 dicembre 2026. (https://treaties.un.org/Pages/showDetails.aspx?clang=_en&objid=08000002801388a2), pagina letta il 17 dicembre 2026.

- **NATO_SEATO** — NATO: date di adesione; trattato di Manila 1954, Francia e Regno Unito parti contraenti. Documento d'epoca. (https://nato.int/en/about-us/organization/nato-member-countries), pagina letta il 17 dicembre 2026. (https://treaties.un.org/Pages/showDetails.aspx?objid=080000028014b021), pagina letta il 17 dicembre 2026.

- **NATO_CIPRO** — NATO: adesione greca del 1952; trattato di alleanza con Cipro e Turchia del 16 agosto 1960. Documento d'epoca. (https://nato.int/en/about-us/organization/nato-member-countries), pagina letta il 17 dicembre 2026. (https://treaties.un.org/Pages/showDetails.aspx?objid=08000002801373ef), pagina letta il 17 dicembre 2026.

- **TUR_PATTI** — NATO: adesione turca 1952; CENTO nel 1960; trattato di alleanza con Cipro e Grecia del 16 agosto 1960. Documento d'epoca. (https://nato.int/en/about-us/organization/nato-member-countries), pagina letta il 17 dicembre 2026. (https://history.state.gov/historicaldocuments/frus1958-60v12/d78), pagina letta il 17 dicembre 2026. (https://treaties.un.org/Pages/showDetails.aspx?objid=08000002801373ef), pagina letta il 17 dicembre 2026.

- **KOR_USA** — Trattato di mutua difesa USA–Repubblica di Corea, in vigore dal 1954. Documento d'epoca. (https://treaties.un.org/Pages/showDetails.aspx?objid=0800000280146bb3), pagina letta il 17 dicembre 2026.

- **TWN_USA** — Trattato di mutua difesa USA–Repubblica di Cina, in vigore dal 1955. Documento d'epoca. (https://treaties.un.org/Pages/showDetails.aspx?objid=080000028014607a), pagina letta il 17 dicembre 2026.

- **JPN_USA** — Trattato di mutua cooperazione e sicurezza USA–Giappone del 1960. Documento d'epoca. (https://treaties.un.org/doc/Publication/UNTS/Volume%20373/volume-373-I-5321-English.pdf#page=2), pagina letta il 17 dicembre 2026.

- **MYS_GBR** — Accordo di difesa e assistenza reciproca Regno Unito–Federazione della Malesia del 1957. Documento d'epoca. (https://treaties.un.org/Pages/showDetails.aspx?clang=_en&objid=0800000280142086), pagina letta il 17 dicembre 2026.

- **CHN_URSS** — Trattato sino-sovietico di amicizia, alleanza e assistenza reciproca del 1950. Documento d'epoca. (https://treaties.un.org/Pages/showDetails.aspx?objid=0800000280147e29), pagina letta il 17 dicembre 2026.

- **SEATO_PROTOCOLLO** — Trattato di Manila, protocollo: ambito di protezione esteso al territorio libero del Vietnam, Laos e Cambogia, senza adesione come membri. Documento d'epoca. (https://treaties.un.org/doc/Publication/UNTS/Volume%20209/v209.pdf#page=49), pagina letta il 17 dicembre 2026.

- **ORIENTE_1960** — FRUS dicembre 1960, documento 626: accordi con Mongolia, Corea e Vietnam del Nord e altri Paesi comunisti; FRUS 1962, documento 425: classificazione statunitense esplicita del blocco comunista. Orientamento generale, non trattato militare specifico. Documento d'epoca. (https://history.state.gov//historicaldocuments/frus1958-60v06/d626), pagina letta il 17 dicembre 2026. (https://history.state.gov/historicaldocuments/frus1961-63v07-09mSupp/d425), pagina letta il 17 dicembre 2026.

- **GOLFO_STATUS_1960** — UK Home Office, elenco e periodi di protected states; raccolta legislativa ONU del Regno Unito, status giuridico distinto da protectorates e colonie. Documento d'epoca. (https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/258238/pandpstates.pdf#page=4), pagina letta il 17 dicembre 2026. (https://legal.un.org/legislativeseries/pdfs/chapters/book4/book4_uk.pdf#page=27), pagina letta il 17 dicembre 2026.

- **OMN_STATUS_APERTO** — Hansard 22 luglio 1957: posizione britannica sulla sovranità del Sultanato; Annuario ONU 1960: posizioni in conflitto nella questione dell’Oman. Non assegnata un’alleanza o uno status unitario all’intera area. (https://hansard.parliament.uk/%E2%80%8CCommons/1957-07-22/debates/8b8d78a5-3177-40ab-9101-47535c8e1c3c/CommonsChamber), pagina letta il 17 dicembre 2026. (https://cdn.un.org/unyearbook/yun/pdf/1960/1960_205.pdf#page=1), pagina letta il 17 dicembre 2026.

- **COLONIE_GBR** — ONU, rapporti sui territori non autonomi A/4366 e A/5079: Hong Kong, Sarawak e Borneo settentrionale sotto amministrazione britannica. Documento d'epoca. (https://digitallibrary.un.org/record/829090/files/A_4366-EN.pdf#page=1), pagina letta il 17 dicembre 2026. (https://digitallibrary.un.org/nanna/record/843978/files/A_5079-EN.pdf?registerDownload=1&version=1&withMetadata=0&withWatermark=0#page=3), pagina letta il 17 dicembre 2026.

- **COLONIE_PRT** — ONU, risoluzione 1542 (XV) del 15 dicembre 1960 e rapporti A/5446/Add.1 e A/5160: Macao e Timor sotto amministrazione portoghese, territori non autonomi malgrado la qualifica portoghese di province d’oltremare. Documento d'epoca. (https://digitallibrary.un.org/record/540830/files/A_5446_Add-1-EN.pdf#page=4), pagina letta il 17 dicembre 2026. (https://digitallibrary.un.org/record/844200/files/A_5160-EN.pdf#page=27), pagina letta il 17 dicembre 2026.

- **SGP_STATUS_1960** — National Archives e Corte d’appello di Singapore: dal 3 giugno 1959 Stato di Singapore autonomo, non più formalmente colonia; difesa e affari esteri sotto autorità britannica. (https://cdn.nationalarchives.gov.uk/documents/migrated-archives-7-tranche-guide.pdf#page=13), pagina letta il 17 dicembre 2026. (https://www.elitigation.sg/gd/s/2011_SGCA_9), pagina letta il 17 dicembre 2026.

- **AUT_NEUTRALITA** — Legge costituzionale austriaca sulla neutralità permanente del 26 ottobre 1955. Documento d'epoca. (https://www.ris.bka.gv.at/Dokumente/Erv/ERV_1955_211/ERV_1955_211.html), pagina letta il 17 dicembre 2026.

- **CHE_NEUTRALITA** — Confederazione Svizzera: politica di neutralità e guida ufficiale 2026, neutralità permanente riconosciuta nel 1815. (https://www.admin.ch/en/switzerlands-policy-of-neutrality), pagina letta il 17 dicembre 2026. (https://www.bk.admin.ch/dam/en/sd-web/KYXe43NjDhNT/The%20Swiss%20Confederation.%20A%20brief%20guide%202026.pdf), pagina letta il 17 dicembre 2026.

- **FIN_TRATTATO** — Trattato di amicizia, cooperazione e mutua assistenza del 1948, artt. 1–2: difesa condizionata; non appartenenza al Patto di Varsavia. Documento d'epoca. (https://treaties-prod.un.org/doc/Publication/UNTS/Volume%2048/v48.pdf#page=164), pagina letta il 17 dicembre 2026.

- **ESP_MADRID** — Accordi USA–Spagna del 1953, UN Treaty Series vol. 207: basi e aiuto militare, non adesione alla NATO nel 1960. Documento d'epoca. (https://treaties.un.org/doc/Publication/UNTS/Volume%20207/v207.pdf#page=100), pagina letta il 17 dicembre 2026. (https://treaties.un.org/doc/Publication/UNTS/Volume%20207/v207.pdf#page=78), pagina letta il 17 dicembre 2026.

- **YUG_NON_ALL** — FRUS, 21 dicembre 1960: politica jugoslava di indipendenza da entrambi i blocchi; non significa adesione al Movimento dei non allineati prima della fondazione del 1961. Documento d'epoca. (https://history.state.gov/historicaldocuments/frus1958-60v10p2/d177), pagina letta il 17 dicembre 2026.

- **BTN_INDIA** — Trattato di amicizia India–Bhutan 1949, art. 2: guida indiana negli affari esteri; non attribuita automaticamente un’alleanza militare. Documento d'epoca. (https://www.mea.gov.in/Portal/LegalTreatiesDoc/BT49B2244.pdf#page=1), pagina letta il 17 dicembre 2026.

- **NPL_INDIA** — Trattato di pace e amicizia India–Nepal del 1950: consultazione e cooperazione in materia di sicurezza; non equiparato a patto militare. Documento d'epoca. (https://www.mea.gov.in/Portal/LegalTreatiesDoc/NP50B1226.pdf#page=1), pagina letta il 17 dicembre 2026.

- **LEGA_ARABA** — Patto della Lega degli Stati arabi 1945, registrato ONU; il trattato di difesa comune del 1950 è distinto e non è stata ricostruita la ratifica di ogni Stato al 1960. Documento d'epoca. (https://treaties.un.org/pages/showDetails.aspx?objid=080000028015a44b), pagina letta il 17 dicembre 2026. (https://avalon.law.yale.edu/21st_century/arabjoin.asp), pagina letta il 17 dicembre 2026.

- **BANDUNG_APERTO** — Conferenza di Bandung del 1955, Office of the Historian: partecipazione o sponsorizzazione non prova assenza di alleanze nel 1960 (partecipò anche il Pakistan). Serve una fonte specifica sulla politica estera alla data. (https://history.state.gov/milestones/1953-1960/bandung-conf), pagina letta il 17 dicembre 2026.

- **AFG_APERTO** — FRUS 1959, asserzione del ministro pakistano sulla politica afghana; non prova la posizione afghana al 31 dicembre 1960. (https://history.state.gov//historicaldocuments/frus1958-60v15/d136), pagina letta il 17 dicembre 2026.

- **ISR_APERTO** — FRUS 1960, richiesta israeliana di armamenti: non basta a dimostrare un orientamento non allineato né un trattato di alleanza. (https://history.state.gov/historicaldocuments/frus1958-60v13/d153), pagina letta il 17 dicembre 2026.

- **IRL_NEUTRALITA** — University College Dublin, Tonra 2007, e Cambridge University Press, Sixties Ireland: mancata adesione alla NATO, neutralità militare ambigua e orientamento politico anticomunista, non neutralità giuridica permanente. (https://www.ucd.ie/t4cms/tonra_2007_irishforeignpolicy.pdf#page=26), pagina letta il 17 dicembre 2026. (https://www.cambridge.org/core/books/abs/sixties-ireland/international-relations/6451757FAE2E8D61AA4894E8893EA7D8), pagina letta il 17 dicembre 2026.

- **SWE_NEUTRALITA** — FRUS NSC 6006/1, 6 aprile 1960, e dichiarazione del governo svedese del 2024: non allineamento in tempo di pace, neutralità in guerra e preparativi riservati per il sostegno occidentale. Documento d'epoca. (https://history.state.gov/historicaldocuments/frus1958-60v07p2/d300), pagina letta il 17 dicembre 2026. (https://government.se/speeches/2024/03/statement-of-government-policy-following-swedens-accession-to-nato/), pagina letta il 17 dicembre 2026.

- **IND_ORIENTAMENTO** — FRUS vol. XV, documento 6: documento della politica USA che descrive esplicitamente la politica indiana di non allineamento; non indica adesione al Movimento fondato nel 1961. Documento d'epoca. (https://history.state.gov/historicaldocuments/frus1958-60v15/d6), pagina letta il 17 dicembre 2026.

- **IDN_ORIENTAMENTO** — FRUS, NSC 6023 del 19 dicembre 1960: politica di equilibrio e aiuti dai due blocchi; orientamento, non neutralità giuridica. Documento d'epoca. (https://history.state.gov/historicaldocuments/frus1958-60v17/d293), pagina letta il 17 dicembre 2026.

- **KHM_ORIENTAMENTO** — FRUS dicembre 1960, documento 158, politica di neutralità del governo cambogiano; protocollo SEATO distinto dalla membership. Documento d'epoca. (https://history.state.gov/historicaldocuments/frus1958-60v16/d158), pagina letta il 17 dicembre 2026. (https://treaties.un.org/doc/Publication/UNTS/Volume%20209/v209.pdf#page=49), pagina letta il 17 dicembre 2026.

- **MMR_ORIENTAMENTO** — FRUS 1961–1963, documento 49 del marzo 1962, descrive la continuità della politica neutrale rispetto al 1958. La partecipazione alla conferenza di Bandung del 1955 corrobora il contesto, non è prova di adesione al Movimento del 1961. (https://history.state.gov/historicaldocuments/frus1961-63v23/d49), pagina letta il 17 dicembre 2026. (https://history.state.gov/milestones/1953-1960/bandung-conf), pagina letta il 17 dicembre 2026.


### Status demografici riesaminati il 17 dicembre

- **UN_MEMBERS** — Nazioni Unite, elenco degli Stati membri con la data di ammissione (PDF, edizione 2025): https://www.un.org/sites/un2.un.org/files/un_member_states_2025.pdf
- **OHH_KUWAIT** — US Department of State, Office of the Historian, Kuwait: https://history.state.gov/countries/kuwait
- **OHH_BRUNEI** — US Department of State, Office of the Historian, Brunei: https://history.state.gov/countries/brunei
- **WP_PERSIAN_GULF_RESIDENCY** — Wikipedia (inglese), Persian Gulf Residency: https://en.wikipedia.org/wiki/Persian_Gulf_Residency
- **WP_TRUCIAL_STATES** — Wikipedia (inglese), Trucial States: https://en.wikipedia.org/wiki/Trucial_States
- **WP_SINGAPORE** — Wikipedia (inglese), State of Singapore: https://en.wikipedia.org/wiki/State_of_Singapore
- **UN_ROSTER_1960** — ONU, Yearbook 1960, elenco dei membri al 31 dicembre 1960: https://cdn.un.org/unyearbook/yun/pdf/1960/1960_701.pdf
- **UN_GROWTH** — ONU, cronologia storica delle adesioni (Stati fondatori): https://www.un.org/en/about-us/growth-in-un-membership
- **UN_1955** — ONU, 70º anniversario delle 16 adesioni del 1955: https://www.un.org/en/delegate/un-stamps-honour-70-years-membership-united-nations
- **UN_MEMBERS_2023** — ONU, elenco delle date di adesione: https://www.un.org/sites/un2.un.org/files/member_states.pdf
- **UK_PROTECTED** — UK Home Office, status e periodi dei protected states: https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/258238/pandpstates.pdf#page=4
- **UN_UK_LAW** — Raccolta legislativa ONU del Regno Unito, protected states: https://legal.un.org/legislativeseries/pdfs/chapters/book4/book4_uk.pdf#page=27
- **SGP_COURT** — Corte d’appello di Singapore, cessazione dello status formale di colonia nel 1959: https://www.elitigation.sg/gd/s/2011_SGCA_9
- **SGP_NA** — National Archives britannici, autonomia di Singapore: https://cdn.nationalarchives.gov.uk/documents/migrated-archives-7-tranche-guide.pdf#page=13

### Fonti candidate per dati non risolti
- [Annuario ONU 1960, elenco dei membri](https://cdn.un.org/unyearbook/yun/pdf/1960/1960_701.pdf).
- [Annuario demografico 1960, tabella 5](https://digitallibrary.un.org/nanna/record/3892203/files/1960_DYB.pdf?registerDownload=1&version=1&withMetadata=0&withWatermark=0#page=160).
- [ONU, A/6700 Rev.1 parte II, Macao §453](https://digitallibrary.un.org/record/3810458/files/A_6700_Rev-1%28PartII%29-EN.pdf#page=62).
- [ONU, World Population Prospects](https://population.un.org/wpp/) (serie attuale e geografie non automaticamente comparabili).
- Le fonti per singole note, collocazioni e casi demografici sono nel TSV.

## Collaudo eseguito

Ambiente: Node.js 24.24.0, Playwright, Chromium 158.0.8127.0 (binario locale disponibile; il browser predefinito previsto da Playwright non era installato). Nessun accesso all'AI reale, a Claude o ai salvataggi originali. I test impiegano dati temporanei e fixture del repository. Non è un collaudo Waterfox sul Bolide.

- Baseline v41: `node --test` **94/94**.
- Finale: `node --test` **96/96** (incluse due nuove prove su natura dell'etichetta e indipendenza status/cifre).
- `npm run dati:controlla` e `npm run censimento:controlla`: OK, dati incorporati parola per parola e tabelle sincronizzate.
- `node tests/browser/run.js`: tutte le 23 suite eseguite; primo ciclo **2.465 passati / 4 falliti**. I quattro insuccessi erano aspettative obsolete: nota ucraina (1), elenco delle nazioni automatiche dopo il cambio di denominazione di Singapore (2), dicitura di data/fonte dello status (1). Corrette le aspettative senza cambiare l'esclusione delle cinque entità e senza disattivare le prove. Rieseguite le suite interessate e quelle toccate dalle successive precisazioni: `t2` 60/60, `t15` 210/210, `t16` 69/69, `t17` 93/93, `t18` 192/192. Quindi **2.469 controlli del ciclo ordinario superati considerando i riesami**; non si tratta di un singolo ciclo integrale finale senza errori.
- La suite facoltativa prestazioni `t6_perf.js` è stata eseguita separatamente: **5/5**. Misure indicative dell'ambiente: aggiornamento etichette allo zoom 0,32 ms, selezione provincia 1,11 ms, passo zoom 2,73 ms, 3.748 nodi DOM.
- `t17` controlla tutte le 1.020 schede, fonti, diciture, contatori, trasferimento di proprietà, accessibilità e guasti del JSON. Prima del fix CSS dei collegamenti lunghi si rilevava overflow; dopo il fix la regressione a 390 px passa.
- `t25` 148/148 comprende **30 salvataggi delle versioni 29–40 testati su copie**, non file di partita del giocatore.
- Confronto indipendente con l'albero v41: 83 identificativi, nomi, tinte e giocabilità invariati; blocco SVG identico; 984 unità, ordine, adiacenze, chiavi legacy e note di posizione identiche; 3.403 relazioni iniziali identiche; 77 cifre, fonti numeriche, perimetri e alternative identici.
- `git diff --check`: OK. Il diff è destinato alla base v41 indicata sopra, da applicare in un ramo di prova, senza merge automatico.

**Verdetto:** revisione documentata del nucleo storico e collaudo applicativo positivi dopo i riesami, ma **audit generale non concluso** per i dati territoriali e demografici ancora privi di fonti puntuali; non è una release stabile né una pubblicazione.
