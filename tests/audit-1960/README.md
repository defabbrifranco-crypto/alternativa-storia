# Pax Historia v41: aggiornamento dei test browser

Scenario del 31 dicembre 1960. Archivio di collaudo: non modifica il gioco o i test attivi del ramo principale.

Base di partenza: v41, commit `2b6d985bb88f3b3e1bf7608503cfa9a26adf3296`. Su una copia che contiene già la patch cumulativa dell’audit storico-politico, applicare prima il ritocco Oman/Israele e poi l’aggiornamento dei test browser. Queste due patch non si applicano direttamente a main. Lo script VM è una verifica complementare, non sostituisce Chromium.

| Test aggiornato | Verifica indipendente in Chromium/Linux |
|---|---:|
| t1_basic.js | 15/15 |
| t3_game.js | 40/40 |
| t15_turni.js | 210/210 |
| t18_relazioni.js | 192/192 |
| **Totale** | **457/457** |

HTML collaudato: SHA-256 `83f420a33b81695ed2eb164d333384f6a4609aeb6c8c8e5a368bc24f0907f1df`; nessuna modifica dal solo aggiornamento dei test. Le risposte IA sono simulate. Non è stato rifatto l’intero collaudo dopo la correzione.

Nel collaudo del ramo di audit, Work ha riportato 96/98 test dati: due verifiche preesistenti falliscono perché il censimento documentale non è allineato al ritocco Oman/Israele. Resta da aggiornare `docs/DATI-INCORPORATI.md` e rieseguire la suite completa prima di un’eventuale integrazione.
