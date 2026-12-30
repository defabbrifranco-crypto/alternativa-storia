# Sud America, 31 dicembre 1960

Aggiunto allo scenario fisso dopo Africa e Oceania (lavoro del 27–29 dicembre 2026): **10 Stati indipendenti e 4 territori**, in tutto **219 province** (215 unità regionali e 4 territori indivisi). Il gioco ha ora 188 Stati e territori e 1.409 province. Sulla mappa ci si arriva con il pulsante **SA**.

Centro America e Caraibi **non** sono compresi (le Antille Olandesi, Trinidad e le altre isole caraibiche restano fuori).

## Che cosa c'è

| Stato o territorio | Unità | Divisione al 31 dicembre 1960 |
|---|---|---|
| Argentina | 24 | 22 province, Capitale Federale, Terra del Fuoco |
| Bolivia | 9 | dipartimenti |
| Brasile | 27 | 21 Stati (compreso il Guanabara), 5 territori federali, Distretto Federale |
| Cile | 25 | province |
| Colombia | 26 | 17 dipartimenti, 3 intendenze, 4 commissariati, La Guajira, Distretto Speciale di Bogotá |
| Ecuador | 20 | 19 province e le Galápagos |
| Paraguay | 17 | 16 dipartimenti e Asunción |
| Perù | 24 | 23 dipartimenti e la Provincia costituzionale del Callao |
| Uruguay | 19 | dipartimenti |
| Venezuela | 24 | 20 Stati, Distretto Federale, 2 territori, Dipendenze Federali |
| Guyana britannica, Suriname, Guyana francese, Isole Falkland | 1 ciascuno | territori indivisi (le Falkland comprendono la Georgia del Sud) |

Ogni unità ha nella scheda il livello, la fonte della divisione e una nota. Le fonti per Stato sono scritte in [`src/data/sudamerica-plan-1960.json`](../src/data/sudamerica-plan-1960.json).

Capitale, status, alleanza e popolazione dei 14 Stati e territori hanno una fonte registrata in `src/data/states_1960.json` e `src/data/population_1960.json`; le popolazioni sono stime retrospettive ONU (WPP 2024) al 31 dicembre 1960.

## Che cosa è approssimato o da verificare

- **I confini interni sono quelli di oggi**, usati come appoggio per le divisioni del 1960. Le differenze di dettaglio non sono state controllate, salvo i raggruppamenti annotati nelle schede (per esempio il Mato Grosso con il Mato Grosso do Sul, il Goiás con il Tocantins).
- **Le province del Cile** sono ricostruite raggruppando i comuni di oggi: i limiti sono approssimati, soprattutto lungo la costa di Colchagua e a Chiloé.
- **La Guajira**: è dipartimento dal 1964; la sua categoria nel 1960 non è stata verificata.
- **Ecuador e Perù**: la mappa segue l'amministrazione; la rivendicazione dell'Ecuador è scritta nella nota.
- **Brasile**: l'area contesa della Serra dos Aimorés non è disegnata.
- **Capoluoghi delle province**: sono proposte, segnate «da verificare».
- **Popolazione delle province**: non c'è; il totale nazionale non va attribuito a una provincia.
- I collegamenti per mare (con l'Africa, l'Isola di Pasqua e le Falkland) sono passaggi di gioco.
- Economia, stabilità, esercito e prestigio di partenza sono parametri di gioco, non statistiche.

## Effetti sul gioco

- I 10 Stati indipendenti hanno l'etichetta «Trattato di Rio (TIAR)», contata nel blocco occidentale: per le regole di partenza delle relazioni, il Brasile e gli altri cominciano vicini all'Italia e ai Paesi della NATO. È una regola del gioco, non una misura storica.
- Nella richiesta al modello le province del Sud America compaiono solo quando la scena le riguarda. Alcuni nomi che sono anche parole italiane (Atlántico, Colonia, Salta, Central…) non bastano da soli a richiamare la provincia.
- La mappa è più larga; lo zoom massimo passa da 24× a 30× perché i dettagli restino grandi come prima. I pulsanti dei continenti stanno in basso a sinistra.
- I salvataggi non cambiano formato.

## Geometria e licenze

- **Natural Earth 1:10m**, unità di primo livello, <https://github.com/nvkelso/natural-earth-vector>: dominio pubblico.
- **geoBoundaries** (gbOpen), <https://www.geoboundaries.org>: Cile ADM2 e ADM3 (fonti BCN e OCHA) e il comune di Rio de Janeiro (Brasile ADM2, fonti IBGE e OCHA ROLAC), licenza **CC BY 3.0 IGO**. Administrative boundaries courtesy of geoBoundaries.org.

Modifiche: proiezione equirettangolare (la stessa di Africa e Oceania), unità raggruppate, semplificazione (circa 3 km) con mapshaper, isole sotto i 30 km² circa non disegnate, le unità troppo piccole da disegnare (Capitale Federale di Buenos Aires, Asunción, Callao) come dischi e le isole minori (Fernando de Noronha, San Andrés e Providencia, Dipendenze Federali del Venezuela) come marcatori. Non vengono da CShapes: la licenza CC BY-NC-SA 4.0 di Africa e Oceania non riguarda questi contorni, ma la pagina nel suo insieme continua a contenere anche quelli.

## Come si rigenera

1. Le forme: `python3 -I scripts/sudamerica-geometria-1960.py --ne … --bra … --chl2 … --chl3 … --mapshaper …` (le sorgenti non sono nel repository; vedi l'intestazione dello script).
2. La pagina: `python3 -I scripts/integra-sudamerica-1960.py`. **Attenzione:** riscrive la pagina partendo da quella del commit di base (opzione `--base`), quindi cancellerebbe le modifiche fatte alla pagina dopo. È uno strumento per questo inserimento, non va rilanciato su una pagina modificata senza aggiornare la base.
