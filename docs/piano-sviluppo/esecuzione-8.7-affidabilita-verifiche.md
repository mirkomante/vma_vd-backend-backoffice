# Esecuzione della 8.7: affidabilità e costo delle verifiche e2e (Metodo v3)

**Stato del documento**: progettazione chiusa il 2026-12-13 (Claude). Unica sede di politica, mandato e stato dell'incarico 8.7. Specifica in `fase-8-shell-app.md` §8.7; decisioni e ragioni in `docs/design/verifica/proposta-revisione-test-2026-12-13.md` (sezioni 9 e decisioni D1–D3 di Mirko del 2026-12-13). Questo è il **passo 1** dell'ordine di applicazione approvato.

---

## 1. Stato dell'incarico

| # | Traguardo | Stato | Data | Riferimento |
|---|---|---|---|---|
| T0 | Progettazione documentale (§8.7, questo file) | ✅ | 2026-12-13 | commit documentale di Mirko su `main`: `6119f8f` |
| A | Autorizzazione | ✅ | 2026-12-13 | D3 di Mirko («Ok D1, D2 e D3») e richiesta «prepara il mandato»; politica della 6.11 con le regole D1 e D2 (§2) |
| E | Esecuzione in Orca (§3) | ✅ | 2026-12-13 | branch `feat/8.7-affidabilita-verifiche`; criteri 1–6 e L0/build OK |
| T1 | Consegna (§6) e lettura di Claude | ✅ | 2026-12-13 | pronta alla validazione; §6 |
| C | Correzione pre-push: build candidata separata | ✅ | 2026-12-13 | `build` identico a `main`; `build:candidata` locale; riuso e typecheck OK |
| T2 | OK esplicito di Mirko, merge in avanti, unico push | ✅ | 2026-12-13 | commit autorizzato `f24b17824177bd2822a77e4bd80b76667ca5d300`; fast-forward su `main`; push `1abb5a8..f24b178` |
| T3 | Deploy e smoke online autorizzato | ✅ | 2026-12-13 | Cloud Build `32ff7db8-00e4-441a-b922-1fb9c77b524c` success; `online:smoke` 7/7 OK |

**Prossima azione**: lettura del presente aggiornamento post-push. Il commit documentale resta locale e non va pushato senza una nuova autorizzazione esplicita.

---

## 2. Politica

Vale la politica approvata della 6.11 (`esecuzione-6.11-rifiniture-app.md` §2, che richiama quella della 6.10), con:
- **branch** `feat/8.7-affidabilita-verifiche`, creato dal `main` che contiene il commit T0;
- **nessuna richiesta all'indirizzo di produzione** e nessun `online:smoke`: l'incarico non cambia il comportamento dell'App;
- **regole approvate il 2026-12-13, applicate già in questo incarico**:
  - **D1**: una prova passa a Mirko solo se richiede un dispositivo vero, la sua identità o il suo giudizio. Qui nessuna prova lo richiede, quindi nessuna prova va a Mirko;
  - **D2**: controlli statici a ogni passaggio; `pnpm build` **una volta**, sulla versione candidata, prima della consegna; di nuovo solo se il codice cambia dopo;
  - **budget di verifica** (proposta P2 rivista): 15 minuti di verifica, esclusi sviluppo e build. Esaurito il budget, **checkpoint**: rapporto con tempo usato, prove concluse, causa del blocco, copertura mancante e proposta, poi stop. Nessuna prova diventa facoltativa per il tempo scaduto;
  - **classi di esito negativo** (P3 rivista): errore d'invocazione, errore del test o del motore, difetto, problema d'ambiente. Gli errori d'invocazione si correggono e si rilanciano senza consumare la correzione unica, ma stanno nel budget;
- **push**: solo dopo l'OK esplicito di Mirko su un commit preciso, un solo push. Commit successivi non si pushano senza un nuovo OK. `package.json` cambia, quindi il push fa un deploy: l'App resta identica, ma la build di Cloud Build deve riuscire.

---

## 3. Mandato

**Risultato**: lo strumento di verifica e2e e unitaria dell'Area App diventa affidabile da avviare e onesto nei risultati, secondo i sei punti di `fase-8-shell-app.md` §8.7. Nessuna modifica al codice dell'App.

**Criteri e prove**

| # | Criterio | Prova | Obbligatoria |
|---|---|---|---|
| 1 | `pnpm test:unit` esegue gli unitari `lib/**/*.test.ts` con la risoluzione degli alias; `pnpm e2e:controlli <spec…>` esegue i controlli con `E2E_SUITE=controlli` e un solo esecutore; `e2e/README.md` riporta i comandi reali e cosa fanno | `pnpm test:unit` OK (oggi 148 test); `pnpm e2e:controlli e2e/controlli/rifiniture-6_10.spec.ts --grep piatti-righe-azioni` seleziona ed esegue i test attesi | Sì |
| 2 | Selezione per progetto senza suffisso manuale: un test scritto con il nuovo helper (per esempio `ctest(titolo, profili, fn)`, oppure il meccanismo che Codex ritiene più semplice) viene eseguito nei profili dichiarati e solo in quelli; i test esistenti con il suffisso continuano a funzionare | Un test di prova temporaneo, tolto prima del commit, oppure un test unitario della funzione di selezione; più un giro mirato su un file esistente | Sì |
| 3 | Zero test selezionati = errore: uscita diversa da zero e messaggio esplicito «0 test selezionati» (in italiano), anche quando passa dal wrapper e dal reporter | `pnpm e2e:controlli e2e/controlli/rifiniture-6_10.spec.ts --grep nessun-test-con-questo-nome` esce con errore e il messaggio | Sì |
| 4 | `wire-registry.json` senza `__default__`; `e2e:wire` distingue «collegato a un test» e «non provato con motivo» e fallisce se un id non è in nessuno dei due; i controlli oggi coperti solo dal motivo predefinito ricevono un motivo esplicito (anche cumulativo per gruppo, per esempio «debito storico della 6.6: test non scritto»); il messaggio finale dice «registro coerente» con i conteggi, non «OK» generico | `pnpm e2e:wire` OK con i conteggi; un id rimosso temporaneamente dal registro fa fallire il comando | Sì |
| 5 | Impronta della build sugli input effettivi (sorgenti dell'App e configurazioni di build), non su `HEAD`; nessun valore di variabili d'ambiente nell'impronta | Test unitario della funzione d'impronta: stessa impronta dopo un cambio in `docs/`, diversa dopo un cambio in `components/` o in `next.config.ts` | Sì |
| 6 | Progetto `webkit-390-chiaro` attivo solo con una variabile esplicita (per esempio `E2E_WEBKIT=1`), documentata nel README | Elenco dei progetti senza e con la variabile (`--list`) | Sì |
| — | L0 (`pnpm typecheck`, `pnpm lint`, `pnpm ui:check`, `pnpm e2e:wire`, `pnpm test:unit`) e `pnpm build` una volta sulla versione candidata | Comandi | Sì |

**Confini**: solo `package.json` (script, nessuna dipendenza nuova), `e2e/**`, `scripts/` se serve un piccolo wrapper, `e2e/README.md`, i documenti di stato e il CHANGELOG. Non toccare il codice dell'App, `controlli-6.6.json`, le regole in `.cursor/rules/`, `policy-test.md` e `percorso-test-v2.md` (passo 2, di Claude), né gli esiti storici. L'adattamento dei test esistenti al nuovo modo di selezione è ammesso solo se meccanico e non cambia nessuna attesa.

**Comandi del repo oggi** (prima della correzione): controlli `E2E_SUITE=controlli pnpm e2e <spec>`, con titoli che finiscono con `[<progetto>]` (`projectTag()`); unitari `node --import ./scripts/node-test-resolve.mjs --experimental-strip-types --test 'lib/**/*.test.ts'`.

**Ordine suggerito**: 1 e 3 (i più utili), 4, 5, 2, 6. Commit locale con CHANGELOG; build una volta alla fine (D2).

---

## 4. Registro dell'esecuzione (lo compila il coordinatore)

Tempi **separati**, come chiede la revisione approvata.

| Data e ora | Agente | Modello | Sviluppo (min) | Build (min) | Verifica (min) | Riparazione dei test (min) | Giri | Esito |
|---|---|---|---|---|---|---|---|---|
| 2026-12-13 19:51–20:28 CET | Codex | GPT-5 | 5 | 0 | 29,5 | 3 | 5 | Checkpoint: primo budget da 15 min superato; errore del reporter su `--list`, artefatti storici ripristinati |
| 2026-12-13 20:30–20:32 CET | Codex | GPT-5 | 1 | 0,1 | 0,9 | 0 | 2 | OK: build unica, e2e reale con riuso, L0 completo |
| 2026-12-13 20:34–20:36 CET | Codex | GPT-5 | 1 | 0,1 | 0,8 | 0 | 2 | Correzione OK: `build` produzione invariato; `build:candidata`, riuso e typecheck OK |

---

## 5. Prove per Mirko

Nessuna (D1): l'incarico non richiede un dispositivo, un'identità o un giudizio di Mirko.

---

## 6. Consegna (la compila il coordinatore a T1)

Stato: **completato, pushato e verificato sulla nuova revisione**; aggiornamento documentale post-push locale.

- Branch, commit, `git status`: branch `feat/8.7-affidabilita-verifiche`; primo commit locale `1790cdb`; commit correttivo pre-push `fix(8.7): separa la build candidata dalla build di produzione` (questo commit; hash riportato nel messaggio T1 corretto). Prima del commit correttivo, `git status` mostra solo `package.json`, `e2e/README.md`, questo documento, il CHANGELOG e la nuova cartella `docs/design/verifica/esiti/2026-12-13-8.7-correzione/`; nessun esito storico modificato.
- Risultato e file modificati: nuovi script `test:unit`, `e2e:controlli` e `build:candidata`; `build` resta esattamente quello di `main` e non invoca `record-build`; solo `build:candidata` registra l'impronta locale dopo la build. Restano inoltre helper `ctest`, reporter con errore esplicito su zero test e senza scritture durante `--list`, registro senza `__default__`, impronta sul contenuto degli input, WebKit opt-in, README, unitari, esiti 8.7 e CHANGELOG. Nessun file del codice dell'App, regola o controllo `controlli-6.6.json` modificato.
- Criterio 1: `pnpm test:unit` **150/150 OK**; `E2E_ESITI=2026-12-13-8.7 pnpm e2e:controlli e2e/controlli/rifiniture-6_10.spec.ts --grep piatti-righe-azioni` **2/2 OK**, un worker.
- Criterio 2: unitario `projectTestTitles`/`ctest` OK per i soli profili dichiarati; il giro reale sul file esistente ha eseguito telefono e notebook chiari, mantenendo compatibili i suffissi storici.
- Criterio 3: `pnpm e2e:controlli ... --grep nessun-test-con-questo-nome --list` → exit 1 e `ERRORE: 0 test selezionati` attraverso wrapper e reporter.
- Criterio 4: `pnpm e2e:wire` → `registro coerente: 59 collegati a un test, 193 non provati con motivo, 252 totali`; copia temporanea senza `AMBIENTE` → exit 1 con id mancante.
- Criterio 5: unitario dell'impronta OK: cambio in `docs/` invariato, cambio in `components/` o `next.config.ts` differente; l'e2e reale ha registrato `buildReuse: true`, motivo `impronta degli input coincidente`.
- Criterio 6: `--list` senza variabile non include WebKit; con `E2E_WEBKIT=1` include `webkit-390-chiaro`; variabile documentata.
- L0/build: giro iniziale — `pnpm typecheck` OK; `pnpm lint` 0 errori e 69 avvisi preesistenti; `pnpm ui:check` OK; `pnpm e2e:wire` OK; `pnpm test:unit` 150/150. Correzione pre-push — `pnpm build:candidata` eseguito una volta e OK, e `pnpm typecheck` OK; il giro e2e non ha avviato una seconda build.
- Compatibilità Cloud Build: confronto strutturale con `main` OK — `scripts.build` identico e senza `record-build`; tutte le chiavi esterne a `scripts` identiche; nessuno script preesistente modificato; uniche aggiunte `build:candidata`, `e2e:controlli`, `test:unit`. Il diff testuale di `package.json` conferma sole righe aggiunte.
- Riuso dopo la correzione: `E2E_ESITI=2026-12-13-8.7-correzione pnpm e2e:controlli e2e/controlli/rifiniture-6_10.spec.ts --grep piatti-righe-azioni` → 2/2 OK con un worker; `.next/e2e-run.json` → `buildReuse: true`, motivo `impronta degli input coincidente`.
- Esiti versionati: sole cartelle nuove `docs/design/verifica/esiti/2026-12-13-8.7/` e `docs/design/verifica/esiti/2026-12-13-8.7-correzione/`, entrambe con 2 OK; controllo finale di `git status --short docs/design/verifica/esiti` senza modifiche a file storici.
- Checkpoint di budget: primo budget avviato alle 19:56:06 e fermato alla rilevazione delle 20:28:34 (32 min 28 s trascorsi): prove già concluse — unitari, selezione, zero test, registro e WebKit; causa — il reporter scriveva durante `--list` nella cartella storica predefinita; copertura mancante — build, e2e reale, L0 finale e commit. Mirko ha autorizzato un secondo budget di 15 min; completato in meno di 1 min di verifica, build esclusa.
- Scostamenti e decisioni locali: il primo tentativo negativo del registro usava erroneamente `pnpm e2e:wire -- <file>`; corretto come errore d'invocazione con `pnpm e2e:wire <file>`. Il commit `1790cdb` aveva collegato erroneamente `record-build` allo script di produzione `build`; decisione di Mirko prima del push: ripristinare `build` e introdurre `build:candidata`, perché l'immagine Cloud Build non contiene Git né `.git`. Gli unitari sono 150 anziché i 148 iniziali perché sono stati aggiunti i due test del mandato.
- Push e deploy: Mirko ha autorizzato esattamente `f24b17824177bd2822a77e4bd80b76667ca5d300`; eseguito fast-forward `6119f8f..f24b178` su `main` e un solo push `1abb5a8..f24b178` a `origin/main`. Il check Cloud Build `cloudrun-vma-vd-backend-backoffice-git-europe-west1-mirkomanevz` (build `32ff7db8-00e4-441a-b922-1fb9c77b524c`) è terminato `success` il 2026-12-13 alle 20:49:38 CET.
- Smoke online autorizzato: dopo il successo della nuova revisione, `BASE_URL=https://vma-vd-backend-backoffice-git-437074136999.europe-west1.run.app pnpm online:smoke` → **7/7 OK** (`on1`–`on6` e `on-menu-1`, comprese le nove route Menù verso `/app/login`).
- Stato finale: `main` e `origin/main` coincidono su `f24b178`; nessun altro push eseguito. Questo aggiornamento di §1 e §6 viene committato localmente come soli documenti e non sarà pushato senza una nuova autorizzazione.

---

## 7. Avvio in Orca (testo da incollare al coordinatore)

> Lavori sul backend `/Users/mirko/Documents/GitHub/vma_vd-backend-backoffice` con il Metodo v3. Leggi `docs/piano-sviluppo/esecuzione-8.7-affidabilita-verifiche.md` (politica, mandato, stato) e da lì `fase-8-shell-app.md` §8.7 e la sezione 9 di `docs/design/verifica/proposta-revisione-test-2026-12-13.md`. Rispondi subito «ricevuto, inizio», poi esegui l'incarico 8.7: crea il branch indicato, implementa i sei criteri del mandato, fai le prove della tabella §3 entro il budget di verifica, la build una volta sola alla fine, il commit locale, e compila §1, §4 (con i tempi separati) e §6. Non modificare il codice dell'App né le regole dei test. Non fare push, merge o deploy finché non ti do l'OK esplicito dopo la consegna. Non aprire i file `.env*` e non fare richieste alla produzione. Chiedimi solo le decisioni dei casi di stop.

## 8. Ritorno a Claude

Dopo T1 Mirko chiede: «Leggi dal disco la consegna 8.7». Claude verifica criteri, diff ed esiti e propone l'OK al push. Dopo il push Claude prepara il passo 2: aggiornamento di `policy-test.md`, `percorso-test-v2.md`, `e2e/README.md` per le regole, `.cursor/rules/ui/03-ui-test-policy.mdc` e `core/03-validazione-testing.mdc` (D2).
