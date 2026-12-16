# Punto di ripresa: prototipo «Economia, 1862» (ramo sperimentale)

Ramo: `claude/sperimentale-economia`, partito da `c33c9f3` (v41, poi unita in `main` con la PR n. 28: `main` ha lo stesso contenuto).
Vincoli del brief: `main`, la PR n. 28, la pagina pubblicata e i salvataggi originali non si toccano; niente merge, niente pubblicazione della demo.

## Fatto finora (aggiornare a ogni commit)
- Studio della pagina concluso: punti di aggancio noti, vedi sotto.
- **Motore economico isolato pronto**: `src/economia/motore.js` (modulo `ECO`, funzioni pure, nessuna dipendenza dalla pagina; dentro i marcatori `/* ECO:START` … `ECO:END */`).
  Regole: produzione, consumo, scorte e importazioni per ciascuna risorsa a ogni mese; salti e settimane si calcolano un mese alla volta (`advance`);
  i civili si servono prima dell'industria, l'industria lavora al massimo che ogni ingresso consente (la scorta si esaurisce per prima, poi cala l'attività);
  accordi solo da catalogo, validati e confermati dal giocatore (`confirm`), una sola volta; la storia può solo proporre codici del catalogo (`propose`);
  razionamento, investimento (miniera), tesoro con garanzia di 3 mesi, accordi pagati per primi dal tesoro più il reddito fisso;
  `summary` dà le tre righe corte (manca / regge / perché), `balance` il bilancio completo, `clean` rilegge un salvataggio controllando ogni campo.
- **Prove in Node eseguite davvero**: `node --test tests/economia.test.js` → 32 prove su 32 passate (comprese 300 partite a decisioni casuali con invarianti,
  due partite dallo stesso salvataggio accetta/rifiuta, ricarica a ogni settimana da 0 a 26, salto di sei mesi contro sei mesi singoli).
- **Guasti messi apposta nel motore**: 32 su 32 notati dalle prove (`scratchpad/eco/mut_eco.js`, strumento mio fuori dal repository; usa la variabile `ECO_SRC` letta dalla prova).
- **Collegamento alla pagina fatto** (`src/storia-alternativa-prototipo.html`, +634 righe): copia del motore incorporata con `node scripts/incorpora-economia.js` (`--check` la confronta con `src/economia/motore.js`);
  quarta partenza pronta «Economia, 1862 (prova)»; riquadro `#ecoPanel` (tre righe corte + quattro scatole: accordi, razionamento, investimento, «Dettagli»);
  «Avanza» calcola i mesi con il motore economico PRIMA della richiesta, il modello storico racconta ma non scrive i numeri (la barra «Economia» segue l'attività);
  salvataggio con `game.econ` (solo codici, stati, mesi), `cleanSavedGame` rilegge ogni campo; con il modulo spento la richiesta al modello è identica alla v41.
  Gancio di prova in `tests/browser/harness.js` (`getEcon`, `ecoDecision`, …).
- Eseguito dopo il collegamento: controllo di sintassi della pagina OK; `node --test` → 126 su 126 (94 vecchie + 32 del motore). **Le prove nel browser non sono ancora state eseguite.**
- Scritta ma NON ancora eseguita: `tests/browser/t26_economia.js` (prove nel browser, risposte del motore storico SIMULATE).
- Non ancora fatto: eseguire t26 e correggere; suite vecchia intera sulla pagina nuova (modulo spento); prove con guasti sulla pagina; documento; build separata; CI; resoconto.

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
