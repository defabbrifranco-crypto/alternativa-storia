# Pax Historia · La popolazione mancante

**Scenario del 31 dicembre 1960 · v41 con province · Ricerca del 23 dicembre 2026**

La build contiene 174 entità. Per 132 esiste almeno un record demografico diretto. Il Pakistan ne ha due per le ali. Restano 41 entità senza dato proprio, di cui 32 giocabili. Le 14 repubbliche sovietiche rientrano già nel perimetro dichiarato del totale URSS.

Fra le 41 lacune ci sono 7 Stati indipendenti, 14 repubbliche sovietiche e 20 territori o insiemi di territori. Nessuno dei sette Stati dispone qui di una cifra completa verificata per il 31 dicembre. Per cinque si può mostrare un riferimento del 1960 conservando la data originale. Per Liberia e Australia è preferibile lasciare il campo aperto.

Sono documentate al giorno esatto le popolazioni di fatto di Ceuta e Melilla e una stima molto arrotondata per il Ruanda-Urundi. Per la Nuova Guinea olandese e le Salomone britanniche i documenti parlano di fine anno. Le due diciture temporali restano distinte.

## Come leggere i risultati

Le cifre sono persone. Un campo vuoto significa che nessuna cifra singola è stata selezionata. Le alternative restano leggibili nelle note. Il campo abitanti_fonte va letto con data e definizione della misura. Non sommare la colonna. Nessuna interpolazione, proiezione su confini moderni o attribuzione di zero per assenza di dati. I riferimenti sono stati consultati entro il 23 dicembre 2026, anche tramite i rinvii del registro della build. Le pagine PDF indicano il foglio del file quando differisce dalla numerazione stampata. I rapporti che riprendono la stessa rilevazione non sono conferme indipendenti.

| Classe | Esito | Righe | ID |
| --- | --- | --- | --- |
| C | Censimento del 31 dicembre | 2 | CEU, MEL |
| S | Stima arrotondata del 31 dicembre | 1 | RUA |
| F | Stima di fine 1960 | 2 | WNG, SLB |
| R | RSS al 1º gennaio 1961 | 14 | UKR, BLR, MDA, EST, LVA, LTU, GEO, ARM, AZE, KAZ, UZB, TKM, TJK, KGZ |
| D | Riferimento del 1960 | 10 | GHA, CMR, NGA, ETH, ZAF, BCM, RHF, TTP, CEN, RAP |
| A | Dato parziale o discordante | 7 | LBR, AUS, GEL, PCN, WLF, USI, BRB |
| N | Nessun totale documentato | 5 | TAA, EPR, CLP, ACI, HMI |
| P | Copertura per ali | 1 | PAK |

**29 cifre di riferimento, 12 casi aperti e un controllo per il Pakistan.** Le classi C e S distinguono censimenti e stime alla data. F conserva la dicitura fine anno. R e D restano da verificare al giorno dello scenario. A e N lasciano vuoto il campo numerico. P evita un doppione. I codici delle fonti rimandano al repertorio in fondo.

## Sette Stati indipendenti

| ID | Entità | Cifra selezionata | Data del dato o del confronto | Classe | Fonti |
| --- | --- | --- | --- | --- | --- |
| GHA | Ghana | 6.726.815 | 1960-03-20 | D | GH GH2 NZ ECA |
| CMR | Repubblica del Camerun | 3.273.954 | 1960, giorno non indicato | D | CM BC UN61A ECA |
| NGA | Nigeria | 34.296.000 | 1960-07-01 | D | NZ NG BC ECA WPP |
| ETH | Etiopia | 20.000.000 | 1960-07-01 | D | UN61A WPP ECA |
| ZAF | Unione Sudafricana | 15.994.181 | 1960-09-06 | D | ZA ZA2 ZA3 NZ ECA2 |
| LBR | Liberia | — | 1960-07-01 e metà 1960 | A | UN61B ECA LB |
| AUS | Australia | — | 1960-12-31 | A | AU AU2 AU3 AU4 |

**GHA · Censimento, notte di riferimento.** Ghana, intero paese. Otto unità nella build. Rilevazione durata circa sei settimane. Le due serie di metà anno, 6.691.000 (NZ) e 6.777.000 (ECA), sono stime distinte. Preferire il conteggio con la sua data, senza estrapolarlo a dicembre.

**CMR · Stima OMS, precisione apparente.** Repubblica del Camerun, 432.500 km² nella voce OMS. Escluso il territorio britannico. La voce OMS separa i due Camerun. La serie ONU da 4.097.000 al 1º luglio è affiancata a circa 475.000 km², area più ampia. L’area e la popolazione possono avere periodi diversi. Non sottrarre meccanicamente il sud di BCM e non usare il totale maggiore.

**NGA · Stima ONU ripresa dall’annuario neozelandese.** Federazione della Nigeria, 339.000 mi² nella serie. BCM è separato sulla mappa. La coincidenza con l’aggregato OMS meno BCM è un controllo aritmetico. L’OMS elenca il Camerun meridionale fra i componenti. L’ECA indica 50 milioni su 924.000 km² e l’ONU discute la sottostima della serie pre-1963. Non chiudere la scheda.

**ETH · Stima governativa, arrotondata.** Etiopia federata con Eritrea. Asmara è in ETH. La nota 6 della ricostruzione ONU include l’Eritrea nella serie successiva alla federazione. La nota 5 riguarda il periodo anteriore. L’annuario indica 1.184.320 km². Nessun censimento alla data e nessuna aggiunta per l’Eritrea.

**ZAF · Censimento, serie con esclusioni.** Unione Sudafricana senza visitatori stranieri e senza Walvis Bay, trattata statisticamente con l’Africa del Sud-Ovest. La mappa colloca Walvis Bay in SWA. L’altra tabella ONU riporta 16.002.797, differenza 8.616 non attribuita automaticamente alla baia. Le stime da 14.929.000 e 15.822.000 non sostituiscono il censimento.

**LBR · Stime contrastanti.** Liberia, intero paese. L’ONU riporta 1.290.000 a luglio, la serie ECA 980.000 a metà anno (nota b). Divergenza di 310.000. Il primo censimento, 2 aprile 1962, registra 1.016.443. È più vicino alla serie bassa, ma non autorizza una retrodatazione.

**AUS · Serie ufficiale incompleta.** Sei Stati e territori interni. Territori esterni separati. 10.391.920 è la stima ufficiale di fine anno. La definizione dell’epoca esclude parte dei popoli aborigeni e degli isolani dello Stretto di Torres, come precisato dall’ABS. Non vale come totale inclusivo e non consente una correzione a mano.

## Tre fonti al 31 dicembre e due stime di fine anno

| ID | Entità | Cifra selezionata | Data del dato o del confronto | Classe | Fonti |
| --- | --- | --- | --- | --- | --- |
| CEU | Ceuta | 73.182 | 1960-12-31 | C | ES ES2 ES3 |
| MEL | Melilla | 79.056 | 1960-12-31 | C | ES ES2 ES3 |
| RUA | Ruanda-Urundi | 5.000.000 | 1960-12-31 | S | RU1 RU RU2 |
| WNG | Nuova Guinea olandese | 737.000 | fine 1960 | F | WN WN2 |
| SLB | Isole Salomone britanniche | 124.076 | fine 1960 | F | SL2 SL |

**CEU · Censimento, popolazione di fatto.** Ceuta soltanto. Le plazas menores sono una riga distinta. Controllo per sesso nella tavola INE, 40.490 + 32.692. Dato locale documentato. Non è popolazione di diritto. L’eventuale inclusione nella serie ESP del gioco resta da verificare.

**MEL · Censimento, popolazione di fatto.** Melilla soltanto. Le plazas menores sono una riga distinta. Controllo per sesso nella tavola INE, 42.626 + 36.430. Dato locale documentato. Non è popolazione di diritto. L’eventuale inclusione nella serie ESP del gioco resta da verificare.

**RUA · Stima ONU molto arrotondata.** Intero territorio fiduciario del Ruanda-Urundi, circa 54.000 km². La fonte alla data esatta dà circa 5 milioni. Altri documenti danno 4.928.890 nel 1960. Non trasformare il secondo numero in un conteggio del 31 dicembre. Non aggiungere separatamente minoranze o due Stati successori.

**WNG · Stima amministrativa al migliaio.** Nuova Guinea olandese e isole adiacenti, parte occidentale. 402.000 papuani registrati e 300.000 non registrati danno 702.000. Il totale pubblicato include anche 16.000 europei e 19.000 asiatici secondo le categorie del documento. Controllare IDN prima di aggregare. PAP e NGU sono separati.

**SLB · Stima da censimento campionario del 1960-11-09.** Protettorato britannico delle Salomone, senza Bougainville. Due pubblicazioni ONU riprendono lo stesso rapporto. Il dettaglio all’unità è quello pubblicato. Il campionamento non equivale a una conta integrale il 31 dicembre.

## Altri territori dell’Africa

| ID | Entità | Cifra selezionata | Data del dato o del confronto | Classe | Fonti |
| --- | --- | --- | --- | --- | --- |
| BCM | Camerun britannico | 1.652.000 | 1960, giorno non indicato | D | BC NG |
| RHF | Federazione della Rhodesia e del Nyasaland | 8.330.000 | 1960-07-01 | D | NZ ECA2 |
| TAA | Terre australi francesi (isole) | — | 1950–51 e 1962–63 | N | TA TA2 |
| EPR | Isole sparse francesi dell’Oceano Indiano | — | 1952–68, contesto | N | EP EP2 |

**BCM · Stima OMS.** Camerun sotto amministrazione britannica, settentrionale e meridionale. Il valore di 1.440.509 è del censimento 1952–53. La separazione amministrativa avviene nel 1961, il 1º giugno per il nord e il 1º ottobre per il sud. Mantenere una sola unità nel 1960.

**RHF · Stima federale ONU.** Rhodesia del Nord, Rhodesia del Sud e Nyasaland. L’ECA riporta per il 1960 rispettivamente 2.420.000, 3.070.000 e 2.830.000, in tutto 8.320.000. Scarto di 10.000 rispetto alla serie federale, causa non accertata. Non ripartire la differenza e non sommare totale e componenti.

**TAA · Presidi, nessun totale.** Crozet, Kerguelen, Saint-Paul e Amsterdam. Escluse Terra Adelia e Isole sparse. Le fonti distinguono insediamento permanente e basi. A Kerguelen la base esiste già, a Crozet la costruzione è successiva. Mancano gli effettivi di tutte le stazioni a dicembre. Nessuno zero implicito.

**EPR · Lavoratori e personale di stazione.** Juan de Nova, Gloriose, Tromelin, Europa e Bassas da India. La concessione SOFIM del 1952 e il lavoro di mauriziani e seychellesi a Juan de Nova impediscono di trattare l’insieme come vuoto. Mancano ruolini e presenze per tutte le isole al 31 dicembre.

## Altri territori dell’Oceania

| ID | Entità | Cifra selezionata | Data del dato o del confronto | Classe | Fonti |
| --- | --- | --- | --- | --- | --- |
| TTP | Territorio fiduciario delle Isole del Pacifico | 76.500 | 1960-07-01 | D | TT TT2 DY |
| GEL | Gilbert ed Ellice | — | fine 1960 | A | GE DY GE2 |
| CEN | Canton ed Enderbury | 320 | censimento 1960 | D | US US2 GE2 |
| PCN | Pitcairn | — | fine 1960 e 1960-12-31 | A | PC PC2 PC3 |
| WLF | Wallis e Futuna | — | metà 1960 e anno 1960 | A | WF WF2 |
| RAP | Isola di Pasqua | 1.134 | 1960-11-29 (data nazionale) | D | RA RA2 RA3 |
| USI | Isole minori statunitensi del Pacifico | — | censimento 1960 | A | US US2 US3 |
| CLP | Clipperton | — | fonti successive al 1960 | N | CL |
| ACI | Isole Ashmore e Cartier | — | scheda contemporanea | N | AC |
| HMI | Isole Heard e McDonald | — | 1955 e 1960–61 | N | HM HM2 |

**TTP · Stima dei residenti totali, alle centinaia.** Territorio fiduciario del Pacifico, Marianne settentrionali, Caroline e Marshall. Guam esclusa. 75.800 residenti civili. La differenza di 700 riguarda la definizione del totale. 75.545 nella colonna censuaria e 77.000 nella serie ONU in migliaia hanno basi diverse. Mantenere il dato US Census con la sua data.

**GEL · Stima amministrativa, perimetro aperto.** Colonia Gilbert ed Ellice. La build distingue Canton ed Enderbury. 46.186 nel rapporto amministrativo. Per metà 1960 la serie ONU da 46.000 include il condominio, mentre un’altra tavola ONU lo distingue. L’inclusione nei 46.186 non è esplicita. Non sottrarre 320 e non sommare CEN.

**CEN · Conteggio censuario pubblicato.** Canton ed Enderbury, condominio anglo-statunitense. Enderbury risultava disabitata al censimento. La tavola dà 320 per la coppia. Non è il numero di fine anno. Non sommare a GEL se la serie adottata include il condominio.

**PCN · Doppia attestazione e stima discorde.** Pitcairn e dipendenze, solo Pitcairn abitata secondo A/5081/Add.3. 148 a fine anno sia in A/5081/Add.2 sia nella serie 1959–61. A/5081/Add.3 stima 150 al 31 dicembre. Preferenza documentaria per 148, senza prova che 150 sia un arrotondamento.

**WLF · Stime arrotondate discordanti.** Wallis e Futuna sul posto, distinta la popolazione emigrata in Nuova Caledonia. La tabella ONU indica «x8» in migliaia, circa 8.000. Lo studio sulle migrazioni riferisce 9.000 nel 1960. Serve la serie amministrativa locale con data, copertura e criterio di residenza.

**RAP · Censimento cileno del 1960.** Isola di Pasqua, popolazione censuaria locale. La serie comunale e il piano del parco concordano. Il 29 novembre è la data del censimento nazionale. Verificare il giorno di rilevazione sull’isola e ogni futuro aggregato cileno.

**USI · Subtotale di tre gruppi.** Wake, Midway, Johnston con Sand, Palmyra, Jarvis, Baker, Howland e Kingman. Midway 2.356, Wake 1.097 e Johnston con Sand 156 danno 3.609. Baker, Howland e Jarvis risultano disabitate. Palmyra e Kingman non furono censite. Esclusi Guam, CEN e TTP. Non usare il subtotale per tutto USI.

**CLP · Storia delle missioni.** Atollo di Clipperton. L’assenza di abitanti alla data del rapporto e la cronologia delle missioni non attestano le presenze del 31 dicembre 1960. Mancano un registro o una dichiarazione puntuale.

**ACI · Informazione qualitativa.** Ashmore e Cartier, territorio esterno australiano. La descrizione governativa attuale parla di isole disabitate. Non prova chi fosse presente a fine 1960, compresi eventuali equipaggi. Nessun valore numerico assegnato.

**HMI · Cronologia di base e spedizioni.** Heard e McDonald, territorio esterno australiano. Stazione chiusa il 9 marzo 1955. La cronologia registra passaggi il 5 marzo 1960 e il 6 marzo 1961. Non è un elenco completo dei presenti a fine 1960.

## Borneo britannico e Pakistan

| ID | Entità | Cifra selezionata | Data del dato o del confronto | Classe | Fonti |
| --- | --- | --- | --- | --- | --- |
| BRB | Borneo Britannico (Sarawak e Nord Borneo) | — | 1960-06-14 e 1960-08-09 | A | BOR BOR2 |
| PAK | Pakistan | — | 1960-07-01 (confronto) | P | NZ PK PK2 PK3 |

**BRB · Due censimenti distinti.** Sarawak e Borneo Settentrionale britannico. Brunei escluso. Sarawak 744.529 il 14 giugno e Nord Borneo 454.421 il 9 agosto. La somma 1.198.950 combina date diverse. Verificare anche la serie MYS, che potrebbe includere questi territori, prima di aggregare.

**PAK · Due valori di gioco provvisori.** Pakistan occidentale e orientale, rispettivamente 9 e 3 divisioni nella pagina. PAK_W 45.928.000 e PAK_E 50.980.000. La somma di controllo di 96.908.000 supera di 4.308.000 la stima ONU di 92.600.000. Per il 1961 il PBS riporta 42.880.378 sul territorio occidentale di 796.096 km², incluse le FATA. Per l’est una dichiarazione in sede ONU riporta circa 50,84 milioni. Da verificare perimetro del Kashmir e copertura delle divisioni. Nessun terzo record.

## Repubbliche sovietiche

Il record urss vale 213.780.000 e dichiara come perimetro l’intero Stato. La mappa assegna a URSS 20 unità della parte russa e tratta separatamente le altre 14 repubbliche. L’annuario fornisce direttamente 120.554.000 per la RSFS Russa e 216.151.000 per tutta l’Unione al 1º gennaio 1961. Le 14 RSS sommano a 95.597.000. Sono un dettaglio del totale, mai un’aggiunta. Per statistiche territoriali servirebbe una voce distinta per la parte russa oppure un totale federale esplicitamente escluso dalle somme locali. Non calcolare una Russia residua sottraendo dati di serie diverse.

La somma delle colonne urbana e rurale coincide con il totale per tutte le 15 repubbliche e per l’Unione. Risultano 108.273.000 abitanti urbani e 107.878.000 rurali. Per la RSFS Russa sono 66.195.000 e 54.359.000. La fonte esprime le cifre in migliaia. Il dato vale per il 1º gennaio, senza anticiparlo di un giorno.

| ID | RSS | Totale | Urbana | Rurale | Fonti |
| --- | --- | --- | --- | --- | --- |
| UKR | Ucraina | 43.091.000 | 20.823.000 | 22.268.000 | SU KR |
| BLR | Bielorussia | 8.226.000 | 2.779.000 | 5.447.000 | SU |
| MDA | Moldavia | 3.040.000 | 727.000 | 2.313.000 | SU |
| EST | Estonia | 1.221.000 | 706.000 | 515.000 | SU |
| LVA | Lettonia | 2.142.000 | 1.233.000 | 909.000 | SU |
| LTU | Lituania | 2.804.000 | 1.123.000 | 1.681.000 | SU |
| GEO | Georgia | 4.200.000 | 1.818.000 | 2.382.000 | SU |
| ARM | Armenia | 1.893.000 | 973.000 | 920.000 | SU |
| AZE | Azerbaigian | 3.973.000 | 1.958.000 | 2.015.000 | SU |
| KAZ | Kazakistan | 10.387.000 | 4.622.000 | 5.765.000 | SU |
| UZB | Uzbekistan | 8.665.000 | 3.047.000 | 5.618.000 | SU |
| TKM | Turkmenistan | 1.626.000 | 771.000 | 855.000 | SU |
| TJK | Tagikistan | 2.104.000 | 723.000 | 1.381.000 | SU |
| KGZ | Kirghizistan | 2.225.000 | 775.000 | 1.450.000 | SU |

La Crimea è assegnata alla RSS ucraina nel 1960 [KR]. Il territorio delle Terre Vergini, 3.122.000, è già nel Kazakistan [SU]. La verifica statistica non certifica il dettaglio dei poligoni delle singole RSS.

## Controlli incrociati

| ID | Calcolo | Interpretazione |
| --- | --- | --- |
| CEU e MEL | 73.182 + 79.056 + 530 = 152.768 | Le piazzeforti minori sono la terza voce. Nessuna attribuzione alle due città. |
| CMR, BCM e NGA | 34.296.000 + 1.652.000 = 35.948.000 | Coincidenza con l’aggregato sanitario OMS. Non dimostra da sola come sia stato trattato il nord del Camerun britannico. |
| Nigeria, quadro OMS | 19.514.000 + 6.989.000 + 8.224.000 + 857.000 + 364.000 = 35.948.000 | Nord, ovest, est, Camerun meridionale e Lagos nella classificazione sanitaria. |
| RHF | 2.420.000 + 3.070.000 + 2.830.000 = 8.320.000 | Scarto di 10.000 dal totale NZ. Nessuna correzione delle componenti. |
| ZAF | 16.002.797 − 15.994.181 = 8.616 | Differenza fra serie. Causa aperta. |
| WNG | 402.000 + 300.000 + 16.000 + 19.000 = 737.000 | Il subtotale di 702.000 esclude due gruppi. |
| PAK | 45.928.000 + 50.980.000 = 96.908.000 | Somma di controllo dei record del gioco. Non è un nuovo dato. |
| BRB | 744.529 + 454.421 = 1.198.950 | Date diverse. Non è un censimento simultaneo. |
| USI | 2.356 + 1.097 + 156 = 3.609 | Tre gruppi rilevati. Copertura incompleta. |
| URSS | 120.554.000 + 95.597.000 = 216.151.000 | Solo dati della stessa fonte al 1º gennaio 1961. |

**Spagna.** Il censimento nazionale INE riporta 30.903.137 nella stessa tavola delle piazzeforti. La serie ESP della build riporta 30.641.000 senza perimetro dichiarato e copre graficamente 50 province. Una corrispondenza tra le due serie non è dimostrata. Evitare sia l’aggiunta sia la sottrazione automatica delle due città.

## Riscontro sulla build

Ricerca statica sulla copia research/popolazioni-1960, base expansion/province-1960, commit ae6cbad90e11fc37048c0e07f23f0a39235c8a32, versione 0.41.0. File confrontati in src/data, states_1960.json e population_1960.json, più allegati demografici e geografici dell’espansione. L’HTML consegnato con le province è identico byte per byte alla pagina sorgente del ramo. Il registro non modifica i dati.

I 142 record demografici comprendono 133 righe con ID di Stato diretto, due righe per le ali del Pakistan e sette prive di aggancio cartografico. Le 133 righe dirette riguardano 132 ID perché lo Yemen compare due volte. La pagina mantiene separate le due cifre. Questo lavoro riguarda le lacune di entità. Non rivaluta tutte le cifre provvisorie già presenti, né attribuisce abitanti alle province.

Su 25 coordinate di prova il controllo di appartenenza ai poligoni di origine dell’espansione restituisce ogni volta un’unica entità attesa. È un controllo a campione, non una certificazione dei confini. Le coordinate sono sonde arrotondate, non nuove georeferenziazioni storiche. Per Ceuta, Melilla e altre isole rappresentate da marcatori conta la descrizione dell’unità. Un punto non delimita un territorio.

| Punto di controllo | Longitudine | Latitudine | ID del poligono |
| --- | --- | --- | --- |
| Asmara | 38.93 | 15.33 | ETH |
| Addis Abeba | 38.75 | 9.03 | ETH |
| Buea | 9.24 | 4.16 | BCM |
| Bamenda | 10.16 | 5.96 | BCM |
| Mubi | 13.27 | 10.27 | BCM |
| Bama | 13.69 | 11.52 | BCM |
| Yaoundé | 11.52 | 3.87 | CMR |
| Lagos | 3.38 | 6.52 | NGA |
| Kano | 8.52 | 12.0 | NGA |
| Walvis Bay | 14.52 | -22.96 | SWA |
| Windhoek | 17.08 | -22.56 | SWA |
| Pretoria | 28.19 | -25.75 | ZAF |
| Hollandia | 140.69 | -2.56 | WNG |
| Merauke | 140.4 | -8.49 | WNG |
| Port Moresby | 147.18 | -9.44 | PAP |
| Rabaul | 152.17 | -4.2 | NGU |
| Panguna (Bougainville) | 155.49 | -6.32 | NGU |
| Kigali | 30.06 | -1.95 | RUA |
| Usumbura | 29.37 | -3.38 | RUA |
| Accra | -0.2 | 5.56 | GHA |
| Monrovia | -10.78 | 6.31 | LBR |
| Honiara | 159.96 | -9.44 | SLB |
| Salisbury | 31.05 | -17.83 | RHF |
| Lusaka | 28.29 | -15.4 | RHF |
| Blantyre | 35 | -15.79 | RHF |

Sono riusciti npm run dati:controlla, npm run censimento:controlla e npm run test:data (107 superati su 107). Il controllo dedicato ha verificato la differenza tra gli ID, l’unicità di 42 righe, la corrispondenza integrale del TSV al registro, le 29 cifre selezionate, i 13 campi numerici vuoti e le somme qui indicate. Nessun test browser o partita di prova. Il comando Chromium rimanda a un eseguibile mancante. Nessuna modifica al gioco, ai rami di partenza o ai salvataggi.

SHA-256 della pagina controllata, `f69b2203fc9139b67e50a4e1d630adcc6b086b49932d750bfe387c924ef6e14e`.

## Repertorio delle fonti

I codici della tabella identificano i documenti e le sezioni, anche quando si tratta di più punti della stessa pubblicazione. Il TSV include per ogni riga i riferimenti e gli URL.

**SU** · [ЦСУ СССР · Народное хозяйство СССР в 1960 году. Trascrizione Istmat](https://istmat.org/node/207) — pp. 8 e 10, stima al 1º gennaio 1961 per repubblica e distinzione città/campagna.

**NZ** · [New Zealand Official Year-Book 1963, dati ONU](https://www3.stats.govt.nz/New_Zealand_Official_Yearbooks/1963/NZOYB_1963.html) — Statistics of World Population, tabella al 1º luglio 1960, migliaia e migliaia di miglia quadrate.

**BOR** · [ONU · ECAFE · Economic Survey of Asia and the Far East 1963](https://digitallibrary.un.org/record/3939757/files/Survey1963.pdf#page=195) — PDF p. 195, righe Sabah (North Borneo) e Sarawak, colonne del censimento.

**BOR2** · [ONU · Assemblea generale · A/17, allegati, punto 43](https://digitallibrary.un.org/record/850303/files/A_17_Annexes%2C_Agenda_item_43-EN.pdf#page=81) — PDF p. 81, censimenti di Nord Borneo e Sarawak.

**PK** · [Pakistan Bureau of Statistics · National Census Report](https://www.pbs.gov.pk/wp-content/uploads/2020/07/NCR-Pakistan.pdf#page=26) — History and methodology of census, PDF p. 26, successione dei censimenti.

**ES** · [INE · Población de hecho en 1960](https://ine.es/inebaseweb/pdfDispacher.do?ext=.pdf&td=126696#page=2) — p. XVI, PDF p. 2, colonna Provincias, righe Ceuta, Melilla e Plazas menores.

**ES2** · [INE · I. Población](https://www.ine.es/inebaseweb/pdfDispacher.do?td=182453#page=1) — PDF p. 1, sezione Plazas de soberanía en el Norte de África, disaggregazione per sesso.

**ES3** · [INE · Censo de la población y de las viviendas de 1960](https://www.ine.es/inebaseweb/pdfDispacher.do?td=126668#page=1) — PDF p. 1, data di riferimento e decreto del 10 agosto 1960.

**ECA** · [ONU · Commissione economica per l’Africa · E/CN.14/345](https://digitallibrary.un.org/record/811748/files/E_CN.14_345-EN.pdf#page=42) — tab. B.9, p. 38, PDF p. 42, superficie e stime a metà 1960 in migliaia.

**ECA2** · [ONU · Commissione economica per l’Africa · E/CN.14/EP.3/Rev.1](https://digitallibrary.un.org/record/811792/files/E_CN.14_EP.3_REV.1-EN.pdf#page=16) — tab. 1, PDF p. 16, colonna 1960 in migliaia.

**UN61A** · [Yearbook of the United Nations 1961](https://cdn.un.org/unyearbook/yun/pdf/1961/1961_692.pdf) — appendice I, p. 683, righe Cameroun ed Ethiopia, controllare separatamente area e data della popolazione.

**UN61B** · [Yearbook of the United Nations 1961](https://cdn.un.org/unyearbook/yun/pdf/1961/1961_693.pdf) — appendice I, p. 684, riga Liberia e note 1–2.

**WPP** · [ONU · World Population Prospects as Assessed in 1963, pubblicato nel 1966](https://www.un.org/development/desa/pd/sites/www.un.org.development.desa.pd/files/files/documents/2025/Sep/undesa_pd_1966_world_population_prospects_as_assessed_in_1963.pdf#page=100) — cap. 14, p. 93, PDF p. 100, Nigeria ed Etiopia, note 5–6.

**CM** · [OMS · Deuxième rapport sur la situation sanitaire dans le monde, Actes officiels nº 122](https://iris.who.int/bitstream/10665/89780/1/Official_record122_fre.pdf#page=61) — Cameroun, p. 53, PDF p. 61.

**BC** · [OMS · Deuxième rapport sur la situation sanitaire dans le monde, Actes officiels nº 122](https://iris.who.int/bitstream/10665/89780/1/Official_record122_fre.pdf#page=62) — Cameroun britannique, nota 1, p. 54, PDF p. 62.

**NG** · [OMS · Deuxième rapport sur la situation sanitaire dans le monde, Actes officiels nº 122](https://iris.who.int/bitstream/10665/89780/1/Official_record122_fre.pdf#page=85) — Nigéria, ripartizione territoriale, p. 77, PDF p. 85.

**RU** · [OMS · Deuxième rapport sur la situation sanitaire dans le monde, Actes officiels nº 122](https://iris.who.int/bitstream/10665/89780/1/Official_record122_fre.pdf#page=91) — Ruanda-Urundi, p. 83, PDF p. 91.

**GH** · [Ghana Statistical Service · 2021 PHC, vol. 3N](https://census2021.statsghana.gov.gh/gssmain/fileUpload/reportthemesub/Volume%203N_Structures_240222a.pdf#page=16) — tab. 1.1, PDF p. 16, serie dei censimenti.

**GH2** · [Ghana Statistical Service · 2010 PHC, Demographic, Social, Economic & Housing Characteristics](https://statsghana.gov.gh/gssmain/fileUpload/pressrelease/2010_PHC_demographic_social_economic_housing_characteristics.pdf#page=14) — PDF p. 14, notte di riferimento del censimento del 1960 e durata della rilevazione.

**LB** · [LISGIS · Liberia, Population 1984](https://lisgis.gov.lr/censusreport/Population1984.pdf#page=8) — PDF p. 8, primo censimento nazionale del 2 aprile 1962.

**RU1** · [ONU · Assemblea generale · A/5126](https://digitallibrary.un.org/record/843914/files/A_5126-EN.pdf#page=80) — p. 74, §254, PDF p. 80, stima al 31 dicembre 1960.

**RU2** · [ONU · Consiglio di amministrazione fiduciaria · T/1592](https://digitallibrary.un.org/record/3935497/files/T_1592-E.pdf#page=5) — PDF p. 5, rinvio alla tabella di p. 297 del rapporto amministrativo.

**ZA** · [UNSD · Demographic Yearbook Historical Supplement](https://unstats.un.org/unsd/demographic/products/dyb/DYBHist/HistTab03.pdf#page=79) — tab. 3, PDF p. 79, Sudafrica, 6 IX 1960.

**ZA2** · [Area Handbook for the Republic of South Africa, copia ERIC ED056947](https://files.eric.ed.gov/fulltext/ED056947.pdf#page=113) — Structure of the Population, PDF p. 113, esclusioni del censimento.

**ZA3** · [UNSD · Demographic Yearbook Historical Supplement](https://unstats.un.org/UNSD/demographic/products/dyb/DYBHist/HistTab02.pdf#page=6) — tab. 2, PDF p. 6, Sudafrica, serie alternativa.

**TA** · [TAAF · La création de bases permanentes françaises](https://taaf.fr/content/uploads/2022/11/Exposition-Monaco-130x100-v3_bd.pdf#page=8) — pannello 1950, PDF p. 8, presidi australi.

**TA2** · [TAAF · Crozet et Kerguelen, 250 ans d’histoire et de découvertes](https://taaf.fr/actualite/crozet-et-kerguelen-250-ans-dhistoire-et-de-decouvertes/) — cronologia delle basi, 1950–51 e 1962–63.

**EP** · [TAAF · Îles Éparses](https://taaf.fr/content/uploads/2019/09/LIVRET-EPARSES-2016web.pdf#page=33) — Juan de Nova, PDF p. 33, concessione SOFIM e lavoratori.

**EP2** · [TAAF · Immersion dans les îles Éparses](https://taaf.fr/content/uploads/2019/09/Livret-Eparses-2022.pdf#page=9) — PDF pp. 8–9, storia delle occupazioni, stazioni e autorità nel 1960.

**WN** · [ONU · Assemblea generale · A/5081](https://digitallibrary.un.org/record/843995/files/A_5081-EN.pdf#page=67) — Area and population, Netherlands New Guinea, tabella Population estimates, p. 67.

**GE** · [ONU · Assemblea generale · A/5081](https://digitallibrary.un.org/record/843995/files/A_5081-EN.pdf#page=46) — Area and population, Gilbert and Ellice Islands, p. 46.

**SL** · [ONU · Assemblea generale · A/5081](https://digitallibrary.un.org/record/843995/files/A_5081-EN.pdf#page=129) — Area and population, Solomon Islands, p. 129.

**WN2** · [ONU · ST/TRI/SER.A/19 · Summaries of information transmitted for the year 1960](https://digitallibrary.un.org/record/4087130/files/ST_TRI_SER.A_19-EN.pdf#page=234) — Netherlands New Guinea, p. 227, PDF p. 234.

**SL2** · [ONU · ST/TRI/SER.A/19 · Summaries of information transmitted for the year 1960](https://digitallibrary.un.org/record/4087130/files/ST_TRI_SER.A_19-EN.pdf#page=259) — Solomon Islands, p. 252, PDF p. 259.

**AU** · [Commonwealth Bureau of Census and Statistics · Australia, serie 1960–65](https://openresearch-repository.anu.edu.au/bitstreams/ed3391de-1ade-40b8-a274-bdaeec831154/download#page=3) — tab. 7, PDF p. 3, anno terminato il 31 dicembre 1960, ultima colonna.

**AU2** · [Commonwealth Bureau of Census and Statistics · Australia, rassegna 1961](https://openresearch-repository.anu.edu.au/server/api/core/bitstreams/53fe909e-b1c9-4a31-8b87-c51de81e2f55/content#page=1) — PDF p. 1, avvertenza sulla popolazione aborigena esclusa e confronto con dicembre 1960.

**AU3** · [Parlamento del Queensland · Showing Population of Australian States](https://www.parliament.qld.gov.au/Work-of-the-Assembly/Tabled-Papers/docs/3763t330s1/3763t330.pdf#page=7) — PDF p. 7, riga 1960, totale degli Stati e territori interni.

**TT** · [US Census Bureau · Current Population Reports P-25/300](https://www2.census.gov/library/publications/1965/demographics/P25-300.pdf#page=3) — tab. 2, PDF p. 3, popolazione residente totale e civile al 1º luglio 1960.

**TT2** · [US Census Bureau · Current Population Reports P-25/258](https://www2.census.gov/library/publications/1962/demographics/P25-258.pdf#page=4) — PDF p. 4, riga Trust Territory of the Pacific Islands, colonne stima e censimento.

**DY** · [ONU · Demographic Yearbook 1964](https://digitallibrary.un.org/nanna/record/3892682/files/1964_DYB.pdf?registerDownload=1&version=1&withMetadata=0&withWatermark=0#page=141) — tab. 4, p. 128, PDF p. 141, stime di metà 1960, in particolare nota 91.

**GE2** · [ONU · Statistical Yearbook · ST-STAT-058-57-16](https://digitallibrary.un.org/record/3845691/files/ST-STAT-058-57-16-E-F.pdf#page=40) — PDF p. 40, note 170–172 e 176, eccezioni territoriali per le Phoenix.

**PC** · [ONU · ST/TRI/B.1962/4](https://digitallibrary.un.org/record/4087129/files/ST_TRI_B.1962_4-EN.pdf#page=91) — Pitcairn Island, PDF p. 91, serie 1959–61.

**PC2** · [ONU · A/5081/Add.2](https://digitallibrary.un.org/record/844019/files/A_5081_Add.2-FR.pdf#page=3) — PDF p. 3, abitanti a fine 1959 e 1960.

**PC3** · [ONU · A/5081/Add.3](https://digitallibrary.un.org/record/844165/files/A_5081_Add.3-FR.pdf#page=2) — PDF p. 2, stima al 31 dicembre 1960 e isola abitata.

**WF** · [ONU · ST/ESA/STAT/SER.R/8](https://digitallibrary.un.org/record/16905/files/ST_ESA_STAT_SER.R_8-EN.pdf#page=193) — tab. 1, PDF p. 193, Wallis and Futuna Islands, riga 1960, migliaia.

**WF2** · [Le problème des migrations dans la zone pacifique insulaire, un éternel recommencement](https://www.persee.fr/doc/ilarc_0758-864x_1984_act_3_1_896?pageId=T1_130) — passo su Wallis e Futuna nel 1960, copia Persée, identificativo T1_130.

**US** · [US Census Bureau · Statistical Abstract of the United States 1967](https://www2.census.gov/library/publications/1967/compendia/statab/88ed/1967-02.pdf#page=7) — tab. 5, PDF p. 7, colonna 1960 e note 5 e 8.

**US2** · [US Census Bureau · Population of the United States, Puerto Rico, and Outlying Areas](https://www2.census.gov/prod2/decennial/documents/31679801n1-40ch01.pdf#page=34) — PDF p. 34, confronto 1950–70, colonna 1960.

**US3** · [US Census Bureau · The Panama Canal and Island Areas](https://www.census.gov/about/history/stories/monthly/2024/august-2024.html) — agosto 2024, voci storiche Palmyra, Baker, Howland e Jarvis, Canton ed Enderbury.

**RA** · [Cile · Plan Regulador Comunal de Isla de Pascua](https://eae.mma.gob.cl/storage/documents/02_IAC_PRC_Isla_de_Pascua.pdf.pdf#page=84) — grafico 3, PDF p. 84, serie censuaria 1940–2017.

**RA2** · [Cile · Plan de Manejo Parque Nacional Rapa Nui](https://www.curriculumnacional.cl/estudiante/621/articles-261101_recurso_01.pdf#page=147) — annesso 3, PDF p. 147, riga 1960.

**RA3** · [Biblioteca Nacional de Chile · Memoria Chilena](https://www.memoriachilena.gob.cl/602/w3-article-3351.html) — scheda del XIII Censo de población, serie B, 29 novembre 1960.

**CL** · [Sénat français · rapport sur les dispositions relatives à l’outre-mer](https://www.senat.fr/rap/l06-025-1/l06-025-172.html) — sezione Clipperton, missioni storiche e assenza di abitanti alla data del rapporto.

**AC** · [Governo australiano · Ashmore and Cartier Islands](https://www.infrastructure.gov.au/territories-regions/territories/ashmore-and-cartier-islands) — sezione geografica sulle isole disabitate, scheda contemporanea.

**HM** · [Australian Antarctic Program · Heard Island and McDonald Islands](https://www.antarctica.gov.au/site/assets/files/61178/himi_conservation_report1.pdf#page=54) — rapporto sulla conservazione, PDF p. 54, cronologia 1955 e 1960–61.

**HM2** · [Australian Antarctic Program · Research expeditions](https://www.antarctica.gov.au/about-antarctica/history/stations/heard-island-and-mcdonald-islands/research-expeditions/) — cronologia della chiusura della base il 9 marzo 1955 e delle spedizioni successive.

**PK2** · [Pakistan Bureau of Statistics · Area & Population of Administrative Units](https://www.pbs.gov.pk/wp-content/uploads/2020/07/administrative_units.pdf#page=1) — tab. 1, PDF p. 1, censimenti 1951–98, colonna 1961.

**PK3** · [ONU · Consiglio di sicurezza · S/PV.1088](https://digitallibrary.un.org/record/607240/files/S_PV-1088-EN.pdf#page=30) — p. 30, dato orientale del 1961 citato in seduta, non tavola censuaria.

**KR** · [ONU · CERD/C/226/Add.3](https://digitallibrary.un.org/record/160524/files/CERD_C_226_Add.3-EN.pdf#page=11) — PDF p. 11, passaggio della Crimea alla RSS ucraina nel 1954.

**AU4** · [Australian Bureau of Statistics · Australia’s population growth](https://www.abs.gov.au/Ausstats/ABS%40.nsf/2f762f95845417aeca25706c00834efa/e2f62e625b7855bfca2570ec0073cdf6%21OpenDocument) — nota sulle statistiche demografiche anteriori al 1961.
