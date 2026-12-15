# Punto di ripresa: prototipo «Economia, 1862» (ramo sperimentale)

Ramo: `claude/sperimentale-economia`, partito da `c33c9f3` (v41, poi unita in `main` con la PR n. 28: `main` ha lo stesso contenuto).
Vincoli del brief: `main`, la PR n. 28, la pagina pubblicata e i salvataggi originali non si toccano; niente merge, niente pubblicazione della demo.

## Fatto finora (aggiornare a ogni commit)
- Studio della pagina concluso (nessun codice ancora): punti di aggancio noti, vedi sotto.
- Disegno del motore economico fissato (vedi `docs/ECONOMIA-PROTOTIPO.md` quando esiste).

## Da fare, in ordine
1. `src/economia/motore.js`: motore puro (fonte di verità) + `tests/economia.test.js` (Node).
2. `scripts/incorpora-economia.js`: copia il blocco del motore nella pagina fra i marcatori `/* ECO:START` e `ECO:END */`; il test controlla che le due copie coincidano.
3. Collegare alla pagina (partenza «Economia, 1862» fra le partenze pronte dello scenario libero; riquadro corto + «Dettagli»; Avanza mese per mese; salvataggio; richiesta al modello).
4. Prove nel browser `tests/browser/t26_economia.js` (due partite dallo stesso salvataggio, ricarica, mese per mese contro salto, salvataggio v40 su copia) e suite vecchia intera con modulo spento.
5. Documento, build separata (file unico), push del ramo, verifica CI, resoconto.

## Punti di aggancio nella pagina (src/storia-alternativa-prototipo.html, v41)
- `presets` (array di partenze pronte dello scenario libero) e `beginGame(nation, year, premise)`: avvio di una partita libera.
- `turnPrompt(actions, jump, mapMode, plan)`: richiesta al modello; `schemaExtra` aggiunge i campi del solo modo mappa; la riga `Statistiche attuali ...` precede `Il tempo avanza di ...`.
- Gestore di «Avanza» (fra `advanceBtn` e il salvataggio): richiesta, poi applicazione; un turno fallito non applica nulla.
- `JUMP_MONTHS` (1 settimana = 0,25 mesi, 1 mese, 6 mesi, 1 anno) e `jumpWeeks(jump)`.
- Salvataggio: `buildSavePayload()` (`payload.game`), `cleanSavedGame(g)`, `applySaveRaw(data)`; `showGameUI(mode)` ridisegna i pannelli; `renderLogEntry(e)` per i tipi di cronaca (`k`).
- Prove nel browser: `tests/browser/harness.js` (`instrument()` aggiunge i ganci `window.__t`; `launch({store, transform, PAGE})`), elenco in `tests/browser/run.js`.
- Richieste del Consigliere (`advisorBtn.onclick`) e del colloquio (`diploSendBtn.onclick`): costruiscono ciascuna il proprio testo.
