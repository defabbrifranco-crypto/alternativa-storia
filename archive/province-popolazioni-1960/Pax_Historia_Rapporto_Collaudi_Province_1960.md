# Pax Historia v41 — collaudi provinciali
22 dicembre 2026 • scenario 31 dicembre 1960 • copia privata

## Identità, isolamento, conteggi
Base verificata 55a5b1464d186115f4a5442ed8d7d9882d0ea69f, precedente ramo expansion/africa-oceania-1960 pulito e intatto. Clone separato con remoto rimosso; ramo expansion/province-1960, checkpoint Africa ba250f5, finale ae6cbad90e11fc37048c0e07f23f0a39235c8a32. Nessun push, merge, intervento sul main, Economia 1862, Living Atlas, ramo di Claudio o salvataggi originali. Nuovo namespace browser pax-historia-province-1960: e DB save/province-africa-oceania-1960. Un vecchio salvataggio importato volontariamente non ripartisce le conquiste di un intero territorio split: avverte che manca corrispondenza univoca.

| Area | Entità | Unità prima | Unità dopo | Nuove unità | Incremento netto | Entità suddivise |
|---|---:|---:|---:|---:|---:|---:|
| Africa | 59 | 59 | 100 | 50 | 41 | 9 |
| Oceania | 32 | 32 | 70 | 44 | 38 | 6 |
| Altre aree | 83 | 1020 | 1020 | 0 | 0 | 0 |
| Totale | 174 | 1111 | 1190 | 94 | 79 | 15 |

9 Africa: COD 6, RHF 3, RUA 2, MDG 6, MOZ 9, GHA 8, SDN 9, ZAF 4, LBY 3. 6 Oceania: AUS 8, NGU 9, PAP 6, NZL 10, PYF 5, TTP 6. 76/91 entità mantengono l'unità precedente. NZL sono nove distretti statistici storici e una unità geografica di isole, non dieci amministrazioni.

## Integrazione
Record REGION_UNITS, poligoni, identificativi, nome, proprietario/controller, schede, label, ricerca ID/nome, grafo ADJ, contesto AI, editor e regole territoriali esistenti. Il modello non introduce nuovi Stati sovrani. Congo: sei province legali con controllo storico distinto dal controller di gioco; Katanga, Sud-Kasaï e governo di Gizenga descritti in nota, NON fazioni controllabili o perimetri effettivi certificati. Popolazione provinciale ignota, nessuna ripartizione: eventuale totale dell’entità d'origine esplicitamente distinto. File popolazione identico (142 record); unica variazione nel file Stati, nota cartografica TTP (sagome al posto dei marcatori). Status, relazioni, alleanze, giocabilità, 174 Stati invariati. Economia nazionale esistente, non nuovo sottosistema provinciale; punteggi ludici provvisori 50/100 non sono statistiche. Le province incidono su possesso, controllo, sopravvivenza e contesto AI. NSW con buco ACT rispettato da SVG e hit-test; Basutoland sottratto alla sagoma sudafricana; TTP senza poligoni di mare, atolli minori in parte omessi.

## Prove realmente svolte
| Prova | Risultato |
|---|---|
| Generazione Africa GDAL/GEOS | 50 nuove unità, 1152 totali, 9 maschere superano verifica scarti. |
| Africa npm run test:data | 103/103, +4/4 test nuovi in VM eseguiti separatamente. |
| Generazione completa | 94 nuove unità, 1190 totali. |
| Suite dati finale | **107/107**, 0 fallimenti e 0 saltati. |
| dati:controlla, censimento:controlla | entrambi superati. Copie incorporate e documentazione coerenti. |
| Verifica cartografica indipendente dei dati serializzati | 268 poligoni validi, 1 buco valido; area positiva; scarti sotto soglia; 1096 geometrie non suddivise identiche. 3110 archi di adiacenza preesistenti identici dopo ricollasso delle nuove unità ai predecessori. |
| Hit-test codice HTML estratto in Node/VM | tutti i 94 punti di ancoraggio riconosciuti, ACT escluso da NSW. Nessun browser. |
| Regole di gioco reali in Node/VM | occupazione del Katanga da vicino confinante (owner invariato), rifiuto conquista remota, trasferimento di una provincia sola, ripristino e avviso migrazione. Ricerca e riferimenti AI a province, note del controllo storico e popolazione distinta. Rendering stub, non una partita visuale. |
| Regressione politica/demografica | record pre-audit intatti, Oman/Israele e legenda coerenti con dati in codice, start economy 50, relazioni/rotazione verificate dal codice. |
| Suite browser Playwright, pagina finale | **0 asserzioni eseguite, 25 suite non completate**: binario Chromium mancante. /usr/bin/chromium rimanda a /usr/lib/chromium/chromium inesistente. Test t26 e nuovo t27 predisposti, non completati. Nessun collaudo visuale, reale partita browser, salvataggio UI, touch o prestazioni effettuato. |
| Git apply su copia pulita 55a5b14 | check e applicazione riusciti; tre SHA256 HTML (ricostruito, repo e consegna) identici: f69b2203fc9139b67e50a4e1d630adcc6b086b49932d750bfe387c924ef6e14e. |
| Git diff --check | superato; base originale pulita. |

### Metriche cartografiche
Coordinate SVG², non km². Scarti di serializzazione indipendenti: Australia gap 0,355399/fuori 0,225912 su maschera 374993,69; Sudafrica overlap 0,004758 su 60994,23. Tutti entro max(0,025 SVG², 0,01% della maschera). Le piccole sovrapposizioni esterne fra entità sono in parte ereditate; il maggiore residuo riportato Sudan/Ciad ~4,42 SVG², preesistente ~4,42. Basutoland/Sudafrica ridotto da 1532,075 a 0,00955 SVG². TTP: 494 SVG² di simboli rimpiazzati da 85,34 SVG² di sagome fisiche, non una comparazione di superficie geografica. Papua/Nuova Guinea: maschere preesistenti della serie fino al 1949, copertura riferimenti moderni ~96,3%; attribuzione residui e limite effettivo da verificare. Prince Edward associata convenzionalmente al Capo, distanza elevata dal riferimento continentale segnalata. 110 contatti interni, 83 contatti esterni ereditati/approssimati, 24 collegamenti ereditati marittimi o da verificare, 16 passaggi interni marittimi/discontinui. Adiacenze reciproche e raggiungibili, non rotte reali del 1960. Registro dettagliato per ciascuna entità a parte.

### Riproduzione e collaudo indipendente
Aprire il singolo HTML in Chromium/Waterfox, nuova partita. Africa/Oceania, cercare COD_KAT, COD_KIV, RHF_NR, AUS_ACT, NZL_CAN, TTP_PON. Aprire note di fonte, verificare colori/contorno, capoluogo ignoto e popolazione distinta. In editor trasferire una singola provincia, controllare che le altre restino immutate e che il conteggio cambi di uno. Avviare Congo o Australia, usare un turno di prova con risposta controllata. Verificare export/import e namespace separato. Su macchina con Chromium disponibile: npm install; npx playwright install chromium; npm run test:data; node tests/browser/t27_province_1960.js; npm run test:browser. Non abbassare il tetto prompt del t25 senza misurarlo; con più province può crescere, prova non verificata.
Per rigenerare da base separata, /usr/bin/python3 scripts/province-geometrie-1960.py --base-dir /percorso/base55a5b14 --lotto entrambi; python3 scripts/integra-province-1960.py --base-dir /percorso/base55a5b14; npm run censimento; /usr/bin/python3 scripts/verifica-province-1960.py --base-dir /percorso/base55a5b14. Richiesti GDAL/GEOS e SetPrecision; lo ZIP sorgente non contiene .git.

## Limiti
76 entità non suddivise, incluse Nigeria, Egitto, Etiopia, Algeria, Kenya, Angola, Tanganica, Camerun britannico, Nuova Guinea olandese, Figi. I confini interni approssimati non sono certificati. Mancano dati provinciali (94/94) e sede verificata puntualmente (94/94). Le note delle entità (status e alleanze) non costituiscono nuovo audit diplomatico. L'asset composito e HTML ereditano la licenza CC BY-NC-SA 4.0 di CShapes, non sono distribuibili interamente MIT né commercialmente. Fonti indipendenti Natural Earth PD/CC0 separate; sostituzione integrale del derivato CShapes e nuova verifica topologica necessarie prima di release. Nessuna pubblicazione effettuata.
