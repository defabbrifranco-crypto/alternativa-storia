# Pax Historia v41 — Province e popolazioni 1960 (23/12/2026)

Archivio delle consegne originali di Charlie/Work. Non è una release: main e le build precedenti rimangono inalterati.

- **Province**: base locale `55a5b14`, commit `ae6cbad`; 1.190 province complessive, 94 nuove suddivisioni in 15 entità (+79 nette); 107/107 test dati riferiti superati. Collaudo browser non eseguito; confini approssimati, demografia provinciale e altre 76 entità da esaminare.
- **Popolazioni**: ricerca separata del 23 dicembre, 29 cifre di riferimento, 12 casi aperti. Il rapporto HTML è un documento consultabile, non una nuova build del gioco. Le cifre non sono ancora integrate e le date/perimetri originali vanno conservati.

## Licenze

Archivio non commerciale. La MIT del codice non si estende ai dati di terzi. CShapes 2.0 e la cartografia composita derivata (JSON, SVG/HTML e patch) mantengono **CC BY-NC-SA 4.0**, https://creativecommons.org/licenses/by-nc-sa/4.0/. Fonte: Schvitz, Girardin, Rüegger, Weidmann, Cederman e Gleditsch, *Mapping The International System, 1886–2019: The CShapes 2.0 Dataset*, https://doi.org/10.1177/00220027211013563, https://icr.ethz.ch/data/cshapes/; copia tecnica https://github.com/borderdrift-org/borderdrift/tree/main/data/imports/cshapes-2-0. Modifiche: selezione per data, proiezione equirettangolare, anelli SVG, marcatori e ritaglio dei perimetri in suddivisioni interne. Riferimenti indipendenti Natural Earth (pubblico dominio), https://www.naturalearthdata.com/about/terms-of-use/; mirror https://github.com/BenPortner/geojson-atlas (CC0), e https://github.com/afrith/historical-boundary-data (CC0, province sudafricane semplificate). Vedi ATTRIBUZIONI.md nello ZIP originale e registro cartografico. Le fonti documentali e le condizioni dei dati demografici restano distinte: il registro non attribuisce una nuova licenza alle fonti. Da risolvere la compatibilità prima di una release integralmente MIT.

## SHA-256 degli originali

```
e00b4d5f0c1ee4e033b3b4231c6fb065d6410153524f467d55bef93ecd339fba  Pax_Historia_Log_Collaudi_Province_1960.zip
7ae7d33951e21b8945e06c2a0cef19af34108df55f9a7df289e683aa3d3360cb  Pax_Historia_Rapporto_Collaudi_Province_1960.md
1e950e6365f5cbf2e68a43a0157afee4be08cb0f1cb3bd3d4e8a6fb99cca13d4  Pax_Historia_Registro_Cartografico_Province_1960.md
9d167e96d33f1ec0e37f6f90ef82f6f5740f578e3e2f5d0365805621aa9c5cf6  Pax_Historia_v41_Popolazioni_1960.html
9a72b3305441dcd355396523bd9a148cb0715c23fc30acd332ed62bdbff1e48a  Pax_Historia_v41_Popolazioni_1960.md
d3029bc6df4227628a7c24ad85e1a424cd8bfda1b8972e71ed4639ce7a5c3a94  Pax_Historia_v41_Popolazioni_1960.tsv
7ee1181d41661667ee3068ceb18a2af5a69ba1b7d9e90c5103cc66a0b07f1a9f  Pax_Historia_v41_Province_Africa_Oceania.patch
f69b2203fc9139b67e50a4e1d630adcc6b086b49932d750bfe387c924ef6e14e  Pax_Historia_v41_Province_Africa_Oceania_1960.html
143665c938a0e78cc7a5aaaf2b80f6a3a36889cb760fb90f8583209310a4d644  Pax_Historia_v41_Province_Sorgenti.zip
```
