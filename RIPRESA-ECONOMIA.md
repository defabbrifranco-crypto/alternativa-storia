# Punto di ripresa: prototipo «Economia, 1862» (ramo sperimentale)

Ramo: `claude/sperimentale-economia`, partito da `c33c9f3` (v41, poi unita in `main` con la PR n. 28: `main` ha lo stesso contenuto).
Vincoli del brief: `main`, la PR n. 28, la pagina pubblicata e i salvataggi originali non si toccano; niente merge, niente pubblicazione della demo.
Il numero di versione non cambia (resta 0.41.0); la voce del registro è sotto «Non rilasciato».

## Stato: il prototipo è completo, resta la verifica finale e la consegna
File pronti (tutti nel ramo):
- `src/economia/motore.js`: il motore (fonte). La pagina ne porta una copia identica: `node scripts/incorpora-economia.js --check` deve dire che coincide.
- `src/storia-alternativa-prototipo.html`: la pagina con il motore incorporato, la quarta partenza pronta «Economia, 1862 (prova)», il riquadro corto con «Dettagli», il salvataggio `game.econ`.
- `tests/economia.test.js` (motore, Node), `tests/economia-pagina.test.js` (collegamento alla pagina, statico), `tests/browser/t26_economia.js` (pagina vera, risposte del modello SIMULATE).
- `scripts/economia-prova.js` (risultati riproducibili dal solo motore), `scripts/economia-prova-build.js` (gli stessi risultati sul file grezzo, aperto da file:// senza Claude, in modalità manuale), `scripts/incorpora-economia.js`.
- `docs/ECONOMIA-PROTOTIPO.md` (regole, dati, tabelle dei risultati, prove, limiti), voce in `CHANGELOG.md` e riga in `docs/README.md`.

Prove eseguite davvero (nessuna con un modello vero):
- `node --test` → 137 su 137 (94 vecchie, 37 del motore, 6 sulla pagina).
- `node tests/browser/t26_economia.js` → 119 controlli, 0 falliti (due partite dallo stesso salvataggio, ricarica a metà, mesi singoli contro salto, salvataggi della v40 su copia, richiesta identica alla v41 con il modulo spento).
- `node scripts/economia-prova.js` → tutti i controlli «ok».
- `node scripts/economia-prova-build.js` sul file della build separata → tutti i controlli passati (accetta: attività 81%, tesoro 259,02, ferro 167,51; rifiuta: 25%, 336,5, 268,75; grano 190 e carbone 0 in entrambe).
- Le altre 23 prove del browser (t1…t25, senza t6 e t9 che non esistono), con il modulo spento, rifatte sul codice finale: tutte a 0 falli (2.459 controlli in locale; la prova t14 salta qui l'audit del contrasto, per questo ne conta 15 meno che in CI).
- Guasti messi apposta (strumenti miei, fuori dal repository, in `.lavoro/`, escluso da git), rifatti sul codice finale: motore 50 su 50; collegamento alla pagina 41 su 42 (quello sfuggito, `avvio-senza-render`, è equivalente: il riquadro viene ridisegnato comunque da un'altra chiamata).

## Resta da fare, in ordine
1. (fatto) Prove del browser vecchie e guasti sul codice finale.
2. Spingere il ramo con `git push origin claude/sperimentale-economia:refs/heads/claude/sperimentale-economia` (mai `main`) e guardare la CI del commit:
   `gh api repos/defabbrifranco-crypto/alternativa-storia/commits/<sha>/check-runs --jq '.check_runs[] | "\(.name) | \(.status) | \(.conclusion) | \(.html_url)"'`.
3. Build separata: copia di `src/storia-alternativa-prototipo.html` in un file a parte con la somma SHA-256, mandata come FILE (non pubblicata come artifact).
4. Resoconto in italiano: ramo e commit, CI, build, che cosa è stato fatto, comandi per riprodurre, tabelle (accetta contro rifiuta, mese per mese), prove simulate contro modello vero (nessuna), limiti.

Da NON fare senza un via esplicito: unire il ramo, pubblicare la demo, toccare `main`, la PR n. 28, la pagina pubblicata o i salvataggi originali, ripubblicare la v41, aggiornare il documento del Project.

## Punti di aggancio nella pagina (src/storia-alternativa-prototipo.html)
- `presets` e `beginGame(nation, year, premise)`: avvio di una partita libera; con «Economia, 1862» parte `ECO.create`.
- `turnPrompt(actions, jump, mapMode, plan, ecoPlan)`: il blocco dell'economia e il campo `accordi_proposti` entrano solo con un piano.
- Gestore di «Avanza»: `ecoPlan = ECO.advance(state.econ, jumpWeeks(jump))` PRIMA della richiesta; a risposta accolta `applyEconomyTurn(ecoPlan, r.accordi_proposti)`; un turno fallito non applica nulla.
- `renderEconomia(locked)`, `ecoDecision(kind, id, level)`, ascoltatore dei comandi `button[data-eco]`.
- Salvataggio: `buildSavePayload()` scrive `game.econ`, `cleanSavedGame(g)` lo rilegge con `ECO.clean` (solo partite libere), `applySaveRaw(data)` lo ripristina.
- Prove nel browser: `tests/browser/harness.js` (ganci `window.__t.getEcon/setEcon/ecoDecision/applyEconomyTurn/renderEconomia/ECO/ecoScenarioFor`), elenco in `tests/browser/run.js`.
