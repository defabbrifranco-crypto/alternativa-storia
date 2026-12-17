# Punto di ripresa: prototipo «Economia, 1862» (ramo sperimentale)

Ramo: `claude/sperimentale-economia`, partito da `c33c9f3` (v41, poi unita in `main` con la PR n. 28: `main` ha lo stesso contenuto).
Vincoli del brief: `main`, la PR n. 28, la pagina pubblicata e i salvataggi originali non si toccano; niente merge, niente pubblicazione della demo.
Il numero di versione non cambia (resta 0.41.0); la voce del registro è sotto «Non rilasciato».

## Stato: il prototipo è completo, resta la verifica finale e la consegna
File pronti (tutti nel ramo):
- `src/economia/motore.js`: il motore (fonte). La pagina ne porta una copia identica: `node scripts/incorpora-economia.js --check` deve dire che coincide.
- `src/storia-alternativa-prototipo.html`: la pagina con il motore incorporato, la quarta partenza pronta «Economia, 1862 (prova)», il riquadro corto con «Dettagli», il salvataggio `game.econ`.
- `tests/economia.test.js` (motore, Node), `tests/economia-pagina.test.js` (collegamento alla pagina, statico), `tests/browser/t26_economia.js` (pagina vera, risposte del modello SIMULATE).
- `scripts/economia-prova.js` (risultati riproducibili dal solo motore), `scripts/incorpora-economia.js`.
- `docs/ECONOMIA-PROTOTIPO.md` (regole, dati, tabelle dei risultati, prove, limiti), voce in `CHANGELOG.md` e riga in `docs/README.md`.

Prove eseguite davvero (nessuna con un modello vero):
- `node --test` → 137 su 137 (94 vecchie, 37 del motore, 6 sulla pagina).
- `node tests/browser/t26_economia.js` → 118 controlli, 0 falliti (due partite dallo stesso salvataggio, ricarica a metà, mesi singoli contro salto, salvataggi della v40 su copia, richiesta identica alla v41 con il modulo spento).
- `node scripts/economia-prova.js` → tutti i controlli «ok».
- Le altre 23 prove del browser (t1…t25, senza t6 e t9 che non esistono), con il modulo spento: tutte a 0 falli all'ultima esecuzione completa; da rifare sul commit finale (vedi sotto).
- Guasti messi apposta (strumenti miei, fuori dal repository, in `.lavoro/`, escluso da git): motore 41 su 41 e, per le frasi nuove, 9 su 9; collegamento alla pagina 37 su 38 (uno equivalente) e, per i comandi e la riga di conferma, 5 su 5.

## Resta da fare, in ordine
1. Prove del browser vecchie sul commit finale: `node tests/browser/run.js` (oppure a gruppi con `.lavoro/runsuites.sh`, al massimo 590 secondi per chiamata) e `node --test`.
2. Rifare tutti i guasti sul codice finale: `node .lavoro/mut_eco.js` e `node .lavoro/mut_pagina.js 0 14`, `14 28`, `28 42`; aggiornare i numeri in `docs/ECONOMIA-PROTOTIPO.md` se cambiano.
3. Spingere il ramo con `git push origin claude/sperimentale-economia:refs/heads/claude/sperimentale-economia` (mai `main`) e guardare la CI del commit:
   `gh api repos/defabbrifranco-crypto/alternativa-storia/commits/<sha>/check-runs --jq '.check_runs[] | "\(.name) | \(.status) | \(.conclusion) | \(.html_url)"'`.
4. Build separata: copia di `src/storia-alternativa-prototipo.html` in un file a parte con la somma SHA-256, mandata come FILE (non pubblicata come artifact).
5. Resoconto in italiano: ramo e commit, CI, build, che cosa è stato fatto, comandi per riprodurre, tabelle (accetta contro rifiuta, mese per mese), prove simulate contro modello vero (nessuna), limiti.

Da NON fare senza un via esplicito: unire il ramo, pubblicare la demo, toccare `main`, la PR n. 28, la pagina pubblicata o i salvataggi originali, ripubblicare la v41, aggiornare il documento del Project.

## Punti di aggancio nella pagina (src/storia-alternativa-prototipo.html)
- `presets` e `beginGame(nation, year, premise)`: avvio di una partita libera; con «Economia, 1862» parte `ECO.create`.
- `turnPrompt(actions, jump, mapMode, plan, ecoPlan)`: il blocco dell'economia e il campo `accordi_proposti` entrano solo con un piano.
- Gestore di «Avanza»: `ecoPlan = ECO.advance(state.econ, jumpWeeks(jump))` PRIMA della richiesta; a risposta accolta `applyEconomyTurn(ecoPlan, r.accordi_proposti)`; un turno fallito non applica nulla.
- `renderEconomia(locked)`, `ecoDecision(kind, id, level)`, ascoltatore dei comandi `button[data-eco]`.
- Salvataggio: `buildSavePayload()` scrive `game.econ`, `cleanSavedGame(g)` lo rilegge con `ECO.clean` (solo partite libere), `applySaveRaw(data)` lo ripristina.
- Prove nel browser: `tests/browser/harness.js` (ganci `window.__t.getEcon/setEcon/ecoDecision/applyEconomyTurn/renderEconomia/ECO/ecoScenarioFor`), elenco in `tests/browser/run.js`.
